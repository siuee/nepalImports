BEGIN IMMEDIATE;
-- Untrusted selected cells for private operator review. The public view
-- has no join to this table. Rechecks preserve first observation time.
CREATE TABLE IF NOT EXISTS trade_review (
  digest TEXT NOT NULL CHECK(length(digest)=64),
  source_url TEXT NOT NULL,
  first_seen TEXT NOT NULL,
  run_id TEXT NOT NULL REFERENCES runs(id),
  review_reason TEXT NOT NULL,
  inspection TEXT NOT NULL CHECK(json_valid(inspection) AND length(inspection)<=524288),
  PRIMARY KEY(digest,source_url)
) STRICT;
PRAGMA user_version=3;
COMMIT;
