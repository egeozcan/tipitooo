# Llama La La

`game.json`: id `llama-la-la`, title `Llama La La`, land `sky`, lane `music`, say `Llama La La!`, skill `High and low notes, and hearing the shape of a tune`

## 1. Pitch and skill

An impatient Egg in yellow rain boots only cracks for music, so the child pulls the necks of a cloud-llama choir up and down: the neck IS a slide whistle, and high looks high and sounds high.
Each time, the Egg stomps across the llamas' heads from left to right, playing the row of necks as a tune, and its path is drawn as a hill that then becomes a real hill on the horizon. At the end of the row Mabel the diva hogs the last note until the shell cracks like a glass at the opera, then bows, forgets the Egg is on her head, and flings it home.
At last out comes a baby llama whose neck goes up, off the top of the picture and right round the world, and comes back in from the other side to lick its own tail.

**Skill:** pitch. High and low (round 1), matching a note by sight and ear (2), by ear (3), composing a tune in which every step goes up or down (4).

## 2. The heroes

**Mabel, the diva.** Always at the right end, so the tune always ends on her. Biggest head, a fat ruff of cloud round the top of her neck, a tall whipped-cream topknot, one square underbite tooth. Solid-black test: ruff + topknot + tooth.
- While anyone else sings she looks sideways at them, bored. When the Egg jumps towards her she shuts her eyes and breathes in (head +6% wide). She holds the last note far too long, vibrato growing. On note 4 (the highest) her eyes pop big and white and go **crossed**.
- Then she bows to nobody, which throws the Egg off her head, and she never notices. It happens in every round, with a new throw each time. In the finale the baby out-sings her: her jaw drops, and for once she bows to someone else.

**The Egg.** Shell on two short legs in big yellow boots. No face until round 3, so it acts with its boots: taps a toe when bored, leans towards whichever llama is singing, bounces when a neck is pulled, spins once when a round is solved. Shell pattern per play: spots, stripes, zigzag or checks.

**The other singers** (four, one trait each, order shuffled each play; round 1 uses two, round 3 three, round 4 all four). Every llama has a private **top trick** when pulled to note 4, worth finding:

| | coat | look | voice | top trick |
|---|---|---|---|---|
| Basil | tangerine | droopy cloud moustache | low, buzzy | moustache stands straight up |
| Fizz | lagoon | small head, enormous ears | thin, clear | ears spin like propellers |
| Otis | grape | half-shut lids, slow blink | yawny, slides up into every note | eyes ping wide open, then droop |
| Olive | lime | round bell at her throat | sweet | tongue flops out, bell rattles |
| Mabel | berry | ruff, topknot, tooth | operatic, wide vibrato | eyes cross |

## 3. The toy: pull a neck

**Notes.** Five heights, index 0-4 = `C4 E4 G4 A4 C5` (261.6, 329.6, 392, 440, 523.3 Hz). Any order or stack sounds good, and an up-and-down row is a boogie-woogie line.

**Feel.**
- Touch anywhere on a llama (head, neck or cloud) and move up or down; the head moves by the same amount, sideways is ignored. Lag under 60 ms. All other llamas' eyes follow it.
- The hum is always the pitch of where the head *really is*, every frame, including the wobble. So letting go gives a natural "mwo-wo-wo-woing" as the neck settles.
- Release: snaps to the nearest note with a springy wobble (about 4 Hz, 5 visible swings, settled in 700 ms), a dignified blink, and the hum fades over 500 ms.
- Past the top: rubber band, up to 0.6 of a note extra at 1/3 speed, hum squeaks towards F5. The top trick plays at note 4 and above. Past the bottom: the head sinks into its cloud until only eyes and ears show, hum rumbles down to G3. Yank (2+ notes within 160 ms, at most every 700 ms): a yodel, "yo-de-lay-hee", ears flap.

