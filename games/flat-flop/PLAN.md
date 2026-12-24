# Flat Flop (sea / paint)

`game.json`: `{ "id": "flat-flop", "title": "Flat Flop", "land": "sea", "lane": "paint", "say": "Flat Flop!", "skill": "Free painting with big sweeps and small dabs, and seeing how a pattern hides a shape" }`

## 1. Pitch and skill
It is Pinch the crab's birthday, and her friends want to surprise her, so they lie down flat on the sand in their party hats and the child paints right over them until they vanish into the picture. Pinch keeps bustling out too early and sits, picnics and naps on people she can't see, and after every close call a piece of the child's own painting opens its eyes, peels off the floor and swims a lap, leaving a fish-shaped hole. When Pinch finally admires the finished painting, the WHOLE picture opens its eyes, and one touch bursts it into forty patterned fish that swim together into one giant picture just for her.

**Skill:** painting freely with control (scribbling an area, one long sweep, small dabs), and camouflage: the same pattern inside and outside makes an edge disappear, and one plain bit gives you away. **The one verb is rub.** No round adds another. The only optional extra is touching a clam to change the pattern.

## 2. The characters
**Flop**, a flounder as flat as a pancake, plain cream all over: a wide oval with a frilled edge, a fan tail and a coral party cone. Wants to help so much that he can't stop giggling. Odd detail: both eyes sit on the same side, one big (r 24), one small (r 14). When he squeezes them shut to hide, the small one pops back open to peek, looks at the child's finger, and shuts again with a tiny *eep*, all game long, also when he is nothing but paint. He never swims stiffly: he ripples from nose to tail like a rug being shaken, and lands with a FLAP.
**Pinch**, a small, very serious crab. She scuttles sideways, *tik tik tik tik*, and misses what is right under her feet. Her two eyes are on long stalks that droop when she is sad and shoot up when she is glad. She thinks everyone forgot her birthday. She never speaks; she clacks.
**Five little starfish**, who do everything together, are very ticklish, and each giggle one note: C5 D5 E5 G5 A5. **Shush**, a long noodle of an eel who tells everybody to be quiet, louder than anyone: "SHHHHH!" **Tiny**, a whale. He is certain that if he covers his eyes with his fins, nobody can see him.
**Three fat clams** (stripy, spotty, starry) who keep the paint in their mouths. They are a little jealous: the two that aren't chosen open a crack and stare at the one that is.

## 3. The toy: paint so fat it plops
Build and tune this first. It has to be fun on empty sand with no guest at all.

| the finger | what happens |
|---|---|
| touches down | within one frame a glossy **blob** of paint (150 wide, white highlight top left) swells out from under it, 40 → 165 → 150 in 130 ms; `bubble` |
| moves | the blob stretches along the direction of travel (up to 1.35 long, .8 wide, by speed) and lays a **ribbon** 124 wide. Behind it the pattern **jumps up in a wave**: each mark appears 110 ms after the ribbon, scale 0 → 1.25 → 1 in 140 ms, with its own *plip*. On a phone the finger hides the blob, so this wave is what the child sees |
| goes fast (> 1.4 units/ms) | marks grow to 1.3, and every 90 units a drop flies off sideways (arc 260 ms, lands 90 to 170 away as a dot r 12 to 22, `tap` pitch 1.6) |
| rests ≥ 350 ms | the blob fills up like a balloon, 150 → 270 in 900 ms, a `hum` (kit.steady sine 130 → 260 Hz) rising, trembling at the end. Move on, lift, or wait: **SPLAT**, a splotch r 135 with 9 drips, `splash` pitch .7. If it stays, one more; after two on the same spot the blob sinks to a dot and is silent until the finger moves 40, so a resting thumb goes quiet |
| taps | a splat r 70 with 5 satellites, `pop` + the pattern's note |
| **a second finger touches** | its own splat r 70 and note right there, by the same rules as the first finger. If the first finger is only resting, these splats are r 110, so a child whose thumb lies on the glass still paints |
| rides over a guest's edge | the blob hops 8 % and *tick*s (`click` pitch .7, vol .25), also when the guest is already hidden: friends can be **felt** under the paint |
| crosses a face | eyes squeeze shut, cheeks puff, `squeak`; eyes reopen 500 ms later |
| crosses Pinch | she hops over the stroke without looking and holds out a claw: rain? In her gag it plays the next beat instead (section 4). Up to 8 dabs stick to her shell for the rest of the game, so she comes to her party dressed in the child's paint |

### The three papers (every paint is a base colour A and a mark colour B)
- **Stripes:** a band across the ribbon every 46 units, 24 wide, skewed by ±6°, `marimba`. **Spots:** one every 50 units, 30 left and right of the middle in turn, r 19 to 27, `bubble` + soft `pluck`. **Stars:** one every 64 units, ±26 in turn, r 30, spinning a quarter turn into place, `bell`.
- **Pitch follows the finger:** ten notes C4 D4 E4 G4 A4 C5 D5 E5 G5 A5 from the bottom of the sheet to the top, vol .3, at most one per 90 ms. Going up sounds like going up. Under it a wet `kit.steady` sine 90 to 160 Hz, vol .06 × speed.
- **Every 900 units of one stroke the paper turns over** (`click`): A and B swap. So a child who never lifts still gets a layered picture. Each stroke casts one flat shadow (ink 14 %, offset 5, 7) on what lies below. Its edge wobbles: width = 124 + 8·sin(s/37) + 5·sin(s/13).

