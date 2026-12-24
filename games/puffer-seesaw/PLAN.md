# Puffer Seesaw (sea / size)

`game.json`: `{ "id": "puffer-seesaw", "title": "Puffer Seesaw", "land": "sea", "lane": "size", "say": "Puffer Seesaw!", "skill": "Bigger, smaller, the same: comparing and ordering sizes" }`

## 1. Pitch and skill
Poff the pufferfish longs to seesaw, but he is so small that he just dangles in the air, so the child presses and holds him and he gulps bubbles, squeaking tighter and rounder, until he is exactly as big as whoever sits at the other end and the log floats level. Afterwards he breathes everything out as ONE bubble, exactly as big as he was, and his friend fits inside it perfectly and floats away, waving. So a child can see the big joke coming when the shy, enormous whale sits down: Poff swells until he fills the screen, everybody climbs on top of her, he drinks until he is as big as *everybody*, and he blows a bubble with a WHALE in it that rises out of the sea into the sky, with the smallest one riding on top.

**Skill:** bigger / smaller / the same, first with the live log as a scale, then by eye alone; ordering from small to big.
**One verb: hold** (many quick taps work too). **One law:** *same size = eye to eye = level = the bubble fits.* It holds in every picture of the game: on the log, on the step where friends wait, and for the whole tower in the finale.

## 2. The heroes
**Poff** is eager, hopeful and very easily delighted. He never doubts that this time it will work.
- **Silhouette:** a ball on two stubby side fins, round pushed-out lips, blunt spikes, a tiny sailor cap on top.
- **Odd detail: the cap, both side fins and the tail never grow.** On small Poff the cap fits. When he is as big as a whale it is a speck, and his fins are two tiny propellers buzzing at the sides of a planet.
- **Small (idle):** sits on his end of the log up in the air, fins paddling. Every 3 s he bounces to push the log down ("hup, hup": `squeak` 1.5, 1.7). The log does not move. Every second time he sucks in air by himself and swells from 44 to 54, looks at the child, can't keep it in, "pff", small again. This shows the wish and the action without a word.
- **Held:** eyes round and wide, lips in an O, cheeks bulge with every gulp. **Let go:** lips shut, he checks his own belly, then his friend, then the child.

**The whale** is Poff's mirror: so big that nobody could ever seesaw with *her*. She is terribly shy, moves as if everything were made of glass, and has **the tiniest voice in the sea** (`squeak` 1.9, vol .12).

**The friends** (S = size; see section 3). Each has two tricks for the air, shown in *every* ride and, higher, in every ping:
| friend | S | voice note | character | tricks in the air |
|---|---|---|---|---|
| shrimp | 72 | C6 | thinks he is huge, flexes his arms (elbows at his sides) | curls up into a wheel, 2 turns / flexes upside down |
| crab | 88 | G5 | claws are castanets, `click click` | turns round and clacks backwards / cartwheels from claw to claw |
| turtle | 116 | E5 | everything arrives one second late | pulls everything in and spins flat like a coin, the "whee" comes after the landing / lands first in a stripy vest, her shell plops on a second later |
| penguin | 136 | C5 | wants it higher | arms wide, belly landing / flaps like mad, hangs in the air 300 ms longer and is terribly proud |
| octopus | 168 | G4 | nervous, likes to hold two arms over her eyes and peek | becomes a parachute / arms whirl like a propeller, still peeking |
| whale | 280 | C3 | see above | sections 4 and 5 |

**Whoever is the ruler shows both eyes.** The octopus covers hers only while she swims in, while she waits and is *not* the nearest (round 3), and in the air. The moment she becomes the nearest or sits on the seat, both arms sink, both eyes are in full view, and her arms stay down until the sign at q .95 on the log (round 2).

## 3. The toy: swelling
**Size.** One number `S`; tiny Poff is 44. Body half-width and half-height, for him *and* for all friends:
`rx = min(1.07*S, room)`, `ry = S*S/rx`, and if `ry > head`: `ry = head, rx = S*S/ry` (squash keeps the area). Room and head: section 7. So same S = same height. Only the log ever tilts, bodies stay upright (also in the tower, section 7), and everyone's eyes sit at .64 of their height, so the same size really is eye to eye.

