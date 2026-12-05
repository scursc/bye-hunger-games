// chat: directions for lines that name a place (format: src/stage.js)
STAGE.add("chat", {
"[A] sits on the 412 UNREAD badge and refuses to read any of them.": "at unread; A sit ~dots",
"[A] and [B] bounce on the typing dots, waiting for a reply that never comes.": "at typing; A,B jump ~dots > .7 A,B look ~q",
"[A] digs through the sticker pile and comes out with one sticker.": "at stickers; A search ~q > .7 A brandish card ~star",
"[A] and [B] each add a different reaction to the same message and refuse to back down.": "at react; close; A,B guard ~bang",
"[A] throws a thumbs-down reaction at [B]. It lands.": "at react; A throw card at B ~bang",
"[A] scrolls through the photo dump and is in the background of every picture.": "at photos; A look ~q > .6 A scared ~bang2",
"[A] takes a picture of [B] in front of the photo dump. It's photo thirteen.": "at photos; A phone; B wave ~star",
"[A] leaves [B] on read. [B] stands under SEEN BY 23 and takes it personally.": "at seen; A walk to -200 ~dots; B cry ~tear",
"[A] hides behind a deleted message. Nobody knows what it said.": "at deleted; A crouch ~dots",
"[A] shoves [B] into the deleted messages.": "at deleted; close; A guard; B look > .4 A shove ~bang",
"[A] falls asleep on the 412 UNREAD badge. It's 413 when [A:he] wakes up.": "at unread; A sleep ~zz",
});
