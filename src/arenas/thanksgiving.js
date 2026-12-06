// Thanksgiving dinner: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
/* ---------- Thanksgiving dinner ---------- */
const RELS = [[690, .58, "short"], [790, .62, "long"], [1050, .58, "short"], [1150, .6, "long"]];   // bright enough to read against the wall
const EXTRA = [[1716, 1], [1776, -1], [1830, 1], [596, 1], [388, -1], [1236, -1], [1662, 1], [1808, -1], [1950, 1], [2214, -1], [2244, -1], [2730, -1], [3250, 1], [3730, -1]];
SCENE.add("thanksgiving", {
  w:4400, name:"DINING ROOM",
  zones:[
    {id:"kids", name:"KIDS' TABLE", x0:120, x1:340, y:344},
    {id:"cabinet", name:"CHINA CABINET", x0:410, x1:560, y:344},
    {id:"corn", name:"THE TURKEY", x0:740, x1:1060, y:344},
    {id:"couch", name:"THE COUCH", x0:1260, x1:1410, y:344},
    {id:"tv", name:"THE TV", x0:1450, x1:1600, y:344},
    {id:"kitchen", name:"KITCHEN", x0:1690, x1:1850, y:344},
    {id:"coats", name:"COAT PILE", x0:1980, x1:2180, y:344},
    {id:"stairs", name:"STAIRCASE", x0:2300, x1:2470, y:344},
    {id:"recliner", name:"RECLINER", x0:2640, x1:2800, y:344},
    {id:"fireplace", name:"FIREPLACE", x0:2890, x1:3070, y:344},
    {id:"pies", name:"PIE TABLE", x0:3170, x1:3370, y:344},
    {id:"fryer", name:"TURKEY FRYER", x0:3640, x1:3820, y:344},
    {id:"garage", name:"THE GARAGE", x0:4040, x1:4260, y:344}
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
    // ---- past the kitchen doorway: front hall, stairs, living room, pies, the deck, the garage ----
    const post = (px) => { box(x, .3 + .04 * a, px, 20, px + 34, 344); box(x, .44, px - 4, 20, px + 38, 30); };
    post(1890); post(2560); post(3420);
    // front hall: hooks with coats, the bench buried in coats, boots, the front door with its lit fanlight
    for (let k = 0; k < 5; k++) { const hx = 2000 + k * 40; circ(x, hx, 112, 4, .5); rr(x, hx - 16, 116, 32, 80 + hash(k) * 30, [10, 10, 4, 4], .36 + hash(k * 3) * .14); }
    box(x, .46, 1980, 290, 2180, 298); for (const lx of [1990, 2164]) box(x, .36, lx, 298, lx + 10, 344);
    for (let k = 0; k < 14; k++) ell(x, 2004 + hash(k * 7) * 160, 272 - hash(k * 2) * 40 + k * 1.5, 30 + hash(k) * 16, 16 + hash(k * 5) * 8, .42 + hash(k * 11) * .2, hash(k) - .5);
    for (const [sx, l] of [[2040, .5], [2120, .44]]) ln(x, sx, 280, sx + 10, 336, 12, l);
    ell(x, 2060, 236, 20, 8, .56); ell(x, 2140, 244, 16, 10, .44); ln(x, 2020, 280, 1996, 330, 7, .5);
    for (let k = 0; k < 4; k++) rr(x, 2200 + k * 18, 326, 14, 18, [5, 5, 2, 2], .4);
    box(x, .3, 2280, 60, 2380, 344); box(x, .42, 2286, 104, 2374, 344); ell(x, 2330, 92, 40, 26, .76); box(x, .3, 2280, 92, 2380, 104);
    for (const [py, ph] of [[124, 80], [222, 100]]) { box(x, .34, 2298, py, 2324, py + ph); box(x, .34, 2336, py, 2362, py + ph); }
    circ(x, 2366, 236, 5, .62); glow(x, 2330, 92, 70, .12);
    // staircase climbing to the right: steps, the banister, a newel post, photos going up the wall
    const st = (k) => [2400 + k * 26, 344 - k * 28];
    x.fillStyle = gy(.16); x.beginPath(); x.moveTo(2400, 344); for (let k = 0; k <= 8; k++) { const [sx, sy] = st(k); x.lineTo(sx, sy); x.lineTo(sx + 26, sy); } x.lineTo(2634, 344); x.fill();
    for (let k = 1; k <= 8; k++) { const [sx, sy] = st(k); box(x, .48, sx - 4, sy, sx + 26, sy + 5); box(x, .34, sx - 2, sy + 5, sx + 2, sy + 28); }
    ln(x, 2396, 262, 2600, 34, 6, .52); for (let k = 0; k < 8; k++) { const [sx, sy] = st(k + 1); ln(x, sx + 10, sy, sx + 10, sy - 82, 3, .4); }
    box(x, .5, 2388, 258, 2404, 344); circ(x, 2396, 254, 9, .56);
    for (let k = 0; k < 3; k++) { const fx = 2300 + k * 60, fy = 150 - k * 34; box(x, .44, fx, fy, fx + 40, fy + 48); box(x, .14, fx + 4, fy + 4, fx + 36, fy + 44); circ(x, fx + 20, fy + 20, 7, .36); }
    // living room: Grandpa's recliner kicked back, a floor lamp, the fireplace with pumpkins on the mantel
    poly(x, [[2648, 186], [2690, 180], [2716, 300], [2672, 306]], .4 + .06 * a); rr(x, 2670, 278, 110, 40, 8, .44 + .06 * a);
    rr(x, 2700, 262, 70, 22, 8, .5); box(x, .34, 2680, 318, 2690, 344); box(x, .34, 2756, 318, 2766, 344); rr(x, 2778, 286, 48, 14, 5, .42); ln(x, 2780, 300, 2766, 318, 5, .34);
    rr(x, 2720, 240, 42, 28, 3, .56); for (let k = 0; k < 3; k++) box(x, .4, 2726, 246 + k * 7, 2756, 248 + k * 7);
    ln(x, 2850, 140, 2850, 340, 5, .44); ell(x, 2850, 342, 22, 5, .44); poly(x, [[2826, 140], [2874, 140], [2864, 104], [2836, 104]], .78); glow(x, 2850, 130, 110, .16);
    box(x, .36 + .05 * a, 2900, 170, 3060, 344); for (let by = 186; by < 344; by += 16) for (let bx = 2900 + ((by / 16) % 2) * 14; bx < 3060; bx += 28) box(x, .28, bx, by, bx + 2, by + 16);
    for (let by = 186; by < 344; by += 16) box(x, .28, 2900, by, 3060, by + 2);
    box(x, .05, 2930, 232, 3030, 344); rr(x, 2890, 164, 180, 14, 3, .5);
    ln(x, 2950, 330, 3010, 318, 12, .38); ln(x, 2950, 318, 3010, 332, 12, .34);
    for (const [px, r] of [[2914, 14], [2944, 10], [3040, 12]]) { ell(x, px, 164 - r * .8, r * 1.2, r * .85, .54); box(x, .36, px - 2, 164 - r * 1.9, px + 2, 164 - r * 1.5); }
    box(x, .44, 2930, 60, 3030, 140); box(x, .16, 2938, 68, 3022, 132); poly(x, [[2946, 124], [2980, 84], [3014, 124]], .3);
    // a paper-leaf garland and the dessert table: pies, a cake stand, whipped cream, a stack of plates
    x.strokeStyle = gy(.36); x.lineWidth = 2; x.beginPath(); x.moveTo(3120, 70); x.quadraticCurveTo(3270, 120, 3400, 70); x.stroke();
    for (let k = 0; k < 9; k++) { const u = k / 8, lx = 3120 + u * 280, ly = 70 + 4 * u * (1 - u) * 25 * 1.6; poly(x, [[lx - 9, ly], [lx, ly + 22], [lx + 9, ly]], .4 + (k % 3) * .08); }
    rg(x, 3160, 262, 230, 12, 3, .5 + .08 * a, .44); x.fillStyle = gy(.4 + .06 * a); x.beginPath(); x.moveTo(3158, 272); for (let k = 0; k <= 8; k++) x.lineTo(3158 + k * 29, 300 + (k % 2) * 6); x.lineTo(3392, 272); x.fill();
    for (const lx of [3172, 3368]) box(x, .3, lx, 300, lx + 10, 344);
    for (const px of [3200, 3340]) { ell(x, px, 256, 40, 10, .6); ell(x, px, 250, 34, 8, .46); for (let k = -3; k <= 3; k++) ln(x, px + k * 9 - 4, 245, px + k * 9 + 4, 255, 3, .64); }
    box(x, .5, 3266, 212, 3274, 262); ell(x, 3270, 262, 22, 4, .5); ell(x, 3270, 212, 40, 6, .52); rr(x, 3240, 182, 60, 30, [10, 10, 2, 2], .58); poly(x, [[3270, 182], [3300, 192], [3300, 200]], .2);
    rr(x, 3300, 222, 12, 38, [5, 5, 2, 2], .6); box(x, .44, 3303, 214, 3309, 222); for (let k = 0; k < 4; k++) ell(x, 3236 - 6, 256 - k * 5, 20, 4, .5 + (k % 2) * .06);
    // the sliding door out to the deck: the night yard, a railing, the turkey fryer
    vgrad(x, 3454, 20, 3930, 252, .04, .12); for (let i = 0; i < 26; i++) { const sx = 3460 + hash(i * 13) * 460, sy = 30 + hash(i * 17) * 150; box(x, .6 + hash(i) * .3, sx, sy, sx + 2.2, sy + 2.2); }
    circ(x, 3830, 70, 16, .9); x.save(); x.beginPath(); x.rect(3454, 0, 476, 340); x.clip(); treeline(x, 3930, 250, a, 3); box(x, .1, 3454, 246, 3930, 340); x.restore();
    for (let rx = 3460; rx < 3930; rx += 22) box(x, .34, rx, 268, rx + 6, 340); box(x, .46, 3454, 262, 3930, 270); box(x, .4, 3454, 334, 3930, 340);
    box(x, .4, 3454, 20, 3464, 344);
    rr(x, 3600, 270, 34, 74, 14, .42); box(x, .5, 3612, 262, 3622, 272); ln(x, 3634, 330, 3690, 338, 3, .4);
    for (const [l0, l1] of [[3692, 3680], [3780, 3792]]) ln(x, l0, 290, l1, 344, 5, .44); box(x, .44, 3690, 286, 3782, 292);
    rg(x, 3694, 214, 84, 64, 6, .56, .46); box(x, .6, 3690, 210, 3782, 218); ln(x, 3736, 210, 3770, 150, 4, .5); ln(x, 3770, 150, 3790, 150, 4, .5);
    rr(x, 3856, 286, 20, 58, [8, 8, 3, 3], .5); box(x, .4, 3860, 278, 3872, 286);
    // the garage: concrete, a hanging bulb, the beer fridge, a workbench with tools, the door half rolled up
    box(x, .1 + .03 * a, 3930, 20, W, 340); box(x, .2 + .04 * a, 3930, 340, W, H); for (let gx = 3960; gx < W; gx += 120) box(x, .14, gx, 340, gx + 3, H);
    box(x, .34, 3930, 20, 3964, 344);
    ln(x, 4150, 20, 4150, 90, 2, .4); circ(x, 4150, 98, 10, .86); glow(x, 4150, 98, 160, .14);
    rr(x, 4050, 156, 80, 188, 8, .46 + .06 * a); box(x, .3, 4054, 226, 4126, 230); box(x, .6, 4116, 180, 4122, 214); box(x, .6, 4116, 240, 4122, 290);
    for (let k = 0; k < 6; k++) circ(x, 4068 + (k % 3) * 22, 150 - Math.floor(k / 3) * 12, 6, .5);
    box(x, .44, 4150, 254, 4280, 262); for (const lx of [4156, 4270]) box(x, .34, lx, 262, lx + 8, 344); box(x, .16, 4150, 130, 4280, 240);
    for (let k = 0; k < 5; k++) ln(x, 4166 + k * 24, 150 + (k % 2) * 10, 4166 + k * 24, 196 + (k % 3) * 10, 4, .48);
    rr(x, 4176, 300, 60, 44, 5, .46); box(x, .56, 4176, 300, 4236, 308);
    box(x, .05, 4300, 60, W, 344); for (let k = 0; k < 4; k++) box(x, .3 + (k % 2) * .06, 4300, 60 + k * 24, W, 82 + k * 24); box(x, .48, 4300, 156, W, 164);
    for (let i = 0; i < 6; i++) { const sx = 4310 + hash(i * 3.3) * 80, sy = 190 + hash(i * 5.1) * 60; box(x, .64, sx, sy, sx + 2.2, sy + 2.2); }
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
    flame(x, 2964, 314, t, 3); flame(x, 2984, 308, t, 4); flame(x, 3004, 314, t, 5);
    flame(x, 3720, 300, t, 6); flame(x, 3752, 300, t, 7); steam(x, 3714, 206, 70, t, 3, 22); steam(x, 3194, 248, 40, t, 2, 14);
    if (L.ev === 0) { const n = EXTRA.length;   // all of them at once, so any line naming them sees them
      for (let i = 0; i < n; i++) { const [rx, d] = EXTRA[i]; x.fillStyle = gy(.6); person(x, {x:rx, y:344, h:84 + hash(i) * 14, dir:d, hair:i % 2 ? "long" : "short", pose:"stand"}, t); } }
    if (L.ev === 1) { // Grandma's baby photos
      box(x, .03, 694, 24, 1126, 30); box(x, .84, 700, 30, 1120, 170);
      const s = Math.floor(t / 2.5), cx = 820 + hash(s) * 180, k = .8 + hash(s * 3) * .5;
      circ(x, cx, 92, 30 * k, .2); ell(x, cx, 150, 34 * k, 22 * k, .2); x.fillStyle = gy(.62); person(x, {x:1236, y:344, h:84, dir:-1, hair:"long", pose:"cheer"}, t); }
  }
});
})();
