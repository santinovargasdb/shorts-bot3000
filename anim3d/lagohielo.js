// "Midieron el HIELO del lago… y los camiones se hundían igual" (historia, lote 5) — pasado al look nuevo (23-dic).
// Camino de la Vida, lago Ladoga, 1941-42. Look fondo 3D + personajes 2D (lib/look2d.js).
// Coordenadas de Blender: x derecha, y hacia el fondo, z arriba. Decorados lado a lado en x:
//   LAGO (0): el camino de hielo hacia el horizonte (montículos de nieve, postes del teléfono, convoy lejano, la orilla con
//             pinos). Cuadro 0 y loop: el camión verde con harina; después, el cartel de velocidad, los banderines de
//             distancia, la fila de camiones, el controlador y las garitas.
//   PUESTO (70): el puesto de control sobre el hielo (casilla de madera con estufa, bandera, cajones, barriles, bolsas);
//             el oficial (gris militar) le grita al chofer (verde), que perfora el hielo y mide.
//   PRUEBA (140): el aparato en un trípode al costado del camino; pasan los camiones 10, 20, 30 y el 35, que se hunde.
//   LABORATORIO (210): interior helado: pizarrón, estufa, biblioteca, la ventana con la ciudad a oscuras.
//   CIUDAD (280): la calle de la panadería con ventanas encintadas; la fila con bolsas vacías; la pila de harina y el
//             camión que se lleva gente.
//   CORTE (350): el lago cortado de costado: el camión arriba, el hielo que se dobla y la ola de abajo.
//   PLAZA (420): la plaza nevada con el columpio (la analogía).
// Hambruna real: sin cuerpos ni humor sobre los civiles; los camiones que se hunden van sin gente a la vista.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, relleno, back, popIn, hop, settle, vivo, camina, habla, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';
import { kitCiudad } from '/lib/look2d_ciudad.js';

const k = await montar('lagohielo', { niebla: [[0.86, 0.90, 0.97], 0.0042], sol: { rx: -50, rz: 196, energia: 7.2, color: [1.0, 0.95, 0.88] } });
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, personaje, en } = L;
const azar = rng(41), entre = (a, b) => a + (b - a) * azar(), de = l => l[Math.floor(azar() * l.length)];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const XL = 0, XP = 70, XT = 140, XB = 210, XC = 280, XS = 350, XQ = 420;

// ---------- tiempos ----------
const hundT = at('hundian'), gruesoT = at('grueso');
const hambreT = at('hambre', c[1]);
const enojaT = at('enoja', c[2]), manejanT = at('manejan', c[2]), carganT = at('cargan', c[2]);
const midT = at('median', c[3]), aguantT = at('aguantaba', c[3]), camion3T = at('camion', c[3]);
const fisT = at('fisicos', c[4]), sitT = at('sitiada', c[4]);
const estT = at('estudiante', c[5]), aparT = at('aparato', c[5]), dibT = at('dibuja', c[5]), doblaT = at('dobla', c[5]);
const ponenT = at('ponen', c[6]), pasarT = at('pasar', c[6]), distT = at('distintas', c[6]);
const papelT = at('papel', c[7]), noesT = at('no', papelT);
const rayaT = at('raya', c[8]), cadaT = at('cada', c[8]), altoT = at('alto', c[8]);
const treintaT = at('treinta', c[9]), camion9T = at('camion', c[9]), fondoT = at('fondo', c[9]);
const reglasT = at('reglas', c[10]), distanciaT = at('distancia', c[10]);
const puestosT = at('puestos', c[11]), controlT = at('controladores', c[11]), vigilanT = at('vigilan', c[11]);
const hundeT = at('hunde', c[12]), abajoT = at('abajo', c[12]), ola12T = at('ola', abajoT);
const rapidoT = at('rapido', c[13]), empujaT = at('empuja', c[13]), creceT = at('crece', c[13]), romperT = at('romper', c[13]);
const columpioT = at('columpio', c[14]), empuja14T = at('empuja', c[14]), sube14T = at('sube', c[14]);
const invT = at('invierno', c[15]), toneladasT = at('toneladas', c[15]), salieronT = at('salieron', c[15]);
const pesoFT = at('peso', c[16]), eraT = at('era', pesoFT);
const LOOP = eraT - 0.05;
const ROMPE0 = 2.72;                                       // el hielo del gancho se parte (en "hundían")
const ROMPE35 = 34.8;                                      // el del 35

