# Barmy Battles

Built into one page, `public/barmy-battles/index.html`, by `build.py`.

- `core.js`: rules, physics, islands, computer players. Only basic arithmetic, so every phone gets the same result from the same orders. Online play only shares the orders.
- `look.js`: fighters, weapons, scenery. `fight.js`: 3D world, playback, cameras.
- `game_src.js`: menus, aiming, online play. `sound.txt`, `net.txt`, `page.html`: sounds, relays, layout.
- `bal.js`: plays lots of computer battles to check balance (`node bal.js`).
