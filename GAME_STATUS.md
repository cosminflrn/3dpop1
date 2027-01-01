# Status
**3DPOP1, twenty-first build, 1989 feel. Level 1 only.**

Story: Vizier took the throne, Royal Heir in the tower, 60 minutes.

## Done
- Set: passages 2.75 m wide. The map is fixed: change it only when asked
- Look: weathered stone, glazed star tiles, carpets, all grown by the graphics card at load. Light is traced once at load behind the loading bar (two bounces) and baked, so play only reads pictures. One lamp near him casts moving shadows
- People: hero blond, hair short and combed back, face and skin taken from video of a real person with his consent, muted blue eyes, white linen, barefoot. His shirt is cut from his own body and moves with it, the skin under it is not drawn, so it never clips. The sash sits on the cloth and bends with it, its ends hang behind his left hip and stay off his legs; his hands rest on the cloth, never in it; sash and cuffs are closed inside. Guards in worn plum or wine cloth, scale armour and turban. CC0 base mesh, simulated ribbons, painted skin, packed as text
- Camera: third person. He stays in the middle, the lens goes round a point at his shoulders and always looks at it. The mouse moves it up and down only and it stays where it is put: mouse up looks up, the lens goes down to the ground, close behind, for ledges and loose tiles; mouse down looks down, it rises until it hangs over his head. Floors and ceilings stop it at once, however fast the mouse goes. When he turns it passes over his shoulder. The angle of view never changes. Nothing is ever cut away. With a wall at his back it stands inside the rock, where the passage runs on for it, lit and whole. No view may show the void or sink to black: paint the background pink and look from every tile after any change to the level A guard near by: it keeps high enough, a little aside, to show both men; no wider than 90 degrees
- Movement: one line, forward and back. W 5.2 m/s, S 1.7, Q about turn. He gathers speed, skids to a stop, slows before walls. W or S over an edge drops him. One press at the brink is enough. With Shift he walks slowly and stops at the edge however long it is held; pressed again a foot goes out and comes back, a third time he steps off, both ways. Shift in a fall catches the edge he faces, never the one behind. Standing leap: long wind-up, low and flat, deep landing. A running leap always clears two tiles and lands on the third, or reaches over three or four empty ones for the far lip. Running at a wall or under a lip, one leap takes the ledge. A single jump neither climbs nor holds: keep W pressed to climb, hold Shift to hang, C or S lets go. Shut gates stop a climb, and never close on him
- Fights: as in 1989. Side on, measured fencing steps, one lunge, parry, answer. Every hit is one life. A guard hit once parries the next blow and strikes back; a strike right after a parry always lands. Guards have 3 and 4 lives
- Falls: one storey safe, two cost a life, three kill. Hanging first makes two storeys free, so the first drop costs nothing
- Loose tiles rattle, tip, fall and shatter; the pieces lie still along the walls. A jump from below knocks them loose. Crouched, hands over his head, he is not hurt. Spikes, five timed gates that slide up into a stone lintel, plates, exit leaf and an endless stair
- Death: four posed ends: to the knees and on the face, on the back, a hard landing, impaled half kneeling, head and arms hanging. He lies where there is floor. Dropped swords
- Steps: walk, jog, run, creep and backing up are one gait worked out for any speed. Heel, sole and toes roll over the ground, the free leg folds and reaches, arms and ribs answer the legs, steps sound when a foot lands. Near a wall the arms swing less, so they never hit it. Guards use it too
- Moves: wind-up, flight, landing, skid, about turn, foot over the edge, fall, death, jump up, hang, climb and drinking are posed by hand, frame by frame, after the 1989 drawings. Arms swing past the body in one arc. Skids and running leaps start from whichever foot is landing. Hanging, his palms are on the face of the stone and his fingers over its edge; once his shoulders are above it he leans on flat hands; hands, knees, feet and head stay out of walls and floors. Unarmed before a guard he shifts from foot to foot with his hands up and gives ground while there is floor behind him. Same result at any refresh rate
- Music: lute, flute, drum and low strings in title, much lower in play, a slow track in fights. Made in code
- Sounds: recordings in `media/sounds.mp3`, listed in `js/takes.js`: steps on stone, cloth, blows, falls, blades, stone, iron, and a low voice only when someone is hurt or dies. Each is layered and filtered so nothing hisses, rings above 5 kHz or booms. They answer in the same hall as the music. Under everything a faint air and a rare drop of water, without notes Potion, spikes and a few more are still made in code
- Checkpoints, 60-minute clock, saved progress, each potion counts once, title, pause, retry, prompts
- Lives: his red, lower left; the guard's violet, lower right. On touch both are at the top
- Full screen: F or the button, remembered. There Esc is the game's own: it pauses and resumes at once, holding it leaves full screen. In a window a browser gives the mouse back only after a click, so Esc asks for it and otherwise the game waits, paused, for a click anywhere
- Mouse: Start, Resume or a click on the pause screen take it. Esc, alt-tab or any other way out frees it and stops the game and its sound

- Three kinds of place, `kind` in `js/world.js`: palace halls with tiles to the hip, marble half columns, carpets, brass and chests; plain sandstone passages with crates and jars; bare wet cells with chains, barrels and buckets, no tiles and no banners. Posts stand where one meets another
- Torches are forged iron baskets with coals. Chest, crate, vases, jar, bucket and barrel are scans
- His head and hair stay as they are: a change was tried and refused

## Files
- `index.html` checks every file with the server before the start, so a browser never mixes old and new. A new script or recording goes in its list
- `js/level.js` map, torches, gates, plates, guards, checkpoints
- `js/tex.js` grows surfaces, `js/bake.js` traces light, `js/art.js` materials, shadow, flame, batches
- `js/world.js` builds the set, solid tests, traps, gates, exit
- `js/decor.js` arches, columns, windows, cloth, where things stand, `js/props.js` the scanned things
- `js/hero.js`, `js/guard.js` body data: joints, mesh, skins. `js/body.js` unpacks them
- `js/people.js` skeleton, feet, hands, blades, ribbons. `js/reach.js` two-bone reach
- `js/gait.js` walk, jog, run, creep, back up
- `js/anim.js` keys, blending, which move plays when
- `js/fight.js` every posed move, `js/duel.js` fight rules
- `js/move.js` hero movement, `js/phys.js` rubble and dropped swords
- `js/fx.js` sparks, dust, trails, glints
- `js/main.js` loop, camera, HUD, input
- `js/audio.js` music and playback, `js/takes.js` recorded sounds, `js/foley.js` sounds made in code
- `media/` recordings and the photographed stone, credited in README

## Next
- One step at a time, each approved first: 1 camera (done), 2 recorded sounds and voice (done), 3 captured movement, hair, cloth (folds and dirt done), 4 calmer rooms (photographed sandstone done) and better props, 5 glow, contact shadows, dust, colour. Only the stretch from the start to the guard at tile 78
- People playing it: guard difficulty, camera, mouse speed. Real phone and graphics card check
- Levels 2 to 12, more guard types, cutscenes and an ending
