// J3 100 ml bottles: square "marasca" glass, round neck, black shrink capsule, flat labels front and back.
// Real sizes (measured on J3's photos against the 30 x 85 mm label): 38 x 38 x 151 mm. Same scale as the 0,7 L bottle in hero.js
// (its 60 mm label is 2.8 units wide): 1 unit = 21.4 mm.
// The glass + drink are one mesh: every pixel is traced through the real rounded-square body (refraction, total reflection at the
// corners, drink depth, the back of the paper labels), so clear glass stays clear and colour gets deeper with real depth.
import { THREE } from './kit.js';
const mm = 1 / 21.4;
export const SMALL_SIZE = { w: 38 * mm, d: 38 * mm, h: 151 * mm };   // 1.78 x 1.78 x 7.06 units (labels add 0.02 to d)

// ---- shape, shared by the mesh (JS) and the ray tracer (GLSL)
const W0 = 19 * mm, R0 = 5 * mm, RN = 11.2 * mm, Y0 = 90 * mm, Y1 = 105 * mm, TOP = 116 * mm, BEV = 2.2 * mm;
const LAB = { hw: 15 * mm, y0: 4 * mm, y1: 89 * mm, r: 1.4 * mm };
const clamp01 = x => Math.min(1, Math.max(0, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const section = y => { // half width and corner radius at a height
  const s = smooth((y - Y0) / (Y1 - Y0)), b = clamp01(1 - y / BEV), cut = BEV * (1 - Math.sqrt(1 - b * b));
  return [W0 + (RN - W0) * s - cut, R0 + (RN - R0) * s - cut * 0.4];
};
const f3 = v => v.toFixed(5);

const DRINK = {
  // body: what is left of white light after one bottle width (linear); back: how strongly the studio lights it from behind;
  // milk: light scattered by the drink itself; fill: liquid level in mm
  ruby:       { body: [0.55, 0.022, 0.105], back: 0.7, milk: [0.10, 0.004, 0.022], fill: 103.5 },
  azure:      { body: [0.075, 0.022, 0.330], back: 0.80, milk: [0.016, 0.006, 0.070], fill: 103.5 },
  amber:      { body: [0.92, 0.53, 0.006], back: 0.95, milk: [0.16, 0.085, 0.001], fill: 114 },
  orange:     { body: [0.90, 0.22, 0.004], back: 0.9, milk: [0.17, 0.05, 0.001], fill: 110 },
  viljamovka: { body: [0.97, 0.98, 0.965], back: 0.10, milk: [0, 0, 0], fill: 104 },
  medeni:     { body: [0.62, 0.33, 0.055], back: 0.75, milk: [0.012, 0.006, 0.001], fill: 104, pear: true },
  pelinkovec: { body: [0.100, 0.0045, 0.0006], back: 0.6, milk: [0.004, 0.0007, 0.0003], fill: 114 },
};

const GLSL = `
varying vec3 vP; varying vec3 vN; varying vec3 vC;
uniform vec3 uSig; uniform vec3 uMilk; uniform float uBack; uniform float uFill;
#ifndef USE_TRANSMISSION
uniform mat4 modelMatrix;
#endif
float jSm(float x){ x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
vec3 jSec(float y){ float t = clamp((y - ${f3(Y0)}) / ${f3(Y1 - Y0)}, 0.0, 1.0), s = jSm(t);   // half width, corner radius, slope factor
  return vec3(mix(${f3(W0)}, ${f3(RN)}, s), mix(${f3(R0)}, ${f3(RN)}, s), 1.0 - 0.95 * t * (1.0 - t)); }
float jSq(vec2 p, float w, float r){ vec2 q = abs(p) - w + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float jOut(vec3 p){ vec3 s = jSec(p.y); float a = jSq(p.xz, s.x, s.y) * s.z + ${f3(BEV)}, b = ${f3(BEV)} - p.y;                  // rounded foot
  return max(length(max(vec2(a, b), 0.0)) + min(max(a, b), 0.0) - ${f3(BEV)}, p.y - ${f3(TOP)}); }
float jIn(vec3 p){ vec3 s = jSec(p.y); float w = ${f3(1.7 * mm)};       // the drink: inside the wall, above the thick base
  float fl = ${f3(5.6 * mm)} - 0.10 * dot(p.xz, p.xz);                                       // slightly domed base
  return max(max(jSq(p.xz, s.x - w, s.y - w * 0.4), fl - p.y), p.y - uFill); }
vec3 jNor(vec3 p){ vec2 e = vec2(0.004, -0.004);
  return normalize(e.xyy * jOut(p + e.xyy) + e.yyx * jOut(p + e.yyx) + e.yxy * jOut(p + e.yxy) + e.xxx * jOut(p + e.xxx)); }
#ifdef PEAR
mat2 jRot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
// one dried slice in the xz plane: x = distance (thin, wavy, irregular outline), y = distance to its own rim
vec2 jSlice(vec3 p, vec2 size, float k){
  p.y += 0.16 * p.x * p.x - 0.12 * p.z * p.z + 0.022 * sin(p.x * 8.0 + k) + 0.018 * sin(p.z * 10.0 + k * 1.7);
  vec2 q = p.xz / size; float a = atan(q.y, q.x);
  float o = (length(q) - 1.0 - 0.10 * sin(a * 2.0 + k) - 0.075 * sin(a * 3.0 + k * 2.3) - 0.035 * sin(a * 7.0 + k * 3.1)) * min(size.x, size.y);
  vec2 w = vec2(o, abs(p.y) - 0.020); return vec2((min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.012) * 0.62, -o); }
vec2 jMin(vec2 a, vec2 b){ return a.x < b.x ? a : b; }
vec2 jPears(vec3 p){                                                // two lie on the base, two lean on the glass
  float in0 = jIn(p) + 0.02;
  if (p.y > 1.75) return vec2(max(p.y - 1.7, in0), 1.0);
  vec3 a = p - vec3(0.10, 0.37, 0.12); a.xz = jRot(0.5) * a.xz; a.xy = jRot(0.10) * a.xy;
  vec3 b = p - vec3(-0.16, 0.50, -0.12); b.xz = jRot(-0.7) * b.xz; b.zy = jRot(0.24) * b.zy;
  vec3 c = p - vec3(0.36, 0.92, -0.16); c.xz = jRot(0.35) * c.xz; c.xy = jRot(1.18) * c.xy;
  vec3 d = p - vec3(-0.42, 0.80, 0.18); d.xz = jRot(-0.3) * d.xz; d.xy = jRot(-1.02) * d.xy;
  vec2 r = jMin(jMin(jSlice(a, vec2(0.66, 0.46), 0.4), jSlice(b, vec2(0.60, 0.42), 2.6)), jMin(jSlice(c, vec2(0.62, 0.40), 4.1), jSlice(d, vec2(0.48, 0.36), 5.7)));
  return vec2(max(r.x, in0), r.y); }
float jPear(vec3 p){ return jPears(p).x; }
#endif
#ifdef USE_TRANSMISSION
#define AMBIENT (9.0 * pow(textureLod(transmissionSamplerMap, vec2(0.5, 0.35), 7.0).rgb, vec3(2.0)))   // how bright the room behind is
#else
#define AMBIENT vec3(0.0)
#endif
vec3 jEnv(vec3 d, float rough){
#ifdef ENVMAP_TYPE_CUBE_UV
  return textureCubeUV(envMap, envMapRotation * d, rough).rgb * envMapIntensity;
#else
  return vec3(0.05);
#endif
}
// what the ray meets after leaving the glass
vec3 jBehind(vec3 p, vec3 d, vec3 rd, float soft, out float lamp){
  lamp = 0.0;
  vec3 wd = normalize(mat3(modelMatrix) * d), wr = normalize(mat3(modelMatrix) * rd);
  float far = d.y < -0.02 ? min(7.0, max(p.y, 0.0) / -d.y) : 7.0;
  float glow = pow(clamp(dot(wd, wr), 0.0, 1.0), 2.5);
#ifdef USE_TRANSMISSION
  vec4 q = projectionMatrix * viewMatrix * modelMatrix * vec4(p + d * far, 1.0);
  vec2 uv = clamp(q.xy / max(q.w, 0.01) * 0.5 + 0.5, 0.002, 0.998);
  vec3 bg = textureLod(transmissionSamplerMap, uv, 1.0 + 1.5 * soft).rgb;
#else
  vec3 bg = jEnv(wd, 0.6) * 0.5;
#endif
  bg = mix(jEnv(wd, 0.16 + 0.16 * soft) * 0.8, bg, smoothstep(-0.1, 0.45, dot(wd, wr)));
  if (p.y < 0.03) bg *= 0.55;                                        // through the foot: the table it stands on
  lamp = uBack * glow * (0.62 + 0.38 * jSm(p.y / 4.6)) * (1.0 - clamp(dot(bg, vec3(0.33)), 0.0, 1.0)); return bg;
}
vec4 jTrace(vec3 p, vec3 rd, vec3 n){
  float hollow = smoothstep(uFill, uFill + 0.02, p.y), ior = mix(1.42, 1.07, hollow), len = 0.0, solid = 1.0;
  vec3 d = refract(rd, n, 1.0 / ior), L = vec3(0.0); p -= n * 0.006;
  float seen = 0.0, lamp = 0.0;
  for (int b = 0; b < 4; b++) {
    float hit = 0.0;
    for (int i = 0; i < STEPS; i++) {
      float s = -jOut(p);
      if (s < 0.0035) break;
#ifdef PEAR
      float pr = jPear(p); if (pr < 0.007 || (i == STEPS - 1 && pr < 0.05)) { hit = 1.0; break; } s = min(s, pr);
#endif
      s += 0.002;
      len += s * clamp(0.5 - jIn(p + d * s * 0.5) / s, 0.0, 1.0); p += d * s;
    }
#ifdef PEAR
    if (hit > 0.5) { vec2 e = vec2(0.01, 0.0);
      vec3 m = normalize(vec3(jPear(p + e.xyy), jPear(p + e.yxy), jPear(p + e.yyx)) - jPear(p));
      float rim = smoothstep(0.0, 0.17, jPears(p).y), thin = 0.55 + 0.45 * abs(m.y);
      float li = 0.45 + 0.55 * max(dot(m, normalize(vec3(-0.5, 0.7, 0.6))), 0.0), gr = 0.86 + 0.14 * sin(p.x * 19.0 + 3.0 * sin(p.z * 9.0)) * sin(p.y * 13.0 + p.z * 11.0);
      L = mix(vec3(0.13, 0.034, 0.010), vec3(0.40, 0.165, 0.045), rim) * li * gr + vec3(0.17, 0.060, 0.010) * rim * thin * (1.0 + AMBIENT * 0.12);   // dark rim, light glowing through the flesh
      seen = 1.0; break; }
#endif
    if (p.y > ${f3(110.5 * mm)}) { L = vec3(0.006); seen = 1.0; break; }                     // up into the black capsule
    if (abs(p.z) > ${f3(W0 - 0.012)} && abs(p.x) < ${f3(LAB.hw)} && p.y > ${f3(LAB.y0)} && p.y < ${f3(LAB.y1)}) { // bare back of a paper label
      vec2 u = vec2(p.x / ${f3(LAB.hw)}, (p.y - ${f3(LAB.y0)}) / ${f3(LAB.y1 - LAB.y0)});
      L = vec3(PAPER) * (0.30 + 0.45 * u.x * u.x + 0.55 * u.y * u.y) * (0.5 + 0.9 * jEnv(normalize(mat3(modelMatrix) * vec3(0.0, 0.25, -sign(p.z))), 0.8) + AMBIENT); seen = 1.0; break; }
    vec3 m = jNor(p), o = refract(d, -m, ior);
    if (dot(o, o) > 0.01) { L = jBehind(p, o, rd, float(b), lamp); float f = pow(1.0 - clamp(dot(o, m), 0.0, 1.0), 5.0); L = mix(L, jEnv(normalize(mat3(modelMatrix) * reflect(d, -m)), 0.2 + 0.15 * float(b)), f * 0.8); solid = 0.6 * f + 0.4 * (1.0 - smoothstep(0.75, 0.99, dot(o, rd))); seen = 1.0; break; }
    d = reflect(d, -m); p -= m * 0.012;
  }
  if (seen < 0.5) L = max(jEnv(normalize(mat3(modelMatrix) * d), 0.55) * 0.8, AMBIENT * 0.026);
  vec3 T = exp(-uSig * len);
  float line = exp(-abs(vP.y - uFill) / 0.014) * (1.0 - hollow * 0.5);                  // meniscus
  L = (L + lamp * (1.0 - exp(-len * 3.0))) * T * (1.0 - 0.35 * line) + uMilk * (1.0 - exp(-len * 1.6));
  return vec4(L, clamp(solid + 0.12 + line * 0.3, 0.0, 1.0));
}
`;

function bodyGeometry() {
  const ys = [0, 0.012, 0.03, 0.055, 0.08, BEV];
  for (let i = 1; i <= 6; i++) ys.push(BEV + (Y0 - BEV) * i / 6);
  for (let i = 1; i <= 26; i++) ys.push(Y0 + (Y1 - Y0) * i / 26);
  ys.push((Y1 + TOP) / 2, TOP);
  const ARC = 12, FACE = 6, pos = [], nor = [], idx = [], ring = 4 * (ARC + FACE);
  const sq = (x, z, y) => { const [w, r] = section(Math.max(y, 0)), a = Math.abs(x) - w + r, b = Math.abs(z) - w + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; };
  const n = new THREE.Vector3(), e = 0.002;
  for (const y of ys) {
    const [w, r] = section(y), c = w - r;
    for (let q = 0; q < 4; q++) {
      const put = (x, z) => { // quarter turn of the +x/+z corner and the +z face before it
        const s = [[x, z], [z, -x], [-x, -z], [-z, x]][q]; pos.push(s[0], y, s[1]);
        n.set(sq(s[0] + e, s[1], y) - sq(s[0] - e, s[1], y), Math.max(-0.6 * 2 * e, sq(s[0], s[1], y + e) - sq(s[0], s[1], y - e)), sq(s[0], s[1] + e, y) - sq(s[0], s[1] - e, y));
        n.normalize(); if (y < BEV) n.y = Math.min(n.y, -(1 - y / BEV) * 1.2);
        // pressed glass is never dead flat: faces are a touch convex, so reflections run instead of filling a whole face
        if (y < Y1) { n.x += 0.025 * s[0] / W0 * (1 - Math.abs(n.x)); n.z += 0.025 * s[1] / W0 * (1 - Math.abs(n.z)); }
        n.normalize(); nor.push(n.x, n.y, n.z);
      };
      for (let i = 0; i < FACE; i++) put(-c + 2 * c * i / FACE, w);
      for (let i = 0; i < ARC; i++) { const a = Math.PI / 2 * i / ARC; put(c + r * Math.sin(a), c + r * Math.cos(a)); }
    }
  }
  for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < ring; i++) { const a = j * ring + i, b = j * ring + (i + 1) % ring; idx.push(a, b, a + ring, b, b + ring, a + ring); }
  const mid = pos.length / 3; pos.push(0, 0.02, 0); nor.push(0, -1, 0);
  for (let i = 0; i < ring; i++) idx.push(mid, (i + 1) % ring, i);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}

function capGeometry() { // black film shrunk over neck and screw cap: loose foot, ring bulge, waist, head, raised disc on top
  const outer = [[11.2, 109.9], [11.75, 109.8], [11.85, 110.6], [11.7, 114], [11.4, 120], [11.1, 126], [10.95, 130], [11.1, 132], [11.9, 134], [12.9, 136.2], [13.35, 138.4], [13.3, 140.4],
    [12.95, 142.2], [12.85, 143.6], [12.95, 145], [13.15, 146.4], [13.1, 148], [12.6, 149.3], [11.7, 150], [10.7, 150.2]];
  const curve = new THREE.CatmullRomCurve3(outer.map(([r, y]) => new THREE.Vector3(r * mm, y * mm, 0)), false, 'centripetal').getPoints(64).map(p => new THREE.Vector2(p.x, p.y));
  const pts = [...curve, ...[[10.5, 149.95], [10.2, 150.0], [10.0, 150.75], [9.7, 151], [0, 151]].map(([r, y]) => new THREE.Vector2(r * mm, y * mm))];
  const g = new THREE.LatheGeometry(pts, 96), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { // hand-shrunk film: uneven foot, soft dents
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), r = Math.hypot(x, z); if (r < 0.3) continue;
    const foot = clamp01((117 * mm - y) / (7 * mm)), sleeve = clamp01((132 * mm - y) / (4 * mm)), ringZone = clamp01(1 - Math.abs(y - 140 * mm) / (8 * mm));
    const k = 1 + 0.006 * sleeve * Math.sin(a * 3 + y * 2.3) + 0.004 * sleeve * Math.sin(a * 7 - y * 5) + 0.005 * ringZone * Math.sin(a * 5 + 1) + 0.010 * foot * Math.sin(a * 2 + 0.6);
    p.setXYZ(i, x * k, y + foot * mm * (0.55 * Math.sin(a + 0.8) + 0.25 * Math.sin(a * 3 + 2)), z * k);
  }
  g.computeVertexNormals();
  const n = g.attributes.normal, row = pts.length; // close the lathe seam
  for (let j = 0; j < row; j++) { const b = 96 * row + j, v = new THREE.Vector3(n.getX(j) + n.getX(b), n.getY(j) + n.getY(b), n.getZ(j) + n.getZ(b)).normalize(); n.setXYZ(j, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}

function labelGeometry() { // one flat paper label, 30 x 85 mm with die-cut corners and a hair of thickness; stands on z = 0
  const { hw, y0, y1, r } = LAB, s = new THREE.Shape();
  s.moveTo(-hw + r, y0); s.lineTo(hw - r, y0); s.absarc(hw - r, y0 + r, r, -Math.PI / 2, 0); s.lineTo(hw, y1 - r); s.absarc(hw - r, y1 - r, r, 0, Math.PI / 2);
  s.lineTo(-hw + r, y1); s.absarc(-hw + r, y1 - r, r, Math.PI / 2, Math.PI); s.lineTo(-hw, y0 + r); s.absarc(-hw + r, y0 + r, r, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.009, bevelEnabled: false, curveSegments: 6 }), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + hw) / (2 * hw), (p.getY(i) - y0) / (y1 - y0));
  const [caps, side] = g.groups, half = caps.count / 2; g.clearGroups();          // inner cap = bare paper, outer cap = print
  g.addGroup(0, half, 1); g.addGroup(half, half, 0); g.addGroup(side.start, side.count, 1);
  return g;
}

