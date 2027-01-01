import { pose, span } from './gait.js';
// How people move. Steps come from gait.js, moves from fight.js. Two poses of the dead are kept here as keys
// name: [keys a second, loops, keys]
const DATA = {
  flat: [12, 0, "N{QnN{L7N{N{B~NxNxMWNvN{NqN{N{N$O^[kKuN{N{N&N:A]LRN{N{AZO=OGP.N{N{NqN{N{=VNRN[arN{N{NqN{N{"],
  spiked: [12, 0, "N{Z}N{O?N{N{OjMiO&Y9MaO^WTN{N{HkO8OtHkN{N{<gM]N)J$N{N{P]NwOQc6N{N{I3N{N{?hNWNVTRN{N{XcN{N{"]
};
const { sin, cos, PI, min, max, floor } = Math, ease = k => (k = max(0, min(1, k)), k * k * (3 - 2 * k)), DIM = 59, code = c => c - (c > 92 ? 36 : 35);
// A pose: hip x y z, then fourteen turns, one a bone, parent first
export const BONES = ['hip', 'tor', 'ch', 'hd', 'la', 'lf', 'ra', 'rf', 'lt', 'ls', 'lo', 'rt', 'rs', 'ro'], CLIP = {};
for (const k in DATA) { const [fps, loop, s] = DATA[k], n = s.length / 90, v = (f, i) => (code(s.charCodeAt(f * 90 + i * 2)) * 91 + code(s.charCodeAt(f * 90 + i * 2 + 1))) / 2000 - 2, keys = [];
  for (let f = 0; f < n; f++) { const a = new Float32Array(DIM); for (let i = 0; i < 3; i++) a[i] = v(f, i); for (let b = 0; b < 14; b++) { const o = 3 + b * 4, [x, y, z] = [v(f, 3 + b * 3), v(f, 4 + b * 3), v(f, 5 + b * 3)]; let w = Math.sqrt(max(0, 1 - x * x - y * y - z * z)), g = 1; const p = keys[f - 1]; if (p && p[o] * x + p[o + 1] * y + p[o + 2] * z + p[o + 3] * w < 0) g = -1; a.set([x * g, y * g, z * g, w * g], o) } keys.push(a) } CLIP[k] = { fps, loop, n, keys, len: (loop ? n : n - 1) / fps } }
const unit = a => { for (let o = 3; o < DIM; o += 4) { const l = Math.hypot(a[o], a[o + 1], a[o + 2], a[o + 3]) || 1; for (let i = 0; i < 4; i++) a[o + i] /= l } return a };
// Smooth curve through the keys. t in seconds
export function sample(name, t, a = new Float32Array(DIM)) { const c = CLIP[name], x = c.loop ? ((t * c.fps) % c.n + c.n) % c.n : max(0, min(c.n - 1, t * c.fps)), i = floor(x), u = x - i, u2 = u * u, u3 = u2 * u, W = [(-u3 + 2 * u2 - u) / 2, (3 * u3 - 5 * u2 + 2) / 2, (-3 * u3 + 4 * u2 + u) / 2, (u3 - u2) / 2], at = k => c.keys[c.loop ? (k % c.n + c.n) % c.n : max(0, min(c.n - 1, k))], K = [at(i - 1), at(i), at(i + 1), at(i + 2)], r = K[1]; a.fill(0);
  for (let j = 0; j < 4; j++) { const k = K[j], w = W[j]; for (let m = 0; m < 3; m++) a[m] += w * k[m]; for (let o = 3; o < DIM; o += 4) { const s = k[o] * r[o] + k[o + 1] * r[o + 1] + k[o + 2] * r[o + 2] + k[o + 3] * r[o + 3] < 0 ? -w : w; for (let m = 0; m < 4; m++) a[o + m] += s * k[o + m] } } return unit(a) }
