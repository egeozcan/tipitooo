# Honk Line: plan

id `honk-line` · land `sky` · lane `catch` · title "Honk Line" · say "Honk Line!" · skill "Steering, chasing and drawing loops"

## 1. Pitch and skill

A gust blows Gerda the goose's flock onto a faraway cloud, and she is so short-sighted that she signs up anything that flaps instead: an umbrella, a sock, a kite, and a cow who is quite sure she is a goose. The child's finger steers Gerda, and the ever-longer line swings behind her like a heavy kite tail that can be whipped, curled and looped. The lost geese's cloud is so light that the wind of Gerda's own wings blows it away whenever she comes near. Then the cow joins, flaps in the wrong direction, and sucks the cloud straight back, so the line can be laid right round it. Finally the cow, who has only ever managed "moo", lets out a perfect HONK, and the real geese answer MOO.
**Skill:** steering with one finger, following and heading off moving things, and drawing a closed loop (the pre-writing circle). **One verb for the whole game: steer.** Each round finds a new use for it: fly to, chase, swish, circle, surround.

## 2. The hero, and the cow

**Gerda** is brisk, bossy and never in doubt. She inspects each recruit for a quarter of a second, nods and honks "you'll do".
- **Silhouette:** long neck stretched forward, broad wings, two fat goggle lenses bulging from her head, ear flaps streaming behind.
- **Odd detail:** her lenses are so thick that her eyes look enormous, and she always looks slightly to one side of the thing she is talking to. (Everywhere: eye look = true direction rotated by 25 degrees.)
- **Moves:** tilts with climb (`rot = clamp(vy / 1100 * 32, -32, 32)`), wingbeat 1.6 Hz at rest to 5 Hz at top speed, neck stretches 10% when fast. Flips when she flies the other way faster than 120 units/s for 120 ms; after 600 ms of hovering she turns to face the wind.
- **Reacts:** poked: ruffles up and gives one short indignant honk. Idle 4 s: polishes a lens with a wingtip. Being pulled by her own line: cheeks puff out.

**Maureen the cow** stands on the hilltop from the first second with a carrot tied over her nose as a beak and two big cabbage leaves as wings. She practises flapping while nobody looks; if Gerda or a finger comes near, she freezes and gazes at the sky. Once she is on the line she flaps **the wrong way round** and never notices: Gerda's wind blows things away, Maureen's sucks them in. She is earnest, never a figure of fun: at the end she turns out to be right. Her honk improves each round: "Moo." > "Moo-oo?" > "Moo-nk." > "MOONK!" > "HONK!!!"

## 3. The toy

**Steering.** One `kit.pointer` for everything, and no tap, drag or hold on any character.
- **Gerda is always seen above the fingertip.** `px = (stage.toClient(100,0).x - stage.toClient(0,0).x) / 100` (in `onLayout`), `off = clamp(52 / px, 55, 110)`: about 62 units on a tablet, 107 on a phone. `goal = finger + (0, -off)`, clamped to landscape x 110-1090, y 90 to min(700, 780 - off); portrait x 110-690, y 90 to 1180 - off.
- The goal stays after the finger lifts, so **a tap works too**: she flies there. Nothing is lost by letting go.
- Gerda is a damped spring to the goal: `a = 81*(goal - pos) - 15*v`, speed limit 1100 units/s. She arrives with a small overshoot.
- **A resting palm or thumb.** `kit.pointer` only follows the first finger down, so later fingers need their own way in: one transparent 4200x4200 sheet, the only thing in layer `front`, with `kit.tap`. The tap is enabled only while a finger is held (on in `down`, off in `up`). A second touch while the first is busy steering then gets what a normal touch gets: goal, ring, whoosh, pokes, and the first finger is ignored until it has moved 60 units from where it was. **A finger that merely rests** (0.7 s) is let go by the kit when a new one lands: the sheet is off by then, so the new finger falls through to `kit.pointer` and really steers, drags and circles included, however long the thumb stays. (Tested with two real touch points, in the opening, round 4 and the lap.)

**The wind goes round and round.** One wind for the whole game, and it is what keeps the line in the picture: it blows anticlockwise along an ellipse round **the middle** (section 7), half-axes a third of the safe box's width and height. Wherever Gerda hovers, her line curls round the middle of the sky, never out of it. Three thin white wisps ride along the ellipse, so the wind can be seen. For a node at (x,y), with `ex = (x - cx)/a`, `ey = (y - cy)/b`, `r = hypot(ex, ey)`, in units/s2: `500 * min(1, 2r)` along unit(ey*a, -ex*b), plus `1500 * (1 - r)` along unit(x - cx, y - cy). That is round the ellipse, and towards it. On top a soft wall: closer than 80 to an edge of the safe box, 40 per unit of depth back in.

