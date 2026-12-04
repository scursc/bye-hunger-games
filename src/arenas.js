// The other nine arenas, painted like the living room in scene.js: grayscale shapes that the
// readout turns into text. Tones: backgrounds .04-.2 (read as near-empty), objects .34-.6 (read
// as letters; under ~.3 they vanish), light sources >= .68 only (they become solid blocks).
// Zones are where tributes stand: {id, name, x0, x1, y = feet}. Every arena has a "corn" zone. only: nobody is put there except by a line.
// live(x, t, L) animates; L.ev is the running Gamemaker event (0 or 1), L.et its age in seconds.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane} = SCENE.kit, H = SCENE.H;
const poly = (x, pts, l, c = gy) => { x.fillStyle = c(l); x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
const circ = (x, cx, cy, r, l) => { x.fillStyle = gy(l); x.beginPath(); x.arc(cx, cy, Math.max(.1, r), 0, 7); x.fill(); };
const ell = (x, cx, cy, rx, ry, l, rot = 0) => { x.fillStyle = gy(l); x.beginPath(); x.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), rot, 0, 7); x.fill(); };
const ln = (x, x0, y0, x1, y1, w, l) => { x.strokeStyle = gy(l); x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); };
const rr = (x, x0, y0, w, h, r, l) => { x.fillStyle = gy(l); x.beginPath(); x.roundRect(x0, y0, w, h, r); x.fill(); };
const rg = (x, x0, y0, w, h, r, a, b) => { const g = x.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, gy(a)); g.addColorStop(1, gy(b)); x.fillStyle = g; x.beginPath(); x.roundRect(x0, y0, w, h, r); x.fill(); };
const glow = (x, cx, cy, r, a) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); };
const shade = (x, W, a) => { if (a > 0) { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(-50, -50, W + 100, H + 100); } };
const flash = (x, W, a) => { if (a > 0) { x.fillStyle = `rgba(255,255,255,${a})`; x.fillRect(-50, -50, W + 100, H + 100); } };
const flame = (x, cx, cy, t, k = 0) => { const f = 1 + .16 * Math.sin(t * 13 + k * 2.1) + .09 * Math.sin(t * 29 + k); glow(x, cx, cy - 4, 24 * f, .2); ell(x, cx, cy - 5 * f, 3, 7 * f, .95); };
const steam = (x, x0, y0, h, t, n = 2, gap = 14) => { x.strokeStyle = "rgba(255,255,255,.26)"; x.lineWidth = 6; x.lineCap = "round";
  for (let i = 0; i < n; i++) { x.beginPath(); for (let y = 0; y <= h; y += 6) { const xx = x0 + i * gap + Math.sin(y * .07 + t * 1.8 + i * 2) * 7; y ? x.lineTo(xx, y0 - y) : x.moveTo(xx, y0); } x.stroke(); } };
const rain = (x, W, t, n = 80) => { x.strokeStyle = "rgba(255,255,255,.45)"; x.lineWidth = 2.6; x.beginPath();
  for (let i = 0; i < n; i++) { const rx = (hash(i) * (W + 200) + t * 120) % (W + 200) - 100, ry = (hash(i * 7) * 460 + t * 520) % 460 - 40; x.moveTo(rx, ry); x.lineTo(rx - 9, ry + 24); } x.stroke(); };
// Outdoor sky: mid-dark so it reads as a calm dotted texture; the bright things are lights.
function sky(x, W, yb, L){
  const s = L.sky, [t0, t1] = s === "day" ? [.2, .32] : s === "dusk" ? [.1, .28] : [.02, .07];
  vgrad(x, 0, 0, W, yb, t0, t1);
  if (s === "night") { for (let i = 0; i < 80; i++) { const sx = hash(i) * W, sy = hash(i + 9) * yb * .8; box(x, .55 + hash(i * 3) * .4, sx, sy, sx + 2.2, sy + 2.2); } circ(x, W * .72, 58, 15, .9); }
  else for (let i = 0; i < 8; i++) { const cx = hash(i * 5.1) * W, cy = 40 + hash(i * 2.3) * 80, cw = 60 + hash(i) * 90;
    for (let k = 0; k < 4; k++) ell(x, cx + (k - 1.5) * cw * .3, cy + Math.abs(k - 1.5) * 6, cw * .3, 13 + (k % 2) * 6, s === "day" ? .4 : .3); }
}
// Dense trees on the horizon: dark bumps with a lighter top, so the line reads as foliage.
function treeline(x, W, yb, a, k = 0){
  for (let tx = 0; tx < W; tx += 26) { const h = 26 + hash(tx * .37 + k) * 46, r = 22 + hash(tx + k) * 10;
    ell(x, tx, yb - h * .45, r, h * .55, .14 + .05 * a + hash(tx * 3) * .04); ell(x, tx - r * .25, yb - h * .75, r * .5, h * .2, .24 + .06 * a); }
}
const SEG = {"0":"abcdef","1":"bc","2":"abged","3":"abgcd","4":"fgbc","5":"afgcd","6":"afgedc","7":"abc","8":"abcdefg","9":"abcdfg","A":"abcefg","E":"adefg","R":"eg","-":"g"};
function seg7(x, s, X, Y, h, l){
  const w = h * .55, t = h * .15; let cx = X;
  for (const ch of s) { const on = SEG[ch] || "";
    const sg = {a:[0, 0, w, t], b:[w - t, 0, t, h / 2], c:[w - t, h / 2, t, h / 2], d:[0, h - t, w, t], e:[0, h / 2, t, h / 2], f:[0, 0, t, h / 2], g:[0, h / 2 - t / 2, w, t]};
    for (const k in sg) { const [a, b, c, d] = sg[k]; box(x, on.includes(k) ? l : .06, cx + a, Y + b, cx + a + c, Y + b + d); }
    cx += w + t * 2.4; }
}