### The paint wakes up
From round 2, for every 700 units painted on open sand (not on a guest), 900 ms later a round eye (r 15) pops open **in the paint** near that spot (`pop` pitch 1.8, vol .3). It blinks and follows the finger. Dab it or paint over it: it squints shut, hums its note, takes the paint, and opens again on top of it. At most 10, at least 110 apart. Nobody explains them. They are the first of the forty fish. **Eyes make room for guests:** when a guest lands, every eye under him or within 90 of his outline shuts with one shared *eep* and is dropped from the list. From then until he peels (Tiny: until he is hidden), new eyes open only 90 or more outside his outline. For a star, its spot in the row and its own place both count.

### Things answer too
**On the sheet a touch always paints, whatever else it sets off**: a dab on an eye, a loose bit or Pinch lays its splat as well (the thing's own sound replaces the splat's note). There is no spot where a dab leaves no paint, and a touch on the waiting guest or close to him is always his (order in section 7). **On the reef** the thing under the finger answers at once, without a splat, and a finger that slides on to the sand paints there. **Clams:** round 2. **Pinch's door:** knocks back. While she is at home, two eyes look through the round window. While she is out (from the first peep over the reef until her door closes behind her, and in the finale) three bubbles come from the keyhole instead, so she is never in two places. **Picture frame:** swings on its nail, `ding`. **Weed and coral:** bend away, `rustle`; a polyp pops shut. **Bare reef:** three bubbles. **Pinch**, wherever she is: bounces and clacks.

## 4. Beat by beat
Four rounds on ONE growing picture that is never wiped; `kit.progress(round, 4)` at each start. Painting works at every moment from 0 ms until the burst, also during all scenes. `kit.freeze` is never used.

### How hiding works: cover him, then his edge
A guest who lies down is stamped plain on top of whatever is there, and round him runs a thin **paper edge** (cream, 9 wide, small shadow), cut into stretches about 60 long (stars 40). The edge lies on top of the paint. When a stretch has paint on **both sides** (the cells 20 inside and 30 outside its middle; older paint counts, and so does anything beyond u, v = ±390), it sinks into the picture with a bright TICK, each one a note higher than the last.
**The edge asks for the rest.** A neat sweep along Shush paints all of him and hardly any of the sand beside him: a starry eel on plain sand, and still an eel. So once a guest's inside share is met, the edge that still shows lifts like a flag and flutters along its whole length, with one *eep!* This comes after 500 ms or 250 units more of the same stroke, or at once when a new touch begins. From then on every stroke or splat that **passes within 90** of a stretch (big brush 110) closes it with its TICK and splats the band beside it (r 45), also when it runs straight down his middle. The first sweep covers, the second one hides: for the neat child, the wobbly one and the one who only dabs.

| hidden when | inside painted | edge gone | paint count | what a child does |
|---|---|---|---|---|
| Flop | .8 | .6 | 2000 | 6 to 9 scribbled sweeps, at least 5 s of painting |
| each star | .8 | .6 | | 2 or 3 dabs, or a sweep there and back |
| Shush | .8, without his face | .6 | | there and back, about 1500 units, then his face (round 3) |
| Tiny (big brush) | .9 | .6 | 6000 | about 10 sweeps, at least 15 s of painting |
- **The paint count gives a wild scribbler as much painting as a slow child.** Every unit of stroke on or within 60 of him, and 120 for every splat there, runs into a cup that holds 240, and the cup empties into the count at **400 a second at most**. What doesn't fit is paint like any other, only not counted. Up to 400 units/s or 3 dabs/s everything counts.
- **Too ticklish to lie still.** Both shares are met long before the count is full, after 1000 to 1300 units on Flop and 2000 to 3300 on Tiny. From then on every stroke over him makes the paint **bulge and giggle** under the finger at once, and every 300 counted the bulge and the giggle go up a step, until the count is full: he bites his fin and is quiet. Without paint on or within 60 of him the bulge wriggles by itself, asking for more, and **after 3 s of that he calms down alone**, also when the finger is busy elsewhere on the sheet. So nobody has to go on, and nothing can get stuck.
- **Tidying up:** the stretches still showing get one splat r 40 each, clockwise, 45 ms apart, a run of rising plips, and bare cells fill. Hat and fins whip under him, `pop pop`. No fiddly leftovers, ever.

### Close call and peel: the same clockwork every time
| ms after hidden | |
|---|---|
| before | (not for Tiny) at half his inside share two eye stalks lean out over the edge of the reef right beside him, look about and stay there, peeping |
| 0 | tidying up; `LINES.coming`; Pinch scuttles over **from where she was peeping** |
| 700 | she stands beside him and looks left, looks right. Nobody. The stalks droop |
| 1400 | she settles on the hidden guest: **beat 1** of the gag. From now on each touch on the right thing plays the next beat at once. Untouched, beats 2 and 3 come at 3200 and 3650 |
| P = 4100 | **the punch line**, at its own length (in the table). For a child who plays the gag it comes 1200 after the last touch, or 400 after the last beat. It is never cut short |
| H = P + length | she walks home, 1100. **The next guest is already coming in** (900), stops short and stares at the picture behind her |
| H + 550 | she is halfway. Behind her back, in the child's painting, **an eye opens**. The edges curl, a shadow slides out beneath, *shhhk* |
| H + 1000 | the next guest has lain down and **can be painted**: at most 6.8 s after hidden, and never more than 2.7 s without something to do |
| H + 1450 | a piece of the picture **swims away** in the child's own paint with a thin white paper edge. A hole of exactly his shape stays behind, clean sand inside. `kit.cheer(…)` plays over it, never awaited. He swims a lap (2200) and **follows the finger**, 200 away from it, so he never covers what is being painted |
| H + 2800 | the next guest's instruction. At H + 3650 the swimmer finds his hole and fits himself back in, *click*. Gone again |

