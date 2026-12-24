# Button Up!: plan

`game.json`: `{ "id": "button-up", "title": "Button Up!", "land": "town", "lane": "dressup", "say": "Button up!", "skill": "Comparing two pictures and spotting details" }`

## 1. Pitch and skill

The whole street has overslept, so three giggling guinea pigs climb on each other's heads, get into one big coat and open the shops, dressed by the child to look exactly like the sleeping shopkeeper's dream. But giggling pops buttons: they start with four gold ones, one goes PING after every shop, and noses (and once a bottom) poke out through the gaps and have to be poked back in before the neighbours notice. When the very last button goes, the secret is out, and then the Mayor's tummy says "quack", because the Mayor is four ducklings in a coat.

**Skill:** comparing two pictures and finding what matches, first by whole thing (hat or saucepan), then by one detail (how many, which pattern, how long), then by a detail held in mind for a few seconds. On the side: head/middle/feet and clothes words, and counting down 4, 3, 2, 1.
**The joke that carries the session:** the child is the fourth plotter. Only the child, and a small frog, can see what is going on. And the Mayor keeps picking up the lost buttons. Why would a Mayor need those?

## 2. The heroes

Three guinea pigs who are sure they are a brilliant disguise. They whisper, snigger and shush each other all the time. Each does one part of the grown-up, which is also the three places clothes go:
- **Nutmeg, on top, is the Face.** The planner. Stiff paintbrush tuft straight up. **Odd detail: her disguise is a moustache made of hay**, stuck on with a lick, sticking out past both cheeks. It twitches when she does her grown-up voice, a deep "mm-HMM", and slides crooked when she giggles.
- **Pickle, in the middle, is the Arms.** One big swirl of a cowlick. His arms do what they like: they wave at people, scratch the wrong ear, fling things.
- **Crumb, at the bottom, is the Feet.** Widest, always chewing a bit of lettuce, hair parted in the middle into two wings, **eyes always visible**. He starts every giggle and walks towards anything that smells of food.

Silhouette: three wobbly potatoes with three hairdos (brush, swirl, wings). In the coat: one very lumpy person with a tuft and a wide straw moustache.

**The whisper (idle, every 6 s without a touch, 1.6 s):** Nutmeg bends down, "psst psst"; Pickle bends down, "psst psst"; Crumb listens, eyes widen, giggles; the giggle travels back *up* the tower as three bounces 120 ms apart. In the coat you see it as a lump running up the front.

**Poked:** the one you poke squeaks (Crumb pitch .7, Pickle 1, Nutmeg 1.4), squashes, and the tower sways. Each pig is a damped spring that follows the pig below (1.6 Hz, damping ratio .18, at most ±46 units sideways, tilt = offset × .25°). A poke gives 260 units/s to the poked pig and all above it, away from the finger.

## 3. The toy

Two things feel good here: **putting clothes on pigs** (drag) and **poking buttons and noses** (tap). The drag is taught first; the poke arrives after the third drag, when four gold buttons are bouncing on a tummy and nobody has to be told.

**Dressing.** Every piece can be let go *anywhere* on the tower, from the soles to well above the hat, and jumps to its own place: hat to Nutmeg, coat to Pickle, boots to Crumb. While a piece is held over the tower the pig it belongs to stretches towards it with open paws. Every piece changes that pig, right or not:

| piece | landing (about 700 ms) | when poked later |
|---|---|---|
| any hat | drops over Nutmeg's eyes, she feels about blindly with both paws, tuft goes *boing* and pops it up to sit right | see below |
| baker's puffy hat | huff, a ring of flour | another puff of flour |
| driver's cap | tips itself, `toot` pitch 1.5 | toots |
| straw hat with daisies | daisies spin like windmills | spin, three chimes |
| band hat | feather or pompom swings a full circle | swings |
| any coat | falls like a parachute over everybody; three lumps wriggle under it; a paw comes out of each sleeve; Nutmeg's head pops out last. It hangs **open** like curtains | lumps swap places, two squeaks |
| any boots | Crumb climbs in, stomp stomp, the tower bobs 14 units and stands 40 taller | stomps: clogs clop, driver boots thud, wellies squelch (long ones slap down toe last), band boots click |
| *snorkel mask* | cheeks puff, 6 bubbles, the tower sways as if under water | |
| *saucepan* | DONNNG, whole tower vibrates ±5 units at 20 Hz | |
| *swim ring* | slides down over all three, *pop pop pop*, Pickle hulas | |
| *roller skates* | "wheeeeek!" the tower rolls off one side of the screen and back in from the other (1.4 s) | |

The four in italics never match anyone. They are the best things on the pegs and children will put them on on purpose. That is fine.

**Giving clothes to the sleeper or the dream** is a sensible first idea, so both take the piece and pass it on to where clothes go. *Dream:* the cloud jiggles like jelly, the pictured piece for that same place pulses twice, and the cloud springs the piece in a high arc (`boing`, 500 ms) onto the tower. In round 4 the bubble does the same. *Sleeper:* he snorts without waking and puffs it over in an arc. The pigs catch it with their paws up, and it is worn as usual.

**Buttoning up.** When all three right pieces are on, the coat's gold buttons bounce. **A poke anywhere on the tower does up the next one, from the bottom up:** the coat edges swish together there, the button spins half a turn, *clack* with a rising note (C5 E5 G5 C6; with fewer buttons, the last ones of that row), and the pig behind it goes "mmf!". Fast taps each count. **From the third right piece on nothing can come undone:** a leftover dropped on the tower bounces off the full coat (`boing`, giggle, all loose buttons jump) and hops home, and when the shutter opens every leftover rides up with it, even one still in a hand. After the last one the three stop being three: the shape draws itself up, sleeves smooth the front, "mm-HMM". This is the magic moment of each round, so nothing moves for 500 ms; a poke in that time still gets a muffled "mmf" and a ring at once.

