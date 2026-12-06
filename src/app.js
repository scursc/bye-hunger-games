// Bye Hunger Games: the app. Home (pick an arena, edit the tributes) and the play screen
// (a transcript on the left, the tracking camera on the right). Everything is drawn on a text
// grid into one canvas, then shown through the CRT glass (crt.js).
// URL: ?auto starts a game at once, ?arena=lava ?seed=7 ?speed=4 for testing, ?raw skips the glass.
(async function(){
const out = document.getElementById("screen"), ed = document.getElementById("ed");
const src = document.createElement("canvas"), ctx = src.getContext("2d");
const qs = new URLSearchParams(location.search);
await Promise.race([Promise.all([document.fonts.load("40px VT323"), document.fonts.load('8px "Press Start 2P"')]), new Promise(r => setTimeout(r, 5000))]);
const glass = !qs.has("raw") && CRT.init(out);
const surface = glass ? out : src;
if (!glass) { src.id = "screen"; out.replaceWith(src); }
const C = TTY.C, CPS = 34, VIS = 24, MAXCAST = 36, MINCAST = 4;
const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const backOut = x => x >= 1 ? 1 : 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const now = () => performance.now() / 1000;

/* ---------- settings and roster (saved per browser) ---------- */
const ARENAS = SCN.slice().sort((a, b) => a.order - b.order);
const OKEY = "bhg.opts.v1";
const opts = Object.assign({arena:"lava", speed:1, story:false, manual:false}, (() => { try { return JSON.parse(localStorage.getItem(OKEY)) || {}; } catch (e) { return {}; } })(), {sponsor:""});   // every launch starts with nobody sponsored (Jaz)
if (qs.get("arena")) opts.arena = qs.get("arena");
if (!ARENAS.some(s => s.id === opts.arena)) opts.arena = "lava";
if (![1, 2, 4].includes(opts.speed)) opts.speed = 1;
const saveOpts = () => { try { localStorage.setItem(OKEY, JSON.stringify(opts)); } catch (e) {} };
let cast = CAST.load();
const saveCast = () => CAST.save(cast);
const arenaObj = () => ARENAS.find(s => s.id === opts.arena);
const views = new Map(), viewOf = id => { if (!views.has(id)) views.set(id, SCENE.view(id)); return views.get(id); };

let screen = "home", TR = null, PLAY = null, M = {cw:8, ch:16, ox:0, oy:0};
let hits = [], pc = -99, pr = -99, msg = null;
const HS = {focus:"arena", row:0, col:1, adj:false, scroll:0, editing:-1, before:"", echo:"ready", echoT:0, confirm:0, adv:false};   // adv: the Advanced table (accessories, export/import)
const hit = (c, r, w, h, fn, right) => hits.push({c, r, w, h, fn, right});
const over = (c, r, w, h = 1) => pc >= c && pc < c + w && pr >= r && pr < r + h;
const echo = s => { HS.echo = s; HS.echoT = now(); };
const note = s => { msg = {text:s, t:now()}; };

/* ---------- home actions ---------- */
function ensureVisible(i){ if (i < HS.scroll) HS.scroll = i; if (i >= HS.scroll + VIS) HS.scroll = i - VIS + 1; HS.scroll = clamp(HS.scroll, 0, Math.max(0, cast.length - VIS)); }
function uniqueName(n, skip){ let o = n, k = 2; const taken = new Set(cast.filter((_, i) => i !== skip).map(c => c.name.toLowerCase())); while (taken.has(o.toLowerCase())) o = n.slice(0, 11) + " " + k++; return o; }
function pick(i, col){ HS.row = clamp(i, 0, cast.length - 1); HS.col = col; HS.focus = "cast"; ensureVisible(HS.row); }
function setArena(id){ opts.arena = id; if (!arenaObj().story) opts.story = false; saveOpts(); echo(`arena ${id}`); }
function startEdit(i){ pick(i, 1); HS.editing = i; HS.before = cast[i].name; ed.value = cast[i].name; ed.focus({preventScroll:true}); ed.select(); }
function commitEdit(){
  const i = HS.editing; if (i < 0) return; HS.editing = -1;
  let n = ed.value.replace(/[\[\]{}|<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 14);
  if (!n) n = HS.before; n = uniqueName(n, i);
  cast[i].name = n; if (opts.sponsor === HS.before) opts.sponsor = n;
  saveCast(); saveOpts(); if (n !== HS.before) echo(`rename ${HS.before} ${n}`); ed.blur();
}
function cancelEdit(){ const i = HS.editing; if (i < 0) return; HS.editing = -1; cast[i].name = HS.before; ed.blur(); }
ed.addEventListener("input", () => { if (HS.editing >= 0) cast[HS.editing].name = ed.value.slice(0, 14); });
ed.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); commitEdit(); } else if (e.key === "Escape") { e.preventDefault(); cancelEdit(); } });
ed.addEventListener("blur", commitEdit);
const STAT = ["str", "wit", "luck"];
// Advanced: accessories. "" = random (the name picks one).
const ACCS = ["", ...CAST.ACC], ACCNAME = {tophat:"top hat", partyhat:"party hat", propeller:"propeller beanie", viking:"viking horns", chef:"chef hat", groucho:"nose glasses", shades:"sunglasses", clownnose:"clown nose", bowtie:"bow tie", floatie:"pool floatie"};
const accName = a => ACCNAME[a] || a;
function toggleAdv(){ HS.adv = !HS.adv; HS.adj = false; HS.col = Math.min(HS.col, HS.adv ? 2 : 5); echo(HS.adv ? "advanced: accessories, export, import" : "back to tributes"); }
function adjust(i, col, d){
  const c = cast[i]; if (!c || col === 1) return;
  if (HS.adv) { if (col === 2) { const k = (ACCS.indexOf(c.acc || "") + d + ACCS.length) % ACCS.length; if (ACCS[k]) c.acc = ACCS[k]; else delete c.acc;
    echo(`set ${c.name}.accessory ${c.acc ? accName(c.acc) : "random (" + accName(CAST.accOf(c)) + ")"}`); saveCast(); return; } if (col > 2) return; }
  if (col === 0) { const D = Math.max(12, cast.length, ...cast.map(t => t.d)); c.d = c.d + d > D ? 1 : c.d + d < 1 ? D : c.d + d; echo(`set ${c.name}.district ${c.d}`); }
  else if (col === 2) { c.g = c.g === "f" ? "m" : "f"; echo(`set ${c.name}.pronouns ${c.g === "f" ? "she/her" : "he/him"}`); }
  else { const k = STAT[col - 3]; c[k] = clamp(c[k] + d, 1, 10); echo(`set ${c.name}.${k} ${c[k]}`); }
  saveCast();
}
function setStat(i, k, v){ cast[i][k] = v; saveCast(); echo(`set ${cast[i].name}.${k} ${v}`); }
function addTribute(){
  if (cast.length >= MAXCAST) return echo(`the arena holds ${MAXCAST} tributes at most`);
  const counts = new Map();
  for (const c of cast) counts.set(c.d, (counts.get(c.d) || 0) + 1);
  let d = 1;
  while ((counts.get(d) || 0) >= 2) d++;
  if (d > 99) return echo("district 99 is the limit");
  cast.push({name:uniqueName("Tribute " + (cast.length + 1), -1), d, g:cast.some(c => c.d === d && c.g === "m") ? "f" : "m", str:5, wit:5, luck:5});
  saveCast(); echo(`new tribute in district ${d}`); startEdit(cast.length - 1);
}
function removeTribute(i){
  if (!cast[i]) return;
  const [c] = cast.splice(i, 1); if (opts.sponsor === c.name) opts.sponsor = "";
  HS.row = clamp(HS.row, 0, cast.length - 1); ensureVisible(HS.row); saveCast(); saveOpts(); echo(`remove ${c.name}`);
}
function shuffleStats(){ for (const c of cast) for (const k of STAT) c[k] = 2 + Math.floor(Math.random() * 8); saveCast(); echo("shuffle stats"); }
// same team sizes, new teammates; the table is re-sorted so teams sit together
function shuffleTeams(){
  const ds = cast.map(c => c.d);
  for (let i = ds.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ds[i], ds[j]] = [ds[j], ds[i]]; }
  cast.forEach((c, i) => { c.d = ds[i]; }); cast.sort((a, b) => a.d - b.d); saveCast(); echo("shuffle teams");
}
function resetStats(){
  if (HS.confirm < now()) { HS.confirm = now() + 3; return echo("press R again to set every stat back to 5"); }
  HS.confirm = 0; for (const c of cast) for (const k of STAT) c[k] = 5; saveCast(); echo("reset stats");
}
// The roster as a .json file: carry your tributes to another browser or device.
function exportCast(){
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(cast.map(CAST.clean), null, 1)], {type:"application/json"}));
  a.download = "bhg-tributes.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); echo(`export ${cast.length} tributes`);
}
function importCast(){
  const f = document.createElement("input"); f.type = "file"; f.accept = ".json,application/json";
  f.onchange = async () => {
    try {
      const seen = new Set(), list = JSON.parse(await f.files[0].text()).map(CAST.clean)
        .filter(c => c.name && !seen.has(c.name.toLowerCase()) && seen.add(c.name.toLowerCase())).slice(0, MAXCAST);
      if (list.length < 2) throw 0;
      cast = list; HS.row = 0; ensureVisible(0); saveCast(); echo(`import ${cast.length} tributes`);
    } catch (e) { echo("import failed: not a tribute file"); }
  };
  f.hidden = true; document.body.append(f); f.click(); setTimeout(() => f.remove(), 60000);   // attached: some browsers ignore a detached file input
}
function cycleSponsor(d){ const list = ["", ...cast.map(c => c.name)]; let i = list.indexOf(opts.sponsor); if (i < 0) i = 0; opts.sponsor = list[(i + d + list.length) % list.length]; saveOpts(); echo(`sponsor ${opts.sponsor || "nobody"}`); }
function cycleSpeed(){ opts.speed = opts.speed === 1 ? 2 : opts.speed === 2 ? 4 : 1; saveOpts(); echo(`speed ${opts.speed}x`); }
function toggleMode(){ if (!arenaObj().story) return; opts.story = !opts.story; saveOpts(); echo(opts.story ? "mode story" : "mode random"); }
// Auto off: every beat waits for ENTER (or a click on NEXT) before the story moves on.
function toggleAuto(){ opts.manual = !opts.manual; saveOpts(); (screen === "play" ? note : echo)(opts.manual ? "auto off: ENTER moves the story on" : "auto on"); }
function startGame(){
  if (HS.editing >= 0) commitEdit(); if (TR) return;
  const S = arenaObj(), story = opts.story && !!S.story;
  if (!story && cast.length < MINCAST) return echo(`the games need at least ${MINCAST} tributes · press N to add one (${cast.length} so far)`);
  PLAY = newGame(S, (story ? CAST.DEF : cast).map(c => ({...c})), story);
  if (glass) TR = {kind:"in", t:0}; else screen = "play";
}
function leaveGame(){ if (TR) return; if (glass) TR = {kind:"out", t:0}; else { screen = "home"; PLAY = null; } }
function rematch(){ const P = PLAY; const fn = () => { PLAY = newGame(P.S, (P.story ? CAST.DEF : cast).map(c => ({...c})), P.story); }; if (glass) TR = {kind:"swap", t:0, fn}; else fn(); }

/* ---------- the game: beats from the sim, staged in the arena ---------- */
// Play-screen panels. "big" (M, or the button on the camera's title bar) gives the camera about half the
// screen; the transcript narrows and the roster flattens into a strip under the camera. Remembered in opts.
const LAYOUTS = {small:{left:92, cam:{c:95, r:1, w:65, h:23}, roster:{c:95, r:27, w:65, h:16}, per:12},
                 big:{left:51, cam:{c:54, r:1, w:106, h:32}, roster:{c:54, r:35, w:106, h:8}, per:6}};
function layout(){
  // more tributes than the roster's columns hold: it grows taller (the camera gives up those rows: up to 6 normal, 4 maximized) instead of adding narrow columns that cut names short
  const L0 = opts.big ? LAYOUTS.big : LAYOUTS.small, extra = Math.min(opts.big ? 4 : 6, Math.max(0, Math.ceil((PLAY ? PLAY.G.N : 0) / (opts.big ? 4 : 2)) - L0.per));
  const L = extra ? {...L0, per:L0.per + extra, cam:{...L0.cam, h:L0.cam.h - extra}, roster:{...L0.roster, r:L0.roster.r - extra, h:L0.roster.h + extra}} : L0, a = {c:L.cam.c + 1, r:L.cam.r + 1, w:L.cam.w - 2, h:L.cam.h - 2};
  const fine = {c:(a.c + .5) * 2, r:(a.r + .5) * 2, w:(a.w - 1) * 2, h:(a.h - 1) * 2};   // the picture, in half cells
  return {...L, big:!!opts.big, area:a, fine, asp:fine.w * 2 / (fine.h * 4)};
}
function toggleBig(){ opts.big = !opts.big; saveOpts(); if (PLAY) PLAY.flash = Math.max(PLAY.flash, .25); }
function newGame(S, list, story){
  const sponsor = !story && list.some(c => c.name === opts.sponsor) ? opts.sponsor : null;
  const G = SIM.create(S, list, {sponsor, story, seed:qs.has("seed") ? +qs.get("seed") : undefined});
  const V = viewOf(S.id), Z = Object.fromEntries(V.zones.map(z => [z.id, z]));
  const P = {S, G, V, Z, surfaces:V.zones.concat(V.arena.ledges || []), story, log:[], beat:null, t:0, speed:+qs.get("speed") || opts.speed, paused:false, figs:new Map(), fx:[], chute:null,
    cam:{x:0, y:220, z:1.1}, camT:{x:0, y:220, z:1.1}, zone:Z.corn, light:{amb:1, sky:"day", lamp:.25, ev:-1, feast:false, alert:false, et:0}, ambT:1, phaseT:0,
    view0:null, rowsN:0, flash:0, inv:new Set(), pan:null, cut:-9, keep:null, done:false, leaveAt:0, loot:[], sets:[]};
  const byName = new Map(list.map(c => [c.name, c]));
  for (const n of G.NAMES) P.figs.set(n, {id:n, x:0, y:0, zone:"", hair:G.T[n].g === "f" ? "long" : "short", acc:CAST.accOf(byName.get(n) || {name:n}), tone:.6, pose:"stand", dir:1, ph:hash(n) * 6, mv:null, dead:false, gone:false, hue:SCENE.kit.hueOf(G.T[n].d)});
  scatter(P, "start"); P.loot = cornLoot(P);
  P.cam.x = P.camT.x = (Z.corn.x0 + Z.corn.x1) / 2;
  P.log.push({k:"sys", text:`BHG TRACK 2.0  ·  feed acquired: ${S.name}  ·  ${G.N} tributes tagged`, n:0});
  P.beat = {type:"boot", t:0, L:P.log[0]};
  return P;
}
// A new phase is a time skip: everyone is somewhere new (a wider spot takes more people), and they get on with things a moment apart.
function scatter(P, key){
  const zs = P.V.zones.filter(z => !z.only), groups = zs.map(() => []), W = zs.reduce((a, z) => a + z.x1 - z.x0 + 40, 0);
  for (const n of P.G.alive()) { let h = hash(n + key) * W, i = 0; while (i < zs.length - 1 && (h -= zs[i].x1 - zs[i].x0 + 40) > 0) i++; groups[i].push(n); }
  groups.forEach((ns, zi) => { const z = zs[zi]; ns.forEach((n, k) => {
    Object.assign(P.figs.get(n), {x:z.x0 + (k + .5) / ns.length * (z.x1 - z.x0), y:z.y, gy:z.y, zone:z.id, mv:null, fallSpeed:0, grip:null, onBack:null, dragged:false, outro:null, pose:"stand", idle:"stand", emote:"",
      busy:P.t + hash(n + key + "b") * 4, duo:null, onArrive:null, faceTo:0, strike:null, toss:null, inside:null, clipY:null, onVac:null, flinchT:0, once:false, reach:null, dir:hash(n + key + "d") < .5 ? 1 : -1}); }); });
}
// Walking pace in world units a second (a person is 80 tall): people about their business stroll, anyone stepping into or out of a scene hurries, attackers run.
const PACE = {stroll:90, hurry:140, run:270};
// Walk somewhere, as stretches [x, y, hop] (see route), at o.pace (o.run: running).
// f.mv = the stretch under way {x0, y0, x1, y1, t0, dur, hop} + what's left {legs} + where it ends {tx, ty, tz, end}.
function walk(P, f, x, y, zone, o = {}){
  const air = !!(f.mv && f.mv.hop) || !!f.fallSpeed, from = f.zone;
  f.grip = null;
  const support = zoneOf(P, zone);
  if (support && (P.V.arena.hop || support.y !== P.Z.corn.y && zone !== "sink")) {
    x = clamp(x, support.x0, support.x1);
  }
  if (P.S.id === "tiny") {
    x = clamp(x, P.V.arena.standStart, P.V.arena.standEnd);
    if (zone !== "sink" && x > 4948 && x < 5432) x = f.x < 5190 ? 4948 : 5432;
    if (from === zone && Math.min(x, f.x) <= 4948 && Math.max(x, f.x) >= 5432) x = f.x < 5190 ? 4948 : 5432;
  }
  f.zone = zone;
  if (!air && Math.hypot(x - f.x, y - f.y) < 3) { f.mv = null; f.x = x; f.y = f.gy = y; return 0; }
  const m = {legs:route(P, f.x, f.y, from, x, y, zone, air), pace:o.pace || PACE.stroll, run:!!o.run, tx:x, ty:y, tz:zone};
  let px = f.x, py = f.y, T = 0; for (const [lx, ly, hop] of m.legs) { T += legT(Math.hypot(lx - px, ly - py), hop, m); px = lx; py = ly; }
  m.end = P.t + T; f.gy = f.y; f.mv = m; leg(P, f, m);
  return T;
}
const legT = (d, hop, m) => hop === "climb" ? .3 + d / 70 : hop ? (.45 + d / 520) * (m.run ? .8 : 1) : Math.max(.25, d / m.pace);
function leg(P, f, m){
  const [x, y, hop] = m.legs.shift();
  Object.assign(m, {x0:f.x, y0:f.gy, x1:x, y1:y, hop, t0:P.t, dur:legT(Math.hypot(x - f.x, y - f.gy), hop, m)});
  if (Math.abs(x - f.x) > 1) f.dir = x > f.x ? 1 : -1;
}
// The way there. Where the floor is lava: walk to the edge of this piece of furniture, hop to the next, and so on.
// Elsewhere one stretch, with a hop for a change of level: down first or up at the end, so nobody walks on air.
function route(P, x0, y0, from, x, y, to, air){
  const s = Math.sign(x - x0) || 1;
  if (P.S.id === "tiny") {
    const basin = P.Z.sink, floor = P.Z.corn.y;
    const inside = px => px >= basin.x0 && px <= basin.x1;
    if (inside(x0) && !inside(x) && y0 > floor) {
      const rim = x < basin.x0 ? basin.x0-12 : basin.x1+12;
      return [[rim, floor, true], [x, y, y !== floor]];
    }
    if (!inside(x0) && inside(x) && to === "sink") {
      const rim = x0 < basin.x0 ? basin.x0-12 : basin.x1+12;
      return [[rim, floor, air || y0 !== floor], [x, y, true]];
    }
  }
  if (P.S.id === "tiny" && Math.min(x, x0) <= 4948 && Math.max(x, x0) >= 5432) {
    const near = x0 < x ? 4948 : 5432, far = x0 < x ? 5432 : 4948, floor = P.Z.corn.y;
    return [[near, floor, air || y0 !== floor], [far, floor, true], [x, y, y !== floor]];
  }
  if (!P.V.arena.hop) {
    const start = P.Z[from], end = P.Z[to];
    if (!air && start && end && start !== end && Math.abs(y0 - y) <= 12 &&
        (y < baseFloor(P, x) - 3 || y0 < baseFloor(P, x0) - 3) &&
        (start.x1 < end.x0 || end.x1 < start.x0)) {
      const lip = s > 0 ? start.x1 : start.x0, landing = s > 0 ? end.x0 : end.x1;
      return [[lip, y0, false], [landing, y, true], [x, y, false]];
    }
    if (!air && Math.abs(y - y0) <= 12) return [[x, y, false]];
    if (air || Math.abs(x - x0) < 140) return [[x, y, true]];
    return y > y0 ? [[x0 + s * 60, y, true], [x, y, false]] : [[x - s * 60, y0, false], [x, y, true]];
  }
  const zs = P.V.zones.slice().sort((a, b) => a.x0 - b.x0), i0 = zs.findIndex(z => z.id === from), i1 = zs.findIndex(z => z.id === to);
  if (i0 < 0 || i1 < 0 || i0 === i1) return [[x, y, air || i0 !== i1 || Math.abs(y - y0) > 12]];
  const d = Math.sign(i1 - i0), out = [], edge = (z, e) => { const k = Math.min(16, (z.x1 - z.x0) / 2); return e > 0 ? z.x1 - k : z.x0 + k; };
  const e0 = edge(zs[i0], d); if (air || d * (e0 - x0) > 20) out.push([e0, zs[i0].y, air]);
  for (let i = i0 + d; i !== i1; i += d) { out.push([edge(zs[i], -d), zs[i].y, true]); const e = edge(zs[i], d); if (Math.abs(e - out[out.length - 1][0]) > 20) out.push([e, zs[i].y, false]); }
  out.push([edge(zs[i1], -d), y, true]);
  const l = out[out.length - 1]; if (Math.abs(x - l[0]) > 20) out.push([x, y, false]); else l[0] = x;
  return out;
}
// Steady walking speed with a moment to get going and to stop (an ease over a long walk looks like a sprint in the middle).
function glide(u, dur){
  const r = Math.min(.5, .25 / dur), v = 1 / (1 - r);
  return u < r ? v * u * u / (2 * r) : u > 1 - r ? 1 - v * (1 - u) * (1 - u) / (2 * r) : v * (u - r / 2);
}
// Going into something (stage.js "into"): f.toss = {x0, y0, x1, y1 (the opening), t0, dur, pose, clip, off}. A hop up over the rim, then
// a drop through it (clipped there, so they sink out of sight), or off the counter and out of the picture. Then f.inside: not drawn.
function stepToss(P, f){
  const k = f.toss, u = clamp((P.t - k.t0) / k.dur, 0, 1), up = .62;
  if (k.off && k.edgeWalk && !k.atLip) {
    const step = (P.t - k.t0) * (k.sleep ? 70 : 105);
    f.x = k.x0 + Math.sign(k.x1-k.x0)*Math.min(Math.abs(k.x1-k.x0),step);
    f.dir = k.backing ? -k.d : k.d; f.pose = k.sleep ? "sleepwalk" : "walk"; f.ph = step*.09;
    if (Math.abs(f.x-k.x1) > .1) return;
    k.atLip = true; k.x0 = f.x; k.t0 = P.t; return;
  }
  if (k.pop) { f.x = lerp(k.x0, k.x1, u); f.y = f.gy = lerp(k.y0, k.y1, u) - Math.sin(u * Math.PI) * 110; f.clipY = null; f.pose = "tumble"; f.spin = u * 4 * k.d;
    if (u < 1) return; f.toss = null; f.spin = 0; f.y = f.gy = k.y1; f.pose = f.dead ? "down" : "look"; if (f.dead) f.fall = {t0:P.t - 1, dur:.6, kind:"fall"}; return; }
  if (k.low) { f.x = lerp(k.x0, k.x1, ease(u)); f.y = f.gy = k.y0; f.pose = "tumble"; f.spin = 1.45 * k.d; f.emote = "";   // dragged in along the floor, swallowed from the feet up
    f.clipY = u > .45 ? lerp(k.y0 + 4, k.y0 - 70, (u - .45) / .55) : null; if (u < 1) return; f.toss = null; f.clipY = null; f.spin = 0; f.inside = true; return; }
  if (u < up) { const v = u / up; f.x = lerp(k.x0, k.x1, ease(v)); f.y = f.gy = lerp(k.y0, k.y1 - k.h, Math.sin(v * Math.PI / 2)); }
  else { const v = (u - up) / (1 - up); f.x = k.x1 + (k.off ? v * 8 * k.d : 0); f.y = f.gy = lerp(k.y1 - k.h, k.y1 + (k.off ? 420 : 115), v * v); if (k.clip) f.clipY = k.y1; }
  f.pose = k.pose; f.spin = k.pose === "tumble" ? u * 2.4 * k.d * (k.backing ? -1 : 1) : 0; f.emote = "";   // spin is in the figure's mirrored frame: backing off goes over head first, backwards
  if (k.lava && !k.splashed && f.y >= k.y1) {
    k.splashed = true;
    P.light.haz = [...(P.light.haz || []), {kind:"lavaSplash", x:k.x1, t0:P.t}];
  }
  if (u < 1) return;
  f.toss = null; f.clipY = null; f.inside = true;
  if (k.lid) P.sets.push({kind:"set", piece:"lid", x:k.x1, y:k.y1, w:k.w, dir:1, tone:.5, end:Infinity, keep:true});
}
function stepFig(P, f){
  if (f.toss) return stepToss(P, f);
  const m = f.mv; if (!m) return;
  const u = clamp((P.t - m.t0) / m.dur, 0, 1), cl = m.hop === "climb", e = cl ? u : m.hop ? ease(u) : glide(u, m.dur), x = lerp(m.x0, m.x1, e);
  f.ph = (f.ph || 0) + Math.abs(x - f.x) * (m.run ? .05 : .09); f.x = x;   // the stride follows the ground covered, so feet don't skate
  const prevY = f.y, arc = m.hop && !cl ? Math.min(70, 24 + Math.abs(m.x1 - m.x0) * .1) : 0;
  if (m.hop) {
    f.gy = lerp(m.y0, m.y1, e);
    f.y = f.gy - Math.sin(u * Math.PI) * arc;
  }
  f.pose = cl ? "climb" : m.hop ? (u > .12 && u < .88 ? "jump" : "stand") : m.pose || (m.run ? "dash" : "walk");
  let landed = false;
  if (m.freeFlight && f.y > prevY) {
    const base = baseFloor(P, f.x), support = supportBelow(P, f.x, prevY, base);
    const surfaceY = support?.y ?? base;
    landed = surfaceY >= prevY - 2 && f.y >= surfaceY;
    if (landed) {
      f.y = f.gy = surfaceY;
      if (support) f.zone = support.id;
    } else if (u === 1) {
      // Carry the downward momentum off a ledge after the scripted arc ends.
      f.fallSpeed = Math.PI * arc / m.dur;
    }
  }
  if (u < 1 && !landed) return;
  if (m.hop && !landed) f.y = f.gy = m.y1;
  if (m.legs.length) return leg(P, f, m);
  f.mv = null; f.pose = f.idle || "stand";
  if (f.onArrive) { const h = f.onArrive; f.onArrive = null; h(); }
}
// Continuous surfaces between the named staging zones, in world coordinates.
function baseFloor(P, x){
  const arena = P.V.arena;
  return arena.floorAt ? arena.floorAt(x, P.Z) : arena.floor ?? P.Z.corn.y;
}

