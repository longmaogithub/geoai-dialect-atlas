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

module.exports = async function amap(req, res) {
  const fail = code => res.status(code).json({error: "map service unavailable"});
  res.setHeader("Cache-Control","no-store");
  res.setHeader("Vary","Origin");
  res.setHeader("X-Content-Type-Options","nosniff");
  const ref = req.headers.referer;
  // XHR/fetch sends Origin. Script requests (JSONP) may send a Referer instead.
  if (req.headers.origin ? req.headers.origin !== origin : !ref?.startsWith(origin + "/")) return fail(403);
  res.setHeader("Access-Control-Allow-Origin",origin);
  res.setHeader("Access-Control-Allow-Methods","GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers","Content-Type, X-Requested-With");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return fail(405);
  if (req.url.length > 8192) return fail(414);
  const webKey = (process.env.AMAP_WEB_KEY || "").trim();
  const code = (process.env.AMAP_SECURITY_CODE || "").trim();
  if (!valid(webKey) || !valid(code) || webKey === code) return fail(503);
  const path = req.query.route;
  if (path === "config") return res.status(200).json({webKey});
  if (typeof path !== "string" || !hosts.has("/"+path)) return fail(404);
  if (!withinLimit(req.headers["x-real-ip"] || req.socket?.remoteAddress || "unknown")) return fail(429);
  const params = new URL(req.url,"https://local.invalid").searchParams;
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
    res.setHeader("Content-Type",type);
    return res.status(200).end(body);
  } catch {return fail(502);}
};