**Growing.** Speed `v = 16 + .09*S` units/s, the same for tapping and holding:
```
any touch on Poff, any finger:    owed = 350 ms      (set, never added: he owes at most one gulp)
a finger stays down:              held               (a RESTING one only after 1200 ms of filling time without another touch)
every frame, held or owed > 0:    S += v * slow * dt;  owed -= dt
not held, somebody on the seat:   q .90 to 1.12 -> fits at once;  otherwise judged when owed is used up
fits, level, pinged:              owed = 0;  a finger that is down now is RESTING until it lifts
```
So a tap is one full gulp, ten fast taps are not ten gulps, and he never slides past a size that already fitted. Letting go never loses size.
- **`slow`** is 1, except: .75 in round 1; **.7 as long as the seat is empty** (round 3), from the first gulp to the last and for every size, so it gives nothing away; and the good moment (section 4).
- **Eyes are faster than fingers.** At the end of a touch of 600 ms or longer the upper limit is judged by the size he had 250 ms *before* the finger lifted: if that was at most 1.12, it fits, and he slips to exactly 1 as always. With the .7 of the empty seat that leaves a holder about .8 s after "eye to eye" with Shrimp, .85 s with Crab and more with everyone bigger. The lower limit, and who is the nearest (round 3), go by the size he has now.
- **A finger that stays down is never dead.** Whenever there is something to fill (a friend has sat down, round 3's seat is empty, the BOMP after a ping, the last sip), Poff looks at the resting finger, opens his lips after those 1200 ms and swells on from where he is, with slow zone, arms and pause as always. Only a push in the ride needs a fresh touch.
- **A second finger always works,** even with a thumb or palm on the glass: each of its touches is a gulp, judged by itself, or a push, and the resting one waits until 1200 ms after it. (A thumb that lands in the middle of a filling fills him up to the ping; from then on it is resting.)

**What swelling is made of:**
- **A gulp** (every 240 ms while he swallows, 340 ms with the seat empty): a small bubble (r 8 + .07*S) comes flying from the open water on the left into his mouth in 200 ms; the cheeks bulge (r .16*S to .27*S and back); a bulge travels down the belly; jelly squash 6%; *glug*. The deeper the glug, the bigger he is.
- **The squeak.** On top of the gulps runs a rubber-balloon tone (`kit.steady` triangle) that rises as the skin gets tight: pitch `260 * 4^min(q, 1.3)`, vol `.03 + .06*q`, fluttering ±6% at 15 Hz and broken by random 40 ms gaps. `q = S / friend's S`. **Exactly at level the flutter stops and the tone is clean**, together with the friend's voice note. Like filling a bottle, the ear hears when to stop. *With the seat empty* (round 3): pitch `260 * 4^(S/200)`, always fluttering, never clean, so the ear doesn't give the answer away.
- **Stages.** *S 44-90:* spikes fold out one by one with `click`s (pitch 2). *90-140:* freckles slide apart and turn pale, the highlight gets glossy, the cap slips and he wiggles it straight. *140-190:* tiny fins buzz at 12 Hz, eyes perfectly round, every fourth gulp is a surprised "eep". *From 190* **his cheek meets the glass:** a flat pale patch with a crisp edge on the lower left cheek, growing to radius .34*S, *skreek* of skin on glass, his breath fogs up beside it; the whole picture trembles by 2 units.
- **Letting go says his size:** tiny *pip*, middle *boop*, whale-sized *BOOOM* (section 9), and he wobbles like jelly, longer the bigger he is (400 ms at 44, 1600 ms at 280). Touching big Poff again and again is a drum.
- **When there is nothing to fill** (cutscenes, arrivals) a touch still makes him swell by 10% with *glug* and shrink back with *pip*. Never call `freeze()`.

**The log** is a real springy scale. A **pearl** rolls along it to the lower side, bumps against whoever sits there (`tap`), and when the log is level it settles in the scallop dish in the middle: *ting*. That is the word "same" as a picture. Each gulp makes the log creak and nod by .6°.

**Touching other things:** friend on the seat: bounces, plays its note and jolts the log (so the pearl rolls); friend waiting: hops and plays its note; right half of the log: `drum` 1.4, the pearl hops. (In the ride all of this *pushes*, below.) Clam: opens, snaps; anemone: pulls in, peeps out; water and sand anywhere else: `kit.ring` and three bubbles.
**A touch on a friend leads back to Poff.** Many children press Shrimp first (bigger and lower down), or tap Crab to "choose" him. So while Poff waits to be filled (`nextMove` points at him), the friend, right after its bounce, turns its eyes to him and leans 8° towards him for 700 ms, arms down, and Poff answers at once: "hup", lips in an O, and his own swell (44 to 54; when bigger, 10%; only the picture, S stays). On the third such touch in a row without one on Poff, the instruction is repeated and the hand shows the hold (`kit.showHint()`, in the kit though not in KIT.md).

**The ride** (after every level; the reward of every round). Only friends of the same size can do this. **Both ends can be pushed**, and one push is a whole swing, however short the touch:
```
ready -- touch on Poff's side ---> his end down, the friend flies up, "whee": at least 400 ms, longer while that finger stays;
                                   then Poff comes up himself: 600 ms                  --> the push counts, ready
ready -- touch on friend's side -> the friend's end down, Poff flies up squeaking: 400 ms, however long the finger stays;
                                   then the friend comes up, Poff's end down: 600 ms   --> the push counts, ready
```
- The friend's side is the friend, its half of the log and, in the finale, the whale with everybody on her head (each of them pushes). So a child who hears "Now push!" and presses the friend has pushed. Tapper and holder get the same full swings (400 ms are enough for the whole tilt; with the whale 500, section 7).
- Extra taps during a swing only add a squeak and a hop of the pearl; the log itself is not shaken, the swing runs its course. A finger that is still down since "level" doesn't push; every fresh touch does, a second finger's too.
- Three pushes in every ride (tilt .6, .8, 1): one, two, THREE, and up flies the friend, so a child soon sees it coming. A push held for 3 s lets itself go. After 2.5 s without a push they swing by themselves, and that counts too.
- **The last push throws the friend:** the moment Poff's end hits the sand, `thud`, it leaves the seat, 150 (octopus) to 200 units (shrimp) up, does one of its tricks for 700 ms, and lands on the seat, BOMP, which sends Poff up whatever the finger does. Which trick: not the one from this friend's last ride (`kit.save`); a ping, and later the flight to the tower, show the other one. Then the bubble.

**The bubble** (end of each friend's turn): Poff can't hold his laugh, lips stretch, and he blows. While he shrinks to 44 a bubble grows at his lips to exactly the friend's size (`rx + 12, ry + 12`): 800 ms, *bluuuOOP*. It drifts to the friend (500 ms), swallows them, *bloop*, a snug fit with a nose flat against the skin, and the log, rid of the weight, tosses it off the seat (140 units in 600 ms); then it rises out of the picture in 3 s while they wave. **Nobody lands on somebody who is leaving:** the next friend sets off 250 ms after the bubble has closed, when the seat is free. Tapping it: pop, the friend tumbles out, giggles, and paddles off to the right.

## 4. Beat by beat
Five dots: four rounds and the finale. In every round Poff starts at 44 on the left; the friend is on the right. A dot fills with the last bubble of a round, the fourth at level with the whale, the fifth when the big bubble pops.
**Arrival:** the friend swims in from the right and plumps down (550 ms), BOMP, the log tips, all the way to the sand (`thud`) if Poff is less than half its size, and Poff is tossed up by `.9 * friend's S` and lands on his end again. Each friend tosses him higher.

### Opening and round 1: Shrimp (about 20 s). New: hold = bigger
- 0.0 s: Shrimp sits at the bottom, flexing. Poff dangles at the top, "hup, hup". Everything can be touched. 0.3 s: "Poff is too small! Press him and hold!"
- Speed × .75. q starts at .6, so the log answers from the first moment. **He stops by himself** at S 72 with an "eep!" even if the finger stays down. Nothing can go wrong. After four short taps in a row: "Keep your finger on him!"
- **Level:** Shrimp's arms go up just before and open wide at level (the sign everyone uses from now on, see round 2), pearl *ting*, clean tone; the two are eye to eye, blink at the same moment, then beam (500 ms; so at every level). "The same size! Now push, and let go!" If the finger is still down, both look at it and Shrimp bounces invitingly (pressing him pushes too).
- **Ride** with three pushes: here "let go" gets its meaning, because letting go is what sends Poff up. The last one throws Shrimp into his trick. Then the bubble: "A bubble as big as Shrimp!"

### Round 2: Turtle (about 24 s). New: he doesn't stop by himself, you let go
- "Turtle! Make Poff the same size!" (S 116: about 3 s of holding.) The log stays down until he is half her size, then rises.
- **The good moment** (q from .95 to 1.10): he grows at only 35% speed (`slow = .35`), and the whole picture shows letting go. At q .95 Turtle raises both arms high, as if she held him up herself, and Tipi says "Now! Let go!" (started here, so that the words arrive in time). At q 1 she **opens her arms**, Poff's lips shut by themselves, *smack*, no more bubbles come in, and he pauses for **700 ms**: clean tone, *ting*, both faces light up. If the finger is still down after that, his lips open again and she keeps flapping her open arms. From "nearly" to "too big" there are 2.7 s. Every later friend *on the seat* shows it with its arms in the same way; the pause is then 350 ms and Tipi stays quiet. **While Poff is being filled, raised arms mean one thing only: let go now.**
- Let go at q .90 to 1.12: it fits; he slips to exactly 1 (250 ms), Turtle claps. Level, ride, bubble. Smaller or bigger: section 5.

### Round 3: who wants to sit? (about 48 s). New: the seat is empty, so only your eyes help
- Two friends of different size (first play Crab and Octopus) wait beside the *empty* seat on a flat coral step: **the smaller one right next to Poff with nobody in between,** the bigger one behind it, far right. Poff alone weighs his end down, and **his seat then lies exactly as high as the step: all three stand on one line.** So the same size is eye to eye, as it was on the log. "Make him as big as Crab, or Octopus!"
- While the seat is empty nothing gives the answer away: the log is still, no clean tone, no ting, no slowing down near the goal, no pause, **and nobody raises an arm**. The two only show *who* is meant, never *when*:
  - **The nearest** is the one whose size is closest to his by ratio: the smaller one from the first gulp up to `S = sqrt(A * B)` (Crab and Octopus: 122), from there on the bigger one; if only one is waiting, always that one. The moment a friend becomes the nearest it goes up on tiptoe, arms down, does one hop, looks at Poff and plays its note: "me!" (500 ms). Then it stands flat and still, because now it is the ruler: fill him until they are eye to eye. At that same changeover the smaller one sinks to half its height with a small "oh", so the view to the bigger one is free, and stays down until Poff is small again. Whoever has sunk down never jumps on. **Every size invites somebody; the child decides who.**
- **Who jumps on, and when:** always the nearest, `q` measured against it.
  - Finger up, q at least .75, and quiet: it jumps on, and now the log tells the truth. Fits (.90 to 1.12, after a long touch with the 250 ms from section 3): "Just right! You saw that by yourself!" Otherwise on as in round 2, with the log and the arms helping.
  - **How long "quiet" is depends on the last touch, never on q,** so it gives nothing away: 1200 ms after a touch of 600 ms or longer, 2500 ms after a short sip (a sip is only 5 to 8 units, and whoever sips is still comparing). For the last 500 ms the friend bends its knees (body 12% lower, eyes on the seat). One more sip, and it straightens up and is the ruler again. Below .75 nobody moves: after the same time Poff bounces once and opens his lips for more.
  - Without such a quiet moment (finger down, or tap-tap-tap) he reaches 1.25 × the biggest one waiting: that friend can't wait any longer and jumps on, plump, and the normal ping follows. A resting finger fills him here too; only where a second finger's sip has stopped him at .75 or more does the jump come first.
- **Making room:** when the smaller one jumps on, the bigger one steps aside to the right. When the bigger one jumps on, the smaller one scuttles through underneath to the far right. Ride, bubble, and as soon as the bubble has left the seat the one who is left hops over right next to Poff (500 ms) for its own turn, with a small Poff and again by eye.

### Round 4: the whale (about 37 s). New: she is ENORMOUS
1. *(Times from the moment Poff starts blowing the last bubble.)* 1.3 s: it floats up, the pearl starts to tremble, a huge shadow glides across the sand (900 ms). Tipi has finished; nothing else makes a sound. 2.4 s: from the right ... a teeny voice: "eep?" 2.7 s: a gigantic face slides in. Only when it is there (3.1 s) does Tipi speak: "Nobody is as big as Whale!"
2. She looks at the seat, at Poff, at the seat. 4.2 s: she lowers herself, eyes shut, very, very carefully: `click`, `click`, `click` (600 ms). 200 ms nothing. Then the log gives way, and her end hits the sand: **WHAM** (5.2 s). Poff shoots out of the top of the picture. She puts both flippers over her mouth. 5.8 s: he drops back with something from up there on his cap (paper boat, a gull's feather, or a slice of melon; shuffled), and beams: again! Tiny ball, huge whale. "As big as Whale? Hold!" About 9 s, in as many goes as the child likes.
3. **The staircase:** each time he reaches the size of a friend from this game, that friend swims in an arc right over his head, a flat hand on top to measure, and disappears behind the whale. A brass note gets deeper each time (G4 E4 C4 G3), and Tipi calls out the name: "Crab!" "Turtle!" "Octopus!" Names wait until the instruction has ended (`await kit.instruction`) and are never made up for later: a friend who passes before that has only the brass note. The child sees and hears the order from small to big, and knows who comes next.
4. From S 140 the whale starts to rise, with groaning creaks. From 190 his cheek is on the glass. The gap in the middle closes and both cheeks press together above the pearl. The good moment works as in round 2 (she opens her flippers, very carefully; pause at q = 1: 500 ms). Level: **350 ms of complete silence.** The whale opens one eye. She isn't sinking. "EEEP!" and C3 brass. "As big as a WHALE!"

### Finale (about 47 s)
1. **The camera glides back** (900 ms): two giants on a little log. "Everybody on! Push!" The ride works as ever, from both sides, big and heavy. Once in every push, and never more than once however wildly it is tapped, the whale's end hits the sand, THUMP, and the thump throws the next friend from the right in an arc (500 ms, with a trick; aimed at her head in every frame, so it always arrives) **onto her head, in order of size**: in the first play Octopus, Turtle, Crab, Shrimp: a tower from big to small, one note higher each time (C4 E4 G4 C5). Four pushes; each one swings the whole tower.
2. **It gets too heavy, and you see it.** With every friend who lands, the whale's end stays a quarter deeper, and Poff's next push brings them up less high. After the fourth the whale's end is right at the bottom, and Poff, who is only as big as a *whale*, dangles high up in the air as in the first second of the game: "hup, hup". Nothing moves.
3. "Now they're ALL too heavy! One last sip!" Hold: he grows to `E`, and the log rises under everybody. `E` is the size at which **the top of his head is level with Shrimp's on top of the tower** (section 7). There the log is level, pearl *ting*, he stops by himself, and all eyes on both sides look at each other. 350 ms of silence, then: "As big as EVERYBODY!"
4. **The bubble** when the finger lifts, or 600 ms later (2.6 s): he shrinks and shrinks, the bubble grows and grows, as high as he was, so it fits them all, as every bubble did. It swallows the whale, the octopus, the turtle, the crab and the shrimp, who tumble slowly inside. The tone sinks from high to very deep. It comes free: *BLOOOP*. "There's a WHALE in the bubble!" Poff is now S 64: smaller than Shrimp, the smallest of all.
5. It lifts a little and stops. **The camera moves in on the empty log** (700 ms): in front Poff, big enough to see him swallow, above him the lower half of the bubble with the whale's face looking down. "Wait for Poff! Press, and let go!" Press: he ducks (at least 350 ms); let go: he springs in a high arc onto the very top (900 ms), the camera with him. (By himself after 3.5 s, finger down or not.)
6. **Up** (2.6 s), the camera close to Poff on top, cap ribbon streaming, the friends looking up at him through the skin: past fish with open mouths, up through the surface, `splash`, and out into the sky. "The smallest one sits highest of all!" There the camera glides back (700 ms) until the whole bubble is in the picture.
7. The bubble hangs over the sea, wobbling. "Pop the bubble!" Once the camera stands still, a tap dents it for **600 ms**: *skreek*, everybody inside giggles, Poff hops. More taps during a dent, or while the camera still moves, only add a *skreek* and a small wobble. The third dent goes deepest, and when it ends (or 6 s after the camera stopped) the bubble **pops**. So even the fastest fingers get to see the whole picture for about 2 s. For 400 ms everyone hangs in the air and looks at the child. Then they fall in order of size, 210 ms apart, each splash bigger and deeper: *plip, plop, plosh, SPLOSH* ... **KA-BLOOOSH**, and the whale's wave covers the whole picture for 500 ms and runs down the glass.
8. The picture clears: five heads in a row from small to big. The whale squirts a fountain, and Poff lands on top of it. He takes a breath, all by himself, and this time he **keeps** it: S 100. "Poff can do it all by himself!" 1.4 s, then `kit.win()`.

## 5. When a try doesn't fit
There is no "wrong": the log shows what is true, and it is always worth seeing.
- **Still smaller** (let go at q < .90, a friend on the seat): he stays that size and dangles, fins paddling; he looks down at the friend, who pats the log. After 1.2 s he opens his lips for more. "Still smaller. Give him more!" (at most every 6 s). Not a miss: just press again.
- **Bigger** (let go at q > 1.12, or q reaches 1.4 while holding): his end drops, the friend is **pinged** up 160 to 420 units with a trick (table in 2), 900 ms, comes down, BOMP, and the bump knocks a "hic" and one bubble out of Poff: he is now at .86, a little too small. "Up goes Turtle! Let go when it's level!" So the child finishes with one small sip, now knowing both sides. **If the finger is still down,** Tipi says only "Up goes Turtle!"; 1200 ms after the BOMP he swells on, rises from .86 into the good moment within the same press, and "Now! Let go!" comes when it is true. **`kit.miss()` is called at the BOMP**, not when the ping starts: the kit shows its hand 700 ms later, and by then `nextMove` has an answer again. **The whale** is pinged as soon as q reaches 1.12: she leaves the picture for 900 ms, only her shadow grows, BOMP (`kit.miss()` here), everything on screen hops, tiny voice: "again?"
- **After one miss with a friend:** the good moment is slower (25% speed), the pause 1000 ms, and Tipi says "Now! Let go!" at q .95 again. **After two misses,** or two long pauses (3 s) while still smaller: a dotted bubble exactly the size of the friend appears around Poff. "Fill the bubble!" He now stops by himself when it is full, and that is a fit, finger down or not. A child who overfills on purpose loses nothing: the throw at the end of the ride comes anyway.
- **A child who can't compare sizes yet** learns it in steps: round 1 shows what level looks like and stops for them; round 2 lets them feel smaller, same and bigger on the log; in round 3 they stand side by side on one line, and the log always checks.

## 6. What changes between plays
**Round 3 follows the child's eyes.** `kit.save('eyes', 0…2)`: both friends of round 3 fitted at the first jump: one level up; two misses there: one down. So a child on the fifth play compares sizes that a beginner couldn't tell apart, and meets a different cast. (Once at 2, every other play takes row 0 or 1, so the cast keeps moving.) Shrimp and Crab are always both in the game.
| eyes | round 1 | round 2 | round 3 (ratio of sizes) |
|---|---|---|---|
| 0 | Shrimp (after the first play also Crab) | Turtle (later also Penguin) | the other small one + Octopus (1.9 to 2.3) |
| 1 | Shrimp or Crab | Turtle or Octopus | the other small one + Penguin (1.5 to 1.9) |
| 2 | Shrimp | Penguin or Octopus | Crab + Turtle (1.3): "Ooh, those two are nearly the same!" |

**And always something else:** the tricks in the air (two for each friend, swapped between ride and tower from play to play; eight flights in every play, even when everything fits first time) · what he brings back on his cap (boat, feather, melon) · the whale (plain with one barnacle on her chin, white spots, light stripes) · the sky in the finale (sunset, starry night, after rain with a rainbow).

## 7. Layout (stage units)
Everything lives in one sprite `world` (parent of all); the background `<g>` gets the same transform. `cam = {x, y, z}`: stage = cam + z * world. The four rounds use `{0, 0, 1}`.

| world units | landscape 1200×800 | portrait 800×1200 |
|---|---|---|
| ground line / log pivot | y 730 / (600, 616) | y 1010 / (400, 900) |
| log half-length, thickness; arm (pivot to seat) | 400, 44; 300 | 290, 44; 200 |
| full tilt T | 14° | 18° |
| Poff's seat / friend's seat when level | (300, 594) / (900, 594) | (200, 878) / (600, 878) |
| `room` / `head` in the rounds | 300 / 317 | 200 / 459 |
| whale-sized: rx × ry, top edge | 300 × 262, y 70 | 200 × 392, y 94 (both squeezed tall between glass and each other: funny, and still the same) |
| Poff's seat when nobody sits opposite (`+.8*T`) | y **653** | y **928** |
| **coral step** (flat top edge = that same line; scenery, always there, behind the log) | top y 653, x 630 to 1500 | top y 928, x 430 to 1100 |
| round 3, feet on the step, **next to Poff**: the smaller one, in front of everything; later whoever is left | x 640 + 1.07 S (Crab covers 640 to 828) | x 436 + 1.07 S |
| round 3, **far right**: the bigger one, behind log and friend; the smaller one, in front, while the bigger one sits | x 1195 − 1.07 S (Octopus covers 835 to 1195); aside while the smaller one sits: 1060 | x 796 − 1.07 S; aside: 720 |
| wide shot (finale 1-4): cam; `room` | {276, 356, .54}; 430 | {136, 463, .66}; 300 |
| big bubble: radius; centre; lifted | H/2; (900, 88); (900, 0) | H/2; (480, 372); (480, 200) |
| wait shot (finale 5): cam | {25, 65, .85} | {60, 111, .85} |
| top shot (leap and way up): z .85, top of the bubble at stage | (600, 330) | (400, 450) |
| in the sky: bubble centre; cam | (600, -1620); {276, 1275, .54} | (400, -1560); {136, 1590, .66} |
| last picture: cam; x of the heads small to big | {150, 1350, .75}; -60, 130, 370, 680, 1080 | {136, 1420, .66}; -110, 50, 240, 480, 730 (whale behind) |
| clam, anemone | (120, 775) (850, 782) | (110, 1130) (455, 1120) |

- **Check in a debug view:** for every friend, in both layouts, with Poff at rest at S = friend's S and the seat empty, the tops of the two bodies are within 10 units of each other (cap and whiskers stick out above). While the seat is empty, in all three `eyes` rows and in both turns: no eye of a waiting friend is covered, neither by the other one nor by the log's end, and every waiting friend's touch rect stays right of Poff's area. At -T in portrait all of Shrimp on the tower, whiskers too, lies left of stage x 790 (his centre comes to 657).
- **Check by hand,** on a touch screen: (1) one finger down from the first second to the last: at most two pings with each friend, then the dotted bubble; rides, leap and pop come by themselves; `kit.win()` after about four and a half minutes. (2) A thumb resting 45 units from the left edge all the time, everything played by tapping with a second finger: every gulp and push answers, and from round 2 on every friend can be fitted without a ping. (3) Round 3 in single sips with 2.2 s between them: knees bend, nobody jumps on. (4) Round 3, letting go a good half second after "eye to eye": it fits, with every friend.
- **Tower:** each one sits upright at .72 of the height of the one below. It never leans; each storey only shifts sideways: storey i (whale 0, Shrimp 4) by `-cap * i/4 * ang/T`, read 60 ms later per storey, `cap` = 150 in landscape, 90 in portrait. `H` = height of whale and tower together, 970 to 1040 depending on the cast. `E = sqrt(H/2 * room)`: about 466 in landscape, 390 in portrait, and Poff is then exactly `H` tall.
- The surface of the sea is at world y -1000. `head` has no limit in the wide shot. Inner edges never cross the middle: Poff's centre x = `min(seat, pivot - rx)`, the friend's mirrored.
- **Touch area for Poff: one transparent rect in layer `front`, in stage units, for rounds and finale alike:** landscape x 40 to 600, y 60 to 720; portrait x 30 to 400, y 60 to 1000. It is big enough that nobody has to follow Poff, and it stays clear of the edges where hands hold the device. Still, a thumb or palm will land on it, and the kit allows only one hold at a time, while `kit.tap` on the same rect fires for *every* finger. So **everything that starts something is in the tap handler**: `owed = 350 ms`, the push in state ready, the duck before the leap, the 10% swell when there is nothing to fill, and a small ring at the finger. `kit.hold` (its `start` comes right after the tap of the same touch) only tells whether that finger is still down, which extends the gulp, push or duck it began, and for how long. A second finger has no hold: its gulp or duck lasts 350 ms, its push the shortest swing.
- **Everything outside** (left edge, sand, open water): a full-bleed transparent sprite in layer `back` with `kit.tap`; parts of `world` without an answer of their own get `pointer-events="none"`, so that the touch falls through to it. In the sky Poff's rect is removed, and the bubble has `kit.tap` with its whole radius, as every bubble does. Clam, anemone: `hit` 120, behind log and friends.
- **Friends:** `kit.tap` *without* `hit` (the kit's circle would sit at their feet and shrink with S and z). Each friend's art starts with a transparent rect centred on the body at (0, -93), `max(214, m)` wide and `max(187, m)` high, `m = 130 / (z * S/100)`, set again whenever `z` changes. So Shrimp is 154 × 135 stage units in the rounds and 130 × 130 in the wide shot. Where friends overlap (tower, step) the smaller one lies on top. The right half of the log is a sprite of its own with a transparent rect 130/z high, behind the friends. Tap handlers return at once (never `async`), or the kit swallows the next touch.
- In the big bubble (relative to its centre): whale (0, 115), biggest friend (160, -280), then (-165, -275), (-335, -90), (335, -105); all circle by ±6° and bob.
- When the screen turns: S, tilt, phase and passengers are kept (during the last sip the fraction `(S-280)/(E-280)`); positions are computed from the table every frame, so nothing is lost.

**Seesaw maths** (every frame is cut into equal steps of at most 9 ms that add up to exactly that frame, so 20 and 120 pictures a second play at the same speed; positive angle = Poff's end down):
```
goal: nobody on the seat  +.8*T          q < 1  -T*min(1, (1-q)/.5)     q >= 1  +T*min(1, (q-1)/.3)
ride: DOWN +T*A    UP -T*A    ready 0          Poff's side: DOWN, UP    friend's side: UP, DOWN
      last push: the friend is thrown when Poff's end touches the sand in DOWN, and its landing starts UP
finale, n friends on the tower:  DOWN +T*(1-.35*n)    UP -T (the whale's end touches: THUMP)    ready -.25*T*n
last sip:  -T*(E-S)/(E-280)
vel += (90*(goal-ang) - 9*vel)*dt;  ang += vel*dt          with the whale: 40 and 7
ground:  |ang| >= T  ->  ang = ±T,  vel = -.25*vel,  and at the first touch of each end in a swing or arrival: thud
pearl: v += (-900*sin(ang) - 1.2*v)*dt, stopped by the two bodies; |ang| < 1.5° for 200 ms: slides to 0, ting
```
- **The ground.** T is exactly the tilt at which the log's end touches the sand, so it never tips further. Pushes with A < 1 may swing past their goal, freely up to T. The first touch is a moment that counts, however soft it is: `thud`, vol `min(.6, .2 + .07*|vel|/T)`; at the last push it throws the friend, in the finale the next friend. The small bounces after it are silent. **With the whale** the end takes 410 ms to reach the sand, so there the first half of a swing lasts at least 500 ms instead of 400, for both sides. When the log gives way under her in round 4, it gets `vel = -12*T`: WHAM comes 200 ms later.

## 8. Art
Warm, saturated characters on pale blue-green water. Files: `art.js`, `sim.js` (size, log, pearl), `friends.js`, `finale.js`, `index.js`.
- **Water:** gradient from `mix(lagoon.light, snow, .35)` at the top to `mix(lagoon.base, ocean.light, .5)` at the bottom, three slow light beams (snow, 10%), two pale layers of reef and kelp in `mix(lagoon.light, ocean.light, .5)`, sand floor `sand.base` with ripples `sand.shade`, the flat coral step in `mix(coral.light, sand.light, .6)`. Must cover world x -3500 to 4700, y -4000 to 2700. **Above y -1000:** sky of the play, three clouds, a gull, sea line with scallop waves; a front water strip (`ocean.light`, 80%) hides the lower halves in the last picture.
- **Log:** round driftwood `cocoa`, darker underneath, two rings at the ends, one twig with a leaf; two scallop seats `coral.light`; in the middle the shell dish. **Pivot:** rounded `stone` rock 180 wide with a starfish-shaped dent. **Pearl:** r 20, snow, berry-tinted shade, highlight.
- **Poff** (origin = body centre; *parts are moved one by one, the sprite is never scaled*): body ellipse rx × ry `sun`, shade clipped lower right, light upper left; cream belly ellipse .72 rx × .55 ry at y +.35 ry; 16 blunt spikes `tangerine` round the edge, length 5 + .085*S; 5 freckles `tangerine.base` placed at fractions of rx, ry; eyes `kit.art.eyes` r 9 + .06*S, gap .7 rx, y -.28 ry, four sets to switch: normal, wide, happy, squeezed shut; cheeks gap 1.15 rx, y +.04 ry; lips: ring `coral`, 14 + .12*S wide, y +.12 ry, states O, smile, blowing; glass patch at (-.3 rx, +.15 ry), `mix(sun.light, snow, .5)`, hard edge, two smears. **Fixed size:** cap 46 × 30, snow, ocean band, coral ribbon that trails behind (30 long, 60 in the finale); side fins 26; tail 30 (`tangerine`).
- **Friends:** drawn for S 100 in a box x -107 to 107, y -187 to 0 (origin = bottom centre), sprite scale S/100. The top of the head is at -187, the eyes at -120 ± 10, arms and claws hang down at rest. They sit upright, face the child, half turned to Poff. Parts for each: `.eyes` (normal, wide, happy; pupils that can turn to Poff, the seat, the child), `.arms` (down, up, open), `.mouth` (smile, open).
  - Shrimp: `berry.light` with `berry` stripes, curled tail as a seat, two very long whiskers, thin arms to flex. Crab: `coral`, broad domed shell, eyes on short stalks in front of it, two huge claws resting left and right. Turtle: `leaf` head and flippers, domed shell `tangerine.shade` with 5 `sun` patches showing left and right (a part of its own; under it a striped vest), sleepy lids. Penguin: `ink.light` back, snow belly, `tangerine` beak and feet, a tuft standing up. Octopus: `grape`, high round head, eight arms as fat curls (two of them movable to the eyes), `grape.light` suckers.
- **Whale** (uses rx, ry like Poff: body group stretched, face group not): sits upright like a very big person; `ocean`, snow belly with four grooves, flippers that can cover her mouth, flukes hanging over the edge, small wide-set eyes, tiny mouth, big cheeks, blowhole; one of three patterns.
- **Bubble:** circle `snow` 14%, rim `lagoon.light` to `berry.light` 6 wide, one big and one small highlight. When dented: ellipse 1.08 × .9. In the finale a soft round patch of light (`mix(ocean.light, snow, .7)`, r 130) stays behind Poff on top of it, so that he stands out against every sky. **Wave:** two scalloped sheets, `lagoon.light` and `snow`, up in 220 ms, down in 700 ms, then 8 drops running down.

## 9. Voice and sounds
| when | lines (one of them; never the same twice running) |
|---|---|
| round 1 | (instr.) "Poff is too small! Press him and hold!" · tapping: "Keep your finger on him!" · level: "The same size! Now push, and let go!" |
| level, later | "The same size!" · "Look, it's level!" · "Now they can play!" |
| bubble | "A bubble as big as {friend}!" · "{friend} fits just right!" · "Bye-bye, {friend}!" |
| round 2 | (instr.) "{friend}! Make Poff the same size!" · the good moment, and after a miss: "Now! Let go!" |
| round 3 | (instr.) "Make him as big as {A}, or {B}!" · second turn: "Now {B}! How big is {B}?" · "Just right! You saw that by yourself!" · close pair: "Ooh, those two are nearly the same!" |
| round 4 | "Nobody is as big as Whale!" (after her face is in the picture) · (instr.) "As big as Whale? Hold!" · the friends' names · "As big as a WHALE!" |
| doesn't fit | "Still smaller. Give him more!" · "A little bigger!" · "One more sip!" / "Up goes {friend}!", with the finger up also "Let go when it's level!" / help (instr.): "Fill the bubble!" |
| finale (instr.: first, second, fifth, seventh) | "Everybody on! Push!" · "Now they're ALL too heavy! One last sip!" · "As big as EVERYBODY!" · "There's a WHALE in the bubble!" · "Wait for Poff! Press, and let go!" · "The smallest one sits highest of all!" · "Pop the bubble!" · "Poff can do it all by himself!" |

**The bubble line** is the text of `kit.cheer`, called when the blowing *starts* and not awaited: the next friend is already moving in. The longest one takes 2.1 s, and the next `kit.instruction` would cut it off, so that comes 2.2 s after the start at the earliest (`const quiet = kit.wait(2200)`, later `await quiet`), and nobody says anything in between. The child doesn't have to wait for it: Poff can be filled from 1.3 s on in the second turn of round 3, and as soon as the friend sits in the other rounds.

**No punch line is cut off by an instruction** ("As big as a WHALE!", "There's a WHALE in the bubble!", "The smallest one sits highest of all!"): the new task counts at once, for touches and for the voice button, but Tipi says it only when his last line has ended, and not at all if the child was faster.

**Kit sounds:** `squeak click tap ding thud drum boing whoosh slide splash bubble pop giggle`, `drum` with pitch 100/S for every landing on a seat (BOMP, wood), `thud` with pitch 100/S for every end that hits the sand, S being whoever sits there. **Synths:**
- *glug:* sine f to .55 f in 90 ms, f = 560 * (44/S)^.55, vol .3, then 30 ms of the same an octave higher at vol .1.
- *pip / boop / BOOOM:* sine f to .8 f, f = 900 * (44/S)^1.1, length 60 + S ms, vol .25 to .55; from S 200 also `drum` pitch .5.
- *skreek:* sine 1500 to 950 Hz, 130 ms, chopped at 30 Hz, vol .07, random pitch ±15%. *creak:* sawtooth 95 to 70 Hz through a low-pass at 400 Hz, 120 ms, vol .1.
- *blowing:* `kit.steady` sine, gliding from 700 down to 60 + 6000/S Hz while the bubble grows, wobbling ±4% at 7 Hz; then `bubble` with pitch 60/S.
- *ting:* bell C6 plus the friend's voice note as flute, 500 ms.
- *five splashes:* `splash` pitch 1.8, 1.4, 1, .7, .4, with marimba C6 G5 E5 C5 and a C2 brass for the whale.

No background music: the squeak needs silence around it. **Without voice** everything is still clear: Poff's own attempts show the wish, the log and the pearl show smaller, same and bigger, the hand shows holding, and the friend's opening arms with Poff's closing lips show letting go.

## 10. nextMove
`P` = plain point of Poff's body centre on the stage, clamped into the touch area; `ms(x)` = time he needs from S to x at the speeds above, `slow` (also the .7 of the empty seat) and pauses included.
| state | returns |
|---|---|
| puffing (rounds 1, 2, 4, and round 3 once someone sits); last sip | `{ hold: P, ms: ms(1.02 * friend's S) }`, at least 250; `ms(E)` |
| round 3, empty seat | `{ hold: P, ms: ms(S of the nearest) }`; `null` once its q is .75 or more (it is about to jump on by itself) |
| ride and finale 1, state ready; finale 5, waiting for Poff | `{ hold: P, ms: 500 }` |
| round 3's last bubble rising, before the whale | `{ tap: bubble }` for up to 2 s |
| bubble in the sky, camera still, no dent running | `{ tap: bubble }` |
| everything else | `null`: level pause, a swing, throw or arc, ping until the BOMP (1.6 s), blowing and drifting (1.3 s), arrival (.9 s), the rest of the whale's arrival (2.5 s), a dent (.6 s), big bubble growing (3.4 s), camera, leap and way up (4.2 s), from the pop to `win()` (4.6 s) |

## 11. Menu icon
Lagoon water with two pale light beams. Poff as big as he gets fills the square, spikes out, eyes round, lips in an O, his left cheek squashed flat against the picture's edge; on top the speck of a sailor cap. Below him a short piece of log bends under his weight, and at its far end, high up on the right, Shrimp holds on with whiskers flying. Ids start with `puffer-seesaw-`.

## 12. Session length
R1 20 s · R2 24 s · R3 48 s · R4 37 s · finale 47 s: just under **3 minutes** was the estimate, up to 4 minutes with a few pings and pauses. Measured: the robot, which answers at once and fits everything first time, 1½ minutes; the same with more than a second of thinking before every touch 1 min 45 s; one finger resting on the glass from beginning to end 3 min 15 s. Every ping or pause adds 4 to 6 s.
**Build order:** 1. swelling, squeak and letting go on a blank page, tuned until you can't stop doing it; 2. log, pearl, level, ride with throw, ping with Turtle; 3. the bubble; 4. rounds 1 to 3; 5. whale and finale; 6. the other friends, scenery, both layouts. If time is short, drop the whale patterns, the scenery that can be tapped and the penguin first (then `eyes` 1 is left out and Octopus or Turtle takes her place in round 2); never anything from 1 to 3.
