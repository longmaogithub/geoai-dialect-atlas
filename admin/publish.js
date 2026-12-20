/* Public Pages hosts the login screen. GitHub authenticates the account and
   enforces token permissions independently for every repository write. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const repo = "/repos/longmaogithub/geoai-dialect-atlas";
  const file = repo + "/contents/data/editor.json";
  const message = $("loginMessage");
  const form = $("login");
  const input = $("token");
  const enter = $("enter");
  let credential = "";
  let pending = false;
  let unlocked = false;
  const trusted = window.top === window.self &&
    location.origin === "https://longmaogithub.github.io" &&
    location.pathname.startsWith("/geoai-dialect-atlas/admin/");
  if (!trusted) {
    input.disabled = true;
    message.textContent = "请直接打开正式的 GitHub Pages 后台登录。";
    return;
  }

  function forget() {
    credential = "";
    input.value = "";
    try {
      if (window.EditorCore) sessionStorage.removeItem(EditorCore.storageKey+":preview");
    } catch { /* Storage may be unavailable. */ }
  }
  function logout() {
    forget();
    document.body.replaceChildren();
    location.reload();
  }
  window.addEventListener("pagehide", () => {
    forget();
    if (unlocked) document.body.replaceChildren();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) logout();
  });

  async function request(path, data) {
    if (!credential) throw Error("请重新登录。");
    let response;
    try {
      const headers = {Authorization:"Bearer "+credential, Accept:"application/vnd.github+json"};
      if (data) headers["Content-Type"] = "application/json";
      response = await fetch("https://api.github.com"+path, {
        method:data ? "PUT" : "GET", headers, redirect:"error", cache:"no-store",
        credentials:"omit", body:data ? JSON.stringify(data) : undefined,
        signal:AbortSignal.timeout(data ? 45000 : 20000)
      });
    } catch {
      throw Error(data ? "提交结果待核对，请先查看 GitHub 提交记录。" : "无法连接 GitHub，请检查网络后重试。");
    }
    if (!response.ok) {
      if (response.status === 401 && unlocked) logout();
      throw Error(({
        401:"令牌无效或已过期，请重新输入。",
        403:"GitHub 拒绝访问，请检查令牌权限或请求限制。",
        404:"无法访问该仓库，请检查账号和令牌的仓库授权。",
        409:"版本已更新，请刷新后核对草稿。",
        422:"提交被拒绝，请核对版本或仓库分支规则。"
      })[response.status] || "GitHub 请求失败，状态码 "+response.status);
    }
    return response.json();
  }

  async function authorize() {
    const account = await request("/user");
    if (!account.login || !Number.isInteger(account.id)) throw Error("无法确认 GitHub 身份。");
    const role = await request(repo+"/collaborators/"+encodeURIComponent(account.login)+"/permission");
    if (!["write","admin"].includes(role.permission) || role.user?.id !== account.id) {
      throw Error("该 GitHub 账号没有此仓库的写权限。");
    }
    return account.login;
  }

  async function publish(text,base) {
    if (!unlocked || !credential) throw Error("请重新登录。");
    const bytes = new TextEncoder().encode(text);
    if (bytes.length > 1000000) throw Error("编辑文件超出 1 MB，请先导出备份并整理已发布记录。");
    const remote=await request(file+"?ref=main");
    if (!remote.content || !remote.sha) throw Error("无法核对最新版本，已停止发布");
    const previous = new TextDecoder().decode(Uint8Array.from(atob(remote.content), c=>c.charCodeAt(0)));
    if (JSON.stringify(EditorCore.parse(previous).edits)!==JSON.stringify(base)) {
      throw Error("仓库内容已更新。请导出备份，等网站部署完成后刷新并核对草稿。");
    }
    let binary="";
    for (let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    const result=await request(file,{branch:"main",message:"通过地图后台更新展示内容",
      sha:remote.sha,content:btoa(binary)});
    return result.commit.sha.slice(0,7);
  }

  function loadScript(src) {
    return new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.async=false;
      script.onload=resolve;
      script.onerror=()=>reject(Error("管理资源加载失败，请刷新重试。"));
      script.src=src;
      document.head.append(script);
    });
  }

  enter.disabled=false;
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if (pending || unlocked) return;
    credential=input.value.trim();
    input.value="";
    if (!credential) {message.textContent="请填写 GitHub 访问令牌。"; return;}
    pending=true;
    enter.disabled=input.disabled=true;
    message.textContent="";
    enter.textContent="正在验证身份…";
    try {
      const login=await authorize();
      enter.textContent="正在载入管理后台…";
      await Promise.all(["data/atlas-data.js","data/dialect-atlas.js","data/historical-periods.js",
        "data/historical-labels.js","editor-core.js?v=reading","lexicon-search.js","admin/catalog.js",
        "admin/editor.js?v=folio1"].map(loadScript));
      if (!credential || typeof window.startEditor!=="function") throw Error("请刷新页面后重新登录。");
      const workspace=$("workspace").content;
      unlocked=true;
      document.body.classList.remove("locked");
      document.body.replaceChildren(workspace);
      $("logout").title="退出 "+login;
      $("logout").onclick=logout;
      window.startEditor(publish);
    } catch (error) {
      forget();
      if (unlocked) { logout(); return; }
      pending=false;
      enter.disabled=input.disabled=false;
      enter.textContent="登录";
      message.textContent=error.message;
      input.focus();
    }
  });
})();
