# Status
**3DPoP1. Original hero, level, art, music. Keep it that way.**

Story: Vizier took the throne, Royal Heir in the tower, 60 minutes.

## Done
- Movement: run, leap, hop, careful step, crouch, auto ledge grab, climb, hang, drop
- Orbit camera with wall collision
- Level 1: falling floor, spikes, crumbling tiles (0.35 s shake), blade, presses, timed gate, potions, guard, exit door
- Fencing: lock-on, slash, parry, stagger
- HUD, 60:00 clock, checkpoints, death/restart, pause
- Synth music and SFX, mute
- Keyboard/mouse and touch, one key per action: Space jump/grab, W/S climb/drop, E take, LMB/RMB sword/parry, R sheathe, Esc pause, M mute
- Retro look: all matte, pixel stone/wood/cloth, vertex shading, stepped trims, barred arches, pixel torches fixed to walls
- Hero: lean male acrobat, open saffron vest, white harem trousers, red sash, dark boots. Guard: crimson/gold, scimitar
- Red triangle lives, bottom-left
- Cutscenes: intro (Usurper, Heir, hourglass), between levels, reunion, timeout. Own music each. Skip: Enter/Space/Esc/click or Skip button

## Files
- `js/game.js` loop, hero, guard, traps, input
- `js/world.js` map, collision, props
- `js/actor.js` rigs, poses
- `js/cine.js` cutscene set, shots, captions. Preview: open `#level`, `#win`, `#lost`, press Start
- `js/audio.js` music, SFX

## Next
- Level 2 (raise `level` on exit; `LAST` in `game.js` = final level, plays reunion), new guard type, save progress, real-phone tuning
