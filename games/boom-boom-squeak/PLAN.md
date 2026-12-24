# Boom Boom Squeak: plan

`game.json`: `{ "id": "boom-boom-squeak", "title": "Boom Boom Squeak", "land": "town", "lane": "pattern", "say": "Boom Boom Squeak!", "skill": "Hearing, seeing and continuing a repeating pattern" }`

## 1. Pitch and skill
Hugo, an enormous rhino, sleepwalks on tiptoe down a rainy, moonlit street, and the child lays big floppy things under his feet to keep his toes out of the puddles: boom, boom, squeak. The noise wakes nobody; the neighbours simply start sleepwalking too, until a whole conga line stomps along a beat the child made up and gets catapulted into Hugo's one bed. Then the child turns off the light, and the tiny *click* of the switch does what no BOOM could: in the dark, seven pairs of eyes ping open.

**Skill:** repeating patterns. AB with nothing to get wrong (round 1), AAB with a choice (2), ABC with holes in the middle (3), inventing a pattern and repeating it (4). **The core trick:** the pattern lives in Hugo's *body*. Every thing gives him a different shape (wide, tall, upside down, sunk, round), so the pattern can be read and predicted with the sound off.

## 2. The characters
**Hugo.** Fast asleep and very sure of where he is going. Huge pear-shaped body in striped pyjamas on two dainty tiptoes, arms straight out in front, hands dangling. **Odd detail:** his nightcap hangs on his horn, and its bobble swings like a metronome, one swing per beat, even while he waits. He only mumbles ("mm-hm"), smacks his lips and snores. After anything ridiculous: two smacks, and on he walks. Solid-black test: big belly, tiny feet, arms out, horn with a dangling cap.
- **Waiting at a gap:** he balances on one foot, the other stretched out over the puddle and wobbling ±8°. After 1.2 s the big toe dips in: tiny `splash`, "brrr" (400 ms shiver), foot back up. This says "not there!" without words.

**The neighbours**, all in nightwear, arms out, eyes shut. They do every trick too, each with one twist of its own:

| | look | twist |
|---|---|---|
| Giraffe | rollneck pyjamas all the way up, a nightcap on one ear | duck: the neck shoots right out of the top of the picture |
| Crocodile | nightshirt, long snout, hugs a teddy (also asleep, stitched-shut eyes) | the teddy makes every shape too, 120 ms late |
| Sheep | five fat hair curlers in the wool | in the washtub you can't tell foam from sheep: only curlers stick out |
| Penguin | onesie with a buttoned bottom flap, a sock for a hat | mattress: comes down on its tummy and pops upright |
| **Mouse** (every play, always last) | very small, nightshirt far too long | makes tiny "mip" sounds, but every trick throws it 3x as high, and it has the loudest snore in town |

**Iron rule: nobody's eyes open, not once, until the light goes off.** It is what makes the ending work.

