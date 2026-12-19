"""Exercise the real editor and preview. All network requests are served from fixtures."""
import base64
import json
import mimetypes
from pathlib import Path
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://longmaogithub.github.io/geoai-dialect-atlas/"
API = "https://api.github.com/repos/longmaogithub/geoai-dialect-atlas/contents/data/editor.json"


def run():
    original = (ROOT / "data/editor.json").read_bytes()
    remote = [original]
    puts, errors, assets = [], [], []
    revoked = [False]

    def intercept(route):
        req = route.request
        if req.url.startswith("https://api.github.com/"):
            headers = {"Access-Control-Allow-Origin": "https://longmaogithub.github.io",
                       "Access-Control-Allow-Headers": "authorization, content-type",
                       "Access-Control-Allow-Methods": "GET, PUT, OPTIONS"}
            if req.method == "OPTIONS":
                return route.fulfill(status=204, headers=headers)
            auth = req.headers.get("authorization")
            if revoked[0] or auth not in ("Bearer fixture-only", "Bearer readonly"):
                return route.fulfill(status=401, headers=headers, json={})
            if req.url == "https://api.github.com/user":
                return route.fulfill(headers=headers, json={"id":123,"login":"editor"})
            if req.url == API.split("/contents/")[0]+"/collaborators/editor/permission":
                role="read" if auth=="Bearer readonly" else "admin"
                return route.fulfill(headers=headers, json={"permission":role,"user":{"id":123}})
            assert req.url.split("?")[0] == API
            assert auth=="Bearer fixture-only"
            if req.method == "GET":
                return route.fulfill(headers=headers,json={"sha":"version-1","content":base64.b64encode(remote[0]).decode()})
            assert req.method == "PUT"
            data = req.post_data_json
            assert data["sha"] == "version-1" and data["branch"] == "main"
            puts.append(json.loads(base64.b64decode(data["content"])))
            return route.fulfill(headers=headers,json={"commit":{"sha":"1234567890"}})
        if not req.url.startswith(SITE):
            return route.abort()
        path = unquote(urlsplit(req.url).path).split("/geoai-dialect-atlas/",1)[1]
        assets.append(path)
        file = ROOT / path
        if file.is_dir():
            file = file / "index.html"
        if not file.is_file() or ROOT not in file.resolve().parents:
            return route.fulfill(status=404)
        mime = "text/javascript" if file.suffix == ".js" else mimetypes.guess_type(str(file))[0]
        return route.fulfill(path=file, content_type=mime or "application/octet-stream")

    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        context = browser.new_context(viewport={"width":1366,"height":800},service_workers="block")
        context.route("**/*",intercept)
        page = context.new_page()
        page.set_default_timeout(18000)
        page.on("pageerror",lambda exc: errors.append(str(exc)))
        page.on("dialog",lambda d: d.accept())
        page.goto(SITE+"admin/")
        def click(title):
            page.get_by_role("button",name=title,exact=True).click()
        def field(k):
            return page.locator('#detail [name="'+k+'"]')
        def locked():
            page.locator("#token:enabled").wait_for()
            assert page.locator("#nav, #detail, #publish").count()==0
            assert page.locator("#token").input_value()==""
            assert not page.evaluate("JSON.stringify([localStorage,sessionStorage]).includes('fixture-only')")
        def login():
            page.locator("#token").fill("fixture-only")
            click("登录")
            page.locator("#nav button").first.wait_for()
            assert page.locator("#token").count()==0
        locked()
        page.set_viewport_size({"width":390,"height":844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.locator("#token").fill("bad")
        click("登录")
        page.get_by_text("令牌无效或已过期",exact=False).wait_for()
        locked()
        page.locator("#token").fill("readonly")
        click("登录")
        page.get_by_text("没有此仓库的写权限",exact=False).wait_for()
        locked()
        assert not any(x.startswith("data/") or x=="admin/editor.js" for x in assets), assets
        page.set_viewport_size({"width":1366,"height":800})
        login()
        field("label").fill("分区校对")
        page.reload()
        locked()
        login()
        assert field("label").input_value()=="分区校对"
        click("方言区名称")
        field("xihan").fill("西汉校对")
        click("近现代分区")
        field("name").fill("官话校对")
        field("color").fill("#147865")
        click("历代资料")
        field("label").fill("文献校对")
        click("网站文案")
        field("text").fill("校对地图")
        click("图层与图例")
        page.locator("#add").click()
        field("label").fill("补充资料点")
        field("shape").select_option("point")
        field("latitude").fill("32.06")
        field("longitude").fill("118.79")
        click("按钮管理")
        field("label").fill("移动")
        click("移除")
        click("撤销")
        assert field("label").input_value()=="移动"
        click("重做")
        page.locator("#add").click()
        field("label").fill("查南京")
        field("action").select_option("search")
        field("value").fill("南京")
        click("语料库")
        print("Corpus",page.locator("#total").inner_text(),flush=True)
        page.locator("#query").fill("r-000001")
        field("form").fill("校对扩展词")
        page.locator("#query").fill("Beijing-48_chinesenewyearseve-1")
        field("form").fill("校对旧词")
        page.locator("#add").click()
        field("concept").fill("新增概念")
        field("form").fill("校对新词")
        field("place").select_option("Beijing")
        field("source").select_option("beida1964")
        click("预览地图")
        page.locator("#stage[open]").wait_for()
        frame=page.frame_locator("#frame")
        frame.get_by_text("补充资料点",exact=True).first.wait_for()
        assert frame.locator(".brand-chip").inner_text()=="校对地图"
        assert not frame.locator("#zoomApply").is_visible()
        assert "官话校对" in frame.locator("#legend").inner_text()
        frame.get_by_text("查南京",exact=True).click()
        assert frame.locator("#wordSearch").input_value()=="南京"
        view=page.frames[-1]
        view.wait_for_function("() => window.__atlasCorpus?.records > 0")
        for term in ["校对扩展词","校对旧词","校对新词"]:
            frame.locator("#wordSearch").fill(term)
            assert term in frame.locator("#searchResults").inner_text(), term
        view.evaluate("() => { document.getElementById('clearSearch').click(); window.atlasMap.setPeriod('xihan'); }")
        view.wait_for_function("() => document.querySelector('#reconLegend').textContent.includes('西汉校对')")
        click("返回编辑")
        page.set_viewport_size({"width":390,"height":844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        click("草稿与发布")
        click("发布更改")
        remote[0]=b'{"version":1,"edits":{"copy:site.title":{"text":"other"}}}'
        assert page.locator("#token").count()==0
        click("确认发布")
        page.locator("#message").filter(has_text="仓库内容已更新").wait_for()
        assert not puts
        remote[0]=original
        assert page.locator("#token").count()==0
        click("确认发布")
        page.locator("#message").filter(has_text="1234567").wait_for()
        assert len(puts)==1 and puts[0]["edits"]["copy:site.title"]["text"]=="校对地图"
        assert not page.evaluate("JSON.stringify(localStorage).includes('fixture-only')")
        click("关闭")
        click("退出登录")
        locked()
        login()
        field("label").fill("过期验证")
        click("发布更改")
        revoked[0]=True
        click("确认发布")
        locked()
        assert len(puts)==1
        assert not errors, errors
        browser.close()
        print("PASS login gate, invalid credentials, read-only account, refresh, logout, revocation, editor, mobile layout, preview, corpus, controls, version conflict and simulated publish")


if __name__=="__main__":
    run()