**Rubbing plays the gags too.** A touch is a finger coming down, or a stroke moving inside the thing's circle (section 7), at most one beat every 250 ms (a slide takes 700), and only one at a time: a tap that comes while a beat is still going on is kept and plays the next one right after it. The stroke goes on painting.

| Pinch meets | gag A | gag B |
|---|---|---|
| **Flop** | **The cushion.** She sits down on him with a sigh: QUEEEAK. Stalks shoot up. *Touch her:* she bounces again, each queak a note higher, up to 8. **Punch, 900:** she bows to the very good cushion | **The plates.** She puts a picnic plate on him, *clink*. *Touch her or the plates:* the next plate, C D E G A, a wobbling tower of up to five. **Punch, 1500:** Flop gets the hiccups, *hic!*, all plates fly up and land on her claws, stalks and head (800); she freezes (700), then tiptoes home very carefully |
| **the stars** | **The cupcake goes for a walk.** She spreads a checked cloth, puts down her cupcake and looks away. It hops onto a star, whose eye pops open. *Touch the cupcake or a star:* on it hops, note by note, up to 5. **Punch, 1500:** it is back, with one small bite gone. She looks at the cupcake (500). At the child (500). At the cupcake (500) | **The candle.** She lights her cupcake with a clack and shuts her eyes for a wish. One star puffs, *fff*, out. She lights it again. *Touch the cupcake or a star:* out again, up to 5. **Punch, 1400:** all five puff at once and the cream lands on her head like a hat (600). She licks it. She nods (800) |
| **Shush** | **The nap.** She lies down across his back with a pillow and snores, a bubble growing at her nose (r 26, 40, 54), while Shush swells and swells. *Touch the bubble:* pop, and the punch line at once. **Punch, 1700:** "**SHHHHHH!**", the jet rolls her like a ball, three turns, to her door (900), where she lands on her feet (300) and holds up a claw: shh yourself (500). She is home already | **The slide.** She climbs on his head and slides down his waves to the tail, `whoosh`, stalks flying. *Touch her:* again! up to 3. **Punch, 1500:** "**SHHHHHH!**" shoots her up in a high arc (900) and straight in through her own door, *clack* (600) |

### Opening and round 1: Flop, a scribble
- **0 ms** Blank sand. Pinch's door closes behind her. Flop ripples in from the left in his cone, FLAP, lies flat at 900 (`thud`, sand puff), one fin to his lips, "shhh". `kit.instruction(LINES.flop)` at 300. Only one clam is awake.
- **1400** The clam leans over and spits a fat blob in an arc onto Flop's upper edge, half on him, half on the sand: SPLAT, TICK, and that bit of his edge is gone. He looks at it with both eyes, looks at the child, wriggles. That is the whole tutorial, without a word.
- **The child rubs.** It can't go wrong. When he is covered he can't stop giggling, and the paint bulges and giggles under every stroke until he bites his fin. Then close call and peel. In this first lap Flop looks at the hole, at himself, at the hole, and tries to get in upside down, *bonk*, before he turns over and fits.

### Round 2: five starfish, dabs
- *Tap tap tap tap tap*: they cartwheel in, 200 ms apart, each lands on its note and can be painted at once, in tiny hats, side by side in a row below their own places. `kit.instruction(LINES.stars)`, and nothing else is said.
- **New: they are ticklish.** The first paint on a star makes it squeak its note and cartwheel up to its own place, 350 ms, where it lies still. The splat stays on the sand. One dab there covers it, the next one hides it. One long sweep along the row sends all five tumbling in a run of five notes. Both are right.
- **The clams wake up.** The next clam yawns, hops and spits, so the brush changes pattern by itself, once per round. Touching any clam makes it spring open, spit a splat r 60 at the guest who still needs paint, and the brush is its pattern. Always optional. The staring clams do the inviting; `LINES.clams` is said once in the game, when the child first touches a clam, or else in the first 3 s without a touch after the stars have swum home.
- **Give-away:** when the fifth star is hidden, one plain arm pops out of the paint again, waving (a *loose bit*, section 5). Rub it, it whips back under, and at once another star's arm pops up somewhere else: they do everything together. Three in all; only then are the stars hidden and the clock starts. Round 4 is built on this.
- **Peel:** all five spin up like frisbees, each humming its note, five star-shaped holes, a loop, and *clickclickclickclickclick*.

### Round 3: Shush the eel, one long sweep
- He pours in from the right like spaghetti and lies in a wave right across the sheet, three hats along his back. `kit.instruction(LINES.eel)`. One sweep covers him, the notes riding up and down his waves. His whole edge flutters, *eep!*, and the way back makes it go, TICK TICK TICK, on both sides at once.
- **New: he can't keep quiet.** Each time his head is covered, his cheeks swell and he blows "SHHHHHH!" (900 ms, a jet of bubbles): the paint flies off his face in drops that land around, and his face is plain again (a cream circle r 62). Soon nothing is left of him but one cross face in the middle of a painting, and everyone in the picture opens one eye and glares at it. Rub it again. This happens exactly **twice**. The third time he holds his breath, cheeks huge, eyes watering, and stays hidden. **Peel:** he ripples off as a long ribbon and is sucked back in tail first, *shhhlurp*.

