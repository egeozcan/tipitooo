# Laundry Goats

`{ "id": "laundry-goats", "title": "Laundry Goats", "land": "farm", "lane": "sort", "say": "Laundry Goats! Meh!", "skill": "Sorting by pattern: stripes, spots, stars and checks" }`

## 1. Pitch and skill

Meh is a plain white goat who is bored of being plain, and every pattern he eats comes out on his coat. The child tugs washing off a rubbery clothesline until it TWANGS free, launching the hens who sit on it, and feeds each piece to the goat who already wears that pattern: a zebra goat, a ladybird goat, a night-sky goat or a picnic-blanket goat, all made by the child. At the end the goats settle into the hens' nest boxes and lay the washing like eggs, pure white and neatly folded, because the patterns now live on the goats.

**Skill:** classifying by pattern, first with everything else helping, then with colour and kind of clothing made useless. **The one verb:** tug something stretchy, then let go. In the finale the same goats are touched instead of fed, and everything there fires on touch-down, so a child who is still tugging gets exactly what a child who taps gets.

## 2. The hero, and his two relatives

**Meh** is impossible to impress. He chews sideways, his lids are half shut, and he answers everything with one flat "meh".
- **Silhouette:** a loaf of bread on four stumps, droopy ears, one straight horn and **one crooked horn** (bent 50° halfway up). **Odd detail:** an underbite with one tooth sticking up; the jaw slides ±9 units sideways at 1.1 Hz, always.
- **His arc:** `h` = pieces eaten (0–6). Lids go from .55 to .25, "meh" gets higher, longer and wobblier (section 9), ears rise 6° per piece. He never smiles and never opens his eyes fully until the last three seconds of the game, when he does both at once.
- **Tapped:** at 0 ms a soft `tap` tick, the jaw stops and both eyes slide to the child; 200 ms of nothing; "meh"; the jaw goes on. The pause is the joke. (While he is slurping: tick and a glance only.)
- **Muh** (from round 2): very wide, two curled horns, a deep "MUH" that wobbles her whole body and makes everything on screen hop 6 units. **Mih** (from round 2): tiny, two horn buds, ears as long as her body, a squeaky "mih!" with a 40-unit jump on the spot. Both answer a tap at 0 ms; only Meh makes the child wait.
- **Their necks stretch** like the washing line does. That is how they reach, snatch and hug, so build one neck function with no length limit.
- **Three hens** (sand, tangerine, cocoa) sit on the line like beads. They are nosy, easily offended, and take the brunt of every twang.

## 3. The toy: a clothesline made of rubber

**The tug.** A garment hangs from two pegs. Grab it and it follows the finger 1:1 while still pegged, so the whole line stretches into a deep V behind it. That ends in a **TWANG** either way:
- **At a goat.** Within the *twang radius* (110) of the centre of any goat's drop zone (section 7; those centres lie between belly and mouth, so holding a sock at the mouth is inside too), right goat or wrong, the pegs ping off; the garment is now loose in the child's fingers and that goat opens its mouth. Let go and in it goes. (If the right goat catches it before that point, it twangs at that moment.) Twanging tells the child nothing about right or wrong.
- **Let go anywhere else,** after a pull of 60 or more (less just bounces): the garment shoots back up on its pegs and the hens fly just the same. A child who drops things halfway still gets the whole toy.

