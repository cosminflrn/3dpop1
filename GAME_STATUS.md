# Status
**3DPoP1, fifth build. Level 1 only.**

Story: Vizier took the throne, Royal Heir in the tower, 60 minutes.

## Done
- Set: passages 3.75 m wide, fluted piers under the beams
- Look: indigo stone, warm fire, star and cross tiles in turquoise and gold, crimson cloth. Painted in code, 64 texels to the metre, with relief. Eight coloured lights at a time, the nearest flame throws real shadows
- People: real human bodies (CC0 base mesh), dressed with simulated cloth, armour of single plates, hair in locks, baked shading. 29 bones: hands close round the hilt and hook on ledges, toes bend, collarbones and neck follow. About 20,000 points each, packed as text
- Camera: the mouse turns it and him. It never swings round by itself. It looks over his shoulder, keeps true proportions on wide screens, and falls with him: the floor it crosses fades. Things close to the lens melt away grain by grain
- Movement: he faces where the camera looks. W 5.2 m/s, strafe 3.3, back 2.2. Standing leap winds up for a blink, running leap is instant. Running at a wall or under a lip, one leap takes the ledge. A leap stretches to clear the gap ahead, up to 2 empty tiles. He goes over an edge only at a run or by leaning on it; soft steps, crouching and backing off never do. Hanging needs no key and has no limit: forward climbs, back or low drops. Shut gates stop a climb, and never close on him
- Fights: three cuts, block, parry and riposte, dodge. Guards walk up, stand their ground, show the blow, then are open. Prompts name the key until it has worked. Two cuts land, then his guard is up and he answers. Guards have 5 and 7 lives
- Falls: one storey safe, two cost a life, three kill. No forced damage on the way through
- Loose tiles, spikes, five timed gates, plates, exit leaf and an endless stair he climbs out of sight
- Motion: captures of real people for standing, walking, running, backing up, sidestepping, leaping, landing. Posed keys for sword, standing leap, pick-up. Legs and arms can play different moves. Same result at any refresh rate
- Music: lute, flute, drums and strings made in code, D with flat second and sharp third. Title, exploring, fight
- Checkpoints, 60-minute clock, saved progress, title, pause, retry, prompts
- Played start to exit by a bot with real keys, under 2 minutes

## Files
- `js/level.js` map, torches, gates, plates, guards, checkpoints
- `js/art.js` painted textures, light, shadow, flame, batches
- `js/world.js` builds the set, solid tests, traps, gates, exit
- `js/decor.js` arches, windows, cloth, props
- `js/hero.js`, `js/guard.js` body data: joints and packed mesh. `js/body.js` unpacks them, colours in `INK`
- `js/people.js` skeleton, feet, hands, blades, ribbons. `js/reach.js` two-bone reach
- `js/anim.js` captured moves, blending, which move plays when
- `js/fight.js` posed moves, `js/duel.js` fight rules
- `js/move.js` hero movement
- `js/fx.js` sparks, dust, trails, glints
- `js/main.js` loop, camera, HUD, input
- `js/font.js` pixel type, `js/audio.js` music, SFX

## Next
- People playing it: guard difficulty, camera, mouse speed. Real phone and graphics card check
- Levels 2 to 12, more guard types, cutscenes and an ending
