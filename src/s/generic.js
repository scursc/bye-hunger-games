// Shared events that work in any arena. The cast are college freshmen, so the flavor leans that way.
// Format: "[A] text" with [A]..[D] for tributes and [A:he|him|his|himself|He|His] for pronouns.
// Lethal events end with |victims<killers or |victims=cause, e.g. "|B<A" or "|A=Tripped".
window.GENERIC={
bb:[
"[A] grabs a backpack and retreats.",
"[A] runs as far from {corn} as [A:his] legs will carry [A:him].",
"[A] sprints toward {corn}, panics, and sprints right back out.",
"[A] and [B] fight over a bag. [B] gives up and runs.",
"[A] finds a bag full of supplies and exactly one granola bar.",
"[A] grabs a first-aid kit and doesn't look back.",
"[A] hides and waits for everyone else to clear out.",
"[A], [B], and [C] form an alliance before the countdown even ends.",
"[A] takes one look at the chaos and walks the other way.",
"[A] grabs whatever is closest. It's a single sock.",
"[A] and [B] fight over a backpack. [A] keeps the backpack.|B<A",
"[A] takes out [B] before [B] can finish saying 'wait, allies?'|B<A",
"[A] grabs the first weapon [A:he] sees and uses it on [B].|B<A",
"[A] trips on an untied shoelace and gets trampled in the rush.|A=Trampled in the rush",
"[A], [B], and [C] gang up on [D].|D<ABC",
"[A] and [B] go for the same bag. Only [A] walks away.|B<A"
],
any:[
"[A] texts [A:his] mom that everything is fine. Everything is not fine.",
"[A] and [B] form an alliance.",
"[A] checks [A:his] grades mid-Games. Somehow, that's scarier.",
"[A] does [A:his] language-app lesson to protect a 212-day streak.",
"[A] asks [B] what [B:his] major is. [B] changes the subject.",
"[A] wonders if this counts toward a gen-ed requirement.",
"[A] tries to find signal to post a story. No signal.",
"[A] questions every decision that led to this moment.",
"[A] practices [A:his] most intimidating face. It needs work.",
"[A] splits [A:his] last granola bar with [B].",
"[A], [B], and [C] make a group chat for the alliance and argue about the name for an hour.",
"[A] suddenly remembers [A:he] has an exam on Monday.",
"[A] sees [B] in the distance and pretends not to.",
"[A] gives a motivational speech to [B] and [C]. Nobody is motivated.",
"[A] counts [A:his] remaining snacks. Three crackers.",
"[A] and [B] play rock-paper-scissors to decide who scouts ahead. [A] loses best of seven.",
"[A] narrates [A:his] own survival like a nature documentary.",
"[A] calls [A:his] roommate to say [A:he] won't be back tonight. The roommate is thrilled.",
"[A] and [B] trade conspiracy theories about the Gamemakers.",
"[A] makes a to-do list. Item one is 'survive.' Item two is 'laundry.'",
"[A] steals [B]'s snacks while [B] isn't looking.",
"[A] and [B] argue about who's most likely to win. They both pick themselves.",
"[A] gets a sponsor gift from [A:his] mom: a sweater and a note that says 'wear this.'",
"[A] tries to remember if [A:he] turned off the space heater back in [A:his] dorm.",
"[A] and [B] find out they have the same 8 AM. Bonding occurs.",
"[A] pretends to be on an important phone call to avoid [B].",
"[A] writes a strongly worded email to the Gamemakers. No response.",
"[A] and [B] split up to cover more ground and immediately regret it.",
"[A], [B], [C], and [D] agree on a secret handshake. Nobody remembers it.",
"[A] stretches like [A:he]'s about to run a marathon, then sits back down.",
"[A] ambushes [B] and wins.|B<A",
"[A] trips [B] at exactly the wrong moment.|B<A",
"[B] trusts [A] completely. Bad call.|B<A",
"[A] and [B] get into a fight over the last snack. [A] wins.|B<A",
"[A] and [B] team up to take out [C].|C<AB",
"[A] betrays [B] mid-handshake.|B<A",
"[A] sneaks up on [B] while [B] is checking [B:his] phone.|B<A",
"[A] tries to text while walking and never sees it coming.|A=Texting while walking",
"[A] accidentally calls [B] 'mom' and dies of embarrassment on the spot.|A=Embarrassment",
"[A] reads the terms and conditions all the way to the end. It's too much for one person.|A=Read the terms and conditions",
"[A] stays awake for forty hours straight and simply powers off.|A=Powered off",
"[A] challenges [B] to a duel. [B] accepts and does not lose.|A<B",
"[A] and [B] argue about who's the main character. [A] settles it.|B<A",
"[A] and [B] both go for the same weapon. [B] gets there first.|A<B"
],
night:[
"[A] scrolls on [A:his] phone until 4 AM.",
"[A] and [B] tell each other ghost stories.",
"[A] can't sleep because [B] snores.",
"[A] lies awake replaying every embarrassing thing [A:he] has ever said.",
"[A] keeps watch while [B] and [C] sleep.",
"[A] sets five alarms for the morning.",
"[A] eats cereal for dinner. Again.",
"[A] and [B] stay up talking about what they'd do if they won.",
"[A] falls asleep mid-sentence.",
"[A] journals about the day. It's mostly lowercase.",
"[A] sneaks into [B]'s hiding spot in the middle of the night.|B<A",
"[A] and [B] take turns keeping watch. [A] uses [A:his] turn to take out [B].|B<A",
"[A] goes looking for a snack at 3 AM and doesn't come back.|A=3 AM snack run"
],
// Friendship and romance between two tributes; sim.js keeps track of who is close to whom.
// pal.bb: alliances in the Bloodbath. pal/love.start: two tributes click. up: a pair gets closer. love.fromPal: friends become more.
// save: [A] saves [B] from [C]. grief: [A] has just lost [B]. revenge: [A] takes out [B], who got [C].
// last: the final two are close and [B] steps aside (|B=cause). Lines that say "bro" only go to two guys.
bond:{
pal:{
bb:[
"[A] and [B] grab opposite ends of the same backpack and agree to share it. Alliance formed.",
"[A] pulls [B] out of the stampede at {corn}. They run for it together.",
"[A] and [B] sprint away in the same direction and decide that makes them a team.",
"[A] tosses [B] a water bottle mid-sprint. [B] catches it. Partners now.",
"[A] and [B] dive behind the same cover and silently agree to be friends."
],
start:[
"[A] and [B] find out they hate the same professor. Instant best friends.",
"[A] catches [B] mid-fall and never brings it up again. That's real friendship.",
"[A] and [B] spend an hour ranking every dining hall. They agree on every single one.",
"[A] lends [B] a phone charger. In this arena, that's basically a blood oath.",
"[A] and [B] realize they're from the same hometown and will not stop talking about it.",
"[A] teaches [B] a card trick. [B] teaches [A] a worse one. They're inseparable now.",
"[A] and [B] do a dramatic slow-motion handshake. The bromance is official.",
"[A] and [B] build a fort out of whatever's lying around and name it after themselves.",
"[A] laughs so hard at [B]'s joke that [A:he] almost gives away their hiding spot. Worth it.",
"[A] and [B] agree to room together next year, assuming they live.",
"[A] and [B] start a two-person podcast. Episode one: 'Is This Legal?'",
"[A] shares [A:his] snacks with [B], no questions asked. [B] will remember this.",
"[A] and [B] get stuck in the same hiding spot for an hour and come out best friends.",
"[A] calls [B] 'bro' for the first time. [B] says it back. It's happening."
],
up:[
"[A] and [B] invent a secret handshake that takes forty-five seconds to finish.",
"[A] gives [B] the last granola bar without being asked.",
"[A] and [B] sleep back to back so nobody can sneak up on either of them.",
"[A] hypes [B] up so hard that [B] almost believes [B:he] could win this thing.",
"[A] and [B] agree that whoever wins names their firstborn after the other.",
"[A] carries [B] across a gap on [A:his] back. The bromance is at full power.",
"[A] and [B] make matching friendship bracelets out of shoelaces.",
"[A] patches up [B]'s scrape and throws in a pep talk for free.",
"[A] and [B] give each other nicknames. Both nicknames are terrible. Both stick.",
"[A] and [B] swear that whatever happens, they won't turn on each other.",
"[A] gives [B] [A:his] hoodie for the night, then insists [A:he] was too warm anyway.",
"[A] and [B] argue for an hour about the best pizza place back home. It only brings them closer.",
"[A] covers for [B] during a close call. [B] owes [A] big now.",
"[A] and [B] have a bro-to-bro talk about their feelings. It goes great."
]
},
love:{
start:[
"[A] catches [B] looking [A:his] way. [B] suddenly becomes very interested in a rock.",
"[A] and [B] reach for the same water bottle. Their hands touch. Neither lets go.",
"[A] writes [B]'s name in the dirt, panics, and scuffs it out.",
"[A] laughs at everything [B] says, even the parts that aren't jokes.",
"[A] fixes [A:his] hair before walking past [B]. Twice.",
"[A] and [B] watch the sunset together and forget, for a minute, that this is a death match.",
"[A] tells [B] [B:he] has nice eyes, then sprints away before [B] can answer.",
"[A] saves the good snack for [B]. [B] notices. Everyone notices.",
"[A] and [B] get stuck in a tiny hiding spot together. Nobody is complaining.",
"[A] asks [B] what [B:his] major is. They talk for three hours."
],
fromPal:[
"[A] realizes [A:he] might like [B] as more than a friend. Terrible timing.",
"[A] and [B] have been friends for days. Today it feels different.",
"Somewhere between the third granola bar and the second near-death, [A] falls for [B].",
"[A] stops calling [B] 'bro.' Something has changed."
],
up:[
"[A] and [B] hold hands while running from danger. Mostly while running.",
"[A] gives [B] [A:his] hoodie. [B] is never giving it back.",
"[A] and [B] carve their initials into {corn}.",
"[A] and [B] stay up all night talking. The Gamemakers are taking notes.",
"[A] writes [B] a love note on a napkin. The spelling is bad. The feelings are not.",
"[A] and [B] are officially a thing. The audience back home is losing it.",
"[A] kisses [B] on the cheek, then acts like nothing happened.",
"[A] and [B] plan their first real date: literally anywhere but here.",
"[A] makes [B] a ring out of a twist tie. [B] wears it like it's a diamond.",
"[A] and [B] slow dance to a song only they can hear.",
"[A] and [B] argue about who fell first. It was [A].",
"[A] promises to take [B] to taco night if they both make it out."
]
},
save:[
"[A] dives in front of [C] just before [C] can get to [B].",
"[A] tackles [C] off of [B] and yells at [B] to run.",
"[C] has [B] cornered until [A] shows up swinging.",
"[A] yanks [B] out of the way at the last second. [C] grabs nothing but air.",
"[A] talks [C] down while [B] slips away. [B] owes [A] forever now."
],
grief:{
pal:[
"[A] hears about [B] and doesn't say anything for a long time.",
"[A] finishes the secret handshake alone, for [B].",
"[A] carves [B]'s name into the nearest tree. The bromance lives on.",
"[A] saves [B]'s half of the snacks. [A:He] can't bring [A:himself] to eat them.",
"[A] tells the sky that [B] was the funniest person in the whole arena.",
"[A] keeps turning to tell [B] something, then remembers."
],
love:[
"[A] screams [B]'s name until [A:his] voice gives out.",
"[A] wears [B]'s hoodie even though it's way too warm.",
"[A] whispers goodnight to [B] anyway.",
"[A] promises [B] [A:he]'ll win this. For both of them.",
"[A] can't stop replaying the last thing [A:he] said to [B].",
"[A] finds the napkin [B] doodled on and folds it into [A:his] pocket."
]
},
revenge:[
"[A] finally catches up with [B]. This one's for [C].",
"[B] took [C] from [A]. [A] returns the favor.",
"[A] says [C]'s name right before taking out [B].",
"[A] doesn't say a word to [B]. [A:He] doesn't need to. This is for [C]."
],
last:{
pal:[
"[A] and [B] are the last two standing. [B] hugs [A], then forfeits on the spot.|B=Forfeited",
"Neither [A] nor [B] will do it. They flip a coin. [B] loses and walks out of the arena.|B=Lost a coin flip",
"[B] tells [A] to win it for both of them, and taps out.|B=Tapped out"
],
love:[
"[A] and [B] are the last two. [B] kisses [A] on the forehead and forfeits.|B=Forfeited for love",
"The Gamemakers wait for [A] and [B] to fight. They hold hands instead, until [B] taps out so [A] can go home.|B=Tapped out",
"[B] makes [A] promise to save [B:him] a seat at taco night, then forfeits.|B=Forfeited for love"
]
}
}
};
