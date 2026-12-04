// Episodio (En 60 Segundos): el tiburón de Groenlandia, el vertebrado más longevo (estudio de 2016, Science).
// Lugares: MAR helado repetido en varios tramos (x = 0, 14, 28, 42, 56, 70), LABORATORIO (200) y ZOOM DEL CRISTALINO (240).
// Tiburones, peces y bichitos armados por código. Partículas con geometría de tamaño real (nada de setScalar sobre geometría grande).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic } from '/lib/decor.js';

const k = await setup('groenlandia', { sky: [[0, '#2a86c0'], [1, '#14507f']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const S0 = 0, SG = 0, SB = 0, SC = 0, SR = 0, SW = 0, LAB = 200, ZM = 240, BX = 100, TX = 300;       // todo el mar es el mismo decorado: las tomas cambian de ángulo y de distancia
const ease = u => u * u * (3 - 2 * u);
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const T = { a: V(0, 0, 0), b: V(0, 0, 0), d: V(0, 0, 0), e: V(0, 0, 0), eye: V(0, 0, 0) };
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
const grad = stops => (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([p, col]) => gr.addColorStop(p, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
const sphere = (parent, r, color, x, y, z, sx = 1, sy = 1, sz = 1, ow = 0.03) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), flat(color)), ow); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
const cone = (parent, r, h, color, x, y, z, rz = 0, sz = 1, seg = 3, ow = 0.03) => { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), flat(color)), ow); m.position.set(x, y, z); m.rotation.z = rz; m.scale.z = sz; parent.add(m); return m; };

// ---------- tiempos (cuándo se dice cada cosa) ----------
const T_ver = at('vertebrado', 0), T_long = at('longevo', 0);
const T_raro = at('raro', c[1]), T_edad = at('edad', c[1]), T_ojos = at('ojos', c[1]), T_mir = at('mirarle', c[1]);
const T_crist = at('cristalino', c[2]), T_c14 = at('carbono', c[2]), T_nac = at('nacio', c[2]);
const T_28 = at('veintiocho', c[3]), T_grande = at('grande', c[3]), T_5m = at('cinco', c[3]), T_272 = at('doscientos', c[3]), T_512 = at('quinientos', c[3]), T_anos = at('anos', T_512);
const T_prob = at('probable', c[4]), T_400 = at('cuatrocientos', c[4]), T_pero = at('pero', c[4]), T_lejos = at('lejos', c[4]);
const T_crece = at('crece', c[5]), T_cm = at('centimetro', c[5]);
const T_madura = at('madurar', c[6]), T_150 = at('ciento', c[6]);
const T_nada = at('nada', c[7]), T_seg = at('segundo', c[7]), T_helada = at('helada', c[7]);
const T_dorm = at('dormido', c[8]), T_quiza = at('quizas', c[8]), T_siglos = at('siglos', c[8]);
const IMP = c[3] + 0.45;                               // empieza la voz del impacto (el silencio va dentro de la frase)

// =====================================================================================
// PIEZAS COMPARTIDAS
// =====================================================================================
/** Tiburón de caricatura: cuerpo apuntando a +x. blink fijo = ojos entrecerrados (dormido). */
function makeShark({ color = 0x6f7f8e, belly = 0xc2ccd2, fin = 0x56646f } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const torso = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), flat(color)), 0.05); torso.scale.set(1, 0.42, 0.42); body.add(torso);
  const bel = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), flat(belly)); bel.scale.set(0.9, 0.2, 0.43); bel.position.set(0.04, -0.2, 0); body.add(bel);
  cone(body, 0.3, 0.62, fin, 0.0, 0.5, 0, 0.35, 0.25);
  const pect = [-1, 1].map(s => cone(body, 0.17, 0.5, fin, 0.25, -0.3, 0.36 * s, PI - 0.6, 0.3));
  const tailG = new THREE.Group(); tailG.position.set(-0.92, 0, 0); body.add(tailG);
  cone(tailG, 0.2, 0.8, fin, -0.12, 0.3, 0, 0.7, 0.25); cone(tailG, 0.14, 0.46, fin, -0.08, -0.2, 0, PI - 0.64, 0.25);
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(0.62, 0.1, 0.29 * s); body.add(g);
    const w = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), flat(0xffffff)), 0.014); w.scale.z = 0.6; g.add(w);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), INK); pu.position.set(0.045, -0.005, 0.05 * s); g.add(pu);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), basic(0xffffff)); hl.position.set(0.06, 0.02, 0.085 * s); g.add(hl);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.108, 12, 8), flat(color)); lid.position.z = 0.012 * s; g.add(lid);
    const bw = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 0.02), INK); bw.position.set(0.0, 0.13, 0.03 * s); g.add(bw);
    return { g, lid, bw, s };
  });
  const jaw = new THREE.Group(); jaw.position.set(0.42, -0.2, 0); body.add(jaw);
  const jb = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), flat(belly)), 0.06); jb.scale.set(0.5, 0.1, 0.27); jb.position.set(0.4, -0.04, 0); jaw.add(jb);
  const teeth = [];
  for (let i = 0; i < 4; i++) for (const z of [-0.12, 0.12]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 4), basic(0xffffff)); m.position.set(0.2 + i * 0.15, 0.04, z); jaw.add(m); teeth.push(m); }
  const cav = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), basic(0x4f1626)); cav.scale.set(0.45, 0.1, 0.24); cav.position.set(0.66, -0.25, 0); body.add(cav);
  const upT = []; for (let i = 0; i < 4; i++) for (const z of [-0.12, 0.12]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 4), basic(0xffffff)); m.rotation.z = PI; m.position.set(0.45 + i * 0.12, -0.3 + 0.01 * (i === 3 ? 3 : 0), z); body.add(m); upT.push(m); }
  return {
    root, body,
    pose({ x = 0, y = 0, z = 0, s = 1, face = 0, pitch = 0, ph = 0, tail = 0.4, open = 0, mood: mood0 = 'neutral', mood2 = null, mix = 1, blink = 0, roll = 0 }) {
      const mood = (mood2 && mix > 0.5) ? mood2 : mood0;
      root.visible = s > 0.004; if (!root.visible) return;
      root.position.set(x, y, z); root.rotation.set(roll, face, pitch); root.scale.setScalar(s);
      tailG.rotation.y = tail * Math.sin(ph); body.rotation.y = -0.09 * tail * Math.sin(ph - 1); pect.forEach((p, i) => { p.rotation.x = (i ? -1 : 1) * (0.6 + 0.2 * Math.sin(ph * 0.5)); });
      jaw.rotation.z = -open * 0.7; cav.visible = open > 0.05; upT.forEach(m => { m.visible = open > 0.05; }); teeth.forEach(m => { m.visible = open > 0.03; });
      const es = mood === 'surprised' ? 1.3 : 1;
      eyes.forEach(e => {
        e.g.scale.set(es, es, es);
        const lidK = Math.max(blink, mood === 'sly' ? 0.5 : mood === 'angry' ? 0.3 : 0);
        e.lid.visible = lidK > 0.02; e.lid.scale.set(1, Math.max(lidK, 0.001), 1); e.lid.position.y = 0.108 - 0.108 * lidK;
        e.bw.visible = mood === 'angry' || mood === 'worried'; e.bw.rotation.z = (mood === 'angry' ? -0.4 : 0.4);
      });
      root.updateMatrixWorld(true);
    },
    eye(side, out) { return body.localToWorld(out.set(0.66, 0.1, 0.29 * side)); },
  };
}
const shark = makeShark(), baby = makeShark({ color: 0x8794a0, belly: 0xd6dde2, fin: 0x6b7885 });

