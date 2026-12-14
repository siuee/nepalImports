# Verification

The first table records the original branch checks. See [the latest pass](#release-review-december-14) for the expanded pilot. Tested with Node 24.13.1 on Windows, Next 15.5.29, React 19.2.8. The original Next 15.5.15 production build also succeeded before edits. The GitHub checkout was reconstructed through the connector. Its starting tree matched 0904d2b1edbc8a271c2104a50ccc1fec9518b159 exactly.

| Command | Observed result |
| --- | --- |
| npm ci --offline --ignore-scripts --no-audit --no-fund with prepared local npm cache | Exit 0 after resolving cache misses. Integrity-checked locked packages. Registry access was unavailable in this baseline run. See subsequent audit below |
| npm ls --depth=0 | Exit 0 |
| npm run lint | Exit 0. Custom public-source audit, not ESLint. Checks legacy references, synthetic generators, catalog shape, source origins and selected unsupported claims |
| npm test | Exit 0. 32 local passes, optional Redis service skipped locally. [Connected run](https://github.com/siuee/nepalImports/actions/runs/49239305291) passed all 33 including real Redis 7. Synthetic inputs confined to tests. Includes SQLite migration, backup, restore, SQL abort, idempotency, replay, source integrity, unknown units, BS dates, model variables, physical scenarios, YTD gaps and map identity |
| npm run build | Exit 0. Includes sitemap regeneration. 146 static pages generated |
| npm run smoke | Exit 0. Starts a local production server on loopback port 31978, checks 135 pages and 19 additional API, sitemap and negative routes. No write credentials |
| git diff --check | Exit 0 after whitespace cleanup |
| npm run ingest -- init | Exit 0. Requires ARCHIVE_PATH |
| Node market fetch and Customs worker | Exit 1. DNS unavailable. A test uncovered an undefined error-code binding, fixed and covered by a regression test. Recheck recorded a sanitized rejection |

## Evidence boundary

- TR-01/02/03 and UX-01 have source, schema and route coverage. TR-04/05 cover the pure incremental-month guard only. TR-08 preserves strings and an unknown HS edition. TR-06/07/09–11 have scoped arithmetic, worksheet or rejection tests. No full historical comparison release.
- MK-01–04 and MK-06 exercise identity and quote semantics. MK-05 rejects sparse monthly summaries. No seasonality inference. IN-01–07 cover replay, failure and auth paths with SQLite, test adapters and simulated Redis replies. The [Linux run](https://github.com/siuee/nepalImports/actions/runs/49203424768) also ran the actual Lua script on Redis 7 using redis-cli and confirmed publication, replay protection and lease ownership. Hosted Upstash, cross-instance behavior and IN-08 remain unproved. IN-09 exercises exact board dates, not all fiscal transitions.
- SO-01/02/03 cover parser behavior. SO-04–06 exercise abstention, a reported land restriction and lab method separation. Local review remains pending. AG-01/02 exercise checks and scope boundaries, AG-04 and OP-03 cover arithmetic only. AG-03 refuses incompatible peers. OP-04 tests matching, capping and surplus. No actual displacement prediction.
- SEC-01/02 include isolated transport and markup failures. No private point intake. SEC-03 rejects private coordinates. UX-02 has selected browser coverage and needs human accessibility and language review. No LLM is enabled. AI acceptance cannot be inferred.
- A separate manual exercise fed the 92 actual AMPIS Birtamod rows into the parser with reconstructed headers and tables and ingested them twice into in-memory SQLite. First saved, second unchanged. The source day and the first average matched. That exercise alone did not validate HTTP transport or redistribution. See the separate connected checks below.
- The NARC documentation demo JSON was retrieved and its variable strings passed into parsePoint. A texture discrepancy was detected. This is a public example only.

## Staging acceptance before promotion

Confirm terms and quotas. In isolated staging compare each real board, exact returned market and date, labels, units, sampled raw rows, counts, duplicate behavior and empty-day responses. Verify a saved run, repeat, corrected version, network interruption, invalid write token and concurrent scheduler attempt. Check that last-good reads preserve dates and show errors. Rehearse restoration. Verify the deployment-specific schedule and all source pages in both languages. A passing offline suite alone cannot satisfy these gates.

## Connected and workbook checks

Run `python tests/workbooks_test.py` for synthetic ZIP structure, path rejection, shared strings and inert formula checks. Run `node scripts/check-sources.mjs` only when permitted to check representative public sources. CHECK_WORKBOOKS=1 additionally requires python3 and reads two bounded XLSX responses in memory. WORKBOOKS_ONLY=1 skips the market, FX and soil checks. The optional CI step runs on a push marked [source-check], optionally combined with [workbooks-only]. It logs warnings separately from deterministic test outcomes. A green workflow alone says nothing about availability. Inspect source-check entries and [the access log](DATA_SOURCES.md). No production database credentials are needed.

## Additional verification on 14 December

- [GitHub Actions](https://github.com/siuee/nepalImports/actions/runs/49239305291) passed the public audit, two Python tests, 33 Node tests, production build, generated-file checks and 135 pages plus 19 additional route checks. Commands exited 0. Local Node 24 reports experimental SQLite support. The local Redis test is skipped without the disposable service.
- [Browser interactions](../tests/browser.cjs) ran in headless Chrome at widths 390 and 1366 on the local production build in CI. Verified crop abstention, prohibition, optional lab entry and reset, absence of assessment submissions by the local form, changes to HS/period/flow, unknown coverage, no page errors and no page-level horizontal overflow. Re-run with a push marked [browser-test]. The job installs a pinned Playwright core outside the project. This covers selected workflows, not every device, accessibility criterion or production environment.
- Local `node scripts/trade-worker.mjs seed` ran twice, exit 0, 29 rows both times. The first live worker run returned 1 after a link mismatch. After restricting equivalent URL normalization to parentheses, [the rerun](https://github.com/siuee/nepalImports/actions/runs/49239130216) completed both actual workbook comparisons with matching digests and 12 plus 17 rows. Changed links, unknown hashes, content tampering and partial writes are separate negative cases.
- The [climate check](https://github.com/siuee/nepalImports/actions/runs/49207506603) confirmed 10,958 days. That run also recorded the rejected Pokhara quote and unavailable precise point. A [separate check](https://github.com/siuee/nepalImports/actions/runs/49237885315) retrieved Damauli's listed public point and Kawasoti rows. These are separate observations. The NSO technical-report transcription was checked for interval consistency, not independently surveyed.
- OP-01/02 and AI-01/02 cover fixed question topics, source presence and refusal of generated inputs. No LLM was exercised. OP-05 still needs product-specific regulatory review.

## Dependency maintenance

The December 14 registry check became available after the original offline run. Updating only Next to 15.5.28 left the old sharp selection in place and the registry reported 10 affected packages. Next 15.5.29, sharp 0.35.5 and explicit transitive overrides now resolve together. The subsequent full npm audit JSON reported zero known vulnerabilities. Local source and unit tests passed under this selection. Repeat audit against the lockfile and run the browser and live adapter checks on each dependency change. Do not remove the overrides until upstream resolutions and tests support it.

## Release review December 14

| Check | Observed |
| --- | --- |
| npm run lint, npm test | Exit 0. Local Windows 45 passes and one skipped Redis-container test. The hosted runner provisions Redis 7 for that test |
| python tests/workbooks_test.py | Exit 0, two workbook tests |
| python scripts/verify-production.py older.pdf newer.pdf | Exit 0 with pypdf 7.3.0, 63 raw rows from two digest-pinned reports matched. Rendered pages checked separately. 61 accepted and two barley rows excluded |
| npm run build, npm run smoke | Exit 0, 147 generated static pages, 135 page checks and 21 further route checks |
| node scripts/trade-worker.mjs seed, repeated | Exit 0 twice. Six approved workbooks, 76 current rows before and after repeat |
| node scripts/trade-worker.mjs backfill | Local first pass exited 1 after one download failure, preserving 64 rows. Second pass fetched only the missing 12-row report and exited 0. Third pass exited 0 with no new run. Six saved, one rejected, integrity ok and no foreign-key failures. [Connected backfill](https://github.com/siuee/nepalImports/actions/runs/49296855060) completed both passes, six runs and 76 rows |
| node scripts/monitor-publications.mjs | [Connected run](https://github.com/siuee/nepalImports/actions/runs/49296271372) reached both official indexes and matched both known releases. The ministry index had a TLS failure locally. This opt-in check logs errors independently from the offline suite |
| node tests/browser.cjs | Windows Chrome passed at widths 390 and 1366 with Playwright Core 1.56.1 installed separately. Covers a reported prohibition, missing evidence, named maize domain mismatch, lab reset and privacy, physical comparison, trade filters, market comparison and annual onion answer. Regional market interactions use an isolated fixture. Live prices are checked separately |

See [source checks](DATA_SOURCES.md) for original reports and live market parsing. Browser, lease, rejected workbook, correction, geographic exclusion, scenario and cooldown tests deliberately inject fixtures for specific branches. Test data do not supply published observations. The [earlier Linux interaction run](https://github.com/siuee/nepalImports/actions/runs/49297220864) exposed page overflow after opening the home comparison. The narrow-screen follow-up is tracked in the [release review](RELEASE_REVIEW.md).
