# Status
**3DPoP1. Original hero, level, art, music. Keep it that way.**

Story: Vizier took the throne, Royal Heir in the tower, 60 minutes.

## Done
- Movement: run, leap, hop, careful step, crouch, auto ledge grab, climb, hang, drop
- Orbit camera with wall collision
- Level 1: falling floor, spikes, crumbling tiles (0.35 s shake), blade, presses, timed gate, potions, guard, exit door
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
- Uneven torch flicker, lights fade between torches, dust motes, landing dust
- Smoothed look, landing dip, leap zoom, 0.1 s late-jump grace. Touch: floating stick, view follows the run, short buzz
- Feather potion (pale): 12 s slow fall, long leaps, no fall damage, bar under the clock. Regrows when it ends
- Life potion (gold): +1 max life, kept between levels. Levels flow on through a cutscene; clock, lives and blade carry over
- Fencing: lock-on, slash, parry, stagger
- HUD, 60:00 clock, checkpoints, death/restart, pause
- Synth music and SFX, mute
- Keyboard/mouse and touch, one key per action: Space jump/grab, W/S climb/drop, E take, LMB/RMB sword/parry, R sheathe, Esc pause, M mute
- Retro look: all matte, pixel stone/wood/cloth, vertex shading, stepped trims, barred arches, pixel torches fixed to walls
- Hero: lean male acrobat, open saffron vest, white harem trousers, red sash, dark boots. Guard: crimson/gold, scimitar
- Captain: teal/silver, 4 lives, faster, double cuts. Armoured guard: iron plate, closed helm, 4 lives, hits for 2; steel skids off unless he is parried or has just swung. Skeleton: bronze cap, green eyes. Shadow: black, violet halo
- Red triangle lives, bottom-left
- In-level scenes (theft, shove, mouse): letterbox, clock stopped, same skip keys
- Cutscenes: intro (Usurper, Heir, hourglass), between levels, reunion, timeout. Own music each. Skip: Enter/Space/Esc/click or Skip button

## Files
- `js/game.js` loop, hero, guard, traps, in-level scenes (`roll`), input
- `js/levels.js` maps, traps, foes, checkpoints, hints, tints
- `js/world.js` builds a level, collision, props
- `js/actor.js` rigs, poses
- `js/cine.js` cutscene set, shots, captions. Preview: open `#level`, `#win`, `#lost`, press Start. `#2` to `#12` start at a level
- `js/audio.js` music, SFX

## Next
- Real-phone tuning. New level: add to `levels.js`; the last one plays the reunion
