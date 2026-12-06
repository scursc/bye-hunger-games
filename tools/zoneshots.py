# zoneshots.py <arena> <out_prefix> [ev] : one play-camera shot per zone, people hidden, so what's actually painted can be checked
# against what the lines say is there. Writes <out_prefix>_1.png, _2.png ... (4 zones a sheet, full size). ev = 0/1 runs that Gamemaker event.
import asyncio, io, sys, pathlib
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
APP = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
async def main(arena, out, ev):
    async with async_playwright() as pw:
        b = await pw.chromium.launch(args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"]); pg = await b.new_page(viewport={"width": 1600, "height": 900}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"{APP}?auto&raw&arena={arena}&seed=7&speed=1", wait_until="domcontentloaded")
        await pg.wait_for_function("window.__bhg && __bhg.P && __bhg.P.V", timeout=60000)
        await pg.wait_for_timeout(1500)
        if not await pg.evaluate("__bhg.opts.big"): await pg.keyboard.press("m")
        await pg.keyboard.press("Space"); await pg.wait_for_timeout(400)
        zones = await pg.evaluate("__bhg.P.V.zones.map(z => [z.id, z.name, (z.x0 + z.x1) / 2, z.y])")
        await pg.evaluate("() => { for (const f of __bhg.P.figs.values()) f.gone = true; }")
        if ev in ("0", "1"): await pg.evaluate(f"() => {{ const L = __bhg.P.light; L.ev = {ev}; L.et = 4; }}")
        ims = []
        for zid, name, x, y in zones:
            # z 1.5 = a typical scene framing; y keeps the floor in the lower part of the shot like play does
            await pg.evaluate(f"(() => {{ const P = __bhg.P; P.pan = null; P.camT = {{x:{x}, y:{y - 90}, z:1.5}}; P.cam = {{...P.camT}}; P.zone = P.V.zones.find(z => z.id === {zid!r}); }})()")
            await pg.wait_for_timeout(300)
            im = Image.open(io.BytesIO(await pg.screenshot())).crop((556, 46, 1590, 690)).resize((775, 483)); d = ImageDraw.Draw(im)
            d.rectangle((0, 0, 300, 16), fill="#000"); d.text((4, 2), f"{zid}  {name}", fill="#fff"); ims.append(im)
        for k in range(0, len(ims), 4):
            part = ims[k:k + 4]; sh = Image.new("RGB", (775 * 2, 483 * ((len(part) + 1) // 2)))
            for i, im in enumerate(part): sh.paste(im, ((i % 2) * 775, (i // 2) * 483))
            sh.save(f"{out}_{k // 4 + 1}.png")
        print(len(ims), "zones; errors", errs or "none"); await b.close()
asyncio.run(main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else ""))
