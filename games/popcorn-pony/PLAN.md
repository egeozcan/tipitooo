# Popcorn Pony: plan

id `popcorn-pony` · land `farm` · lane `count` · title "Popcorn Pony" · say "Popcorn Pony!" · skill "Counting to five, and how many more"

## 1. Pitch and skill
It is a hot golden afternoon, and five chicks in winter clothes keep climbing the hay stack to look for snow; they get stuck and peep for help. The child feeds corn to Dumpling, a barrel-round pony and cheerful show-off: every kernel he eats POPS in his tummy, shoots out of his ear as popcorn and bounces him up exactly one bale, "ta-daa!". At the end one giant ten-kernel cob blasts him right out of the top of the picture, everybody stares up in silence, and then it snows: popcorn, over the whole farm.
**Skill:** one-to-one counting to 5, picking the amount that fits, "how many more", and two amounts making one. **One verb: feed** (drag a cob to the pony). The rule a child must be able to say after one minute: **one kernel = one pop = one bale = one note.**

## 2. The characters
**Dumpling** is a Shetland pony who believes the farmyard is a circus and he is the star. He is never embarrassed: landing on his bottom is also a trick. He plays to his audience (a cow, joined by two ducks later) and peeks to check that they are watching.
- **Silhouette:** barrel body, four stubs for legs, big head turned to the viewer, broom tail, and two ears.
- **Odd detail:** his ears. Normally small leaves (40 high); just before a pop **one ear blows up like a paper bag (88 high) and wiggles**, the popcorn shoots out of it, and it flaps down empty. Left and right take turns. It is the "get ready" sign on which a child draws breath and says the number.
- **Idle:** breathes, tail swishes; every 6 s tries a pose and glances at the cow. When he is ready to eat: licks his lips, eyes on the cobs, mouth opens and shuts every 2.5 s, and the cobs hop once in a wave. A poke tickles him: `giggle`, one of 3 poses.
- **While a cob is held:** his eyes follow it. Mouth and eyes open with its size: one kernel gets a polite little "o", five kernels get eyes like plates and a wide-open mouth.

**The chicks** are fluffy yellow balls in winter gear, each one a different outline: bobble hat, very long scarf, huge earmuffs, wellies, and always last, the smallest one with a sledge. They shade their eyes with a wing and search the sky. **They are always one beat too slow:** when Dumpling bounces past, the chick hops onto his rump, the next pop throws it off and it lands back on its own bale, giggling. So the child sees the rule: *you can only get on when the pony stops, and he stops when the corn is used up.*

**What they want is a picture:** a thought bubble (120 x 95) with a small white hill, a sledge on it and three fat snowflakes. It hangs over the chick for 3 s in the opening and whenever a chick has climbed up and got stuck, once over all five together before the giant cob, and it bursts into the real thing when the popcorn falls.

## 3. The toy
### One kernel is one thing, all the way
The child can follow the same kernel through four places: **in the cob > a glowing lump in the tummy > up into the ear > a popcorn lying on a bale.** Never show more or fewer than were fed; every ride counts from "one". Corn is food and stays food: no kernel, lump or popcorn ever has a face.

1. **Eat.** The cob glides to his mouth (250 ms) and he eats along the row like a typewriter: every 130 ms one kernel vanishes (`munch`) and one lump appears in his tummy (`bubble`, pitch 1 + .1 per lump). At the end of the row a `ding` (vol .4), and the bare core flips over his shoulder.
2. **Rumble.** Legs tremble, lumps glow and jiggle, belly drum synth, until the first POP: 400 ms after the `ding` (first feed of the game 1400 ms: he stares at his tummy, "uh-oh", then a held breath of silence).
3. **Pops,** one after another, each with flight time f:

| when | what |
|---|---|
| POP - 300 | the next lump wanders from tummy to ear base, the ear blows up and wiggles 12 degrees at 14 Hz |
| **POP** | `pop` (pitch 1 + .06j) + popcorn synth; the ear fires a popcorn 230 high; he flies in an arc to the next bale; the following lump swells in the middle of his tummy, asking to be poked |
| POP + f - 180 | Tipi says the number (early, because speech starts late) |
| POP + f: **landing** | the column dips 10, its top bale flashes `sun`, plays **its own note**, 4 straws fly, a round paper tag with the digit j pops out on the bale's front; "ta-daa" pose until the ear fills again |
| landing + 150 | the popcorn drops onto the front lip of that same bale and stays there: one popcorn per bale. Popcorns stay until the slide; the tags of a ride vanish when the next cob is eaten |

Bale notes (marimba, 350 ms, vol .6), 1 to 11: `C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5`. The note belongs to the bale, so higher is always higher.

