# Status
**3DPOP1, twenty-first build, 1989 feel. Level 1 only.**

Story: Vizier took the throne, Royal Heir in the tower, 60 minutes.

## Done
- Set: passages 2.75 m wide. The map is fixed: change it only when asked
- Look: weathered stone, glazed star tiles, carpets, all grown by the graphics card at load. Light is traced once at load behind the loading bar (two bounces) and baked, so play only reads pictures. One lamp near him casts moving shadows
- People: hero blond, hair short and combed back, face and skin taken from video of a real person with his consent, muted blue eyes, white linen, barefoot. His shirt is cut from his own body and moves with it, the skin under it is not drawn, so it never clips. The sash sits on the cloth and bends with it, its ends hang behind his left hip and stay off his legs; his hands rest on the cloth, never in it; sash and cuffs are closed inside. Guards in worn plum or wine cloth, scale armour and turban. CC0 base mesh, simulated ribbons, painted skin, packed as text
- Two cameras on trial, V or the View button changes them, one of them goes: **Side**, near wall cut away, a little behind him, most of the picture lies ahead, A and D run left and right, arch posts give way. **Behind**, over one shoulder, further back. Neither sees wider than 80 degrees on a wide screen. Facing a guard, armed or not, both men are in the picture
- Behind camera: hangs on him, on the middle line close behind. His feet stand on the lower edge of the picture, over his head lies the way ahead. At a run it draws back a little so both feet stay in, and eases in again when he stands. Take-off, landing and grabs never jerk it; in a jump it rises half as much as he does. The mouse only looks up and down. An about turn is one even sweep past his shoulder, all of him in the picture, his back always to the lens. Backing up to a wall brings it round to his face until he turns or steps forward. A wall behind is looked through, never into the next room; stone in between gives way. In a fight it steps back and aside to show both men
- Movement: one line, forward and back. W 5.2 m/s, S 1.7, Q about turn. He gathers speed, skids to a stop, slows before walls. W or S over an edge drops him. One press at the brink is enough. With Shift he walks slowly and stops at the edge however long it is held; pressed again a foot goes out and comes back, a third time he steps off, both ways. Shift in a fall catches the edge he faces, never the one behind. Standing leap: long wind-up, low and flat, deep landing. A running leap always clears two tiles and lands on the third, or reaches over three or four empty ones for the far lip. Running at a wall or under a lip, one leap takes the ledge. A single jump neither climbs nor holds: keep W pressed to climb, hold Shift to hang, C or S lets go. Shut gates stop a climb, and never close on him
- Fights: as in 1989. Side on, measured fencing steps, one lunge, parry, answer. Every hit is one life. A guard hit once parries the next blow and strikes back; a strike right after a parry always lands. Guards have 3 and 4 lives
- Falls: one storey safe, two cost a life, three kill. Hanging first makes two storeys free, so the first drop costs nothing
- Loose tiles rattle, tip, fall and shatter; the pieces lie still along the walls. A jump from below knocks them loose. Crouched, hands over his head, he is not hurt. Spikes, five timed gates that slide up into a stone lintel, plates, exit leaf and an endless stair
- Death: four posed ends: to the knees and on the face, on the back, a hard landing, impaled half kneeling, head and arms hanging. He lies where there is floor. Dropped swords
- Steps: walk, jog, run, creep and backing up are one gait worked out for any speed. Heel, sole and toes roll over the ground, the free leg folds and reaches, arms and ribs answer the legs, steps sound when a foot lands. Near a wall the arms swing less, so they never hit it. Guards use it too
- Moves: wind-up, flight, landing, skid, about turn, foot over the edge, fall, death, jump up, hang, climb and drinking are posed by hand, frame by frame, after the 1989 drawings. Arms swing past the body in one arc. Skids and running leaps start from whichever foot is landing. Hands lie on top of a ledge; hands, knees, feet and head stay out of walls and floors. Unarmed, he raises his hands when a guard comes. Same result at any refresh rate
- Music: lute, flute, drum and low strings in title and play, a slow quiet track in fights. Made in code
- Sounds: made in code at load, several takes each: short, dry and close, almost no echo, tuned to the 1989 ones. No voices
- Checkpoints, 60-minute clock, saved progress, each potion counts once, title, pause, retry, prompts
- Mouse: Start, Resume or Esc again take it. Esc, alt-tab or any other way out frees it and stops the game and its sound

## Files
- `js/level.js` map, torches, gates, plates, guards, checkpoints
- `js/tex.js` grows surfaces, `js/bake.js` traces light, `js/art.js` materials, shadow, flame, batches
- `js/world.js` builds the set, solid tests, traps, gates, exit
- `js/decor.js` arches, windows, cloth, props
- `js/hero.js`, `js/guard.js` body data: joints, mesh, skins. `js/body.js` unpacks them
- `js/people.js` skeleton, feet, hands, blades, ribbons. `js/reach.js` two-bone reach
- `js/gait.js` walk, jog, run, creep, back up
- `js/anim.js` keys, blending, which move plays when
- `js/fight.js` every posed move, `js/duel.js` fight rules
- `js/move.js` hero movement, `js/phys.js` rubble and dropped swords
- `js/fx.js` sparks, dust, trails, glints
- `js/main.js` loop, camera, HUD, input
- `js/audio.js` music and playback, `js/foley.js` sounds

## Next
- One step at a time, each approved first: 1 pick a camera, 2 recorded sounds and voice, 3 captured movement, hair, cloth, 4 calmer rooms and better props, 5 glow, contact shadows, dust, colour. Only the stretch from the start to the guard at tile 78
- People playing it: guard difficulty, camera, mouse speed. Real phone and graphics card check
- Levels 2 to 12, more guard types, cutscenes and an ending
