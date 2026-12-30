# Tipitooo

Twenty-four minigames for children aged four and up, hosted by Tipi the toucan. No reading, no losing, no ads.

Play: https://egeozcan.github.io/tipitooo/

```
npm start            # http://localhost:8080
npm test             # static rules, menu and navigation, then a robot plays every game on every screen size
```

It is a static site with no build step and no runtime dependencies: put the folder on any web server.
Every push to `main` puts it on GitHub Pages (`.github/workflows/pages.yml`). The tests need [Playwright](https://playwright.dev) (`npm install && npx playwright install chromium`).

- `docs/DESIGN.md`: who the games are for, the rules they follow, the look
- `docs/KIT.md`: the engine the games are written with
- `games/<id>/`: one folder per game, each with the approved `PLAN.md`
- `src/`: menu, game shell and kit

It is written for browsers from 2021 on (Chrome 90, Safari 15). The tests run in Chromium only.

To add a game, copy `games/_template`, follow `docs/KIT.md`, then run `npm run registry` to put it in the menu.
