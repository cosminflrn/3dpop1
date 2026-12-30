# Status
**3DPoP1, third build. Level 1 only.**

Story: Vizier took the throne, Royal Heir in the tower, 60 minutes.

## Done
- Look: indigo stone, warm fire, turquoise and gold tiles, crimson cloth. Everything painted in code, 32 texels to the metre, with relief that catches the light. Eight coloured lights at a time, the nearest flame throws real shadows
- Set: pointed arches on columns, beams, lattice windows with moonlight, banners, rugs, braziers, pottery, crates, chains, vines, rubble, embers and dust. Props never block the way
- People: each sculpted as one body at load, coloured by 12 mm texels. Headband and sash are simulated cloth. Sheathed blade on the hip
- Camera: behind him, mouse turns it freely, comes round again as he moves. Closer and over the shoulder in a fight
- Movement: free, camera-relative, 5.2 m/s, weight in stops and turns, buffered jumps, late jumps off an edge. A leap stretches to clear the gap ahead, up to 2 empty tiles. Shift, crouch or letting go never step off an edge. Jump held climbs, Shift hangs for 4 s, crouch with a drop behind climbs down. One storey safe, two cost a life, three kill
- Fights: three-cut chain, held block, parry and riposte, dodge. Guards circle, block, step back, chain cuts and wind up a heavy blow that must be dodged. Guard break, hit-stop, sparks, blade trails, slow last blow. Guards have 4 and 6 lives
- Loose tiles, spikes, five timed gates, plates, exit leaf and stairs
- Motion: captures of real people for moving; posed keys for ledges and swordplay. Feet stay planted. Same result at any refresh rate
- Checkpoints, 60-minute clock, saved progress, title, pause, retry, short prompts, synth music and SFX
- Level played start to exit by a bot with real keys, fights and retries included, about 3.5 minutes

## Files
- `js/level.js` map, torches, gates, plates, guards, checkpoints
- `js/art.js` painted textures, light, shadow, flame, batches
- `js/world.js` builds the set, solid tests, traps, gates, exit
- `js/decor.js` arches, windows, cloth, props
- `js/body.js` sculpted hero and guard
- `js/people.js` skeleton, feet, hands, blades, cloth. `js/reach.js` two-bone reach
- `js/anim.js` captured moves, blending, which move plays when
- `js/fight.js` sword poses, `js/duel.js` fight rules
- `js/move.js` hero movement
- `js/fx.js` sparks, dust, trails, glints
- `js/main.js` loop, camera, HUD, input
- `js/font.js` pixel type, `js/audio.js` music, SFX

## Next
- People playing it: guard difficulty, camera, feel. Real phone check
- Levels 2 to 12, cutscenes and an ending
