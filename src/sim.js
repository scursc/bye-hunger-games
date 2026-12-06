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
// Each kind is picked as often as before; t holds ways to say it (unused ones first, see line()).
// A weapon the line names (bow, spear, frying pan...) is what they're seen holding from then on (act.js ITEMS).
const STAT = [
  {t:["[A] finds something pointy and decides it's a weapon now.", "[A] finds a baseball bat with someone else's name written on it.", "[A] sharpens a stick into a spear and names it Kevin.",
    "[A] finds a frying pan and immediately feels unstoppable.", "[A] finds a bow and exactly one arrow. [A:He]'ll make it count.", "[A] finds a dagger in a boot. Nobody asks whose boot.",
    "[A] builds a spear out of a mop handle and an entire roll of tape."], need:"A", give:["A","weapon"]},
  {t:["[A] fashions a weapon out of whatever is lying around.", "[A] finds an axe and holds it like a guitar for a while.", "[A] finds a sword. It's a souvenir sword, but it's still a sword.",
    "[A] rolls up a magazine so tight it's basically a club now.", "[A] arms [A:himself] with a rolling pin and a terrifying attitude.", "[A] finds a hatchet and practices [A:his] scariest face with it.",
    "[A] finds a machete lying around and decides not to ask why."], need:"A", give:["A","weapon"]},
  {t:["[A] digs a first-aid kit out of a bag nobody claimed.", "[A] finds a first-aid kit with exactly three band-aids left in it.", "[A] finds a medkit taped under a crate like a spy movie.",
    "[A] finds a first-aid kit and reads the whole manual like it's a novel.", "[A] trades a granola bar for a first-aid kit. Steal of the century.", "[A] grabs a first-aid kit from a crate marked DO NOT TAKE."], need:"A", give:["A","kit"]},
  {t:["[A] finds a stash of snacks and hides it in [A:his] hoodie.", "[A] finds a stash of candy bars and eats every single one.", "[A] finds a bag of chips at the bottom of [A:his] own bag. They're still crunchy.",
    "[A] finds a whole rotisserie chicken and decides not to ask questions.", "[A] finds a forgotten lunchbox with a note inside that says 'have a great day!'", "[A] finds a box of granola bars and refuses to share the news."], need:"A", give:["A","food"]},
  {t:["[A] and [B] scuffle over a water bottle. [B] limps away with it, barely.", "[A] and [B] wrestle over the last sandwich. [B] gets the sandwich and a black eye.",
    "[A] tackles [B] for a bag of pretzels. [B] keeps the pretzels, somehow.", "[A] and [B] scuffle over a juice box. [B] wins, but it costs [B:him]."], need:"AB", hurt:["B",30], give:["B","food"]},
  {t:["[A] sprains an ankle and keeps going anyway.", "[A] twists a knee landing a jump [A:he] didn't need to make.", "[A] gets stung by something [A:he] can't identify.",
    "[A] trips over [A:his] own shoelace and lands on [A:his] face.", "[A] trips at full speed and goes face-first into the ground.", "[A] pulls a muscle trying to look cool in front of everyone."], need:"A", hurt:["A",22]},
  {t:["[A] gets a nasty cut climbing over something [A:he] shouldn't have.", "[A] gets a splinter the size of a pencil.", "[A] scrapes both knees and pretends it doesn't hurt.",
    "[A] gets a paper cut so bad it should be illegal.", "[A] burns [A:his] hand on something hot and says a word [A:his] mom wouldn't like.", "[A] slices a finger open on a can lid."], need:"A", hurt:["A",18]},
  {t:["[A] steals [B]'s weapon while [B] isn't looking.", "[A] swipes [B]'s weapon during a bathroom break.", "[A] distracts [B] with a fake bird call and walks off with [B:his] weapon.",
    "[A] borrows [B]'s weapon 'for one second' and never gives it back."], need:"AB", steal:["A","B","weapon"]},
  {t:["[A] swipes [B]'s snacks. [B] notices later and is devastated.", "[A] eats [B]'s leftovers and leaves the empty wrapper where [B] will find it.",
    "[A] steals [B]'s granola bar and leaves an IOU.", "[A] sneaks [B]'s snacks out of [B:his] bag one at a time."], need:"AB", steal:["A","B","food"]},
  {t:["[A] rests for an hour and feels almost human again.", "[A] takes a power nap and wakes up a new person.", "[A] drinks a whole bottle of water and feels reborn.",
    "[A] does some stretches. Several things crack. Everything feels better.", "[A] sits in the shade and lets [A:his] heart rate come back down.", "[A] finds a quiet corner and does nothing for an hour. Best hour of the Games."], need:"A", heal:["A",15]}
];
const APTITUDE = {
  str:["[A] lifts a heavy pack with one hand and immediately pretends it was empty.", "[A] does a one-handed push-up and quietly checks if anybody saw.", "[A] lifts a plank over [A:his] head just to see if [A:he] can. [A:He] can. [A:He] keeps holding it, just in case.", "[A] twists the cap off a stuck bottle on the first try, then pretends it was already loose.", "[A] carries every bag [A:he] can find at once, takes four steps, and calls it training."],
  wit:["[A] draws a map in the dirt, spots an error, and blames the dirt.", "[A] sorts supplies into three piles and labels one of them deeply suspicious.", "[A] builds a tiny alarm out of a spoon and some string. It goes off once, at [A].", "[A] counts the supplies twice, writes it all down, and gets two different totals.", "[A] wins a debate against [A:himself] and is still annoyed about the losing side."],
  luck:["[A] tosses a crumb over [A:his] shoulder. It lands in [A:his] pocket.", "[A] catches a falling snack without looking and decides to retire undefeated.", "[A] walks the whole way with [A:his] eyes closed and somehow doesn't bump into anything.", "[A] plays rock-paper-scissors against [A:himself] and wins both times.", "[A] gets lost on purpose and still ends up exactly where [A:he] meant to go."]};
const COMBO = [
  {stats:["str","wit"], text:"[A] uses a spoon as a lever and lifts a heavy pack without breaking a sweat."},
  {stats:["wit","luck"], text:"[A] sketches a map just as a falling crumb lands exactly where the supplies are."},
  {stats:["str","luck"], text:"[A] lands a full backflip, sticks the landing, and feels ready for another round.", heal:8},
  {stats:["str","wit"], text:"[A] works out the smartest way to lift a heavy box, explains it out loud to nobody, then lifts it with one hand."},
  {stats:["wit","luck"], text:"[A] guesses the combination to a locked box on the first try. It was 1234. [A] still counts it."},
  {stats:["str","luck"], text:"[A] slips, turns it into a cartwheel, and sticks the landing like it was the plan all along."},
  {stats:["str","wit","luck"], text:"[A] is strong, smart, and lucky, and spends a whole hour trying very hard not to brag about it. [A:He] fails."}
];
const DISTRICT_GRIEF = ["[A] hears what happened to [B] and sets aside a moment for [A:his] district partner.", "[A] misses hearing [B] say their district number like it was a team chant.",
  "[A] counts who's left from [A:his] district. It doesn't take long.", "[A] finds out about [B] and says okay four times, quieter each time.", "[A] saves [B] a seat out of habit, then remembers.", "[A] hears about [B] and stares at nothing for a while. District pride is a solo act now.",
  "[A] keeps [A:his] district's number written on [A:his] hand a little longer.", "[A] finds out about [B] and finishes the walk they'd planned together, alone.", "[A] does [B]'s terrible district handshake alone, just once.", "[A] hears about [B] and has to sit down right where [A:he] is.", "[A] finds [B]'s district pin in the grass and pins it next to [A:his] own.", "[A] realizes [A:he]'s the whole district now. It's a lot of district.", "[A] says [B]'s name once, quietly, to nobody.", "[A] finds out about [B] and laughs at a joke [B] made on day one. Then [A:he] doesn't.", "[A] hears about [B] and kicks a rock very hard. It doesn't help.", "[A] still has [B]'s snack in [A:his] pocket. [A:He] doesn't eat it.", "[A] promises [B] out loud that [A:he]'ll at least make it to the final eight.", "[A] goes quiet when the faces go up and [B]'s is one of them.", "[A] tells the sky that [B] would have hated how this went.", "[A] hears about [B] and walks it off. [A:He] walks for a long time.", "[A] thinks about the bus ride here, when [B] wouldn't stop talking, and misses it.", "[A] hums [B]'s favorite song under [A:his] breath until [A:he] forgets the words.", "[A] hears about [B] and gets very busy doing nothing in particular.", "[A] holds on to the last thing [B] gave [A:him] and won't put it down.", "[A] finds out about [B] and decides to win for both of them.", "[A] keeps a spot open next to [A:him] all day, just in case.", "[A] hears about [B] and has to stop and breathe for a minute.", "[A] tells a story about [B] to nobody. It's a good story.", "[A] hears about [B] and is angry about it for a whole hour, then just sad.", "[A] used to roll [A:his] eyes at [B]'s jokes. [A:He] would like one more."];