**Line model** (closed form, so it can't blow up; sub-step at 8 ms because tests run at triple speed). For s from 0 to 1 along the line:
`line(s) = lerp(A, B, s) + (0, 28·sin πs) + P · tent(s, s0) + ripple`, with `tent = s < s0 ? s/s0 : (1-s)/(1-s0)`.
- While a garment is pegged and off its home (dragged, or gliding home), `P = garment − home` and `s0` is its peg position. **The pull `L` is |P| at the instant of the twang.** When the pegs ping off, read `L`, then cut `P` to length 170 at most and let it spring: `P'' = −576·P − 4.8·P'` (about 1.2 s of wobble).
- Draw the line as one path through 24 samples, width `10 − min(5, |P|/90)`, so it thins as it stretches. Other garments hang at `line(s)`, tilt by half the slope there, and swing: `θ'' = −50θ − 4θ' + kicks`. The barn hook and the apple tree lean in up to 5°.
- **Portrait has two lines, and they are one rope** round a wooden wheel on the tree: pulling one pulls the other tight (its sag goes from 28 to 0 as |P| reaches 200), and a twang on either whips both.

**The hen launch, defined by height.** During a pull the hens slide down the slope (acceleration `900 × slope`), stop 70 from the garment and queue 80 apart. At the twang they ride the line up to its *resting* place (65 ms, or 180 ms if the garment goes back up with it) and are launched from there, never from the bottom of the V:
`need(k) = 160 + 80k` for the nearest, second and third hen (k = 0, 1, 2) · `f = min(1, L / need(k))` · `rise = f × (restY − stage.view.y + 60)` · `speed = sqrt(2 · 2400 · rise)`, gravity 2400.
- So f = 1 puts a hen's feet 60 above the visible top on **every** screen: a rise of about 260 on a phone held sideways, 350 on a tablet, 880 on an upright phone (0.9 to 1.7 s in the air). There is no speed cap.
- **The very first twang of the game uses f = 1 for all three hens, whatever the pull,** 60 ms apart. After that an ordinary feed (L from 160) always sends the nearest hen off the screen, and a long pull across the farm (L over 320) sends all three.
- Beyond `need(k)`, longer pulls add time out of sight (`5 × (L − need)` ms, at most 900), one loose feather per 60 units, and a sillier landing: backwards, then upside down, hanging by her feet. Pulling further is always funnier, and children find that out by themselves.

| touch | sight | sound |
|---|---|---|
| grab a garment | cloth stretches lengthwise up to 1.3, goats look up and lick their lips | `rustle`, and its name (section 9) |
| pulling | line thins; **hens slide down the slope** towards the garment and bump into each other | creak synth each 45 units further out, pitch rising with the length |
| TWANG | the pegs spin off or the garment flies back up, line whips, **hens shoot up** | twang synth, then each garment still hanging rings a marimba note from left to right (C5 D5 E5 G5 A5 C6, 60 ms apart) |
| let go of a loose garment away from the goats | it flips back up and the pegs click on | `boing`, `click` ×2 |
| tap the line / a hen | plucks it (P = 45 at that point) / she ducks flat, then one offended look | `pluck`, pentatonic from left to right / "bok!" |
| tap the sky / the grass | a gust flaps all the washing / a daisy pops up (up to 12) | `whoosh` vol .3 / `pop` |
| tap the barn / the apple tree | the top half-door flaps open, hay flies out, it swings shut / it shivers and leaves flutter down | `click` + creak / `rustle` |
| tap the hens' house (finale) | the roof jumps 20 and straw puffs out | "bok?" from inside |

Scenery is one full-screen transparent sprite at the bottom of `back` with `kit.tap`, which decides by position what was touched; barn, tree, house and line are drawn with `pointer-events="none"` so it gets their touches too. Never use `kit.pointer` here: a palm resting on the grass would count as the active finger and block every drag.

**Eating** (times from letting go): 0 bite, head shoots to the garment on its neck · 100 garment becomes a "noodle" hanging from the mouth (pattern stroke 60 wide, 150 long, wiggling tail), slurped up in three gulps, 450 ms, `slide` + `munch`, cheeks 1.6× · 550 **the pattern washes over him from nose to tail like spilled paint**, 600 ms, wavy front edge, small backwash at the end, `splash` vol .3 pitch .6, and Tipi names it: "Stripy!" · 1150 "meh". Belly grows 2.5% per piece. From round 3 the goats are greedier and all of this runs 1.4 times as fast.

**The coat is a diary.** Each piece adds a layer in its own colour that starts at the neck and reaches 100, 74, 52, 34, 20, 10% of the way to the tail for the 1st to 6th piece. So the very first bite patterns the whole goat, and afterwards the child can read every colour they fed, from tail to neck. All layers of a goat share one pattern origin, so the big motifs run on through the bands and only change colour.

## 4. Beat by beat

Five progress dots: rounds 1–4 and the finale. Four patterns; each play uses three of them, P1–P3. New washing rides in along the line from the barn, 90 ms apart, `click` each, while the cheer is still playing, and can be grabbed at once. **Drop zones and twang radii are live at the goats' final places from that same frame:** a goat still on its way shoots its neck out (220 ms) to a piece let go early, and slurps when it arrives. Nothing is ever frozen.

**Opening and round 1: Meh alone** (about 22 s). On screen from the first frame: Meh in the middle, three garments of pattern P1 in three colours and three kinds, hens on the line. All playable at once.
0.3 s "meh". 0.6 s: "Meh is bored! Pull down some washing!" Without voice: every 3 s he stretches his neck up at the nearest garment, tongue out, and falls 40 units short. The drop zone is huge, so it cannot go wrong. After the third piece his **act** starts.

**The acts.** A goat performs once nothing of its pattern is left on the line or in the child's fingers (rounds 1 and 2) and its mouth and horns are empty, 2.0–2.6 s, one goat at a time, and keeps the accessory for the rest of the game. This names the pattern as something from the world. Hens still in the air join in when they land.

| pattern | becomes | act | keeps |
|---|---|---|---|
| stripy | "Look! A zebra!" | rears, gallops off the right edge and comes back from the left (600 + 700 ms, legs ±30° at 8 Hz, `drum` pitch 1.6 every 90 ms), all hen heads follow, skids to a stop with a `puff` | upright mane |
| spotty | "Look! A ladybird!" | two feelers boing up, small wings buzz out (buzz synth), he rises 110, flies one wobbly circle r 60, the wings cut out, he looks down, drops: `thud` | feelers |
| starry | "Ooh! The night sky!" | an ink rect at .55 between hens and goats darkens the farm, 8 stars on the coat twinkle, `note` bells; the hens fall asleep, one tips backwards off the line; light returns, she wakes in mid-air and flaps back | crescent moon hung on a horn |
| checky | "Ha! A picnic blanket!" | flops flat; the hens fly down, sit on his back and clink teacups (`ding` ×3); he side-eyes them, "meh", stands up, and they slide off | melon slice on his back |

**Round 2: whatever you say** (about 40 s). *New: two plain goats, and the child makes the rule.* Meh waddles to the left; Muh trots in from the right, Mih hops to the middle (900 ms); as they come, each does Meh's opening move once (neck up at the nearest garment, tongue out, 40 short), so it needs no words that two more goats are hungry. Five pieces, shuffled: three of P2, two of P3 (or the other way round), all colours and kinds mixed. "Here come Muh and Mih! Who wants what?"
The first thing a plain goat bites is what it becomes. From then on it only wants more of the same. If the child offers a plain goat a pattern somebody else has started, **the owner snatches it:** the plain goat opens its mouth, the owner's neck shoots across the screen (220 ms, `slide` pitch 1.4), grabs it, they look at each other for 120 ms, it reels back in. The plain goat snaps at thin air, "mih?" Never a miss, and the round can always be finished. Meh already has his pattern, so he turns these down with a hiccup (section 5).

**Round 3: everything turned blue** (about 42 s). *New: colour and kind no longer help.* Six pieces ride in: two each of P1, P2, P3; only two kinds, for example three towels and three jumpers, one of each per pattern; all six colours, one each. Playable at once. Then one drop falls from the first garment, and a wave of a single colour runs along the line, one garment every 100 ms with a rising note: **every colour changes and every pattern stays,** even on a piece in the child's fingers. "Uh-oh! Everything turned blue!" Pieces already eaten keep their old colour. The new colour is the newest one on a random goat's coat, so a child who sorts by colour will try that goat and get a funny answer. All three goats now wear their pattern, and their coats are the labels. "Look at the patterns!"
**Payoff: all at once** (2.6 s). When the last blue piece is swallowed, all three goats start their acts at the same moment and get in each other's way. "All of them at once!" It needs only one rule, because every herd holds at least one of zebra/ladybird and at least one of picnic/night sky:
- The **runner** is the zebra if there is one, else the ladybird. The **sitter** is the picnic if there is one, else the night sky. The third goat does its act alongside.
- The zebra's gallop off one edge and back from the other crosses every goat's place, so he goes **straight through the sitter**. The ladybird flies to the sitter instead of circling, and the wings cut out right above. BUMP (at 1200 ms at the latest): `thud` + `ding`, the sitter shoots up 160 with one full spin, all three hens leave through the top (f = 1) with teacups or half asleep, the night goes out like a lamp, everybody else hops 40, and mane, feelers, moon and melon fly up and land **crooked, and stay crooked**.
- 1700: the goats lie in a heap and blink. "Meh." 2200: they shuffle back to their places, and three round tummies gurgle one after another.

**Round 4: the scarf** (about 25 s). *New: one thing with two patterns.* A very long scarf is flung over the line from the barn. One end has Meh's pattern, the other end Muh's (sides random), and the pompom in the middle has Mih's. "One long scarf! Two ends!" All of it can be grabbed from the first frame.
- **The ends come first,** and look like it: every 2.5 s each free end swings out and wobbles, while the pompom hangs still. Each end is tugged like a garment while the other stays put. The cloth between an end and the pompom belongs to that end: grab it there and the end flies into the hand (150 ms). The right goat clamps its end in its teeth and holds on; a wrong one hiccups it back.
- **The pompom before that** is sewn on, so it is a toy on the rubber line: pull it like a garment (V, creak, hens sliding), let go, TWANG, and it is back. Never a miss. Only Mih, who wears its pattern and stands right below, opens her mouth and stretches up for it. Let go at her and she bites, and up it goes with her neck stretching after it like chewing gum, until it pings out of her teeth: "mih!" "That one is for Mih! Ends first!" After any pompom tug both free ends swing out at once, and Meh and Muh each stretch towards their own.
- **When both hold,** the pegs ping, and the scarf hangs tight between them right above Mih, who stares up at the pompom. "Pull the pompom... and let go!" Now it is the pompom that moves, bouncing upwards every 1.5 s. The child tugs it in any direction: the scarf stretches, both goats skid inwards on braced hooves (a quarter of the pull, at most 90 each), creaking. Let go after 110 units or more and **both goats are catapulted together, slurping, and BONK noses** in the middle (350 ms, `thud` + `ding`, six stars circling, everybody else hops 20). A shorter tug just bounces, and the third tug always works. The pompom shoots 300 up, hangs there for a moment and drops into Mih's mouth: "mih!" Then the two noses come apart with a `pop`, and **they have swapped noses:** Meh's muzzle wears Muh's pattern and hers wears his. They squint at them. "Bonk! They swapped noses!"

**Finale: the eggs** (about 40 s).
1. *0–3 s.* Tummies gurgle. The hens' house rolls in behind the goats from the right (900 ms, `drum` clatter), with three straw nest boxes. One after another the goats hop in, turn round once and sit down like hens, necks straight up. Muh's box is too small, and its sides creak outwards.
2. *About 15 s.* **The picture invites from its first frame:** every goat with something left inside has a round belly that bulges over the straw and bounces, and the corner of a white bundle peeks out from under it. One goat at a time bounces twice as big, cheeks blown up, looking at the child and then down at its own belly (moves on after 3 s). Under the first of them a bundle slides halfway out by itself, creaking, and sticks there wobbling. "So full! Give them a tap!" Goat, belly, box and bundle all count as one big touch area.
   Each goat takes three touches, in any order. 1: a flat "bok.", he rises 20 and one folded white bundle rolls out from under him and plops in front of the box. 2: "bok. bok." and another. 3: eyes squeezed shut, trembling for 450 ms, "bok bok bok-**MEH!**" and all the rest pop out in a fountain, 70 ms apart, landing in a tidy pyramid. **Every piece the child fed comes out, in its own shape, with no pattern at all.** A fast tapper loses nothing: each touch squashes the belly at once with a tick, and the three steps queue up, at least 450 ms on screen each.
   After the very first bundle all hens gasp: eyes huge, wings over beaks, 700 ms of silence (*hush*). "They laid the washing!" When a goat is done, a hen flies down, sits on the pile and broods it, extremely proud.
3. *About 4 s, hush.* The barn door creaks. The farmer shuffles out in a white vest, long white socks and, instead of trousers, the laundry basket held up by braces. The farmer pulls a bundle from under a hen, holds it up, `puff`: plain white pyjamas and a plain white nightcap. The farmer looks down. Then at three magnificent goats. Then down again. "Poor farmer! All plain!" The hush ends with the `puff`: from then on a goat can be touched for its hug and the farmer giggles, and the long look stops as soon as somebody hugs.
4. *About 12 s.* **Again the picture asks first,** repeating every 2.5 s: the farmer holds out both arms and leans towards Mih; Mih stretches her neck a third of the way and falls short, exactly like Meh's opening move; the trousers, still plain, wobble. "Tap a goat for a hug!" Touch Mih or Muh: the neck stretches right across the screen, she rubs her cheek on the farmer, twice, and **her pattern washes over one part** (first the trousers, then the shirt). The farmer giggles and leans towards the next goat. Touch the farmer: a giggle, a wobble at the knees, and an arm pointing at the goat who is reaching. Touching Meh before the other two gets a flat "meh" and he looks away. When only he is left, he looks left, looks right, sighs, and reaches a third of the way as if by accident. Touch him and he lays his chin on the farmer's shoulder: the nightcap turns.
5. *About 5 s, hush until the win.* The farmer twirls once in odd pyjamas the child put together, and holds out both arms to Meh. Everyone looks at Meh. Chew. Chew. The jaw stops. 900 ms of silence. His eyes open all the way for the first time, his mouth opens in a huge underbite grin, and he grows to 1.5: **"MEHHHHHHHH!"** (1800 ms). The line twangs, all hens leave through the top of the screen, five apples drop, the nightcap blows backwards. "Meh LOVES it!" Hold 1200 ms, `kit.win()`.

**Hush** (one flag, three quiet beats: the hens' gasp, the farmer's entrance, everything after the last hug). Every touch still answers at once, but only with a very soft tick (`tap` vol .12) and one tiny sight: the nearest hen's eyes dart to the finger, Meh's ear twitches, the farmer clutches the basket or the braces. No voices, no gusts, no plucks, so mashing cannot spoil the silence before the MEH. Touches on goats during the gasp are queued and count afterwards.

## 5. When a try doesn't fit

**Who catches what.** `targets()` is built for the piece in the hand, and is empty until it has been pulled 60, so a tap never feeds anyone. The nearest goat that catches wins. A goat **wears** a pattern from its first bite of it; the **right goat** for a piece is the one that wears its pattern or, if nobody does, any plain goat.
- A goat that would eat the piece, or have it snatched from it, catches within its full, generous radius (section 7).
- A goat that would refuse it catches only within the twang radius (110), measured from the finger or the piece's centre, whichever is nearer. That is exactly where it opens its mouth, so **an open mouth always bites**, however quick the drop and wherever the cloth was grabbed.
- Let go on such a goat but outside that radius (still inside its full one), it says "mm-mm" and shakes its head, and the right goat calls out as after a hiccup. Not a miss, because the child may have been on the way to somebody else; after two of these the right goat reaches for that piece.
- Anything else goes back up and is **never a miss**. So a correct drag dropped halfway costs nothing: with the places in section 7, every straight way from the middle of a garment or a scarf end to its goat stays at least 135 clear of the others.

**The hiccup** (a goat with a pattern is given a different one; times from the bite). 0 he slurps it halfway · 100–500 the new pattern washes from his neck to the middle of his back · 500–900 the coat flickers between the two patterns every 100 ms, eyes crossed, cheeks bulging, ears spinning · 900 **HIC!** and `kit.miss()`: the head jerks up 40 and the garment shoots back to its pegs with one full spin (it can be caught in mid-air); the wrong pattern runs back out of the coat (250 ms) · 1320 `click` `click`, line plucked, hens duck.
- At the same time the **right** goat perks up: ears up, licks its lips, its coat shimmers from neck to tail, and it calls "MUH!", so a wrong try is a good joke *and* shows the pattern on both goats side by side. Tipi: "Spots! Who else is spotty?"
- **If nobody wears that pattern yet** (early in round 2, when Meh is fed out of habit), that question has no answer, so Tipi says "Hiccup! Meh only likes stripes!" and all plain goats perk up and lick their lips.
- **Two misses in a round** (`help.js`): the right goat stretches its neck until its open mouth is **right under that garment** (165–190 below its middle; anywhere else it would seem to want the garment that hangs there), its body pulsing slowly, and the garment wiggles every 1.6 s. The neck runs in front of the other goats but behind the washing, in an arch if it goes sideways, and faces in its way are drawn in. The hint hand shows the drag of this garment to this mouth. **A drop at that mouth counts** like one at the body. While the garment is in the child's hand the mouth stays open, never draws back from it, and follows at 205 when it is carried off, even to the wrong goat. Only one goat helps at a time: the one for the latest miss, then the one before. If the child picks up something else, it relaxes until the hand is empty. The same goes for the ends of the scarf, where halfway is near enough.
- **Four misses:** when that garment is picked up, only the right goat opens its mouth; the others turn away with their lips pressed together. A piece bumps off them, "mm-mm" (two low `hum`s, a gentle head shake), and goes home. Not a miss.

**What a drop does, in every state.** Each goat has two waiting places, its horns (Mih: her ears). Pieces there swing along with the head and are taken in order. Touching them touches the goat: it answers as always, and the clothes on its horns swing with a soft tick.

| the goat is | a drop on it |
|---|---|
| free, or still walking to its place | eaten, snatched by its owner, or hiccuped |
| slurping, washing or hiccuping | hangs on a free horn with a `boing`; tried when the mouth is free, and only then eaten or hiccuped. Same for a piece it snatches. So in round 1 all three pieces can be dropped in a row |
| slurping with both horns full, or holding a scarf end | head shake, the clothes on its horns flap, the piece springs home. Not a miss. (A plain goat does the same if the piece's owner is that full) |
| in its act, on screen or off | it has no drop zone and no twang radius, so the piece springs home with a `boing`. Not a miss |
| anything, but the pull was shorter than 60 or the goat doesn't catch it (see above) | springs home. Not a miss |

Kit: `onDrop` is async: `arm(piece, false)`, wait for its turn on the horn, then return `true` at the bite, or `arm(piece, true)` and `false` at the HIC; the kit's own glide is the flight back. **`arm(piece, on)` is the only way to switch a piece on or off:** it sets `ctl.enabled` and the element's `pointer-events` (`none` when off) together, because the kit swallows a touch on a sprite whose handlers are off, and nothing behind it would answer. So **nothing inside such a sprite may set `pointer-events` itself**: that would overrule the `none`, and an invisible scarf strip would stay behind as a dead spot, right over the pompom on an upright screen. Use it for clothes on horns and for scarf ends held in teeth. The pompom has one target that covers the whole screen, so its `onDrop` decides everything: `false` goes back, `true` is the catapult.

**How a child who can't sort by pattern yet learns it here:** round 1 joins one word to one look three times over and ends in an animal that has it (stripy: zebra); in round 2 a goat wears whatever it was given, so the coat is a huge sample next to the thing in the hand; the word is spoken as the pattern spreads; in round 3 the colours visibly change while the patterns stay; and a clash shows both patterns on one goat.

## 6. What changes between plays

`kit.save('skipped', pattern)`: the pattern left out last time is P1 this time, so the next play always opens with an act the child has not just seen. P2 and P3 are random; which goat gets which is the child's choice. That gives 24 herds, and four different pile-ups in round 3. Random: garment kinds and colours, order on the line, the colour of round 3, the sides of the scarf, which hen faints or falls. The farmer's pyjamas are the sum of it all, so they differ every time.

## 7. Layout (stage units; a goat's x,y is the ground between its feet)

| | landscape 1200×800 | portrait 800×1200 |
|---|---|---|
| horizon | y 470 | y 700 |
| line(s) A → B | (70,165) → (1130,165) | upper (50,170) → (750,170), lower (50,480) → (750,480) |
| garment centre | peg point + (0, 92) | same |
| 3 garments | s .28 .5 .72 | lower line, s .2 .5 .8 |
| 5 garments | s .12 .31 .5 .69 .88 | lower s .2 .5 .8, upper s .33 .67 |
| 6 garments | s .1 .26 .42 .58 .74 .9 (170 apart) | lower and upper, s .2 .5 .8 |
| 3 hens (84 tall) | on the line, s .2 .5 .8 | on the lower line, s .2 .5 .8 |
| Meh in round 1 | (570,745), scale 1.05, facing right | (380,1090), scale 1.15 |
| Meh / Mih / Muh | (215,745) 1 facing right / (600,745) .68 facing left / (975,745) 1 facing left | (155,1015) .85 / (410,1060) .62 / (630,1015) .85 |
| drop zones: centre, full r (twang radius 110 from the same centre) | (270,585) 200 / (555,625) 180 / (900,585) 200; round 1 (620,590) 290 | (200,890) 195 / (400,945) 170 / (590,890) 195; round 1 (440,910) 330 |
| scarf over the line at / ends / pompom | s .36 and .64 / (380,350) (820,350) / (600,290) | lower line s .34 .66 / (210,660) (590,660) / (400,610) |
| scarf held tight: mouths / pompom | (330,500) (860,500) / (595,470) | (280,810) (525,810) / (400,790) |
| bonk point | (600,480) | (400,800) |
| nest boxes, width × height | Meh 300×230 at x 195, Mih 260×230 at x 545, Muh 240×230 at x 880, floor y 700, goats sit at y 695: moved to the left, so that the farmer never hides a face | Meh 300×230 at x 190, Muh 240×230 at x 610, floor y 935, goats at y 930; **Mih 200×160** at x 400, floor y 1120, goat at y 1115 |
| piles (3+2+1 bundles; rows from the bottom) | bundle 64×46, at each box centre (Muh's at x 872), rows y 770, 732, 694 | bundles at **.8**; Meh's at x 215 and Muh's at x 558, rows y 1005, 975, 945; Mih's at x 400, rows y 1175, 1145, 1115 |
| farmer, 140 wide, feet at | 313 tall, **(1045,790)**, right of all goats, walks past them from the barn at x −420 | 260 tall, **(676,1185)**, from behind the tree at x 960 |

In portrait Mih stands in front between the two bodies, under their heads, so the way down to her is clear on both sides. Portrait finale, checked for overlaps: Mih's box x 300–500, Meh's pile 138–292, Muh's pile 474–642, farmer 615–737, open arms up to 800.

- Touch: garments `hit: 82`, scarf ends 90, pompom 95, hens 65. The drawn scarf takes no touches; each end sprite carries an invisible 110-wide stroke along its half, up to 95 short of the pompom (redrawn as it moves). Once a goat holds an end, that stroke moves to the pompom, so grabbing the cloth of a held half tugs the pompom. The kit's `hit` circle sits at a sprite's 0,0, which is a goat's feet, so leave it out for goats and put a transparent circle r 130 at (0,−140) in their art (Mih 160 before scaling) and one r 110 in the head group, so that clothes on the horns are inside. In the nest boxes swap both for a rect as wide as the box, 330 high (Mih in portrait 230), from the floor up.
- In the nest boxes Mih and her box are drawn in front of the other two (she moves to the `front` layer, right behind the front of her own box).
- Layers from the back: background, scenery catcher, hens' house, line, hens (`back`); farmer, goats, garments (`main`, so a hugging head lies on top of the farmer); straw lips of the boxes, bundles, apples (`front`). Give everything untouchable in `front`, the night rect and the noodles `pointer-events="none"`, or they will swallow touches meant for goats.
- `onLayout` recomputes lines, homes (`ctl.home`), goats, boxes, bundles and farmer from state (round, slot index, `pegged | loose | on a horn | eating | eaten`). It never touches a dragging sprite; cut `P` to 0.

## 8. Art list

**Background:** sky `mix(lagoon.light, ocean.light, .4)` down to `mix(sun.light, snow, .5)`; two soft clouds; pale hills in `mix(lime.light, snow, .4)`; grass `mix(leaf.light, lime.light, .5)`, a darker strip at the front. Barn at the left edge (its own sprite, coral at 60% towards sand, half door, iron hook); apple tree at the right edge (its own sprite, leans, crown r 190, 6 apples, the rope wheel in portrait). In portrait the barn wall and the trunk are tall enough to hold both lines. No small detail behind the washing.

**Cloth rule:** all cloth is **white with big coloured motifs**: ground `mix(snow, colour.light, .22)`, motif and thin hems (8) in the full colour. The goats are white too, so a pattern looks the same on both, and washing without its pattern is simply white. Colours: coral.base "red", ocean.base "blue", leaf.shade "green", grape.base "purple", tangerine.shade "orange", berry.base "pink". SVG `<pattern>`s, `userSpaceOnUse`, ids `laundry-goats-<pattern>-<colour>`:

| pattern | motif | grid | on an upright phone (1 unit = .49 px) |
|---|---|---|---|
| stripy | bars 34 on, 28 off, across the garment, upright on the goat | – | 17 px bars |
| spotty | circles **r 24** | 76 apart, rows 62 apart, every other row shifted by half | 23 px |
| starry | `starPath(32)`, all point up | 88 apart, rows 76 apart, every other row shifted by half | 30 px |
| checky | chessboard of 36 squares | – | 18 px |

Two or three motifs on a garment are enough: shift the pattern's origin per kind so that at least two whole ones show and none is cut into a crumb. **Coat versions:** the same patterns scaled 1.3 for Meh and Muh and **1.65 for Mih**, so her motifs on screen (× .62) are never smaller than those on the washing. Three whole stars on her flank are plenty.

**Garments** (about 150×190 and chubby; pegs in a `.pegs` group at (±45, −92), art in a `.cloth` group that stretches from the top): sock (fat L, shaft 84 wide, ribbed cuff), jumper (T-shape with arms hanging, collar), towel (rectangle with fringe), shorts (wide waistband, two legs), bobble hat (dome, brim, bobble), pyjama bottoms (two long legs, drawstring). Round 3 uses only towel, jumper, shorts and pyjamas, which show the most cloth. Pegs: cocoa.light, 14×40. White bundles: a plump folded rectangle 64×46 with its garment's outline pressed in with snow.shade, and a tiny stone.light bow.

**Goat** (one function `goat({kind})`, facing right, mirrored in an inner group; numbers for Meh): shadow 130×22 · 4 legs 34×70 at x −85, −45, 40, 78, hooves stone.shade · tail leaf at (−138,−165), flicks · **body** loaf from (−135,−190) to (105,−50), snow with snow.shade lower right; the same path clips the `.coat` group · **neck** stroke 62 from (80,−150) to the head, same coat fill · **head** at rest (120,−225): pear 110×120, white so the face stays readable; ears 60×28 (patterned); horns sand.shade; muzzle 84×52 in `mix(sand.light, coral.light, .35)`, mouth at (140,−190); jaw 92×30 with the tooth; beard; cheeks; eyes gap 52, r 12. Face states: sleepy (lid by `h`), look up, crossed, squeezed shut, wide open, grin, lips pressed.
Muh: body ×1.28 wide, curled horns, long lashes, lid 0. Mih: head 1.25× for her size, horn buds, huge ears. In the nest boxes a `.belly` bulge over the straw, scaled by what is left inside.
A coat layer is a path with a wavy leading edge; redraw its `d` while it moves so the motifs stay still and the edge runs. `goat.pose({head, rot, mouth, eyes, neck})` is eased in one `kit.frame`.

**Hen:** egg-shaped body 90×84, coral comb, tiny legs that grip the line, one wing group; states sit, slide, fly, duck, gasp, sleep, brood, eyes that can follow a finger. **Farmer:** pear body, round nose, white curls, white vest, long white socks that wrinkle at the ankles; groups `.basket` (with braces), `.shirt`, `.trousers`, `.cap` (each clips its own wash). **Scarf:** an 84-wide stroke with a pattern fill in two halves, fringed end sprites 110×110, pompom r 62. **Hens' house:** cocoa boards, little roof, two wheels, straw in sun.light.

## 9. Voice and sound

```
start:   'Meh is bored! Pull down some washing!'                                        strong, instruction
word:    'Stripy!' | 'Spotty!' | 'Starry!' | 'Checky!'                                  light, as the pattern washes over a goat, every correct piece
name:    `${Stripy|Spotty|Starry|Checky} ${sock|jumper|towel|shorts|hat|pyjamas}!`      light, on grab, only if nothing at all is being said
become:  'Look! A zebra!' | 'Look! A ladybird!' | 'Ooh! The night sky!' | 'Ha! A picnic blanket!'     strong
round2:  'Here come Muh and Mih! Who wants what?'                                       strong, instruction
snatch:  `Cheeky! ${Spots} go with ${spots}!` | 'Ha! Snatched it!'                      light
clash:   `${Spots}! Who else is ${spotty}?`          only if another goat wears it          light
         `Hiccup! ${Meh} only likes ${stripes}!`     if nobody wears it yet                 light
round3:  `Uh-oh! Everything turned ${blue}!`  then  'Look at the patterns!'             strong, the second is the instruction
pile-up: 'All of them at once!'                                                         strong
round4:  'One long scarf! Two ends!'   'Pull the pompom, and let go!'   'Bonk! They swapped noses!'   strong, first two instructions
pompom:  'That one is for Mih! Ends first!'                                             light, when Mih bites it too early
cheers:  'Yum! You made that coat!' | 'Three goats, three patterns!' | 'You sorted all of it!' | 'Boing! What a tug!'     strong
launch:  'Bye bye, hens!'                                                               light, first twang only
finale:  'So full! Give them a tap!'   'They laid the washing!'   'Poor farmer! All plain!'   'Tap a goat for a hug!'   'Meh LOVES it!'     strong, tap and hug are instructions
```

**One small `talk(line, strong)` decides who may speak,** because `kit.say` interrupts. A light line is dropped while a strong one plays, and replaces another light one. A strong line cuts off a light one, and waits for a strong one to end; waiting strong lines form one queue and are spoken in that order. An instruction comes with a test, `talk.instruct(line, { after, stillToDo })`: a quick child may have done it before its turn comes, and then it stays unsaid. The voice button repeats an instruction from the moment the task begins, not from when Tipi gets round to saying it. An instruction turns light as soon as the child has let go of a piece in that round (or of the pompom): it has done its job, and the word may cut it off. So in round 1 "Stripy!" is heard three times, however early the child starts.

**End of a round,** from the last bite: 550 ms the word · 1150 "meh" · 1500 the act and its line (at most 1.7 s, the act lasts longer) · when the act is over, at about 3800, `kit.cheer(line)`; at the same moment goats and new washing move in, playable within 900 ms · cheer + 2200 the next instruction, so it never cuts off the cheer. Round 3 puts the pile-up where the act is; its wave of colour starts at cheer + 2200.

The goats are never spoken by Tipi; their voices are synths.
- **meh(f0, ms, h):** sawtooth at f0 falling 6%, 80 ms of "m" (low-pass 350 Hz, half volume) opening into "eh" (band-passes 550 Hz Q4 and 1750 Hz Q6 in parallel), gain chopped by a sine at `8 + h` Hz, depth `.25 + .1h`. Meh: f0 `200·(1 + .07h)`, ms `320 + 60h`. Muh: f0 95, 450/900 Hz, 500 ms. Mih: f0 480, 900/2500 Hz, 180 ms. The last one: f0 330 rising to 440, 1800 ms, depth .8, with two quieter copies a third and a fifth above.
- **bok:** triangle 420→300 Hz, 60 ms, band-pass 1100; the goats' version goes through meh's filters. **creak:** sawtooth `70 + |P|/4` Hz, 60 ms, band-pass 900. **twang:** triangle `80 + L/5` Hz with vibrato 30 Hz deep at 18 Hz, 700 ms, plus a 15 ms noise tick. **hic:** sine 300→900 Hz, 70 ms, dead stop. **buzz:** sawtooth 140 Hz, tremolo 25 Hz. **gurgle:** four `bubble`s, pitch .4–.6.

## 10. nextMove, and what to test by hand

| state | returns |
|---|---|
| rounds 1–3 | the garment just tapped, else the last missed one, else the first one hanging whose goat can take it now: `{ drag: [garment, zone centre] }`, or the open mouth if a goat is helping; its goat = the owner of the pattern, else the first plain goat |
| scarf, an end is free | the same with the ends |
| scarf held tight | `{ drag: [pompom, 210 units straight up from it] }` |
| nest boxes | `{ tap: {x, y: y − 160} }` of the goat that is bouncing big |
| hugs | the same tap point of the goat that is reaching: Mih, then Muh, then Meh |
| still eating, performing, pile-up, catapult and bonk, house rolling in, hush | `null` (6 s at most) |

Tap handlers must return at once (not a promise), so quick tapping always counts. The robot never makes a mistake, so test by hand:
- **the help after two misses, for each of the six garments of round 3 and each goat, on both screens:** no other pattern lies over the mouth or hangs between it and its garment; bring the garment to that mouth, past it to the wrong goat, and pick up another one instead;
- the hiccup with and without an owner, the snatch, every row of the drop table in section 5, poking clothes on the horns, feeding goats that are still walking in, an end on Mih, Meh first at the hugs, mashing through all three hush beats;
- **upright phone, rounds 2–4: drag every garment and scarf end towards its goat and let go at a third, half and two thirds of the way.** It is eaten or goes back up; no hiccup, no `kit.miss`;
- the pompom to Mih and to Meh with no end held and with one, both halves of the scarf grabbed by the cloth;
- **screenshot, upright phone, round 3 after the wave, with a spotty and a starry garment side by side** (force the seed): spots and stars must be told apart at arm's length, on the washing and on Mih;
- **screenshots of the first twang on all five views,** 600 ms of game time after it (950 ms on upright screens): no hen is visible. And the finale on an upright phone: no pile, box or farmer overlaps.

## 11. Menu icon

Meh's face fills the picture against the morning sky: half-shut lids, crooked horn, underbite with its tooth, and a red and white stripy sock hanging half slurped from the corner of his mouth. The neck at the bottom is already turning stripy with a wavy paint edge. Above him the line with one spotty sock and one hen staring down in shock. Ids start with `laundry-goats-`.

## 12. Session length and build order

22 + 40 + 42 + 25 + 40 s: **just under 3 minutes**, up to 4 with lots of hen launching. Build in this order: line with garments and hens (play with it until it is fun with no goats at all) → goat with neck, slurp and coat wash → rounds 1–3 with the hiccup, the horns and the snatch → acts, then the pile-up → scarf → eggs → farmer. Never cut the hens on the line, the hiccup, the eggs or the silence before the last MEH.
