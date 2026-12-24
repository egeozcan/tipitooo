# Excuse Me, Olga: plan

`game.json`: `{ "id": "excuse-me-olga", "title": "Excuse Me, Olga", "land": "farm", "lane": "listen", "say": "Excuse Me, Olga!", "skill": "Listening: which thing makes which sound, and high and low sounds" }`

## 1. Pitch and skill
Olga, a very elegant ostrich, gulps down anything shiny or noisy and then looks the other way. The child pokes the bulges in her belly to hear what is inside, and pushes the right one all the way up her absurd neck until it pops out with a burp and goes home to its owner. Something much bigger has been going putt-putt in there all along, and at the end the child heaves out the farmer's whole TRACTOR.

**Skill:** listening to a sound you can't see the source of. Round 1: a sound belongs to a thing. Round 2: two very different sounds. Round 3: the same thing big and small, so low and high. Round 4: ears only, because the bulges won't stay put. **One gesture:** poke to listen, slide to choose, always the same finger on the same bulge.

## 2. The hero: Olga
- **Silhouette:** balloon body, endless bare neck, tiny head, bow tie halfway up the neck. Dark plum feathers with bumps where things are; white plumes behind; pink neck and legs. **Odd detail:** the bow tie spins like a propeller when a lump squeezes past.
- **Personality:** a lady with a guilty conscience and no self-control. She is a terrible liar. Caught, she looks at the sky and whistles two notes (sine 1200 to 1500, then 1000, 120 ms each, vol .12). She never looks at the child while guilty, she only peeks.
- **"Excuse me":** after every burp she says it herself in three small squeaks (`mouth` 520, 640, 560 Hz, 130 ms each). This is her catchphrase. Then comes `hide`: her whole neck shoots in like a tortoise's until only her tuft and eyes show above the raised wing (700 ms). She bats her lashes three times, and one eye peeks out at the next shiny thing. If the child touches a lump meanwhile, she snaps upright in 150 ms.
- **Neck poses.** The neck is one cubic curve P0..P3 in Olga's own units (origin = middle of the body); a pose change just blends the four points (`kit.tween`, 200-300 ms). Head sits on P3; its beak tip is at P3 + (108, 6). These numbers keep every bend, also halfway through a blend, wider than 40, so the 25-wide neck never folds over itself. A lump needs 66, and is only ever inside the neck in `up` (94 or more).

| pose | P0 | P1 | P2 | P3 | length |
|---|---|---|---|---|---|
| up, landscape and ride | 105,-110 | 300,-235 | 60,-340 | 235,-455 | 405 |
| up, portrait | 105,-115 | 300,-290 | -30,-410 | 150,-560 | 498 |
| hide | as "up" | 150,-165 | 185,-190 | 220,-210 | 150 |
| reach(T): gulp a thing at T | as "up" | P0 + (70,-35) | P3 + (-70,35) | T + (-108,-6), but x at least 200 and y at most -190 | as long as it takes |

- **Gulping.** What `reach` can't get to (a paw, the cart) is slurped up through the air like a noodle for the rest of the way (250 ms, `slide` pitch 1.6). High things, like the key, she really fetches: a neck right across the farm is the joke. A bubble in her way pops out and back in. The lump starts down only when the neck is back in `up`.
- **Idle:** `breathe(.02, 2800)`, neck sways (P2.x and P3.x ±10, 3200 ms), lashes blink, tail plumes shiver every 5 s. **Eyes** (drawn in the rig so they can move): whites r 17, pupils in one group that shifts up to 6. Size `1 + .5 * u` of the lump that is out, so they get wider and wider as it rises; pupils look down at it and go cross-eyed above u = .55. Other groups to switch: `happy`, `shut`.

## 3. The toy: a squeaky ostrich
**Lumps.** Up to three circles, r 78, all the same size ("in there everything looks alike"), in the body colour one step lighter, sticking out of the outline by about 13. Each carries three short feather strokes, a step lighter still and a little off the middle, the same on every lump: they turn with `rot`, so a tilt shows on something round. Three places in Olga's units: left (-185, 5), bottom (0, 100), right (185, 5). A waiting lump pulses 1 to 1.05 (1100 ms, staggered).

**One movement table for everything.** `SIG[item](t)` returns `{dx, dy, rot, s}`. The lump in the belly, the picture in the bubble, the thing in its owner's hands *and the owner's own body* all play the same function, on the same beats as the sound. With the sound off, the child matches the wobble instead of the noise. When a lump in the neck plays (bare skin there, no strokes), `dx` shifts both edges of the neck sideways around it (fading out like the swelling), `dy` moves it along the curve, and `s` scales the 41 units of extra width. All of this is drawing only: `u` stays as it is, so a hop never carries a parked lump past the bow tie.

| item (owner) | how it moves | sound when out in the open (`clear` = 1) |
|---|---|---|
| ball (puppy) | hops 30, 30, 14 high at 0, 260, 520 ms, squash on landing | "squeak-a": sine 900 to 1500 in 90 ms, down to 1000 in 60, on each hop |
| clock (rooster) | buzzes on the spot: x ±12 at 20 Hz, rot ±3, for 800 ms, stops dead | one long ring: squares at 1480 + 2093 Hz, chopped at 24 Hz, 800 ms |
| kettle (pig) | swells 1 to 1.3 over 900 ms, "psst" back in 250, a wisp of steam slips out | whistle 700 to 1750 Hz over 900 ms with vibrato, plus band noise |
| bicycle bell (duck) | two hard stops, like a see-saw: in 80 ms to x -28, y +10, rot -16° and holds; at 330 ms snaps to x +28, y +10, rot +16° and holds; back at 660 | "ding-dong": bell notes E6 then C6 |
| big cowbell (cow) | one slow glide, never stopping: x ±32, rot ±14, once there and back, 650 ms each way | "tonk... tonk": 415 + 623 Hz squares through a bandpass, 180 ms |
| tiny bell (chick) | skips from side to side: x ±11, 170 ms each way, with a hop of 14 on each of the four tings | "ting-ting-ting-ting": 2349 Hz sine + a little 5.4x, 160 ms |
| tractor (farmer) | chugs: y -9 at 0, 150, 330, 480, 660, 810 ms, x ±4 | "putt": triangles at 140 and 280 Hz + a 30 ms tick of 300-450 Hz noise, 70 ms, uneven volume |
| key (farmer) | jumps x ±8 three times in 200 ms | jingle 3100, 3500, 2900 Hz, then "beep-beep" 620 Hz square, 90 ms twice |

