# NepalImports · कृषि Nepal

Explore Nepal’s agricultural trade and local production evidence, named wholesale markets and questions to check before growing or processing a crop. The review branch includes an agricultural trade explorer, dated market history when storage is configured, and a Tanahu pilot with census estimates, climate, a public soil model and cautious crop checks.

## Start exploring

- Open `/trade` to inspect imports, exports, source cells and partners. Compare the same form and time window.
- Open `/municipalities/40702` for Byas or `/districts/tanahu` for the municipality selector. Inputs in the crop form stay in the tab. A result can be insufficient evidence.
- Open `/data-sources` and `/methodology` for coverage, uncertainty and verification. No production rollout or nationwide crop suitability is claimed.

## Run locally

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. No credentials are needed for historical pages or offline tests. Network sources may be unavailable. Follow [operations](docs/operations.md) for a separate test store and the optional SQLite worker. Never use production credentials for development.

Run `npm run lint`, `npm test`, `npm run build` and `npm run smoke` in order. The lint command checks the public evidence policy. See [testing](docs/TESTING.md) for its limits.

## Evidence and contributions

Start with [progress](docs/PROGRESS.md), [the release plan](docs/IMPLEMENTATION_PLAN.md), [source checks](docs/DATA_SOURCES.md), [methods](docs/DATA_METHODOLOGY.md), [architecture](docs/ARCHITECTURE.md) and [known limitations](docs/KNOWN_LIMITATIONS.md).

Include an original source, date, unit, geography, locator, licensing check and negative tests with any new observation. Submit corrections via GitHub issues without private data. Never fill an unavailable value with a guess. The software license does not grant rights to third-party datasets.
