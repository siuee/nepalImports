// Global references, transcribed from FAO EcoCrop. A screening question
// does not certify an optimum for a local variety, season or measurement method.
const rows=[
  ["maize","Maize","मकै","Zea mays ssp. mays",238663,5,7,"10059000"],
  ["wheat","Bread wheat","गहुँ","Triticum aestivum",2114,6,7,null],
  ["rice","Rice","धान","Oryza sativa",1574,5.5,7,null],
  ["potato","Potato","आलु","Solanum tuberosum",1971,5,6.2,"07019000"],
  ["onion","Onion","प्याज","Allium cepa",364,6,7,"07031000"],
  ["garlic","Garlic","लसुन","Allium sativum",367,6,6.6,"07032000"],
  ["tomato","Tomato","गोलभेँडा","Lycopersicon esculentum",1379,5.5,6.8,"07020000"],
  ["lentil","Lentil","मसुरो","Lens culinaris",7209,5.5,7.5,null],
  ["ginger","Ginger","अदुवा","Zingiber officinale",2177,6,7,"09101110"],
  ["turmeric","Turmeric","बेसार","Curcuma longa",828,6,7,null],
  ["mustard","Indian mustard","रायो","Brassica juncea",548,5.5,6.5,null],
  ["mandarin","Mandarin","सुन्तला","Citrus reticulata",718,6,6.8,null],
];
export const crops=rows.map(([id,label,nepali,species,sourceKey,low,high,hsCode])=>({
  id,label,nepali,species,hsCode,reference:{low,high,unit:"pH",drainage:id==="rice"?"poor":"well",
    sourceId:"fao-ecocrop",sourceUrl:"https://ecocrop.apps.fao.org/ecocrop/srv/en/dataSheet?id="+sourceKey,
    sourceLocator:"Ecology · Soil PH and Soil drainage · Optimal",retrievedOn:"2026-12-14",
    referencePeriod:null,scope:"global",version:"ecocrop-screen-v1",method:null,localReview:"pending",
    verification:"source_transcribed",reviewer:null}
}));