function grainMap() { // whisper of film grain and fine shrink wrinkles
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), h = new Float32Array(S * S);
  let sd = 5; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < h.length; i++) h[i] = rnd() * 0.5;
  for (let k = 0; k < 60; k++) { const x0 = rnd() * S, y0 = rnd() * S, l = 20 + rnd() * 70, a = rnd() * 1.2, lean = (rnd() - 0.5) * 0.5;
    for (let j = 0; j < l; j++) for (let d = -4; d <= 4; d++) h[((y0 + j | 0) % S) * S + ((x0 + lean * j + d | 0) + S) % S] += a * Math.sin(j / l * Math.PI) * Math.exp(-d * d / 4); }
  const at = (i, j) => h[((j + S) % S) * S + (i + S) % S];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4; im.data[o] = 128 + (at(i - 1, j) - at(i + 1, j)) * 45; im.data[o + 1] = 128 + (at(i, j - 1) - at(i, j + 1)) * 45; im.data[o + 2] = im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}

const stores = new WeakMap();   // everything is shared between bottles made with the same kit
function store(kit) {
  if (stores.has(kit)) return stores.get(kit);
  const cap = kit.mats.capBlack(), n = kit.canvasTex(grainMap(), false); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(2, 2);
  Object.assign(cap, { color: new THREE.Color(0x151515), roughness: 0.5, normalMap: n, normalScale: new THREE.Vector2(0.12, 0.12) });
  const s = { body: bodyGeometry(), cap: capGeometry(), label: labelGeometry(), capMat: cap, mats: {},
    edge: new THREE.MeshStandardMaterial({ color: 0xd8d4cb, roughness: 0.9, transparent: true }) };
  stores.set(kit, s); return s;
}