function supportBelow(P, x, feet, floor){
  let landing;
  for (const z of P.surfaces) {
    if (z.feast && !P.light.feast || x < z.x0 || x > z.x1) continue;
    if (z.y >= feet - 2 && z.y <= floor) { floor = z.y; landing = z; }
  }
  return landing;
}

// Scripted arcs, handholds and moving carriers own the feet until release.
function settleFeet(P, f, dt){
  if (f.gone || f.inside || f.toss || f.mv?.hop || f.onBack || f.onVac != null ||
      (f.grip && !f.dead && !f.fall && f.x === f.grip.x && f.y === f.grip.y)) {
    f.fallSpeed = 0;
    return;
  }
  const base = baseFloor(P, f.x), landing = supportBelow(P, f.x, f.y, base);
  const floor = landing?.y ?? base;
  const v = f.fallSpeed || 0;
  if (f.y >= floor - .01) {
    f.y = f.gy = floor;
    if (v && !f.mv && !f.dead && !f.fall) f.pose = f.idle || "stand";
    if (v && landing?.id && !f.mv) f.zone = landing.id;
    f.fallSpeed = 0;
    return;
  }
  f.fallSpeed = v + 850 * dt;
  f.y = f.gy = Math.min(floor, f.y + (v + f.fallSpeed) * .5 * dt);
  if (!f.dead && !f.fall) f.pose = "jump";
}
const zoneOf = (P, id) => P.V.zones.find(z => z.id === id);
const goal = f => f.mv ? f.mv.tx : f.x;   // where someone is, or is heading
// What the camera shows (the scene's own framing math), and whether someone with their feet at x, y is in it (or nearly).
const shot = (P, cam) => { const v = P.V.frame(layout().fine, cam); return {x0:v.x0, x1:v.x0 + v.vw, y0:v.y0, y1:v.y0 + v.vh}; };
const inShot = (s, x, y) => x > s.x0 - 40 && x < s.x1 + 40 && y > s.y0 - 40 && y - 90 < s.y1 + 40;
const put = (f, x, z) => Object.assign(f, {x, y:z.y, gy:z.y, zone:z.id, mv:null, grip:null, fallSpeed:0, pose:f.idle || "stand"});
// An event is already under way when the camera gets there. Its people are put in place while the camera can't see them
// (the scene slides along the spot if it would show), and the camera pans over ("pan"). If someone's in shot and they're
// all close by, they step over ("walk"). Anything else would show somebody jumping, so the feed cuts there instead ("cut", see noise).
// Bystanders clear the middle the same way: walking if you'd see them go, otherwise they're just elsewhere already.
// Returns the zone, the mode and the shot.
function stage(P, e, plan){
  const F = n => P.figs.get(n), fs = e.who.filter(n => P.figs.has(n)).map(F), k = fs.length;
  for (const f of fs) { leaveBg(P, f); f.onVac = null; f.onBack = null; f.flinchT = 0; if (f.inside || f.toss) { const z = zoneOf(P, f.zone) || P.Z.corn; Object.assign(f, {inside:null, toss:null, clipY:null, y:z.y, gy:z.y}); } }
  for (const q of P.figs.values()) { const C = q.onBack && fs.find(f => f.id === q.onBack); if (!C || e.who.includes(q.id)) continue;   // their carrier has a scene: off their back first
    Object.assign(q, {onBack:null, dragged:false, x:C.x - 30 * (C.dir || 1), y:C.gy ?? C.y, gy:C.gy ?? C.y, zone:C.zone, pose:"stand", idle:"stand", busy:0}); }
  const poses = new Set([...Object.values(plan.role).map(r => r.pose), ...(plan.steps || []).flatMap(s => Object.values(s.role).map(r => r.pose)), plan.fight || ""]);
  const gap0 = poses.has("hug") || poses.has("kiss") || poses.has("catch") ? 24 : plan.close || [...poses].some(q => CONTACT.has(q)) ? 38 : poses.has("throw") || poses.has("shoot") ? 120 : 64;
  const gap = plan.sets?.some(s => s.piece === "saltcover") ? 30 :   /* the outer two half out at its sides */ plan.close && poses.has("push") ? 20 : poses.has("sleep") ? Math.max(gap0, plan.steps?.some(st => st.moves?.some(m => m.how === "sneak" && m.toName)) ? 140 : 96) : ["crouch", "climb", "push"].some(q => poses.has(q)) ? Math.max(gap0, 56) : gap0;   // a lying body is ~82 long   // crouchers, climbers and pushers are wide: never stacked into one blob
  const dynX = plan.at === "vac" ? (P.light.vacX ?? 300) + 230 * (P.vacD || 1) : plan.at === "cat" ? (P.light.catX ?? P.V.w - 60) - 260 : null;
  const now = shot(P, P.cam), seen = f => inShot(now, f.x, f.y);
  // the spot around someone: their zone (a group too big for it gathers at the nearest one wide enough), and its middle
  const A0 = P.V.arena.standStart ?? 40, A1 = P.V.arena.standEnd ?? P.V.w - 40;
  const spot = f => {
    let z = (plan.at && zoneOf(P, plan.at)) || f && zoneOf(P, f.zone) || P.V.zones[Math.floor(hash(e.text) * P.V.zones.length)];   // a directed line can name its spot
    if (dynX != null) z = P.V.zones.filter(q => !q.only && q.y === P.Z.corn.y).sort((p, q) => Math.abs((p.x0 + p.x1) / 2 - dynX) - Math.abs((q.x0 + q.x1) / 2 - dynX))[0];   // where the vacuum or the cat is
    const need = (k - 1) * 34, d = q => Math.abs((q.x0 + q.x1) / 2 - (f ? f.x : 0));
    if (!plan.at && f && z.x1 - z.x0 + 40 < need) z = P.V.zones.filter(q => q.x1 - q.x0 + 40 >= need).sort((p, q) => d(p) - d(q))[0] || z;
    const span = k > 1 ? Math.min(z.x1 - z.x0 + (P.V.arena.hop ? 0 : 40), (k - 1) * gap) : 0, lo = z.x0 - 20 + span / 2, hi = z.x1 + 20 - span / 2;
    const mid = (z.x0 + z.x1) / 2, dx = plan.atDx || 0, off = mid + dx < A0 || mid + dx > A1 ? -dx : dx;   // "at corn -300": off to one side of it
    return {z, span, lo, hi, cx:dynX != null && lo <= hi ? clamp(dynX, lo, hi) : !plan.at && f && f.zone === z.id && lo <= hi ? clamp(f.x, lo, hi) : mid + off};
  };
  // everyone's place, keeping their left-to-right order
  const order = fs.slice().sort((p, q) => p.x - q.x), slots = s => new Map(order.map((f, i) => [f, k === 1 ? s.cx : s.cx - s.span / 2 + i * s.span / (k - 1)]));
  const unseen = s => { const sl = slots(s); return fs.every(f => !inShot(now, sl.get(f), s.z.y)); };
  let s = null, mode = "cut";
  if (!k) { s = spot(null); mode = "pan"; }
  else if (!fs.some(seen)) {   // around one of them, else at the nearest spot the camera can't see
    const near = P.V.zones.filter(z => !z.only).map(z => ({zone:z.id, x:(z.x0 + z.x1) / 2})).sort((p, q) => Math.abs(p.x - fs[0].x) - Math.abs(q.x - fs[0].x));
    for (const f of [...fs, ...near]) { const c = spot(f);
      if (!plan.at && !unseen(c)) c.cx = c.cx < (now.x0 + now.x1) / 2 ? now.x0 - 41 - c.span / 2 : now.x1 + 41 + c.span / 2;
      if (c.cx >= c.lo && c.cx <= c.hi && unseen(c)) { s = c; mode = "pan"; break; } } }
  else { const c = spot(fs[0]), sl = slots(c);   // someone's on screen: fine if they're all a step or two from their places
    if (fs.every(f => Math.hypot(sl.get(f) - f.x, c.z.y - (f.gy ?? f.y)) <= 140)) { s = c; mode = "walk"; } }
  if (!s) s = spot(fs.find(f => !seen(f)) || fs[0]);   // a cut: to wherever someone isn't on screen yet, if anyone
  const {z, span, cx} = s, sl = slots(s), cut = mode === "cut";
  for (const f of fs) { const fast = e.by.includes(f.id), r = plan.role[f.id];
    f.idle = fast ? "guard" : r ? r.pose : "stand";
    const sleepOffset = z.id === "sponge" && r?.pose === "sleep" ? 32 * (plan.face || f.dir || 1) : 0;
    const x = plan.atDx ? clamp(sl.get(f), A0, A1) : clamp(sl.get(f) + sleepOffset, z.x0, z.x1);
    if (mode === "walk") walk(P, f, x, z.y, z.id, {pace:fast ? PACE.run : PACE.hurry, run:fast}); else put(f, x, z); }
  // the middle of the shot is kept clear (anyone in it goes aside, to the next spot if there's no room)
  const zs = P.V.zones, zi = zs.indexOf(z), L0 = cx - span / 2 - 60, R0 = cx + span / 2 + 60;
  P.keep = {x0:L0, x1:R0}; const nth = {l:0, r:0};
  for (const f of P.figs.values()) { const t = goal(f);
    if (f.dead || f.gone || f.onBack || fs.includes(f) || (f.zone !== z.id && !f.mv) || Math.min(f.x, t) > R0 || Math.max(f.x, t) < L0) continue;
    leaveBg(P, f); const left = f.x < cx; let tx, q = z;
    do { const i = left ? nth.l++ : nth.r++; tx = left ? L0 - 14 - i * 34 : R0 + 14 + i * 34; } while (crowded(P, tx, z.id, f) && (left ? nth.l : nth.r) < 9);
    if (tx < z.x0 - 10 || tx > z.x1 + 10) { q = zs[zi + (left ? -1 : 1)] || zs[zi + (left ? 1 : -1)] || z; tx = q.x0 + Math.random() * (q.x1 - q.x0); }
    f.idle = "stand";
    if (P.V.arena.hop) tx = clamp(tx, q.x0, q.x1);
    if (cut || (!seen(f) && !inShot(now, tx, q.y))) put(f, tx, q); else walk(P, f, tx, q.y, q.id, {pace:PACE.hurry});
    f.busy = (f.mv ? f.mv.end : P.t) + 1.5; }
  const vx = e.vict.map(F).filter(Boolean), kx = e.by.map(F).filter(Boolean).map(goal)[0];
  for (const f of fs) { const tx = goal(f), aim = e.by.includes(f.id) && vx.length ? goal(vx[0]) : e.vict.includes(f.id) && kx != null ? kx : cx;
    const away = plan.role[f.id]?.pose === "sleep";   // asleep: the head (behind the feet) toward them
    if (Math.abs(aim - tx) > 2) f.faceTo = (aim > tx ? 1 : -1) * (away ? -1 : 1);
    if (plan.face) f.faceTo = plan.face; if (plan.faceOf && plan.faceOf[f.id]) f.faceTo = plan.faceOf[f.id]; }
  if (plan.at === "vac") P.vacT = cx - 210 * (P.vacD || 1);   // it drives up beside them and stops
  if (plan.at === "cat") P.catT = cx + 240;   // the whole cat: its head reaches ~120 left of catX
  const spots = k ? fs.map(f => ({x:sl.get(f), y:z.y})) : [{x:cx, y:z.y}];
  if (plan.at === "cat") spots.push({x:cx + 400, y:z.y});   // the whole cat in shot: its tail end, and room above for its ears
  return {z, mode, cam:frameFor(P, spots, plan.at === "cat" ? 220 : 0)};
}
// The shot that frames these spots (feet), with room above for an arc or a cheer.
function frameFor(P, pts, up = 0){
  const xs = pts.map(q => q.x), ys = pts.map(q => q.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const asp = layout().asp, vh = clamp(Math.max(250, (x1 - x0 + 300) / asp, y1 - y0 + 200 + up), 250, 400);
  return {x:(x0 + x1) / 2, y:(y0 + y1) / 2 - 42 - up / 2, z:400 / vh};
}
const CUT = .3;   // how long a cut's static lasts
// The camera travels to a new shot as a pan (pulling back a little on long ones), so you pass the rest of the arena on the way.
function panTo(P, T){
  P.camT = T; const d = Math.hypot(T.x - P.cam.x, (T.y - P.cam.y) * 1.5);
  if (d < 30) { P.pan = null; return 0; }
  const dur = clamp(.45 + d / 1000, .45, 1.6); P.pan = {from:{...P.cam}, t0:P.t, dur, pull:Math.min(.2, d / 3500)};
  return dur;
}
function frameOn(P, names, up = 0){
  const fs = names.map(n => P.figs.get(n)).filter(Boolean); if (!fs.length) return;
  panTo(P, frameFor(P, fs.map(f => ({x:goal(f), y:f.mv ? f.mv.ty : f.y})), up));
}
function setLight(P){
  const ph = P.G.ph || {}, s = ph.sky || "day";
  const b = {day:[1, "day", .25], event:[.85, "day", .3], feast:[1, "day", .3], night:[.42, "night", .95], dusk:[.66, "dusk", .6], finale:[.6, "dusk", .75], dawn:[1, "day", .2]}[s] || [1, "day", .25];
  P.ambT = b[0]; Object.assign(P.light, {sky:b[1], lamp:b[2], ev:ph.tag === "The Feast" ? -1 : P.G.powerLabels().indexOf(ph.card), feast:ph.tag === "The Feast", alert:!!ph.alert});
}
function nextBeat(P){
  const G = P.G, b = G.next(), mk = P.rec && P.rec.cur;
  if (mk && mk.t1 == null) mk.t1 = P.t + (b && b.type === "event" ? 2 : 0);   // a replay runs on into the wrap-up, but never into a new phase
  // the last scene's people carry on while the camera leaves, then wrap up (wrapUp) before going back to their own business
  for (const s of P.sets) if (s.end === Infinity && !s.keep) s.end = P.t + 5;   // the last scene's set pieces stay while its people wrap up
  for (const n of P.inv) { const f = P.figs.get(n); if (!f || f.dead) continue;
    f.grip = null;
    const resting = /^(sleep|sit)$/.test(f.pose) && /rest|nap|sleep/i.test(P.log.at(-1)?.e?.src || "");
    const at = P.t + rnd(1, 1.8), o = OUTRO[f.pose] || [LINGER.has(f.pose) ? f.pose : "stand", resting ? f.emote : ""];
    if (!f.mv) f.idle = f.pose; f.outro = {at, pose:o[0], emote:o[1]}; f.busy = at + (resting ? 10 : rnd(1.2, 2.6)); }
  P.inv = new Set(); P.keep = null;
  if (!b) return P.beat = {type:"idle", t:0};
  if (b.type === "card") {
    const ph = G.ph, L = {k:"card", label:ph.card || ph.label, intro:ph.intro ? G.introText(ph.intro) : "", n:0};
    P.log.push(L);
    for (const f of P.figs.values()) if (f.dead) f.gone = true;
    P.loot = P.loot.filter(l => !l.owner); P.sets = [];   // what the fallen dropped goes with them
    setLight(P); P.phaseT = P.t; scatter(P, ph.id || ph.label); P.light.haz = []; P.vacT = P.catT = null;
    const z = P.light.feast && P.Z.cake ? P.Z.cake : ph.zone === "corn" ? P.Z.corn : P.V.zones[Math.floor(hash(ph.label + G.day) * P.V.zones.length)];
    P.zone = z; P.camT = {x:(z.x0 + z.x1) / 2, y:210, z:1}; P.cam = {...P.camT}; P.pan = null; P.flash = .25;
    return P.beat = {type:"card", t:0, L, dur:L.intro.length / 40 + 1.8};
  }
  if (b.type === "fallen") {
    const L = {k:"fallen", list:b.list.slice(), n:0}; P.log.push(L); setLight(P); P.flash = .2;
    P.camT = {x:P.V.w / 2, y:200, z:1}; P.cam = {...P.camT}; P.pan = null;
    return P.beat = {type:"fallen", t:0, L, k:-1, dur:b.list.length ? b.list.length * 1.8 + 1.2 : 2.6};
  }
  if (b.type === "winner") {
    const w = G.winner, ph = G.ph || {}, T = w && G.T[w];
    const L = {k:"winner", name:w, text:w ? (ph.text ? G.introText(ph.text) : `${w} is the last one standing. ${T.kills ? `${T.kills} ${T.kills === 1 ? "kill" : "kills"}, ` : ""}District ${T.d}. ${w} wins the Bye Hunger Games.`) : "Nobody made it out.", n:0};
    P.log.push(L); setLight(P); P.flash = .45; P.done = true;
    for (const f of P.figs.values()) if (f.dead) f.gone = true;
    if (w) { const f = P.figs.get(w); f.pose = "cheer"; P.inv = new Set([w]); frameOn(P, [w], 60); }
    return P.beat = {type:"winner", t:0, L};
  }
  P.light.haz = []; P.vacT = P.catT = null; P.vacFast = P.vacGo = false;
  const e = b.e, L = {k:"ev", e, clock:G.clock(), n:0, applied:false};
  P.log.push(L);
  e.who.forEach(n => P.inv.add(n));
  const plan = ACT.plan(e), st = stage(P, e, plan); P.zone = st.z;
  // someone goes into something up high (the sugar bowl, the mug): the shot takes in its rim too
  const mouths = (plan.steps || []).flatMap(s => s.into).map(i => (zoneOf(P, i.to) || {}).in).filter(m => m && !m.off);
  if (mouths.length) st.cam = frameFor(P, [...e.who.map(n => P.figs.get(n)).filter(Boolean).map(f => ({x:goal(f), y:f.mv ? f.mv.ty : f.y})), ...mouths.map(m => ({x:m.x, y:m.y}))], 60);
  for (const s of plan.sets || []) { const f = P.figs.get(s.name); if (!f) continue; const d = f.faceTo || f.dir || 1;   // the line's set pieces, where its people will be
    const raft = s.piece === "raft" || s.piece === "capraft";
    const x = raft ? e.who.reduce((sum, n) => sum + goal(P.figs.get(n)), 0) / e.who.length : goal(f);
    P.sets.push({kind:"set", piece:s.piece, x:x + s.dx * d + (s.piece === "cap" && plan.steps?.some(step => step.role[f.id]?.pose === "sleep") ? -32 * d : 0), y:f.mv ? f.mv.ty : f.y, dir:d, back:s.back, tone:.42, end:Infinity, line:e}); }
  const gv = e.fx && e.fx.give, gf = gv && P.figs.get(gv[0]);
  const bagger = !(plan.sets || []).some(s => s.piece === "heavybag") && /(?:grabs|finds|keeps) (?:a|the) (?:backpack|bag\b)/i.test(e.src || e.text) && P.figs.get(e.who[0]);
  const grabber = bagger || gf, grab = grabber && floorNear(P, grabber, bagger ? ["bag"] : gv[1] === "weapon" ? null : [gv[1]]);
  if (bagger && !grab) {
    const x = goal(bagger) + 20 * (bagger.faceTo || bagger.dir || 1), y = bagger.mv?.ty ?? bagger.y;
    P.loot.push({kind:"loot", item:"bag", x, y, dir:bagger.dir || 1, tilt:0, pending:true});
  }
  let pan = CUT; if (st.mode === "cut") { P.camT = st.cam; P.cam = {...st.cam}; P.pan = null; P.cut = P.t; } else pan = panTo(P, st.cam);
  if (e.gift && G.sponsor) { const f = P.figs.get(G.sponsor), y = f.mv ? f.mv.ty : f.y; P.chute = {kind:"chute", x:goal(f) + 30, y0:y - 300, y1:y, y:-100, tone:.95, t0:P.t, dur:pan + 1 + e.text.length / CPS}; }
  // move = when the line starts (beat time): set once the camera is there and everyone is in (see inPlace)
  return P.beat = {type:"event", t:0, L, e, mode:st.mode, move:Infinity, plan, hold:e.vict.length ? 1.8 : 1.4, grab:grabber && (grab || bagger) && {f:grabber, l:grab || P.loot[P.loot.length - 1]}};
}
// In a fight (or a sponsor drop) the line waits for everyone; otherwise the last one in can still be walking up as it starts.
function inPlace(P, b){
  if (b.t > 6) return true;
  if (P.t - P.cut < CUT) return false;
  if (P.pan) {
    const opening = b.plan.steps?.[0];
    const running = opening?.moves.some(m => m.how === "run" || m.how === "chase" || m.how === "sneak") ||
      Object.values(opening?.role || b.plan.role).some(r => r.pose === "run" || r.pose === "dash");
    if (!running || b.e.gift) return false;
    const view = shot(P, P.cam);
    if (!b.e.who.some(n => {
      const f = P.figs.get(n);
      return f && inShot(view, f.x, f.y);
    })) return false;
  }
  const left = Math.max(0, ...b.e.who.map(n => { const f = P.figs.get(n); return f && f.mv ? f.mv.end - P.t : 0; }));
  return left <= (b.plan.steps || b.e.vict.length || b.e.gift ? 0 : 1.2);
}
// Things lying about (scene.js draws {kind:"loot"}): the Cornucopia's spread at the start, and whatever the fallen drop (owner).
const PROPS = new Set(["kit", "food", "bag"]);
function cornLoot(P){
  const z = P.Z.corn, a = ARMORY[P.S.id] || ARMORY.any, kinds = [...a.slice(0, 5), "kit", "food", "bag"], w = (z.x1 - z.x0) * 2.6;   // spread well out, so nobody seems to be standing over the loot
  return kinds.map((item, i) => ({kind:"loot", item, x:(z.x0 + z.x1) / 2 - w / 2 + (i + .5) / kinds.length * w + rnd(-5, 5), y:z.y, dir:i % 2 ? 1 : -1, tilt:rnd(-.1, .1)}));
}
// The nearest thing on the floor within a short walk of f: of these kinds, or any weapon (kinds = null).
function floorNear(P, f, kinds){
  let best = null, bd = 260;
  for (const l of P.loot) { const d = Math.abs(l.x - goal(f)); if (d < bd && Math.abs(l.y - (f.mv ? f.mv.ty : f.y)) < 40 && (kinds ? kinds.includes(l.item) : !PROPS.has(l.item))) { best = l; bd = d; } }
  return best;
}
const pickUp = (P, l) => { if (l) P.loot = P.loot.filter(q => q !== l); return l && l.item; };
// What a weapon looks like when the line doesn't say (scene.js GEAR keys): things that'd be lying around in each arena.
const ARMORY = {tiny:["spear", "sword", "spear", "knife"], lava:["club", "pan", "spear"], dino:["sword", "spear", "paddle", "club", "axe"], chat:["knife", "club", "pan"],
  dmv:["club", "knife", "bag"], finals:["bow", "club", "bag", "axe"], haunted:["club", "tray", "knife", "axe"], pirates:["sword", "sword", "spear", "paddle"],
  thanksgiving:["knife", "pan", "club", "tray"], warehouse:["club", "pan", "axe", "spear"], any:["knife", "sword", "spear", "club", "bow", "axe"]};
function applyBeat(P, b){
  const G = P.G, e = b.e, snap = Object.fromEntries(e.who.map(n => [n, {...G.T[n]}]));
  G.apply(e); b.L.applied = true; b.tApply = b.t; b.L.n = Infinity; if (P.rec && P.rec.cur) P.rec.cur.done = true;
  const fk = b.plan ? b.plan.fall : "fall";
  for (const v of e.vict) { const f = P.figs.get(v); if (f && !e.who.includes(v)) f.inside = true;   // a hider who dies where they were hiding, out of sight
    if (f && (f.toss || f.inside || intoLater(b, v))) { f.dead = true; f.emote = ""; continue; }
    if (f) { f.dead = true; f.emote = ""; f.onVac = null; if (!f.fall) goDown(P, f, fk);
    if (snap[v].weapon > 0 && f.gear) P.loot.push({kind:"loot", item:f.gear, x:f.x + 22 * (f.dir || 1), y:f.y, dir:f.dir || 1, tilt:rnd(-.15, .15), owner:v}); } }   // it falls out of their hand
  if (e.vict.length) P.flash = .32;
  const sh = shot(P, P.cam);
  for (const v of e.vict) { const fv = P.figs.get(v); if (!fv || fv.inside) continue; let said = 0;
    const saw = [...P.figs].filter(([n, f]) => n !== v && !f.dead && !f.inside && !f.gone && inShot(sh, f.x, f.y)).sort((p, q) => Math.abs(p[1].x - fv.x) - Math.abs(q[1].x - fv.x));
    for (const [n, f] of saw) { G.saw(n, v);   // everyone in the shot saw it (and knows); the two nearest who didn't do it say something
      if (said < 2 && !e.by.includes(n) && !P.fx.some(q => q.n === n && q.t0 === P.t)) { said++;
        const w = anyOf(G.T[n].d === G.T[v].d ? SAW.mate : G.bondOf(n, v) ? SAW.close : G.grudge.some(g => g.a === n && g.b === v) ? SAW.foe : SAW.any);
        P.fx.push({n, parts:[[w]], text:w, t0:P.t}); }
      if (!f.mv && !P.inv.has(n)) { f.pose = f.idle = "scared"; f.emote = "bang2"; f.busy = P.t + 2.2; } } }
  if (e.gift) { P.chute = null; const f = P.figs.get(G.sponsor); if (f) f.pose = "cheer"; }
  // a new weapon's look: the one the line names, the one they took off someone, or something that'd be lying around this arena
  for (const n of e.who) { const a = snap[n], z = G.T[n], f = P.figs.get(n), r = b.plan && b.plan.role[n], it = r && ACT.USE[r.item] ? r.item : null; if (!z || !f) continue;
    // a new weapon: the one the line names, the one they took off someone (off the floor, if it fell there), else the nearest one lying about
    if (z.weapon > a.weapon) { const from = e.who.find(m => m !== n && snap[m].weapon > G.T[m].weapon && P.figs.get(m).gear), mine = b.grab && b.grab.f === f && !PROPS.has(b.grab.l.item) ? b.grab.l : null;
      if (from) pickUp(P, P.loot.find(l => l.owner === from));
      f.gear = it ? (pickUp(P, floorNear(P, f, [it])), it) : from ? P.figs.get(from).gear : pickUp(P, mine || floorNear(P, f, null)) || anyOf(ARMORY[P.S.id] || ARMORY.any);
      if (mine && r) { r.pose = "brandish"; r.item = null; } }
    else if (it && z.weapon > 0) f.gear = it;
    if (b.grab && b.grab.f === f && PROPS.has(b.grab.l.item) && z.alive) {
      const picked = pickUp(P, b.grab.l);
      if (picked === "bag") { f.pack = true; P.fx.push({n, text:"BAG COLLECTED", parts:[["BAG COLLECTED"]], t0:P.t}); }
      if (picked === "bag" && !f.mv) { f.pose = "take"; f.strike = "bag"; }
    } }   // the kit or food they walked over to
  for (const n of e.who) { const a = snap[n], z = G.T[n]; if (!z || !z.alive) continue; const o = [];
    if (z.kills > a.kills) o.push(["+1 KILL"]); if (z.weapon > a.weapon) o.push(["+" + (P.figs.get(n).gear || "weapon").toUpperCase(), 1]); if (z.kit > a.kit) o.push(["+KIT", 1]); if (z.food > a.food) o.push(["+FOOD", 1]);
    if (z.hp < a.hp) o.push([`-${a.hp - z.hp} HP`]); else if (z.hp > a.hp) o.push([`+${z.hp - a.hp} HP`]);
    if (z.hp < a.hp) {
      const injury = /black eye/i.test(e.text) ? "eye" : /\bknees?\b|ankle|limp|muscle/i.test(e.text) ? "leg" : null;   // a black eye only when the line says so
      if (injury) P.figs.get(n).injury = injury;
    }
    if (z.hp === 100) P.figs.get(n).injury = null;
    if (e.fx?.use?.[0] === n && e.fx.use[1] === "kit") { P.figs.get(n).band = 1; o.push(["KIT USED", 1]); }   // patched up: a bandage from now on
    if (o.length) P.fx.push({n, parts:o, text:o.map(p => p[0]).join("  "), t0:P.t, bad:z.hp < a.hp && !(z.kills > a.kills)}); }
}
// What a witness says, by who died: their district partner, a friend, someone they had a grudge against, anyone.
const SAW = {mate:["That was my partner.", "Partner. No.", "...my district."], close:["NO.", "Not like this.", "I can't watch."],
  foe:["Huh. Karma.", "Won't miss that.", "Called it."], any:["Oh no.", "Well. Okay.", "Noted.", "I saw nothing.", "Yikes.", "That's one way.", "...anyway.", "Cool. Cool cool."]};
const ATTACKS = new Set(["punch", "stab", "slash", "thrust", "swing", "shoot", "throw", "shove", "smother"]);
// how long after a strike starts it connects (scene.js ONCE plays each strike once): a throw or a shot has to fly there first
const IMPACT = {punch:.12, stab:.2, slash:.36, thrust:.33, swing:.5, shove:.1, smother:.6, throw:.88, shoot:1.1};
const LOCO = new Set(["run", "dash", "walk", "sneak"]);   // never shown standing still: running in place reads as floating
const CONTACT = new Set(["shove", "smother", "tug", "give", "take", "push", "punch", "stab", "slash", "thrust", "swing", "fallback", "highfive"]);
const intoLater = (b, n) => !!(b.plan && b.plan.steps && b.plan.steps.some(s => !s.go && s.into.some(i => i.name === n)));   // still to go into something
function fallNow(P, b, f){
  if (!f.fall && !f.toss && !f.inside) goDown(P, f, b.plan ? b.plan.fall : "fall");
}
// Going down plays out from standing; someone already lying (asleep: on their back, tripped: on their face) just stays down.
function goDown(P, f, fk){
  const flat = {sleep:"fall", playdead:"fall", trip:"collapse", backflip:"flip"}[f.pose], kind = flat || fk, dur = {collapse:1.5, kneel:1}[kind] || .6;
  Object.assign(f, {pose:"down", gy:f.y, grip:null, mv:null, emote:"", onVac:null, fall:{t0:flat ? P.t - dur : P.t, dur, kind}});
}
// A strike connects: this line's victim goes down there and then (unless they're about to go into something); anyone else flinches.
function land(P, b, by, names){
  const e = b.e;
  for (const n of names) { const f = P.figs.get(n); if (!f || f.fall || f.inside || f.toss) continue;
    if (e.vict.includes(n) && e.by.includes(by) && !intoLater(b, n)) fallNow(P, b, f); else { f.pose = "flinch"; f.flinchT = P.t + .7; } }
}
// A strike starts: at whoever it's aimed at (r.at), else a killer's victims. Throws and shots fly the actual distance.
function strike(P, b, f, r){
  b.hits = b.hits || []; if (b.hits.some(h => h.by === f.id && h.pose === f.pose)) return;
  const e = b.e, tgt = r && r.at ? [r.at] : e.by.includes(f.id) ? e.vict.slice() : [], T = tgt.length && P.figs.get(tgt[0]);
  if (T && (f.pose === "throw" || f.pose === "shoot")) { f.faceTo = f.dir = T.x >= f.x ? 1 : -1; f.reach = Math.max(30, Math.abs(T.x - f.x) - 10) / ((f.h || 80) / 80); f.drop = Math.max(0, (T.gy ?? T.y) - (f.gy ?? f.y)) / ((f.h || 80) / 80); }
  if (f.pose === "smother") f.low = !!T && (!!T.fall || /^(sleep|down|playdead)$/.test(T.pose));   // someone lying down: kneel over them
  b.hits.push({by:f.id, pose:f.pose, t:P.t + (IMPACT[f.pose] ?? .3), names:tgt});
}
// Going somewhere in a line (stage.js moves): to a zone, beside someone, +N the way they face, out of the shot, onto the vacuum.
// Returns where they'll end up, or null.
function moveTo(P, b, f, m, i = 0, n = 1, r, fill = 0){
  f.grip = null;
  if (f.dragged) { f.dragged = false; f.onBack = null; }
  const e = b.e, T = m.toName && P.figs.get(m.toName), z = !T && zoneOf(P, m.to), d0 = f.faceTo || f.dir || 1, L = P.light, y0 = f.gy ?? f.y;
  let x, y = y0, zone = f.zone, foot = null;
  if (T) { const tx = goal(T), sd = Math.sign(tx - f.x) || 1; x = tx - sd * (m.how === "chase" ? 40 : (m.how === "push" ? 58 : /^(sleep|playdead)$/.test(T.pose) ? 96 : 34) + i * 30); y = T.mv ? T.mv.ty : T.y; zone = T.mv ? T.mv.tz : T.zone; }
  else if (z) { x = f.zone === z.id && n === 1 ? clamp(f.x, z.x0, z.x1) : (z.x0 + z.x1) / 2 + (i - (n - 1) / 2) * (e.src?.includes("collide in the middle") ? 10 : 58); y = z.y; zone = z.id; }
  else if (m.to === "vac") { x = (L.vacX ?? 300) + (i - (n - 1) / 2) * 52; y = 280; }
  else if (m.to === "off") { const sh = shot(P, P.camT); x = d0 > 0 ? sh.x1 + 140 : sh.x0 - 140; }
  else if (/^[+-]\d+$/.test(m.to)) { const far = /^(run|drag)$/.test(m.how) ? Math.max(Math.abs(+m.to), PACE.run * fill) * Math.sign(+m.to) : +m.to;   // a run doesn't stop before the next beat
    x = f.x + far * (b.plan.at === "vac" ? (Math.sign(f.x - (L.vacX ?? f.x)) || P.vacD || 1) : d0); }
  else if (/^up\d+$/.test(m.to)) { const zz = zoneOf(P, f.zone); x = f.x + 14 * d0; if (zz) x = clamp(x, zz.x0 + 20, zz.x1 - 20); y = y0 - +m.to.slice(2);
    const hold = zz && zz.holds && zz.holds[Math.max(0, e.who.indexOf(f.id)) % zz.holds.length];   // up a painted handhold (the fridge's handle, a magnet), not the air beside it
    if (hold) { x = hold; foot = zz.x0 - 10; } }
  else return null;
  const support = zoneOf(P, zone);
  if (support && (P.V.arena.hop || support.y !== P.Z.corn.y) && m.how !== "fly") x = clamp(x, support.x0, support.x1);
  x = clamp(x, m.how === "fly" || foot != null ? 10 : P.V.arena.standStart ?? 10, m.how === "fly" ? P.V.w - 10 : P.V.arena.standEnd ?? P.V.w - 10);
  const how = m.how, run = how === "run" || how === "chase" || how === "drag", pace = {run:PACE.run, chase:PACE.run * 1.3, drag:PACE.run, drift:100, walk:PACE.hurry, sleepwalk:70, sneak:55, carry:105, push:85, ride:210, climb:PACE.hurry, fly:420}[how] || PACE.hurry;
  if (how === "fly") { f.zone = zone; f.mv = {legs:[[x, y, true]], freeFlight:true, pace, run:true, tx:x, ty:y, tz:zone}; f.mv.end = P.t + legT(Math.abs(x - f.x), true, f.mv); leg(P, f, f.mv); }
  else if (how === "climb" && Math.abs(y - y0) > 12 && m.to !== "vac") {   // up the side of something: over to it, then hand over hand
    const acrossGap = !!P.V.arena.hop && f.zone !== zone;
    const x0 = foot ?? x;   // where the climb starts: below the spot, or the end of the counter for a handhold off to the side
    f.zone = zone; f.gy = y0; f.mv = {legs:[[x0, y0, acrossGap], [x, y, "climb"]], pace, run:false, tx:x, ty:y, tz:zone};
    f.mv.end = P.t + legT(Math.abs(x0 - f.x), acrossGap, f.mv) + legT(Math.hypot(x - x0, y - y0), "climb", f.mv); leg(P, f, f.mv); }
  else walk(P, f, x, y, zone, {pace, run});
  if (f.mv) { f.mv.toVac = m.to === "vac"; f.mv.off = m.to === "off"; f.mv.pose = {carry:"carry", push:"push", ride:"ride", sneak:"sneak", sleepwalk:"sleepwalk", drift:m.item === "capraft" ? "row" : "sit"}[how] || null; if (how === "chase") { f.mv.t0 += .5; f.mv.end += .5; } }   // the one being chased gets a head start; the chaser is faster and closes the gap
  if (m.riderName) { const R = P.figs.get(m.riderName); if (f.mv) f.mv.pose = how === "drag" ? "dragrun" : "piggy";
    if (R && !R.dead && f.mv) Object.assign(R, {onBack:f.id, dragged:how === "drag", mv:null, pose:how === "drag" ? "dragged" : "rider"}); }   // a person on their back, not a thing in hand
  else if (m.item && (how === "carry" || how === "ride" || m.item === "bag")) f.strike = m.item;
  if (how === "drift" && m.item === "capraft") f.strike = "spoon";
  if (how === "push" || how === "drift") { const sp = P.sets.find(q => q.line === e && q.piece === m.item), cur = sp && sp.follow && P.figs.get(sp.follow);   // it rolls with whoever is right behind it
    if (sp && (!cur || Math.abs(sp.x - f.x) < Math.abs(sp.x - cur.x))) { sp.follow = f.id; sp.dx = sp.x - f.x; } }
  const hitT = T && e.by.includes(f.id) && e.vict.includes(T.id) && !(r && ATTACKS.has(r.pose));   // a charge or a push that runs them down
  f.onArrive = () => {
    if (how === "climb" && /^up\d+$/.test(m.to) && P.inv.has(f.id)) f.grip = {x:f.x, y:f.y};
    if (m.to === "vac") f.onVac = f.x - (P.light.vacX ?? f.x);
    if (hitT) land(P, b, f.id, [T.id]);
  };
  if (!f.mv) { const h = f.onArrive; f.onArrive = null; h(); }
  return {x, y};
}
// A hazard does its thing (stage.js haz): a paw over the edge, the toaster, a burner, the vacuum or the cat coming at someone, frosting.
function hazOn(P, b, h){
  const f = h.name && P.figs.get(h.name), z = P.zone, x = f ? goal(f) : z ? (z.x0 + z.x1) / 2 : 0, y = f ? (f.mv ? f.mv.ty : f.y) : z ? z.y : 0;
  if (h.kind === "vac") { const L = P.light, v = L.vacX ?? x; if (Math.abs(v - x) > 560) L.vacX = x - 560 * Math.sign(x - v);   // far off screen: it is already on its way, close enough to arrive during the line
    P.vacT = x; P.vacFast = true; return; }
  if (h.kind === "cat") { P.catT = x + 200; return; }
  if (h.kind === "raptor" || h.kind === "rex") b.bite = {t:P.t + 1, name:h.name};   // dino.js: the raptor lands / the jaws close about 1 s in
  if (h.kind === "packlift" || h.kind === "packdrop") {
    const pack = P.sets.find(q => q.line === b.e && q.piece === "heavybag");
    if (pack) pack[h.kind === "packlift" ? "liftAt" : "dropAt"] = P.t;
    return;
  }
  if (h.kind === "trap") { const trap = P.sets.find(q => q.line === b.e && q.piece === "trap"); if (trap) trap.snap = P.t; return; }
  if (h.kind === "bury") { if (f) { f.coat = 1; f.clipY = f.y - 28; } return; }
  if (h.kind === "coat") { if (f) f.coat = 1; return; }
  if (h.kind === "vacgo") { P.vacGo = true; return; }   // once everyone getting on is on
  if (h.kind === "catgo") { P.catT = null; P.catW = null; return; }
  P.light.haz = [...(P.light.haz || []), {kind:h.kind, x, y, t0:P.t, bread:h.bread}];
}
// A step starts: who goes into what, who goes down, hazards, and everyone who goes somewhere (the camera follows if they'd leave it).
// A run (or ride) with nowhere to go still goes somewhere: at the victim for a killer, else on ahead.
function stepStart(P, b, s){
  const e = b.e, moved = new Set(), pts = [], ok = f => f && !f.dead && !f.fall && !f.inside && !f.toss;
  for (const n of s.fresh || []) if (s.role[n]?.pose === "trip") {
    const f = P.figs.get(n);
    if (ok(f)) { f.mv = null; f.onArrive = null; f.gy = f.y; }
  }
  for (const it of s.into) into(P, b, it);
  for (const h of s.haz) hazOn(P, b, h);
  // a creature's victim goes down when it's reached (b.bite, from hazOn), not when the text gets there
  for (const n of s.kill) { const f = P.figs.get(n), bt = b.bite && b.bite.name === n && b.bite.t > P.t ? b.bite.t : 0;
    if (bt) (b.later = b.later || []).push({t:bt, n}); else if (f) fallNow(P, b, f); }
  const steps = b.plan.steps || [], nx = steps[steps.indexOf(s) + 1], fill = nx ? (nx.at - s.at) * b.e.text.length / CPS : 0;   // seconds until the next beat
  // a chase needs someone running away: a target with no move of its own bolts away from the chaser
  const moves = s.moves.slice(), runs = new Set(s.moves.filter(m => m.how !== "chase").flatMap(m => m.names));
  for (const m of s.moves.filter(m => m.how === "chase")) { const T = P.figs.get(m.toName), C = P.figs.get(m.names[0]);
    if (!ok(T) || !C || runs.has(T.id)) continue; runs.add(T.id); T.faceTo = T.dir = Math.sign(T.x - C.x) || 1;
    moves.unshift({slots:[], names:[T.id], how:"run", to:"+260", emote:"sweat"}); }
  moves.sort((p, q) => (p.how === "chase") - (q.how === "chase"));   // the one running away first, so the chaser aims at where they are going
  for (const m of moves) m.names.forEach((n, i) => { const f = P.figs.get(n); if (!ok(f)) return; moved.add(n); if (m.emote) f.emote = m.emote;
    const d = moveTo(P, b, f, m, i, m.names.length, s.role[n], fill); if (d && m.to !== "off") pts.push(d); });
  for (const n of s.fresh || []) { const r = s.role[n], f = P.figs.get(n); if (!r || moved.has(n) || !ok(f) || !(LOCO.has(r.pose) || r.pose === "ride")) continue;
    const vic = e.by.includes(n) && e.vict.map(v => P.figs.get(v)).find(ok);
    const d = moveTo(P, b, f, vic ? {how:"run", to:"B", toName:vic.id} : {how:r.pose === "ride" ? "ride" : r.pose === "walk" ? "walk" : "run", to:"+200", item:r.item}, 0, 1, r, fill); if (d) pts.push(d); }
  if (pts.length) { const sh = shot(P, P.camT); if (pts.some(q => !inShot(sh, q.x, q.y)))
    panTo(P, frameFor(P, [...e.who.map(n => P.figs.get(n)).filter(f => f && !f.inside).map(f => ({x:f.x, y:f.gy ?? f.y})), ...pts])); }
}
// Acting out the line (fr = how much of it is typed). A directed line plays its steps; otherwise killers square up then strike,
// victims cower, everyone else does their part. A strike lands when the move connects (land), so a victim goes down then.
function act(P, b, fr){
  const e = b.e, plan = b.plan; if (!plan) return;
  const hotToast = P.light.haz.some(h => h.kind === "toast" && h.bread && h.popped);
  const gb = b.grab; if (gb && !gb.go && !b.L.applied) { gb.go = 1; const f = gb.f, z = zoneOf(P, f.zone); if (z && !gb.l.pending) { walk(P, f, gb.l.x - 10 * (gb.l.x > f.x ? 1 : -1), z.y, z.id, {pace:PACE.hurry}); f.idle = "search"; } }
  const still = f => !f || f.onBack || f.mv || f.toss || f.inside || f.dead || f.fall || f.flinchT > P.t;
  const show = (f, pose) => LOCO.has(pose) || pose === "climb" || pose === "ride" ? "look" : pose;   // standing still: never running or climbing in place
  if (plan.steps) {   // a directed line: the step for how far it's typed; once it's over, an attacker squares up again
    const st = plan.steps.filter(s => fr >= s.at).pop() || plan.steps[0];
    for (const s of plan.steps) if (fr >= s.at && !s.go) { s.go = 1; stepStart(P, b, s); }
    for (const n of e.who) { const f = P.figs.get(n); if (still(f)) continue;
      // a killer who got there late still lands the blow their step was for, before the story moves on
      const late = e.by.includes(n) && !b.L.applied && plan.steps.filter(s => fr >= s.at).map(s => s.role[n]).find(q => q && ATTACKS.has(q.pose) && !(b.hits || []).some(h => h.by === n && h.pose === q.pose && h.done));
      const r = late || st.role[n]; if (!r) continue;
      f.emote = r.emote; f.strike = hotToast ? "food" : r.item || null; f.once = true;
      f.pose = show(f, hotToast ? "eat" : b.L.applied && e.by.includes(n) && ATTACKS.has(r.pose) ? "guard" : r.pose);
      if (ATTACKS.has(f.pose)) strike(P, b, f, r); } }
  else {
    if (!b.loco) { b.loco = 1; stepStart(P, b, {into:[], kill:[], haz:[], moves:[], role:plan.role, fresh:e.who.filter(n => plan.role[n] && !e.by.includes(n))}); }
    for (const n of e.who) { const f = P.figs.get(n), r = plan.role[n]; if (still(f) || !r) continue;
      f.emote = r.emote; f.strike = r.item || null; f.once = true;   // a thing the line names is in their hand while it plays
      // the strike: the move the line names, else what the thing in hand does (the named one, or their own weapon), else a punch
      if (e.by.includes(n)) f.pose = fr > .45 && !b.L.applied ? plan.fight || ACT.USE[r.item || (P.G.T[n].weapon > 0 ? f.gear : "")] || "punch" : "guard";
      else f.pose = show(f, r.pose);
      if (ATTACKS.has(f.pose)) strike(P, b, f, r); } }
  for (const h of b.hits || []) if (!h.done && P.t >= h.t) { h.done = 1; land(P, b, h.by, h.names); }
  for (const k of b.later || []) if (!k.done && P.t >= k.t) { k.done = 1; const f = P.figs.get(k.n); if (f) fallNow(P, b, f); }
  // the sponsor waves at the parachute, then holds up what was in it
  if (e.gift && P.G.sponsor) { const f = P.figs.get(P.G.sponsor), k = e.fx.gift[1]; if (f && !f.mv) { f.pose = b.L.applied ? "cheer" : "wave"; f.strike = b.L.applied && k !== "weapon" ? k : null; } }
}
// Into something: the zone's opening, the line's set piece, a ditch at their feet, or off the edge (stage.js "into").
const FLOOR_VAC = 326;   // under the robot vacuum
function into(P, b, it){
  const f = P.figs.get(it.name); if (!f || f.inside || f.toss) return;
  const d = f.dir || 1, z = zoneOf(P, it.to), set = it.to === "set" && P.sets.find(s => s.line === b.e);
  const platform = zoneOf(P, f.zone);
  const attacker = b.e.by.map(n => P.figs.get(n)).find(Boolean);
  const away = attacker ? Math.sign(f.x - attacker.x) || d : d;
  const lip = platform ? (away > 0 ? platform.x1 : platform.x0) : f.x;
  const splash = it.to === "lava" && P.V.arena.lavaLevel
    ? {x:clamp(lip + away * 27, 12, P.V.w - 12), y:P.V.arena.lavaLevel(P.light), lava:true} : null;
  const vx = P.light.vacX ?? 300, m = splash || (it.to === "vac" ? {x:vx + 70 * (f.x >= vx ? 1 : -1), y:FLOOR_VAC, w:60, low:1} : z && z.in ? z.in : set ? {x:set.x, y:set.y - ((SCENE.kit.SETTOP || {})[set.piece] ?? 20), w:30} : {x:f.x + 46 * d, y:f.y, w:24});
  f.mv = null; f.zone = z ? z.id : f.zone;
  f.toss = {x0:f.x, y0:f.y, x1:m.x, y1:m.y, w:m.w || 30, edgeWalk:/sleepwalks|backs away/.test(b.e.src || ""), backing:b.e.src?.includes("backs away"), sleep:b.e.src?.includes("sleepwalks"), h:m.off ? 0 : 50, low:!!m.low, t0:P.t, dur:m.off ? 1.1 : m.low ? .55 : .9, d:m.x >= f.x ? 1 : -1, off:!!m.off, clip:!m.off, lid:it.lid, lava:m.lava,
    pose:b.e.vict.includes(f.id) || /flinch|scared|cry/.test(f.pose) ? "tumble" : "jump"};
}
/* ---------- life in the background ---------- */
// Everyone not in the scene gets on with things: they stroll, pair up (friends first) to chat, joke, play catch or share a snack,
// sit, scroll, and at night most of them sleep. f.busy = when they pick their next thing, f.duo = who they're with.
const SOLO = ["stand", "look", "sit", "phone", "eat", "think", "crouch", "stand", "look"];
const PAIRS = {   // [the one who came over, the other one, their emotes]
  day:[["talk", "talk", "dots", "dots"], ["talk", "laugh", "dots", "ha"], ["laugh", "laugh", "ha", "ha"], ["phone", "look", "", "q"], ["give", "take", "", ""],
    ["throw", "take", "", ""], ["highfive", "highfive", "star", "star"], ["eat", "eat", "nom", "nom"], ["sit", "sit", "", ""], ["sit", "talk", "", "dots"],
    ["dance", "dance", "note", "note"], ["yell", "flinch", "bang", ""]],
  night:[["sleep", "sleep", "zz", "zz"], ["crouch", "crouch", "", ""], ["talk", "talk", "dots", "dots"], ["sit", "sit", "", ""]],
  close:[["hug", "hug", "", ""], ["laugh", "laugh", "ha", "ha"], ["sit", "sit", "", ""], ["talk", "laugh", "dots", "ha"], ["dance", "dance", "note", "note"]],
};
const GAP = {throw:124, hug:24, sit:52, sleep:84, dance:52};   // how far apart a pair stands (catch: the throw lands in the other one's hands; legs out, lying down)
// After a scene its people may carry on with these for a moment; anything else (a punch, a throw) settles to standing.
const LINGER = new Set(["sit", "sleep", "eat", "phone", "talk", "laugh", "cry", "hug", "dance", "crouch", "think", "look", "search", "shy", "stand", "brandish", "sip", "heal"]);
// How a scene ends for each person in it, by the pose they were in: [ending pose, emote]. "off" = they walk away.
const OUTRO = {guard:["cheer", "star"], punch:["cheer", "star"], stab:["brandish", ""], slash:["brandish", ""], thrust:["brandish", ""], swing:["brandish", ""], shoot:["brandish", ""],
  shove:["off", ""], yell:["off", ""], flinch:["off", ""], hug:["wave", ""], kiss:["shy", "heart"], talk:["wave", ""], laugh:["wave", ""], highfive:["cheer", "star"],
  throw:["look", ""], take:["look", ""], give:["wave", ""], leap:["look", ""], climb:["look", ""], run:["look", ""], dash:["look", ""], scared:["look", "q"], crouch:["look", "q"],
  smother:["off", ""], cheer:["wave", ""], wave:["look", ""], kneel:["cry", "tear"]};
function wrapUp(P){
  for (const f of P.figs.values()) { const o = f.outro; if (!o) continue;
    if (P.inv.has(f.id) || f.dead) { f.outro = null; continue; }
    if (P.t < o.at || f.mv) continue;
    f.outro = null; f.faceTo = 0; f.emote = o.emote; f.once = false;
    if (o.pose === "off") { f.strike = null; if (!stroll(P, f)) f.pose = f.idle = "look"; }
    else { if (o.pose !== "brandish" && !LINGER.has(o.pose)) f.strike = null; f.pose = f.idle = o.pose; } }
}
const rnd = (a, b) => a + Math.random() * (b - a), anyOf = a => a[Math.floor(Math.random() * a.length)];
const crowded = (P, x, zone, ...but) => [...P.figs.values()].some(q => !q.gone && !but.includes(q) && q.zone === zone && Math.abs(goal(q) - x) < 34);   // a body and a bit
const room = (P, z) => [...P.figs.values()].filter(q => !q.gone && q.zone === z.id).length < (z.x1 - z.x0 + 40) / 38;   // the spot isn't full
const crosses = (P, x0, x1) => !!P.keep && Math.min(x0, x1) < P.keep.x1 && Math.max(x0, x1) > P.keep.x0;   // through the middle of the shot
// Drop whatever they were doing. A partner left behind looks around, then goes back to their own business.
function leaveBg(P, f){
  const m = f.duo && P.figs.get(f.duo); f.duo = null; f.onArrive = null; f.busy = 0; f.emote = "";
  if (m && m.duo === f.id) { m.duo = null; m.onArrive = null; m.busy = P.t + rnd(.4, 1.2); m.faceTo = 0; m.emote = ""; m.idle = "look"; if (!m.mv) m.pose = "look"; }
}
function background(P){
  const night = P.light.sky === "night";
  for (const f of P.figs.values()) {
    if (f.dead || f.gone || f.mv || f.toss || f.inside || f.fallSpeed || f.onBack || f.onVac != null || P.inv.has(f.id) || (f.busy || 0) > P.t) continue;
    if (f.duo) leaveBg(P, f);
    f.faceTo = 0; f.emote = ""; f.strike = null; f.once = false;
    const r = Math.random(), [mt, st] = night ? [.7, .85] : [.4, .75];
    if ([...P.figs.values()].some(q => q.onBack === f.id)) { if (!(r < .5 && stroll(P, f))) f.busy = P.t + rnd(3, 6); f.pose = f.idle = anyOf(["stand", "look"]); continue; }   // carrying someone: on their feet
    const mood = P.G.T[f.id].mood;
    if (mood === "grieving" && r < .45) { f.pose = f.idle = "cry"; f.emote = "tear"; f.busy = P.t + 4; }
    else if ((mood === "wary" || mood === "shaken") && r < .4) { f.pose = f.idle = "guard"; f.busy = P.t + 4; }
    else if (mood === "hopeful" && r < .4 && meetUp(P,f,night)) continue;
    else if (night && r < .5) { f.pose = f.idle = "sleep"; f.emote = "zz"; f.busy = P.t + rnd(8, 18); }
    else if (r < mt && meetUp(P, f, night)) continue;
    else if (r < st && stroll(P, f)) continue;
    else { f.pose = f.idle = anyOf(SOLO); f.busy = P.t + rnd(3, 7); }
  }
}
// A short walk: elsewhere on this spot, or the next one over. Never through the middle of the shot.
function stroll(P, f){
  const zs = P.V.zones.filter(z => !z.only), d = z => Math.abs((z.x0 + z.x1) / 2 - f.x), i = zs.findIndex(z => z.id === f.zone) >= 0 ? zs.findIndex(z => z.id === f.zone) : zs.indexOf(zs.reduce((p, q) => d(q) < d(p) ? q : p));   // left on a line-only spot (the sink, the cake top): out to the nearest ordinary one
  for (let k = 0; k < 4; k++) {
    const z = zs[Math.random() < .3 ? clamp(i + (Math.random() < .5 ? -1 : 1), 0, zs.length - 1) : i], x = rnd(z.x0, z.x1);
    if (Math.abs(x - f.x) < 30 || crosses(P, f.x, x) || crowded(P, x, z.id, f) || (z.id !== f.zone && !room(P, z))) continue;
    walk(P, f, x, z.y, z.id); f.idle = anyOf(SOLO); f.busy = (f.mv ? f.mv.end : P.t) + rnd(2, 5); return true;
  }
  return false;
}
// Go and find someone: a friend (or partner) first, else whoever's nearby. Then they do something together, facing each other.
function meetUp(P, f, night){
  const tie = q => Object.values(P.G.bond).find(b => (b.a === f.id && b.b === q.id) || (b.b === f.id && b.a === q.id));
  const ok = q => !q.onBack && q !== f && !q.dead && !q.gone && !q.inside && !q.toss && !q.duo && !q.mv && !P.inv.has(q.id) && q.pose !== "sleep" && Math.abs(q.x - f.x) < 600 && !crosses(P, f.x, q.x) && !crowded(P, q.x, q.zone, f, q);
  const all = [...P.figs.values()].filter(ok), friends = all.filter(q => tie(q) && (q.zone === f.zone || room(P, zoneOf(P, q.zone)))), near = all.filter(q => q.zone === f.zone && Math.abs(q.x - f.x) < 320);
  const m = friends.length && Math.random() < .7 ? anyOf(friends) : near.length ? anyOf(near) : null; if (!m) return false;
  const b = tie(m), [pa, pb, ea, eb] = anyOf(night ? PAIRS.night : b && (b.kind === "love" || b.lv >= 2) ? PAIRS.close : PAIRS.day);
  const z = zoneOf(P, m.zone) || P.Z.corn, gap = GAP[pa] || 38, fits = x => x > z.x0 - 15 && x < z.x1 + 15 && !crosses(P, f.x, x) && !crowded(P, x, z.id, f, m);
  let side = f.x < m.x ? -1 : 1; if (!fits(m.x + side * gap)) side = -side;
  const tx = m.x + side * gap; if (!fits(tx)) return false;
  f.duo = m.id; m.duo = f.id; m.busy = Infinity;   // the other one waits (doing what they were doing) until they arrive
  walk(P, f, tx, z.y, z.id); f.idle = pa;
  const start = () => { const t = rnd(5, 10); f.faceTo = -side; f.emote = ea; f.busy = P.t + t; m.faceTo = side; m.idle = m.pose = pb; m.emote = eb; m.busy = P.t + t; };
  if (f.mv) f.onArrive = start; else { f.pose = pa; start(); }
  return true;
}
// A finished beat moves on by itself, or (auto off) waits for ENTER.
const endBeat = P => { if (P.rec?.cur?.done && P.rec.cur.t1 == null) P.rec.cur.t1 = P.t; if (opts.manual || P.debug) P.beat.wait = true; else P.beat = null; };
function updatePlay(dt){
  const P = PLAY; if (!P) return;
  P.flash = Math.max(0, P.flash - dt * 1.4);
  if (P.replay) { const r = P.replay, fr = r.frames; if (!P.paused) r.t += dt;
    while (r.i < fr.length - 1 && fr[r.i + 1].t <= r.t) r.i++; if (r.i >= fr.length - 1) P.replay = null; return; }
  if (P.paused) return;
  const gd = dt * P.speed; P.t += gd;
  for (const f of P.figs.values()) { stepFig(P, f); if (!f.mv && f.faceTo) f.dir = f.faceTo; }
  if (P.pan) { const q = P.pan, u = clamp((P.t - q.t0) / q.dur, 0, 1), e = ease(u);
    for (const k of ["x", "y", "z"]) P.cam[k] = lerp(q.from[k], P.camT[k], e);
    P.cam.z *= 1 - q.pull * Math.sin(u * Math.PI); if (u >= 1) P.pan = null; }
  else { const k = 1 - Math.exp(-gd * 2.6); for (const q of ["x", "y", "z"]) P.cam[q] = lerp(P.cam[q], P.camT[q], k); }
  P.light.amb = lerp(P.light.amb, P.ambT, 1 - Math.exp(-gd * 2.2)); P.light.ambT = P.ambT;   // unrounded: rounding each frame to .05 stalled it at 60 fps, so night never dimmed P.light.et = P.t - P.phaseT;
  if (P.chute) { const u = clamp((P.t - P.chute.t0) / Math.max(.5, P.chute.dur), 0, 1); P.chute.y = lerp(P.chute.y0, P.chute.y1, ease(u)); }
  if (!P.beat) nextBeat(P);
  const b = P.beat; b.t += gd;
  if (b.type === "boot") { b.L.n = b.t * 60; if (b.t > 2.2) tour(P); }
  else if (b.type === "tour") { b.L.n = b.t * 40; const u = clamp(b.t / b.dur, 0, 1), [x0, x1] = b.span;   // left to right across the arena, then back to the Cornucopia
    P.cam = P.camT = {x:lerp(x0, x1, ease(u)), y:210, z:1}; P.zone = b.zones.reduce((a, z) => Math.abs((z.x0 + z.x1) / 2 - P.cam.x) < Math.abs((a.x0 + a.x1) / 2 - P.cam.x) ? z : a);
    if (u >= 1) { const z = P.Z.corn; P.cam = P.camT = {x:(z.x0 + z.x1) / 2, y:210, z:1}; P.zone = z; P.cut = P.t; P.beat = null; } }
  else if (b.type === "card") { b.L.n = b.t * 40; P.camT.z = 1 + Math.min(.22, b.t * .05); if (b.t >= b.dur) endBeat(P); }
  else if (b.type === "fallen") { const i = Math.floor(b.t / 1.8); if (i !== b.k && i < b.L.list.length) { b.k = i; P.flash = .35; } b.L.n = Math.min(b.L.list.length, i + 1);
    P.camT.x = P.V.w / 2 + Math.sin(P.t * .12) * P.V.w * .3; if (b.t >= b.dur) endBeat(P); }
  else if (b.type === "event") {
    if (b.move === Infinity && (b.L.applied || inPlace(P, b))) { b.move = b.t; markLine(P); }
    const tt = b.t - b.move;
    if (tt >= 0) {
      if (!b.L.applied) { b.L.n = tt * CPS; const fr = b.L.n / b.e.text.length;
        act(P, b, fr);
        // a killer still climbing or running there, or a blow still in the air: the death waits for it (3 s at most)
        const wait = tt < b.e.text.length / CPS + 3 && (b.e.by.some(n => { const f = P.figs.get(n); return f && f.mv && !f.dead; }) || (b.hits || []).some(h => !h.done) || (b.later || []).some(k => !k.done));
        if (b.L.n >= b.e.text.length && !wait) applyBeat(P, b); }
      else { act(P, b, 1); const going = b.t - b.tApply < b.hold + 4 && b.e.who.some(n => { const f = P.figs.get(n); return f && f.mv && !f.dead; }) || (P.light.haz || []).some(h => h.kind === "toast" && !h.popped);   // let them get where they were going, and the toast pop
        if (b.t - b.tApply >= b.hold && !going) endBeat(P); }
    }
  }
  if (b.type !== "winner") { wrapUp(P); background(P); }
  world(P, gd);
  for (const f of P.figs.values()) settleFeet(P, f, gd);
  P.fx = P.fx.filter(q => P.t - q.t0 < 2.4); if (P.sets.length) P.sets = P.sets.filter(s => s.end > P.t);
  record(P);
}
// The arena's moving parts. A pose change restarts its clock (f.pt0: strikes play once from there). A pushed set piece rolls along with
// whoever pushes it. Two Inches Tall: the robot vacuum roams the counter in its event (or drives up to a scene, P.vacT) and anyone on top
// rides it; Biscuit wanders in its event (or comes at a scene, P.catT); people out of a scene get out of their way; the toaster pops.
const TOAST = 1.6;   // seconds from the lever going down to the pop (arenas.js tiny draws the same)
function world(P, gd){
  const L = P.light;
  for (const f of P.figs.values()) if (f.pose !== f.lp) { f.lp = f.pose; f.pt0 = P.t; }
  // the camera keeps up with a scene's people while they travel (not with someone deliberately leaving the shot)
  const b = P.beat; if (b && b.type === "event" && !P.pan && !P.replay) { const fs = b.e.who.map(n => P.figs.get(n)).filter(f => f && !f.inside && !f.gone && !(f.mv && f.mv.off));
    if (fs.some(f => f.mv)) { const xs = fs.map(f => f.x), ys = fs.map(f => f.gy ?? f.y); P.camT.x = clamp((Math.min(...xs) + Math.max(...xs)) / 2, 0, P.V.w); P.camT.y = (Math.min(...ys) + Math.max(...ys)) / 2 - 42; } }   // framed as frameFor does: up after a climber, down into the sink
  for (const q of P.sets) if (q.follow) { const f = P.figs.get(q.follow); if (f) { const nx = f.x + q.dx; q.spin = (q.spin || 0) + (nx - q.x) / 22; q.x = nx; } }
  for (const f of P.figs.values()) if (f.onBack) { const C = P.figs.get(f.onBack);   // riding piggyback: stuck to the carrier's back until they get there
    if (!C || C.dead || C.inside || C.toss || f.dead || f.toss) { f.onBack = null; continue; }
    const d = C.dir || 1;
    if (f.dragged) {
      const x = C.x - 50 * d;
      f.ph = (f.ph || 0) + Math.abs(x - f.x) * .08;
      Object.assign(f, {x, y:C.y, gy:C.gy, dir:d, zone:C.zone, pose:"dragged"});
      if (!C.mv) { f.onBack = null; f.dragged = false; f.pose = "stand"; }
      continue;
    }
    f.dir = d; f.pose = "rider"; f.x = C.x - 16 * d; f.gy = C.gy ?? C.y; f.y = C.y - 50;
    if (P.inv.has(f.id)) f.tone = .6;   // drawn in amber while riding, or the two read as one white blob
    f.zone = C.zone; }
  if (P.S.id !== "tiny") return;
  L.clock = P.G.clock();
  if (L.ev === 0) { if (L.vacX == null) L.vacX = 300; const lo = P.V.arena.standStart + 120, hi = P.Z.sink.x0 - 132;   // all 240 of it on the counter: not over the sink or in front of the fridge
    const brace = [...P.figs.values()].some(f => f.pose === "push" && !f.dead && Math.abs(f.x - L.vacX) < 210);   // someone braced against the bumper: it stalls, wheels grinding
    if (P.vacT != null) { const d = P.vacT - L.vacX; L.vacX += Math.sign(d) * Math.min(Math.abs(d), (P.vacFast ? 260 : 150) * gd * (brace ? .08 : 1));
      if (P.vacGo && ![...P.figs.values()].some(f => f.mv && f.mv.toVac)) { P.vacGo = false; P.vacT = null; P.vacFast = false; } }
    else { const b = P.beat, xs = b && b.type === "event" ? b.e.who.map(n => P.figs.get(n)).filter(f => f && !f.dead && !f.inside).map(f => f.x) : [];
      if (xs.some(x => Math.abs(x - L.vacX) < 340 && Math.sign(x - L.vacX) === (P.vacD || 1))) P.vacD = -(P.vacD || 1);   // roams around a scene it isn't in, never through it
      L.vacX += (P.vacD || 1) * 150 * gd; if (L.vacX > hi) P.vacD = -1; if (L.vacX < lo) P.vacD = 1; }
    L.vacX = clamp(L.vacX, lo, hi); }
  if (L.ev === 1) { if (L.catX == null) L.catX = 4760;
    if (P.catT == null && (P.catW == null || Math.abs(L.catX - P.catW) < 8)) P.catW = rnd(1400, 4760);
    const d = clamp(P.catT ?? P.catW, P.V.arena.standStart + 120, 4760) - L.catX; L.catStep = Math.abs(d) > 4; L.catHunt = P.catT != null; L.catX += Math.sign(d) * Math.min(Math.abs(d), (P.catT != null ? 170 : 45) * gd); }   // prowls; comes fast when it's after someone
  for (const f of P.figs.values()) f.under = L.ev === 1 && L.catX != null && f.dead && f.x > L.catX - 120 && f.x < L.catX + 160 && (f.gy ?? f.y) >= 300;   // a body Biscuit is lying on or walking over: the cat is drawn behind everyone, so hide it (and its tag)
  for (const f of P.figs.values()) if (f.onVac != null && (f.mv || f.toss || f.dead || L.ev !== 0)) f.onVac = null;   // they got off
  for (const f of P.figs.values()) {
    if (f.onVac != null && !f.dead) { f.x = (L.vacX ?? f.x) + f.onVac; f.y = f.gy = 280; }
  }
  const hx = L.ev === 0 ? L.vacX : L.ev === 1 ? L.catX + 20 : null, hr = L.ev === 1 ? 215 : 190;   // the whole cat: head ~catX-120 to tail ~catX+160
  if (hx != null) for (const f of P.figs.values()) {
    if (f.dead || f.gone || f.inside || f.onBack || f.toss || f.mv || f.onVac != null || P.inv.has(f.id) || Math.abs(f.x - hx) > hr || (f.gy ?? f.y) < 300) continue;
    leaveBg(P, f); walk(P, f, clamp(f.x + (f.x >= hx ? hr + 90 : -hr - 90), 40, P.V.w - 260), f.gy ?? f.y, f.zone, {pace:PACE.run, run:true}); f.idle = "look"; f.busy = (f.mv ? f.mv.end : P.t) + 1; }
  for (const h of L.haz || []) if (h.kind === "toast" && !h.popped && P.t - h.t0 >= TOAST) { h.popped = 1; const z = zoneOf(P, "toaster");
    for (const f of P.figs.values()) if (f.inside && f.zone === "toaster") { f.inside = null; f.toss = {pop:1, x0:z.in.x, y0:z.in.y, x1:z.in.x - 120, y1:z.y, t0:P.t, dur:.95, d:-1}; } }
}
// Before the Bloodbath: the arena's intro types while the camera travels the whole arena, naming each landmark it passes (drawPlay1).
function tour(P){
  const zones = P.V.zones.filter(z => !z.feast), L = {k:"sys", text:P.G.introText(P.S.intro), n:0}, vw = shot(P, {x:0, y:210, z:1}), w = vw.x1 - vw.x0;
  P.log.push(L); P.beat = {type:"tour", t:0, L, zones, span:[w / 2, Math.max(w / 2, P.V.w - w / 2)], dur:Math.max(L.text.length / 40 + 1.5, P.V.w / 900)};
}
/* ---------- replay ---------- */
// The arena is recorded frame by frame (copies of everyone) from a little before each line starts; <- plays back the last line that
// has happened, from just before it to the end of its wrap-up, at normal speed, while the game waits. Two lines are kept.
const REC = ["figs", "loot", "sets", "chute", "cam", "t", "light", "inv", "fx", "zone", "cut", "beat"];
function record(P){
  const R = P.rec || (P.rec = {frames:[], marks:[], cur:null});
  if (P.beat?.wait && R.cur?.t1 != null) return;
  if (R.frames.length && P.t - R.frames[R.frames.length - 1].t < 1 / 30) return;
  R.frames.push({figs:new Map([...P.figs].map(([n, f]) => [n, {...f}])), loot:P.loot.slice(), sets:P.sets.map(q => ({...q})), chute:P.chute && {...P.chute}, cam:{...P.cam}, t:P.t,
    light:{...P.light}, inv:new Set(P.inv), fx:P.fx.slice(), zone:P.zone, cut:P.cut, beat:P.beat && {type:P.beat.type === "event" ? "event" : "-", t:P.beat.t, move:P.beat.move}});
  const from = R.marks.length ? R.marks[0].t0 : P.t - 1;
  while (R.frames.length > 1 && R.frames[0].t < from) R.frames.shift();
}
function markLine(P){
  const R = P.rec || (P.rec = {frames:[], marks:[], cur:null}), m = {t0:P.t - .4, t1:null, done:false};
  R.marks.push(m); if (R.marks.length > 2) R.marks.shift(); R.cur = m;
}
const lastLine = P => P.rec && [...P.rec.marks].reverse().find(m => m.done);
const canReplay = P => !!P.replay || !!lastLine(P);
function replay(){
  const P = PLAY; if (!P) return; if (P.replay) { P.replay = null; return; }
  const m = lastLine(P); if (!m) return note("nothing to replay yet");
  const end = m.t1 ?? P.t, frames = P.rec.frames.filter(q => q.t >= m.t0 && q.t <= end);
  if (frames.length < 2) return note("nothing to replay yet");
  P.replay = {frames, i:0, t:frames[0].t};
}
function skip(){
  const P = PLAY, b = P.beat; if (!b || P.done) return;
  if (b.type === "event" && !b.L.applied) applyBeat(P, b);
  if (b.type === "tour") { b.L.n = Infinity; const z = P.Z.corn; P.cam = P.camT = {x:(z.x0 + z.x1) / 2, y:210, z:1}; P.zone = z; }
  if (b.type === "event" || b.type === "card") {
    for (const e of P.G.fastForward()) { P.log.push({k:"ev", e, clock:P.G.clock(), n:Infinity, applied:true});
      for (const v of e.vict) { const f = P.figs.get(v); if (f) { f.dead = true; f.pose = "down"; f.mv = null; } } }
  }
  P.beat = null; P.chute = null; note("skipped ahead");
}
// Debug (D): a picker of the arena's lines. Pick one and it plays now (the dead get back up first, so every line can be watched).
// Marks (good / bad) stay in localStorage per arena; C copies the bad ones. "/" types a search.
const DBG_F = ["all", "places", "kills", "night", "to check"], dkey = s => s.split("|")[0];
function debugLines(P){ const S = P.S, GEN = window.GENERIC || {}, out = [], add = a => (a || []).forEach(s => { if (typeof s === "string" && !out.includes(s)) out.push(s); });
  [S.bb, S.day, S.any, S.night, S.feast?.ev, ...(S.arenas || []).map(a => a.ev), GEN.bb, GEN.any, GEN.night].forEach(add); return out; }
function toggleDebug(){ const P = PLAY; if (!P || P.done || P.story) return note("no debug in story mode or after the end");
  if (P.debug) { P.debug = null; return note("debug off"); }
  const S = P.S, GEN = window.GENERIC || {}, mk = "fg-marks-" + S.id; let marks = {}; try { marks = JSON.parse(localStorage.getItem(mk)) || {}; } catch (e) {}
  P.debug = {list:debugLines(P), night:new Set([...(S.night || []), ...(GEN.night || [])]), mk, marks, f:0, q:"", typing:false, sel:0, top:0, i:-1};
  note(`debug: ${P.debug.list.length} lines`); }
const dTags = (D, s) => ({kill:/\|[A-D]+[<=]/.test(s), night:D.night.has(s), at:STAGE.get(dkey(s))?.at || ""});
const dPass = (D, s, f) => { const T = dTags(D, s); return f === 0 || (f === 1 && T.at) || (f === 2 && T.kill) || (f === 3 && T.night) || (f === 4 && !D.marks[dkey(s)]); };
function debugView(D){ const q = D.q.toLowerCase(); return D.list.map((s, j) => j).filter(j => dPass(D, D.list[j], D.f) && (!q || D.list[j].toLowerCase().includes(q))); }
function debugGo(P, j){ const D = P.debug, G = P.G; D.i = j;
  for (const [n, f] of P.figs) if (f.dead) { Object.assign(f, {dead:false, gone:false, fall:null, pose:"stand", inside:null, toss:null, clipY:null, mv:null, hurt:0, injury:null}); Object.assign(G.T[n], {alive:true, hp:100}); delete G.fate[n]; }
  G.inject.length = 0; G.inject.push(D.e = G.debugEvent(D.list[j], [...P.figs.keys()].sort(() => Math.random() - .5)));
  P.beat = null; P.paused = false; P.replay = null; }
function debugStep(P, d){ const D = P.debug, V = debugView(D); if (!V.length) return; D.sel = (D.sel + d + V.length) % V.length; debugGo(P, V[D.sel]); }
function debugMark(P, v){ const D = P.debug, V = debugView(D), j = V[D.sel]; if (j == null) return; const k = dkey(D.list[j]);
  if (D.marks[k] === v) delete D.marks[k]; else D.marks[k] = v; localStorage.setItem(D.mk, JSON.stringify(D.marks));
  if (D.f !== 4) D.sel = Math.min(D.sel + 1, V.length - 1); }   // on "to check" the marked line drops out, so the next one slides under the cursor
function debugCopy(P){ const D = P.debug, bad = D.list.filter(s => D.marks[dkey(s)] === "bad");
  const txt = `${P.S.id}: ${bad.length} bad lines\n` + bad.map(s => "- " + s).join("\n");
  (navigator.clipboard?.writeText(txt) || Promise.reject()).then(() => note(`copied ${bad.length} bad lines`), () => { console.log(txt); note("clipboard blocked: bad lines are in the console"); }); }
// keys while the picker is open; true = handled
function debugKey(e, P){ const D = P.debug, k = e.key, lk = k.toLowerCase();
  if (D.typing) { e.preventDefault();
    if (k === "Enter" || k === "Escape") D.typing = false; else if (k === "Backspace") D.q = D.q.slice(0, -1); else if (k.length === 1) { D.q += k; D.sel = 0; }
    return true; }
  if (k === "ArrowUp" || k === "ArrowDown") { e.preventDefault(); D.sel = Math.max(0, D.sel + (k === "ArrowUp" ? -1 : 1)); return true; }
  if (k === "PageUp" || k === "PageDown") { e.preventDefault(); D.sel = Math.max(0, D.sel + (k === "PageUp" ? -10 : 10)); return true; }
  if (k === "Tab") { e.preventDefault(); D.f = (D.f + (e.shiftKey ? DBG_F.length - 1 : 1)) % DBG_F.length; D.sel = 0; return true; }
  if (k === "/") { e.preventDefault(); D.typing = true; return true; }
  if (k === "Enter") { e.preventDefault(); const b = P.beat;
    if (b && b.type === "event" && !b.L.applied && b.L.e === D.e) return proceed(), true;   // still typing: finish it first
    const j = debugView(D)[D.sel]; if (j != null) debugGo(P, j); return true; }
  if (lk === "r") { if (D.i >= 0) debugGo(P, D.i); return true; }
  if (lk === "g" || lk === "b") { debugMark(P, lk === "g" ? "good" : "bad"); return true; }
  if (lk === "c") { debugCopy(P); return true; }
  if (k === "Escape") { toggleDebug(); return true; }
  return false; }
function picker(g, c, r, w, h){
  const P = PLAY, D = P.debug, V = debugView(D), n = V.length; D.sel = clamp(D.sel, 0, Math.max(0, n - 1));
  // filters with their counts (before the search), then the search line
  let x = c + 2; DBG_F.forEach((f, k) => { const s = ` ${f} ${D.list.filter(q => dPass(D, q, k)).length} `, on = k === D.f;
    g.txt(x, r, s, on ? "bg" : "f3", on ? "f4" : null); hit(x, r, s.length, 1, () => { D.f = k; D.sel = 0; }); x += s.length + 1; });
  const sq = D.typing || D.q ? `find: ${D.q}` : "/ to search", sx = c + 2 + g.txt(c + 2, r + 1, sq, D.typing ? "f5" : "f2");
  if (D.typing && Math.floor(now() * 2) % 2 === 0) g.txt(sx, r + 1, "_", "f5");
  const cnt = `${n ? D.sel + 1 : 0} of ${n}`; g.txt(c + w - cnt.length - 2, r + 1, cnt, "f3");
  g.hl(c + 1, r + 2, w - 2, "f1");
  // the list, the selection kept in view
  const rows = h - 3; if (D.sel < D.top) D.top = D.sel; if (D.sel >= D.top + rows) D.top = D.sel - rows + 1; D.top = clamp(D.top, 0, Math.max(0, n - rows));
  const tw = w - 22;
  V.slice(D.top, D.top + rows).forEach((j, i) => { const y = r + 3 + i, s = D.list[j], T = dTags(D, s), sel = D.top + i === D.sel, m = D.marks[dkey(s)];
    if (sel) g.rect(c + 1, y, w - 2, 1, "f1");
    if (j === D.i) g.icon(c + 1, y, "right", "f5");
    if (m === "good") g.icon(c + 3, y, "star", "f4"); else if (m) g.txt(c + 3, y, "X", "f6");
    if (T.kill) g.icon(c + 5, y, "skull", sel ? "f5" : "f3");
    g.txt(c + 7, y, (T.at || (T.night ? "night" : "")).slice(0, 12), sel ? "f4" : "f2");
    const t0 = dkey(s), txt = t0.length > tw ? t0.slice(0, tw - 1) + "." : t0; g.txt(c + 20, y, txt, sel ? "f6" : m ? "f2" : "f3");
    hit(c + 1, y, w - 2, 1, () => { D.sel = D.top + i; debugGo(P, j); }); });
  if (!n) g.txt(c + 7, r + 4, D.q ? `nothing matches "${D.q}"` : "no lines in this filter", "f3");
}
// ENTER: finish the line being typed, or move on once it's done (the only way forward with auto off).
function proceed(){
  const P = PLAY, b = P && P.beat; if (!b || P.done) return;
  if (P.debug && (b.type !== "event" || b.L.applied)) return debugStep(P, 1);
  P.paused = false; P.replay = null;   // ENTER during a replay ends it and moves the story on
  if (b.type === "event") { if (b.L.applied) P.beat = null; else applyBeat(P, b); }
  else if (b.type === "card" || b.type === "fallen") { if (b.t < b.dur) b.t = b.dur; else P.beat = null; }
}
function gift(kind){
  const P = PLAY, G = P.G;
  if (G.gift(kind)) return note(`parachute inbound for ${G.sponsor}`);
  note(!G.sponsor ? "no sponsor this game" : G.story ? "no parachutes in story mode" : G.credits <= 0 ? "no parachutes left" : !G.T[G.sponsor].alive ? `${G.sponsor} is out` : "not now");
}
function power(p){ const r = PLAY.G.power(p); note(r ? `gamemaker: ${r} is next` : "that power isn't available right now"); }

/* ---------- drawing helpers ---------- */
function cursor(g, c, r, t){ if (((t * 2.2) | 0) % 2 === 0) g.rect(c, r, 1, 1, "f5"); }
function richLine(g, c, r, s, base, hi, inv){
  const RX = PLAY.G.RX; let x = c, last = 0, m; RX.lastIndex = 0;
  while ((m = RX.exec(s))) { x += g.txt(x, r, s.slice(last, m.index), base); const n = m[0]; x += inv && inv.has(n) ? g.txt(x, r, n, "bg", "f5") : g.txt(x, r, n, hi); last = m.index + n.length; }
  return x + g.txt(x, r, s.slice(last), base);
}
// Fits itself in the row (up to col `end`, inside the glass's curve): tighter spacing first, then the longest labels trimmed, never below 6 letters.
function keybar(g, r, items, c = 3, end = 154){
  const keys = items.filter(it => it !== "|"), labs = keys.map(it => it[1]), seps = items.length - keys.length;
  const width = (pad, sep) => keys.reduce((s, [k], i) => s + k.length + 2 + labs[i].length + 2 * pad + 1, 0) + seps * sep;
  let pad = 1, sep = 2; if (c + width(pad, sep) > end) { pad = 0; sep = 1; }
  while (c + width(pad, sep) > end) { const i = labs.reduce((m, l, j) => l.length > labs[m].length ? j : m, 0); if (labs[i].length <= 6) break; labs[i] = labs[i].slice(0, -2) + "."; }
  let n = 0;
  for (const it of items) { if (it === "|") { c += sep; continue; }
    const [k, , fn, on = true] = it, label = labs[n++], c0 = c, hv = on && over(c, r, k.length + label.length + 2 + 2 * pad);
    c += g.txt(c, r, ` ${k} `, "bg", on ? (hv ? "f5" : "f3") : "f1"); c += g.txt(c, r, pad ? ` ${label} ` : label, on ? (hv ? "f5" : "f3") : "f2") + 1;
    if (on && fn) hit(c0, r, c - c0, 1, fn); }
}
function btn(g, c, r, label, fn, on = true){ const hv = on && over(c, r, label.length); g.txt(c, r, label, !on ? "f1" : hv ? "f6" : "f4", hv ? "f1" : null); if (on) hit(c, r, label.length, 1, fn); return label.length + 2; }

/* ---------- play screen (layout B) ---------- */
function phaseName(P){ const b = P.beat; return b && b.type === "fallen" ? "The Fallen" : P.done ? "Victor" : P.G.ph ? (P.G.ph.card || P.G.ph.label) : "Live"; }
function statusBar(g, cols, t){
  const P = PLAY, G = P.G; g.rect(0, 0, cols, 1, "f4");
  let c = 3; const seg = s => { c += g.txt(c, 0, s, "bg") + 1; g.rect(c, 0, 1, 1, "f2"); c += 2; };
  seg("BHG TRACK 2.0"); seg(P.S.name.toUpperCase()); seg(`${phaseName(P).toUpperCase()}  ${G.clock().slice(3)}`); seg(`${G.alive().length} OF ${G.N} ALIVE`);
  if (msg && now() - msg.t < 3.5) g.txt(c, 0, ` ${msg.text.toUpperCase()} `, "f5", "bg");
  const blink = ((t * 2) | 0) % 2;
  if (P.paused) g.txt(cols - 17, 0, " PAUSED ", "f5", "bg"); else { g.icon(cols - 18, 0, "rec", blink ? "f4" : "bg"); g.txt(cols - 16, 0, P.done ? "END" : "LIVE", "bg"); }
  g.txt(cols - 7, 0, ` ${P.speed}x `, "bg", "f2");
}
// Wrapped lines are cached per log entry and width: the transcript narrows when the camera is maximized.
const wrapAt = (g, L, s, W) => { if (L.W !== W) { L.lines = g.wrap(s, W); L.W = W; } return L.lines; };
function transcriptRows(g, W){
  const P = PLAY, rows = [], last = P.log.length - 1;
  P.log.forEach((L, i) => {
    const age = last - i, cur = i === last;
    if (L.k === "sys") { let o = 0, lastRow = null;
      for (const line of wrapAt(g, L, L.text, W)) { if (o > 0 && o >= L.n) break; lastRow = {k:"sys", text:line.slice(0, Math.max(0, Math.floor(L.n) - o))}; rows.push(lastRow); o += line.length + 1; }
      if (lastRow) lastRow.tail = cur; }
    else if (L.k === "card") { rows.push({k:"gap"}, {k:"sep", text:L.label});
      if (L.intro) { let o = 0; for (const line of wrapAt(g, L, L.intro, W - 2)) { if (o >= L.n) break; rows.push({k:"intro", text:line.slice(0, Math.max(0, Math.floor(L.n) - o))}); o += line.length + 1; } }
      rows.push({k:"gap"}); }
    else if (L.k === "ev") { let o = 0, lastRow = null;
      wrapAt(g, L, L.e.text, W).forEach((line, j) => { if (j > 0 && o >= L.n) return; lastRow = {k:"ev", L, j, age, cur, text:line.slice(0, Math.max(0, Math.floor(L.n) - o))}; rows.push(lastRow); o += line.length + 1; });
      if (lastRow) lastRow.tail = cur;
      if (cur && L.applied && L.e.vict.length) { const v = L.e.vict;   // wrapped, never cut: every name shows
        for (const line of g.wrap(`${v.join(" AND ").toUpperCase()} ${v.length > 1 ? "ARE" : "IS"} OUT  ·  ${P.G.alive().length} REMAIN`, W - 2)) rows.push({k:"out", text:line}); }
      rows.push({k:"gap"}); }
    else if (L.k === "fallen") { rows.push({k:"sep", text:"The Fallen"});
      if (!L.list.length) rows.push({k:"sys", text:"No cannons today. Everyone made it through."}); else L.list.slice(0, L.n).forEach(n => { const off = W >= 62 ? 32 : 24, fl = g.wrap(P.G.fateText(n), Math.max(10, W - off));
        rows.push({k:"fallen", n, fate:fl[0] || "", off}); for (const t of fl.slice(1)) rows.push({k:"fate", text:t, off}); });
      rows.push({k:"gap"}); }
    else if (L.k === "winner") { rows.push({k:"sep", text:"Victor"}); for (const line of g.wrap(L.text, W)) rows.push({k:"win", text:line}); rows.push({k:"gap"}, {k:"stand"});
      const order = P.G.NAMES.slice().sort((a, b) => (P.G.T[a].alive ? -1 : P.G.T[a].place) - (P.G.T[b].alive ? -1 : P.G.T[b].place)), half = W >= 60 ? Math.ceil(order.length / 2) : order.length;   // one column when narrow
      for (let k = 0; k < half; k++) rows.push({k:"rank", a:[k, order[k]], b:order[k + half] ? [k + half, order[k + half]] : null});
      rows.push({k:"gap"}, {k:"end"}); }
  });
  if (P.beat && P.beat.wait) rows.push({k:"next"});   // auto off: waiting for ENTER
  return rows;
}
function transcript(g, c, r, w, h, t){
  const P = PLAY, G = P.G, rows = transcriptRows(g, w - 8); P.rowsN = rows.length;
  const max = Math.max(0, rows.length - h), start = P.view0 == null ? max : clamp(P.view0, 0, max);
  if (P.view0 != null) g.txt(c + w - 24, r - 2, " SCROLLBACK  PgDn ", "bg", "f3");
  rows.slice(start, start + h).forEach((R, i) => {
    const y = r + i;
    if (R.k === "sep") { const s = ` ${R.text.toUpperCase()} `; g.hl(c + 1, y, w - 2, "f1"); g.txt(c + Math.floor((w - s.length) / 2), y, s, "f3", "bg"); }
    else if (R.k === "intro") { g.vl(c + 6, y, 1, "f2"); g.txt(c + 8, y, R.text, "f3"); }
    else if (R.k === "sys") { g.txt(c + 8, y, R.text, "f3"); if (R.tail && P.beat && P.beat.type === "boot") cursor(g, c + 8 + R.text.length, y, t); }
    else if (R.k === "ev") {
      const col = R.cur ? "f5" : R.age < 3 ? "f4" : R.age < 7 ? "f3" : "f2", hi = R.cur || R.age < 3 ? "f6" : R.age < 7 ? "f5" : "f3";
      if (R.j === 0) { g.txt(c + 2, y, R.L.clock.slice(3), R.cur ? "f4" : "f2");
        if (R.L.applied && R.L.e.vict.length) g.icon(c, y, "skull", R.cur ? "f5" : col); else if (R.L.e.gift) g.icon(c, y, "chute", "f4");
        else if (R.L.applied && R.L.e.bond) g.icon(c, y, R.L.e.bond === "grief" ? "hollow" : "heart", R.cur ? "f5" : col); else if (R.cur) g.icon(c, y, "right", "f5"); }
      const end = richLine(g, c + 8, y, R.text, col, hi, R.cur && R.L.applied ? new Set(R.L.e.vict) : null);
      if (R.tail && !R.L.applied) cursor(g, end, y, t);
    }
    else if (R.k === "out") g.txt(c + 8, y, ` ${R.text} `, "bg", "f5");
    else if (R.k === "fate") g.txt(c + 8 + R.off, y, R.text, "f3");
    else if (R.k === "fallen") { const T = G.T[R.n]; g.icon(c + 8, y, "skull", "f5"); g.txt(c + 11, y, R.n, "f5"); const wide = w >= 70; g.txt(c + 27, y, wide ? `District ${T.d}` : `D${T.d}`, "f3"); g.txt(c + 8 + R.off, y, R.fate, "f3"); }
    else if (R.k === "win") richLine(g, c + 8, y, R.text, "f5", "f6");
    else if (R.k === "stand") g.txt(c + 8, y, "FINAL STANDINGS", "f3");
    else if (R.k === "rank") for (const [cc, it] of [[c + 8, R.a], [c + 46, R.b]]) { if (!it) continue; const [k, n] = it, T = G.T[n];
      g.txt(cc, y, String(k + 1).padStart(2), k === 0 ? "f6" : "f3"); g.txt(cc + 3, y, n, k === 0 ? "f6" : T.alive ? "f5" : "f4"); g.txt(cc + 18, y, `D${T.d}`, "f2");
      if (T.kills) { g.icon(cc + 22, y, "star", "f4"); g.txt(cc + 24, y, String(T.kills), "f4"); } }
    else if (R.k === "end") { let x = c + 8; x += btn(g, x, y, "[ENTER] BACK HOME", leaveGame); btn(g, x + 2, y, "[R] RUN IT BACK", rematch); }
    else if (R.k === "next") cursor(g, c + 7 + btn(g, c + 8, y, "[ENTER] NEXT", proceed), y, t);
  });
}
function tags(g, R, area){
  const P = PLAY, items = [];
  for (const f of P.figs.values()) { if (f.gone || f.inside || f.under || f.clipY != null) continue;
    if (f.x < R.v.x0 || f.x > R.v.x0 + R.v.vw) continue;
    const head = R.at(f.hx ?? f.x, (f.hy ?? f.y - 82) - 10), c = head.c / 2, r = head.r / 2;
    if (c < area.c + 1 || c > area.c + area.w - 2 || r < area.r + 1 || r > area.r + area.h) continue;
    const inv = P.inv.has(f.id), label = inv ? ` ${f.id} ` : f.id, em = !f.dead && !f.mv && f.emote && ACT.EMOTE[f.emote];
    // a tag's footprint is the name plus whatever rides beside it (the skull, or the emote), so neighbours never cover it
    items.push({f, c, r, label, inv, em, w:label.length + (f.dead ? 2 : em ? em.w + 1 : 0), row:Math.max(area.r, Math.floor(r) - 1), col:Math.round(c - label.length / 2)}); }
  items.sort((a, b) => (b.inv - a.inv) || a.col - b.col);
  const placed = [];
  for (const it of items) { it.col = clamp(it.col, area.c, area.c + area.w - it.w);
    while (placed.some(p => p.row === it.row && it.col < p.col + p.w + 1 && p.col < it.col + it.w + 1) && it.row > area.r) it.row--;
    placed.push(it); }
  for (const it of placed) {
    const x = Math.round(it.c * g.cw), y0 = (it.row + 1) * g.ch, y1 = Math.round(it.r * g.ch);
    const dT = P.G.T[it.f.id].d;
    if (y1 > y0) { g.ctx.fillStyle = it.inv ? C.f5 : C.f2; g.ctx.fillRect(x, y0, Math.max(1, g.cw * .14), y1 - y0); }
    if (it.f.dead) { g.rect(it.col, it.row, it.label.length + 2, 1, "bg"); g.txt(it.col, it.row, it.label, "f3"); g.icon(it.col + it.label.length, it.row, "skull", "f4"); }
    else if (it.inv) g.txt(it.col, it.row, it.label, "bg", tintOf(dT, "f5"));
    else { g.rect(it.col, it.row, it.label.length, 1, "bg"); g.txt(it.col, it.row, it.label, tintOf(dT, it.f.id === P.G.sponsor ? "f5" : "f3")); }
    if (it.em) { const c = it.col + it.label.length + 1; g.rect(c, it.row, it.em.w, 1, "bg");
      if (it.em.icon) g.icon(c, it.row, it.em.icon, !it.inv ? "f3" : Math.floor(P.t * 3) % 2 ? "f6" : "f4");
      else g.txt(c, it.row, it.em.f[Math.floor(P.t * it.em.hz) % it.em.f.length], it.inv ? "f6" : "f3", "bg"); }
  }
  return placed;
}
// A cut to another camera: the feed breaks up into static (a torn line here and there), then clears. u: 0 to 1 over CUT.
function noise(g, a, u){
  const lv = ["f1", "f2", "f3", "f4"], ch = ".:;+ox*%#@", d = u < .4 ? .5 : .5 * (1 - u) / .6;
  if (u < .4) g.rect(a.c, a.r, a.w, a.h, "bg");
  for (let r = 0; r < a.h; r++) { const rows = lv.map(() => new Array(a.w).fill(" ")), tear = Math.random() < .05;
    for (let c = 0; c < a.w; c++) if (tear || Math.random() < d) rows[Math.floor(Math.random() * lv.length)][c] = ch[Math.floor(Math.random() * ch.length)];
    rows.forEach((s, j) => g.txt(a.c, a.r + r, s.join(""), tear ? "f5" : lv[j])); }
}
function lock(f, R){
  const P = PLAY, b = P.beat; if (!b || (b.type !== "event" && b.type !== "winner")) return;
  const since = b.type === "event" ? b.t - b.move : b.t; if (since < 0) return;
  const fs = [...P.inv].map(n => P.figs.get(n)).filter(q => q && !q.gone && !q.inside); if (!fs.length) return;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const q of fs) { const d = q.pose === "down"; x0 = Math.min(x0, q.x - (d ? 50 : 28)); x1 = Math.max(x1, q.x + (d ? 50 : 28)); y0 = Math.min(y0, d ? q.y - 34 : (q.hy ?? q.y - 92) - 10); y1 = Math.max(y1, q.y + 6); }
  const a = R.at(x0, y0), c2 = R.at(x1, y1), pad = 40 * (1 - ease(since / .5)) + 6;
  f.brackets(a.c * f.cw - pad, a.r * f.ch - pad, (c2.c - a.c) * f.cw + pad * 2, (c2.r - a.r) * f.ch + pad * 2, "f5", 18);
}
function minimap(g, c, r, w, v){
  const P = PLAY, X = wx => c + wx / P.V.w * (w - 1), used = [];
  const fits = (x, n) => x >= c && x + n <= c + w && !used.some(([a, b]) => x < b + 1 && a < x + n + 1);
  for (const z of [P.zone, ...P.V.zones.filter(q => q !== P.zone)]) { if (!z) continue;
    for (const nm of [z.name, z.name.split(" ")[0]]) { const x = Math.round(clamp(X((z.x0 + z.x1) / 2) - nm.length / 2, c, c + w - nm.length));
      if (fits(x, nm.length)) { g.txt(x, r, nm, z === P.zone ? "f5" : z.id === "corn" ? "f3" : "f2"); used.push([x, x + nm.length]); break; } } }
  g.hl(c, r + 1, w, "f1");
  const y = (r + 1) * g.ch; g.ctx.fillStyle = C.f3;
  g.ctx.fillRect(X(v.x0) * g.cw, y + 3, 2, g.ch - 6); g.ctx.fillRect(X(v.x0 + v.vw) * g.cw, y + 3, 2, g.ch - 6);
  for (const f of P.figs.values()) { if (f.dead || f.gone || f.inside) continue; const inv = P.inv.has(f.id), s = inv ? g.cw * .7 : g.cw * .42;
    g.ctx.fillStyle = inv ? C.f6 : f.id === P.G.sponsor ? C.f5 : C.f3; g.ctx.fillRect(X(f.x) * g.cw - s / 2, y + g.ch / 2 - s / 2, s, s); }
}
function whyShort(n){ const f = PLAY.G.fate[n] || {}; return f.by && f.by.length ? "by " + f.by[0] : String(f.cause || "out").toLowerCase(); }
const HUNGER_COLORS = [C.f5, "#ffac53", "#ff7950", C.it];
// District tint: names (tags, roster) and bodies (scene.js, via f.hue) lean a little toward their district's own hue.
const tintOf = (d, base, k = .32) => SCENE.kit.tintMix(C[base], SCENE.kit.hueOf(d), k);
function rosterCell(g, c, r, w, n){
  const P = PLAY, T = P.G.T[n], wide = w >= 28, bl = wide ? 4 : 3, nw = Math.min(14, w - (wide ? 18 : 15)), name = n.length > nw ? n.slice(0, nw - 1) + "." : n;   // names get every column the icons and a kill count leave: 12 letters normal, 10 maximized (11 pushed "★7" into the next column)
  g.txt(c, r, String(T.d).padStart(2), "f2");
  if (!T.alive) { g.txt(c + 3, r, name, "f2"); g.ctx.fillStyle = C.f2; g.ctx.fillRect((c + 3) * g.cw, Math.round(r * g.ch + g.ch * .55), name.length * g.cw, Math.max(1, g.cw * .12));
    const sx = c + 4 + name.length; g.icon(sx, r, "skull", "f2"); g.txt(sx + 2, r, whyShort(n).slice(0, Math.max(0, c + w - sx - 2)), "f2"); return; }
  g.txt(c + 3, r, name, tintOf(T.d, P.inv.has(n) ? "f6" : n === P.G.sponsor ? "f5" : "f4"));
  let x = c + 4 + nw; g.icon(x, r, "heart", T.hp < 35 ? "f5" : "f2"); g.bar(x + 2, r, bl, T.hp / 100, T.hp < 35 ? "f5" : "f3", "f1"); x += 3 + bl;   // health
  g.icon(x, r, "fork", HUNGER_COLORS[clamp(T.hungry || 0, 0, 3)]); x += 2;
  if (wide && T.weapon) { g.icon(x, r, P.figs.get(n).gear || "sword", "it"); x += 2; }
  if (T.kills) { g.icon(x, r, "star", "f4"); g.txt(x + 2, r, String(T.kills), "f4"); }
}
function drawPlay(g, f, t){
  const P = PLAY, RP = P.replay && P.replay.frames[P.replay.i], live = RP && Object.fromEntries(REC.map(k => [k, P[k]]));
  if (RP) Object.assign(P, RP);   // the replay's frame stands in for the arena (the transcript and roster stay live)
  try { drawPlay1(g, f, t); } finally { if (live) Object.assign(P, live); }
}
function drawPlay1(g, f, t){
  const P = PLAY, G = P.G, cols = 160, b = P.beat || {};
  statusBar(g, cols, t);
  // header: the phase as a banner
  const LY = layout(), label = phaseName(P), tag = G.ph && G.ph.tag && !P.done && b.type !== "fallen" ? G.ph.tag.toUpperCase() : "";
  if (!LY.big) {
    const big = g.bannerW(label, 1) <= 88, bw = g.banner(2, 2, label, "f5", "f1", big ? 1 : .5);
    const tc = 4 + bw; g.txt(tc, big ? 3 : 2, G.clock().slice(3), "f4"); g.txt(tc, big ? 4 : 3, `${G.alive().length} of ${G.N} alive`, "f3");
    if (tag) g.txt(big ? tc : 2, 5, ` ${tag} `, "bg", "f4");
  } else {   // narrow column: the banner shrinks to fit and the clock moves under it
    g.banner(2, 2, label, "f5", "f1", Math.min(.5, (LY.left - 4) / g.bannerW(label, 1)));
    let x = 2 + g.txt(2, 5, G.clock().slice(3), "f4") + 2; x += g.txt(x, 5, `${G.alive().length} of ${G.N} alive`, "f3") + 2;
    if (tag && x + tag.length + 2 <= LY.left) g.txt(x, 5, ` ${tag} `, "bg", "f4");
  }
  g.hl(1, 7, LY.left, "f1");
  if (P.debug) { picker(g, 0, 9, LY.left, 27); g.hl(1, 37, LY.left, "f1"); transcript(g, 0, 38, LY.left, 4, t); }
  else transcript(g, 0, 9, LY.left, 33, t);
  // the camera, with its maximize button on the title bar
  const cam = LY.cam, area = LY.area, zi = Math.max(0, P.V.zones.indexOf(P.zone));
  g.box(cam.c, cam.r, cam.w, cam.h, "f2", `CAM ${String(zi + 1).padStart(2, "0")}  ${P.zone ? P.zone.name : ""}`, "f4");
  const ml = LY.big ? "Restore" : "Maximize", mx = cam.c + cam.w - ml.length - 9;
  g.rect(mx - 1, cam.r, ml.length + 7, 1, "bg"); keybar(g, cam.r, [["M", ml, toggleBig]], mx, Infinity);
  for (const q of P.figs.values()) { const T = G.T[q.id]; q.armed = T.weapon > 0; q.tone = q.dead ? .38 : P.inv.has(q.id) ? 1 : q.id === G.sponsor ? .8 : .58;
    if (T.alive) q.hurt = T.hp < 35 ? 3 : T.hp < 60 ? 2 : T.hp < 85 ? 1 : 0; }
  const figs = [...P.loot, ...P.sets.filter(s => s.back), ...[...P.figs.values()].filter(q => !q.gone && !q.inside && !q.under).sort((p, q) => P.inv.has(p.id) - P.inv.has(q.id)), ...P.sets.filter(s => !s.back)]; if (P.chute) figs.push(P.chute);
  const R = P.V.render(f, LY.fine, P.cam, P.t, P.light, figs);
  const cx = g.ctx; cx.save(); cx.beginPath(); cx.rect(area.c * g.cw, area.r * g.ch, area.w * g.cw, area.h * g.ch); cx.clip();
  lock(f, R);
  cx.restore();
  // stat pop-ups (+1 KILL, -6 HP) rise from the head; one that would land on a name tag or another pop-up moves up a row
  const taken = tags(g, R, area).map(p => ({row:p.row, col:p.col, w:p.w}));
  for (const q of P.fx) { const fg = P.figs.get(q.n); if (!fg || fg.gone) continue; const hd = R.at(fg.hx ?? fg.x, (fg.hy ?? fg.y - 82) - 10), rr = hd.r / 2 - 2 - (P.t - q.t0) * .7;
    if (hd.c / 2 < area.c || hd.c / 2 > area.c + area.w) continue;   // they're out of shot now
    const w = q.text.length, col = Math.round(clamp(hd.c / 2 - w / 2, area.c, area.c + area.w - w)); let row = Math.floor(rr);
    while (row >= area.r && taken.some(p => p.row === row && col < p.col + p.w + 1 && p.col < col + w + 1)) row--;
    if (row < area.r || row > area.r + area.h - 1) continue; taken.push({row, col, w}); g.txt(col, row, q.text, q.bad ? "f5" : "f6", "bg");
    let x = col; for (const [s, it] of q.parts) { if (it) g.txt(x, row, s, "it", "bg"); x += s.length + 2; } }
  if (P.t - P.cut < CUT) noise(f, LY.fine, (P.t - P.cut) / CUT);
  if (b.type === "tour" && P.zone) { const s = ` ${P.zone.name} `; g.txt(Math.round(area.c + (area.w - s.length) / 2), area.r + area.h - 3, s, "bg", "f6"); }   // the landmark in shot
  if (P.replay && Math.floor(now() * 2) % 2 === 0) g.txt(area.c + 1, area.r, " << REPLAY ", "bg", "f6");
  if (b.type === "fallen" && b.L.list.length) { const n = b.L.list[clamp(b.k, 0, b.L.list.length - 1)], w2 = g.bannerW(n, .5), x = Math.round(area.c + (area.w - w2) / 2);
    g.banner(x, 4, n, "f6", "f1", .5); const s = `DISTRICT ${G.T[n].d}  ·  CANNON ${clamp(b.k, 0, 99) + 1} OF ${b.L.list.length}`; g.txt(Math.round(area.c + (area.w - s.length) / 2), 7, s, "f5", "bg"); }
  if (b.type === "winner" && b.L.name) { const w2 = g.bannerW(b.L.name, .5); g.banner(Math.round(area.c + (area.w - w2) / 2), 3, b.L.name, "f6", "f1", .5); }
  minimap(g, area.c, cam.r + cam.h, area.w, R.v);
  // the roster (maximized: a strip, with its footer riding on the box's top edge)
  const ro = LY.roster, per = LY.per, ncol = Math.ceil(G.N / per), cw2 = Math.floor((ro.w - 2) / ncol);
  g.box(ro.c, ro.r, ro.w, ro.h, "f2", "TRIBUTES", "f3");
  G.NAMES.forEach((n, i) => rosterCell(g, ro.c + 1 + Math.floor(i / per) * cw2, ro.r + 1 + (i % per), cw2 - 1, n));
  const fy = LY.big ? ro.r : ro.r + per + 1, fx = LY.big ? ro.c + ro.w - 49 : ro.c + 2;
  if (LY.big) g.rect(fx - 1, fy, 49, 1, "bg");
  g.txt(fx, fy, `${G.alive().length} alive`, "f3");
  if (G.sponsor) { g.txt(fx + 13, fy, `sponsoring ${G.sponsor}`, "f3"); g.icon(fx + 39, fy, "chute", G.credits ? "f4" : "f1"); g.txt(fx + 41, fy, `${G.credits} left`, "f3"); }
  else g.txt(fx + 13, fy, P.story ? "story replay" : "no sponsor", "f2");
  const lab = G.powerLabels(), canGift = !!G.sponsor && G.credits > 0 && !P.done && G.T[G.sponsor].alive;
  if (P.debug) return keybar(g, 43, [["UP DN", "Pick", null], ["ENTER", "Play", () => { const j = debugView(P.debug)[P.debug.sel]; if (j != null) debugGo(P, j); }], ["R", "Again", () => P.debug.i >= 0 && debugGo(P, P.debug.i)], "|",
    ["G", "Good", () => debugMark(P, "good")], ["B", "Bad", () => debugMark(P, "bad")], ["C", "Copy bad", () => debugCopy(P)], "|",
    ["TAB", "Filter", () => { P.debug.f = (P.debug.f + 1) % DBG_F.length; P.debug.sel = 0; }], ["/", "Search", () => { P.debug.typing = true; }], ["SPC", P.paused ? "Play" : "Pause", () => { P.paused = !P.paused; }], ["1 2 4", "Speed", null], "|", ["D", "Close", toggleDebug]]);
  keybar(g, 43, [[ "SPC", P.paused ? "Play" : "Pause", () => { P.paused = !P.paused; }], ["1 2 4", "Speed", () => { P.speed = P.speed === 1 ? 2 : P.speed === 2 ? 4 : 1; }], ["N", "Skip", skip, !P.done], ["A", opts.manual ? "Auto off" : "Auto on", toggleAuto], ["D", P.debug ? `Line ${P.debug.i + 1}/${P.debug.list.length}` : "Debug", toggleDebug], ["<-", P.replay ? "Stop" : "Replay", replay, canReplay(P)], "|",
    ["K", "Kit", () => gift("kit"), canGift], ["W", "Weapon", () => gift("weapon"), canGift], ["F", "Food", () => gift("food"), canGift], "|",
    ["7", lab[0], () => power("0"), G.canPower("0")], ["8", lab[1], () => power("1"), G.canPower("1")], ["9", "Feast", () => power("feast"), G.canPower("feast")], "|",
    ["ESC", "Home", () => { if (P.done || P.leaveAt > now()) leaveGame(); else { P.leaveAt = now() + 2.5; note("press ESC again to leave"); } }]]);
}

