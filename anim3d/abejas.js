// Episodio: las abejas se pasan la dirección de las flores bailando (canal En 60 Segundos).
// Decorados uno al lado del otro en x: CAMPO con flores, Sol y la colmena (0), PANAL en corte (40: la danza del
// meneo, el ángulo, el mapa y el cronómetro) y el JARDÍN de Karl von Frisch (80: libreta, platito con agua
// azucarada sobre una tarjeta azul, colmena de vidrio y la medalla).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('abejas');
const { scene, c, at, END, sfx, tag, BIG } = k;
const CX = 40, GX = 80;
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const v3 = () => new THREE.Vector3();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- tiempos ----------
// frases: 0 gancho (baila / salen derecho a las flores), 1 "no baila por diversión, esconde un dato", 2 "un científico",
// 3 la exploradora encontró flores, 4 carrera + ocho, 5 el ángulo (impacto en 6), 6 duración = distancia, 7 Karl, 8 mapa
const baila1T = at('baila'), salenT = at('salen', c[0]), derT = at('derecho', c[0]), flor0T = at('flores', salenT);
const datoT = at('dato', c[1]), cadaT = at('cada', c[1]), cientT = at('cientifico', c[2]), siguenT = salenT - 0.7;
const exploT = at('exploradora', c[3]), encT = at('encontro', c[3]), flor1T = at('flores', encT), vuelveT = at('ahora', c[3]), meneoT = at('meneo', c[3]);
const colmT = Math.max(vuelveT + 0.9, meneoT - 0.4), danzaT = at('danza', c[3]);
const carreraT = at('carrera', c[4]), sacT = at('sacudiendo', c[4]), vueltaT = at('vuelta', c[4]), ochoT = at('ocho', c[4]);
const angT = at('angulo', c[5]), vertT = at('vertical', c[5]), ang2T = at('es', vertT), florT = at('flores', c[5]), solT = at('sol', c[5]);
const duraT = at('dura', c[6]), lejosT = at('lejos', c[6]), casiT = at('casi', c[6]), kmT = at('kilometro', c[6]);
const karlT = at('karl', c[7]), milT = at('mil', c[7]), premioT = at('premio', c[7]), nobelT = at('nobel', c[7]);
const mapaT = at('mapa', c[8]), baileT = at('baile', c[8]);
const CUT1 = salenT - 0.25, CUT2 = c[1], CUT3 = c[2], CUT4 = c[3], CUT5 = c[4];   // cortes de lugar
const inField = t => (t >= CUT1 && t < CUT2) || (t >= CUT4 && t < CUT5), inGarden = t => (t >= CUT3 && t < CUT4) || t >= c[7];

// ---------- piezas ----------
function ball(parent, color, r, x, y, z, w = 0.012, seg = 20) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), color.isMaterial ? color : flat(color));
  m.position.set(x, y, z); m.castShadow = true;
  if (w) { const h = new THREE.Mesh(m.geometry, HULL); h.scale.setScalar((r + w) / r); m.add(h); }
  parent.add(m); return m;
}
function ell(parent, color, a, b, cc, x, y, z, w = 0.014) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 14), color.isMaterial ? color : flat(color));
  m.scale.set(a, b, cc); m.position.set(x, y, z); m.castShadow = true;
  if (w) { const h = new THREE.Mesh(m.geometry, HULL); h.scale.set((a + w) / a, (b + w) / b, (cc + w) / cc); m.add(h); }
  parent.add(m); return m;
}
const Yax = new THREE.Vector3(0, 1, 0);
function rod(parent, a, b, r, color, w = 0.012, r2 = r) {
  const d = v3().subVectors(b, a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, len, 12), color.isMaterial ? color : flat(color));
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.castShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r2 + w, r + w, len + w, 12), HULL));
  parent.add(m); return m;
}
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Cinta plana por una lista de puntos [x, y] (para dibujar la estela). show(u) la descubre de 0 a 1. */
function ribbon(parent, pts, w, color, z, order = 2) {
  const n = pts.length, pos = new Float32Array((n - 1) * 18);
  for (let i = 0; i < n - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; let dx = bx - ax, dy = by - ay; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const nx = -dy * w / 2, ny = dx * w / 2, ex = dx * w * 0.35, ey = dy * w * 0.35;
    const q = [[ax - ex + nx, ay - ey + ny], [ax - ex - nx, ay - ey - ny], [bx + ex + nx, by + ey + ny], [bx + ex - nx, by + ey - ny]];
    [q[0], q[1], q[2], q[2], q[1], q[3]].forEach((p, j) => { pos[i * 18 + j * 3] = p[0]; pos[i * 18 + j * 3 + 1] = p[1]; pos[i * 18 + j * 3 + 2] = 0; });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.Mesh(g, color.isMaterial ? color : new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
  m.position.z = z; m.renderOrder = order; parent.add(m);
  return { m, show(u) { const c0 = Math.floor(clamp01(u) * (n - 1)); m.visible = c0 > 0; g.setDrawRange(0, c0 * 6); } };
}
/** Línea punteada que sale del origen hacia +y (se gira con rotation.z). */
function dashes(parent, len, w, color, dash = 0.11, gap = 0.07) {
  const g = new THREE.Group(); parent.add(g); const list = [];
  for (let y = 0; y < len - 0.01; y += dash + gap) {
    const h = Math.min(dash, len - y);
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.03, h + 0.03), INK); o.position.set(0, y + h / 2, 0); g.add(o);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(color)); m.position.set(0, y + h / 2, 0.002); g.add(m); list.push([o, m, y]);
  }
  g.userData.grow = u => { for (const [o, m, y] of list) { o.visible = m.visible = y < u * len; } };
  return g;
}
/** Flecha llena que sale del origen hacia +y; grow(u) la estira. */
function arrow(parent, len, w, color) {
  const g = new THREE.Group(); parent.add(g);
  const shaftGeo = new THREE.PlaneGeometry(1, 1); shaftGeo.translate(0, 0.5, 0);
  const so = new THREE.Mesh(shaftGeo, INK); g.add(so); const sm = new THREE.Mesh(shaftGeo, basic(color)); sm.position.z = 0.002; g.add(sm);
  const head = new THREE.Group(); g.add(head);
  const tri = [[-w * 1.6, 0], [w * 1.6, 0], [0, w * 3]];
  k.poly(head, tri, color, 0.03);
  g.userData.grow = u => { const L = Math.max(0.001, u * len - w * 2.6); so.scale.set(w + 0.035, L, 1); sm.scale.set(w, L, 1); head.position.y = L; g.visible = u > 0.01; };
  return g;
}
function arcRing(parent, r, w, a0, a1, color) {
  const m = new THREE.Mesh(new THREE.RingGeometry(r - w / 2, r + w / 2, 32, 1, a0, a1 - a0), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })); parent.add(m);
  const o = new THREE.Mesh(new THREE.RingGeometry(r - w / 2 - 0.018, r + w / 2 + 0.018, 32, 1, a0 - 0.02, a1 - a0 + 0.04), basic(0x1e1428)); o.position.z = -0.002; parent.add(o);
  return m;
}

