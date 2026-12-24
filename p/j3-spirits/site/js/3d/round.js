// J3 0,7 L bottles. Matic's measured gin bottle (js/hero.js) plus the straight and the squat one, measured from J3's photos.
// Glass, drink, thick base and the back of the labels are ray-traced in ONE surface shader (a round bottle full of liquid is
// a strong lens: a label seen from behind fills the whole width, as in J3's photos). 1 unit = 21.2 mm.
const U = 1 / 21.2;
const profiles = new WeakMap(); // one wall-radius texture per bottle shape
let labelSizes; // js/3d/labels.js: real label sizes in mm

// ---- glass shapes: outer wall [radius, height]; cap; yb = top of the thick glass base; wall = glass thickness
const SHAPES = {
  // 1:1 from hero.js (1 px = 0.01)
  flared: {
    glass: [[0, 4], [120, 2], [140, 0], [147, 4], [150, 14], [150.5, 40], [150.5, 130], [151.5, 170], [153.5, 210], [155, 290], [155.5, 370], [156.5, 450],
      [157.5, 530], [159, 610], [160.5, 690], [163.5, 770], [167, 850], [171, 930], [176.5, 1010], [182.5, 1090], [185.5, 1128], [185, 1140], [181, 1150],
      [171, 1157], [148, 1161], [100, 1163], [70, 1166], [64, 1176], [63.5, 1200], [63.5, 1236], [66, 1242], [66, 1250], [0, 1252]],
    cap: [[0, 1222], [64.4, 1222], [65.4, 1228], [67.2, 1237], [68, 1246], [68, 1334], [68.6, 1336.5], [68.8, 1339], [68.5, 1341.5], [68, 1344], [68, 1361],
      [69.5, 1367], [74, 1371], [80, 1374], [85.4, 1377], [87.4, 1382], [87.6, 1390], [87.6, 1438], [87.1, 1446], [85.4, 1452], [82, 1456], [76, 1458.2], [40, 1459], [0, 1459]],
    cork: [0.5, 12.06, 0.4], yb: 1.12, wall: 0.1, neck: 11.6,
  },
  // medeni (main photo) and herbi: straight wall between two beads, sloping shoulder, screw cap under a heat-shrink sleeve
  straight: {
    glass: [[0, 10], [118, 6], [138, 0], [148, 3], [154, 12], [156.5, 26], [158, 50], [158.6, 82], [158.4, 90], [156.6, 95], [155.8, 101], [155.8, 160], [156, 400], [157.5, 650], [158.8, 880],
      [159.2, 896], [161.4, 901], [163.6, 907], [164.6, 916], [165, 935], [164.6, 950], [162, 965], [155, 977], [143, 988], [125, 999], [104, 1010], [88, 1020], [77, 1032],
      [71.6, 1046], [70.3, 1062], [70, 1110], [70, 1226], [66, 1240], [0, 1241]],
    cap: [[0, 1207], [71.4, 1207], [72.6, 1210], [73, 1220], [72.8, 1240], [73.2, 1243], [73.2, 1246], [72.8, 1249], [73, 1320], [73.4, 1330], [74.4, 1335], [74.2, 1341], [72.6, 1346], [72.6, 1351], [74, 1357], [73.8, 1366],
      [73, 1372], [73.6, 1380], [73.4, 1388], [72.4, 1393], [71.2, 1397], [71.4, 1401], [72.6, 1405], [72.4, 1411], [70, 1417], [64, 1421.5], [52, 1424], [30, 1425], [0, 1425]],
    cork: [0.52, 12.1, 0.12], yb: 0.3, wall: 0.1, neck: 10.4,
  },
  // limonce: round squat bottle with a T-cork (the owner's photo cuts the cork's head off; it follows J3's other corks)
  squat: {
    glass: [[0, 10], [150, 6], [182, 0], [196, 4], [204, 14], [208, 32], [209.5, 60], [209.5, 110], [207.5, 200], [205, 300], [204.6, 420], [205.2, 520], [207, 610], [209, 680],
      [210, 706], [209, 718], [205, 731], [196, 744], [183, 758], [163, 774], [140, 787], [115, 798], [94, 808], [82, 818], [76.5, 830], [75, 845], [75, 868], [70, 880], [0, 881]],
    cap: [[0, 844], [76, 844], [77, 848], [77.4, 858], [77.4, 950], [78, 953], [78, 956], [77.4, 959], [77.4, 985], [79, 990], [84, 994], [90, 997], [93.5, 1001], [94, 1008], [94, 1052], [93.4, 1060], [91, 1066], [86, 1070], [78, 1072], [40, 1073], [0, 1073]],
    cork: [0.58, 8.38, 0.34], yb: 0.66, wall: 0.11, neck: 8.2,
  },
};

