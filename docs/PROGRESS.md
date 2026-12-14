# Implementation status

**13 December 2026 US Central · codex/evidence-first · review only.** No complete platform release is claimed. Source-access and staging gates remain open.

| Work | Evidence | Remaining gate |
| --- | --- | --- |
| E01 trust | [Claim inventory](legacy_claims.md). Random writers, fabricated market JSON, unsupported counters, import rankings, metadata offers, calendar and guidance paths retired. Profile slugs, catalog, search, district map and public route names preserved | Live browser and provider regression checks |
| E02 semantics | Source directory, exact board labels, units, explicit date parsing, release IDs and yearbook keys | Official geo codes, reviewed aliases and HS edition |
| E03 storage | Migration 001, worker archive, transaction, revision, backup and restore tests | Hosted canonical store and synchronization |
| E04 scheduler | Auth, selective retry, lease, confirmed writes, partial failures and status logs | Staging Redis, quotas, timing, monitoring and catch-up |
| E05 market | Live Kalimati and Birtamod HTTP checks and temporary SQL replay passed | Other boards, release timing and retention rights |
| E06–07 trade | Customs workbook discovery and checked HS 07031000 records for FY 2082/83 and FY 2083/84 through Kartik. Historical FY 2080/81 selection and source links | Other commodities, revisions, full annual reconciliation, HS history and unattended promotion |
| E08–09 production and geography | Tanahu maize and wheat in district profile and API. All district and product pages resolve | Byas census, yearbook visual check, boundary vintage and independent review |
| E10–13 farmer evidence | Public NARC demo parsed, inconsistency flagged. Weather labeled as modeled. No automated planting advice | Geofence, soil terms, critical factors, crop evidence and full pilot decision |
| E14–16 physical planning | Blank physical scenarios in Tanahu and dried ginger local checks. Processing and storage questions labeled research | Peer selection, market history, physical displacement and documented bottlenecks |
| E17–19 export and transparency | Source register, health endpoint, methodology, correction links and bilingual wording | Export requirements, licensing and editorial review |
| E20–22 expansion | Deferred | Full pilot, permission and measurement quality |

## Tanahun / Byas pilot

Byas tables, reviewed thresholds, field assessment and evidenced enterprise lead remain blocked. Current and annual Customs records trace one grouped product to both source sheets. Historical crop rows and a public Kailali point demonstrate limited source handling only. Birtamod demonstrates regional price validation outside the target district. The failure exercise and recovery instructions are in [testing](TESTING.md) and [operations](operations.md). None establish a Byas crop recommendation.

## Verification and next gate

The [test report](TESTING.md) records build, smoke and negative cases. [Methods](DATA_METHODOLOGY.md) trace the calculations. [Data sources](DATA_SOURCES.md) document actual retrieval versus candidates. [Limitations](KNOWN_LIMITATIONS.md) define the release hold. The smallest next step is a connected staging run for one permitted market, comparing original HTML to saved release, duplicates, correction and failed refresh. Keep public access limited to the approved scope.

For the exact path manifest, run `git diff --name-status --no-renames d83ac46e4ba9c721cfd968c5ccc40ad448b87c59 HEAD` or open the [branch comparison](https://github.com/siuee/nepalImports/compare/main...codex/evidence-first). See [architecture](ARCHITECTURE.md) for interfaces and [the full plan](IMPLEMENTATION_PLAN.md) for dependencies.
