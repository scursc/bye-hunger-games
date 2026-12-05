// The Group Chat: people stand on the messages: painted with the shared helpers from arenas.js (window.ART). See the top of arenas.js for the tone rules.
(() => {
const {box, vgrad, piece, grain, gy, hz, hash, person, windowPane, H, poly, circ, ell, ln, rr, rg, glow, shade, flash, flame, steam, rain, sky, treeline, seg7} = ART;
/* ---------- The Group Chat: people stand on the messages ---------- */
function bubble(x, x0, y0, w, h, sent, lines = 2){
  rr(x, x0, y0, w, h, 18, sent ? .46 : .3); box(x, sent ? .58 : .42, x0 + 14, y0 + 1, x0 + w - 14, y0 + 4);
  poly(x, sent ? [[x0 + w - 24, y0 + h - 2], [x0 + w + 10, y0 + h + 6], [x0 + w - 6, y0 + h - 16]] : [[x0 + 24, y0 + h - 2], [x0 - 10, y0 + h + 6], [x0 + 6, y0 + h - 16]], sent ? .46 : .3);
  for (let k = 0; k < lines; k++) box(x, sent ? .64 : .52, x0 + 18, y0 + 14 + k * 14, x0 + w - 24 - hash(x0 + k) * w * .35, y0 + 21 + k * 14);
}
SCENE.add("chat", {
  w:4100, floor:355, name:"THE GROUP CHAT",
  zones:[
    {id:"reply", name:"REPLY THREAD", x0:100, x1:310, y:248},
    {id:"poll", name:"POLL", x0:400, x1:620, y:296},
    {id:"corn", name:"PINNED", x0:740, x1:960, y:172},
    {id:"voice", name:"VOICE MEMO", x0:1060, x1:1260, y:276},
    {id:"side", name:"SIDE CHAT", x0:1340, x1:1500, y:212},
    {id:"meme", name:"MEMES", x0:1556, x1:1666, y:296},
    {id:"typing", name:"TYPING...", x0:1784, x1:1980, y:290},
    {id:"react", name:"REACTIONS", x0:2090, x1:2320, y:238},
    {id:"photos", name:"PHOTO DUMP", x0:2446, x1:2694, y:200},
    {id:"seen", name:"SEEN BY 23", x0:2800, x1:3010, y:222},
    {id:"deleted", name:"DELETED", x0:3110, x1:3300, y:262},
    {id:"stickers", name:"STICKERS", x0:3440, x1:3600, y:272},
    {id:"unread", name:"412 UNREAD", x0:3746, x1:3976, y:230}
  ],
  paint(x, L){
    const W = this.w;
    vgrad(x, 0, 0, W, H, .06, .04);
    x.strokeStyle = gy(.14); x.lineWidth = 2.5;
    for (let i = 0; i < 220; i++) { const dx = i < 90 ? hash(i) * 1700 : 1700 + hash(i) * (W - 1700), dy = 60 + hash(i * 3) * 280; x.beginPath();
      if (i % 3 === 0) x.arc(dx, dy, 6, 0, 7); else if (i % 3 === 1) { x.moveTo(dx - 6, dy); x.lineTo(dx + 6, dy); x.moveTo(dx, dy - 6); x.lineTo(dx, dy + 6); } else { x.moveTo(dx - 8, dy + 3); x.quadraticCurveTo(dx, dy - 8, dx + 8, dy + 3); } x.stroke(); }
    box(x, .22, 0, 0, W, 44); box(x, .44, 0, 44, W, 46); circ(x, 40, 22, 15, .58); box(x, .6, 66, 12, 250, 20); box(x, .38, 66, 26, 170, 32);
    box(x, .2, 0, 356, W, H); box(x, .44, 0, 355, W, 357); rr(x, 70, 366, W - 200, 26, 13, .1); box(x, .34, 90, 376, 300, 382); circ(x, W - 90, 379, 15, .8); circ(x, 36, 379, 12, .42);
    rr(x, 600, 62, 140, 18, 9, .26); box(x, .5, 630, 69, 710, 73);
    for (const [bx, by, bw, s] of [[210, 104, 150, 1], [470, 150, 120, 0], [1090, 88, 180, 1], [1250, 146, 110, 0], [1540, 112, 120, 1], [300, 186, 92, 0], [1010, 200, 96, 0], [620, 230, 80, 1], [1830, 150, 140, 0], [2130, 110, 170, 1], [2360, 150, 70, 0], [2860, 112, 150, 0], [3160, 160, 110, 1], [3460, 120, 170, 1], [3790, 120, 130, 0], [4000, 200, 70, 1]]) bubble(x, bx, by, bw, 30, s, 1);
    bubble(x, 84, 248, 244, 56, false, 2); rr(x, 98, 262, 6, 30, 3, .6);
    bubble(x, 384, 296, 252, 52, true, 0);
    rr(x, 718, 166, 264, 72, 22, .6); bubble(x, 722, 172, 256, 62, false, 2);
    circ(x, 732, 172, 11, .76); ln(x, 732, 176, 726, 196, 3, .56);
    bubble(x, 1046, 276, 228, 54, true, 0); circ(x, 1074, 303, 13, .66); poly(x, [[1069, 296], [1069, 310], [1081, 303]], .2);
    bubble(x, 1326, 212, 188, 72, false, 0); rr(x, 1344, 230, 120, 36, 12, .16); box(x, .44, 1356, 242, 1440, 247); box(x, .44, 1356, 253, 1410, 257);
    bubble(x, 1542, 296, 140, 54, true, 0); box(x, .3, 1554, 304, 1670, 344); circ(x, 1640, 316, 7, .66); poly(x, [[1556, 344], [1594, 318], [1622, 344]], .16); poly(x, [[1600, 344], [1636, 326], [1668, 344]], .22);
    for (const [cx, cy] of [[330, 310], [636, 352], [976, 244], [1274, 334], [1510, 290], [2040, 330], [2400, 236], [2750, 330], [3060, 300], [3700, 296]]) for (let k = 0; k < 3; k++) circ(x, cx - k * 13, cy, 5, .5);
    bubble(x, 36, 318, 76, 30, false, 0);
    rr(x, 3260, 62, 140, 18, 9, .26); box(x, .5, 3290, 69, 3370, 73);
    // typing...: an empty received bubble; the dots bounce in live()
    bubble(x, 1764, 290, 236, 58, false, 0);
    // reactions: a sent message with a row of reaction pills hanging off its bottom edge
    bubble(x, 2076, 238, 262, 62, true, 2);
    for (let k = 0; k < 3; k++) { const px = 2100 + k * 78; rr(x, px - 4, 300, 70, 42, 21, .12); rr(x, px, 304, 62, 34, 17, .44); circ(x, px + 19, 321, 11, .62); box(x, .62, px + 38, 318, px + 50, 324); }
    // photo dump: a 3x2 grid of photos (dark frames, a hill and a sun each), "+12" on the last
    rr(x, 2436, 200, 268, 150, 14, .44);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const tx = 2444 + c * 86, ty = 208 + r * 70;
      box(x, .14, tx, ty, tx + 80, ty + 64); poly(x, [[tx, ty + 64], [tx + 22 + hash(r * 3 + c) * 30, ty + 26], [tx + 80, ty + 64]], .46); circ(x, tx + 62, ty + 16, 6, .72); }
    rr(x, 2630, 286, 54, 26, 13, .58); box(x, .2, 2640, 297, 2652, 301); box(x, .2, 2644, 293, 2648, 305); box(x, .2, 2658, 293, 2674, 305);
    // seen by 23: a sent message, a double tick, and the row of tiny read-receipt faces under it
    bubble(x, 2790, 222, 226, 54, true, 2);
    for (const o of [0, 14]) { ln(x, 2800 + o, 296, 2808 + o, 304, 4, .6); ln(x, 2808 + o, 304, 2822 + o, 288, 4, .6); }
    for (let k = 0; k < 10; k++) circ(x, 2850 + k * 15, 298, 9, k % 2 ? .4 : .56);
    rr(x, 2850, 316, 150, 20, 10, .16); box(x, .48, 2862, 323, 2980, 329);
    // deleted message: a dashed outline with a no-entry sign and a grey line of text
    rr(x, 3096, 262, 222, 54, 18, .1); x.setLineDash([12, 8]); x.strokeStyle = gy(.5); x.lineWidth = 4; x.beginPath(); x.roundRect(3096, 262, 222, 54, 18); x.stroke(); x.setLineDash([]);
    circ(x, 3126, 289, 13, .5); circ(x, 3126, 289, 8, .1); ln(x, 3120, 295, 3132, 283, 4, .5); box(x, .38, 3150, 286, 3290, 292);
    // sticker pile: a heap of tilted stickers, a frog on top, a GIF square with a play triangle
    poly(x, [[3396, 354], [3440, 276], [3600, 276], [3650, 354]], .3);
    for (let i = 0; i < 16; i++) { const sx = 3410 + hash(i * 5.3) * 210, sy = 290 + hash(i * 2.9) * 54, a = hash(i * 7) - .5, sz = 22 + hash(i) * 16;
      x.save(); x.translate(sx, sy); x.rotate(a); rr(x, -sz / 2, -sz / 2, sz, sz, i % 3 ? 6 : sz / 2, .36 + hash(i * 1.7) * .22); x.restore(); }
    rr(x, 3438, 272, 166, 10, 5, .44);
    ell(x, 3610, 300, 22, 18, .5); circ(x, 3600, 284, 7, .56); circ(x, 3620, 284, 7, .56); circ(x, 3600, 284, 3, .1); circ(x, 3620, 284, 3, .1); ln(x, 3598, 304, 3622, 304, 3, .2);
    rr(x, 3416, 300, 40, 34, 6, .56); poly(x, [[3430, 308], [3430, 326], [3445, 317]], .14);
    // 412 unread: the big badge, and the jump-to-latest arrow under it
    rr(x, 3732, 230, 260, 72, 36, .5); seg7(x, "412", 3800, 244, 42, .74);
    circ(x, 3862, 330, 20, .44); ln(x, 3852, 326, 3862, 336, 4, .12); ln(x, 3862, 336, 3872, 326, 4, .12);
    grain(x, W, .02);
  },
  live(x, t, L){
    const W = this.w, et = L.et || 0, war = L.ev === 1;
    for (let k = 0; k < 3; k++) circ(x, 56 + k * 17, 334 - Math.max(0, Math.sin(t * 6 - k * .8)) * 5, 4.5, .7);
    for (let k = 0; k < 3; k++) { const f = .3 + .5 * hash(k * 4) + (war ? .4 * Math.sin(t * 5 + k * 2) : .03 * Math.sin(t + k));
      box(x, .22, 400, 306 + k * 13, 620, 313 + k * 13); box(x, .62, 400, 306 + k * 13, 400 + 220 * Math.max(.05, Math.min(1, f)), 313 + k * 13); }
    const ph = (t * .12) % 1; for (let k = 0; k < 28; k++) { const bx = 1096 + k * 5.8, h = 4 + hash(k * 9) * 18; box(x, k / 28 < ph ? .72 : .4, bx, 303 - h / 2, bx + 3.5, 303 + h / 2); }
    for (let k = 0; k < 3; k++) circ(x, 1840 + k * 44, 319 - Math.max(0, Math.sin(t * 5 - k * .9)) * 8, 10, Math.sin(t * 5 - k * .9) > .3 ? .76 : .5);
    if ((t % 2) < 1.4) circ(x, W - 60, 22, 10, .86);
    if (L.ev === 0) { // someone's mom joins
      const s = Math.min(1, et / .8); for (let o = 0; o < W - 700; o += 1000) { const ox = o - 620 * Math.pow(1 - s, 3);
      rr(x, 560 + ox, 50, 230, 20, 10, .4); box(x, .64, 590 + ox, 57, 760 + ox, 62);
      bubble(x, 110 + ox, 84, 470, 96, false, 3); circ(x, 84 + ox, 168, 18, .58);
      for (let k = 0; k < 4; k++) circ(x, 420 + ox + k * 34, 150, 12, .66); } }
    if (war) for (let i = 0; i < 12; i++) { const s = Math.floor(t * 3) * 13 + i, bx = 60 + hash(s) * (W - 260), by = 60 + hash(s * 3) * 220; bubble(x, bx, by, 70 + hash(s * 7) * 90, 28, hash(s * 11) > .5, 1); }
  }
});
})();
