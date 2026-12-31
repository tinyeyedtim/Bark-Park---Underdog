# Bark Park: Underdog

**Play now: https://tinyeyedtim.github.io/Bark-Park---Underdog/**

An open city for skateboarding dogs. Runs in a modern browser on a computer or phone. Being built: the first map is done, the career story comes later.

## Play
1. Double-click `PLAY.bat` (needs Python). The game opens in your browser.
2. On a phone on the same Wi-Fi, type the "On your phone" address from the black window. Turn the phone sideways.
3. If Windows asks, allow access on **Private networks**. Close the black window to stop.

## Modes
- **Free skate**: no clock. It keeps your highest combo on each map.
- **Timed run**: 3 minutes on Downtown Barkston, with high scores.
- **2 Players**: split screen with two controllers, free skate or a 2-minute battle.

## Files
- `js/downtown.js`: the Downtown Barkston map. Every map gets its own file and signs up with `addPark`; add its name to `PARKS` in `js/park.js`, its floor to `PAINT` and its graffiti to `DECOR` in `js/art.js`, its songs to `js/songs.js`, and the file to `js/builder.js` and `sw.js`.
- `js/park.js`: the ramp pieces, and finding the ground. `decks` are floors overhead; one with `from` is a wall that hangs in the air.
- `js/skater.js`: how skating works. `js/tricks.js`: every trick. `js/config.js`: the numbers to tune.
- `js/dog.js`, `js/gear.js`, `js/decks.js`: dogs, clothes, boards.
- `js/comic.js` plays comic scenes from `js/story.js`, which is empty for now.
- `tools/shoot_parks.py`: takes the map pictures. `tools/tests`: the checks.

Music, sounds and fonts: see `CREDITS.md`.
