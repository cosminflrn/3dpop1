// The rules of the blade. Contact comes when the edge arrives, never before
const { abs, sign, min, max, sin, PI, hypot, atan2, random, exp } = Math, wrap = a => atan2(sin(a), Math.cos(a));
// hit: contact, chain: next cut allowed, end: free again, go: ground covered, dmg, reach
export const MOVE = { s1: { hit: .19, chain: .3, end: .5, go: .5, dmg: 1, reach: 2.05 }, s2: { hit: .17, chain: .3, end: .5, go: .45, dmg: 1, reach: 2.05 }, s3: { hit: .28, chain: 9, end: .7, go: .7, dmg: 2, reach: 2.15 }, stab: { hit: .16, chain: .4, end: .55, go: .9, dmg: 3, reach: 2.6 }, heavy: { hit: .9, chain: 9, end: 1.75, go: 1.5, dmg: 1, reach: 2.35 } };
const GAP = 1.02, PARRY = .28, NEXT = { s1: 's2', s2: 's3' };
export function duel(g) {
  const { H, I, tap, used, slide, fx, sfx } = g, p = H.p, spot = e => [(p.x + e.x) / 2, p.y + 1.25, (p.z + e.z) / 2];
  const apart = (a, b, dt) => { const dx = a.x - b.x, d = abs(dx); if (d < GAP) slide(a, (sign(dx) || 1) * (GAP - d) * min(1, dt * 14), 0, true) }, drift = (o, q, dt) => { if (abs(q.kx || 0) > .05) { slide(o, q.kx * dt, 0, true); q.kx *= exp(-8 * dt) } else q.kx = 0 };
  const enter = () => { H.act = null; H.stun = H.kx = H.dodge = H.calm = H.rip = H.jar = 0; H.poise = 3; H.block = false; H.guard = 9; H.out = .36 };
  const cut = k => { H.act = { k, t: 0 }; H.rip = 0; H.block = false; const e = g.foe(); if (e && (e.st === 'ready' || e.st === 'block') && e.cool > .15 && random() < e.wit + e.sting * .2) { e.st = 'block'; e.t = 0; e.hold = .55 + random() * .3 } };
  function hero(dt, e, w) {
    const far = e ? abs(e.x - p.x) : 99; H.out -= dt; H.rip -= dt; H.stun -= dt; H.jar -= dt; H.poise = min(3, H.poise + dt * .6); H.low = false;
    if (!e || far > 7) { tap.sword = 0; H.block = false; H.act = null; H.calm += dt; H.vx = H.vz = H.v = 0; if (H.calm > 1 || w.m || far > 7) { sfx('draw'); g.mode('away', 5 / 12) } return } H.calm = 0;
    const f = sign(e.x - p.x) || H.f, away = w.m && w.x * f < -.6; H.yaw += wrap(atan2(e.x - p.x, (e.z - p.z) * .8) - H.yaw) * min(1, dt * 12); H.f = f; drift(p, H, dt); apart(p, e, dt);
    if (away && far > 4 && !I.block && H.stun <= 0 && !H.act) { H.armed = false; return g.mode('go') }
    if (H.dodge > 0) { const k = H.dodge / .42; H.dodge -= dt; const [x, z] = H.dv; slide(p, x * 7.4 * k * dt, z * 5 * k * dt, true); return }
    if (H.stun > 0) { H.act = null; H.block = false; H.vx = H.vz = 0; return }
    const a = H.act; if (a) { const m = MOVE[a.k], t0 = a.t; a.t += dt; const room = far - GAP - .35; if (a.t < m.hit + .05 && room > 0) slide(p, f * min(room, m.go / m.hit * dt), 0, true); if (t0 < m.hit - .06 && a.t >= m.hit - .06) sfx('swing'); if (!a.hit && a.t >= m.hit) { a.hit = true; if (abs(e.x - p.x) < m.reach && abs(e.z - p.z) < 1.4) land(e, m, a.k) } if (a.t > m.end) H.act = null }
    if ((!H.act || H.act.t > MOVE[H.act.k].chain) && used('sword')) return cut(H.rip > 0 ? 'stab' : H.act && NEXT[H.act.k] || 's1');
    // Dodge: any way he likes, straight back if he has no wish. Nothing touches him on the way
    if ((!H.act || H.act.t > .26) && used('jump')) { const x = w.m ? w.x : -f, z = w.m ? w.z : 0, l = hypot(x, z) || 1; H.act = null; H.dodge = .42; H.dv = [x / l, z / l]; H.block = false; sfx('step'); fx.puff(p.x, p.y, p.z); if (e.st === 'heavy' && e.t < MOVE.heavy.hit + .1) g.cued('dodge'); return }
    const b = I.block && (!H.act || H.act.t > .34); if (b && !H.block) { H.guard = 0; H.act = null } H.block = b; if (b) H.guard += dt;
    const on = w.x * f, sp = H.act ? 0 : b ? 1 : on > .3 ? 2.6 : on < -.3 ? 2 : 1.7, stop = far < 1.3 && on > 0 ? 0 : 1; H.vx += (w.x * w.m * sp * stop - H.vx) * min(1, dt * 11); H.vz += (w.z * w.m * sp - H.vz) * min(1, dt * 11); const x0 = p.x, z0 = p.z; slide(p, H.vx * dt, H.vz * dt, true); H.v = H.act ? 0 : hypot(p.x - x0, p.z - z0) / dt; H.go = H.v > .1 ? wrap(atan2(p.x - x0, p.z - z0) - H.yaw) : 0 }
  // His edge arrives
  function land(e, m, k) {
    const at = spot(e), f = sign(e.x - p.x) || 1; if (e.st === 'block' && k !== 'stab') { e.poise -= m.dmg; e.t = 0; e.jar = .26; e.kx = f * 1.6; H.kx = -f * 1.2; sfx('clash'); fx.spark(...at, 16); g.slow(.05, .05); if (e.poise <= 0) { e.st = 'broke'; e.t = 0; e.poise = 3; sfx('brk'); fx.spark(...at, 26) } return }
    e.hp -= m.dmg; if (k !== 'stab') e.sting++; e.calm = 0; sfx('hit'); fx.blood(e.x - f * .15, e.y + 1.25, e.z, f); g.slow(e.hp <= 0 ? .6 : .07, e.hp <= 0 ? .22 : .06); g.shake(.12); e.flash = 1; if (e.hp <= 0) return g.kill(e, f);
    e.kx = f * (m.dmg > 1 ? 3.2 : 1.8); if (e.st === 'heavy' && m.dmg < 2 || e.st === 'broke' && e.t < .6) return; e.st = 'hurt'; e.t = 0 }
  // A guard walks up, stands his ground, shows the blow, commits, and is open afterwards
  function guard(e, dt) {
    const dx = p.x - e.x, d = abs(dx), s = sign(dx) || 1; e.t += dt; e.v = 0; e.jar -= dt; e.calm = (e.calm || 0) + dt; if (e.calm > 2.5) { e.sting = 0; e.poise = min(3, e.poise + dt) } drift(e, e, dt);
    const walk = (vx, vz) => { const x0 = e.x, z0 = e.z; slide(e, s * vx * dt, vz * dt, true); if (e.x < e.x0 || e.x > e.x1) e.x = min(max(x0, e.x0), e.x1); e.v = hypot(e.x - x0, e.z - z0) / dt; if (e.v > .1) e.go = wrap(atan2(e.x - x0, e.z - z0) - e.yaw) }, turn = r => { e.yaw += wrap(atan2(dx, (p.z - e.z) * .8) - e.yaw) * min(1, dt * r) }, to = (q, o) => { e.st = q; e.t = 0; Object.assign(e, o) };
    e.face = s; const st = e.st;
    if (st === 'ready') { turn(6); apart(e, p, dt); e.cool -= dt; e.sp = (e.sp || 0) + ((d > e.keep + (e.walks ? .05 : .45) ? d > 4 ? 2.1 : 1.3 : 0) - (e.sp || 0)) * min(1, dt * 5); e.walks = d > e.keep + (e.walks ? .05 : .45); if (e.sp > .15) walk(e.sp, max(-.5, min(.5, (p.z - e.z) * .7))); if (H.st === 'dead') return;
      if (e.cool <= 0 && d < 2.7 && abs(p.y - e.y) < 1 && (H.mode === 'duel' || d < 2.4)) { e.turn = (e.turn || 0) + 1; const q = e.turn % e.brute === 0 ? 'heavy' : e.turn % 2 ? 's1' : 'combo'; to(q === 'heavy' ? 'heavy' : 's1', { more: q === 'combo' ? 1 : 0, hit: false, whoosh: false, wind: q === 'heavy' ? .25 : e.slow }); fx.glint(e, q === 'heavy'); sfx(q === 'heavy' ? 'warn' : 'tell'); g.cue(q === 'heavy' ? 'dodge' : 'block', q === 'heavy' ? .25 + MOVE.heavy.hit : e.slow + .15) } return }
    if (MOVE[st]) { const m = MOVE[st], w = e.wind, T = e.t < w ? 0 : e.t - w, hit = m.hit - (st !== 'heavy' && w ? .1 : 0); if (e.t < w + hit) { turn(st === 'heavy' ? 3.5 : 6); if (d > GAP + .45 && T > (st === 'heavy' ? .5 : -1)) { const x0 = e.x; slide(e, s * min(st === 'heavy' ? 4 : 2.6, (d - GAP - .3) * 8) * dt, (p.z - e.z) * dt, true); e.x = min(max(e.x, min(x0, e.x0)), max(x0, e.x1)) } } apart(e, p, dt); if (!e.whoosh && T >= hit - .06) { e.whoosh = true; sfx('swing') } if (!e.hit && T >= hit) { e.hit = true; strike(e, m, st) } if (e.st !== st) return; if (e.more > 0 && T > hit + .24) return to(NEXT[st] || 's1', { more: e.more - 1, hit: false, whoosh: false, wind: .16 }); if (T > m.end + (st === 'heavy' ? 0 : .15)) to('ready', { cool: e.rest * (.7 + random() * .6), sp: 0 }); return }
    if (st === 'block') { turn(6); if (e.t > e.hold) { const q = e.sure || random() < .4; e.sure = false; to('ready', { cool: q ? .12 : e.rest * .5, sp: 0 }) }; return }
    if (st === 'hurt') { if (e.sting > 1 && e.t > .15) { e.sting = 0; return to('block', { hold: .62, sure: true }) } if (e.t > .42) to('ready', { cool: max(.45, min(e.cool, .9)), sp: 0 }); return } if (st === 'broke' && e.t > 1.2) to('ready', { cool: .5, sp: 0 }) }
  // Their edge arrives
  function strike(e, m, k) {
    const f = sign(p.x - e.x) || 1, at = spot(e); if (abs(p.x - e.x) > m.reach || abs(p.z - e.z) > (k === 'heavy' ? .75 : 1) || abs(p.y - e.y) > 1 || H.st === 'dead' || H.dodge > 0 || H.inv > .1) return;
    if (H.block && H.armed && k !== 'heavy') { g.cued('block'); if (H.guard < PARRY) { H.rip = 1.1; H.jar = -1; H.deflect = .42; sfx('parry'); fx.spark(...at, 34); g.slow(.16, .12); e.st = 'broke'; e.t = 0; e.kx = -f * 2 } else { H.jar = .26; H.poise -= 1; H.kx = f * 2; sfx('clash'); fx.spark(...at, 14); g.slow(.04, .05); g.shake(.08); if (H.poise <= 0) { H.poise = 3; H.stun = .7; H.how2 = 'broke'; sfx('brk') } } return }
    H.act = null; H.block = false; H.how2 = k === 'heavy' ? 'broke' : 'hurt'; H.stun = k === 'heavy' ? .85 : .36; H.kx = f * (k === 'heavy' ? 4.4 : 2.6); g.slow(.08, .06); g.hurt(H.armed ? m.dmg : 9) }
  return { enter, hero, guard };
}
