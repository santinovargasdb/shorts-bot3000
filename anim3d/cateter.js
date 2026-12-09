// Episodio: el médico que se metió un tubo hasta el corazón (Forssmann, 1929). Canal historia, lote 5, control.
// Decorados lado a lado en x: RAYOS (0: la pantalla verde, la escalera, la placa en el negatoscopio, la puerta
// "PROHIBIDO"), DESPACHO (40: el director de negro), QUIRÓFANO (80: el armario con los tubos, la camilla, la
// enfermera), AULA (120: el cirujano de negro que lo echa, la carpa de circo, la puerta que cambia de cartel),
// PARED (160: la vena dibujada y el caño con el cable del electricista), NOBEL (200: los dos médicos que leen,
// el monitor, el escenario con las medallas).
// Bandos por color: el médico de guardapolvo blanco; la autoridad (director y cirujano) de traje negro; la
// enfermera de celeste; el electricista de amarillo; los dos médicos que lo siguen, marrón y azul.
// Lote 5 (§9): ningún cartel superpuesto antes de 2,5 s; la cámara viaja desde el cuadro 0 y el tubo ya avanza.
//
// LISTA DE TOMAS (una cada ~1,5-2,2 s; [E] = qué suma cada eslabón)
//  0,0  RAYOS: el médico empuja el tubo por el antebrazo; la cámara viaja; en la pantalla verde la línea avanza
//  ~2   'brazo': primer plano del tubo entrando al antebrazo         ~3,4 'empujó': la pantalla, la línea llega al corazón
//  c1   la puerta "PROHIBIDO" (zoom de un tirón)                      [E] nadie le dio permiso
//  c2   CORTE DESPACHO: el director de negro niega con el dedo, '!'   'paciente' el papel  'prohibido' el sello rojo
//  c3   el médico frente al póster del corazón, '?'                   c4 mira su propio brazo, gesto pícaro
//  c5   CORTE QUIRÓFANO: el armario con candado y los tubos; la enfermera con las llaves   [E] los tubos guardados
//  c6   ella se señala el brazo; él asiente                            [E] la condición
//  c7   ella en la camilla; la correa; el algodón                      [E] la sujeta
//  c8   (impacto) plano abierto: él, con el bisturí sobre SU brazo, de espaldas a ella
//  c9   el tubo entra y el rollo se desenrolla; 'suelta': salta la correa, ella se incorpora con '!'
//  c10  primer plano: el brazo con el tubo, '?'; 'bajan': CORTE RAYOS, bajan la escalera juntos   [E] van a rayos
//  c11  la pantalla verde y la regla pintada con "60 cm": la línea sube por el brazo, el hombro, el pecho
//  c12  (impacto) la placa en el negatoscopio con el tubo adentro del corazón; cartel "ALEMANIA, 1929"
//  c13  CORTE AULA: el cirujano tira la placa y señala la puerta; 'circo': aparece la carpa de juguete, risas
//  c14  sale con la caja; la puerta cambia "CORAZÓN" por "UROLOGÍA"   [E] deja el corazón
//  c15  CORTE PARED: la vena dibujada que lleva el tubo al corazón; 'como': el caño y el cable (analogía)
//  c16  CORTE NOBEL: dos médicos leen la revista; el monitor con el catéter en color   [E] otros lo usan
//  c17  el escenario: los tres con medalla; cartel "NOBEL 1956"
//  c18  la carpa de circo se desinfla y él levanta la medalla con el brazo extendido (eco del cuadro 0)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic } from '/lib/decor.js';

const k = await setup('cateter');
const { scene, c, at, END, sfx, tag } = k;
const RX = 0, DX = 40, QX = 80, AX = 120, PX = 160, NX = 200;
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), c: v3(), hd: v3(), hn: v3(), hb: v3(), hs: v3(), he: v3(), ho: v3(), h1: v3(), h2: v3(), st: v3() };
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk * 0.7), squash: breathe(t, kk), ...p }, t, kk)); };
const inR = (t, a, b) => t >= a && t < b;

// ---------- tiempos ----------
const vena0T = at('vena', 0), brazoT = at('brazo', 0), empT = at('empujo', 0), corT = at('corazon', 0);
const nadieT = at('nadie', c[1]), permT = at('permiso', c[1]);
const dirT = at('director', c[2]), niegaT = at('niega', c[2]), tuboT = at('tubo', c[2]), pacT = at('paciente', c[2]), prohT = at('prohibido', c[2]);
const intT = at('intentado', c[3]), vivaT = at('viva', c[3]);
const decT = at('decide', c[4]), mismoT = at('mismo', c[4]);
const tubosT = at('tubos', c[5]), guardT = at('guardados', c[5]), cuidaT = at('cuida', c[5]), enfT = at('enfermera', c[5]);
const aceptaT = at('acepta', c[6]), condT = at('condicion', c[6]), expT = at('experimento', c[6]), ella2T = at('ella', expT);
const acuT = at('acuesta', c[7]), sujT = at('sujeta', c[7]), limT = at('limpia', c[7]);
const corteT = at('corte', c[8]), propT = at('propio', c[8]);
const meteT = at('mete', c[9]), venaT = at('vena', c[9]), recT = at('recien', c[9]), sueltaT = at('suelta', c[9]);
const puntaT = at('punta', c[10]), bajanT = at('bajan', c[10]), rayosT = at('rayos', c[10]);
const frenteT = at('frente', c[11]), pantT = at('pantalla', c[11]), sigueT = at('sigue', c[11]), sesT = at('sesenta', c[11]);
const placaT = at('placa', c[12]), apT = at('aparece', c[12]), cor12T = at('corazon', c[12]);
const aplT = at('aplausos', c[13]), echanT = at('echan', c[13]), cirT = at('cirujano', c[13]), circoT = at('circo', c[13]);
const dejaT = at('deja', c[14]), cor14T = at('corazon', c[14]), espT = at('especialidad', c[14]);
const proboT = at('probo', c[15]), venasT = at('venas', c[15]), dirctT = at('directo', c[15]), comoT = at('como', c[15]), canoT = at('cano', c[15]), cableT = at('cable', c[15]), enchT = at('enchufe', c[15]), otroT = at('otro', c[15]);
const dosT = at('dos', c[16]), leenT = at('leen', c[16]), usanT = at('usan', c[16]), enfermosT = at('enfermos', c[16]);
const tresT = at('tres', c[17]), compT = at('comparten', c[17]), nobelT = at('nobel', c[17]);
const circ18T = at('circo', c[18]), termT = at('termino', c[18]), nob18T = at('nobel', c[18]);

// tramos de cada decorado
const IN_RAYOS_A = t => t < c[2];
const IN_DESP = t => t >= c[2] && t < c[5];
const IN_QUIRO = t => t >= c[5] && t < bajanT - 0.12;
const IN_RAYOS_B = t => t >= bajanT - 0.12 && t < c[13];
const IN_AULA = t => t >= c[13] && t < c[15];
const IN_PARED = t => t >= c[15] && t < c[16];
const IN_NOBEL = t => t >= c[16];

