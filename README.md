# Bye Hunger Games

Put your friends in a Hunger Games-style arena and watch it play out live, through an amber CRT surveillance terminal. They team up, fall for each other, betray each other and get picked off one by one, until one is left.

**Play it:** https://hungry.scurhates.me

![A game in progress: the live transcript on the left, the tracking camera and the tribute roster on the right](docs/play.jpg)

## What's in it

- **10 arenas**, each with its own painted scene and its own events: Two Inches Tall, The Floor Is Lava, Dinosaur Island, The Group Chat, Haunted Mansion, Pirate Seas, Finals Week, Thanksgiving Dinner, Warehouse Store Saturday and The DMV.
- **Hardly a repeat.** Every arena has about 140 lines of its own on top of about 140 shared ones, and a game uses every line that fits before it brings one back.
- **Your own tributes.** Rename them, sort them into districts (teams), set he or she, and give them stats: STR wins fights, WIT dodges accidents, LUCK finds gear. Teammates rarely turn on each other.
- **Friendships and romances** that grow over a game. Close friends and couples protect each other, grieve when one of them falls and sometimes take revenge. If the last two can't bring themselves to fight, one of them steps aside.
- **People act out every line.** Hugs, arguments, naps, snack breaks, phone scrolling, climbs, leaps, fights and falls, each with a little pop-up beside the name (zZ, nom, !!, a heart). Whatever they're holding shows up in red, the one colour that isn't amber, and every weapon has its own look and its own move: knives stab, swords and axes slash, spears thrust, bows shoot, and bats, pans, trays, oars and bags swing.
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
| E | Export your tributes to a file (`bhg-tributes.json`) |
| I | Import a tributes file, replacing the current list |
| P | Play (Enter also works from the arena list) |

The bottom row holds the sponsor, mode, speed and auto settings: click one to change it. Tributes and settings are saved in your browser. To take your tributes to another browser or device, export them with E and import the file there with I.

**During a game**

| Key | What it does |
|---|---|
| Enter or → | Finish the line being typed, then go to the next one. With auto off, this is how the story moves |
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

What people act out comes from `RULES` in `src/act.js`, where the first pattern that matches the line wins, so a line with a new kind of action may need a pattern there (a line nothing matches is played as a chat, or as a look around for someone on their own). A weapon or other thing the line names (a bow, a frying pan, a tray) goes into the hands of the people in it in order, starting with `[A]`, or with the killer in a deadly line.

To add an arena, make a `src/s/<id>.js` and give it a `<script>` tag in `index.html`, paint it in `src/arenas.js` with `SCENE.add`, and add its two Gamemaker button labels to `POWER` in `src/sim.js`.
