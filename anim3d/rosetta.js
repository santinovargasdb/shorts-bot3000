// Episodio: la piedra de Rosetta (1799-1822). Decorados lado a lado en x:
// GANCHO (-40: duna con palmeras, la piedra que sale de la arena con un sol de rayos detrás),
// FUERTE (0: el fuerte Julien, soldados franceses con picos, la losa que aparece en la pared),
// COSTA (40: los británicos se la llevan en bote a su barco), ESTUDIO (80: los sabios con copias,
// Champollion, la pizarra con los signos y su hermano) y MUSEO (120: la piedra en la vitrina, con público).
// Tiempos de out/rosetta/timing.json (python -m anim3d.narrar rosetta).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting, windowPic, hills } from '/lib/decor.js';

const k = await setup('rosetta');
const { scene, c, at, END, sfx, tag, BIG } = k;
const HX = -40, FX = 0, CX = 40, SX = 80, MX = 120;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

// ---------- tiempos (palabras) ----------
const soldT = at('soldados', 0), piedT = at('piedra', 0), llaveT = at('llave', 0);
const egT = at('egipto', c[1]), refT = at('reforzando', c[1]), fuerT = at('fuerte', c[1]), rosT = at('rosetta', c[1]);
const apT = at('aparece', c[2]), losaT = at('losa', c[2]), ochoT = at('ochocientos', c[2]);
const tresT = at('tres', c[3]), arrT = at('arriba', c[3]), medT = at('medio', c[3]), abT = at('abajo', c[3]);
const milT = at('mil', c[4]), peroT = at('pero', c[4]), entT = at('entiende', c[4]);
const llave2T = at('llave', c[5]), todoT = at('todo', c[5]);
const britT = at('britanicos', c[6]), derrT = at('derrotan', c[6]), francT = at('franceses', c[6]), llevT = at('llevan', c[6]), lonT = at('londres', c[6]);
const veinT = at('veinte', c[7]), copT = at('copias', c[7]), logT = at('logran', c[7]);
const champT = at('champollion', c[8]), signT = at('signos', c[8]), ideasT = at('ideas', c[8]), sonT = at('sonidos', c[8]);
const leeT = at('lee', c[9]), faraT = at('faraon', c[9]), ramT = at('ramses', c[9]);
const correT = at('corre', c[10]), hermT = at('hermano', c[10]), gritaT = at('grita', c[10]), tengoT = at('tengo', c[10]) - 0.1, desmT = at('desmaya', c[10]);
const museoT = at('museo', c[11]), piezaT = at('pieza', c[11]), visT = at('visitada', c[11]);
const BURST = apT - 0.2, PULL0 = ochoT - 0.35, PULL1 = ochoT + 0.75, POP = piedT - 0.25;

// ---------- utilidades de dibujo ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Un jeroglífico dibujado en una caja de lado s con esquina en (x, y). */
function hiero(g, kind, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 0.09; g.lineCap = 'round'; g.lineJoin = 'round';
  const P = () => g.beginPath();
  switch (kind) {
    case 'bird': P(); g.ellipse(0.48, 0.55, 0.28, 0.17, -0.35, 0, 7); g.fill(); P(); g.arc(0.74, 0.3, 0.11, 0, 7); g.fill();
      P(); g.moveTo(0.82, 0.3); g.lineTo(0.98, 0.34); g.moveTo(0.26, 0.66); g.lineTo(0.04, 0.82); g.moveTo(0.45, 0.7); g.lineTo(0.42, 0.95); g.moveTo(0.58, 0.68); g.lineTo(0.6, 0.95); g.stroke(); break;
    case 'eye': P(); g.moveTo(0.08, 0.42); g.quadraticCurveTo(0.5, 0.1, 0.92, 0.42); g.quadraticCurveTo(0.5, 0.68, 0.08, 0.42); g.stroke();
      P(); g.arc(0.5, 0.42, 0.11, 0, 7); g.fill(); P(); g.moveTo(0.42, 0.58); g.lineTo(0.36, 0.86); g.quadraticCurveTo(0.3, 0.96, 0.2, 0.88); g.stroke(); break;
    case 'ankh': P(); g.ellipse(0.5, 0.24, 0.15, 0.19, 0, 0, 7); g.stroke(); P(); g.moveTo(0.5, 0.44); g.lineTo(0.5, 0.96); g.moveTo(0.2, 0.5); g.lineTo(0.8, 0.5); g.stroke(); break;
    case 'water': P(); for (let i = 0; i <= 8; i++) { const px = 0.04 + i * 0.115, py = 0.5 + (i % 2 ? -0.12 : 0.12); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); break;
    case 'sun': P(); g.arc(0.5, 0.5, 0.32, 0, 7); g.stroke(); P(); g.arc(0.5, 0.5, 0.09, 0, 7); g.fill(); break;
    case 'snake': P(); g.moveTo(0.04, 0.8); for (let i = 1; i <= 10; i++) g.lineTo(0.04 + i * 0.075, 0.8 - 0.08 * Math.sin(i * 1.3)); g.quadraticCurveTo(0.9, 0.4, 0.78, 0.3); g.stroke(); P(); g.arc(0.78, 0.3, 0.08, 0, 7); g.fill(); break;
    case 'reed': P(); g.moveTo(0.5, 0.96); g.quadraticCurveTo(0.22, 0.45, 0.55, 0.04); g.quadraticCurveTo(0.76, 0.45, 0.5, 0.96); g.fill(); break;
    case 'reeds2': for (const dx of [-0.2, 0.2]) { P(); g.moveTo(0.5 + dx, 0.96); g.quadraticCurveTo(0.32 + dx, 0.45, 0.53 + dx, 0.04); g.quadraticCurveTo(0.66 + dx, 0.45, 0.5 + dx, 0.96); g.fill(); } break;
    case 'leg': P(); g.moveTo(0.4, 0.06); g.lineTo(0.42, 0.86); g.lineTo(0.86, 0.88); g.stroke(); break;
    case 'owl': P(); g.ellipse(0.5, 0.6, 0.22, 0.32, 0, 0, 7); g.fill(); P(); g.arc(0.5, 0.22, 0.15, 0, 7); g.fill();
      g.fillStyle = col === '#1e1428' ? '#f3e2bd' : '#3b3f47'; for (const dx of [-0.07, 0.07]) { P(); g.arc(0.5 + dx, 0.22, 0.05, 0, 7); g.fill(); }
      g.fillStyle = col; P(); g.moveTo(0.4, 0.92); g.lineTo(0.36, 0.99); g.moveTo(0.6, 0.92); g.lineTo(0.64, 0.99); g.stroke(); break;
    case 'lion': P(); g.ellipse(0.46, 0.66, 0.32, 0.13, 0, 0, 7); g.fill(); P(); g.arc(0.8, 0.5, 0.13, 0, 7); g.fill();
      P(); g.moveTo(0.16, 0.62); g.quadraticCurveTo(0.0, 0.5, 0.06, 0.36); g.moveTo(0.25, 0.75); g.lineTo(0.22, 0.9); g.moveTo(0.66, 0.75); g.lineTo(0.72, 0.9); g.stroke(); break;
    case 'bread': P(); g.arc(0.5, 0.78, 0.36, PI, 0); g.closePath(); g.fill(); break;
    case 'square': g.fillRect(0.22, 0.22, 0.56, 0.56); break;
    case 'lasso': P(); g.ellipse(0.5, 0.3, 0.2, 0.16, 0, 0, 7); g.stroke(); P(); g.moveTo(0.5, 0.46); g.lineTo(0.5, 0.94); g.moveTo(0.5, 0.7); g.lineTo(0.7, 0.86); g.stroke(); break;
    case 'cloth': P(); g.moveTo(0.36, 0.06); g.lineTo(0.64, 0.06); g.lineTo(0.62, 0.94); g.lineTo(0.38, 0.94); g.closePath(); g.fill();
      g.strokeStyle = col === '#1e1428' ? '#f3e2bd' : '#3b3f47'; P(); g.moveTo(0.42, 0.3); g.lineTo(0.6, 0.38); g.stroke(); break;
    case 'ms': P(); g.arc(0.5, 0.16, 0.1, 0, 7); g.fill(); P(); for (const dx of [-0.16, 0, 0.16]) { g.moveTo(0.5, 0.24); g.quadraticCurveTo(0.5 + dx, 0.4, 0.5 + dx * 1.3, 0.95); } g.stroke(); break;
    case 'hand': P(); g.moveTo(0.06, 0.58); g.lineTo(0.8, 0.5); g.quadraticCurveTo(0.96, 0.52, 0.8, 0.62); g.lineTo(0.06, 0.66); g.closePath(); g.fill(); break;
  }
  g.restore();
}
const KINDS = ['bird', 'eye', 'ankh', 'water', 'sun', 'snake', 'reed', 'leg', 'owl', 'lion', 'bread', 'square', 'lasso', 'cloth', 'hand', 'reeds2', 'ms'];
const GREEK = 'ΒΑΣΙΛΕΥΟΝΤΟΣ ΤΟΥ ΝΕΟΥ ΚΑΙ ΠΑΡΑΛΑΒΟΝΤΟΣ ΤΗΝ ΒΑΣΙΛΕΙΑΝ ΠΑΡΑ ΤΟΥ ΠΑΤΡΟΣ ΚΥΡΙΟΥ ΒΑΣΙΛΕΙΩΝ ΜΕΓΑΛΟΔΟΞΟΥ ΤΟΥ ΤΗΝ ΑΙΓΥΠΤΟΝ ΚΑΤΑΣΤΗΣΑΜΕΝΟΥ ΚΑΙ ΤΑ ΠΡΟΣ ΤΟΥΣ ΘΕΟΥΣ ΕΥΣΕΒΟΥΣ ΠΤΟΛΕΜΑΙΟΥ ΑΙΩΝΟΒΙΟΥ ΗΓΑΠΗΜΕΝΟΥ ΥΠΟ ΤΟΥ ΦΘΑ ΒΑΣΙΛΕΩΣ ΠΤΟΛΕΜΑΙΟΥ ΚΑΙ ΒΑΣΙΛΙΣΣΗΣ ΑΡΣΙΝΟΗΣ ΘΕΩΝ ΦΙΛΟΠΑΤΟΡΩΝ ';

// ---------- la piedra (objeto estrella) ----------
const SW = 0.76, SH = 1.12, SD = 0.28;
const OUT = [[-0.38, 0], [0.38, 0], [0.385, 0.62], [0.37, 0.8], [0.3, 0.9], [0.2, 0.95], [0.12, 1.05], [-0.02, 1.12], [-0.16, 1.07], [-0.27, 0.96], [-0.35, 0.92], [-0.38, 0.84]];
// franjas (en metros desde la base): jeroglíficos arriba, demótico al medio, griego abajo
const BAND = { hiero: [0.8, 1.08], demo: [0.47, 0.78], greek: [0.04, 0.45] };
const pxY = (y, H) => (1 - y / SH) * H;
const stoneTex = cvTex(512, 755, (g, W, H) => {
  const r = rnd(7);
  g.fillStyle = '#3b3f47'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? '#474b54' : r() < 0.6 ? '#30333a' : '#5a5e67'; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3); }
  const COL = '#d8d2c2';
  // jeroglíficos: filas de signos
  const [h0, h1] = [pxY(BAND.hiero[1], H), pxY(BAND.hiero[0], H)], hs = 34;
  for (let row = 0; h0 + 6 + row * (hs + 6) + hs < h1; row++) for (let i = 0; i < 13; i++) hiero(g, KINDS[Math.floor(r() * KINDS.length)], 14 + i * 37.5, h0 + 6 + row * (hs + 6), hs, COL);
  g.strokeStyle = '#2a2d33'; g.lineWidth = 3; for (const yy of [h1 + 8, pxY(BAND.demo[0], H) + 8]) { g.beginPath(); g.moveTo(10, yy); g.lineTo(W - 10, yy); g.stroke(); }
  // demótico: cursiva apretada
  const [d0, d1] = [pxY(BAND.demo[1], H), pxY(BAND.demo[0], H)];
  g.strokeStyle = COL; g.lineWidth = 3.2; g.lineCap = 'round';
  for (let y = d0 + 14; y < d1 - 6; y += 19) {
    let x = 16; g.beginPath(); g.moveTo(x, y);
    while (x < W - 24) { const w = 8 + r() * 14, up = (r() - 0.5) * 16; g.bezierCurveTo(x + w * 0.3, y - 9 + up, x + w * 0.7, y + 7 - up, x + w, y + (r() - 0.5) * 4); x += w; if (r() < 0.18) { x += 8; g.moveTo(x, y); } if (r() < 0.2) { g.moveTo(x - 4, y - 8); g.lineTo(x - 2, y + 6); g.moveTo(x, y); } }
    g.stroke();
  }
  // griego: mayúsculas en renglones apretados
  const [g0, g1] = [pxY(BAND.greek[1], H), pxY(BAND.greek[0], H)];
  g.fillStyle = COL; g.font = 'bold 19px "Times New Roman", serif'; g.textBaseline = 'top';
  let ci = 0;
  for (let y = g0 + 8; y < g1 - 16; y += 22) { let line = ''; while (g.measureText(line).width < W - 40) { line += GREEK[ci % GREEK.length]; ci++; } g.fillText(line, 18, y); }
});
const stoneGeo = (() => { const sh = new THREE.Shape(OUT.map(p => new THREE.Vector2(p[0], p[1]))); const geo = new THREE.ExtrudeGeometry(sh, { depth: SD, bevelEnabled: false }); geo.translate(0, 0, -SD / 2); return { sh, geo }; })();
const faceGeo = (() => { const geo = new THREE.ShapeGeometry(stoneGeo.sh); const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + SW / 2) / SW, p.getY(i) / SH); return geo; })();
const faceMat = new THREE.MeshLambertMaterial({ map: stoneTex });
function bandFrame(name, color = '#ffd23a') {
  const [y0, y1] = BAND[name], h = y1 - y0 + 0.04;
  const m = picture(scene, SW + 0.06, h, 0, 0, 0, (g, W, H) => { g.strokeStyle = '#1e1428'; g.lineWidth = 22; g.strokeRect(11, 11, W - 22, H - 22); g.strokeStyle = color; g.lineWidth = 11; g.strokeRect(11, 11, W - 22, H - 22); }, 384);
  m.userData.y = (y0 + y1) / 2; m.material.depthTest = false; m.renderOrder = 5; return m;
}
function makeStone() {
  const g = new THREE.Group(); scene.add(g);
  const body = outlined(new THREE.Mesh(stoneGeo.geo, flat(0x34373e)), 0.03); g.add(body);
  const front = new THREE.Mesh(faceGeo, faceMat); front.position.z = SD / 2 + 0.003; front.receiveShadow = true; g.add(front);
  const glow = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0, depthWrite: false })); glow.position.z = SD / 2 + 0.006; g.add(glow);
  g.userData.glow = glow;
  // brillo que barre la cara
  const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 1.6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, depthWrite: false }));
  shine.rotation.z = -0.5; shine.position.z = SD / 2 + 0.008; g.add(shine); g.userData.shine = shine;
  return g;
}
const shineAt = (st, t, t0) => { const u = (t - t0) / 0.8, sh = st.userData.shine; sh.material.opacity = u > 0 && u < 1 ? 0.35 * Math.sin(PI * u) : 0; sh.position.x = -0.6 + 1.2 * u; sh.position.y = 0.56; };
/** Llave dorada. */
function makeKey(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); g.userData.s0 = s; scene.add(g);
  const gold = flat(0xffd23a);
  const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 10, 24), gold), 0.012); ring.position.x = -0.24; g.add(ring);
  const shaft = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.42, 12), gold), 0.012); shaft.rotation.z = PI / 2; shaft.position.x = 0.07; g.add(shaft);
  block(g, 0xffd23a, 0.18, 0.24, -0.13, -0.02, -0.02, 0.02, 0.01); block(g, 0xffd23a, 0.08, 0.13, -0.1, -0.02, -0.02, 0.02, 0.01);
  return g;
}