### Round 4: Tiny, the whole picture
- In round 3's close call the cheer comes 600 before H, once nobody is shushing. **H:** all eyes in the picture open and look up. A shadow grows over the sheet, 600, 700, 800 wide, every 500 ms. The swimmer opens his eye as ever, looks up, and is off. **H + 1700: WHUMP**, a whale, belly down, ready to paint (at most 7.5 s after hidden). It flings the swimmer once round the sheet and home into his hole. All painted friends hop 40 out of the picture and drop back, all hats jump, the clams clap shut. He covers his eyes with his fins. At H + 2300 `kit.instruction(LINES.whale)`.
- **New: big whale, big paint.** All three clams spit at once and the blob becomes 210, the ribbon 172 wide, notes an octave lower. At half his share Tipi says "He thinks nobody can see him!" Covered, he giggles, and **the giggle grows with the count**: from 3000 it is so deep that the painted friends bob on the sheet, at 4500 his tail slaps, `splash`, and 12 drops of paint rain down, and at 6000 comes the biggest, slap, rain and all friends hopping at once. Then he is quiet.
- **Search your own picture (this round makes them think).** Hidden, 600 ms of quiet, one *eep!* from somewhere. `kit.instruction(LINES.bits)`: four plain bits stick out in far corners of a very busy picture.
  - **For 4 s they lie quite still.** Only a painted eye about 140 from one of them glances sideways at it, then back at the child (if none is that close, one opens there). **From 4 s** one of them wags once and squeaks, every 2 s, in turn. **After 8 s without a find** all wag all the time, stretch to 140, and every painted eye looks at the nearest one.
  - Rub one: it whips under with C5, E5, G5 or C6, its owner winks, and the rest lie still again for the next search.
- **The last one is Tiny himself.** Silence. He can't stand it, lifts one fin and peeks: is he still invisible? A whole bare cheek (r 80) shows under the fin. Rub it over, and down goes the fin, very pleased.

### Finale: surprise!
| ms | |
|---|---|
| 0 | `kit.cheer(LINES.cheer.whale)`. At 500 the door opens and Pinch, stalks drooping, walks slowly to the middle of the painting |
| 2200 | She stops. Looks down. Up go the stalks. She turns and looks at all of it. "Oh! She loves your painting!" |
| 3200 | She turns to the child, claws on her cheeks. **Behind her the picture opens its eyes:** pop, pop, poppoppop, forty of them in 1000 ms, from the edges to the middle, rising notes, all looking at her |
| 3600 to 4800 | **A touch or a stroke makes the eyes nearest the finger giggle, and that giggle gives them away:** W is now. Untouched, W = 4800 |
| W | She whirls round. *Snap*, all shut. 700 ms. Nothing here. She turns back to the child, and behind her all eyes open again, twice as wide. Flop's small eye winks |
| W + 1400 | the burst is armed: `kit.instruction(LINES.ready)`: "Ready? Touch the picture!" |
- So whoever taps all the time nearly gets the friends caught, sees the best joke, and can burst the picture 5 s after the start. Until it is armed the finger goes on painting, with an *eep* from under it. Then any **new touch** sets it off, with either finger. **Rubbing does too:** from 1200 ms after the instruction, a stroke already in progress sets it off as soon as it has moved 60 units, so a child who never lifts gets the burst by doing what was asked. A finger lying still doesn't, and the pause before the burst stays. If nothing moves, it goes off by itself 9 s after the instruction.
- **The burst.** The spot under the finger dimples, 120 ms of nothing, then a wave runs out from the finger at 800 units/s and everything it reaches **pops loose and swims**: forty fish, each cut from the paint exactly where its eye was, plus all guests. "SURPRISE!", `toot`, `kit.progress(4, 4)`. Leftover scraps flutter up and away; the sand is clean. The clams clap. Pinch jumps 140 high. **From now on the finger lays no paint**, only a short trail of bubbles (one every 60 units, gone after 600 ms): the paint is all alive now, and the sand stays clean for the giant.
- **Lead them (until the finger lifts after ≥ 10 s of touching, or 14 s in all).** The whole shoal follows the finger, close and swirling, and circles Pinch when it lifts. A tap makes them scatter and come back. Chords follow the shoal's height.
- **The giant.** "Wait. What are they making?" In 1600 ms they swim together into one of three pictures, about 750 wide. Then **every touch or stroke, anywhere, makes Pinch do her next move and the giant answers.** A move takes 1200 ms; touches during it make the fish under the finger twirl. Untouched, a move plays every 1800 ms. After three moves and 1500 ms without a touch (at most 12 s) it is time to go.
  - **Pinch** ("It's a GIANT Pinch!"): she lifts one claw, 300 ms later the giant lifts one claw · the other claw · she clacks both, it clacks both, `yay`.
  - **A cupcake** ("A GIANT cupcake!") with Flop as the flame: she pretends to bite the left side, *nom*, and long before she gets there the fish dart aside giggling, leave a bite-shaped gap and swim back · the right side · she shuts her eyes for a wish and blows: Flop folds up, dark, and pops back.
  - **Tipi** ("Hey! That's ME!"): she clacks, the beak opens, TOOT, two stars hop out like notes, over his head and back in · again, higher · the biggest toot of all: the whole toucan puffs apart (never past ±390) and flies back together.
- **The present.** The child's painting, as it was before the burst, shrinks, slides behind the reef and appears in the frame by Pinch's door (900 ms, `ding`). "Pinch hung up your painting!" 1500 ms, then `kit.win()`.

