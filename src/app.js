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
const C = TTY.C, CPS = 34, VIS = 24, MAXCAST = 36;
const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const backOut = x => x >= 1 ? 1 : 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const now = () => performance.now() / 1000;

/* ---------- settings and roster (saved per browser) ---------- */
const ARENAS = SCN.slice().sort((a, b) => a.order - b.order);
const OKEY = "bhg.opts.v1";
const opts = Object.assign({arena:"lava", sponsor:"Jazlaan", speed:1, story:false, manual:false}, (() => { try { return JSON.parse(localStorage.getItem(OKEY)) || {}; } catch (e) { return {}; } })());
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
const HS = {focus:"arena", row:0, col:1, adj:false, scroll:0, editing:-1, before:"", echo:"ready", echoT:0, confirm:0};
const hit = (c, r, w, h, fn) => hits.push({c, r, w, h, fn});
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
function adjust(i, col, d){
  const c = cast[i]; if (!c || col === 1) return;
  if (col === 0) { const D = Math.max(12, cast.length); c.d = c.d + d > D ? 1 : c.d + d < 1 ? D : c.d + d; echo(`set ${c.name}.district ${c.d}`); }
  else if (col === 2) { c.g = c.g === "f" ? "m" : "f"; echo(`set ${c.name}.pronouns ${c.g === "f" ? "she/her" : "he/him"}`); }
  else { const k = STAT[col - 3]; c[k] = clamp(c[k] + d, 1, 10); echo(`set ${c.name}.${k} ${c[k]}`); }
  saveCast();
}
function setStat(i, k, v){ cast[i][k] = v; saveCast(); echo(`set ${cast[i].name}.${k} ${v}`); }
function addTribute(){
  if (cast.length >= MAXCAST) return echo(`the arena holds ${MAXCAST} tributes at most`);
  const n = {}; cast.forEach(c => { n[c.d] = (n[c.d] || 0) + 1; });
  let d = 1; while ((n[d] || 0) >= 2) d++;   // first district without a pair: with 1-12 all paired, a 25th tribute opens district 13
  cast.push({name:uniqueName("Tribute " + (cast.length + 1), -1), d, g:cast.some(c => c.d === d && c.g === "m") ? "f" : "m", str:5, wit:5, luck:5});
  saveCast(); echo(`new tribute in district ${d}`); startEdit(cast.length - 1);
}
function removeTribute(i){
  if (cast.length <= 2) return echo("the games need at least two tributes");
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
  const L = opts.big ? LAYOUTS.big : LAYOUTS.small, a = {c:L.cam.c + 1, r:L.cam.r + 1, w:L.cam.w - 2, h:L.cam.h - 2};
  const fine = {c:(a.c + .5) * 2, r:(a.r + .5) * 2, w:(a.w - 1) * 2, h:(a.h - 1) * 2};   // the picture, in half cells
  return {...L, big:!!opts.big, area:a, fine, asp:fine.w * 2 / (fine.h * 4)};
}
function toggleBig(){ opts.big = !opts.big; saveOpts(); if (PLAY) PLAY.flash = Math.max(PLAY.flash, .25); }
function newGame(S, list, story){
  const sponsor = !story && list.some(c => c.name === opts.sponsor) ? opts.sponsor : null;
  const G = SIM.create(S, list, {sponsor, story, seed:qs.has("seed") ? +qs.get("seed") : undefined});
  const V = viewOf(S.id), Z = Object.fromEntries(V.zones.map(z => [z.id, z]));
  const P = {S, G, V, Z, story, log:[], beat:null, t:0, speed:+qs.get("speed") || opts.speed, paused:false, figs:new Map(), fx:[], chute:null,
    cam:{x:0, y:220, z:1.1}, camT:{x:0, y:220, z:1.1}, zone:Z.corn, light:{amb:1, sky:"day", lamp:.25, ev:-1, feast:false, alert:false, et:0}, ambT:1, phaseT:0,
    view0:null, rowsN:0, flash:0, inv:new Set(), wander:0, done:false, leaveAt:0};
  for (const n of G.NAMES) P.figs.set(n, {id:n, x:0, y:0, zone:"", hair:G.T[n].g === "f" ? "long" : "short", tone:.6, pose:"stand", dir:1, ph:hash(n) * 6, mv:null, dead:false, gone:false});
  scatter(P, "start", true);
  P.cam.x = P.camT.x = (Z.corn.x0 + Z.corn.x1) / 2;
  P.log.push({k:"sys", text:`BHG TRACK 2.0  ·  feed acquired: ${S.name}  ·  ${G.N} tributes tagged`, n:0});
  P.beat = {type:"boot", t:0, L:P.log[0]};
  return P;
}
function scatter(P, key, instant){
  const zs = P.V.zones, groups = zs.map(() => []);
  for (const n of P.G.alive()) groups[Math.floor(hash(n + key) * zs.length)].push(n);
  groups.forEach((ns, zi) => { const z = zs[zi]; ns.forEach((n, k) => { const f = P.figs.get(n), x = z.x0 + (k + .5) / ns.length * (z.x1 - z.x0);
    if (instant) { f.x = x; f.y = z.y; f.mv = null; f.zone = z.id; } else walk(P, f, x, z.y, z.id, false);
    f.dir = hash(n + key + "d") < .5 ? 1 : -1; }); });
}
// Walk (or hop) to a spot. Far moves cut: the camera cuts too, so they arrive from just off screen.
function walk(P, f, x, y, zone, cut = true){
  f.zone = zone; let x0 = f.x, y0 = f.y;
  if (Math.hypot(x - x0, y - y0) < 3) { f.mv = null; f.x = x; f.y = y; return 0; }
  if (cut && Math.abs(x - x0) > 520) { x0 = x - Math.sign(x - x0) * 200; y0 = y; }
  const d = Math.hypot(x - x0, y - y0), dur = cut ? Math.min(1.2, .3 + d / 300) : Math.min(2.6, .4 + d / 320);
  f.mv = {x0, y0, x1:x, y1:y, t0:P.t, dur, hop:!!P.V.arena.hop || Math.abs(y - y0) > 12};
  f.dir = x >= x0 ? 1 : -1;
  return dur;
}
function stepFig(P, f){
  const m = f.mv; if (!m) return;
  const u = clamp((P.t - m.t0) / m.dur, 0, 1), e = ease(u);
  f.x = lerp(m.x0, m.x1, e); f.y = lerp(m.y0, m.y1, e) - (m.hop ? Math.sin(u * Math.PI) * (24 + Math.abs(m.x1 - m.x0) * .1) : 0);
  f.ph = f.x * .09; f.pose = m.hop ? (u > .12 && u < .88 ? "jump" : "stand") : "walk";
  if (u >= 1) { f.mv = null; f.pose = f.idle || "stand"; f.y = m.y1; }
}
const zoneOf = (P, id) => P.V.zones.find(z => z.id === id);
// Bring the people in an event together in one zone. Bystanders there wander off.
function stage(P, e, plan){
  const G = P.G, who = e.who.filter(n => P.figs.has(n));
  let z = G.ph && G.ph.zone === "corn" ? P.Z.corn : null;
  if (!z && who.length) z = zoneOf(P, P.figs.get(who[0]).zone);
  if (!z) z = P.V.zones[Math.floor(hash(e.text) * P.V.zones.length)];
  for (const f of P.figs.values()) if (f.zone === z.id && !f.dead && !f.gone && !who.includes(f.id) && Math.random() < .7) {
    const o = P.V.zones.filter(q => q !== z), q = o[Math.floor(Math.random() * o.length)];
    walk(P, f, q.x0 + Math.random() * (q.x1 - q.x0), q.y, q.id, false); }
  const p0 = who.length && plan.role[who[0]] ? plan.role[who[0]].pose : "", gap = /^(hug|kiss)$/.test(p0) ? 24 : plan.close ? 40 : 64;
  const k = who.length, span = Math.min(z.x1 - z.x0 + 40, k * gap), cx = (z.x0 + z.x1) / 2;
  who.forEach((n, i) => walk(P, P.figs.get(n), k === 1 ? cx : cx - span / 2 + (i + .5) * span / k, z.y, z.id));
  const vx = e.vict.map(n => P.figs.get(n)).filter(Boolean);
  for (const n of who) { const f = P.figs.get(n), tx = f.mv ? f.mv.x1 : f.x;
    const kx = e.by.map(n => P.figs.get(n)).filter(Boolean).map(q => q.mv ? q.mv.x1 : q.x)[0];
    const aim = e.by.includes(n) && vx.length ? (vx[0].mv ? vx[0].mv.x1 : vx[0].x) : e.vict.includes(n) && kx != null ? kx : cx; if (Math.abs(aim - tx) > 2) f.faceTo = aim > tx ? 1 : -1; }
  return z;
}
function frameOn(P, names, up = 0){
  const fs = names.map(n => P.figs.get(n)).filter(Boolean); if (!fs.length) return;
  const xs = fs.map(f => f.mv ? f.mv.x1 : f.x), ys = fs.map(f => f.mv ? f.mv.y1 : f.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const asp = layout().asp, vh = clamp(Math.max(250, (x1 - x0 + 300) / asp, y1 - y0 + 200 + up), 250, 400);
  P.camT = {x:(x0 + x1) / 2, y:(y0 + y1) / 2 - 42 - up / 2, z:400 / vh};
  if (Math.abs(P.camT.x - P.cam.x) > .7 * (400 / P.cam.z) * asp || Math.abs(P.camT.y - P.cam.y) > 120) { P.cam = {...P.camT}; P.flash = Math.max(P.flash, .12); }
}
function setLight(P){
  const ph = P.G.ph || {}, s = ph.sky || "day";
  const b = {day:[1, "day", .25], event:[.85, "day", .3], feast:[1, "day", .3], night:[.42, "night", .95], dusk:[.66, "dusk", .6], finale:[.6, "dusk", .75], dawn:[1, "day", .2]}[s] || [1, "day", .25];
  P.ambT = b[0]; Object.assign(P.light, {sky:b[1], lamp:b[2], ev:ph.tag === "The Feast" ? -1 : P.G.powerLabels().indexOf(ph.card), feast:ph.tag === "The Feast", alert:!!ph.alert});
}
function nextBeat(P){
  const G = P.G, b = G.next();
  P.nb = (P.nb || 0) + 1; const night = P.light.sky === "night";
  for (const f of P.figs.values()) { f.faceTo = 0; f.emote = ""; if (f.dead) continue; f.idle = idlePose(f, P.nb, night); f.emote = f.idle === "sleep" ? "zz" : ""; if (!f.mv) f.pose = f.idle; }
  P.inv = new Set();
  if (!b) return P.beat = {type:"idle", t:0};
  if (b.type === "card") {
    const ph = G.ph, L = {k:"card", label:ph.card || ph.label, intro:ph.intro ? G.introText(ph.intro) : "", n:0};
    P.log.push(L);
    for (const f of P.figs.values()) if (f.dead) f.gone = true;
    setLight(P); P.phaseT = P.t; scatter(P, ph.id || ph.label, false);
    const z = ph.zone === "corn" ? P.Z.corn : P.V.zones[Math.floor(hash(ph.label + G.day) * P.V.zones.length)];
    P.zone = z; P.camT = {x:(z.x0 + z.x1) / 2, y:210, z:1}; P.cam = {...P.camT}; P.flash = .25;
    return P.beat = {type:"card", t:0, L, dur:L.intro.length / 40 + 1.8};
  }
  if (b.type === "fallen") {
    const L = {k:"fallen", list:b.list.slice(), n:0}; P.log.push(L); setLight(P); P.flash = .2;
    P.camT = {x:P.V.w / 2, y:200, z:1}; P.cam = {...P.camT};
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
  const e = b.e, L = {k:"ev", e, clock:G.clock(), n:0, applied:false};
  P.log.push(L);
  e.who.forEach(n => P.inv.add(n));
  const plan = ACT.plan(e); P.zone = stage(P, e, plan);
  const move = Math.max(0, ...e.who.map(n => { const f = P.figs.get(n); return f && f.mv ? f.mv.dur : 0; }));
  frameOn(P, e.who);
  if (e.gift && G.sponsor) { const f = P.figs.get(G.sponsor); P.chute = {kind:"chute", x:f.mv ? f.mv.x1 + 30 : f.x + 30, y0:(f.mv ? f.mv.y1 : f.y) - 300, y1:(f.mv ? f.mv.y1 : f.y), y:-100, tone:.95, t0:P.t, dur:move + e.text.length / CPS}; }
  return P.beat = {type:"event", t:0, L, e, move, plan, hold:e.vict.length ? 1.8 : 1.4};
}
function applyBeat(P, b){
  const G = P.G, e = b.e, snap = Object.fromEntries(e.who.map(n => [n, {...G.T[n]}]));
  G.apply(e); b.L.applied = true; b.tApply = b.t; b.L.n = Infinity;
  const fk = b.plan ? b.plan.fall : "fall";
  for (const v of e.vict) { const f = P.figs.get(v); if (f) { f.dead = true; f.pose = "down"; f.mv = null; f.emote = ""; f.fall = {t0:P.t, dur:{collapse:1.5, kneel:1}[fk] || .6, kind:fk}; } }
  if (e.vict.length) P.flash = .32;
  if (e.gift) { P.chute = null; const f = P.figs.get(G.sponsor); if (f) f.pose = "cheer"; }
  for (const n of e.who) { const a = snap[n], z = G.T[n]; if (!z || !z.alive) continue; const o = [];
    if (z.kills > a.kills) o.push("+1 KILL"); if (z.weapon > a.weapon) o.push("+WEAPON"); if (z.kit > a.kit) o.push("+KIT"); if (z.food > a.food) o.push("+FOOD");
    if (z.hp < a.hp) o.push(`-${a.hp - z.hp} HP`); else if (z.hp > a.hp) o.push(`+${z.hp - a.hp} HP`);
    if (o.length) P.fx.push({n, text:o.join("  "), t0:P.t, bad:z.hp < a.hp && !(z.kills > a.kills)}); }
}
// Acting out the line (fr = how much of it is typed): killers square up then strike, victims cower then flinch, everyone else does their part.
function act(P, b, fr){
  const e = b.e, plan = b.plan; if (!plan) return;
  for (const n of e.who) { const f = P.figs.get(n), r = plan.role[n]; if (!f || f.mv || f.dead || !r) continue;
    f.emote = r.emote;
    if (e.by.includes(n)) f.pose = fr > .45 && !b.L.applied ? plan.fight || "punch" : "guard";
    else if (e.vict.includes(n) && e.by.length) f.pose = fr > .72 ? "flinch" : r.pose;
    else f.pose = r.pose; }
  if (e.gift && P.G.sponsor) { const f = P.figs.get(P.G.sponsor); if (f && !f.mv && !b.L.applied) f.pose = "wave"; }
}
// Off camera: most people stand about, some sit, scroll, snack or chat. At night, more of them sleep.
const IDLE = ["look", "sit", "phone", "eat", "talk", "think", "crouch"];
function idlePose(f, nb, night){
  const h = hash(f.id + "|" + nb);
  if (night && h < .45) return "sleep";
  return h < .5 ? "stand" : IDLE[Math.floor((h - .5) * 2 * IDLE.length)];
}
// A finished beat moves on by itself, or (auto off) waits for ENTER.
const endBeat = P => { if (opts.manual) P.beat.wait = true; else P.beat = null; };
function updatePlay(dt){
  const P = PLAY; if (!P) return;
  P.flash = Math.max(0, P.flash - dt * 1.4);
  if (P.paused) return;
  const gd = dt * P.speed; P.t += gd;
  for (const f of P.figs.values()) { stepFig(P, f); if (!f.mv && f.faceTo) f.dir = f.faceTo; }
  const k = 1 - Math.exp(-gd * 2.6); for (const q of ["x", "y", "z"]) P.cam[q] = lerp(P.cam[q], P.camT[q], k);
  P.light.amb = Math.round(lerp(P.light.amb, P.ambT, 1 - Math.exp(-gd * 2.2)) * 20) / 20; P.light.et = P.t - P.phaseT;
  if (P.chute) { const u = clamp((P.t - P.chute.t0) / Math.max(.5, P.chute.dur), 0, 1); P.chute.y = lerp(P.chute.y0, P.chute.y1, ease(u)); }
  if (!P.beat) nextBeat(P);
  const b = P.beat; b.t += gd;
  if (b.type === "boot") { b.L.n = b.t * 60; if (b.t > 2.2) P.beat = null; }
  else if (b.type === "card") { b.L.n = b.t * 40; P.camT.z = 1 + Math.min(.22, b.t * .05); if (b.t >= b.dur) endBeat(P); }
  else if (b.type === "fallen") { const i = Math.floor(b.t / 1.8); if (i !== b.k && i < b.L.list.length) { b.k = i; P.flash = .35; } b.L.n = Math.min(b.L.list.length, i + 1);
    P.camT.x = P.V.w / 2 + Math.sin(P.t * .12) * P.V.w * .3; if (b.t >= b.dur) endBeat(P); }
  else if (b.type === "event") {
    const tt = b.t - b.move;
    if (tt >= 0) {
      if (!b.L.applied) { b.L.n = tt * CPS; const fr = b.L.n / b.e.text.length;
        act(P, b, fr);
        if (b.L.n >= b.e.text.length) applyBeat(P, b); }
      else { act(P, b, 1); if (b.t - b.tApply >= b.hold) endBeat(P); }
    }
  }
  // bystanders shuffle about now and then
  if (P.t - P.wander > 2.2 && b.type !== "winner") { P.wander = P.t;
    const idle = [...P.figs.values()].filter(f => !f.dead && !f.gone && !f.mv && !P.inv.has(f.id));
    const f = idle[Math.floor(Math.random() * idle.length)];
    if (f) { const z = Math.random() < .25 ? P.V.zones[Math.floor(Math.random() * P.V.zones.length)] : zoneOf(P, f.zone) || P.Z.corn; walk(P, f, z.x0 + Math.random() * (z.x1 - z.x0), z.y, z.id, false); } }
  P.fx = P.fx.filter(q => P.t - q.t0 < 2.4);
}
function skip(){
  const P = PLAY, b = P.beat; if (!b || P.done) return;
  if (b.type === "event" && !b.L.applied) applyBeat(P, b);
  if (b.type === "event" || b.type === "card") {
    for (const e of P.G.fastForward()) { P.log.push({k:"ev", e, clock:P.G.clock(), n:Infinity, applied:true});
      for (const v of e.vict) { const f = P.figs.get(v); if (f) { f.dead = true; f.pose = "down"; f.mv = null; } } }
  }
  P.beat = null; P.chute = null; note("skipped ahead");
}
// ENTER: finish the line being typed, or move on once it's done (the only way forward with auto off).
function proceed(){
  const P = PLAY, b = P && P.beat; if (!b || P.done) return;
  P.paused = false;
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
function keybar(g, r, items, c = 3){
  for (const it of items) { if (it === "|") { c += 2; continue; }
    const [k, label, fn, on = true] = it, c0 = c, hv = on && over(c, r, k.length + label.length + 4);
    c += g.txt(c, r, ` ${k} `, "bg", on ? (hv ? "f5" : "f3") : "f1"); c += g.txt(c, r, ` ${label} `, on ? (hv ? "f5" : "f3") : "f2") + 1;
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
      if (cur && L.applied && L.e.vict.length) rows.push({k:"out", L});
      rows.push({k:"gap"}); }
    else if (L.k === "fallen") { rows.push({k:"sep", text:"The Fallen"});
      if (!L.list.length) rows.push({k:"sys", text:"No cannons today. Everyone made it through."}); else L.list.slice(0, L.n).forEach(n => rows.push({k:"fallen", n}));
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
    else if (R.k === "out") { const v = R.L.e.vict; g.txt(c + 8, y, ` ${v.join(" AND ").toUpperCase()} ${v.length > 1 ? "ARE" : "IS"} OUT  ·  ${G.alive().length} REMAIN `.slice(0, w - 8), "bg", "f5"); }
    else if (R.k === "fallen") { const T = G.T[R.n]; g.icon(c + 8, y, "skull", "f5"); g.txt(c + 11, y, R.n, "f5"); const wide = w >= 70; g.txt(c + 27, y, wide ? `District ${T.d}` : `D${T.d}`, "f3"); g.txt(c + (wide ? 40 : 32), y, G.fateText(R.n).slice(0, w - (wide ? 42 : 33)), "f3"); }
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
  for (const f of P.figs.values()) { if (f.gone) continue;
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
    if (y1 > y0) { g.ctx.fillStyle = it.inv ? C.f5 : C.f2; g.ctx.fillRect(x, y0, Math.max(1, g.cw * .14), y1 - y0); }
    if (it.f.dead) { g.rect(it.col, it.row, it.label.length + 2, 1, "bg"); g.txt(it.col, it.row, it.label, "f3"); g.icon(it.col + it.label.length, it.row, "skull", "f4"); }
    else if (it.inv) g.txt(it.col, it.row, it.label, "bg", "f5");
    else { g.rect(it.col, it.row, it.label.length, 1, "bg"); g.txt(it.col, it.row, it.label, it.f.id === P.G.sponsor ? "f5" : "f3"); }
    if (it.em) { const c = it.col + it.label.length + 1; g.rect(c, it.row, it.em.w, 1, "bg");
      if (it.em.icon) g.icon(c, it.row, it.em.icon, Math.floor(P.t * 3) % 2 ? "f6" : "f4");
      else g.txt(c, it.row, it.em.f[Math.floor(P.t * it.em.hz) % it.em.f.length], "f6", "bg"); }
  }
  return placed;
}
function lock(f, R){
  const P = PLAY, b = P.beat; if (!b || (b.type !== "event" && b.type !== "winner")) return;
  const since = b.type === "event" ? b.t - b.move : b.t; if (since < 0) return;
  const fs = [...P.inv].map(n => P.figs.get(n)).filter(q => q && !q.gone); if (!fs.length) return;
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
  for (const f of P.figs.values()) { if (f.dead || f.gone) continue; const inv = P.inv.has(f.id), s = inv ? g.cw * .7 : g.cw * .42;
    g.ctx.fillStyle = inv ? C.f6 : f.id === P.G.sponsor ? C.f5 : C.f3; g.ctx.fillRect(X(f.x) * g.cw - s / 2, y + g.ch / 2 - s / 2, s, s); }
}
function whyShort(n){ const f = PLAY.G.fate[n] || {}; return f.by && f.by.length ? "by " + f.by[0] : String(f.cause || "out").toLowerCase(); }
function rosterCell(g, c, r, w, n){
  const P = PLAY, T = P.G.T[n], wide = w >= 28, nw = Math.min(14, w - (wide ? 16 : 9)), name = n.length > nw ? n.slice(0, nw - 1) + "." : n;
  g.txt(c, r, String(T.d).padStart(2), "f2");
  if (!T.alive) { g.txt(c + 3, r, name, "f2"); g.ctx.fillStyle = C.f2; g.ctx.fillRect((c + 3) * g.cw, Math.round(r * g.ch + g.ch * .55), name.length * g.cw, Math.max(1, g.cw * .12));
    const sx = c + 4 + name.length; g.icon(sx, r, "skull", "f2"); g.txt(sx + 2, r, whyShort(n).slice(0, Math.max(0, c + w - sx - 2)), "f2"); return; }
  g.txt(c + 3, r, name, P.inv.has(n) ? "f6" : n === P.G.sponsor ? "f5" : "f4");
  const bl = wide ? 6 : 3; g.bar(c + 4 + nw, r, bl, T.hp / 100, T.hp < 35 ? "f5" : "f3", "f1");
  let x = c + 5 + nw + bl;
  if (wide && T.weapon) { g.icon(x, r, "blade", "f3"); x += 2; }
  if (T.kills) { g.icon(x, r, "star", "f4"); g.txt(x + 2, r, String(T.kills), "f4"); }
}
function drawPlay(g, f, t){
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
  transcript(g, 0, 9, LY.left, 33, t);
  // the camera, with its maximize button on the title bar
  const cam = LY.cam, area = LY.area, zi = Math.max(0, P.V.zones.indexOf(P.zone));
  g.box(cam.c, cam.r, cam.w, cam.h, "f2", `CAM ${String(zi + 1).padStart(2, "0")}  ${P.zone ? P.zone.name : ""}`, "f4");
  const ml = LY.big ? "Restore" : "Maximize", mx = cam.c + cam.w - ml.length - 9;
  g.rect(mx - 1, cam.r, ml.length + 7, 1, "bg"); keybar(g, cam.r, [["M", ml, toggleBig]], mx);
  for (const q of P.figs.values()) { const T = G.T[q.id]; q.armed = T.weapon > 0; q.tone = q.dead ? .38 : P.inv.has(q.id) ? 1 : q.id === G.sponsor ? .8 : .58; }
  const figs = [...P.figs.values()].filter(q => !q.gone); if (P.chute) figs.push(P.chute);
  const R = P.V.render(f, LY.fine, P.cam, P.t, P.light, figs);
  const cx = g.ctx; cx.save(); cx.beginPath(); cx.rect(area.c * g.cw, area.r * g.ch, area.w * g.cw, area.h * g.ch); cx.clip();
  lock(f, R);
  cx.restore();
  // stat pop-ups (+1 KILL, -6 HP) rise from the head; one that would land on a name tag or another pop-up moves up a row
  const taken = tags(g, R, area).map(p => ({row:p.row, col:p.col, w:p.w}));
  for (const q of P.fx) { const fg = P.figs.get(q.n); if (!fg || fg.gone) continue; const hd = R.at(fg.hx ?? fg.x, (fg.hy ?? fg.y - 82) - 10), rr = hd.r / 2 - 2 - (P.t - q.t0) * .7;
    const w = q.text.length, col = Math.round(clamp(hd.c / 2 - w / 2, area.c, area.c + area.w - w)); let row = Math.floor(rr);
    while (row >= area.r && taken.some(p => p.row === row && col < p.col + p.w + 1 && p.col < col + w + 1)) row--;
    if (row < area.r || row > area.r + area.h - 1) continue; taken.push({row, col, w}); g.txt(col, row, q.text, q.bad ? "f5" : "f6", "bg"); }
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
  keybar(g, 43, [[ "SPC", P.paused ? "Play" : "Pause", () => { P.paused = !P.paused; }], ["1 2 4", "Speed", () => { P.speed = P.speed === 1 ? 2 : P.speed === 2 ? 4 : 1; }], ["N", "Skip", skip, !P.done], ["A", opts.manual ? "Auto off" : "Auto on", toggleAuto], "|",
    ["K", "Kit", () => gift("kit"), canGift], ["W", "Weapon", () => gift("weapon"), canGift], ["F", "Food", () => gift("food"), canGift], "|",
    ["7", lab[0].slice(0, 16), () => power("0"), G.canPower("0")], ["8", lab[1].slice(0, 16), () => power("1"), G.canPower("1")], ["9", "Feast", () => power("feast"), G.canPower("feast")], "|",
    ["ESC", "Home", () => { if (P.done || P.leaveAt > now()) leaveGame(); else { P.leaveAt = now() + 2.5; note("press ESC again to leave"); } }]]);
}

/* ---------- home screen ---------- */
const HX = [71, 75, 91, 95, 107, 119, 132];   // D NAME SEX STR WIT LUCK DEL
function homeFigs(V, t){
  return V.zones.map((z, i) => { const w = (z.x1 - z.x0) * .35, ph = t * .25 + i * 1.7, c = cast[i % cast.length];
    return {id:"h" + i, x:(z.x0 + z.x1) / 2 + Math.sin(ph) * w, y:z.y, pose:"walk", ph:Math.sin(ph) * w * .09 * 3, dir:Math.cos(ph) >= 0 ? 1 : -1, hair:c && c.g === "f" ? "long" : "short", tone:.66}; });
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
  V.render(f, {c:7, r:37, w:120, h:24}, {x:V.w / 2 + Math.sin(t * .07) * Math.max(0, V.w - vw) / 2, y:240, z:1.25}, t, {amb:1, sky:"day", lamp:.4, ev:-1, et:0}, homeFigs(V, t));
  g.wrap(S.blurb, 60).slice(0, 2).forEach((l, i) => g.txt(3, 33 + i, l, "f4"));
  // tributes
  g.vl(68, 5, rows - 11, "f1");
  g.txt(71, 5, "TRIBUTES", fc ? "f5" : "f3"); g.txt(80, 5, String(cast.length), "f4");
  if (cast.length > VIS) g.txt(118, 5, `${HS.scroll + 1}-${Math.min(cast.length, HS.scroll + VIS)} of ${cast.length}  (wheel)`, "f2");
  ["D", "NAME", "SEX", "STR", "WIT", "LUCK"].forEach((h, i) => g.txt(HX[i], 6, h, fc && HS.col === i ? "f5" : "f2"));
  for (let vi = 0; vi < Math.min(VIS, cast.length - HS.scroll); vi++) {
    const i = HS.scroll + vi, c = cast[i], r = 7 + vi, sel = i === HS.row, editing = i === HS.editing, hv = over(70, r, 70);
    hit(70, r, 70, 1, () => pick(i, HS.col));
    if (sel) g.rect(70, r, 70, 1, "f1"); else if (hv) g.rect(70, r, 70, 1, "f0");
    if (sel && fc && !editing) { const w = [4, 16, 3, 12, 12, 12][HS.col]; g.rect(HX[HS.col] - 1, r, w, 1, "f2");
      if (HS.adj) { g.txt(HX[HS.col] - 1, r, "<", "f6"); g.txt(HX[HS.col] + w - 2, r, ">", "f6"); } }
    g.txt(HX[0], r, String(c.d).padStart(2), over(HX[0], r, 2) ? "f6" : "f3"); hit(HX[0], r, 2, 1, () => { pick(i, 0); adjust(i, 0, 1); });
    g.txt(HX[1], r, c.name, editing || sel ? "f6" : "f4"); hit(HX[1], r, 15, 1, () => startEdit(i));
    if (editing) { const k = clamp(ed.selectionStart || 0, 0, 14); if (((t * 2.2) | 0) % 2 === 0) g.rect(HX[1] + k, r, 1, 1, "f5"); }
    g.txt(HX[2], r, c.g === "f" ? "F" : "M", over(HX[2] - 1, r, 3) ? "f6" : "f4"); hit(HX[2] - 1, r, 3, 1, () => { pick(i, 2); adjust(i, 2, 1); });
    [c.str, c.wit, c.luck].forEach((v, k) => { g.bar(HX[3 + k], r, 10, v / 10, v >= 7 ? "f5" : v <= 3 ? "f2" : "f3", sel ? "f0" : "f1");
      for (let s = 0; s < 10; s++) hit(HX[3 + k] + s, r, 1, 1, () => { pick(i, 3 + k); setStat(i, STAT[k], s + 1); }); });
    if (sel || hv) { g.txt(HX[6], r, "DEL", over(HX[6], r, 3) ? "f5" : "f2"); hit(HX[6], r, 3, 1, () => removeTribute(i)); }
  }
  let bx = 71;
  bx += btn(g, bx, 32, "[N] NEW TRIBUTE", addTribute, cast.length < MAXCAST);
  bx += btn(g, bx, 32, "[DEL] REMOVE", () => removeTribute(HS.row), cast.length > 2);
  btn(g, bx, 32, "[T] SHUFFLE TEAMS", shuffleTeams);
  bx = 71 + btn(g, 71, 33, "[S] SHUFFLE STATS", shuffleStats);
  btn(g, bx, 33, HS.confirm > now() ? "[R] SURE? PRESS AGAIN" : "[R] RESET STATS", resetStats);
  bx = 115 + btn(g, 115, 33, "[E] EXPORT", exportCast); btn(g, bx, 33, "[I] IMPORT", importCast);
  g.txt(71, 34, "STR wins fights · WIT dodges accidents · LUCK finds gear", "f3"); g.txt(128, 34, "· ENTER edits", "f2");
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
  g.rect(px, fr, pw, 3, hp ? "f6" : ((t * 1.4) | 0) % 2 ? "f4" : "f5");
  g.banner(cols - pw, fr + .5, "PLAY", "bg", null, .5); g.icon(cols - 9, fr + 1, "right", "bg"); hit(px, fr, pw, 3, startGame);
  const go = fc ? "P  start the games" : "ENTER  start the games"; g.txt(px - 2 - go.length, fr + 2, go, "f2");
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
      if (HS.focus === "arena") { if (d > 0) HS.focus = "cast"; } else if (HS.col === 0 && d < 0) HS.focus = "arena"; else HS.col = clamp(HS.col + d, 0, 5); return; }
    if (k === "Enter") { e.preventDefault(); if (HS.focus !== "cast") startGame(); else if (HS.col === 1) startEdit(HS.row);
      else { HS.adj = true; echo(`edit ${cast[HS.row].name}.${["district", "name", "pronouns", ...STAT][HS.col]} · arrows change it · ENTER when done`); } return; }
    if (k === "Delete" || (k === "Backspace" && HS.focus === "cast")) return removeTribute(HS.row);
    if (lk === "n") { e.preventDefault(); addTribute(); } else if (lk === "s") shuffleStats(); else if (lk === "t") shuffleTeams(); else if (lk === "r") resetStats(); else if (lk === "a") toggleAuto(); else if (lk === "e") exportCast(); else if (lk === "i") importCast(); else if (lk === "p") startGame();
    return;
  }
  const P = PLAY; if (!P) return;
  if (lk === "m") return toggleBig();
  if (P.done) { if (k === "Enter" || k === "Escape") leaveGame(); else if (lk === "r") rematch(); return; }
  if (k === " ") { e.preventDefault(); P.paused = !P.paused; }
  else if (k === "1" || k === "2" || k === "4") P.speed = +k;
  else if (lk === "n") skip();
  else if (lk === "k" || lk === "w" || lk === "f") gift({k:"kit", w:"weapon", f:"food"}[lk]);
  else if (k === "7" || k === "8") power(String(+k - 7));
  else if (k === "9") power("feast");
  else if (k === "Enter" || k === "ArrowRight") { e.preventDefault(); proceed(); }
  else if (lk === "a") toggleAuto();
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
if (qs.has("auto")) { PLAY = newGame(arenaObj(), cast.map(c => ({...c})), false); screen = "play"; }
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
