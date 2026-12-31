// Level 1. A row is a storey, a letter a tile. [tile, storey] everywhere below
// # stone, space open air, _ floor, P pier, L loose tile, ^ spikes, d rubble, o potion, S blade
export const MAP = `
#    Po___P ###################   _____PP________PP______ __   _____##
P    ######dP ##########  P__PP___PLL###################P ##___P #####
P    ########_P^__L_P__Pdd######PoP__###############_o_LPd######dPL__#
P    P_____LL_  _P__            __PLLP__      _______ P____P  ####_ ############_        #
P  __P___PP__#  ####_____L______P_P  ###___L__P__#### ######__P__P__P_P________PP________#
#_S_dP #######^ ######### #######LP__P_####  ########^^
#  __PdP ###### ######### #######_Po_  ####  
#  #####dPP___P^P__PP__P   #########P  ####   
#^^#####################__d##########^^PP_P_d_`.split('\n').slice(1);
export const START = [61, 1, 1], TITLE = [61, 1], DROP = 1;
export const TORCH = [[8, 0], [44, 0], [46, 0], [52, 0], [54, 0], [28, 1], [32, 1], [33, 1], [61, 1], [62, 1], [17, 2], [22, 2], [35, 2], [53, 2], [67, 2], [9, 3], [18, 3], [38, 3], [51, 3], [58, 3], [7, 4], [8, 4], [21, 4], [23, 4], [31, 4], [41, 4], [42, 4], [48, 4], [61, 4], [64, 4], [74, 4], [76, 4], [83, 4], [87, 4], [3, 5], [36, 5], [4, 6], [36, 6], [12, 7], [13, 7], [18, 7], [22, 7], [25, 8], [41, 8]], BONES = [[3, 5]], EXIT = [85, 4];
// Gates close the east edge of their tile. Plates: up opens for t seconds, also opens a second one, down slams
export const GATES = { g1: [49, 3], g2: [39, 3], g3: [19, 3], g4: [55, 0], g5: [59, 0] };
export const PLATES = [[46, 3, { up: 'g1', t: 7 }], [52, 3, { up: 'g1', t: 7 }], [32, 3, { up: 'g2', t: 9 }], [45, 4, { up: 'g2', t: 10 }], [13, 3, { up: 'g3', t: 8 }], [27, 4, { up: 'g3', t: 9 }], [24, 4, { down: 'g3' }], [52, 0, { down: 'g5' }], [54, 0, { up: 'g4', also: 'g5', t: 7 }], [56, 0, { up: 'g5', t: 7 }], [80, 3, { up: 'exit' }]];
// Guards: tile, storey, facing, first and last tile they hold
export const GUARDS = [[47, 0, -1, 41, 51], [78, 4, -1, 69, 87]];
// Checkpoints: first tile, storey, last tile, back to [tile, storey, facing], needs the blade (1), must lack it (0)
export const SAVES = [[60, 4, 67, [62, 4, -1], 0], [60, 4, 67, [64, 4, 1], 1], [50, 3, 52, [51, 3, -1]], [45, 4, 48, [48, 4, -1]], [37, 3, 38, [38, 3, -1]], [28, 4, 33, [30, 4, -1]], [16, 3, 18, [17, 3, -1]], [5, 3, 10, [8, 3, -1]], [1, 5, 5, [3, 5, 1], 1], [3, 4, 11, [8, 4, 1], 1], [27, 1, 33, [31, 1, 1]], [35, 0, 38, [37, 0, 1]], [81, 4, 88, [83, 4, 1]]];
