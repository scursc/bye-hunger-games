// Bye Hunger Games: the simulation. No DOM in here.
// SIM.create(arena, cast, {sponsor, story}) returns one Games object G.
// Cast entry: {name, g:"m"|"f", d:district, str, wit, luck}  (stats 1-10, 5 = average)
window.SIM = (() => {
const PR = {
  m: {he:"he", him:"him", his:"his", himself:"himself", He:"He", His:"His"},
  f: {he:"she", him:"her", his:"her", himself:"herself", He:"She", His:"Her"}
};
// Short button labels for each arena's two Gamemaker events.
const POWER = {tiny:["Robot vacuum","Biscuit the cat"],lava:["Raise the lava","Mom comes home"],dino:["Erupt volcano","Release T. rex"],chat:["Add someone's mom","Where-to-eat war"],haunted:["Wake portraits","Cut the power"],pirates:["Kraken attack","Summon storm"],finals:["Scooter uprising","Kill the Wi-Fi"],thanksgiving:["More relatives","Baby photos"],warehouse:["Rogue forklift","Closing in 10"],dmv:["System down","Shuffle numbers"]};
// Item, wound and heal lines that sit under the arena's own text.
const STAT = [
  {t:"[A] finds something pointy and decides it's a weapon now.", need:"A", give:["A","weapon"]},
  {t:"[A] fashions a weapon out of whatever is lying around.", need:"A", give:["A","weapon"]},
  {t:"[A] digs a first-aid kit out of a bag nobody claimed.", need:"A", give:["A","kit"]},
  {t:"[A] finds a stash of snacks and hides it in [A:his] hoodie.", need:"A", give:["A","food"]},
  {t:"[A] and [B] scuffle over a water bottle. [B] limps away with it, barely.", need:"AB", hurt:["B",30], give:["B","food"]},
  {t:"[A] sprains an ankle and keeps going anyway.", need:"A", hurt:["A",22]},
  {t:"[A] gets a nasty cut climbing over something [A:he] shouldn't have.", need:"A", hurt:["A",18]},
  {t:"[A] steals [B]'s weapon while [B] isn't looking.", need:"AB", steal:["A","B","weapon"]},
  {t:"[A] swipes [B]'s snacks. [B] notices later and is devastated.", need:"AB", steal:["A","B","food"]},
  {t:"[A] rests for an hour and feels almost human again.", need:"A", heal:["A",15]}
];
const smart = t => String(t).replace(/(^|[\s(\[“-])'/g, "$1‘").replace(/'/g, "’");
const W1 = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const W10 = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
const words = n => n < 20 ? W1[n] : W10[Math.floor(n/10)] + (n%10 ? "-" + W1[n%10] : "");
const cap = s => s[0].toUpperCase() + s.slice(1);
// The arena text was written for 24 tributes. Rewrite the counts for the real cast size.
// One pass: chained replaces would rewrite a fresh "twenty-three" (n = 23) a second time.
const recount = (t, n) => t.replace(/\b([Tt])wenty-(four|three)\b/g, (m, T, w) => { const s = words(w === "four" ? n : n - 1); return T === "T" ? cap(s) : s; });
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function rng(seed){ let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const cache = new Map();
function compile(s){
  let c = cache.get(s); if (c) return c;
  const i = s.indexOf("|"), text = i < 0 ? s : s.slice(0, i), spec = i < 0 ? "" : s.slice(i + 1);
  const slots = [...new Set((text.match(/\[[A-D]/g) || []).map(m => m[1]))].sort();
  let vict = [], kill = [], cause = null;
  const m = spec && spec.match(/^([A-D]+)(?:<([A-D]+))?(?:=(.+))?$/);
  if (m) { vict = m[1].split(""); kill = m[2] ? m[2].split("") : []; cause = m[3] || null; }
  c = {s, text, slots, vict, kill, cause, other: slots.filter(k => !vict.includes(k) && !kill.includes(k))};
  cache.set(s, c); return c;
}

function create(S, cast, opt = {}){
  const GEN = window.GENERIC || {bb:[], any:[], night:[]};
  const R = rng(opt.seed || (opt.story ? 7 : 1 + Math.floor(Math.random() * 2147483646)));
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pk = a => a[Math.floor(R() * a.length)];
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wpick = (arr, w) => { const ws = arr.map(w); let r = R() * ws.reduce((s, x) => s + x, 0); for (let i = 0; i < arr.length; i++) if ((r -= ws[i]) <= 0) return arr[i]; return arr[arr.length - 1]; };
  const N = cast.length, NAMES = cast.map(c => c.name), T = {};
  for (const c of cast) T[c.name] = {name:c.name, g:c.g === "f" ? "f" : "m", d:c.d, str:c.str||5, wit:c.wit||5, luck:c.luck||5, hp:100, weapon:0, kit:0, food:0, kills:0, alive:true, place:0};
  const RX = new RegExp("\\b(" + NAMES.slice().sort((a, b) => b.length - a.length).map(reEsc).join("|") + ")\\b", "g");
  const fill = (t, map) => smart(recount(t.replace(/\[([A-D])(?::(\w+))?\]/g, (m, k, f) => { const n = map[k]; return f ? (PR[T[n].g][f] || m) : n; }).replace(/\{corn\}/g, S.corn || "the Cornucopia"), N));
  const G = {S, T, NAMES, N, RX, sponsor: opt.sponsor && T[opt.sponsor] ? opt.sponsor : null, used:new Set(), fate:{}, day:0, ph:null, inject:[],
    pendingPower:null, powersUsed:new Set(), feastDone:false, nextArena:ri(2,3), story: opt.story && S.story ? S.story.slice() : null, storyIdx:0, place:N, since:[], winner:null, over:false};
  G.credits = G.sponsor ? 3 : 0;
  const alive = () => NAMES.filter(n => T[n].alive);

  /* ---- how stats tip the odds (5 is neutral) ---- */
  const lim = x => Math.max(.25, x);
  const vW = n => { const t = T[n]; return (t.hp < 25 ? 4 : t.hp < 50 ? 2 : 1) * (t.weapon ? .45 : 1) * (n === G.sponsor && t.kit ? .7 : 1) * lim(1.55 - .11 * t.str) * lim(1.45 - .09 * t.luck); };
  const envW = n => { const t = T[n]; return (t.hp < 25 ? 3 : t.hp < 50 ? 1.6 : 1) * lim(1.6 - .12 * t.wit) * lim(1.45 - .09 * t.luck); };
  const kW = n => { const t = T[n]; return (t.weapon ? 3 : 1) * (t.hp > 60 ? 1.5 : t.hp < 30 ? .5 : 1) * (1 + .3 * t.kills) * (.35 + .13 * t.str) * (.8 + .04 * t.wit); };
  const findW = n => (T[n].wit + T[n].luck) / 10;
  const hurtW = n => lim(1.6 - .12 * T[n].luck);

  function makePhase(o){ const free = new Set(alive()); return Object.assign({kind:"events", free, startFree:free.size, forced:[], deaths:0, killRate:.6, reuse:false}, o); }
  function nextPhase(){
    const p = G.ph, n = alive().length;
    if (G.story) return nextStoryPhase();
    if (n <= 1) return {kind:"winner", label:"Victor", sky:"dawn", clock:[1860,1860]};
    if (!p) return makePhase({id:"bloodbath", label:"The Bloodbath", card:"Bloodbath", sky:"day", intro:S.open, lists:[[S.bb,3],[GEN.bb,1.2]], deaths:Math.min(n - 1, ri(Math.round(n * .2), Math.round(n * .33))), killRate:.8, clock:[480,570], zone:"corn"});
    if (p.kind === "events" && p.dayType) return {kind:"fallen", label:"The Fallen", sky:"dusk", list:G.since.splice(0), clock:[1170,1170]};
    if (p.kind === "fallen") return nightPhase();
    return dayPhase();
  }
  function powerPhase(base){
    const P = G.pendingPower, n = alive().length; G.pendingPower = null;
    const night = base.sky === "night";
    if (P.kind === "feast") { G.feastDone = true; return Object.assign(base, {tag:"The Feast", card:"The Feast", intro:S.feast.intro, sky:night ? "night" : "feast", lists:[[S.feast.ev,6],[S.any,1],[GEN.any,.4]], deaths:Math.min(ri(2,4), n - 2), killRate:.6, alert:false, zone:"corn"}); }
    const a = S.arenas[P.i];
    return Object.assign(base, {tag:"Gamemaker override", card:POWER[S.id][P.i], intro:a.intro, sky:night ? "night" : "event", lists:[[a.ev,6],[S.any,1],[GEN.any,.4]], deaths:Math.min(ri(2,4), n - 2), killRate:.35, alert:true});
  }
  function dayPhase(){
    G.day++; const n = alive().length, day = G.day;
    const o = {id:"day-" + day, label:"Day " + day, card:"Day " + day, sky:"day", lists:[[S.day,1],[S.any,3],[GEN.any,1.3]], killRate:.6, clock:[540,1080], dayType:true};
    if (n <= 3) return makePhase(Object.assign(o, {tag:"The Finale", card:"The Finale", intro:S.finale, sky:"finale", deaths:n - 1, killRate:.9, reuse:true, alert:true}));
    if (G.pendingPower) return makePhase(powerPhase(o));
    if (!G.feastDone && S.feast && day >= 3 && (n <= N * .46 || day >= 5)) { G.feastDone = true; return makePhase(Object.assign(o, {tag:"The Feast", card:"The Feast", intro:S.feast.intro, sky:"feast", lists:[[S.feast.ev,6],[S.any,1],[GEN.any,.4]], deaths:Math.min(ri(2,4), n - 2), killRate:.6, zone:"corn"})); }
    const free = [0, 1].filter(i => !G.powersUsed.has(i));
    if (free.length && day >= G.nextArena) { const i = free[0]; G.powersUsed.add(i); G.nextArena = day + ri(2,3); const a = S.arenas[i];
      return makePhase(Object.assign(o, {tag:"Arena event", card:POWER[S.id][i], intro:a.intro, sky:"event", lists:[[a.ev,6],[S.any,1],[GEN.any,.4]], deaths:Math.min(ri(2,4), n - 2), killRate:.35, alert:true})); }
    o.deaths = Math.max(1, Math.min(4, n - 2, Math.round(n * (.1 + R() * .13))));
    if (day >= 12) o.deaths = Math.max(1, n - 2);
    return makePhase(o);
  }
  function nightPhase(){
    const m = alive().length, day = G.day || 1;
    const o = {id:"night-" + day, label:"Night " + day, card:"Night " + day, sky:"night", lists:[[S.night,2],[S.any,1.5],[GEN.night,1],[GEN.any,.6]], killRate:.55, deaths:m <= 3 ? 0 : Math.min(m - 2, 3, Math.round(m * R() * .15)), clock:[1200,1740]};
    const ph = G.pendingPower ? makePhase(powerPhase(o)) : makePhase(o);
    // hunger: food keeps you going, otherwise you wear down (wits soften it)
    const starving = [];
    for (const n of alive()) { const t = T[n];
      if (t.food > 0) { t.food--; t.hp = Math.min(100, t.hp + 10); }
      else { t.hp -= Math.round(ri(8,15) * lim(1.3 - .06 * t.wit)); if (t.hp <= 0) starving.push(n); } }
    for (const n of starving) { if (alive().length - ph.forced.length <= 1) { T[n].hp = 1; continue; }
      ph.forced.push({text:fill(pk(["[A] collapses from hunger and exhaustion.","[A] hasn't eaten in days. [A:He] lies down and doesn't get up.","[A] runs out of everything at once."]), {A:n}), who:[n], vict:[n], by:[], cause:"Hunger and exhaustion"}); }
    return ph;
  }
  function nextStoryPhase(){
    if (G.storyIdx >= G.story.length) return {kind:"winner", label:"Victor", sky:"dawn", clock:[1860,1860], text:S.storyText};
    const p = G.story[G.storyIdx++];
    if (p.fallen) return {kind:"fallen", label:"The Fallen", sky:"dusk", list:G.since.splice(0), clock:[1170,1170]};
    const dm = /^Day (\d+)/.exec(p.label); if (dm) G.day = +dm[1]; if (p.id === "bloodbath") G.day = 1;
    const evs = p.ev.map(([t, ...ds]) => ({text:smart(t), who:[...new Set(smart(t).match(RX) || [])], vict:ds.map(d => d[0]), by:ds.map(d => d[1]).filter(k => T[k]), cause:ds.length && !T[ds[0][1]] ? ds[0][1] : null, story:ds}));
    const night = /^Night/.test(p.label);
    return {kind:"events", id:p.id, label:p.label, card:p.title || p.label, tag:p.tag, intro:p.intro, sky:p.sky, free:new Set(evs.map((_, i) => i)), startFree:evs.length, forced:evs, clock:night ? [1200,1740] : p.id === "bloodbath" ? [480,570] : [540,1080], dayType:!night, zone:p.id === "bloodbath" ? "corn" : null};
  }
  function choose(lists, ok){
    for (const reuse of [false, true]) {
      const opts = [];
      for (const [arr, w] of lists) { if (!arr || !arr.length || !w) continue; const c = arr.map(compile).filter(t => ok(t) && (reuse || !G.used.has(t.s))); if (c.length) opts.push([c, w]); }
      if (!opts.length) continue;
      let r = R() * opts.reduce((s, o) => s + o[1], 0);
      for (const [c, w] of opts) if ((r -= w) <= 0) return pk(c);
      return pk(opts[opts.length - 1][0]);
    }
    return null;
  }
  function genEvent(ph){
    if (G.story) { if (!ph.forced.length) return null; ph.free.delete(ph.free.values().next().value); return ph.forced.shift(); }
    if (ph.forced.length) { const e = ph.forced.shift(); e.who.forEach(n => ph.free.delete(n)); return e; }
    const all = alive(), free = [...ph.free].filter(n => T[n].alive);
    if (!free.length || all.length <= 1) return null;
    let lethal = ph.deaths > 0 && (free.length <= ph.deaths || R() < Math.min(1, ph.deaths / Math.max(1, free.length * .45)));
    if (lethal) {
      const wantKill = R() < ph.killRate;
      const fits = t => { const vc = t.vict.length, kc = t.kill.length, bc = t.other.length; if (!vc || vc > Math.min(free.length, all.length - 1, ph.deaths)) return false;
        return (ph.reuse ? all.length : free.length) >= vc + kc + bc && free.length >= vc + (ph.reuse ? 0 : kc + bc); };
      const t = choose(ph.lists, t => fits(t) && (wantKill ? t.kill.length > 0 : t.kill.length === 0)) || choose(ph.lists, fits) || choose([[GEN.any,1],[GEN.night,1]], fits);
      if (t) {
        const map = {}, taken = new Set(), killers = t.kill.length > 0;
        for (const k of t.vict) { const v = wpick(free.filter(n => !taken.has(n)), killers ? vW : envW); map[k] = v; taken.add(v); }
        const victs = t.vict.map(k => map[k]);
        const pool = () => { const f = free.filter(n => !taken.has(n)); return f.length ? f : all.filter(n => !taken.has(n)); };
        // same-district tributes are loyal: they rarely end up killing each other
        for (const k of t.kill) { const v = wpick(pool(), n => kW(n) * (victs.some(x => T[x].d === T[n].d) ? .25 : 1)); map[k] = v; taken.add(v); }
        for (const k of t.other) { const v = pk(pool()); map[k] = v; taken.add(v); }
        const who = t.slots.map(k => map[k]); who.forEach(n => ph.free.delete(n));
        ph.deaths -= t.vict.length; G.used.add(t.s);
        return {text:fill(t.text, map), who, vict:victs, by:t.kill.map(k => map[k]), cause:killers ? null : (t.cause || "Eliminated")};
      }
    }
    if (R() < .24) {
      const hurt = free.find(n => T[n].hp < 45 && T[n].kit);
      if (hurt && R() < .6) { ph.free.delete(hurt); return {text:fill(pk(["[A] uses [A:his] first-aid kit. Back on [A:his] feet.","[A] patches [A:himself] up with a medkit and some optimism."]), {A:hurt}), who:[hurt], vict:[], by:[], fx:{heal:[hurt,50], use:[hurt,"kit"]}}; }
      const s = pk(STAT.filter(s => s.need.length <= free.length));
      if (s) {
        const A = wpick(free, s.hurt && s.hurt[0] === "A" ? hurtW : findW);
        const B = s.need.length > 1 ? wpick(free.filter(n => n !== A), s.hurt && s.hurt[0] === "B" ? hurtW : () => 1) : null;
        const map = {A, B};
        if (!(s.steal && !T[map.B][s.steal[2]])) {
          const who = s.need.split("").map(k => map[k]); who.forEach(n => ph.free.delete(n));
          const hurtAmt = s.hurt && Math.round(s.hurt[1] * lim(1.2 - .04 * T[map[s.hurt[0]]].str));
          return {text:fill(s.t, map), who, vict:[], by:[], fx:{give:s.give && [map[s.give[0]], s.give[1]], hurt:s.hurt && [map[s.hurt[0]], hurtAmt], heal:s.heal && [map[s.heal[0]], s.heal[1]], steal:s.steal && [map[s.steal[0]], map[s.steal[1]], s.steal[2]]}};
        }
      }
    }
    const sizes = [1,1,1,1,1,1,1,2,2,2,2,2,3,3,4], n = free.length, k = Math.min(n, pk(sizes));
    const t = choose(ph.lists, t => !t.vict.length && t.slots.length === k) || choose(ph.lists, t => !t.vict.length && t.slots.length <= n) || choose([[GEN.any,1]], t => !t.vict.length && t.slots.length <= n) || compile("[A] keeps a low profile.");
    const fs = shuf(free.slice()), map = {}; t.slots.forEach((s, i) => map[s] = fs[i]);
    const who = t.slots.map(s => map[s]); who.forEach(n => ph.free.delete(n)); G.used.add(t.s);
    return {text:fill(t.text, map), who, vict:[], by:[]};
  }

  /* ---- public API ---- */
  G.alive = alive;
  G.powerLabels = () => POWER[S.id] || ["Event 1", "Event 2"];
  G.fateText = n => { const f = G.fate[n]; if (!f) return T[n].alive ? "Alive" : ""; return f.by && f.by.length ? "Killed by " + f.by.join(" and ") : smart(f.cause || "Eliminated"); };
  G.clock = () => { const p = G.ph; if (!p) return "D1 08:00"; const [a, b] = p.clock; const f = p.startFree ? 1 - p.free.size / p.startFree : 1; const m = Math.round(a + (b - a) * Math.min(1, f)); const d = Math.floor(m / 1440), mm = m % 1440; return `D${(G.day + d) || 1} ${String(Math.floor(mm / 60)).padStart(2, "0")}:${String(mm % 60).padStart(2, "0")}`; };
  G.introText = t => smart(recount(t || "", N));
  // Next beat to play: {type:"card"|"event"|"fallen"|"winner", e?}
  G.next = () => {
    if (G.over) return null;
    if (G.inject.length) return {type:"event", e:G.inject.shift()};
    if (G.ph && G.ph.kind === "events") { const e = genEvent(G.ph); if (e) return {type:"event", e}; }
    G.ph = nextPhase();
    if (G.ph.kind === "winner") { G.over = true; G.winner = alive()[0]; return {type:"winner"}; }
    if (G.ph.kind === "fallen") return {type:"fallen", list:G.ph.list};
    return {type:"card"};
  };
  // Consequences land when the line finishes typing.
  G.apply = e => {
    const fx = e.fx || {};
    if (fx.give) { const [n, it] = fx.give; T[n][it] += it === "food" ? 2 : 1; }
    if (fx.hurt) { const [n, d] = fx.hurt; T[n].hp = Math.max(5, T[n].hp - d); }
    if (fx.heal) { const [n, d] = fx.heal; T[n].hp = Math.min(100, T[n].hp + d); }
    if (fx.use) { const [n, it] = fx.use; T[n][it] = Math.max(0, T[n][it] - 1); }
    if (fx.steal) { const [a, b, it] = fx.steal; if (T[b][it]) { T[b][it]--; T[a][it]++; } }
    if (fx.gift) { const [n, it] = fx.gift; if (it === "kit") T[n].hp = Math.min(100, T[n].hp + 50); else if (it === "food") { T[n].food += 2; T[n].hp = Math.min(100, T[n].hp + 10); } else T[n].weapon++; }
    for (const v of e.vict) {
      const t = T[v]; if (!t || !t.alive) continue;
      t.alive = false; t.place = G.place--;
      const sv = G.story ? (e.story.find(d => d[0] === v) || [])[1] : null;
      const killers = G.story ? (T[sv] ? [sv] : []) : e.by;
      G.fate[v] = {by:killers, cause:killers.length ? null : (G.story ? sv : e.cause), when:G.ph ? G.ph.label : ""};
      G.since.push(v);
      for (const k of killers) { const kt = T[k]; kt.kills++; if (!G.story) { kt.hp = Math.max(5, kt.hp - ri(4,18)); if (t.weapon && !kt.weapon) { kt.weapon = 1; t.weapon = 0; } kt.food += t.food; t.food = 0; } }
    }
    if (!G.story && alive().length <= 1 && G.ph && G.ph.free) G.ph.free.clear();
  };
  G.gift = kind => {
    if (!G.sponsor || G.credits <= 0 || !T[G.sponsor].alive || G.over || G.story) return false;
    G.credits--;
    const what = {kit:"a first-aid kit", weapon:"a weapon, wrapped in tissue paper", food:"enough food for two days"}[kind];
    G.inject.push({text:`A silver parachute drifts down to ${G.sponsor}. Inside: ${what}.`, who:[G.sponsor], vict:[], by:[], gift:true, fx:{gift:[G.sponsor, kind]}});
    return true;
  };
  G.canPower = p => !G.over && !G.story && !G.pendingPower && alive().length > 3 && (p === "feast" ? !!S.feast && !G.feastDone : !G.powersUsed.has(+p));
  G.power = p => {
    if (!G.canPower(p)) return null;
    if (p === "feast") { G.pendingPower = {kind:"feast"}; G.feastDone = true; } else { G.pendingPower = {kind:"arena", i:+p}; G.powersUsed.add(+p); }
    if (G.ph && G.ph.kind === "events" && G.ph.id !== "bloodbath") { G.ph.free.clear(); G.ph.forced = []; }
    return p === "feast" ? "The Feast" : G.powerLabels()[+p];
  };
  // Run the rest of the current phase instantly. Returns the events that happened.
  G.fastForward = () => {
    const out = []; let guard = 0;
    while (G.ph && G.ph.kind === "events" && guard++ < 120) { const e = G.inject.shift() || genEvent(G.ph); if (!e) break; G.apply(e); out.push(e); }
    return out;
  };
  return G;
}
return {create, POWER, smart};
})();
