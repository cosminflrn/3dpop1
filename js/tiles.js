import * as T from 'three';
import { mat, mesh, bev, K } from './mat.js';
import { blade } from './world.js';
// Stacked halls move by the tile, 2 m each: every run, leap and climb ends on a tile centre. Two lanes, z 3 and z 5
const { abs, sign, floor, min, max, sin, cos, atan2, round, PI, hypot } = Math, C = i => i * 2 + 1, tile = x => floor(x / 2), clamp = (v, a, b) => max(a, min(b, v)), soft = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), wrap = a => atan2(sin(a), cos(a));
const RUN = 5.15, G = 9.81, HANG = 1.85, S = 3, TURN = .26, UP = .34, CLIMB = .95, LEAP = [[2, .5, .34], [3, .56, .42], [3, .62, .42]]; // tiles, seconds, height: standing, running, standing at the brink
export function tiles(g) {
  const { H, I, tap, cam } = g, sfx = k => g.sfx(k), used = k => tap[k] > 0 && (tap[k] = 0, true); let key = '', dir = null, pend = null, wasStep = false, first = false, ey = 0, bob = 0, head = 0, spring = 0;
  const ground = (i, y, r = .05) => abs(g.W.ground(C(i), y + .1, H.p.z, r) - y) < .15, free = (i, y, h = 1.6) => !g.W.hit(C(i), y + .05, H.p.z, .2, h);
  const shut = (i, d, y) => { const k = d > 0 ? i : i - 1; for (const n in g.G) { const q = g.G[n]; if (n !== 'door' && q.tile === k && abs(q.f - y) < .5 && q.o < .62) return true } return false }, way = (i, d, y) => !shut(i, d, y) && free(i + d, y);
  const mode = (m, t = 0) => { H.mode = m; H.t = 0; H.dur = t }, near = () => { const e = g.E; return e && !e.dead && e.st !== 'dead' && abs(e.p.y - H.p.y) < 1 && H.p.x > e.area[0] * 2 - .5 && H.p.x < e.area[2] * 2 + 2.5 && abs(e.p.x - H.p.x) < 8 ? e : null };
  // Facing for W is the wall-aligned way the view points
  const steer = () => {
    const a = abs(I.x) > abs(I.y) ? [sign(I.x), 0] : [0, sign(I.y)], k = hypot(I.x, I.y) > .45 ? a.join() : ''; if (k === key) return; key = k; if (!k) { dir = null; H.fresh = ''; return }
    const e = H.mode === 'duel' && near(); if (e) { const f = sign(e.p.x - H.p.x) || 1; dir = { x: a[1] * f, z: 0, back: false } } else { const q = g.yaw(), n = round(q / (PI / 2)) * PI / 2, fx = round(sin(n)), fz = round(cos(n)); dir = { x: fx * a[1] - fz * a[0], z: fz * a[1] + fx * a[0], back: a[1] < 0 } } pend = { ...dir, t: .22 };
  };
  const face = d => { H.f = d; H.yaw = d * PI / 2 }, stand = () => { H.st = 'run'; mode('stand'); H.v.set(0, 0, 0); H.sp = 0; H.edge = 0 };
  const turn = (d, go) => { H.f = d; H.y0 = H.yaw; mode('turn', TURN); H.then = go; g.swing() };
  const fallTo = (x, vy = 0) => { H.st = 'air'; mode('fall'); H.gx = x; H.late = 0; H.carry = 0; H.v.set(0, vy, 0); H.top = H.p.y; H.nograb = .12 };
  const go = (to, sp = RUN) => { H.goal = to; H.cap = sp; if (H.mode !== 'go') { mode('go'); H.sp = min(H.sp || 0, sp) } };
  // One storey up: the lip ahead, else the edge of the floor overhead
  const ledge = () => {
    const i = tile(H.p.x), y = H.p.y + S, n = i + H.f; if (ground(n, y) && free(n, y, 1.4) && !g.W.hit(C(i), H.p.y + 1.2, H.p.z, .2, 2.4)) return { n, y, d: H.f, x: C(i) + H.f * .66 };
    if (ground(i, y) && free(i, y, 1.4) && !shut(i, H.f, H.p.y) && !g.W.hit(C(n), H.p.y + .3, H.p.z, .2, 3.2)) return { n: i, y, d: -H.f, x: C(i) + H.f * 1.34 };
  };
  const touchTile = l => { for (const s of g.W.slabs) if (s.t < 0 && s.tile === l.n && abs(s.y - l.y) < .1) { s.t = 0; sfx('rattle') } };
  const hang = (l, up) => { H.st = 'hang'; mode('hang'); H.l = l; H.up = up; H.p.x = l.x; H.p.y = l.y - HANG; H.v.set(0, 0, 0); H.f = l.d; H.yaw = l.d * PI / 2; H.top = H.p.y; sfx('grab'); touchTile(l) };
  const leap = kind => {
    const [n, dur, h] = LEAP[!kind && H.edge === H.f ? 2 : kind], i = tile(H.p.x), y = H.p.y; let k = 0; while (k < n && way(i + k * H.f, H.f, y)) k++; if (!k) return hop();
    H.st = 'air'; mode('leap'); const x1 = C(i + k * H.f), q = abs(x1 - H.p.x) / (n * 2); H.edge = 0; H.fly = { x0: H.p.x, x1, y, h, dur: max(.3, dur * min(1.12, q)), run: kind }; H.v.set(0, 0, 0); H.top = y; sfx('jump');
  };
  const hop = () => { H.edge = 0; mode('dip', .3) };
  const land = (y, fall) => {
    H.p.y = y; H.st = 'run'; H.v.y = 0; H.sp = 0; const i = tile(H.p.x); if (g.W.traps.some(t => abs(t.x - H.p.x) < 1 && abs(t.y - y) < .1)) { H.p.x = C(i); g.pin(i, y); return g.die('') } if (fall > 7.6) return g.die('');
    sfx('land'); if (fall > .8) { H.p.x = C(i); mode('land', fall > 4 ? 1.1 : .7) } else stand(); if (fall > 4) { H.inv = 0; g.hurt(1, '') }
  };
  // Ground
  function walk(dt) {
    const p = H.p, i = tile(p.x), y = p.y, shift = I.step, duel = near(), press = shift && !wasStep; const d = dir || pend, m = H.mode;
    if (H.sword && duel && m !== 'duel' && (m === 'stand' || m === 'go' || m === 'turn') && abs(duel.p.x - p.x) < 5.6) { H.armed = true; H.sp = 0; H.edge = 0; H.f = sign(duel.p.x - p.x) || 1; mode('duel'); H.goal = p.x; pend = null; key = '?'; sfx('draw'); return }
    if (m !== 'down' && m !== 'leave' && m !== 'go' && !ground(i, y)) { H.armed = false; fallTo(C(i)); H.top -= S; return } // A tile that gives way softens the drop
    if (m !== 'duel') p.z += (H.lane - p.z) * min(1, dt * 11);
    if (m === 'stand') {
      if (used('jump')) { if (d && d.x === H.f && way(i, H.f, y)) { mode('crouch', .24); H.then = 0 } else hop(); pend = null; return }
      if (press && !d) { const it = g.item(); if (it) { g.take(it); mode('take', it.k === 'sword' ? 1.1 : .9); return } }
      if (d && d.z) { const door = g.G.door; if (d.z < 0 && door.o > .55 && abs(p.x - door.x) < 1 && abs(y - door.f) < .3) { mode('leave'); H.z0 = p.z; pend = null; return } const z = clamp(H.lane + d.z * 2, 3, 5); if (z !== H.lane) { H.lane = z; sfx('step'); mode('side', .3) } pend = null; return }
      if (d && d.x) {
        const back = d.back, held = !!dir; pend = null; if (d.x !== H.f) return turn(d.x, !back); const n = i + H.f;
        if (shift) { if (H.edge === H.f) { if (H.fresh !== key && free(n, y - 2, 1.5)) { mode('down', .6); H.l = { n: i, y, d: -H.f, x: C(i) + H.f * 1.34 }; sfx('grab') } return } H.fresh = key; if (!way(i, H.f, y)) return; go(ground(n, y) ? C(n) : C(i) + H.f * .62, 1.7); H.edgeTo = ground(n, y) ? 0 : H.f; return }
        H.edgeTo = 0; if (way(i, H.f, y)) go(C(n)); else if (!held) sfx('step');
      }
    } else if (m === 'go') {
      const left = (H.goal - p.x) * H.f, gi = tile(H.goal); if (H.cap > 2 && used('jump')) { if (H.sp > 2.6) { pend = null; return leap(1) } H.sp = 0; mode('crouch', .12); H.then = 0; return }
      if (H.cap > 2 && !shift && dir && dir.x === H.f && left < .8 && way(gi, H.f, y)) H.goal = C(gi + H.f);
      H.sp = min(H.cap, H.sp + 13 * dt, Math.sqrt(2 * 17 * max(0, abs(H.goal - p.x))) + .25); const s = min(left, H.sp * dt); p.x += H.f * s; H.v.x = H.f * H.sp; H.foot += s; if (H.foot > 1.3) { H.foot = 0; if (H.cap > 2) sfx('step') }
      if (duel && !H.sword && (duel.p.x - p.x) * H.f > 0 && abs(duel.p.x - p.x) < 1.2) return stand();
      if (!ground(tile(p.x), y) && abs(p.x - C(tile(p.x))) < .82) { const gave = abs(p.x - C(tile(p.x))) < .7; fallTo(C(tile(p.x))); if (gave) H.top -= S; H.late = H.cap > 2 ? .13 : 0; return }
      if (shut(tile(p.x), H.f, y) && (p.x - C(tile(p.x))) * H.f > .25) { p.x = C(tile(p.x)) + H.f * .2; H.goal = C(tile(p.x)); if ((H.goal - p.x) * H.f <= 0) { p.x = H.goal; return stand() } }
      if (left - s < .01) { const e = H.edgeTo; p.x = H.goal; if (dir && dir.x === H.f && !shift && way(i, H.f, y) && H.cap > 2 && ground(tile(p.x), y)) go(C(tile(p.x) + H.f)); else { stand(); H.edge = e; if (e) { H.fresh = key; pend = null } } }
    } else if (m === 'turn') { H.yaw = H.y0 + wrap(H.f * PI / 2 - H.y0 + .01) * soft(H.t / TURN); if (H.t >= TURN) { const n = H.then; face(H.f); stand(); if (n && !dir) pend = { x: H.f, z: 0, back: false, t: .2 }; if (dir) dir.back = false } }
    else if (m === 'side' || m === 'land' || m === 'take') { if (H.t >= H.dur) { if (m === 'take') H.armed = false; stand() } }
    else if (m === 'crouch') { if (H.t >= H.dur) leap(H.then) }
    else if (m === 'dip') { if (H.t >= H.dur) { const l = ledge(); H.st = 'climb'; if (l) { H.l = l; mode('rise', UP) } else mode('hop', .56); H.from = p.clone(); sfx('jump') } }
    else if (m === 'down') { const l = H.l, k = H.t / H.dur, b = soft(k * 1.5), c = soft(k * 2 - 1); H.yaw = H.f * PI / 2 + PI * soft(k * 1.6); p.x = C(l.n) + H.f * (.62 + .72 * b); p.y = l.y - HANG * c; if (k >= 1) { hang(l, false) } }
    else if (m === 'leave') { const k = clamp(H.t / 1.7, 0, 1); H.yaw += wrap(PI - H.yaw) * min(1, dt * 10); p.x += (g.G.door.x - p.x) * min(1, dt * 6); p.z = H.z0 + (.7 - H.z0) * k; p.y = g.G.door.f + 1.4 * clamp((1.5 - p.z) / 1.5, 0, 1); H.v.z = -1.6; if (k >= 1) { p.y = g.G.door.f; g.leave() } }
    else if (m === 'duel') fence(dt, duel, d);
  }
  // Fencing: a tap is a pace, the blade comes out and goes away by itself
  function fence(dt, e, d) {
    const p = H.p, far = e ? abs(e.p.x - p.x) : 99; if (!e || far > 7) { tap.sword = tap.parry = 0; H.calm += dt; if (H.calm > .8) { H.armed = false; sfx('draw'); const c = C(tile(p.x)); face(sign(c - p.x) || H.f); H.sp = 0; H.edgeTo = 0; H.goal = c; if (abs(c - p.x) > .05) { mode('go'); H.cap = 1.7 } else stand(); key = '?' } return } H.calm = 0; tap.jump = 0;
    const f = sign(e.p.x - p.x) || H.f; H.f = f; H.yaw += wrap(f * PI / 2 - H.yaw) * min(1, dt * 14); const safe = x => { const i = tile(x); return ground(i, p.y) && free(i, p.y) && !(tile(p.x) !== i && shut(tile(p.x), sign(x - p.x), p.y)) };
    if (abs(H.v.x) > .05 && H.stun > 0) { const x = p.x + H.v.x * dt; if (safe(x + sign(H.v.x) * .4)) p.x = x; H.v.x *= Math.exp(-7 * dt); H.goal = p.x; return } H.v.x = 0;
    if (used('sword') && H.slash < .06) { H.slash = .5; H.struck = false; H.parry = 0; if (far > 1.7 && safe(p.x + f * .5)) H.goal = p.x + f * .4 } if (used('parry') && H.slash <= 0 && H.parry < -.08) H.parry = .38;
    if (d && d.x && abs(H.goal - p.x) < .03 && H.slash <= 0) { const x = p.x + d.x * .8; if ((d.x !== f || far > 1.95) && safe(x + d.x * .3)) { H.goal = x; sfx('step') } if (pend) pend = null }
    const q = H.goal - p.x, s = sign(q) * min(abs(q), 3.1 * dt); p.x += s; H.v.x = 0; H.pace = s / dt * f; const gap = 1.15 - abs(e.p.x - p.x); if (gap > 0 && safe(p.x - f * gap)) { p.x -= f * gap; H.goal = p.x }
    if (H.slash > 0 && H.slash < .32 && !H.struck) { H.struck = true; sfx('swing'); if (abs(e.p.x - p.x) < 2.35) g.strike(new T.Vector3(e.p.x - p.x, 0, e.p.z - p.z)) }
  }
  function air(dt) {
    const p = H.p; if (H.mode === 'leap') {
      const f = H.fly, k = min(1, H.t / f.dur); p.x = f.x0 + (f.x1 - f.x0) * k; p.y = f.y + f.h * 4 * k * (1 - k); H.v.x = 0; if (k < 1) return; p.y = f.y; const i = tile(p.x); if (!ground(i, f.y)) { fallTo(p.x, -1.5); H.nograb = 0; H.carry = f.run ? C(i + H.f * 2) : 0; return } // A missed leap flies on
      H.v.x = 0; land(f.y, 0); if (H.st === 'run') { if (f.run && dir && dir.x === H.f && !I.step && way(i, H.f, f.y)) { H.edgeTo = 0; go(C(i + H.f)); H.sp = RUN * .9 } else mode('land', .16) } return
    }
    if ((H.late -= dt) > 0 && used('jump')) { p.x = C(tile(p.x) - H.f) + H.f * .9; p.y = H.top; H.late = 0; return leap(1) }
    H.nograb -= dt; H.v.y = max(-15, H.v.y - G * dt); let gx = H.gx; const i = tile(p.x), n = i + H.f; let l = null;
    if (I.step && H.nograb <= 0) { const y = g.W.ground(C(n), p.y + 2.2, p.z, .05); if (y > p.y + 1.2 && free(n, y, 1.4)) l = { n, y, d: H.f, x: C(i) + H.f * .66 }; gx = C(i) + H.f * .66 }
    if (H.carry && !l) { const q = tile(p.x + H.f * 1.3); if (q === i || !g.W.hit(C(q), p.y + .05, p.z, .2, 1.6)) gx = H.gx = (H.carry - p.x) * H.f > 0 ? H.carry : H.gx; else { H.carry = 0; H.gx = gx = C(i) } }
    const q = gx - p.x; p.x += sign(q) * min(abs(q), (H.carry ? 7.5 : 3.4) * dt); let y = p.y + H.v.y * dt; if (l && y <= l.y - HANG && abs(p.x - l.x) < .3) return hang(l, false);
    const f = g.W.ground(p.x, p.y + .05, p.z, .05); if (y <= f) land(f, H.top - f); else p.y = y;
  }
  function grip() {
    const p = H.p, l = H.l, m = H.mode, k = H.t / (H.dur || 1);
    if (m === 'rise') { p.x = H.from.x + (l.x - H.from.x) * soft(k); p.y = H.from.y + (l.y - HANG - H.from.y) * Math.sin(min(1, k) * PI / 2); if (l.d !== H.f) H.yaw = H.f * PI / 2 + PI * soft(k); if (k >= 1) hang(l, true); return }
    if (m === 'hop') { const s = min(1, k); p.y = H.from.y + .55 * 4 * s * (1 - s); if (k > .45 && !H.bump) { H.bump = true; for (const q of g.W.slabs) if (q.t < 0 && q.tile === tile(p.x) && abs(q.y - H.from.y - S) < .1) { q.t = 0; sfx('rattle') } } if (k >= 1) { H.bump = false; p.y = H.from.y; land(p.y, 0); mode('land', .12) } return }
    if (m === 'climb') { const a = soft(k * 1.7), b = soft(k * 1.7 - .7); p.y = l.y - HANG * (1 - a); p.x = l.x + (C(l.n) - l.x) * b; if (k >= 1) { p.x = C(l.n); p.y = l.y; H.top = p.y; stand() } return }
    // Hanging: Shift holds on. W or Space climbs. Letting go drops
    if (I.step) H.held = true; const barred = shut(tile(l.x), l.d, l.y) || !free(l.n, l.y, 1.5), want = used('jump') || dir && dir.x === l.d && key !== H.fresh && H.t > .1; if (!ground(l.n, l.y)) return fallTo(C(tile(l.x))); if (H.t < .14) return;
    if ((want || H.up && !H.held) && !barred) { H.held = false; pend = null; mode('climb', CLIMB); sfx('grab'); return } if (!I.step) { H.held = false; H.fresh = key; fallTo(C(tile(l.x))); H.nograb = .5 }
  }
  const POSE = { stand: 'idle', go: 'idle', turn: 'idle', side: 'idle', leave: 'idle', land: 'crouch', crouch: 'crouch', dip: 'ready', take: 'take', rise: 'up', hop: 'up', climb: 'climb', hang: 'hang', leap: 'leap', fall: 'fall', down: 'climb' };
  return {
    reset() { key = ''; dir = pend = null; H.lane = 3; H.f = sign(sin(H.yaw)) || 1; H.mode = H.st === 'air' ? 'fall' : 'stand'; H.gx = H.p.x; H.sp = H.edge = H.edgeTo = 0; H.held = H.bump = false; H.dur = 0; H.calm = 0; H.pace = 0; ey = H.p.y },
    get mode() { return H.mode }, get first() { return first }, get hanging() { return H.st === 'hang' ? H.l : null },
    step(dt) {
      H.t += dt; H.inv -= dt; H.slash -= dt; H.parry -= dt; H.stun -= dt; H.take = 0; steer(); if (pend && (pend.t -= dt) <= 0 && !dir) pend = null; if (H.st === 'run') walk(dt); else if (H.st === 'air') air(dt); else grip(); wasStep = I.step; if (H.st === 'dead') return;
      const m = H.mode; H.pose = m === 'duel' ? H.stun > 0 ? 'hurt' : H.slash > .33 ? 'wind' : H.slash > 0 ? 'slash' : H.parry > 0 ? 'parry' : 'guard' : H.took > 0 ? 'raise' : POSE[m] || 'idle'; if (m === 'take' && H.t > .55) H.pose = 'raise'; H.pace = m === 'duel' ? H.pace : 0;
    },
    // Ground speed for the legs
    speed: () => H.mode === 'go' ? H.sp : H.mode === 'side' ? 2.4 : H.mode === 'leave' ? 1.6 : H.mode === 'duel' ? abs(H.pace) : H.st === 'air' ? 4 : 0,
    toggle() { first = !first; head = 0 },
    camera(dt, drag, cy, cp, shake) {
      const p = H.p, dead = H.st === 'dead', lag = H.st === 'air' && p.y < ey ? 14 : 9; ey += (p.y - ey) * min(1, dt * lag); if (abs(p.y - ey) > 3) ey = p.y; const v = this.speed(), rs = (Math.random() - .5) * shake * .25;
      if (first) {
        bob += v * dt * 2.9; const duck = { crouch: .45, land: .6 * (1 - clamp(H.t / (H.dur || 1), 0, 1)), dip: .25, take: .5 * sin(clamp(H.t / (H.dur || 1), 0, 1) * PI) }[H.mode] || 0; head += (duck - head) * min(1, dt * 14); const rise = H.mode === 'climb' ? .12 * sin(clamp(H.t / CLIMB, 0, 1) * PI) : 0, y = dead ? p.y + max(.25, 1.55 - H.t * 2.6) : p.y + 1.56 - head + rise + (v > .5 && H.st === 'run' ? abs(sin(bob)) * .035 : 0), f = H.st === 'hang' || H.st === 'climb' ? 0 : .08;
        cam.position.set(p.x + sin(cy) * f, y + rs, p.z + cos(cy) * f); cam.lookAt(cam.position.x + sin(cy) * cos(cp), cam.position.y - sin(cp), cam.position.z + cos(cy) * cos(cp)); if (dead) cam.rotateZ(min(1, H.t * 1.6) * .5); return;
      }
      const t = new T.Vector3(p.x, ey + (dead ? .5 : H.st === 'hang' ? 1.7 : 1.35), p.z + (4 - p.z) * .55), D = new T.Vector3(-sin(cy) * cos(cp), sin(cp), -cos(cy) * cos(cp)), far = H.mode === 'duel' ? 3.7 : 3.5; let d = .25;
      const bad = (x, y, z) => g.W.hit(x, y - .2, z, .24, .4) || (z < 2.75 || z > 5.25) && g.L.posts.has(tile(x) + ',' + floor((y + .3) / S) * S) && abs(x - C(tile(x))) < .65; while (d < far && !bad(t.x + D.x * d, t.y + D.y * d, t.z + D.z * d)) d += .08; d = max(.25, d - .08); spring = d < spring ? d : spring + (d - spring) * min(1, dt * 5);
      cam.position.copy(t).addScaledVector(D, spring); cam.position.y += rs; cam.lookAt(t.x, t.y, t.z);
    },
    seen: () => !first && spring > .8, near
  };
}
// First-person arms: drawn after the world with a clean depth buffer, so walls never cut them
export function arms() {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .02, 5), skin = mat(0xc88a68, { k: K.skin }), wrapM = mat(0xf0ece0, { k: K.cloth }), P = (o, geo, m, x, y, z) => { const q = mesh(geo, m); q.position.set(x, y, z); q.castShadow = false; q.frustumCulled = false; o.add(q); return q };
  const make = s => { const a = new T.Group(); P(a, new T.CylinderGeometry(.036, .05, .34, 10).rotateX(PI / 2), skin, 0, 0, .23); P(a, new T.CylinderGeometry(.041, .044, .1, 10).rotateX(PI / 2), wrapM, 0, 0, .12); P(a, bev(.078, .05, .1, .018), skin, 0, 0, 0); for (let i = 0; i < 4; i++) P(a, bev(.0175, .032, .062, .007), skin, (i - 1.5) * .019, -.008, -.066); P(a, bev(.022, .024, .06, .008), skin, -s * .046, -.004, -.035).rotation.y = s * .5; scene.add(a); return a }, R = make(1), L = make(-1), sw = blade(false, .82); sw.traverse(o => { o.frustumCulled = o.castShadow = false }); sw.position.set(0, .0, -.03); sw.rotation.x = -PI / 2; R.add(sw);
  // [x, y, z, pitch, yaw, roll] right, left. Out of sight unless busy
  const A = { idle: [.3, -.62, -.4, 0, 0, 0, -.3, -.62, -.4, 0, 0, 0], run: [.25, -.36, -.42, .5, .1, 0, -.25, -.36, -.42, .5, -.1, 0], leap: [.24, -.24, -.55, .3, 0, 0, -.24, -.2, -.55, .3, 0, 0], fall: [.34, -.16, -.5, .7, .3, 0, -.34, -.16, -.5, .7, -.3, 0], rise: [.2, .16, -.56, .75, 0, 0, -.2, .16, -.56, .75, 0, 0], hang: [.21, .17, -.55, .7, 0, 0, -.21, .17, -.55, .7, 0, 0], climb: [.24, -.3, -.4, -.1, .3, 0, -.24, -.3, -.4, -.1, -.3, 0], guard: [.2, -.2, -.5, .32, .18, 0, -.36, -.6, -.4, 0, 0, 0], wind: [.3, .02, -.42, 1.25, -.2, -.3, -.36, -.6, -.4, 0, 0, 0], slash: [.05, -.17, -.74, -.04, .06, .5, -.36, -.6, -.4, 0, 0, 0], parry: [.14, -.12, -.5, .75, 1.1, .3, -.36, -.6, -.4, 0, 0, 0], hurt: [.3, -.3, -.42, .8, -.3, 0, -.34, -.6, -.4, 0, 0, 0], take: [.16, -.3, -.6, -.5, .1, 0, -.36, -.6, -.4, 0, 0, 0], raise: [.12, -.1, -.5, 1.25, .1, 0, -.36, -.6, -.4, 0, 0, 0] }, c = A.idle.slice(); let ph = 0;
  return { scene, cam, pose(k, v, armed, dt) { const q = A[k] || A.idle, e = 1 - Math.exp(-dt * (k === 'slash' ? 30 : 14)); for (let i = 0; i < 12; i++) c[i] += (q[i] - c[i]) * e; ph += v * dt * 2.9; const s = k === 'run' ? sin(ph) : 0, b = k === 'guard' ? sin(performance.now() / 420) * .006 : 0; [[R, 0, 1], [L, 6, -1]].forEach(([a, o, m]) => { a.position.set(c[o], c[o + 1] + s * m * .1 + b, c[o + 2] - s * m * .1); a.rotation.set(c[o + 3] + s * m * .3, c[o + 4], c[o + 5]) }); sw.visible = armed } };
}