**Muffling is the magic.** Every item sound goes through one lowpass: cutoff `lerp(max(500, 1.1 * f0), 9000, clear²)`, gain `lerp(.55, 1, clear)`, where f0 is the item's highest main note (so the kettle's whistle isn't cut off as it rises). In the belly `clear` = 0, in the neck `.25 + .5 * f` (f = height in the neck, 0 to 1), outside 1. So a lump gets clearer the higher it goes, and a child who isn't sure can push it halfway, listen again and slide it back. A phone speaker plays almost nothing under 250 Hz, so no sound that matters lives down there alone: hence the floor of 500 and the tractor's 280 Hz body.

**Poke** (finger down on a lump): sound and signature at once, plus `bubble` pitch .5 vol .15 and a ruffle of the feathers around it. Poking again after 250 ms restarts it, so ten fast pokes are a rattle. It counts as a poke when the touch is shorter than 300 ms and stays within 70 units of where it landed, or, however long, within 25. Then `goal` goes back to its value at the grab, so sloppy listening never adds up to a choice. Until a touch has outgrown this, `goal` is capped at .69: a poke can't send a parked lump past the bow tie. Anything longer or further is a slide.

**Slide.** Each lump has a track, position `u` from 0 to 1: u 0-.3 is a quadratic curve from its place to P0 (control point P0.x - 10, 40); u .3-1 is the neck. Below P0 it is a bump in the body; past it, the neck swells.
- `goal = max(near, u0 + up / 400)`. `near` is the nearest point of the track to the finger, searched within ±.35 of the present goal, plus the offset from where the finger landed (no jump). `u0` is u at the grab, `up` how far the finger is above where it landed. So the finger can follow the neck, **or just swipe straight up**: 300 units give u = .75 from all three places in both orientations, and that is past the bow tie. The lump may run up to 200 units ahead of the finger; the child steers by the lump, and it is never hidden under the hand.
- The lump follows like rubber: `u += (goal - u) * (1 - exp(-dt / 70))`, at most 2.6 per second. A slide's goal stays when the finger lifts, so a quick flick finishes its journey and a parked lump **holds its height**, also low in the belly: short, weak swipes add up.
- **Back home:** both terms of `goal` fall when the finger comes down. If it lifts with `goal` below .3 and its last 20 units of movement went down, the lump rolls all the way home (300 ms, `slide` pitch .7). So a 300-unit pull straight down puts a lump back from anywhere, and none is stranded in mid-belly.
- **Neck width** along the curve (half): 25 at rest; `25 + 41 * exp(-((d/58)²))` at distance d from the lump (when a string of gulped things runs down, the widest counts); 8 narrower just behind it (95 below), as if the tube were squeezed. Rebuild the path only on frames when something moved: 50 samples, left and right edge, one polygon plus one shade polygon on the right third.
- **"wooOOP":** `kit.steady({type:'triangle'})`, pitch `260 * 2 ** (2 * u)`, vol `min(.18, speed / 5)`, silent when still, stopped on `up`. While held in the neck, the item also plays its own sound every (its length + 350 ms).
- **Commit:** the bow tie sits at 58% of the neck, u = .706, and turns once per 60 units a lump travels within 120 of it. When u passes .706 the lump runs the rest by itself (450 ms, ease `in`), the bow tie whirls twice, the beak opens, BURP, and the thing sails out in an arc (650 ms, one spin, growing .5 to its size, layer `front`). Below the bow tie nothing is decided. Burps fit the thing (section 9), and feathers fly: 1 for a bell, 2 for ball, clock and kettle, 4 for the cowbell, 30 for the tractor.
- **Only one lump is ever out of its place**, in the belly as well as in the neck, because all three tracks end at P0 and two lumps there would melt into one bulge. When a slide (not a poke) starts on a lump, any other lump with u > 0 rolls home (300 ms, `slide` pitch .7, its `goal` 0), and until it is out of the neck the pushed one gets no further than P0 (u .3). So the last lump pushed always wins, while poking the others leaves a parked one where it is, to compare. The lump that is out never comes closer than 96 to a resting one, so each stays a bulge of its own. The rule leaves alone a committed lump and one that comes back from a try-on.
- **The neck is busy** from a commit until the thing has landed with its friend or, after a try that didn't fit, until it is back in its place; also while Olga gulps. The other lumps can still be poked, and one can be pushed as far as P0: there it strains and wobbles (`squeak` pitch 1.5 vol .15 every 400 ms) and keeps its `goal`. When a returning lump has to pass, it ducks to u .1 and springs up again. When the neck is free, Olga snaps upright and the waiting lump goes on by itself.

**Everything else answers a touch**, from the first gulp to the last, wherever sections 4 and 6 don't give it something better to do:

