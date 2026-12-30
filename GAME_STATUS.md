# Status
**3DPoP1, second build. Level 1 only, made from scratch after the reference video.**

Story: Vizier took the throne, Royal Heir in the tower, 60 minutes.

## Done
- Look: pale cut stone in pure black. Front faces light, sides slate, floors mid blue with a pale lip, free-standing piers, small torches, faint brick marks. No lights, no gloss, flat inks. About 300 lines, sharp pixels, texel edges softened over one pixel so nothing crawls
- Set: tile 2 m, storey 3.375 m, depth 2.75 m, open to the south. Map tile for tile
- Third person: stands off on the open side at an angle, mouse turns it, swings round stone, never closes in. First person (V): own arms drawn after the world, so nothing cuts them
- Movement by the tile. Run 5 m/s, standing leap 2 tiles, from the brink 3, running leap 3, a missed leap flies on. Climb, hang, climb down, careful walk. One storey safe, two cost a life, three kill
- Loose tiles (0.55 s, drop, rubble, press plates below), spikes (walk or leap), five timed gates, a plate that slams one, grabbing a ledge presses its plate, exit leaf and stairs
- Motion: drawn frames as joint angles, played as smooth curves. Run and walk are worked out from speed. Feet stay planted and step, hands hold the lip, momentum carries between moves, breathing at rest. Runs at the screen's own rate
- Two guards, 3 lives each. Blade draws and sheathes itself. Unarmed, one cut kills
- Checkpoints, 60-minute clock, status line only (no help boxes), title, pause, retry
- Full route played through with keys (before the new timings, replay it)
- Synth music and SFX, pixel type made in code

## Files
- `js/level.js` map, torches, gates, plates, guards, checkpoints
- `js/art.js` painted textures, flat inks, flame, batches, pixel frame
- `js/world.js` builds the set, solid tests, traps, gates, exit
- `js/move.js` hero movement and fencing
- `js/anim.js` frames, moves, run and walk, falling, which move plays when
- `js/people.js` hero, guard, feet and hand placement, first-person arms
- `js/main.js` loop, guards, cameras, HUD, input
- `js/font.js` pixel type, `js/audio.js` music, SFX

## Next
- Polish level 1 with feedback, real-phone check
- Levels 2 to 12 and cutscenes in this style (first build is in history, `d03d2dd`)