// ---------- piezas propias ----------
const flags = [];
function makeFlag(parent, draw, w, h, x, y, z, pole = 2.2) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  if (pole > 0) {
    const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, pole, 10), flat(0xe8e2d0)), 0.012); p.position.y = pole / 2; g.add(p);
    const knob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), flat(0xffd23a)), 0.012); knob.position.y = pole + 0.04; g.add(knob);
  }
  const geo = new THREE.PlaneGeometry(w, h, 14, 2); geo.translate(w / 2 + 0.03, 0, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: cvTex(256, Math.round(256 * h / w), draw), side: THREE.DoubleSide }));
  m.position.y = pole > 0 ? pole - h / 2 - 0.05 : 0; g.add(m);
  const pos = geo.attributes.position, x0 = Float32Array.from({ length: pos.count }, (_, i) => pos.getX(i)), ph = flags.length * 1.7;
  flags.push(t => { for (let i = 0; i < pos.count; i++) { const u = x0[i] / w; pos.setZ(i, 0.1 * w * u * Math.sin(u * 7 - t * 7 + ph)); } pos.needsUpdate = true; });
  return g;
}
const drawFR = (g, W, H) => { ['#26408f', '#ffffff', '#d63c3c'].forEach((col, i) => { g.fillStyle = col; g.fillRect(i * W / 3, 0, W / 3 + 1, H); }); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); };
const drawUK = (g, W, H) => {
  g.fillStyle = '#1f3f8f'; g.fillRect(0, 0, W, H); g.lineCap = 'butt';
  g.strokeStyle = '#ffffff'; g.lineWidth = H * 0.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(W / 2 - H * 0.17, 0, H * 0.34, H); g.fillRect(0, H / 2 - H * 0.17, W, H * 0.34);
  g.fillStyle = '#c8202f'; g.fillRect(W / 2 - H * 0.1, 0, H * 0.2, H); g.fillRect(0, H / 2 - H * 0.1, W, H * 0.2);
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H);
};
const drawWhite = (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); };
/** Palmera: tronco en anillos curvado, hojas largas que cuelgan y cocos. */
const palms = [];
function palm(x, z, h = 3.2, lean = 0.15) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const n = 7, top = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const u = i / n, seg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09 - 0.025 * u, 0.11 - 0.025 * u, h / n * 1.05, 10), flat(i % 2 ? 0x9a6a3a : 0x8a5a33)), 0.016);
    seg.position.set(lean * h * u * u, h * (u + 0.5 / n), 0); seg.rotation.z = -lean * 2 * u; g.add(seg);
  }
  top.position.set(lean * h, h, 0); g.add(top);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * 2 * PI, lf = new THREE.Group(); lf.rotation.y = a; top.add(lf);
    const leaf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 8), flat(i % 2 ? 0x4f9a4a : 0x5fae4d)), 0.02);
    leaf.scale.set(1.0, 0.07, 0.2); leaf.position.set(0.48, -0.12, 0); leaf.rotation.z = -0.45; lf.add(leaf);
  }
  for (const [dx, dz] of [[0.08, 0.06], [-0.06, 0.08], [0.02, -0.08]]) { const cc = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), flat(0x6b4424)), 0.01); cc.position.set(dx, -0.1, dz); top.add(cc); }
  palms.push(g); return g;
}
/** Bicornio francés con escarapela. */
function bicorne(tn, color = 0x1b1f2e) {
  const g = new THREE.Group(); g.position.y = 0.2; tn.head.add(g);
  const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 22, 12, 0, 2 * PI, 0, PI / 2), flat(color)), 0.016); h.scale.set(1.3, 0.62, 0.5); g.add(h);
  const brim = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.025, 24), flat(color)), 0.01); brim.scale.set(1, 1, 0.5); g.add(brim);
  for (const [r, col] of [[0.06, 0x26408f], [0.042, 0xffffff], [0.024, 0xd63c3c]]) { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 16), basic(col)); d.position.set(0.12, 0.08, 0.152 + (0.06 - r) * 0.1); d.rotation.y = 0.25; g.add(d); }
  return g;
}
/** Pico: mango de madera y cabeza curva de hierro. Origen = donde lo agarran. */
function makePick() {
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; scene.add(g);
  const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.85, 8), flat(0xb08a60)), 0.01); h.position.y = 0.3; g.add(h);
  const head = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.026, 6, 16, PI * 0.62), flat(0x8a8f99)), 0.01);
  head.rotation.set(PI / 2, 0, PI / 2 + PI * 0.19); head.rotation.order = 'YXZ'; head.position.set(0, 0.72 - 0.28, 0); g.add(head);
  return g;
}
/** Barco de guerra británico (vela y casco con portas). */
const smokes = [];
function makeShip(s, x, z) {
  const g = new THREE.Group(); g.scale.setScalar(s); g.position.set(x, -0.06, z); scene.add(g);
  const hull = new THREE.Shape([[-1.6, -0.15], [1.45, -0.15], [2.05, 0.66], [1.55, 0.6], [-1.45, 0.6], [-1.75, 0.8], [-1.78, 0.6]].map(p => new THREE.Vector2(...p)));
  const hg = new THREE.ExtrudeGeometry(hull, { depth: 0.8, bevelEnabled: false }); hg.translate(0, 0, -0.4);
  g.add(outlined(new THREE.Mesh(hg, flat(0x5a3a24)), 0.025));
  picture(g, 3.1, 0.2, -0.05, 0.36, 0.405, (c2, W, H) => { c2.fillStyle = '#e9c25a'; c2.fillRect(0, 0, W, H); c2.fillStyle = '#1e1428'; for (let i = 0; i < 12; i++) c2.fillRect(18 + i * (W - 36) / 12, H * 0.25, (W - 36) / 24, H * 0.5); }, 512);
  for (const [mx, hm] of [[-0.95, 2.6], [0.15, 2.95], [1.1, 2.45]]) {
    const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, hm, 8), flat(0x7a4b2a)), 0.012); m.position.set(mx, 0.6 + hm / 2, 0); g.add(m);
    const sw = hm > 2.8 ? 0.5 : 0.42;
    block(g, 0xf6f0e0, mx - sw, mx + sw, 1.0, 1.7, 0.06, 0.02, 0.018);
    block(g, 0xf6f0e0, mx - sw * 0.75, mx + sw * 0.75, 1.85, 2.45, 0.06, 0.02, 0.018);
    if (hm > 2.8) block(g, 0xf6f0e0, mx - sw * 0.5, mx + sw * 0.5, 2.6, 3.1, 0.06, 0.02, 0.016);
  }
  k.stroke(g, [[2.05, 0.66], [1.1, 3.05], [0.15, 3.5], [-0.95, 3.15], [-1.75, 0.8]], 0.018, false, 0.0);
  makeFlag(g, drawUK, 0.5, 0.3, -1.72, 0.8, 0, 0.9);
  return g;
}
function makeBoat(x, z, color = 0x9a6638) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const shape = new THREE.Shape([[-0.75, 0.3], [-0.55, 0], [0.55, 0], [0.75, 0.3]].map(p => new THREE.Vector2(...p)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.6, bevelEnabled: false }); geo.translate(0, -0.05, -0.3);
  g.add(outlined(new THREE.Mesh(geo, flat(color)), 0.018));
  block(g, 0xd9a441, -0.75, 0.75, 0.24, 0.29, 0.31, 0.27, 0.008);
  return g;
}
function seaTex(seed, rx, ry) {
  const t = cvTex(256, 256, (g, W) => {
    g.fillStyle = '#3f9bd8'; g.fillRect(0, 0, W, W); g.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const x = (i * 97 + seed * 31) % W, y = (i * 53 + seed * 17) % W; g.strokeStyle = i % 3 ? '#6fb9ee' : '#e7f6ff'; g.lineWidth = i % 3 ? 7 : 5; for (const dx of [-W, 0, W]) { g.beginPath(); g.arc(x + dx, y, 16, 0.15 * PI, 0.85 * PI); g.stroke(); } }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
const seas = [];
const SAND = { base: '#ecd59b', blade: '#d6ba78', light: '#f6e8bd', seed: 4 };
function sunDisc(x, y, z, r = 0.6) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), basic(0xffd23a)), 0.03));
  for (let i = 0; i < 10; i++) { const rr = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.16, r * 0.5), basic(0xffd23a)); rr.position.set(Math.cos(i * PI / 5) * r * 1.5, Math.sin(i * PI / 5) * r * 1.5, 0); rr.rotation.z = i * PI / 5 - PI / 2; g.add(rr); }
  return g;
}
const suns = [];

// =====================================================================================
// GANCHO (x = -40): duna, palmeras, rayos detrás de la piedra que sale de la arena
// =====================================================================================
surface(scene, tex.grass(SAND, 10, 6), 30, 14, HX, 0.003, 2, true);
hills(scene, HX, -9, [[-4, 4.2, 0xe3c07a], [2.5, 5.2, 0xd9b26a], [6, 3.4, 0xe8c886], [-8, 3.6, 0xd9b26a]]);
hills(scene, HX, -6, [[-2.5, 2.6, 0xf0d496], [3.5, 2.2, 0xecce8c]]);
k.cloud(HX - 2.5, 6.4, -14, 1.2); k.cloud(HX + 2.2, 7.6, -14, 0.9); k.cloud(HX + 0.2, 8.8, -14, 0.8);
k.birds([[HX, 4.6, 0], [HX, 5.2, 5]], -8);
for (const [x, z, h, l] of [[-2.1, -2.2, 3.4, 0.14], [-2.9, -3.4, 2.9, -0.1], [2.2, -2.4, 3.2, -0.15], [3.0, -3.6, 2.6, 0.12], [-1.2, -4.8, 2.5, 0.1], [1.4, -5.2, 2.7, -0.08]]) palm(HX + x, z, h, l);
suns.push(sunDisc(HX + 1.6, 5.6, -12, 0.7));
const rays = picture(scene, 5, 5, HX, 1.0, -0.9, (g, W, H) => {
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(255,225,120,0.55)' : 'rgba(255,245,200,0.35)'; g.beginPath(); g.moveTo(W / 2, H / 2); g.arc(W / 2, H / 2, W / 2, i * PI / 8, (i + 1) * PI / 8); g.fill(); }
}, 512);
rays.material.depthWrite = false;
const stoneH = makeStone();
const holeH = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), new THREE.MeshLambertMaterial({ color: 0xc9a868 })); holeH.rotation.x = -PI / 2; holeH.scale.y = 0.45; holeH.position.set(HX, 0.008, 0.2); holeH.receiveShadow = true; scene.add(holeH);
const keyH = makeKey(1.2);

