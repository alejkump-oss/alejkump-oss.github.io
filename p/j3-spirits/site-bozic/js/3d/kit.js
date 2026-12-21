// J3 3D kit: Matic's studio (light, glass, capsule, liquid, labels from js/hero.js) as reusable parts.
// 1 unit = 1/15.08 of a 0,7 L bottle's height is NOT used: units follow hero.js (0,7 L gin bottle = 15.08 units tall, ~2 cm per unit).
import * as THREE from 'three';
import { RGBELoader } from '../../vendor/jsm/loaders/RGBELoader.js';
export { THREE };

export function createKit(renderer, scene, onChange = () => {}) {
  const manager = new THREE.LoadingManager();
  const loader = new THREE.TextureLoader(manager);
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const cache = {};
  const root = new URL('../../', import.meta.url);
  // path relative to the site root, e.g. 'assets/labels/x.webp'
  const tex = (path, srgb = true) => cache[path + srgb] || (cache[path + srgb] = (() => {
    const t = loader.load(new URL(path, root).href, onChange);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso; return t;
  })());
  const canvasTex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };

  // ---- studio environment (HDRI + softbox strips, same values as hero.js)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const ready = new Promise(res => {
    const build = hdr => {
      const env = new THREE.Scene();
      if (hdr) { hdr.mapping = THREE.EquirectangularReflectionMapping; env.background = hdr; env.backgroundIntensity = 0.55; env.backgroundRotation.set(0, -0.8, 0); }
      else env.background = new THREE.Color(0x030202);
      const panel = (w, h, color, k, pos) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
        m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m);
      };
      panel(0.8, 16, 0xffffff, 9, [-6.7, 1.5, 1.9]); panel(0.7, 16, 0xfff1dc, 6.5, [6.7, 1.5, 1.9]);
      panel(0.35, 16, 0xffffff, 7, [-5.6, 1.5, -6]); panel(0.35, 16, 0xffffff, 6, [5.6, 1.5, -6]);
      panel(3, 10, 0xcdb695, 1.2, [-5, 0, -7.5]);
      scene.environment = pmrem.fromScene(env, 0.02).texture; scene.environmentIntensity = 0.65;
      hdr && hdr.dispose(); onChange(); res();
    };
    new RGBELoader().load(new URL('vendor/hdr/studio_small_03_1k.hdr', root).href, build, undefined, () => build(null));
  });

  // ---- materials
  const mats = {
    glass: () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.015, transmission: 1, thickness: 4.2, ior: 1.5, dispersion: 0.22,
      attenuationColor: new THREE.Color(0xf1f2ea), attenuationDistance: 11, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.005, envMapIntensity: 0.75 }),
    capBlack: () => new THREE.MeshPhysicalMaterial({ color: 0x232323, roughness: 0.38, sheen: 0.15, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x4a4a4a),
      clearcoat: 0.3, clearcoatRoughness: 0.32, envMapIntensity: 1.1 }),
    capGold: () => new THREE.MeshPhysicalMaterial({ color: 0xb98d45, metalness: 1, roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 1.4 }),
    // coloured, see-through drink: inner wall only (BackSide), lit through the core, deep at the rim. glow 0 = clear drink (mesh hidden)
    liquid: (color, glow) => {
      const m = new THREE.MeshStandardMaterial({ color, emissive: 0xffffff, roughness: 0.12, side: THREE.BackSide, envMapIntensity: 1.25 });
      m.onBeforeCompile = sh => {
        sh.uniforms.uC = { value: new THREE.Color(color) }; sh.uniforms.uG = { value: glow };
        sh.fragmentShader = 'uniform vec3 uC;\nuniform float uG;\n' + sh.fragmentShader
          .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = uC * min(1.0, uG * 3.0);')
          .replace('#include <emissivemap_fragment>', `float jF = pow(abs(dot(normal, normalize(vViewPosition))), 1.6);
            totalEmissiveRadiance = mix(pow(uC, vec3(1.6)) * 0.35, uC * 1.35, jF) * uG; diffuseColor.rgb *= mix(0.3, 1.0, jF);`);
      };
      return m;
    },
    // map = printed colours, mr = ORM-style mask (G roughness, B metalness: gold foil / varnish)
    label: (map, mr) => new THREE.MeshPhysicalMaterial({ map: tex(map), ...(mr ? { metalnessMap: tex(mr, false), roughnessMap: tex(mr, false), metalness: 1, roughness: 1 } : { metalness: 0, roughness: 0.6 }),
      clearcoat: 0.04, clearcoatRoughness: 0.7, envMapIntensity: 0.58 }),
    labelBack: () => new THREE.MeshStandardMaterial({ color: 0x8c877d, roughness: 0.95, side: THREE.BackSide, envMapIntensity: 0.5 }),
  };

  // smooth lathe profile from [radius, height] points
  const profile = (pts, n = 320) => new THREE.CatmullRomCurve3(pts.map(([r, h]) => new THREE.Vector3(r, h, 0)), false, 'centripetal')
    .getPoints(n).map(p => new THREE.Vector2(Math.max(p.x, 0), p.y));
  const radiusFn = prof => { // outer radius at a height
    const b = prof.filter(p => p.x > 0.3).sort((a, c) => a.y - c.y);
    return h => { for (let i = 1; i < b.length; i++) if (h <= b[i].y) { const a = b[i - 1], c = b[i]; return a.x + (c.x - a.x) * ((h - a.y) / (c.y - a.y || 1)); } return b[b.length - 1].x; };
  };
  // label patch wrapped on a round body; arc = label width in units, theta0: 0 front, PI back
  function wrapLabel(rAt, hBot, hTop, arc, theta0, lift) {
    const nx = 72, ny = 90, pos = [], uv = [], idx = [];
    for (let j = 0; j <= ny; j++) { const v = j / ny, h = hBot + (hTop - hBot) * v, r = rAt(h) + lift;
      for (let i = 0; i <= nx; i++) { const u = i / nx, th = theta0 + (u - 0.5) * arc / r; pos.push(r * Math.sin(th), h, r * Math.cos(th)); uv.push(u, v); } }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, c = a + nx + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  return { THREE, tex, canvasTex, mats, profile, radiusFn, wrapLabel, ready, manager, onChange };
}
