// "Le pegó BOMBAS a 1.000 murciélagos… y quemaron su propia base" (historia, lote 5) — pasado al look nuevo (23-dic-2026)
// sin tocar guion, voz ni tiempos. Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha,
// y hacia el fondo, z arriba. Decorados, lado a lado en x:
//   CONSULTORIO (0): el dentista (bata) le pega la cápsula roja al murciélago; sillón, torno, el mapa de la ciudad.
//   CUARTEL (60): los dos generales (caqui) se ríen detrás del escritorio; el mapa militar; la carta sale volando.
//   CASA BLANCA (120): la carta entra por la ventana y cae en el escritorio; el funcionario anota "NO ESTÁ LOCO".
//   CUEVA (180): el desierto, la boca de la cueva, el remolino de murciélagos y los soldados con redes.
//   LABORATORIO (240, cuarto ancho, se recorre con viajes): balanza "14 g" -> heladera con bandejas de hielo -> el tubo
//              con 26 bandejas -> el pizarrón del plan y la maqueta de casitas de madera y papel.
//   BASE (300): la mesa de la prueba al sol, el camarógrafo, la torre de control, los hangares, el portón con candado.
//   ALERO (360): el rincón oscuro bajo el alero; la bomba común que rebota en el techo.
//   DORMITORIO (420): el gato que se mete debajo de la cama.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, relleno, back, popIn, hop, vivo, camina, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';
import { kitCiudad } from '/lib/look2d_ciudad.js';

const k = await montar('murcielagos');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, texto, traer, personaje, en } = L;
const azar = rng(43), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const XA = 0, XB = 60, XC = 120, XD = 180, XE = 240, XF = 300, XG = 360, XH = 420, F = 5.5;

// ---------- tiempos ----------
const milT = at('mil');
const dentT = at('dentista', c[1]);
const rienT = at('rien', c[2]), ratT = at('ratones', c[2]), volT = at('voladores', c[2]);
const casaT = at('casa', c[3]), alguT = at('alguien', c[3]), anotaT = at('anota', c[3]), esteT = at('este', c[3]), locoT = at('loco', c[3]);
const murc4T = at('murcielagos', c[4]);
const catT = at('catorce', c[5]), gramT = at('gramos', c[5]), bombaT = at('bomba', c[5]), capsT = at('capsula', c[5]), pegT = at('pegada', c[5]);
const duerT = at('duermen', c[6]), frioT = at('frio', c[6]), bandT = at('bandejas', c[6]);
const metenT = at('meten', c[7]), veintT = at('veintiseis', c[7]), band7T = at('bandejas', c[7]), masT = at('mas', c[7]), mil7T = at('mil', c[7]);
const planT = at('plan', c[8]), paraT = at('paracaidas', c[8]), amanT = at('amanecer', c[8]), escoT = at('escondan', c[8]), techT = at('techos', c[8]);
const maderaT = at('madera', c[9]), papelT = at('papel', c[9]);
const cadaT = at('cada', c[10]), incenT = at('incendio', c[10]), nadieT = at('nadie', c[10]);
const filmT = at('filmacion', c[11]), solT = at('sol', c[11]), despT = at('despierta', c[11]);
const vanT = at('van', c[12]), volandoT = at('volando', c[12]);
const torreT = at('torre', c[13]), hangT = at('hangares', c[13]);
const quemT = at('queman', c[14]);
const rinT = at('rincon', c[15]), oscT = at('oscuro', c[15]), comoT = at('como', c[15]), meteT = at('mete', c[15]), camaT = at('cama', c[15]);
const bomb16T = at('bomba', c[16]), comunT = at('comun', c[16]), llegaT = at('llega', c[16]);
const nuevoT = at('nuevo', c[17]), quem17T = at('quemaron', c[17]);
const funcT = at('funciono', c[18]), ladoT = at('lado', c[18]);
const DESPEGA = vanT - 0.1, BOMBA_REBOTE = comunT - 0.05;

// ---------- materiales ----------
const [revoque, tablas, arenaP, chapa] = await Promise.all([L.pbr('beige_wall_001', 0.5), L.pbr('brown_planks_05', 0.8),
  L.pbr('beige_wall_001', 0.45, [2.0, 1.6, 1.1]), L.pbr('corrugated_iron', 0.35, [0.85, 0.85, 0.82])]);
const pintada = col => { const m = revoque.clone(); m.color.setRGB(...col); return m; };
const techo = plano([0.94, 0.94, 0.92], false);
const metal = liso([0.6, 0.62, 0.65], 0.3), gris = toon([0.55, 0.57, 0.60], 0.7), negro = toon([0.08, 0.08, 0.10], 0.7), blanco = toon([0.95, 0.95, 0.93], 0.8);
const madera = liso([0.35, 0.20, 0.10], 0.6), maderaO = toon([0.55, 0.34, 0.17], 0.72), maderaC = toon([0.78, 0.58, 0.34], 0.75), rojo = toon([0.85, 0.14, 0.12], 0.72);
const azulT = toon([0.18, 0.45, 0.75], 0.72), crema = toon([0.96, 0.92, 0.80], 0.86), oro = toon([1.0, 0.78, 0.18], 0.6);
const roca = toon([0.62, 0.38, 0.22], 0.7), rocaO = toon([0.48, 0.28, 0.16], 0.7), cactusM = toon([0.30, 0.55, 0.28], 0.72), hielo = toon([0.70, 0.88, 0.98], 0.85), oscuro = plano([0.02, 0.015, 0.03]);
const vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25), papelM = toon([0.97, 0.94, 0.82], 0.9);
await L.cargarPiezas();
const R = await relleno(L, ['casa', 'oficina', 'negocio', 'taller', 'calle'], 31);
const I = kitInterior(L, R), K = I.K || 1.25;
const C = kitCiudad(L, null, 7);
const fx = efectos(L), { lienzo, bolaTex, llamaTex, figura, ver, llamaEn, manoMundo } = fx;
const { arbol, HOJA, mecer } = decorado(L, {}, 5);
const meter = (o, g) => { g.add(o); return o; };
const rotulo = (txt, alto, color, x, y, z, ancho, familia = 'cartel') => { const t = texto(txt, alto, color, { ancho, familia }); t.position.set(x, y, z); return t; };
/** Lámina con dibujo de canvas, en la pared del fondo (mira a -y). */
const lamina = (tex, w, h, loc, padre) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(Math.PI / 2),
  new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.9, 0.9, 0.9), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  m.position.set(...loc); padre.add(m); return m; };
const grupos = [];
const sala = (X, an, pared, franjaMat, piso) => { const g = en(new THREE.Group()); mundo.add(g); grupos.push([X, g]);
  if (piso) piso(); else I.baldosas(X, an, -3, F, 0.6, [0.88, 0.89, 0.86], [0.76, 0.78, 0.76]);
  I.cuarto(X, an, F, 3.9, pintada(pared), techo); if (franjaMat) I.franja(X, an, F, 1.1, franjaMat); return g; };
const exterior = X => { const g = en(new THREE.Group()); mundo.add(g); grupos.push([X, g]); return g; };

// ---------- el murciélago (mira a cámara; alas en el plano x-z) ----------
const batM = toon([0.30, 0.24, 0.38], 0.68), alaM = toon([0.20, 0.15, 0.27], 0.7), panzaM = toon([0.62, 0.52, 0.68], 0.75), rosaM = toon([0.92, 0.55, 0.62], 0.8);
alaM.side = THREE.DoubleSide;
const esfG = new THREE.SphereGeometry(1, 14, 10), conoG = new THREE.ConeGeometry(1, 1, 8).rotateX(Math.PI / 2), cajaG = new THREE.BoxGeometry(1, 1, 1), capsG = new THREE.CylinderGeometry(1, 1, 1, 12).rotateZ(Math.PI / 2);
const WING = [[0, 0.02], [0.08, 0.075], [0.17, 0.095], [0.27, 0.07], [0.33, 0.0], [0.27, -0.005], [0.245, -0.065], [0.2, -0.025], [0.158, -0.085], [0.112, -0.035], [0.062, -0.075], [0.022, -0.03]];
const alaG = new THREE.ShapeGeometry(new THREE.Shape(WING.map(p => new THREE.Vector2(p[0], p[1])))).rotateX(Math.PI / 2);
const BATS = [];
function murci(padre, s = 1, f = azar() * 9) {
  const g = new THREE.Group(); padre.add(g); g.scale.setScalar(s); const cu = new THREE.Group(); g.add(cu);
  const m = (geo, mat, pos, sc, p2 = cu) => { const o = new THREE.Mesh(geo, mat); o.position.set(...pos); o.scale.set(...sc); o.castShadow = true; p2.add(o); return o; };
  m(esfG, batM, [0, 0, 0], [0.07, 0.06, 0.09]); m(esfG, panzaM, [0, -0.04, -0.005], [0.048, 0.03, 0.068]);
  m(esfG, batM, [0, 0, 0.13], [0.07, 0.062, 0.064]);
  for (const sx of [-1, 1]) { m(conoG, batM, [sx * 0.042, 0, 0.2], [0.028, 0.028, 0.075]).rotation.y = sx * 0.4; m(conoG, rosaM, [sx * 0.043, -0.016, 0.196], [0.015, 0.015, 0.05]).rotation.y = sx * 0.4; }
  const abiertos = [], cerrados = [];
  for (const sx of [-1, 1]) { abiertos.push(m(esfG, blanco, [sx * 0.027, -0.048, 0.14], [0.021, 0.021, 0.021]), m(esfG, negro, [sx * 0.027, -0.066, 0.138], [0.011, 0.011, 0.011]));
    cerrados.push(m(cajaG, negro, [sx * 0.027, -0.062, 0.138], [0.03, 0.006, 0.006])); }
  m(esfG, rosaM, [0, -0.062, 0.115], [0.012, 0.01, 0.01]);
  for (const sx of [-1, 1]) m(conoG, blanco, [sx * 0.012, -0.058, 0.095], [0.006, 0.006, 0.016]).rotation.x = Math.PI;
  const alas = [-1, 1].map(sx => { const a = new THREE.Group(); a.position.set(sx * 0.045, 0, 0.05); cu.add(a); const w = new THREE.Mesh(alaG, alaM); w.scale.x = sx; w.castShadow = true; a.add(w); return a; });
  const caps = new THREE.Group(); caps.position.set(0, -0.07, 0.0); cu.add(caps);
  m(capsG, rojo, [0, 0, 0], [0.075, 0.026, 0.026], caps); m(capsG, gris, [0.045, 0, 0], [0.018, 0.013, 0.013], caps);
  const B = { g, cu, alas, caps, f,
    set(t, { x, y, z, flap = 0, sleep = 0, conCaps = true, rotY = 0, esc = 1, speed = 15 } = {}) {
      g.visible = esc > 0.01; if (!g.visible) return; if (x !== undefined) g.position.set(x, y, z); g.scale.setScalar(s * esc); g.rotation.y = rotY;
      const a = sleep > 0.5 ? -1.0 : flap ? 0.15 + 0.6 * Math.sin(t * speed + f) * flap : 0.25 + 0.05 * Math.sin(t * 2 + f);
      alas[0].rotation.y = a; alas[1].rotation.y = -a; alas.forEach(w => { w.scale.x = sleep > 0.5 ? 0.55 : 1; });
      abiertos.forEach(o => { o.visible = sleep <= 0.5; }); cerrados.forEach(o => { o.visible = sleep > 0.5; });
      caps.visible = conCaps; cu.position.z = flap ? 0.012 * Math.sin(t * speed + f + 1) : 0;
    } };
  g.visible = false; BATS.push(B); return B;
}
// ---------- el gato ----------
const naranja = toon([0.95, 0.55, 0.18], 0.72), naranjaO = toon([0.80, 0.40, 0.10], 0.72);
function gato(padre) {
  const g = new THREE.Group(); padre.add(g); const cu = new THREE.Group(); g.add(cu);
  const m = (geo, mat, pos, sc, p2 = cu) => { const o = new THREE.Mesh(geo, mat); o.position.set(...pos); o.scale.set(...sc); o.castShadow = true; p2.add(o); return o; };
  m(esfG, naranja, [0, 0, 0.36], [0.30, 0.15, 0.15]); m(esfG, crema, [-0.06, -0.06, 0.32], [0.2, 0.1, 0.1]);
  for (const sx of [-0.12, 0.05, 0.18]) m(cajaG, naranjaO, [sx, -0.13, 0.42], [0.04, 0.02, 0.12]);
  const patas = [];
  for (const sx of [-0.19, 0.18]) for (const sy of [-0.07, 0.07]) { const p = new THREE.Group(); p.position.set(sx, sy, 0.32); cu.add(p); cil(0.034, 0.32, [0, 0, -0.16], naranja, 8, p); patas.push(p); m(esfG, crema, [0, -0.01, -0.31], [0.042, 0.042, 0.042], p); }
  const cab = new THREE.Group(); cab.position.set(-0.30, 0, 0.55); cu.add(cab);
  m(esfG, naranja, [0, 0, 0], [0.14, 0.135, 0.13], cab);
  for (const s of [-1, 1]) { m(conoG, naranja, [s * 0.075, 0, 0.13], [0.05, 0.05, 0.1], cab); m(conoG, rosaM, [s * 0.075, -0.02, 0.12], [0.028, 0.028, 0.06], cab); }
  for (const s of [-1, 1]) { m(esfG, blanco, [s * 0.05, -0.115, 0.025], [0.034, 0.034, 0.034], cab); m(esfG, negro, [s * 0.05, -0.143, 0.025], [0.019, 0.019, 0.022], cab); }
  m(esfG, rosaM, [0, -0.135, -0.02], [0.02, 0.02, 0.02], cab); m(esfG, crema, [0, -0.11, -0.055], [0.055, 0.035, 0.035], cab);
  const cola = new THREE.Group(); cola.position.set(0.28, 0, 0.42); cu.add(cola);
  cola.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.14, 0, 0.12), V(0.18, 0, 0.32), V(0.12, 0, 0.42)]), 16, 0.032, 8), naranja));
  return { g, cu, cab, cola, patas };
}

