import { DISTRICTS, PRODUCTS } from "@/data/db";

function index(rows) {
  const lookup = Object.create(null);
  for (const row of rows) {
    if (lookup[row.slug]) throw new Error("Duplicate catalog slug");
    lookup[row.slug] = row;
  }
  return lookup;
}

export const districtBySlug = index(DISTRICTS);
export const productBySlug = index(PRODUCTS);
