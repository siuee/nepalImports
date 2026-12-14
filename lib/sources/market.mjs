import { createHash } from "node:crypto";
import { load } from "cheerio";
import { boardDay, check, kathmanduDay, parseNprAmount, validDay } from "../domain/values.mjs";
import { acquire } from "./http.mjs";
import { identify } from "./markets.mjs";

const hash = value => createHash("sha256").update(value).digest("hex");
const units = new Map([
  ["kg","kg"],["केजी","kg"],["किलो","kg"],["किलोग्राम","kg"],["गोटा","piece"],
  ["प्रतिगोटा","piece"],["के\u200Dजी","kg"],
  ["दर्जन","dozen"],["मुठा","bundle"],["लिटर","litre"],["piece","piece"],["dozen","dozen"],
]);
const unitOf = raw => units.get(raw.toLowerCase().replace(/[.\s]/g,"")) ?? null;
const clean = text => text.trim().replace(/\s+/g," ").normalize("NFC");
const cleanLabel = s => typeof s === "string" && s.length > 0 && s.length <= 150 && !/[<>\u0000-\u001F]/.test(s);

function normalize(board, cells, locator, aliasVersion=2) {
  const [commodity, rawUnit, ...prices] = cells;
  check(cells.length === 5 && cleanLabel(commodity) && cleanLabel(rawUnit), "columns");
  const [minimum,maximum,average] = prices.map(parseNprAmount);
  const unit = unitOf(rawUnit);
  check(unit, "unit");
  check([minimum,maximum,average].every(Number.isFinite) && minimum <= average && average <= maximum, "range");
  return { commodity, ...identify(board, commodity, unit, aliasVersion), rawUnit, unit, minimum, maximum, average,
    rawPrices:prices, sourceLocator:locator };
}

function identity(row) {
  return JSON.stringify([row.commodity,row.unit]);
}

function releaseId(board, day, items) {
  const rows = items.map(r => JSON.stringify([identity(r),r.minimum,r.maximum,r.average])).sort();
  return hash(JSON.stringify([board.market.id,day,rows,"board-v2"]));
}

export function validateRelease(board, value, previous=null) {
  check(board && value?.market?.id === board.market.id && value.sourceUrl === board.sourceUrl &&
    value.sourceId === board.sourceId && value.source === board.source && value.quoteStage === "wholesale" &&
    value.currency === "NPR" && value.verification === "validated" && value.parserVersion === "board-v2" &&
    /^[a-f0-9]{64}$/.test(value.rawHash), "source");
  check(value.evidenceType === "official_observation" && value.publishedAt === null &&
    value.market.name === board.market.name && value.market.nepali === board.market.nepali &&
    typeof value.fetchedAt === "string" && Date.parse(value.fetchedAt) <= Date.now()+60000 &&
    cleanLabel(value.dateNepali), "metadata");
  check(validDay(value.referenceDate) && boardDay(value.dateNepali) === value.referenceDate &&
    new Date(value.fetchedAt).toISOString() === value.fetchedAt &&
    value.referenceDate <= kathmanduDay(new Date(value.fetchedAt)) && value.referenceDate <= kathmanduDay(), "date");
  check(value.aliasVersion===undefined || value.aliasVersion===2,"alias_version");
  const rows = value.items;
  check(Array.isArray(rows) && rows.length >= 5 && rows.length <= 1000 && rows.length === value.count, "row_count");
  if (previous) {
    check(previous.referenceDate <= value.referenceDate, "regression");
    check(rows.length >= previous.count * 0.7, "collapse");
  }
  const seen = new Set();
  for (const r of rows) {
    check(/^table \d+, row \d+$/.test(r.sourceLocator), "locator");
    const expected = normalize(board,[r.commodity,r.rawUnit,...r.rawPrices],r.sourceLocator,value.aliasVersion??1);
    check(Object.keys(expected).every(k => JSON.stringify(expected[k]) === JSON.stringify(r[k])), "schema");
    check(!seen.has(identity(r)), "duplicate");
    seen.add(identity(r));
  }
  check(value.unmapped === rows.filter(r => !r.catalogMatch).length, "schema");
  check(releaseId(board,value.referenceDate,rows) === value.sourceReleaseId, "integrity");
  return value;
}

export function parseMarket(board, html, now = new Date(), bytes = Buffer.from(html)) {
  const $ = load(html);
  const kal = board.sourceId === "np-kalimati";
  const dateNepali = clean($(kal ? "h4.bottom-head" : ".export-title-date").first().text());
  const referenceDate = boardDay(dateNepali);
  const items = [];
  $(kal ? "#commodityPriceParticular" : "table.cols-5").each((i,table) => {
    const headers = $(table).find("thead tr").last().find("th,td").toArray().map(el => clean($(el).text()));
    const schema = [/उपज|वस्तु|commodity/i,/इकाई|एकाइ|ईकाइ|इकाइ|ईकाई|unit/i,/न्यूनतम|न्युनतम|minimum/i,/अधिकतम|maximum/i,/औसत|average/i];
    check(headers.length === 5 && schema.every((re,n) => re.test(headers[n])), "headers");
    $(table).find("tbody tr").each((j,tr) => {
      const cells = $(tr).children("td").toArray().map(el => clean($(el).text()));
      items.push(normalize(board,cells,"table " + (i+1) + ", row " + (j+1)));
    });
  });
  return validateRelease(board, {
    ...board, aliasVersion:2, dateNepali, referenceDate, fetchedAt:now.toISOString(), publishedAt:null,
    quoteStage:"wholesale", currency:"NPR", evidenceType:"official_observation", verification:"validated",
    parserVersion:"board-v2", sourceReleaseId:releaseId(board,referenceDate,items), rawHash:hash(bytes),
    count:items.length, items, unmapped:items.filter(r => !r.catalogMatch).length,
  });
}

export async function fetchBoard(board, transport=fetch) {
  const signal = AbortSignal.timeout(6500);
  const url = board.sourceUrl;
  let res = await acquire(url,{signal,transport});
  if (board.sourceId === "np-kalimati") {
    const token = load(res.data)('input#csrf, input[name="_token"]').first().val();
    if (token) {
      const datePricing = kathmanduDay();
      const cookies = res.headers.getSetCookie().map(c => c.split(";")[0]).join("; ");
      res = await acquire(url,{signal,transport,headers:{Cookie:cookies,Referer:url,Origin:new URL(url).origin},
        body:new URLSearchParams({_token:token,datePricing})});
      const parsed = parseMarket(board,res.data,new Date(),res.bytes);
      check(parsed.referenceDate === datePricing, "date");
      return parsed;
    }
  }
  return parseMarket(board,res.data,new Date(),res.bytes);
}
