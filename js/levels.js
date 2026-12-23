// Cells are 2 m. key: [floor, ceiling, spikes, bottomless]. Yaw: 0 south, PI/2 east
// gates: id: [x, z, along x, colour]. plates: [x, z, { up, down, t seconds, twin: pressed by the Shadow }]
// foes: [kind, x, z, yaw, area, gate it opens, area below]. cps, hints: zone first; optional test g => bool
const PI = Math.PI, E = PI / 2, TEAL = 0x30d0b0, VIOLET = 0xb060ff, RED = 0xff5040;
export const LEVELS = [{
  song: 'play', start: [2, 2, E],
  keys: { a: [0, 5], s: [0, 9], c: [4, 9], B: [2, 9], q: [-3, 5], k: [-4, 5, 1], K: [0, 9, 1] },
  map: `
###########c############
#cccssccc#ccc###########
#cccssccccccccccccccccc#
#cccssccc#ccc#####ccccc#
####a#############ccccc#
####a#############ccccc#
##aaaaaa#####aaaa#ccccc#
##aaaaaaaaaaaaaaa#ccccc#
##aaaaaa#####aaaa#ccccc#
##aaaaaa#####aaaa##c####
##q###########k####K####
##q###########k####K####
##a###########a####c####
#aaa##########a####c####
#aaa#########ssssBccc###
#aaa#########ssssBccc###
#aaa#########ssssBccc###
########################`,
  lamps: [[2,1,0,-1],[1,3,-1,0],[7,1,0,-1],[10,1,-1,0],[12,3,0,1],[4,4,-1,0],[2,6,0,-1],[6,6,0,-1],[3,9,0,1],[7,9,1,0],[10,7,0,-1],[13,6,0,-1],[16,9,1,0],[2,13,-1,0],[1,15,-1,0],[3,16,0,1],[14,12,-1,0],[13,15,-1,0],[15,14,0,-1],[16,16,0,1],[19,16,0,1],[20,14,1,0],[19,13,1,0],[18,5,-1,0],[22,3,1,0],[22,7,1,0],[20,2,0,-1],[15,2,0,-1],[14,2,0,1]],
  urns: [[1.2, 1.2, 4], [7.7, 1.25, 4], [2.2, 9.7, 0], [7.7, 6.2, 0], [7.4, 6.3, 0], [13.2, 9.7, 0], [1.25, 16.7, 0], [3.7, 13.3, 0], [13.3, 16.7, 0], [22.7, 8.7, 4], [18.3, 8.7, 4], [12.7, 1.3, 4]],
  gates: { run: [14, 13, 0], back: [9, 2, 1], ward: [17, 2, 1] }, door: 11,
  plates: [[15, 8, { up: 'run', t: 3 }], [15, 15, { up: 'run', t: 3 }], [10, 1, { up: 'back' }], [7, 2, { up: 'door' }]],
  slabs: [[4, 2, 4], [5, 2, 4], [2, 10, 0], [2, 11, 0], [19, 10, 4], [19, 11, 4]], traps: [[4, 5], [16, 7], [14, 2]], presses: [[9, 7, 0], [11, 7, 1.1]],
  items: [[2, 15, 'sword'], [2, 10, 'bad'], [13, 9, 'heal'], [20, 15, 'bad'], [12, 3, 'heal']],
  foes: [['guard', 20, 4, PI, [18, 2, 22, 8], 'ward']],
  cps: [[1, 13, 3, 15, [2, 14, PI], g => g.H.sword], [2, 6, 7, 9, [5, 8, E], g => g.first], [13, 14, 16, 16, [14, 15, E]], [10, 1, 13, 3, [12, 2, -E]]],
  hints: [[1, 1, 3, 3, 'WASD: run. Mouse: look. Space: jump', 'Left: run. Right: look', g => g.spent < 6], [4, 4, 4, 4, 'Hold Shift: step past spikes', 'Hold Use: step past spikes'], [7, 7, 8, 7, 'Presses. Time it.'], [2, 8, 2, 9, 'Run + Space: leap', 'Run + Jump: leap', g => !g.H.sword], [15, 8, 15, 8, 'Gate is closing. Run south!'], [13, 14, 16, 16, 'Space: jump, grab. W: climb', 'Jump: grab. Stick up: climb'], [10, 1, 12, 3, 'The last plate is west.', '', g => g.G.door.o < .1]]
}, {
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
}];
