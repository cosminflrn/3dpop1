// The rules of the blade, as in 1989: step in, strike, parry, answer. One blow at a time, one life each
const { abs, sign, min, max, sin, PI, hypot, atan2, random, exp } = Math, wrap = a => atan2(sin(a), Math.cos(a));
// hit: contact, end: free again, go: ground covered, reach
export const MOVE = { strike: { hit: .22, end: .50, go: .45, reach: 2.2 } };
// One fencing step: how long, how far forward, how far back
const GAP = 1.15, PARRY = .28, STEP = .30, FWD = .56, BACK = .50, M = MOVE.strike, pace = (o, dt, far) => { const k0 = min(1, o.stepT / STEP); o.stepT += dt; const k1 = min(1, o.stepT / STEP), s = k => (1 - Math.cos(PI * k)) / 2; return (s(k1) - s(k0)) * far };
export function duel(g) {
  const { H, I, tap, used, slide, fx, sfx } = g, p = H.p, spot = e => [(p.x + e.x) / 2, p.y + 1.3, (p.z + e.z) / 2];
  const apart = (a, b, dt) => { const dx = a.x - b.x, d = abs(dx); if (d < GAP) slide(a, (sign(dx) || 1) * (GAP - d) * min(1, dt * 14), 0, true) }, drift = (o, q, dt, care = true) => { if (abs(q.kx || 0) > .05) { slide(o, q.kx * dt, 0, care); q.kx *= exp(-8 * dt) } else q.kx = 0 };
  const enter = (solo = false) => { H.act = null; H.stun = H.kx = H.dodge = H.calm = H.rip = H.jar = H.lock = H.stepD = 0; H.stepT = 9; H.block = false; H.guard = 9; H.out = .36; H.drawn = solo; H.cWas = true; H.up = 0; H.bWas = true; H.swap = null },
  // C puts the blade away, whoever is watching
  sheathe = e => { H.act = null; H.block = H.drawn = false; H.shun = !!e; H.mute = true; sfx('draw'); g.mode('away', 5 / 12) }, late = .07, clashed = e => e.st === 'strike' && !e.hit && abs(e.t - e.wind - (M.hit - .1)) < late;
  // Both blows land at once: the blades lock and the two men go round each other
  const swap = e => { H.act = null; H.block = false; H.stepT = 9; H.stun = H.jar = 0; e.st = 'swap'; e.t = 0; e.hit = true; e.kx = H.kx = 0; H.swap = { t: 0, a: p.x, b: e.x, e }; sfx('clash'); fx.spark(...spot(e), 26); g.slow(.06, .1) };
  function hero(dt, e, w) {
    const c = I.low && !H.cWas; H.cWas = I.low; if (I.block && !H.bWas) { H.guard = 0; H.up = .55 } H.bWas = I.block; H.up -= dt;
    if (H.swap) { const q = H.swap, k = min(1, (q.t += dt) / .46), s = k * k * (3 - 2 * k), z = sin(PI * k) * .46; p.x = q.a + (q.b - q.a) * s; q.e.x = q.b + (q.a - q.b) * s; p.z = 1.375 + z; q.e.z = 1.375 - z; const d = q.e.x - p.x; H.yaw = atan2(d, q.e.z - p.z); q.e.yaw = H.yaw + PI; H.f = sign(d) || H.f; q.e.face = -H.f; H.vx = H.v = 0; if (k >= 1) { H.swap = null; H.yaw = H.f * PI / 2; q.e.x0 = min(q.e.x0, q.e.x); q.e.x1 = max(q.e.x1, q.e.x); if (q.e.st === 'swap') Object.assign(q.e, { st: 'ready', t: 0, cool: .5, stepT: 9, wait: 0 }) } return }
    // Alone with a drawn blade: he may step, cut and guard at the air until he puts it away
    if (H.drawn && (!e || abs(e.x - p.x) > 7)) { H.out -= dt; H.low = false; H.v = H.vx = H.vz = 0; if (c && !H.act) return sheathe(null); const a = H.act, x0 = p.x; if (a) { const t0 = a.t; a.t += dt; if (t0 < M.hit - .07 && a.t >= M.hit - .07) sfx('swing'); if (a.t > M.end) H.act = null } else if (used('sword')) { H.act = { t: 0, hit: true }; H.stepT = 9 } H.block = H.up > 0 && I.block && !H.act; const on = w.x * H.f * w.m; if (!H.act) { if (H.stepT > STEP + .03 && abs(on) > .3) { H.stepT = 0; H.stepD = sign(on); sfx('step', .6) } if (H.stepT < STEP) slide(p, H.f * H.stepD * pace(H, dt, H.stepD > 0 ? FWD : BACK), 0, true); else H.stepT += dt } H.vx = (p.x - x0) / dt; H.v = abs(H.vx); return } H.drawn = false;
    const far = e ? abs(e.x - p.x) : 99; H.out -= dt; H.rip -= dt; H.stun -= dt; H.jar -= dt; H.lock -= dt; H.low = false;
    if (!e || far > 7) { tap.sword = 0; H.block = false; H.act = null; H.calm += dt; H.vx = H.vz = H.v = 0; if (H.calm > 1 || w.m || far > 7) { sfx('draw'); g.mode('away', 5 / 12) } return } H.calm = 0;
    const f = sign(e.x - p.x) || H.f, on = w.x * f * w.m; H.yaw += wrap(atan2(e.x - p.x, (e.z - p.z) * .8) - H.yaw) * min(1, dt * 12); H.f = f; drift(p, H, dt); apart(p, e, dt); const x0 = p.x, z0 = p.z, moved = () => { H.vx = (p.x - x0) / dt; H.vz = (p.z - z0) / dt; H.v = hypot(H.vx, H.vz) };
    if (c && !H.act && H.stun <= 0) return sheathe(e);
    if (H.dodge > 0) { const k = H.dodge / .42; H.dodge -= dt; const [x, z] = H.dv; slide(p, x * 7 * k * dt, z * 5 * k * dt, true); return moved() }
    if (H.stun > 0) { H.act = null; H.block = false; H.vx = H.vz = 0; return }
    const a = H.act; if (a) { const t0 = a.t; a.t += dt; const room = far - GAP - .3; if (a.t < M.hit + .03 && room > 0) slide(p, f * min(room, M.go / M.hit * dt), 0, true); if (t0 < M.hit - .07 && a.t >= M.hit - .07) sfx('swing'); if (!a.hit && a.t >= M.hit) { a.hit = true; if (abs(e.x - p.x) < M.reach && clashed(e)) return swap(e); if (abs(e.x - p.x) < M.reach && abs(e.z - p.z) < 1.4) land(e) } if (a.t > M.end) H.act = null }
    // Straight after a parry the answer comes at once, and he cannot stop it
    if (!H.act && H.lock <= 0 && H.stepT > STEP * .5 && used('sword')) { H.act = { t: H.rip > 0 ? .07 : 0, sure: H.rip > 0 }; H.rip = 0; H.block = false; H.stepT = 9; if (!H.act.sure && e.st === 'ready' && e.open <= 0 && random() < (e.sting ? .9 : e.skill)) { e.st = 'block'; e.t = 0; e.hold = .42 } return moved() }
    // A spring backwards, or any way he likes
    if (!H.act && used('jump')) { const x = w.m ? w.x : -f, z = w.m ? w.z : 0, l = hypot(x, z) || 1; H.dodge = .42; H.dv = [x / l, z / l]; H.block = false; sfx('step'); return moved() }
    const b = I.block && H.up > 0 && !H.act; H.block = b; if (b) H.guard += dt;
    // Feet: measured steps, never a run
    if (!H.act) { if (H.stepT > STEP + .03 && abs(on) > .3 && !(on > 0 && far < GAP + .2)) { H.stepT = 0; H.stepD = sign(on); sfx('step', .6) } if (H.stepT < STEP) slide(p, f * H.stepD * pace(H, dt, (H.stepD > 0 ? min(FWD, max(0, far - GAP)) : BACK) * (b ? .6 : 1)), 0, true); if (abs(w.z) > .3) slide(p, 0, w.z * w.m * .9 * dt, true) } moved() }
  // His edge arrives
  function land(e) {
    const at = spot(e), f = sign(e.x - p.x) || 1; if (e.st === 'block' && !H.act.sure) { e.t = 0; e.jar = .26; e.sting = 0; e.sure = random() < .85; e.kx = f * 1.2; H.kx = -f * 1.6; H.act = null; H.jar = .26; H.lock = .62; e.hold = .2; sfx('clash'); fx.spark(...at, 14); g.slow(.04, .05); return }
    e.hp--; e.sting = (e.sting || 0) + 1; sfx('hit'); fx.blood(e.x - f * .15, e.y + 1.25, e.z, f); g.slow(e.hp <= 0 ? .5 : .06, e.hp <= 0 ? .25 : .06); e.flash = 1; if (e.hp <= 0) return g.kill(e, f); e.kx = f * 3; e.st = 'hurt'; e.t = 0 }
  // A guard walks up, takes his distance, shows the blow, commits, and is open afterwards
  function guard(e, dt) {
    const dx = p.x - e.x, d = abs(dx), s = sign(dx) || 1, x0 = e.x, z0 = e.z; e.t += dt; e.v = e.vx = 0; e.jar -= dt; e.open = (e.open || 0) - dt; drift(e, e, dt, e.st !== 'hurt');
    const go = (x, z) => { const a = e.x; slide(e, x, z, true); if (e.x < e.x0 || e.x > e.x1) e.x = min(max(a, e.x0), e.x1) }, done = () => { e.vx = (e.x - x0) / dt; e.v = hypot(e.x - x0, e.z - z0) / dt; if (e.v > .1) e.go = wrap(atan2(e.x - x0, e.z - z0) - e.yaw) }, turn = r => { e.yaw += wrap(atan2(dx, (p.z - e.z) * .8) - e.yaw) * min(1, dt * r) }, to = (q, o) => { e.st = q; e.t = 0; Object.assign(e, o) }, blow = wind => { to('strike', { hit: false, whoosh: false, wind }); fx.glint(e); sfx('tell'); g.cue('block', wind + M.hit) };
    if (e.st === 'swap') return; e.face = s; const st = e.st;
    if (st === 'ready') { turn(6); apart(e, p, dt); e.cool -= dt; if (H.st === 'dead') return;
      if (d > 4.2) { e.stepT = 9; go(s * 2.1 * dt, max(-.5, min(.5, (p.z - e.z) * .7)) * dt) } else { if (e.stepT > STEP + e.wait) { const q = d > e.keep + .3 ? 1 : d < e.keep - .45 && random() < .5 ? -1 : 0; e.wait = .05 + random() * .25; if (q) { e.stepT = 0; e.stepD = q } } if (e.stepT < STEP) go(s * e.stepD * pace(e, dt, e.stepD > 0 ? min(FWD, max(0, d - e.keep + .2)) : BACK), max(-.5, min(.5, p.z - e.z)) * dt); else e.stepT += dt } done();
      if (e.cool <= 0 && d < 2.5 && abs(p.y - e.y) < 1 && (H.mode === 'duel' || d < 2.4)) blow(e.slow); return }
    if (st === 'strike') { const w = e.wind, T = e.t - w, hit = M.hit - .1; if (T < hit) { turn(6); if (d > GAP + .3 && T > -.1) go(s * min(3, (d - GAP - .25) * 9) * dt, (p.z - e.z) * dt) } apart(e, p, dt); if (!e.whoosh && T >= hit - .07) { e.whoosh = true; sfx('swing') } if (!e.hit && T >= hit) { e.hit = true; strike(e) } if (e.st === st && T > M.end - .1) to('ready', { cool: e.rest * (.6 + random() * .8), stepT: 9, wait: .1, open: max(e.open, .25) }); return }
    if (st === 'block') { turn(6); if (e.t > e.hold) { const q = e.sure; e.sure = false; q && d < 2.6 ? blow(e.slow * .6) : to('ready', { cool: e.rest * .5, stepT: 9, wait: 0 }) } return }
    // Stung once, he is ready for the next one
    if (st === 'hurt' && e.t > .14 && H.act && !H.act.sure && !H.act.hit && !H.act.seen) { H.act.seen = true; if (random() < .88) return to('block', { hold: .42 }) }
    if (st === 'hurt' && e.t > .42) to('ready', { cool: .15 + random() * .5, stepT: 9, wait: 0 }) }
  // Their edge arrives
  function strike(e) {
    const f = sign(p.x - e.x) || 1, at = spot(e); if (abs(p.x - e.x) > M.reach || abs(p.z - e.z) > 1 || abs(p.y - e.y) > 1 || H.st === 'dead' || H.dodge > 0 || H.inv > .1) return;
    if (H.act && !H.act.hit && abs(H.act.t - M.hit) < late) return swap(e);
    if (H.block && H.armed) { const neat = H.guard < PARRY; g.cued(); H.rip = neat ? .8 : .5; H.lock = 0; e.open = neat ? .9 : .55; e.kx = -f * (neat ? 2 : 1); H.kx = f * (neat ? .4 : 1.2); if (neat) { H.jar = 0; H.deflect = .36; sfx('parry'); fx.spark(...at, 26); g.slow(.1, .15) } else { H.jar = .26; sfx('clash'); fx.spark(...at, 14); g.slow(.04, .05) } return }
    H.act = null; H.block = false; e.sting = 0; H.stun = .36; H.stepT = 9; H.kx = f * 2.8; g.slow(.07, .06); g.hurt(H.armed ? 1 : 9) }
  return { enter, hero, guard };
}
