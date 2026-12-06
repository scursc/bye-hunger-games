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
  w:4400, name:"WAREHOUSE STORE",
  zones:[
    {id:"corn", name:"ENTRANCE PALLET", x0:170, x1:400, y:344},
    {id:"samples", name:"SAMPLES", x0:500, x1:690, y:344},
    {id:"aisle", name:"AISLE 12", x0:826, x1:1000, y:196},
    {id:"forklift", name:"FORKLIFT LANE", x0:1110, x1:1310, y:344},
    {id:"chicken", name:"ROTISSERIE", x0:1420, x1:1590, y:344},
    {id:"checkout", name:"CHECKOUT", x0:1720, x1:1980, y:344},
    {id:"tires", name:"TIRE CENTER", x0:2150, x1:2360, y:344},
    {id:"tvwall", name:"TV WALL", x0:2470, x1:2730, y:344},
    {id:"towels", name:"PAPER TOWELS", x0:2850, x1:3010, y:154},
    {id:"hottub", name:"HOT TUB", x0:3130, x1:3310, y:264},
    {id:"bakery", name:"BAKERY", x0:3510, x1:3730, y:344},
    {id:"foodcourt", name:"FOOD COURT", x0:3860, x1:4060, y:344},
    {id:"exit", name:"RECEIPT CHECK", x0:4110, x1:4240, y:344}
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
    forklift(x, 1240, 1, false, .18);   // lifted so it reads over the racks behind it
    rg(x, 1400, 150, 200, 186, 8, .36, .28); box(x, .7, 1412, 164, 1588, 300); box(x, .26, 1400, 300, 1600, 336); for (let k = 0; k < 4; k++) circ(x, 1430 + k * 46, 318, 5, .5);
    for (const cx of [1720, 1880]) { rg(x, cx, 270, 120, 74, 4, .44, .34); box(x, .14, cx, 262, cx + 120, 270); for (let k = 0; k < 6; k++) box(x, .3, cx + k * 20, 263, cx + k * 20 + 2.5, 269);
      box(x, .36, cx + 100, 230, cx + 104, 262); box(x, .62, cx + 92, 218, cx + 118, 236); ln(x, cx + 10, 270, cx + 10, 150, 3.5, .38); box(x, .78, cx - 4, 136, cx + 24, 154); }
    const cart = cx => { x.strokeStyle = gy(.5); x.lineWidth = 3; x.strokeRect(cx, 270, 120, 56); x.beginPath(); for (let k = 1; k < 6; k++) { x.moveTo(cx + k * 20, 270); x.lineTo(cx + k * 20, 326); } x.moveTo(cx, 298); x.lineTo(cx + 120, 298); x.moveTo(cx + 120, 270); x.lineTo(cx + 138, 252); x.stroke(); circ(x, cx + 12, 336, 7, .3); circ(x, cx + 108, 336, 7, .3); };
    cart(410); cart(1620);
    // tire center: dark service bay, tire stacks, one tire standing on display
    box(x, .1, 2140, 130, 2390, 344); for (let y = 140; y < 340; y += 16) box(x, .16, 2140, y, 2390, y + 3);
    for (let s = 0; s < 3; s++) for (let i = 0; i < 5 + s; i++) { const sx = 2152 + s * 74, sy = 344 - (i + 1) * 24; rr(x, sx, sy, 66, 22, 9, .5); box(x, .28, sx + 6, sy + 10, sx + 60, sy + 12); }
    circ(x, 2338, 300, 44, .5); ln(x, 2200, 40, 2200, 90, 2, .34); ln(x, 2330, 40, 2330, 90, 2, .34); rr(x, 2180, 90, 170, 30, 4, .56); circ(x, 2338, 300, 28, .14); circ(x, 2338, 300, 18, .54); circ(x, 2338, 300, 6, .24);
    // TV wall on a long display table (the screens are painted in live)
    box(x, .1, 2448, 66, 2752, 290); rg(x, 2440, 296, 320, 48, 3, .44, .34); box(x, .56, 2436, 290, 2764, 298);
    // pallet tower of paper towels; people stand on top
    box(x, .34, 2830, 330, 3030, 344); for (let k = 0; k < 6; k++) box(x, .48, 2834 + k * 33, 330, 2856 + k * 33, 334);
    for (let lv = 0; lv < 4; lv++) for (let b = 0; b < 2; b++) { const bx = 2834 + b * 98, by = 330 - (lv + 1) * 44;
      rr(x, bx, by + 2, 94, 42, 5, .52); for (let r = 1; r < 5; r++) box(x, .36, bx + r * 19, by + 4, bx + r * 19 + 2.5, by + 42); box(x, .38, bx, by + 16, bx + 94, by + 26); }
    // hot tub display with a patio umbrella and chair
    rg(x, 3120, 272, 200, 72, 6, .46, .34); box(x, .6, 3112, 262, 3328, 272); for (let k = 0; k < 5; k++) box(x, .3, 3134 + k * 38, 282, 3138 + k * 38, 336);
    box(x, .42, 3328, 316, 3362, 344); box(x, .42, 3328, 294, 3346, 316);
    ln(x, 3420, 344, 3420, 150, 4, .42); poly(x, [[3340, 176], [3420, 122], [3500, 176]], .46); for (let k = 0; k < 4; k++) ln(x, 3340 + k * 40, 176, 3420, 124, 2, .3);
    rr(x, 3440, 292, 50, 12, 3, .48); ln(x, 3446, 304, 3446, 344, 3.5, .44); ln(x, 3486, 304, 3486, 344, 3.5, .44); ln(x, 3488, 296, 3496, 250, 4, .44);
    // bakery: bread racks, lit sheet-cake case, hanging sign
    for (const ux of [3510, 3726]) box(x, .38, ux, 120, ux + 6, 236); for (const sy of [160, 206]) box(x, .44, 3510, sy, 3732, sy + 5);
    for (const sy of [160, 206]) for (let k = 0; k < 8; k++) ell(x, 3534 + k * 27, sy - 10, 11, 9, .5);
    rg(x, 3500, 290, 240, 54, 4, .42, .34); box(x, .72, 3506, 236, 3734, 290); box(x, .5, 3500, 230, 3740, 237);
    for (let k = 0; k < 4; k++) { rr(x, 3516 + k * 56, 262, 46, 26, 3, .42); box(x, .56, 3516 + k * 56, 260, 3562 + k * 56, 265); }
    ln(x, 3580, 40, 3580, 76, 2, .34); ln(x, 3660, 40, 3660, 76, 2, .34); rr(x, 3560, 76, 120, 30, 4, .56);
    // food court: backlit hot dog sign, tables under umbrellas
    for (const px of [3900, 4040]) box(x, .38, px, 140, px + 6, 168); rr(x, 3870, 62, 210, 80, 8, .72);
    ell(x, 3975, 108, 78, 20, .42); ell(x, 3975, 100, 88, 10, .56); x.strokeStyle = gy(.3); x.lineWidth = 3; x.beginPath(); for (let k = 0; k <= 10; k++) x.lineTo(3905 + k * 14, 98 + (k % 2) * 5); x.stroke();
    for (const tx of [3890, 4030]) { box(x, .5, tx - 34, 292, tx + 34, 298); ln(x, tx, 298, tx, 344, 4, .42); ln(x, tx, 292, tx, 196, 3, .42); poly(x, [[tx - 62, 218], [tx, 186], [tx + 62, 218]], .44); }
    // exit: receipt checker podium, daylight doors, lit exit sign
    rg(x, 4160, 272, 40, 72, 3, .46, .36); box(x, .58, 4154, 266, 4206, 274); box(x, .62, 4168, 256, 4186, 266);
    box(x, .04, 4248, 118, 4400, 344); vgrad(x, 4256, 128, 4392, 340, night ? .08 : .74, night ? .05 : .6); box(x, .06, 4321, 128, 4327, 340); box(x, .8, 4290, 94, 4358, 110);
    vgrad(x, 0, 344, W, H, .28, .16); for (let lx = 0; lx < W; lx += 70) box(x, .56, lx, 372, lx + 38, 376);
    grain(x, W, .03);
  },
  live(x, t, L, v){
    const W = this.w, et = L.et || 0, closing = L.ev === 1;
    for (let k = 0, lx = 60; lx < W; lx += 220, k++) { const off = closing && hash(k * 3.7) < et / 28, flick = k === 4 && Math.sin(t * 19) > .6;
      box(x, off || flick ? .2 : .95, lx, 40, lx + 120, 45); if (!off) { const g = x.createLinearGradient(0, 45, 0, 200); g.addColorStop(0, "rgba(255,255,255,.1)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(lx - 40, 45, 200, 155); } }
    for (let k = 0; k < 4; k++) { const an = t * 1.2 + k * Math.PI / 2; ell(x, 1500 + Math.cos(an) * 46, 232 + Math.sin(an) * 26, 22, 14, .34); }
    for (let k = 0; k < 4; k++) box(x, .3, 1412, 190 + k * 30, 1588, 192 + k * 30);
    steam(x, 584, 262, 50, t, 2, 14);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const k = r * 3 + c, sx = 2460 + c * 96, sy = 76 + r * 70; const h = hash(k + Math.floor(t * 1.5 + k * .37));
      box(x, .44, sx - 3, sy - 3, sx + 87, sy + 63); box(x, .14 + .06 * h, sx, sy, sx + 84, sy + 60); box(x, .36 + .1 * h, sx, sy + 44, sx + 84, sy + 60); circ(x, sx + 24 + 36 * hash(k * 3), sy + 18, 8, .72 + .2 * h); }
    if ((t % 1.2) < .6) { circ(x, 1240, 192, 6, .9); glow(x, 1240, 192, 30, .16); }
    if (L.ev === 0) {   // the runaway forklift drives to whatever scene is on camera and back and forth across it, so lines that name it show it
      const tgt = v.x0 + v.vw / 2 + Math.sin(et * .6) * v.vw * .32, f = this.fk || (this.fk = {x:tgt, t, d:1}), dt = Math.min(.1, Math.max(0, t - f.t)), mv = Math.max(-520 * dt, Math.min(520 * dt, tgt - f.x));
      f.t = t; f.x += mv; if (Math.abs(mv) > .5) f.d = mv > 0 ? 1 : -1; forklift(x, f.x, f.d, (t % .5) < .25, .1); }
    if (closing) { shade(x, W, Math.min(.45, et / 40)); const sh = Math.min(1, et / 26) * 222; for (const dx of [0, 4248]) { box(x, .36, dx, 118, dx + 152, 118 + sh); for (let y = 126; y < 118 + sh; y += 10) box(x, .2, dx, y, dx + 152, y + 2.5); }
      if ((t % 1) < .5) { circ(x, 162, 110, 7, .95); glow(x, 162, 110, 60, .25); } }
  }
});
})();