export function mix(a, b, w) { if (w <= 0) return a; for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * w; for (let o = 3; o < DIM; o += 4) { const s = a[o] * b[o] + a[o + 1] * b[o + 1] + a[o + 2] * b[o + 2] + a[o + 3] * b[o + 3] < 0 ? -1 : 1; for (let m = 0; m < 4; m++) a[o + m] += (b[o + m] * s - a[o + m]) * w } return unit(a) }
// Gait: p from 0 to 1, the right foot lands at 0
const swap = [0, 1, 2, 3, 6, 7, 4, 5, 11, 12, 13, 8, 9, 10], flip = a => { const o = new Float32Array(DIM); o[0] = -a[0]; o[1] = a[1]; o[2] = a[2]; for (let b = 0; b < 14; b++) { const i = 3 + b * 4, j = 3 + swap[b] * 4; o[i] = a[j]; o[i + 1] = -a[j + 1]; o[i + 2] = -a[j + 2]; o[i + 3] = a[j + 3] } return o };
// go: from where he looks, 0 ahead, PI behind. A stride is two steps
export const kindOf = (go, v) => Math.abs(go) > 1.5 ? 'back' : 'run', setOf = (k, low) => k === 'back' ? 'back' : low > .5 ? 'low' : 'go', stride = (k, v, low) => span(v, setOf(k, low)), legs = (k, p, v, low, free, easy) => pose(p, v, setOf(k, low), free, easy);
// The same move led by the other foot
export const mirror = k => CLIP[k + '2'] = { ...CLIP[k], keys: CLIP[k].keys.map(flip) };
// Tilt of the blade from upright, in twelfths of a second through each move
export const tilt = () => 1.3, bare = (s, t) => s === 'draw' && t < .12 || s === 'pick' && t < .5 || s === 'away' && t > .33;
// Which move now, and how far into it
const A = { s: 'stand', t: 0, m: '', p: 0, odd: false }, TAIL = new Set(['soft', 'settle', 'bow', 'land', 'hard', 'away', 'pick', 'drink', 'stop', 'brake', 'turn', 'probe', 'probe2', 'probeb', 'probeb2']);
// Moves that start from a step have a left and a right version: the foot that is landing goes first
const ODD = new Set(['brake', 'stop', 'leap', 'settle']), lead = A => A.s === 'gait' ? A.p > .25 && A.p < .75 : A.odd;
export function frameOf(H, dt) {
  const m = H.st === 'dead' ? 'dead' : H.mode, T = H.t, fresh = m !== A.m, _ = A.top = '', on = (s, t = T) => { if (s !== A.s && ODD.has(s)) A.odd = lead(A); else if (!ODD.has(s) && s !== 'gait') A.odd = false; A.s = s; A.t = t }, run = s => { if (A.s === s) A.t += dt; else on(s, 0) }; A.m = m;
  if (m === 'dead') H.how === 'pierced' ? on('spiked') : on('flat');
  else if (m === 'gather') on('gather', CLIP.gather.len * T / H.dur);
  else if (H.skid && (m === 'go' || m === 'stand')) { if (A.s === 'brake') A.t = Math.min(A.t + dt, .40); else on('brake', 0) }
  else if (m === 'stand') { if (H.low) run('crouch'); else if (A.s === 'fly') on('bow', 0); else if (A.s === 'up' || A.s === 'fall') on('soft', 0); else if (A.s === 'leap') on('settle', .04); else if (fresh && A.s === 'gait' && A.v > 2.2) on('stop', .1); else if (TAIL.has(A.s)) { A.t += dt; if (A.t > CLIP[A.s].len) on('stand', 0) } else run(H.wary ? 'wary' : 'stand') }
  else if (m === 'go' || m === 'leave') { if (A.s !== 'gait') { A.p = A.s === 'leap' || A.s === 'settle' ? A.odd ? .52 : .02 : A.s === 'brake' || A.s === 'stop' ? A.odd ? 0 : .5 : .42; A.s = 'gait' } A.v = H.v; const p0 = A.p; A.p = (p0 + H.v * dt / stride(kindOf(H.go || 0, H.v), H.v, H.low)) % 1; A.t = A.p; if (A.p < p0 || p0 < .5 && A.p >= .5) H.foot = true }
  else if (m === 'leap') { const s = H.fly.run ? 'leap' : 'fly'; on(s, Math.min(1, T / H.fly.dur) * CLIP[s].len) }
  else if (m === 'land') { const s = H.dur > 1 ? 'hard' : 'land'; if (T > CLIP[s].len) run('stand'); else on(s) } else if (m === 'bow') on('bow'); else if (m === 'turn') on('turn'); else if (m === 'probe') on((H.rev ? 'probeb' : 'probe') + (H.odd ? '2' : '')); else if (m === 'off') on(H.rev ? 'probeb' : 'off', (H.rev ? .5 : CLIP.off.len) * min(1, T / H.dur)); else if (m === 'dip') on('dip', CLIP.dip.len * T / H.dur); else if (m === 'rise' || m === 'hop') on('up'); else if (m === 'hang') on(H.l.wall ? 'still' : 'hang'); else if (m === 'climb') on('climb', H.k * CLIP.climb.len); else if (m === 'down') on('down', T / H.dur * CLIP.down.len);
  else if (m === 'take') on(H.dur > 1.9 ? 'pick' : 'drink');
  else if (m === 'tread') on('tread', (H.rev ? 1 - Math.min(1, T / H.dur) : T / H.dur) * CLIP.tread.len);
  else if (m === 'duel') { if (H.stun > 0) on('hurt', .36 - H.stun); else if (H.dodge > 0) on('dodge', .46 - H.dodge); else if (H.deflect > 0) on('parry', .36 - H.deflect); else if (H.act) on('strike', H.act.t); else if (H.jar > 0) on('jar', .26 - H.jar); else if (H.out > 0) on('draw', .36 - H.out); else run(H.block ? 'block' : 'ready') }
  else on(m); return A; // fall, away
}
