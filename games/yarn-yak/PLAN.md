# Yarn Yak

`{ "id": "yarn-yak", "title": "Yarn Yak", "land": "sky", "lane": "connect", "say": "Yarn Yak!", "skill": "Counting in order to eight" }`

## 1. Pitch

Two eyes blink in the night sky with no body, so the child pulls wool off Mup, an enormous dignified yak, and strings it from star to star, 1-2-3 and back to 1. When the loop closes, the straight outline puffs up into a plump knitted duck, fox, pair of bunnies or giant cat, while Mup gets thinner and thinner with the same proud face. The last link pops her out of her coat, teeny tiny in spotty underpants; she opens her eyes, sees the stars for the first time, and the creatures the child made hop onto her as a living hat, scarf, slippers and blanket.

**Skill:** saying and finding numbers in order, 1 to 4 at first and 1 to 8 by the end, with beads on every star to count one by one.

## 2. The hero: Mup

- **Silhouette:** a huge scalloped ball of wool, four stubby hooves, two sand-coloured horns. The left horn is a neat curve, **the right one has a kink** (up, out sideways, up again).
- **The joke is that she never reacts.** A fringe of 7 fat locks covers where her eyes would be; no eyes are ever drawn on her before the finale. Her mouth is one short flat line that **does not change once** until the last three seconds of the game, when it becomes a small smile. No blush, no frown, no eyebrow. All comedy is her body being tugged, spun and shrunk under a still face.
- **Her one gesture ("chin-up"):** 350 ms after any wobble, twirl or tug she tilts her head group -6 degrees for 300 ms and lets one round puff of breath out of her nose (`kit.puff`, n 2, `shaker` vol .12). As if nothing had happened.
- **She is silent.** Tipi speaks; Mup's only meaningful sound is one tiny "Ooh!" in the finale.
- **She shrinks with every link.** Coat radius by round start: `R = [165, 138, 112, 86, 56]`. After `k` of the round's `L = n + 1` links the radius is `lerp(R[r], R[r+1], k/L)`, tweened over 400 ms. Hooves, horns and face shrink more slowly (`f = max(.62, .45 + .55*R/165)`), so she looks sillier the thinner she gets.
- **Coat layers:** tangerine, lagoon, berry, lime in shuffled order, one per round (lime, not sun, so yarn never blends into the pale stars). When a round's loop closes, the last scraps of that colour fly off (`kit.puff`) and the next colour is underneath. The creature she becomes is always the colour of that layer.
- **On each hooked link** she does one twirl, 520 ms: inner group `scale(cos(2*pi*k), 1)`, face group hidden while the cosine is negative (you see a woolly back with a stub tail). Then chin-up. A new hook restarts the twirl.
- **While the yarn is stretched** she leans towards the pom-pom (up to 12 degrees) and is pulled up to 10% wider. On release she wobbles like jelly (`squash()`).
- **Tap her** (hit 75): `squash()`, `rustle`, and something she has been carrying about in her wool drops out, tumbles 200 units and fades in 900 ms: a teaspoon (`ding`), a small bird that flies off (`squeak`), an alarm clock (`click` x3), a carrot (`pop`). Shuffled, never the same twice running. Chin-up.

## 3. The toy: a musical rubber band tied to a yak

The scale is `SCALE = ['C4','D4','E4','G4','A4','C5','D5','E5','G5']`. `twang(i)` = `kit.note(SCALE[i], {type:'pluck', ms:520, vol:.45})` plus the same note an octave up at vol .12. Star n always sings `SCALE[n-1]`, so the row of numbers is a tune that climbs. **No sliding whistle anywhere; the yarn only plucks.**