| touched | reaction |
|---|---|
| belly between lumps | feathers part and close, `rustle`; all lumps jiggle 6 units |
| neck / bow tie | a ripple runs up to her head and she giggles, `giggle` pitch 1.4 / it spins with a run of `click`s |
| head / tail / leg | bats lashes, `squeak` / shakes, one plume floats off / she hops on the other leg, `boing` |
| friend waiting / its bubble / cart (one touch area) | makes the sound with its *own mouth*, its whole body moving to the signature / the picture plays the true, clear sound / the nearest friend on it plays its thing (`clear` 1), or does the mouth version if Olga has it; an empty cart rustles |
| farmer, or the key | the farmer shrugs and presses the key: **"beep-beep!" from inside Olga, and two round headlights glow through her feathers for 600 ms.** She covers her belly with a wing. Works all game long, and twice the story waits for exactly this |
| tractor-shaped patch | dust; one "putt" comes from Olga, who looks at the sky |
| barn, cloud, sun, grass | door swings and a bucket falls out (`thud`, `ding`) / squashes, `bubble` / spins, `sparkle` / a daisy pops up, `pop` |

## 4. Beat by beat
Five rounds, five dots. **Dealing:** ball, clock, kettle and bicycle bell are shuffled; one goes to round 1, two to round 2, the last joins the cowbell and tiny bell in round 3. Reshuffle until: the bicycle bell is not in round 3, clock and bicycle bell are not together in round 2, and round 1's item differs from last time (`kit.load('first')`).

**A request**, always in this order (round 1 has only the bubble). Pokes work all the time; a lump pushed up before the bubble is there waits under the bow tie, Olga's cheeks bulging.
1. 0-600 ms: the friend walks in from the right. At 300 its bubble pops up with a picture of its lost thing, and from now until it is served **the picture silently plays its signature every 2.5 s**.
2. The call: the friend makes the noise with its mouth, its whole body wobbling along. Alone, 1.3 s at most.
3. Tipi's one line, under 2 s: "Find Cow's big bell!" Only where something new begins (the first request of round 2 and both bells in round 3) does she use the full line that also names the sound (section 9). **If the child has poked twice before the line has started, Tipi stays quiet** in this request; bubble and friend carry it. The voice button must still repeat the right thing, so set the line without a sound: `kit.instruction(line); kit.say(' ')`, where the second call cuts off the first before it starts.
4. The friend calls and wobbles again after 5 s without a touch, and after every third poke: just when a child has listened to three lumps, the noise to look for is heard once more.

**One sound at a time** (one gate in `sounds.js`; this is a listening game, so nobody talks over a clue):
- What the child touches always sounds at once, and fades out a running call or a friend's thing in 80 ms. A call or a line of Tipi's that is due waits for 600 ms without a poke, but 2 s at most. A burp can't wait, so another lump poked during a commit jiggles with a `bubble` at once and plays its noise right after the burp.
- Putt-putts, the jingle of the key held up and Olga's squeaky "excuse me" start only when the last poke is 500 ms old and nobody is calling (the jingle waits for Tipi too); a jingle or squeak that can't start is dropped. The cheer comes when her belly is empty, so it covers no clue.

**A return:** the lump runs past the bow tie (450) and flies (650), first the burp, then the thing sounding loud and clear. Then, in ms after it lands: 0-400 Olga's "excuse me", 0-800 the friend's happy moment (section 8), 800-1400 it hops onto the hay cart while the next friend walks in, so the next bubble is up at 1100. The child can poke all the time, and the neck is free from 0. Tipi comments on one return per round, never on the last.
**The last return of a round:** dot at 0, and `kit.cheer` runs *together* with the happy moment and the hop, from 400 to 1600. What comes next starts at 1600. (`hide` is left out when a noise from her belly or a hiccup follows.)

**Round 1, "Gulp" (15 s, cannot go wrong).** First the child sees and hears the thing *outside* Olga: a sound belongs to a thing. In ms:
- 0-700 puppy (or whoever was dealt) plays its thing through one full signature, loud and clear: the ball hops, *squeak, squeak, squeak*. (Clock and kettle carry on until the gulp cuts them off.) Olga's head sneaks in from the left, eyes on the ball. 700-900 she stops above it and glances at the sky, as if she had come for the view. 900 **GULP** (`pop`). A touch anywhere before that brings the gulp forward to that very moment, and all that follows with it: an impatient child simply causes it.
- 1000 "Olga gulped the ball! Push it up!" 1100-1700 the lump slides **down** the neck, bow tie whirling, and plops into the bottom place. She whistles. Puppy looks at its empty paws, then at Olga, and its bubble pops up. **Playable at 1700:** one lump, nothing to compare, so Tipi may talk over it.
- **What comes next:** 0-700 *putt... putt* from her belly, a grey smoke ring leaves her beak, and she shoots into `hide`. At 700 and 1000 *bloop, bloop*: two new bumps rise in the feathers. "Olga! What else?" With the second bloop the next friend walks in, and round 2 is playable. Only then does **the farmer** set out: slowly, for about 4 s, a small figure with a big key strolls along the field behind them, right past the tractor-shaped patch without noticing it, looks under a flowerpot, and wanders back to the waiting place next to the patch. The farmer makes no sound and nothing else moves back there, so there is all the time in the world to notice.

**Round 2, "Whose noise is that?" (30 s).** Two lumps, two very different sounds, two friends one after the other (order random). New: choosing. After the first return one lump is left, so the round ends with a sure win. **What comes next** has the same pattern: 0-700 *putt-putt-putt*, her whole belly rattles and her feet dance by themselves until she crosses her legs. "What was that noise?" Three bumps rise at 700, 850 and 1000, the next friend walks in, and while round 3 is already playable the farmer strolls by and looks inside a bucket.