**Poking noses.** With the coat shut, something wriggles and a nose pops out between two buttons (180 ms, `back`), sniffing left and right. Poke it: it squashes flat, squeaks, vanishes, and a lump runs across the coat. **The push goes straight into Pickle's arms: the sleeve held out over the customer flings the goods.** So the child's pokes run the shop. Poking the coat where there is no nose: lumps wriggle, muffled giggle.

**Scenery, all answered at once:** lantern: `click`, off/on, swings · shutter: rattles, pieces jump on their pegs · window: the sleeper snorts and blows a small bubble · dream: jelly wobble, `bubble`, the pictured shopkeeper takes a bow · mole: glasses slide down, he pushes them up · frog: giggles, looks at the coat and back at you with a finger on its lips · **Mayor: sways stiffly and covers the tummy with both gloves**, plus the round's clue noise (section 6) · anywhere else: a ring and a `tap`.

## 4. Beat by beat

Progress: 5 dots = 4 rounds + finale. Every round has the same three beats: **dress** (3 drags), **button up** (4, 3, 2, 1 pokes), **open the shop** (2, 3, 4, 3 pokes), then PING. A typical child needs about 3 min 20 s (25 / 35 / 40 / 35 s, transitions 12 s in all, finale 50 s), one who tries every silly extra 4 to 5 min, the robot about 100 s of game time.

**Opening (0 s, no cutscene).** The tower stands there, Nutmeg's moustache twitching. Upstairs the shopkeeper snores; the dream cloud shows them at work, wearing hat, coat and boots in the same pose and order as the tower. Three pieces hang on the closed shutter. Tipi: "Shh! The baker's asleep. Dress the guinea pigs!" Everything is draggable from the first frame.

**A calm picture while dressing.** Three things are bright and moving: the tower, the dream, the pegs. In round 1 only the Mayor waits, at the far end of the pavement; from round 2 the whole queue is there (places in section 7). Until the coat is buttoned they stand still, only blinking, behind a veil of sky colour (45%) that also calms the wall behind them. Once the coat is shut the veil lifts (400 ms) and everybody wakes up.

**What points the way: one piece, called `next`.** The dream's pulse, the hop on the peg and the kit's hand all show the same piece, so they can never disagree. It is the hat, then the boots, then the coat, skipping what is already on, and it changes only when that piece is on (or after a miss, section 5). Any other right piece is just as welcome. *Round 1:* `next` pulses in the dream (scale 1.15, every 1.4 s) and hops on its peg at the same moment: "this is that". *Rounds 2 and 3:* it pulses in the dream the same way, but **the pegs stay still**; finding it there is the child's job. A piece hops on its peg only after two misses in a round (section 5). *Round 4:* pegs still, and `next` is whatever the snore bubble shows. After 6 s without a touch the bubble on show stops drifting and stays until the next touch, so the hand always points at what can be seen. Stopping only ever means the bubble on show: once its piece is on, the next one comes. A piece in the hand counts as touching.

**Right piece:** landing gag, the picture in the dream twinkles and gets a small star beside it, Nutmeg nods at the dream. The next drag can start immediately; a gag still running is cut short.

**Open the shop.** From the last *clack* to the first nose 1.9 s: 500 still, veil and shutter 750 with the leftover pieces still on it, the first customer steps up 650. **While a customer steps up, the goods cross the coat (550):** the sleeve on the shop side stretches to the counter and whips one item off (200), a lump carries it across under the cloth (200), and it drops out of the other sleeve, which is held out over the customer's head, and dangles there (150). Only then does a nose pop out and sniff towards it. The customer looks up, leans in 40 units: *what was that?* Poke: the lump shoots from the nose into that sleeve, which flings the item. So nose, arm and customer are always one glance.

**One delivery, 1.4 s from the poke to the next nose:** 0-500 the item sails into the customer's hands · 500-750 the customer forgets everything and beams · 750-1400 **the served customer hops with the goods, behind the others, to the end of the queue**, everybody else moves up, and the next goods cross the coat · 1400 the next nose. Pokes in between find wriggling lumps and giggles. Nobody who was served leaves the picture: they stay to stare at whatever comes out next. The Mayor is always served last.

**PING and on to the next shop.** One timetable for rounds 1 to 3, counted from the poke that serves the Mayor. From PING to the new pegs it is 3.8 s, and no line cuts off another: the cheer waits for the end of the Mayor's line (2700 is the usual moment, a slow voice takes longer), and the next instruction for the end of the cheer, while the picture moves on.

| ms | what is seen | what is heard |
|---|---|---|
| 0 | the sleeve flings | `whoosh` |
| 500 | the Mayor gets the goods (four tickets: one every 150) | **the Mayor's line** (round 3: the quack first, the line at 900); over by 2660 |
| 700 | the pigs whisper and giggle, the tummy shakes, and at 1000, **PING:** one button shoots off and ricochets off lantern, window, awning (1, 2, 3 bounces in rounds 1, 2, 3; 220 per leg) | soft wheeks, then a *ping* per bounce, each a third higher; **no words** |
| 1440 / 1660 / 1880 | it lands in the Mayor's glove. The Mayor looks left, looks right, and clips it on their **own** coat (700), where threads hang loose just like on the pigs' coat. From the gap it left, a nose looks after it | soft *clack* |
| 2700 | sparkles; the clothes fly folded in at the sleeper's window (1000) | `kit.cheer(line)`, not awaited; over by 4800 |
| 3700 | the street scrolls on (900) while tower and queue waddle on the spot; the customers tuck their goods away and walk to their places for the next round (whoever was missing trots in); the sky gets a step lighter, new pieces land on the pegs at 4600 (200) | 4800: the next instruction |

