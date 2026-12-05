// Dinosaur Island: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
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
})();