/* ---------- Two Inches Tall: one long kitchen counter, seen from two inches up ---------- */
// Left to right: the fridge door, bread bag, toaster, knife block, cereal boxes, the sugar bowl (Cornucopia), spice rack over a
// teacup on a coaster, coffee mug, microwave, cookie jar, stove, salt shaker, sponge, sink, tape and rubber band, the edge.
// Biscuit sleeps in its bed on the floor past the edge. Hazards (hot coffee, burners, knives, toaster slots, Biscuit, the
// vacuum) are painted with hz() so they read in the hazard colour. Event state rides on L (P.light, so a replay shows it):
//   L.vacX / L.vacOn  the robot vacuum on the counter     L.catX  Biscuit's front legs on the counter
//   L.haz = [{kind, x, y, t0}]  a line's moment: paw (a swipe over the edge), toast (lever down, then it pops), burner (on)
//   L.clock  the microwave clock
{
const CT = 312, FL = 334, END = 5720;   // counter top, feet
const lever = (x, X, down) => { box(x, .16, X, 196, X + 8, 296); rr(x, X - 6, down ? 270 : 214, 34, 14, 4, .62); };
SCENE.add("tiny", {
  w:5900, standStart:410, standEnd:END - 30, name:"KITCHEN COUNTER",   // the counter runs from the fridge's side (x 400) to its end
  floorAt(x, {sink}){
    if (x >= sink.x0 && x <= sink.x1) return sink.y;
    if (x >= END) return x >= END + 4 ? 404 : H + 80;
    if (x < 400) return H + 80;   // in front of the fridge door: nothing to stand on
    return FL;
  },
  // Physical tops wider than a staging zone, or without a scene of their own.
  ledges:[
    {id:"spice", x0:2370, x1:2740, y:104}, {id:"spice", x0:2370, x1:2740, y:214},
    {id:"sponge", x0:4810, x1:4930, y:296}, {id:"bagtop", x0:660, x1:900, y:212},
    {id:"toaster", x0:1040, x1:1272, y:166}, {id:"house", x0:1800, x1:1980, y:196},
    {id:"micro", x0:3170, x1:3620, y:40}, {id:"jar", x0:3642, x1:3938, y:44},
    {id:"salt", x0:4690, x1:4780, y:140},
    {id:"cake", x0:3196, x1:3584, y:236, feast:1}, {id:"caketop", x0:3264, x1:3516, y:172, feast:1}
  ],
  zones:[
    {id:"fridge", name:"FRIDGE DOOR", x0:410, x1:570, y:FL, holds:[357, 262]},   // on the counter beside it; holds: where climbers go up (the handle, the magnet under the recipe card)
    {id:"bread", name:"BREAD BAG", x0:610, x1:980, y:FL, in:{x:780, y:236, w:150}},
    {id:"bagtop", name:"TOP OF THE BREAD BAG", x0:700, x1:900, y:212, only:1},
    {id:"toaster", name:"TOASTER", x0:1030, x1:1300, y:FL, in:{x:1110, y:166, w:38}},   // in: where something goes in (stage.js "into")
    {id:"knives", name:"KNIFE BLOCK", x0:1330, x1:1500, y:FL},
    {id:"cereal", name:"CEREAL BOX", x0:1540, x1:1760, y:FL},
    {id:"house", name:"EMPTY CEREAL BOX", x0:1810, x1:1960, y:FL, in:{x:1890, y:262, w:120}},
    {id:"corn", name:"SUGAR BOWL", x0:2010, x1:2300, y:FL, in:{x:2150, y:202, w:116}},
    {id:"spice", name:"SPICE RACK", x0:2380, x1:2730, y:214},
    {id:"cup", name:"TEACUP", x0:2370, x1:2740, y:FL, in:{x:2560, y:226, w:92}},
    {id:"mug", name:"COFFEE MUG", x0:2790, x1:3140, y:FL, in:{x:2902, y:122, w:96}},
    {id:"micro", name:"MICROWAVE", x0:3180, x1:3600, y:FL},
    {id:"jar", name:"COOKIE JAR", x0:3640, x1:3950, y:FL, in:{x:3790, y:58, w:124}},
    {id:"stove", name:"STOVE", x0:4010, x1:4630, y:FL},
    {id:"salt", name:"SALT SHAKER", x0:4670, x1:4800, y:FL},   // centred on the painted shaker (4690-4780)
    {id:"sponge", name:"SPONGE", x0:4840, x1:4900, y:296},
    {id:"sink", name:"SINK", x0:4960, x1:5420, y:372, only:1, in:{x:5160, y:372, w:60, drain:1}},
    {id:"tape", name:"TAPE ROLL", x0:5460, x1:5600, y:FL},
    {id:"cake", name:"BIRTHDAY CAKE", x0:3200, x1:3580, y:FL, only:1, feast:1},   // only there for the Feast (live draws it)
    {id:"caketop", name:"TOP OF THE CAKE", x0:3290, x1:3490, y:172, only:1, feast:1},
    {id:"edge", name:"COUNTER EDGE", x0:5600, x1:5670, y:FL, in:{x:END + 4, y:FL, off:1}},
  ],
  paint(x, L){
    const a = L.amb, W = this.w;
    // tiled wall, the cabinets' underside and the light strip
    box(x, .04, 0, 0, W, CT);
    for (let ty = 70, row = 0; ty < CT - 2; ty += 36, row++) for (let tx = (row % 2) * -42; tx < W; tx += 84)
      vgrad(x, tx + 3, ty + 3, tx + 81, Math.min(CT - 2, ty + 33), .16 + .07 * a, .11 + .05 * a);
    vgrad(x, 0, 0, W, 62, .14, .2); for (let cx = 0; cx < W; cx += 300) { box(x, .04, cx, 0, cx + 5, 62); rr(x, cx + 250, 26, 8, 22, 3, .46); }
    box(x, .92, 0, 62, W, 66);
    const lg = x.createLinearGradient(0, 66, 0, 170); lg.addColorStop(0, "rgba(255,255,255,.16)"); lg.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = lg; x.fillRect(0, 66, W, 104);
    // the counter, ending at 5720; the sink is cut into it
    vgrad(x, 0, CT, 5720, CT + 36, .4 + .1 * a, .32 + .08 * a); box(x, .56, 0, CT - 2, 5720, CT + 1);
    vgrad(x, 0, CT + 36, 5720, H, .16, .07); box(x, .46, 0, CT + 36, 5720, CT + 39);
    for (let cx = 120; cx < 5700; cx += 320) { box(x, .04, cx, CT + 40, cx + 3, H); rr(x, cx - 70, CT + 52, 50, 6, 3, .4); }
    // the fridge door, side on at the left end: a wall with a handle, magnets low enough to pry off, a recipe card
    vgrad(x, 0, -10, 400, H, .34, .26); box(x, .14, 386, -10, 400, H); box(x, .5, 8, -10, 12, H);
    rr(x, 348, 40, 18, 250, 8, .6);
    for (const [mx, my, k] of [[70, 262, 0], [170, 288, 1], [260, 250, 2], [120, 96, 3]]) k % 2 ? circ(x, mx, my, 20, .62) : rr(x, mx - 26, my - 16, 52, 32, 6, .58);
    rr(x, 160, 110, 130, 110, 4, .56); for (let i = 0; i < 5; i++) box(x, .3, 176, 128 + i * 16, 276 - i * 14, 132 + i * 16);   // the recipe card
    rr(x, 214, 100, 22, 22, 6, .5);
    // the bread bag, lying on its side, with its twist tie; you can stand on top
    poly(x, [[600, FL], [610, 230], [660, 206], [900, 210], [930, 244], [940, FL]], .46);
    for (let i = 0; i < 5; i++) ell(x, 670 + i * 52, 248, 26, 34, .58); box(x, .3, 610, 300, 940, 306);
    poly(x, [[930, 244], [980, 226], [992, 250], [940, 262]], .42); ln(x, 940, 232, 940, 270, 6, .72);
    // toaster, with its lever (pulled down by a line: L.haz toast); the slots are a hazard
    rg(x, 1040, 168, 232, 156, [30, 30, 8, 8], .52, .26); box(x, .64, 1074, 188, 1084, 300); box(x, .56, 1230, 188, 1235, 300);
    x.fillStyle = hz(.46); x.fillRect(1082, 160, 76, 14); x.fillRect(1174, 160, 76, 14);
    circ(x, 1155, 272, 13, .42); box(x, .14, 1044, 316, 1268, 324);
    // knife block: the blades are a hazard
    poly(x, [[1320, FL], [1360, 150], [1500, 150], [1510, FL]], .36);
    for (let i = 0; i < 4; i++) { const kx = 1370 + i * 32; rr(x, kx, 70 - i * 6, 22, 82 + i * 6, 6, .2); }
    rr(x, 1300, 318, 60, 12, 5, .3); x.fillStyle = hz(.66); x.beginPath(); x.moveTo(1360, 318); x.lineTo(1500, 320); x.lineTo(1480, 330); x.lineTo(1360, 330); x.fill();   // a knife left out on the counter
    // the cereal box standing (taller than the room) and an empty one lying on its side, open toward us
    vgrad(x, 1540, -10, 1770, 324, .42, .32); box(x, .24, 1770, -10, 1800, 324); circ(x, 1655, 110, 58, .58); circ(x, 1655, 110, 40, .3);
    ell(x, 1655, 238, 72, 26, .58); box(x, .4, 1583, 212, 1727, 238); for (let i = 0; i < 9; i++) ell(x, 1603 + i * 13, 208 - hash(i) * 8, 9, 5, .66);
    for (let i = 0; i < 5; i++) box(x, .58, 1556, 140 + i * 12, 1590, 144 + i * 12);   // the nutrition label: handholds
    rr(x, 1800, 196, 180, 128, 4, .44); rr(x, 1812, 208, 156, 112, 2, .07); box(x, .3, 1812, 208, 1968, 214);
    for (let i = 0; i < 6; i++) ell(x, 1830 + hash(i * 5) * 120, 316 - hash(i) * 4, 12, 4, .5);   // a few flakes inside
    // the sugar bowl (the Cornucopia): sugar heaped over the rim, a spoon in it, its lid on the counter beside it
    ell(x, 2150, 206, 118, 26, .62);
    rg(x, 2034, 200, 232, 126, [8, 8, 70, 70], .58, .34); box(x, .48, 2052, 238, 2248, 246); ell(x, 2150, 201, 116, 8, .66);
    ln(x, 2188, 116, 2238, 214, 9, .54); ell(x, 2182, 112, 13, 18, .6, -.5);
    for (const [cx, cy] of [[1990, 312], [2278, 316], [2300, 320]]) { rr(x, cx, cy, 15, 15, 2, .62); box(x, .46, cx, cy + 11, cx + 15, cy + 15); }
    // spice rack on the wall: two shelves; people stand on the lower one
    for (const sy of [104, 214]) { box(x, .5, 2370, sy, 2740, sy + 10); box(x, .3, 2370, sy + 10, 2740, sy + 14); }
    box(x, .4, 2370, 44, 2378, 228); box(x, .4, 2732, 44, 2740, 228);
    for (let i = 0; i < 5; i++) { const jx = 2388 + i * 70; rr(x, jx, 22, 46, 82, 5, .46); rr(x, jx - 2, 14, 50, 14, 3, .56); box(x, .3, jx + 8, 48, jx + 38, 62); }
    for (let i = 0; i < 2; i++) { const jx = 2400 + i * 230; rr(x, jx, 132, 46, 82, 5, .46); rr(x, jx - 2, 124, 50, 14, 3, .62); }
    // the teacup on its coaster, under the rack
    rr(x, 2420, 322, 280, 12, 4, .56);
    poly(x, [[2468, 226], [2652, 226], [2626, 316], [2494, 316]], .5); ell(x, 2560, 226, 92, 10, .62); ell(x, 2560, 227, 84, 6, .12);
    x.strokeStyle = gy(.48); x.lineWidth = 12; x.beginPath(); x.ellipse(2652, 262, 22, 28, 0, -Math.PI / 2, Math.PI / 2); x.stroke();
    // coffee mug: the coffee is hot (a hazard), a tea bag lies beside it
    rg(x, 2800, 120, 204, 204, [6, 6, 26, 26], .44, .3); box(x, .56, 2800, 156, 3004, 172);
    x.strokeStyle = gy(.42); x.lineWidth = 20; x.beginPath(); x.ellipse(3010, 216, 36, 52, 0, -Math.PI / 2, Math.PI / 2); x.stroke();
    ell(x, 2902, 120, 102, 9, .56); x.fillStyle = hz(.5); x.beginPath(); x.ellipse(2902, 121, 94, 7, 0, 0, 7); x.fill();
    rr(x, 3070, 296, 56, 38, 6, .5); ln(x, 3098, 296, 3110, 250, 2, .5); rr(x, 3104, 236, 16, 14, 2, .6);   // tea bag
    // microwave (its clock is drawn live)
    rg(x, 3170, 40, 450, 290, 10, .4, .3); rr(x, 3190, 70, 310, 220, 8, .08); rr(x, 3200, 80, 290, 200, 6, .14); for (let i = 0; i < 6; i++) box(x, .2, 3210, 96 + i * 30, 3480, 98 + i * 30);
    box(x, .3, 3512, 60, 3516, 310); rr(x, 3530, 76, 72, 30, 4, .06); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) rr(x, 3534 + c * 22, 130 + r * 26, 16, 16, 3, .5); rr(x, 3530, 244, 72, 30, 4, .56);
    // cookie jar: big, glass, cookies inside, the lid on top
    rg(x, 3650, 60, 280, 270, [40, 40, 20, 20], .3, .22); for (let i = 0; i < 9; i++) { const cy = 314 - i * 22 - (i > 5 ? 0 : 0), cx = 3790 + (i % 2 ? 26 : -18); ell(x, cx, cy, 96, 13, .52); for (let k = 0; k < 4; k++) circ(x, cx - 60 + k * 38 + (i % 2) * 12, cy - 4, 4, .24); }
    box(x, .6, 3666, 80, 3672, 300); rr(x, 3642, 44, 296, 18, 8, .5); ell(x, 3790, 36, 26, 14, .6);
    // stove: the cooktop is flush with the counter; two burner grates (a hazard), knobs on the front
    vgrad(x, 4000, CT, 4640, CT + 18, .5, .42); vgrad(x, 4000, CT + 18, 4640, H, .2, .12); for (let k = 0; k < 4; k++) circ(x, 4090 + k * 156, 352, 16, .5);
    rr(x, 4000, 150, 640, 120, 6, .24); rr(x, 4250, 180, 140, 46, 4, .06);
    for (const bx of [4150, 4470]) { x.fillStyle = hz(.5); x.fillRect(bx - 120, 316, 240, 10); for (let k = -3; k <= 3; k++) x.fillRect(bx + k * 34 - 5, 298, 10, 20); }
    // salt shaker
    rg(x, 4690, 160, 90, 170, [24, 24, 8, 8], .36, .28); rr(x, 4686, 140, 98, 30, [30, 30, 4, 4], .6); for (let i = 0; i < 5; i++) circ(x, 4710 + i * 13, 150, 3, .1);
    // sponge on the counter by the sink
    rg(x, 4810, 296, 120, 12, 3, .36, .3); rg(x, 4810, 306, 120, 24, 4, .56, .46); for (let i = 0; i < 10; i++) ell(x, 4820 + hash(i * 7) * 100, 313 + hash(i * 3) * 13, 3 + hash(i) * 3, 2, .34);
    // the sink: cut into the counter, water in the basin, the drain, the faucet arching over
    box(x, .02, 4950, CT, 5430, H); box(x, .5, 4950, CT, 4962, H); box(x, .5, 5418, CT, 5430, H);
    vgrad(x, 4962, 368, 5418, H, .3, .24); for (let i = 0; i < 5; i++) box(x, .44, 4990 + i * 90, 372, 5030 + i * 90, 374);
    ell(x, 5160, 392, 26, 5, .06);
    x.strokeStyle = gy(.5); x.lineWidth = 26; x.beginPath(); x.moveTo(5370, CT); x.lineTo(5370, 70); x.quadraticCurveTo(5370, 20, 5230, 20); x.lineTo(5210, 60); x.stroke();
    // a roll of tape and a rubber band near the edge
    x.strokeStyle = gy(.52); x.lineWidth = 22; x.beginPath(); x.arc(5510, 268, 54, 0, 7); x.stroke(); circ(x, 5510, 268, 32, .1);
    x.strokeStyle = gy(.72); x.lineWidth = 9; x.beginPath(); x.ellipse(5560, 318, 40, 15, -.12, 0, 7); x.stroke();   // the rubber band: thick and bright enough to survive the readout
    // past the edge: a kitchen chair pulled up to the counter (Biscuit sleeps on its seat, live), the floor far below
    vgrad(x, 5720, CT, W, H, .03, .01); x.fillStyle = hz(.5); x.fillRect(5706, CT - 4, 14, 44);   // the edge itself
    vgrad(x, 5720, 360, W, H, .1, .16); box(x, .3, 5724, 404, W, 418); box(x, .22, 5880, 120, 5896, 404);   // the chair's seat and back
    for (let i = 0; i < 60; i++) { const cx = hash(i * 13) * 5700, cy = 318 + hash(i * 7) * 24; if (cx > 4950 && cx < 5430) continue; box(x, .52 + hash(i) * .14, cx, cy, cx + 3, cy + 2); }
    grain(x, W, .03);
  },
  live(x, t, L){
    const W = this.w, haz = L.haz || [], has = k => haz.find(h => h.kind === k);
    // the microwave clock
    const c = (L.clock || "3:14").replace(/[^0-9]/g, "").slice(-4); glow(x, 3566, 91, 60, .14); seg7(x, c, 3534 + (4 - c.length) * 15, 80, 20, .9);
    // the toaster: lever down and red slots while it toasts (L.haz toast), then it pops
    const ts = has("toast"), tu = ts ? t - ts.t0 : -1;
    lever(x, 1268, ts && tu < 1.6);
    if (ts && tu < 1.6) { x.fillStyle = hz(.75 + .15 * Math.sin(t * 9)); x.fillRect(1082, 164, 76, 10); x.fillRect(1174, 164, 76, 10); glow(x, 1160, 166, 70, .18); }
    if (ts && ts.bread && tu >= 1.6) { const up = Math.min(1, (tu - 1.6) / .2), ty = 166 - up * 62; for (const sx of [1088, 1180]) { rr(x, sx, ty, 64, 172 - ty, [10, 10, 0, 0], .5); box(x, .36, sx, ty, sx + 64, ty + 5); } }
    // the Feast: a two-tier birthday cake in front of the microwave, frosting drips and lit candles
    if (L.feast) { rr(x, 3196, 236, 388, 98, 10, .62); rr(x, 3264, 172, 252, 66, 10, .7); box(x, .86, 3196, 232, 3584, 246); box(x, .9, 3264, 168, 3516, 180);
      for (let i = 0; i < 9; i++) { const dx = 3210 + i * 44, dl = 12 + hash(i) * 22; rr(x, dx, 244, 14, dl, 7, .86); }
      for (const [cx2, k] of [[3318, 0], [3390, 1], [3462, 2]]) { box(x, .5, cx2 - 5, 112, cx2 + 5, 170); x.fillStyle = hz(.8 + .15 * Math.sin(t * 8 + k)); x.beginPath(); x.ellipse(cx2, 100, 6, 12, 0, 0, 7); x.fill(); glow(x, cx2, 100, 30, .18); }
      for (let i = 0; i < 14; i++) box(x, .95, 3280 + hash(i * 5) * 220, 182 + hash(i * 3) * 40, 3286 + hash(i * 5) * 220, 185 + hash(i * 3) * 40); }
    // the coffee steams; the faucet drips
    steam(x, 2850, 112, 86, t, 3, 46);
    { const u = (t % 1.6) / 1.6; ell(x, 5212, 64 + u * 300, 4, 6, .7); }
    // the burners, when a line turns them on
    if (has("burner")) for (const bx of [4150, 4470]) { x.fillStyle = hz(.8 + .12 * Math.sin(t * 7 + bx)); x.fillRect(bx - 120, 318, 240, 8); glow(x, bx, 318, 110, .22); }
    // Biscuit: curled up asleep on the chair, back and ears just over the counter edge, until the cat event (or a line wakes it)
    const awake = L.ev === 1 || has("paw") || has("cat");
    if (L.ev !== 1) { x.fillStyle = hz(.5); x.beginPath(); x.ellipse(5930, 404, 150, 112, 0, Math.PI, 0); x.fill();   // the curled-up body
      for (let k = 0; k < 4; k++) { x.strokeStyle = hz(.3); x.lineWidth = 9; x.beginPath(); x.arc(5930, 404, 70 + k * 22, Math.PI * 1.15, Math.PI * 1.6); x.stroke(); }   // stripes
      const hy = awake ? 300 : 352; x.fillStyle = hz(.56); x.beginPath(); x.ellipse(5842, hy, 50, 40, 0, 0, 7); x.fill();   // the head, raised when awake
      poly(x, [[5804, hy - 22], [5812, hy - 70], [5836, hy - 34]], .56, hz); poly(x, [[5852, hy - 36], [5876, hy - 72], [5884, hy - 22]], .56, hz);   // ears
      if (awake) for (const ex of [5826, 5860]) { ell(x, ex, hy - 4, 8, 9, .95); ell(x, ex, hy - 4, 2.5, 8, .1); }   // wide awake
      else { x.strokeStyle = hz(.25); x.lineWidth = 3; for (const ex of [5826, 5860]) { x.beginPath(); x.arc(ex, hy - 4, 7, .2, Math.PI - .2); x.stroke(); } } }   // eyes shut
    const frosting = has("frosting");
    if (frosting) {
      const u = Math.min(1, (t - frosting.t0) / .8), px = frosting.x + (1 - u) * 85;
      for (let i = 0; i < 7; i++) {
        const dy = Math.max(0, 1 - u * 1.4) * (75 + i * 5);
        ell(x, px + (i - 3) * 14, FL - 4 - dy, 23 + 10 * u, 10 + 14 * Math.sin(u * Math.PI), .82);
      }
    }
    const pw = has("paw"); if (pw) { const ox = L.ev === 1 ? (L.catX ?? W - 60) - 80 : 5830, u = Math.min(1, (t - pw.t0) / .9), r = u < .5 ? u / .5 : 1 - (u - .5) / .5, px = ox - r * Math.max(0, ox - pw.x - 40);   // from the edge, or from Biscuit on the counter
      x.fillStyle = hz(.5); x.beginPath(); x.roundRect(px, FL - 34 - r * 30, ox + 10 - px, 30, 14); x.fill(); x.beginPath(); x.ellipse(px, FL - 20 - r * 30, 22, 16, 0, 0, 7); x.fill(); }
    if (L.ev === 0 || L.vacOn) { const vx = L.vacX ?? 300;   // the robot vacuum the Gamemakers set loose on the counter
      x.fillStyle = hz(.5); x.beginPath(); x.roundRect(vx - 120, 278, 240, 52, 26); x.fill(); box(x, .66, vx - 112, 292, vx + 112, 297); circ(x, vx + 70, 289, 7, .95); glow(x, vx + 70, 289, 30, .2);
      const an = t * 9; ln(x, vx - 110, 326, vx - 110 + Math.cos(an) * 28, 326 + Math.sin(an) * 5, 4, .6); }
    if (L.ev === 1) cat(x, L.catX ?? 4760, FL, L.catHunt || has("paw") ? "pounce" : "walk", t, L.catStep ? 1 : 0);   // Biscuit on the counter: prowls, crouches when it goes after someone
  }
});
}