4. **Stop.** After the last landing: the full ta-daa pose, 500 ms, with brass G4 (90 ms) then C5 (350 ms). The cow stamps, the ducks hop. That fanfare is the full stop of every count: the last number was the answer.
### Who sets the beat
- **He does, if nobody pokes:** one landing every **850 ms**, steady, so everyone can count along.
- **The child does, by poking him.** A poke is never needed and always works. From 150 ms after a landing the ear blows up in 100 ms and POP: one touch, one pop, one number. A poke that comes earlier (eating, rumbling, flying) is answered at once with a belly jiggle and a "pff" whose pitch rises from poke to poke, and it is remembered (one at most) for that first possible moment. After the first poke in a ride he waits for the child: left alone, his next landing then comes after 1400 ms instead of 850.

```
land(t):  landing = t;  popAt = queued ? t + 250 : t + (poked ? 1400 : 850) - f;  queued = false
          // f = flight time of the coming pop. The 'ding' counts as a landing too; unpoked, its pop comes at t + 400
poke():   poked = true;  standing && now >= landing + 150 ? popAt = min(popAt, now + 100) : { queued = true; jiggle; pff }
          // standing but too early: popAt = landing + 250
```
- **Every number is spoken, "One!" included, however fast he is poked.** The beat takes care of the words: at least 250 ms to the POP and 260 ms in the air lie between two landings, so 510 ms, time enough to say one number. No number is ever skipped.
- A five-kernel ride takes 5.5 s by itself and 4.4 s when poked, with the child doing every pop.
### Every number has its own trick
So the child wants to try each cob "to see what it does". The stop pose is the pose of the last number.

| pop | flight | f | landing pose |
|---|---|---|---|
| 1 | small neat hop | 260 | curtsy, one hoof up |
| 2 | kicks his back legs out sideways | 300 | both front hooves up |
| 3 | twirl (x scale runs through one cosine turn) | 360 | hooves wide, chin up |
| 4 | forward somersault, 360 degrees | 400 | plop on his bottom, beaming |
| 5 | double somersault, 720 degrees, trailing straw | 460 | the splits, burst of 12 straws |
| 6 to 9 | finale only: tricks 1 to 4 again | | |
### Other touches that always answer
- **Tap a bale:** it dips, flashes and plays its note, and any popcorn on it hops. If it is above Dumpling, a tag shows **how many pops it takes to get there** (his next bale is 1) for 1.5 s, and Tipi says the number (not during a ride: that count stays clean). Tapping upwards therefore counts aloud and plays the scale. The stack is one touch area that snaps to the nearest column centre; flash and tag always show which bale answered.
- **Tap the chick:** it peeps once per bale it is away while those bales flash one after another: the answer, as a little tune.
- **Pick up a cob:** its kernels hop one by one, 110 ms apart, playing the notes of the bales he would land on (vol .25). A matching cob sings the same tune as the chick. Count it, look at it or hear it: all three work.
- **Bring a cob while he is still busy:** he holds up a hoof, cheeks full, "mm-mm!" (two short `munch`, pitch 1.4): still popping! The cob glides home, and when he is ready again it is this cob that hops first. A cob dropped beside him glides home and he sniffs after it.
- Cow: "moo", chews faster. Ducks: `squeak` pitch .6, a hop. Weathervane: spins. Hayloft hatch: a mouse peeks out. Clouds squash.
- **Anywhere else:** `kit.ring` + `rustle`, a straw flies up where the finger landed, and yard popcorn within 75 of it hops. This is one sprite, the **ground**: a transparent rect -1500 to 2700, the very first in the `back` layer, with `kit.tap(ground, pt => ...)` that returns nothing. No raw pointer exists before pop ten, so a resting thumb never blocks a cob: taps work with any number of fingers and leave the kit's one drag slot free. Art without a tap of its own (bubbles, tags, popcorn, fence, dusk) is drawn with `pointer-events="none"`, or it would swallow the touch before the ground gets it.

`ladder(from, n, {step = 260, tags = false, voice = false})` lights bales from+1 to from+n in turn with their notes. It serves the climbing chick, the tapped chick, the "how many more" reaction, the help and the round 4 recap. Build it once.
### The slide
From wherever he is he plops on his bottom and shoots down, hooves up: 110 ms per bale (900 ms at most), each bale playing its note on the way **down**, straw flying. He flicks every popcorn he passes into the yard and lands (in the yard, in a loose heap of hay) with a `thud`, a puff and a ta-daa on his bottom. Rescued chicks squeal along on his back. **All popcorn stays in the yard for the whole game** (cap 40): the farm visibly fills up with what the child popped.

