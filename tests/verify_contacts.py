"""丹徒—丹阳交界调查的离线验收。复用本地瓦片，不写截图。"""
import json

from playwright.sync_api import sync_playwright
from shapely.geometry import Point, Polygon, shape

from verify_map import REPO, load_marks, map_state, open_page, start_server, wait_points


def check_sites(records):
    counties = {
        f["properties"]["name"]: shape(f["geometry"])
        for f in json.loads((REPO / "data/county-geometry.json").read_text("utf8"))["features"]
        if f["properties"]["code"] in {"321112", "321181"}
    }
    by_id = {r["id"]: r for r in records}
    belt = Polygon(by_id["band"]["coordinates"])
    assert belt.is_valid and belt.contains(Point(by_id["band"]["position"]))
    for key, county in [("north", "丹徒区"), ("mixed", "丹徒区"), ("south", "丹阳市"), ("island", "丹阳市")]:
        record = by_id[key]
        assert "coordinates" not in record
        lat, lon = record["position"]
        assert counties[county].contains(Point(lon, lat)), record
        if key != "mixed":
            assert not belt.intersects(Point(lat, lon))
    assert len(by_id["mixed"]["forms"]) == 2


def exercise(browser, base, width):
    mobile = width < 500
    context = browser.new_context(viewport={"width": width, "height": 740 if mobile else 900},
                                  is_mobile=mobile, has_touch=mobile)
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(5000)
    wait_points(page)
    activate = page.tap if mobile else page.click
    study = page.locator("#contactStudy")
    assert study.is_visible() and page.locator("#contactLegend button").count() == 6
    assert page.locator(".contact-site, .transition-line").count() == 0
    check_sites(page.evaluate("CONTACT_STUDY.records"))
    activate("#contactStudy summary")
    assert "2104、2105" in study.inner_text() and "184" in study.inner_text()
    assert "未测定村界" in study.inner_text()
    activate("#contactStudy summary")
    for item, expected in [
        ("north", ["丹徒", "江淮官话型", "/peq/"]),
        ("mixed", ["黄墟", "/feq/", "/peq/", "172", "174", "待核"]),
        ("south", ["丹阳", "吴语型", "/feq/"]),
        ("island", ["官话岛", "/puh/", "117"]),
        ("band", ["过渡带", "特征", "茶"]),
        ("line", ["同言线", "/peq/", "/feq/"]),
    ]:
        activate(".contact-shortcut")
        assert 8.5 <= map_state(page)["zoom"] < 12
        assert page.locator(".contact-site").count() == 4
        if item in ("band", "line"):
            # 在实际经纬度上触摸线或面，避免把外接矩形的中心当作线上的点。
            pos = page.evaluate("""id => {
                const map = atlasMap.map;
                const point = map.latLngToContainerPoint(CONTACT_STUDY.records.find(r => r.id === id).position);
                const rect = map.getContainer().getBoundingClientRect();
                return [rect.left + point.x, rect.top + point.y];
            }""", item)
            (page.touchscreen.tap if mobile else page.mouse.click)(*pos)
        else:
            activate(".site-" + item)
        card = page.locator(f'.contact-card[data-contact="{item}"]')
        card.wait_for()
        assert all(text in card.inner_text() for text in expected), card.inner_text()
        assert "1999–2001" in card.inner_text() and "示意" in card.inner_text()
        assert card.locator('a[href*="simmons.pdf#page="]').count() >= 2
        page.wait_for_timeout(350)  # Leaflet 弹窗自动平移
        rect = page.locator(".contact-popup").bounding_box()
        assert rect["x"] >= 0 and rect["x"] + rect["width"] <= width
        activate(".contact-popup .leaflet-popup-close-button")
        card.wait_for(state="detached")

    activate('#contactLegend [data-contact="mixed"]')
    page.wait_for_selector('.contact-card[data-contact="mixed"]')
    page.evaluate("atlasMap.setEra(0)")
    page.locator(".contact-card").wait_for(state="detached")
    assert study.is_hidden() and page.locator(".contact-shortcut").is_hidden()
    assert page.locator(".contact-shape, .contact-site, .contact-card").count() == 0
    page.evaluate("atlasMap.setEra(4)")
    page.wait_for_selector(".site-island")
    page.evaluate("() => { atlasMap.map.setZoom(14, {animate:false}); }")
    page.wait_for_load_state("networkidle")
    assert page.locator(".contact-shape, .contact-site").count() == 0
    assert "超出资料尺度" in study.inner_text()
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS  {width}px · 图例、两侧、混用点、方言岛、过渡带、同言线、出处与尺度")


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            for width in (1440, 390, 320):
                exercise(browser, base, width)
            browser.close()
    finally:
        server.shutdown()