// ---------- materiales ----------
function lienzo(w, h, pintar) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; pintar(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const r0 = rng(7);
const texHielo = lienzo(1024, 1024, (g, W, H) => {
  g.fillStyle = '#cfe2ee'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 120; i++) { g.fillStyle = r0() < 0.5 ? 'rgba(178,208,226,0.55)' : 'rgba(240,247,252,0.7)'; g.beginPath(); g.ellipse(r0() * W, r0() * H, 40 + r0() * 160, 10 + r0() * 40, r0() * 0.5, 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(r0() * W, r0() * H, 15 + r0() * 70, 6 + r0() * 20, r0() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(120,160,190,0.65)'; g.lineWidth = 2.5;
  for (let i = 0; i < 26; i++) { let x = r0() * W, y = r0() * H; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (r0() - 0.5) * 130; y += (r0() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); } });
const texNieve = lienzo(512, 512, (g, W, H) => {
  g.fillStyle = '#eef3f8'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { g.fillStyle = r0() < 0.6 ? 'rgba(200,214,230,0.45)' : 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(r0() * W, r0() * H, 10 + r0() * 50, 5 + r0() * 18, r0() * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(160,175,195,0.5)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r0() * W, r0() * H, 4, 7, r0() * 3, 0, 7); g.fill(); } });
const texHuella = lienzo(256, 512, (g, W, H) => {                    // nieve pisada del camino, con huellas de ruedas
  g.fillStyle = '#c9d2dc'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { g.fillStyle = r0() < 0.5 ? 'rgba(170,180,192,0.6)' : 'rgba(235,240,246,0.7)'; g.beginPath(); g.ellipse(r0() * W, r0() * H, 8 + r0() * 30, 14 + r0() * 40, 0, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(130,138,150,0.35)'; for (const x of [0.2, 0.33, 0.67, 0.8]) g.fillRect(x * W - 9, 0, 18, H);
  g.fillStyle = 'rgba(95,100,110,0.18)'; for (const x of [0.2, 0.33, 0.67, 0.8]) for (let y = 0; y < H; y += 22) g.fillRect(x * W - 9, y, 18, 6); });
const matTex = (tex, escala, color = [1, 1, 1], rug = 0.75) => { const m = new THREE.MeshStandardMaterial({ map: tex, roughness: rug, metalness: 0 }); m.color.setRGB(...color); m.userData.escala = escala; return m; };
const hielo = matTex(texHielo, 0.09, [0.95, 0.98, 1.0], 0.55), nieve = matTex(texNieve, 0.22, [0.92, 0.94, 0.98], 0.95), camino = matTex(texHuella, 0.14, [1, 1, 1], 0.9);
const [tablas, revoque, ladrillo, adoquin, chapa] = await Promise.all([L.pbr('brown_planks_05', 0.8), L.pbr('beige_wall_001', 0.4), L.pbr('brick_wall_001', 0.5),
  L.pbr('cobblestone_01', 0.9, [0.75, 0.78, 0.84]), L.pbr('corrugated_iron', 0.5, [0.7, 0.72, 0.75])]);
const pintada = col => { const m = revoque.clone(); m.color.setRGB(...col); return m; };
const blancoN = toon([0.95, 0.97, 1.0], 0.84), negro = toon([0.08, 0.08, 0.10], 0.7), gris = toon([0.55, 0.57, 0.60], 0.7), crema = toon([0.94, 0.89, 0.76], 0.8);
const rojo = toon([0.82, 0.12, 0.10], 0.72), madera = liso([0.35, 0.20, 0.10], 0.6), maderaC = liso([0.62, 0.42, 0.24], 0.6), metal = liso([0.5, 0.52, 0.55], 0.35);
const verdeOsc = toon([0.10, 0.25, 0.15], 0.7), tronco = toon([0.30, 0.20, 0.13], 0.6), aguaM = liso([0.04, 0.12, 0.20], 0.1, [0.05, 0.18, 0.30], 0.2);
const vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25), faroM = liso([1, 0.95, 0.7], 0.3, [1, 0.9, 0.6], 1.2);
await L.cargarPiezas();
const R = await relleno(L, ['calle', 'casa', 'oficina', 'negocio', 'taller'], 13);
await L.cargarObjetos(['modular_electricity_poles', 'old_military_crate', 'wooden_barrels_01']);
const I = kitInterior(L, R), K = I.K || 1.25;
const C = kitCiudad(L, null, 9);
const { figura, ver, bolaTex, manoMundo } = efectos(L);
const { arbol, mecer } = decorado(L, {}, 5);
const rotulo = (txt, alto, color, x, y, z, ancho, familia = 'cartel', rz = 0) => { const t = texto(txt, alto, color, { ancho, familia }); t.position.set(x, y, z); t.rotation.z = rz; return t; };
/** Cartel pintado (canvas) parado que mira a -y. */
function panel(w, h, loc, pintar, padre = null, px = 256) {
  const t = lienzo(Math.round(px * w / h), px, pintar); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }));
  m.position.set(...loc); m.receiveShadow = true; (padre || destinoActual).add(m); return m;
}
let destinoActual = mundo;
const enG = g => { destinoActual = g || mundo; return en(g); };
const grupos = [];
const decor = X => { const g = enG(new THREE.Group()); mundo.add(g); grupos.push([X, g]); return g; };

// ---------- piezas que se repiten ----------
/** Montículo de nieve (bola deformada, achatada). */
function monton(x, y, r, alto = 0.5, padre = destinoActual) {
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, f = entre(0, 9);
  for (let j = 0; j < p.count; j++) { const v = new THREE.Vector3().fromBufferAttribute(p, j); v.multiplyScalar(1 + 0.14 * Math.sin(v.x * 3.1 + f) * Math.cos(v.y * 2.3 + f)); p.setXYZ(j, v.x, v.y, v.z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, blancoN); m.scale.set(r, r * entre(0.7, 1.0), alto); m.position.set(x, y, 0); m.castShadow = m.receiveShadow = true; padre.add(m); return m;
}
/** Pino nevado. */
function pino(x, y, h, padre = destinoActual) {
  cil(0.14 * h / 5, h * 0.3, [x, y, h * 0.15], tronco, 8, padre);
  for (let i = 0; i < 3; i++) { const r = h * (0.32 - i * 0.08), z = h * (0.3 + i * 0.22);
    const cono = new THREE.Mesh(new THREE.ConeGeometry(r, h * 0.38, 9).rotateX(Math.PI / 2), verdeOsc); cono.position.set(x, y, z + h * 0.19); cono.castShadow = true; padre.add(cono);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, h * 0.16, 9).rotateX(Math.PI / 2), blancoN); cap.position.set(x, y, z + h * 0.32); padre.add(cap); }
}
/** Camión GAZ de caricatura: el frente mira a -y; origen en el piso, en el centro. */
const COL_CAM = [[0.24, 0.42, 0.20], [0.30, 0.40, 0.22], [0.22, 0.36, 0.26]];
function camion({ color = COL_CAM[0], num = null, carga = 'bolsas', escala = 1.3 } = {}) {
  const g = new THREE.Group(), cuerpo = new THREE.Group(); destinoActual.add(g); g.add(cuerpo); g.scale.setScalar(escala);
  const pint = toon(color, 0.7), osc = toon(color.map(v => v * 0.6), 0.7);
  const P = (s, l, m, r) => caja(s, l, m, r || [0, 0, 0], cuerpo);
  P([1.7, 5.0, 0.2], [0, 0.2, 0.55], negro);
  P([1.2, 1.15, 0.72], [0, -1.95, 1.02], pint); P([1.24, 0.9, 0.05], [0, -1.95, 1.4], osc);
  P([0.92, 0.06, 0.62], [0, -2.55, 1.0], negro); for (let i = 0; i < 6; i++) P([0.05, 0.08, 0.56], [-0.38 + i * 0.152, -2.58, 1.0], gris);
  for (const s of [-1, 1]) { P([0.42, 1.25, 0.1], [s * 0.82, -1.85, 0.86], osc, [rad(s * 12), 0, 0]); P([0.42, 0.1, 0.4], [s * 0.82, -2.45, 0.68], osc);
    const f = cil(0.12, 0.1, [s * 0.58, -2.62, 1.28], faroM, 14, cuerpo); f.rotation.x = Math.PI / 2; const a = cil(0.14, 0.08, [s * 0.58, -2.6, 1.28], negro, 14, cuerpo); a.rotation.x = Math.PI / 2; }
  P([1.9, 0.14, 0.14], [0, -2.62, 0.62], negro);
  P([1.7, 1.2, 1.15], [0, -0.85, 1.55], pint); P([1.82, 1.32, 0.09], [0, -0.85, 2.17], osc); P([1.6, 1.15, 0.06], [0, -0.85, 2.24], blancoN);
  P([1.42, 0.05, 0.55], [0, -1.47, 1.82], vidrio); P([0.05, 0.06, 0.58], [0, -1.5, 1.82], osc);
  for (const s of [-1, 1]) { P([0.05, 0.72, 0.45], [s * 0.86, -0.82, 1.85], vidrio); P([0.03, 0.9, 0.9], [s * 0.86, -0.82, 1.38], osc);
    if (num) { P([0.03, 0.62, 0.42], [s * 0.88, -0.78, 1.32], toon([0.97, 0.97, 0.94], 0.85));
      const t = texto(num, 0.3, '#141020', { ancho: 0.5, padre: cuerpo }); t.position.set(s * 0.9, -0.78, 1.32); t.rotation.z = rad(s * 90); } }
  if (num) { P([0.6, 0.04, 0.34], [0, -2.6, 1.55], toon([0.97, 0.97, 0.94], 0.85)); const t = texto(num, 0.22, '#141020', { ancho: 0.5, padre: cuerpo }); t.position.set(0, -2.63, 1.55); }
  P([1.95, 3.0, 0.1], [0, 0.95, 1.0], madera);
  for (const s of [-1, 1]) { P([0.08, 3.0, 0.52], [s * 0.96, 0.95, 1.3], maderaC); P([0.09, 3.0, 0.05], [s * 0.965, 0.95, 1.3], madera); }
  P([1.95, 0.08, 0.6], [0, -0.52, 1.34], maderaC); P([1.95, 0.08, 0.52], [0, 2.43, 1.3], maderaC); P([1.97, 0.09, 0.05], [0, 2.44, 1.3], madera);
  for (const s of [-1, 1]) P([0.22, 0.04, 0.12], [s * 0.7, 2.48, 0.85], rojo);
  if (carga === 'bolsas') { for (const [x, y, z] of [[-0.45, 0.05, 1.22], [0.45, 0.05, 1.22], [-0.45, 0.75, 1.22], [0.45, 0.75, 1.22], [-0.45, 1.45, 1.22], [0.45, 1.45, 1.22], [-0.45, 2.1, 1.22], [0.45, 2.1, 1.22], [0, 0.4, 1.52], [0, 1.1, 1.52], [0, 1.8, 1.52]]) {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.42, 4, 10).rotateZ(Math.PI / 2), crema); b.scale.set(1, 1.15, 0.85); b.position.set(x, y, z); b.castShadow = true; cuerpo.add(b); } }
  const ruedas = [];
  for (const y of [-1.95, 1.45]) for (const s of [-1, 1]) { const w = cil(0.43, 0.3, [s * 0.86, y, 0.43], negro, 18, cuerpo); w.rotation.y = Math.PI / 2;
    const h = cil(0.2, 0.32, [0, 0, 0], gris, 12, w); const d = caja([0.12, 0.05, 0.34], [0.12, 0, 0], toon([0.85, 0.2, 0.15], 0.7), [0, 0, 0], w); ruedas.push(w); }
  return { g, cuerpo, ruedas,
    set(x, y, { dip = 0, sink = 0, rot = 0, rueda = null } = {}) { g.position.set(x, y, -sink); g.rotation.z = rot; cuerpo.rotation.x = dip;
      const rr = (rueda ?? -y) / 0.43; ruedas.forEach(w => w.rotation.set(rr, Math.PI / 2, 0)); } };
}
/** Hielo con un agujero que se parte: losa gruesa extruida + placas que tapan el agujero hasta que se rompe. */
const ESP = 0.7;   // espesor del hielo
function losaConAgujero(x0, x1, y0, y1, hx, hy, R, padre) {
  const n = 9, pts = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = R * (0.82 + 0.3 * azar()); return [hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.85]; });
  const sh = new THREE.Shape(); sh.moveTo(x0, y0); sh.lineTo(x1, y0); sh.lineTo(x1, y1); sh.lineTo(x0, y1); sh.lineTo(x0, y0);
  const hole = new THREE.Path(); hole.moveTo(...pts[0]); pts.slice(1).forEach(p => hole.lineTo(...p)); hole.lineTo(...pts[0]); sh.holes.push(hole);
  const ext = (s, d) => { const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.09, uv.getY(i) * 0.09); return geo; };
  const losa = new THREE.Mesh(ext(sh, ESP), [hielo, toon([0.62, 0.82, 0.92], 0.8)]); losa.receiveShadow = true; padre.add(losa);
  const agua = cil(R * 1.2, 0.04, [hx, hy, -0.32], aguaM, 24, padre); agua.scale.y = 0.85; agua.castShadow = false;
  // placas: abanico desde el centro
  const placas = pts.map((p, i) => { const q = pts[(i + 1) % n], s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(p[0] - hx, p[1] - hy); s.lineTo(q[0] - hx, q[1] - hy); s.lineTo(0, 0);
    const piv = new THREE.Group(); piv.position.set(hx, hy, 0); padre.add(piv); const m = new THREE.Mesh(ext(s, 0.35), [hielo, toon([0.62, 0.82, 0.92], 0.8)]); m.castShadow = m.receiveShadow = true; piv.add(m);
    return { piv, m, a: Math.atan2((p[1] + q[1]) / 2 - hy, (p[0] + q[0]) / 2 - hx), f: azar() }; });
  // grietas que corren desde el agujero
  const lineaM = plano([0.25, 0.38, 0.5]), grietas = [];
  for (let i = 0; i < 8; i++) { let a = i / 8 * Math.PI * 2 + azar() * 0.4, x = hx, y = hy; for (let j = 0; j < 5; j++) { const l = R * (0.45 + 0.35 * azar()); a += (azar() - 0.5) * 0.8;
      const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l, m = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(nx - x, ny - y) + 0.04, 0.05 - j * 0.006, 0.01), lineaM);
      m.position.set((x + nx) / 2, (y + ny) / 2, 0.006); m.rotation.z = Math.atan2(ny - y, nx - x); padre.add(m); grietas.push([m, j / 5]); x = nx; y = ny; } }
  return { agua, set(t, tR, tg0) {
    const kr = clamp01((t - tR) / 1.6), kg = clamp01((t - tg0) / (tR - tg0 + 0.2));
    grietas.forEach(([m, f]) => { m.visible = kg > f + 0.02; });
    placas.forEach(({ piv, m, a, f }) => { const u = kr; piv.rotation.set(0, 0, 0);
      m.position.set(0, 0, -0.9 * u * u * (0.6 + f)); m.rotation.set(Math.sin(a) * 0.9 * u * (0.5 + f), -Math.cos(a) * 0.9 * u * (0.5 + f), 0); m.visible = u < 0.98; });
  } };
}
/** Garita de control: casilla de madera con techo nevado y banderín. */
function garita(x, y, padre = destinoActual) {
  const g = new THREE.Group(); g.position.set(x, y, 0); padre.add(g);
  caja([1.5, 1.4, 2.4], [0, 0, 1.2], tablas, [0, 0, 0], g); caja([1.8, 1.7, 0.14], [0, 0, 2.47], madera, [0, 0, 0], g); caja([1.7, 1.6, 0.14], [0, 0, 2.6], blancoN, [0, 0, 0], g);
  caja([0.7, 0.05, 0.6], [0, -0.72, 1.6], vidrio, [0, 0, 0], g); caja([0.86, 0.06, 0.08], [0, -0.73, 1.26], madera, [0, 0, 0], g);
  cil(0.03, 1.4, [0.8, -0.6, 3.1], madera, 6, g); const b = caja([0.5, 0.02, 0.32], [1.05, -0.6, 3.6], rojo, [0, 0, 0], g);
  monton(-0.9, 0.2, 0.6, 0.35, g); monton(0.9, 0.5, 0.5, 0.3, g);
  return { g, b };
}
// aparato que dibuja: caja con engranajes, rodillos y papel; la raya se dibuja con segmentos
function registrador(padre, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); padre.add(g);
  caja([0.95, 0.45, 0.62], [0, 0, 0.31], toon([0.36, 0.40, 0.45], 0.7), [0, 0, 0], g); caja([1.0, 0.5, 0.05], [0, 0, 0.64], toon([0.2, 0.22, 0.26], 0.7), [0, 0, 0], g);
  caja([0.64, 0.02, 0.44], [0.1, -0.235, 0.33], toon([1.0, 0.99, 0.94], 0.95), [0, 0, 0], g);
  for (let i = 1; i < 8; i++) caja([0.004, 0.02, 0.44], [0.1 - 0.32 + i * 0.08, -0.24, 0.33], toon([0.75, 0.82, 0.9], 0.9), [0, 0, 0], g);
  for (let j = 1; j < 5; j++) caja([0.64, 0.02, 0.004], [0.1, -0.24, 0.11 + j * 0.088], toon([0.75, 0.82, 0.9], 0.9), [0, 0, 0], g);
  for (const zz of [0.08, 0.58]) { const r = cil(0.04, 0.7, [0.1, -0.24, zz], gris, 10, g); r.rotation.y = Math.PI / 2; }
  const ruedas = [[-0.34, 0.45, 0.085, [0.80, 0.82, 0.86]], [-0.34, 0.2, 0.07, [0.85, 0.65, 0.25]]].map(([gx, gz, r, col]) => {
    const w = new THREE.Group(); w.position.set(gx, -0.24, gz); g.add(w); const d = cil(r, 0.03, [0, 0, 0], toon(col, 0.7), 16, w); d.rotation.x = Math.PI / 2;
    for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2; caja([r * 0.35, 0.03, r * 0.4], [Math.cos(a) * r * 1.1, 0, Math.sin(a) * r * 1.1], toon(col, 0.7), [0, a, 0], w); }
    caja([r * 0.4, 0.04, r * 0.4], [0, -0.01, 0], negro, [0, 0, 0], w); return w; });
  const N = 56, rayaM = plano([0.85, 0.12, 0.1]), segs = Array.from({ length: N - 1 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.01, 0.014), rayaM); g.add(m); return m; });
  const pluma = caja([0.025, 0.03, 0.025], [0, 0, 0], negro, [0, 0, 0], g), brazo = caja([0.22, 0.02, 0.016], [0, 0, 0], negro, [0, 0, 0], g);
  const pts = Array.from({ length: N }, () => [0, 0]);
  return { g, set(t, sig, giro = 1) {
    const X0 = -0.2, X1 = 0.4, Z0 = 0.33, A = 0.17;
    for (let i = 0; i < N; i++) { const tt = t - (N - 1 - i) * (2.6 / (N - 1)); pts[i][0] = lerp(X0, X1, i / (N - 1)); pts[i][1] = Z0 + A * Math.max(-1.1, Math.min(1.1, sig(tt))); }
    segs.forEach((m, i) => { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1]; m.position.set((a[0] + b[0]) / 2, -0.25, (a[1] + b[1]) / 2); m.scale.x = Math.hypot(dx, dz) + 0.004; m.rotation.set(0, -Math.atan2(dz, dx), 0); });
    const p = pts[N - 1]; pluma.position.set(p[0], -0.255, p[1]); brazo.position.set(p[0] + 0.11, -0.255, (p[1] + 0.33) / 2 + 0.01); brazo.rotation.set(0, Math.atan2(p[1] - 0.33, 0.22) * 0.6, 0);
    ruedas[0].rotation.y = -t * 2.2 * giro; ruedas[1].rotation.y = t * 2.9 * giro;
  } };
}

