"""「模型概率」一行验收：只有「今多属」上屏的 A/B 档才挂，C 档一个字都不写。

data/historical-modern-probs.js 由 analysis/build_historical_modern_probs.py 生成，
这里只核对页面把它接到了历史气泡里：紧跟「今多属」之后另起一行「模型概率」，
先写前三项「方言区名 概率%」，再在同一 dd 里补样本量与「模型未覆盖」清单。
"""
import json
import re

from playwright.sync_api import sync_playwright

import expected
from verify_map import (
    REPO, expand_legend_item, load_marks, open_page, start_server, use_source_mode, wait_corpus, wait_points,
)


def load_js_json(path, prefix):
    text = (REPO / path).read_text(encoding="utf-8")
    body = text[text.index(prefix) + len(prefix):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


LINKS = load_js_json("data/historical-modern-links.js", "window.HISTORICAL_MODERN_LINKS = ")["records"]
PROBS = load_js_json("data/historical-modern-probs.js", "window.HISTORICAL_MODERN_PROBS = ")
ITEMS = expected.history_items()
PERIOD_RECORDS = expected.historical_periods()["records"]
PERCENT = re.compile(r"\d+(?:\.\d+)?%")

# 气泡里「模型概率」那一行的 dt / dd。
ROW = """node => {
    const dt = [...node.querySelectorAll('.popup-meta dt')]
        .find(item => item.textContent === '模型概率');
    if (!dt) return null;
    const dd = dt.nextElementSibling;
    return {
        label: dt.className, cls: dd.className, value: dd.textContent,
        spans: [...dd.querySelectorAll('span')].map(item => item.textContent)
    };
}"""

# 「今多属」那一行：规格要求一个字都不动。
MODERN_ROW = """node => {
    const dt = [...node.querySelectorAll('.popup-meta dt')]
        .find(item => item.textContent === '今多属');
    return dt ? { cls: dt.nextElementSibling.className, value: dt.nextElementSibling.textContent } : null;
}"""


def pick(want_show):
    """从 data/historical-modern-links.js 里挑一条：show === true（A/B 档）或不是（C 档）。

    只取模型表里也有、图上画得出来、挂在离散时间轴上的记录。
    """
    for rid, link in LINKS.items():
        if (link.get("show") is True) is not want_show:
            continue
        if rid not in PROBS["records"] or rid not in ITEMS or rid not in PERIOD_RECORDS:
            continue
        if not ITEMS[rid].get("coordinates"):
            continue
        return rid
    raise AssertionError(f"data/historical-modern-links.js 里找不到 show={want_show} 的记录")


SHOWN = pick(True)
HIDDEN = pick(False)


def show_period(page, record_id):
    """切到这条记录所属的年代，图例树里才点得到它。"""
    period_id = PERIOD_RECORDS[record_id]["periodId"]
    page.evaluate("id => atlasMap.setPeriod(id)", period_id)
    page.wait_for_function("id => atlasMap.periodId === id", arg=period_id, timeout=5000)
    page.wait_for_timeout(240)


def open_card(page, record_id):
    show_period(page, record_id)
    expand_legend_item(page, record_id)
    page.locator(f'#legendTree button.layer-name[data-history="{record_id}"]').click()
    card = page.locator(f'.history-card[data-history="{record_id}"]')
    card.wait_for()
    return card


def exercise(browser, base, width):
    mobile = width < 500
    context = browser.new_context(viewport={"width": width, "height": 780}, is_mobile=mobile, has_touch=mobile)
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(8000)
    wait_points(page)
    wait_corpus(page)
    # 默认地图显示综合重建；这一套核的是文献原图，先切过去。
    use_source_mode(page)

    # A/B 档：「今多属」后面紧跟「模型概率」，三个带 % 的数值加未覆盖清单。
    record = PROBS["records"][SHOWN]
    card = open_card(page, SHOWN)
    row = card.evaluate(ROW)
    assert row is not None, f"{SHOWN} 的气泡里没有「模型概率」一行"
    assert row["label"] == "history-modern-link-label", row["label"]
    # 不带 --a / --b 档位修饰符：读者不该把这一行当成「今多属」的档位。
    assert row["cls"] == "history-modern-link", row["cls"]
    assert len(PERCENT.findall(row["value"])) == 3, row["value"]
    for name, prob in record["top"][:3]:
        assert f"{name} {prob * 100:.1f}%" in row["value"], (name, row["value"])
    assert "模型估计，仅供参考" in row["value"], row["value"]
    assert f"样本 {record['n']}县" in row["value"], row["value"]
    assert "模型未覆盖" in row["value"], row["value"]
    for name in PROBS["uncovered"]:
        assert name in row["value"], (name, row["value"])
    assert len(PROBS["uncovered"]) == 8, PROBS["uncovered"]
    # 说明、样本量与未覆盖清单都写在同一个 dd 里的那个 span 里。
    assert len(row["spans"]) == 1, row["spans"]
    assert "模型估计，仅供参考" in row["spans"][0] and "模型未覆盖" in row["spans"][0], row["spans"]
    # 「今多属」那一行原样不动。
    modern = card.evaluate(MODERN_ROW)
    assert modern is not None and modern["cls"].startswith("history-modern-link history-modern-link--"), modern
    page.evaluate("() => { atlasMap.map.closePopup(); }")
    page.wait_for_selector(".leaflet-popup .history-card", state="detached")

    # C 档（show !== true）：气泡里没有「模型概率」一行。
    card = open_card(page, HIDDEN)
    assert card.evaluate(ROW) is None, f"{HIDDEN} 是 C 档，不该有「模型概率」一行"
    assert card.locator(".history-modern-link").count() == 0, f"{HIDDEN} 的气泡出现了 history-modern-link"
    assert "模型概率" not in card.inner_text() and "模型未覆盖" not in card.inner_text(), card.inner_text()
    page.evaluate("() => { atlasMap.map.closePopup(); }")

    page.wait_for_load_state("networkidle")
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · A/B 档 {SHOWN} 挂上「模型概率」三项 + 8 个未覆盖方言区，C 档 {HIDDEN} 一字不加")


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            for width in (1440, 390):
                exercise(browser, base, width)
            browser.close()
    finally:
        server.shutdown()
