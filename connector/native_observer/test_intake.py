import sqlite3
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
from native_observer.intake import intake
from native_observer.audit import SESSION

SESSION_ID = "1798720000-100-10"
def row(seq, kind, login="42", server="Demo-Server", dropped=0, session=SESSION_ID):
    return ("\t".join(map(str,["YMFX1",session,seq,kind,login,server,1798720000+seq,seq*100,-1,0,0,0,0,"","",dropped]))+"\r\n").encode()

class IntakeTest(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory(); self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        self.slot=self.root/"Demo"/"terminal64.exe"
        self.folder=self.slot.parent/"MQL5"/"Files"/"YMFX"
        self.folder.mkdir(parents=True); self.slot.touch()
        self.marker=self.folder/"stage2.enabled"; self.marker.touch()
        self.file=self.folder/f"observer-{SESSION_ID}.tsv"
        self.db=self.root/"observe.db"
        self.account=SimpleNamespace(login=42, server="Demo-Server", trade_mode=0)
        self.terminal=SimpleNamespace(connected=True,data_path=str(self.slot.parent))
        self.mt5=SimpleNamespace(account_info=lambda:self.account,terminal_info=lambda:self.terminal)
    def read(self, now=1798720005, link="a"):
        return intake(self.slot,link,"42","Demo-Server",self.db,self.mt5,now=now)
    def checkpoints(self):
        with sqlite3.connect(self.db) as db:
            return db.execute("SELECT offset,seq,terminal_state FROM sessions").fetchall()
    def test_opt_in_and_wrong_identity(self):
        self.marker.unlink()
        self.assertEqual(self.read()["state"],"disabled")
        self.assertFalse(self.db.exists())
        self.marker.touch()
        self.account.trade_mode=2
        self.assertEqual(self.read()["state"],"identity-unverified")
        self.assertFalse(self.db.exists())
    def test_resume_partial_and_idempotence(self):
        prefix=row(1,"start")+row(2,"heartbeat")
        tail=row(3,"heartbeat")
        self.file.write_bytes(prefix+tail[:-1])
        self.assertEqual(self.read()["state"],"waiting")
        self.assertEqual(self.checkpoints(),[(len(prefix),"2","heartbeat")])
        with self.file.open("ab") as f:f.write(tail[-1:])
        self.assertEqual(self.read()["state"],"observing")
        before=self.checkpoints()
        self.assertEqual(self.read()["state"],"observing")
        self.assertEqual(self.checkpoints(),before)
        self.assertEqual(self.read(now=1798720200)["state"],"stale")
    def test_account_switch_quarantines_and_never_claims_coverage(self):
        self.file.write_bytes(row(1,"start")+row(2,"heartbeat")+row(3,"heartbeat",login="99"))
        r=self.read()
        self.assertEqual(r["state"],"attention")
        self.assertFalse(r["coverage_proven"])
        self.assertEqual(r["rejected"],1)
        self.assertEqual(self.checkpoints()[0][1],"2")
    def test_truncation_and_replacement(self):
        self.file.write_bytes(row(1,"start")+row(2,"heartbeat"))
        self.assertEqual(self.read()["state"],"observing")
        self.file.write_bytes(row(1,"start"))
        self.assertEqual(self.read()["state"],"attention")
    def test_gaps_disconnect_and_restart(self):
        self.file.write_bytes(row(1,"start")+row(4,"heartbeat",dropped=2))
        self.assertEqual(self.read()["state"],"attention")
        session="1798720004-400-10"
        newer=self.folder/f"observer-{session}.tsv"
        newer.write_bytes(row(1,"start",session=session)+row(2,"disconnected",session=session))
        self.assertEqual(self.read()["state"],"disconnected")
        with newer.open("ab") as f:f.write(row(3,"heartbeat",session=session))
        self.assertEqual(self.read()["state"],"observing")
    def test_bound_and_resume(self):
        self.file.write_bytes(row(1,"start")+row(2,"heartbeat")+row(3,"heartbeat"))
        with patch("native_observer.intake.MAX_ROWS",2):
            self.assertEqual(self.read()["state"],"waiting")
        self.assertEqual(self.read()["state"],"observing")
    def test_no_cross_link_checkpoint_and_no_false_green(self):
        self.file.write_bytes(row(1,"start")+row(2,"heartbeat"))
        self.assertEqual(self.read()["state"],"observing")
        self.assertEqual(self.read(link="b")["state"],"observing")
        self.assertEqual(len(self.checkpoints()),2)
        self.file.unlink()
        self.assertEqual(self.read()["state"],"waiting")
    def test_switch_during_read_rolls_back(self):
        infos=iter([self.account,SimpleNamespace(login=99,server="Demo-Server",trade_mode=0)])
        self.mt5.account_info=lambda:next(infos)
        self.file.write_bytes(row(1,"start")+row(2,"heartbeat"))
        self.assertEqual(self.read()["state"],"identity-unverified")
        self.assertEqual(self.checkpoints(),[])
    def test_wrong_terminal_is_rejected(self):
        self.terminal.data_path=str(self.root)
        self.assertEqual(self.read()["state"],"identity-unverified")
if __name__=="__main__": unittest.main()
