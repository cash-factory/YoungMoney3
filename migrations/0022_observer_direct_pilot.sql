-- Standalone Observer Direct M1. Isolate unverified native evidence from the
-- canonical journal until the reconciliation/projection acceptance gate passes.
CREATE TABLE mt5_observer_direct (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT UNIQUE,
  pair_expires INTEGER NOT NULL,
  token_hash TEXT UNIQUE,
  token_expires INTEGER,
  state TEXT NOT NULL CHECK(state IN ('issued','claimed','active','revoked')),
  login TEXT,
  server TEXT,
  terminal TEXT,
  version TEXT,
  approved_at INTEGER,
  last_sync INTEGER
);
CREATE INDEX mt5_observer_direct_owner ON mt5_observer_direct(owner,state);
CREATE UNIQUE INDEX mt5_observer_direct_identity ON mt5_observer_direct(owner,login,server COLLATE NOCASE) WHERE state='active';
CREATE TABLE mt5_observer_direct_deals (
  connection TEXT NOT NULL REFERENCES mt5_observer_direct(id) ON DELETE CASCADE,
  ticket TEXT NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  received_at INTEGER NOT NULL,
  PRIMARY KEY(connection,ticket)
);
CREATE TRIGGER mt5_observer_direct_deals_immutable BEFORE UPDATE ON mt5_observer_direct_deals WHEN NEW.payload<>OLD.payload BEGIN
  SELECT RAISE(ABORT,'Observer evidence differs from original');
END;
