# Prickly Hug (sky / build)

`game.json`: `{ "id": "prickly-hug", "title": "Prickly Hug", "land": "sky", "lane": "build", "say": "Prickly Hug!", "skill": "Fitting shapes, and building bigger shapes out of them" }`

## 1. Pitch and skill

Pim, a potted cactus pilot, adores Bubble, a ticklish hot-air balloon, and every hug pulls a few shaped pieces of Bubble out on Pim's prickles, so Bubble leaks with a rude raspberry. The child drags each piece off the prickles and presses it back into the hole it came from, Bubble swells up, and Pim is so happy that he hugs him again and PFFFFFT, they zoom all over the sky. In the end the child builds Pim a padded coat out of jigsaw pieces and sends him in for the first hug that goes "squeak" instead of "pop".

**Skill:** matching circle, square and triangle by their edges and corners; seeing that two shapes make one bigger shape (square + triangle = house); a 4-piece interlocking jigsaw.

**The logic a child can see:** the pieces hanging on Pim ARE the pieces missing from Bubble. They pop out in front of the child's eyes, flip over, and show a bright patterned lining. So every hole has exactly one right answer, and Bubble starts plain and becomes a patchwork the child made.

## 2. The heroes

**Pim** (potted cactus). Overjoyed and forgetful. He speaks only in hums ("mm-MM!"). Every time, he has honestly forgotten that he is prickly.
- Silhouette: fat round-topped column in a flowerpot, two thick arms held straight out ("come here!"), crooked flying cap with fleece ear flaps. The arms never go down, not even when he sleeps on a cloud.
- Four of his prickles are giant curved **hooks**, two on each arm, one curling up and one curling down. Whatever he hugs gets skewered there.
- Odd detail 1: small things he bumps into stay stuck on him too (starts with a stripy sock and a slice of toast; each flight adds one more).
- Odd detail 2: a shut green flower bud leans out of the right side of his cap. It grows a little each round (scale .6, .8, 1, 1.2) and only opens at the last hug.
- Moves: hops in his pot (squash, 40-unit hop, pot "tok"), trembles with joy (x ±3 at 14 Hz), leans up to 14° towards Bubble. Idle: `breathe(.015)`, bud sways. Touched: `giggle` at pitch 1.3, wiggle, and the nearest prickle twangs (section 3).

**Bubble** (balloon with a face, basket below). Fat, ticklish, good-humoured. Leaking tickles him, it never hurts: he laughs through every PFFFT. He wants the hugs too, he only wants them to stop popping.
- His fullness `f` (0 to 1) drives everything. f=0: head sagged like a pudding, three wrinkles, half-shut lids, small wavy mouth. f=1: round, taut, shiny, open smile, cheeks out.
- His eyes follow the held piece (`look`), and slide sideways to Pim when a hug is coming.

## 3. The toy

**Pulling a piece off:** each hook is a thumb-piano key. `onGrab`: `kit.note(['C4','E4','G4','A4'][hook], {type:'pluck'})`, the piece slips off the thorn, the bare hook quivers (rot ±12° about its root, 400 ms), Pim's shoulders shake with a silent giggle.

