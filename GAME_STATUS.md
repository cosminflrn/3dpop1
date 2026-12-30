# Status
**3DPoP1. Original hero, art, music. Keep it that way. Level 1 follows the classic map, tile for tile.**

Story: Vizier took the throne, Royal Heir in the tower, 60 minutes.

## Done
- Look: photoreal, all made in code. Physical materials, torch and moon shadows, light probes, floor reflections, contact shade, bloom, lit haze, film grade
- Physics: true gravity (9.81), same leap reach as before. Ragdolls, loose and breakable urns, rubble, dropped blades, cloth banners, capes and sash, sparks that bounce
- People: sculpted skinned bodies, grown hair, beards, brows, lashes. Every guard and captain has his own face, build, beard and dress
- Movement: run, leap, hop, careful step, crouch, auto ledge grab, climb, hang, drop
- Orbit camera with wall collision
- **Level 1 remade as the 1989-style dungeon in 3D. It sets the standard: remake levels 2 to 12 and the cutscenes to match**
- Level 1 look: about 270 lines, sharp pixels, flat inks, hard light steps, 1/16 m texels that melt far off (no crawl). Grey blocks, dark blue sides, silver gates, teal exit, barred cells, chains
- Level 1 moves by the tile (2 m), two lanes. Timing measured: run 5.15 m/s, standing leap 2 tiles, from the brink 3, running leap 3, climb about 2 s, loose tile holds 0.6 s. A missed leap flies on. Grabbing a ledge presses its plate. One storey safe, two cost a life, three kill
- Level 1 controls: WASD, Space, Shift (walk, take, hang), LMB, RMB, V view, Esc. Blade draws and sheathes itself. Unarmed, one cut kills
- Third and first person. First-person arms draw after the world, so walls never cut them
- No help boxes, no clock on screen: one status line (level, minutes left). Pixel type made in code
- Level 1: nine stacked storeys, 90 tiles long. Loose tiles, spikes (walk or leap), five timed gates, a plate that slams one, blade far west, two guards, a plate under the last ledge opens the exit. Full route played through with keys
- Fixed: hero (and foes) ran on folded, floating legs after a death. `rise()` now straightens every joint the ragdoll bent
- Level 2, halls: two-way gates (one plate opens, one shuts), red gate on a timer, two captains, two hidden lives
- Level 3, chasms: timed leap run, stones that come and go, skeleton. Steel only shoves it; knock it into the pit, it mends below
- Level 4, upper chambers: running leap through the mirror splits off the Shadow (slow motion, sting). It mirrors your steps across the chasm to press plates. Two captains
- Level 5, stolen draught: presses, crumbling run, guard, captain. Opening the gold cage brings the Shadow; it drinks the life potion first. Red gate on a timer
- Level 6, armoured guard: ledge leaps, duel, chasm. The Shadow shoves the hero off the far lip and he falls straight into level 7
- Level 7, tower: climb the ring, glide the gap, glide down the shaft. Guard, two captains
- Level 8, locked in: captain, pulse stones, armoured guard. The gate slams; after 6 s a white mouse runs in and presses the plate
- Level 9, turned hall: pink vial turns the camera upside down, pink stones hold only then; blue vial is the antidote. Captain, two guards
- Level 10, barracks: two guards, captain and guard, then two captains and a guard. Pink stones, crumbling run, red gate
- Level 11, crown: three-man hall, pink stones to an island, antidote, blue stones (solid only upright). Armoured guard with a captain
- Level 12, throne: the Shadow shares your wounds. Sheathe and walk into him: whole again, full lives. Light bridge, Usurper duel (9 lives, vanishes twice), clock stops, reunion
- Shared rooms: one blade strikes at a time, the rest circle. The gate opens when all have fallen
- Tower look: open roofs, stars, moonlit arches, banners, columns
- Title: continue, new game, level shelf (reached levels only). Clock and lives saved at each level start
- Shader fire, uneven flicker, lights fade between torches, dust motes, landing dust
- Smoothed look, landing dip, leap zoom, 0.1 s late-jump grace. Touch: floating stick, view follows the run, short buzz
- Feather potion (pale): 12 s slow fall, long leaps, no fall damage, bar under the clock. Regrows when it ends
- Life potion (gold): +1 max life, kept between levels. Levels flow on through a cutscene; clock, lives and blade carry over
- Fencing: lock-on, slash, parry, stagger
- HUD strip, checkpoints, death/restart, pause
- Synth music and SFX, mute
- Keyboard/mouse and touch, levels 2 to 12: Space jump/grab, W/S climb/drop, E take, LMB/RMB sword/parry, R sheathe, Esc pause, M mute
- Palace: ashlar, honed slabs, star tiles, carved stucco, cedar beams, mouldings, columns, pointed arches, lattices, rugs
- Hero: lean male acrobat, blond, all in white (open vest, harem trousers, sash, wrist wraps), barefoot. Guard: crimson/gold, scimitar
- Captain: teal/silver, 4 lives, faster, double cuts. Armoured guard: iron plate, closed helm, 4 lives, hits for 2; steel skids off unless he is parried or has just swung. Skeleton: bronze cap, green eyes. Shadow: black, violet halo
- Red triangle lives, bottom-left
- In-level scenes (theft, shove, mouse): letterbox, clock stopped, same skip keys
- Cutscenes: intro (Usurper, Heir, hourglass), between levels, reunion, timeout. Own music each. Skip: Enter/Space/Esc/click or Skip button

## Files
- `js/tiles.js` level 1 movement, fencing, both cameras, first-person arms
- `js/font.js` pixel type
- `js/game.js` loop, hero, guard, traps, in-level scenes (`roll`), input
- `js/levels.js` maps (`side()`: drawn from the side, one row per storey), traps, foes, checkpoints, tints
- `js/world.js` builds a level, collision, props, light probes
- `js/mat.js` surfaces, pixel look (`uPx`), shared shader, geometry kit, fire
- `js/post.js` pixel frame; for the other levels: reflections, shade, bloom, haze, grade, adaptive resolution
- `js/body.js` sculpts people. New face or dress: `LOOKS`
- `js/actor.js` skeletons, poses
- `js/phys.js` ragdoll, cloth, rigid bodies
- `js/cine.js` cutscene set, shots, captions. Preview: open `#level`, `#win`, `#lost`, press Start. `#2` to `#12` start at a level
- `js/audio.js` music, SFX

## Next
- Remake levels 2 to 12, title and cutscenes in the level 1 style and controls
- Real-phone and weak-GPU tuning (phones: smaller textures, one torch shadow, fewer strands). New level: add to `levels.js`; the last one plays the reunion