/** Tiburoncito simple (para el "grupo de 28"): pocas mallas. */
function makeMini(color) {
  const g = new THREE.Group(); scene.add(g);
  const body = new THREE.Group(); g.add(body);
  const t = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), flat(color)), 0.07); t.scale.set(1, 0.42, 0.42); body.add(t);
  cone(body, 0.3, 0.6, 0x56646f, 0.0, 0.5, 0, 0.35, 0.25, 3, 0.06);
  const tl = new THREE.Group(); tl.position.set(-0.92, 0, 0); body.add(tl); cone(tl, 0.2, 0.8, 0x56646f, -0.12, 0.2, 0, 0.7, 0.25, 3, 0.06);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), basic(0xffffff)); e.position.set(0.62, 0.12, 0.3 * s); e.scale.z = 0.6; body.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), INK); p.position.set(0.68, 0.11, 0.33 * s); body.add(p); }
  g.visible = false; return { g, tl };
}

function makeFish(color) {
  const g = new THREE.Group(); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), flat(color)), 0.02); b.scale.set(1, 0.62, 0.42); g.add(b);
  const tl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.13, 3), flat(color)), 0.015); tl.position.set(-0.17, 0, 0); tl.rotation.z = -PI / 2; tl.scale.z = 0.3; g.add(tl);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), basic(0xffffff)); e.position.set(0.07, 0.03, 0.05 * s); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), INK); p.position.set(0.085, 0.03, 0.065 * s); g.add(p); }
  return { g, tl };
}
const rockGeo = null;
function makeWeed(x, z, h, color) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const segs = []; const n = Math.round(h / 0.22);
  for (let i = 0; i < n; i++) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1 - i * 0.006, 12, 8), flat(color)), 0.02); m.scale.y = 1.5; g.add(m); segs.push(m); }
  return t => segs.forEach((m, i) => { const f = (i + 1) / segs.length; m.position.set(0.16 * f * Math.sin(t * 1.5 + x * 3 + i * 0.5) * (1 + f), 0.12 + i * 0.2, 0); });
}
const snowGeo = new THREE.SphereGeometry(0.025, 8, 6), snowMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 });
const bubGeo = new THREE.SphereGeometry(0.04, 10, 8), bubMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });

// =====================================================================================
// MAR HELADO: un decorado ancho, con "lugares" cada 14 m
// =====================================================================================
picture(scene, 180, 30, 50, 7, -12, grad([[0, '#8fd6f2'], [0.45, '#2f8fc8'], [1, '#14507f']]), 64);
surface(scene, tex.cobble({ base: '#c9d3d6', line: '#9fb0b8' }, 40, 8), 180, 30, 50, 0.001, 0, true);
{ const sf = new THREE.Mesh(new THREE.PlaneGeometry(180, 30), new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.95 })); sf.rotation.x = PI / 2; sf.position.set(50, 4.6, -4); scene.add(sf); }
const weedF = [], fishList = [], snowList = [], bubList = [], iceList = [];
for (const X of [S0]) {
  for (const [dx, z, r, col] of [[-3.6, -4.5, 2.2, 0x2f77a6], [3.8, -5.5, 2.6, 0x2b6d9c], [0.4, -8, 3.2, 0x2a6595], [-7, -7.5, 2.6, 0x2d70a0], [7, -7, 2.4, 0x2b6d9c]]) sphere(scene, r, col, X + dx, 0, z, 1, 0.55, 1, 0.05);
  for (const [dx, z, r, col] of [[-2.4, -1.4, 0.3, 0x8d97a3], [2.2, -2.2, 0.38, 0x7d8794], [-1.0, -2.6, 0.2, 0x9aa3ae], [1.4, -0.4, 0.2, 0x8d97a3]]) sphere(scene, r, col, X + dx, r * 0.5, z, 1, 0.7, 1, 0.025);
  [[-2.1, -1.8, 1.3, 0x5a9e8a], [-1.5, -2.6, 1.0, 0x6fb29b], [2.0, -2.2, 1.4, 0x5a9e8a], [2.6, -1.4, 1.0, 0x6fb29b]].forEach(([dx, z, h, col]) => weedF.push(makeWeed(X + dx, z, h, col)));
  // hielo colgando de la superficie
  [[-2.5, -3.4, 1.3], [0.5, -4.2, 1.6], [3.0, -3.0, 1.1], [-0.6, -6, 1.8]].forEach(([dx, z, r], i) => {
    const g = new THREE.Group(); g.position.set(X + dx, 3.15, z); scene.add(g);
    sphere(g, r, 0xeaf8ff, 0, 0, 0, 1, 0.3, 0.7, 0.045);
    for (const [ix, ih] of [[-0.35, 0.5], [0.0, 0.75], [0.4, 0.45]]) cone(g, 0.12 * r, ih, 0xd3effa, ix * r, -r * 0.3 - ih * 0.45, 0, PI, 1, 5, 0.03);
    iceList.push(g);
  });
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(snowGeo, snowMat); scene.add(m); snowList.push({ m, x: X + (rnd(i + X) - 0.5) * 6, z: -2 + rnd(i + 40) * 6, sp: 0.06 + rnd(i + 9) * 0.08, off: rnd(i + 77) * 9, ph: rnd(i + 5) * 6 }); }
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(bubGeo, bubMat); scene.add(m); bubList.push({ m, x: X + (rnd(i + 3 + X) - 0.5) * 5, z: lerp(-2.2, 1.6, rnd(i + 50)), sp: 0.4 + rnd(i + 9) * 0.5, off: rnd(i + 77) * 9, s: 0.6 + rnd(i + 31) * 0.9 }); }
  [[0xc9a46a, -1.6, 2.4, 2.4, 0.5, 0.5, 0, -1.4], [0xb98a52, 1.3, 1.1, 2.6, 0.4, 0.45, 2, -2.4], [0xd2b27a, 0.2, 2.2, 3.0, 0.5, 0.4, 4, -1.0], [0xc9a46a, 2.1, 0.8, 2.0, 0.3, 0.6, 7, -3.0]]
    .forEach(([col, cx, cy, ax, ay, sp, ph, z]) => fishList.push({ ...makeFish(col), cx: X + cx, cy, ax, ay, sp, ph, z, s: 1.0 }));
}
const rays = [-3, -1.2, 1.1, 3.0].map((x, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8 + 0.2 * (i % 2), 5.5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false })); m.position.set(x, 2.4, -5.5); m.rotation.z = -0.3; scene.add(m); return m; });
const mini = Array.from({ length: 28 }, (_, i) => makeMini([0x6f7f8e, 0x7a8a99, 0x657584][i % 3]));
const bangG = k.glyph('!', '#ffd23a', 0.5), qG = k.glyph('?', '#ffd23a', 0.55);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.3));

