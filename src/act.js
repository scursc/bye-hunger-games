// Acting: reads an event and decides what each person in it does on camera, and what pops up beside their name tag.
// ACT.plan(e) -> {role: {name: {pose, emote}}, close, fight, fall}
//   pose: a person() pose in scene.js. emote: a key of ACT.EMOTE. close: they stand shoulder to shoulder.
//   fight: how the killer strikes. fall: how the people who are out go down (fall | collapse | kneel).
// e.text already has the names filled in, so the tests below never rely on [A]-style slots.
window.ACT = (() => {
// [test, subject pose, pose for the others ("" = the same), emote, emote for the others]. First match wins.
const RULES = [
  [/\b(kiss|smooch|cheek)/, "kiss", "", "heart"],
  [/\b(hugs?\b|hugging|cuddl|embrac|holds? hands|hand[- ]in[- ]hand|leans? on|shoulder to cry)/, "hug", "", "heart"],
  [/\b(sleep|asleep|naps?\b|napping|doz(es|ed|ing|e)\b|snor|dream|in shifts|bed\b|pillow fort|blanket)/, "sleep", "", "zz"],
  [/\b(cry|cries|crying|tears|sob|weep|homesick|misses|doesn't say anything|for a long time|alone now)/, "cry", "", "tear"],
  [/\b(laugh|giggl|cracks? up|joke|funny|meme|pun\b)/, "laugh", "", "ha"],
  [/\b(dance|dancing|sings?\b|singing|karaoke|music|song|vibe|waltz|jig\b|ballroom)/, "dance", "", "note"],
  [/\b(uses? \w+ (first-aid|medkit)|patch(es|ed)? (him|her|them)sel|bandag|stitch(es)? (him|her|them)sel|disinfect)/, "heal", "", ""],
  [/\b(high[- ]?fives?|fist[- ]bump|handshake|shakes? hands|pinky)/, "highfive", "", "star"],
  [/\bstabs? an?\b/, "stab", "cheer", "", "star"],
  [/\b(yell|scream|shout|argu|fight over|insult|rant|complain|blame|snap at|glare)/, "yell", "flinch", "bang", "dots"],
  [/\b(shove|push|trips?\b|kick|smack|slap|tackle|wrestl|steal|swipe|snatch|prank|scuffle|slams?\b|into each other|bumps?\b|bumped|bumping)/, "shove", "flinch", "bang", "bang"],
  [/\b(throws?(?! pillow)|toss|hurl|launch|lob|fling|chuck|towel fight|food fight)/, "throw", "take", "", ""],
  [/\b(jumps?|leaps?|dives?|lands|swings?|slingshot|hops?\b|bounc|crosses|vault|parkour|surf|floats?|sled\b|slides? down|sliding down|land on)/, "leap", "", ""],
  [/\b(armchair|couch|recliner|sofa|ottoman|beanbag|cushion|hammock|bench|a bath|hot tub|in the shade|dice)\b/, "sit", "", ""],
  [/\b(protest|votes?\b|voting|raise a toast|toasts? to|forms? a union|winner)/, "cheer", "", "star"],
  [/\b(gives?|giving|hands? (it|over|him|her|them)|hands? \S+ (a|an|the|some)\b|shares?|split|passes?|offers?|trades?|lends?|teaches?|swaps?\b|swapping|feeds?\b)/, "give", "take", "", ""],
  [/\b(texts?|texting|phone|selfie|scroll|posts?|group chat|calls?\b|dms?\b|tiktok|instagram|snap|types?|typing|message|sends?|repl(y|ies|ied)\b|replying|reacts?|memo|unread|sticker|tags|pins?\b|app\b|emoji|email|writes|writing|gif\b|screenshot|spreadsheet|profile pic|polls?\b|wallpaper|nickname|video call|voice call)/, "phone", "", "dots"],
  [/\b(drinks?|drinking|sips?|sipping|gulps?|chugs?|chugging)\b/, "sip", "", ""],
  [/\b(eat|eats|eating|snack|granola|chips|pizza|bite|drink|sip|cook|soup|turkey|pie\b|feast|hungry|food|candy|cookie|sandwich|crouton|waffle|bagel|frosting)/, "eat", "", "nom"],
  [/\b(climb|bookshelf|tree|ladder|up the|onto|rafters|roof|on top|each other's shoulders|holds? on to the)/, "climb", "", ""],
  [/\b(hid|hide|hiding|crouch|sneak|duck|behind|under the|camoufl|lurk|spy|spies|stalk|watches)/, "crouch", "", "dots"],
  [/\b(run|runs|outruns?|flee|sprint|chase|escape|bolt|races?|dash|lap of)/, "run", "", "sweat"],
  [/\b(carr(y|ies)|piggyback|on (his|her|their) back|drags?|lifts?|catches \w+ mid|makes \w+ an?\b|ring\b|bracelet)/, "give", "take", "", ""],
  [/\b(rides?|steer|rows?\b|drives?|donuts|carts?\b|convoy|sail|paddl|navigat|mast\b|ship)/, "run", "", "sweat"],
  [/\b(bail|buckets|laundry|fold|stack|tunnel|fire\b|sticks|coconut|clean|sweep|mop|wash|scrub|polish|fish|setting the table|ties|vacuum|do(es)? the dishes|dishwasher|tr(y|ies) every|tears? open|trying to open|reach(es)? (for|into)|swab|rolls? (a|the)\b)/, "search", "", ""],
  [/\b(scared|afraid|terrif|nervous|panic|freaks? out|screams?|ghost|haunt|shiver|trembl|freez(e|es|ing)\b|(stays?|stands?|holds?|stand|hold) (very |completely |perfectly )*still|breath\b)/, "scared", "", "bang2"],
  [/\b(search|looks? for|find|found|loot|dig|rummage|scaveng|collect|gather|build|fix|craft|set up|makes? a|digs?|picks? up|grab|fashion|weapon|sharpen|makeshift|whittl)/, "search", "", "q"],
  [/\b(waves? (at|to|goodbye|back)|waving|greet|hello|bye|salute|leads? |lures?\b|guides?\b|distracts?\b)/, "wave", "", ""],
  [/\b(human wall|stands? guard|guards? (it|them|the|over)\b)/, "guard", "", ""],
  [/\b(think|wonder|plans?\b|planning|strateg|figur|study|studies|reads?\b|stare|considers?|realiz|deciding|measur|lists?\b|fill(s|ing)? out|math\b|flashcards?|quiz|tutor|organiz|heist)/, "think", "", "q"],
  [/\b(sit|sits?\b|rests?\b|wait|watch|relax|lounge|chill|stays? there)/, "sit", "", ""],
  [/\b(cheer|celebrat|victory|wins?\b|proud|brag|flex|intimidating|morale|wish|mutiny|befriends)/, "cheer", "", "star"],
  [/\b(stars|sky|ceiling|tiles|counts?\b|sees|looks?|looking|catches|photo|tracks?|spots?|notices|tests?|tries|remember)/, "look", "", "q"],
  [/\b(settles?|accepts?|leans back|card game|board game|takes? a number|long haul|shelter|cave|camp(s|ing)?\b|plays dead|line\b|lecture)/, "sit", "", ""],
  [/\b(gets? (one|the|a)|takes? the|seconds|cranberry|potato|plate)/, "eat", "", "nom"],
  [/\b(meeting|podcast|names|suggests?|decide|practices|voice|pretend|claim|defend|guard|together|turns|plays?|roped)/, "talk", "", "dots"],
  [/\b(talk|tell|chat|says?|asks?|whisper|alliance|agree|pact|deal|team up|apolog|promise|convince|explain)/, "talk", "", "dots"],
];
// Friendship beats whose line matched no rule. Grief and rescues always play the same way.
const BOND = {start:["talk", "", "dots"], up:["highfive", "", "star"], turn:["shy", "", "heart"]};
// Things a line can name, and the look that goes in hand (keys of scene.js GEAR). Each person in the line holds the next one named.
const ITEMS = [
  [/\b(bows?|arrows?|crossbows?|archery)\b/, "bow"],
  [/\b(spears?|lances?|toothpicks?|harpoons?|tridents?|pitchforks?|javelins?|needles?|skewers?|pointy stick)\b/, "spear"],
  [/\b(swords?|cutlass(es)?|machetes?|sabers?|sabres?|katanas?|rapiers?|duels?)\b/, "sword"],
  [/\b(axes?|hatchets?|cleavers?)\b/, "axe"],
  [/\b(knife|knives|daggers?|scissors|pointy|shiv|box cutter)\b/, "knife"],
  [/\b(paddles?|oars?)\b/, "paddle"],
  [/\b(trays?|platters?)\b/, "tray"],
  [/\b(frying pans?|pans?|skillets?|woks?)\b/, "pan"],
  [/\b(tote bags?|purses?|handbags?)\b/, "bag"],
  [/\b(baseball bats?|bats?|clubs?|pokers?|candlesticks?|rolling pins?|crowbars?|baguettes?|umbrellas?|golf clubs?|hockey sticks?|lacrosse sticks?|wrench(es)?)\b/, "club"],
  [/\b(first-aid|medkits?|bandages?)\b/, "kit"],
  [/\bpillows?\b(?! (fort|bridge))/, "pillow"],
];
// The move each weapon makes. Keys match scene.js GEAR.
const USE = {knife:"stab", sword:"slash", axe:"slash", spear:"thrust", club:"swing", pan:"swing", tray:"swing", paddle:"swing", bag:"swing", bow:"shoot"};
// How the killer does it, when the line says. Otherwise app.js uses the move of what's in their hand (USE), else a punch.
const HIT = [
  [/\b(shoots?|snipes?)\b/, "shoot"],
  [/\b(stabs?|stabbed|shanks?)\b/, "stab"],
  [/\b(slash(es)?|slices?|cuts the rope|chops?|hacks?)\b/, "slash"],
  [/\b(skewers|impales?|pokes?|jabs?|charges)\b/, "thrust"],
  [/\b(bonks?|whacks?|clobbers?|smacks?|wallops?|swings? (it|at))\b/, "swing"],
  [/\b(throws?(?! pillow)|toss(es)?|hurls?|launch(es)?|lobs?|flings?|chucks?|cannon|darts?|slingshot)/, "throw"],
  [/\b(push|shove|kick|trip|knocks?|tackle|hip-checks?|rams?|off the|into the|overboard|over the (edge|side|rail|railing|cliff|balcony|banister|ledge))/, "shove"],
  [/\b(strangl|chok|smother|suffocat|sits on|pillow over|with a pillow)/, "smother"],
];
// Lines where they swing what they hold, or have just got it (then they hold it up).
const SWINGS = /\bswings? (it|at|the|a)\b/, GETS = /\b(grabs?|arms?|makes?|finds?|picks? up|digs?|gets?|steals?|claims?|snatch(es)?|fashions?|builds?|whittles?|sharpens?|wins?|earns?|unwraps?|pulls? out)\b/;
const FALL = /\b(fall|falls|fell|lava|drown|overboard|off the|into the|swept|slips?|tumbl|plunge)/;
const COLLAPSE = /\b(hunger|exhaust|starv|collaps|sick|poison|bitten|infect|bleed)/;

// A line with hand-written staging (stage.js): each step's poses, things in hand and pop-ups, carried forward from the step before.
// who[i] is slot A, B, C, D in order. role = the first step, holding the weapon they'll use (app.js takes it as their gear).
function directed(e, d, s){
  const who = e.who, slot = k => who["ABCD".indexOf(k)], steps = [], role = {};
  let cur = {};
  for (const st of d.steps) {
    cur = Object.fromEntries(Object.entries(cur).map(([n, r]) => [n, {...r}]));
    for (const [k, r] of Object.entries(st.roles)) { const n = slot(k); if (!n) continue; const p = cur[n] || {item:""};
      cur[n] = {pose:r.pose, emote:r.emote, item:r.item === undefined ? p.item : r.item, at:r.at ? slot(r.at) || "" : ""}; }
    for (const n of who) if (!cur[n]) cur[n] = {pose:"look", emote:"", item:""};
    steps.push({at:st.at, role:cur, fresh:Object.keys(st.roles).map(slot).filter(Boolean), into:st.into.map(x => ({...x, name:slot(x.slot)})).filter(x => x.name),
      moves:st.moves.map(m => ({...m, names:m.slots.map(slot).filter(Boolean), toName:/^[A-D]$/.test(m.to) ? slot(m.to) || null : null, riderName:/^[A-D]$/.test(m.item || "") ? slot(m.item) || null : null})).filter(m => m.names.length && (!/^[A-D]$/.test(m.to) || m.toName)),
      kill:st.kill.map(slot).filter(Boolean), haz:st.haz.map(h => ({...h, name:h.slot ? slot(h.slot) || null : null}))});
  }
  for (const n of who) { const s0 = steps[0].role[n]; role[n] = {...s0, item:steps.map(x => x.role[n].item).find(it => USE[it]) || s0.item}; }
  const fall = d.fall || (COLLAPSE.test(s) && !FALL.test(s) ? "collapse" : "fall");
  return {role, steps, close:d.close, fight:null, fall, at:d.at, atDx:d.atDx || 0, face:d.face, faceOf:Object.fromEntries(Object.entries(d.faceOf || {}).map(([k, v]) => [slot(k), v]).filter(([n]) => n)), sets:d.sets.map(x => ({...x, name:slot(x.slot)})).filter(x => x.name)};
}
function plan(e){
  const s = (e.text + " " + (e.cause || "")).toLowerCase(), who = e.who, role = {}, set = (n, pose, emote = "") => { role[n] = {pose, emote}; };
  const dir = window.STAGE && STAGE.get(e.src); if (dir) return directed(e, dir, s);
  const out = {role, close:false, fight:null, fall:"fall"}, rule = RULES.find(r => r[0].test(s));
  // the things the line names, in the order it names them
  const named = ITEMS.map(([rx, it]) => { const m = rx.exec(s); return m ? [m.index, it] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]).map(v => v[1]).filter((v, i, a) => a.indexOf(v) === i);
  if (e.vict.length) {   // someone is out: the fight (or the accident) takes over
    out.fight = e.by.length ? (HIT.find(h => h[0].test(s)) || [])[1] || null : null;
    if (out.fight === "shove" && named.some(it => USE[it])) out.fight = null;   // knocked overboard with an oar: the oar's swing
    out.fall = e.bond === "last" ? "kneel" : COLLAPSE.test(s) && !FALL.test(s) ? "collapse" : "fall";
    for (const n of who) {
      if (e.by.includes(n)) set(n, "guard", "bang");
      else if (e.vict.includes(n) && !e.by.length) set(n, rule ? rule[1] : "look", rule ? rule[3] : "");   // an accident: doing their thing until it goes wrong
      else set(n, "scared", "bang2");
    }
    if (e.bond === "last") for (const n of who) set(n, "hug", "heart");   // the last two hold on, then one of them sinks to their knees
    else { const arms = named.filter(it => USE[it] || it === "pillow"); e.by.forEach((n, i) => { if (arms[i]) role[n].item = arms[i]; }); }   // killers use what the line names
    out.close = (e.by.length > 0 && who.length <= 3) || e.bond === "last";
    return out;
  }
  if (e.bond === "save") {   // who: [the friend, the one they save, the attacker]
    who.forEach((n, i) => set(n, ["shove", "scared", "flinch"][i] || "scared", ["bang", "bang2", "bang"][i] || ""));
    out.close = true; return out;
  }
  if (e.bond === "grief") { for (const n of who) set(n, "cry", "tear"); return out; }
  const r = rule || (e.bond && BOND[e.bond] ? [null, ...BOND[e.bond]] : null);
  if (!r) { who.forEach((n, i) => set(n, who.length > 1 ? "talk" : i % 2 ? "think" : "look", who.length > 1 ? "dots" : "")); out.close = who.length === 2; }
  else {
    const [, a, o, em, em2] = r;
    who.forEach((n, i) => set(n, i === 0 ? a : o || a, i === 0 ? em : em2 === undefined ? em : em2));
    if (e.bond === "turn" || (e.fx && e.fx.bond && e.fx.bond[2] === "love")) for (const n of who) role[n].emote = "heart";
    out.close = who.length >= 2 && /^(hug|kiss|highfive|give|shove|talk|shy|cry|sleep|laugh|phone|eat|sit)$/.test(a);
  }
  // a named thing: they hold it while they do their part, swing it if the line says so, and hold it up when they've just got it
  who.forEach((n, i) => { const it = named[i], R = role[n]; if (!it || !R) return; R.item = it;
    if (USE[it] && SWINGS.test(s)) R.pose = USE[it];
    else if (/^(look|think|cheer|wave)$/.test(R.pose) || (/^(search|talk)$/.test(R.pose) && GETS.test(s))) R.pose = "brandish"; });
  return out;
}

// Pops up beside a name tag: animated text frames, or a pixel icon (heart). w = cells it needs.
const EMOTE = {
  dots:  {f:[".", "..", "..."], hz:3},
  zz:    {f:["z", "zZ", "zZz"], hz:1.5},
  bang:  {f:["!", " "], hz:4},
  bang2: {f:["!!", " !!"], hz:6},
  q:     {f:["?", " ?"], hz:1.5},
  ha:    {f:["HA", "HAHA", "HA"], hz:4},
  nom:   {f:["nom", "nom nom"], hz:2},
  note:  {icon:"note"},
  sweat: {icon:"drop"},
  tear:  {f:["T_T", "T T"], hz:1.2},
  star:  {f:["*", " +", "*"], hz:5},
  heart: {icon:"heart"},
};
for (const v of Object.values(EMOTE)) v.w = v.icon ? 2 : Math.max(...v.f.map(s => s.length));
return {plan, EMOTE, RULES, USE};
})();
