// The DMV: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
/* ---------- The DMV ---------- */
SCENE.add("dmv", {
  w:4400, name:"DMV",
  zones:[
    {id:"corn", name:"TICKET MACHINE", x0:130, x1:330, y:344},
    {id:"chairs", name:"WAITING CHAIRS", x0:420, x1:760, y:344},
    {id:"windows", name:"WINDOWS 1-6", x0:860, x1:1240, y:344},
    {id:"window7", name:"WINDOW 7", x0:1300, x1:1420, y:344},
    {id:"eye", name:"EYE EXAM", x0:1500, x1:1640, y:344},
    {id:"lot", name:"PARKING LOT", x0:1730, x1:1880, y:344},
    {id:"photo", name:"PHOTO BOOTH", x0:1960, x1:2160, y:344},
    {id:"tests", name:"WRITTEN TEST", x0:2240, x1:2520, y:344},
    {id:"vending", name:"VENDING MACHINE", x0:2590, x1:2750, y:344},
    {id:"breakroom", name:"EMPLOYEES ONLY", x0:2840, x1:3100, y:344},
    {id:"fountain", name:"WATER FOUNTAIN", x0:3170, x1:3310, y:344},
    {id:"testcar", name:"TEST CAR", x0:3640, x1:3900, y:344},
    {id:"cones", name:"CONE COURSE", x0:4020, x1:4320, y:344}
  ],
  paint(x, L){
    const a = L.amb, W = this.w, night = L.sky === "night";
    box(x, .16, 0, 0, W, 40); for (let cx = 0; cx < W; cx += 60) box(x, .07, cx, 0, cx + 2.5, 40); box(x, .07, 0, 20, W, 22.5); box(x, .3, 0, 40, W, 43);
    vgrad(x, 0, 43, W, 200, .16 + .05 * a, .2 + .05 * a); box(x, .4 + .06 * a, 0, 200, W, 208); vgrad(x, 0, 208, W, 340, .16 + .04 * a, .13 + .03 * a);
    for (let fx = 0; fx < W; fx += 40) for (let fy = 340; fy < H; fy += 20) box(x, ((fx / 40 + fy / 20) % 2) ? .2 + .04 * a : .32 + .05 * a, fx, fy, fx + 40, fy + 20);
    box(x, .06, 0, 338, W, 342);
    // outside the back exit: the driving-test lot (sky, trees, asphalt, painted stripes)
    x.save(); x.beginPath(); x.rect(3510, -50, W, H + 100); x.clip();
    sky(x, W, 262, L); treeline(x, W, 262, a, 4); vgrad(x, 0, 262, W, H, .1, .17);
    for (let sx = 3560; sx < W; sx += 130) poly(x, [[sx, 346], [sx + 6, 346], [sx - 6, H], [sx - 14, H]], .5);
    x.restore();
    box(x, .4, 3486, 0, 3514, 344); box(x, .46, 3480, 0, 3530, 12);
    ln(x, 3600, 344, 3600, 120, 6, .4); ln(x, 3600, 122, 3634, 116, 4, .4); rr(x, 3622, 110, 30, 10, 3, .46); box(x, night ? .9 : .7, 3626, 120, 3648, 124);
    circ(x, 1000, 90, 24, .5); circ(x, 1000, 90, 20, .6);
    // the ticket machine (the Cornucopia)
    rg(x, 196, 214, 80, 130, [6, 6, 2, 2], .46 + .06 * a, .34 + .04 * a); poly(x, [[190, 216], [282, 196], [282, 216]], .42);
    box(x, .12, 206, 228, 266, 262); box(x, .04, 222, 290, 250, 294); box(x, .62, 226, 294, 246, 316); circ(x, 236, 276, 7, .82);
    box(x, .48, 176, 140, 296, 172); for (let k = 0; k < 2; k++) box(x, .16, 190, 148 + k * 12, 282 - k * 30, 154 + k * 12);
    // the chairs: a row of them, all slightly broken
    for (let k = 0; k < 7; k++) { const cx = 430 + k * 48;
      if (k === 4) { poly(x, [[cx, 300], [cx + 40, 290], [cx + 42, 296], [cx + 2, 306]], .42); box(x, .36, cx + 10, 262, cx + 14, 290); continue; }
      box(x, .46 + .06 * a, cx, 296, cx + 40, 304); rr(x, cx + 2, k === 2 ? 250 : 254, 36, 40, 6, .4 + .06 * a); box(x, .3, cx + 4, 304, cx + 7, 344); box(x, .3, cx + 33, 304, cx + 36, 344); }
    box(x, .32, 424, 316, 770, 320);
    box(x, .34, 482, 54, 718, 144); box(x, .02, 490, 62, 710, 136); box(x, .46, 560, 42, 640, 50);
    // windows 1-6: clerks, monitors, number signs
    box(x, .1, 850, 120, 1260, 250);
    for (let k = 0; k < 6; k++) { const wx = 856 + k * 66; if (k !== 1 && k !== 4) { rr(x, wx + 20, 172, 26, 34, [10, 10, 2, 2], .28); circ(x, wx + 33, 160, 11, .28); }
      box(x, .36, wx + 6, 212, wx + 30, 238); ln(x, wx, 120, wx, 250, 3.5, .46); box(x, .58, wx + 18, 100, wx + 48, 114); }
    rg(x, 850, 250, 410, 94, 2, .44, .34); box(x, .54, 850, 248, 1260, 254);
    // window 7: always closed
    box(x, .1, 1290, 120, 1430, 250); for (let k = 0; k < 13; k++) box(x, k % 2 ? .46 : .38, 1294, 124 + k * 10, 1426, 134 + k * 10);
    box(x, .74, 1330, 160, 1390, 180); rg(x, 1290, 250, 140, 94, 2, .44, .34); box(x, .54, 1290, 248, 1430, 254);
    // eye exam: chart (letters move in live) and the viewer
    box(x, .58, 1560, 80, 1640, 226); box(x, .4, 1556, 76, 1644, 80);
    rg(x, 1500, 240, 40, 104, 4, .4, .3); rg(x, 1486, 212, 68, 32, 8, .5, .38); circ(x, 1506, 228, 7, .08); circ(x, 1534, 228, 7, .08);
    // a sad ficus
    rr(x, 1446, 300, 34, 44, 4, .4); for (let k = 0; k < 9; k++) ell(x, 1463 + Math.cos(k) * 22, 262 + Math.sin(k * 2) * 26, 10, 5, .34, k);
    // glass doors to the lot, cones outside
    box(x, .38, 1700, 100, 1900, 344);
    for (const dx of [1712, 1808]) vgrad(x, dx, 112, dx + 80, 340, night ? .08 : .7, night ? .05 : .56);
    for (const cx of [1752, 1846]) { poly(x, [[cx - 16, 340], [cx, 296], [cx + 16, 340]], .44); box(x, .62, cx - 9, 314, cx + 9, 320); }
    // photo booth: pull-down backdrop, stool, softbox, camera on a tripod
    box(x, .42, 1984, 82, 2096, 92); box(x, .5, 1990, 92, 2090, 300); box(x, .44, 1990, 296, 2090, 302);
    box(x, .46, 2024, 288, 2056, 296); box(x, .34, 2028, 296, 2032, 344); box(x, .34, 2048, 296, 2052, 344);
    ln(x, 1966, 344, 1966, 190, 3, .38); poly(x, [[1952, 140], [1980, 150], [1980, 186], [1952, 196]], .42); box(x, .72, 1956, 150, 1972, 186);
    ln(x, 2132, 252, 2112, 344, 3, .4); ln(x, 2132, 252, 2152, 344, 3, .4); ln(x, 2132, 252, 2132, 344, 3, .4);
    rr(x, 2116, 226, 34, 26, 4, .5); box(x, .46, 2106, 232, 2116, 246); box(x, .42, 2126, 220, 2140, 226);
    // written test: three cubicles, a hanging NOW SERVING repeater, a sign
    box(x, .26, 2236, 222, 2524, 300);
    for (let k = 0; k < 4; k++) box(x, .44, 2236 + k * 94, 206, 2242 + k * 94, 344);
    for (let k = 0; k < 3; k++) { const cx = 2242 + k * 94;
      box(x, .48, cx, 280, cx + 88, 287); box(x, .34, cx + 80, 287, cx + 84, 344);
      box(x, .42, cx + 22, 238, cx + 66, 274); box(x, .4, cx + 40, 274, cx + 48, 280);
      rr(x, cx + 28, 304, 32, 7, 3, .42); box(x, .34, cx + 42, 311, cx + 46, 344); }
    ln(x, 2320, 43, 2320, 60, 2, .34); ln(x, 2440, 43, 2440, 60, 2, .34);
    box(x, .34, 2296, 60, 2464, 136); box(x, .02, 2302, 66, 2458, 130);
    box(x, .52, 2300, 156, 2460, 182); for (let k = 0; k < 8; k++) box(x, .2, 2312 + k * 18, 164, 2324 + k * 18, 174);
    // the broken vending machine (one bag stuck, an OUT OF ORDER note)
    box(x, .46 + .04 * a, 2616, 150, 2724, 340); box(x, .12, 2626, 172, 2690, 292);
    for (let r = 0; r < 4; r++) { box(x, .3, 2626, 198 + r * 30, 2690, 200 + r * 30);
      for (let c = 0; c < 4; c++) if (!(r === 2 && c === 1)) box(x, .4 + ((r + c) % 2) * .08, 2630 + c * 15, 182 + r * 30, 2640 + c * 15, 198 + r * 30); }
    poly(x, [[2646, 244], [2660, 240], [2662, 262], [2648, 264]], .5, gy);
    box(x, .56, 2698, 176, 2716, 240); for (let k = 0; k < 4; k++) box(x, .3, 2701, 182 + k * 13, 2713, 190 + k * 13);
    box(x, .06, 2630, 304, 2690, 322); poly(x, [[2654, 212], [2690, 206], [2694, 232], [2658, 238]], .62);
    // EMPLOYEES ONLY door and the break room seen through its window (coffee on, donuts)
    box(x, .5, 2852, 140, 2940, 344); box(x, .38, 2860, 148, 2932, 344); box(x, .6, 2872, 190, 2920, 204); circ(x, 2922, 260, 5, .56);
    box(x, .44, 2962, 132, 3104, 254); vgrad(x, 2970, 140, 3096, 246, .2, .16);
    box(x, .42, 3062, 150, 3092, 246); box(x, .34, 3064, 196, 3090, 198);
    box(x, .46, 2970, 214, 3060, 220); rr(x, 2980, 182, 24, 32, 3, .5); circ(x, 2998, 206, 3, .82);
    box(x, .52, 3020, 204, 3054, 214); poly(x, [[3020, 204], [3054, 204], [3060, 186], [3026, 188]], .56);
    // water fountain, cup dispenser, Know Your Rights poster, trash can
    box(x, .5, 3180, 104, 3248, 176); for (let k = 0; k < 5; k++) box(x, .3, 3188, 116 + k * 11, 3240 - (k % 2) * 14, 121 + k * 11);
    rr(x, 3214, 248, 58, 20, [4, 4, 10, 10], .52); box(x, .44, 3230, 268, 3256, 300); box(x, .6, 3236, 242, 3244, 248);
    box(x, .5, 3282, 196, 3296, 244); box(x, .38, 3290, 300, 3316, 344);
    // back exit with a lit EXIT sign
    box(x, .4, 3376, 150, 3456, 344); box(x, .34, 3382, 156, 3450, 344); box(x, .5, 3388, 250, 3444, 256); box(x, .8, 3394, 118, 3438, 136);
    // the driving-test car, STUDENT DRIVER sign on the roof
    poly(x, [[3704, 272], [3736, 232], [3826, 232], [3860, 272]], .44);
    poly(x, [[3716, 270], [3742, 238], [3776, 238], [3776, 270]], .14); poly(x, [[3784, 270], [3784, 238], [3820, 238], [3846, 270]], .14);
    rr(x, 3650, 268, 246, 52, 12, .52); box(x, .4, 3780, 280, 3782, 316); box(x, .46, 3746, 218, 3810, 232);
    box(x, .82, 3884, 280, 3896, 290); box(x, .62, 3650, 280, 3658, 292);
    for (const wx of [3704, 3842]) { circ(x, wx, 320, 22, .08); circ(x, wx, 320, 10, .42); }
    // cone course: slalom cones, one knocked over, two flag posts for parallel parking
    for (const [cx, s] of [[4000, 1], [4070, 1.2], [4150, 1], [4290, 1.2], [4370, 1]]) { poly(x, [[cx - 16 * s, 342], [cx, 342 - 50 * s], [cx + 16 * s, 342]], .46); box(x, .64, cx - 9 * s, 342 - 26 * s, cx + 9 * s, 342 - 20 * s); box(x, .4, cx - 20 * s, 338, cx + 20 * s, 344); }
    poly(x, [[4204, 336], [4254, 322], [4256, 342], [4206, 344]], .44); box(x, .62, 4228, 326, 4234, 342);
    for (const fx of [4110, 4330]) { ln(x, fx, 344, fx, 230, 4, .44); poly(x, [[fx, 230], [fx + 30, 238], [fx, 246]], .56); }
    grain(x, W, .03);
  },
  live(x, t, L){
    const W = this.w, down = L.ev === 0;
    for (let k = 0; k < 14; k++) { const px = 80 + k * 240, on = k !== 5 || Math.sin(t * 23) > -.2 || (t % 3) > .4;
      box(x, on ? .92 : .24, px, 32, px + 120, 40); if (on) { const g = x.createLinearGradient(0, 40, 0, 170); g.addColorStop(0, "rgba(255,255,255,.09)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(px - 40, 40, 200, 130); } }
    const num = L.ev === 1 ? "A" + String(Math.floor(hash(Math.floor(t * 5)) * 99)).padStart(2, "0") : down ? "ERR" : "A17";
    seg7(x, num, 531, 70, 58, down && (t % 1) > .5 ? .2 : .92); seg7(x, num, 2332, 74, 48, down && (t % 1) > .5 ? .2 : .88);
    const err = down && (t % 1) < .5;
    box(x, down ? (err ? .9 : .12) : .62, 212, 234, 260, 258);
    for (let k = 0; k < 6; k++) { const wx = 856 + k * 66; box(x, down ? (err ? .86 : .1) : .5, wx + 9, 215, wx + 27, 235); }
    for (let k = 0; k < 3; k++) { const cx = 2242 + k * 94; box(x, down ? (err ? .86 : .1) : .52, cx + 26, 242, cx + 62, 270); }
    const vm = Math.sin(t * 17) > -.4 || (t % 5) > .3; box(x, vm ? .84 : .3, 2620, 156, 2720, 168);
    if ((t % 5.5) < .14) { glow(x, 2108, 240, 70, .45); circ(x, 2108, 240, 6, .95); }
    for (let k = 0; k < 6; k++) { const s = 18 - k * 2.6; for (let j = 0; j <= k; j++) { const lx = 1600 - (k + 1) * s * .6 + j * s * 1.2 + Math.sin(t * 3 + j * 2 + k) * 1.6; box(x, .14, lx, 90 + k * 22, lx + s * .8, 90 + k * 22 + s); } }
    const an = t * .05; ln(x, 1000, 90, 1000 + Math.cos(an) * 16, 90 + Math.sin(an) * 16, 3, .1); ln(x, 1000, 90, 1000 + Math.cos(an / 12) * 10, 90 + Math.sin(an / 12) * 10, 4, .1);
  }
});
})();
