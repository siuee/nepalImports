# Verification

Tested with Node 24.13.1 on Windows, Next 15.5.27, React 19.2.8. The original Next 15.5.15 production build also succeeded before edits. The GitHub checkout was reconstructed through the connector. Its starting tree matched 0904d2b1edbc8a271c2104a50ccc1fec9518b159 exactly.

| Command | Observed result |
| --- | --- |
| npm ci --offline --ignore-scripts --no-audit --no-fund with prepared local npm cache | Exit 0 after resolving cache misses. Integrity-checked locked packages. Full registry audit unavailable |
| npm ls --depth=0 | Exit 0 |
| npm run lint | Exit 0. Custom public-source audit, not ESLint. Checks legacy references, synthetic generators, catalog shape, source origins and selected unsupported claims |
| npm test | Exit 0. 18 tests passed locally with the optional Redis container test skipped. The initial Linux suite passed 17 tests including a disposable Redis service. Two more tests cover official workbook releases and rejection paths. Synthetic inputs confined to tests. Includes SQLite migration, backup, restore, SQL abort, idempotency, replay, source integrity, unknown units, BS dates, model variables, physical scenarios, YTD gaps and map identity |
| npm run build | Exit 0. Includes sitemap regeneration. 131 static pages generated |
| npm run smoke | Exit 0. Starts a local production server on loopback port 31978, checks 124 pages and 11 additional API, sitemap and negative routes. No write credentials |
| git diff --check | Exit 0 after whitespace cleanup |
| npm run ingest -- init | Exit 0. Requires ARCHIVE_PATH |
| Node market fetch and Customs worker | Exit 1. DNS unavailable. A test uncovered an undefined error-code binding, fixed and covered by a regression test. Recheck recorded a sanitized rejection |

## Evidence boundary

- TR-01/02/03 and UX-01 have source, schema and route coverage. TR-04/05 cover the pure incremental-month guard only. TR-08 preserves strings and an unknown HS edition. TR-06/07/09–11 are not implemented end to end.
- MK-01–04 and MK-06 exercise identity and quote semantics. No MK-05 seasonality. IN-01–07 cover replay, failure and auth paths with SQLite, test adapters and simulated Redis replies. The [Linux run](https://github.com/siuee/nepalImports/actions/runs/49203424768) also ran the actual Lua script on Redis 7 using redis-cli and confirmed publication, replay protection and lease ownership. Hosted Upstash, cross-instance behavior and IN-08 remain unproved. IN-09 exercises exact board dates, not all fiscal transitions.
- SO-01/02/03 cover parser behavior. No reviewed rules or SO-04–06 acceptance. AG-01/02 exercise checks and scope boundaries, AG-04 and OP-03 cover arithmetic only. No yield-gap or import-displacement estimates.
- SEC-01/02 include isolated transport and markup failures. No private point intake. UX-02 needs browser, accessibility and language review. No LLM is enabled. AI acceptance cannot be inferred.
- A separate manual exercise fed the 92 actual AMPIS Birtamod rows into the parser with reconstructed headers and tables and ingested them twice into in-memory SQLite. First saved, second unchanged. The source day and the first average matched. That exercise alone did not validate HTTP transport or redistribution. See the separate connected checks below.
- The NARC documentation demo JSON was retrieved and its variable strings passed into parsePoint. A texture discrepancy was detected. This is a public example only.

## Staging acceptance before promotion

Confirm terms and quotas. In isolated staging compare each real board, exact returned market and date, labels, units, sampled raw rows, counts, duplicate behavior and empty-day responses. Verify a saved run, repeat, corrected version, network interruption, invalid write token and concurrent scheduler attempt. Check that last-good reads preserve dates and show errors. Rehearse restoration. Verify the deployment-specific schedule and all source pages in both languages. A passing offline suite alone cannot satisfy these gates.

## Connected and workbook checks

Run `python tests/workbooks_test.py` for synthetic ZIP structure, path rejection, shared strings and inert formula checks. Run `node scripts/check-sources.mjs` only when permitted to check representative public sources. CHECK_WORKBOOKS=1 additionally requires python3 and reads two bounded XLSX responses in memory. WORKBOOKS_ONLY=1 skips the market, FX and soil checks. The optional CI step runs on a push marked [source-check], optionally combined with [workbooks-only]. It logs warnings separately from deterministic test outcomes. A green workflow alone says nothing about availability. Inspect source-check entries and [the access log](DATA_SOURCES.md). No production database credentials are needed.
