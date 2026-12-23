// "El cifrado Dorabella: la carta que nadie pudo leer" (misterios) — pasado al look nuevo (23-dic).
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Decorados (interiores con kitInterior), lado a lado en x:
//   SALÓN (0): casa victoriana de 1897: chimenea con fuego, espejo, reloj de péndulo, aparador con el cajón, ventana.
//              Dora (blusa y falda, rodete) con la carta; 40 años después, Dora grande con su libro de 1937.
//   ESTUDIO (60): el de Elgar: piano vertical con partitura, escritorio, bibliotecas, busto. Las tarjetas de acertijos
//              y la revista con el código que resolvió.
//   CARTA (120): el escritorio de cerca: la hoja con los 87 símbolos (ILUSTRATIVOS: misma forma, no los del original).
//   SALA (190): sala moderna larga (se viaja con glide): descifradores con compus (182), concurso 2007 (190), teorías (198).
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, relleno, back, popIn, hop, settle, vivo, camina, habla, ARRIBA, TAPA, ENCOGE } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';

const k = await montar('dorabella');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, caja, cil, liso, toon, plano, texto, personaje, en } = L;
const XS = 0, XE = 60, XC = 120, XM = 190, XL = XM - 8, XT = XM + 8, F = 5.5;

// ---------- tiempos ----------
const T = {
  abre: at('abre', 0), garabatos: at('garabatos', 0),
  cien: at('cien', c[1]), nadie: at('nadie', c[1]),
  compositor: at('compositor', c[2]), acertijos: at('acertijos', c[2]), codigos: at('codigos', c[2]),
  ochenta: at('ochenta', c[3]), tres: at('tres', c[3]), girados: at('girados', c[3]),
  nunca: at('nunca', c[4]), leerla: at('leerla', c[4]), cajon: at('cajon', c[4]), cuarenta: at('cuarenta', c[4]), publico: at('publico', c[4]),
  raro: at('raro', c[5]), resuelto: at('resuelto', c[5]), imposible: at('imposible', c[5]),
  muchos: at('muchos', c[6]), encontro: at('encontro', c[6]), distinto: at('distinto', c[6]),
  concurso: at('concurso', c[7]), premio: at('premio', c[7]), nadie7: at('nadie', c[7]), gano: at('gano', c[7]),
  mensaje: at('mensaje', c[8]), melodia: at('melodia', c[8]), dibujo: at('dibujo', c[8]),
  broma: at('broma', c[9]), carta: at('carta', c[10]), abrir: at('abrir', c[10]),
};
const CAMINA0 = T.leerla + 0.45, CAMINA1 = CAMINA0 + 0.65;            // Dora va al aparador
const ABRE = CAMINA1 - 0.05, GUARDA = T.cajon - 0.05, CIERRA = T.cajon + 0.1;
const RELOJ0 = T.cajon + 0.3, RELOJ1 = T.publico - 0.85;               // pasan 40 años
const SALE = c[10] - 0.4;                                               // Elgar se va

// ---------- utilidades de dibujo (canvas) ----------
function lienzo(w, h, pintar) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; pintar(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function rngS(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const PI = Math.PI, ink = '#2a1a0e';
/** Un símbolo Dorabella: 1 a 3 semicírculos apilados, mirando a una de 8 direcciones. */
function sym(g, cx, cy, r, o, n) {
  const a = o * PI / 4, dx = Math.cos(a), dy = Math.sin(a); g.beginPath();
  for (let j = 0; j < n; j++) { const off = (j - (n - 1) / 2) * r * 0.85, x = cx + dx * off, y = cy + dy * off;
    g.moveTo(x + Math.cos(a - PI / 2) * r, y + Math.sin(a - PI / 2) * r); g.arc(x, y, r, a - PI / 2, a + PI / 2); }
  g.stroke();
}
function symRow(g, W, H, count, seed, { pad = 0.04, dotAfter = -1, color = ink } = {}) {
  const r = rngS(seed), step = W * (1 - 2 * pad) / count, rr = step * 0.28;
  g.strokeStyle = color; g.lineWidth = Math.max(4, step * 0.14); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < count; i++) sym(g, W * pad + step * (i + 0.5), H / 2, rr, Math.floor(r() * 8), 1 + Math.floor(r() * 3));
  if (dotAfter >= 0) { g.fillStyle = color; g.beginPath(); g.arc(W * pad + step * (dotAfter + 1), H / 2 + rr * 0.9, step * 0.07, 0, 7); g.fill(); }
}
function pergamino(g, W, H, borde = true) {
  g.fillStyle = '#efe2bd'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(150,110,60,0.13)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc((i * 397) % W, (i * 211) % H, W * 0.03 + i * W * 0.006, 0, 7); g.fill(); }
  if (borde) { g.strokeStyle = '#1e1428'; g.lineWidth = Math.max(6, W * 0.008); g.strokeRect(3, 3, W - 6, H - 6); }
}
const cartaTex = lienzo(400, 500, (g, W, H) => { pergamino(g, W, H); for (let i = 0; i < 3; i++) { g.save(); g.translate(0, H * (0.12 + i * 0.27)); symRow(g, W, H * 0.24, 6, 11 + i, { pad: 0.07 }); g.restore(); } });
/** Papel pintado victoriano: rayas y florcitas (MeshStandard para que lo alumbren las luces del cuarto). */
function papel(base, dibujo, escala = 1.1, tinte = [1, 1, 1]) {
  const t = lienzo(256, 256, (g, W) => { g.fillStyle = base; g.fillRect(0, 0, W, W); g.fillStyle = dibujo;
    for (const x of [0, 128]) { g.globalAlpha = 0.35; g.fillRect(x + 8, 0, 14, W); g.fillRect(x + 30, 0, 4, W); }
    g.globalAlpha = 0.55; for (const [x, y] of [[85, 50], [85, 180], [213, 115], [213, 245], [213, -15]]) { g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x + 13, y); g.lineTo(x, y + 20); g.lineTo(x - 13, y); g.closePath(); g.fill();
      g.beginPath(); g.arc(x, y - 30, 5, 0, 7); g.arc(x, y + 30, 5, 0, 7); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, metalness: 0 }); m.color.setRGB(...tinte); m.userData.escala = escala; return m;
}
/** Plano con textura que mira a -y (cuadros, pantallas, partituras). */
function lamina(tex, w, h, loc, padre, rotZ = 0, brillo = 0.95) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(PI / 2), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  m.material.color.setScalar(brillo); m.position.set(...loc); m.rotation.z = rotZ; padre.add(m); return m;
}
/** Algo que el personaje sostiene delante del pecho (hijo del cuerpo: se mueve con él). Delante del cuerpo, detrás de las manos. */
function enMano(P, tex, w, h, z = 0.98) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(PI / 2), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  m.material.color.setScalar(1.05); m.position.set(0, -0.014, z); m.visible = false; P.cuerpo.add(m); return m;
}

