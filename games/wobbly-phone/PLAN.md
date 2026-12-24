# Wobbly Phone: plan

`game.json`: `{ "id": "wobbly-phone", "title": "Wobbly Phone", "land": "sea", "lane": "trace", "say": "Wobbly Phone!", "skill": "Drawing waves, zigzags and loops" }`

## 1. Pitch and skill

Trudy the octopus has forgotten to tell her friends something, so the child carries a ringing shell phone across the sea floor to each of them, and the curly cord lies down exactly where the finger went. Then Trudy's "HELLO!" races along that line and comes out changed by it: waves make the friend ripple like jelly, zigzags fold them up like a lightning bolt, loops spin them silly, and a straight line squashes them flat as a pancake. **The shape you draw is the joke you get**, and in the end all the cords become one long skipping rope that the child turns with big circles, for an octopus in eight wellies.

**Skill:** pre-writing strokes. Follow a stroke (rounds 1-3), draw it from a sign (round 4), big circles (finale). **One verb: drag the phone.** In the finale the same phone turns the rope. Tapping things is a bonus; only the very last ring waits for a touch, and grabbing the phone as always is one.

## 2. The cast

**Trudy, a purple octopus (hero).** She runs the sea's telephone exchange with a shell phone in nearly every arm, talks nonstop, and can never remember why she rang.
- *Silhouette:* big dome head, eight arms fanned out with a shell at each tip, and **the odd detail: one single yellow welly** on her left leg. The other seven stand waiting on a little rack beside her, in plain view for the whole game.
- *She gets more tangled.* After each round the used cord whips home and winds itself round her as one more coil in that round's colour. By round 4 only her face and arm tips stick out. The finale unwinds it all.
- *She forgets.* After rounds 1, 2 and 3 a thought bubble shows a silly guess (a banana?); it falls out, bonks her and stays on the sand. In the finale the bubble at last shows a skipping rope, and one of those things is needed after all.
- *Her arms do the shape too.* When a friend's laugh comes back down the cord, all eight arms go wavy, zigzag, curly or stiff as planks. Otherwise arms always ripple a little; head `breathe(.03)`; while talking the mouth flaps at 8 Hz; eyes follow the phone.

**Ding, the tiny hermit crab who lives in the travelling phone.** He is why it rings: two eyes on stalks and one claw shaking a bell stick out of the shell. He is the thing in the child's hand, so he feels every stroke first. Poses: `ring` (claw swings, shell shakes ±8 degrees, white arcs), `held` (eyes wide), `whee` (happy eyes), `hic` (jumps 14, eyes shut), `dizzy` (spiral eyes, 700 ms), `wait` (eyes look from child to friend).

**The friends.** Each has one way of swimming, and it is their stroke.
| | silhouette | personality | swims | after the joke |
|---|---|---|---|---|
| **Jelly**, jellyfish | dome with five long tentacles | giggles at everything | slow waves | laughs till a tentacle ties itself in a bow |
| **Snip**, crayfish | two huge claws, one bigger | dead serious, tries not to laugh | quick darts with a stop at each corner | holds it, holds it, then one snort blows a big bubble |
| **Twirl**, seahorse | curled tail, long snout, fan on her back | very elegant | loops | curtsies, in the wrong direction |

## 3. The toy: a phone cord that feels your hand

It must be fun on empty sand with no goal. **Build this first.**
- **Pick up and pull.** Finger down within 130 units: `grab`, the ring stops, Ding pops up wide-eyed. A fat curly cord uncurls behind the phone. Every 36 units a coil pops in (1.4x wide, back in 160 ms) with a soft `pluck` (vol .15). A humming voice (`steady` triangle, vol .10 while moving, 0 when still) follows the finger: `pitch = 330 * 2^((400 - v) / 330)`. Up is high, down is low, so a wave goes "wooOOooOO".
- **Three things the hand can do**, each noticed live and marked by Ding and a sound. Tipi has a word for the last two, one per 900 ms at most:
  - *round turn:* Ding leans into it (up to 25 degrees) with `whee`;
  - *corner:* Ding goes "hic!" and a tiny bubble pops out of the shell. While a zigzag is wished for (round 2, or Snip has asked) every turn counts as a corner, and Tipi adds "Zig!" at the first and "Zag!" at the next;
  - *closed loop ("Loop!"):* the phone spins 360 degrees the same way, the hum swoops up an octave and back in 350 ms, Ding is `dizzy`, the loop flashes light once.
- **Guide bubbles** (r 22, 60 units apart) pop when the phone passes within 78: `bubble`, pitch rising from .8 to 1.6 along the trail. Bubble wrap under the finger.
- **Let go** anywhere: the phone waits there, swinging. After 2.5 s it rings again and the friend stretches out its arms. Nothing is lost.
- **A finished cord is a harp.** Tap it anywhere: `pluck` note (C4 to A5 pentatonic by position), the cord wobbles, two sparks run both ways. What a pluck does during a call is in section 4.

**What everything else does when touched** (within 100 ms, `kit.tap`):
- *Trudy* chatters ("blah-blah": 6 random `hum`s, pitch 1.2-1.8, 70 ms apart), arms wave. *Rack:* the seven wellies hop one after the other, `squeak`. *Friend or spectator:* its own move and `giggle` (pitch 1.2 Jelly, .8 Snip, 1 Twirl). *Fallen guess:* the one nearest the finger hops with its own sound (section 9); the clue among them whispers (finale). *Seaweed:* sways, `rustle`. *Card in round 4:* shows its stroke (section 4).
- *Bare sand or water* (one tap area over all of `stage.view`, at the very back): a puff and a ring at the finger, and Ding hops 40 units towards it, rings ("over here!") and springs back within 300 ms. This moves only the picture of the phone, never the tip or the line. The second time within 8 s also `kit.showHint()` (it exists in `src/kit/index.js`, although KIT.md leaves it out).
- *Guide bubbles*, the first thing a wild four-year-old jabs at: one transparent 130-wide stroke along the trail is a single `kit.tap`, under the phone handle. The nearest bubble pops with `bubble` and grows back within 300 ms (those the phone has popped stay popped), and Ding answers "over here!" as on sand. The function returns no promise, so ten jabs give ten pops. At the handover the stroke makes room for the finished cord.
- **Everything without a handler** (visible phone, Hello, thought bubble, each guide bubble, live cord, round 4 cards and friends under their shared touch area, coral posts, rope) gets `pointer-events: none`: no touch may ever end on dead artwork.

