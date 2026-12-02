// Text-mode drawing: everything sits on a cell grid, like a real terminal.
// VT323 has no box, block or symbol glyphs, so lines, bars, banners and icons are drawn as pixels.
window.TTY = (() => {
  // One amber phosphor, many intensities. f6 is phosphor driven hot (near white).
  const C = {bg:"#0c0a07", f0:"#1f170b", f1:"#3d2d14", f2:"#6e5224", f3:"#a8792e", f4:"#e3a63c", f5:"#ffc966", f6:"#fff0d2", it:"#ff4b3e", hz:["#2a1404","#552606","#8a3c0a","#c25a12","#ff8a1f","#ffab5c","#ffd6ad"]};   // hz: stage hazards (hot orange), by brightness like f0..f6   // it: held items (red), the one thing not in amber
  const ICON = { // 7x7 pixel icons
    skull:  [".#####.","#######","#..#..#","#######",".##.##.","..#.#..",".#####."],
    cross:  ["..###..","..###..","#######","#######","#######","..###..","..###.."],
    blade:  ["......#",".....##","....##.","#.##...",".##....","##.#...","#......"],
    // what someone's holding (scene.js GEAR keys): sword = blade
    sword:  ["......#",".....##","....##.","#.##...",".##....","##.#...","#......"],
    knife:  [".......","......#",".....##","....##.",".###...",".##....","......."],
    spear:  ["....###",".....##","....#.#","...#...","..#....",".#.....","#......"],
    axe:    ["##.#.##","#######","##.#.##","...#...","...#...","...#...","...#..."],
    club:   [".....##","....###","...###.","..##...",".##....","##.....","#......"],
    pan:    [".###...","#####..","#####..",".###...","....#..",".....#.","......#"],
    tray:   ["...#...","..###..",".#####.","#######","#######",".......","#######"],
    paddle: ["....##.","...####","...###.","..#....",".#.....","#......","......."],
    bag:    ["..###..",".#...#.","#######","#######","#######","#######","......."],
    bow:    ["..#....",".#.#...","#..#...","#..####","#..#...",".#.#...","..#...."],
    food:   ["...#...","..#....",".#####.","#######","#######","#######",".#####."],
    chute:  [".#####.","#######","#.#.#.#",".#.#.#.","..#.#..","...#...","..###.."],
    star:   ["...#...","...#...","#######",".#####.","..###..",".##.##.","#.....#"],
    dot:    [".......","..###..",".#####.",".#####.",".#####.","..###..","......."],
    ring:   [".......","..###..",".#...#.",".#...#.",".#...#.","..###..","......."],
    right:  ["#......","###....","#####..","#######","#####..","###....","#......"],
    left:   ["......#","....###","..#####","#######","..#####","....###","......#"],
    rec:    [".......","..###..",".#####.",".#####.",".#####.","..###..","......."],
    eye:    [".......","..###..",".#...#.","#..#..#",".#...#.","..###..","......."],
    heart:  [".##.##.","#######","#######","#######",".#####.","..###..","...#..."],
    fork:   ["#.#.#..","#.#.#..","#.#.#..",".###...","..#....","..#....","..#...."],
    note:   ["..#####","..#...#","..#...#","..#...#","###.###","###.###","......."],
    drop:   ["...#...","...#...","..###..",".#####.",".#####.","..###..","......."],
    hollow: [".##.##.","#..#..#","#.....#","#.....#",".#...#.","..#.#..","...#..."]
  };
  const bannerCache = new Map();
  let scratch;
  function grid(ctx, cw, ch, fontPx){
    const font = `${fontPx}px VT323`, base = Math.round(ch * .8), line = Math.max(1, Math.round(cw * .16));
    const g = {ctx, cw, ch, fontPx, font, C,
      txt(c, r, s, col = C.f4, bg){
        s = String(s); if (!s.length) return 0;
        if (bg) { ctx.fillStyle = C[bg] || bg; ctx.fillRect(c * cw, r * ch, s.length * cw, ch); }
        ctx.fillStyle = C[col] || col; ctx.font = font; ctx.textBaseline = "alphabetic";
        ctx.textRendering = "optimizeSpeed";   // no fi/fl ligatures: every letter keeps its own cell
        ctx.fillText(s, c * cw, r * ch + base);
        return s.length;
      },
      rect(c, r, w, h, col){ ctx.fillStyle = C[col] || col; ctx.fillRect(c * cw, r * ch, w * cw, h * ch); },
      hl(c, r, len, col = C.f2, at = .5){ ctx.fillStyle = C[col] || col; ctx.fillRect(c * cw, Math.round(r * ch + ch * at - line / 2), len * cw, line); },
      vl(c, r, len, col = C.f2, at = .5){ ctx.fillStyle = C[col] || col; ctx.fillRect(Math.round(c * cw + cw * at - line / 2), r * ch, line, len * ch); },
      // Box lines run through the middle of the border cells, the way box-drawing glyphs do.
      box(c, r, w, h, col = C.f2, title, tcol = C.f4){
        ctx.fillStyle = C[col] || col;
        const x0 = Math.round(c * cw + cw / 2 - line / 2), y0 = Math.round(r * ch + ch / 2 - line / 2);
        const x1 = Math.round((c + w - 1) * cw + cw / 2 - line / 2), y1 = Math.round((r + h - 1) * ch + ch / 2 - line / 2);
        ctx.fillRect(x0, y0, x1 - x0 + line, line); ctx.fillRect(x0, y1, x1 - x0 + line, line);
        ctx.fillRect(x0, y0, line, y1 - y0 + line); ctx.fillRect(x1, y0, line, y1 - y0 + line);
        if (title) { g.rect(c + 2, r, title.length + 2, 1, C.bg); g.txt(c + 3, r, title, tcol); }
      },
      // Corner brackets only: a tracking box.
      brackets(x, y, w, h, col = C.f5, arm){ // pixel rect
        arm = arm || Math.min(w, h) * .22; const t = line + 1;
        ctx.fillStyle = C[col] || col;
        for (const [ax, ay, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
          ctx.fillRect(sx > 0 ? ax : ax - arm, sy > 0 ? ay : ay - t, arm, t);
          ctx.fillRect(sx > 0 ? ax : ax - t, sy > 0 ? ay : ay - arm, t, arm);
        }
      },
      // Segmented meter, one segment per cell.
      bar(c, r, len, frac, col = C.f4, off = C.f1){
        const n = Math.round(Math.max(0, Math.min(1, frac)) * len), pad = Math.max(1, Math.round(cw * .14)), h = Math.round(ch * .44);
        for (let i = 0; i < len; i++) { ctx.fillStyle = i < n ? (C[col] || col) : (C[off] || off); ctx.fillRect((c + i) * cw + pad, r * ch + Math.round((ch - h) / 2), cw - pad * 2, h); }
      },
      icon(c, r, name, col = C.f4){
        const m = ICON[name]; if (!m) return;
        const px = Math.max(1, Math.floor(Math.min(cw * 1.6, ch * .7) / 7)), ox = c * cw + Math.round((cw * 2 - px * 7) / 2), oy = r * ch + Math.round((ch - px * 7) / 2);
        ctx.fillStyle = C[col] || col;
        for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (m[y][x] === "#") ctx.fillRect(ox + x * px, oy + y * px, px, px);
      },
      // Big letters: the 8px pixel font, one pixel per half-cell (like a FIGlet banner).
      // scale 1: one font pixel per half cell; scale .5: per quarter cell (octant-sized). Returns width in cells.
      banner(c, r, s, col = C.f5, shadow = C.f1, scale = 1){
        const bm = bannerBits(s), pw = cw * scale, ph = ch / 2 * scale, x0 = c * cw, y0 = r * ch, gap = Math.max(1, Math.round(pw * .1));
        if (shadow) { ctx.fillStyle = C[shadow] || shadow; for (const [x, y] of bm.on) ctx.fillRect(x0 + (x + 1) * pw, y0 + (y + 1) * ph, pw, ph); }
        ctx.fillStyle = C[col] || col;
        for (const [x, y] of bm.on) ctx.fillRect(x0 + x * pw, y0 + y * ph, pw - gap, ph - gap);
        return Math.ceil(bm.w * scale);
      },
      bannerW: (s, scale = 1) => Math.ceil(bannerBits(s).w * scale),
      // Light shade made of dots (a stand-in for the missing ░ glyph).
      shade(c, r, w, h, col = C.f1){
        ctx.fillStyle = C[col] || col; const d = Math.max(1, Math.round(cw * .14));
        for (let y = 0; y < h * 2; y++) for (let x = 0; x < w; x++) ctx.fillRect((c + x) * cw + ((y & 1) ? cw * .62 : cw * .12), r * ch + y * ch / 2 + ch * .2, d, d);
      },
      // Wrap text into lines of at most w columns.
      wrap(s, w){
        const out = []; let cur = "";
        for (const word of String(s).split(/\s+/)) {
          if (!word) continue;
          if ((cur ? cur.length + 1 : 0) + word.length > w) { if (cur) out.push(cur); cur = word; while (cur.length > w) { out.push(cur.slice(0, w)); cur = cur.slice(w); } }
          else cur = cur ? cur + " " + word : word;
        }
        if (cur) out.push(cur);
        return out;
      }
    };
    return g;
  }
  function bannerBits(s){
    s = String(s).toUpperCase();
    let b = bannerCache.get(s); if (b) return b;
    scratch = scratch || document.createElement("canvas");
    const w = s.length * 8 + 2; scratch.width = w; scratch.height = 10;
    const x = scratch.getContext("2d", {willReadFrequently:true});
    x.clearRect(0, 0, w, 10); x.fillStyle = "#fff"; x.font = '8px "Press Start 2P"'; x.textBaseline = "top"; x.fillText(s, 0, 0);
    const d = x.getImageData(0, 0, w, 10).data, on = [];
    let maxX = 0;
    for (let yy = 0; yy < 10; yy++) for (let xx = 0; xx < w; xx++) if (d[(yy * w + xx) * 4 + 3] > 110) { on.push([xx, yy]); maxX = Math.max(maxX, xx); }
    b = {on, w:maxX + 2};
    if (document.fonts && document.fonts.check('8px "Press Start 2P"')) bannerCache.set(s, b);
    return b;
  }
  return {grid, C, ICON};
})();
