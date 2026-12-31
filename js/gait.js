import { AT } from './body.js';
// Walk, jog and run, worked out for any speed. A planted foot rolls over heel, sole and toes; the free leg swings by its joints; pelvis, ribs and arms answer it. Left and right are the same
const { sin, cos, atan2, hypot, sqrt, acos, min, max, PI } = Math, TAU = PI * 2, R = PI / 180, THIGH = -AT[9][1], SHIN = -AT[10][1], SOLE = .068, BALL = .13, HEEL = .055, U = [0, .35, .72, 1];
// Each column is one speed, in m/s; angles in degrees. Between columns everything blends
const V = [.3, 1.5, 3, 5.2], K = {
  len: [.62, 1.40, 2.16, 3.34], // ground covered by two steps
  duty: [.64, .57, .36, .235], // share of it a foot stays down
  fore: [.17, .42, .35, .335], // where the ball of the foot lands, ahead of the hip
  hip: [.900, .888, .862, .862], bob: [-.006, -.016, .030, .032], sway: [.022, .022, .012, .008], wide: [.085, .084, .070, .060],
  toe: [8, 21, 5, 4], flat: [.16, .15, .12, .12], heel: [.68, .56, .42, .36], push: [34, 52, 52, 58], // toes up at landing, sole down, heel up, how far
  t1: [4, 5, 7, 14], t2: [14, 27, 38, 54], k1: [38, 60, 82, 106], k2: [22, 27, 48, 72], a1: [-2, -2, -8, -12], a2: [2, 3, 2, 2], // free leg: thigh, knee, ankle at a third and at two thirds
  turn: [2, 5, 5, 7], list: [1.5, 4, 4, 4.5], tip: [1, 2, 5, 8], lean: [1, 3, 8, 13], twist: [2, 7, 10, 14], // pelvis round, down and forward; back forward, ribs round
  arm: [8, 22, 30, 43], rest: [2, 0, -11, -17], bend: [12, 20, 78, 92], pump: [3, 9, 9, 13], out: [9, 11, 15, 19], into: [2, 0, 3, 6] };
const at = (k, v) => { const a = K[k]; let i = 0; while (i < 2 && v > V[i + 1]) i++; const u = max(0, min(1, (v - V[i]) / (V[i + 1] - V[i]))), s = j => (a[j + 1] - a[j]) / (V[j + 1] - V[j]), h = V[i + 1] - V[i], m = j => j < 1 || j > 2 || s(j - 1) * s(j) <= 0 ? j < 1 || j > 2 ? s(min(2, max(0, j - (j > 2)))) : 0 : 2 * s(j - 1) * s(j) / (s(j - 1) + s(j)), u2 = u * u, u3 = u2 * u; return a[i] * (2 * u3 - 3 * u2 + 1) + a[i + 1] * (3 * u2 - 2 * u3) + h * (m(i) * (u3 - 2 * u2 + u) + m(i + 1) * (u3 - u2)) };
export const span = v => at('len', v);
const ease = k => (k = max(0, min(1, k)), k * k * (3 - 2 * k)), mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], inv = q => [-q[0], -q[1], -q[2], q[3]], rx = a => [sin(a / 2), 0, 0, cos(a / 2)], ry = a => [0, sin(a / 2), 0, cos(a / 2)], rz = a => [0, 0, sin(a / 2), cos(a / 2)], go = (q, [x, y, z]) => { const p = mul(mul(q, [x, y, z, 0]), inv(q)); return [p[0], p[1], p[2]] };
const memo = new Map(), look = v => { const k = Math.round(max(V[0], min(V[3], v)) * 50); let o = memo.get(k); if (!o) { o = {}; for (const n in K) o[n] = at(n, k / 50); memo.set(k, o) } return o };
// The body over the legs. The hip is lowest over the foot in a run, highest in a walk
const body = (p, P) => { const mid = P.duty / 2, c = cos(TAU * p), q = mul(ry(P.turn * R * c), mul(rx(P.tip * R), rz(-P.list * R * sin(TAU * (p + .10))))); return { q, h: [-P.sway * cos(TAU * (p - mid)), P.hip - P.bob * cos(2 * TAU * (p - mid)), 0], c } };
// One leg. m: 1 left, -1 right. s: share of the cycle since it landed
const planted = (s, m, P, B) => { const k = s / P.duty, up = P.toe * R * (1 - ease(k / P.flat)), dn = P.push * R * max(0, (k - P.heel) / (1 - P.heel)) ** 1.7, z = P.fore - s * P.len, a = dn - up; // sole angle, toes down positive
  const [y, f] = a >= 0 ? [SOLE * cos(a) + BALL * sin(a), z - BALL * cos(a) + SOLE * sin(a)] : [SOLE * cos(a) - HEEL * sin(a), z - BALL - HEEL + HEEL * cos(a) + SOLE * sin(a)], H = go(B.q, [m * AT[8][0], 0, 0]).map((x, i) => x + B.h[i]), b = atan2(m * P.wide - H[0], H[1] - y), Y = hypot(m * P.wide - H[0], H[1] - y), F = f - H[2], d = min(THIGH + SHIN - .0015, hypot(Y, F)), kn = PI - acos((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN)), t = atan2(F, Y) + acos(max(-1, min(1, (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d)))); return [t, kn, a + t - kn, b] };