// =====================================================================================
// LA ABEJA: abdomen con rayas, alitas que aletean rápido, antenas, ojos con pupila. La exploradora lleva pañuelo rojo.
// El modelo mira a +x (la cabeza), con la espalda hacia +y. ry gira hacia la cámara, rz es el rumbo en el plano.
// =====================================================================================
const stripeMat = flat(0xffffff, { map: canvasTex(64, 256, (g, W, H) => {
  g.fillStyle = '#ffc928'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428';
  for (const [a, b] of [[0, 0.13], [0.25, 0.37], [0.49, 0.6], [0.71, 0.8]]) g.fillRect(0, a * H, W, (b - a) * H);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(W * 0.62, H * 0.38, W * 0.12, H * 0.1); g.fillRect(W * 0.62, H * 0.61, W * 0.12, H * 0.09);
}) });
const wingMat = new THREE.MeshBasicMaterial({ color: 0xe9f7ff, side: THREE.DoubleSide });
const wingVein = new THREE.MeshBasicMaterial({ color: 0xb9dcf0, side: THREE.DoubleSide });
const Zf = new THREE.Vector3(0, 0, 1);
function makeBee({ s = 1, scarf = false, parent = scene, head = 0xffd84a } = {}) {
  const root = new THREE.Group(); root.rotation.order = 'ZYX'; parent.add(root);
  const B = new THREE.Group(); root.add(B);
  const abdG = new THREE.Group(); abdG.position.set(-0.08, 0, 0); B.add(abdG);
  const ag = new THREE.SphereGeometry(1, 28, 18); ag.rotateZ(PI / 2);
  const abd = new THREE.Mesh(ag, stripeMat); abd.scale.set(0.27, 0.2, 0.2); abd.position.set(-0.19, -0.03, 0); abd.castShadow = true;
  const ah = new THREE.Mesh(ag, HULL); ah.scale.set(1.06, 1.08, 1.08); abd.add(ah); abdG.add(abd);
  const sting = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 10), INK); sting.rotation.z = PI / 2; sting.position.set(-0.5, -0.04, 0); abdG.add(sting);
  ball(B, 0xe8962c, 0.15, 0.02, 0.01, 0, 0.014);
  for (const [x, y, z] of [[0.05, 0.13, 0.06], [-0.04, 0.12, -0.06], [0.1, 0.09, 0.11], [-0.02, 0.06, 0.14]]) ball(B, 0xf2a83a, 0.045, x, y, z, 0);
  const headG = new THREE.Group(); headG.position.set(0.2, 0.06, 0); B.add(headG);
  ball(headG, head, 0.135, 0, 0, 0, 0.014, 24);
  const seat = (obj, dir, r = 0.138) => { const p = dir.clone().normalize(); obj.quaternion.setFromUnitVectors(Zf, p); obj.position.copy(p).multiplyScalar(r); headG.add(obj); return obj; };
  const eyes = [-1, 1].map(sd => {
    const e = new THREE.Group(), round = new THREE.Group(); e.add(round);
    disc(round, 0.058, INK, 0, 0, 0, 0.066); disc(round, 0.047, 0xffffff, 0, 0, 0.002, 0.055);
    const pu = disc(round, 0.026, INK, 0.006, -0.004, 0.004, 0.03); disc(round, 0.009, 0xffffff, 0.016, 0.014, 0.006);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.011, 6, 16, PI), INK); e.add(arc);
    seat(e, V(0.52, 0.3, sd * 0.8)); return { e, round, arc, pu };
  });
  const mouths = [-1, 1].map(sd => {
    const g = new THREE.Group();
    const sm = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.01, 6, 16, PI), INK); sm.rotation.z = PI; g.add(sm);
    const oh = new THREE.Group(); g.add(oh); disc(oh, 0.022, INK, 0, -0.01, 0, 0.028); disc(oh, 0.014, 0x7a2638, 0, -0.012, 0.001, 0.019);
    seat(g, V(0.82, -0.32, sd * 0.48)); return { g, sm, oh };
  });
  for (const sd of [-1, 1]) seat(disc(new THREE.Group(), 0.03, new THREE.MeshBasicMaterial({ color: 0xff6f7d, transparent: true, opacity: 0.6 }), 0, 0, 0, 0.02).parent, V(0.3, -0.2, sd * 0.93));
  const ants = [-1, 1].map(sd => {
    const g = new THREE.Group(); g.position.set(0.05, 0.1, sd * 0.05); headG.add(g);
    const curve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.04, 0.12, sd * 0.03), V(0.13, 0.2, sd * 0.06)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.013, 6), INK)); ball(g, INK, 0.032, 0.13, 0.2, sd * 0.06, 0);
    return g;
  });
  const wings = [];
  for (const [fx, sz, lean] of [[0.04, 1, 0.55], [-0.05, 0.78, 1.0]]) for (const sd of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(fx, 0.12, sd * 0.05); B.add(g);
    const geo = new THREE.CircleGeometry(1, 26); geo.scale(0.11 * sz, 0.25 * sz, 1); geo.translate(0, 0.22 * sz, 0);
    const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.DoubleSide })); o.scale.set(1.14, 1.08, 1); o.position.y = -0.008; g.add(o);
    for (const zz of [0.004, -0.004]) { const m = new THREE.Mesh(geo, wingMat); m.position.z = zz; g.add(m); const v = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.3 * sz), wingVein); v.position.set(0, 0.2 * sz, zz * 1.6); g.add(v); }
    wings.push({ g, sd, lean });
  }
  const legs = [];
  for (const lx of [-0.07, 0.02, 0.1]) for (const sd of [-1, 1]) { const l = rod(B, V(lx, -0.1, sd * 0.06), V(lx - 0.03, -0.24, sd * 0.09), 0.013, 0x1e1428, 0); legs.push(l); }
  let scarfTail = null;
  if (scarf) {
    const sc = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.034, 8, 22), flat(0xe0302a)); outlined(sc, 0.012); sc.rotation.y = PI / 2; sc.position.set(0.12, 0.03, 0); B.add(sc);
    scarfTail = new THREE.Group(); scarfTail.position.set(0.11, -0.04, 0.1); B.add(scarfTail);
    const tl = k.poly(scarfTail, [[0, 0], [-0.05, -0.16], [-0.13, -0.13], [-0.04, 0.02]], 0xe0302a, 0.018);
    for (const [x, y] of [[-0.05, -0.06], [-0.08, -0.11]]) disc(scarfTail, 0.014, 0xffffff, x, y, 0.004);
  }
  const P = {
    root, B, headG, s,
    headPos: (out = v3()) => headG.getWorldPosition(out),
    pose({ t = 0, x = 0, y = 0, z = 0, rz = 0, ry = -0.35, sc = 1, flap = 1, waggle = 0, mood = 'neutral', kk = 0, squash = 1, nod = 0 }) {
      root.visible = sc > 0.01; root.position.set(x, y, z); root.rotation.set(0, ry, rz); root.scale.setScalar(Math.max(sc, 0.001) * s);
      const w = Math.sin(t * 44 + kk);
      B.position.set(0, waggle * 0.05 * w, 0); B.rotation.z = waggle * 0.13 * w;
      const sq = Math.max(0.5, squash); B.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      abdG.rotation.z = waggle * 0.32 * Math.sin(t * 44 + kk + 1.3) + 0.05 * Math.sin(t * 3 + kk);
      const f = Math.sin(t * 58 + kk * 3), amp = 0.12 + 0.6 * flap + 0.35 * waggle;
      wings.forEach(({ g, sd, lean }) => { g.rotation.set(sd * (0.3 + 0.35 * flap + amp * 0.5 * f), 0, lean - 0.15 * flap * f); });
      const bl = blinkAt(t, kk), es = mood === 'surprised' ? 1.22 : 1;
      eyes.forEach(e => { const hap = mood === 'happy'; e.round.visible = !hap; e.arc.visible = hap; e.e.scale.set(es, es * (hap ? 1 : Math.max(1 - 0.92 * bl, 0.08)), 1); });
      mouths.forEach(m => { m.sm.visible = mood !== 'surprised'; m.oh.visible = mood === 'surprised'; m.sm.scale.setScalar(mood === 'happy' ? 1.3 : 1); });
      headG.rotation.set(0, 0, 0.08 * Math.sin(t * 2.3 + kk) + nod);
      ants.forEach((g, i) => { g.rotation.set(0.15 * Math.sin(t * 5 + i + kk), 0, 0.2 * Math.sin(t * 3.7 + i * 1.7 + kk) + 0.25 * waggle * Math.sin(t * 30 + i)); });
      legs.forEach((l, i) => { l.rotation.x = 0; });
      if (scarfTail) scarfTail.rotation.z = 0.25 * Math.sin(t * 9 + kk) - 0.3 * flap * Math.abs(Math.sin(t * 4));
      root.updateMatrixWorld(true);
    },
  };
  return P;
}
/** Rumbo para una abeja que vuela vista de costado: de frente a la cámara cuando está quieta, de 3/4 al volar. */
function orient(vx, vy) { const d = clamp(vx / 0.35, -1, 1); return { ry: lerp(-0.35, -PI + 0.35, (1 - d) / 2), rz: clamp(vy * 0.3, -0.45, 0.45) * d }; }
/** Recorrido por puntos clave [[t, x, y, z, arco], ...]. */
function keyPath(t, keys, out = v3()) {
  if (t <= keys[0][0]) return out.set(keys[0][1], keys[0][2], keys[0][3]);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b[0]) { const u = prog(t, a[0], b[0]); return out.set(lerp(a[1], b[1], u), lerp(a[2], b[2], u) + (b[4] || 0) * Math.sin(PI * u), lerp(a[3], b[3], u)); }
  }
  const z = keys[keys.length - 1]; return out.set(z[1], z[2], z[3]);
}
function flyPose(bee, t, fn, extra = {}) {
  const p = fn(t), p0 = fn(t - 0.06).clone(), p1 = fn(t + 0.06).clone();
  const o = orient((p1.x - p0.x) / 0.12, (p1.y - p0.y) / 0.12);
  bee.pose({ t, x: p.x, y: p.y + 0.03 * Math.sin(t * 6 + (extra.kk || 0)), z: p.z, ...o, ...extra });
}

// ---------- flores ----------
const swayers = [];
const PETALS = [0xff7aa8, 0xa77de0, 0xf7f7f7, 0xe8504a, 0x6fa8ff, 0xffa13a, 0xff9ad0];
function flower(x, z, h, col, s = 1, center = 0xffc928) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  rod(g, V(0, 0, 0), V(0, h, 0), 0.02 * s, 0x4f9a45, 0.01);
  const lf = ell(g, 0x5fae4d, 0.13 * s, 0.045 * s, 0.05 * s, 0.1 * s, h * 0.38, 0, 0.012); lf.rotation.z = 0.5;
  const lf2 = ell(g, 0x5fae4d, 0.11 * s, 0.04 * s, 0.05 * s, -0.09 * s, h * 0.55, 0, 0.012); lf2.rotation.z = -0.5;
  const head = new THREE.Group(); head.position.y = h; head.rotation.x = -0.2; g.add(head);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, p = ell(head, col, 0.095 * s, 0.055 * s, 0.025 * s, Math.cos(a) * 0.09 * s, Math.sin(a) * 0.09 * s, 0, 0.012); p.rotation.z = a; }
  ball(head, center, 0.058 * s, 0, 0, 0.022 * s, 0.012);
  g.userData = { ph: x * 1.7 + z, head }; swayers.push(g); return g;
}

