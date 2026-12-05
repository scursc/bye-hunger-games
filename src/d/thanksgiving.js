// thanksgiving: directions for lines that name a place (format: src/stage.js)
STAGE.add("thanksgiving", {
"[A] eats a whole pie on the stairs, straight out of the tin.": "at stairs; A take food > .3 A eat food ~nom",
"[A] falls asleep on the rug by Grandpa's recliner. Nobody dares wake [A:him].": "at recliner; A sleep ~zz",
"[A] and [B] hide in the coat pile until dessert.": "at coats; close; A,B crouch ~dots",
"[A] grabs a cold drink from the garage fridge.": "at garage; A search > .4 A take drink > .7 A sip drink ~star",
"[A] warms up by the fireplace and announces that [A:he] is thankful for fire.": "at fireplace; A crouch ~dots > .6 A talk ~star",
"[A] takes the poker from the fireplace and uses it on [B].": "at fireplace; A take spear; B look > .5 A thrust ~bang",
"[A] and [B] split the last slice of pie and argue about which half is bigger.": "at pies; close; A,B take food > .5 A,B yell ~bang",
"[A] guards the pie table with a cake knife.": "at pies; A brandish knife ~bang > .6 A guard knife",
"[A] drops a frozen turkey into the fryer. It goes how everyone said it would.": "fall collapse; at fryer; A crouch ~dots > .55 A flinch ~bang2; set fire@A+30 > .85 kill A",
"[A] stands guard over the turkey fryer like it might run off.": "at fryer; A guard ~dots",
"[A] and [B] hide in the garage and pretend to fix something on the workbench.": "at garage; A,B search ~dots > .6 A,B think ~q",
"[A] sleeps on the garage floor next to the fridge, for the hum.": "at garage; A sleep ~zz",
});