// ---------- materiales ----------
const [tablas, ladrillo, tablasOsc] = await Promise.all([L.pbr('brown_planks_05', 0.8), L.pbr('brick_wall_001', 0.6, [1.2, 0.95, 0.85]), L.pbr('brown_planks_05', 0.9, [0.7, 0.55, 0.45])]);
const revoque = await L.pbr('beige_wall_001', 0.5);
const pintada = col => { const m = revoque.clone(); m.color.setRGB(...col); return m; };
const techo = plano([0.93, 0.91, 0.85], false), techoBl = plano([0.95, 0.95, 0.94], false);
const madera = liso([0.35, 0.20, 0.10], 0.6), maderaC = liso([0.62, 0.42, 0.24], 0.6), maderaT = toon([0.45, 0.26, 0.13], 0.7), maderaOsc = toon([0.28, 0.15, 0.08], 0.7);
const oro = toon([1.0, 0.78, 0.18], 0.6), negro = toon([0.08, 0.08, 0.10], 0.7), blanco = toon([0.95, 0.95, 0.93], 0.8), crema = toon([0.96, 0.92, 0.80], 0.86);
const rojo = toon([0.72, 0.12, 0.14], 0.72), verde = toon([0.20, 0.45, 0.28], 0.75), metal = liso([0.6, 0.62, 0.65], 0.3), gris = toon([0.55, 0.57, 0.60], 0.7);
const vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25), espejo = liso([0.55, 0.62, 0.68], 0.05);
const cortinaR = toon([0.55, 0.10, 0.14], 0.7), cortinaV = toon([0.18, 0.36, 0.24], 0.7), papelM = plano([0.97, 0.95, 0.88]);
await L.cargarPiezas();
const R = await relleno(L, ['casa', 'oficina'], 23);
const I = kitInterior(L, R), K = I.K;
const { figura, ver, bolaTex, llamaTex, chispaTex, cruzTex, llamaEn } = efectos(L);
const tope = id => (L.medida(id).max.y - L.medida(id).min.y) * R.escalaDe(id);
const rotulo = (txt, alto, color, x, y, z, ancho, familia = 'cartel') => { const t = texto(txt, alto, color, { ancho, familia }); t.position.set(x, y, z); return t; };
const grupos = [];
let gAct = null; const destinoActual = () => gAct;
const nuevo = X => { const g = en(new THREE.Group()); mundo.add(g); grupos.push([X, g]); gAct = g; return g; };
/** Ventana en la pared del fondo con cortinas de tela y un cielo de noche/día detrás. */
function ventanaCortinas(x, z, w, h, cortina, noche = false) {
  caja([w, 0.04, h], [x, F + 0.01, z], plano(noche ? [0.10, 0.14, 0.32] : [0.55, 0.75, 0.95]));
  I.ventanaY(x, F - 0.01, z, w, h);
  for (const s of [-1, 1]) caja([0.34, 0.1, h + 0.5], [x + s * (w / 2 + 0.12), F - 0.14, z + 0.1], cortina);
  caja([w + 0.9, 0.08, 0.06], [x, F - 0.12, z + h / 2 + 0.3], oro);
  caja([w + 0.7, 0.1, 0.28], [x, F - 0.16, z + h / 2 + 0.18], cortina);
}
/** Araña de techo con velitas (llena el techo, que en vertical se ve mucho). */
function arana(x, y, z) { cil(0.015, 0.5, [x, y, z + 0.25], oro, 6); cil(0.1, 0.12, [x, y, z], oro, 12);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.025, 8, 28), oro); aro.position.set(x, y, z - 0.08); destinoActual().add(aro);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; vela(x + Math.cos(a) * 0.45, y + Math.sin(a) * 0.45, z - 0.1, destinoActual()); } }
/** Velas con llama (la llama se mueve en cada cuadro). */
const VELAS = [];
function vela(x, y, z, padre) { cil(0.06, 0.04, [x, y, z + 0.02], oro, 12); cil(0.035, 0.22, [x, y, z + 0.15], crema, 10);
  const f = figura(llamaTex, [1, 1, 1], padre); VELAS.push({ f, x, y, z: z + 0.27, i: VELAS.length }); }

// ============================== SALÓN (1897) ==============================
const gS = nuevo(XS);
caja([7.6, 9, 0.2], [XS, 1, -0.1], tablas);
I.cuarto(XS, 7.4, F, 3.9, papel('#8a3a44', '#f0c890', 1.1, [1.15, 1.05, 1.0]), techo);
I.franja(XS, 7.4, F, 1.1, madera); caja([7.4, 0.07, 0.07], [XS, F - 0.04, 1.13], maderaOsc); caja([7.4, 0.12, 0.14], [XS, F - 0.06, 3.82], crema);
// alfombra
caja([3.6, 2.6, 0.02], [XS - 0.3, 3.2, 0.01], toon([0.55, 0.14, 0.16], 0.8)); caja([3.1, 2.1, 0.025], [XS - 0.3, 3.2, 0.012], toon([0.85, 0.66, 0.36], 0.8));
caja([2.5, 1.5, 0.03], [XS - 0.3, 3.2, 0.014], toon([0.30, 0.18, 0.35], 0.8));
// chimenea con fuego, espejo dorado y velas
const CHX = XS - 0.7;
caja([2.0, 0.55, 1.35], [CHX, F - 0.27, 0.675], ladrillo); caja([0.95, 0.08, 0.8], [CHX, F - 0.55, 0.42], negro);
caja([2.3, 0.7, 0.1], [CHX, F - 0.33, 1.4], maderaOsc); caja([2.1, 0.62, 0.06], [CHX, F - 0.3, 0.03], maderaOsc);
caja([1.35, 0.05, 1.0], [CHX, F - 0.03, 2.35], oro); caja([1.15, 0.06, 0.8], [CHX, F - 0.05, 2.35], espejo);
for (const dx of [-0.85, 0.85]) vela(CHX + dx, F - 0.35, 1.45, gS);
caja([0.3, 0.2, 0.26], [CHX, F - 0.32, 1.58], toon([0.35, 0.55, 0.75], 0.7));        // un jarrón chino sobre la repisa
const FUEGO = [-0.25, 0.05, 0.3].map(dx => ({ f: figura(llamaTex, [1, 1, 1], gS), dx }));
for (let i = 0; i < 3; i++) { const l = cil(0.05, 0.6, [CHX - 0.2 + i * 0.2, F - 0.62, 0.1], maderaT, 8); l.rotation.y = PI / 2; }
const luzFuego = new THREE.PointLight(0xff8a3a, 6, 4, 2); luzFuego.position.set(CHX, F - 1.0, 0.6); gS.add(luzFuego);
// reloj de péndulo (las agujas giran cuando pasan los 40 años)
const RLX = XS + 0.75;
caja([0.7, 0.16, 1.4], [RLX, F - 0.09, 2.45], maderaT); caja([0.78, 0.18, 0.1], [RLX, F - 0.1, 3.18], maderaOsc);
caja([0.5, 0.04, 0.6], [RLX, F - 0.18, 2.0], vidrio);
{ const cara = cil(0.25, 0.04, [RLX, F - 0.19, 2.78], blanco, 28); cara.rotation.x = PI / 2; const aro = cil(0.28, 0.03, [RLX, F - 0.18, 2.78], oro, 28); aro.rotation.x = PI / 2; }
for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; caja([0.02, 0.01, i % 3 ? 0.03 : 0.06], [RLX + Math.sin(a) * 0.2, F - 0.215, 2.78 + Math.cos(a) * 0.2], negro, [0, a, 0]); }
const aguja = l => { const g = new THREE.Group(); g.position.set(RLX, F - 0.23, 2.78); gS.add(g); caja([0.025, 0.012, l], [0, 0, l / 2], negro, [0, 0, 0], g); return g; };
const agH = aguja(0.12), agM = aguja(0.19);
const pendulo = new THREE.Group(); pendulo.position.set(RLX, F - 0.2, 2.5); gS.add(pendulo);
caja([0.015, 0.01, 0.45], [0, 0, -0.22], oro, [0, 0, 0], pendulo); { const d = cil(0.07, 0.02, [0, 0, -0.48], oro, 16, pendulo); d.rotation.x = PI / 2; }
// aparador con el cajón; ventana con cortinas arriba
const APX = XS + 2.05;
caja([1.6, 0.55, 1.0], [APX, F - 0.3, 0.5], maderaT); caja([1.72, 0.64, 0.06], [APX, F - 0.3, 1.03], maderaOsc);
for (const dx of [-0.4, 0.4]) { caja([0.72, 0.03, 0.5], [APX + dx, F - 0.585, 0.33], maderaOsc); cil(0.025, 0.04, [APX + dx * 0.25, F - 0.61, 0.38], oro, 8).rotation.x = PI / 2; }
const cajon = new THREE.Group(); cajon.position.set(APX, F - 0.58, 0.8); gS.add(cajon);
caja([1.4, 0.04, 0.24], [0, 0, 0], maderaT, [0, 0, 0], cajon); caja([1.36, 0.5, 0.03], [0, 0.26, -0.1], maderaOsc, [0, 0, 0], cajon);
for (const s of [-1, 1]) caja([0.03, 0.5, 0.2], [s * 0.67, 0.26, 0], maderaOsc, [0, 0, 0], cajon);
caja([0.14, 0.04, 0.04], [0, -0.03, 0.02], oro, [0, 0, 0], cajon);
const cartaCajon = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.3), new THREE.MeshBasicMaterial({ map: cartaTex })); cartaCajon.position.set(0.1, 0.24, -0.08); cartaCajon.rotation.z = 0.2; cajon.add(cartaCajon);
cil(0.12, 0.05, [APX - 0.45, F - 0.3, 1.08], oro, 14); cil(0.08, 0.32, [APX - 0.45, F - 0.3, 1.28], liso([1, 0.95, 0.8], 0.2, [1, 0.85, 0.55], 1.6), 14);   // lámpara de aceite
cil(0.1, 0.3, [APX + 0.45, F - 0.3, 1.21], toon([0.25, 0.45, 0.70], 0.7), 14);
for (const [dx, dz, col] of [[-0.06, 0.42, [0.9, 0.3, 0.35]], [0.07, 0.46, [0.95, 0.85, 0.3]], [0.0, 0.52, [0.9, 0.3, 0.35]]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), toon(col, 0.8)); b.position.set(APX + 0.45 + dx, F - 0.3, 1.06 + dz); gS.add(b); }
ventanaCortinas(APX, 2.45, 1.1, 1.3, cortinaR, true);
// izquierda: mecedora, mesita con juego de té, cuadros, planta en el rincón; derecha: biblioteca
R.poner('Rockingchair_01', [XS - 2.55, 4.1, 0], rad(25));
const hT = I.mesa(XS - 2.1, 2.7, 0.7, 0.6, 0.7, maderaC); R.sobre('casa', [XS - 2.1, 2.7, hT], 0.6, 0, { prob: 1, cada: [0.2, 0.3] });
for (const [dx, z, w, h] of [[-2.7, 2.3, 0.5, 0.65], [-2.0, 2.45, 0.55, 0.4], [-2.35, 3.05, 0.4, 0.3]]) R.cuadro([XS + dx, F - 0.03, z], w, h);
I.contra('potted_plant_02', XS - 3.3, F); I.contra('wooden_bookshelf_worn', XS + 3.35, F);
I.luces(gS, XS, 2.0, 3.5, 16, F); arana(XS - 0.3, 2.8, 3.25);
en(null);

