import * as T from 'three';
// Cells are 2 m. key: [floor, ceiling, deadly]
const K = { a: [0, 5], s: [0, 9], c: [4, 9], B: [2, 9], q: [-3, 5], k: [-4, 5, 1], K: [0, 9, 1] };
const MAP = `
########################
#cccssccc#ccc###########
#cccsscccccccccccccccccc
#cccssccc#ccc#####ccccc#
####a#############ccccc#
####a#############ccccc#
##aaaaaa#####aaaa#ccccc#
##aaaaaaaaaaaaaaa#ccccc#
##aaaaaa#####aaaa#ccccc#
##aaaaaa#####aaaa##c####
##q###########k####K####
##q###########k####K####
##a###########a####c####
#aaa##########a####c####
#aaa#########ssssBccc###
#aaa#########ssssBccc###
#aaa#########ssssBccc###
########################`.trim().split('\n').map(r => [...r]);
MAP[2][23] = '#'; MAP[0][11] = 'c';
const W = 24, H = MAP.length, S = 2;
export const at = c => c * S + 1;
export const cell = (x, z) => { const r = MAP[Math.floor(z / S)], k = r && r[Math.floor(x / S)]; return k && K[k] };
const LAMPS = [[2,1,0,-1],[1,3,-1,0],[7,1,0,-1],[10,1,-1,0],[12,3,0,1],[4,4,-1,0],[2,6,0,-1],[6,6,0,-1],[3,9,0,1],[7,9,1,0],[10,7,0,-1],[13,6,0,-1],[16,9,1,0],[2,13,-1,0],[1,15,-1,0],[3,16,0,1],[14,12,-1,0],[13,15,-1,0],[15,14,0,-1],[16,16,0,1],[19,16,0,1],[20,14,1,0],[19,13,1,0],[18,5,-1,0],[22,3,1,0],[22,7,1,0],[20,2,0,-1],[15,2,0,-1],[14,2,0,1]];

