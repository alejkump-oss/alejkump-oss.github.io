// One 3D product view: mountViewer(stage, sku) -> { set(sku), dispose() }. Drag turns the model; renders only when something changes.
import { THREE, createKit } from './kit.js';
import { MODELS } from './models.js';
export const has3D = sku => !!MODELS[sku];

export function mountViewer(stage, sku, { turn = -0.2, tilt = 0.06, fill = 0.8, dpr, onReady = () => {}, onError = () => {} } = {}) {
  const lite = matchMedia('(pointer: coarse)').matches || innerWidth <= 820, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!dpr });
  renderer.setPixelRatio(dpr || Math.min(devicePixelRatio, lite ? 1.5 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1; renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 300);
  // opaque studio backdrop: clear glass needs something to refract (a transparent canvas turns glass grey)
  { const b = document.createElement('canvas'); b.width = b.height = 512; const x = b.getContext('2d'), r = x.createRadialGradient(256, 235, 10, 256, 256, 330);
    (stage.dataset.bg === 'light' ? [[0, '#ffffff'], [1, '#e6e2da']] : [[0, '#8f8371'], [0.3, '#5a5145'], [0.62, '#262119'], [1, '#0c0b0a']]).forEach(k => r.addColorStop(...k));
    x.fillStyle = r; x.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(b); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
  const key = new THREE.DirectionalLight(0xffffff, 0.4); key.position.set(-6, 6, 9);
  const rim = new THREE.DirectionalLight(0xffe2b0, 1.0); rim.position.set(4, 10, -8); scene.add(key, rim);
  let dirty = 30, alive = true, visible = true, model = null, token = 0, box = null;
  const poke = () => { dirty = Math.max(dirty, 4); };
  const kit = createKit(renderer, scene, poke);
  const pivot = new THREE.Group(); scene.add(pivot);
  // soft contact shadow, sized to the model's footprint
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  [[0, 'rgba(0,0,0,.85)'], [0.55, 'rgba(0,0,0,.6)'], [0.75, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,0)']].forEach(s => gr.addColorStop(...s)); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.005; pivot.add(shadow);

  let yaw = turn, vel = 0, pitch = tilt, drag = null;
  function frame() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    if (box) {
      const s = box.getSize(new THREE.Vector3()), tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), wide = Math.hypot(s.x, s.z) * 0.96;
      const need = Math.max(s.y / fill, wide / 0.88 / camera.aspect), d = need / (2 * tan) + s.z / 2, cy = s.y / 2;
      camera.position.set(0, cy + Math.sin(pitch) * d, Math.cos(pitch) * d); camera.lookAt(0, cy, 0);
    }
    camera.updateProjectionMatrix(); poke();
  }
  async function set(next) {
    const my = ++token;
    try {
      const m = await MODELS[next](kit); if (my !== token || !alive) return;
      await kit.ready;
      if (model) { pivot.remove(model); model.traverse(o => { o.geometry && o.geometry.dispose(); }); }
      model = m; pivot.add(m); box = new THREE.Box3().setFromObject(m);
      const s = box.getSize(new THREE.Vector3()); shadow.scale.set(s.x * 1.55, s.z * 1.55, 1);
      if (m.userData.tilt != null) pitch = m.userData.tilt; if (m.userData.turn != null && !drag) yaw = m.userData.turn;
      frame(); dirty = 30; stage.dataset.sku = next; onReady(next);
    } catch (e) { console.error('3D', next, e); if (my === token) onError(e); }
  }
  const el = renderer.domElement; el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, t: performance.now() }; vel = 0; el.setPointerCapture(e.pointerId); stage.classList.add('dragging'); });
  el.addEventListener('pointermove', e => { if (!drag) return; const now = performance.now(), dx = e.clientX - drag.x; yaw += dx * 0.009; vel = dx * 0.009 / Math.max(1, now - drag.t) * 16; drag = { x: e.clientX, t: now }; poke(); });
  const end = () => { drag = null; stage.classList.remove('dragging'); poke(); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  const ro = new ResizeObserver(frame); ro.observe(stage);
  const io = new IntersectionObserver(en => { visible = en[0].isIntersecting; poke(); }); io.observe(stage);
  let last = 0, slow = 16, ratio = renderer.getPixelRatio();
  (function loop() {
    if (!alive) return; requestAnimationFrame(loop);
    if (!drag && Math.abs(vel) > 0.0003 && !calm) { yaw += vel; vel *= 0.94; poke(); }
    if (!visible || document.hidden || dirty <= 0 || !model) return;
    // slow phone: when continuous frames take too long, draw fewer pixels instead of stuttering
    const now = performance.now(), gap = now - last; last = now;
    if (!dpr && gap < 400) { slow = slow * 0.85 + gap * 0.15; if (slow > 42 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.8); slow = 20; renderer.setPixelRatio(ratio); frame(); } }
    dirty--; pivot.rotation.y = yaw; renderer.render(scene, camera);
  })();
  set(sku);
  return { set, kit, scene, camera, renderer, turnTo: (y, p) => { yaw = y; if (p != null) pitch = p; frame(); }, step: d => { yaw += d; poke(); },
    dispose() { alive = false; ro.disconnect(); io.disconnect(); renderer.dispose(); el.remove(); } };
}
