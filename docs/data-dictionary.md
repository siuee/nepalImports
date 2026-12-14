# Data dictionary and bilingual terminology

| Field or concept | Definition |
| --- | --- |
| sourceId, sourceReleaseId, sourceLocator | Registry publisher, immutable version identifier, exact sheet/table/row or JSON field path |
| referenceDate / referencePeriod | Actual board day in Gregorian ISO or original fiscal-year labels. Historical is a reference period, not a retrieval timestamp |
| publishedAt, retrievedAt / fetchedAt, retrievedOn | Known publication time, UTC fetch instant, or day precision for a manual source check. Unknown is null |
| verification | Validated for documented checks, pending where interpretation or access is incomplete. Rejections never feed the UI |
| availability | Available for current query or unavailable. Suppressed and inapplicable values must stay out of aggregation |
| evidenceType | official_report, official_observation or modeled_estimate. Scenarios are separate user calculations |
| district:tanahu, country:NPL | Stable internal district slug and country identifier. Municipality codes are separate from district slugs |
| commodityId, hsCode | Form-specific identifier and original string code. Unrecognized labels keep null ID. Unknown HS edition disallows crosswalks |
| quoteStage, currency, rawUnit | Named wholesale market, NPR and unchanged board unit. min/avg/max belong to a single board row |
| paddy / rice | धान / चामल. Separate forms |
| ginger / dried ginger | अदुवा / सुन्ठो. Recovery depends on the actual batch |
| wholesale / farm-gate | थोक मूल्य / किसानले उत्पादनस्थलमा पाउने मूल्य |
| production / yield | उत्पादन / प्रतिहेक्टर उत्पादन. t is metric tonnes, ha is hectares |
| soil test / estimate | माटो परीक्षण / अनुमान. pH has no mass unit. % and kg/ha are different measurement bases |
| municipality:40702 | Tanahu, Byas Urban Municipality · व्यास नगरपालिका. Serial 433 is a report row, never a substitute for the code |
| estimate, low, high | NSO 2021/22 point estimate and published 95% confidence interval · अनुमान र विश्वास अन्तराल |
| arable area / holding area | खेतीयोग्य जमिन / कृषि चलनको क्षेत्रफल. Neither directly measures land currently available |
| declared value / valueShare | भन्सारमा घोषित मूल्य / मूल्यको हिस्सा. Share is a fraction within the same product, period and flow |
| verification / evidenceType | Source checks are distinct from evidence class. Survey estimates, modeled soil and reanalysis retain uncertainty |
| areaHa / depthCm | Hectares and centimetres, user-reported. A lab record is separate from the public soil model |

English and Nepali wording is draft editorial copy pending agricultural review. Source spellings remain visible on market rows.

| Additional field | Meaning |
| --- | --- |
| productive area / totalArea | फल दिने वा उत्पादन दिने क्षेत्रफल / कुल क्षेत्रफल, hectares in the named report |
| irrigation estimate | सिँचित क्षेत्रफलको अनुमान, district survey estimate with a sampling interval |
| lowerQuartile | पहिलो चतुर्थांश, nearest-rank 25th percentile of the observed daily averages |
| shareOfFlowValue | सो अवधिको कुल आयात वा निर्यात मूल्यमा हिस्सा, against all goods in the same direction |
| variety domain | जातका लागि उल्लेख गरिएको भौगोलिक क्षेत्र, source scope only |
| weekly rainfall | साप्ताहिक वर्षा, station total in mm for the printed week |
