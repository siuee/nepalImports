import { refreshRoute } from "@/lib/ingestion/refresh.mjs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;
// One daily trigger. See vercel.json and docs/operations.md.
export const GET = refreshRoute;