// =====================================================================================
// FUERTE (x = 0): muralla de ladrillo con almenas, torre con la bandera, nicho donde está la losa
// =====================================================================================
surface(scene, tex.grass(SAND, 10, 6), 30, 16, FX, 0.003, 3, true);
hills(scene, FX, -12, [[-5, 4.6, 0xe3c07a], [2, 5.6, 0xd9b26a], [7, 3.8, 0xe8c886]]);
k.cloud(FX - 2.6, 6.6, -16, 1.2); k.cloud(FX + 2.6, 7.8, -16, 1.0); k.cloud(FX + 0.4, 9.0, -16, 0.8); k.cloud(FX - 5.5, 7.2, -16, 1);
k.birds([[FX, 4.8, 1], [FX, 5.5, 7], [FX, 4.4, 11]], -9);
suns.push(sunDisc(FX - 1.8, 6.2, -14, 0.7));
for (const [x, z, h, l] of [[-3.4, -4.2, 4.0, 0.12], [-1.6, -5.0, 3.6, -0.1], [0.9, -4.6, 4.2, 0.1], [2.4, -5.6, 3.5, -0.12], [-0.4, -6.4, 3.3, 0.08], [-4.8, -3.0, 3.4, -0.1], [5.4, -3.6, 3.6, 0.12]]) palm(FX + x, z, h, l);
const WALL = { x0: -4.6, x1: 3.0, h: 2.2, z0: -2.5, z1: -2.0 }, NICHE = { w: 0.44, h: 1.35 };
const SAND_W = 0xdcc08a;
block(scene, SAND_W, WALL.x0, -NICHE.w, 0, WALL.h, WALL.z0, WALL.z1, 0.02);
block(scene, SAND_W, NICHE.w, WALL.x1, 0, WALL.h, WALL.z0, WALL.z1, 0.02);
block(scene, SAND_W, -NICHE.w, NICHE.w, NICHE.h, WALL.h, WALL.z0, WALL.z1, 0.02);
k.plane(scene, 0x2a1f22, NICHE.w * 2, NICHE.h, 0, NICHE.h / 2, WALL.z0 + 0.02);
for (const s of [-1, 1]) k.plane(scene, 0x4a3a32, 0.5, NICHE.h, s * NICHE.w, NICHE.h / 2, -2.25).rotation.y = PI / 2;
picture(scene, WALL.x1 - WALL.x0, WALL.h, (WALL.x0 + WALL.x1) / 2, WALL.h / 2, WALL.z1 + 0.006, (g, W, H) => {
  const r = rnd(3), ppm = W / (WALL.x1 - WALL.x0), rows = 14, bh = H / rows, bw = ppm * 0.42;
  g.fillStyle = '#b9985f'; g.fillRect(0, 0, W, H);
  for (let j = 0; j < rows; j++) for (let x = -(j % 2) * bw / 2; x < W; x += bw) { const v = 0.9 + r() * 0.16, c0 = new THREE.Color(0xe2c891).multiplyScalar(v); g.fillStyle = `#${c0.getHexString()}`; g.fillRect(x + 3, j * bh + 3, bw - 6, bh - 6); }
  // puerta en arco
  const gx = ppm * (-2.7 - WALL.x0), gw = ppm * 0.95, gh = H * 0.62;
  g.fillStyle = '#6b4424'; g.beginPath(); g.moveTo(gx - gw / 2, H); g.lineTo(gx - gw / 2, H - gh + gw / 2); g.arc(gx, H - gh + gw / 2, gw / 2, PI, 0); g.lineTo(gx + gw / 2, H); g.fill();
  g.strokeStyle = '#4f2f18'; g.lineWidth = 5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(gx - gw / 2 + i * gw / 4, H); g.lineTo(gx - gw / 2 + i * gw / 4, H - gh + gw * 0.25); g.stroke(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.moveTo(gx - gw / 2, H); g.lineTo(gx - gw / 2, H - gh + gw / 2); g.arc(gx, H - gh + gw / 2, gw / 2, PI, 0); g.lineTo(gx + gw / 2, H); g.stroke();
  // grietas
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 4; for (const [x, y] of [[0.2, 0.2], [0.75, 0.35], [0.9, 0.7]]) { g.beginPath(); g.moveTo(W * x, H * y); g.lineTo(W * x + 20, H * y + 30); g.lineTo(W * x + 8, H * y + 60); g.stroke(); }
  g.clearRect(ppm * (-NICHE.w - WALL.x0), H - H * NICHE.h / WALL.h, ppm * NICHE.w * 2, H * NICHE.h / WALL.h);
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(ppm * (-NICHE.w - WALL.x0), H - H * NICHE.h / WALL.h, ppm * NICHE.w * 2, H * NICHE.h / WALL.h + 6);
}, 1024);
for (let x = WALL.x0 + 0.1; x < WALL.x1 - 0.2; x += 0.55) block(scene, SAND_W, x, x + 0.3, WALL.h, WALL.h + 0.3, WALL.z0 + 0.05, WALL.z1, 0.016);
{ // torre redonda con almenas y la bandera francesa
  const TX = 3.75, TZ = -2.7, TR = 0.9, TH = 3.1;
  const bt = tex.bricks({ base: '#e2c891', mortar: '#b9985f', rows: 8, cols: 4 }, 4, 3);
  const tw = outlined(new THREE.Mesh(new THREE.CylinderGeometry(TR, TR, TH, 28), new THREE.MeshLambertMaterial({ map: bt })), 0.025); tw.position.set(TX, TH / 2, TZ); tw.receiveShadow = true; tw.castShadow = true; scene.add(tw);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; if (i % 2) continue; const m = block(scene, SAND_W, -0.14, 0.14, 0, 0.3, -0.12, 0.12, 0.014); m.position.set(TX + Math.cos(a) * (TR - 0.08), TH + 0.15, TZ + Math.sin(a) * (TR - 0.08)); m.rotation.y = -a; }
  for (const yy of [1.2, 2.2]) { const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.32), basic(0x2a1f22)); sl.position.set(TX - 0.25, yy, TZ + TR * 0.97); sl.rotation.y = -0.28; scene.add(sl); }
  makeFlag(scene, drawFR, 0.8, 0.5, TX, TH, TZ, 1.6);
}
const stoneF = makeStone();
// ladrillos sueltos que tapan el nicho (salen volando)
const bricks = [];
for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) {
  const w = NICHE.w * 2 / 4, h = NICHE.h / 5, x = -NICHE.w + w * (i + 0.5) + (j % 2 ? 0.02 : -0.02), y = h * (j + 0.5);
  const b = block(scene, [0xe2c891, 0xd9b97e, 0xe8d09c][(i + j) % 3], -w / 2 + 0.006, w / 2 - 0.006, -h / 2 + 0.006, h / 2 - 0.006, -0.06, 0.06, 0.012);
  const r = rnd(i * 7 + j * 13 + 1);
  b.userData = { p0: V(x, y, -1.98), v: V(x * 3.2 + (r() - 0.5) * 1.2, 1.4 + r() * 1.6, 1.6 + r() * 1.4), spin: V((r() - 0.5) * 9, (r() - 0.5) * 9, (r() - 0.5) * 9) };
  bricks.push(b);
}
// cesta de ladrillos de los que acarrean al fondo
function basket() { const g = new THREE.Group(); scene.add(g); g.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.16, 14), flat(0xc79c5a)), 0.012));
  for (const [dx, dz] of [[-0.05, 0], [0.06, 0.03], [0, -0.06]]) block(g, 0xd9965a, dx - 0.05, dx + 0.05, 0.06, 0.13, dz - 0.03, dz + 0.03, 0.006); return g; }

// =====================================================================================
// COSTA (x = 40): playa, mar, barco británico, bote con la piedra en su cajón
// =====================================================================================
surface(scene, tex.grass(SAND, 10, 5), 24, 9, CX, 0.003, 3.9, true);
const foam = k.plane(scene, 0xffffff, 24, 0.09, CX, 0.006, -0.64, true);
{ const m = seaTex(1, 26, 20); seas.push(m); surface(scene, m, 80, 60, CX, 0, -30.6, true); }
hills(scene, CX, -30, [[-8, 5, 0xe3c07a], [3, 6, 0xd9b26a], [10, 4.5, 0xe8c886]]);
k.cloud(CX - 2.8, 6.4, -18, 1.2); k.cloud(CX + 2.4, 7.6, -18, 1.0); k.cloud(CX, 9, -18, 0.8);
k.birds([[CX, 4.2, 2], [CX, 4.8, 8]], -7);
palm(CX - 2.2, 0.4, 3.0, 0.16); palm(CX + 2.6, 0.9, 2.8, -0.14);
const ship = makeShip(1.1, CX + 1.5, -4.6); ship.userData.x0 = ship.position.x;
const boat = makeBoat(CX + 0.1, -1.45);
const crate = new THREE.Group(); boat.add(crate);
block(crate, 0xc79c5a, -0.62, 0.62, 0.24, 0.42, -0.24, 0.24, 0.014);
for (const x of [-0.45, 0, 0.45]) block(crate, 0xa8743f, x - 0.03, x + 0.03, 0.24, 0.43, 0.245, 0.255, 0.006);
const stoneC = makeStone(); stoneC.scale.setScalar(0.72); crate.add(stoneC); stoneC.rotation.set(-PI / 2 + 0.35, 0, PI / 2); stoneC.position.set(-0.35, 0.47, 0.0);
const whiteFlag = makeFlag(scene, drawWhite, 0.42, 0.28, 0, 0, 0, 0.0);
const flagStick = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.75, 6), flat(0xb08a60)), 0.008); scene.add(flagStick);

// =====================================================================================
// ESTUDIO (x = 80): cuarto con papeles, velas, biblioteca, la pizarra de los signos; el hermano a la derecha
// =====================================================================================
surface(scene, tex.stripes({ a: '#e9dcc0', b: '#ddcca8', dot: '#c9b386' }, 22, 5.5), 44, 12, SX, 6, -2.2);
surface(scene, tex.planks({ base: '#7a4f30', line: '#4f2f18' }, 40, 1), 44, 0.9, SX, 0.45, -2.19); k.plane(scene, INK, 44, 0.06, SX, 0.92, -2.18);
surface(scene, tex.planks({ base: '#a8723f', line: '#7a4b2a', n: 8 }, 10, 8), 44, 30, SX, 0.001, 0, true);
{ const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshLambertMaterial({ color: 0x8a3a3a })); rug.rotation.x = -PI / 2; rug.position.set(SX + 0.4, 0.004, 0.1); rug.receiveShadow = true; scene.add(rug); }
windowPic(scene, 0.9, 1.3, SX + 2.75, 2.1, -2.17, { sky: '#2b3a6a', curtain: '#3f6a5a' });
for (const [x, y] of [[0.15, 0.3], [0.42, 0.15], [0.7, 0.4]]) { const st = k.glyph('✦', '#fff1a8', 0.12); st.position.set(SX + 2.75 - 0.45 + 0.9 * x, 2.1 + 0.65 - 1.3 * y, -2.15); st.visible = true; st.material.depthTest = true; }
painting(scene, 0.6, 0.75, SX + 4.4, 2.2, -2.17, 3);
// biblioteca
{ const BX0 = SX - 2.25; block(scene, 0x6b3a22, BX0 - 0.6, BX0 + 0.6, 0, 2.6, -2.15, -1.75, 0.02);
  const r = rnd(5);
  for (let s = 0; s < 5; s++) { const y0 = 0.12 + s * 0.5; block(scene, 0x4f2a18, BX0 - 0.55, BX0 + 0.55, y0 - 0.04, y0, -2.1, -1.78, 0.008);
    for (let x = BX0 - 0.52; x < BX0 + 0.48;) { const w = 0.06 + r() * 0.05, h = 0.28 + r() * 0.12; block(scene, [0x8a2f2f, 0x2f4a8a, 0x3f7a4a, 0xd9a441, 0x6a3a6a][Math.floor(r() * 5)], x, x + w, y0, y0 + h, -2.05, -1.8, 0.006); x += w + 0.008; } } }
