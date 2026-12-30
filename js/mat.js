import * as T from 'three';
// Surfaces are drawn by the GPU at load into two texture arrays: colour + height, slope + roughness + occlusion
export const K = { wall: 0, floor: 1, grain: 2, wood: 3, cloth: 4, metal: 5, skin: 6, tile: 7, stucco: 8, rug: 9, hair: 10 }, N = 11;
const BAKE = `precision highp float; uniform float k, pass, px; varying vec2 v;
float h1(vec2 p){ p = fract(p * vec2(.1031, .1030) + .013); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); } vec2 h2(vec2 p){ return vec2(h1(p), h1(p + 71.7)); }
float vn(vec2 p, vec2 n){ vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6. - 15.) + 10.); vec2 a = mod(i, n), b = mod(i + 1., n); return mix(mix(h1(a), h1(vec2(b.x, a.y)), f.x), mix(h1(vec2(a.x, b.y)), h1(b), f.x), f.y); }
float fb(vec2 u, vec2 n){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * vn(u * n, n); n *= 2.; a *= .5; u += .37; } return s; }
vec3 wo(vec2 p, vec2 n){ vec2 i = floor(p), f = p - i; float a = 9., b = 9., id = 0.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(x, y), c = mod(i + g, n), o = g + h2(c) - f; float d = dot(o, o); if (d < a) { b = a; a = d; id = h1(c + 5.); } else if (d < b) b = d; } return vec3(sqrt(a), sqrt(b), id); }
float bx(vec2 p, vec2 b, float r){ p = abs(p) - b + r; return length(max(p, 0.)) + min(max(p.x, p.y), 0.) - r; }
float star(vec2 p, float r){ p = abs(p); return min(max(p.x, p.y), (p.x + p.y) * .7071) - r; }
// h metres, c colour, r roughness, a occlusion
struct S { float h; vec3 c; float r, a; };
S surf(vec2 u){
  S s = S(0., vec3(.8), .5, 1.); float g = fb(u, vec2(24.)), f = fb(u + .3, vec2(4.));
  if (k < .5) { // Ashlar: 4 m, ten courses
    vec2 p = u * vec2(5., 10.); float row = floor(p.y), c = 1.; p.x += h1(vec2(row, 3.)) * 5. + .5 * mod(row, 2.); vec2 i = vec2(mod(floor(p.x), 5.), row), q = fract(p); float w = 1.;
    if (h1(i + 9.) > .72) { float cut = .35 + .3 * h1(i + 4.); if (q.x < cut) { q.x /= cut; w = cut; } else { q.x = (q.x - cut) / (1. - cut); w = 1. - cut; i.x += .5; } }
    float id = h1(i + 1.), id2 = h1(i + 2.), wob = (fb(u, vec2(16.)) - .5) * .05 + (fb(u, vec2(60.)) - .5) * .022, d = -bx((q - .5) * vec2(.8 * w, .4), vec2(.4 * w, .2) - .0035, .012) + wob * .3;
    float e = smoothstep(0., .011, d), chip = smoothstep(.56, .74, fb(u + .11, vec2(20.))) * (1. - smoothstep(0., .06, d)); vec3 cr = wo(u * 6. + (g - .5) * .5, vec2(6.)); float crack = (1. - smoothstep(0., .02 + .02 * f, cr.y - cr.x)) * step(.8, id2);
    float tool = vn(vec2(q.x * 60. * w + q.y * 18. * (id - .5), q.y * 3.) + id * 40., vec2(999.)) * .5 + .5 * g;
    s.h = e * (.02 + .009 * id) - chip * .009 - crack * .006 + (tool * .0035 + (f - .5) * .008) * e + (1. - e) * g * .005;
    s.c = mix(vec3(.80, .74, .65), mix(vec3(.93, .86, .75), vec3(.74, .70, .66), id2), id); s.c *= .72 + .3 * tool + .22 * (f - .3); s.c *= .78 + .34 * h1(i + 6.); s.c = mix(vec3(.60, .54, .46) * (.7 + .5 * g), s.c, e); s.c *= 1. - .4 * crack - .1 * chip; s.r = .74 + .16 * g - .1 * tool; s.a = mix(.58, 1., smoothstep(-.004, .02, d)) * (1. - .5 * crack);
  } else if (k < 1.5) { // Honed slabs, 1 m, dark cabochons at the corners
    vec2 p = u * 4., i = floor(p), q = fract(p) - .5, c = abs(q) - .5; float id = h1(i + 3.), cab = -(abs(c.x) + abs(c.y)) + .13, w = (fb(u, vec2(40.)) - .5) * .008, d = min(-bx(q, vec2(.4965), .006), abs(cab) * .7) + w * .4, e = smoothstep(0., .006, d);
    vec2 t = u + .06 * vec2(fb(u + id, vec2(3.)), fb(u + .5, vec2(3.))); float a = fb(t, vec2(6.)), vein = pow(1. - abs(2. * fb(t + id * .7, vec2(5., 4.)) - .95), 14.), wear = fb(u + .2, vec2(7.)); bool dark = cab > 0.;
    s.h = e * .004 + (id - .5) * .0012 * e + (wear - .5) * .003 + (g - .5) * .0008; s.c = dark ? vec3(.20, .17, .16) + .1 * a : mix(vec3(.84, .77, .67), vec3(.72, .64, .56), id) * (.72 + .5 * a); s.c = mix(s.c, dark ? vec3(.6, .5, .36) : vec3(.55, .42, .31), vein * .45); s.c = mix(vec3(.24, .21, .18), s.c, e);
    s.r = mix(.8, .23 + .34 * smoothstep(.4, .72, wear) + .12 * (g - .5), e); s.a = mix(.5, 1., smoothstep(-.002, .012, d));
  } else if (k < 2.5) { // Carved stone, 1 m
    float pit = smoothstep(.3, .05, wo(u * 34., vec2(34.)).x) * smoothstep(.45, .65, f); s.h = (g - .5) * .004 + (f - .5) * .006 - pit * .003; s.c = vec3(.86, .82, .76) * (.66 + .42 * g + .3 * (f - .4)) * (1. - .3 * pit); s.r = .68 + .2 * g; s.a = 1. - .5 * pit;
  } else if (k < 3.5) { // Cedar planks, 1 m
    vec2 p = vec2(u.x * 5., u.y); float i = floor(p.x), id = h1(vec2(i, 2.)), q = fract(p.x), d = min(q, 1. - q) * .2, wv = vn(vec2(p.x * 3., u.y * 6. + id * 6.), vec2(15., 6.)), ring = .5 + .5 * sin((q * 9. + wv * 5. + id * 20.) * 3.), fi = vn(vec2(u.x * 260., u.y * 10.), vec2(260., 10.)) * .6 + vn(vec2(u.x * 90., u.y * 5.), vec2(90., 5.)) * .4, e = smoothstep(0., .008, d);
    s.h = e * .006 - (1. - fi) * .0016 - ring * .001; s.c = mix(vec3(.62, .44, .30), vec3(.86, .66, .47), id * .5 + .5 * ring) * (.55 + .6 * fi); s.c *= mix(.25, 1., e); s.r = .52 + .3 * (1. - fi); s.a = mix(.4, 1., e);
  } else if (k < 4.5) { // Twill, 12 cm
    vec2 p = u * 64.; float t = mod(floor(p.x) + floor(p.y), 4.), wa = sqrt(max(0., 1. - pow(2. * fract(p.x) - 1., 2.))), we = sqrt(max(0., 1. - pow(2. * fract(p.y) - 1., 2.))), up = step(2., t), y = mix(we * .8, wa, up); float sl = vn(vec2(p.x * .25, p.y * 2.), vec2(16., 128.)); s.h = y * .00042; s.c = vec3(.84 + .16 * y) * (.86 + .16 * sl + .1 * (g - .5)); s.r = .84; s.a = .72 + .28 * y;
  } else if (k < 5.5) { // Forged metal, 50 cm
    vec3 c = wo(u * 13. + (f - .5), vec2(13.)); float dent = smoothstep(0., .9, c.x), sc = pow(vn(vec2(u.x * 7. + u.y * 3., u.y * 340.), vec2(9999.)), 9.) + pow(vn(vec2(u.x * 300., u.y * 6. + u.x * 2.), vec2(9999.)), 10.), pat = smoothstep(.46, .7, f * .6 + g * .45); s.h = dent * .0011 - sc * .0002; s.c = vec3(.96 - .45 * pat * pat) * (.9 + .12 * g); s.r = .3 + .42 * pat + .2 * sc + .12 * (g - .5); s.a = 1. - .35 * pat;
  } else if (k < 6.5) { // Skin, 20 cm
    vec3 c = wo(u * 78., vec2(78.)), e = wo(u * 36. + g, vec2(36.)); float pore = smoothstep(.35, .0, c.x), line = 1. - smoothstep(0., .22, e.y - e.x); s.h = -pore * .0001 - line * .00006 + (g - .5) * .0002; s.c = mix(vec3(1., .97, .95), vec3(.94, .86, .83), f) * (.94 + .1 * g) * (1. - .12 * pore); s.r = .5 + .1 * g + .1 * line - .06 * f; s.a = 1. - .25 * pore;
  } else if (k < 7.5) { // Glazed star and cross tiles, 1 m
    vec2 p = u * 4., i = floor(p), q = fract(p) - .5; float d = star(q, .352), o = star(abs(q) - .5, .352 * .3), id = h1(i + 7.), in1 = abs(star(q, .25)) - .012, ro = length(q) - .1 - .03 * cos(atan(q.y, q.x) * 8.), gr = abs(d) - .012, e = smoothstep(0., .012, min(gr, max(o, -1.) + 1.)); bool st = d < 0.;
    s.c = st ? mix(vec3(.045, .16, .34), vec3(.03, .24, .33), id) : mix(vec3(.80, .74, .60), vec3(.66, .62, .52), id); if (st && in1 < 0.) s.c = vec3(.86, .80, .64); if (st && ro < 0.) s.c = vec3(.72, .42, .11); if (!st && abs(star(abs(q) - .5, .09)) < .014) s.c = vec3(.07, .33, .35); s.c *= .78 + .35 * f + .12 * (g - .5); s.c = mix(vec3(.4, .35, .29), s.c, e); s.h = e * .0032 + (h1(i + 3.) - .5) * .001 + (f - .5) * .004 * e; s.r = mix(.85, .17 + .14 * g, e); s.a = mix(.55, 1., e);
  } else if (k < 8.5) { // Carved stucco: interlaced stars and leaf scrolls, 1 m
    vec2 p = u * 3., q = fract(p) - .5; float d = star(q, .33), b1 = abs(d) - .036, b2 = abs(star(abs(q) - .5, .2)) - .026, b = min(b1, b2), an = atan(q.y, q.x), rr = length(q), pet = rr - .13 - .055 * cos(an * 8.), pl = abs(pet) - .014, le = sin(q.x * 26. + 3. * sin(q.y * 17.)) * sin(q.y * 26. + 3. * sin(q.x * 17.)), lf = smoothstep(.15, .5, abs(le)); float hb = 1. - smoothstep(-.004, .02, b), hp = 1. - smoothstep(-.01, .014, pl), hc = 1. - smoothstep(-.02, .03, rr - .055); float H = max(max(hb, hp * .8), max(hc, lf * .5));
    s.h = H * .016 + (g - .5) * .0024; s.c = vec3(.90, .84, .74) * (.74 + .34 * g) * mix(.62, 1., H); s.r = .72 + .14 * g; s.a = mix(.42, 1., H);
  } else if (k < 9.5) { // Knotted rug, 2 m
    vec2 kn = fract(u * 256.) - .5, t = (floor(u * 256.) + .5) / 256., q = abs(t - .5); float a = atan(q.y, q.x), r = length(q), b = max(q.x, q.y); vec3 red = vec3(.34, .028, .022), nav = vec3(.022, .035, .09), gold = vec3(.55, .34, .12), cream = vec3(.66, .57, .42), teal = vec3(.05, .17, .17), c = red; float vine = sin(q.x * 62. + 2.2 * sin(q.y * 41.)) * sin(q.y * 62. + 2.2 * sin(q.x * 41.)), leaf = sin(q.x * 125. + q.y * 40.) * sin(q.y * 125. - q.x * 40.);
    if (vine > .62) c = gold; else if (abs(vine) < .07) c = teal; else if (leaf > .86) c = cream; float m = r * (1. + .1 * abs(cos(a * 8.))), md = q.x + q.y; if (m < .235) { c = nav; if (leaf > .55) c = gold; if (abs(vine) < .1) c = cream * .8; } if (abs(m - .238) < .008) c = cream; if (m < .125) { c = red; if (abs(sin(a * 8.)) * .06 > abs(r - .085)) c = gold; } if (abs(m - .127) < .005) c = gold; if (m < .045) c = teal; if (m < .02) c = cream;
    if (md > .66 && b < .4) { c = teal; if (leaf > .4) c = gold; if (md < .672) c = cream; } if (b > .4) { float s1 = max(q.x, q.y) == q.x ? t.y : t.x, z1 = fract(s1 * 16.) - .5, w1 = (b - .45) * 16.; c = nav; if (abs(z1) + abs(w1) < .42) c = red; if (abs(z1) + abs(w1) < .22) c = gold; if (abs(abs(z1) + abs(w1) - .42) < .05) c = cream; } if (abs(b - .4) < .005 || abs(b - .492) < .004) c = cream; if (abs(b - .408) < .003) c = gold;
    s.c = c * (.75 + .5 * h1(floor(u * 256.))) * (.8 + .4 * f); s.h = (.5 - dot(kn, kn)) * .002; s.r = .93; s.a = .7 + .3 * (1. - 2. * dot(kn, kn));
  } else { // Hair, 12 cm: strands run along v
    float a = vn(vec2(u.x * 170. + 5. * fb(u, vec2(3.)), u.y * 3.), vec2(170., 3.)), b = vn(vec2(u.x * 48. + 3. * f, u.y * 2.), vec2(48., 2.)); s.h = a * .0005 + b * .0016; s.c = vec3(.72 + .3 * a) * (.8 + .3 * b); s.r = .4 + .2 * (1. - a); s.a = .5 + .5 * b * a + .2;
  }
  return s;
}
float P[11]; void main(){ P[0] = 4.; P[1] = 4.; P[2] = 1.; P[3] = 1.; P[4] = .12; P[5] = .5; P[6] = .2; P[7] = 1.; P[8] = 1.; P[9] = 3.; P[10] = .12; S s = surf(v); if (pass < .5) { gl_FragColor = vec4(sqrt(clamp(s.c, 0., 1.)), clamp(s.h / .035, 0., 1.)); return; }
  float e = 1. / px, m = P[int(k + .5)] * e; vec2 g = vec2(surf(fract(v + vec2(e, 0.))).h - surf(fract(v - vec2(e, 0.))).h, surf(fract(v + vec2(0., e))).h - surf(fract(v - vec2(0., e))).h) / (2. * m); gl_FragColor = vec4(clamp(.5 + g * .25, 0., 1.), clamp(s.r, 0., 1.), clamp(s.a, 0., 1.)); }`;
