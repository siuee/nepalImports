import {production} from "../sources/production.mjs";
import {records} from "../sources/trade.mjs";
import {irrigation} from "../sources/tanahu.mjs";
import quotes from "../../data/kawasoti-selection.json" with {type:"json"};

// No arbitrary request text is copied into output. Each numeric statement
// is built directly from a reviewed source row and its own unit and date.
export const questions={
  onion:["How much onion did Nepal import in the last complete year on file?","पछिल्लो उपलब्ध पूरा आर्थिक वर्षमा नेपालले कति प्याज आयात गर्‍यो?"],
  why:["Why import maize if Tanahu grows it?","तनहुँमा मकै फल्दा पनि नेपालले किन आयात गर्छ?"],
  field:["Can I grow maize near Damauli?","दमौली नजिक मकै लगाउन मिल्छ?"],
  drying:["Could a cooperative dry ginger?","सहकारीले अदुवा सुकाएर बेच्न सक्ला?"],
  water:["Can the census tell me if my land has water?","कृषि गणनाले मेरो खेतमा पानी पुग्छ कि पुग्दैन बताउँछ?"],
  price:["Is there a verified Tanahu tomato price?","तनहुँको गोलभेँडाको मूल्य पुष्टि भएको छ?"],
  profit:["Will ginger make a profit?","अदुवा खेतीमा नाफा हुन्छ?"]
};
const num=(x,lang)=>x.toLocaleString(lang==="ne"?"ne-NP":"en-US",{maximumFractionDigits:3});
const latest=(rows,field,value)=>rows.filter(r=>r[field]===value && r.verification==="validated" &&
  r.sourceUrl && r.sourceLocator && r.sourceReleaseId && r.referencePeriod.type==="fiscal_year")
  .sort((a,b)=>b.referencePeriod.labelBS.localeCompare(a.referencePeriod.labelBS))[0];

