/**
 * Canonical commodity groups for market price UI (Kalimati + AMPIS).
 */

export const CATEGORY_SORT_ORDER = [
  "vegetable",
  "fruit",
  "spice",
  "greens",
  "mushroom",
  "root",
  "pulse",
  "grain",
  "oilseed",
  "fish",
  "meat",
  "eggs",
  "dairy",
  "other",
];

/** Default English + Nepali labels; unknown ids fall back to title-cased id. */
export const CATEGORY_LABELS = {
  vegetable: { en: "Vegetables", np: "तरकारी" },
  fruit: { en: "Fruits", np: "फलफूल" },
  spice: { en: "Spice crops", np: "मसला बाली" },
  greens: { en: "Leafy greens", np: "सागपात" },
  mushroom: { en: "Mushrooms", np: "च्याउ खेती" },
  root: { en: "Root & tuber", np: "कन्दमुल बाली" },
  pulse: { en: "Pulses", np: "कोसे / दाल बाली" },
  grain: { en: "Grains & cereals", np: "अन्न बाली" },
  oilseed: { en: "Oilseeds", np: "तेल बाली" },
  fish: { en: "Fish", np: "माछा" },
  meat: { en: "Meat", np: "मासु" },
  eggs: { en: "Eggs", np: "अण्डा" },
  dairy: { en: "Dairy", np: "दुग्धजन्य" },
  other: { en: "Other", np: "अन्य" },
};

function capitalizeWords(id) {
  return id
    .replace(/_/g, " ")
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** Stable category key for filtering (lowercase, trimmed). */
export function normalizeCategoryId(cat) {
  if (cat == null) return "other";
  const s = String(cat).trim().toLowerCase();
  return s || "other";
}

/**
 * Tabs for the market UI: All first, then categories present in data (sorted), including unknown ids.
 */
export function buildCategoryTabs(items) {
  const list = Array.isArray(items) ? items : [];
  const counts = new Map();
  for (const it of list) {
    const id = normalizeCategoryId(it.cat);
    counts.set(id, (counts.get(id) || 0) + 1);
  }

  const ids = [...counts.keys()].filter((id) => id !== "all");
  ids.sort((a, b) => {
    const ia = CATEGORY_SORT_ORDER.indexOf(a);
    const ib = CATEGORY_SORT_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  const tabs = [
    {
      id: "all",
      labelEn: "All",
      labelNp: "सबै",
      count: list.length,
    },
    ...ids.map((id) => {
      const L = CATEGORY_LABELS[id];
      return {
        id,
        labelEn: L?.en || capitalizeWords(id),
        labelNp: L?.np || "—",
        count: counts.get(id),
      };
    }),
  ];

  return tabs;
}

export function formatTabLabel(tab) {
  const tid = normalizeCategoryId(tab.id);
  if (tid === "all") return `${tab.labelEn} — ${tab.labelNp}`;
  if (tab.labelNp && tab.labelNp !== "—") return `${tab.labelEn} — ${tab.labelNp}`;
  return tab.labelEn;
}
