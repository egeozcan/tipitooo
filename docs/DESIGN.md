# Tipitooo design guide

Tipitooo is a web app of 20 minigames for children aged 4 and up. They play it on a
parent's tablet or phone, often alone, and they cannot read.
Every game, plan and review is held to this document.

## Who is playing

A four-year-old:

- **Cannot read.** No written instruction, label or score may carry meaning. Say it, show it, or both.
  Single digits and single letters are fine as pictures, always backed by voice and by countable things.
- **Has imprecise hands.** Fingers land 1–2 cm off, drags get dropped halfway, palms rest on the glass,
  and things get tapped ten times in a row.
- **Holds one instruction in mind at a time.** One verb per game ("feed", "trace", "find").
  A second rule may arrive only once the first is mastered, and is shown by doing.
- **Counts reliably to about 5**, to 10 with help. Knows basic colours, circle/square/triangle, big/small, first/last.
- **Stays about 2–4 minutes**, longer if something surprising keeps happening.
- **Loves** animals with moods, silly surprises, noises they caused, repetition with a twist, being the helper,
  things that hide, things that go wrong in a funny way, and making a grown-up laugh.
- **Hates** waiting, being told they are wrong, losing progress, and not knowing what to do.

## Rules every game follows

1. **Playable within 5 seconds.** One short spoken line (under 9 words), then the child acts.
   No menus, difficulty pickers, or cutscenes they can't interrupt.
2. **No failing.** No lives, timers, game over, red crosses, buzzers or lost points. A wrong try gets a soft,
   funny, *informative* reaction (the bear politely shakes his head at the fish), and things return
   to where they were. After two misses the game helps more.
3. **Every touch answers within 100 ms** with sight and sound, even touches on scenery.
4. **Big and forgiving.** Interactive things are at least 130 stage units across (about 60 px on a phone).
   Drops snap generously. Lifting a finger never loses progress.
5. **One session is 3–5 rounds, 2–4 minutes**, growing gently: round 1 cannot go wrong, the last one makes
   them think. Rounds vary in *content or twist*, not only in quantity.
6. **It ends in a payoff** that the child's own actions built up to: the rocket they built flies, the band they woke plays.
7. **Replayable.** Contents are shuffled, characters and surprises vary, so the third play still differs from the first.
8. **Works without voice.** Many devices have no speech. The goal must be clear from the picture, from how things
   move, and from the hint hand alone.
9. **Colour never carries meaning by itself.** Pair it with shape, pattern, face or size.
10. **Kind and universal.** No violence, scares, shame, brands, religion, junk rewards or gendered roles.
    Eating is animals and silly monsters enjoying food; nobody eats a character with a face.

## What separates a 9 from a 7

- A 7 is a worksheet with a cartoon on it: "drag the red apple to the red basket. Good job!"
- A 9 has a **toy at its core**: the basic action is a pleasure even with no goal. It squishes, sings, wobbles, splashes.
- A 9 has a **reason**: someone needs this done, and shows it. The learning is the way to help, not a quiz.
- A 9 has a **surprise a child would retell at dinner** ("and then the whale SNEEZED the fish out!").
- A 9 has **a character with a specific personality**, not a generic smiling animal.
- A 9 **teaches by playing**: a child who can't do the skill yet can do it by the end, because the game shows them how.
- A 9 is **one idea, fully polished**, not five thin ones.

## Look

Cut-paper storybook, all drawn as SVG by hand in code. **No emoji, no external images, no photos.**

- Few, confident, chunky shapes with rounded corners. Large enough to read at arm's length on a phone.
- **No black outlines.** Form comes from a base colour, one darker shade shape clipped to it on the lower right,
  and one lighter shape on the upper left. The light always comes from the top left.
- Things standing on ground cast one flat, soft-edged shadow ellipse (`ink` at 12–18% opacity).
- Backgrounds have 3–4 depth layers; far layers are paler and closer to the sky colour. Keep the background quieter
  (lower contrast, lower saturation) than anything interactive, so a child sees at once what can be touched.
- Two-stop gradients between neighbouring hues for sky, water and glass only.
- Characters: big heads, small bodies, wide-set dot eyes from `kit.art.eyes`, small mouths, pink cheeks.
  Give each a silhouette you could recognise in solid black, and one odd personal detail (a crooked tooth, a tiny hat).
- Everything alive is never quite still: breathing, blinking, swaying.
- Moves have weight: squash before a jump, overshoot on arrival, a wobble after landing.
- Draw objects so a four-year-old names them at once. If a shape needs explaining, redraw it.

Palette (`kit.color.*`; use these, plus lighter/darker mixes of them):

| name | base | shade | light |
|---|---|---|---|
| sun | #FFC83D | #F0A41C | #FFE08A |
| tangerine | #FF8A3C | #E86A1E | #FFB57D |
| coral | #FF5F5D | #DE3F47 | #FF9A93 |
| berry | #E5478A | #BE2C6E | #F68CB8 |
| grape | #8455DB | #6438B8 | #B596F0 |
| ocean | #2F7FE6 | #1C5EBE | #7FB4F7 |
| lagoon | #1FB9C4 | #10929E | #7FE0E4 |
| leaf | #3DB463 | #258E49 | #86D99B |
| lime | #A6D63C | #82B322 | #CFEC87 |
| cocoa | #8D5A3B | #6B4029 | #BC8A66 |
| sand | #F5D69E | #E0B56E | #FCEBC9 |
| stone | #9AA3BD | #747E9C | #C6CCDD |
| snow | #FFFFFF | #DDE6F5 | #FFFFFF |
| ink | #2B2350 | #1B1538 | #5A5088 |

## Voice

Tipi the toucan is the host: warm, a bit cheeky, never babyish. Short sentences, concrete words, present tense.
Praise what the child *did* ("You found all three!"), not what they are ("Good girl!", "So smart!").
Vary the lines. Never say "wrong", "no", "try harder" or "oops, you failed". Say "Hmm, that one's for the bear".

## The five lands

The menu is one tall picture, from the sky down to the sea floor. Each game lives in a land and looks like it belongs there.

- **Sky**: clouds, balloons, birds, weather, and up into the stars
- **Forest**: big trees, burrows, mushrooms, streams, dusk and fireflies
- **Farm**: barns, vegetable beds, animals, tractors, orchards
- **Town**: shops, kitchens, workshops, trains, houses, neighbours
- **Sea**: beaches, boats, rock pools, coral, the deep
