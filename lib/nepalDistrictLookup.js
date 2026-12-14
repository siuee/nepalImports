import { DISTRICTS as MAP_DISTRICTS } from "nepal-district-map/data";
import { DISTRICTS } from "@/data/db";

function compact(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** Library display-name / path-id → our `DISTRICTS.id` when spellings differ. */
const ALIASES = {
  nawalparasi: "nawalparasi-w",
  nawalparasiwest: "nawalparasi-w",
  nawalparasieast: "nawalparasi-e",
  rukum: "rukum-e",
  rukumeast: "rukum-e",
  rukumwest: "rukum-w",
  kapilbastu: "kapilvastu",
  chitawan: "chitwan",
  tehrathum: "terhathum",
  dhanusha: "dhanusa",
  dolkha: "dolakha",
  rauthat: "rautahat",
  illam: "ilam",
  tanahun: "tanahu",
  kavrepalanchowk: "kavrepalanchok",
  sindhupalchowk: "sindhupalchok",
};

const byId = Object.fromEntries(DISTRICTS.map((d) => [d.id, d]));
const byCompactName = Object.fromEntries(DISTRICTS.map((d) => [compact(d.name), d]));
const byCompactId = Object.fromEntries(DISTRICTS.map((d) => [compact(d.id), d]));

function resolveFromTokens(mapId, mapName) {
  const idKey = compact(mapId);
  const nameKey = compact(mapName);
  return (
    byId[mapId] ||
    byCompactName[nameKey] ||
    byCompactId[idKey] ||
    byId[ALIASES[nameKey]] ||
    byId[ALIASES[idKey]] ||
    DISTRICTS.find((d) => compact(d.id) === idKey || compact(d.name) === nameKey) ||
    null
  );
}

const byMapName = Object.fromEntries(
  MAP_DISTRICTS.map((m) => [m.name, resolveFromTokens(m.id, m.name)]).filter(([, d]) => d)
);

const ourIdToMapName = Object.fromEntries(
  Object.entries(byMapName).map(([mapName, d]) => [d.id, mapName])
);

export function ourDistrictFromMapName(mapName) {
  return byMapName[mapName] || null;
}

export function mapNameFromOurId(ourId) {
  return ourIdToMapName[ourId] || null;
}

export function fillForMode(district, mode) {
  if (!district) return "rgba(139,92,246,0.12)";
  if (mode === "import") {
    if (district.import >= 40) return "rgba(251,113,133,0.78)";
    if (district.import >= 18) return "rgba(251,113,133,0.38)";
    return "rgba(139,92,246,0.16)";
  }
  if (mode === "food") {
    if (district.food === "sufficient") return "rgba(52,211,153,0.48)";
    if (district.food === "partial") return "rgba(251,191,36,0.46)";
    return "rgba(248,113,113,0.62)";
  }
  if (district.score >= 85) return "rgba(139,92,246,0.78)";
  if (district.score >= 70) return "rgba(139,92,246,0.38)";
  return "rgba(139,92,246,0.14)";
}

export function buildMapData(mode) {
  /** @type {Record<string, { color: string; value: number; tooltip: string; ourId: string }>} */
  const data = {};
  for (const [mapName, district] of Object.entries(byMapName)) {
    const value =
      mode === "import" ? district.import : mode === "food" ? district.score : district.score;
    data[mapName] = {
      color: fillForMode(district, mode),
      value,
      tooltip: `${district.name} · Rs.${district.import} Cr · ${district.score}/100`,
      ourId: district.id,
    };
  }
  return data;
}

export const MAP_SHORT_NAMES = {
  Kathmandu: "KTM",
  Bhaktapur: "BKT",
  Lalitpur: "LAL",
  "Nawalparasi East": "Nawal E",
  Nawalparasi: "Nawal W",
  Kavrepalanchok: "Kavre",
  Arghakhanchi: "Arghakh.",
  Sindhupalchok: "Sindhupal.",
  Sankhuwasabha: "Sankhuwa.",
  "Rukum West": "Rukum W",
  Rukum: "Rukum E",
  Kapilbastu: "Kapil.",
  Chitawan: "Chitwan",
  Tehrathum: "Tehrath.",
  Dhanusha: "Dhanusha",
};
