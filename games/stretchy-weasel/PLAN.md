# Stretchy Weasel: plan

`game.json`: `{ "id": "stretchy-weasel", "title": "Stretchy Weasel", "land": "forest", "lane": "maze", "say": "Stretchy Weasel!", "skill": "Planning a route" }`

## 1. Pitch and skill

Wilf's front half is wide awake and wants to help; his bottom is still asleep in bed. Pull his nose anywhere across the giant puddle and his stripy middle stays behind exactly where your finger went, so it becomes a bridge for small animals who can't get home without wet feet. Their feet tickle him awake at the far end, and his bottom comes BOINGING along the whole wiggly way you made, bringing more of the bedroom with it each time.

**Skill:** planning a route. The steps are: get from here to there (round 1), go around things (2), visit two places on the way in an order you choose (3), look ahead, meet a dead end and back out (4). The finale is free line drawing.

**One verb all game: pull the nose.** Tapping things is always a bonus and never needed.

## 2. The hero: Wilf

- **Front half (the head).** Eager, nosy, says yes to everything. Seen from the front, always upright, so it works for any direction of travel. Big pink nose at the sprite's origin (0,0): the nose is the handle.
- **Back half (the bottom).** A big fluffy rump, two stubby legs, a tail. No face, but strong opinions: a limp tail means asleep, a tail straight up means shocked, slow side-to-side wagging means "no thanks". **Odd detail:** it sleeps with its tail tucked up on the pillow, where a head should be.
- **The halves disagree.** When the head nods, the tail wags no. When the head cheers, the bottom pulls the blanket up. They only meet when the bottom bumps into the head.
- **Silhouette:** a small head with a bobble hat hanging off one side, two tiny paws, an endless noodle, a big round bottom with a tail. The same on every screen and in every round (sizes in section 7).
- **Why the head is small:** the nose leads and the head sits above it, so a big head with the hat on top would cover what he bumps into. On a mock-up of all layouts this one hides at most a third of a stump and a fifth of the log or a long reed wall, and a waiting islander stays in view until it hops on. What the child must see while pulling happens on the head or far away from it, never beside or below the nose: there is a finger and a hand.
- **Head poses** (toggle groups inside one sprite, don't swap the art): `idle` (looks about, tongue out, panting: head y ±4, 500 ms), `held` (mouth a small O, eyes wide), `boop` (nose squashed flat, eyes crossed, 260 ms), `giggle` (happy eyes, open smile), `yawn`, `proud` (happy eyes, chin up 8 units).
- **How the head moves:** leans `clamp(vx*0.012, ±14)` degrees; paws paddle alternately ±10 units, one cycle per 90 units travelled; the hat's bobble lags on a small spring (max 18 units behind). The eyes group shifts up to 7 units toward what he cares about: the finger when held, otherwise the nearest waiting animal, then the door, 1.2 s each.
- **How the bottom sleeps:** blanket rises and falls (`breathe(.05, 2600)`), one foot twitches about every 4 s. `snore` at vol .3 at most twice per round and only while no finger is down.

## 3. The toy: pulling a rubbery weasel

- **Feel.** A finger down within 140 units of the nose grabs it: eyes wide and a small `squeak` at once, and with the first movement the nose jumps to the fingertip with a stretch, so even a sloppy grab gets an instant reward. Every 24 units the body creaks like a balloon, higher the longer he is. Every 52 units a new pair of jumper stripes pops in behind the finger (bulges to 1.4x width, back in 180 ms) with a tiny `pop`. The nose leaves a ripple every 70 units. Lifting a finger loses nothing; the head waits right there and pants.
- **Every line stays as drawn.** Waves, loops, zigzags and big wild scribbles keep their height and their tips. The button-masher's scribble is a road like any other: the walkers run up and down it, and it plays like a scale.
- **Reeling in.** Going back over his own body first folds him double. After 340 units (a small hand's width on a tablet) the fold springs tight: a quick `pluck`, the slack whips into the nose, the head jiggles. From there he shortens step by step like a tape measure, in a ratchet of `click`s falling in pitch. Going to a dead end and back is a treat, not a penalty. Only rubbing on one spot, over and over on top of himself, keeps folding and springing tight, which is a joke of its own.
- **Crossing himself.** Allowed everywhere. Each crossing gives a rubbery `squeak`, and he giggles once. Loops pay off later: walkers twirl there and the bottom does a somersault there. A crossing doesn't count where the two parts run in nearly opposite directions (direction dot below -0.8: that is a fold or a zigzag, not a loop), and crossings less than 150 apart along the body count as one.
- **Very long.** Above 6500 units the oldest loop (two spots of the body within 40 of each other, 200 to 1500 apart along it) springs tight: `boing`, a puff of drops, its points are removed and the body wobbles. A child can scribble forever, and he stays between about 5000 and 6500 long.

**What everything does when touched** (all answers within 100 ms, by any finger, also while another finger is pulling). Checked from top to bottom; the number is how far off a touch may be:

| touched | reaction |
|---|---|
| nose, pressed without moving, or by a second finger (140) | "boop": nose squashes, `squeak` pitch .7; after a still press the kit shows the hand by itself |
| an animal (75) | hops 60 units, its own sound, waves; while crossing or sliding: the **toss** of section 4 |
| the bottom when awake (150) | the **big hop** of section 4; in the cannonball one more somersault (finale, step 5) |
| bed with the bottom asleep in it (130) | muffled grunt (`hum` pitch .5), tail wags no, blanket pulled up |
| Wilf's body (55, during the BOING 70), or his nose while he is a bridge (130) | `giggle`, giggle pose, a tickle wave runs both ways from the finger and bounces anyone standing on him; while crossing: the **toss**; while the bottom is awake: the **big hop** |
| toad (80) | he opens one eye, `hum` pitch .6, closes it |
| door (110) | "knock knock" (`drum` twice, pitch 1.6), the doorknob nose wrinkles |
| bed or burrow after the bottom has left (130) | `squeak`, and a feather flies up |
| lily bud / flower (75) | `bubble` and a spin / a `bell` note and a spin |
| stump (its circle + 15) | `drum` knock; a snail peeps out of the hole on top for 900 ms, blinks, ducks back |
| log and its mushroom (75 from the log's line) | `thud` vol .5, bark wobbles; the mushroom pops up and down |
| reeds (75 from the wall) | `rustle`, blades within 90 units sway 14 degrees and settle |
| island (95) | the moss squashes with a `bubble`, its tuft wobbles |
| puddle | ring ripple (ellipse 20 to 120 wide, 700 ms) and a plip (`bubble`, pitch by height); the nose stretches 20 units towards the finger and wiggles: "over here!" Three such touches in a row while nobody is pulling: `kit.showHint()`, at most every 8 s |
| ground, trees | `rustle`, three leaves drift down |

### How the body works (build this first, on an empty puddle, until it is fun by itself and passes the checks in section 12)

- **Puddle space.** All game logic lives in one 1200x800 space, the same in both orientations. Only drawing and touch convert. Rounds: landscape `(x,y)`, portrait `X = y, Y = 1200 - x` (bed at the bottom, door at the top, so the hand never hides the goal). Finale: landscape `(x,y)`, portrait `X = 800 - y, Y = 1200 - x` (treetop stays at the top). Both keep all distances, so circles, walls and the child's line survive a screen turn unchanged. Upright things (animals, stumps, head, bed) are never rotated, only placed. `onLayout` re-draws the background and places everything from logic; it also clears `pulling` (see "Input").
- **Trail.** An array of points exactly 16 units apart, starting under the bottom. The first 11 (bed to burrow mouth) can never be reeled in.
- **Following.** The handle's `onMove` pushes finger positions into a queue. Each frame the nose eats the queue in steps of up to 8 units, at 1800 units/s or fast enough to be at most 120 ms behind, whichever is faster. So the body follows the finger's real path even in a fast swipe, and still finishes after the finger lifts. If a step makes under 0.6 units of progress (pressed on a wall), drop that queue entry.
- **Obstacles** are circles or capsules `{a, b, r}`. After each step push the nose centre out to `r + 40` from the nearest point of each obstacle (two passes). That is the whole "slides round it" behaviour. Clamp the nose to x 70 to 1130, y 75 to 725.
- **Reel rule.** It starts late, because every sharp turn begins like a way back. Check each time the nose has moved 16 units. (a) It is **going back** if a trail point 24 to 900 units behind it along the body (none older than the pin) is within 55 of the nose, and the trail there runs against the movement (direction dot below -0.3). (b) `back` adds up the distance travelled going back; a lapse of up to 48 units is forgiven, a longer one sets `back` to 0 and ends the reeling. (c) Until `back` reaches **340** nothing is cut and the trail grows as usual. Then cut it back to the nearest point found in (a), and again at every check until the reeling ends, adding no new points meanwhile.
- **With the toad on the head** (section 5) `back` needs only **140**, counted from the moment he wakes: there a way back is surely meant, and in 4B it is under 300 long.
- **Pins.** `pinIndex` is the trail index that may not be cut or removed: 10 at the start, later the last boarded islander (round 3). Loops containing a pin never spring tight.
- **Drawing.** A pool of 72 chunks, created once in a single Sprite. Chunk `k` runs from the midpoint after point `13k` to the midpoint after point `13(k+1)`, as quadratic curves through midpoints, so neighbours join with matching angles and butt caps. Each chunk has three paths with the same `d`: edge (width 74, darker), base (width 64, colour A), stripes (width 64, colour B, `stroke-dasharray="26 26"`); set `pathLength` to 16 x its number of segments so stripes always meet. Add a light line (width 9, 45% white, moved by -8,-10). Later chunks lie on top, so crossings read as over and under. A last short chunk joins the final point to the head. Shadows (ink 14%, moved by 8,14) go in one group under all chunks. Only changed chunks get a new `d`; hide the rest. A fold or loop that springs tight is drawn by spare chunks for another 120 ms while its points run together.
- **Waves.** Up to 6 at a time: `{s0, dir, amp}`; a point at arc `s` moves sideways by `amp * exp(-((s - s0) / 60)^2)`; `s0` travels at 900 units/s. Used for tickles, footsteps, bumps and yawns.
- **Input.** Children hold a tablet by its edges, and the kit gives `kit.pointer` to whichever finger lands first, so a resting thumb would switch the nose off. Use no `kit.pointer`. Use two invisible sprites, the last two in the `front` layer, and give no other sprite a `kit.tap` or `kit.drag`:
  - **Catcher:** a transparent rect over -1500 to 2700 with `kit.tap(catcher, fn)`. `fn` is `touched(pt)`: it converts to puddle space and runs the table above. It returns nothing (after a promise the kit would ignore the next taps).
  - **Handle:** empty art that sits on the nose, with `kit.drag(handle, {hit: 140, keep: true, lift: 1, targets: () => [{x, y, r: 9999}], onGrab, onMove, onDrop: () => true})`, where x, y is the nose on the stage. While it isn't `dragging`, set the handle and its `home` to the nose every frame, or the kit glides it back to an old place.
  - **A second finger near the nose** lands on the handle, which lies above the catcher, and the kit ignores a drag while another is on. So the handle also gets `kit.tap(handle, pt => { if (handle.dragging) touched(pt); })`: the same function as the catcher's, no `hit`, returning nothing. The kit runs the tap before it starts a drag, so a first finger passes through to the grab, and a two-handed masher gets a boop on the nose every time.
  - **Busy:** whenever the nose can't be pulled, park the handle at (-5000,-5000) so that the catcher answers there. Don't disable the drag instead: a disabled handle swallows the touch.
  - **`pulling`** is set in `onGrab` and cleared on release, when the goal is reached and when the screen turns; without it `onMove` pushes nothing. Release means `handle.dragging` went false: watch that in the frame loop, because the kit calls nothing after a still press or a cancelled touch. So a finger left on the door can't yank the next round's nose. If that finger rubs over the body it tickles.

## 4. Beat by beat

Fixed places in puddle space: bed `B (150,400)`, trail start `(175,400)`, burrow mouth and nose start `N (345,400)`, doormat `G (965,400)`, door `D (1085,395)`. Waiting spots on the near bank: `(120,640)`, `(225,665)`. The bridge is done when the nose is within **140** of G. Every layout can also be mirrored (`y` becomes `800 - y`), chosen at random per round.

**Every round after the pull runs the same show, and the child plays all through it.** It lasts 5 to 8.5 s when watched and 4.5 to 7 s when played with; from wake to the next pull is at most 4 s (round 4: 4.5 s).

1. **Arrive.** The nose glides onto the doormat (200 ms), Wilf looks proud, the door swings open, warm light spills out. Ding.
2. **Cross** (`clamp(length / 550, 1.8, 4.5)` s if the child only watches). The animals hop onto the body near the burrow and patter along it, 90 units apart, upright, each in its own way. The first animal's steps play notes, one per 90 units (at least 120 ms apart): C-pentatonic from C4 to A5, chosen by its height on screen. **So the child hears the shape they drew.** Store these notes with their position. Every step sends a small wave (amp 8) back towards the bed; the blanket jumps when it arrives. At each crossing the walkers twirl once. They hop in at the door, and their faces stack up in the lit doorway (with one hat landing the last one stays on the doorstep, section 6).
   **The toss:** Wilf trembles with held-in laughter under their feet. Any touch on him or on a walker throws all walkers 70 units up, squealing, **and pushes them along the road on top of their normal walking**: the walk (`position += speed * dt`) never pauses or slows, and each toss adds an eased 140 units (6% of the road if that is more) to the position over 300 ms. Tosses add up. The notes they fly over ring as a quick run, 45 ms apart. At most one toss per 250 ms; touches in between only giggle. Two or three touches a second turn a 4.5 s crossing into 2.5 to 3 s, while a child who only watches sees all of it.
3. **Wake** (350 ms). The snore stops with a snort. The feet spread. The tail shoots straight up. Silence.
4. **BOING** (`clamp(length / 900, 1.2, 2.0)` s). The bottom bounces all along the route, swallowing the body behind it (the trail shortens from its start), in `clamp(length / 260, 3, 7)` hops of 70 units, with `boing` on each hop. It replays the child's tune in `bass` notes as it passes them (at least 90 ms apart). It spins a full somersault with `giggle` in every hop that passes a crossing.
   **The big hop:** a touch on the bottom or the road makes the next hop twice as high (140) with an extra somersault, a giggle and a higher `boing`; more touches add turns, up to three per hop. Hops keep their timing, so nothing takes longer.
5. **Bump** (400 ms). It hits the head from behind: `thud`, squash, drops fly, and the hat shoots up `60 + length / 40` units (max 220) and lands somewhere silly (section 6). Now he is a tiny round weasel: head on bottom. They look at each other.
6. **Swap** (1.2 s, `kit.cheer` starts with it). He pops into the door; old obstacles sink with a `bubble`; new ones rise with `back` easing one after another and the next animals shuffle in; a `pop` and his head is out of the burrow again, hat back on, new jumper colours, the bottom already snoring in bed as if nothing happened. The nose can be pulled from that moment.

**One voice line at a time.** A line that answers what the child just did (bridge, aboard, missing, dead end, help, slide, cannonball) speaks at once. Every other line lets the one before it finish, which takes `420 + 62 x length` ms (the kit's own estimate). The wake line comes at the first boing and has at most 19 characters, so it is over when the bump is, and the praise can come as the swap starts. The next `kit.instruction` waits until 200 ms after the end of the praise, or 900 ms after the new head has popped out, whichever is later: about 2.1 s after the praise began. The nose is already live, so nobody waits for a voice. If the child has pulled 200 units by then, hold the instruction back until the finger has been up for 2 s.

**Opening (0 to 5 s).** Puddle, dark door across it, no animals. At 0.0 s input is on. Wilf's head pops out of the burrow, sniffs, the nose wiggles, a soft ring pulses on it every 1.2 s until first touched. Voice at 0.3 s: "Pull Wilf's nose!" Untouched after 3 s: `kit.showHint()`.

**The toe dip: why they need him, without a word.** Every 4 s one animal that still has to be fetched (on the bank it first hops to the water's edge) puts a toe in the water, shudders from foot to ears, jumps back, shakes the foot dry and waves both arms at Wilf: one ripple, one small `squeak` at vol .2. It stops while anyone is crossing.

**Round 1: open water (about 40 s).** Free play first: no goal, no request. Three lily buds float at `(520,170)`, `(640,640)`, `(800,250)`; a bud within 70 of the body opens with a bell. After 5 s of pulling, or 900 units pulled in total, two animals tumble out from behind the burrow, do the toe dip, and wave at the door, which lights up. "The mice are stuck! Stretch to their door!" The glow round the door grows as the nose gets closer (scale .8 at 700 units to 1.3 at 140). Any wiggle gets there. If the nose reaches the door during free play, the animals tumble out at that moment ("Wilf, you're a bridge!") and start crossing. **New:** everything. **Bottom brings:** the blanket, worn as a cape.

**Round 2: around (about 30 s).** Two animals wait. Two lilies tempt wide detours.
 - A: stump circle `(520,400) r90`; log `(800,-40)-(800,480) r40`; lilies `(470,160)`, `(650,640)`. B: stumps `(500,250) r85`, `(540,590) r85`; log `(790,840)-(790,310) r40`; lilies `(660,420)`, `(640,150)`.

A sloppy straight swipe may slide past the stumps but then ends at the log, so everybody meets "go around" here, before the maze. A walker who passes an open lily puts the flower on its head and still wears it in the finale. **New:** boops; the straight line is blocked. **Bottom brings:** cape and pillow, a feather on every hop.

**Round 3: two islands (about 35 s).** One animal waits at the burrow; two more are stranded on mossy islands (solid, circle r65), dipping toes and waving. Three different kinds.
 - A: islands `(530,200)`, `(700,620)`. B: islands `(600,170)`, `(600,630)`.

When the nose passes within 170 of an island, its animal hops onto the body right there, stamps a happy step and stays: that spot becomes the pin, so nobody can be lost again. Any order works. In the crossing the first walker collects the others on the way, so the line of animals forms in the order the child chose; a toss over a waiting islander takes it along. **New:** two stops before the door. **Bottom brings:** the whole bed, bouncing on squeaky legs, leaving a bed-shaped clean patch in the burrow.

**Round 4: the reed maze (about 40 s).** Two animals wait. Reed walls r26 on low mud banks. In the one closed pocket a toad in a nightcap lies asleep, in plain view from the start.
 - A: `(480,400)-(860,400)`, `(860,-40)-(860,400)`, `(580,840)-(580,640)`, `(760,400)-(760,520)`; toad's place `(760,210)`. The upper way is the pocket, the lower way bends twice and gets out.
 - B: `(510,-40)-(510,500)`, `(720,840)-(720,300)`; toad's place `(415,150)`. Up from the burrow is the pocket; the way is down, then up between the walls, then over the top.

(Checked by simulation: every layout and mirror has a route with the nose at least 50 clear of every wall, round 2's about 750 units long, and straight swipes within 60 units of the centre line solve none of rounds 2 and 4.) **New:** a dead end, and the toad who comes to sit on Wilf's head there (section 5). He is looking for somewhere soft to sleep, and heads are too wobbly. **Bottom brings:** the bed, and one bedside thing chosen per play: a lamp that flicks on and off, a ringing alarm clock, or a goldfish bowl with a goggled fish. No wake line this time. A third of the way along the route the toad takes one long sleepy hop, lands in the passing bed and pulls up the quilt, and only **as he lands**: "There's a toad in the bed!" This BOING lasts at least 1.8 s and this bump 900 ms, so the line is heard to its end while Wilf and the toad stare at each other.

**Finale: the slide (about 50 s, fifth progress dot).**
 1. Instead of the swap, and during round 4's cheer, a curtain of leaves sweeps down over the screen and away (1.2 s, the scene changes behind it): we are climbing up inside the tall tree. Treetop centre `T (1010,190)`, trail start there, nose start `(870,235)`, puddle target `L (270,570)`, resting spot `K (250,560)`. The bed is balanced on the treetop, bottom snoring in it. All nine animals poke out of the leaves, some in flower hats, looking down.
 2. "They want to slide! Pull Wilf down!" No obstacles, nothing to solve. Done when the nose is within 190 of L; it then settles at K.
 3. **Slide** (about 5 s). The animals go one by one, 330 ms apart, down the exact line: speed `620 + 380 * downward part of the direction`, scaled so one ride takes 1.6 to 3.2 s. They turn with the line, so loops put them upside down. Each shrieks in its own way, flies off Wilf's nose in an arc, and splashes in: nine rising notes. They bob in the water in two rows. **The rabbit from round 3 always goes last,** umbrella up, one paw over its eyes. Splash. Its ears drip, it blinks (600 ms), and then it throws the umbrella away and dives back in for more: the water they were all afraid of is lovely. Here the toss bounces the sliders, adds the same push on top of their sliding speed, and sends the next animal off at once.
 4. **One more pull.** Everybody looks up. The bottom is still snoring in its bed. "Bottom's still asleep! One more pull!" The nose pulses. The child pulls: the creak climbs, the bed tips forward. After 90 units, or on release after 15 or more, TWANG.
 5. **Cannonball** (3.6 s: ride 1.5, flight 0.6, splash and lift-off 1.5). The bed rides the whole line with spring noises and every somersault. A touch on it, the bottom or the road gives a giggle and a `boing`, and saves up one more somersault for the flight (up to four). Then it shoots off the nose, spinning, up and out of the picture (600 ms of quiet, all eyes up, a shadow growing on the water; touches still ripple) and lands: the biggest splash. The entire puddle lifts off the ground as one wobbling sheet, animals tumbling, and leaves the screen at the top. They sit on dry moss, blinking.
 6. **Flowers.** The water comes back down as soft rain and a rainbow draws itself from left to right (1.2 s). From the first raindrop until `kit.win()`, every touch anywhere makes a flower spring up under the finger (after 40 the oldest folds away). Six open by themselves: "Look, flowers! Tap, tap!" Nothing touched 2 s after that: `kit.showHint()`, so the hand plants one. It goes on 2.5 s after the last touch, but never sooner than 5 s or later than 12 s after the line began.
 7. **Last joke** (3.2 s, touches still plant flowers). Wilf stands in the middle, one normal-sized weasel. Head and bottom sniff each other politely: "Just the right size, at last!" (2.2 s). A butterfly lands on his nose, takes off, and his front half goes after it: creeeak. The bottom sits down and pulls up the blanket. `kit.win()`, where Tipi has the last word.

## 5. When a try doesn't fit

Nothing is ever undone, and no try is called wrong. First the thing itself answers, with a joke. Help comes later, and only to a child who is really held up.

- **The nose meets a stump, log or reeds.** It squashes flat against it with a "boop" (`squeak` pitch .6 plus `drum` vol .3), eyes cross, the thing wobbles, and the nose slides round if it can. Repeats only after the nose has been free for 300 ms.
- **Dead end: the toad on the head (round 4).** When the nose comes within 170 of the toad's place **and into his sight** (the straight line between them crosses no reed wall's centre line), he wakes, takes one sleepy leap (350 ms, aimed at the head wherever it is by then) and plops down between Wilf's ears. Wilf looks up at him, cross-eyed. The toad gives a giant yawn, Wilf catches it, it runs down his whole body as a wave (amp 30), and the sleeping bottom snorts. Then the toad points the way back with his thumb: "Dead end! Slide back!" He keeps riding, a sleepy little signpost whose thumb always turns to where `route` leads, while the child folds the body back and reels it in. Once the nose is 230 away from his place he hops home and sleeps on, ready for another visit ("Toad says: the other way!").
  - **He is seen, also with the sound off.** On the head he sits above a finger that is on the nose, in every corner of the pocket, mirrored or not, with either hand. At the top edge of the picture he stays 55 inside it and slips down over Wilf's eyes. A finger that has run ahead of the nose can cover him, above all in portrait, where the child pushes up towards the door. So **he repeats himself:** when the finger lifts while he is riding, and he was within 90 of the fingertip at any time during his scene, he yawns and points once more (1 s, no voice line, once per scene; the nose stays live).
  - The good road passes him on the far side of a wall, and there he sleeps on (240 simulated sloppy walks never woke him). All tests run in puddle space, so mirrored versions need nothing extra. If the child leaves the detour in the road, the walkers go in, bow to him, and come out again.
- **At the door with an animal missing (round 3).** The door opens a crack; faces look out and point; the left-behind animal jumps and waves, its island ripples; Wilf slaps a paw to his forehead. "Wait! The rabbit is still waving!" The road simply goes on from there to the island and back. The scene plays again only after the nose has been 230 away from the doormat.

**One help meter, `lost`,** measures how long the child has been held up. Single mistakes don't count, so none can count twice.

- **It grows** by 1 per second while a finger pulls but the nose is held back (it touches an obstacle or the puddle's edge, and the finger is over 60 away from it), and by 1 for every tiny tug (a pull that never got 100 away from where it began). Boops, loops and scribbles add nothing.
- **It returns to 0** when the nose has come 120 closer to the goal since the last 0 (`left()`, section 10), and when an islander hops on. In round 1 it starts after the free play.
- **At 2, a silent nudge:** Wilf looks along the best route, stretches a paw that way and looks back, and the waiting animals lean and squeak that way.
- **At 7, the ripples:** "Follow the ripples!" Soft double rings run along the best route from the nose, 80 units apart, 70 ms apart, every 1.6 s, until the nose is 200 closer; in round 4 the reeds along the route also bend away from it. This works while the finger is down. `kit.showHint()` once, as soon as it lifts (the kit's own 7 s start again at every tug). Then the meter starts from 0, and the next 7 brings line and hand again.
- **The toad and the missing animal explain first.** While one of their scenes plays (2.5 s) the meter stands still. After the first scene in a round it starts from 0, so there is time to laugh, think and try. After the second it jumps to 7, and the ripples follow at once. If ripples have already come in this round, the scene plays without its line. So help never talks over a joke. Paw, thumb and ripples all follow `route`, so they always agree.
- **Simulated** for rounds 2 and 4: a child who presses on without letting go gets the nudge after about 2 s and the ripples after about 7 s; tiny tugs get them at the second and seventh tug; a swipe into the pocket that never lets go gets the toad at once, the nudge 4.5 s and the ripples 9.5 s later.

**A child who can't plan a route yet still learns it:** round 1 shows that any line becomes a road; sliding noses show that you go *around*; islands show "first here, then there"; the toad makes looking ahead worthwhile. Each idea is met alone and every try leaves something funny behind.

## 6. Surprises, and what changes between plays

**Told at dinner:** "His bottom was asleep in bed, and it came BOINGING all along my wiggly line, and then it brought the BED." Then the cannonball that turns the puddle into a rainbow.

**Each play shuffles:** which animals are in rounds 1, 2 and 4 (mice, beetles, rabbits, one kind each; round 3 has one of each); layout A or B and mirrored or not (4 versions each); four jumper colour pairs and stripe rhythms (`26 26`, `39 13`, `13 13 13 13`, `36 16`, each adding up to 52); the bedside thing; where the hat lands, each once per play: on the door's chimney, on the water spinning like a top, on Wilf's own bottom, or **on the last animal**. For that one the last animal doesn't go in after the crossing: it stops on the doorstep (at D, clear of Wilf's head) and looks back at him. The hat drops over it down to its feet, and as the swap begins the hat turns round and walks indoors by itself. Never in round 4, which has no swap. `kit.save('last', …)` keeps the last bedside thing and round 1 animal so that they differ next time. The biggest variation is **the child's own line:** it sets the tune, the somersaults, how far the hat flies, and the praise.

## 7. Layout

| thing | landscape 1200x800 | portrait 800x1200 | size / touch |
|---|---|---|---|
| bed and bottom B | 150, 400 | 400, 1050 | 230x170, r 130 |
| nose start N | 345, 400 | 400, 855 | grab r 140 in both |
| Wilf's head | scale .7, but the nose itself .84 | the same | 120 wide, 134 with paws |
| his hat: offset from the nose, angle, scale | -70, -55; -68 deg; .7 | the same | brim clear of both eyes |
| toad on the head, from the nose | 8, -115 | the same | 110x90, full size |
| waiting animals | 120, 640 and 225, 665 | 640, 1080 and 665, 975 | 100x110, r 75 |
| doormat G / door D | 965, 400 / 1085, 395 | 400, 235 / 395, 115 | goal r 140 / 160x200, r 110 |
| treetop T, nose start | 1010, 190; 870, 235 | 610, 190; 565, 330 | crown r 230, grab r 140 |
| puddle target L, rest K | 270, 570; 250, 560 | 230, 930; 240, 950 | r 190 |
| splash rows | centre 330, 650 | centre 330, 1040 | nine places: dx -250, -125, 0, 125, 250 at dy +10; dx -190, -65, 60, 185 at dy +85 |
| treetop faces, dx,dy from T | -139,-71; -92,-116; -28,-140; 41,-137; 103,-109; 142,-60; 155,0; 145,60; 103,109 | the same | scale .7; all clear of head, hat and body in both |

Banks: near bank covers puddle-space x below 300 with a wavy edge, far bank x above 920; the puddle fills everything between and runs off both other sides to -1500/2700. Draw banks, puddle edge and shine in puddle space inside one `<g>`; portrait gets `transform="matrix(0 -1 1 0 0 1200)"` (finale: `matrix(0 -1 -1 0 800 1200)`). A strip of far forest is drawn in screen space above y = 40, up to -1500, in both orientations; the burrow mound may run off the bottom edge in portrait.

**Layers.** `back`: shadows, lilies, islands, stumps, logs, mound, bed, door. `main`: body, bottom, animals. `front`: seven sprites, created once in this order and never re-ordered: reeds, head, hat, toad, effects (big splash, leaf curtain), catcher, handle. Never call `front()` on the first five; anything above the catcher swallows touches.

## 8. Art list

No outlines; base, darker lower right, lighter upper left. Background stays pale; Wilf's jumper is the strongest colour on screen.

- **Background, 4 layers:** (1) far strip: pale warm sky `mix(sun.light, snow, .5)` with 9 pale trunks and soft crowns; (2) forest floor `mix(leaf.light, sand.light, .4)` with moss blobs and a few leaves; (3) puddle: gradient `stretchy-weasel-water` from `mix(sun.light, snow, .3)` to `mix(lagoon.light, snow, .2)`, a darker wet rim 14 wide, 7 long white shine strokes (40%), 4 faint upside-down trunk reflections; (4) near leaves and ferns at the screen edges.
- **Head** (origin = nose; sizes before scaling; the nose is its own group because its scale differs): fur `mix(cocoa.base, tangerine.base, .45)`, ears r 24 at (±62,-92); head ellipse 172x150 at (0,-36); cream muzzle (`sand.light`) 112x84 at (0,6); nose 72x56 `berry.base` with a white glint; `kit.art.eyes(0,-50,78,13)`; cheeks; mouth at y 34 with parts `.smile .o .open .tongue`; paws 34x26 at (±78,38). The body joins at (0,-20).
- **Hat** (own sprite, origin in its middle, rides on the head at the offset in section 7 and leans with it): knitted dome 150x110 in the jumper's two colours, ribbed brim, bobble r 26.
- **Bottom** (origin = start of the trail): rump 140x120 in the same fur with three tufts, jumper cuff r 44 under it, legs 36x54 with `coral.light` soles and toe dots, tail 120 long with an `ink.light` tip. Tail parts: `.limp .up`. Extras shown per round: `.cape` (quilt, `lagoon` with `sun` patches), `.pillow`, `.bed`, `.toad`, `.lamp`, `.clock`, `.bowl`.
- **Bed** 230x170 in `cocoa`, headboard with a carved weasel tail, pillow, quilt. Stands in the **mound** (280x300, mossy, cut open so that a cosy lamplit room shows).
- **Mouse** (`stone.light`, ears as big as its head, tail with a striped sock on the tip): quick patter, 6 steps per 100 units. **Beetle** (`grape` shell, two feelers, four `coral` boots too big and heavy to fly in): stomps, tilts ±8 degrees. **Rabbit** (`sand.light`, `coral.light` inside the ears, which are half its height; holds a tiny `sun` umbrella over just the tips of its ears, because it hates wet ears; part `.umbrella`): boings 120 units at a time, 60 high, ears trailing. In a pair the second wears a scarf. Each has parts `.legs .armsUp .wave .dip .flower`; for swimming hide `.legs` and add a water ring.
- **Door:** round door 150x190 in the foot of a giant trunk (360 wide with roots, runs up to -1500), knob like a small nose, a crooked chimney pipe, doormat, warm light behind; parts `.closed .open`.
- **Stump** (180x150: rings on top, hole, moss, snail inside), **log** (drawn between its two points, cut end with rings, one mushroom), **island** (moss dome 150x90, one tuft), **reeds** (mud strip 52 wide along the wall; every 34 units a tuft of 3 blades 64 tall in `leaf.shade`/`leaf.base`, every third with a `cocoa` bulrush head), **lily** (pad 120x70; bud / open flower in `berry.light`), **toad** (110x90, `lime.shade`, nightcap, half-shut lids; parts `.asleep .sit .yawn`; `.arm` with a fat thumb starts at his side, reaches 45 beyond his outline and turns to any angle).
- **Finale:** treetop crown with `kit.art.leafy`, trunk down the side, forest falling away below in 3 pale layers, puddle ellipse 760x280 centred on the splash rows, water sheet (blob 1100x500 with drops along its edge), dry moss patch with cracks, rainbow of 5 thick arcs (`coral sun lime lagoon grape`, revealed by dash offset), 5 flower kinds, butterfly, leaf curtain (2600x2600, covers the whole view).

## 9. Voice and sounds

`LINES` (all optional to understanding; `{name}` is mouse, beetle or rabbit):
- pull "Pull Wilf's nose!" · stuck "The mice are stuck! Stretch to their door!" (also "The beetles…", "The rabbits…") · bridge "Wilf, you're a bridge!"
- around "Big stumps in the way! Go around!" · islands "Two friends on islands! Pick up both!" · aboard "Hop on, {name}!" · missing "Wait! The {name} is still waving!"
- reeds "Wiggle through the reeds to the door!" · deadEnd "Dead end! Slide back!" / "Toad says: the other way!" · help "Follow the ripples!"
- wake, at the first boing: "His bottom woke up!" / "And a pillow too!" / "And the whole bed!" · round 4, when the toad lands: "There's a toad in the bed!"
- cheer, chosen by the line drawn: any crossing that counts (section 3): "You made a loop-the-loop!" / "Round and round he went!"; longer than 1.7 x the shortest route: "You made a wiggly road!" / "That's one long weasel!"; otherwise "Straight to the door!" / "You built a weasel bridge!" Never the same line twice running.
- finale "They want to slide! Pull Wilf down!" · slide "Wheee! Down your slide!" · lastPull "Bottom's still asleep! One more pull!" · cannonball "Cannonball!" · flowers "Look, flowers! Tap, tap!" · right "Just the right size, at last!"

Use `kit.instruction` for pull, stuck, around, islands, reeds, finale, lastPull, flowers, timed as in section 4; `kit.say` for the rest; pass the praise to `kit.cheer(text)`.

Sounds (creaky rubber and pattering feet; never use `slide`):
- **Creak** (`kit.synth`): one grain per 24 units, at least 35 ms apart: sawtooth from `f` to `f*1.25` in 45 ms, through a bandpass at 900 Hz, Q 6, gain .1; `f = 170 * 2^(length/1500)`, at most 900 Hz, ±6% at random. **Reel:** `pluck` pitch 1.5 as the fold springs tight, then `click` every 40 units, pitch from 1.4 down to .7, vol .5. **Twang** (last pull): triangle 90 to 420 Hz in 90 ms, then wobbling at 14 Hz for 500 ms.
- Steps: `kit.note(…, {type:'marimba', vol:.35, ms:120})`; beetles add `click` vol .3, rabbits a soft `boing` (pitch 1.6, vol .25) on landing. Touched: mouse `squeak` pitch 1.5, beetle `hum` pitch 1.4, rabbit two quick `thud`s (it thumps its foot). Bottom: `boing` pitch .7 to 1.2 by height, plus `bass` notes; with the bed add `squeak` pitch 1.6 vol .3; the clock adds `ding`.
- Door `ding`; hat landing `pop`; toad landing on the head `boing` pitch 1.3 vol .4, his yawn `hum` pitch .5; splashes `splash` pitch 1.5 down to .7 for the cannonball, plus `thud`; rain `shaker` vol .15; rainbow `sparkle`; flowers `pluck` on random pentatonic notes; leaf curtain `rustle` and `whoosh`.

## 10. nextMove by state

`field(goal)`: one search outwards from the goal on a 30-unit grid with cells free when the nose is at least 50 clear of obstacles and inside the clamp, made once per goal. It gives `left(pt)`, the distance still to go from the nearest free cell, and `route(pt)`, the walk downhill. In round 3 the goal is the nearest island still to be fetched, then G. The hand, ripples, paw, thumb and help meter all use it. For a dead end: find the trail point (index at least `pinIndex`) with the smallest `left`, and if it beats the nose by over 90 units, begin the path by walking back along the trail to it. Then the hint shows the reel-in.

| state | returns |
|---|---|
| round 1, free play or goal | `{path}` nose to G as a sine wiggle (amplitude 90 fading to 0 at both ends, 14 points): the hand shows that wiggles are fine |
| rounds 2 and 4 | `{path}` nose to G (within 100) by `route`, with the walk back first if needed |
| round 3 | `{path}` nose to the nearest island whose animal has not hopped on yet (within 150 of its centre), then the other, then G, in one line |
| arrive, cross, slide | `{tap}` a body point 150 units ahead of the first animal, or the nose if less road is left: the toss, so the hand shows it and the robot speeds the show up too |
| wake, BOING, bump, swap, leaf curtain, cannonball | `null` (longest stretch 4.5 s) |
| finale pull | `{path}` nose to L with one loop of radius 90 in the middle |
| one more pull | `{path: [nose, nose + (-130, +60)]}` in puddle space |
| flowers and last joke, from the first raindrop to `kit.win()` | `{tap}` a spot on the moss in the middle third of the screen, picked by the number of flowers so far |

If the nose is inside a goal zone while the game is busy, return as for the busy state. The path always starts exactly at the nose.

## 11. Menu icon

Pale lagoon-to-gold puddle filling the square with two white shine strokes. Wilf's huge head (about 120 wide) lower right, looking out, pink nose, bobble hat hanging off one side. His coral-and-white striped body (34 wide) runs from the head up into one big loop-the-loop and ends top left, where his fluffy bottom sticks out of a tiny bed under a blue quilt, feet up. No text. Ids start with `stretchy-weasel-`.

## 12. Session length

Opening and round 1: 40 s. Round 2: 30 s. Round 3: 35 s. Round 4: 40 s. Finale: 50 s. Together a little over **3 minutes** (the robot: under 2). `kit.progress(n, 5)`.

**Order of work:** body engine and creak, tried with one palm resting on the water from the start; rounds 1 and 2 with the full show, toss and big hop; round 3 pins; round 4 and hints; finale; then polish timing. If time runs short, cut the bedside things, the lily hats and the snail, in that order. Never cut the boing along the child's own line.

**Checks on the empty puddle, before anything else is built** (length and height against the finger's own line, 20 runs each with a finger that shakes and strays; all hold in simulation):
- A wave 300 high with 160 between its peaks, and fast up-and-down scribbles of 8 and of 10 strokes across the puddle, 300 and 600 high, keep at least 85% of both on average (simulated: 96 to 100%; a reel that starts at 200 instead leaves the tallest one about a quarter of its length). Ended at the door, such a scribble has no crossing that counts and gets the "wiggly road" or "long weasel" praise, never "Straight to the door!".
- Circles of radius 50 and up stay loops and count as crossings. A way back of 400 or more, 45 beside the body, reels in to within 50 of the start.
- A minute of wild scribbling never makes him longer than 6600, and never costs him more than 1500 at once.

**Screenshots as soon as a layout exists,** on a tablet in landscape and a phone in portrait, each unmirrored and mirrored: (1) nose pressed on each obstacle from the burrow's side: both of Wilf's eyes and at least 60% of the obstacle in view (reed walls that touch count as one; half is enough for the short wall that runs off the edge); (2) finger on the nose at the end of the pocket, 4A about `(794,334)`, 4B about `(444,272)`, after the toad's leap: his eyes, open mouth and pointing thumb, and Wilf's eyes, all in view above the nose. Keep the finger down there for 8 s: one scene, one line, no ripples yet. Then slide back: in 4A the body starts to reel in after about 165 units, while the toad is still riding; (3) in portrait with the finger 120 past the nose, then lifted: the toad yawns and points again, once, in full view.