// Biscuit the cat, whole, cartoon style, in hazard orange. Local coords: origin at its feet centre, facing left, k = scale.
// One round front-facing head (from the sitting pose Jaz liked) on a compact bean body with short thick legs, far legs darker.
// look: "walk" (step 0-1 walks it), "pounce" (chest low, rear up, hind legs coiled, tail out straight), "sit".
function cat(x, cx, fy, look, t, step = 0, k = .6){
  x.save(); x.translate(cx, fy); x.scale(k, k); x.lineCap = x.lineJoin = "round";
  const F = (v, f) => { x.fillStyle = hz(v); x.beginPath(); f(); x.fill(); }, S = (v, w, f) => { x.strokeStyle = hz(v); x.lineWidth = w; x.beginPath(); f(); x.stroke(); };
  const E = (v, ex, ey, rx, ry, rot = 0) => F(v, () => x.ellipse(ex, ey, rx, ry, rot, 0, 7));
  const stripes = (cxb, cyb, rx, ry, rot, n) => { x.save(); x.beginPath(); x.ellipse(cxb, cyb, rx, ry, rot, 0, 7); x.clip();
    for (let i = 0; i < n; i++) { const sx = cxb - rx * .55 + i * rx * 1.1 / (n - 1); S(.3, 16, () => { x.moveTo(sx - 10, cyb - ry); x.quadraticCurveTo(sx + 14, cyb, sx - 4, cyb + ry * .55); }); } x.restore(); };
  const head = (hx, hy, wide) => {   // ears, head, muzzle, eyes (slits, or round when about to pounce); no whiskers: the readout turns them into a stick
    F(.5, () => { x.moveTo(hx - 66, hy - 30); x.lineTo(hx - 58, hy - 116); x.lineTo(hx - 14, hy - 58); }); F(.5, () => { x.moveTo(hx + 4, hy - 60); x.lineTo(hx + 44, hy - 118); x.lineTo(hx + 62, hy - 30); });
    F(.3, () => { x.moveTo(hx - 54, hy - 44); x.lineTo(hx - 52, hy - 92); x.lineTo(hx - 28, hy - 58); });
    E(.3, hx - 6, hy + 64, 64, 13); E(.85, hx - 22, hy + 80, 13, 13);   // collar and bell (a line jingles it)
    E(.56, hx, hy, 84, 70); E(.64, hx - 46, hy + 22, 40, 28);
    F(.2, () => { x.moveTo(hx - 80, hy + 8); x.lineTo(hx - 66, hy + 8); x.lineTo(hx - 73, hy + 18); });
    for (const ex of [hx - 50, hx + 6]) { ell(x, ex, hy - 14, 15, 17, .95); ell(x, ex - 3, hy - 14, wide ? 9 : 3.5, 14, .08); }
  };
  const leg = (v, pts) => { S(v, 40, () => pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b))); const [px, py] = pts[pts.length - 1]; E(v + .06, px - 8, py + 2, 26, 13); };
  if (look === "walk") {
    const sw = i => step ? Math.sin(t * 6 + i * Math.PI) : 0, up = i => Math.max(0, sw(i)) * 16, bob = step ? Math.abs(Math.sin(t * 6)) * 6 : 0;
    x.translate(0, -bob);
    S(.42, 26, () => { x.moveTo(190, -170); x.bezierCurveTo(280, -190, 230, -300, 270, -350 - 10 * Math.sin(t * 2)); });   // tail up, hooked tip
    leg(.32, [[150, -140], [176 + sw(1) * 26, -70 - up(1)], [150 + sw(1) * 30, -14 - up(1)]]); leg(.32, [[-70, -140], [-76 + sw(0) * 28, -14 - up(0)]]);   // far hind, far front
    const body = () => { x.beginPath(); x.moveTo(-120, -215); x.bezierCurveTo(-150, -180, -140, -110, -90, -100);   // deep chest
      x.bezierCurveTo(-30, -95, 30, -125, 80, -120); x.bezierCurveTo(120, -115, 150, -100, 185, -105);   // belly tucks up at the waist, then the haunch
      x.bezierCurveTo(230, -115, 235, -200, 195, -215); x.bezierCurveTo(130, -225, 60, -205, 0, -215); x.bezierCurveTo(-40, -225, -90, -245, -120, -215); x.closePath(); };   // round rump, back dips, shoulder bump
    body(); x.fillStyle = hz(.48); x.fill();
    x.save(); body(); x.clip(); for (let i = 0; i < 5; i++) { const sx = -20 + i * 50; S(.3, 16, () => { x.moveTo(sx - 10, -240); x.quadraticCurveTo(sx + 14, -180, sx - 4, -140); }); } x.restore();   // tabby stripes over the back
    leg(.46, [[130, -130], [160 + sw(0) * 26, -66 - up(0)], [132 + sw(0) * 30, -14 - up(0)]]); leg(.46, [[-50, -130], [-56 + sw(1) * 28, -14 - up(1)]]);   // near hind (hock bends back), near front
    head(-120, -270, false);
  } else if (look === "pounce") {
    const fl = Math.sin(t * 8) * 14;
    S(.42, 24, () => { x.moveTo(210, -150); x.quadraticCurveTo(300, -160, 380, -140 + fl); });   // tail straight back, tip twitching
    leg(.32, [[-60, -80], [-120, -100], [-160, -14]]);   // far front leg, elbow up
    E(.36, 176, -14, 56, 15); E(.48, 50, -110, 150, 58, -.22); E(.5, 150, -92, 70, 80, -.3); E(.5, -70, -90, 74, 58); stripes(50, -110, 150, 58, -.22, 5);   // back foot, body (rear up), coiled haunch, chest down
    E(.44, 184, -16, 60, 17);   // near back foot flat under the haunch, ready to spring
    leg(.46, [[-40, -70], [-100, -90], [-130, -14]]);   // near front leg, elbow up
    head(-150, -150, true);   // head low, eyes wide
  } else {   // sit
    S(.42, 26, () => { x.moveTo(150, -30); x.quadraticCurveTo(150, 10, 20, 2); x.quadraticCurveTo(-120, -6, -150, -30 - 10 * Math.sin(t * 2)); });
    E(.46, 70, -100, 120, 100); E(.48, 10, -220, 110, 170, -.12); stripes(10, -220, 110, 170, -.12, 5);
    for (const [v, lx] of [[.4, -60], [.48, -6]]) { S(v, 44, () => { x.moveTo(lx, -260); x.lineTo(lx - 6, -18); }); E(v + .06, lx - 12, -14, 30, 15); }
    head(-40, -400, false);
  }
  x.restore();
}

