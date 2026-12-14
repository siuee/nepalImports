import { DISTRICTS as MAP_DISTRICTS } from "nepal-district-map/data";
import { DISTRICTS } from "../data/db.js";

function compact(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** Library display-name / path-id → our `DISTRICTS.id` when spellings differ. */
const ALIASES = {
  nawalparasiwest: "nawalparasi-w",
  nawalparasieast: "nawalparasi-e",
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

export function buildMapData() {
  return Object.fromEntries(Object.entries(byMapName).map(([name, d]) =>
    [name, { color: "rgba(139,92,246,0.28)", tooltip: d.name, ourId: d.id }]));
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
