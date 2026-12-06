// Dinosaur Island: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
/* ---------- Dinosaur Island ---------- */
// Creatures get a dark halo (so they separate from ferns and rock of the same tone); one that's attacking (a line's haz) is drawn in
// the hazard colour c = hz, like the kitchen's hazards.
const halo = (x, f) => { x.save(); x.shadowColor = "#000"; x.shadowBlur = 10; f(); x.restore(); };
// bow: 0 standing, 1 = leaning all the way forward on its hips so the jaws come down to a tribute's height
function rex(x, cx, fy, step, jaw, c = gy, bow = 0){ halo(x, () => {
  x.fillStyle = c(.44); x.strokeStyle = c(.44); x.lineCap = "round"; x.lineWidth = 22;
  for (const s of [step, -step]) { x.beginPath(); x.moveTo(cx + 10, fy - 120); x.lineTo(cx + 10 + s * 22, fy - 60); x.lineTo(cx + s * 30, fy - 6); x.stroke(); }
  x.save(); x.translate(cx + 10, fy - 120); x.rotate(-.8 * bow); x.translate(-(cx + 10), -(fy - 120));
  x.beginPath(); x.ellipse(cx + 10, fy - 142, 72, 46, -.2, 0, 7); x.fill();
  x.beginPath(); x.moveTo(cx + 60, fy - 166); x.quadraticCurveTo(cx + 170, fy - 152, cx + 260, fy - 106); x.quadraticCurveTo(cx + 160, fy - 118, cx + 60, fy - 112); x.fill();
  x.beginPath(); x.moveTo(cx - 30, fy - 176); x.quadraticCurveTo(cx - 60, fy - 214, cx - 96, fy - 214); x.lineTo(cx - 40, fy - 128); x.fill();
  x.save(); x.translate(cx - 96, fy - 214);
  x.beginPath(); x.roundRect(-72, -28, 92, 40, [20, 10, 6, 10]); x.fill();
  x.rotate(jaw); x.beginPath(); x.roundRect(-66, 8, 78, 16, [4, 4, 10, 10]); x.fill();
  x.restore();
  x.strokeStyle = c(.26); x.lineWidth = 6; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(cx - 20 + k * 30, fy - 176 + k * 6); x.lineTo(cx - 4 + k * 30, fy - 112 + k * 4); x.stroke(); }
  circ(x, cx - 128, fy - 230, 5, .9);
  x.strokeStyle = c(.44); x.lineWidth = 7; x.beginPath(); x.moveTo(cx - 40, fy - 142); x.lineTo(cx - 58, fy - 122); x.lineTo(cx - 50, fy - 112); x.stroke(); x.restore(); }); }
// a raptor side on: dir 1 faces right; st = leg swing; s = scale (1 is about knee-high on a tribute)
function raptor(x, rx, fy, dir, st, l, s = 1.6, c = gy){ halo(x, () => {
  const X = v => rx + v * dir * s, Y = v => fy - v * s, L = (a, b, e, f, w) => { x.strokeStyle = c(l); x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(a, b); x.lineTo(e, f); x.stroke(); };
  x.fillStyle = c(l); x.beginPath(); x.ellipse(X(0), Y(16), 17 * s, 8 * s, -.15 * dir, 0, 7); x.fill(); x.beginPath(); x.arc(X(17), Y(27), 6 * s, 0, 7); x.fill();
  L(X(12), Y(18), X(17), Y(26), 5 * s); L(X(-14), Y(16), X(-38), Y(22), 4.5 * s); L(X(-4), Y(9), X(-6) + st * s, Y(0), 3.2 * s); L(X(6), Y(9), X(6) - st * s, Y(0), 3.2 * s);
  L(X(12), Y(13), X(18), Y(9), 2.4 * s); circ(x, X(19), Y(29), 1.4 * s, .06); }); }