/* ---------- Dinosaur Island ---------- */
function rex(x, cx, fy, step, jaw){
  x.fillStyle = gy(.4); x.strokeStyle = gy(.4); x.lineCap = "round"; x.lineWidth = 22;
  for (const s of [step, -step]) { x.beginPath(); x.moveTo(cx + 10, fy - 120); x.lineTo(cx + 10 + s * 22, fy - 60); x.lineTo(cx + s * 30, fy - 6); x.stroke(); }
  x.beginPath(); x.ellipse(cx + 10, fy - 142, 72, 46, -.2, 0, 7); x.fill();
  x.beginPath(); x.moveTo(cx + 60, fy - 166); x.quadraticCurveTo(cx + 170, fy - 152, cx + 260, fy - 106); x.quadraticCurveTo(cx + 160, fy - 118, cx + 60, fy - 112); x.fill();
  x.beginPath(); x.moveTo(cx - 30, fy - 176); x.quadraticCurveTo(cx - 60, fy - 214, cx - 96, fy - 214); x.lineTo(cx - 40, fy - 128); x.fill();
  x.save(); x.translate(cx - 96, fy - 214);
  x.beginPath(); x.roundRect(-72, -28, 92, 40, [20, 10, 6, 10]); x.fill();
  x.rotate(jaw); x.beginPath(); x.roundRect(-66, 8, 78, 16, [4, 4, 10, 10]); x.fill();
  x.restore();
  for (let k = 0; k < 4; k++) ln(x, cx - 20 + k * 30, fy - 176 + k * 6, cx - 4 + k * 30, fy - 112 + k * 4, 6, .26);
  circ(x, cx - 128, fy - 230, 5, .9);
  x.strokeStyle = gy(.4); x.lineWidth = 7; x.beginPath(); x.moveTo(cx - 40, fy - 142); x.lineTo(cx - 58, fy - 122); x.lineTo(cx - 50, fy - 112); x.stroke();
}
SCENE.add("dino", {
  w:2000, floor:346, name:"DINOSAUR ISLAND",
  zones:[
    {id:"beach", name:"BEACH", x0:300, x1:520, y:344},
    {id:"corn", name:"SUPPLY CRATE", x0:640, x1:880, y:344},
    {id:"tar", name:"TAR PITS", x0:980, x1:1150, y:346},
    {id:"ferns", name:"FERN GROVE", x0:1240, x1:1440, y:344},
    {id:"nest", name:"NEST", x0:1530, x1:1670, y:344},
    {id:"cliff", name:"CLIFFS", x0:1790, x1:1950, y:246}
  ],
  paint(x, L){
    const a = L.amb, W = this.w;
    sky(x, W, 300, L);
    poly(x, [[1150, 300], [1432, 74], [1568, 74], [1860, 300]], .22 + .06 * a);
    for (let i = 0; i < 7; i++) { const tx = 1442 + i * 18; poly(x, [[tx, 80], [tx + 7, 80], [1240 + i * 92, 300], [1214 + i * 92, 300]], .32 + .06 * a); }
    ell(x, 1500, 76, 70, 7, .72);
    treeline(x, W, 300, a);
    // the brachiosaurus browses above the treeline (its head moves in live)
    x.strokeStyle = gy(.34 + .06 * a); x.lineWidth = 30; x.lineCap = "round"; x.beginPath(); x.moveTo(1520, 300); x.quadraticCurveTo(1490, 190, 1404, 138); x.stroke();
    vgrad(x, 0, 286, 380, H, .2 + .06 * a, .1 + .04 * a);
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, gy(.46 + .1 * a)); g.addColorStop(.36, gy(.42 + .08 * a)); g.addColorStop(.5, gy(.32 + .06 * a)); g.addColorStop(1, gy(.3 + .06 * a));
    x.fillStyle = g; x.beginPath(); x.moveTo(150, H); x.quadraticCurveTo(220, 330, 380, 328); x.lineTo(W, 324); x.lineTo(W, H); x.closePath(); x.fill();
    for (let i = 0; i < 30; i++) { const px = 420 + hash(i * 3) * 1500, py = 352 + hash(i * 5) * 40; box(x, .2, px, py, px + 14, py + 3); }
    const palm = (bx, by, h, lean) => { x.strokeStyle = gy(.36 + .08 * a); x.lineWidth = 11; x.lineCap = "round"; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + lean * .3, by - h * .6, bx + lean, by - h); x.stroke();
      const tx = bx + lean, ty = by - h; x.lineWidth = 7; x.strokeStyle = gy(.32 + .08 * a);
      for (let k = 0; k < 7; k++) { const an = -Math.PI * (.04 + k * .153); x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(tx + Math.cos(an) * 36, ty + Math.sin(an) * 40, tx + Math.cos(an) * 72, ty + Math.sin(an) * 22 + 30); x.stroke(); } };
    palm(236, 334, 170, 40); palm(560, 332, 140, -26); palm(1180, 330, 120, 20);
    // the supply crates (the Cornucopia)
    const crate = (cx, cy, w, h, l) => { box(x, l, cx, cy, cx + w, cy + h); x.strokeStyle = gy(l - .16); x.lineWidth = 4; x.strokeRect(cx + 2, cy + 2, w - 4, h - 4);
      x.beginPath(); x.moveTo(cx + 4, cy + 4); x.lineTo(cx + w - 4, cy + h - 4); x.stroke(); box(x, l + .12, cx, cy, cx + w, cy + 3); };
    crate(676, 262, 98, 82, .5); crate(780, 280, 72, 64, .46); crate(696, 198, 70, 64, .44);
    ln(x, 690, 198, 760, 344, 2, .62); ln(x, 776, 262, 700, 344, 2, .62);
    // tar pits, with something's ribs sticking out
    for (const [px, pw] of [[1012, 70], [1112, 44]]) { ell(x, px, 350, pw, 10, .02); ell(x, px - pw * .3, 347, pw * .4, 2.5, .36); }
    x.strokeStyle = gy(.6); x.lineWidth = 4; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(1040 + k * 12, 352, 15 - k * 2, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
    // fern grove
    const fern = (bx, by, s, l) => { x.strokeStyle = gy(l); x.lineWidth = 3;
      for (let k = -3; k <= 3; k++) { const an = -Math.PI / 2 + k * .32, ex = bx + Math.cos(an) * 60 * s + k * 6, ey = by + Math.sin(an) * 70 * s + 18 * s;
        x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + Math.cos(an) * 40 * s, by + Math.sin(an) * 60 * s - 10, ex, ey); x.stroke();
        for (let j = 1; j < 6; j++) { const u = j / 6, px = bx + (ex - bx) * u, py = by + (ey - by) * u - 14 * s * Math.sin(u * Math.PI); ln(x, px, py, px + 9 * s, py + 7 * s, 2.5, l); ln(x, px, py, px - 9 * s, py + 7 * s, 2.5, l); } } };
    for (const [fx, s] of [[1190, .8], [1250, 1.2], [1336, .9], [1424, 1.3]]) fern(fx, 344, s, .4 + .1 * a);
    // the nest. Do not touch the eggs.
    ell(x, 1600, 342, 66, 12, .36); x.strokeStyle = gy(.48); x.lineWidth = 2.5;
    for (let k = 0; k < 14; k++) { x.beginPath(); x.moveTo(1540 + k * 9, 336 + hash(k) * 8); x.lineTo(1560 + k * 8, 346 - hash(k * 3) * 8); x.stroke(); }
    for (let k = 0; k < 5; k++) { const ex = 1562 + k * 19, ey = 326 - (k % 2) * 4; ell(x, ex, ey, 9, 12, .62); ell(x, ex - 3, ey - 4, 3, 4, .66);
      for (let j = 0; j < 3; j++) circ(x, ex - 4 + hash(k * 5 + j) * 8, ey - 4 + hash(k + j * 7) * 10, 1.3, .4); }
    // cliffs, banded rock
    x.save(); x.beginPath(); [[1720, H], [1742, 300], [1772, 252], [1800, 246], [1950, 244], [1990, 250], [W, 252], [W, H]].forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py)); x.closePath();
    x.fillStyle = gy(.34 + .08 * a); x.fill(); x.clip();
    for (let k = 0; k < 7; k++) box(x, .24 + (k % 2) * .1 + .04 * a, 1700, 262 + k * 20, W, 270 + k * 20);
    box(x, .5 + .1 * a, 1700, 244, W, 250); x.restore();
    for (let k = 0; k < 5; k++) ln(x, 1764 + k * 34, 252, 1768 + k * 34, 290 + hash(k) * 44, 3, .14);
    grain(x, W, .03);
  },
  live(x, t, L){
    const W = this.w, et = L.et || 0;
    for (let k = 0; k < 4; k++) { const y = 302 + k * 20, o = (t * (26 + k * 8) + k * 40) % 120; x.strokeStyle = gy(.56 - k * .05); x.lineWidth = 3.5; x.beginPath();
      for (let xx = -120 + o; xx < 330 - k * 34; xx += 60) { x.moveTo(xx, y); x.quadraticCurveTo(xx + 15, y - 5, xx + 30, y); } x.stroke(); }
    for (let i = 0; i < 9; i++) { const k = (t * .06 + i / 9) % 1; circ(x, 1500 + k * 260 + Math.sin(i * 3 + t * .3) * 14, 66 - k * 62, 14 + k * 30, .3 + (1 - k) * .12); }
    const sw = Math.sin(t * .4) * 5; ell(x, 1396 + sw, 132, 28, 13, .36 + .06 * L.amb, -.15); circ(x, 1384 + sw, 126, 2.6, .66);
    const pt = (t * 38) % (W + 400) - 200, fl = Math.sin(t * 5) * 8; x.strokeStyle = gy(.08); x.lineWidth = 5; x.beginPath(); x.moveTo(pt - 26, 110 + fl); x.lineTo(pt, 118); x.lineTo(pt + 26, 110 + fl); x.stroke();
    const rp = t % 14; if (rp < 4) for (let i = 0; i < 3; i++) { const rx = W + 60 - rp * 620 + i * 46, ry = 336, st = Math.sin(t * 22 + i) * 4;
      ell(x, rx, ry - 14, 16, 7, .08, .15); circ(x, rx - 16, ry - 22, 6, .08); ln(x, rx + 12, ry - 12, rx + 34, ry - 20, 4, .08); ln(x, rx - 4, ry - 8, rx - 6 + st, ry, 3, .08); ln(x, rx + 6, ry - 8, rx + 6 - st, ry, 3, .08); }
    for (let i = 0; i < 3; i++) { const k = (t * .7 + i * .37) % 1; if (k < .5) circ(x, 990 + i * 40, 348 - k * 6, 2 + k * 5, .4); }
    glow(x, 1500, 74, 60 + Math.sin(t * 2) * 8, .16);
    if (L.ev === 0) { // the volcano erupts
      shade(x, W, .16);
      for (let i = 0; i < 16; i++) { const k = (t * .55 + hash(i)) % 1, vx = (hash(i * 7) - .5) * 300, h = 130 + hash(i * 3) * 70; circ(x, 1500 + vx * k, 74 - h * k + h * 1.6 * k * k, 5 + hash(i) * 4, .92); }
      const flow = Math.min(1, et / 8);
      for (const dx of [-1, 1]) { x.strokeStyle = gy(.88); x.lineWidth = 7; x.beginPath(); x.moveTo(1500 + dx * 20, 80); for (let k = 1; k <= Math.floor(10 * flow); k++) x.lineTo(1500 + dx * (20 + k * 30) + Math.sin(k * 1.7) * 10, 80 + k * 22); x.stroke(); }
      glow(x, 1500, 74, 190, .32); }
    if (L.ev === 1) { const rx = Math.max(1010, W + 220 - et * 90); rex(x, rx, 338, rx > 1010 ? Math.sin(et * 3) : 0, Math.pow(Math.max(0, Math.sin(t * .8)), 6) * .5); }
  }
});