// regla vertical (crece) y calendario que pasa
const ruler = new THREE.Group(); ruler.position.set(SR + 0.9, 0, 0.1); scene.add(ruler);
block(ruler, 0xf2d27a, -0.2, 0.2, 0.2, 2.2, 0.05, -0.05, 0.02);
for (let i = 0; i <= 18; i++) k.plane(ruler, INK, i % 5 === 0 ? 0.22 : 0.12, i % 5 === 0 ? 0.035 : 0.022, -0.1, 0.3 + i * 0.1, 0.06);
const marker = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 4), flat(0xd63c3c)), 0.025); marker.rotation.z = PI / 2; scene.add(marker);
const pages = Array.from({ length: 10 }, () => { const m = k.sign('AÑO', 0.34, 0.24); m.visible = false; scene.add(m); return m; });
const bracket = new THREE.Group(); scene.add(bracket);
{ k.plane(bracket, INK, 3.9, 0.17, 0, 0, 0); k.plane(bracket, 0xffd23a, 3.8, 0.09, 0, 0, 0.01);
  for (const sx of [-1.9, 1.9]) { k.plane(bracket, INK, 0.17, 0.62, sx, 0, 0); k.plane(bracket, 0xffd23a, 0.09, 0.54, sx, 0, 0.01); } }   // llave horizontal que mide el largo
const lupa = new THREE.Group(); scene.add(lupa);
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 28), INK); lupa.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.28 })); glass.position.z = 0.01; lupa.add(glass);
  const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.5, 10), flat(0x7a4b2a)), 0.012); h.position.set(0.28, -0.4, 0); h.rotation.z = 0.7; lupa.add(h); }

// =====================================================================================
// LABORATORIO (x = 200) y ZOOM DEL CRISTALINO (x = 240)
// =====================================================================================
picture(scene, 24, 14, LAB, 3.5, -2.6, grad([[0, '#e9f4f8'], [1, '#cfe3ec']]), 64);
surface(scene, tex.tiles({ base: '#f4f8fa', line: '#cddbe3', n: 6 }, 14, 4), 24, 10, LAB, 5, -2.5);
k.plane(scene, 0x3f7fa8, 24, 1.1, LAB, 0.55, -2.49); k.plane(scene, INK, 24, 0.06, LAB, 1.12, -2.48);
surface(scene, tex.planks({ base: '#9fb0b8', line: '#7d8f98', seed: 3 }, 10, 7), 24, 20, LAB, 0.001, 0, true);
windowPic(scene, 1.5, 1.3, LAB - 1.7, 2.9, -2.47, { curtain: '#7fb8d8' }); windowPic(scene, 1.0, 1.3, LAB + 2.2, 2.9, -2.47);
block(scene, 0x6a7a86, LAB - 0.4, LAB + 2.6, 3.0, 3.07, -1.8, -2.4, 0.012);                                  // estante
[[0.0, 0xe0a030], [0.4, 0x3f8f6b], [0.8, 0xc8443a], [1.2, 0x3b82c4], [1.6, 0xf2c230], [2.0, 0x8a6bbf]].forEach(([x, col]) => { block(scene, col, LAB + x - 0.12, LAB + x + 0.12, 3.07, 3.4, -1.95, -2.25, 0.012); block(scene, 0xe9e4d6, LAB + x - 0.09, LAB + x + 0.09, 3.4, 3.47, -2.0, -2.2, 0.01); });
block(scene, 0x8a6a45, LAB - 1.9, LAB + 1.2, 0, 0.78, 0.0, 0.85, 0.02); block(scene, 0xb08a5a, LAB - 2.0, LAB + 1.3, 0.78, 0.86, -0.05, 0.9, 0.016);   // mesa
for (const [dx, col] of [[-1.4, 0xdff3fb], [0.55, 0xdff3fb]]) { const o = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), flat(col)), 0.014); o.position.set(LAB + dx, 0.96, 0.52); scene.add(o); }
block(scene, 0xdfe3ea, LAB - 1.7, LAB - 1.0, 0.86, 0.9, 0.7, 0.3, 0.01);                                       // bandeja
function lensTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#9fd4ee' : '#eaf7fd'; g.beginPath(); g.arc(128, 128, 118 - i * 16, 0, 7); g.fill(); }
  g.fillStyle = '#4aa8e8'; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const LENS_T = lensTex();
function makeLens() {
  const g = new THREE.Group(); scene.add(g);
  const ball = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), flat(0xdff3fb)), 0.07); ball.scale.set(1, 1, 0.5); g.add(ball);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.96, 32), new THREE.MeshBasicMaterial({ map: LENS_T })); face.position.z = 0.5; g.add(face);
  return g;
}
const lensHand = makeLens(), lensBig = makeLens();
picture(scene, 24, 14, ZM, 3, -3, grad([[0, '#1d4f78'], [1, '#0f2e4f']]), 64);
picture(scene, 12, 12, ZM, 2.5, -2.9, (g, W, H) => { g.fillStyle = 'rgba(255,255,255,0.10)'; for (let i = 0; i < 60; i++) { const r = Math.abs(Math.sin(i * 91.7) * 43758.5) % 1, q = Math.abs(Math.sin(i * 12.3 + 5) * 9871.3) % 1; g.beginPath(); g.arc(r * W, q * H, 2 + (i % 3), 0, 7); g.fill(); } }, 512);

/** Bichito con cara: esfera de radio 1 (se escala con r). Átomo de carbono 14. */
function makeBlob({ color = 0x4a4f5a } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const sp = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), flat(color)), 0.07); body.add(sp);
  const eyes = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.36, 0.2, 0.9); body.add(g); disc(g, 0.25, INK, 0, 0, 0); disc(g, 0.2, 0xffffff, 0, 0, 0.01); const pupil = disc(g, 0.1, INK, 0, 0, 0.02); disc(pupil, 0.3, 0xffffff, 0.3, 0.3, 0.01); return { g, pupil }; });
  const mouth = new THREE.Group(); mouth.position.set(0, -0.3, 0.93); body.add(mouth);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 16, PI), new THREE.MeshBasicMaterial({ color: 0xffffff })); smile.rotation.z = PI; smile.position.y = 0.12; mouth.add(smile);
  const oh = new THREE.Group(); mouth.add(oh); disc(oh, 0.16, 0xffffff, 0, 0, 0, 0.2); disc(oh, 0.1, 0x4f1626, 0, -0.01, 0.01, 0.13);
  return {
    root,
    pose({ x = 0, y = 0, z = 0, r = 0.3, mood = 'neutral', t = 0, kk = 0 }) {
      root.visible = r > 0.004; if (!root.visible) return;
      root.position.set(x, y, z); root.scale.setScalar(r);
      const bl = blinkAt(t, kk); eyes.forEach(e => { e.g.scale.set(1, Math.max(1 - 0.9 * bl, 0.1), 1); });
      smile.visible = mood === 'neutral'; oh.visible = mood === 'surprised';
    },
  };
}
const atoms = [0, 1, 2, 3, 4].map(() => makeBlob());

