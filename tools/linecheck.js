// linecheck.js [arena ...] [--brief] : does every line only name what the screen shows? (README "Writing events": the narrator
// describes the scene.) Reads every line a game can show: each arena's pools, intros, feast and Gamemaker events, and the shared
// pools (GENERIC + the string pools in sim.js, checked once as "shared"). Reports:
//   UNKNOWN  a thing the line names that tools/things.js doesn't list as painted in this arena, as carried, or as not-a-thing.
//            Either the painting is missing it (paint it, check it reads with zoneshots.py, then list it) or the line is wrong (reword).
//   UNHELD   a carried thing (things.js `held`) named by a line whose direction hands nobody an item or set piece.
//   WHEN     a thing that only exists during a Gamemaker event (things.js zone list has "ev0"/"ev1") named by a line outside that event.
//   WHERE    a painted thing named by a line staged only at zones it can't be seen from.
//   SHOWN    a creature/thing that has to be seen acting (things.js "haz:kind:when") without its haz in the direction.
//   UNSEEN   "Something grabs...": an actor nobody can see. Show who or what does it, or cut it.
//   SPLIT    a tug, or a line about one shared object (the same X, opposite ends, a rope...) staged with 2+ people holding it: everyone
//            gets their own copy, so it reads as pieces. Stage one holder, or a set piece.
// Shared lines name no places, so a shared line may only name carried and not-a-thing words. Exit code 1 if anything is reported.
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, ".."), T = require("./things.js");
const ctx = {window:{}}; ctx.window.window = ctx.window; vm.createContext(ctx.window);
const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx.window, {filename:f});
for (const f of fs.readdirSync(path.join(root, "src/s")).filter(f => f.endsWith(".js") && f !== "ascii.js")) run("src/s/" + f);
run("src/stage.js"); for (const f of fs.readdirSync(path.join(root, "src/d"))) run("src/d/" + f);
const W = ctx.window, G = W.GENERIC, sim = fs.readFileSync(path.join(root, "src/sim.js"), "utf8");
const flat = o => Array.isArray(o) ? o.flatMap(flat) : typeof o === "object" && o ? Object.values(o).flatMap(flat) : typeof o === "string" ? [o] : [];
const tpl = s => s.split("|")[0];
// sim.js holds more shared pools (STAT, HUNGRY, KITUSE...): every one-line string literal there with a slot in it
const simLines = [...sim.matchAll(/"((?:[^"\\\n]|\\.)*\[[A-D]\](?:[^"\\\n]|\\.)*)"/g)].map(m => { try { return JSON.parse('"' + m[1] + '"'); } catch (e) { return ""; } }).filter(Boolean);
const shared = [...new Set([...flat(G), ...simLines].map(tpl))];
// [line, pool]: pool "ev0"/"ev1" = that Gamemaker event's lines (its intro too), "base" = everything else
const arenaLines = S => { const seen = new Set(), out = [], add = (pool, list) => { for (const s of list) if (typeof s === "string" && !seen.has(tpl(s))) { seen.add(tpl(s)); out.push([tpl(s), pool]); } };
  add("base", [S.intro, S.open, S.corn, S.blurb, ...flat(S.features), ...S.bb, ...S.any, ...S.night, S.feast.intro, ...S.feast.ev, ...flat(S.finale)]);
  S.arenas.forEach((a, i) => add("ev" + i, [a.intro, ...a.ev])); return out; };

// noun phrases: the words after a determiner, up to a preposition/conjunction/punctuation, with verbs trimmed off the end.
// Verbs are learned from the lines themselves: whatever word follows a slot ("[A] grabs", "[A] and [B] dive").
const DET = new Set("the a an his her their its my your our some every each another any two three four five six seven eight ten twelve this that these those no".split(" "));
const STOP = new Set(("in on at to from with over under into onto by for of off up down out across through around behind between near above below about after before while " +
  "until than and or but so as like then when who whom which that if is are was were be been being has have had it they he she them him all just only still even very not " +
  "because back away again too more most less there here instead later ago once twice since against inside alone exactly properly almost already ever never together seem seems might isn't done avoid smokes rumbles erupts tolerates " +
  "whether within doesn't won't don't can't aren't hasn't wasn't becomes begin begins likes announce announces meant dies closes appears creaks reclines rises restocks provides allows considers attacks sweeps brews says goes get gets somehow exist consider handle join either neither whatsoever enough outside along strikes comes flicker flickers past stay stays upside built barefoot everywhere nine eighteen five-year beeps flick growls mid-sprint").split(" "));
