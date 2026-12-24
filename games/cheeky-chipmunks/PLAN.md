# Cheeky Chipmunks: plan

`game.json`: `{ "id": "cheeky-chipmunks", "title": "Cheeky Chipmunks", "land": "forest", "lane": "memory", "say": "Cheeky Chipmunks!", "skill": "Remembering where things went" }`

## 1. Pitch and skill

It keeps raining on Mr. Crumpet's tea party, so the chipmunks keep his things dry the only way they know: in their cheeks. The child pokes each thing to get it slurped up, then remembers which cheek to poke when the very old, slightly deaf tortoise wants his cup back; poke another cheek and he happily sips tea from a boot. All the while the smallest chipmunk, Nub, refuses to open one enormous, warm, glowing cheek, and at the end PTOO! out shoots the SUN.

**Skill:** remembering where 2, then 3, then 4 things went, and following a thing when its holder moves. The game models three real memory tricks and then takes them away: *look* (round 1), *say the names* (rounds 2 and 3), *follow the face* (round 3). In round 4 the child does it alone.
**The joke that carries the session:** the child works out what is in Nub's cheek long before anyone in the story does.

## 2. The characters

**Nub**, the hero. Smallest of four siblings, stubborn, secretive, very proud. Silhouette: a tiny head with a tuft, attached to a ball bigger than Nub. Leans sideways under the weight. Two huge mitten paws carry the cheek from below, always ready to clamp over it. Nub never speaks, only "mm-mm!". The secret is kind: Nub stashed the sun *to keep it dry*, and has not noticed that this is why it rains. (It is having a cosy nap in there. All words are about keeping and hiding, never eating.)
- Poked before the finale, Nub always refuses, cycling through four reactions (about 700 ms each; a new poke starts the next one). The first Nub poke in the rain also makes Tipi wonder aloud (section 9).
  1. Paws clamp over the cheek, head shakes ±12° three times, "mm-mm!", light leaks between the fingers.
  2. Turns the head away, one eye peeks back.
  3. Looks up at the sky and "whistles": no tune, just two puffs of steam.
  4. *Hic!* One golden spark escapes from the mouth, everyone looks, Nub sucks it back in and claps both paws on.
- Every poke also gives a cosy hum and a **pulse of warm light**: halo ×1.5 for 500 ms, `.sunny` sky opacity flashes to .10/.15/.20/.28 (rounds 1 to 4), and raindrops within 300 units of Nub turn into small puffs. In grey rain this is the best button on the screen.
- While a wish is open, every refusal ends by sending the child on: for 500 ms the eyes and one raised mitten point along the row of siblings (in round 1 straight at the hopping cheek). "Not me. Them!"

**The siblings** do the everyday stashing. Same family, three silhouettes and three squeaks:
- **Twig** (pitch 1.0): tall thin head, oak-leaf hat, thin tail straight up. Slurps politely, pinky out.
- **Biscuit** (pitch .75): wide round head, chunky scarf, puffball tail. Slurps with a big "glomp".
- **Zig** (pitch 1.35): one folded ear, gap tooth, tail with a sharp zigzag kink. Slurps like a vacuum cleaner, whole body stretching toward the thing.

**Mr. Crumpet**, the host: a very old tortoise with a tablecloth over his shell, serving tea off his own back. Delighted by everything. Odd detail: he uses a pink foxglove as an ear trumpet, and still reacts to every loud noise **one second late** (flower perks up, spectacles hop). He never notices he has been given the wrong thing until it misbehaves. He moves slowly, except when startled. He makes wordless old-man mumbles; Tipi does all the talking. He is the biggest thing on the screen, so what a poke does depends on what his head is doing, and it can never spoil a payoff:
- *At rest, no wish open* (rain, roll call, swap, between rounds, finale, free play): the head shoots into the shell, 500 ms, and pops out with spectacles crooked. If he is needed sooner, he comes out sooner.
- *Miming a wish:* never the shell. He mumbles and turns round to the siblings: the nudge of section 5.
- *Busy* (a thing in flight to him, a use, the double act, a joke, a turn, the cloth trick, the late "Oooh!"): only his spectacles hop and his flower perks up, with a quiet mumble. These move on their own sub-elements (section 8), so the pose and its timing are untouched. A thing he holds or wears counts as him.

## 3. The toy

One gesture: **poke** (`kit.tap`, never drag). A chipmunk is one sprite: a poke on cheek, face or body is the same poke.

**Slurp (poke a thing in the rain), 950 ms:** 0 thing pops, makes its own noise, Tipi names it. 0-150 the chosen chipmunk's mouth stretches ×2.6. 150-600 thing flies in an arc (height 140), spins 200°, shrinks to .25. 600 mouth snaps shut, face squashes. 600-950 cheek balloons 0 → radius 66 with `elastic`, rising rubber sound, *pop*. One slurp at a time; things poked meanwhile hop on the spot and are served next, so ten fast taps all count.

**PTOO (poke a full cheek when it is dry), 720 ms:** 0-120 cheek squashes flat (scale 1.25 × .6), eyes cross, mouth purses. 120 launch: thing bursts from the mouth growing .25 → 1, one full spin, arc height 260, 600 ms. The chipmunk rocks back 14° and wobbles to rest; the empty cheek flaps twice.