// =====================================================================================
// piezas reutilizables
// =====================================================================================
const CATH = 0xe6a35a;                                    // el catéter: goma color miel
const YUP = V(0, 1, 0), va = v3();
function rodBetween(m, a, b) { va.copy(b).sub(a); const d = va.length() || 1e-4; m.position.copy(a).addScaledVector(va, 0.5); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(YUP, va.multiplyScalar(1 / d)); }
/** Tubo flexible hecho de tramos: set(puntos de control) lo dibuja por una curva suave. */
function makeHoseLine(n, r, color) {
  const geo = new THREE.CylinderGeometry(r, r, 1, 8);
  const segs = Array.from({ length: n }, () => { const m = outlined(new THREE.Mesh(geo, flat(color)), 0.006); m.visible = false; scene.add(m); return m; });
  const pa = v3(), pb = v3();
  return {
    hide() { segs.forEach(m => { m.visible = false; }); },
    set(pts) { const cv = new THREE.CatmullRomCurve3(pts); segs.forEach((m, i) => { m.visible = true; cv.getPoint(i / n, pa); cv.getPoint((i + 1) / n, pb); rodBetween(m, pa, pb); }); },
  };
}
/** Rollo de tubo (anillos apilados) que gira y se achica al desenrollarse. */
function makeCoil(parent, color = CATH) {
  const g = new THREE.Group(); parent.add(g);
  const rings = [0, 1, 2, 3].map(i => { const m = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.085 - i * 0.004, 0.012, 8, 26), flat(color)), 0.005); m.rotation.x = PI / 2; m.position.y = 0.014 + i * 0.024; g.add(m); return m; });
  return { g, rings, set(t, used) { g.rotation.y = t * 0.8 + used * 9; rings.forEach((m, i) => { m.visible = i < 4 - Math.floor(used * 3.2); }); } };
}
/** Textura de canvas que se puede redibujar (pantalla de rayos, pizarras con la línea que avanza). */
function liveBoard(parent, w, h, x, y, z, paint, px = 512) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w); const g = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(x, y, z); parent.add(m);
  let last = -1;
  return { m, set(p, force = false) { const q = Math.round(p * 200) / 200; if (q === last && !force) return; last = q; g.clearRect(0, 0, cv.width, cv.height); paint(g, cv.width, cv.height, q); tx.needsUpdate = true; } };
}
/** Recorre una polilínea (coords 0..1) hasta la fracción p y devuelve el punto final. */
function polyTo(g, W, H, pts, p) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot((pts[i][0] - pts[i - 1][0]) * W, (pts[i][1] - pts[i - 1][1]) * H); L.push(d); tot += d; }
  let rem = tot * clamp01(p); g.beginPath(); g.moveTo(pts[0][0] * W, pts[0][1] * H); let end = [pts[0][0] * W, pts[0][1] * H];
  for (let i = 1; i < pts.length && rem > 0; i++) { const u = Math.min(1, rem / L[i - 1]); end = [lerp(pts[i - 1][0], pts[i][0], u) * W, lerp(pts[i - 1][1], pts[i][1], u) * H]; g.lineTo(end[0], end[1]); rem -= L[i - 1]; }
  g.stroke(); return end;
}
// camino del tubo en el dibujo del pecho (rayos y placa): antebrazo -> hombro -> pecho -> corazón
const VEIN = [[0.06, 0.2], [0.2, 0.26], [0.33, 0.31], [0.45, 0.33], [0.53, 0.4], [0.55, 0.52]];
function heartPath(g, cx, cy, s) {
  g.beginPath(); g.moveTo(cx, cy + s * 0.55);
  g.bezierCurveTo(cx - s * 0.9, cy + s * 0.05, cx - s * 0.55, cy - s * 0.6, cx, cy - s * 0.25);
  g.bezierCurveTo(cx + s * 0.55, cy - s * 0.6, cx + s * 0.9, cy + s * 0.05, cx, cy + s * 0.55); g.closePath();
}
/** El pecho visto por rayos: costillas, columna, brazo y corazón; el tubo blanco llega hasta p. */
function drawXray(g, W, H, p, { bg0 = '#0d3a22', bg1 = '#1b6b3c', line = '#9dffbf', tube = '#ffffff', glow = 0 } = {}) {
  const gr = g.createRadialGradient(W * 0.5, H * 0.45, 10, W * 0.5, H * 0.5, W * 0.75); gr.addColorStop(0, bg1); gr.addColorStop(1, bg0); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = line; g.lineCap = 'round'; g.lineJoin = 'round';
  // contorno del cuerpo y del brazo levantado hacia la izquierda
  g.globalAlpha = 0.55; g.lineWidth = W * 0.02;
  g.beginPath(); g.moveTo(W * 0.02, H * 0.15); g.lineTo(W * 0.3, H * 0.22); g.quadraticCurveTo(W * 0.4, H * 0.24, W * 0.36, H * 0.4); g.lineTo(W * 0.34, H * 0.95); g.stroke();
  g.beginPath(); g.moveTo(W * 0.02, H * 0.27); g.lineTo(W * 0.3, H * 0.33); g.stroke();
  g.beginPath(); g.moveTo(W * 0.62, H * 0.22); g.quadraticCurveTo(W * 0.85, H * 0.24, W * 0.84, H * 0.42); g.lineTo(W * 0.86, H * 0.95); g.stroke();
  // columna y costillas
  g.globalAlpha = 0.4; g.lineWidth = W * 0.035; g.beginPath(); g.moveTo(W * 0.6, H * 0.18); g.lineTo(W * 0.6, H * 0.98); g.stroke();
  g.lineWidth = W * 0.014;
  for (let i = 0; i < 7; i++) { const y = H * (0.3 + i * 0.085); g.beginPath(); g.moveTo(W * 0.6, y); g.quadraticCurveTo(W * 0.42, y - H * 0.02, W * 0.38, y + H * 0.06); g.stroke(); g.beginPath(); g.moveTo(W * 0.6, y); g.quadraticCurveTo(W * 0.78, y - H * 0.02, W * 0.83, y + H * 0.06); g.stroke(); }
  // el corazón
  g.globalAlpha = 0.85; g.lineWidth = W * 0.018; heartPath(g, W * 0.58, H * 0.6, W * 0.2); g.stroke();
  if (glow > 0) { g.globalAlpha = 0.35 * glow; g.fillStyle = '#d9ffe6'; heartPath(g, W * 0.58, H * 0.6, W * 0.2); g.fill(); }
  // el tubo
  g.globalAlpha = 1; g.strokeStyle = tube; g.lineWidth = W * 0.016; g.shadowColor = '#ffffff'; g.shadowBlur = 16;
  const e = polyTo(g, W, H, VEIN, p); g.shadowBlur = 0;
  if (p > 0.01 && p < 0.999) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(e[0], e[1], W * 0.018, 0, 7); g.fill(); }
}
/** Carpa de circo de juguete (rayas rojas y blancas, banderita). */
function makeTent(s = 1) {
  const g = new THREE.Group(); scene.add(g);
  const stripes = picture(new THREE.Group(), 1, 1, 0, 0, 0, (q, W, H) => { for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#ffffff' : '#d6302a'; q.fillRect(i * W / 8, 0, W / 8 + 1, H); } }, 256).material.map;
  stripes.wrapS = THREE.RepeatWrapping;
  const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3 * s, 0.3 * s, 0.32 * s, 24, 1, false), new THREE.MeshToonMaterial({ map: stripes })), 0.014); base.position.y = 0.16 * s; g.add(base);
  const roof = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.36 * s, 0.34 * s, 24), new THREE.MeshToonMaterial({ map: stripes })), 0.014); roof.position.y = 0.49 * s; g.add(roof);
  const door = new THREE.Mesh(new THREE.CircleGeometry(0.09 * s, 16, 0, PI), INK); door.position.set(0, 0.0, 0.302 * s); g.add(door);
  block(g, 0x3a2a20, -0.008 * s, 0.008 * s, 0.64 * s, 0.86 * s, 0.008 * s, -0.008 * s, 0.004);
  const flag = k.poly(g, [[0, 0.86 * s], [0.13 * s, 0.81 * s], [0, 0.76 * s]], 0xffd23a, 0.012); flag.position.z = 0.01;
  return g;
}
/** Anteojos redondos sobre la cara de un personaje. */
function addGlasses(tn) {
  const g = new THREE.Group(); g.position.set(0, 0.015, 0.285); tn.head.add(g);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 6, 20), INK); r.position.x = s * 0.118; g.add(r); }
  const br = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.014), INK); br.position.z = 0.01; g.add(br);
}
function addNurseCap(tn) { const cap = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.16), flat(0xffffff)), 0.012); cap.position.set(0, 0.27, 0.04); cap.rotation.x = -0.25; tn.head.add(cap);
  const cr = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.016), basic(0xd6302a)); cr.position.set(0, 0.27, 0.13); cr.rotation.x = -0.25; tn.head.add(cr); const cr2 = cr.clone(); cr2.geometry = new THREE.PlaneGeometry(0.016, 0.05); tn.head.add(cr2); }
function addBun(tn, color) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), flat(color)), 0.012); b.position.set(0, 0.12, -0.26); tn.head.add(b); }
/** Guardapolvo: un faldón blanco que baja del torso. */
function addCoat(tn) { const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.32, 22, 1, true), flat(0xf4f1e8, { side: THREE.DoubleSide })), 0.014); d.position.y = 0.52; tn.root.children[0].add(d);
  const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.3), INK); sl.position.set(0, 0.52, 0.25); tn.root.children[0].add(sl); return d; }
/** Medalla dorada con cinta. */
function makeMedal() { const g = new THREE.Group(); scene.add(g);
  const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.016, 24), flat(0xf2c230)), 0.008); d.rotation.x = PI / 2; g.add(d);
  const fc = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), basic(0xffe27a)); fc.position.z = 0.009; g.add(fc);
  const rb = k.poly(g, [[-0.035, 0.06], [0.035, 0.06], [0.05, 0.2], [-0.05, 0.2]], 0x2f6fb8, 0.01); rb.position.z = -0.004; g.visible = false; return g; }

// ---------- personajes ----------
const doc = makeToon({ shirt: 0xf4f1e8, hair: 0x5a3a22, detail: ['collar', 'tie', 'buttons'], trim: 0xe9e4d6 }); scene.add(doc.root); addCoat(doc);
const docOld = makeToon({ shirt: 0xf4f1e8, hair: 0xc9ccd4, detail: ['collar', 'tie', 'buttons'], trim: 0xe9e4d6 }); scene.add(docOld.root); addCoat(docOld);
const director = makeToon({ shirt: 0x23262d, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(director.root);
const surgeon = makeToon({ shirt: 0x23262d, hair: 0xe3e3e3, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(surgeon.root); addGlasses(surgeon);
const nurse = makeToon({ shirt: 0x8fc9ea, hair: 0x7a4a2a, detail: ['apron', 'collar'], trim: 0xffffff }); addNurseCap(nurse); addBun(nurse, 0x7a4a2a);
const nurseG = new THREE.Group(), nurseIn = new THREE.Group(); scene.add(nurseG); nurseG.add(nurseIn); nurseIn.add(nurse.root);
const elec = makeToon({ shirt: 0xf2c230, hair: 0x2b2118, hat: { type: 'kepi', color: 0x2f6fb8 }, detail: ['belt', 'buttons'], trim: 0xd9a020 }); scene.add(elec.root);
const med1 = makeToon({ shirt: 0x8a5a3a, hair: 0x2b2118, detail: ['collar', 'tie', 'buttons'] }); scene.add(med1.root); addGlasses(med1);
const med2 = makeToon({ shirt: 0x4f6fa0, hair: 0xb9a58a, mustache: true, detail: ['collar', 'tie', 'buttons'] }); scene.add(med2.root); addGlasses(med2);
const students = [0, 1].map(i => { const s = makeToon({ shirt: [0x7a8f5a, 0x9a6a8a, 0x5a8a9a][i], hair: [0x2b2118, 0xc98a3a, 0x6b4a2a][i], detail: ['collar'] }); scene.add(s.root); return s; });
const ALL = [doc, docOld, director, surgeon, nurse, elec, med1, med2, ...students];

// signos
const bangDir = k.glyph('!', '#ffd23a', 0.34), qDoc = k.glyph('?', '#ffd23a', 0.34), q2Doc = k.glyph('?', '#ffd23a', 0.34), bangNurse = k.glyph('!', '#ffd23a', 0.34);
const bangSurg = k.glyph('!', '#ffd23a', 0.34), okDoc = k.glyph('✓', '#59c36a', 0.36), bangNurse2 = k.glyph('!', '#ffd23a', 0.3);
const haha = [0, 1].map(() => k.glyph('JA', '#ffffff', 0.22));
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.22));
const sweat = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x7cc4f0)), 0.008); sweat.scale.y = 1.4; scene.add(sweat); sweat.visible = false;
const hose = makeHoseLine(16, 0.013, CATH);                 // el catéter (lo usan rayos y quirófano)
const cable = makeHoseLine(12, 0.016, 0x2b2f3a);             // el cable del electricista

// =====================================================================================
// RAYOS (x = 0): sala de rayos con pantalla verde, escalera a la izquierda, puerta "PROHIBIDO" a la derecha
// =====================================================================================
surface(scene, tex.tiles({ base: '#c9d2c4', line: '#a5b0a0', n: 4, seed: 21 }, 12, 6), 16, 8, RX, 0.001, 2, true);
surface(scene, tex.tiles({ base: '#a9c3b4', line: '#8aa596', n: 5, seed: 22 }, 10, 3), 16, 5, RX, 2.5, -2.0);
k.plane(scene, 0x5d7a6a, 16, 0.9, RX, 0.45, -1.99); k.plane(scene, INK, 16, 0.05, RX, 0.9, -1.98);
// escalera (de lado): baja de izquierda a derecha
for (let i = 0; i < 8; i++) block(scene, 0x9a8a72, RX - 4.6 + i * 0.26, RX - 4.34 + i * 0.26, 0, 1.4 - i * 0.2, -0.6, 0.6, 0.012);
block(scene, 0x7a6a52, RX - 6.0, RX - 4.6, 0, 1.6, -0.6, 0.6, 0.014);
// la pantalla de rayos (fluoroscopio) sobre su gabinete
const SCR = V(RX + 1.0, 1.42, -0.35);
block(scene, 0x3a3f4a, SCR.x - 0.58, SCR.x + 0.58, SCR.y - 0.72, SCR.y + 0.72, SCR.z - 0.2, SCR.z - 0.02, 0.016);
block(scene, 0x2b2f3a, SCR.x - 0.12, SCR.x + 0.12, 0, SCR.y - 0.72, SCR.z - 0.25, SCR.z - 0.05, 0.012);
block(scene, 0x3a3f4a, SCR.x - 0.4, SCR.x + 0.4, 0, 0.06, SCR.z - 0.45, SCR.z + 0.15, 0.012);
const xray = liveBoard(scene, 1.0, 1.3, SCR.x, SCR.y, SCR.z + 0.001, (g, W, H, p) => drawXray(g, W, H, p, { glow: clamp01((p - 0.97) * 30) }));
const SCR_GLOW = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), new THREE.MeshBasicMaterial({ color: 0x5aff9a, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false })); SCR_GLOW.position.set(SCR.x, SCR.y, SCR.z - 0.01); scene.add(SCR_GLOW);
// regla pintada al costado de la pantalla, con marcas hasta 60 y el marcador que sube
const RUL = V(SCR.x + 0.68, SCR.y, SCR.z);
picture(scene, 0.22, 1.3, RUL.x, RUL.y, RUL.z, (g, W, H) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
  g.fillStyle = '#1e1428'; g.font = '800 30px Montserrat'; g.textAlign = 'right';
  for (let i = 0; i <= 12; i++) { const y = H - 40 - i * (H - 80) / 12; g.fillRect(8, y - 2, i % 2 ? 22 : 40, 5); if (i % 2 === 0) g.fillText(String(i * 5), W - 10, y + 11); }
  g.font = '800 26px Montserrat'; g.textAlign = 'center'; g.fillText('cm', W / 2, 30); }, 256);