// ============================== LAGO (0) ==============================
const gL = decor(XL);
const hueco0 = losaConAgujero(XL - 70, XL + 70, -20, 190, XL + 0.2, 4.6, 2.3, gL);
caja([7.2, 200, 0.03], [XL, 89, 0.012], camino);                                   // el camino pisado
for (const s of [-1, 1]) for (let y = -16; y < 170; y += entre(1.6, 3.2)) monton(XL + s * entre(4.0, 4.8), y, entre(0.6, 1.2), entre(0.25, 0.55), gL);
for (let y = -6; y < 170; y += 14) L.traer('modular_electricity_poles', [XL + 6.2, y, 0], rad(90));
for (let y = -6; y < 156; y += 14) for (const dz of [0, 0.35]) L.cable([XL + 6.2, y, 8.2 + dz], [XL + 6.2, y + 14, 8.2 + dz], 0.7);
// la orilla de enfrente: lomas nevadas, pinos, casitas
for (let i = 0; i < 9; i++) monton(XL - 80 + i * 20, 200 + entre(0, 10), 16, entre(5, 9), gL);
for (let i = 0; i < 34; i++) pino(XL - 60 + i * 3.6 + entre(-1, 1), 188 + entre(0, 10), entre(6, 10), gL);
for (const [x, y] of [[-14, 186], [-7, 189], [9, 187], [17, 190]]) { caja([4, 3, 3], [XL + x, y, 1.5], tablas); const tch = caja([4.6, 3.4, 0.25], [XL + x, y, 3.3], blancoN, [rad(8), 0, 0]); }
// costados: bolsas, barriles, cajones de un depósito sobre el hielo y algún banderín
for (const [x, y] of [[-6.5, 12], [-7.2, 26], [7.5, 18], [-6.8, 44]]) { L.traer('old_military_crate', [XL + x, y, 0], entre(-0.5, 0.5), 1.25); R.poner('wooden_crate_01', [XL + x + 1.2, y + 0.4, 0], entre(0, 3)); R.poner('Barrel_01', [XL + x - 1.0, y - 0.6, 0], entre(0, 6)); }
// convoy lejano (vida de fondo)
const lejos = [0, 1, 2, 3].map(i => camion({ color: de(COL_CAM) }));
// el camión del gancho y del loop
const tr0 = camion({ color: COL_CAM[0] });
// reglas: cartel de velocidad, banderines de distancia, fila de camiones, controlador y garitas
const cartelV = new THREE.Group(); cartelV.position.set(XL + 3.1, 1.2, 0); gL.add(cartelV);
cil(0.06, 2.2, [-0.5, 0, 1.1], madera, 8, cartelV); cil(0.06, 2.2, [0.5, 0, 1.1], madera, 8, cartelV);
panel(1.5, 1.15, [0, -0.08, 2.15], (g, W, H) => { g.fillStyle = '#c8995a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3a2410'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
  for (let y = 40; y < H; y += 48) { g.strokeStyle = 'rgba(80,50,20,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, y); g.lineTo(W - 10, y); g.stroke(); }
  const cx = W / 2, cy = H * 0.72, Rr = H * 0.45; g.lineCap = 'butt';
  g.lineWidth = 30; g.strokeStyle = '#3fae55'; g.beginPath(); g.arc(cx, cy, Rr, Math.PI, Math.PI * 1.42); g.stroke();
  g.strokeStyle = '#d6302a'; g.beginPath(); g.arc(cx, cy, Rr, Math.PI * 1.42, Math.PI * 1.85); g.stroke();
  g.strokeStyle = '#f0c030'; g.beginPath(); g.arc(cx, cy, Rr, Math.PI * 1.85, Math.PI * 2); g.stroke();
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - Rr * 0.6, cy - Rr * 0.5); g.stroke();
  g.lineWidth = 18; g.lineCap = 'round'; const a0 = Math.PI * 1.5, a1 = Math.PI * 1.77;
  g.beginPath(); g.moveTo(cx + Math.cos(a0) * Rr * 1.15, cy + Math.sin(a0) * Rr * 1.15); g.lineTo(cx + Math.cos(a1) * Rr * 0.7, cy + Math.sin(a1) * Rr * 0.7);
  g.moveTo(cx + Math.cos(a1) * Rr * 1.15, cy + Math.sin(a1) * Rr * 1.15); g.lineTo(cx + Math.cos(a0) * Rr * 0.7, cy + Math.sin(a0) * Rr * 0.7); g.stroke();
  g.fillStyle = '#1e1428'; g.font = '400 64px Mano'; g.textAlign = 'center'; g.fillText('DESPACIO', cx, H * 0.93); }, cartelV);
monton(0, 0.3, 0.7, 0.35, cartelV);
const banderines = []; for (let i = 0; i < 12; i++) { const f = new THREE.Group(); f.position.set(XL + 3.75, 6 + i * 9, 0); gL.add(f); cil(0.035, 1.6, [0, 0, 0.8], madera, 6, f);
  const b = caja([0.45, 0.02, 0.3], [0.24, 0, 1.45], rojo, [0, 0, 0], f); banderines.push([f, b]); }
const fila = [0, 1, 2].map(i => camion({ color: COL_CAM[i % 3] }));
const garitas = []; for (let i = 0; i < 10; i++) garitas.push(garita(XL - 5.2, 6.8 + i * 16, gL));
const banderinCtrl = new THREE.Group(); gL.add(banderinCtrl); cil(0.02, 0.8, [0, 0, 0.4], madera, 6, banderinCtrl); const telaCtrl = caja([0.42, 0.02, 0.28], [0.22, 0, 0.66], rojo, [0, 0, 0], banderinCtrl);
const sueloL = R.suelo([XL - 3.4, -14, XL + 3.4, 60], { hojas: 0, papeles: 0.03, piedras: 0.5 }); gL.add(sueloL);
enG(null);

// ============================== PUESTO (70) ==============================
const gP = decor(XP);
caja([140, 120, 0.4], [XP, 40, -0.2], hielo);
caja([7.2, 120, 0.03], [XP + 3.2, 40, 0.012], camino);
// la casilla del puesto (pared que mira a cámara, a ~7 m)
const HY = 8.2;
caja([6.4, 3.6, 3.3], [XP - 1.0, HY + 1.8, 1.65], tablas); caja([7.0, 4.2, 0.2], [XP - 1.0, HY + 1.8, 3.35], madera); caja([6.8, 4.0, 0.22], [XP - 1.0, HY + 1.8, 3.55], blancoN);
caja([1.2, 0.08, 2.4], [XP - 2.6, HY - 0.02, 1.2], toon([0.40, 0.26, 0.14], 0.7)); cil(0.05, 0.06, [XP - 2.15, HY - 0.08, 1.2], metal, 8);
caja([1.4, 0.1, 1.0], [XP + 0.3, HY - 0.02, 1.9], madera); caja([1.2, 0.06, 0.8], [XP + 0.3, HY - 0.06, 1.9], liso([0.9, 0.75, 0.45], 0.4, [1.0, 0.78, 0.42], 0.9));
caja([0.05, 0.08, 0.8], [XP + 0.3, HY - 0.1, 1.9], madera); caja([1.2, 0.08, 0.05], [XP + 0.3, HY - 0.1, 1.9], madera); caja([1.6, 0.3, 0.08], [XP + 0.3, HY - 0.15, 1.35], madera);
caja([2.2, 0.06, 0.55], [XP - 1.0, HY - 0.05, 2.85], toon([0.92, 0.9, 0.84], 0.85)); rotulo('PUESTO 3', 0.3, '#7a1410', XP - 1.0, HY - 0.09, 2.85, 2.0);
cil(0.12, 1.6, [XP + 1.2, HY + 1.0, 4.2], negro, 10);                                  // caño de la estufa
const humo = Array.from({ length: 8 }, (_, i) => ({ m: figura(bolaTex, [0.5, 0.5, 0.53], gP), f: i / 8 }));
cil(0.05, 5.0, [XP + 2.8, HY - 0.6, 2.5], madera, 8); const bandera = caja([1.0, 0.03, 0.65], [XP + 3.3, HY - 0.6, 4.6], rojo);
for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.5, 4, 10).rotateZ(Math.PI / 2), crema); b.position.set(XP - 3.6 + j * 0.95 + i * 0.47, HY - 0.6, 0.24 + i * 0.4); b.castShadow = true; gP.add(b); }
L.traer('old_military_crate', [XP + 1.8, HY - 0.7, 0], 0.1, 1.25); R.poner('wooden_crate_01', [XP + 1.6, HY - 0.6, 0.62], 0.6); R.poner('Barrel_01', [XP - 4.6, HY - 0.3, 0], 0.4);
L.traer('wooden_barrels_01', [XP + 4.6, HY + 0.4, 0], 0.4, 1.25); R.poner('wooden_bucket_01', [XP - 1.6, HY - 0.6, 0], 0.3);
R.poner('industrial_wall_lamp', [XP - 1.0, HY - 0.1, 3.05], 0, { centro: true });
L.traer('modular_electricity_poles', [XP - 4.8, HY + 2.0, 0], rad(90)); L.cable([XP - 4.8, HY + 2.0, 8.4], [XP - 4.8, HY + 40, 8.4], 1.2); L.cable([XP - 4.8, HY + 2.0, 8.0], [XP - 1.0, HY + 1.0, 3.0], 0.4);
for (const [x, y, r] of [[-5.5, 6.5, 1.0], [3.8, 6.3, 0.8], [5.6, 5.0, 0.9], [-3.6, 5.6, 0.6], [6.5, 9.5, 1.2]]) monton(XP + x, y, r, 0.4);
for (let i = 0; i < 14; i++) pino(XP - 18 + i * 2.8 + entre(-0.6, 0.6), HY + 6 + entre(0, 3), entre(5.5, 8.5));
for (let i = 0; i < 5; i++) monton(XP - 30 + i * 15, HY + 14, 9, 4);
const parado = camion({ color: COL_CAM[2] }); parado.set(XP + 6.5, 4.0, { rot: rad(25) });
const pasa = camion({ color: COL_CAM[1] });
const agujeroP = cil(0.16, 0.02, [XP + 1.35, 2.3, 0.012], aguaM, 18); agujeroP.castShadow = false;
const taladro = new THREE.Group(); gP.add(taladro); cil(0.03, 1.3, [0, 0, 0.65], metal, 8, taladro); { const h = cil(0.035, 0.6, [0, 0, 1.3], madera, 8, taladro); h.rotation.y = Math.PI / 2; }
const testigo = new THREE.Group(); gP.add(testigo); cil(0.13, ESP, [0, 0, ESP / 2], toon([0.70, 0.88, 0.97], 0.8), 16, testigo);
panel(0.18, 1.0, [0.28, -0.02, 0.5], (g, W, H) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428';
  for (let i = 0; i < 20; i++) g.fillRect(0, i * H / 20, i % 5 ? W * 0.3 : W * 0.55, 4);
  g.fillStyle = '#d6302a'; g.fillRect(0, H * 0.72, W, 12); g.font = '700 26px Cartel'; g.save(); g.translate(W * 0.75, H * 0.69); g.rotate(-Math.PI / 2); g.fillText('MÍN', 0, 0); g.restore();
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); }, testigo, 512);
const hoja = panel(0.5, 0.36, [0, 0, 0], (g, W, H) => { g.fillStyle = '#fffdf3'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d6302a'; g.lineWidth = 6; g.beginPath();
  for (let i = 0; i <= 60; i++) { const x = 14 + i / 60 * (W - 28), a = (0.1 + 0.9 * i / 60) * H * 0.38; g.lineTo(x, H / 2 - a * Math.sin(i * 0.9)); } g.stroke(); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); }, gP);
const gorroMano = new THREE.Group(); gP.add(gorroMano);
const sueloP = R.suelo([XP - 6, -4, XP + 6, HY - 0.5], { hojas: 0, papeles: 0.04, piedras: 0.7 }); gP.add(sueloP);
enG(null);