// ---------- texturas de canvas ----------
const tinta = '#1e1428';
const mapaTex = lienzo(512, 384, g => {
  g.fillStyle = tinta; g.fillRect(0, 0, 512, 384); g.fillStyle = '#8fc7e8'; g.fillRect(10, 10, 492, 364);
  g.fillStyle = '#e9d8a6'; g.beginPath(); g.moveTo(280, 10); g.bezierCurveTo(460, 80, 380, 210, 480, 300); g.lineTo(502, 374); g.lineTo(250, 374);
  g.bezierCurveTo(180, 270, 320, 180, 210, 100); g.closePath(); g.fill(); g.strokeStyle = tinta; g.lineWidth = 5; g.stroke();
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 3 ? '#c8443a' : '#a0522d'; g.fillRect(318 + (i % 4) * 18, 180 + Math.floor(i / 4) * 18, 12, 12); }
  g.strokeStyle = '#d6302a'; g.lineWidth = 9; g.beginPath(); g.arc(350, 212, 62, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(30,20,40,0.25)'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * 85, 10); g.lineTo(i * 85, 374); g.stroke(); g.beginPath(); g.moveTo(10, i * 62); g.lineTo(502, i * 62); g.stroke(); } });
const muelaTex = lienzo(256, 320, g => {
  g.fillStyle = tinta; g.fillRect(0, 0, 256, 320); g.fillStyle = '#fff7e0'; g.fillRect(10, 10, 236, 300);
  g.fillStyle = '#ffffff'; g.strokeStyle = tinta; g.lineWidth = 8; g.beginPath(); g.moveTo(56, 100); g.bezierCurveTo(50, 30, 115, 40, 128, 66);
  g.bezierCurveTo(141, 40, 206, 30, 200, 100); g.bezierCurveTo(200, 170, 180, 270, 158, 266); g.lineTo(140, 190); g.lineTo(116, 190); g.lineTo(98, 266);
  g.bezierCurveTo(76, 270, 56, 170, 56, 100); g.fill(); g.stroke();
  g.fillStyle = tinta; g.beginPath(); g.arc(102, 104, 8, 0, 7); g.arc(154, 104, 8, 0, 7); g.fill(); g.lineWidth = 6; g.beginPath(); g.arc(128, 122, 22, 0.25, Math.PI - 0.25); g.stroke(); });
const mapaMilTex = lienzo(512, 352, g => {
  g.fillStyle = tinta; g.fillRect(0, 0, 512, 352); g.fillStyle = '#d9e3c2'; g.fillRect(10, 10, 492, 332);
  g.strokeStyle = '#8a9a6a'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(10, 24 + i * 28); g.bezierCurveTo(160, 10 + i * 30, 330, 50 + i * 24, 502, 30 + i * 27); g.stroke(); }
  for (const [x0, y0, x1, y1] of [[80, 280, 300, 120], [120, 320, 420, 200]]) { g.strokeStyle = '#c8443a'; g.lineWidth = 12; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    const a = Math.atan2(y1 - y0, x1 - x0); g.fillStyle = '#c8443a'; g.beginPath(); g.moveTo(x1 + Math.cos(a) * 26, y1 + Math.sin(a) * 26); g.lineTo(x1 + Math.cos(a + 2.4) * 30, y1 + Math.sin(a + 2.4) * 30); g.lineTo(x1 + Math.cos(a - 2.4) * 30, y1 + Math.sin(a - 2.4) * 30); g.fill(); }
  g.fillStyle = '#2b3d7a'; for (const [x, y] of [[380, 90], [430, 140], [250, 250]]) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); } });
const banderaTex = lienzo(380, 200, g => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#c8303a'; g.fillRect(0, i * 200 / 13, 380, 200 / 13 + 1); }
  g.fillStyle = '#2b3d7a'; g.fillRect(0, 0, 160, 108); g.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(14 + (i % 6) * 26, 12 + Math.floor(i / 6) * 21, 4, 0, 7); g.fill(); } });
const tiza = (w, h, pintar) => lienzo(w, h, g => { g.strokeStyle = 'rgba(245,245,235,0.95)'; g.fillStyle = 'rgba(245,245,235,0.95)'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; pintar(g); });
const pizTex = [
  tiza(1024, 600, g => { g.font = '800 92px Montserrat'; g.fillText('EL PLAN', 40, 110); g.beginPath(); g.moveTo(40, 130); g.lineTo(400, 130); g.stroke(); }),
  tiza(1024, 600, g => { // avión, el tubo y el paracaídas
    g.beginPath(); g.moveTo(80, 230); g.lineTo(330, 230); g.moveTo(140, 230); g.lineTo(210, 180); g.lineTo(250, 230); g.moveTo(150, 230); g.lineTo(200, 275); g.lineTo(240, 230); g.moveTo(80, 230); g.lineTo(60, 200); g.stroke();
    g.beginPath(); g.arc(300, 360, 70, Math.PI, 0); g.closePath(); g.stroke(); for (const dx of [-70, 0, 70]) { g.beginPath(); g.moveTo(300 + dx, 360); g.lineTo(300, 450); g.stroke(); }
    g.strokeRect(285, 450, 30, 80); g.setLineDash([12, 14]); g.beginPath(); g.moveTo(250, 270); g.quadraticCurveTo(280, 300, 300, 290); g.stroke(); }),
  tiza(1024, 600, g => { g.beginPath(); g.moveTo(440, 520); g.lineTo(980, 520); g.stroke(); g.beginPath(); g.arc(710, 520, 70, Math.PI, 0); g.stroke();
    for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 7; g.beginPath(); g.moveTo(710 + Math.cos(a) * 92, 520 + Math.sin(a) * 92); g.lineTo(710 + Math.cos(a) * 125, 520 + Math.sin(a) * 125); g.stroke(); } }),
  tiza(1024, 600, g => { for (let i = 0; i < 4; i++) { const x = 480 + i * 130, y = 330; g.strokeRect(x, y, 90, 70); g.beginPath(); g.moveTo(x - 15, y); g.lineTo(x + 45, y - 50); g.lineTo(x + 105, y); g.stroke(); }
    g.strokeStyle = '#ff8a7a'; g.fillStyle = '#ff8a7a'; for (let i = 0; i < 4; i++) { const x = 525 + i * 130; g.beginPath(); g.moveTo(x - 40, 150); g.quadraticCurveTo(x - 10, 230, x - 30, 290); g.stroke();
      g.beginPath(); g.moveTo(x - 30, 305); g.lineTo(x - 46, 278); g.lineTo(x - 14, 280); g.closePath(); g.fill(); } }),
];
const flechaTex = lienzo(128, 192, g => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(44, 10); g.lineTo(84, 10); g.lineTo(84, 110); g.lineTo(116, 110); g.lineTo(64, 182); g.lineTo(12, 110); g.lineTo(44, 110); g.closePath();
  g.lineWidth = 12; g.strokeStyle = tinta; g.stroke(); g.fillStyle = '#e5352b'; g.fill(); });
const zTex = lienzo(128, 128, g => { g.font = '800 110px Montserrat'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = tinta; g.strokeText('Z', 64, 104); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 104); });

// ============================== A. CONSULTORIO ==============================
const gA = sala(XA, 7.4, [0.84, 0.95, 0.92], toon([0.40, 0.66, 0.64], 0.8));
lamina(mapaTex, 1.7, 1.28, [XA - 1.35, F - 0.04, 2.35], gA); caja([1.84, 0.04, 1.42], [XA - 1.35, F - 0.02, 2.35], madera);
lamina(muelaTex, 0.6, 0.75, [XA + 0.55, F - 0.04, 2.55], gA);
I.ventanaY(XA + 2.3, F - 0.01, 2.3, 1.2, 1.5); for (const dx of [-0.8, 0.8]) caja([0.35, 0.06, 1.9], [XA + 2.3 + dx, F - 0.12, 2.25], azulT);
I.contra('drawer_cabinet', XA - 3.05, F); R.cuadro([XA - 2.9, F - 0.03, 2.6], 0.5, 0.4); R.poner('wall_clock', [XA + 0.55, F - 0.05, 3.45], 0, { centro: true });
I.contra('potted_plant_01', XA + 3.2, F);
// el sillón de dentista
const gSillon = new THREE.Group(); gSillon.position.set(XA + 1.55, 3.7, 0); gSillon.rotation.z = rad(-20); gSillon.scale.setScalar(K); gA.add(gSillon);
cil(0.2, 0.45, [0, 0, 0.22], metal, 16, gSillon); cil(0.32, 0.05, [0, 0, 0.02], metal, 18, gSillon);
caja([0.62, 0.7, 0.14], [0, 0, 0.52], azulT, [0, 0, 0], gSillon); caja([0.6, 0.14, 0.75], [0, 0.42, 0.92], azulT, [rad(-18), 0, 0], gSillon);
caja([0.3, 0.12, 0.18], [0, 0.55, 1.38], azulT, [rad(-18), 0, 0], gSillon); caja([0.5, 0.55, 0.1], [0, -0.55, 0.38], azulT, [rad(35), 0, 0], gSillon);
for (const sx of [-1, 1]) caja([0.08, 0.5, 0.06], [sx * 0.34, 0.05, 0.72], metal, [0, 0, 0], gSillon);
cil(0.03, 1.6, [0.42, 0.45, 0.8], metal, 10, gSillon); caja([0.7, 0.05, 0.05], [0.12, 0.3, 1.62], metal, [0, 0, 0], gSillon);
cil(0.16, 0.1, [-0.2, 0.15, 1.56], crema, 18, gSillon); cil(0.12, 0.02, [-0.2, 0.15, 1.505], plano([2.0, 1.9, 1.5]), 18, gSillon);
const hTorno = I.mesa(XA + 0.35, 4.55, 0.8, 0.5, 0.9, metal);
for (let i = 0; i < 4; i++) caja([0.03, 0.22, 0.015], [XA + 0.12 + i * 0.12, 4.5, hTorno + 0.01], metal);
const torno = new THREE.Group(); gA.add(torno); cil(0.03, 0.26, [0, 0, 0.13], crema, 10, torno); cil(0.008, 0.06, [0, 0, 0.29], gris, 6, torno);
const tornoMesa = V(XA + 0.7, 4.5, hTorno + 0.02);
const pinza = new THREE.Group(); gA.add(pinza); cil(0.01, 0.22, [0, 0, 0.11], metal, 6, pinza);
I.tubo(XA - 1.4, 2.5, 3.88); I.tubo(XA + 1.4, 2.5, 3.88); I.luces(gA, XA, 2.0, 3.4, 13, F);
const mapBats = Array.from({ length: 6 }, () => murci(gA, 0.55));
en(null);
const batHero = murci(mundo, 1.5);