| | Round 1 | Round 2 | Round 3 | Round 4 |
|---|---|---|---|---|
| shop | baker (bear) or train driver (badger), shuffled | the other one | flower seller (giraffe, neck hanging out of the window) | band leader (**the rooster**) |
| on the pegs | the 3 right pieces | 3 right + 2 silly extras from different places on the body | 3 pairs of cousins = 6 | 3 pairs of cousins = 6 |
| what tells them apart | nothing to choose | the whole thing | **one detail**, same colour: hat with 1 or 3 daisies (number), coat spotty or stripy (pattern), wellies long or short (size) | hat with long feather or round pompom, coat with stars or moons, boots with bows or buckles (shape) |
| the dream | still, big | still, big | still, big | **one piece at a time**: each snore blows a bubble with one missing piece in it |
| buttons left | 4 | 3 (top one gone) | 2 (top, bottom gone) | 1, on the tummy |
| what pops out | noses, between buttons | noses, then a whole face in the top gap | two noses, a waving paw, **a bottom** | faces, all of them |
| sky | plum dawn, lanterns lit | pink | peach | pale gold; sun up in the finale |

**Cousins always hang next to each other** (a row in landscape, a column in portrait), so the question is always "this one or its neighbour?", three times over, never a search through six. Which row or column a pair gets and which cousin comes first is shuffled; in round 2 the pegs are shuffled freely.

**The shops, run the guinea pig way** (nobody notices):
- **Baker:** behind the shutter a tray of buns in guinea-pig shape: plain bread with two ears and a tuft, **no eyes, no mouth**. Customers, 1 poke each: mole or frog, then the Mayor. The Mayor's bun does not go to the mouth; it slides in between two buttons. Four tiny munches.
- **Train driver:** behind the shutter the front of a small engine. The flung goods are tickets. The Mayor holds out a glove, gets one, and still holds it out... three more follow out of the same sleeve, a `ding` each: **four tickets, for one Mayor.** The engine whistles: "WHEEK WHEEK!" (These two are balanced: the round 1 shop always serves 2 customers, the round 2 shop 3.)
- **Flower seller, round 3:** the bunches are lettuce, a carrot and one daisy. If nobody pokes for 2 s the sleeve pulls the dangling bunch in, `munch`, and it comes out again with a bite missing (twice at most). Four pokes, told here with the mole first in the queue. *Poke 1:* the mole gets a bunch and hops to the back. *Poke 2* is **the bottom**: round, furry, wiggling, in Crumb's colours, it squeezes out of the lower gap. Everyone in the street stares. Poke it: loud giggle, it pops in, and the startled sleeve flings much too far. The bunch sails over the frog's open hands and the Mayor and lands on the head of the mole, who already has one and now wears the other as a hat. Nobody moves up; the next goods cross the coat. *Poke 3:* at last the frog. *Poke 4:* the Mayor; something small in the coat quacks and pulls the bunch in (section 6).
- **Band leader, round 4:** the shop is the bandstand; once the shutter is up, mole hops onto it with a tuba and frog with a drum, and the Mayor is left alone in the queue. "The rooster's asleep! No wonder nobody woke up!" When the coat is shut with its one button, *creeeak*, the sleeves start conducting and the band plays oom-pah (480 ms per beat). A face pops out above the button.
  - *Poke 1:* it goes in with a squeak on the tune's next note (E5), and **two** pop out, coat 12% fatter.
  - *Poke 2* (G5): in, and **three** pop out, all grinning at you, coat 25% fatter, the button hangs on a stretched thread.
  - *Poke 3* (C6): straight into the finale.

**How round 4's dream works.** Every snore blows one bubble (radius 125) from the window. It holds one piece still missing, drifts slowly along where the big dream used to be (6 s, last 1.5 s it wobbles), and pops; 500 ms later the next snore brings the next missing piece, then round again. Any right piece counts, whether its bubble is showing or not. Tapping the sleeper or the bubble brings the next bubble at once, so looking again is free and funny.

