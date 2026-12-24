// J3 Spirits — hero scene: the new J3 bottles (Medena, Pelinkov'c, King Williams) with their real labels.
import * as THREE from 'three';
import { createKit } from './3d/kit.js';
import { buildRound } from './3d/round.js';
import { RGBELoader } from '../vendor/jsm/loaders/RGBELoader.js';
import { EffectComposer } from '../vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../vendor/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../vendor/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from '../vendor/jsm/postprocessing/ShaderPass.js';

const stage = document.getElementById('stage');
const hint = document.getElementById('hint');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GOLD = new THREE.Color(0xcdb695);
const MODE = stage.dataset.mode || 'hero'; // 'hero' (homepage) or 'product' (gallery on izdelek.html)

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: MODE === 'product' });
  if (!renderer.getContext()) throw new Error('no gl');
} catch (e) {
  document.documentElement.classList.add('no-webgl');
  requestAnimationFrame(() => document.body.classList.add('is-ready'));
  throw e;
}
// phones / touch: lighter pipeline (lower resolution, no bloom) so it stays smooth
const LITE = matchMedia('(pointer: coarse)').matches || innerWidth <= 820;
renderer.setPixelRatio(Math.min(devicePixelRatio, LITE ? 1.5 : 2));
// Khronos PBR Neutral keeps product colours closest to the real bottles (ACES washes them out)
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = MODE === 'product' ? null : new THREE.Color(0x000000);
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 300);

const manager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(manager);
const maxAniso = renderer.capabilities.getMaxAnisotropy();
const tex = (url, srgb) => {
  const t = loader.load(url);
  t.anisotropy = maxAniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const canvasTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t; };
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const BOTTLE_H = 13.6;   // the squat bottle (10.73 units) shown at K
const K = 1.25;

// id = product id in products.js; tint = colour of the light around the bottle
const ITEMS = {
  medeni: { key: 'medeni', tint: 0xe9b949 },
  pelinkovc: { key: 'zeleni', tint: 0x2fbf6a },
  williams: { key: 'williams', tint: 0xd9c9a0 },
};
let current = ITEMS[stage.dataset.bottle] ? stage.dataset.bottle : 'medeni';
const TAU = Math.PI * 2;
let spinAcc = 0;
const ginsEl = MODE === 'hero' ? document.querySelector('.gins') : null;

// ===========================================================================
// Studio light, baked into an environment map
const pmrem = new THREE.PMREMGenerator(renderer);
{
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x030202);
  const panel = (w, h, color, k, pos) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m);
  };
  panel(1.6, 14, 0xffffff, 7.5, [-7, 1, 3]);   // key strip
  panel(1.0, 14, 0xffe6bd, 5, [7, 1, 2]);      // warm strip
  panel(8, 2.4, 0xffffff, 2.2, [0, 9, 1]);     // top light (matches the spotlight beam)
  panel(14, 6, 0xcdb695, 0.8, [0, 0, -9]);     // champagne glow behind
  panel(3, 10, 0xcdb695, 2.2, [-5, 0, -6]);    // gold kicker
  scene.environment = pmrem.fromScene(env, 0.035).texture;   // instant fallback while the HDRI loads
}
new RGBELoader().load(new URL('../vendor/hdr/studio_small_03_1k.hdr', import.meta.url).href, hdr => {
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const env = new THREE.Scene();
  env.background = hdr;
  env.backgroundIntensity = 0.55;              // dimmer studio: the softbox strips below carry the look
  env.backgroundRotation.set(0, -0.8, 0);        // softbox lands as a thin highlight along the bottle's edge
  const panel = (w, h, color, k, pos) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m);
  };
  // two tall softboxes ~74° either side of the camera: on the round body they land as the long
  // vertical streaks left and right of the label, like the studio strips in the Blender render
  panel(0.8, 16, 0xffffff, 9, [-6.7, 1.5, 1.9]);  // key softbox (left streak)
  panel(0.7, 16, 0xfff1dc, 6.5, [6.7, 1.5, 1.9]); // fill softbox, a touch warm (right streak)
  // thin rim strips behind: crisp bright edges along the silhouette
  panel(0.35, 16, 0xffffff, 7, [-5.6, 1.5, -6]);
  panel(0.35, 16, 0xffffff, 6, [5.6, 1.5, -6]);
  panel(3, 10, 0xcdb695, 1.2, [-5, 0, -7.5]);    // gold kicker (brand warmth)
  const old = scene.environment;
  scene.environment = pmrem.fromScene(env, 0.02).texture;
  scene.environmentIntensity = MODE === 'product' ? 0.65 : 0.85;
  old && old.dispose(); hdr.dispose();
}, undefined, () => { /* keep the synthetic studio */ });

