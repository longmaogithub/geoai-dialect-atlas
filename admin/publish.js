/* No key is shipped with the site. Tokens are never put into storage or URLs. */
window.publishAtlas = async function(token, text, base) {
  if (window.top !== window.self || location.origin !== "https://longmaogithub.github.io" ||
      !location.pathname.startsWith("/geoai-dialect-atlas/admin/")) {
    throw Error("请在正式 GitHub Pages 后台发布。");
  }
  const bytes = new TextEncoder().encode(text);
  if (bytes.length > 1000000) throw Error("编辑文件超出 1 MB，请先导出备份并整理已发布记录。");
  const url="https://api.github.com/repos/longmaogithub/geoai-dialect-atlas/contents/data/editor.json";
  const headers = {Authorization:"Bearer "+token, Accept:"application/vnd.github+json"};
  async function request(suffix,options) {
    const response=await fetch(url+suffix,{headers,redirect:"error",cache:"no-store",credentials:"omit",...options});
    if (!response.ok) throw Error(({
      401:"令牌无效或已过期",403:"请检查仓库 Contents 读写权限及 GitHub 访问限制",
      404:"仓库或编辑文件不可访问",409:"版本已更新，请刷新后核对草稿",422:"提交被拒绝，请核对版本或仓库分支规则"
    })[response.status] || "GitHub 请求失败，状态码 "+response.status);
    return response.json();
  }
  const remote=await request("?ref=main");
  if (!remote.content || !remote.sha) throw Error("无法核对最新版本，已停止发布");
  const previous = new TextDecoder().decode(Uint8Array.from(atob(remote.content), c=>c.charCodeAt(0)));
  if (JSON.stringify(EditorCore.parse(previous).edits)!==JSON.stringify(base)) {
    throw Error("仓库内容已更新。请导出备份，等网站部署完成后刷新并核对草稿。");
  }
  let binary="";
  for (let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  const result=await request("",{method:"PUT", headers:{...headers,"Content-Type":"application/json"},
    body:JSON.stringify({branch:"main",message:"通过地图后台更新展示内容",sha:remote.sha,content:btoa(binary)})});
  return result.commit.sha.slice(0,7);
};