const sci = makeToon({ shirt: 0xf4f1e8, hair: 0x2b2118, mustache: true, detail: ['collar', 'buttons', 'badge'], trim: 0x3b82c4 }); scene.add(sci.root);
k.walker({ toon: { shirt: 0x3b82c4, hair: 0x6b4a2a, detail: ['collar', 'belt'] }, cx: LAB, z: -1.7, speed: 0.6, off: 3, dir: -1, span: 10 });


// =====================================================================================
// BARCO CIENTIFICO EN EL HIELO (x = 100) y VELERO (x = 300)
// =====================================================================================
const iceberg = (x0, bx, h, z, col = 0xffffff) => { const g = k.poly(scene, [[bx - 2.1, 0], [bx - 0.5, h], [bx + 0.5, h * 0.72], [bx + 2.1, 0]], col, 0.06); g.position.set(x0, 0, z); return g; };
picture(scene, 70, 30, BX, 7, -10, grad([[0, '#bfe3f5'], [0.6, '#eaf6fb'], [1, '#fdf3d6']]), 64);
iceberg(BX, -4.5, 3.4, -8); iceberg(BX, -0.5, 2.4, -8, 0xe3f3fb); iceberg(BX, 3.8, 3.8, -8); iceberg(BX, 8, 2.6, -8, 0xe3f3fb); iceberg(BX, -9, 2.8, -8, 0xe3f3fb);
k.plane(scene, 0x3f9fd0, 70, 2.4, BX, 0.2, -6); k.plane(scene, 0xffffff, 70, 0.06, BX, 1.4, -5.99);
surface(scene, tex.planks({ base: '#a87848', line: '#6f4a28', seed: 5 }, 14, 2), 40, 7, BX, 0.001, 1.5, true);
for (let i = -6; i <= 6; i++) block(scene, 0x6f4a28, BX + i * 1.2 - 0.04, BX + i * 1.2 + 0.04, 0, 0.9, -1.9, -2.0, 0.014);
block(scene, 0x8a5a33, BX - 8, BX + 8, 0.82, 0.9, -1.88, -2.02, 0.014);
block(scene, 0xe0a030, BX - 3.0, BX - 2.4, 0, 0.55, -0.6, -1.2, 0.02); block(scene, 0xc8443a, BX + 3.0, BX + 3.7, 0, 0.7, -0.7, -1.4, 0.02);
const sA = makeToon({ shirt: 0xf08a24, hair: 0x6b4a2a, detail: ['collar', 'buttons', 'belt'] }), sB = makeToon({ shirt: 0x3b82c4, hair: 0x23262d, mustache: true, detail: ['collar', 'buttons', 'belt'] });
scene.add(sA.root, sB.root);
const deckShark = makeShark({ color: 0x6f7f8e });
const tape = new THREE.Group(); scene.add(tape);
{ k.plane(tape, INK, 1.9, 0.1, 0, 0, 0); k.plane(tape, 0xffd23a, 1.86, 0.065, 0, 0, 0.005); for (let i = -9; i <= 9; i++) k.plane(tape, INK, 0.012, i % 5 ? 0.04 : 0.065, i * 0.1, 0, 0.01); }
picture(scene, 70, 30, TX, 7, -10, grad([[0, '#bfe3f5'], [0.6, '#eaf6fb'], [1, '#fdf3d6']]), 64);
iceberg(TX, -5, 2.6, -8, 0xe3f3fb); iceberg(TX, 5.2, 3.0, -8);
picture(scene, 40, 3.4, TX, -1.7, -1.4, grad([[0, '#2f8fc8'], [1, '#14507f']]), 64);
k.plane(scene, 0xdff6ff, 40, 0.1, TX, 0.0, -1.35);
const shipG = new THREE.Group(); scene.add(shipG);
{ k.poly(shipG, [[-1.15, 0.6], [1.2, 0.6], [0.85, -0.12], [-0.85, -0.12]], 0x7a4b2a, 0.05).position.z = 0.0;
  block(shipG, 0x5a3a20, -0.04, 0.04, 0.6, 2.4, 0.1, -0.1, 0.015); block(shipG, 0x5a3a20, -0.9, -0.82, 0.6, 1.9, 0.1, -0.1, 0.015);
  k.poly(shipG, [[-0.62, 1.0], [0.66, 1.0], [0.58, 2.1], [-0.54, 2.1]], 0xf5ead0, 0.045).position.z = 0.15;
  k.poly(shipG, [[-0.8, 0.95], [-0.2, 0.95], [-0.24, 1.7], [-0.78, 1.7]], 0xe8dcc0, 0.04).position.z = 0.16;
  k.poly(shipG, [[0.04, 2.4], [0.4, 2.32], [0.04, 2.2]], 0xd63c3c, 0.03).position.z = 0.0;
  for (let i = 0; i < 5; i++) disc(shipG, 0.06, INK, -0.7 + i * 0.4, 0.28, 0.02); }
const sail1 = makeToon({ shirt: 0xc8553d, hair: 0x2b2118, hat: { type: 'bowler', color: 0x2b2f3a, band: 0x15171c }, mustache: true, detail: ['stripes'] });
const sail2 = makeToon({ shirt: 0xe9e4d6, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['belt'] });
scene.add(sail1.root, sail2.root);
const floes = [-2.5, 1.9, 3.4].map((x, i) => sphere(scene, 0.45 - 0.08 * i, 0xeaf8ff, TX + x, 0.0, -0.8 + 0.2 * i, 1, 0.3, 0.8, 0.035));
const eyeProp = new THREE.Group(); eyeProp.position.set(LAB + 0.7, 1.12, 0.45); scene.add(eyeProp);
{ sphere(eyeProp, 0.2, 0xffffff, 0, 0, 0, 1, 1, 1, 0.025); disc(eyeProp, 0.11, INK, 0, 0, 0.19); disc(eyeProp, 0.1, 0x3f8fbf, 0, 0, 0.195); disc(eyeProp, 0.045, INK, 0, 0, 0.2); disc(eyeProp, 0.02, 0xffffff, -0.03, 0.03, 0.205);
  const dish = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 20), flat(0xdfe3ea)), 0.012); dish.position.set(0, -0.22, 0); eyeProp.add(dish); }