const rulMark = k.poly(scene, [[0, 0], [-0.09, 0.045], [-0.09, -0.045]], 0xd6302a, 0.012); rulMark.position.set(RUL.x - 0.11, 0, RUL.z + 0.01);
// negatoscopio con la placa (pared, a la derecha de la pantalla)
const NEG = V(RX + 2.45, 1.7, -1.96);
block(scene, 0xe6e1d3, NEG.x - 0.5, NEG.x + 0.5, NEG.y - 0.62, NEG.y + 0.62, -1.99, -1.92, 0.014);
const plateRx = picture(scene, 0.86, 1.08, NEG.x, NEG.y, -1.915, (g, W, H) => drawXray(g, W, H, 1, { bg0: '#0f1c2e', bg1: '#33506e', line: '#cfe6ff', tube: '#ffffff', glow: 0.6 }), 512);
const negLight = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.35), new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); negLight.position.set(NEG.x, NEG.y, -1.91); scene.add(negLight);
// puerta con el cartel "PROHIBIDO"
const DOOR = V(RX + 3.9, 0, -1.97);
block(scene, 0x7a5a3a, DOOR.x - 0.55, DOOR.x + 0.55, 0, 2.15, -1.99, -1.93, 0.016);
{ const kn = new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), basic(0xd9a441)); kn.position.set(DOOR.x - 0.38, 1.0, -1.92); scene.add(kn); }
const prohSign = k.sign('PROHIBIDO', 0.8, 0.24, { bg: '#ffffff', fg: '#d6302a' }); prohSign.position.set(DOOR.x, 1.62, -1.915); scene.add(prohSign);
// mesita con el rollo de tubo (junto al médico)
const RT = V(RX - 0.92, 0.82, 0.55);
block(scene, 0xb9bec8, RT.x - 0.24, RT.x + 0.24, RT.y - 0.04, RT.y, RT.z - 0.2, RT.z + 0.2, 0.01);
for (const dx of [-0.2, 0.2]) block(scene, 0x7d8590, RT.x + dx - 0.02, RT.x + dx + 0.02, 0, RT.y - 0.04, RT.z + 0.02, RT.z - 0.02, 0.006);
const coilR = makeCoil(scene); coilR.g.position.set(RT.x, RT.y, RT.z);
// lámpara de techo y un aparato de rayos colgado
for (const x of [RX - 1.2, RX + 2.4]) { k.stroke(scene, [[x, 5], [x, 3.4]], 0.03, false, -1.2); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.26, 16, 1, true), flat(0x3f6e4f, { side: THREE.DoubleSide })), 0.014); sh.position.set(x, 3.3, -1.2); scene.add(sh); }
{ const tubeX = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 18), flat(0x8f96a3)), 0.014); tubeX.rotation.z = PI / 2; tubeX.position.set(RX - 0.2, 2.65, -1.3); scene.add(tubeX);
  block(scene, 0x5d6772, RX - 0.24, RX - 0.16, 2.9, 4.0, -1.26, -1.34, 0.008); }

// =====================================================================================
// DESPACHO (x = 40): el director de negro detrás del escritorio
// =====================================================================================
surface(scene, tex.planks({ base: '#a8743f', line: '#7d5228', n: 7 }, 8, 4), 16, 8, DX, 0.001, 2, true);
surface(scene, tex.stripes({ a: '#d9c9a3', b: '#cdbb92', dot: '#b9a67c', n: 8 }, 6, 2), 16, 5, DX, 2.5, -1.6);
k.plane(scene, 0x7a5a3a, 16, 0.12, DX, 0.06, -1.59);
windowPic(scene, 0.9, 1.2, DX + 1.9, 1.75, -1.58);
// biblioteca
block(scene, 0x6b4a2a, DX + 2.6, DX + 3.6, 0, 2.3, -1.58, -1.2, 0.016);
for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) block(scene, [0x8f2433, 0x2f6fb8, 0x3f8f5a, 0xd9a441][(i + j) % 4], DX + 2.68 + i * 0.12, DX + 2.78 + i * 0.12, 0.2 + j * 0.53, 0.6 + j * 0.53 - (i % 3) * 0.05, -1.25, -1.45, 0.006);
// póster del corazón
const poster = picture(scene, 0.78, 1.0, DX - 1.05, 1.72, -1.58, (g, W, H) => { g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
  g.fillStyle = '#d6402e'; heartPath(g, W * 0.5, H * 0.48, W * 0.42); g.fill(); g.lineWidth = 8; g.stroke();
  g.strokeStyle = '#2f6fb8'; g.lineWidth = 14; g.beginPath(); g.moveTo(W * 0.38, H * 0.3); g.lineTo(W * 0.36, H * 0.1); g.stroke(); g.strokeStyle = '#d6302a'; g.beginPath(); g.moveTo(W * 0.58, H * 0.3); g.quadraticCurveTo(W * 0.62, H * 0.08, W * 0.8, H * 0.12); g.stroke();
  g.fillStyle = '#1e1428'; for (let i = 0; i < 3; i++) g.fillRect(W * 0.18, H * (0.8 + i * 0.05), W * 0.64, 6); }, 256);
// escritorio, papel y sello
const DESK = { x0: DX - 0.2, x1: DX + 1.1, y: 0.8, z0: -0.5, z1: 0.05 };
block(scene, 0x5f3a20, DESK.x0, DESK.x1, DESK.y - 0.06, DESK.y, DESK.z0, DESK.z1, 0.016);
block(scene, 0x6b4a2a, DESK.x0 + 0.03, DESK.x1 - 0.03, 0, DESK.y - 0.06, DESK.z1 - 0.06, DESK.z1 - 0.02, 0.014);
const paper = picture(scene, 0.42, 0.55, DX + 0.25, DESK.y + 0.003, -0.18, (g, W, H) => { g.fillStyle = '#fffdf5'; g.fillRect(0, 0, W, H); g.fillStyle = '#9aa0a8'; for (let i = 0; i < 7; i++) g.fillRect(24, 30 + i * 26, W - 48 - (i % 3) * 30, 8); }, 256);
paper.rotation.x = -PI / 2; paper.rotation.z = 0.15;
const stampMark = k.sign('PROHIBIDO', 0.38, 0.12, { bg: '#fffdf5', fg: '#d6302a' }); stampMark.rotation.x = -PI / 2; stampMark.rotation.z = 0.25; stampMark.position.set(DX + 0.26, DESK.y + 0.006, -0.1); scene.add(stampMark);
const stamper = new THREE.Group(); scene.add(stamper);
block(stamper, 0x2b2f3a, -0.05, 0.05, 0, 0.03, -0.035, 0.035, 0.006); block(stamper, 0x7a4b2a, -0.018, 0.018, 0.03, 0.13, -0.018, 0.018, 0.006);
{ const knob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7a4b2a)), 0.006); knob.position.y = 0.15; stamper.add(knob); }
block(scene, 0x2b2f3a, DX + 0.75, DX + 1.0, DESK.y, DESK.y + 0.03, -0.35, -0.15, 0.006);          // tintero
// sillón del director
block(scene, 0x3a2418, DX + 0.2, DX + 0.8, 0, 1.55, -1.25, -1.1, 0.014);

// =====================================================================================
// QUIRÓFANO (x = 80): el armario con los tubos, la camilla y la lámpara
// =====================================================================================
surface(scene, tex.tiles({ base: '#e9ecef', line: '#c3c9cf', n: 4, seed: 31 }, 12, 6), 16, 8, QX, 0.001, 2, true);
surface(scene, tex.tiles({ base: '#bfdccf', line: '#9cbcad', n: 5, seed: 32 }, 10, 3), 16, 5, QX, 2.5, -1.8);
k.plane(scene, INK, 16, 0.05, QX, 0.03, -1.79);
// lámpara del quirófano
{ const g = new THREE.Group(); g.position.set(QX - 0.2, 2.65, -0.25); scene.add(g);
  k.stroke(g, [[0, 2], [0, 0.15]], 0.04, false, 0);
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 12, 0, PI * 2, 0, PI / 2), flat(0xe6e1d3, { side: THREE.DoubleSide })), 0.016); dome.scale.y = 0.45; g.add(dome);
  const l = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), basic(0xfff6c8)); l.rotation.x = PI / 2; l.position.y = -0.001; g.add(l); }
// camilla
const TAB = { x0: QX - 1.05, x1: QX + 0.55, y: 0.85, z0: -0.38, z1: 0.38 };
block(scene, 0xd9dde3, TAB.x0, TAB.x1, TAB.y - 0.08, TAB.y, TAB.z0, TAB.z1, 0.016);
block(scene, 0xf4f1e8, TAB.x0 - 0.01, TAB.x1 + 0.01, TAB.y - 0.4, TAB.y + 0.01, TAB.z1 - 0.01, TAB.z1 + 0.02, 0.008);      // sábana que cuelga
for (const x of [TAB.x0 + 0.12, TAB.x1 - 0.12]) block(scene, 0x8f96a3, x - 0.04, x + 0.04, 0, TAB.y - 0.4, -0.1, 0.1, 0.008);
const pillow = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.36, 6, 14), flat(0xffffff)), 0.012); pillow.rotation.x = PI / 2; pillow.position.set(QX + 0.3, TAB.y + 0.08, 0); scene.add(pillow);
const sheet = block(scene, 0xf4f1e8, TAB.x0 + 0.02, QX - 0.35, TAB.y, TAB.y + 0.2, TAB.z0 + 0.04, TAB.z1 - 0.04, 0.012); sheet.visible = false;   // tapa las piernas acostadas
const strap = block(scene, 0x3a2a20, -0.05, 0.05, -0.03, 0.03, -0.09, 0.09, 0.008); strap.userData.s0 = 1;
const strapBuckle = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.04), basic(0xd9a441)); strapBuckle.position.set(0, 0.032, 0.0); strapBuckle.rotation.x = -PI / 2; strap.add(strapBuckle);
// armario de vidrio con los tubos y el candado
const CAB = V(QX - 2.3, 0, -1.2);
block(scene, 0xe6e1d3, CAB.x - 0.45, CAB.x + 0.45, 0, 1.9, CAB.z - 0.35, CAB.z + 0.05, 0.016);
for (const y of [0.55, 1.05, 1.5]) block(scene, 0xc9ced6, CAB.x - 0.42, CAB.x + 0.42, y - 0.02, y, CAB.z - 0.32, CAB.z, 0.006);
const cabCoils = [[-0.2, 0.55], [0.18, 0.55], [-0.15, 1.05], [0.2, 1.05], [0, 1.5]].map(([dx, y]) => { const cc = makeCoil(scene); cc.g.position.set(CAB.x + dx, y, CAB.z - 0.15); cc.g.scale.setScalar(1.4); return cc; });
const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.8), new THREE.MeshBasicMaterial({ color: 0xbfe6f7, transparent: true, opacity: 0.28, depthWrite: false })); glass.position.set(CAB.x, 0.95, CAB.z + 0.07); scene.add(glass);
k.stroke(scene, [[CAB.x - 0.42, 0.06], [CAB.x + 0.42, 0.06], [CAB.x + 0.42, 1.86], [CAB.x - 0.42, 1.86]], 0.03, true, CAB.z + 0.075);
k.stroke(scene, [[CAB.x, 0.06], [CAB.x, 1.86]], 0.025, false, CAB.z + 0.076);
const padlock = new THREE.Group(); padlock.position.set(CAB.x, 0.95, CAB.z + 0.1); scene.add(padlock);
{ const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.04), flat(0xd9a441)), 0.008); padlock.add(b); const sh = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 14, PI), flat(0x9aa0a8)), 0.005); sh.position.y = 0.045; padlock.add(sh);
  const kh = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), INK); kh.position.z = 0.021; padlock.add(kh); }
