import { W, S, D, Z } from './art.js';
import { C, tile, ground, hit, gates, knock, pin, exit, traps, arches } from './world.js';
import { duel } from './duel.js';
// Free running: speed, slides and turns have weight, but the first step is instant. Ledges are found by reach, not by tile
const { abs, sign, min, max, sin, cos, PI, hypot, atan2 } = Math, clamp = (v, a, b) => max(a, min(b, v)), soft = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), wrap = a => atan2(sin(a), cos(a));
export const RUN = 5.2; const WALK = 1.8, CRAWL = 1.5, HOLD = 4, G = 15, HANG = 2.02, RISE = .26, CLIMB = 1.05, BODY = .29;
export const H = { p: { x: 0, y: 0, z: Z }, f: 1, yaw: PI / 2, st: 'run', mode: 'stand', t: 0, hp: 3, grip: 1, low: false, k: 0, sword: false, armed: false, vx: 0, vz: 0, v: 0 };
export const floor = (x, y) => abs(ground(x, y + .1) - y) < .15, solid = (x, y, h = 1.65) => hit(x, y + .05, h), rim = (i, d) => (d > 0 ? i + 1 : i) * W, spiky = (i, y) => traps.some(t => t.i === i && abs(t.y - y) < .1);
// How far to the brink in direction d, up to 4 m
export const brink = (x, y, d) => { let i = tile(x); for (let k = 0; k < 3; k++, i += d) if (!floor(C(i + d), y) && !solid(C(i + d), y)) return abs(rim(i, d) - x); return 99 };
const girth = (x, y) => { const i = tile(x); return abs(x - C(i)) < .62 && gateway(i, y) ? .84 : .6 };
// Step a body, sliding along walls and gates. care: never over an edge
export const slide = (o, dx, dz, care) => {
  let x = o.x + dx; const d = sign(dx) || 0; if (d) { if (solid(x + d * BODY, o.y)) x = d > 0 ? min(x, tile(x + BODY) * W - BODY) : max(x, (tile(x - BODY) + 1) * W + BODY); if (care && floor(o.x, o.y)) { const b = brink(o.x, o.y, d) - .14; if (abs(x - o.x) > b) x = o.x + d * max(0, b) } }
  for (const k in gates) { const g = gates[k]; if (abs(g.y - o.y) > .6 || g.o > .6) continue; if (o.x <= g.x && x + .27 > g.x) x = min(max(o.x, g.x - .27), g.x - .27); else if (o.x > g.x && x - .27 < g.x) x = g.x + .27 }
  const pier = girth(x, o.y), z = clamp(o.z + dz, pier, D - pier), hit_ = abs(x - o.x - dx) > 1e-4; o.x = x; o.z = z; return hit_ };
