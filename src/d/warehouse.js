// warehouse: directions for lines that name a place (format: src/stage.js)
STAGE.add("warehouse", {
"[A] climbs the paper towel tower and refuses to come down.": "at tvwall; A climb to towels ~sweat > .8 A sit ~star",
"[A] and [B] sit in the display hot tub. There's no water. They stay anyway.": "at hottub; close; A,B sit ~dots > .6 A,B laugh ~ha",
"[A] takes a loaf off the bakery rack and eats it right there.": "at bakery; A search > .35 A take food > .6 A eat food ~nom",
"[A] hides between the tire stacks and holds very still.": "at tires; A crouch ~dots",
"[A] watches nine TVs play the same nature show and learns nothing.": "at tvwall; A look ~dots > .6 A sit ~zz",
"[A] and [B] argue over which of the nine identical TVs is better.": "at tvwall; close; A,B talk ~bang > .6 A,B yell ~bang2",
"[A] shoves [B] off the top of the paper towel tower.": "at towels; close; A guard; B look > .4 A give ~bang; B fly to tvwall ~bang2 > .85 kill B",
"[A] eats a hot dog under a food court umbrella. It's the best meal of the Games.": "at foodcourt; A take food > .3 A eat food ~nom",
"[A] and [B] share one soda at the food court and don't make it weird.": "at foodcourt; close; A sip drink ~dots; B sip ~dots > .7 A,B look ~q",
"[A] waits at the receipt check. Nobody is checking receipts. [A] waits anyway.": "at exit; A stand ~dots > .6 A look ~q",
"[A] ambushes [B] at the receipt check.": "at exit; A guard; B walk to +40 > .45 A punch ~bang",
"[A] presses [A:his] face against the sheet-cake case for an hour.": "at bakery; A look ~heart",
"[A] falls asleep in the display hot tub.": "at hottub; A sleep ~zz",
});
