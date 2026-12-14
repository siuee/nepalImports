BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS trade_books (
  digest TEXT PRIMARY KEY, scope TEXT NOT NULL, source_url TEXT NOT NULL,
  retrieved_at TEXT NOT NULL, previous TEXT REFERENCES trade_books(digest),
  run_id TEXT NOT NULL REFERENCES runs(id), UNIQUE(scope,digest)
) STRICT;
CREATE TABLE IF NOT EXISTS trade_facts (
  digest TEXT NOT NULL REFERENCES trade_books(digest), flow TEXT NOT NULL CHECK(flow IN ('import','export')),
  hs TEXT NOT NULL CHECK(length(hs)=8), record TEXT NOT NULL CHECK(json_valid(record)),
  PRIMARY KEY(digest,flow,hs)
) STRICT;
CREATE TABLE IF NOT EXISTS trade_current (
  scope TEXT PRIMARY KEY, digest TEXT NOT NULL,
  FOREIGN KEY(scope,digest) REFERENCES trade_books(scope,digest)
) STRICT;
CREATE VIEW IF NOT EXISTS published_trade AS
  SELECT c.scope,c.digest,f.flow,f.hs,f.record FROM trade_current c JOIN trade_facts f USING(digest);
PRAGMA user_version=2;
COMMIT;
