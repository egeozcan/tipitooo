# Squelch! (forest / tempo)

`game.json`: `{ "id": "squelch", "title": "Squelch!", "land": "forest", "lane": "tempo", "say": "Squelch!", "skill": "Slow and fast: pulling gently, stopping in time, and letting loose" }`
Turkish menu entry: title "Vıcık Vıcık!", say "Vıcık vıcık!", skill "Yavaş ve hızlı: nazikçe çekmek, zamanında durmak ve sonunda coşmak".

## 1. The game in two sentences
A big ticklish puddle holds on to every boot that steps in: **pull slowly and it purrs, bursts into flower and lets go, SHLOOOP**; pull too fast and the sock runs out, everything shakes, and *pwip!*, out flies a bare foot. All it ever wanted was boots of its own, so at the end the child brings it a pair, and the whole puddle **stands up, taller than the trees, with its flowers round its tummy**, and stamps.

**What a child tells at dinner:** "The puddle got UP and put boots on!"

**The one verb:** pull. **The reason:** first somebody is stuck and wants out. Then, after the first SHLOOOP, a big bare foot comes out of the mud and tries on a teacup: the Mud wants a boot too. The child finds that out alone, and the finale answers it.
**Skill:** controlling the speed of one's own hand; easing off when something tightens; stopping. Once the Mud has its own boots nothing can be too fast any more: the pay-off for all that holding back.

**Five children.** The gentle one hears the purr all the way and has the garland full by round 3. The quick one sees the animal shake with its ears on end, waits, and the boots catch up. The wild one gets bare feet, laughs, and is out all the same. The one who taps makes the animal hop higher and higher until it is out. Around the one who only looks on, the animals hop out by themselves. All five get every SHLOOOP, every string, the giant and the stamping.

## 2. The Mud
A wide, glossy, plum-coloured puddle, and **the puddle is a face**: two huge bubble eyes with round cheeks, a soft pink lip between them that holds the boots like a kiss.
- **Personality:** affectionate, clingy, ticklish, a little vain about its feet. It loves being pulled: every tug makes it giggle. **Odd detail:** a water-lily worn as a hat over the right eye.
- **It hugs boots** (stills 1 and 7): two soft arms grow out of its cheeks, the mitts hold the boot, the eyes are squeezed shut like somebody being tickled. It hugs boots, nothing else.
- **It flowers when it is happy**, always in pairs, one flower at each end of its front rim, so that one of them is in sight whichever hand the child uses. The pairs grow towards the middle; eight pairs close the garland. Every flower stays, and the giant wears them as its belt.
- **It has feet:** after rounds 1 to 3 a big bare mud foot comes up out of the lip and tries something on (still 5).
- **Voice:** noises only. *Mmmm* when pulled slowly, *eeee* when tight, *aaahh* when it lets go.
- **Only socks and mud ever stretch**, never an animal. The guests laugh all the time and jump in because they want to.

## 3. The toy
Build and tune this first; everything else rests on it (stills 1 to 4).

### The pull
- **One way out is 440 units of finger on every screen** (`F`), whatever the animal's own way is (`D` = 250 landscape, 370 portrait). On a phone that is 29 mm sideways, 35 mm upright. It can be done in one go or hand over hand.
- `h` is how far the hand has pulled, `r` how far the boots are up, both in parts of the way, 0 to 1. The boots follow at their own pace: `r += min(d − r, pace · dt)`. The animal is at `d = min(h, r + .5)`, in the same frame as the finger. What lies between, `x = d − r`, is **the sock**, drawn exactly that long plus the stripes that always show.
- **Up to .35 the sock is short, and all is well:** the Mud purrs with its eyes shut. **At .5 the sock is at its end and everything shakes.** The boots go on climbing, so the shaking ends by itself once they have caught up, or the hand eases off or lets go. **Out of huge boots the feet slip while it shakes**, a little more with every jerk: the toes of the socks come up out of the shafts, the boots lean apart. After .6 s of shaking, added up, *pwip*. A short sock takes the slipping back at half the speed.
- **At `r` = .9 the lip gives the rest by itself:** SHLOOOP. Nobody has to hit the very top.
- **Letting go is always safe:** `h` becomes `d` and sinks at .4 a second while the boots go on climbing until they meet, *fup*. The boots stay as high as they are, on their pillar of mud.
- **A tap is a hop.** A touch that ends without a pull (section "The hand") makes the animal hop by itself, *hup*: `h += .5`. From there on it is the same toy. One tap: a hop, the sock stretches, the boots come after it. Many quick taps: it hops on top of its hops, higher, louder, shaking, and with huge boots even *pwip*. The tapper stretches, shakes and flowers like everybody else.

**The boots differ in one thing only, and it can be seen: huge boots are slower.** Tall boots have pace .5, huge ones .35. Huge boots are one and a half times as wide and high as tall ones. The centipede's little pairs come as fast as any hand (2.5).

