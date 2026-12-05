// Finals Week: the campus: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
/* ---------- Finals Week: the campus ---------- */
const DORMWIN = []; for (let c = 0; c < 6; c++) for (let r = 0; r < 10; r++) DORMWIN.push([1116 + c * 40, 54 + r * 26, hash(c * 17 + r * 5) < .45]);
function scooter(x, sx, sy, dir, lit){
  ln(x, sx - 16 * dir, sy, sx + 14 * dir, sy, 4.5, .56); ln(x, sx + 14 * dir, sy, sx + 18 * dir, sy - 34, 3.5, .52); ln(x, sx + 12 * dir, sy - 34, sx + 24 * dir, sy - 34, 3.5, .52);
  circ(x, sx - 14 * dir, sy + 4, 5, .36); circ(x, sx + 14 * dir, sy + 4, 5, .36); if (lit) { circ(x, sx + 19 * dir, sy - 26, 3.5, .95); glow(x, sx + 30 * dir, sy - 20, 30, .15); }
}
SCENE.add("finals", {
  w:2100, name:"CAMPUS",
  zones:[
    {id:"library", name:"LIBRARY", x0:110, x1:330, y:344},
    {id:"dining", name:"DINING HALL", x0:440, x1:640, y:344},
    {id:"corn", name:"MAIN QUAD", x0:770, x1:1040, y:346},
    {id:"dorms", name:"DORMS", x0:1150, x1:1320, y:344},
    {id:"pond", name:"GOOSE POND", x0:1420, x1:1610, y:346},
    {id:"garage", name:"PARKING GARAGE", x0:1760, x1:2010, y:212}
  ],
  paint(x, L){
    const a = L.amb, W = this.w, night = L.sky === "night";
    sky(x, W, 330, L);
    treeline(x, W, 330, a, 3);
    // library: columns, a pediment, and one open study room (lit in live)
    box(x, .26 + .06 * a, 40, 110, 390, 330); poly(x, [[30, 112], [215, 52], [400, 112]], .38 + .08 * a); poly(x, [[64, 104], [215, 66], [366, 104]], .22 + .05 * a);
    for (let k = 0; k < 6; k++) box(x, .06, 88 + k * 50, 150, 108 + k * 50, 190);
    for (let k = 0; k < 7; k++) rg(x, 66 + k * 50, 118, 16, 186, 3, .5 + .1 * a, .36 + .06 * a);
    for (let k = 0; k < 4; k++) box(x, .36 + .06 * a + k * .03, 40 - k * 6, 304 + k * 8, 390 + k * 6, 312 + k * 8);
    // dining hall
    box(x, .3 + .06 * a, 410, 160, 700, 330); box(x, .46 + .06 * a, 400, 150, 710, 162);
    for (let k = 0; k < 3; k++) box(x, night ? .66 : .08, 432 + k * 90, 190, 492 + k * 90, 270); box(x, .08, 540, 280, 570, 330);
    // dorm tower
    box(x, .3 + .06 * a, 1100, 40, 1370, 330); box(x, .44 + .06 * a, 1094, 34, 1376, 42);
    for (const [wx, wy, lit] of DORMWIN) box(x, night && lit ? .74 : .06, wx, wy, wx + 20, wy + 14);
    // parking garage, level 2 open to the air
    box(x, .08, 1700, 100, 2090, 340);
    for (const ly of [120, 212]) box(x, .44 + .06 * a, 1700, ly, 2090, ly + 14); box(x, .46 + .06 * a, 1700, 92, 2090, 102);
    for (let cx = 1706; cx < 2090; cx += 80) box(x, .38 + .05 * a, cx, 92, cx + 10, 340);
    for (const [cx, cy] of [[1790, 200], [1950, 200], [1870, 110]]) { rr(x, cx - 34, cy - 16, 68, 18, 6, .32); rr(x, cx - 20, cy - 28, 40, 14, 6, .32); }
    ln(x, 1720, 340, 1900, 226, 8, .4);
    // ground: grass, a path, the pond
    vgrad(x, 0, 330, W, H, .28 + .06 * a, .16); box(x, .44 + .08 * a, 0, 348, W, 360);
    ell(x, 1515, 354, 118, 15, .44 + .1 * a); ell(x, 1490, 350, 50, 3, .62); for (let k = 0; k < 7; k++) ln(x, 1400 + k * 6, 352, 1396 + k * 7, 326 - hash(k) * 18, 2.5, .36);
    for (const lx of [700, 1080, 1380, 1680]) { box(x, .36, lx - 2.5, 240, lx + 2.5, 346); box(x, .46, lx - 9, 234, lx + 9, 242); }
    // the Cornucopia: a horn on its side, spilling backpacks and energy drinks
    x.fillStyle = gy(.42 + .1 * a); x.beginPath(); x.moveTo(900, 262); x.bezierCurveTo(980, 262, 1060, 270, 1096, 226); x.bezierCurveTo(1112, 250, 1084, 300, 1052, 322); x.bezierCurveTo(1012, 346, 950, 348, 900, 348); x.closePath(); x.fill();
    ell(x, 900, 305, 16, 43, .07); for (let k = 1; k < 5; k++) ln(x, 900 + k * 36, 266 + k * 2, 900 + k * 36, 346 - k * 6, 3, .28);
    for (const [bx, by, bw, bh, l] of [[796, 306, 40, 40, .42], [840, 316, 34, 30, .5], [870, 300, 30, 46, .38], [760, 322, 34, 24, .46]]) { rr(x, bx, by, bw, bh, 8, l); box(x, l - .12, bx + 6, by + 8, bx + bw - 6, by + 12); }
    for (const cx of [834, 856, 880, 812, 1000]) { rr(x, cx, 330, 7, 15, 2, .62); box(x, .82, cx + 1, 330, cx + 6, 333); }
    grain(x, W, .03);
  },
  live(x, t, L){
    const W = this.w, et = L.et || 0, night = L.sky === "night", noWifi = L.ev === 1;
    const fl = noWifi ? (Math.sin(t * 17) > .3 ? .9 : .2) : .9; box(x, fl, 188, 150, 208, 190); glow(x, 198, 170, 44, .2 * fl);
    if (noWifi) { shade(x, W, .16); if (night) for (const [wx, wy, lit] of DORMWIN) if (lit && hash(wx + wy + Math.floor(t * 2)) > .2) box(x, .05, wx, wy, wx + 20, wy + 14); }
    if (night) for (const lx of [700, 1080, 1380, 1680]) { box(x, .9, lx - 8, 240, lx + 8, 245); glow(x, lx, 254, 70, .18); }
    for (let k = 0; k < 3; k++) { const gx = 1460 + k * 50 + Math.sin(t * .3 + k * 2) * 20, by = 344 + Math.sin(t * 2 + k) * 1.5;
      ell(x, gx, by - 6, 13, 7, .66); ln(x, gx + 9, by - 9, gx + 14, by - 24, 4, .46); circ(x, gx + 15, by - 25, 3.5, .46); }
    const n = L.ev === 0 ? 16 : 2;
    for (let i = 0; i < n; i++) { const sp = (L.ev === 0 ? 280 : 70) * (.7 + hash(i) * .6), dir = hash(i * 3) > .5 ? 1 : -1, off = hash(i * 7) * (W + 300);
      let sx = (off + t * sp) % (W + 300) - 150; if (dir < 0) sx = W - sx;
      scooter(x, sx, 362 + (i % 3) * 8 - (L.ev === 0 ? Math.abs(Math.sin(t * 6 + i)) * 10 : 0), dir, L.ev === 0 || night); }
  }
});
})();
