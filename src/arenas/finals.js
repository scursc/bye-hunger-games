// Finals Week: the campus: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
/* ---------- Finals Week: the campus ---------- */
const LAMPS = [700, 1080, 1380, 1680, 2630, 3260, 3860, 4190];
const DORMWIN = []; for (let c = 0; c < 6; c++) for (let r = 0; r < 10; r++) DORMWIN.push([1116 + c * 40, 54 + r * 26, hash(c * 17 + r * 5) < .45]);
function scooter(x, sx, sy, dir, lit){
  ln(x, sx - 16 * dir, sy, sx + 14 * dir, sy, 4.5, .56); ln(x, sx + 14 * dir, sy, sx + 18 * dir, sy - 34, 3.5, .52); ln(x, sx + 12 * dir, sy - 34, sx + 24 * dir, sy - 34, 3.5, .52);
  circ(x, sx - 14 * dir, sy + 4, 5, .36); circ(x, sx + 14 * dir, sy + 4, 5, .36); if (lit) { circ(x, sx + 19 * dir, sy - 26, 3.5, .95); glow(x, sx + 30 * dir, sy - 20, 30, .15); }
}
SCENE.add("finals", {
  w:4400, name:"CAMPUS",
  zones:[
    {id:"library", name:"LIBRARY", x0:110, x1:330, y:344},
    {id:"dining", name:"DINING HALL", x0:440, x1:640, y:344},
    {id:"corn", name:"MAIN QUAD", x0:770, x1:1040, y:346},
    {id:"dorms", name:"DORMS", x0:1150, x1:1320, y:344},
    {id:"pond", name:"GOOSE POND", x0:1420, x1:1610, y:346},
    {id:"garage", name:"PARKING GARAGE", x0:1760, x1:2010, y:212},
    {id:"hall", name:"LECTURE HALL", x0:2200, x1:2440, y:344},
    {id:"union", name:"STUDENT UNION", x0:2680, x1:2940, y:344},
    {id:"fountain", name:"FOUNTAIN", x0:3050, x1:3230, y:346},
    {id:"stadium", name:"STADIUM", x0:3420, x1:3700, y:344},
    {id:"science", name:"SCIENCE BUILDING", x0:3910, x1:4130, y:344},
    {id:"bus", name:"BUS STOP", x0:4220, x1:4370, y:346}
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
    box(x, .46 + .06 * a, 1206, 262, 1264, 270); box(x, .08, 1212, 270, 1258, 330); box(x, .5, 1250, 298, 1254, 304);   // the dorm door
    // parking garage, level 2 open to the air
    box(x, .08, 1700, 100, 2090, 340);
    for (const ly of [120, 212]) box(x, .44 + .06 * a, 1700, ly, 2090, ly + 14); box(x, .46 + .06 * a, 1700, 92, 2090, 102);
    for (let cx = 1706; cx < 2090; cx += 80) box(x, .38 + .05 * a, cx, 92, cx + 10, 340);
    for (const [cx, cy] of [[1790, 200], [1950, 200], [1870, 110]]) { rr(x, cx - 34, cy - 16, 68, 18, 6, .32); rr(x, cx - 20, cy - 28, 40, 14, 6, .32); }
    ln(x, 1720, 340, 1900, 226, 8, .4);
    // lecture hall with a clock tower (digits drawn in live)
    box(x, .28 + .06 * a, 2150, 180, 2610, 330); box(x, .44 + .06 * a, 2140, 170, 2620, 182);
    for (let k = 0; k < 8; k++) if (k < 3 || k > 4) rg(x, 2172 + k * 52, 206, 26, 84, 12, .08, .06);
    box(x, .34 + .06 * a, 2320, 40, 2450, 180); box(x, .46 + .06 * a, 2312, 32, 2458, 42); poly(x, [[2318, 34], [2385, 0], [2452, 34]], .4 + .06 * a);
    box(x, .06, 2334, 62, 2436, 104); rg(x, 2360, 122, 50, 58, 22, .07, .05); box(x, .08, 2364, 260, 2406, 330);
    for (let k = 0; k < 4; k++) box(x, .36 + .06 * a + k * .03, 2150 - k * 6, 304 + k * 8, 2610 + k * 6, 312 + k * 8);
    // student union: glass front, striped awning, coffee cup on the roof
    box(x, .3 + .06 * a, 2660, 180, 2980, 330); box(x, .46 + .06 * a, 2652, 172, 2988, 184);
    for (let k = 0; k < 4; k++) box(x, night ? .7 : .1, 2680 + k * 74, 206, 2736 + k * 74, 290);
    for (let k = 0; k < 6; k++) box(x, k % 2 ? .36 : .54, 2740 + k * 30, 286, 2770 + k * 30, 300);
    rr(x, 2790, 112, 52, 58, 8, .54); ell(x, 2848, 138, 14, 16, .54); ell(x, 2848, 138, 6, 8, .14); box(x, .4, 2814, 170, 2818, 172);
    for (const sx of [2760, 2800, 2840, 2880]) { box(x, .44, sx - 2, 312, sx + 2, 346); circ(x, sx, 310, 4, .5); } ln(x, 2760, 318, 2880, 318, 2, .4);
    // bike rack between union and fountain
    for (let k = 0; k < 3; k++) { const bx = 3000 + k * 22; x.strokeStyle = gy(.44); x.lineWidth = 3; for (const wx of [bx - 10, bx + 10]) { x.beginPath(); x.arc(wx, 336, 10, 0, 7); x.stroke(); } ln(x, bx - 10, 336, bx + 4, 320, 3, .5); ln(x, bx + 4, 320, bx + 10, 336, 3, .5); }
    // fountain (jets in live)
    rr(x, 3030, 318, 220, 26, 6, .46 + .06 * a); box(x, .56, 3030, 314, 3250, 322); rr(x, 3128, 230, 24, 88, 4, .44);
    ell(x, 3140, 282, 54, 9, .52); rr(x, 3088, 282, 104, 10, 5, .4); ell(x, 3140, 234, 28, 6, .54); circ(x, 3140, 224, 7, .5);
    // stadium: grandstand, scoreboard, floodlights
    for (let k = 0; k < 9; k++) box(x, k % 2 ? .3 + .05 * a : .44 + .06 * a, 3340 + k * 6, 222 + k * 12, 3800 - k * 6, 234 + k * 12);
    for (const ax of [3460, 3570, 3680]) box(x, .1, ax - 5, 222, ax + 5, 330);
    box(x, .4, 3496, 150, 3504, 222); box(x, .4, 3636, 150, 3644, 222); box(x, .08, 3470, 86, 3670, 152); box(x, .46, 3466, 80, 3674, 88);
    seg7(x, "21-14", 3488, 102, 36, .82);
    for (const fx of [3320, 3820]) { ln(x, fx, 330, fx, 76, 6, .42); box(x, .4, fx - 26, 58, fx + 26, 80); }
    // science building with a satellite dish
    box(x, .3 + .06 * a, 3890, 150, 4160, 330); box(x, .46 + .06 * a, 3882, 142, 4168, 152);
    for (let r = 0; r < 4; r++) box(x, night && r % 2 ? .7 : .08, 3906, 168 + r * 38, 4144, 186 + r * 38);
    ln(x, 4060, 142, 4060, 110, 6, .44); ell(x, 4060, 94, 62, 22, .54, -.5); ell(x, 4064, 90, 46, 12, .4, -.5); ln(x, 4060, 94, 4094, 60, 3.5, .5); circ(x, 4096, 58, 5, .56);
    ln(x, 3930, 142, 3930, 96, 3, .42);
    // bus stop at the far end
    box(x, .14, 4230, 262, 4350, 330); box(x, .48, 4220, 250, 4360, 262); for (const px of [4226, 4354]) box(x, .42, px - 3, 262, px + 3, 346);
    box(x, .46, 4244, 318, 4336, 326); box(x, .4, 4250, 326, 4256, 346); box(x, .4, 4324, 326, 4330, 346);
    box(x, .4, 4378, 236, 4384, 346); circ(x, 4381, 232, 13, .56); box(x, .2, 4373, 230, 4389, 234);
    // ground: grass, a path, the pond
    vgrad(x, 0, 330, W, H, .28 + .06 * a, .16); box(x, .44 + .08 * a, 0, 348, W, 360);
    ell(x, 1515, 354, 118, 15, .44 + .1 * a); ell(x, 1490, 350, 50, 3, .62); for (let k = 0; k < 7; k++) ln(x, 1400 + k * 6, 352, 1396 + k * 7, 326 - hash(k) * 18, 2.5, .36);
    for (const lx of LAMPS) { box(x, .36, lx - 2.5, 240, lx + 2.5, 346); box(x, .46, lx - 9, 234, lx + 9, 242); }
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
    if (night) for (const lx of LAMPS) { box(x, .9, lx - 8, 240, lx + 8, 245); glow(x, lx, 254, 70, .18); }
    // clock tower counts down; the Wi-Fi kill makes it read ERR
    seg7(x, noWifi && Math.sin(t * 5) > 0 ? "ERR" : "11" + String(59 - Math.floor(t / 2) % 60).padStart(2, "0"), 2343, 71, 24, .86);
    for (let k = 0; k < 2; k++) { const fx = 3324 + k * 500; for (let j = 0; j < 3; j++) box(x, night || L.ev === 0 ? .9 : .42, fx - 22 + j * 15, 61, fx - 10 + j * 15, 77); if (night) glow(x, fx, 90, 90, .16); }
    steam(x, 2806, 108, 34, t, 2, 16);
    x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 3; for (let k = 0; k < 4; k++) { const ph = (t * .8 + k / 4) % 1, d = k % 2 ? 1 : -1; x.beginPath(); const r = k < 2 ? 46 : 90, y1 = k < 2 ? 278 : 314; x.moveTo(3140, 218); x.quadraticCurveTo(3140 + d * r * .5, 188 - 8 * Math.sin(t * 3 + k), 3140 + d * (r + 6 * ph), y1); x.stroke(); }
    box(x, Math.sin(t * 3) > 0 && !noWifi ? .9 : .3, 3926, 90, 3934, 96);
    for (let k = 0; k < 3; k++) { const gx = 1460 + k * 50 + Math.sin(t * .3 + k * 2) * 20, by = 344 + Math.sin(t * 2 + k) * 1.5;
      ell(x, gx, by - 6, 13, 7, .66); ln(x, gx + 9, by - 9, gx + 14, by - 24, 4, .46); circ(x, gx + 15, by - 25, 3.5, .46); }
    const n = L.ev === 0 ? 32 : 4;
    for (let i = 0; i < n; i++) { const sp = (L.ev === 0 ? 280 : 70) * (.7 + hash(i) * .6), dir = hash(i * 3) > .5 ? 1 : -1, off = hash(i * 7) * (W + 300);
      let sx = (off + t * sp) % (W + 300) - 150; if (dir < 0) sx = W - sx;
      scooter(x, sx, 362 + (i % 3) * 8 - (L.ev === 0 ? Math.abs(Math.sin(t * 6 + i)) * 10 : 0), dir, L.ev === 0 || night); }
  }
});
})();
