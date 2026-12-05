// haunted: directions for lines that name a place (format: src/stage.js)
STAGE.add("haunted", {
"[A] pulls the axe off a suit of armor.": "at armor; A search > .4 A take axe > .7 A brandish axe ~star",
"[A] plays one note on the pipe organ. Every door in the house slams.": "at organ; A sit > .5 A scared ~bang2",
"[A] and [B] dance alone in the ballroom while the chandelier sways along.": "at ballroom; close; A,B dance ~note",
"[A] tries the front doors. They're locked from the outside.": "at doors; face r; A tug - ~bang > .7 A scared ~bang2",
"[A] stands perfectly still in the armor gallery and swings at [B] as [B] walks past.": "at armor; A guard ~dots; B walk to +80 > .5 A swing axe ~bang",
"[A] waters a dead plant in the conservatory. It stays dead.": "at conservatory; A take bottle > .4 A give bottle ~dots > .8 A look ~q",
"[A] and [B] hide among the dead plants in the conservatory.": "at conservatory; close; A,B crouch ~sweat",
"[A] watches the rocking horse rock by itself and leaves the nursery very quickly.": "at nursery; A look ~bang2 > .6 A run to -260 ~sweat",
"[A] hides in the coat closet and holds very still.": "at closet; A crouch ~dots",
"[A] puts on a coat from the coat closet. It's warm, like someone just took it off.": "at closet; A search > .4 A take cloth > .7 A scared ~bang2",
"[A] waltzes [B] across the ballroom and lets go at the worst possible moment.": "at ballroom; close; A,B dance ~note > .55 A shove ~bang",
"[A] sleeps on the nursery floor next to the crib. The doll watches.": "at nursery; A sleep ~zz",
"[A] sleeps on the rug by the front doors, just in case they open.": "at doors; A sleep ~zz",
});