function glassMaterial(id, cheap) {
  const k = DRINK[id], clear = id === 'viljamovka', lite = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, ior: 1.5, specularIntensity: 1, clearcoat: 0.15, clearcoatRoughness: 0.01 });
  if (!cheap) m.transmission = 1; else if (clear) { m.transparent = true; m.premultipliedAlpha = true; m.depthWrite = false; }
  m.defines = { ...m.defines, STEPS: lite || cheap ? 16 : 26, PAPER: clear ? '0.085, 0.085, 0.082' : '0.42, 0.41, 0.38', ...(k.pear ? { PEAR: 1 } : {}), RAYS_EDGE: lite || cheap ? 3 : 8, RAYS_FACE: lite || cheap ? 1 : 2 };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uSig: { value: new THREE.Vector3(...k.body.map(v => -Math.log(v) / (W0 * 2))) }, uMilk: { value: new THREE.Vector3(...k.milk) }, uBack: { value: k.back }, uFill: { value: k.fill * mm } });
    sh.vertexShader = 'varying vec3 vP; varying vec3 vN; varying vec3 vC;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP = position; vN = normal; vC = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', GLSL + '\nvoid main() {')
      .replace('#include <transmission_fragment>', `vec3 jN = normalize(vN);
 vec3 jx = dFdx(vP), jy = dFdy(vP), nx = dFdx(vN), ny = dFdy(vN), jSe = jSec(vP.y);
 // the thick foot, the shoulder and the rounded corners bend light hard: more rays per pixel there, few on the calm faces
 float jC = length(max(abs(vP.xz) - jSe.x + jSe.y, 0.0)) * step(0.001, min(abs(vP.x) - jSe.x + jSe.y, abs(vP.z) - jSe.x + jSe.y));
 int jM = (vP.y < 0.62 || vP.y > ${f3(Y0)} || jC > 0.0) ? RAYS_EDGE : RAYS_FACE;
 vec4 jT = vec4(0.0);
 for (int i = 0; i < jM; i++) { vec2 o = jM == 1 ? vec2(0.0) : vec2((float(i) + 0.5) / float(jM), fract((float(i) + 0.5) * 0.61803)) - 0.5;
  vec3 q = vP + jx * o.x + jy * o.y, h = normalize(vN + nx * o.x + ny * o.y);
  vec4 r = jTrace(q, normalize(q - vC), h); r.rgb = min(r.rgb, vec3(1.6)); jT += r / float(jM); }
 float jG = smoothstep(0.32, 0.10, dot(jN, normalize(vC - vP)));                                // the very rim: smooth clear glass
 jT.rgb = mix(jT.rgb, jEnv(normalize(mat3(modelMatrix) * (vP - vC)), 0.45) * 0.45 + uMilk, jG * 0.8); totalDiffuse = jT.rgb;
#ifdef USE_TRANSMISSION
 material.transmissionAlpha = 1.0;
#endif`);
    if (cheap && clear) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight - jT.rgb + jT.rgb * jT.a, jT.a);').replace('#include <premultiplied_alpha_fragment>', '');
  };
  m.customProgramCacheKey = () => 'j3small' + (cheap ? 'c' : '') + (clear ? 'w' : '') + (k.pear ? 'p' : '');
  return m;
}

