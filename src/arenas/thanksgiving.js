// Thanksgiving dinner: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
/* ---------- Thanksgiving dinner ---------- */
const RELS = [[690, .28, "short"], [790, .32, "long"], [1050, .28, "short"], [1150, .3, "long"]];
const EXTRA = [[1716, 1], [1776, -1], [1830, 1], [596, 1], [388, -1], [1236, -1], [1662, 1], [1808, -1]];
SCENE.add("thanksgiving", {
  w:1900, name:"DINING ROOM",
  zones:[
    {id:"kids", name:"KIDS' TABLE", x0:120, x1:340, y:344},
    {id:"cabinet", name:"CHINA CABINET", x0:410, x1:560, y:344},
    {id:"corn", name:"THE TURKEY", x0:740, x1:1060, y:344},
    {id:"couch", name:"THE COUCH", x0:1260, x1:1410, y:344},
    {id:"tv", name:"THE TV", x0:1450, x1:1600, y:344},
    {id:"kitchen", name:"KITCHEN", x0:1690, x1:1850, y:344}
  ],
  paint(x, L){
    const a = L.amb, W = this.w;
    for (let sx = 0; sx < W; sx += 28) box(x, (sx / 28) % 2 ? .12 + .04 * a : .19 + .05 * a, sx, 0, sx + 28, 250);
    box(x, .04, 0, 0, W, 20); box(x, .4 + .06 * a, 0, 20, W, 26);
    box(x, .2 + .05 * a, 0, 250, W, 340); x.strokeStyle = gy(.34 + .06 * a); x.lineWidth = 4; for (let px = 14; px < W; px += 110) x.strokeRect(px, 262, 90, 64);
    box(x, .44 + .06 * a, 0, 246, W, 252);
    vgrad(x, 0, 340, W, H, .28 + .05 * a, .16); for (let fy = 350; fy < H; fy += 12) box(x, .12, 0, fy, W, fy + 2);
    box(x, .32, 600, 346, 1220, 380); box(x, .46, 606, 350, 1214, 353);
    windowPane(x, 170, 80, 130, 130, L);
    for (const [fx, fy, fw, fh] of [[360, 70, 40, 52], [1290, 60, 60, 44], [1370, 80, 36, 46], [1210, 66, 48, 60]]) { box(x, .44, fx, fy, fx + fw, fy + fh); box(x, .14, fx + 4, fy + 4, fx + fw - 4, fy + fh - 4); circ(x, fx + fw / 2, fy + fh * .45, Math.min(fw, fh) * .18, .36); }
    // kids' table
    box(x, .46 + .08 * a, 110, 288, 360, 296); for (const lx of [124, 340]) box(x, .3, lx, 296, lx + 8, 344);
    for (const cx of [150, 250, 330]) { box(x, .36, cx - 12, 304, cx + 12, 310); box(x, .32, cx - 12, 274, cx - 8, 344); }
    for (let k = 0; k < 4; k++) box(x, .5 + hash(k) * .14, 150 + k * 44, 278, 158 + k * 44, 288);
    // china cabinet
    rg(x, 410, 100, 160, 244, 4, .34 + .06 * a, .26 + .04 * a); box(x, .08, 422, 114, 558, 250);
    for (let k = 0; k < 3; k++) { box(x, .36, 422, 150 + k * 44, 558, 154 + k * 44); for (let p = 0; p < 4; p++) ell(x, 440 + p * 34, 140 + k * 44, 13, 11, .56); }
    box(x, .44, 418, 260, 562, 268);
    // relatives behind the table (their heads move in live)
    for (const [rx, l] of RELS) rr(x, rx - 26, 172, 52, 70, [22, 22, 4, 4], l);
    for (const rx of [690, 790, 1050, 1150]) rr(x, rx - 30, 150, 60, 30, [14, 14, 2, 2], .18);
    // the big table: cloth, the turkey (the Cornucopia), dishes, candlesticks
    rg(x, 620, 240, 600, 16, 4, .5 + .1 * a, .44 + .08 * a);
    x.fillStyle = gy(.4 + .08 * a); x.beginPath(); x.moveTo(616, 252); for (let k = 0; k <= 12; k++) x.lineTo(616 + k * 50.6, 300 + (k % 2) * 6); x.lineTo(1224, 252); x.fill();
    for (const lx of [640, 1190]) box(x, .28, lx, 300, lx + 12, 344);
    ell(x, 912, 238, 88, 9, .62); ell(x, 912, 214, 58, 30, .56); ell(x, 898, 200, 30, 12, .64);
    for (const s of [-1, 1]) { ell(x, 912 + s * 54, 224, 16, 10, .5, s * .5); circ(x, 912 + s * 68, 216, 5, .66); }
    for (const [dx, dw, l] of [[680, 30, .5], [760, 24, .56], [1040, 30, .5], [1150, 26, .46]]) { ell(x, dx, 236, dw, 8, l); ell(x, dx, 230, dw * .8, 8, l - .12); }
    rr(x, 1080, 226, 50, 12, 4, .52); for (let k = 0; k < 4; k++) ln(x, 1086 + k * 12, 228, 1092 + k * 12, 236, 2.5, .36);
    for (const cx of [820, 1000]) box(x, .56, cx - 3, 196, cx + 3, 240);
    // the dog under the table, accepting bribes
    ell(x, 1100, 330, 34, 14, .38); circ(x, 1070, 318, 11, .38); poly(x, [[1062, 312], [1066, 300], [1072, 312]], .38); box(x, .38, 1080, 336, 1086, 344); box(x, .38, 1114, 336, 1120, 344);
    // couch, TV, kitchen doorway
    piece(x, 1250, 268, 1420, 344, 14, .38 + .06 * a);
    box(x, .28, 1462, 262, 1600, 344); box(x, .04, 1448, 140, 1612, 252);
    box(x, .06, 1672, 62, 1868, 344); vgrad(x, 1680, 70, 1860, 344, .36 + .1 * a, .28 + .08 * a);
    box(x, .36, 1690, 250, 1850, 344); box(x, .52, 1690, 246, 1850, 252); for (const kx of [1730, 1810]) circ(x, kx, 290, 10, .16);
    rr(x, 1706, 220, 40, 26, 4, .3); rr(x, 1780, 214, 50, 32, 4, .34); ln(x, 1700, 230, 1690, 226, 3, .3);
    for (let k = 0; k < 3; k++) { ln(x, 1720 + k * 40, 70, 1720 + k * 40, 100, 2.5, .3); circ(x, 1720 + k * 40, 112, 12, .2); }
    grain(x, W, .03);
  },
  live(x, t, L){
    const W = this.w, et = L.et || 0;
    ln(x, 900, 20, 900, 46, 2.5, .4); for (let k = 0; k < 5; k++) { const cx = 860 + k * 20; box(x, .5, cx - 2, 50, cx + 2, 58); flame(x, cx, 50, t, k); } glow(x, 900, 70, 200, .1);
    flame(x, 820, 196, t, 1); flame(x, 1000, 196, t, 2);
    for (const [rx, l, hair] of RELS) { const bob = Math.sin(t * 2.2 + rx) * 2.5; circ(x, rx, 152 + bob, 17, l); if (hair === "long") ell(x, rx - 6, 160 + bob, 8, 18, l); }
    steam(x, 900, 186, 60, t, 2, 20); steam(x, 1724, 216, 70, t, 2, 22);
    const wag = Math.sin(t * 9) * 8; ln(x, 1132, 324, 1146, 312 + wag, 3.5, .38);
    // the football game nobody is allowed to change
    for (let k = 0; k < 8; k++) { const sx = 1452 + ((k * 22 + t * 14) % 176) - 10; box(x, k % 2 ? .48 : .42, Math.max(1452, sx), 150, Math.min(1608, sx + 22), 248); }
    box(x, .26, 1452, 150, 1608, 162); for (let k = 0; k < 6; k++) circ(x, 1470 + ((k * 31 + t * (20 + k * 6)) % 130), 190 + (k % 3) * 18, 4.5, k < 3 ? .82 : .14);
    if (L.ev === 0) { const n = Math.min(EXTRA.length, Math.floor(et / 1.2) + 2);
      for (let i = 0; i < n; i++) { const [rx, d] = EXTRA[i]; x.fillStyle = gy(.3); person(x, {x:rx, y:344, h:84 + hash(i) * 14, dir:d, hair:i % 2 ? "long" : "short", pose:"stand"}, t); } }
    if (L.ev === 1) { // Grandma's baby photos
      box(x, .03, 694, 24, 1126, 30); box(x, .84, 700, 30, 1120, 170);
      const s = Math.floor(t / 2.5), cx = 820 + hash(s) * 180, k = .8 + hash(s * 3) * .5;
      circ(x, cx, 92, 30 * k, .2); ell(x, cx, 150, 34 * k, 22 * k, .2); x.fillStyle = gy(.32); person(x, {x:1236, y:344, h:84, dir:-1, hair:"long", pose:"cheer"}, t); }
  }
});
})();