**Round 3, "Big bell, tiny bell" (40 s).** Three lumps: cowbell, tiny bell, and one known kind of noise. The first request is always one of the bells, so all three are still in there. New: low and high. Everything says it: the cow is huge, moos deep and swings slowly, and the picture fills the bubble; the chick is as big as the cow's nose, peeps, and its picture is a third of the size.
- **What comes next is the big clue, and the child sets it off.** By 1600 the farmer stands at the waiting place *beside* the tractor-shaped patch, whose whole outline is in view. Now the key goes up (`ding`), held high above the hat. The farmer bounces on tiptoe, waiting. **Playable:** "Press the key!" The child presses it: *beep-beep!* Olga's belly lights up from inside, twice. **There is time to dare:** as long as the key is up it glints, jumps and jingles every 2 s. After 4 s without a touch comes `kit.showHint()` (it exists, though KIT.md doesn't list it). Only when the key has been up for 9 s does the farmer press it alone, because the joke belongs to the child. **It is one picture three times:** here, in round 5 and in the finale the key is held up the same way and in the same size, however small the farmer is (section 7).

**Round 4, "Hic!" (40 s).** In ms after the child's press:
- 300-600 every head turns to Olga, who studies a cloud; the farmer looks at the key and shrugs. 600-1400 the six friends answer the beep: they all play their things at once, a glorious racket. It is too much for Olga. Her eyes go huge.
- 1400, 1750, 2100: the neck snakes over and *gulp, gulp, gulp*, three things are gone again: one close pair (cowbell + tiny bell, or clock + bicycle bell) and one other. Her cheeks are as fat as a hamster's. "Olga! Not again!" The friends fall about laughing (`giggle` at six pitches).
- During the third gulp the first friend hops down from the cart (2100-2700). At 2400 its bubble is up, and so is Olga's neck: the three lumps run down it like beads on a string, 150 ms apart, bow tie whirling. The first lands in her belly at 3000 and can be played, the last at 3300, and then the friend calls.
- **Hiccups.** Warning 450 ms (shoulders up, eyes wide, a rising "hhh"), then *HIC!* (`squeak` pitch .6 + `pop`): she jumps 40, and every lump leaps in an arc (120 high, 600 ms, `bubble` each) to a different place, using the empty ones. Cart and friends bounce along. They come after the first and the second request, 400 ms after the landing, so all lumps lie still again at 1450. With the first one Tipi says "Hiccups! Listen again!", and the next friend's call waits for her. So a jump always comes before the listening, never after it: remembering from the last request no longer works, but what a child finds out for this one stays true until a lump is pushed. If a finger is on Olga or a lump is in the neck, the hiccup waits; once the friend calls it is dropped.

**Round 5, "Push!" (15 s).** During the last happy moment and the cheer the farmer walks right up to the front. At 1600 the farmer is sitting there on the ground, sad, the key held up over the hat, with a bubble that shows a tractor, chugging. **Playable:** "Press the key again!" The child presses it, with the same time and help as after round 3. In ms after it: 0-600 *beep-beep*, lights. 600-1000 everybody looks at Olga. 1000-1700 she looks at the child, for the first time in the game, and nods, very small. 1700-2700 her belly swells, creaking, and pushing counts from 1700: one lump, r 150, body 1.18 wide and 1.2 high (1.12 wide in portrait), *putt-putt-putt* so strongly that her head nods along.
- At 1700 "Everybody push! Push, push, push!" Any upward swipe on Olga moves it `.42` times as far as the finger; it **never slips back**; moving down does nothing; a plain poke gives 22 units. That makes 3 or 4 good swipes.
- With each push: the "wooOOP" lower and rougher (`sawtooth` from 180 Hz, vol .1), the friends lean and shout "hup!" (`mouth`, six pitches), her feet dig in, the engine gets clearer and faster. In the neck the outline is a tractor: half-widths left/right along 220 units: 30/35, 45/40, 60/40, 85/45, 88/70, 60/85, 30/60. At the bow tie it jams. The bow tie stretches to 1.6, creaking. One more push (120 units of swipe, or 3 pokes): *PING!* it spins off into the sky. Dot five.

**Finale (30 s).**

| ms after the ping | what happens |
|---|---|
| 0-700 | She breathes in: neck thick, eyes like plates. All sound stops. The friends hold on to their hats and to each other. A touch makes the nearest one grip its hat tighter, `rustle` vol .15. |
| 700-2700 | **The longest burp in the world.** Everything leans 12° to the right, clouds are blown off the picture, 30 feathers fly, the barn door flaps, rooster's nightcap takes off and lands on the cow, and the farmer, still sitting, slides backwards over the grass and has arrived at the waiting place by 2000, clear of the patch. Every touch now adds an extra "bip". At 1100 the tractor shoots out of her tiny beak, turns once in the air and grows to full size... |
| 2300 | ...and lands right next to the farmer, *exactly* in the tractor-shaped patch, like a puzzle piece: `thud` x2, dust. Engine off, *pff*. "A whole tractor!" The farmer hops in and, at 2700, hugs the wheel. Olga, thin as a feather duster (body .82), puts the bow tie, which has just come down on her head, straight. Tiny voice: "ex-cuse me." |
| 3300 | The farmer stands up in the cab and proudly holds the key up over the roof. `ding`, it glints. Olga's pupils slide to it. Oh no. **Playable: the key.** At 3800 "Quick! Press the key!" Every second from 4300 on her neck creeps closer in one small guilty step (15, 30, 45, 60% of the way from `up` to `reach`), and after each she freezes and studies the sky. After 3 s without a touch comes the hand, so there are 2 s left to copy it. |
| the child touches the key | Olga's beak gets there first: neck right across the farm 250, *gulp*, back 250, a small lump jingles down 600, then 500 of silence with all eyes on Olga. She whistles. A touch on the key before 3800 makes it jingle at once and counts: the snatch comes at 3800, and Tipi's line is dropped. If the key is still untouched at 8300, Olga can't hold out any longer and takes it all by herself. From the snatch to the whistle every touch gives a small `rustle`. |
| then | **Playable: her belly.** After 1.5 s without a touch: "Olga! Where is the key?" The poke: *jingle, beep-beep!* The tractor starts by itself, rolls down to the hay cart and hitches on, *clonk* (900). "Olga! You gulped the key!" Everybody hops aboard, and the picture changes to the ride (900). A touch in these 1.8 s: the nearest friend gives **a small hop with a `squeak`**. |

