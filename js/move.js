import { W, S, D, Z } from './art.js';
import { C, tile, ground, hit, gates, knock, pin, exit, traps, arches } from './world.js';
import { duel } from './duel.js';
// Free running: speed, slides and turns have weight, but the first step is instant. Ledges are found by reach, not by tile
const { random, abs, sign, min, max, sin, cos, PI, hypot, atan2 } = Math, clamp = (v, a, b) => max(a, min(b, v)), soft = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), wrap = a => atan2(sin(a), cos(a));
const RUN = 5.2, BACK = 1.7, WALK = 1.15, CRAWL = 1.4, G = 15, HANG = 2.02, RISE = .28, CLIMB = 1.3, BODY = .40;
export const H = { p: { x: 0, y: 0, z: Z }, f: 1, yaw: PI / 2, st: 'run', mode: 'stand', t: 0, hp: 3, go: 0, low: false, k: 0, sword: false, armed: false, vx: 0, vz: 0, v: 0 };
export const floor = (x, y) => abs(ground(x, y + .1) - y) < .15, solid = (x, y, h = 1.65) => hit(x, y + .05, h), rim = (i, d) => (d > 0 ? i + 1 : i) * W, spiky = (i, y) => traps.some(t => t.i === i && abs(t.y - y) < .1);
// How far to the brink in direction d, up to 4 m
export const brink = (x, y, d) => { let i = tile(x); for (let k = 0; k < 3; k++, i += d) if (!floor(C(i + d), y) && !solid(C(i + d), y)) return abs(rim(i, d) - x); return 99 };
const girth = (x, y) => { const i = tile(x); return abs(x - C(i)) < .62 && gateway(i, y) ? .84 : .6 };
// Step a body, sliding along walls and gates. care: never over an edge
export const slide = (o, dx, dz, care) => {
  let x = o.x + dx; const d = sign(dx) || 0; if (d) { if (solid(x + d * BODY, o.y)) x = d > 0 ? min(x, tile(x + BODY) * W - BODY) : max(x, (tile(x - BODY) + 1) * W + BODY); if (care && floor(o.x, o.y)) { const b = brink(o.x, o.y, d) - .14; if (abs(x - o.x) > b) x = o.x + d * max(0, b) } }
  for (const k in gates) { const g = gates[k]; if (abs(g.y - o.y) > .6 || g.o > .6) continue; if (o.x <= g.x && x + .38 > g.x) x = g.x - .38; else if (o.x > g.x && x - .38 < g.x) x = g.x + .38 }
  const pier = girth(x, o.y), z = clamp(o.z + dz, pier, D - pier), hit_ = abs(x - o.x - dx) > 1e-4; o.x = x; o.z = z; return hit_ };
