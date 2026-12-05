// Warehouse Store Saturday: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
/* ---------- Warehouse Store Saturday ---------- */
function forklift(x, fx, dir, beacon, l = 0){
  const s = dir; rr(x, fx - 50 * s - (s < 0 ? 110 : 0), 270, 110, 60, 6, .38 + l); rr(x, fx + 40 * s - (s < 0 ? 50 : 0), 280, 50, 56, 8, .32 + l);
  ln(x, fx - 40 * s, 270, fx - 40 * s, 200, 4.5, .46 + l); ln(x, fx + 50 * s, 280, fx + 50 * s, 200, 4.5, .46 + l); ln(x, fx - 46 * s, 198, fx + 56 * s, 198, 6, .46 + l);
  ln(x, fx - 64 * s, 190, fx - 64 * s, 336, 9, .42 + l); ln(x, fx - 104 * s, 330, fx - 64 * s, 330, 6, .54 + l);
  circ(x, fx - 30 * s, 334, 14, .14); circ(x, fx + 56 * s, 334, 14, .14); if (beacon) { circ(x, fx, 192, 7, .95); glow(x, fx, 192, 40, .2); }
}
SCENE.add("warehouse", {
  w:2100, name:"WAREHOUSE STORE",
  zones:[
    {id:"corn", name:"ENTRANCE PALLET", x0:170, x1:400, y:344},
    {id:"samples", name:"SAMPLES", x0:500, x1:690, y:344},
    {id:"aisle", name:"AISLE 12", x0:826, x1:1000, y:196},
    {id:"forklift", name:"FORKLIFT LANE", x0:1110, x1:1310, y:344},
    {id:"chicken", name:"ROTISSERIE", x0:1420, x1:1590, y:344},
    {id:"checkout", name:"CHECKOUT", x0:1720, x1:1980, y:344}
  ],
  paint(x, L){
    const a = L.amb, W = this.w, night = L.sky === "night";
    vgrad(x, 0, 0, W, 344, .08, .16 + .04 * a);
    x.strokeStyle = gy(.28); x.lineWidth = 2.5; x.beginPath(); for (let tx = 0; tx < W; tx += 60) { x.moveTo(tx, 8); x.lineTo(tx + 30, 34); x.lineTo(tx + 60, 8); } x.stroke();
    box(x, .3, 0, 6, W, 9); box(x, .3, 0, 33, W, 36);
    // entrance doors: daylight
    box(x, .04, 0, 118, 152, 344); vgrad(x, 8, 128, 144, 340, night ? .08 : .74, night ? .05 : .6); box(x, .06, 73, 128, 79, 340);
    // racking: uprights, beams, boxes. Aisle 12's middle shelf is empty: people stand there.
    for (let ux = 700; ux <= 1420; ux += 180) box(x, .36 + .06 * a, ux, 40, ux + 10, 344);
    for (const by of [100, 196, 290]) box(x, .44 + .08 * a, 700, by, 1430, by + 7);
    for (let bay = 0; bay < 4; bay++) for (const [top, bot] of [[44, 100], [120, 196], [214, 290], [300, 344]]) { let bx = 712 + bay * 180;
      for (let i = 0; bx < 700 + (bay + 1) * 180 - 12; i++) { const bw = 34 + hash(bay * 31 + top + i) * 40, bh = (bot - top) * (.6 + hash(bay * 7 + top * 3 + i) * .4);
        if (!(top === 120 && bx + bw > 816 && bx < 1010)) { box(x, .26 + hash(bay + top + i * 5) * .22, bx, bot - bh, Math.min(bx + bw - 3, 700 + (bay + 1) * 180 - 4), bot); box(x, .16, bx + bw * .4, bot - bh, bx + bw * .4 + 4, bot); }
        bx += bw; } }
    // the entrance pallet (the Cornucopia)
    box(x, .34, 190, 330, 390, 344); for (let k = 0; k < 5; k++) box(x, .46, 192 + k * 40, 330, 222 + k * 40, 334);
    rg(x, 196, 218, 188, 112, 6, .52, .4); for (let k = 0; k < 6; k++) ln(x, 206 + k * 30, 222, 236 + k * 30, 326, 2.5, .62); box(x, .28, 196, 250, 384, 256); box(x, .28, 196, 296, 384, 302);
    // sample station
    rg(x, 520, 290, 150, 54, 3, .44, .36); box(x, .56, 514, 284, 676, 292); rr(x, 560, 270, 60, 14, 3, .36); ell(x, 590, 268, 26, 4, .48);
    for (let k = 0; k < 4; k++) rr(x, 528 + k * 10, 276, 7, 8, 2, .64); ln(x, 652, 290, 652, 226, 3.5, .4); box(x, .58, 626, 214, 678, 232);
    // parked forklift; rotisserie case; checkout lanes; carts
    forklift(x, 1240, 1, false);
    rg(x, 1400, 150, 200, 186, 8, .36, .28); box(x, .7, 1412, 164, 1588, 300); box(x, .26, 1400, 300, 1600, 336); for (let k = 0; k < 4; k++) circ(x, 1430 + k * 46, 318, 5, .5);
    for (const cx of [1720, 1880]) { rg(x, cx, 270, 120, 74, 4, .44, .34); box(x, .14, cx, 262, cx + 120, 270); for (let k = 0; k < 6; k++) box(x, .3, cx + k * 20, 263, cx + k * 20 + 2.5, 269);
      box(x, .36, cx + 100, 230, cx + 104, 262); box(x, .62, cx + 92, 218, cx + 118, 236); ln(x, cx + 10, 270, cx + 10, 150, 3.5, .38); box(x, .78, cx - 4, 136, cx + 24, 154); }
    const cart = cx => { x.strokeStyle = gy(.5); x.lineWidth = 3; x.strokeRect(cx, 270, 120, 56); x.beginPath(); for (let k = 1; k < 6; k++) { x.moveTo(cx + k * 20, 270); x.lineTo(cx + k * 20, 326); } x.moveTo(cx, 298); x.lineTo(cx + 120, 298); x.moveTo(cx + 120, 270); x.lineTo(cx + 138, 252); x.stroke(); circ(x, cx + 12, 336, 7, .3); circ(x, cx + 108, 336, 7, .3); };
    cart(410); cart(1620);
    vgrad(x, 0, 344, W, H, .28, .16); for (let lx = 0; lx < W; lx += 70) box(x, .56, lx, 372, lx + 38, 376);
    grain(x, W, .03);
  },
  live(x, t, L){
    const W = this.w, et = L.et || 0, closing = L.ev === 1;
    for (let k = 0, lx = 60; lx < W; lx += 220, k++) { const off = closing && hash(k * 3.7) < et / 28, flick = k === 4 && Math.sin(t * 19) > .6;
      box(x, off || flick ? .2 : .95, lx, 40, lx + 120, 45); if (!off) { const g = x.createLinearGradient(0, 45, 0, 200); g.addColorStop(0, "rgba(255,255,255,.1)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(lx - 40, 45, 200, 155); } }
    for (let k = 0; k < 4; k++) { const an = t * 1.2 + k * Math.PI / 2; ell(x, 1500 + Math.cos(an) * 46, 232 + Math.sin(an) * 26, 22, 14, .34); }
    for (let k = 0; k < 4; k++) box(x, .3, 1412, 190 + k * 30, 1588, 192 + k * 30);
    steam(x, 584, 262, 50, t, 2, 14);
    if ((t % 1.2) < .6) { circ(x, 1240, 192, 6, .9); glow(x, 1240, 192, 30, .16); }
    if (L.ev === 0) { const fx = 1050 + Math.sin(et * .5) * 860, dir = Math.cos(et * .5) >= 0 ? 1 : -1; forklift(x, fx, dir, (t % .5) < .25, .1); }
    if (closing) { shade(x, W, Math.min(.45, et / 40)); const sh = Math.min(1, et / 26) * 222; box(x, .36, 0, 118, 152, 118 + sh); for (let y = 126; y < 118 + sh; y += 10) box(x, .2, 0, y, 152, y + 2.5);
      if ((t % 1) < .5) { circ(x, 162, 110, 7, .95); glow(x, 162, 110, 60, .25); } }
  }
});
})();