/* ---------- The Group Chat: people stand on the messages ---------- */
function bubble(x, x0, y0, w, h, sent, lines = 2){
  rr(x, x0, y0, w, h, 18, sent ? .46 : .3); box(x, sent ? .58 : .42, x0 + 14, y0 + 1, x0 + w - 14, y0 + 4);
  poly(x, sent ? [[x0 + w - 24, y0 + h - 2], [x0 + w + 10, y0 + h + 6], [x0 + w - 6, y0 + h - 16]] : [[x0 + 24, y0 + h - 2], [x0 - 10, y0 + h + 6], [x0 + 6, y0 + h - 16]], sent ? .46 : .3);
  for (let k = 0; k < lines; k++) box(x, sent ? .64 : .52, x0 + 18, y0 + 14 + k * 14, x0 + w - 24 - hash(x0 + k) * w * .35, y0 + 21 + k * 14);
}
SCENE.add("chat", {
  w:1700, floor:355, name:"THE GROUP CHAT",
  zones:[
    {id:"reply", name:"REPLY THREAD", x0:100, x1:310, y:248},
    {id:"poll", name:"POLL", x0:400, x1:620, y:296},
    {id:"corn", name:"PINNED", x0:740, x1:960, y:172},
    {id:"voice", name:"VOICE MEMO", x0:1060, x1:1260, y:276},
    {id:"side", name:"SIDE CHAT", x0:1340, x1:1500, y:212},
    {id:"meme", name:"MEMES", x0:1556, x1:1666, y:296}
  ],
  paint(x, L){
    const W = this.w;
    vgrad(x, 0, 0, W, H, .06, .04);
    x.strokeStyle = gy(.14); x.lineWidth = 2.5;
    for (let i = 0; i < 90; i++) { const dx = hash(i) * W, dy = 60 + hash(i * 3) * 280; x.beginPath();
      if (i % 3 === 0) x.arc(dx, dy, 6, 0, 7); else if (i % 3 === 1) { x.moveTo(dx - 6, dy); x.lineTo(dx + 6, dy); x.moveTo(dx, dy - 6); x.lineTo(dx, dy + 6); } else { x.moveTo(dx - 8, dy + 3); x.quadraticCurveTo(dx, dy - 8, dx + 8, dy + 3); } x.stroke(); }
    box(x, .22, 0, 0, W, 44); box(x, .44, 0, 44, W, 46); circ(x, 40, 22, 15, .58); box(x, .6, 66, 12, 250, 20); box(x, .38, 66, 26, 170, 32);
    box(x, .2, 0, 356, W, H); box(x, .44, 0, 355, W, 357); rr(x, 70, 366, W - 200, 26, 13, .1); box(x, .34, 90, 376, 300, 382); circ(x, W - 90, 379, 15, .8); circ(x, 36, 379, 12, .42);
    rr(x, 600, 62, 140, 18, 9, .26); box(x, .5, 630, 69, 710, 73);
    for (const [bx, by, bw, s] of [[210, 104, 150, 1], [470, 150, 120, 0], [1090, 88, 180, 1], [1250, 146, 110, 0], [1540, 112, 120, 1], [300, 186, 92, 0], [1010, 200, 96, 0], [620, 230, 80, 1]]) bubble(x, bx, by, bw, 30, s, 1);
    bubble(x, 84, 248, 244, 56, false, 2); rr(x, 98, 262, 6, 30, 3, .6);
    bubble(x, 384, 296, 252, 52, true, 0);
    rr(x, 718, 166, 264, 72, 22, .6); bubble(x, 722, 172, 256, 62, false, 2);
    circ(x, 732, 172, 11, .76); ln(x, 732, 176, 726, 196, 3, .56);
    bubble(x, 1046, 276, 228, 54, true, 0); circ(x, 1074, 303, 13, .66); poly(x, [[1069, 296], [1069, 310], [1081, 303]], .2);
    bubble(x, 1326, 212, 188, 72, false, 0); rr(x, 1344, 230, 120, 36, 12, .16); box(x, .44, 1356, 242, 1440, 247); box(x, .44, 1356, 253, 1410, 257);
    bubble(x, 1542, 296, 140, 54, true, 0); box(x, .3, 1554, 304, 1670, 344); circ(x, 1640, 316, 7, .66); poly(x, [[1556, 344], [1594, 318], [1622, 344]], .16); poly(x, [[1600, 344], [1636, 326], [1668, 344]], .22);
    for (const [cx, cy] of [[330, 310], [636, 352], [976, 244], [1274, 334], [1510, 290]]) for (let k = 0; k < 3; k++) circ(x, cx - k * 13, cy, 5, .5);
    bubble(x, 36, 318, 76, 30, false, 0);
    grain(x, W, .02);
  },
  live(x, t, L){
    const W = this.w, et = L.et || 0, war = L.ev === 1;
    for (let k = 0; k < 3; k++) circ(x, 56 + k * 17, 334 - Math.max(0, Math.sin(t * 6 - k * .8)) * 5, 4.5, .7);
    for (let k = 0; k < 3; k++) { const f = .3 + .5 * hash(k * 4) + (war ? .4 * Math.sin(t * 5 + k * 2) : .03 * Math.sin(t + k));
      box(x, .22, 400, 306 + k * 13, 620, 313 + k * 13); box(x, .62, 400, 306 + k * 13, 400 + 220 * Math.max(.05, Math.min(1, f)), 313 + k * 13); }
    const ph = (t * .12) % 1; for (let k = 0; k < 28; k++) { const bx = 1096 + k * 5.8, h = 4 + hash(k * 9) * 18; box(x, k / 28 < ph ? .72 : .4, bx, 303 - h / 2, bx + 3.5, 303 + h / 2); }
    if ((t % 2) < 1.4) circ(x, W - 60, 22, 10, .86);
    if (L.ev === 0) { // someone's mom joins
      const s = Math.min(1, et / .8), ox = -620 * Math.pow(1 - s, 3);
      rr(x, 560 + ox, 50, 230, 20, 10, .4); box(x, .64, 590 + ox, 57, 760 + ox, 62);
      bubble(x, 110 + ox, 84, 470, 96, false, 3); circ(x, 84 + ox, 168, 18, .58);
      for (let k = 0; k < 4; k++) circ(x, 420 + ox + k * 34, 150, 12, .66); }
    if (war) for (let i = 0; i < 12; i++) { const s = Math.floor(t * 3) * 13 + i, bx = 60 + hash(s) * (W - 260), by = 60 + hash(s * 3) * 220; bubble(x, bx, by, 70 + hash(s * 7) * 90, 28, hash(s * 11) > .5, 1); }
  }
});