| | tall (pace .5) | huge (pace .35) |
|---|---|---|
| one even pull over the whole way in 0.4 s and less, then resting | shakes up to 1 s, then the boots are there; **never a pwip**; out at 1.8 s | **pwip** after .6 to .8 s, once; out at 3.5 s |
| in 0.6 to 0.9 s | shakes 0.6 to 0.1 s, out at 1.8 s | **pwip**, once; out at 3.5 s |
| in 1.0 to 1.2 s | never shakes, 1.5 to 2 pairs of flowers | 1.0 s: just a **pwip**; from 1.1 s on shakes 0.5 to 0.3 s, feet halfway out, a good pair |
| in 1.4 s and more (21 mm/s sideways, 25 upright) | purrs all the way, 2.3 pairs | purrs all the way from 1.9 s on (15 and 18 mm/s), 2.3 pairs |
| jerked again and again, 0.4 to 1.2 s apart | shakes, never a pwip | hard ones close together: **pwip**, once in a pull; with a rest between them the feet slide back |
| one tap a second | out with the 4th, 1.7 pairs | out with the 5th, 1.7 pairs |
| four taps a second | out at 1.9 s, shaking | **pwip**, once; out at 3.5 s |

(Simulated at 20, 60 and 120 Hz.) **The first pull cannot go wrong:** a tall boot fits and never slips off; that is what is new about the huge ones. **And no pull goes wrong twice:** once is funny.

### Slow gives flowers (still 2)
At the two ends of the garland a pair of buds is always waiting. **Whenever the boots rise on a short sock, the buds swell with them**, plainly, under the child's eyes; when the sock is long they stop. After .4 of a way they burst open, *pling*, with a ring of light, one note higher each time, and the next buds show. What has swollen stays swollen, also into the next pull. So a gentle hand gets two pairs and more from one pull, and one that ran ahead gets its flowers **for waiting**, while the boots catch up. When all eight pairs are open, they spin and sing instead.

**A slow hand gets flowers that sing.** If at least half of a bud has swollen under a hand that was moving up (short sock), the pair opens as **big round flowers with a face**. A hand that jerked and let go, or an animal that hopped out by itself, gets **small daisies without one**. And as long as the hand goes on pulling slowly, every flower with a face opens its mouth, rocks and hums along on `choir`, fuller the more of them there are, **and the whole Mud rocks to and fro with them**, puddle, eyes, lily and garland; the moment the hand is too quick or stops, all of it stops. So slow is what makes the music. **The very first pair with faces is a feast:** the Mud rocks for two seconds, sparks run round the rim from both ends to the middle, and only now "Mud likes that! Flowers!" is said. It is never said about daisies. **Every child meets it in round 1:** who has no flowers with a face after the first pull is *led* in the second one. The Mud's mitts stay on the boot and come along, the waiting buds show their faces and hum, the hint hand goes up slowly, and the sock gets no longer than .3, however quick the hand is or whether there is one: so the boot rises slowly to music, until the pair opens with faces. Then the mitts let go and the hand is free again. Once the garland is closed, slow pulling turns the daisies into singers. **A hand that was too quick is shown the slow way by the Mud itself**, once in every pull: after the first shaking (or a *pwip*), as soon as the hand rests, the waiting buds open little faces and hum, all the singers of the garland join in, the Mud rocks, and the hint hand goes up slowly. Quick again, and it is silent; the first pair with faces ends it. The buds hum whenever the hint hand shows a pull. The three steps of a hug count as slow if a hand has been there. The little boots of the centipede come too easily for flowers. The giant wears the garland as the child has made it, in two staggered rows so that every face shows, and there all of them sing with each stamp.

### Fast makes everything shake (still 3)
| | animal, above the finger | Mud | sock | sound (`kit.steady`) |
|---|---|---|---|---|
| **short sock** | eyes shut in bliss, hare's ears folded, stork's crest flat | eyes shut, happy curves; buds swelling | three or four stripes | *mmmm*, 110 → 150 Hz with `r`, a slow purr on it |
| **long sock**, over .35 | looks down, ears and crest rising | eyes wide open, looking up | growing | *eeee*, up to 700 Hz with `x` |
| **at its end**, .5 | **the whole animal shakes 18 units to and fro**, ears, crest, wings bolt upright, wide laughing mouth; two thick wavy lines on each side of the head | eyes huge | at its end | *eeee* with a fast flutter |

A child's hand comes from below and hides boot, sock and one eye of the Mud. So every sign is given where it can't lie: at the animal's head, and at both ends of the Mud. The stills are drawn with an opaque hand of true size to check this; check it mirrored too, for the left hand.

### Pwip: a bare foot
0.9 s of nonsense: the animal slips out of the child's hand and is flung sideways and round, legs kicking, bare soles towards us, toes spread; the socks fly after it. Below, the Mud holds the empty boots in both arms like a teddy bear. The animal looks at its toes, wiggles them at the child, and drops back into the boots, *slup*, which are as high as they were. A finger that is still down has it again at once, where it was (`h` hasn't changed).

