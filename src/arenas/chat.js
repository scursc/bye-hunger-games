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
})();
