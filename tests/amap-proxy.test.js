const assert = require("node:assert/strict");
const test = require("node:test");
const webKey = "dummy-public-key-1234";
const code = "dummy-security-code-1234";
const origin = "https://longmaogithub.github.io";
global.Netlify={env:{get:key=>process.env[key]}};
async function request(route,query="",headers={origin},method="GET") {
  const {default:handler,config}=await import("../amap-proxy/functions/atlas.mjs");
  const path=route==="config"?"/atlas-config.json":"/_AMapService/"+route;
  const res=await handler(new Request("https://gateway.example.org"+path+"?"+query,{method,headers}),{ip:"test"});
  const output={body:await res.text(),code:res.status,headers:Object.fromEntries(res.headers)};
  assert.ok(!JSON.stringify(output).includes(code));
  if(output.code===200) assert.ok(config.path.includes(path));
  return output;
}
test("代管凭据，配置端点只返回浏览器 Key", async () => {
  delete process.env.AMAP_SECURITY_CODE;
  assert.equal((await request("config")).code,503);
  process.env.AMAP_SECURITY_CODE=code;
  process.env.AMAP_WEB_KEY=webKey;
  assert.deepEqual(JSON.parse((await request("config")).body),{webKey});
  assert.equal((await request("config","",{origin:"https://example.com"})).code,403);
  assert.equal((await request("config","",{})).code,403);
  assert.equal((await request("config","",{origin},"OPTIONS")).code,204);
  assert.equal((await request("config","",{origin},"POST")).code,405);
});
test("限制接口、来源和密钥，不转发上游的密钥和异常",async t=>{
  const key="key="+webKey, path="v3/log/init";
  assert.equal((await request("v3/place/text",key)).code,404);
  assert.equal((await request(path,"key=not-this-project")).code,403);
  assert.equal((await request(path,key+"&jscode=test")).code,400);
  assert.equal((await request(path,key+"&"+key)).code,403);
  let target, answer="{}";
  t.mock.method(global,"fetch", async url=>{target=new URL(url);return new Response(answer);});
  assert.equal((await request(path,key+"&callback=AMap.cb",{referer:origin+"/"})).code,200);
  assert.equal(target.hostname,"restapi.amap.com");
  assert.equal(target.searchParams.get("jscode"),code);
  assert.equal(target.searchParams.has("route"),false);
  answer=code;
  assert.equal((await request("v4/map/styles",key)).code,502);
  assert.equal(target.hostname,"webapi.amap.com");
  for (let i=0;i<120;i++) await request(path,key);
  assert.equal((await request(path,key)).code,429);
});