// Božič: the Christmas build (tools/make-bozic.mjs) sets <html data-xmas>. The same scene then gets fairy-light
// bokeh, snow instead of dust, baubles and pine on the bar and a garland of lights. Decoration only: nothing
// is added to the bottle itself (ZZUZIS 15: no gift framing for a drink above 15 % vol.).
const XMAS = document.documentElement.hasAttribute('data-xmas');

// ===========================================================================
// Backdrop: dim bar bokeh, fully black at the table line (no seam)
const backdropMat = new THREE.MeshBasicMaterial({ toneMapped: false, color: 0x000000, dithering: true });
{
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 1024);
  const glow = g.createRadialGradient(1024, 520, 40, 1024, 520, 900);
  glow.addColorStop(0, '#1a120a'); glow.addColorStop(0.6, '#070503'); glow.addColorStop(1, '#000');
  g.fillStyle = glow; g.fillRect(0, 0, 2048, 1024);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 230; i++) {
    const x = rnd() * 2048, y = 470 + (rnd() + rnd() - 1) * 230;
    const r = 5 + rnd() ** 3 * 42;
    const a = (0.035 + rnd() * 0.1) * (r < 16 ? 1.7 : 1);
    const pick = rnd();  // Božič: fairy lights, a few warm red and pine green among the gold
    const col = XMAS && pick < 0.13 ? `rgba(220,64,58,${a * 1.25})` : XMAS && pick < 0.25 ? `rgba(74,160,104,${a * 1.15})`
      : pick < 0.8 ? `rgba(226,176,108,${a})` : `rgba(255,236,204,${a})`;
    const gr = g.createRadialGradient(x, y, r * 0.15, x, y, r);
    gr.addColorStop(0, col); gr.addColorStop(0.62, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  const fade = g.createLinearGradient(0, 560, 0, 700);
  fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, '#000');
  g.fillStyle = fade; g.fillRect(0, 560, 2048, 464);
  { // fine noise so the very dark gradient has no rings
    const id = g.getImageData(0, 0, c.width, c.height), d = id.data;
    for (let k = 0; k < d.length; k += 4) { const n = (Math.random() - 0.5) * 3; d[k] += n; d[k + 1] += n; d[k + 2] += n; }
    g.putImageData(id, 0, 0);
  }
  backdropMat.map = canvasTex(c);
}
const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(150, 75), backdropMat);
backdrop.position.set(0, 14, -40);
scene.add(backdrop);

