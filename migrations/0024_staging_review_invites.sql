-- Optional, separately revocable registration invites. No existing member,
-- credential, or global pilot invite is modified by this migration.
CREATE TABLE staging_review_invites (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  used_at TEXT,
  used_by TEXT REFERENCES users(id) ON DELETE SET NULL
);
