# Status
**3DPoP1, second build. Level 1 only, made from scratch after the reference video.**

Story: Vizier took the throne, Royal Heir in the tower, 60 minutes.

## Done
- Look: closed stone passages, texels 16 to the metre at full screen resolution, soft one-pixel edges. Torch light falls in five dithered steps. People are built of small cubes in the drawings' colours. No coplanar faces, no gaps
- Set: tile 2 m, storey 3.375 m, depth 2.75 m, walls on both long sides, stairwell behind the exit. Map tile for tile
- Camera: always behind him, inside the passage, pulls in before stone and gates. Mouse glances aside and settles back
- Movement by the tile, sidestep across. Run 5.2 m/s, standing leap 2 tiles, from the brink 3, running leap 3. Jump held climbs, let go early and he sinks back. Shift hangs for 4 s. Ctrl or C crouches, or goes over a drop behind him. One storey safe, two cost a life, three kill
- Loose tiles (0.55 s, drop, rubble, press plates below), spikes (walk or leap), five timed gates, a plate that slams one, grabbing a ledge presses its plate, exit leaf and stairs
- Motion: captures of real people for standing, walking, running, creeping, leaping, jumping, dropping, landing and stopping; the drawings for ledges, blade, flask and death. Moves blend by momentum, feet stay planted, hands hold the lip. Same result at any refresh rate
- Two guards, 3 lives each. Blade draws and sheathes itself. Unarmed, one cut kills
- Checkpoints, 60-minute clock, status line only (no help boxes), title, pause, retry
- Moves, ledge rules, fights and gate g3 tested by script. Full route not yet replayed with the new rules
- Synth music and SFX, pixel type made in code

## Files
- `js/level.js` map, torches, gates, plates, guards, checkpoints
- `js/art.js` painted textures, torch light, inks, flame, batches
- `js/world.js` builds the set, solid tests, traps, gates, exit
- `js/move.js` hero movement and fencing
- `js/anim.js` captured moves, blending, which move plays when
- `js/people.js` hero, guard, cube bodies, feet and hand placement
- `js/main.js` loop, guards, cameras, HUD, input
- `js/font.js` pixel type, `js/audio.js` music, SFX

## Next
- Polish level 1 with feedback, real-phone check
- Levels 2 to 12 and cutscenes in this style (first build is in history, `d03d2dd`)