// a flat label turned away from the softboxes loses all its light at once (a round one never does): print and foil keep a floor
// of their own printed colour from every angle; dark foils (blue, magenta) get a little more, like foil catching the room
function liftPrint(m) {
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `vec3 jInk = diffuseColor.rgb;
    float jY = dot(jInk, vec3(0.2126, 0.7152, 0.0722)), jF = metalnessFactor * smoothstep(0.01, 0.06, jY);
    vec3 jFoil = jInk * clamp(0.24 / max(jY, 0.01), 0.95, 1.7) + jF * 0.045 * smoothstep(0.35, 0.05, jY);
    outgoingLight = max(outgoingLight, mix(jInk * 0.74, jFoil, jF));
    #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'j3smalllabel'; return m;
}

export async function buildSmall(id, kit, { cheap = false } = {}) {
  const s = store(kit), g = new THREE.Group();
  const mat = (key, make) => s.mats[key] || (s.mats[key] = make());
  const body = new THREE.Mesh(s.body, mat(id + (cheap ? 'c' : ''), () => glassMaterial(id, cheap)));
  g.add(body, new THREE.Mesh(s.cap, s.capMat));
  for (const side of ['front', 'back']) {
    const face = mat('l' + id + side, () => {
      const m = kit.mats.label(`assets/labels/${id}-01-${side}.webp`, `assets/labels/${id}-01-${side}-mr.webp`);
      m.transparent = true; m.specularIntensity = 0.35; return liftPrint(m);   // drawn after the glass, so the print is never smeared into the refraction
    });
    const l = new THREE.Mesh(s.label, [face, s.edge]); l.position.z = side === 'front' ? W0 + 0.003 : -W0 - 0.003; if (side === 'back') l.rotation.y = Math.PI;
    g.add(l);
  }
  g.userData.size = SMALL_SIZE; g.userData.turn = -0.45;
  return g;
}