// llavero de la enfermera
const keys = new THREE.Group(); scene.add(keys);
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 6, 16), basic(0xc9ccd4)); keys.add(ring);
  for (const [a, col] of [[-0.5, 0xd9a441], [0.3, 0xc9ccd4], [0.9, 0xd9a441]]) { const kk = new THREE.Group(); kk.rotation.z = a; keys.add(kk); block(kk, col, -0.008, 0.008, -0.14, -0.04, 0.006, -0.006, 0.004); block(kk, col, 0.0, 0.03, -0.14, -0.12, 0.006, -0.006, 0.004); } }
// bandeja de instrumentos con el rollo de tubo y el bisturí
const TRAY = V(QX - 2.05, 0.92, 0.85), trayG = new THREE.Group(); scene.add(trayG);
block(trayG, 0xb9bec8, TRAY.x - 0.28, TRAY.x + 0.28, TRAY.y - 0.04, TRAY.y, TRAY.z - 0.2, TRAY.z + 0.2, 0.01);
block(trayG, 0x7d8590, TRAY.x - 0.02, TRAY.x + 0.02, 0, TRAY.y - 0.04, TRAY.z - 0.02, TRAY.z + 0.02, 0.006);
block(trayG, 0x7d8590, TRAY.x - 0.2, TRAY.x + 0.2, 0, 0.03, TRAY.z - 0.15, TRAY.z + 0.15, 0.006);
const coilQ = makeCoil(trayG); coilQ.g.position.set(TRAY.x + 0.08, TRAY.y, TRAY.z);
const scalpel = new THREE.Group(); scene.add(scalpel);
block(scalpel, 0x7d8590, -0.012, 0.012, -0.07, 0.06, -0.006, 0.006, 0.004);
{ const bl = k.poly(scalpel, [[-0.012, 0.06], [0.012, 0.06], [0.0, 0.14]], 0xe8eef5, 0.006); bl.position.z = 0.007; }
const cotton = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), flat(0xffffff)), 0.008); scene.add(cotton);

// =====================================================================================
// AULA (x = 120): pizarrón, el cirujano de negro, alumnos, la puerta del consultorio
// =====================================================================================
surface(scene, tex.planks({ base: '#b98a55', line: '#8a6232', n: 6 }, 8, 4), 16, 8, AX, 0.001, 2, true);
surface(scene, tex.bricks({ base: '#c9b48c', mortar: '#a8946c', rows: 10, cols: 5 }, 8, 3), 16, 5, AX, 2.5, -1.8);
picture(scene, 2.0, 1.05, AX + 0.35, 1.85, -1.78, (g, W, H) => { g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8a6232'; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18);
  g.strokeStyle = '#f4f1e8'; g.lineWidth = 5; heartPath(g, W * 0.28, H * 0.5, W * 0.16); g.stroke();
  g.beginPath(); g.moveTo(W * 0.5, H * 0.3); g.lineTo(W * 0.85, H * 0.3); g.moveTo(W * 0.5, H * 0.5); g.lineTo(W * 0.8, H * 0.5); g.moveTo(W * 0.5, H * 0.7); g.lineTo(W * 0.75, H * 0.7); g.stroke(); }, 512);
const LECT = { x0: AX - 0.2, x1: AX + 1.0, y: 0.82, z0: -0.55, z1: 0.0 };
block(scene, 0x6b4a2a, LECT.x0, LECT.x1, LECT.y - 0.06, LECT.y, LECT.z0, LECT.z1, 0.016);
block(scene, 0x5f3a20, LECT.x0 + 0.03, LECT.x1 - 0.03, 0, LECT.y - 0.06, LECT.z1 - 0.06, LECT.z1 - 0.02, 0.014);
const plateA = picture(scene, 0.4, 0.5, 0, 0, 0, (g, W, H) => drawXray(g, W, H, 1, { bg0: '#0f1c2e', bg1: '#33506e', line: '#cfe6ff' }), 256);
// banco de alumnos a la derecha
// puerta del consultorio (a la izquierda) con su cartel
const ADOOR = V(AX - 1.7, 0, -1.78);
block(scene, 0x7a5a3a, ADOOR.x - 0.5, ADOOR.x + 0.5, 0, 2.1, -1.8, -1.74, 0.016);
{ const kn = new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), basic(0xd9a441)); kn.position.set(ADOOR.x + 0.35, 1.0, -1.73); scene.add(kn); }
const plaqueHeart = k.sign('CORAZÓN', 0.7, 0.2, { bg: '#fffdf5', fg: '#d6302a' }); plaqueHeart.position.set(ADOOR.x, 1.6, -1.73); scene.add(plaqueHeart);
const plaqueUro = k.sign('UROLOGÍA', 0.7, 0.2, { bg: '#fffdf5', fg: '#2f6fb8' }); plaqueUro.position.set(ADOOR.x, 1.6, -1.728); scene.add(plaqueUro);
const box = new THREE.Group(); scene.add(box);
block(box, 0xc89a5a, -0.2, 0.2, -0.13, 0.13, -0.14, 0.14, 0.012);
{ const pl = picture(box, 0.16, 0.2, 0.05, 0.2, 0, (g, W, H) => drawXray(g, W, H, 1, { bg0: '#0f1c2e', bg1: '#33506e', line: '#cfe6ff' }), 128); pl.rotation.z = -0.25;
  const hb = picture(box, 0.14, 0.12, -0.1, 0.16, 0.02, (g, W, H) => { g.fillStyle = '#d6402e'; heartPath(g, W / 2, H / 2, W * 0.4); g.fill(); }, 128); hb.rotation.z = 0.3; }
const tentA = makeTent(0.9);

// =====================================================================================
// PARED (x = 160): la vena dibujada y la pared en corte con el caño y el cable
// =====================================================================================
surface(scene, tex.planks({ base: '#c9a06a', line: '#9a7440', n: 6 }, 8, 4), 16, 8, PX, 0.001, 2, true);
surface(scene, tex.stripes({ a: '#e9dfc6', b: '#dfd3b4', dot: '#cdbf9c', n: 8 }, 6, 2), 16, 5, PX, 2.5, -1.6);
// caballete con el dibujo del brazo y la vena
const EAS = V(PX - 2.3, 1.35, -0.3);
for (const dx of [-0.45, 0.45]) { const leg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.1, 8), flat(0x7a4b2a)), 0.006); leg.position.set(EAS.x + dx, 1.0, EAS.z - 0.05); leg.rotation.z = -dx * 0.12; scene.add(leg); }
block(scene, 0x7a4b2a, EAS.x - 0.62, EAS.x + 0.62, EAS.y - 0.74, EAS.y - 0.68, EAS.z - 0.02, EAS.z + 0.1, 0.008);
const veinBoard = liveBoard(scene, 1.1, 1.3, EAS.x, EAS.y, EAS.z, (g, W, H, p) => {
  g.fillStyle = '#fffdf5'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = '#f6d2ae'; g.strokeStyle = '#1e1428'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(W * 0.04, H * 0.14); g.lineTo(W * 0.32, H * 0.2); g.quadraticCurveTo(W * 0.42, H * 0.22, W * 0.4, H * 0.36); g.lineTo(W * 0.36, H * 0.96); g.lineTo(W * 0.88, H * 0.96); g.lineTo(W * 0.86, H * 0.36); g.quadraticCurveTo(W * 0.86, H * 0.2, W * 0.66, H * 0.2); g.lineTo(W * 0.32, H * 0.2);
  g.moveTo(W * 0.04, H * 0.3); g.lineTo(W * 0.36, H * 0.34); g.lineTo(W * 0.36, H * 0.96); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d6402e'; heartPath(g, W * 0.58, H * 0.6, W * 0.17); g.fill(); g.lineWidth = 6; g.stroke();
  g.strokeStyle = '#2f6fb8'; g.lineWidth = W * 0.035; polyTo(g, W, H, VEIN, 1);
  g.strokeStyle = '#e6a35a'; g.lineWidth = W * 0.016; const e = polyTo(g, W, H, VEIN, p);
  if (p > 0.01) { g.fillStyle = '#1e1428'; g.beginPath(); g.arc(e[0], e[1], W * 0.02, 0, 7); g.fill(); }
}, 512);
// la pared en corte: ladrillos, el caño y los dos enchufes
const WALL = V(PX + 0.9, 0.95, -0.2), WW = 1.6, WH = 1.4;
const PIPE = [[0.07, 0.8], [0.07, 0.18], [0.93, 0.18], [0.93, 0.8]];
const wallBoard = liveBoard(scene, WW, WH, WALL.x, WALL.y, WALL.z, (g, W, H, p) => {
  g.fillStyle = '#b9a585'; g.fillRect(0, 0, W, H);
  const rows = 9, bh = H / rows, bw = W / 6;
  for (let j = 0; j < rows; j++) for (let i = -1; i < 7; i++) { g.fillStyle = (i + j) % 3 ? '#d9a07a' : '#cf9470'; g.fillRect(i * bw + (j % 2 ? bw / 2 : 0) + 3, j * bh + 3, bw - 6, bh - 6); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = '#1e1428'; g.lineWidth = W * 0.05; polyTo(g, W, H, PIPE, 1);
  g.strokeStyle = '#9aa0a8'; g.lineWidth = W * 0.036; polyTo(g, W, H, PIPE, 1);
  g.strokeStyle = '#2b2f3a'; g.lineWidth = W * 0.013; const e = polyTo(g, W, H, PIPE, p);
  for (const [x, y] of [PIPE[0], PIPE[3]]) { g.fillStyle = '#1e1428'; g.fillRect(x * W - 44, y * H - 4, 88, 96); g.fillStyle = '#ffffff'; g.fillRect(x * W - 36, y * H + 4, 72, 80); g.fillStyle = '#1e1428'; g.fillRect(x * W - 14, y * H + 30, 8, 24); g.fillRect(x * W + 6, y * H + 30, 8, 24); }
  if (p > 0.01 && p < 0.999) { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(e[0], e[1], W * 0.012, 0, 7); g.fill(); }
}, 768);
const plug = new THREE.Group(); scene.add(plug);
block(plug, 0xf4f1e8, -0.05, 0.05, -0.04, 0.04, -0.03, 0.03, 0.006); for (const dx of [-0.02, 0.02]) block(plug, 0xd9a441, dx - 0.006, dx + 0.006, 0.04, 0.08, 0.006, -0.006, 0.003);
const cableReel = makeCoil(scene, 0x2b2f3a); cableReel.g.scale.setScalar(1.8);
const lightBulb = new THREE.Group(); scene.add(lightBulb);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), flat(0xfff3b0)), 0.01); b.position.y = 0.12; lightBulb.add(b); block(lightBulb, 0x9aa0a8, -0.04, 0.04, 0, 0.05, 0.04, -0.04, 0.006); }
const bulbGlow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(bulbGlow);