**Poking** (one `kit.tap` on each llama's handle; the first line that fits `pt` wins). A pull can start from any of these places: at 14 units of movement it takes over from a strain or sneeze, and neither of those ever pops or opens anything.
1. *The Egg*, within 75 of where its centre is right now: at home, walking, looping or flying. It stands with its centre about 118 above a head, higher than the handle reaches, so one shared `pokeEgg(pt)` is the first line of this function **and** of the sky's. If it says yes, the llama or wisp underneath skips its own reaction. The Egg answers with `click click` from inside and a boot `squeak`. Standing, it also gets a quick squash and wobbles with one boot out; in the air it does one extra spin (300 ms). From crack 3 on, its eye pops wide and looks at the finger for 600 ms. All this is added on top of its movement, so no beat, landing or crack ever shifts. Poked again, it repeats the sounds and finishes a running spin first. Once the shell has burst, `pokeEgg` always says no.
2. *Its bubble* (within 70 of the centre) or *its curtain*, rounds 2 and 3: the bubble hums its note, sways, and its llama does the **strain** towards it: 0.6 of a note in all, on tiptoe or crouching, trembling "mmmMM!", then it flops back. The curtain plays its pair (section 4). The same function sits on the bubble's and the curtain's own `kit.tap`, for wherever the handle does not cover them.
3. *Head* (within 60): repeats its note for 400 ms and pops.
4. *Neck:* `squeak`, and a small bulge runs from the finger up to the head, whose cheeks puff.
5. *Cloud body:* fluff puffs out, `rustle`. Every third real tap (released with under 14 units of movement) is a **sneeze** that jerks the head up half a note and back.

**Five strings in the sky.** Five long wisps of morning cloud cross the whole sky, one at each head height, like a music stave. A head resting on its wisp makes it glow a little; a pulled head brushes each wisp with a very soft pluck. Touch the sky and the nearest wisp twangs its note and shivers for 600 ms, so the scenery is a harp in the same key. Touch below the wisps: a puff of cloud and `rustle`.

**Build notes for the core (these matter).**
- One invisible *handle* sprite per llama in layer `front`. Its art is a transparent circle on the head + a transparent rect from the head down to the bottom of the body. Set the circle on every layout and the rect's height every frame; don't use the kit's `hit`, which can only grow. `kit.drag` and `kit.tap(handle, pt => …)` sit on the same sprite (`pt` tells Egg, bubble, head, neck and body apart). The tap function is plain, not `async`, and returns nothing: while a returned promise runs, the kit answers more taps only by wiggling the sprite, and this one is invisible. Do **not** use `kit.pointer`: a resting palm would block the finger.
- Drag options: `{lift: 1, targets: () => [{x: handle.x, y: handle.y, r: 9999}], onDrop: () => false}`. The catch-all target makes the kit skip its release `boing`, which would sit on top of the settling note.
- Each frame: if `handle.dragging`, target note = from `handle.y`, and remember the largest movement since the grab; otherwise `handle.set()` to where the head is now (this also cancels the kit's glide home). `dragging` going from true to false is the release.
- Heads are stored as a float `note` 0-4 plus a column index; only the renderer turns those into stage units, so turning the screen loses nothing. The spring runs in note units with sub-steps of 8 ms at most (the test clock sends `dt` up to 150).
- **Art lets touches through.** Only things with a live handler may catch a finger: handles, bubbles, curtain, the sky. Every other sprite in `main` and `front` (heads, ears, necks, bodies, ribbon, hill, the Egg, near cloud bank, all of the baby's art) gets `el.setAttribute('pointer-events','none')` when it is made, and so does anything whose handler is switched off. So the handle or the sky beneath always gets the touch: heads can be pulled under the Egg, and `pokeEgg`, asked first by both, makes the Egg itself answer. The sky is one transparent full-bleed sprite, kept on top of layer `back`, with `kit.tap(sky, pt => …)`.
- One voice per llama. Nothing in the kit stops an oscillator when the child leaves, so the gain must die by itself unless it is fed every frame:

```js
const makeVoice = (kit, v) => {           // v: { type, bright, vib, rate, vol }
  let n = null;
  return (hz, on) => {                    // call every frame while singing; on = 0..1
    if (!n && on) kit.synth(({ ctx, out }) => {   // does nothing until audio is unlocked, so retry each frame
      const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = v.type; lp.type = 'lowpass'; g.gain.value = 0;
      o.connect(lp).connect(g).connect(out);
      o.start(); o.stop(ctx.currentTime + 25); o.onended = () => { n = null; }; n = { ctx, o, lp, g };
    });
    if (!n) return;
    const t = n.ctx.currentTime, f = hz * (1 + v.vib * Math.sin(t * v.rate * 6.283));
    n.o.frequency.setTargetAtTime(f, t, 0.015);
    n.lp.frequency.setTargetAtTime(hz * v.bright, t, 0.03);
    n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(on * v.vol, t, 0.03);
    n.g.gain.setTargetAtTime(0, t + 0.2, 0.05);   // dead man's switch
  };
};
```
- Voices: Basil `{triangle, 3, .006, 5, .2}`, Fizz `{sine, 6, .008, 7, .18}`, Otis `{triangle, 2, .004, 3, .2}` starting 2 semitones flat, Olive `{triangle, 5, .008, 5.5, .17}`, Mabel `{sawtooth, 4, .025, 6, .11}`.

**The Stomp** (used in every round; `BEAT` = 440 ms, faster in round 4; everything in a lap is read from that lap's one start time, so it never drifts):

| beat | what happens |
|---|---|
| -1 to 0 | Egg crouches, jumps from home, lands on llama 1's cloud: poof, `shaker` |
| 1 … n | lands on head 1, 2, … n. Head dips 24 units and springs back (its hum dips too), ears fold flat, mouth opens. Hum for 0.95 of a beat + `kit.note(note, {type:'marimba', vol:.4})` + `drum` vol .5 + small `squeak`. Mabel is n |
| n to 6.75 | **Mabel hogs** the note right up to her bow, and the other llamas turn to stare. Rounds 1-3 give the opera gag room to build: at n + 0.5 the Egg taps its boot on her head, `tap tap`. From n + 0.9 her vibrato grows to .045 and the shell buzzes along with it, from 2 units up to 8, until at n + 1.75 it goes **CRACK**. Round 4 has only a knock (n + 0.4), then the crack at n + 0.9 |
| the crack | `click` + `ding` pitch .7, white flash line on the shell, the new part pokes out (section 4). It carries the Stomp's **only spoken line**: in rounds 1-3 `kit.cheer(line)`, not awaited |
| 6.75 to 8 | Backing stops (rounds 1-3). Mabel bows (head down 150 units and 35° in 110 ms), the Egg is flung in a high arc and lands at 8: `whoosh`, then a short `thud`. Throw 3 has its own times (round 3) |

- Backing: bass `C3` on beats 1 and 5, `G2` on 3 and 7 (`type:'bass'`, vol .35), `shaker` vol .3 on every half beat. The Egg flies to where the next head is *now* (read every frame). All necks stay live: pull the head it is standing on and it rides up and down like a lift, one boot out for balance.
- **Bigger gaps, sillier hops.** Arc height = 45 + 22 x gap. Gap 0-1: tiptoe patter. Gap 2: star jump, boots wide. Gap 3-4: full somersault with `slide` (pitch 1.2 going up, .7 going down).
- **The hill.** A thick ribbon (22 units, sun light colour) grows behind the boots over the tops of the heads. In rounds 1-3, as the Egg lands from its throw, it fills down to the ground, slides back into the distance (900 ms) and stays on the horizon as a pale rosy hill in exactly that shape. In round 4 it is wiped at the start of each lap, and only the last tune becomes a hill, at the burst. So the finale's skyline is the four tunes of this play.

## 4. Beat by beat

**Opening (0-5 s).** `kit.progress(0..3, 4)` for the rounds, `(4, 4)` at the start of the finale. Bright rosy dawn. Three llamas asleep, heads slumped on their clouds, soft snore. The Egg taps its boot, on the beat. Instruction at 0.3 s. At 1.2 s the first llama yawns: its neck stretches up two notes and back ("mmmMMMmm") without waking, which shows the move without words. Input is live from 0 s.

**Round 1: Wake the choir** (3 llamas, no target, about 35 s).
- Any pull of 14+ units wakes a llama: eyes open, ears up, it stays where it is let go. Any height is right. A tap only gets a snort and one half-open eye. The Egg leans towards the next sleeper.
- When all are awake and no finger has been down for 300 ms (or 4 s after the last one woke), the Stomp plays the child's tune, and Tipi's line at the crack names its shape (section 9). Crack 1: a **tuft of fluff** springs out of the top. Throw 1: one clean arc, lands on its boots.

**Round 2: The Egg's tune** (3 llamas, 3 bubbles, about 35 s). New: a target to reach.
- On beat 7 of round 1's Stomp all heads spring to start heights *away* from their targets (one that is being pulled stays with its finger; a finger that only rests on a llama does not hold it): `start(t)` = 3, 4, 0 or 4, 0, 1 for t = 0…4. So some are pulled up and some down. Tunes, one at random: `142 304 413 031 204 420` (digits are notes, left to right).
- **The tune gets silence.** The Egg lands on beat 8 and takes a huge breath. On beat 8.9 it hums its tune from inside the shell (muffled), one note every 450 ms, and nothing else sounds: no backing, no jingle, no voice. Each note leaves the crack as a bubble no bigger than a marble, floats in 600 ms to its place in its llama's column and swells there to full size: low notes big and slow, high notes small and quick (radius 60, 56, 52, 48, 44 for notes 0-4). The spoken instruction follows the last note. Necks are live throughout.
- Pull a llama and its bubble hums too, quietly. **Touching is enough.** The bubble pops as soon as the pulled head touches it, from above or below: distance between centres under 48 x scale + bubble radius. Ears and topknot lie flat as the head comes near, so it is the forehead or the chin that touches. Then the head springs the rest of the way by itself (about 250 ms), and the child hears it slide into the note.
- **One note short is close enough:** let go there and the spring settles on the bubble's note instead. So no head ever rests against a bubble, and every miss is two or more notes away. From there strain and sneeze both stop at least 10 units short of the bubble.
- Pop = `bubble` + bell note + sparkle; the film sticks to its nose, it blinks at it, then licks it off. For the rest of that pull the head only gives a little (the rubber band above). Grabbed again, it can be pulled all the way for fun and springs back to its note.
- Third pop: the Egg spins (400 ms), then the Stomp plays its own tune back. Crack 2: **one long ear** flops out and twitches on every note from now on. Throw 2: two somersaults, lands upside down with boots in the air. It hums the next tune like that, boots kicking in time, and flips over after the last note.

**Round 3: The hiding note** (4 llamas, about 45 s). New: one note must be found by ear.
- On beat 7 the row slides apart and a new llama plops in from above. Start, hum and bubbles as in round 2. Tunes: hills `0241 1342 0342` or valleys `4103 3204 4201`.
- A small smug cloud zips in from the right, stops high above llama 2 or 3 (random), snaps that llama's bubble out of the air before it shows its height (`gulp` = `drop` pitch .6) and lets its fluff fall to the ground: a tall curtain hiding the whole column. (From the third visit on two clouds come, and llamas 2 and 3 both hide.) The tune is stuck inside it: lips pressed shut, faint hum leaking out. **Its face stays at the top, above the highest note,** looking down at the llama in front of it, so head and neck never cover it. Ears pushed past the top lift it like a hat.
- **While the neck moves** both hums sound together and the curtain's gets louder as the head comes closer. **When the neck rests or slows** (under 0.15 of a note in 300 ms, finger down or not) they take turns, which is easier to compare: the llama sings its note alone (350 ms), a tiny gap, then the curtain answers with its own "mm" (350 ms). A poke at that llama or at the curtain plays the pair again.
- The curtain's face says how close it is (`d` = notes apart), so eyes can help ears:
  - d > 2: still, lips shut, eyes looking away, moving hum at 25% volume. d 1-2: eyes down on the llama, lips tremble, shiver of 3 units, 50%. d 0.5-1: cheeks pink and puffed, shiver of 9 units, 80%.
  - d < 0.5 for 300 ms, or let go there: it cannot hold it in, mouth bursts open on the llama's very note, **"LAAA!"**, it flies apart into eight tufts of fluff and the bubble pops on the llama's nose.
- The other bubbles hang in plain sight. Any order. The Stomp starts 300 ms after the last pop. Crack 3: a hole at the front and **one big blinking eye**, which follows whatever is being pulled.
- **Throw 3 has its own times,** counted from beat 6.75. The Egg clings to her topknot and goes straight up off the top of the picture (300 ms). Then **nothing** for 450 ms: no sound, empty sky, every llama's eyes sliding along the top edge from right to left. Then something falls. It is the fifth llama! It plops in at the left end with a puzzled blink (at 1000 ms), and the bump shoves the row to its new places and every head down to note 2 (200 ms). The Egg lands on its cloud right behind it, at 1100 ms = beat 9.25, which is beat 0 of round 4's first lap. Out at the top, back from somewhere else: a hint of the ending.

**Round 4: Your song** (5 llamas, about 40 s). New: the child is the composer, the Stomp never stops, and **flat bits are boring**.
- All five heads stand on note 2: a dead-flat tune. The Egg is already on its way and loops: 8 beats a lap, thrown from Mabel straight onto llama 1's cloud (beat 8 = beat 0 of the next lap). Pull any neck and the next steps change under its boots.
- **What dull looks like.** One rule: a llama is dull while at least one neighbour is level with it (nearest notes, compared every frame, also during a pull). It yawns with half-shut lids and leans on its level neighbour to the right (head tilted 14°, neck bowed 40 units x scale); the last of a run leans left. A llama nods off after 250 ms of being level and perks up the moment it is not: eyes open, ears up, `pop`. The Egg only shuffles across a level step, ear hanging, and the ribbon there is thin (8 units).
- **What cracks the shell.** Five llamas have four steps between them, and four cracks are left. At beat n + 0.9 of every lap the game counts the steps that go up or down, as the heads stand now. If there are more than cracks so far, one new crack; never more than one a lap, and none is ever lost: (1) second ear, (2) second eye, (3) a fluffy tail out of the back, (4) the hold. So the first cracks come easily, and the last one needs a tune with no two neighbours level. The catch to think about: moving a llama away from one neighbour can make it level with the other.
- **A lap with no new crack.** On Mabel's head the Egg always knocks on its own shell first (`click click`, beat n + 0.4). If nothing cracks, the first yawning pair gives one loud double yawn (`hum` pitch .7), and the Egg stretches a boot towards them, all the way through the throw.
- **Every crack makes the song bigger and faster.** `BEAT` for the lap after 0, 1, 2, 3 cracks: 440, 400, 360, 330 ms. Crack 1 adds a hand drum on off-beats, 2 a bass walking `C3 E3 G3 A3`, 3 llamas clicking their ears (`click`). A child who sorts out all four steps in the first lap gets a build-up to a wild gallop (four laps, about 11 s) and can keep changing the tune.
- **The hold belongs to the child.** On crack 4 the tune is kept for the hill and the finale, the loop ends, and Mabel does not stop: the choir joins her note and she looks straight at the child, begging. Every bit she is pulled up shakes the shell harder and her vibrato wider, and what is won stays won: let go half way and she stands there, shaking as hard as before. Pulled to the top (or, if she already stood there, a quarter note past it) her eyes cross and the shell **bursts**. Her handle now covers the Egg on her head too, because the line says to lift it. **She shows the move herself:** 1 s and 3 s into the hold, if nobody holds her, she strains up on tiptoe by most of a note (from the top: a little past it), the shell shakes harder, and she sags back with a look at the child. This never bursts it. Only after 6 s, on a clock that stops while she is being pulled (and runs twice as fast while she is held on the top note), does it burst alone. However quick the child is, the shell shakes for at least 1.4 s, and one who already holds her at the top has to lift her a quarter note more.

**Finale: Round the world** (about 30 s). Choir necks, wisps and clouds answer every touch as before, right to the end, and so does **every part of the baby** (touch areas in section 7).
1. *Burst.* `thud` + `yay`, white flash (150 ms, 60% opacity), six shell pieces fly and fall. The baby llama shoots up and lands `boing` on its own small cloud in front, still in the yellow boots, 700 ms after the burst, and can be pulled from that moment. Meanwhile Mabel, topknot blown sideways, bows as if it were for her, and the choir moves up 60 units to make room (landscape).
2. *Pull.* The baby looks up at the tall singers, stands on tiptoe, says "mip!" (again every 3 s). Its neck is 20 units long. The child takes it by the head, the cloud or the tail and pulls up, same move as always. A poke gets a "mip!" and a hop.
3. *It won't stop.* After 130 units of neck, counted over several tugs, or any release beyond 40, the neck goes on by itself. Choir and drum play the child's last tune at 300 ms a note, and on each of the five notes the neck jumps one step higher with a `boing` of rising pitch: past the llamas, past the sun, out of the top. Each note is a chord, with the next two notes of the scale above it (`choir`, vol .25).
4. *Gone* (2.2 s). The neck keeps rushing upwards like a rope (its spots or stripes scroll up), all llamas staring at the top; in the last 600 ms their heads turn slowly to the right edge. **From step 3 until the head is back the neck is a toy:** every touch squeaks, sends a bulge shooting up and out of the top, and a faint faraway sound comes back from wherever the head is now (next in the souvenir's list, section 6). Untouched, two of those sounds come by themselves.
5. *Back.* The head pops in from the **right** edge, low down, on the end of its very long neck, wearing its souvenir (500 ms). It blinks and stares at a fluffy tail. The child pulls it there by the head **or by any bit of the neck**; let go, it stays where it is. **Poking the tail works too:** it wags with a `squeak`, and the head puts its tongue out, creeps 50 units closer and stays there, so a second poke reaches the lick. *If the child takes their time:* every 2 s the choir softly repeats one chord (the notes they stand on, `choir`, vol .15, 900 ms), and Mabel, who wants the last note for herself, breathes in a bit more. Her cheeks get 8% fatter each time, four times at most, then only tremble, and her eyes slide to the baby.
6. *Lick.* From wherever it was let go, the head first swings to the right of the tail, so that the tongue is seen to sweep over it. Tongue out, one enormous "SLLLURP". The body feels nothing yet. A bulge runs back along the neck and off the right edge; the llamas' eyes follow it round, right, up, over (900 ms of silence). It drops in from the top and runs down into the body. Then three gags, one at a time: the baby leaps 70 units, boots flying, **"MIP!"**, and has the last note (0 ms); Mabel's jaw drops and all her saved breath goes out, `whoosh` (600 ms); she bows so low that her head comes out through the bottom of her cloud, upside down, and blinks (1100-1600 ms). `kit.win()` when Tipi's line (from 200 ms) is over **and** 2 s have passed since the "MIP!", at the latest after 2.6 s, so the card covers no joke.

## 5. When a try doesn't fit

- **Let go two or more notes from a bubble:** the llama gazes at it and does the strain (section 3), and the bubble hums. So the child sees the way and hears the target. `kit.miss()` on the flop, so the kit's boing is the flop.
- **Let go away from the hiding note:** llama and curtain sing in turn as above, but this time the "mm" slips out as a small "la!". The curtain claps its lips shut (`kit.miss()` here, after both notes), its eyes slide from the llama up or down towards the tune, and a ripple runs through the fluff the same way.
- **All help points at one llama**, `needy`: the unsolved one that last missed, or whose bubble or curtain was last poked. The kit's hint hand, which comes after two misses and after any poke, shows its pull through `nextMove`. From the second miss in a round on, a dotted stretchy neck also pulses between its head and its bubble. For the curtain, the bubble glows pink through the fluff (50% opacity) at its height and the match widens from 0.5 to 0.9 of a note. In round 4, after two laps in a row with no new crack, the dotted neck pulses on the first yawning llama, along the very move `nextMove` returns.
- Nothing in round 1 can be missed, and a child who only wants to play may: the bubbles wait, and the Egg dances to every hum. One who can't hear pitch yet has eyes to go by: height in round 2, the curtain's face in round 3, the yawning pair in round 4.

## 6. Surprises, and what changes between plays

The one to retell: *an egg in boots walked on the llamas' heads, a baby llama came out, its neck went right round the world and it licked its own tail.*
- **Souvenir**, next in the list each visit (`kit.load('trip')`), with its faraway sounds for finale steps 3 and 4: (1) a fish-bowl hat with a cheerful fish swimming in it: `splash`, `bubble`; (2) spotty underpants, one ear through each leg: `whoosh`, distant `boing`; (3) a bird's nest with a chick fast asleep in it, who only wakes at the "MIP!": `snore`, `squeak`; (4) a small penguin sitting on its head, who waves: `sneeze`, `shaker`; (5) one long stripy sock over an ear: `slide`, `rustle`.
- **Baby**, next in the list each visit (`kit.load('coat')`): spotty (squeaky, C6 "mip"); stripy (hiccups); tiny at 75% size with a **huge deep tuba voice** (`brass`, C2 "MIP").
- Also different: order of the singers, tunes, which note hides, or two (`kit.load('visits')`), hill or valley, shell pattern, and of course the child's own two songs and the skyline they make.

## 7. Layout (stage units)

| | landscape 1200x800 | portrait 800x1200 |
|---|---|---|
| head centre for note 0,1,2,3,4 (y) | 590, 505, 420, 335, 250 | 850, 735, 620, 505, 390 |
| body centre y / neck root y | 692 / 652 | 965 / 922 |
| columns, 3 llamas (x), scale | 400, 680, 960, 1 | 150, 400, 650, 1 |
| columns, 4 llamas | 345, 585, 825, 1065, 1 | 110, 303, 497, 690, .9 |
| columns, 5 llamas | 295, 497, 699, 901, 1103, 1 | 92, 246, 400, 554, 708, .8 |
| handle: circle radius / rect width | 88 / 176 | 88 / 176; 82 / 164; 72 / 144 |
| curtain: top, face centre, bottom (y) | 45, 105, 650 | 185, 245, 910 |
| Egg home (centre), scale | 105, 640, 1 | 120, 1100, .9 |
| Egg while stomping, scale | .72 (feet 70 below centre) | .8 (feet 78 below centre) |
| baby: cloud centre / head centre at the start | 598, 700 / 598, 612 | 323, 1085 / 323, 997 |
| baby: tail centre / returned head stops at | 676, 690 / 880, 690 | 401, 1075 / 610, 1075 |
| sun, round 1 to 4 (rising) | 150, 430 to 150, 150 | 650, 420 to 650, 170 |

- Head about 104 x 96 (ears 44 more), body 200 x 145, Egg 116 x 181. Sleeping heads: 35 below note 0, tilted 12°. Baby: body 150 x 109, big head 100 x 92, pom-pom tail radius 30 (the tiny one is drawn at 75%, touch areas unchanged).
- **Touch areas of the baby:** invisible sprites in `front`, which the art follows as with the choir. One whose step is over gets `pointer-events: none` at once and is removed when the finger is up.
  - *Step 2, the whole baby:* circle radius 90 on the head + rect from 90 left to 150 right of centre, down to 60 below the cloud's centre, so neck, cloud and tail all pull. Poke: "mip!" and a hop.
  - *Step 3 to the end, neck and cloud:* strip 150 wide from the bottom of the cloud to the top of the view. Poke: `squeak`, a bulge runs up and out. *The tail,* lying on top of it: circle radius 75. Poke: wag, `squeak`, and in step 5 the head creeps closer.
  - *Step 5 to the end, the returned head:* circle radius 90 + a transparent stroke 150 wide along the neck's path to the right edge, redrawn with it. Pull from anywhere on it. Poke: tongue out, a souvenir sound. Drag options as for the choir. Its place is stored as an offset from the tail, and its centre never leaves x 60 to `stage.w` - 60, y 60 to `stage.h` - 60: `onMove` and `onLayout` both clamp it and set the handle **and** `ctl.home` from the clamped place. So it stays where it is let go, and it cannot be dragged out of the picture by the top edge of its neck. It licks as soon as it is within 120 of the tail, or is let go within 150; from then on the art ignores the handle.
- Bubbles hang at column x, centre = head centre for that note, tap radius 70 once they are in place. Curtain 150 wide, its face about 130 x 90: ears at note 4 reach y 158 / 307, just below it.
- Clamp the Egg's top to y = 30 while stomping and thrown (except throw 3). In portrait it stands on its own cloud step in front of the row, bottom left. The baby's neck leaves at `stage.view.y - 200` and returns from `stage.view.x + view.w + 200`, so it works on any screen shape.
- Layers. `background`: sky, sun, mountain tips, far cloud banks. `back`: tune hills, five wisps, sky-touch sprite. `main`: curtain, bubbles, necks, bodies, heads, ribbon, Egg. `front`, bottom to top: near cloud bank, choir handles, baby with its neck, returned head, the baby's touch areas in the order above. Every drag lifts its handle to the top of the layer, so when a choir handle is released in the finale, call `front()` on the baby's pieces again. Mabel's upside-down head in the last bow is a separate sprite on top of all this, so neither the baby's neck nor the cloud bank hides it.

## 8. Art

Early morning, clean and bright: llamas are the most saturated things on screen, everything behind them is pale.
- **Sky** (background): gradient from pale blue `mix(ocean.light, snow, .5)` at the top through pink `mix(berry.light, snow, .55)` at 60% to `sun.light` at the horizon; the pink pales a little each round as the sun climbs. Sun: disc radius 95 `sun.light` in a white 40% halo, no face. **Mountain tips:** three rounded peaks, `mix(grape.light, snow, .6)`, snowy caps, bases at y 650 / 910. **Cloud banks:** two rows of big scallops, `mix(berry.light, snow, .75)` behind, snow in front along the bottom 60 units.
- **Tune hills:** smooth curve through the notes at 45% height, base y 640 / 900, colours in turn `mix(X.light, snow, .55)` for berry, grape, lagoon, tangerine, each new one in front. Slopes run off both sides of the screen. **Wisps:** five wavy strokes, snow, width 10, opacity .5 (glow: .95), each a separate path for the shiver.
- **Llama body:** five overlapping circles (radius 42-56) in one flat tint `mix(coat.light, snow, .4)`, the same shape offset (6, 8) underneath in `mix(coat.base, snow, .35)`, a light patch top left. Two stubby feet that stretch 14 units for tiptoe. **Neck:** one stroked path from body to head in the coat's light colour, round caps, with a narrower shade stroke on its right side; 58 units wide when short, 26 at full stretch, bowing sideways up to 18 units when moved fast.
- **Llama head:** front view, tall rounded oval in `coat.light`, big pale muzzle, two banana ears (own groups, tips pivot), cheeks. Toggled face groups, never a full redraw, so blinking survives: eyes open, up, down, left, right, asleep, happy, and `cross` (two white eyeballs, radius 17, pupils inwards, made with two gap-0 `kit.art.eyes(…, {white:true, look})` calls); mouths shut "mm", open "la", wide "LAAA" (also the yawn, with half lids), tongue. Extras per llama as in section 2.
- **Egg:** shell `sand.light`, shade `sand.base`, pattern in `lagoon.light`; legs `tangerine.base`; boots `sun.base`, soles `sun.shade`, a white shine. Parts: shell, legL, legR, toe, tuft, earA, earB, eyeA, eyeB, tail, and crack lines (`ink.light`, chunky zigzags) shown step by step; holes are `ink.base` so the eyes glow out of the dark.
- **Baby llama:** snow coat, `tangerine.light` spots or `grape.light` stripes on body *and neck* (so the neck visibly runs), tiny: pale sand with a coral zigzag, like a little knitted blanket, and a white blaze. Pom-pom tail, same boots, two milk teeth. Head reused for the return, plus five souvenirs drawn as hats, long coral tongue.
- **Curtain:** tall stack of seven cloud puffs, snow with `lagoon.light` shade; the top puff is the face: big eyes that look down, up, aside; shut lips, wobbling lips, puffed cheeks, wide open. **Bubble:** circle, 25% `lagoon.light` fill, pale rim, two shine marks, wobbling outline.

## 9. Voice and sound

One line at a time, and speech keeps up with a quick child:
- **Event lines** name what is on screen right now (a crack, a find, the burst, the neck running, the head back, the "MIP!"). They interrupt whatever is being said.
- **Instructions** wait for the line being spoken. Only one can wait, a newer one takes its place, and it is dropped if its task is already done when its turn comes. (`kit.say` settles seconds late for an interrupted line, so number the lines and listen only to the newest promise.)
- **Chat** (a tune's shape in round 4, "Where did it go?") is skipped unless Tipi is silent. Test for all this: burst the shell 0.6 s into "Nearly!", pull and lick at once; every line must still match the picture.
- No line is spoken over a tune the child should copy, so crack lines in rounds 1 and 2 have 22 characters at most (1.8 s, over before beat 8.9). Round 3's is one word, so throw 3 gets its silence. No llama's name is ever used, because the child has never heard one.

- Start (instruction): "The egg needs a song! Pull the llamas!"
- Round 1, at the crack: the shape of the child's tune (compare neighbours, ignore equal ones): up "Up, up it goes!" · down "Down, down it goes!" · hill "Up and over, a hill!" · valley "Down and up, a slide!" · flat "Flat as a pancake!" · more turns than that (round 4 only), by the first step that isn't level: "Up, down, up! Bumpy!" or "Down, up, down! Bumpy!"
- Round 2 (instruction, after the hummed tune): "Pull the llamas to the bubbles!" · crack: "An ear! Whose is that?"
- Round 3 (instruction, after the hummed tune): "One note is hiding. Pull and listen!", or with two curtains "Two notes are hiding. Pull and listen!" · first of two found: "There's one! Listen again!" · last or only one: "There it is! You heard it!" · crack: "Hello!"
- Round 4 (instruction, on beat 0 of the first lap, over by beat 5.1): "Your turn! Make a silly song!" Then at most one line a lap, at beat n + 0.9. If more than one fits, the first of these is said and the rest are dropped, not saved: (1) crack 4: the instruction "Nearly! Lift the egg higher!" (2.2 s); (2) the second lap in a row without a crack, and every third lap after that: the instruction "Who's yawning? Pull one!" (right for two yawning llamas or for all five, and what the voice button now repeats); (3) the child has changed the tune: its shape line, as chat. Cracks 1-3 are sound and picture only, no `kit.cheer`
- Finale: 200 ms after the burst, as an event and an instruction in one, "A baby llama! Pull its neck!" · event, neck runs "It won't stop!" · chat, 500 ms into step 4 "Where did it go?" · event, head appears "Round the world, with a fish!" / "… with underpants!" / "… with a sleepy chick!" / "… with a penguin!" / "… with one sock!" · then, waiting, the instruction "Pull it to that fluffy tail!" (dropped once it has licked) · event, always 200 ms after the "MIP!": "It licked its own tail!"

Described synths: hum (section 3). Muffled Egg hum = same voice, sine, `bright` 1.2, vol .14. Yodel = one hum jumping f, 2f, 1.5f, 2f at 90 ms each. Slurp = noise through a bandpass gliding 400 to 1800 Hz over 380 ms, plus `slide` vol .5. Everything else uses the kit names given above. Duck the backing to 60% while Tipi speaks. The whole game is readable on a muted device.

## 10. nextMove

`at(i, note)` = `{x: column i, y: head y for note}`. Handles sit on their heads, so the drag starts there.

| state | returns |
|---|---|
| round 1, someone asleep | `{drag: [handle, at(i, [3, 1, 4][i])]}` for the leftmost sleeper |
| rounds 2 and 3, from the moment the first bubble leaves the Egg | `{drag: [handle, at(i, target)]}` for `needy` (section 5) if there is one, otherwise the leftmost unsolved llama whose bubble is out, the hiding one last (exact height) and only once the tune is out and the curtain is shut: a note can't be found before it is hidden. If the head arrives before its bubble, the pop happens when the bubble lands |
| round 4, no more up-or-down steps than cracks | the first llama level with a neighbour, dragged to the note farthest from both its neighbours (largest smaller distance; ties: the higher). From flat this gives `40402` in four pulls, one crack each |
| round 4, a crack is due | `null`: up to one lap (3.5 s) for a child who fixes one step at a time, about 11 s of build-up for one who fixes all four at once; all necks still play |
| the hold | `{drag: [Mabel's handle, at(4, 4)]}`; if she already stood on note 4, `{x, y: y - 130}` |
| Stomp in rounds 1-3 | `null`, 4.7 to 4.9 s from the last pull to the next move (first bubble on beat 8.9, or the row settled after throw 3); everything still answers. Set up the next round *during* the throw, never after it |
| baby in the air (0.7 s), returned head sliding in (0.5 s), after the lick (slurp and silence 1.3 s, gags at most 2.6 s, then `kit.win()`) | `null` |
| finale step 2 | `{drag: [babyHandle, {x, y: y - 300}]}` |
| finale steps 3 and 4 | `{tap: {x: neck x, y: 560 - 40 * (touches % 4)}}` |
| finale step 5, head stopped | `{drag: [returnedHead, tail]}` |

## 11. Menu icon

Full-bleed pink-to-gold morning sky with one white wisp. Mabel's berry-coloured head huge in the lower middle on her stretched neck and ruff, eyes crossed, mouth wide in a "LAAA", underbite tooth showing. The spotted Egg stands on her topknot in its yellow boots, one boot raised, one long ear sticking out of a crack. No notes, no text.

## 12. Session length

Opening and round 1: 35 s. Round 2: 35 s. Round 3: 45 s. Round 4: 40 s (at least four laps and the hold, and random wiggling only ends it once no two neighbours are level). Finale: 30 s. **About 3 minutes**, up to 4 for a child who stops to play; the robot needs about 75 s.

**Order of building, and what to cut last:** (1) neck + hum + spring until it is fun with nothing else on screen, (2) the Stomp with hill and throw, (3) rounds 1 and 4, (4) the finale, (5) bubbles and curtain, (6) top tricks, souvenirs, coats. If time runs short, cut to three souvenirs and one throw, never the feel of the neck.