## 5. Help: one ladder
**Sand is never a mistake.** It wakes eyes, and close to a guest it helps to hide him. `kit.miss()` is never called. The ladder is for a child who is busy elsewhere. Its clock counts the time since the last new cell or TICK on the waiting guest, and stands still while a guest giggles, because then he is covered, and while nobody has touched for 7 s, because then the kit's hint hand is showing the move. **At most one help event every 4 s.** The fluttering edge belongs to hiding, not to the ladder.

| when | what |
|---|---|
| 4 s, and ≥ 55 % of his inside is painted | a **loose bit** pops out in the middle of the largest bare group, or of the longest run of fluttering edge: a cream fin tip, 90 long, wagging, *eep!*, `kit.ring`. Below 55 % this never happens |
| 8 s, below 55 % | he admires the new paint next door ("ooh", `hum` pitch 1.4), then pats his own bare belly with a fin and looks at the child. "Rub right over him!" once a round |
| a **near miss** (a stroke or splat that ends within 150 of him and gave neither), or 15 s, then every 8 s | **the paint goes to him by itself:** a fat drop bulges out of the end of the child's stroke, rolls over the sand to his nearest bare patch leaving a trail 60 wide, *splat* r 80. Drops fill him to **60 % at most**, so the last rub that hides him is always the child's |
| 25 s after a guest lay down, again at 45 s | silently the brush grows by a third and all shares drop by .1. If he is giggling, the next step is his last and biggest, so a slow painter isn't kept |
- **The same ladder where nobody lies there waiting for paint:** the stars in their row, a star's waving arm, Shush's face, the last bits and Tiny's cheek. 4 s, then every 4 s: they leap, wag or puff, with a squeak and `kit.ring` · 8 s: the help line, once · 15 s, then every 8 s: the drop rolls there. It tumbles one star, or does half of the rubbing.
- **Loose bits** (here, round 2, round 4) go when the brush spends 70 units of path or two touches within 85 of them; the cells within 70 fill at once.

## 6. What changes between plays
- **The picture itself**, and so all forty fish. And `kit.save('pic', …)`: **next time the child's last painting hangs by Pinch's door.** On the very first play the frame is empty.
- **The show.** `n = kit.load('n', 0)`, saved as n + 1 when Flop is hidden. Each of the first five plays has something never seen before (bold), no two plays in a row share all gags or the giant, and all eight mixes differ.

| n % 8 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Flop, stars, Shush | **A A A** | **B** A A | A **B** A | B A **B** | A B B | B B A | A A B | B B B |
| giant | **Pinch** | **cupcake** | Pinch | cupcake | **Tipi** | Pinch | cupcake | Tipi |
- With n odd the eel comes before the stars. Paper set = (n + ⌊n/4⌋) % 4, never the same twice running. Which clam starts, where eyes open and which bits stick out in round 4 are shuffled.

## 7. Layout
**The sheet.** Everything painted uses sheet units (u, v), origin in the middle of a square that fits both orientations: stage = S + (u, v), **S = (410, 400) landscape, (400, 410) portrait**. On a phone held sideways, whose screen ends at v = -412, it lies 14 lower, so that hats and stalks have room. Guests, bits and scenes stay within u, v = ±395. So turning the screen moves the picture and changes nothing in it; the reef flips from the right side to the bottom. Moving things store (from, to, k), never stage positions. A turn during a stroke ends that stroke and starts a new one under the finger.

| in the sheet (u, v) | size | place |
|---|---|---|
| Flop | 360 × 250 | (-195, -255), nose to the right |
| starfish 1 to 5 | r 66 | (60, -320) (205, -335) (335, -290) (110, -185) (275, -172); at first in a row, u -230 to 310, v -20 |
| Shush | 770 long, 92 wide | v = -15 + 40·sin((u + 40)/90), u -385 to 330; head r 56 at u 330, tail narrows to 28 over the last 170 |
| Tiny | 730 × 300 | (0, 238), face on the right |
| Pinch out of doors | 190 × 150 | peeping: level with her place below, at u 425 (landscape) or v 425 (portrait), but for Shush at v -228 in landscape, clear of his cross face · on Flop (-205, -286), beside him for the plates (30, -250) · stars (200, -255) · nap (0, -40), slide along Shush's curve · finale (40, 10) |
| loose bits in round 4: pick 4, every two ≥ 300 apart | 90 long | Flop's tail (-350, -255) · star 4 arm (75, -140) · star 3 arm (365, -335) · eel's tail (-370, 20) · Tiny's fluke (-335, 160) · Tiny's chin (320, 340). Last of all Tiny's cheek, r 80, (245, 230) |

| on the reef (stage) | landscape | portrait |
|---|---|---|
| edge of the reef (wavy, opaque, bleeds out) | x > 828 | y > 825 |
| Pinch's door, 200 × 210 | 1095, 215 | 650, 945 |
| frame, opening 120 × 120, border 15 | 912, 115 | 445, 920 |
| clams, 170 × 140 | (925, 400) (1095, 520) (925, 640) | (150, 1120) (370, 1120) (590, 1120) |
- **Touch radius of everything:** Pinch 100 · nose bubble 90, from its smallest size on · plates 90 · cupcake 80 · star 75 · clam 90 · door 105 · frame 80 · weed, coral 70 · painted eye 80 · loose bit 85.
- **Who gets a finger coming down, in this order:** 1. the gag's own thing · 2. a loose bit · 3. **the waiting guest: on him or within 60 of his outline it is paint for him and nothing else answers** · 4. the nearest other thing · 5. plain paint. Once the burst is armed, every new touch is the burst.
- **Layers:** `stage.background` sand · papers `painting`, `shade`, `wet`, `live` (created in this order); **the painted eyes are drawn first on `live`**, so they lie on the paint and under marks, bulges, swimmers and everything in the layers above · `back` the peeping stalks, then reef, weed, door, frame (a real hole in the reef path, `fill-rule="evenodd"`, with the small `pic` paper behind it), clams · `main`, from below: paper edges, guests not stamped yet, faces, hats, loose bits, Pinch and her things · `front` the blob and the second-finger sheet. Fish that swim off to the side pass behind the reef.
- **Papers** cover u -790 to 610 and v -760 to 540 in **both** orientations: 1750 × 1625 px, `scale: .8`, centre S + (-90, -110). That is every spot a finger can reach that no reef covers, on phones, upright 4:3 tablets (visible to u 496) and square windows (u 608). Set the context transform once so that all code draws in (u, v).