### How it works

**Play space.** All logic lives in one 1200x800 space `(u, v)`. Landscape `x = u, y = v`; portrait `x = v, y = 1200 - u` (Trudy at the bottom, friend at the top, so the hand never hides the goal). Distances stay the same, so the child's line survives a screen turn. Characters are only placed, never rotated. `onLayout` redraws everything from logic. Fixed points: phone start `S (340,400)`, friend `F (1085,400)`, handover `G (1035,400)`.

**Input.** One invisible sprite, `ctl = kit.drag(handle, { lift: 1, hit: 130, keep: true, targets: () => [{ x: 600, y: 600, r: 5000 }], onDrop: () => true, onGrab, onMove })`; the visible phone is a separate sprite we place ourselves. The one huge target makes every lift a soft `drop` instead of the kit's `boing`, and stops the glide home. `onMove(p)` pushes finger points into a queue. Every frame the *tip* eats the queue in steps of up to 12 units, at 1800 units/s or fast enough to be at most 120 ms behind. The tip starts at its old place and the gap to the finger fades out over the first 120 units. When not dragging, `handle.set(tip)` and `ctl.home = tip` each frame. Clamp the tip to u 60-1150, v 60-740. Never use `kit.pointer`: a resting palm would block the finger.
- **A finger left on the glass.** The kit's drag goes on until the finger lifts, whatever we switch off. So one function `phoneTo(point)` moves the phone at every handover, cord home, encore and round 4 return, and in the finale to its ring and into the bow: it empties the queue, sets the tip and sets `ignoreUntilGrab = true`. While that is true `onMove` does nothing; `onGrab` clears it. A child who watches with a finger on the friend can never drag out a line nobody asked for.
- **When the phone is not hers to move:** from the handover until it lands at S again, and all through the finale, which has a handle of its own (section 4). Then `ctl.enabled = false` **and** `handle.el.style.pointerEvents = 'none'`, and both come back together on landing. The first stops a masher from snatching the phone off the friend's ear while the Hello runs along the finished line; the second lets the touch through to the friend and the cord, which lie right under the handle.

**The line** is the tip's points, 12 units apart, each with `at` = units drawn so far. Over 800 points, drop every second one of the older half. Nothing blocks the phone; scribbling and crossing are always fine. **Loops are cut out before anything else is judged.** The dips round a loop look just like waves, so a second line, `clean`, is kept free of loops:
```
clean: every new point goes in here too. If the newest segment crosses an older one (up to 1920 units back), take out all between and join the ends at the crossing
loop:  a part taken out that is at least 60x60 (smaller ones are only kinks): store {at: its middle, dir: sign of its area, size: mean of width and height}
turn:  a point of `clean` where the height (v minus the chord's v at the same u; while drawing, simply v) changes direction, with over 45 units on both sides (hysteresis)
```
*Live* events drive Ding, the words and the sounds, and the search for turns starts afresh at each crossing point. *What counts* is found once, at the handover, by going over the whole of `clean` again, and stored with the line; the cheer, the bend, the cards, the round 2 rule and the last joke all use this one result. Heights are taken from the chord, the straight line from start to end, because on the slanted way up to the top friend in round 4 one swing of a short zigzag would vanish, and she would hear "One big bump!".
- **Loopy:** it has a loop. With two or more turns beside it, it is also wavy or crinkly, except in round 3: there the loop is what she was shown, and bumps beside it are only her hand. One lone turn is the way in or out and is dropped.
- **A wave or a zigzag:** two or more turns. Round or sharp, see below.
- **One bump:** exactly one turn, or none but a point over **35 units from the chord**. This is the plain arc of a fast swipe, or a single tent. However crisp its tip, it is neither wave nor zigzag and is never cheered as one, except when a friend who has asked by name takes it as a try (round 4).
- **Flat:** none of these. Slanted lines too, up to the top friend or down to the bottom one.

**Round or sharp?** Asked only from two turns up. Soft corners and bumpy waves look the same: a crisp V has a `blunt` of about .30, a zigzag with its corners cut .40 to .55, a clean wave .50 to .55, and a slow hand (15-25 units off, 1-2 mm on a phone) spreads all of them. No limit can tell those apart, but we nearly always know what she was after. So **what she was drawing for decides, and the shape only where nobody does**:
| who decides | two or more turns are |
|---|---|
| **the wave guide**, round 1, if she followed it: every turn lies within 110 of a crest of the guide, each at one of its own, at most one crest left over | always a wave |
| **Snip**, all of round 2, and in round 4 | always a zigzag: he is all segments, he cannot do round, and the bumps are still hers |
| **Jelly**, in round 4 | a wave, unless every single turn has `blunt` under .42 |
| **nobody**: any other line in rounds 1 and 3, and Twirl's in round 4 | a zigzag if the median `blunt` is under .46, else a wave |