// pizarra (pergamino grande) donde aparecen los signos
const BRD = { x: SX, y: 1.95, w: 1.9, h: 1.15, z: -2.16 };
picture(scene, BRD.w, BRD.h, BRD.x, BRD.y, BRD.z, (g, W, H) => {
  g.fillStyle = '#f3e2bd'; g.fillRect(0, 0, W, H); const r = rnd(9);
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(160,120,60,0.12)'; g.beginPath(); g.arc(r() * W, r() * H, 6 + r() * 20, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
  g.fillStyle = '#d63c3c'; for (const [x, y] of [[22, 22], [W - 22, 22], [22, H - 22], [W - 22, H - 22]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
}, 512);
// hojas con jeroglíficos clavadas en la pared
for (const [x, y, w, h, seed] of [[-1.35, 2.25, 0.5, 0.62, 1], [1.3, 2.35, 0.45, 0.55, 2], [1.42, 1.62, 0.4, 0.42, 3], [-1.4, 1.5, 0.42, 0.45, 4]]) {
  const m = picture(scene, w, h, SX + x, y, -2.165, (g, W, H) => { const r = rnd(seed); g.fillStyle = '#f6ecd2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) hiero(g, KINDS[Math.floor(r() * KINDS.length)], 16 + i * (W - 32) / 3, 16 + j * (H - 32) / 4, Math.min((W - 32) / 3, (H - 32) / 4) * 0.85, '#1e1428'); }, 192);
  m.rotation.z = (seed % 2 ? 1 : -1) * 0.05;
}
// escritorio de Champollion
const DESK = { x0: SX + 0.95, x1: SX + 2.3, z0: -1.45, z1: -0.85 };
block(scene, 0x6b3a22, DESK.x0, DESK.x1, 0, 0.74, DESK.z0, DESK.z1, 0.02); block(scene, 0x8a4f2e, DESK.x0 - 0.05, DESK.x1 + 0.05, 0.74, 0.8, DESK.z0 - 0.04, DESK.z1 + 0.04, 0.014);
for (const [x, z, n] of [[0.25, -1.2, 5], [0.7, -1.05, 3], [1.15, -1.25, 6]]) for (let i = 0; i < n; i++) { const p = block(scene, i % 2 ? 0xf6ecd2 : 0xefe0bd, DESK.x0 + x - 0.16, DESK.x0 + x + 0.16, 0.8 + i * 0.018, 0.815 + i * 0.018, z - 0.12, z + 0.12, 0.005); p.rotation.y = 0.15 * Math.sin(i * 2.3 + x * 5); }
const candles = [];
function candle(x, y, z, h = 0.22) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  block(g, 0xd9a441, -0.06, 0.06, 0, 0.025, -0.06, 0.06, 0.006);
  const cd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, h, 10), flat(0xfaf3e0)), 0.008); cd.position.y = 0.025 + h / 2; g.add(cd);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), basic(0xffc23a)); fl.scale.set(0.7, 1.6, 0.7); fl.position.y = 0.025 + h + 0.045; g.add(fl);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), basic(0xfff6d0)); core.position.y = 0.025 + h + 0.035; g.add(core);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.14, 20), new THREE.MeshBasicMaterial({ color: 0xffd86a, transparent: true, opacity: 0.3, depthWrite: false })); halo.position.set(0, 0.025 + h + 0.05, 0.05); g.add(halo);
  candles.push({ fl, halo, k: candles.length * 1.7 }); return g;
}
candle(DESK.x0 + 0.1, 0.8, -1.3); candle(DESK.x1 - 0.12, 0.8, -1.32, 0.16); candle(SX - 1.55, 0.0, -1.6, 0.3);
{ const ink = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.07, 12), flat(0x23262d)), 0.008); ink.position.set(DESK.x0 + 0.95, 0.84, -0.98); scene.add(ink);
  const quill = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.3, 6), flat(0xffffff)); quill.position.set(DESK.x0 + 0.97, 1.0, -0.98); quill.rotation.z = -0.35; scene.add(quill); }
// copia de la piedra (papel con la textura) para los sabios
function copySheet() { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.46), new THREE.MeshBasicMaterial({ map: stoneTex, side: THREE.DoubleSide }));
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.51), new THREE.MeshBasicMaterial({ color: 0xf3e2bd, side: THREE.DoubleSide })); bd.position.z = -0.003; m.add(bd); scene.add(m); return m; }
const copies = [copySheet(), copySheet(), copySheet()];
const papers = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.3), new THREE.MeshBasicMaterial({ map: cvTex(64, 88, (g, W, H) => { g.fillStyle = '#f6ecd2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4); g.lineWidth = 2; for (let y = 14; y < H - 8; y += 9) { g.beginPath(); g.moveTo(8, y); g.lineTo(W - 8 - (y * 7 % 13), y); g.stroke(); } }), side: THREE.DoubleSide })); m.visible = false; scene.add(m); return m; });
// oficina del hermano
const DESK2 = { x0: SX + 5.9, x1: SX + 7.1, z0: -1.45, z1: -0.85 };
block(scene, 0x5a3220, DESK2.x0, DESK2.x1, 0, 0.74, DESK2.z0, DESK2.z1, 0.02); block(scene, 0x7a4528, DESK2.x0 - 0.05, DESK2.x1 + 0.05, 0.74, 0.8, DESK2.z0 - 0.04, DESK2.z1 + 0.04, 0.014);
candle(DESK2.x0 + 0.15, 0.8, -1.25); for (let i = 0; i < 4; i++) block(scene, 0xf6ecd2, DESK2.x0 + 0.5, DESK2.x0 + 0.8, 0.8 + i * 0.02, 0.815 + i * 0.02, -1.25, -1.0, 0.005);
block(scene, 0x8a5a33, SX + 4.85, SX + 5.05, 0, 3.4, -2.18, -2.0, 0.016);
windowPic(scene, 0.8, 1.2, SX + 6.5, 2.15, -2.17, { sky: '#2b3a6a', curtain: '#8a2f2f' });
// signos de la pizarra: cartucho de Ptolomeo con el griego abajo, y después Ramsés
function glyphPlane(kind, s, col = '#1e1428') { const m = picture(scene, s, s, 0, 0, BRD.z + 0.012, (g, W) => hiero(g, kind, 0, 0, W, col), 128); m.visible = false; return m; }
function letterPlane(txt, w, h, col = '#2f4a8a') { const m = picture(scene, w, h, 0, 0, BRD.z + 0.012, (g, W, H) => { g.font = `bold ${H * 0.82}px "Times New Roman", serif`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H * 0.54); }, 160); m.visible = false; return m; }
function arrowPlane(len) { const m = picture(scene, 0.07, len, 0, 0, BRD.z + 0.012, (g, W, H) => { g.fillStyle = '#d63c3c'; g.fillRect(W * 0.35, 0, W * 0.3, H - W * 0.8); g.beginPath(); g.moveTo(0, H - W * 0.9); g.lineTo(W, H - W * 0.9); g.lineTo(W / 2, H); g.fill(); }, 32);
  m.geometry.translate(0, -len / 2, 0); m.visible = false; return m; }
function cartouche(w, h) { const m = picture(scene, w, h, BRD.x, BRD.y + 0.22, BRD.z + 0.01, (g, W, H) => { g.strokeStyle = '#1e1428'; g.lineWidth = 9; g.beginPath(); g.roundRect(8, 8, W - 30, H - 16, H / 2 - 8); g.stroke(); g.fillStyle = '#1e1428'; g.fillRect(W - 18, 14, 10, H - 28); }, 512); m.visible = false; return m; }
const PTO = { signs: ['square', 'bread', 'lasso', 'lion', 'owl', 'reeds2', 'cloth'], greek: ['Π', 'Τ', 'Ο', 'Λ', 'Μ', 'Ι', 'Σ'], sp: 0.2 };
const ptoCart = cartouche(1.62, 0.36);
const pto = PTO.signs.map((s, i) => { const x = BRD.x - 0.66 + i * PTO.sp; return { g: glyphPlane(s, 0.19), l: letterPlane(PTO.greek[i], 0.18, 0.2), a: arrowPlane(0.2), x }; });
const RAM = { signs: ['sun', 'ms', 'cloth'], txt: ['RA', 'MS', 'S'], sp: 0.42 };
const ramCart = cartouche(1.3, 0.42);
const ram = RAM.signs.map((s, i) => { const x = BRD.x - 0.48 + i * RAM.sp; return { g: glyphPlane(s, 0.3, i === 0 ? '#c8642a' : '#1e1428'), l: letterPlane(RAM.txt[i], 0.36, 0.22, '#2f4a8a'), a: arrowPlane(0.18), x }; });

// =====================================================================================
// MUSEO (x = 120): sala con columnas, la piedra en su vitrina, gente que mira y saca fotos
// =====================================================================================
surface(scene, tex.stripes({ a: '#e8e2d6', b: '#ddd5c4', dot: '#c9bfa8' }, 20, 6), 44, 14, MX, 7, -3.2);
surface(scene, tex.planks({ base: '#5a6a8a', line: '#3a4660' }, 40, 1), 44, 0.6, MX, 0.3, -3.19); k.plane(scene, INK, 44, 0.05, MX, 0.62, -3.18);
surface(scene, tex.tiles({ base: '#efe7d6', line: '#b9ab8f', n: 4 }, 14, 10), 44, 30, MX, 0.001, 0, true);
for (const x of [-2.2, 2.2, -5.2, 5.2]) { const col = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 4.6, 20), flat(0xf3ecd8)), 0.02); col.position.set(MX + x, 2.3, -2.7); col.receiveShadow = true; scene.add(col);
  block(scene, 0xe2d8c0, MX + x - 0.36, MX + x + 0.36, 0, 0.22, -3.05, -2.35, 0.014); block(scene, 0xe2d8c0, MX + x - 0.36, MX + x + 0.36, 4.5, 4.7, -3.05, -2.35, 0.014); }
painting(scene, 0.9, 1.1, MX - 1.2, 2.5, -3.17, 1); painting(scene, 0.8, 1.0, MX + 1.25, 2.55, -3.17, 2);
picture(scene, 2.2, 0.32, MX, 3.75, -3.17, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9a441'; g.font = '800 64px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BRITISH MUSEUM', W / 2, H * 0.55); }, 768);
const CASE = { x: MX, z: -1.2, y: 0.65 };
block(scene, 0x2b3a55, CASE.x - 0.6, CASE.x + 0.6, 0, CASE.y, CASE.z - 0.4, CASE.z + 0.4, 0.02);
const stoneM = makeStone(); stoneM.position.set(CASE.x, CASE.y, CASE.z);
{ const gl = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.72), new THREE.MeshBasicMaterial({ color: 0xcdeeff, transparent: true, opacity: 0.16, depthWrite: false })); gl.position.set(CASE.x, CASE.y + 0.65, CASE.z); scene.add(gl);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) block(scene, 0x1e1428, CASE.x + sx * 0.55 - 0.012, CASE.x + sx * 0.55 + 0.012, CASE.y, CASE.y + 1.3, CASE.z + sz * 0.36 - 0.012, CASE.z + sz * 0.36 + 0.012, 0.004);
  for (const sz of [-1, 1]) block(scene, 0x1e1428, CASE.x - 0.56, CASE.x + 0.56, CASE.y + 1.29, CASE.y + 1.31, CASE.z + sz * 0.36 - 0.012, CASE.z + sz * 0.36 + 0.012, 0.004);
  const gleam = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 1.1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })); gleam.position.set(CASE.x - 0.35, CASE.y + 0.7, CASE.z + 0.37); gleam.rotation.z = -0.3; scene.add(gleam); }
{ const pl = k.sign('ROSETTA STONE', 0.5, 0.12, { bg: '#f3ecd8' }); pl.position.set(CASE.x, 0.45, CASE.z + 0.405); scene.add(pl); }
for (const x of [-1.25, 1.25]) { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 8), flat(0xd9a441)), 0.01); p.position.set(MX + x, 0.425, -0.55); scene.add(p);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 12), flat(0xd9a441)), 0.01); b.position.set(MX + x, 0.02, -0.55); scene.add(b); }
const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(MX - 1.25, 0.82, -0.55), V(MX, 0.62, -0.5), V(MX + 1.25, 0.82, -0.55)]), 20, 0.022, 6), flat(0xa8323a)); scene.add(rope);
const phone = block(scene, 0x23262d, -0.04, 0.04, -0.07, 0.07, -0.008, 0.008, 0.006);
const phoneFlash = k.glyph('✦', '#ffffff', 0.35);

