import { dataStatus } from "@/lib/prices/status.mjs";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(await dataStatus());
}