### SHLOOOP: now it is a toy on a string (still 4)
In the last third the lip comes up with the boots, stretched like a kiss that doesn't want to stop, the pillar grows thin as a rope and the hum climbs an octave. Then 120 ms of silence, then the rudest noise in the forest: boots free, lip flaps three times, blobs shower down, *aaahh*. **Between boots and lip hangs one string of mud like melted cheese**, straight up out of the lip, square on to the soles. The closer the soles are to the mud, the thinner it is, and down in it there is none.
- **It swings by itself first**, so the child who let go at the big noise sees it: the light **stork glides**, the **hare bounces**, SPLAT and twice as high again, the **centipede cracks like a whip**, all its boots clattering, and the heavy **bear sinks**, slowly, slowly, **SPLAAASH**, and everybody is dotted with plum. One spring, four weights.
- **A touch anywhere takes them.** The animal flies up or sideways to the finger, trailing its string, and is there in 250 ms. **A finger that goes down lower than the animal, where the pulling was, carries it from where it hangs**: whoever just goes on pulling up lifts it higher. *Swing* it, and the string trails and sings, *wuwuwu*, high when long and low when short. *Dunk* it, SPLAT, *blup*, and out again, *shlup*. A tap is over before the animal has arrived, so it is a tug in that direction: taps kick it to and fro across the sky.
- **The string wears thin, and one can see it.** It has 2.5 s in it, and while the child plays (a new touch, or 20 units of movement, in the last half second) it wears at .3 of the speed. So it lasts 2.5 s alone or under a still finger, and at most 8 s in a playing hand. Then *plip*: it smacks the Mud on the forehead, which giggles till the lily jumps, and the animal sails to the grass.
- **Again!** Whoever is let go down in the mud by a hand that has gone down at least 40 units, and lies there untouched for 0.6 s is stuck once more, laughing, with a new chance for flowers and for a pwip. Four times each; the next time he bounces up instead, the string snaps, and he sails to the grass, so that a child who only ever swipes down gets on too.
- **An invitation to dunk.** A child who hasn't dunked anybody by round 2 is shown it there: whoever hangs on the string bounces in the mud like the hare, and after .7 s without a finger the hint hand goes down into the lip and up again. While the hand is there, the string wears as slowly as in a playing hand.
- What a guest wears must stay in the picture too: his space on the string starts that much lower.

### The hand
- **Any touch, anywhere, that moves up is the pull**, as soon as it has gone up 25 units; it counts from where the finger went down, and only up counts. There is no grab zone to miss. A new touch starts from where the animal is.
- **Every touch that ends without having gone up 25 units is a tap**, wherever it was: a tap, a slide sideways, a palm that is lifted. (A touch the kit cancels is none.) On touch down whatever lies under the finger answers, and the animal squashes, ready to hop.
- **A hard flick that is let go while the sock is at its end lets the feet slip a step** (.3 s of the .6; a short sock takes it back at half speed). So two or three flicks in a row out of huge boots end in the *pwip* too, and whoever waits between them never gets there.
- Sideways leans the animal, at most 60. Down bobs it on its pillar, *blup*.
- **Nobody touches:** when the glass has been left alone for 10 s since the last touch, or since this guest got stuck, the animal hops by itself, the same hop as a tap, once every 3 s. A finger that hasn't gone up for 10 s counts as none, also when it wiggles sideways.

## 4. Layout (stage units; the stills are drawn at these positions)
| | landscape 1200×800 | portrait 800×1200 |
|---|---|---|
| puddle: centre, radii | (600, 665), 420 × 76 | (400, 920), 372 × 84 |
| Mud's eyes, r 72 | (350, 619) (850, 619) | (175, 874) (625, 874) |
| the same while hugging the bear | (420, 593) (780, 593) | (188, 854) (612, 854), r 80 |
| lip half-width: loose, round the bear | 150, 172 | 150, 180 |
| sole of the boots at the start → at the top | y 696 → 446 | y 955 → 585 |
| stork: scale, body centre start → top | .66, y 498 → 248 | 1, y 655 → 285 |
| hare: the same | .6, y 496 → 246 | .85, y 671 → 301 |
| bear: the same | .56, y 456 → 206 | .78, y 621 → 251 |
| centipede: scale, top of his hat start → top | .6, y 660 → 85 | .8, y 955 → 104 |
| highest point at the top: crest, upright ears, bear's ears, riders' ears | 90, 72, 66, 55 | 45, 55, 56, 40 |
| boots before scaling, height × width of shaft: tall, huge, the bear's | 150 × 80, 210 × 118, 210 × 112 | the same |
| flowers, 48 across: 16 places in one row on the front rim | from (213, 655) down to y 746 and up to (987, 655) | from (57, 908) down to y 1009 and up to (743, 908) |
| stork and hare on the bear's arms: scale; from his body centre | .35; (±116, −50) | .48; (±162, −70) |
| free on the string: body centre | x 130 to 1070, y 230 to 510 | x 205 to 595, y 280 to 690 |
| the same, the centipede | y 300 to 510 | y 390 to 690 |
| the same, the bear and all | x 480 to 720, y 210 to 465 | x 290 to 510, y 255 to 630 |
| on the grass: stork, hare: feet, scale | (92, 612) .5, (1112, 612) .42 | (150, *f*) .6, (655, *f*) .6 |
| centipede watching round 4 | (232, 594) .4 | (395, *f* + 40) .5 |
| Mud's bare foot, one: ankle, height | (600, 645), 190 | (400, 900), 240 |
| the gift: bear's body, scale; boots over his head, 140 high | (122, 560) .5; (122, 392) | (150, *f* − 102) .52; (150, *f* − 284) |
| the gift: Mud's two feet, ankles | (522, 641) (678, 641) | (302, 896) (498, 896) |
| the gift: stork, hare, centipede | (1030, 612) .36, (1130, 668) .35, (322, 580) .33 (feet) | (370, *f*) .5, (530, *f*) .42, (700, *f*) .42 |
| the standing Mud: ground, height, width | y 720, 595, 465 (575 high on a phone held sideways), so that the frog sits below the stars | y 1080, 850, 520, so that its boots stay clear of the dancers |
| dancing beside it: bear's body, centipede's feet | (1090, 615) .46, (120, 770) .45 | (660, *f* − 70) .58, (120, *f* + 30) .55 |

