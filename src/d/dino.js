// dino: directions for lines that name a place (format: src/stage.js)
STAGE.add("dino", {
"[A] crosses the rope bridge one shaky step at a time.": "at bones; face r; A walk to bridge ~sweat > .85 A look ~dots",
"[A] searches the ranger station and finds a radio. It only plays static.": "at ranger; A search > .45 A take phone > .7 A phone ~q",
"[A] floats in the pool under the waterfall to wash off the tar.": "at falls; A soak ~star",
"[A] and [B] sneak past the torn-open raptor paddock.": "at paddock -160; face r; A sneak to +260 ~sweat; B sneak to +260 ~sweat",
"[A] sits inside the ribcage of the giant fossil and calls it a fort.": "at bones; A sit ~star",
"[A] pulls a bone off the giant fossil and swings it at [B]. It still works.": "at bones; A take club; B look > .45 A swing club ~bang",
"[A] warms [A:his] hands over the steam vents, then [A:his] face, then regrets it.": "at vents; A crouch ~dots > .6 A flinch ~bang2",
"[A] and [B] try to tip the jeep back over. It stays on its side.": "at ranger; close; A,B lift ~sweat > .7 A,B look ~dots",
"[A] and [B] hide behind the waterfall. It's very loud back there.": "at falls; close; A,B crouch ~sweat",
"[A] sleeps next to the steam vents. It's the warmest night of the Games.": "at vents; A sleep ~zz",
});
