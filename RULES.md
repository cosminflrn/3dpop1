# Rules
1. Read RULES.md and GAME_STATUS.md first. Commit straight to `main` (GitHub Pages). No PRs, branches, tags or releases.
2. Stay tiny: Three.js via CDN, no build tools. Media is allowed (sound, textures, models, motion): CC0 or as free, compressed, credited in README, 25 MB in all. Real recordings and captured motion go before made-in-code ones. Keep only essential web files and media, README.md, RULES.md, GAME_STATUS.md. Delete unused files at once.
3. Never mention AI tools or vendors anywhere (UI, credits, docs, comments, commits). Short standard commit messages.
4. No code in chat. Reply in 2–4 short bullets. Compact code, ultra-short in-game text and docs.
5. Always support Windows (keyboard/mouse) and Android (full-screen responsive, scroll/zoom locked, touch controls).

# Game rules
Set by the owner. Everything is built on these; `done` marks what the game already does, the rest comes with its level.

**Time and system (done)**
- 60 real minutes for 12 levels. Dying starts the level over, whole; the clock never resets and runs on while he lies there. Esc stops it
- After a death: press button to continue. After 20 s it flashes and chimes 10 times, then the title
- Every level: one switch opens the exit
- Progress with the clock is saved at the start of every level. Title: Continue, New game, level select. Esc: time left to the second, controls, resume, restart level, main menu

**Health (done)**
- 3 lives, full at the start of every level. Falls: one storey nothing, two cost 1, three or more kill

**Movement (done)**
- One line, always in the middle. He comes to rest on a half metre grid, never on a rim. No sideways look or turn
- Tap W: a run of one tile. Hold: run. Let go: he slides on a little. Nothing holds him back at an edge but Shift and S
- Tap S: one careful step back, no turn. Shift + W or S: one careful step a press, stops at the brink, spikes do not hurt
- Q: about turn on the spot. At a run Q + Space: pivot and a long leap back at full speed
- C: crouch while held. Full tilt into a wall or shut gate throws him back

**Jumps and ledges (done)**
- Space tapped: hop, or a long leap at a run. Space held under a ledge: jump, grab and climb in one. W + Space from a stand: medium leap
- In the air his path is set. A low ceiling or stone in the way drops him straight down
- C with his back to a drop: lowers himself. Shift holds any ledge, also in a fall; letting go drops him; Space pulls him up

**Things**
- Shift, in this order: take or drink, hold a ledge, careful step. Potions are drunk at once
- Small red heals 1. Large red heals all and adds a life for good. Blue costs 1. Green: falls like a feather (level 7) or turns picture and mouse over until the next one (level 9) (done, none placed yet but small red)
- The blade lies in level 1 only. Plates open or shut gates, some on a timer; a falling tile works them too (done)
- Loose tiles shake and fall, cost 1 on the head, break loose ones below. Spikes kill at a run or in a fall, not with Shift; a dead guard on them ends them (done)
- Chompers: kill on contact on his storey, safe close beside them on the toothless side

**Blades**
- Near a guard he draws by himself, or with LMB at any time. W, S: fencing steps. LMB: thrust. RMB as the blow comes: parry, held early it does nothing. LMB right after: answer that always lands (done)
- Both thrust at once: blades lock, the two change places. C sheathes; then one blow kills him. He always faces his man (done)
- Guards: lives lower right. They stop at edges unless struck over one; then they fall by the same rules as he (done)
- Skeletons: blades do not kill them, only spikes, chompers or the bottomless drop
- The Shadow, level 12: shares his lives. Sheathe and walk into him