- **The first picture says "stuck"** (still 1): the mud comes up to the ankle, the lip laps over the toes, the bright shaft and a bit of the toe cap are free, a mitt holds it on either side. **The mitts stay on the boot until the first touch.**
- *f* is 60 above the lower edge of `stage.view`, at least 1178 and at most 1375; the guests in front scale down so that they fit between y 1020 and *f*. Before anybody is out, a track of big boot prints leads through that space into the puddle.
- **One thing in the middle:** animal, sock, boots, pillar, from top to bottom, nothing lying over another. In round 4 riders sit up beside the bear's head, his tummy is free for the finger, the mitts lie on the outside of the boots.
- On the string the animal is under the finger inside its free space; beyond it, it follows by a quarter, like rubber.

## 5. The rounds (five dots: four rounds and the finale)
Somebody steps in; the child pulls them out; they swing; the Mud tries something on, and it isn't a boot.

**The foot** (4 to 7 s, after rounds 1 to 3; still 5). *Each time it goes further:* in round 1 it tries the thing on. In round 2 **the foot juggles**: every touch anywhere is a kick, higher each time, and it lands on the toes again; the third kick sends it on to the new guest's head, and that is all (about 4 s, a kick by itself after every second without one). In round 3 **both feet come up at once and squabble**: they shove each other while the guest still has the thing on his head, crane after it once it is in the child's hand, whichever is nearer gets it, and after a second the other one snatches it. The child's first touch takes over. This time it ends with both feet: wherever the thing is, it flies between them, they lean together and tug, to and fro, .9 s, then put their toes together under it, giggle, and take it down with them. With the SHLOOOP something that was lying in the mud flies out and lands on the guest's head, *plop*. When he lands on the grass, *tok tok*, `kit.cheer`, and *bloop*, up comes the big bare foot, all toes wiggling with hope. The thing hops on the guest's head. **The child brings it, exactly as the boots in the finale** (`carry.js`): a touch anywhere brings it to the finger, let go and it flies on to the foot; untouched for 3.5 s, the guest throws it. So the child has tried three things that aren't boots before the real boots come. **In rounds 1 and 3 it is then a game of catch.** Every touch throws the thing to whoever is nearest to the finger, the foot or any guest on the grass, head over heels; whoever is touched while he has it throws it on. On the foot it does its trick each time, on a head it sits and everybody giggles. In round 1 there is one guest to throw to, in round 3 three. In rounds 1 and 2, **whoever has it at the end keeps it on his head, up to the giant's mitts**; if he already wears something, that hops off. It ends 3 s after the last landing, or with the first landing after 7 s of play, 5 s in round 3. From the foot the thing then falls off, the foot sighs and sinks. Three of four things are drawn for each play:
teacup: sits on the big toe, *ding*, spins · bucket: over all toes, *clonk*, hops · umbrella: *foomp*, shuts and opens and lifts the foot on tiptoe · bell: *ring*, swings from a toe.
**The next guest** trots to the rim. Touch anywhere and he jumps; untouched he jumps by himself after 1.5 s.

### Round 1: the stork and a tall boot (stills 1 and 2)
- **0.0 s:** she stands stuck on one leg in a tall yellow boot, the other one dry and tucked up. The Mud hugs her boot; every 1.5 s she tugs, the mitts squeeze, *mmm-hihi*, and she sinks back. "Stork is stuck! Pull slowly!" The first touch opens the arms and the pull is on.
- Out she comes, and at the end of her string she looks at the child, giggles and **drops into the mud: "Again!"** (If the child has dropped her in, that was it: the round is two pulls.) This time **somebody sits on the toe of her boot: a frog!** He comes into sight when the boots are at .4, *quaak*, rides along on the string, and hops on to the Mud's lily, where he stays for the rest of the game. The thing for the foot comes with this second SHLOOOP.
- **It can't go wrong.** What there is to find out: slow makes flowers, and somebody else is down there.

### Round 2: the hare in huge boots (stills 3 and 4)
- A small hare climbs into **two huge blue boots**, taller than his legs. "Huge boots! Pull slowly!" His ears are folded down. Pull like at the stork's, and up they shoot, and he shakes: these boots take their time.
- **What there is to decide:** go on, or wait for the boots?

### Round 3: only a hat (still 6)
- Nobody jumps. The Mud goes *hic*, and in the lip pops up a purple top hat, and at once two eyes and a bit of green face look out from under it. Hat and eyes stay clear above the front of the lip until the first pull; every 2.6 s he stretches up and hums. (He starts higher than his long way would have it; the first .8 of the way makes up for that.) "Pull the hat! Who is it?"
- Hat, a laughing green face, a pair of little boots, *plop*, and another, *plop*, and another, *plop*, as fast as an eager hand likes: **a centipede**, straight up like a tower. **With every plop the lip opens and sings**, C4, D4, E4: the first three notes of the giant's song. Then he stops short. Stripes, stripes, stripes: **his last pair is huge.** The way is 2.3: 1.3 of little boots, then one whole way of huge ones, in two to five strokes. One tap a second: out with the 8th. If the child drops him back in, he is held by his huge boots only: the second pull is one way, not 2.3.
- **What there is to decide:** romp, and then notice that now it has to be slow again.

