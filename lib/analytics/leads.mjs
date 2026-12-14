import {records} from "../sources/trade.mjs";
import {production} from "../sources/production.mjs";

// Select by exact identity and source scope. None of the comparisons below
// equate a district harvest to national demand or a quote to sales.
export function traceLead(kind,trade=records,crops=production) {
  const base={kind,methodVersion:"research-questions-v1",buyer:"unknown",facilityCoverage:"unknown",profit:null};
  const find=(code,flow)=>trade.find(r=>r.hsCode===code && r.flow===flow && r.verification==="validated"
    && r.referencePeriod.type==="fiscal_year" && r.sourceUrl && r.sourceLocator && r.partner==="all");
  if (kind==="maize") {
    const crop=crops.find(r=>r.geoId==="district:tanahu" && r.cropId==="maize" && r.verification==="validated" && r.sourceLocator && r.sourceUrl);
    const imports=find("10059000","import");
    if (crop && imports) return {...base,status:"research_only",facts:[crop,imports],
      question:"Could a cooperative aggregate maize to a buyer’s moisture and grading requirements?",
      local:"सहकारीले खरिदकर्ताको मापदण्डअनुसार मकै सङ्कलन गर्न सक्छ कि सक्दैन?",
      limitation:"The years, areas and product definitions differ. Imports could serve feed or other uses. The data cannot establish a local shortage.",
      action:"Ask millers for dated intake, moisture and rejection records. Compare the harvest calendar with available drying, testing and transport services."};
  }
  if (kind==="cardamom") {
    const exports=find("09083110","export");
    if (exports) return {...base,status:"research_only",facts:[exports],
      question:"Which markets recorded shipments of whole large cardamom?",
      local:"सिङ्गो अलैँची कुन देशमा निर्यात भएको थियो?",
      limitation:"Recorded destinations identify past trade. They provide no evidence of current orders or permission to ship.",
      action:"Check the destination rows, then request the intended importer’s grade, traceability and packaging requirements. Confirm current plant health rules separately."};
  }
  return {...base,status:"insufficient_evidence",facts:[]};
}

// No user text or suggested figures enter answers. This interface accepts
// only a known topic, and can abstain even when a source exists.
export function answer(topic) {
  if(topic==="profit") return {status:"abstain",facts:[],text:"Net profit is unknown. A wholesale price omits handling, rejected produce, transport and farm costs."};
  if(topic==="maize" || topic==="cardamom") return traceLead(topic);
  return {status:"unsupported",facts:[]};
}