export const gateway = (i, y) => arches.has(i + ':' + Math.round(y / S));
export function mover(g) {
  const { I, tap } = g, p = H.p, used = k => tap[k] > 0 && (tap[k] = 0, true), mode = (m, t = 0) => { H.mode = m; H.t = 0; H.dur = t }; let wasUse = false, wasLow = false;
  const stand = () => { H.st = 'run'; mode('stand') }, fall = (vy = 0) => { H.st = 'air'; H.slip = false; mode('fall'); H.vy = vy; H.top = p.y; H.nograb = .1 }, face = (a, r, dt) => { const q = wrap(a - H.yaw), s = clamp(q * min(1, dt * r), -13 * dt, 13 * dt); H.yaw += s; H.spin = s / dt; const k = sin(H.yaw); if (abs(k) > .3) H.f = sign(k) };
  // Room ahead before stone or a shut gate: he slows down in time to keep his hands out of it
  const wall = (d, far = 1.6) => { for (let q = .3; q < far; q += .1) if (solid(p.x + d * q, p.y) || barred(p.x, p.x + d * q)) return q; return 9 };
  const clear = (n, y) => floor(C(n), y) && !solid(C(n), y, 1.4);
  // The best lip one storey up within a jump's reach
  const ledge = () => { const y = p.y + S, c = tile(p.x); let best = null, bs = 1.5; for (let i = c - 1; i <= c + 1; i++) for (const d of [1, -1]) { const n = i + d; if (!clear(n, y) || floor(C(i), y) || hit(C(i), p.y + 1.2, S - .8)) continue; const x = rim(i, d) - d * .36, q = abs(x - p.x) + (d === H.f ? 0 : .45); if (q < bs && !hit((x + p.x) / 2, p.y + .3, 1.3) && !barred(p.x, x)) { bs = q; best = { n, y, d, x } } } return best };
  const barred = (a, b, y = p.y, o = .6) => { for (const k in gates) { const q = gates[k]; if (abs(q.y - y) < .6 && q.o < o && (q.x - a) * (q.x - b) < 0) return true } return false };
  const seize = (l, t = RISE) => { H.st = 'climb'; H.l = l; H.from = { ...p, yaw: H.yaw }; mode('rise', t); H.vx = H.vz = 0 };
  // Running at a wall with a lip on top, or under a lip with nothing to jump over: one leap carries him to it
  const vault = d => { const y = p.y + S; let i = tile(p.x); for (let k = 0; k < 3; k++, i += d) { if (floor(C(i), y) || hit(C(i), p.y + .3, S - .1)) return null; const n = i + d, w = solid(C(n), p.y); if (!w && !clear(n, y)) continue; const x = rim(i, d) - d * .36, q = (x - p.x) * d; if (!w && (q > 2.3 || brink(p.x, p.y, d) < max(q, 0) + 2.2 || spiky(n, p.y))) return null; return clear(n, y) && q > -.3 && q < 3.9 && !barred(p.x, x) ? { l: { n, y, d, x }, q } : null } return null };
  const hang = l => { H.st = 'hang'; mode('hang'); H.l = l; l.wall = hit(C(l.n), l.y - HANG + .3, .8); p.x = l.x; p.y = l.y - HANG; H.f = l.d; H.yaw = l.d * PI / 2; H.top = p.y; g.sfx('grab'); knock(l.n, l.y) };
  const land = (y, drop) => { p.y = y; H.cry = false; H.st = 'run'; const i = tile(p.x); if (spiky(i, y)) { p.x = C(i); pin(i); return g.die('pierced') } if (drop > S * 2.5) return g.die('fall'); g.sfx('land'); g.puff(p.x, y, p.z); if (drop > S * 1.5) { H.vx = H.vz = 0; mode('land', 1.15); return g.hurt(1) } H.thud = 1; if (drop > .8) { H.vx *= .5; H.vz *= .5; H.fly = null; return mode('land', .5) } if (H.fly && !H.fly.run) { H.fly = null; H.vx = H.vz = H.thud = 0; return mode('bow', .42) } H.fly = null; H.thud = min(1, .35 + drop * .5); mode('stand') };
  // A leap picks its length: far enough to clear the gap or the spikes ahead, if that can be done at all
  const leap = (dx, dz, speed, back) => { const run = speed > 2.6, d = sign(dx), y = p.y, i0 = tile(p.x); let R = back ? 1.5 : run ? 3.7 : 3.2, hold = null;
    // At a run he clears the next two tiles and lands on the third. If there is nothing there, the nearest floor that fits; over three or four empty tiles he reaches for the far lip
    if (run && !back) { const far = n => abs(rim(n - d, d) - p.x), way = n => { for (let i = i0 + d; i !== n + d; i += d) if (solid(C(i), y)) return false; return true }, ok = n => floor(C(n), y) && !spiky(n, y) && way(n); let n = [3, 2, 4, 1].map(k => i0 + d * k).find((n, j) => ok(n) && (j !== 2 || far(n) < 6.6)); R = n === undefined ? 4.35 : far(n) + .36; if (n === undefined) for (const k of [3, 4, 5, 6]) { const n = i0 + d * k, x = rim(n - d, d) - d * .36; if (clear(n, y) && !floor(C(n - d), y) && way(n - d) && abs(x - p.x) < 9.9 && !barred(p.x, x + d * .6)) { hold = { n, y, d, x }; R = abs(x - p.x); break } } }
    else if (abs(dx) > .5 && !back) { let i = i0, k = 0; const bad = n => !floor(C(n), y) || spiky(n, y); while (k < 3 && !bad(i + d) && !solid(C(i + d), y)) { i += d; k++ } const e = abs(rim(i, d) - p.x); if (bad(i + d) && !solid(C(i + d), y) && e < (run ? 2.3 : 1.2)) { let j = i + d, q = 0; while (q < 4 && bad(j) && !solid(C(j), y)) { j += d; q++ } const need = abs(rim(j - d, d) - p.x) + .32; if (!solid(C(j), y) && !bad(j) && need <= (run ? 6.7 : e < .75 ? 5.1 : 4.2)) R = max(need, min(R, need + .6)) } else if (bad(i + d) && !solid(C(i + d), y) && e < R + .3) R = max(.7, e - .25) }
    if (!back && !hold && abs(dx) > .5) R = min(R, max(.3, wall(sign(dx), R + 1.1) - 1.05)); H.st = 'air'; mode('leap'); const T = hold ? max(.85, R / 6.7) : run ? clamp(.62 + (R - 3.7) * .10, .5, .95) : .50 * clamp(R / 3.2, 1, 1.2), h = hold ? .7 : run ? .52 + max(0, R - 3.7) * .05 : .30, kind = ['leap', 'leapb', 'leapc'].filter(k => k !== H.kind)[random() < .5 ? 0 : 1]; if (run) H.kind = kind; H.fly = { y, h, dur: T, run, kind, hang: hold, g: (1.4142 * Math.sqrt(h) * 1 + Math.sqrt(2 * h + 2 * HANG)) ** 2 / (T * T) }; H.vx = dx * R / T; H.vz = 0; H.top = y; H.late = 0; H.go = 0; H.aim = back ? H.yaw : abs(dx) > .4 ? atan2(dx, dz) : H.yaw; if (abs(dx) > .3 && !back) H.f = d; g.sfx('jump'); g.puff(p.x, y, p.z, 4) };
  const jump = w => { if (w.back) w = { ...w, m: 0, x: 0, z: 0 }; const s = hypot(H.vx, H.vz); if (s > 2 && abs(H.vx) > s * .8 && !(w.m && w.back)) { const v = vault(sign(H.vx)); if (v) { g.sfx('jump'); g.puff(p.x, p.y, p.z, 4); return seize(v.l, max(RISE, v.q / 5.6)) } } const l = ledge(), go = w.m > 0 || s > 2, bk = w.m > 0 && w.back, dx = w.m ? w.x : H.vx / (s || 1), dz = w.m ? w.z : H.vz / (s || 1), shut = go && abs(dx) > .5 && wall(sign(dx), 1.9) < 1.8; if (go && !(l && (shut || s < 1.2 && l.d === sign(dx) && brink(p.x, p.y, l.d) > 3)) && !(shut && s < 2.6)) { if (bk) return leap(dx, dz, 0, true); if (s > 2.6) return leap(dx, dz, s); H.vx = H.vz = 0; H.dir = [dx, dz]; H.aim = atan2(dx, dz); return mode('gather', .52) } H.vx = H.vz = 0; mode('dip', .5); H.l = l };
  function walk(dt) {
    const m = H.mode, w = g.want(), use = I.use, press = use && !wasUse, foe = g.foe(); H.wary = foe && !H.sword && abs(foe.x - p.x) < 7; if (m !== 'leave') p.z += (Z - p.z) * min(1, dt * 5); if (H.dare && abs(p.x - H.dare.x) > 1.3) H.dare = null; const push = I.low && !wasLow; wasLow = I.low; H.spin = 0;
    if (m !== 'leave' && m !== 'down' && !floor(p.x, p.y) && !(m === 'off' && H.t < H.dur)) { const gave = tile(p.x) === H.on; H.late = gave ? 0 : .12; H.armed = false; H.ran = hypot(H.vx, H.vz); fall(); H.slip = true; if (gave) H.top -= S; return } H.on = tile(p.x); // A tile that gives way softens the drop
    if (H.sword && foe && (m === 'stand' || m === 'go') && abs(foe.x - p.x) < 4.4 && sign(foe.x - p.x) === H.f) { H.armed = true; H.low = false; mode('duel'); g.fight.enter(); return }
    // About turn, always with his back to the lens. In a fight it is a way out
    if (tap.turn > 0 && (m === 'stand' || m === 'go' || m === 'duel' && !H.act && H.stun <= 0 || (m === 'probe' || m === 'land') && H.t > .6 || m === 'bow' && H.t > .3)) { used('turn'); H.armed = false; H.low = false; H.y0 = H.f * PI / 2; H.way = H.f; H.f = -H.f; H.skid = 0; g.sfx('step', .7); return mode('turn', .46) }
    if (m === 'turn') { const s = Math.exp(-dt * 7); H.vx *= s; slide(p, H.vx * dt, 0, true); H.yaw = H.y0 + H.way * PI * soft((H.t - .04) / .38); H.spin = 0; if (H.t >= H.dur) { H.yaw = H.f * PI / 2; H.vx = 0; stand() } return }
    if (m === 'duel') return g.fight.hero(dt, foe, w);
    if (m === 'bow') { if (H.t >= H.dur) stand(); else return }
    // A foot goes out over nothing and comes back. The second time he means it
    if (m === 'probe') { if (H.t > .60 && !H.told) { H.told = true; g.sfx('step', .5) } H.pushed = use && w.m ? sign(w.x) : 0; if (H.t >= H.dur || H.t > .8 && w.m && !use) stand(); else return }
    if (m === 'off') { const k0 = min(1, H.t / H.dur - dt / H.dur), k1 = min(1, H.t / H.dur); slide(p, H.dir[0] * (k1 * k1 - k0 * k0) * H.reach, 0); H.vx = H.dir[0] * 1.5; return }
    if (m === 'take') { if (H.t >= H.dur) { H.armed = false; stand() } return }
    // From a stand: down, arms back, then everything forward at once
    if (m === 'gather') { face(H.aim, 14, dt); if (H.t >= H.dur) leap(H.dir[0], H.dir[1], 0); return }
    if (m === 'dip') { if (H.t < .24 && w.m && !w.back && !(H.l && H.l.d === H.f) && wall(H.f, 1.9) > 1.8) { H.dir = [H.f, 0]; H.aim = H.f * PI / 2; return mode('gather', .52) } if (H.t < H.dur) return; const l = H.l; H.from = { ...p }; g.sfx('jump'); if (l) return seize(l); H.st = 'climb'; mode('hop', .5); return }
    if (m === 'down') { const l = H.l, k = H.t / H.dur, b = soft(k * 1.7), c = soft(k * 1.9 - .8); H.vx = H.vz = 0; H.yaw += wrap(l.d * PI / 2 - H.yaw) * min(1, dt * 16); p.x = H.x0 + (l.x - H.x0) * b; p.y = l.y - HANG * c; if (k >= 1) { hang(l); H.wait = .7; wasLow = I.low } return } // A moment to find Shift
    if (m === 'leave') { const a = soft(H.t / .5), k = max(0, H.t - .4) / 2; H.yaw = H.y0 + wrap(PI - H.y0) * a; p.x = H.x0 + (exit.x - H.x0) * soft(H.t / .8); p.z = H.z0 - k * (H.z0 + 2.1); p.y = exit.y + .3 * max(0, Math.ceil((-p.z - .03) / .42)); H.v = H.t > .15 ? 1.75 : .5; if (k >= 1 && !H.gone) { H.gone = true; g.leave() } return }
    if (m === 'land') { const s = Math.exp(-dt * 7); H.vx *= s; H.vz *= s; slide(p, H.vx * dt, H.vz * dt, true); H.v = hypot(H.vx, H.vz); if (H.t >= H.dur || H.dur < .6 && H.t > .36 && w.m) stand(); else return }
    if (m === 'away' && (H.t >= H.dur || w.m)) { H.armed = false; stand() }
    H.low = I.low;
    if (push) { const d = -H.f, b = brink(p.x, p.y, d), i = tile(p.x + d * b - d * .1), n = i + d; if (b < 1.05 && abs(sin(H.yaw)) > .6 && !solid(C(n), p.y - 2.2, 1.6) && !barred(p.x, p.x + d)) { H.low = false; mode('down', 1); H.x0 = p.x; H.l = { n: i, y: p.y, d: H.f, x: rim(i, d) + d * .36 }; g.sfx('grab'); return } }
    const door = exit.o > .5 && abs(p.x - exit.x) < 1.25 && abs(p.y - exit.y) < .3; if (door && press) { H.x0 = p.x; H.z0 = p.z; H.y0 = H.yaw; H.vx = H.vz = 0; return mode('leave') }
    if (press) { const it = g.item(); if (it) { H.vx = H.vz = 0; H.yaw = atan2(it.x - p.x || H.f * .1, .1); H.f = sign(sin(H.yaw)) || 1; g.take(it); return mode('take', it.k === 'sword' ? 2.0 : 1.7) } }
    if (used('jump')) return jump(w);
    // Shift walks slowly and stops at the brink, however long it is held. Pressed again a foot feels for the floor; once more and he steps off
    const go_ = use && w.m && !H.low ? sign(w.x) : 0, anew = go_ && go_ !== H.pushed; H.pushed = go_; if (go_ && brink(p.x, p.y, go_) < .20 && hypot(H.vx, H.vz) < 1.6) { H.vx = H.vz = H.v = 0; if (!anew) return void (H.mode !== 'stand' && mode('stand')); const d = go_, q = H.dare, i = tile(p.x); H.rev = w.back; H.dir = [d, 0]; H.aim = H.f * PI / 2; if (!q || q.i !== i || q.d !== d || q.y !== p.y) { H.dare = { i, d, y: p.y, x: p.x }; H.odd = Math.random() < .5; H.told = false; return mode('probe', 1.0) } H.dare = null; H.reach = brink(p.x, p.y, d) + .34; return mode('off', .36) }
    // A press of W or S at the brink is meant: he steps off
    const way_ = w.m && !use && !H.low ? sign(w.x) : 0; if (way_ && way_ !== H.led && brink(p.x, p.y, way_) < .34 && hypot(H.vx, H.vz) < 1.6) { H.led = way_; H.rev = w.back; H.dir = [way_, 0]; H.aim = H.f * PI / 2; H.vx = H.vz = 0; H.reach = brink(p.x, p.y, way_) + .34; return mode('off', w.back ? .36 : .30) } H.led = way_;
    // Speed chases the stick: quick away from rest, heavier to stop, heaviest to reverse. Sideways slower, backwards slowest
    const g0 = w.m ? abs(wrap(atan2(w.x, w.z) - w.yaw)) : 0, top = g0 < 1.15 ? RUN : BACK, ahead = w.m ? wall(sign(w.x)) : 9, cap = min(top, H.low ? CRAWL : use ? top === BACK ? .95 : WALK : 9, max(.7, (ahead - .42) * 4.6)) * w.m, tx = w.x * cap, tz = w.z * cap, s = hypot(H.vx, H.vz), rev = H.vx * tx + H.vz * tz < -.1, a = (rev ? 16 : cap > s ? 14 : ahead < 1.6 ? 40 : 10) * dt, qx = tx - H.vx, qz = tz - H.vz, q = hypot(qx, qz), k = q > a ? a / q : 1; H.vx += qx * k; H.vz += qz * k;
    if (s > 3.6 && (rev || !w.m) && !H.skid) { H.skid = s; if (rev) { g.sfx('step'); g.puff(p.x + sign(H.vx) * .3, p.y, p.z) } } if (H.skid && (w.m && !rev || s < 1)) H.skid = 0;
    // Crouched or careful he never slips
    const d = sign(H.vx), near = d && floor(p.x, p.y) ? brink(p.x, p.y, d) : 9, soft_ = use || H.low || !w.m; const care = soft_;
    const x0 = p.x, stop = slide(p, H.vx * dt, H.vz * dt, care); if (stop) { if (s > .6) { g.sfx('bump', .5); H.skid = 0 } H.vx = (p.x - x0) / dt } H.v = hypot(H.vx, H.vz); if (w.m) { face(H.f * PI / 2, 13, dt); H.go = H.v > .1 ? wrap(atan2(H.vx, H.vz) - H.yaw) : 0 } H.brink = near < .3 && !H.v;
    if (foe && !H.sword && abs(foe.x - p.x) < .9) { p.x = foe.x - sign(foe.x - p.x) * .9; H.vx = 0 }
    if (H.v > 2 && spiky(tile(p.x), p.y) && abs(p.x - C(tile(p.x))) < .75) { pin(tile(p.x)); return g.die('pierced') }
    if (H.foot) { H.foot = false; if (H.v > 1.2 && !use && !H.low) g.sfx('step') } const go = H.v > .3; if (go !== (H.mode === 'go') && H.mode !== 'away') mode(go ? 'go' : 'stand');
  }
  function air(dt) {
    const w = g.want(); p.z += (Z - p.z) * min(1, dt * 5); if ((H.late -= dt) > 0 && used('jump') && H.mode === 'fall') { p.y = H.top; const s = hypot(H.vx, H.vz); return leap(w.m ? w.x : H.vx / (s || 1), w.m ? w.z : H.vz / (s || 1), max(H.ran, s)) }
    const y0 = p.y; let y; H.nograb -= dt; if (H.aim !== undefined && H.mode === 'leap') face(H.aim, 16, dt); if (H.mode === 'leap' && H.fly.hang) { const f = H.fly, t = min(H.t, f.dur), v0 = Math.sqrt(2 * f.g * f.h); y = f.y + v0 * t - f.g * t * t / 2; H.vy = v0 - f.g * t; if (H.t >= f.dur) { const l = f.hang; p.y = y; if (floor(C(l.n), l.y) && (I.use || I.jump || w.x * l.d > .3)) return seize(l, .10); const top = H.top; fall(H.vy); H.top = top; H.nograb = 0; return } } else if (H.mode === 'leap') { const f = H.fly, k = H.t / f.dur; y = f.y + 4 * f.h * k * (1 - k); H.vy = 4 * f.h / f.dur * (1 - 2 * k); if (k >= 1) { y = min(y, y0 + H.vy * dt); if (floor(p.x, f.y)) y = f.y - .001; else { const v = H.vy, t = H.top; fall(v); H.top = t; H.nograb = 0 } } } else { H.vy = max(-16, H.vy - G * dt); y = y0 + H.vy * dt; const c = w.m ? w.x * (H.slip ? 1.7 : 3.4) : 0, q = (H.slip && H.late <= 0 ? 34 : 7) * dt; H.vx += clamp(c - H.vx, -q, q); H.vz *= Math.exp(-3 * dt) }
    // Shift in a fall: he throws himself at the lip in front, if it can be reached at all
    if (I.use && H.mode === 'fall') { const d = H.f, i = tile(p.x); for (let k = 1; k < 4; k++) { const n = i + d * k, l = ground(C(n), y + HANG + .3); if (solid(C(n - d), y + .2, 1.2)) break; if (!clear(n, l) || floor(C(n - d), l) || l < y - .6) continue; const x = rim(n - d, d) - d * .36, q = (x - p.x) * d - .3, T = (H.vy + Math.sqrt(H.vy * H.vy + 2 * G * max(.1, y - l + HANG))) / G, v = q / max(.05, T); if (q > 0 && v < max(4.4, (H.ran || 0) + 2.3)) H.vx = d * max(v, H.vx * d); else if (q <= 0) H.vx *= Math.exp(-12 * dt); break } }
    if (slide(p, H.vx * dt, H.vz * dt)) H.vx = 0; for (const d of [1, -1]) if (H.mode === 'fall' && hit(p.x + d * BODY, y + .05, 1.6) && !hit(p.x, y + .05, 1.6)) { const b = rim(tile(p.x), d) - d * BODY; p.x += clamp(b - p.x, -4 * dt, 4 * dt) }
    // Hands out: Shift or jump takes any lip he passes
    if (H.nograb <= 0 && H.vy < 0) for (const d of [H.f]) { if (!I.use && !I.jump) break; const i = tile(p.x), n = i + d, l = ground(C(n), y + HANG + .3); if (l > y + .12 && l < y + HANG + .35 && clear(n, l) && !floor(C(i), l)) { const x = rim(i, d) - d * .36; if (abs(x - p.x) < .85 && !hit(x, l - HANG + .3, .9)) { p.y = y; return seize({ n, y: l, d, x }, .1 + abs(l - HANG - y) * .09) } } }
    const f = ground(p.x, max(y0, y) + .05); if (y <= f && f - y0 < .06 && H.vy <= 0) return land(f, H.top - f); p.y = y; H.top = max(H.top, y); if (H.top - y > S * 1.55 && !H.cry) { H.cry = true; g.sfx('rush') }
  }
  function grip(dt) {
    const l = H.l, m = H.mode, k = H.t / (H.dur || 1);
    if (m === 'rise') { const s = soft(k), s1 = abs(l.x - H.from.x) > .7 ? min(1, k) : s; p.x = H.from.x + (l.x - H.from.x) * s1; p.y = H.from.y + (l.y - HANG - H.from.y) * sin(min(1, k) * PI / 2); const a = H.from.yaw ?? H.yaw; H.yaw = a + wrap(l.d * PI / 2 - a) * s; H.f = l.d; if (k >= 1) hang(l); return }
    // Straight up. Holding Shift or jump on the way takes the ledge, otherwise he comes back down
    if (m === 'hop') { const s = min(1, k), up = 4 * s * (1 - s); if (l && k > .15 && k < .7 && (I.use || I.jump)) return seize(l, .17); p.y = H.from.y + .62 * up; H.vy = (1 - 2 * s) * 4; if (k > .45 && !H.bump) { H.bump = true; knock(tile(p.x), H.from.y + S) } if (k >= 1) { H.bump = false; land(H.from.y, 0) } return }
    const drop = () => { fall(); H.nograb = .45 }, shut = barred(l.x, l.x + l.d, l.y, .42) || solid(C(l.n), l.y, 1.5);
    // Forward or jump pulls him up, and has to go on pulling until his chest is over the edge; let go sooner and he sinks back
    const w = g.want(), into = w.x * l.d, up = into > .3 || I.jump, low = I.low && !wasLow; wasLow = I.low;
    if (m === 'climb') { H.k += (up || H.k > .5 ? 1 : -1.5) * dt / CLIMB; if (H.k <= 0) { H.k = 0; if (I.use) { mode('hang'); H.t = 9; return } return drop() } const a = soft(H.k * 1.45), b = soft(H.k * 1.9 - .85), end = rim(l.n, -l.d) + l.d * .42; p.y = l.y - HANG * (1 - a); p.x = l.x + (end - l.x) * b; if (H.k >= 1) { p.x = end; p.y = H.top = l.y; H.vz = 0; tap.jump = 0; stand(); if (into > .3) { H.vx = l.d * 2.6; H.v = 2.6 } } return }
    // Shift holds him there as long as he likes. Low, or away, lets go
    if (!floor(C(l.n), l.y)) return drop(); if (H.t < .06) return; if (low || into < -.4 && H.t > .2 && !I.use) return drop(); if (up && !shut) { H.k = 1e-4; tap.jump = 0; mode('climb', CLIMB); g.sfx('grab'); return } if (I.use) H.wait = 0; else if (H.t > (H.wait || 0)) drop()
  }
  const api = {
    put(i, y, f, drop) { p.x = C(i); p.y = y + drop; p.z = Z; Object.assign(H, { f, yaw: f * PI / 2, st: drop ? 'air' : 'run', armed: false, vx: 0, vz: 0, v: 0, vy: 0, skid: 0, bump: false, top: p.y, nograb: 9, late: 0, dur: 0, go: 0, low: false, k: 0, l: null, spin: 0, thud: 0, led: 0, gone: false, held: 0, dare: null, pushed: 0, rev: false, stun: 0 }); mode(drop ? 'fall' : 'stand'); g.fight.enter() },
    step(dt) { H.t += dt; H.v = 0; H.thud = max(0, (H.thud || 0) - dt * 3.2); if (H.st === 'run') walk(dt); else if (H.st === 'air') air(dt); else if (H.st !== 'dead') grip(dt); wasUse = I.use; if (H.st !== 'run' || H.mode === 'duel') H.skid = 0 },
    stand, mode, near: () => H.st === 'run' && (exit.o > .5 && abs(p.x - exit.x) < 1.25 && abs(p.y - exit.y) < .3 ? 'exit' : g.item() && H.mode !== 'take' && H.mode !== 'duel' ? 'item' : '')
  };
  g.fight = duel({ ...g, H, mode, stand, slide, floor, used }); api.fight = g.fight; return api;
}
