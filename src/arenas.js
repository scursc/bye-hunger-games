// Two Inches Tall (the other eight live in src/arenas/<id>.js; Floor Is Lava is in scene.js)
// The arenas, painted like the living room in scene.js: grayscale shapes that the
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
    for (const lit of [false, true]) for (const k in sg) if (on.includes(k) === lit) { const [a, b, c, d] = sg[k]; box(x, lit ? l : .06, cx + a, Y + b, cx + a + c, Y + b + d); }   // lit last, so an unlit bar never notches a lit one (a 1 read as "!")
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

// the shared painting helpers, for the arena files in src/arenas/ (each one is its own small script)
window.ART = {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7};
})();
