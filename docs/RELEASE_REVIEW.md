# NepalImports · December 14 pilot handoff

**Branch** [codex/evidence-first](https://github.com/siuee/nepalImports/tree/codex/evidence-first) · [review changes](https://github.com/siuee/nepalImports/compare/71c2c0ddb9ab383f7bfd433842042eb5b7fd0ea0...codex/evidence-first) · [tested code](https://github.com/siuee/nepalImports/tree/69f8a52d61e2f6a183b594687faf9ea6b0739605). Preview only. No production merge, public release, external notification or new paid infrastructure.

## Release decision

The [epic tracker](PROGRESS.md) records scope and open gates. The pilot can be reviewed. Production promotion and nationwide advisory expansion are on hold. Publishing a farm recommendation requires documented local suitability, compatible measurements and specialist review. The current field check correctly returns insufficient evidence when those requirements are missing. A user-reported prohibition stops planting guidance.

[Linux verification](https://github.com/siuee/nepalImports/actions/runs/49297834498) passed 46 Node tests with Redis, two Python tests, build, sitemap verification, 135 page checks, 21 additional route checks and Chrome at 390 and 1366 pixels. The expanded homepage test had identified overflow in an earlier run. After a narrow-screen layout fix both Linux and Windows passed, including the expanded regional comparison and bilingual question. This is an interaction check, not independent language or accessibility certification. [Test commands and failure history](TESTING.md).

## Follow a fact

Open the home question on onions or query `/api/evidence?topic=onion&lang=ne`. The source is [Nepal Customs FY 2082/83 annual workbook](https://giwmscdnone.gov.np/media/files/FTS_Upto_Ashadh_82_83_gdfkmo9.xlsx). HS 07031000 combines fresh or chilled onions and shallots. Sheet 5 A120:E120 reports 194,905,317 kg. Sheet 4 A393:F394 gives China 34 kg and India 194,905,283 kg, which sum to the published mass. The raw value of 7,980,844.6859450098 thousand NPR rounds to NPR 7,980,844,686. Fiscal YTD releases remain separate from the annual record. These data cannot identify local demand for onions alone.

Open `/municipalities/40702` for Byas. The municipal census area estimate has its own 2021/22 interval. The 2024/25 district report Table 1.5, PDF page 24 reports maize at 73,244 t on 22,195 ha with published yield 3.30 t/ha. [Source and verification log](DATA_SOURCES.md). Select Deuti to inspect the source domain. The application does not infer a farm elevation from the station, municipality or soil sample. The Damauli point response lacks a verified depth and has inconsistent texture components. Station observations, climate reanalysis, historical census, a lab entry and official production remain distinguishable.

## What changed for existing users

The original product and district URLs, trade and price routes and English/Nepali names remain. The production and trade endpoints now return more records. Consumers should select fiscalYear or sourceReleaseId and check referencePeriod before using a single value. No totals should be constructed by summing overlapping windows. The new read-only evidence API supports seven topics. The climate API retains the station parameter and adds a separate weekly observation query. Exact filters, units, statuses and errors are in [architecture](ARCHITECTURE.md), [dictionary](data-dictionary.md) and [methods](DATA_METHODOLOGY.md).

## Operations and open requirements

- [Backfill and recovery](operations.md) covers migration 003, rollback, a resumable worker, run history, the isolated review queue and source cooldowns. A real download failure left 64 rows in the local archive. A retry restored all 76. [Independent connected replay](https://github.com/siuee/nepalImports/actions/runs/49296855060) verified both passes.
- [DHM and ministry listing checks](https://github.com/siuee/nepalImports/actions/runs/49296271372) matched the reviewed bulletin and annual report. New publications require review before changing the public snapshot. The optional scheduled workflows are inactive on this review branch. Production Redis and cron credentials were unavailable. No hosted migration or production backup rehearsal occurred.
- The next operational test is an isolated hosted market refresh with the three server-side secrets in [operations](operations.md). Confirm plan limits and permission first. Rehearse duplicate, failure and rollback paths against the hosted store. No credential values belong in Git or chat.
- [Open evidence gates](KNOWN_LIMITATIONS.md) include geofenced private soil queries, approved local crop rules, an active forecast, evidence for seasonality, classification and revision comparability, hard evidence of commercial bottlenecks, and authorized international comparisons. Four regional pages failed validation. No extrapolation or fallback from another board. The optional financial worksheet, farm account system and sensors remain deferred as specified.

## Path manifest for this follow-up

### Source access, discovery and recovery

- [.github/workflows/evidence.yml](../.github/workflows/evidence.yml)
- [.github/workflows/publications.yml](../.github/workflows/publications.yml)
- [lib/ingestion/refresh.mjs](../lib/ingestion/refresh.mjs)
- [lib/prices/resolvePrices.mjs](../lib/prices/resolvePrices.mjs)
- [lib/prices/status.mjs](../lib/prices/status.mjs)
- [lib/sources/customs.mjs](../lib/sources/customs.mjs)
- [lib/sources/http.mjs](../lib/sources/http.mjs)
- [lib/sources/publications.mjs](../lib/sources/publications.mjs)
- [lib/storage/archive.mjs](../lib/storage/archive.mjs)
- [lib/storage/trade.mjs](../lib/storage/trade.mjs)
- [migrations/003_review.sql](../migrations/003_review.sql)
- [scripts/monitor-publications.mjs](../scripts/monitor-publications.mjs)
- [scripts/trade-worker.mjs](../scripts/trade-worker.mjs)
- [scripts/verify-production.py](../scripts/verify-production.py)

### Source fields, units, crop domains and calculations

- [data/ampis-aliases.json](../data/ampis-aliases.json)
- [data/tanahu-crops.json](../data/tanahu-crops.json)
- [data/trade-history.json](../data/trade-history.json)
- [lib/analytics/assessment.mjs](../lib/analytics/assessment.mjs)
- [lib/analytics/history.mjs](../lib/analytics/history.mjs)
- [lib/analytics/leads.mjs](../lib/analytics/leads.mjs)
- [lib/analytics/physical.mjs](../lib/analytics/physical.mjs)
- [lib/analytics/questions.mjs](../lib/analytics/questions.mjs)
- [lib/analytics/quotes.mjs](../lib/analytics/quotes.mjs)
- [lib/domain/maize.mjs](../lib/domain/maize.mjs)
- [lib/sources/customsRecords.mjs](../lib/sources/customsRecords.mjs)
- [lib/sources/market.mjs](../lib/sources/market.mjs)
- [lib/sources/markets.mjs](../lib/sources/markets.mjs)
- [lib/sources/production.mjs](../lib/sources/production.mjs)
- [lib/sources/registry.mjs](../lib/sources/registry.mjs)
- [lib/sources/tanahu.mjs](../lib/sources/tanahu.mjs)
- [lib/sources/trade.mjs](../lib/sources/trade.mjs)
- [lib/sources/weekly.mjs](../lib/sources/weekly.mjs)
- [lib/sources/yearbook.mjs](../lib/sources/yearbook.mjs)

### Routes, profiles and accessible presentation

- [app/api/climate/route.js](../app/api/climate/route.js)
- [app/api/evidence/route.js](../app/api/evidence/route.js)
- [app/api/production/route.js](../app/api/production/route.js)
- [app/api/trade/route.js](../app/api/trade/route.js)
- [app/data-sources/page.jsx](../app/data-sources/page.jsx)
- [app/evidence.css](../app/evidence.css)
- [app/methodology/page.jsx](../app/methodology/page.jsx)
- [app/trade/page.jsx](../app/trade/page.jsx)
- [components/Census.jsx](../components/Census.jsx)
- [components/FieldCheck.jsx](../components/FieldCheck.jsx)
- [components/History.jsx](../components/History.jsx)
- [components/MarketComparison.jsx](../components/MarketComparison.jsx)
- [components/PhysicalScenario.jsx](../components/PhysicalScenario.jsx)
- [components/ProductDetailTabs.jsx](../components/ProductDetailTabs.jsx)
- [components/PublicEvidence.jsx](../components/PublicEvidence.jsx)
- [components/TradeExplorer.jsx](../components/TradeExplorer.jsx)
- [components/Yearbook.jsx](../components/Yearbook.jsx)
- [components/home/MarketSection.jsx](../components/home/MarketSection.jsx)
- [components/home/OpportunitySection.jsx](../components/home/OpportunitySection.jsx)

### Regression coverage

- [scripts/smoke.mjs](../scripts/smoke.mjs)
- [tests/browser.cjs](../tests/browser.cjs)
- [tests/market.test.mjs](../tests/market.test.mjs)
- [tests/production.test.mjs](../tests/production.test.mjs)
- [tests/publications.test.mjs](../tests/publications.test.mjs)
- [tests/questions.test.mjs](../tests/questions.test.mjs)
- [tests/scenario.test.mjs](../tests/scenario.test.mjs)
- [tests/trade.test.mjs](../tests/trade.test.mjs)
- [tests/variety.test.mjs](../tests/variety.test.mjs)
- [tests/worker.test.mjs](../tests/worker.test.mjs)
- [tests/yearbook.test.mjs](../tests/yearbook.test.mjs)

### Handbook and operator guidance

- [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md)
- [docs/DATA_METHODOLOGY.md](../docs/DATA_METHODOLOGY.md)
- [docs/DATA_SOURCES.md](../docs/DATA_SOURCES.md)
- [docs/IMPLEMENTATION_PLAN.md](../docs/IMPLEMENTATION_PLAN.md)
- [docs/KNOWN_LIMITATIONS.md](../docs/KNOWN_LIMITATIONS.md)
- [docs/PROGRESS.md](../docs/PROGRESS.md)
- [docs/RELEASE_REVIEW.md](../docs/RELEASE_REVIEW.md)
- [docs/TESTING.md](../docs/TESTING.md)
- [docs/data-dictionary.md](../docs/data-dictionary.md)
- [docs/operations.md](../docs/operations.md)
