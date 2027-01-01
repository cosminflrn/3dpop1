# Status
**3DPoP1, seventeenth build, 1989 feel. Level 1 only.**

Story: Vizier took the throne, Royal Heir in the tower, 60 minutes.

## Done
- Set: passages 2.75 m wide. The map is fixed: change it only when asked
- Look: weathered stone, glazed star tiles, carpets, all grown by the graphics card at load. Light is traced once at load behind the loading bar (two bounces) and baked, so play only reads pictures. One lamp near him casts moving shadows
- People: hero blond, hair short and combed back, face and skin taken from video of a real person with his consent, muted blue eyes, white linen, barefoot. His shirt is cut from his own body and moves with it, the skin under it is not drawn, so it never clips. The sash sits on the cloth and bends with it, its ends hang behind his left hip and stay off his legs; his hands rest on the cloth, never in it; sash and cuffs are closed inside. Guards in worn plum or wine cloth, scale armour and turban. CC0 base mesh, simulated ribbons, painted skin, packed as text
- Camera: behind him. It has a body of its own on a spring: it glides, slides along stone, sees ledges, arches and torches coming, keeps an arm's length from him and comes round to his shoulder when a wall is at his back. The mouse looks round freely and it comes home by itself. It never comes within 30 cm of a ceiling, never shakes, and if a floor comes between them it flies to him through the opening. Nothing ever fades
- Movement: one line, forward and back. W 5.2 m/s, S 1.7, Q about turn. He gathers speed, skids to a stop, slows before walls. W or S over an edge drops him. With Shift he steps to the edge; the first time a foot goes out and comes back, the second time he falls. Falling forwards, Shift held catches the far ledge; falling backwards, press Shift again to catch his own. Standing leap: long wind-up, low and flat, deep landing; W and Space in either order. Running leap is instant. Running at a wall or under a lip, one leap takes the ledge. A leap stretches to clear up to 2 empty tiles and never ends in a wall. A single jump neither climbs nor holds: keep W pressed to climb, hold Shift to hang, C or S lets go. Shut gates stop a climb, and never close on him
- Fights: as in 1989. Side on, measured fencing steps, one lunge, parry, answer. Every hit is one life. A guard hit once parries the next blow and strikes back; a strike right after a parry always lands. Guards have 3 and 4 lives
- Falls: one storey safe, two cost a life, three kill. Hanging first makes two storeys free, so the first drop costs nothing
- Loose tiles rattle, tip, fall and shatter into pieces. Spikes, five timed gates that slide up into a stone lintel, plates, exit leaf and an endless stair
- Death: limp bodies with real joints, pinned on spikes, dropped swords
- Steps: walk, jog, run, creep and backing up are one gait worked out for any speed. Heel, sole and toes roll over the ground, the free leg folds and reaches, arms and ribs answer the legs, steps sound when a foot lands. Near a wall the arms swing less, so they never hit it. Guards use it too
- Moves: wind-up, flight, landing, skid, about turn, foot over the edge, fall, jump up, hang, climb and drinking are posed by hand after the 1989 game. Skids and running leaps start from whichever foot is landing. Hands lie on top of a ledge; hands, knees, feet and head stay out of walls and floors. Unarmed, he raises his hands when a guard comes. Same result at any refresh rate
- Music: lute, flute, drum and low strings in title and play, a slow quiet track in fights. Made in code
- Sounds: made in code at load, several takes each: short, dry and close, almost no echo, tuned to the 1989 ones. No voices
- Checkpoints, 60-minute clock, saved progress, title, pause, retry, prompts
- Mouse: a click takes it, Esc or leaving the window frees it and pauses, resuming takes it back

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
- `js/move.js` hero movement, `js/phys.js` limp bodies and rubble
- `js/fx.js` sparks, dust, trails, glints
- `js/main.js` loop, camera, HUD, input
- `js/audio.js` music and playback, `js/foley.js` sounds

## Next
- People playing it: guard difficulty, camera, mouse speed. Real phone and graphics card check
- Levels 2 to 12, more guard types, cutscenes and an ending