- **Pull:** the live strand is a line from the last hook to the pom-pom. Its width goes from 16 at rest to 8 at 700 units long. Below 150 units it sags (control point 40 lower); beyond, it is taut and trembles by 3 units. Every 90 units of stretch ticks one step up the scale (`pluck`, ms 90, vol .14), and coming back ticks down, so pulling to and fro plays runs.
- **Let go in the open sky:** the pom-pom flies home (kit's glide with its `back` ease), the strand vibrates (30 units, 12 Hz, dying over 700 ms), `twang` low, Mup wobbles, chin-up.
- **Hook a star:** the strand snaps straight and vibrates, `twang(k)` one step higher than the last, ring + 8 sparkles in the yarn colour, the star squashes, tints to the yarn colour and wears a loop of yarn, Tipi says the number, Mup twirls and shrinks, the eyes in the dark look at that star, jump and make their noise a bit higher.
- **Hooked strands stay playable for ever:** each is its own sprite with an invisible 90-wide stroke. A tap, or the pom-pom being dragged across it, plucks its own note and makes it shake. A finished shape is a little harp.
- **A star counts itself** (`countSelf(star)`, when tapped and after a miss): it comes to the front and swells to 1.5 (200 ms, sliding inwards if its beads would leave the safe box). Its beads, dim until now, light up **one at a time, 300 ms apart**, each with a hop and the next note up `SCALE`. Then the digit pops, Tipi says the number, and the star shrinks back. At that size the beads are 20 px wide and 24 px apart on a phone, slow and big enough for a child to count along.
- **Beckoning:** the pom-pom reaches up to 125 units towards the right star (never closer than 95), strains there with a taut, trembling strand while Mup leans after it, and at 1050 ms snaps back.
- **Everything else answers too:**

| touched | answers |
|---|---|
| Unhooked star | Counts itself. If it is the right one, the resting pom-pom then beckons (above), which shows what to do |
| Hooked star | Squashes, plucks its note, Tipi says its number |
| Sleeping star | Mumbles (`snore` vol .3), rolls over and sleeps on |
| Eyes in the dark | Squeeze shut, make their noise, dart 80 units and come back |
| Any cloud (drifting, a perch, Mup's), a perched creature | The cloud squashes flat and puffs up again, `rustle`; whoever is perched on it hops and makes its noise |
| Empty sky | 5 sparkles and a quiet bell at the finger |

**Input rules (follow exactly).** The pom-pom is one `kit.drag` sprite with `keep: true, hit: 115, lift: 1.12`. All else is `kit.tap`. Until star 1 is hooked there is a second one, an invisible patch over Mup's wool (`grip.js`): a pull that starts anywhere on her takes the pom-pom along, and a mere tap squashes her as always and brings the hint hand. A thumb resting there gives way to the next finger that pulls. Do not use `kit.pointer`: a palm resting on the sky would take the single active touch and block the pull. Empty sky is a transparent 4200x4200 rect with a `kit.tap` that uses its `pt`. Every handler begins with `quiet()`, which ends a running count or row (section 4) at once.
- **One point decides.** In the first 150 ms of a pull the pom-pom slides under the finger and stays there (`onMove(p)` runs after the kit has placed the sprite, so a `pom.set` in it wins). Every distance below is from the finger to the resting place of a star's centre. A `kit.frame` loop checks the same table, so a finger that keeps still gets its answer too.

| the finger | right star | wrong star | copycat (round 4) |
|---|---|---|---|
| comes near | within 85 it hooks, no letting go needed, and the pull carries on: one long sweep strings many stars | within 75 it ducks (scale .7, 40 units aside, `squeak` vol .3) and comes back once the finger has gone; passing is never a miss | within 75 it giggles, within 50 it is **caught** |
| stays 400 ms | | within 75: a **try** | within 75: caught |
| lets go | within 130 it hooks | within 100: a **try** | within 75: caught |

- *Try:* section 5. *Caught:* round 4. The right star always goes first. Who has just answered does not answer again until the finger has been away from it, so holding on to a star and then letting go is one try, not two.
- These sizes fit the geometry: the straight way to the right star, from the last star or from the resting pom-pom, stays at least 155 units from every wrong star and 105 from every copycat. A child who aims for the right number, or drops the pom-pom halfway there, is not answered as if it had been a mistake. (Simulated with a finger 45 units off in both directions: no false tries, and 3 in 100 pulls brush a copycat, which is a joke and costs nothing.)
- **After a hook the pull rests** until the finger is more than 110 from the star just hooked, or grabs anew. While it rests nothing ducks, hooks or answers, and letting go is silent: the pom-pom just glides to its rest spot. So stopping, trembling or overshooting on a star that was right is only ever right.
- `targets: () => [{ x: 0, y: 0, r: 1e9 }]`, so that `onDrop` hears every release. It applies the table to the last finger point and always returns `false`: the kit then glides the pom-pom to `ctl.home` (which `hook()` has already moved) and adds no sound of its own. State changes first, animation follows: a star can be hooked while it is still waking up.
- **Pom-pom rest.** Before the first link it hangs on a slack, visible strand **outside** Mup's wool, 64 to 104 units from it, against the open sky: as straight towards star 1 as it can be at least 170 from that star, 66 from her horns, 122 from the perches and 160 from the other stars (`besideMup`, always measured from her cloud). On her coat it would vanish, being the same wool. After a hook it dangles from that star on a short thread, swinging 6 degrees, at star + (0, 92), (-88, 40) or (88, 40), and after the last star also (0, -92). Clamp each spot to 58 inside the safe box; it is usable if it is at least 80 from its own star, 145 from every unhooked star and 130 from the copycat this hook brings. Take the usable spot **farthest from the right star**. There is always one, and every link is a real pull: 155 units at the least, and 270 for the last one, which has to pop Mup out of her coat.
- **Eyes' rest.** After every hook they move to the spot nearest their `e0` that is at least 130 from the resting pom-pom and clear of all stars, beads and copycats (search the frame in steps of 10; it is never more than 110 away).
- **Order, bottom to top.** `back` layer: sky rect, clouds, Mup, strands, eyes. `main`: stars, creatures. `front`: the pom-pom. So a strand's wide touch area never steals a tap from an eye or a star, and Mup never covers a digit. Art without a handler gets `pointer-events="none"`, because the kit lets such a sprite swallow the touch in silence: the strand being pulled, long tail, bead trail, things that fall out of Mup, clue pieces, pom-pom fluff, blanket band.
- **Every `hit` in this plan is in stage units on screen.** The kit's touch circle sits inside the sprite, scales with it and can grow but never shrink. So everything that changes size (stars, eyes, creatures, Mup) is an empty holder sprite that stays at scale 1 and carries the `kit.tap`, with the art as its child (`parent: holder`); only the child is scaled. A larger `hit` later on is a second `kit.tap` on the holder.

## 4. Beat by beat

Order of links: Mup to 1, 1 to 2, ... , n to 1. Rounds 1-3: a lead strand stays between Mup and star 1. **Star 1 is the vertex nearest Mup**, which depends on the layout: vertex `s` in section 8, chosen when the round begins. If the screen turns before star 1 is hooked, choose and number again; after that the numbers stay. The way from the resting pom-pom to it is clear. Rounds 2-4 number the other vertices clockwise or anticlockwise at random. Only the numbering changes; the outline data stays as it is. `kit.progress(r, 5)` at the start of round r (0-3), `(4, 5)` at finale step 3.

**Opening, 0 s.** The child arrives to a finished picture: Mup on her cloud, the pom-pom dangling beside her, star 1 awake and hopping, two white eyes bumping about in the dark. At .4 s the eyes make their noise. Tipi: "Two eyes, no body! Pull Mup's yarn!" The pom-pom works from the first frame. In every round, until star 1 is hooked, it beckons every 2.6 s (first at .7 s), star 1 hops to meet it and the eyes look at it. After 5.8 s without a hook the hint hand comes, then again every 5 s, even if the child keeps tapping about (the kit's own hand waits for 7 s without a touch); nothing beckons while it shows.

**Round 1: four stars, about 25 s. Cannot go wrong.** Creature from the HAT pool. Only the next star is awake; the others are small, dim purple, eyes shut, no digit. Hooking a star wakes the next: it yawns open, swells from .6 to 1, digit and beads pop on, one hop. A sleeping star reached by the yarn mumbles as when tapped; that is not a miss.

**Round 2: five stars, about 30 s. New: all numbers are out.** Creature from the SCARF pool. All stars are awake; the right one hops every 1.4 s (26 high, its note at vol .15). Reveal joke: the finished creature's tail is **much** too long (below).

**Round 3: six stars, about 35-40 s. New: nobody hops, the child finds the next number.** Star 1 still hops to start. Tipi: "Now you find the next number!" Two pairs of eyes: the left pair from the start; the right pair opens after the 4th hook, and both look at each other. Tipi: "Ooh, two of them!" At the narrow waist of this outline the nearest star is not the next one (clockwise, 6 is closer to 3 than 4 is), so nearest-first does not work.

**The row asks (rounds 3 and 4, once per link).** This takes over from the hopping star. When the pom-pom has been still for 1.2 s and nobody is speaking, the last two strung stars (at first the only one) pop up in order, 550 ms apart, each with its note: "Three, four..." **Then nothing.** Where the next note belongs there is a clear, silent gap, and the bodiless eyes look left, right and up for the one that is missing. The gap is the question, and it can be seen with the sound off. Any touch ends it. At 4 s the right star clears its throat (one hop with its note, the eyes swing round to it), then again every 4 s; the kit's hand follows at 7 s. So a child who is stuck gets the question, then a nudge, then the answer.

**Round 4: eight stars, about 60 s. New: copycats, and Mup is too light.** Creature from the BLANKET pool, bigger eyes (scale 1.1), deep noise. The row asks as in round 3.

*Copycats.* After three of the hooks (table `cc`, section 8) one extra star slips in close to the yarn's end. It looks exactly like the others, but its number is a 1, 2 or 3 **that is already on the yarn**, so there is never any doubt. It comes when the child is about to choose, not at the hook itself: as soon as the pom-pom is let go, or the finger has moved on (more than 110), or has stopped on the hooked star for 400 ms to look for the next number; and it waits while the finger is within 75 of its spot. Then all loose stars duck to .6 and pop up again together (260 ms, `giggle` vol .3), so nobody sees who is new and only the number tells. A copycat sits nearer than the right star but well off the straight way to it. Aim for the right number and you never touch it; go for the nearest star without reading it and it has you, finger up or finger down. So a child who strings the whole round in one sweep has to read the numbers too.
- *Caught:* it grabs the yarn like a real star, the strand bending round it, flips its digit for a laughing face, `giggle`, "Copycat! I'm three!", and the real 3 on the yarn jumps up with its note. At 700 ms it spins and pops into sparkles and the strand snaps straight. A pull in progress simply carries on; if the pom-pom was let go, the row asks again. Not a miss: catching one is a joke, and it leaves fewer stars to choose from.
- *Tap it:* it counts itself like any star. *Hook the right star:* it giggles and pops by itself (or, if it was still waiting, does not come), so there is never more than one.

*Mup flies.* When the pom-pom first gets 200 units away from Mup, she lifts off her cloud (`pop`) and is towed: Tipi "Mup is too light! Off she goes!" (a joke, not an instruction: the voice button goes on saying "Pull the yarn to one!", and after "One!" it is "Now you find the next number!") There is no lead strand now; the yarn starts at star 1 and Mup trails behind the pom-pom on a 150-unit thread. Her anchor is `pom - unit(nextStar - pom) * 150` (always the side away from the next star, so she never sits in the way), before the first hook her cloud. Each frame: `v += ((anchor - pos) * 60 - v * 5) * dt`, tilt = `clamp(v.x * .05, -60, 60)`, sometimes a full slow roll after a hook. Keep her inside the safe box by 70. Hanging upside down, same proud face.

**Clue (rounds 1, 2, 4).** Once `ceil(n/2) + 1` stars are hooked, one piece pops on beside the bodiless eyes (beak, nose and whiskers, smile) and bumps about with them. Tipi: "Who is it? Who is it?" Grown-ups and children guess out loud.

**Closing the loop.** After star n is hooked only star 1 is left: it hops, a yarn hoop pulses round it (radius 85 to 110), Tipi: "And back to one!" True in all rounds.

**The puff (the show-piece). Times from the closing hook:**
| ms | |
|---|---|
| 0 | `G5` twang, then all strands ripple in order, 60 ms apart. The lead strand lets go and snaps back to Mup. The pom-pom bursts into fluff (remove its sprite, next round makes a new one; a drag in progress ends harmlessly) |
| 250 | Strands are swapped for the creature's own outline at `k = 0` (same place, same width). The stars let go and fly up one by one (40 ms apart, 700 ms) to their own spots high in the sky, scale .2, opacity .55, where they stay for the rest of the game |
| 300-1000 | `k` goes 0 to 1 with `elastic`, overshoot capped at 1.12: each straight edge bulges, blobs swell at the corners, stroke 16 to 56, fill fades in within the first quarter. `bubble` at pitch .7, .9, 1.2 |
| 500 | The eyes dash to their place on the face (300 ms, `back`) |
| 900 + 110 each | Parts pop out, scale 0 to 1 round their own anchors: `pop`, a little higher each time |
| 1400 | It looks down at its new body, jumps (`squash`), makes its noise |
| 1500-3000 | Its daft act (section 8). Tappable: squash + noise |
| 1700 | `kit.cheer("A duck!")` |
| 3100 | It hops to its perch (scale .25), next round's stars pop in (80 ms apart) and the new pom-pom is live |

- *Round 2 adds the tail* at 1500: it shoots out behind the creature right across the sky (dash-offset over 900 ms, a fast run up `SCALE`), over the top and down until its tip pats Mup on the head twice. She does not react. Chin-up. "A fox! What a long tail!" It reels in as the creature hops off (next round starts at 3900).
- *Round 3 adds the split* at 1500: the hourglass wriggles at its narrow waist for 500 ms, then **pop**, it is two. The twins gasp, bump tummies, fall over. "Two bunnies!"

**Finale, about 35 s. Every step is the child's tap.**
1. *Last link, 0 ms:* the yarn tugs Mup three times (low twangs, three fast twirls, the last wool whizzing off), then POP (`pop` pitch .5, `kit.puff` n 20 in her colour, fringe and all). Out comes a tiny cream yak, eyes shut, in spotty underpants, hanging in the air with a flat mouth. 700 ms of nothing at all. `giggle`. "Spotty underpants!" She drifts down like a feather to her cloud (900 ms, swaying), `boing`. Tapping her from now on snaps her waistband: `twang(0)`, `wiggle`.
2. *2300 ms:* the big outline puffs up (same table), looks at Mup, hides a giggle. "A giant cat!" At about 5 s all move to their finale places (section 7) in 900 ms while Mup's cloud glides to the middle and she grows to scale 1.9.
3. *Tap Mup.* "Her eyes were always covered. Tap her!" (tap is live from 4600 ms on). The picture asks too: every 1.5 s her closed lids flutter and lift a crack, a sliver of eye shows (`lid: .75`), one soft bell each time, and they drop shut again, while the big creature and the three small ones lean in and stare at them. So with no voice too it says: tap those eyes. Tapped, one huge eye opens (250 ms), looks left; then the other. Both look up. **"Ooh!"** All 23 stars the child strung swell from scale .2 to .42 and to full brightness in a wave spreading out from her (900 ms, one soft choir chord C4-E4-G4). Tipi says nothing here. Hold 1.5 s.
4. *Tap the three small creatures, any order.* She shivers (3-unit shake at 14 Hz, `shaker` patter). "Brrr! Who can keep her warm?" The three hop up and down in turn, calling. Tapped, one hops onto her and wears itself (1.1 s; others can be tapped meanwhile), and the shiver gets a third weaker each time:
   - **Hat:** lands with a thump that squashes her flat and pushes the hat over her eyes, just like the old fringe. Half a second of nothing. The hat looks down, shuffles up, and her eyes are back, looking exactly as before.
   - **Scarf:** runs once round her, she twirls, the long tail is wound round her neck and the face rests on her shoulder.
   - **Slippers:** the twins dive under her feet, one each; she rises 14 units, tries one tiny step on each: `squeak`, `squeak`.
   - The big one, tapped too early, yawns, stretches and lies down again.
5. *Tap the big one.* It hops behind her, curls all the way round, tail or paw over the front as a blanket, closes its eyes, purrs/hums. The shiver stops. `kit.progress(5, 5)`. "You hung all those stars. Warm yak!" Slow twinkling, 2.5 s, every creature and star still tappable. In the last second Mup's flat mouth becomes a small smile, for the first and only time. `kit.win()`.

## 5. When a try doesn't fit

**First miss at a link.** One thing at a time, so words and pictures never collide; grabbing the pom-pom ends the show at any point:

| ms | |
|---|---|
| 0 | The wrong star flips its digit for a laughing face (700 ms) and shakes, `giggle`, and tells you its name: "Hee hee, I'm six!" The yarn boings back with the pom-pom |
| about 1700 (150 after it has finished speaking) | The row, this time with its answer. The last two strung stars pop up 550 ms apart with their notes while Tipi says "Three, four... five!" |
| 1100 later | On "five" the right star jumps 60 high with its note, then counts itself. From then on it hops every 1.4 s until it is hooked |

**With the finger still down** (held on the 6, waiting for it to catch): the same answer at once, but the strand only twangs and the pom-pom stays in the child's hand. The row follows when it is let go. Pulling straight on to the right star is just as good, and then no row is needed.

**Second miss at the same link:** the same giggle and name, but no row. The right star hops, a dotted trail of 7 wool beads (radius 14) walks from the pom-pom to it, and at 700 ms (or on letting go) the hint hand shows the pull. **Let go in the empty sky, on a hooked star or on a sleeping star:** no miss, only the boing. *For the code:* the kit adds up `kit.miss` over the whole round, so first misses at two different links would drop its hand on top of the row. So a first miss only does `star.shake()` and a soft `boing`; the second does `kit.miss(star)` and, 700 ms later, `kit.showHint()` (the kit has it, though KIT.md does not list it). If the pom-pom is still in the child's hand, both wait until it is let go.

**A child who can't count yet** learns it here. Rounds 1 and 2 say the row aloud while the right star shows itself, every star can count its own beads, and every pause and every miss replays the row up to the missing number. No link can be hooked out of order, so what they hear is always the true row.

## 6. What changes between plays

HAT duck/owl/frog, SCARF fox/mouse/monkey, SLIPPERS bunnies/piglets/elephants, BLANKET cat/bear/dinosaur (81 outfits); colour order of the wool (24); numbering direction, and with it where the copycats sit and what they wear; underpants (red spots, blue stripes, pink hearts, yellow bananas); what falls out of the wool. `kit.save('last', {...})` stores the last picks; never use the same one twice running, so a second play is all new.

## 7. Layout (stage units)

| | landscape 1200x800 | portrait 800x1200 |
|---|---|---|
| Frame centre (outlines, eyes and creatures use local coordinates round it) | (775, 400) | (400, 385) |
| Mup's cloud: centre x, top y, width | 170, 735, 360 | 400, 1165, 460 |
| Mup | x 170, y = 735 - 24 - R | x 400, y = 1165 - 24 - R |
| Perches (on 130-wide clouds, creatures at scale .25, hit 75): hat, scarf, twins | (85,120) (245,120) (85,290) | (105,870) (700,870) (105,1060) |
| Finale: Mup's cloud top, width 480 (760 once the big one curls up) | (600, 650) | (400, 760) |
| Finale: Mup, scale 1.9, stands 171 above the cloud top | (600, 479) | (400, 589) |
| Finale places: hat, twins, scarf (scale .36), big one (.5) | (180,215) (1015,220) (180,590) (1000,590) | (150,230) (650,230) (150,1010) (580,1020) |

- **Star:** radius 68 (about 155 across), `kit.art.star(68, '#FFF6DC', sun.base)`; digit 71 high, bold, `ink.base`, a `<text>` in the kit's font; **beads** = the digit, radius 14, on an arc of radius 98 over the top, 18.8 degrees (32 units) apart, so eight span 132 degrees; solid `mix(sun.light, '#3D3A8C', .5)`, lit `sun.base`. In portrait the arc of an outer star tilts inwards (10 degrees at most) until no bead leaves the safe box. Hooked: star in `mix(layer.light, #fff, .35)` with white rim and yarn loop. Tap hit 70. Smallest gap between two stars is 180 (146 to a copycat); the beads of neighbours touch at most.
- **Pom-pom:** radius 48, hit 115, its yarn ends tipped with cream whatever the colour of the wool. **Eyes in the dark:** `art.eyes(0, 0, 90, 26, {white:true})`, hit 75, floating 12 units.
- Stars that flew home: 23 fixed spots spread over the whole visible sky (use `stage.view`), away from the outline area in rounds 2-4: choose them near the edges and between perches; relayout on turn.
- `onLayout` recomputes everything from `{round, order, hooked, copycat, phase}`; nothing is stored in screen positions except the pom-pom while dragged.

## 8. Art

**Sky:** vertical gradient #231F52, #3D3A8C, #7A5CC0 (dusk at the bottom); a thin quiet crescent moon bleeding off the top left, no face, not interactive; tiny dust stars (radius 3, opacity .4); two pale cloud bands far below; two 150-wide drifting clouds at 35% opacity. All much quieter than the cream stars and bright wool.

**Mup in wool (R = 165):** coat = 16 points on radius .93R joined by quadratic curves whose control points sit 1.24 x further out than the chord's middle (scallops), in `shade`, same shape in `base` scaled .95 and shifted up-left; two hanging wool lines (`shade`, width 9) across the belly. Horns: strokes 30 wide, `sand.shade`, `M-62 10C-120-10-128-60-96-84` and kinked `M62 10C118 0 112-34 150-34C176-34 176-66 160-78`, placed at y -.86R. Hooves: 4 `cocoa` rounded bars 34 wide. Face group at y -.1R: cream muzzle (84x56 at y 58), broad pink nose (52x28 at y 44) with two curved nostril *lines* (never dots, they would read as eyes), mouth `M-26 90H26` width 8; fringe = lighter cap ellipse (104x34 at y -72) + 7 round-ended locks hanging to y 0-40.

**Tiny Mup (own units, body 54x60):** cream body, same two horns at width 13, two hooves, two short arms, nose, mouth `M-7 5H7` (smile: `M-8 4Q0 11 8 4`), underpants from y 12 to 58 with a `coral` waistband and pattern; closed eyes `asleep`, open eyes `art.eyes(0, -26, 42, 17, {white:true, look:[0,-.8]})`.

**The puff, one function for all creatures.** `p` = the corners, clockwise, `b` = how far the middle of edge i bulges, as a fraction of its length (plus = outwards, minus = inwards). Edge i is `Q c p[i+1]` with `c = middle + outwardNormal * 2 * b[i] * length * k`; clockwise outward normal = `(dy, -dx)/length`. `bl` = ellipses `[x, y, rx, ry]` in the same wool that swell with k. Draw path + blobs in `shade` with a 56-wide round stroke, then again in `base` with a 36-wide stroke shifted (-9, -11), blobs x .93, then a small V-stitch pattern at 12% `shade` so it looks knitted. These numbers were drawn and looked at; use them as they are. `face` = x, y, gap, radius of the eyes; `e0` = where the eyes wait in the dark; `s` = the corner that is star 1 in [landscape, portrait]. Star k + 1 is `p[(s + k) % n]` clockwise, `p[(s - k + n) % n]` anticlockwise.

```js
duck:   { p:[[-200,180],[-150,-200],[290,-70],[180,190]], b:[.10,-.16,.16,.10], bl:[[-140,-150,105,100]], face:[-150,-170,80,28], e0:[20,20], s:[0,0] }
owl:    { p:[[-170,200],[-190,-200],[190,-200],[170,200]], b:[.14,-.14,.14,.05], bl:[], face:[0,-70,150,30], e0:[0,0], s:[0,0] }
frog:   { p:[[-270,150],[-150,-130],[150,-130],[270,150]], b:[.08,.06,.08,.10], bl:[[-110,-165,78,78],[110,-165,78,78]], face:[0,-175,220,30], e0:[0,20], s:[0,0] }
fox:    { p:[[-230,40],[-190,-250],[190,-250],[230,40],[0,240]], b:[.04,-.2,.04,.12,.12], bl:[], face:[0,-10,170,24], e0:[0,-20], s:[0,4] }
mouse:  { p:[[-200,150],[-170,-180],[170,-180],[200,150],[0,250]], b:[.12,.05,.12,.05,.05], bl:[[-215,-195,118,118],[215,-195,118,118]], face:[0,-40,150,26], e0:[0,0], s:[0,4] }
monkey: { p:[[-180,190],[-240,-90],[0,-260],[240,-90],[180,190]], b:[.05,.14,.14,.05,.06], bl:[[-265,-60,70,70],[265,-60,70,70]], face:[0,-80,130,26], e0:[0,-20], s:[0,0] }
twins:  { p:[[-270,190],[-270,-190],[0,-90],[270,-190],[270,190],[0,110]], b:[.12,.10,.10,.12,.10,.10], bl:[], face:[±160,-20,90,20], e0:[±150,0], s:[0,0] }
cat:    { p:[[-230,250],[-310,40],[-270,-210],[-40,-210],[110,-60],[310,-20],[290,240],[40,260]], b:[.1,.04,-.16,-.03,.14,.12,.06,.06], bl:[], face:[-155,-40,130,28], e0:[-60,50], s:[1,7] }
bear:   { p:[[-180,270],[-300,80],[-230,-140],[-95,-270],[95,-270],[230,-140],[300,80],[180,270]], b:[.08,.04,.1,.08,.1,.04,.08,.03], bl:[[-185,-235,62,62],[185,-235,62,62],[-170,255,85,60],[170,255,85,60]], face:[0,-130,140,28], e0:[0,0], s:[1,0] }
dino:   { p:[[-150,250],[-160,50],[-310,-130],[-180,-265],[20,-70],[200,-80],[310,130],[130,250]], b:[.02,-.06,.2,-.1,.2,-.04,-.05,-.08], bl:[[-245,-200,95,78],[50,70,190,140],[-110,230,60,55],[110,230,60,55]], face:[-250,-215,76,22], e0:[60,90], s:[0,0] }
```

**Copycat spots**, by the corner the yarn has just been hooked to. One appears there if at least two and fewer than eight stars are strung. Computed for every creature, direction and layout with the rest spots of section 3: always three copycats, the first after hook 2 or 3, none farther than the right star from the yarn's end or from the pom-pom, and all at least 105 off the straight way to it.

```js
cc.cat  = { cw:  { 0:[-160,65], 2:[-155,-85], 3:[110,-240], 7:[-65,90] },   ccw: { 0:[-95,150], 6:[170,130], 4:[140,-255], 2:[-145,-25] } }
cc.bear = { cw:  { 1:[-130,-30], 2:[-70,-80], 4:[70,-85], 7:[0,165] },      ccw: { 7:[140,65], 5:[70,-80], 3:[-70,-85] } }
cc.dino = { cw:  { 1:[-320,55], 3:[0,-260], 4:[110,45] },                   ccw: { 7:[100,65], 6:[110,45], 4:[0,-260] } }
```

| creature | parts that pop out (clue first) | noise (`kit.synth` unless named) | daft act |
|---|---|---|---|
| duck | flat `sun` bill `M-212-172C-262-176-286-154-326-150C-346-146-342-126-322-126C-276-126-240-124-206-122Z`; light wing at (110,60); curled tail feather | quack: sawtooth 300 to 220 Hz, 120 ms, bandpass 900 | quacks so hard it tips over backwards and rolls upright |
| owl | beak; cream eye discs r 88 at (±78,-70); light tummy; feet | "hoo-hoo": sine 330, 330 Hz, 220 ms | head and body spin twice, ends upside down |
| frog | wide smile `M-150-20Q0 80 150-20` width 14; light tummy 150x80 at (0,90); feet | "ribbit": square 140 then 190 Hz, 70 ms each, vol .1 | hops out of the top of the picture, falls back in |
| fox | nose 34x26 at (0,130); white cheeks `M-235 30Q-90 20 0 130Q90 20 235 30Q180 190 0 255Q-180 190-235 30Z`; inner ears; striped tail with white tip | `squeak` pitch .6 | chases its tail in a circle |
| mouse | nose 30x22 at (0,60) + whiskers; one tooth; pink inner ears r 76; thin plain tail (24 wide) | `squeak` pitch 1.3, twice | hides behind its own tail |
| monkey | smile; sand face `M0-120C60-190 190-170 180-60C190 40 150 130 0 130C-150 130-190 40-180-60C-190-170-60-190 0-120Z`; inner ears; plain tail | "oo-oo-oo": triangle 400 to 520 Hz, 110 ms x3 | swings from its tail |
| bunnies / piglets / elephants | each twin: ball r 132 at (±160,0); ears 34x90 up / two folded points / big discs 70x85; nose + tooth / snout 50x36 / hanging trunk 50 wide | `squeak` .8 x2 / two short `snore` pitch 2.5 / `kit.note('G4', brass)` | bump tummies, fall over |
| cat | nose + whiskers + w-mouth; three back stripes; paws; tail `M290 100C420 60 400-150 300-160` | miaow: sawtooth 320, 520, 280 Hz over 450 ms, lowpass 1400 | huge yawn |
| bear | cream muzzle 80x58 at (0,-70) with nose; inner ears; light tummy 150x130 | `hum` pitch .5 | claps its paws |
| dinosaur | smile; five `sun` buttons r 30 along the back; light tummy | `kit.note('C3', brass)` + `drum` | stretches its neck |

**The long tail:** stage-space stroke, 42 wide in `base` over 56 in `shade`, fox adds light rings (dash 34 60). From the creature's lower right F+(120,150). Landscape `C1330 720 1330 20 800 22S330 60 330 260S250 (Mup.y-R-120) (Mup.x) (Mup.y-R-8)`; portrait `C860 640 860 20 400 24S-40 420 40 700S250 (Mup.y-R-160) (Mup.x) (Mup.y-R-8)`. On perches and in the finale it is a small coil behind the creature.

**Worn, children of tiny Mup's art (her units, she is at scale 1.9), each with a `kit.tap` on its own drawn shape:** hat = same art at scale .2, (-2,-104), tilt -4. Scarf = `M-46 10Q0 34 46 10` stroke 24 + hanging end `M-34 20Q-52 50-40 78`, creature's art at scale .12, (66,16). Slippers = twins at scale .2, (±28,72). **Big one curled (stage units, from cloud top centre):** body ellipse 330x210 at (0,-100) behind Mup; sleeping head at (235,-290), about 270 wide (dinosaur: neck stroke 112 wide rising from (262,-110)); blanket band in the `front` layer `M300-90C280 110-160 110-220 30`, 84 wide `shade` + 64 `light`: cat and dinosaur tail, bear arm ending in a paw.

## 9. Voice and sound

All lines in `LINES`. No line cuts the one that names something: a new round's instruction is queued behind the reveal, "Tap her!" and the row after a miss wait until nobody speaks. The voice button always repeats what to do now, the closing lines included. Instructions (repeatable): "Two eyes, no body! Pull Mup's yarn!" / "Pull the yarn to the next star!" / "Now you find the next number!" / "Big eyes! Pull the yarn to one!" / the closing lines / "Her eyes were always covered. Tap her!" / "Brrr! Who can keep her warm?" / "One big blanket left. Tap!"
- Numbers on each hook: "One!" ... "Eight!" Closing: "And back to one!" / "Now home to one!" / "Close the loop! Back to one!"
- Clue: "Who is it? Who is it?" / "I think I know who!" / "Whose nose is that?" Twins: "Ooh, two of them!"
- Reveal: "A duck!" / "An owl!" / "A frog!" / "A fox! What a long tail!" / "A mouse! What a long tail!" / "A monkey! What a long tail!" / "Two bunnies!" / "Two piglets!" / "Two elephants!" / "A giant cat!" / "A giant bear!" / "A dinosaur!"
- The row: "{Three}, {four}..." as one line; after a miss "{Three}, {four}... {five}!"
- Doesn't fit: "Hee hee, I'm {six}!" / "Tickles! I'm {six}!" / "Not yet, I'm {six}!" Copycat: "Copycat! I'm {three}!" / "Two {threes}? Copycat!"
- Finale: "{Spotty/Stripy/Heart/Banana} underpants!" / worn: "A duck hat!", "A fox scarf!", "Bunny slippers!" (by name) / "You hung all those stars. Warm yak!"
- **Mup's "Ooh!":** one voice-like synth: triangle at 520 Hz stepping to 700 Hz after 90 ms, held 350 ms, lowpass 1200, 60 ms attack, vol .3. Never spoken by Tipi, never used elsewhere. No music underneath: quiet lets the gap in the row be heard.

Without voice nothing is lost: eyes with no body, a jumping pom-pom, hopping stars, digits + beads that light up one by one, the row that stops short while the eyes search, two equal numbers jumping together, lids that flutter, shivering, creatures jumping "pick me".

## 10. nextMove

| state | returns |
|---|---|
| Links left in a round (from the first frame) | `{ drag: [pom, nextStar] }`, never a copycat; after star n: `{ drag: [pom, star1] }` |
| Finale, eyes shut | `{ tap: mup }` (hit 130) |
| Someone still to wear | `{ tap: first unworn of hat, scarf, slippers }` (hit 110) |
| All three worn | `{ tap: bigOne }` (hit 150) |
| The puff, the split, the pop (3.1-3.9 s; 4.6 s after the last link); curling up; final quiet | `null` |

## 11. Menu icon

Dusk-blue background. Mup's tangerine woolly ball fills most of the square: fringe, pink nose, flat mouth, one neat and one kinked horn. A strand runs from her side to a pom-pom-tied cream star at the upper right, and two white eyes peep from the dark beside it. No digits.

## 12. Session length

Round 1 25 s, round 2 30 s, round 3 40 s, round 4 60 s, finale 35 s: **a little over 3 minutes** (27 pulls, 5 taps). Fast sweepers finish in 2, pluckers and yak-tuggers take 5. **Build order:** yarn + pom-pom + Mup's shrink and twirl until pulling alone is fun; puff function with duck, fox, bunnies, cat; finale; then the other eight creatures as data. **Check by eye:** no dots on Mup's muzzle that could be read as eyes, digits never covered by yarn or pom-pom, beads easy to count on a phone when a star swells, a copycat told apart only by its number, no answer ever for a finger that stops or shakes on a star just hooked, each creature named at once from its perch size.