// ============================== B. CUARTEL ==============================
const gB = sala(XB, 7.4, [0.78, 0.78, 0.58], toon([0.36, 0.38, 0.22], 0.8), () => caja([7.4, 9, 0.2], [XB, 1, -0.1], tablas));
lamina(mapaMilTex, 2.0, 1.38, [XB - 0.5, F - 0.04, 2.4], gB); caja([2.14, 0.04, 1.52], [XB - 0.5, F - 0.02, 2.4], madera);
I.ventanaY(XB - 2.65, F - 0.01, 2.3, 1.0, 1.4);
cil(0.03, 2.8, [XB + 2.2, F - 0.5, 1.4], oro, 10); lamina(banderaTex, 1.1, 0.6, [XB + 2.78, F - 0.5, 2.4], gB);
{ const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.12 : 0.28; st.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  const m = new THREE.Mesh(new THREE.ShapeGeometry(st).rotateX(Math.PI / 2), toon([1, 0.82, 0.2], 0.7)); m.position.set(XB + 1.0, F - 0.04, 3.3); gB.add(m); }
I.contra('drawer_cabinet', XB + 3.1, F); R.poner('wall_clock', [XB - 2.65, F - 0.05, 3.45], 0, { centro: true });
const hB = I.mesa(XB + 0.05, 3.25, 2.4, 0.95, 0.78, madera);
caja([0.4, 0.3, 0.01], [XB - 0.7, 3.2, hB + 0.005], crema, [0, 0, 0.2]); caja([0.4, 0.3, 0.01], [XB + 0.9, 3.3, hB + 0.005], crema, [0, 0, -0.3]);
R.sobre('oficina', [XB + 0.4, 3.5, hB], 0.7, 0, { prob: 1 });
cil(0.12, 0.04, [XB - 1.0, 3.45, hB + 0.02], negro, 14); cil(0.02, 0.28, [XB - 1.0, 3.45, hB + 0.16], negro, 6); caja([0.14, 0.32, 0.04], [XB - 1.0, 3.4, hB + 0.3], negro);
I.tubo(XB - 1.4, 2.5, 3.88); I.tubo(XB + 1.4, 2.5, 3.88); I.luces(gB, XB, 2.0, 3.4, 13, F);
en(null);
// la carta (viaja del cuartel a la Casa Blanca)
const carta = new THREE.Group(); mundo.add(carta);
caja([0.38, 0.26, 0.012], [0, 0, 0], crema, [0, 0, 0], carta);
for (let i = 0; i < 6; i++) caja([0.03, 0.03, 0.014], [-0.17 + i * 0.068, -0.12, 0], i % 2 ? azulT : rojo, [0, 0, 0], carta);
caja([0.06, 0.07, 0.014], [0.14, 0.08, 0.002], rojo, [0, 0, 0], carta);

// ============================== C. CASA BLANCA ==============================
const gC = sala(XC, 7.4, [0.98, 0.93, 0.80], madera, () => caja([7.4, 9, 0.2], [XC, 1, -0.1], tablas));
caja([3.6, 2.6, 0.02], [XC - 0.2, 3.4, 0.01], toon([0.55, 0.12, 0.12], 0.8)); caja([3.2, 2.2, 0.022], [XC - 0.2, 3.4, 0.012], toon([0.85, 0.70, 0.35], 0.8));
for (const x of [-2.3, 2.3]) { I.ventanaY(XC + x, F - 0.01, 2.4, 1.1, 1.6); for (const dx of [-0.75, 0.75]) caja([0.35, 0.06, 2.3], [XC + x + dx, F - 0.12, 2.35], rojo); caja([1.9, 0.08, 0.2], [XC + x, F - 0.12, 3.45], oro); }
R.cuadro([XC - 0.2, F - 0.03, 2.7], 0.6, 0.75);
cil(0.03, 2.9, [XC + 1.15, F - 0.6, 1.45], oro, 10); cil(0.06, 0.06, [XC + 1.15, F - 0.6, 2.92], oro, 10); lamina(banderaTex, 1.0, 0.56, [XC + 1.68, F - 0.6, 2.5], gC);
I.contra('wooden_bookshelf_worn', XC - 3.0, F); I.contra('potted_plant_02', XC + 3.15, F);
const hC = I.mesa(XC - 0.2, 3.55, 2.2, 1.0, 0.78, madera);
R.sobre('oficina', [XC - 0.8, 3.75, hC], 0.6, 0, { prob: 1 });
cil(0.1, 0.04, [XC + 0.55, 3.8, hC + 0.02], oro, 14); cil(0.015, 0.3, [XC + 0.55, 3.8, hC + 0.17], oro, 6); cil(0.13, 0.14, [XC + 0.55, 3.8, hC + 0.36], toon([0.25, 0.5, 0.3], 0.75), 14);
const CARTA_C = V(XC - 0.05, 3.35, hC + 0.015);
const nota = new THREE.Group(); gC.add(nota); nota.position.set(CARTA_C.x, CARTA_C.y - 0.02, CARTA_C.z + 0.012); nota.rotation.x = -Math.PI / 2;
texto('NO ESTÁ LOCO', 0.1, '#c4161c', { familia: 'mano', ancho: 0.48, padre: nota });
const lapiz = new THREE.Group(); gC.add(lapiz); cil(0.012, 0.2, [0, 0, 0.1], toon([0.95, 0.8, 0.2], 0.7), 6, lapiz);
I.tubo(XC, 2.5, 3.88); I.luces(gC, XC, 2.0, 3.4, 13, F);
en(null);

// ============================== D. CUEVA (desierto) ==============================
function desierto(X, g) {
  caja([140, 160, 0.2], [X, 40, -0.1], arenaP);
  for (let i = 0; i < 7; i++) { const h = entre(14, 26), m = new THREE.Mesh(new THREE.CylinderGeometry(entre(10, 16), entre(16, 24), h, 7), i % 2 ? roca : rocaO);
    m.rotation.x = Math.PI / 2; m.position.set(X - 75 + i * 25 + entre(-6, 6), 115 + entre(0, 30), h / 2 - 0.5); g.add(m); }
  R.suelo([X - 9, -4, X + 9, 30], { densidad: 0.8, hojas: 0.6, papeles: 0, piedras: 2.5, colores: [[0.55, 0.40, 0.18], [0.45, 0.42, 0.20], [0.65, 0.50, 0.30]] });
}
function piedra(x, y, r, g, mat = roca) { const geo = new THREE.IcosahedronGeometry(r, 1), p = geo.attributes.position;
  for (let j = 0; j < p.count; j++) { const v = V(p.getX(j), p.getY(j), p.getZ(j)); v.multiplyScalar(1 + 0.18 * Math.sin(v.x * 3 + x) * Math.cos(v.y * 2.3 + y)); p.setXYZ(j, v.x, v.y, v.z); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); m.position.set(x, y, r * 0.35); m.scale.z = 0.75; m.castShadow = m.receiveShadow = true; g.add(m); return m; }
function cactus(x, y, h, g) { cil(0.22, h, [x, y, h / 2], cactusM, 12, g); const t = new THREE.Mesh(esfG, cactusM); t.scale.setScalar(0.22); t.position.set(x, y, h); g.add(t);
  for (const sx of [-1, 1]) { const z = h * (sx > 0 ? 0.55 : 0.4); const b = cil(0.14, 0.4, [x + sx * 0.3, y, z], cactusM, 10, g); b.rotation.y = Math.PI / 2; cil(0.14, 0.6, [x + sx * 0.5, y, z + 0.3], cactusM, 10, g);
    const tt = new THREE.Mesh(esfG, cactusM); tt.scale.setScalar(0.14); tt.position.set(x + sx * 0.5, y, z + 0.6); g.add(tt); } }
const gD = exterior(XD); desierto(XD, gD);
for (const [dx, dy, r, mat] of [[0, 11, 5.5, roca], [-5, 12, 4.2, rocaO], [5.2, 12.5, 4.6, rocaO], [-2.8, 9.6, 2.6, roca], [3.0, 9.8, 2.4, roca], [-8.5, 13, 3.4, roca], [8.8, 13.5, 3.6, roca]]) piedra(XD + dx, dy, r, gD, mat);
const BOCA = V(XD, 5.05, 0);
{ const sh = new THREE.Shape(); sh.moveTo(-1.6, 0); sh.lineTo(-1.6, 1.3); sh.absarc(0, 1.3, 1.6, Math.PI, 0, true); sh.lineTo(1.6, 0); sh.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 16).rotateX(Math.PI / 2), oscuro); m.position.set(BOCA.x, BOCA.y, 0.01); gD.add(m);
  const borde = new THREE.Mesh(new THREE.ShapeGeometry(sh, 16).rotateX(Math.PI / 2), rocaO); borde.scale.set(1.15, 1, 1.1); borde.position.set(BOCA.x, BOCA.y + 0.05, 0.0); gD.add(borde); }
for (const [dx, dy, r] of [[-2.1, 4.9, 0.7], [2.2, 4.8, 0.8], [-1.75, 4.5, 0.4], [1.3, 4.4, 0.35], [-3.6, 6.2, 0.5], [3.8, 5.6, 0.6], [-5.5, 4, 0.45], [5, 2.5, 0.35]]) piedra(XD + dx, dy, r, gD);
for (const [dx, dy, h] of [[-3.9, 3.0, 2.4], [4.4, 6.8, 2.8], [-7, 9, 3.0], [9, 10, 2.6]]) cactus(XD + dx, dy, h, gD);
traer('wooden_crate_01', [XD + 2.9, 2.8, 0], 0.4); traer('wooden_crate_01', [XD + 3.0, 2.8, 0.72], 0.9, 0.8); traer('Barrel_01', [XD - 3.0, 4.4, 0], 0.5);
const jaula = new THREE.Group(); gD.add(jaula); jaula.position.set(XD + 2.2, 2.0, 0);
caja([0.9, 0.6, 0.06], [0, 0, 0.03], maderaO, [0, 0, 0], jaula); caja([0.9, 0.6, 0.05], [0, 0, 0.75], maderaO, [0, 0, 0], jaula);
for (let i = 0; i < 6; i++) cil(0.012, 0.72, [-0.42 + i * 0.168, -0.29, 0.39], metal, 6, jaula);
const caveBats = Array.from({ length: 26 }, () => murci(gD, 0.95));
en(null);
const redes = [0, 1].map(() => { const g = new THREE.Group(); mundo.add(g); cil(0.02, 1.3, [0, 0, 0.65], maderaO, 8, g);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, 6, 24).rotateX(Math.PI / 2), negro); aro.position.z = 1.55; g.add(aro);
  const bolsa = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 14, 1, true).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2f2ea, wireframe: true, transparent: true, opacity: 0.8 }));
  bolsa.position.set(0, 0.22, 1.55); g.add(bolsa); return g; });