## 4. Beat by beat
Five progress dots: 4 rounds and the finale. Never call `freeze()`.
### Rules of the stack (state: `k` = his bale, 0 is the yard; `chicks` = [{bale, saved}])
After a ride of n he is on `k + n`. Above the top bale there are always four more spots: roof, weathervane, cloud A, cloud B. He is fed at most one bale below the top and no cob has more than five kernels, so **every kernel has a spot**.
1. A chick on bale k: **rescue.** It leaps on his back (300 ms), "PEEP!", and sits in the circus pyramid.
2. Still a chick above him: he **stays there** and opens his mouth for more.
3. No chick above him, but one below: he **slides** back to the bale he started this ride from, or to the yard if no chick is above that bale either. Ready to eat again at most 2.5 s after the last pop: pose 500, "oh!" 250, slide up to 900, landing 250.
4. All saved: he slides to the yard and the round is over.

**Tray.** When he has stopped for good (after any slide), the eaten slot grows a new cob within 250 ms. Its number, seen from where he now stands:
- no cob on the tray reaches a chick exactly: **the number that does** (nearest chick above). So one right cob is always there.
- otherwise, after a ride that went too far: a number **smaller** than the fitting one that is not on the tray yet (if there is none, the fitting one again). So for a child who always takes the biggest cob, the biggest soon is the right one.
- otherwise any of 1 to 5 that is not on the tray. In round 4 the slot simply stays empty in the last two cases.
### Opening (playable at 0 s)
Dumpling stands in the yard, mid-bow, the cow watching. The bobble-hat chick is on bale 3, snow bubble over its head, searching the sky, then looking down with wobbling knees: "peep! peep!". Three cobs, one fat kernel each. At 0.3 s: "A chick is stuck! Feed Dumpling some corn!" One cob hops every 3 s until the first grab.
### Round 1: one kernel, two kernels (about 20 s). New: the rule
- Tray 1, 1, 1; chick on bale 3. Nothing can go wrong. Picking up a cob here always lights the bales he will reach, too.
- First feed: the long rumble, the held breath, POP. He lands on bale 1, astonished for 200 ms, then delighted: ta-daa! "One!" The chick reaches down, he opens his mouth, `ladder(1, 2)` shows the gap. The eaten cob is back, and now all three grow a second kernel, pop, pop, pop, a cob already in the child's hand too: "One kernel, one pop! Now two!"
- Second feed, whichever cob: two lumps, two pops, "One! Two!" Rescue, slide, cheer: "Two kernels, two pops!" Then, queued: "That chick is looking for snow!"
- **Between rounds** the tray is ready the moment he has landed. While the cheer plays, the next chick comes out from behind the stack and climbs, one hop, one note and one peep per bale (200 ms each): the child hears the number before being asked for it. It looks for snow (bubble), looks down, gets stuck. The round's line follows 1.5 s after the cheer (section 9), but the child can feed before it.
### Round 2: which cob? (about 25 s). New: amounts, and the sleepy ear
- Chick on bale 3 or 4. One duck has joined the cow. Tray, shuffled: {2, 3, 5} for 3, {2, 4, 5} for 4. "How many pops to that chick?" Short, exact or far: each is a real ride with its own answer (section 5).
- **The sleepy ear,** once per game, on the first ride from here on that would reach a chick with 2 kernels or more, and never while help is on. By then the child has seen the rule hold. He lands one bale short, strikes the pose, and **the fanfare sticks after its first note.** The cow starts to stamp ... and stops. His left ear, the one away from the chick (count the turns so that it is the last), has nodded off: it hangs down half blown up and **puffs in and out with every snore** (1 to 1.6 of its size, 700 ms per breath), and the last lump lies in his tummy, dim, slowly swelling and sinking along. Dumpling, cow and chick all stare at the ear, then at the tummy. The chick coughs. "Wait ... there's one left in there!" Poke him, or wait 2.2 s: `squeak`, the lump lights up, the ear snaps full, and the loudest POP of the rounds throws him up backwards to the chick, where the missing second note finally sounds. A remembered poke is dropped here, and pokes in the first 900 ms only make the ear snore louder and fatter (1.9), so nobody pokes the joke away. A child who counted 4 kernels and 3 pops knows it before Tipi does. Cheer: "Four pops, right to the chick!"
### Round 3: two chicks (about 35 s). New: counting on from where he stands
- The second duck arrives. Two chicks climb together; one stops at bale a, the other goes on to b. (a, b) is one of (2,5) (1,4) (3,5) (1,5). Tray, shuffled: **{a, b - a, b}**. "Two chicks! Feed him, and you count!"
- Tipi now keeps quiet during the pops: ear, note and tag leave a gap for the child's own voice. He only joins at the stop: "Three pops!" (With help on, he counts again.)
- Every cob on this tray leads somewhere: a fetches the first chick, and then b - a counts only the gap from him to the second; b flies past the first straight to the second; b - a stops between or before them and another tray cob finishes the job. Any order is right.
- The tempting mistake: feeding b while already on a. He sails on to the top bale, the roof, the weathervane or a cloud, which is worth seeing, and slides back to a.
- After the first rescue: "One more chick! How many more?" Cheer: "Both chicks are on board!"
### Round 4: two cobs (about 30 s). New: no single cob is enough
- The smallest chick drags its sledge, bump, bump, right to the top bale T. First play T = 5, tray **{4, 1, 3, 2}**, four cobs. "So high! This one needs two cobs!"
- Whichever cob comes first, exactly one partner fits. After the first stop, `ladder` shows the gap and he pats his empty tummy: "More! How many more?"
- Rescue, then the recap: all T bales light up in turn (1300 ms together) while Tipi says "Three and two make five!" as the praise of this round. Only the cobs that brought him to where he stands are named: one that flew past the chick, so that he slid back, does not count. (Up to three cobs are named, with more it is "Five pops!".) The slide and the giant cob wait until the last bale has lit up.
- Then the slide down, on the sledge, far too small for his bottom, with a pyramid of five chicks on his back. Later plays: the stack grows first. The bales squeeze together (500 ms) and new ones thud on top, continuing the scale: T = 6 {5,1,4,2} or T = 7 {5,2,4,3}. The sledge ride takes the extra bales down with it, thud, thud, and the stack is back to five for the finale.
### Finale: the giant cob (about 50 s)
1. **Feed, 5 s.** The tray is empty (a small cob still in the child's hand bursts into one popcorn when let go); the chicks hop off and line up along the yard with their sledge. They sigh up at the sky, and one big shared snow bubble (260 x 160) floats over all five for 2.5 s, or until he takes the giant cob: no bubble ever hides him, and a chick's own bubble goes as soon as he jumps to its bale. Meanwhile a giant cob (two rows of five kernels, 320 x 170) rolls in: "Ooh, the giant cob! Feed him!"
2. **Munch, 2 s.** Two typewriter rows, two `ding`s. Pony and belly swell to 1.25 of his size, ten lumps in two rows of five. The bales rattle.
3. **Ten pops,** everybody counts, each chick jumping on its numbers: "One! Two! ..." He climbs the five bales, thinner by .05 per pop, then roof (6), weathervane (7, spins once with it), cloud A (8), cloud B (9), getting smaller with the distance. Up to nine he stays in the picture, ears and all (section 7). Beat and pokes as in section 3. The tags stay on.
4. **Ten.** Both ears at once, the biggest POP, `slide` pitch 1.2, and for the first time ever he shoots **out of the top of the picture**: up to `stage.view.y - 200` in 700 ms, not just past y 0, because a phone in portrait shows much more sky.
   - **On pop ten the touches change over, once and for all.** A second transparent rect, the **glass**, goes into the `front` layer over everything. It covers all the old taps, so there is nothing to switch off. Every finger now ends in one function `touch(pt)` with three modes. **Hush** (steps 4 and 5): a very soft `tap` and a small ring. **First** (6): pops a falling popcorn within 90 of the finger, otherwise like hush. **Snow** (7 and 8): the full toy.
   - **The first finger sweeps, every further finger pops where it lands.** The first uses the game's only `kit.pointer`, created now: `down` calls `touch`, `move` calls it again after every 40 units of travel (not in hush). The others reach `kit.tap(glass, touch)`, which is `enabled = false` at rest, set to `true` in the pointer's `down` and back to `false` in its `up`. So both hands can hit the snow, and a thumb resting on the edge takes nothing away.
5. **Silence, 2.4 s.** Dusk falls: in the first 1.2 s everything behind the chicks sinks into soft violet (section 8), and it stays so to the end. Even with the sound off, something is about to happen. All idle motion stops. The cow stops chewing. Nine pairs of eyes look up (five chicks, cow, two ducks, and the mouse in the hayloft). One straw sinks down. Tipi says nothing.
6. **One popcorn,** 64 wide and the brightest thing in the picture, floats down (1.6 s) and lands on the smallest chick's head: "tik". It squints up at it. A second one, just as big: "tik", on the cow's nose. If the child pops one on the way, a crumb lands there instead. "Is that ... snow?" The snow bubble swells over the five chicks and bursts: `bubble`, and its flakes tumble out as popcorn.
7. **SNOW.** A C major chord (choir, 1.5 s), and popcorn falls over the whole visible screen: 34 pieces, 40-70 wide, 110-170 units/s, swaying. "It's snowing popcorn! Pop it!"
   - **The finger is the toy.** Every piece within 75 of it, tapped or swept, **pops again** to double size with a note (C5 D5 E5 G5 A5) and three crumbs; where nothing is near, a new piece pops out of the air under the finger, so no touch is empty, whichever finger it is. Cow and ducks snap at a piece that pops within 130 of them, chicks leap at it.
   - The farm gets whiter in 4 steps, one per 3 pops or 1.5 s, whichever is first: yard floor, barn roof, cow's head and fence, and finally one smooth snowy slope over the stack. Then the chicks have their snow: all five race down on the sledge (1.3 s, "wheee"), hop back up the bales in notes, and again. "The chicks have their snow!"
   - **It lasts as long as the child plays:** at least 8 s; from then on it ends after 3 s without a new `touch` (14 s for a child who never touched; a finger that only rests does not count), at the latest after 30 s. A thin fall goes on until the very end and stays poppable, so the toy is never snatched away.
8. **Where is Dumpling? 6 s.** A falling whistle, a shadow on the ground, FLUMP: he drops head first into a popcorn drift at the front (one of 3 places). **Only two ears stick out.** "Whose ears are those?" The drift lies above the glass with a tap of its own, which works even while another finger rests. Poke it, or wait 3 s: both ears blow up, POP! He bursts out in a wig of popcorn, scale 1.5, centre stage, on his bottom, hooves wide. The sledge races through, the chicks fly onto his back as a pyramid, everyone cheers: **TA-DAAA!** (brass G4 G4 C5 E5 G5.) After 1.6 s `kit.win()`.

## 5. When a try doesn't fit
- **Too few** (he stops below a chick): a proud ta-daa, then he sees the chick and stretches a hoof up; it stretches a wing down; they don't reach. The missing bales flash one by one (`ladder`): the gap is what the child needs next. He stays where he is, so nothing is lost. No line ever names a mistake, only what happened and what is missing.
- **Too many:** the chick hops on, is popped off again, and he goes on up, to the top bale, the roof, the weathervane (one turn, dizzy) or a cloud: a ta-daa to nobody. He looks around, spots the chick far below, "oh!", slips and slides. The chick jumps over him as he shoots past. After the slide: `kit.miss(chick)`.
- **Help** counts the rides since the last rescue in this round (round 4: without the first cob, which always stops short). Once on, it stays on until the round ends; the count starts again after a rescue.
  - **Two rides without a rescue: match by eye.** As soon as a cob is held, kernel and bale light up **together**, one pair after another (560 ms, so that each number is heard whole), kernel 1 with his next bale and so on, tags included, and the bales it would reach stay puffed up while it is held (above the stack, roof, vane or cloud wobble instead). The child sees "this cob goes to there". Tipi counts these pairs and the pops aloud, and the right cob hops every 3 s.
  - **Three rides without a rescue: any cob is right.** All cobs, one in the hand included, turn into the exact number from where he stands, kernels popping in or out one by one, so the next feed rescues, whatever it is. The child still counts it and sees it fit.
- **A child who can't count yet still learns it here:** round 1 gives one pop, then two; the chick climbs with one note per bale; every ride is counted with tag, note and voice; a wrong cob shows its own amount; bales can be counted by touch; the match by eye ends in the same spoken count. By the finale they have heard and seen about fifteen counted pops and say the ten along.

## 6. Surprises, and what changes between plays
**Surprises:** the first pop out of an ear; the ear that snores; landing on the weathervane; the silence and then the popcorn snow; two ears sticking out of the drift.

| changes | how |
|---|---|
| target bales, trays, places of the cobs | random within the sets above; never the same (a, b) twice running (`kit.save`) |
| gear order of the first four chicks | shuffled |
| sleepy ear | play 1: from round 2. Later: from round 2 or from round 3 |
| round 4 height | play 1: 5. Play 2: 6. From play 3: 5, 6 or 7 |
| the giant cob and the snow it makes | play 1: golden, cream snow. Play 2: ruby kernels, pale pink and cream. Play 3: rainbow kernels, snow in pale berry, lagoon, sun and cream. Then random |
| where the ears stick out | 3 drifts |
| sky | golden, pink or lavender late afternoon (light tones mixed about half with snow) |

## 7. Layout (stage units; Dumpling's origin is between his feet)
| | landscape 1200x800 | portrait 800x1200 |
|---|---|---|
| ground line G | y 600 | y 880 |
| his start (spot 0) | (120, 600) | (90, 880) |
| stack with N bales up: x range, column width w | 245-995, 750 / N (N=5: 150) | 140-740, 600 / N (N=5: 120): on the top bale his nose ends before x 800, the edge of a phone |
| step height h | 350 / N (70) | 500 / N (100) |
| spot i (tread centre), i = 1..N | (245 + w(i - .5), 600 - h i) | (140 + w(i - .5), 880 - h i) |
| his size s in yard and on the stack, N = 5 / 6 / 7 | 1 / .8 / .7 | .85 / .8 / .7 |
| spots N+1 to N+4 (x, y, s): roof | (1090, 235, .8) | (684, 281, .8) |
| weathervane | (1010, 150, .55) | (650, 215, .65) |
| cloud A | (800, 140, .5) | (430, 190, .55) |
| cloud B | (610, 118, .42) | (230, 150, .45) |
| 3 cobs | (230, 730) (600, 730) (970, 730) | (200, 1010) (600, 1010) (400, 1140) |
| 4 cobs | y 730, x 155 452 748 1045 | (200, 1010) (600, 1010) (200, 1140) (600, 1140) |
| giant cob | (690, 700) | (385, 1060) |
| audience (feet): cow, duck 1, duck 2 | (1105, 600) (1035, 622) (1180, 626) | (130, 660) (250, 668) (45, 668), behind a fence on the hill, scale .8; fence and audience stand behind the hay |
| chicks lined up in the finale; shared bubble | y 686, x 190 + 62 i, scale .8, so that the tag on bale 1 stays in sight; (400, 440) | y 950, x 210 + 62 i; (352, 716) |
| drifts for the ears | (330, 700) (600, 715) (880, 700) | (210, 1050) (400, 1090) (600, 1050) |
| final ta-daa | (600, 760), scale 1.5 | (400, 1150), scale 1.5 |

- N = 5, only in a later round 4 it is 6 or 7. The finale always has 5, so the exit on pop ten is the same every time. At scale 1 he is 200 wide, 175 high, and on roof, vane or cloud never bigger than on the stack.
- **Arc of a pop:** height `min(95 s, y - 10 - 178 s)` over the target spot at y, and in no frame are his feet higher than `y = 10 + 178 s`. In the air his ears get further up than that, 230 s over his feet when a pop stretches him and 257 s on top of a somersault, and the sky above the safe box takes the rest. Where there is hardly any (a phone held sideways) he flies lower, but never less than 36 over the target, and curls up smaller on the way, as much as it takes to keep his ears in `stage.view`. `s` includes how much the giant cob makes him swell. Only pop ten breaks this.
- **Chicks on the stack** stand at tread centre + .25 w, drawn **in front of** Dumpling, and do not shrink with N (r 34, the smallest r 29). One bale short, his head ends 11 to 46 units before the chick, so the key moment is always clear. Snow bubble 150 above the chick, clamped 65 inside the safe box.
- **Drop zone,** two circles that together cover him: mouth, spot + (62, -110) s, and belly, spot + (-20, -80) s. **In the yard** r 125 and 105, because the cobs lie close. **From bale 1 upwards, and for the giant cob,** r 185 and 160: these drags are up to 700 long and children let go early. A cob let go beyond the yard radii is snapped up: his neck shoots out up to 70 towards it (120 ms, `chomp`) and pulls it in. In every layout above a finger that grabs a cob at its nearest edge, even one with five kernels, and slips 14 units is still outside both: nudging never feeds him. `targets` always returns both; while he is busy `onDrop` returns false and plays the "mm-mm" of section 3.
- **Touch sizes:** 3 cobs `hit: 85`, 4 cobs `hit: 65`, art 110 high and 46n + 60 long. Chick `hit: 70`. Dumpling is poked through an invisible sprite of its own that follows him at (0, -80 s) and does not shrink with him: its art is a circle r 105 (not the kit's `hit`, which can only grow), scale 1.33 during a ride, back to 1 after it, so he is easy to hit even in flight and up in the clouds. Its handler returns nothing, because the kit ignores taps while a returned promise runs. Ground and glass: the whole screen. Snow: 75 around the finger, drift r 120. Popcorn in the yard rests in the band G+12 to G+35, never among the cobs.
- Keep his place as numbers (`from`, `to`, `t`) and compute x, y from `spot()` every frame; then turning the screen mid-flight just works. `onLayout` re-places columns, chicks, bubbles, popcorn (stored as bale index or yard fraction 0-1), cob homes (`ctl.home`) and audience.
- **A cob changes its number with `setKernels(cob, n)`,** never with `art()`, which would pull the touched element out from under the finger. Every cob has all five kernels drawn from the start; the function pops the `.k` groups in or out (scale 0 to 1), slides them and the husk so the row stays centred, and sets the length of the core by attribute. Kernels have `pointer-events="none"`, so a finger always lies on the core, the husk or the hit circle, and these never leave the picture. It therefore works the same on the tray, while gliding and **in the child's hand**, in round 1 as in help step 3; there its little tune (section 3) starts again. A cob counts as what it shows when it is let go, and from then on its number stays put.
- **A cob that has left the tray,** eaten or shrinking away for a new set, can no longer be picked up, and touches go right through it: to the new cob in its place, to Dumpling (a poke while he munches) or to the ground.
- Layers, bottom to top: back = ground, barn, audience, clouds; main = columns, dusk, settled snow, popcorn on bales and yard, Dumpling, his touch circle, chicks, bubbles; front = cobs, held cob, and from pop ten glass, falling snow, drift.

## 8. Art
**Contrast by day:** everything yellow and brown that matters stands in front of pale green, muted pink or tan, never on yellow sky.
**Contrast in the finale:** cream popcorn on the day sky has only 1.1 to 1.35 : 1, so the day has to go. **Dusk** is one plain rect in `grape.shade` between the hay columns and everything in front of them, opacity 0 until the silence, then .55. Sky, hills, barn, stack and audience go dim; chicks, popcorn and Dumpling keep their full light and seem to glow. Cream then has 2.75 : 1 or more on all three skies, 3 : 1 or more on hills, barn, yard and bales. Snow that has settled is lilac, `mix(cream, grape.light, .6)`, so falling popcorn shows in front of it too, and brown Dumpling and the yellow chicks stand out on it.
- **Background:** sky gradient from `mix(grape.light, snow, .55)` to peach `mix(tangerine.light, snow, .45)`; low pale sun at the left; two hill layers `mix(leaf.light, sand.light, .5)` and slightly darker, horizon landscape y 330, portrait y 480; **barn** in `mix(coral.shade, sand.base, .5)` with cream trims, a round hayloft hatch with a mouse at landscape (1090, 350) portrait (600, 345), ridge landscape (1010, 190) portrait (650, 260), weathervane shaped like a running pig; farmyard floor, tan `mix(sand.shade, cocoa.light, .35)`, from G down.
- **Hay column i:** one sprite, i bales high, origin at the tread centre, bottom hidden behind the yard edge. Top bale bright: `mix(sand.base, sun.base, .3)`, shade strip right, two coral twine bands, straw tufts sticking out at the lip. Bales below: `sand.shade`, quiet. Parts: `.top` (flash), `.tag` (snow circle r 30, for N > 5 r 28 and overlapping the bale edge, digit 44 high in cocoa.shade). `.puffed` = top bale 1.12 wide.
- **Dumpling** (all y negative upwards): body ellipse (-10, -78) 82x62 `cocoa`; tummy patch `sand.light` with up to 5 lumps r 15, 29 apart at y -66 (`sun`, tangerine rim, soft glow, dim while the ear sleeps; giant cob: rows at y -80 and -50); coral and white striped blanket (-18, -134) 86x34, like a popcorn bag; four legs 26x34 with ink hooves; head (62, -122) 92x84, sand muzzle (70, -98) 64x40, two nostrils, cheeks; eyes r 11 with look direction; scruffy sand mane tuft and broom tail. Parts to move: `.earL .earR` (scale from the base, 1 to 2.2, leaf shape turning into a puffy bag; `.earL` can hang down and puff), `.jaw`, `.eyes` (normal, wide, happy, dizzy), `.legsF .legsB`, `.hoof` (held up for "mm-mm", works in every pose), `.tail`, `.lump0-9`. Poses as groups to show or hide: stand, tuck (flying), hooves-out (ta-daa, body tilted -18), sit (slide, finale), splits.
- **Chick:** ball r 34 `sun`, tuft, tiny tangerine beak and feet, one wing that can shade the eyes, wave and reach. Gear: coral bobble hat; lagoon scarf that flutters 70 long; berry earmuffs as big as its cheeks; leaf-green wellies; the smallest (scale .85) with a cocoa sledge on a rope; stuck on a bale, it stands on it. On his back at scale .55 as a pyramid: (-66,-140) (-34,-146) (-2,-142) (-50,-172) (-18,-174); each follows his jumps 60 ms later than the one below.
- **Snow bubble:** snow-white cloud with two small dots leading down to the chick; inside pale blue sky, a white hill, a cocoa sledge on top, three flakes with six thick arms in `ocean.light`.
- **Cob:** pale core `sand.light` capsule 46n + 24 long; n kernels in one row, each 42x50, a fat rounded drop in `sun` with highlight and a visible gap of 4; three open husk leaves in `leaf` behind and below; shadow. Kernels are separate `<g class="k">`, always five (section 7). Giant cob: two rows of five.
- **Popcorn:** cream `mix(snow, sand.light, .5)`, 3-4 overlapping lobes with a broad `sand.shade` underside (the edge that shows on bales and sky by day) and one `sun.shade` speck; 4 shapes, 44 wide, the first two of the snow 64. Tints on later plays are the light tone mixed half with snow, never the base tone, which would vanish in the dusk. Settled snow: the whole yard floor and later the slope over the stack as plain shapes with a lobed upper edge, rows of lobes on roof and fence, a cap that is part of the cow (about 80 circles in all).
- **Audience:** cow (cream with cocoa patches, 170 wide, jaw chews, head lifts), two ducks (white, one with a fringe). Eyes of all of them can look up.

## 9. Voice and sounds
Count words, one per pop (rounds 1, 2, finale, or help): "One!" to "Ten!"

| moment | lines (never the same twice running where there is a choice) |
|---|---|
| start | "A chick is stuck! Feed Dumpling some corn!" |
| round 1 | "One kernel, one pop! Now two!" · cheer "Two kernels, two pops!" · "That chick is looking for snow!" |
| round 2 | "How many pops to that chick?" · "Wait ... there's one left in there!" · cheer "Four pops, right to the chick!" (real number of this ride) |
| round 3 | "Two chicks! Feed him, and you count!" · "Three pops!" · "One more chick! How many more?" · cheer "Both chicks are on board!" |
| round 4 | "So high! This one needs two cobs!" · "More! How many more?" · cheer "Three and two make five!" (real numbers) |
| too few | "Not there yet. How many more?" · only when exactly one bale is missing: "Nearly! Just one more pop!" |
| too many | anywhere: "Whoosh! Right past the chick!" · only on the roof: "Wheee! All the way to the roof!" · only on the vane: "Round he goes! And down again!" · only on a cloud: "He's up on a cloud!" |
| finale | "Ooh, the giant cob! Feed him!" · "Is that ... snow?" · "It's snowing popcorn! Pop it!" · "The chicks have their snow!" · "Whose ears are those?" · "Ta-daa!" |

**The answer of a count is always heard whole.** Everything Tipi says after the last number of a ride goes out with `{queue: true}` ("Three pops!" and only then "One more chick! How many more?"). Only "Three pops!" cuts in, because it answers whatever Tipi was asking. `kit.cheer` cannot queue, so it waits until the last line is over (`talk.quiet()`), and the line of a new round waits for the cheer: `talk.cheer()` counts its speaking time, as the kit does not report it.
`kit.instruction` speaks the first line of each round, the giant cob line, "It's snowing popcorn! Pop it!" and "Whose ears are those?", so the voice button always repeats what there is to do.

**Sounds:** kit `munch bubble ding pop thud slide whoosh giggle squeak rustle tap`, `snore` at vol .25. Peep = `squeak` pitch 1.6. Moo = `toot` pitch .45. No background music: notes, pops and the child's own voice need the room. Synths:
- *Rumble:* sine 55 Hz with 9 Hz tremolo, rising to 75 Hz until the first pop, plus low-passed noise at 200 Hz, vol .2.
- *Popcorn burst* (added to `pop`): noise through a bandpass 1800 > 700 Hz, 60 ms, vol .5; pop 10: 180 ms, plus a sine thump 120 > 45 Hz.
- *Ear blowing up:* noise bandpass 500 > 1400 Hz, 300 ms (poked: 100 ms), vol .12: the breath in before each number. *Pff* of an early poke: the same downwards, 90 ms, pitch +10% per poke.
- *Falling whistle:* sine 1400 > 300 Hz, 900 ms, vol .2.

**Without voice:** the snow bubble carries the wish and its fulfilment; tags, notes, flashing bales and the reaching chick carry the counting; the open mouth and the hint hand show the feeding.

## 10. nextMove
| state | returns |
|---|---|
| ready to eat | `{ drag: [cob, mouthPoint] }` (all points: plain `{x, y}` from his current place) with the cob that reaches the nearest chick above exactly, else one that reaches another chick exactly; round 4, first cob: the largest whose partner is on the tray |
| eating (up to 1 s), rescue, slide, landing (up to 3 s), flying back in the finale (1.2 s) | `null` |
| kernels still in his tummy, sleepy ear included | `{ tap: tummyPoint }` (true: a poke pops the next one). No such ride lasts 7 s, so a child who only watches sees no hand |
| giant cob on the tray | `{ drag: [giantCob, mouthPoint] }` |
| the whole ride on the giant cob, pop ten, the silence (13 s) | `null`: the pops come by themselves, and even after a poke he never stands still for more than 1.2 s |
| the first two popcorns | `{ tap: popcorn }`, the one that is falling, else `null` |
| the snow | `{ path: [...] }` from the piece nearest the middle through the two next to it: the hint hand shows a sweep |
| ears in the drift | `{ tap: driftPoint }` |

**The hand never interrupts a watching child.** Its 7 s run from the last touch, so after a long ride it would appear at once and give the answer away. `kit.thaw()` starts the 7 s afresh (harmless without a freeze): call it whenever he becomes ready to eat, when the giant cob has rolled in, at the first falling popcorn and when the snow starts.

## 11. Menu icon
Golden peach background, one big hay bale along the bottom edge. Dumpling fills the picture in mid-air, seen from the front quarter: hooves flung wide, enormous grin, coral-striped blanket, left ear blown up like a bag and three fat popcorns shooting out of it to the upper left. One chick in a bobble hat clings to his back. No text, no digit. Ids prefixed `popcorn-pony-`.

## 12. Session length and tuning
Round 1: 20 s, round 2: 25 s, round 3: 35 s, round 4: 30 s, finale: 45 to 65 s: **about 2 min 45 s** when every cob fits, 3 to 4 minutes with a few rides past the chick (8 s each). At least 8 feeds, about 15 pops before the finale, then ten more.
**Tune in this order:** (1) one feed of three kernels: eat, ear, pop, land, ta-daa, until it is funny ten times in a row, both watched and poked; (2) the 850 ms beat with voice, note and tag together; (3) the slide; (4) rounds; (5) silence and snow.