**The line** is a small rope simulation (own file `line.js`) in fixed 8 ms steps, accumulated from `dt`, at most 25 per frame, so it stays stable at test speed 3. Node 0 is Gerda; the last node is always a small sun-yellow **jingle bell** (mass .4). There are never fewer than three places in between. An empty place is a coral bow on the string, and whoever joins wears that bow round the neck. So something swings, whips and jingles from the first second to the last. Recruits take the first empty place, later ones a new place before the bell.
- Each node: `v = (p - prev) * 0.985` per step, plus wind, plus its own force, plus a ripple `ay += 260*sin(t/143 - i*0.9)` (t in ms).
- Members that are not neighbours gently shove each other apart: 30 units/s2 for each unit closer than 140 (Maureen 165). It is a force, not a collision, so the line can still sweep across itself and never tangles.
- Then 4 passes of rope constraint between neighbours: at most L apart, at least .85 L. **L is 125; 160 from Gerda to the first; 150 on both sides of Maureen; 60 to the bell.** Split the correction by mass (Gerda immovable, Maureen 3, the rest 1).
- **On the line everyone is small, so it reads as a line:** recruits at .68 (about 95 wide), Maureen 133, geese 100 / 90 / 75, with string showing between them. Each shrinks as it snaps into its place, and **pops up to full size for 300 ms whenever it honks**.
- Draw the string as one smooth path through the nodes (Catmull-Rom to Bezier), sun yellow, 9 wide, members over it, each turned towards the one ahead (smoothed, at most 50 degrees).
- Simulated with 3 to 9 members on both screens, hovering at every edge and corner, circling, wandering and scribbling: nobody leaves the picture, except for moments in the wildest scribble with a short line; neighbours never overlap, others about 3% of the time. Turning sharply must make the tail swing wide and arrive late.