// =====================================================================================
// NOBEL (x = 200): la mesa donde leen, el monitor y el escenario
// =====================================================================================
surface(scene, tex.planks({ base: '#8a5a32', line: '#6b4222', n: 7 }, 10, 4), 18, 8, NX, 0.001, 2, true);
picture(scene, 9, 4.6, NX, 2.3, -1.8, (g, W, H) => { g.fillStyle = '#8f1f2a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { g.fillStyle = i % 2 ? '#a8283a' : '#7a1a24'; g.fillRect(i * W / 30, 0, W / 60, H); }
  g.fillStyle = '#d9a441'; g.fillRect(0, 0, W, H * 0.06); for (let i = 0; i < 18; i++) { g.beginPath(); g.arc((i + 0.5) * W / 18, H * 0.06, W / 40, 0, PI); g.fill(); } }, 1024);
block(scene, 0x6b4222, NX - 0.3, NX + 3.0, 0, 0.18, -1.7, 0.9, 0.016);                   // tarima
// mesa de lectura con lámpara
const RD = V(NX - 2.3, 0.78, -0.35);
block(scene, 0x5f3a20, RD.x - 0.75, RD.x + 0.75, RD.y - 0.05, RD.y, RD.z - 0.3, RD.z + 0.25, 0.014);
for (const dx of [-0.68, 0.68]) block(scene, 0x4a2a18, RD.x + dx - 0.03, RD.x + dx + 0.03, 0, RD.y - 0.05, RD.z - 0.05, RD.z + 0.01, 0.006);
const journal = new THREE.Group(); scene.add(journal);
{ const cover = picture(journal, 0.32, 0.42, 0, 0, 0.004, (g, W, H) => { g.fillStyle = '#efe6cf'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
    g.fillStyle = '#1e1428'; g.fillRect(W * 0.15, H * 0.08, W * 0.7, H * 0.06); g.save(); g.translate(W * 0.15, H * 0.2); drawXray(g, W * 0.7, H * 0.55, 1, { bg0: '#0f1c2e', bg1: '#33506e', line: '#cfe6ff' }); g.restore();
    for (let i = 0; i < 3; i++) g.fillRect(W * 0.15, H * (0.8 + i * 0.05), W * 0.7, 5); }, 256);
  block(journal, 0xf4f1e8, -0.16, 0.16, -0.21, 0.21, -0.006, 0.0, 0.004); }
// monitor moderno con el catéter en color
const MON = V(NX - 0.85, 1.35, -0.6);
block(scene, 0x2b2f3a, MON.x - 0.5, MON.x + 0.5, MON.y - 0.36, MON.y + 0.36, MON.z - 0.08, MON.z, 0.014);
block(scene, 0x3a3f4a, MON.x - 0.04, MON.x + 0.04, 0, MON.y - 0.36, MON.z - 0.08, MON.z - 0.02, 0.008);
block(scene, 0x3a3f4a, MON.x - 0.25, MON.x + 0.25, 0, 0.04, MON.z - 0.25, MON.z + 0.15, 0.008);
const monitor = liveBoard(scene, 0.92, 0.64, MON.x, MON.y, MON.z + 0.003, (g, W, H, p) => {
  g.fillStyle = '#0b1a2a'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W * 0.08, H * 0.06); g.scale(0.55, 0.88);
  g.fillStyle = '#d6402e'; heartPath(g, W * 0.6, H * 0.58, W * 0.3); g.fill();
  g.strokeStyle = '#ffd23a'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * 0.02, H * 0.1); g.quadraticCurveTo(W * 0.5, H * 0.15, W * 0.58, H * 0.6); g.stroke(); g.restore();
  g.strokeStyle = '#59c36a'; g.lineWidth = 5; g.beginPath();
  for (let i = 0; i <= 60; i++) { const x = W * (0.62 + 0.34 * i / 60), ph = (i / 60 * 3 + p * 6) % 1; const y = H * 0.55 - (ph > 0.45 && ph < 0.5 ? H * 0.25 : ph > 0.5 && ph < 0.55 ? -H * 0.1 : 0); i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke(); g.fillStyle = '#59c36a'; g.font = '800 40px Montserrat'; g.fillText('♥ 72', W * 0.66, H * 0.25);
}, 512);
const medals = [0, 1, 2].map(() => makeMedal());
const tentN = makeTent(0.75);

// =====================================================================================
// posar todo
// =====================================================================================
const hideAll = () => { ALL.forEach(tn => { tn.root.visible = false; }); nurseG.visible = false; };
const look2cam = (x, z, y = 1.45) => V(x, y, z + 4);
let hoseOn = false;

const stairY = x => x <= RX - 4.6 ? 1.6 : x >= RX - 2.52 ? 0 : 1.4 - 0.2 * Math.floor((x - (RX - 4.6)) / 0.26);
// --- RAYOS -------------------------------------------------------------------------
function poseRayos(t) {
  const on = IN_RAYOS_A(t) || IN_RAYOS_B(t);
  SCR_GLOW.visible = on;
  if (!on) return;
  const B = IN_RAYOS_B(t);
  // avance del tubo: en el gancho llega al corazón; en la segunda visita sube desde el hombro hasta el corazón
  const pA = 0.18 + 0.82 * lin(t, 0, corT + 0.25);
  const pB = t < frenteT ? 0.35 : 0.35 + 0.65 * lin(t, pantT, sesT + 0.45);
  const p = B ? pB : pA;
  xray.set(p);
  SCR_GLOW.material.opacity = 0.16 + 0.05 * Math.sin(t * 7) + 0.25 * clamp01((p - 0.97) * 30) * (0.7 + 0.3 * Math.sin(t * 10));
  rulMark.position.y = RUL.y - 0.6 + 1.2 * (B ? lin(t, pantT, sesT + 0.45) : clamp01(p)) * 0.98;
  coilR.set(t, B ? 0.4 + 0.5 * lin(t, pantT, sesT + 0.45) : 0.2 + 0.4 * lin(t, 0, corT));
  negLight.material.opacity = B ? 0.25 * prog(t, placaT - 0.4, placaT) * (0.8 + 0.2 * Math.sin(t * 5)) : 0;
  prohSign.rotation.z = !B ? 0.06 * Math.sin(t * 9) * win(t, nadieT, c[2], 0.2) : 0;
  // el médico
  const stairs = B && t < frenteT - 0.35;
  let pd;
  if (stairs) {
    const u = lin(t, bajanT - 0.12, frenteT - 0.4), x = lerp(RX - 4.0, RX - 2.7, u);
    pd = { x, y: stairY(x), z: 0.15, face: PI / 2 - 0.55, walk: 1, phase: u * 6, look: V(x + 1.2, 1.0, 2.6), wL: 1, ...moodAt(t, [[0, 'worried']]) };
  } else {
    const DXp = RX + 0.0, DZ = 0.12, push = 0.5 + 0.5 * Math.sin(t * 6.5);
    const handL = V(DXp - 0.45, 1.12 + 0.015 * Math.sin(t * 3), 0.55), entry = V(DXp - 0.36, 1.1, 0.47);
    const toCoil = V(RT.x, RT.y + 0.1, RT.z).sub(entry).normalize();
    const handR = entry.clone().addScaledVector(toCoil, 0.07 + 0.08 * push);
    const watching = B ? (t < placaT - 0.2 ? V(SCR.x, SCR.y, 1) : V(NEG.x, NEG.y, 0)) : (t < c[1] ? V(SCR.x, SCR.y + 0.1, 1.2) : t < c[2] - 0.6 ? V(DOOR.x, 1.5, 0) : V(SCR.x, SCR.y, 1));
    pd = { x: DXp, z: DZ, face: 0.15, look: t > corT - 0.2 && t < c[1] ? look2cam(DXp, DZ) : watching, handL, wL: 1, handR, wR: 1, lean: 0.04,
      ...(B ? moodAt(t, [[0, 'effort'], [cor12T - 0.1, 'happy']]) : moodAt(t, [[0, 'effort'], [corT, 'happy'], [nadieT, 'sly']])) };
    hose.set([V(RT.x, RT.y + 0.1, RT.z), V(RT.x + 0.12, RT.y + 0.32, RT.z - 0.05), handR.clone().add(V(-0.03, 0.06, 0.02)), entry]); hoseOn = true;
  }
  if (stairs) { const hl = V(pd.x - 0.05, 1.45 + pd.y, 0.45); pd.handL = hl; hose.set([hl, hl.clone().add(V(0.03, -0.3, 0.05)), hl.clone().add(V(-0.02, -0.6, 0.0))]); hoseOn = true; }
  if (B && t > c[12] - 0.3) pd.look = V(NEG.x, NEG.y, 0);
  P(doc, pd, t, 0.3); doc.head.getWorldPosition(T.hd);
  // la enfermera baja detrás y mira la pantalla
  if (B) {
    nurseG.visible = true; nurseG.position.set(0, 0, 0); nurseG.rotation.set(0, 0, 0); nurseIn.rotation.set(0, 0, 0);
    let pn;
    if (stairs) { const u = lin(t, bajanT + 0.15, frenteT - 0.1), x = lerp(RX - 4.3, RX - 3.2, u); pn = { x, y: stairY(x), z: -0.2, face: PI / 2 - 0.5, walk: 1, phase: u * 6, look: V(x + 1.2, 1.2, 2.6), mood: 'worried' }; }
    else pn = { x: RX - 1.55, z: -0.35, face: 0.55, look: t < placaT - 0.2 ? V(SCR.x, SCR.y, 0) : V(NEG.x, NEG.y, 0), handL: V(RX - 1.55, 1.15, 0.0), wL: 0.6 * win(t, cor12T - 0.2, c[13], 0.2), handR: V(RX - 1.3, 1.2, -0.05), wR: 0.6 * win(t, cor12T - 0.2, c[13], 0.2),
      ...moodAt(t, [[0, 'worried'], [cor12T - 0.05, 'surprised']]) };
    P(nurse, pn, t, 1.1); nurse.head.getWorldPosition(T.hn);
  }
  k.glyphAt(bangNurse2, T.hn, 0.36, 0.18, B ? popIn(t, cor12T, c[13]) : 0, 0.1 * Math.sin(t * 8));
  sparks.forEach((m, i) => { const kk = B ? popIn(t, cor12T - 0.05, c[13]) * (0.6 + 0.4 * Math.sin(t * 14 + i)) : 0; k.glyphAt(m, V(NEG.x, NEG.y - 0.1, -1.95), [-0.45, 0.45, -0.38, 0.5][i], [0.45, 0.35, -0.5, -0.4][i], Math.max(kk, 0), t * 2 + i); });
}

