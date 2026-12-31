# Status
**3DPoP1, eighth build. Level 1 only.**

Story: Vizier took the throne, Royal Heir in the tower, 60 minutes.

## Done
- Set: passages 2.75 m wide. The map is fixed: change it only when asked
- Look: weathered stone, glazed star tiles, carpets, all grown by the graphics card at load. Light is traced once at load behind the loading bar (two bounces) and baked, so play only reads pictures. One lamp near him casts moving shadows
- People: hero blond, white linen, barefoot. Guards in purple, scale armour and turban. CC0 base mesh, simulated cloth, painted skin, packed as text. Shoulders swing without twisting, skin under the shirt is not drawn
- Camera: the mouse turns it and him. It never swings round by itself. It looks over his shoulder, keeps true proportions on wide screens, and falls with him: the floor it crosses fades. Things close to the lens melt away grain by grain
- Movement: he faces where the camera looks. W 5.2 m/s, strafe 3.3, back 2.2. Standing leap winds up for a blink, running leap is instant. Running at a wall or under a lip, one leap takes the ledge. A leap stretches to clear the gap ahead, up to 2 empty tiles. He goes over an edge only at a run or by leaning on it; soft steps, crouching and backing off never do. A single jump neither climbs nor holds: keep W pressed to climb, hold Shift to hang, C or S lets go. Climbing down gives a moment to find Shift. Shut gates stop a climb, and never close on him
- Fights: three cuts, block, parry and riposte, dodge. Guards walk up, stand their ground, show the blow, then are open. Prompts name the key until it has worked. Two cuts land, then his guard is up and he answers. Guards have 5 and 7 lives
- Falls: one storey safe, two cost a life, three kill. Hanging first makes two storeys free, so the first drop costs nothing
- Loose tiles rattle, tip, fall and shatter into pieces. Spikes, five timed gates, plates, exit leaf and an endless stair
- Death: limp bodies with real joints, pinned on spikes, dropped swords
- Motion: captures of real people for walking, running, backing up, sidestepping and leaping, with the arms opened up. Everything between is posed: standing, wary, falling, landing, stopping, crouching, guard stance, sword cuts, blocks, dodges, pick-up. Unarmed, he raises his hands when a guard comes. Legs and arms can play different moves. Same result at any refresh rate
- Music: lute, flute, drums and strings made in code, D with flat second and sharp third. Title, exploring, fight. Do not change it
- Sounds: made in code at load, several takes each, all at one soft level. Breath and cloth, never a voice
- Checkpoints, 60-minute clock, saved progress, title, pause, retry, prompts
- Mouse: a click takes it, Esc or leaving the window frees it and pauses, resuming takes it back

## Files
- `js/level.js` map, torches, gates, plates, guards, checkpoints
- `js/tex.js` grows surfaces, `js/bake.js` traces light, `js/art.js` materials, shadow, flame, batches
- `js/world.js` builds the set, solid tests, traps, gates, exit
- `js/decor.js` arches, windows, cloth, props
- `js/hero.js`, `js/guard.js` body data: joints, mesh, skins. `js/body.js` unpacks them
- `js/people.js` skeleton, feet, hands, blades, ribbons. `js/reach.js` two-bone reach
- `js/anim.js` captured moves, blending, which move plays when
- `js/fight.js` every posed move, `js/duel.js` fight rules
- `js/move.js` hero movement, `js/phys.js` limp bodies and rubble
- `js/fx.js` sparks, dust, trails, glints
- `js/main.js` loop, camera, HUD, input
- `js/audio.js` music and playback, `js/foley.js` sounds

## Next
- People playing it: guard difficulty, camera, mouse speed. Real phone and graphics card check
- Levels 2 to 12, more guard types, cutscenes and an ending