In round 4 Snip or Jelly decides if Tipi has said that one's name, and not the other's, since the last call. **Otherwise the friend holding the phone decides:** a child who has read a sign brings her line to that sign. ("Followed" is not a matter of popped bubbles: they pop from so far away that most free zigzags get half of them too.)
- **`blunt` of a turn** `= w(.15 h) / w(.5 h)`. `h` is the height of the shorter of its two legs (the parts of `clean` up to the neighbouring turns; start and end count as turns). `w(d)` is the width in u of the bump at depth d from its extreme point, where the line first gets that far away on each side. `w(.5 h) < 16` counts as 0.
- **Corners:** in a zigzag every turn is one and makes the friend hop in the bend; a wave has none. Ding's *live hiccup* knows only the leg just finished, so it takes that side alone, `|u at .15h - u of extreme| / |u at .5h - u of extreme|`, and needs under .36.

**Profile** `p(s)`, s = 0-1 along the drawn line, loops included: `distance from the chord (with sign) / max(largest distance, 60)`, times `min(1, 8s, 8(1-s))`. The floor of 60 keeps a trembling finger from being blown up into a full ripple. **For a zigzag, keep only the values of `p` at its start, its turns and its end, and join them with straight pieces:** same heights, same places, so the friend folds like a lightning bolt even if the drawn corners were soft. One bump keeps its profile as drawn; if Snip has taken it (round 4), it becomes two straight pieces that meet at the point furthest from the chord, and that tip is a corner. Only the bend and its voice use these pieces; the cord itself stays exactly as drawn.

**The bend (the most important picture in the game; prototyped, it looks great).** The friend's body is cut into 16 horizontal strips that slide sideways by the child's own line. Neighbouring strips share their edge, so waves come out smooth and zigzags sharp:
```
defs: <clipPath id="wobbly-phone-s{i}"><rect x="-260" width="520" y="{top + i*h - .6}" height="{h + 1.2}"/></clipPath>
each strip: <g clip-path="url(#wobbly-phone-s{i})" transform="matrix(1 0 k 1 e 0)"><use href="#wobbly-phone-jelly-wow"/></g>
o(j) = A * (1 - .6*j/16) * p(head - w*j/16)      k = (o(i+1) - o(i)) / h      e = o(i) - k * (top + i*h)
```
`head` runs from 0 to `1 + w` in 1.6 s, so each bump the child drew visibly travels from head to feet. `A = 58, w = .45`; for a zigzag `A = 62, w = .8` (a crinkled lightning bolt). Swap the live art for the strips only while bending. Use eyes without the blink class in the strips.
- When `head` reaches a **corner**: the friend jumps 34 units, "hic!", a small bubble pops out. At a **loop**: `head` pauses and the whole friend spins 360 degrees the way the child drew it and **as big as it was drawn**: `2.2 x size` ms (260-700), swinging out by a quarter of `size`, at most five spins and 2 s in all; then spiral eyes.
- **One bump:** a single big wobble rolls from head to feet, like a swallowed melon on its way down. **Flat:** the friend drops to `scale(1.7, .14)` at the feet, `thud`; 600 ms of nothing but two blinking eyes on a pancake; then peels up, overshoots tall (1.25), `boing`.

## 4. Beat by beat

**The call**, the same in every round, from the moment the tip is within 110 of G. It is something the child plays, not watches. Only for a child who is lost does that radius grow: after 12 s of moving the phone without popping a guide bubble, by 8 per second up to 220. Every bubble she pops sets radius and clock back, so a slow, careful hand always closes its last loop (simulated down to 20 units/s, a minute and a half for one guide).
| first call | later calls | what happens | what a touch does |
|---|---|---|---|
| 0 | 0 | The friend grabs the phone and holds it to the ear (200 ms, `back`), `ding`. **The cord plucks itself once in the middle**: `pluck`, a ring there, a shimmer runs along it both ways. That spot is where the finger goes next | tap the cord: pluck |
| 250 | 200 | Trudy breathes in, 1.15x tall, all arms up | tap Trudy: she fires at once |
| 500 | 300 | "HEL-LO!" Her mouth is huge, she squashes, the Hello pops into the cord | |
| + R | + R | It races along the child's exact line, `R = clamp(length / 1200 s, .8, 1.8)`, a bright glow behind it, humming the line's pitch. It turns with the line, so loops put it upside down. After a round turn its outline is wavy, after a corner spiky, after a loop it has spiral eyes; one bump gives it a lump on its head, a flat line makes it a thin disc | **tap the cord: the Hello squeals (`squeak` pitch 1.5) and leaps 150 units ahead** |
| + 350 | + 200 | It vanishes into the phone. The friend's cheeks blow up, eyes huge. Silence. | |
| + 1600 | + 1600 | **The bend** (each loop adds its spin) | pluck: the bend is 1.5x bigger for 400 ms, the friend squeals. Tickle on! |
| + 1200 | + 1200 | The friend collapses laughing, `kit.cheer(line)`. The laugh (three small balls) runs back in 500 ms and Trudy's arms do the shape | pluck, or tap the friend: more giggles |

**Between rounds: one thing at a time**, each with one short line, so nothing talks over anything:
1. *400 ms.* The cord whips home with the phone on its end and winds round Trudy with a thump; the friend hops to the bench. The phone lands at S **and can be grabbed from here on**, but does not ring yet.
2. *1200 ms.* The thump shakes a thought loose: she knocks on her head, a bubble, "A banana?" (350 ms in, so the cheer has ended), she shakes her whole head, bonk. After rounds 1 and 2, in random order: one of banana, teapot, cheese, and **this play's clue** (finale). After round 3 always something long, spaghetti or a stripy scarf: she is getting warmer.
3. *1600 ms.* The next friend peeps out from behind Trudy, waves goodbye and swims the guide line to F in its own way, leaving the bubbles behind: that is the lesson. 200 ms in, the instruction is spoken and Ding starts to ring.

