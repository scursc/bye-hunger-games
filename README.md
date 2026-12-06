# Bye Hunger Games

Put your friends in a Hunger Games-style arena and watch it play out live, through an amber CRT surveillance terminal. They team up, fall for each other, betray each other and get picked off one by one, until one is left.

**Play it:** https://hungry.scurhates.me

![A game in progress: the live transcript on the left, the tracking camera and the tribute roster on the right](docs/play.jpg)

## What's in it

- **10 arenas**, each with its own painted scene and its own events: Two Inches Tall, The Floor Is Lava, Dinosaur Island, The Group Chat, Haunted Mansion, Pirate Seas, Finals Week, Thanksgiving Dinner, Warehouse Store Saturday and The DMV.
- **Hardly a repeat.** Every arena has about 140 lines of its own on top of about 140 shared ones, and a game uses every line that fits before it brings one back.
- **Your own tributes.** The list starts empty: press N to add tributes (the games need at least 4; Original Story mode brings its own 24). Rename them, sort them into districts (teams), set he or she, and give them stats: STR wins fights, WIT dodges accidents, LUCK finds gear. Teammates rarely turn on each other.
- **Friendships and romances** that grow over a game. Close friends and couples protect each other, grieve when one of them falls and sometimes take revenge. If the last two can't bring themselves to fight, one of them steps aside.
- **People act out every line.** Hugs, arguments, naps, snack breaks, phone scrolling, climbs, leaps, fights and falls, each with a little pop-up beside the name (zZ, nom, !!, a heart). Whatever they're holding shows up in red, the one colour that isn't amber, and every weapon has its own look and its own move: knives stab, swords and axes slash, spears thrust, bows shoot, and bats, pans, trays, oars and bags swing.
- **Lines play out for real in Two Inches Tall.** Every line that arena can show is staged by hand: a bottle cap held up as a shield, two people tugging on a grain of rice until one lifts it overhead, someone soaking in a bottle-cap hot tub, a tribute knocked into the sugar bowl before the lid goes on. The other arenas still use the general rules for now.
- **Loot and drops.** Supplies lie around the Cornucopia at the start and get picked up by whoever finds them. A fallen tribute drops what they were holding: the killer takes it, or someone nearby walks over for it.
- **Scenes wrap up.** When the story moves on, the people in the last scene keep going while the camera leaves, then finish with a cheer, a wave or a walk away.
- **A look for everyone.** Each tribute wears an accessory: a top hat, viking horns, nose glasses, a beard, a bow tie, wings, a pool floatie and more. It's picked from the name, so the same tribute always looks the same; choose one yourself on the Advanced screen.
- **Instant replay.** Press ← to watch the last thing that happened again.
- **You watch it happen.** Nobody gets marched to the middle of the screen: the camera pans across the arena to wherever the next thing is already going on. When that can't work (someone in it is on screen and the rest are far away), the feed cuts to another camera through a burst of static.
- **The arena is alive.** Everyone else gets on with their day: they wander about, pair up with friends to chat, joke, dance, play catch, share a snack or start an argument, and at night most of them fall asleep. They step aside to keep the middle of the shot clear.
- **A slow start.** The Bloodbath is a scramble for supplies before it's a fight, and Day 1 is for settling in. The arena gets meaner from Day 3.
- **A sponsor** with three parachutes (a kit, a weapon or food) and **Gamemaker** buttons for each arena's two big events and the Feast.
- **Auto on or off.** The story plays itself, or turn auto off and move it along one line at a time with Enter.
- **The original story.** Finals Week can replay it from start to finish.

![The home screen: the arena list, the tribute table and the options](docs/home.jpg)

## Controls

**Home screen**

| Key | What it does |
|---|---|
| Tab or ← → | Switch between the arena list and the tribute table |
| ↑ ↓ | Pick an arena, or a tribute |
| ← → | Pick a column: district, name, sex, STR, WIT, LUCK |
| Enter | Edit the selected cell: arrows change it, Enter when done. On a name, type the new one |
| N, Del | Add a tribute, remove one |
| S | Shuffle the stats |
| T | Shuffle the teams (same team sizes) |
| R, R | Set every stat back to 5 |
| A | Auto on or off |
| O | Advanced: pick each tribute's accessory (left on random, the name picks it), export and import. O or Esc goes back |
| E | On the Advanced screen: export your tributes to a file (`bhg-tributes.json`) |
| I | On the Advanced screen: import a tributes file, replacing the current list |
| P | Play (Enter also works from the arena list) |

