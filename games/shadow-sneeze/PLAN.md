# Shadow Sneeze

`{ "id": "shadow-sneeze", "title": "Shadow Sneeze", "land": "forest", "lane": "shadow", "say": "Shadow Sneeze! Aah-choo!", "skill": "Matching shapes to their shadows" }`

## 1. Pitch and skill

Magnus the bear has a terrible cold, and his sneezes blow everyone's shadow clean off; with no shadow to hold them down, the animals bob up into the air like balloons. The child sticks each living, gooey shadow back on its owner, and the elastic hauls that animal home: boing, THUMP. A shadow also carries its owner's way of moving, so a boar in the heron's shadow teeters on one leg, and the last shadow of all turns out to be the child's own hand.

**Skill:** matching a silhouette to its owner, moving from the whole shape, to the one feature that matters, to a stretched shape. **The one verb:** drag an animal and its shadow together. It works from either end: the shadow up to the animal, or the animal down to the shadow.

## 2. The hero: Magnus

- **Personality:** enormous, soft-hearted, sniffly, apologetic, a bit weepy. After every sneeze he hums a sad little "sorry" (two notes, section 9), wrings his paws and looks at the child with one fat tear wobbling in his eye. He never once smiles until the last seconds of the game, when he is patted. That is the story's little arc.
- **Silhouette:** a huge pear with round ears, a hot-water bottle tied on his head like a hat, and a very long striped scarf trailing to the ground. **Odd detail:** the hot-water bottle. It sloshes a beat late after every move.
- **Idle:** breathe .03/3000 ms; every 5–8 s a sniff (nose pulls up 8 units, sfx `squeak` pitch .5 vol .3) and the tear wobbles. He faces right in every round.
- **"Aah":** nose swells 1 → 1.2 → 1.4 → 1.6 in three jumps, head tips back 8° each jump, eyes squeeze shut, scarf lifts. **Teetering**, while he waits for the child's poke: every 900 ms the nose shrinks one step ("aah... ah...") and swells back, he leans 2° further back, the "ah" climbs a tone, and one more thing goes: a paw windmills, then both, a foot lifts, the bottle slides over one eye, the log sitters duck. **CHOO:** head snaps forward 20°, body squashes sx 1.15 / sy .85 then settles, scarf whips out flat to the right, bottle jumps 60 up and lands crooked, 14 leaves fly right across the screen.

**That huge red nose belongs to the child.** Any touch on Magnus counts as a poke of it, also while he floats upside down. What it does depends on the moment:

| when | poke |
|---|---|
| he is ready to sneeze (nose glowing, see section 4) | **CHOO at once.** The child blew the shadows off |
| the new animals are still hopping in | remembered: CHOO the moment they stand |
| the first 400 ms of a CHOO he did by himself | 10 extra leaves fly and the bottle jumps again, so a poke that comes a moment late still feels like the child's sneeze |
| any other time in rounds 1–4 | nose jiggles (rot ±10, 400 ms), bottle sloshes (`splash` vol .3 pitch .7), he hums "sorry". **Every third poke is a tiny "choo"** (`sneeze` pitch 1.8 vol .4): 5 leaves blow, floating animals swing ±12° on the spot for 800 ms, loose shadows duck and giggle. Shadows already stuck on stay on |

## 3. The toy: living goo

Loose shadows are ink-purple jelly: `SHADOW = mix(ink.base, grape.shade, .4)`, one `grape.base` highlight at 50% on the upper left, and two blinking white eyes (`art.eyes(x, y, 34, 10, {white:true})`) that are identical on every shadow, so only the shape tells whose it is.

**Parts.** Each shadow has a sprite (silhouette), a *puddle* (ellipse 120×30 at its home spot) and a *strand* (one path in a single full-stage sprite). The strand is redrawn in `kit.frame` only while something is stretched.
- Strand from A (puddle) to B (the shadow's feet, or the animal's *anchor*: its feet, but **while Magnus hangs upside down his lowest point, the hot-water bottle**, or the goo would run up behind his whole body): `d=|AB|`, end half-width 28, middle half-width `max(6, 24 - .025*d)`, two quadratic curves through the middle, offset by a springy sag that chases 0 with stiffness 120, damping 9, so it wobbles like rubber.
- While dragged, the silhouette itself stretches only up to 1.28 along the pull and thins by the same factor (`s = min(.28, d/1600)`), so **its shape always stays readable**. Eyes go wide and look along the pull.