const V1 = () => new T.Vector3(1, 1, 1), none = new T.Data3DTexture(new Uint8Array(4), 1, 1, 1);
export const U = { tA: { value: null }, tN: { value: null }, pA: { value: none }, pD: { value: none }, p0: { value: V1() }, pS: { value: V1() }, pK: { value: 0 }, uT: { value: 0 }, uPx: { value: 0 } };
let env = null; export let LOW = false;
export function init(R, low) {
  LOW = low; const n = low ? 512 : 1024, sc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), m = new T.ShaderMaterial({ uniforms: { k: { value: 0 }, pass: { value: 0 }, px: { value: n } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: BAKE, depthTest: false, toneMapped: false }); sc.add(new T.Mesh(new T.PlaneGeometry(2, 2), m));
  [U.tA, U.tN].forEach((u, p) => { const t = new T.WebGLArrayRenderTarget(n, n, N, { depthBuffer: false }); Object.assign(t.texture, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, anisotropy: low ? 2 : 8 }); m.uniforms.pass.value = p; for (let i = 0; i < N; i++) { t.texture.generateMipmaps = i === N - 1; m.uniforms.k.value = i; R.setRenderTarget(t, i); R.render(sc, cam) } u.value = t.texture }); R.setRenderTarget(null); m.dispose();
  // Neutral room for reflections: torches, a cool opening above. Probes tint it to the place
  const s = new T.Scene(), put = (c, k, x, y, z, w, h, d) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: 2 })); o.position.set(x, y, z); s.add(o) }; put(0x8a7f74, .32, 0, 0, 0, 12, 7, 12); put(0x4a3f36, .3, 0, -3.3, 0, 12, .1, 12); for (const [x, z] of [[-5.6, -2], [5.6, 2.5], [2, -5.6], [-2.5, 5.6]]) { put(0xffc890, 14, x, 1.2, z, .5, .9, .5); put(0xffc890, 1.1, x, 1, z, 1.2, 3, 1.2) } put(0xc8d8ff, 1.6, 1, 3.3, 0, 3, .1, 3); const g = new T.PMREMGenerator(R); env = g.fromScene(s, .03).texture; g.dispose(); for (const u of made) u.envMap = env;
}
const made = [];
const VP = `varying vec3 vR, vRn, vWp, vWn;
#ifdef VK
attribute vec4 kd; varying vec4 vK;
#endif
#ifdef REST
attribute vec3 rest;
#endif
`, FP = `varying vec3 vR, vRn, vWp, vWn; precision highp sampler2DArray; precision highp sampler3D; uniform sampler2DArray tA, tN; uniform sampler3D pA, pD; uniform vec3 p0, pS; uniform float pK, uT, uPx; uniform vec4 uKd; uniform vec4 uRim;
#ifdef VK
varying vec4 vK;
#endif
vec4 sK; vec4 sA, sM; vec3 sG; float sD = 0.;
void lay(vec2 u, vec2 dx, vec2 dy, float k, float w, vec3 a, vec3 b, float amp){ vec4 m = textureGrad(tN, vec3(u, k), dx, dy); sM += w * m; sG += w * amp * 4. * ((m.x - .5) * a + (m.y - .5) * b); sA += w * textureGrad(tA, vec3(u, k), dx, dy); }
#ifdef POM
vec2 pom(vec2 u, vec2 dx, vec2 dy, vec3 e, vec3 a, vec3 b, vec3 n){ vec3 d = vec3(dot(e, a), dot(e, b), abs(dot(e, n))); float f = smoothstep(9., 5., length(vViewPosition)); if (f <= 0.) return u; vec2 st = d.xy / max(d.z, .32) * .028 * .25 * f / 9.; float z = 1., h = textureGrad(tA, vec3(u, 0.), dx, dy).a, pz = 1., ph = h; for (int i = 0; i < 9; i++) { if (z <= h) break; pz = z; ph = h; z -= 1. / 9.; u -= st; h = textureGrad(tA, vec3(u, 0.), dx, dy).a; } float t = clamp((h - z) / max(.001, (pz - ph) + (h - z)), 0., 1.); return u + st * t; }
#endif
void surf(){
  vec3 n = normalize(vRn), w = pow(abs(n), vec3(6.)); w /= w.x + w.y + w.z; float k = floor(sK.x + .5); float s = (k < 1.5 ? .25 : k < 3.5 ? 1. : k < 4.5 ? 8.333 : k < 5.5 ? 2. : k < 6.5 ? 5. : k < 8.5 ? 1. : k < 9.5 ? .3333 : 8.333) * sK.w; vec3 q = vR * s, X = dFdx(q), Y = dFdy(q); sA = sM = vec4(0.); sG = vec3(0.); const vec3 x = vec3(1., 0., 0.), y = vec3(0., 1., 0.), z = vec3(0., 0., 1.); vec3 e = cameraPosition - vWp;
  bool st = k < 2.5 || k == 8.;
#ifdef POM
  if (k == 0.) { vec3 E = normalize(e); if (w.x > .9) q.zy = pom(q.zy, X.zy, Y.zy, E, z, y, x); else if (w.z > .9) q.xy = pom(q.xy, X.xy, Y.xy, E, x, y, z); }
#endif
  if (w.x > .02) lay(q.zy, X.zy, Y.zy, k, w.x, z, y, 1.); if (w.y > .02) lay(q.xz, X.xz, Y.xz, k, w.y, x, z, 1.); if (w.z > .02) lay(q.xy, X.xy, Y.xy, k, w.z, x, y, 1.);
  sA.rgb *= sA.rgb;
  if (st) { // Fine grain close up, broad stains far off
    vec4 a = sA, m = sM; vec3 r = vR * 2.7, RX = dFdx(r), RY = dFdy(r), l = vR * .11, LX = dFdx(l), LY = dFdy(l); sA = sM = vec4(0.); float am = k == 1. ? .12 : .4; if (w.x > .5) lay(r.zy, RX.zy, RY.zy, 2., 1., z, y, am); else if (w.y > .5) lay(r.xz, RX.xz, RY.xz, 2., 1., x, z, am); else lay(r.xy, RX.xy, RY.xy, 2., 1., x, y, am); float d = sA.g * sA.g; sA = vec4(0.); vec4 mm = sM; vec3 g = sG; if (w.x > .5) lay(l.zy, LX.zy, LY.zy, 2., 1., z, y, 0.); else if (w.y > .5) lay(l.xz, LX.xz, LY.xz, 2., 1., x, z, 0.); else lay(l.xy, LX.xy, LY.xy, 2., 1., x, y, 0.); float b = sA.g * sA.g; sA = a; sA.rgb *= (.55 + .72 * d) * (.62 + .66 * b); sM = m; sM.b *= .9 + .5 * (b - .5); sG = g; }
}
vec3 bump(vec3 n, float f){ if (uPx > .5) return n; float fd = smoothstep(.03, .006, max(length(dFdx(vR)), length(dFdy(vR)))); if (sK.x > 9.5) fd *= .35; if (fd <= 0.) return n; sG *= fd; vec3 a = dFdx(vViewPosition), b = dFdy(vViewPosition), R1 = cross(b, n), R2 = cross(n, a); float d = dot(a, R1); vec2 h = vec2(dot(sG, dFdx(vR)), dot(sG, dFdy(vR))); return normalize(abs(d) * n + sign(d) * (h.x * R1 + h.y * R2)); }
vec3 probe(vec3 n){ vec3 u = (vWp + vWn * .55 - p0) / pS; vec3 c = texture(pA, u).rgb, d = texture(pD, u).rgb * 2. - 1.; return c * max(.12, .62 + .8 * dot(n, d)); }
`;
// Pixel look: flat inks, hard light steps, one texel = 1/16 m of the world. Far off every pattern melts into its average, so nothing crawls
const PX = `
float ph(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
vec3 ink(vec3 a, vec3 b, float k){ return mix(a, b, clamp(k, 0., 1.)); }
vec3 pixel(vec3 b, vec3 n, vec3 em){
  float k = floor(sK.x + .5), dist = length(cameraPosition - vWp); vec3 g = normalize(vWn), a = abs(g); vec2 u = a.x > .7 ? vWp.zy : a.y > .7 ? vWp.xz : vWp.xy; bool world = k < 2.5 || k == 7.;
  float w = max(length(dFdx(u)), length(dFdy(u))) * 16., far = smoothstep(.6, 1.6, w); vec2 t = floor(u * 16.) , q = mix((t + .5) / 16., u, far); float aa = max(w / 16., .0005);
  if (k == 0. && a.y < .7) { // Dressed blocks, 2 m by 1 m
    vec2 p = q * vec2(.5, 1.); float row = floor(p.y); p.x += .5 * mod(row, 2.); vec2 id = vec2(floor(p.x), row), c = abs(fract(p) - .5) * vec2(2., 1.); float d = length(max(c - vec2(.82, .32), 0.)) - .115, h = ph(id + 3.1), e = smoothstep(-aa * .5, aa * .5 + .001, d);
    vec3 s = b * (h > .84 ? vec3(.58, .68, .78) : vec3(1.)); if (far < 1.) { float sp = ph(t + 7.) ; vec2 cr = (fract(p) - .5) * vec2(2., 1.); s *= 1. - (1. - far) * (.2 * step(.972, sp) + .28 * step(.7, ph(floor(t / 2.) + id)) * step(.62, ph(id + 9.)) * step(1.12, cr.x + cr.y * 1.4) - .12 * step(-.05, d) * step(0., cr.y)); } b = ink(s, vec3(.0035, .010, .027), e * mix(1., .75, far));
  } else if (k == 1.) { // Flags: a seam per tile
    vec2 c = abs(fract(q * .5 + .5) - .5) * 2.; float d = min(c.x, abs(q.y - 4.) + .02); b *= 1. - .55 * (1. - smoothstep(.035, .035 + aa, d)); if (far < 1.) b *= 1. - (1. - far) * .22 * step(.965, ph(t + 2.));
  } else if (k == 2. && a.y < .99 && far < 1.) b *= 1. - (1. - far) * .16 * step(.965, ph(t + 11.));
  else if (k == 7.) { vec2 c = abs(fract(q * 4.) - .5); float d = abs(c.x + c.y - .36), z = step(d, .13); b = ink(b, vec3(.35, .8, .66), z * (1. - far) + far * .4); }
  vec3 L; if (world) L = a.x > .7 || g.y > .7 ? vec3(1.) : a.y > .7 ? vec3(.13, .19, .29) : a.z > .7 ? vec3(.27, .37, .5) : vec3(.7, .74, .8);
  else { float d = dot(n, normalize(vec3(cameraPosition.x - vWp.x, 2.2, cameraPosition.z - vWp.z) / vec3(max(1., dist), 2.2, max(1., dist)))); L = vec3(d > .6 ? 1. : d > .15 ? .82 : .5); }
  // Torchlight falls off in steps, broken up by texels
  vec3 E = texture(pA, (vWp + g * .4 - p0) / pS).rgb; float l = clamp(sqrt(max(E.r, 0.)) * 1.15, 0., 1.), j = mix(ph(t * 1.7 + 5.) - .5, 0., max(far, world ? 0. : 1.)); l = mix(floor(l * 5. + .5 + j * .3) / 5., l, far * .5); vec3 c = b * L * mix(vec3(.38, .43, .55), vec3(1.12, 1.06, .98), l) + em * .6;
  return c * (1. - smoothstep(13., 34., dist));
}`;
// k surface, r roughness (.5 = as drawn), m metal, s texture scale, e emissive strength, rim [r, g, b, k]
export function mat(color, o = {}) {
  const { k = K.grain, r = .5, m = 0, s = 1, e = 0, rim, vk, pom, rest: rs, ...rest } = o, u = { uKd: { value: new T.Vector4(k, r, m, s) }, uRim: { value: new T.Vector4(...(rim || [0, 0, 0, 0])) } };
  const M = new T.MeshStandardMaterial({ color, metalness: m, roughness: r, envMap: env, envMapIntensity: 1, vertexColors: !!vk, ...rest, ...(e ? { emissive: color, emissiveIntensity: e } : {}) }); M.kd = u.uKd.value; made.push(M); M.addEventListener('dispose', () => { const i = made.indexOf(M); i < 0 || made.splice(i, 1) });
  M.defines = { STANDARD: '', ...(vk ? { VK: '' } : {}), ...(pom && !LOW ? { POM: '' } : {}), ...(rim ? { RIM: '' } : {}), ...(rs ? { REST: '' } : {}) };
  M.onBeforeCompile = S => {
    Object.assign(S.uniforms, U, u); const f = (k, v) => S.fragmentShader = S.fragmentShader.replace(`#include <${k}>`, v);
    S.vertexShader = S.vertexShader.replace('#include <common>', '#include <common>\n' + VP).replace('#include <fog_vertex>', `#include <fog_vertex>
    vR = position; vRn = normal;
    #ifdef REST
      vR = rest; vRn = vec3(0., 0., 1.);
    #endif
    vec4 wq = vec4(transformed, 1.); vec3 wn = objectNormal;
    #ifdef USE_INSTANCING
      wq = instanceMatrix * wq; wn = mat3(instanceMatrix) * wn; vR += instanceMatrix[3].xyz * .37;
    #endif
    vWp = (modelMatrix * wq).xyz; vWn = normalize(mat3(modelMatrix) * wn);
    #ifdef VK
      vK = kd;
    #endif`);
    f('normal_pars_fragment', '#include <normal_pars_fragment>\n' + FP + PX);
    f('map_fragment', `
    #ifdef VK
      sK = vK;
    #else
      sK = uKd;
    #endif
    if (uPx < .5) { surf(); diffuseColor.rgb *= sA.rgb; } else { sA = vec4(1.); sM = vec4(.5, .5, 1., 1.); sG = vec3(0.); }`);
    f('color_fragment', '#include <color_fragment>\n vec3 pB = diffuseColor.rgb;');
    f('roughnessmap_fragment', 'float roughnessFactor = clamp(sK.y * 2. * sM.b, .045, 1.);'); f('metalnessmap_fragment', 'float metalnessFactor = sK.z;');
    f('normal_fragment_maps', 'normal = bump(normal, faceDirection); vec3 wN = inverseTransformDirection(normal, viewMatrix);');
    f('lights_physical_pars_fragment', `#include <lights_physical_pars_fragment>
    void RE_X(const in IncidentLight L, const in vec3 P, const in vec3 N, const in vec3 V, const in vec3 C, const in PhysicalMaterial M, inout ReflectedLight R){ RE_Direct_Physical(L, P, N, V, C, M, R); float d = dot(N, L.direction);
      if (sK.x > 5.5 && sK.x < 6.5) R.directDiffuse += L.color * M.diffuseColor * RECIPROCAL_PI * (max(vec3(0.), (d + vec3(.42, .16, .09)) / vec3(1.42, 1.16, 1.09)) - max(0., d)) * vec3(1., .55, .45);
      else if (sK.x > 3.5 && sK.x < 4.5 || sK.x > 8.5 && sK.x < 9.5) { float v = 1. - max(0., dot(N, V)); R.directDiffuse += L.color * M.diffuseColor * RECIPROCAL_PI * (max(0., (d + .25) / 1.25) - max(0., d) + max(0., d) * v * v * v * .35); } }
    #undef RE_Direct
    #define RE_Direct RE_X`);
    f('lights_fragment_maps', `#include <lights_fragment_maps>
    { vec3 E = probe(wN) * pK; irradiance += E; iblIrradiance *= 0.; radiance *= mix(vec3(.35), E * .75, step(.001, pK)); }`);
    f('aomap_fragment', `{ float ao = sM.a; reflectedLight.indirectDiffuse *= ao; reflectedLight.directDiffuse *= mix(1., ao, .45); reflectedLight.indirectSpecular *= ao * ao; reflectedLight.directSpecular *= ao; if (sK.x > 9.5) { reflectedLight.directSpecular = min(reflectedLight.directSpecular * .5, diffuseColor.rgb * 1.5); reflectedLight.indirectSpecular *= .35; } }
    #ifdef RIM
      totalEmissiveRadiance += uRim.rgb * uRim.w * pow(1. - max(0., dot(normal, normalize(vViewPosition))), 2.5);
    #endif`);
    // Alpha carries how mirror-like a floor is, for screen reflections
    f('fog_fragment', `if (uPx > .5) gl_FragColor.rgb = pixel(pB, wN, totalEmissiveRadiance); else {
    #include <fog_fragment>
    }
    #ifdef OPAQUE
      gl_FragColor.a = sK.x > .5 && sK.x < 1.5 && vWn.y > .9 ? 1. - .9 * pow(1. - roughnessFactor, 1.5) * smoothstep(.62, .3, roughnessFactor) : 1.;
    #endif`);
  };
  M.customProgramCacheKey = () => 'x'; return M;
}
const col = new T.Color(), nm = new T.Matrix3(), p = new T.Vector3();
// Gathers parts into one geometry per map block, so a level is a handful of draws
export class Kit {
  constructor(size = 12) { this.b = new Map(); this.size = size }
  bin(x, z) { const k = this.size ? Math.floor(x / this.size) + ',' + Math.floor(z / this.size) : 0; let b = this.b.get(k); if (!b) this.b.set(k, b = { p: [], n: [], c: [], k: [], i: [] }); return b }
  // shade(x, y, z, normal) => light scale
  add(g, m, color, kind, r = .5, metal = 0, s = 1, shade) { const P = g.attributes.position, Q = g.attributes.normal, e = m.elements, b = this.bin(e[12], e[14]), o = b.p.length / 3; col.set(color); nm.getNormalMatrix(m); for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(m); b.p.push(p.x, p.y, p.z); const X = p.x, Y = p.y, Z = p.z; p.fromBufferAttribute(Q, i).applyMatrix3(nm).normalize(); b.n.push(p.x, p.y, p.z); const q = shade ? shade(X, Y, Z, p) : 1; b.c.push(col.r * q, col.g * q, col.b * q); b.k.push(kind, r, metal, s) } if (g.index) for (const i of g.index.array) b.i.push(o + i); else for (let i = 0; i < P.count; i++) b.i.push(o + i) }
  quad(a, b, c, d, n, color, kind, r, l, s = 1, metal = 0) { const B = this.bin((a[0] + c[0]) / 2, (a[2] + c[2]) / 2), o = B.p.length / 3; col.set(color);[a, b, c, d].forEach((q, i) => { B.p.push(...q); B.n.push(...n); B.c.push(col.r * l[i], col.g * l[i], col.b * l[i]); B.k.push(kind, r, metal, s) }); B.i.push(o, o + 1, o + 2, o, o + 2, o + 3) }
  build(M, into) { const out = []; for (const b of this.b.values()) { const g = new T.BufferGeometry(); for (const [n, a, s] of [['position', b.p, 3], ['normal', b.n, 3], ['color', b.c, 3], ['kd', b.k, 4]]) g.setAttribute(n, new T.Float32BufferAttribute(a, s)); g.setIndex(b.i); const o = new T.Mesh(g, M); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; into?.add(o); out.push(o) } return out }
}
// Box with chamfered edges
export function bev(w, h, d, r = .02) {
  r = Math.min(r, w / 3, h / 3, d / 3); const e = [w / 2, h / 2, d / 2], p = [], n = [], face = (q, N) => { const [a, b, c] = q, x = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), z = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (x * N[0] + y * N[1] + z * N[2] < 0) q.reverse(); for (const i of q.length > 3 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) { p.push(...q[i]); n.push(...N) } }, S = Math.SQRT1_2, C = Math.sqrt(1 / 3);
  for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, k = (i + 2) % 3; for (const s of [1, -1]) { face([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const v = []; v[i] = s * e[i]; v[j] = a * (e[j] - r); v[k] = b * (e[k] - r); return v }), [0, 1, 2].map(q => q === i ? s : 0));
    for (const t of [1, -1]) face([[0, -1], [0, 1], [1, 1], [1, -1]].map(([a, b]) => { const v = []; v[i] = s * (e[i] - (a ? r : 0)); v[j] = t * (e[j] - (a ? 0 : r)); v[k] = b * (e[k] - r); return v }), [0, 1, 2].map(q => q === i ? s * S : q === j ? t * S : 0)) } }
  for (const a of [1, -1]) for (const b of [1, -1]) for (const c of [1, -1]) face([[a * e[0], b * (e[1] - r), c * (e[2] - r)], [a * (e[0] - r), b * e[1], c * (e[2] - r)], [a * (e[0] - r), b * (e[1] - r), c * e[2]]], [a * C, b * C, c * C]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return g;
}
export const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o };
export const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.4)'); r.addColorStop(.65, 'rgba(255,255,255,.08)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c) })();
// Fire: one shader, upright billboards, each seeded by its place
export const fire = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: U.uT, k: { value: 1 }, px: U.uPx }, vertexShader: `varying vec2 v; varying float s; void main(){ v = uv; vec4 c = modelMatrix * vec4(0., 0., 0., 1.); s = fract(sin(dot(c.xz, vec2(12.9, 78.2))) * 437.5) * 50.; vec2 z = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); vec3 r = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0]) + 1e-5); vec3 e = normalize(cameraPosition - c.xyz); gl_Position = projectionMatrix * viewMatrix * vec4(c.xyz + r * position.x * z.x + vec3(0., position.y * z.y, 0.) + e * .06, 1.); }`,
  fragmentShader: `varying vec2 v; varying float s; uniform float t, k, px; float h(vec2 p){ p = fract(p * vec2(.1031, .103)); p += dot(p, p.yx + 33.3); return fract((p.x + p.y) * p.x); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
  void main(){ if (px > .5) { vec2 g = (floor(v * vec2(9., 15.)) + .5) / vec2(9., 15.); float T = floor(t * 10.) / 10. * 2.2 + s, a = n(vec2(g.x * 3. + s, g.y * 3.4 - T * 2.)), x = abs(g.x * 2. - 1. + (n(vec2(g.y * 2. - T, s)) - .5) * .7 * g.y), f = .95 * sqrt(g.y + .04) * (1.12 - g.y) * 1.5 * (.55 + .8 * a) - x; if (f < 0.) discard; gl_FragColor = vec4(g.y < .3 && f > .12 ? vec3(1., .85, .12) : f > .42 - g.y * .2 ? vec3(1., .42, .02) : vec3(.95, .2, .005), 1.); return; }
    float T = t * 1.6 + s; vec2 p = vec2(v.x * 2. - 1., v.y); float sw = (n(vec2(p.y * 1.7 - T * 1.1, s)) - .5) * .55 * p.y; p.x += sw; float a = n(vec2(p.x * 2.6 + s, p.y * 2.6 - T * 2.3)) * .62 + n(vec2(p.x * 6., p.y * 5. - T * 3.6)) * .38; float w = .95 * sqrt(max(0., p.y + .05)) * (1.05 - p.y) * 1.5; float d = 1. - abs(p.x) / max(w, .001); float f = clamp(d * 1.25 + (a - .55) * (1. + p.y * 1.9) - p.y * .62 + .2, 0., 1.) * smoothstep(0., .06, v.y) * smoothstep(1., .82, v.y); f *= f; vec3 c = mix(vec3(1., .1, .01), vec3(1., .42, .07), smoothstep(.02, .4, f)); c = mix(c, vec3(1., .78, .38), smoothstep(.35, .95, f)); float b = smoothstep(.22, .0, p.y) * smoothstep(.5, .0, abs(p.x)); gl_FragColor = vec4((c * (f * 2.8 + f * f * 4.) + vec3(.05, .13, .5) * b * f * 1.5) * k, f); }` });
const fp = new T.PlaneGeometry(1, 1).translate(0, .5, 0); export const flame = (w = .36, h = .62) => { const o = new T.Mesh(fp, fire); o.scale.set(w, h, 1); return o };
