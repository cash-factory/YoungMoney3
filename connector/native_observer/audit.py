"""Offline advisory evidence audit. Never writes the production capture DB.

Native hints must not create fills, close a position, change risk denominators,
or claim complete coverage. Official broker reconciliation has precedence.
"""
import argparse
import json
import re
import sqlite3
from contextlib import closing
from decimal import Decimal, InvalidOperation
from pathlib import Path

SESSION = re.compile(r"[0-9]+-[0-9]+--?[0-9]+\Z")
KINDS = {"start", "transaction", "heartbeat", "disconnected", "identity_changed", "stop"}
UINT = re.compile(r"[0-9]{1,20}\Z")
MONEY = re.compile(r"[0-9]{1,20}(?:\.[0-9]{1,16})?\Z")
MAX_U64 = 2**64 - 1
MAX_LINE = 4096


def uint(value):
    if not UINT.fullmatch(value) or int(value) > MAX_U64:
        raise ValueError("invalid unsigned integer")
    return int(value)


def parse(line, session, login, server):
    if len(line) > MAX_LINE or not line.endswith(b"\n"):
        raise ValueError("incomplete or oversized row")
    try:
        parts = line.decode("utf-8").rstrip("\r\n").split("\t")
    except UnicodeDecodeError as exc:
        raise ValueError("invalid encoding") from exc
    if len(parts) != 16 or parts[0] != "YMFX1" or parts[1] != session:
        raise ValueError("invalid schema or session")
    _, _, seq, kind, account, broker, observed, mono, tx, deal, order, pos, pid, sl, tp, dropped = parts
    if account != login or broker.casefold() != server.casefold():
        raise ValueError("account identity mismatch")
    numbers = [uint(x) for x in (seq, observed, mono, deal, order, pos, pid, dropped)]
    if numbers[0] < 1 or kind not in KINDS or not re.fullmatch(r"-1|[0-9]{1,3}", tx):
        raise ValueError("invalid event")
    if kind != "transaction" and (tx != "-1" or any(numbers[3:7]) or sl or tp):
        raise ValueError("control row has unexpected trade fields")
    if kind == "transaction" and (tx == "-1" or ((sl != "" or tp != "") and (not numbers[5] or not numbers[6] or not sl or not tp))):
        raise ValueError("invalid observation")
    for level in (sl, tp):
        if level and (not MONEY.fullmatch(level) or not Decimal(level).is_finite()):
            raise ValueError("invalid protection level")
    return {"seq": numbers[0], "kind": kind, "utc_seconds": numbers[1],
            "monotonic_ms": numbers[2], "transaction_type": int(tx),
            "deal": deal, "order": order, "position_ticket": pos,
            "position_id": pid, "sl": sl, "tp": tp, "dropped": numbers[7]}


def audit_file(path, login, server):
    session = path.stem.removeprefix("observer-")
    if not SESSION.fullmatch(session):
        raise ValueError("invalid session filename")
    previous = 0
    last_mono = 0
    last_dropped = 0
    counts = {kind: 0 for kind in KINDS}
    deals = set()
    protections = 0
    missing = 0
    rejected = 0
    incomplete_tail = False
    ended = False
    with path.open("rb") as src:
        # Take a bounded snapshot so concurrent appends are left for next audit.
        remaining = path.stat().st_size
        while remaining:
            line = src.readline(min(MAX_LINE+1, remaining))
            if not line:
                incomplete_tail = True
                break
            remaining -= len(line)
            if not line.endswith(b"\n"):
                if len(line) > MAX_LINE:
                    # Discard the entire oversized row, not its suffix.
                    rejected += 1
                    while remaining and not line.endswith(b"\n"):
                        line = src.readline(min(MAX_LINE+1, remaining))
                        if not line:
                            remaining = 0
                            break
                        remaining -= len(line)
                else:
                    incomplete_tail = True
                continue
            try:
                event = parse(line, session, login, server)
                seq, mono, dropped = event["seq"], event["monotonic_ms"], event["dropped"]
                kind = event["kind"]
                if (seq <= previous or mono < last_mono or dropped < last_dropped or
                        (not previous and (kind != "start" or seq != 1)) or
                        (previous and kind == "start") or ended or dropped > seq-1):
                    raise ValueError("event ordering invalid")
            except (ValueError, InvalidOperation):
                rejected += 1
                continue
            missing += seq-previous-1
            previous, last_mono, last_dropped = seq, mono, dropped
            counts[kind] += 1
            if event["deal"] != "0":
                deals.add(event["deal"])
            if event["sl"] and event["tp"]:
                protections += 1
            ended = kind in ("stop", "identity_changed")
    return {"session": session, "accepted_rows": sum(counts.values()), "counts": counts,
            "rejected_rows": rejected, "sequence_gaps": missing,
            "reported_dropped": last_dropped, "incomplete_tail": incomplete_tail,
            "clean_stop_observed": counts["stop"] == 1, "observed_protection_rows": protections,
            "coverage_proven": False, "deal_hints": deals}


def compare_deals(db_path, link, terminal_path, login, server, deals):
    # Existing capture data is never mutated, even accidentally.
    with closing(sqlite3.connect(db_path.resolve().as_uri()+"?mode=ro", uri=True)) as db:
        row = db.execute("SELECT slot,login,server FROM links WHERE link=?", (link,)).fetchone()
        if not row or str(row[1]) != login or row[2].casefold() != server.casefold() or Path(row[0]).resolve() != terminal_path.resolve():
            raise ValueError("capture link identity mismatch")
        matched = sum(db.execute("SELECT 1 FROM latest WHERE link=? AND key=?", (link,"deal-"+ticket)).fetchone() is not None for ticket in deals)
    return {"hint_tickets_seen_in_local_capture": matched,
            "hint_tickets_not_seen_in_local_capture": len(deals)-matched,
            "broker_completeness_proven": False}


def run(terminal, login, server, capture_db=None, link=None):
    if not UINT.fullmatch(login) or not 0 < int(login) <= MAX_U64 or not server.strip():
        raise ValueError("invalid expected identity")
    terminal = Path(terminal).resolve()
    folder = terminal.parent / "MQL5" / "Files" / "YMFX"
    reports, deals = [], set()
    for path in sorted(folder.glob("observer-*.tsv")):
        if path.is_symlink() or not path.is_file():
            continue
        report = audit_file(path, login, server)
        deals.update(report.pop("deal_hints"))
        reports.append(report)
    result = {"native_sessions": reports, "unique_deal_hints": len(deals),
              "coverage_proven": False, "broker_state_modified": False}
    if capture_db is not None:
        if not link:
            raise ValueError("capture link required for comparison")
        result["local_capture_comparison"] = compare_deals(Path(capture_db), link, terminal, login, server, deals)
    return result


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--terminal", required=True, help="Explicit portable terminal64.exe path")
    p.add_argument("--login", required=True)
    p.add_argument("--server", required=True)
    p.add_argument("--capture-db", type=Path)
    p.add_argument("--link")
    args=p.parse_args()
    try:
        result=run(args.terminal,args.login,args.server,args.capture_db,args.link)
    except (ValueError, OSError, sqlite3.Error):
        p.exit(2,"Observer audit could not verify the selected source. No capture data was changed.\n")
    print(json.dumps(result, indent=2))

if __name__=="__main__":
    main()
