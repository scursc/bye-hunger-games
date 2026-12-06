// Pirate Seas: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
/* ---------- Pirate Seas ---------- */
function tentacle(x, bx, by, h, dir, t){
  const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([bx + Math.sin(u * 3 + t * 1.5) * 26 * u + dir * u * u * 70, by - h * u]); }
  for (let k = 0; k < 12; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], w = 26 * (1 - k / 12) + 4;
    ln(x, x0, y0, x1, y1, w, .5); ln(x, x0 + dir * w * .3, y0, x1 + dir * w * .3, y1, 3, .72); if (k % 2 === 0) circ(x, x0 - dir * w * .18, y0, w * .14, .8); }
}
// no waves drawn over the new solid places: [x0, x1, below y]
const WAVEGAP = [[2010, 2290, 342], [2310, 2690, 362], [2680, 3030, 342], [3000, 3260, 340], [3270, 3740, 362], [3990, 4400, 346]];
SCENE.add("pirates", {
  w:4400, name:"THE SHIP",
  floorAt(x){
    if (x >= 4040 && x <= 4360) return 292;
    if (x >= 3740 && x < 4040) return 296;
    if (x >= 3330 && x <= 3640) return 334;
    if (x >= 3050 && x <= 3230) return 318;
    if (x >= 2720 && x <= 2970) return 296;
    if (x >= 2380 && x <= 2640) return 334;
    if (x >= 2050 && x <= 2270) return 318;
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
    {id:"island", name:"THE ISLAND", x0:1650, x1:1880, y:330},
    {id:"rowboat", name:"ROWBOAT", x0:2070, x1:2250, y:318},
    {id:"sandbar", name:"X MARKS THE SPOT", x0:2400, x1:2620, y:334},
    {id:"wreck", name:"THE WRECK", x0:2740, x1:2950, y:296},
    {id:"reef", name:"THE REEF", x0:3060, x1:3220, y:318},
    {id:"cave", name:"SKULL CAVE", x0:3380, x1:3600, y:334},
    {id:"dock", name:"THE DOCK", x0:3760, x1:3990, y:296},
    {id:"lighthouse", name:"LIGHTHOUSE", x0:4070, x1:4330, y:292}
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
    // the chest that washed up on the island beach (the feast)
    rr(x, 1700, 304, 54, 26, 3, .58); poly(x, [[1700, 304], [1754, 304], [1760, 288], [1704, 284]], .5); for (const bx of [1710, 1740]) box(x, .58, bx, 286, bx + 5, 330);
    // captain's wheel
    box(x, .36, 1354, 190, 1366, 222); x.strokeStyle = gy(.6); x.lineWidth = 5; x.beginPath(); x.arc(1360, 186, 26, 0, 7); x.stroke();   // clear of the sail so it reads
    for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4; ln(x, 1360, 186, 1360 + Math.cos(an) * 34, 186 + Math.sin(an) * 34, 3.5, .56); }
    // the rowboat (the lifeboat), oars out
    ln(x, 2090, 312, 2030, 352, 6, .46); ln(x, 2230, 312, 2290, 352, 6, .46); ell(x, 2028, 354, 12, 5, .5); ell(x, 2292, 354, 12, 5, .5);
    poly(x, [[2040, 306], [2280, 306], [2258, 340], [2064, 340]], .38 + .06 * a); box(x, .54, 2036, 303, 2284, 309); box(x, .2, 2060, 320, 2262, 323);
    for (const sx of [2110, 2210]) box(x, .5, sx, 309, sx + 10, 330);
    // the sandbar: an X, a shovel and a dug hole
    ell(x, 2510, 350, 180, 24, .44 + .1 * a); ell(x, 2470, 344, 30, 6, .2); ell(x, 2440, 340, 22, 8, .5);
    ln(x, 2524, 340, 2584, 272, 10, .56); ln(x, 2584, 340, 2524, 272, 10, .56);
    ln(x, 2610, 338, 2636, 262, 5, .5); rr(x, 2600, 330, 22, 16, 4, .56); ln(x, 2628, 262, 2646, 266, 5, .5);
    // the wreck: half-sunk hull, broken mast, ribs at the stern
    poly(x, [[2700, 332], [2716, 300], [2960, 290], [3010, 236], [3024, 300], [3000, 340]], .34 + .06 * a);
    x.save(); x.clip(); for (let y = 304; y < 340; y += 13) box(x, .2, 2690, y, 3030, y + 3); ell(x, 2900, 318, 22, 12, .07); x.restore();
    ln(x, 2716, 298, 2960, 288, 5, .54);
    for (const [rx, h] of [[2728, 54], [2752, 70], [2776, 46]]) { x.strokeStyle = gy(.46); x.lineWidth = 6; x.beginPath(); x.moveTo(rx, 298); x.quadraticCurveTo(rx - 22, 298 - h * .6, rx - 6, 298 - h); x.stroke(); }
    ln(x, 2870, 292, 2808, 120, 9, .44); poly(x, [[2826, 168], [2900, 180], [2884, 214], [2900, 232], [2836, 226]], night ? .26 : .38 + .08 * a);
    // the reef: jagged rocks
    poly(x, [[3090, 330], [3106, 250], [3130, 228], [3150, 262], [3176, 214], [3200, 270], [3214, 330]], .36 + .05 * a); for (const [rx, ry] of [[3130, 228], [3176, 214]]) poly(x, [[rx - 10, ry + 14], [rx, ry], [rx + 8, ry + 14]], .52);
    poly(x, [[3040, 336], [3056, 318], [3080, 312], [3100, 320], [3126, 306], [3160, 316], [3190, 310], [3226, 322], [3246, 338]], .4 + .06 * a);
    for (const [rx, ry] of [[3080, 312], [3126, 306], [3190, 310]]) poly(x, [[rx - 14, ry + 6], [rx, ry], [rx + 12, ry + 6]], .54);
    for (const [rx, rh] of [[3010, 26], [3270, 34]]) poly(x, [[rx - 16, 340], [rx - 4, 340 - rh], [rx + 14, 340]], .38);
    // skull cave: a cliff with a dark mouth and a carved skull
    poly(x, [[3290, 340], [3316, 256], [3360, 176], [3430, 126], [3520, 108], [3612, 136], [3680, 206], [3716, 290], [3732, 340]], .34 + .06 * a);
    for (const [cx, cy, r] of [[3360, 230, 26], [3650, 240, 30], [3560, 140, 22]]) ell(x, cx, cy, r, r * .5, .42);
    ell(x, 3500, 350, 230, 20, .44 + .1 * a);
    x.fillStyle = gy(.06); x.beginPath(); x.moveTo(3426, 338); x.quadraticCurveTo(3420, 220, 3500, 216); x.quadraticCurveTo(3580, 220, 3574, 338); x.fill();
    circ(x, 3500, 176, 24, .54); rr(x, 3486, 190, 28, 16, 3, .54); circ(x, 3491, 174, 6, .1); circ(x, 3509, 174, 6, .1);
    for (const tx of [3404, 3596]) { box(x, .44, tx - 3, 270, tx + 3, 312); rr(x, tx - 6, 262, 12, 10, 2, .4); }
    // the dock, on posts, out to the lighthouse rock
    for (let px = 3760; px <= 4040; px += 46) box(x, .32, px, 300, px + 9, 380);
    box(x, .48 + .06 * a, 3740, 296, 4060, 305); for (let px = 3760; px < 4060; px += 22) box(x, .3, px, 296, px + 2, 305);
    for (const bx of [3780, 3960]) { rr(x, bx - 7, 282, 14, 14, 4, .5); }
    rr(x, 3880, 254, 34, 42, 6, .42); for (const by of [262, 286]) box(x, .54, 3880, by, 3914, by + 3);
    box(x, .4, 4004, 238, 4010, 296);
    // the lighthouse on its rock: striped tower, gallery, lamp room
    poly(x, [[4030, 292], [4370, 292], [4400, 344], [4010, 344]], .38 + .06 * a); for (const [rx, r] of [[4060, 18], [4320, 24]]) ell(x, rx, 300, r, 10, .44);
    x.fillStyle = gy(.44); x.beginPath(); x.moveTo(4150, 292); x.lineTo(4250, 292); x.lineTo(4234, 112); x.lineTo(4166, 112); x.closePath(); x.fill();
    x.save(); x.clip(); for (let y = 136; y < 292; y += 52) box(x, .58, 4140, y, 4260, y + 24); x.restore();
    rr(x, 4186, 250, 28, 42, [12, 12, 0, 0], .08);
    box(x, .54, 4152, 102, 4248, 112); for (let k = 0; k < 7; k++) box(x, .5, 4156 + k * 14, 88, 4159 + k * 14, 102);
    box(x, .3, 4172, 66, 4228, 102); poly(x, [[4164, 68], [4236, 68], [4200, 38]], .46); circ(x, 4200, 34, 4, .5);
    grain(x, W, .03);
  },
  live(x, t, L){
    const W = this.w, et = L.et || 0, storm = L.ev === 1, amp = storm ? 2.2 : 1;
    if (storm) shade(x, W, .3);
    for (let k = 0; k < 6; k++) { const y = 304 + k * 16, o = (t * (18 + k * 6)) % 90; x.strokeStyle = gy(.52 - k * .03); x.lineWidth = 3.5; x.beginPath();
      for (let xx = -90 + o; xx < W; xx += 90) { if (xx > 196 && xx < 1440) continue; if (xx > 1560 && xx < 1990 && y < 360) continue; if (WAVEGAP.some(([g0, g1, gy0]) => xx > g0 && xx < g1 && y < gy0)) continue; x.moveTo(xx, y); x.quadraticCurveTo(xx + 22, y - 6 * amp, xx + 45, y); } x.stroke(); }
    x.fillStyle = gy(.05); x.beginPath(); x.moveTo(706, 14); for (let k = 0; k <= 6; k++) x.lineTo(706 + k * 9, 14 + Math.sin(t * 4 - k * .8) * 3); for (let k = 6; k >= 0; k--) x.lineTo(706 + k * 9, 42 + Math.sin(t * 4 - k * .8) * 3); x.fill();
    circ(x, 730, 26 + Math.sin(t * 4 - 2.7) * 3, 5, .72);
    const pb = Math.abs(Math.sin(t * 3)) * 3; ell(x, 620, 274 - pb, 7, 11, .56); circ(x, 624, 262 - pb, 5, .6); poly(x, [[628, 260 - pb], [636, 263 - pb], [628, 266 - pb]], .7);
    if (L.sky === "night") for (const [lx, ly] of [[1424, 232], [240, 250]]) { circ(x, lx, ly, 5, .88); glow(x, lx, ly, 46, .18); }
    // lighthouse lamp and its sweeping beam, cave torches, dock lantern
    const ba = Math.sin(t * .6) * 1.2 + Math.PI, bl = 460; x.fillStyle = "rgba(255,255,255,.34)";
    for (const s of [0, Math.PI]) { const an = ba + s; x.beginPath(); x.moveTo(4200, 84); x.lineTo(4200 + Math.cos(an - .06) * bl, 84 + Math.sin(an - .06) * bl * .25); x.lineTo(4200 + Math.cos(an + .06) * bl, 84 + Math.sin(an + .06) * bl * .25); x.fill(); }
    glow(x, 4200, 84, 50, .3); circ(x, 4200, 84, 11, .95);
    flame(x, 3404, 262, t, 1); flame(x, 3596, 262, t, 2);
    circ(x, 4007, 232, 6, L.sky === "night" ? .88 : .7); if (L.sky === "night") glow(x, 4007, 232, 46, .18);
    if (L.ev !== 0) for (const [bx, dir, ph] of [[60, 1, 0], [560, -1, 2], [1060, 1, 3], [1410, -1, 4]]) tentacle(x, bx, 392, 175 + Math.sin(t * .7 + ph) * 20, dir, t);   // the kraken follows the ship, so some of it is always in shot
    if (L.ev === 0) { const g = Math.min(1, et / 3); for (const [bx, h, dir] of [[256, 210, 1], [580, 160, -1], [1120, 190, 1], [1470, 240, -1], [2310, 200, 1], [2660, 170, -1], [3030, 230, 1], [3740, 200, -1], [4420, 220, -1]]) tentacle(x, bx, 392, h * g, dir, t); }
    if (storm) { rain(x, W, t); if ((t % 6) < .14) { flash(x, W, .22); x.strokeStyle = gy(.95); x.lineWidth = 3; x.beginPath(); x.moveTo(1640, 0); x.lineTo(1610, 80); x.lineTo(1650, 90); x.lineTo(1600, 200); x.moveTo(3260, 0); x.lineTo(3230, 80); x.lineTo(3270, 90); x.lineTo(3220, 200); x.stroke(); } }
  }
});
})();
