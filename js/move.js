import { W, S, Z } from './art.js';
import { C, tile, ground, hit, shut, knock, pin, exit, traps } from './world.js';
import { turning, stepped, braking } from './anim.js';
// Movement goes by the tile: every run, leap and climb ends on a tile centre. Timings are measured, not guessed
const { abs, sign, min, max, sin, PI, sqrt } = Math, clamp = (v, a, b) => max(a, min(b, v)), soft = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k));
const RUN = 5.2, CRAWL = 1.5, HOLD = 4, G = 9.81, HANG = 2.02, TURN = .44, RISE = .26, CLIMB = 1.25, LEAP = [[2, .5, .25], [3, .58, .5], [3, .6, .3]]; // tiles, seconds, height: standing, running, standing at the brink
export const H = { p: { x: 0, y: 0, z: Z }, f: 1, st: 'run', mode: 'stand', t: 0, hp: 3, grip: 1, low: false, k: 0, sword: false, armed: false, pose: 'idle' };
export function mover(g) {
  const { I, tap } = g, p = H.p, used = k => tap[k] > 0 && (tap[k] = 0, true); let key = '', dir = 0, pend = 0, pt = 0, wasUse = false, wasLow = false;
  const floor = (i, y) => abs(ground(C(i), y + .1) - y) < .15, free = (i, y, h = 1.7) => !hit(C(i), y + .05, h), way = (i, d, y) => !shut(i, d, y) && free(i + d, y), mode = (m, t = 0) => { H.mode = m; H.t = 0; H.dur = t };
  const steer = () => { const k = I.y ? 'y' + I.y : ''; if (k === key) return; key = k; H.fresh = k ? H.fresh : ''; dir = k ? g.dir(I) : 0; H.up = I.y > 0; if (dir) { pend = dir; pt = .22 } };
  const stand = () => { H.st = 'run'; mode('stand'); H.v = H.sp = H.edge = 0 }, fallTo = (x, vy = 0) => { H.st = 'air'; mode('fall'); H.gx = x; H.vy = vy; H.top = p.y; H.nograb = .12; H.late = H.carry = 0 };
  const go = (to, sp = RUN) => { H.goal = to; H.cap = sp; if (H.mode !== 'go') { mode('go'); H.sp = min(H.sp || 0, sp) } }, turn = d => { H.f = d; H.y0 = H.yaw; mode('turn', TURN); g.swing() };
  // One storey up: the lip ahead, else the edge of the floor overhead
  const ledge = () => { const i = tile(p.x), y = p.y + S, n = i + H.f; if (floor(n, y) && free(n, y, 1.4) && !hit(C(i), p.y + 1.2, S - .8)) return { n, y, d: H.f, x: C(i) + H.f * .64 }; if (floor(i, y) && free(i, y, 1.4) && !shut(i, H.f, p.y) && !hit(C(n), p.y + .3, S)) return { n: i, y, d: -H.f, x: C(i) + H.f * 1.36 } };
  const hang = (l, up) => { H.st = 'hang'; mode('hang'); H.l = l; l.wall = hit(C(l.n), l.y - HANG + .3, .8); H.pull = up; p.x = l.x; p.y = l.y - HANG; H.f = l.d; H.yaw = l.d * PI / 2; H.top = p.y; g.sfx('grab'); knock(l.n, l.y) };
  const hop = () => { H.edge = 0; mode('dip', .6) };
  const leap = kind => { const [n, dur, h] = LEAP[!kind && H.edge === H.f ? 2 : kind], i = tile(p.x), y = p.y; let k = 0; while (k < n && way(i + k * H.f, H.f, y)) k++; if (!k) return hop(); H.st = 'air'; mode('leap'); const x1 = C(i + k * H.f), q = abs(x1 - p.x) / (n * W); H.edge = 0; H.fly = { x0: p.x, x1, y, h, dur: max(.3, dur * min(1.12, q)), run: kind }; H.v = 0; H.top = y; g.sfx('jump') };
  const land = (y, fall) => { p.y = y; H.st = 'run'; H.sp = H.v = 0; const i = tile(p.x); if (traps.some(t => t.i === i && abs(t.y - y) < .1)) { p.x = C(i); pin(i); return g.die('pierced') } if (fall > S * 2.5) return g.die('fall'); g.sfx('land'); if (fall > .8) { p.x = C(i); mode('land', fall > S * 1.4 ? 2.1 : .7) } else stand(); if (fall > S * 1.4) g.hurt(1) };
  function walk(dt) {
    const i = tile(p.x), y = p.y, use = I.use, press = use && !wasUse, foe = g.foe(), m = H.mode, d = dir || pend;
    if (H.sword && foe && (m === 'stand' || m === 'go' || m === 'turn') && abs(foe.x - p.x) < 5.6) { H.armed = true; H.sp = H.edge = 0; H.f = sign(foe.x - p.x) || 1; mode('duel'); H.goal = p.x; pend = 0; key = '?'; g.sfx('draw'); return }
    if (m !== 'down' && m !== 'leave' && m !== 'go' && !floor(i, y)) { H.armed = false; fallTo(C(i)); H.top -= S; return } // A tile that gives way softens the drop
    H.grip = min(1, H.grip + dt / 2); if (m === 'stand' || m === 'go') H.low = I.low && !(foe && H.sword); else if (m !== 'turn') H.low = false; const push = I.low && !wasLow; wasLow = I.low;
    if (m === 'stand') {
      // Crouch with the drop behind him: over the edge, facing it
      if (push && !d) { const b = i - H.f, back = (p.x - C(i)) * H.f; if (back < .3 && !floor(b, y) && free(b, y - 2.2, 1.6) && !shut(i, -H.f, y)) { H.low = false; mode('down', 10 / 12); H.x0 = p.x; H.l = { n: i, y, d: H.f, x: C(i) - H.f * 1.36 }; g.sfx('grab'); return } }
      if ((H.up && (dir || pend) || press) && exit.o > .5 && abs(p.x - exit.x) < 2.2 && abs(y - exit.y) < .3) { H.x0 = p.x; pend = 0; H.up = false; return mode('leave') }
      if (used('jump')) { if (d === H.f && way(i, H.f, y)) mode('crouch', .5); else hop(); pend = 0; return }
      if (press && !d) { const it = g.item(); if (it) { g.take(it); return mode('take', it.k === 'sword' ? 2.1 : 1.8) } }
      if (d) { const held = !!dir; pend = 0; if (d !== H.f) return turn(d); const n = i + H.f;
        if (use || H.low) { if (H.edge === H.f) return H.fresh = key; if (!way(i, H.f, y)) return; go(floor(n, y) ? C(n) : C(i) + H.f * .62, H.low ? CRAWL : 1.7); H.edgeTo = floor(n, y) ? 0 : H.f; return }
        H.edgeTo = 0; if (way(i, H.f, y)) go(C(n)); else if (!held) g.sfx('step') }
    } else if (m === 'go') {
      if (H.t < .02) { H.x0 = p.x; H.D = .35 + .45 * abs(H.goal - p.x); H.creep = H.cap <= 2 && !H.low } const slow = H.creep, left = (H.goal - p.x) * H.f, e = tile(H.goal); if (!slow) H.cap = H.low ? CRAWL : use ? H.cap : RUN;
      if (!slow && dir === -H.f && H.sp > 4 && left > .3 && floor(e, y) && floor(tile(p.x), y) && !traps.some(t => t.i === e && abs(t.y - y) < .1)) { H.x0 = p.x; H.v0 = H.sp; pend = 0; g.sfx('step'); return mode('skid', max(.42, min(.75, 2.2 * left / H.sp))) }
      if (!slow && !H.low && used('jump')) { if (H.sp > 2.6) { pend = 0; return leap(1) } H.sp = 0; return mode('crouch', .17) }
      if (!slow && !use && dir === H.f && left < 1.15 && way(tile(H.goal), H.f, y) && (!H.low || floor(tile(H.goal) + H.f, y))) H.goal = C(tile(H.goal) + H.f);
      if (!slow) { const cap = min(H.cap, sqrt(22 * max(0, abs(H.goal - p.x))) + .12); H.sp = H.sp > cap ? max(cap, H.sp - 26 * dt) : min(cap, H.sp + (4 + 9 * min(1, H.t * 5)) * dt) } const s = min(left, !slow ? H.sp * dt : H.t >= H.D ? left : max(0, abs(H.goal - H.x0) * stepped(H.t / H.D) - abs(p.x - H.x0))); p.x += H.f * s; H.v = slow ? s / dt : H.sp; H.foot = (H.foot || 0) + s; if (H.foot > 1.6) { H.foot = 0; if (H.v > 2.4) g.sfx('step') }
      if (foe && !H.sword && (foe.x - p.x) * H.f > 0 && abs(foe.x - p.x) < 1.2) return stand(); const c = tile(p.x);
      if (H.v > 2 && traps.some(t => t.i === c && abs(t.y - y) < .1 && abs(t.x - p.x) < .7)) { p.x = C(c); pin(c); return g.die('pierced') }
      if (!floor(c, y) && abs(p.x - C(c)) < .82) { const gave = abs(p.x - C(c)) < .7; fallTo(C(c)); if (gave) H.top -= S; H.late = !slow && H.v > 3 ? .13 : 0; return }
      if (shut(c, H.f, y) && (p.x - C(c)) * H.f > .25) { p.x = H.goal = C(c); return stand() }
      if (left - s < .01) { const e = H.edgeTo; p.x = H.goal; if (dir === H.f && !use && !slow && !H.low && way(tile(p.x), H.f, y) && floor(tile(p.x), y)) go(C(tile(p.x) + H.f)); else { stand(); H.edge = e; if (e) { H.fresh = key; pend = 0 } } }
    } else if (m === 'turn') { H.yaw = H.f * (PI / 2 - turning(H.t / TURN)); if (H.t >= TURN) { H.yaw = H.f * PI / 2; stand() } }
    else if (m === 'skid') { const k = min(1, H.t / H.dur), x = H.x0 + (H.goal - H.x0) * braking(k); H.v = abs(x - p.x) / dt; p.x = x; if (k >= 1) { p.x = H.goal; H.f = -H.f; H.edgeTo = 0; g.swing(); mode('turn', TURN) } }
    else if (m === 'away') { if (H.t >= H.dur) { H.armed = false; const c = C(i); if (abs(c - p.x) > .05) H.f = sign(c - p.x); H.yaw = H.f * PI / 2; H.sp = H.edgeTo = 0; H.goal = c; mode('go'); H.cap = 1.7; key = '?' } }
    else if (m === 'land' || m === 'take') { if (m === 'land' && dir && H.t > (H.dur > 1.5 ? 1.6 : .32) && H.t < H.dur) { H.t = H.dur; pend = dir } if (H.t >= H.dur) { if (m === 'take') H.armed = false; stand() } }
    else if (m === 'crouch') { if (H.t >= H.dur) leap(0) }
    else if (m === 'dip') { if (H.t >= H.dur) { const l = ledge(); H.st = 'climb'; H.from = { ...p }; H.l = l; g.sfx('jump'); if (l && (I.use || I.jump)) mode('rise', RISE); else mode('hop', .6) } }
    else if (m === 'down') { const l = H.l, k = H.t / H.dur, b = soft(k * 1.7), c = soft(k * 1.9 - .8); p.x = H.x0 + (l.x - H.x0) * b; p.y = l.y - HANG * c; if (k >= 1) { if (I.use && H.grip > .08) hang(l, false); else { fallTo(l.x - 0); H.gx = C(tile(l.x)); H.vy = -1; H.nograb = .5 } } }
    else if (m === 'leave') { const a = soft(H.t / .5), k = clamp((H.t - .4) / 2, 0, 1); H.yaw = H.f * (PI / 2 + PI / 2 * a); p.x = H.x0 + (exit.x - H.x0) * soft(H.t / .8); H.z0 = H.t < .02 ? p.z : H.z0; p.z = H.z0 - k * (H.z0 + 2.1); p.y = exit.y + .3 * max(0, Math.ceil((-p.z - .03) / .42)); H.v = H.t > .15 ? 1.75 : .5; if (k >= 1) g.leave() }
    else if (m === 'duel') fence(dt, foe, d);
  }
  // Sideways across the passage, between the piers
  const side = dt => { const m = H.mode, ok = H.st === 'run' && (m === 'stand' || m === 'go' || m === 'crouch' || m === 'land'), to = ok ? I.x * H.f * (H.low ? .9 : m === 'go' ? 1.7 : m === 'stand' ? 1.25 : 0) : 0; H.vz = (H.vz || 0) + (to - (H.vz || 0)) * min(1, dt * 9); if (m === 'leave') return; if (m === 'duel' || m === 'take' || m === 'dip') p.z += (Z - p.z) * min(1, dt * 5); else if (ok) { const z = clamp(p.z + H.vz * dt, .82, 1.96); if (z !== p.z + H.vz * dt) H.vz = 0; p.z = z } };
  // Fencing: a tap is a pace, the blade comes out and goes away by itself
  function fence(dt, e, d) {
    const far = e ? abs(e.x - p.x) : 99; if (!e || far > 7) { tap.sword = tap.parry = 0; H.calm += dt; H.pace = 0; if (H.calm > .9) { g.sfx('draw'); mode('away', 5 / 12) } return } H.calm = 0; tap.jump = 0;
    const f = sign(e.x - p.x) || H.f; H.f = f; H.yaw += (f * PI / 2 - H.yaw) * min(1, dt * 14); const safe = x => { const i = tile(x), c = tile(p.x); return floor(i, p.y) && free(i, p.y) && !(c !== i && shut(c, sign(x - p.x), p.y)) };
    if (abs(H.push || 0) > .05) { const x = p.x + H.push * dt; if (safe(x + sign(H.push) * .4)) p.x = x; H.push *= Math.exp(-7 * dt); H.goal = p.x; if (H.stun > 0) return }
    if (used('sword') && H.slash < .06) { H.slash = .67; H.struck = false; H.parry = 0; if (far > 1.7 && safe(p.x + f * .5)) H.goal = p.x + f * .4 } if (used('parry') && H.slash <= 0 && H.parry < -.08) H.parry = .38;
    if (d && abs(H.goal - p.x) < .03 && H.slash <= 0) { const x = p.x + d * .8; if ((d !== f || far > 1.95) && safe(x + d * .3)) { H.goal = x; g.sfx('step') } pend = 0 }
    const q = H.goal - p.x, s = sign(q) * min(abs(q), 3.1 * dt); p.x += s; H.pace = s / dt * f; const gap = 1.15 - abs(e.x - p.x); if (gap > 0 && safe(p.x - f * gap)) { p.x -= f * gap; H.goal = p.x }
    if (H.slash > 0 && H.slash < .42 && !H.struck) { H.struck = true; g.sfx('swing'); if (abs(e.x - p.x) < 2.35) g.strike(e) }
  }
  function air(dt) {
    if (H.mode === 'leap') { const f = H.fly, k = min(1, H.t / f.dur); p.x = f.x0 + (f.x1 - f.x0) * k; p.y = f.y + f.h * 4 * k * (1 - k); if (k < 1) return; p.y = f.y; const i = tile(p.x); if (!floor(i, f.y)) { fallTo(p.x, -1.5); H.nograb = 0; H.carry = f.run ? C(i + H.f * 2) : 0; return } // A missed leap flies on
      land(f.y, 0); if (H.st === 'run') { if (f.run && dir === H.f && !I.use && way(i, H.f, f.y)) { H.edgeTo = 0; go(C(i + H.f)); H.sp = RUN * .9 } else mode('land', .16) } return }
    if ((H.late -= dt) > 0 && used('jump')) { p.x = C(tile(p.x) - H.f) + H.f * .9; p.y = H.top; H.late = 0; return leap(1) }
    H.nograb -= dt; H.vy = max(-15, H.vy - G * dt); let gx = H.gx, l = null; const i = tile(p.x), n = i + H.f;
    if (I.use && H.nograb <= 0 && H.grip > .08) { const y = ground(C(n), p.y + HANG + .35); if (y > p.y + 1.2 && free(n, y, 1.4) && !hit(p.x, p.y + 1, .6)) l = { n, y, d: H.f, x: C(i) + H.f * .64 }; gx = C(i) + H.f * .64 }
    if (H.carry && !l) { const q = tile(p.x + H.f * 1.3); if (q === i || !hit(C(q), p.y + .05, 1.6)) gx = H.gx = (H.carry - p.x) * H.f > 0 ? H.carry : H.gx; else { H.carry = 0; H.gx = gx = C(i) } }
    const q = gx - p.x; p.x += sign(q) * min(abs(q), H.carry ? 7.5 * dt : min(4.6, abs(q) * 6 + .25) * dt); const y = p.y + H.vy * dt; if (l && y <= l.y - HANG && abs(p.x - l.x) < .3) return hang(l, false); const f = ground(p.x, p.y + .05); if (y <= f) land(f, H.top - f); else p.y = y;
  }
  function grip(dt) {
    const l = H.l, m = H.mode, k = H.t / (H.dur || 1);
    if (m === 'rise') { p.x = H.from.x + (l.x - H.from.x) * soft(k); p.y = H.from.y + (l.y - HANG - H.from.y) * sin(min(1, k) * PI / 2); if (l.d !== H.f) H.yaw = H.f * PI / 2 * (1 - 2 * soft(k)); if (k >= 1) hang(l, true); return }
    // Straight up. Holding Shift or jump on the way takes the ledge, otherwise he comes back down
    if (m === 'hop') { const s = min(1, k), up = 4 * s * (1 - s); if (l && k > .2 && k < .7 && (I.use || I.jump) && H.grip > .08) { H.from = { ...p }; return mode('rise', .16) } p.y = H.from.y + .62 * up; H.vy = (1 - 2 * s) * 4; if (k > .45 && !H.bump) { H.bump = true; knock(tile(p.x), H.from.y + S) } if (k >= 1) { H.bump = false; p.y = H.from.y; land(p.y, 0); mode('land', .18) } return }
    const drop = tired => { fallTo(C(tile(l.x))); H.fresh = key; H.nograb = tired ? 1.2 : .45 }, barred = shut(tile(l.x), l.d, l.y) || !free(l.n, l.y, 1.5);
    // Pulling up lasts as long as jump is held. Past the knees he is up
    if (m === 'climb') { H.k += (I.jump || H.k > .6 ? 1 : -1.5) * dt / CLIMB; H.grip = max(.05, H.grip - dt / HOLD * .5); if (H.k <= 0) { H.k = 0; return I.use ? (mode('hang'), H.t = 9) : drop() } const a = soft(H.k * 1.5), b = soft(H.k * 1.7 - .7); p.y = l.y - HANG * (1 - a); p.x = l.x + (C(l.n) - l.x) * b; if (H.k >= 1) { p.x = C(l.n); p.y = H.top = l.y; H.fresh = key; stand() } return }
    // Hanging by the hands: Shift holds, and only for so long
    if (!floor(l.n, l.y)) return drop(); H.grip -= dt / HOLD; if (H.grip <= 0) { H.grip = 0; g.sfx('step'); return drop(true) } if (H.t < .1) return; if (I.jump && !barred) { H.k = 0; tap.jump = 0; mode('climb', CLIMB); g.sfx('grab'); return } if (!I.use && !I.jump) drop()
  }
  const POSE = { land: 'land', crouch: 'ready', dip: 'ready', rise: 'up', hop: 'hop', climb: 'climb', hang: 'hang', leap: 'leap', fall: 'fall', down: 'climb' };
  return {
    put(i, y, f, drop) { p.x = C(i); p.y = y + drop; p.z = Z; Object.assign(H, { f, yaw: f * PI / 2, st: drop ? 'air' : 'run', armed: false, slash: 0, parry: 0, stun: 0, push: 0, calm: 0, pace: 0, sp: 0, v: 0, vy: 0, edge: 0, edgeTo: 0, held: false, bump: false, gx: C(i), top: p.y, nograb: 9, late: 0, carry: 0, dur: 0, up: false, grip: 1, low: false, k: 0, vz: 0, l: null }); mode(drop ? 'fall' : 'stand'); key = ''; dir = pend = 0 },
    step(dt) { H.t += dt; H.slash -= dt; H.parry -= dt; H.stun -= dt; steer(); side(dt); if (pend && (pt -= dt) <= 0 && !dir) pend = 0; H.v = 0; if (H.st === 'run') walk(dt); else if (H.st === 'air') air(dt); else if (H.st !== 'dead') grip(dt); wasUse = I.use; if (H.st === 'dead') return; const m = H.mode; if (m !== 'duel') H.pace = 0; H.pose = m === 'duel' ? H.stun > 0 ? 'hurt' : H.slash > .42 ? 'wind' : H.slash > 0 ? 'slash' : H.parry > 0 ? 'parry' : 'guard' : m === 'take' ? H.t < .45 ? 'take' : 'raise' : m === 'land' && H.dur < .2 ? 'ready' : m === 'land' && H.t > H.dur - .22 ? 'ready' : POSE[m] || 'idle' },
    speed: () => H.mode === 'go' || H.mode === 'leave' ? H.v : H.mode === 'duel' ? abs(H.pace) : 0
  };
}
