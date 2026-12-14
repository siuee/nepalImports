# Implementation status

**14 December 2026 · codex/evidence-first · preview only.** The latest implementation is a geographically limited pilot. No production migration, public rollout or nationwide suitability claim.

| Work | Implemented and tested | Remaining release gate |
| --- | --- | --- |
| E01 trust | [Claim inventory](legacy_claims.md), removal of synthetic writers, unsupported offers and rankings, source audit, route checks | Complete independent content audit and review current production after authorized rollout |
| E02 semantics | Raw labels and units, date conversion, country and municipality keys, form-specific HS dictionary and exact market aliases | HS edition, larger alias review and boundary vintage |
| E03 storage | Migrations 001 and 002. Market archive, trade revision pointers, transactions, replay and local restore exercise | Hosted synchronization and production recovery rehearsal |
| E04 scheduling | Confirmed writes, leases, selective retry, mixed outcomes, daily Vercel config, optional Customs monitoring | Hosted quotas, cron timing, automatic catch-up, alerting and permission |
| E05 and E15 markets | Kalimati, Birtamod and Kawasoti live checks, monthly Redis history lookup, 15-day gate and exact variant restrictions | Pokhara rejected, other boards unverified. No full seasonal cycles or farm-gate prices |
| E06–07 trade | 29 records across 11 HS codes, two periods, import and export partner reconciliation, live SQLite replay path, explorer, downloadable JSON | Further release formats, longer comparable series, general automatic promotion, supply analysis and licensing |
| E08–09 production and geography | Two historical Tanahu district crop groups. Ten official municipal codes with 30 NSO estimates and uncertainty. District navigation and municipal routes | Latest annual release, underlying XLSX access, irrigation, ward polygons and visual source review |
| E10 soil | Actual public Damauli NARC query, normalized properties, flagged texture inconsistency and stored API response | Private location lookups require terms, verified polygons, privacy controls, resolution and model metadata |
| E11–13 crop check | Twelve FAO global reference profiles. 1991–2020 ERA5 grid. Local-only form and stateless assessment endpoint with conservative outcomes | Local variety, season and method review, site constraints, local advisories, measured validation |
| E14 physical planning | Area and yield, drying recovery and compatible extra supply with overlap cap and surplus | Peer cohorts, validated area definitions and attainable-yield evidence |
| E16 research | National maize imports and district crop documentation lead to a cooperative quality-control question. Storage, processing and buyer checks stay open | Local interviews, dated volumes, observed losses, capacity and quality evidence |
| E17 exports | Selected destination records, declared values, product forms and partner concentration | Destination and regulatory review, wider coverage and authorized international comparisons |
| E18–19 transparency | Dated source records, health, uncertainty, methodology, correction links and English/Nepali labels | Review by Nepali-language and agriculture specialists, broader accessibility and rights audit |
| E20 optional assistant | Deterministic cited question set with abstention for profit and unsupported topics | No generated answers, model or paid API. Full assistant deferred |
| E21–22 expansion | Existing nationwide navigation maintained. Evidence stays within its source scope | Full pilot approval before expansion. Farm accounts, IoT, financial worksheet and private logs deferred per specification |

## Tanahu and Byas pilot checklist

| §16.1 | Evidence |
| --- | --- |
| a · trade | [Live worker](https://github.com/siuee/nepalImports/actions/runs/49239130216) reconciled both releases including HS 10059000. FY 2083/84 Shrawan–Kartik imports, sheet 5 row 237. Original strings and partner locators in [extracts](../data/trade-releases.json) |
| b · production | FY 2080/81 ministry Table 1.5. Tanahu maize and wheat. One-tonne provincial subtotal differences remain disclosed |
| c · municipality | NSO 2021/22 Appendix 2, Byas serial 433, code 40702. Holding area estimate 4,492 ha, published 95% interval 3,380–5,604 ha. Not district production or unused land |
| d · soil | [Public query](https://github.com/siuee/nepalImports/actions/runs/49237885315) at 27.97 N, 84.27 E. Separate precise-location request had no coordinate result. Neither is a farm sample |
| e · agronomic threshold | **Blocked for local use.** EcoCrop sheet 238663 gives a global maize pH interval of 5–7. Variety, method and local specialist review pending |
| f · regional market | Kawasoti 14 December 2026 mapped two wholesale items. No assumption that the board trades a farmer’s maize |
| g · assessment | Select Byas and maize. District evidence available, field conditions unverified. Outcome remains insufficient evidence. A reported prohibition overrides other inputs. Positive recommendation remains blocked |
| h · opportunity | Trace the maize quality and aggregation lead and whole cardamom destination question on the home page. No demonstrated shortage or confirmed buyer |
| i · failure | Rejected malformed releases preserve the active pointer. Database abort, replay, Redis lease, connection failure and sparse-day tests documented |
| j · operations | [Schedule, configuration, rollback and recovery](operations.md). Connected production monitoring still needs staging |

## Verification and next gate

The [test report](TESTING.md) records build, smoke and negative cases. [Methods](DATA_METHODOLOGY.md) trace the calculations. [Data sources](DATA_SOURCES.md) document actual retrieval versus candidates. [Limitations](KNOWN_LIMITATIONS.md) define the release hold. The smallest next step is a connected staging run for one permitted market, comparing original HTML to saved release, duplicates, correction and failed refresh. Keep public access limited to the approved scope.

For the exact path manifest, run `git diff --name-status --no-renames d83ac46e4ba9c721cfd968c5ccc40ad448b87c59 HEAD` or open the [branch comparison](https://github.com/siuee/nepalImports/compare/main...codex/evidence-first). See [architecture](ARCHITECTURE.md) for interfaces and [the full plan](IMPLEMENTATION_PLAN.md) for dependencies.