### Round 4: the bear and everybody (stills 7 and 7b)
- The bear steps in very carefully in enormous, beautiful boots. Stork and hare jump on his arms to help, *blup, blup* (0.7 s). The Mud's eyes go round. Oh, those boots! "Everybody is stuck! Pull slowly!" is said while the two are still jumping, so that it is over before the first hug.
- The same pull, and **twice on the way up, at `r` = .36 and .66, the Mud hugs the boots as in the first picture.** They stand still.
- **First it squeezes** (1.1 s, whatever the hand does): the eyes slide in and shut, the mitts clap on, the socks stretch, everybody shakes with puffed cheeks, *mmmMMM*. So every child sees the tight hug.
- **Then it listens to the hand.** While the finger goes up, the picture stays tight and shaking and nothing gives. **The moment it rests, the shaking stops and the Mud opens, step by step, a step every 0.3 s with a rising note:** one eye opens and looks at the finger, C; one mitt slides off, E; the other, G. Pull again and it claps shut at once; rest again and it goes on from the step it had reached. Resting means: no 6 units up in the last 150 ms, or no finger at all. A hand that never rests isn't held for ever: after 3.2 s the Mud gives in all the same, at half the speed.
- After three steps, *aaahh*, a pair of flowers opens. The first time the boots leap up by .15, *wheee*, and the pull goes on. **The second time the whole heap shoots out of the mud by itself**, the biggest SHLOOOP of all. "A hug! Stop a moment!" (as long as the hug) comes with the first hug; the second is the child's own.
- Nothing slips in this round, and nobody can be held for long: every lifted finger is a rest.
- **What there is to decide:** pulling doesn't help now. What does?

### The time (seconds)
| | hands never still | slow, plays with every string | only looks on |
|---|---|---|---|
| round 1: start, pull, string, again, pull, string, landing, foot | .5 + 1.9 + 8 + 1 + 1.9 + 8 + 1 + 4 = 26.3 | 3 + 2.5 + 8 + 1 + 2.5 + 8 + 1 + 4 = 30 | 19.2 + 2.5 + 1 + 19.2 + 2.5 + 1 + 4 = 49.4 |
| round 2: guest, pull, string, landing, foot | 1.5 + 3.5 + 8 + 1 + 4 = 18 | 2.5 + 3 + 8 + 1 + 4 = 18.5 | 1.5 + 22.2 + 2.5 + 1 + 4 = 31.2 |
| round 3: the same | 1.5 + 4 + 8 + 1 + 4 = 18.5 | 3 + 7 + 8 + 1 + 4 = 23 | 1.5 + 31.2 + 2.5 + 1 + 4 = 40.2 |
| round 4: guest and riders, pull, string, landing | 2.5 + 6.1 + 8 + 1.5 = 18.1 | 3.5 + 8.5 + 8 + 1.5 = 21.5 | 2.5 + 18.6 + 2.5 + 1.5 = 25.1 |
| finale: gift, fits, lily, rising, stamping, good night | 1 + 2.5 + .5 + 1.5 + 22 + 4.5 = 32 | 4 + 2.5 + 3 + 1.5 + 24 + 4.5 = 39.5 | 4 + 2.5 + 16 + 1.5 + 6 + 4.5 = 34.5 |
| **together** | **1:53** | **2:13** | **3:00** (3:30 as built) |

The foot takes about 1 s longer for a child who brings the thing slowly, 3.5 s longer for one who only looks on.

Every "again" the child chooses adds 10 to 14 s; with one for each guest a slow play is about 3:10. Letting every string snap untouched saves up to half a minute.

## 6. Help and everything else
- **A pwip is never called a mistake.** The first in the game: "Bare feet! Pull slowly, the boots come too!" After that only noises. `kit.miss()` isn't used.
- **The hint hand is the kit's own**, after its usual 7 s, on the first screen once after 3 s with `kit.showHint()`. `nextMove` gives it half a way, 220 units straight up from the boot, which the kit draws in 0.9 s: that shows exactly what is good. Hold low, go slowly, lift, again.
- **Whoever is touched answers** on touch down. *Somebody on the grass* hops: the boots are full of mud, SQUELCH, and it squirts out at the top. *The frog* says his word. *A flower* spins and sings its note. *The Mud* ripples and giggles. *An eye* blinks. *Trees* drop an acorn, *clouds* are squeezed and drip, *the robin* on a tree chirps and flies to the next (never behind the head of whoever is stuck: his trees stand 180 units and more from the middle), *ferns* rustle, *grass* takes a muddy fingerprint for 2 s.

