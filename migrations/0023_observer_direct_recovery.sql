-- Standalone demo recovery. Stable account identity survives explicit re-pairing.
-- No writes to the existing canonical journal or Signal Desk.
CREATE TABLE mt5_observer_recovery (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  login TEXT NOT NULL,
  server TEXT NOT NULL COLLATE NOCASE,
  currency TEXT NOT NULL,
  covered_from INTEGER NOT NULL,
  cursor INTEGER NOT NULL,
  last_completed INTEGER,
  UNIQUE(owner,login,server)
);
CREATE TABLE mt5_observer_recovery_scans (
  id TEXT PRIMARY KEY,
  account TEXT NOT NULL REFERENCES mt5_observer_recovery(id) ON DELETE CASCADE,
  connection TEXT NOT NULL REFERENCES mt5_observer_direct(id) ON DELETE CASCADE,
  start_at INTEGER NOT NULL,
  end_at INTEGER NOT NULL,
  expected INTEGER NOT NULL CHECK(expected>=0),
  next_index INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL CHECK(state IN ('scanning','complete','abandoned')),
  created_at INTEGER NOT NULL,
  completed_at INTEGER
);
CREATE UNIQUE INDEX observer_recovery_one_scan ON mt5_observer_recovery_scans(account) WHERE state='scanning';
CREATE TABLE mt5_observer_recovery_deals (
  account TEXT NOT NULL REFERENCES mt5_observer_recovery(id) ON DELETE CASCADE,
  ticket TEXT NOT NULL,
  position_id TEXT NOT NULL,
  broker_msc INTEGER NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  PRIMARY KEY(account,ticket)
);
CREATE INDEX observer_recovery_positions ON mt5_observer_recovery_deals(account,position_id,broker_msc);
CREATE TRIGGER observer_recovery_deals_immutable BEFORE UPDATE ON mt5_observer_recovery_deals WHEN NEW.payload<>OLD.payload BEGIN
  SELECT RAISE(ABORT,'Conflicting recovered evidence');
END;
CREATE TABLE mt5_observer_recovery_pages (
  scan TEXT NOT NULL REFERENCES mt5_observer_recovery_scans(id) ON DELETE CASCADE,
  offset INTEGER NOT NULL,
  digest TEXT NOT NULL,
  receipt_nonce TEXT NOT NULL UNIQUE,
  size INTEGER NOT NULL,
  PRIMARY KEY(scan,offset)
);
CREATE TABLE mt5_observer_recovery_membership (
  scan TEXT NOT NULL REFERENCES mt5_observer_recovery_scans(id) ON DELETE CASCADE,
  ticket TEXT NOT NULL,
  PRIMARY KEY(scan,ticket)
);
CREATE INDEX observer_recovery_membership_ticket ON mt5_observer_recovery_membership(ticket,scan);
CREATE TRIGGER observer_recovery_cross_pilot_conflict BEFORE INSERT ON mt5_observer_recovery_deals
WHEN EXISTS(SELECT 1 FROM mt5_observer_recovery a JOIN mt5_observer_direct c ON c.owner=a.owner AND c.login=a.login AND c.server=a.server COLLATE NOCASE JOIN mt5_observer_direct_deals d ON d.connection=c.id WHERE a.id=NEW.account AND d.ticket=NEW.ticket AND d.payload<>NEW.payload) BEGIN
  SELECT RAISE(ABORT,'Recovered ticket differs from prior pilot evidence');
END;
-- A reported zero count cannot hide previously observed tickets.
CREATE INDEX observer_recovery_range ON mt5_observer_recovery_deals(account,broker_msc);
CREATE INDEX observer_direct_identity_history ON mt5_observer_direct(owner,login,server COLLATE NOCASE);
CREATE TRIGGER observer_recovery_complete_guard BEFORE UPDATE OF state ON mt5_observer_recovery_scans
WHEN NEW.state='complete' AND OLD.state<>'complete' BEGIN
  SELECT CASE WHEN NEW.next_index<>NEW.expected OR
    (SELECT count(*) FROM mt5_observer_recovery_membership m WHERE m.scan=NEW.id)<>NEW.expected
    THEN RAISE(ABORT,'Recovery receipt count does not match distinct tickets') END;
  SELECT CASE WHEN EXISTS(
    SELECT 1 FROM mt5_observer_recovery_deals d WHERE d.account=NEW.account
      AND d.broker_msc>=NEW.start_at*1000 AND d.broker_msc<NEW.end_at*1000
      AND NOT EXISTS(SELECT 1 FROM mt5_observer_recovery_membership m WHERE m.scan=NEW.id AND m.ticket=d.ticket)
  ) THEN RAISE(ABORT,'Recovery omitted previously observed M2 ticket') END;
  SELECT CASE WHEN EXISTS(
    SELECT 1 FROM mt5_observer_recovery a JOIN mt5_observer_direct c
      ON c.owner=a.owner AND c.login=a.login AND c.server=a.server COLLATE NOCASE
      JOIN mt5_observer_direct_deals d ON d.connection=c.id
    WHERE a.id=NEW.account AND CAST(json_extract(d.payload,'$.time_msc') AS INTEGER)>=NEW.start_at*1000
      AND CAST(json_extract(d.payload,'$.time_msc') AS INTEGER)<NEW.end_at*1000
      AND NOT EXISTS(SELECT 1 FROM mt5_observer_recovery_membership m WHERE m.scan=NEW.id AND m.ticket=d.ticket)
  ) THEN RAISE(ABORT,'Recovery omitted previously observed M1 ticket') END;
END;
CREATE TRIGGER observer_direct_m1_recovery_conflict BEFORE INSERT ON mt5_observer_direct_deals
WHEN EXISTS(SELECT 1 FROM mt5_observer_direct c JOIN mt5_observer_recovery a ON a.owner=c.owner AND a.login=c.login AND a.server=c.server COLLATE NOCASE
JOIN mt5_observer_recovery_deals d ON d.account=a.id WHERE c.id=NEW.connection AND d.ticket=NEW.ticket AND d.payload<>NEW.payload) BEGIN
  SELECT RAISE(ABORT,'Sampled ticket differs from recovered evidence');
END;
