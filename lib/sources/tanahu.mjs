import {check} from "../domain/values.mjs";

// NSO Technical Report on the Reliability of Data (June 2024), Appendix 2.
// Serial, administrative code, name, local name, M1, M2, M3.
// Each tuple is [estimate, standard error, lower 95%, upper 95%].
const rows=[
  [432,"40701","Bhanu","भानु",[35163,1671,31889,38438],[3876,261,3364,4387],[3235,205,2833,3636]],
  [433,"40702","Byas","व्यास",[40178,1881,36490,43865],[4492,567,3380,5604],[3615,504,2627,4602]],
  [434,"40703","Myagde","म्याग्दे",[19419,798,17854,20983],[1534,124,1291,1776],[1096,79,942,1251]],
  [435,"40704","Shuklagandaki","शुक्लागण्डकी",[31564,1545,28535,34592],[3032,394,2259,3805],[2256,319,1630,2882]],
  [436,"40705","Bhimad","भिमाद",[20517,739,19069,21965],[2848,179,2498,3198],[2173,128,1922,2424]],
  [437,"40706","Ghiring","घिरिङ",[13325,527,12293,14357],[2381,78,2229,2534],[1919,95,1733,2105]],
  [438,"40707","Rhishing","ऋषिङ",[17341,545,16272,18410],[3558,233,3100,4015],[3038,197,2651,3425]],
  [439,"40708","Devghat","देवघाट",[12525,497,11551,13499],[1560,175,1217,1902],[1092,124,849,1335]],
  [440,"40709","Bandipur","बन्दिपुर",[13216,579,12082,14350],[1812,115,1586,2038],[1529,119,1295,1762]],
  [441,"40710","Aanbu Khaireni","आँबुखैरेनी",[11719,383,10969,12469],[1008,142,730,1286],[735,103,533,936]],
];

const metrics=[
  ["farmPopulation","Farm population","कृषक परिवारको जनसङ्ख्या","people"],
  ["holdingArea","Area of agricultural holdings","कृषि चलनको क्षेत्रफल","ha"],
  ["arableArea","Arable land","खेतीयोग्य जमिन","ha"],
];
export const censusSource={
  source:"NSO · National Sample Census of Agriculture 2021/22 · Technical Report on the Reliability of Data",
  sourceId:"np-nso-ag-census",sourceReleaseId:"nsca-2021-22-technical-2024-06-m1-m3-v1",
  sourceUrl:"https://www.agricensusnepal.gov.np/download/714",
  codeSource:"https://giwmscdnone.gov.np/media/pdf_upload/locallevelcode_tjstksd.pdf#page=9",
  referencePeriod:{type:"sample_census",label:"2021/22"},publishedMonth:"2024-06",
  retrievedOn:"2026-12-14",evidenceType:"survey_estimate",verification:"transcription_checked",
  qualityFlags:["sampling_uncertainty","historical","boundary_vintage_unverified"],
  limitations:["No municipal yield, individual ownership, irrigation coverage or idle land can be inferred."],
};
export const municipalities=rows.map(([serial,code,name,nepali,...values])=>{
  const urban=[432,433,435,436].includes(serial);
  const facts=values.map(([estimate,standardError,low,high],i)=>{
    check([estimate,standardError,low,high].every(Number.isSafeInteger) && low>=0 && low<=estimate && estimate<=high &&
      standardError>0 && Math.abs((high-low)/2-1.96*standardError)<2,"census_interval");
    const [id,label,local,unit]=metrics[i];
    return {id,label,local,estimate,standardError,low,high,unit,
      sourceLocator:"Appendix 2 · M"+(i+1)+" · Tanahu · serial "+serial};
  });
  check(facts[1].estimate>=facts[2].estimate,"area_scope");
  return {code,name,nepali,serial,geoId:"municipality:"+code,kind:urban?"urban":"rural",
    parent:"district:tanahu",province:"Gandaki",country:"NPL",facts};
});
check(new Set(municipalities.map(r=>r.code)).size===rows.length,"geography");
export const resolveMunicipality=geoId=>municipalities.find(m=>m.geoId===geoId)??null;

export const irrigation={
  ...censusSource,sourceReleaseId:"nsca-2021-22-technical-2024-06-d3-v1",geoId:"district:tanahu",
  sourceLocator:"D3 · Tanahu · PDF page 63",id:"irrigatedLandArea",unit:"ha",
  estimate:7693,standardError:459,low:6792,high:8593,confidence:95,
  limitations:["Historical district estimate only. No allocation to municipalities, functional irrigation or dry-season supply inferred."],
};
check(irrigation.low<irrigation.estimate && irrigation.high>irrigation.estimate &&
  Math.abs((irrigation.high-irrigation.low)/2-1.96*irrigation.standardError)<2,"irrigation_interval");
