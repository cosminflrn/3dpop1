import * as T from 'three';
import { blade } from './world.js';
const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .8, ...o });
// pose: lean, twist, hipY, L arm(fwd,out,elbow), R arm, L thigh, knee, R thigh, knee, head
const P = {
  idle: [.02,0,0, .05,.12,.15, .05,.12,.15, 0,.03,0,.03, 0], crouch: [.75,0,-.38, .5,.2,.7, .4,.2,.7, 1.35,1.9,.7,1.8, -.5],
  up: [.1,0,0, 1.1,.5,.3, .7,.6,.4, .9,1.1,.1,.5, 0], leap: [.28,0,0, 1.3,.3,.3, -.7,.4,.5, 1.25,.35,-.85,.35, -.1], fall: [.1,0,0, 1.7,.7,.4, 1.6,.8,.4, .5,.7,.15,.5, .2],
  hang: [0,0,0, 3.05,.08,.1, 3.05,-.02,.1, .1,.15,.02,.25, -.3], climb: [.7,0,-.1, 1.5,.35,.5, 1.3,.35,.6, 1.4,1.7,.2,.6, -.3],
  guard: [.12,-.35,-.08, .25,.5,.9, .85,.1,.75, .5,.45,-.3,.35, 0], wind: [-.05,-.8,-.08, .6,.5,.8, 2.5,.35,1.2, .35,.4,-.35,.4, 0], slash: [.35,.65,-.16, -.3,.5,.6, 1.25,-.3,.1, .95,.7,-.65,.2, -.1],
  parry: [-.05,-.2,-.08, .5,.4,1.1, 1.5,-.25,1.2, .3,.4,-.35,.4, 0], hurt: [-.35,.3,-.06, .7,.7,.5, .5,.8,.4, .35,.5,-.25,.3, .3], dead: [.2,.2,-.72, .6,1,.3, .3,1.2,.2, 1.5,.5,1.2,.9, .4], take: [.8,.2,-.25, .1,.3,.4, 1.4,0,.1, .9,1.2,.1,.7, -.1]
};
const limb = (r, l, m, p, x, y, z) => { const j = new T.Group(), c = new T.Mesh(new T.CapsuleGeometry(r, l - r, 4, 10), m); c.position.y = -l / 2; j.add(c); j.position.set(x, y, z); p.add(j); return j };
const put = (p, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o };
export class Actor {
  constructor(kind) {
    const w = this.kind = kind, W = w === 'guard', g = this.g = new T.Group(), hip = this.hip = new T.Group(), tor = this.tor = new T.Group(), hd = this.hd = new T.Group();
    g.add(hip); hip.add(tor); tor.add(hd); hd.position.y = .56;
    const gold = mat(0xd9a93a, { metalness: .5, roughness: .4 }), red = mat(0xb3182a), coat = W ? red : mat(0xe0962a), dark = mat(W ? 0x5e1220 : 0x2b3566), skin = mat(W ? 0xa8704a : 0xb9784f), boot = mat(W ? 0x33222a : 0x5a3626), ink = mat(0x1d1a24);
    const S = T.SphereGeometry, C = T.CylinderGeometry, sx = W ? .3 : .2, k = W ? 1.3 : 1;
    this.la = limb(.07 * k, .3, coat, tor, sx, .45, 0); this.lf = limb(.045 * k, .28, W ? gold : skin, this.la, 0, -.28, 0);
    this.ra = limb(.07 * k, .3, coat, tor, -sx, .45, 0); this.rf = limb(.045 * k, .28, W ? gold : skin, this.ra, 0, -.28, 0);
    this.lt = limb(.1 * k, .43, dark, hip, .1 * k, 0, 0); this.ls = limb(.088 * k, .36, dark, this.lt, 0, -.4, 0);
    this.rt = limb(.1 * k, .43, dark, hip, -.1 * k, 0, 0); this.rs = limb(.088 * k, .36, dark, this.rt, 0, -.4, 0);
    for (const s of [this.ls, this.rs]) { put(s, new C(.05 * k, .055 * k, .12, 10), W ? gold : boot, 0, -.38, 0); put(s, new T.BoxGeometry(.11 * k, .08, .24 * k), boot, 0, -.44, .05) }
    if (W) {
      put(tor, new T.LatheGeometry([[.2, -.05], [.27, .1], [.31, .32], [.22, .5], [.1, .57]].map(a => new T.Vector2(...a)), 18), coat, 0, 0, 0).scale.z = .85; put(tor, new T.LatheGeometry([[.29, .2], [.33, .34], [.25, .5], [.12, .57]].map(a => new T.Vector2(...a)), 18), gold, 0, 0, 0).scale.z = .86;
      put(hip, new C(.24, .34, .34, 14, 1, true), mat(0xb3182a, { side: 2 }), 0, -.12, 0).scale.z = .85; put(hip, new T.TorusGeometry(.235, .035, 6, 20), gold, 0, .05, 0, Math.PI / 2).scale.y = .85;
      // Ruby flares before a cut
      this.core = mat(0xff3040, { emissive: 0xff1a1a, emissiveIntensity: 1 }); put(tor, new T.OctahedronGeometry(.055), this.core, 0, .34, .29); put(hd, new T.OctahedronGeometry(.035), this.core, 0, .27, .16);
      put(hd, new S(.12, 14, 12), skin, 0, .12, 0).scale.y = 1.15; put(hd, new S(.095, 12, 8), ink, 0, .04, .045); put(hd, new T.TorusGeometry(.125, .05, 8, 18), coat, 0, .22, 0, Math.PI / 2); put(hd, new S(.13, 14, 8, 0, 6.3, 0, 1.57), gold, 0, .23, 0); put(hd, new C(.004, .025, .16, 8), gold, 0, .42, 0);
      for (const s of [1, -1]) { put(hd, new S(.015, 6, 6), ink, s * .045, .135, .112); put(tor, new S(.12, 12, 8), gold, s * .3, .47, 0).scale.y = .8 } g.scale.setScalar(1.12);
    } else {
      put(tor, new C(.185, .15, .5, 12), coat, 0, .25, 0).scale.z = .74; this.skirt = put(hip, new C(.165, .27, .34, 12, 1, true), mat(0xe0962a, { side: 2 }), 0, -.11, 0); this.skirt.scale.z = .85; put(hip, new C(.17, .17, .11, 14), red, 0, .05, 0).scale.z = .8; put(tor, new T.TorusGeometry(.085, .025, 6, 14), dark, 0, .5, 0, Math.PI / 2);
      const hair = mat(0x3a2230); put(hd, new S(.115, 16, 12), skin, 0, .12, 0).scale.y = 1.15; put(hd, new S(.128, 14, 10, 0, 6.3, 0, 1.9), hair, 0, .15, -.02, -.45); put(hd, new S(.115, 12, 10), hair, 0, .07, -.045).scale.y = 1.1; put(hd, new T.TorusGeometry(.122, .016, 6, 20), red, 0, .18, -.008, Math.PI / 2 - .12);
      for (let i = 0; i < 5; i++) put(hd, new S(.042 - i * .004, 8, 6), hair, 0, .02 - i * .062, -.15 - i * .006); put(hd, new S(.026, 8, 6), red, 0, -.29, -.176);
      for (const s of [1, -1]) put(hd, new S(.013, 6, 6), ink, s * .042, .12, .108);
      this.scarf = []; let q = hip; for (let i = 0; i < 4; i++) { const j = new T.Group(); j.position.set(i ? 0 : .1, i ? -.13 : .04, i ? 0 : -.15); put(j, new T.BoxGeometry(.1 - i * .01, .14, .02), red, 0, -.065, 0); q.add(j); q = j; this.scarf.push(j) }
      const l = this.lantern = put(hip, new C(.045, .055, .12, 8), mat(0xffd9a0, { emissive: 0xff9a3c, emissiveIntensity: 1.6 }), .22, -.12, .02); put(l, new C(.02, .06, .04, 8), gold, 0, .08, 0);
      this.back = blade(); this.back.position.set(.12, .5, -.2); this.back.rotation.set(0, 0, 2.6); tor.add(this.back);
    }
    this.sw = blade(W, W ? .95 : .8); this.sw.position.set(0, -.3, .02); this.sw.rotation.x = 2.15; if (W) this.sw.children[0].rotation.y = -Math.PI / 2; this.rf.add(this.sw);
    this.cur = P.idle.slice(); this.ph = 0; this.t = 0; g.traverse(o => { if (o.isMesh) o.frustumCulled = false });
  }
  // s: pose name, v: ground speed, fast: blend rate
  pose(s, v, dt, fast = 12) {
    this.t += dt; let q = P[s] || P.idle;
    if ((s === 'idle' || s === 'crouch' || s === 'guard') && v > .15) {
      this.ph += dt * (3.2 + v * 1.75); q = q.slice(); const a = Math.sin(this.ph), b = Math.cos(this.ph), k = Math.min(1, v / 5), A = s === 'idle' ? .35 + .6 * k : .35;
      q[9] += a * A; q[11] -= a * A; q[10] += Math.max(0, b) * (.5 + k); q[12] += Math.max(0, -b) * (.5 + k); if (s === 'idle') { q[0] += .22 * k; q[1] = a * .16; q[3] -= a * A * .9; q[6] += a * A * .9; q[5] += .9 * k; q[8] += .9 * k; q[2] += Math.abs(b) * .05 * k }
    } else if (s === 'idle') { q = q.slice(); q[0] += Math.sin(this.t * 1.8) * .02; q[3] += Math.sin(this.t * 1.8) * .03 }
    const c = this.cur, e = 1 - Math.exp(-fast * dt); for (let i = 0; i < 14; i++) c[i] += (q[i] - c[i]) * e;
    this.hip.position.y = .9 + c[2]; this.tor.rotation.set(c[0], c[1], 0); this.la.rotation.set(-c[3], 0, c[4]); this.lf.rotation.x = -c[5]; this.ra.rotation.set(-c[6], 0, -c[7]); this.rf.rotation.x = -c[8];
    this.lt.rotation.x = -c[9]; this.ls.rotation.x = c[10]; this.rt.rotation.x = -c[11]; this.rs.rotation.x = c[12]; this.hd.rotation.x = c[13] - c[0] * .5;
    if (this.scarf) this.scarf.forEach((j, i) => { j.rotation.x = (i ? .1 : .15) + Math.min(1.1, v * .2) * (i ? .22 : 1) + Math.sin(this.t * 7 - i) * .05 * (1 + v * .3) });
  }
}