## 7. The finale
1. **The child gives the Mud its boots** (still 8). The bear pulls his off, *pop, pop*, and holds them up over his head. *Bloop, bloop:* **two** big bare feet come up out of the lip, toes wiggling, and the Mud's eyes hang on the boots. "Boots for Mud! Bring them!" They are taken like the animal on the string: a touch anywhere brings them to the finger. Let go, near or far, and they fly the rest, turning head over heels as a pair, and land on the feet, *FWUP, FWUP*. So a carry, a fling and a single tap all do it. If no finger has moved for 4 s, the bear throws them himself.
2. **They fit!** The feet turn this way and that, click their heels, and nothing falls off (2.5 s with the dive). "Those are boots! They fit!" The feet go down, *gulp*, the eyes slide together under the lily. "Something is coming! Pull the lily!" It is the same puller at pace 2.5: all game long the Mud has held on, **now it holds nothing back and comes up as fast as the hand**, lily, frog, eyes, a wide mouth. Nothing can slip; three taps do it too.
3. **SHLOOOP**, the longest of all, and it goes on by itself (1.5 s): tummy, two arms, two fat legs, **two boots**, while the wood shrinks to .55, till it stands above the treetops. **The flowers leave the rim and fly on to its tummy**, the outer pairs first: there is only ever one garland. "The puddle got UP!"
4. **"Now stamp! As fast as you like!"** (still 9) **Every touch anywhere is a stamp**, also while it is still rising: it hops 60 high and up to 160 sideways towards the finger, left and right in turn, BOOM. All the trees leap. Stork and hare ride on its mitts, bear and centipede dance beside it (they walk to their places once the two have jumped on, so that nobody hides anybody), every flower on the belt jumps. Each stamp is the next note of its song, sung with its mouth wide open, round and round. A sweeping finger stamps every 160 units. **Every 5 stamps there is a figure of the dance**, four of them in turn, in another order each time: the Mud turns once round itself like a paper figure, riders and all; stork and hare fly head over heels past each other on to the other mitt, always below the stars of the progress, on a tablet held sideways right past its eyes; the frog leaps from the lily on to the bear's head, the next time to the centipede, then home (before the last jump he goes home anyway); the whole wood turns a cartwheel, tree after tree from left to right. **The party grows with the stamps**, over 20 of them: first only the trees nearby leap, in the end the whole wood; the giant and its friends jump higher and higher; after 7 a bass joins the song, after 14 everybody sings; from 20 on the garland throws petals.
5. After 24 s, or with the end of a song once 18 s and more than 20 stamps are over, or after four stamps of its own, one every 1.5 s, if nobody touches: the last big chord, everybody leaps, bear and centipede walk home, and once they are past, stork and hare jump off the mitts; it crouches, everybody holds their breath, it jumps out of the top of the picture. Silence and a growing shadow. ***SPLOOOSH***: a puddle again with its flowers round it, and out of the middle stick **two feet in boots**, wiggling (frog boots with their eyes shut; upside down they have no mouth, it would look cross), the frog on one of them. Snore. "Good night, Mud!" Dot 5, `kit.win()`.

## 8. What changes between plays (`plays` in `kit.save`)
- **The bear's boots, and with them what the giant's stamps leave behind.** Three kinds in turn; the child sees them in round 4 and can guess. **Plain red** (stills 7 and 8): BOOM, and mud splats to dance on. **Green with frog eyes on the toes:** SPLAT, a frog pops out of every footprint and croaks its note; three sit in front, clear of boots and dancers, and hop with each stamp; a new one takes the seat of the oldest. **Purple with stars** (still 9): TING, stars fly up at every stamp and stay in the sky.
- **Who comes first** changes every second play: then the hare has the tall boot, one foot tucked up, and the stork the two huge ones. The boot decides the pace, the animal the way of swinging. So six plays in a row are different.
- **The things for the foot** are three of four, in a new order (never the umbrella for the tall centipede). The giant's song is one of three, one for each kind of boots; all begin C4 D4 E4.
- And the giant looks as the child has pulled: a few flowers or a whole garland.

## 9. Art direction
- **The still picture:** a big plum puddle, eyes squeezed shut in delight, hugs the tall yellow boot of a white stork who can't get away. The Mud's face is the widest thing in every picture.
- **Mud, clearly plum and never chocolate:** base `#80476B`, light `#B0729A`, lip `#DC8FAE`, shine `#FBD8E6`, coral cheeks, one shade shape `#55294F` on the lower right. Always glossy. Nothing lies on it but its lily, the frog and the flowers.
- **Flowers:** the slow ones have two rings of eight petals and a yellow face, the hasty ones are daisies with five petals and half the size; white, yellow or pink, the two of a pair alike. Buds: a green cup with a pink tip, .3 to 1 of a flower's size. On the giant the same flowers in two staggered rows round the tummy, nothing else near them.
- **Eyes, three shapes that can't be mixed up:** round (looking), curved (content), and for the hug two soft rounded wedges pointing inwards, never hard slanted strokes: they must look tickled, not cross.
- **Arms and feet** are the puddle itself but clearly lighter, `#BE86AC` with a `#55294F` edge below, so that they stand out from it on a phone. An arm is a long soft sausage from inside the cheek to a round mitt with a thumb bump, no fingers. A foot is a broad sole towards us with two paler pads and five round toes in a row; the pair is mirrored.
- **Pillar and string:** one path of four curves; a clip along the front lip hides what is below the surface.
- **Guests:** big head, small body, arms or wings up, one builder. Mouths are open and laughing, most of all when shaking; in the hug puffed cheeks and a tiny round mouth. Legs are one thick line each, drawn anew every frame. Socks are wider than the leg, white striped with one colour, so that three or four stripes can be counted at rest. The hare's boots are ocean blue. The centipede is a hat, a face and beads, one pair of boots on each, his huge pair lagoon.
- **Bare feet** are the joke of the pwip: sole towards the child, not bigger than the head; the stork's a big coral bird foot, hare and bear with five round toes.
- **Boots:** one drawing; toes point outwards. **Things:** about 90 units across, one shape and one detail each. **The frog** is one drawing, on the toe, on the lily and in the footprints.
- **The day goes by:** morning in round 1, noon, afternoon, sunset in round 4 (apricot, rose or gold, by the kind of boots), dusk with fireflies for the giant, night for "Good night, Mud!". Only sky and wood change, under one glaze behind everybody who can be touched.
- **Wood:** pale lagoon to sand sky, three layers of `art.tree`, on a tall screen a fourth and palest one behind them, the high old trees, trunks greyer than anything that can be touched, ferns only at the edges.

