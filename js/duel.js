// The rules of the blade, the same for both sides. Contact comes when the edge arrives, never before
const { abs, sign, min, max, sin, PI, hypot, atan2, random, exp } = Math, wrap = a => atan2(sin(a), Math.cos(a));
// hit: contact, chain: next cut allowed, end: free again, go: ground covered, dmg, reach
export const MOVE = { s1: { hit: .19, chain: .3, end: .5, go: .5, dmg: 1, reach: 2.0 }, s2: { hit: .17, chain: .3, end: .5, go: .45, dmg: 1, reach: 2.0 }, s3: { hit: .28, chain: 9, end: .7, go: .7, dmg: 2, reach: 2.1 }, stab: { hit: .16, chain: .36, end: .5, go: .8, dmg: 2, reach: 2.4 }, heavy: { hit: .9, chain: 9, end: 1.6, go: 1.5, dmg: 1, reach: 2.3 } };
const GAP = 1.0, PARRY = .2, NEXT = { s1: 's2', s2: 's3' };
export function duel(g) {
  const { H, I, tap, used, slide, floor, fx, sfx } = g, p = H.p, spot = e => [(p.x + e.x) / 2, p.y + 1.25, (p.z + e.z) / 2];
  const apart = (a, b, dt, care = true) => { const dx = a.x - b.x, d = abs(dx); if (d < GAP) slide(a, (sign(dx) || 1) * (GAP - d) * min(1, dt * 18), 0, care) }, drift = (o, q, dt) => { if (abs(q.kx || 0) > .05) { slide(o, q.kx * dt, 0, true); q.kx *= exp(-8 * dt) } };
  const enter = () => { H.act = null; H.stun = H.kx = H.dodge = H.calm = H.rip = H.pace = H.jar = 0; H.poise = 3; H.block = false; H.guard = 9; H.out = .36; H.hits = 0 };
  const cut = k => { H.act = { k, t: 0 }; H.rip = 0; H.block = false; const e = g.foe(); if (e) react(e) };
  // A guard sees the cut coming, more often after he has been stung
  const react = e => { if (e.st !== 'ready' && e.st !== 'block') return; if (random() < e.wit + e.sting * .22) { e.st = 'block'; e.t = 0; e.hold = .5 + random() * .4 } };
  function hero(dt, e, w) {
    const far = e ? abs(e.x - p.x) : 99; H.out -= dt; H.rip -= dt; H.stun -= dt; H.jar -= dt; H.poise = min(3, H.poise + dt * .6); H.low = false;
    if (!e || far > 6) { tap.sword = 0; H.block = false; H.act = null; H.calm += dt; H.vx = H.vz = H.pace = 0; if (H.calm > .8 || w.m && !e || far > 6) { sfx('draw'); g.mode('away', 5 / 12) } return } H.calm = 0;
    const f = sign(e.x - p.x) || H.f, away = w.m && w.x * f < -.6; H.yaw += wrap(atan2(e.x - p.x, (e.z - p.z) * .8) - H.yaw) * min(1, dt * 14); H.f = f; drift(p, H, dt); apart(p, e, dt);
    // Turning his back on the fight: out of reach he simply runs
    if (away && far > 3.3 && !I.block && H.stun <= 0 && !H.act) { H.armed = false; return g.mode('go') }
    if (H.dodge > 0) { const k = H.dodge / .4; H.dodge -= dt; const [x, z] = H.dv; slide(p, x * 7.2 * k * dt, z * 4.6 * k * dt, true); H.vx = x; if (H.dodge <= 0) H.dodge = 0; return }
    if (H.stun > 0) { H.act = null; H.block = false; H.vx = H.vz = 0; return }
    const a = H.act; if (a) { const m = MOVE[a.k], t0 = a.t; a.t += dt; const reach = far - GAP - .35; if (a.t < m.hit + .05 && reach > 0) slide(p, f * min(reach, m.go / m.hit * dt), 0, true); if (t0 < m.hit - .06 && a.t >= m.hit - .06) sfx('swing'); if (!a.hit && a.t >= m.hit) { a.hit = true; if (abs(e.x - p.x) < m.reach && abs(e.z - p.z) < 1.3) land(e, m, a.k) } if (a.t > m.end) H.act = null }
    const free = !H.act || H.act.t > MOVE[H.act.k].chain; if (free && used('sword')) { cut(H.rip > 0 ? 'stab' : H.act && NEXT[H.act.k] || 's1'); return }
    if ((!H.act || H.act.t > .34) && used('jump')) { const x = w.m ? w.x : -f, z = w.m ? w.z : 0, l = hypot(x, z) || 1; H.act = null; H.dodge = .4; H.dv = [x / l, z / l]; H.inv = max(H.inv, .3); H.block = false; sfx('step'); fx.puff(p.x, p.y, p.z); return }
    const b = I.block && (!H.act || H.act.t > .34); if (b && !H.block) { H.guard = 0; H.act = null } H.block = b; if (b) H.guard += dt;
    const sp = H.act ? 0 : b ? 1.1 : w.x * f > 0 ? 2.5 : 2.2, cap = far < 1.25 && w.x * f > 0 ? 0 : 1; H.vx += (w.x * w.m * sp * cap - H.vx) * min(1, dt * 14); H.vz += (w.z * w.m * sp * .8 - H.vz) * min(1, dt * 14); slide(p, H.vx * dt, H.vz * dt, true); H.pace = hypot(H.vx, H.vz) }
  // His edge arrives
  function land(e, m, k) {
    const at = spot(e), f = sign(e.x - p.x) || 1; if (e.st === 'dodge') return; if (e.st === 'block' && k !== 'stab') { e.poise -= m.dmg; e.t = 0; e.jar = .26; e.kx = f * 1.8; H.kx = -f * 1.2; sfx('clash'); fx.spark(...at, 16); g.slow(.05, .05); if (e.poise <= 0) { e.st = 'broke'; e.t = 0; e.poise = 3; sfx('brk'); fx.spark(...at, 26) } else if (random() < .4 && k === 's3') { e.st = 'ready'; e.cool = 0 } return }
    e.hp -= m.dmg; e.sting++; e.calm = 0; sfx('hit'); fx.blood(e.x - f * .15, e.y + 1.25, e.z, f); g.slow(e.hp <= 0 ? .55 : .07, e.hp <= 0 ? .22 : .06); g.shake(.12); e.flash = 1; if (e.hp <= 0) return g.kill(e, f);
    const arm = e.st === 'heavy' && m.dmg < 2; e.kx = f * (m.dmg > 1 ? 3.6 : 2.2); if (!arm) { if (e.st === 'broke' && e.t < .6) return; e.st = 'hurt'; e.t = 0; if (e.sting > 2 || k === 's3') e.leave = true } }
  // Guards: close in, circle, pick an attack, show it, commit
  function guard(e, dt) {
    const dx = p.x - e.x, d = abs(dx), s = sign(dx) || 1; e.t += dt; e.pace = 0; e.jar -= dt; e.calm = (e.calm || 0) + dt; if (e.calm > 2.5) { e.sting = 0; e.poise = min(3, e.poise + dt) } e.flash = max(0, (e.flash || 0) - dt * 9); drift(e, e, dt);
    const walk = (vx, vz) => { const x0 = e.x; slide(e, s * vx * dt, vz * dt, true); if (e.x < e.x0 || e.x > e.x1) e.x = x0 + (min(max(x0, e.x0), e.x1) - x0) * min(1, dt * 4); e.pace = hypot(vx, vz); e.vx = s * vx; e.vz = vz }, turn = r => { const q = wrap(atan2(dx, (p.z - e.z) * .8) - e.yaw); e.yaw += q * min(1, dt * r) };
    e.vx = e.vz = 0; e.face = s; const st = e.st, to = (q, o) => { e.st = q; e.t = 0; Object.assign(e, o) };
    if (st === 'ready') { turn(9); apart(e, p, dt); e.cool -= dt; if (e.leave) { e.leave = false; e.sting = 0; if (random() < .7) return to('dodge') }
      const line = e.keep, z = (p.z - e.z) * .8 + sin(e.t * 1.1 + e.x0) * .45; if (d > line + .25) walk(d > 3.5 ? 2.6 : 1.7, z); else if (d < line - .3) walk(-1.4, z); else walk(0, z); if (H.st === 'dead') return;
      if (e.cool <= 0 && d < 3 && abs(p.y - e.y) < 1 && (H.mode === 'duel' || d < 2.4)) { const r = random(), q = r < e.brute ? 'heavy' : r < e.brute + .4 ? 'combo' : 's1'; to(q === 'heavy' ? 'heavy' : 's1', { more: q === 'combo' ? 1 + (random() < e.wit) : 0, hit: false, wind: q === 'heavy' ? 0 : e.slow }); fx.glint(e, q === 'heavy'); sfx(q === 'heavy' ? 'warn' : 'tell') } return }
    if (MOVE[st]) { const m = MOVE[st], w = e.wind, T = e.t < w ? 0 : e.t - w, hit = m.hit - (w ? .1 : 0); if (e.t < w + hit) { turn(st === 'heavy' ? 4 : 7); if (d > GAP + .45 && (st !== 'heavy' || e.t > .6)) walk(min(st === 'heavy' ? 4.2 : 3.2, (d - GAP - .3) * 9), (p.z - e.z) * 1.2) } apart(e, p, dt); if (!e.whoosh && T >= hit - .06) { e.whoosh = true; sfx('swing') } if (!e.hit && T >= hit) { e.hit = true; strike(e, m, st) } if (e.st !== st) return; if (st !== 'heavy' && e.more > 0 && T > hit + .22) return to(NEXT[st] || 's1', { more: e.more - 1, hit: false, whoosh: false, wind: .12 }); if (T > m.end + (st === 'heavy' ? 0 : .12)) to('ready', { cool: e.rest * (.6 + random() * .8), whoosh: false }); return }
    if (st === 'block') { turn(9); if (e.t > e.hold) { const back = random() < .45; to('ready', { cool: back ? .05 : e.rest * .5 }) } return }
    if (st === 'dodge') { walk(-4.6 * max(0, 1 - e.t / .4), 0); if (e.t > .44) to('ready', { cool: .25 + random() * .5 }); return }
    if (st === 'hurt') { if (e.t > .4) to('ready', { cool: min(max(e.cool, .3), .8), whoosh: false }); return } if (st === 'broke') { if (e.t > 1.1) to('ready', { cool: .4, whoosh: false }) } }
  // Their edge arrives
  function strike(e, m, k) {
    const f = sign(p.x - e.x) || 1, at = spot(e); if (abs(p.x - e.x) > m.reach || abs(p.z - e.z) > .95 || abs(p.y - e.y) > 1 || H.st === 'dead') return; if (H.dodge > 0 || H.inv > .1) return;
    if (H.block && H.armed && k !== 'heavy') { if (H.guard < PARRY) { H.rip = 1; H.jar = -1; H.deflect = .42; sfx('parry'); fx.spark(...at, 34, true); g.slow(.16, .12); e.st = 'broke'; e.t = 0; e.kx = -f * 2.2; e.whoosh = false } else { H.jar = .26; H.poise -= 1; H.kx = f * 2.4; sfx('clash'); fx.spark(...at, 14); g.slow(.04, .05); g.shake(.08); if (H.poise <= 0) { H.poise = 3; H.stun = .7; H.how2 = 'broke'; sfx('brk') } } return }
    H.act = null; H.block = false; H.how2 = k === 'heavy' ? 'broke' : 'hurt'; H.stun = k === 'heavy' ? .85 : .36; H.kx = f * (k === 'heavy' ? 5 : 3); g.slow(.08, .06); g.hurt(H.armed ? m.dmg : 9) }
  return { enter, hero, guard };
}
