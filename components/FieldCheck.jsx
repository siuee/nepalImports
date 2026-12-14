"use client";
import {useState,useEffect} from "react";
import {assess,choices} from "@/lib/analytics/assessment.mjs";
import {maizeVarieties} from "@/lib/domain/maize.mjs";
import {crops} from "@/lib/domain/crops.mjs";
import model from "@/data/damauli-soil.json";

const labels={
  drainage:["Drainage · निकास","Unknown · थाहा छैन","Well drained · राम्रो","Poor · कमजोर","Variable · फरक"],
  water:["Water · पानी","Unknown · थाहा छैन","Rainfed · आकाशे","Seasonal · मौसमी","Year-round · वर्षभरि"],
  land:["Cultivation permission · खेतीको अनुमति","Unknown · थाहा छैन","Permitted · अनुमति छ","Prohibited · निषेध"],
  season:["Season · याम","Unknown · थाहा छैन","Monsoon · वर्षा","Winter · हिउँद","Spring · वसन्त"],
  purpose:["Purpose · उद्देश्य","Research · अध्ययन","Household · घरायसी","Market · बिक्री","Processing · प्रशोधन"]
};
const zones={unknown:"Unknown · थाहा छैन",mid_hill:"Mid hill · मध्य पहाड",high_hill:"High hill · उच्च पहाड",terai:"Terai · तराई"};
const outcome={match:"Within range · मिल्छ",mismatch:"Outside range · मिल्दैन",unknown:"Unknown · अज्ञात",conditional:"Conditional · थप जाँच आवश्यक"};
function Domain({d}) {
  const v=d.variety;
  return <div>
    <h4>{v.name} · {outcome[d.result]}</h4>
    <p>Listed zone · {zones[v.zone]} · {outcome[d.factors.zone]}</p>
    {v.low!=null && <p>Elevation · समुद्री सतहबाट {v.low}–{v.high} m · {outcome[d.factors.elevation]}</p>}
    <p>{v.season ? "Winter · हिउँद · "+outcome[d.factors.season] : "Planting season unconfirmed · रोप्ने याम पुष्टि हुन बाँकी"}</p>
    {v.days && <p>Reported maturity · पाक्ने अवधि {v.days.join("–")} days / दिन</p>}
    <a href={d.sourceUrl}>NARC · {d.sourceLocator}</a> · publication date unknown · local review pending
    <p lang="ne">यो जातको सन्दर्भ मात्र हो। उचाइ वा भौगोलिक क्षेत्र मिल्दैमा तपाईंको खेतमा राम्रो उत्पादन हुने निश्चित हुँदैन।</p>
  </div>;
}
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
    if (form.get("varietyId")) {
      input.varietyId=form.get("varietyId");
      input.zone=form.get("zone");
      if (form.get("elevationM")) input.elevationM=Number(form.get("elevationM"));
    }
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
      {selected==="maize" && <fieldset disabled={!ready}>
        <legend>Optional variety check · मकैको जात जाँच</legend>
        <label>Variety · जात<select name="varietyId"><option value="">No variety selected · छानिएको छैन</option>
          {maizeVarieties.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
        <label>Reported zone · भौगोलिक क्षेत्र<select name="zone">{Object.entries(zones).map(([id,name])=><option value={id} key={id}>{name}</option>)}</select></label>
        <label>Field elevation above sea level · उचाइ (m)<input name="elevationM" type="number" min="0" max="9000" step="any"/></label>
        <p>Select a variety to compare your zone and elevation with the NARC list. Leave unknown fields blank.</p>
      </fieldset>}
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
      {report.domain && <Domain d={report.domain}/>}
      {report.lab && <p>Your reported pH {report.lab.value} · {report.lab.date} · {report.lab.depthCm} cm · {report.lab.method.replaceAll("_"," ")}.
        {location.code==="40702" && <> Damauli public model pH {model.fields.ph.value} · <a href={model.sourceUrl}>NARC</a> · model date unknown.</>}
        {" "}Different locations or methods cannot be substituted.</p>}
      {report.production ? <p><a href={report.production.record.sourceUrl}>Historical Tanahu production · FY {report.production.record.referencePeriod.labelBS}</a> confirms this district crop group only.</p> :
        <p>No district record in this selection. Local production remains unknown.</p>}
      <p>Locally verified factors · {report.coverage.usable} of {report.coverage.required}. This measures coverage only.</p>
      <ul>{report.factors.map(f=><li key={f.name}><strong>{f.name.replaceAll("_"," ")} · {f.result}</strong> — {f.reason}</li>)}</ul>
      {report.context.land!=="prohibited" && <p>Bring your plot history, test method, water calendar and seed label to the{" "}
        <a href="https://tanahun.akc.gov.np/contact-us">Agriculture Development Office, Damauli · कृषि विकास कार्यालय, तनहुँ</a>.
        Ask about local trials and laboratory referrals. Check availability first.</p>}
      <p lang="ne">खेती गर्नुअघि जग्गाको अनुमति, निकास, पानी, माटो र सिजनअनुसारको जात पुष्टि गर्नुहोस्।</p>
    </>}</div>
    {crop.hsCode && <p><a href={"/trade?hsCode="+crop.hsCode}>Check national trade context for this crop group</a> · The code may combine forms or uses.</p>}
  </>;
}
