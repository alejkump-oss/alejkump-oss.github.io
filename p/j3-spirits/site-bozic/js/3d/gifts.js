// J3 gift packs: "Zanj" and "Za njo" card boxes with a die-cut window and three 100 ml bottles, and the wooden box with the 0,7 L viljamovka.
// Measured on J3's own photos (IMG_5898_1, IMG_5898_11, darilo-01..03). The front print is traced from those photos: triangles are real
// geometry (sharp at any zoom), lettering is one small texture. 1 unit = 21.4 mm, the same scale as the bottles.
import { THREE } from './kit.js';
const mm = 1 / 21.4, A = 'assets/gifts/';
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const add = (g, geo, mat, o = 0) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = o; g.add(m); return m; };
function geom(pos, idx, uv, col) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
const stores = new WeakMap();   // materials shared between the packs of one kit
const shared = (kit, key, make) => { let s = stores.get(kit); if (!s) stores.set(kit, s = {}); return s[key] || (s[key] = make()); };
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }

function paperBump(kit) { // coated card: very fine tooth and a few longer fibres
  return shared(kit, 'paper', () => {
    const t = kit.canvasTex(canvas(256, 256, (x, w, h) => {
      const r = rng(9), im = x.createImageData(w, h);
      for (let i = 0; i < w * h; i++) { const v = 118 + r() * 40; im.data.set([v, v, v, 255], i * 4); }
      x.putImageData(im, 0, 0); x.lineWidth = 0.7;
      for (let i = 0; i < 260; i++) { const a = r() * 6.3, l = 5 + r() * 16, X = r() * w, Y = r() * h; x.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.2)';
        x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a) * l * 0.5 + 2, Y + Math.sin(a) * l * 0.5 - 2, X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); }
    }), false);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.75, 0.75); return t;
  });
}

// =========================================================================== card boxes
// Print units: the flattened front of the photo, 1400 x 1280, y down. 1400 units = 212 mm.
const U = 212 / 1400 * mm, PW = 1400, PH = 1280, X = x => (x - PW / 2) * U, Y = y => (PH - y) * U;
const WIN = { x0: 184, y0: 250, x1: 1220, y1: 1050, r: 64 };
const DEEP = 45 * mm, CARD = 1.2 * mm, FOLD = 1.5 * mm;
// every triangle of the print: [points up 1 / down 0, left, top, width, height, grey on "Zanj", white share on "Za njo", 1 = gold on "Zanj"]
const TRI = [
  [0, 106, 38, 61, 55, 128, .10], [0, 270, 35, 76, 66, 148, .24], [0, 441, 35, 78, 70, 154, .25], [0, 614, 38, 75, 65, 152, .25], [0, 791, 40, 64, 55, 150, .25], [0, 1153, 47, 28, 26, 148, .16], [0, 1332, 51, 14, 12, 146, .10],
  [1, 24, 75, 53, 47, 142, .18], [1, 185, 65, 73, 63, 0, .97, 1], [1, 355, 63, 77, 68, 134, .10], [1, 527, 65, 77, 67, 158, .27], [1, 1079, 77, 50, 44, 152, .20], [1, 1245, 96, 17, 14, 150, .16],
  [0, 23, 188, 54, 47, 146, .22], [0, 186, 184, 71, 63, 161, .30], [0, 355, 183, 78, 68, 0, .97, 1], [0, 530, 186, 72, 65, 140, .23], [0, 706, 189, 62, 54, 164, .34], [0, 1249, 200, 10, 9, 152, .14],
  [1, 102, 216, 68, 59, 0, .97, 1], [1, 285, 212, 46, 38, 161, .29], [1, 458, 214, 43, 36, 165, .33], [1, 631, 218, 39, 32, 165, .33], [1, 809, 227, 27, 23, 163, .29], [1, 987, 238, 14, 12, 160, .26],
  [0, 103, 332, 66, 58, 156, .33], [1, 21, 369, 59, 49, 124, .14], [0, 20, 482, 59, 50, 0, .97, 1], [1, 104, 513, 64, 54, 148, .32], [0, 106, 628, 61, 52, 128, .19], [1, 22, 665, 54, 46, 136, .24],
  [0, 25, 779, 48, 41, 115, .11], [1, 111, 815, 48, 42, 138, .28], [0, 114, 928, 42, 37, 121, .18], [1, 29, 968, 38, 34, 133, .16],
  [0, 31, 1078, 34, 31, 0, .92, 1], [0, 206, 1078, 29, 26, 150, .17], [0, 382, 1078, 22, 20, 159, .25], [0, 556, 1080, 15, 12, 150, .24], [0, 732, 1081, 6, 6, 140, .22],
  [1, 120, 1120, 29, 26, 130, .16], [1, 294, 1123, 24, 21, 0, .92, 1], [1, 471, 1126, 14, 13, 162, .22], [1, 646, 1130, 7, 6, 140, .22],
  [0, 122, 1229, 24, 21, 0, .92, 1], [0, 298, 1230, 15, 14, 141, .13], [0, 473, 1231, 9, 8, 138, .14], [1, 46, 1274, 7, 6, 120, .12],
];
const BOX = {
  zanj: { card: 0x191e23, edge: 0x676c6e, tint: t => new THREE.Color(`rgb(${t[5] - 12},${t[5] - 11},${t[5] - 11})`), print: 'zanj', gold: true, bottles: ['medeni', 'pelinkovec', 'viljamovka'] },
  zanjo: { card: 0xe79fdb, edge: 0xb98fb2, tint: t => new THREE.Color(0xe79fdb).lerp(new THREE.Color(0xffffff), t[6]), print: 'zanjo', gold: false, bottles: ['azure', 'ruby', 'amber'] },
};
const SPOTS = [320, 697, 1072];      // bottle centres under the window

