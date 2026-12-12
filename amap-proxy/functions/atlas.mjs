"use strict";
// Only the official JS SDK's basic map endpoints are supported. Never log the upstream URL.
const origin = "https://longmaogithub.github.io";
const hosts = new Map([
  ["/v3/log/init", "restapi.amap.com"],
  ["/v3/log/track", "restapi.amap.com"],
  ["/v4/map/styles", "webapi.amap.com"]
]);
const valid = value => /^[a-zA-Z0-9_-]{16,96}$/.test(value);
const buckets = new Map();

function withinLimit(client) {
  const now = Math.floor(Date.now() / 60000);
  if (buckets.size > 4096) buckets.clear();
  const old = buckets.get(client);
  const rate = old && old.minute === now ? old : { minute: now, count: 0 };
  buckets.set(client, rate);
  return ++rate.count <= 120;
}

export default async function main(req, context) {
  const headers = new Headers({"Cache-Control":"no-store","Vary":"Origin","X-Content-Type-Options":"nosniff"});
  const fail = status => Response.json({error:"map service unavailable"},{status,headers});
  const ref=req.headers.get("referer"), from=req.headers.get("origin");
  // XHR/fetch sends Origin. Script requests (JSONP) may send a Referer instead.
  if (from ? from !== origin : !ref?.startsWith(origin + "/")) return fail(403);
  headers.set("Access-Control-Allow-Origin",origin);
  headers.set("Access-Control-Allow-Methods","GET, OPTIONS");
  headers.set("Access-Control-Allow-Headers","Content-Type, X-Requested-With");
  if (req.method === "OPTIONS") return new Response(null,{status:204,headers});
  if (req.method !== "GET") return fail(405);
  if (req.url.length > 8192) return fail(414);
  const webKey = (Netlify.env.get('AMAP_WEB_KEY') || "").trim();
  const code = (Netlify.env.get('AMAP_SECURITY_CODE') || "").trim();
  if (!valid(webKey) || !valid(code) || webKey === code) return fail(503);
  const url = new URL(req.url);
  const path = url.pathname === "/atlas-config.json" ? "config" :
    url.pathname.startsWith("/_AMapService/") ? url.pathname.slice("/_AMapService/".length) : "";
  if (path === "config") return Response.json({webKey},{headers});
  if (typeof path !== "string" || !hosts.has("/"+path)) return fail(404);
  if (!withinLimit(context.ip || "unknown")) return fail(429);
  const params = url.searchParams;
  params.delete("route");
  if (params.getAll("key").length !== 1 || params.get("key") !== webKey) return fail(403);
  for (const name of params.keys()) {
    if (/^jscode$/i.test(name) || (/^key$/i.test(name) && name !== "key")) return fail(400);
  }
  const cb = params.get("callback");
  if (cb && !/^[\w$]+(?:\.[\w$]+)*$/.test(cb)) return fail(400);
  params.set("jscode",code);
  const target = "https://" + hosts.get("/"+path) + "/" + path + "?" + params;
  try {
    const response = await fetch(target,{redirect:"error",signal:AbortSignal.timeout(8000),
      headers:{Referer:origin+"/geoai-dialect-atlas/",Origin:origin}});
    if (!response.ok) return fail(502);
    const body = Buffer.from(await response.arrayBuffer());
    if (body.includes(code)) return fail(502);
    const raw = response.headers.get("content-type") || "";
    const type = cb || raw.includes("javascript") ? "application/javascript; charset=utf-8" :
      raw.includes("json") ? "application/json; charset=utf-8" : "application/octet-stream";
    headers.set("Content-Type",type);
    return new Response(body,{headers});
  } catch {return fail(502);}
};

export const config = {
  path: ["/atlas-config.json","/_AMapService/v3/log/init","/_AMapService/v3/log/track","/_AMapService/v4/map/styles"]
};
