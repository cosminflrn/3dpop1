# 3DPoP1
A 1989-style dungeon platformer rebuilt in 3D for the browser. The Royal Heir is locked in the tower. You have 60 minutes.

**Play:** https://cosminflrn.github.io/3dpop1/

| | Windows | Android |
|---|---|---|
| Run, back up | W, S | Stick up, down |
| About turn | Q | Turn |
| Look round | Mouse | Drag right side |
| Jump up. Then keep going to climb | Space, hold W | Jump, hold stick up |
| Leap | W + Space, either first | Stick up + Jump |
| Hold a ledge | Shift, hold | Use, hold |
| Let go of a ledge | S or C | Stick down |
| Careful step, take, leave | Shift or E | Use |
| Crouch. Back to a ledge: climb down | C | Low |
| Strike | LMB or F | Sword |
| Block. At the last moment: parry | RMB or R, hold | Parry, hold |
| Pause | Esc | II |

At an edge, W or S drops him. With Shift he first feels for the ground and pulls his foot back; the second time he goes.

His blade glints: parry. Then strike at once, he cannot stop it. Mashing gets you killed.

Local: `python -m http.server`

Creeping, backing up and leaping use motion capture from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

Bodies are built on the MakeHuman base mesh, released as CC0.
