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
const SHUT = new Set(['14,13', '9,2', '17,2', '11,0', '11,1']);
const W = 24, H = MAP.length, S = 2;
export const at = c => c * S + 1;
export const cell = (x, z) => { const r = MAP[Math.floor(z / S)], k = r && r[Math.floor(x / S)]; return k && K[k] };
const LAMPS = [[2,1,0,-1],[1,3,-1,0],[7,1,0,-1],[10,1,-1,0],[12,3,0,1],[4,4,-1,0],[2,6,0,-1],[6,6,0,-1],[3,9,0,1],[7,9,1,0],[10,7,0,-1],[13,6,0,-1],[16,9,1,0],[2,13,-1,0],[1,15,-1,0],[3,16,0,1],[14,12,-1,0],[13,15,-1,0],[15,14,0,-1],[16,16,0,1],[19,16,0,1],[20,14,1,0],[19,13,1,0],[18,5,-1,0],[22,3,1,0],[22,7,1,0],[20,2,0,-1],[15,2,0,-1],[14,2,0,1]];

// Pixel-art stone, 128 px = 4 m: 0 wall blocks, 1 flagstones
const crisp = (c, rep = 1) => { const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestMipmapLinearFilter; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.setScalar(rep); t.colorSpace = T.SRGBColorSpace; return t };
export function tex(kind) {
  const c = document.createElement('canvas'), n = c.width = c.height = 128, g = c.getContext('2d'); let s = 7 + kind; const R = () => (s = s * 16807 % 2147483647) / 2147483647, px = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); if (x + w > n) g.fillRect(x - n, y, w, h) };
  const tone = kind ? [['#53697f', '#5f768c', '#40546a', '#4a6076'], ['#4c6279', '#586f86', '#3b4f65', '#445a70']] : [['#7088a2', '#98adc2', '#4b617b', '#617994'], ['#667f9a', '#8ea5bc', '#435a75', '#58718c'], ['#8193a6', '#a8b8c8', '#586c84', '#708398'], ['#4f6b88', '#6d8aa6', '#364f6b', '#435e7a']];
  px(0, 0, n, n, kind ? '#24364c' : '#14233a'); const w = 32, h = kind ? 32 : 16;
  for (let j = 0; j < n / h; j++) for (let i = 0; i < 4; i++) {
    const q = R(), [a, hi, lo, dot] = tone[kind ? +(q > .5) : q < .4 ? 0 : q < .7 ? 1 : q < .86 ? 2 : 3], cut = kind || R() < .7 ? 0 : 6 + (R() * 6 | 0), x = i * w + (kind ? 0 : j % 2 * 16) + 1, y = j * h + 1, W = w - 2, H = h - 2;
    px(x, y, W, H, a); px(x, y, W, 1, hi); px(x, y, 1, H, hi); px(x, y + H - 1, W, 1, lo); px(x + W - 1, y, 1, H, lo);
    for (let k = 0; k < 3; k++) { const X = x + 3 + (R() * (W - 12) | 0), Y = y + 3 + (R() * (H - 7) | 0), l = 3 + (R() * 5 | 0); for (let u = 0; u < l; u++) for (let v = 0; v < 3; v++) if ((u + v) % 2 && R() < .85) px(X + u, Y + v, 1, 1, dot) }
    if (cut) px(x + cut, y, 2, H, '#14233a'); if (R() < .3) { let X = x + W - 9 - (R() * 8 | 0), Y = y + H - 2; for (let k = 0; k < 5; k++) { px(X, Y, 2, 1, lo); X += 1; if (R() < .6) Y-- } } if (R() < .25) { px(x + W - 3, y, 3, 2, '#14233a'); px(x + W - 2, y + 2, 2, 1, lo) }
  }
  return crisp(c, .5);
}
// Four-frame pixel flame
export const flames = [0, 1, 2, 3].map(f => { const c = document.createElement('canvas'); c.width = 12; c.height = 20; const g = c.getContext('2d');
  for (const [col, r, h] of [['#e8480c', 4.6, 18], ['#ff8a14', 3.5, 14], ['#ffd23c', 2.3, 9], ['#fff6c8', 1.2, 5]]) { g.fillStyle = col; for (let y = 0; y < h - f % 2 * 2; y++) { const k = y / h, w = Math.max(1, Math.round(r * Math.sin(Math.min(1, k * 2.2 + .45) * 1.57) * (1 - k * k) * 2)), sway = Math.round(Math.sin(f * 1.57 + y * .45) * k * 2.2); g.fillRect(Math.round(6 - w / 2) + sway, 19 - y, w, 1) } }
  if (f % 2) { g.fillStyle = '#ff8a14'; g.fillRect(4 + f, 0, 1, 2) } return new T.SpriteMaterial({ map: crisp(c), alphaTest: .5, toneMapped: false, fog: false }) });
