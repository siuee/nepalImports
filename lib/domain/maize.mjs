import {check} from "./values.mjs";

// Compare the named domains only. No extrapolation of experiment yields or
// inferred field elevation. The Nepal source lists no season for Deuti.
export const maizeSource={
  sourceId:"np-narc-maize",source:"NARC · Maize varieties recommended for commercial cultivation",
  sourceUrl:"https://narc.gov.np/proxy-pdf?url=https%3A%2F%2Fcms.narc.gov.np%2Fuploads%2Fdocuments%2F1758975724.pdf#page=1",
  retrievedOn:"2026-12-14",publishedAt:null,referencePeriod:null,verification:"source_transcribed",
  localReview:"pending",reviewer:null,methodVersion:"maize-domain-v1",scope:"Nepal",
};
export const maizeVarieties=[
  {id:"deuti",name:"Deuti · देउती",row:4,zone:"mid_hill",low:700,high:1600,days:[130,135]},
  {id:"khumal-2",name:"Khumal Hybrid Makai-2 · खुमल हाइब्रिड मकै–२",row:10,zone:"mid_hill",low:700,high:1600,days:null},
  {id:"rampur-8",name:"Rampur Hybrid-8 · रामपुर हाइब्रिड–८",row:5,zone:"terai",season:"winter",days:[110,155]},
  {id:"rampur-10",name:"Rampur Hybrid-10 · रामपुर हाइब्रिड–१०",row:6,zone:"terai",season:"winter",days:[120,160]},
  {id:"ganesh-2",name:"Ganesh-2 · गणेश–२",row:9,zone:"high_hill",days:[150,180]},
];
export function screenMaize({varietyId,elevationM,zone="unknown"},season) {
  if (elevationM!==undefined) check(Number.isFinite(elevationM) && elevationM>=0 && elevationM<=9000,"elevation");
  check(["unknown","mid_hill","high_hill","terai"].includes(zone),"zone");
  const variety=maizeVarieties.find(r=>r.id===varietyId);
  check(variety,"variety");
  const compare=(v,target)=>!target || v==="unknown"?"unknown":v===target?"match":"mismatch";
  const factors={
    zone:compare(zone,variety.zone),
    elevation:elevationM===undefined || variety.low==null?"unknown":
      elevationM>=variety.low && elevationM<=variety.high?"match":"mismatch",
    season:compare(season,variety.season)
  };
  const known=[factors.zone,...variety.low!=null?[factors.elevation]:[],...variety.season?[factors.season]:[]];
  const result=known.includes("mismatch")?"mismatch":known.includes("unknown")?"unknown":"conditional";
  return {...maizeSource,variety,sourceLocator:"Page 1 · SN "+variety.row+" · Recommended domain and maturity",
    valueSource:"user_reported",inputs:{zone,elevationM:elevationM??null,season},elevationUnit:"m above sea level",
    maturityUnit:"days",factors,result};
}