// =====================================================================================
// CAMPO (x = 0): flores, Sol, colmena de madera
// =====================================================================================
surface(scene, tex.grass({}, 14, 10), 34, 24, 0, 0.001, 0, true);
hills(scene, 0, -10, [[-6, 4.2, 0xa9d3a2], [-0.5, 5, 0x97c88f], [6, 4.4, 0xa9d3a2]]);
for (const [x, y, s] of [[-4, 6.2, 1], [0.5, 7.4, 0.9], [4.5, 6.6, 1.1], [-1.8, 8.2, 0.7]]) k.cloud(x, y, -11, s);
k.tree(-4.6, -3.2, { h: 2.6 }); k.tree(-1.2, -4.6, { pine: true, leaf: 0x3f8f5a }); k.tree(5.6, -3.6, { h: 2.4, leaf: 0x6dbb58 }); k.tree(1.6, -5.0, { pine: true, leaf: 0x4a9a62 }); k.tree(-6.5, -2.0, { h: 2.2, leaf: 0x6dbb58 });
k.birds([[0, 5.2, 0], [0, 6.0, 4], [2, 5.6, 9]], -8);
// Sol con rayos que giran y cara
const sun = new THREE.Group(); sun.position.set(1.6, 6.4, -9.5); scene.add(sun);
const sunRays = new THREE.Group(); sun.add(sunRays);
for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const r = k.poly(sunRays, [[-0.16, 1.05], [0.16, 1.05], [0, 1.55]], 0xffc928, 0.05); r.rotation.z = a; }
disc(sun, 1.0, INK, 0, 0, 0.01); disc(sun, 0.93, 0xffd23a, 0, 0, 0.02); disc(sun, 0.7, 0xffe27a, 0.12, 0.14, 0.025);
for (const sd of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 6, 16, PI), INK); a.position.set(sd * 0.3, 0.12, 0.03); sun.add(a); disc(sun, 0.12, new THREE.MeshBasicMaterial({ color: 0xff8a5a, transparent: true, opacity: 0.6 }), sd * 0.5, -0.15, 0.03, 0.08); }
{ const sm = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.045, 6, 18, PI), INK); sm.rotation.z = PI; sm.position.set(0, -0.12, 0.03); sun.add(sm); }
// colmena de madera
const HX = -2.3, HZ = -0.4;
block(scene, 0x7a4b2a, HX - 0.55, HX + 0.55, 0, 0.3, HZ + 0.4, HZ - 0.4, 0.016);
block(scene, 0xf3ead2, HX - 0.6, HX + 0.6, 0.3, 0.95, HZ + 0.45, HZ - 0.45, 0.02);
block(scene, 0xe9d3a0, HX - 0.6, HX + 0.6, 0.98, 1.6, HZ + 0.45, HZ - 0.45, 0.02);
block(scene, 0xb9563a, HX - 0.7, HX + 0.7, 1.6, 1.78, HZ + 0.55, HZ - 0.55, 0.02);
block(scene, 0xa0482f, HX - 0.62, HX + 0.62, 1.78, 1.86, HZ + 0.47, HZ - 0.47, 0.016);
for (const y of [0.62, 1.3]) { block(scene, 0xc9b48a, HX - 0.25, HX + 0.25, y - 0.04, y + 0.04, HZ + 0.47, HZ + 0.44, 0.01); }
block(scene, 0x2b1d14, HX - 0.42, HX + 0.42, 0.33, 0.42, HZ + 0.452, HZ + 0.44, 0.008);                   // piquera
block(scene, 0x9a6638, HX - 0.5, HX + 0.5, 0.27, 0.32, HZ + 0.7, HZ + 0.45, 0.012);                       // tabla de aterrizaje
{ const s = k.sign('MIEL', 0.42, 0.16, { bg: '#ffd23a' }); s.position.set(HX, 1.25, HZ + 0.455); scene.add(s); }
// flores: la grande donde se posa la exploradora, un manchón a la derecha y algunas sueltas
const BIGF = V(2.4, 1.0, 0.3);
flower(BIGF.x, BIGF.z, BIGF.y, 0xff7aa8, 1.9, 0xffc928);
flower(-0.95, 0.1, 0.8, 0xa77de0, 1.2);
{ const r = rng(4); for (let i = 0; i < 46; i++) { const x = 0.9 + r() * 5.6, z = -2.8 + r() * 4.0; if (Math.hypot(x - BIGF.x, z - BIGF.z) < 0.55) continue; flower(x, z, 0.35 + r() * 0.55, PETALS[i % PETALS.length], 0.9 + r() * 0.7); }
  for (let i = 0; i < 12; i++) { const x = -6 + r() * 5.2, z = -2.5 + r() * 3.2; if (Math.abs(x - HX) < 1.0 && z > -1.2) continue; flower(x, z, 0.3 + r() * 0.4, PETALS[(i + 3) % PETALS.length], 0.8 + r() * 0.5); } }
const explorer = makeBee({ s: 0.62, scarf: true });
const fieldBees = Array.from({ length: 3 }, (_, i) => makeBee({ s: 0.42 }));
const guards = Array.from({ length: 2 }, () => makeBee({ s: 0.34 }));
const outBees = Array.from({ length: 5 }, () => makeBee({ s: 0.45 }));
const hookTrail = ribbon(scene, Array.from({ length: 80 }, (_, i) => { const a = i / 79 * PI * 2; return [0.3 * Math.sin(a), 0.14 * Math.sin(2 * a)]; }), 0.035, 0xfff3b0, 0.55);
const hookTrailO = ribbon(scene, Array.from({ length: 80 }, (_, i) => { const a = i / 79 * PI * 2; return [0.3 * Math.sin(a), 0.14 * Math.sin(2 * a)]; }), 0.06, 0x1e1428, 0.545);
const E0 = V(-0.45, 1.32, 0.55);
hookTrail.m.position.set(E0.x, E0.y, 0.55); hookTrailO.m.position.set(E0.x, E0.y, 0.545);
const flightLine = new THREE.Group(); scene.add(flightLine);
const flDash = dashes(flightLine, 4.3, 0.035, 0xfff3b0, 0.14, 0.1); flDash.rotation.z = -PI / 2 + 0.06;
flightLine.position.set(HX + 0.3, 0.75, 0.25);

// =====================================================================================
// PANAL EN CORTE (x = 40): celdas hexagonales con miel, el marco de madera, la danza
// =====================================================================================
const combTex = canvasTex(2048, 1536, (g, W, H) => {
  g.fillStyle = '#c9822a'; g.fillRect(0, 0, W, H);
  const R = 40, dx = R * Math.sqrt(3), dy = R * 1.5, r = rng(21);
  for (let j = -1; j * dy < H + R; j++) for (let i = -1; i * dx < W + dx; i++) {
    const cx = i * dx + (j % 2 ? dx / 2 : 0), cy = j * dy;
    const hexPath = (rr) => { g.beginPath(); for (let a = 0; a < 6; a++) { const an = PI / 6 + a * PI / 3; const x = cx + rr * Math.cos(an), y = cy + rr * Math.sin(an); a ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
    const top = cy < H * 0.32, kind = r();
    hexPath(R - 2); g.fillStyle = '#8a4f16'; g.fill();
    hexPath(R - 8);
    if (top && kind < 0.75 || kind < 0.12) { g.fillStyle = '#fbe0a0'; g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(cx - 8, cy - 8, 8, 0, 7); g.fill(); }
    else if (kind < 0.55) { const gr = g.createRadialGradient(cx - 6, cy - 6, 2, cx, cy, R); gr.addColorStop(0, '#ffd45a'); gr.addColorStop(1, '#e88a12'); g.fillStyle = gr; g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(cx - 10, cy - 12, 9, 5, -0.6, 0, 7); g.fill(); }
    else { g.fillStyle = '#e8a64a'; g.fill(); hexPath(R - 18); g.fillStyle = '#b8701e'; g.fill(); }
  }
});
const COMB_W = 9, COMB_H = 6.75;
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(COMB_W, COMB_H), new THREE.MeshLambertMaterial({ map: combTex })); m.position.set(CX, COMB_H / 2 - 0.1, 0); m.receiveShadow = true; scene.add(m); }
// marco de madera: barra de arriba, costados y piso con la piquera iluminada
block(scene, 0x9a6638, CX - 4.6, CX + 4.6, 6.15, 6.6, 0.25, -0.3, 0.025);
for (let i = 0; i < 6; i++) k.plane(scene, 0x7a4b2a, 9.0, 0.02, CX, 6.2 + i * 0.07, 0.252);
for (const sx of [-1, 1]) block(scene, 0x8a5a33, CX + sx * 4.5 - 0.3, CX + sx * 4.5 + 0.3, -0.1, 6.6, 0.3, -0.3, 0.025);
block(scene, 0x8a5a33, CX - 4.6, CX + 4.6, -0.5, 0.05, 0.4, -0.3, 0.025);
{ const glow = k.plane(scene, new THREE.MeshBasicMaterial({ color: 0xfff1b8 }), 1.1, 0.12, CX - 1.7, 0.02, 0.405); }
// gotas de miel que caen de las celdas
const drips = Array.from({ length: 4 }, (_, i) => ell(scene, new THREE.MeshBasicMaterial({ color: 0xf5a623 }), 0.035, 0.05, 0.03, CX - 2.2 + i * 1.4, 4.0, 0.06, 0.008));
// la danza: P0 abajo, la carrera recta a 40° de la vertical, las dos vueltas
const TH = 40 * PI / 180, DR = V(Math.sin(TH), Math.cos(TH), 0), NR = V(Math.cos(TH), -Math.sin(TH), 0), LRUN = 0.95;
const P0 = V(CX - 0.55, 1.95, 0.15), P1 = P0.clone().addScaledVector(DR, LRUN), MID = P0.clone().addScaledVector(DR, LRUN / 2);
// cada vuelta es un lóbulo que sale hacia afuera (así el dibujo es un 8 y no un círculo partido)
const LD = 0.38, LR = Math.hypot(LRUN / 2, LD), A1 = Math.atan2(-LD, LRUN / 2), A0 = Math.atan2(-LD, -LRUN / 2) + PI * 2;
const loopPhi = u => A1 + u * (A0 - A1);
const loopPt = (side, u) => { const f = loopPhi(u); return MID.clone().addScaledVector(NR, side * LD).addScaledVector(DR, LR * Math.cos(f)).addScaledVector(NR, side * LR * Math.sin(f)); };
const loopTan = (side, u) => { const f = loopPhi(u); return DR.clone().multiplyScalar(-Math.sin(f)).addScaledVector(NR, side * Math.cos(f)); };
const runPts = Array.from({ length: 16 }, (_, i) => P0.clone().addScaledVector(DR, LRUN * i / 15));
const loopR = Array.from({ length: 34 }, (_, i) => loopPt(1, i / 33)), loopL = Array.from({ length: 34 }, (_, i) => loopPt(-1, i / 33));
const eightPts = [...runPts, ...loopR.slice(1), ...runPts.slice(1), ...loopL.slice(1)].map(p => [p.x - CX, p.y]);
const trailO = ribbon(scene, eightPts, 0.085, 0x1e1428, 0.04, 2), trail = ribbon(scene, eightPts, 0.05, 0xfff3b0, 0.045, 3);
trailO.m.position.x = trail.m.position.x = CX;
const preview = ribbon(scene, eightPts, 0.03, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide }), 0.05, 3); preview.m.position.x = CX;
// el horario de la danza. DEMO: baila de a poco desde el segundo 0 (gancho). SCHED: la de verdad, con el ocho que se dibuja.
const DEMO = []; { let a = -0.25, i = 0; const seq = ['run', 'R', 'run', 'L']; while (a < c[4] - 0.4) { const kd = seq[i % 4], d = kd === 'run' ? 1.15 : 1.0; DEMO.push([kd, a, a + d]); a += d; i++; } }
const SCHED = [['wig', c[4] - 0.4, c[4]], ['run', c[4], vueltaT - 0.1], ['R', vueltaT - 0.1, vueltaT + 1.05], ['run', vueltaT + 1.05, vueltaT + 2.05], ['L', vueltaT + 2.05, vueltaT + 3.2],
  ['run', vueltaT + 3.2, vueltaT + 4.3], ['R', vueltaT + 4.3, vueltaT + 5.4], ['run', vueltaT + 5.4, vueltaT + 6.5], ['L', vueltaT + 6.5, vueltaT + 7.5],
  ['run', duraT - 0.25, duraT + 1.45], ['R', duraT + 1.45, kmT - 1.08], ['run', kmT - 1.08, kmT - 0.03], ['L', kmT - 0.03, kmT + 0.85]];
