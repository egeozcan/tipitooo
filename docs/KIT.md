# Tipitooo game kit

No build step and no dependencies: plain ES modules, SVG and WebAudio. A game is one folder:

```
games/<id>/
  game.json    menu entry
  icon.svg     menu picture, viewBox="0 0 240 240"
  index.js     export default async function start(kit) { ... }
  art.js       (optional) functions returning SVG markup; add more modules if useful
  PLAN.md      the approved design
```

`game.json`: `{ "id": "bear-lunch", "title": "Bear Lunch", "land": "forest", "lane": "count", "say": "Bear Lunch!", "skill": "Counting to five" }`
- `title` is one to three words. `say` is what the menu speaks when tapped. `skill` is for the grown-ups' page.

`icon.svg`: a full-bleed square picture (the menu rounds the corners) with a filled background, the hero character or object huge
and centred, no text. Prefix every `id` in it with the game id.

A game touches **only its own folder**. `src/` is shared and read-only for games.

## Shape of a game

`start(kit)` reads like a story. When the child leaves, the kit cancels everything: pending `await`s simply never resume,
so there is no cleanup to write.

```js
export default async function start(kit) {
  const { stage, art, color } = kit;
  stage.background(`<rect x="-1500" y="-1500" width="4200" height="4200" fill="${color.leaf.light}"/>`);
  const bear = stage.add(bearSvg(), { x: 600, y: 400 });

  let berry = null;
  kit.onLayout(() => bear.set(kit.pos({ x: 850, y: 420 }, { x: 400, y: 380 })));    // now, and whenever the screen turns
  kit.nextMove(() => berry && { drag: [berry, bear] });                             // what should the child do right now?

  kit.say('The bear is hungry. Feed him!');
  for (let round = 0; round < 4; round++) {
    kit.progress(round, 4);
    await playRound(round);
    await kit.cheer();
  }
  kit.progress(4, 4);
  await finale();
  kit.win();
}
```

## Stage

The stage is an SVG that fills the screen. You work in **stage units**, never pixels. The **safe box** is always fully visible and
never covered by the home/voice buttons or progress dots:

- landscape: `x 0…1200, y 0…800`
- portrait: `x 0…800, y 0…1200`

Everything that matters stays inside the safe box. The screen shows more around it, so scenery must bleed: cover at least
`x -1500…2700, y -1500…2700` with background. On a phone 100 units is about 49 px.

| | |
|---|---|
| `stage.portrait` | boolean |
| `stage.w`, `stage.h` | safe box size: 1200×800 or 800×1200 |
| `stage.view` | `{x,y,w,h}` everything visible, in stage units |
| `stage.background(markup)` | replaces the background layer (static scenery). Returns its `<g>` |
| `stage.add(markup, {x,y,scale,rot,opacity,layer,parent})` | creates a **Sprite**. `layer`: `'back' \| 'main' \| 'front'` (default main). Draw artwork centred on 0,0 |
| `stage.defs(markup)` | adds gradients, clipPaths, patterns. Prefix ids with the game id |
| `stage.paper({w,h,x,y,scale})` | a real `<canvas>` between background and sprites, for painting: `{ctx, el, place({x,y,scale}), local(pt), remove()}`; x,y is its centre, the bitmap survives screen turns, and `local(pt)` converts a stage point to canvas pixels |
| `stage.toClient(x,y)` | stage units to screen px |

`kit.pos(landscape, portrait)` returns whichever fits the current orientation.
`kit.onLayout(fn)` runs `fn` now and after every change of orientation or size. It must **reposition without resetting progress**
(keep the state in variables, let the layout read it). Don't move a sprite that is being dragged (`sprite.dragging`).

### Sprite

Fields: `x, y, scale, rot (degrees), opacity, el (its <g>), dragging, removed`. The sprite uses these names itself, so don't store your
own data under them: `fx idle idles owner goal reaction handlers stage clock loop rides cleanups artEl hitEl`.

