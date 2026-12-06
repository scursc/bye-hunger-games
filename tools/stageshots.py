# stageshots.py <out.png> <arena> <lines.txt|-> [fracs] : plays chosen template lines (one per line in the file, or every directed
# line of the arena with "-") by injecting them into a real game, and films the camera at each typed fraction (and once the line is over),
# as one contact sheet: a row per line. fracs default ".15,.5,.85,1.3" (1.3 = 0.3 s of game time after the line lands... roughly).
import asyncio, pathlib, sys, io
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
ROOT = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
INJ = """(tpl) => { const P = __bhg.P, G = P.G, names = [...P.figs.values()].filter(f => !f.dead && !f.gone).map(f => f.id).sort(() => Math.random() - .5);
  const i = tpl.indexOf('|'), text0 = i < 0 ? tpl : tpl.slice(0, i), spec = i < 0 ? '' : tpl.slice(i + 1);
  const slots = [...new Set((text0.match(/\\[[A-D]/g) || []).map(m => m[1]))].sort(), map = {}; slots.forEach((k, j) => map[k] = names[j]);
  const PR = {he:'he', him:'him', his:'his', himself:'himself', He:'He', His:'His'};
  const fill = t => t.replace(/\\[([A-D])(?::(\\w+))?\\]/g, (m, k, f) => f ? PR[f] : map[k]).replace(/\\{corn\\}/g, P.S.corn || 'the Cornucopia');
  let vict = [], by = [], cause = null; const m = spec.match(/^([A-D]+)(?:<([A-D]+))?(?:=(.+))?$/);
  if (m) { vict = m[1].split('').map(k => map[k]); by = m[2] ? m[2].split('').map(k => map[k]) : []; cause = m[3] || null; }
  const e = {text:fill(text0), src:text0, who:slots.map(k => map[k]), vict, by, cause}; G.inject.push(e); P.beat = null; return e.text; }"""
async def main():
    out, arena, src = sys.argv[1], sys.argv[2], sys.argv[3]
    fracs = [float(v) for v in (sys.argv[4] if len(sys.argv) > 4 else ".15,.5,.85,1.3").split(",")]
    async with async_playwright() as pw:
        b = await pw.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]); pg = await b.new_page(viewport={"width": 1600, "height": 900})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"{ROOT}?auto&raw&arena={arena}&seed=11&speed=1", wait_until="domcontentloaded"); await pg.wait_for_function("window.__bhg && __bhg.P", timeout=30000)
        lines = await pg.evaluate(f"STAGE.keys({arena!r})") if src == "-" else [l.rstrip("\n") for l in open(src, encoding="utf-8") if l.strip()]
        await pg.wait_for_function("__bhg.P.beat && __bhg.P.beat.type === 'event'", timeout=60000)
        rows = []
        for tpl in lines:
            tpl0 = tpl.split("|")[0]
            if await pg.evaluate("__bhg.P.done"): break
            # wait for an event beat to take over (not a card), then put ours next
            await pg.wait_for_function("__bhg.P.beat && __bhg.P.beat.type === 'event'", timeout=60000)
            pre = tpl.split(" ")[0] if tpl.startswith("#") else ""; tpl = tpl[len(pre):].lstrip(); tpl0 = tpl.split("|")[0]
            await pg.evaluate("(p => { const L = __bhg.P.light; L.ev = p === '#ev0' ? 0 : p === '#ev1' ? 1 : -1; L.feast = p === '#feast'; if (L.ev >= 0) __bhg.P.phaseT = __bhg.P.t - 30; })", pre)   # mid-event, as a real event line plays (the T. rex parked, ash falling)
            text = await pg.evaluate(INJ, tpl); shots = []
            for f in fracs:
                cond = (f"(b => b && b.e && b.e.src === {tpl0!r} && b.L.applied && b.t - b.tApply >= {f - 1:.2f})(__bhg.P.beat)" if f > 1 else
                        f"(b => b && b.e && b.e.src === {tpl0!r} && b.move !== Infinity && (b.L.applied || b.L.n / b.e.text.length >= {f}))(__bhg.P.beat)")
                try: await pg.wait_for_function(cond, timeout=30000, polling=30)
                except Exception: shots.append(None); continue
                await pg.evaluate("__bhg.P.paused = true"); await pg.wait_for_timeout(120)
                shots.append(Image.open(io.BytesIO(await pg.screenshot(clip={"x": 945, "y": 50, "width": 630, "height": 420}))).resize((420, 280)))
                await pg.evaluate("__bhg.P.paused = false")
            rows.append((text, shots)); print(len(rows), text[:90])
        W, H = 420, 280
        sheet = Image.new("RGB", (W * len(fracs), (H + 22) * len(rows)), (14, 12, 10)); d = ImageDraw.Draw(sheet)
        for r, (text, shots) in enumerate(rows):
            d.text((6, r * (H + 22) + 4), text[:160], fill=(255, 200, 110))
            for c, im in enumerate(shots):
                if im: sheet.paste(im, (c * W, r * (H + 22) + 22))
        sheet.save(out); print("errors:", errs or "none"); await b.close()
if __name__ == "__main__": asyncio.run(main())