const RUN5 = SCHED[9], RUN6 = SCHED[11];
const HEAD_RUN = Math.atan2(DR.y, DR.x);
function pathAt(S, t) {
  for (let i = 0; i < S.length; i++) {
    const [kd, a, b] = S[i];
    if (t > b && i < S.length - 1 && t < S[i + 1][1]) return { p: kd === 'run' ? P1.clone() : P0.clone(), h: HEAD_RUN, wag: 0 };
    if (t >= a && t <= b) {
      const u = (t - a) / (b - a);
      if (kd === 'wig') return { p: P0.clone(), h: HEAD_RUN, wag: 0.8 * win(t, a, b, 0.2) };
      if (kd === 'run') return { p: P0.clone().addScaledVector(DR, LRUN * u), h: HEAD_RUN, wag: win(t, a, b, 0.08), run: u };
      const side = kd === 'R' ? 1 : -1, uu = prog(t, a, b);
      const tg = loopTan(side, uu);
      return { p: loopPt(side, uu), h: Math.atan2(tg.y, tg.x), wag: 0 };
    }
  }
  return { p: P0.clone(), h: HEAD_RUN, wag: 0 };
}
const danceAt = t => t < c[4] - 0.4 ? pathAt(DEMO, t) : pathAt(SCHED, t);
const dancer = makeBee({ s: 0.62, scarf: true });
const followers = [V(CX - 1.6, 2.55, 0.15), V(CX + 1.25, 1.75, 0.15), V(CX + 1.25, 3.35, 0.15)].map((p, i) => ({ bee: makeBee({ s: 0.5 }), home: p, kk: i * 1.3 + 0.4 }));
const combBees = [[CX - 2.5, 4.3, 0.28, 0.5], [CX - 2.6, 1.2, 0.25, -0.4], [CX + 2.4, 4.6, 0.3, 0.45], [CX + 2.5, 1.0, 0.25, -0.5], [CX - 3.0, 5.6, 0.25, 0.35], [CX + 2.0, 2.7, 0.22, -0.6], [CX + 0.6, 5.95, 0.3, 0.4], [CX - 1.4, 5.9, 0.25, -0.45], [CX - 3.4, 2.8, 0.2, 0.5], [CX + 3.3, 3.6, 0.22, -0.4]]
  .map(([x, y, r, sp], i) => ({ bee: makeBee({ s: 0.55 }), x, y, r, sp, off: i * 1.9 }));
// el ángulo sobre el panal: vertical punteada, carrera (flecha naranja) y el arco
function makeAngle(parent) {
  const g = new THREE.Group(); parent.add(g);
  const vert = dashes(g, 1.95, 0.05, 0xffffff); vert.position.z = 0.0;
  const runA = arrow(g, 1.95, 0.06, 0xff7a1a); runA.rotation.z = -TH; runA.position.z = 0.004;
  const arcG = new THREE.Group(); g.add(arcG); arcRing(arcG, 0.55, 0.05, PI / 2 - TH, PI / 2, 0xffd23a); arcG.position.z = 0.008;
  const lbl = k.sign('40°', 0.36, 0.2, { bg: '#ffd23a' }); lbl.position.set(0.25, 0.78, 0.012); g.add(lbl);
  return { g, vert, runA, arcG, lbl };
}
const angC = makeAngle(scene); angC.g.position.set(P0.x, P0.y, 0.06);
const ghost = makeAngle(scene);
// el mapa: el campo visto desde arriba, con la colmena abajo y el Sol arriba
const CARD = V(CX - 0.1, 4.75, 0.4), CARD_S = 1.8, HIVE_L = V(0, -0.62, 0), SUN_L = 0.66;
const card = new THREE.Group(); card.position.copy(CARD); scene.add(card);
{ block(card, 0x9a6638, -CARD_S / 2 - 0.08, CARD_S / 2 + 0.08, -CARD_S / 2 - 0.08, CARD_S / 2 + 0.08, -0.03, -0.06, 0.02);
  picture(card, CARD_S, CARD_S, 0, 0, 0, (g, W, H) => {
    g.fillStyle = '#8fd06a'; g.fillRect(0, 0, W, H); const r = rng(9);
    for (let i = 0; i < 260; i++) { g.strokeStyle = r() < 0.5 ? '#76b955' : '#a6dc84'; g.lineWidth = 3; const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y - 9); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.0)';
    for (const [x, y, rr] of [[0.15, 0.3, 0.07], [0.82, 0.22, 0.06], [0.12, 0.72, 0.08], [0.88, 0.8, 0.07], [0.3, 0.12, 0.05]]) { g.fillStyle = '#1e1428'; g.beginPath(); g.arc(x * W, y * H, rr * W + 5, 0, 7); g.fill(); g.fillStyle = '#4f9a45'; g.beginPath(); g.arc(x * W, y * H, rr * W, 0, 7); g.fill(); g.fillStyle = '#6dbb58'; g.beginPath(); g.arc(x * W - 6, y * H - 6, rr * W * 0.55, 0, 7); g.fill(); }
    // sol
    const sx = W / 2, sy = H / 2 - SUN_L / CARD_S * H;
    g.fillStyle = '#ffc928'; g.strokeStyle = '#1e1428'; g.lineWidth = 6;
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; g.beginPath(); g.moveTo(sx + Math.cos(a - 0.15) * 34, sy + Math.sin(a - 0.15) * 34); g.lineTo(sx + Math.cos(a) * 56, sy + Math.sin(a) * 56); g.lineTo(sx + Math.cos(a + 0.15) * 34, sy + Math.sin(a + 0.15) * 34); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(sx, sy, 36, 0, 7); g.fillStyle = '#ffd23a'; g.fill(); g.stroke();
    // colmena
    const hx = W / 2, hy = H / 2 - HIVE_L.y / CARD_S * H;
    g.fillStyle = '#f3ead2'; g.fillRect(hx - 30, hy - 22, 60, 44); g.strokeRect(hx - 30, hy - 22, 60, 44); g.fillStyle = '#b9563a'; g.fillRect(hx - 36, hy - 30, 72, 12); g.strokeRect(hx - 36, hy - 30, 72, 12);
    g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H);
  }, 512); }
const cardSun = dashes(card, SUN_L - HIVE_L.y - 0.16, 0.045, 0xffd23a); cardSun.position.set(HIVE_L.x, HIVE_L.y + 0.06, 0.01);
const KM = 0.42;
const flLine = new THREE.Group(); flLine.position.set(HIVE_L.x, HIVE_L.y + 0.06, 0.012); flLine.rotation.z = -TH; card.add(flLine);
const flBar = arrow(flLine, 1, 0.045, 0xff7aa8);
const flIcon = new THREE.Group(); flLine.add(flIcon); flIcon.rotation.z = TH;
for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const p = ell(flIcon, 0xff7aa8, 0.07, 0.04, 0.01, Math.cos(a) * 0.065, Math.sin(a) * 0.065, 0.01, 0.012); p.rotation.z = a; }
ball(flIcon, 0xffc928, 0.04, 0, 0, 0.03, 0.01);
const ticks = [1, 2].map(n => { const g = new THREE.Group(); g.position.set(0, n * KM, 0.004); flLine.add(g); k.plane(g, INK, 0.16, 0.025, 0, 0, 0); const s = k.sign(`${n} km`, 0.3, 0.13, { bg: '#ffffff' }); s.position.set(0.25, 0, 0.004); s.rotation.z = TH; g.add(s); return g; });
const cardArc = new THREE.Group(); cardArc.position.set(HIVE_L.x, HIVE_L.y + 0.06, 0.014); card.add(cardArc); arcRing(cardArc, 0.3, 0.035, PI / 2 - TH, PI / 2, 0xffd23a);
// cronómetro
const swCv = document.createElement('canvas'); swCv.width = 256; swCv.height = 256; const swTex = new THREE.CanvasTexture(swCv); swTex.colorSpace = THREE.SRGBColorSpace;
let lastSw = '';
function drawSw(txt) { if (txt === lastSw) return; lastSw = txt; const g = swCv.getContext('2d'); g.clearRect(0, 0, 256, 256);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 6;
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.lineTo(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116); g.stroke(); }
  g.fillStyle = '#1e1428'; g.fillRect(48, 150, 160, 62); g.fillStyle = '#59e36a'; g.font = '800 50px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 183); swTex.needsUpdate = true; }
