// finals: directions for lines that name a place (format: src/stage.js)
STAGE.add("finals", {
"[A] wades into the fountain and fishes out a handful of coins.": "at fountain; A search > .45 A take disc > .7 A brandish disc ~star",
"[A] runs laps of the stadium to calm down before the final.": "at stadium; face r; A run to +240 ~sweat > .55 face A l; A run to -240 ~sweat",
"[A] and [B] wait at the bus stop. The bus isn't coming. It was never coming.": "at bus; A,B stand ~dots > .6 A,B look ~q",
"[A] dozes off sitting up outside the lecture hall. Out of habit.": "at hall; A sit ~zz",
"[A] checks the clock tower, does the math, and starts panicking.": "at hall; A look ~q > .5 A scared ~bang2",
"[A] buys the last coffee at the student union and drinks it in front of everyone.": "at union; A take drink ~star > .5 A sip drink ~star",
"[A] and [B] reach for the last coffee at the student union. Only [A] gets to drink it.": "at union; close; A tug drink ~bang; B tug ~bang > .5 A swing drink ~bang > .78 A sip drink",
"[A] sneaks into the science building and steals a single beaker.": "at science; A sneak to +60 ~sweat > .6 A brandish bottle ~star",
"[A] and [B] stare at the satellite dish on the science building, waiting for a signal.": "at science; A,B look ~q",
"[A] and [B] sit in the empty stadium and cheer for nobody.": "at stadium; A,B sit ~dots > .5 A,B cheer ~star",
"[A] sleeps on the edge of the fountain.": "at fountain; A sleep ~zz",
"[A] waits at the bus stop all night. Still no bus.": "at bus; A sit ~zz",
});