## 10. Voice and sound
Fixed strings in `LINES`, eight words at most. `I` = `kit.instruction`, `C` = text of `kit.cheer`, the rest `kit.say`. After a cheer the next line has `queue: true`. Every line is true however the child did it.

| when | English | Turkish |
|---|---|---|
| R1 `I` | Stork / Hare is stuck! Pull slowly! | Leylek / Tavşan sıkıştı! Yavaş yavaş çek! |
| the first flowers with a face; if another line is in the way, the next ones | Mud likes that! Flowers! | Çamur bunu sevdi! Çiçekler! |
| R1 `I`, dropping in again | Again! Pull slowly! | Bir daha! Yavaş yavaş çek! |
| the child drops somebody in later | Again! | Bir daha! |
| the frog | Look who came up too! | Aa, bak başka kim çıktı! |
| R1 `C` | Squelch! The boot is out! | Vıcık! Çizme çıktı! |
| the foot in round 1 (`I`, silent in rounds 2 and 3) | Mud wants a boot too! | Çamur da çizme istiyor! |
| the thing is on the foot | A cup / A bucket / An umbrella / A bell is not a boot! | Fincan / Kova / Şemsiye / Çan çizme değil ki! |
| R2 `I` | Huge boots! Pull slowly! | Kocaman çizmeler! Yavaş yavaş çek! |
| R2 `C` | Two huge boots, both out! | İki koca çizme, ikisi de çıktı! |
| R3 `I` | Pull the hat! Who is it? | Şapkayı çek! Kim var orada? |
| R3 `C` | So many boots, all out! | Bir sürü çizme, hepsi çıktı! |
| R4 `I` | Everybody is stuck! Pull slowly! | Herkes sıkıştı! Yavaş yavaş çek! |
| R4, the first hug | A hug! Stop a moment! | Sarıldı! Biraz dur! |
| R4 `C` | Whoosh, and everybody is out! | Hop, herkes dışarıda! |
| first pwip of the game | Bare feet! Pull slowly, the boots come too! | Yalın ayak! Yavaş çekince çizmeler de gelir! |
| finale `I` gift | Boots for Mud! Bring them! | Çamur'a çizme! Hadi götür! |
| finale, they fit | Those are boots! They fit! | İşte bunlar çizme! Tam oldu! |
| finale `I` lily | Something is coming! Pull the lily! | Bir şey geliyor! Nilüferi çek! |
| finale, standing | The puddle got UP! | Çamur ayağa KALKTI! |
| finale `I` stamping | Now stamp! As fast as you like! | Şimdi tepin! İstediğin kadar hızlı! |
| finale, end | Good night, Mud! | İyi geceler, Çamur! |

**Without voice or sound:** the first picture is somebody held by the boot; the hint hand shows slow; the swelling buds show that slow is good, the shaking that fast is too much; in the hug the whole picture tightens and eases with the finger; the bare foot under a teacup tells the wish; two bare feet and two boots in the air tell the finale.

**Synths** (peak ≤ .35; half as loud under a spoken line). *Hum:* two `kit.steady`, triangle and sine an octave apart, eased 60 ms, stopped when boots and animal have met and on pwip, SHLOOOP and hug; the purr is a tremolo on it, 5 a second, the flutter at the end of the sock 14 a second. *Flowers:* `kit.note` on `bell`, C5 D5 E5 G5 A5 C6 D6 E6 for the eight pairs; singing on `choir`, a note every 340 ms. *Hug:* `choir` rising a third while it is tight, silent when the hand rests, C5 E5 G5 on `marimba` for the steps, then *aaahh*. *SHLOOOP:* silence, noise bandpass 300 → 1800 Hz with a wet flutter at 22 Hz, sine 90 → 420 Hz, a cork pop at 700 Hz and a drop, *plip*; bigger animal lower and longer. *String:* sine 130 → 330 Hz by length, wobbling 6 to 11 times a second, silent when it hangs still. *Hop:* sine 260 → 390 Hz, 90 ms, higher with `x`. *Splat:* noise, lowpass 900 → 200 Hz, plus `thud`. *Pwip:* sine 500 → 1500 Hz, 70 ms. *Plop:* sine 180 → 520 Hz, 80 ms, with its note on `choir`. *Stamp:* sine 90 → 40 Hz, noise, and the next note of the song on `brass`, at most one every 80 ms. Snore: `kit.sfx('snore')`. Everything is wet: no creaking.

## 11. `nextMove`
The robot spends 36 ms on each point of a path. Points of a pull are 5 units apart: half a way in 1.6 s, always a short sock.