// --- DESPACHO ----------------------------------------------------------------------
function poseDesp(t) {
  const on = IN_DESP(t); stamper.visible = on;
  if (!on) return;
  // director
  const DXd = DX + 0.5, DZd = -0.85;
  const slam = prog(t, prohT - 0.35, prohT - 0.05) * (1 - prog(t, prohT + 0.35, prohT + 0.7));
  const wag = win(t, niegaT - 0.2, pacT, 0.2);
  const stampPos = V(DX + 0.26, DESK.y + 0.02 + 0.32 * (1 - slam), -0.1 - 0.15 * (1 - slam));
  const pdr = { x: DXd, z: DZd, face: -0.35, y: hop(t, niegaT - 0.1, 0.06),
    look: t < c[3] ? V(DX - 0.5, 1.4, 0.6) : V(DX - 0.5, 1.2, 1.5),
    handL: V(DXd - 0.32 + 0.07 * Math.sin(t * 14) * wag, 1.45 + 0.1 * wag, DZd + 0.4), wL: wag > 0.05 ? wag : 0.25,
    handR: stampPos.clone().add(V(0, 0.16, 0)), wR: 1, lean: 0.12 * slam,
    ...moodAt(t, [[0, 'neutral'], [niegaT - 0.1, 'angry'], [c[3] + 0.3, 'sly']]) };
  P(director, pdr, t, 2.1); director.head.getWorldPosition(T.hb);
  stamper.position.copy(stampPos);
  S(stampMark, t > prohT - 0.05 ? back(lin(t, prohT - 0.05, prohT + 0.15)) : 0);
  // médico
  const DXm = DX - 0.35, DZm = 0.6;
  const armLook = t >= c[4];
  const pm = { x: DXm, z: DZm, face: armLook ? 0.25 : 0.75,
    look: armLook ? V(DXm - 0.35, 1.0, 0.9) : t >= c[3] && t < vivaT + 0.2 ? V(DX - 1.05, 1.7, -1.5) : V(DXd, 1.45, DZd),
    handL: armLook ? V(DXm - 0.38, 1.02 + 0.05 * prog(t, c[4], decT + 0.3), 0.75) : null, wL: armLook ? 1 : 0,
    handR: armLook ? V(DXm - 0.2, 1.05 + 0.03 * Math.sin(t * 8), 0.72) : t >= c[3] ? V(DXm - 0.25, 1.42, 0.65) : null, wR: armLook ? 1 : t >= c[3] ? win(t, c[3] + 0.1, c[4] - 0.1, 0.2) : 0,
    ...moodAt(t, [[0, 'worried'], [c[3], 'neutral'], [c[4], 'sly'], [mismoT, 'happy']]) };
  P(doc, pm, t, 0.3); doc.head.getWorldPosition(T.hd);
  k.glyphAt(bangDir, T.hb, -0.38, 0.2, popIn(t, niegaT, pacT), 0.1 * Math.sin(t * 8));
  k.glyphAt(qDoc, T.hd, 0.38, 0.2, popIn(t, intT - 0.2, c[4] + 0.1), 0.15 * Math.sin(t * 6));
}

// --- QUIRÓFANO -------------------------------------------------------------------
const LIE_HIP = V(QX - 0.4, TAB.y + 0.14, 0.0), WRIST = V(QX - 0.62, TAB.y + 0.07, 0.33);
function poseQuiro(t) {
  const on = IN_QUIRO(t);
  keys.visible = on && t < acuT; scalpel.visible = on && t > c[8] - 0.1 && t < meteT; cotton.visible = on && t > c[7] && t < c[8] - 0.1; sheet.visible = false;
  cabCoils.forEach((cc, i) => { cc.g.visible = on; cc.set(t * 0.2 + i, i === 0 && t > aceptaT ? 0.99 : 0); });
  padlock.visible = on; padlock.rotation.z = on && t > cuidaT && t < aceptaT ? 0.15 * Math.sin(t * 12) : 0; padlock.rotation.x = on && t > aceptaT ? 0.8 : 0;
  if (!on) { strap.visible = false; return; }
  const lying = t >= c[7] - 0.3; trayG.visible = lying;
  const sitUp = prog(t, sueltaT, sueltaT + 0.5);
  coilQ.set(t, prog(t, meteT, sueltaT));
  // enfermera
  nurseG.visible = true;
  let pn;
  if (!lying) {
    nurseG.position.set(0, 0, 0); nurseG.rotation.set(0, 0, 0); nurseIn.rotation.set(0, 0, 0);
    const NXp = QX - 1.3, NZ = 0.1, point = win(t, condT - 0.25, c[7], 0.2);
    pn = { x: NXp, z: NZ, face: t < aceptaT ? -0.35 : 0.55, look: t < c[6] ? look2cam(NXp, NZ) : V(QX - 0.45, 1.45, 0.35),
      handR: t < c[6] ? V(NXp + 0.25, 1.08 + 0.04 * Math.sin(t * 9), NZ + 0.3) : V(NXp - 0.02, 1.05, NZ + 0.32), wR: t < c[6] ? 1 : point,
      handL: V(NXp - 0.36, 1.0, NZ + 0.28), wL: point,
      ...moodAt(t, [[0, 'neutral'], [c[6], 'happy'], [condT, 'sly'], [ella2T, 'happy']]) };
    P(nurse, pn, t, 1.1);
    nurse.hand(1, T.a); keys.position.copy(T.a).add(V(0, -0.03, 0.02)); keys.rotation.z = 0.4 * Math.sin(t * 11);
  } else {
    // acostada boca arriba, con la cabeza girada a cámara (se incorpora al soltarla)
    nurseG.position.copy(LIE_HIP); nurseG.rotation.set(0, -PI / 2, 0); nurseIn.rotation.set(lerp(-1.2, -0.45, sitUp), 0, 0);
    pn = { y: -0.6, x: 0, z: 0, face: 0, look: V(QX - 0.2, 1.6, 3.2),
      handR: sitUp > 0.3 ? V(QX - 0.1, TAB.y + 0.5, 0.4) : WRIST.clone(), wR: 1, handL: V(QX - 0.2, TAB.y + 0.12, -0.22), wL: 0.8,
      ...moodAt(t, [[0, 'neutral'], [corteT, 'neutral'], [sueltaT, 'surprised']]) };
    P(nurse, pn, t, 1.1);
  }
  nurse.head.getWorldPosition(T.hn);
  strap.visible = lying && t < sueltaT + 0.5; strap.position.copy(WRIST).add(V(0, 0.01, 0));
  S(strap, lying ? (t < sujT ? back(lin(t, sujT - 0.4, sujT)) : 1 - prog(t, sueltaT, sueltaT + 0.35)) : 0);
  strap.position.y += 0.3 * prog(t, sueltaT, sueltaT + 0.4);
  // médico: siempre al pie de la camilla, adelante; primero atiende el brazo de ella y después se da vuelta a SU brazo
  let pd;
  const DXq = QX - 1.25, DZq = 0.62;
  if (!lying) {
    const DXm = QX - 0.45, DZ = 0.35, nod = win(t, ella2T - 0.3, c[7], 0.15);
    pd = { x: DXm, z: DZ, face: -0.55, look: V(QX - 1.3, 1.45 - 0.15 * nod * Math.abs(Math.sin(t * 9)), 0.3), handR: null, wR: 0, handL: null, wL: 0,
      ...moodAt(t, [[0, 'neutral'], [condT, 'worried'], [ella2T, 'sly']]) };
  } else {
    const own = t >= c[8] - 0.1 && t < sueltaT - 0.45;            // se ocupa de su propio brazo
    const back2her = t >= sueltaT - 0.45 && t < sueltaT + 0.35;   // vuelve a la correa
    const handL = V(DXq - 0.55, 1.03, DZq + 0.3), entry = V(DXq - 0.4, 1.03, DZq + 0.2);
    const toCoil = V(TRAY.x + 0.08, TRAY.y + 0.1, TRAY.z).sub(entry).normalize();
    const rub = Math.sin(t * 14);
    if (!own && t < c[8]) {
      pd = { x: DXq, z: DZq, face: 1.0, lean: 0.22, look: t < limT ? WRIST : look2cam(DXq, DZq), handR: WRIST.clone().add(V(-0.03 + 0.05 * rub * win(t, limT, c[8], 0.1), 0.07, 0.02)), wR: 1,
        handL: t < sujT + 0.3 ? WRIST.clone().add(V(-0.1, 0.04, 0.05)) : V(DXq + 0.1, 1.0, DZq + 0.3), wL: t < sujT + 0.3 ? 1 : 0.4,
        ...moodAt(t, [[0, 'neutral'], [limT, 'sly']]) };
      cotton.position.copy(WRIST).add(V(-0.03 + 0.05 * rub * win(t, limT, c[8], 0.1), 0.07, 0.04));
    } else if (own) {
      const pushing = t > meteT - 0.1;
      const handR = pushing ? entry.clone().addScaledVector(toCoil, 0.07 + 0.08 * (0.5 + 0.5 * Math.sin(t * 6.5))) : entry.clone().add(V(0.05, 0.1 - 0.06 * prog(t, propT - 0.2, propT + 0.2), 0.05));
      pd = { x: DXq, z: DZq, face: lerp(1.0, 0.35, prog(t, c[8] - 0.1, c[8] + 0.25)), look: t < propT + 0.4 ? entry : look2cam(DXq, DZq), handL, wL: 1, handR, wR: 1, lean: 0.05, ...moodAt(t, [[0, 'effort'], [venaT, 'sly']]) };
      scalpel.position.copy(handR).add(V(0.0, 0.03, 0.03)); scalpel.rotation.set(0, 0, 2.2);
      if (pushing) { hose.set([V(TRAY.x + 0.08, TRAY.y + 0.06, TRAY.z), V(TRAY.x + 0.3, TRAY.y + 0.28, TRAY.z - 0.1), handR.clone().add(V(-0.02, 0.06, 0.02)), entry]); hoseOn = true; }
    } else {
      pd = { x: DXq, z: DZq, face: back2her ? 1.0 : 0.3, lean: back2her ? 0.2 : 0, look: back2her ? WRIST : t < puntaT - 0.3 ? T.hn.clone() : entry,
        handL: V(DXq - 0.3, 1.0, DZq + 0.35), wL: 1, handR: back2her ? WRIST.clone().add(V(0.0, 0.08, 0.05)) : entry.clone().add(V(0.12, 0.08, 0.06)), wR: 1,
        ...moodAt(t, [[0, 'sly'], [sueltaT + 0.2, 'happy'], [c[10], 'worried']]) };
      const hl = V(DXq - 0.3, 1.0, DZq + 0.35);
      hose.set([hl.clone().add(V(0.0, -0.04, 0.0)), hl.clone().add(V(-0.05, -0.25, 0.05)), hl.clone().add(V(-0.02, -0.5, 0.0))]); hoseOn = true;
    }
  }
  P(doc, pd, t, 0.3); doc.head.getWorldPosition(T.hd);
  k.glyphAt(bangNurse, T.hn, 0.36, 0.2, popIn(t, sueltaT + 0.1, c[10] + 0.6), 0.1 * Math.sin(t * 8));
  k.glyphAt(q2Doc, T.hd, -0.38, 0.2, popIn(t, puntaT - 0.4, bajanT - 0.1), 0.15 * Math.sin(t * 6));
}