**Other pokes, all answered at once** (Nub and Mr. Crumpet: section 2; wish bubble: section 5):
- **Peek:** a full cheek with no wish open (rain, roll call, swap), or a wrong one in the first moments of a wish or during a joke (section 5). It will not come out, but the skin presses flat round the thing, so **its picture shows for 500 ms** (squeak, "mmf", then the thing's own noise, muffled). A child can check and re-check: rehearsal disguised as fun. A peek never pauses or restarts what is going on, and never counts as a try.
- Empty cheek: floppy raspberry, tongue flaps. Every third one ends in a hiccup that lifts the chipmunk 20 units.
- Party thing on the table when nothing is needed: pop + its own noise, and Mr. Crumpet's flower perks up a second late.
- Cloud: grumbles (`drum` pitch .5) and drops 6 extra drips. Puddle: `splash`, ring. Log: `thud`, a puff of moss. Bunting: wet slap in rain, flutter in sun. Flower buds: shake off three drops; when open, spin and chime.
- **Everywhere else** (sky, trees, grass, the edges outside the safe box): one `kit.pointer({ down })`, which the kit calls only when no sprite was hit. In rain a splat ring (`kit.ring`, ocean.light) and `bubble`; when dry a puff of leaves above the horizon or of grass below it (`kit.puff`) and `rustle`.

**The eight party things.** Each is a noise, a *proper use*, and a *way to misbehave*. When the wrong thing comes out, Mr. Crumpet does the **use of the thing he wanted** with **the thing he got**, and it answers with **its own misbehaviour**. 8 uses + 8 misbehaviours = 56 different jokes from 16 small animations. Every noise is over in about 500 ms, because the roll call plays them back to back.

| thing | noise | group | proper use (what he does when he wants it) | misbehaviour (when used as something else) |
|---|---|---|---|---|
| cup | clink: `ding` pitch 1.2 twice | mouth | sip: tilts it up, "sluuurp, aaah", steam curl | slops: 4 tea drops splash onto his nose |
| trumpet | `note` G4 then C5, brass | mouth | blows it: TOOT, he is very pleased | TOOTS by itself, his spectacles fly up and land back |
| cake | splat: `splash` pitch .6 | mouth | two polite bites (`munch`); a bite stays missing | squashes: SPLAT, blob of cream on whatever it touched |
| hat | `pop` pitch .7 + `rustle` | crown | wears it, tips his head | flops down over both eyes, he looks round for the light |
| umbrella | `whoosh` + `pop` pitch 1.4 | crown | balances it over his head although it has stopped raining | spins like a propeller and lifts his head 30 units |
| pillow | `rustle` + one short snore (synth, section 9; the kit's `snore` runs 1.6 s) | nap | lays his cheek on it, snores once, wakes up beaming | puffs out 6 feathers, he dozes off for 500 ms |
| phone | one brrring (synth) | ear | holds it to his foxglove, mumbles "mm-hm, mm-hm" | rings and shakes his whole head (±6° at 20 Hz) |
| boot | squelch: `bubble` pitch .5 twice | foot | lifts his foot, squelch, stamps | pours out a stream of water and a tiny surprised snail, which slides off |

The open umbrella stands on the table in the rain and gets *kept dry* like everything else. Nobody mentions it. Let the children notice.

## 4. Beat by beat

Progress: 5 dots = 4 rounds + finale. A confident child takes about 2 min 30 s, a typical one, with a few misses and a lot of Nub-poking, 3 to 4 min, the robot about 100 s of game time. Shuffle at the start: sibling seat order; the 8 things dealt as round 1 = 2 from {cup, cake, hat, boot}, round 2 = 3 others, round 3 = the last 3, round 4 = any 4 with at most two from one *group*. The 4 things not in round 4 come back in the finale.

**Opening (0 s, no cutscene).** It is already raining. Two things sit on the table, wet and wobbling, plinking as drops hit them. Two siblings sit with mouths wide open and tongues out, looking at the things. Nub sits at the end, cheek radius 85, faint glow. The third sibling is only a pair of ears behind the log. Tipi: "Rain! Poke the cup to keep it dry!" (names the leftmost thing, which hops every 1.5 s). Everything is pokeable from the first frame.

**Every round has the same three beats:**
1. *Rain:* poke all the things. Random empty sibling slurps each one. No time pressure: they only get wetter (droop 4%, drips).
2. *Dry spell:* the rain thins out in 500 ms, the cloud slides to the corner and shrinks to .55, still dripping one drop a second. The sky stays grey, gloom goes .22 → .10. No sun, ever. The roll call or swap, if the round has one, already runs while the cloud slides.
3. *Wishes:* a picture bubble pops up (350 ms) and Mr. Crumpet mimes the use with nothing in his grip: sips air, pats his bare head, wiggles a bare foot (repeats every 4 s). The right cheek pays off from the bubble's first frame: PTOO → proper use (1300 ms, ending in a slow happy figure of eight of the neck), thing hops to its table spot, next wish. He wishes for everything in the round, so the last one is always a sure success.

**Every remembered thing makes Nub's cheek grow 3.5 units (85 → 127 after 12 things) and pulse with light.** The happier the party, the brighter the glow, so the child's own remembering builds the finale.

| | Round 1: see it | Round 2: say it | Round 3: follow it | Round 4: hold on tight |
|---|---|---|---|---|
| siblings / things | 2 / 2 | 3 / 3 | 3 / 3 | 3 / 4 |
| new | the picture stays visible through the cheek (75%), and the right cheek hops in time with the bubble | cheeks are plain; **roll call** | roll call by shape, no picture; two siblings swap seats | no roll call; one sibling fills both cheeks; the first wish is for two things at once |
| rain | drizzle, 16 drops | 24 | 32 | 40, puddles biggest |
| clue at Nub | glow .25, halo r 150 | glow .45, halo 210; drops hiss to steam on the cheek | glow .65, halo 280; the flower beside Nub has opened; neighbour warms paws at the cheek | glow .85, halo 360; four flowers open and all three siblings lean towards the warmth |
| length (child) | 25-30 s | 38-48 s | 42-52 s | 45-60 s |

- **Roll call** (rounds 2 and 3). When the last cheek has popped full: "Who has what?" The rain thins out, and 850 ms later it goes left to right, **1050 ms per cheek**: at 0 the cheek jiggles and its thing plays its own noise; at 350 Tipi says its name. So the noise is heard first, the longest name ("Umbrella", 978 ms by the kit's estimate) ends before the next one begins. Each cheek also *shows* its thing (see each round), so the roll call works with no speech and with the volume at zero. 300 ms of quiet after the last name. Pokes give the picture peek throughout, so nobody only waits: the cheeks are the buttons.
- **Round 2.** The third sibling hops over the log onto the empty seat (500 ms) as the rain starts. In the roll call each picture glows through its cheek for 700 ms. Then the cheeks are plain. The first wish is never the thing slurped last.
- **Round 3.** No pictures in the roll call: as each cheek is called, its skin **bulges for 400 ms into the plain silhouette of the thing**, all in fur colour, like a cat under a blanket. The child has to know the trumpet by its shape. Then a fat drip lands *plop* on one sibling's head (300 ms), who leapfrogs over a neighbour (1000 ms, height 170, big wobbling cheeks) while the neighbour shuffles across: they have swapped seats. As the drip falls, Tipi: "Oh! Watch the faces!" The first wish is always in one of the two that moved. A child with no misses so far gets two swaps in a row instead of the roll call.
- **Round 4.** Three things go in as usual. When the child pokes the fourth, all three siblings try and only bulge: "mmf!". All eyes slide to Nub. Nub: "mm-mm!" (900 ms). So the sibling on the left-end seat sighs, stretches, and stuffs the *other* cheek too: one face, two balloons, eyes squeezed shut. **Wish order: pair, single, single.** So the child picks 2 out of 4 (then 1 of 3), then 1 of 2, and the last is sure: memory is needed until the final poke but one.
  - *The pair* is two things from different groups, exactly one of them in the double-stuffed face, so "which cheek?" is a real question. Poke them in any order. He keeps using the first (hat on) while its picture pops out of the bubble and the other picture grows. When the second arrives he performs the double act (hat on, foot in the boot; poses in section 8) for 900 ms, then both go to the table and the two single wishes follow.
  - *A wrong thing while two are wanted:* he does the use of the **first unfilled picture in the bubble**, reading left to right, and that picture jiggles. Whatever he already has on stays on.
- **Between rounds.** `kit.cheer(line)`; during it Mr. Crumpet peers at the sky, left, right, sighs. At 1.1 s his party trick: he whips the tablecloth and the old things fly off behind him with a clatter. At 1.6 s new ones drop from above and bounce as the cloud slides back; at 2.1 s they are pokeable and the next rain line plays. Those lines carry the mystery and the task in one breath ("Rain again? Where's the sun? Poke, poke, poke!"), so nothing has to be queued or dropped. After round 4 there is no cloth trick: that table stays set for the finale.

**Finale (about 37 s).** Nub can be poked at every moment of it; `nub.stage` decides what a poke does.
1. *Oh no.* The table is set and dry. At 0 the biggest, darkest cloud rolls over everything (800 ms, gloom .30, size and place in section 7), at 800 it pours and everything droops. "Oh no! Save the party!" Four rounds have taught the child what to do, so most will **poke the wet things, and discover that it no longer works** (900 ms): the thing hops with its noise, the nearest sibling not yet looking at Nub stretches for it, the worn-out cheek swells halfway and flops with a long raspberry, the thing plops back onto the table, and that sibling turns to look at Nub, whose cheek (radius 127) pulses: the brightest thing on screen. After three such pokes all are looking. Further pokes: the thing hops and all three point a paw at Nub.
   - *A child who waits* sees the same joke: at 2 s, or 1.5 s after the last poke on a thing, the remaining siblings try by themselves, 700 ms apart.
   - *A child already hammering Nub* gets an answer to every poke, but **for the first 1200 ms they do not advance `nub.stage`**: each one plays refusal 1 with a stronger light pulse (halo ×1.8) and turns all siblings to look. So the storm is always seen before it is solved.
   - When all are looking and `nub.stage` is still 0 (at 2.4 s or later): "Nub? What IS in that cheek? Poke it!"
2. From 1200 ms on, pokes on Nub count. *Poke 1:* radius 138, "mm-MM!", three rays shoot between the fingers, hum rises. *Poke 2:* radius 150, paws slip off, Nub rises on tiptoe squeaking like a balloon, one ray shoots straight up and punches a hole in the cloud, rain stops in that beam. Each takes 500 ms, during which more pokes wobble the cheek but do not count. Tipi says "Again!" only when a full second passes without the next poke, so it never talks over the storm.
3. *Poke 3:* 350 ms of total silence, rain frozen in the air, eyes huge (stop the hum and the rain sound; `kit.say(' ')` cuts off a line still being spoken). **PTOOOO!** The sun, fast asleep and bigger than Nub, shoots straight up, bonks the cloud from below ("oof", it goes white and tiny and drifts away) and settles in the sky, 1400 ms. It yawns, opens its eyes, beams. Nub spins round twice backwards and is suddenly skinny; pokes until it has landed make it wobble like a top.
4. *Everything dries (1500 ms, then `progress(5,5)`):* sky fades grey → blue, gloom → 0, steam puffs off each thing, each chipmunk and the shell, puddles shrink to nothing, flowers open in a wave outward from Nub (60 ms per 100 units), bunting flutters. "The SUN! It was in Nub's cheek!" ... "Nub was keeping it dry!"
5. *Clonk, toot, splat, brring,* while the child is already poking: the four things that flew off earlier fall from the sky, 300 ms apart, one on each chipmunk's head, and stay there (boot hat, cake hat...). Mr. Crumpet is still shivering in brilliant sunshine. Only then, the latest he has ever been, his flower perks up and he looks up: "Oooh!" (about 4.2 s after the sun lands).
6. *Free play* from the end of step 4: poke anything. The sun giggles and flashes its rays, chipmunks make the noise of whatever is on their head, flowers chime. An excited child is probably still hammering Nub, so every poke there gets the next of three proud answers: **chest puff** (chin up, `squeak`), **saggy-cheek flap** (raspberry), **giggle** with a hop. Nothing else can come out yet: the other cheek does not exist.
7. *The other cheek.* 1.5 s after the "Oooh!", and never earlier, `otherCheek` is created: a small shimmering bump grows on Nub's other side in 600 ms. "What's in the OTHER cheek?" The child is probably hammering Nub, so **for the first 1500 ms pokes on Nub do not open it**: each one is an *almost-hic* (the bump bulges and shimmers, Nub claps a paw on it, squeak). So the bump is seen and the question heard before the answer comes. After that, *poke Nub:* hic! (400 ms, bump and eyes swell), and out pops the MOON, in a nightcap, to the spot where the sun's cheek used to be (section 7). It stays there **1200 ms, counted from when it is fully out**, while everyone stares; a poke on it gets a giggle and a wobble. Then Nub slurps it straight back in (600 ms) and clamps both paws on. "Mm-mm!" 1500 ms later `kit.win()`. If Nub is not poked within 12 s of the bump appearing, it hiccups out by itself.

## 5. When a try doesn't fit, and how the game helps

There is no wrong sound and no "no". Poking another full cheek plays **the joke** (2.6 s in all): PTOO 720 ms → he uses it as the wished-for thing 500 ms → it misbehaves 600 ms → he looks at it, blinks, chuckles 200 ms → the *same* sibling slurps it back into the *same* cheek 600 ms. Its picture stays on that cheek for 2 s, then fades, and the bubble jiggles. So every miss says two true things: "the trumpet lives here" and "he still wants the cup". Tipi names the joke ("Tea from a trumpet?"), then the fact ("So that's where the trumpet is!").

- **The right cheek is never refused.** With no joke running it pays off at once, always. Poked *during* a joke it answers at once by **holding its breath**: the cheek puffs up ×1.15 with the stretch sound, the eyes go wide, and the whole chipmunk trembles, harder with every further poke. Nothing else in the game looks like this: "Yes! Me! Hurry up!" The joke then plays only to the end of the misbehaviour (1820 ms), and the right thing PTOOs while the wrong one is slurped home, so the two pass each other in the air. No look, blink or chuckle, no bubble jiggle, no peek phase, and no miss counted; the found line cuts off whatever the joke was still saying. Poked later than 1820 ms, it comes out straight away. A child who corrects after half a second waits 1.3 s, watching a cheek that is about to burst.
  - For the pair, either wanted thing holds its breath. If both do, they come out in the order they were poked, 400 ms apart.
  - If the wrong thing came from the same face (round 4), it is slurped in first and the right one follows as the mouth snaps shut, 600 ms later.
  - Everything else goes on as usual during a joke: other full cheeks peek, empty ones (the joke's own too) blow the raspberry.
- **A burst of pokes never turns into a miss by accident.** A child who is happily peeking when a bubble pops up has not seen the wish yet. So a wrong full cheek plays the joke only once the bubble has been *asking for 700 ms*; before that it is a plain peek. `wish.askedAt` is set each time the bubble starts to appear (every wish, not just the first), when the pair's bubble has shrunk to one picture (wrong cheeks also just peek while it shrinks), and when it jiggles after a joke.
- **Misses are counted per wish, by the game.** `kit.miss` adds up over a whole round, so one joke on wish A and one on wish B would give B away; this game never calls it. Each wish starts with `wish.misses = 0` (the pair is one wish). At the **end** of a full joke, when `nextMove` is valid again, `wish.misses++` and:
  - *1st:* `kit.sfx('boing', { vol: .5, pitch: .85 })` and `chip.shake()`. No hand.
  - *2nd and later:* the same, and the right cheek takes round 3's bulge, this time in full colour, and keeps it, jiggling every 1.2 s until poked, and `kit.showHint()` brings the hand (the call behind the voice button; it is on `kit` in `src/kit/index.js`). For the pair this is the first unfilled picture.
- **Two helps.** The *nudge* says where to look, the *show* gives more. Both run only while he is miming or turning; during a flight, a use or a joke the bubble just jiggles.
  - **Nudge:** the bubble jiggles, Tipi repeats the wish (unless it is still being said), Mr. Crumpet turns his head round to the siblings (section 8; a turn already running is not restarted) and their full cheeks jiggle once, left to right, 120 ms apart, without pictures.
  - **Show:** in round 1 `kit.showHint()`: there is nothing to remember yet, only one thing to learn, that it is the cheek you poke. In rounds 2 to 4 the *second look*: seat by seat every full cheek shows its picture for 500 ms with its noise. A poke on a full cheek ends it and counts as usual; one already running is not restarted. It calls `kit.thaw()` when it starts **and** when it ends: three or four pictures take 1.5 to 2 s, and without this the kit's 7 s hand would land on the answer in the middle of them.
- **A child who pokes the bubble.** The rain taught "poke the cup you see", so many will. Every poke is a nudge; from the **second** poke within one wish it is a nudge and a show.
- **A child who is busy but lost.** The biggest cheek, and the only glowing one, is Nub's, so many first pokes go there, or to the tortoise who is asking. `wish.wander` counts them: every poke on Nub, Mr. Crumpet, an empty cheek, a thing on the table or the scenery while a wish is open and nothing is in flight, in use or in a joke. The **4th** brings a nudge; the **8th**, and every 4th after it, a nudge and a show. A new wish, and any poke on a full cheek or the bubble, sets it back to 0. Whatever was poked still plays its own reaction to the end. Any touch hides the hand, so in round 1, once the count has reached 8, a pause of 1 s brings it back.
  - *In the rain* the same count runs for pokes that miss the wet things: on the 4th the things still on the table hop, left to right, and the siblings stretch their tongues at them; on the 8th, and every 4th after it, `kit.showHint()`. A poke on a wet thing sets it back to 0.
- **A child who touches nothing.** Every tap handler and the scenery hook first call one helper, `touched()`, which restarts the game's help clock. Every new wish and the end of every joke call it too, together with `kit.thaw()`, which restarts the kit's 7 s idle clock.
  - *Round 1:* the cheek with the wanted thing and the picture in the bubble hop together, 24 units high, every 1.5 s from the bubble's first frame until the poke (not during a joke). After **4 s** without a touch comes the show.
  - *Rounds 2 to 4* leave time to think: the second look after 6 s, once per silence. The kit's hand gives the answer 7 s after the last picture, 14 to 15 s in, and never during the pictures.
- **A child who can't hold it in mind yet** can peek in the rain, call up the pictures from the bubble, and learns a place from every miss, so the search shrinks to one. With 3 or more misses in the game so far, round 3's roll call shows pictures and its swap takes 1400 ms.

## 6. Surprises, and what changes between plays

- The retell: "He had the SUN in his cheek!" and, just when it seems over, "...and then the MOON!"
- Shuffled every time: which things, who holds what, seat order, who swaps, wish order, so different jokes each play.
- **Nub's other cheek** changes by visit (`kit.load('plays', 0)`): 1st the moon in a nightcap; 2nd a rainbow that springs out like a magician's scarf (500 ms) and is sucked back like spaghetti; 3rd a tiny snowman who waves; 4th a shooting star that zips one lap round the party (900 ms) and then hangs there twinkling; then random, never the same twice running. The bump hints at it: silver shimmer, coloured stripes, frosty breath, gold twinkle.
- From the 2nd play Tipi shares the secret with the child: "Shh, we know what's in there!" The fun moves from finding out to being in on it.

## 7. Layout (stage units)

Crumpet's local units: origin at the shell centre. Cheeks are always on the viewer's right; only the left-end seat ever uses the left cheek, so nothing overlaps.

| | landscape 1200×800 | portrait 800×1200 |
|---|---|---|
| cloud, raining / dry | (440, 30) w 560 / (60, 40) | (300, 50) w 560 / (60, 60) |
| cloud in the finale: centre, scale | (640, -30), 2.1: covers x 64-1172, underside y 170 | (400, 30), 1.4: covers x 16-755, underside y 163 |
| sun's bonk point, straight above Nub's cheek at r 150 | (1046, 290) | (475, 293) |
| Crumpet shell centre, scale | (440, 385), 1 | (278, 551), .84 |
| table things: centre y, scale | y 200, 1 | y 392, .9 |
| table spacing for 2 / 3 / 4, centred on the shell | 200 / 170 / 145 | 190 / 155 / 130 |
| Crumpet's head at rest | (865, 255) | (635, 442) |
| bubble, one wish / two | (1090, 115) r 105 / (1050, 110) 290×190 | (465, 210) r 108 / (420, 210) 290×190 |
| siblings' face centres, scale | (165 / 430 / 695, 545), 1 | (155 / 400 / 645, 745), .95 |
| log | x 40-1180, top y 650, height 110 | x 20-780, top y 845, height 95 |
| Nub's head, scale | (925, 600), 1, on the log | (330, 1010), 1.2, on a stump (centre 420, top y 1095, 420 wide) |
| sun at rest, radius | (1040, 130), 120 | (610, 170), 130 |
| the encore, fully out | (1090, 560) | (520, 985) |
| flower buds (first opens in round 3) | (1030,782) (70,785) (220,790) (380,782) (540,790) (700,784) (870,790) (1165,788) | (640,1150) (60,960) (700,960) (80,1120) (190,1175) (730,1050) (560,1180) (340,1185) |
| puddles | (300, 800) (950, 805) | (110, 1040) (700, 1130) |
| horizon of the grass | y 520 | y 640 |

- Nub's cheek centre in Nub's units: `x = min(55 + .65r, 265 - r)`, `y = -.25r`; Nub's lean: `rot = 6 + (r - 85) * .2`. This keeps the cheek inside the safe box up to r 150.
- **Nub's face stays in front of the cheek.** That formula brings the cheek's left edge to 11 units right of the face centre at r 127 and 35 left of it at r 150, right where the eyes are. So the draw order is: tail, body, face, **cheek (with core and rays), then muzzle, nose, mouth and eyes, then paws**, and the features are pushed left as it grows: `slide = min(26, (r - 85) * .45)`, applied to eyes and mouth. At r 150 one eye sits on the face and the other on the stretched skin, both whole.
- **The siblings' faces follow the same rule:** tail, body, face, cheekL, cheekR, **then muzzle (nose, mouth, teeth), then eyes**. A cheek reaches to 8 units from the centre of Twig's face, so without this half the mouth is gone. The muzzle is at most 34 either side of the centre, which is where the picture on Twig's cheek begins, and the eyes sit at y -36 (gap 52, r 10), above the picture's top edge at y -18.
- Nub's paws in Nub's units, from cheek centre c. Carrying: c + (-.45r, .8r) and c + (.35r, .85r). Clamped: c + (-.35r, .35r) and c + (.45r, .05r), which never reaches the eyes; the rays escape above the mittens and, as the cheek grows, between them. Pointing: `pawL` raised to (-58, -92) and turned to its target, clear of the neighbour's cheek in both orientations.
- Touch: things `hit: 72`; siblings `hit: 102` plus the cheek art itself (132 across; do not enlarge further, or a neighbour steals the cheek's edge); Nub `hit: 75` plus the cheek art (170 to 300 across), so Nub's circle ends at x 850 and leaves the right-end sibling's cheek alone; `otherCheek` carries its own transparent circle r 75 (the siblings' cheeks are empty by then); sun `hit: 130`; the encore `hit: 75`; bubble, flowers, puddles, cloud `hit` ≥ 65.
- **Decoration never takes a touch.** `pointer-events="none"` on all tails, on Nub's halo, rays and beam (the halo reaches r 360, in front of Mr. Crumpet), on every raindrop, on the pointing mitten, and on steam, feathers and cream. A poke there reaches the cheek, shell or cloud behind it. Tails must not hide a cheek either: the full cheek of the neighbour on the left ends 109 units from a sibling's face centre and 74 from Nub's, so tails rise behind the head within 100 units of the centre (Nub's stub within 70), no higher than y -170.
- **Which cheek of the double-stuffed face?** If only one is full, any poke means that one, except during a joke from this face: the cheek that is out keeps its own side, so hammering the wrong cheek never sets off the right one. If exactly one of the two holds a wanted thing, every poke up to 40 units past the face centre on the far side still means the wanted one. Otherwise `pt.x < chip.x` is the left one.
- Layers: back = cloud, rain, bunting, Crumpet, halo, beam; main = table things, log, siblings, Nub; front = things in flight, bubble, sun, encore, 12 of the raindrops.

## 8. Art list

- **Background:** two skies stacked, grey (stone.light → mix(lagoon.light, stone.light)) and `.sunny` (ocean.light → sand.light, opacity 0) for the crossfade. Far trees pale lagoon-grey, middle trees mix(leaf, stone, .45), grass mix(leaf, stone, .3) with a `.sunny` twin in leaf.light. A gloom rect (ink) over the background only, so characters stay vivid. Bleed to -1500…2700. No sun and no sun-coloured spot anywhere.
- **Bunting:** string between two trees with 9 flags (coral, lagoon, sun, berry; triangles and half circles). Poses: droopy, fluttering.
- **Cloud:** `kit.art.cloud(560)` in stone.light over stone.shade; turns snow in the finale. **Rain:** pool of slanted round-capped strokes (30×6, ocean.light at 70%) moved in one `kit.frame`.
- **Siblings** (origin = face centre): fur Twig cocoa.light, Biscuit mix(cocoa.light, tangerine.light), Zig mix(cocoa.base, stone.base, .3). Face half-sizes Twig 72×98, Biscuit 95×84, Zig 82×84. Two cream stripes with a cocoa.shade stripe between them from brow to crown. Pear body 120×95 below. Striped tails behind the head on the left, all between x -100 and the face: Twig's a thin upright stroke, Biscuit's a puffball (r 38) peeking over the shoulder, Zig's a zigzag with three hard bends. Twig's lime oak-leaf hat with stem; Biscuit's coral knitted scarf; Zig's folded ear.
  - Child sprites (`parent: chip`, no handlers), added in this order: `cheekL`, `cheekR` (circle r 66 in lighter fur, shade lower right, shine upper left, pink blush, `.pic` = the thing's art at scale .62), `muzzle` (cream, cocoa nose, two buck teeth, Zig one; the mouth has five poses: grin, open with tongue, pursed, raspberry, "mmf"), `eyes` (open, looking, wide, crossed, happy, squeezed). Cheek x offset ±74 / ±90 / ±82, y +22.
  - *Bulge* (round 3's roll call, second-miss help): the round cheek shrinks to r 40 and the thing's outline swells in its place at scale 1, 8 units further out, 100 ms in, 400 ms held, elastic back. Roll call: one flat fur colour with the shade tone offset to the lower right. Help: the thing's own colours.
- **Nub:** same family, darker cocoa.base, face 62×62, upright tuft, one freckle, tiny body 70×60. Child sprites, added in the order of section 7: `cheek`, `mouth` (with muzzle and nose), `eyes` (gap 44, r 10; "huge" r 14), `pawL`, `pawR`, later `otherCheek` (r 38 at (-52, 16)). Paws are giant mittens, **r 36**, cocoa.shade so they stand dark against the light, each on a 22-wide arm. Cheek: fur circle with a radial gradient core (sun.light → sun.base → transparent) whose opacity is the glow value, and `.rays` (6 wedges, sun.light) shown when clamped. Halo: separate radial-gradient sprite behind Nub. After the finale: thin face, loose saggy cheek flap, `slide` 0.
- **Mr. Crumpet** (group): flattened dome 580 wide, y -120…110, mix(leaf.shade, cocoa.base, .35) with 5 paler scutes; tablecloth in snow with lagoon.light stripes, flat top at y -120, scalloped hem to y -40; sand.shade belly rim; stumpy legs with three nails; small tail left. Skin mix(lime.base, sand.base, .45). `head` child sprite at rest (425, -130): 176×148, blunt snout to the right, half-moon spectacles low on it (sun.shade rims), bushy snow eyebrows, one curl of hair, lids .35, foxglove ear trumpet (berry.light, 70 long) at (-62, -12). Neck = 62-wide stroke with 3 wrinkles, redrawn each frame from the shell (250, 60) to the head. `leg` child sprite: rest (190, 170); lifted (385, 35) rot -75.
  - *Turning to the siblings* (the nudge): the head's art and anything he wears or holds there sit in an inner `<g class="flip">` (use that element as `parent`). In 200 ms the head tips to rot -25 and `.flip` goes to `scale(-1 1)` halfway, so his snout points down the row; hold 500 ms, 200 ms back. An arriving thing turns him back at once.
  - *Spectacles and flower* are two nested groups each: the outer one for the story (the trumpet joke, his late reactions), the inner one for pokes (spectacles hop 18 units, flower ×1.25, 250 ms, every poke restarts it). Pokes on a busy Mr. Crumpet animate nothing else.
  - Use poses, thing as a child of `head` (or `leg`) at: sip (112, 40) rot -35, head rot -18 · toot (128, 28), head rot -12 · bite (118, 30), head lunges +20 twice · wear (0, -112) · hold over (0, -150), head up 30 · nap (8, 62) behind the head, head down 85, rot 14, eyes shut · talk (-78, -10) rot -60, head rot -20 · foot: on the lifted `leg`, head looks down. The mime is the same pose with no thing.
  - **Two things at once** (the double act, or a joke while he already has one on): **the one that arrives second sets the head pose and plays its use; the first keeps its place on the head or leg and only wobbles.** A lifted leg stays lifted. Check by hand: pillow with cup, pillow with umbrella, pillow with boot (the pillow rests on the booted foot), phone with trumpet, each in both orders.
- **Things** (130×130 box, base at y +62), told apart by outline alone, since round 3 shows nothing else. Each drawing takes an optional `flat` colour that fills every shape, which is the silhouette: cup berry with snow dots, big handle, saucer · hat grape top hat, sun band, wide brim · trumpet sun yellow, big bell to the right, three coral valves · cake two layers, pink drips, cherry, `.bite` notch · pillow lagoon.light, pinched corners, tassels · phone coral, handset lying across a chunky base with a round dial · boot leaf green wellington with lime top band · umbrella ocean and snow panels, open, hooked handle.
- **Sun:** r 120, 12 chunky rounded rays that rotate slowly, face asleep / yawning / beaming, cheeks. **Encores:** crescent moon with grape nightcap, rainbow scarf (5 stripes), snowman, shooting star; each about 110 across.
- **Bubble:** snow cloud shape with two dots toward his head. **Small things:** 8 flowers (bud / open; coral, sun, grape, snow; two petal shapes), puddles (ellipse rx 60 → 110 over the rounds), snail, stump, cream blob.

## 9. Voice and sound

`the/a` forms come from the thing table (`a cup`, `an umbrella`). `{G}` = got, `{W}` = wanted.

**Through `kit.instruction`** (so the voice button always repeats the current task, never a name, a found line or a joke):
- Rain, round 1: "Rain! Poke the {W} to keep it dry!", and after the first slurp "Into the cheek! Now the {other one}!"
- Rain, rounds 2/3/4: "Rain again? Where's the sun? Poke, poke, poke!" · "Is Nub... glowing? Uh-oh, rain! Poke, poke!" · "No sun anywhere! It's pouring! Poke, poke, poke!" From the 2nd play: "Shh, we know what's in there! Poke, poke!" (Nub's eyes dart about) · "Poor sun! Where could it be? Poke, poke!" · "Don't tell Mr. Crumpet! Poke, poke, poke!"
- Roll call: "Who has what?" · Swap: "Oh! Watch the faces!"
- The very first wish: "Who has his {W}? Poke that cheek!" (never just "the cheek": the biggest one is Nub's)
- Wishes: "He wants a sip. Where's his cup?" · "He wants to toot. Where's his trumpet?" · "Cake time! Where's the cake?" · "His head is cold. Where's his hat?" · "NOW he wants the umbrella! Where is it?" · "He's sleepy. Where's his pillow?" · "Ring ring! Where's his phone?" · "One cold foot. Where's his boot?" · the pair: "Two things! The {W} and the {W}!", and once the first is found "And the {W}! Where is it?"
- Finale: "Oh no! Save the party!" · "Nub? What IS in that cheek? Poke it!" · "Again!" (only after a second's pause) · "The SUN! It was in Nub's cheek!" · "What's in the OTHER cheek?"

**Through `kit.say`:**
- Slurps from round 2 on, and the roll call: just the name, "Cup!"
- First poke on Nub in the rain of rounds 1 to 4, queued: "What has Nub got in there?" (never while a wish is open: it would send the child the wrong way). From the 2nd play: "Nub's STILL not telling!"
- Found (vary): "There it is!" · "You remembered!" · "Straight from the cheek!" · "Ptoo! Got it!" · umbrella: "NOW he's ready for rain!"
- Jokes, by what he wanted: cup "Tea from {a G}?" · trumpet "Can you toot {a G}?" · cake "A bite of {G}? Chewy!" · hat "{A G} for a hat?" · umbrella "{A G} for an umbrella?" · pillow "A nap on {a G}?" · phone "Hello? This is {a G}!" · boot "{A G} on his foot?" Then, queued: "So that's where the {G} is!" / "The {W} is still in a cheek."
- After two misses on one wish: "Look! That cheek looks like {a W}!" · Round 4: "All full! Nub? Any room?"
- Round ends (`kit.cheer`, all under 2.1 s): "You found them both!" · "All three! You remembered!" · "They moved! You still knew!" · "You found all four things!"
- Finale: queued after the sun line "Nub was keeping it dry!" · as Nub slurps the encore back "Nub! Was that the moon?" (rainbow / snowman / star)

Synths: **stretch** sine 180 → 520 Hz, 260 ms, vibrato 20 Hz, then `pop` at the sibling's pitch. **PTOO** low-passed noise 1800 → 500 Hz 60 ms + sine 240 → 90 Hz 120 ms + `whoosh`; the finale one twice as long, an octave lower, plus `thud`. **Raspberry** sawtooth 95 → 70 Hz, amplitude wobble 28 Hz, low-pass 900, 420 ms (finale: 700 ms, sagging to 45 Hz). **Short snore** sawtooth 68 → 92 Hz, vibrato 22 Hz, 450 ms. **mm-mm** triangle 392 → 330 then 330 → 294 Hz, 160 ms each, low-pass 700. **Nub hum** `hum` at pitch .8 + .1 × round. **Crumpet mumble** triangle 150 → 190 → 140 Hz, 500 ms. **Phone** two squares 1480/1760 Hz alternating at 22 Hz, 450 ms, quiet. **Rain** every 480 ms `shaker` pitch .5-.7 vol .06, plus random `bubble` pitch 1.6-2 vol .08 when a drop hits a thing. **Sun arrives** one warm held chord C4 E4 G4 C5, `choir`, 1600 ms; no tune.

## 10. `nextMove`

- Rain with things on the table: `{ tap: leftmost un-poked thing }`; `null` once all are poked, until the roll call or the bubble starts.
- Roll call: `{ tap: the cheek being called }`. It is a real move: a poke there shows its picture.
- Swap, cloth trick, PTOO, uses, jokes: `null`. The longest stretch is about 4.8 s (three fast pokes, then the double swap); everywhere else it is about 4 s or less, and cheeks, Nub and scenery answer all the while.
- Wish open: `{ tap: chip.cheekR | cheekL }` holding the wanted thing, for the pair the first unfilled one (child sprites are fine, the kit uses `center()`; the touch lands on the parent).
- Finale: `null` for the first 1200 ms, then `{ tap: nub.cheek }`; `null` again during the 500 ms after pokes 1 and 2, and from poke 3 until everything is dry (3.3 s).
- Free play: `{ tap: sun }` (it giggles) until the bump on Nub is 1500 ms old, then `{ tap: nub.otherCheek }`; from the hic to the end `null`, except `{ tap: encore }` during its 1200 ms.

Build notes: keep state in variables (`thing.at = table slot | chip+side | use`, `chip.seat`, `nub.r`, `phase`) and one `place(x)` that reads them; `onLayout` calls it for everything at rest, and every flight ends with it, so turning the screen is safe. Never `kit.freeze()`; handlers check `phase` and always react. Tap handlers return nothing (a returned promise would make the kit swallow fast pokes). If time is short, cut in this order: encores 2-4, Nub reactions 2 and 3, the snail. Never cut: PTOO feel, the wrong-thing jokes, Nub's glow, the late tortoise.

**Play by hand** (the robot never misses, so it always gets the double swap):
- round 3's roll call; all 8 uses, all 8 misbehaviours, the double acts of section 8;
- hammering a wrong cheek while each bubble pops up;
- a wrong cheek, then the right cheek within half a second: two faces, both cheeks of the double-stuffed face, and the pair;
- round 1 and round 2 poking nothing but the bubble, then nothing but Nub, then nothing but Mr. Crumpet;
- hammering Mr. Crumpet through one use, one joke and the double act: every pose complete and on time;
- no touch at all: round 1 with the sound off; round 3 and the first wish of round 4, all pictures first, the hand only later;
- the finale by poking wet things first, and by hammering Nub without a pause until the moon is back in.

## 11. Menu icon

Rainy blue-grey background (stone.light → lagoon.light) with four fat raindrops. Nub fills the square, leaning right, eyes looking sideways at you, both giant mittens clamped on a gigantic cheek that glows golden, with chunky rays leaking between the fingers. The glow is the brightest spot; the sun itself is not shown.