export const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c) })();
// 32 px grey grain, tinted by material colour
const grain = kind => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); let s = 91 + kind.length; const R = () => (s = s * 16807 % 2147483647) / 2147483647, dot = (x, y, w, h, v) => { g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, w, h) }; dot(0, 0, 32, 32, 232);
  if (kind === 'wood') for (let x = 0; x < 32; x++) { const v = 175 + R() * 60 | 0; dot(x, 0, 1, 32, x % 8 ? v : 90); if (x % 8) for (let k = 0; k < 3; k++) dot(x, R() * 32 | 0, 1, 3 + R() * 6 | 0, v - 35); if (x % 8 === 4) { dot(x, 2, 1, 1, 70); dot(x, 29, 1, 1, 70) } }
  else if (kind === 'cloth') for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) dot(x, y, 1, 1, ((x + y) % 2 ? 236 : 222) - (x % 8 < 2 ? 22 : 0) - (R() < .1 ? 18 : 0) | 0);
  else for (let i = 0; i < 150; i++) dot(R() * 32 | 0, R() * 32 | 0, 1 + R() * 3 | 0, 1, [255, 212, 190, 168][R() * 4 | 0]);
  return crisp(c) };
export const GRAIN = { stone: grain('stone'), wood: grain('wood'), cloth: grain('cloth') };
// Everything matte, faceted, vertex-shaded: build with mesh() so colours are baked
export const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, map: GRAIN.stone, vertexColors: true, flatShading: true, ...o, roughness: 1, metalness: 0 });
const bake = g => { g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox, p = g.attributes.position, n = g.attributes.normal, c = []; for (let i = 0; i < p.count; i++) { const s = (.78 + .22 * (p.getY(i) - a.y) / (b.y - a.y || 1)) * (.86 + .14 * n.getY(i)); c.push(s, s, s) } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g };
export const mesh = (g, m) => new T.Mesh(bake(g), m);
const box = (w, h, d, m) => mesh(new T.BoxGeometry(w, h, d), m);