**Leaking:** each open hole blows a visible fan of 3 white curls (about 110 long, pointing away from Bubble's middle, sliding outwards in a 700 ms loop) and a soft hiss at its own pitch. Three holes = a three-note hiss. Each fixed hole removes one voice; the last one leaves silence.

**The raspberry:** a held piece within 150 of an open hole flaps in the draught and makes a raspberry (grains, section 9). Left to right changes the pitch from 75 to 190 Hz, up and down changes the flutter from 18 to 34 Hz, so it can be played like an instrument for as long as the child likes.

**"This one fits" can be seen, heard and read off Bubble's face.** One number, `loose`, drives it all (eased over 120 ms). Over its own hole it is `max(.05, distance / 150)`; over any other hole it is 1.

| | own hole, getting closer (`loose` 1 → .05) | any other hole (`loose` stays 1) |
|---|---|---|
| the piece (18 Hz) | flapping shrinks from ±8 % and ±6° to nothing: it lies calm | keeps flapping hard |
| the hole's curls | get shorter (110 × `loose`) until none are left | squirt out wider and longer all round the piece's edge (fan ±75°, 150 long) |
| Bubble's mouth | starts to smile below .5, eyes shut happily below .2 | stays wavy, then giggles |
| the sound | volume × `loose`: fades to silence | loud and rattly |

**Pressing it home:** THUP (section 9), the piece squashes to 1.15 × .85 and settles, stitches zip round its edge in 250 ms, Bubble's `f` rises one step with `elastic` over 700 ms plus `squash()`, and a note plays that climbs a step per piece in the round (C5 D5 E5 G5).

**Poking Bubble** anywhere (the tap handler gets the point): `squash()`, happy eyes for 500 ms, `giggle` at pitch .7 + .6·f (floppy = low, full = high). If holes are open, all curls stretch to 170 for 300 ms with a 250 ms raspberry: a whoopee cushion.

**Scenery when touched:** clouds squash and drop 3 raindrops (`bubble`); stars spin and `ding`; bare sky gives `kit.puff` (n 4) and `tap`. Tapping Pim picks the nearest prickle or stuck thing within 80: sock `boing`, toast `munch`, cloud tuft `squeak`, star `ding`, paper plane `whoosh`, feather `giggle` pitch 1.8.

## 4. Beat by beat

Four rounds, four dots. Each leg is later than the last: warm afternoon, sunset, dusk, first stars. No round has a "go" button.

### Opening and round 1: one round hole (about 10 s)
- **0.0 s** Pim is already hugging Bubble (hug pose, section 7), both beaming, f=1.
- **0.5 s** "Pop!": a circle jumps out of Bubble's tummy, flips (scaleX 1 → 0 → 1, plain lining to pattern) and sticks on Pim's hook H1. Bubble's eyes go round, he giggles, `f` falls to 0 in 900 ms with a raspberry sliding down. Pim hops back to his cloud, 450 ms.
- **1.4 s** Playable. `kit.instruction(LINES.start)` started at 0.5 s.
- One hole at local (0, 75), one piece. **Cannot go wrong:** the target radius is 330, all of Bubble. Dropped off-centre, the piece skates to the hole in 250 ms with a rising raspberry, then THUP.
- 400 ms of silence, `kit.cheer('All mended!')`, dot 1, then **the hug** and flight 1.

### The hug: "Don't hug him!" (after rounds 1, 2 and 3; the running gag)
1. **The pause.** Everything goes quiet: no hiss, clouds stop. Pim gasps (hum rising), trembles, eyes huge. Bubble's eyes slide to Pim, his smile goes wavy, one sweat drop runs down.
   - *Creeping:* each of Pim's hops is 30 units towards Bubble, and at each one Bubble **sucks in his tummy** a notch (5 %). There is always a gap a finger wide between them, and they never touch before the leap.
   - *Room to shout:* after rounds 2 and 3 the leap comes 1.5 s after Tipi's line has **ended** (`await kit.say(…, {queue: true})`, then 1.5 s; capped at 5.5 s if nobody pokes). The gag runs the whole time.

   | pause | total | what happens |
   |---|---|---|
   | after round 1 | 1.0 s | no warning, pure joy. The child does not know yet |
   | after round 2 | about 3.2 s | "Uh-oh. Don't hug him!" Gag *Tiptoe* (hop closer, freeze, look at the child, repeat) or *Whistle* (looks at the sky, whistles E5 D5 C5, slides sideways closer), picked at random |
   | after round 3 | 4 to 5 s | "Shout it: don't hug him!" Gag *Phew*: three hops closer, stops, turns round, hops one hop AWAY. Bubble lets his tummy out, sighs, smiles... Pim spins round and leaps |

2. **Holding him back.** Poking Pim in a pause works, for a moment: he springs back to his cloud, Bubble breathes out, Pim looks down at his own prickles (one twangs), nods very seriously... 900 ms... and his whole face lights up again, he creeps on for 1.2 s and leaps, unless he is poked again. After the third poke in one pause he hugs anyway. If the child has never poked him yet, the hint hand taps him 700 ms into the pause (`kit.showHint()`, in the kit though not in KIT.md), and he stands trembling on the spot until its first tap is done.
3. **The hug.** Leap 300 ms, arms wide on Bubble's tummy, both faces blissful for 400 ms, one heart floats up. Then "tk, tk, tk": the next round's pieces pop out one by one (110 ms apart), flip, and stick on the hooks. Bubble looks at the child. PFFFFFFFT.
4. **The flight** (3.6 s, no voice). Bubble rockets along a path, neck first, shrinking to scale .55, laughing, `f` 1 → 0, white puffs every 60 ms; Pim trails 180 ms behind on a rope, arms out, delighted. **Every touch anywhere adds a loop-the-loop on the spot** (radius 120, 500 ms, raspberry a third higher each time, up to 4; further touches give a giggle and a puff). At 60 % they bump into one new thing, which sticks to Pim (`pop`). The sky cross-fades to the next one. Four paths, no repeat within a play: *Loops* (two big circles), *Pinball* (bounces off 5 screen edges, squash and `boing` each time), *Corkscrew* (4 turns along a diagonal) and *Peekaboo* (out of the left edge, 500 ms of total silence, a tiny Bubble at scale .25 crosses far away going "pip pip pip", then he comes straight at the child, scale 1.1, huge eyes, and drops home).
5. **The landing** (800 ms). "Pft... pip." *Flop*: two bounces and a sag. *Blanket* (one time in three): Bubble lands on top of Pim like a tablecloth, only the pot shows, 500 ms, then slides off to his place. The earlier patches moved to small parking spots on his head during the flight (section 7).

### Round 2: circle, square, triangle (about 18 s)
- Three holes at (-172, 35), (0, 145), (172, 35), shapes shuffled; three pieces on three random hooks. Free order. `f` rises by a third each.
- New: choosing. Three hisses become two, one, none. Tipi names the first two shapes as they go in ("Triangle!").
- The last one: 400 ms of silence, then its name IS the cheer, `kit.cheer('Square!')`, so nothing cuts it off. Dot 2, pause, flight 2.

### Round 3: two shapes make one picture (about 28 s)
- Two big holes at (-125, 90) and (125, 90), four pieces on H1 to H4. Each hole is one unbroken picture, with no seam drawn. A piece dropped anywhere on its picture (r 170) slides to its own half. For `loose`, use the distance to its half or to the picture's centre, whichever is shorter.
- First piece in: that half seals, the curls and hiss of that hole halve and now come only from the gap, so the child sees what is left. Second piece in: the seam zips shut, the finished picture bounces, and Tipi says what it is ("Square, triangle. A house!").
- The last piece of the round: 400 ms of silence, then `kit.cheer('Circle, stick. A lollipop!')` while that picture bounces. "Shout it" is queued behind it, so the name is always heard to the end; Pim's gasp and the first hop fill the gap.
- One of three sets per play, never the same as last time (`kit.load('set')`). All four pieces in a set have different shapes:

| set | picture 1 (pieces, offset from its centre) | picture 2 |
|---|---|---|
| A | house: triangle 170×100 at (0,-70), square 130 at (0,45) | lollipop: circle 140 at (0,-55), stick 46×120 at (0,70) |
| B | mushroom: half circle 180×95 at (0,-50), square 100 at (0,47) | fish: circle 130 at (-35,0), triangle tail 90×120 at (62,0), tip towards the body |
| C | ice cream: half circle 150×80 at (0,-62), cone 140×130 point down at (0,43) | flag: stick 40×180 at (-70,0), square 120×110 at (10,-35) |

- Dot 3, pause, flight 3 (the longest: 4.4 s).

### Round 4: one heart, then the coat (about 45 s)
- **4a.** First stars. The third hug pulled out a single heart (160), hole at (0, 85). One easy drag, THUP. No cheer this time, because Pim is already gasping; the heart hops up to the top of Bubble's head as a badge meanwhile.
- **4b. The child stops the hug.** Pim hops, hops, leans over the edge of his pot, 14°, arms trembling, one thorn a finger's width from Bubble, who has sucked in all three notches. Tipi says nothing. He hangs there until somebody pokes him:
  - **0.0 s, the poke:** he springs back to his cloud (`boing`), Bubble breathes out. "You stopped him!" So far it is just like before.
  - **0.3 s:** he looks down at his prickles. This time they ALL twang, one after another, like a thumb run along a comb. His face does *not* light up again.
  - **0.9 s:** round mouth: "Oh." (hum falling). He has understood, and he never forgets again. Bubble winks.
  - **1.4 s:** Bubble's basket lid flips open and four quilted pieces fly out, 120 ms apart, and **cling to his tummy like socks to a balloon** (static: a crackle and `click` each).
  - **2.3 s:** playable: "Let's build Pim a soft coat!"
  - If nobody pokes: hint hand on Pim after 700 ms if he has never been poked in this play; after 3 s Tipi calls "Wait, Pim!", he jumps with fright, and the same 2.3 s follow.
- **4c. The coat.** Roles swap: now the pieces are on Bubble and Pim is the puzzle. A dashed white outline of the whole coat (outside edge only) appears over his arms and body. Two sleeves and two fronts, interlocking with a round knob, a square knob and a triangle tooth: the three shapes from round 2. Left and right are shuffled on Bubble's tummy.
  - Each piece goes **FLOOMP**: puffs from .8 to 1.12 to 1, tiny feathers fly out, the prickles under it disappear, that mitt pats itself. A sleeve also swallows the two hooks of its arm: they curl up and slip under the fleece (200 ms, `squeak`). Pim hums a step higher each time (C4 E4 G4 C5).
  - The fourth piece sets off **one more FLOOMP by itself** (450 ms): the cap's little fleece flaps puff up fat and unroll down both sides of his head as far as the collar, over the last prickles beside his face. A pompom button pops on (`squeak`).
  - **Now not a single prickle is visible anywhere**, neither head, arms, front nor hooks, and `kit.cheer('Not one prickle left!')` invites the sharp child to check.
- **4d. The hug that works.** Pim opens his padded arms and does NOT leap: he looks at the child and waits. Bubble nods. The child drags Pim to Bubble (target radius 330).
  - Contact: all sound stops, clouds and stars freeze. Bubble squeezes his eyes shut. **1.2 s of silence.** (A touch here gets a small `kit.ring` and a whispered `tap`, vol .15.)
  - A tiny rubber "eeek" (400 ms). Bubble opens one eye. Then the other. No pop.
  - 500 ms later the bud goes **POP** and opens beside Pim's cap into a flower as big as his face (`pop`, `sparkle`). Both sigh. This is the ending.
- **4e. Coda, the float** (about 10 s). The cloud floor sinks away (2.5 s), stars drift down past them, and the two drift to the middle of the sky. The seven patches the child put on float off Bubble like paper lanterns, each still tied to him by a thread, into an arc in the free sky (700 ms). Each tap lights one and plays the **next note of a tune**, so any order plays the lullaby (E4 G4 A4 C5 A4 G4 C5, bell). After 5 s without a tap one lights by itself, then one every 900 ms. All lit: soft C chord (choir), Pim and Bubble rub cheeks ("eeek"), 1.2 s, dot 4, `kit.win()`.

## 5. When a try doesn't fit

**On Bubble.** The piece really sits on the hole for 650 ms, **centroid on centroid** (a triangle's is 24 below the middle of its box), and shows why it fails: air squirts out exactly where it doesn't cover, its corners flap like ears, a rattly raspberry plays, Bubble giggles "that tickles". Then it is blown back to its hook, tumbling, with the twang of that hook. Jets for (hole ← piece):

| hole | ← circle | ← square | ← triangle |
|---|---|---|---|
| circle | | N, E, S, W | NW, NE, S |
| square | 4 corners | | 2 top corners |
| triangle | tip, 2 bottom corners | tip, 2 bottom corners | |

In round 3: jets at the 4 corners of the open half. Each miss calls `kit.miss()` (no argument) and says one line about the *hole*: "This hole has three points."

**On Pim** (coat): the prickles bounce it off like a trampoline (`boing`, 60-unit hop), it returns to Bubble's tummy with a static crackle, and the prickles where it belongs shiver for 600 ms.

**More help, counted per round:**
- *2 misses:* the kit's hint hand shows the move. From now on, holding a piece makes its own hole glow and pulse (1 → 1.1, 600 ms), and in round 3 dashed seams appear inside the pictures; in round 4 the inner coat seams appear.
- *4 misses:* only the right hole accepts drops, with radius 260, and Bubble leans it towards the finger (up to 30 units).

**How a child who can't match shapes yet learns it here:** the piece lies calm and Bubble smiles only over the right hole, so exploring with the finger gives the answer, with or without sound; a wrong piece shows the uncovered corners; the hole is described by its corners, then named when filled; and the same three shapes come back as halves of pictures and as knobs on the coat.

**Forgiving drops:** own hole r 170, other holes r 90 (both × `S`), so sloppy aim near the right hole always counts and only a real choice of another hole is a miss. Drops elsewhere glide home without a miss. A finger lifted halfway costs nothing.

## 6. Surprises and what changes between plays

- The retellable one: "The cactus kept hugging the balloon and it went PFFFFT all over the sky! And then I stopped him, and we made him a coat, and it went *eeek*." First hug a shock, second dreaded, third shouted down, the next one stopped by the child, the last one works, in silence.
- Shuffled each play: hole places, hooks, fabrics (8 for 9 pieces, never the same twice in one round), picture set (not the last one), 3 of 4 flight paths, pause gag after round 2, landing, 3 of 4 new stuck things (cloud tuft, little star, paper plane, feather), coat sides, final flower (daisy, tulip, sunflower, pompom; not the last one, `kit.load('flower')`).

## 7. Layout (stage units)

| | landscape 1200×800 | portrait 800×1200 |
|---|---|---|
| `S`: scale of Bubble, his holes and the shape pieces | 1 | .92 |
| Bubble, centre of envelope | (350, 350) | (400, 290) |
| Pim, centre of body (scale 1) | (925, 470) | (400, 968) |
| Pim's cloud (420 wide) | (925, 712) | (400, 1200) |
| Bubble's cloud (360 wide) | (350, 775) | (400, 650), 60 % opacity, behind everything |
| far clouds | (690, 90) 150 wide, (1080, 110) 190 wide | (90, 700) 150 wide, (720, 690) 170 wide |
| hug pose: Pim at Bubble + (130, 225) | (480, 575) | (530, 515) |
| creeping | left; Bubble's `.body` scaleX, anchored at his left edge | up, a tuft of cloud under the pot; `.body` scaleY, anchored at his top |
| coda: Bubble / Pim | (540, 355) / (670, 580) | (400, 560) / (530, 785) |
| coda: the seven lanterns | (150,640) (95,450) (130,265) (255,105) (850,110) (1040,240) (1100,430) | (85,660) (75,480) (95,300) (205,160) (400,100) (595,160) (705,310) |

- **Bubble local:** envelope 600 wide, y -300 to 320; basket 120×62 at (0, 348). Eyes (±70, -170) r 28, cheeks (±125, -115), mouth (0, -130) 80 wide. All holes above keep at least 13 units of cloth around them, full or sagged, and stay clear of the sagged cheeks.
- **Pim local:** body x ±100, y -200 to 130; pot y 120 to 220; arms horizontal at y 30, 84 thick, mitts centred (±205, 25); eyes (±42, -120) r 17, mouth (0, -88) 62 wide; cap y -265 to -150, tilted -12°. Bud: base (62, -222), leaning 35° to the right, 60 long at scale 1. In portrait 64 units stay free between basket and cap, so the bud at 1.2 (tip y 683) shows completely.
- **Hook points** (where a piece's centre hangs): H1 (-178, -112), H2 (178, -112), H3 (-178, 135), H4 (178, 135). With the widest piece Pim takes x 657 to 1193 in landscape and 132 to 668 in portrait, and stays clear of Bubble.
- **Shape pieces** (same size on the hook as in the hole, never rotated): circle 150, square 130, triangle 164×142, others as in section 4, all × `S`. `kit.drag` with `hit: 80`.
- **Parked patches** on Bubble, scale .5 (pictures .42): (-150,-205), (150,-205), (-218,-112), (218,-112), (-252,-12), (252,-12); heart (0,-262).
- **Coat pieces on Bubble's tummy** (scale 1, places × `S`): sleeves at (±102, 0), fronts at (±85, 152), sides shuffled within each pair, `hit: 70`.
- **Final flower:** petals reach r 70 around Pim local (130, -255), on a short stem from the bud's base. In the hug pose that is Bubble local (260, -30), beyond his right cheek: his whole face stays visible, Pim's too.
- **Lanterns:** stage-level sprites in layer `front`, scale .75 (pictures .5), tap `hit: 75`, at least 170 apart, all inside the safe box and clear of Pim, the flower and Bubble's face. Threads (snow, 4 wide) run from each to Bubble's centre in layer `back`, so he hides their ends.
- **Stuck things** (about 58 wide): (-60, 85), (60, 90) at the start, then mitt tips (222, 0), (-222, 0) and the left of the cap (-60, -205). When the coat starts, the first two hop onto the pot at (±60, 175). Always drawn above the coat, like badges.

## 8. Art list

- **Sky:** four full-bleed two-stop gradients stacked in `stage.background`, cross-faded by opacity: sun.light → tangerine.light; tangerine.light → berry.light; berry.light → grape.base; grape.shade → ink.base with 14 stars. Low paler cloud banks behind. **No moon.**
- **Bubble:** lagoon base, shade crescent lower right, light patch upper left, two faint gores. One group `.body` (what gets squeezed) holds `.env` (path), `.wrinkles` (opacity 1-f), `.face` (swap innerHTML), `.basket` (cocoa weave, sand rim, lid). Coral cheeks.
  Envelope: smooth closed curve through (0,-300) (212,-212) (300,0) (215,195) (60,320) (-60,320) (-215,195) (-300,0) (-212,-212). **One function makes him sag:** `sag(x,y,f)`: for y < 0, `y *= .6 + .4f`; always `x *= 1.04 - .04f`. Apply it to the envelope, the face and the parked patches. Holes sit in the lower half, so they stay put.
  Faces: flat, hopeful (1/3), glad (2/3), full, worried (wavy mouth, eyes to Pim, sweat drop), startled, laughing, eyes squeezed shut, one eye open.
- **Hole:** the shape filled with `mix(lagoon.shade, ink.base, .55)`, inner shadow on the upper left, dashed snow stitches 6 wide just outside the rim, curls in snow at 80 %.
- **Pieces:** shape with one of 8 chunky fabrics (`<pattern>` ids `prickly-hug-…`): sun stripes, coral dots, berry hearts, grape stars, tangerine zigzag, lime waves, sand and cocoa checks, snow and coral stripes. Rounded corners 10, darker lower-right edge, snow stitches, small shadow while held.
- **Pim:** leaf body with 3 lighter ribs, tangerine pot with rim, plain cocoa cap. About 26 short sand.light prickles in 5 groups (`.sp-head .sp-armL .sp-armR .sp-frontL .sp-frontR`; the head ones only at x ±(80 to 126), y -150 to -40, where the flaps will reach). Arms are groups pivoting at (±85, 30), ±10°. Faces: beaming, gasping (huge eyes), blissful, serious (blink), "Oh", waiting (hopeful, brows up).
- **Hooks** (`.hookL`, `.hookR`, behind the arms, cocoa.light so they stand out against every sky, 24 thick at the root, tapering): long curved thorns that stay visible when empty. Upper: `M-150-4C-150-60-196-70-184-154C-168-96-128-70-126-4Z`. Lower: `M-126 62C-126 130-150 176-176 176C-204 176-196 130-184 93C-186 140-178 156-172 154C-156 150-150 110-150 62Z`. Mirror for the right arm.
  **A hanging piece looks skewered:** the thorn runs up behind it and its last 42 units come out through a small dark slit at the piece's centre. That tip (22 wide, `.tip`) belongs to the piece's art and shows only while it hangs: hidden in `onGrab`, back when it is home.
- **Ear flaps** (sand.light fleece, shade at the lower edge): rolled 56×36 at (±92, -158); unrolled a fat sausage x ±(62 to 134), y -165 to -25, corner 32, over head prickles and collar.
- **Coat pieces** (Pim local coordinates; these paths interlock exactly). Quilted: base fabric, lighter puffs, stitch lines. Pieces are drawn centred on their own box, whose centre is their slot:
  - sleeve L, slot (-157, 30): `M-98-32H-203A55 55 0 0 0-258 23V37A55 55 0 0 0-203 92H-98V46A24 24 0 1 0-98 14Z`
  - sleeve R, slot (160, 30): `M98-32H203A55 55 0 0 1 258 23V37A55 55 0 0 1 203 92H98V50H62V10H98Z`
  - front L, slot (-32, 48): `M-98-32H0V20L34 48L0 76V128H-70A28 28 0 0 1-98 100V46A24 24 0 1 0-98 14Z`
  - front R, slot (49, 48): `M0-32H98V10H62V50H98V100A28 28 0 0 1 70 128H0V76L34 48L0 20Z`
- **Small things:** sock, toast, cloud tuft, star, paper plane, feather, pompom button, 4 flowers (petals scale from 0 one after another), rope, sweat drop, `art.heart`.

## 9. Voice and sound

All lines in one `LINES` object. Never speak over the flight or the 1.2 s silence. The last name of a round is the text of `kit.cheer`; the line after a cheer is always queued.
- start: "Pop! Put the round piece back on Bubble!" · round 2: "Three holes! Which piece fits where?" · round 3: "Big holes! Two pieces make one picture." · round 4: "One more! A heart."
- shapes, as they go in: "Circle!" "Square!" "Triangle!" · pictures: "Square, triangle. A house!" "Circle, stick. A lollipop!" "Half circle, square. A mushroom!" "Circle, triangle. A fish!" "Half circle, triangle. An ice cream!" "Stick, square. A flag!"
- first half in (once per play): "That's half. What fills the rest?"
- misses, by hole: "This hole is round, like a ball." "This hole has four corners." "This hole has three points." "Look, the air still gets out!" · coat: "Boing! Try it on the prickles that wiggle."
- hugs: 1 "Pim is so happy!" · 2 "Uh-oh. Don't hug him!" · 3 "Shout it: don't hug him!" · poked (once per play): "Phew. You stopped him!"
- round 4: "You stopped him!" (nobody poked: "Wait, Pim!") · "Let's build Pim a soft coat!" · "So puffy!" / "Snug!" / "One more piece!" · "Not one prickle left!" · "Now take Pim to Bubble."
- after the flower opens, never before: "It worked. A proper hug." · coda: "Tap your patches. They glow!"

**Synths** (`kit.synth`, one-shot grains only, so nothing rings on when the child leaves; peak ≤ .35):
- `raspberry(hz, flutter, ms, vol)`: sawtooth at hz → lowpass 900 Hz → gain chopped by a square LFO at `flutter` Hz, plus noise through a 1200 Hz bandpass at 20 %. Held piece: a 140 ms grain every 120 ms, vol × `loose`. Flight: the same grains, hz following 110 + 90·sin, ending in three short "pip"s.
- `hiss(shape)`: bandpass noise, 500 ms grain every 400 ms per open hole, circle 500 Hz, square 900, triangle 1500, pictures 700 (half volume when half filled), vol .06.
- `thup`: sine 180 → 70 Hz, 120 ms, plus an 8 ms click. `floomp`: `thud` at pitch .7, vol .5, with `rustle`. `eeek`: triangle 900 → 1500 → 1150 Hz over 400 ms, vibrato 30 Hz, vol .15. Static: 5 `click`s, pitch 2, vol .3, 25 ms apart. Comb in 4b: 8 `pluck` notes C4 to C5, 70 ms apart.

## 10. nextMove and build notes

| state | returns |
|---|---|
| `patch` (rounds 1, 2, 3, 4a) | `{ drag: [piece, itsHole] }` for the first unplaced piece; in round 3 finish a half-filled picture first |
| pause after rounds 2 and 3, whenever he is creeping and has had fewer than 3 pokes | `{ tap: pim }` |
| 4b, from the THUP of the heart until the poke (or "Wait, Pim!") | `{ tap: pim }` |
| flight, all of it | `{ tap: { x: stage.w/2, y: stage.h/2 } }` |
| `coat` | `{ drag: [coatPiece, slot point in stage units] }` |
| `send` | `{ drag: [pim, bubble] }` |
| `coda` | `{ tap: firstUnlitLantern }`, `null` when all are lit |
| everything else | `null`: intro 1.4 s · cheer, first pause and hug 3.6 s · from the third poke to the PFFFT 3.2 s · landing .8 s · 4b after the poke 2.3 s · flaps and cheer 1.7 s · silence, eeek, POP, lanterns 3.4 s |

- Never use `kit.freeze`; gate by a `state` variable, so touches always answer. Don't use `kit.pointer` for sky touches: a resting palm would block dragging. Use a full-bleed transparent rect sprite at the bottom of layer `back` with `kit.tap`.
- Holes and placed patches are child sprites with `parent: bubble.find('.body')` (the kit takes an element too), so they ride, squash and get squeezed with him. **Never call `bubble.art()`**: it deletes them. For the coda, replace each patch by a stage-level sprite at its `center()`.
- Hanging pieces are separate main-layer sprites (children can't be dragged). During hug and flight they are plain child art on Pim; on landing they become draggable sprites in the same spots.
- `kit.tap(pim, …, { hit: 130 })`, so a poke lands even while he hops. Tap handlers return nothing (no promise), so ten quick pokes give ten giggles.
- A miss: `onDrop` returns a promise that resolves `false` after 650 ms; the kit then glides the piece home and copes with the child grabbing it again meanwhile. A fit returns `true` at once.
- Coat targets: own slot r 130; another slot (r 70) only if it is more than 130 from the own slot.
- Flight paths are fractions of `stage.w/h`, evaluated per frame, ending at Bubble's current home, so turning the screen in mid-air works. `onLayout` moves everything that isn't flying or `dragging`, applies `S`, and updates each `ctl.home`.

## 11. Menu icon

Peach sunset square. Pim fills the lower two thirds, arms spread edge to edge, crooked cap, beaming, a striped triangle skewered on one hook. Behind him the top of lagoon-blue Bubble, eyes sliding down to Pim, wavy worried smile, one round patch on his forehead. Reads as "that cactus is about to hug that balloon". Ids start with `prickly-hug-`.

## 12. Session length

Round 1 with hug and flight 17 s, round 2 34 s, round 3 44 s, round 4 with finale 65 s: **about 2 min 40 s** for a typical child, up to 4 min for one who plays the raspberry and holds Pim back, about 105 s for the robot. 14 drags in total, never more than 4 s without something to do.