// ============================== ESTUDIO de Elgar ==============================
const gE = nuevo(XE);
caja([7.6, 9, 0.2], [XE, 1, -0.1], tablasOsc);
I.cuarto(XE, 7.4, F, 3.9, papel('#2f5a44', '#d8c58a', 1.1, [1.25, 1.2, 1.1]), techo);
I.franja(XE, 7.4, F, 1.05, madera); caja([7.4, 0.07, 0.07], [XE, F - 0.04, 1.08], maderaOsc); caja([7.4, 0.12, 0.14], [XE, F - 0.06, 3.82], crema);
caja([3.4, 2.4, 0.02], [XE, 3.3, 0.01], toon([0.20, 0.30, 0.50], 0.8)); caja([2.9, 1.9, 0.025], [XE, 3.3, 0.012], toon([0.80, 0.62, 0.32], 0.8));
// piano vertical con partitura y velas
const PNX = XE - 1.35;
caja([1.7, 0.62, 1.35], [PNX, F - 0.33, 0.675], negro); caja([1.8, 0.68, 0.06], [PNX, F - 0.34, 1.37], negro);
caja([1.6, 0.4, 0.08], [PNX, F - 0.8, 0.86], negro); caja([1.5, 0.3, 0.04], [PNX, F - 0.82, 0.92], blanco);
for (let i = 0; i < 14; i++) if (i % 7 !== 2 && i % 7 !== 6) caja([0.05, 0.16, 0.035], [PNX - 0.7 + i * 0.105 + 0.05, F - 0.74, 0.955], negro);
for (const dx of [-0.75, 0.75]) caja([0.08, 0.5, 0.86], [PNX + dx, F - 0.85, 0.43], negro);
const partituraTex = lienzo(256, 192, (g, W, H) => { g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 2; const r = rngS(31);
  for (let s = 0; s < 3; s++) { const y0 = H * (0.15 + s * 0.3); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(W * 0.06, y0 + i * 7); g.lineTo(W * 0.94, y0 + i * 7); g.stroke(); }
    for (let n = 0; n < 9; n++) { const x = W * (0.12 + n * 0.09), y = y0 + 3.5 * Math.floor(r() * 9); g.fillStyle = '#1e1428'; g.beginPath(); g.ellipse(x, y, 5, 4, -0.3, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 5, y); g.lineTo(x + 5, y - 22); g.stroke(); } } });
lamina(partituraTex, 0.75, 0.55, [PNX, F - 0.68, 1.15], gE, 0, 1.0); caja([0.85, 0.04, 0.05], [PNX, F - 0.66, 0.86], negro);
for (const dx of [-0.6, 0.6]) vela(PNX + dx, F - 0.35, 1.4, gE);
caja([1.4, 0.5, 0.5], [PNX, F - 1.5, 0.25], maderaOsc);                                 // banqueta
R.cuadro([PNX, F - 0.03, 2.55], 0.8, 0.55);
// busto de Beethoven en su columna
cil(0.2, 1.1, [XE - 2.75, F - 0.45, 0.55], blanco, 16); caja([0.5, 0.5, 0.08], [XE - 2.75, F - 0.45, 1.14], blanco);
{ const cab = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), blanco); cab.position.set(XE - 2.75, F - 0.45, 1.55); cab.scale.z = 1.2; gE.add(cab);
  const hom = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 10), blanco); hom.position.set(XE - 2.75, F - 0.45, 1.27); hom.scale.set(1.2, 0.8, 0.6); gE.add(hom); }
// escritorio con papeles, tintero y lámpara; ventana con cortinas; bibliotecas
const ESX = XE + 1.55, hE = I.mesa(ESX, 4.55, 1.4, 0.7, 0.76, madera);
for (let i = 0; i < 4; i++) caja([0.3, 0.22, 0.01], [ESX - 0.55 + i * 0.28, 4.45 + (i % 2) * 0.12, hE + 0.006 + i * 0.002], papelM, [0, 0, (i - 1.5) * 0.25]);
cil(0.08, 0.12, [ESX + 0.5, 4.6, hE + 0.06], negro, 12); { const pl = cil(0.012, 0.4, [ESX + 0.55, 4.6, hE + 0.25], crema, 6); pl.rotation.y = 0.35; }
cil(0.12, 0.05, [ESX - 0.75, 4.7, hE + 0.02], oro, 14); cil(0.08, 0.3, [ESX - 0.75, 4.7, hE + 0.2], liso([1, 0.95, 0.8], 0.2, [1, 0.85, 0.55], 1.6), 14);
R.sobre('oficina', [ESX + 0.1, 4.85, hE], 0.6, 0, { prob: 1, cada: [0.2, 0.3] });
ventanaCortinas(ESX, 2.55, 1.1, 1.3, cortinaV, false);
I.contra('wooden_bookshelf_worn', XE + 3.3, F); I.contra('potted_plant_01', XE - 3.35, F);
I.luces(gE, XE, 2.0, 3.5, 16, F); arana(XE, 2.8, 3.25);
// tarjetas de acertijos (dibujos que flotan alrededor de Elgar)
const tarjeta = (tipo, seed) => lienzo(192, 192, (g, W, H) => {
  g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
  if (tipo === 'cruz') { g.lineWidth = 4; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { g.fillStyle = (i * 7 + j * 3 + seed) % 5 === 0 ? '#1e1428' : '#fff'; g.fillRect(W * (0.16 + i * 0.136), H * (0.16 + j * 0.136), W * 0.13, H * 0.13); g.strokeRect(W * (0.16 + i * 0.136), H * (0.16 + j * 0.136), W * 0.13, H * 0.13); } }
  if (tipo === 'cifra') { g.save(); g.translate(0, H * 0.12); symRow(g, W, H * 0.3, 4, seed, { pad: 0.1 }); g.translate(0, H * 0.4); symRow(g, W, H * 0.3, 4, seed + 4, { pad: 0.1 }); g.restore(); }
  if (tipo === 'preg') { g.fillStyle = '#c8443a'; g.font = '800 ' + H * 0.7 + 'px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', W / 2, H * 0.55); } });
const TARJ = [['cruz', 3], ['cifra', 9], ['preg', 1], ['cifra', 5]].map(([a, b]) => figura(tarjeta(a, b), [1, 1, 1], gE));
en(null);