**What the child can do with it, in every round:**
- **Loop:** a honk runs down the line, one member every 110 ms; Gerda's path hangs in the air as a white ribbon and fades in 1.2 s (snow, 14 wide, opacity .45). **Slow circles count too:** a loop is 280 degrees of heading change one way within the last 7 s (1.2 s cooldown). Below 60 units/s nothing is added and nothing is lost; only turning back by more than 60 degrees starts the count again. Simulated with this spring: round, wobbly, six-cornered and stop-and-go circles taking 1 to 7 s all count from radius 80 up, flat ovals from 120; figure eights and S-curves do not. When in doubt, honk.
- **Whip:** puff of white, and the last member (or the empty bow in the last place) somersaults 360 degrees with "wheee" (`slide`), at most every 1.5 s. It has to be faster than a limit that drops as the line gets longer and lazier: **up to 3 members 1300 units/s, 4 1200, 5 1100, 6 600, 9 450**. The bell jingles above 700 units/s, from the sixth member on above 500 (two high bell notes, vol .15, every 250 ms at most). Only the free rope whips: not while the line is hauled, hooked or in formation, nor for 1.5 s after that or after somebody joins, or the twang and the ring would set it off. Simulated at every length on both screens, in 30 s: hovering, slow circles and 3 s loops 0 whips, quick taps 2-6, fast figure eights 7-15.
- **Poke** (finger down within 90; the nearest thing answers). Any member: it pops up and does its own honk, while Gerda curls round towards it. The **bell**, the first thing many children will tap: a loud double jingle (vol .4), it swings right round once (drawn only, the rope doesn't notice), and a small ripple runs up the line, 60 ms per member, to Gerda, who looks round, just past it. **Fly through your own line** (Gerda within 60 of a member that is not next to her, once per pass): high five, both `wiggle()`, `giggle`.
- **Speed is heard:** one `kit.steady` wind, started at the first touch, vol 0-.15 and pitch 300-900 by Gerda's speed.

**The line only works while the child plays.** Before each thing it catches, scares or gets grabbed by, there must be a new touch or 60 units of finger movement. So a tail that merely hangs in the wind never plays the game by itself. How fast the line moves makes no difference to this. (Round 3's puffs need no touch: there the bounce does the work.)

**Calls can be seen.** Every call has a wordless picture at the caller's beak for 500 ms, so the joke works on a muted tablet. A **honk** is a spiky sun-coloured burst that shoots out; a **moo** is a round, droopy lagoon bubble that swells, sags and plops. One art function draws both and everything in between, `call(width, spikes)`: the outline blends from a sagging round bubble (0 spikes, lagoon) to a sharp starburst (12, sun), with a light inner shape. Maureen's moo is 110 wide with 0, 2, 4 and 7 spikes in rounds 1-4 (more sun colour each time); her HONK has 12 spikes and is 460 wide.

**Nobody talks over the punchline, but every touch is still heard.** All sounds go through one function with a `quiet` switch. While it is on, touches are turned **down, never off**: every new touch, on a member, the bell, scenery or empty sky, shows its full answer and plays one short soft `pop` (peak .07, that is `kit.sfx('pop', {vol: .15})`; at most one per 120 ms) in place of its usual sound, with no voices and no honks. That includes the finger-down `whoosh`, which nobody would hear on a tablet at that level. (In the breath, Maureen's squeak is the answer.) Loops, whips and high fives are not touches: they show their picture without a sound, and wind and bell play at vol .05 at most. Only Maureen and the geese's MOO answer keep their full voice. `quiet` is on from the start of the hush before each of Maureen's attempts until her sound has ended, during her big breath, and from her HONK until the last MOO has ended.

**Every member feels different on the line:**

| member | look | on the line | own honk |
|---|---|---|---|
| umbrella | grape and sun panels, ribs, cocoa hook | bangs open above 480 units/s and drags like a parachute (damping .975), folds below 250 | "fwop-onk" |
| beach towel | lagoon and snow stripes, fringe | ripples in three strips | "flub-onk" |
| book | coral cover, sand.light pages with a picture of a star | flaps its covers like wings, twice as fast as the others | "onk-onk" |
| stripy sock | berry and sun stripes, grape heel and toe | its link stretches to 1.35 L when fast; every 8 s it tickles whoever is ahead | squeaky "heenk" |
| spotty pants | snow with tangerine dots, coral waistband | legs flap; inflate like a balloon when fast | a raspberry, "pbbbt" |
| kite | coral and sun diamond in four panels, tail with three bows | pulls upwards (-250), so the line arches there | whistly "wheenk" |
| fish windsock | tangerine with lagoon scales, streamers | its round mouth opens and it fills up when fast | "glonk" |
| Maureen | section 8 | the slowest and widest swing of all (+100 down), wings beating backwards | section 2 |

**Scenery** answers a finger down within 90 of it, and Gerda flying through it (once per pass): clouds squash and puff (`puff`, `rustle`); the sun (landscape 1085,105; portrait 690,95) giggles and squeezes its eyes shut; the windmill spins fast for 2 s (`whoosh`); Maureen on her hill says a small "moo?" and looks innocent.
**A finger down anywhere else** answers in the same frame: white `kit.ring`, soft `whoosh`, Gerda's head snaps round and she beats her wings twice.

## 4. Beat by beat

Five progress dots (4 rounds and the finale). Steering is live from the first frame to `kit.win()`; `freeze()` is never used.

### Opening (first move at 0 s, first goal at about 5 s)
- 0.0 s: Gerda hovers at her start place, three real geese on her line, all honking. "This is Gerda! Take her flying!" The child swings the whole flock about.
- **The gust** comes 2 s after the first touch, or at 4 s if nobody has touched: white streaks from right to left, loud `whoosh`. The geese let go one after the other (100 ms apart), tumble and honk up to the upper left, shrinking, and land in a heap on the **far cloud**. They sit up and wave. The string dangles with its three empty bows; Gerda peers in exactly the wrong direction. 0.4 s later: "Gerda lost her geese! Catch something flappy!" Within 1 s the first drifter sails in.

### The far cloud (rounds 1-4): always in view, always blown away
- It has two resting places (section 7). It starts at the first and grows nearer every round: scale .35 > .48 > .62 > .78. (Finale: 1 = 300x170 with the geese on it.)
- Flying to the waving geese is the most natural thing to do, so it gets a full answer **every time**: when Gerda is within 220 of the cloud, or her goal is and she is less than 500 away, her own wings blow it off. Three white gusts, with bits of leaf in them to show which way they blow, curl from her wingtips to the cloud, `whoosh`, and it sails in 900 ms on a curve bulging away from the middle to the other resting place. The geese wobble, hold on to each other, scarves flying, honking. Gerda looks the wrong way and sees nothing. If she chases it in flight it also slides aside, never nearer than about 200. After 2.5 s with her more than 350 away it drifts back and the geese wave again. **The geese answer a finger at once too,** wherever Gerda is: finger down within 90 of one of them, in the finale as well, and it honks with a burst at least 80 wide and all of them wave; then the wind does its work as always.
- Once per round, at the first blow-away while Tipi is silent: "It blows away! We need a longer line." Everything a round asks for stays at least 260 from both resting places, so chasing a sock never sets off the cloud as well.

### Joining the line (same every time, about 0.9 s, steering stays live)
Touch by Gerda (within 150, so tapping right on a thing works on a phone too) **or any member** (within 85): the whole line is a net. Gerda leans in and squints (250 ms), `HONK`; the recruit arcs to its place (tween 450 ms towards the *moving* place, arc height 110), shrinking to line size; an orange **paper beak** on elastic snaps on (`click`, `squeak`); it does its own honk, proud and slightly surprised; a ripple runs up the line. Tipi names it (section 9).

### Roll call (end of rounds 1-3, about 3 s, steering stays live)
1. The last recruit gets the shortest line there is ("A sock!"). From here until Maureen has finished, Tipi says nothing else.
2. Gerda honks, then each member in order, 180 ms apart, each popping up with its burst. When that is over **and** the `say` promise has resolved (wait at most 2.5 s for it), `quiet` goes on: a 400 ms hush. Then, from the hill below: Maureen's attempt with its bubble, which rises up and towards the middle, in front of everything. All heads turn to her; she freezes and looks at the sky.
3. When her sound has ended, `quiet` goes off and `kit.cheer(line)` plays. The next round's things move in and can be caught during the cheer; the new instruction waits until the cheer line is over (section 9).
4. Throughout, members within 300 of Maureen float up out of her way (2500 units/s2 upwards; simulated: at least 60 clear of her, unless Gerda sits right beside her).

### Round 1: Lazy drifters (about 28 s). New: steering
- Umbrella, towel and book in random order. **The first comes alone; when it has joined, the other two sail in together** and the child chooses. Each wanders at about 60 units/s inside landscape x 450-1050, y 130-520 / portrait x 150-650, y 440-880, turning at the edges, never leaving. Umbrella sinks in slow side-to-side swings, then puffs up again; towel glides in waves; book flutters in short hops.
- Cannot go wrong: within 320 of Gerda it drifts towards her at 130 units/s; 8 s after appearing it comes to her from anywhere. Then the roll call: "honk, fwop-onk, flub-onk, onk-onk ... Moo."

### Round 2: The cheeky one (about 28 s). New: chasing something that moves away
- Sock or spotty pants on one of five small clouds that pop up (170 wide): landscape (960,210) (900,440) (610,150) (620,540) (380,330); portrait (640,450) (620,680) (190,430) (220,830) (420,570). It dances on the spot and blows a raspberry.
- When Gerda comes near (distances below; 130 for any member), it gets away, and it tires visibly, exactly three times. The two escape in quite different ways:

| escape | starts at | sock: trampoline | pants: untied balloon |
|---|---|---|---|
| 1 | 240 | springs to the free cloud furthest from Gerda, 550 ms, waggles its toe at her, `squeak` pitch 1.3 | puffed up round, lets go: a long "pbbbbbt", five wild zigzags across the sky to the furthest free cloud, 900 ms |
| 2 | 215 | to the nearest free cloud, 750 ms, eyelids half down, pitch 1.0 | half full: "pbbt", three zigzags to the nearest free cloud, 800 ms |
| 3 | 190 | tiny hop, 60 high, back onto the same cloud: plop, pitch .7 | "pt." One small spin above the same cloud, then flop, flat as a pancake |

- Then it keels over, lies flat and pants, in front of everybody, for 0.8 s; that is the joke, so nobody can catch it before. After that it can simply be collected (at once, if Gerda is still there; only if she is not on her way does Tipi say that it is puffed out). It cannot be caught in mid-air. If nobody chases for 6 s, it hops to the cloud nearest to Gerda and waggles at her. After it has joined, the roll call: "... Moo-oo?"

### Round 3: Swish! (about 30 s). New: using the tail
- A huge fluffy cloud in the middle: 18 puffs, 110-150 wide. The outer 12 stand on an ellipse with half-axes 190x125 (portrait 125x190) every 30 degrees, the inner 6 on 85x52 (52x85) every 60 degrees from 15; an inner puff can only come off when the two outer ones in front of it are gone. Something inside flaps, bulges and calls in a muffled voice; one kite corner (or fish tail) sticks out.
- **For Gerda the cloud is a trampoline.** Within 110 of a puff: `boing`, the puff dents and springs back, and she bounces off at 560 units/s or more (at most every 250 ms). For 800 ms steering is **soft**: finger gain 12%, damping 4. She never knocks a puff off.
- **Her tail does it.** At every bounce the jolt runs down the line: member i is flung at the same spot at 900 units/s, 80 + 50 i ms later, and slaps the cloud. So a child who flies straight at it sees the tail do the work, and soon does it on purpose with turns and swipes.
- **One swish = at most 3 puffs.** A member within 90 of a loose puff opens a swish of 600 ms: up to 3 puffs come off if the member is faster than 300 units/s, one if slower. Then the cloud wobbles like jelly and plumps up for 900 ms; slaps now only make it jiggle. A puff flies off in the direction and at the speed of whoever hit it, spins and fades in 700 ms (`rustle` + `pop`, pitch climbing 4% per puff). At 15 the last three burst away too. One random puff hides a tiny bird in a nightcap: "meep!", it glares and flies off yawning. (Simulated on both screens: flying at it, holding still on it, tapping, swiping, scribbling and circling all take 5-8 swishes, 6-11 s. Slow wide circles that rarely touch it get the help in section 5.)
- The kite (or fish) shoots out, so happy that it flies **one slow, perfect loop** (radius 130, 1.6 s), leaving a white ribbon ring, and joins the end by itself (no squint). This shows the child the move for round 4. Touching it meanwhile only makes it giggle. Roll call, 130 ms per member: "... Moo-nk." Maureen claps a hoof over her mouth, thrilled.

### Round 4: Maureen (about 30 s). New: flying a loop round something
- Maureen can wait no longer: she runs off her hill, flapping, and lands on a springy cloud in the middle. She bounces on the spot, legs running, but her cabbage leaves hang limp: they catch no wind. And who makes wind? Gerda's wings, as every round has shown.
- Eight **windlets** (small curled puffs, 105 wide) stand in a ring round her, radius 225. Gerda passing within `off + 45` turns one into a spinning white wind curl, with a rising note: C5 D5 E5 G5 A5 C6 D6 E6. So tracing the dots with the finger itself works as well as flying Gerda over them. **Any order, any direction, any number of strokes; lit windlets stay lit.** Every one has an effect at once: her leaves fill a little more, she lifts 10 and twirls faster. At 3 she bobs, at 5 only one hoof touches the cloud.
- At 8 the curls join into a whirlwind: the springy cloud bursts into fluff, she pirouettes upwards like a ballerina (three turns drawn by scaling x with a cosine, 1.4 s, `slide` + rising moo) and swoops to the end of the line.
- **Then one thing at a time,** because the new law carries the finale. Steering stays live throughout.
  - **0.0 s, her voice:** she lands and beams, `quiet` goes on, and "MOONK!" with its bubble stands alone. The far geese prick up their heads without a sound.
  - **0.7 s, her wings:** she starts flapping, the wrong way round, and keeps at it for the rest of the game. **Twang:** the whole line is hauled backwards along itself. Gerda and every member get 1600 units/s towards the one behind them; steering is soft for 900 ms, with a speed limit of 1800. Everyone else flaps like mad, cheeks puffed. (Simulated: Gerda is dragged back 240 units and is home again after 1 s, with the line in the picture.)
  - **1.4 s, her wind:** as Gerda swings back, the same white gusts as always, with their bits of leaf, curl **from the far cloud to Maureen's wings**. The cloud gives a jerk, and the thing the child has chased for four rounds follows them by itself, 1.5 s, into the middle, growing to full size, geese tumbling and honking for joy. (Gerda's own gusts are off until it has arrived.)
  - **3.0 s:** the cheer, without a roll call: "She flaps backwards! Here are the geese!" The finale is live 300 ms later.

### Finale: Surround the cloud (about 1 min)
- Three geese far apart, top left (215 degrees), right (-10) and bottom (95), each stretch out a wing as far as it goes. Wingtips on half-axes landscape 260x185, portrait 185x250; the bottom one hangs upside down by its feet. A faint dotted ribbon ring shows the way round (half-axes 330x250 / 250x320). "Fly round the geese!" Gerda squints straight past them.
- **Two winds hold the cloud.** When Gerda comes within 220 her gusts still push it, but only up to 40; then Maureen's gusts visibly pull it back to the middle (at most one such tug-of-war every 1.2 s). So the law the child knows still holds, and the cow makes the rescue possible.
- **Only the line can do it.** The geese always miss Gerda and grab what comes behind her: any part of the line, string or member, at least 90 behind her and within 140 of the wingtip, **at any speed**: `HONK`, both pop, the cloud is tugged, and from then on the winds rock it a third less. Any order, any direction; the first grab 700 ms after they stretch, the next 900 ms after the last. What has been grabbed is never let go.
- **The line is now hooked and runs through the wings.** While hooked, members are not rope but spring (stiffness 160, damping 20) to places at their usual distances along the track Gerda > last goose that grabbed > ... > first goose (between two geese along their ellipse, so it bends round the cloud); the rest runs on along the dotted ring, with the wind. If the track is longer than the line, all links stretch evenly (up to about 1.4 times). So the child sees the line being laid round the cloud, and it can never jam. Simulated on both screens: a very careful lap along the ring at 40, 80 or 120 units/s, either way round, collects all three geese in one lap; tapping the geese one after the other takes 4-11 s; a finger held still gets one goose at most.
- The third grab closes the ring, with no gap and no cutscene (the formations below are spring targets and still follow the finger; everyone grows to .8 of full size, Maureen in the V to full size):
  1. **Ring, 2.0 s:** the geese hop onto the end of the line, the tiny one last, and it grabs Gerda's tail feathers. The circle (radius 250, Gerda's neighbours 52 degrees from her, the others 32 apart) spins once round the cloud, which whirls away as fluff. Meanwhile Gerda and members 1-5 do the usual roll call, 260 ms apart.
  2. **V, 1.0 s:** the ring opens into a goose V, all beating in time: Gerda at the tip, **Maureen alone in the centre** at (-255, 0) behind her, the other eight in two arms: landscape (-130, +/-140) (-240, +/-185) (-350, +/-230) (-460, +/-275), portrait (-100, +/-150) (-185, +/-215) (-270, +/-280) (-355, +/-345). Keep Gerda in landscape x 600-1050, y 370-430, portrait x 480-680, y 420-770. Then the whole V is in the picture, and Maureen covers nobody even when she is puffed up to 1.5.
  3. **Breath: the child sets off the big one,** and has 4 s to do it. `quiet` goes on, everybody looks at Maureen and she holds her breath. She swells in six steps from 1.0 to 1.5, cheeks rounder and rounder, each with a squeak one tone higher: one step for every new touch and every 60 units of finger movement, and one **all by herself** whenever 550 ms pass without a step. So with no touch at all she is full after 3.3 s and stands there trembling. `kit.showHint()` taps on her at once and again at 2.2 s. After 600 ms, the next touch **or** lifting the finger bursts it in the same frame; only after 4 s does it burst by itself. Whatever size she has reached, the burst throws her to 1.5.
  4. **"HONK!!!"** and the giant burst. Three rings run outwards, background clouds are blown aside, 24 feathers, the windmill whirls, Gerda's goggles jump up onto her forehead (her real eyes are two tiny dots). One of two gags, alternating per play: the sock or pants lands on Gerda's head like a hat, or all paper beaks ping off and land on the three real geese.
  5. 500 ms of astonished hush. The three geese look at each other. **"MOO!" "MOO!" "MOO!"**, 130 ms apart: three round bubbles plop out of their beaks. (From the second play on, the tiny goose has its own answer, see section 6.) Everyone bursts out laughing. Gerda pulls down her goggles, looks along the line and nods: a perfect flock.
- **Lap of honour:** the V folds up from the tip backwards into a taut line that hangs with the wind (0.8 s; a hat hops back to its place), and only then is it let go. So: back to the rope, now with nine members curling right round the middle of the sky, the rescued geese in plain view at the end and the tiny one somersaulting at every whip: the toy at its very best. "Fly loops! Make everybody honk!"
  - Each loop sends a **wave** through the whole flock, 260 ms per member, then 1.4 s of laughing, and its ribbon **stays in the sky as a coloured ring** (the newest eight): the sky fills up with the child's own loops. A loop flown during a wave gets a white ribbon and a honk from Gerda. If no loop has counted for 8 s, a wave starts anyway. Every wave is different: 1 everybody HONKs. 2 everybody MOOs. 3 everybody at once, sun and windmill too. 4 backwards, from the bell up to Gerda. 5 a somersault runs down the line, "wheee". After that a random one of these, never the same twice running.
  - A few small puff clouds (at most 6) ride round with the wind. Whoever touches one bursts it: feathers, `pop`, the next note of a little tune.
  - **A quick child gets the longest lap.** It is due to end after `clamp(115 s - time played, 25 s, 45 s)`: with the first wave that finishes after that, 10 s later at the latest. Then the V forms again, flies through the rings, and `kit.win()`.

## 5. When a try doesn't fit

There is no wrong move, only moves that make something funny happen. Nothing is ever reset. Fly past a drifter: it turns to look, waves and trundles after Gerda. Fly straight into Maureen (round 4, within 95): the same soft trampoline off her springy cloud, she giggles, and all unlit windlets wave at once: go round, not at her.

**More help in stages** (timer since the last success). In-world help, because the hint hand hides at every finger movement and only reaches a child who has stopped:
- Round 3, 7 s without a puff gone: the thing inside kicks one off itself every 2.5 s.
- Round 4, 6 s: the next unlit windlet bounces and chimes every 1.5 s; Gerda looks at it. 12 s: the whole line lights them. **Helper** at 18 s and on the second bump, then every 8 s until Gerda lights one herself (windlets lit by help don't count as a success): the kite or fish slips out of the line, flies along the ring with its white ribbon, lights the next two windlets and slips back in. So nobody can get stuck.
- Finale, 8 s: the nearest free goose honks, waggles its wing and grabs from 200 away. 16 s: it throws its scarf like a lasso and catches the line, wherever it is, touch or no touch; the next goose then waits only half as long.
- **How a child who can't draw a loop learns it:** by accident in rounds 1-2, rewarded with honks; the kite draws one in round 3; dot by dot in round 4; round a cloud in the finale; just for the noise in the lap.

## 6. Surprises, and what changes between plays

**To retell at dinner:** "The cow said HONK and then the geese said MOO!" Along the way: paper beaks for everybody, the raspberry pants, the bird in the nightcap, and the cow who flaps backwards and sucks the geese home. **Different each time:**
- **Pairs** rotate with `kit.save('plays', n)`, random first pair: sock + kite > pants + fish > sock + fish > pants + kite. So the second play has another chase, another rescue and other feelings on the line. Drifters in random order.
- **The punchline.** First play: MOO, MOO, MOO. After that the two big geese always say MOO, but the tiny one answers with a sound it picked up on this play's line: "heenk", "pbbbt", "wheenk" or "glonk", in a round bubble with a tiny picture of the sock, pants, kite or fish. Everyone turns to look at that member, who swells with pride. Never the same twice running (`kit.save('answer', name)`). Wave 2 of the lap then uses this sound instead of MOO.
- Maureen's wings (cabbage leaves, tea towels, or newspapers with picture lines and no letters), Gerda's cap (coral, grape, leaf), which HONK gag, which puff hides the bird, all paths and start clouds.

## 7. Layout

| (centre, stage units) | landscape 1200x800 | portrait 800x1200 |
|---|---|---|
| **the middle**: centre of the wind, round 3 cloud, round 4 ring, finale cloud | (680,400) | (400,600) |
| half-axes a, b of the wind | 400, 267 | 267, 400 |
| Gerda at start | (640,330) | (470,470) |
| far cloud, two resting places | (190,130) (180,500) | (170,150) (480,125) |
| Maureen on her hill (left, where a steering right arm does not cover her, and outside the wind) | (290,660), hill top at y 730 | (190,1060), hill top at y 1130 |
| windmill (scenery) | (1050,650) | (650,1040) |

- **Full size:** Gerda 210x150; recruits 130-150; Maureen 190x160; geese 150 / 135 / 100; windlets 105; bell 45. Recruits are full size until they join. **On the line:** section 3. **Ring and V:** .8. The whole screen steers, so nothing needs precise touching; poke radius 90 at every size.
- **Layers:** `back` far cloud, big clouds, round 2 clouds, windlets; `main` string, members, Gerda, and flying puffs, streaks and feathers on top; `front` only the transparent sheet.
- **Turning the screen:** map every free thing and every line node by its share of the safe box (`x/w*newW`, `y/h*newH`), recompute anchors and wind from the table, set `prev = p` (no jolt). Lit windlets, loosened puffs, escapes and grabs live in variables.

## 8. Art

Background (moving clouds are `back` sprites, the rest is static): sky gradient `ocean.light` at the top to `mix(ocean.light, snow, .75)` below; 3 far clouds and 3 middle clouds drifting left at 12 and 28 units/s and wrapping at x -400/1600; pale hills (`mix(leaf.light, ocean.light, .5)`), nearer green hills with windmill. **Background clouds are tinted (`mix(ocean.light, snow, .65)`)**; pure white with a blue shade belongs only to things in play.

| what | shapes and colours | moving parts |
|---|---|---|
| Gerda | snow body (egg), long curved neck, stone wings with ink.light tips, tangerine beak and feet, coral flying cap with two ear flaps, goggles: two sun rings r 24 with lagoon.light glass and big eyes | near and far wing, neck, beak (open to honk), ear flaps, goggles (up/down), eyes |
| goose x3 | same base without cap: tall with a tuft and grape striped scarf, round with leaf dotted scarf, tiny with plain sun scarf | near wing (stretches), beak, scarf |
| Maureen | snow barrel body with cocoa patches, coral.light muzzle, two small horns, sleepy lashes, tangerine carrot with leaf tuft tied on with string, lime cabbage wings | wings (limp to full), 4 legs, cheeks, tail, eyes (open, shut, innocent) |
| windlet | small white cloud with a curl; lit: white double curl, spinning | rotation |
| paper beak | tangerine cone 44 long, tangerine.shade lower side, elastic | snaps in from scale 0 |
| big cloud puff, bird in grape nightcap, feather, bow, bell, wind gust with leaf bits | snow and its shade; bell sun, bow coral, leaf bits lime | spin, fade |

The recruits are described in section 3. They have two small dot eyes (`art.eyes`, r 9-11, so they still read at line size) and no mouth; the paper beak becomes their mouth once they have joined. Put artwork that flips inside `<g class="flip">`. Each art function returns markup with named classes (`.wing-a`, `.beak`, ...) that one shared frame loop turns. Ids start with `honk-line-`.

## 9. Voice and sound

Tipi speaks; the animals only ever make noises. Every beat must also work in silence. **Tipi finishes her sentences.** The game keeps `talkUntil` = start of her last line + 420 ms + 62 ms per letter + 250 ms (cheer lines count too, although `kit.cheer` resolves after 1.2 s). Three kinds of line: *tasks* are always `kit.instruction`; the goal is live at once, but the words wait until `talkUntil` (and are dropped if the task is already done). *Names* and "puffed out" answer something the child has just done, so they are spoken at once. *The far-cloud line* never interrupts: if she is speaking or a roll call is on, it is skipped until the next blow-away.

- Tasks: "This is Gerda! Take her flying!" · after the gust: "Gerda lost her geese! Catch something flappy!" · R2 "That sock is cheeky. Chase it!" / "Those pants are cheeky. Chase them!" · R3 "Something's stuck in there! Swish the line!" · R4 "Maureen needs wind! Fly round and round her!" · Finale "Fly round the geese!"
- Joining, first and second drifter: "An umbrella! Gerda thinks it's a goose." · "A towel! Goose enough for Gerda." · "A book! It flaps, so it's a goose." **Last recruit of a round, whichever it is:** "An umbrella!" · "A towel!" · "A book!" · "A sock!" · "Spotty pants!" · "A kite!" · "A fish!"
- Round 2, when tired: "It's all puffed out. Now!" / "They're all puffed out. Now!" · Far cloud: "It blows away! We need a longer line."
- Cheers: R1 "You caught three! But who said moo?" · R2 "Goose number four! Who keeps mooing?" · R3 "Goose number five! Did she say moonk?" · R4 "She flaps backwards! Here are the geese!"
- After the laughing: `kit.say('A real honk! But who said moo?').then(() => kit.instruction('Fly loops! Make everybody honk!'))` (later plays: "But who said that?"). The lap itself is live from the first frame, and Tipi says nothing more in it.

**Synths** (`kit.synth`, in `sounds.js`):
- `honk(f, dur, cut)`: sawtooths at f and 1.5f (gain .18 and .07), pitch .9f > 1.15f at 25% > .8f at the end, bandpass at `cut`, Q 2, attack 15 ms, release 60 ms. Gerda (330, .22, 1100); geese f 290 / 350 / 470; umbrella 70 ms noise puff + (190, .2, 600); towel three 30 ms noise flaps + (240, .15, 700); book `click` at pitch .6 + (400, .09, 1200) twice; sock (640, .16, 1700).
- Pants: sawtooth 95 > 70 Hz, lowpass 900, volume chopped at 26 Hz, .45 s (escapes: .9, .5 and .12 s). Kite: sine 900 > 1350 > 1100 Hz, .3 s, vibrato 12 Hz. Fish: sine 170 > 420 > 150 Hz, .35 s, + `bubble`.
- `moo(k, m)`: sawtooth 120k > 160k > 105k Hz, .95 s, attack 120 ms, lowpass 600; `m` (0, .25, .5, .7) shortens it to .95 - .4m and, from .5, ends in a honk of 110-200 ms. Real HONK: `honk(250, .6, 1000)` at 1.8 volume + `thud`, echoes at 180 and 360 ms. Breath: `squeak` at pitch .8, one tone up per step. Geese's MOO: `moo` with k 1.5, 1.875, 2.25.
- Windlets and tune are `kit.note` bells. At most one flapping `rustle` per 120 ms, so a full line never becomes a din.

## 10. nextMove

`F(p) = {x: p.x, y: p.y + off}`: the finger position that brings Gerda to p, always inside the safe box. A quick swipe is enough: the goal stays where the finger lifted, and `nextMove` continues from what is still open.

| state | returns |
|---|---|
| opening, before the gust | `{path: a gentle S, 300 wide, from F(gerda)}`; shown with `kit.showHint()` at 1.2 s if nobody has touched |
| gust, joining, roll call; from the eighth windlet until the geese stretch out; ring, V | `null` (longest stretch under 5 s, and the toy stays live) |
| round 1 | `{drag: [F(gerda), F(nearest drifter + 0.5 s of its velocity)]}` |
| round 2 | `{drag: [F(gerda), F(sock or pants)]}`, `null` while it is in the air |
| round 3 | `{drag: [F(gerda), F(120 beyond the nearest loose puff)]}`; during the kite's loop `{drag: [F(gerda), F(kite)]}` |
| round 4 | `{path: [F(gerda), then ring points every 22.5 degrees from the nearest unlit windlet, in the direction with more unlit ones, to the last unlit one]}` |
| finale | `{path: [F(gerda), then ribbon ring points every 15 degrees, the shorter way to the nearest free goose and 45 degrees past it]}` |
| breath | `{tap: maureen}` |
| from the HONK to `win()` | `{path: loop of radius 150 round the middle, 16 points}` |

## 11. Menu icon

Bright blue square with one pale cloud. Gerda huge, flying up to the right, goggles gleaming, beak wide open in mid-honk. Behind her on the yellow string, curling round the lower left corner: the umbrella with its paper beak and Maureen with her carrot, leaf wings spread. Ids start with `honk-line-`.

## 12. Session length, build order, checks

Opening 5 s · R1 28 · R2 28 · R3 30 · R4 30 · finale 15 to surround, 10 from ring to MOO, lap 25-35: just over **3 min**, up to 4 for a child who plays with the tail. A quick, confident child reaches the lap after about 70 s and gets 45-55 s of it: 2 min, all of it play.
**Build order:** steering, sheet, wind, rope, bell and three geese, tuned until it is fun with no goal; sounds, calls and joining; rounds 1-4; finale; art polish.
**Check by hand, besides `play.mjs --full`:**
- Line: with Gerda at the left edge in roll calls 2 and 3, and anywhere at all in the lap, every member and all three geese are in the picture on `tablet` and `phone`, small, separate, string showing between them.
- Loops: a circle that takes 5 seconds triggers the honk on `phone` and `tablet`; so does one with a stop in the middle. A very slow lap along the dotted ring collects all three geese.
- Touch: one finger resting at the edge while another taps (goal, ring and whoosh each time; wobbling the resting finger changes nothing); Gerda clear of the fingertip on `phone`; a tap on the bell and on a far goose gets its own answer; a finger held still on the big cloud finishes round 3. In the breath, a held finger, a tapping finger and no finger at all each get the big HONK at full size, and a child who taps only after watching the hint hand once is in time.
- Whip the full line in the lap on `phone` with wild figure eights: somersault and jingle at least every few seconds. Hovering, the twang and the ring never set one off.
- Ears: loop and poke wildly through a whole roll call. Tapping during the 400 ms hush and during a moo gives a faint sound every time, on empty sky too, and the moo is still clearly alone; so is the geese's answer, and "Who keeps mooing?" is not cut off. With the sound off, the two winds, HONK and MOO can still be understood.