### The giants (u, v; each in drawing order; round, long, tall are fish outlines; "nose up" = -90°; every pose stays within ±390, for an upright phone shows only ±400)
- **Pinch, the whole figure scaled .92 about (0, 0)** (so its claws end at ±383): 3 legs a side, 2 long each, .55, from (±220, 60) (±235, 110) (±215, 155) towards (±320, 90) (±335, 170) (±300, 240) · arms 3 round each, .6, (±240, -20) to (±290, -100) · claws 9 round each, .55, on a ring 83 × 72 about (±305, -195), open 56° at the top · stalks 2 long each, .5, nose up at (±75, -95) (±97, -157) · Tiny without tail, .8, (-60, 60) · Shush as the smile, 33 wide, through (-115, 65) (0, 115) (115, 65) · stars 1, 2 as eyes (±110, -215), 1.1 · stars 3, 4 as cheeks (±175, 40), .5 · Flop .55 (0, -110), star 5 on his cone. A claw lifts 50 straight up, its arm stretching after it; it clacks by closing the ring from 56° to 8°. Pinch stands at (0, 310).
- **Cupcake:** candle 3 round, .6, nose up at (0, -240) (0, -195) (0, -150) · Flop .4, nose up, (0, -318) · Shush 84 wide, squeezed, through (-120, -80) (0, -125) (120, -80) · paper cup 27 long, .66, 3 rows of 9 (r = 2, 1, 0; q from -1 to 1), nose up plus 13°·q, at u = q·(160 + 28r), v = 330 - 78r · Tiny without tail, .8, (-60, 30) · 10 round, .55, along the rim, u -243 to 243, v 118, sagging 20 · stars as sprinkles, .55, (-160, -5) (-60, 40) (65, -15) (170, 20) (-15, -105). Bitten fish dart towards the middle. Pinch at (-290, 320), then (290, 320).
- **Tipi, looking right,** with the outlines of the host himself (`art.tipi`, 2.95 times as large, moved by (-74, 32)), so that he is known at once: one sheet of paper cut to his body and head, dark on the back, pale on the bib, white along the edge · on it 33 tall, .8, nose up, in nine rows; those on the bib show their unpainted backs, the others are a little darker · 4 long as the tail, 3 as the tuft · stars 1, 2 as feet · Shush as the lower beak, 64 wide · stars 0, 3, 4 hidden in the beak · Tiny, cut anew into the hooked upper beak with its dark tip, opens by 20° about a point inside the head · one eye, r 43, on a turquoise ring · Flop as the wing, .74. At the last toot everybody but the beak puffs apart and the paper shrinks away. Pinch at (240, 250).

### How to build it
- **One brush:** a single `kit.pointer`. On `down`, go through the order in section 7. While it moves, test only the gag's thing (or, in the finale's first opening, the painted eyes): that is how rubbing plays the gags.
- **The second finger:** one transparent sprite over the whole stage with `kit.tap(sheet, pt => …)`. `enabled` is set true in the pointer's `down` and false in its `up`, so it never blocks the brush, and the kit fires taps even while another finger is active. It goes through the same order. The handler returns nothing, so it is never "busy".
- **A stroke:** ribbon circles (every 6 units) go to `wet`, jumping marks to `live` until they land in `wet`. The same circles, moved by (5, 7), go in **opaque** ink to `shade`, whose canvas has `opacity: .14`, so overlapping circles can't add up. On lift, at each turn of the paper, and before a guest peels, `shade` (at alpha .14) and then `wet` are drawn once into `painting` and both cleared, only inside the stroke's bounding box. In `live` clear only last frame's rectangles; at most 70 jumping marks and 12 drops; under 700 SVG elements.
- **Cells:** a 60 × 60 grid of 20 units with a `painted` flag; a cell is painted when a segment passes within 58 (stroke; 80 with the big brush) or .85 r (splat) of its middle. Inside = `isPointInPath`. Landing clears the inside flags only. For the fluttering edge, measure from the finger to the middle of each stretch.
- **One outline per character:** the same path string makes the SVG body, the stamp, the cells, the edge stretches and the scissors. Until the first paint reaches him a guest is a breathing sprite; then his body is stamped into `painting` and only edge, face, hat and one fin stay as sprites.
- **Bulge** (Flop, Tiny): his outline, copied from `painting` and drawn on `live` for 250 ms, larger about the finger by 4 % at the first step and 10 % at the last, with a soft shadow; nothing is cleared.
- **Peel:** copy his outline from `painting` into `skins`, with a white rim (stroke `snow`, 12, before clipping), clear it in `painting`, draw a soft inner shadow along the upper left edge of the hole. On return stamp the copy back, clipped to the outline (no rim), so it matches to the pixel. For Shush keep a second, straightened copy: 40 slices, each rotated flat.
- **`skins`**, the atlas, is a paper of **2048 × 2048** px: make it with `stage.paper` and call `el.remove()`; its ctx goes on working. Forty fish and four guests with rims fill about two thirds.
- **`swim(skin, curve, slices)`** draws any skin in upright slices along a curve, with its own length and width scale, and is all the animation there is: Flop 12 slices, a star 1, Shush 40, Tiny 18, a fish 3. The ripple is 14·sin(t/140 + i·.6), growing to the tail. An ink ellipse (12 %) lies 22 below. Faces, hats and paper edges are SVG above the canvas, so each swimmer cuts everything that lies below him off along his own bent outline (`Sheet.buildDecks`). The face sprite is placed from the same curve; a fish's painted eye is drawn on `live` from it.
- **On the frame the burst is set off, in this order:** (1) commit the stroke; (2) `pic`, 480 × 480 px: **fill with the sand colour**, then draw the square ±400 of `painting` on it. This copy is the present in the finale; a 240 × 240 reduction of it is saved with `toDataURL('image/jpeg', .7)`, about 12 KB, and read back next time through `new Image()`; (3) cut all fish and guests into `skins`; (4) only now `painting` is wiped by the growing circle.
- **The forty:** take the eyes that are already open, then fill up from a jittered 118 grid, only where ≥ 70 % of the fish outline is painted, open sand first, then over the guests. If fewer than 40 fit, cut some twice, mirrored. Today's giant decides the outlines: Pinch 24 round 16 long, cupcake 13 round 27 long, Tipi 36 tall 4 long.

