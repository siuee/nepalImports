# NepalImports · कृषि Nepal

Explore Nepal’s agricultural trade and local production evidence, named wholesale markets and questions to check before growing or processing a crop. Coverage is deliberately limited. This branch contains selected historical records and a market publication pipeline under review.

## Run locally

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. No credentials are needed for historical pages or offline tests. Network sources may be unavailable. Follow [operations](docs/operations.md) for a separate test store and the optional SQLite worker. Never use production credentials for development.

Run `npm run lint`, `npm test`, `npm run build` and `npm run smoke` in order. The lint command checks the public evidence policy. See [testing](docs/TESTING.md) for its limits.

## Evidence and contributions

Start with [progress](docs/PROGRESS.md), [the release plan](docs/IMPLEMENTATION_PLAN.md), [source checks](docs/DATA_SOURCES.md), [methods](docs/DATA_METHODOLOGY.md), [architecture](docs/ARCHITECTURE.md) and [known limitations](docs/KNOWN_LIMITATIONS.md).

Include an original source, date, unit, geography, locator, licensing check and negative tests with any new observation. Submit corrections via GitHub issues without private data. Never fill an unavailable value with a guess. The software license does not grant rights to third-party datasets.