const ADJ = new Set(("same little final full long short other whole only entire single last first second third next wrong right much few late early best worst own new old " +
  "big small tiny huge giant loud quiet hot cold warm empty heavy sharp loose natural brief comfy easiest worse warmer longer nearest closest real fake whole " +
  "good bad great perfect only main extra spare tall low high dark bright wet dry broken half exact bold gray grey kindest favorite quick different overdue tight fine lowest busy polite better higher coldest scariest tense highest smaller biggest softest bigger").split(" "));
const all = [...shared, ...W.SCN.flatMap(S => arenaLines(S).map(l => l[0]))];
const VERB = new Set(all.flatMap(s => [...s.matchAll(/\[[A-D]\](?:,? (?:and )?\[[A-D]\])* (\w+)/g)].map(m => m[1].toLowerCase())));
for (const v of [...VERB]) if (/s$/.test(v)) VERB.add(v.slice(0, -1));
function phrases(text){
  text = text.replace(/\s*\b(?:the size of|like) (?:it's |they're |it's their |their )?(?:a|an|their|three|two|four|birds|skis)\b[^.;,!?]*/gi, "");   // a simile names nothing in the scene
  const w = text.replace(/\[[A-D](:\w+)?\]('s)?/g, m => /'s$/.test(m) ? " the " : " X ").toLowerCase().split(/([^a-z'\-]+)/), out = [];
  for (let i = 0; i < w.length; i++) {
    if (!DET.has(w[i])) continue;
    const p = [];
    for (let j = i + 1; j < w.length; j++) { const t = w[j]; if (/^[^a-z]+$/.test(t)) { if (/^ +$/.test(t)) continue; break; } if (STOP.has(t) || DET.has(t) || t === "x") break; p.push(t.replace(/'s$/, "").replace(/^'|'$/g, "")); if (p.length >= 3) break; }
    while (p.length && (ADJ.has(p[p.length - 1]) || /ing$|ed$|ly$/.test(p[p.length - 1]) || (p.length > 1 && VERB.has(p[p.length - 1])))) p.pop();
    while (p.length && ADJ.has(p[0])) p.shift();
    if (p.length && !VERB.has(p[0]) || p.length > 1) out.push(p.join(" "));
  }
  return out.filter(Boolean);
}
const rx = s => new RegExp(`(^|\\s|-)(${s})(s|es)?$`);
const OK = rx(T.ok.source), HELD = rx(T.held.source);
const zonesOf = dir => [...dir.matchAll(/\bat (\w+)|\bto (\w+)/g)].map(m => m[1] || m[2]);
// does the direction put anything in someone's hands (or a set piece on the floor)?
const holds = dir => /\bset \w+@|\bsketch\b|\b[A-D](?:,[A-D])* (phone|eat|heal)\b|\b[A-D](?:,[A-D])* (?:run|walk|sneak) (?!to\b)[a-z]+ /.test(dir) || /\b[A-D](?:,[A-D])* (?!run\b|walk\b|carry\b|ride\b|climb\b|fly\b|chase\b|throw\b|kill\b|face\b|fall\b|into\b)\w+ (?!to\b|-|~)[a-z]+/.test(dir) || /\b(carry|throw) [a-z]+/.test(dir);

const args = process.argv.slice(2), brief = args.includes("--brief"), want = args.filter(a => !a.startsWith("--"));
const ids = want.length ? want : ["shared", ...W.SCN.map(s => s.id)];
let bad = 0;
for (const id of ids) {
  const S = id === "shared" ? null : W.SCN.find(s => s.id === id), A = Object.entries(T.arenas[id] || {}).map(([k, z]) => [rx(k), z]);
  const rep = {UNKNOWN:new Map(), UNHELD:[], WHEN:[], WHERE:[], SHOWN:[], UNSEEN:[], SPLIT:[]};
  for (const [line, pool] of S ? arenaLines(S) : shared.map(l => [l, "base"])) {
    const dir = (W.STAGE.get(line) || {}).src || "";
    for (const p of phrases(line)) {
      if (OK.test(p)) continue;
      const hit = A.find(([r]) => r.test(p));
      if (hit) { const ev = hit[1].find(z => /^ev\d$/.test(z)), zs = zonesOf(dir), at = hit[1].filter(z => !/^ev\d$/.test(z));
        if (ev && ev !== pool) rep.WHEN.push(`"${p}" only exists during ${ev}, line is in ${pool}  «${line}»`);
        // "haz:kind:when": a line naming it that matches when (a regex on the line, or "kill" = the line kills someone) must run haz kind,
        // so the thing is seen doing it (a raptor pouncing, the long neck dipping). Running the haz also brings it into any shot.
        const hz = hit[1].filter(z => z.startsWith("haz:")).map(z => z.split(":")), runs = k => new RegExp(`\\bhaz ${k}\\b`).test(dir);
        for (const [, k, w] of hz) if (dir && !runs(k) && (w === "kill" ? /\bkill\b/.test(dir) : new RegExp(w).test(line))) rep.SHOWN.push(`"${p}" needs haz ${k}  «${line}»  ${dir}`);
        if (hz.some(([, k]) => runs(k))) continue;
        if (at.length && zs.length && !at.includes(pool + ":all") && !zs.some(z => at.includes(z)) && !(HELD.test(p) && holds(dir))) rep.WHERE.push(`"${p}" seen from ${at.join("/")}, staged at ${zs.join(">")}  «${line}»`); continue; }
      if (HELD.test(p)) { if (dir && !holds(dir)) rep.UNHELD.push(`"${p}"  «${line}»  ${dir}`); continue; }
      const k = p.split(" ").pop(); if (!rep.UNKNOWN.has(k)) rep.UNKNOWN.set(k, []); rep.UNKNOWN.get(k).push(`${p}  «${line}»`);
    }
    if (/\b(something|someone|somebody)( big| small)? \w+(s|ing)\b/i.test(line) && !/\b(something|someone|somebody) (else|is|was|has)\b/i.test(line)) rep.UNSEEN.push(`«${line}»`);
    // a tug is always over one thing; otherwise only lines that say it's one thing
    if (dir) for (const m of dir.matchAll(/(?:^|[;>]\s*(?:\.\d+\s+)?)([A-D](?:,[A-D])+) (\w+) ((?!-|~|to\b)[a-z]+)/g)) if (m[2] === "tug" || /\b(same|opposite ends|both ends|rope|tarp|each other)\b/.test(line)) rep.SPLIT.push(`${m[1]} each hold a ${m[3]}  «${line}»`);
  }
  const n = rep.UNKNOWN.size + rep.UNHELD.length + rep.WHEN.length + rep.WHERE.length + rep.SHOWN.length + rep.UNSEEN.length + rep.SPLIT.length; bad += n;
  console.log(`\n=== ${id}: ${rep.UNKNOWN.size} unknown things, ${rep.UNHELD.length} unheld, ${rep.WHEN.length} wrong event, ${rep.WHERE.length} out of sight, ${rep.SHOWN.length} not shown acting, ${rep.UNSEEN.length} unseen actors, ${rep.SPLIT.length} split props`);
  const unk = [...rep.UNKNOWN].sort((a, b) => b[1].length - a[1].length);
  if (brief) { console.log(unk.map(([k, v]) => `${k} x${v.length}`).join(", ")); continue; }
  for (const [k, v] of unk) console.log(`UNKNOWN ${k} x${v.length}\n    ${v.slice(0, 3).join("\n    ")}`);
  for (const k of ["UNHELD", "WHEN", "WHERE", "SHOWN", "UNSEEN", "SPLIT"]) for (const s of rep[k]) console.log(k.padEnd(8) + s);
}
process.exitCode = bad ? 1 : 0;