## 3. The toy: what a rhino does when he steps on something
One gesture: **lay a step** (drag a thing from the kerb into the puddle under Hugo's foot). Five things, each a word Tipi can say:

| thing | word | Hugo becomes | peak pose (pivot: his feet; in the somersault his middle) | how he leaves it |
|---|---|---|---|---|
| drum | BOOM | **WIDE** | sx 1.35, sy .68; belly ripples 3 times; arms fly out sideways | low heavy hop (60 high) |
| rubber duck | SQUEAK | **TALL** | sx .72, sy 1.34; arms straight up; cap stands on end | tiptoe hop (40), knees together |
| mattress | BOING | **UPSIDE DOWN** | sinks 26, then flies 150 up with one slow full somersault, arms and legs out like a star | the somersault *is* the hop |
| washtub | SPLOSH | **SUNK** | the body is gone: a head on a cloud of foam on a bucket (numbers below) | hops out (90) with a foam beard and a foam blob on the horn; both pop after 2 beats |
| fat cushion | PARP | **ROUND** | pyjamas blow up into a ball (r 135), head on top like a cherry, stubby feet, floats up 40 | drifts over (90) deflating, zigzag ±12, "pffft" |

- **The beat** (`BEAT` = 640 ms). 0 land; 0-60 squash; 60-260 peak pose with 12% overshoot; 260-360 release; 360-640 hop to the next thing, or lift the foot and wait. For the mattress: 0-80 sink, 80-640 one flight with the full turn; the way forward happens at 360-640 as in every hop, so if a gap is next he simply comes down on the mattress again. The thing answers too: the skin dips, the duck squashes to 45%, the springs show, foam spills, the cushion goes flat and its flap flutters.
- **SUNK in numbers.** Nobody goes through anything. The trunk (body, arms, legs) squeezes to .5 x .3 from the feet, so 115 wide and 72 high, arms turned straight down. The head stays full size and comes down until the chin is 70 above the thing (Hugo's sinks by 90). In front of both, a foam heap swells to 240 wide, 75 high under the chin and 120 behind his neck: nothing below the chin can be seen. The foam belongs to the walker, not to the tub, so a neighbour on a drum sinks just as well, in a heap 170 wide. Giraffe: the neck shrinks to a tenth and the head comes all the way down, 220. Crocodile: the teddy's head pops up beside his. Sheep: the head goes on down until only the five curlers poke out. Mouse: the same at a third of the size.
- **The line moves with him, always 150 apart.** Whether a thing fits is known at the drop. So when Hugo takes off for a step that fits (given or laid, or a mat), the whole line hops one place on in the same 280 ms, each in the way that belongs to the shape it has just made, and lands with him on the beat. When it doesn't fit, only Hugo hops, and the hands behind him stay in the air.
- **On given steps: softly.** Each neighbour makes the shape of the thing *it* stands on, at 60%, with one soft footstep for all of them: the pattern strolls along as a row of bodies, wide, wide, tall. Hugo's sound is the only loud one in the beat, so the ear always gets the pattern forwards.
- **On laid steps: all together.** When a step *the child laid* fits, everybody makes **Hugo's** shape, at full size and full sound, whatever they stand on: four animals go WIDE and BOOM at once, caps, curlers and the teddy fly up 60, every window in view lights up for that beat.
- **Steps are an instrument.** Tap any step: it sounds and squashes at once, and whoever stands on it makes its shape. Tap along the row and the sleepers go wide, wide, tall, like a xylophone of bodies. Tapping a walker does the same, plus a mumble (the mouse: "mip"). **The walk always wins:** on somebody who is hopping or in the middle of a trick, a tap gives the sound, the squash and a small wiggle, never a second shape.
- **In the hand.** Grabbing a thing plays its sound softly (vol .35), and it flops behind the finger (skew by speed, max ±12°). Within 220 of an open puddle, Hugo's toes spread and wiggle, and the rings pulse in the puddle that would get it. Dropping: 160 ms snap with bounce, a ring of drops, reflection appears; Hugo steps on it within 100 ms if he is waiting. **The child conducts:** when Hugo waits, the music waits; the next beat starts when the step is laid.
- **Every open puddle takes a thing, and a puddle stays open until something that fits lies in it.** A thing stays where it was let go if the child can only have meant that puddle: it fits there and not in the first gap, or these puddles take anything. Otherwise it bounces off the water and hops in a high arc (`whoosh`) over into the first gap. If a wrong thing lies there, the new one takes its place and the old one hops home. So clumsy aim costs nothing, and the child sees which hole is being asked about.
- **Laying ahead is allowed.** A quick child never lets Hugo stop. Once three steps *the child laid* lie ahead of him he breaks into a trot (`BEAT` 440, all times above shrink with it) until he has to wait or reaches the mat. Steps the game laid never count, and those before the first gap of a round are always walked at 640: they are the part to listen to.
- **Scenery.** Moon: soft bell, halo swells (quiet, no face). Window: `pop`, the light flips, one of four sleepers shows (cat in a nightcap, snoring fish bowl, cactus with a sleeping mask, swaying neighbour). Puddle: small `splash` and ring. Everything else, from walls to road: `pluck` on a random C-pentatonic note plus a ring under the finger.

**Build notes for the core**
- `street` is one Sprite in `main` that holds everything on the pavement; the camera moves only this. World units: slot `i` is at `x = 150 * i`, `y = 0` is the path line. Its art has the groups `.houses .puddles .laneBack .laneWalk .flying` (things in `.laneBack`, sleepers in `.laneWalk`); add children with `parent: street.find('.laneWalk')`.
- **Every touch answers.** All taps go through one helper, `on(sprite, fn, opts)`: it calls `kit.tap`, restarts the ladder (section 5; grabbing and dragging do too), and hands the touch to `leap()` during the parade and `caught()` in the dark. The kit looks for a handler on the touched element and then on its parents, so the Sprites `street`, `road`, `roofs`, `sky` (a transparent full-bleed rect, lowest in `back`) and `dark` carry the plain handler `anywhere(pt)`, pluck and ring, and every wall, door and paving stone drawn in them answers. Keep it synchronous. Set `pointer-events="none"` only on what covers touchable things: ghosts, door light, lamp cone, eyes, the second thing of a pile. Never use `kit.pointer`: a resting palm would hold it and block every drag.
- Camera, every frame: `street.x = ax - f*150*S`, where `f` and `ax` ease (time constant 180 ms; in the parade `f` runs with the hop), `f` to `min(gap, hugo.at + (ax - hx) / (150*S))`, or to `hugo.at + 1` if no puddle is open. `gap()`, `ax` and `hx` are in section 7. A puddle with a wrong thing in it is still open, so the street stands still while Hugo goes backwards, and only a step that fits moves the picture on. The next round's puddles open only when he walks on, so during an entrance Hugo (landscape x 700) and the neighbour's door (x 550, 400, 250) stay in the picture.
- Walker art stands on its origin (0,0 between the feet). `sprite.set` moves it; one `kit.frame` loop writes the shape on the inner `<g class="rig">` as `translate(0 up) rotate(rot 0 py) scale(sx sy)` and moves the parts (`.trunk` with its own scale from the feet, holding `.armL .armR .belly`; `.head` with its own height; then `.cap .beard .puff .foam`). All five shapes are functions of `(k, amp)` returning numbers, so neighbours get all tricks for free. `amp` is 1, but .6 in `ask()` and for neighbours on given steps, .5 for Hugo on a repeated miss; for the mouse lifts count three times (never a sink). It scales squash, lift, sink, puff and foam height, **never the turn**: a somersault is always one whole 360 around the walker's middle (`py` = half its height, up), at a small `amp` only lower. So nobody stops askew or dips into the pavement.
- **One owner per rig.** A walker is `busy` from take-off until 360 ms after landing (mattress: 640), all through `backwards`, in a doorway and in the catapult. Then only the walking code writes to its rig, and a tap adds `sprite.wiggle()`, which the kit layers on top. On a walker who stands, a tap starts the shape, another tap starts it over, and toe dips and half shapes begin again afterwards. A take-off or landing cuts a tapped shape off, easing from the pose it finds within 60 ms (a turn once begun is finished).
- **Out of the top of the picture** is always `up(h) = (street.y - stage.view.y) / S + h`, h above the edge of the *screen*, never a fixed factor (about 650 on a tablet, 1250 on a portrait phone). It sets the giraffe's head in a full-size TALL, `up(100)` (at a smaller `amp` the neck only grows by half), the mouse's flights, `up(80)`, and the pencils of the catapult, feet at `up(40)`.
- **The line is a conga hold, so it never becomes one patterned lump.** Steps are 150 apart and Hugo is 230 wide, so bodies overlap on purpose, in one fixed order: each follower is drawn **in front of the one ahead**, its hands (and the crocodile's snout) resting on that one's back, and the mouse is in front of everybody. Hugo is lowest in `.laneWalk`, joiners go in just below the mouse. Big shapes are smaller for neighbours: WIDE sx 1.3 (190 at most), puff r 95 (mouse 35), hands staying on the back ahead in both; the giraffe tucks its neck to .4 for the somersault. Hugo's own WIDE and ROUND swell 30 further forwards, where nobody stands. So at least three quarters of every body shows at every peak.
- Keep one beat clock: `beatAt += BEAT; await until(beatAt)`. Never chain waits, they drift. Reset `beatAt` when a waiting Hugo lands.
```js
async function walk() {                              // the only thing that ever moves Hugo
  for (let s; (s = slots[hugo.at + 1]);) {
    while (!s.kind) await hover(s);                  // section 5; resolves the moment something is laid
    const fits = () => s.free || s.kind === s.want;  // free: mats (kind 'mat'), round 4's first three, parade, last puddle
    BEAT = tempo(s);                                 // 640; trot 440, never before the round's first gap; parade 560
    await hopOn(fits() ? [hugo, ...line] : [hugo]);  // one place on in 280 ms, everybody lands on beatAt
    const ok = fits();                               // asked again: the child may have put it right while he was in the air
    trick(hugo, s.kind, ok || !s.misses ? 1 : .5);   // shape + full sound; only a repeated miss is small
    if (ok) {
      hugo.at++;
      closeUp();                                     // does nothing, except after such a late change: the line catches up in 120 ms
      s.laid ? together(s.kind) : softly();          // parade steps count as laid
      await until(beatAt + 360);
      await s.reached?.();                           // mats, end of a round
    } else await backwards(s);                       // section 5; the puddle is empty again at once. The ghost is
  }                                                  // started in here and never awaited: no touch can stop it
}
```

## 4. Beat by beat
`kit.progress(0..3, 5)` for the rounds, `(4, 5)` for the way home, `(5, 5)` at the click. `[ ]` = empty puddle.

| slots | what |
|---|---|
| 0 | Hugo's doormat, his door open behind him, a glowing empty bed inside |
| 1-6 | round 1: `X Y X [Y] [X] [Y]`, mat at 7 |
| 8-16 | round 2: `A A B A A [B] [A] [A] [B]`, mat at 17 |
| 18-26 | round 3: `A B C A [B] C [A] B [C]`, mat at 27 |
| 28-33 | round 4: `[?] [?] [?]`, then `[1] [2] [3]` |
| 34-42 | parade: the child's pattern three more times, mat at 43 |
| 44 | the last puddle, then Hugo's bed (centre at slot 46.2) |

**Which things.** Shuffle the five as a b c d e: round 1 = a b, round 2 = c d, round 3 = e + one of a/b + one of c/d, in random order. So all five have been met before round 4. **First visit is fixed:** round 1 = cushion, mattress (a PARP within one second); round 2 = drum, drum, duck, the title; round 3 = washtub, mattress, drum, any order.

- **Opening (0-5 s).** Hugo is already in mid-hop from his doormat to step 1. PARP, BOING, PARP, and at 2.2 s one foot wobbles over the first empty puddle. The mattress sits on the kerb, hopping on the beat, and can be laid from 0 s. As he stops, after all that noise: "Shhh! Hugo's asleep. Give him a step!"
- **Round 1: under his foot (about 25 s).** Only the right thing lies on the kerb, one pile in the middle; after each step the other one pops up. Three steps to lay.
- **A neighbour joins** (after rounds 1 and 2, about 2.7 s, taps stay live). 0 ms Hugo lands on the mat, `kit.cheer(line)` not awaited, the old piles duck behind the kerb. 400 door behind the end of the line creaks open, a wedge of warm light falls on the pavement. 700 neighbour shuffles out, everyone ducked to 195 at most because doors are 210 high (the giraffe with its neck pulled in as in SUNK), pops up to full height on the last step, the neck last and longest, and does its first trick, with its own full sound. 1200 Tipi greets it. 1700 door closes, the line sways together. When the greeting is over (2700 at the earliest, 3400 at the latest) Hugo walks on into silence: the next puddles open, the new piles pop up 90 ms apart.
- **Round 2: boom boom squeak (about 35 s).** New: two piles, so a choice, and a pattern that needs counting to two. The first gap is the *different* one, the next three start the pattern again. Now there is somebody to go BOOM together with.
- **Round 3: holes in the middle (about 35 s).** New: three piles, and the step *after* the hole is already there, so the child can use what comes before and after.
- **The mouse** (after round 3, 2.8 s). 0 cheer. 400 the biggest double door in the street swings open, light floods out. 1200-2300 heavy steps, `thud`, `thud`, and a gigantic round-eared shadow in a nightcap slides across the pavement, the line trembles in its sleep. "Who's that?" 2400 out comes a mouse the size of Hugo's foot. "Mip." 2700 "Oh! Hello, mouse!" 2800 the first three puddles of round 4 open and the piles pop up. When the greeting is over (about 4200), the instruction, or at the next puddle if the child was quicker.
- **Round 4: your own beat (about 35 s).** All five piles.
  1. Three empty puddles. Anything fits. Hugo does every trick at once, and Tipi says the word of each ("Splosh!").
  2. After the third, the camera slides along until all six places are in the picture (section 7). The three steps play once in order (320 ms each) and each throws a see-through **ghost** of itself in an arc onto a new puddle three places on. The ghosts shimmer for 1.2 s and fade, and the camera eases back. That is "the same again" without a word. Puddles 4-6 do not exist before this, so nobody can go wrong by laying ahead.
  3. The child lays the same three again. Tipi, as the last ghost lands: "Boom, parp, splosh! Now the same again!" (built from their choice). From here a thing that doesn't fit goes backwards, as in section 5. Three equal things are a fine pattern too.
- **Parade (about 6 s, `BEAT` = 560).** The child's pattern three more times, as big as the street can play it. Hugo lands on 33, and for one beat the line holds its breath while the first upstairs windows fly open (in landscape the first two things come down together). From then on it rains one thing per beat, all the way home. Each is *seen* tumbling from its window (slot `i - .5`, open one beat before) into its puddle and lies there `lead` beats before Hugo steps on it: 2 in landscape, 1 in portrait. It lands with a soft `tap`, so Hugo's word stays the loud one. The line hops as one, everybody in Hugo's shape at full sound on every beat, with a `choir` chord on top. The street doesn't ease here, it slides along with each hop in the same 280 ms: Hugo stays at his x, and the next step is always in the picture.
  - As he lands on 35 the mouse is flung out of the top of the picture; as he lands on 37 it drops *into his nightcap*, where it stays. The two neighbours who have not joined yet hop out of their doors (slots 34 and 36) onto the step the line has just left, exactly as he lands on 37 and on 40 (door open one beat before).
  - **Every tap anywhere** makes the whole line leap 50 higher (added to the hop that is running), plays the next note of the scale and lights up one more house: the child lights the street home.
- **The last step.** The street ends where it began, at Hugo's own house, now seen cut open: one room, one glowing bed, a puddle in front of it. He was only going to bed. All five piles again. "One last step! How will they get in?" Whatever the child lays there is the **catapult**, and all five sleepers go into bed over it, 350 ms apart:
  - drum: flat as pancakes, spinning like plates · duck: thin as pencils, up out of the picture, down head first · mattress: double somersaults · washtub: sliding in on a slope of foam, beards and all · cushion: PAAARP, round the room like balloons let go, then flop.
- **The heap.** Hugo went first, and the mouse was thrown off his horn, up out of the top. Everybody else is in. 300 ms of quiet. A long falling whistle. The mouse lands on Hugo's tummy: "mip." Nothing... then the whole bed goes **BOINNNG** and flings everybody up 260 units; the quilt billows, sinks over them, and there they lie in a heap, the catapult in Hugo's arms like a teddy. They snore **the child's pattern**: three lumps under the quilt go wide, tall, round... in turn, one every 800 ms, and every fourth beat the mouse lets out a colossal snore. Tap any sleeper: its own snore and shape.
- **The click.** Once the quilt has settled and the snoring begins, the glowing ceiling lamp lets its cord down and a fat bobble swings (±10 units) in the air, well clear of every sleeper. It works at once, but nobody mentions it until the pattern has been snored through once (3.2 s): "Night night! Now turn off the light." The child can play the snorers as long as they like; only the lamp ends it. A very small `click`. Blue dark, moonlight on the quilt, everything silent for 650 ms. **PING: six pairs of white eyes and the teddy's are wide open, staring at the child.** 700 ms. They all blink once, together. They look at each other. "Mip?" Then pair after pair droops shut, 120 ms apart. The teddy is last, and winks. (A tap while they stare: all eyes snap shut as if caught, then open again one by one. Once.) The pattern plays a last time as a slow, quiet marimba lullaby, `kit.win()`.

## 5. When a try doesn't fit, and when nothing happens
**Right goes forwards, wrong goes backwards**, and right is always the bigger show: the whole street against one rhino. A step that fits gets the *all together* burst, ring and sparkle in the puddle, and the bass resolves. One that doesn't, first time at this gap:

| ms | |
|---|---|
| 0 | Hugo does the trick and sound, alone. The line and the camera stay put, windows stay dark, the backing holds its breath |
| 360 | he leaves it the way he always leaves that thing (section 3), only backwards: `leave(kind, -1)`. Falling whistle |
| 800 | lands on his old step, `thud`; the line bumps softly like train wagons, last of all "mip". The thing hops home onto its pile (420 ms). Hugo mumbles "mm-mm?" |
| 1600 | **the street asks** |

- **Again at the same gap** (`slot.misses` counts) it is quick and plain, so doing it for the show stops paying: half-size shape, at 200 a small hop back without a whistle, at 500 he is back and the thing is home (on the mattress one low, quick somersault is the hop back). Only misses shrink: **a thing that fits always gets the full-size trick, the whole line and the windows**, however many misses came before. **At 500 the ghost flies, before any question,** on this and every later miss (unless something that fits has been laid by then), so the help also reaches a child who never pauses. "Same as here!" (second miss only). If the hands stay still, the street asks at 1800, and 700 ms after the beat has fallen into the hole comes the hand.
- **Changing your mind always works.** Another thing dropped on the wrong one replaces it the moment it touches the water. If Hugo has not landed there yet, it was never a miss (`misses` counts his landings, not drops). If he has, he goes back, then steps straight onto the new one, and nobody asks anything.

**The ghost:** the step one whole repeat earlier (`gap - period`) glows and throws a see-through copy of itself in an arc over everybody into the puddle (400 ms, in `.flying`, then moved to `.puddles`). There it lies shimmering on the water, under whatever is dropped, **until a thing that fits lies there**; a wrong one only covers it for a moment. No touch stops it. Whenever the child picks something up while it is there, the ghost and the step it came from pulse together, twice.
**The street asks** (`ask()`): the whole repeat before, then what already lies of this one, sound and light up from left to right, 320 ms each, and whoever stands on one makes its shape at 60%. It always begins on the first beat of a group: `start = roundStart + period * Math.max(0, Math.floor((gap - roundStart) / period) - 1)`, up to `gap - 1` (`roundStart` 8, 18, 28), so three to five steps. A 160 ms breath goes before every new group, also when the hole begins it: "boom boom squeak, boom boom ..." at one gap, "boom boom squeak ..." at the next. Then **the beat falls into the hole**: silence, all lean forward, the puddle rings pulse, a cricket chirps, and Hugo's sleeping body *half makes the missing shape*, as if his tummy remembers it. He holds it for 900 ms, and sinks back into it every 2 s while he waits. Any touch stops the question at once.
**The half shapes** are five still poses of their own, never a trick stopped halfway. WIDE, TALL, ROUND: 40% of the peak pose, upright. SUNK: legs folded away, body 36 lower, head pulled into his collar. UPSIDE DOWN: tipped back 30°, arms and legs out like a star, heels lifting off the step.

**The ladder** at a gap with one right answer, from round 2 on: the question, time to think, the ghost, time to look, the hand. Any touch starts it again from the top; after a miss the question has already been asked.

| about | |
|---|---|
| 0 | he stops. At the first gap of a round, the instruction |
| 2.8 s, never before the instruction is over | `ask()`, up to 2.7 s, ending in the hole and the half shape. **The next 4 s belong to the child** |
| 9 s | 4 s after `ask()` ended: the ghost. If it is already there, the hand instead |
| 13 s | 3 s after the ghost landed: `kit.showHint()`, the hand carries the right thing over. Once it has gone (4 s) the ladder starts over |

- **The kit's own hand** comes 7 s after the last touch or `kit.thaw()`. One line in the frame loop calls `kit.thaw()` for as long as that would be too early, so the 7 s begin when all of these are over: somebody joins; Hugo walks (from round 2); "Now you make the beat! Pick any!" and "How will they get in?"; from round 4's third step until its ghosts have faded **and** "Now the same again!" has been said (also the 0 of the ladder there); from the catapult until "Now turn off the light." has been said, so nobody is hurried out of the heap. It is also held back at every gap with the ladder: there only the ladder brings the hand, with `kit.showHint()` (the call behind the voice button), never while something is held.
- Round 1 has only the right thing on the kerb, so it needs no ladder, just the kit's hand 7 s after the start. Puddles that take anything have none either; there the piles hop one after the other, each with its sound.
- Never call `kit.miss()`: it adds up misses from different gaps, shows the hand in the middle of the question and plays the kit's `boing`.
- **A tap on a pile shows the gesture; once there is a ghost, the answer.** The kit answers a tap without a drag with the hand. `onGrab` sets `picked = kind`, and until 3 s after the finger lifts `nextMove` returns *that* pile, so the hand carries what the child chose. From the second miss at a gap, or once the ladder has sent the ghost, `picked` no longer counts: whichever pile is tapped, the hand carries the thing that fits. Hand and ghost never disagree. A drop clears `picked`.

**A child who can't do patterns yet** can first match the ghost, then beat it by copying the shape in Hugo's body, then hear the hole. They get ten real choices in one session, always with the row still lying there to look at.

## 6. Surprises, and what changes between plays
Each play shuffles the things per round, kerb order, house colours and window sleepers, and Hugo gets the next pyjamas (stripes, stars, checks, bananas). From the second visit (`kit.load('visits', 0)`):
- The two neighbours who came last now join first (`kit.save('pair')`), so other bodies go BOOM right behind Hugo.
- Round 2 is `A A B` or `A B B` (`A B B A B [B] [A] [B] [B]`). From the third visit round 3's holes move: `A B C A B [C] A [B] [C]` or the usual.
- After the click, one of three endings: the teddy winks; one more pair opens *under the bed* (the cat, "mrow?"); or everyone shuts their eyes and the mouse's snore goes off so loud that they all open again.

## 7. Layout (stage units)
| | landscape 1200x800 | portrait 800x1200 |
|---|---|---|
| street: `y`, scale `S` | 560, 1 | 760, .87 |
| `ax` (first gap) / `hx` (Hugo at least) | 850 / 130 | 700 (590 if the step after the gap is laid and `ask()` starts at most four back) / 90 |
| `ax` for the ghosts of round 4, from the replay until they have faded | 800: slots 28-33 at x 350-1100 | 465: slots 28-33 at x 74-726 |
| Hugo in the parade; `lead` | x 700, the sleepers behind him at 550, 400, 250, 100; 2 | x 590 (`ax` 720), behind him 460, 329, 199, 68; 1 |
| home: mat, last puddle, bed centre | 330, 480, 810 | 150, 280, 567 |
| kerb line / road below | y 628 / to the bottom | y 832 / to the bottom |
| 1 pile | 600, 712 | 400, 1010 |
| 2 piles | 430 and 770, 712 | 230 and 570, 1010 |
| 3 piles | 330, 600, 870; y 712 | 150, 400, 650; y 1010 |
| 5 piles | 160, 380, 600, 820, 1040; y 712 | 150, 400, 650; y 960, and 275, 525; y 1110 |
| pile art scale, hit radius | 1.2, 85 | 1.3, 88 (5 piles: 1.15, 80) |
| moon | 1040, 105, r 75 | 620, 190, r 90 |
| lamp bobble, from the bed centre in street units | 290, -295 (on stage 1100, 265) | -364, -276 (on stage 250, 520) |

- **Open puddles: one rule for drops, camera, hand and robot.** A slot has `holds` (set at the drop) and `kind` (set when the thing touches the water, so Hugo never steps on something in the air). A puddle of the round being played is open until it `holds` a thing that fits, or any thing if it is `free`; `gap()` is the first open one. When Hugo lands on a wrong thing both fields are cleared at once, unless something newer is on its way.
- **Drop zones:** every open puddle, `{x: street.x + 150*slot*S, y: street.y - 40, r: 110, slot}`, `gap()` with r 150 (portrait 170), and Hugo's belly `{r: 150}` meaning `gap()` (many children will hand it to him). The nearest wins. `goesTo = (s, kind) => s.free || (kind === s.want && kind !== gap().want) ? s : gap()` says where the thing ends up, for `onDrop` and the pulsing rings; so a wrong thing can only lie in `gap()`. `onDrop` removes the pile Sprite, returns `true`, and the step Sprite appears in the street at the same spot, then snaps, or `hop`s over (420 ms, 120 high) if `goesTo` sends it on. Only the same wrong thing twice returns `false` and glides back. With no puddle open there are no zones, and a thing still held just glides home. Recomputed on every call, as the camera may move.
- **Touch areas, at least 130 on stage**, so at least 150 in street units (portrait shrinks them by .87). The kit's `hit` circle sits on a Sprite's origin: right for piles, moon, lamp, heads in the heap (75) and windows (75). Steps, puddles and walkers have their origin at the bottom, so they carry a transparent shape in their art instead: step and puddle a circle r 75 at (0, -40), walkers an ellipse over body and head, **the mouse a circle r 78 at (0, -60)**. `.laneWalk` lies above `.laneBack`, so the mouse wins over the step beneath it.
- **The lamp's circle (r 95) never overlaps a sleeper's.** The nearest head centre is 200 street units away in both layouts, and the two need 170. The lamp is a child of `street`; bobble and circle appear with the cord, and until then a tap on the dome only makes it swing.
- A thing is about 135 wide on the path. Pile art is shifted down by half its height, so the grab circle sits in its middle. Only the pile's front thing can be dragged; a second one peeks out behind it (offset 16, -14, 15% darker) and moves up when the front one goes, so there are always plenty and a returning thing has a home.
- **Size budget: about 1600 SVG elements at the worst moment**, the parade (`play.mjs` warns at 2500, and hidden ones count). Hugo 80, a neighbour 50, mouse 35, house 30, thing 14, puddle 6, room 90, a heap head 20. A round's steps are made when its puddles open, popping up from left to right. On each of Hugo's landings `tidy()` makes the houses up to 10 slots ahead of him and removes every house, puddle and step more than 12 behind; `slots` keeps the numbers. The room, the house beyond it and the six heap heads are made when the parade starts, each parade thing when its window opens.
- Turning the screen: `f`, slots and piles are plain numbers, layout only reads them. If a round ends while a thing is held, remove its pile after it is let go. **Layers.** Background: sky, stars. `back`: the transparent `sky` rect, moon, far roofs (parallax .3). `main`: street. `front`: road strip, piles, dark overlay, eyes.

## 8. Art list
Cosy night after rain. Background is quiet dusk purple; only pyjamas, things and lit doors are bright. Base, darker lower right, lighter upper left, no outlines.

- **Sky:** gradient `ink.light` → `grape.base` → `mix(berry.light, grape.light, .4)` at the roofs. **Moon:** `sun.light` disc, two pale craters, halo 25%. Ten small stars. **Far roofs:** one jagged row, `mix(grape.base, ink.light, .5)`.
- **Houses:** four templates 300 x 300-380, each leaning 2-4°, walls `mix(X.base, ink.light, .6)` for coral, lagoon, sun, leaf. Shop pictures instead of words: loaf, boot, clock, scissors. Round-topped door 110x210, two upstairs windows with centres 150 apart (`sun.light` lit, `ocean.shade` dark), crooked chimney, sometimes a street lamp. Centres at slots -4, -2, 0 (Hugo), 2, 4, **6**, 8.5, 10.5, 12.5, **15**, 17.5, 19.5, 21.5, **24** (wide, double door 230x280), 26.5, 29, 31.5, **34**, **36**, 38, 40, 42, and 50, beyond the room (bold = a neighbour lives here, door 160 wide). A phone held sideways sees x -293 to 1493, so these ends do show.
- **Pavement:** strip from -30 to +66, drawn from slot -14 to 64 (the road from x -1500 to 2700) so both ends bleed, `mix(grape.light, stone.base, .4)`, a few wet shines. Kerb edge lighter. Road `mix(grape.shade, ink.base, .4)`. **Puddle:** ellipse 146x48, `ocean.light` to `lagoon.light`, moon glint, `.ring` parts. **Doormat** 130x26 with a paw print.
- **Hugo** (300 tall, 230 wide, facing right): skin `mix(stone.base, grape.light, .3)`; body pear 230x200, pyjamas `sun.light` with `tangerine.base` stripes (a `<pattern>`), one huge button; belly own group; sleeves 44 thick, 120 long, limp mitten hands; legs 40 high; feet 58x30 with three `sand.light` toenails; hoverable `.legFront`. Head 190x140, snout with two nostrils, curved horn 74 tall `sand.light`, a tiny second horn, two ears; shut eyes (`art.eyes(..., {asleep:true})`), cheeks; mouths `.shut .o .smack`. **Cap:** `coral.base` cone 90 long hooked over the horn, pivot at its tip, bobble r 18 `snow`. Overlays: `.puff` (ball r 135 in the same pattern), `.foam` (heap 240 wide in `snow`, over trunk and chin), `.beard` (five foam circles), `.foamHorn`.
- **Neighbours**, height x body width, arms 75 long: **Giraffe** 360 x 120, `sun.base` with `cocoa.light` patches, `lagoon` rollneck; neck is its own stretch group. **Crocodile** 230 x 145, `leaf`, snout 90 long with one tooth out, its tip 130 ahead of his middle so it never covers the face in front, `berry.light` nightshirt, teddy `cocoa.light` 70 tall. **Sheep** 215 x 145, wool `art.leafy` in `snow`, face `ink.light`, curlers `berry.base`. **Penguin** 190 x 120, `ink.light` and `snow`, onesie `lime`. **Mouse** 78 x 45, `stone.light`, ears as big as its head, `coral.light` nightshirt trailing behind. All use the same rig and part names as Hugo.
- **Things** (origin at the bottom middle; height where feet land): **drum** 124x96, `coral` sides with `sun` zigzag cord, `snow` skin (90); **duck** 112x104, `sun`, `tangerine` beak, side view, eye painted shut (84); **mattress** 142x62, `snow` with `ocean.light` stripes, two buttons, three springs below (56); **washtub** 134x92, `lagoon` with two handles, foam up to the rim (84); **cushion** 138x66, fat round `berry` blob with a stubby neck and floppy flap on the right (58). Each has `.squash` and one moving part. Outlines differ: cylinder, bird, flat box, bucket, blob. **Ghost** = same art, opacity .4, wobbling skew ±3°, white rim.
- **Room** (900x470, slots 42.8 to 48.8, then its plain outside wall up to 49; floor at y 0): warm `tangerine.light` wall, round window with the moon (r 60, 385 above the floor, 40 left of the bed's centre, so clear of both lamps), bed 480 wide (`cocoa` frame, headboard on the right with a carved horn), pillow, patchwork quilt (`.flat`, `.billow`, `.heap`). When the quilt billows over the picture, swap the six full bodies for six heads (`head(kind)`), measured from the bed centre, mattress top at y -90: Hugo (150,-150) on the pillow; then (70,-225) rot 15, (-125,-225) rot -15, (-205,-150) upside down, (-50,-100) sticking out at the front rot 80, teddy under the crocodile's chin, inside its touch circle; the quilt hill peaks at (-30,-245) with the mouse on it; Hugo's two huge feet at (-250,-100). Lumps `.lump1-3` take the shapes.
- **Lamp:** origin at the `berry` bobble (r 22), cord, dome 170x100 `sun.base` centred 115 above it just under the ceiling, light cone 20%. **Dark:** full-bleed rect `ink.base` 72% with a lighter moon patch on the quilt. **Eyes:** `art.eyes(0, 0, gap, r, {white:true, look})` on the head positions, above the dark; Hugo r 24, mouse r 13, teddy r 10. Take the class `tp-eyes` off them (it blinks each pair on its own) and blink all together by squashing the group to 8% for 110 ms. Dark blue, never black: moon in the window, a warm line under the door.

## 9. Voice and sound
**The steps are the part to listen to, so no line is ever spoken while Hugo walks the given steps of a round.** Talk about the last round is over before he walks on, and instructions wait until he stops at a gap. The kit needs 420 ms plus 62 per character, so cheers have 13 characters at most (1.2 s) and greetings 20 (1.7 s; said at 1.2 s with `queue`).
**No line cuts another off.** Only an instruction, or "Same as here!", stops short when Hugo lands on what the child laid or the lamp clicks (`kit.say(' ')` hushes it): it has clearly been understood. Small lines (the words, "Back he goes!") are left out while anything else is being said; one helper keeps the promise of the last line said (a hushed line's own promise comes seconds late). Things are said by their word.
- start (instruction): "Shhh! Hugo's asleep. Give him a step!" · r2 (instruction): "Listen! What comes next?" · r3 (instruction): "Holes in the middle! What fits?"
- cheers: "Still asleep!" · "On the beat!" · "No wet toes!" · greetings: "A sleepy giraffe!" · "Look, a crocodile!" · "A curly sheep!" · "Shhh, a penguin!" · mouse: "Who's that?", then "Oh! Hello, mouse!"
- backwards, first miss at a gap, at 360 ms, short enough to be over before the street asks: "Back he goes!" · "Whoops, Hugo!" · second miss, as the ghost flies: "Same as here!"
- r4 (instruction): "Now you make the beat! Pick any!" · the word of each thing · "{1}, {2}, {3}! Now the same again!" (instruction)
- parade, one line as the first windows open, then only the beat: "It's your beat! Tap along!" · home (instruction): "One last step! How will they get in?" · heap: "All in one bed!" · lamp (instruction): "Night night! Now turn off the light." · after the eyes: "Shhh. Night night!"

| sound | recipe |
|---|---|
| BOOM | `drum` pitch .7 + `note('C2', bass, vol .5)`; its note C3 |
| SQUEAK | `squeak` 1.0, and .8 after 90 ms; note C5 |
| BOING | synth, a door-stop spring, "boi-yoi-yoing": triangle leaping E4 → G4 → E5 at 0, 110 and 220 ms, pitch wobble ±20% slowing from 26 to 10 Hz over 500 ms, a square an octave up at a tenth of the volume, vol .3; note E4. Not `sfx('boing')`: the kit plays that for a drop outside |
| SPLOSH | `splash` pitch .8 + `bubble` at 120 and 220 ms; note A3 |
| PARP | synth: sawtooth 105 → 72 Hz in 340 ms, gain chopped by a 27 Hz square, lowpass 650 Hz, vol .3; note G3 |
| each step's note | `marimba`, vol .35, together with the sound: any order makes a tune in C |
| neighbours, all together, joining, in the parade | same sound, vol .45, pitch: giraffe .8, crocodile .9, sheep 1.15, penguin 1.3, mouse 1.9 at vol .25 |
| neighbours on given steps | one footstep for the whole line, `tap` pitch .7, vol .15. No note, no trick sound |
| backing, kept thin so the steps stay in front | bass `C3` / `G2` on alternate beats (vol .3) only while Hugo walks, from round 2 a `shaker` (vol .3) on half beats; while he waits a soft `G2` every 2 beats, resolved by `C3` when the step fits. Everything at 60% while Tipi talks |
| falling whistle / door creak | sine 1100 → 300 Hz, 380 ms, vol .15 (mouse: 1500 → 400, 600 ms) / sawtooth 170 → 300 Hz with random steps of ±20 Hz every 40 ms, bandpass 900, 500 ms, vol .08 |
| mumble / smack / the mouse's "mip" / snore | `hum` pitch .55 / two `bubble` pitch .6 vol .3 / `pop` pitch 1.7, vol .25, never `squeak`: that is the duck / `snore` pitch .8 (mouse: pitch .5, vol 1) |
| cricket / the click / eyes ping / blink | `click` pitch 2.6 twice, vol .15 / `click` pitch 1.3, vol .3, nothing else playing / `ding` pitch 1.5 + `note('C6')` / `tap` pitch 1.6 vol .3 |

## 10. nextMove
`gap()` = first open puddle (section 7); `pile(kind)` = front thing of that pile. The camera is there when `abs(f - gap) < .4`.

| state, first match wins | returns |
|---|---|
| after a miss, until the beat has fallen into the hole (3.6 s at most) or the child touches something; the ghosts of round 4 (3.5 s) | `null` (things can still be laid, only hand and robot wait) |
| a gap is open, **no ghost and fewer than two misses there**, and a pile was just tapped | `{drag: [pile(picked), gapPoint]}` |
| a gap is open and the camera is there, Hugo waiting or still on his way (true from 0 s) | `{drag: [pile(want), gapPoint]}`; in puddles that take anything the 1st, 3rd, 4th, last of the shuffled five |
| no gap open: last step, mat, neighbour or mouse (4.6 s at most, a little more with a slow voice); catapult, whistle, bounce, quilt (about 5 s) | `null` |
| parade | `{tap: belly point of walkers[step % 3]}` (Hugo or the two behind him) |
| heap, as soon as the cord is down / after the click | `{tap: lamp}` / `null` (about 4 s, then `kit.win()`) |

## 11. Menu icon
Dusk-purple sky, huge pale moon filling the upper right. Hugo from the front quarter, filling the square: striped pyjamas, eyes shut, arms out, tiptoeing with one foot on a red drum, foam-white bobble cap dangling from his horn; the yellow duck waits under the other, lifted foot. Two curved shake marks beside the belly. No text or notes. Ids start with `boom-boom-squeak-`.

## 12. Session length
Round 1 with opening 25 s, round 2 35 s, round 3 35 s, round 4 35 s, parade and bed 20 s, heap and click 18 s: about **2:50**, up to 4 minutes for a child who thinks long, plays the steps or tries every wrong thing. Robot: about 80 s.

**Build order:** (1) Hugo's rig with the five shapes on five tapped things, until just tapping is funny; check in still screenshots that the five shapes, and the five half shapes, are distinct in solid black, above all the tipped-back star against WIDE, and SUNK: a head on a cloud on a bucket, also for a giraffe on a drum. Then a still of Hugo and two neighbours 150 apart, as they really stand at every landing, in each of the five shapes: every body must still be readable. (2) `walk`, camera, laying, `backwards`, `ask`, ladder. (3) Rounds 1-3 with one neighbour. (4) Round 4, parade, catapult, heap, click. (5) The other neighbours, window sleepers, pyjamas. If time runs short, cut: extra endings, pyjama patterns, the penguin (then the sheep joins in the parade). **Never cut** the five body shapes, the hole in the beat, or the eyes in the dark.
**Test by hand:** Sound off: can you say the pattern from the picture alone? Eyes shut: one clear word per beat in round 3? Hands off at the first gap of rounds 2 and 3: question, four quiet seconds, ghost, three more, hand. Hands off at the start of round 4, after its ghosts and in the heap: no hand until Tipi has been silent for 7 s. Every question in rounds 2 and 3, both versions: it begins on the first beat of a group. Round 4, second half: drop wrong things without a pause; from the second miss the ghost is lying in the puddle. Round 1 in landscape: let the thing go on the 2nd and on the 3rd puddle, and it hops into the first. Tap the middle and the edge of every head in the heap, both ways up: the light stays on. Tap a wrong pile: the hand carries that one; with the ghost in the puddle, the one that fits. Two misses, then the right thing: full-size trick, whole line, windows lit. Trot through round 2: at every landing the line is 150 apart. Hit Hugo without a pause for a whole round: no pose ever jumps or gets stuck. Round 2, while Hugo is still walking: drum on the first puddle, then duck on the same puddle: the drum hops home, the duck stays, no miss. A wrong thing in round 3's first gap: the street does not move. Correct a wrong step while Hugo goes backwards: he takes the new thing. With a real voice: is Tipi silent from the moment Hugo walks on until he stops? Tap walls, road and pavement. On `--view phone`: round 4's ghosts, each parade thing seen falling, both late neighbours seen coming out. On `--view phone-land`: houses up to both edges at the start and at home. Run `play.mjs` also with `visits` forced to 1 and 2.