// ============================== CARTA (el escritorio de cerca) ==============================
const gC = nuevo(XC);
caja([7.6, 9, 0.2], [XC, 1, -0.1], tablas);
I.cuarto(XC, 7.4, F, 3.9, papel('#7a4a30', '#e8c890', 1.1, [1.2, 1.1, 1.0]), techo);
I.franja(XC, 7.4, F, 1.1, madera);
ventanaCortinas(XC - 0.3, 2.5, 1.2, 1.3, cortinaR, true); R.cuadro([XC + 1.6, F - 0.03, 2.5], 0.6, 0.45); R.cuadro([XC - 2.0, F - 0.03, 2.4], 0.45, 0.6);
caja([4.2, 2.6, 0.08], [XC, 2.6, 1.0], tablasOsc); caja([4.0, 2.4, 0.95], [XC, 2.6, 0.48], maderaT);
caja([3.2, 1.8, 0.012], [XC, 2.4, 1.045], toon([0.20, 0.38, 0.26], 0.85));            // paño verde del escritorio
const LW = 1.5, LH = 0.82, LY = 2.35, LZ = 1.055;
const hoja = new THREE.Mesh(new THREE.PlaneGeometry(LW, LH), new THREE.MeshBasicMaterial({ map: lienzo(1830, 1000, (g, W, H) => { pergamino(g, W, H);
  g.strokeStyle = 'rgba(120,90,50,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, 12); g.lineTo(W / 2, H - 12); g.stroke(); }) }));
hoja.position.set(XC, LY, LZ); hoja.rotation.z = 0.02; gC.add(hoja);
const RENGLON = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(LW * 0.98, LH * 0.28), new THREE.MeshBasicMaterial({ map: lienzo(1830, 300, (g, W, H) => symRow(g, W, H, 29, 100 + i * 17, { pad: 0.035, dotAfter: i === 2 ? 4 : -1 })), transparent: true }));
  m.position.set(XC, LY + LH * (0.3 - i * 0.3), LZ + 0.002); m.rotation.z = 0.02; gC.add(m); return m; });
// cosas del escritorio: tintero con pluma, vela, sobre con sello, libros, lupa, reloj de bolsillo
cil(0.11, 0.14, [XC + 0.55, 3.0, 1.11], negro, 14); { const pl = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.55, 8), crema); pl.position.set(XC + 0.6, 3.0, 1.4); pl.rotation.y = 0.4; gC.add(pl); }
vela(XC - 0.6, 3.05, 1.04, gC);
caja([0.5, 0.34, 0.012], [XC + 0.5, 1.7, 1.05], crema, [0, 0, -0.3]); { const s = cil(0.05, 0.015, [XC + 0.5, 1.7, 1.06], rojo, 14); }
for (let i = 0; i < 3; i++) caja([0.7 - i * 0.05, 0.5, 0.1], [XC - 0.05, 3.35, 1.09 + i * 0.1], [rojo, verde, maderaT][i], [0, 0, i * 0.15]);
{ const aro = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 24), oro); aro.position.set(XC - 0.5, 1.72, 1.07); gC.add(aro);
  const v = cil(0.11, 0.005, [XC - 0.5, 1.72, 1.065], vidrio, 20); const m = caja([0.04, 0.3, 0.03], [XC - 0.45, 1.47, 1.07], maderaOsc, [0, 0, 0.3]); }
cil(0.09, 0.02, [XC + 0.05, 1.68, 1.06], oro, 16); cil(0.075, 0.022, [XC + 0.05, 1.68, 1.062], blanco, 16);
I.luces(gC, XC, 1.0, 3.4, 14, F);
en(null);

// ============================== SALA moderna (descifradores · concurso · teorías) ==============================
const gM = nuevo(XM);
I.baldosas(XM, 26, -3, F, 0.65, [0.78, 0.80, 0.82], [0.70, 0.72, 0.75]); I.cuarto(XM, 26, F, 3.9, pintada([0.92, 0.95, 1.0]), techoBl);
I.franja(XM, 26, F, 1.0, toon([0.40, 0.55, 0.72], 0.8));
for (let x = -11; x <= 11; x += 3.6) for (const y of [1.0, 3.8]) I.tubo(XM + x, y, 3.88);
// --- descifradores: pizarra con los símbolos, tres escritorios con compu
const PIZ = lienzo(1830, 300, (g, W, H) => { g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, W, H); symRow(g, W, H, 22, 100, { pad: 0.03, color: '#1e2a5a' }); });
caja([5.6, 0.05, 1.35], [XL + 0.3, F - 0.03, 2.55], metal); caja([5.45, 0.06, 1.2], [XL + 0.3, F - 0.05, 2.55], blanco);
lamina(PIZ, 5.1, 0.55, [XL + 0.3, F - 0.085, 2.85], gM, 0, 1.0);
rotulo('¿A = C?', 0.15, '#c62828', XL - 1.6, F - 0.09, 2.3, 1.2, 'mano'); rotulo('¿E?', 0.15, '#1e3a8a', XL + 0.35, F - 0.09, 2.3, 0.8, 'mano'); rotulo('¿notas?', 0.15, '#2e7d32', XL + 2.1, F - 0.09, 2.3, 1.3, 'mano');
caja([5.4, 0.08, 0.04], [XL + 0.3, F - 0.1, 1.9], metal);
const RX = [XL - 1.6, XL, XL + 1.6], RY = 3.9, SOL = ['MENSAJE 1', 'MENSAJE 2', 'MENSAJE 3'], SOLC = ['#ff8a5c', '#59c3a0', '#7aa8ff'];
const apagada = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.04, 0.05, 0.07) });
const PANT = RX.map((x, i) => {
  const dx = x + 0.5, h = I.mesa(dx, 4.85, 1.0, 0.6, 0.76, maderaC);
  caja([0.08, 0.08, 0.25], [dx, 4.95, h + 0.12], negro); caja([0.66, 0.05, 0.46], [dx, 4.93, h + 0.48], negro);
  caja([0.45, 0.16, 0.02], [dx - 0.05, 4.7, h + 0.01], gris);                          // teclado
  const on = new THREE.MeshBasicMaterial({ map: lienzo(256, 176, (g, W, H) => { g.fillStyle = '#10261c'; g.fillRect(0, 0, W, H); g.fillStyle = SOLC[i]; g.fillRect(W * 0.08, H * 0.12, W * 0.84, H * 0.16);
    g.fillStyle = '#e8f4ec'; g.font = '700 ' + H * 0.2 + 'px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SOL[i], W / 2, H * 0.52);
    g.fillStyle = 'rgba(232,244,236,.5)'; for (let j = 0; j < 3; j++) g.fillRect(W * 0.15, H * (0.68 + j * 0.09), W * (0.7 - j * 0.15), H * 0.04); }) });
  on.color.setScalar(1.4);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.38).rotateX(PI / 2), apagada); scr.position.set(dx, 4.9, h + 0.48); gM.add(scr);
  if (i === 1) R.sobre('oficina', [dx + 0.45, 4.95, h], 0.2, 0, { prob: 1 });
  return { scr, on, dx, h };
});
R.poner('wall_clock', [XL - 2.6, F - 0.05, 3.3], 0, { centro: true }); I.contra('steel_frame_shelves_01', XL - 3.4, F);
for (const z of [0.5, 1.1, 1.7]) for (let i = 0; i < 5; i++) caja([0.08, 0.28, 0.32], [XL - 3.75 + i * 0.17, F - 0.3, z + 0.12], [verde, rojo, blanco][(i + Math.round(z * 3)) % 3]);
// --- entre medio: puerta de la sociedad, dispenser, planta
I.puertaY(XM - 4.0, F, [0.55, 0.38, 0.22], 'SOCIEDAD ELGAR');
caja([0.45, 0.45, 1.0], [XM - 2.7, F - 0.35, 0.5], blanco); cil(0.17, 0.5, [XM - 2.7, F - 0.35, 1.25], liso([0.35, 0.6, 0.9], 0.1), 16);
I.contra('potted_plant_01', XM + 3.0, F);
// --- concurso 2007: cartel, mesa del jurado, trofeo sobre su pedestal
caja([2.9, 0.05, 0.7], [XM, F - 0.04, 3.2], toon([0.12, 0.22, 0.50], 0.8)); rotulo('CONCURSO 2007', 0.3, '#ffd23a', XM, F - 0.08, 3.2, 2.6);
for (const dx of [-1.9, 1.9]) R.cuadro([XM + dx, F - 0.03, 2.1], 0.5, 0.65);
const hJ = I.mesa(XM, 4.4, 2.3, 0.6, 0.76, madera);
caja([2.3 * K + 0.06, 0.6 * K + 0.06, 0.02], [XM, 4.4, hJ + 0.01], toon([0.62, 0.10, 0.14], 0.75)); caja([2.3 * K + 0.06, 0.02, hJ - 0.1], [XM, 4.4 - 0.39, (hJ + 0.1) / 2 + 0.02], toon([0.62, 0.10, 0.14], 0.75));
for (const [dx, n] of [[-0.75, 'JURADO'], [0.75, 'JURADO']]) { caja([0.5, 0.02, 0.16], [XM + dx, 4.15, hJ + 0.1], blanco, [rad(-15), 0, 0]); rotulo(n, 0.06, '#1e1428', XM + dx, 4.13, hJ + 0.1, 0.42); }
for (const dx of [-1.1, 1.1]) cil(0.04, 0.14, [XM + dx, 4.5, hJ + 0.08], vidrio, 10);
caja([0.65, 0.65, 1.0], [XM, 3.0, 0.5], blanco); caja([0.75, 0.75, 0.06], [XM, 3.0, 1.02], gris); caja([0.55, 0.02, 0.18], [XM, 2.66, 0.7], oro);
rotulo('PREMIO', 0.09, '#1e1428', XM, 2.645, 0.7, 0.48);
const trofeo = new THREE.Group(); trofeo.position.set(XM, 3.0, 1.05); gM.add(trofeo);
{ const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.09, 0.32, 20).rotateX(PI / 2), oro); cup.position.z = 0.5; trofeo.add(cup);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 10).rotateX(PI / 2), oro); st.position.z = 0.24; trofeo.add(st);
  const bs = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 18).rotateX(PI / 2), maderaOsc); bs.position.z = 0.06; trofeo.add(bs);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 14).rotateX(PI / 2), oro); h.position.set(s * 0.24, 0, 0.52); trofeo.add(h); } }
