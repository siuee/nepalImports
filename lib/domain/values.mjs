import Calendar from "nepali-date-converter";
const NepaliDate = Calendar.default ?? Calendar;

export function check(condition, code) {
  if (!condition) throw Object.assign(new Error(code), { code });
}

export const digits = value => String(value).replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966);

export function decimal(value) {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const s = digits(value).trim();
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.\d{1,6})?$/.test(s)) return null;
  const n = Number(s.replaceAll(",", ""));
  return Number.isFinite(n) && n <= Number.MAX_SAFE_INTEGER ? n : null;
}

export function parseNprAmount(raw) {
  return typeof raw === "string" ? decimal(raw.trim().replace(/^(?:रू|रु|Rs|NPR)\.?\s*/i, "")) : null;
}

export function kathmanduDay(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {timeZone:"Asia/Kathmandu"}).format(now);
}

export function validDay(day) {
  return typeof day === "string" && /^\d{4}-\d\d-\d\d$/.test(day) &&
    Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0,10) === day;
}

const months = ["बैशाख|वैशाख", "जेठ|जेष्ठ", "असार|आषाढ", "साउन|श्रावण", "भदौ|भाद्र",
  "असोज|आश्विन", "कात्तिक|कार्तिक", "मंसिर|मङ्सिर|मंसीर", "पुस|पौष", "माघ", "फागुन|फाल्गुन", "चैत|चैत्र"];
const named = new RegExp("(" + months.join("|") + ")\\s+(\\d{1,2}),?\\s+(20\\d\\d)(?!\\d)", "gu");

export function boardDay(label) {
  const s = digits(label).normalize("NFC");
  const matches = [...s.matchAll(named), ...s.matchAll(/\b(20\d\d)[/-](\d{1,2})[/-](\d{1,2})\b/g)];
  check(matches.length === 1, "date");
  const [,a,b,c] = matches[0];
  const numeric = /^\d+$/.test(a);
  const year = Number(numeric ? a : c);
  const month = numeric ? Number(b)-1 : months.findIndex(m => m.split("|").includes(a));
  const day = Number(numeric ? c : b);
  if (numeric && year < 2050) {
    const iso = [a,b.padStart(2,"0"),c.padStart(2,"0")].join("-");
    check(validDay(iso), "date");
    return iso;
  }
  check(year >= 2050 && month >= 0 && month <= 11 && day >= 1 && day <= 32, "date");
  const date = new NepaliDate(year,month,day);
  const bs = date.getBS();
  check(bs.year === year && bs.month === month && bs.date === day, "date");
  const ad = date.getAD();
  return new Date(Date.UTC(ad.year,ad.month,ad.date)).toISOString().slice(0,10);
}
