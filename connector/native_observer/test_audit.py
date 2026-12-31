import json
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from audit import audit_file, run, parse

SESSION = '1798720000-100-10'
LOGIN = '42'
SERVER = 'Demo-Server'


def row(seq, kind, *, account=LOGIN, server=SERVER, tx='-1', deal='0', order='0', pos='0', pid='0', sl='', tp='', dropped=0):
    return ('\t'.join(map(str, ['YMFX1', SESSION, seq, kind, account, server, 1798720000+seq, seq*100, tx, deal, order, pos, pid, sl, tp, dropped]))+'\r\n').encode()


class NativeAuditTests(unittest.TestCase):
    def setUp(self):
        t=tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.root=Path(t.name)
        self.terminal=self.root/'DemoA'/'terminal64.exe'
        self.terminal.parent.mkdir()
        self.terminal.touch()
        self.folder=self.terminal.parent/'MQL5'/'Files'/'YMFX'
        self.folder.mkdir(parents=True)
        self.file=self.folder/f'observer-{SESSION}.tsv'

    def test_real_cli_entry_and_readonly_capture_comparison(self):
        ticket=str(2**53+123)
        self.file.write_bytes(row(1,'start')+row(2,'transaction',tx='6',deal=ticket,order='81',pos='22',pid='100',sl='1.09125',tp='1.20110')+row(3,'transaction',tx='6',deal=ticket)+row(4,'transaction',tx='6',deal='99')+row(5,'stop'))
        dbfile=self.root/'fixture.db'
        with sqlite3.connect(dbfile) as db:
            db.execute('CREATE TABLE links(link TEXT,slot TEXT,login TEXT,server TEXT)')
            db.execute('CREATE TABLE latest(link TEXT,key TEXT,payload TEXT)')
            db.execute('INSERT INTO links VALUES(?,?,?,?)',('a',str(self.terminal),LOGIN,SERVER))
            db.execute('INSERT INTO latest VALUES(?,?,?)',('a','deal-'+ticket,'{}'))
            db.execute('INSERT INTO latest VALUES(?,?,?)',('other','deal-99','{}'))
        before=dbfile.read_bytes()
        args=[sys.executable,str(Path(__file__).with_name('audit.py')),'--terminal',str(self.terminal),'--login',LOGIN,'--server',SERVER,'--capture-db',str(dbfile),'--link','a']
        result=json.loads(subprocess.check_output(args))
        self.assertEqual(result['unique_deal_hints'],2)
        self.assertEqual(result['local_capture_comparison']['hint_tickets_seen_in_local_capture'],1)
        self.assertEqual(result['local_capture_comparison']['hint_tickets_not_seen_in_local_capture'],1)
        self.assertFalse(result['coverage_proven'])
        self.assertEqual(before,dbfile.read_bytes())
        self.assertEqual(json.loads(subprocess.check_output(args)),result)

    def test_gaps_duplicates_and_drop_count_never_claim_complete(self):
        self.file.write_bytes(row(1,'start')+row(2,'transaction',tx='6',deal='9')+row(2,'transaction',tx='6',deal='9')+row(5,'heartbeat',dropped=2)+row(6,'stop',dropped=2))
        out=audit_file(self.file,LOGIN,SERVER)
        self.assertEqual(out['sequence_gaps'],2)
        self.assertEqual(out['reported_dropped'],2)
        self.assertEqual(out['rejected_rows'],1)
        self.assertFalse(out['coverage_proven'])

    def test_unterminated_tail_is_not_accepted_until_complete(self):
        partial=row(2,'transaction',tx='6',deal='9')
        self.file.write_bytes(row(1,'start')+partial[:-1])
        first=audit_file(self.file,LOGIN,SERVER)
        self.assertTrue(first['incomplete_tail'])
        self.assertEqual(first['deal_hints'],set())
        with self.file.open('ab') as f: f.write(partial[-1:])
        self.assertEqual(audit_file(self.file,LOGIN,SERVER)['deal_hints'],{'9'})

    def test_mismatched_account_and_server_never_add_deal(self):
        self.file.write_bytes(row(1,'start')+row(2,'transaction',account='99',tx='6',deal='123')+row(3,'transaction',server='Other',tx='6',deal='456')+row(4,'stop'))
        out=audit_file(self.file,LOGIN,SERVER)
        self.assertEqual(out['rejected_rows'],2)
        self.assertEqual(out['deal_hints'],set())

    def test_identity_change_rejects_later_rows(self):
        self.file.write_bytes(row(1,'start')+row(2,'identity_changed')+row(3,'transaction',tx='6',deal='8'))
        out=audit_file(self.file,LOGIN,SERVER)
        self.assertEqual(out['counts']['identity_changed'],1)
        self.assertEqual(out['rejected_rows'],1)
        self.assertFalse(out['clean_stop_observed'])

    def test_terminal_isolation(self):
        self.file.write_bytes(row(1,'start')+row(2,'transaction',tx='6',deal='5'))
        other=self.root/'Other'/'terminal64.exe'
        self.assertEqual(run(other,LOGIN,SERVER)['unique_deal_hints'],0)
        self.assertEqual(run(self.terminal,LOGIN,SERVER)['unique_deal_hints'],1)

    def test_invalid_numbers_and_protection_fields(self):
        for invalid in (row(1,'transaction',tx='6',deal=str(2**64)),row(1,'transaction',tx='6',pos='1',pid='2',sl='NaN',tp='1'),row(1,'transaction',tx='6',sl='1',tp='1'),row(1,'heartbeat',deal='1')):
            with self.assertRaises(ValueError): parse(invalid,SESSION,LOGIN,SERVER)

    def test_huge_line_does_not_accept_suffix(self):
        self.file.write_bytes(row(1,'start')+b'x'*8500+row(2,'transaction',tx='6',deal='9')+row(3,'stop'))
        out=audit_file(self.file,LOGIN,SERVER)
        self.assertEqual(out['rejected_rows'],1)
        self.assertEqual(out['deal_hints'],set())

    def test_crash_and_disconnect_are_explicit(self):
        self.file.write_bytes(row(1,'start')+row(2,'disconnected'))
        out=audit_file(self.file,LOGIN,SERVER)
        self.assertFalse(out['clean_stop_observed'])
        self.assertEqual(out['counts']['disconnected'],1)
        self.assertFalse(out['coverage_proven'])

    def test_mismatched_capture_link_fails_closed(self):
        dbfile=self.root/'fixture.db'
        with sqlite3.connect(dbfile) as db:
            db.execute('CREATE TABLE links(link TEXT,slot TEXT,login TEXT,server TEXT)')
            db.execute('INSERT INTO links VALUES(?,?,?,?)',('a',str(self.terminal),'999',SERVER))
        with self.assertRaises(ValueError): run(self.terminal,LOGIN,SERVER,dbfile,'a')

if __name__=='__main__': unittest.main()