const micro = new THREE.Group(); micro.position.set(LAB - 0.4, 0.86, 0.3); scene.add(micro);
{ block(micro, 0x3a4250, -0.28, 0.28, 0, 0.1, 0.18, -0.18, 0.016); block(micro, 0x3a4250, 0.12, 0.22, 0.1, 0.9, 0.06, -0.06, 0.014);
  const tb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.62, 14), flat(0xdfe3ea)), 0.014); tb.position.set(-0.04, 0.7, 0); tb.rotation.z = 0.5; micro.add(tb);
  const ep = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12), flat(0x23262d)), 0.012); ep.position.set(-0.22, 0.96, 0); ep.rotation.z = 0.5; micro.add(ep);
  block(micro, 0x9aa3ae, -0.18, 0.1, 0.1, 0.16, 0.12, -0.12, 0.012); }

// =====================================================================================
// POSES
// =====================================================================================
/** Dónde está y cómo nada el tiburón de la intro y del cierre (viene hacia la cámara, 3/4 de frente, dormido). */
const P0 = t => ({ x: S0 - 0.85 + 0.12 * t, y: 1.5 + 0.06 * Math.sin(t * 1.1), z: 0.1 + 0.05 * t, s: 1.0, face: -1.0 + 0.12 * Math.sin(t * 0.45), ph: t * 3.0 });
const sleepy = t => 0.55 + 0.1 * Math.sin(t * 1.7);
const p0 = P0(0);                                                          // para ubicar las tomas de la apertura
const hd = (p, d = 0.3) => [p.x + d * Math.cos(p.face), p.y - 0.05, p.z - d * Math.sin(p.face)];     // la cabeza del tiburón

function poseMain(t) {
  let p = null;
  if (t < c[2]) {                                                       // gancho: nada despacio hacia la cámara, dormido
    const q = P0(t), ex = win(t, T_ojos - 0.3, c[2] - 0.15, 0.2);
    p = { ...q, tail: 0.3, open: t > T_ver - 0.2 && t < T_long + 0.3 ? 0.12 : 0.04, blink: ex > 0.5 ? 0 : sleepy(t) * (1 - ex), pitch: 0.04 * Math.sin(t * 1.3),
      ...moodAt(t, [[0, 'neutral'], [T_raro, 'surprised'], [T_raro + 0.9, 'neutral'], [T_ojos - 0.15, 'surprised']]) };
  } else if (t >= 15.0 && t < c[5]) {                                    // el grande, de 5 m (escala 1,9) y la pregunta
    const e = t - 15.0, big = 1.9, x0 = t < c[4] ? SB - 1.4 : SC - 1.2, v = t < c[4] ? 0.55 : 0.2;
    const away = prog(t, T_pero - 0.2, T_lejos + 0.8);
    p = t < c[4]
      ? { x: x0 + v * e, y: 1.75 + 0.05 * Math.sin(t * 1.4), z: 0, s: big, face: 0.05 * Math.sin(t * 0.8), ph: t * 2.2, tail: 0.28, blink: sleepy(t), mood: 'neutral', open: 0.06 }
      : { x: TX - 0.9 + 0.3 * (t - c[4]), y: -1.2 + 0.05 * Math.sin(t * 1.4), z: 0.6, s: 1.0, face: lerp(0.0, 0.7, away) + 0.04 * Math.sin(t), ph: t * 2.0, tail: 0.25, blink: sleepy(t) * (1 - 0.6 * win(t, T_prob, T_400 + 0.6, 0.2)), mood: 'neutral', open: 0.05 };
  } else if (t >= c[5] && t < c[6]) {                                    // regla: crece apenas
    p = { x: SR - 0.8 + 0.03 * (t - c[5]), y: 1.45 + 0.04 * Math.sin(t * 1.4), z: 0, s: 1.0, face: 0, ph: t * 2.2, tail: 0.28, blink: sleepy(t), mood: 'neutral', open: 0.05 };
  } else if (t >= c[6] && t < c[7]) {                                    // madura: crece de chico a adulto mientras pasan los años
    const g = ease(prog(t, c[6] + 0.1, c[7] - 0.15));
    p = { x: SR - 0.8, y: 0.9 + 0.7 * g + 0.04 * Math.sin(t * 1.5), z: 0, s: lerp(0.35, 1.05, g), face: 0.15 * Math.sin(t * 0.6), ph: t * 3, tail: 0.35, blink: 0.25 * (1 - g), mood: 'happy', open: 0.0 };
  } else if (t >= c[7] && t < c[8]) {                                    // despacísimo, en agua helada
    const e = t - c[7];
    p = { x: SW - 1.0 + 0.34 * e, y: 1.5 + 0.04 * Math.sin(t * 1.5), z: 0, s: 1.1, face: 0.0, ph: t * 1.8, tail: 0.22, blink: sleepy(t), mood: 'neutral', open: 0.05 };
  } else if (t >= c[8]) {                                                // cierre: vuelve al arranque (loop)
    const q = P0(t - c[8]), wake = win(t, T_dorm - 0.15, T_quiza + 0.05, 0.12), sl = win(t, T_quiza, END + 1, 0.15);
    p = { ...q, tail: 0.3, open: 0.04, blink: wake > 0.5 ? 0 : sleepy(t), pitch: 0.04 * Math.sin(t * 1.3),
      ...moodAt(t, [[c[8], 'neutral'], [T_dorm - 0.1, 'surprised'], [T_quiza + 0.2, 'sly']]) };
  }
  if (!p) { shark.pose({ s: 0 }); return; }
  shark.pose(p);
}

function poseBaby(t) {
  const on = t >= T_nac - 0.2 && t < IMP;
  if (!on) { baby.pose({ s: 0 }); sparks[5].visible = false; return; }
  const e = t - (T_nac - 0.2), x = S0 - 0.55 + 0.3 * e;
  baby.pose({ x, y: 1.35 + 0.1 * Math.sin(t * 2.5), z: 0.6, s: 0.7 * popIn(t, T_nac - 0.2, c[3] + 1, 0.3), face: -0.35, ph: t * 7, tail: 0.5, mood: 'happy', open: 0.0 });
  const bs = popIn(t, T_nac + 0.1, IMP - 0.1, 0.3);
  k.glyphAt(sparks[5], T.a.set(x, 1.8, 0.7), 0.1, 0.1, bs, t * 2);
}