export const gateway = (i, y) => arches.has(i + ':' + Math.round(y / S));
export function mover(g) {
  const { I, tap } = g, p = H.p, used = k => tap[k] > 0 && (tap[k] = 0, true), mode = (m, t = 0) => { H.mode = m; H.t = 0; H.dur = t }; let wasUse = false, wasLow = false, foot = 0;
  const stand = () => { H.st = 'run'; mode('stand') }, fall = (vy = 0) => { H.st = 'air'; H.slip = false; mode('fall'); H.vy = vy; H.top = p.y; H.nograb = .1 }, face = (a, r, dt) => { const q = wrap(a - H.yaw), s = clamp(q * min(1, dt * r), -15 * dt, 15 * dt); H.yaw += s; H.spin = s / dt; const k = sin(H.yaw); if (abs(k) > .3) H.f = sign(k) };
  const clear = (n, y) => floor(C(n), y) && !solid(C(n), y, 1.4);
  // The best lip one storey up within a jump's reach
  const ledge = () => { const y = p.y + S, c = tile(p.x); let best = null, bs = 1.5; for (let i = c - 1; i <= c + 1; i++) for (const d of [1, -1]) { const n = i + d; if (!clear(n, y) || floor(C(i), y) || hit(C(i), p.y + 1.2, S - .8)) continue; const x = rim(i, d) - d * .36, q = abs(x - p.x) + (d === H.f ? 0 : .45); if (q < bs && !hit((x + p.x) / 2, p.y + .3, 1.3) && !barred(p.x, x)) { bs = q; best = { n, y, d, x } } } return best };
  const barred = (a, b) => { for (const k in gates) { const q = gates[k]; if (abs(q.y - p.y) < .6 && q.o < .6 && (q.x - a) * (q.x - b) < 0) return true } return false };
  const seize = (l, t = RISE) => { H.st = 'climb'; H.l = l; H.from = { ...p, yaw: H.yaw }; mode('rise', t); H.vx = H.vz = 0 };
  const hang = l => { H.st = 'hang'; mode('hang'); H.l = l; l.wall = hit(C(l.n), l.y - HANG + .3, .8); p.x = l.x; p.y = l.y - HANG; H.f = l.d; H.yaw = l.d * PI / 2; H.top = p.y; g.sfx('grab'); knock(l.n, l.y) };
  const land = (y, drop) => { p.y = y; H.st = 'run'; const i = tile(p.x); if (spiky(i, y)) { p.x = C(i); pin(i); return g.die('pierced') } if (drop > S * 2.5) return g.die('fall'); g.sfx('land'); g.puff(p.x, y, p.z); if (drop > S * 1.4) { H.vx = H.vz = 0; mode('land', 1.15); return g.hurt(1) } if (drop > .8) { H.vx *= .5; H.vz *= .5; return mode('land', .34) } H.fresh = .12; mode('stand') };
  // A leap picks its length: far enough to clear the gap or the spikes ahead, if that can be done at all
  const leap = (dx, dz, speed) => { const run = speed > 2.6, d = sign(dx), y = p.y, i0 = tile(p.x); let R = run ? 3.7 : 2.3; if (abs(dx) > .5) { let i = i0, k = 0; const bad = n => !floor(C(n), y) || spiky(n, y); while (k < 3 && !bad(i + d) && !solid(C(i + d), y)) { i += d; k++ } const e = abs(rim(i, d) - p.x); if (bad(i + d) && !solid(C(i + d), y) && e < (run ? 2.3 : 1.2)) { let j = i + d, q = 0; while (q < 4 && bad(j) && !solid(C(j), y)) { j += d; q++ } const need = abs(rim(j - d, d) - p.x) + .32; if (!solid(C(j), y) && !bad(j) && need <= (run ? 6.7 : e < .75 ? 5.1 : 4.2)) R = max(need, min(R, need + .6)) } }
    H.st = 'air'; mode('leap'); const T = (run ? .6 : .52) * clamp(R / (run ? 3.7 : 2.6), 1, 1.18), h = run ? .56 : .46; H.fly = { y, h, dur: T, run }; H.vx = dx * R / T; H.vz = dz * R / T * .6; H.top = y; H.late = 0; H.yaw = abs(dx) > .4 ? atan2(dx, dz) : H.yaw; if (abs(dx) > .3) H.f = d; g.sfx('jump') };
  const jump = w => { const s = hypot(H.vx, H.vz), l = ledge(), go = w.m > 0 || s > 2, dx = w.m ? w.x : H.vx / (s || 1), dz = w.m ? w.z : H.vz / (s || 1), wall = go && abs(dx) > .5 && (solid(p.x + sign(dx) * 1.1, p.y) || barred(p.x, p.x + sign(dx) * 1.1)); if (go && !(l && (wall || s < 1.2 && l.d === sign(dx) && brink(p.x, p.y, l.d) > 3)) && !(wall && s < 2)) return leap(dx, dz, s); H.vx = H.vz = 0; mode('dip', .1); H.l = l };
  function walk(dt) {
    const m = H.mode, w = g.want(), use = I.use, press = use && !wasUse, foe = g.foe(), push = I.low && !wasLow; wasLow = I.low; H.spin = 0; H.fresh = (H.fresh || 0) - dt;
    if (m !== 'leave' && m !== 'down' && !floor(p.x, p.y)) { const gave = tile(p.x) === H.on; H.late = gave ? 0 : .12; H.armed = false; H.ran = hypot(H.vx, H.vz); fall(); H.slip = true; if (gave) H.top -= S; return } H.on = tile(p.x); // A tile that gives way softens the drop
    H.grip = min(1, H.grip + dt / 2);
    if (H.sword && foe && (m === 'stand' || m === 'go') && abs(foe.x - p.x) < 4.4) { H.armed = true; H.low = false; mode('duel'); g.fight.enter(); return }
    if (m === 'duel') return g.fight.hero(dt, foe, w);
    if (m === 'take') { if (H.t >= H.dur) { H.armed = false; stand() } return }
    if (m === 'dip') { if (H.t < H.dur) return; const l = H.l; H.from = { ...p }; g.sfx('jump'); if (l && (I.use || I.jump)) return seize(l); H.st = 'climb'; mode('hop', .5); return }
    if (m === 'down') { const l = H.l, k = H.t / H.dur, b = soft(k * 1.7), c = soft(k * 1.9 - .8); H.vx = H.vz = 0; H.yaw += wrap(l.d * PI / 2 - H.yaw) * min(1, dt * 16); p.x = H.x0 + (l.x - H.x0) * b; p.y = l.y - HANG * c; if (k >= 1) { if (I.use && H.grip > .08) hang(l); else { fall(-1); H.nograb = .5 } } return }
    if (m === 'leave') { const a = soft(H.t / .5), k = clamp((H.t - .4) / 2, 0, 1); H.yaw = H.y0 + wrap(PI - H.y0) * a; p.x = H.x0 + (exit.x - H.x0) * soft(H.t / .8); p.z = H.z0 - k * (H.z0 + 2.1); p.y = exit.y + .3 * max(0, Math.ceil((-p.z - .03) / .42)); H.v = H.t > .15 ? 1.75 : .5; if (k >= 1) g.leave(); return }
    if (m === 'land') { const s = Math.exp(-dt * 9); H.vx *= s; H.vz *= s; slide(p, H.vx * dt, H.vz * dt, true); H.v = hypot(H.vx, H.vz); if (H.t >= H.dur || H.dur < .5 && H.t > .1 && w.m) stand(); else return }
    if (m === 'away' && (H.t >= H.dur || w.m)) { H.armed = false; stand() }
    H.low = I.low;
    if (push) { const d = -H.f, b = brink(p.x, p.y, d), i = tile(p.x + d * b - d * .1), n = i + d; if (b < 1.05 && abs(sin(H.yaw)) > .6 && !solid(C(n), p.y - 2.2, 1.6) && !barred(p.x, p.x + d)) { H.low = false; mode('down', .75); H.x0 = p.x; H.l = { n: i, y: p.y, d: H.f, x: rim(i, d) + d * .36 }; g.sfx('grab'); return } }
    const door = exit.o > .5 && abs(p.x - exit.x) < 1.25 && abs(p.y - exit.y) < .3; if (door && (press || w.m && w.z < -.55 && p.z < 1.2)) { H.x0 = p.x; H.z0 = p.z; H.y0 = H.yaw; H.vx = H.vz = 0; return mode('leave') }
    if (press) { const it = g.item(); if (it) { H.vx = H.vz = 0; H.yaw = atan2(it.x - p.x || H.f * .1, .1); H.f = sign(sin(H.yaw)) || 1; g.take(it); return mode('take', it.k === 'sword' ? 2.0 : 1.7) } }
    if (used('jump')) return jump(w);
    // Running at a wall turns into running along it
    if (w.m && abs(w.z) > .1) { const g = girth(p.x, p.y) + .02; if (w.z < 0 ? p.z < g : p.z > D - g) { if (abs(w.x) > .15) { w.x = sign(w.x); w.z = 0 } else w.m = 0; H.vz = 0 } }
    // Speed chases the stick: quick away from rest, heavier to stop, heaviest to reverse
    const cap = (H.low ? CRAWL : use ? WALK : RUN) * w.m, tx = w.x * cap, tz = w.z * cap, s = hypot(H.vx, H.vz), back = H.vx * tx + H.vz * tz < -.1, a = (back ? 27 : cap > s ? 19 : 22) * dt, qx = tx - H.vx, qz = tz - H.vz, q = hypot(qx, qz), k = q > a ? a / q : 1; H.vx += qx * k; H.vz += qz * k;
    if (back && s > 3.2 && !H.skid) { H.skid = s; g.sfx('step'); g.puff(p.x + sign(H.vx) * .3, p.y, p.z) } if (H.skid && (!back || s < 1.2)) H.skid = 0;
    const x0 = p.x, z0 = p.z, stop = slide(p, H.vx * dt, H.vz * dt, use || H.low || !w.m); if (stop) H.vx = (p.x - x0) / dt; H.v = hypot(H.vx, H.vz); if (w.m && !H.skid) face(atan2(w.x, w.z), 15, dt);
    if (foe && !H.sword && abs(foe.x - p.x) < .9) { p.x = foe.x - sign(foe.x - p.x) * .9; H.vx = 0 }
    if (H.v > 2 && spiky(tile(p.x), p.y) && abs(p.x - C(tile(p.x))) < .75) { pin(tile(p.x)); return g.die('pierced') }
    if ((foot += H.v * dt) > 1.55) { foot = 0; if (H.v > 2.4) g.sfx('step') } const go = H.v > .35 || w.m > 0 && !stop && H.v > .1; if (go !== (H.mode === 'go') && H.mode !== 'away') mode(go ? 'go' : 'stand');
  }
  function air(dt) {
    const w = g.want(); if ((H.late -= dt) > 0 && used('jump') && H.mode === 'fall') { p.y = H.top; const s = hypot(H.vx, H.vz); return leap(w.m ? w.x : H.vx / (s || 1), w.m ? w.z : H.vz / (s || 1), max(H.ran, s)) }
    const y0 = p.y; let y; H.nograb -= dt; if (H.mode === 'leap') { const f = H.fly, k = H.t / f.dur; y = f.y + 4 * f.h * k * (1 - k); H.vy = 4 * f.h / f.dur * (1 - 2 * k); if (k >= 1) { y = min(y, y0 + H.vy * dt); if (floor(p.x, f.y)) y = f.y - .001; else { const v = H.vy, t = H.top; fall(v); H.top = t; H.nograb = 0 } } } else { H.vy = max(-16, H.vy - G * dt); y = y0 + H.vy * dt; const c = w.m ? w.x * (H.slip ? 1.7 : 3.4) : 0, q = (H.slip && H.late <= 0 ? 34 : 7) * dt; H.vx += clamp(c - H.vx, -q, q); H.vz *= Math.exp(-3 * dt) }
    if (slide(p, H.vx * dt, H.vz * dt)) H.vx = 0; for (const d of [1, -1]) if (H.mode === 'fall' && hit(p.x + d * BODY, y + .05, 1.6) && !hit(p.x, y + .05, 1.6)) { const b = rim(tile(p.x), d) - d * BODY; p.x += clamp(b - p.x, -4 * dt, 4 * dt) }
    // Hands out: Shift or jump takes any lip he passes
    if ((I.use || I.jump) && H.nograb <= 0 && H.grip > .08 && H.vy < 0) for (const d of [H.f, -H.f]) { const i = tile(p.x), n = i + d, l = ground(C(n), y + HANG + .3); if (l > y + .12 && l < y + HANG + .35 && clear(n, l) && !floor(C(i), l)) { const x = rim(i, d) - d * .36; if (abs(x - p.x) < .85 && !hit(x, l - HANG + .3, .9)) { p.y = y; return seize({ n, y: l, d, x }, .1 + abs(l - HANG - y) * .09) } } }
    const f = ground(p.x, max(y0, y) + .05); if (y <= f && f - y0 < .06 && H.vy <= 0) return land(f, H.top - f); p.y = y; H.top = max(H.top, y);
  }
  function grip(dt) {
    const l = H.l, m = H.mode, k = H.t / (H.dur || 1);
    if (m === 'rise') { const s = soft(k); p.x = H.from.x + (l.x - H.from.x) * s; p.y = H.from.y + (l.y - HANG - H.from.y) * sin(min(1, k) * PI / 2); const a = H.from.yaw ?? H.yaw; H.yaw = a + wrap(l.d * PI / 2 - a) * s; H.f = l.d; if (k >= 1) hang(l); return }
    // Straight up. Holding Shift or jump on the way takes the ledge, otherwise he comes back down
    if (m === 'hop') { const s = min(1, k), up = 4 * s * (1 - s); if (l && k > .15 && k < .7 && (I.use || I.jump) && H.grip > .08) return seize(l, .17); p.y = H.from.y + .62 * up; H.vy = (1 - 2 * s) * 4; if (k > .45 && !H.bump) { H.bump = true; knock(tile(p.x), H.from.y + S) } if (k >= 1) { H.bump = false; land(H.from.y, 0) } return }
    const drop = tired => { fall(); H.nograb = tired ? 1.2 : .45 }, shut = barred(l.x, l.x + l.d) || solid(C(l.n), l.y, 1.5);
    // Pulling up lasts as long as jump is held. Past the knees he is up
    if (m === 'climb') { H.k += (I.jump || H.k > .55 ? 1 : -1.5) * dt / CLIMB; H.grip = max(.05, H.grip - dt / HOLD * .5); if (H.k <= 0) { H.k = 0; return I.use ? (mode('hang'), H.t = 9) : drop() } const a = soft(H.k * 1.5), b = soft(H.k * 1.7 - .7), end = rim(l.n, -l.d) + l.d * .5; p.y = l.y - HANG * (1 - a); p.x = l.x + (end - l.x) * b; if (H.k >= 1) { p.x = end; p.y = H.top = l.y; H.vx = H.vz = 0; tap.jump = 0; stand() } return }
    // Hanging by the hands: Shift holds, and only for so long
    if (!floor(C(l.n), l.y)) return drop(); H.grip -= dt / HOLD; if (H.grip <= 0) { H.grip = 0; g.sfx('step'); return drop(true) } if (H.t < .06) return; if (I.jump && !shut) { H.k = 0; tap.jump = 0; mode('climb', CLIMB); g.sfx('grab'); return } if (!I.use && !I.jump) drop()
  }
  const api = {
    put(i, y, f, drop) { p.x = C(i); p.y = y + drop; p.z = Z; Object.assign(H, { f, yaw: f * PI / 2, st: drop ? 'air' : 'run', armed: false, vx: 0, vz: 0, v: 0, vy: 0, skid: 0, bump: false, top: p.y, nograb: 9, late: 0, dur: 0, grip: 1, low: false, k: 0, l: null, spin: 0 }); mode(drop ? 'fall' : 'stand'); g.fight.enter() },
    step(dt) { H.t += dt; H.v = 0; if (H.st === 'run') walk(dt); else if (H.st === 'air') air(dt); else if (H.st !== 'dead') grip(dt); wasUse = I.use; if (H.st !== 'run' || H.mode === 'duel') H.skid = 0 },
    stand, mode, near: () => H.st === 'run' && (exit.o > .5 && abs(p.x - exit.x) < 1.25 && abs(p.y - exit.y) < .3 ? 'exit' : g.item() && H.mode !== 'take' && H.mode !== 'duel' ? 'item' : '')
  };
  g.fight = duel({ ...g, H, mode, stand, slide, floor, used }); api.fight = g.fight; return api;
}
