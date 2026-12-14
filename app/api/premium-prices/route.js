// Retired mixed-stage feed. Never fall back to the legacy database.
export function GET() {
  return Response.json({
    availability: "unavailable", verification: "pending",
    items: [], referencePeriod: null, retrievedAt: null, sources: [],
    qualityFlags: ["legacy_feed_retired"],
    limitations: ["No validated producer or overseas retail quotes. See /api/prices for wholesale only."],
  }, { headers: { Deprecation: "true" } });
}
