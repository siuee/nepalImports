# Implementation plan

Baseline [d83ac46](https://github.com/siuee/nepalImports/tree/d83ac46e4ba9c721cfd968c5ccc40ad448b87c59) · 13 December 2026 · specification v1.0

The audit covers 80 tracked files on main. No repository instructions, CI, migrations or tests were present. Next.js App Router serves static profiles, client components and dynamic route handlers. Dependencies include React, Cheerio, Upstash, a BS calendar converter, a district SVG, Remotion and Vercel instrumentation. The live homepage showed the old counters and live labels. Its exact deployment revision could not be established.

## Release order

- **A, trust.** Remove synthetic publishers and recheck every public surface against [the audit](legacy_claims.md). Preserve navigation, market selection, product search, weather and exchange-rate use. Gate unsupported facts, dates and claims in structured metadata too. Run the public-source audit, offline contracts, build and route smoke tests. Correct cron acknowledgement immediately.
- **B, evidence.** Migrate versioned publication storage and exercise recovery before enabling scheduling. Validate one dated market end to end before expanding. Reconcile Customs, production and municipal facts independently against the original tables. Require rights review, reproducible totals and live checks for each adapter. Expose safe status and corrections throughout.
- **C, Tanahun and Byas.** Resolve official codes, boundary vintage, coverage and consent first. Verify a public sample point, variable units and reference version. Require reviewed thresholds and trace a crop decision to the underlying sources. Test provider failure and missing factors.
- **D, decisions.** Require comparable product forms, peer definitions, market coverage and physical scenarios. Verify a practical lead with alternative explanations, feasibility checks and reviewed bilingual language. No inferred margins.
- **E, scale.** Expand by locality after all ten pilot checks in §16.1 pass. Require compatible trade classifications and applicable destination rules. Optional AI depends on approved retrieval and abstention tests. Defer accounts, IoT and financial worksheets.

## Dependency and acceptance matrix

Scope and gates transcribed from the owner’s implementation specification §17. Each row is a release gate, not a completion claim. See [progress](PROGRESS.md) for evidence.

| Epic | Priority | Deliverable | Depends on | Completion evidence |
| --- | --- | --- | --- | --- |
| E01 Claim audit & trust patch | P0 | Inventory, quarantine mock values, remove unsupported text/scores/multipliers, honest empty states | None | TR-01/02/03, UX-01, reviewed source audit |
| E02 Canonical semantics | P0 | Source, geography, commodity, periods, units, evidence contracts | E01 | Domain tests, exact mapping examples |
| E03 Durable storage & migrations | P0 | Versioned fact storage, releases, run logs, revisions, migration/rollback | E02 | Local migration/restore, uniqueness and transaction tests |
| E04 Reliable job scheduler | P0 | Correct existing cron success logic, authenticated bounded jobs, leases, source status | E03 (immediate cron bug can precede) | IN-04/05/06/07, documented plan constraints |
| E05 Market ingestion | P1 | Preserve live Kalimati/AMPIS, explicit mapping, history and real source status | E02–04 | Real observations + MK tests |
| E06 Customs release discovery & ingestion | P1 | Current/complete fiscal data, raw source trace, HS mapping, revision logic | E02–04 | Real official release, reconciled totals and TR tests |
| E07 Trade content engine | P1 | Updated home/trade/product data, comparable periods and definitions | E06 | Every displayed fact traceable, no unsupported HS mapping |
| E08 Production and census | P1 | Official crop area/yield and municipality structural facts, scope separation | E02–04 | Pilot real rows, AG tests |
| E09 Geography & locality | P1 | Canonical admin codes, district/municipality relationships, optional point selection | E02/E08 | Boundary/alias tests, pilot navigation |
| E10 NARC soil adapter | P1 | Point API, units/provenance, cache, no fake values | E02–04/E09 | Actual source test + SO-01/02/03 |
| E11 Crop knowledge & reviewed rules | P1 | Pilot crop requirements with source citations, versioned suitability engine | E08/E10 | SO-04/05/06, reviewed thresholds |
| E12 Historical climate & advisory | P2 | Climate aggregates, dated forecast/bulletin context, constraints | E09/E11 | Explicit model, time period, no fake parcel weather |
| E13 Farmer assessment | P2 | Location + optional farm inputs, explainable crop candidates and gaps | E05/E07/E08/E10/E11 | Complete pilot trace and insufficient-evidence behavior |
| E14 Yield and physical production scenarios | P2 | Validated yield comparisons, physical output and import substitution research scenarios | E06/E08/E11 | AG-03/04, OP-04, no profit prediction |
| E15 Market analytics | P2 | Historical coverage, seasonality, comparable markets | E05 | MK-05/06, coverage gates |
| E16 Bottleneck/value-chain explorer | P2 | Evidence-supported research leads, processing recovery and infrastructure caveats | E07/E08/E13/E14/E15 | OP tests, at least one traceable lead |
| E17 Export intelligence | P3 | UN Comtrade/destination sources, trade unit values, compliance evidence | E06/E07 | Compatible HS/country period comparisons, no buyer guarantees |
| E18 Public data status & methodology | P1 throughout | Source health, data dictionary, methods, corrections, downloadable permitted data | E02–06 | Every major metric has source/method, safe status output |
| E19 Bilingual content review | P2 throughout | Nepali/English glossary, clarity, source-dated explanations | E07/E13 | Reviewed sample pages, UX-02 |
| E20 Optional grounded assistant | P3 | Read-only evidence retrieval, validation, bilingual explanations | E13/E16/E18 | AI-01/02, feature flag, no mandatory paid API |
| E21 Geographic expansion | P3 | Expand beyond pilot as source coverage and rules permit | Pilot gate | Per-area completeness, no synthetic values |
| E22 Future optional farm records/IoT | Deferred | Consented field observations, moisture/weather sensors with calibration | Stable public engine | Privacy/measurement validation, separate project |

## Review controls

For each release record the exact reference period, original URL and locator, checksum where available, retrieval instant, version, unit and geography. Require the §16 tests for that scope, a clean build, sample trace, licensed use, negative cases, rollback and operator review before enabling publication. A failed dependency keeps downstream claims unavailable. Production promotion is separate from branch review.

## Current release boundary

Release A is implemented on the review branch. Release B includes verified selections, a scoped trade worker and a daily market path. Release C now supports a conservative local evidence check. Release D and E functionality is restricted to the physical calculations, historical records and research questions supported by those selections. The full acceptance gates still apply. See the [pilot checklist and per-epic status](PROGRESS.md). The next engineering gate is isolated hosted storage and failure recovery. In parallel, source and agronomic review must resolve the local planting evidence gaps before scaling.

## Follow-up gates · December 14

1. The [pilot review](RELEASE_REVIEW.md) adds multi-period Customs data, production extraction, published variety domains, weather station observations and regional matching. Recheck every affected historical series after any correction. Retain versioned input cells.
2. Before staging a source, confirm usage rights, separate credentials, job budget and restoration. Execute failure, restart, replay and rollback exercises against that environment. A successful temporary CI run cannot close this gate.
3. Obtain local review of NARC applicability, season, compatible lab methods and evidence for crucial constraints. Verify the approved boundaries and soil metadata before accepting farm coordinates. Re-run §16.1 against the agreed pilot. Only then assess additional areas individually.
4. Require destination-specific procedure review and reuse authorization before publishing international shares. Missing years, crop forms, regional coverage, active advisories, facility capacity and buyer commitments must remain explicit. The optional electronics, farm records and financial worksheet remain deferred.
