// dmv: directions for lines that name a place (format: src/stage.js)
STAGE.add("dmv", {
"[A] feeds a dollar into the broken vending machine, then kicks it until a bag drops.": "at vending; face r; A give card > .4 A shove ~bang > .75 A take food ~star",
"[A] leans on the test car and waits an hour for an instructor who never comes.": "at testcar; A stand ~dots > .6 A look ~q",
"[A] practices the cone course on foot and still hits a cone.": "at cones -260; face r; A run to +170 ~sweat > .72 A trip ~bang2",
"[A] smacks [B] at the water fountain while [B] is bent over for a sip.": "at fountain; close; B sip; A guard > .45 A punch ~bang",
"[A] blinks in the license photo. [A:he] has to live with it for eight years.": "at photo; A sit ~dots > .5 A flinch ~bang2 > .8 A look ~q",
"[A] and [B] squeeze into the same license photo. Only [B]'s ear makes it.": "at photo; close; A,B stand ~star > .6 B look ~q",
"[A] copies [B]'s written test. [B] got a 40.": "at tests; A,B sit ~dots > .55 A look ~q > .8 A cry ~tear",
"[A] slips through the EMPLOYEES ONLY door and comes back with a donut.": "at breakroom; A sneak to +70 ~sweat > .6 A take food ~star > .8 A eat food ~nom",
"[A] catches [B] eating the break room donuts and settles it with the coffee pot.": "at breakroom; B eat food ~nom; A guard ~bang > .45 A swing drink ~bang",
"[A] drinks from the water fountain for a full minute. The line behind [A:him] is [B].": "at fountain; A sip ~dots; B look ~q > .7 B yell ~bang",
"[A] and [B] each claim a flag post at the cone course and won't share.": "at cones; A,B guard ~bang",
"[A] stares through the glass doors at the outside world for a while.": "at lot; face r; A look ~dots",
"[A] sleeps against a tire of the test car.": "at testcar; A sleep ~zz",
"[A] fails parallel parking, then regular parking.": "fall collapse; at cones; A think ~dots > .5 A scared ~bang2 > .85 kill A",
"[A] parallel parks in the test lot, straight into the building.": "fall collapse; at testcar; A walk to -270 ~dots > .72 A flinch ~bang2 > .86 kill A",
});