// --- AULA --------------------------------------------------------------------------
function poseAula(t) {
  const on = IN_AULA(t);
  plateA.visible = on; box.visible = on; tentA.visible = on; plaqueHeart.visible = true; plaqueUro.visible = true;
  if (!on) return;
  const SXs = AX + 0.5, SZ = -0.85;
  // la placa: en la mano del cirujano, vuela y cae sobre la mesa
  const throwU = prog(t, aplT, echanT - 0.1);
  const pa0 = V(SXs + 0.3, 1.3, SZ + 0.35), pa1 = V(AX + 0.2, LECT.y + 0.006, -0.25);
  plateA.position.copy(pa0).lerp(pa1, throwU); plateA.position.y += 0.35 * Math.sin(PI * throwU);
  plateA.rotation.set(-PI / 2 * throwU, 0, 0.3 * throwU + 4 * throwU * (1 - throwU));
  const point = t > echanT - 0.1;
  P(surgeon, { x: SXs, z: SZ, face: -0.3, look: point && t < cirT ? V(ADOOR.x, 1.5, 0) : point ? look2cam(SXs, SZ) : V(AX - 0.55, 1.4, 0.5),
    handR: t < echanT - 0.1 ? pa0.clone().add(V(0.0, 0.0, 0.05)) : null, wR: t < aplT ? 1 : 1 - prog(t, echanT - 0.3, echanT),
    handL: point ? V(SXs - 0.48, 1.5 + 0.04 * Math.sin(t * 5), SZ + 0.35) : null, wL: point ? back(lin(t, echanT - 0.1, echanT + 0.2)) : 0,
    y: hop(t, echanT - 0.1, 0.07), ...moodAt(t, [[0, 'neutral'], [aplT, 'angry'], [cirT, 'sly'], [circoT, 'happy']]) }, t, 2.2);
  surgeon.head.getWorldPosition(T.hs);
  // alumnos sentados que se ríen
  students.forEach((s, i) => { const x = AX + 1.12 + i * 0.5; const laugh = win(t, circoT - 0.1, c[14] + 0.4, 0.15);
    P(s, { x, z: -1.35, face: -0.35, look: t < circoT ? V(AX - 0.55, 1.3, 0.4) : V(x - 0.5, 1.2, 3), squash: 1 - 0.04 * laugh * Math.abs(Math.sin(t * 13 + i)),
      ...moodAt(t, [[0, 'neutral'], [circoT - 0.1, 'happy']]) }, t, 3 + i); s.head.getWorldPosition(i ? T.h2 : T.h1); });
  haha.forEach((m, i) => { const u = ((t - circoT) * 1.3 + i * 0.33) % 1; const hp = students[i].head.getWorldPosition(T.c); k.glyphAt(m, hp, 0.32, 0.2 + 0.25 * u, t > circoT - 0.1 && t < c[14] + 0.3 ? Math.sin(PI * u) : 0, 0.2 * (i % 2 ? 1 : -1)); });
  // la carpa de circo que aparece como globito
  const tk = popIn(t, circoT - 0.15, c[14] + 0.2);
  tentA.position.set(SXs + 0.42, 2.02 + 0.04 * Math.sin(t * 4), SZ + 0.3); tentA.rotation.y = 0.4 * Math.sin(t * 2); S(tentA, tk);
  // el médico: escucha, y después sale con la caja hacia la puerta
  const leave = lin(t, c[14] - 0.1, espT - 0.2);
  const x = lerp(AX - 0.55, ADOOR.x + 0.1, leave), z = lerp(0.45, -1.35, leave * leave);
  const walking = leave > 0 && leave < 1;
  const boxP = V(x, 0.98, z + 0.32);
  P(doc, { x, z, face: walking ? -PI / 2 + 0.35 : 0.65, walk: walking ? 1 : 0, phase: leave * 4,
    look: walking ? V(x - 1.2, 1.2, 2.6) : leave >= 1 ? V(ADOOR.x, 1.6, -1.7) : V(SXs, 1.45, SZ),
    handL: leave > 0 ? boxP.clone().add(V(-0.22, 0.02, 0)) : null, wL: leave > 0 ? 1 : 0, handR: leave > 0 ? boxP.clone().add(V(0.22, 0.02, 0)) : null, wR: leave > 0 ? 1 : 0,
    ...moodAt(t, [[0, 'worried'], [cor14T, 'neutral']]) }, t, 0.3);
  doc.head.getWorldPosition(T.hd); if (leave >= 1) doc.root.visible = false;
  box.visible = leave > 0 && leave < 1; box.position.copy(boxP); box.rotation.y = doc.root.rotation.y;
  // el cartel de la puerta cambia
  const sw = prog(t, espT - 0.3, espT);
  plaqueHeart.rotation.x = sw * PI / 2; plaqueUro.rotation.x = -(1 - sw) * PI / 2;
  k.glyphAt(bangSurg, T.hs, 0.38, 0.2, popIn(t, echanT, cirT), 0.1 * Math.sin(t * 8));
}

// --- PARED -------------------------------------------------------------------------
function posePared(t) {
  const on = IN_PARED(t);
  plug.visible = on; cableReel.g.visible = on; lightBulb.visible = on; bulbGlow.visible = on;
  if (!on) { cable.hide(); return; }
  const pv = lin(t, c[15] + 0.1, dirctT + 0.3);
  veinBoard.set(pv);
  const pc = lin(t, comoT + 0.2, otroT + 0.2);
  wallBoard.set(pc);
  // el médico señala la vena dibujada
  const MXp = PX - 3.15, MZ = 0.3;
  P(doc, { x: MXp, z: MZ, face: 0.55, look: t < venasT ? look2cam(MXp, MZ) : V(EAS.x, EAS.y, 0), handR: V(EAS.x - 0.5 + 0.3 * pv, EAS.y + 0.2 - 0.25 * pv, EAS.z + 0.15), wR: win(t, c[15], comoT + 0.5, 0.25),
    ...moodAt(t, [[0, 'happy'], [venasT, 'neutral'], [dirctT, 'happy']]) }, t, 0.3);
  doc.head.getWorldPosition(T.hd);
  // el electricista empuja el cable por el enchufe de la izquierda
  const AOUT = V(WALL.x - WW / 2 + PIPE[0][0] * WW, WALL.y + WH / 2 - PIPE[0][1] * WH - 0.08, WALL.z + 0.02);
  const EXp = PX - 0.12, EZ = 0.3, push = 0.5 + 0.5 * Math.sin(t * 7);
  const handA = AOUT.clone().add(V(-0.1 - 0.08 * push, 0.05, 0.12)), handB = handA.clone().add(V(-0.16, 0.0, 0.04));
  P(elec, { x: EXp, z: EZ, face: 1.0, crouch: 0.35, look: t < cableT ? AOUT : t < enchT ? look2cam(EXp, EZ, 1.2) : V(WALL.x + WW / 2 - 0.1, 0.6, 0), handR: handA, wR: t > comoT - 0.4 ? 1 : 0, handL: handB, wL: t > comoT - 0.4 ? 1 : 0,
    ...moodAt(t, [[0, 'effort'], [otroT, 'happy']]) }, t, 1.4);
  elec.head.getWorldPosition(T.he);
  cableReel.g.position.set(PX - 0.15, 0.02, 0.8); cableReel.set(t, 0.3 * pc);
  cable.set([V(PX - 0.15, 0.12, 0.8), V(PX - 0.25, 0.35, 0.6), handB.clone(), handA.clone(), AOUT.clone().add(V(0, 0, -0.01))]);
  // del otro lado sale el cable y prende la lamparita
  const BOUT = V(WALL.x - WW / 2 + PIPE[3][0] * WW, WALL.y + WH / 2 - PIPE[3][1] * WH - 0.08, WALL.z + 0.04);
  const lit = prog(t, otroT + 0.05, otroT + 0.3);
  plug.position.copy(BOUT).add(V(0, 0.0, 0.05 + 0.05 * (1 - lit))); plug.visible = pc > 0.97;
  lightBulb.position.set(BOUT.x - 0.05, 0.0, BOUT.z + 0.4); S(lightBulb, 1);
  bulbGlow.position.set(BOUT.x - 0.05, 0.12, BOUT.z + 0.5); bulbGlow.material.opacity = 0.55 * lit * (0.85 + 0.15 * Math.sin(t * 9));
}

// --- NOBEL -------------------------------------------------------------------------
function poseNobel(t) {
  const on = IN_NOBEL(t);
  journal.visible = on && t < c[17] - 0.1; tentN.visible = on;
  medals.forEach(m => { m.visible = false; });
  if (!on) return;
  monitor.set((t * 0.35) % 1);
  const stage = t >= c[17] - 0.1;
  if (!stage) {
    // los dos médicos leen la revista
    const x1 = RD.x - 0.45, x2 = RD.x + 0.4, z = 0.25;
    journal.position.set(RD.x, 1.22 + 0.02 * Math.sin(t * 2), z + 0.4); journal.rotation.set(-0.35, 0, 0.05 * Math.sin(t * 1.5));
    P(med1, { x: x1, z, face: 0.25, look: t < usanT ? journal.position : look2cam(x1, z), handR: journal.position.clone().add(V(-0.15, -0.05, -0.02)), wR: 1, ...moodAt(t, [[0, 'surprised'], [usanT, 'happy']]) }, t, 4);
    P(med2, { x: x2, z, face: -0.25, look: t < usanT ? journal.position : V(MON.x, MON.y, 0), handL: journal.position.clone().add(V(0.15, -0.05, -0.02)), wL: 1, ...moodAt(t, [[0, 'neutral'], [leenT, 'surprised'], [usanT, 'happy']]) }, t, 5);
  } else {
    // el escenario: los tres con medalla; él levanta la suya con el brazo extendido
    const ox = NX + 1.3, z = 0.2;
    const lift = prog(t, termT - 0.2, termT + 0.35);
    P(med1, { x: ox - 1.15, y: 0.18, z: z - 0.1, face: 0.35, look: t < nob18T ? look2cam(ox - 1.15, z) : V(ox, 1.8, z), ...moodAt(t, [[0, 'happy']]) }, t, 4);
    P(med2, { x: ox + 1.15, y: 0.18, z: z - 0.1, face: -0.35, look: t < nob18T ? look2cam(ox + 1.15, z) : V(ox, 1.8, z), ...moodAt(t, [[0, 'happy']]) }, t, 5);
    const handL = V(ox - 0.22 - 0.12 * lift, 1.08 + 0.72 * lift + 0.02 * Math.sin(t * 4), z + 0.25);
    P(docOld, { x: ox, y: 0.18 + hop(t, nob18T - 0.1, 0.08), z, face: 0.15, look: t < c[18] ? look2cam(ox, z) : t < termT ? V(ox + 0.6, 1.1, -0.9) : look2cam(ox, z), handL, wL: t > c[18] ? 1 : 0,
      ...moodAt(t, [[0, 'happy'], [c[18], 'sly'], [nob18T - 0.1, 'happy']]) }, t, 0.6);
    docOld.head.getWorldPosition(T.ho);
    const mk = back(lin(t, nobelT - 0.15, nobelT + 0.15));
    [[med1, 0], [med2, 1], [docOld, 2]].forEach(([tn, i]) => { const m = medals[i]; m.visible = mk > 0.02;
      if (i === 2 && t > c[18]) { m.position.copy(handL).add(V(0, 0.05, 0.05)); m.scale.setScalar(1.25); m.rotation.z = 0.2 * Math.sin(t * 6); }
      else { tn.root.localToWorld(m.position.set(0, 0.98, 0.24)); m.rotation.y = tn.root.rotation.y; m.scale.setScalar(Math.max(mk, 0.001)); m.rotation.z = 0; } });
    // la carpa de circo detrás: aparece y se desinfla al final
    const tk = popIn(t, c[18] - 0.1, END + 2), defl = prog(t, termT, nob18T + 0.2);
    tentN.position.set(ox + 0.5, 0.18, z - 0.35); tentN.scale.set(Math.max(tk, 0.001) * (1 + 0.25 * defl), Math.max(tk * (1 - 0.82 * defl) + 0.04 * defl * Math.sin(t * 20), 0.001), Math.max(tk, 0.001) * (1 + 0.25 * defl));
    tentN.rotation.z = 0.15 * defl * Math.sin(t * 9);
    sparks.forEach((m, i) => { const kk = popIn(t, nobelT, END + 1) * (0.6 + 0.4 * Math.sin(t * 12 + i)); k.glyphAt(m, handL, [-0.2, 0.2, -0.2, 0.2][i], [0.2, 0.15, -0.05, -0.1][i], t > c[18] ? Math.max(kk, 0) : 0, t * 2 + i); });
  }
}