// ---- drinks. k = absorption per unit (red, green, blue), read off the photos at two depths (neck and body);
// glow = light behind the drink; level = height of its surface; f/b = bottom edge of front/back label; label sizes in mm are fallbacks
const CLEAR = { k: [0.012, 0.004, 0.012], glow: 0.03 };
const GIN = { shape: 'flared', cap: 'black', f: [1.77, 60, 170], b: [1.8, 60, 97] };
const DRINKS = {
  classic: { ...GIN, ...CLEAR, level: 11.72 },
  ruby: { ...GIN, k: [0.04, 1.2, 0.52], glow: 0.66, level: 12.16 },
  azure: { ...GIN, k: [0.76, 1.65, 0.27], glow: 0.62, level: 11.8 },
  amber: { ...GIN, k: [0.01, 0.142, 1.9], glow: 0.85, level: 11.93 },
  orange: { ...GIN, k: [0.012, 0.55, 2.4], glow: 0.8, level: 11.93 },
  // new J3 labels (Neoprint, 23. 12. 2026): one wide shaped label (163 x 111 mm) + a back label (50 x 80 mm), squat bottle as Limonce
  williams: { shape: 'squat', cap: 'gold', ...CLEAR, level: 8.1, f: [1.0, 163, 111], b: [1.5, 49.6, 80.4] },
  medeni: { shape: 'squat', cap: 'gold', k: [0.035, 0.198, 0.88], glow: 0.62, level: 8.1, pears: true, f: [1.0, 163, 111], b: [1.5, 49.6, 80.4] },
  zeleni: { shape: 'squat', cap: 'black', k: [1.0, 3.0, 4.2], glow: 0.9, level: 8.1, f: [1.0, 163, 111], b: [1.5, 49.6, 80.4] },
  limonce: { shape: 'squat', cap: 'black', k: [0, 0, 0], glow: 0, milk: 0xebdf8e, level: 8.16, f: [1.0, 163, 111], b: [1.5, 49.6, 80.4] },
  pelinkovec: { ...GIN, k: [1.0, 3.0, 4.2], glow: 0.9, level: 12.08 },
};

