// Discovery candidates are never treated as published observations.
export const registry = [
  {"id":"np-customs","url":"https://customs.gov.np/","name":"Nepal Customs","scope":"Fiscal trade reports · reconciliation pending","mode":"reference_only"},
  {"id":"np-tepc","url":"https://tepc.gov.np/","name":"TEPC","scope":"Trade summaries · reconciliation pending","mode":"reference_only"},
  {"id":"np-kalimati","url":"https://kalimatimarket.gov.np/price","name":"Kalimati","scope":"Wholesale board","mode":"scheduled"},
  {"id":"np-ampis","url":"https://ampis.gov.np/","name":"AMPIS","scope":"Regional wholesale boards","mode":"scheduled"},
  {"id":"np-narc-soil","url":"https://soil.narc.gov.np/soil/soilapidoc/","name":"NARC soil","scope":"Soil models · field tests required","mode":"reference_only"},
  {"id":"np-ag-stats","url":"https://www.moafe.gov.np/content/500/statistics-information-on-nepalese-agriculture-2081-82/","name":"Ministry agricultural statistics","scope":"Historical trade and production · selected rows","mode":"manual_review"},
  {"id":"np-nso-ag-census","url":"https://data.nsonepal.gov.np/en/dataset/national-sample-census-of-agriculture-2022","name":"NSO agricultural census","scope":"Historical holdings · local tables pending","mode":"reference_only"},
  {"id":"np-nso-pop","url":"https://censusresults.nsonepal.gov.np/local-level","name":"NSO population census","scope":"Population · no consumption inference","mode":"reference_only"},
  {"id":"np-dhm","url":"https://dhm.gov.np/agromet-services/weekly-weather-bulletin","name":"DHM","scope":"Weekly advisories · validity review pending","mode":"reference_only"},
  {"id":"open-meteo","url":"https://open-meteo.com/en/docs","name":"Open-Meteo","scope":"Modeled weather at approximate map points","mode":"on_request"},
  {"id":"np-nrb","url":"https://www.nrb.org.np/","name":"Nepal Rastra Bank","scope":"Foreign exchange rates · NPR per quoted unit","mode":"on_request"},
  {"id":"un-comtrade","url":"https://comtradeplus.un.org/","name":"UN Comtrade","scope":"International trade · rights review pending","mode":"reference_only"},
  {"id":"faostat","url":"https://www.fao.org/faostat/","name":"FAOSTAT","scope":"National comparisons · pending","mode":"reference_only"},
  {"id":"np-narc-guides","url":"https://narc.gov.np/","name":"NARC guides","scope":"Crop thresholds · review required","mode":"reference_only"},
  {"id":"np-sps","url":"https://spsenquiry.gov.np/","name":"SPS Enquiry Point","scope":"Destination and product rules · review required","mode":"reference_only"},
];
