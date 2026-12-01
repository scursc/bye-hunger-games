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
  [/\b(dance|dancing|sings?\b|singing|karaoke|music|song|vibe)/, "dance", "", "note"],
  [/\b(high[- ]?fives?|fist[- ]bump|handshake|shakes? hands|pinky)/, "highfive", "", "star"],
  [/\b(yell|scream|shout|argu|fight over|insult|rant|complain|blame|snap at|glare)/, "yell", "flinch", "bang", "dots"],
  [/\b(shove|push|trips?\b|kick|smack|slap|tackle|wrestl|steal|swipe|snatch|prank)/, "shove", "flinch", "bang", "bang"],
  [/\b(throws?(?! pillow)|toss|hurl|launch|lob|fling|chuck)/, "throw", "take", "", ""],
  [/\b(jumps?|leaps?|dives?|lands|swings?|slingshot|hops?\b|bounc|crosses|vault|parkour|surf|floats?)/, "leap", "", ""],
  [/\b(armchair|couch|recliner|sofa|ottoman|beanbag|cushion|hammock|bench)\b/, "sit", "", ""],
  [/\b(gives?|giving|hands? (it|over|him|her|them)|shares?|split|passes?|offers?|trades?|lends?|teaches?)/, "give", "take", "", ""],
  [/\b(texts?|texting|phone|selfie|scroll|posts?|group chat|calls?\b|dms?\b|tiktok|instagram|snap|types?|typing|message|sends?|repl(y|ies|ied)\b|reacts?|memo|unread|sticker|tags|pins?\b|app\b|emoji|email|writes|writing|gif\b)/, "phone", "", "dots"],
  [/\b(eat|eats|eating|snack|granola|chips|pizza|bite|drink|sip|cook|soup|turkey|pie\b|feast|hungry|food|candy|cookie|sandwich)/, "eat", "", "nom"],
  [/\b(climb|bookshelf|tree|ladder|up the|onto|rafters|roof|on top)/, "climb", "", ""],
  [/\b(hid|hide|hiding|crouch|sneak|duck|behind|under the|camoufl|lurk|spy|spies|stalk|watches)/, "crouch", "", "dots"],
  [/\b(run|runs|outruns?|flee|sprint|chase|escape|bolt|races?|dash)/, "run", "", "sweat"],
  [/\b(carr(y|ies)|piggyback|on (his|her|their) back|drags?|lifts?|catches \w+ mid|makes \w+ an?\b|ring\b|bracelet)/, "give", "take", "", ""],
  [/\b(rides?|steer|rows?\b|drives?|donuts|carts?\b|convoy|sail|paddl|navigat|mast\b|ship)/, "run", "", "sweat"],
  [/\b(bail|buckets|laundry|fold|stack|tunnel|fire\b|sticks|coconut|clean|sweep|mop|wash|scrub|polish|fish|setting the table|ties)/, "search", "", ""],
  [/\b(scared|afraid|terrif|nervous|panic|freaks? out|screams?|ghost|haunt|shiver|trembl)/, "scared", "", "bang2"],
  [/\b(search|looks? for|find|found|loot|dig|rummage|scaveng|collect|gather|build|fix|craft|set up|makes? a|digs?|picks? up|grab|fashion|weapon|sharpen|makeshift|whittl)/, "search", "", "q"],
  [/\b(waves? (at|to|goodbye|back)|waving|greet|hello|bye|salute)/, "wave", "", ""],
  [/\b(think|wonder|plans?\b|planning|strateg|figur|study|studies|reads?\b|stare|considers?|realiz)/, "think", "", "q"],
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
const HIT = [   // how the killer does it
  [/\b(stab|knife|sword|blade|spear|slash|fork|scissors|machete|cutlass|dagger)/, "stab"],
  [/\b(shoot|arrow|bow\b|gun|throws?(?! pillow)|hurl|launch|cannon|dart|crossbow|slingshot)/, "throw"],
  [/\b(push|shove|kick|trip|knocks?|tackle|off the|into the|overboard|over the)/, "shove"],
  [/\b(strangl|chok|smother|suffocat|sits on|pillow over|with a pillow)/, "smother"],
];
const FALL = /\b(fall|falls|fell|lava|drown|overboard|off the|into the|swept|slips?|tumbl|plunge)/;
const COLLAPSE = /\b(hunger|exhaust|starv|collaps|sick|poison|bitten|infect|bleed)/;

function plan(e){
  const s = (e.text + " " + (e.cause || "")).toLowerCase(), who = e.who, role = {}, set = (n, pose, emote = "") => { role[n] = {pose, emote}; };
  const out = {role, close:false, fight:null, fall:"fall"}, rule = RULES.find(r => r[0].test(s));
  if (e.vict.length) {   // someone is out: the fight (or the accident) takes over
    out.fight = e.by.length ? (HIT.find(h => h[0].test(s)) || [0, "punch"])[1] : null;
    out.fall = e.bond === "last" ? "kneel" : COLLAPSE.test(s) && !FALL.test(s) ? "collapse" : "fall";
    for (const n of who) {
      if (e.by.includes(n)) set(n, "guard", "bang");
      else if (e.vict.includes(n) && !e.by.length) set(n, rule ? rule[1] : "look", rule ? rule[3] : "");   // an accident: doing their thing until it goes wrong
      else set(n, "scared", "bang2");
    }
    if (e.bond === "last") for (const n of who) set(n, "hug", "heart");   // the last two hold on, then one of them sinks to their knees
    out.close = (e.by.length > 0 && who.length <= 3) || e.bond === "last";
    return out;
  }
  if (e.bond === "save") {   // who: [the friend, the one they save, the attacker]
    who.forEach((n, i) => set(n, ["shove", "scared", "flinch"][i] || "scared", ["bang", "bang2", "bang"][i] || ""));
    out.close = true; return out;
  }
  if (e.bond === "grief") { for (const n of who) set(n, "cry", "tear"); return out; }
  const r = rule || (e.bond && BOND[e.bond] ? [null, ...BOND[e.bond]] : null);
  if (!r) { who.forEach((n, i) => set(n, who.length > 1 ? "talk" : i % 2 ? "think" : "look", who.length > 1 ? "dots" : "")); out.close = who.length === 2; return out; }
  const [, a, o, em, em2] = r;
  who.forEach((n, i) => set(n, i === 0 ? a : o || a, i === 0 ? em : em2 === undefined ? em : em2));
  if (e.bond === "turn" || (e.fx && e.fx.bond && e.fx.bond[2] === "love")) for (const n of who) role[n].emote = "heart";
  out.close = who.length >= 2 && /^(hug|kiss|highfive|give|shove|talk|shy|cry|sleep|laugh|phone|eat|sit)$/.test(a);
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
return {plan, EMOTE, RULES};
})();
