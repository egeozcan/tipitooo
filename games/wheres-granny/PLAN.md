# Where's Granny?
`wheres-granny` · land forest · lane find · `game.json` skill: "Looking closely and adding up clues"

## 1. Pitch and skill
Bramble, a tiny hedgehog in a much too big acorn hat, is looking for Granny, the undefeated hide-and-seek champion, and the child helps by **tickling** anything in the wood that looks suspicious until it giggles and bursts out laughing. Out come a stag, a mole, a bear on tiptoe, but never Granny, because Bramble is standing on her: the hill IS Granny, the pines are her prickles, the shiny black boulder is her nose, and she winks at the child to keep the secret. One by one every friend who sits down on the hill finds out too, until everybody knows except Bramble, and the child tickles the whole hill awake.

**Skill:** visual attention. Round 1: notice a part that doesn't belong. Round 2: find the one that moves among look-alikes. Round 3: follow something that changes place. Round 4: add up clues (it breathes, it sniffs, it matches the picture) into one big idea.
**The one rule for the developer:** the hill is drawn once, as Granny, and is never swapped for another drawing. The reveal is the same sprite sitting up. That is what makes it honest and magnificent.

## 2. The hero: Bramble
- **Silhouette:** a teardrop on two little feet, long pointy nose, and a hat like a mushroom, wider than she is. 120 tall with hat, 95 wide. Stands on the hill's crest nearly all game.
- **Personality:** totally sure of herself, always wrong, never sad about it. Chin up, marches, points, and looks in ridiculous places.
- **Odd detail:** the acorn-cap hat is two sizes too big. On every hop it lags behind, lands 90 ms after her, drops over her eyes, and she shoves it up with one paw. She keeps everything in it, including Granny's picture.
- **Idle gags** (one every 5 to 7 s while the child is busy; 1.4 s each; she walks to x -70, 0 or 70 on the crest first): lifts a single small leaf and peers under it; looks into a snail shell with one eye; takes her hat off and puts her whole head inside. Then she shakes her head with a two-note squeak (E6, C6). The first three times in a session she also says a "Not in here!" line.
- **Tickled:** squeak, hat drops over her eyes, turns a full circle, shoves it up; then six tiny squeaks and she sits down with a bump.
- **The picture:** a 90 × 105 card with Granny's portrait: pointy prickles in this season's pine colour, black nose, round glasses, a daisy over one eye. It is made with the same face art as the hill at scale .2, so it matches exactly. For the opening and for every find she first hops to x 0, then holds it **out to her right at shoulder height** (centre 100,-47 from her feet), where it is whole on every screen and covers nobody. The one exception is the end of round 3.

**Granny (the hill):** huge, sly, delighted. She cheats for the child. Her eye may only open while Bramble is busy (head in hat, back turned). If Bramble turns, it snaps shut within 100 ms with a `click`.
- `wink()`, 1.9 s: mossy lid lifts (250 ms), eye looks straight at the child (500), winks (160 shut, 160 open, `ding` at pitch 1.5, one sparkle), then **looks towards a hider the child hasn't found yet** (500) and closes (250). So her wink is both the secret and a hint.

## 3. The toy: tickling
**Two channels, one `poke(pt)`.** The game does its own hit testing: a list `things` of `{at(), r, rub(dist, dx, pt), poke(pt)}`.
- `kit.pointer` is the rubbing finger. For each move, walk from the last point to the new one in steps of 40 units and give the distance to the best thing at each step: an unfound hider within 1.15 r wins, else the nearest thing by distance / r, else the front hill, else the hill behind, else sky or meadow. A finger down is one `poke`. Only the nose of the hill in front is a thing of its own; the other one is mostly covered and is just a part of its hill.
- The kit follows only one finger. One that has rested for .7 s gives way to the next one, so a thumb parked on the glass never stops the other hand from rubbing. Until then a second finger would be lost, so a transparent sprite, `glass`, covers the whole screen at the top of the `front` layer, with one `kit.tap(glass, pt => poke(pt))` that is `enabled = false` by default. The pointer's `down` switches it on, its `up` (also the one from the kit's own hand-over) switches it off. The kit can't see these fingers move, so each such poke counts double.