const TRACE_PARS = /* glsl */`
varying vec3 vObj; varying vec3 vObjN; varying vec3 vObjCam;
uniform sampler2D uProf; uniform float uH, uYb, uWall, uLevel, uGlow, uMilky; uniform vec3 uK, uMilk;
uniform vec4 uLabF, uLabB; // half angle, bottom, top, on
float rOut(float y){ return texture2D(uProf, vec2(clamp(y / uH, 0.0, 1.0), 0.5)).r; }
float rIn(float y){ return max(0.05, rOut(y) - uWall); }
vec3 envAt(vec3 dW, float r){
  #ifdef USE_ENVMAP
    return textureCubeUV(envMap, envMapRotation * dW, r).rgb;
  #else
    return vec3(0.0);
  #endif
}
// what a ray leaving the bottle in object direction d sees: the picture behind it + the studio's light strips
vec3 seen(vec3 p, vec3 d){
  vec3 dW = normalize(mat3(modelMatrix) * d), pW = (modelMatrix * vec4(p, 1.0)).xyz;
  vec4 q = projectionMatrix * viewMatrix * vec4(pW + dW * 9.0, 1.0);
  vec3 c;
  if (q.w > 0.1) c = getTransmissionSample(clamp(q.xy / q.w * 0.5 + 0.5, 0.004, 0.996), 0.03, 1.5).rgb; else c = vec3(0.05);
  vec3 e = envAt(dW, 0.08);
  return c + max(e - 0.75, 0.0) * 0.16;
}
float inLab(vec4 L, float a, float y){ float e = 0.34;             // soft: seen through 7 cm of liquid
  return L.w * smoothstep(L.x + 0.07, L.x - 0.07, abs(a)) * smoothstep(L.y - e, L.y + e, y) * smoothstep(L.z + e, L.z - e, y); }
// inside distance to the wall, two refinements for the curved profile
float toWall(vec3 p, vec3 d){
  float A = max(dot(d.xz, d.xz), 1e-5), B = dot(p.xz, d.xz), C, r = rIn(p.y), t = 0.0;
  for (int i = 0; i < 3; i++) { C = dot(p.xz, p.xz) - r * r; t = max(0.0, (-B + sqrt(max(B * B - A * C, 0.0))) / A); r = mix(r, rIn(p.y + d.y * t), 0.8); }
  return t;
}
#ifdef PEAR
float gPx;
// thin dried pear slices, the same as in the 100 ml bottle (small.js), traced inside the drink
mat2 jRot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec2 jSlice(vec3 p, vec2 size, float k){
  p.y += 0.16 * p.x * p.x - 0.12 * p.z * p.z + 0.022 * sin(p.x * 8.0 + k) + 0.018 * sin(p.z * 10.0 + k * 1.7);
  vec2 q = p.xz / size; float a = atan(q.y, q.x);
  float o = (length(q) - 1.0 - 0.10 * sin(a * 2.0 + k) - 0.075 * sin(a * 3.0 + k * 2.3) - 0.035 * sin(a * 7.0 + k * 3.1)) * min(size.x, size.y);
  vec2 w = vec2(o, abs(p.y) - 0.020); return vec2((min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.012) * 0.62, -o); }
vec2 jMin(vec2 a, vec2 b){ return a.x < b.x ? a : b; }
vec2 jStand(vec3 p, vec3 at, float turn, float lean, vec2 size, float k){  // a slice standing on the bottom, leaning on the glass
  p -= at; p.xz = jRot(turn) * p.xz; p.xy = jRot(lean) * p.xy;
  p.y += 0.05 * sin(p.x * 3.1 + k) + 0.012 * sin(p.z * 17.0 + 2.0 * sin(p.x * 4.0 + k));       // leathery folds along the slice
  float neck = 1.0 - 0.34 * smoothstep(-0.2, 1.1, p.x / size.x); return jSlice(vec3(p.x, p.y, p.z / neck), size, k) * vec2(0.72, 1.0); }
vec2 pearsAt(vec3 w){
  vec3 p = w - vec3(0.0, uYb, 0.0);
  float in0 = max(length(p.xz) - 1.42, 0.02 - p.y);
  vec2 r = jMin(jMin(jStand(p, vec3(-0.30, 0.98, 0.62), 1.25, 1.28, vec2(1.02, 0.60), 0.4), jStand(p, vec3(0.62, 1.12, 0.10), 2.75, 1.36, vec2(1.16, 0.62), 2.6)),
                jMin(jStand(p, vec3(0.05, 0.92, -0.66), 4.35, 1.22, vec2(0.98, 0.58), 4.1), jStand(p, vec3(-0.72, 1.04, -0.18), 5.9, 1.40, vec2(1.10, 0.56), 5.7)));
  return vec2(max(r.x, in0), r.y); }
// colour of the first slice on the way (a = how much of it covers), len = depth of drink in front of it
vec4 pearHit(vec3 p, vec3 l, float tmax, inout float len){
  if (min(p.y, p.y + l.y * tmax) > uYb + 2.9) return vec4(0.0);
  float t = 0.0, q = 1.0, qm = 1.0, tm = 0.0;
  for (int i = 0; i < 60; i++) { q = pearsAt(p + l * t).x; if (q < qm) { qm = q; tm = t; } if (q < 0.006 || t > tmax) break; t += q * 1.15 + 0.001; }
  float cover = 1.0 - smoothstep(0.006, 0.006 + gPx, qm);          // a near miss covers part of the pixel: smooth outline
  t = min(tm, tmax); if (cover < 0.01) return vec4(0.0);
  vec3 h = p + l * t; vec2 e = vec2(0.015, 0.0); vec2 f = pearsAt(h);
  vec3 m = normalize(vec3(pearsAt(h + e.xyy).x, pearsAt(h + e.yxy).x, pearsAt(h + e.yyx).x) - f.x + 1e-5);
  float rim = smoothstep(0.0, 0.17, f.y), li = 0.45 + 0.55 * max(dot(m, normalize(vec3(-0.5, 0.7, 0.6))), 0.0);
  float gr = 0.84 + 0.12 * sin(h.x * 11.0 + 3.0 * sin(h.z * 5.0)) * sin(h.y * 7.5 + h.z * 6.3) + 0.07 * sin(h.y * 31.0 + 5.0 * sin(h.x * 9.0 + h.z * 7.0));
  vec3 c = mix(vec3(0.10, 0.026, 0.008), vec3(0.40, 0.155, 0.04), rim) * li * gr + vec3(0.24, 0.085, 0.014) * rim * (0.55 + 0.45 * abs(m.y));
  len = t; return vec4(c, (0.97 - 0.3 * rim) * cover);
}
#endif
vec3 traceZone(bool base, bool empty){
  vec3 d = normalize(vObj - vObjCam), N = normalize(vObjN);
  float R = rOut(vObj.y), y = vObj.y;
  vec2 side = normalize(vec2(-d.z, d.x)); float s = clamp(dot(vObj.xz, side) / R, -1.0, 1.0), as = abs(s);
  float edge = 1.0 - 0.62 * smoothstep(0.9, 1.0, as);
  vec3 tint = vec3(0.975, 0.99, 0.975);
  if (base) {                                                    // ---- solid glass block: clear, lit at its edges, tinted softly by the drink
    vec3 g = refract(d, N, 1.0 / 1.5);
    float A = max(dot(g.xz, g.xz), 1e-5), t = max(0.0, -2.0 * dot(vObj.xz, g.xz) / A), yy = (y + g.y * t) / uYb;
    vec3 h = vObj + g * t; vec2 nh = normalize(h.xz); vec3 n2 = vec3(-nh.x, 0.0, -nh.y), o = refract(vec3(g.x, abs(g.y), g.z), n2, 1.5);
    if (dot(o, o) < 0.01) o = reflect(g, n2);
    vec3 c = seen(h, o); float amb = clamp(dot(c, vec3(0.333)), 0.0, 1.0), v = clamp(y / uYb, 0.0, 1.0);
    vec3 drink = mix(exp(-uK * 2.0) * mix(vec3(1.0), vec3(1.08, 0.86, 1.0), clamp(uK.z - uK.y, 0.0, 1.0)) * max(uGlow, amb), uMilk * 0.8, uMilky);
    c = mix(c, drink, 0.6 * smoothstep(0.74, 1.02, v) + 0.6 * smoothstep(0.36, -0.12, yy) * (1.0 - 0.6 * as));
    float arc = 0.10 * (1.0 - as * as), room = 1.0 - 0.8 * amb;
    vec3 light = vec3(1.0, 0.97, 0.9) * mix(vec3(1.0), drink * 1.6, 0.35);
    c += light * room * (0.012 + 0.3 * exp(-pow((v - 0.93 + arc) / 0.028, 2.0)) * (0.35 + 0.65 * as) + 0.2 * exp(-pow((v - 0.2 + arc) / 0.04, 2.0)) * (0.3 + 0.7 * as) + 0.1 * smoothstep(0.55, 0.95, as));
    c *= 1.0 - 0.28 * exp(-pow((v - 0.80 + arc) / 0.05, 2.0)) * amb;
    return c * tint * edge;
  }
  if (empty) {                                              // ---- empty neck: thin wall, dark line at the inner wall
    float q = rIn(y) / R; vec3 c;
    if (as < q) c = seen(vObj, d) * (1.0 - 0.10 * smoothstep(0.5, 1.0, as / q));
    else { vec3 w = normalize(d + vec3(side.x, 0.0, side.y) * sign(s) * mix(1.6, 0.5, (as - q) / (1.0 - q))); c = seen(vObj, w) * 0.62; }
    float line = smoothstep(0.045, 0.0, abs(as - q));
    c *= 1.0 - 0.6 * line;
    float m = max(y - uLevel, 0.0); c = mix(c, c * 0.6 + exp(-uK * 0.8) * max(uGlow, 0.12) * 0.35, smoothstep(0.03, 0.0, m));   // drink creeping up the glass
    return c * edge;
  }
  if (uMilky > 0.5) {                                            // ---- opaque, creamy drink right behind clear glass
    vec3 nW = normalize(mat3(modelMatrix) * N);
    vec3 e = envAt(nW, 1.0);
    float wrap = clamp(dot(nW, normalize(vec3(-0.5, 0.45, 0.8))) * 0.5 + 0.5, 0.0, 1.0);
    vec3 c = uMilk * (0.1 + 0.72 * wrap * wrap + 0.34 * e);
    c = mix(c, c * uMilk * 1.05, smoothstep(0.3, 1.0, as) * 0.8); // light sinks in: deeper yellow towards the rim
    c *= mix(0.86, 1.0, smoothstep(uYb, uYb + 1.2, y));
    c *= 1.0 - 0.3 * smoothstep(0.09, 0.0, uLevel - y);
    return c * mix(1.0, 0.5, smoothstep(0.95, 1.0, as));
  }
  // ---- drink
  vec3 l = refract(d, N, 1.0 / 1.37); vec3 p = vObj; p.xz *= rIn(y) / R;
  float t = toWall(p, l), L = t; vec3 c, h = p + l * t;
  float tf = l.y < -1e-4 ? (uYb - y) / l.y : 1e3, ts = l.y > 1e-4 ? (uLevel - y) / l.y : 1e3;
  float a = atan(h.x, h.z), lab = 0.0; vec3 glow = vec3(uGlow);
  bool low = tf < t;                                             // leaves through the bottom of the drink, then through the block
  if (low) L = max(tf, t * 0.4);
  {
    if (ts < t) { h.y = 2.0 * uLevel - h.y; }                    // the surface mirrors from below
    vec2 nh = normalize(h.xz); vec3 n2 = vec3(-nh.x, 0.0, -nh.y); vec3 o = refract(l, n2, 1.37);
    if (dot(o, o) < 0.01) o = reflect(l, n2);
    c = seen(h, o);
    glow *= mix(0.34, 1.12, smoothstep(0.25, 0.98, dot(normalize(o.xz), normalize(d.xz))));   // light card behind the bottle, seen through the lens
    lab = low ? 0.0 : max(inLab(uLabF, a, h.y), inLab(uLabB, abs(a) - 3.14159, h.y));
  }
  glow *= mix(0.98, 1.0, smoothstep(0.45, 1.4, R)) * mix(0.72, 1.1, smoothstep(0.0, uH * 0.75, y));
  float lobe = exp(-pow((s - 0.34) / 0.52, 2.0));                  // window light coming through, off-centre as on the photos
  glow *= (0.34 + 1.06 * lobe) * mix(0.74, 1.1, smoothstep(uYb, uYb + 8.5, y));   // and brighter towards the shoulder
  c = c * 0.75 + glow * (1.0 - 0.6 * clamp(dot(c, vec3(0.333)), 0.0, 1.0));
  // back of the label paper: lit from inside the bottle, blocks the light behind it
  float amb = clamp(dot(seen(vObj, d), vec3(0.333)), 0.0, 1.0);
  vec3 paper = vec3(1.0, 0.95, 0.84) * mix(0.075, 0.66, amb) * mix(1.25, 0.4, smoothstep(0.0, 1.0, as)) * mix(0.8, 1.15, smoothstep(uYb, uLevel, y)) + glow * 0.14;
  c = mix(c, c * 0.5 + paper * 0.5, lab * 0.62);
  c *= exp(-uK * L * (1.0 + 1.5 * smoothstep(0.35, 1.0, as)));      // longer way through the drink towards the rim: deeper colour
#ifdef PEAR
  float lp = 0.0; vec4 pr = pearHit(p, l, min(t, tf), lp); c = mix(c, pr.rgb * exp(-uK * lp), pr.a);
#endif
  float dl = max(uLevel - y, 0.0);                                         // meniscus: dark line under a thin bright edge
  c *= 1.0 - 0.55 * smoothstep(0.05, 0.03, dl) * (1.0 - smoothstep(0.022, 0.012, dl));
  c += (0.06 + 0.25 * exp(-uK * 0.4) * max(uGlow, 0.3)) * smoothstep(0.022, 0.012, dl);
  return c * tint * edge;
}
// the two borders (glass block / drink / empty neck), smoothed over one pixel
vec3 trace(){
#ifdef PEAR
  gPx = clamp(length(fwidth(vObj)) * 1.3, 0.004, 0.08);
#endif
  vec3 d = normalize(vObj - vObjCam); vec2 side = normalize(vec2(-d.z, d.x));
  float q = dot(vObj.xz, side) / rOut(vObj.y), a = vObj.y - (uYb + 0.07 * (1.0 - min(q * q, 1.0))), b = vObj.y - uLevel;
  float wa = clamp(fwidth(vObj.y), 1e-4, 0.05), ka = smoothstep(-wa, wa, a), kb = smoothstep(-wa, wa, b);
  if (ka <= 0.0) return traceZone(true, false);
  if (kb >= 1.0) return traceZone(false, true);
  vec3 c = traceZone(false, false);
  if (ka < 1.0) c = mix(traceZone(true, false), c, ka);
  if (kb > 0.0) c = mix(c, traceZone(false, true), kb);
  return c;
}`;