// ============================== E. LABORATORIO (ancho: se recorre) ==============================
const AN_E = 14;
const gE = sala(XE, AN_E, [0.88, 0.93, 0.96], toon([0.50, 0.60, 0.70], 0.8), () => I.baldosas(XE, AN_E, -3, F, 0.6, [0.80, 0.82, 0.84], [0.66, 0.69, 0.72]));
for (const x of [-4.5, -1.5, 1.5, 4.5]) I.tubo(XE + x, 2.6, 3.88);
for (const x of [-4.5, 0, 4.5]) I.luces(gE, XE + x, 2.0, 3.4, 9, F);
// balanza
const hE = I.mesa(XE - 4.6, 3.55, 1.8, 0.9, 0.9, metal);
const BAL = V(XE - 4.05, 3.3, hE);
caja([0.4, 0.32, 0.14], [BAL.x, BAL.y, BAL.z + 0.07], rojo); cil(0.2, 0.025, [BAL.x, BAL.y, BAL.z + 0.17], metal, 24);
caja([0.24, 0.03, 0.1], [BAL.x, BAL.y - 0.165, BAL.z + 0.07], negro); const display = rotulo('14 g', 0.07, '#6dff8a', BAL.x, BAL.y - 0.185, BAL.z + 0.07, 0.2);
for (let i = 0; i < 5; i++) { const x = XE - 5.3 + i * 0.16; cil(0.055, 0.2, [x, 3.75, hE + 0.1], vidrio, 10); cil(0.058, 0.03, [x, 3.75, hE + 0.22], gris, 10); }
caja([0.4, 0.3, 0.03], [XE - 4.9, 3.25, hE + 0.015], crema, [0, 0, 0.15]);
const pincel = new THREE.Group(); gE.add(pincel); cil(0.012, 0.32, [0, 0, 0.16], maderaC, 6, pincel); cil(0.022, 0.06, [0, 0, -0.01], toon([0.3, 0.2, 0.1], 0.8), 8, pincel);
I.estante(XE - 4.6, F - 0.2, 2.35, 2.4, 'frascos'); I.estante(XE - 4.6, F - 0.2, 1.75, 2.4, 'frascos');
caja([2.4, 0.04, 0.5], [XE - 4.6, F - 0.03, 3.15], toon([0.12, 0.18, 0.32], 0.8)); rotulo('PROYECTO X-RAY', 0.2, '#ffd23a', XE - 4.6, F - 0.06, 3.15, 2.2);
// heladera (abierta) con bandejas de hielo
const HX = XE - 0.9, HY = F - 0.55;
caja([1.35, 0.1, 2.6], [HX, HY + 0.45, 1.3], blanco); for (const sx of [-1, 1]) caja([0.1, 0.95, 2.6], [HX + sx * 0.625, HY, 1.3], blanco); caja([1.35, 0.95, 0.12], [HX, HY, 0.06], blanco); caja([1.35, 0.95, 0.12], [HX, HY, 2.54], blanco); caja([1.15, 0.02, 2.35], [HX, HY + 0.39, 1.3], plano([0.75, 0.9, 1.0]));
caja([1.3, 0.1, 2.5], [HX + 1.12, HY - 0.95, 1.3], blanco, [0, 0, rad(-70)]); cil(0.03, 0.5, [HX + 1.3, HY - 1.5, 1.4], metal, 8);
const BANDEJAS_H = [0.55, 1.15, 1.75];
for (const z of BANDEJAS_H) { caja([1.1, 0.7, 0.04], [HX, HY - 0.15, z - 0.02], liso([0.85, 0.9, 0.95], 0.3)); caja([0.95, 0.5, 0.08], [HX, HY - 0.2, z + 0.04], hielo); }
caja([1.25, 0.06, 0.4], [HX, HY - 0.49, 2.3], gris); for (let i = 0; i < 6; i++) caja([0.12, 0.02, 0.06], [HX - 0.45 + i * 0.18, HY - 0.53, 2.32], hielo);
rotulo('HIELO', 0.1, '#1e3a8a', HX, HY - 0.53, 2.45, 0.6);
const fridgeBats = BANDEJAS_H.flatMap(z => [-0.3, 0, 0.3].map(dx => ({ b: murci(gE, 0.8), x: HX + dx, y: HY - 0.25, z: z + 0.1 })));
const escarcha = Array.from({ length: 8 }, () => figura(bolaTex, [0.9, 0.97, 1.05], gE));
const zetas = Array.from({ length: 3 }, () => figura(zTex, [1, 1, 1], gE));
// el tubo de las 26 bandejas (abierto adelante para ver adentro)
const TX = XE + 1.75, TY = 3.95;
{ const fondoT = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.5, 24, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), liso([0.55, 0.58, 0.6], 0.35)); fondoT.material.side = THREE.DoubleSide;
  fondoT.position.set(TX, TY, 1.3); gE.add(fondoT);
  for (const z of [0.05, 1.3, 2.55]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.035, 6, 32, Math.PI), gris); a.position.set(TX, TY, z); gE.add(a); }
  const punta = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.7, 24).rotateX(Math.PI / 2), gris); punta.position.set(TX, TY, 2.9); gE.add(punta);
}
const NB = 26, tubeTrays = Array.from({ length: NB }, (_, i) => cil(0.55, 0.035, [TX, TY, 0.12 + i * 0.088], i % 2 ? maderaC : toon([0.70, 0.5, 0.28], 0.75), 20));
const cartel26 = new THREE.Group(); gE.add(cartel26); cartel26.position.set(TX + 0.7, TY - 0.7, 0);
cil(0.03, 1.6, [0, 0, 0.8], madera, 8, cartel26); caja([0.85, 0.05, 0.42], [0, -0.03, 1.55], crema, [0, 0, 0], cartel26);
{ const t = texto('26 BANDEJAS', 0.12, '#b71c1c', { familia: 'mano', ancho: 0.75, padre: cartel26 }); t.position.set(0, -0.06, 1.55); }
// pizarrón del plan y maqueta
const PZX = XE + 4.7, PZZ = 2.25;
caja([3.0, 0.08, 1.75], [PZX, F - 0.04, PZZ], madera); caja([2.85, 0.06, 1.6], [PZX, F - 0.08, PZZ], toon([0.13, 0.27, 0.20], 0.9));
caja([2.9, 0.18, 0.05], [PZX, F - 0.15, PZZ - 0.85], madera);
const capasPiz = pizTex.map((tx, i) => lamina(tx, 2.8, 1.64, [PZX, F - 0.12 - i * 0.003, PZZ], gE));
const hM = I.mesa(XE + 4.6, 3.3, 1.7, 0.95, 0.82, maderaO);
const techoM = toon([0.35, 0.22, 0.14], 0.72);
const CASITAS = [[-0.75, -0.15], [-0.2, 0.15], [0.35, -0.2], [0.85, 0.12], [-0.5, 0.4], [0.55, 0.42]].map(([dx, dy]) => {
  const g = new THREE.Group(); gE.add(g); g.position.set(XE + 4.6 + dx, 3.3 + dy, hM); const s = 0.32;
  caja([s, s * 0.8, s * 0.6], [0, 0, s * 0.3], papelM, [0, 0, 0], g);
  for (const sx of [-1, 0, 1]) caja([0.015, s * 0.8 + 0.01, s * 0.6], [sx * s / 2, 0, s * 0.3], maderaO, [0, 0, 0], g);
  caja([s + 0.01, 0.015, 0.015], [0, -s * 0.4 - 0.005, s * 0.32], maderaO, [0, 0, 0], g);
  const r = new THREE.Mesh(new THREE.ConeGeometry(s * 0.85, s * 0.45, 4).rotateX(Math.PI / 2), techoM); r.rotation.z = Math.PI / 4; r.scale.y = 0.85; r.position.z = s * 0.6 + s * 0.22; r.castShadow = true; g.add(r);
  const agujero = new THREE.Mesh(new THREE.CircleGeometry(0.045, 12).rotateX(Math.PI / 2), oscuro); agujero.position.set(0.05, -s * 0.4 - 0.008, s * 0.28); agujero.visible = false; g.add(agujero);
  return { g, agujero, top: V(XE + 4.6 + dx, 3.3 + dy, hM + s * 0.6) }; });
const miniBats = CASITAS.map(() => murci(gE, 0.42));
const flechas = CASITAS.slice(0, 4).map(() => figura(flechaTex, [1, 1, 1], gE));
const llamitas = CASITAS.map(() => figura(llamaTex, [1, 1, 1], gE));
R.poner('wall_clock', [XE + 1.75, F - 0.05, 3.35], 0, { centro: true }); I.contra('steel_frame_shelves_01', XE + 6.3, F);
I.contra('drawer_cabinet', XE - 2.6, F);
en(null);