// ===========================================================================
// Giant "J3GIN" set behind the bottle — opaque so the glass refracts it
const wordMat = new THREE.MeshBasicMaterial({ transparent: false, alphaTest: 0.5, alphaToCoverage: true, toneMapped: false, color: 0x000000 });
const word = new THREE.Mesh(new THREE.PlaneGeometry(34, 8.5), wordMat);
word.position.set(0, 8.4, -6);
scene.add(word);
// "J3 | GIN" is split around the bottle. The gap is set in world units (always wider than the
// bottle), so on narrow screens — where the word is scaled down — "J3" never hides behind it.
const fontReady = document.fonts ? document.fonts.load('800 400px Montserrat').catch(() => {}) : Promise.resolve();
let wordDrawnFor = -1, wordTimer;
const logoImg = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'assets/brand/j3-logo-white.png'; });
async function drawWord(scale) {
  await fontReady;
  wordDrawnFor = scale;
  const c = document.createElement('canvas'); c.width = 4096; c.height = 1024;
  const g = c.getContext('2d');
  const pxPerUnit = 4096 / (34 * scale);              // canvas px per world unit at this scale
  const half = Math.min(1600, (scale < 0.7 ? 4.7 : 3.9) * pxPerUnit); // half-gap: bottle radius (1.86) + air (more on phones: perspective)
  // GIN in the heavy lettering of the J3GIN label (Montserrat ExtraBold)
  const setFont = k => { g.font = `800 ${640 * k}px Montserrat, system-ui, sans-serif`; if ('letterSpacing' in g) g.letterSpacing = `${30 * k}px`; };
  setFont(1);
  const room = 2048 - half - 40;
  const k = Math.min(1, room / g.measureText('J3').width, room / g.measureText('SPIRITS').width);
  setFont(k);
  g.textBaseline = 'middle';
  const grad = g.createLinearGradient(0, 200, 0, 860);
  grad.addColorStop(0, '#4a3f30'); grad.addColorStop(0.5, '#2d261d'); grad.addColorStop(1, '#16120d');
  g.fillStyle = grad;
  // GIN, distressed like the stamped J3 logo: drawn on its own layer, then worn with specks, pits and scratches
  {
    const L = document.createElement('canvas'); L.width = c.width; L.height = c.height;
    const lg = L.getContext('2d');
    lg.font = g.font; if ('letterSpacing' in lg) lg.letterSpacing = g.letterSpacing;
    lg.textBaseline = 'middle'; lg.textAlign = 'left'; lg.fillStyle = grad;
    const x0 = 2048 + half; lg.fillText('SPIRITS', x0, 540);
    const w = lg.measureText('SPIRITS').width, top = 540 - 640 * k * 0.42, bot = 540 + 640 * k * 0.42;
    let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    lg.globalCompositeOperation = 'destination-out';
    // like the J3 logo: a few dense clusters of tiny angular specks (worn stamp), the rest of the letters solid
    const shard = (x, y, size) => { // a small irregular polygon
      const n = 3 + Math.floor(r() * 3), a0 = r() * Math.PI * 2;
      lg.beginPath();
      for (let q = 0; q < n; q++) { const a = a0 + (q / n) * Math.PI * 2, rr = size * (0.45 + r() * 0.75); q ? lg.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : lg.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      lg.closePath(); lg.fill();
    };
    const gauss = () => (r() + r() + r() - 1.5) / 1.5;
    const clusters = [[0.16, 0.62], [0.5, 0.3], [0.84, 0.7], [0.3, 0.2], [0.66, 0.82], [0.08, 0.25], [0.94, 0.3]];      // one per letter, placed like the logo's worn corner
    for (const [fx, fy] of clusters) {
      const cx = x0 + fx * w + (r() - 0.5) * w * 0.06, cy = top + fy * (bot - top), R = 92 * k;
      for (let q = 0; q < 290; q++) {
        const d = Math.abs(gauss()), ang = r() * Math.PI * 2;
        lg.globalAlpha = 1;
        shard(cx + Math.cos(ang) * d * R * 1.3, cy + Math.sin(ang) * d * R, (2 + r() ** 2 * 5) * k * (1.15 - d * 0.6));
      }
    }
    for (let q = 0; q < 180 * k; q++) shard(x0 + r() * w, top + r() * (bot - top), (1 + r() * 2) * k);   // a few stray specks
    lg.globalAlpha = 1; lg.globalCompositeOperation = 'source-over';
    g.drawImage(L, 0, 0);
  }
  // left of the bottle: the J3 logo instead of the letters, tinted with the same dim gold gradient
  const logo = await logoImg;
  if (logo) {
    const capH = 640 * k * 0.74;                                  // match the height of the GIN capitals
    const lh = capH * 1.18, lw = lh * (logo.naturalWidth / logo.naturalHeight);
    const t = document.createElement('canvas'); t.width = Math.ceil(lw); t.height = Math.ceil(lh);
    const tg = t.getContext('2d');
    tg.drawImage(logo, 0, 0, lw, lh);
    tg.globalCompositeOperation = 'source-in';
    const tgrad = tg.createLinearGradient(0, 0, 0, lh);
    tgrad.addColorStop(0, '#4a3f30'); tgrad.addColorStop(0.5, '#2d261d'); tgrad.addColorStop(1, '#16120d');
    tg.fillStyle = tgrad; tg.fillRect(0, 0, lw, lh);
    g.drawImage(t, 2048 - half - lw, 540 - lh / 2);
  } else {
    g.textAlign = 'right'; g.fillText('J3', 2048 - half + 90 * k, 540); // fallback: letters
  }
  if (wordMat.map) wordMat.map.dispose();
  wordMat.map = canvasTex(c); wordMat.needsUpdate = true;
}
function redrawWord(scale) {
  if (Math.abs(scale - wordDrawnFor) < 0.02) return;
  clearTimeout(wordTimer); wordTimer = setTimeout(() => drawWord(scale), wordDrawnFor < 0 ? 0 : 150);
}

// ===========================================================================
// Spotlight beam + dust drifting in it
function beamTexture() {
  // computed in half-float: a smooth cone with no 8-bit steps (the old canvas version banded)
  const W = 256, H = 512, data = new Uint16Array(W * H * 4);
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const top = new THREE.Color(1, 0.94, 0.84), low = new THREE.Color(0.8, 0.71, 0.58), c = new THREE.Color();
  for (let y = 0; y < H; y++) {
    const v = 1 - y / (H - 1);                               // 0 at the top of the plane, 1 at the bottom
    const hw = 0.06 + v * 0.36, soft = 0.05 + v * 0.16;      // half-width + edge softness grow downwards
    const fall = v < 0.55 ? 0.55 + (0.16 - 0.55) * sm(0, 0.55, v) : 0.16 * (1 - sm(0.55, 1, v));
    c.copy(top).lerp(low, sm(0, 0.7, v));
    for (let x = 0; x < W; x++) {
      const u = Math.abs(x / (W - 1) - 0.5);
      const a = fall * (1 - sm(hw - soft, hw + soft, u)) * sm(0, 0.04, v);
      const o = (y * W + x) * 4;
      data[o] = THREE.DataUtils.toHalfFloat(c.r); data[o + 1] = THREE.DataUtils.toHalfFloat(c.g);
      data[o + 2] = THREE.DataUtils.toHalfFloat(c.b); data[o + 3] = THREE.DataUtils.toHalfFloat(a);
    }
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;   // linear data (THREE.Color values are already linear)
  return t;
}
const beamMat = new THREE.MeshBasicMaterial({ map: beamTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, dithering: true });
const beam = new THREE.Mesh(new THREE.PlaneGeometry(13, 26), beamMat);
beam.position.set(0, 13, -2.2);
scene.add(beam);

// Božič: the gold dust in the beam becomes fine, slow snow over the whole scene (partly in front of the bottle)
const DUST = XMAS ? 280 : 90;
const dustGeo = new THREE.BufferGeometry();
const dustPos = new Float32Array(DUST * 3), dustSeed = new Float32Array(DUST);
for (let i = 0; i < DUST; i++) {
  const y = rnd() * 22;
  const spread = 0.6 + y * 0.0 + (22 - y) * 0.2;
  if (XMAS) dustPos.set([(rnd() - 0.5) * 34, rnd() * 24, -9 + rnd() * 19], i * 3);
  else dustPos.set([(rnd() - 0.5) * spread * 1.6, y, -1.5 + (rnd() - 0.5) * 4], i * 3);
  dustSeed[i] = rnd() * 100;
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dotTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(0.35, 'rgba(255,225,170,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return canvasTex(c);
})();
const dustMat = new THREE.PointsMaterial({ map: dotTex, size: XMAS ? 0.13 : 0.09, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, color: XMAS ? 0xfff3e4 : GOLD });
const dust = new THREE.Points(dustGeo, dustMat);
scene.add(dust);
// Božič: a few big, soft, out-of-focus flakes drifting close to the camera
const BIG = XMAS ? 26 : 0;
const bigGeo = new THREE.BufferGeometry();
const bigPos = new Float32Array(BIG * 3), bigSeed = new Float32Array(BIG);
for (let i = 0; i < BIG; i++) { bigPos.set([(rnd() - 0.5) * 22, rnd() * 22, 9 + rnd() * 12], i * 3); bigSeed[i] = rnd() * 100; }
bigGeo.setAttribute('position', new THREE.BufferAttribute(bigPos, 3));
const bigMat = new THREE.PointsMaterial({ map: dotTex, size: 0.75, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, color: 0xfff3e4 });
const bigFlakes = new THREE.Points(bigGeo, bigMat);
bigFlakes.visible = XMAS;
scene.add(bigFlakes);

// ===========================================================================
// Bottles: the same ray-traced models as on the product pages (js/3d/round.js), one per item; only the shown one is visible
const bottle = new THREE.Group();
scene.add(bottle);
const kit = createKit(renderer, {});           // its own loader and materials; the light is this scene's environment
const models = {}, mirrors = {};
// Reflection in the glossy bar top (a mirrored, faded copy)
const reflection = new THREE.Group();
reflection.scale.y = -1;
scene.add(reflection);
// each model and its faded mirror image (labels only) under the bar top
const loaded = Promise.all(Object.entries(ITEMS).map(async ([id, it]) => {
  const m = await buildRound(it.key, kit);
  m.scale.setScalar(K); m.visible = id === current; models[id] = m; bottle.add(m);
  const r = new THREE.Group(); r.scale.setScalar(K); r.visible = m.visible; mirrors[id] = r; reflection.add(r);
  for (const c of m.children) if (c.renderOrder === 5) {
    const mat = c.material.clone(); mat.opacity = 0.28; mat.side = THREE.DoubleSide; mat.depthWrite = false;
    const x = new THREE.Mesh(c.geometry, mat); x.renderOrder = 1; r.add(x);
  }
}));

// Table: black, fading the reflection out with distance
function radial(size, stops) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, size, size); return canvasTex(c);
}
const table = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshBasicMaterial({
  map: radial(1024, [[0, 'rgba(0,0,0,.42)'], [0.03, 'rgba(0,0,0,.62)'], [0.09, 'rgba(0,0,0,.9)'], [0.2, '#000']]),
  transparent: true, depthWrite: false, toneMapped: false,
}));
table.rotation.x = -Math.PI / 2; table.position.y = 0.002; table.renderOrder = 2;
scene.add(table);
const poolMat = new THREE.MeshBasicMaterial({
  map: radial(256, [[0, 'rgba(205,182,149,.2)'], [0.45, 'rgba(205,182,149,.05)'], [1, 'rgba(0,0,0,0)']]),
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0,
});
const pool = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), poolMat);
pool.rotation.x = -Math.PI / 2; pool.position.y = 0.004; pool.renderOrder = 3;
scene.add(pool);
// contact shadows: a tight, dark ring right under the base + a wide, soft ambient occlusion
const ao = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({
  map: radial(256, [[0, 'rgba(0,0,0,.6)'], [0.35, 'rgba(0,0,0,.32)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false,
}));
ao.rotation.x = -Math.PI / 2; ao.position.y = 0.005; ao.renderOrder = 4;
scene.add(ao);
const contact = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.MeshBasicMaterial({
  map: radial(256, [[0, 'rgba(0,0,0,.97)'], [0.64, 'rgba(0,0,0,.92)'], [0.74, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false,
}));
contact.rotation.x = -Math.PI / 2; contact.position.y = 0.006; contact.renderOrder = 5;
scene.add(contact);

if (MODE === 'product') { word.visible = false; beam.visible = false; dust.visible = false; bigFlakes.visible = false; }
if (MODE === 'product') { backdrop.visible = false; table.visible = false; reflection.visible = false; pool.visible = false; }

// ===========================================================================
// Božič (XMAS only): baubles and pine branches on the bar, a twinkling garland across the top.
// Scene dressing beside the bottle, never on it.
const xmas = new THREE.Group(); scene.add(xmas);
const xmasRefl = new THREE.Group(); xmasRefl.scale.y = -1; scene.add(xmasRefl);
let xmasUpdate = () => {};
if (XMAS && MODE === 'hero') {
  { // baubles resting on the bar (+ their reflections)
    const red = new THREE.MeshPhysicalMaterial({ color: 0x8e1520, metalness: 0.25, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.6 });
    const gold = new THREE.MeshPhysicalMaterial({ color: 0xd9b46c, metalness: 1, roughness: 0.22, envMapIntensity: 1.8 });
    const champ = new THREE.MeshPhysicalMaterial({ color: 0xe8dcc4, metalness: 0.9, roughness: 0.35, envMapIntensity: 1.5 });
    const capMat2 = new THREE.MeshStandardMaterial({ color: 0xcdb695, metalness: 1, roughness: 0.3 });
    const sphere = new THREE.SphereGeometry(1, 48, 32), capGeo2 = new THREE.CylinderGeometry(0.18, 0.2, 0.22, 20);
    const BAUBLES = [[-3.3, 1.3, 0.72, red], [-4.6, -0.7, 0.5, gold], [3.5, 0.9, 0.86, red], [4.8, 2.1, 0.46, champ], [2.7, 2.7, 0.4, gold], [-2.4, 2.9, 0.36, champ]];
    for (const [x, z, r, m] of BAUBLES) {
      const b = new THREE.Mesh(sphere, m); b.scale.setScalar(r); b.position.set(x, r, z); xmas.add(b);
      const c = new THREE.Mesh(capGeo2, capMat2); c.scale.setScalar(r); c.position.set(x, r * 2 + 0.06 * r, z); c.rotation.z = 0.5; xmas.add(c);
      const rm = new THREE.Mesh(sphere, new THREE.MeshStandardMaterial({ color: m.color, metalness: m.metalness, roughness: 0.3, transparent: true, opacity: 0.3, depthWrite: false }));
      rm.scale.setScalar(r); rm.position.set(x, r, z); rm.renderOrder = 1; xmasRefl.add(rm);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(r * 3.2, r * 3.2), new THREE.MeshBasicMaterial({
        map: radial(128, [[0, 'rgba(0,0,0,.85)'], [0.6, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; sh.position.set(x, 0.007, z); sh.renderOrder = 4; xmas.add(sh);
    }
  }
  const pineBranch = (len, seedBase) => { // a branch: stem + side stems, thousands of instanced needles
    let sd = seedBase; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const group = new THREE.Group();
    const stems = [];
    const main = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(len * 0.35, 0.25, 0.3), new THREE.Vector3(len * 0.7, 0.35, -0.2), new THREE.Vector3(len, 0.3, 0.2)]);
    stems.push([main, 1]);
    for (let k = 0; k < 5; k++) {
      const t0 = 0.18 + k * 0.15, p0 = main.getPoint(t0), side = k % 2 ? 1 : -1, l = len * (0.28 + r() * 0.12);
      stems.push([new THREE.CatmullRomCurve3([p0, p0.clone().add(new THREE.Vector3(l * 0.45, 0.1, side * l * 0.45)), p0.clone().add(new THREE.Vector3(l * 0.8, 0.12, side * l * 0.75))]), 0.7]);
    }
    const bark = new THREE.MeshStandardMaterial({ color: 0x2b1d12, roughness: 0.9 });
    const needleGeo = new THREE.BoxGeometry(0.03, 0.03, 1).translate(0, 0, 0.5);
    const needleMat = new THREE.MeshStandardMaterial({ roughness: 0.65, metalness: 0, envMapIntensity: 0.6 });
    const PER = LITE ? 260 : 520, total = PER * stems.length;
    const needles = new THREE.InstancedMesh(needleGeo, needleMat, total);
    const d = new THREE.Object3D(), col = new THREE.Color(), dir = new THREE.Vector3(), tan = new THREE.Vector3();
    let n = 0;
    for (const [curve, w] of stems) {
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.06 * w, 6), bark));
      for (let i = 0; i < PER; i++) {
        const t = 0.03 + r() * 0.95, p = curve.getPoint(t); curve.getTangent(t, tan);
        dir.set(r() - 0.5, r() * 0.9 - 0.2, r() - 0.5).normalize().addScaledVector(tan, 0.55).normalize();
        d.position.copy(p); d.lookAt(p.clone().add(dir));
        d.scale.set(1, 1, (0.32 + r() * 0.3) * w * (1.1 - t * 0.35)); d.updateMatrix();
        needles.setMatrixAt(n, d.matrix);
        const frost = r() < 0.07; // a few frosted needles
        col.setHSL(0.38 + r() * 0.04, 0.35 + r() * 0.2, frost ? 0.78 : 0.1 + r() * 0.1);
        needles.setColorAt(n++, col);
      }
    }
    group.add(needles);
    return group;
  };
  { // two branches lying on the bar behind the bottle
    const a = pineBranch(8.5, 91); a.position.set(-10.2, 0.12, -3.2); a.rotation.y = 0.32; xmas.add(a);
    const b = pineBranch(7.5, 57); b.position.set(10.4, 0.12, -2.4); b.rotation.y = Math.PI - 0.38; xmas.add(b);
  }
  // garland of warm lights across the top, twinkling
  const GARLAND = 44;
  const garGeo = new THREE.BufferGeometry(), garPos = new Float32Array(GARLAND * 3), garCol = new Float32Array(GARLAND * 3), garBase = [];
  for (let i = 0; i < GARLAND; i++) {
    const u = i / (GARLAND - 1), x = -20 + u * 40, y = 15.4 + 3.2 * Math.pow((x / 20), 2) + Math.sin(u * 40) * 0.05;
    garPos.set([x, y, -9], i * 3);
    garBase.push(i % 5 === 2 ? new THREE.Color(1, 0.35, 0.3) : i % 5 === 4 ? new THREE.Color(1, 0.78, 0.45) : new THREE.Color(1, 0.9, 0.72));
  }
  garGeo.setAttribute('position', new THREE.BufferAttribute(garPos, 3));
  garGeo.setAttribute('color', new THREE.BufferAttribute(garCol, 3));
  const garMat = new THREE.PointsMaterial({ map: dotTex, size: 0.55, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  xmas.add(new THREE.Points(garGeo, garMat));
  xmas.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: GARLAND }, (_, i) => new THREE.Vector3(garPos[i * 3], garPos[i * 3 + 1] + 0.05, -9.05))),
    new THREE.LineBasicMaterial({ color: 0x1a140c })));
  xmasUpdate = (t, k) => {
    for (let i = 0; i < GARLAND; i++) {
      const tw = 0.55 + 0.45 * Math.sin(t * (0.9 + (i % 7) * 0.23) + i * 1.7) ** 2;
      garCol[i * 3] = garBase[i].r * tw; garCol[i * 3 + 1] = garBase[i].g * tw; garCol[i * 3 + 2] = garBase[i].b * tw;
    }
    garGeo.attributes.color.needsUpdate = true;
    garMat.opacity = k;
  };
}

const key = new THREE.DirectionalLight(0xffffff, 0.85); key.position.set(-6, 6, 9); scene.add(key);
const rim = new THREE.DirectionalLight(0xffe2b0, 1.4); rim.position.set(4, 10, -8); scene.add(rim);
if (MODE === 'product') { key.intensity = 0.4; rim.intensity = 1.0; glassMat.envMapIntensity = 0.75; }

// ===========================================================================
// Interaction
// The label front is the hero, so the bottle rests facing the camera and only sways a little.
// A full 360° happens during a gin switch (see `turn`). After a drag it glides back to the front.
const SWAY = reduceMotion ? 0 : 0.36;          // ±~20°
const HOLD = 7;                                 // seconds each gin is shown in the hero showcase
let spin = 0, vel = 0, dragging = false, lastX = 0, lastT = 0, interacted = false;
let mx = 0, my = 0, tx = 0, ty = 0;
stage.addEventListener('pointerdown', e => {
  dragging = true; lastX = e.clientX; lastT = performance.now();
  stage.classList.add('dragging'); stage.setPointerCapture(e.pointerId);
  if (!interacted) { interacted = true; hint && hint.classList.add('gone'); }
  document.dispatchEvent(new CustomEvent('j3:interact'));
});
addEventListener('pointermove', e => {
  mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1;
  if (!dragging) return;
  const now = performance.now(), dx = e.clientX - lastX, dt = Math.max(1, now - lastT) / 1000;
  spin += dx * 0.009;
  vel = THREE.MathUtils.clamp(dx * 0.009 / dt, -9, 9);
  lastX = e.clientX; lastT = now;
});
const endDrag = () => { dragging = false; stage.classList.remove('dragging'); };
stage.addEventListener('pointerup', endDrag);
stage.addEventListener('pointercancel', endDrag);

// ===========================================================================
// Switching bottles: one eased full turn; the bottle changes while its back faces the camera (all have one shape)
const DUR = reduceMotion ? 0.3 : 1.8;
const easeInOut = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const fromTint = new THREE.Color(), toTint = new THREE.Color(ITEMS[current].tint), tintNow = new THREE.Color(ITEMS[current].tint);
let tr = null, turn = 0, turnFrom = 0, turnTo = 0;
const show = id => { for (const k of Object.keys(models)) models[k].visible = mirrors[k].visible = k === id; };
function finishSwitch() { show(current); tintNow.copy(toTint); turn = turnTo; tr = null; spinAcc = 0; }
function selectGin(id) {
  if (!ITEMS[id] || id === current) return;
  if (tr) finishSwitch();
  current = id;
  spinAcc = 0; ginsEl && ginsEl.style.setProperty('--spin', 0);
  fromTint.copy(tintNow); toTint.set(ITEMS[id].tint);
  turnFrom = turn; turnTo = turn + (reduceMotion ? 0 : TAU);
  tr = { t0: performance.now() };
}
document.addEventListener('j3:gin', e => selectGin(e.detail));
function updateSwitch() {
  if (!tr) return 0;
  const p = Math.min(1, (performance.now() - tr.t0) / 1000 / DUR), e = easeInOut(p);
  if (e >= 0.5) show(current);
  tintNow.copy(fromTint).lerp(toTint, e);
  turn = THREE.MathUtils.lerp(turnFrom, turnTo, e);
  if (p >= 1) finishSwitch();
  return 0;
}
const white = new THREE.Color(1, 1, 1);

// ===========================================================================
// Layout
let baseDist = 40;
let resize = function () {
  const w = stage.clientWidth, h = stage.clientHeight, wide = w > 820;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const fill = MODE === 'product' ? 0.8 : wide ? 0.7 : 0.44, cy = MODE === 'product' ? 0.52 : wide ? 0.5 : 0.3;
  baseDist = (BOTTLE_H / fill) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  camera.setViewOffset(w, h, 0, (0.5 - cy) * h, w, h);
  camera.updateProjectionMatrix();
  // keep the big word inside the frame on narrow screens
  const visW = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (baseDist + 6) * camera.aspect;
  const ws = Math.min(1, (visW * 0.94) / 34);
  word.scale.setScalar(ws);
  redrawWord(ws);
};
let composer = null, bloom = null;
if (!LITE && MODE === 'hero') {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.08, 0.2, 1.5);  // a whisper: only the hottest glints
  composer.addPass(bloom);
  composer.addPass(new OutputPass());                                         // tone mapping after bloom
  composer.addPass(new ShaderPass({                                           // dither: hides 8-bit banding in dark gradients
    uniforms: { tDiffuse: { value: null } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() { vec4 c = texture2D(tDiffuse, vUv); float n = (h(gl_FragCoord.xy) + h(gl_FragCoord.yx + 0.17) - 1.0) / 255.0; gl_FragColor = vec4(c.rgb + n, c.a); }`,
  }));
}
const draw = () => (composer ? composer.render() : renderer.render(scene, camera));
const _resize = resize;
resize = function () {
  _resize();
  if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(stage.clientWidth, stage.clientHeight); }
};
new ResizeObserver(() => resize()).observe(stage);
resize();

// ===========================================================================
// Intro + loop
const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
let start = -1, readyFlag = false;
// The intro waits for both: assets loaded (or 4 s, never hang) AND the 18+ gate passed.
let assetsReady = false;
const gateOpen = () => document.documentElement.classList.contains('age-gate');
const begin = () => { if (start < 0 && assetsReady && !gateOpen()) start = performance.now(); };
loaded.then(() => { assetsReady = true; begin(); }); // later (lazy) loads must not restart the intro
setTimeout(() => { assetsReady = true; begin(); }, 4000);
document.addEventListener('j3:age-ok', begin);

let running = true;
new IntersectionObserver(([e]) => {
  running = e.isIntersecting;
  renderer.setAnimationLoop(running ? frame : null);
}).observe(stage);

const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  const it = start < 0 ? 0 : (performance.now() - start) / 1000;
  // product pages: no slow "lights coming up" intro — a quick fade once everything is loaded
  const quick = MODE === 'product';
  const k = reduceMotion || (quick && start >= 0) ? (start < 0 ? 0 : quick ? ease(it / 0.45) : 1) : ease((it - 0.15) / 2.6);
  const kSpin = reduceMotion || quick ? 1 : ease((it - 0.1) / 3.2);
  if (quick && start >= 0 && !stage.dataset.ready) { stage.dataset.ready = '1'; stage.closest('.pdp__main')?.classList.add('is-ready3d'); }

  if (!readyFlag && it > 0.6) { readyFlag = true; document.body.classList.add('is-ready'); }

  const dip = updateSwitch();
  renderer.toneMappingExposure = 0.86 * k * (1 - 0.22 * dip);
  backdropMat.color.copy(white).lerp(tintNow, 0.28).multiplyScalar(k);
  beamMat.color.copy(white).lerp(tintNow, 0.35);
  poolMat.color.copy(white).lerp(tintNow, 0.5);
  if (XMAS) dustMat.color.set(0xfff3e4).lerp(tintNow, 0.12); else dustMat.color.copy(tintNow);
  wordMat.color.setScalar(ease((it - 0.9) / 2.2) * (reduceMotion ? 0 : 1) + (reduceMotion && start >= 0 ? 1 : 0));
  beamMat.opacity = 0.4 * ease((it - 0.3) / 1.8);
  dustMat.opacity = (XMAS ? 0.85 : 0.75) * ease((it - 1.2) / 2);
  bigMat.opacity = 0.2 * ease((it - 1.6) / 2.5);
  poolMat.opacity = k;

  if (!dragging) {
    // coast out of a throw, then glide (critically damped) to the nearest front + a slow sway
    vel *= Math.exp(-dt * 2.4);
    spin += vel * dt;
    const settle = THREE.MathUtils.clamp(1 - Math.abs(vel) / 2.5, 0, 1);
    const front = Math.round(spin / TAU) * TAU + SWAY * Math.sin(t * 0.42);
    spin += (front - spin) * (1 - Math.exp(-dt * 2 * settle));
    // showcase: hold each gin for HOLD seconds, then ask the UI to move on
    if (MODE === 'hero' && kSpin > 0.99 && !tr) {
      spinAcc += dt;
      ginsEl && ginsEl.style.setProperty('--spin', Math.min(1, spinAcc / HOLD).toFixed(3));
      if (spinAcc >= HOLD) { spinAcc = 0; document.dispatchEvent(new CustomEvent('j3:spin-complete')); }
    }
  }
  const rotY = spin + turn - 2.4 * (1 - kSpin);
  bottle.rotation.y = rotY; reflection.rotation.y = rotY;
  // the pour (homepage): tip the bottle by scroll, fade the stage dressing while it pours

  // camera: slow push-in, then gentle parallax with the pointer
  tx += (mx - tx) * 0.04; ty += (my - ty) * 0.04;
  const d = baseDist * (1 + 0.14 * (1 - kSpin));
  camera.position.set(tx * 1.6, 7.0 - ty * 0.8, d);
  camera.lookAt(0, 6.8, 0);

  // dust rises slowly through the beam; at Christmas it is snow: falls slowly, sways, wraps to the top
  const p = dustGeo.attributes.position.array;
  for (let i = 0; i < DUST; i++) {
    if (XMAS) {
      p[i * 3 + 1] -= dt * (0.32 + (dustSeed[i] % 1) * 0.42);
      p[i * 3] += Math.sin(t * 0.5 + dustSeed[i]) * dt * 0.22;
      if (p[i * 3 + 1] < -0.3) p[i * 3 + 1] = 24;
    } else {
      p[i * 3 + 1] += dt * (0.08 + (dustSeed[i] % 1) * 0.12);
      p[i * 3] += Math.sin(t * 0.3 + dustSeed[i]) * dt * 0.05;
      if (p[i * 3 + 1] > 22) p[i * 3 + 1] = 0;
    }
  }
  dustGeo.attributes.position.needsUpdate = true;
  if (XMAS) {
    const bp = bigGeo.attributes.position.array;
    for (let i = 0; i < BIG; i++) {
      bp[i * 3 + 1] -= dt * (0.25 + (bigSeed[i] % 1) * 0.25);
      bp[i * 3] += Math.sin(t * 0.35 + bigSeed[i]) * dt * 0.3;
      if (bp[i * 3 + 1] < -2) bp[i * 3 + 1] = 23;
    }
    bigGeo.attributes.position.needsUpdate = true;
    xmasUpdate(t, ease((it - 0.6) / 2));
  }

  draw();
}
renderer.setAnimationLoop(frame);