// ---------- cámara ----------
const Sh = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const DOLLY0 = Sh(0, [RX - 1.2, 1.75, 5.4], [RX + 0.25, 1.15, 0]);
const shots = [
  DOLLY0,                                                                     // viaja desde el cuadro 0 (ver k.run)
  Sh(vena0T - 0.1, [RX - 0.75, 1.5, 4.2], [RX - 0.45, 1.1, 0.3]),
  Sh(empT + 0.1, [SCR.x + 0.15, 1.45, 2.6], [SCR.x + 0.1, 1.38, SCR.z]),
  Sh(c[1], [RX + 0.15, 1.5, 3.8], [RX + 0.0, 1.3, 0.12]),
  Sh(permT - 0.15, [DOOR.x, 1.62, 0.2], [DOOR.x, 1.6, -1.97]),
  Sh(c[2], [DX + 0.05, 1.5, 5.0], [DX + 0.05, 1.2, 0], { cut: true }),
  Sh(niegaT - 0.05, [DX + 0.4, 1.6, 1.55], [DX + 0.45, 1.5, -0.8]),
  Sh(pacT - 0.2, [DX + 0.05, 1.5, 2.9], [DX + 0.05, 1.2, -0.2]),
  Sh(prohT - 0.3, [DX + 0.28, 1.45, 0.75], [DX + 0.27, 0.82, -0.12]),
  Sh(c[3], [DX - 0.5, 1.5, 4.2], [DX - 0.5, 1.35, 0.1]),
  Sh(vivaT - 0.4, [DX - 0.35, 1.5, 4.0], [DX - 0.35, 1.35, 0.6]),
  Sh(c[4], [DX - 0.45, 1.4, 3.9], [DX - 0.5, 1.2, 0.65]),
  Sh(c[5], [CAB.x + 0.55, 1.45, 5.0], [CAB.x + 0.55, 1.1, -0.3], { cut: true }),
  Sh(cuidaT - 0.1, [CAB.x + 0.05, 1.05, 0.9], [CAB.x, 0.98, CAB.z]),
  Sh(enfT - 0.15, [QX - 1.3, 1.5, 2.9], [QX - 1.3, 1.38, 0.1]),
  Sh(c[6], [QX - 0.88, 1.5, 4.4], [QX - 0.88, 1.2, 0.2]),
  Sh(condT - 0.1, [QX - 1.5, 1.4, 2.9], [QX - 1.5, 1.2, 0.1]),
  Sh(ella2T - 0.1, [QX - 0.45, 1.5, 3.3], [QX - 0.45, 1.35, 0.35]),
  Sh(c[7], [QX - 0.45, 1.85, 6.4], [QX - 0.45, 1.0, 0]),
  Sh(sujT - 0.2, [WRIST.x + 0.1, 1.35, 1.5], [WRIST.x, 0.95, WRIST.z]),
  Sh(limT - 0.15, [QX - 0.9, 1.6, 4.5], [QX - 0.9, 1.2, 0.3]),
  Sh(c[8] - 0.55, [QX + 0.25, 1.55, 2.5], [QX + 0.27, 1.32, 0]),
  Sh(c[8], [QX - 0.5, 1.7, 6.4], [QX - 0.5, 1.05, 0.3]),
  Sh(propT - 0.1, [QX - 1.3, 1.35, 3.0], [QX - 1.3, 1.15, 0.8]),
  Sh(meteT - 0.05, [QX - 1.45, 1.4, 3.3], [QX - 1.5, 1.0, 0.95]),
  Sh(venaT + 0.3, [QX - 0.5, 1.75, 6.4], [QX - 0.5, 1.05, 0.3]),
  Sh(sueltaT + 0.15, [QX - 0.05, 1.6, 3.3], [QX - 0.05, 1.25, 0.2]),
  Sh(c[10], [QX - 1.15, 1.45, 3.5], [QX - 1.2, 1.25, 0.6]),
  Sh(bajanT - 0.12, [RX - 3.55, 1.95, 6.2], [RX - 3.55, 1.3, 0], { cut: true }),
  Sh(frenteT - 0.35, [RX + 0.1, 1.65, 6.0], [RX + 0.1, 1.2, 0]),
  Sh(sigueT - 0.1, [SCR.x + 0.25, 1.45, 2.6], [SCR.x + 0.25, 1.4, SCR.z]),
  Sh(sesT - 0.25, [RUL.x - 0.15, 1.6, 1.6], [RUL.x - 0.2, 1.5, SCR.z]),
  Sh(c[12], [RX + 0.3, 1.65, 5.8], [RX + 0.4, 1.3, -0.4]),
  Sh(placaT - 0.1, [NEG.x, 1.72, 0.3], [NEG.x, 1.7, -1.96]),
  Sh(cor12T - 0.15, [NEG.x - 0.05, 1.62, -0.75], [NEG.x - 0.05, 1.62, -1.96]),
  Sh(c[13], [AX - 0.05, 1.55, 5.4], [AX - 0.05, 1.2, -0.3], { cut: true }),
  Sh(echanT - 0.15, [AX + 0.1, 1.55, 4.2], [AX + 0.1, 1.25, -0.3]),
  Sh(cirT - 0.1, [AX + 0.5, 1.75, 2.4], [AX + 0.5, 1.6, -0.8]),
  Sh(circoT - 0.35, [AX + 0.75, 1.75, 4.6], [AX + 0.75, 1.45, -0.7]),
  Sh(c[14], [AX - 0.55, 1.45, 3.5], [AX - 0.55, 1.15, 0.3]),
  Sh(espT - 0.55, [ADOOR.x + 0.3, 1.5, 3.8], [ADOOR.x + 0.3, 1.25, -1.0], { glide: true }),
  Sh(espT - 0.2, [ADOOR.x, 1.62, 0.7], [ADOOR.x, 1.55, -1.73]),
  Sh(c[15], [EAS.x - 0.45, 1.55, 4.6], [EAS.x - 0.45, 1.25, -0.2], { cut: true }),
  Sh(venasT - 0.1, [EAS.x, 1.4, 2.4], [EAS.x, 1.35, EAS.z]),
  Sh(dirctT - 0.15, [EAS.x + 0.08, 1.28, 1.1], [EAS.x + 0.08, 1.25, EAS.z]),
  Sh(comoT - 0.1, [PX + 0.45, 1.45, 6.0], [PX + 0.45, 1.0, -0.2]),
  Sh(canoT - 0.1, [PX + 0.35, 1.3, 5.2], [PX + 0.35, 0.95, WALL.z]),
  Sh(cableT - 0.1, [PX + 0.05, 1.05, 2.7], [PX + 0.1, 0.65, 0.0]),
  Sh(enchT - 0.1, [WALL.x + 0.6, 0.85, 1.5], [WALL.x + 0.62, 0.5, WALL.z]),
  Sh(c[16], [RD.x, 1.5, 3.9], [RD.x, 1.25, 0], { cut: true }),
  Sh(leenT, [RD.x, 1.4, 3.1], [RD.x, 1.3, 0.3]),
  Sh(usanT - 0.1, [MON.x - 0.4, 1.45, 2.9], [MON.x - 0.5, 1.25, -0.3]),
  Sh(enfermosT - 0.05, [MON.x, 1.38, 1.0], [MON.x, 1.35, MON.z]),
  Sh(c[17] - 0.1, [NX + 1.3, 1.8, 7.8], [NX + 1.3, 1.2, 0]),
  Sh(compT, [NX + 1.3, 1.6, 3.1], [NX + 1.3, 1.45, 0.2]),
  Sh(nobelT - 0.15, [NX + 1.3, 1.65, 3.6], [NX + 1.3, 1.3, 0.2]),
  Sh(c[18], [NX + 1.4, 1.5, 3.5], [NX + 1.4, 1.1, 0.1]),
  Sh(termT - 0.1, [NX + 1.3, 1.65, 3.7], [NX + 1.3, 1.35, 0.1]),
];
k.shots(shots);

// ---------- carteles (2 grandes, ninguno antes de 2,5 s) ----------
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
tag({ text: 'Director', at: () => T.hb, off: [-170, -250], from: dirT + 0.1, to: niegaT + 0.9 });
tag({ text: 'Enfermera', at: () => T.hn, off: [230, -360], from: enfT, to: c[6] + 0.3 });
tag({ text: 'Cirujano famoso', at: () => T.hs, off: [-60, -260], from: cirT, to: circoT - 0.4 });
multi(tag({ text: 'ALEMANIA, 1929', big: true, off: [540, 330], from: placaT, to: c[13] - 0.1 }), 80);
multi(tag({ text: 'NOBEL 1956', big: true, off: [540, 330], from: nobelT - 0.1, to: END + 1 }), 96);

// ---------- sonidos ----------
sfx(brazoT, 'tap', 0.35); sfx(corT - 0.02, 'riser_to', 0.6); sfx(corT, 'pop', 0.5);
sfx(niegaT, 'tap', 0.4); sfx(prohT - 0.02, 'thud', 0.8);
sfx(cuidaT, 'clang', 0.35); sfx(sujT, 'tap', 0.5);
sfx(c[8] - 0.02, 'riser_to', 0.9); sfx(c[8], 'boom', 0.45);
sfx(meteT + 0.1, 'hiss', 0.3); sfx(sueltaT + 0.05, 'pop', 0.6);
sfx(c[12] - 0.02, 'riser_to', 0.9); sfx(cor12T, 'boom', 0.5);
sfx(echanT - 0.05, 'thud', 0.7); sfx(circoT, 'pop', 0.6);
sfx(espT - 0.15, 'clang', 0.35);
sfx(otroT + 0.1, 'pop', 0.6);
sfx(nobelT, 'boom', 0.4); sfx(termT + 0.1, 'puff', 0.7);

k.follow(t => T.hd);
k.run(t => {
  // la toma del cuadro 0: la cámara ya viaja (sin arranque desde el reposo)
  const u = 1 - (1 - Math.min(t, vena0T) / Math.max(vena0T, 0.5)) ** 2;
  DOLLY0.pos[0] = RX - 1.6 + 2.4 * u; DOLLY0.pos[1] = 1.85 - 0.35 * u; DOLLY0.pos[2] = 5.6 - 0.8 * u;
  DOLLY0.look[0] = RX + 0.25 + 0.2 * u;
  hideAll(); hoseOn = false;
  poseRayos(t); poseDesp(t); poseQuiro(t); poseAula(t); posePared(t); poseNobel(t);
  if (!hoseOn) hose.hide();
});