SCENE.add("dino", {
  w:4400, floor:346, name:"DINOSAUR ISLAND",
  zones:[
    {id:"beach", name:"BEACH", x0:300, x1:520, y:344},
    {id:"corn", name:"SUPPLY CRATE", x0:640, x1:880, y:344},
    {id:"tar", name:"TAR PITS", x0:980, x1:1150, y:346},
    {id:"ferns", name:"FERN GROVE", x0:1240, x1:1440, y:344},
    {id:"nest", name:"NEST", x0:1530, x1:1670, y:344},
    {id:"cliff", name:"CLIFFS", x0:1790, x1:1950, y:246},
    {id:"falls", name:"WATERFALL", x0:2210, x1:2420, y:346},
    {id:"bones", name:"FOSSIL", x0:2600, x1:2800, y:344},
    {id:"bridge", name:"ROPE BRIDGE", x0:2990, x1:3150, y:340},
    {id:"ranger", name:"RANGER STATION", x0:3300, x1:3500, y:344},
    {id:"paddock", name:"RAPTOR PADDOCK", x0:3660, x1:3860, y:344},
    {id:"vents", name:"STEAM VENTS", x0:4040, x1:4250, y:344}
  ],
  paint(x, L){
    const a = L.amb, W = this.w;
    sky(x, W, 300, L);
    poly(x, [[1150, 300], [1432, 74], [1568, 74], [1860, 300]], .22 + .06 * a);
    for (let i = 0; i < 7; i++) { const tx = 1442 + i * 18; poly(x, [[tx, 80], [tx + 7, 80], [1240 + i * 92, 300], [1214 + i * 92, 300]], .32 + .06 * a); }
    ell(x, 1500, 76, 70, 7, .72);
    treeline(x, W, 300, a);
    vgrad(x, 0, 286, 380, H, .2 + .06 * a, .1 + .04 * a);
    const g = x.createLinearGradient(0, 0, 2000, 0); g.addColorStop(0, gy(.46 + .1 * a)); g.addColorStop(.36, gy(.42 + .08 * a)); g.addColorStop(.5, gy(.32 + .06 * a)); g.addColorStop(1, gy(.3 + .06 * a));
    poly(x, [[0, 296], [340, 296], [300, 336], [290, H], [0, H]], .1 + .04 * a);   // the sea, up to the waterline
    x.fillStyle = g; x.beginPath(); x.moveTo(290, H); x.quadraticCurveTo(300, 332, 400, 328); x.lineTo(W, 324); x.lineTo(W, H); x.closePath(); x.fill();
    for (let i = 0; i < 64; i++) { const px = i < 30 ? 420 + hash(i * 3) * 1500 : 2150 + hash(i * 3) * 2200, py = 352 + hash(i * 5) * 40; box(x, .2, px, py, px + 14, py + 3); }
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
    // the brachiosaurus (the "long neck") stands at the back of the fern grove; its neck and head are drawn in live, so it can dip down to eat
    x.fillStyle = gy(.5 + .06 * a); x.strokeStyle = gy(.5 + .06 * a); x.lineCap = "round";
    x.lineWidth = 26; for (const [lx, d] of [[1432, 0], [1462, 6], [1510, 0], [1540, 6]]) { x.beginPath(); x.moveTo(lx, 262); x.lineTo(lx + d, 342); x.stroke(); }
    x.lineWidth = 18; x.beginPath(); x.moveTo(1540, 250); x.quadraticCurveTo(1620, 246, 1690, 300); x.stroke();
    x.beginPath(); x.ellipse(1486, 248, 74, 38, -.08, 0, 7); x.fill();
    for (let k = 0; k < 4; k++) ln(x, 1440 + k * 30, 232 + k * 2, 1452 + k * 30, 270, 4, .38 + .06 * a);
    // fern grove: big fronds with leaflets wide enough to read as ferns, tall enough to hide in
    const fern = (bx, by, s, l) => { x.strokeStyle = gy(l); x.lineCap = "round";
      for (let k = -2; k <= 2; k++) { const an = -Math.PI / 2 + k * .5, ex = bx + Math.cos(an) * 58 * s, ey = by + Math.sin(an) * 52 * s + Math.abs(k) * 14 * s, cx = bx + Math.cos(an) * 30 * s, cy = by + Math.sin(an) * 70 * s;
        x.lineWidth = 5; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(cx, cy, ex, ey); x.stroke();
        for (let j = 2; j < 8; j++) { const u = j / 8, px = (1 - u) ** 2 * bx + 2 * u * (1 - u) * cx + u * u * ex, py = (1 - u) ** 2 * by + 2 * u * (1 - u) * cy + u * u * ey, r = (1.1 - u) * 13 * s;
          ln(x, px, py, px - r * .5, py + r * .8, 3, l); ln(x, px, py, px + r * .5, py + r * .8, 3, l); } } };
    for (const [fx, s] of [[1180, 1.3], [1250, 1.8], [1326, 1.5], [1400, 1.9]]) fern(fx, 348, s, .58 + .06 * a);
    // the nest. Do not touch the eggs.
    ell(x, 1600, 342, 66, 12, .36); x.strokeStyle = gy(.48); x.lineWidth = 2.5;
    for (let k = 0; k < 14; k++) { x.beginPath(); x.moveTo(1540 + k * 9, 336 + hash(k) * 8); x.lineTo(1560 + k * 8, 346 - hash(k * 3) * 8); x.stroke(); }
    for (let k = 0; k < 5; k++) { const ex = 1562 + k * 19, ey = 326 - (k % 2) * 4; ell(x, ex, ey, 9, 12, .62); ell(x, ex - 3, ey - 4, 3, 4, .66);
      for (let j = 0; j < 3; j++) circ(x, ex - 4 + hash(k * 5 + j) * 8, ey - 4 + hash(k + j * 7) * 10, 1.3, .4); }
    // the cliffs: a steep, jagged rock face on both sides (lighter than the volcano behind), split by dark cracks, flat on top where tributes stand
    const cl = [[1744, H], [1750, 330], [1742, 304], [1756, 282], [1750, 264], [1772, 250], [1796, 246], [1960, 244], [1982, 254], [1976, 276], [1992, 298], [1986, 322], [2000, H]];
    poly(x, cl, .44 + .08 * a);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { const x0 = 1748 + k * 42 + (r % 2) * 20 + (hash(r * 6 + k) - .5) * 10, y0 = 252 + r * 24, w = 36 + hash(k + r) * 10, h = 20 + hash(k * r + 3) * 6;
      if (x0 + w > 1996 || x0 < 1750) continue;
      x.save(); poly(x, [[x0, y0 + 4], [x0 + 6, y0], [x0 + w - 4, y0 + 2], [x0 + w, y0 + h - 4], [x0 + w - 6, y0 + h], [x0 + 3, y0 + h - 2]], .4 + hash(r * 11 + k) * .14 + .06 * a);
      x.strokeStyle = gy(.12); x.lineWidth = 2.5; x.stroke(); x.restore(); }
    ln(x, 1772, 248, 1960, 246, 4, .6 + .06 * a);
    // waterfall off a rock face into a pool, and the ford below it
    poly(x, [[2140, 330], [2164, 176], [2204, 132], [2290, 116], [2384, 128], [2440, 176], [2466, 330]], .3 + .06 * a);
    for (let k = 0; k < 5; k++) ln(x, 2180 + k * 60, 170 + hash(k) * 30, 2176 + k * 64, 300, 3, .16);
    rg(x, 2266, 118, 70, 222, 8, .6, .52);
    poly(x, [[2190, 340], [2410, 340], [2470, H], [2140, H]], .12); ell(x, 2300, 342, 124, 10, .12);
    for (let k = 0; k < 4; k++) ln(x, 2200 + k * 50, 352 + k * 12, 2236 + k * 52, 352 + k * 12, 3, .5);
    for (const [sx, sy, sr] of [[2236, 360], [2300, 372], [2368, 362], [2252, 390], [2340, 392]].map(([p, q], i) => [p, q, 12 + hash(i) * 6])) ell(x, sx, sy, sr, sr * .4, .58);
    palm(2490, 334, 150, 30);
    // a giant fossil half out of the ground: skull, arched spine, ribs
    x.strokeStyle = gy(.58); x.lineWidth = 11; x.lineCap = "round"; x.beginPath(); x.moveTo(2560, 300); x.quadraticCurveTo(2700, 200, 2900, 338); x.stroke();
    for (let k = 0; k < 7; k++) { const u = .2 + k * .085, px = (1 - u) ** 2 * 2560 + 2 * u * (1 - u) * 2700 + u * u * 2900, py = (1 - u) ** 2 * 300 + 2 * u * (1 - u) * 200 + u * u * 338;
      circ(x, px, py - 7, 5, .6); x.lineWidth = 7; x.strokeStyle = gy(.56); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 44, py + 30, px + 14, 344); x.stroke(); }
    rr(x, 2470, 278, 104, 50, [24, 30, 8, 8], .56); rr(x, 2480, 322, 84, 18, 6, .5); circ(x, 2548, 296, 10, .1); ell(x, 2500, 296, 7, 5, .12);
    for (let k = 0; k < 6; k++) poly(x, [[2482 + k * 12, 322], [2490 + k * 12, 322], [2486 + k * 12, 332]], .66);
    // a ravine with a sagging rope bridge
    poly(x, [[2920, 324], [2944, 330], [2958, H], [3186, H], [3198, 330], [3222, 324]], .05);
    ln(x, 2944, 330, 2958, H, 6, .3); ln(x, 3198, 330, 3186, H, 6, .3);
    const deck = u => [2930 + 280 * u, 326 + 64 * u * (1 - u)];
    for (const px of [2926, 3216]) { box(x, .5, px - 5, 280, px + 5, 334); circ(x, px, 280, 6, .56); }
    for (let k = 0; k <= 28; k++) { const [px, py] = deck(k / 28); box(x, .52, px - 3, py - 2, px + 4, py + 6); ln(x, px, py, px, py - 36, 1.6, .42); }
    x.strokeStyle = gy(.5); x.lineWidth = 6; x.beginPath(); x.moveTo(2930, 326); x.quadraticCurveTo(3070, 358, 3210, 326); x.stroke();
    x.strokeStyle = gy(.58); x.lineWidth = 4; x.beginPath(); x.moveTo(2930, 284); x.quadraticCurveTo(3070, 316, 3210, 284); x.stroke();
    x.beginPath(); x.moveTo(2930, 328); x.quadraticCurveTo(3070, 360, 3210, 328); x.stroke();
    // ranger station: a hut, a radio mast, a jeep on its side
    box(x, .36 + .06 * a, 3410, 254, 3566, 344); poly(x, [[3396, 258], [3488, 210], [3580, 258]], .48 + .06 * a);
    box(x, .12, 3424, 290, 3456, 344); box(x, .14, 3484, 276, 3540, 306); ln(x, 3512, 276, 3512, 306, 3, .44); ln(x, 3484, 291, 3540, 291, 3, .44);
    ln(x, 3554, 258, 3560, 120, 4, .5); for (let k = 0; k < 4; k++) ln(x, 3546 + k, 150 + k * 30, 3570 - k, 150 + k * 30, 3, .44);
    x.save(); x.translate(3330, 344); x.rotate(-.16);
    rr(x, -78, -56, 156, 38, 8, .5); rr(x, -40, -86, 70, 32, [10, 10, 0, 0], .26); ln(x, -40, -86, 30, -86, 5, .56); ln(x, 30, -86, 30, -56, 5, .56);
    for (const wx of [-48, 48]) { circ(x, wx, -16, 18, .14); circ(x, wx, -16, 7, .5); } circ(x, -88, -40, 14, .42); circ(x, -88, -40, 5, .14);
    x.restore();
    // raptor paddock: tall fence, torn open in the middle
    for (let px = 3600; px <= 3920; px += 46) { const gap = px > 3700 && px < 3820, tl = gap ? (px < 3760 ? -.3 : .3) : 0;
      x.save(); x.translate(px, 344); x.rotate(tl); box(x, .46 + .06 * a, -5, -176, 5, 0); box(x, .58, -7, -180, 7, -172); x.restore(); }
    for (let k = 0; k < 5; k++) { const wy = 184 + k * 30;
      ln(x, 3600, wy, 3700, wy, 2.5, .5); ln(x, 3828, wy, 3920, wy, 2.5, .5);
      x.strokeStyle = gy(.5); x.lineWidth = 2.5; x.beginPath(); x.moveTo(3700, wy); x.quadraticCurveTo(3716, wy + 40, 3712 + k * 4, wy + 70 + k * 10); x.moveTo(3828, wy); x.quadraticCurveTo(3812, wy + 36, 3818 - k * 3, wy + 60 + k * 12); x.stroke(); }
    box(x, .6, 3610, 220, 3676, 254); for (let k = 0; k < 3; k++) box(x, .3, 3618, 227 + k * 9, 3668 - k * 10, 231 + k * 9);
    for (const [fx, s] of [[3250, .9], [3590, 1], [3950, .8]]) fern(fx, 344, s, .4 + .1 * a);
    // steam vents at the foot of a smaller cone
    poly(x, [[3900, 300], [4150, 150], [4240, 150], [4420, 300]], .2 + .05 * a);
    for (const [vx, vw, vh] of [[4060, 70, 34], [4160, 56, 46], [4250, 64, 28]]) { ell(x, vx, 344, vw, vh, .46 + .04 * a); ln(x, vx - 10, 344 - vh * .9, vx + 6, 344 - vh * .3, 3, .76); ell(x, vx, 344 - vh * .92, 12, 4, .1); }
    grain(x, W, .03);
  },
  live(x, t, L){
    const W = this.w, et = L.et || 0, haz = L.haz || [], has = k => haz.filter(h => h.kind === k), ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
    // a line's hazards (stage.js "haz"): neck = the long neck dips down to eat now; raptor@A = a raptor dashes in and pounces on A; rex@A = the T. rex bites A
    for (let k = 0; k < 4; k++) { const y = 302 + k * 20, o = (t * (26 + k * 8) + k * 40) % 120; x.strokeStyle = gy(.66 - k * .05); x.lineWidth = 6; x.beginPath();
      for (let xx = -120 + o; xx < 310 - k * 8; xx += 60) { x.moveTo(xx, y); x.quadraticCurveTo(xx + 15, y - 5, xx + 30, y); } x.stroke(); }
    for (let i = 0; i < 9; i++) { const k = (t * .06 + i / 9) % 1; circ(x, 1500 + k * 260 + Math.sin(i * 3 + t * .3) * 14, 66 - k * 62, 14 + k * 30, .3 + (1 - k) * .12); }
    // the long neck: head up in the sky, then it dips down over the fern grove to eat (about every 24 s), and back up
    const nk = has("neck").map(h => t - h.t0).filter(u => u < 6), dip = Math.max(Math.pow(Math.max(0, Math.sin(t * .26)), 2), ...nk.map(u => ease(u / 1.2) * (1 - ease((u - 4.6) / 1.2)))), hx = 1352 - dip * 40 + Math.sin(t * .4) * 6, hy = 130 + dip * 128, al = .56 + .04 * L.amb;
    halo(x, () => { x.strokeStyle = gy(al); x.lineCap = "round"; x.lineWidth = 22; x.beginPath(); x.moveTo(1440, 236); x.quadraticCurveTo(1420 - dip * 10, 150 + dip * 40, hx + 14, hy + 6); x.stroke();
      ell(x, hx, hy, 26, 12, al, -.15 + dip * .5); }); circ(x, hx - 6, hy - 5, 2.8, .06);
    if (dip > .6) for (let k = 0; k < 3; k++) ln(x, hx - 18, hy + 8, hx - 22 + k * 6, hy + 20 + k * 3, 3, .46);   // a mouthful of fern
    const pt = (t * 38) % (W + 400) - 200, fl = Math.sin(t * 5) * 10; x.strokeStyle = gy(.5); x.lineWidth = 6; x.beginPath(); x.moveTo(pt - 32, 108 + fl); x.lineTo(pt, 118); x.lineTo(pt + 32, 108 + fl); x.stroke(); ell(x, pt + 4, 118, 10, 4, .5);
    // a pack of raptors sprints across the island every 14 s; one paces inside the torn paddock all the time
    const rp = t % 14; if (rp < 4) for (let i = 0; i < 3; i++) raptor(x, W + 60 - rp * 1100 + i * 60, 344, -1, Math.sin(t * 22 + i) * 6, .5);
    const pp = Math.sin(t * .35); raptor(x, 3764 + pp * 120, 344, Math.cos(t * .35) >= 0 ? 1 : -1, Math.sin(t * 7) * 5, .58, 3);
    for (let i = 0; i < 3; i++) { const k = (t * .7 + i * .37) % 1; if (k < .5) circ(x, 990 + i * 40, 348 - k * 6, 2 + k * 5, .4); }
    glow(x, 1500, 74, 60 + Math.sin(t * 2) * 8, .16);
    for (let i = 0; i < 6; i++) { const k = (t * .9 + i / 6) % 1, fx = 2276 + hash(i) * 50; ln(x, fx, 124 + k * 200, fx, 140 + k * 200, 3, .74); }
    for (let i = 0; i < 2; i++) { const k = (t * .5 + i * .5) % 1; x.strokeStyle = gy(.62); x.lineWidth = 2; x.beginPath(); x.ellipse(2300, 344, 40 + k * 80, 4 + k * 6, 0, Math.PI * 1.05, Math.PI * 1.95); x.stroke(); }
    steam(x, 4052, 312, 90, t); steam(x, 4154, 300, 110, t * 1.2); steam(x, 4244, 318, 70, t * .9);
    if (Math.sin(t * 3) > 0) circ(x, 3560, 118, 4, .9);
    if (L.ev === 0) { // the volcano erupts
      shade(x, W, .16);
      for (let i = 0; i < 16; i++) { const k = (t * .55 + hash(i)) % 1, vx = (hash(i * 7) - .5) * 300, h = 130 + hash(i * 3) * 70; circ(x, 1500 + vx * k, 74 - h * k + h * 1.6 * k * k, 5 + hash(i) * 4, .92); }
      const flow = Math.min(1, et / 8);
      for (const dx of [-1, 1]) { x.strokeStyle = gy(.88); x.lineWidth = 7; x.beginPath(); x.moveTo(1500 + dx * 20, 80); for (let k = 1; k <= Math.floor(10 * flow); k++) x.lineTo(1500 + dx * (20 + k * 30) + Math.sin(k * 1.7) * 10, 80 + k * 22); x.stroke(); }
      glow(x, 1500, 74, 190, .32);
      for (let i = 0; i < 220; i++) { const ax = (hash(i * 11) * W + Math.sin(t * .7 + i) * 30) % W, ay = (hash(i * 13) * 340 + t * (26 + hash(i) * 20)) % 340; box(x, .58, ax, ay, ax + 11, ay + 9); } }   // ash falling everywhere (11 units: a flake has to cover a cell to show)
    if (L.ev === 1) { const park = Math.max(1010, W + 220 - et * 270), bite = has("rex").find(h => t - h.t0 < 4.5), bu = bite ? t - bite.t0 : 0;
      // biting: it strides over so its jaws come down on the victim, snaps, then goes back to where it stands
      const go = bite ? ease(bu / .9) * (1 - ease((bu - 3.4) / 1.1)) : 0, rx = park + ((bite ? bite.x + 130 : park) - park) * go;
      rex(x, rx, 338, go > 0 && go < 1 || park > 1010 ? Math.sin((bite ? bu : et) * 3) : 0, bite && bu > .8 && bu < 2.6 ? .55 * Math.abs(Math.sin(bu * 7)) : Math.pow(Math.max(0, Math.sin(t * .8)), 6) * .5, bite ? hz : gy, bite ? ease((bu - .4) / .5) * (1 - ease((bu - 2.8) / .6)) : 0); }
    for (const h of has("raptor")) { const u = t - h.t0; if (u > 4) continue;
      // in from the right at a sprint, a leap onto the victim, a moment on top, then off the way it came
      const rx = u < .7 ? h.x + 520 - ease(u / .7) * 480 : u < 1.1 ? h.x + 40 - (u - .7) * 60 : u < 2.6 ? h.x + 16 : h.x + 16 + (u - 2.6) * 600, ry = u > .7 && u < 1.1 ? h.y - Math.sin((u - .7) / .4 * Math.PI) * 40 : h.y;
      raptor(x, rx, ry, u < 2.6 ? -1 : 1, u < .7 || u > 2.6 ? Math.sin(t * 24) * 7 : 0, .7, 2.6, hz); }
  }
});
})();