/** 28 tiburoncitos en grilla de 6 x 5 (se ven 28), que van apareciendo de a uno. */
function poseGrid(t) {
  const on = t >= IMP - 0.06 && t < 14.95;
  mini.forEach((m, i) => {
    const vis = on && i < 28; m.g.visible = vis; if (!vis) return;
    const col = i % 7, row = Math.floor(i / 7), u = popIn(t, IMP - 0.05 + i * 0.035, END + 9, 0.25);
    const sx = i % 2 ? 1 : -1, vx = Math.sin(t * 0.5 + i) * 0.04;
    m.g.visible = u > 0.01;
    m.g.position.set(SG + (col - 3) * 0.5 + vx, 0.9 + row * 0.62 + 0.03 * Math.sin(t * 1.6 + i), 0.2); m.g.scale.setScalar(0.22 * Math.max(u, 0.001)); m.g.rotation.y = -0.15 * sx * 0 + 0.1 * Math.sin(t * 0.7 + i);
    m.tl.rotation.y = 0.5 * Math.sin(t * 5 + i * 0.7);
  });
}

function poseSea(t) {
  rays.forEach((m, i) => { m.material.opacity = 0.07 + 0.05 * Math.sin(t * 0.8 + i * 1.7); });
  weedF.forEach(f => f(t));
  iceList.forEach((g, i) => { g.position.y = 3.15 + 0.05 * Math.sin(t * 0.7 + i); g.rotation.z = 0.03 * Math.sin(t * 0.5 + i * 1.7); });
  bubList.forEach(b => { const u = ((t * b.sp + b.off) % 4.0) / 4.0; b.m.position.set(b.x + 0.08 * Math.sin(t * 2.3 + b.off), lerp(0.2, 4.2, u), b.z); b.m.scale.setScalar(b.s * (0.5 + 0.7 * Math.min(u * 4, 1))); });
  snowList.forEach(s => { const u = (((t * s.sp + s.off) % 1) + 1) % 1; s.m.position.set(s.x + 0.2 * Math.sin(t * 0.5 + s.ph), lerp(4.2, 0.1, u), s.z); });
  fishList.forEach((f, i) => {
    const a = t * f.sp + f.ph, dx = Math.cos(a) * f.ax * f.sp, side = dx >= 0 ? 1 : -1;
    let x = f.cx + Math.sin(a) * f.ax, y = f.cy + Math.sin(a * 1.4) * 0.3, face = side > 0 ? 0 : PI;
    if (i === fishList.length - 1) { const u = lin(t, T_nada + 0.3, T_nada + 1.7); x = SW - 3.6 + 7 * u; y = 1.1; face = 0; }   // un bacalao pasa corriendo y deja atrás al tiburón
    f.g.position.set(x, y, f.z); f.g.rotation.y = face; f.g.scale.setScalar(f.s); f.tl.rotation.y = 0.7 * Math.sin(t * 12 + i);
  });
  // marca de la regla y hojas del calendario
  const grow = prog(t, c[5] + 0.2, c[6] - 0.2);
  ruler.visible = t >= c[5] - 0.1 && t < c[6] + 0.1; marker.visible = t >= c[5] - 0.1 && t < c[6]; marker.position.set(SR + 0.55, 1.2 + 0.4 * ease(grow), 0.2);
  pages.forEach((m, i) => {
    const t0 = c[6] + 0.1 + i * 0.2, u = (t - t0) / 1.3; m.visible = u > 0 && u < 1 && t < c[7];
    if (!m.visible) return;
    const a = u * 5 + i * 0.7; m.position.set(SR + 1.0 + 0.4 * Math.sin(a), 0.5 + 2.2 * u, -1.0 + 0.2 * Math.cos(a)); m.rotation.set(0.5 * Math.sin(a), 0.7 * Math.cos(a), 0.4 * Math.sin(a * 1.3)); m.scale.setScalar(Math.min(1, u * 5) * (1 - prog(u, 0.8, 1)));
  });
  // llave de 5 m al lado del grande
  const bk = popIn(t, T_5m - 0.1, T_272 - 0.2, 0.3);
  bracket.visible = bk > 0.01; bracket.position.set(shark.root.position.x, 0.62, 0.35); bracket.scale.set(Math.max(bk, 0.001), Math.max(bk, 0.001), 1);
  // signos
  const qk = popIn(t, T_pero, T_lejos + 1.1);
  k.glyphAt(qG, T.a.set(shark.root.position.x + 0.5, -0.4, 0.9), 0.0, 0.0, qk, 0.12 * Math.sin(t * 7));
  k.glyphAt(bangG, T.b.set(SB + 0.2, 3.0, 0.6), 0.9, 0.0, popIn(t, T_272, T_272 + 1.0) * 0 , 0);
  sparks.slice(0, 3).forEach((m, i) => { const kk = popIn(t, T_400 + 0.1 * i, T_400 + 1.1 + 0.1 * i); k.glyphAt(m, T.a.set(TX - 0.2, 1.5, 0.7), [-1.1, 1.4, 1.2][i], [0.9, 0.7, -0.2][i], t < c[5] ? kk : 0, t * 2 + i); });
  sparks.slice(3, 5).forEach((m, i) => { const kk = t >= c[8] ? popIn(t, T_quiza + 0.1 * i, END + 5) * 0 : 0; k.glyphAt(m, T.a.set(0, 0, 0), 0, 0, kk, 0); });
}

function poseLab(t) {
  const on = t >= c[2] - 0.05 && t < T_nac - 0.2;
  sci.root.visible = on; lensHand.visible = false; lensBig.visible = false; atoms.forEach(a => a.pose({ r: 0 }));
  if (!on) { [0, 1, 2].forEach(i => { sparks[i].visible = false; }); return; }
  const x = LAB - 1.05, zm = t >= T_c14 - 0.1;
  sci.pose(alive({ x, z: -0.1, face: zm ? 0.5 : 1.15, lean: zm ? 0 : 0.28, squash: breathe(t) * settle(t, c[2] + 0.5, 0.1), y: hop(t, T_c14 - 0.1, 0.1), blink: blinkAt(t, 0), look: zm ? V(LAB + 0.3, 2.3, 3) : V(LAB - 0.5, 1.75, 1.0),
    handR: V(x + 0.55, 1.1, 0.25), wR: zm ? 0 : 1, handL: talk(t, x, -0.1, -1), wL: zm ? 0.8 : 0, ...moodAt(t, [[0, 'neutral'], [T_crist, 'happy'], [T_c14, 'surprised']]) }, t, 0.7));
  const u = popIn(t, T_c14 - 0.1, END + 9, 0.35), cx = LAB + 0.35, cy = 2.25;
  lensBig.visible = zm; lensBig.position.set(cx, cy, 0.4); lensBig.scale.setScalar(0.42 * Math.max(u, 0.001)); lensBig.rotation.y = 0.25 * Math.sin(t * 0.9); lensBig.rotation.x = 0.1 * Math.sin(t * 0.7);
  atoms.forEach((a, i) => {
    const th = t * 1.1 + i * (PI * 2 / 5), R = 0.7 + 0.04 * Math.sin(t * 3 + i), kk = popIn(t, T_c14 + 0.25 * i, END + 9, 0.3);
    a.pose({ x: cx + Math.cos(th) * R, y: cy + Math.sin(th) * R * 0.9, z: 0.6, r: zm ? 0.15 * kk : 0, mood: t > T_c14 + 0.6 + 0.1 * i ? 'neutral' : 'surprised', t, kk: i * 0.6 });
  });
  [1, 2].forEach(i => k.glyphAt(sparks[i], T.a.set(cx, cy, 0.5), [-0.6, 0.6][i - 1], [0.5, 0.45][i - 1], zm ? popIn(t, T_c14 + 0.3 + 0.12 * i, T_nac - 0.3, 0.25) : 0, t * 2 + i));
}