const KITUSE = ["[A] uses [A:his] first-aid kit and gets back on [A:his] feet.", "[A] patches [A:himself] up with a medkit and some optimism.", "[A] bandages [A:his] own arm with surprising skill.",
  "[A] uses [A:his] first-aid kit and puts a cartoon band-aid on the worst of it.", "[A] disinfects every scrape and narrates the whole thing like a medical drama.", "[A] patches [A:himself] up, then rewards [A:himself] with a lollipop from the kit.",
  "[A] reads the first-aid instructions out loud and follows them exactly.", "[A] wraps [A:his] own ankle and tests it with a very careful hop.", "[A] cleans a cut, winces the whole time, and feels much better after.", "[A] uses the whole roll of tape on one scrape. It's a very secure scrape.", "[A] patches [A:himself] up and gives [A:himself] a gold star for bravery.", "[A] finds the ice pack in the kit and holds it against everything.", "[A] takes two of whatever's in the little packet and feels like a new person.", "[A] splints [A:his] own finger with a popsicle stick from the kit. Good as new."];
// The sign that comes before anyone starves (sim: hungerShown).
// Breaking the news to someone who wasn't there (mourn).
const TELLS = ["[A] finds [B] and tells [B:him] what happened to [C]. [B] has to sit down.", "[A] has to be the one to tell [B] about [C]. [A] doesn't know how to start.",
  "[B] asks [A] if [A:he] has seen [C]. [A] has. [A] tells [B:him] everything.", "[A] tells [B] that [C] is gone. [B] doesn't believe it at first.",
  "[A] sits [B] down before telling [B:him] about [C]. [B] knows from the sitting.", "[A] doesn't have to say anything. [B] sees [A:his] face and knows about [C].", "[A] tells [B] about [C] as gently as [A:he] can. It's still not gentle.", "[A] catches up to [B] to tell [B:him] about [C], then can't get the words out.", "[A] tells [B] about [C] and stays with [B:him] until it sinks in.", "[B] can tell something's wrong. [A] tells [B:him] it's about [C].", "[A] breaks the news about [C] to [B]. [B] asks [A:him] to say it again."];
// The one breaking the news is the one who did it: owns up (B now knows who) or lies (B doesn't, and the line says so).
const CONFESS = ["[A] tells [B] what happened to [C], and that it was [A]. [B] doesn't say anything. [B] doesn't have to.", "[B] asks [A] where [C] is. [A] tells the truth. [B] will remember who did it.",
  "[A] tells [B] about [C] and doesn't leave out [A:his] own part. [B] stares at [A] for a long time.",
  "[A] can't keep it in. [A:He] tells [B] that [A] is the reason [C] is gone.", "[A] looks [B] in the eye and owns what happened to [C]. [B] walks away without a word.", "[A] tells [B] it was [A:him]. [C] didn't stand a chance. [B] won't forget it.", "[B] asks how [C] went down. [A] says 'me' and doesn't look away.", "[A] tells [B] the whole truth about [C], including the part that makes [A] look bad."];
const LIES = ["[A] tells [B] that [C] fell. [C] did not fall, and [A] knows it.", "[A] breaks the news about [C] to [B] and leaves out the part where [A] did it.",
  "[A] tells [B] that [C] went down fighting someone [A] didn't get a look at. [A] got a very good look.", "[B] cries about [C] on [A:his] shoulder. [A] was the one who did it. [A] doesn't say so.",
  "[A] tells [B] that [C] got careless. The only careless one was [A].", "[A] tells [B] [C] went quickly and didn't see it coming. That part, at least, is true.", "[A] shrugs and tells [B] [A:he] wasn't there when [C] went down. [A] was there.", "[A] gives [B] a long story about [C] that leaves [A] out of it completely.", "[A] blames [C]'s end on bad luck. [B] believes [A:him].", "[A] hugs [B] while [B] cries about [C], and says nothing about [A:his] own part."];
// The lie comes out (truth): [A] was there, [B] was lied to, [C] died, [D] did it and lied.
const TRUTH = ["[A] pulls [B] aside. [A] was there when [C] went down, and it wasn't a fall. It was [D].", "[A] finally tells [B] the truth: [D] got [C], then lied about it to [B:his] face.",
  "[B] mentions what [D] said about [C]. [A] goes quiet, then tells [B:him] what really happened.",
  "[A] can't watch [D] lie to [B] anymore. [A] tells [B] what really happened to [C].", "[A] tells [B] [A:he] saw everything. [C] didn't fall. [D] made sure of it.", "[A] waits until [B] is alone, then tells [B:him] the real story about [C] and [D].", "[A] tells [B] [A:he] has known about [D] and [C] for days, and is sorry it took this long.", "[A] sets [B] straight about [C]. [D]'s story was a story."];
// What festers once [A] knows [B] lied about [C]: forgiveness if [B] has done enough for [A], otherwise anger (and the grudge is live again).
const FORGIVE = ["[A] finds [B] and says [A:he] knows about [C]. [B] braces for it. [A] forgives [B:him] anyway.", "[A] knows [B] lied about [C]. After everything [B] has done for [A:him], [A] lets it go.",
  "[A] and [B] finally talk about [C]. It ends with a hug neither of them expected.",
  "[B] apologizes to [A] about [C] before [A] can say anything. [A] lets [B:him] finish, then lets it go.", "[A] is angry about [C] for exactly one afternoon, then shares [A:his] snacks with [B] again.", "[A] tells [B] [A:he] knows about [C]. [A] also knows [B] isn't the same person who did it.", "[A] and [B] sit together a long time without talking about [C]. Then they do. It's okay.", "[A] decides [C] wouldn't want this grudge, and drops it. [B] can breathe again."];
// Before it comes out, a guilty liar [A] keeps doing things for [B] (each one counts toward forgiveness: G.owe).
const GUILT = ["[A] leaves some food next to [B] while [B] sleeps and doesn't stay to be thanked.", "[A] keeps watch over [B] all night and won't say why.",
  "[A] gives [B] the better half of everything today. [B] thinks [A] is just being nice.",
  "[A] gives [B] the last of the water without being asked.", "[A] takes the night watch so [B] can sleep. [A] doesn't sleep either way.", "[A] saves [B] a share of the food and leaves it where [B] will find it.", "[A] can't look [B] in the eye today, but carries [B:his] bag the whole way.", "[A] keeps checking that [B] is okay. [B] starts to wonder why.", "[A] gives [B] the warmer spot by the fire and says [A:he] isn't cold."];
