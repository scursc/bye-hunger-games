"""Run with python tests/gravity.py (Playwright with Chromium installed)."""
from pathlib import Path

from playwright.sync_api import sync_playwright


URL = (Path(__file__).resolve().parents[1] / "index.html").as_uri()
# (arena, x, starting feet Y, expected landing Y, Feast active)
LANDINGS = [
    ("tiny", 2373, 70, 104, False), ("tiny", 4920, 230, 296, False),
    ("tiny", 3210, 180, 236, True), ("tiny", 5160, 334, 372, False), ("tiny", 2400, 160, 214, False),
    ("tiny", 2750, 214, 334, False), ("tiny", 4860, 230, 296, False),
    ("tiny", 3390, 150, 172, True), ("tiny", 3390, 172, 334, False),
    ("tiny", 5800, 334, 404, False), ("lava", 1490, 60, 108, False),
    ("lava", 1370, 108, 340, False), ("chat", 680, 172, 355, False),
    ("dino", 1870, 170, 246, False), ("haunted", 710, 236, 344, False),
    ("pirates", 700, 50, 101, False), ("pirates", 750, 101, 287, False),
    ("finals", 1820, 100, 212, False), ("thanksgiving", 840, 200, 344, False),
    ("warehouse", 900, 110, 196, False), ("dmv", 250, 190, 344, False),
]


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("https://fonts.googleapis.com/**", lambda route: route.abort())
        page.add_init_script("""window.requestAnimationFrame = fn => { window.frameUnderTest = fn; };""")
        arena_loaded = None
        for arena, x, start, landing, feast in LANDINGS:
            if arena != arena_loaded:
                page.goto(f"{URL}?raw&auto&seed=11&arena={arena}", wait_until="domcontentloaded")
                page.wait_for_function("!!(window.__bhg?.P && window.frameUnderTest)", polling=20)
                arena_loaded = arena
            heights = page.evaluate("""([x, start, feast]) => {
                const P = __bhg.P, f = [...P.figs.values()][0];
                P.beat = {type:"boot", t:-100, L:{n:0}};
                P.light.feast = feast;
                Object.assign(f, {x, y:start, gy:start, mv:null, fallSpeed:0, busy:Infinity});
                window.clockMs ??= performance.now();
                const heights = [];
                for (let i = 0; i < 12; i++) {
                    window.frameUnderTest(window.clockMs += 80);
                    heights.push(f.y);
                }
                return heights;
            }""", [x, start, feast])
            assert start < heights[0] < landing, (arena, x, heights)
            assert heights == sorted(heights) and heights[-2:] == [landing, landing], (arena, x, heights)
        page.goto(f"{URL}?raw&auto&seed=11&arena=tiny", wait_until="domcontentloaded")
        page.wait_for_function("!!(window.__bhg?.P && window.frameUnderTest)", polling=20)
        flight = page.evaluate("""() => {
            const P = __bhg.P, f = [...P.figs.values()][0];
            P.beat = {type:"boot", t:-100, L:{n:0}};
            Object.assign(f, {x:2300, y:218, gy:218, zone:"corn", busy:Infinity,
                mv:{freeFlight:true, hop:true, x0:2300, x1:2500, y0:218, y1:218,
                    t0:P.t, dur:1, legs:[], tx:2500, ty:218, tz:"corn"}});
            let ms = performance.now();
            for (let i = 0; i < 40; i++) window.frameUnderTest(ms += 40);
            return [f.y, f.zone, f.mv];
        }""")
        assert flight == [214, "spice", None], flight
        assert not errors, errors
        print(f"{len(LANDINGS)} landings across 10 arenas and a flying tribute caught by a shelf passed")


if __name__ == "__main__":
    main()