const winLine = (off, n = 14) => { // window outline, counter-clockwise from outside in; off > 0 = larger window
  const x0 = X(WIN.x0) - off, x1 = X(WIN.x1) + off, y1 = Y(WIN.y0) + off, y0 = Y(WIN.y1) - off, r = WIN.r * U + off, p = [];
  [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([cx, cy, q]) => { for (let i = 0; i <= n; i++) { const a = (q + i / n) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } });
  return p;
};
const sheet = (off, z, flip) => { // the front card with its window
  const s = new THREE.Shape([[X(0), FOLD], [X(PW), FOLD], [X(PW), Y(0) - FOLD], [X(0), Y(0) - FOLD]].map(p => new THREE.Vector2(...p)));
  s.holes.push(new THREE.Path(winLine(off).map(p => new THREE.Vector2(...p)))); const g = new THREE.ShapeGeometry(s); g.translate(0, 0, z);
  if (flip) { const i = g.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; g.computeVertexNormals(); } return g;
};
// open or closed profile swept along x (axis 'x': points are [z, y]) or along y (axis 'y': points are [x, z]); shade = brightness per point
function sweep(pts, a, b, axis, { closed = false, shade, skew } = {}) {
  const pos = [], uv = [], col = [], idx = [], n = pts.length, m = closed ? n : n - 1; let run = 0;
  for (let i = 0; i < n + (closed ? 1 : 0); i++) {
    const [p, q] = pts[i % n], k = shade ? shade[i % n] : 1, e = skew ? skew[i % n] : 0; if (i) run += Math.hypot(p - pts[i - 1][0], q - pts[i - 1][1]);
    [a - e, b + e].forEach(t => { pos.push(...(axis === 'x' ? [t, q, p] : [p, t, q])); uv.push(t, run); col.push(k, k, k); });
  }
  for (let i = 0; i < m; i++) { const j = i * 2; idx.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); }
  return geom(pos, idx, uv, col);
}
const arc = (cx, cy, r, a0, a1, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

function insertCard(kit) { // dark board inside, cut around the bottles; the shadow of the front card is painted in
  return shared(kit, 'insert', () => {
    const c = canvas(700, 640, (x, w, h) => {
      x.fillStyle = '#3d3732'; x.fillRect(0, 0, w, h);
      const r = rng(21); for (let i = 0; i < 26000; i++) { x.fillStyle = r() > 0.5 ? 'rgba(255,236,214,.045)' : 'rgba(0,0,0,.10)'; x.fillRect(r() * w, r() * h, 1 + r() * 2.4, 1); }
      const k = (x0, y0, x1, y1, a) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.35, `rgba(0,0,0,${a * 0.45})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); };
      k(0, 120, 0, 230, 0.95); k(88, 0, 170, 0, 0.92); k(615, 0, 540, 0, 0.8); k(0, 530, 0, 450, 0.85);
      x.filter = 'blur(7px)'; x.fillStyle = 'rgba(0,0,0,.62)';      // contact shadow along the cut-outs
      SPOTS.forEach(s => { x.fillRect(s / 2 - 66, 258, 132, 330); x.fillRect(s / 2 - 40, 100, 80, 170); }); x.filter = 'none';
    });
    return new THREE.MeshStandardMaterial({ map: kit.canvasTex(c), roughness: 0.96, envMapIntensity: 0.75, side: THREE.DoubleSide });
  });
}

async function cardBox(id, kit) {
  const o = BOX[id], g = new THREE.Group(), H = Y(0), bump = paperBump(kit);
  const card = new THREE.MeshPhysicalMaterial({ color: o.card, roughness: 0.56, bumpMap: bump, bumpScale: 0.35, sheen: 0.12, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 0.85, vertexColors: true, emissive: o.card, emissiveIntensity: 0.1 });
  const face = card.clone(); face.vertexColors = false; face.bumpMap = bump;
  const dark = new THREE.MeshStandardMaterial({ color: 0x0b0a0a, roughness: 1, envMapIntensity: 0.25, side: THREE.DoubleSide });
  const cut = new THREE.MeshStandardMaterial({ color: o.edge, roughness: 0.9, envMapIntensity: 0.7, side: THREE.DoubleSide });

  // front card, the die-cut edge of the window, inside of the card
  const b = 0.22 * mm; add(g, sheet(b, 0), face); add(g, sheet(0, -CARD, true), dark);
  { const rows = [[b, 0], [b * 0.35, -b * 0.3], [0, -b], [0, -CARD]].map(([f, z]) => winLine(f).map(p => [...p, z])), n = rows[0].length, pos = [], idx = [];
    rows.forEach(r => r.forEach(p => pos.push(...p)));
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, c = j * n + (i + 1) % n; idx.push(a, a + n, c, c, a + n, c + n); }
    add(g, geom(pos, idx), cut); }
  // top, back and bottom: one card folded around, soft folds
  { const F = FOLD, p = [...arc(-F, H - F, F, 0, Math.PI / 2), ...arc(-DEEP + F, H - F, F, Math.PI / 2, Math.PI), ...arc(-DEEP + F, F, F, Math.PI, Math.PI * 1.5), ...arc(-F, F, F, Math.PI * 1.5, Math.PI * 2)];
    add(g, sweep(p, X(0), X(PW), 'x').scale(1, 1, 1), card).material.side = THREE.DoubleSide; }
  // left and right: the front rolls into a narrow slot, next to it the folded side wall with its slanted lip
  for (const s of [-1, 1]) {
    const e = X(s < 0 ? 0 : PW), q = (x, z) => [e + s * x * mm, z * mm], turn = l => s < 0 ? l : l.slice().reverse();
    const roll = [q(0, 0), q(0.55, -0.12), q(0.95, -0.5), q(1.1, -1.1), q(1.1, -7.5)];
    const lip = [q(1.9, -7.5), q(2.5, -1.7), q(2.75, -1.0), q(3.2, -0.72), q(3.75, -0.85), q(4.2, -1.2), q(7.0, -4.4), q(6.9, -4.95), q(4.3, -2.6), q(4.0, -3.4)];
    const m = add(g, sweep(turn(roll), FOLD * 0.7, H - FOLD * 0.7, 'y', { shade: turn([1, 0.8, 0.5, 0.25, 0.03]) }), card);
    add(g, sweep(turn(lip), 1.3 * mm, H - 1.3 * mm, 'y', { shade: turn([0.02, 0.4, 0.7, 0.95, 1, 1, 1, 1, 0.5, 0.35]), skew: turn([0, 0, 0, 0, 0, 0.1, 1.2, 1.2, 0.1, 0].map(v => v * mm)) }), card);
    m.material.side = THREE.DoubleSide;
    // slot floor and the side wall behind it
    const wall = [q(-0.2, -7.5), q(4.0, -7.5), q(4.0, -7.55), q(4.0, -13), q(4.0, -45 + 1.2), q(4.0, -45 + 1), q(3.6, -45 + 0.2), q(3, -45), q(-0.2, -45)];
    add(g, sweep(turn(wall), 0.6 * mm, H - 0.6 * mm, 'y', { shade: turn([0.02, 0.05, 0.6, 1, 1, 1, 1, 1, 1]) }), card);
    const up = [q(4.0, -3.2), q(4.0, -7.6)]; add(g, sweep(turn(up), 0.6 * mm, H - 0.6 * mm, 'y', { shade: turn([0.35, 0.9]) }), card);
    for (const y of [0.6 * mm, H - 0.6 * mm]) { const c = add(g, new THREE.PlaneGeometry(4.2 * mm, (45 - 7.5) * mm), face); c.rotation.x = y > 1 ? -Math.PI / 2 : Math.PI / 2; c.position.set(e + s * 1.9 * mm, y, -26.25 * mm); }
  }
  // dark inside
  { const m = add(g, new THREE.BoxGeometry(PW * U - 0.02, H - 2 * CARD, DEEP - 2 * CARD), shared(kit, 'inside', () => new THREE.MeshStandardMaterial({ color: 0x100e0d, roughness: 1, side: THREE.BackSide, envMapIntensity: 0.2 }))); m.position.set(0, H / 2, -DEEP / 2); }

  // insert board with bottle-shaped cut-outs, bent back above the shoulders
  const base = Y(1098), zi = -13 * mm, top = Y(287), ins = insertCard(kit), half = [[19.7, 0], [19.7, 89], [19.2, 93], [17.4, 97], [14.6, 100.5], [12.4, 104], [11.4, 108], [11.0, 113]];
  const uvFront = geo => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (PW * U) + 0.5, p.getY(i) / H); return geo; };
  { const s = new THREE.Shape(), lo = Y(1200); s.moveTo(X(60), top); s.lineTo(X(60), lo); s.lineTo(X(PW - 60), lo); s.lineTo(X(PW - 60), top);
    [...SPOTS].reverse().forEach(c => { const cx = X(c), L = half.map(([w, y]) => [w * mm, base + y * mm]);
      s.lineTo(cx + L[7][0], top); for (let i = 7; i >= 0; i--) s.lineTo(cx + L[i][0], L[i][1]); for (let i = 0; i < 8; i++) s.lineTo(cx - L[i][0], L[i][1]); s.lineTo(cx - L[7][0], top); });
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.8 * mm, bevelEnabled: false }); uvFront(geo); geo.translate(0, 0, zi); add(g, geo, ins);
    const xs = [60, ...SPOTS.flatMap(c => [c - 86, c + 86]), PW - 60];   // the tabs between the capsules
    for (let i = 0; i < xs.length; i += 2) { const h = 14 * mm, t = uvFront(new THREE.PlaneGeometry((xs[i + 1] - xs[i]) * U, h).translate((X(xs[i]) + X(xs[i + 1])) / 2, top + h / 2, 0));
      const p = t.attributes.position; for (let k = 0; k < p.count; k++) { const d = p.getY(k) - top; p.setY(k, top + d * 0.75); p.setZ(k, zi + 0.8 * mm - d * 0.66); } t.computeVertexNormals(); add(g, t, ins); } }

  // print: triangles as geometry, lettering as one texture
  { const flat = { pos: [], idx: [], col: [] }, gold = { pos: [], idx: [], col: [] };
    for (const t of TRI) { const [up, x, y, w, h] = t, to = t[7] && o.gold ? gold : flat, n = to.pos.length / 3, c = o.tint(t), z = 0.0025;
      to.pos.push(...(up ? [X(x), Y(y + h), z, X(x + w), Y(y + h), z, X(x + w / 2), Y(y), z] : [X(x), Y(y), z, X(x + w / 2), Y(y + h), z, X(x + w), Y(y), z])); to.idx.push(n, n + 1, n + 2);
      for (let i = n; i < n + 3; i++) { const y1 = FOLD - to.pos[i * 3 + 1]; if (y1 > 0) to.pos[i * 3 + 2] -= FOLD - Math.sqrt(Math.max(0, FOLD * FOLD - y1 * y1)); }   // print that runs over the bottom fold
      for (let i = 0; i < 3; i++) to.col.push(c.r, c.g, c.b); }
    const off = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
    add(g, geom(flat.pos, flat.idx, null, flat.col), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, envMapIntensity: 0.85, ...off }));
    if (o.gold) add(g, geom(gold.pos, gold.idx), new THREE.MeshPhysicalMaterial({ color: 0xe3c566, metalness: 0.55, roughness: 0.42, envMapIntensity: 1.25, ...off }));
    const map = kit.tex(A + o.print + '-print.webp'), mr = o.gold ? kit.tex(A + o.print + '-print-mr.webp', false) : null;
    const ink = new THREE.MeshStandardMaterial({ map, color: 0xfffaf4, transparent: true, depthWrite: false, roughness: o.gold ? 1 : 0.6, metalness: mr ? 1 : 0, metalnessMap: mr, roughnessMap: mr, envMapIntensity: 0.9, ...off });
    for (const [ax0, ay0, ax1, ay1, k, px, py, ox, oy] of [[0, 0, 1024, 428, 2.12, 690, 20, 4, 4], [0, 430, 1024, 536, 1.88, 425, 1076, 4, 430], [0, 540, 1024, 700, 4.2, 590, 1196, 4, 540]]) {
      const x0 = X(px + (ax0 - ox) / k), x1 = X(px + (ax1 - ox) / k), y0 = Y(py + (ay1 - oy) / k), y1 = Y(py + (ay0 - oy) / k), z = 0.004, u = [ax0 / 1024, ax1 / 1024], v = [1 - ay1 / 768, 1 - ay0 / 768];
      add(g, geom([x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z], [0, 1, 2, 0, 2, 3], [u[0], v[0], u[1], v[0], u[1], v[1], u[0], v[1]]), ink, 3); } }

  const { buildSmall, SMALL_SIZE } = await import('./small.js');
  const list = await Promise.all(o.bottles.map(k => buildSmall(k, kit, { cheap: true })));
  list.forEach((m, i) => { m.position.set(X(SPOTS[i]), base, -CARD - 1.6 * mm - SMALL_SIZE.d / 2); g.add(m); });
  // the card throws a soft shadow onto the glass right behind the window
  { const m = add(g, new THREE.PlaneGeometry(1100 * U, 860 * U), shared(kit, 'shade', () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: kit.canvasTex(canvas(550, 430, (x, w, h) => {
      const k = (x0, y0, x1, y1, a) => { const q = x.createLinearGradient(x0, y0, x1, y1); [[0, a], [0.3, a * 0.62], [0.65, a * 0.2], [1, 0]].forEach(([t, v]) => q.addColorStop(t, `rgba(4,5,8,${v})`)); x.fillStyle = q; x.fillRect(0, 0, w, h); };
      k(0, 14, 0, 128, 0.85); k(12, 0, 74, 0, 0.7); k(w - 12, 0, w - 58, 0, 0.6); k(0, h - 14, 0, h - 52, 0.45); })) })), 1);
    m.position.set(X(702), Y(650), -CARD - 0.6 * mm); }
  g.children.forEach(c => { c.position.z += DEEP / 2; });
  const out = new THREE.Group(); out.add(g); Object.assign(out.userData, { turn: -0.34, tilt: 0.1 }); return out;
}

// =========================================================================== wooden box
const LEN = 356, WID = 112, HIG = 100, TK = 10;   // mm
// board: closed profile [z, y, shade, face] in mm swept along x from a to b; face 0 = print side, 1 = plain wood; ends get their own texture
function board(profile, a, b, mats, { uv0, endUV } = {}) {
  const g = new THREE.Group(), n = profile.length, sets = [{ pos: [], uv: [], col: [], idx: [] }, { pos: [], uv: [], col: [], idx: [] }]; let run = 0;
  for (let i = 0; i < n; i++) {
    const [z0, y0, k0, f = 1] = profile[i], [z1, y1, k1] = profile[(i + 1) % n], s = sets[f], w = Math.hypot(z1 - z0, y1 - y0), m = s.pos.length / 3;
    [[a, z0, y0, k0, run], [b, z0, y0, k0, run], [b, z1, y1, k1, run + w], [a, z1, y1, k1, run + w]].forEach(([x, z, y, k, r]) => { s.pos.push(x * mm, y * mm, z * mm); s.col.push(k, k, k);
      s.uv.push(...(uv0 ? uv0(x, y, z, f, r) : [x / LEN + 0.5, f ? r / 100 : y / HIG])); });
    s.idx.push(m, m + 1, m + 2, m, m + 2, m + 3); run += w;
  }
  sets.forEach((s, f) => { if (s.idx.length) add(g, geom(s.pos, s.idx, s.uv, s.col), mats[f]); });
  const sh = new THREE.Shape(profile.map(p => new THREE.Vector2(p[0] * mm, p[1] * mm)));
  for (const x of [a, b]) { const e = new THREE.ShapeGeometry(sh), p = e.attributes.position, uv = e.attributes.uv, i = e.index.array;
    for (let k = 0; k < p.count; k++) { const z = p.getX(k), y = p.getY(k); uv.setXY(k, ...endUV(z / mm, y / mm, x)); p.setXYZ(k, x * mm, y, z); }
    if (x === b) for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]];
    e.setAttribute('color', new THREE.Float32BufferAttribute(new Array(p.count * 3).fill(1), 3)); e.computeVertexNormals(); add(g, e, mats[2]); }
  return g;
}
const blob = (kit, w, d, a) => { // soft contact shadow under a part
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * mm, d * mm), shared(kit, 'blob' + a, () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: kit.canvasTex(canvas(256, 128, (x, W, H) => {
    x.filter = 'blur(9px)'; x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(26, 22, W - 52, H - 44); })) })));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.012; return m;
};

async function woodBox(kit) {
  const g = new THREE.Group(), wood = (map, extra = {}) => new THREE.MeshPhysicalMaterial({ map: kit.tex(A + map + '.webp'), color: 0xf4e3cd, vertexColors: true, roughness: 0.68, sheen: 0.1, sheenColor: new THREE.Color(0xfff0d8), envMapIntensity: 0.9, side: THREE.DoubleSide, ...extra });
  const front = wood('les-spredaj', { normalMap: kit.tex(A + 'les-spredaj-n.webp', false), normalScale: new THREE.Vector2(1, 1) }), back = wood('les-zadaj'), side = wood('les-stranica'), top = wood('les-pokrov'), end = wood('les-celo');
  for (const m of [back, top]) { m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; }
  const W2 = WID / 2, c = 0.7, half = [];
  // long walls: rounded outer edges, groove for the lid along the inside; s = 1 front, -1 back
  for (const s of [1, -1]) {
    const o = W2, i = W2 - TK, p = [[o - c, 0, 1], [o, c, 1, 0], [o, HIG - c, 1], [o - c, HIG, 1], [i + c, HIG, 1], [i, HIG - c, 1], [i, 94.5, .9], [i + 4.5, 94.5, .3], [i + 4.5, 88.5, .35], [i, 88.5, .92], [i, 60, .78], [i, 0, .22]];
    const w = board(p, -LEN / 2, LEN / 2, [s > 0 ? front : back, back, side], { endUV: (z, y, x) => [(x > 0 ? -z * s : z * s) / WID + 0.5, y / HIG] });
    if (s < 0) { w.scale.z = -1; } half.push(w); g.add(w);
  }
  // end walls between them; the left one is lower, that is where the lid slides in
  const I = W2 - TK;
  for (const s of [1, -1]) {
    const h = s > 0 ? HIG : 87.5, o = LEN / 2, p = [[o - 0.1, 0, 1, 0], [o - 0.1, h - c, 1], [o - c, h, 1], [o - TK + c, h, 1], [o - TK, h - c, 1], [o - TK, 60, .8], [o - TK, 0, .22]];
    const w = board(p, -I, I, [side, back, end], { uv0: (x, y, z, f, r) => f ? [x / LEN + 0.3, r / 100 + 0.35] : [-x / WID * 1 + 0.5, y / HIG], endUV: (z, y) => [z / 40, y / 40] });
    w.rotation.y = s * Math.PI / 2; g.add(w);
  }
  { const f = new THREE.Group(), p = [[-I, 1, .5], [I, 1, .5], [I, 8, .42], [-I, 8, .42]]; f.add(board(p, -LEN / 2 + TK, LEN / 2 - TK, [top, top, end], { endUV: (z, y) => [z / 40, y / 40] })); g.add(f); }

  // the 0,7 L bottle, lying in the wool with the neck resting on the low end wall, as on J3's photo
  const { buildRound } = await import('./round.js'), bottle = await buildRound('viljamovka', kit);
  bottle.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(bottle), BL = bb.max.y, slope = THREE.MathUtils.degToRad(13);
  const hold = new THREE.Group(); hold.add(bottle);
  hold.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2 - slope).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.72));
  const foot = new THREE.Vector3(104 * mm, 43 * mm, 0); hold.position.copy(foot); g.add(hold);
  const dir = new THREE.Vector3(-Math.cos(slope), Math.sin(slope), 0), Rmax = Math.min(bb.max.x, 1.9);
  const radius = t => t < 0 || t > BL ? 0 : t < 11.4 ? 1.53 + (Rmax - 1.53) * Math.pow(t / 11.4, 2.2) : t < 12 ? Rmax - (Rmax - 0.95) * (t - 11.4) / 0.6 : 0.95;

  // wood wool: every strand its own curled ribbon, kept inside the walls and outside the glass
  { const r = rng(4711), pos = [], idx = [], col = [], N = 960, S = 20, v = new THREE.Vector3(), T = new THREE.Vector3(), nrm = new THREE.Vector3(), cr = new THREE.Vector3(), base = new THREE.Color(0xf0d3a0), tone = new THREE.Color();
    const xl = (LEN / 2 - TK) * mm - 0.05, zl = I * mm - 0.05, fl = 8.5 * mm;
    for (let k = 0; k < N; k++) {
      const loose = k >= N - 6, x0 = r() < 0.4 ? xl * (0.55 + 0.42 * r()) : (r() * 2 - 1) * xl; // most of it shows at the foot
      v.set(x0, fl + (loose ? 66 * mm : r() * 62 * mm), (r() * 2 - 1) * zl);
      let yaw = r() * 6.28, pit = loose ? 0.9 : (r() - 0.5) * 0.7, wy = (r() - 0.5) * 0.7, wp = 0, tw = r() * 6.28; const step = (loose ? 0.17 : 0.16 + r() * 0.09), wide = (0.8 + r() * 0.9) * mm, bend = 0.05 + r() * 0.17;
      const P = [];
      for (let i = 0; i <= S; i++) { P.push(v.clone()); wy = wy * 0.93 + (r() - 0.5) * bend * 2.2; wp = wp * 0.85 + (r() - 0.5) * bend; yaw += wy; pit = pit * (loose ? 0.98 : 0.9) + wp;
        T.set(Math.cos(yaw) * Math.cos(pit), Math.sin(pit), Math.sin(yaw) * Math.cos(pit)); v.addScaledVector(T, step); }
      for (const p of P) {
        for (let q = 0; q < 2; q++) { // out of the bottle, then back inside the walls
          const d = p.clone().sub(foot), t = d.dot(dir), R = radius(t); if (R) { d.addScaledVector(dir, -t); const l = d.length() || 1e-3; if (l < R + 0.05) p.addScaledVector(d, (R + 0.05 + r() * 0.05 - l) / l); }
          const over = p.y > HIG * mm; if (!over) { p.x = Math.min(xl, Math.max(-xl, p.x)); p.z = Math.min(zl, Math.max(-zl, p.z)); } p.y = Math.max(fl, loose ? p.y : Math.min(p.y, 97 * mm)); }
      }
      for (let q = 0; q < 2; q++) for (let i = 1; i < S; i++) P[i].lerp(cr.copy(P[i - 1]).add(P[i + 1]).multiplyScalar(0.5), 0.5);   // ease the kinks
      tone.copy(base).multiplyScalar(0.72 + r() * 0.36); const m = pos.length / 3;
      for (let i = 0; i <= S; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(S, i + 1)]; T.subVectors(b, a).normalize(); tw += 0.10; nrm.set(Math.sin(tw) * 0.8, 1, Math.cos(tw) * 0.8); cr.crossVectors(T, nrm).normalize().multiplyScalar(wide / 2);
        const depth = 0.32 + 0.68 * Math.min(1, Math.max(0, (P[i].y - fl) / (66 * mm)));
        for (const s of [-1, 1]) { pos.push(P[i].x + cr.x * s, P[i].y + cr.y * s, P[i].z + cr.z * s); col.push(tone.r * depth, tone.g * depth, tone.b * depth); }
        if (i < S) { const j = m + i * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } }
    }
    add(g, geom(pos, idx, null, col), new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide, envMapIntensity: 1.05, sheen: 0.25, sheenColor: new THREE.Color(0xfff3cf) })); }

  // the sliding lid, taken off and laid in front: tongues on both long edges, finger groove across one end
  { const lid = new THREE.Group(), prof = y => [[-50, 0, .8], [50, 0, .8], [50, 5.2, 1], [45.8, 5.2, .8], [45.8, y - 0.5, 1], [45.3, y, 1], [-45.3, y, 1], [-45.8, y - 0.5, 1], [-45.8, 5.2, .8], [-50, 5.2, 1]];
    const opt = { uv0: (x, y, z) => [x / LEN + 0.5, z / 100 + 0.5 + (y < 1 ? 0.3 : 0)], endUV: (z, y) => [z / 40, y / 40] }, L2 = 172, gr = -L2 + 17;
    lid.add(board(prof(9.5), -L2, gr, [top, top, end], opt), board(prof(6.2).map(p => p[1] > 6 ? [p[0], p[1], 0.62] : p), gr, gr + 8, [top, top, end], opt), board(prof(9.5), gr + 8, L2, [top, top, end], opt));
    const sh = blob(kit, 400, 150, 0.8); lid.add(sh); lid.position.set(6 * mm, 0, (W2 + 14 + 50) * mm); lid.rotation.y = 0.055; g.add(lid); }
  g.add(blob(kit, LEN * 1.16, WID * 1.5, 0.85));
  const shift = -37 * mm; g.children.forEach(o => { o.position.z += shift; });
  const out = new THREE.Group(); out.add(g); Object.assign(out.userData, { turn: 0.3, tilt: 0.74 }); return out;
}

export const buildGift = (id, kit) => id === 'skatla' ? woodBox(kit) : cardBox(id, kit);