const SEETHE = ["[A] knows what [B] did to [C] now. [A] stares at [B] across the way and doesn't blink.", "[A] tells [B] that [A:he] knows about [C], and about the lie. [B] doesn't have an answer.",
  "[A] walks right past [B] without a word. [C] deserved better than a lie.",
  "[A] sits across from [B] all evening and doesn't say a single word.", "[A] won't take anything [B] offers anymore. Not even water.", "[A] tells [B] [A:he] hopes [C] haunts [B:him]. [A] means it.", "[A] sharpens something while staring at [B]. [B] gets the message.", "[A] says [C]'s name every time [B] walks by. Just the name."];
// An armed tribute who hasn't used their weapon yet gets to (genEvent).
const WEAPONUSE = ["[A] waves [A:his] weapon at [B] from across the way. [B] decides to be somewhere else.", "[B] tries to sneak up on [A]. [A] turns around with [A:his] weapon already up. [B] backs off.", "[A] stands guard with [A:his] weapon all afternoon so [B] can rest.", "[A] practices with [A:his] weapon until [A:his] arms are sore. [B] watches from a safe distance.", "[A] points [A:his] weapon at [B] and asks for half [B:his] snacks. [B] hands them over.", "[A] chases [B] off with [A:his] weapon and doesn't even break a sweat.",
  "[A] taps [A:his] weapon on [A:his] palm while [B] walks past. [B] walks past faster.", "[A] sharpens [A:his] weapon where [B] can see. That's the whole message.", "[A] shows off [A:his] weapon to [B] like a new phone. [B] keeps [B:his] distance.", "[A] hears [B] coming and is ready with [A:his] weapon before [B] rounds the corner. [B] turns right back around.", "[A] uses [A:his] weapon to knock down some fruit and tosses half to [B].", "[A] trades [B] a turn with [A:his] weapon for a granola bar. [B] gets two swings.", "[A] holds [A:his] weapon up every time [B] gets within ten feet. It's a long afternoon.", "[A] teaches [B] how to hold a weapon properly. [B] holds it improperly anyway.", "[A] walks [B] back to camp with [A:his] weapon out the whole way.", "[A] wakes up and grabs [A:his] weapon before [A:his] eyes are open. [B] was just bringing water.", "[A] spins [A:his] weapon to look cool and almost loses it. [B] saw.", "[A] lets [B] borrow [A:his] weapon for one minute exactly, then takes it back.", "[A] blocks the only path with [A:his] weapon and makes [B] say please.", "[A] names [A:his] weapon. [B] has to hear the name several times.", "[A] corners [B] with [A:his] weapon, thinks about it, and lets [B] go.", "[A] cleans [A:his] weapon while [B] tells [A:him] about [B:his] day. [A] keeps cleaning.", "[A] stands between [B] and a noise in the bushes, weapon ready. It was a squirrel.", "[A] makes [B] carry everything while [A] carries the weapon. [B] doesn't argue."];
const HUNGRY = ["[A]'s stomach growls so loud that [A:he] checks behind [A:him] for whatever made the noise.", "[A] hasn't eaten since yesterday and has to sit down every few steps.",
  "[A] keeps patting [A:his] pockets for snacks that aren't there.", "[A] counts [A:his] snacks for the third time. There are still zero.", "[A] tightens [A:his] belt another notch and tells nobody.", "[A]'s hands are shaking. [A:He] sits on them so nobody notices.", "[A] drinks water until [A:his] stomach stops complaining. It doesn't work for long.", "[A] gets dizzy standing up too fast and has to wait it out.", "[A] describes [A:his] mom's cooking out loud, in detail, to nobody.", "[A] tries to sleep through the hunger. It doesn't let [A:him].", "[A] licks the inside of an empty wrapper, just in case.", "[A] is too hungry to keep up and falls behind, one slow step at a time.",
  "[A] smells food that isn't there and follows it for a while.", "[A] chews on a stick to remember what chewing feels like.", "[A]'s stomach makes a noise like a door creaking. [A] apologizes to it.", "[A] daydreams about a grilled cheese so hard [A:he] walks into something.", "[A] turns every pocket inside out and finds one raisin. It's a good raisin.", "[A] makes a list of every meal [A:he]'ll eat when this is over. It's a long list.", "[A] gets cranky and blames the weather, the arena, and [A:his] shoes.", "[A] looks at a rock for a little too long.", "[A] can't stop yawning. [A:His] body has decided to save energy without asking.", "[A] gets light-headed and leans on the nearest thing until it passes.", "[A] drinks a cup of water slowly and pretends it's soup.", "[A] hears someone unwrap a granola bar from very far away.", "[A] skips [A:his] afternoon plans to lie down and not move.", "[A] gets angry at a picture of food on a wrapper.", "[A] catches [A:himself] thinking about cafeteria pizza with real longing.", "[A]'s hands are cold even though it isn't cold.", "[A] sits down to save energy and then can't remember why [A:he] stood up.", "[A] rations half a cracker into four meals.", "[A] gets winded walking ten feet and has to pretend [A:he] stopped on purpose.", "[A] smells someone's cooking and has to walk the other way.", "[A] snaps at someone over nothing, then feels bad about it.", "[A] keeps checking the same empty bag like the snacks might grow back.", "[A] gets the shakes and has to sit until they stop.", "[A] would trade every weapon in the arena for one warm biscuit.", "[A]'s stomach growls in the middle of a quiet moment and everyone looks.", "[A] can't focus on anything except the word 'sandwich.'", "[A] lies flat on the ground and lets the hunger win the afternoon.", "[A] eats a mint from a coat pocket like it's a feast.", "[A] starts to feel the cold a lot more than anyone else.", "[A] tells [A:himself] dinner is coming. Nobody has said dinner is coming.", "[A] moves slower today. Everything takes two tries."];
