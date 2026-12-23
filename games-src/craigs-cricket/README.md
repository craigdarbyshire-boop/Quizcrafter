# Craig's Cricket

One page, built by `build.py` from the pieces here into `public/craigs-cricket/index.html`.

- `core.js`: ball flight, shots, fielding, computer players (no drawing). `bal.js` simulates matches to check the balance.
- `field_src.js`: the 3D ground and players.
- `game_src.js`: matches, controls, online play, leaderboard, player list (`CLUB`).

## Altofts players
`CLUB` holds senior players confirmed as adults only. Never add anyone under 18 to this public site.

## Inside the Altofts CC app (not connected yet)
Open the page in an iframe with `?club=1`. Messages all carry `app: 'craigs-cricket'`.

- Game to app: `{type:'ready'}`, and after each Club Challenge `{type:'score', runs, wickets, sixes, player, balls:[...]}`.
- App to game: `{type:'member', name, rows}` once ready, and `{type:'leaderboard', rows}` after saving a score. A row is `{n, pl, r, w, s, me}` (name, player number or -1, runs, wickets, sixes, is it this member).

The app should save scores with the signed-in member's own login, and check on the server that `balls` adds up to `runs` and has at most 18 legal balls and 4 wickets.
Before connecting: decide with the club how under-18 members' names show on the leaderboard, and limit the messages to the app's own address.