function glassMaterial(kit, shape, d, profTex, H, labs) {
  const { THREE } = kit;
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transmission: 1, thickness: 1, ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.005,
    specularIntensity: 1, envMapIntensity: 0.95 });
  const c = v => ({ value: v });
  const u = { uProf: c(profTex), uH: c(H), uYb: c(shape.yb), uWall: c(shape.wall), uLevel: c(d.level), uGlow: c(d.glow), uK: c(new THREE.Vector3(...d.k)),
    uMilky: c(d.milk ? 1 : 0), uMilk: c(new THREE.Color(d.milk || 0)), uLabF: c(labs.f), uLabB: c(labs.b) };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vObj; varying vec3 vObjN; varying vec3 vObjCam;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vObj = position; vObjN = normal; vObjCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', TRACE_PARS + '\nvoid main() {')
      .replace('#include <transmission_fragment>', 'totalDiffuse = trace();')
      .replace('#include <opaque_fragment>', `{ vec3 vd = normalize(vObjCam - vObj); float nv = clamp(dot(normalize(vObjN), vd), 0.0, 1.0), px = clamp(fwidth(nv) * 1.5, 0.02, 0.2);
        // the last pixels before the outline: refraction and highlights run wild there, so they settle into one even glass edge
        vec3 rimC = min(envAt(normalize(mat3(modelMatrix) * -vd), 0.5) * 0.35 + totalDiffuse * 0.35, vec3(0.8));
        outgoingLight = mix(rimC, min(outgoingLight, vec3(1.6)), smoothstep(0.0, 0.10 + px, nv));
        outgoingLight *= mix(0.06, 1.0, smoothstep(0.02, 0.15, vObj.y)); }\n#include <opaque_fragment>\n gl_FragColor.a = 1.0;   // Apple GPUs otherwise write alpha 0 here: the glass shows as black`);
  };
  if (d.pears) m.defines = { ...m.defines, PEAR: 1 };
  m.customProgramCacheKey = () => 'j3round' + !!d.pears;
  return m;
}