const HUNGER = ["[A] collapses from hunger and exhaustion.", "[A] hasn't eaten in days. [A:He] lies down and doesn't get up.", "[A] runs out of everything at once.",
  "[A] has been running on adrenaline for three days. The adrenaline runs out.", "[A] sits down to rest, too hungry to get back up.", "[A] eats the last crumb in [A:his] pocket. It isn't enough.",
  "[A] sits down for a short rest. It turns into a long one.", "[A] gives [A:his] last granola bar away two days ago and finally pays for it.", "[A] gets too weak to stand and stops trying.", "[A] makes it one more day than anyone expected, and then not one more.", "[A] falls asleep hungry and doesn't wake up for the next round.", "[A] spends [A:his] last bit of strength looking for food and doesn't find any.", "[A] goes still in the middle of a sentence. [A:He] was saying something about pizza.", "[A] lies down in the sun for a minute. The minute doesn't end.", "[A] runs on empty for as long as anyone ever has. Then [A:he] runs out.", "[A] gets dizzy, sits down, and the Games move on without [A:him]."];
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
const cache = new Map(), byText = new Map();   // byText: an event's src (text only) back to its compiled line, for its tags
function compile(s){
  let c = cache.get(s); if (c) return c;
  const parts = s.split("|"), text = parts[0], spec = parts[1] || "", tags = Object.fromEntries(parts.slice(2).map(p => p.split("=")));   // text|spec|open=kind or need=kind
  const slots = [...new Set((text.match(/\[[A-D]/g) || []).map(m => m[1]))].sort();
  let vict = [], kill = [], cause = null;
  const m = spec && spec.match(/^([A-D]+)(?:<([A-D]+))?(?:=(.+))?$/);
  if (m) { vict = m[1].split(""); kill = m[2] ? m[2].split("") : []; cause = m[3] || null; }
  c = {s, text, slots, vict, kill, cause, other: slots.filter(k => !vict.includes(k) && !kill.includes(k)), open:tags.open || null, need:tags.need || null, group:tags.group || null, eat:tags.eat || null};
  cache.set(s, c); byText.set(text, c); return c;
}

function create(S, cast, opt = {}){
  const GEN = window.GENERIC || {bb:[], any:[], night:[]}, BD = GEN.bond;
  const R = rng(opt.seed || (opt.story ? 7 : 1 + Math.floor(Math.random() * 2147483646)));
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pk = a => a[Math.floor(R() * a.length)];
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wpick = (arr, w) => { const ws = arr.map(w); let r = R() * ws.reduce((s, x) => s + x, 0); for (let i = 0; i < arr.length; i++) if ((r -= ws[i]) <= 0) return arr[i]; return arr[arr.length - 1]; };
  const N = cast.length, NAMES = cast.map(c => c.name), T = {};
  for (const c of cast) T[c.name] = {name:c.name, g:c.g === "f" ? "f" : "m", d:c.d, str:c.str||5, wit:c.wit||5, luck:c.luck||5, hp:100, mood:"calm", weapon:0, kit:0, food:0, kills:0, alive:true, place:0, hungry:0, hungerShown:false};
  const RX = new RegExp("\\b(" + NAMES.slice().sort((a, b) => b.length - a.length).map(reEsc).join("|") + ")\\b", "g");
  // an event's text, and the template it came from (src: how act.js finds the line's staging, stage.js)
  const said = (t, map) => { const s = t.includes("|") ? compile(t).text : t; return {text:fill(s, map), src:s}; };   // a tagged line from a raw pool: compiled, so its |tags never show and it opens its thread (a bare text isn't, or it would replace its tagged twin in byText)
  const fill = (t, map) => smart(recount(t.replace(/\[([A-D])(?::(\w+))?\]/g, (m, k, f) => { const n = map[k]; return f ? (PR[T[n].g][f] || m) : n; }).replace(/\{corn\}/g, S.corn || "the Cornucopia"), N));
  const G = {S, T, NAMES, N, RX, sponsor: opt.sponsor && T[opt.sponsor] ? opt.sponsor : null, used:new Set(), fate:{}, day:0, ph:null, inject:[], bond:{}, met:{}, mourn:[], grudge:[], threads:[], knows:{}, inside:{},
    lies:[], wit:{}, owe:{}, pendingPower:null, powersUsed:new Set(), feastDone:false, nextArena:ri(2,3), story: opt.story && S.story ? S.story.slice() : null, storyIdx:0, place:N, since:[], winner:null, over:false};
  G.credits = G.sponsor ? 3 : 0;
  const alive = () => NAMES.filter(n => T[n].alive);

  /* ---- friendships and romances: G.bond[key] = {a, b, kind:"pal"|"love", lv} ---- */
  const key = (a, b) => a < b ? a + "\n" + b : b + "\n" + a, bondOf = (a, b) => G.bond[key(a, b)];
  const ties = n => Object.values(G.bond).filter(x => (x.a === n || x.b === n) && T[x.a].alive && T[x.b].alive).length;
  const close = x => !!x && (x.kind === "love" || x.lv >= 2);   // close enough to grieve, avenge, or refuse to fight
  // one romance per tribute, and only a couple or two per game
  const canLove = (a, b) => { const ls = Object.values(G.bond).filter(x => x.kind === "love"); return ls.length < Math.max(1, Math.round(N / 12)) && !ls.some(x => [a, b].includes(x.a) || [a, b].includes(x.b)); };
  // a line nobody has heard yet if possible; lines that say "bro" only go to two guys
  const line = (arr, ns) => { const ok = arr.filter(s => !/\|need=/.test(s) && (!/\bbro/i.test(s) || ns.every(n => T[n].g === "m"))), fresh = ok.filter(s => !G.used.has(s)), s = pk(fresh.length ? fresh : ok); G.used.add(s); return s; };   // payoff lines only play through payoff()

  /* ---- how stats tip the odds (5 is neutral) ---- */
  const lim = x => Math.max(.25, x);
  const vW = n => { const t = T[n]; return (t.hp < 25 ? 4 : t.hp < 50 ? 2 : 1) * (t.weapon ? .45 : 1) * (n === G.sponsor && t.kit ? .7 : 1) * lim(1.55 - .11 * t.str) * lim(1.45 - .09 * t.luck); };
  const envW = n => { const t = T[n]; return (t.hp < 25 ? 3 : t.hp < 50 ? 1.6 : 1) * lim(1.6 - .12 * t.wit) * lim(1.45 - .09 * t.luck); };
  const MOODFADE = {hopeful:4, wary:4, shaken:3, grieving:8}, feel = (n, m) => { T[n].mood = m; T[n].moodN = G.evN || 0; };   // events later, a mood fades to calm
  const kW = n => { const t = T[n]; return ({wary:1.3, shaken:.6, grieving:.6, hopeful:.8}[t.mood] || 1) * (t.weapon ? 3 : 1) * (t.hp > 60 ? 1.5 : t.hp < 30 ? .5 : 1) * (1 + .3 * t.kills) * (.35 + .13 * t.str) * (.8 + .04 * t.wit); };
  const findW = n => (T[n].wit + T[n].luck) / 10;
  const hurtW = n => lim(1.6 - .12 * T[n].luck);

  function makePhase(o){ const free = new Set(alive()); return Object.assign({kind:"events", free, startFree:free.size, forced:[], deaths:0, killRate:.6, reuse:false, bond:0, calm:0}, o); }
  function nextPhase(){
    const p = G.ph, n = alive().length;
    if (G.story) return nextStoryPhase();
    if (n <= 1) return {kind:"winner", label:"Victor", sky:"dawn", clock:[1860,1860]};
    if (!p) return makePhase({id:"bloodbath", label:"The Bloodbath", card:"Bloodbath", sky:"day", intro:S.open, lists:[[S.bb,3],[GEN.bb,1.2]], deaths:Math.min(n - 1, ri(Math.round(n * .08), Math.round(n * .16))), killRate:.8, calm:.3, bond:.15, clock:[480,570], zone:"corn"});
    if (p.kind === "events" && p.dayType) return {kind:"fallen", label:"The Fallen", sky:"dusk", list:G.since.splice(0), clock:[1170,1170]};
    if (p.kind === "fallen") return nightPhase();
    return dayPhase();
  }
  function powerPhase(base){
    const P = G.pendingPower, n = alive().length; G.pendingPower = null;
    const night = base.sky === "night";
    if (P.kind === "feast") { G.feastDone = true; return Object.assign(base, {tag:"The Feast", card:"The Feast", intro:S.feast.intro, sky:night ? "night" : "feast", lists:[[S.feast.ev,6],[S.any,1],[GEN.any,.4]], deaths:Math.min(ri(2,4), n - 2), killRate:.6, alert:false, zone:"corn", bond:.12, calm:0}); }
    const a = S.arenas[P.i];
    return Object.assign(base, {tag:"Gamemaker override", card:POWER[S.id][P.i], intro:a.intro, sky:night ? "night" : "event", lists:[[a.ev,6],[S.any,1],[GEN.any,.4]], deaths:Math.min(ri(2,4), n - 2), killRate:.35, alert:true, bond:.12, calm:0});
  }
  function dayPhase(){
    G.day++; const n = alive().length, day = G.day;
    const o = {id:"day-" + day, label:"Day " + day, card:"Day " + day, sky:"day", lists:[[S.day,1],[S.any,3],[GEN.any,1.3]], killRate:.6, clock:[540,1080], dayType:true, bond:day === 1 ? .4 : .3, calm:day === 1 ? .3 : 0};
    if (n <= 3) return makePhase(Object.assign(o, {tag:"The Finale", card:"The Finale", intro:S.finale, sky:"finale", deaths:n - 1, killRate:.9, reuse:true, alert:true, bond:.25, calm:0}));
    if (G.pendingPower) return makePhase(powerPhase(o));
    if (!G.feastDone && S.feast && day >= 3 && (n <= N * .46 || day >= 5)) { G.feastDone = true; return makePhase(Object.assign(o, {tag:"The Feast", card:"The Feast", intro:S.feast.intro, sky:"feast", lists:[[S.feast.ev,6],[S.any,1],[GEN.any,.4]], deaths:Math.min(ri(2,4), n - 2), killRate:.6, zone:"corn", bond:.12, calm:0})); }
    const free = [0, 1].filter(i => !G.powersUsed.has(i));
    if (free.length && day >= G.nextArena) { const i = free[0]; G.powersUsed.add(i); G.nextArena = day + ri(2,3); const a = S.arenas[i];
      return makePhase(Object.assign(o, {tag:"Arena event", card:POWER[S.id][i], intro:a.intro, sky:"event", lists:[[a.ev,6],[S.any,1],[GEN.any,.4]], deaths:Math.min(ri(2,4), n - 2), killRate:.35, alert:true, bond:.12, calm:0})); }
    // a gentle start, then the arena gets meaner from Day 3
    o.deaths = day >= 3 ? Math.max(1, Math.min(5, n - 2, Math.round(n * (.14 + R() * .14)))) : Math.max(1, Math.min(4, n - 2, Math.round(n * (.1 + R() * .13))));
    if (day === 1) o.deaths = Math.min(o.deaths, 2);   // Day 1 is for settling in
    if (day >= 12) o.deaths = Math.max(1, n - 2);
    return makePhase(o);
  }
  function nightPhase(){
    const m = alive().length, day = G.day || 1;
    const o = {id:"night-" + day, label:"Night " + day, card:"Night " + day, sky:"night", lists:[[S.night,2],[S.any,1.5],[GEN.night,1],[GEN.any,.6]], killRate:.55, bond:.35, deaths:m <= 3 ? 0 : Math.min(m - 2, 3, Math.round(m * R() * (day >= 2 ? .2 : .15))), clock:[1200,1740]};
    const ph = G.pendingPower ? makePhase(powerPhase(o)) : makePhase(o);
    // hunger: food keeps you going, otherwise you wear down (wits soften it)
    const starving = []; let signs = 0;
    for (const n of alive().sort((a, b) => T[a].hp - T[b].hp)) { const t = T[n];
      if (t.food > 0) { t.food--; t.hp = Math.min(100, t.hp + 10); t.hungry = 0; }
      else { t.hungry++; t.hp -= Math.round(ri(8,15) * lim(1.3 - .06 * t.wit));
        if (!t.hungerShown && (t.hp <= 0 || (t.hungry >= 2 && signs < 2))) { t.hungerShown = true; t.hp = Math.max(t.hp, 3); signs++;   // the sign comes first, the collapse later; two a night at most unless someone is about to drop
          ph.forced.push({...said(line(HUNGRY, [n]), {A:n}), who:[n], vict:[], by:[]}); }
        else if (t.hp <= 0) starving.push(n); } }
    for (const n of starving) { if (alive().length - ph.forced.length <= 1) { T[n].hp = 1; continue; }
      ph.forced.push({...said(line(HUNGER, [n]), {A:n}), who:[n], vict:[n], by:[], cause:"Hunger and exhaustion"}); }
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
  // Pick a template for the first test [lists, ok] that has an unused one; a line comes back only once every test is used up.
  // A thread a line opened (rumor, promise, grudge, no sleep) paid off by a need= line with the same people in the same slots.
  function payoff(ph, free, lethalOk){
    const lists = [...ph.lists, [GEN.any, 1], [GEN.night, 1]];
    for (const th of shuf(G.threads.filter(th => G.evN - th.ev >= 5 && Object.values(th.who).every(n => T[n].alive && ph.free.has(n))))) {
      const ts = lists.flatMap(([arr]) => (arr || []).map(compile)).filter(t => t.need === th.kind && t.slots.every(k => th.who[k] || free.length > 2)
        && (!t.vict.length || (lethalOk && ph.deaths >= t.vict.length)) && !G.used.has(t.s));
      if (!ts.length) continue;
      const t = pk(ts), map = {...th.who}, taken = new Set(Object.values(map));
      for (const k of t.slots) if (!map[k]) { const f = free.filter(n => !taken.has(n)); if (!f.length) return null; map[k] = pk(f); taken.add(map[k]); }
      const who = t.slots.map(k => map[k]); who.forEach(n => ph.free.delete(n)); G.used.add(t.s); G.threads.splice(G.threads.indexOf(th), 1);
      const victs = t.vict.map(k => map[k]); ph.deaths -= victs.length;
      return {...said(t.text, map), who, vict:victs, by:t.kill.map(k => map[k]), cause:t.kill.length ? null : (t.cause || (victs.length ? "Eliminated" : null)), paid:th.kind};
    }
    return null;
  }
  // Who is hiding where (its line put them "into" a zone, stage.js), so sealing a container on someone else gets them too.
  const HIDES = new Set(["corn", "toaster", "jar", "mug", "cup", "house", "bread"]);
  function hidden(e){
    for (const n of e.who) delete G.inside[n];   // showing up in a line means they came out
    const d = !G.story && window.STAGE && e.src && STAGE.get(e.src); if (!d) return;
    for (const st of d.steps) for (const it of st.into) { const n = e.who["ABCD".indexOf(it.slot)]; if (!n) continue;
      if (!e.vict.includes(n)) { if (HIDES.has(it.to)) G.inside[n] = it.to; continue; }
      if (!it.lid && it.to !== "toaster") continue;
      for (const [h, z] of Object.entries(G.inside)) if (z === it.to && T[h].alive && !e.vict.includes(h) && alive().length - e.vict.length > 1) {
        e.vict.push(h); e.text += ` ${h} was hiding in there too.`; delete G.inside[h]; } }
  }
  function choose(...tries){
    for (const reuse of [false, true]) for (const [lists, ok] of tries) {
      const opts = [];
      for (const [arr, w] of lists) { if (!arr || !arr.length || !w) continue; const c = arr.map(compile).filter(t => !t.need && ok(t) && (reuse || !G.used.has(t.s))); if (c.length) opts.push([c, w]); }
      if (!opts.length) continue;
      let r = R() * opts.reduce((s, o) => s + o[1], 0);
      for (const [c, w] of opts) if ((r -= w) <= 0) return pk(c);
      return pk(opts[opts.length - 1][0]);
    }
    return null;
  }
  const out = (ph, e) => { e.who.forEach(n => ph.free.delete(n)); return e; };
  // grief: someone close to this tribute just died
  // who knows a death: the people in its line, anyone the app saw nearby (G.saw), everyone after The Fallen, or whoever was told
  const knew = (a, v) => !!(G.knows[a] && G.knows[a].has(v)), learn = (a, v) => (G.knows[a] = G.knows[a] || new Set()).add(v);
  function mourn(ph){
    G.mourn = G.mourn.filter(m => T[m.a].alive);
    let m = G.mourn.find(m => ph.free.has(m.a) && knew(m.a, m.b));
    if (!m) { // nobody near them saw it: someone who knows can break the news
      for (const x of G.mourn) { const t = ph.free.has(x.a) && R() < .3 && [...ph.free].find(n => n !== x.a && n !== x.b && T[n].alive && knew(n, x.b));
        if (!t) continue;
        ph.free.delete(t); ph.free.delete(x.a); learn(x.a, x.b);
        let pool = TELLS;
        if ((G.fate[x.b]?.by || []).includes(t)) { const lie = R() < .5; pool = lie ? LIES : CONFESS;   // the killer is the messenger
          for (const g of G.grudge) if (g.a === x.a && g.b === t && g.c === x.b) g.lie = lie;
          if (lie) G.lies.push({liar:t, b:x.a, c:x.b, ev:G.evN || 0});
          if (!lie) feel(x.a, "wary"); }
        return {...said(line(pool, [t, x.a]), {A:t, B:x.a, C:x.b}), who:[t, x.a], vict:[], by:[]}; }
      return null; }
    G.mourn.splice(G.mourn.indexOf(m), 1);
    return out(ph, {...said(m.kind === "district" ? line(DISTRICT_GRIEF, [m.a, m.b]) : line(BD.grief[m.kind], [m.a, m.b]), {A:m.a, B:m.b}), who:[m.a], vict:[], by:[], bond:"grief"});
  }
  // a lie comes out: someone who saw the death tells the friend who really did it. Later it festers one of two ways, by what the liar has
  // done for them (owed, below): forgiveness, or anger that ends the friendship and frees revenge()
  function truth(ph){
    G.lies = G.lies.filter(l => T[l.b].alive && T[l.liar].alive);
    for (const l of G.lies) {
      if (l.found == null && (l.guilt || 0) < 2 && (G.evN || 0) - l.ev >= 2 && ph.free.has(l.b) && ph.free.has(l.liar) && R() < .3) {
        l.guilt = (l.guilt || 0) + 1; G.owe[l.liar + ">" + l.b] = (G.owe[l.liar + ">" + l.b] || 0) + 1; ph.free.delete(l.b); ph.free.delete(l.liar);
        const t = line(GUILT, [l.liar, l.b]);
        return {...said(t, {A:l.liar, B:l.b}), who:[l.liar, l.b], vict:[], by:[], ...(t.includes("food") ? {fx:{give:[l.b, "food"]}} : {}), guilt:1}; }
      if (l.found == null) {
        if ((G.evN || 0) - l.ev < 4 || !ph.free.has(l.b) || R() > .35) continue;
        const w = [...(G.wit[l.c] || [])].find(n => n !== l.b && n !== l.liar && T[n].alive && ph.free.has(n)); if (!w) continue;
        // what the liar has been to them: friend or more, times they saved them, a district partner, scenes shared (not counting the lie itself)
        const x = bondOf(l.liar, l.b), owed = (x ? x.lv + (x.kind === "love" ? 1 : 0) : 0) + 2 * (G.owe[l.liar + ">" + l.b] || 0) + (T[l.liar].d === T[l.b].d ? 1 : 0) + Math.min(2, Math.floor(((G.met[key(l.liar, l.b)] || 1) - 1) / 2));
        l.found = G.evN || 0; l.forgive = owed >= 3 || R() < owed / 4; feel(l.b, "shaken");
        ph.free.delete(w); ph.free.delete(l.b);
        return {...said(line(TRUTH, [w, l.b]), {A:w, B:l.b, C:l.c, D:l.liar}), who:[w, l.b], vict:[], by:[], truth:l.liar, owed};
      }
      if ((G.evN || 0) - l.found < 3 || !ph.free.has(l.b) || !ph.free.has(l.liar) || R() > .5) continue;
      G.lies.splice(G.lies.indexOf(l), 1); ph.free.delete(l.b); ph.free.delete(l.liar);
      const x = bondOf(l.b, l.liar);
      if (l.forgive) { feel(l.b, "hopeful"); return {...said(line(FORGIVE, [l.b, l.liar]), {A:l.b, B:l.liar, C:l.c}), who:[l.b, l.liar], vict:[], by:[], fx:{bond:[l.b, l.liar, x ? x.kind : "pal"]}, forgive:1}; }
      if (x) delete G.bond[key(l.b, l.liar)];   // the friendship is over, so nothing stops revenge
      for (const g of G.grudge) if (g.a === l.b && g.b === l.liar && g.c === l.c) g.lie = false;
      feel(l.b, "wary");
      return {...said(line(SEETHE, [l.b, l.liar]), {A:l.b, B:l.liar, C:l.c}), who:[l.b, l.liar], vict:[], by:[], seethe:1};
    }
    return null;
  }
  // revenge: a tribute catches up with whoever killed their friend
  function revenge(ph, free){
    G.grudge = G.grudge.filter(g => T[g.a].alive && T[g.b].alive);
    const g = G.grudge.find(g => knew(g.a, g.c) && !g.lie && free.includes(g.b) && (ph.reuse || free.includes(g.a)) && !bondOf(g.a, g.b));
    if (!g || R() < .4) return null;
    G.grudge.splice(G.grudge.indexOf(g), 1); ph.deaths--;
    return out(ph, {...said(line(BD.revenge, [g.a, g.b, g.c]), {A:g.a, B:g.b, C:g.c}), who:[g.a, g.b], vict:[g.b], by:[g.a], cause:null, bond:"revenge"});
  }
  // the last two are close: neither will do it, so one steps aside
  function lastTwo(ph, all){
    const x = all.length === 2 && bondOf(all[0], all[1]); if (!close(x)) return null;
    const go = wpick(all, vW), stay = all.find(n => n !== go), t = compile(line(BD.last[x.kind], all));
    ph.deaths--;
    return out(ph, {...said(t.text, {A:stay, B:go}), who:[stay, go], vict:[go], by:[], cause:t.cause, bond:"last"});
  }
  // a pair gets closer (friends can become more), or a new friendship or crush starts
  function bondEvent(ph, free){
    const bb = ph.id === "bloodbath";
    const ready = bb ? [] : Object.values(G.bond).filter(x => ph.free.has(x.a) && ph.free.has(x.b) && T[x.a].alive && T[x.b].alive);
    if (ready.length && R() < .75) {
      const x = wpick(ready, x => (x.kind === "love" ? 2 : 1) * (1 + ((G.evN || 0) - (x.last || 0)) / 4)), [A, B] = shuf([x.a, x.b]), turn = x.kind === "pal" && x.lv >= 2 && R() < .3 && canLove(A, B), kind = turn ? "love" : x.kind;
      return out(ph, {...said(line(turn ? BD.love.fromPal : BD[kind].up, [A, B]), {A, B}), who:[A, B], vict:[], by:[], fx:{bond:[A, B, kind]}, bond:turn ? "turn" : "up"});
    }
    // only a handful of friendships at a time, so the ones that exist get to grow
    if (Object.values(G.bond).filter(x => T[x.a].alive && T[x.b].alive).length >= Math.max(2, Math.round(alive().length / 4))) return null;
    const roomy = free.filter(n => ties(n) < 2), A = pk(roomy), Bs = roomy.filter(n => n !== A && !bondOf(A, n) && (bb || G.met[key(A, n)] || T[A].d === T[n].d));
    if (!Bs.length) return null;
    const met = Bs.filter(n => G.met[key(A, n)]), B = pk(met.length && R() < .85 ? met : Bs), love = !bb && G.met[key(A, B)] && R() < .3 && canLove(A, B);   // romance only after a shared scene; district partners are a fallback, not the default
    return out(ph, {...said(line(bb ? BD.pal.bb : love ? BD.love.start : BD.pal.start, [A, B]), {A, B}), who:[A, B], vict:[], by:[], fx:{bond:[A, B, love ? "love" : "pal"]}, bond:"start"});
  }
  function genEvent(ph){
    if (G.story) { if (!ph.forced.length) return null; ph.free.delete(ph.free.values().next().value); return ph.forced.shift(); }
    if (ph.forced.length) { const e = ph.forced.shift(); e.who.forEach(n => ph.free.delete(n)); return e; }
    const all = alive(), free = [...ph.free].filter(n => T[n].alive);
    if (!free.length || all.length <= 1) return null;
    const rush = ph.deaths > 0 && free.length <= ph.deaths;   // as many deaths left as tributes still to act: spend them now
    const m = BD && !rush && mourn(ph); if (m) return m;
    const tr = BD && !rush && truth(ph); if (tr) return tr;
    const py = !rush && R() < .45 && payoff(ph, free, ph.deaths > 0 && ph.startFree - free.length >= ph.calm * ph.startFree); if (py) return py;
    // the opening stretch of a calm phase has no deaths: the story starts before the killing does
    const calm = ph.startFree - free.length < ph.calm * ph.startFree;
    let lethal = ph.deaths > 0 && (rush || (!calm && R() < Math.min(1, ph.deaths / Math.max(1, free.length * .45))));
    if (lethal) {
      const wantKill = R() < ph.killRate;
      const s = BD && (lastTwo(ph, all) || (wantKill && revenge(ph, free))); if (s) return s;
      const fits = t => { const vc = t.vict.length, kc = t.kill.length, bc = t.other.length; if (!vc || vc > Math.min(free.length, all.length - 1, ph.deaths)) return false;
        return (ph.reuse ? all.length : free.length) >= vc + kc + bc && free.length >= vc + (ph.reuse ? 0 : kc + bc); };
      // the kind of death the sim wants comes first, even if its line has been used (more kill lines keep that rare)
      const t = choose([ph.lists, t => fits(t) && (wantKill ? t.kill.length > 0 : t.kill.length === 0)]) || choose([ph.lists, fits], [[[GEN.any,1],[GEN.night,1]], fits]);
      if (t) {
        const map = {}, taken = new Set(), killers = t.kill.length > 0;
        for (const k of t.vict) { const v = wpick(free.filter(n => !taken.has(n)), killers ? vW : envW); map[k] = v; taken.add(v); }
        const victs = t.vict.map(k => map[k]);
        const pool = () => { const f = free.filter(n => !taken.has(n)); return f.length ? f : all.filter(n => !taken.has(n)); };
        // same-district tributes are loyal, and friends and couples almost never turn on each other
        for (const k of t.kill) { const v = wpick(pool(), n => kW(n) * (victs.some(x => T[x].d === T[n].d) ? .25 : 1) * (victs.some(x => bondOf(x, n)) ? .08 : 1)); map[k] = v; taken.add(v); }
        for (const k of t.other) { const v = pk(pool()); map[k] = v; taken.add(v); }
        // a friend of the victim steps in, if they're around
        const k0 = map[t.kill[0]], sv = BD && !rush && k0 && victs.length === 1 && R() < .45 && free.find(n => !taken.has(n) && bondOf(n, victs[0]));
        if (sv) return out(ph, {...said(line(BD.save, [sv, victs[0], k0]), {A:sv, B:victs[0], C:k0}), who:[sv, victs[0], k0], vict:[], by:[], fx:{bond:[sv, victs[0], bondOf(sv, victs[0]).kind], hurt:[sv, 12]}, bond:"save"});
        const who = t.slots.map(k => map[k]); who.forEach(n => ph.free.delete(n));
        ph.deaths -= t.vict.length; G.used.add(t.s);
        return {...said(t.text, map), who, vict:victs, by:t.kill.map(k => map[k]), cause:killers ? null : (t.cause || "Eliminated")};
      }
    }
    // at the Feast the hungry go for the food first (eat=slot lines), and what they eat or pack away counts as food
    const feasting = S.feast && ph.lists.some(([arr]) => arr === S.feast.ev), starving = feasting ? free.filter(n => T[n].hungry || !T[n].food).sort((a, b) => T[b].hungry - T[a].hungry || T[a].food - T[b].food) : [];
    if (starving.length && R() < .8) {
      const t = choose([[[S.feast.ev,1]], t => t.eat && !t.vict.length && t.slots.length <= free.length]);
      if (t) { const map = {[t.eat]:starving[0]}, rest = shuf(free.filter(n => n !== starving[0])); t.slots.forEach(k => { if (!map[k]) map[k] = rest.shift(); });
        const who = t.slots.map(k => map[k]); who.forEach(n => ph.free.delete(n)); G.used.add(t.s);
        return {...said(t.text, map), who, vict:[], by:[], fx:{give:[map[t.eat], "food"], heal:[map[t.eat], 10]}}; }
    }
    const stale = Object.values(G.bond).some(x => T[x.a].alive && T[x.b].alive && ph.free.has(x.a) && ph.free.has(x.b) && (G.evN || 0) - (x.last || 0) > 14);   // not seen together for a while
    const b = BD && free.length > ph.deaths + 1 && (stale || R() < ph.bond) && bondEvent(ph, free); if (b) return b;
    const armed = free.find(n => T[n].weapon && !T[n].wUsed && G.evN - (T[n].wGot ?? G.evN) > 3);
    if (armed && free.length > 1 && R() < .6) { const B = pk(free.filter(n => n !== armed)); ph.free.delete(armed); ph.free.delete(B); T[armed].wUsed = 1;
      return {...said(line(WEAPONUSE, [armed, B]), {A:armed, B}), who:[armed, B], vict:[], by:[], wuse:armed}; }
    const aptitude = !rush && R() < .22 && free.find(n => Math.max(T[n].str, T[n].wit, T[n].luck) >= 8);
    if (aptitude) {
      const a = T[aptitude], best = Math.max(a.str, a.wit, a.luck);
      const combos = COMBO.filter(e => e.stats.every(stat => a[stat] >= 8) && !G.used.has(e.text));
      if (combos.length && R() < .65) {
        const e = pk(combos); G.used.add(e.text);
        return out(ph, {...said(e.text, {A:aptitude}), who:[aptitude], vict:[], by:[], ...(e.heal ? {fx:{heal:[aptitude,e.heal]}} : {})});
      }
      const pool = best === a.str ? APTITUDE.str : best === a.wit ? APTITUDE.wit : APTITUDE.luck;
      return out(ph, {...said(line(pool, [aptitude]), {A:aptitude}), who:[aptitude], vict:[], by:[]});
    }
    if (R() < .34) {
      const hurt = free.find(n => T[n].hp <= 65 && T[n].kit);
      if (hurt && R() < .6) { ph.free.delete(hurt); return {...said(line(KITUSE, [hurt]), {A:hurt}), who:[hurt], vict:[], by:[], fx:{heal:[hurt,50], use:[hurt,"kit"]}}; }
      const s = pk(STAT.filter(s => s.need.length <= free.length));
      if (s) {
        const A = wpick(free, s.hurt && s.hurt[0] === "A" ? hurtW : findW);
        const B = s.need.length > 1 ? wpick(free.filter(n => n !== A), s.hurt && s.hurt[0] === "B" ? hurtW : () => 1) : null;
        const map = {A, B};
        if (!(s.steal && !T[map.B][s.steal[2]])) {
          const who = s.need.split("").map(k => map[k]); who.forEach(n => ph.free.delete(n));
          const hurtAmt = s.hurt && Math.round(s.hurt[1] * lim(1.2 - .04 * T[map[s.hurt[0]]].str));
          return {...said(line(s.t, who), map), who, vict:[], by:[], fx:{give:s.give && [map[s.give[0]], s.give[1]], hurt:s.hurt && [map[s.hurt[0]], hurtAmt], heal:s.heal && [map[s.heal[0]], s.heal[1]], steal:s.steal && [map[s.steal[0]], map[s.steal[1]], s.steal[2]]}};
        }
      }
    }
    const sizes = [1,1,1,2,2,2,2,3,3,4], n = free.length, k = Math.min(n, pk(sizes));
    const fitsGroup = t => !t.group || free.filter(n => T[n].g === t.group).length >= t.slots.length;
    // now and then, a setup that can pay off later
    const t = (G.threads.length < 4 && R() < .2 && choose([[[GEN.any,1],[GEN.night,1]], t => t.open && !G.used.has(t.s) && t.slots.length <= n])) || choose([ph.lists, t => !t.vict.length && fitsGroup(t) && t.slots.length === k], [ph.lists, t => !t.vict.length && fitsGroup(t) && t.slots.length <= k], [ph.lists, t => !t.vict.length && fitsGroup(t) && t.slots.length <= n], [[[GEN.any,1]], t => !t.vict.length && fitsGroup(t) && t.slots.length <= n]) || compile("[A] keeps a low profile.");
    const group = t.group ? free.filter(n => T[n].g === t.group) : free;
    const fs = shuf(group.slice()), map = {}; t.slots.forEach((s, i) => map[s] = fs[i]);
    const who = t.slots.map(s => map[s]); who.forEach(n => ph.free.delete(n)); G.used.add(t.s);
    const toast = S.id === "tiny" && t.text.includes("Breakfast!"), ate = t.eat ? map[t.eat] : toast ? map.A : null;
    return {...said(t.text, map), who, vict:[], by:[], ...(ate ? {fx:{give:[ate,"food"]}} : {})};
  }

  /* ---- public API ---- */
  G.alive = alive;
  G.powerLabels = () => POWER[S.id] || ["Event 1", "Event 2"];
  G.fateText = n => { const f = G.fate[n]; if (!f) return T[n].alive ? "Alive" : ""; return f.by && f.by.length ? "Killed by " + f.by.join(" and ") : smart(f.cause || "Eliminated"); };
  G.clock = () => { const p = G.ph; if (!p) return "D1 08:00"; const [a, b] = p.clock; const f = p.startFree ? 1 - p.free.size / p.startFree : 1; const m = Math.round(a + (b - a) * Math.min(1, f)); const d = Math.floor(m / 1440), mm = m % 1440; return `D${(G.day + d) || 1} ${String(Math.floor(mm / 60)).padStart(2, "0")}:${String(mm % 60).padStart(2, "0")}`; };
  G.introText = t => smart(recount(t || "", N));
  G.debugEvent = (tpl, pool) => { const t = compile(tpl), map = {}; t.slots.forEach((k, i) => map[k] = pool[i]);   // app.js debug: one chosen line, filled with the people given
    return {...said(tpl, map), who:t.slots.map(k => map[k]), vict:t.vict.map(k => map[k]), by:t.kill.map(k => map[k]), cause:t.kill.length ? null : (t.cause || (t.vict.length ? "Eliminated" : null))}; };
  G.bondOf = bondOf;
  G.saw = (n, v) => { if (T[n] && T[n].alive) { learn(n, v); if (!(G.fate[v]?.by || []).includes(n)) (G.wit[v] = G.wit[v] || new Set()).add(n); if (/calm|hopeful/.test(T[n].mood)) feel(n, "shaken"); } };   // the app: n was in shot when v died
  // Next beat to play: {type:"card"|"event"|"fallen"|"winner", e?}
  G.next = () => {
    if (G.over) return null;
    if (G.inject.length) return {type:"event", e:G.inject.shift()};
    if (G.ph && G.ph.kind === "events") { const e = genEvent(G.ph); if (e) { hidden(e); return {type:"event", e}; } }
    G.ph = nextPhase();
    if (G.ph.kind === "winner") { G.over = true; G.winner = alive()[0]; return {type:"winner"}; }
    if (G.ph.kind === "fallen") { for (const n of alive()) for (const v of G.ph.list) learn(n, v); return {type:"fallen", list:G.ph.list}; }
    return {type:"card"};
  };
  // Consequences land when the line finishes typing.
  G.apply = e => {
    const fx = e.fx || {}; G.evN = (G.evN || 0) + 1;
    const tc = e.src && byText.get(e.src);
    for (const n of e.by) if (T[n].weapon) T[n].wUsed = 1;
    if (tc && tc.open) G.threads.push({kind:tc.open, who:Object.fromEntries(tc.slots.map((k, i) => [k, e.who[i]])), ev:G.evN});
    for (const a of e.who) for (const b of e.who) if (a < b) { G.met[key(a, b)] = (G.met[key(a, b)] || 0) + 1; const x = bondOf(a, b); if (x) x.last = G.evN; }
    for (const n of e.who) {
      if (fx.hurt?.[0] === n || fx.steal?.[1] === n || e.by.includes(n) && e.vict.length) feel(n, "wary");   // hurt, robbed, or just killed someone: watching their back
      else if (e.vict.length) feel(n, "shaken");
      else if (fx.heal?.[0] === n || fx.bond || fx.give?.[0] === n) feel(n, "hopeful");
    }
    for (const n of alive()) if (T[n].mood !== "calm" && G.evN - (T[n].moodN || 0) > MOODFADE[T[n].mood]) T[n].mood = "calm";
    if (fx.give) { const [n, it] = fx.give; T[n][it] += it === "food" ? 2 : 1; }
    if (fx.hurt) { const [n, d] = fx.hurt; T[n].hp = Math.max(5, T[n].hp - d); }
    if (fx.heal) { const [n, d] = fx.heal; T[n].hp = Math.min(100, T[n].hp + d); }
    if (fx.use) { const [n, it] = fx.use; T[n][it] = Math.max(0, T[n][it] - 1); }
    if (fx.steal) { const [a, b, it] = fx.steal; if (T[b][it]) { T[b][it]--; T[a][it]++; } }
    if (e.bond === "save") G.owe[e.who[0] + ">" + e.who[1]] = (G.owe[e.who[0] + ">" + e.who[1]] || 0) + 1;   // [A] saved [B]: B owes A
    if (fx.bond) { const [a, b, kind] = fx.bond, x = bondOf(a, b); if (x) { x.lv++; x.kind = kind; } else G.bond[key(a, b)] = {a, b, kind, lv:1, last:G.evN}; }
    if (fx.gift) { const [n, it] = fx.gift; if (it === "kit") T[n].hp = Math.min(100, T[n].hp + 50); else if (it === "food") { T[n].food += 2; T[n].hp = Math.min(100, T[n].hp + 10); } else T[n].weapon++; }
    for (const v of e.vict) {
      const t = T[v]; if (!t || !t.alive) continue;
      t.alive = false; t.place = G.place--;
      const sv = G.story ? (e.story.find(d => d[0] === v) || [])[1] : null;
      const killers = G.story ? (T[sv] ? [sv] : []) : e.by;
      G.fate[v] = {by:killers, cause:killers.length ? null : (G.story ? sv : e.cause), when:G.ph ? G.ph.label : ""};
      G.since.push(v); for (const n of e.who) learn(n, v);
      G.wit[v] = new Set(e.who.filter(n => n !== v && !killers.includes(n)));   // who saw it happen (G.saw adds the people in shot)
      // a close friend or partner grieves, and remembers who did it
      for (const x of Object.values(G.bond)) { const p = x.a === v ? x.b : x.b === v ? x.a : null;
        if (p && T[p].alive && !killers.includes(p)) { feel(p, "grieving"); G.mourn.push({a:p, b:v, kind:x.kind}); for (const k of killers) G.grudge.push({a:p, b:k, c:v}); } }
      if (!G.story) for (const p of alive()) {
        const mate = T[p];
        if (mate.d !== t.d || killers.includes(p) || G.mourn.some(m => m.a === p && m.b === v)) continue;
        if (R() < .25 + (mate.wit + t.wit + mate.luck) / 60) {
          feel(p, "grieving"); G.mourn.push({a:p, b:v, kind:"district"});
          for (const k of killers) G.grudge.push({a:p, b:k, c:v});
        }
      }
      for (const k of killers) { const kt = T[k]; kt.kills++; if (!G.story) { kt.hp = Math.max(5, kt.hp - ri(4,18)); if (t.weapon && !kt.weapon) { kt.weapon = 1; t.weapon = 0; } kt.food += t.food; t.food = 0; } }
    }
    for (const t of Object.values(T)) if (!t.weapon) { t.wGot = null; t.wUsed = 0; } else if (t.wGot == null) t.wGot = G.evN;   // when they got the weapon they hold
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