const leg = (s, m, P, B, p) => { if (s < P.duty) return planted(s, m, P, B); const e = .004, w = 1 - P.duty, u = (s - P.duty) / w, to = (s0, d) => planted(s0, m, P, body((p + (s0 - s) + d + 2) % 1, P)), a = to(P.duty, 0), a0 = planted(P.duty - e, m, P, body((p + P.duty - e - s + 2) % 1, P)), b = to(0, 1), b1 = planted(e, m, P, body((p + 1 + e - s + 2) % 1, P));
  const mids = [[P.t1, P.t2], [P.k1, P.k2], [P.a1, P.a2]], out = [0, 1, 2].map(j => { const X = [a[j], mids[j][0] * R, mids[j][1] * R, b[j]], S = i => (X[i + 1] - X[i]) / (U[i + 1] - U[i]), lim = (q, s) => max(-abs3(s), min(abs3(s), q)), M = [lim((a[j] - a0[j]) / e * w, S(0)), 0, 0, lim((b1[j] - b[j]) / e * w, S(2))]; for (const i of [1, 2]) { const h0 = U[i] - U[i - 1], h1 = U[i + 1] - U[i]; M[i] = (S(i - 1) * h1 + S(i) * h0) / (h0 + h1) } let i = 0; while (i < 2 && u > U[i + 1]) i++; const h = U[i + 1] - U[i], x = (u - U[i]) / h, x2 = x * x, x3 = x2 * x; return X[i] * (2 * x3 - 3 * x2 + 1) + X[i + 1] * (3 * x2 - 2 * x3) + h * (M[i] * (x3 - 2 * x2 + x) + M[i + 1] * (x3 - x2)) });
  out[1] = max(.03, out[1]); return [...out, a[3] + (b[3] - a[3]) * ease(u) + m * .02 * sin(PI * u)] }, abs3 = s => 3 * Math.abs(s);
// p: 0 to 1, the right foot lands at 0, the left at a half. on: which foot is down
export function pose(p, v) {
  p = (p % 1 + 1) % 1; const P = look(v), B = body(p, P), o = new Float32Array(59), put = (i, q) => o.set(q, 3 + i * 4), c = B.c, ribs = mul(ry(-P.twist * R * cos(TAU * (p - .02))), mul(rx(P.lean * R), rz(P.list * .35 * R * sin(TAU * (p + .10))))), waist = mul(ry(P.turn * .1 * R * c), rx((P.tip + P.lean) / 2 * R));
  o[0] = B.h[0] / .6; o[1] = B.h[1]; o[2] = B.h[2]; put(0, B.q); put(1, mul(inv(B.q), waist)); put(2, mul(inv(waist), ribs)); put(3, mul(inv(ribs), mul(ry(P.twist * -.08 * R * c), rx(P.lean * .22 * R))));
  for (const [m, s, a, t] of [[1, (p + .5) % 1, 4, 8], [-1, p, 6, 11]]) {
    const [th, kn, an, b] = leg(s, m, P, B, p), up = mul(rz(b), rx(-th)); put(t, mul(inv(B.q), up)); put(t + 1, rx(kn)); put(t + 2, mul(inv(mul(up, rx(kn))), mul(ry(m * .09), rx(an - th + kn))));
    // The arm goes with the other leg: furthest back just after its own foot lands
    const w = -cos(TAU * (s - .04)), fw = (P.rest + P.arm * w) * R, el = (P.bend + P.pump * -cos(TAU * (s - .09))) * R; put(a, mul(rz(m * P.out * R), mul(rx(-fw - P.lean * .5 * R), ry(-m * P.into * R)))); put(a + 1, rx(-el)) }
  o.on = { r: p < P.duty, l: (p + .5) % 1 < P.duty }; return o }