// ============================== PRUEBA (140) ==============================
const gT = decor(XT);
const RX = XT + 1.0;                                                                    // eje del camino
const hueco35 = losaConAgujero(XT - 70, XT + 70, -20, 190, RX, 4.4, 2.3, gT);
caja([7.2, 200, 0.03], [RX, 89, 0.012], camino);
for (const s of [-1, 1]) for (let y = -16; y < 170; y += entre(1.6, 3.2)) monton(RX + s * entre(4.0, 4.8), y, entre(0.6, 1.2), entre(0.25, 0.55), gT);
for (let y = -4; y < 170; y += 14) L.traer('modular_electricity_poles', [RX + 6.2, y, 0], rad(90));
for (let y = -4; y < 156; y += 14) L.cable([RX + 6.2, y, 8.2], [RX + 6.2, y + 14, 8.2], 0.7);
for (let i = 0; i < 9; i++) monton(XT - 80 + i * 20, 200 + entre(0, 10), 16, entre(5, 9), gT);
for (let i = 0; i < 34; i++) pino(XT - 60 + i * 3.6 + entre(-1, 1), 188 + entre(0, 10), entre(6, 10), gT);
// el lugar de la prueba: trípode, una mesita con cajas, una carpa y la camioneta de los físicos
const TP = V(XT - 2.4, 3.6, 0);
for (const [dx, dy] of [[-0.4, -0.25], [0.4, -0.25], [0, 0.4]]) { const l = cil(0.03, 1.55, [TP.x + dx / 2, TP.y + dy / 2, 0.75], madera, 6); l.rotation.set(dy * 0.5, -dx * 0.5, 0); }
const rec = registrador(gT, TP.x, TP.y, 1.45, 1.0);
const sonda = cil(0.02, 1.45, [TP.x + 0.15, TP.y - 0.05, 0.72], metal, 6);
caja([2.4, 2.6, 0.1], [XT - 5.2, 7.5, 2.6], toon([0.42, 0.45, 0.30], 0.7), [0, rad(12), 0]); for (const [x, y] of [[-6.3, 6.4], [-4.1, 6.4], [-6.3, 8.6], [-4.1, 8.6]]) cil(0.04, 2.4, [XT + x, y, 1.2], madera, 6);
const hm = I.mesa(XT - 5.2, 7.5, 1.4, 0.8); R.sobre('oficina', [XT - 5.2, 7.5, hm], 1.1, 0, { prob: 1 });
L.traer('old_military_crate', [XT - 4.0, 5.2, 0], 0.2, 1.25); R.poner('wooden_crate_02', [XT - 6.8, 5.6, 0], 0.7); R.poner('Barrel_01', [XT - 3.4, 9.0, 0], 1.0);
for (const [x, y, r] of [[-3.6, 2.0, 0.7], [-6.0, 3.0, 0.9], [-1.4, 8.5, 0.8]]) monton(XT + x, y, r, 0.35);
const tr10 = camion({ num: '10' }), tr20 = camion({ num: '20', color: COL_CAM[1] }), tr30 = camion({ num: '30', color: COL_CAM[2] }), tr35 = camion({ num: '35', carga: 'bolsas' });
const ondas = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.05, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.35, 0.55, 0.75), transparent: true, depthWrite: false })); m.renderOrder = 1; gT.add(m); return m; });
const salpica = Array.from({ length: 12 }, (_, i) => ({ m: figura(bolaTex, [0.6, 0.8, 1.0], gT), a: i * 0.52, v: entre(1.2, 2.6) }));
const sueloT = R.suelo([XT - 7, -6, XT - 2.8, 10], { hojas: 0, papeles: 0.05, piedras: 0.8 }); gT.add(sueloT);
enG(null);

// ============================== LABORATORIO (210) ==============================
const gB = decor(XB); const F = 5.5;
I.baldosas(XB, 7.6, -3, F, 0.6, [0.55, 0.40, 0.28], [0.45, 0.32, 0.22]); I.cuarto(XB, 7.6, F, 3.9, pintada([0.70, 0.78, 0.72]), plano([0.82, 0.82, 0.80], false));
I.franja(XB, 7.6, F, 1.2, toon([0.30, 0.40, 0.36], 0.8));
// ventana con la ciudad a oscuras (encintada en X)
const VXw = XB + 1.9;
panel(1.6, 1.4, [VXw, F - 0.1, 2.25], (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1d2742'); gr.addColorStop(1, '#4d5a7a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,240,200,0.25)'; g.lineWidth = 18; g.beginPath(); g.moveTo(W * 0.3, H); g.lineTo(W * 0.1, 0); g.moveTo(W * 0.7, H); g.lineTo(W * 0.95, 0); g.stroke();
  g.fillStyle = '#141a2c'; for (const [x, w, h] of [[0, 50, 100], [44, 60, 150], [100, 40, 90], [136, 70, 170], [200, 50, 110], [246, 64, 140], [306, 60, 95]]) g.fillRect(x * W / 360, H - h * H / 256, w * W / 360, h * H / 256);
  g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc((i * 61) % W, (i * 37) % (H * 0.5), 2.5, 0, 7); g.fill(); } });
I.ventanaY(VXw, F - 0.01, 2.25, 1.6, 1.4);
for (const s of [-1, 1]) caja([1.9, 0.02, 0.08], [VXw, F - 0.13, 2.25], toon([0.95, 0.93, 0.85], 0.9), [0, rad(s * 41), 0]);
// pizarrón con ondas
caja([2.3, 0.08, 1.3], [XB - 1.2, F - 0.05, 2.25], madera); caja([2.1, 0.06, 1.1], [XB - 1.2, F - 0.09, 2.25], toon([0.13, 0.25, 0.19], 0.9));
panel(2.0, 1.0, [XB - 1.2, F - 0.13, 2.25], (g, W, H) => { g.strokeStyle = 'rgba(240,245,240,0.9)'; g.lineWidth = 5;
  for (let r = 0; r < 3; r++) { g.beginPath(); for (let i = 0; i <= 60; i++) { const x = 30 + i * (W - 60) / 60, y = 50 + r * 75 + Math.sin(i * 0.5 + r) * (6 + r * 9) * (i / 60); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(240,245,240,0.9)'; g.font = '400 40px Mano'; g.fillText('v = ?', W * 0.72, H * 0.9); }, gB, 300).material.transparent = true;
I.contra('wooden_bookshelf_worn', XB - 3.1, F); I.contra('drawer_cabinet', XB + 3.2, F);
R.poner('wall_clock', [XB + 0.4, F - 0.05, 3.25], 0, { centro: true });
// estufa de lata con su caño (la ciudad sin calefacción)
cil(0.32, 0.8, [XB + 3.0, 2.6, 0.5], negro, 16); cil(0.08, 2.9, [XB + 3.0, 2.6, 2.3], negro, 10); cil(0.08, 2.4, [XB + 3.0, 3.8, 3.7], negro, 10).rotation.x = Math.PI / 2;
caja([0.2, 0.05, 0.14], [XB + 3.0, 2.27, 0.55], liso([1, 0.5, 0.2], 0.4, [1, 0.45, 0.1], 1.5));
R.poner('wooden_bucket_01', [XB + 2.4, 2.2, 0], 0.4); R.poner('cardboard_box_01', [XB - 2.8, 1.4, 0], 0.4);
// perchero con abrigos
cil(0.03, 2.2, [XB - 2.3, F - 0.4, 1.1], madera, 8); for (const [dx, col] of [[-0.15, [0.35, 0.30, 0.26]], [0.15, [0.28, 0.32, 0.40]]]) caja([0.4, 0.15, 0.9], [XB - 2.3 + dx, F - 0.5, 1.5], toon(col, 0.7));
// la mesa con el aparato, papeles, lámpara
const hB = I.mesa(XB + 0.2, 3.6, 2.6, 1.0, 0.82, madera);
const recLab = registrador(gB, XB + 0.25, 3.55, hB, 0.9);
R.sobre('oficina', [XB - 0.9, 3.7, hB], 0.6, 0, { prob: 1 });
for (let i = 0; i < 4; i++) caja([0.3, 0.4, 0.005], [XB + 1.15 + i * 0.06, 3.5 + i * 0.04, hB + 0.004 + i * 0.004], toon([0.97, 0.96, 0.9], 0.95), [0, 0, rad(entre(-20, 20))]);
cil(0.08, 0.04, [XB - 0.5, 3.7, hB + 0.02], negro, 12); cil(0.015, 0.45, [XB - 0.5, 3.7, hB + 0.24], negro, 6);
{ const p = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.18, 14, 1, true).rotateX(-Math.PI / 2), toon([0.2, 0.5, 0.3], 0.7)); p.position.set(XB - 0.5, 3.7, hB + 0.48); gB.add(p);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), faroM); b.position.set(XB - 0.5, 3.7, hB + 0.42); gB.add(b); }
I.tubo(XB - 1.6, 2.5, 3.88); I.tubo(XB + 1.6, 2.5, 3.88);
I.luces(gB, XB, 2.0, 3.5, 13, F);
enG(null);

// ============================== CIUDAD (280) ==============================
const gC = decor(XC);
const YF = 7.5;                                                                         // la pared de la panadería
caja([60, 30, 0.2], [XC, 4, -0.1], nieve);
caja([60, 3.0, 0.24], [XC, YF - 1.5, 0.02], adoquin);                                   // vereda
const mats = [pintada([0.78, 0.74, 0.66]), pintada([0.70, 0.72, 0.74]), pintada([0.82, 0.70, 0.56]), ladrillo];
C.fachada({ yp: YF, cara: 0, u0: XC - 22, u1: XC + 22, mats, alto: [13, 19], incendio: 0, propio: [[XC - 22, XC + 22]] });
const moldC = liso([0.85, 0.82, 0.76], 0.8), fC = { xp: 0, yp: YF, cara: 0, z: 0.15, mold: moldC };
// planta baja propia: panadería, puertas de edificio y ventanas encintadas
caja([4.2, 0.1, 0.7], [XC - 1.2, YF - 0.06, 4.1], toon([0.92, 0.88, 0.78], 0.85)); rotulo('PAN', 0.5, '#7a1410', XC - 1.2, YF - 0.12, 4.1, 3.6);
caja([1.4, 0.08, 2.9], [XC - 2.4, YF - 0.04, 1.6], toon([0.32, 0.20, 0.12], 0.7)); caja([1.7, 0.12, 0.2], [XC - 2.4, YF - 0.06, 3.15], moldC);
caja([2.0, 0.06, 2.0], [XC - 0.1, YF - 0.03, 1.9], vidrio); caja([2.2, 0.1, 0.12], [XC - 0.1, YF - 0.06, 2.95], moldC); caja([2.2, 0.2, 0.1], [XC - 0.1, YF - 0.1, 0.85], moldC);
for (const s of [-1, 1]) caja([2.6, 0.02, 0.09], [XC - 0.1, YF - 0.08, 1.9], toon([0.95, 0.93, 0.85], 0.9), [0, rad(s * 45), 0]);
for (let i = 0; i < 4; i++) caja([2.0, 0.04, 0.12], [XC - 0.1, YF - 0.1, 1.1 + i * 0.12], tablas);     // tablas clavadas abajo
for (const u of [-9, -5.5, 3.5, 7, 10.5, 14, -13, -16.5]) { C.ventana(fC, XC + u, 1.9 * K, 1.0 * K, 1.3 * K, { planta: true });
  for (const s of [-1, 1]) caja([1.6, 0.02, 0.07], [XC + u, YF - 0.05, 1.9 * K], toon([0.95, 0.93, 0.85], 0.9), [0, rad(s * 50), 0]); }
