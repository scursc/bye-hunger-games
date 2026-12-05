// Pirate Seas: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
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
})();