**Finale (about 50 s, about 12 of them watching, in four short stretches; the child acts in steps 2, 4, 6, 7 and 9).** No `kit.cheer` before it: `progress(4, 5)` at the PING, `progress(5, 5)` at the last *clack*. In the steps in between, every poke still answers as written.
1. **PING, ping, ping! (3.6 s)** All three giggle, coat 40% fatter (700), silence (350), and the last button hits lantern, window, tuba and lands *plonk* on the tall hat of the Mayor, who stands alone at place 1 (faster than ever, 4 legs of 165) while the coat falls open like curtains: three guinea pigs on each other's heads. Hush, every eye on them (600): "Uh-oh! Now they know!" The hay moustache falls off, Pickle waves (400). **Nutmeg snorts with laughter first**, then Pickle and Crumb, then the frog and the whole street with them (900). *Pokes:* the poked pig squeaks and starts the laughing early. The hat can be pulled as soon as the button has landed on it, which skips the rest.
2. **"Quack?"** All eyes slide to the Mayor. The tall hat lifts 20 units and drops, again every 1.4 s. "Quack? Pull off the Mayor's hat!" Once dragged 90 units from its place it comes loose with a *pop*, wherever the finger is going. Tapping works too: each tap lifts it higher, the third one has it off.
3. **The Mayor (2.9 s).** No head under the hat. Glasses and scarf drop, a duckling blinks (500). *Ping, ping, ping:* the three gold buttons fly off the Mayor's coat (they were holding the ducklings in), it falls open, and four ducklings on each other's heads, squashed flat until now, spring up to full height (from 28 to 76 units apart, 500). "The Mayor was DUCKLINGS!" Everybody laughs; the ducklings tumble from there to their row beside the tower (1900), and hat, coat, scarf, glasses and all four buttons stay behind them in a heap. *Pokes:* a quack and a hop; in the last second a poke already sends the first one up.
4. **Up they go.** The ducklings bounce and look up the tower. **Each poke on the ducklings or the tower sends one running up** (450 ms, over Crumb, Pickle and Nutmeg, who go "oof, oof, oof"), with a quack higher than the last. The tower sways more each time. Fast pokes overlap. After 3 s without a touch they go by themselves, one every 600 ms.
5. **Taller than the roofs (2.5 s).** The view pulls back (900), houses shrink, the band clothes and the Mayor's heap fly off to the pile behind the rail, bear, badger and giraffe wave from their windows with a bun, a ticket and a lettuce bunch. "The tallest grown-up in the world!" The clothes rail rolls in (700): on its hanger **the big coat**, sewn from bands of all four coats the child used today, and beside it 4 full pegs. The four gold buttons drop onto the coat as it rolls. The moment the rail stops, everything on it can be grabbed. *Pokes:* the poked animal squeaks or quacks and the tower sways.
6. **Anything goes.** The 4 pegs are filled from everything seen this session: first a hat, a pair of boots, a silly extra and the Mayor's hat, and a used peg refills after 500 ms from the pile behind the rail. Things are worn where they are dropped: up top they pile on the head (3 high, 35 tower units apart, boots stand up like rabbit ears), at the bottom they are shoes (a saucepan on one foot), in the middle or on the belly Pickle holds them out in his paws. Everything does its landing gag. If a place is full, its oldest piece hops back behind the rail and comes round again. Skates here only roll 60 units to and fro. **The big coat** hangs on its own hanger until the child takes it; no refill ever takes that place. Let go on *any* zone of the tower, it goes on as a coat and stays on. Once two other things are on, it swings on its hanger to be noticed.
7. **"All four buttons! Button up!"** The buttons bounce once the coat and at least two other things are on. **Only a poke on the front of the coat, between collar and lowest button, does one up:** *clack clack clack clack*, a whole octave, at last with none missing. Pokes on the head pile, the paws and the shoes go on tooting, puffing and stomping, as often as the child likes, and more pieces can go on until the fourth button closes.
8. **GOOD MORNING (3.4 s).** The tallest grown-up in the world draws itself up (scale 1.06, `elastic`, 500), eye to eye with the rooster's window, and seven voices say one enormous "GOOD MORNING!" (choir chord, 900). The rooster opens one eye, looks, falls out of bed (700), and crows: COCK-A-DOODLE-DOO, while the sun jumps up behind the roofs and every window lights (1300). *Pokes:* a wheek or quack that joins the chord, and hats jump.
9. A nose pops out between two buttons and looks at the child. Poke it: it squeaks and `kit.win()`. Unpoked, the win comes after 1.8 s.

## 5. When a try doesn't fit

There is no wrong sound and no "no". The piece is **really worn**, with its whole gag (700-1400 ms), and then:
- **Side by side (1800 ms).** Nutmeg looks up at the dream, looks at the piece, giggles. The dream figure fades to 25% and **both pieces come out in front of the cloud, next to each other and big**: left the one from the dream, right the one just tried, each up to 190 wide and cousins at the same scale. 300 ms flying, 500 the dream's piece pulses, 500 the tried piece pulses, 500 the detail that differs (the daisies, the spots, the long toes) wiggles on both. Then the tried piece hops to its own peg. So each miss shows *where to look*, not only that it did not fit. Tipi names the difference as a fact: "Three daisies! The dream has one." For silly extras: "A saucepan? Dong!" In round 4 the next snore blows the right bubble straight to the left place, and it stays 3 s longer.
- A second hat over a right hat sits on top of it, wobbles, and is handled the same way. The right piece stays on; found pieces never come off. If the place is still bare, `next` becomes the right piece for it as soon as the wrong one lands, so the dream now pulses exactly what was just compared.
- Grabbing or dropping any piece during this ends it at once: the earlier piece goes straight home. Nobody has to watch.
- **Counting misses:** the game's own `misses` goes up the moment a wrong piece *lands*, so a fast child who interrupts everything still gets help. `kit.miss()` (without a sprite) is only for the kit's hand: call it exactly once per wrong piece, when the side by side ends *or* is cut short.
- **From the second miss in a round:** the cousins that do not match hang still at scale .85, `next` hops on its peg every 1.2 s with a sparkle, and the kit's hand shows the drag. In round 4 the bubble with that piece stops drifting and stays.
- **Someone who can't compare details yet** still learns it: round 1 pairs dream and piece one to one; round 2 differs in everything; round 3 differs in one thing between two neighbours, and trying one shows the difference up close; round 4 asks the same with new details.
- **Without voice** everything still reads: dream and tower have the same pose, the dream's pieces pulse, buttons bounce, noses wriggle, the Mayor's hat jumps, ducklings look up. No line carries anything the picture does not. A nose nobody pokes comes out further: whole nose at 0 s, eyes at 3 s; then the hint hand comes.

