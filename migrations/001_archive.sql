PRAGMA foreign_keys = ON;
BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS runs (
  id TEXT PRIMARY KEY, source_id TEXT NOT NULL, scope TEXT NOT NULL, started_at TEXT NOT NULL,
  finished_at TEXT, status TEXT NOT NULL CHECK(status IN ('running','saved','unchanged','rejected')),
  reason TEXT, accepted INTEGER NOT NULL DEFAULT 0
) STRICT;
CREATE TABLE IF NOT EXISTS releases (
  id TEXT PRIMARY KEY, source_id TEXT NOT NULL, market TEXT NOT NULL, board_day TEXT NOT NULL,
  url TEXT NOT NULL, sha256 TEXT NOT NULL, retrieved_at TEXT NOT NULL, parser TEXT NOT NULL,
  previous_id TEXT REFERENCES releases(id), run_id TEXT NOT NULL REFERENCES runs(id),
  UNIQUE(market,board_day,id)
) STRICT;
CREATE TABLE IF NOT EXISTS quotes (
  release_id TEXT NOT NULL REFERENCES releases(id), source_label TEXT NOT NULL, commodity_id TEXT,
  unit TEXT NOT NULL, min_npr REAL NOT NULL CHECK(min_npr>=0),
  avg_npr REAL NOT NULL CHECK(avg_npr>=min_npr), max_npr REAL NOT NULL CHECK(max_npr>=avg_npr),
  raw_unit TEXT NOT NULL, raw_prices TEXT NOT NULL, locator TEXT NOT NULL,
  PRIMARY KEY(release_id,source_label,unit)
) STRICT;
CREATE TABLE IF NOT EXISTS accepted_days (
  market TEXT NOT NULL, board_day TEXT NOT NULL, release_id TEXT NOT NULL,
  PRIMARY KEY(market,board_day),
  FOREIGN KEY(market,board_day,release_id) REFERENCES releases(market,board_day,id)
) STRICT;
CREATE TABLE IF NOT EXISTS discoveries (
  source_id TEXT NOT NULL, page TEXT NOT NULL, link TEXT NOT NULL, label TEXT NOT NULL,
  observed_at TEXT NOT NULL, page_hash TEXT NOT NULL, review TEXT NOT NULL DEFAULT 'pending',
  PRIMARY KEY(source_id,page,link,label)
) STRICT;
PRAGMA user_version = 1;
COMMIT;