// --- teorías: tres atriles con mensaje, melodía y dibujo
const ATR = [XT - 1.4, XT + 0.5, XT + 2.4], ATY = 4.3;
const atrilTex = [
  lienzo(256, 256, (g, W, H) => { g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a1a0e'; g.font = '400 34px Mano, Montserrat'; g.textAlign = 'left';
    ['Querida', 'Dora:', '...', '¿te', 'acordás?'].forEach((s, i) => g.fillText(s, W * 0.14, H * (0.2 + i * 0.15))); }),
  partituraTex,
  lienzo(256, 256, (g, W, H) => { g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#6dbb58'; g.fillRect(0, H * 0.7, W, H * 0.3); g.fillStyle = '#d9505a'; g.fillRect(W * 0.3, H * 0.42, W * 0.4, H * 0.3);
    g.fillStyle = '#7a4b2a'; g.beginPath(); g.moveTo(W * 0.26, H * 0.44); g.lineTo(W * 0.5, H * 0.22); g.lineTo(W * 0.74, H * 0.44); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(W * 0.82, H * 0.18, W * 0.08, 0, 7); g.fill(); }),
];
const pregTex = lienzo(256, 256, (g, W, H) => { g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8443a'; g.font = '800 170px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', W / 2, H * 0.55); });
const ATRILES = ATR.map((x, i) => {
  for (const [dx, a] of [[-0.3, 0.12], [0.3, -0.12]]) caja([0.05, 0.05, 2.0], [x + dx, ATY + 0.05, 0.98], maderaC, [0, a, 0]);
  caja([0.05, 0.05, 1.9], [x, ATY + 0.4, 0.92], maderaC, [rad(-14), 0, 0]); caja([0.95, 0.12, 0.05], [x, ATY - 0.02, 1.32], maderaC);
  const g = new THREE.Group(); g.position.set(x, ATY - 0.06, 1.8); gM.add(g);
  caja([0.92, 0.04, 0.92], [0, 0.02, 0], maderaOsc, [0, 0, 0], g);
  const pic = lamina(pregTex, 0.84, 0.84, [0, -0.005, 0], g, 0, 1.0);
  return { g, pic, x };
});
for (const [x, z, w, h] of [[ATR[0] + 0.95, 2.7, 0.5, 0.6], [ATR[1] + 0.95, 2.9, 0.45, 0.35], [ATR[1] - 0.95, 2.6, 0.4, 0.5], [ATR[2] + 0.9, 2.75, 0.4, 0.55]]) R.cuadro([x, F - 0.03, z], w, h);
I.contra('wooden_bookshelf_worn', XT + 3.4, F); R.poner('wall_clock', [XT - 2.3, F - 0.05, 3.1], 0, { centro: true }); I.contra('potted_plant_02', XT - 2.9, F);
for (const x of [XL, XM, XT]) I.luces(gM, x, 2.0, 3.4, 13, F);
en(null);

// ============================== personajes ==============================
const D = personaje({ ropa: 'blusa_falda', sombrero: 'pelo_rodete_marron', manos: 'mano_clara', calzado: 'zapato' });                 // Dora, 1897
const DV = personaje({ ropa: 'blusa_falda_marron', sombrero: 'pelo_rodete_gris', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });   // Dora, 1937
const E = personaje({ ropa: 'traje', sombrero: 'pelo_marron', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' });            // Edward Elgar
const RS = [
  personaje({ ropa: 'remera', sombrero: 'pelo_negro', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' }),
  personaje({ ropa: 'buzo', sombrero: 'pelo_rubio', manos: 'mano_clara', calzado: 'zapato' }),
  personaje({ ropa: 'remera_celeste', sombrero: 'pelo_largo_negro', manos: 'mano_clara', calzado: 'zapato' }),
];
const J = [personaje({ ropa: 'traje_marron', sombrero: 'pelo_gris', extras: ['anteojos', 'bigote'], manos: 'mano_clara', calzado: 'zapato_marron' }),
  personaje({ ropa: 'vestido_verde', sombrero: 'pelo_rodete_gris', manos: 'mano_clara', calzado: 'zapato' })];
const TODOS = [D, DV, E, ...RS, ...J];
// lo que tienen en la mano
const cartaD = enMano(D, cartaTex, 0.5, 0.6);
const revista = enMano(E, lienzo(300, 380, (g, W, H) => { g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, W, H); g.fillStyle = '#b71c1c'; g.fillRect(0, 0, W, H * 0.2);
  g.fillStyle = '#fff'; g.font = '700 46px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PALL MALL', W / 2, H * 0.1);
  g.fillStyle = '#1e1428'; g.font = '700 30px Montserrat'; const L2 = 'XQZBKRMWTPLFHVDS'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.fillText(L2[(i * 4 + j * 5) % 16], W * (0.2 + j * 0.2), H * (0.34 + i * 0.16));
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); }), 0.5, 0.62);
const libro = enMano(DV, lienzo(300, 390, (g, W, H) => { g.fillStyle = '#7a1f2a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e8c060'; g.lineWidth = 8; g.strokeRect(16, 16, W - 32, H - 32);
  g.fillStyle = '#ffd23a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 44px Montserrat'; g.fillText('MEMORIAS', W / 2, H * 0.32); g.font = '800 78px Montserrat'; g.fillText('1937', W / 2, H * 0.62); }), 0.46, 0.6);
const LEE = [[[-0.27, 1.02], [-0.50, 0.78], [-0.29, 0.92]], [[0.27, 1.02], [0.50, 0.78], [0.29, 0.92]]];
const LEVANTA = [[[-0.27, 1.02], [-0.52, 1.0], [-0.30, 1.2]], [[0.27, 1.02], [0.52, 1.0], [0.30, 1.2]]];
const ESCRIBE = [POSES.quieto[0], [[0.27, 1.02], [0.6, 0.78], [0.85, 0.7]]];
const MANO_CAJON = [POSES.quieto[0], [[0.27, 1.02], [0.6, 0.8], [0.9, 0.55]]];
const RIE = [[[-0.27, 1.02], [-0.55, 0.75], [-0.25, 0.55]], [[0.27, 1.02], [0.55, 0.75], [0.25, 0.55]]];

// signos que flotan junto a las cabezas
const signoTex = (s, col = '#ffd23a') => lienzo(128, 160, g => { g.font = '800 150px Montserrat'; g.textAlign = 'center'; g.lineJoin = 'round';
  g.lineWidth = 16; g.strokeStyle = '#1e1428'; g.strokeText(s, 64, 138); g.fillStyle = col; g.fillText(s, 64, 138); });
const qTex = signoTex('?'), exTex = signoTex('!'), okTex = signoTex('✓', '#59c36a');
const Q = Array.from({ length: 4 }, () => figura(qTex)), EX = Array.from({ length: 4 }, () => figura(exTex)), OK = figura(okTex);
const XX = [figura(cruzTex), figura(cruzTex), figura(cruzTex)];
const CHIS = Array.from({ length: 6 }, () => figura(chispaTex));
/** Signo al costado de la cabeza (lado s = -1 izquierda, 1 derecha). */
const signo = (m, P, s, kk, t, esc = 1) => { const e = 0.85 * esc; ver(m, kk > 0.02, P.x + s * 0.62 * esc, P.y - 0.15, (P.alto0 || 0) + 2.45 * esc + 0.05 * Math.sin(t * 5), 0.42 * kk * e, 0.52 * kk * e); m.material.rotation = 0.15 * Math.sin(t * 6 + s); };
const pose = (P, p, t, f) => { P.alto0 = p.alto || 0; P.posar(vivo(p, t, f)); };

// ============================== cámara ==============================
const DX0 = XS - 0.3, DY0 = 3.5, EX0 = XE + 0.3, EY0 = 3.6;
k.shots([
  // SALÓN: la joven abre la carta (cuadro 0 ya con la carta y la cámara viajando)
  { t: 0, pos: [XS + 0.6, 0.7, 2.1], look: [DX0, DY0, 1.75], des: 0.6 },
  { t: 1.75, pos: [DX0 - 0.15, 1.15, 2.0], look: [DX0, DY0, 1.8], des: 0.7, glide: true },
  { t: T.garabatos - 0.1, pos: [DX0, 1.6, 2.0], look: [DX0, DY0, 1.85], foco: 1.9, des: 1.4 },
  { t: c[1], pos: [XS + 0.2, -1.7, 2.2], look: [XS, F, 1.7], des: 0.35 },
  { t: T.nadie, pos: [DX0 + 0.05, 0.6, 2.15], look: [DX0, DY0, 1.85], des: 0.6 },
  { t: 7.6, pos: [XS + 1.3, 0.7, 2.05], look: [DX0 - 0.3, DY0 + 0.3, 1.7], des: 0.5 },
  // ESTUDIO: Elgar y los acertijos
  { t: c[2], pos: [XE + 0.2, -1.5, 2.2], look: [XE + 0.1, F, 1.7], cut: true, des: 0.35 },
  { t: T.compositor + 0.3, pos: [EX0 + 0.15, 0.6, 2.1], look: [EX0 + 0.1, EY0, 1.8], des: 0.6 },
  { t: T.acertijos - 0.1, pos: [EX0, -0.1, 2.15], look: [EX0, EY0, 1.75], des: 0.5 },
  // CARTA: los 87 símbolos
  { t: c[3], pos: [XC, 1.0, 2.6], look: [XC, LY + 0.05, LZ], des: 0.8, cut: true },
  { t: T.tres - 0.2, pos: [XC - 0.4, 1.25, 2.4], look: [XC - 0.4, LY, LZ], des: 1.0 },
  { t: 15.2, pos: [XC + 0.4, 1.25, 2.4], look: [XC + 0.4, LY, LZ], des: 1.0 },
  { t: T.girados - 0.5, pos: [XC + 0.1, 1.75, 1.8], look: [XC + 0.1, LY - 0.05, LZ], des: 1.4 },
  // SALÓN: no la puede leer, el cajón, 40 años, el libro
  { t: c[4], pos: [DX0 + 0.1, 0.4, 2.15], look: [DX0, DY0, 1.75], cut: true, des: 0.55 },
  { t: CAMINA0 - 0.1, pos: [XS + 0.8, -1.4, 2.2], look: [XS + 0.8, F, 1.6], des: 0.35 },
  { t: ABRE + 0.05, pos: [XS + 1.45, 1.0, 2.15], look: [XS + 1.45, F - 0.6, 1.75], des: 0.7 },
  { t: RELOJ0, pos: [RLX, 3.5, 2.6], look: [RLX, F, 2.62], foco: 2.0, des: 1.6 },
  { t: RELOJ1 + 0.05, pos: [DX0 + 0.15, 0.3, 2.15], look: [DX0, DY0, 1.8], des: 0.55 },
  { t: T.publico - 0.1, pos: [DX0, 0.8, 2.1], look: [DX0, DY0, 1.95], des: 0.7 },
  // ESTUDIO: el código "imposible" de la revista
  { t: c[5], pos: [XE - 0.1, -1.3, 2.2], look: [XE, F, 1.7], cut: true, des: 0.35 },
  { t: T.raro + 0.4, pos: [EX0 + 0.1, 0.7, 2.05], look: [EX0, EY0, 1.8], des: 0.6 },
  { t: T.resuelto - 0.1, pos: [EX0, 1.4, 1.95], look: [EX0, EY0, 1.8], des: 0.8 },
  { t: T.imposible - 0.2, pos: [XE + 1.5, 0.6, 2.1], look: [EX0 - 0.1, EY0 + 0.2, 1.7], des: 0.5 },
  // SALA: los descifradores
  { t: c[6], pos: [XL + 0.2, -2.4, 2.2], look: [XL + 0.2, F, 1.6], cut: true, des: 0.35 },
  { t: T.probaron = at('probaron', c[6]), pos: [XL + 0.1, 1.4, 2.1], look: [XL + 0.1, RY, 1.75], des: 0.6 },
  { t: T.encontro - 0.15, pos: [XL + 0.25, -2.6, 2.25], look: [XL + 0.2, F, 1.6], des: 0.35 },
  { t: T.distinto, pos: [XL + 1.85, 1.4, 2.05], look: [XL + 1.85, RY, 1.65], des: 0.6 },
  // CONCURSO (viaje por la sala)
  { t: c[7], pos: [XM - 3.0, -1.2, 2.2], look: [XM - 2.6, F, 1.6], des: 0.35 },
  { t: T.premio, pos: [XM, -0.6, 2.2], look: [XM, F, 1.55], des: 0.4, glide: true },
  { t: T.nadie7 - 0.1, pos: [XM, 0.6, 2.15], look: [XM, 4.6, 1.8], des: 0.6 },
  { t: c[8] - 0.05, pos: [XM + 0.15, 0.8, 2.1], look: [XM + 0.15, 4.6, 1.8], des: 0.6 },
  // TEORÍAS (viaje): mensaje, melodía, dibujo
  { t: T.mensaje + 0.05, pos: [ATR[0] - 0.4, 1.0, 2.1], look: [ATR[0] - 0.4, ATY, 1.75], des: 0.6, glide: true },
  { t: T.melodia - 0.25, pos: [ATR[1], 1.4, 2.0], look: [ATR[1], ATY, 1.8], des: 0.7 },
  { t: T.dibujo - 0.25, pos: [ATR[2], 1.4, 2.0], look: [ATR[2], ATY, 1.8], des: 0.7 },
  // SALÓN: la broma y la carta que sigue ahí
  { t: c[9], pos: [XS + 0.05, -0.5, 2.2], look: [XS + 0.05, 3.6, 1.8], cut: true, des: 0.4 },
  { t: T.broma - 0.1, pos: [XS + 0.05, 0.3, 2.15], look: [XS + 0.05, 3.6, 1.8], des: 0.5 },
  { t: c[10], pos: [XS - 0.4, 0.9, 2.1], look: [XS - 0.45, 3.6, 1.8], des: 0.6 },
  { t: T.carta + 0.6, pos: [XS - 0.45, 1.55, 2.05], look: [XS - 0.45, 3.6, 1.9], foco: 2.0, des: 1.4 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('87 SÍMBOLOS', T.ochenta, T.girados - 0.2, 90);
grande('¡SIN GANADOR!', T.gano - 0.05, c[8] - 0.05, 86);
grande('¿QUÉ DECÍA?', T.carta + 0.3, END + 1, 92);
tag({ text: 'Inglaterra, 1897', en: () => D.punto(0, 1.95), off: [190, -240], from: 2.6, to: c[1] - 0.1 });
tag({ text: 'Más de 100 años', en: [XS + 0.75, F - 0.2, 3.2], off: [0, -220], from: T.cien - 0.1, to: 7.5 });
tag({ text: 'Edward Elgar', en: () => E.punto(0, 1.95), off: [210, -230], from: T.compositor - 0.3, to: c[3] - 0.1 });
tag({ text: 'Nunca la leyó', en: () => D.punto(0, 1.95), off: [-200, -230], from: c[4] + 0.1, to: CAMINA0 - 0.1 });
tag({ text: 'Un cajón', en: [APX, F - 0.6, 1.0], off: [60, -300], from: GUARDA - 0.1, to: RELOJ0 - 0.05 });
tag({ text: '40 años', en: [RLX, F - 0.2, 3.25], off: [0, -160], from: RELOJ0 + 0.2, to: RELOJ1 });
tag({ text: 'Su libro, 1937', en: () => DV.punto(0, 1.95), off: [200, -230], from: T.publico - 0.3, to: c[5] - 0.05 });
tag({ text: 'Código “imposible”', en: () => E.punto(0, 1.95), off: [-170, -240], from: T.raro + 0.6, to: c[6] - 0.1 });
tag({ text: 'Cada uno, otro mensaje', en: [XL + 0.3, F - 0.2, 3.4], off: [0, -160], from: T.encontro + 0.4, to: c[7] - 0.1 });
tag({ text: 'Concurso, 2007', en: [XM, 3.0, 1.9], off: [0, -260], from: T.concurso, to: T.gano - 0.15 });
tag({ text: 'Un mensaje', en: [ATR[0], ATY, 2.35], off: [0, -230], from: T.mensaje, to: T.melodia - 0.3 });
tag({ text: 'Una melodía', en: [ATR[1], ATY, 2.35], off: [0, -230], from: T.melodia - 0.2, to: T.dibujo - 0.3 });
tag({ text: 'Un dibujo', en: [ATR[2], ATY, 2.35], off: [0, -230], from: T.dibujo - 0.2, to: c[9] - 0.05 });
tag({ text: '¿Una broma?', en: () => E.punto(0, 1.95), off: [190, -230], from: T.broma - 0.2, to: c[10] - 0.1 });

// ---------- sonidos ----------
sfx(0.05, 'hiss', 0.25); sfx(T.abre, 'puff', 0.4); sfx(T.garabatos - 0.05, 'riser_to', 0.45); sfx(T.garabatos, 'boom', 0.45);
sfx(T.acertijos, 'pop', 0.4);
for (let i = 0; i < 3; i++) sfx(c[3] + 0.15 + i * 0.45, 'tap', 0.5);
sfx(T.leerla, 'thud', 0.35); sfx(ABRE, 'roll', 0.35); sfx(CIERRA + 0.1, 'thud', 0.55); sfx(RELOJ0, 'riser', 0.45); sfx(T.publico, 'pop', 0.5);
sfx(T.resuelto - 0.05, 'riser_to', 0.5); sfx(T.resuelto, 'pop', 0.7);
for (let i = 0; i < 3; i++) sfx(T.encontro + 0.05 + 0.3 * i, 'tap', 0.5);
sfx(T.concurso - 0.05, 'riser_to', 0.8); sfx(T.concurso, 'boom', 0.5); sfx(T.gano + 0.1, 'thud', 0.55);
sfx(T.mensaje, 'pop', 0.35); sfx(T.melodia, 'pop', 0.35); sfx(T.dibujo, 'pop', 0.35);
sfx(c[10], 'boom', 0.35);
k.destello(T.garabatos, 0.35, '#fff3d0', 0.4); k.sacudir(T.gano + 0.1, 0.05, 0.4);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
function apagarTodo() {
  TODOS.forEach(p => p.posar(oculto)); cartaD.visible = revista.visible = libro.visible = false;
  [...Q, ...EX, OK, ...XX, ...CHIS, ...TARJ].forEach(m => { m.visible = false; });
}
function velas(t) { for (const v of VELAS) llamaEn(v.f, t, v.x, v.y, v.z, 0.12 * (1 + 0.1 * Math.sin(t * 9 + v.i)), v.i); }

function salon(t) {
  FUEGO.forEach((l, i) => llamaEn(l.f, t, CHX + l.dx, F - 0.62, 0.08, 0.42 + 0.08 * Math.sin(t * 7 + i * 2), i));
  luzFuego.intensity = 6 + 1.5 * Math.sin(t * 11) + Math.sin(t * 23);
  pendulo.rotation.y = 0.35 * Math.sin(t * 3.2);
  const gira = Math.max(0, Math.min(t, RELOJ1) - RELOJ0) ** 1.3;
  agM.rotation.y = 0.5 + t * 0.05 + gira * 22; agH.rotation.y = 2.1 + t * 0.004 + gira * 1.8;
  cajon.position.y = F - 0.58 - 0.42 * back(lin(t, ABRE, ABRE + 0.25)) * (1 - prog(t, CIERRA - 0.05, CIERRA + 0.1));
  cartaCajon.visible = t > GUARDA;
  if (t < c[2]) {                                   // abre la carta: no hay palabras
    const abre = 0.55 + 0.45 * back(lin(t, 0.2, T.abre + 0.5)), sorp = t > T.garabatos - 0.1;
    pose(D, { x: DX0, y: DY0, cara: t < 0.9 ? 'normal' : sorp ? (t > c[1] + 0.4 ? 'triste' : 'sorpresa') : 'neutro', brazos: LEE,
      alto: hop(t, T.garabatos - 0.05, 0.1, 0.35), ladeo: t > c[1] ? 6 * Math.sin(t * 2.5) : 0 }, t, 0);
    cartaD.visible = true; cartaD.scale.set(1, 1, abre); cartaD.rotation.y = 0.06 * Math.sin(t * 2.3);
    signo(Q[0], D, 1, popIn(t, T.garabatos + 0.2, c[2] - 0.1), t); signo(EX[0], D, -1, popIn(t, T.garabatos + 0.4, c[1] + 0.3), t);
    signo(Q[1], D, -1, popIn(t, T.nadie, c[2] - 0.1), t);
  } else if (t >= c[4] && t < c[5]) {
    if (t < CAMINA0) {                              // la mira, la da vuelta: nada
      pose(D, { x: DX0, y: DY0, cara: t > T.leerla - 0.1 ? 'enojado' : 'triste', brazos: LEE, ladeo: 10 * Math.sin(t * 7) * prog(t, T.nunca, T.nunca + 0.3) }, t, 0);
      cartaD.visible = true; cartaD.scale.set(1, 1, 1); cartaD.rotation.y = 0.5 * Math.sin(t * 5) * prog(t, T.nunca, T.nunca + 0.3);
      signo(XX[0], D, 1, popIn(t, T.leerla, CAMINA0), t);
    } else if (t < RELOJ0) {                        // va al aparador y la guarda en el cajón
      const anda = camina(t, CAMINA0, CAMINA1, DX0, XS + 1.05, DY0);
      const yv = lerp(DY0, 4.4, lin(t, CAMINA0, CAMINA1)), br = t > ABRE ? mezclar(LEE, MANO_CAJON, prog(t, ABRE, ABRE + 0.2)) : LEE;
      pose(D, { ...anda, y: yv, cara: t > CIERRA ? 'triste' : 'serio', brazos: br, aplastar: settle(t, CIERRA + 0.1, 0.08) }, t, 0);
      cartaD.visible = t < GUARDA; cartaD.scale.set(1, 1, 1);
    } else if (t >= RELOJ1 && t < c[5]) {           // 40 años después: su libro
      const up = back(lin(t, T.publico - 0.15, T.publico + 0.25));
      pose(DV, { x: DX0, y: DY0, cara: t > T.publico - 0.2 ? 'feliz' : 'sonrisa', brazos: mezclar(LEE, LEVANTA, up), alto: hop(t, T.publico, 0.14, 0.4) }, t, 1);
      libro.visible = true; libro.position.z = 0.98 + 0.18 * up;
      signo(EX[1], DV, 1, popIn(t, T.publico + 0.1, c[5] - 0.05), t);
    }
  } else if (t >= c[9]) {                           // la broma entre los dos; él se va y la carta sigue ahí
    const rie = t > T.broma - 0.2 && t < c[10];
    pose(D, { x: XS - 0.45, y: 3.6, cara: t > c[10] + 0.2 ? 'triste' : rie ? 'feliz' : 'sorpresa', brazos: LEE, alto: rie ? 0.05 * Math.abs(Math.sin(t * 12)) : 0 }, t, 0);
    cartaD.visible = true; cartaD.scale.set(1, 1, 1); cartaD.rotation.y = 0.05 * Math.sin(t * 2);
    if (t < SALE) pose(E, { x: XS + 0.6, y: 3.6, cara: rie ? 'feliz' : 'canchero', brazos: rie ? RIE : 'jarras', alto: rie ? 0.06 * Math.abs(Math.sin(t * 13)) : 0, ladeo: rie ? 7 * Math.sin(t * 13) : 0 }, t, 3);
    else pose(E, { ...camina(t, SALE, SALE + 1.4, XS + 0.6, XS + 3.6, 3.6), cara: 'canchero' }, t, 3);
    signo(Q[2], D, 1, popIn(t, T.carta + 0.1, END + 5), t);
  }
}

function estudio(t) {
  if (t >= c[2] && t < c[3]) {                      // escribe acertijos y códigos
    const feliz = t > T.acertijos;
    pose(E, { x: EX0, y: EY0, cara: t < T.compositor ? 'normal' : feliz ? 'feliz' : 'canchero', brazos: feliz ? mezclar(ESCRIBE, POSES.saludo, 0.5 + 0.5 * Math.sin(t * 4)) : habla(t), alto: hop(t, T.acertijos, 0.1, 0.35) }, t, 3);
    const kc = popIn(t, T.acertijos - 0.1, c[3] + 0.2, 0.35);
    TARJ.forEach((m, i) => { const s = i % 2 ? 1 : -1, a = t * 0.9 + i * 1.7, kk = popIn(t, T.acertijos - 0.1 + i * 0.12, c[3] + 0.3, 0.3);
      ver(m, kk > 0.02, EX0 + s * (0.85 + 0.06 * Math.sin(a)), EY0 - 0.3, 1.2 + 0.75 * (i >> 1) + 0.08 * Math.sin(a * 1.3), 0.42 * kk, 0.42 * kk); m.material.rotation = 0.2 * Math.sin(a) * s; });
  } else if (t >= c[5] && t < c[6]) {               // la revista: resuelve el código imposible
    const ok = t > T.resuelto - 0.05;
    pose(E, { x: EX0, y: EY0, cara: t < T.raro ? 'serio' : ok ? (t > T.imposible ? 'canchero' : 'feliz') : 'sorpresa', brazos: mezclar(LEE, LEVANTA, back(lin(t, T.resuelto - 0.05, T.resuelto + 0.3))),
      alto: hop(t, T.resuelto, 0.16, 0.4), aplastar: settle(t, T.resuelto + 0.4, 0.1) }, t, 3);
    revista.visible = true; revista.position.z = 0.98 + 0.2 * back(lin(t, T.resuelto - 0.05, T.resuelto + 0.3)); revista.rotation.y = 0.05 * Math.sin(t * 3);
    signo(Q[3], E, -1, popIn(t, T.raro, T.resuelto - 0.1), t); signo(OK, E, 1, popIn(t, T.resuelto + 0.05, c[6] - 0.05), t);
    CHIS.forEach((m, i) => { const u = (t - T.resuelto - i * 0.04) / 0.6, a = i * 1.05; ver(m, u > 0 && u < 1, EX0 + Math.cos(a) * (0.55 + 0.5 * u), EY0 - 0.3, 1.95 + Math.sin(a) * (0.5 + 0.4 * u), 0.15 * (1 - u)); });
  }
}

function carta(t) {
  RENGLON.forEach((m, i) => { const kk = back(lin(t, c[3] + 0.15 + i * 0.45, c[3] + 0.5 + i * 0.45)); m.visible = t > c[3]; m.scale.set(1, Math.max(kk, 0.001), 1); });
}

function sala(t) {
  trofeo.rotation.z = t * 1.2; trofeo.position.z = 1.05 + 0.03 * Math.sin(t * 2.4);
  // descifradores (el del medio se va a las teorías en la frase 8)
  RS.forEach((P, i) => {
    if (i === 1 && t >= c[8]) return;
    const hallo = t > T.encontro + 0.3 * i, x = RX[i];
    pose(P, { x, y: RY, cara: hallo ? 'feliz' : t > c[6] + 0.5 ? 'serio' : 'neutro', brazos: hallo ? mezclar(POSES.quieto, ARRIBA, back(lin(t, T.encontro + 0.3 * i, T.encontro + 0.3 * i + 0.3)) * (t < c[7] ? 1 : 0.3)) : mezclar(POSES.quieto, ENCOGE, 0.5 + 0.5 * Math.sin(t * 2 + i)),
      alto: hop(t, T.encontro + 0.3 * i + 0.05, 0.14, 0.4) }, t, 4 + i);
    PANT[i].scr.material = t > T.encontro + 0.05 + 0.3 * i ? PANT[i].on : apagada;
    PANT[i].scr.scale.setScalar(1 + 0.15 * Math.max(0, 1 - Math.abs(t - T.encontro - 0.2 - 0.3 * i) * 4));
    if (t < c[7]) signo(EX[2 + (i % 2)], P, i === 2 ? -1 : 1, popIn(t, T.encontro + 0.3 * i + 0.1, c[7] - 0.1), t);
  });
  if (t >= c[6] && t < T.encontro) signo(Q[3], RS[1], 1, popIn(t, c[6] + 0.3, T.encontro), t);
  // el jurado
  J.forEach((P, i) => { const s = i ? 1 : -1, no = t > T.nadie7 - 0.05;
    pose(P, { x: XM + s * 0.75, y: 5.05, cara: t > T.gano ? 'triste' : t > T.premio ? 'sorpresa' : 'serio', brazos: no ? mezclar(POSES.quieto, ENCOGE, back(lin(t, T.nadie7, T.nadie7 + 0.3))) : 'quieto',
      ladeo: no ? 8 * Math.sin(t * 9 + i) : 0 }, t, 7 + i);
    if (t >= c[7]) signo(XX[1 + i], P, -s, popIn(t, T.gano + 0.1 + 0.15 * i, c[8] + 0.2), t);
  });
  // teorías: cada atril muestra su idea cuando se nombra
  const tiempos = [T.mensaje, T.melodia, T.dibujo];
  ATRILES.forEach((a, i) => { const on = t > tiempos[i] - 0.05; a.pic.material.map = on ? atrilTex[i] : pregTex; a.pic.material.needsUpdate = true;
    const kk = 1 + 0.18 * Math.max(0, 1 - Math.abs(t - tiempos[i] - 0.15) * 3.5); a.g.scale.setScalar(kk); a.g.rotation.z = 0.04 * Math.sin(t * 1.5 + i); });
  if (t >= c[8] - 0.6) { const aim = t < T.melodia - 0.1 ? 0 : t < T.dibujo - 0.1 ? 1 : 2;
    pose(RS[1], { x: XT - 2.3, y: 4.0, cara: ['serio', 'sorpresa', 'canchero'][aim], brazos: t > T.mensaje - 0.2 ? 'senala' : 'quieto', alto: hop(t, tiempos[aim], 0.08, 0.3) }, t, 5); }
}

const SETS = [[XS, salon], [XE, estudio], [XC, carta], [XM, sala]];
k.run(t => {
  const x = L.camera.position.x;
  apagarTodo(); velas(t);
  for (const [X, g] of grupos) g.visible = Math.abs(x - X) < 30;
  for (const [X, f] of SETS) if (Math.abs(x - X) < 30) f(t);
});