drawSw('0,0 s');
const SW = V(CX - 1.45, 3.45, 0.35);
const stopwatch = new THREE.Group(); stopwatch.position.copy(SW); scene.add(stopwatch);
{ disc(stopwatch, 0.37, INK, 0, 0, -0.01); disc(stopwatch, 0.34, 0xc9ced6, 0, 0, 0); const f = new THREE.Mesh(new THREE.CircleGeometry(0.29, 32), new THREE.MeshBasicMaterial({ map: swTex, transparent: true })); f.position.z = 0.005; stopwatch.add(f);
  block(stopwatch, 0xc9ced6, -0.06, 0.06, 0.36, 0.46, 0.04, -0.04, 0.012); block(stopwatch, 0xe0302a, -0.09, 0.09, 0.46, 0.52, 0.05, -0.05, 0.012);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 14), basic(0xc9ced6)); ring.position.set(0.25, 0.3, 0); ring.rotation.z = -0.8; stopwatch.add(ring); }
const swHand = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.22), basic(0xe0302a)); swHand.geometry.translate(0, 0.1, 0); swHand.position.z = 0.012; stopwatch.add(swHand);
disc(stopwatch, 0.025, INK, 0, 0, 0.014);
const vibe = [0, 1].map(() => { const g = new THREE.Group(); scene.add(g); for (const dy of [-0.06, 0.06]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.025), INK); m.position.y = dy; g.add(m); } return g; });

// =====================================================================================
// JARDÍN DE VON FRISCH (x = 80)
// =====================================================================================
surface(scene, tex.grass({ base: '#86c659', blade: '#63a63c' }, 14, 10), 34, 24, GX, 0.001, 0, true);
hills(scene, GX, -10, [[-5, 4.2, 0xa9d3a2], [1, 5, 0x97c88f], [6, 4, 0xa9d3a2]]);
for (const [x, y, s] of [[-3.5, 6.2, 1], [1.5, 7.2, 0.9], [4.5, 6.4, 1.1]]) k.cloud(GX + x, y, -11, s);
k.tree(GX - 3.6, -2.8, { h: 2.6 }); k.tree(GX + 3.4, -3.2, { pine: true, leaf: 0x3f8f5a }); k.tree(GX - 1.0, -4.4, { h: 2.4, leaf: 0x6dbb58 }); k.tree(GX + 1.6, -4.8, { pine: true });
k.birds([[GX, 5.4, 2], [GX + 1, 6.0, 7]], -8);
// cerco de madera
for (let i = -6; i <= 6; i++) block(scene, 0xe9d9b0, GX + i * 0.7 - 0.05, GX + i * 0.7 + 0.05, 0, 0.9, -2.0, -2.08, 0.012);
for (const y of [0.35, 0.7]) block(scene, 0xe9d9b0, GX - 4.3, GX + 4.3, y - 0.04, y + 0.04, -1.96, -2.0, 0.012);
{ const r = rng(31); for (let i = 0; i < 18; i++) flower(GX - 4 + r() * 8, -1.7 + r() * 0.5, 0.3 + r() * 0.4, PETALS[i % PETALS.length], 0.8 + r() * 0.5); }
// mesa con la colmena de vidrio
block(scene, 0x9a6638, GX - 1.45, GX - 0.15, 0.78, 0.85, 0.45, -0.25, 0.018);
for (const x of [-1.38, -0.22]) for (const z of [0.38, -0.18]) block(scene, 0x7a4b2a, GX + x - 0.035, GX + x + 0.035, 0, 0.78, z + 0.035, z - 0.035, 0.01);
const OBS = V(GX - 0.8, 1.42, 0.12);
{ block(scene, 0x8a5a33, OBS.x - 0.5, OBS.x + 0.5, 0.85, 0.95, 0.2, -0.05, 0.016); block(scene, 0x8a5a33, OBS.x - 0.5, OBS.x + 0.5, 1.9, 2.0, 0.2, -0.05, 0.016);
  for (const sx of [-1, 1]) block(scene, 0x8a5a33, OBS.x + sx * 0.46 - 0.04, OBS.x + sx * 0.46 + 0.04, 0.95, 1.9, 0.2, -0.05, 0.016);
  const cm = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.95), new THREE.MeshLambertMaterial({ map: combTex })); cm.position.set(OBS.x, OBS.y, 0.05); scene.add(cm);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.95), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.18, depthWrite: false })); gl.position.set(OBS.x, OBS.y, 0.19); gl.renderOrder = 5; scene.add(gl);
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })); m.position.set(OBS.x - 0.25 + i * 0.12, OBS.y + 0.1, 0.195); m.rotation.z = -0.5; m.renderOrder = 6; scene.add(m); } }
const miniBees = Array.from({ length: 5 }, (_, i) => makeBee({ s: 0.16 }));
const miniEight = Array.from({ length: 60 }, (_, i) => { const a = i / 59 * PI * 2; return [0.16 * Math.sin(2 * a) * 0.6 + 0.0, 0.2 * Math.sin(a)]; });
const miniTrail = ribbon(scene, miniEight, 0.018, 0xfff3b0, 0.13, 3); miniTrail.m.position.set(OBS.x, OBS.y + 0.05, 0.13);
// banquito con la tarjeta azul y el platito con agua azucarada
block(scene, 0x7a4b2a, GX + 1.75, GX + 2.35, 0, 0.6, 0.35, -0.25, 0.016);
k.plane(scene, 0x3b6fd6, 0.52, 0.52, GX + 2.05, 0.605, 0.05, true);
{ const d = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.05, 24), flat(0xf4f4f4)); outlined(d, 0.012); d.position.set(GX + 2.05, 0.63, 0.05); scene.add(d); const w = disc(scene, 0.11, 0xbfe6ff, GX + 2.05, 0.657, 0.05); w.rotation.x = -PI / 2; }
const dishBees = Array.from({ length: 2 }, () => makeBee({ s: 0.3 }));
const frisch = makeToon({ shirt: 0x5d6a5a, hair: 0xe9e9e9, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f4f4 }); scene.add(frisch.root);
const book = new THREE.Group(); scene.add(book);
block(book, 0x6b3f22, -0.14, 0.14, -0.1, 0.1, 0.012, -0.012, 0.012); block(book, 0xfaf6ea, -0.125, 0.125, -0.088, 0.088, 0.02, 0.012, 0.006);
for (let i = 0; i < 4; i++) k.plane(book, 0x9aa7b4, 0.18, 0.008, 0, 0.05 - i * 0.035, 0.022);
const pencil = new THREE.Group(); scene.add(pencil); rod(pencil, V(0, -0.1, 0), V(0, 0.1, 0), 0.012, 0xffc928, 0.008); { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.04, 8), INK); tip.position.y = -0.12; tip.rotation.z = PI; pencil.add(tip); }
const medal = new THREE.Group(); scene.add(medal);
{ disc(medal, 0.13, INK, 0, 0, 0); disc(medal, 0.112, 0xf0b83a, 0, 0, 0.003); disc(medal, 0.08, 0xffd75a, 0, 0, 0.006);
  const s = k.sign('NOBEL', 0.14, 0.05, { bg: '#ffd75a' }); s.position.set(0, -0.005, 0.009); medal.add(s);
  for (const sd of [-1, 1]) { const r = k.poly(medal, [[0, 0.1], [sd * 0.05, 0.1], [sd * 0.13, 0.3], [sd * 0.06, 0.32]], sd > 0 ? 0x3b6fd6 : 0xe0302a, 0.02); r.position.z = -0.004; } }
const frischEight = ribbon(scene, Array.from({ length: 80 }, (_, i) => { const a = i / 79 * PI * 2; return [0.35 * Math.sin(2 * a) * 0.55, 0.32 * Math.sin(a)]; }), 0.04, 0xfff3b0, 0.5, 3);
const frischEightO = ribbon(scene, Array.from({ length: 80 }, (_, i) => { const a = i / 79 * PI * 2; return [0.35 * Math.sin(2 * a) * 0.55, 0.32 * Math.sin(a)]; }), 0.07, 0x1e1428, 0.495, 2);
const FE = V(GX + 1.75, 1.75, 0.5);
frischEight.m.position.set(FE.x, FE.y, 0.5); frischEightO.m.position.set(FE.x, FE.y, 0.495);
const gExplorer = makeBee({ s: 0.55, scarf: true });

// ---------- signos ----------
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.26));
const bang = k.glyph('!', '#ffd23a', 0.42), qm = k.glyph('?', '#ffd23a', 0.36), bangF = k.glyph('!', '#ffd23a', 0.5);
const hearts = Array.from({ length: 3 }, () => k.glyph('✦', '#ffd23a', 0.2));

// =====================================================================================
// posar todo
// =====================================================================================
const T = { a: v3(), b: v3(), c: v3(), h: v3(), e: v3(), d: v3() };
let EXP = V(0, 0, 0);
const expKeys = [[c[3], E0.x, E0.y, E0.z], [flor1T - 0.05, BIGF.x - 0.05, BIGF.y + 0.42, BIGF.z + 0.25, 0.55], [vuelveT, BIGF.x - 0.05, BIGF.y + 0.4, BIGF.z + 0.25],
  [colmT + 0.35, HX + 0.05, 0.62, HZ + 0.75, 0.6], [c[4], HX + 0.05, 0.48, HZ + 0.5]];
