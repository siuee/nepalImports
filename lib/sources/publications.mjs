import {load} from "cheerio";
import {digits,boardDay,check,kathmanduDay,validDay} from "../domain/values.mjs";
import {dhmIndex} from "./weekly.mjs";

export const ministryIndex="https://www.moafe.gov.np/category/statistics-related-to-agriculture/";
export function annualListing(html) {
  const $=load(html);
  const books=new Map();
  for(const anchor of $("a[href]").toArray()) {
    const name=digits($(anchor).text()).trim().replace(/\s+/g," ");
    const match=/^Statisti(?:cs|cal) Information on Nepalese Agriculture (20\d\d)\/(\d\d)$/i.exec(name);
    if(!match) continue;
    const url=new URL($(anchor).attr("href"),ministryIndex);
    const year=Number(match[1]);
    check(/^https:\/\/www\.moafe\.gov\.np\/content\/\d+\/[a-z0-9-]+\/$/.test(url.href) &&
      (year+1)%100===Number(match[2]) && (!books.has(year)||books.get(year)===url.href),"annual_scope");
    books.set(year,url.href);
  }
  check(books.size>0 && books.size<=40,"annual_index");
  return [...books].sort((a,b)=>b[0]-a[0]).map(([year,url])=>({year,url}));
}
export function bulletinListing(html,asOf=kathmanduDay()) {
  const $=load(html);
  const table=$("table").filter((i,t)=>$(t).find("thead th").toArray().map(c=>$(c).text().trim()).join("|")==="S.No.|Title|Uploaded on|Size|Downloads");
  check(table.length===1,"weekly_index");
  const rows=table.find("tbody tr").filter((i,r)=>$(r).children("td").length===5).toArray();
  check(rows.length>0 && rows.length<=1000,"weekly_count");
  const result=rows.slice(0,3).map((tr,i)=>{
    const cols=$(tr).children("td");
    const match=/^साप्ताहिक कृषि[- ]मौसम बुलेटिन[- ]*([0-9]{4}-[0-9]{2}-[0-9]{2})$/.exec(digits(cols.eq(1).text()).trim().replace(/\s+/g," "));
    const date=cols.eq(2).text().trim();
    const script=cols.eq(4).find("a").attr("onclick")??"";
    const link=/^showPDF\('(https:\/\/dhm\.gov\.np\/uploads\/dhm\/agrometservice\/\d+_[a-f0-9]+\.pdf)', (\d+), event\)$/.exec(script);
    check(match && link && Number(link[2])===i+1 && Number(cols.eq(0).text())===i+1,"weekly_schema");
    const issueDate=boardDay(match[1]);
    check(validDay(date.slice(0,10)) && issueDate<=date.slice(0,10) && date.slice(0,10)<=asOf,"weekly_dates");
    return {index:dhmIndex,issueDate,issueDateBS:match[1],uploadLabel:date,url:link[1]};
  });
  check(result.every((r,i)=>!i || r.issueDate<result[i-1].issueDate),"weekly_order");
  return result;
}