/* ---------- Haunted Mansion ---------- */
const PORTRAITS = [[96, 70, 70, 96], [182, 54, 74, 112], [272, 74, 62, 88]];
SCENE.add("haunted", {
  w:1900, floor:344, name:"GRAND HALL",
  zones:[
    {id:"portraits", name:"PORTRAITS", x0:90, x1:320, y:344},
    {id:"library", name:"LIBRARY", x0:420, x1:620, y:344},
    {id:"corn", name:"GRAND STAIRCASE", x0:776, x1:990, y:236},
    {id:"parlor", name:"PARLOR", x0:1090, x1:1250, y:344},
    {id:"basement", name:"BASEMENT DOOR", x0:1340, x1:1450, y:344},
    {id:"dining", name:"DINING ROOM", x0:1570, x1:1780, y:344}
  ],
  paint(x, L){
    const a = L.amb * .8, W = this.w;
    vgrad(x, 0, 0, W, 340, .08 + .03 * a, .12 + .05 * a);
    for (let wx = 0; wx < W; wx += 50) for (let wy = 40; wy < 220; wy += 60) { ell(x, wx + 25, wy + 30, 7, 16, .17 + .05 * a); circ(x, wx + 25, wy + 9, 3, .17 + .05 * a); }
    box(x, .14 + .04 * a, 0, 230, W, 340); x.strokeStyle = gy(.32 + .06 * a); x.lineWidth = 4; for (let px = 10; px < W; px += 120) x.strokeRect(px, 244, 100, 80);
    box(x, .4 + .08 * a, 0, 226, W, 232);
    box(x, .05, 0, 0, W, 24); for (let bx = 0; bx < W; bx += 160) box(x, .22, bx, 0, bx + 26, 30);
    vgrad(x, 0, 340, W, H, .28 + .06 * a, .16); for (let fy = 352; fy < H; fy += 14) box(x, .08, 0, fy, W, fy + 2);
    box(x, .32, 60, 352, 1840, 372); box(x, .46, 60, 352, 1840, 355); box(x, .46, 60, 369, 1840, 372);
    const sk = L.sky === "day" ? [.5, .38] : L.sky === "dusk" ? [.38, .2] : [.07, .11];
    for (const [X, w] of [[652, 70], [1484, 60]]) { const Y = 70, h = 180; box(x, .03, X - 8, Y - 8, X + w + 8, Y + h + 8);
      x.save(); x.beginPath(); x.rect(X, Y + w / 2, w, h - w / 2); x.arc(X + w / 2, Y + w / 2, w / 2, Math.PI, 0); x.clip(); vgrad(x, X, Y, X + w, Y + h, sk[0], sk[1]); x.restore();
      box(x, .03, X + w / 2 - 2, Y, X + w / 2 + 2, Y + h); box(x, .03, X, Y + h * .55, X + w, Y + h * .55 + 4); }
    for (const [px, py, pw, ph] of PORTRAITS) { rr(x, px - 6, py - 6, pw + 12, ph + 12, 3, .46 + .1 * a); box(x, .05, px, py, px + pw, py + ph);
      ell(x, px + pw / 2, py + ph * .42, pw * .26, ph * .26, .3 + .06 * a); box(x, .2 + .05 * a, px + pw * .18, py + ph * .7, px + pw * .82, py + ph); }
    piece(x, 420, 70, 630, 344, 3, .3 + .06 * a);
    for (let k = 0; k < 6; k++) { const sy = 84 + k * 42; box(x, .04, 432, sy, 618, sy + 34); let bx = 434;
      for (let i = 0; bx < 612; i++) { const bw = 8 + Math.floor(hash(k * 13 + i) * 9), bh = 20 + hash(k * 29 + i) * 12; box(x, .24 + hash(k * 3 + i * 7) * .24 * (.5 + a), bx, sy + 34 - bh, Math.min(616, bx + bw - 2), sy + 34); bx += bw; } }
    box(x, .56, 524, 84, 527, 338); ln(x, 560, 70, 642, 344, 5, .42);
    // the grand staircase (the Cornucopia): a flight up to the landing, another up to the gallery
    box(x, .03, 690, 236, 1090, 344);
    for (let k = 0; k < 6; k++) { const sx = 680 + k * 15, sy = 344 - (k + 1) * 18; box(x, .3 + .06 * a, sx, sy, 776, 344); box(x, .5 + .08 * a, sx, sy, sx + 15, sy + 3); }
    box(x, .28 + .06 * a, 776, 236, 1000, 344); box(x, .52 + .08 * a, 776, 236, 1000, 240); x.strokeStyle = gy(.16); x.lineWidth = 4; x.strokeRect(800, 256, 80, 70); x.strokeRect(900, 256, 80, 70);
    for (let k = 0; k < 6; k++) { const sx = 1000 + k * 15, sy = 236 - (k + 1) * 17.7; box(x, .3 + .06 * a, sx, sy, 1090, 236); box(x, .5 + .08 * a, sx, sy, sx + 15, sy + 3); }
    box(x, .34 + .06 * a, 1090, 130, 1500, 142); box(x, .5 + .06 * a, 1090, 96, 1500, 100); for (let bx = 1094; bx < 1500; bx += 14) box(x, .36, bx, 100, bx + 3.5, 130);
    ln(x, 680, 300, 776, 192, 5, .52); ln(x, 776, 192, 1000, 192, 5, .52); ln(x, 1000, 192, 1090, 86, 5, .52);
    for (let bx = 690; bx < 1090; bx += 16) { const ty = bx < 776 ? 300 - (bx - 680) * 1.125 : bx < 1000 ? 192 : 192 - (bx - 1000) * 1.18; ln(x, bx, ty, bx, ty + 44, 2.5, .38); }
    box(x, .44, 770, 176, 782, 236);
    ln(x, 880, 24, 880, 60, 2.5, .4); x.strokeStyle = gy(.46); x.lineWidth = 4; x.beginPath(); x.ellipse(880, 66, 46, 8, 0, 0, 7); x.stroke(); for (let k = 0; k < 5; k++) box(x, .56, 842 + k * 19 - 2, 54, 842 + k * 19 + 2, 64);
    // grandfather clock
    rg(x, 1266, 156, 48, 188, [16, 16, 2, 2], .34 + .06 * a, .26); circ(x, 1290, 186, 15, .62); box(x, .06, 1278, 214, 1302, 290);
    // parlor: round table, the music box, an armchair
    ell(x, 1168, 286, 46, 7, .44 + .06 * a); box(x, .32, 1164, 290, 1172, 344); ell(x, 1168, 344, 24, 4, .32);
    box(x, .54, 1148, 268, 1188, 286); poly(x, [[1148, 268], [1188, 268], [1180, 248], [1144, 254]], .46);
    piece(x, 1196, 262, 1256, 344, 12, .34 + .06 * a);
    // basement door, open a crack
    box(x, .36 + .06 * a, 1350, 194, 1440, 344); box(x, .2, 1360, 204, 1424, 344); box(x, 0, 1424, 204, 1438, 344); circ(x, 1414, 278, 4, .62);
    // dining room: long table, plates, candelabra (flames in live)
    for (const cx of [1584, 1784]) { rr(x, cx - 14, 214, 28, 90, [10, 10, 2, 2], .3 + .05 * a); box(x, .28, cx - 10, 300, cx - 6, 344); box(x, .28, cx + 6, 300, cx + 10, 344); }
    box(x, .44 + .08 * a, 1600, 280, 1770, 288); box(x, .3, 1606, 288, 1614, 344); box(x, .3, 1756, 288, 1764, 344);
    for (const px of [1622, 1648, 1720, 1746]) ell(x, px, 278, 11, 3, .58);
    box(x, .48, 1688, 244, 1692, 280); ln(x, 1668, 256, 1712, 256, 3, .48); for (const cx of [1668, 1690, 1712]) box(x, .56, cx - 2, 238, cx + 2, 256);
    x.strokeStyle = gy(.32); x.lineWidth = 1.5; for (const [cx, cy, s] of [[0, 24, 1], [W, 24, -1]]) for (let k = 1; k < 5; k++) { x.beginPath(); x.arc(cx, cy, k * 16, s > 0 ? 0 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI); x.stroke(); }
    grain(x, W, .03);
  },
  live(x, t, L){
    const W = this.w, dark = L.ev === 1;
    const lt = t % 11, bolt = lt < .12 || (lt > .25 && lt < .32) || (dark && (t % 5) < .1);
    if (bolt) { for (const [X, w] of [[652, 70], [1484, 60]]) { x.save(); x.beginPath(); x.rect(X, 105, w, 145); x.arc(X + w / 2, 105, w / 2, Math.PI, 0); x.clip(); box(x, .92, X, 60, X + w, 250); x.restore(); } }
    if (dark) shade(x, W, .5);
    else { for (let k = 0; k < 5; k++) flame(x, 842 + k * 19, 54, t, k); glow(x, 880, 80, 170, .12); circ(x, 776, 168, 10, .86); glow(x, 776, 168, 60, .2); }
    for (const cx of [1668, 1690, 1712]) flame(x, cx, 238, t, cx);
    if (bolt) flash(x, W, .1);
    const look = Math.sin(t * .35) * 2.5, awake = L.ev === 0;
    for (const [px, py, pw, ph] of PORTRAITS) for (const s of [-1, 1]) circ(x, px + pw / 2 + s * pw * .1 + look, py + ph * .4, awake ? 3.8 : 2.2, awake ? .95 : .56);
    const pa = Math.sin(t * 2.2) * .35, bx = 1290 + Math.sin(pa) * 34, by = 220 + Math.cos(pa) * 34; ln(x, 1290, 220, bx, by, 2.5, .56); circ(x, bx, by, 6, .62);
    const hand = awake ? -Math.PI / 2 : t * .03; ln(x, 1290, 186, 1290 + Math.cos(hand) * 11, 186 + Math.sin(hand) * 11, 2.5, .1);
    if (L.sky === "night" || awake) { const s2 = Math.abs(Math.cos(t * 3)); box(x, .66, 1168 - 3 * s2, 250, 1168 + 3 * s2, 268); }
    box(x, .22 + .16 * Math.max(0, Math.sin(t * 1.3)), 1424, 330, 1438, 344);
    x.fillStyle = gy(.26); person(x, {x:1848, y:344, h:94, dir:-1, hair:"short", pose:"stand"}, t);
  }
});