If the child grabs the phone during 1 or 2, the guess drops at once and the friend sets off right away at double speed. If the phone still arrives first, the friend dashes home in 200 ms. At F the friend turns and waves with both arms every 1.5 s. The three unpopped bubbles ahead of the phone always swell in turn (300 ms each), which shows the direction.

- **Opening, 0 s.** Jelly is already swimming off. The phone rings and shakes in front of Trudy and can be dragged from the first frame, with a soft ring pulsing round it until touched. Trudy points at Jelly with two arms. Voice at .3 s: "Ring ring! Take the phone to Jelly!" Untouched after 3.5 s: `kit.showHint()`.
- **Rounds 1-3 have three guides each, and each guide is a different joke:** a ripple that starts tiny and ends huge, or one enormous spin and then a tiny one. The first play uses A; after that each round picks one of the two it did not use last time (`kit.save`), mirrored (`v` becomes `800 - v`) or not. C of rounds 1 and 2 is B from back to front (`u` becomes `1375 - u`), so it starts huge and ends tiny.
- **Round 1: waves, about 25 s. Cannot go wrong.** Any line at all counts, even one bump or a flat one: the pancake is just as funny. **New:** everything. Guides, `u = 340 + 695k`: A `v = 400 - 110*sin(3*pi*k)`; B, growing, `v = 400 - (60 + 120k)*sin(4*pi*k)`.
- **Round 2: zigzag, about 30 s.** Snip darts from corner to corner, stops for 90 ms with a claw `click`. **New:** corners, hiccups, bodies that crinkle. Counts with two turns of any kind, or one loop; soft corners are corners here (section 3), and one bump is half a zigzag (section 5). Guides: A `(340,400) (440,260) (570,540) (700,260) (830,540) (940,300) (1035,400)`; B, growing, `(340,400) (420,310) (510,500) (630,230) (770,580) (920,220) (1035,400)`.
- **Round 3: loops, about 35 s.** **New:** going round, crossing your own cord. Counts with one loop. Guides: in by `(340,400) (400,470)`, loops `u = c + 80f/2pi + r*sin f`, `v = 480 - r*(1 - cos f)` with f from 0 to 2pi, out by `(940,460) (1035,400)`. A: c 440, 680, r 105. B, a giant and a tiny one: c 480, 760, r 150, 70. C, three small ones: c 410, 580, 750, r 75.

**Round 4: your own line, about 45 s.** The three friends hop from the bench to the far side, each in a lane of its own (one above the other in landscape, side by side in portrait), doing its own move over and over, with a **big card** on a stick beyond it: a wave, a zigzag, a loop. Twirl is always in the middle, Jelly and Snip on either side, so nobody lands at one of those two just by going straight on. No guide bubbles, just clean sand. "Now draw your OWN wobbly line!" **New:** reading a sign and planning a stroke.
- **The sign can be asked.** Card and friend together are one large `kit.tap` slot. A tap draws the stroke across the card in 700 ms while the friend moves along with it, a hum follows its height, and Tipi says "Jelly wants a wave!" As often as the child likes, also while she is drawing. During a call the slot giggles instead.
- **Whose turn is it?** Once the tip is past u 700, the friend whose lane it is in (borders v 270 and 530) leans 30 units out towards it with open arms, and straightens up when it leaves (150 ms each). A big zigzag makes them lean out in turn: me! me! **Whoever has open arms when the tip passes u 940 takes the phone** and holds it to the ear (200 ms). So she always sees who will get it, without a word. The line ends there. Two short cords pop out of its shell to the other two, `pop pop`, bulging towards the sand and clear of the cards, so all three can listen. The call plays as always; at the end the Hello splits into three small ones and the bend runs on **all three**, the one with the phone first, 120 ms apart, 10 strips each. Three pancakes is a very good result too.
- **The cards answer to what was drawn, and a friend who asks by name takes any fair try.** One loop pleases *loop*; two or more turns please *zigzag* or *wave*, as section 3 reads them. A pleased card jumps, its friend cheers, and its stroke changes into **the child's own line**. It stays that way, and a tap now replays her line.
  - *Asked by name* means that Tipi has said "Jelly wants..." or "Snip wants..." since the last call, unasked or because the child tapped the waiting card. **Then one bump pleases the one who asked** (the one named last, if both were), and cheer and bend follow the card: a single hump for Snip is "Zigzag! All crinkled!", for Jelly "She's all wavy!" Not asked by name, one bump gets its wobble and "One big bump!" and pleases no card, whoever holds the phone. So no friend ever asks for what has just been cheered.
- If a card is still waiting, one friend (first of wave, zigzag, loop) does its move big while its card draws the stroke. The phone goes back to S (500 ms), the cord winds home, and as it lands: "Twirl wants a loop!" The child draws another. At most three calls: the third has guide bubbles for that one stroke, leading into that friend's lane, and whatever is drawn pleases everyone left.