export function build(scene) {
  const g = { wall: [[], [], [], []], floor: [[], [], [], []], roof: [[], [], [], []], trim: [[], [], [], []] }, pr = [], wins = [];
  const quad = (k, a, b, c, d, n, uv, l) => { const G = g[k]; for (const i of [0, 1, 2, 0, 2, 3]) { const p = [a, b, c, d][i]; G[0].push(...p); G[1].push(...n); G[2].push(...uv(p)); const s = l[i]; s.length ? G[3].push(...s) : G[3].push(s, s, s) } };
  const add = (x, y, z, sx, sy, sz, c) => pr.push([x, y, z, sx, sy, sz, c]);
  const block = ([x, y, z, sx, sy, sz, c]) => { const C = new T.Color(c), o = [x, y, z], e = [sx / 2, sy / 2, sz / 2]; for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const j = (i + 1) % 3, k = (i + 2) % 3, u = i === 1 ? 2 : i ? 0 : 2, v = i === 1 ? 0 : 1, n = [0, 0, 0]; n[i] = s;
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = [...o]; p[i] += s * e[i]; p[j] += a * e[j]; p[k] += b * e[k]; return p }); if (s < 0) q.reverse(); quad('trim', ...q, n, p => [p[u], p[v]], q.map(p => { const t = i === 1 ? (s > 0 ? 1 : .5) : p[1] > y ? .95 : .65; return [C.r * t, C.g * t, C.b * t] })) } };
  const geo = G => { const b = new T.BufferGeometry(); ['position', 'normal', 'uv', 'color'].forEach((n, i) => b.setAttribute(n, new T.Float32BufferAttribute(G[i], n === 'uv' ? 2 : 3))); return b };
  // Solid wall behind a cell side at height y
  const solidAt = (x, z, y) => { const n = K[MAP[z]?.[x]]; return !n || n[0] > y + .4 || n[1] < y - .4 }, lit = (x, z, dx, dz) => LAMPS.some(l => l[0] === x && l[1] === z && l[2] === dx && l[3] === dz);
  for (const l of LAMPS) { const y = K[MAP[l[1]][l[0]]][0] + 2.7, ok = (a, b) => solidAt(l[0] + a, l[1] + b, y); if (!ok(l[2], l[3])) { const d = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(d => ok(...d)); [l[2], l[3]] = d || [0, 0] } }
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    const k = K[MAP[z][x]]; if (!k) continue; const [f, c, dead] = k, X = x * S, Z = z * S;
    const open = (a, b) => { const n = K[MAP[z + b]?.[x + a]]; return n && n[0] <= f };
    const ao = (a, b) => (open(a, 0) && open(0, b) && open(a, b)) ? 1 : .5, uvf = p => [p[0] / 2, p[2] / 2], q = dead ? .45 : 1;
    quad('floor', [X, f, Z], [X, f, Z + S], [X + S, f, Z + S], [X + S, f, Z], [0, 1, 0], uvf, [ao(-1, -1) * q, ao(-1, 1) * q, ao(1, 1) * q, ao(1, -1) * q]);
    quad('roof', [X, c, Z], [X + S, c, Z], [X + S, c, Z + S], [X, c, Z + S], [0, -1, 0], uvf, [.5, .5, .5, .5]);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = K[MAP[z + dz]?.[x + dx]], ex = X + 1 + dx, ez = Z + 1 + dz, tx = dz, tz = -dx;
      const wall = (lo, hi) => { for (let y = lo; y < hi - .01; y += 1) { const t = Math.min(hi, y + 1), P = (s, y) => [ex + tx * s, y, ez + tz * s], sh = y => .55 + .45 * Math.min(1, (y - f) / 1.2, (c - y) / 1.5 + .2);
        quad('wall', P(-1, y), P(-1, t), P(1, t), P(1, y), [-dx, 0, -dz], p => [(dx ? p[2] : p[0]) / 2, p[1] / 2], [sh(y), sh(t), sh(t), sh(y)]) } };
      if (!n) { wall(f, c); const u = Math.abs(tx), v = Math.abs(tz);
        for (const [y, h, d, c2] of [[f + .11, .22, .16, 0x33475f], [f + .27, .1, .09, 0x52677f], [c - .1, .2, .2, 0x3b5069], [c - .26, .12, .11, 0x60758c]]) add(ex - dx * d / 2, y, ez - dz * d / 2, u * 2 + v * d, h, v * 2 + u * d, c2);
        if (c - f > 4 && (x + z) % 2 && !lit(x, z, dx, dz)) { for (let y = f; y < c - .5; y++) add(ex - dx * .06, y + .5, ez - dz * .06, .26 + u * .18, .96, .26 + v * .18, (y - f) % 2 ? 0x2c3d54 : 0x35485f); for (const y of [f + .2, c - .35]) add(ex - dx * .08, y, ez - dz * .08, .34 + u * .26, .3, .34 + v * .26, 0x4a5f77) }
        else if (c - f > 4 && (x * 3 + z * 5) % 4 < 2 && !SHUT.has(x + ',' + z) && !lit(x, z, dx, dz)) { wins.push([ex, f + 1.5, ez, dx, dz]); for (const t of [-.25, 0, .25]) add(ex - dx * .05 + tx * t, f + 2.2, ez - dz * .05 + tz * t, .035, 1.35, .035, 0x5d6f84) } }
      else { if (n[0] > f) wall(f, n[0]); if (n[1] < c) wall(Math.max(n[1], f), c);
        if (n[0] < f) add(ex - dx * .07, f - .05, ez - dz * .07, Math.abs(tx) * 2 + Math.abs(dx) * .2, .12, Math.abs(tz) * 2 + Math.abs(dz) * .2, 0xa3b2c2) }
    }
    if (dead) for (let i = 0; i < 9; i++) add(X + .35 + (i % 3) * .65, f + .5, Z + .35 + (i / 3 | 0) * .65, .09, 1, .09, 0xc3ccd6);
  }
  for (const [k, m] of [['wall', tex(0)], ['floor', tex(1)], ['roof']]) {
    scene.add(new T.Mesh(geo(g[k]), m ? mat(0xffffff, { map: m, flatShading: false }) : new T.MeshBasicMaterial({ color: 0, fog: false })));
  }
  // Barred arches onto the void
  { const arch = (s, r) => { s.moveTo(-r, r - .5); s.lineTo(r, r - .5); s.lineTo(r, 1); s.absarc(0, 1, r, 0, Math.PI); s.lineTo(-r, r - .5); return s }, fr = new T.Shape(); fr.moveTo(-.64, -.12); fr.lineTo(.64, -.12); fr.lineTo(.64, 1); fr.absarc(0, 1, .64, 0, Math.PI); const hole = arch(new T.Path(), .5); fr.holes.push(hole);
    const a = new T.InstancedMesh(new T.ShapeGeometry(arch(new T.Shape(), .5)), new T.MeshBasicMaterial({ color: 0, fog: false }), wins.length), b = new T.InstancedMesh(bake(new T.ExtrudeGeometry(fr, { depth: .1, bevelEnabled: false })), mat(0x6f8398), wins.length), o = new T.Object3D();
    wins.forEach(([x, y, z, dx, dz], i) => { o.position.set(x - dx * .012, y, z - dz * .012); o.rotation.y = Math.atan2(-dx, -dz); o.updateMatrix(); a.setMatrixAt(i, o.matrix); b.setMatrixAt(i, o.matrix) }); scene.add(a, b) }
  // Urns
  for (const [x, z, h] of [[1.2, 1.2, 4], [7.7, 1.25, 4], [2.2, 9.7, 0], [7.7, 6.2, 0], [7.4, 6.3, 0], [13.2, 9.7, 0], [1.25, 16.7, 0], [3.7, 13.3, 0], [13.3, 16.7, 0], [22.7, 8.7, 4], [18.3, 8.7, 4], [12.7, 1.3, 4]]) {
    const p = mesh(new T.LatheGeometry([[0, 0], [.17, 0], [.3, .28], [.28, .5], [.13, .68], [.18, .76]].map(a => new T.Vector2(...a)), 8), mat(h ? 0x8a6a34 : 0x3d5674, { side: 2 })); p.position.set(x * S, h, z * S); scene.add(p);
  }
  // Sconce: back plate on the wall face, arm, cup, flame
  const lamps = LAMPS.filter(l => l[2] || l[3]).map(([x, z, dx, dz], i) => { const y = cell(at(x), at(z))[0] + 2.7, wx = at(x) + dx, wz = at(z) + dz, px = wx - dx * .24, pz = wz - dz * .24, u = Math.abs(dx), v = Math.abs(dz), part = (d, y, w, h, t, c) => pr.push([wx - dx * d, y, wz - dz * d, u * t + v * w, h, v * t + u * w, c]);
    part(.03, y - .26, .26, .52, .06, 0x232c36); part(.075, y - .26, .12, .36, .03, 0x3a4652); part(.15, y - .3, .09, .09, .24, 0x232c36); part(.24, y - .22, .13, .1, .13, 0x2c3641); part(.24, y - .14, .2, .07, .2, 0x6b5426);
    const b = new T.Sprite(flames[i % 4]); b.position.set(px, y + .2, pz); b.scale.set(.38, .63, 1);
    const s = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xff8a3c, blending: T.AdditiveBlending, depthWrite: false, opacity: .4 })); s.position.set(px, y + .15, pz); s.scale.setScalar(1.9); scene.add(b, s);
    return { p: new T.Vector3(px - dx * .6, y, pz - dz * .6), s, b, i } });
  pr.forEach(block); scene.add(new T.Mesh(geo(g.trim), mat(0xffffff, { flatShading: false })));

  // Dynamic solids: {x0,x1,y0,y1,z0,z1,on}
  const dyn = [], solid = (x, y, z, w, h, d) => { const s = { x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2, on: true }; dyn.push(s); return s };
  const over = (s, x, z, r) => x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1;
  const cells = (x, z, r, f) => { for (let i = Math.floor((x - r) / S); i <= Math.floor((x + r) / S); i++) for (let j = Math.floor((z - r) / S); j <= Math.floor((z + r) / S); j++) f(K[MAP[j]?.[i]]) };
  const hit = (x, y, z, r, h) => { let b = false; cells(x, z, r, k => { if (!k || k[0] > y + .01 || k[1] < y + h) b = true }); return b || dyn.some(s => s.on && over(s, x, z, r) && s.y1 > y + .01 && s.y0 < y + h) };
  const ground = (x, y, z, r) => { let g = -99; cells(x, z, r, k => { if (k && k[0] <= y) g = Math.max(g, k[0]) }); for (const s of dyn) if (s.on && over(s, x, z, r) && s.y1 <= y) g = Math.max(g, s.y1); return g };

  const steel = mat(0x8593a3), brass = mat(0xb08a3c), stone = mat(0x6b7f94), trim = mat(0x8d9cac);
  const gate = (x, z, ax, oz = 0) => { const f = cell(at(x), at(z)), Z = at(z) + oz, g = new T.Group(), w = ax ? [.3, 2] : [2, .3]; g.position.set(at(x), f[0], Z);
    for (let i = 0; i < 5; i++) { const b = box(.1, 3.2, .1, steel), t = -.8 + i * .4; b.position.set(ax ? 0 : t, 1.6, ax ? t : 0); g.add(b) }
    for (const y of [.25, 1.3, 2.4]) { const b = box(w[0] * (ax ? .5 : 1), .14, w[1] * (ax ? 1 : .5), brass); b.position.y = y; g.add(b) }
    const l = box(ax ? .6 : 2, f[1] - f[0] - 3.2, ax ? 2 : .6, stone); l.position.set(at(x), (f[0] + 3.2 + f[1]) / 2, Z); scene.add(g, l);
    solid(at(x), f[0] + 3.2, Z, w[0], f[1] - f[0] - 3.2, w[1]);
    return { g, f: f[0], s: solid(at(x), f[0], Z, w[0], 3.2, w[1]), o: 0, up: false, t: 0, x: at(x), z: Z } };
  const gates = { run: gate(14, 13, 0), back: gate(9, 2, 1), ward: gate(17, 2, 1) };
  const door = gate(11, 0, 0, .8); door.g.clear();
  { const p = box(2, 3.2, .25, mat(0x7a5432, { map: GRAIN.wood })); p.position.y = 1.6; door.g.add(p); for (let i = 0; i < 3; i++) { const r = mesh(new T.TorusGeometry(.25 + i * .22, .035, 4, 16), brass); r.position.set(0, 1.7, .14); door.g.add(r) }
    for (const s of [-1.1, 1.1]) { const c = box(.35, 3.5, .4, trim); c.position.set(23 + s, 5.75, 2.1); scene.add(c) } const t = box(2.9, .4, .5, trim); t.position.set(23, 7.5, 2.1); scene.add(t);
    for (let i = 0; i < 5; i++) { const b = box(2, .28 * (i + 1), .32, stone); b.position.set(23, 4 + .14 * (i + 1), 1.35 - i * .3); scene.add(b) }
    const h = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xfff0c8, blending: T.AdditiveBlending, depthWrite: false })); h.position.set(23, 6.4, .4); h.scale.setScalar(3); scene.add(h) }
  const plate = (x, z, id) => { const y = cell(at(x), at(z))[0], m = box(1.2, .12, 1.2, mat(0x8fa3b8, { emissive: 0xffa040, emissiveIntensity: .22 })); m.position.set(at(x), y + .03, at(z)); scene.add(m); return { m, y, x: at(x), z: at(z), id, on: false } };
  const plates = [plate(15, 8, 'run'), plate(15, 15, 'run'), plate(10, 1, 'back'), plate(7, 2, 'door')];
  const slab = (x, z, y) => { const m = box(1.96, .3, 1.96, mat(0x93a2b1)); m.position.set(at(x), y - .15, at(z)); scene.add(m); const cr = box(1.3, .02, .05, mat(0x14233a)); cr.position.y = .155; cr.rotation.y = x + z; const c2 = cr.clone(); c2.rotation.y += 1.2; c2.scale.x = .6; m.add(cr, c2); return { m, y, s: solid(at(x), y - .3, at(z), 2, .3, 2), t: -1, v: 0, x: at(x), z: at(z) } };
  const slabs = [slab(4, 2, 4), slab(5, 2, 4), slab(2, 10, 0), slab(2, 11, 0), slab(19, 10, 4), slab(19, 11, 4)];
  const trap = (x, z) => { const y = cell(at(x), at(z))[0], g = new T.Group(); for (let i = 0; i < 16; i++) { const c = mesh(new T.ConeGeometry(.06, 1, 4), steel); c.position.set(-.72 + (i % 4) * .48, .5, -.72 + (i >> 2) * .48); g.add(c);
      const h = new T.Mesh(new T.CircleGeometry(.1, 8), new T.MeshBasicMaterial({ color: 0x0b0f10 })); h.rotation.x = -Math.PI / 2; h.position.set(at(x) + c.position.x, y + .012, at(z) + c.position.z); scene.add(h) } g.position.set(at(x), y - 1.05, at(z)); scene.add(g); return { g, y, x: at(x), z: at(z), t: 0, e: 0, bit: false } };
  const traps = [trap(4, 5), trap(16, 7), trap(14, 2)];
  const press = (x, z, ph) => { const m = box(1.7, 2.2, 1.7, mat(0x44586f)), b = box(1.8, .25, 1.8, brass); b.position.y = -1.05; m.add(b); m.position.set(at(x), 4, at(z)); scene.add(m); return { m, s: solid(at(x), 3, at(z), 1.8, 2.2, 1.8), ph, x: at(x), z: at(z), y: 3, w: 0 } };
  const presses = [press(9, 7, 0), press(11, 7, 1.1)];
  const item = (x, z, k, y) => { const f = y ?? cell(at(x), at(z))[0], g = new T.Group();
    if (k === 'sword') { const p = box(.8, .7, .8, trim); p.position.y = .35; const b = blade(); b.position.y = 1.75; b.rotation.x = Math.PI; b.name = 'spin'; g.add(p, b) }
    else { const c = k === 'heal' ? 0xff3b30 : 0x8fe04a, v = mesh(new T.LatheGeometry([[0, 0], [.13, 0], [.16, .14], [.05, .28], [.05, .38], [.08, .4]].map(a => new T.Vector2(...a)), 8), mat(c, { emissive: c, emissiveIntensity: .4 })), h = new T.Sprite(new T.SpriteMaterial({ map: glow, color: c, blending: T.AdditiveBlending, depthWrite: false, opacity: .6 })); h.position.y = .25; h.scale.setScalar(1); g.add(v, h) }
    g.position.set(at(x), f, at(z)); scene.add(g); return { g, k, x: at(x), y: f, z: at(z), got: false } };
  const items = [item(2, 15, 'sword'), item(2, 10, 'bad'), item(13, 9, 'heal'), item(20, 15, 'bad'), item(12, 3, 'heal')];
  return { hit, ground, gates: { ...gates, door }, plates, slabs, traps, presses, items, lamps, flames, dyn };
}
// Grip at origin, points up; w = scimitar
export function blade(w, l = .8) {
  const g = new T.Group(), s = new T.Shape();
  if (w) { s.moveTo(-.025, 0); s.quadraticCurveTo(-.09, l * .55, .2, l); s.quadraticCurveTo(.1, l * .72, .09, l * .55); s.quadraticCurveTo(.04, l * .3, .03, 0) } else { s.moveTo(-.03, 0); s.lineTo(-.045, l * .7); s.lineTo(0, l); s.lineTo(.045, l * .7); s.lineTo(.03, 0) }
  const b = mesh(new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false }), mat(0xcfd8e2, { emissive: 0x9fb4cc, emissiveIntensity: .12 })); b.position.set(0, .06, -.01);
  const h = box(.05, .2, .05, mat(0x5a3f2c, { map: GRAIN.wood })), k = mesh(new T.TorusGeometry(.07, .018, 4, 8), mat(0xb08040)); h.position.y = -.06; k.position.y = .05; k.rotation.x = Math.PI / 2; g.add(b, h, k); return g;
}