for (const u of [-7.2, 5.3, 12.3]) { caja([1.5, 0.08, 2.9], [XC + u, YF - 0.04, 1.6], toon([0.30, 0.22, 0.16], 0.7)); caja([1.9, 0.14, 0.25], [XC + u, YF - 0.07, 3.15], moldC); }
for (const dx of [-16, -10, 3.6, 14, 20]) R.poner('street_lamp_01', [XC + dx, YF - 2.6, 0.15], 0);
for (let x = XC - 20; x < XC + 20; x += entre(1.4, 2.6)) monton(x, YF - 0.5, entre(0.5, 0.9), entre(0.3, 0.6), gC);
for (let x = XC - 20; x < XC + 20; x += entre(2, 4)) monton(x, YF - 3.4, entre(0.6, 1.1), entre(0.25, 0.45), gC);
// bolsas de arena contra una vidriera y un cartel pegado
for (let i = 0; i < 3; i++) for (let j = 0; j < 4 - i; j++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.4, 4, 10).rotateZ(Math.PI / 2), toon([0.72, 0.64, 0.48], 0.75)); b.position.set(XC + 9.6 + j * 0.8 + i * 0.4, YF - 0.45, 0.35 + i * 0.36); b.castShadow = true; gC.add(b); }
caja([0.6, 0.02, 0.85], [XC + 1.7, YF - 0.03, 1.9], toon([0.85, 0.2, 0.15], 0.75)); rotulo('¡TODOS AL FRENTE!', 0.06, '#ffffff', XC + 1.7, YF - 0.05, 2.15, 0.5);
// la pila de harina (anclaje) y el camión que se lleva gente
const PILE = V(XC + 8.0, 4.4, 0), pila = [];
for (let r = 0; r < 6; r++) for (let i = 0; i < 6 - r; i++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.55, 4, 10).rotateZ(Math.PI / 2), toon([0.97, 0.95, 0.90], 0.82)); b.castShadow = true;
  b.userData.p = V(PILE.x - 2.15 + r * 0.43 + i * 0.86, PILE.y + (i % 2) * 0.1, 0.3 + r * 0.5); gC.add(b); pila.push(b); }
const cartelPila = new THREE.Group(); cartelPila.position.set(PILE.x + 2.8, PILE.y - 0.6, 0); gC.add(cartelPila); cil(0.05, 1.7, [0, 0, 0.85], madera, 6, cartelPila);
caja([1.5, 0.06, 0.55], [0, -0.02, 1.75], toon([0.96, 0.95, 0.9], 0.9), [0, 0, 0], cartelPila); { const t = texto('356.000 t', 0.3, '#1e1428', { ancho: 1.35, padre: cartelPila }); t.position.set(0, -0.06, 1.75); }
const trEv = camion({ color: COL_CAM[1], carga: 'vacio' }); trEv.set(XC + 14.0, 4.0, { rot: rad(180) });     // de culata a cámara
caja([1.6, 0.5, 0.12], [XC + 14.0, 0.7, 0.4], madera, [rad(-30), 0, 0]);                                      // rampa
const trLlega = camion({ color: COL_CAM[0] });
const sueloC = R.suelo([XC - 12, -3, XC + 18, YF - 1], { hojas: 0, papeles: 0.05, piedras: 0.6 }); gC.add(sueloC);
enG(null);

// ============================== CORTE (350) ==============================
const gS = decor(XS);
const SW = 44, SN = 260, ICE = 0.45, X0S = XS + 2;
// atrás: la superficie del lago y la orilla con pinos
caja([120, 80, 0.2], [XS, 44, -0.1], hielo);
for (let i = 0; i < 28; i++) pino(XS - 40 + i * 3 + entre(-1, 1), 40 + entre(0, 6), entre(5, 8));
for (let i = 0; i < 6; i++) monton(XS - 45 + i * 18, 50, 12, 6);
for (let y = 12; y < 40; y += 12) L.traer('modular_electricity_poles', [XS - 6 + y * 0.3, y, 0], rad(90));
const lejosS = camion({ color: COL_CAM[2] }); lejosS.set(XS - 9, 22, { rot: rad(90) });
const planoX = (h, mat, y = 0, segs = SN) => { const g = new THREE.PlaneGeometry(SW, h, segs, 1).rotateX(Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.set(X0S, y, 0); gS.add(m);
  const p = g.attributes.position, x0 = Float32Array.from({ length: p.count }, (_, i) => p.getX(i)), z0 = Float32Array.from({ length: p.count }, (_, i) => p.getZ(i)); return { m, p, x0, z0 }; };
const hieloCara = planoX(ICE, toon([0.80, 0.92, 0.99], 0.85)); hieloCara.m.position.z = -ICE / 2;
const aguaCara = planoX(3.2, plano([0.16, 0.40, 0.62])); aguaCara.m.position.set(X0S, 0.02, -ICE - 1.6);
const banda = planoX(0.34, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.45, 0.75, 0.95), transparent: true, opacity: 0, side: THREE.DoubleSide }), -0.01); banda.m.position.z = -ICE - 0.17;
const bordeSup = planoX(0.04, plano([0.12, 0.16, 0.24]), -0.02), bordeInf = planoX(0.04, plano([0.12, 0.16, 0.24]), -0.02); bordeInf.m.position.z = -ICE;
// la tira de arriba (donde va el camión): se dobla con el hielo
const tiraG = new THREE.PlaneGeometry(SW, 3.2, SN, 1), tira = new THREE.Mesh(tiraG, liso([0.86, 0.92, 0.97], 0.6)); tira.position.set(X0S, 1.6, 0); tira.receiveShadow = true; gS.add(tira);
const tiraX0 = Float32Array.from({ length: tiraG.attributes.position.count }, (_, i) => tiraG.attributes.position.getX(i));
caja([SW, 0.4, 0.5], [X0S, 0, -3.65], toon([0.45, 0.38, 0.26], 0.8));                   // el fondo del lago
for (let i = 0; i < 18; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(entre(0.12, 0.3), 0), toon([0.5, 0.52, 0.55], 0.7)); s.position.set(XS - 16 + i * 2.1, -0.25, -3.3); gS.add(s); }
const algas = Array.from({ length: 14 }, (_, i) => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.7, 4, 6), toon([0.22, 0.48, 0.32], 0.7)); a.position.set(XS - 15 + i * 2.3, -0.22, -2.95); gS.add(a); return a; });
const flechas = [0, 1, 2].map(() => { const t = texto('»', 0.5, '#ffffff', { padre: gS }); t.position.y = -0.06; return t; });
const grietaS = new THREE.Group(); gS.add(grietaS);
for (const [a, b] of [[[0, 0.02], [0.1, -0.1]], [[0.1, -0.1], [-0.05, -0.2]], [[-0.05, -0.2], [0.08, -0.33]], [[0.08, -0.33], [-0.02, -0.46]]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.04, 0.01, 0.05), plano([0.1, 0.12, 0.18]));
  m.position.set((a[0] + b[0]) / 2, -0.05, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); grietaS.add(m); }
const astillas = Array.from({ length: 7 }, (_, i) => { const m = caja([0.14, 0.1, 0.1], [0, 0, 0], toon([0.85, 0.95, 1.0], 0.8), [0, 0, 0], gS); m.userData = { a: 0.5 + i * 0.32, sp: 1.2 + (i % 3) * 0.4 }; return m; });
const trS0 = new THREE.Group(), trSg = new THREE.Group(); gS.add(trS0); trS0.add(trSg); trSg.rotation.z = Math.PI / 2;
enG(trSg); const trS = camion({ color: COL_CAM[0], escala: 0.75 }); enG(gS);
enG(null);

// ============================== PLAZA (420) ==============================
const gQ = decor(XQ);
caja([60, 40, 0.2], [XQ, 8, -0.1], nieve);
caja([2.6, 30, 0.04], [XQ - 0.6, 6, 0.01], adoquin); caja([30, 2.4, 0.041], [XQ, 9.5, 0.011], adoquin);
C.fachada({ yp: 17, cara: 0, u0: XQ - 26, u1: XQ + 26, mats, alto: [9, 14], incendio: 0, propio: [[XQ - 26, XQ + 26]] });
for (let u = -22; u < 23; u += 3.6) { if (Math.abs(u % 7.2) < 0.1) { caja([1.5, 0.08, 2.9], [XQ + u, 16.96, 1.6], toon([0.30, 0.22, 0.16], 0.7)); caja([1.9, 0.14, 0.25], [XQ + u, 16.93, 3.15], moldC); }
  else { C.ventana({ xp: 0, yp: 17, cara: 0, z: 0.15, mold: moldC }, XQ + u, 1.9 * K, 1.0 * K, 1.3 * K, { planta: true }); for (const s of [-1, 1]) caja([1.6, 0.02, 0.07], [XQ + u, 16.95, 1.9 * K], toon([0.95, 0.93, 0.85], 0.9), [0, rad(s * 50), 0]); } }
for (let i = 0; i < 6; i++) pino(XQ + [-8, -5.5, 5.8, 8.5, -11, 11][i], [11, 7, 8, 12, 14, 14.5][i], entre(5, 7));
for (const [x, y] of [[-3.2, 10.5], [3.6, 12]]) arbol(XQ + x, y, 4.8, [blancoN, toon([0.82, 0.86, 0.92], 0.8)], gQ);
R.poner('painted_wooden_bench', [XQ + 3.4, 7.2, 0], rad(-20)); R.poner('painted_wooden_bench', [XQ - 4.0, 8.4, 0], rad(15));
for (const [x, y] of [[-2.2, 3.0], [2.8, 9.0], [-2.2, 12]]) R.poner('street_lamp_01', [XQ + x, y, 0], 0);
C.tacho(XQ + 2.2, 4.8, 0);
// muñeco de nieve
{ const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), blancoN), b2 = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), blancoN); b1.position.set(XQ + 2.6, 5.8, 0.5); b2.position.set(XQ + 2.6, 5.8, 1.28); b1.castShadow = b2.castShadow = true; gQ.add(b1, b2);
  const n = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.25, 8).rotateX(Math.PI / 2), toon([0.95, 0.5, 0.1], 0.7)); n.rotation.x = Math.PI; n.position.set(XQ + 2.6, 5.4, 1.3); gQ.add(n);
  for (const s of [-1, 1]) caja([0.06, 0.04, 0.06], [XQ + 2.6 + s * 0.12, 5.44, 1.42], negro); caja([0.9, 0.15, 0.12], [XQ + 2.6, 5.8, 1.02], rojo); }
for (const [x, y, r] of [[-5, 4, 1.0], [5.5, 3.5, 0.8], [-6.5, 9, 1.2], [6.5, 9.8, 1.0]]) monton(XQ + x, y, r, 0.45);
// el columpio: barra a lo largo de y, se hamaca en x
const PIV = V(XQ - 0.2, 5.0, 3.5), LEN = 2.4, tubo = toon([0.78, 0.18, 0.14], 0.7);
{ const bar = cil(0.06, 1.7, [PIV.x, PIV.y, PIV.z], tubo, 10); bar.rotation.x = Math.PI / 2;
  for (const dy of [-0.85, 0.85]) for (const s of [-1, 1]) { const l = cil(0.06, 3.75, [PIV.x + s * 0.6, PIV.y + dy, 1.75], tubo, 10); l.rotation.y = -s * 0.33; } }
const columpio = new THREE.Group(); columpio.position.copy(PIV); gQ.add(columpio);
for (const dy of [-0.45, 0.45]) cil(0.015, LEN, [0, dy, -LEN / 2], negro, 6, columpio);
caja([0.6, 1.0, 0.07], [0, 0, -LEN], madera, [0, 0, 0], columpio);
const sueloQ = R.suelo([XQ - 4, -3, XQ + 4, 12], { hojas: 0, papeles: 0.03, piedras: 0.5 }); gQ.add(sueloQ);
enG(null);
C.listo();

// ---------- nieve que cae ----------
const copos = Array.from({ length: 80 }, () => figura(bolaTex, [1.5, 1.55, 1.65], mundo));

