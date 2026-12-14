# Evidence and calculations

A source-validated record passed the stated checks. A historical record retains its original time window. An observation, a modeled value, a reported estimate and an illustration from user input have different meanings. Unavailable never means zero. Reference period, publication and retrieval are separate. The application does not assume dates for unknown publication times.

## Worked traces

- FY 2080/81, table 11.2 of [the ministry report](DATA_SOURCES.md), raw string code 07031000. Onions **and** shallots, fresh or chilled. Quantity 51,544,380 kg. Imports_Value 2,153,633 in thousands of NPR × 1,000 = 2,153,633,000 NPR. Only the original reporting precision is meaningful. The bar length divides this value by the largest displayed value. No sum of selected rows purports to represent total agriculture or food. No conversion to current USD, producer income or retail margins.
- Table 1.5 TANAHU, same FY. Maize 73,243 tonnes / 22,195 reported hectares rounds to the published 3.30 t/ha. Wheat 2,887 / 1,150 rounds to 2.51. Arithmetic checks published fields within half the last decimal place. The table does not establish a harvested-area definition. Across the eleven Gandaki district entries, the two area sums match 129,299 and 31,631 ha. Production sums are 377,801 and 77,622 tonnes, each one tonne above the printed subtotal. Display district observations with the caveat. Never silently adjust the source or infer a Byas figure.
- Board day from an explicit numeric date or BS month name, digits, day and year using nepali-date-converter. Round-trip the BS date and reject overflow. Compare with Asia/Kathmandu. Older days conservatively show stale, including holidays. Neither cache time nor current forex changes an observation date.
- An accepted board requires exact headers, known source and market, raw label and unit, finite nonnegative NPR min ≤ average ≤ max, no duplicate label/unit key, 5–1,000 rows, no date regression or fall below 70% of previous row count. The limits are conservative operational review triggers, not scientific thresholds. A legitimately small board can be withheld. Unknown labels stay separate. Exact aliases aid search only. No automated aggregation by alias. No inferred kg from pieces, bundles, litres or dozens.
- Semantic digest uses board, day, parser version and sorted raw-label/unit/price tuples. A raw byte hash separately tracks the fetched artifact. Formatting-only differences leave the original release intact. Same-day changes are distinct revisions. Cumulative trade differencing requires consecutive comparable periods in one revision series. A missing predecessor or negative difference is unavailable pending reconciliation.
- Model review checks each NARC unit separately. Three texture fields rounded to hundredths could together introduce up to 0.015 percentage point rounding error. The operational tolerance is 0.021. The public demo totals 102.01%, outside tolerance. No correction or drainage inference. District weather cannot establish historical climate or field suitability.
- Physical scenarios multiply user-entered area by assumed tonnes per hectare or fresh mass by user-entered recovery percent divided by 100. No defaults, accounts, persistence, pricing, costs, profitability or advice. Reject missing values, invalid percentages and nonpositive area.

See [dictionary](data-dictionary.md), [source checks](DATA_SOURCES.md) and [limitations](KNOWN_LIMITATIONS.md).

## Customs group reconciliation

The official titles in cell C1 define separate windows. Row 3 distinguishes Imports_Value from Imports_Revenue and E2 supplies the scale, thousands of NPR. [Source cells](../data/customs.json) preserve raw decimal strings. Display rounds to the nearest rupee after scaling. Quantities must be whole kilograms. Confirm the HS code as an eight-character string and the entire description. Never add commodity and partner records together.

| Fiscal period | Commodity sheet 5 | Partner sheet 4 | Quantity kg | Rounded value NPR |
| --- | --- | --- | ---: | ---: |
| 2083/84 Shrawan–Kartik, cumulative | A80:E80 | A182:F183 | 64,535,180 | 2,759,973,974 |
| 2082/83 Shrawan–Asar, full year | A120:E120 | A393:F394 | 194,905,317 | 7,980,844,686 |

For HS 07031000 only, China and India mass sum exactly to the commodity quantity in each window. Value difference must be below NPR 0.01 before display rounding to tolerate spreadsheet floating-point tails. The published all-import value cells at the end of each sheet also agree. This is a cross-table check, not an independent audit of all commodities. A short extraction cap on partner samples fails closed at six rows. A changed header, new fiscal window, hash change, extra partner or correction requires review. Do not calculate growth from these unequal windows, isolate onions from shallots or claim the value could accrue to farmers.