## 6. Surprises, and what changes between plays

- **The Mayor's clues are there from the first second:** stands in every queue; no face to be seen, only tall hat, dark glasses, thick scarf; the same loose threads on the coat; picks up every button; eats through the coat; needs four tickets.
- **Who is in the Mayor** goes by visit (`kit.load('plays', 0)`): ducklings, then kittens, piglets, owlets, then random but never the same twice running. Clue noise when poked or munching: quack, mew, oink, hoot. What pulls in the bunch in round 3: a beak, a whiskery paw, a snout, a wing.
- Shuffled every play: which of baker and driver comes first, two of four silly extras, which cousin is the right one (six coin flips), which row or column each pair hangs in and which cousin is first, who queues first, which nose comes out where, and who the bottom belongs to (Crumb or Pickle).
- From the second play the frog and the child are old accomplices: Tipi opens with "Psst! Our secret again!" and the frog winks at every PING it is there for (always from round 2).

## 7. Layout (stage units)

| | landscape 1200×800 | portrait 800×1200 |
|---|---|---|
| tower at rest, scale | (610, 742), 1 | (545, 800), .92 |
| drop zones, any piece: body, head | (610, 505) r 275, (610, 290) r 215 | (545, 575) r 265, (545, 360) r 210 |
| extra drop zones: dream, sleeper | (235, 215) r 185; (480, 105) r 90 | (200, 205) r 185; (660, 115) r 100 |
| dream cloud: centre, size; figure in it, 370 tall | (235, 215), 400×380; feet at (235, 400) | (200, 205), 370×370; feet at (200, 390) |
| side by side: dream's piece, tried piece | (135, 215) (335, 215) | (103, 205) (297, 205) |
| sleeper's window, size | (480, 105), 140×140 | (660, 115), 160×160 |
| round 4 bubble path (full size from the 2nd point; drop zone r 140) | (480,105) → (330,135) → (170,200) → (260,290) | (660,115) → (420,135) → (170,165) → (230,290) |
| shop front | x 830-1190, awning y 40-110, shutter y 110-742 | x 20-780, awning y 850-885, shutter y 885-1195 |
| pegs, round 1 | hat (1010, 215), coat (1010, 400), boots (1010, 585) | hat (145, 1030), coat (400, 1030), boots (655, 1030) |
| 6 pegs, rounds 2 to 4 (piece centres) | x 920, 1100; y 215, 400, 585; **a pair shares a row** | x 145, 400, 655; y 960, 1115; **a pair shares a column** |
| piece drawn to fit / `hit` | 165×150 / 82 | 200×140 / 78 |
| queue places 1, 2, 3 | x 345, 235, 95, ground 742 | x 290, 195, 80, ground 800, scale .92 |
| **round 4 and finale steps 1 to 3: the Mayor, alone at place 1**; hat centre (the last button lands on its top) | x 345, ground 742; hat (345, 487), top y 412 | x 290, ground 800, scale .92; hat (290, 565), top y 496 |
| round 4, shutter up: mole with tuba, frog with drum | (905, 742) (1100, 742) | (200, 1160) (600, 1160) |
| finale: ducklings beside the tower, `hit` 90 | x 150, 245, 340, 435, ground 742 | x 60, 160, 260, 360, ground 800 |
| ricochet: wall lantern, window, awning | (800,150) (480,105) (1010,75) | (755,330) (660,115) (400,860) |
| goods: on the counter → dangling from the held-out sleeve → in the hands of the customer at place 1 | (870, 500) → (370, 492) → x 330, y 647 mole, 682 frog, 612 Mayor | (720, 960) → (324, 570) → x 276, y 713, 745, 680 |
| round 3, second bunch: on the head at place 3, mole or frog | (95, 535) or (95, 605) | (80, 610) or (80, 675) |
| finale: tower, scale | (600, 770), .72 | (400, 840), .76 |
| finale zones: head | (600, 200) r 170 | (400, 235) r 190 |
| hands (left, right) | (452, 554) (748, 554) r 135 | (244, 612) (556, 612) r 135 |
| middle (goes to the emptier hand) | (600, 400) r 170 | (400, 440) r 170 |
| belly (counts as middle) | (600, 600) r 120 | (400, 650) r 130 |
| feet | (600, 745) r 130 | (400, 800) r 140 |
| coat front that takes button pokes | x 495-705, y 273-712 | x 290-510, y 316-755 |
| rail: the big coat, `hit` 95 | (1100, 400), scale .6 (192×392) | (400, 1037), scale .44 (141×288) |
| rail: 4 pegs, `hit` 78 | x 920; y 165, 325, 485, 645 | x 145, 655; y 960, 1115 |
| windows: bear, badger, giraffe; rooster in the clock tower | (70, 430) (230, 430) (390, 430); (790, 220) | (70, 470) (190, 470) (690, 470); (690, 230) |
| mole, frog, end of the finale | (110, 770) (225, 770) | (90, 840) (690, 840) |