// ============================== personajes ==============================
const O = personaje({ ropa: 'militar', sombrero: 'gorra_policia', extras: ['bigote'], manos: 'mano', calzado: 'bota' });          // el oficial
const Ch = personaje({ ropa: 'verde', sombrero: 'gorra_marron', bufanda: 'amarilla', manos: 'mano', calzado: 'bota' });           // el chofer
const E = personaje({ ropa: 'traje', sombrero: 'pelo_marron', extras: ['anteojos'], bufanda: 'roja', manos: 'mano_clara', calzado: 'zapato' });   // el estudiante
const F1 = personaje({ ropa: 'traje_marron', sombrero: 'fedora', extras: ['bigote_blanco'], manos: 'mano_clara', calzado: 'zapato_marron' });
const F2 = personaje({ ropa: 'bata', sombrero: 'pelo_gris', extras: ['anteojos'], bufanda: 'blanca', manos: 'mano_clara', calzado: 'zapato' });
const Ct = personaje({ ropa: 'azul', sombrero: 'gorra_azul', bufanda: 'roja', manos: 'mano', calzado: 'bota' });                 // el controlador
const FILA = [{ ropa: 'blusa_falda', sombrero: 'panuelo_azul' }, { ropa: 'chaleco', sombrero: 'boina' }, { ropa: 'vestido_delantal', sombrero: 'panuelo_rojo' },
  { ropa: 'campesino', sombrero: 'pelo_gris', extras: ['barba_bigote_gris'] }, { ropa: 'blusa_falda_marron', sombrero: 'pelo_rodete_gris' }].map(o => personaje({ ...o, manos: 'mano_clara', calzado: 'zapato' }));
const bolsas = FILA.map(() => caja([0.24, 0.06, 0.3], [0, 0, 0], toon([0.82, 0.76, 0.62], 0.8), [0, 0, 0], mundo));
const Nena = personaje({ ropa: 'vestido', sombrero: 'pelo_largo_rubio', bufanda: 'amarilla', manos: 'mano_clara', calzado: 'zapato', escala: 0.55 });
const Pd = personaje({ ropa: 'chaleco_marron', sombrero: 'boina', extras: ['barba_bigote_negra'], manos: 'mano_clara', calzado: 'zapato' });
const TODOS = [O, Ch, E, F1, F2, Ct, ...FILA, Nena, Pd];
L.carta('gorra_policia', gorroMano, [0, 0], [0.5, 0.5], 0); gorroMano.scale.setScalar(0.85);
const CRUZA = [[[-0.27, 1.02], [-0.50, 0.78], [-0.12, 0.84]], [[0.27, 1.02], [0.50, 0.78], [0.12, 0.84]]];
const GRITA = [[[-0.27, 1.02], [-0.55, 0.85], [-0.62, 0.62]], [[0.27, 1.02], [0.62, 1.2], [0.98, 1.3]]];
const TALADRA = [[[-0.27, 1.02], [-0.45, 0.85], [-0.12, 0.95]], [[0.27, 1.02], [0.45, 0.85], [0.12, 0.95]]];
const MUESTRA = [POSES.quieto[0], [[0.27, 1.02], [0.6, 0.9], [0.85, 0.95]]];
const ARMA = [[[-0.27, 1.02], [-0.48, 0.80], [-0.25, 0.82]], [[0.27, 1.02], [0.48, 0.80], [0.30, 0.84]]];
const BANDERA = [POSES.quieto[0], [[0.27, 1.02], [0.55, 1.35], [0.62, 1.8]]];
const SACA = [POSES.quieto[0], [[0.27, 1.02], [0.72, 1.35], [1.0, 1.62]]];
const SOSTIENE = [[[-0.27, 1.02], [-0.55, 0.85], [-0.20, 0.95]], [[0.27, 1.02], [0.55, 0.85], [0.20, 0.95]]];
const SENTADA = [[[-0.10, 1.02], [-0.14, 0.92], [-0.12, 0.55]], [[0.10, 1.02], [0.14, 0.92], [0.12, 0.55]]];
const AGARRA = [[[-0.27, 1.02], [-0.42, 1.3], [-0.3, 1.7]], [[0.27, 1.02], [0.42, 1.3], [0.3, 1.7]]];
const EMPUJA = [[[-0.27, 1.02], [0.1, 1.05], [0.5, 1.05]], [[0.27, 1.02], [0.6, 1.05], [0.95, 1.05]]];
const BOLSA = [POSES.quieto[0], [[0.27, 1.02], [0.38, 0.65], [0.36, 0.3]]];
const andaY = (t, t0, t1, x, y0, y1) => { const u = lin(t, t0, t1), y = lerp(y0, y1, u), fase = Math.abs(y - y0) / 0.62;
  return u > 0 && u < 1 ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };

// ---------- movimiento de los camiones ----------
const Y0 = t => t < 2.75 ? 7.0 + 5.2 * (2.75 - t) : 7.0 - 0.35 * (1 - Math.exp(-(t - 2.75) * 3));     // gancho: frena sobre el agujero
const YLOOP = t => 21.3 - 5.2 * (t - LOOP);
const PASS10 = 22.75, PASS20 = 24.3, PASS30 = 29.0;
const yPasa = (t, tp, v) => TP.y + 1.2 - v * (t - tp);                                // pasa frente al trípode en tp
const Y35 = t => t < ROMPE35 ? 4.4 + 2.6 + 6.5 * (ROMPE35 - t) : 4.4 + 2.6 - 0.6 * (1 - Math.exp(-(t - ROMPE35) * 3));
function sigLake(tt) {
  let s = -0.3 * Math.exp(-(((tt - PASS10) / 0.35) ** 2)) - 0.35 * Math.exp(-(((tt - PASS20) / 0.3) ** 2));
  if (tt > 27.7) { const A = 0.12 + 0.9 * prog(tt, 28.4, 31.4); s += A * Math.sin(2 * Math.PI * 1.6 * (tt - 27.7)); }
  return s + 0.02 * Math.sin(tt * 23);
}
const sigLab = tt => tt < dibT - 0.2 ? 0.02 * Math.sin(tt * 19) : 0.35 * Math.sin(tt * 5.5) * prog(tt, dibT - 0.2, doblaT + 0.3);
// corte
const XSx = t => XS - 5.5 + 1.25 * (Math.max(t, c[12]) - c[12]);
const secD = t => 0.2 * prog(t, hundeT - 0.3, hundeT + 0.5);
const secW = t => t < c[13] ? 0.09 * prog(t, abajoT - 0.2, ola12T + 0.2) : 0.09 + 0.55 * prog(t, rapidoT, romperT);
const PH = Math.PI / 2 - 1.5 * 2.2;
function dIce(x, t) { const u = x - XSx(t);
  return -secD(t) * Math.exp(-((u / 1.5) ** 2)) + secW(t) * Math.sin(1.5 * u + PH - 1.2 * (t < c[13] ? (t - abajoT) : 0)) * Math.exp(-(((u - 0.8) / 3.6) ** 2)) * (u > -4 ? 1 : 0.4); }

// ---------- cámara ----------
const cerca = (x, y, z = 2.05, d = 3.2, dx = 0) => ({ pos: [x + dx, y - d, z], look: [x, y, z - 0.35] });
const OX = XP - 1.0, OY = 3.4, CHX = XP + 0.9, CHY = 3.0;
const FOL = [];
const fs = (t, d, ld, o = {}) => { const s = { t, pos: [0, d[1], d[2]], look: [0, ld[1], ld[2]], ...o }; FOL.push([s, d[0], ld[0]]); return s; };
const tomas = [
  { t: 0, pos: [XL + 1.8, -5.5, 2.3], look: [XL - 0.2, 16, 1.8], des: 0.3 },
  { t: 1.35, pos: [XL - 1.4, -2.6, 2.1], look: [XL + 0.2, 9, 1.4], des: 0.35, glide: true },
  { t: hundT - 0.2, pos: [XL + 2.4, -0.6, 1.9], look: [XL + 0.1, 5.4, 0.8], des: 0.45 },
  { t: 3.75, pos: [XL + 3.0, 0.4, 1.35], look: [XL + 0.6, 4.6, 0.35], foco: 4.0, des: 0.7 },
  { t: c[1], pos: [XC - 1.4, -2.8, 2.2], look: [XC - 1.0, YF, 1.8], cut: true, des: 0.35 },
  { t: 6.6, pos: [XC + 1.0, -1.6, 2.15], look: [XC + 0.4, YF, 1.8], des: 0.4, glide: true },
  { t: 7.3, ...cerca(XC - 0.2, 6.0, 2.05, 3.0), des: 0.6 },
  { t: c[2], pos: [XP + 0.3, -3.6, 2.25], look: [XP - 0.2, HY, 1.7], cut: true, des: 0.35 },
  { t: manejanT - 0.2, ...cerca(OX, OY, 2.05, 3.0, -0.2), des: 0.55 },
  { t: carganT - 0.15, ...cerca(CHX + 0.45, CHY, 2.0, 3.0), des: 0.55 },
  { t: c[3], pos: [XP + 2.6, -0.9, 1.8], look: [XP + 1.3, 2.6, 0.7], des: 0.6 },
  { t: aguantT - 0.15, pos: [XP + 2.7, 0.5, 1.0], look: [XP + 2.3, 2.3, 0.5], foco: 1.9, des: 1.4 },
  { t: camion3T - 0.35, pos: [XP + 1.2, -4.2, 2.2], look: [XP + 0.4, 6, 1.4], des: 0.35 },
  { t: c[4], pos: [XB + 0.1, -0.6, 2.2], look: [XB, F, 1.6], cut: true, des: 0.35 },
  { t: fisT - 0.1, ...cerca(XB - 1.5, 4.4, 2.05, 2.8), des: 0.6 },
  { t: sitT - 0.25, pos: [VXw - 0.3, 2.2, 2.25], look: [VXw, F, 2.2], foco: 3.3, des: 1.2 },
  { t: c[5], ...cerca(XB + 0.25, 4.3, 2.05, 3.0), des: 0.55 },
  { t: aparT - 0.1, pos: [XB + 0.4, 1.0, 2.05], look: [XB + 0.25, 3.9, 1.55], des: 0.6 },
  { t: doblaT - 0.35, pos: [XB + 0.4, 1.9, hB + 0.7], look: [XB + 0.36, 3.6, hB + 0.68], foco: 1.5, des: 1.6 },
  { t: c[6], pos: [XT - 3.2, -4.2, 2.3], look: [XT - 0.6, 9, 1.5], cut: true, des: 0.3 },
  { t: pasarT - 0.1, pos: [XT - 4.4, -0.6, 2.1], look: [XT - 1.0, 5, 1.4], des: 0.4 },
  { t: distT - 0.1, pos: [XT - 2.0, -2.8, 2.25], look: [XT - 0.3, 6, 1.5], des: 0.35 },
  { t: c[7], pos: [TP.x + 0.1, TP.y - 1.55, 1.9], look: [TP.x + 0.1, TP.y, 1.78], foco: 1.55, des: 1.8 },
  { t: noesT - 0.25, ...cerca(TP.x - 1.0, TP.y - 0.3, 2.05, 2.8), des: 0.6 },
  { t: c[8], pos: [XT - 3.6, -3.0, 2.2], look: [XT - 0.6, 6, 1.5], des: 0.35 },
  { t: rayaT - 0.1, pos: [TP.x + 0.1, TP.y - 1.45, 1.9], look: [TP.x + 0.1, TP.y, 1.78], foco: 1.45, des: 1.8 },
  { t: cadaT - 0.15, pos: [TP.x - 0.3, TP.y - 2.0, 2.0], look: [TP.x + 0.1, TP.y, 1.78], foco: 2.0, des: 1.5 },
  { t: altoT - 0.2, ...cerca(TP.x - 1.0, TP.y - 0.3, 2.1, 2.6), des: 0.6 },
  { t: c[9], pos: [XT - 1.8, -4.5, 2.3], look: [RX, 14, 1.5], des: 0.3 },
  { t: camion9T - 0.2, pos: [XT - 2.6, -1.6, 2.1], look: [RX - 0.3, 6.5, 1.2], des: 0.4 },
  { t: ROMPE35 - 0.15, pos: [RX + 2.8, 0.2, 1.4], look: [RX, 4.6, 0.6], des: 0.5 },
  { t: c[10], pos: [XL + 2.4, -2.2, 2.25], look: [XL + 3.1, 1.2, 2.0], cut: true, des: 0.5 },
  { t: distanciaT - 0.3, pos: [XL + 1.8, -6.0, 3.6], look: [XL + 0.6, 30, 1.2], des: 0.3 },
  { t: c[11], ...cerca(XL - 2.3, 5.4, 2.1, 3.3, 0.4), des: 0.5 },
  { t: puestosT - 0.2, pos: [XL - 0.6, -2.0, 2.4], look: [XL - 4.0, 30, 1.6], des: 0.3 },
  { t: vigilanT + 0.2, pos: [XL - 0.8, 24, 2.4], look: [XL - 4.2, 60, 1.6], des: 0.3, glide: true },
  fs(c[12], [1.0, -7.2, 1.0], [1.0, 1.0, -0.7], { cut: true, des: 0.35 }),
  fs(hundeT - 0.2, [0.2, -5.8, 0.6], [0.2, 1.0, -0.4], { des: 0.4 }),
  fs(abajoT - 0.15, [1.4, -6.3, -0.2], [1.4, 0.5, -1.0], { des: 0.4 }),
  fs(c[13], [1.8, -8.2, 0.8], [1.8, 1.0, -0.8], { des: 0.3 }),
  fs(empujaT - 0.2, [1.6, -6.6, 0.4], [1.6, 0.8, -0.7], { des: 0.35 }),
  fs(creceT - 0.25, [2.2, -5.4, 0.5], [2.2, 0.8, -0.4], { des: 0.4 }),
  { t: c[14], pos: [XQ + 0.8, -3.2, 2.2], look: [XQ - 0.2, 6, 2.0], cut: true, des: 0.3 },
  { t: columpioT + 0.85, pos: [XQ - 0.4, -0.6, 2.0], look: [XQ - 0.5, 5, 1.6], des: 0.45 },
  { t: sube14T - 0.5, pos: [XQ + 1.2, -2.6, 2.6], look: [XQ - 0.1, 5, 2.4], des: 0.35 },
  { t: c[15], pos: [PILE.x + 0.5, 0.2, 1.75], look: [PILE.x, PILE.y, 1.3], cut: true, des: 0.45 },
  { t: 61.3, pos: [XC + 0.8, -3.6, 2.2], look: [XC + 4.6, 4.2, 1.4], des: 0.35 },
  { t: toneladasT - 0.5, pos: [PILE.x + 2.4, 1.0, 2.0], look: [PILE.x + 2.6, PILE.y, 1.6], des: 0.5 },
  { t: salieronT - 0.35, pos: [XC + 12.0, -5.6, 2.3], look: [XC + 13.4, 1.6, 1.6], des: 0.35 },
  { t: c[16], ...cerca(OX + 0.3, OY, 2.05, 2.7), cut: true, des: 0.55 },
  { t: LOOP, pos: [XL + 1.8, -5.5, 2.3], look: [XL - 0.2, 16, 1.8], cut: true, des: 0.3 },
];
k.shots(tomas);

