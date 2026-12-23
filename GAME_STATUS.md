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
- Life potion (gold): +1 max life, kept between levels. Levels flow on through a cutscene; clock, lives and blade carry over
- Fencing: lock-on, slash, parry, stagger
- HUD, 60:00 clock, checkpoints, death/restart, pause
- Synth music and SFX, mute
- Keyboard/mouse and touch, one key per action: Space jump/grab, W/S climb/drop, E take, LMB/RMB sword/parry, R sheathe, Esc pause, M mute
- Retro look: all matte, pixel stone/wood/cloth, vertex shading, stepped trims, barred arches, pixel torches fixed to walls
- Hero: lean male acrobat, open saffron vest, white harem trousers, red sash, dark boots. Guard: crimson/gold, scimitar
- Captain: teal/silver, 4 lives, faster, double cuts. Skeleton: bronze cap, green eyes. Shadow: black, violet halo
- Red triangle lives, bottom-left
- Cutscenes: intro (Usurper, Heir, hourglass), between levels, reunion, timeout. Own music each. Skip: Enter/Space/Esc/click or Skip button

## Files
- `js/game.js` loop, hero, guard, traps, input
- `js/levels.js` maps, traps, foes, checkpoints, hints, tints
- `js/world.js` builds a level, collision, props
- `js/actor.js` rigs, poses
- `js/cine.js` cutscene set, shots, captions. Preview: open `#level`, `#win`, `#lost`, press Start. `#2`, `#3`, `#4` start at a level
- `js/audio.js` music, SFX

## Next
- Shadow duel, save progress, real-phone tuning. New level: add to `levels.js`; the last one plays the reunion
