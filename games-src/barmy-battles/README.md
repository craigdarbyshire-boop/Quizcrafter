# Barmy Battles

Built into one page, `public/barmy-battles/index.html`, by `build.py`.

- `core.js`: rules, physics, maps, buildings, computer players. Only basic arithmetic, so every phone gets the same result from the same orders. Online play only shares the orders (and, for show, live movement).
- `look.js`: fighters, weapons, buildings, scenery. `fight.js`: 3D world, playback, cameras, effects. `tex.js`: the noise picture used for texture.
- `lines.js`: what the fighters shout, and the campaign missions.
- `game_src.js`: controls, menus, turns, online play. `sound.txt`, `net.txt`, `page.html`: sounds, relays, layout.
- `bal.js`: plays lots of computer battles to check balance (`node bal.js 6`).