function expPos(t, out = v3()) {
  if (t < c[3]) { const w = 2.3; return out.set(E0.x + 0.3 * Math.sin(w * t), E0.y + 0.14 * Math.sin(2 * w * t), E0.z); }
  return keyPath(t, expKeys, out);
}
function poseField(t) {
  const first = t >= CUT4 - 0.1 && t < CUT5 + 0.1, second = t >= salenT - 0.6 && t < CUT2 + 0.1;
  // la exploradora
  if (first) {
    const landed = t > flor1T - 0.1 && t < vuelveT + 0.05, inside = t > CUT5 - 0.15;
    flyPose(explorer, t, tt => expPos(tt, v3()), { kk: 0.2, flap: landed ? 0.15 : 1, sc: inside ? 1 - prog(t, CUT5 - 0.15, CUT5) : 1,
      squash: settle(t, flor1T, 0.15), ...moodAt(t, [[0, 'neutral'], [encT, 'surprised'], [flor1T + 0.1, 'happy'], [vuelveT + 0.2, 'neutral']]) });
    if (landed) { const p = expPos(t); explorer.pose({ t, x: p.x, y: p.y + hop(t, flor1T + 0.3, 0.06), z: p.z, ry: -PI / 2 + 0.25, flap: 0.15, mood: 'happy', kk: 0.2, squash: settle(t, flor1T, 0.15) }); }
  } else if (second) {
    const keys = [[salenT - 0.5, HX + 0.05, 0.5, HZ + 0.55], [salenT, HX + 0.4, 0.8, HZ + 0.8, 0.15], [derT + 0.2, BIGF.x - 0.6, 1.45, 0.65, 0.1], [flor0T + 0.4, BIGF.x - 0.05, BIGF.y + 0.42, BIGF.z + 0.25]];
    const p = keyPath(t, keys), p0 = keyPath(t - 0.06, keys, v3());
    const o = orient((p.x - p0.x) / 0.06, (p.y - p0.y) / 0.06);
    explorer.pose({ t, x: p.x, y: p.y, z: p.z, ...o, sc: back(lin(t, salenT - 0.55, salenT - 0.2)), mood: 'happy', kk: 0.2 });
  } else explorer.pose({ sc: 0 });
  explorer.headPos(T.e); EXP = T.e;
  hookTrail.show(0); hookTrailO.show(0);
  // abejas del campo que revolotean sobre las flores
  fieldBees.forEach((b, i) => {
    const cx = [3.6, 4.6, 1.5][i], cy = [1.3, 1.0, 1.15][i], cz = [-0.6, -1.4, -0.3][i];
    flyPose(b, t, tt => v3().set(cx + 0.45 * Math.sin(tt * (0.9 + i * 0.2) + i), cy + 0.15 * Math.sin(tt * 2.1 + i), cz), { kk: i * 1.7, mood: i === 1 ? 'happy' : 'neutral' });
  });
  guards.forEach((b, i) => { const x = HX - 0.3 + i * 0.6 + 0.12 * Math.sin(t * 0.8 + i * 2), vis = t >= CUT1 - 0.3 && t < CUT2 || t >= CUT4 - 0.3 && t < CUT5; b.pose({ t, x, y: 0.38, z: HZ + 0.62, ry: -PI / 2 + 0.6 * Math.sin(t * 0.8 + i * 2 + 1.5), flap: 0.1, kk: i + 3, sc: vis ? 1 : 0 }); });
  // las que salen y van derecho a las flores (más rápido: tienen que llegar antes del corte)
  outBees.forEach((b, i) => {
    if (!second) { b.pose({ sc: 0 }); return; }
    const t0 = salenT - 0.05 + i * 0.16, tgt = [[3.2, 1.05, -0.4], [4.1, 0.95, -1.0], [1.9, 0.95, -0.6], [3.7, 1.25, 0.2], [2.9, 1.25, -1.4]][i];
    const fn = tt => keyPath(tt, [[t0, HX + 0.05, 0.45, HZ + 0.5], [t0 + 0.3, HX + 0.45 + i * 0.05, 0.75 + i * 0.08, HZ + 0.75 - i * 0.12, 0.1], [t0 + 1.1, tgt[0], tgt[1], tgt[2]]], v3());
    flyPose(b, t, fn, { sc: back(lin(t, t0 - 0.1, t0 + 0.2)), kk: i * 2.3, mood: t > t0 + 1.1 ? 'happy' : 'neutral' });
  });
  flightLine.visible = second; if (second) flDash.userData.grow(prog(t, derT - 0.4, derT + 0.3));
  // vida
  sunRays.rotation.z = t * 0.25; sun.scale.setScalar(1 + 0.03 * Math.sin(t * 2));
  // signos
  k.glyphAt(bang, T.e, 0.12, 0.32, popIn(t, encT, vuelveT), 0.12 * Math.sin(t * 7));
  sparks.forEach((m, i) => {
    const kk0 = popIn(t, flor1T, vuelveT + 0.2) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6));
    k.glyphAt(m, T.a.set(BIGF.x, BIGF.y + 0.35, BIGF.z + 0.3), [-0.55, 0.55, -0.42, 0.45, -0.1, 0.18][i], [0.25, 0.3, -0.2, -0.22, 0.42, 0.45][i], first ? Math.max(kk0, 0) : 0, t * 1.5 + i);
  });
}

function poseComb(t) {
  const on = t < c[7] + 0.1;
  // la bailarina
  const d = danceAt(t);
  dancer.pose({ t, x: d.p.x, y: d.p.y, z: 0.15, rz: d.h, ry: -0.4, flap: d.wag ? 0.25 : 0.05, waggle: d.wag, kk: 0.5, sc: on ? 1 : 0,
    squash: breathe(t, 1) * (d.walk ? 1 + 0.06 * Math.sin(t * 16) : 1),
    ...moodAt(t, [[0, 'happy'], [vueltaT, 'neutral'], [ochoT, 'happy'], [angT, 'neutral'], [solT, 'happy'], [duraT, 'neutral'], [kmT, 'happy']]) });
  T.d.copy(d.p);
  vibe.forEach((g, i) => { const vis = on && d.wag > 0.3 && Math.sin(t * 30 + i * PI) > -0.3; g.visible = vis; if (!vis) return;
    const tail = T.a.copy(d.p).addScaledVector(DR, -0.4); g.position.set(tail.x + (i ? 1 : -1) * NR.x * 0.26, tail.y + (i ? 1 : -1) * NR.y * 0.26, 0.3); g.rotation.z = HEAD_RUN; });
  // estela
  const sTr = (tt) => {
    if (tt < SCHED[1][1]) return 0; const seg = [[SCHED[1][1], SCHED[1][2], 15], [SCHED[2][1], SCHED[2][2], 33], [SCHED[3][1], SCHED[3][2], 15], [SCHED[4][1], SCHED[4][2], 33]];
    let n = 0; for (const [a, b, m] of seg) { if (tt >= b) n += m; else { n += m * (seg[1][0] === a || seg[3][0] === a ? prog(tt, a, b) : lin(tt, a, b)); break; } }
    return n / (eightPts.length - 1);
  };
  trail.show(on ? sTr(t) : 0); trailO.show(on ? sTr(t) : 0);
  preview.show(on && t > ochoT - 0.15 && t < SCHED[4][2] ? 1 : 0);
  // seguidoras
  followers.forEach((f, i) => {
    // de cerca: en formación detrás de la bailarina (una atrás, dos a los costados), sin encimarse
    const follow = 1, home = f.home;
    const hd = V(Math.cos(d.h), Math.sin(d.h), 0), sd = V(-hd.y, hd.x, 0);
    const [bk, sdw] = [[0.78, 0], [0.45, 0.62], [0.45, -0.62]][i];
    const near = T.c.copy(d.p).addScaledVector(hd, -bk).addScaledVector(sd, sdw);
    const look = Math.atan2(d.p.y - home.y, d.p.x - home.x);
    const p = T.b.copy(home).lerp(near, follow);
    const h = lerp(look + 0.15 * Math.sin(t * 1.3 + f.kk), Math.atan2(d.p.y - near.y, d.p.x - near.x), follow);
    f.bee.pose({ t, x: p.x, y: p.y, z: 0.15 + 0.02 * i, rz: h, ry: -0.4, flap: 0.1 + 0.3 * follow, waggle: 0.25 * follow * d.wag, kk: f.kk, sc: on ? 1 : 0, squash: breathe(t, f.kk),
      mood: t > c[4] + 0.1 && t < ochoT ? 'surprised' : 'happy' });
  });
  // abejas del panal, caminando
  combBees.forEach(b => { const a = t * b.sp + b.off; b.bee.pose({ t, x: b.x + b.r * Math.cos(a), y: b.y + b.r * Math.sin(a), z: 0.13, rz: a + Math.sign(b.sp) * PI / 2, ry: -0.4, flap: 0.08 + 0.4 * Math.max(0, Math.sin(t * 0.7 + b.off)), kk: b.off, sc: on ? 1 : 0, squash: breathe(t, b.off) }); });
  drips.forEach((m, i) => { const u = ((t * 0.35 + i * 0.27) % 1); m.visible = on; m.position.y = 4.05 - [0.3, 0.6, 0.45, 0.8][i] * u * u * 3; m.scale.set(0.035, 0.05 + 0.03 * u, 0.03); });
  // ángulo sobre el panal
  angC.g.visible = on;
  angC.runA.userData.grow(prog(t, angT - 0.1, angT + 0.45));
  angC.vert.userData.grow(prog(t, vertT - 0.15, vertT + 0.4));
  const ar = back(lin(t, vertT + 0.45, vertT + 0.75)); angC.arcG.visible = ar > 0.01; angC.arcG.scale.setScalar(Math.max(ar, 0.001));
  const lb = popIn(t, vertT + 0.6, END + 1); angC.lbl.visible = lb > 0.01; angC.lbl.scale.setScalar(Math.max(lb, 0.001));
  // el mapa
  const cs = on ? popIn(t, ang2T - 0.3, c[7]) : 0;
  card.visible = cs > 0.01; card.scale.setScalar(Math.max(cs, 0.001)); card.rotation.z = 0.025 * Math.sin(t * 1.4);
  let km = 1.4;
  if (t > RUN5[1] && t < RUN6[1]) km = Math.min(t - RUN5[1], RUN5[2] - RUN5[1]);
  else if (t >= RUN6[1]) km = Math.min(t - RUN6[1], 1.0);
  const fl = prog(t, florT - 0.1, florT + 0.35);
  flBar.userData.grow(fl * km * KM / 1); flIcon.position.y = fl * km * KM; flIcon.scale.setScalar(Math.max(back(lin(t, florT - 0.1, florT + 0.25)), 0.001) * (1 + 0.06 * Math.sin(t * 5)));
  flIcon.rotation.z = TH + t * 0.6;
  ticks.forEach((g, i) => { const s = popIn(t, duraT - 0.2 + i * 0.15, c[7]); g.visible = s > 0.01; g.scale.setScalar(Math.max(s, 0.001)); });
  cardSun.userData.grow(prog(t, solT - 0.6, solT - 0.15));
  const ca = back(lin(t, solT + 0.05, solT + 0.35)); cardArc.visible = ca > 0.01; cardArc.scale.setScalar(Math.max(ca, 0.001));
  // el ángulo del panal viaja y se apoya sobre el mapa
  const gk = prog(t, solT - 0.75, solT - 0.05), gv = on && t > solT - 0.8 && t < duraT - 0.1;
  ghost.g.visible = gv;
  if (gv) {
    card.localToWorld(T.c.copy(HIVE_L).setY(HIVE_L.y + 0.06));
    ghost.g.position.lerpVectors(T.a.set(P0.x, P0.y, 0.5), T.b.set(T.c.x, T.c.y, CARD.z + 0.03), gk);
    ghost.g.position.z += 0.4 * Math.sin(PI * gk);
    ghost.g.scale.setScalar(lerp(1, 0.68, gk) * cs); ghost.g.rotation.z = card.rotation.z * gk;
    ghost.vert.userData.grow(1); ghost.runA.userData.grow(1); ghost.lbl.visible = false; ghost.arcG.visible = true;
    ghost.g.traverse(o => { if (o.material) { o.material = o.material; } });
  }
  // cronómetro
  const sw = on ? popIn(t, duraT - 0.5, c[7] - 0.2) : 0;
  stopwatch.visible = sw > 0.01; stopwatch.scale.setScalar(Math.max(sw, 0.001) * (1 + 0.04 * Math.sin(t * 6))); stopwatch.rotation.z = 0.05 * Math.sin(t * 2.2);
  let el = 0;
  if (t >= RUN5[1] && t < RUN6[1]) el = Math.min(t - RUN5[1], RUN5[2] - RUN5[1]); else if (t >= RUN6[1]) el = Math.min(t - RUN6[1], RUN6[2] - RUN6[1]);
  drawSw(`${el.toFixed(1).replace('.', ',')} s`); swHand.rotation.z = -el * PI * 2 / 2;
  // signos
  dancer.headPos(T.h);
  k.glyphAt(qm, followers[0].bee.headPos(T.a), -0.05, 0.42, on ? popIn(t, cadaT - 0.5, c[2] - 0.2) : 0, 0.15 * Math.sin(t * 6));
  hearts.forEach((m, i) => { const f = followers[i].bee.headPos(T.b); k.glyphAt(m, f, 0.1, 0.38, on ? popIn(t, siguenT + i * 0.1, salenT - 0.1) : 0, t * 2 + i); });
  sparks.forEach((m, i) => {
    if (!on) return; const kk0 = popIn(t, solT, duraT - 0.2) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6));
    card.localToWorld(T.c.set(0, 0, 0.1)); k.glyphAt(m, T.c, [-0.75, 0.75, -0.6, 0.65, -0.2, 0.3][i], [0.5, 0.45, -0.3, -0.4, 0.8, 0.75][i], Math.max(kk0, 0), t * 1.5 + i);
  });
}