/* ---------- home screen ---------- */
const HX = [71, 75, 91, 95, 107, 119, 132];   // D NAME SEX STR WIT LUCK DEL
function homeFigs(V, t){
  return V.zones.map((z, i) => { const w = (z.x1 - z.x0) * .35, ph = t * .25 + i * 1.7, c = cast[i % cast.length];
    return {id:"h" + i, x:(z.x0 + z.x1) / 2 + Math.sin(ph) * w, y:z.y, pose:"walk", ph:Math.sin(ph) * w * .09 * 3, dir:Math.cos(ph) >= 0 ? 1 : -1, hair:c && c.g === "f" ? "long" : "short", acc:c ? CAST.accOf(c) : "", tone:.66}; });
}
function drawHome(g, f, t){
  const cols = 144, rows = 41, S = arenaObj(), fa = HS.focus === "arena" && HS.editing < 0, fc = !fa;
  g.banner(3, 1, "BYE HUNGER GAMES", "f5", "f1", .5);
  g.txt(cols - 38, 1, "ARENA SIMULATION TERMINAL", "f3"); g.txt(cols - 38, 2, `${cast.length} TRIBUTES  ·  ${ARENAS.length} ARENAS`, "f2");
  g.hl(1, 4, cols - 2, "f1");
  // arenas
  g.txt(3, 5, "ARENA", fa ? "f5" : "f3"); g.txt(46, 5, "ABSURD", "f2");
  ARENAS.forEach((A, i) => { const r = 6 + i, on = A.id === opts.arena, hv = over(2, r, 62);
    if (on) g.rect(2, r, 62, 1, fa ? "f5" : "f4"); else if (hv) g.rect(2, r, 62, 1, "f1");
    g.txt(3, r, String(i + 1).padStart(2, "0"), on ? "bg" : "f2"); g.txt(7, r, A.name, on ? "bg" : "f4");
    for (let k = 0; k < 5; k++) { g.ctx.fillStyle = k < A.absurd ? (on ? C.bg : C.f3) : (on ? C.f3 : C.f1); g.ctx.fillRect((46 + k * 2) * g.cw + 2, r * g.ch + g.ch * .3, g.cw * 1.4, g.ch * .4); }
    if (on) g.icon(0, r, "right", "f5");
    hit(2, r, 62, 1, () => { setArena(A.id); HS.focus = "arena"; }); });
  g.box(2, 17, 63, 15, "f2", "PREVIEW", "f3");
  const V = viewOf(S.id), vw = 400 / 1.25 * (120 * 2) / (24 * 4);
  if (HS.adv && cast[HS.row]) { const c = cast[HS.row], z = V.zones[0], x0 = (z.x0 + z.x1) / 2;
    V.render(f, {c:7, r:37, w:120, h:24}, {x:x0, y:z.y - 60, z:3.2}, t, {amb:1, sky:"day", lamp:.4, ev:-1, et:0},
      [{id:"adv", x:x0 + 20, y:z.y, pose:["stand", "wave", "walk"][Math.floor(t / 2.5) % 3], ph:t * 2.4, dir:-1, hair:c.g === "f" ? "long" : "short", acc:CAST.accOf(c), tone:1}]); }
  else V.render(f, {c:7, r:37, w:120, h:24}, {x:V.w / 2 + Math.sin(t * .07) * Math.max(0, V.w - vw) / 2, y:240, z:1.25}, t, {amb:1, sky:"day", lamp:.4, ev:-1, et:0}, homeFigs(V, t));
  g.wrap(S.blurb, 60).slice(0, 2).forEach((l, i) => g.txt(3, 33 + i, l, "f4"));
  // tributes
  g.vl(68, 5, rows - 11, "f1");
  g.txt(71, 5, HS.adv ? "TRIBUTES · ADVANCED" : "TRIBUTES", fc ? "f5" : "f3"); g.txt(HS.adv ? 91 : 80, 5, String(cast.length), "f4");
  if (cast.length > VIS) g.txt(118, 5, `${HS.scroll + 1}-${Math.min(cast.length, HS.scroll + VIS)} of ${cast.length}  (wheel)`, "f2");
  (HS.adv ? ["D", "NAME", "ACCESSORY"] : ["D", "NAME", "SEX", "STR", "WIT", "LUCK"]).forEach((h, i) => g.txt(HX[i], 6, h, fc && HS.col === i ? "f5" : "f2"));
  if (!cast.length) { g.txt(71, 8, "No tributes yet.", "f4"); g.txt(71, 10, `Press N to add one. The games need at least ${MINCAST}.`, "f3"); }
  for (let vi = 0; vi < Math.min(VIS, cast.length - HS.scroll); vi++) {
    const i = HS.scroll + vi, c = cast[i], r = 7 + vi, sel = i === HS.row, editing = i === HS.editing, hv = over(70, r, 70);
    hit(70, r, 70, 1, () => pick(i, HS.col));
    if (sel) g.rect(70, r, 70, 1, "f1"); else if (hv) g.rect(70, r, 70, 1, "f0");
    if (sel && fc && !editing) { const w = (HS.adv ? [4, 16, 30] : [4, 16, 3, 12, 12, 12])[HS.col]; g.rect(HX[HS.col] - 1, r, w, 1, "f2");
      if (HS.adj) { g.txt(HX[HS.col] - 1, r, "<", "f6"); g.txt(HX[HS.col] + w - 2, r, ">", "f6"); } }
    g.txt(HX[0], r, String(c.d).padStart(2), over(HX[0], r, 2) ? "f6" : "f3");
    const district = delta => { pick(i, 0); adjust(i, 0, delta); };
    hit(HX[0], r, 2, 1, () => district(1), () => district(-1));
    g.txt(HX[1], r, c.name, editing || sel ? "f6" : "f4"); hit(HX[1], r, 15, 1, () => startEdit(i));
    if (editing) { const k = clamp(ed.selectionStart || 0, 0, 14); if (((t * 2.2) | 0) % 2 === 0) g.rect(HX[1] + k, r, 1, 1, "f5"); }
    if (HS.adv) { const a = c.acc ? accName(c.acc) : "random", ov = over(HX[2], r, 28); g.txt(HX[2] + g.txt(HX[2], r, a, ov ? "f6" : c.acc ? "f5" : "f4"), r, c.acc ? "" : ` (${accName(CAST.accOf(c))})`, "f2");
      hit(HX[2], r, 28, 1, () => { pick(i, 2); adjust(i, 2, 1); }); }
    else { g.txt(HX[2], r, c.g === "f" ? "F" : "M", over(HX[2] - 1, r, 3) ? "f6" : "f4"); hit(HX[2] - 1, r, 3, 1, () => { pick(i, 2); adjust(i, 2, 1); });
    [c.str, c.wit, c.luck].forEach((v, k) => { g.bar(HX[3 + k], r, 10, v / 10, v >= 7 ? "f5" : v <= 3 ? "f2" : "f3", sel ? "f0" : "f1");
      for (let s = 0; s < 10; s++) hit(HX[3 + k] + s, r, 1, 1, () => { pick(i, 3 + k); setStat(i, STAT[k], s + 1); }); }); }
    if (sel || hv) { g.txt(HX[6], r, "DEL", over(HX[6], r, 3) ? "f5" : "f2"); hit(HX[6], r, 3, 1, () => removeTribute(i)); }
  }
  let bx = 71;
  bx += btn(g, bx, 32, "[N] NEW TRIBUTE", addTribute, cast.length < MAXCAST);
  bx += btn(g, bx, 32, "[DEL] REMOVE", () => removeTribute(HS.row), cast.length > 0);
  if (HS.adv) { bx = 71 + btn(g, 71, 33, "[E] EXPORT", exportCast); bx += btn(g, bx, 33, "[I] IMPORT", importCast); btn(g, bx, 33, "[O] BACK", toggleAdv);
    g.txt(71, 34, "Left on random, the name picks the accessory: same tribute, same look", "f3"); }
  else { btn(g, bx, 32, "[T] SHUFFLE TEAMS", shuffleTeams);
    bx = 71 + btn(g, 71, 33, "[S] SHUFFLE STATS", shuffleStats);
    btn(g, bx, 33, HS.confirm > now() ? "[R] SURE? PRESS AGAIN" : "[R] RESET STATS", resetStats); btn(g, 115, 33, "[O] ADVANCED", toggleAdv);
    g.txt(71, 34, "STR wins fights · WIT dodges accidents · LUCK finds gear", "f3"); g.txt(128, 34, "· ENTER edits", "f2"); }
  // options + play
  g.hl(1, rows - 6, cols - 2, "f1");
  const fr = rows - 5, sp = opts.sponsor && cast.some(c => c.name === opts.sponsor) ? opts.sponsor : "nobody", story = opts.story && !!S.story;
  g.txt(3, fr, "SPONSOR", "f2");
  g.icon(11, fr, "left", over(11, fr, 2) ? "f6" : "f3"); hit(11, fr, 2, 1, () => cycleSponsor(-1));
  g.txt(14, fr, sp, story ? "f2" : "f5"); hit(14, fr, 14, 1, () => cycleSponsor(1));
  g.icon(29, fr, "right", over(29, fr, 2) ? "f6" : "f3"); hit(29, fr, 2, 1, () => cycleSponsor(1));
  g.txt(34, fr, "MODE", "f2"); g.txt(39, fr, story ? "ORIGINAL STORY" : "RANDOM GAMES", S.story ? (over(39, fr, 14) ? "f6" : "f4") : "f3"); if (S.story) hit(39, fr, 14, 1, toggleMode);
  g.txt(56, fr, "SPEED", "f2"); g.txt(62, fr, `${opts.speed}x`, over(62, fr, 2) ? "f6" : "f4"); hit(62, fr, 2, 1, cycleSpeed);
  g.txt(67, fr, "AUTO", "f2"); g.txt(72, fr, opts.manual ? "OFF" : "ON", over(72, fr, 3) ? "f6" : "f4"); hit(72, fr, 3, 1, toggleAuto);
  g.txt(3, fr + 1, story ? "replays the original finals-week story with the original 24 tributes" : sp !== "nobody" ? `${sp} gets 3 parachutes: K kit, W weapon, F food` : "no sponsor: nobody gets parachutes", "f2");
  const pw = g.bannerW("PLAY", .5) + 8, px = cols - pw - 4, hp = over(px, fr, pw, 3);
  const ready = story || cast.length >= MINCAST;
  g.rect(px, fr, pw, 3, !ready ? "f2" : hp ? "f6" : ((t * 1.4) | 0) % 2 ? "f4" : "f5");
  g.banner(cols - pw, fr + .5, "PLAY", "bg", null, .5); g.icon(cols - 9, fr + 1, "right", "bg"); hit(px, fr, pw, 3, startGame);
  const go = !ready ? `add ${MINCAST - cast.length} more tribute${MINCAST - cast.length > 1 ? "s" : ""} to play` : fc ? "P  start the games" : "ENTER  start the games"; g.txt(px - 2 - go.length, fr + 2, go, "f2");
  const age = now() - HS.echoT, line = age < 6 ? HS.echo.slice(0, Math.floor(age * 50)) : "";
  g.txt(3, rows - 2, "C:\\BHG>", "f3"); g.txt(11, rows - 2, line, "f4"); cursor(g, 11 + line.length + (line ? 1 : 0), rows - 2, t);
}
function drawRotate(g, t){
  const s = "TURN IT SIDEWAYS", w = g.bannerW(s, .5);
  g.banner(Math.round((48 - w) / 2), 11, s, "f5", "f1", .5);
  g.txt(6, 15, "Bye Hunger Games needs a wide screen.", "f3"); cursor(g, 6, 17, t);
}