// ---------- personajes ----------
const FR = { shirt: 0x2f4a9a, hair: 0x4a3222, detail: ['buttons', 'belt', 'collar'], trim: 0xffffff };
const sA = makeToon({ ...FR, mustache: true, detail: ['buttons', 'belt', 'collar', 'badge'], trim: 0xffd23a }); bicorne(sA);
const sB = makeToon({ ...FR, hair: 0x2b2118 }); bicorne(sB);
const sC = makeToon({ ...FR, hair: 0x8a5a2a, mustache: true }); bicorne(sC);
const sD = makeToon({ ...FR, hair: 0x23262d }); bicorne(sD);
const savant = makeToon({ shirt: 0x7a5a3a, hair: 0xd8d8d8, hat: { type: 'top', color: 0x2b2118, band: 0x7a4b2a }, detail: ['collar', 'tie', 'buttons'] });
const redA = makeToon({ shirt: 0xc8302a, hair: 0x6b4a2a, hat: { type: 'kepi', color: 0x1e1428 }, detail: ['buttons', 'belt', 'badge'], mustache: true, trim: 0xffffff });
const redB = makeToon({ shirt: 0xc8302a, hair: 0x2b2118, hat: { type: 'kepi', color: 0x1e1428 }, detail: ['buttons', 'belt'] });
const frC = makeToon({ ...FR, hair: 0x6b4a2a }); bicorne(frC);
const sab1 = makeToon({ shirt: 0x5a6a7a, hair: 0xe8e8e8, hat: { type: 'top', color: 0x23262d, band: 0x15171c }, detail: ['collar', 'tie'], mustache: true });
const sab2 = makeToon({ shirt: 0x6a3a5a, hair: 0x8a5a2a, detail: ['collar', 'buttons'], trim: 0xffffff });
const champ = makeToon({ shirt: 0x2f5f55, hair: 0x2b2118, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff });
const bro = makeToon({ shirt: 0x7a4b2a, hair: 0x6b4a2a, detail: ['collar', 'tie'], mustache: true });
const vis = [makeToon({ shirt: 0xe0604a, hair: 0x2b2118 }), makeToon({ shirt: 0x3f8f5a, hair: 0xc8642a, detail: ['stripes'] }), makeToon({ shirt: 0xf0c04a, hair: 0x6b4a2a })];
[sA, sB, sC, sD, savant, redA, redB, frC, sab1, sab2, champ, bro, ...vis].forEach(t => scene.add(t.root));
champ.root.rotation.order = 'ZYX';
const picks = [makePick(), makePick()];
const baskets = [basket(), basket()];
const mag = new THREE.Group(); scene.add(mag);
{ const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 20), flat(0xd9a441)), 0.008); r.position.y = 0.16; mag.add(r);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.068, 18), new THREE.MeshBasicMaterial({ color: 0xcdeeff, transparent: true, opacity: 0.5 })); gl.position.y = 0.16; mag.add(gl);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.12, 8), flat(0x6b3a22)), 0.008); hd.position.y = 0.04; mag.add(hd); }
// gente de fondo en el museo
k.walker({ toon: { shirt: 0x2f4a8a, hair: 0x2b2118 }, cx: MX, z: -2.35, speed: 0.55, off: 2, dir: 1, span: 12 });
k.walker({ toon: { shirt: 0xb04a8a, hair: 0xc98a3a }, cx: MX, z: -2.1, speed: 0.45, off: 7, dir: -1, span: 12 });
k.walker({ toon: { shirt: 0x6a8f3a, hair: 0x23262d, detail: ['stripes'] }, cx: MX, z: -2.5, speed: 0.6, off: 10.5, dir: -1, span: 12 });

// ---------- partículas ----------
const sparks = [0, 1, 2, 3, 4].map(() => k.glyph('✦', '#fff1a8', 0.26));
const qA = k.glyph('?', '#ffd23a', 0.42), qB = k.glyph('?', '#ffd23a', 0.42), qC = k.glyph('?', '#ffd23a', 0.42);
const bangA = k.glyph('!', '#ffd23a', 0.45), bangB = k.glyph('!', '#ffd23a', 0.45);
const nope = k.glyph('✗', '#ff5a4a', 0.4), okMark = k.glyph('✓', '#59c36a', 0.4);
const dizzy = [0, 1, 2].map(() => k.glyph('✦', '#ffd23a', 0.2));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const hitDust = k.puffs(4), hitDust2 = k.puffs(4), burstDust = k.puffs(6), burstDust2 = k.puffs(6), popDust = k.puffs(6), popDust2 = k.puffs(5), dragDust = k.puffs(4), landDust = k.puffs(5), splashP = k.puffs(5), runDust = k.puffs(4), faintDust = k.puffs(5);
const speed = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });

// ---------- posar ----------
const head = { a: V(0, 0, 0), b: V(0, 0, 0), sav: V(0, 0, 0), ra: V(0, 0, 0), fr: V(0, 0, 0), s1: V(0, 0, 0), s2: V(0, 0, 0), ch: V(0, 0, 0), bro: V(0, 0, 0), v0: V(0, 0, 0), v1: V(0, 0, 0) };
const TV = V(0, 0, 0), above = v => () => TV.copy(v).setY(v.y + 0.4), toCam = v => V(v.x, v.y, 2.6);
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.root.rotation.set(0, 0, 0); tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
/** Golpe de pico: 0 = arriba (cargado), 1 = abajo (golpe). Ciclo de `per` segundos con desfase. */
const swingAt = (t, per, off) => { const u = (((t + off) / per) % 1 + 1) % 1; return u < 0.62 ? 1 - ease(u / 0.62) : u < 0.74 ? ((u - 0.62) / 0.12) ** 2 : 1; };
/** Pose con pico: el personaje en (x,z) mira hacia `face`; el pico se ubica en sus manos. */
function withPick(tn, pk, p, t, kk, sw, low = false) {
  const f = V(Math.sin(p.face), 0, Math.cos(p.face)), a = low ? 0.25 : lerp(-0.55, 1.45, sw);
  const gx = p.x + f.x * (0.22 + 0.12 * Math.sin(a)), gz = p.z + f.z * (0.22 + 0.12 * Math.sin(a)), gy = (p.y || 0) + (low ? 0.85 : 1.02 + 0.32 * Math.cos(a) - 0.12);
  p.handR = V(gx + f.z * 0.03, gy, gz - f.x * 0.03); p.handL = V(gx - f.x * 0.12 * Math.sin(a), gy - 0.12 * Math.cos(a), gz - f.z * 0.12 * Math.sin(a)); p.wR = p.wL = 1;
  P(tn, p, t, kk);
  pk.visible = true; tn.hand(1, pk.position); pk.rotation.set(low ? 0.15 : a, p.face, 0);
}
function stoneGlow(st, v) { st.userData.glow.material.opacity = v; }
const FORT_ON = t => t >= c[1] && t < c[6];

function poseHook(t) {
  const on = t < c[1];
  stoneH.visible = on; rays.visible = on; keyH.visible = false; holeH.visible = on;
  if (!on) return;
  const up = back(lin(t, POP, POP + 0.5));
  stoneH.position.set(HX, -1.15 * (1 - up), 0.2); stoneH.rotation.set(0, 0.25 * Math.sin(t * 0.9), 0.04 * Math.sin(t * 1.7) * up);
  rays.rotation.z = t * 0.3; S(rays, back(lin(t, POP + 0.1, POP + 0.6))); rays.position.set(HX, 1.0, -0.9);
  stoneGlow(stoneH, (t > llaveT ? 0.18 + 0.12 * Math.sin(t * 8) : 0) * prog(t, llaveT, llaveT + 0.3));
  shineAt(stoneH, t, POP + 0.6); if (t > llaveT + 0.6) shineAt(stoneH, t, llaveT + 0.6);
  popDust(t, POP, HX - 0.2, 0.3, -1); popDust2(t, POP, HX + 0.2, 0.3, 1);
  // la llave aparece delante de la piedra y gira
  const ks = popIn(t, llaveT - 0.15, c[1] + 0.2); S(keyH, ks);
  if (ks > 0.01) { keyH.position.set(HX + 0.05, 0.78 + 0.04 * Math.sin(t * 4), 0.75); keyH.rotation.set(0, 0, 0); keyH.rotation.x = Math.min(1, prog(t, llaveT + 0.4, llaveT + 0.9)) * PI / 2; keyH.rotation.z = 0.15 * Math.sin(t * 3); }
  // dos soldados cavan; cuando sale la piedra, saltan
  const sw = swingAt(t, 0.9, 0), found = t > POP;
  for (const [tn, pk, x, side, kk, hd] of [[sA, picks[0], HX - 0.95, 1, 0, head.a], [sB, picks[1], HX + 0.95, -1, 2, head.b]]) {
    const p = { x, z: 0.45, face: side * (PI / 2 - 0.9), squash: settle(t, POP + 0.35, 0.15) * breathe(t, kk), y: hop(t, POP + 0.02 + kk * 0.04, 0.22) + (found ? hop(t, llaveT + 0.1, 0.12) : 0),
      look: found ? (t > llaveT ? V(HX, 1.3, 2.6) : V(HX, 0.6, 0.2)) : V(HX + side * 0.3, 0.45, 1.8),
      ...moodAt(t, [[0, 'effort'], [POP, 'surprised'], [llaveT + 0.1, 'happy']]) };
    withPick(tn, pk, p, t, kk, found ? 0 : swingAt(t, 0.9, kk * 0.21), found);
    if (found) { const arm = side > 0 ? 'handL' : 'handR'; }
    tn.head.getWorldPosition(hd);
  }
  if (t < POP) { hitDust(t, Math.floor(t / 0.9) * 0.9 + 0.66, HX - 0.3, 0.45, 1); hitDust2(t, Math.floor((t + 0.42) / 0.9) * 0.9 + 0.66 - 0.42, HX + 0.3, 0.45, -1); }
  sparks.forEach((m, i) => { const a = t * 1.6 + i * 1.25, s = popIn(t, POP + 0.2 + i * 0.07, c[1]) * (0.6 + 0.4 * Math.sin(t * 8 + i)); k.glyphAt(m, tmp.set(HX, 0.6, 0.3), 0.62 * Math.cos(a), 0.55 * Math.sin(a) + 0.1, s, a); });
  k.glyphAt(bangA, head.a, 0, 0.55, popIn(t, POP + 0.05, llaveT), 0.1 * Math.sin(t * 9));
  k.glyphAt(bangB, head.b, 0, 0.55, popIn(t, POP + 0.12, llaveT), -0.1 * Math.sin(t * 9));
}

