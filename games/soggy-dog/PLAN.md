# Soggy Dog (farm / grow)

`game.json`: `{ "id": "soggy-dog", "title": "Soggy Dog", "land": "farm", "lane": "grow", "say": "Soggy Dog!", "skill": "Cause and effect in order: seeds, then water, then sunshine" }`

## 1. Pitch and skill
Waffle is a bouncy farm dog with fur like a heap of thick swinging cords, and whatever he rolls in, he shakes out. The child dips him in the pond, the seeds or the sunshine and lets go, and one giant wobbling BRRRR-POOF turns a dusty garden green and fixes a small animal's problem each round. In the last round he has all three in his fur, falls asleep instead of shaking, and the garden grows ON THE DOG.

**Skill:** cause and effect over steps, and remembering an order of three (seeds, water, sunshine). A child who can't do it yet learns it here: each step first appears alone with its result right behind it, and the plant itself looks like what it needs (empty mound, open beaks, shivering bud).
**The one law:** what goes into the fur comes out of the fur. Seeds + water = a shoot. Shoot + sunshine = a flower. The law holds everywhere: in the garden patch, on open ground, and in the end on Waffle himself. That is why a child can see the big joke coming one second early.

## 2. The hero: Waffle
A clumsy, over-excited dog who thinks everything is the best thing that ever happened. A sprout! A sock! His own tail! He never understands that he is the one making the garden, and every plant astonishes him.
- **Silhouette:** a wide heap of cords (230 × 215) with a big round nose, one ear hanging, the other standing up like a flag, and a tail like a second, smaller mop.
- **Odd detail:** his right ear is always inside out, pink lining showing. Only a POOF flips it the right way. He squints up at it, thrilled, then one second later *fwip*, it is inside out again.
- **For sharp eyes:** after each round one tiny sprout (30 tall) stays on his head. One, two, three. They are the first to bloom in the finale.
- **Eyes always visible**, big (r 16, gap 66), with the fringe parted round them. They look where the finger is or last was, and at what the active plant needs when he is idle. Grin with a tongue that flaps a beat late. `breathe(.02)`, tail wags at 2 Hz, ear flag sways; after 5 s idle he picks up his own ear in his mouth and offers it to the child (never in the last picture, where he just beams).
- **Moves:** hops, never walks. Every third hop home he trips on his ear, slides 60 on his nose with his bottom in the air (`slide` pitch .6, `thud` vol .3), and pops up beaming.
- **When something grows** (one of three, shuffled): chases his tail for two turns and falls over; play-bow, then three bounces and "ruff!"; runs up, gives the plant one lick (it wobbles, `giggle`), runs back.

## 3. The toy
### Carrying him
He hangs from the finger and swings: a damped spring on the angle in degrees (`v += (-60*a - 5*v + .9*fingerVx) * dt; a += v * dt`, clamp ±34). His three rows of cords follow 60, 120 and 180 ms later at gain 1, 1.4 and 1.8. Paws paddle in the air.
| in the fur | looks like | sounds like while carried |
|---|---|---|
| nothing | light, bouncy | `rustle` vol .25 every 140 units |
| water | swells like a sponge to 1.25, 1.42, then 1.6 times his size (one step per 350 ms in the pond), cords long and dark, swing half as fast, drips fall behind him | each drip plinks: `marimba`, random from C5 D5 E5 G5 A5, vol .16, lower the bigger he is |
| seeds | 24 fat seeds stuck on like sprinkles | `shaker` at each end of the swing |
| sunshine | cords glow gold and stand up a little, eight short rays turn slowly behind him, tiny sparks | soft `click` crackle (pitch 2, vol .08) and warm `choir` C4 E4, vol .1, once a second |