The bottom row holds the sponsor, mode, speed and auto settings: click one to change it. Tributes and settings are saved in your browser. To take your tributes to another browser or device, open Advanced with O, export them with E and import the file there with I.

**During a game**

| Key | What it does |
|---|---|
| Enter or → | Finish the line being typed, then go to the next one. With auto off, this is how the story moves |
| ← | Replay the last thing that happened (← again stops it) |
| A | Auto on or off |
| Space | Pause |
| 1, 2, 4 | Speed |
| N | Skip to the end of the current phase |
| K, W, F | Send your sponsored tribute a kit, a weapon or food (three per game) |
| 7, 8, 9 | Gamemaker: the arena's two events, or the Feast |
| M | Make the camera bigger |
| PgUp, PgDn | Scroll back through the transcript |
| Esc, Esc | Back to the home screen |

When the game ends, Enter goes home and R runs it back with the same tributes.

## Running it

There's no build step and no server: open `index.html` in a browser. It works straight from disk; the fonts come from Google Fonts. To host it, serve the folder with any static file server.

URL options, mostly for testing: `?auto` starts a game right away, `?arena=lava` picks the arena, `?seed=7` makes a game repeatable, `?speed=4` sets the speed and `?raw` turns off the CRT glass.

## How it's built

Plain JavaScript with no dependencies, loaded as classic scripts because ES modules don't load from `file://`. Everything is drawn as text on a character grid in one canvas, then shown through a WebGL CRT shader.

| File | What it does |
|---|---|
| `src/sim.js` | The simulation: phases, events, deaths, stats, sponsors, friendships. No DOM |
| `src/s/*.js` | The event text: one file per arena, plus `generic.js` shared by all of them |
| `src/cast.js` | The default tributes and the saved roster |
| `src/act.js` | Reads each event and decides what everyone in it acts out (`RULES`), what they hold (`ITEMS`) and the pop-up beside their name |
| `src/stage.js`, `src/d/*.js` | Hand-directed staging: what each line acts out, step by step (see below). One file per arena plus `generic.js` |
| `src/tty.js` | Text, boxes, bars, banners and pixel icons on the character grid |
| `src/scene.js`, `src/arenas.js` | The arena paintings, read back as text, and the people in them (every pose is in `POSE` and every held thing in `GEAR`, in `scene.js`) |
| `src/crt.js` | The curved CRT glass the picture is shown through |
| `src/app.js` | The home and play screens, the camera (pans, framing), staging and walking, background life, and the controls |

`classic.html` is the first version of the app. It's kept around and still playable.

### Writing events

Events are plain strings in `src/s/`. `[A]` to `[D]` stand for tributes, and `[A:he]`, `[A:him]`, `[A:his]`, `[A:himself]`, `[A:He]` and `[A:His]` become the right pronouns. A deadly event ends with `|B<A` (A kills B) or `|A=cause` (A is out, for that reason):

```js
"[A] splits [A:his] last granola bar with [B].",
"[A] sneaks into [B]'s hiding spot in the middle of the night.|B<A",
"[A] goes looking for a snack at 3 AM and doesn't come back.|A=3 AM snack run"
```

Friendship and romance lines live in `GENERIC.bond` in `generic.js`.

**The rule: a line says only what the screen can show.** It may name the arena's painted landmarks, things people find, carry or bring (at the right size for the arena), the people in the scene, and a hazard that's on screen right then. Nobody unseen acts (no giant finger, no "someone wants toast"): a tribute pulls the lever. Every verb is shown: a run goes somewhere, a hit lands on someone, and a victim goes down when the blow lands. A line that can't be shown gets rewritten or cut. Shared lines (`generic.js`, the status lines in `sim.js`) play in every arena, so they name no places at all.