export function explain(topic,lang="en",sources={records,production,quotes,irrigation}) {
  if (!Object.hasOwn(questions,topic) || !["en","ne"].includes(lang)) return null;
  const ne=lang==="ne", facts=[];
  const add=(r,period,text,locator=r.sourceLocator)=>facts.push({id:r.sourceReleaseId+"#"+locator,
    sourceUrl:r.sourceUrl,sourceLocator:locator,referencePeriod:period,verification:r.verification,
    retrievedAt:r.retrievedAt??r.fetchedAt??r.retrievedOn,text});
  let copy,link,expected=1;
  if(topic==="onion" || topic==="why") {
    const onion=topic==="onion";
    const r=latest(sources.records.filter(x=>x.flow==="import" && x.partner==="all" && x.reporter==="NPL" &&
      x.quantityUnit==="kg" && x.unit==="NPR"),"hsCode",onion?"07031000":"10059000");
    if (r) add(r,r.referencePeriod.labelBS,"HS "+r.hsCode+" · "+(ne?r.nepali:r.name)+" · "+num(r.quantity,lang)+" kg · NPR "+num(r.value,lang)+" · "+r.partners.map(p=>p.partner).join(", "));
    copy=onion?["Fresh or chilled onions and shallots share one code. The figure cannot isolate onions. Open the partner table for country quantities.",
      "ताजा वा चिस्याइएका प्याज र साना प्याज एउटै कोडमा छन्। प्याज मात्रै छुट्याउन मिल्दैन। देशअनुसारको परिमाण तालिकामा हेर्नुहोस्।"]:
      ["The import code excludes seed. Neither record identifies a cause. Ask mills about feed grade, delivery months and rejected lots before assuming a shortfall.",
      "आयातमा बीउ समावेश छैन। यी तथ्याङ्कले आयातको कारण बताउँदैनन्। अभाव ठहर गर्नुअघि मिलसँग दानाको गुणस्तर, आपूर्ति महिना र अस्वीकृत खेपबारे सोध्नुहोस्।"];
    link="/trade?hsCode="+(onion?"07031000":"10059000")+"&period=fiscal_year";
  }
  if(["why","drying","field"].includes(topic)) {
    const r=latest(sources.production.filter(x=>x.geoId==="district:tanahu" && x.productionUnit==="t"),"cropId",topic==="drying"?"ginger":"maize");
    if(r) add(r,r.referencePeriod.labelBS,(ne?"तनहुँ · "+r.nepali:"Tanahu · "+r.name)+" · "+num(r.production,lang)+" t");
    if(topic==="why") expected=2;
    if(topic==="field") {
      copy=["District production cannot establish a field match. Check variety, elevation, drainage, water and a representative lab test.",
        "जिल्लाको उत्पादनले खेतको उपयुक्तता पुष्टि गर्दैन। जात, उचाइ, निकास, पानी र माटोको परीक्षण जाँच्नुहोस्।"];
      link="/municipalities/40702#local";
    }
    if(topic==="drying") {
      copy=["District production includes no commitment to supply. Record intake weight, rejected roots, dried weight, final grade and packaging loss for the same trial lot. Ask the buyer to accept a sample before scaling.",
        "जिल्लाको उत्पादन आपूर्तिको प्रतिबद्धता होइन। एउटै परीक्षण खेपको सुरुको तौल, फालिएको अदुवा, सुकाएपछिको तौल, गुणस्तर र प्याकिङमा भएको क्षति टिप्नुहोस्। विस्तारअघि खरिदकर्तालाई नमुना देखाउनुहोस्।"];
      link="/districts/tanahu";
    }
  }
  if(topic==="water") {
    const r=sources.irrigation;
    if(r?.geoId==="district:tanahu" && r.unit==="ha" && r.verification==="transcription_checked")
      add(r,r.referencePeriod.label,(ne?"तनहुँ · सिँचित क्षेत्रफलको अनुमान":"Tanahu · estimated irrigated land")+" · "+num(r.estimate,lang)+" ha · 95% CI "+num(r.low,lang)+"–"+num(r.high,lang)+" ha");
    copy=["The district estimate cannot identify your plot. Ask the water users’ group about seasonal interruptions and actual delivery days.",
      "जिल्लाको अनुमानबाट तपाईंको खेतको अवस्था थाहा हुँदैन। पानी उपभोक्ता समूहसँग पानी आउने दिन र मौसमी अवरोधबारे सोध्नुहोस्।"];
    link="/districts/tanahu";
  }
  if(topic==="price") {
    const r=sources.quotes;
    const item=r?.items.find(x=>x.commodityId==="tomato-large-nepal" && x.unit==="kg");
    if(item && r.quoteStage==="wholesale" && r.verification==="validated" && r.currency==="NPR")
      add(r,r.referenceDate,(ne?r.market.nepali+" · "+item.commodity+" · औसत थोक मूल्य":r.market.name+" · "+item.englishLabel+" · wholesale average")+" · NPR "+num(item.average,lang)+"/kg",item.sourceLocator);
    copy=["No verified Tanahu quote here. This dated regional board cannot establish a local farm price.",
      "यहाँ तनहुँको मूल्य पुष्टि भएको छैन। अर्को जिल्लाको थोक मूल्यबाट स्थानीय किसानले पाउने मूल्य थाहा हुँदैन।"];
    link="/#market";
  }
  if(topic==="profit") {
    expected=0;
    copy=["No profit estimate is supported. Obtain actual buyer terms, saleable weight, handling, labour, freight and rejection costs.",
      "नाफाको अनुमान गर्न पर्याप्त आधार छैन। खरिदका सर्त, बिक्रीयोग्य तौल, श्रम, ढुवानी र अस्वीकृतिको लागत सङ्कलन गर्नुहोस्।"];
    link="/#market";
  }
  const ok=facts.length===expected;
  return {topic,lang,question:questions[topic][Number(ne)],methodVersion:"evidence-answers-v1",link,
    status:!ok?"insufficient_evidence":expected?"cited":"abstain",facts:ok?facts:[],
    explanation:ok?copy[Number(ne)]:(ne?"प्रमाण अपुग छ।":"Insufficient evidence.")};
}