// ============================== F. BASE (desierto de Nuevo México) ==============================
const gF = exterior(XF); desierto(XF, gF);
const hF = I.mesa(XF - 0.1, 3.2, 1.9, 0.8, 0.85, maderaO);
const TRAYS = [-0.6, 0, 0.6].map(dx => V(XF - 0.1 + dx, 3.15, hF));
for (const p of TRAYS) { caja([0.62, 0.5, 0.05], [p.x, p.y, p.z + 0.025], maderaC); for (const s of [-1, 1]) { caja([0.62, 0.03, 0.09], [p.x, p.y + s * 0.25, p.z + 0.06], maderaO); caja([0.03, 0.5, 0.09], [p.x + s * 0.31, p.y, p.z + 0.06], maderaO); } }
const baseBats = TRAYS.flatMap((p, i) => [-0.17, 0.17].map((dx, j) => ({ b: murci(gF, 0.9), x: p.x + dx, y: p.y - 0.02, z: p.z + 0.08, k: i * 2 + j })));
// la cámara de cine con trípode
const CAMX = XF + 1.1, CAMY = 2.55, CAMZ = 1.55;
const cine = new THREE.Group(); gF.add(cine); cine.position.set(CAMX, CAMY, CAMZ); cine.rotation.z = rad(35);
caja([0.4, 0.28, 0.3], [0, 0, 0], negro, [0, 0, 0], cine); const lente = cil(0.08, 0.2, [0, -0.22, 0], gris, 14, cine); lente.rotation.x = Math.PI / 2;
const carretes = [-0.1, 0.12].map(dy => { const r = cil(0.15, 0.04, [0, dy, 0.3], negro, 18, cine); r.rotation.y = Math.PI / 2; return r; });
for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.4; const p = cil(0.02, 1.7, [CAMX + Math.cos(a) * 0.25, CAMY + Math.sin(a) * 0.25, 0.78], maderaO, 6, gF); p.rotation.set(Math.sin(a) * 0.32, -Math.cos(a) * 0.32, 0); }
// la torre de control, los hangares, las barracas, los tanques, el cerco
const TW = V(XF + 3.6, 17, 0), HG = V(XF - 6.2, 22, 0), HG2 = V(XF + 10.5, 27, 0), BR = V(XF - 0.6, 30, 0);
caja([2.6, 2.6, 8], [TW.x, TW.y, 4], pintada([1.0, 0.95, 0.85])); for (let i = 0; i < 4; i++) caja([0.5, 0.05, 0.7], [TW.x, TW.y - 1.32, 1.4 + i * 1.7], vidrio);
caja([3.6, 3.6, 2.0], [TW.x, TW.y, 9.0], pintada([0.95, 0.92, 0.85])); for (let i = 0; i < 4; i++) caja([0.75, 0.05, 1.2], [TW.x - 1.25 + i * 0.83, TW.y - 1.83, 9.1], vidrio);
caja([4.2, 4.2, 0.3], [TW.x, TW.y, 10.15], rojo); caja([4.0, 4.0, 0.15], [TW.x, TW.y, 8.0], gris);
cil(0.05, 2.5, [TW.x + 1.5, TW.y, 11.4], metal, 8); caja([1.6, 0.06, 0.45], [TW.x, TW.y - 1.36, 7.4], crema); rotulo('TORRE', 0.32, '#1e1428', TW.x, TW.y - 1.4, 7.4, 1.4);
function hangar(P, r, len, nombre) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 28, 1, false, -Math.PI / 2, Math.PI), chapa); m.position.set(P.x, P.y, 0); m.castShadow = m.receiveShadow = true; gF.add(m);
  const frente = new THREE.Mesh(new THREE.CircleGeometry(r, 28, 0, Math.PI).rotateX(Math.PI / 2), pintada([0.85, 0.85, 0.8])); frente.position.set(P.x, P.y - len / 2 - 0.02, 0); gF.add(frente);
  caja([r * 1.3, 0.1, r * 0.85], [P.x, P.y - len / 2 - 0.06, r * 0.42], toon([0.30, 0.32, 0.36], 0.8)); for (let i = 1; i < 4; i++) caja([0.06, 0.12, r * 0.85], [P.x - r * 0.65 + i * r * 0.325, P.y - len / 2 - 0.08, r * 0.42], negro);
  caja([r * 0.9, 0.06, 0.6], [P.x, P.y - len / 2 - 0.08, r * 0.98], crema); rotulo(nombre, 0.38, '#1e1428', P.x, P.y - len / 2 - 0.12, r * 0.98, r * 0.85);
}
hangar(HG, 4.2, 11, 'HANGAR 1'); hangar(HG2, 4.6, 12, 'HANGAR 2');
caja([9, 3, 2.6], [BR.x, BR.y, 1.3], tablas); caja([9.6, 3.6, 0.3], [BR.x, BR.y, 2.75], rojo); for (let i = 0; i < 6; i++) caja([0.7, 0.06, 0.7], [BR.x - 3.6 + i * 1.45, BR.y - 1.53, 1.5], vidrio);
for (const [dx, dy] of [[-12, 34], [14, 38]]) { cil(1.4, 4.5, [XF + dx, dy, 2.25], blanco, 16, gF); cil(1.45, 0.3, [XF + dx, dy, 4.6], rojo, 16, gF); }
cil(0.06, 7, [XF - 3.5, 13, 3.5], metal, 8); lamina(banderaTex, 1.4, 0.76, [XF - 2.78, 13, 6.4], gF);
const GX = XF + 6.4, GY = 8.0;
for (let i = -9; i <= 9; i++) cil(0.04, 1.9, [GX + i * 1.0, GY, 0.95], gris, 6, gF);
const alambre = new THREE.Mesh(new THREE.PlaneGeometry(18, 1.8, 54, 6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6d737b, wireframe: true })); alambre.position.set(GX, GY, 0.95); gF.add(alambre);
const porton = new THREE.Group(); gF.add(porton); porton.position.set(GX, GY - 0.05, 0);
for (const sx of [-1, 1]) cil(0.07, 2.3, [sx * 1.05, 0, 1.15], gris, 8, porton);
for (const z of [0.3, 1.9]) caja([2.0, 0.05, 0.06], [0, 0, z], metal, [0, 0, 0], porton);
for (let i = 0; i < 9; i++) caja([0.035, 0.04, 1.6], [-0.92 + i * 0.23, 0, 1.1], metal, [0, 0, 0], porton);
caja([0.16, 0.08, 0.18], [0.05, -0.08, 1.05], oro, [0, 0, 0], porton); { const a = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 14, Math.PI).rotateX(Math.PI / 2), gris); a.position.set(0.05, -0.08, 1.14); porton.add(a); }
for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 6, 10), gris); l.position.set(-0.13 + i * 0.06, -0.08, 1.2 - 0.04 * Math.sin(i / 6 * Math.PI)); l.rotation.x = i % 2 ? Math.PI / 2 : 0; porton.add(l); }
caja([1.0, 0.04, 0.5], [GX + 2.6, GY - 0.06, 1.5], crema); rotulo('PROHIBIDO PASAR', 0.1, '#b71c1c', GX + 2.6, GY - 0.09, 1.5, 0.9);
for (const [dx, dy, r] of [[-4.5, 5.5, 0.6], [5.5, 4.0, 0.45], [-7, 10, 0.8], [11, 11, 0.7], [2.5, 12, 0.5]]) piedra(XF + dx, dy, r, gF);
for (const [dx, dy, h] of [[-5.2, 6.5, 2.5], [8.8, 6.2, 2.2], [-9, 14, 2.8]]) cactus(XF + dx, dy, h, gF);
for (const [x, y, r] of [[XF - 2.6, 5.2, 0.3], [XF - 3.2, 5.6, 1.1], [XF + 3.4, 4.4, 0.2]]) traer('Barrel_01', [x, y, 0], r);
traer('wooden_crate_01', [XF - 2.4, 3.6, 0], 0.3); traer('wooden_crate_01', [XF + 2.9, 5.5, 0], 0.7); traer('hand_truck', [XF + 3.6, 6.2, 0], rad(-40));
meter(C.auto(XF - 4.0, 9.5, rad(20), [0.36, 0.40, 0.22]), gF);
const solSp = figura(bolaTex, [3.4, 3.0, 1.6], gF), solDisco = figura(bolaTex, [4.0, 3.8, 2.6], gF);
const FUEGOS = [[TW.x - 0.9, TW.y - 1.5, 10.3, 2.2], [TW.x + 0.9, TW.y - 1.2, 10.3, 2.0], [HG.x - 1.5, HG.y - 3, 3.9, 2.6], [HG.x + 1.6, HG.y + 1, 4.0, 2.4],
  [BR.x - 2.5, BR.y - 1, 2.9, 2.0], [BR.x + 2.5, BR.y - 1, 2.9, 2.0], [HG2.x - 1, HG2.y - 2, 4.4, 2.6], [TW.x, TW.y - 1.85, 8.8, 1.4]];
const FUEGO_T = [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.3];
const llamasF = FUEGOS.map(() => [figura(llamaTex, [1, 1, 1], gF), figura(llamaTex, [1, 1, 1], gF)]);
const humoF = FUEGOS.map(() => Array.from({ length: 5 }, () => figura(bolaTex, [0.12, 0.11, 0.12], gF)));
en(null);

// ============================== G. ALERO ==============================
const gG = exterior(XG);
caja([60, 60, 0.2], [XG, 20, -0.1], arenaP); caja([60, 60, 0.02], [XG, 20, 0.005], toon([0.42, 0.55, 0.22], 0.75));
const casaM = toon([0.62, 0.42, 0.24], 0.72);
caja([9, 0.3, 3.2], [XG, 5.2, 1.6], papelM); for (let i = -4; i <= 4; i++) caja([0.14, 0.36, 3.2], [XG + i * 1.1, 5.2, 1.6], casaM);
for (const z of [0.2, 1.1, 2.1, 3.1]) caja([9, 0.36, 0.1], [XG, 5.2, z], casaM);
caja([9.8, 2.2, 0.22], [XG, 4.4, 3.35], casaM);                                                         // el alero
caja([9.8, 2.2, 0.03], [XG, 4.4, 3.23], toon([0.22, 0.13, 0.07], 0.7));
for (let i = -4; i <= 4; i++) caja([0.12, 2.2, 0.16], [XG + i * 1.15, 4.4, 3.16], toon([0.30, 0.18, 0.09], 0.72));
const tejas = new THREE.Mesh(new THREE.BoxGeometry(10.2, 6, 0.3), toon([0.22, 0.24, 0.30], 0.7)); tejas.position.set(XG, 6.2, 4.6); tejas.rotation.x = rad(-24); tejas.castShadow = true; gG.add(tejas);
for (let i = 0; i < 12; i++) caja([10.2, 0.08, 0.06], [XG, 3.7 + i * 0.45, 3.69 + i * 0.2], toon([0.16, 0.17, 0.22], 0.7));
const RINCON = V(XG + 0.9, 4.95, 3.05);
caja([0.9, 0.5, 0.35], [RINCON.x, RINCON.y + 0.05, 3.06], oscuro);
caja([1.2, 0.3, 1.9], [XG - 2.2, 5.0, 0.95], toon([0.40, 0.25, 0.12], 0.72)); cil(0.04, 0.06, [XG - 1.75, 4.84, 1.0], oro, 8);
traer('wooden_bucket_01', [XG + 2.8, 3.8, 0], 0.4); traer('Barrel_01', [XG + 3.6, 4.0, 0], 0.2); R.poner('potted_plant_02', [XG - 3.6, 4.2, 0], 0); R.poner('potted_plant_01', [XG - 0.8, 4.4, 0], 0);
arbol(XG - 6, 9, 5.5, HOJA, gG); arbol(XG + 6.5, 10, 6, HOJA, gG);
for (let i = -6; i <= 6; i++) caja([0.12, 0.08, 1.2], [XG + i * 1.2, 1.8, 0.6], maderaC); caja([15, 0.06, 0.1], [XG, 1.8, 1.0], maderaC);
const batAlero = murci(gG, 1.6);
const bombaC = new THREE.Group(); gG.add(bombaC);
bombaC.scale.setScalar(1.7);
{ const b = new THREE.Mesh(esfG, toon([0.06, 0.06, 0.08], 0.7)); b.scale.set(0.22, 0.22, 0.42); bombaC.add(b); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.08, 16).rotateX(Math.PI / 2), toon([1.0, 0.8, 0.1], 0.7)); f.position.z = 0.1; bombaC.add(f);
  for (const a of [0, Math.PI / 2]) caja([0.5, 0.02, 0.22], [0, 0, 0.45], toon([0.18, 0.2, 0.22], 0.7), [0, 0, a], bombaC); caja([0.06, 0.06, 0.12], [0, 0, -0.42], rojo, [0, 0, 0], bombaC); }
en(null);

// ============================== H. DORMITORIO ==============================
const gH = sala(XH, 7.4, [1.0, 0.92, 0.70], null, () => caja([7.4, 9, 0.2], [XH, 1, -0.1], tablas));
const CAMA_X = XH - 0.3, CAMA_Y = 4.4;
caja([3.2, 1.9, 0.12], [CAMA_X, CAMA_Y, 0.62], maderaO); for (const sx of [-1, 1]) for (const sy of [-1, 1]) caja([0.1, 0.1, 0.6], [CAMA_X + sx * 1.5, CAMA_Y + sy * 0.85, 0.3], maderaO);
caja([3.1, 1.85, 0.25], [CAMA_X, CAMA_Y, 0.8], blanco); caja([2.3, 1.95, 0.28], [CAMA_X - 0.45, CAMA_Y - 0.02, 0.83], azulT); caja([3.2, 0.05, 0.25], [CAMA_X, CAMA_Y - 0.96, 0.62], azulT);
caja([0.6, 1.3, 0.22], [CAMA_X + 1.15, CAMA_Y, 1.05], blanco); caja([0.15, 1.9, 1.4], [CAMA_X + 1.6, CAMA_Y, 1.1], maderaO);
caja([3.0, 1.7, 0.02], [CAMA_X, CAMA_Y + 0.05, 0.05], oscuro);
const ojosCama = [-0.06, 0.06].map(dx => { const o = new THREE.Mesh(esfG, plano([2.2, 2.0, 0.6])); o.scale.setScalar(0.04); o.position.set(CAMA_X - 0.3 + dx, CAMA_Y - 0.7, 0.22); gH.add(o); return o; });
R.poner('ClassicNightstand_01', [XH + 2.2, F - 0.4, 0], 0); I.ventanaY(XH - 2.4, F - 0.01, 2.3, 1.2, 1.4); R.cuadro([XH - 0.3, F - 0.03, 2.6], 0.8, 0.55);
caja([2.6, 1.6, 0.02], [XH - 0.2, 2.4, 0.01], toon([0.75, 0.30, 0.25], 0.8)); I.contra('wooden_bookshelf_worn', XH + 3.15, F);
R.poner('wall_clock', [XH + 2.2, F - 0.05, 3.0], 0, { centro: true }); I.luces(gH, XH, 2.0, 3.4, 12, F);
const gatoH = gato(gH);
en(null);