What people act out comes from `RULES` in `src/act.js`, where the first pattern that matches the line wins, so a line with a new kind of action may need a pattern there (a line nothing matches is played as a chat, or as a look around for someone on their own). A weapon or other thing the line names (a bow, a frying pan, a tray) goes into the hands of the people in it in order, starting with `[A]`, or with the killer in a deadly line.

A line can also be directed by hand in `src/d/`, keyed by the exact template text. The direction is a set of steps split by ` > `; every step after the first starts with how much of the line has been typed (0 to 1). Inside a step, clauses split by `;`:

```js
"[A] grabs a bottle cap to use as a shield.": "A search > .35 A shield disc ~bang",
"[A] and [B] fight over a single grain of rice. [A] wins it, but at what cost.": "close; A tug rice ~bang; B tug - ~bang > .6 A lift rice ~star; B cry ~tear",
"[A] uses a bottle cap as a hot tub.": "A soak ~zz; set cap@A",
```

- `A,B pose [thing|-] [~popup]`: a pose from `POSE` and a held thing from `GEAR` (both in `scene.js`); `-` empties the hands, and leaving the thing out keeps the last one
- `set piece@A[+20] [back]`: puts a set piece from `SETS` in `scene.js` (a bottle cap, a thimble, a tent) on the ground beside someone, behind them with `back`
- `into B corn lid`: B goes into something and out of sight: a zone's opening (`in` on the zone in `arenas.js`, like the sugar bowl or the mug), `set` (the line's set piece), `down` (a ditch), or off the counter. A victim tumbles, anyone else hops in; `lid` puts a lid on after
- `at zone` stands them at one of the arena's places, `face l|r` turns them all one way, `close` packs them together, `fall kind` picks how someone goes down
- `A run to mug` (also `walk`, `carry <thing>`, `push <set piece>`, `ride <thing>`, `climb`, `fly`): A goes somewhere and is seen getting there. The place is a zone, a person (`to B`: right up to them, so a push or a charge connects), `+200`/`-200` (that far the way they face), `up150` (up the side of what they're at), or `off` (out of the shot). `B chase A` runs after someone who's moving in the same step
- `A throw orb at B`: a strike aimed at someone; a throw flies all the way to them. Strikes play once. A victim goes down when it lands, anyone else flinches. `kill B` drops someone at that step (an accident)
- `haz paw@A` / `haz toast [bread]` / `haz burner`: one of the arena's hazards acts (Two Inches Tall: Biscuit's paw, the toaster, the stove; also `vac@A`, `cat@A`, `vacgo`, `catgo`, `coat@A` for frosting; Dinosaur Island: `raptor@A` pounces, `rex@A` bites (T. rex event only), `neck` dips the long neck down to eat). Hazards are painted in orange, and a victim of `raptor`/`rex` goes down when it's reached, not when the text gets there

A line with a direction ignores `RULES`.

**Checking lines** (`tools/`, needs Node and Python Playwright):

- `node tools/linecheck.js [arena] [--brief]` reads every line a game can show and lists what breaks the rule: things a line names that aren't painted in that arena (`tools/things.js` lists what is, per arena, and from which places it's seen), things named outside the Gamemaker event they belong to, landmarks named from a place they can't be seen from, a creature that kills without being shown doing it, "something grabs [A]" actors nobody sees, and one object (a rope, a tarp, a phone being fought over) handed out to several people at once. Run it after writing lines; it exits 1 while anything's listed
- `python tools/zoneshots.py <arena> <out>` films every place in an arena with the people hidden, to check what actually reads on screen before listing it in `things.js`
- `python tools/stageshots.py <out.png> <arena> <lines.txt> [fractions]` plays chosen lines in a real game and films each one (`#ev0 `, `#ev1 `, `#feast ` in front of a line plays it in that event)
- `python tools/reline.py <table.py>` rewords lines and changes their directions in `src/s` and `src/d` together

To add an arena, make a `src/s/<id>.js` and give it a `<script>` tag in `index.html`, paint it in `src/arenas.js` with `SCENE.add`, and add its two Gamemaker button labels to `POWER` in `src/sim.js`.
