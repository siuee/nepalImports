import { check } from "../domain/values.mjs";

const allowed = new Set(["kalimatimarket.gov.np","ampis.gov.np","www.nrb.org.np",
  "api.open-meteo.com","archive-api.open-meteo.com","data.nsonepal.gov.np","www.agricensusnepal.gov.np","customs.gov.np","soil.narc.gov.np","www.moafe.gov.np","dhm.gov.np"]);

// Retry-After is either a count of seconds or an HTTP date. Never forward
// raw provider text or retry an HTTP 429 inside the same refresh pass.
export function retryAfter(header,now=Date.now()) {
  const when=/^\d+$/.test(header??"")?now+1000*Number(header):Date.parse(header);
  return new Date(Number.isFinite(when) && when<=8640000000000000 && when>now ? when : now+15*60000).toISOString();
}

export async function acquire(url, { json=false, headers={}, signal, body, transport=fetch }={}) {
  const u = new URL(url);
  check(u.protocol === "https:" && !u.port && !u.username && !u.password && allowed.has(u.hostname), "host");
  const limit = 2 * 1024 * 1024;
  const res = await transport(u, {
    redirect:"error", cache:"no-store", method:body ? "POST" : "GET", body,
    signal:signal ?? AbortSignal.timeout(6000),
    headers:{Accept:json ? "application/json" : "text/html", "User-Agent":"NepalImports/2.0 (+https://github.com/siuee/nepalImports)", ...headers},
  });
  if(res.status===429 || (res.status===503 && res.headers.has("retry-after"))) {
    throw Object.assign(new Error("rate_limit"),{code:"rate_limit",retryAt:retryAfter(res.headers.get("retry-after"))});
  }
  check(res.ok && !res.redirected,"upstream");
  const type = res.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  check(type === (json ? "application/json" : "text/html"), "mime");
  check(Number(res.headers.get("content-length")) <= limit && res.body, "size");
  let size = 0;
  const chunks = [];
  for await (const chunk of res.body) {
    size += chunk.length;
    check(size <= limit, "size");
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  const text = new TextDecoder("utf-8", {fatal:true}).decode(bytes);
  return { headers:res.headers, bytes, data:json ? JSON.parse(text) : text };
}
