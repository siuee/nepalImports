"use client";
import {useState,useEffect} from "react";
import {assess,choices} from "@/lib/analytics/assessment.mjs";
import {crops} from "@/lib/domain/crops.mjs";
import model from "@/data/damauli-soil.json";

const labels={
  drainage:["Drainage · निकास","Unknown · थाहा छैन","Well drained · राम्रो","Poor · कमजोर","Variable · फरक"],
  water:["Water · पानी","Unknown · थाहा छैन","Rainfed · आकाशे","Seasonal · मौसमी","Year-round · वर्षभरि"],
  land:["Cultivation permission · खेतीको अनुमति","Unknown · थाहा छैन","Permitted · अनुमति छ","Prohibited · निषेध"],
  season:["Season · याम","Unknown · थाहा छैन","Monsoon · वर्षा","Winter · हिउँद","Spring · वसन्त"],
  purpose:["Purpose · उद्देश्य","Research · अध्ययन","Household · घरायसी","Market · बिक्री","Processing · प्रशोधन"]
};
export function FieldCheck({location}) {
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  const [selected,setSelected]=useState("maize");
  const [report,setReport]=useState(null);
  const [lab,setLab]=useState(false);
  const crop=crops.find(c=>c.id===selected);
  const ref=crop.reference;
  function submit(e) {
    e.preventDefault();
    const form=new FormData(e.currentTarget);
    const input={geoId:location.geoId,cropId:selected};
    for (const key of Object.keys(choices)) input[key]=form.get(key);
    if (lab) input.lab={value:Number(form.get("ph")),date:form.get("date"),depthCm:Number(form.get("depth")),
      method:form.get("method"),unit:"pH"};
    try {setReport(assess(input));} catch {setReport({error:true});}
  }
  return <>
    <h2>Check a crop in {location.name} · बाली जाँच</h2>
    <p>These inputs stay in this tab. You can clear them at any time. No location tracking.</p>
    <noscript>Enable JavaScript for private, in-tab crop checks.</noscript>
    <form method="post" onSubmit={submit} autoComplete="off" onChange={()=>setReport(null)}
      onReset={()=>{setSelected("maize");setLab(false);setReport(null);}}>
      <fieldset disabled={!ready}>
        <label>Crop · बाली<select value={selected} onChange={e=>setSelected(e.target.value)}>
          {crops.map(c=><option key={c.id} value={c.id}>{c.label} · {c.nepali}</option>)}</select></label>
        {Object.entries(choices).map(([k,values])=><label key={k}>{labels[k][0]}
          <select name={k}>{values.map((v,i)=><option key={v} value={v}>{labels[k][1+i]}</option>)}</select></label>)}
      </fieldset>
      <p><i>{crop.species}</i> · Global reference interval for pH {ref.low}–{ref.high} · {ref.drainage==="well"?"well-drained":"poorly drained"} soil.
        {" "}<a href={ref.sourceUrl}>FAO EcoCrop · Ecology</a> · date unavailable. Local variety review pending.</p>
      <p lang="ne">यो अन्तर्राष्ट्रिय सन्दर्भ हो। स्थानीय जात र खेतको अवस्था कृषि प्राविधिकसँग जाँच्नुहोस्।</p>
      <label><input type="checkbox" disabled={!ready} style={{width:"auto"}} checked={lab} onChange={e=>setLab(e.target.checked)}/> Add my soil test · माटो परीक्षणको नतिजा</label>
      {lab && <fieldset>
        <label>Lab pH<input name="ph" type="number" step="any" min="0" max="14" required/></label>
        <label>Sample depth (cm)<input name="depth" type="number" min="0.1" step="any" max="500" required/></label>
        <label>Sample date<input name="date" type="date" required/></label>
        <label>Method<select name="method"><option value="unknown">Unknown</option><option value="water">Water</option>
          <option value="calcium_chloride">Calcium chloride</option><option value="other">Other</option></select></label>
      </fieldset>}
      <fieldset disabled={!ready}><button type="submit">Check evidence · जाँच्नुहोस्</button><button type="reset">Clear · मेटाउनुहोस्</button></fieldset>
    </form>
    <div aria-live="polite">{report?.error?<p>Check the date and test fields. विवरण सच्याउनुहोस्।</p>:report && <>
      <h3>{report.assessmentStatus==="insufficient_evidence"?"Insufficient evidence · प्रमाण अपुग":"Reported restriction · खेती नगर्नुहोस्"}</h3>
      <p>{report.action[0]} <span lang="ne">{report.action[1]}</span></p>
      {report.lab && <p>Your reported pH {report.lab.value} · {report.lab.date} · {report.lab.depthCm} cm · {report.lab.method.replaceAll("_"," ")}.
        {location.code==="40702" && <> Damauli public model pH {model.fields.ph.value} · <a href={model.sourceUrl}>NARC</a> · model date unknown.</>}
        {" "}Different locations or methods cannot be substituted.</p>}
      {report.production ? <p><a href={report.production.record.sourceUrl}>Historical Tanahu production · FY {report.production.record.referencePeriod.labelBS}</a> confirms this district crop group only.</p> :
        <p>No district record in this selection. Local production remains unknown.</p>}
      <p>Locally verified factors · {report.coverage.usable} of {report.coverage.required}. This measures coverage only.</p>
      <ul>{report.factors.map(f=><li key={f.name}><strong>{f.name.replaceAll("_"," ")} · {f.result}</strong> — {f.reason}</li>)}</ul>
      <p lang="ne">खेती गर्नुअघि जग्गाको अनुमति, निकास, पानी, माटो र सिजनअनुसारको जात पुष्टि गर्नुहोस्।</p>
    </>}</div>
    {crop.hsCode && <p><a href={"/trade?hsCode="+crop.hsCode}>Check national trade context for this crop group</a> · The code may combine forms or uses.</p>}
  </>;
}
