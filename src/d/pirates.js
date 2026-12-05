// pirates: directions for lines that name a place (format: src/stage.js)
STAGE.add("pirates", {
"[A] digs at the X on the sandbar and finds a smaller X.": "at sandbar; A search ~q > .7 A brandish card ~dots",
"[A] rows the rowboat in a circle for an hour.": "at rowboat; A row ~sweat",
"[A] keeps watch from the lighthouse rock.": "at lighthouse; A sit ~dots > .6 A look ~q",
"[A] searches the wreck and finds a chest. It's full of wet sand.": "at wreck; A search > .5 A take box > .75 A look ~dots",
"[A] and [B] claim the wreck as their new ship. It does not float.": "at wreck; close; A,B cheer ~star",
"[A] shoves [B] onto the reef.": "at reef; close; A guard; B look > .4 A shove ~bang",
"[A] stubs a toe on the reef and cries about it for a while.": "at reef; A flinch ~bang2 > .5 A cry ~tear",
"[A] shouts into Skull Cave. Skull Cave shouts back. [A] leaves.": "at cave; A yell ~bang > .5 A scared ~bang2 > .75 A run to -260 ~sweat",
"[A] fishes off the end of the dock all day and catches one sock.": "at dock; A sit ~dots > .7 A brandish sock ~q",
"[A] and [B] settle things at the end of the dock. Only [A] walks back.": "at dock; close; A,B guard ~bang > .45 A punch ~bang > .8 A walk to -220",
"[A] and [B] watch for ships from the lighthouse rock. There are no ships.": "at lighthouse; A,B look ~q",
"[A] sleeps in the mouth of Skull Cave. The torches stay lit.": "at cave; A sleep ~zz",
});
