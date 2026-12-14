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
  ["np-kalimati:अदुवा", ["ginger-unspecified","Ginger (form unspecified)","spice"]],
  ["np-kalimati:रातो आलु", ["potato-red-unspecified","Red potato","root"]],
  ["np-kalimati:हरियो प्याज", ["onion-green","Green onion","vegetable"]],
  ["np-kalimati:गाजर स्थानीय", ["carrot-local","Local carrot","root"]],
  ["np-kalimati:बन्दा स्थानीय", ["cabbage-local","Local cabbage","vegetable"]],
  ["np-kalimati:काउली स्थानीय", ["cauliflower-local","Local cauliflower","vegetable"]],
  ["np-ampis:गोलभेंडा ठुलो (नेपाली)", ["tomato-large-nepal","Large tomato (Nepali)","vegetable"]],
  ["np-ampis:गोलभेंडा ठुलो (भारतीय)", ["tomato-large-india","Large tomato (Indian)","vegetable"]],
]);

export function identify(board, label) {
  const mapping = aliases.get(board.sourceId + ":" + label);
  return mapping ? {commodityId:mapping[0],englishLabel:mapping[1],cat:mapping[2],catalogMatch:true}
    : {commodityId:null,englishLabel:null,cat:"other",catalogMatch:false};
}
