// What linecheck.js accepts a line naming. Patterns match the end of a noun phrase ("the old jeep" matches jeep); plurals are automatic.
// arenas[id]: things painted so they READ at play framing (checked with tools/zoneshots.py), each with the zones it's seen from
//   ([] = seen from anywhere). Only list a thing after looking at it in a zone shot. Extra entries in the list:
//   "ev0"/"ev1"          it only exists during that Gamemaker event
//   "haz:kind:when"      a line naming it must run `haz kind` when the line matches `when` (a regex, or "kill" = the line kills),
//                        so it's seen doing what the line says (the arena's live() draws the haz). Running it brings it into any shot.
module.exports = {
  // not things: time, ideas, people, body parts, sounds, weather...
  ok: /hours?|minutes?|seconds?|day|night|morning|evening|time|turn|way|plan|idea|rules?|name|nickname|side|end|rest|top|bottom|middle|edge|half|whole|lot|bit|kind|sort|thing|everything|nothing|something|anything|one|ones|other|others|game|games|round|place|spot|chance|fight|look|word|words|joke|story|secret|truth|lie|promise|bet|deal|score|point|count|lead|team|alliance|careers?|group|pack|crowd|rest|tributes?|everyone|nobody|somebody|people|person|friends?|enemy|mom|dad|life|death|luck|courage|attention|question|answer|silence|sound|noise|voice|song|scream|breath|nerve|tears?|sweat|blood|hands?|arms?|legs?|feet|foot|head|heads|face|eyes?|ears?|nose|mouth|teeth|back|neck|shoulders?|knees?|ankles?|fingers?|hair|stomach|heart|mind|dark|darkness|light|shade|air|wind|weather|heat|cold|smell|view|first|last|second|third|next|own|best|worst|right|left|first aid|pulse|step|steps|move|trip|walk|run|nap|sleep|dream|meal|snack|feast|cornucopia|arena|gamemakers?|sponsors?|parachutes?|cannon|anthem|size|glow|effort|reason|distraction|location|length|thousand|picture|selfie|taste|echo|splash|sunburn|hike|group hike|caveman|throne|fort|moment|list|news|chat|trick|favor|feelings|message|hunger|countdown|chaos|rumor|argument|accident|rematch|distance|friendship|attitude|optimism|drama|grudge|adrenaline|routine|speech|decision|response|discovery|stories|position|impression|power|error|number|totals|combination|act|instructions|today|years|century|afternoon|reason|part|parts|pair|location|supplies|stash|drop site|site|letters|windbreak|tally mark|mark|current|weapon|circle|hot tub|tub|kevin|raft|battery|headfirst|field guide|field|someone|anyone|you|admins?|grammar|correction|crime|symbol|resistance|suspense|context|history|autocorrect|link|typo|username|recipe|review|paragraph|oath|war|sentence|nickname/,
  // carried props the directions hand to people (scene.js GEAR + what lines call them)
  held: /fossil bone|palm frond|frond|raisins|shoe|jeep door|field guide|guide|flare|granola bar|ration bar|bar|wrapper|steak|jar|juice box|juice|sock|binoculars|satellite phone|can|bug spray|trail mix|mango|parachute|cape|leaf|hat|net|mosquito net|fruit|log|bamboo|coconuts?|first-aid kit|knife|knives|machete|sword|spear|axe|club|stick|branch|pan|tray|paddle|bag|backpack|bow|arrows?|rock|stone|food|water|bottle|canteen|drink|snack|kit|medkit|bandages?|rope|tarp|blanket|sleeping bag|map|phone|radio|flashlight|torch|card|ticket|note|letter|book|pen|pencil|box|cup|mug|plate|orb|tooth|egg|fruit|berries|berry|meat|fish|coconut|shell|pillow|slice|nuggets|fries|plate/,
  noun: /fern|crate|egg|cliff|jeep/,
  arenas: {
    dino: {   // checked in zoneshots 2026-12-06
      "supply crates?|crates?|drop crate|drop": ["corn", "beach"],
      "ferns?|fern grove|grove|pile of ferns|fern stalk": ["ferns"],
      "long neck|brachiosaurus": ["ferns", "nest", "haz:neck:leans? down|eats? over|dips?|tolerates|pet"],
      "raptors?|raptor paddock|raptor call": ["paddock", "haz:raptor:kill"],
      "paddock|paddock fence|fence|raptor fence|hole": ["paddock"],
      "t|rex|t-rex": ["ev1", "corn", "tar", "ferns", "haz:rex:kill"],
      "dinosaurs?": ["ferns", "nest", "paddock"],
      "eggs?|dinosaur egg|nest": ["nest"],
      "cliffs?|cliff ledge|ledge|rock face": ["cliff"],
      "waterfall|falls|pool|waterfall pool": ["falls"],
      "fossil|giant fossil|skull|spine|ribs|ribcage|bones?|fossil bone": ["bones"],
      "rope bridge|bridge|ravine": ["bridge"],
      "ranger station|station|hut|jeep|tipped-over jeep|radio mast|mast|safety poster|door": ["ranger"],
      "steam vents?|vents?|steam": ["vents"],
      "volcano": ["tar", "ferns", "nest", "cliff", "vents"],
      "lava|lava flow|flow|eruption": ["ev0", "tar", "ferns", "nest", "cliff"],
      "ash|ash cloud": ["ev0"],
      "palms?|palm trees?|palm tree": ["beach", "corn", "falls"],
      "tar pits?|tar|tar pit|pit|puddle": ["tar"],
      "beach|sand|ocean|sea|waves|waterline": ["beach"],
      "island|jungle|trees|treeline|sky|stars|ground|dirt": [],
    },
    chat: {   // checked in zoneshots 2026-12-06. The zone strip names the place the camera is at, so a zone's own name reads there
      "chat|group chat|main chat|messages?|posts?|message bubbles?|bubbles?|notifications": [],
      "reply thread|thread|reply": ["reply"],
      "polls?|votes?|options?|poll results|results": ["poll"],
      "pinned message|pinned post|pin": ["corn"],
      "voice memos?|memos?": ["voice"],
      "side chat": ["side"],
      "memes?": ["meme"],
      "typing bubble|typing dots|dots": ["typing"],
      "reactions?|thumbs-up|thumbs-down reaction|skull|emojis?|crying emoji|hearts?": ["react"],
      "photo dump|photos?|pictures?|blurry photos?|selfie": ["photos"],
      "read receipts?|faces": ["seen"],
      "deleted messages?|gray line": ["deleted"],
      "sticker pile|stickers?|frog sticker|frog|sunflower sticker|gifs?|cat gif": ["stickers"],
      "unread messages|badge|jump-to-latest arrow": ["unread"],
      "mom's first message|first message": ["ev0"],
      // only ever talked or posted about, never shown as being there
      "group photo|profile picture|restaurant|place|sushi|cereal|burger place|movie|alarm|video call|member list|word game|list": [],
    },
  },
};