| | |
|---|---|
| `set({x,y,scale,rot,opacity})` | jump there |
| `to({x,y,scale,rot,opacity}, ms=400, ease='out')` | tween, returns a promise. Eases: `linear in out inOut back bounce elastic` |
| `hop(x, y, ms=500, height=120)` | jump there in an arc, with squash. Promise |
| `pop()` `wiggle()` `squash()` `nod()` `shake()` | short reactions layered on top of any movement; safe to spam. Promises |
| `breathe(amount=.03, ms=2400)` `float(dy=10, ms=2600)` `sway(deg=4, ms=2800)` | endless idle motion; `sprite.still()` stops it |
| `center()` | its position in stage units, also when it was added with a `parent` (then `x`,`y` are the parent's units). Don't make children draggable |
| `find(sel)` `findAll(sel)` | elements inside the art, e.g. to change `fill` or toggle a part |
| `art(markup)` | swap the artwork, keeping position and handlers |
| `front()` `back()` | z-order in its layer |
| `remove()` | gone, handlers included. `await s.to({scale:0},200); s.remove()` |

## Input

All handlers ignore input while frozen: `kit.freeze()` / `kit.thaw()` (use during cutscenes; keep those under 2 s or let taps do something fun).

- `kit.tap(sprite, fn, {hit})`: fires on touch down. `hit` = radius of an invisible enlarged touch area (use at least 65). While an async `fn` is running,
  more taps on that sprite only make it wiggle. Returns `{enabled, off()}`.
- `kit.hold(sprite, {start, tick(dt, heldMs), end(heldMs)}, {hit})`: press and hold.
- `kit.drag(sprite, opts)` returns `{enabled, home, off()}`
  - `targets: () => [{x, y, r, ...anything}]`: drop zones; the nearest one whose radius contains the finger **or** the sprite's centre wins
  - `onDrop(target)`: return `true` to accept (the game then places the sprite and the drag switches itself off, unless `keep: true`).
    Any other value makes the sprite glide back home. Not called when dropped outside all targets: it glides home with a soft sound.
  - `onGrab()`, `onMove({x,y}, nearTarget)`, `onMiss()` (optional). `onEnd()`: whenever the finger lets go, before `onDrop`/`onMiss`,
    also after a tap without a drag or an interrupted drag
  - A quick flick can start and end between two frames, so react in these callbacks rather than watching `sprite.dragging` in `kit.frame`
  - `quiet: true`: no drop or boing sound from the kit, for games with their own
  - `home: {x,y}`: defaults to where it was when grabbed. Update `ctl.home` in `onLayout`
  - `hit`: enlarged grab radius, `lift`: scale while held (1.12)
  - Only one thing can be dragged at a time, so resting palms are harmless. A tap without a drag shows the hint hand.
- `kit.trace({points | d, tolerance=70, onStart, onProgress(t, pt), onDone})`: follow a line with a finger. Gives
  `{t, length, pointAt(t), move(), enabled, off()}`. Lifting keeps progress; the child resumes near where they stopped. It draws nothing:
  you draw the trail from `t`. `d` is SVG path data in stage units. `move()` is ready to return from `nextMove`.
- `kit.pointer({down(pt), move(pt), up(pt)})`: raw single-finger input anywhere on the stage, in stage units (painting, steering). `{enabled, off()}`.
  A finger that rests still for 0.7 s gives way to a new one, so a palm can't block painting: expect an `up` followed by a `down`.
  The same goes for a drag that hasn't moved yet.
  It only hears touches that don't land on a sprite with an enabled tap, hold or drag.
- What you see still blocks what lies behind it, also when it takes no touches itself: put `pointer-events="none"` on decoration that
  covers something to touch. Only the invisible circle of a sprite whose handlers are all off is looked through.
- A drag goes on, and `onDrop` is still called, when its sprite is removed or its drag switched off while it is held. Switch the drag off
  before a sprite starts to leave, so that nobody grabs it on its way out.
- `kit.near(a, b, r)`: distance test between two things with x and y.

## `kit.nextMove(fn)`: required

`fn` returns the best thing the child could do **right now**, or `null` when there is nothing to do (cutscene, animation).
It is called often and must have no side effects. It powers two things:

1. **The hint hand.** After about 7 s without a touch, or after `kit.miss()` is called twice, a ghost hand demonstrates the move.
   Time with nothing to do (`null`) or with a finger on the glass doesn't count as idle, and a new move always gets at least 3.5 s first.
   The hand follows a moving target and leaves when the move is over. `kit.showHint()` shows it right away; `kit.hinting` tells whether it is there.
2. **The test robot**, which plays the whole game by performing these moves with real touches. If the robot can't win, the game isn't finished.

Return one of: `{ tap: thing }`, `{ drag: [thing, thing, …] }`, `{ path: [pt, pt, …] }`, `{ hold: thing, ms }`,
where a thing is a sprite or `{x,y}`. Anything that moves or falls must be slow and forgiving enough for the robot's (and a child's) delay.

## Telling and rewarding

| | |
|---|---|
| `kit.say(text, {queue})` | speaks as Tipi; interrupts the previous line unless `queue`. Returns a promise for when it ends (it also resolves when there is no voice or it is muted). Don't make the child wait for it. `kit.talking` tells whether a line is still being spoken (estimated). Keep all lines in one `const LINES` object at the top of the file |
| `kit.instruction(text, {queue, silent})` | says it (unless `silent`) **and** makes it what the voice button repeats. Call it whenever the task changes |
| `kit.sfx(name, {pitch=1, vol=1})` | `pop tap grab drop boing whoosh ding sparkle splash chomp giggle snore sneeze squeak thud slide click bubble yay toot munch pluck shaker drum hum rustle` |
| `kit.note(pitch, {ms=300, type='bell', vol=.5, delay=0})` | `'C4'`, `'F#5'` or Hz. Types: `bell marimba flute bass pluck organ choir brass` |
| `kit.steady({type, pitch, vol})` | a sound that goes on until stopped, for things that follow a finger or grow while held: `const s = kit.steady({ type: 'sine', pitch: 400, vol: .2 }); s.set({ pitch, vol }); s.stop()`. Types: `sine triangle square sawtooth wind`. Always stop it in `up`/`end`; leaving the game also silences it |
| `kit.synth(({ctx, out, t, noise}) => {…})` | escape hatch: build your own WebAudio sound into `out` starting at time `t`; `noise()` gives a white-noise source node |
| `kit.progress(done, total)` | the dots at the top |
| `kit.cheer(text?)` | end of a round: sparkles, jingle, short varied praise. About 1.2 s. Promise. The praise cuts off a line that is still being spoken, and the promise doesn't wait for the voice: say the next line with `queue: true`, or it cuts the praise |
| `kit.miss(sprite?)` | a wrong try: soft sound, shakes the sprite gently, counts towards the hint. You add the funny reaction |
| `kit.win()` | the end: Tipi toots, confetti, sticker, play-again and home buttons. Call it once, after your finale. Your last line is heard to the end |
| `kit.sparkle(x, y, {color, n})` `kit.confetti()` `kit.ring(x,y,{color})` `kit.puff(x,y,{color,n})` | effects |