- **The ride: the child drives with Olga's tummy.** She sits on the hay with the hiccups. "Poke her tummy! Make it go!" But every touch counts, wherever it lands, and is at once the full *hic, jingle, beep-beep!*, everyone bounces 30 and lands a little apart, and the tractor lurches forward, also when it is already at top speed. Speed +600 per poke, at most 700, fading with a time constant of 1.2 s, over 4800 units: 7 s for a masher, 10 s at one poke a second, 14 s at one every two. After 3 s without a poke she hiccups by herself, so it never takes more than 20 s. With the pokes the friends play their things in turn, one every 500 ms at most, so each is heard; touch a friend, and it is that friend's turn. A rattling heap of noise, on purpose not a tune. The sky turns to evening gold and the sun sinks with the *distance*, not with time. The road ends on a hilltop, and there comes the last joke (section 6).

## 5. When a child needs a hand
**A child who only pokes** (it is fun, so it will happen).
- **Round 1:** until the first lump has come out, every poke also makes it spring 60 units up its track towards the neck and drop back (300 ms), while Olga's beak opens a crack: *that* way. After every third poke without a slide comes `kit.showHint()`, 500 ms after the finger lifts if no new touch has come (every touch hides the hand).
- **From round 2 on** the child knows the slide, and a hand on the right lump would only give the answer away to a child who listens to everything twice. So help grows slowly, counted per request: "Olga gives herself away" (below) after the seventh poke, the hand only after the tenth, and every tenth after that. When the kit shows the hand by itself, it teaches listening first (section 10).

**When a try doesn't fit.** There is no buzzer: a wrong lump gives a burp, a joke and the answer to "so *that* is what it was" (3.0 s; pokes work meanwhile).
1. BURP, and the thing flies to the friend, who politely tries it on (650 ms).
2. It plays its true sound and the friend's **whole body does that signature**: a cow shivering like an alarm clock, a rooster swelling like a kettle (1000 ms). Two specials: the big cowbell drops right over the chick, and a bell with two feet walks in a circle going *tonk*; the tiny bell hangs on the enormous cow, who looks for it cross-eyed.
3. The friend looks at the child and shakes its head, smiling (500 ms). "That's Piggy's kettle!"
4. Olga can't resist: *gulp*, and it slides back to its place (850 ms). Only now `kit.sfx('boing', {vol: .5, pitch: .85})`, and the game counts the try, **per request**; 700 ms after the second one comes `kit.showHint()`. Then the friend calls again. (No `kit.miss()`: it counts across requests, so one try for the cow and one for the chick would bring out the hand.)

| tries that didn't fit, in this request | help |
|---|---|
| any | that lump now shows its thing as a faint shape through the feathers (opacity .35) for the rest of the round. The try itself taught something, and there is one fewer to choose from |
| 1 (or 7 pokes) | Olga gives herself away: touch the right lump and she freezes, eyes sideways, a drop of sweat on her forehead; touch another and she smiles smugly |
| 2 | the right lump shows its shape too (opacity .55) and plays its sound and wobble every 3 s in turn with the friend; the hand slides it up the neck |

## 6. Surprises, and what changes between plays
1. The tractor, honest from the first second: patch, tyre tracks that end under Olga, putt-putt, smoke, headlights. Many children will know before anyone says it, and will shout it. 2. The key: the child presses it and Olga beeps, presses it again, and the third time Olga is quicker. 3. She steals everything back in round 4. 4. The last joke, a different one three plays running.

**Shuffled every play:** who is in round 1, 2 and 3, order of requests, which lump is where, which three are stolen again, hiccup jumps, where the farmer looks (two of: flowerpot, bucket, under one small daisy, inside the straw hat).

**Three endings in turn:** `visit % 3`, where `visit = kit.load('visit', FIRST_VISIT)`, saved as `visit + 1` at the start, and `const FIRST_VISIT = 0` on top. On the hilltop everyone climbs down (900) and stands still to admire the sunset, Olga most elegantly of all. Silence. For the first 600 ms a poke only makes her belly quiver, `rustle` vol .15: she is holding it in, and a masher gets a beat of silence too. After that **the child's poke is the punchline**; without one it comes by itself.

| | the yard, all game long | on the hilltop | the poke |
|---|---|---|---|
| 0 | | only the silence | Anywhere, or by itself after 2.5 s: *Hic. Beep-beep.* The tractor drives off out of the picture on its own, with the farmer running after it. |
| 1 | No barn. In its place is a barn-shaped bare patch, and nobody says a word about it. (It is empty: in this ending no animal is ever in or at the barn.) | There sits **Helga**, Olga's sister (same rig, lagoon bow tie, body 1.35 wide), whistling at the sky, with a square bulge, a pointed roof under the feathers and a weathercock sticking out. After 1.5 s of silence: "Helga! What have you got?" | Helga, or by itself after 6 s: *creeeak* goes a barn door inside, and a little window lights up. "Helga! Is that the barn?" A poke on Olga: she points at Helga with her beak. |
| 2 | Whenever Olga whistles, she peeks at the sun. | Then her neck reaches up, and up, and up (1200). *Gulp.* The sky turns a soft evening blue, `mix(ocean.light, grape.light, .4)`, never dark. The lump slides down (800), and her belly glows warm gold through the feathers onto everybody's faces. She whistles. "Olga! Not the sun!" | Her belly, or by itself after 6 s: BURP (`cowbell`), and the sun pops back into the sky. `ding`. Rooster crows as if it were morning. |