/* ---------- Pirate Seas ---------- */
function tentacle(x, bx, by, h, dir, t){
  const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([bx + Math.sin(u * 3 + t * 1.5) * 26 * u + dir * u * u * 70, by - h * u]); }
  for (let k = 0; k < 12; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], w = 26 * (1 - k / 12) + 4;
    ln(x, x0, y0, x1, y1, w, .34); ln(x, x0 + dir * w * .3, y0, x1 + dir * w * .3, y1, 3, .5); if (k % 2 === 0) circ(x, x0 - dir * w * .18, y0, w * .14, .6); }
}
SCENE.add("pirates", {
  w:2000, name:"THE SHIP",
  floorAt(x){
    if (x >= 1150 && x <= 1420) return 223;
    if (x >= 300 && x < 1150) return 287;
    if (x >= 100 && x <= 232) return 293;
    return H + 80;
  },
  zones:[
    {id:"plank", name:"THE PLANK", x0:110, x1:196, y:293},
    {id:"cannons", name:"CANNONS", x0:300, x1:540, y:287},
    {id:"mast", name:"CROW'S NEST", x0:688, x1:712, y:101},
    {id:"corn", name:"TREASURE CHEST", x0:790, x1:1010, y:287},
    {id:"wheel", name:"CAPTAIN'S WHEEL", x0:1170, x1:1350, y:223},
    {id:"island", name:"THE ISLAND", x0:1650, x1:1880, y:330}
  ],
  paint(x, L){
    const a = L.amb, W = this.w, night = L.sky === "night";
    sky(x, W, 296, L);
    if (L.sky === "day") circ(x, 1560, 70, 24, .92);
    vgrad(x, 0, 290, W, H, .14 + .05 * a, .06 + .02 * a);
    // the island
    ell(x, 1776, 346, 210, 28, .42 + .12 * a); rr(x, 1640, 318, 60, 16, [2, 2, 12, 12], .34);
    x.strokeStyle = gy(.36 + .08 * a); x.lineWidth = 10; x.lineCap = "round"; x.beginPath(); x.moveTo(1820, 330); x.quadraticCurveTo(1810, 250, 1770, 196); x.stroke();
    x.lineWidth = 7; x.strokeStyle = gy(.32 + .08 * a); for (let k = 0; k < 7; k++) { const an = -Math.PI * (.04 + k * .153); x.beginPath(); x.moveTo(1770, 196); x.quadraticCurveTo(1770 + Math.cos(an) * 36, 196 + Math.sin(an) * 40, 1770 + Math.cos(an) * 70, 196 + Math.sin(an) * 22 + 30); x.stroke(); }
    // sails, masts and rigging
    const sail = (cx, y0, y1, w0, w1) => { x.fillStyle = gy(night ? .26 : .4 + .1 * a); x.beginPath(); x.moveTo(cx - w0, y0); x.lineTo(cx + w0, y0); x.quadraticCurveTo(cx + w1 + 26, (y0 + y1) / 2, cx + w1, y1); x.lineTo(cx - w1, y1); x.quadraticCurveTo(cx - w1 + 18, (y0 + y1) / 2, cx - w0, y0); x.fill();
      for (let k = 1; k < 4; k++) ln(x, cx - w1 + k * w1 * .5, y1, cx - w0 + k * w0 * .5, y0, 2, night ? .16 : .3); };
    x.strokeStyle = gy(.32); x.lineWidth = 2.2; x.beginPath(); for (const [ex, ey] of [[232, 262], [300, 286], [1150, 224], [1100, 286]]) { x.moveTo(700, 22); x.lineTo(ex, ey); } x.moveTo(1262, 64); x.lineTo(1420, 222); x.stroke();
    box(x, .4, 694, 16, 706, 290); box(x, .4, 1257, 60, 1266, 224);
    sail(700, 44, 110, 58, 70); sail(700, 124, 252, 82, 106); sail(1262, 76, 186, 42, 58);
    ln(x, 632, 42, 768, 42, 4, .44); ln(x, 600, 122, 800, 122, 4, .44);
    // crow's nest
    rg(x, 672, 102, 56, 20, [2, 2, 8, 8], .46, .36); box(x, .56, 670, 100, 730, 104);
    // the hull
    x.fillStyle = gy(.3 + .08 * a); x.beginPath(); for (const [px, py] of [[220, 256], [300, 286], [1150, 286], [1150, 222], [1420, 222], [1432, 300], [1360, 378], [380, 378], [262, 330]]) x.lineTo(px, py); x.closePath(); x.fill();
    x.save(); x.clip(); for (let y = 296; y < 380; y += 14) box(x, .18, 200, y, 1440, y + 3); box(x, .5 + .08 * a, 200, 300, 1440, 307); x.restore();
    box(x, .54, 300, 286, 1150, 289); box(x, .54, 1150, 222, 1420, 225);
    for (let k = 0; k < 6; k++) { const gx = 330 + k * 52; box(x, .05, gx, 316, gx + 18, 332); circ(x, gx + 9, 324, 5, .46); circ(x, gx + 9, 324, 2, .04); }
    for (let k = 0; k < 4; k++) box(x, .08, 1380, 236 + k * 12, 1408, 244 + k * 12);
    box(x, .48 + .08 * a, 100, 292, 232, 298);
    // deck cannons
    for (const cx of [380, 480]) { rr(x, cx - 20, 274, 40, 12, 3, .32); rr(x, cx - 34, 262, 56, 13, 6, .48); circ(x, cx - 12, 284, 5, .2); circ(x, cx + 12, 284, 5, .2); }
    // treasure chest (the Cornucopia)
    rr(x, 860, 244, 100, 42, 3, .38); for (const bx of [876, 940]) box(x, .54, bx, 244, bx + 6, 286); poly(x, [[860, 244], [960, 244], [972, 212], [866, 206]], .32);
    ell(x, 910, 244, 46, 12, .72); for (let k = 0; k < 6; k++) circ(x, 878 + k * 13, 240 - (k % 2) * 5, 4, .8);
    // captain's wheel
    box(x, .36, 1244, 190, 1256, 222); x.strokeStyle = gy(.54); x.lineWidth = 5; x.beginPath(); x.arc(1250, 186, 26, 0, 7); x.stroke();
    for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4; ln(x, 1250, 186, 1250 + Math.cos(an) * 34, 186 + Math.sin(an) * 34, 3.5, .5); }
    grain(x, W, .03);
  },
  live(x, t, L){
    const W = this.w, et = L.et || 0, storm = L.ev === 1, amp = storm ? 2.2 : 1;
    if (storm) shade(x, W, .3);
    for (let k = 0; k < 6; k++) { const y = 304 + k * 16, o = (t * (18 + k * 6)) % 90; x.strokeStyle = gy(.52 - k * .03); x.lineWidth = 3.5; x.beginPath();
      for (let xx = -90 + o; xx < W; xx += 90) { if (xx > 196 && xx < 1440) continue; if (xx > 1560 && xx < 1990 && y < 360) continue; x.moveTo(xx, y); x.quadraticCurveTo(xx + 22, y - 6 * amp, xx + 45, y); } x.stroke(); }
    x.fillStyle = gy(.05); x.beginPath(); x.moveTo(706, 14); for (let k = 0; k <= 6; k++) x.lineTo(706 + k * 9, 14 + Math.sin(t * 4 - k * .8) * 3); for (let k = 6; k >= 0; k--) x.lineTo(706 + k * 9, 42 + Math.sin(t * 4 - k * .8) * 3); x.fill();
    circ(x, 730, 26 + Math.sin(t * 4 - 2.7) * 3, 5, .72);
    const pb = Math.abs(Math.sin(t * 3)) * 3; ell(x, 620, 274 - pb, 7, 11, .56); circ(x, 624, 262 - pb, 5, .6); poly(x, [[628, 260 - pb], [636, 263 - pb], [628, 266 - pb]], .7);
    if (L.sky === "night") for (const [lx, ly] of [[1424, 232], [240, 250]]) { circ(x, lx, ly, 5, .88); glow(x, lx, ly, 46, .18); }
    const tp = t % 23; if (tp < 4 && !L.ev) tentacle(x, 1500, 392, Math.sin(tp / 4 * Math.PI) * 90, -1, t);
    if (L.ev === 0) { const g = Math.min(1, et / 3); for (const [bx, h, dir] of [[256, 210, 1], [580, 160, -1], [1120, 190, 1], [1470, 240, -1]]) tentacle(x, bx, 392, h * g, dir, t); }
    if (storm) { rain(x, W, t); if ((t % 6) < .14) { flash(x, W, .22); x.strokeStyle = gy(.95); x.lineWidth = 3; x.beginPath(); x.moveTo(1640, 0); x.lineTo(1610, 80); x.lineTo(1650, 90); x.lineTo(1600, 200); x.stroke(); } }
  }
});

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
