"""Experimental, local, demo-only advisory intake. Never writes broker evidence.
Checkpoint and summary are committed atomically; a partial line remains unread.
The only automatic action is reporting health after an existing broker scan.
"""
from __future__ import annotations

import hashlib
import os
import sqlite3
import time
from pathlib import Path

from .audit import MAX_LINE, SESSION, parse

MAX_FILES = 16
MAX_BYTES = 256 * 1024
MAX_ROWS = 512
ANCHOR = 4096
MAX_AGE = 45
MAX_SESSIONS = 256


def _identity(info, terminal, slot, login, server):
    return (info is not None and terminal is not None and terminal.connected
            and int(info.trade_mode) == 0 and str(info.login) == str(login)
            and str(info.server).casefold() == str(server).casefold()
            and Path(terminal.data_path).resolve() == Path(slot).resolve().parent)


def _safe_folder(slot):
    root = Path(slot).resolve().parent
    folder = root / "MQL5" / "Files" / "YMFX"
    # A redirected directory must not turn the observer into a general file reader.
    if folder.resolve() != folder or not folder.is_dir():
        return None
    return folder


def _status(state, **counts):
    return {"state":state, "coverage_proven":False, **counts}


def intake(slot, link, login, server, database, mt5, *, now=None):
    """Run only after an existing, authorized broker history cycle succeeds.

    Use the exact linked portable slot and freshly verified demo identity.
    Store offsets and redacted counters in an independent SQLite database.
    No raw deals, account credentials, prices, or order operations are persisted.
    """
    if not _identity(mt5.account_info(), mt5.terminal_info(), slot, login, server):
        return _status("identity-unverified")
    folder = _safe_folder(slot)
    if folder is None:
        return _status("not-installed")
    # Explicit local marker: stage 2 is opt-in, disabled in existing installations.
    marker = folder / "stage2.enabled"
    if marker.is_symlink() or not marker.is_file():
        return _status("disabled")
    now = int(time.time()) if now is None else int(now)
    scope = hashlib.sha256(("\0".join([str(Path(slot).resolve()), str(link),
                           str(login), str(server).casefold()])).encode()).hexdigest()
    with sqlite3.connect(database, timeout=1) as db:
        db.execute("""CREATE TABLE IF NOT EXISTS sessions(
            scope TEXT, session TEXT, offset INTEGER, anchor TEXT, dev TEXT, ino TEXT,
            seq TEXT, mono TEXT, dropped TEXT, rejected INTEGER, gaps INTEGER,
            heartbeat INTEGER, terminal_state TEXT, PRIMARY KEY(scope,session))""")
        # Bound work and prioritize the newest file; rotate through unfinished files.
        files = []
        with os.scandir(folder) as entries:
            for index, entry in enumerate(entries):
                if index >= MAX_SESSIONS:
                    return _status("attention")
                if (entry.name.startswith("observer-") and entry.name.endswith(".tsv")
                        and SESSION.fullmatch(entry.name[9:-4]) and entry.is_file(follow_symlinks=False)):
                    files.append(Path(entry.path))
        files.sort(key=lambda p: tuple(map(int, p.stem[9:].split("-")[:2])), reverse=True)
        remaining = MAX_BYTES
        rows_left = MAX_ROWS
        touched = 0
        for path in files:
            if touched >= MAX_FILES or remaining <= 0 or rows_left <= 0:
                break
            session = path.stem[9:]
            saved = db.execute("SELECT offset,anchor,dev,ino,seq,mono,dropped,rejected,gaps,heartbeat,terminal_state FROM sessions WHERE scope=? AND session=?", (scope,session)).fetchone()
            offset, anchor, dev, ino, seq, mono, dropped, rejected, gaps, heartbeat, state = saved or (0,"","","","0","0","0",0,0,0,"starting")
            if state == "quarantined":
                continue
            with path.open("rb") as src:
                stat = os.fstat(src.fileno())
                if saved:
                    src.seek(max(0,offset-ANCHOR))
                    check = hashlib.sha256(src.read(min(offset,ANCHOR))).hexdigest()
                    if stat.st_size < offset or check != anchor or (dev,ino)!=(str(stat.st_dev),str(stat.st_ino)):
                        db.execute("UPDATE sessions SET terminal_state='quarantined' WHERE scope=? AND session=?", (scope,session))
                        continue
                if stat.st_size == offset:
                    continue
                touched += 1
                src.seek(offset)
                seq,mono,dropped = int(seq),int(mono),int(dropped)
                while rows_left and remaining and src.tell()<stat.st_size:
                    capacity = min(MAX_LINE+1,remaining,stat.st_size-src.tell())
                    line = src.readline(capacity)
                    remaining -= len(line)
                    if not line.endswith(b"\n"):
                        # Oversized complete or incomplete rows fail closed.
                        if len(line)>MAX_LINE:
                            rejected += 1
                            state = "quarantined"
                        break
                    rows_left -= 1
                    try:
                        event = parse(line, session, str(login), str(server))
                        n,m,d,k = event["seq"],event["monotonic_ms"],event["dropped"],event["kind"]
                        if (n<=seq or m<mono or d<dropped or d>n-1
                                or (seq==0 and (n!=1 or k!="start"))
                                or (seq and k=="start")
                                or state in ("stop","identity_changed","quarantined")):
                            raise ValueError("invalid event order")
                        gaps = min(2**63-1, gaps+n-seq-1)
                        seq,mono,dropped=n,m,d
                        if k in ("heartbeat","disconnected","stop","identity_changed"):
                            state=k
                            if k=="heartbeat":
                                heartbeat=event["utc_seconds"]
                    except (ValueError, ArithmeticError):
                        rejected += 1
                        state="quarantined"
                    offset=src.tell()
                    if state=="quarantined":break
                src.seek(max(0,offset-ANCHOR))
                anchor=hashlib.sha256(src.read(min(offset,ANCHOR))).hexdigest()
                db.execute("INSERT OR REPLACE INTO sessions VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
                           (scope,session,offset,anchor,str(stat.st_dev),str(stat.st_ino),str(seq),str(mono),str(dropped),
                            rejected,gaps,heartbeat,state))
        # Recheck identity before committing any advisory observation.
        if not _identity(mt5.account_info(), mt5.terminal_info(), slot, login, server):
            db.rollback()
            return _status("identity-unverified")
        records = db.execute("SELECT session,rejected,gaps,dropped,heartbeat,terminal_state FROM sessions WHERE scope=?", (scope,)).fetchall()
        if not records:
            return _status("waiting")
        newest = max(records,key=lambda r:tuple(map(int,r[0].split("-")[:2])))
        _, bad, gap, lost, heartbeat, state = newest
        # No positive status for a file that disappeared or has not been read yet.
        if not files or files[0].stem[9:]!=newest[0]:
            state="waiting"
        elif bad or gap or int(lost) or state=="quarantined":
            state="attention"
        elif state=="heartbeat":
            committed = db.execute("SELECT offset FROM sessions WHERE scope=? AND session=?", (scope,newest[0])).fetchone()[0]
            state = ("waiting" if files[0].stat().st_size != committed else
                     "observing" if 0<=now-heartbeat<=MAX_AGE else "stale")
        return _status(state, rejected=bad, sequence_gaps=gap, reported_dropped=int(lost))