/** Barco cientifico: dos cientificos miden al tiburon con una cinta. */
function poseDeck(t) {
  const on = t >= c[1] + 1.2 && t < c[2];
  sA.root.visible = sB.root.visible = on; tape.visible = on;
  if (!on) { deckShark.pose({ s: 0 }); lupa.visible = false; return; }
  const pop = popIn(t, c[1] + 1.25, END + 9, 0.3), surp = moodAt(t, [[0, 'happy'], [T_ojos - 0.2, 'surprised']]);
  deckShark.pose({ x: BX + 0.1, y: 0.46, z: -0.2, s: Math.max(pop, 0.001), face: -0.35, ph: t * 4, tail: 0.15, blink: sleepy(t) * 0.5, mood: 'neutral', open: 0.05 });
  const hA = V(BX - 0.7, 0.55, 0.75), hB = V(BX + 1.25, 0.55, 0.75);
  sA.pose(alive({ x: BX - 1.2, z: 0.2, face: 0.75, squash: breathe(t) * settle(t, c[1] + 1.3, 0.1), blink: blinkAt(t, 0), look: V(BX + 0.3, 1.2, 3), handR: hA, wR: 1, handL: talk(t, BX - 1.2, 0.2, -1), wL: 0.8, ...surp }, t, 0.5));
  sB.pose(alive({ x: BX + 1.6, z: 0.2, face: -0.75, squash: breathe(t, 1) * settle(t, c[1] + 1.4, 0.1), blink: blinkAt(t, 0.9), look: V(BX + 0.3, 1.2, 3), handL: hB, wL: 1, handR: talk(t, BX + 1.6, 0.2, 1), wR: 0.8, ...surp }, t, 1.6));
  tape.position.set((hA.x + hB.x) / 2, 0.56, 0.78); tape.scale.set(Math.max(pop, 0.001), 1, 1);
  const lp = popIn(t, T_mir - 0.1, c[2] - 0.05, 0.3); lupa.visible = lp > 0.01;
  if (lupa.visible) { deckShark.eye(1, T.eye); lupa.position.set(T.eye.x, T.eye.y, T.eye.z + 0.5); lupa.scale.setScalar(Math.max(lp, 0.001) * 0.42); lupa.rotation.z = 0.06 * Math.sin(t * 2.5); }
}
/** Velero de epoca con marineros arriba y el tiburon abajo. */
function poseShip(t) {
  const on = t >= c[4] && t < c[5];
  shipG.visible = sail1.root.visible = sail2.root.visible = on;
  floes.forEach((m, i) => { m.position.y = 0.03 * Math.sin(t * 1.3 + i); });
  if (!on) return;
  const e = t - c[4], bob = 0.05 * Math.sin(t * 1.6), sx = TX - 0.2 + 0.18 * e;
  shipG.position.set(sx, bob, 0); shipG.rotation.z = 0.025 * Math.sin(t * 1.3);
  sail1.pose(alive({ x: sx - 0.75, y: 0.6 + bob, z: 0.35, face: 0.3, blink: blinkAt(t, 0.3), look: V(sx, 1.5, 3), handR: V(sx - 0.45, 2.0 + 0.15 * Math.sin(t * 7), 0.4), wR: 1, mood: 'happy' }, t, 0.3));
  sail2.pose(alive({ x: sx + 0.35, y: 0.6 + bob, z: 0.35, face: -0.2, blink: blinkAt(t, 1.1), look: V(sx, 1.5, 3), handL: V(sx + 0.7, 1.9 + 0.15 * Math.sin(t * 7 + 1), 0.4), wL: 1, mood: 'happy' }, t, 1.2));
}

