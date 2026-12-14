# Architecture and trust boundaries

Next.js 15 App Router keeps the existing routes, CSS, map library, navigation and Vercel rendering model. All credentials stay in server code. A catalog entry is an identity, never a financial observation.

## Publication paths

1. The small [yearbook module](../lib/sources/yearbook.mjs) is an immutable, versioned historical selection. Field checks run on import and before build. Static home and Tanahu components read the same objects as the bounded read APIs. [Trade records](../lib/sources/trade.mjs) reconcile export and import sheets against their own partner sheets. The original grouped onion trace remains separately reproducible. Updates require a reviewed commit and tests.
2. [Board registry](../lib/sources/markets.mjs) selects an exact source URL. [Acquisition](../lib/sources/http.mjs) refuses unknown origins and redirects, limits streamed bytes and time, and verifies MIME. [Parser](../lib/sources/market.mjs) preserves raw prices, labels and row locators. Validation is repeated before and after storage.
3. [Authenticated job](../lib/ingestion/refresh.mjs) acquires a Redis lease and runs in a bounded window. A Lua compare-and-set verifies ownership and previous release. MSET publishes the immutable version and current pointer payload together. A repeat is acknowledged separately from a new write. Status recording is separate and may fail after the data commit. Never increment the saved count for an unconfirmed write.
4. With a configured store, public routes read v2 releases only. A failed refresh retains original date and last approved release. Without storage they can check the board directly with a process-local request cache, without claiming durability. No fallback to another market or production origin. A failed Redis read cannot guarantee access to last-good data.
5. [Node worker](../scripts/ingest.mjs) runs on persistent storage outside the web process. SQLite constraints and transactions retain release history, runs, raw fields and one accepted release per market day. This is a separate tested offline path, **not synchronized to the deployed Redis namespace**. A shared relational service and restore rehearsal on staging remain necessary. The separate trade worker stages links, validates reviewed workbooks and updates published_trade in a transaction. The app reads approved data from the versioned Git extract.
6. [NARC](../lib/sources/narcSoil.mjs) parses only fixed public sample points. No farm coordinates accepted. [Scenario functions](../lib/analytics/physical.mjs) run in the browser with user values. No paid service, generated guidance or LLM calls.

## HTTP contracts

| Entry point | Contract |
| --- | --- |
| /api/prices, /api/live/ampis, /api/live/kalimati | Dated board with items, unit and average/minimum/maximum keys. Unknown source or market returns 400. Without usable data return 503 and empty items. Read path prefers stored evidence regardless of the old preferCache hint |
| /api/premium-prices | Deprecated. HTTP 200 unavailable envelope replaces legacy per-slug object. All internal callers migrated |
| /api/live/forex, /api/live/weather, /api/live/pulse | Validated dated FX, approximate model point and optional summaries. Failures omit a feed or return sanitized errors |
| /api/production, /api/trade | Selected rows only. Exact geoId, cropId and fiscalYear (2081-82) or commodityId, hsCode, flow, sourceId, sourceReleaseId and periodType. Mixed periods produce a null top-level referencePeriod and a list of referencePeriods. Unknown coverage returns 200 unavailable, invalid filters return 400. No unbounded upstream requests |
| /api/data-status | Public source directory, saved market checks and yearbook coverage. Does not expose credentials or raw errors |
| /api/cron/refresh-prices | Daily authenticated invocation and selective manual recovery. See [operations](operations.md) |

## Pilot contracts

| Entry | Scope |
| --- | --- |
| /trade | Selected import and export declarations. Optional hsCode and flow configure the view. Static data validated on module load |
| /api/prices/history | market, commodityId, unit and Gregorian month YYYY-MM. Up to 31 Redis keys for one named market, confirmed snapshots only. No provider request |
| /api/municipalities | Optional geoId such as municipality:40702. Historical NSO M1–M3 estimates, uncertainties and codes. No polygon claim |
| /municipalities/[code] | Ten Tanahu profiles. The selected municipality has its own context, separate from district data and fixed public points |
| /api/soil?point=damauli-public | Stored point and source strings, texture check and limits. No user latitude or longitude |
| /api/climate?station=0817 | Versioned Damauli ERA5 summary, grid and period. No dynamic point retrieval |
| POST /api/assessment | JSON with geoId and cropId plus the optional enumerated inputs in [assessment.mjs](../lib/analytics/assessment.mjs). Up to 4096 bytes. No query strings, no identifiers for individual farmers, no persistence. The web form uses the same pure function locally |

## Reviewed releases and derived views

- The [production reader](../lib/sources/production.mjs) consumes the [selected district cells](../data/tanahu-crops.json) from two digest-pinned reports. The original yearbook selection remains available internally for regression checks. The production API returns each crop-year once.
- Trade reads the [annual and recent window](../data/trade-releases.json) and [additional periods](../data/trade-history.json). A release-specific download uses sourceReleaseId. SQLite migration 003 stores rejected selected cells separately from published_trade. The public site reads reviewed Git snapshots. CI and operator SQLite files do not update Vercel.
- GET /api/evidence requires one topic from [the allowlist](../lib/analytics/questions.mjs) and lang=en or lang=ne. No free-form prompt, arbitrary joins or external reads. GET /api/climate?scope=tanahu-weekly returns historical observations. The existing station query retains its original grid response.
- Maize assessment accepts an optional varietyId from [NARC domains](../lib/domain/maize.mjs), zone and elevationM. Other crops reject these fields. The UI computes the result in the tab. A disabled control prevents submitting before hydration. Publication monitoring runs separately from rendering.

## Extension policy

Add a registry entry with publisher, scope, terms, cadence and access review. Implement a separate parser and deterministic validator with negative tests. Version changes to mapping, parser and date handling. Keep unreviewed releases in staging. Require compatible scopes, releases, periods, units and source locators before calculating or comparing values. Add a missing-data state, update the public source page, run the offline suite and document live evidence separately.