/* ---------- input ---------- */
addEventListener("keydown", e => {
  if (HS.editing >= 0 || TR) return;
  const k = e.key, lk = k.toLowerCase();
  if (screen === "home") {
    if (HS.adj) {
      if (k.startsWith("Arrow")) { e.preventDefault(); return adjust(HS.row, HS.col, k === "ArrowRight" || k === "ArrowUp" ? 1 : -1); }
      HS.adj = false; if (k === "Enter" || k === "Escape") { e.preventDefault(); return; }
    }
    if (k === "Tab") { e.preventDefault(); HS.focus = HS.focus === "arena" ? "cast" : "arena"; return; }
    if (k === "ArrowUp" || k === "ArrowDown") { e.preventDefault(); const d = k === "ArrowUp" ? -1 : 1;
      if (HS.focus === "arena") setArena(ARENAS[clamp(ARENAS.findIndex(a => a.id === opts.arena) + d, 0, ARENAS.length - 1)].id); else pick(HS.row + d, HS.col); return; }
    if (k === "ArrowLeft" || k === "ArrowRight") { e.preventDefault(); const d = k === "ArrowLeft" ? -1 : 1;
      if (HS.focus === "arena") { if (d > 0) HS.focus = "cast"; } else if (HS.col === 0 && d < 0) HS.focus = "arena"; else HS.col = clamp(HS.col + d, 0, HS.adv ? 2 : 5); return; }
    if (k === "Enter") { e.preventDefault(); if (HS.focus !== "cast") startGame(); else if (!cast.length) addTribute(); else if (HS.col === 1) startEdit(HS.row);
      else { HS.adj = true; echo(`edit ${cast[HS.row].name}.${(HS.adv ? ["district", "name", "accessory"] : ["district", "name", "pronouns", ...STAT])[HS.col]} · arrows change it · ENTER when done`); } return; }
    if (k === "Escape" && HS.adv) return toggleAdv();
    if (k === "Delete" || (k === "Backspace" && HS.focus === "cast")) return removeTribute(HS.row);
    if (lk === "n") { e.preventDefault(); addTribute(); } else if (lk === "s") shuffleStats(); else if (lk === "t") shuffleTeams(); else if (lk === "r") resetStats(); else if (lk === "a") toggleAuto(); else if (lk === "o") toggleAdv(); else if (lk === "e" && HS.adv) exportCast(); else if (lk === "i" && HS.adv) importCast(); else if (lk === "p") startGame();
    return;
  }
  const P = PLAY; if (!P) return;
  if (P.debug && !P.done && debugKey(e, P)) return;
  if (lk === "m") return toggleBig();
  if (k === "ArrowLeft") { e.preventDefault(); return replay(); }
  if (P.done) { if (k === "Enter" || k === "Escape") leaveGame(); else if (lk === "r") rematch(); return; }
  if (k === " ") { e.preventDefault(); P.paused = !P.paused; }
  else if (k === "1" || k === "2" || k === "4") P.speed = +k;
  else if (lk === "n") skip();
  else if (lk === "k" || lk === "w" || lk === "f") gift({k:"kit", w:"weapon", f:"food"}[lk]);
  else if (k === "7" || k === "8") power(String(+k - 7));
  else if (k === "9") power("feast");
  else if (k === "Enter" || k === "ArrowRight") { e.preventDefault(); proceed(); }
  else if (lk === "a") toggleAuto();
  else if (lk === "d") toggleDebug();
  else if ((k === "[" || k === "]") && P.debug) debugStep(P, k === "[" ? -1 : 1);
  else if (k === "PageUp" || k === "PageDown") scrollT(k === "PageUp" ? -10 : 10);
  else if (k === "Escape") { if (P.leaveAt > now()) leaveGame(); else { P.leaveAt = now() + 2.5; note("press ESC again to leave"); } }
});
function scrollT(d){ const P = PLAY, max = Math.max(0, P.rowsN - 33); let v = (P.view0 == null ? max : P.view0) + d; P.view0 = v >= max ? null : Math.max(0, v); }
addEventListener("wheel", e => { if (TR) return; const d = Math.sign(e.deltaY) * 3;
  if (screen === "home") HS.scroll = clamp(HS.scroll + d, 0, Math.max(0, cast.length - VIS)); else if (PLAY) scrollT(d); }, {passive:true});