function poseGarden(t) {
  const on = inGarden(t);
  frisch.root.visible = book.visible = pencil.visible = on; gExplorer.root.visible = on;
  if (!on) { medal.visible = false; miniBees.forEach(b => b.pose({ sc: 0 })); dishBees.forEach(b => b.pose({ sc: 0 })); frischEight.show(0); frischEightO.show(0); miniTrail.show(0); return; }
  const FXp = GX + 0.6, FZ = 0.35;
  const writing = t < premioT - 0.3, raise = back(lin(t, nobelT - 0.35, nobelT + 0.05));
  const hL = V(FXp - 0.22, 1.08 + 0.02 * Math.sin(t * 3), FZ + 0.38);
  const down = prog(t, mapaT - 0.3, mapaT + 0.2);
  const hR = writing ? V(FXp - 0.05 + 0.05 * Math.sin(t * 9), 1.12 + 0.025 * Math.sin(t * 13), FZ + 0.42)
    : V(lerp(FXp + 0.5, FXp + 0.2, down), lerp(lerp(1.15, 1.8, raise), 1.12, down) + 0.03 * Math.sin(t * 7), FZ + 0.42);
  frisch.pose(alive({ x: FXp, z: FZ, face: -0.25, y: hop(t, nobelT + 0.05, 0.16) + hop(t, baileT, 0.08), squash: settle(t, nobelT + 0.45, 0.12) * breathe(t, 2), blink: blinkAt(t, 0.9),
    look: t < karlT - 0.1 ? V(OBS.x, OBS.y, 0.5) : t > mapaT ? FE.clone().setZ(3.2) : V(FXp - 0.1, 1.4, 3), handL: hL, wL: 1, handR: hR, wR: 1,
    ...moodAt(t, [[0, 'neutral'], [karlT, 'happy'], [milT, 'neutral'], [nobelT, 'surprised'], [nobelT + 0.4, 'happy'], [mapaT, 'surprised'], [baileT, 'happy']]) }, t, 1.7));
  frisch.hand(0, book.position); book.position.y += 0.03; book.position.z += 0.05; book.rotation.set(-0.5, 0.25, 0.1);
  frisch.hand(1, pencil.position); pencil.rotation.set(0.3, 0, -0.5); pencil.visible = writing;
  frisch.hand(1, medal.position); medal.position.y += 0.16; medal.position.z += 0.08; const raiseM = raise * (1 - lin(t, mapaT - 0.5, mapaT - 0.15)); medal.visible = !writing && raiseM > 0.01; medal.scale.setScalar(Math.max(raiseM, 0.001) * (1 + 0.05 * Math.sin(t * 8))); medal.rotation.set(0, 0, 0.1 * Math.sin(t * 3));
  frisch.head.getWorldPosition(T.h);
  // abejitas en la colmena de vidrio: una baila su ocho
  miniBees.forEach((b, i) => {
    if (i === 0) { const a = (t * 1.6) % (PI * 2), x = 0.16 * Math.sin(2 * a) * 0.6, y = 0.2 * Math.sin(a), dx = 0.16 * 1.2 * Math.cos(2 * a), dy = 0.2 * Math.cos(a);
      b.pose({ t, x: OBS.x + x, y: OBS.y + 0.05 + y, z: 0.12, rz: Math.atan2(dy, dx), ry: -0.4, waggle: Math.abs(Math.cos(a)) > 0.7 ? 1 : 0, flap: 0.2, kk: 0.3, mood: 'happy' }); return; }
    const a = t * 0.6 + i * 1.6, x = OBS.x + [-0.25, 0.27, -0.22, 0.24][i - 1] + 0.06 * Math.cos(a), y = OBS.y + [0.32, 0.3, -0.33, -0.3][i - 1] + 0.05 * Math.sin(a);
    b.pose({ t, x, y, z: 0.12, rz: a + PI / 2, ry: -0.4, flap: 0.1, kk: i });
  });
  miniTrail.show(1);
  dishBees.forEach((b, i) => flyPose(b, t, tt => v3().set(GX + 2.05 + 0.25 * Math.sin(tt * 1.3 + i * 3), 0.95 + 0.12 * Math.sin(tt * 2.3 + i), 0.05 + 0.15 * Math.cos(tt * 1.3 + i * 3)), { kk: i * 2 + 1, mood: 'happy' }));
  // la exploradora vuelve y dibuja el ocho en el aire
  const arrive = prog(t, mapaT - 0.45, mapaT + 0.25);
  const a8 = Math.max(0, t - (mapaT + 0.25)) * 3.0;
  const fn = tt => { const ar = prog(tt, mapaT - 0.45, mapaT + 0.25), aa = Math.max(0, tt - (mapaT + 0.25)) * 3.0;
    const p8 = v3().set(FE.x + 0.35 * Math.sin(2 * aa) * 0.55, FE.y + 0.32 * Math.sin(aa), FE.z); return v3().set(GX + 3.0, 2.4, 0.5).lerp(p8, ar); };
  if (t > mapaT - 0.5) flyPose(gExplorer, t, fn, { kk: 0.2, mood: 'happy', waggle: 0.3 * arrive }); else gExplorer.pose({ sc: 0 });
  const u8 = clamp01(a8 / (PI * 2)); frischEight.show(u8); frischEightO.show(u8);
  k.glyphAt(bangF, T.h, -0.42, 0.42, popIn(t, nobelT, nobelT + 0.9), 0.12 * Math.sin(t * 7));
  sparks.forEach((m, i) => { const kk0 = popIn(t, nobelT, END + 1) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); k.glyphAt(m, medal.position, [0.25, 0.32, 0.18, 0.4, 0.05, 0.22][i], [0.2, -0.05, -0.25, 0.15, 0.32, 0.38][i], Math.max(kk0, 0), t * 1.5 + i); });
}

