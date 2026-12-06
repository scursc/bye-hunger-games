// Haunted Mansion: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
/* ---------- Haunted Mansion ---------- */
const PORTRAITS = [[96, 126, 70, 86], [182, 112, 74, 100], [272, 130, 62, 80]];   // low enough to be in shot at play framing
SCENE.add("haunted", {
  w:4400, floor:344, name:"GRAND HALL",
  zones:[
    {id:"portraits", name:"PORTRAITS", x0:90, x1:320, y:344},
    {id:"library", name:"LIBRARY", x0:420, x1:620, y:344},
    {id:"corn", name:"GRAND STAIRCASE", x0:776, x1:990, y:236},
    {id:"parlor", name:"PARLOR", x0:1090, x1:1250, y:344},
    {id:"basement", name:"BASEMENT DOOR", x0:1340, x1:1450, y:344},
    {id:"dining", name:"DINING ROOM", x0:1570, x1:1780, y:344},
    {id:"armor", name:"ARMOR GALLERY", x0:1960, x1:2200, y:344},
    {id:"ballroom", name:"BALLROOM", x0:2290, x1:2590, y:344},
    {id:"organ", name:"PIPE ORGAN", x0:2680, x1:2900, y:344},
    {id:"conservatory", name:"CONSERVATORY", x0:2990, x1:3250, y:344},
    {id:"nursery", name:"NURSERY", x0:3340, x1:3550, y:344},
    {id:"closet", name:"COAT CLOSET", x0:3660, x1:3860, y:344},
    {id:"doors", name:"FRONT DOORS", x0:4110, x1:4320, y:344}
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
    // ---- east wing (x > 1900): pilasters split the rooms
    for (const X of [1925, 2635, 2955, 3295, 3610, 4075]) { box(x, .3 + .05 * a, X - 12, 24, X + 12, 344); box(x, .46, X - 16, 24, X + 16, 36); box(x, .46, X - 16, 326, X + 16, 344); }
    // armor gallery: three suits on plinths under pennants, one holding an axe
    for (const cx of [1990, 2080, 2170]) { poly(x, [[cx - 22, 100], [cx + 22, 100], [cx + 22, 170], [cx, 154], [cx - 22, 170]], .34 + .05 * a);
      box(x, .32, cx - 24, 324, cx + 24, 344); box(x, .46, cx - 12, 286, cx - 4, 324); box(x, .46, cx + 4, 286, cx + 12, 324);
      rr(x, cx - 18, 252, 36, 38, 5, .52 + .06 * a); ell(x, cx - 18, 256, 8, 6, .56); ell(x, cx + 18, 256, 8, 6, .56); box(x, .44, cx - 24, 258, cx - 18, 290); box(x, .44, cx + 18, 258, cx + 24, 290);
      rr(x, cx - 10, 226, 20, 26, [9, 9, 3, 3], .56); box(x, .06, cx - 7, 236, cx + 7, 239); }
    ln(x, 2196, 214, 2196, 322, 3, .48); poly(x, [[2196, 216], [2214, 206], [2216, 236], [2196, 228]], .56);
    // ballroom: parquet checker, two tall mirrors (the chandelier swings in live)
    for (let fy = 344, r = 0; fy < H; fy += 14, r++) for (let fx = 2270 + (r % 2) * 30; fx < 2610; fx += 60) box(x, .38, fx, fy, fx + 30, fy + 12);
    for (const mx of [2290, 2550]) { rr(x, mx - 6, 114, 62, 190, [30, 30, 3, 3], .46 + .06 * a); rr(x, mx, 120, 50, 178, [25, 25, 2, 2], .14 + .04 * a); ln(x, mx + 12, 170, mx + 34, 140, 3, .34); }
    // music room: pipe organ, pipes rising to the middle, console and bench
    rr(x, 2690, 70, 210, 232, [100, 100, 4, 4], .2 + .04 * a);
    for (let i = 0; i < 12; i++) { const px = 2700 + i * 16, h = 100 + (6 - Math.abs(i - 5.5)) * 22; box(x, .46 + .08 * a, px, 300 - h, px + 11, 300); poly(x, [[px, 300 - h], [px + 11, 300 - h], [px + 5.5, 292 - h]], .5); box(x, .08, px + 3, 280, px + 8, 286); }
    box(x, .42 + .06 * a, 2730, 270, 2860, 320); box(x, .6, 2736, 282, 2854, 288); box(x, .06, 2736, 288, 2854, 292); box(x, .36, 2750, 318, 2840, 324); box(x, .32, 2754, 324, 2760, 344); box(x, .32, 2830, 324, 2836, 344);
    // conservatory: a great arched glass wall, dead plants in pots
    x.save(); x.beginPath(); x.rect(2985, 150, 280, 136); x.arc(3125, 150, 140, Math.PI, 0); x.clip(); vgrad(x, 2985, 10, 3265, 286, sk[0], sk[1]); x.restore();
    for (let gx = 2985; gx <= 3265; gx += 40) box(x, .03, gx - 2, 10, gx + 2, 286); for (let gy2 = 70; gy2 < 286; gy2 += 52) box(x, .03, 2985, gy2, 3265, gy2 + 3);
    x.strokeStyle = gy(.38); x.lineWidth = 6; x.beginPath(); x.arc(3125, 150, 140, Math.PI, 0); x.stroke(); box(x, .38, 2982, 150, 2988, 286); box(x, .38, 3262, 150, 3268, 286); box(x, .48, 2976, 284, 3274, 292);
    for (const [cx, h] of [[3010, 70], [3125, 170], [3240, 90]]) { poly(x, [[cx - 20, 306], [cx + 20, 306], [cx + 14, 344], [cx - 14, 344]], .44 + .06 * a); box(x, .5, cx - 22, 302, cx + 22, 308);
      ln(x, cx, 302, cx + 4, 302 - h, 5, .42); for (let k = 0; k < 4; k++) { const by = 302 - h * (.4 + k * .17), s = k % 2 ? 1 : -1; ln(x, cx + 2, by, cx + s * (16 + k * 4), by + 18 - k * 3, 3, .42); } }
    // nursery: a crib, a shelf with a doll (the rocking horse rocks in live)
    for (const X of [3352, 3416]) box(x, .46, X, 256, X + 5, 344); box(x, .44, 3352, 264, 3421, 268); box(x, .44, 3352, 318, 3421, 322); for (let bx = 3362; bx < 3416; bx += 9) ln(x, bx, 268, bx, 318, 2, .42);
    box(x, .44, 3440, 196, 3540, 200); circ(x, 3470, 174, 8, .54); ell(x, 3470, 189, 9, 8, .46); box(x, .5, 3498, 184, 3510, 196); box(x, .4, 3514, 186, 3524, 196);
    // coat closet: door ajar onto a rail of coats, and a coat rack with a hat
    box(x, .36 + .06 * a, 3680, 180, 3790, 344); box(x, .04, 3690, 190, 3780, 344); ln(x, 3692, 202, 3778, 202, 2.5, .4);
    for (const [cx, l] of [[3706, .36], [3730, .4], [3754, .36], [3772, .46]]) { rr(x, cx - 10, 206, 20, 84, [8, 8, 2, 2], l); }
    poly(x, [[3790, 180], [3818, 170], [3818, 344], [3790, 344]], .44 + .06 * a); circ(x, 3810, 268, 3, .6);
    ln(x, 3850, 344, 3850, 190, 4, .46); ln(x, 3836, 344, 3850, 330, 3, .46); ln(x, 3864, 344, 3850, 330, 3, .46); ln(x, 3850, 200, 3836, 210, 3, .46); ln(x, 3850, 200, 3864, 210, 3, .46);
    ell(x, 3850, 186, 16, 4, .52); rr(x, 3840, 168, 20, 18, [6, 6, 0, 0], .52);
    // fireplace (fire in live) with a poker
    box(x, .38 + .06 * a, 3910, 236, 4040, 344); box(x, .5 + .06 * a, 3898, 228, 4052, 238); box(x, .03, 3934, 268, 4016, 344); box(x, .44, 3940, 336, 4010, 340);
    ln(x, 4050, 342, 4058, 262, 3, .48); circ(x, 4058, 260, 3, .52);
    // front doors: tall double doors under a fanlight, runner rug up to them
    box(x, .3, 3620, 352, 4360, 372); box(x, .46, 3620, 352, 4360, 355); box(x, .46, 3620, 369, 4360, 372);
    box(x, .32 + .06 * a, 4124, 66, 4316, 344);
    x.save(); x.beginPath(); x.rect(4140, 150, 160, 10); x.arc(4220, 150, 80, Math.PI, 0); x.clip(); vgrad(x, 4140, 70, 4300, 160, sk[0], sk[1]); x.restore();
    for (let k = 1; k < 6; k++) { const an = Math.PI + k * Math.PI / 6; ln(x, 4220, 150, 4220 + Math.cos(an) * 78, 150 + Math.sin(an) * 78, 3, .04); }
    box(x, .04, 4136, 152, 4304, 164);
    for (const dx of [4140, 4222]) { box(x, .42 + .06 * a, dx, 164, dx + 78, 344); x.strokeStyle = gy(.28); x.lineWidth = 4; x.strokeRect(dx + 12, 180, 54, 70); x.strokeRect(dx + 12, 266, 54, 64); }
    box(x, .06, 4218, 164, 4222, 344); x.strokeStyle = gy(.62); x.lineWidth = 3; for (const hx of [4206, 4234]) { x.beginPath(); x.arc(hx, 262, 7, 0, 7); x.stroke(); }
    x.strokeStyle = gy(.32); x.lineWidth = 1.5; for (const [cx, cy, s] of [[0, 24, 1], [W, 24, -1]]) for (let k = 1; k < 5; k++) { x.beginPath(); x.arc(cx, cy, k * 16, s > 0 ? 0 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI); x.stroke(); }
    grain(x, W, .03);
  },
  live(x, t, L){
    const W = this.w, dark = L.ev === 1;
    const lt = t % 11, bolt = lt < .12 || (lt > .25 && lt < .32) || (dark && (t % 5) < .1);
    if (bolt) { for (const [X, w] of [[652, 70], [1484, 60]]) { x.save(); x.beginPath(); x.rect(X, 105, w, 145); x.arc(X + w / 2, 105, w / 2, Math.PI, 0); x.clip(); box(x, .92, X, 60, X + w, 250); x.restore(); } }
    if (bolt) { x.save(); x.beginPath(); x.rect(2985, 150, 280, 136); x.arc(3125, 150, 140, Math.PI, 0); x.rect(4140, 150, 160, 10); x.arc(4220, 150, 80, Math.PI, 0); x.clip(); box(x, .92, 2985, 10, 4300, 330); x.restore();
      for (let gx = 2985; gx <= 3265; gx += 40) box(x, .03, gx - 2, 10, gx + 2, 286); for (let gy2 = 70; gy2 < 286; gy2 += 52) box(x, .03, 2985, gy2, 3265, gy2 + 3); }
    // ballroom chandelier, swinging a little from the ceiling
    x.save(); x.translate(2440, 24); x.rotate(Math.sin(t * .6) * .035);
    ln(x, 0, 0, 0, 70, 3, .44); x.strokeStyle = gy(.52); x.lineWidth = 4; x.beginPath(); x.ellipse(0, 96, 70, 10, 0, 0, 7); x.stroke(); x.beginPath(); x.ellipse(0, 80, 38, 6, 0, 0, 7); x.stroke();
    ln(x, 0, 70, 0, 116, 6, .5); circ(x, 0, 120, 7, .52); for (const k of [-60, -30, 0, 30, 60]) box(x, .56, k - 2, 84, k + 2, 96);
    if (!dark) { glow(x, 0, 90, 180, .1); for (const k of [-60, -30, 0, 30, 60]) flame(x, k, 84, t, k); }
    x.restore();
    // rocking horse, rocking by itself (harder when the house wakes)
    x.save(); x.translate(3480, 340); x.rotate(Math.sin(t * 1.6) * (L.ev === 0 ? .2 : .07));
    x.strokeStyle = gy(.5); x.lineWidth = 5; x.beginPath(); x.arc(0, -60, 62, Math.PI / 2 - .9, Math.PI / 2 + .9); x.stroke();
    ln(x, -22, -48, -34, -8, 4, .46); ln(x, 22, -48, 34, -8, 4, .46); ell(x, 0, -52, 30, 12, .52); poly(x, [[16, -58], [28, -92], [40, -88], [30, -50]], .52);
    ell(x, 42, -90, 14, 7, .52, .4); ln(x, 24, -90, 16, -62, 4, .38); ln(x, -28, -56, -42, -36, 4, .4); circ(x, 44, -93, 1.8, .1); x.restore();
    if (dark) shade(x, W, .5);
    else { for (let k = 0; k < 5; k++) flame(x, 842 + k * 19, 54, t, k); glow(x, 880, 80, 170, .12); circ(x, 776, 168, 10, .86); glow(x, 776, 168, 60, .2); }
    for (const cx of [1668, 1690, 1712]) flame(x, cx, 238, t, cx);
    for (let k = 0; k < 3; k++) flame(x, 3960 + k * 15, 334, t, k + 7); glow(x, 3975, 320, 80, .14);
    if (bolt) flash(x, W, .1);
    const look = Math.sin(t * .35) * 2.5, awake = L.ev === 0;
    if (awake) for (const cx of [1990, 2080, 2170]) for (const s of [-1, 1]) circ(x, cx + s * 3.5, 237.5, 2.2, .95);
    for (const [px, py, pw, ph] of PORTRAITS) for (const s of [-1, 1]) circ(x, px + pw / 2 + s * pw * .1 + look, py + ph * .4, awake ? 3.8 : 2.2, awake ? .95 : .56);
    const pa = Math.sin(t * 2.2) * .35, bx = 1290 + Math.sin(pa) * 34, by = 220 + Math.cos(pa) * 34; ln(x, 1290, 220, bx, by, 2.5, .56); circ(x, bx, by, 6, .62);
    const hand = awake ? -Math.PI / 2 : t * .03; ln(x, 1290, 186, 1290 + Math.cos(hand) * 11, 186 + Math.sin(hand) * 11, 2.5, .1);
    if (L.sky === "night" || awake) { const s2 = Math.abs(Math.cos(t * 3)); box(x, .66, 1168 - 3 * s2, 250, 1168 + 3 * s2, 268); }
    box(x, .22 + .16 * Math.max(0, Math.sin(t * 1.3)), 1424, 330, 1438, 344);
    x.fillStyle = gy(.44); person(x, {x:1830, y:344, h:94, dir:-1, hair:"short", pose:"stand"}, t);   // the butler, light enough to read
  }
});
})();