// ---------- camara ----------
deckShark.pose({ x: BX + 0.1, y: 0.46, z: -0.2, s: 1.0, face: -0.35 }); const eyeD = deckShark.eye(1, V(0, 0, 0)); deckShark.pose({ s: 0 });
const q3 = P0(2.9), q6 = P0(5.4);
const shots = [
  { t: 0, pos: [p0.x - 0.1, 1.5, p0.z + 6.2], look: [p0.x + 0.3, 1.45, p0.z + 0.2] },
  { t: 1.5, pos: [S0 - 0.5, 1.6, 9.5], look: [S0 - 0.3, 1.6, 0] },
  { t: 2.5, pos: [q3.x - 0.3, 0.35, q3.z + 6.0], look: [q3.x + 0.2, 1.9, q3.z] },
  { t: T_ver + 0.5, pos: [q3.x + 0.8, 1.5, q3.z + 4.4], look: [q3.x + 0.3, 1.45, q3.z], glide: true },
  { t: 4.0, pos: [q3.x - 1.4, 1.2, q3.z + 5.2], look: [q3.x + 0.3, 1.5, q3.z] },
  { t: c[1], pos: [S0 + 2.2, 1.4, 8.0], look: [S0 + 0.8, 1.6, 0.6] },
  { t: 5.5, pos: [q6.x + 0.3, 2.6, q6.z + 6.5], look: [q6.x + 0.3, 1.4, q6.z] },
  { t: c[1] + 1.2, pos: [BX + 0.15, 1.5, 11.0], look: [BX + 0.15, 1.0, 0], cut: true },
  { t: T_edad, pos: [BX + 0.2, 1.1, 6.2], look: [BX + 0.2, 0.95, 0] },
  { t: T_mir - 0.2, pos: [eyeD.x + 0.1, eyeD.y + 0.05, eyeD.z + 2.6], look: [eyeD.x, eyeD.y, eyeD.z] },
  { t: T_ojos - 0.1, pos: [BX - 1.0, 1.4, 4.2], look: [BX - 1.0, 1.35, 0] },
  { t: c[2], pos: [LAB - 0.3, 1.5, 10.0], look: [LAB - 0.3, 1.5, 0], cut: true },
  { t: T_crist - 0.1, pos: [LAB - 0.1, 1.4, 5.8], look: [LAB - 0.1, 1.4, 0] },
  { t: T_c14 - 0.1, pos: [LAB - 0.1, 1.8, 8.6], look: [LAB - 0.1, 1.8, 0] },
  { t: T_c14 + 0.8, pos: [LAB - 0.1, 1.9, 9.8], look: [LAB - 0.1, 1.8, 0] },
  { t: T_nac - 0.3, pos: [S0 - 0.3, 1.5, 6.4], look: [S0 - 0.3, 1.4, 0.4], cut: true },
  { t: IMP - 0.06, pos: [SG, 1.9, 12.0], look: [SG, 1.9, 0] },
  { t: T_28 + 1.0, pos: [SG, 1.9, 11.2], look: [SG, 1.9, 0] },
  { t: T_28 + 1.9, pos: [SG, 1.9, 10.4], look: [SG, 1.9, 0], glide: true },
  { t: T_grande - 0.05, pos: [SB - 0.3, 1.7, 13], look: [SB - 0.1, 1.7, 0] },
  { t: T_5m - 0.1, pos: [SB - 0.2, 3.1, 14.5], look: [SB - 0.2, 2.3, 0] },
  { t: T_272 - 0.2, pos: [SB + 0.0, 1.8, 11.5], look: [SB + 0.0, 1.7, 0] },
  { t: 17.6, pos: [SB + 0.1, 0.5, 11.0], look: [SB + 0.4, 1.9, 0] },
  { t: T_512 - 0.3, pos: [SB + 0.8, 1.7, 11.5], look: [SB + 0.8, 1.7, 0.2] },
  { t: 19.2, pos: [SB + 1.8, 2.6, 11.0], look: [SB + 0.8, 1.7, 0] },
  { t: c[4], pos: [TX - 0.2, 0.5, 11.0], look: [TX - 0.2, 0.4, 0], cut: true },
  { t: 21.4, pos: [TX - 0.5, 1.4, 6.2], look: [TX - 0.5, 1.2, 0] },
  { t: 22.4, pos: [TX + 0.3, -0.7, 6.8], look: [TX + 0.3, -0.5, 0] },
  { t: 23.6, pos: [TX + 0.4, 0.8, 11.5], look: [TX + 0.4, 0.5, 0] },
  { t: c[5], pos: [SR - 0.35, 1.7, 8.4], look: [SR - 0.35, 1.7, 0], cut: true },
  { t: T_cm - 0.3, pos: [SR + 0.4, 1.3, 5.2], look: [SR + 0.4, 1.3, 0] },
  { t: 25.8, pos: [SR - 0.6, 1.2, 7.4], look: [SR - 0.6, 1.4, 0] },
  { t: c[6], pos: [SR - 0.2, 1.5, 7.5], look: [SR - 0.2, 1.5, 0] },
  { t: T_madura - 0.5, pos: [SR - 0.2, 2.2, 6.2], look: [SR - 0.2, 1.7, 0] },
  { t: 28.0, pos: [SR + 0.4, 3.0, 8.0], look: [SR - 0.2, 1.5, 0] },
  { t: 29.0, pos: [SR - 1.0, 0.8, 6.4], look: [SR - 0.4, 1.7, 0] },
  { t: c[7], pos: [SW - 0.6, 1.4, 9.5], look: [SW - 0.6, 1.5, 0] },
  { t: T_seg - 0.2, pos: [SW - 0.4, 1.3, 7.0], look: [SW - 0.3, 1.3, 0] },
  { t: 31.0, pos: [SW + 0.6, 0.9, 7.5], look: [SW + 0.0, 1.4, 0] },
  { t: 32.2, pos: [SW - 0.4, 0.5, 8.0], look: [SW - 0.2, 2.1, 0] },
  { t: c[8], pos: [p0.x - 0.1, 1.5, p0.z + 6.2], look: [p0.x + 0.3, 1.45, p0.z + 0.2] },
  { t: 34.1, pos: [p0.x + 0.7, 2.6, p0.z + 6.0], look: [p0.x + 0.4, 1.45, p0.z + 0.4] },
  { t: T_quiza - 0.3, pos: [p0.x + 0.15, 1.5, p0.z + 6.0], look: [p0.x + 0.4, 1.45, p0.z + 0.4] },
];
shots.sort((x, y) => x.t - y.t);
k.shots(shots);

// ---------- carteles ----------
tag({ text: 'Groenlandia', big: true, off: BIG, from: -0.4, to: T_ver - 0.1 });
tag({ text: 'Más longevo', big: true, off: BIG, from: T_ver - 0.1, to: c[1] });
tag({ text: '¿Cómo saber su edad?', big: true, off: BIG, from: c[1] + 0.1, to: T_mir });
tag({ text: 'Mirarle los ojos', big: true, off: BIG, from: T_mir, to: c[2] });
tag({ text: 'El cristalino', big: true, off: BIG, from: c[2] + 0.15, to: T_c14 });
tag({ text: 'Carbono 14', big: true, off: BIG, from: T_c14 - 0.05, to: T_nac });
tag({ text: 'Cuando nació', big: true, off: BIG, from: T_nac, to: c[3] });
tag({ text: '28 tiburones', big: true, off: BIG, from: T_28 - 0.05, to: T_grande });
tag({ text: 'El más grande: 5 m', big: true, off: BIG, from: T_grande, to: T_272 });
tag({ text: '272 a 512 años', big: true, off: BIG, from: T_272 - 0.1, to: c[4] });
tag({ text: 'Unos 400 años', big: true, off: BIG, from: T_prob - 0.05, to: T_pero });
tag({ text: '0,5 a 1 cm por año', big: true, off: BIG, from: c[5] + 0.05, to: c[6] });
tag({ text: 'Madura: ~150 años', big: true, off: BIG, from: c[6] + 0.05, to: c[7] });
tag({ text: '34 cm por segundo', big: true, off: BIG, from: T_nada - 0.05, to: T_helada - 0.1 });
tag({ text: 'Agua helada', big: true, off: BIG, from: T_helada - 0.1, to: c[8] });
tag({ text: '¿400 años?', big: true, off: BIG, from: T_quiza + 0.2, to: END + 1 });

// ---------- sonidos ----------
sfx(IMP - 0.02, 'riser_to', 0.9); sfx(IMP - 0.02, 'boom', 0.55);
sfx(15.0, 'thud', 0.6); sfx(T_272, 'boom', 0.35); sfx(c[5], 'tap', 0.5); sfx(c[6] + 0.2, 'whoosh', 0.5);
sfx(T_dorm, 'pop', 0.7); sfx(T_c14, 'pop', 0.5); sfx(c[2] + 0.4, 'tap', 0.6);
for (let i = 0; i < 28; i += 3) sfx(T_28 + 0.05 + i * 0.045, 'tap', 0.25);
sfx(T_nada + 0.3, 'whoosh', 0.45);

k.follow(t => t < c[2] ? V(shark.root.position.x, 1.5, 0) : t < T_c14 ? V(LAB, 1.5, 0) : t < T_nac ? V(ZM, 1.6, 0) : V(shark.root.position.x, 1.6, 0));
k.run(t => {
  poseMain(t); poseSea(t); poseBaby(t); poseGrid(t); poseLab(t); poseDeck(t); poseShip(t);
});