// ============================== personajes ==============================
const D = personaje({ ropa: 'bata', sombrero: 'pelo_marron', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });                    // el dentista
const G1 = personaje({ ropa: 'militar', sombrero: 'pelo_gris', extras: ['bigote_blanco'], manos: 'mano', calzado: 'bota' });                     // general
const G2 = personaje({ ropa: 'militar', sombrero: 'pelo_negro', extras: ['bigote'], manos: 'mano', calzado: 'bota' });                           // general
const FU = personaje({ ropa: 'traje', sombrero: 'pelo_gris', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });                     // el funcionario
const S1 = personaje({ ropa: 'militar', sombrero: 'casco_militar', manos: 'mano', calzado: 'bota' });
const S2 = personaje({ ropa: 'militar', sombrero: 'casco_militar', manos: 'mano', calzado: 'bota' });
const CM = personaje({ ropa: 'camisa', sombrero: 'fedora', manos: 'mano_clara', calzado: 'zapato' });                                              // el camarógrafo
const TODOS = [D, G1, G2, FU, S1, S2, CM];
// tizne en la cara del dentista (final) y el murciélago colgado de la oreja
const tizneM = new THREE.MeshBasicMaterial({ color: 0x2a2226, transparent: true, opacity: 0.75 }), tizne = [];
for (const [dx, dz, r] of [[-0.17, 1.56, 0.07], [0.14, 1.52, 0.06], [0.05, 1.8, 0.05], [-0.05, 1.42, 0.04], [0.22, 1.72, 0.045]]) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 14).rotateX(Math.PI / 2), tizneM); m.position.set(dx, -0.0115, dz); m.visible = false; D.cuerpo.add(m); tizne.push(m); }
const batOreja = murci(D.cuerpo, 0.95);
const PINZA = [POSES.quieto[0], [[0.27, 1.02], [0.58, 1.12], [0.45, 1.45]]];
const MIRA = [[[-0.27, 1.02], [-0.55, 0.95], [-0.25, 1.3]], [[0.27, 1.02], [0.58, 1.12], [0.42, 1.45]]];
const MAPA = [SENALA_IZQ[0], PINZA[1]];
const ACERCA_I = [ACERCA[1].map(p => [-p[0], p[1]]), POSES.quieto[1]];
const ALAS = t => { const a = Math.sin(t * 12); return [[[-0.27, 1.02], [-0.7, 1.05 + 0.25 * a], [-0.95, 1.1 + 0.45 * a]], [[0.27, 1.02], [0.7, 1.05 + 0.25 * a], [0.95, 1.1 + 0.45 * a]]]; };
const TIRA = [POSES.quieto[0], [[0.27, 1.02], [0.55, 1.4], [0.7, 1.85]]];
const RED = [[[-0.27, 1.02], [-0.5, 1.15], [-0.15, 1.3]], [[0.27, 1.02], [0.5, 1.15], [0.15, 1.3]]];
const SOSTIENE = [[[-0.27, 1.02], [-0.55, 0.85], [-0.20, 0.95]], [[0.27, 1.02], [0.55, 0.85], [0.20, 0.95]]];
const CRUZA = [[[-0.27, 1.02], [-0.50, 0.78], [-0.12, 0.84]], [[0.27, 1.02], [0.50, 0.78], [0.12, 0.84]]];
const manoIzq = (P, pts) => mundo.worldToLocal(P.cuerpo.localToWorld(V(pts[0][2][0], -0.03, pts[0][2][1])));

// ---------- cámara ----------
const cerca = (x, y, z = 2.05, d = 3.2, dx = 0) => ({ pos: [x + dx, y - d, z], look: [x, y, z - 0.35] });
const DX0 = XA - 0.45, DY0 = 3.1;            // el dentista en el consultorio
k.shots([
  { t: 0, pos: [XA + 0.9, 0.3, 2.25], look: [XA - 0.15, 3.1, 1.95], des: 0.5 },
  { t: 1.5, pos: [XA + 0.15, 1.75, 2.1], look: [XA + 0.0, 3.1, 2.0], foco: 1.4, des: 1.5, glide: true },
  { t: 2.85, pos: [XA - 0.9, -0.6, 2.2], look: [XA - 1.0, F, 2.0], des: 0.4 },
  { t: 4.35, pos: [XA - 1.35, 2.6, 2.35], look: [XA - 1.35, F, 2.35], foco: 2.9, des: 0.9, glide: true },
  { t: c[1], pos: [XA + 0.8, -1.9, 2.3], look: [XA + 0.7, F, 1.6], des: 0.35 },
  { t: dentT - 0.25, pos: [XA + 0.2, 0.4, 2.15], look: [XA - 0.1, DY0, 1.85], des: 0.5 },
  { t: c[2], pos: [XB + 0.3, -1.3, 2.25], look: [XB, 4.0, 1.75], cut: true, des: 0.4 },
  { t: rienT + 0.35, ...cerca(XB - 0.75, 4.0, 2.1, 2.9), des: 0.6 },
  { t: ratT - 0.15, ...cerca(XB + 0.8, 4.1, 2.1, 3.0), des: 0.6 },
  { t: volT + 0.4, pos: [XB - 0.4, -0.6, 2.3], look: [XB - 0.9, 3.8, 2.2], des: 0.45 },
  { t: c[3], pos: [XC - 2.3, -0.4, 2.6], look: [XC - 2.1, 3.0, 2.7], cut: true, des: 0.5 },
  { t: casaT, pos: [XC + 0.1, -1.6, 2.25], look: [XC - 0.1, 4.0, 1.6], des: 0.4, glide: true },
  { t: alguT - 0.1, ...cerca(XC - 0.3, 4.4, 2.1, 3.0), des: 0.6 },
  { t: esteT - 0.15, pos: [CARTA_C.x, 2.75, 2.0], look: [CARTA_C.x, CARTA_C.y + 0.05, CARTA_C.z], foco: 1.15, des: 1.8 },
  { t: c[4], pos: [XD + 0.6, -2.6, 2.3], look: [XD, 8, 2.7], cut: true, des: 0.35 },
  { t: murc4T - 0.2, pos: [XD - 0.7, 0.2, 2.2], look: [XD - 0.9, 3.4, 2.1], des: 0.55 },
  { t: c[5], pos: [XE - 3.5, -0.3, 2.3], look: [XE - 3.9, 3.4, 1.45], cut: true, des: 0.5 },
  { t: catT - 0.15, pos: [BAL.x + 0.05, 2.1, 1.75], look: [BAL.x, BAL.y, BAL.z + 0.2], foco: 1.3, des: 1.8 },
  { t: bombaT - 0.15, pos: [XE - 3.3, 0.6, 2.2], look: [XE - 3.5, 3.3, 1.65], des: 0.55 },
  { t: pegT - 0.25, pos: [BAL.x + 0.05, 2.15, 1.7], look: [BAL.x, BAL.y, BAL.z + 0.25], foco: 1.25, des: 1.8 },
  { t: c[6], pos: [XE - 2.4, 0.2, 2.2], look: [XE - 2.2, 3.4, 1.7], des: 0.5 },
  { t: c[6] + 1.0, pos: [XE - 1.1, 0.4, 2.2], look: [XE - 0.9, F, 1.6], des: 0.5, glide: true },
  { t: frioT - 0.1, pos: [HX, 2.9, 1.85], look: [HX, F, 1.45], foco: 2.2, des: 1.3 },
  { t: c[7], pos: [XE - 0.6, 0.3, 2.25], look: [XE - 0.4, 3.6, 1.6], des: 0.5 },
  { t: veintT + 0.1, pos: [TX + 0.3, 0.9, 2.15], look: [TX + 0.3, TY, 1.55], foco: 3.0, des: 0.8, glide: true },
  { t: masT - 0.1, pos: [TX + 0.2, -0.8, 2.3], look: [TX + 0.1, TY, 1.7], des: 0.45 },
  { t: c[8], pos: [TX + 0.8, -0.5, 2.3], look: [TX + 1.0, TY, 1.8], des: 0.45 },
  { t: planT + 0.5, pos: [PZX - 0.3, 0.5, 2.3], look: [PZX, F, 2.15], des: 0.5, glide: true },
  { t: paraT - 0.15, pos: [PZX - 0.6, 2.4, 2.3], look: [PZX - 0.6, F, 2.25], foco: 3.1, des: 0.9 },
  { t: techT + 0.2, pos: [PZX + 0.6, 2.4, 2.3], look: [PZX + 0.6, F, 2.25], foco: 3.1, des: 0.9, glide: true },
  { t: c[9], pos: [XE + 4.6, -0.7, 2.6], look: [XE + 4.6, 3.4, 1.3], des: 0.45 },
  { t: papelT - 0.25, pos: [XE + 5.0, 1.75, 1.85], look: [XE + 5.0, 3.3, 1.3], foco: 1.65, des: 1.5 },
  { t: c[10] + 0.2, pos: [XE + 4.6, 1.0, 2.75], look: [XE + 4.6, 3.4, 1.15], foco: 2.6, des: 1.2 },
  { t: incenT, pos: [XE + 4.5, 1.6, 2.4], look: [XE + 4.6, 3.45, 1.15], foco: 2.1, des: 1.3, glide: true },
  { t: nadieT - 0.15, ...cerca(XE + 5.7, 3.7, 2.1, 2.9), des: 0.6 },
  { t: c[11], pos: [XF + 0.5, -0.5, 2.1], look: [XF + 0.4, 3.2, 1.4], cut: true, des: 0.45 },
  { t: filmT - 0.2, pos: [CAMX + 0.5, 0.5, 2.0], look: [CAMX - 0.3, CAMY + 0.3, 1.6], des: 0.7 },
  { t: solT - 0.15, pos: [XF + 0.6, -1.6, 1.7], look: [XF + 1.4, 40, 15], des: 0.3 },
  { t: despT - 0.15, pos: [XF - 0.1, 1.35, 1.95], look: [XF - 0.1, 3.15, 1.15], foco: 1.95, des: 1.5 },
  { t: c[12], pos: [XF + 0.6, -2.8, 2.3], look: [XF + 0.9, 6, 2.6], des: 0.35 },
  { t: torreT - 0.3, pos: [TW.x - 0.8, 8.5, 3.6], look: [TW.x, TW.y, 6.5], des: 0.35, glide: true },
  { t: hangT + 0.05, pos: [HG.x + 3.0, 10.5, 2.8], look: [HG.x, HG.y - 4, 3.0], des: 0.35, glide: true },
  { t: c[14], pos: [XF + 1.5, -5, 3.4], look: [XF + 1.5, 20, 4.0], des: 0.3 },
  { t: c[14] + 1.35, pos: [GX + 0.2, 4.2, 2.2], look: [GX + 0.2, 8.6, 1.95], des: 0.55 },
  { t: c[15], pos: [XG - 0.6, 0.0, 1.9], look: [XG + 0.5, 4.6, 2.9], cut: true, des: 0.55 },
  { t: rinT - 0.15, pos: [RINCON.x - 0.1, 2.5, 2.5], look: [RINCON.x, RINCON.y - 0.4, 2.95], foco: 2.1, des: 1.4 },
  { t: comoT - 0.05, pos: [XH + 0.4, -0.8, 1.9], look: [XH - 0.1, F, 1.1], cut: true, des: 0.45 },
  { t: camaT - 0.2, pos: [CAMA_X - 0.3, 1.9, 0.55], look: [CAMA_X - 0.3, CAMA_Y - 0.5, 0.3], foco: 2.2, des: 1.3 },
  { t: c[16], pos: [XG + 0.4, -1.8, 2.5], look: [XG + 0.5, 4.6, 4.3], cut: true, des: 0.4 },
  { t: comunT + 0.35, pos: [XG + 0.2, -1.6, 2.5], look: [XG + 0.3, 4.6, 4.1], des: 0.4 },
  { t: c[17] - 0.05, pos: [RINCON.x - 0.1, 2.4, 2.4], look: [RINCON.x, RINCON.y - 0.4, 2.95], foco: 2.2, des: 1.4, glide: true },
  { t: c[17], pos: [XF - 1.5, -5.5, 3.0], look: [XF + 1.0, 18, 4.5], cut: true, des: 0.3 },
  { t: quem17T - 0.15, pos: [TW.x - 1.2, 7.8, 3.2], look: [TW.x, TW.y, 6.8], des: 0.35, glide: true },
  { t: c[18], pos: [XF - 1.9, -0.8, 2.2], look: [XF - 2.1, 2.5, 1.95], des: 0.5 },
  { t: ladoT - 0.1, ...cerca(XF - 2.1, 2.5, 2.15, 2.4, 0.15), des: 0.65 },
]);

// ---------- carteles ----------
const grande = (text, from, to, size, html) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px';
  if (html) { o.el.innerHTML = html; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '1000px'; o.el.style.lineHeight = '1.1'; } return o; };