function poseFort(t) {
  const on = FORT_ON(t);
  stoneF.visible = on; bricks.forEach(b => { b.visible = on; });
  baskets.forEach(b => { b.visible = on; });
  if (!on) { if (t >= c[6]) { hide(sC, sD, savant); mag.visible = false; } return; }
  // ---- la losa ----
  const pull = ease(lin(t, PULL0, PULL1)), sz = lerp(-2.22, -0.6, pull);
  stoneF.position.set(0, 0, sz); stoneF.rotation.set(0, 0, t > PULL0 && t < PULL1 + 0.3 ? 0.04 * Math.sin((t - PULL0) * 14) * (1 - prog(t, PULL1, PULL1 + 0.3)) : 0);
  if (t > PULL1) stoneF.scale.set(1, settle(t, PULL1, 0.05), 1); else stoneF.scale.setScalar(1);
  shineAt(stoneF, t, BURST + 0.5);
  if (t > c[3] + 0.2 && t < arrT) shineAt(stoneF, t, c[3] + 0.3);
  const SP = tmp3;
  // ---- ladrillos: tiemblan con los golpes y vuelan en la explosión ----
  bricks.forEach((b, i) => {
    const d = b.userData, tau = t - BURST - (i % 4) * 0.015;
    if (tau <= 0) { const sh = t > c[2] ? 0.008 * Math.sin(t * 40 + i) * win(t, c[2], BURST, 0.1) : 0; b.position.set(d.p0.x + sh, d.p0.y, d.p0.z); b.rotation.set(0, 0, sh * 3); return; }
    const vy = d.v.y, gg = 7, tl = (vy + Math.sqrt(vy * vy + 2 * gg * (d.p0.y - 0.07))) / gg, tc = Math.min(tau, tl);
    b.position.set(d.p0.x + d.v.x * tc, Math.max(0.07, d.p0.y + vy * tc - gg * tc * tc / 2), d.p0.z + d.v.z * tc);
    b.rotation.set(d.spin.x * tc, d.spin.y * tc, d.spin.z * tc);
  });
  burstDust(t, BURST, -0.2, -1.7, -1, 0.5); burstDust2(t, BURST, 0.2, -1.7, 1, 0.5);
  stoneGlow(stoneF, t > BURST && t < c[3] ? 0.25 * Math.max(0, Math.sin((t - BURST) * 3)) * (1 - prog(t, losaT + 0.4, c[3])) : 0);
  // ---- soldados ----
  const strike = t < BURST + 0.05;
  for (const [tn, pk, side, kk, hd] of [[sA, picks[0], -1, 0, head.a], [sB, picks[1], 1, 2, head.b]]) {
    let p, sw = 0, low = true;
    if (t < c[2] - 0.0 || strike) {
      // golpean la pared a los costados del nicho
      const x = side * 0.88;
      sw = swingAt(t, 0.85, kk * 0.2); low = false;
      p = { x, z: -1.72, face: -side * (PI / 2 - 0.4), squash: breathe(t, kk), look: t < refT ? V(x - side * 0.6, 1.0, -1.9) : V(x, 1.4, 2.6),
        ...moodAt(t, [[0, 'effort'], [c[1] + 0.5, 'neutral'], [refT + 0.3, 'happy'], [c[2], 'effort']]) };
      if (t > c[1] && t < c[1] + 0.9) { Object.assign(p, go(t, c[1], c[1] + 0.85, x + side * 0.7, x, 0.42)); p.z = -1.72; low = true; }
    } else if (t < PULL0 - 0.2) {
      const x = side * 0.88;
      p = { x, z: -1.72, face: -side * 0.8, y: hop(t, BURST + 0.05, 0.2), squash: settle(t, BURST + 0.45, 0.15) * breathe(t, kk), look: t < losaT ? V(0, 0.8, -2.1) : V(x, 1.4, 2.6), ...moodAt(t, [[0, 'surprised'], [losaT + 0.2, 'happy']]) };
    } else if (t < PULL1 + 0.2) {
      const x = side * 0.7;
      p = { x, z: sz + 0.05, face: -side * (PI / 2 - 0.2), lean: -0.15, look: V(x, 1.4, 2.6), squash: breathe(t, kk), mood: 'effort',
        handL: V(side * 0.4, 0.75, sz + 0.02), handR: V(side * 0.4, 0.95, sz + 0.12), wL: 1, wR: 1 };
      if (t > PULL0 + 0.1) { p.walk = 0.6; p.phase = (sz + 2.22) / 0.6; }
      P(tn, p, t, kk); pk.visible = false; tn.head.getWorldPosition(hd); continue;
    } else if (t < c[4]) {
      const x0 = side * 0.7, x1 = side * 1.25, ex = lerp(x0, x1, ease(lin(t, PULL1 + 0.2, PULL1 + 0.9)));
      p = { x: ex, z: -0.35, face: -side * 0.45, squash: settle(t, PULL1 + 0.2, 0.12) * breathe(t, kk), look: t < c[3] + 0.5 ? V(ex, 1.4, 2.6) : V(0, 0.8, -0.5), ...moodAt(t, [[0, 'effort'], [PULL1 + 0.3, 'happy'], [c[3] + 0.4, 'surprised']]) };
      if (t > PULL1 + 0.2 && t < PULL1 + 0.9) { p.walk = 1; p.phase = Math.abs(ex - x0) / 0.92; p.face = side * PI / 2; }
    } else {
      // frase 4-5: el oficial mira la piedra con el sabio
      if (tn === sB) { hide(sB); pk.visible = false; continue; }
      const ex = -0.82;
      p = { x: ex, z: -0.25, face: 0.55, squash: breathe(t, kk), look: t < peroT ? V(0, 0.95, -0.5) : t < c[5] ? V(0, 0.3, -0.5) : V(0, 0.9, -0.3),
        y: hop(t, entT, 0.12) + hop(t, llave2T + 0.1, 0.16), ...moodAt(t, [[0, 'worried'], [entT - 0.3, 'happy'], [c[5], 'surprised'], [llave2T + 0.2, 'happy']]) };
      p.handR = talk(t, ex, -0.25, 1); p.wR = 0.5 * win(t, c[4], peroT, 0.2);
    }
    withPick(tn, pk, p, t, kk, sw, low);
    tn.head.getWorldPosition(hd);
    if (!low) { const u = (((t + kk * 0.2) / 0.85) % 1 + 1) % 1, hit = t - (u - 0.74) * 0.85; if (u > 0.74 && t < BURST) (side < 0 ? hitDust : hitDust2)(t, hit, side * 0.45, -1.85, side, 0.9); }
  }
  // sweat al tirar de la losa
  sweat.forEach((m, i) => { const on2 = t > PULL0 && t < PULL1 + 0.4, u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1, hh = i === 1 ? head.b : head.a; m.visible = on2; if (!on2) return; m.position.set(hh.x + s * (0.3 + 0.25 * u), hh.y + 0.22 + 0.3 * u - 0.6 * u * u, hh.z + 0.25); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  dragDust(t, PULL0 + 0.3, 0.1, sz - 0.1, 1); landDust(t, PULL1, -0.1, -0.5, -1);
  // dos que acarrean ladrillos al fondo, a los lados (nunca por el medio)
  for (const [tn, bk, x0, x1, kk] of [[sC, baskets[0], 1.35, 2.75, 4], [sD, baskets[1], -1.55, -3.2, 6]]) {
    const u = ((t * 0.22 + kk * 0.13) % 2 + 2) % 2, f = u < 1 ? u : 2 - u, x = lerp(x0, x1, f), dir = (u < 1 ? 1 : -1) * Math.sign(x1 - x0);
    const p = { x, z: -1.35, face: dir > 0 ? PI / 2 : -PI / 2, walk: 1, phase: Math.abs(x - x0) / 0.92, look: V(x + dir, 1.3, 2), mood: 'neutral', handL: V(x - 0.12, 1.75, -1.35), handR: V(x + 0.12, 1.75, -1.35), wL: 1, wR: 1 };
    P(tn, p, t, kk); bk.position.set(x, 1.86, -1.35);
  }
  // ---- frase 4: el sabio con la lupa ----
  if (t >= c[4]) {
    const arrive = c[4] + 1.0, ex = 0.85;
    let p;
    if (t < arrive + 0.1) p = { ...go(t, c[4], arrive, 2.6, ex, 0.5), z: -0.2, mood: 'neutral' };
    else p = { x: ex, z: -0.2, face: t > milT - 0.2 && t < peroT - 0.1 ? -0.2 : -0.55, squash: settle(t, arrive, 0.12) * breathe(t, 3), look: t > milT - 0.2 && t < peroT - 0.1 ? V(ex, 1.4, 2.6) : t < peroT ? V(0, 1.0, -0.5) : t < c[5] ? V(0, 0.3, -0.5) : t < llave2T ? V(0, 0.4, -0.2) : V(0, 0.95, -0.3),
      y: hop(t, entT, 0.14) + hop(t, llave2T + 0.15, 0.14), ...moodAt(t, [[0, 'neutral'], [arrive + 0.2, 'worried'], [milT, 'surprised'], [entT - 0.3, 'happy'], [c[5], 'surprised'], [llave2T + 0.2, 'happy']]) };
    const near = t < peroT ? V(0.42, 1.0, -0.3) : V(0.4, 0.35, -0.3);
    if (t > arrive) { p.handR = near; p.wR = win(t, arrive + 0.1, c[5] + 0.2, 0.25); p.handL = talk(t, ex, -0.2, 1, 2); p.wL = 0.4; }
    P(savant, p, t, 3); savant.head.getWorldPosition(head.sav);
    mag.visible = true; savant.hand(1, mag.position); mag.rotation.set(0, -0.3, 0.6);
  } else { hide(savant); mag.visible = false; }
  // ---- marcos de las franjas, ? ✗ ✓, la llave ----
  k.glyphAt(qA, head.a, 0, 0.55, t >= c[4] ? popIn(t, c[4] + 0.2, entT) : t < c[4] && t > c[3] ? popIn(t, c[3] + 0.3, arrT) : 0, 0.15 * Math.sin(t * 5));
  k.glyphAt(qB, head.sav, 0, 0.55, popIn(t, c[4] + 1.2, entT), -0.15 * Math.sin(t * 5));
  k.glyphAt(qC, head.b, 0, 0.55, t > c[3] && t < c[4] ? popIn(t, c[3] + 0.45, arrT) : 0, 0.15 * Math.sin(t * 6));
  k.glyphAt(nope, tmp.set(0.33, BAND.hiero[0] + 0.12, sz + 0.2), 0, 0, popIn(t, c[4] + 0.5, c[5] + 0.05), 0.1 * Math.sin(t * 6));
  k.glyphAt(okMark, tmp.set(0.33, 0.28, sz + 0.2), 0, 0, popIn(t, peroT + 0.4, c[5] + 0.1), 0);
}
const frames = { hiero: bandFrame('hiero'), demo: bandFrame('demo', '#7fd0ff'), greek: bandFrame('greek', '#8fe08a') };
const keyF = makeKey(0.75);
function poseFrames(t) {
  const on = FORT_ON(t), sz = stoneF.position.z;
  const vis = { hiero: on ? (t < c[4] ? popIn(t, arrT - 0.05, c[4]) : popIn(t, todoT - 0.3, c[6] + 0.3)) : 0,
    demo: on ? popIn(t, medT - 0.05, c[4]) : 0, greek: on ? (t < c[4] ? popIn(t, abT - 0.05, c[4]) : popIn(t, peroT + 0.2, llave2T - 0.1)) : 0 };
  for (const [n, m] of Object.entries(frames)) { const s = vis[n]; m.visible = s > 0.01; m.position.set(0, m.userData.y, sz + SD / 2 + 0.03); m.scale.set(1 + 0.05 * (1 - s), Math.max(s, 0.001), 1); }
  // frase 5: la llave sale del griego, sube a los jeroglíficos y gira; los jeroglíficos se iluminan
  const ks = on ? popIn(t, c[5] + 0.05, c[6] + 0.3) : 0; S(keyF, ks);
  if (ks > 0.01) {
    const u = ease(lin(t, c[5] + 0.35, llave2T)); keyF.position.set(0.02 * Math.sin(t * 3), lerp(0.24, 0.94, u), sz + SD / 2 + 0.16);
    keyF.rotation.set(prog(t, llave2T, llave2T + 0.45) * PI / 2, 0, 0.12 * Math.sin(t * 5) * (1 - u) + 0.0);
  }
  if (on && t > c[5]) stoneGlow(stoneF, t > llave2T + 0.4 ? 0.18 + 0.1 * Math.sin(t * 9) : 0);
  if (on && t > c[5]) shineAt(stoneF, t, llave2T + 0.45);
  sparks.forEach((m, i) => {
    if (t < c[1]) return;
    const fs = on && t > llave2T + 0.4 ? (0.6 + 0.4 * Math.sin(t * 9 + i * 1.4)) * back(lin(t, llave2T + 0.4, llave2T + 0.7)) : on && t > BURST && t < losaT + 0.8 ? popIn(t, BURST + 0.1 + i * 0.05, losaT + 0.8) : 0;
    const a = t * 1.4 + i * 1.25; k.glyphAt(m, tmp.set(0, 0.7, sz + 0.2), 0.55 * Math.cos(a), 0.5 * Math.sin(a) + 0.15, fs, a);
  });
}

function poseCoast(t) {
  const on = t >= c[6] && t < c[7];
  boat.visible = on; ship.visible = on; whiteFlag.visible = on; flagStick.visible = on;
  if (!on) { hide(redA, redB, frC); return; }
  hide(sA, sB, sC, sD, savant); picks.forEach(p => { p.visible = false; }); mag.visible = false;
  const go2 = ease(lin(t, llevT - 0.1, c[7] + 0.4));
  boat.position.set(CX + 0.1 + 1.2 * go2, 0.035 * Math.sin(t * 2.2), -1.45 - 2.4 * go2); boat.rotation.set(0, -0.2 * go2, 0.04 * Math.sin(t * 1.7));
  ship.position.x = ship.userData.x0 + 0.6 * prog(t, lonT - 0.3, c[7] + 1) ** 2; ship.position.y = -0.06 + 0.03 * Math.sin(t * 1.6); ship.rotation.z = 0.025 * Math.sin(t * 1.3);
  foam.position.z = -0.64 + 0.05 * Math.sin(t * 1.3);
  splashP(t, llevT, boat.position.x - 0.7, boat.position.z + 0.3, -1, 0.05);
  // remero británico en el bote
  const row = Math.sin(t * 4);
  boat.updateMatrixWorld(true);
  tmp.set(0.12, 0.1, 0).applyMatrix4(boat.matrixWorld);
  P(redB, { x: tmp.x, y: tmp.y, z: tmp.z, face: 0.5 - 0.2 * go2, crouch: 0.85, look: t < llevT ? V(CX, 1.3, 2.6) : V(tmp.x + 1, 1.3, tmp.z - 2), mood: 'happy',
    handL: V(tmp.x + 0.25 + 0.15 * row, 0.7 + 0.08 * row, tmp.z + 0.3), handR: V(tmp.x + 0.35 + 0.15 * row, 0.72 + 0.08 * row, tmp.z - 0.3) }, t, 6);
  // oficial británico en la playa: contento, señala el bote
  const rx = CX + 1.15 + 0.9 * ease(lin(t, llevT - 0.3, llevT + 0.6)), fx = CX - 0.65;
  P(redA, { x: rx, z: 0.15, face: -0.45, squash: breathe(t, 2), y: hop(t, britT, 0.14) + hop(t, llevT, 0.12), look: t < llevT ? toCam(head.fr) : V(boat.position.x, 0.6, boat.position.z),
    ...moodAt(t, [[0, 'happy'], [derrT, 'sly'], [llevT, 'happy']]), handR: t > llevT - 0.2 ? V(rx + 0.15, 1.45, -0.35) : talk(t, rx, 0.15, 1), wR: t > llevT - 0.2 ? win(t, llevT - 0.2, c[7] + 1, 0.2) : 0.6,
    handL: V(rx - 0.26, 0.8, 0.25), wL: 0.6 }, t, 2);
  redA.head.getWorldPosition(head.ra);
  // soldado francés derrotado con la bandera blanca
  const fl = back(lin(t, derrT - 0.1, derrT + 0.25));
  P(frC, { x: fx, z: 0.15, face: 0.4, squash: settle(t, derrT + 0.2, 0.15) * breathe(t, 4) * (1 - 0.04 * fl), look: t < llevT ? toCam(head.ra) : V(boat.position.x, 0.6, boat.position.z), crouch: 0.15 * fl,
    ...moodAt(t, [[0, 'angry'], [derrT, 'worried'], [llevT + 0.2, 'worried']]), handR: V(fx + 0.3, 1.0 + 0.55 * fl, 0.32), wR: 1, handL: talk(t, fx, 0.15, -1), wL: 0.3 }, t, 4);
  frC.head.getWorldPosition(head.fr);
  frC.hand(1, tmp2); flagStick.position.copy(tmp2).add(tmp.set(0, 0.25, 0)); flagStick.rotation.z = -0.1 + 0.05 * Math.sin(t * 6);
  whiteFlag.position.copy(tmp2).add(tmp.set(0.0, 0.5, 0)); S(whiteFlag, fl); whiteFlag.rotation.y = -0.3;
  flagStick.visible = fl > 0.01;
  k.glyphAt(bangA, head.fr, 0, 0.55, popIn(t, derrT + 0.1, llevT), 0.1 * Math.sin(t * 9));
}

function poseStudy(t) {
  const on = t >= c[7] && t < c[11];
  copies.forEach(m => { m.visible = false; }); papers.forEach(m => { m.visible = false; });
  for (const e of [ptoCart, ramCart, ...pto.flatMap(o => [o.g, o.l, o.a]), ...ram.flatMap(o => [o.g, o.l, o.a])]) e.visible = false;
  speed.forEach(m => { m.visible = false; }); dizzy.forEach(m => { m.visible = false; });
  if (!on) { hide(sab1, sab2, champ, bro); return; }
  hide(redA, redB, frC);
  // ---- frase 7: dos sabios con copias, sin entender ----
  if (t < c[8] + 1.6) {
    const leave = lin(t, c[8] + 0.05, c[8] + 1.5);
    [[sab1, SX - 0.85, 0, head.s1, -1], [sab2, SX + 0.3, 1, head.s2, 1]].forEach(([tn, x, i, hd, side]) => {
      let p;
      if (leave > 0) { p = { ...go(t, c[8] + 0.05 + i * 0.15, c[8] + 1.5 + i * 0.15, x, x - 3.6, 0.5), z: 0.05, mood: 'worried' }; }
      else {
        p = { x, z: 0.05, face: side * -0.35, squash: breathe(t, i * 2), y: hop(t, veinT + i * 0.2, 0.1) + hop(t, logT + 0.2 + i * 0.1, 0.14), look: t < copT ? V(x + side * 0.1, 0.95, 0.5) : V(x, 1.45, 2.6),
          ...moodAt(t, [[0, 'neutral'], [copT - 0.5, 'worried'], [logT, i ? 'angry' : 'surprised']]) };
        p.handL = V(x - 0.13, 0.9, 0.38); p.handR = V(x + 0.13, 0.9, 0.38); p.wL = p.wR = 1;
        if (t > logT && i === 0) { p.handR = V(x + 0.18, 1.72, 0.12); }        // se rasca la cabeza
      }
      P(tn, p, t, i * 2 + 1); tn.head.getWorldPosition(hd);
      if (leave <= 0) { const cp = copies[i]; cp.visible = true; cp.scale.setScalar(0.7); cp.position.set(x, 0.93, 0.42); cp.rotation.set(-0.35, side * 0.25, 0.05 * Math.sin(t * 3 + i)); }
    });
    k.glyphAt(qA, head.s1, 0, 0.55, popIn(t, copT + 0.2, c[8]), 0.15 * Math.sin(t * 5));
    k.glyphAt(qB, head.s2, 0, 0.55, popIn(t, copT + 0.4, c[8]), -0.15 * Math.sin(t * 5));
    // hojas que vuelan
    papers.forEach((m, i) => { const u = ((t - c[7]) * 0.35 + i / 6) % 1; m.visible = t < c[8] + 0.3; m.position.set(SX - 1.4 + 2.6 * u, 1.3 + 0.9 * Math.sin(u * PI) + 0.15 * Math.sin(t * 3 + i), 0.6 - 0.8 * (i % 2)); m.rotation.set(t * 2 + i, t * 1.3 + i * 2, t * 1.7); });
  } else hide(sab1, sab2);
  // ---- Champollion ----
  const CHX = SX + 1.35, CHZ = -0.3, BROX = SX + 6.55, RUN0 = correT - 0.05, RUN1 = correT + 1.0, CHX2 = BROX - 1.35;
  const brd = V(BRD.x, BRD.y, BRD.z + 0.3);
  let p;
  if (t < c[8]) hide(champ);
  else if (t < RUN0) {
    const point = win(t, signT - 0.2, c[9] + 0.3, 0.2) + win(t, leeT - 0.2, ramT + 0.5, 0.2);
    p = { x: CHX, z: CHZ, face: -0.45, squash: breathe(t, 5) * settle(t, sonT, 0.12), y: hop(t, sonT + 0.05, 0.18) + hop(t, ramT + 0.05, 0.22) + hop(t, champT, 0.1),
      look: t < champT + 0.3 ? V(CHX, 1.4, 2.6) : t < signT - 0.2 ? V(CHX - 0.5, 1.0, 0.5) : t < c[9] + 0.3 ? brd : V(CHX - 0.3, 1.5, 2.6),
      ...moodAt(t, [[0, 'neutral'], [champT, 'sly'], [ideasT - 0.3, 'surprised'], [sonT, 'happy'], [c[9] + 0.6, 'sly'], [faraT, 'surprised'], [ramT, 'happy']]) };
    p.handR = talk(t, CHX, CHZ, 1, 1); p.wR = 0.5;
    if (point > 0.02) { p.handL = V(CHX - 0.55, 1.5, CHZ - 0.1); p.wL = Math.min(1, point); }
    if (t > ramT && t < RUN0) { p.handL = V(CHX - 0.25, 1.75, CHZ + 0.2); p.handR = V(CHX + 0.25, 1.75, CHZ + 0.2); p.wL = p.wR = win(t, ramT, RUN0, 0.15); }
    if (t < champT - 0.2) { p.look = V(CHX, 0.95, CHZ + 0.5); p.mood = p.mood2 = 'worried'; p.handL = V(CHX - 0.13, 0.9, CHZ + 0.38); p.handR = V(CHX + 0.13, 0.9, CHZ + 0.38); p.wL = p.wR = 1;
      const cp = copies[2]; cp.visible = true; cp.scale.setScalar(0.7); cp.position.set(CHX, 0.93, CHZ + 0.42); cp.rotation.set(-0.35, -0.2, 0.05 * Math.sin(t * 3)); }
  } else if (t < desmT) {
    if (t < RUN1 + 0.1) p = { ...go(t, RUN0, RUN1, CHX, CHX2, 0.72), z: CHZ, mood: 'happy' };
    else { const shout = win(t, tengoT - 0.15, desmT + 0.1, 0.12);
      p = { x: CHX2, z: CHZ, face: PI / 2 - 0.75, squash: settle(t, RUN1, 0.2) * breathe(t, 5), y: hop(t, tengoT, 0.25), look: t < gritaT ? toCam(head.bro) : V(CHX2 + 0.3, 1.5, 2.6),
        ...moodAt(t, [[0, 'happy'], [gritaT, 'surprised'], [tengoT, 'happy']]), handL: V(CHX2 - 0.2, 1.9, CHZ + 0.1), handR: V(CHX2 + 0.2, 1.9, CHZ + 0.1), wL: shout, wR: shout }; }
  } else {
    const f = ease(lin(t, desmT + 0.05, desmT + 0.5));
    p = { x: CHX2, z: CHZ, face: PI / 2 - 0.75 * (1 - f), y: 0, look: V(CHX2 - 0.4, 2.2, 2.6), mood: f > 0.5 ? 'effort' : 'surprised', mix: 1, wL: 0.8, wR: 0.8,
      handL: V(CHX2 - 0.45, 1.4, CHZ + 0.3), handR: V(CHX2 + 0.1, 1.5, CHZ + 0.4) };
  }
  if (p) {
    P(champ, p, t, 5);
    if (t >= desmT) { const f = ease(lin(t, desmT + 0.05, desmT + 0.5)), bounce = t > desmT + 0.5 ? 0.06 * Math.exp(-6 * (t - desmT - 0.5)) * Math.abs(Math.sin((t - desmT - 0.5) * 14)) : 0;
      champ.root.rotation.z = (PI / 2 - 0.08) * f - bounce * 2; champ.root.position.y = 0.1 * f * 0 + 0.02 + bounce * 0.3; champ.root.updateMatrixWorld(true); }
    champ.head.getWorldPosition(head.ch);
  }
  const running = t > RUN0 && t < RUN1;
  speed.forEach((m, i) => { m.visible = running; if (!running) return; m.position.set(head.ch.x - 0.45 - 0.13 * ((i * 3) % 5) + 0.2 * Math.sin(t * 40 + i), 0.5 + i * 0.28, CHZ + 0.35); m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); });
  runDust(t, RUN0 + 0.05, CHX - 0.2, CHZ, -1); faintDust(t, desmT + 0.45, CHX2 - 1.1, CHZ, -1);
  dizzy.forEach((m, i) => { const a = t * 5 + i * 2.1; k.glyphAt(m, head.ch, 0.25 * Math.cos(a), 0.3 + 0.06 * Math.sin(a), t > desmT + 0.5 ? 1 : 0, a); });
  // ---- hermano ----
  if (t > c[9]) {
    const bp = { x: BROX, z: -0.3, face: -0.5, squash: breathe(t, 8), y: hop(t, tengoT + 0.05, 0.12) + hop(t, desmT + 0.4, 0.14), look: t < RUN0 ? V(BROX - 0.3, 0.85, -1.1) : t < desmT ? toCam(head.ch) : V(head.ch.x, 0.3, CHZ),
      ...moodAt(t, [[0, 'neutral'], [RUN1, 'surprised'], [tengoT + 0.2, 'happy'], [desmT + 0.3, 'worried']]) };
    if (t < RUN0) { bp.handL = V(BROX - 0.2 + 0.04 * Math.sin(t * 8), 0.86, -0.75); bp.wL = 1; }
    if (t > desmT + 0.3) { bp.handL = V(BROX - 0.2, 1.42, -0.1); bp.handR = V(BROX + 0.2, 1.42, -0.1); bp.wL = bp.wR = win(t, desmT + 0.3, END + 1, 0.2); }
    P(bro, bp, t, 8); bro.head.getWorldPosition(head.bro);
    k.glyphAt(bangB, head.bro, 0, 0.55, popIn(t, desmT + 0.35, c[11]), 0.1 * Math.sin(t * 9));
  } else hide(bro);
  k.glyphAt(qC, head.ch, 0, 0.55, popIn(t, ideasT - 0.4, sonT), 0.15 * Math.sin(t * 5));
  // ---- pizarra ----
  const ptoS = t >= signT - 0.2 && t < c[9] + 0.3;
  if (ptoS) {
    S(ptoCart, back(lin(t, signT - 0.2, signT + 0.1)) * (1 - prog(t, c[9], c[9] + 0.3))); ptoCart.position.set(BRD.x, BRD.y + 0.22, BRD.z + 0.01);
    pto.forEach((o, i) => {
      const out = 1 - prog(t, c[9], c[9] + 0.3), sg = back(lin(t, signT + i * 0.12, signT + 0.25 + i * 0.12)) * out;
      S(o.g, sg); o.g.position.set(o.x + 0.012 * Math.sin(t * 6 + i), BRD.y + 0.22 + 0.01 * Math.sin(t * 5 + i), BRD.z + 0.012);
      const ar = lin(t, sonT - 0.6 + i * 0.1, sonT - 0.3 + i * 0.1) * out; o.a.visible = ar > 0.01; o.a.scale.set(1, Math.max(ar, 0.001), 1); o.a.position.set(o.x, BRD.y + 0.02, BRD.z + 0.013);
      S(o.l, back(lin(t, sonT - 0.3 + i * 0.1, sonT + i * 0.1)) * out); o.l.position.set(o.x, BRD.y - 0.32, BRD.z + 0.012);
    });
  }
  const ramS = t >= leeT - 0.3 && t < c[10] + 1.2;
  if (ramS) {
    S(ramCart, back(lin(t, leeT - 0.3, leeT))); ramCart.position.set(BRD.x, BRD.y + 0.2, BRD.z + 0.01);
    ram.forEach((o, i) => {
      S(o.g, back(lin(t, leeT - 0.1 + i * 0.18, leeT + 0.2 + i * 0.18))); o.g.position.set(o.x - 0.05, BRD.y + 0.2 + 0.012 * Math.sin(t * 5 + i), BRD.z + 0.012);
      const ar = lin(t, faraT + i * 0.15, faraT + 0.3 + i * 0.15); o.a.visible = ar > 0.01; o.a.scale.set(1, Math.max(ar, 0.001), 1); o.a.position.set(o.x - 0.05, BRD.y - 0.04, BRD.z + 0.013);
      S(o.l, back(lin(t, faraT + 0.3 + i * 0.15, faraT + 0.6 + i * 0.15))); o.l.position.set(o.x - 0.05, BRD.y - 0.36, BRD.z + 0.012);
    });
  }
}

function poseMuseo(t) {
  const on = t >= c[11];
  stoneM.visible = on; phone.visible = on;
  if (!on) { hide(...vis); phoneFlash.visible = false; return; }
  hide(champ, bro);
  shineAt(stoneM, t, piezaT - 0.1); stoneGlow(stoneM, t > piezaT ? 0.1 + 0.06 * Math.sin(t * 7) : 0);
  const spots = [[MX - 0.95, 0.05, 0.5], [MX + 0.95, 0.1, -0.5], [MX + 1.75, 0.55, -0.7]];
  vis.forEach((tn, i) => {
    const [x, z, face] = spots[i];
    const p = { x, z, face: face + 0.08 * Math.sin(t * 1.3 + i), squash: breathe(t, i * 3), y: hop(t, piezaT + 0.1 + i * 0.12, 0.12), look: i === 2 && t < piezaT ? V(x, 1.4, 2.6) : V(CASE.x, 1.2, CASE.z),
      ...moodAt(t, [[0, i === 1 ? 'happy' : 'surprised'], [piezaT + 0.1, 'happy']]) };
    if (i === 0) { p.handR = V(x + 0.18, 1.5, z + 0.3); p.handL = V(x + 0.05, 1.45, z + 0.3); p.wR = p.wL = 1; }
    if (i === 1) { p.handL = V(x - 0.5, 1.3, z - 0.1); p.wL = 0.9; p.handR = talk(t, x, z, 1, 3); p.wR = 0.5; }
    if (i === 2) { p.handR = V(x + 0.2, 1.0 + 0.05 * Math.sin(t * 4), z + 0.25); p.wR = 0.7; p.handL = talk(t, x, z, -1, 1); p.wL = 0.5; }
    P(tn, p, t, i * 3 + 1);
    tn.head.getWorldPosition(i ? head.v1 : head.v0);
  });
  vis[0].hand(1, phone.position); phone.position.y += 0.04; phone.rotation.set(-0.2, 0.5, 0);
  const fl = [museoT + 0.3, piezaT + 0.5].map(t0 => { const u = (t - t0) / 0.25; return u > 0 && u < 1 ? Math.sin(PI * u) : 0; }).reduce((a, b) => a + b, 0);
  k.glyphAt(phoneFlash, phone.position, 0, 0.05, fl * 1.4, t * 3);
}

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [HX, 2.0, 7.6], look: [HX, 1.2, -1] },
  { t: soldT - 0.1, pos: [HX - 0.5, 1.4, 4.4], look: [HX - 0.5, 1.15, 0.2] },
  { t: POP - 0.05, pos: [HX, 1.25, 4.6], look: [HX, 0.75, 0.0] },
  { t: llaveT - 0.25, pos: [HX + 0.05, 1.05, 2.5], look: [HX + 0.05, 0.85, 0.3] },
  { t: c[1], pos: [0.5, 2.7, 10.5], look: [0.5, 1.6, -2], cut: true },
  { t: refT, pos: [-0.3, 1.6, 5.4], look: [-0.3, 1.2, -1.6], glide: true },
  { t: rosT - 0.15, pos: [3.1, 2.6, 6.4], look: [3.4, 2.4, -2.2] },
  { t: c[2], pos: [-0.1, 1.35, 4.2], look: [0, 1.0, -1.8] },
  { t: BURST - 0.05, pos: [0, 1.2, 3.2], look: [0, 0.8, -1.8] },
  { t: losaT + 0.1, pos: [0.0, 1.0, 1.5], look: [0, 0.75, -2.1] },
  { t: PULL0 - 0.05, pos: [0.3, 1.45, 4.6], look: [0.1, 0.85, -0.8] },
  { t: c[3], pos: [0, 0.95, 1.65], look: [0, 0.75, -0.6] },
  { t: arrT - 0.1, pos: [0, 1.0, 1.2], look: [0, 0.95, -0.6] },
  { t: medT - 0.05, pos: [0, 0.72, 1.2], look: [0, 0.64, -0.6], glide: true },
  { t: abT - 0.05, pos: [0, 0.4, 1.25], look: [0, 0.3, -0.6], glide: true },
  { t: c[4], pos: [0.05, 1.5, 4.6], look: [0.0, 1.0, -0.6] },
  { t: milT - 0.1, pos: [0.5, 1.55, 3.3], look: [0.55, 1.35, -0.3] },
  { t: peroT - 0.05, pos: [-0.2, 0.75, 1.5], look: [0, 0.45, -0.6] },
  { t: c[5], pos: [0, 0.85, 2.0], look: [0, 0.7, -0.6] },
  { t: llave2T - 0.15, pos: [0, 1.05, 1.0], look: [0, 0.92, -0.6] },
  { t: c[6], pos: [CX + 0.1, 2.1, 8.6], look: [CX + 0.3, 1.25, -1.8], cut: true },
  { t: derrT - 0.1, pos: [CX - 0.05, 1.5, 4.4], look: [CX - 0.05, 1.25, 0.0] },
  { t: llevT - 0.2, pos: [CX + 0.9, 1.8, 6.4], look: [CX + 1.2, 1.0, -2.4], glide: true },
  { t: c[7], pos: [SX - 0.3, 1.9, 6.4], look: [SX - 0.3, 1.4, -1], cut: true },
  { t: copT - 0.3, pos: [SX - 0.3, 1.45, 3.4], look: [SX - 0.3, 1.25, 0.1] },
  { t: logT - 0.1, pos: [SX - 0.85, 1.55, 2.4], look: [SX - 0.85, 1.45, 0.0] },
  { t: c[8], pos: [SX + 1.0, 1.7, 4.8], look: [SX + 1.0, 1.25, -0.6] },
  { t: champT - 0.15, pos: [SX + 1.35, 1.5, 2.6], look: [SX + 1.35, 1.4, -0.3] },
  { t: signT - 0.25, pos: [SX + 0.1, 1.85, 2.3], look: [SX, 1.85, -2.1] },
  { t: sonT - 0.6, pos: [SX + 0.05, 1.8, 1.4], look: [SX, 1.8, -2.1] },
  { t: c[9], pos: [SX + 1.3, 1.6, 3.3], look: [SX + 1.3, 1.35, -0.3] },
  { t: leeT - 0.2, pos: [SX + 0.05, 1.9, 1.9], look: [SX, 1.9, -2.1] },
  { t: ramT - 0.1, pos: [SX + 1.35, 1.6, 2.5], look: [SX + 1.35, 1.5, -0.3] },
  { t: c[10], pos: [SX + 1.4, 1.55, 3.2], look: [SX + 1.35, 1.4, -0.3] },
  { t: correT - 0.1, pos: [SX + 2.2, 1.7, 6.0], look: [SX + 2.2, 1.3, -0.5] },
  { t: RUN1_T(), pos: [SX + 5.6, 1.6, 4.6], look: [SX + 5.8, 1.2, -0.5], glide: true },
  { t: tengoT - 0.2, pos: [SX + 5.6, 1.55, 3.6], look: [SX + 5.65, 1.45, -0.3] },
  { t: desmT + 0.05, pos: [SX + 5.3, 1.35, 6.4], look: [SX + 5.4, 0.8, -0.3] },
  { t: c[11], pos: [MX, 2.4, 8.4], look: [MX, 1.6, -2], cut: true },
  { t: museoT + 0.35, pos: [MX + 0.2, 1.55, 4.6], look: [MX, 1.15, -0.9] },
  { t: piezaT - 0.2, pos: [MX, 1.35, 1.9], look: [MX, 1.2, -1.2] },
]);
function RUN1_T() { return correT + 0.95; }