**Finale: skipping, about 45 s (fifth dot).** *Opening, 500 ms:* the far edge of the sand slides down, so we now look from the side; the cards fold away; Trudy hops to the middle, and the three friends hop to their waiting places in the front row (section 7), where they bob in time with the rope until their turn. Rack and fallen things stay where they are. Ding hangs on the end of her tangle at a ring of guide bubbles, low on the screen and away from the skippers, and swims round it once to show how; a touch ends the show. Palms outside the ring are harmless, and everything else keeps its `kit.tap`.
- **The whole ring is the handle,** so a finger can come back anywhere on it. A new invisible sprite sits in the *middle* of the ring: `kit.drag`, hit 230, with `lift`, `keep` and the one huge target as for the phone; every frame while nobody drags it, it and its `home` are set back to the middle. It is on from the moment the ring is there until the end of step 5, then switched off both ways, like the phone's. The same sprite has a `kit.tap` (no promise), because only that is told *where* the finger landed: it pops the nearest bubble and, unless a drag is already going on, springs the visible Ding to the finger within 100 ms. He follows the finger up to 170 from the middle. **On lifting he stays where he was left** and rings there after 2.5 s, as in rounds 1-4. Bubbles pop as he passes and grow back once he is gone.
- **Turning.** Slow, careful circles count as much as wild ones. Take one finger point for every 6 units it moves. Centre = average of the points from the last 500 ms or the last 120 units of travel, whichever is longer; `turn += min(|change of the direction from centre to finger since the last point|, cap)`, nothing while the finger is within 14 of the centre. `cap = 2*pi * (ms since the last point) / 650`, so at most one turn per 650 ms; in step 5 `/ 900`, so each number is heard to its end. Points that arrive in the same frame are added up and share one cap, or half of a fast circle would be lost. **A lift breaks nothing:** the points are kept, their clock stands still while the finger is up, and the first point of the new touch only sets the direction. On lifting, the rope (in step 1 Trudy) coasts on to the end of the turn in 600 ms at most, 900 in step 5, and stops up high; this counts too, and a new touch takes over wherever it is. (Simulated: two circles give at least 1.7 turns for r 40 to 150 at 1 to 25 s each, wherever they are drawn; a resting, trembling finger gives 0; ovals and scribbling work too.) Steps 2, 4 and 6 ignore the turning; after 2 and 4 a finger that is still circling simply carries on.
1. **Unwind.** Trudy is wound up like a bobbin in all four colours, only her eyes out. "All tangled! Take Ding round and round!" She spins with him, and every half turn one colour flies off. After 2 turns: `pop`, free, spiral eyes. The four cords have joined into **one long rope** between two coral posts, still in the child's four colours and slightly wavy, zigzaggy and loopy (add `18 * p(s)` of each round's line), and its loose end runs on past the right post to Ding.
2. **She remembers.** Bubble: a skipping rope, bigger than any guess before. "I know! Skipping!" All arms up (1.7 s, and nothing else speaks: this is the answer to the whole game).
3. **Turn the rope.** Rope: `y = axis + H * -cos(turn) * min(1, 1.8*sin(pi*s))^.8`, in front of everyone in the first half of a turn (coming down), behind them in the second; 25% thicker in front; `whoosh` as it passes the floor. Jumpers' height is tied to the turn (`J * max(0, -cos(turn))^.7`, friends J 90), so **nobody can ever trip**; if the child turns slowly they hang in the water paddling their feet. "Turn the rope! Big circles!" On turns 1, 2 and 3 a friend hops in, in shuffled order, each with a rising note and its own funny jump (Jelly ripples, Snip folds, Twirl spins): left, right, and the third onto Trudy's head (never the same one as last play). Trudy in her single welly only bobs at the knees (J 25, one lonely `squeak`), and the rope just slips under her.
4. **The wellies.** The rope stays up. All look at Trudy; Trudy looks at her one welly. The rack rattles and seven wellies hop across and onto her legs, 150 ms apart, `pop` and one note each: with the first stamp of the old one, C D E F G A B C. She stamps all eight.
5. **Three skips.** "Eight wellies! Turn!" (1.7 s). Turns begun before that has ended are free ones: she still only bobs, but now eight wellies `squeak`. The next three are counted as she takes off: "One!" "Two!" "THREE!" Her J is 70, 130, then right out of the picture; each landing is eight `thud`s 35 ms apart, the sand bounces, everything on it jumps, the friends fly higher than she does.
6. **Somebody else comes down, and the last call is the child's.**
   - *Part A, 4.4 s.* 600 ms of empty sea, then far above: *bonk!* **The visitor falls first** and lands in the middle (800 ms). "Who's THAT?" It looks round and sees its thing among Trudy's wrong guesses (700 ms), and the thing hops over to it (700 ms, with the joke in the table). So that is what she kept thinking of! Then the friends, 250 ms apart, `thud`s from higher to lower, each shaking the visitor's noise out of it; Trudy last: FLUMP, sand everywhere (400 ms). When it settles, the rope has tied all five up in one enormous bow, with the rest of her guesses on their heads (450 ms).
   - *Part B, the child's touch.* In the middle of the bow Ding **rings and waits**, bouncing, a soft ring pulsing round him. "Ring ring! Answer it!" A tap on him, on the bow or on anyone tied in it answers. Untouched: `kit.showHint()` after 3 s, and after 8 s he is answered anyway.
   - *The last joke, 3.9 s.* The visitor picks up (400 ms, the fifth dot fills) and its noise runs along the rope, through all the child's own cords. Jelly, Snip and Twirl bend one after another, starting 500 ms apart, each for a full 900 ms, **each with the line the child drew in its round** (of loops only the biggest spins, a flat line is a quick pancake), laughing in the visitor's noise. Then Trudy's arms do all three, 400 ms each. 400 ms of everybody laughing, then `kit.win()`.

| visitor | its clue on the sand | lands, gets its thing | noise |
|---|---|---|---|
| **a snowman with no nose** | carrot | as three bouncing balls that stack up again; sticks the carrot on, beams | "Brrr!": everyone's teeth chatter, `shaker` |
| **a sleeping gull** | pillow | on its back, asleep; pulls the pillow under its head and sleeps through everything | `snore` |
| **a rubber duck** | soap | upright; the soap slides under it and it shoots across the sand and back | `squeak` |
| **Tipi in a rowing boat**, going round in circles with one oar | wooden spoon | takes the spoon as second oar and at last rows straight | `toot` |
| **a very surprised whale** | umbrella | the whole picture bounces; it spouts, and the umbrella opens on top of the spout | a deep "HEL-LO!" |

