# Architecture and trust boundaries

Next.js 15 App Router keeps the existing routes, CSS, map library, navigation and Vercel rendering model. All credentials stay in server code. A catalog entry is an identity, never a financial observation.

## Publication paths

1. The small [yearbook module](../lib/sources/yearbook.mjs) is an immutable, versioned historical selection. Field checks run on import and before build. Static home and Tanahu components read the same objects as the bounded read APIs. [Customs records](../lib/sources/customsRecords.mjs) validate selected workbook fields and reconcile two tables per release. Updates require a reviewed commit and tests.
2. [Board registry](../lib/sources/markets.mjs) selects an exact source URL. [Acquisition](../lib/sources/http.mjs) refuses unknown origins and redirects, limits streamed bytes and time, and verifies MIME. [Parser](../lib/sources/market.mjs) preserves raw prices, labels and row locators. Validation is repeated before and after storage.
3. [Authenticated job](../lib/ingestion/refresh.mjs) acquires a Redis lease and runs in a bounded window. A Lua compare-and-set verifies ownership and previous release. MSET publishes the immutable version and current pointer payload together. A repeat is acknowledged separately from a new write. Status recording is separate and may fail after the data commit. Never increment the saved count for an unconfirmed write.
4. With a configured store, public routes read v2 releases only. A failed refresh retains original date and last approved release. Without storage they can check the board directly with a process-local request cache, without claiming durability. No fallback to another market or production origin. A failed Redis read cannot guarantee access to last-good data.
5. [Node worker](../scripts/ingest.mjs) runs on persistent storage outside the web process. SQLite constraints and transactions retain release history, runs, raw fields and one accepted release per market day. This is a separate tested offline path, **not synchronized to the deployed Redis namespace**. A shared relational service and restore rehearsal on staging remain necessary. Customs discovery writes candidate metadata only.
6. [NARC](../lib/sources/narcSoil.mjs) restricts network testing to the public example. No farm coordinates accepted. [Scenario functions](../lib/analytics/physical.mjs) run in the browser with user values. No paid service, generated guidance or LLM calls.

## HTTP contracts

| Entry point | Contract |
| --- | --- |
| /api/prices, /api/live/ampis, /api/live/kalimati | Dated board with items, unit and average/minimum/maximum keys. Unknown source or market returns 400. Without usable data return 503 and empty items. Read path prefers stored evidence regardless of the old preferCache hint |
| /api/premium-prices | Deprecated. HTTP 200 unavailable envelope replaces legacy per-slug object. All internal callers migrated |
| /api/live/forex, /api/live/weather, /api/live/pulse | Validated dated FX, approximate model point and optional summaries. Failures omit a feed or return sanitized errors |
| /api/production, /api/trade | Selected rows only. Exact geoId and cropId or commodityId, hsCode, sourceId and periodType. Mixed periods produce a null top-level referencePeriod and a list of referencePeriods. Unknown coverage returns 200 unavailable, invalid filters return 400. No unbounded upstream requests |
| /api/data-status | Public source directory, saved market checks and yearbook coverage. Does not expose credentials or raw errors |
| /api/cron/refresh-prices | Daily authenticated invocation and selective manual recovery. See [operations](operations.md) |

## Extension policy

Add a registry entry with publisher, scope, terms, cadence and access review. Implement a separate parser and deterministic validator with negative tests. Version changes to mapping, parser and date handling. Keep unreviewed releases in staging. Require compatible scopes, releases, periods, units and source locators before calculating or comparing values. Add a missing-data state, update the public source page, run the offline suite and document live evidence separately.