grande('1.000 MURCIÉLAGOS', Math.max(2.6, milT - 0.1), c[1] - 0.05, 84, '1.000<br>MURCIÉLAGOS');
grande('¡SE ESCAPARON!', volandoT - 0.1, c[13] - 0.1, 86);
grande('NUEVO MÉXICO, 1943', nuevoT - 0.1, c[18] - 0.15, 86, 'NUEVO MÉXICO<br>1943');
tag({ text: 'Dentista', en: () => D.punto(0, 1.95), off: [-260, -330], from: dentT, to: c[2] - 0.1 });
tag({ text: 'La Casa Blanca', en: [XC - 0.2, F - 0.2, 3.3], off: [0, -260], from: casaT + 0.1, to: alguT - 0.15 });
tag({ text: 'Cápsula incendiaria', en: [BAL.x, BAL.y - 0.1, BAL.z + 0.25], off: [230, 300], from: capsT, to: pegT + 0.7 });
tag({ text: 'Bandejas de hielo', en: [HX, HY - 0.3, 1.9], off: [0, -420], from: bandT - 0.1, to: c[7] - 0.1 });
tag({ text: '+1.000 por bomba', en: [TX, TY, 2.9], off: [0, -300], from: masT, to: c[8] - 0.1 });
tag({ text: 'Madera y papel', en: [XE + 4.6, 3.3, hM + 0.4], off: [0, -380], from: maderaT - 0.1, to: c[10] - 0.1 });
tag({ text: 'Torre de control', en: [TW.x, TW.y - 1.8, 10.2], off: [0, -230], from: torreT - 0.05, to: hangT - 0.2 });
tag({ text: 'Hangares', en: [HG.x, HG.y - 5.5, 4.3], off: [0, -260], from: hangT, to: c[14] - 0.05 });
tag({ text: 'Rincón oscuro', en: [RINCON.x, RINCON.y - 0.4, 2.85], off: [0, 300], from: oscT - 0.1, to: comoT - 0.15 });
tag({ text: 'Bomba común', en: () => mundo.localToWorld(bombaC.position.clone()), off: [-220, -120], from: bomb16T - 0.1, to: comunT + 0.6 });

// ---------- sonidos ----------
sfx(0.02, 'puff', 0.35); sfx(0.9, 'tap', 0.45); sfx(dentT, 'drill', 0.55);
sfx(rienT + 0.1, 'pop', 0.4); sfx(volT + 0.75, 'whoosh', 0.5); sfx(casaT + 0.4, 'tap', 0.5); sfx(anotaT, 'tap', 0.35); sfx(locoT, 'tap', 0.45);
sfx(c[4] + 0.1, 'puff', 0.5); sfx(murc4T, 'whoosh', 0.5);
sfx(gramT, 'tap', 0.5); sfx(pegT, 'pop', 0.6); sfx(frioT, 'hiss', 0.4);
sfx(veintT, 'clang', 0.35); sfx(band7T, 'clang', 0.35); sfx(mil7T, 'thud', 0.5);
sfx(planT, 'tap', 0.4); sfx(paraT, 'tap', 0.4); sfx(techT, 'tap', 0.4); sfx(papelT, 'tap', 0.6); sfx(incenT, 'hiss', 0.4);
sfx(filmT, 'roll', 0.45); sfx(despT, 'pop', 0.5); sfx(DESPEGA + 0.1, 'whoosh', 0.8); sfx(torreT, 'whoosh', 0.5);
sfx(c[14] + 0.03, 'riser_to', 0.9); sfx(quemT, 'boom', 0.8); sfx(quemT + 0.3, 'hiss', 0.6);
sfx(rinT, 'puff', 0.35); sfx(meteT, 'puff', 0.4); sfx(bomb16T - 0.3, 'whoosh', 0.5); sfx(comunT - 0.05, 'thud', 0.7); sfx(llegaT, 'roll', 0.5);
sfx(c[17] + 0.1, 'hiss', 0.4); sfx(funcT, 'pop', 0.5);
k.destello(quemT, 0.5, '#fff1c0', 0.75); k.sacudir(quemT, 0.12, 0.8); k.sacudir(comunT - 0.05, 0.06, 0.4);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };

function consultorio(t) {
  const giro = t > 2.85 && t < c[1], torn = t > dentT - 0.4;
  const br = t < 2.85 ? mezclar(PINZA, MIRA, 0.5 + 0.5 * Math.sin(t * 4)) : giro ? (t > 3.9 ? MAPA : PINZA) : torn ? PINZA : 'quieto';
  D.posar(vivo({ x: DX0, y: DY0, cara: t < 1.2 ? 'serio' : t < c[1] ? 'canchero' : torn ? 'sonrisa' : 'normal', brazos: br, ladeo: giro ? -8 : 0 }, t, 0));
  const h = manoMundo(D, typeof br === 'string' ? POSES[br] : br);
  if (t < c[1]) { batHero.set(t, { x: h.x + 0.05, y: h.y - 0.06, z: h.z + 0.02, flap: 1, speed: 20, conCaps: t > 1.3 }); batHero.caps.scale.setScalar(Math.max(0.001, back(lin(t, 1.3, 1.6))));
    pinza.visible = t < 1.6; pinza.position.set(h.x + 0.18, h.y - 0.1, h.z - 0.05); pinza.rotation.y = -0.9; }
  else pinza.visible = false;
  if (torn) { torno.position.set(h.x, h.y - 0.05, h.z - 0.05); torno.rotation.set(0, -0.4 + 0.08 * Math.sin(t * 40), 0); } else { torno.position.copy(tornoMesa); torno.rotation.set(0, rad(80), 0); }
  mapBats.forEach((b, i) => { const a = t * 1.3 + i * 1.05, on = t > 3.2; b.set(t, { x: XA - 1.35 + 0.55 * Math.cos(a) + 0.12 * (i % 3), y: F - 0.3, z: 2.4 + 0.35 * Math.sin(a * 1.3) + 0.1 * (i % 2), flap: 1, speed: 18, esc: on ? back(lin(t, 3.2 + i * 0.08, 3.5 + i * 0.08)) : 0 }); });
}

function cuartel(t) {
  const risa = t > rienT - 0.1, tira = t > volT + 0.5;
  G1.posar(vivo({ x: XB - 0.75, y: 4.0, cara: risa ? 'feliz' : 'serio', brazos: tira ? mezclar(POSES.quieto, TIRA, back(lin(t, volT + 0.5, volT + 0.8))) : risa ? mezclar(POSES.jarras, ARRIBA, 0.5 + 0.5 * Math.sin(t * 9)) : 'jarras',
    alto: risa ? 0.05 * Math.abs(Math.sin(t * 10)) : 0, aplastar: risa ? 1 + 0.04 * Math.sin(t * 20) : 1 }, t, 1));
  G2.posar(vivo({ x: XB + 0.8, y: 4.1, cara: risa ? 'feliz' : 'canchero', brazos: t > ratT - 0.2 ? ALAS(t) : risa ? TAPA : POSES.quieto, alto: risa ? 0.06 * Math.abs(Math.sin(t * 11 + 1)) : 0 }, t, 2));
  carta.visible = true;
  if (!tira) { carta.position.set(XB - 0.2, 3.15, hB + 0.02); carta.rotation.set(0, 0, 0.3); }
  else { const u = lin(t, volT + 0.75, c[3]); const h = manoMundo(G1, TIRA); carta.position.set(lerp(h.x, XB - 3.2, u), lerp(h.y, 2.5, u), h.z + 1.6 * Math.sin(u * Math.PI * 0.6)); carta.rotation.set(t * 8, t * 3, t * 5); }
}

function casaBlanca(t) {
  const u = lin(t, c[3], casaT + 0.3), cae = t > casaT + 0.3;
  carta.visible = true; carta.scale.setScalar(1.5);
  if (!cae) { carta.position.set(lerp(XC - 2.6, CARTA_C.x, u), lerp(F - 0.6, CARTA_C.y, u), lerp(2.7, CARTA_C.z, u) + 0.7 * Math.sin(u * Math.PI)); carta.rotation.set(t * 6 * (1 - u), t * 4 * (1 - u), t * 3); }
  else { carta.position.copy(CARTA_C); carta.rotation.set(0, 0, 0.2 * Math.exp(-(t - casaT - 0.3) * 5)); }
  const escribe = t > anotaT - 0.1 && t < locoT + 0.6;
  FU.posar(vivo({ x: XC - 0.25, y: 4.45, cara: t > locoT ? 'canchero' : t > alguT ? 'serio' : 'sorpresa', brazos: escribe ? mezclar(SOSTIENE, ACERCA, 0.6 + 0.2 * Math.sin(t * 14)) : t > alguT ? SOSTIENE : 'quieto', inclina: escribe ? 6 : 0 }, t, 3));
  lapiz.visible = t > alguT; const fin = t > locoT + 0.6; lapiz.position.set(fin ? CARTA_C.x + 0.45 : CARTA_C.x - 0.2 + (escribe ? 0.3 * prog(t, anotaT, locoT + 0.3) : 0), CARTA_C.y + (fin ? 0.15 : -0.12), CARTA_C.z + 0.03 + (escribe ? 0.01 * Math.abs(Math.sin(t * 20)) : 0.12));
  lapiz.rotation.set(0.5, 0.6, 0);
  const kn = prog(t, anotaT, locoT + 0.2); nota.visible = kn > 0.01; nota.scale.set(Math.max(0.001, kn), 1, 1); nota.position.x = CARTA_C.x - 0.17 * (1 - kn);
}

function cueva(t) {
  const u0 = c[4] - 0.1;
  caveBats.forEach((b, i) => { const age = t - u0 - i * 0.06, a = age * 2.2 + i * 0.7, r = 1.2 + 0.45 * age + 0.3 * (i % 4);
    b.set(t, { x: BOCA.x + r * Math.cos(a), y: BOCA.y - 0.6 - Math.min(age, 3) * 0.9 + 0.4 * Math.sin(a), z: 1.0 + 0.5 * age + 0.45 * Math.sin(a * 0.7) + (i % 3) * 0.3, flap: 1, speed: 22, conCaps: false, esc: age > 0 ? 1 : 0 }); });
  const atrapa = t > murc4T + 0.2;
  S1.posar(vivo({ x: XD - 1.35, y: 3.2, cara: atrapa ? 'feliz' : 'serio', brazos: RED, alto: hop(t, murc4T + 0.15, 0.12, 0.35) }, t, 4));
  S2.posar(vivo({ x: XD + 1.5, y: 3.6, cara: 'sorpresa', brazos: RED }, t, 5));
  [[S1, -0.2], [S2, 0.3]].forEach(([P, w], i) => { const h = manoMundo(P, RED); const r = redes[i]; r.visible = true; r.position.set(h.x + (i ? 0.25 : -0.25), h.y - 0.05, h.z - 0.45); r.rotation.set(0, w + 0.35 * Math.sin(t * 5 + i), 0); });
  if (atrapa) { const r = redes[0]; caveBats[0].set(t, { x: r.position.x, y: r.position.y + 0.1, z: r.position.z + 1.55, flap: 1, speed: 26, conCaps: false }); }
}

