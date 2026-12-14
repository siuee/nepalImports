# Operations and recovery

## Local setup

Use Node 24 with npm. Run `npm ci`, `npm run lint`, `npm test`, `npm run build` and `npm run smoke`. Use `npm run dev` for interactive development. For an isolated staging deployment set separate UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN and a high-entropy server-only CRON_SECRET. NEXT_PUBLIC_SITE_URL is public and controls canonical links and sitemap. Never put credentials into URLs, browser JS, logs or Git.

## Scheduled refresh

The Vercel configuration requests 05:00 UTC once daily (10:45 Nepal time). This provisional later slot follows an empty early board check. It is not a measured publication SLA. [Vercel scheduling limits](https://vercel.com/docs/cron-jobs/usage-and-pricing) depend on plan. Check actual account limits before promotion. No new paid infrastructure enabled.

- Supply Authorization Bearer from the secret manager to GET /api/cron/refresh-prices on a permitted environment. For a selective retry append ?market=kalimati or a known AMPIS market UUID from /api/data-status. No query parameter can override a host.
- One Redis lease expires after 130 seconds, longer than the function budget of 120 seconds. The job stops starting work after 95 seconds. Per board allow 6.5 seconds for network responses and 2 MiB per response. One AMPIS GET per selected market, one Kalimati GET and at most one date POST. HTTP 429 or a 503 with Retry-After defers the remaining provider boards. The stored status includes retryAt. A missing or unusable delay defaults to 15 minutes. Direct reads share the pause only within a warm process. Inspect provider terms before retrying.
- Interpret 401 as missing or bad secret, 409 as concurrent owner, 400 as invalid market, 503 as total failure, 207 as mixed results and 200 as confirmed success including unchanged releases. Inspect savedSnapshots and unchanged separately. Check source date even on success.
- Read structured market_refresh logs and /api/data-status. Investigate missing runs, stale dates, unexpected counts, unresolved duplicates, repeated timeouts or write errors. If a status write failed, inspect the current release before replay. Do not clear the lock manually. An interrupted worker is safe to retry after expiry. Scheduled delivery, automatic alert forwarding and catch-up are unverified.
- Old prices:v1 keys remain untouched. They are not eligible for automatic migration. Prime v2 in isolated staging and verify data before promoting a deployment. Never restore synthetic writers or use an unavailable release as zero. Confirm the Upstash plan supports Lua and MSET, response sizes and retention. Version keys grow with changes and have no automatic expiry. Monitor storage and cost before enabling ongoing archival.

## Offline worker

Set ARCHIVE_PATH to an absolute persistent SQLite path outside the repository. Run `npm run ingest -- init`. Use `npm run ingest -- markets kalimati`, a specific AMPIS UUID, or `npm run ingest -- markets` for a bounded full pass after access approval. Use `npm run ingest -- customs` to stage links from configured fiscal pages. Discovery does not fetch workbooks. The separate opt-in [source check](TESTING.md) can inspect both XLSX releases, compare hashes and reconcile selected cells. Treat any mismatch as a pending revision. Retain the previous Git revision until review. Inspect discoveries and runs. Review interrupted running entries against accepted_days before retry. This worker has no scheduler attached and is not part of Vercel cron. Do not run both jobs against the same providers without budgeting requests.

Before migrating, use the SQLite online backup API or stop the worker and copy the closed database. Restore to a new path first. Verify PRAGMA integrity_check and foreign_key_check, counts, day pointers and sample releases. Switch ARCHIVE_PATH only after those checks pass. Migration 001 is additive. Restore the prior backup or apply a reviewed forward fix for incompatible changes. Never delete history as a rollback. For a cache incident restore from a provider backup into an isolated namespace and validate against release hashes. That hosted procedure has not been rehearsed.

Review a schema change against actual public source cells before adjusting acceptance thresholds. Do not treat a short response or a reappearing old digest as a correction. New editions or changed layouts require parser review. Archive only permitted content and retain hashes and row locators.

## Trade archive and release monitoring

Use Node 24, Python 3 with the standard library and an absolute persistent ARCHIVE_PATH. Back up any existing archive first. Migration 002 adds immutable trade releases, facts and the published_trade view. Opening a v1 database applies the forward migration. An older application must use its pre-migration backup on a separate path.

- Run `node scripts/trade-worker.mjs seed` to import all six reviewed extracts offline. Repeat to confirm unchanged results. Inspect runs and published_trade. The SQLite result and the Git-based public data are separate.
- Run `node scripts/trade-worker.mjs check` to exercise both published indexes and current downloads in disposable SQLite. The worker compares hashes, checks normalized selected cells and verifies partner arithmetic. No hosted credentials required.
- The persistent `scheduled` mode stores discoveries and checks each index's leading release. It skips already accepted downloads except on Sunday UTC. An unrecognized link or digest needs review. Failure returns nonzero and retains the previous pointer. Repeated head hashes preserve retrieval dates. A superseded hash cannot silently return.
- The optional [workflow](../.github/workflows/discover.yml) runs monitor mode with temporary storage. It checks two links daily at 06:23 UTC if enabled on the default branch with ENABLE_CUSTOMS_DISCOVERY=true, checking file contents on Sundays or for unknown links. No current schedule activation is claimed. Workflow dispatch also uses monitor mode. The worker reads at most two 24 MiB downloads and two indexes per invocation. Confirm usage rights, plan limits and failure notifications before activation.
- When a new report appears, inspect title, currency scale, HS edition, sheet totals and all selected forms. Reconcile partner sheets and check revisions. Change period and classification rules only after review. Commit approved raw cells, hash, locator, method and tests together. Retain the previous version in Git and SQLite. Never auto-approve on filename alone. On failure, inspect run status, verify the provider and rerun after recovery.

Each accepted market release additionally writes a day lookup in the same Redis operation. Monthly reads use at most 31 keys. Old releases without a day entry remain absent until replay or a reviewed migration. Monitor memory, response size and command costs.

## Dependencies

Use Node 24 for local and CI parity. Run `npm ci --ignore-scripts --no-audit --no-fund` and `npm audit` separately. Preserve the lockfile and check the actual resolved image library. For dependency updates run the source checks, browser exercises and a clean production build. A green registry audit does not assess upstream data accuracy or deployment configuration.

## Review queue and recovery · migration 003

Stop local workers and back up the SQLite database before opening it with this release. Schema 003 adds trade_review with a unique digest and canonical URL. It never feeds the published view. Restore the previous backup to a separate absolute path for rollback. Preserve any later runs for reconciliation. No production database migration was executed.

Use `node scripts/trade-worker.mjs backfill` with an absolute ARCHIVE_PATH to fetch missing reviewed workbooks, up to six bounded downloads with spacing. Retry the same command after a network failure. It skips saved digests including superseded revisions. Check `SELECT status,count(*) FROM runs GROUP BY status`, `SELECT count(*) FROM published_trade`, `PRAGMA integrity_check` and `PRAGMA foreign_key_check`. The reviewed snapshot has 76 current rows. Change this expected count alongside a future release.

Scheduled mode selects the latest fiscal month by Nepali month label. An unknown digest fails closed. Inspect trade_review privately for source_url, digest, first_seen and review_reason. The JSON contains untrusted selected cells bounded to 512 KiB. Never execute formulas, render markup or distribute the queue. A rejected download without an extract may have only a runs entry. Deduplicate by digest and URL. Archive the validated revision before promotion. Review the source release manifest, public selection, parser, schema and tests together.

## Ministry and weather monitoring

Run `node scripts/monitor-publications.mjs` manually. The optional [workflow](../.github/workflows/publications.yml) checks two public HTTPS listings Fridays at 07:41 UTC when ENABLE_PUBLICATION_DISCOVERY=true on the default branch. A mismatch or failed check exits 1 without changing published data. Confirm the latest page, document digest, issue and observation window. For a new ministry release check the column order, units and headers against the rendered pages before extending the extractor. Use Python with pypdf 7.3.0 for `python scripts/verify-production.py older.pdf newer.pdf`. The default mode checks both PDFs against stored cells. The --extract option emits candidate JSON to stdout. Only the public indexes are monitored, and links are never executed. Monitor duty and notification delivery remain unconfirmed.