// ---------- carteles ----------
tag({ text: '1799', big: true, off: BIG, from: 0.15, to: soldT + 0.6 });
tag({ text: 'Soldados de Napoleón', at: above(head.a), off: [160, -330], from: soldT, to: POP - 0.1 });
tag({ text: '¡Una piedra!', big: true, off: BIG, from: piedT, to: llaveT - 0.2 });
tag({ text: 'La llave', big: true, off: BIG, from: llaveT, to: c[1] });
tag({ text: 'Egipto', big: true, off: BIG, from: egT, to: rosT - 0.15 });
tag({ text: 'Fuerte Julien', at: () => tmp3.set(3.75, 3.4, -2.7), off: [-170, -180], from: fuerT, to: c[2] });
tag({ text: 'Rosetta', big: true, off: BIG, from: rosT, to: c[2] });
tag({ text: 'Teniente Bouchard', at: above(head.a), off: [170, -300], from: c[2] + 0.15, to: BURST - 0.1 });
tag({ text: '760 kg', big: true, off: BIG, from: ochoT, to: c[3] });
tag({ text: '3 escrituras', big: true, off: BIG, from: tresT, to: arrT - 0.1 });
tag({ text: 'Jeroglíficos', at: () => tmp3.set(0, BAND.hiero[1] + 0.02, stoneF.position.z), off: [0, -200], from: arrT, to: medT - 0.05 });
tag({ text: 'Demótico', at: () => tmp3.set(0, BAND.demo[1] - 0.04, stoneF.position.z), off: [0, -330], from: medT, to: abT - 0.05 });
tag({ text: 'Griego antiguo', at: () => tmp3.set(0, BAND.greek[1] - 0.04, stoneF.position.z), off: [0, -330], from: abT, to: c[4] });
tag({ text: 'Nadie los lee', big: true, off: BIG, from: c[4] + 0.2, to: milT - 0.1 });
tag({ text: '+1.400 años', big: true, off: BIG, from: milT, to: peroT - 0.1 });
tag({ text: 'El griego, sí', big: true, off: BIG, from: entT - 0.35, to: c[5] });
tag({ text: '¡La llave!', big: true, off: BIG, from: llave2T, to: c[6] });
tag({ text: 'Británicos', at: above(head.ra), off: [-50, -300], from: britT, to: llevT - 0.1 });
tag({ text: 'Franceses', at: above(head.fr), off: [-110, -300], from: francT, to: llevT - 0.1 });
tag({ text: 'Rumbo a Londres', big: true, off: BIG, from: llevT, to: c[7] });
tag({ text: '20 años', big: true, off: BIG, from: veinT, to: c[8] });
tag({ text: 'Copias', at: () => copies[0].position, off: [-180, 160], from: copT, to: c[8] });
tag({ text: 'Jean-François Champollion', at: above(head.ch), off: [-60, -330], from: champT - 0.1, to: signT - 0.3 });
tag({ text: 'Ptolomeo, en griego', at: () => tmp3.set(BRD.x, BRD.y - 0.32, BRD.z), off: [0, 230], from: sonT - 0.2, to: c[9] });
tag({ text: '¡Son sonidos!', big: true, off: BIG, from: sonT, to: c[9] });
tag({ text: '1822', big: true, off: BIG, from: c[9] + 0.05, to: leeT - 0.2 });
tag({ text: 'Ramsés', big: true, off: BIG, from: ramT, to: c[10] });
tag({ text: 'Según se cuenta…', big: false, off: [540, 300], from: c[10] + 0.05, to: tengoT - 0.1 });
tag({ text: 'Su hermano', at: above(head.bro), off: [100, -300], from: hermT, to: tengoT - 0.1 });
tag({ text: '¡LO TENGO!', big: true, off: BIG, from: tengoT, to: desmT });
tag({ text: '¡Se desmaya!', big: true, off: BIG, from: desmT + 0.15, to: c[11] });
tag({ text: 'Museo Británico', big: true, off: BIG, from: museoT, to: piezaT - 0.15 });
tag({ text: 'Desde 1802', at: () => tmp3.set(MX + 0.0, 2.0, CASE.z), off: [200, -120], from: museoT + 0.4, to: piezaT - 0.15 });
tag({ text: 'La más visitada', big: true, off: BIG, from: piezaT, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
sfx(POP, 'thud', 0.8); sfx(POP + 0.05, 'puff', 0.6);
sfx(llaveT, 'riser_to', 1); sfx(llaveT, 'boom', 0.45); sfx(llaveT + 0.5, 'tap', 0.6);
sfx(c[2] + 0.55, 'thud', 0.5);
sfx(BURST, 'riser_to', 1); sfx(BURST, 'boom', 0.7); sfx(BURST + 0.6, 'thud', 0.5);
sfx(PULL1, 'thud', 0.8);
sfx(arrT, 'tap', 0.5); sfx(medT, 'tap', 0.5); sfx(abT, 'tap', 0.5);
sfx(llave2T, 'riser_to', 1); sfx(llave2T, 'boom', 0.5); sfx(llave2T + 0.45, 'clang', 0.4);
sfx(llevT, 'splash', 0.6);
sfx(signT, 'tap', 0.5); sfx(sonT, 'riser_to', 1); sfx(sonT, 'boom', 0.4);
sfx(ramT, 'riser_to', 1); sfx(ramT, 'boom', 0.5);
sfx(desmT + 0.45, 'thud', 0.8);
sfx(piezaT, 'riser_to', 1); sfx(piezaT, 'boom', 0.45);

// ---------- cuadro ----------
k.follow(t => t < c[1] ? tmp2.set(HX, 0.8, 0.2) : t < c[6] ? stoneF.position : t < c[7] ? head.ra : t < c[11] ? head.ch : stoneM.position);
k.run(t => {
  poseHook(t); poseFort(t); poseFrames(t); poseCoast(t); poseStudy(t); poseMuseo(t);
  if (t >= c[1] && t < c[6]) poseFort(t);                  // segunda pasada: ya se conocen las cabezas
  if (t >= c[7] && t < c[11]) poseStudy(t);
  for (const f of flags) f(t);
  seas.forEach((m, i) => { m.offset.set(t * 0.012 * (i + 1), t * 0.02); });
  palms.forEach((g, i) => { g.rotation.z = 0.03 * Math.sin(t * 1.4 + i * 1.3); g.children[g.children.length - 1].rotation.y = 0.15 * Math.sin(t * 0.9 + i); });
  suns.forEach(s => { s.rotation.z = t * 0.4; });
  candles.forEach(cd => { const f = 1 + 0.18 * Math.sin(t * 17 + cd.k) + 0.1 * Math.sin(t * 29 + cd.k * 2); cd.fl.scale.set(0.7 * f, 1.6 * (2 - f), 0.7 * f); cd.halo.material.opacity = 0.25 + 0.08 * Math.sin(t * 13 + cd.k); });
});