The punchline takes 1.5 s at most. Then everyone slowly turns to look at Olga (600), who shoots into `hide` (700; in 1 both sisters do, side by side). "Excuse me, Olga!" (not in 1), 900 ms, `kit.win()`. From the climb-down to `kit.win()`, every touch that has no answer of its own here gives the nearest friend the small hop with a `squeak`.

## 7. Layout (stage units)
| | landscape 1200 x 800 | portrait 800 x 1200 |
|---|---|---|
| horizon / yard edge | y 300 / 530 | y 400 / 660 |
| Olga, middle of body (rx x ry); feet 245 below | 340, 550 (250 x 165); y 795 | 285, 750 (245 x 165); y 995 |
| lumps: left, bottom, right | 155,555 · 340,650 · 525,555 | 100,755 · 285,850 · 470,755 |
| bow tie / head / beak tip | 512,239 / 575,95 / 683,101 | 405,376 / 435,190 / 543,196 |
| friend asking, and the farmer in round 5 (feet) | 735, 770 | 670, 985 |
| bubble (r 90) | 780, 320 | 625, 650 |
| hay cart, middle (w) | 1010, 690 (350) | 400, 1140 (740, in the foreground) |
| seats 1-6 (feet, scale .5) | x 890 1010 1130 at y 645, then the same at y 565 | x 100 + 120 i at y 1110 |
| tractor patch, and the tractor in it (210 x 140) | 975, 390 | 590, 480 |
| barn, or its patch | 85, 220 (230 x 220) | 110, 330 (220 x 210) |
| farmer's stroll (feet, scale .6); what the farmer looks under (45 tall, just below the patch) | in from the right edge at y 480, turns round at x 925; 890,510 | the same at y 555, x 560; 510,600 |
| farmer's waiting place (feet, scale .6) · middle of the key there | 1120,480 · 1120,290 | 730,555 · 730,365 |
| middle of the key in the finale | 960, 245 | 590, 345 |
| sun · clouds | 1090,90 · 300,80 and 830,110 | 690,100 · 130,120 and 560,200 |