**The clue is a secret to find.** It lies there from round 1 or 2. Tapped, it makes its visitor's noise, very softly (vol .3), and Trudy's eyes flick upwards; the other guesses only have their everyday sounds. **Who comes** (`kit.save` the list of visitors as each lands; this play's number is its length + 1): plays 1, 2, 4, 6 and 8 bring someone new; play 3 and all others someone the child has met, never last play's. So on the third play the pillow from the first one lies on the sand again, it snores, and the child *knows* who is up there.

## 5. When a try doesn't fit

There is no wrong line. Every line gets its call and its joke; only the round may ask for one more. When it does, the phone hops back to S (500 ms), the bubbles return, the friend shows its move on the spot and points along them, and the line is spoken as the phone lands. So the child sees that *the line did that*.
- **Flat in round 2 or 3:** the Hello is a thin disc, the friend a pancake. "Flat as a pancake!" Then: "Now a zigzag one!" or "Now a loopy one!"
- **One bump in round 2**, what a fast swipe gives: one wobble rolls down through Snip. "One big bump!" Then he folds his body one way, holds it, and **then the other way** (the strips of the bend, with two straight folds): "Now zig AND zag!" Her bump was the zig; he shows the half that is still to come.
- **No loop in round 3:** the friend wobbles, ripples or crinkles and laughs, then looks at its own curly tail and twirls a fin round and round: "Now a loopy one!"
- **After one such encore:** bubbles 1.3x bigger, the friend swims the line again (1.6 s) while the phone is already live. **After two:** the tip is drawn towards the guide (`tip target = 40% finger + 60% nearest guide point up to 150 ahead`, while the finger is within 170 of it), so even a wobbly hand gets a loopy line; `kit.showHint()`; and this third line always counts.

## 6. Surprises, and what changes between plays

**Told at dinner:** "I drew a zigzag and the crayfish went all ZIGZAG!" and "The octopus put on EIGHT wellies and jumped so high that a snowman fell down!" **Changes:** the child's own lines (the biggest one: number and size of bumps, hiccups and spins, the tune, the cards, the rope, the last joke); three guides per round; the visitor and its clue; who hops in when and who sits on Trudy's head; the other guesses; wellies' patterns and rack order; on which side Jelly and Snip stand in round 4.

## 7. Layout

Positions are sprite origins: a friend's is the middle of its box (feet 115 below, times scale), Trudy's her head centre. **Touch sizes are stage units, as the finger meets them.** The kit's `hit` circle sits inside the sprite, scales with it and can only grow, so pass r divided by scale, once, for the smallest scale the sprite will have: every friend 117 (r 70 at .6; at .7 it would take 100), Trudy 163 (r 130 at .8). Layers: `back` sand tap area, scenery, shadows, cord groove, finished cord; `main` trail touch stroke, bubbles, Trudy, friends, cards, live cord; `front` phone, both handles, Hello, rope in its front half.

| thing | landscape 1200x800 | portrait 800x1200 | size / touch |
|---|---|---|---|
| Trudy (head centre) | 150, 400 | 400, 1010, scale .8 | 290x340 (welly ends 195 below, times scale), r 130 or more |
| phone at S | 340, 400 | 400, 860 | 130x140, grab r 130 |
| friend F / handover G | 1085, 400 / 1035, 400 | 400, 115 / 400, 165 | 200x230, r 117; handover r 110 |
| welly rack | 140, 715 | 120, 1110 | 200x140 (4 + 3), r 85 |
| thought bubble | 250, 200 | 640, 900 | 150x130; in the finale above her head |
| fallen guesses | 300, 670 / 390, 700 / 320, 750 | 670, 1050 / 730, 1100 / 660, 1145 | 80 each, one r 85 for the pile |
| spectators, scale .6 | 520, 715 / 700, 735 / 880, 715 | 715, 680 / 735, 500 / 715, 320 | r 70 |
| round 4 friends, scale .6 | 970, at 140 / 400 / 660 | 140 / 400 / 660, at 230 | touch slot over friend and card: 300x240 around x 1045; portrait 240x300 around y 155 |
| their cards | 1115, at 140 / 400 / 660, 150x120 | 140 / 400 / 660, at 85, 120x150 | the same places in `(u, v)`; the stroke is drawn through the mapping, so in portrait it stands upright like the line to draw |
| **finale** friends waiting, scale .6 | 500 / 640 / 780, at 735 | 80, 900 / 195, 805 / 700, 870 | r 70 |
| posts, axis, H | x 90 and 850, axis y 370, H 250 | x 60 and 740, axis y 460, H 280 | rope 26 thick |
| skipping: Trudy; friends left and right; friend on her head | 470, 504; 245 and 695, 560; 470, 353; all scale .7 | 400, 604; 185 and 615, 668; 400, 432; all scale .8 | all feet on the floor at y 640 / 760; the sitter's feet touch her dome |
| ring of bubbles, r 120; where Ding starts | middle 1030, 570; 1030, 690 | middle 400, 1000; 400, 1120 | handle r 230 round the middle; clear of the centres of the waiting friends, the rack and the pile |
| the heap: visitor; friends left and right, scale .7 | 470, 560; 250 and 690, 565 | 400, 680; 170 and 630, 690 | visitor up to 300x220; whale 420 wide, spout 130 left of its middle, friends 50 (portrait 40) further out |
| Trudy behind it, third friend on her head | 470, 400; 470, 255 | 400, 500; 400, 335 | face clear, arms fanned up and out |
| bow in front, Ding in its middle | 470, 700 | 400, 850 | bow 300x110; one `kit.tap`, r 150 (the ring's handle is off by now) |

## 8. Art list

No outlines; base, darker lower right, lighter upper left. The floor is pale so that cord, phone and friends are the strongest colours.
- **Background, 4 layers:** (1) far strip, screen space, landscape y < 60 / portrait y < 40, up to -1500 (in the finale its edge slides to y 600 / 720): water gradient `wobbly-phone-water` `lagoon.light` to `mix(lagoon.light, snow, .6)`, pale reef and kelp silhouettes, five slanted light rays (snow 25%); (2) sea floor, `mix(sand.light, lagoon.light, .22)`, out to 2700; (3) 14 soft ripple strokes and 6 light patches; (4) corners: seaweed (`leaf`, 3 blades), two rounded rocks (`stone.light`), a starfish.
- **Trudy** (origin = head centre): dome 190x200 `grape.base`, light spot, freckles, eyes `kit.art.eyes(0,8,72,15)`, cheeks, mouth parts `.flap .huge .shut .smile`. Eight arms as computed paths, redrawn per frame: stroke 42 round caps `grape.base`, on top a dotted line of suckers (`stroke-dasharray="0 24"`, width 13, `grape.light`). Arms base to tip: legs `(-40,60)>(-65,165)` with the welly, `(40,60)>(65,165)`; `(-70,45)>(-125,115)`; `(70,45)>(120,105)`; `(-85,15)>(-130,-15)`; `(85,15)>(145,0)` holds the live cord's end; `(-60,-25)>(-98,-70)` and `(60,-25)>(98,-70)` shells at both ears. `armPath(base, tip, kind, amount, phase)` with 24 points and a sideways push: `wave` sine (after one bump only half a period), `zig` triangle wave (1.5 periods, 26 units), `curl` last 45% rolls into a spiral r 26, `stiff` a straight line 150 long. Coils: 4 slanted bands of cord, front half only, parts `.coil1-4` at y 75, 45, -45, -75, leaving the face free.
- **Phone with Ding:** spiral shell 130x105, `sand.light` with `coral` stripes and a `berry.light` mouth, standing 50 units above the cord end (its origin), so it is visible over the finger; stalk eyes r 13 on 34-long stalks, claw and bell `sun`. Trudy's shells: the same shell, 56 wide, no Ding.
- **Cord:** four paths with the same `d` (quadratics through midpoints), in frozen chunks of 40 points with only the last one redrawn: groove (44, ink 8%, moved 5,9), edge (30, shade), coils (26, base, `dasharray="9 5"`), shine (8, light, `dasharray="8 6"`, moved -3,-6), plus a transparent 130-wide one for touch once finished. It already reads as a curly phone cord. Colours by round: tangerine, lagoon, berry, leaf. Glow behind the Hello: a 160-long `sun.light` dash, 40 wide.
- **Friends** (box x ±120, y ±115, feet at the bottom; `friendArt(id, pose)` with `idle call listen wow hic dizzy giggle`; the `wow` pose also lives in `defs` for the strips). *Jelly:* bell 160x110 `berry.light` with a `berry.base` hem, 5 tentacles 90 long, two freckles. *Snip:* `coral`, round head, three tail segments with gaps, fan tail, claws 90 and 65 long, two feelers. *Twirl:* `sun` with a `tangerine` belly, crown of three bumps, snout, fan on the back, tail in a clear spiral.
- **The Hello**, which runs through the cord: a glowing yellow ball (r 40), two eyes, a huge open mouth; parts `.round .wavy .spiky .dizzy .lump .thin`. **Guide bubble:** ring with a white glint, `lagoon.light` 60%. **Wellies** 58x66 in 8 patterns so no two look alike: plain yellow, dots, stripes, checks, stars, zigzags, hearts, a frog face. Rack of driftwood, two shelves.
- **Guesses** 80 each: banana, teapot, cheese; long: spaghetti on a fork, stripy scarf; clues: carrot, pillow, soap, wooden spoon, umbrella (`.open` part). **Cards:** white, rounded, a small driftwood stick to the friend, one ink stroke 14 thick with round ends, filling the card up to a 16 margin. The child's own line: `leaf`, 10 thick, fitted to the same margin, its height stretched up to 1.4x so that loops stay open.
- **Visitors**, each one chunky shape with one moving part: snowman (three balls, a tiny scarf, `.nose`), gull (`snow` and `stone`, feet in the air, `asleep` eyes), duck (`sun`, `coral` beak), rowing boat (`cocoa`, `kit.art.tipi` inside, one oar), whale (`ocean`, tiny fins, enormous round eyes and mouth, `.spout`). **Finale:** two coral posts 90 wide, the bow (four coloured loops), sand splash.

## 9. Voice and sounds

`LINES` (all optional to understanding; `kit.instruction` for those marked *):
- *"Ring ring! Take the phone to Jelly!" · *"Snip went zigzag! Take him the phone!" · *"Twirl went loopy! Take her the phone!" · *"Now draw your OWN wobbly line!" · while drawing: "Zig!" "Zag!" (corners, while a zigzag is wished for) "Loop!" · the call: "Hello-o-o!"
- cheers by what was drawn (under 25 letters, so they end in time): wave "What a wobbly hello!" / "She's all wavy!" (he's, for Snip) · zigzag "Zigzag! All crinkled!" / "Hic! Hic! Hiccup hello!" · **one bump "One big bump!"** in every round, unless Jelly or Snip has asked and takes it · loops "{One loop! | Two loops! | So many loops!} So dizzy!" · loops and two or more turns "Loopy AND wavy!" or "Loopy AND crinkly!" · flat "Flat as a pancake!" · encores: "Now a zigzag one!" / "Now zig AND zag!" / "Now a loopy one!" / "Follow the bubbles!" · guesses: "A banana?" / "A teapot?" / "Some cheese?" / "A carrot?" / "A pillow?" / "Some soap?" / "A spoon?" / "Umbrella?" / "Spaghetti?" / "A scarf?"
- round 4: *"Jelly wants a wave!" / *"Snip wants a zigzag!" / *"Twirl wants a loop!" / "Three happy friends!"
- finale: *"All tangled! Take Ding round and round!" / "I know! Skipping!" / *"Turn the rope! Big circles!" / *"Eight wellies! Turn!" / "One!" "Two!" "THREE!" / "Who's THAT?" / *"Ring ring! Answer it!"

Never let a word wait for a line or a line block the hand. Sounds (stretchy cord and silly voices; no `slide`):
- **Ring:** `kit.note` bell, E6 and C6 in turns, 8 x 45 ms, vol .22; every 2.4 s while waiting, half as loud after the fourth. **HEL-LO** (`kit.synth`): sawtooth through a bandpass (Q 4): 120 ms at 300 Hz (filter 700), then 280 ms gliding 380 to 240 Hz (filter 480), gain .3. The whale's: everything x .5.
- **Hic:** sine 480 to 1150 Hz in 60 ms, then `click` pitch .5. **Bend voice:** `steady` triangle, `330 * 2^(.8 * p(head))`, vol .16, so the friend *sings the child's line*; spins sweep an octave up and down.
- Cord whipping home: `whoosh` + `boing`; bubble shown `pop`; pancake `thud`, peeling `boing` pitch .7; knock on the head `drum` pitch 1.6 twice; guesses when tapped: banana `boing`, teapot `ding`, cheese `pop`, spaghetti `pluck`, scarf `rustle`; landing in wellies `thud` pitch .9-1.4 plus `squeak` vol .2; flump `thud` pitch .5 + `splash`.

## 10. nextMove by state

Paths are given in stage units (convert from logic), one point per 30 units, corners exact, always starting at the tip (in the finale: at Ding, wherever he was left).
| state | returns |
|---|---|
| rounds 1-3, phone free (also while Trudy guesses) | `{path}`: tip, then the rest of the guide from the last guide point reached in order (a guide point is reached within 90 of the tip, looking up to 160 ahead), ending at G |
| round 4 | `{path}` for **one** stroke, the first of wave, zigzag, loop whose card is waiting, **into that friend's lane**: guide A squeezed into the space left and tilted, `u' = tip.u + (u - 340) * (960 - tip.u) / 695`, `v' = v + (lane - 400) * (u - 340) / 695`, clamped like the tip (all three strokes reach the right friend and are read correctly from any tip up to u 560, checked). Further along than that: straight to `(960, lane)` |
| during a call | `{tap}` a point on the cord at .5, .7 or .3 of its length, by number of plucks so far (never the same spot 30 times) |
| unwind, turning, skips | `{path}`: Ding, then two circles of r 120, 24 points each, round the middle of his ring, beginning at the side he is on |
| Ding rings in the bow | `{tap: Ding}` |
| cord whipping home or phone hopping back (.5 s at most), she remembers (1.7), wellies (2.4), ending part A (4.4), the last joke (3.9) | `null`; everything on screen can be tapped and hops, and in the last joke a tap makes the bend bigger, as in every call |

## 11. Menu icon

Pale sea-green sand filling the square. Trudy's big purple head, huge and centred a little high, eyes looking to the side, mouth wide open mid-chatter, a striped shell phone at her ear in one curled arm. A fat tangerine curly cord runs from the shell across the front in one big loop and one zigzag and off the lower right. One arm at the lower left wears the yellow welly. No text. Ids start with `wobbly-phone-`.

## 12. Session length

Round 1: 25 s. Round 2: 30 s. Round 3: 35 s. Round 4: 45 s. Finale: 45 s. **About 3 minutes** (robot: under 2). `kit.progress(n, 5)`. **Order of work:** cord, hum and events on empty sand; the stroke tests; the bend with Jelly; the call; rounds 1-3; round 4; finale with one visitor, then the other four; timing. Never cut the bend following the child's own line, the eight wellies or the visitors.

**Stroke tests:** a throwaway script feeds points into the line and turning code, because the robot draws perfect strokes and will never find these faults. *Hands:* a 4-unit shake; a slow error of 15 and of 25 units rms, smoothed over 40-110 units of path; tracing in straight hops of 60, 100 and 140 units with 8-15 units of aim error. In brackets: what our own simulation gave.
- *Rounds 1-3, all nine guides with all these hands,* zigzags also with corners cut 40, 60 and 80 units before the turn: named as what they are in at least 95% (98-100). Free zigzags in round 1 whose corners are not on the guide's crests still get the zigzag joke in at least 75% (81-100).
- *Round 4, nobody named:* free lines of 3-6 strokes, 55-170 high, from S to each friend, zigzag corners cut by 0-70 units, hands of 4, 15 and 25. A zigzag meant for Snip pleases his card and a wave meant for Jelly hers in at least 90% (95-98 and 91-98), wrong friend and lost bumps included.
- *Plain arcs* 30, 60, 100 and 150 high, up and down, to each lane, and one single tent, shake and slow error of 15: read as one bump or flat in at least 95% (96-100). If Jelly or Snip has asked by name, one bump pleases that card and a flat line pleases nobody. *Loop guides B and C* at 20 and 40 units/s, 30 units off the line: the last loop closes before the handover. *Circles* of r 40, 60 and 120 at 2, 8, 15 and 25 s each: two of them give at least 1.7 turns, a resting finger none.
- *Broken circles,* both layouts: r 80-140 round the middle of the ring or up to 20 units beside it, 1.2-2.5 s per circle, a lift about every 1.5 s at any point of the ring, a gap of 250-700 ms, the finger put back 40-70 units from where it left. **Every** such touch starts a drag (100%), and at least 85% of the circling done with the finger down counts towards `turn`, coasting left out, with either cap (19 tries in 20 gave 96% or more, in step 5 92%; the worst 87%).
