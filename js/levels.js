// Cells are 2 m. key: [floor, ceiling, spikes, bottomless, open sky (use the level's top ceiling)]. Yaw: 0 south, PI/2 east
// gates: id: [x, z, along x, colour]. plates: [x, z, { up, down, t seconds, twin: pressed by the Shadow }]
// foes: [kind, x, z, yaw, area, gate it opens, area below]. cps, hints: zone first; optional test g => bool
// theft: opening the gate sends the Shadow to an item. ambush: it waits over the pit. mouse: zone that locks the hero in
// Foes sharing a gate must all fall. tower: moonlight, stars. ghosts: [x, z, y, 1 = solid upright, else upside down]. shade, king: finale zones
const PI = Math.PI, E = PI / 2, TEAL = 0x30d0b0, VIOLET = 0xb060ff, RED = 0xff5040;
// Side view: a row is a 3 m storey, a character a 2 m tile, halls run east two tiles deep. Notes below use [tile, storey]
// # wall, space open, _ floor, P columns, L loose, ^ spikes, d rubble, o potion, S blade
const side = (map, { gates, plates, foes, lamps, cps, hints, start, title, door, urns = [], bones = [], ...o }) => {
  const rows = map.split('\n').slice(1), n = rows.length, Y = s => (n - 1 - s) * 3, w = Math.max(...rows.map(r => r.length)), hall = [], all = (c, f) => rows.flatMap((r, s) => [...r].flatMap((q, x) => q === c ? f(x, s) : []));
  for (let x = 0; x < w; x++) { const l = []; let k = null; for (let s = n - 1; s >= 0; s--) { const c = rows[s][x] || '#'; if (c === '#') k = null; else if (k && ' L'.includes(c)) k[1] = Y(s) + 2.7; else l.push(k = [Y(s), Y(s) + 2.7]) } hall.push(l) }
  const wall = hall.map(() => []), porch = wall.map((_, x) => x === door ? hall[x] : []), spot = ([x, s, a]) => [x, 1.5, a, Y(s)], zone = ([a, s, b]) => [a, 1, b, 2], keyed = c => new Set(all(c, (x, s) => [x + ',' + Y(s)]));
  return { side: 1, grid: [porch, hall, hall, wall], door, posts: keyed('P'), rubble: keyed('d'), start: spot(start), title: spot(title), gates: Object.fromEntries(Object.entries(gates).map(([k, [x, s, c]]) => [k, [x, 1.5, 1, c, Y(s)]])), plates: plates.map(([x, s, q]) => [x, 1.5, { ...q, y: Y(s) }]),
    slabs: all('L', (x, s) => [[x, 1.5, Y(s)]]), traps: all('^', (x, s) => [[x, 1, Y(s)], [x, 2, Y(s)]]), items: [['o', 'heal'], ['S', 'sword']].flatMap(([c, k]) => all(c, (x, s) => [[x, 1.5, k, Y(s)]])), lamps: lamps.map(([x, s]) => [x, 1, 0, -1, Y(s)]), urns: urns.map(([x, s]) => [x, 1.3, Y(s)]), bones: bones.map(([x, s]) => [x, 1.7, Y(s)]),
    foes: foes.map(([k, x, s, a, x0, x1]) => [k, x, 1.5, a, [x0, 1, x1, 2], , , Y(s)]), cps: cps.map(([q, to, ok]) => [...zone(q), spot(to), ok, Y(q[1])]), hints: hints.map(([q, t, u, ok]) => [...zone(q), t, u, ok, Y(q[1])]), ...o };
};
export const LEVELS = [side(`
#    Po___P ###################   _____PP________PP______ __   _____##
P    ######dP ##########  P__PP___PLL###################P ##___P #####
P    ########_P^__L_P__Pdd######PoP__###############_o_LPd######dPL__#
P    P_____LL_  _P__            __PLLP__      _______ P____P  ####  ############_        #
P    P___PP__#  ####_____L______P_P  ###___L _P__#### ######__P__P__P_P________PP________#
#_S_dP #######^ ######### #######LP__P_####  ########^^
#  __PdP ###### ######### #######_Po_  ####  
#  #####dPP___P^P__PP__P   #########P  ####   
#^^#####################__d##########^^PP_P_d_`, {
  song: 'play', sky: 2.2, fog: [0x020408, 24, 60], drop: 3, shut: 'g5', start: [61, 1, E], title: [81, 4, E], door: 85,
  lamps: [[8, 0], [44, 0], [46, 0], [52, 0], [54, 0], [28, 1], [32, 1], [33, 1], [61, 1], [62, 1], [17, 2], [22, 2], [35, 2], [53, 2], [67, 2], [9, 3], [18, 3], [38, 3], [51, 3], [58, 3], [7, 4], [8, 4], [21, 4], [23, 4], [31, 4], [41, 4], [42, 4], [48, 4], [61, 4], [64, 4], [74, 4], [76, 4], [83, 4], [87, 4], [3, 5], [36, 5], [4, 6], [36, 6], [12, 7], [13, 7], [18, 7], [22, 7], [25, 8], [41, 8]],
  bones: [[3, 5]],
  gates: { g1: [49, 3, TEAL], g2: [39, 3, VIOLET], g3: [19, 3, 0x60d040], g4: [55, 0, 0x40a0ff], g5: [59, 0, 0xffc030] },
  plates: [[46, 3, { up: 'g1', t: 6 }], [52, 3, { up: 'g1', t: 6 }], [32, 3, { up: 'g2', t: 8 }], [47, 4, { up: 'g2', t: 9 }], [13, 3, { up: 'g3', t: 7 }], [27, 4, { up: 'g3', t: 8 }], [24, 4, { down: 'g3' }], [52, 0, { down: 'g5' }], [54, 0, { up: 'g4', also: 'g5', t: 6 }], [56, 0, { up: 'g5', t: 6 }], [80, 3, { up: 'door' }]],
  foes: [['guard', 47, 0, -E, 41, 51], ['guard', 78, 4, -E, 69, 87]],
  cps: [[[60, 4, 67], [62, 4, -E], g => !g.H.sword], [[60, 4, 67], [64, 4, E], g => g.H.sword], [[50, 3, 52], [51, 3, -E]], [[45, 4, 48], [48, 4, -E]], [[37, 3, 38], [38, 3, -E]], [[28, 4, 33], [30, 4, -E]], [[16, 3, 18], [17, 3, -E]], [[5, 3, 10], [8, 3, -E]], [[1, 5, 5], [3, 5, E], g => g.H.sword], [[6, 4, 11], [8, 4, E], g => g.H.sword], [[27, 1, 33], [31, 1, E]], [[35, 0, 38], [37, 0, E]], [[81, 4, 88], [83, 4, E]]],
  hints: [[[60, 1, 63], 'A / D: run. W: jump, climb. S: duck', 'Stick: run. Up: jump, climb. Down: duck', g => g.flat], [[60, 1, 63], 'WASD: run. Mouse: look. Go east', 'Left: run. Right: look. Go east', g => !g.flat], [[64, 2, 65], 'Cracked tiles fall.'], [[61, 4, 70], 'A guard, east. The blade lies far west.', '', g => !g.H.sword], [[60, 4, 60], 'Space: jump, grab. W: climb', 'Jump: grab. Stick up: climb', g => !g.H.sword], [[54, 3, 57], 'Run + Space: leap', 'Run + Jump: leap'], [[50, 3, 52], 'Plates lift gates of their colour. Not for long!'], [[45, 4, 48], 'Violet gate, west. Run!', '', g => !g.H.sword], [[26, 4, 31], 'Red plates slam gates. Leap over!', '', g => !g.H.sword], [[5, 3, 7], 'The blade is below. S at the edge: hang', 'The blade is below. Stick down at the edge: hang', g => !g.H.sword && g.flat], [[5, 3, 7], 'The blade is below. C at the edge: hang', 'The blade is below. Duck at the edge: hang', g => !g.H.sword && !g.flat], [[11, 4, 12], 'Jump: loose tiles drop from below', '', g => g.H.sword && g.W.slabs.some(s => s.t < 0 && s.x < 26 && s.y > 14)], [[36, 7, 36], 'At the edge, face out. Space: swing up', 'At the edge, face out. Jump: swing up'], [[13, 2, 17], 'Hold Shift: step past spikes', 'Hold Use: step past spikes'], [[81, 4, 88], 'The gold plate, up west, opens the door.', '', g => !g.G.door.up]]
}), {
  song: 'halls', start: [13, 23, PI], tint: [0xb4d0bc, 0xa8c0b0], sky: 2.2, fog: [0x020605, 10, 40],
  keys: { a: [0, 5], e: [0, 7], h: [0, 10], m: [2, 10], u: [4, 10], K: [-4, 10, 1] },
  map: `
#############e##############
#########eeeeeeeee##########
#########eeeeeeeee##########
#########eeeeeeeee##########
#########eeeeeeeee##########
#############a##############
#############a##############
#############a##############
#############a########eeeee#
#eeee#hhhhhhhhhhhhhhh#eeeee#
#eeee#hhhhhhhhhhhhhhh#eeeee#
#eeee#KKKKKKKKKKKKKKK#eeeee#
##a###KKKKKKKKKKKKKKK###a###
#eeee#hhhhhhhhhhhhhhh###a###
#eeee#hhh#hhhhhhh#hhh#eeeee#
#eeeeahhhhhhhhhhhhhhhaeeeee#
#eeee#hhhhhhhhhhh#hhh#eeeee#
#eeee#hhh#hhhhhhhhhhm#eeeee#
#eeee#hhhhhhhhhuuhuuu#eeeee#
#############a##############
#############a##############
############eee#############
############eee#############
############eee#############
############eee#############
############################`,
  urns: [[12.2, 24.7, 0], [14.7, 24.7, 0], [6.3, 18.7, 0], [6.3, 9.3, 0], [20.7, 9.3, 0], [1.3, 18.7, 0], [22.3, 18.7, 0], [22.7, 18.7, 0], [9.3, 1.3, 0], [17.7, 1.3, 0]],
  gates: { a: [5, 15, 1, TEAL], b: [21, 15, 1, VIOLET], w: [2, 12, 0], c1: [13, 7, 0], c2: [13, 5, 0, RED] }, door: 13,
  plates: [[11, 15, { up: 'a', down: 'b' }], [15, 15, { up: 'b', down: 'a' }], [2, 9, { up: 'c1' }], [24, 9, { up: 'c2', t: 15 }]],
  traps: [[3, 10], [23, 10], [25, 10], [25, 8]], presses: [[24, 12, 0]],
  items: [[15, 18, 'life'], [26, 8, 'life'], [1, 9, 'heal'], [7, 9, 'heal'], [26, 17, 'bad']],
  foes: [['captain', 2, 15, E, [1, 13, 4, 18], 'w'], ['captain', 13, 1, 0, [9, 1, 17, 4], 'door']],
  cps: [[11, 13, 15, 18, [13, 17, PI]], [1, 9, 4, 11, [2, 11, PI]], [10, 3, 16, 4, [13, 4, PI]]],
  hints: [[12, 21, 14, 24, 'Level 2'], [10, 14, 16, 16, 'One plate opens, one shuts.'], [19, 16, 20, 17, 'Something glows above.'], [24, 9, 24, 9, 'Red gate closing. Run!'], [13, 8, 13, 9, 'Two gates. West, then east.', '', g => !g.G.c1.up || !g.G.c2.up]]
}, {
  song: 'deep', start: [2, 15, E], tint: [0xb8b4dc, 0xacaad0], sky: 2, fog: [0x03040c, 9, 38],
  keys: { a: [8, 13], e: [8, 14], s: [8, 18], X: [-6, 18, 0, 1], p: [4, 18], t: [6, 18] },
  map: `
##e######################
#eee#ssssptssssssssssss##
#eee#ssssppssssssssssss##
#eeeassssppssssssssssss##
#eee#ssssppssssssssssss##
#eee#ssssppssssssssssss##
#####ssssppsssssssssXXX##
####################XXX##
####################XXX##
####################XXX##
######ss############XXX##
######ss############XXX##
######XX############XXX##
######XX############sss##
#aaaXXssXXssXXssXXs#sss##
#aaaXXssXXssXXssXXsasss##
#aaaXXssXXssXXssXXs#sss##
#########################`,
  urns: [[1.3, 14.3, 8], [1.3, 16.7, 8], [20.3, 16.7, 8], [22.7, 1.3, 8], [5.3, 1.3, 8], [1.3, 5.7, 8]],
  gates: { run: [19, 15, 1], ward: [4, 3, 1] }, door: 2,
  plates: [[11, 15, { up: 'run', t: 3.6 }], [2, 4, { up: 'door' }]], pulses: [[21, 10, 8, 0], [21, 7, 8, 2.9]],
  items: [[6, 10, 'life'], [22, 14, 'heal'], [21, 1, 'heal'], [6, 6, 'heal']],
  foes: [['skel', 14, 3, E, [11, 1, 19, 6], 'ward', [9, 1, 10, 6]]],
  cps: [[10, 14, 11, 16, [10, 15, E]], [20, 13, 22, 16, [21, 15, PI]], [20, 1, 22, 5, [21, 3, -E]], [5, 1, 8, 6, [7, 3, -E]]],
  hints: [[1, 14, 3, 16, 'Level 3'], [6, 14, 7, 16, 'A ledge, north.'], [11, 15, 11, 15, 'Gate is closing. Leap!'], [20, 13, 22, 14, 'Stones come and go.'], [9, 1, 10, 6, 'Climb the north step.']]
}, {
  song: 'high', start: [2, 23, E], tint: [0xffdcae, 0xf0c49c], sky: 3, fog: [0x0a0508, 15, 62],
  keys: { a: [0, 6], h: [0, 9], m: [2, 9], u: [4, 9], X: [-14, 9, 0, 1] },
  map: `
####################h#####
#################hhhhhhh##
#################hhhhhhh##
#################hhhhhhh##
####################a#####
####################a#####
####################a#####
#######hhhhhhXXXXXhhhhhh##
#######hhhhhhXXXXXhhhhhh##
#######hhhhhhXXXXXhhhhhh##
#######hhhhhhXXXXXhhhhhh##
#######hhhhhhXXXXXhhhhhh##
#######hhhhhhXXXXXhhhhhh##
#######hhhhhhXXXXXhhhhhh##
#######hhhhhhXXXXXhhhhhh##
######################a###
#########aaaaaa#aaaaaaaa##
#########aaaaaaaaaaaaaaa##
#########aaaaaa#aaaaaaaa##
###########a##############
########uhhhhhh###########
#hhhXX##mhhhhhh###########
#hhhXXhh#hhhhhh###########
#hhhXXhhahhhhhh###########
#hhhXXhh#hhhhhh###########
#hhhXX###hhhhhh###########
##########################`,
  urns: [[1.3, 21.3, 0], [1.3, 25.7, 0], [14.7, 25.7, 0], [14.7, 20.3, 0], [9.3, 18.7, 0], [23.7, 18.7, 0], [7.3, 7.3, 0], [23.7, 7.3, 0], [7.3, 14.7, 0], [17.3, 1.3, 0], [23.7, 1.3, 0]],
  gates: { w: [11, 19, 0], d1: [20, 6, 0, VIOLET], d2: [20, 4, 0, TEAL] }, door: 20,
  plates: [[9, 9, { up: 'd1', twin: 1 }], [11, 12, { up: 'd2', twin: 1 }]], traps: [[8, 23], [21, 9]],
  items: [[8, 20, 'life'], [9, 16, 'heal'], [23, 18, 'heal'], [23, 13, 'heal']],
  foes: [['captain', 12, 22, -E, [9, 20, 14, 25], 'w'], ['captain', 20, 1, 0, [17, 1, 23, 3], 'door']],
  mirror: [15, 17], twin: [18, 7, 23, 14],
  cps: [[6, 22, 7, 24, [6, 23, E]], [9, 16, 12, 18, [11, 17, E]], [17, 16, 23, 18, [18, 17, E]], [18, 7, 23, 14, [22, 13, PI]], [18, 2, 22, 3, [20, 3, PI]]],
  hints: [[1, 21, 3, 25, 'Level 4'], [9, 16, 14, 18, 'Run + Space: leap into the glass', 'Run + Jump: leap into the glass', g => !g.split], [18, 7, 23, 14, 'It mirrors you. Walk it onto the plates.', '', g => !g.G.d1.up || !g.G.d2.up]]
}, {
  song: 'thief', start: [2, 16, E], tint: [0xc4c8a8, 0xb4b89c], sky: 2.2, fog: [0x050604, 10, 42],
  keys: { a: [0, 6], h: [0, 9], q: [-4, 6, 1], X: [-14, 9, 0, 1] },
  map: `
###################a####
################hhhhhhh#
################hhhhhhh#
################hhhhhhh#
################hhhhhhh#
###################a####
#hhhhh#hhhhhhhXXhhhhhhh#
#hhhhh#hhhhhhhXXhhhhhhh#
#hhhhhahhhhhhhXXhhhhhhh#
#hhhhh#hhhhhhhXXhhhhhhh#
####################a###
####################q###
####################q###
####################a###
#hhhh##########hhhhhhhh#
#hhhh##########hhhhhhhh#
#hhhhaaaaaaaaaahhhhhhhh#
#hhhh##########hhhhhhhh#
########################`,
  urns: [[1.3, 14.3, 0], [1.3, 17.7, 0], [22.7, 17.7, 0], [15.3, 14.3, 0], [22.7, 6.3, 0], [7.3, 6.3, 0], [7.3, 9.7, 0], [1.3, 9.7, 0], [16.3, 1.3, 0], [22.7, 1.3, 0]],
  gates: { cage: [6, 8, 1, 0xffc030], g1: [20, 13, 0], d1: [19, 5, 0, RED] }, door: 19,
  plates: [[9, 7, { up: 'cage' }], [2, 9, { up: 'd1', t: 14 }]], slabs: [[20, 12, 0], [20, 11, 0]], traps: [[13, 16], [18, 7]], presses: [[8, 16, 0], [11, 16, 1.1]],
  items: [[3, 7, 'life'], [22, 14, 'heal'], [13, 9, 'heal'], [1, 15, 'bad']], theft: { gate: 'cage', item: 0, from: [1, 6] },
  foes: [['guard', 19, 15, -E, [16, 14, 22, 17], 'g1'], ['captain', 19, 2, 0, [16, 1, 22, 4], 'door']],
  cps: [[14, 16, 14, 16, [14, 16, E]], [16, 6, 22, 9, [20, 9, PI]], [7, 6, 12, 9, [11, 8, -E]], [16, 2, 22, 4, [19, 4, PI]]],
  hints: [[1, 14, 3, 17, 'Level 5'], [16, 8, 17, 9, 'Gold, across the pit.', '', g => !g.G.cage.up], [2, 9, 2, 9, 'Red gate closing. Run east!']]
}, {
  song: 'deep', start: [3, 22, PI], tint: [0xd0b4ac, 0xbca49c], sky: 2.4, fog: [0x080304, 14, 50],
  keys: { a: [0, 6], h: [0, 9], m: [2, 9], u: [4, 9], X: [-16, 9, 0, 1] },
  map: `
##########h#######
########hhhhh#####
########hhhhh#####
########XXXXX#####
########XXXXX#####
########hhhhh#####
########hhhhh#####
########hhhhh#####
##########a#######
#####hhhhhhhhhhh##
#####hhhhhhhhhhh##
#####hhhhhhhhhhh##
#####hhhhhhhhhhh##
#####hhhhhhhhhhh##
##############h###
#uuuuXXuuXXuuhhhh#
#uuuuXXuuXXuuhhhh#
#uuu#########hhhh#
#mmm##############
#hhh##u###########
#hhhhhm###########
#hhhhh############
#hhhhh############
##################`,
  urns: [[1.3, 22.7, 0], [5.7, 22.7, 0], [16.7, 15.3, 0], [5.3, 9.3, 0], [15.7, 9.3, 0], [5.3, 13.7, 0], [8.3, 7.7, 0], [12.7, 7.7, 0], [8.3, 1.3, 0], [12.7, 1.3, 0]],
  gates: { ward: [10, 8, 0] }, door: 10, plates: [[12, 6, { up: 'door' }]], traps: [[7, 15], [12, 16]],
  items: [[6, 19, 'life'], [16, 17, 'heal'], [15, 13, 'heal'], [5, 21, 'bad']],
  foes: [['heavy', 10, 10, 0, [5, 9, 15, 13], 'ward']], ambush: { see: [8, 5, 12, 6], pit: [8, 3, 12, 4], at: [10, 1] },
  cps: [[1, 15, 3, 17, [2, 16, E]], [13, 15, 16, 17, [14, 16, PI]], [8, 6, 12, 7, [10, 7, PI]]],
  hints: [[1, 20, 4, 22, 'Level 6'], [8, 5, 12, 7, 'Leap for the door.', '', g => g.G.door.up]]
}, {
  song: 'spire', start: [6, 6, 0], tint: [0xb0c4dc, 0xa4b4cc], sky: 2.4, fog: [0x04070c, 16, 60],
  keys: { a: [0, 25], o: [0, 7], b: [2, 25], c: [4, 25], C: [4, 9], d: [6, 25], e: [8, 25], f: [10, 25], g: [12, 25], h: [14, 25], H: [14, 19], k: [-4, 25, 1] },
  map: `
################o####
#eeeeaaaaeee#aaaaaaa#
#eeeeaaaaeee#aaaaaaa#
#eeeeaaaaeee#aaaaaaa#
#ddaaaaaafff#aaaaaaa#
#aaaaaaaafff#aaaaaaa#
#ddaaaaaaggg#kkkkkkk#
#ccaaaaaaggg#kkkkkkk#
##C#aaaa#hhh#kkkkkkk#
#cccbbba#hhh#hhhkkkk#
#cccbbba#hhhHhhhkkkk#
#cccbbba#hhh#hhhkkkk#
#####################`,
  urns: [[1.3, 11.7, 4], [1.3, 9.3, 4], [4.7, 1.3, 8], [11.7, 11.7, 14], [9.3, 11.7, 14], [13.3, 9.3, 14], [13.3, 1.3, 0], [19.7, 1.3, 0]],
  gates: { g1: [2, 8, 0], g2: [12, 10, 1] }, door: 16, plates: [], traps: [[10, 6], [2, 4]],
  items: [[1, 1, 'feather'], [13, 11, 'feather'], [6, 11, 'heal'], [11, 1, 'heal'], [19, 2, 'heal'], [7, 1, 'heal']],
  foes: [['guard', 2, 10, E, [1, 9, 3, 11], 'g1'], ['captain', 10, 10, PI, [9, 8, 11, 11], 'g2'], ['captain', 16, 2, 0, [13, 1, 19, 5], 'door']],
  cps: [[1, 6, 2, 7, [2, 7, PI]], [1, 1, 4, 3, [2, 2, E]], [9, 1, 11, 3, [10, 2, 0]], [13, 9, 15, 11, [14, 10, PI]], [13, 1, 19, 5, [16, 5, PI]]],
  hints: [[4, 4, 7, 8, 'Level 7. Climb.'], [1, 1, 4, 3, 'Too far to leap. Drink, then leap east.', '', g => !(g.H.feather > 0)], [13, 9, 15, 11, 'Drink, then leap north.', '', g => !(g.H.feather > 0)]]
}, {
  song: 'high', start: [10, 22, PI], tint: [0xe4d4e8, 0xd0c0d8], sky: 2.8, fog: [0x07050a, 14, 56],
  keys: { a: [0, 6], h: [0, 9], X: [-14, 9, 0, 1] },
  map: `
##########a###########
########hhhhh#########
########hhhhh#########
##########a###########
#######hhhhhhh########
#######hhhhhhh########
#######hhhhhhh########
#######hhhhhhh########
##########a###########
#####hhhhhhhhhhh######
#####hhhhhhhhhhh######
#####hhhhhhhhhhh######
#####hhhhhhhhhhh######
#####hhhhhhhhhhh######
##########a###########
#hhhhh#hhhhhhh#hXXXXh#
#hhhhh#hhhhhhh#hXXXXh#
#hhhhhahhhhhhhahXXXXh#
#hhhhh#hhhhhhh#hXXXXh#
#hhhhh#hhhhhhh#hXXXXh#
##########a###########
########hhhhh#########
########hhhhh#########
######################`,
  urns: [[8.3, 22.7, 0], [12.7, 22.7, 0], [1.3, 15.3, 0], [1.3, 19.7, 0], [7.3, 15.3, 0], [13.7, 15.3, 0], [5.3, 9.3, 0], [15.7, 9.3, 0], [7.3, 4.3, 0], [13.7, 4.3, 0], [8.3, 1.3, 0]],
  gates: { e: [14, 17, 1, TEAL], hall: [10, 14, 0, VIOLET], back: [10, 8, 0], lock: [10, 3, 0, 0xffc030] }, door: 10,
  plates: [[20, 17, { up: 'hall' }], [12, 2, { up: 'lock', also: 'door', mouse: 1 }]], traps: [[10, 20]], pulses: [[17, 17, 0, 0], [19, 17, 0, .6]],
  items: [[1, 17, 'heal'], [20, 15, 'heal'], [5, 13, 'heal'], [15, 19, 'bad']],
  foes: [['captain', 3, 17, E, [1, 15, 5, 19], 'e'], ['heavy', 10, 10, 0, [5, 9, 15, 13], 'back']], mouse: [7, 4, 13, 6],
  cps: [[7, 15, 13, 19, [10, 18, PI]], [20, 15, 20, 19, [20, 17, -E]], [7, 9, 13, 13, [10, 13, PI], g => g.G.back.up]],
  hints: [[8, 21, 12, 22, 'Level 8'], [7, 15, 13, 19, 'West, then east, then north.', '', g => !g.G.hall.up]]
}, {
  song: 'odd', start: [10, 20, PI], tower: 1, banner: 0x5a2470, tint: [0xd8c4e4, 0xc4b0d0], sky: 2.5, fog: [0x05030c, 14, 60],
  keys: { a: [0, 6], h: [0, 9], s: [0, 11, 0, 0, 1], X: [-16, 11, 0, 1, 1] },
  map: `
##########a#############
######hhhhhhhhh#########
######hhhhhhhhh#########
######hhhhhhhhh#########
######hhhhhhhhh#########
##########a#############
######sssssssss#########
######sssssssss#########
#####XXXXXXXXXXX########
#####XXXXXXXXXXX########
#####XXXXXXXXXXX########
#####XXXXXXXXXXX########
#####XXXXXXXXXXX########
######sssssssss#########
#hhh##sssssssss#XXXXhh##
#hhhaasssssssssaXXXXhh##
#hhh##sssssssss#XXXXhh##
##########a#############
#######hhhhhhh##########
#######hhhhhhh##########
#######hhhhhhh##########
########################`,
  urns: [[7.3, 20.7, 0], [13.7, 20.7, 0], [6.3, 13.4, 0], [14.7, 16.7, 0], [1.3, 14.3, 0], [21.7, 14.3, 0], [6.3, 1.3, 0], [14.7, 1.3, 0]],
  gates: { w: [5, 15, 1, 0xff50c8] }, door: 10, plates: [], traps: [[4, 15]], pillars: [[7, 14], [13, 14], [7, 3], [13, 3]],
  ghosts: [[10, 12, 0], [10, 11, 0], [11, 11, 0], [12, 11, 0], [12, 10, 0], [12, 9, 0], [12, 8, 0], [16, 15, 0], [17, 15, 0], [18, 15, 0], [19, 15, 0]],
  items: [[2, 15, 'flip'], [21, 15, 'life'], [7, 6, 'cure'], [6, 16, 'cure'], [13, 6, 'heal'], [21, 16, 'heal'], [7, 18, 'heal']],
  foes: [['captain', 10, 14, 0, [6, 13, 14, 16], 'w'], ['guard', 8, 2, 0, [6, 1, 14, 4], 'door'], ['guard', 12, 2, 0, [6, 1, 14, 4], 'door']],
  cps: [[6, 13, 14, 16, [10, 16, PI], g => g.G.w.up], [6, 6, 14, 7, [10, 7, PI]]],
  hints: [[7, 18, 13, 20, 'Level 9'], [6, 13, 14, 16, 'No way over. Try the west vial.', '', g => g.G.w.up && !g.H.flip], [6, 13, 14, 16, 'Pink stones hold while you are upside down.', '', g => g.H.flip], [6, 6, 14, 7, 'Two of them. Keep both in sight.', '', g => !g.H.flip]]
}, {
  song: 'watch', start: [5, 22, PI], tower: 1, banner: 0x8a1828, tint: [0xe8ccb4, 0xd4b8a0], sky: 2.5, fog: [0x090503, 14, 60],
  keys: { a: [0, 6], k: [-4, 6, 1], h: [0, 10], X: [-14, 13, 0, 1, 1], s: [2, 13, 0, 0, 1], v: [4, 9], V: [4, 12] },
  map: `
####################v#####
################VVVVVVVVV#
################VVVVVVVVV#
################VVVVVVVVV#
################VVVVVVVVV#
################VVVVVVVVV#
####################v#####
#hhhhhhhhhh#XXXXssssssss##
#hhhhhhhhhh#XXXXssssssss##
#hhhhhhhhhhaXXXXssssssss##
#hhhhhhhhhh#XXXXssssssss##
#hhhhhhhhhh###############
#####a####################
#####k####################
#####k####################
#####a####################
#hhhhhhhhhh###############
#hhhhhhhhhh###############
#hhhhhhhhhh###############
#hhhhhhhhhh###############
#####a####################
###hhhhh##################
###hhhhh##################
##########################`,
  urns: [[3.3, 22.7, 0], [7.7, 22.7, 0], [1.3, 19.7, 0], [10.7, 19.7, 0], [10.7, 16.3, 0], [1.3, 7.3, 0], [10.7, 11.7, 0], [23.7, 10.7, 2], [16.3, 1.3, 4], [24.7, 1.3, 4]],
  gates: { n1: [5, 15, 0], n2: [11, 9, 1], up: [20, 6, 0, RED] }, door: 20, plates: [[22, 10, { up: 'up', t: 7 }]], slabs: [[5, 14, 0], [5, 13, 0]],
  pillars: [[3, 18], [8, 18], [3, 9], [8, 9], [18, 3], [22, 3]], ghosts: [[12, 9, 0], [12, 8, 0], [13, 8, 0], [14, 8, 0], [14, 9, 0], [15, 9, 0]],
  items: [[1, 7, 'flip'], [16, 8, 'cure'], [23, 8, 'life'], [10, 7, 'cure'], [1, 11, 'heal'], [1, 16, 'heal'], [17, 10, 'heal'], [24, 5, 'heal']],
  foes: [['guard', 3, 16, 0, [1, 16, 10, 19], 'n1'], ['guard', 8, 16, 0, [1, 16, 10, 19], 'n1'], ['captain', 4, 8, 0, [1, 7, 10, 11], 'n2'], ['guard', 7, 8, 0, [1, 7, 10, 11], 'n2'], ['captain', 18, 1, 0, [16, 1, 24, 5], 'door'], ['captain', 22, 1, 0, [16, 1, 24, 5], 'door'], ['guard', 20, 2, 0, [16, 1, 24, 5], 'door']],
  cps: [[4, 16, 6, 17, [5, 17, PI], g => g.G.n1.up], [1, 7, 10, 11, [6, 11, PI], g => g.G.n2.up], [16, 7, 23, 10, [18, 9, PI]]],
  hints: [[3, 21, 7, 22, 'Level 10. The barracks.'], [1, 7, 10, 11, 'A strange vial, north-west.', '', g => g.G.n2.up && !g.H.flip], [16, 7, 23, 10, 'The antidote is blue.', '', g => g.H.flip], [16, 7, 23, 10, 'Press, then climb the north step.', '', g => !g.H.flip && !g.G.up.up]]
}, {
  song: 'odd', start: [11, 27, PI], tower: 1, banner: 0x1f5f6a, tint: [0xb8d0dc, 0xa8bccc], sky: 2.4, fog: [0x03060c, 14, 60],
  keys: { a: [0, 6], h: [0, 9], s: [0, 11, 0, 0, 1], X: [-16, 11, 0, 1, 1] },
  map: `
###########h############
######hhhhhhhhhhh#######
######hhhhhhhhhhh#######
######hhhhhhhhhhh#######
######hhhhhhhhhhh#######
######hhhhhhhhhhh#######
###########a############
####sssssssssssssss#####
####XXXXXXXXXXXXXXX#####
####XXXXXXXXXXXXXXX#####
####XXXXXXXXXXXXXXX#####
####XXXXXXXXXXXXXXX#####
####XXXXXXsssXXXXXX#####
####XXXXXXsssXXXXXX#####
####XXXXXXXXXXXXXXX#####
####XXXXXXXXXXXXXXX#####
####XXXXXXXXXXXXXXX#####
####XXXXXXXXXXXXXXX#####
####sssssssssssssss#####
###########a############
#hhh##hhhhhhhhhhh##hhh##
#hhh##hhhhhhhhhhh##hhh##
#hhhaahhhhhhhhhhhaahhh##
#hhh##hhhhhhhhhhh##hhh##
#hhh##hhhhhhhhhhh##hhh##
###########a############
#########hhhhh##########
#########hhhhh##########
########################`,
  urns: [[9.3, 27.7, 0], [13.7, 27.7, 0], [6.3, 24.7, 0], [16.7, 24.7, 0], [1.3, 20.3, 0], [21.7, 20.3, 0], [4.4, 18.7, 0], [18.6, 7.3, 0], [6.3, 1.3, 0], [16.7, 1.3, 0]],
  gates: { e: [17, 22, 1, TEAL], n: [11, 19, 0, 0xffc030] }, door: 11, plates: [[21, 22, { up: 'n' }]], traps: [[5, 22], [11, 25]], presses: [[18, 22, .4]],
  pillars: [[8, 21], [14, 21], [8, 23], [14, 23], [8, 3], [14, 3]],
  ghosts: [[11, 17, 0], [11, 16, 0], [12, 16, 0], [12, 15, 0], [12, 14, 0], [9, 15, 0, 1], [9, 16, 0, 1], [10, 11, 0, 1], [9, 11, 0, 1], [9, 10, 0, 1], [9, 9, 0, 1], [9, 8, 0, 1], [12, 11, 0], [13, 11, 0]],
  items: [[2, 22, 'flip'], [10, 12, 'cure'], [4, 18, 'cure'], [18, 18, 'heal'], [13, 26, 'heal'], [20, 24, 'life'], [2, 24, 'heal'], [20, 20, 'heal'], [18, 7, 'heal'], [5, 7, 'heal'], [2, 20, 'bad']],
  foes: [['captain', 11, 21, 0, [6, 20, 16, 24], 'e'], ['guard', 7, 22, E, [6, 20, 16, 24], 'e'], ['guard', 15, 22, -E, [6, 20, 16, 24], 'e'], ['heavy', 9, 2, 0, [6, 1, 16, 5], 'door'], ['captain', 13, 2, 0, [6, 1, 16, 5], 'door']],
  cps: [[6, 20, 16, 24, [11, 23, PI], g => g.G.e.up], [4, 18, 18, 18, [11, 18, PI]], [10, 12, 12, 13, [11, 13, PI], g => !g.H.flip], [4, 7, 18, 7, [11, 7, PI]]],
  hints: [[9, 26, 13, 27, 'Level 11'], [6, 20, 16, 24, 'Gold gate: press the plate, east.', '', g => g.G.e.up && !g.G.n.up], [4, 18, 18, 18, 'Pink needs you upside down. The vial is west.', '', g => !g.H.flip], [10, 12, 12, 13, 'Take the antidote, then the blue stones.', '', g => g.H.flip], [10, 12, 12, 13, 'Blue stones, north.', '', g => !g.H.flip], [4, 7, 18, 7, 'Iron and speed. Slip the heavy one.']]
}, {
  song: 'last', start: [2, 27, E], tower: 1, banner: 0x6a1430, tint: [0xe4d0d8, 0xd0bcc4], sky: 2.6, fog: [0x070309, 15, 62],
  keys: { a: [0, 6], k: [-4, 6, 1], e: [.3, 9], d: [.3, 12], h: [0, 12], s: [0, 13, 0, 0, 1], X: [-18, 13, 0, 1, 1] },
  map: `
##########e##########
#####ddddddddddd#####
#####ddddddddddd#####
#####hhhhhhhhhhh#####
#####hhhhhhhhhhh#####
#####hhhhhhhhhhh#####
#####hhhhhhhhhhh#####
#####hhhhhhhhhhh#####
##########a##########
#######sssssss#######
####XXXXXXXXXXXXX####
####XXXXXXXXXXXXX####
####XXXXXXXXXXXXX####
####XXXXXXXXXXXXX####
####XXXXXXXXXXXXX####
####XXXXXXXXXXXXX####
####XXXXXXXXXXXXX####
####sssssssssssss####
####sssssssssssss####
####sssssssssssss####
####sssssssssssss####
####sssssssssssss####
##########a##########
##########k##########
##########k##########
##########a##########
#hhhh###hhhhhh#######
#hhhhaaahhhhhh#######
#hhhh###hhhhhh#######
#####################`,
  urns: [[1.3, 26.3, 0], [1.3, 28.7, 0], [13.7, 28.7, 0], [4.4, 21.7, 0], [16.6, 21.7, 0], [7.3, 9.3, 0], [13.7, 9.3, 0], [5.3, 7.7, 0], [15.7, 7.7, 0]],
  gates: {}, door: 10, plates: [], slabs: [[10, 24, 0], [10, 23, 0]], traps: [[9, 27]], presses: [[5, 27, 0], [7, 27, 1.1]],
  pillars: [[5, 18], [15, 18], [5, 20], [15, 20], [6, 4], [14, 4], [6, 6], [14, 6]], throne: [10, 2], bridge: [10, 16, 10, 0],
  items: [[13, 26, 'heal'], [4, 21, 'heal'], [8, 9, 'heal'], [12, 9, 'heal']],
  foes: [['shade', 10, 18, 0, [4, 17, 16, 21], 'door'], ['king', 10, 3, 0, [5, 1, 15, 7], 'door']], shade: [4, 17, 16, 21], king: [5, 3, 15, 7], whole: [10, 18, PI],
  cps: [[4, 20, 16, 21, [10, 21, PI], g => !g.tale.whole], [7, 9, 13, 9, [10, 9, PI]]],
  hints: [[1, 26, 4, 28, 'Level 12. The throne.'], [4, 17, 16, 21, 'Cross the light.', '', g => g.tale.whole], [7, 9, 13, 9, 'Drink. He is waiting.']]
}];