## Time and chance

Use the kit's clock, never `setTimeout`, `setInterval`, `requestAnimationFrame` or `Date`: it pauses with the tab, stops when the child leaves,
and can be sped up by the tests.

`await kit.wait(ms)` · `kit.after(ms, fn)` · `kit.every(ms, fn)` · `kit.frame((dt, t) => …)`: the last three return a cancel function. `dt` and `t` are in ms; `kit.now()` is the current `t`.
`kit.tween(ms, k => …, ease)` runs `k` from 0 to 1, returns a promise.

`kit.rand(a, b)` · `kit.int(a, b)` (inclusive) · `kit.pick(arr)` · `kit.shuffle(arr)` (copy) · `kit.chance(p)`: seeded in tests, so never use `Math.random`.

`kit.save(key, value)` / `kit.load(key, fallback)`: small per-game memory between visits (e.g. which character came last time).

## Art helpers

- `kit.color.<name>.base | .shade | .light`, `kit.mix('#a', '#b', .5)`
- `kit.art.eyes(x, y, gap, r, {look:[dx,dy], lid:0…1, happy, asleep})`: a pair of house-style eyes that blink by themselves
- `kit.art.cheeks(x, y, gap, r)` · `kit.art.smile(x, y, w, {open, sad})` · `kit.art.shadow(rx, ry, y)`
- `kit.art.tipi({pose})`: Tipi the toucan, about 200 units tall, centred. Poses: `idle toot fly point`
- `kit.art.cloud(w)` · `kit.art.star(r)` · `kit.art.tree({w,h,color})` · `kit.art.heart(r)`: markup.
  `kit.art.blob(r, bumps, seed)` · `kit.art.leafy(r, lobes)` · `kit.art.starPath(r)`: outlines as path data, for `<path d="…">`

## Checking a game

```
node tools/check.mjs <id>                       # static rules: files, json, forbidden calls, emoji, id prefixes
node tools/play.mjs <id>                        # robot plays to the end on a tablet, reports, saves screenshots
node tools/play.mjs <id> --view phone           # also: phone-land, portrait, desktop
node tools/play.mjs <id> --virtual              # much faster: steps the game's clock instead of waiting for real time
node tools/play.mjs <id> --full                 # check + every view + mashing, then clumsy play (wrong drops, taps, flicks) + an eager child + turning the screen + playing again + leaving mid-game
node tools/play.mjs <id> --eager 10              # ten plays by a child who is ahead of the game: repeats the last right move at once, grabs what is still moving. Finds lock-ups
     options: --shots <dir>  --seed <n>  --speed <n> (default 3)  --every <ms> extra screenshots at an interval
```

Test pages (`?dev`) skip blinking and paint about 20 times a second at any speed, so that many can run side by side; children get the full
frame rate. Runs queue for a machine-wide test slot, so start one run at a time and let it finish.

`--full` plays the tablet view with real touches on the real clock and everything else on a **manual clock**, which runs a whole game in a
few seconds even on a busy machine. Use the manual clock for your own scripts too, it is faster, exact and repeatable:

```js
await page.goto(`http://127.0.0.1:${port}/?dev&clock=manual&seed=1#/play/<id>`);
await page.waitForFunction(() => window.__tipi);
await page.evaluate(() => window.__tipi.advance(2500));        // 2.5 s of game time pass now, then it stands still
await page.screenshot({ path });                               // so this shows exactly t = 2.5 s
const move = await page.evaluate(() => window.__tipi.move());  // { kind, points (screen px), raw (stage units), ms }
```

The manual clock ticks 30 times a second; `&frame=8.33` makes it a 120 Hz screen. A game has to feel the same on both, so scale every
movement by `dt` and carry the remainder if you step physics in fixed portions. (`--full` plays the views at 20 to 120 Hz and prints the
game time of each: they should be close.)

`tools/robot.js` shows how to touch from inside such a page (`hands`), and exports `play` and `mash`.

`play.mjs` prints what was said, every progress step, console errors and the paths of screenshots. **Look at the screenshots**: the robot
can't tell whether a bear looks like a bear.