| state | returns |
|---|---|
| somebody is stuck, or sits halfway on the pillar; between the two hugs | `{path}` from the shaft of the boot (round 3: from the lip) 220 straight up |
| a hug; riders jumping on; pwip; landing; jumping in; dropping in again | `null` |
| on the string in round 2, as long as nobody has been dunked by hand | `{path}` from the middle of his space down into the lip and up again |
| otherwise on the string, not touched yet | `{path}` from the animal 200 (portrait 120, the bear 60) to the left and back up to its height; afterwards `null` until it snaps |
| the foot is up and the guest holds the thing | `{path}` from the thing to the foot, in 20 steps |
| the thing is on the foot, or on a head | `{tap}` a guest, or the foot |
| guest at the rim | `{tap: guest}` |
| the gift | `{path}` from the boots to between the Mud's feet, in 20 steps |
| boots flying, fitting, diving | `null` |
| the lily | `{path}` from the lily 220 up, in 20 steps |
| from the last SHLOOOP on: rising and stamping | `{tap}` the ground left and right of the Mud in turn |
| the last jump and good night | `null` |

The robot needs two strokes for stork and hare, five for the centipede and about four for the bear, closes the garland in round 3, and never has nothing to do for more than 5 s.

## 12. Build notes
- **`pull.js`, one puller for everything:** `{pace, slip, free, hugs, led, r, h, bud, shaking, held}` with `grab, move, drop, hop, tick(dt)` and the events `flowers, shake, pwip, squeeze, step, leap, release`. `h` grows by `dy / F`, at most to the end of the way. `free` is the stretch at pace 2.5 (the centipede: 1.3; the lily is all free). `hugs` is `[.36, .66]` for the bear: there `r` stands still, 1.1 s of squeeze, then `rest += dt` while the hand rests, 0.9 s in all; `slip` is the shaking it takes, .6 for huge boots, else endless; shaking in a hug never counts towards a pwip. What is drawn is `resting ? step : tight`. The puller knows no picture. `tick` runs in portions of 8 ms at most, remainder carried.
- **`string.js`:** two ends and a sagging middle point on a spring; pitch from its length, thickness from what is left of its 2.5 s. The gift is the same toy without a string. In the mud means: soles below the middle of the lip.
- **One hand:** a single `kit.pointer` feeds everything from the first pull to the last stamp, and `whoIsAt(pt)` on touch down finds who answers. No drawing has a tap, drag or hold handler: the kit would then keep that touch from the pointer. The kit already lets a new finger take over from a palm that has rested for 0.7 s. Second fingers do nothing.
- **Edges:** finger lost (`pointercancel`, tab away, screen turned) = letting go, without a hop. Turning keeps `r`, `h`, buds and flowers, and draws the Mud, the wood and the giant anew, and puts them in place at once: whatever follows the layout (feet, riders, things that are carried or thrown, the travelling frog) is drawn by a function given to `world.paint`, never by a `kit.frame` of its own. A finger that was on the glass before the gift takes the boots once it moves; lifting it throws nothing. `kit.freeze` is never used.
- **Files:** `index.js`, `rounds.js`, `finale.js` with `gift.js` (the story), `layout.js`, `lines.js`, `pull.js` (the puller) and `pulling.js` (its mode), `swinging.js` (the string), `carry.js` (bringing something to the Mud), `foot.js`, `mud.js`, `giant.js`, `guest.js`, `ped.js`, `scenery.js`, `drops.js`, `traces.js`, `signs.js`, `hand.js`, `talk.js`, `sounds.js`, `world.js`, and the drawings in `art-*.js` and `shapes.js`.
- **Build order:** (1) `pull.js` with stork, pillar, lip, sock, buds, shaking and hum, then SHLOOOP and the string, on a tablet view **and a phone held sideways. Gate: no further guest is drawn until five minutes of this are fun with no goal**, for a slow hand, a yanking one and a tapping one. Only the two paces, `F`, the .5, the 1.1 s and the .4 for a pair are tuned. (2) Pwip, the hare, the foot. (3) The hugs and the bear. (4) Gift, standing up, stamping with plain boots. (5) The centipede, the frog. (6) Polish until each looks like its still. (7) Star boots, then frog boots.
- **Tests beyond the robot:** pulls of 0.05, 0.2, 0.4, 0.7, 1, 1.5, 2.5 and 4 s, in one go and hand over hand, at 20, 60 and 120 Hz, against the table of section 3; round 1 never slips; nobody slips twice in one pull. A pull begun on a tree, on an eye, on the grass. One tap a second: out after 4, 5, 8 and 5, the lily after 3. Taps seven times a second. Palm resting, another finger pulls. The bear pulled without a pause, hand over hand: out within 15 s (11 s as built). A finger put down and never lifted: the string snaps, the bear throws, the end comes. No touch at all: the end after about three minutes. Only swipes down: four times stuck again with each guest, then on to the end. The screen turned, or a little lower, while the giant dances: no loose mitts. Random mashing from start to end.
- **Pictures to look at:** short sock, shaking, hug tight and hug open side by side at phone size in grey, under a true-size hand, right and left. The standing Mud in solid black: a person.

## 13. Menu icon
Pale green square. The Mud's face on the left, two enormous eyes looking up, pink cheeks, lily over one eye, flowers along its rim. **Beside the face**, never between the eyes where it would be a nose, its big bare foot, paler than the Mud, stands up out of the lip with all toes spread towards one bright yellow boot dangling just out of reach. Ids start with `squelch-`.
