import {boardDay,check} from "../domain/values.mjs";

export const dhmIndex="https://dhm.gov.np/agromet-services/weekly-weather-bulletin";
const start=boardDay("2083-08-18"), end=boardDay("2083-08-24");
export const weekly={
  sourceId:"np-dhm",source:"DHM weekly agrometeorological bulletin",
  sourceUrl:"https://dhm.gov.np/uploads/dhm/agrometservice/1796961409_362f54cca32c6d2d229e.pdf",
  rawHash:"6f88634a2a869eb6d1484874a3507c422ba0a67e6ad9fe612ee9bd9ece16a5e7",
  sourceReleaseId:"np-dhm-2083-08-24-6f88634a2a869eb6",retrievedAt:"2026-12-14T13:19:35.960Z",
  issueDateBS:"2083-08-24",issueDate:end,uploadedAsPrinted:"2026-12-11 03:56:49",uploadTimezone:null,
  referencePeriod:{start,end,startBS:"2083-08-18",endBS:"2083-08-24",type:"observed_week"},
  availability:"available",evidenceType:"official_observation",verification:"transcription_checked",
  freshness:"historical",methodVersion:"dhm-station-ranges-v1",activeAdvisory:null,
  limitations:["Station observations only. No forecast, field inference or current planting advice."],
  data:[
    ["Damauli","दमौली",347,0,20.5,23,13,14.5],
    ["Khairenitar","खैरेनीटार",515,0,19.4,22.4,10.9,13],
    ["Bandipur","बन्दिपुर",991,0,16,20.9,10,11.8]
  ].map(([station,nepali,elevationM,rainfallMm,highMin,highMax,lowMin,lowMax])=>{
    check(rainfallMm>=0 && highMin<=highMax && lowMin<=lowMax && lowMin<=highMin && lowMax<=highMax,"weekly_range");
    return {station,nepali,elevationM,rainfallMm,temperatureUnit:"°C",
      dailyMaxRange:[highMin,highMax],dailyMinRange:[lowMin,lowMax],
      sourceLocator:"PDF p. 8 · Gandaki · "+nepali+" · Tanahu"};
  })
};