function cellOf(e){
  let p; if (glass) p = CRT.toSource(e.clientX, e.clientY); else { const r = src.getBoundingClientRect(); p = {x:(e.clientX - r.left) / r.width * src.width, y:(e.clientY - r.top) / r.height * src.height}; }
  return p ? {c:Math.floor((p.x - M.ox) / M.cw), r:Math.floor((p.y - M.oy) / M.ch)} : null;
}
addEventListener("pointermove", e => { const q = cellOf(e); pc = q ? q.c : -99; pr = q ? q.r : -99; surface.style.cursor = hits.some(h => over(h.c, h.r, h.w, h.h)) ? "pointer" : "default"; });
addEventListener("click", e => { if (TR) return; HS.adj = false; const q = cellOf(e); if (!q) return; pc = q.c; pr = q.r;
  for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (over(h.c, h.r, h.w, h.h)) { h.fn(); return; } } });

surface.addEventListener("contextmenu", e => {
  if (TR || screen !== "home") return;
  const q = cellOf(e);
  if (!q) return;
  const h = hits.find(h => h.right && q.c >= h.c && q.c < h.c + h.w && q.r === h.r);
  if (!h) return;
  e.preventDefault();
  HS.adj = false;
  h.right();
});

/* ---------- frame loop: draw the grid, then show it through the glass ---------- */
const HOMEP = {curve:.035, zoom:.95, bezel:1, glass:.8, px:1, py:1, flash:0}, PLAYP = {curve:.045, zoom:.972, bezel:0, glass:.25, px:1, py:1, flash:0};
function crtParams(){
  let p = screen === "home" ? {...HOMEP} : {...PLAYP, flash:PLAY ? Math.min(.45, PLAY.flash * .5) : 0};
  if (!TR) return p;
  const t = TR.t;
  if (TR.kind === "in") {
    if (t < 1.4) { const u = ease(t / .9); p = {...HOMEP, zoom:lerp(HOMEP.zoom, 1.9, u), curve:lerp(HOMEP.curve, .14, u), flash:.2 * u};
      if (t > .9) { p.py = Math.max(.006, 1 - ease((t - .9) / .2)); p.flash = .2 + .4 * ease((t - .9) / .2); }
      if (t > 1.1) { p.py = .006; p.px = Math.max(.002, 1 - ease((t - 1.1) / .15)); }
      if (t > 1.25) { p.px = 0; p.py = 0; } }
    else { const u = t - 1.4; p.px = Math.min(1, .002 + ease(u / .15)); p.py = u < .15 ? .006 : Math.min(1, .006 + backOut((u - .15) / .3)); p.flash = Math.max(0, .6 - u * 1.5); }
  } else if (TR.kind === "out") {
    if (t < .55) { p = {...PLAYP, flash:.3 * Math.min(1, t / .25)}; p.py = Math.max(.006, 1 - ease(t / .25)); if (t > .25) { p.py = .006; p.px = Math.max(0, 1 - ease((t - .25) / .15)); } if (t > .4) { p.px = 0; p.py = 0; } }
    else { const u = t - .55, v = ease((u - .12) / .8); p = {...HOMEP, zoom:lerp(1.9, HOMEP.zoom, v), curve:lerp(.14, HOMEP.curve, v), px:Math.min(1, ease(u / .12)), py:u < .12 ? .006 : 1, flash:Math.max(0, .4 - u)}; }
  } else { const u = t < .5 ? 1 - ease(t / .3) : ease((t - .5) / .3); p.py = Math.max(.006, u); p.px = t > .32 && t < .62 ? 0 : 1; p.flash = .3 * (1 - Math.abs(t - .5) * 2); }
  return p;
}
function advance(dt){
  TR.t += dt; const t = TR.t;
  if (TR.kind === "in") { if (t >= 1.4) screen = "play"; if (t >= 1.85) TR = null; }
  else if (TR.kind === "out") { if (t >= .55) { screen = "home"; PLAY = null; } if (t >= 1.5) TR = null; }
  else { if (t >= .5 && !TR.done) { TR.done = true; TR.fn(); } if (t >= 1) TR = null; }
}
function size(){ const d = Math.min(2, devicePixelRatio || 1), w = Math.min(2560, Math.round(innerWidth * d)), h = Math.round(w * innerHeight / innerWidth);
  src.width = w; src.height = h; if (glass) { out.width = w; out.height = h; } }