## 8. Art list
- **Sand:** #EAE2BF with a few paler ripples and 12 grains. **Plain guests:** #FEF8EC, a 10 wide `sand.shade` edge on the lower right, white patch upper left, soft shadow: clearly visible on sand and on any paint. **Reef:** `berry.shade` and `grape` mixed 45 % with `stone.light`, quiet; pink coral fans, `leaf` weed; round `cocoa` door with a window and a doormat; frame `sun.shade`.
- **Flop** (outline about 0, 0): body `M-112 0C-112-62-40-108 45-108C122-108 172-52 172 0C172 52 122 108 45 108C-40 108-112 62-112 0Z`, 8 frill bumps r 20 along the top edge and 8 along the bottom (draw every part clockwise, so that they merge into one outline), tail `M-104 16L-168 66Q-182 70-180 54Q-168 0-180-54Q-182-70-168-66L-104-16Z`. Big eye (88, -42), small eye (136, 4), crooked smile (120, 50), cheek, one pointing fin, `coral` cone with `sun` spots, 78 tall, base at (26, -90), leaning back 52°, so that its tip stays on the screen of a phone held sideways. Eye states: open, shut (thick `ink` arc), peek, wide, wink.
- **Starfish:** `art.starPath(66)`, eyes, dot mouth, five small cones in five colours. **Shush:** head with cheeks in three sizes, round blowing mouth, long lashes, three cones. **Tiny:** body `M-215-20C-180-110-60-150 90-150C250-150 365-90 365 10C365 100 250 150 90 150C-70 150-190 110-215 20Z`, tail `M-200 22L-262 20C-290 80-340 95-362 78C-350 40-345 20-330 0C-345-20-350-40-362-78C-340-95-290-80-262-20L-200-22Z`, two fins (separate, 120 × 80) over the eyes at (200, -20) and (290, -20), huge calm smile, one cone.
- **Pinch:** `tangerine` shell 130 × 90, two chunky claws, 6 legs that step in pairs, eyes on stalks 60 long, frown of concentration, 8 places for paint dabs. Poses: walk, look, droop, sit, bounce, sleep, ball, claws on cheeks, claws up (also with plates). Things: cupcake (`berry.light`, one candle lit or out; whole, bitten, creamless), checked cloth 230 × 150, five plates, pillow, nose bubble.
- **Clams:** two fat fan shells with their own pattern (stripes, spots, stars), eyes in the dark gap, tongue with a patterned pearl. Poses: asleep, crack, open, spit, clap. **Fish**, three outlines: round (120 × 95), long (165 × 75), tall (105 × 125), each with a fan tail; eye r 15 with white, pupil, highlight.
- **Paper sets** (A + B for stripes / spots / stars): **0** coral + sun.light / lagoon + snow / grape + sun · **1** berry + snow / sun + tangerine.shade / ocean + lagoon.light · **2** leaf + lime.light / tangerine + sun.light / berry + snow · **3** ocean.shade + lagoon.light / berry.light + grape.shade / leaf.shade + lime. The pattern carries the meaning, the colour never does.