function laboratorio(t) {
  // el dentista: balanza (f5) -> heladera (f6) -> tubo (f7) -> pizarrón (f8-10)
  let p;
  const anda = (q, br) => { if (br) q.brazos = br; return q; };
  if (t < c[6]) { const br = t > bombaT - 0.2 ? mezclar(ACERCA_I, POSES.quieto, 0.15 + 0.15 * Math.sin(t * 9)) : t > catT ? 'senala' : SOSTIENE;
    p = { x: XE - 2.75, y: 3.05, cara: t > pegT ? 'canchero' : 'serio', brazos: br };
    if (t > bombaT - 0.2) { const h = manoIzq(D, br); pincel.visible = true; pincel.position.set(h.x - 0.05, h.y - 0.05, h.z); pincel.rotation.set(0, -1.1, 0); } else pincel.visible = false; }
  else if (t < c[7]) { pincel.visible = false; p = anda({ ...camina(t, c[6], c[6] + 1.2, XE - 2.75, XE - 2.05, 3.4), cara: 'neutro' }, t > c[6] + 1.2 ? SOSTIENE : null); }
  else if (t < c[8]) { p = anda({ ...camina(t, c[7], c[7] + 1.3, XE - 2.05, XE + 0.15, 3.4), cara: 'serio' }, t > c[7] + 1.3 ? mezclar(SOSTIENE, ACERCA, 0.5 + 0.5 * Math.sin(t * 4)) : null); }
  else { p = anda({ ...camina(t, c[8], c[8] + 1.2, XE + 0.15, XE + 3.5, 3.85), cara: t > c[9] ? 'serio' : 'canchero' }, t > c[8] + 1.2 ? (t < c[9] ? 'senala' : t > incenT ? 'abierto' : 'quieto') : null); }
  D.posar(vivo(p, t, 0));
  const capsOn = t > pegT - 0.05;
  batHero.set(t, { x: BAL.x, y: BAL.y - 0.02, z: BAL.z + 0.33, flap: t < pegT ? 0.35 : 0.6, speed: 14, conCaps: capsOn });
  batHero.caps.scale.setScalar(capsOn ? Math.max(0.001, back(lin(t, pegT - 0.05, pegT + 0.25))) : 0.001);
  display.visible = t > gramT - 0.3;
  fridgeBats.forEach(({ b, x, y, z }) => b.set(t, { x, y, z, sleep: 1, conCaps: true }));
  escarcha.forEach((m, i) => { const u = ((t * 0.4 + i / 8) % 1); ver(m, t > c[6] && t < c[8], HX + 0.6 + 0.3 * Math.sin(i * 2.1), HY - 0.75 - u * 0.6, 0.4 + i * 0.28 + u * 0.3, 0.35 + u * 0.4, 0.35 + u * 0.4, 0.55 * (1 - u)); });
  zetas.forEach((m, i) => { const u = ((t * 0.5 + i / 3) % 1); ver(m, t > duerT && t < c[7] + 0.5, HX - 0.3 + i * 0.3 + 0.1 * u, HY - 0.5, 1.95 + u * 0.5, 0.14 + 0.06 * u, 0.14 + 0.06 * u, 1 - u * u); });
  const nb = t < metenT ? 3 : Math.min(NB, Math.floor(3 + (NB - 3) * lin(t, metenT, band7T + 0.3)));
  tubeTrays.forEach((m, i) => { m.visible = i < nb; });
  const kc = popIn(t, veintT - 0.05, END + 9, 0.35); cartel26.visible = kc > 0.01; cartel26.scale.setScalar(Math.max(kc, 0.001));
  [planT - 0.1, paraT - 0.2, amanT - 0.1, escoT - 0.1].forEach((t0, i) => { const kk = clamp01((t - t0) / 0.3); capasPiz[i].visible = kk > 0; capasPiz[i].material.opacity = kk; });
  const mete = t > papelT - 0.25;
  const brG = mete ? mezclar(POSES.quieto, ACERCA_I, back(lin(t, papelT - 0.25, papelT + 0.1))) : t > c[9] ? CRUZA : 'quieto';
  G1.posar(vivo({ x: XE + 5.6, y: 3.7, cara: t > incenT + 0.3 ? 'sorpresa' : mete ? 'canchero' : 'serio', brazos: brG, alto: hop(t, nadieT, 0.12, 0.35) }, t, 1));
  CASITAS[1].agujero.visible = t > papelT;
  CASITAS.forEach((cs, i) => { const t0 = cadaT - 0.2 + i * 0.16, u = lin(t, t0, t0 + 0.7);
    miniBats[i].set(t, { x: lerp(cs.top.x + 0.5 * Math.cos(i * 2), cs.top.x + 0.12, u), y: lerp(cs.top.y - 0.6, cs.top.y - 0.16, u), z: lerp(cs.top.z + 0.9, cs.top.z - 0.05, u), flap: 1, speed: 20, esc: t > t0 && t < c[11] ? 1 : 0 });
    if (i < 4) ver(flechas[i], t > escoT + i * 0.12 && t < c[9], cs.top.x, cs.top.y - 0.1, cs.top.z + 0.45 + 0.05 * Math.sin(t * 8 + i), 0.16, 0.24);
    llamaEn(llamitas[i], t, cs.top.x, cs.top.y - 0.2, cs.top.z + 0.1, t > incenT + i * 0.12 ? 0.34 * back(lin(t, incenT + i * 0.12, incenT + i * 0.12 + 0.3)) : 0, i); });
}

function base(t) {
  const final = t >= c[17];
  baseBats.forEach(({ b, x, y, z, k: i }) => {
    const desp = t > despT + i * 0.05, sale = DESPEGA + i * 0.06, u = lin(t, sale, sale + 3.2 + (i % 3) * 0.3);
    const dest = i % 2 ? V(TW.x - 1.2 + (i % 3) * 0.8, TW.y - 1.9, 9.2) : V(HG.x + (i % 3) - 1, HG.y - 5.6, 1.6 + (i % 3) * 0.4);
    if (final || t > sale + 3.5 + (i % 3) * 0.3) { b.g.visible = false; return; }
    if (t < sale) b.set(t, { x, y, z, sleep: desp ? 0 : 1, flap: desp ? 0.4 : 0 });
    else { const w = u * u * (3 - 2 * u); b.set(t, { x: lerp(x, dest.x, w) + 0.6 * Math.sin(u * 9 + i), y: lerp(y, dest.y, w), z: lerp(z, dest.z, w) + 2.2 * Math.sin(u * Math.PI), flap: 1, speed: 22, esc: 1 + 0.6 * u }); }
  });
  carretes.forEach(r => { r.rotation.x = t > filmT - 0.2 && t < c[12] + 0.5 ? t * 6 : 0; });
  const sk = prog(t, solT - 0.2, solT + 0.3) * (final ? 0 : 1);
  ver(solSp, sk > 0.01 && t < c[13], XF + 1.4, 40, 15.0, 9 * sk); ver(solDisco, sk > 0.01 && t < c[13], XF + 1.4, 40, 15.0, 3.2 * sk);
  FUEGOS.forEach(([x, y, z, tam], i) => { const t0 = quemT - 0.4 + FUEGO_T[i] * 1.4, kf = t > t0 ? back(lin(t, t0, t0 + 0.35)) : 0, kk = final ? 0.55 : kf;
    llamaEn(llamasF[i][0], t, x, y, z, 1.6 * tam * kk, i); llamaEn(llamasF[i][1], t, x + tam * 0.5, y + 0.1, z, 1.1 * tam * kk, i + 3);
    humoF[i].forEach((m, j) => { const uu = ((t * 0.35 + j / 5) % 1); ver(m, kk > 0.05, x + 0.8 * Math.sin(j * 1.9) + uu * 2, y + 0.4, z + tam * 1.4 + uu * 7, (1.2 + uu * 3) * tam * 0.8, (1.2 + uu * 3) * tam * 0.8, 0.85 * (1 - uu)); }); });
  CM.posar(vivo({ x: CAMX + 0.4, y: CAMY + 0.65, cara: t > despT ? 'sorpresa' : 'normal', brazos: t > DESPEGA ? ARRIBA : mezclar(SOSTIENE, ACERCA, 0.5 + 0.5 * Math.sin(t * 7)) }, t, 6));
  if (!final) {
    if (t < c[12]) D.posar(vivo({ x: XF - 0.9, y: 4.3, cara: t > despT ? 'sorpresa' : 'canchero', brazos: t > despT ? TAPA : 'jarras' }, t, 0));
    else { D.posar(vivo({ ...camina(t, c[12] + 0.2, c[13] + 0.4, XF - 0.9, XF + 1.6, 4.4), cara: 'sorpresa', brazos: RED }, t, 0));
      const h = manoMundo(D, RED); redes[0].visible = true; redes[0].position.set(h.x, h.y - 0.05, h.z - 0.9); redes[0].rotation.set(0, 0.5 * Math.sin(t * 8), 0); }
    if (t > c[14] + 1.0) { G1.posar(vivo({ x: GX - 0.55, y: GY + 0.9, cara: 'sorpresa', brazos: TAPA }, t, 1)); G2.posar(vivo({ x: GX + 0.65, y: GY + 1.1, cara: 'triste', brazos: ARRIBA, alto: hop(t, c[14] + 1.4, 0.1, 0.3) }, t, 2)); }
  } else if (t > c[18] - 0.05) {
    tizne.forEach(m => { m.visible = true; });
    D.posar(vivo({ x: XF - 2.1, y: 2.5, cara: t > ladoT ? 'triste' : 'sonrisa', brazos: t > ladoT ? ENCOGE : 'quieto', ladeo: 8 }, t, 0));
    batOreja.set(t, { x: 0.43, y: -0.03, z: 1.78, flap: 0.3, speed: 9, conCaps: false, rotY: Math.PI });
  } else { G1.posar(vivo({ x: GX - 0.55, y: GY + 0.9, cara: 'triste', brazos: 'quieto' }, t, 1)); G2.posar(vivo({ x: GX + 0.65, y: GY + 1.1, cara: 'triste', brazos: TAPA }, t, 2)); }
}

function alero(t) {
  const u = lin(t, c[15] + 0.1, oscT + 0.2);
  if (u < 1) batAlero.set(t, { x: lerp(XG - 1.6, RINCON.x, u), y: lerp(2.5, RINCON.y - 0.15, u), z: lerp(2.0, RINCON.z - 0.35, u) + 0.3 * Math.sin(u * Math.PI), flap: 1, speed: 20, conCaps: true });
  else batAlero.set(t, { x: RINCON.x, y: RINCON.y - 0.15, z: RINCON.z - 0.1, flap: 0, conCaps: true, rotY: Math.PI });
  bombaC.visible = t > c[16] && t < c[17];
  if (bombaC.visible) {
    if (t < BOMBA_REBOTE) { const v = lin(t, c[16] + 0.2, BOMBA_REBOTE); bombaC.position.set(XG + 0.1, 4.4, lerp(8.5, 4.0, v * v)); bombaC.rotation.set(0, 0, 0); }
    else { const w = t - BOMBA_REBOTE; bombaC.position.set(XG + 0.1 - 2.6 * w, 4.4 - 1.2 * w, 4.0 + 3.0 * w - 6 * w * w); bombaC.rotation.set(0, w * 6, 0); }
  }
}

function dormitorio(t) {
  const u = lin(t, comoT - 0.1, meteT + 0.3), v = prog(t, meteT - 0.35, meteT + 0.3);
  gatoH.g.visible = u < 1; gatoH.g.position.set(lerp(XH + 2.0, CAMA_X - 0.1, u), lerp(2.8, CAMA_Y - 0.5, v), 0); gatoH.g.rotation.z = -1.0 * Math.sin(v * Math.PI); gatoH.g.scale.set(1.5, 1.5, lerp(1.5, 0.75, prog(t, meteT - 0.3, meteT + 0.1)));
  gatoH.patas.forEach((p, i) => { p.rotation.y = u > 0 && u < 1 ? 0.6 * Math.sin(t * 14 + i * 1.6) : 0; }); gatoH.cola.rotation.y = 0.3 * Math.sin(t * 3);
  ojosCama.forEach(o => { o.visible = t > meteT + 0.3; o.scale.set(0.04, 0.04, Math.sin(t * 3.5) > 0.96 ? 0.005 : 0.04); });
}

const SETS = [[XA, consultorio], [XB, cuartel], [XC, casaBlanca], [XD, cueva], [XE, laboratorio], [XF, base], [XG, alero], [XH, dormitorio]];
k.run(t => {
  const x = camera.position.x;
  TODOS.forEach(p => p.posar(oculto)); carta.scale.setScalar(1); BATS.forEach(b => { b.g.visible = false; }); carta.visible = false; redes.forEach(r => { r.visible = false; });
  tizne.forEach(m => { m.visible = false; });
  for (const [X, g] of grupos) g.visible = Math.abs(x - X) < 30;
  mecer(t);
  for (const [X, f] of SETS) if (Math.abs(x - X) < 30) f(t);
});