- Tower parts (tower units: origin at the middle of its feet on the ground, up is negative, scale 1 = landscape): Crumb centre (0,-88) half-size 140×92; Pickle (0,-232) 124×84; Nutmeg (0,-370) 114×84, tuft to -494. Boots lift everything by 40. Hat brim at (0,-428), hats at most 120 tall, so the top is at -588. All coat numbers are with boots on: collar y -300, hem y -36, 250 wide at the shoulder, 320 at the hem. Sleeve ends hang at (±190,-130); while the shop is open the customer-side one is held out at (-240,-250) and the shop-side one stretches like elastic to the counter and back. Buttons x 0, y -262, -200, -138, -76, radius 25. Lost in this order: button 1 (top), 4 (bottom), 2; button 3 (tummy) is the last. Nose holes y -231, -169, -107, or at the missing button.
- **Body and head circle are one target:** both take every piece in the same way. Overlaps with the window or the dream are settled by the kit (nearest centre wins). With boots on, a hat held just above the tuft has its centre at y 224 (landscape) or 320 (portrait), well inside the head circle, which reaches up to y 75 and 150. The left peg column in landscape is only 45 units from the body circle, so a piece let go within 60 units of its own peg is not a drop: `onDrop` returns `false` and it goes home. A clumsy tap never dresses anybody.
- Finale tower: four little ones above Nutmeg, pitch 76, 96 wide, the top one's head at -758. Big coat collar y -690, hem -36, buttons y -590, -440, -290, -140, radius 40. On the rail its art is centred on the sprite. **The six drop zones together cover the whole tower, from the top of the hat pile to the soles, with no hole in either orientation.** All six take every piece, and all six take the coat.
- **The dream figure is not a small tower.** It has a big hat, a short body and big boots, as one does in one's own dreams: hat scale .85 (102 tall), face 56, coat .6 (158 tall), boots .9 (54 showing). **Rule: every detail that decides something is at least 60 stage units across in the dream and in the bubbles** (about 30 px on a phone): daisy 63, spot, star and moon 60, long toe 63 further out on each side, bow and buckle 63. Stripes are 30 wide but run the whole coat. Side by side scales: hats .8, coats .6, wellies .61 (long pair 189 wide, short pair 104), other boots 1, extras to fit 190.
- **Who stands where.** Rounds 2 and 3: mole and frog at 1 and 2 (shuffled), the Mayor at 3; after each delivery everybody moves up one and the served one takes 3. Round 1: the Mayor waits at 3; mole or frog trots in to 1 as the shutter goes up and, once served, hops to 2 while the Mayor walks to 1. Round 4: the Mayor at 1, mole and frog behind; as soon as the shutter is up, those two hop onto the bandstand (the 650 of the first customer) and the Mayor stays alone.
- The tower takes pokes over its whole outline (two transparent rects in its art, 380×450 for the body and 240×170 above it for the head, so window and lantern stay reachable; `hit` circles would sit at the feet). The handler decides by `pt`: phase `button` → next button; a nose out → the nearest nose within 160; otherwise the pig at that height. In the finale: inside the coat front → next button; elsewhere → the worn thing nearest to `pt`. No child ever has to hit a 50-unit button.
- Layers, bottom to top: back = shop front, window, queue (one group, so hopping behind the others is `back()` inside it), the Mayor's hat, veil (no pointer events), dream; main = tower, goods (the Mayor's dangle in front of the dark hat, where they stand out); front = pegged pieces, side by side, flying buttons, round 4 bubble, and in the finale the Mayor's hat and everything on the rail.

## 8. Art list

