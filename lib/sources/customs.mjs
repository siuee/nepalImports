import { createHash } from "node:crypto";
import { load } from "cheerio";
import { acquire } from "./http.mjs";
import { check } from "../domain/values.mjs";

// Confirm each new fiscal index with Customs before adding it.
export const indexes = [
  "https://customs.gov.np/content/1139/ftskkksss/",
  "https://customs.gov.np/content/450/foreign-trade-statistics-came-208-83/",
];

export async function discover(page,transport=fetch) {
  check(indexes.includes(page),"index");
  const {data,bytes} = await acquire(page,{transport});
  const $ = load(data);
  const hash = createHash("sha256").update(bytes).digest("hex");
  const links = new Map();
  $("a[href]").each((_,a) => {
    const label = $(a).text().trim().replace(/\s+/g," ");
    if (!/^(श्रावण|साउन|भाद्र|भदौ|असोज|कार्तिक|कात्तिक|मंसिर|मङ्सिर|पुस|माघ|फागुन|चैत्र|चैत|वैशाख|जेठ|असार)(सम्म)?$/.test(label)) return;
    const u = new URL($(a).attr("href"),page);
    check(u.origin === "https://giwmscdnone.gov.np" && !u.username && !u.password &&
      !u.search && !u.hash && /^\/media\/files\/[^/]+\.xlsx$/i.test(u.pathname),"release_url");
    check(!links.has(label) || links.get(label) === u.href,"ambiguous_release");
    links.set(label,u.href);
  });
  check(links.size > 0 && links.size <= 12,"discovery");
  return Array.from(links,([label,link]) => ({page,link,label,hash}));
}

export function stageLinks(db,links) {
  const insert = db.prepare("INSERT INTO discoveries(source_id,page,link,label,observed_at,page_hash) VALUES('np-customs',?,?,?,?,?) ON CONFLICT DO NOTHING");
  db.exec("BEGIN IMMEDIATE");
  try {
    let added = 0;
    for (const r of links) added += insert.run(r.page,r.link,r.label,new Date().toISOString(),r.hash).changes;
    db.exec("COMMIT");
    return added;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

const fiscalMonths=[
  ["श्रावण","साउन"],["भाद्र","भदौ"],["असोज"],["कार्तिक","कात्तिक"],["मंसिर","मङ्सिर"],["पुस"],
  ["माघ"],["फागुन"],["चैत्र","चैत"],["वैशाख"],["जेठ"],["असार"]
];
export function latestLink(links) {
  const months=new Map();
  for(const item of links) {
    const position=fiscalMonths.findIndex(values=>values.includes(item.label.replace(/सम्म$/u,"")));
    check(position>=0 && (!months.has(position) || months.get(position).link===item.link),"ambiguous_release");
    months.set(position,item);
  }
  check(months.size>0,"discovery");
  return months.get(Math.max(...months.keys()));
}