Loads add up: he can be soggy, seedy and glowing at the same time. A dip loads at once, as soon as his middle reaches a spot (section 7), so sweeping through is enough. **Letting go inside a spot** is a short bath, never a dead end. Pond: he sits up to his chin blowing bubbles (`bubble` every 400 ms, random pitch), swelling. It is a tight fit: the water swells over its brim with him (up to 1.36 times as wide) and only his tail hangs out over the side. Seeds: he wriggles on his back, legs in the air. Sunshine: he lies belly up, one leg twitching. A tap on him there makes a splash, a wriggle or a sigh and doesn't start the bath over. He can be picked up at any moment. If he isn't, he gets out by himself. **In round 1** he climbs out after 1.8 s, hops to the sprout and shakes there: dunking him is enough to win. **In rounds 2 to 4** he hops after 2.5 s to his home spot with his whole load and does **not** shake it out. He sits there with his cheeks puffed, trembling from nose to tail as if holding in a sneeze (`hum` pitch 1.4, vol .1), and stares at the active plant. He holds it until he is touched, or called (section 4).
### THE SHAKE (let go outside a spot)
Durations at power 1. This is the heart of the game: build and tune it first.
| ms | what happens |
|---|---|
| 0 | He lands, with one squash of 110 ms. (Let go in the sky, he falls first, 200 ms, `slide` going down, `thud`; the clock starts on the ground.) |
| 120 | **Freeze.** Nothing moves, not even breath or tail. He looks straight at the child. The nose twitches once: *pip* (`squeak` pitch 1.5, vol .15). |
| 320 | **The wobble** starts at the nose alone, then travels back: nose, face, front cords, middle cords, back cords, tail, each .85 rad behind the last. Angle grows from 3° to 22°, speed from 6 to 14 Hz. **brrrRRRR** rises with it. |
| 550 to 1150 | **The spray:** 14 blobs (18 at higher power), 40 ms apart, launched round him like a sprinkler, each a high arc of 500 ms. The 7 for the target go first (landed by 1290), then 4 for the nearest props and guests, 3 for the glass. |
| 1320 | Everything stops dead for 120 ms. One last drop flicks off the tail tip: *plink*. |
| 1440 | **POOF.** In 90 ms he is a perfect round fluffball, 1.5 times his size, eyes huge and round, ear the right way out. Holds 450 ms, blinks twice. |
| 1980 | The cords drop back row by row (3 × 90 ms, `rustle`), *fwip* goes the ear. |
- **On the glass:** blobs (70 to 110 wide) smack onto the inside of the screen (scale .3 → 1.15 → 1 in 120 ms, `tap` pitch .6) at least 200 from Waffle, hold 400 ms, then slide down 250 to 450 units in little stops and starts, leaving a thin shiny trail, and fade. Seeds squeak down (`squeak` pitch .5). Sunshine blobs drift up instead, like warm lens spots. Touching one pops it (`pop`): each is a `kit.tap` sprite (`hit` 65) from a pool of six. While it is parked, or whenever Waffle is within 200 of it, its `pointer-events` is `none`, so it never gets between a finger and the dog.
- **Mashing makes it bigger.** Each tap during a shake (let go without moving 14 units) adds 4 blobs, 200 ms and one tone, up to 4 times; it never restarts, so mashing can't hold up the spray. A tap after the dead stop starts the next shake as soon as the cords are down. Each new shake within 5 s of the last raises the power (brrr a tone higher, POOF +.15, +120 ms). The fifth shake in a row makes him dizzy: he sits with spiral eyes, tongue out, one hiccup with a bubble (1.2 s, any touch ends it), and it starts again from 1.
- **Dragging him away mid-shake never loses a load.** The load leaves the fur in one moment, at 550. Before that the shake just stops and everything is still in his fur. After that he goes POOF in the child's hand, and the whole spray still comes: the 7 target blobs land on the plant and count, wherever he is by then.
- **Three styles** (the first two shakes are always *From the nose*, then 60/25/15 %): *From the nose* (above) · *False start*: brr... stops, "hm?", 350 ms of nothing, then BRRRR · *Forgot the tail*: after POOF the tail is still going; he turns, stares, claps both paws on it, and it stops.
- **Shaken dry** (2.2 s), dust flies and one lost thing falls out of his fur, a different one each time: stripy sock, teaspoon, boot, tennis ball, tiny trumpet, half a sandwich (`boing`, `ding`, `thud`, `drum`, `toot` pitch 1.6 vol .4, `munch`). He is delighted to see it again. It lands where it can be seen (in the picture and in front of the patch, never under it). Touched, it hops and makes its noise again and stays a little longer. Then it rolls to the hen, who tucks it under herself like an egg; touched there, it still makes its noise and she puffs herself up. She ends the game sitting high on a wobbly heap.
### Free gardening and scenery
- **On open ground** the law works too. Water: a tuft of grass pops up. Seeds: 4 seeds lie there, and the next wet shake within 220 units turns them into 3 small flowers. Sunshine: everything within 260 grows by a third and turns its face to him. At most 24 ground things; the oldest sinks away.
- **Scenery** answers when it is touched or splattered. **Bucket:** `ding` at pitch .7, a third higher for each splat it holds; the fourth makes it tip over with a `splash` and it starts again. **Hen** (dozing on the scarecrow's hat): puffs into a small fluffball of her own, opens one eye, "hmph" (`hum` pitch 1.6), sinks down. **Scarecrow:** a leaf sprouts from a sleeve, up to six. **Barn:** the doors rattle and a cow says one low "moo" from inside. **Fence:** posts play C4 to C5 as `marimba`. **Cloud:** asleep on the ground it is a trampoline (`boing`), up in the sky it squeezes out three drops. **Spots touched by a finger:** pond ripples and burps a bubble, seeds hop, sunshine hums; Waffle leans that way, tail spinning. **Bare ground, the garden patch included:** `rustle` and `kit.puff` (n 4) in the colour of the ground; from the patch three crumbs of soil hop up, from green ground three blades of grass. Scenery without an answer of its own (mounds, shadows, grass) lets the finger through to what lies beneath, so no point of the picture is ever dead. **Sky and hills:** a small white `kit.puff` (n 5) with a soft `whoosh` (vol .25). For Wim, the plants and the guests see section 4.

## 4. Beat by beat
Four rounds, four dots (`kit.progress(round, 4)` as each begins). Each round a guest arrives with a problem that a plant fixes, and both stay for good. Waffle can be picked up at all times; only the finale has short moments when he can't.

**At the patch the garden always answers in full view.** Every shake there runs in the same order, right load or not (ms at power 1, counted from the shaking place in front of the plant; if he is let go anywhere else in the patch he first hops there, 250 ms):
| ms | |
|---|---|
| 0 to 1290 | He shakes, and the 7 target blobs land. If it was the right load, the first gulps already play above his head |
| 1440 | POOF, held 300 instead of 450 |
| 1740 | He hops aside to his home spot at once (300 ms); the cords fall and the ear goes *fwip* in the air |
| 2040 | The stage is free. The plant answers and the next step begins, or Wim springs up with his joke (section 5) |

**Wim** is a worm in the front row of the patch, and the game's only pointer. His head comes out of one hole and his tail out of another beside it. The tail says two things:
- **What to fetch:** it holds up a round sign with a picture, a **seed**, a **drop** or a **sun**. A sign goes up at once only the first time its step ever appears: the drop in round 1, the seed in round 2, the sun in round 3. After that it shows only after a misfit, after 5 s without a touch, or when the child asks by touching Wim, so round 4 is truly from memory.
- **Where to bring it:** the moment Waffle carries what the plant needs, Wim tosses the sign over his shoulder. The tail becomes a beckoning finger: it curls "come here" twice, points down at the mound, and starts over. This happens in every round, because the order is the thing to remember, not the place.
- **Touched** (`hit` 75, on his head and on his sign) he ducks with a `pop`, comes up out of the other hole with a `giggle` (300 ms, head and tail change places) and shows what he has to say right now, sign or beckoning finger, in every round. Ten touches are ten rounds of peekaboo.
- **The active plant, touched** (`hit` 80; in round 4 the whole strip is one sprite and starts where the finger is), acts out its need in 600 ms. The droopy sprout pants towards the pond (`rustle` pitch .6). The empty mound puffs dust out of its hole (`rustle`). The beaks snap and peep (`click`, `squeak`). The bud shivers and leans to the sun (`click` chatter). A grown plant wiggles and its guest does what it does when it is touched later; each flower of the last strip is plucked like a string (C5 D5 E5 G5 A5). **The guest, touched before its rescue** (`hit` 65 to 80), plays its problem once, bigger, with its own sound (guest table below).
- **Calling Waffle:** while he sits there with what the plant needs in his fur, at home or still in the bath, a touch on Wim or on the plant calls him: "ruff!", he hops over (400 ms) and shakes there. So "find the worm!" works for a child who drags him to the worm and for one who taps it.
### Opening and round 1: water (about 20 s)
- **0 ms** A brown, dusty garden. In slot 1 a droopy sprout, bent double, tongue out, panting towards the pond. Next to it the first guest with its problem. The seed sack is tied shut. On the third spot a small cloud lies fast asleep, flat on the ground like a cushion.
- **0 to 900** Waffle bounds in from the left (3 hops), trips on his ear, slides to his home spot, sits up beaming. Playable from 900. At 300 Tipi says `LINES.start`, seven words that say who Waffle is and the one thing to do; Wim's drop sign at 1100.
- **The demo waits for the voice:** 300 ms after the promise of the start line has resolved (about 3 s in; the same when muted), and only if nothing has been touched, he does a small dry shake (half length) and the sock falls out, without a voice line. So the verb is shown and every word is heard. The guest's own line follows when his cords are down, or at the first touch.
- **Cannot go wrong:** the pond is the only spot open, and its radius is 150 here. Wherever a wet Waffle is let go, he perks up, **hops to the sprout first** (400 ms) and shakes there, so the child sees from the start where a load belongs. In the pond he gets out by himself (section 3). Nothing counts as a miss: a dry shake at the sprout only makes it cough and pant harder towards the pond. The tied sack only rustles.
- **Growing (1.8 s):** from 1290 on, three gulps travel up the stem (`bubble` pitch 1, 1.2, 1.4), it trembles for 300 ms, and with Waffle out of the way it shoots up in three jerks (`slide`) past its full height, sways back, and opens.
- All at once (1.2 s): the guest is saved (table below), Waffle is thrilled, a sprout stays on his head, the ground round slot 1 turns green (circle grows in 700 ms), and `kit.cheer()` runs over it with the guest's own line from section 9 ("You made cool shade!"). The next round starts right after; its guest hops in while the child can already play. From letting go to the next move: under 5 s.
### Round 2: seeds, then water (about 35 s)
- The next guest hops in to slot 2, an empty mound. At 500 ms the rope on the sack snaps, the sack tips over and seeds pour out: *flump*, and from then on they load him. Wim's seed sign. `LINES.seeds`, and the worm it speaks of beckons as soon as there are seeds in the fur.
- **Seeds shaken at the patch:** three fat ones land, *tup, tup, tup* (`pluck` pitch 1, .9, .8), and sit half in the soil with tiny beaks wide open like baby birds, peeping (`squeak` pitch 1.6, vol .12 every 900 ms). The soil is pale and cracked. `LINES.thirsty`.
- **Water:** the beaks gulp, the soil goes dark, the plant shoots up and opens. Guest, thrill, sprout, green, cheer, as in round 1. Seeds and water in one trip also work: the seeds land first, 500 ms later the water.
- **Learning where costs no trip.** Once per play, the first time a needed load is let go on open ground, he shakes only half of it out. The usual free grass or flowers pop up, but he still drips, is still speckled or still glows: the load is kept. The plant and Wim wave at him with all they've got, and after the POOF Tipi calls "Over here, Waffle!" From then on, in every step of every round, the 7 target blobs of a needed load (and of the water right after the seeds, if he carries both) fly to the plant in one long arc (700 ms) and count, wherever he is let go or tapped, while the other blobs still make grass or flowers where he stands. The skill is the order, not carrying without a slip.
### Round 3: seeds, water, sunshine (about 45 s)
- Next guest, slot 3. No signs: the child does two known steps alone. `LINES.again`, and `LINES.beaks` once the seeds are in.
- **After the water** (same clock as the table above; the scenes overlap, so the child can go on after 3.3 s): **2040** a **shut bud** comes up (130 tall), blue-nosed and shivering (`click` chatter), and leans as far as it can towards the third spot · **2600** it sneezes (`sneeze` pitch 1.7) and the cloud lying there opens its eyes, looks down at the glow under its bottom, "oh!" · **3000** the cloud lifts off and floats sideways out of the picture (1600 ms), to come back high in the sky · **3300**, while it is still floating, a pool of warm gold spreads where it lay, a beam stands on it (`choir` C4 E4 G4), Wim holds up his sun sign, and the step begins with `LINES.sun`. From 3300 the sunny spot loads Waffle, even if he is already being held over it.
- **Sunshine shaken on the bud:** gold blobs; it stops shivering, stretches, yawns, and bursts open. Cheer as before, then: "Seeds, water, sunshine!"
### Round 4: from memory (about 30 s, then the finale)
- Three baby bees wobble in with tiny empty buckets. They turn them over: nothing. They try the scarecrow's nose, then Waffle's. A touched bee shakes its bucket upside down (`ding` pitch 1.8): empty. The last brown corner, a long strip, has five empty mounds. `LINES.bees`. No signs unless a try doesn't fit or the child asks Wim. Wim sits at slot 2's place, right behind the strip. The bees hover one to his left and two to his right, never in front of him or his sign, and a touch near him is always meant for him. Seeds fill all five mounds with beaks (`LINES.beaks`). Water brings up five shivering buds (`LINES.buds`).
- **Leftovers.** When the strip has used a load, a little of it stays on Waffle for good: 8 seeds on his back after the seeds step, a few drips at the tips of his cords after the water step. A misfit leaves nothing. Leftovers are only drawn, from their own variable `leftovers`: no swelling, no plinks, no shaker, and they never count as a load, not in `nextMove`, not in section 5, not for the nap.
- **The nap** starts when the buds are up and Waffle, with real sunshine in his fur, is let go, tapped or called anywhere but in the pond or the seeds (the sunny spot counts). If he carries sunshine together with a load the strip still needs, that load comes out and the glow stays on him until the buds are up. So the nap never skips a step, and when it comes a child can see all three on him: seeds, drips, glow. In this round sunshine never leaves his fur in a shake: if the buds come up while one is running, he falls asleep out of it (before its spray, or when his cords are down), so the step can only end in the nap.
### Finale: the garden dog (about 45 s)
| ms | the nap |
|---|---|
| 0 | Drag goes off, the raw pointer on (section 7). He lands, freezes, the nose twitches... "brr... brr..." like a car that won't start. |
| 700 | An enormous yawn (900 ms). Eyelids sink. He turns round once and flops down (`thud`). One snore. The beam slides over and rests on him. "Shhh. He's asleep!" (short, so that it is over before the silence) |
| 2300 | Silence. Bees, guests, Wim and the hen lean in. A seed in his fur twitches. **700 ms of nothing: the child's moment to guess.** |
| 3000 | *Plink.* A green shoot on his head. Then nine more all over him, 90 ms apart, `pluck` C4 D4 E4 G4 A4 C5 D5 E5 G5 A5. Touching him makes him mumble and brings up the next one early. |
- **Touches from 0 to 3000** never move this clock, so the moment to guess stays, but they are answered: on Waffle one paw kicks and he gives a sleepy `hum` (pitch .8, vol .15); elsewhere everything answers as usual at half volume.
- **3900, bloom him:** `LINES.bloom`. Every touch or rub on Waffle opens the bud nearest to the finger (within 120; anywhere on him opens the next one). The flowers are the three kinds this child grew today, in turn. Each plays the next note of a tune (C5 E5 G5 E5 A5 G5 E5 D5 G5 C6, `bell`), his paws run in his sleep, his tail thumps. At blooms 3, 6 and 9 a bee lands, drinks and fills its bucket. If nothing is touched for 4 s one opens by itself.
- **The tenth is on the tip of his nose** and swells and shrinks with his snores. When it opens he opens one eye. Then the other. Cross-eyed stare at the flower. Looks left at himself, looks right. His tail spins so fast that it lifts his bottom 40 off the ground. `LINES.garden`. (1.6 s) Then drag is on again. Carried, he sheds petals with every swing; the spots still splash and sparkle at him, but load nothing. Once he is let go, his drag and **every `kit.tap` go off** (`enabled = false`, ground and sky too), so that each touch, wherever it lands, reaches the raw pointer.
| ms | the biggest shake (starts when he is let go, or tapped) |
|---|---|
| 0 | He lands. Total silence, 700 ms (a touch only makes his nose twitch). The guests grab their plants, the hen opens both eyes, Wim pulls his hole shut. |
| 700 | The nose alone: *pip. pip. pip.* |
| 1100 | **BRRRRRR**, twice as long and deep as ever (45 to 320 Hz, 2.2 s, up to 26°). Props rattle (`shake()`, one after another). 30 flowers spin off in a spiral, one every 65 ms, and land with a plucked note each: hen, scarecrow's hat and hands, bucket, five fence posts, barn roof, every guest's head, Wim's umbrella, three on the glass, sliding down. **Every touch anywhere throws three more**, on the hen and the barn too. |
| 3300 | Stop. 450 ms of silence. One petal floats down. *Tik.* |
| 3750 | **POOF, and the fluff fills the WHOLE SCREEN** in 260 ms: nothing but cream-coloured fur (the ball art, scaled until it covers `stage.view`) and two enormous round eyes, r 80, gap 300, in the middle. They blink, look left, look right, then follow the finger. |
| 4010 | **The fluff is a toy.** It stays for 1500 ms, plus 400 for each touch, 2500 at most. A poked eye (within 130) squeezes shut for 350 ms, *squeak*, a little higher each time. Poked fur sinks into a dent 200 wide and springs back, *boing*. |
| 5510 (6510 at most) | The fur falls together again (500 ms, `elastic`), and behind it the last brown corner has become a meadow. Everything is green, all five buds are open, the bees are busy, everyone wears a flower. All taps are on again. `kit.progress(4, 4)`, rising harp of `pluck`. "Look what Waffle shook out!" He sits in the middle, a flower tucked behind the inside-out ear, looking round, amazed: a garden! Two seconds in which everything answers to touch, then `kit.win()`. |
### The six guests (three per play, each can take any of rounds 1 to 3)
| guest and problem, seen without words | touched before the rescue | grown plant and rescue | touched later |
|---|---|---|---|
| **Hot snail:** red cheeks, sweat drops, shell steaming, fans itself with a leaf | fans three times as fast, a big puff of steam, `whoosh` pitch 1.6 | **Daisy parasol** opens above it, a pool of shade falls; it slides on sunglasses, "aaah" | parasol twirls, `whoosh` |
| **Piglet** hops and hops to see over the fence. Two ears hop up behind the fence whenever it is down | hops twice as high, still not high enough, `boing` pitch 1.5 | **Beanstalk** lifts it in three jerks, and it is nose to nose with another piglet, who was hopping on the other side. Two squeals, noses rub | stalk bounces, `boing` |
| **Three ducklings carrying a red door**, but no house. They stand it up, open it, walk through, sigh | knock on their door (`tap` × 3), look behind it, one puzzled quack | **Pumpkin** swells and wobbles; they press the door on (`click`), knock, go in; the windows light up | door opens, one quack, door shuts |
| **Freshly shorn sheep**, woolly head on a thin bare body, knees knocking, teeth clicking | shivers so hard that it slides sideways and hops back, `shaker` | **Cotton bush** pops like corn, puffs fly over and stick until she is a ball | a puff flies off, thinks, flies back |
| **Frog musician:** puffs his cheeks, blows into his empty hands, "pfff", looks into them | cheeks as big as he is, a long "pfff" (`whoosh` pitch .6) | **Trumpet flower** bends down to him: a TOOT that blows everyone's fur back | toots the next note up |
| **Mouse with pillow and nightcap:** yawns, lies down on the hard ground, turns, sits up | thumps the pillow flat (`thud` vol .3), flops down, pops up again | **Tulip** opens; the mouse climbs in, petals close and puff in and out with its snores | petals part, one eye, close again |

## 5. When a try doesn't fit
It is always the garden that answers, through Wim, and only when Waffle is out of the way. The order from section 4 goes on: **2040** Wim springs up (`kit.miss(wim)` gives him his *boing*) and does his gag in 700 ms · **2740** the right sign goes up, 1.3 s after the POOF · **2900** the help below, if it is due.
| shaken at the patch | needed | what happens |
|---|---|---|
| water | seeds | a fat mud bubble grows, *blorp*. Wim comes up under a tiny umbrella and spits out a little fountain |
| sunshine | seeds | the soil toasts; Wim comes up in sunglasses, lying back, then remembers |
| seeds | water | seeds bounce off the open beaks, *tik tik tik*. Wim is covered in them like sprinkles, does his own tiny shake, brr-poof, a worm fluffball |
| sunshine | water | the seeds hop on hot soil, "ooh ooh ooh"; Wim's tongue hangs out |
| water or seeds | sunshine | the bud gargles and squirts a long jet across the garden onto Waffle's nose (he loves it), then shivers harder with Wim |
| nothing | anything | dust; Wim sneezes, the lost sock lands on his head |
- **What counts as "at the patch"** depends on the load. With what the plant needs, it is the whole wide zone in section 7; the next step's load waits its turn (water lands 500 ms after the seeds, sunshine stays in his fur), and anything else he brushed on the way just bounces off: an extra load never turns a right one into a misfit. With a wrong load or none, it is only right on the active plant (within 170) or on the strip. Everywhere else is open ground, and play there is never a miss. Neither is a wrong shake while the plant is still busy. A plant never goes back a step.
- **Help** starts after two misfits, or after three shakes in one step that brought the plant nothing (so tapping Waffle over and over is noticed too). It lasts until the step is done: the right spot performs (pond: a fish jumps through a ring of water every 2 s; seeds hop; the gold pool pulses), the other spots dim to 60 %, Wim holds up the sign, the help line becomes the instruction, and `kit.showHint()` shows the whole trip as soon as Waffle sits still.

## 6. What changes between plays
Three of six guests, at least two of them not in the last play (`kit.save('last', ids)`), never the same one first; they also decide which flowers grow on Waffle. He arrives still wearing last time's flower behind his ear (`kit.save('flower', kind)`). Shake styles, lost things, thrilled reactions, blob notes and the nap's place (wherever he was let go) vary by themselves.

## 7. Layout (stage units; ground point of each thing, for Waffle his middle)
Layers: `stage.background` (sky, hills, barn, fence, brown ground, green ground inside 4 growing clip circles) · `back` (ground and sky for touches, spots, patch, props, plants and guests from far to near, then Wim and his sign on top) · `main` (Waffle) · `front` (front lip of the spot he is in, blobs, glass, full-screen fluff; all with `pointer-events="none"`, except glass blobs that can be popped).
| | landscape 1200 × 800 | portrait 800 × 1200 |
|---|---|---|
| ground starts / fence | y 270 / posts y 190 to 285 | y 250 / y 170 to 265 |
| barn, 300 × 230 | 1010, 265 | 610, 245 |
| scarecrow, 160 × 250, hen on his hat | 495, 400 | 250, 408 |
| Piglet's friend, behind the fence, for slots 1, 2, 3: between two posts, clear of the scarecrow and the screen edge, next to where the beanstalk lifts Piglet | x 790, 984, 1022 | x 94, 340, 575 |
| bucket, 100 × 100 | 100, 395 | 700, 1140 |
| pond, 270 × 150 | 180, 520 | 400, 1085 |
| seeds, 230 × 130 | 350, 705 | 140, 900 |
| sunshine, 230 × 120 (the cloud lies on it until round 3) | 320, 345; beam 330 tall | 660, 900; beam only 130 tall, top at y 770, well below the patch |
| Waffle at home, 230 × 215 | 430, 530 | 400, 840 |
| garden patch, rounded | x 565 to 1195, y 415 to 625 | x 40 to 760, y 440 to 600 |
| slots 1, 2, 3 (plant 30 left, guest 50 right of it) | 680, 520 · 880, 475 · 1080, 520 | x 160, 400, 640, y 520 |
| where he shakes: rounds 1, 2, 3 · round 4 | 660, 860, 960, y 674 · 900, 580 | x 235, 400, 560, y 704 · 400, 580 |
| last strip; five mounds | 900, 700, 540 × 130; x 690 to 1110 step 105 | 400, 690, 680 × 110; x 120 to 680 step 140 |
| "at the patch" with the needed load | x ≥ 560 | y ≤ 740 |
| "at the patch" with a wrong load or none | within 170 of the point 40 below the active slot; round 4: the strip and 60 round it | the same |
| Wim: head, sign (r 48) | slot x - 10, 605 · slot x - 95, 610 | the same |
- Grown plants are 260 to 290 tall and at most 150 wide, guests 110 to 140. A plant with its guest is 225 wide; in landscape the slots are 200 apart and the middle one stands 45 higher, so neighbours read as front and back row.
- The spots lie on a curve in the order seeds, pond, sunshine (landscape from bottom to top, portrait from left to right), so one sweep can collect all three. Held by his middle, no straight way crosses a second spot; held low by a paw he may brush one, which costs nothing (sections 4 and 5).
- **Loading a spot:** while he is carried only his MIDDLE counts, within 120. The finger counts at one moment, when it lets go: within 105, and only if it has moved at least 60 since the grab (then he plops in; if his middle is in another spot, the finger wins). At home his paws hang 99 from the seeds, so this keeps a tap or a tug there from being a trip. In round 1 the pond has 150 for both.
- **Touch:** Waffle `hit` 135, spots 100, plants 80, Wim 75, props and guests 65 to 80. Wherever he is let go, he lands inside x 120 to w - 120 (190 while swollen with water), y 330 to h - 90, so never under a button or half off the screen. If a shake on open ground leaves him in front of the patch, he hops home. During the nap he is moved (200 ms) into x 250 to 950, y 330 to 640 (portrait x 200 to 600, y 400 to 950).
- **Ground and sky** are two screen-filling `kit.tap` sprites at the bottom of `back`, not a `kit.pointer`: the kit follows one finger at a time, so a palm resting on a raw pointer would lock Waffle. The raw pointer is on only in the finale. While he sleeps it gets just the touches on Waffle, whose drag is off; from the biggest shake to the end of the fluff, with all taps off, it gets everything.
- **Turning the screen:** loads, step, plants, guests, ground things (stored as fractions of the safe box) and bloom count live in variables; `onLayout` only places them, and leaves Waffle alone while he is dragged.

**How to wire the drag.** `ctl = kit.drag(waffle, { hit: 135, lift: 1, keep: true, targets: () => [{ x: stage.w/2, y: stage.h/2, r: 4000 }], onDrop: () => true, onGrab: () => { held = true; }, onMove })`. `onMove` loads the spots and keeps the last finger point and the farthest he has been from where he was grabbed (`moved`). One `kit.frame` loop does the rest: `if (held && !waffle.dragging) { held = false; letGo(); }`. The flag is set in `onGrab` because a quick tap can begin and end between two frames. While he isn't held, the loop keeps `ctl.home` equal to his position. Swelling, swing and poof act on groups inside the art, never on `sprite.scale`. `letGo()`:
1. **Place.** `waffle.set()` at the clamped position, or `waffle.to()` if he falls from the sky; both stop the kit's own glide home. The kit also halts a hop on touch, so after a tap in mid-hop he hops on to where he was going. If the hop ends under the finger, he stays where it took him (`stood`): the kit's glide would send him back to where he was touched.
2. **Landing.** After less than 14 units of movement the kit has just called `waffle.wiggle()`: 480 ms of up to 10°, right through the freeze. The newest reaction replaces the running one, so he gets his own short squash: `waffle.react(110, k => ({ sx: 1 + .14 * (1 - k), sy: 1 - .18 * (1 - k) }))`. A tap during a running shake just clears the wiggle: `waffle.react(1, () => ({}))`. Never use `waffle.squash()` here, nor `waffle.hop()` for a hop that ends in a shake: both finish with a 340 ms squash.
3. **What next.** In a spot: the bath. A shake running and `moved` under 14: that shake gets bigger. Otherwise the shake, or the nap. A grab ends a running hop or shake once it has moved 14.

## 8. Art list
- **Waffle** `g.swing > g.size >` tail (5 cords) · back cords (9) · ball (hidden: circle r 112 + 26 rounded tufts, `sand.light` on `sand.base`) · 4 paws · middle cords (9) · front cords (8, parted fringe) · left ear, right ear (two versions) · face. Cords are round-ended strokes 26 wide, 70 to 110 long, alternating `sand.light` and mix(`sand.light`, `sand.base`), on a silhouette in `sand.shade` that shows 8 all round, so he stands out on both brown and green. Nose `cocoa.shade`, 64 × 48, one highlight. Lining of the inside-out ear `berry.light`. Tongue `coral`. Wet: cords mixed 42 % with a cool brown (`cocoa.light` with some `stone.shade`), so that he stands out from the dusty ground. Glow: mixed 40 % with `sun.light`. **Poses:** sit, dangle, bubble-sit, bottom-up, belly-up, poof (round white-rimmed eyes), dizzy (two spirals), holding it in (cheeks puffed, mouth a tight line), asleep (flat heap 300 × 170, 10 bud places: 3 on the head, 6 on the back, 1 on the nose).
- **Spots:** pond (`lagoon`, lily pad, 3 ripples, front lip) · sack (`sand.shade`, patch, rope) and heap of striped seeds (`cocoa` with `snow` stripes) · pool of light (`sun.light`, ring of short rays, beam fading out upwards, height from section 7). Cloud 200 wide, flat like a cushion, asleep and awake.
- **Garden:** mound dry with cracks (`cocoa.light`), mound wet (`cocoa.shade`) · 3 beaked seeds · droopy sprout (`lime`) · shut bud (`leaf`, tip in the flower's colour, blue nose) · tufts, small flowers, five strip flowers.
- **Six plants:** daisy parasol (`snow`, `sun`) · beanstalk (`leaf`, curls, two `berry.light` blossoms) · pumpkin (`tangerine`, 5 ribs) · cotton bush (`leaf`, 7 white puffs) · trumpet flower (`grape`, bell opening 90 wide) · tulip (`coral`, 3 petals that open). Each also as a single flower 70 wide with its own shape: round daisy, four-petal blossom, five-pointed star, puff, bell, cup.
- **Guests:** as in the table, big heads, `art.eyes`, one moving part each (fan, ears, door, knees, cheeks, pillow). Snail `ocean` shell, piglet `berry.light`, ducklings `sun` with `coral` door, sheep `snow`, frog `leaf`, mouse `stone`. Three bees (`sun` and `ink` stripes, 70 wide, buckets).
- **Props:** scarecrow (`ocean` shirt, sack face, straw hat) with a `tangerine` hen · tin bucket (`stone`) · `coral` barn · `snow.shade` fence · six lost things, 50 to 70 wide · Wim (`berry.light`, ringed, umbrella, sunglasses; tail with sign, tail as a beckoning finger). **Ground:** mix(`cocoa.light`, `sand.base`, .5); green ground `lime.light` with `leaf.light` patches. Sky: pale sand-blue, clearer each round. Under 1000 elements in all: 18 blobs, 6 glass blobs and 36 flowers come from pools.

## 9. Voice lines and sounds
| key | line |
|---|---|
| start (round 1) | "Dunk Waffle the dog in the pond!" |
| seeds / thirsty (round 2) | "Roll Waffle in seeds, then find the worm!" / "Now they're thirsty!" |
| again / beaks / sun (round 3) | "One more plant! What goes in first?" / "Open beaks! What do they need?" / "Brrr, it's cold! Roll Waffle in the sunshine!" |
| bees / beaks / buds (round 4) | "The baby bees need flowers. Lots of flowers!" / as above / "Shivery little buds! What now?" |
| help, by what is needed | "Seeds first!" · "Now some water!" · "Now some sunshine!" |
| bloom / garden (finale) | "Shhh. Tickle the flowers awake!" / "He's a garden! Pick him up!" |
| *said, not instructions:* guests, on arrival | "Snail is much too hot!" · "Piglet can't see over the fence!" · "They have a door, but no house!" · "Sheep lost her wool. So cold!" · "Frog has no trumpet!" · "Mouse can't find a bed!" |
| guests, saved (the cheer) | "You made cool shade!" · "You found Piglet a friend!" · "You grew them a house!" · "You made Sheep fluffy again!" · "You grew a trumpet!" · "You grew Mouse a bed!" |
| lost things (one in two, never over another line) | "Oh! There's my sock!" · "So THAT'S where it was!" · "How did that get in there?" |
| far away, law, nap, end | "Over here, Waffle!" · "Seeds, water, sunshine!" · "Shhh. He's asleep!" · "Look what Waffle shook out!" |

The garden is never called a "bed" aloud; that word belongs to Mouse. **The game keeps its own line queue**, because `kit.say(…, { queue: true })` hands a line to the browser at once, and it could then start in the middle of a BRRRR:
```js
let line = null, waiting = [], stepDue = false, shake = null;    // shake: the one that is running, { ms, poof }
const roar = () => shake && shake.ms > 320 && shake.ms < shake.poof + 200;   // first brr until 200 ms after the POOF
function speak(kind, text) {       // cuts off the line before; the late promise of a cut line then changes nothing
  const me = line = { kind }, over = () => { if (line === me) line = null; };
  if (kind !== 'cheer') return (kind === 'step' ? kit.instruction : kit.say)(text).then(over);
  waiting = []; stepDue = false; kit.after(700 + 62 * text.length, over);   // kit.cheer doesn't tell when its voice ends
  return kit.cheer(text);
}
function speakNext() {             // every frame
  if (roar() || line) return;
  if (waiting.length) speak('say', waiting.shift());
  else if (stepDue) { stepDue = false; speak('step', stepLine()); }         // looked up now, so never an old step
}
```
- **New round:** `speak('cheer', saved)`, then `waiting.push(arrival); stepDue = true` (before round 4 the waiting line is "Seeds, water, sunshine!"). **New step inside a round, and help:** `waiting = []; stepDue = true`, and `line = null` unless it is the cheer, so it is spoken in the next frame without a BRRRR. **Nothing the game does ever cuts off a cheer.** The voice button gets each new task at once (`kit.instruction(…, { silent: true })`), also while the cheer or a guest still has the word.
- **Waffle is grabbed while `stepDue`:** the arrival line is dropped, or cut if it is being spoken (`waiting = []`, and `line = null` unless it is the cheer), and the step line comes at once. So the voice button is never behind a child who is playing, and otherwise at most one guest line.
- **`roar()` can't get stuck,** because it is read from the running shake. Set `shake = null` when the cords are down, when a grab before 550 ms ends the shake (no POOF will come), and when the nap begins, which also empties the queue (`waiting = []; stepDue = false`). A grab after 550 ms leaves it running: the POOF still comes, in the child's hand.
- **Lost things** speak only if `!roar() && !line && !waiting.length && !stepDue`; otherwise their line is skipped. The cheer, "Over here", the nap and the end call `speak` directly, as soon as `roar()` is false.
- **brrr** (`kit.synth`): sawtooth 60 → 190 Hz through a lowpass 500 → 1800 Hz, volume chopped by a triangle LFO from 12 to 26 Hz (lips flapping); noise through a bandpass at 2400 Hz with the same chopping, .25 when wet, .08 when dry. Peak .35. Keep its gain node, so that grabbing him can fade it in 40 ms.
- **POOF:** noise, lowpass 3000 → 300 Hz, 180 ms, .6; sine 95 → 45 Hz; `squeak` pitch .8 after 60 ms. Full screen: the same an octave lower and twice as long.
- **Quack:** `toot` pitch 1.7, vol .3. **ruff:** sawtooth 300 → 170 Hz, 80 ms, bandpass 900 Hz, .22, twice. **Yawn:** triangle 520 → 180 Hz over 800 ms plus breath noise. **fwip:** `whoosh` pitch 2, vol .3. **Moo:** sawtooth 110 → 95 Hz, lowpass 500 Hz, 700 ms. **Landing blobs:** water `marimba` (the five notes above), seeds `shaker`, sunshine `bell` C6 E6 G6 vol .12. At most one every 45 ms.

## 10. nextMove
The first row that fits counts. `need` is the next step of the active plant (none once the nap has begun); `patch` is the place where he shakes (section 7).
| state | returns |
|---|---|
| `held && !waffle.dragging`: the finger has just lifted and the frame loop hasn't run yet | `null` |
| any shake in rounds 1 to 4, dry ones too, from the hop before it until the cords are down (2.2 s); after a right load until the next step (cloud scene: 3300) or round begins (under 5 s); after a misfit until Wim's sign is up (2.8 s) | `null` |
| `need` is in his fur as a real load, never leftovers (carried, in a spot, or at home holding it in) | `{ drag: [waffle, patch] }` |
| `need` is not in his fur | `{ drag: [waffle, spot[need], patch] }` |
| blooming | `{ tap: next bud }` (stage point) |
| flower dog | `{ drag: [waffle, up and over to the roomier side] }`, at least 250 away |
| biggest shake, 700 to 3300 | `{ tap: waffle }` (throws more flowers) |
| full-screen fluff | `{ tap: left eye }` (stage point) |
| nap (3.9 s), waking up (1.6 s), the first and the last 700 ms of the biggest shake, from the end of the fluff to `win()` (2.5 s) | `null` |
- The kit asks for the hint hand in the same event in which a tap on something draggable ends, one frame before the loop starts the shake. The first row covers that frame, the second the shake, so the hand never plays over the best joke in the game. `kit.miss()` asks for a hint 700 ms after the second miss, while this still returns `null`. That is intended: help calls `kit.showHint()` itself, once Wim's sign is up and Waffle isn't held.
- Call `kit.thaw()` as each new step begins. It restarts the kit's 7 s idle clock, so the hand doesn't give away the answer to "What goes in first?" right after a long cheer.

## 11. Menu icon
Lime meadow under a pale sky. Waffle fills the square in mid-shake, seen from the front: cords flying out to both sides like a merry-go-round, big nose, round astonished eyes, tongue sideways, inside-out pink ear straight up, one daisy on his head, six fat drops flying off. Ids start with `soggy-dog-`.

## 12. Session length
R1 20 s · R2 35 s · R3 45 s · R4 30 s · finale 45 s: about **3 minutes**, up to 5 for a child who keeps shaking things out of the dog. Robot about 80 s. **Build order:** 1. carrying, pond and THE SHAKE on an empty brown page, until you can't stop doing it; 2. loads, patch, Wim; 3. two guests and rounds 1 to 3; 4. finale; 5. the other guests, scenery, both layouts. If time is short, drop the lost things and shake styles before anything in 1 or 4.