| touch | sight | sound |
|---|---|---|
| finger down on a shadow | peels up: sy .8 → 1.15 → 1 in 200 ms, eyes pop open, starts its owner's move | "shlup" synth, then `giggle` at that shadow's own pitch |
| pulling a shadow | taffy strand, thinner the further it goes | `squeak` every 60 units further out, pitch `.6 + d/700`, vol .35, at least 70 ms apart |
| shadow let go on nothing (never a miss) | twangs home (the kit's glide), jelly wobble ±12% for 500 ms | `boing` pitch 1.3, then a giggle |
| touch on an animal standing on the grass, before the CHOO or after landing | squash, then its own move **together with its cast shadow**, so the clue is there before the sneeze. A move already running carries on | squeak at the animal's pitch |
| finger down on a floating animal | bobs down 40 and back, does its own move, and **its shadow on the ground answers with the same move at the same moment**: a toy, and a free clue. A tied one starts its borrowed move again | squeak at its pitch |
| touch on an animal or a shadow that is flying, hopping or being pulled home | `pop()`, wide eyes; it carries on with what it was doing | its squeak or giggle |
| pulling an animal down | it wants to float: body stretches up to 1.15, feet pedal fast, every loose shadow looks up at it | rubbery `squeak` every 80 units, falling in pitch |
| animal let go on nothing | bobs back up to its slot like a balloon, overshoots 30 | long rising `squeak` |

**No touch is swallowed.** These answers come from one plain (not async) `kit.tap` on every small animal and every shadow, switched on from the moment it appears until it sits on the log. `kit.drag` shares the sprite and is on only while the animal floats or the shadow is loose. A move begun by a touch runs in the `.move` group, so it never fights a drag; cut it at the CHOO, or once the thing has been pulled 14 units. Something pulled near a partner makes that partner answer (`onMove`'s second argument): the animal stretches its feet, the shadow lifts its goo arm. Round 5 keeps the same promise for every finger on the glass (section 4).

**One function, both ends:** `match(shadow, animal)`. Every loose or tied shadow has a `kit.drag` whose targets are the floating animals; every floating or tied animal (Magnus too) has a `kit.drag` whose targets are the shadows on the ground. Both `onDrop`s call `match` and return its result: `true` for the owner (both drags go off and the pull home runs), `false` for anyone else (the wrong-wearer joke, section 5). Pulling either end of a tied pair 14 units pings its strand off; a mere poke does not.

**Half the way is enough.** If the held thing is in no drop zone but more than halfway along the straight line from its home to a partner (overshooting counts) and within 120 units of that line, the goo does the rest. In `targets()` add one more zone at the held thing's own centre, carrying the partner of the nearest line; `onDrop` then switches the drag off, flings the thing over in 200 ms (`in`, `whoosh`), switches it on again and returns `match(...)`. So a drag dropped on the way up is a hit, and less than half a drag is the most a child can lose.

**The pull home** (right match, times from the drop, the same from both ends):
0 ms SPLAT on the anchor (`ring`, animal squash) · 0–250 the shadow shoots back to its puddle, leaving the strand tied to the animal, so it now looks like a balloon on a string (an animal dropped onto its shadow bobs up 120 instead, already tied) · 250–450 taut: dips 20, bobs back 8, eyes huge, `squeak` pitch 1.6 · 450–900 yoink: animal drops to the spot, ease `in`, `slide` at pitch 1.3 · 900 **THUMP**: `thud`, `puff` n 10, animal squash, everybody else hops 14 units, a marimba note (C5, E5, G5 for 1st, 2nd, 3rd) · 900–1120 the shadow flops onto its face like a domino (scaleY 1 → minus the round's flip factor, around the feet line), pales to 35% and is now the animal's cast shadow; its eyes wink once and close · from 1120 the animal does its own move once **at full length** (900–2400 ms), its shadow in time, and only then hops to its seat on the log (600 ms). None of this blocks the other shadows.
- The last animal of a round hops up at 1120 and does its move on the log. Anyone still on the grass at that moment hops up too, its move carrying on through the hop, so the spots are free for the next round.
- **Magnus never does his giant sneeze here:** it would blow every shadow off again. He lands, the bottle sloshes, he sniffs once, and from 900 to 1120 the giant shadow's puddle slides from its spot to his home feet while the shadow flops over. Wherever another owner would show its move in the air (section 5), he waves his legs and his nose jiggles along.

**The signature moves.** Pure functions `move(k) → {x, y, rot, sx, sy}` around the feet point: (0, 78) for the small ones, (0, 178) for Magnus and his giant shadow. Apply the same value to every `.move` group of the animal *and* the shadow, so they are always in perfect time. Any animal can run any move; that is the whole joke, so build it generically. Fade in and out over the first and last 10%.

| owner | ms | move | on a wrong wearer | sound |
|---|---|---|---|---|
| heron | 1600 | `rot = 12 + 14·sin(4πk)`, one leg (`.legB`) tucked up −60° | teeters on one leg or one corner, eyes wide | two wobbly flute notes E5/D5 |
| duck | 1200 | `x = 18·sin(4πk)`, `rot = 12·sin(4πk)`, `y = -10·abs(sin(4πk))` | waddles bottom-first | quack synth ×2 |
| squirrel | 900 | dash to −55, stop, dash to +55, stop, dash to 0 (110 ms each) | darts about looking startled | `slide` pitch 1.8 vol .4 ×3 |
| boar | 1200 | `y = -30·abs(sin(3πk))`, sy .82 for 100 ms at each landing | tiny animals stomp like giants, log sitters bounce 8 | `drum` ×3 |
| snail | 2400 | `sx = 1 + .22·sin(2πk)`, `x = 26·sin(πk)`, lids half shut, paddling at 15% speed | everything goes slow motion | `hum` pitch .5 |
| beaver | 1200 | rock back −16°, snap to +8° twice; `.tail` slaps | sits down hard on its bottom twice | `thud` pitch 1.5 ×2 |
| frog | 1300 | sy .7 for 20%, then `y` up to −90 in a parabola, twice | boings into the air | ribbit synth + `boing` 1.3 |
| Magnus (only his shadow and whoever wears it) | 2600 | swells 1 → 1.3 in three jumps, at k=.66 recoils x −70, rot −28, springs back | **a tiny snail does a giant bear sneeze** and shoots backwards | `sneeze` pitch .6 fired at k=.5 (its burst comes .42 s later) |

**Scenery:** the two near trunks shake and drop 5 leaves (`rustle`). A touch anywhere on the log makes the sitter nearest the finger giggle and do its move. The grass gives a small green `puff` and a quiet `rustle`. **The sky, the sun and the pale trees**, where a missed grab at a floating animal lands, give a puff of wind (white `puff` n 4, `whoosh` pitch 1.5 vol .3) and one drifting leaf, and the nearest floating animal leans 10° towards the finger and paddles twice as fast for 800 ms. Grass and sky are one full-bleed transparent sprite whose tap checks which side of the horizon the finger is on. All of these are `kit.tap`, which never claims the one drag, so a resting palm blocks nothing.

## 4. Beat by beat

Five rounds, five progress dots, **about 3 minutes** in all, up to 4 with deliberate mix-ups. Seven small animals: heron, duck, squirrel, boar, snail, beaver, frog. Which goes where is in section 6; examples below use the first play.

**From one round to the next** (rounds 2–4; seconds from the last drop):

| s | what happens | the child can | Tipi |
|---|---|---|---|
| 0.9 | last THUMP; `kit.progress` and `kit.cheer(line)`, not awaited | poke everything | the cheer, 1 to 2 s |
| 1.1–1.8 | the last animal hops to the log while the new ones hop in from the right and stand on their spots, each with a cast shadow | touch the new ones: each squeaks and does its move with its shadow. A poke on the nose is remembered | |
| 1.8 | Magnus tips his head back: "aah", three swells of 500 ms, his nose glowing and twitching inside a pulsing ring. Then he **teeters and waits for the child**, until 7.8 s in round 2 and 5.3 s in rounds 3 and 4, and only then sneezes by himself. If the nose is still unpoked at 4.3 s in round 2, `kit.showHint()` brings the hint hand to it | **tap the nose, any time from here: CHOO at once.** The new animals go on answering every touch | round 2: "Boop his nose!" exactly as the glow starts (dropped if it has been poked already) |
| CHOO + 0.5 | the first shadow splats down after a somersault, the others 150 ms apart, on *shuffled* spots, eyes blinking open. Magnus hums "sorry" | **grab each one the moment it splats** | the round's instruction, as soon as the line before it is over (about 3 s at the earliest) |

So the next touch that matters is 1.8 s away and the next drag 2.3 s. "Boop his nose!" ends at 3.1 s, which leaves a cautious child 4.7 s to do it, with the hint hand on the way for anyone playing without sound. A child who only watches gets the first shadow at 8.3 s in round 2 and at 5.8 s in rounds 3 and 4, and has the new animals to poke until then. The rest overlaps with play: owners bob up to their slots over 900 ms (`back`) and hang there with `float(12, 2600)` and `sway(5)`, feet paddling, more surprised than scared; they can be grabbed or matched while still rising. Log sitters lean 20° and hold on.

**Round 1: one animal, one shadow** (about 15 s). The animal (duck) is already standing there when the game opens. 0.3 s "aah", CHOO at 1.4 s (sooner if the nose is poked), "Sorry! Sorry!", playable at 1.9 s, and at 2.7 s "Stick the shadow back on!" So nobody needs the words: every 2.5 s the shadow reaches a goo arm (its strand) up towards the duck, 45% of the way, and flops back, while the duck stretches both feet down to it. The two almost touch in the middle. The drop zone is the whole distance between them minus 40, in both orientations and from both ends: pull the shadow up or the duck down by a thumb's width and it sticks. It cannot go wrong.

**Round 2: the mix-up** (about 35 s). *New: three different shapes, and two shadows have stuck to the WRONG animals.* The squirrel's shadow lands loose, but the boar's and heron's throw their strands onto each other's owners as soon as those are up (a shadow the child already holds is left alone). Each wrong pair is shown as the shadow on its spot with its strand tied to the animal's feet, the animal hauled 110 units **straight down** from its slot, both doing the shadow's move: **the boar teeters on one leg like a heron while the heron stomps like a boar.** The animals keep their own columns, so nobody covers anybody; only the strands slant and cross. The two pairs take turns (one moves while the other rests), sound at full volume for two goes, then at half. "Uh-oh! Whose shadow is whose?" comes with the first go, "The boar wobbles like a heron!" only with that pair's second. The child pulls any shadow or any animal; if it was tied, the strand pings off and that animal floats up free. Bring it to its partner → the pull home; if the partner was tied to something else, that strand pings off too. So every child meets the best joke at once, without having made a mistake.

**Round 3: brrr, look closely** (about 35 s). *New: look-alikes that differ by one feature.* Three animals come in shivering. The cold sneeze makes them tuck themselves into balls as they float up (swap to ball pose with a `pop`). Their three shadows are the same round ball with one difference each: **snail** = two long eye stalks, **frog** = two big domes, **beaver** = a flat paddle tail. All loose, no strands. When touched, a ball and its shadow wag their one feature. On landing the ball uncurls into the whole animal with a pop: "Pop! It was the snail!"

**Round 4: long evening shadows, and Magnus goes up** (about 40 s). *New: shadows stretched long and slanting, and the giant one.* The sun touches the trees. The two new animals are sitters (never one still on its way up) who hop off the log to pat Magnus; one of them (A) is always small: snail, frog, duck or squirrel. Biggest sneeze yet. The shadows of A and B splat at once, long and slanted, and can be played straight away. Meanwhile Magnus looks down, no shadow, hums a very small "sorry", and drifts up upside down with his legs in the air (1.2 s). "Magnus needs his great big shadow!" His gigantic shadow splats 0.6 s after the others, stretched, and throws its strand onto tiny A (onto B if A is already home; if both are, it just waits). **The snail swells up, aah, aaah, and lets out an enormous bear sneeze that shoots it backwards**, every 3.8 s, blowing leaves and making the log sitters lean. Stretch the giant shadow to Magnus, or pull Magnus down to it: the goo grabs his hot-water bottle, and in the taut phase (250–450 ms) he flips upright (rot 180 → 0, scale .75 → 1) while the strand slides round to his feet. Then the yoink, and he comes down on his home spot: `thud` pitch .6 ×2, the stage's sprites all hop 60 units, 20 leaves fall, bottle goes splosh, one sniff. Any order works; the round ends when all three are down. A small shadow stuck to Magnus is a joke too: hauled down only 60 by his bottle, he hops like a frog, upside down, with a `thud` that bounces everybody.

**Round 5: whose is this?** (about 30 s). Everyone is safe on the log, Magnus at home, first fireflies. 1.2 s after the last drop, while the cheer still sparkles, a last shadow hops out from behind Magnus to the middle of the grass; at 1.9 s it is there and can be touched. It is shaped like a **rabbit** (or a dog, or a bird, see 6). There is no rabbit. Every animal lifts its feet to check its own shadow and shrugs. "One shadow left! But whose is it?" It hops on the spot every 2 s.
The child touches it (anywhere within 200 units, also by sliding there): shlup, it **sticks to the finger**, and its ears and paws open out one at a time, pop pop pop pop pop (C5 D5 E5 G5 A5, 700 ms), into five fingers. It is the shadow of a hand. "It's YOUR shadow!" It follows from the first moment, palm under the real finger and its own fingers reaching up far beyond it, wherever the finger goes. **On every lift it glides in 200 ms to the nearest place where the whole hand fits the screen, with everyone who hangs on it** ("hand at rest", section 7). **On the first lift the open hand stays for 1 s (counted from the fifth pop) and waves its fingers once, thumb to little finger**, so every child sees it uncovered. Then, and 250 ms after any later lift while nobody has been tickled yet, it folds back into the puppet it came as, with a sound (rabbit: two hops; dog: "woof" synth, jaw opens; bird: flaps). Touch anywhere and it springs back to the finger as an open hand (`pop`).
**From the first tickle on, the hand stays open** until the goodbye. After a lift its fingers wiggle one after the other, and the animals hanging on them swing and giggle. So a child who taps the animals one by one watches a hand fill up, even if the last one sat at the far end of the log.
A touch further away than 200 units, or while the shadow is still hopping in, gets the usual answer of whatever it lands on (sitter, Magnus, grass or sky); once the shadow waits, it also pricks its ears and hops 120 units towards the finger (staying on the grass).
**Every finger counts**, from here to the last pat: "It's YOUR shadow!" and "Press and hold!" invite a whole hand, and the thumb of the hand holding the tablet often rests on the glass. The kit follows only the first finger down; a later one reaches the game as a landing, without its slide or its lift (wiring in section 10). So **every landing, by any finger, does all that a first touch does there and then**: wakes the shadow, brings the hand, tickles, presses, throws leaves or gives a pat.
- **A later finger is a touch and a lift in one.** Until the finale the hand goes to it, stays 600 ms, then does what it does on any lift. The first finger, if still down, gets the hand back once it has moved 40 units since that landing, so a trembling thumb never pulls it away; until then its own lift changes nothing.
- **A whole hand**, three or more landings within 250 ms, brings the hand to the middle of those points (moved into the rest box, section 7) with a `pop`, its fingers spread wide for 400 ms and peeping out beyond the real ones. It wakes the shadow if any point or the middle is within 200 units. Nobody can tell when a whole hand is lifted, so the shadow stays there, open, and waves every 2 s until the next touch.

**Tickle time**, from the fifth pop on. The log asks for it without a word: the three untickled animals nearest the hand lean 15° towards it, lift both feet and wriggle their toes at it, one after the other (500 ms each, a small giggle), over and over until touched, and the shadow's fingers wiggle whenever an animal is within 250 units. "Go and tickle everybody!", and it can be everybody:
- **A direct tickle always pays off.** Each landing within 110 units of an untickled animal makes the nearest one giggle and wriggle at once and jump onto the next free fingertip (middle, index, ring, thumb, little), wherever the hand is by then. Jumps come 450 ms apart: animals touched faster than that wait their turn, giggling on the spot, and jump on in the order they were touched. So a whole hand laid on the log scoops up an armful. They cling at scale .4, 45 units beyond the tip, swinging along behind; animals six and seven grab the feet of the ones on the middle and index finger, 65 units further out.
- A finger that has the hand and slides, or just rests near the log, tickles only the single nearest animal within 110, when nobody is waiting and the 450 ms are over. A later finger that lands on no animal may be starting a slide the kit cannot see, so 250 ms on, unless the first finger has the hand back, the nearest untickled animal giggles and leaps across onto the hand by itself. Touching Magnus gives a sniffly giggle.
- The finale starts 1 s after the seventh jump, or 3.5 s after the **latest** one once at least three are on (each new one restarts this), and at most 20 s after the first, but never while somebody is waiting to jump. If nobody has been tickled 14 s after the reveal, the hand opens and the nearest three jump on by themselves.

**Finale: hold on tight** (about 20 s). Magnus's nose glows and twitches: "Aah..." The hand hops to the plant point (700 ms) and plants itself with a soft pulsing ring. All seven, from the fingers and from the log, run into two short lines on the grass beside it, each on its own shadow, and stand 1.6 s after the first "aah": a string of four and a string of three, in the order they were tickled, at scale .6 (landscape) or .5 (portrait). The hand puts its middle finger round the first of the four and its little finger round the first of the three; everyone else holds on to the feet of the one in front. "Hold on tight! Press and hold!"
- Pressing **anywhere** counts from the first "aah", and so does a finger that is still down from the tickling. Every landing adds 300 ms at once, and the time runs on top while the first finger is down; 3000 ms are needed, so ten impatient taps also work. The shadow hand grips the grass (squash at each landing, `hum` a semitone higher with each landing and every 500 ms) and the sneeze grows. Lifting only pauses it: Magnus waits with his nose in the air, one eye peeking at the child. **But if a later finger landed during that same press (which may have begun while tickling), the sneeze runs on to 3000 ms by itself**, because the others may still be pushing.
- 3000 ms collected **and both strings standing in line** (two mashing hands are done in a second; then Magnus trembles at the very top of his "aah" until everybody holds on): half a second of silence. Then **CHOO!** (1800 ms; `kit.progress(5, 5)` here). In 200 ms both strings lift off and stream out to the right like kite tails, `y += 26·sin(t/90 - .9k)` for animal k, `rot −80 ± 10`: heads and paws at the hand, faces down, feet flying out behind. From every pair of feet a taut goo strand runs down to its own shadow on the grass, squeaking and stretching, and **every one holds, because the child stuck it there**. Leaves, fireflies and the whole scarf fly across; the bottle shoots off the top of the screen. From the silence on, each landing throws up a burst of 4 leaves at that finger and makes the nearest animal squeal.
- 1.8 s: the wind drops and the strands pull everybody down (scale to .8): thump, thump, thump into one untidy heap, 90 ms apart, each at its own angle, while the hand wriggles out towards Magnus. The scarf floats down across them like a blanket. Silence for 400 ms. 2.9 s: the bottle falls out of the sky onto the top animal's head: splosh. They all burst out laughing, at different times and pitches, and the nearest one giggles again at every touch.
- 4.1 s, Magnus: one tiny, squeaky "choo". Everyone flinches. One single leaf falls. "Sorry." He bows his big head towards the hand and waits: from 4.6 s **a touch anywhere sends the shadow hand over to pat him**, one pat per landing, and at the first pat he smiles for the first time. If nobody touches for 3 s, the hand goes by itself. "Every shadow stayed on!" The hand folds into this play's puppet once more and waggles it: "Can your hand make a rabbit too?" (or a dog, or a bird) → `kit.win()`, 4.5 s after the first pat.

## 5. When a try doesn't fit

**A shadow on the wrong animal** is the best toy in the game, never a scolding, and it is the same whether the shadow went up or the animal came down (times from the drop): 0 SPLAT, the strand ties the shadow in its puddle to the animal's anchor; whichever was dragged glides home (before `onDrop` returns `false`, set the animal's `ctl.home` to its tethered place, 110 straight below its slot (60 for Magnus), so the kit's own glide takes it there) · 450–850 taut, yoink · from 850 the animal does the shadow's owner's move in time with that shadow, always whole moves (heron, snail and Magnus once, the quicker ones twice: 1.6–2.6 s), and Tipi says it: "The squirrel hops like a frog!" · at the same time **the true owner, still floating, perks up, waves both feet and does the same move: that's mine!** The log sitters laugh · when the move is over the strand goes ping (`pluck` pitch 2), the shadow somersaults, the animal bobs back up to its slot looking dizzy. Call `kit.miss()` here, at the ping, so the hint hand never covers the joke; if the child cuts the joke short by pulling either end, count the miss but skip the call.
- Shadow and animal can be grabbed again the moment they are home. Any new match on a shadow or animal in mid-joke ends the old joke at once and starts the new one. An animal has at most one strand.
- In round 3 the one feature that differs swells to 1.35 twice, on the shadow and on its owner together, with "Look for the flat tail!" (instead of the "slaps like a beaver" line).
- **After two misses in a round:** the right animal sinks 60 units and does its move in a loop, exactly in time with its shadow, both giving off a few sparkles, and the kit's hint hand shows the drag.
- **After four:** that shadow slides along the grass to the spot below its owner (swapping places with any shadow lying there; an animal still standing there hops to the log) and reaches its goo arm up at it, and the pair gets round 1's drop zone, so the next short pull sticks.

**How a child who can't match shapes yet learns it here:** the shapes are huge and few; loose shadows do their owner's move every 4 s, so they can be matched by *how they move* first; touching an animal makes its shadow answer; a mix-up shows who the shadow really belongs to; and after each match the animal lands feet to feet with its own shadow, the same shape twice, side by side, all of it on the screen (section 7).

## 6. What changes between plays

`kit.save('plays', n)` and `kit.save('first', kind)`:
- **Play 1:** round 1 is duck or squirrel; round 2 is the other one loose, with **heron and boar swapped**; round 3 is snail, beaver, frog.
- **Play 2:** round 1 is snail or frog; round 2 has heron swapped with one of the remaining two; round 3 is duck (wide bill), squirrel (fluffy tail), boar (spiky back).
- **Play 3 on:** either set at random, any two swapped, round 1 never the same as last time. Always random: spots and slots, which log animals join round 4, where shadows land, the praise lines. The last shadow's disguise goes rabbit → dog → bird by play number.

## 7. Layout (stage units; sprite centres)

| | landscape 1200×800 | portrait 800×1200 |
|---|---|---|
| horizon; sun, r 62 | y 440; (360, 110), sinks 80 per round | y 600; (250, 120), sinks 115 per round |
| Magnus home, 300×420, feet at +178 | (165, 432) | (165, 770) |
| log; its touch area | (765, 486), 850×64; x 340–1190, y 340–520 | (555, 700), 480×60; x 315–795, y 550–730 |
| 7 seats (feet) | x 400 + 122i, y 462, scale .56 | x 352 + 68i, y 676, scale .5 (shoulder to shoulder) |
| round 1 slot / spot, zone | (780, 200) / (780, 630), r 390 | (480, 500) / (480, 1010), r 470 |
| 3 float slots | (470,185) (780,155) (1080,185) | (150,360) (400,320) (650,360) |
| 3 ground spots | (440,630) (725,630) (1010,630) | (140,1010) (375,1010) (610,1010) |
| drop zone round an animal / a shadow | r 150 / 150 | r 180 / 150 |
| round 4 slots: Magnus (scale .75, rot 180) / A / B | (400,215) / (790,175) / (1080,200) | (215,235) / (465,300) / (680,370) |
| round 4 spots: giant / two small | (285,655) / (700,640) (980,640) | (170,780) / (355,1040) (580,1040) |
| last shadow; finale plant point (both are the hand's touch point) | (700, 620); (500, 600) | (440, 1010); (320, 1000) |
| hand at rest: nearest point in this box | x 190–1010, y 340–720 | x 190–610, y 340–1120 |
| strings: scale, gap to the right | .6, 105 | .5, 85 |
| first of the four, from the plant point: on the grass / flying | (155, −20) / (155, −180) | (147, −20) / (147, −180) |
| first of the three: on the grass / flying | (240, 60) / (240, −20) | (231, 60) / (231, −20) |
| heap centre | (760, 600) | (510, 960) |

- Small animals are about 200×156, so an animal lands with its centre exactly on the spot. In any shuffle, tied or free, two animals in the air stay at least 215 units apart. Flying, an animal at scale .6 is about 115 wide and 135 tall and the two strings are 160 apart, so nobody overlaps. Heap: four at dx −165, −55, 55, 165, dy 40 and three at −110, 0, 110, dy −35, scale .8, rot ±25.
- Touch: shadows and small animals `hit: 90` (180 across), giant shadow 150, Magnus 130. Magnus and his giant shadow have drop zones of r 190. Nearest wins.
- Loose shadows, rounds 1–3: scaleY .9, 1, 1.1. **Long shadows, round 4:** a `.long` group outside `.move` with skewX(−25) and scaleY 1.4 (the giant .7), **both around the sprite centre, not the feet**, with the puddle under the stretched feet. The giant then ends at y 780 in landscape and 905 in portrait; the two small ones stand to the right of its feet, and even the heron's beak stays clear of it. On a match a small one eases back to normal in the first 250 ms, so owner and shadow meet feet to feet; the giant keeps its shape until it slides home.
- Cast shadows: the same shape without eyes at 35%, so the loose goo is always the darkest thing on the grass. They grow as the sun sinks, **sideways rather than down, so the whole shape stays on the screen**: flip factor .4, .45, .5, .4 and slant to the right (units per unit of height) .4, .5, .6, .8 in rounds 1–4; both back to .4 in round 5, when the sun is gone. Magnus gets half of both, or his would lie all over ground spot 1 in portrait. The longest ones just fit the safe box, and the ground spots are set for that: the heron's head ends at y 799 in landscape and 1199 in portrait, the squirrel's tail on the rightmost spot at x 1199 and 799.
- `onLayout` recomputes every home, slot, seat, zone and `ctl.home` from state (round, spot index, status `loose | tied | landing | seated`), never touches a dragging sprite, and re-renders the background for the horizon.
- **Order from the back.** Layer `back`: the grass-and-sky touch sprite, trunks, the log with its touch rect. Layer `main`: seated animals, Magnus, **puddles and strands**, animals on the grass or in the air, shadows (one on its way home sits just behind its owner), the held thing. Layer `front`: the hand, and over it, in round 5 only, the `glass` (section 10). So Magnus, who fills x 40–290 in portrait, never hides who is tied to whom, and when he is the tied one the strand's end lies over his hot-water bottle like goo gripping it.
- `kit.drag` brings whatever is touched to the front, even for a poke, so one `restack()` restores this order whenever a state changes and when the finger lifts (`sprite.dragging` turns false). It runs `parent.insertBefore(s.el, held ? held.el : null)` over all sprites but the held one, because re-inserting that can make a touch screen drop the finger.
- Anything drawn swallows touches meant for what lies under it, so strands, puddles, leaves and seated animals get `pointer-events="none"` (taken off the two that leave the log in round 4). That is how the log's one touch area works through its sitters.

## 8. Art list

**Background** (static SVG, 4 layers): sky, a two-stop gradient sun.light → tangerine.light; two rows of pale trunks and round crowns (`mix(leaf.light, sun.light, .6)`, then `.35`); the clearing, a wide pale mossy ground `mix(lime.light, sand.light, .55)` with 6 darker moss patches at 8%; two big near trunks at the edges outside the play area (sprites, since they shake when touched). A full `.dusk` rect in grape.shade is tweened to opacity 0, .08, .16, .24, .3 by round; the ground must stay pale enough for the goo to be the darkest thing on it. Fireflies (8 dots, sun.light, slow drift) from round 4, full in 5. Log: cocoa, cut end sand with rings, its transparent touch rect in the same sprite. Leaves: 4 colours, pooled, at most 24.

**One function draws animal, shadow and cast shadow**: `animal(kit, kind, { shadow, ball, long })`. With `shadow` every part is filled SHADOW and faces, stripes and spirals are left out, so silhouettes always match exactly. Structure: `<g class="cast" transform="flip around y 78, Magnus 178"><g class="move">silhouette</g></g><g class="move">body</g>`; `.cast` is hidden while floating. All face left, feet at y 78. Named groups: `.legA .legB .tail .head .feature`; legs paddle ±20° when floating.

| kind | silhouette in units | colours | odd detail |
|---|---|---|---|
| heron (205 tall) | ellipse body 74×46 at (18,0) tilted −14; S-shaped neck 20 thick up to a head r 21 at (−36,−104); dagger beak to (−118,−96); crest back to (10,−124); two stick legs 9 thick | stone.light, wing stone.base, beak and legs tangerine | one stripy sock |
| duck | teardrop body 72×44 at (10,26), tail flicked up to (92,−16); head r 36 at (−38,−34); flat spoon bill 50×20 at (−88,−26); webbed feet | lagoon, belly snow, bill sun.base | three-hair tuft |
| squirrel | pear body 38×46 at (−18,30); head r 34 at (−34,−28) with pointed tufted ears; S-plume tail 60 wide, rising to (70,−70), as big as the rest of it | tangerine, belly sand.light | never lets go of its acorn |
| boar | bean body 82×52 at (8,14); six bristle spikes 24 high on the back; head r 42 at (−48,8); drum-shaped snout 34×40 at (−92,18); two tusks; four stumpy legs | cocoa.base, tusks sand.light | a daisy stuck on one tusk |
| snail | long foot 160×34 at (0,60); neck to a head r 24 at (−66,14); two stalks to (−84,−42) and (−52,−46) with knobs r 12; round shell r 56 at (24,4) | sand.base, shell berry with a light spiral | permanently half-shut lids |
| beaver | pear body 56×58 at (−6,22); head r 44 at (−20,−34), small ears r 12; paddle tail 50×26 (radii) at (76,54) | `mix(sand.shade, cocoa.light, .5)`, tail cocoa.shade with crosshatch | buck teeth, pencil behind its ear |
| frog | wide body 66×44 at (0,34); eye domes r 24 at (±34,−20); folded hind legs 34×26 at (±64,50); long three-toed feet out to ±92 | lime, legs leaf.base | mouth nearly as wide as its body |

**Ball pose** (round 3): circle r 64 at (0,14) in the animal's colour, sleepy face, plus only its `.feature`, sticking out at least 45 units: snail stalks 60 long with knobs; frog domes r 26; beaver paddle tail to the right (with ear bumps r 12); duck spoon bill to the left; squirrel plume up the right side; boar five spikes over the top.

**Magnus:** pear body 256×260 at (0,60), belly cocoa.light, fur cocoa.base; head r 92 at (0,−70), ears r 30 at (±74,−134); muzzle sand.base 108×80 at (0,−44); **nose r 26, coral.base**; eyes gap 80 r 13 with worried brows and one `.tear`; arms 52 thick. Hot-water bottle 96×84 in berry at (0,−190) with ribs, neck and stopper, tied under his chin with a lagoon ribbon. Scarf in sun.base and ocean.base stripes, 34 wide, tail 260 long in 5 segments. Face states: idle, aah1–3, choo, sorry, smile.

**Hand shadow:** one function `hand(pose)` = palm circle r 46 at (0,40), wrist 56 wide, and five capsules `[baseX, baseY, angle from up, length, width]`; poses are lerped to morph. Drawn at scale 1.5 and shifted (30, −50) from the touch point, which is the sprite's own x, y: the palm lies under the real finger and the longest tip is 190 units above it, with the hanging animals beyond. Opacity .85, but .6 over the log, so the toes show through. Goo eyes at (0,36), sliding up to (0,4) in the open pose so they peep out above the finger. In the open pose each finger can wiggle ±8° on its own.
- open: thumb −38,46,−62,62,30 · index −28,8,−16,84,28 · middle −6,0,−3,94,28 · ring 16,4,10,84,27 · little 36,18,26,64,24; spread wide = open with every angle × 1.4 and every length × 1.15
- finale, from open: hugging = middle 0,0,95,100,28 · ring 16,4,102,90,27 · little 36,26,108,100,24; in the wind = index −28,8,5,84,28 · middle 0,0,30,100,28 · ring 16,4,55,84,27 · little 36,26,85,70,24
- rabbit: thumb 30,60,120,20,28 · index −12,6,−14,100,28 · middle 14,6,12,100,28 · ring −34,38,−100,34,34 · little −30,60,−112,24,26
- dog: thumb 10,0,−6,52,28 · index −30,14,−84,88,32 · middle −30,30,−88,90,32 · ring −30,44,−92,84,30 · little −28,62,−120,70,24 (jaw swings ±14)
- bird: thumb −34,20,−70,40,34 · index 0,6,28,110,28 · middle 14,14,46,104,28 · ring 24,26,64,94,27 · little 30,40,84,78,24 (wing swings ±14)

## 9. Voice and sound

```
sorry:   'Sorry! Sorry!' (round 1) | 'Sorry.' (finale)      start: 'Stick the shadow back on!'      boop: 'Boop his nose!' (round 2)
mixup:   'Uh-oh! Whose shadow is whose?'      round4: 'Magnus needs his great big shadow!'
like:    `The ${wearer} ${LIKE[owner]}!` (or `Magnus ${LIKE[owner]}!`)   LIKE = heron 'wobbles', duck 'waddles', squirrel 'zips', boar 'stomps',
         snail 'creeps', beaver 'slaps', frog 'hops', bear 'sneezes', each + ' like a ' + owner
home:    `Down comes the ${name}!` | `Snap! That's the ${name}'s shadow!` | in round 3 `Pop! It was the ${name}!`   (about every second match, never the last of a round)
round3:  'Brrr! They all look the same. Look closely!'
look:    snail 'Look for the long, long eyes!' frog 'Look for the big round eyes!' beaver 'Look for the flat tail!'
         duck 'Look for the wide beak!' squirrel 'Look for the fluffy tail!' boar 'Look for the spiky back!'
cheers:  'It fits!' | 'You sorted out the muddle!' | 'You spotted the difference!' | 'BOOM! Magnus is back!' (if he lands last, else 'Even the giant one!')
whose:   'One shadow left! But whose is it?'      yours: "It's YOUR shadow!"      tickle: 'Go and tickle everybody!'
hold:    'Hold on tight! Press and hold!'      pat: 'Give Magnus a pat!'      stayed: 'Every shadow stayed on!'
bye:     `Can your hand make a ${puppet} too?`   puppet = rabbit | dog | bird
```
`kit.instruction` is used for start, boop, mixup, round3, round4, whose, tickle, hold and pat. Play never waits for a line, and **Tipi never talks over herself**:
- `kit.instruction` cannot queue, so call it when the line before it is over: that line's start + 420 ms + 62 ms per letter (the kit's own estimate). If the child has already done it by then, drop it.
- `home`, `like` and `look` are small talk: skipped whenever a line is still running or an instruction is waiting. Only a cheer and `hold` may cut another line short.
- A ready-made mix-up (rounds 2 and 4) gets its `like` line with the pair's second go, once. In rounds 2–4 Magnus's sorry is only the two hums.

Kit sounds as named above. `kit.synth`: **shlup** (sine 180→520 Hz in 90 ms through a low-pass opening 400→2500 Hz, plus a 20 ms noise tick), **quack** (sawtooth 300→220 Hz, band-pass 900 Hz, 110 ms), **ribbit** (square 140 Hz, gain chopped at 32 Hz, 180 ms, sweeping up), **sorry** (two soft triangle hums, 165 then 124 Hz, 180 ms each), **aah** (triangle rising a tone per step, breathy noise under it), **choo** (Magnus's full-size CHOO: noise, band-pass 1600→420 Hz over 350 ms, with a triangle 400→110 Hz; it bursts at once, unlike the kit's `sneeze`, which says "aah" for .42 s first), **wind** (looped noise, band-pass 400→1400→300 Hz over 1800 ms), **woof** (sawtooth 220→110 Hz, 120 ms). Giggle and squeak pitch per kind: snail .7, boar .75, beaver .85, heron 1, duck 1.15, frog 1.25, squirrel 1.5.

## 10. nextMove, testing, build order

| state | returns |
|---|---|
| nose glowing before the sneeze, rounds 2–4 | `{ tap: {x, y} of the nose }` (inside Magnus's touch circle, so the hint hand points at the right thing), for as long as he waits |
| rounds 1–4 | first a tied shadow, else any that has splatted: `{ drag: [shadow, owner] }`; after a miss, the shadow last missed. Turned round to `{ drag: [owner, shadow] }` if the child last held an animal, and always for the second match of round 3, so the robot plays both ends |
| last shadow hopping in; waiting | `null` (0.7 s); `{ drag: [lastShadow, nearestAnimal] }` |
| tickle time, any animal untickled | `{ drag: [hand, …the nearest untickled ones, up to three] }` |
| finale, from the first "aah" until 3000 ms are collected | `{ hold: hand, ms: 3000 - held + 300 }` |
| Magnus bowing his head | `{ tap: Magnus }`, then `null` until the win (4.5 s) |
| anything else: after a round's last drop, shadows in the air, all seven tickled, CHOO and heap | `null` (1.8 s; 0.5 s; 1 s; 4.6 s) |

**A poke must not give the answer away.** The kit shows the hint hand after every press on a draggable thing that moved less than 14 units, by asking `nextMove`. So in rounds 2–4, once the child has completed a drag, a flag `poking` makes `nextMove` return `null`: set in `onGrab`, cleared when the thing is pulled 14 units, or else when the finger is up (`sprite.dragging` is false) *and* the poked thing's move has ended. The child then sees the two matching moves, which are the real clue. In round 1 a poke does bring up the hand, because there it teaches dragging. The 7 s idle hint and the two-miss hint work in every round.

**Round 5 wiring.** When round 5 starts (1.2 s after the last drop; earlier it would block the other sprites), switch off every `kit.tap` and `kit.drag` (the ground's too). From then on one function, `touchAt(pt)`, answers every landing by distance, with the same answer functions as before, so pressing on top of an animal still counts. `kit.pointer` ignores every finger but the first, so it is called from two places. (1) The pointer's `down` calls `touchAt(pt)` and sets `extra.enabled = true`; its `up` sets it back to `false`; its `move` steers the hand. (2) `glass`, one transparent sprite (rect −1500, −1500, 4200×4200), last in layer `front`, has `extra = kit.tap(glass, pt => { touchAt(pt) })`, off at first. While it is off a touch falls through to the pointer; while it is on every later finger lands here. The callback must not return a promise, or the kit answers the next finger with a wiggle only.
The robot never makes a mistake and has one finger, so test by hand. Rounds 1–4: all 7 animals wearing every shadow, from both ends, and the snail wearing Magnus's; drags let go just past and just short of halfway; a second finger resting on the grass, the log or Magnus during a drag; every animal touched while it hops in, stands, is pulled down, lands and hops up; the sky touched beside a floating animal; in portrait, the strand from spot 1 to slot 1, pulled and tied; the nose poked ten times at every moment of a round, and left alone in rounds 2–4 (hint hand in round 2, his own CHOO at the stated times); pokes in rounds 2–4 without a hint hand; every cast shadow on the outermost spots, whole, on a 4:3 tablet and an upright phone.
Round 5 and finale: a touch at every moment; all seven tickled by separate taps in both orientations, the rightmost sitter last, the hand staying open with every catch in view; three animals tapped within half a second, all three jumping on; **a thumb resting on the left edge from the start of round 5 to the pat** while the other hand wakes the shadow, tickles all seven and pats Magnus; a whole hand laid flat at the reveal, on the grass and on the log while tickling, and at "Hold on tight", its fingers lifted one at a time; two hands mashing from the first "aah", with no CHOO before both strings stand.
Build order: art function with silhouettes → goo drag from both ends, strand and fling → pull home → moves and wrong matches → rounds 1–4 with the nose → hand → finale. If time runs short, cut the bird puppet, never the wrong-shadow joke, the hand or an answer to a touch.

## 11. Menu icon

Forest clearing in honey light, ground pale moss. Magnus's head fills the upper two thirds: berry hot-water bottle tied on top, eyes squeezed shut, huge red nose, mouth in a wide "aah", striped scarf whipping out to the right. In the lower right a glossy ink-purple frog-shaped shadow with two white eyes peels off the grass and looks up at him. No text; ids start with `shadow-sneeze-`.
