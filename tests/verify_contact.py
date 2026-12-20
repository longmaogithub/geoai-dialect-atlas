"""County-scale interactive check, with the same offline base as the map suite."""
from verify_xihan_simulation import start_server, load_marks, open_page, ready, set_period, sync_playwright
from pathlib import Path
import json

HERE = Path(__file__).resolve().parents[1]


def verify(browser, base, width):
    ctx = browser.new_context(viewport={"width":width,"height":860})
    page, log = open_page(ctx,base,{"mode":"ok","requests":[]},load_marks())
    page.set_default_timeout(25000)
    try:
        ready(page)
        set_period(page, "modern")
        page.evaluate("() => window.atlasMap.map.setView([32.07,118.79], 6, {animate:false})")
        button = page.locator('#legendContact')
        assert not button.is_checked()
        button.evaluate('(el)=>el.click()')
        page.wait_for_function("() => window.atlasMap.dialect.state.countyStatus==='ready'", timeout=60000)
        page.wait_for_function("() => document.querySelector('#contactNote').textContent.includes('深青色')")
        page.wait_for_timeout(500)
        data = json.loads((HERE/'data/modern-contact.json').read_text(encoding="utf8"))
        county = next(k for k,v in data["counties"].items() if v[0]==2 and v[2] is not None and '江苏省' in k)
        styles = page.evaluate("""id=>{
          const map = window.atlasMap.map, colors={}; let county;
          map.eachLayer(l=>{
            if (!l.feature?.properties?.unitId) return;
            if (l.feature.properties.unitId === id) county=l;
            colors[l.options.fillColor]=(colors[l.options.fillColor]||0)+1;
          });
          const pt=county.getBounds().getCenter();
          map.setView(pt,8,{animate:false});
          county.fire('click',{latlng:pt});
          return colors;
        }""",county)
        print(width, county, "contact areas OK", flush=True)
        assert styles["#11786F"]==267 and styles["#D68C37"]==677
        card=page.locator('.contact-card')
        card.wait_for()
        assert "县内并存" in card.inner_text() and "共同调查" in card.inner_text()
        page.wait_for_timeout(350)
        assert card.bounding_box()["width"] < width
        card.locator("summary").click()
        assert "180" in card.inner_text()
        button.evaluate('(el)=>el.click()')
        assert not card.count()
        set_period(page,"weijin")
        assert not page.locator('#legendContact').is_visible()
        assert not log['pageerrors'], log
    finally:
        ctx.close()


if __name__=='__main__':
    server,base=start_server()
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            for width in [1366,390]:
                verify(browser,base,width)
            browser.close()
    finally:
        server.shutdown()