function tex(kind) {
  const c = document.createElement('canvas'), n = c.width = c.height = 256, g = c.getContext('2d'), R = Math.random;
  g.fillStyle = kind ? '#8b9694' : '#7f8f90'; g.fillRect(0, 0, n, n);
  const br = (x, y, w, h) => { const l = 120 + R() * 45, q = kind ? 1 : R(); g.fillStyle = q < .16 ? `rgb(${l * .25},${l * .85},${l * .85})` : q < .2 ? `rgb(${l * 1.3},${l * .7},${l * .4})` : `rgb(${l * .92},${l},${l})`; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 2, y + 2, w - 4, 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 2, y + h - 5, w - 4, 3) };
  g.fillStyle = '#39474a'; g.fillRect(0, 0, n, n);
  if (kind) for (let i = 0; i < 4; i++) br(i % 2 * 128, (i >> 1) * 128, 128, 128);
  else for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) br(x * 64 + (y % 2) * 32, y * 32, 64, 32);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},${R() * .1})`; g.fillRect(R() * n, R() * n, 1 + R() * 3, 1 + R() * 3) }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
export const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c) })();
const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .75, ...o });
const box = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);

export function build(scene) {
  const g = { wall: [[], [], [], []], floor: [[], [], [], []] }, pr = [];
  const quad = (k, a, b, c, d, n, uv, l) => { const G = g[k]; for (const i of [0, 1, 2, 0, 2, 3]) { const p = [a, b, c, d][i]; G[0].push(...p); G[1].push(...n); G[2].push(...uv(p)); const s = l[i]; G[3].push(s, s, s) } };
  const add = (x, y, z, sx, sy, sz, c) => pr.push([x, y, z, sx, sy, sz, c]);
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    const k = K[MAP[z][x]]; if (!k) continue; const [f, c, dead] = k, X = x * S, Z = z * S;
    const open = (a, b) => { const n = K[MAP[z + b]?.[x + a]]; return n && n[0] <= f };
    const ao = (a, b) => (open(a, 0) && open(0, b) && open(a, b)) ? 1 : .5, uvf = p => [p[0] / 2, p[2] / 2], q = dead ? .45 : 1;
    quad('floor', [X, f, Z], [X, f, Z + S], [X + S, f, Z + S], [X + S, f, Z], [0, 1, 0], uvf, [ao(-1, -1) * q, ao(-1, 1) * q, ao(1, 1) * q, ao(1, -1) * q]);
    quad('wall', [X, c, Z], [X + S, c, Z], [X + S, c, Z + S], [X, c, Z + S], [0, -1, 0], uvf, [.5, .5, .5, .5]);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = K[MAP[z + dz]?.[x + dx]], ex = X + 1 + dx, ez = Z + 1 + dz, tx = dz, tz = -dx;
      const wall = (lo, hi) => { for (let y = lo; y < hi - .01; y += 1) { const t = Math.min(hi, y + 1), P = (s, y) => [ex + tx * s, y, ez + tz * s], sh = y => .55 + .45 * Math.min(1, (y - f) / 1.2, (c - y) / 1.5 + .2);
        quad('wall', P(-1, y), P(-1, t), P(1, t), P(1, y), [-dx, 0, -dz], p => [(dx ? p[2] : p[0]) / 2, p[1] / 2], [sh(y), sh(t), sh(t), sh(y)]) } };
      if (!n) { wall(f, c); const u = Math.abs(tx), v = Math.abs(tz);
        add(ex - dx * .05, f + .14, ez - dz * .05, u * 2 + v * .1, .28, v * 2 + u * .1, 0x3d5558);
        if (c - f > 4 && (x + z) % 2) { add(ex - dx * .08, (f + c) / 2, ez - dz * .08, .3, c - f, .3, 0x5f7072); add(ex - dx * .1, c - .35, ez - dz * .1, .5, .3, .5, 0xa8573a) } }
      else { if (n[0] > f) wall(f, n[0]); if (n[1] < c) wall(Math.max(n[1], f), c);
        if (n[0] < f) add(ex - dx * .09, f + .012, ez - dz * .09, Math.abs(tx) * 2 + Math.abs(dx) * .18, .05, Math.abs(tz) * 2 + Math.abs(dz) * .18, 0xd98a4e) }
    }
    if (dead) for (let i = 0; i < 9; i++) add(X + .35 + (i % 3) * .65, f + .5, Z + .35 + (i / 3 | 0) * .65, .09, 1, .09, 0xb9c4c0);
  }
  for (const [k, m] of [['wall', tex(0)], ['floor', tex(1)]]) {
    const b = new T.BufferGeometry(), G = g[k]; ['position', 'normal', 'uv', 'color'].forEach((n, i) => b.setAttribute(n, new T.Float32BufferAttribute(G[i], n === 'uv' ? 2 : 3)));
    scene.add(new T.Mesh(b, new T.MeshStandardMaterial({ map: m, bumpMap: m, bumpScale: 2, vertexColors: true, roughness: k === 'floor' ? .6 : .85 })));
  }
  // Clay pots
  for (const [x, z, h] of [[1.2, 1.2, 4], [7.7, 1.25, 4], [2.2, 9.7, 0], [7.7, 6.2, 0], [7.4, 6.3, 0], [13.2, 9.7, 0], [1.25, 16.7, 0], [3.7, 13.3, 0], [13.3, 16.7, 0], [22.7, 8.7, 4], [18.3, 8.7, 4], [12.7, 1.3, 4]]) {
    const p = new T.Mesh(new T.LatheGeometry([[0, 0], [.17, 0], [.3, .28], [.28, .5], [.13, .68], [.18, .76]].map(a => new T.Vector2(...a)), 12), mat(h ? 0xa8573a : 0x2f7a78, { roughness: .35, side: 2 })); p.position.set(x * S, h, z * S); scene.add(p);
  }
  const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat(0xffffff), pr.length + LAMPS.length * 2), o = new T.Object3D(), col = new T.Color();
  const lamps = LAMPS.map(([x, z, dx, dz], i) => { const y = cell(at(x), at(z))[0] + 2.7, px = at(x) + dx * .72, pz = at(z) + dz * .72;
    pr.push([px + dx * .14, y - .2, pz + dz * .14, .1 + Math.abs(dx) * .3, .08, .1 + Math.abs(dz) * .3, 0x2a3436], [px, y + .24, pz, .3, .06, .3, 0xa8573a]);
    const b = new T.Mesh(new T.SphereGeometry(.13, 10, 8), new T.MeshBasicMaterial({ color: new T.Color(3, 1.5, .5) })); b.position.set(px, y, pz); b.scale.y = 1.35;
    const s = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xff8a3c, blending: T.AdditiveBlending, depthWrite: false, opacity: .55 })); s.position.set(px, y, pz); s.scale.setScalar(1.7); scene.add(b, s);
    return { p: new T.Vector3(px - dx * .25, y, pz - dz * .25), s, b, i } });
  pr.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.scale.set(p[3], p[4], p[5]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.set(p[6])) }); scene.add(im);

  // Dynamic solids: {x0,x1,y0,y1,z0,z1,on}
  const dyn = [], solid = (x, y, z, w, h, d) => { const s = { x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2, on: true }; dyn.push(s); return s };
  const over = (s, x, z, r) => x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1;
  const cells = (x, z, r, f) => { for (let i = Math.floor((x - r) / S); i <= Math.floor((x + r) / S); i++) for (let j = Math.floor((z - r) / S); j <= Math.floor((z + r) / S); j++) f(K[MAP[j]?.[i]]) };
  const hit = (x, y, z, r, h) => { let b = false; cells(x, z, r, k => { if (!k || k[0] > y + .01 || k[1] < y + h) b = true }); return b || dyn.some(s => s.on && over(s, x, z, r) && s.y1 > y + .01 && s.y0 < y + h) };
  const ground = (x, y, z, r) => { let g = -99; cells(x, z, r, k => { if (k && k[0] <= y) g = Math.max(g, k[0]) }); for (const s of dyn) if (s.on && over(s, x, z, r) && s.y1 <= y) g = Math.max(g, s.y1); return g };

  const steel = mat(0x55686b, { metalness: .5, roughness: .45 }), brass = mat(0xc08a45, { metalness: .6, roughness: .35 }), stone = mat(0x8a9a9a), clayM = mat(0xb06a48);
  const gate = (x, z, ax, oz = 0) => { const f = cell(at(x), at(z)), Z = at(z) + oz, g = new T.Group(), w = ax ? [.3, 2] : [2, .3]; g.position.set(at(x), f[0], Z);
    for (let i = 0; i < 5; i++) { const b = box(.1, 3.2, .1, steel), t = -.8 + i * .4; b.position.set(ax ? 0 : t, 1.6, ax ? t : 0); g.add(b) }
    for (const y of [.25, 1.3, 2.4]) { const b = box(w[0] * (ax ? .5 : 1), .14, w[1] * (ax ? 1 : .5), brass); b.position.y = y; g.add(b) }
    const l = box(ax ? .6 : 2, f[1] - f[0] - 3.2, ax ? 2 : .6, stone); l.position.set(at(x), (f[0] + 3.2 + f[1]) / 2, Z); scene.add(g, l);
    solid(at(x), f[0] + 3.2, Z, w[0], f[1] - f[0] - 3.2, w[1]);
    return { g, f: f[0], s: solid(at(x), f[0], Z, w[0], 3.2, w[1]), o: 0, up: false, t: 0, x: at(x), z: Z } };
  const gates = { run: gate(14, 13, 0), back: gate(9, 2, 1), ward: gate(17, 2, 1) };
  const door = gate(11, 0, 0, .8); door.g.clear();
  { const p = box(2, 3.2, .25, mat(0x2f7a78, { roughness: .3 })); p.position.y = 1.6; door.g.add(p); for (let i = 0; i < 3; i++) { const r = new T.Mesh(new T.TorusGeometry(.25 + i * .22, .035, 6, 28), brass); r.position.set(0, 1.7, .14); door.g.add(r) }
    for (const s of [-1.1, 1.1]) { const c = box(.35, 3.5, .4, clayM); c.position.set(23 + s, 5.75, 2.1); scene.add(c) } const t = box(2.9, .4, .5, clayM); t.position.set(23, 7.5, 2.1); scene.add(t);
    for (let i = 0; i < 5; i++) { const b = box(2, .28 * (i + 1), .32, stone); b.position.set(23, 4 + .14 * (i + 1), 1.35 - i * .3); scene.add(b) }
    const h = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xfff0c8, blending: T.AdditiveBlending, depthWrite: false })); h.position.set(23, 6.4, .4); h.scale.setScalar(3); scene.add(h) }
  const plate = (x, z, id) => { const y = cell(at(x), at(z))[0], m = box(1.2, .12, 1.2, mat(0xd98a4e, { emissive: 0xff7a2a, emissiveIntensity: .35 })); m.position.set(at(x), y + .03, at(z)); scene.add(m); return { m, y, x: at(x), z: at(z), id, on: false } };
  const plates = [plate(15, 8, 'run'), plate(15, 15, 'run'), plate(10, 1, 'back'), plate(7, 2, 'door')];
  const slab = (x, z, y, d = .42) => { const m = box(1.96, .3, 1.96, mat(0xa3a08f)); m.position.set(at(x), y - .15, at(z)); scene.add(m); const cr = box(1.3, .02, .05, mat(0x20282a)); cr.position.y = .155; cr.rotation.y = x + z; const c2 = cr.clone(); c2.rotation.y += 1.2; c2.scale.x = .6; m.add(cr, c2); return { m, y, s: solid(at(x), y - .3, at(z), 2, .3, 2), t: -1, d, v: 0, x: at(x), z: at(z) } };
  const slabs = [slab(4, 2, 4, .12), slab(5, 2, 4, .12), slab(2, 10, 0), slab(2, 11, 0), slab(19, 10, 4), slab(19, 11, 4)];
  const trap = (x, z) => { const y = cell(at(x), at(z))[0], g = new T.Group(); for (let i = 0; i < 16; i++) { const c = new T.Mesh(new T.ConeGeometry(.06, 1, 6), steel); c.position.set(-.72 + (i % 4) * .48, .5, -.72 + (i >> 2) * .48); g.add(c);
      const h = new T.Mesh(new T.CircleGeometry(.1, 8), new T.MeshBasicMaterial({ color: 0x0b0f10 })); h.rotation.x = -Math.PI / 2; h.position.set(at(x) + c.position.x, y + .012, at(z) + c.position.z); scene.add(h) } g.position.set(at(x), y - 1.05, at(z)); scene.add(g); return { g, y, x: at(x), z: at(z), t: 0, e: 0, bit: false } };
  const traps = [trap(4, 5), trap(16, 7), trap(14, 2)];
  const press = (x, z, ph) => { const m = box(1.7, 2.2, 1.7, mat(0x4c5f62)), b = box(1.8, .25, 1.8, brass); b.position.y = -1.05; m.add(b); m.position.set(at(x), 4, at(z)); scene.add(m); return { m, s: solid(at(x), 3, at(z), 1.8, 2.2, 1.8), ph, x: at(x), z: at(z), y: 3, w: 0 } };
  const presses = [press(9, 7, 0), press(11, 7, 1.1)];
  const item = (x, z, k, y) => { const f = y ?? cell(at(x), at(z))[0], g = new T.Group();
    if (k === 'sword') { const p = box(.8, .7, .8, clayM); p.position.y = .35; const b = blade(); b.position.y = 1.75; b.rotation.x = Math.PI; b.name = 'spin'; g.add(p, b) }
    else { const c = k === 'heal' ? 0xff3b30 : 0x8fe04a, v = new T.Mesh(new T.LatheGeometry([[0, 0], [.13, 0], [.16, .14], [.05, .28], [.05, .38], [.08, .4]].map(a => new T.Vector2(...a)), 12), mat(c, { emissive: c, emissiveIntensity: .5, roughness: .2 })), h = new T.Sprite(new T.SpriteMaterial({ map: glow, color: c, blending: T.AdditiveBlending, depthWrite: false, opacity: .6 })); h.position.y = .25; h.scale.setScalar(1); g.add(v, h) }
    g.position.set(at(x), f, at(z)); scene.add(g); return { g, k, x: at(x), y: f, z: at(z), got: false } };
  const items = [item(2, 15, 'sword'), item(2, 10, 'bad'), item(13, 9, 'heal'), item(20, 15, 'bad'), item(12, 3, 'heal')];
  return { hit, ground, gates: { ...gates, door }, plates, slabs, traps, presses, items, lamps, dyn };
}
// Broad leaf-shaped lamplighter's blade, grip at origin, points up
export function blade(c = 0xe8eee6, e = 0xffa040, l = .8) {
  const g = new T.Group(), s = new T.Shape(); s.moveTo(-.035, 0); s.lineTo(-.075, l * .65); s.lineTo(0, l); s.lineTo(.05, l * .6); s.lineTo(.035, 0);
  const b = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false }), mat(c, { metalness: .7, roughness: .25, emissive: e, emissiveIntensity: .18 })); b.position.set(0, .06, -.01);
  const h = box(.05, .2, .05, mat(0x3a2a22)), k = new T.Mesh(new T.TorusGeometry(.07, .018, 6, 14), mat(0xc08a45, { metalness: .6 })); h.position.y = -.06; k.position.y = .05; k.rotation.x = Math.PI / 2; g.add(b, h, k); return g;
}