- **The ride** is one group with its origin on the ground: at 645,745 scale 1, or 440,930 scale .68. In its units: cart bed x -530 to 130 at y -135, hay to y -225, wheels r 55 at -420 and 20; Olga (scale .7) at -380,-300; friends (scale .5) at x -120, -25, 70, feet y -185 in front, -245 behind; tractor x 195 to 495, big wheel r 75 at 250,-75, small wheel r 48 at 445,-48, farmer in the cab at 280,-230. The world scrolls past underneath in three strips (speeds .15, .5, 1; each repeats every 1800).
- **The hilltop:** Olga (scale .7) at 250,545 or 230,800, feet y 716 or 971. Helga at 670,545 scale .7, or 590,824 scale .6. Sun r 85 at 1040,230 or 600,230, clear of both heads. The ride group stands behind them on the crest of the hill, at 860,560 scale .5, or 560,790 scale .4. Friends (scale .55) in a row in front: feet x 480 + 125 i, y 760, or x 100 + 120 i, y 1090.
- **Legs:** 80 units of them show at rest, and 47 when the tractor swells her in round 5. Four gags need them (dancing, crossing, hopping, digging in), so nothing stands in front of them.
- **Touch.** A lump is caught within 120 of its centre, nearest wins (they are 208 or more apart); a parked lump within 120 too. For the tractor and on the hilltop, all of Olga (or Helga) counts, never less than r 130; on the ride, the whole picture. The cart is one touch area, a transparent box in its art (360 x 300 around 1010,620, or 740 x 190 around 400,1095): seated friends are drawn inside its sprite without taps of their own, and the one nearest to the finger answers.
- **The farmer and the key** are one `kit.tap` sprite, feet on 0,0. The key is always drawn 140 x 64 on the stage (its group is scaled by 1 / the farmer's scale). While strolling, the farmer carries it upright at one side like a broom. Held up, it lies across, just above the hat, its middle 190 above the feet (so at 735,580 or 670,795 in round 5): that fits both the farmer standing at scale .6 and sitting at scale 1. Two transparent boxes in the art: a small one around the body (220 x 240 in the art), and, shown only while the key is up, a big one around farmer *and* key: 260 x 282 on the stage, from the feet to 60 above the key, with 60 to spare on both sides of it. As long as the key is up, the farmer is in `front()`, so neither neck nor bubble takes a touch meant for it. In the finale the key is a sprite of its own in layer `front`, `hit` 130, so the creeping neck never covers it.
- **Input rules.** Olga uses the game's single `kit.pointer`. Do not use `kit.drag` for lumps: it moves freely instead of along the neck, and shows the hint hand after every poke. Everything else is `kit.tap`, with a transparent 4200 x 4200 ground sprite at the back of layer `back` that also has a tap: a palm resting on the grass is then a harmless tap and can't take the pointer. Olga's sprite has no tap handler; it gets an invisible grip shape (body + 40, neck 150 wide) so that near misses reach the pointer.
- **Turning the screen.** Lumps are stored as place + `u`, friends as role ("asking", "seat 3"), so every position is recomputed; a slide in progress is dropped where it is. Layers: background (sky, two hills, field with fence and tyre tracks) · `back` (ground tap, sun, clouds, barn, patch) · `main` (farmer, cart, seated friends, Olga, asking friend, bubble; in portrait the cart comes last; `front()` for the farmer when the key goes up, `back()` after round 3's press and when the burp blows) · `front` (flying thing, feathers, the finale's key).

## 8. Art
| thing | shapes and colours | moving parts |
|---|---|---|
| Olga | body ellipse `ink.light`, shade `ink.base` lower right, 9 scalloped feather arcs in `mix(ink.light, stone, .4)`; 3 tail plumes `snow`; near wing `ink.base` with a `snow` fringe, pivot 60,-60; neck, head and two long legs with knobbly knees `berry.light`, shade `mix(berry.light, berry.base, .35)`; three-hair tuft; beak `tangerine`, two halves; three lashes per eye; bow tie: two fat rounded triangles 46 long, `coral`, white dots, knot r 13 `coral.shade` | neck, eyes, beak, wing, plumes, legs, lumps, sweat drop; the bow tie spins, stretches, flies off |
| puppy | `sand` with one `cocoa` ear and eye patch, head as big as the body, tongue | ears flop; happy: ball lands on its nose |
| rooster | `tangerine` ball body, `coral` comb, fan tail in `lagoon` and `leaf`; striped `grape` nightcap, half-shut lids (he has overslept) | cap; happy: cap flies up, eyes ping open, he crows |
| pig | `coral.light` pear, big snout, holding an empty teacup | ears; happy: pours, sips, pinky out |
| duck | `snow` with `sun` beak and a `leaf` helmet, on a red tricycle with an empty handlebar | legs pedal; happy: rides one circle |
| cow | 230 tall, 210 wide, `snow` with `cocoa` blotches, tiny horns, empty `coral` collar | jaw chews sideways; happy: swings her chin, proud |
| chick | 100 tall, `sun` ball, three-feather tuft, empty ribbon | jumps at each "ting" |
| farmer | 240 tall, 150 when sitting, body 100 wide (so it stands clear of the patch); `sand` straw hat, 150 wide, down over the eyes, round nose, `ocean` dungarees, `coral` wellies | arms, key; never speaks, only shrugs |
| things (about 150 wide at scale 1) | ball `coral` with a `sun` star · clock `lagoon`, two domes on top, a white dial with two hands and no numbers · kettle `ocean`, `cocoa` handle, steam · bicycle bell `stone` dome with a thumb lever · cowbell `sun.shade`, wide mouth, clapper · tiny bell the same shape in `sun.light`, .38 of the size, ribbon `berry` · key `sun`, heart-shaped grip | each plays its signature |
| tractor / its patch | `coral` bonnet and cab, `sun` wheel hubs, `ink` tyres with fat treads, chimney with smoke rings, two round headlights: plain lamps without pupils / its exact outline in `mix(cocoa.light, sand, .5)` on the green field, dashed grass edge; two rows of tyre marks curving down to Olga's feet | wheels, smoke, lights / dust |
| cart / barn / Helga | `cocoa.light` planks, `sun` hay in tufts, spare pitch: width parameter 350 or 740 / `coral` mixed 45% towards the sky, white door cross, weathercock / Olga's rig with colours and bulge as parameters | wheels / door / window light |

**Olga only swallows things, and things have no faces.** That goes for the tractor, and for the sun, which is a plain disc with short rays in every scene. Friends are 200 tall, standing on 0,0. Each has `slot` (where its thing goes) and `hat` (where a thing that isn't its own is tried on). Before the return, the empty place must be easy to see: empty paws, cup, handlebar, collar. Field and barn stay pale (30-45% towards the sky colour), so Olga's dark body and her lumps are the strongest contrast in the picture.

## 9. Voice and sounds
`LINES`, all by Tipi, 8 words at most, no words in capitals (some voices spell those out). Names: ball, clock, kettle, bike bell, big bell, tiny bell; owners: Puppy, Rooster, Piggy, Duck, Cow, Chick. The friend's mouth makes the noise; Tipi only says what to do.

**Tasks** are set with `kit.instruction`, because the voice button repeats the last one and must name what the child can do *now*:
- Round 1: "Olga gulped the {thing}! Push it up!" Requests, short: "Find Puppy's ball!" · "Find Rooster's clock!" · "Find Piggy's kettle!" · "Find Duck's bike bell!" · "Find Cow's big bell!" · "Find Chick's tiny bell!"
- Requests, full, only for the first one of round 2 and for the two bells in round 3: "Puppy's ball squeaks. Find it!" · "Rooster's clock rings. Find it!" · "Piggy's kettle whistles. Find it!" · "Duck's bell goes ding-dong. Find it!" · "Cow's big bell sings low. Find it!" · "Chick's tiny bell sings high. Find it!"
- The key, once Tipi's praise has ended, and not if the child was quicker: "Press the key!" · "Press the key again!" · "Quick! Press the key!" Then "Olga! Where is the key?", set without a sound (section 4, step 3) while she whistles and spoken after 1.5 s without a touch.
- "Everybody push! Push, push, push!" when the belly swells. "Poke her tummy! Make it go!" when the ride starts; it stays for the hilltop in endings 0 and 2. "Helga! What have you got?" in ending 1, after 1.5 s of silence.

**Comments** are only said:
- Once a round, after a burp, in rounds 2 to 4: "Well! Excuse me, Olga!" · after the big bell "Olga! That was a big one!" · after the tiny bell "Such a tiny burp!" · no fit "That's {owner}'s {thing}!", after two "Listen to this one!"
- Between and at the end: "Olga! What else?" · "What was that noise?" · "Olga! Not again!" · "Hiccups! Listen again!" · "A whole tractor!" · "Olga! You gulped the key!" · "Excuse me, Olga!" · "Helga! Is that the barn?" · "Olga! Not the sun!" `kit.cheer` texts, rounds 1 to 4, short because the story goes on at once: "Excuse me, Olga!" · "You heard every one!" · "Low and high!" · "Hiccups and all!"

Own synths (`sounds.js`), all through `kit.synth`; every item sound takes `{clear, vol}`, every call returns `{stop()}` with an 80 ms fade:
- `burp({f, ms})`: sawtooth at f with pitch jitter ±8%, up 15% then down 30%; volume chopped at 18-28 Hz between .3 and 1; bandpass 500 to 300 Hz (Q 3) plus a lowpass at 900. Tiny bell 420 Hz/120 ms · bicycle bell 300/250 · ball 240/300 then a `squeak` · clock 190/450, chopped at 40 Hz · kettle 160/500 + hiss · cowbell 110/700 · tractor 62 down to 45, 2000 ms, + `drum` at both ends.
- `mouth(notes)`: sawtooth through bandpasses gliding 700 to 1100 and 1200 to 2400 Hz, "wa"-like. On each item's own beats at: cow 250 · rooster 500 rolled at 22 Hz · pig 400 to 900 · duck 700, 560 · puppy 600 to 900 · chick 900. Low stays low, high stays high. `creak`: triangle 280 to 420 Hz, vibrato 14 Hz, 600 ms. `hhh`: noise, highpass 1500 rising, 400 ms. No melody anywhere, no rhythm loop.

## 10. `nextMove`
| state | returns |
|---|---|
| **a request is on** (bubble up, neck free, no hiccup on its way, at least one lump lying still), there are two lumps or more, and one that lies still hasn't been poked in this request; and it has had fewer than ten pokes and fewer than two tries that didn't fit | `{ tap: centre of that lump }` |
| a request is on, otherwise | `{ path }`: from the right lump's centre along its own track to u = .80, a point every .05. If it is parked: from where it is to u = .95, so that the push is long enough to be a slide |
| the key is up: after round 3, in round 5, and in the finale from 3300 until it is touched | `{ tap: the middle of the key }` |
| round 5, from the moment her belly swells | `{ path: [tractor lump centre, 330 units further up the track in steps of 60] }`, clamped inside the safe box, again and again |
| key gulped (from the whistle), the whole ride, hilltop (in ending 2 once the sun is in her belly) | `{ tap: centre of Olga's belly }`, moving with her bounces; on the hilltop in ending 1 `{ tap: Helga }` |
| everything else: the opening before 1700, past the bow tie, flight, try-on, gulping, hiccup warning and jump, burp, after the punchline | null |

**Budget: never more than 4.5 s from the moment a lump passes the bow tie to the next move.** In seconds: next request 2.2 · with a hiccup 2.6 · round 1 to 2, and 2 to 3, 4.0 · round 3 or 4 to the farmer's key 2.7 · a try that didn't fit 3.5. After the child's own touch: farmer's key to round 4 3.0, to pushing 1.7 · PING to the key 3.3 · key to belly 1.7, or 2.2 after an early touch · belly to ride 1.8. End of the ride to the hilltop poke 1.5 (ending 2: 3.5) · punchline to `kit.win()` 3.7. The "longest wait" that `play.mjs` prints must stay at 4.5 or less in every view.

## 11. Menu icon
`lagoon.light` sky, `lime` ground. Olga's neck comes up from her round dark body at the bottom edge and fills the picture, with one huge bulge in the middle, the coral bow tie on top of it tilted in mid-spin with two motion arcs, cheeks full, beak shut tight, eyes enormous and looking sideways.

## 12. Session length
The times in section 4 plus 12 s for cheers and what comes between: about **3:00**. A quick child 2:20, one who plays the neck like a trombone 4:30.

**Build order:** 1. `olga.js`: neck, one lump, poke, slide, burp. Don't go on until sliding it up and down with no goal is fun on a tablet. 2. `items.js` (art, `SIG`) and `sounds.js`. 3. One friend, request, return, try-on. 4. Rounds 2-4, hiccups. 5. Tractor, burp, landing. 6. `ride.js`. 7. The three endings last; they reuse the rig, `reach` and the headlight glow.
**Check by hand, in both orientations:** a 300-unit swipe straight up from each of the three places, also when it starts 60 units beside the lump, brings the thing out; pulling a parked lump straight down brings it all the way home; seven sloppy pokes (200 ms, 50 units upward) leave a lump where it was, also one parked just under the bow tie. Park a lump, then push another: the first rolls home, the second goes on. Swipe two lumps up during a try-on: at every moment the belly shows as many separate, pokable bulges as there are resting lumps, and exactly one, the last pushed, waits at P0 and then goes on by itself. A finger 60 beside or above the key presses it. A child who only pokes sees the hand after the third poke in round 1, but not before the tenth later. **Check in the screenshots:** do the lumps read as bulges *in* her, not balls in front of her? Does the patch say "tractor" at phone size? Is the neck smooth with a lump in the lower bend, with three on a string, and in `hide` and `reach`? In portrait, are both feet in view in every pose, and does the farmer stroll by clear of the bubble? Is the whole outline of the patch in view while the key is up, and does the tractor land beside the farmer? **Play once with the sound off** and match by wobble alone, and once with eyes on the ceiling, by ear alone: cowbell/tiny bell, clock/bicycle bell, clock/tiny bell, bicycle bell/cowbell and ball/tiny bell must be obvious both ways, also poked while parked in the neck, and the tractor's putt-putt clearly heard, at `clear` = 0 through a phone speaker. Run `play.mjs --full` with `FIRST_VISIT` 0, 1 and 2.