**Fuel: laughing takes time, however fast you scrub.** Every ticklish thing has a small tank `fuel` (ms, never above 400). One unit of finger travel puts in 2 ms, a poke 200, a finger that only rests there half a ms per ms (for 5 s at most, then it is quiet until it moves 20 units, so a parked palm doesn't set things off for ever). Each frame burns `min(fuel, dt)`, and only burned fuel counts: `g += burned / T`. Rubbing at 500 units/s or more fills at the full rate and **nothing fills faster**; slow rubbing, ten taps or plain pressing get there too. `g` **never goes down**. The nose boulder and the seated friends have no tank of their own: whatever they get goes into the hill they belong to, at the same rate as tickling the hill itself, in every round. So no spot on a hill ever gives nothing.

T, the time from 0 to 1 at full rate: hider in rounds 1 and 2 **2.0 s** · round 3 **1.3 s per hiding place** (starts afresh at each) · the hill in round 4 **6 s** · hidden friends at the end .6 s · second reaction of a plain thing .7 s · the hill's secret "MMFF!" 1.5 s.

| g | shortest time shown (rounds 1, 2 / round 3) | see | hear |
|---|---|---|---|
| 0 to .25 | 500 / 325 ms | jelly wobble, whatever sticks out twitches | snorts |
| .25 to .6 | 700 / 455 ms | two eyes peek out of the disguise, squeezing shut on every syllable | squeaks of its own laugh, getting higher |
| .6 to 1 | 800 / 520 ms | the whole thing swells to 1.15, shivers ±3 units, cheeks glow pink through the disguise | held-in "mmff" |
| 1 | | **burst**: disguise shoots up 160, turns once, lands on the animal's head as a silly hat; the animal pops up with overshoot (450 ms `back`); 12 leaves fly | its full laugh, about 1.2 s |

**The laugh follows the finger, and wild scrubbing gets a wilder laugh, not an earlier one.** `zest = min(1, finger speed / 2000)`, smoothed over 150 ms. One syllable per 60 units of travel, never closer than 80 ms (Granny, Grandpa and the stick insect: 180 ms, so their long notes don't pile up), pitch `voice.f * 2 ** (g * .7 + zest * .4)`. Slow finger: "ha... ha...". Fast finger: a climbing run of giggles, a bigger wobble, and above zest .8 leaves fly off and the peeking eyes roll in circles. This is the best part of the toy; tune it first.

**Jelly.** All art stands on its origin (0,0 is where it touches the ground, drawn upwards) inside `<g class="j">`. One `kit.frame` loop runs a spring per thing and writes `skewX(a) scale(1 - |a|/90, 1 + |a|/90)`: stiffness 180, damping 9 (per second), each unit of sideways finger travel adds 1.6 deg/s, a poke adds 160 deg/s in alternating directions, clamp ±(18 + 10 × zest) degrees. Split `dt` into steps of at most 16 ms.

**Everything else is ticklish too** (first reaction at once, the second when its .7 s are full):

| thing | rub | then |
|---|---|---|
| real rock | rocks from edge to edge, low grinding (noise, lowpass 300 Hz, 90 ms) | tips up; 5 ladybirds march out in a line, `click` at pitch 1.6 per step, and round behind it (2.4 s) |
| real mushroom | rubbery `squeak`, pitch .7 to 1.4 by size, cap bounces | sits down flat with a soft "pffft" and a spore `puff`, springs up with `boing` |
| real bush | `rustle` | 3 berries drop, bounce and roll (`pluck` at 1.2, 1, .8) |
| real sapling | twangs like a ruler, `boing` at pitch 1.6, quiet | one leaf spins down, a new one pops out |
| hollow log | flute note by position: C5 D5 E5 G5 A5 | a long "hoooo" (flute C4, 700 ms) and a puff of dust from the end |
| flower patch | heads nod, bells E6 G6 A6 | a butterfly takes off and lands again after 3 s |
| sun, clouds | sun's rays spin and it hums; a cloud stretches, `whoosh` | cloud lets go of 3 drops, `bubble` |
| hill behind (Grandpa) | its pines wave, sleepy "hurr hurr" | a snore that blows 3 leaves out of its pines. The eyes stay shut: who it is stays a secret |
| meadow · sky | 3 grass blades spring up under the finger, soft `rustle` · white `puff`, `whoosh` with pitch by height; at every tap, also on the same spot, and every 46 or 70 units of rubbing | |
| friend on the hill · nose boulder | one burst of its own laugh and a bounce of 50 · a twitch and a sniff every time (two noise sniffs, 90 ms, bandpass 900 to 1600 Hz) | both fill the hill, see "Fuel" |

**The front hill in rounds 1 to 3 is a secret toy.** Rubbing it flutters the pines within 130 units of the finger and gives deep "mm-mm" syllables. When its 1.5 s are full: "MMFF!", the hill puffs up 6 %, Bramble is bounced 60 into the air, spins, looks left, right, down, lifts a foot, checks her sole and shrugs. Behind her back Granny does `wink()`. The first two times Tipi whispers "Shhh! Don't tell Bramble!", but never while somebody is speaking (praise and instructions go first; then the wink tells the joke alone). Fills again after 6 s, works forever, never ends the game early. A child who already knows the secret on the second play gets to enjoy it straight away.

## 4. Beat by beat
**Every find has the same rhythm.** 0 ms: burst and laugh; Bramble hops round to x 0, eyes huge, and whips out the picture. 200: she looks at picture, friend, picture and shakes her head: "A stag? That's not Granny!" (2 to 2.5 s; the animal comes first, so a quick next find can never swallow the new word). 1400: the friend hops to its seat (700 ms), its hat shrinking to half. 2100: it looks down, eyes wide, paw on mouth, shoulders shaking (600 ms). **`kit.cheer` waits until the last friend's seat beat, the first friend's long one and Bramble's line are all over**, usually 2.7 s after the last burst.

**Opening (touch works from frame 1).** The picture is complete: hill, Bramble on top holding out the picture, three hiders with bits sticking out, one real rock, log, flowers. `kit.instruction` speaks at once. At 1.2 s, if nobody has touched anything, a butterfly flies to the middle hider and brushes it: it wobbles, snorts "hihi!" and freezes. That shows both *who* and *how* without a word.

**Round 1, "Hopeless hiders" (about 30 s).** 3 of {stag, rabbit, fox, pangolin} on 3 of the 4 places in section 7, shuffled; the real rock takes the fourth. Ears, antlers, tail or nose stick far out. Any order, two at once is fine.
- **The first friend to sit down has a longer beat (1.8 s):** the hill lifts it 10 units with a breath. It freezes, looks down, up at the child, down again. Granny winks. The friend claps a paw over its mouth. Now two of you know.

**Between rounds (1.6 s from the end of `kit.cheer`, touch stays on):** already during the cheer Bramble, back on her feet, marches along the crest and sticks her head in her hat, and Granny winks behind her back. The light turns a little warmer. Old plain things sink into the ground (250 ms, 60 ms apart); from 700 ms new ones spring up (350 ms `back`, 70 ms apart, `pop` rising in pitch), ticklish as soon as they land. The new instruction starts at 700, when the praise has ended (round 4: later, see there).

**Round 2, "Pretenders" (about 40 s).** New: look-alikes, one question at a time. First 4 boulders on the 4 places; one is the tortoise. When it has burst, the other three sink, and while it hops to its seat (from 1400) 4 mushrooms spring up in their place, ticklish as soon as they land; one is the mole. "One mushroom is pretending too!" waits until 2600 after the burst, when "A tortoise? That's not Granny!" is over. Which one is alive is random. It has the same colour and nearly the same shape, but breathes (5 %, 2.2 s) and every 3.5 s shows one tell: the boulder blinks or wags a stubby tail; the mushroom wriggles its pink toes or lifts its cap a finger wide and peeps. The nose boulder looks just like them, and sniffs if tickled.

**Round 3, "The one with toes" (about 40 s).** New: it runs away. Three real bushes and one with ten hairy toes (the bear); every other visit saplings and the stick insect instead. At g = 1 it doesn't burst but squeaks "Eep!", rises 45 on two hairy legs and tiptoes away in 8 steps over 1.6 s (`note` marimba, C5 up to G5, one per step, looking left and right; a touch on the way makes it squeak and jump 30). Its three hiding places get sillier: in the **flower patch**, which is far too small, with a flower on its head; behind the **log**, all ten toes hooked over the top; and up the hill (1.8 s, shrinking to .62), frozen **right beside Bramble**. She leans on it with her elbow (on the stick insect, whose two round eyes show here from the start, with her arm stretched out) and says "Not in here!". Every friend on the hill is shaking with held-in laughter.
- **The end of the chase:** tickled full there, it collapses laughing on the spot, bush on its head, and Bramble's leaning post has gone: she topples and lies on her back beside it, feet at x 50, head to the left. She stays down and holds the picture up on her tummy, at scale .65, centre 65,-104 from her feet, so her own face and the bear's both stay clear. "A bear? That's not Granny!" It is already on its seat.

**Round 4, "Where can Granny be?" (about 25 s).** The bushes sink away and nothing new comes up: only log and flowers are left in the meadow, and the light is gold. 0 ms: Bramble looks at the empty meadow and sighs. 700: "I looked everywhere!" and she flops on her back on the crest, hat over her face. 1200: the picture slides out of her hat, floats to the sky beside the hill and grows to 170 × 200, right next to the thing it shows. 2500: it has arrived, and only now comes "Where can Granny be? Look at her picture!". All six friends sit on the hill with paws on mouths, looking down, looking at the child, looking down.
- Clues by themselves, 3.5 s apart: (1) the hill breathes twice as deep, with a soft breath sound; (2) the nose sniffs; (3) one eye opens, looks at the picture, then at the child, and winks. Repeat, stronger.
- Tickling the hill anywhere fills it, and every spot counts the same: dome, pines, **nose boulder**, friends. The clues send the child to the nose first, so rubbing nothing but the nose must bring the reveal just as fast. At full rate no step is shorter than 900 ms:
  - .15: the last moss slides off the face, pines rustle in waves.
  - .35: two friends start tickling the hill with both paws and laugh their own laughs. The nose twitches with every syllable.
  - .55: all six are tickling. Pink cheeks glow. Bramble lifts her hat off one eye: "Hm?"
  - .8: the meadow trembles ±4, both eyelids are squeezed tight, the log hoots by itself.
  - 1: the reveal.

**The reveal (4.7 s).** Touches make sparkles and friend bounces all the way through.

| ms | what happens |
|---|---|
| 0 | Everything stops. Silence. Friends hold their breath. One long sniff in (`slide`, pitch .5). |
| 500 | POOF: pines snap from leaning to sticking straight out, 14 more prickles spring up between them (marimba run upwards, 35 ms apart), 6 `puff`s of earth and leaves. |
| 900 | She sits up: the hill sprite goes to its "up" position and size (1100 ms `back`), the face slides up 90, the meadow edge dips, the log rolls down to its "up" place, `drum` × 4. |
| 1400 | Both eyes open wide and find the child. The sandy path at the foot of the hill, there since round 1, bends into an open smile. Two round ears pop out and lift the two friends sitting there. The glasses, forgotten on her forehead all along, drop onto her nose: *clink* (`ding`). |
| 2000 | Two big paws land on the meadow edge, left, right (`thud` × 2). Every friend is thrown 90 into the air. Tipi: "The whole HILL was Granny!" (ends at 4000). Under it, softly, HOO HOO HOO HOO: each laugh bounces everybody. |
| 3000 | Bramble slides down the forehead like a slide, hat behind her (500 ms), lands on the nose, turns round (300 ms), and looks straight into one enormous eye. |
| 3800 | Stillness for 500 ms. Nobody moves, nobody speaks. |
| 4300 | "GRANNY!" She throws both arms round the nose. Granny's eyes shut with happiness. One heart floats up. Tickling Granny works again from 4700, but the finale's instruction waits until 6000, so nothing talks over the hug. |

**Finale, "Make everybody bounce" (12 s of laughing, 14 s at the latest).** `kit.progress(4, 4)`. Every 70 units of rubbing is one HOO, at least 180 ms apart: Granny jiggles and every friend who isn't in the air jumps (speed 350 + 350 × zest, gravity 1800, so 35 to 135 high) and lands with a squash and one syllable of its own laugh. Forehead gives high HOOs, belly low ones, the nose bobs Bramble. No tune, no beat: a heap of giggling. It grows every 4 s of laughing: friends bounce; they turn somersaults and lose their hats; sun, clouds and log bounce along. Then **the big one**: a giant HOO throws everybody right out of the picture (speed 1500). Granny looks up. Silence, 500 ms. From here to the end her face and body still answer every tickle, under her breath: a soft "hoo" ("mmff" while she counts, quieter still while somebody speaks), eyes squeezed shut, a small bounce. They rain down one by one into her arms (`thud`, `squeak`, `boing`...) in a heap, and she hugs them all (4 s from HOO to hug).
- **"My turn to count!"** The paws go over her eyes. "One... two... three... four... five!" (900 ms each). At every number a friend or two hop to the end places and put their disguises back on, with ears, tails and toes sticking out as badly as ever. Last, Bramble hides under her own hat on Granny's nose; both her feet show. Tickled during the count, they giggle and shush.
- **Granny cheats.** She spreads two fingers, peeks, and whispers to the child: "Psst! Where are they? Tickle them!" Each hidden friend bursts out after .6 s of tickling, and Granny gives a delighted HOO. **The search is over only when all seven are out.** Every 2.5 s another friend who is still hidden gives its tell; 4 and 5 s after the last find `kit.miss()` brings the hint hand to the next friend (in hiding order). `hush` rests here.
  - *Bramble is always the last.* While others are still hidden, tickling her hat makes it hop, both feet kick, and a muffled voice in it says "Not in here!". Her `g` fills, but waits at .9 until the six are out. Then one more touch does it: the hat flies up, "You found ME!"
  - *10 s without a find* (counted from the end of the whisper, and afresh from every find): the hidden friends can't hold it in any longer. One at a time, 1.2 s apart, each snorts, bursts out laughing and gets its HOO, Bramble last with "You found ME!". If the child finds somebody in between, the others stay hidden and the 10 s start afresh.
- **Last joke (4 s), 500 ms after Bramble is out, when nobody is hidden any more:** the hill behind lifts up over Granny's shoulder, its moss slides off, it opens one sleepy eye (its right-hand one, the other is behind her prickles), and yawns. At 1400, when Bramble has finished: "Psst! Is that hill... Grandpa?" One second after the line: `kit.win()`.

## 5. When a try doesn't fit
There are no wrong touches: tickling a real rock is fun in itself, and it helps. Whenever a real thing gives its second reaction during a search, the hider nearest to it can't hold it in and gives itself away. So a child who only tickles things at random is shown, every time, what a living thing does and a rock doesn't.

`hush` counts how much help is due. It goes back to 0 at every find and new hiding place, its clocks stop while there is nothing to find (walks, changes), and it rises by one for
- a second reaction from a *different* real thing (the same rock over and over is play, and doesn't count);
- 6 s without any touch;
- **10 s in which no unfound hider's `g` has grown, whatever is being touched**: hill, nose, sky, meadow, Bramble or the same old rock.

| hush | help |
|---|---|
| 0, 1 | small tell every 3.5 s; at 1 a "snrk!" and a big wriggle for 800 ms, then a tell every 2.5 s |
| 2 | the hider quivers all the time; the butterfly lands on it and it snorts "hihi!"; every seated friend looks at it and points with a paw. Only Bramble sees nothing: her head is in her hat. `kit.miss()` |
| 3 | every 2 s the hider's disguise lifts and shows its whole face for a second; `kit.miss()` again, which brings the hint hand rubbing the right spot |

The hand vanishes at every touch, so a child who never stops rubbing won't see it; that is why step 3 also changes the hider itself. Call `kit.miss()` only after a touch; the kit's own 7 s hint covers a child who is just looking.

Round 4 uses the same count for the hill's `g`. Tickling anything else makes all six friends shake their heads and point down with both paws. hush 1: the nose sniffs loudly. hush 2: Tipi names a clue ("That rock sniffed!", "Is the hill breathing?"). hush 3: hint hand, on the nose while `g` is 0 (a clue that also counts), then on the hill (the answer). The Grandpa visit has its own clues, section 6.

**Learning it here:** in round 1 the odd part is a third of the animal; in round 2 it is a tail or toes; in round 4 it is spread over the whole picture (nose, prickles, glasses, daisy), with the card beside it to compare. The face also shows itself bit by bit: a moss layer over it is at opacity 1, .75, .5, .25 in rounds 1 to 4, so each child gets the idea at their own moment.

## 6. What changes between plays
`visit = kit.load('visit', FIRST_VISIT)`, saved + 1 at the start; `const FIRST_VISIT = 0` at the top of `index.js`. **Season** = visit % 3: green, autumn, winter (section 8). **Hiders:** 3 of 4 in round 1, places shuffled, living rock and mushroom random, bear or stick insect by turns.

**Grandpa visit** (visit 2, after that a 40 % chance, never twice in a row): the front hill is Grandpa, fast asleep, and **Granny is the hill behind**. Both are the same `giant()` art, and the moss fades on both. From the start of the visit the front hill has no pines at 54 and 75 degrees: they would hang in front of the winking hill.
- *Rounds 1 to 3.* Fair clues: the front boulder has white bushy flowers on both sides (his moustache), and that hill snores softly on every third breath. **Every wink comes from the hill behind**, with her right-hand eye, which nothing covers in either orientation, plus a `kit.ring` so it isn't missed. The first friend to sit down is lifted by a snore, looks down, looks over its shoulder, gets the wink, paw on mouth. Tickling Grandpa bounces Bramble as usual, he snores on, and Granny behind him winks. Tickling Granny makes her squeal a high "hoohoo" and wink.
- *Round 4.* The glasses and the daisy from the card are on the hill behind, on the part of her forehead that shows. The friends point over their shoulders at her. All clues are hers and sit on the part of her that shows; **her nose is wholly (portrait) or partly (landscape) behind the front hill, so no clue and no line here uses a nose**. Clue 2 and hush 1: her glasses jingle (they swing, `ding` × 2), her pines shiver, and her right-hand eye peeps with a `kit.ring`. hush 2: "The hill has an eye!" or "Is the hill breathing?". hush 3: hint hand straight to her forehead at 115,-230. The nose in view is Grandpa's and counts for the front hill. **Both hills are right, whichever is tickled first** (1.5 s):
  - *The hill behind first:* "Eep!", and she tiptoes off at once, steps 1 to 6 without a stop. "Look! That hill has feet!" at 300 ms.
  - *The front hill first:* Grandpa wakes (1.6 s: pines bristle, eyes open, the moustache lifts in a yawn). At 200 ms "Grandpa? That's not Granny!": Bramble has jumped up and bends over his left side, shaking her finger at him. From 1600 Granny takes steps 1 to 3 behind her back. When the third has landed she stops dead on tiptoe for 700 ms, both feet showing, while Bramble glances round, sees nothing odd and scolds on; then come steps 4 to 6. "Look! That hill has feet!" 100 ms into the stop.
- *How they change places.* From step 1 Granny is drawn in front of Grandpa, gets touches before he does, and wears the tiptoe pose of section 8. Six plinky steps of 300 ms take her in equal parts from her own place and size to the front hill's, always with her soles on the meadow's edge, so in portrait step 1 also brings her down to it. The friends hold their breath.
  - *Touching her on the way* (a rub counts as a tap here): she squeaks, wobbles like jelly and freezes for 300 ms, **once per step at most**. Every further touch in that step, in the freeze or in the 700 ms stop is only a squeak and a small wobble and never delays her. So the six steps take 1.8 s untouched and at most 3.6 s of walking, however hard she is mashed.
  - After step 6 she stands exactly in front of Grandpa, same place, same size, so each seat on her lies over the same seat on him. She sits down, flomp (`thud`, tiptoe pose off), and everybody is thrown 60 up and lands on Granny; from here on they belong to her. **Bramble never notices:** she comes down on her back with her hat over her face, as before.
  - "Hurr?" Grandpa slides out from behind her to the place and size of the hill behind (1.2 s). Granny can be tickled again at once, with the meter already at .35. Reveal and finale are the usual ones, with Grandpa laughing along over her shoulder in the "last joke" place.
- *Last joke:* the hollow log stands up on two tiny feet and tiptoes out of the picture. "Who was THAT?" Never explained.

## 7. Layout (stage units; x,y is the ground point of each thing)
Layers: background (sky, gold sky, two pale far ridges) · `back` (sun, clouds, hill behind, front hill) · `main` (meadow, a wide shape with a straight upper edge that hides everything of the hills below it; then things by rising y; friends; Bramble) · `front` (paws, big picture card, warm light at opacity 0 to .14, the glass on top).

| | landscape 1200 × 800 | portrait 800 × 1200 |
|---|---|---|
| meadow's upper edge, at rest → up | y 540 → 610 | y 620 → 750 |
| front hill (scale), at rest → up | 600, 540 (1): x 220 to 980, top y 140 → 600, 640 (1.25) | 400, 620 (.95): x 39 to 761, top y 240 → 400, 640 (1) |
| hill behind, at rest → last joke | 985, 540 (.6) → 1062, 285 (.6) | 650, 500 (.72) → 690, 345 (.62) |
| log, at rest → up | 100, 545 → 100, 625 | 110, 665 → 200, 1190 |
| flower patch | 600, 775 | 400, 960 |
| 4 places, rounds 1 to 3 | 130,700 · 400,740 · 800,740 · 1070,700 (tails and snouts stay clear of the flowers) | 180,830 · 600,850 · 200,1080 · 610,1100 |
| runaway behind the log | 100, 535 | 110, 655 |
| big picture card (centre) | 125, 215 | 105, 130 |
| sun · clouds (centres) | 1085,110 · 260,90 and 850,80 | 690,110 · 240,90 and 520,60 |
| paws resting | 330,625 and 870,625 (last joke: 370,622 and 830,622) | 120,770 and 680,770 (last joke: 265,765 and 535,765) |
| hug heap, 4 below + 2 above | x 420 540 660 780 at y 740; x 540 660 at y 645; paws 330,700 and 870,700 | x 220 340 460 580 at y 960; x 340 460 at y 865; paws 120,900 and 680,900 |
| 6 end places (scale .8) | 105,770 · 246,745 · 494,782 · 706,782 · 954,745 · 1095,770 | 130,920 · 400,920 · 670,920 · 265,1055 · 535,1055 · 600,1190 |

- **On the hill**, in the hill's own units: Bramble 0,-398; seats, in filling order: -225,-285 · 225,-285 · -270,-161 · 270,-161 · -139,-367 · 139,-367 (the last one is always the runaway from round 3; the stick insect sits at 160,-358 instead, scale .72, clear of Bramble's nose). When she is up, the first two sit on her ears: ±245,-362. Friends sit at scale .62 (105 tall) and wear their hat at half size (60 at most), so the highest hat ends at y 8 in landscape. Friends and Bramble are *not* children of the hill: a frame loop sets them to `hill.xy + seat * hill.scale * breath`, plus their own bounce. That way they can change hills.
- **Touch radius**, measured from 75 above the ground point: everything on the 4 places 105, log 100, flowers 75, Bramble 70, seated friend 65, sun and clouds 80. Nose: 75 around its own centre, wherever the face is. Hills: inside their dome shape plus 20.
- **Turning the screen:** every thing has `spot()` that returns its place for the current state and orientation. `onLayout` sets everything that isn't in mid-hop to `spot()`; every hop ends with `set(spot())`.

## 8. Art list
House style: base, one darker shape lower right, one lighter upper left. All ids start with `wheres-granny-`.

**The giant** `giant('granny' | 'grandpa', season)`, own units, 0,0 = middle of the ground line:
- *Body:* dome `M-380 40C-380-190-250-400 0-400S380-190 380 40V700H-380Z`, hill green from top to bottom; in portrait the hill behind shows 120 units of it below 0. Long enough that the meadow hides its lower end even in the last joke.
- *Tiptoe pose* (Granny in the Grandpa visit): the hill is lifted by 45 × its scale; body and patch are clipped to a round underside that ends at local y 0; below it shows a darker belly of the same round shape, 38 lower, and on it two round sand feet with five toes each, 124 wide, at ±120, y 0 to 45, soles on the meadow's edge. The belly makes the feet stand out and hides Grandpa's nose behind them. The feet lift in turn. Clip, belly, feet and lift all go when she sits down.
- *13 pines* (`.pine`, 100 × 150, three stacked rounded triangles and a stub of trunk): 8 along the crest at ±11, ±32, ±54 and ±75 degrees, 5 on an inner arc at .74, 30 degrees apart. Rotation = angle × .35 at rest (they already lean outwards a little), × 1 when bristling, plus a wave `sin(t/900 - x/140) * 3` degrees.
- *14 prickles* (`.spike`, plain triangles 60 × 120 in the pines' shade colour), behind the dome, scale 0 until the reveal.
- *Face group* (`.face`, drawn over the pines, moves up 90): sandy patch 420 wide with a widow's peak at the top (y -260), running straight down to V700 like the body, sand.base: once she is up it is her chin and belly. Over it `.moss`, exactly the same shape in hill green with grass tufts, fading by round (the hill behind keeps its moss until the last joke, except in the Grandpa visit). **Nose**, over the moss: ink.base boulder 150 × 100, centre 0,-75, with a white highlight and two grass tufts at its foot. **Eyes** at ±95,-185: white r 36, pupil r 21, behind a mossy mound 92 × 56; opening = the mound moves up 46 and the clip over the eye opens. **Mouth**, over the moss: a sand.shade path 200 wide and 16 thick at y -12, between nose and meadow, so from round 1 it is a little sandy path at the foot of the hill; an open smile 60 deep when up. Cheeks, berry.light, opacity 0 to .5.
- *Ears* at ±235,-320, r 48, scale 0 until up. *Granny's glasses:* sun.shade rims, two lenses r 52. From the first second they hang from a forehead pine at 65,-312, turned 70 degrees, scale .45 (.6 on the hill behind, so that they read); in the reveal they drop to the eyes and grow to full size. *Daisy*, r 34, at 150,-300 (up: 130,-340), over the face. Both are clear of all seats, and on the hill behind both lie in the open in both orientations.
- *Grandpa:* no glasses or daisy; white bushy moustache (two blobs of 6 bumps, 130 wide) beside the nose, bushy white eyebrows on the moss mounds.
- *Breathing:* scaleY ±2.2 %, 4200 ms (round 4: ±4.5 %). *Paws:* two separate sprites, 130 × 100, sand.shade, four round fingers; the fingers can spread for the peek.

**Bramble:** cocoa prickly back, sand face, ink nose tip, thin arms. Parts: `.hat` (acorn cap, cocoa.light with a criss-cross pattern and a stalk), `.armL`, `.armR`, `.mouth`, eyes in four sets (open, wide, shut, happy). Poses are part rotations: march, peer, head in hat (hat upside down over her head), gasp, hold picture, flop, lean, hug.

**The eight hiders.** Each = `.animal` (170 high, antlers and all) inside a wrapper clipped at the ground line, starting 110 lower so that only the give-away shows, + `.disguise` in front. Burst = the animal rises, the disguise becomes its hat. Extra eye sets: peeking, squeezed, wide, laughing; one arm that can go to the mouth, point, and swing for tickling.

| hider | disguise → hat | sticks out | look | laugh |
|---|---|---|---|---|
| stag | "bare bush" = his antlers, plus a small bush | antlers, ear tips | cocoa.light, long face, white chin; antlers with 4 chunky points each | tiny titter: triangle 1250 Hz, "hi", 12 syllables, 70 ms apart |
| rabbit | tuft of tall leaves | two long ears | stone.light, one ear bent, big front teeth | pig snorts: saw 240 Hz "ha ha", every third is a snort breathed in |
| fox | leaf pile (winter: snow heap) | bushy tail with white tip, two toes | tangerine, white cheeks | hiccups: triangle 520 Hz "ha ha HIC", the hic slides 500 to 1400 Hz in 60 ms |
| pangolin | pine cone, lying on its side | snout and a curly tail | cone scales cocoa.base/light stay on his back, sand tummy | squeaky toy: two saws at 620 Hz, wheezing in (up) and out (down), 180 ms each |
| tortoise | boulder = his shell | stubby tail, blink | stone shell, lime head and legs pop out; one ladybird on top | super fast "tetete": soft square 900 Hz, 20 syllables, 45 ms apart, then a long sigh |
| mole | spotty mushroom cap (coral, white spots) | pink toes | ink.light velvet, huge pink paws, tiny shut eyes | opera: triangle with vibrato, "HAAA" on C6, then down the scale to C5 |
| bear | bush, much too small | ten hairy toes | cocoa.base, sleepy, very wide | kettle: sine 500 to 2600 Hz over 1 s with a trill and steam, ending in a whistle |
| stick insect | sapling with three leaves | six tiny feet | cocoa twig, big round eyes, leaf on the head | "BOH BOH BOH": saw 95 Hz with sub, 5 syllables, 240 ms apart; everything on screen hops |

**Plain look-alikes:** boulder 165 × 120 (3 outlines), mushroom 140 × 150 (2 sizes), bush 200 × 150 with berries, sapling 120 × 190. **Small things:** log 190 × 90 with a dark hollow (hidden feet for its joke), flower patch with 3 daisies, ladybird, butterfly, berry, leaf, snail shell, sun, `kit.art.cloud`.

**Seasons** (pines · hill · meadow · sky): *green* leaf · mix(leaf.base, lime.base, .45) · mix(lime.light, leaf.light, .4) · mix(ocean.light, snow, .35) to mix(lagoon.light, snow, .6). *Autumn* tangerine · mix(sun.shade, leaf.base, .4) · mix(sun.light, lime.light, .5) · as green. *Winter* leaf.shade with snow caps · mix(snow.shade, leaf.light, .3) · mix(snow.base, lagoon.light, .15) · paler. The gold sky (sun.light to tangerine.light) fades in over it: 0, .15, .4, .7 for rounds 1 to 4. Always daylight, no dusk.

## 9. Voice and sound
All through `kit.say`; round lines, the finale line and the whisper after the count use `kit.instruction`. Bramble's lines (B) start with her two-note squeak and she moves her mouth, so it's clear who is talking. Never more than one line per event; idle lines only if nobody has spoken for 4 s. Two finds within 1 s: the second line is queued. **A find may cut off an instruction (it has done its job), but an instruction never cuts off a find:** after a find it waits until 2600 ms after the burst, after a cheer until 700, in round 4 until 2500.

- **Rounds:** 1 "Granny is hiding. Tickle until somebody giggles!" · 2 "One of these rocks is only pretending!", then "One mushroom is pretending too!" · 3 "Ooh! One bush has toes!" (or "One little tree has toes!") · 4 "Where can Granny be? Look at her picture!" · finale "Tickle Granny! Make everybody bounce!"
- **Round 3:** "It ran away! Where is it now?" · "Look who's next to Bramble!" · **Clues:** "That rock sniffed!" (never on the Grandpa visit) · "Is the hill breathing?" · "The hill has an eye!" · **Secret:** "Shhh! Don't tell Bramble!" · "She didn't see. Phew!"
- **B idle:** "Not in here!" · "Not under this leaf!" · "Not in my hat!" · "Not in this shell!"
- **B found:** "A stag? That's not Granny!" (rabbit, fox, pangolin, tortoise, mole, bear, stick insect, Grandpa)
- **B round 4:** "I looked everywhere!" · "Hm?" · **reveal:** Tipi "The whole HILL was Granny!", B "GRANNY!"
- **End:** "My turn to count! One... two... three... four... five!" · "Psst! Where are they? Tickle them!" · B in her hat "Not in here!" (only if nobody is speaking, 3 s apart; otherwise just the two-note squeak) · B "You found ME!" · "Psst! Is that hill... Grandpa?" · "Who was THAT?" · **Grandpa visit:** "Look! That hill has feet!"
- **Cheers:** "You found all three!" · "You looked so closely!" · "It could not trick you!"

**Laughs** (`laugh.js`): one function `syllable(voice, g, zest, kind)` on `kit.synth`: oscillator from 1.12 f to .82 f in `voice.d` seconds, through a bandpass at the vowel ("hi" 2400 Hz, "ha" 1000, "ho" 450, Q 1.5), 8 ms attack, plus a 25 ms breath of highpassed noise in front at a tenth of the volume; pitch varies ±3 % so it never sounds like a machine. `mmff` = same tone through a 350 Hz lowpass with a noise puff at the end. `burst(voice)` plays the voice's pattern from the table. Granny: triangle and sine at 150 Hz, "hoo", 260 ms, very warm, with a quiet `thud`. Grandpa: `snore`, then "hurr hurr" at 110 Hz.

## 10. nextMove
`rub(p)` = `{ path }` with 8 points around p, x alternating -65 / +65 and y going from -20 to +20 (about 920 units, so one or two goes per hider and four for the hill).

| state | returns |
|---|---|
| rounds 1 to 3 | `rub(hider)` for the first hider not yet found and not bursting or walking, otherwise null |
| last find of a round, from its seat beat until the next hider has landed | `{ tap: the friend who sat down last }` (it laughs and bounces) |
| round 4 | `{ tap: nose }` while the hill's g is 0 (this fills it a little), then `rub(hill at 0,-240)` |
| round 4 on the Grandpa visit | `rub(hill behind at 115,-230)`; while Granny tiptoes `{ tap: her middle }` (can't hold her up, section 6); once she sits `rub(hill at 0,-240)` |
| reveal from 4700 on, and free bouncing | `rub(Granny's forehead)` |
| hug heap · count · Granny peeks | `{ tap: a friend in the heap }` · `{ tap: the friend who hid last }` · `rub(first friend still hidden, in hiding order)`, Bramble's hat last, also while they give themselves away |
| bursts, walks, Grandpa waking, reveal before 4700, big one, last joke | null (never longer than 5 s in a row) |

## 11. Menu icon
Sky-blue square. Granny as the hill fills the lower three quarters: green dome with 7 chunky pines sticking out, sandy face, big shiny black nose, one eye open and looking at you, the other shut in a wink. Tiny Bramble on top in her huge acorn hat, paw over her eyes, looking the wrong way.

## 12. Session length
"Fast" is a child who scrubs at 2000 units/s without a pause, tries one or two wrong things per search, and needs 1.1 s to look up and get to the next thing. The T values set this floor, not finger speed. "Granny cheats" is seven finds at 1.7 s (fast) or 2.6 s (typical); the dawdler finds two, then the 10 s pass and the other five give themselves away.

| seconds | round 1 | round 2 | round 3 | round 4 | changes | reveal | bouncing | big one, heap | count | Granny cheats | last joke | total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| fast | 14 | 17 | 19 | 9 | 5 | 5 | 12 | 5 | 6 | 12 | 4 | **1:48** |
| typical | 30 | 40 | 40 | 25 | 5 | 5 | 14 | 5 | 6 | 18 | 4 | **3:12** |
| dawdler, with help | 45 | 60 | 55 | 35 | 5 | 5 | 14 | 5 | 6 | 25 | 4 | **4:19** |

**Build order:** 1. pointer, fuel, jelly and laughs with one fox, until rubbing it is a joy. 2. The giant at rest, breathing, winking, sitting up. 3. The other hiders and Bramble. 4. Rounds. 5. Finale. 6. Seasons, Grandpa. Suggested files: `index.js`, `tickle.js`, `laugh.js`, `giant.js`, `hiders.js`, `bramble.js`, `scenery.js`.
**Testing:** the robot always starts with an empty memory, so also run `play.mjs --full` with `FIRST_VISIT` set to 1 and to 2 (2 is the Grandpa visit; the robot takes the hill behind first, so try the front hill by hand), then set it back to 0. By hand: a palm resting on the meadow while the other hand taps everything; scrubbing at full speed (no stage skipped, no sound pile-up, no line cut off); rubbing only the sky for 40 s (help must climb to step 3); rubbing only the nose in round 4 (the reveal comes in about 6 s); mashing Granny while she tiptoes (she arrives within 3.6 s of walking); in the last search finding two and then only watching (everybody comes out by themselves, Bramble last). In the screenshots check: does the hill read as a hill in round 1 and as Granny in round 4? Does the picture card match her, and is it whole in the opening on a phone in landscape? Are friends, hats and log on the ground and inside the safe box, at rest and when she sits up? In both orientations: is the smile on the sandy face, do both feet show on all six steps, and can every Grandpa-visit clue be seen?
