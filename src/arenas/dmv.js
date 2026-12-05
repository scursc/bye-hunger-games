// The DMV: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
/* ---------- The DMV ---------- */
SCENE.add("dmv", {
  w:1900, name:"DMV",
  zones:[
    {id:"corn", name:"TICKET MACHINE", x0:130, x1:330, y:344},
    {id:"chairs", name:"WAITING CHAIRS", x0:420, x1:760, y:344},
    {id:"windows", name:"WINDOWS 1-6", x0:860, x1:1240, y:344},
    {id:"window7", name:"WINDOW 7", x0:1300, x1:1420, y:344},
    {id:"eye", name:"EYE EXAM", x0:1500, x1:1640, y:344},
    {id:"lot", name:"PARKING LOT", x0:1730, x1:1880, y:344}
  ],
  paint(x, L){
    const a = L.amb, W = this.w, night = L.sky === "night";
    box(x, .16, 0, 0, W, 40); for (let cx = 0; cx < W; cx += 60) box(x, .07, cx, 0, cx + 2.5, 40); box(x, .07, 0, 20, W, 22.5); box(x, .3, 0, 40, W, 43);
    vgrad(x, 0, 43, W, 200, .16 + .05 * a, .2 + .05 * a); box(x, .4 + .06 * a, 0, 200, W, 208); vgrad(x, 0, 208, W, 340, .16 + .04 * a, .13 + .03 * a);
    for (let fx = 0; fx < W; fx += 40) for (let fy = 340; fy < H; fy += 20) box(x, ((fx / 40 + fy / 20) % 2) ? .2 + .04 * a : .32 + .05 * a, fx, fy, fx + 40, fy + 20);
    box(x, .06, 0, 338, W, 342);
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
    grain(x, W, .03);
  },
  live(x, t, L){
    const W = this.w, down = L.ev === 0;
    for (let k = 0; k < 8; k++) { const px = 80 + k * 240, on = k !== 5 || Math.sin(t * 23) > -.2 || (t % 3) > .4;
      box(x, on ? .92 : .24, px, 32, px + 120, 40); if (on) { const g = x.createLinearGradient(0, 40, 0, 170); g.addColorStop(0, "rgba(255,255,255,.09)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(px - 40, 40, 200, 130); } }
    const num = L.ev === 1 ? "A" + String(Math.floor(hash(Math.floor(t * 5)) * 99)).padStart(2, "0") : down ? "ERR" : "A17";
    seg7(x, num, 531, 70, 58, down && (t % 1) > .5 ? .2 : .92);
    const err = down && (t % 1) < .5;
    box(x, down ? (err ? .9 : .12) : .62, 212, 234, 260, 258);
    for (let k = 0; k < 6; k++) { const wx = 856 + k * 66; box(x, down ? (err ? .86 : .1) : .5, wx + 9, 215, wx + 27, 235); }
    for (let k = 0; k < 6; k++) { const s = 18 - k * 2.6; for (let j = 0; j <= k; j++) { const lx = 1600 - (k + 1) * s * .6 + j * s * 1.2 + Math.sin(t * 3 + j * 2 + k) * 1.6; box(x, .14, lx, 90 + k * 22, lx + s * .8, 90 + k * 22 + s); } }
    const an = t * .05; ln(x, 1000, 90, 1000 + Math.cos(an) * 16, 90 + Math.sin(an) * 16, 3, .1); ln(x, 1000, 90, 1000 + Math.cos(an / 12) * 10, 90 + Math.sin(an / 12) * 10, 4, .1);
  }
});
})();