// ---------- cámara ----------
// 0-10,8 s: gancho en el panal (baila), salen a las flores, "esconde un dato" y el científico: 12 imágenes.
const IMP = at('y', c[6] - 0.01);   // arranca la voz de la frase de impacto (después de su silencio)
k.shots([
  { t: 0, pos: [CX - 0.1, 2.5, 4.4], look: [CX - 0.1, 2.4, 0] },
  { t: 1.1, pos: [CX - 0.15, 2.5, 6.2], look: [CX - 0.15, 2.4, 0] },
  { t: 1.85, pos: [CX - 0.2, 2.45, 4.8], look: [CX - 0.2, 2.35, 0] },
  { t: CUT1, pos: [HX + 0.3, 1.2, 4.6], look: [HX + 0.3, 0.9, 0], cut: true },
  { t: derT + 0.15, pos: [1.0, 1.4, 5.6], look: [1.0, 1.05, 0], glide: true },
  { t: flor0T - 0.1, pos: [2.8, 1.4, 4.0], look: [2.8, 1.1, 0] },
  { t: CUT2, pos: [CX - 0.15, 2.55, 6.0], look: [CX - 0.15, 2.45, 0], cut: true },
  { t: 5.45, pos: [CX + 0.15, 2.5, 3.8], look: [CX + 0.15, 2.4, 0] },
  { t: cadaT - 0.1, pos: [CX - 0.2, 2.55, 6.4], look: [CX - 0.2, 2.45, 0] },
  { t: datoT - 0.5, pos: [CX + 0.05, 2.5, 4.6], look: [CX + 0.05, 2.4, 0] },
  { t: CUT3, pos: [GX + 0.6, 1.55, 3.2], look: [GX + 0.6, 1.45, 0], cut: true },
  { t: cientT + 0.2, pos: [GX + 0.2, 1.5, 5.6], look: [GX + 0.2, 1.4, 0] },
  { t: CUT4, pos: [0.3, 1.55, 6.6], look: [0.3, 1.3, 0], cut: true },
  { t: flor1T - 0.05, pos: [BIGF.x - 0.1, 1.55, 3.6], look: [BIGF.x - 0.1, 1.3, 0], glide: true },
  { t: vuelveT, pos: [BIGF.x - 0.3, 1.6, 4.4], look: [BIGF.x - 0.3, 1.25, 0] },
  { t: colmT + 0.35, pos: [HX + 0.4, 1.3, 4.2], look: [HX + 0.4, 0.95, 0], glide: true },
  { t: CUT5, pos: [CX - 0.15, 2.45, 5.8], look: [CX - 0.15, 2.4, 0], cut: true },
  { t: sacT, pos: [CX + 0.0, 2.35, 4.2], look: [CX + 0.0, 2.3, 0] },
  { t: vueltaT - 0.3, pos: [CX + 0.2, 2.35, 6.6], look: [CX + 0.2, 2.3, 0] },
  { t: ochoT - 0.15, pos: [CX - 0.15, 2.55, 8.6], look: [CX - 0.15, 2.45, 0] },
  { t: c[5] + 0.3, pos: [CX - 0.3, 2.6, 6.2], look: [CX - 0.3, 2.55, 0] },
  { t: vertT - 0.4, pos: [CX - 0.4, 2.7, 5.8], look: [CX - 0.4, 2.6, 0] },
  { t: ang2T - 0.15, pos: [CX - 0.15, 3.55, 10.0], look: [CX - 0.15, 3.45, 0] },
  { t: solT - 0.25, pos: [CX - 0.1, 4.7, 5.6], look: [CX - 0.1, 4.65, 0] },
  { t: c[6], pos: [CX - 0.3, 3.2, 8.0], look: [CX - 0.3, 3.1, 0] },
  { t: RUN5[1] - 0.05, pos: [CX - 0.4, 3.6, 10.0], look: [CX - 0.4, 3.5, 0] },
  { t: lejosT - 0.1, pos: [CX - 0.1, 4.6, 5.9], look: [CX - 0.1, 4.55, 0] },
  { t: casiT - 0.1, pos: [CX - 0.4, 3.45, 9.6], look: [CX - 0.4, 3.35, 0] },
  { t: RUN6[2] - 0.1, pos: [CX - 1.1, 3.35, 4.4], look: [CX - 1.1, 3.3, 0] },
  { t: c[7], pos: [GX - 0.2, 1.5, 6.2], look: [GX - 0.2, 1.3, 0], cut: true },
  { t: karlT - 0.05, pos: [GX + 0.6, 1.55, 3.2], look: [GX + 0.6, 1.45, 0] },
  { t: milT - 0.1, pos: [GX + 0.1, 1.5, 5.6], look: [GX + 0.1, 1.4, 0] },
  { t: nobelT - 0.4, pos: [GX + 0.75, 1.5, 3.0], look: [GX + 0.75, 1.45, 0] },
  { t: mapaT - 0.1, pos: [GX + 1.0, 1.65, 4.8], look: [GX + 1.0, 1.5, 0] },
  { t: baileT - 0.4, pos: [GX + 1.1, 1.75, 7.0], look: [GX + 1.1, 1.55, 0] },
]);

// ---------- carteles ----------
const LOW = [540, 1470];
tag({ text: '¡BAILANDO!', big: true, off: BIG, from: -0.4, to: CUT1 });
tag({ text: '¡A LAS FLORES!', big: true, off: BIG, from: CUT1 + 0.1, to: CUT2 - 0.05 });
tag({ text: 'NO ES DIVERSIÓN', big: true, off: BIG, from: CUT2 + 0.05, to: cadaT - 0.05 });
tag({ text: 'ESCONDE UN DATO', big: true, off: BIG, from: cadaT, to: CUT3 - 0.05 });
tag({ text: 'Un científico', at: () => T.h, off: [0, -400], from: CUT3 + 0.15, to: CUT4 - 0.1 });
tag({ text: 'Exploradora', at: () => EXP, off: [-40, -200], from: CUT4 + 0.15, to: flor1T - 0.2 });
tag({ text: '¡Flores!', big: true, off: BIG, from: flor1T, to: vuelveT + 0.35 });
tag({ text: 'DANZA DEL MENEO', big: true, off: BIG, from: danzaT - 0.05, to: CUT5 - 0.03 });
tag({ text: 'Carrera recta', at: () => MID, off: [-190, -300], from: carreraT, to: vueltaT - 0.1 });
tag({ text: 'Vuelta', at: () => loopPt(1, 0.5), off: [60, 170], from: vueltaT, to: ochoT });
tag({ text: 'En forma de 8', big: true, off: BIG, from: ochoT, to: angT + 0.3 });
tag({ text: 'Ángulo', at: () => V(P0.x + 0.2, P0.y + 0.55, 0.1), off: [-230, -190], from: angT + 0.2, to: vertT });
tag({ text: 'Vertical', at: () => V(P0.x, P0.y + 1.9, 0.1), off: [-150, -40], from: vertT, to: ang2T });
tag({ text: 'Sol', at: () => card.localToWorld(T.d.set(0, SUN_L, 0)), off: [210, -40], from: solT - 0.1, to: duraT });
tag({ text: 'Flores', at: () => card.localToWorld(T.c.copy(flIcon.position).applyAxisAngle(Zf, -TH).add(V(HIVE_L.x, HIVE_L.y + 0.06, 0))), off: [190, 60], from: florT + 0.1, to: solT - 0.15 });
tag({ text: '¡MISMO ÁNGULO!', big: true, off: LOW, from: solT, to: duraT - 0.05 });
tag({ text: 'MÁS MENEO...', big: true, off: BIG, from: duraT - 0.05, to: lejosT - 0.1 });
tag({ text: '...MÁS LEJOS', big: true, off: LOW, from: lejosT - 0.1, to: casiT - 0.1 });
tag({ text: '1 s ≈ 1 km', big: true, off: BIG, from: kmT - 0.1, to: c[7] });
tag({ text: 'Karl von Frisch', at: () => T.h, off: [0, -400], from: karlT, to: milT - 0.1 });
tag({ text: '1973', big: true, off: BIG, from: milT, to: premioT - 0.1 });
tag({ text: 'PREMIO NOBEL', big: true, off: BIG, from: premioT, to: mapaT - 0.1 });
tag({ text: 'Un MAPA... bailado', big: true, off: BIG, from: mapaT, to: END + 1 });

// ---------- sonidos ----------
sfx(0.05, 'boom', 0.5);
sfx(salenT + 0.05, 'puff', 0.5);
sfx(encT, 'pop', 0.6); sfx(flor1T, 'tap', 0.6);
sfx(danzaT - 0.05, 'riser_to', 0.6);
sfx(ochoT, 'pop', 0.6);
sfx(IMP, 'riser_to', 1); sfx(IMP, 'boom', 0.5);
sfx(RUN5[1], 'tap', 0.7); sfx(RUN5[2], 'tap', 0.7); sfx(RUN6[1], 'tap', 0.7); sfx(RUN6[2], 'tap', 0.7);
sfx(nobelT, 'boom', 0.45);
sfx(mapaT, 'pop', 0.6);

k.follow(t => t < CUT1 ? T.d : t < CUT2 ? EXP : t < CUT3 ? T.d : t < CUT4 ? T.h : t < CUT5 ? EXP : t < c[7] ? T.d : T.h);
k.run(t => {
  swayers.forEach(g => { g.userData.head.rotation.z = 0.08 * Math.sin(t * 1.6 + g.userData.ph); g.rotation.z = 0.025 * Math.sin(t * 1.3 + g.userData.ph); });
  poseField(t); poseComb(t); poseGarden(t);
});
