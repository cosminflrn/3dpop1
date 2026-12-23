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
    const w = this.kind = kind, W = w === 'warden', g = this.g = new T.Group(), hip = this.hip = new T.Group(), tor = this.tor = new T.Group(), hd = this.hd = new T.Group();
    g.add(hip); hip.add(tor); tor.add(hd); hd.position.y = .56;
    const coat = mat(W ? 0xa8573a : 0x1f6f73), dark = mat(W ? 0x3b4548 : 0x3a3f52), skin = mat(W ? 0xc08a45 : 0xb9784f, W ? { metalness: .6, roughness: .35 } : {}), boot = mat(W ? 0x6d4030 : 0x5a3626), cop = mat(W ? 0xc08a45 : 0xd9622b, W ? { metalness: .6, roughness: .35 } : {});
    const S = T.SphereGeometry, C = T.CylinderGeometry, sx = W ? .3 : .2, k = W ? 1.35 : 1;
    this.la = limb(.055 * k, .3, coat, tor, sx, .45, 0); this.lf = limb(.045 * k, .28, W ? cop : skin, this.la, 0, -.28, 0);
    this.ra = limb(.055 * k, .3, coat, tor, -sx, .45, 0); this.rf = limb(.045 * k, .28, W ? cop : skin, this.ra, 0, -.28, 0);
    this.lt = limb(.08 * k, .43, dark, hip, .1 * k, 0, 0); this.ls = limb(.06 * k, .42, boot, this.lt, 0, -.42, 0);
    this.rt = limb(.08 * k, .43, dark, hip, -.1 * k, 0, 0); this.rs = limb(.06 * k, .42, boot, this.rt, 0, -.42, 0);
    for (const s of [this.ls, this.rs]) put(s, new T.BoxGeometry(.11 * k, .08, .24 * k), boot, 0, -.42, .05);
    if (W) {
      put(tor, new T.LatheGeometry([[.2, -.05], [.33, .1], [.36, .32], [.24, .54], [.1, .58]].map(a => new T.Vector2(...a)), 18), coat, 0, 0, 0); put(tor, new T.TorusGeometry(.345, .025, 6, 24), cop, 0, .14, 0, Math.PI / 2);
      this.core = mat(0xffb060, { emissive: 0xff6a1a, emissiveIntensity: 2 }); put(tor, new T.CircleGeometry(.12, 16), this.core, 0, .3, .37, -.05); for (let i = -1; i < 2; i++) put(tor, new T.BoxGeometry(.02, .26, .02), cop, i * .07, .3, .385);
      put(hd, new C(.13, .17, .28, 8), cop, 0, .14, 0); put(hd, new C(.02, .15, .12, 8), coat, 0, .34, 0); put(hd, new T.BoxGeometry(.2, .035, .04), this.core, 0, .16, .145); for (const s of [1, -1]) put(tor, new S(.13, 12, 8), coat, s * .33, .47, 0); g.scale.setScalar(1.12);
    } else {
      put(tor, new C(.17, .135, .5, 12), coat, 0, .25, 0).scale.z = .72; this.skirt = put(hip, new C(.15, .25, .4, 12, 1, true), mat(0x1f6f73, { side: 2 }), 0, -.13, 0); this.skirt.scale.z = .85; put(hip, new T.TorusGeometry(.155, .025, 6, 18), boot, 0, .05, 0, Math.PI / 2).scale.y = .8;
      const hair = mat(0xd8b06a); put(hd, new S(.115, 16, 12), skin, 0, .12, 0).scale.y = 1.15; put(hd, new S(.128, 14, 10, 0, 6.3, 0, 1.9), hair, 0, .15, -.02, -.45); put(hd, new S(.115, 12, 10), hair, 0, .07, -.045).scale.y = 1.1; put(hd, new S(.06, 10, 8), hair, 0, .25, -.1); put(hd, new T.TorusGeometry(.04, .014, 6, 14), dark, 0, .215, -.085, 1.1);
      for (const s of [1, -1]) { put(hd, new T.TorusGeometry(.035, .012, 6, 14), cop, s * .045, .2, .108, -.25); put(hd, new S(.013, 6, 6), dark, s * .042, .12, .108); }
      put(tor, new T.TorusGeometry(.09, .045, 8, 16), cop, 0, .5, 0, Math.PI / 2); this.scarf = []; let q = tor; for (let i = 0; i < 4; i++) { const j = new T.Group(); j.position.set(i ? 0 : .04, i ? -.15 : .5, i ? 0 : -.1); put(j, new T.BoxGeometry(.11 - i * .012, .16, .02), cop, 0, -.075, 0); q.add(j); q = j; this.scarf.push(j) }
      const l = this.lantern = put(hip, new C(.045, .055, .12, 8), mat(0xffd9a0, { emissive: 0xff9a3c, emissiveIntensity: 1.6 }), .2, -.12, .02); put(l, new C(.02, .06, .04, 8), cop, 0, .08, 0);
      this.back = blade(); this.back.position.set(.12, .5, -.17); this.back.rotation.set(0, 0, 2.6); tor.add(this.back);
    }
    this.sw = W ? blade(0xd7a56a, 0xff5a1a, .95) : blade(); this.sw.position.set(0, -.3, .02); this.sw.rotation.x = 2.15; this.rf.add(this.sw);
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