// ---------- carteles (3 grandes, ninguno antes de 2,5 s) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('HIELO GRUESO', 3.0, c[1] - 0.1, 92);
grande('35 KM/H', treintaT - 0.1, c[10] - 0.15, 110);
{ const o = grande('LAGO LADOGA', invT - 0.2, c[16] - 0.1, 84); o.el.innerHTML = 'LAGO LADOGA<br>1941-1942'; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '1000px'; o.el.style.lineHeight = '1.05'; }
tag({ text: 'Oficial', en: () => O.punto(0, 1.95), off: [-180, -260], from: enojaT, to: manejanT - 0.25 });
tag({ text: 'Físicos', en: () => F1.punto(0, 1.95), off: [160, -300], from: fisT - 0.1, to: sitT - 0.3 });
tag({ text: 'Estudiante', en: () => E.punto(0, 1.95), off: [-150, -260], from: estT, to: aparT - 0.2 });
tag({ text: 'Hielo', en: () => mundo.localToWorld(V(XSx(c[12]) - 2.0, -0.05, -0.2)), off: [-120, -320], from: c[12] + 0.2, to: hundeT - 0.3 });
tag({ text: 'Ola', en: () => mundo.localToWorld(V(XSx(ola12T) + 2.2, -0.05, -ICE - 0.25)), off: [140, 280], from: ola12T - 0.1, to: c[13] - 0.1 });
tag({ text: 'Controlador', en: () => Ct.punto(0, 1.95), off: [170, -250], from: controlT, to: vigilanT + 0.1 });

// ---------- sonidos ----------
sfx(0.02, 'roll', 0.45); sfx(1.0, 'thud', 0.3); sfx(ROMPE0 - 0.15, 'thud', 0.6); sfx(ROMPE0 + 0.1, 'splash', 0.75);
sfx(c[1] + 0.1, 'puff', 0.25); sfx(manejanT, 'pop', 0.4);
sfx(c[3] + 0.15, 'drill', 0.55); sfx(aguantT, 'pop', 0.5); sfx(camion3T - 0.3, 'roll', 0.45);
sfx(aparT, 'tap', 0.45); sfx(aparT + 0.35, 'tap', 0.4); sfx(dibT, 'tap', 0.35);
sfx(pasarT, 'roll', 0.45); sfx(c[8] + 0.2, 'roll', 0.55); sfx(altoT - 0.1, 'pop', 0.45);
sfx(treintaT - 0.05, 'riser_to', 0.8); sfx(treintaT, 'boom', 0.45);
sfx(camion9T, 'roll', 0.5); sfx(ROMPE35 - 0.05, 'thud', 0.7); sfx(ROMPE35 + 0.25, 'splash', 0.8);
sfx(c[10] + 0.05, 'thud', 0.4); sfx(distanciaT, 'pop', 0.35);
sfx(c[12] + 0.2, 'roll', 0.35); sfx(hundeT, 'thud', 0.35); sfx(abajoT, 'splash', 0.35);
sfx(romperT - 0.45, 'riser_to', 0.6); sfx(romperT, 'thud', 0.75);
sfx(c[15] + 0.2, 'thud', 0.35); sfx(61.5, 'roll', 0.45); sfx(pesoFT - 0.3, 'puff', 0.35); sfx(LOOP + 0.05, 'roll', 0.4);
k.sacudir(ROMPE0, 0.08, 0.6); k.sacudir(ROMPE35, 0.1, 0.7); k.sacudir(romperT, 0.06, 0.5);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
const tm = new THREE.Vector3();
function lago(t) {
  hueco0.set(t >= LOOP || t > 5.5 ? -99 : t, t >= LOOP || t > 5.5 ? 99 : ROMPE0, 0.6);
  // gancho y loop
  if (t < c[1]) { const dip = 0.42 * prog(t, ROMPE0, ROMPE0 + 1.2), sink = 1.1 * prog(t, ROMPE0 + 0.05, ROMPE0 + 1.6); tr0.g.visible = true; tr0.set(XL, Y0(t), { dip, sink }); }
  else if (t >= LOOP) { tr0.g.visible = true; tr0.set(XL, YLOOP(t)); }
  else tr0.g.visible = false;
  lejos.forEach((tr, i) => { const y = 60 + ((t * 3.0 + i * 31) % 110); tr.set(XL + (i % 2 ? -1.6 : 1.6), i % 2 ? 230 - y : y, { rot: i % 2 ? 0 : Math.PI }); });
  // reglas y garitas
  const reglas = t >= c[10] && t < c[12];
  const kv = reglas ? back(lin(t, c[10] - 0.1, c[10] + 0.3)) : 0; cartelV.visible = kv > 0.01; cartelV.scale.setScalar(Math.max(kv, 0.001));
  banderines.forEach(([f, b], i) => { const s = reglas ? back(lin(t, distanciaT - 0.5 + i * 0.07, distanciaT - 0.2 + i * 0.07)) : 0; f.visible = s > 0.01; f.scale.setScalar(Math.max(s, 0.001)); b.scale.x = 1 + 0.08 * Math.sin(t * 7 + i); });
  garitas.forEach(({ g, b }, i) => { const s = reglas ? back(lin(t, puestosT - 0.3 + i * 0.16, puestosT + i * 0.16)) : 0; g.visible = s > 0.01; g.scale.setScalar(Math.max(s, 0.001)); b.scale.x = 1 + 0.1 * Math.sin(t * 6 + i); });
  fila.forEach((tr, i) => { tr.g.visible = reglas; tr.set(XL + 1.6, 12 + i * 18 + 1.6 * (t - c[10]), { rot: Math.PI }); });
  if (reglas && t >= c[11] - 0.3) { const ola = Math.sin(t * 5), br = mezclar(BANDERA, POSES.quieto, t > vigilanT ? 0.0 : 0);
    Ct.posar(vivo({ x: XL - 2.3, y: 5.4, cara: t > controlT ? 'feliz' : 'serio', brazos: BANDERA }, t, 3));
    const h = manoMundo(Ct, BANDERA); banderinCtrl.visible = true; banderinCtrl.position.set(h.x, h.y - 0.05, h.z - 0.35); banderinCtrl.rotation.y = 0.3 * ola; telaCtrl.scale.x = 1 + 0.1 * Math.sin(t * 9); }
  else banderinCtrl.visible = false;
}

function puesto(t) {
  humo.forEach((h, i) => { const u = ((t * 0.35) + h.f) % 1; ver(h.m, true, XP + 1.2 + 0.4 * u + 0.15 * Math.sin(u * 6 + i), HY + 1.0, 5.0 + 2.6 * u, 0.35 + 0.9 * u, 0.35 + 0.9 * u, 0.6 * (1 - u)); });
  bandera.scale.x = 1 + 0.06 * Math.sin(t * 6); bandera.rotation.y = 0.05 * Math.sin(t * 4);
  taladro.visible = false; testigo.visible = false; hoja.visible = false; gorroMano.visible = false; pasa.g.visible = false;
  agujeroP.visible = t >= c[3] && t < c[16]; agujeroP.scale.setScalar(Math.max(0.3, prog(t, c[3], midT + 0.5)));
  if (t < c[4]) {
    const grita = t > manejanT - 0.2 && t < c[3];
    O.posar(vivo({ x: OX, y: OY, cara: t < enojaT - 0.1 ? 'serio' : t < c[3] + 0.4 ? 'enojado' : t < aguantT ? 'canchero' : 'sorpresa', brazos: grita ? mezclar(GRITA, POSES.jarras, 0.5 + 0.5 * Math.sin(t * 9)) : t < c[3] ? 'jarras' : CRUZA,
      alto: hop(t, manejanT - 0.1, 0.1, 0.3) + hop(t, aguantT, 0.08, 0.3), ladeo: grita ? 7 * Math.sin(t * 11) : 0 }, t, 0));
    if (t < c[3] + 0.05) Ch.posar(vivo({ x: CHX, y: CHY, cara: t < carganT ? 'triste' : 'serio', brazos: t > carganT - 0.2 ? ENCOGE : 'quieto', alto: 0.02 * Math.abs(Math.sin(t * 10)) }, t, 1));
    else { const gira = t < aguantT - 0.25, a = t * 9;
      Ch.posar(vivo({ x: CHX, y: CHY - 0.2, cara: gira ? 'serio' : 'feliz', brazos: gira ? TALADRA : MUESTRA, aplastar: gira ? 0.95 + 0.03 * Math.sin(a) : 1, alto: hop(t, aguantT, 0.12, 0.35) }, t, 1));
      if (gira) { taladro.visible = true; taladro.position.set(XP + 1.35, 2.3, -0.1 * prog(t, c[3], aguantT - 0.3)); taladro.rotation.z = a; }
      const kc = popIn(t, aguantT - 0.3, c[4] + 1); testigo.visible = kc > 0.01; testigo.position.set(XP + 2.2, 2.2, 0); testigo.scale.setScalar(Math.max(kc, 0.001)); }
    if (t > camion3T - 1.2) { pasa.g.visible = true; pasa.set(XP - 9 + 6.0 * (t - camion3T + 1.2), 6.0, { rot: rad(90), rueda: 6.0 * t }); }
  } else {   // final: el oficial mira el papel y se saca la gorra
    const saca = prog(t, pesoFT - 0.35, pesoFT + 0.15);
    const br = saca > 0.02 ? mezclar(SOSTIENE, SACA, saca) : SOSTIENE;
    O.posar(vivo({ x: OX, y: OY, cara: t < pesoFT - 0.4 ? 'sorpresa' : 'triste', brazos: br, sinSombrero: saca > 0.4, inclina: 4 * saca }, t, 0));
    const hl = manoMundo(O, SOSTIENE); hoja.visible = true; hoja.position.set(hl.x - 0.25, hl.y - 0.12, hl.z + 0.05); hoja.rotation.set(rad(-15), 0, Math.atan2(camera.position.x - hl.x, -(camera.position.y - hl.y)));
    if (saca > 0.4) { const h = manoMundo(O, br); gorroMano.visible = true; gorroMano.position.set(h.x, h.y - 0.05, h.z + 0.08); gorroMano.rotation.z = Math.atan2(camera.position.x - h.x, -(camera.position.y - h.y)); gorroMano.rotation.y = -0.4; }
    E.posar(vivo({ x: OX + 1.9, y: OY + 0.2, cara: t > pesoFT ? 'sonrisa' : 'normal', brazos: 'quieto' }, t, 2));
  }
}