// heat-shrink film: fine grain, soft wrinkles where it shrank onto the neck (after hero.js)
function filmMap(kit) {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), im = x.createImageData(W, H), h = new Float32Array(W * H); let sd = 3; const rr = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < h.length; i++) h[i] = rr() * 0.3;
  for (let k = 0; k < 75; k++) {
    const x0 = rr() * W, y0 = H * (0.42 + rr() * 0.5), len = 14 + rr() * 60, amp = 0.5 + rr() * 1.5, wd = 1.5 + rr() * 3, lean = (rr() - 0.5) * 1.3;
    for (let j = 0; j < len; j++) for (let e = -8; e <= 8; e++) h[Math.min(H - 1, y0 + j | 0) * W + ((x0 + lean * j + 3 * Math.sin(j * 0.12 + k) + e | 0) + W) % W] += amp * Math.sin(j / len * Math.PI) * Math.exp(-e * e / wd / wd);
  }
  const at = (i, j) => h[Math.min(H - 1, Math.max(0, j)) * W + (i + W) % W];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = (j * W + i) * 4; im.data[o] = 128 + (at(i - 1, j) - at(i + 1, j)) * 45; im.data[o + 1] = 128 + (at(i, j - 1) - at(i, j + 1)) * 45; im.data[o + 2] = im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); const t = kit.canvasTex(c, false); t.wrapS = kit.THREE.RepeatWrapping; return t;
}
// hand-shrunk sleeve: slightly uneven foot, shallow dents
function dentCap(geo, y0, rows, segs) {
  const p = geo.attributes.position, n0 = Math.PI * 2;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 0.3) continue;
    const a = Math.atan2(x, z), foot = Math.max(0, 1 - (y - y0) / 0.3), sl = Math.min(1, Math.max(0, (y0 + 1.15 - y) / 0.25));
    const k = 1 + sl * (0.004 * Math.sin(a * 3 + y * 2.3) + 0.003 * Math.sin(a * 7 - y * 5)) + 0.004 * foot * Math.sin(a * 2 + 0.6);
    p.setXYZ(i, x * k, y + foot * (0.022 * Math.sin(a + 0.8) + 0.012 * Math.sin(a * 3 + 2)), z * k);
  }
  geo.computeVertexNormals();
  const n = geo.attributes.normal;                               // close the seam of the lathe
  for (let j = 0; j < rows; j++) { const b = segs * rows + j, x = n.getX(j) + n.getX(b), y = n.getY(j) + n.getY(b), z = n.getZ(j) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(j, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
  return geo;
}

export async function buildRound(id, kit) {
  const { THREE, mats, profile, radiusFn, wrapLabel } = kit, g = new THREE.Group(), d = DRINKS[id], shape = SHAPES[d.shape];
  labelSizes ??= await import('./labels.js').then(m => m.LABELS).catch(() => ({}));
  const S = 0.01, sc = pts => pts.map(([r, h]) => [r * S, h * S]);
  const p = profile(sc(shape.glass), 175), H = Math.max(...p.map(v => v.y));
  const rAt = radiusFn(p.filter(v => v.y > 0.1 && v.y < shape.neck));

  // outer radius by height, for the shader
  const cache = profiles.get(kit) || profiles.set(kit, {}).get(kit); let prof = cache[d.shape];
  if (!prof) {
  const N = 512, data = new Uint16Array(N), all = radiusFn(p.filter((v, i) => v.x > 0.6 && i > 3));
  for (let i = 0; i < N; i++) data[i] = THREE.DataUtils.toHalfFloat(all((i + 0.5) / N * H));
  prof = cache[d.shape] = new THREE.DataTexture(data, N, 1, THREE.RedFormat, THREE.HalfFloatType); prof.minFilter = prof.magFilter = THREE.LinearFilter; prof.needsUpdate = true;
  }

  // labels
  const size = side => (labelSizes[`${id}-07`] || {})[side], labs = {}, meshes = [];
  for (const [side, k, th0] of [['front', 'f', 0], ['back', 'b', Math.PI]]) {
    labs[k] = new THREE.Vector4(0, 0, 0, 0);
    if (!d[k]) continue;
    // printed labels (PDF) keep their exact mm; the others keep the height measured on the photo and the texture's proportions
    const [y0, w0, h0, photo] = d[k], s = size(side) || { w: w0, h: h0 }, h = (photo ? h0 : s.h) * U, w = photo ? h * s.w / s.h : s.w * U, th = th0 + (s.turn || 0) * Math.PI / 180;
    labs[k].set(w / 2 / rAt(y0 + h / 2), y0, y0 + h, 1);
    const base = `assets/labels/${id}-07-${side}`, m = mats.label(`${base}.webp`, `${base}-mr.webp`);
    m.transparent = true;                                       // drawn after the glass, and kept out of the picture seen through it
    const mesh = new THREE.Mesh(wrapLabel(rAt, y0, y0 + h, w, th, 0.012), m); mesh.renderOrder = 5; meshes.push(mesh);
  }

  const glassGeo = new THREE.LatheGeometry(p, 112);
  g.add(new THREE.Mesh(glassGeo, glassMaterial(kit, shape, d, prof, H, labs)), ...meshes);
  const cm = 'cap' + d.cap; let capMat = cache[cm];
  if (!capMat) {
    capMat = cache[cm] = d.cap === 'gold' ? mats.capGold() : mats.capBlack();
    if (d.cap === 'gold') { capMat.color.set(0xc6a05a); capMat.roughness = 0.36; }
    else { capMat.color.set(0x232221); capMat.specularColor = new THREE.Color(0xfff1e4); capMat.envMapIntensity = 0.95; }
    capMat.normalMap = cache.film ||= filmMap(kit); capMat.normalScale = new THREE.Vector2(0.3, 0.3);
  }
  // capsule and the end of the stopper seen through the neck
  const cap = new THREE.Mesh(dentCap(new THREE.LatheGeometry(profile(sc(shape.cap), 120), 96), shape.cap[0][1] * S, 121, 96), capMat);
  const [cr, cy, ch] = shape.cork, cork = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr * 0.96, ch, 48),
    new THREE.MeshStandardMaterial({ color: d.cap === 'gold' ? 0x6b4f24 : 0x1c1712, roughness: 0.9, envMapIntensity: 0.4 }));
  if (d.shape === 'squat') g.userData.turn = -0.12;
  cork.position.y = cy + ch / 2; g.add(cap, cork);
  return g;
}
