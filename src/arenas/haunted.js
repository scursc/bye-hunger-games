// Haunted Mansion: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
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
})();