function prueba(t) {
  const test = t >= c[6] && t < c[10];
  rec.set(t, test ? sigLake : () => 0, test ? 1 : 0.2);
  [tr10, tr20, tr30, tr35].forEach(tr => { tr.g.visible = false; });
  if (t < c[8]) { tr10.g.visible = true; tr10.set(RX, yPasa(t, PASS10, 4.0)); tr20.g.visible = t > ponenT; tr20.set(RX, yPasa(t, PASS20, 6.0)); }
  else if (t < c[9]) { tr30.g.visible = true; tr30.set(RX, yPasa(t, PASS30, 9.0)); }
  else { tr35.g.visible = true; const dip = 0.35 * prog(t, ROMPE35, ROMPE35 + 1.2), sink = 0.8 * prog(t, ROMPE35 + 0.05, ROMPE35 + 1.7); tr35.set(RX, Y35(t), { dip, sink }); }
  hueco35.set(t >= c[9] ? t : -99, ROMPE35, 33.5);
  ondas.forEach((m, i) => { const u = ((t - 32.6) * 0.8 + i / 4) % 1; m.visible = t > 32.6 && t < ROMPE35 + 0.4; if (!m.visible) return;
    m.position.set(RX, Y35(t) - 4.5 - 1.2 * u, 0.02); m.scale.set(1.0 + 1.8 * u, 0.6 + 1.0 * u, 1); m.material.opacity = 0.85 * (1 - u); });
  salpica.forEach(s => { const u = (t - ROMPE35 - 0.15) / 0.8; ver(s.m, u > 0 && u < 1, RX + Math.cos(s.a) * s.v * u, 4.4 - 0.5 * u, 0.2 + Math.abs(Math.sin(s.a)) * s.v * 1.2 * u - 2.2 * u * u, 0.18 * (1 - u) + 0.05); });
  const mira = t >= c[7];
  E.posar(vivo({ x: TP.x - 1.0, y: TP.y - 0.3, cara: t < noesT - 0.1 ? 'normal' : t < rayaT ? 'neutro' : t < altoT - 0.2 ? 'serio' : t < c[9] + 0.5 ? 'sorpresa' : 'triste',
    brazos: t >= altoT - 0.2 && t < c[9] + 0.3 ? TAPA : mira ? ACERCA : 'quieto', alto: hop(t, altoT - 0.1, 0.12, 0.35), ladeo: t > noesT - 0.1 && t < rayaT ? 10 : 0 }, t, 2));
}

function lab(t) {
  recLab.set(t, sigLab, t > c[5] ? 1 : 0.2);
  F1.posar(vivo({ x: XB - 1.5, y: 4.4, cara: t < fisT ? 'serio' : t < sitT ? 'sorpresa' : t < c[5] + 0.5 ? 'triste' : 'normal', brazos: t < c[5] ? habla(t) : 'quieto' }, t, 4));
  F2.posar(vivo({ x: XB + 1.8, y: 4.4, cara: t < c[5] ? 'serio' : t < doblaT ? 'normal' : 'sorpresa', brazos: t > doblaT ? ARRIBA : CRUZA, alto: hop(t, doblaT, 0.1, 0.3) }, t, 5));
  const arma = t >= estT - 0.2;
  E.posar(vivo({ x: XB + 0.25, y: 4.3, cara: !arma ? 'normal' : t < dibT ? 'serio' : 'feliz', brazos: arma ? mezclar(ARMA, ACERCA, 0.5 + 0.5 * Math.sin(t * 6)) : 'quieto', inclina: arma ? 5 : 0 }, t, 2));
}

function ciudad(t) {
  FILA.forEach((p, i) => { p.posar(oculto); bolsas[i].visible = false; });
  pila.forEach(b => { b.visible = false; }); cartelPila.visible = false; trLlega.g.visible = false;
  if (t < c[2]) {
    FILA.forEach((p, i) => { const x = XC - 3.6 + i * 0.95 + (i > 1 ? 0.6 : 0), y = 6.0 + 0.12 * (i % 2);
      p.posar(vivo({ x: x + 0.04 * Math.sin(t * 0.8 + i), y, cara: i === 2 ? (t > hambreT - 0.2 ? 'triste' : 'serio') : de2(i), brazos: BOLSA, aplastar: 1 - 0.02 * Math.sin(t * 2 + i) }, t, i * 1.3));
      const h = manoMundo(p, BOLSA); bolsas[i].visible = true; bolsas[i].position.set(h.x, h.y - 0.04, h.z - 0.14); bolsas[i].rotation.z = p.raiz.rotation.z; });
  } else {
    pila.forEach((b, i) => { const s = back(lin(t, c[15] + 0.15 + i * 0.12, c[15] + 0.45 + i * 0.12)); b.visible = s > 0.01; b.scale.set(Math.max(s, 0.001), Math.max(s, 0.001), Math.max(s, 0.001)); b.position.copy(b.userData.p); });
    const kc = back(lin(t, toneladasT - 0.9, toneladasT - 0.6)); cartelPila.visible = kc > 0.01; cartelPila.scale.setScalar(Math.max(kc, 0.001));
    trLlega.g.visible = true; trLlega.set(XC - 1.5 - Math.max(0, 7.5 * (1 - (t - c[15]) / 2.2)), 1.6, { rot: rad(90), rueda: 5 * t });
    FILA.forEach((p, i) => { const t0 = salieronT - 0.35 + i * 0.42, t1 = t0 + 1.0; if (t > t1 + 0.4 || t < t0 - 0.3) return;
      const sube = prog(t, t1, t1 + 0.4);
      const xf = XC + 13.9 + ((i % 3) - 1) * 0.55, cam = camina(t, t0, t1, XC + 11.2, xf, -1.0); p.posar({ ...cam, y: lerp(-1.0, 0.3 + 0.5 * (i % 2), sube), alto: 1.25 * sube, cara: i % 2 ? 'serio' : 'triste', t }); });
  }
}
const de2 = i => ['serio', 'neutro', 'triste', 'serio', 'neutro'][i];

function corte(t) {
  const upd = (P, top = 'todo') => { for (let i = 0; i < P.p.count; i++) { const esArriba = P.z0[i] > 0; const d = dIce(P.x0[i] + X0S, t); P.p.setZ(i, P.z0[i] + (top === 'arriba' ? (esArriba ? d : 0) : d)); } P.p.needsUpdate = true; };
  upd(hieloCara); upd(aguaCara, 'arriba'); upd(banda); upd(bordeSup); upd(bordeInf);
  const tp = tiraG.attributes.position; for (let i = 0; i < tp.count; i++) tp.setZ(i, dIce(tiraX0[i] + X0S, t)); tp.needsUpdate = true; tiraG.computeVertexNormals();
  banda.m.material.opacity = 0.9 * clamp01(secW(t) / 0.12);
  const xt = XSx(t), d0 = dIce(xt, t), sl = (dIce(xt + 0.8, t) - dIce(xt - 0.8, t)) / 1.6;
  trS0.position.set(xt, 1.2, d0); trS0.rotation.set(0, -Math.atan(sl), 0); trS.set(0, 0, { rueda: xt * 1.5 });
  const xc = xt + 2.2, br = prog(t, romperT - 0.1, romperT + 0.25);
  grietaS.visible = br > 0.02; grietaS.position.set(xc, -0.03, dIce(xc, t)); grietaS.scale.set(1.3, 1, br * 1.2);
  astillas.forEach(m => { const u = t - romperT; m.visible = u > 0 && u < 1.0; if (!m.visible) return; const d = m.userData;
    m.position.set(xc + Math.cos(d.a) * d.sp * u * 0.6, -0.1, dIce(xc, t) + Math.sin(d.a) * d.sp * u - 1.8 * u * u); m.rotation.set(u * 6, u * 4, 0); });
  flechas.forEach((m, i) => { const kk = t > c[13] ? popIn(t, empujaT - 0.3, romperT + 0.3) : popIn(t, ola12T - 0.3, c[13] + 0.2); m.visible = kk > 0.02; if (!m.visible) return;
    const x = xt + 0.8 + i * 0.8 + 0.3 * ((t * 1.5) % 1); m.position.set(x, -0.08, -ICE - 0.5 + dIce(x, t) * 0.6); m.scale.setScalar(kk); });
  algas.forEach((a, i) => { a.rotation.y = 0.25 * Math.sin(t * 1.6 + i); });
}

function plaza(t) {
  mecer(t);
  const th = (0.25 + 0.5 * prog(t, columpioT, sube14T + 0.4)) * Math.sin(2.3 * (t - c[14]) - 0.6);
  columpio.rotation.y = th;
  const sx = PIV.x - Math.sin(th) * LEN, sz = PIV.z - Math.cos(th) * LEN;
  Nena.posar(vivo({ x: sx, y: PIV.y + 0.05, alto: sz + 0.04 - 1.02 * 0.55 + 0.02, cara: t < empuja14T ? 'sonrisa' : t < sube14T ? 'sorpresa' : 'feliz', brazos: AGARRA, piernas: SENTADA, inclina: rad(0) + th * 40 }, t, 6));
  const empuja = clamp01((th - 0.1) / 0.4);
  Pd.posar(vivo({ x: PIV.x - 2.45, y: PIV.y - 0.3, cara: t > empuja14T ? 'feliz' : 'sonrisa', brazos: mezclar(POSES.quieto, EMPUJA, 0.3 + 0.7 * empuja), inclina: -6 * empuja }, t, 7));
}

function copitos(t, on) {
  const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
  copos.forEach((m, i) => { if (!on) { m.visible = false; return; } const u = ((t * 0.5 + i * 0.137) % 4 + 4) % 4;
    ver(m, true, cx - 3 + ((i * 7.31) % 6) + 0.25 * Math.sin(t * 1.2 + i), cy + 1.5 + ((i * 3.7) % 7), cz + 1.8 - u, 0.035 + 0.02 * (i % 3), 0.035 + 0.02 * (i % 3), 0.9); });
}

const SETS = [[XL, lago], [XP, puesto], [XT, prueba], [XB, lab], [XC, ciudad], [XS, corte], [XQ, plaza]];
k.run(t => {
  const x = camera.position.x;
  TODOS.forEach(p => p.posar(oculto)); bolsas.forEach(b => { b.visible = false; });
  for (const [X, g] of grupos) g.visible = Math.abs(x - X) < 35;
  for (const [X, f] of SETS) if (Math.abs(x - X) < 35) f(t);
  copitos(t, !(Math.abs(x - XB) < 35 || Math.abs(x - XS) < 35));
});
// las tomas del corte siguen al camión: se actualizan ANTES de mover la cámara
{ const dibujar = window.renderFrame; window.renderFrame = t => { for (const [s, dx, ldx] of FOL) { const tt = Math.max(t, s.t); s.pos[0] = XSx(tt) + dx; s.look[0] = XSx(tt) + ldx; } dibujar(t); }; window.renderFrame(0); }