- **Background:** sky as 5 stacked two-stop gradients, crossfaded by opacity (grape.light → berry.light; berry.light → tangerine.light; tangerine.light → sand.light; sand.base → lagoon.light; ocean.light → sand.light). Far roofs in two pale layers mixed 60% and 35% towards the sky, near house wall behind the shop (sand mixed with stone), pavement stone.light with a few big cobbles, kerb. Bleeds to -1500…2700. Quieter than everything that can be touched.
- **Shop front**, one function `shop({w,h,kind})`, slides as one group: wall tint, scalloped awning in two-colour stripes, hanging sign with a picture (bun, engine wheel, daisy, drum), shutter of 9 slats (`.shutter` slides up behind the awning), and behind it the counter with goods: 6 pig buns / engine front with a big lamp and funnel / buckets of lettuce, carrots and daisies, five each, one of each gone with every bunch sold (in portrait on a lower counter, y 1095, so whole plants show under the awning) / bandstand curtain with flags. Window: round-topped frame, two wooden shutters, pillow, sleeper's head, lagoon curtains.
- **Guinea pigs**, one function `pig({who, face})`: potato body, no neck, petal ears hanging sideways with coral.light insides, wide-set eyes, bean-shaped cream muzzle, small Y nose, two teeth, cheeks, tiny feet, arms as separate child sprites. Nutmeg: mix(tangerine.base, cocoa.light, .4), cream blaze, brush tuft, hay moustache (7 strokes in sun.shade and sand.base, 150 wide, own child sprite). Pickle: sand.light with one stone patch over an eye and one on the side, swirl. Crumb: cocoa.base, sand.light middle stripe, two hair wings, lettuce leaf in the mouth. Faces: open, look up at the dream, squeezed (mmf), giggle (happy eyes, open mouth), startled, whisper (paw at the mouth).
- **Peepers** (child sprites of the coat, in the pig's colours): `nose` 60 wide with whiskers and teeth; `face` 110 wide with eyes; `paw` waving; `bottom` 120 wide, round, two feet, a swirl of fur, no tail.
- **Coat**, one function `coat({kind, pattern, gaps:[4], puff})` returning path data, redrawn while anything moves: left and right front edges run smoothly through the four button heights at x = ∓gap/2 (open 150, buttoned 0, missing button 34, missing with a nose in it 70, a face or bottom 120); `puff` pushes the side seams out. Dark lining (ink.light) shows in the gaps, pigs show through when open. Loose thread curl at each missing button. Collar, two sleeves as separate child sprites, each a path from the shoulder to a free end point with a paw on it, so it can hang, hold out or stretch to the counter. Kinds: baker snow with two lagoon.light pockets and an apron band; driver ocean with a sun stripe on each cuff; florist leaf with five big snow spots (100 across, some running off the edge) or upright stripes (50 wide); band coral with sun braid and shoulder fringes, four big sun stars or moons (100 across). Peg version: same art, shut, sleeves tucked behind, scale .52, on a hanger. **Big coat:** the same function with taller numbers and four horizontal bands: snow, ocean, leaf with today's pattern, coral with today's motif.
- **Buttons:** sun gold, 50 across, thick rim, star pressed into the middle. Not drawn on the coat in the dream: they belong to the pigs and are never part of the comparison.
- **Hats** (origin at the brim, about 200 wide): puffy snow hat with three lobes; ocean cap with peak and round badge; sand straw hat, 240 wide, with **1 or 3 daisies of radius 37**, spread over the brim; coral band hat, sun chin strap, with a 130 long feather or a 70 wide pompom.
- **Boots** (pair, 180×80): clogs in tangerine; heavy ink.light boots; leaf wellies, 100 tall, toes pointing outwards, **short (pair 170 wide) or clown-long (pair 310 wide)**, both at scale .53 on the peg; coral boots with a sun bow or a square sun buckle on each, 70 wide.
- **Silly extras:** snorkel mask (lagoon, coral snorkel), saucepan (stone, long handle), swim ring (berry and snow quarters), roller skates (grape, four sun wheels). **Goods:** pig bun (sand with a baked cocoa.light top, two ears, tuft, no face), ticket (sun, notch at both ends), lettuce bunch (with a `.bite`), tuba (sun), drum (coral and snow).
- **Sleepers** (heads about 110 wide, asleep / awake): bear, cheek squashed on the pillow; badger with an alarm clock lying on his head; giraffe with neck and head hanging over the sill (lowest point 90 below the window's centre, clear of the straw hat), tongue tip out; rooster with floppy comb and a silent bugle under his wing. The dream shows each one standing, same head, in the round's clothes (proportions in section 7).
- **Mole:** 130×190, ink.light velvet, glasses as big as saucers (pale lagoon circles), pink digging hands. **Frog:** 100×120, lime, wide mouth, coral wellies. **Mayor:** 150 wide, 330 tall, long lagoon.shade coat with four empty buttonholes and thread curls, thick grape scarf up to the nose, round dark glasses, white gloves, tall ink hat with a sun ribbon (its own top-level sprite, **150 wide, 150 tall, `hit` 95**, so it can be dragged), gold chain. Coat opens like curtains (two flaps, scaleX 1 → .25). **Little ones**, one function `tiny(kind)`, 96 wide: round body, big eyes, plus beak and tail tuft / ears and whiskers / snout and curly tail / tufts and wing. Faces: blink, laugh.
- **Dream:** snow cloud outline with a pale lagoon inside and three dots to the window, always gently wobbling; round 4 bubbles: glassy circle with a highlight.

## 9. Voice and sound

Always from Tipi, half whispered in tone. `{who}` = baker, driver, flower seller, band leader.

**`kit.instruction` at every change of task**, so the voice button always says what to do *now*:

| task begins | rounds 1 / 2 / 3 / 4 |
|---|---|
| pieces on the pegs | "Shh! The {who}'s asleep. Dress the guinea pigs!" (from the 2nd play "Psst! Our secret again! Dress the guinea pigs!") / "The {who} dreams too. Find the same clothes!" / "Look closely! Which one is in the dream?" / "The rooster! Watch the bubbles. Find what's inside!" |
| buttons bounce | "Button up! Poke the buttons!" / "Three buttons left! Poke them!" / "Only two left! Poke them!" / "One last button. Poke it!" |
| first nose is out | "A nose! Poke it in!" / "Noses again! Poke them in!" / "They're peeking! Poke them in!" / "Look at them all! Poke them in!" |
| PING and finale steps 1, 3, 5, 8 | `kit.instruction('')`: silent, and nothing stale to repeat |
| finale steps 2, 4, 6, 7, 9 | "Quack? Pull off the Mayor's hat!" · "Poke! Up go the ducklings!" · "Dress them! Anything you like!" · "All four buttons! Button up!" · "One more nose! Poke it!" |

**Nobody talks over a joke.** An instruction waits until the line before it has ended (`kit.say(line).then(...)`) and is dropped if its task is already over. The Mayor's line may interrupt anything and nothing interrupts it (`kit.cheer` never queues, so it waits for 2700 ms, see section 4). The PING never has words. Lines at a round's end have 28 characters at most. Everything else is `kit.say`:
- Right piece (vary, often just the word; not for the third, where the buttons speak): "The hat!" · "Boots! Stomp, stomp!" · "Everybody in the coat!" · "Same as the dream!" · "That's the one!"
- Shut: "One perfectly normal {who}." (rounds 1 to 3) · round 4: "The rooster's asleep! No wonder nobody woke up!" · Later noses: "Quick, another one!" · "Hello, Pickle! Back in!" · Bottom: "That's not a nose! That's a bottom!"
- The Mayor: baker "Where did that bun go?" · driver "Four tickets? For one Mayor?" · flowers "Did the Mayor quack?" (mew, oink, hoot)
- Round ends (for `kit.cheer`): "The bakery is open!" / "The trains are running!" / flowers "You matched all three!" or "You saw every little thing!"
- Misses: hat "Three daisies! The dream has one." / "One daisy! The dream has three." · coat "Spots! The dream has stripes." / "Stripes! The dream has spots." · wellies "Long boots! The dream has short ones." / the reverse · band "A feather! The bubble had a pompom." and so on for pompom, stars, moons, bows, buckles · extras "A snorkel? Blub, blub!" · "A saucepan? Dong!" · "A swim ring? Wheee!" · "Skates? Come back!" · Piece dropped on the dream or the sleeper: "The guinea pigs will wear it!" · after two misses: "Look, that one is just like the dream!"
- Finale: "Uh-oh! Now they know!" · "The Mayor was DUCKLINGS!" (KITTENS, PIGLETS, OWLETS, also in the climbing line) · "The tallest grown-up in the world!" · "Good morning, everybody!"

Coat falling: `whoosh` then `rustle`. Shutter: 9 `click` at 40 ms, pitch rising. Synths:
- **wheek** triangle 900 → 2100 → 1700 Hz, 220 ms, vibrato 25 Hz; × .7 / 1 / 1.4 for the three · **whisper** five noise bursts, band-pass 3000-5000 Hz, 55 ms each, vol .12 · **mm-HMM** triangle 130 → 120 then 165 → 150 Hz, 180 ms each, low-pass 600
- **clack** `click` + `kit.note(n, {type:'marimba'})` · **ping** sine 2100 Hz with a 5700 Hz partial, no attack, 500 ms tail, bending down slightly · **creak** `kit.steady({type:'sawtooth'})`, vol .06, pitch 70 Hz + 40 × swelling with an 18 Hz flutter; silent in the 350 ms before the last PING
- **quack** sawtooth 330 → 260 Hz through band-pass 1100 Hz, 150 ms (ducklings an octave up) · **mew** triangle 700 → 1000 → 640, 350 ms · **oink** noise + saw 180 Hz, flutter 30 Hz, two of 90 ms · **hoot** sine 520, 120 + 300 ms
- **oom-pah** `bass` C3/G3 and two `drum` vol .15 per bar · **donnng** sine 196 + 415 + 780 Hz, 1.4 s, tremolo 7 Hz · **GOOD MORNING** `choir` C4 E4 G4 C5 + wheeks, 900 ms · **crow** sawtooth 600-900-750-1100 → 700 Hz, five notes, band-pass 1500, 1.3 s

## 10. `nextMove`

- Dressing: `{ drag: [the piece `next` on its peg, centre of the body circle] }`, the very same `next` that pulses, hops or floats in the bubble (section 4). Valid during landing gags and side by sides too (a drop cuts them short). `null` while that piece is held or pieces are dropping onto the pegs.
- Buttons bouncing: `{ tap: {x: tower.x, y: tower.y - 170 * tower.scale} }`. Shop open: `{ tap: peeper }` as soon as it is out. `null` from the last *clack* to the first nose (1.9 s), during a delivery (1.4 s) and from PING to the new pegs (3.8 s); every poke still answers.
- Finale: step 2 `{ drag: [mayorHat, {x: mayorHat.x, y: mayorHat.y - 220}] }` · step 4 `{ tap: next duckling }` · step 6 a pegged piece to the head zone, then another to the feet, then `{ drag: [bigCoat, belly zone] }`; if the coat went on first, pegged pieces until two are on · step 7 `{ tap: middle of the coat front }` · step 9 `{ tap: last nose }`. `null` in steps 1, 3, 5 (until the rail stops, 1.6 s) and 8.

Build notes: keep state in variables (`round`, `phase` = dress | button | open | ping | finale…, `next`, `worn = {hat, coat, boots}`, `misses`, `buttons = [1,1,1,1]`, `gaps`, `peepers`, `queue`) and let one `place()` read them in `onLayout`; finish running flights by calling `place()`. The worn piece is new art inside the tower and the pegged sprite is removed, so nothing in the tower is draggable. A drop on dream or sleeper returns `true` like one on the tower; the game then flies the sprite over with `hop`. Tap handlers return nothing, so fast pokes are never swallowed. Never `kit.freeze()`. The robot never misses, so try by hand: all 4 extras, all 6 cousins both ways, a hat over a hat, **boots first and then the hat let go on the head, just above the tuft, and again after the straightest drag from its peg (in landscape straight sideways), in both orientations** (it must stay on every time), drops on the dream and on the sleeper, three wrong pieces in quick succession (help must come), hats poked twenty times in the finale (no button may close), and **the big coat and a hat let go on the belly, in both orientations** (both must stay on). Listen to the end of rounds 1 to 3 with a real voice: every line must finish. **Phone screenshots, portrait, at arm's length:** one and three daisies, spots and stripes, long and short wellies must be told apart in the dream, and all six cousins side by side. If time is short, cut in this order: kittens/piglets/owlets, the waving shopkeepers in step 5, saucepan. Never cut: coat closing with real buttons, noses pushing the arms, the Mayor collecting buttons, the bottom, four tickets, side by side, the child sending the ducklings up.

## 11. Menu icon

Peach sunrise with one pale roof line. The buttoned-up tower fills the square from hat to tummy: Nutmeg's proud face with the huge hay moustache under the puffy baker's hat, snow coat, three gold buttons, and in the gap where the fourth should be, Pickle's pink nose and one eye looking straight at you.