## 9. Voice lines and sounds
| key | line |
|---|---|
| flop / stars / eel / whale | "It's Pinch's birthday! Paint Flop so he hides!" / "Five little starfish! Paint them all!" / "Here's Shush. Paint him, nose to tail!" / "Last guest: Tiny! He needs lots of paint!" |
| clams / tiny / bits | "New paint! Every clam has some!" / at half "He thinks nobody can see him!" / "Four bits still show! Can you find them?" |
| help | "Look, he's still showing there!" (first loose bit) · "Rub right over him!" · "Rub the starfish! They are ticklish!" |
| coming, by round | "Shhh! Pinch is coming!" · "Pinch again! Nobody move!" · "Not yet, Pinch!" |
| cheers | flop "Your picture swam away!" · stars "You hid all five!" · eel "You even hid Shush!" · whale "You hid a whale! A whole whale!" |
| finale | "Oh! She loves your painting!" · "Ready? Touch the picture!" · "SURPRISE!" · "Look, they all follow you!" · "Wait. What are they making?" · the giant's line · "Pinch hung up your painting!" |
- **Nobody cuts Tipi short.** Lines wait for their turn (voice.js), and one that no longer fits by then is not said at all. Only "SURPRISE!" may interrupt, for it answers the touch. The clam line comes at the first touch of a clam, or in the first quiet moment right after the stars have left, or never.
- One line per moment: never two back to back, and nobody talks while Shush blows, while the first eye opens in a peel, or in the pause before the burst.
- **SHHH** (`kit.synth`): noise through a bandpass 2600 → 1900 Hz, up in 120 ms, 900 ms long, peak .3; **fff** the same, 180 ms, peak .15. **Queak:** triangle 620 → 1050 → 760 Hz, 190 ms, vibrato 28 Hz, vol .25; each bounce up one step of C D E G A. **Hic:** triangle 300 → 900 Hz in 70 ms + `pop`. **Plate:** `ding` pitch 1.4, vol .3 + its note. **Edge gone (TICK):** `click` pitch 1.2 + soft `marimba` note, one step up each time. **Shhhk** (peel): noise highpass 1800 Hz in 5 short crackles over 260 ms, then `whoosh`. **Click into the hole:** `click` pitch .6 + `thud` vol .3. **WHUMP:** sine 90 → 38 Hz, 500 ms, .6, + `drum` + `splash` pitch .5. **Eep:** `squeak` pitch 1.7, vol .25. **Bulge:** `giggle` pitch 1.3 (Tiny .6), 6 % higher at each step + `boing` vol .2. **Steps:** `click` pitch 1.5, vol .2, every 90 ms. **Clam:** `click` + `pop` pitch .7. **Snore:** `snore` pitch 1.4. **Giant toot:** `toot` pitch .7, 1, .5. **Burst:** one `pluck` per fish up the ten notes, at most one every 40 ms, over a rising `choir` C4 E4 G4 C5; then `toot`.

## 10. nextMove
Points are stage points, clamped to u, v = ±385.
| state | returns |
|---|---|
| a guest is down and not covered | `{ path }` through the largest bare group of cells: rows 105 apart along its longer side, a zigzag of at most 3 rows and 8 points. Shush: 8 points along his middle line. Stars: from one bare star to the next, at most 3 |
| his edge flutters | `{ path }` along the longest run of it, at most 8 points; Shush: the same middle line, back again |
| Flop or Tiny giggles | `{ path }` 3 rows across his middle |
| a loose bit is out (help, round 2, round 4, Tiny's cheek), or only Shush's face | `{ path }` rubbing over the nearest one: (-60, 0) (60, 0) (-60, 20) (60, 20) round it |
| close call, beat 1 played, punch line not yet | `{ tap: }` Pinch, the cupcake, or the nose bubble |
| finale: 3600 until W, and again from W + 1400, when the burst is armed | `{ tap: }` a painted eye near the middle, ≥ 150 from Pinch (from W + 2600 a rub there does it too) |
| leading the shoal | `{ path }` a circle r 220 round the middle, 8 points |
| the giant stands | `{ tap: }` Pinch |
| Pinch walks in; punch line until the next guest lies; finale to 3600 and W to W + 1400; burst, shoal gathers, present | `null`, never longer than 3.6 s; painting works throughout until the burst |

## 11. Menu icon
Lagoon-tinted sand. A huge Flop fills the picture, nose to the right, in his coral cone. His left half has already vanished into fat coral and yellow stripes that run on into the background; his right half is still plain cream, with the big eye shut tight and the small one wide open, peeking at you, and a giggling mouth. A glossy blob of paint sits where the two halves meet.

## 12. Session length
Two direct children, who go straight for every guest, look at each new thing for 1 s and need about 4 s to spot a bit that lies still:
- **400 units/s, watches the gags:** Flop 7 s · close call 7 · stars and arms 16 · close call 7 · Shush and his face 9 · close call 6 · Tiny 17 · search and cheek 26 · finale 30: **2:05**.
- **1500 units/s, plays the gags:** Flop 7 s · close call 6 · stars and arms 8 · close call 6 · Shush and his face 6 · close call 6 · Tiny 17 · search and cheek 23 · finale 27: **1:46**. Scribbling over the whole sheet is no short cut: by luck the four bits alone take about 20 s, the stars as long (simulated).

**Most children, who also paint sand, wake eyes and try clams, need 2:30 to 3:15**; one in love with the brush plays on as long as they like, because nothing pushes them. First paint at 0 s, first swimming painting after about 15 s. The game is out of the child's hands for about 22 s in all (4 s in each close call, 10 s in the finale), never more than 3.6 s at once. If real play comes out shorter, raise Tiny's count, never the scenes.

**Build order:** 1. the brush on empty sand, with the second finger, until it is a joy · 2. stamp, edge, hide, giggle, peel and hole with Flop; then the **sweep test** with Shush: down his middle there and back, a straight line there and back, a sweep wobbling by 35 and one 30 off his middle, each at 300, 1000 and 2000 units/s, must all hide him before the way back ends (reckoned on these cells: after 790 to 1140 of 1500 units), and the **scribble test** with Flop at 300, 1500 and 3000 units/s: never hidden before 5 s while the finger keeps rubbing · 3. burst, shoal, giant Pinch · 4. Pinch and her three gags A · 5. stars, Shush, Tiny, the search · 6. reef, clams, saved picture · 7. gags B, cupcake and Tipi; then play all eight shows by setting n by hand.
