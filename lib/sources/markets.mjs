import regional from "../../data/ampis-aliases.json" with {type:"json"};
import markets from "../../data/ampisMarkets.json" with {type:"json"};

export const boards = [
  { market:{ id:"kalimati", name:"Kalimati, Kathmandu", nepali:"कालीमाटी, काठमाडौं" },
    sourceId:"np-kalimati", source:"Kalimati Fruits & Vegetable Market Development Board",
    sourceUrl:"https://kalimatimarket.gov.np/price" },
  ...markets.map(market => ({market, sourceId:"np-ampis", source:"AMPIS",
    sourceUrl:"https://ampis.gov.np/market-price/" + market.id})),
];

export const boardFor = id => boards.find(b => b.market.id === id);

// Explicit source labels only. No link to a processed product or national HS code.
const aliases = new Map([
  ["np-kalimati:गोलभेडा सानो(टनेल)", ["tomato-small-tunnel","Small tomato (tunnel)","vegetable"]],
  ["np-kalimati:गोलभेडा सानो(तराई)", ["tomato-small-terai","Small tomato (Terai)","vegetable"]],
  ["np-kalimati:आलु रातो(लाम्चो)", ["potato-red-long","Long red potato","root"]],
  ["np-kalimati:रातो आलु(गोलो)", ["potato-red-round","Round red potato","root"]],
  ["np-kalimati:आलु सेतो", ["potato-white","White potato","root"]],
  ["np-kalimati:भुई कटहर", ["pineapple","Pineapple","fruit"]],
  ["np-kalimati:गाजर(लोकल)", ["carrot-local","Local carrot","root"]],
  ["np-kalimati:गाजर(तराई)", ["carrot-terai","Terai carrot","root"]],
  ["np-kalimati:बन्दा(लोकल)", ["cabbage-local","Local cabbage","vegetable"]],
  ["np-ampis:अदुवा", ["ginger-unspecified","Ginger (form unspecified)","spice"]],
  ["np-ampis:आलु रातो (भारतीय)", ["potato-red-india","Red potato (Indian)","root"]],
  ["np-ampis:रातो आलु (लाम्चो)", ["potato-red-long","Long red potato","root"]],
  ["np-ampis:सुकेको लसुन (नेपाली)", ["garlic-dry-nepal","Dry garlic (Nepali)","spice"]],
  ["np-ampis:सुकेको लसुन (चाईनिज)", ["garlic-dry-china","Dry garlic (Chinese)","spice"]],
  ["np-kalimati:गोलभेडा ठूलो(भारतीय)", ["tomato-large-india","Large tomato (Indian)","vegetable"]],
  ["np-kalimati:गोलभेडा सानो(लोकल)", ["tomato-small-local","Small tomato (local)","vegetable"]],
  ["np-kalimati:आलु रातो(भारतीय)", ["potato-red-india","Red potato (Indian)","root"]],
  ["np-kalimati:अदुवा", ["ginger-unspecified","Ginger (form unspecified)","spice"]],
  ["np-kalimati:रातो आलु", ["potato-red-unspecified","Red potato","root"]],
  ["np-kalimati:हरियो प्याज", ["onion-green","Green onion","vegetable"]],
  ["np-kalimati:गाजर स्थानीय", ["carrot-local","Local carrot","root"]],
  ["np-kalimati:बन्दा स्थानीय", ["cabbage-local","Local cabbage","vegetable"]],
  ["np-kalimati:काउली स्थानीय", ["cauliflower-local","Local cauliflower","vegetable"]],
  ["np-ampis:गोलभेंडा ठुलो (नेपाली)", ["tomato-large-nepal","Large tomato (Nepali)","vegetable"]],
  ["np-ampis:गोलभेंडा ठुलो (भारतीय)", ["tomato-large-india","Large tomato (Indian)","vegetable"]],
]);

export function identify(board, label, unit=null, version=2) {
  const entry=board.sourceId==="np-ampis" && Object.hasOwn(regional,label) && regional[label];
  const approved=version===2 && entry && entry[3].includes(board.market.id+":"+unit);
  const mapping = aliases.get(board.sourceId + ":" + label) ?? (approved?entry:null);
  return mapping ? {commodityId:mapping[0],englishLabel:mapping[1],cat:mapping[2],catalogMatch:true}
    : {commodityId:null,englishLabel:null,cat:"other",catalogMatch:false};
}
