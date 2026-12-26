# Altofts Cricket Club Challenge

Solo game: 18 balls, 4 wickets, a new bowler each over. One page, built by `build.py` into `public/altofts-challenge/index.html`.
(The earlier version with online matches and bowling is in the git history as `craigs-cricket`.)

- `core.js`: ball flight, shots, fielding, computer bowling (no drawing). `bal.js` simulates matches to check the balance.
- `world.js` and `ground.js`: the pitch, crowd, sky and the real Altofts ground (built from Craig's photo, 23 Dec 2026).
- `people.js`: jointed players. `play.js`: bowling, fielding, replays and cameras.
- `stroke.js`: the batting. For every ball it works out where he stands and how he holds the bat so its middle is exactly on the ball at contact, then a swing through that point. It runs on the ball's own clock, so slow motion can't pull bat and ball apart. `probe()` in `play.js` measures the gap for tests.
- `sound.txt`: all sounds are made in code.
- `game_src.js`: the challenge, leaderboard and player list (`CLUB`).

## Altofts players
`CLUB` holds senior players confirmed as adults only. Never add anyone under 18 to this public site.
Fielders all share one look, so nobody real is given a made-up appearance.

## Weekly leaderboard
Scores start again each Monday (phone's local time). Last week's best shows as the champion.

## Inside the Altofts CC app (not connected yet)
Open the page in an iframe with `?club=1`. Messages all carry `app: 'altofts-challenge'`.

- Game to app: `{type:'ready'}`, and after each go `{type:'score', runs, wickets, sixes, player, balls:[...]}`.
- App to game: `{type:'member', name, rows, champion}` once ready, and `{type:'leaderboard', rows}` after saving a score. A row is `{n, pl, r, w, s, me}` (name, player number or -1, runs, wickets, sixes, is it this member). The app sends this week's rows only.

The app should save scores with the signed-in member's own login, and check on the server that `balls` adds up to `runs` (`wd` is 1, `W` is a wicket, `1W` is a run out after one completed run) and has at most 18 legal balls and 4 wickets.
Before connecting: decide with the club how under-18 members' names show, and limit the messages to the app's own address.