addEventListener("resize", size); size();
function render(t){
  const W = src.width, H = src.height, narrow = innerWidth < innerHeight && innerWidth < 760;
  const [cols, rows] = narrow ? [48, 30] : screen === "home" ? [144, 41] : [160, 45];
  const cw = Math.max(2, Math.floor(Math.min(W / cols, H / (rows * 2)))), ch = cw * 2;
  M = {cw, ch, ox:Math.floor((W - cols * cw) / 2), oy:Math.floor((H - rows * ch) / 2)};
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H); ctx.translate(M.ox, M.oy);
  const g = TTY.grid(ctx, cw, ch, cw * 2.5), f = TTY.grid(ctx, cw / 2, ch / 2, cw * 1.25);
  hits = [];
  if (narrow) drawRotate(g, t); else if (screen === "home") drawHome(g, f, t); else if (PLAY) drawPlay(g, f, t);
}
if (qs.has("auto")) { PLAY = newGame(arenaObj(), (cast.length >= MINCAST ? cast : CAST.DEF).map(c => ({...c})), false); screen = "play"; if (qs.has("debug")) toggleDebug(); }   // test hook: a short roster plays the 24 defaults
let last = performance.now();
function frame(ms){
  const dt = Math.min(.1, (ms - last) / 1000), t = ms / 1000; last = ms;
  if (TR) advance(dt);
  if (screen === "play") updatePlay(dt);
  render(t);
  if (glass) { CRT.set(crtParams()); CRT.upload(src); CRT.draw(t); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__bhg = {get screen(){ return screen; }, get M(){ return M; }, get P(){ return PLAY; }, get TR(){ return TR; }, get hits(){ return hits; }, start:startGame, opts, cast:() => cast, ready:true};
})();
