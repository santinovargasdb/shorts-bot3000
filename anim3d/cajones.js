// "Bajaban SANOS al fondo del río… y al subir se doblaban de dolor" (misterios) — pasado al look nuevo (23-dic).
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba. Época 1870-1890.
// Decorados, lado a lado en x:
//   OBRA (0): la plataforma de tablas sobre la pata de piedra, en el medio del río: la boca del tubo de hierro por donde
//             suben los obreros, la bomba de aire a vapor, el banco de los enfermos, el galpón de la obra y los sillares.
//             Atrás, la otra pata con su grúa, el vapor de ruedas y la ciudad en la otra orilla.
//   CORTE (-60): el río cortado como una maqueta: arriba la plataforma; abajo la pata de piedra que crece, el tubo con la
//             escalera y el cajón de hierro clavado en el barro, con los obreros cavando a la luz de los faroles.
//   GALPÓN (120): adentro del galpón: la pared con las 15 gorras y la vela, el cartel de turnos, el escritorio del cuaderno.
//   TÚNEL (180): 1890, la obra de otro túnel bajo un río: la boca de ladrillo, el pizarrón, la cámara de hierro del
//             ingeniero, la mesa con el frasco (la sangre) y la botella de soda (la gaseosa).
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, relleno, back, popIn, hop, vivo, camina, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';

const k = await montar('cajones', { sol: { rx: -50, rz: 18, energia: 7.4, color: [1.0, 0.90, 0.76] } });
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, personaje, en } = L;
const azar = rng(43), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const X2 = -60, X3 = 120, X4 = 180;

// ---------- tiempos ----------
const T = {
  subir: at('subir'), doblaban: at('doblaban'), algunos: at('algunos', c[1]), morian: at('morian', c[1]),
  burla: at('burla', c[2]), pereza: at('pereza', c[2]), manana: at('manana', c[2]),
  patas: at('patas', c[3]), puente: at('puente', c[3]), bajaban: at('bajaban', c[3]), caja: at('caja', c[3]), gigante: at('gigante', c[3]), clavada: at('clavada', c[3]),
  aire: at('aire', c[4]), agua: at('agua', c[4]),
  cuanto: at('cuanto', c[5]), hondo: at('hondo', c[5]), hombres: at('hombres', c[5]), salir: at('salir', c[5]),
  caminaban: at('caminaban', c[6]), apodo: at('apodo', c[6]), dobleces: at('dobleces', c[6]),
  quince: at('quince', c[7]),
  nadie: at('nadie', c[8]), abajo: at('abajo', c[8]), mal: at('mal', c[8]), subir8: at('subir', c[8]),
  acortan: at('acortan', c[9]), llaman: at('llaman', c[9]), medico: at('medico', c[9]),
  pista: at('pista', c[10]), anotada: at('anotada', c[10]), enfermo: at('enfermo', c[10]), dolor: at('dolor', c[10]),
  otro: at('otro', c[11]), cuatro: at('cuatro', c[11]), muriendo: at('muriendo', c[11]),
  ingeniero: at('ingeniero', c[12]), arma: at('arma', c[12]), meter12: at('meter', c[12]), presion12: at('presion', c[12]),
  presion13: at('presion', c[13]), disuelve: at('disuelve', c[13]), suben: at('suben', c[13]), burbujas13: at('burbujas', c[13]), adentro13: at('adentro', c[13]),
  cerrada: at('cerrada', c[14]), destapa: at('destapa', c[14]), explotan: at('explotan', c[14]),
  tunel: at('tunel', c[15]), primera: at('primera', c[15]), curarlos: at('curarlos', c[15]),
  eran: at('eran', c[16]),
};
const S_MAX = 1.5, hundido = t => S_MAX * prog(t, T.cuanto + 0.2, T.hombres - 0.1);    // cuánto bajó el cajón

// ---------- materiales ----------
const [tablas, tablasOsc, piedra, ladrillo, chapa, adoquin] = await Promise.all([
  L.pbr('brown_planks_05', 0.45, [1.25, 1.08, 0.92]), L.pbr('brown_planks_05', 0.4, [0.85, 0.72, 0.6]),
  L.pbr('beige_wall_001', 0.35, [1.25, 1.2, 1.12]), L.pbr('brick_wall_001', 0.3, [1.45, 1.2, 1.08]),
  L.pbr('corrugated_iron', 0.4, [0.62, 0.52, 0.46]), L.pbr('cobblestone_01', 0.8, [1.0, 0.95, 0.9])]);
const ds = m => { m.side = THREE.DoubleSide; return m; };
const agua = ds(toon([0.12, 0.44, 0.64], 0.9)), aguaLejos = ds(toon([0.09, 0.36, 0.56], 0.9));
const hierro = toon([0.34, 0.30, 0.30], 0.7), hierroDS = ds(toon([0.30, 0.27, 0.27], 0.7)), hierroOsc = toon([0.18, 0.16, 0.17], 0.7);
const oxido = toon([0.50, 0.30, 0.20], 0.72), barro = toon([0.24, 0.16, 0.085], 0.8), barroOsc = toon([0.12, 0.075, 0.04], 0.8), barroCl = toon([0.36, 0.25, 0.14], 0.8);
const madera = toon([0.62, 0.42, 0.24], 0.72), maderaOsc = toon([0.36, 0.23, 0.13], 0.72), piedraT = toon([0.72, 0.70, 0.66], 0.75), piedraOsc = toon([0.40, 0.38, 0.36], 0.75);
const negro = toon([0.08, 0.08, 0.10], 0.7), gris = toon([0.55, 0.57, 0.60], 0.72), blanco = toon([0.95, 0.94, 0.90], 0.82), crema = toon([0.96, 0.90, 0.74], 0.85);
const rojo = toon([0.78, 0.16, 0.12], 0.72), bronce = toon([0.86, 0.62, 0.24], 0.7), verdeTubo = toon([0.25, 0.42, 0.34], 0.72), azulCam = toon([0.30, 0.38, 0.46], 0.72);
const papel = toon([0.97, 0.94, 0.84], 0.9), hojaVerde = toon([0.28, 0.50, 0.20], 0.75), lona = toon([0.82, 0.74, 0.58], 0.8);
const hueco = plano([0.02, 0.02, 0.03]), vidrioL = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25);
const aguaCorte = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.10, 0.40, 0.66), transparent: true, opacity: 0.34, depthWrite: false });
const brilloFarol = liso([1, 0.86, 0.55], 0.4, [1, 0.72, 0.32], 2.4), farolApagado = liso([0.25, 0.22, 0.18], 0.6);
await L.cargarPiezas();
const R = await relleno(L, ['calle', 'taller', 'oficina'], 9);
const I = kitInterior(L, R);
const fx = efectos(L), { lienzo, bolaTex, llamaTex, chispaTex, cruzTex, figura, ver } = fx;

// ---------- dibujos (siempre miran a cámara) ----------
const signoTex = (s, col = '#ffd23a', px = 150) => lienzo(160, 160, g => { g.font = `800 ${px}px Montserrat`; g.textAlign = 'center'; g.lineJoin = 'round';
  g.lineWidth = 16; g.strokeStyle = '#1e1428'; g.strokeText(s, 80, 138); g.fillStyle = col; g.fillText(s, 80, 138); });
const qTex = signoTex('?'), exTex = signoTex('!'), okTex = signoTex('✓', '#59c36a'), jaTex = signoTex('JA', '#ffffff', 92);
const burbujaTex = lienzo(128, 128, g => { g.beginPath(); g.arc(64, 64, 50, 0, 7); g.fillStyle = 'rgba(215,240,255,0.45)'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#1e1428'; g.stroke();
  g.lineWidth = 5; g.strokeStyle = '#f2fbff'; g.beginPath(); g.arc(64, 64, 42, 0, 7); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(46, 44, 11, 0, 7); g.fill(); });
const flechaTex = lienzo(128, 160, g => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(44, 10); g.lineTo(84, 10); g.lineTo(84, 82); g.lineTo(114, 82); g.lineTo(64, 150); g.lineTo(14, 82); g.lineTo(44, 82); g.closePath();
  g.lineWidth = 12; g.strokeStyle = '#1e1428'; g.stroke(); g.fillStyle = '#ffffff'; g.fill(); });
const Q = Array.from({ length: 4 }, () => figura(qTex)), EX = Array.from({ length: 2 }, () => figura(exTex)), OK = Array.from({ length: 2 }, () => figura(okTex));
const JA = Array.from({ length: 2 }, () => figura(jaTex));
const DOLOR = Array.from({ length: 3 }, () => figura(chispaTex, [1.25, 0.35, 0.25]));
const BURB = Array.from({ length: 22 }, () => figura(burbujaTex));
const FLECHAS = Array.from({ length: 4 }, () => figura(flechaTex));
const HUMO = Array.from({ length: 12 }, () => figura(bolaTex, [0.55, 0.55, 0.58]));
const SOPLO = Array.from({ length: 8 }, () => figura(bolaTex, [1.0, 1.0, 1.0]));
const TERRON = Array.from({ length: 6 }, () => figura(bolaTex, [0.42, 0.28, 0.16]));
const ESPUMA = Array.from({ length: 18 }, () => figura(bolaTex, [1.05, 1.05, 1.0]));
const LLAMA = figura(llamaTex, [1, 1, 1]);
const CRUZ = figura(cruzTex);
const SPRITES = [...Q, ...EX, ...OK, ...JA, ...DOLOR, ...BURB, ...FLECHAS, ...HUMO, ...SOPLO, ...TERRON, ...ESPUMA, LLAMA, CRUZ];
const tb = new THREE.Vector3(), toBl = p => { tb.copy(p); mundo.worldToLocal(tb); return [tb.x, tb.y, tb.z]; };
const signo = (m, kk, P, dx = 0.5, size = 0.55) => { if (kk > 0.01) ver(m, true, ...toBl(P.punto(dx, 2.75)), size * kk); };
const planoTex = (tex, w, h, padre, loc, vertical = true) => { const g = new THREE.PlaneGeometry(w, h); if (vertical) g.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1, 1, 1), transparent: true, side: THREE.DoubleSide }));
  m.position.set(...loc); padre.add(m); return m; };

// ---------- piezas comunes ----------
function tubo(pts, r, mat, padre) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 48, r, 8), mat);
  m.castShadow = m.receiveShadow = true; padre.add(m); return m; }
/** Tubo abierto vertical (base en z = 0 local); para medio tubo (la mitad de atrás): ini = π/2, arco = π. */
function tuboAbierto(r, h, mat, padre, ini = 0, arco = Math.PI * 2) { const g = new THREE.CylinderGeometry(r, r, h, 28, 1, true, ini, arco); g.translate(0, h / 2, 0); g.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; padre.add(m); return m; }
/** Disco que mira a cámara (-y). */
const disco = (r, grosor, loc, mat, padre, v = 24) => { const m = cil(r, grosor, loc, mat, v, padre); m.rotation.x = Math.PI / 2; return m; };
/** Barril de madera con zunchos (los de Poly Haven son modernos, rojos y con símbolo). */
const duelas = toon([0.58, 0.38, 0.20], 0.72), duelasOsc = toon([0.40, 0.26, 0.14], 0.72);
function barril([x, y, z = 0]) { cil(0.4, 1.1, [x, y, z + 0.55], duelas, 18); cil(0.36, 0.03, [x, y, z + 1.11], duelasOsc, 18);
  for (const h of [0.18, 0.92]) cil(0.415, 0.07, [x, y, z + h], hierroOsc, 18); for (const h of [0.45, 0.65]) cil(0.43, 0.05, [x, y, z + h], hierroOsc, 18); }
function farol(x, y, z, padre, kk = 6) {
  cil(0.03, 0.4, [x, y, z + 0.46], negro, 8, padre); caja([0.26, 0.26, 0.06], [x, y, z + 0.22], negro, [0, 0, 0], padre); caja([0.3, 0.3, 0.05], [x, y, z - 0.2], negro, [0, 0, 0], padre);
  const v = cil(0.1, 0.36, [x, y, z], brilloFarol, 12, padre);
  for (const [dx, dy] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) caja([0.025, 0.025, 0.42], [x + dx, y + dy, z], negro, [0, 0, 0], padre);
  const l = new THREE.PointLight(0xffb468, kk, 0, 2); l.position.set(x, y - 0.3, z - 0.1); padre.add(l); return { v, l, k: kk };
}
/** Palo en el plano del dibujo de un personaje (cuerpo), de a a b (puntos x, z del cuerpo). */
function palo(padre, a, b, r, mat) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), g = new THREE.CylinderGeometry(r, r, d, 8); g.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.position.set((a[0] + b[0]) / 2, -0.02, (a[1] + b[1]) / 2); m.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); padre.add(m); return m; }
/** Pala colgada de la mano derecha (se acomoda en cada cuadro con poner(mano)). */
function pala(P) { const g = new THREE.Group(); P.cuerpo.add(g); g.visible = false;
  const p = palo(g, [0, 0], [0.32, -1.3], 0.025, madera); const h = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.28), gris); h.position.set(0.34, -0.025, -1.38); h.rotation.y = p.rotation.y; g.add(h);
  return { g, poner(m) { g.position.set(m[0], 0, m[1]); g.visible = true; } }; }
/** Piernas de sentado de frente: la cadera baja `a` metros (negativo) y los pies quedan en el piso. */
const sentado = (a, abre = 0.3) => { const pie = 0.16 - a / 0.85; return [-1, 1].map(s => [[s * 0.14, 1.02], [s * abre, Math.max(0.86, pie + 0.18)], [s * (abre - 0.03), pie]]); };
const DOBLA = [[[-0.27, 1.02], [-0.42, 0.70], [-0.16, 0.50]], [[0.27, 1.02], [0.42, 0.70], [0.16, 0.50]]];     // manos a las rodillas
const PANZA = [[[-0.27, 1.02], [-0.40, 0.78], [-0.08, 0.72]], [[0.27, 1.02], [0.40, 0.78], [0.08, 0.72]]];     // se agarra la panza
const TREPA = (t, f = 0) => { const u = 0.5 + 0.5 * Math.sin(t * 9 + f); return [[[-0.27, 1.02], [-0.44, lerp(1.1, 1.3, u)], [-0.32, lerp(1.35, 1.75, u)]], [[0.27, 1.02], [0.44, lerp(1.3, 1.1, u)], [0.32, lerp(1.75, 1.35, u)]]]; };
const CAVA = (t, f = 0) => { const u = 0.5 + 0.5 * Math.sin(t * 5 + f); return [[[-0.27, 1.02], [-0.40, 0.80], [-0.08, lerp(0.75, 0.95, u)]], [[0.27, 1.02], [0.46, lerp(0.70, 0.85, u)], [0.50, lerp(0.50, 0.72, u)]]]; };
const MARTILLA = t => { const u = Math.abs(Math.sin(t * 6)); return [POSES.quieto[0], [[0.27, 1.02], [0.58, lerp(1.0, 1.35, u)], [0.72, lerp(0.95, 1.7, u)]]]; };
const BOTELLA = [POSES.quieto[0], [[0.27, 1.02], [0.56, 0.98], [0.50, 1.28]]];
const VALVULA = [POSES.quieto[0], [[0.27, 1.02], [0.55, 0.95], [0.40, 0.62]]];
const oculto = { visible: false };
const anda = (t, t0, t1, x0, y0, x1, y1) => { const u = lin(t, t0, t1), x = lerp(x0, x1, u), y = lerp(y0, y1, u), fase = Math.hypot(x - x0, y - y0) / 0.62;
  return u > 0 && u < 1 ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };
/** Camina doblado (las manos en las rodillas, rengueando). */
const andaDoblado = (t, t0, t1, x0, y0, x1, y1) => { const p = anda(t, t0, t1, x0, y0, x1, y1), u = lin(t, t0, t1);
  return { ...p, brazos: DOBLA, aplastar: 0.84, alto: (p.alto || 0) * 0.6 - 0.04, inclina: u > 0 && u < 1 ? 7 * Math.sin(t * 7) : 8, cara: 'triste' }; };

// ---------- el fondo del río (otra pata con grúa, el vapor, la ciudad de enfrente) ----------
const vapores = [];
function fondoRio(X, padre) {
  const PX = X - 11, PY = 34;
  caja([7, 7, 13], [PX, PY, 5.5], piedra, [0, 0, 0], padre);
  for (let z = 0.2; z < 12; z += 1.0) caja([7.05, 7.05, 0.06], [PX, PY, z], piedraOsc, [0, 0, 0], padre);
  for (const dx of [-3.7, -1.2, 1.3, 3.7]) for (const dy of [-3.7, 3.7]) cil(0.09, 14, [PX + dx, PY + dy, 6], maderaOsc, 6, padre);
  for (const z of [3, 6.5, 10]) { caja([7.6, 0.12, 0.12], [PX, PY - 3.7, z], madera, [0, 0, 0], padre); caja([0.12, 7.6, 0.12], [PX - 3.7, PY, z], madera, [0, 0, 0], padre); }
  cil(0.22, 9, [PX + 1, PY, 16.5], maderaOsc, 8, padre); const brazo = cil(0.14, 9, [PX + 4.2, PY, 18.5], madera, 8, padre); brazo.rotation.y = rad(62);
  cable([PX + 1, PY, 21], [PX + 7.9, PY, 20.6], 0.2, 0.03); cable([PX + 7.9, PY, 20.6], [PX + 7.9, PY, 15.2], 0.0, 0.03);
  caja([1.2, 0.8, 0.7], [PX + 7.9, PY, 14.8], piedraT, [0, 0, 0], padre);
  caja([400, 30, 2.5], [X, 112, 0.2], toon([0.42, 0.50, 0.30], 0.8), [0, 0, 0], padre);
  const COLS = [[0.82, 0.62, 0.48], [0.72, 0.52, 0.42], [0.86, 0.78, 0.62], [0.62, 0.46, 0.38], [0.78, 0.70, 0.58]].map(cc => toon(cc, 0.8));
  for (let i = -14; i <= 14; i++) { const h = entre(6, 16), w = entre(5, 8), x = X + i * 7.5 + entre(-1, 1);
    caja([w, 6, h], [x, 118 + entre(0, 6), 1.5 + h / 2], COLS[(i + 20) % COLS.length], [0, 0, 0], padre);
    caja([w + 0.4, 6.4, 0.6], [x, 118, 1.6 + h], maderaOsc, [0, 0, 0], padre);
    for (let j = 0; j < 3; j++) for (let r = 1; r < h / 3; r++) caja([0.7, 0.1, 1.0], [x - w / 3 + j * w / 3, 114.9, 1.5 + r * 3], hierroOsc, [0, 0, 0], padre); }
  for (const dx of [-30, -6, 22]) cil(1.0, 26, [X + dx, 116, 13], ladrillo, 12, padre);
  cil(0.5, 8, [X + 10, 117, 24], gris, 8, padre); { const m = new THREE.Mesh(new THREE.ConeGeometry(1.6, 7, 8).rotateX(Math.PI / 2), maderaOsc); m.position.set(X + 10, 117, 31); padre.add(m); }
  const g = new THREE.Group(); g.position.set(X - 4, 62, -0.7); padre.add(g);
  caja([12, 3, 1.6], [0, 0, 0.6], blanco, [0, 0, 0], g); caja([12.2, 3.2, 0.4], [0, 0, 0.1], negro, [0, 0, 0], g); caja([8, 2.4, 1.5], [-0.5, 0, 2.1], crema, [0, 0, 0], g);
  caja([8.4, 2.8, 0.2], [-0.5, 0, 2.95], rojo, [0, 0, 0], g); for (const dx of [-1.5, 1.2]) { cil(0.3, 4, [dx, 0, 4.9], negro, 10, g); cil(0.4, 0.3, [dx, 0, 6.9], negro, 10, g); }
  const rueda = disco(1.6, 0.6, [3.5, -1.6, 1.3], rojo, g); vapores.push({ g, rueda, x0: X - 4 });
}

// ============================== OBRA (x = 0) ==============================
const gO = en(new THREE.Group()); mundo.add(gO);
caja([700, 700, 0.1], [0, 250, -0.8], agua); caja([2000, 1500, 0.1], [0, 1200, -0.85], aguaLejos);
caja([15, 22, 0.3], [0, 5.5, -0.15], tablas);
caja([15.6, 22.5, 0.75], [0, 5.5, -0.62], piedra);
for (let x = -7; x <= 7; x += 1.25) caja([1.15, 0.06, 0.05], [x, -5.77, -0.32], piedraOsc);
// baranda del lado del río (izquierda) y bitas con sogas
for (let y = -5; y <= 16; y += 1.65) caja([0.12, 0.12, 1.15], [-7.3, y, 0.57], maderaOsc);
caja([0.1, 21.5, 0.1], [-7.3, 5.5, 1.12], madera); caja([0.1, 21.5, 0.08], [-7.3, 5.5, 0.62], madera);
for (const y of [-4.2, 6.5]) { cil(0.16, 0.5, [-6.7, y, 0.25], hierroOsc, 12); const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 6, 18), lona); r.position.set(-6.1, y + 0.3, 0.08); gO.add(r); }
// la boca del tubo de hierro: por acá suben y bajan
const HX = -1.4, HY = 2.6, HR = 0.75, HH = 1.15;
tuboAbierto(HR, HH, hierroDS, gO).position.set(HX, HY, 0); cil(HR - 0.02, 0.02, [HX, HY, 0.012], hueco, 28);
{ const aro = new THREE.Mesh(new THREE.TorusGeometry(HR, 0.06, 8, 30), hierroOsc); aro.position.set(HX, HY, HH); gO.add(aro);
  const aro2 = aro.clone(); aro2.position.z = 0.35; gO.add(aro2);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), hierroOsc); m.position.set(HX + Math.cos(a) * (HR + 0.01), HY + Math.sin(a) * (HR + 0.01), 0.75); gO.add(m); }
  const tapa = disco(HR + 0.04, 0.08, [HX, HY + HR + 0.14, HH + HR * 0.92], hierroOsc, gO, 26); tapa.rotation.x = Math.PI / 2 - rad(14);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 14, Math.PI).rotateX(Math.PI / 2), gris); asa.position.set(HX, HY + HR + 0.06, HH + HR * 0.92 + 0.05); gO.add(asa);
  for (const a of [0, Math.PI / 2]) caja([HR * 1.7, 0.03, 0.08], [HX, HY + HR + 0.08, HH + HR * 0.92], hierro, [0, a, 0]);
  for (const dx of [-0.26, 0.26]) caja([0.06, 0.06, 0.7], [HX + dx, HY + 0.5, HH + 0.2], madera); caja([0.58, 0.05, 0.05], [HX, HY + 0.5, HH + 0.35], madera); }
// la bomba de aire a vapor y el caño que entra al tubo
const BX = 4.4, BY = 8.6;
cil(0.7, 1.7, [BX, BY, 0.85], hierroOsc, 18); cil(0.75, 0.12, [BX, BY, 1.72], bronce, 18); cil(0.16, 2.0, [BX - 0.2, BY + 0.1, 2.7], negro, 10);
caja([1.2, 0.9, 0.9], [BX - 1.3, BY - 0.2, 0.45], hierro); caja([1.3, 1.0, 0.08], [BX - 1.3, BY - 0.2, 0.94], bronce);
const volante = new THREE.Group(); volante.position.set(BX - 1.3, BY - 0.72, 1.05); gO.add(volante);
{ const r = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 26).rotateX(Math.PI / 2), negro); r.castShadow = true; volante.add(r);
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.1), gris); s.rotation.y = i * Math.PI / 4; volante.add(s); } }
tubo([[BX - 1.9, BY - 0.3, 0.5], [2.5, 6.6, 0.12], [0.4, 4.6, 0.12], [HX + 0.9, HY + 0.2, 0.55], [HX + HR - 0.02, HY, 0.6]], 0.09, verdeTubo, gO);
// el banco de los enfermos (el último lugar queda vacío: la gorra y el farol)
const BAN_Y = 8.9;
caja([4.4, 0.55, 0.08], [-2.9, BAN_Y, 0.62], madera); caja([4.4, 0.08, 0.5], [-2.9, BAN_Y + 0.3, 1.0], madera);
for (const x of [-4.9, -2.9, -0.9]) { caja([0.08, 0.45, 0.6], [x, BAN_Y, 0.3], maderaOsc); caja([0.08, 0.08, 1.1], [x, BAN_Y + 0.3, 0.6], maderaOsc); }
{ const g = new THREE.Group(); g.position.set(-1.35, BAN_Y - 0.05, 0.68); gO.add(g);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), toon([0.40, 0.30, 0.22], 0.75)); m.scale.z = 0.6; g.add(m);
  const v = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.03), toon([0.30, 0.22, 0.16], 0.75)); v.position.set(0, -0.2, 0.01); g.add(v); }
const farolBanco = farol(-0.85, BAN_Y, 0.88, gO, 3);
// el galpón de la obra (la pared del fondo a la derecha)
caja([8.3, 4, 4.4], [3.35, 14.0, 2.2], tablasOsc); caja([8.9, 4.6, 0.25], [3.35, 14.0, 4.5], chapa);
for (let x = -0.7; x <= 7.4; x += 1.35) caja([0.12, 0.08, 4.4], [x, 11.98, 2.2], maderaOsc);
caja([1.5, 0.1, 2.7], [1.6, 11.96, 1.35], maderaOsc); caja([1.25, 0.06, 2.5], [1.6, 11.92, 1.25], hueco);
I.ventanaY(5.3, 11.97, 2.3, 1.3, 1.2);
caja([3.9, 0.08, 0.72], [3.3, 11.93, 3.6], maderaOsc); { const t = texto('OBRA DEL PUENTE', 0.32, '#f3e2b8', { familia: 'mano', ancho: 3.6 }); t.position.set(3.3, 11.88, 3.6); }
for (const [x, r] of [[-0.25, 0.08], [0.15, -0.06], [0.55, 0.1]]) { caja([0.05, 0.05, 1.5], [x, 11.9, 2.0], madera, [0, r, 0]); caja([0.22, 0.04, 0.28], [x - r * 0.75, 11.88, 1.2], gris, [0, r, 0]); }
{ const r = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 6, 18).rotateX(Math.PI / 2), lona); r.position.set(6.6, 11.88, 2.6); gO.add(r); }
R.poner('industrial_wall_lamp', [2.95, 11.9, 3.0], 0, { centro: true });
barril([6.6, 11.3, 0]); barril([7.0, 10.4, 0]); R.poner('wooden_crate_01', [-0.2, 11.2, 0], 0.2); R.poner('wooden_bucket_01', [0.5, 10.6, 0], 0.3);
// sillares para la pata, una carretilla y sogas
for (const [x, y, z, r] of [[5.4, 4.6, 0, 0.1], [6.5, 4.8, 0, -0.08], [5.9, 4.5, 0.6, 0.04], [5.6, 6.0, 0, 0.3]]) { caja([1.05, 0.75, 0.6], [x, y, z + 0.3], piedraT, [0, 0, r]); caja([1.06, 0.76, 0.04], [x, y, z + 0.6], piedraOsc, [0, 0, r]); }
R.poner('hand_truck', [6.6, 2.3, 0], rad(-30)); R.poner('wooden_crate_02', [-5.7, 3.8, 0], 0.4); barril([-5.9, 5.3, 0]); R.poner('wooden_bucket_01', [-0.1, 4.3, 0], 1.2);
{ const r = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.1, 8, 20), lona); r.position.set(-3.0, 1.2, 0.1); r.castShadow = true; gO.add(r); const r2 = r.clone(); r2.position.z = 0.28; r2.scale.setScalar(0.8); gO.add(r2); }
R.poner('street_lamp_01', [-6.4, 0.4, 0], 0); R.poner('street_lamp_01', [-6.4, 9.8, 0], 0);
R.suelo([-7, -5.5, 7.3, 11.8], { densidad: 0.6, hojas: 0.4, papeles: 0.03, piedras: 1.6, colores: [[0.78, 0.62, 0.42], [0.70, 0.55, 0.35], [0.85, 0.75, 0.55]] });
fondoRio(0, gO);
en(null);

// ============================== CORTE (x = -60): el río cortado como una maqueta ==============================
const gK = en(new THREE.Group()); mundo.add(gK);
const YC = -3, LECHO = -9, WZK = -0.75, PISO0 = -11.2, FILO0 = -11.6, TECHO0 = -7.6, TECHO_ARR = -6.4, SHX = X2 - 2.4;
// arriba: la plataforma (la misma obra) y el agua desde el corte hacia el fondo
caja([13, 10, 0.3], [X2, 2.0, -0.15], tablas); caja([13.4, 10, 0.5], [X2, 2.0, -0.55], piedra);
caja([400, 300, 0.1], [X2, YC + 150, WZK], agua); caja([2000, 1500, 0.1], [X2, 1200, WZK - 0.05], aguaLejos);
caja([193.65, 300, 0.2], [X2 - 103.175, YC + 150, LECHO - 0.1], barro); caja([193.65, 300, 0.2], [X2 + 103.175, YC + 150, LECHO - 0.1], barro);
caja([12.7, 293, 0.2], [X2, 3.6 + 146.5, LECHO - 0.1], barro);
const caraAgua = (x0, x1, z0, z1) => { const m = caja([x1 - x0, 0.02, z1 - z0], [(x0 + x1) / 2, YC - 0.05, (z0 + z1) / 2], aguaCorte); m.castShadow = false; m.receiveShadow = false; m.renderOrder = 3; };
caraAgua(X2 - 40, X2 - 6.35, LECHO, WZK); caraAgua(X2 + 6.35, X2 + 40, LECHO, WZK); caraAgua(X2 - 6.35, X2 + 6.35, TECHO_ARR, WZK);
caja([30, 0.3, 8.2], [X2, 26, LECHO + 4.1], toon([0.07, 0.26, 0.40], 0.9));                       // el fondo turbio del agua
// el barro cortado: capas, piedras y raíces (nada plano)
const caraBarro = (x0, x1, z0, z1, mat = barroOsc) => caja([x1 - x0, 0.3, z1 - z0], [(x0 + x1) / 2, YC + 0.15, (z0 + z1) / 2], mat);
caraBarro(X2 - 40, X2 - 6.35, -34, LECHO); caraBarro(X2 + 6.35, X2 + 40, -34, LECHO);
const barroAbajo = caja([12.7, 0.3, 1], [X2, YC + 0.15, 0], barroOsc);                               // debajo del filo (se achica al hundirse)
// capas de distinto color (en el medio, solo por debajo de donde llega el cajón) con bordes ondulados
const CAPAS = [[LECHO, -10.4, toon([0.20, 0.13, 0.07], 0.8)], [-10.4, -13.6, toon([0.13, 0.08, 0.04], 0.8)], [-13.6, -14.6, toon([0.30, 0.26, 0.19], 0.8)],
  [-14.6, -18.4, toon([0.085, 0.052, 0.027], 0.8)], [-18.4, -19.6, toon([0.24, 0.21, 0.16], 0.8)], [-19.6, -25, toon([0.055, 0.034, 0.02], 0.8)], [-25, -34, toon([0.035, 0.022, 0.014], 0.8)]];
const MEDIO = -13.8;
for (const [z0, z1, m] of CAPAS) { for (const s of [-1, 1]) caja([33.6, 0.02, z0 - z1], [X2 + s * 23.2, YC - 0.01, (z0 + z1) / 2], m);
  const a = Math.min(z0, MEDIO); if (a > z1) caja([12.8, 0.02, a - z1], [X2, YC - 0.01, (a + z1) / 2], m);
  for (let i = 0; i < 34; i++) { const x = X2 + entre(-24, 24), r = entre(0.25, 0.7); if (Math.abs(x - X2) < 6.9 && z1 > MEDIO - 0.8) continue;
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), m); b.scale.set(1.6, 0.05, 0.55); b.position.set(x, YC - 0.012, z1); gK.add(b); } }
for (let i = 0; i < 150; i++) { const x = X2 + entre(-18, 18), z = entre(-30, LECHO - 0.4); if (Math.abs(x - X2) < 6.9 && z > MEDIO - 0.4) continue;
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(entre(0.12, 0.45), 0), azar() < 0.5 ? piedraT : piedraOsc); m.scale.y = 0.35; m.position.set(x, YC - 0.02, z); m.rotation.y = entre(0, 6); gK.add(m); }
// cosas enterradas: un ancla vieja, un barril acostado, una rueda de carreta y huesos de pescado
{ const ax = X2 - 1.5, az = -17.0, o = toon([0.36, 0.22, 0.14], 0.75);
  caja([0.18, 0.04, 2.2], [ax, YC - 0.03, az], o, [0, rad(20), 0]); caja([1.0, 0.04, 0.16], [ax + 0.32, YC - 0.03, az + 0.88], o, [0, rad(20), 0]);
  const ar = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.09, 6, 20, Math.PI).rotateX(-Math.PI / 2), o); ar.scale.y = 0.3; ar.position.set(ax - 0.35, YC - 0.03, az - 0.95); ar.rotation.y = rad(20); gK.add(ar);
  const an = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 6, 14).rotateX(Math.PI / 2), o); an.position.set(ax + 0.38, YC - 0.03, az + 1.2); gK.add(an); }
{ const bb = cil(0.42, 1.1, [X2 + 2.8, YC + 0.2, -21.2], duelas, 16, gK); bb.rotation.y = Math.PI / 2; for (const dx of [-0.38, 0.38]) { const h = cil(0.43, 0.06, [X2 + 2.8 + dx, YC + 0.2, -21.2], hierroOsc, 16, gK); h.rotation.y = Math.PI / 2; } }
{ const rw = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.07, 6, 20).rotateX(Math.PI / 2), toon([0.30, 0.20, 0.12], 0.75)); rw.position.set(X2 - 10.5, YC - 0.03, -15.6); gK.add(rw);
  for (let i = 0; i < 4; i++) caja([1.2, 0.03, 0.05], [X2 - 10.5, YC - 0.03, -15.6], toon([0.30, 0.20, 0.12], 0.75), [0, i * Math.PI / 4, 0]); }
for (const [x, z] of [[X2 + 9.5, -12.2], [X2 - 3.8, -23.5]]) { caja([0.8, 0.03, 0.05], [x, YC - 0.03, z], blanco); for (let i = 0; i < 5; i++) caja([0.03, 0.03, 0.3], [x - 0.3 + i * 0.15, YC - 0.03, z], blanco); }
for (let i = 0; i < 9; i++) { const x = X2 + (i % 2 ? 1 : -1) * entre(7.5, 15); tubo([[x, YC - 0.03, LECHO], [x + entre(-0.4, 0.4), YC - 0.03, LECHO - 0.8], [x + entre(-0.6, 0.6), YC - 0.03, LECHO - 1.6]], 0.03, maderaOsc, gK); }
// el lecho: piedras y algas que se mecen
const ALGAS = [];
for (let i = 0; i < 26; i++) { const x = X2 + (i % 2 ? 1 : -1) * entre(7, 16), y = entre(-2.8, 4), h = entre(0.6, 1.4);
  const g = new THREE.Group(); g.position.set(x, y, LECHO); gK.add(g); caja([0.08, 0.02, h], [0, 0, h / 2], hojaVerde, [0, 0, 0], g); ALGAS.push({ g, f: entre(0, 6) }); }
for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(entre(0.2, 0.5), 0), piedraOsc); m.scale.z = 0.5; m.position.set(X2 + (i % 2 ? 1 : -1) * entre(7, 15), entre(-2.6, 3), LECHO); gK.add(m); }
// la regla de profundidad (a la izquierda) y su marca
for (let i = 0; i < 26; i++) caja([0.26, 0.06, 0.5], [X2 - 7.6, YC - 0.08, -13.6 + i * 0.5 + 0.25], i % 2 ? rojo : blanco);
caja([0.34, 0.07, 13.1], [X2 - 7.6, YC - 0.04, -7.1], negro);
const marca = caja([0.34, 0.05, 0.34], [X2 - 7.15, YC - 0.12, FILO0], rojo, [0, rad(45), 0]);
// el cajón y la pata (bajan juntos)
const gCaj = new THREE.Group(); gK.add(gCaj); en(gCaj);
for (const s of [-1, 1]) { caja([0.7, 6.4, 5.2], [X2 + s * 5.95, 0.2, -9.0], hierro); caja([0.55, 6.4, 1.1], [X2 + s * 5.36, 0.2, -11.05], hierroOsc, [0, rad(s * -28), 0]); }
caja([12.6, 0.4, 5.2], [X2, 3.2, -9.0], oxido);
for (let x = -5.2; x <= 5.2; x += 1.3) caja([0.06, 0.06, 3.6], [X2 + x, 2.98, -9.4], hierroOsc);
for (let i = 0; i < 9; i++) for (const z of [-8.0, -9.2, -10.4]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), hierroOsc); m.position.set(X2 - 5.0 + i * 1.25 + 0.3, 2.97, z); gCaj.add(m); }
for (const s of [-1, 1]) caja([0.2, 0.2, 4.2], [X2 + s * 3.2, 2.85, -9.4], maderaOsc, [0, rad(s * 35), 0]);
// las paredes de los costados por dentro: chapas con costuras y remaches, y un puntal de madera
for (const s of [-1, 1]) { const xi = X2 + s * 5.58;
  for (let y = -2.4; y < 3.0; y += 1.2) caja([0.04, 0.07, 3.6], [xi, y, -9.4], hierroOsc);
  for (let y = -2.7; y < 3.0; y += 0.3) for (const z of [-8.1, -9.3, -10.5]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), hierroOsc); m.position.set(xi - s * 0.01, y, z); gCaj.add(m); }
  caja([0.04, 5.8, 0.12], [xi, 0.2, -8.7], oxido); caja([0.25, 0.25, 3.4], [xi - s * 0.15, 1.6, -9.4], maderaOsc, [rad(-14), 0, 0]); }
caja([12.6, 6.4, 1.2], [X2, 0.2, -7.0], madera);
for (let x = -5.6; x <= 5.6; x += 1.4) caja([0.3, 6.4, 0.3], [X2 + x, 0.2, -7.75], maderaOsc);
for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), negro); m.position.set(X2 + s * 5.95, YC - 0.01, -6.6 - i * 0.42); gCaj.add(m); }
caja([11.3, 6.4, 0.4], [X2, 0.2, PISO0 - 0.2], barro);
for (const [x, y, sx, sz] of [[-3.8, 1.8, 1.0, 0.5], [3.0, 2.2, 1.3, 0.6], [-0.6, 2.6, 0.8, 0.4]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), barroCl); m.scale.set(sx, 0.8, sz); m.position.set(X2 + x, y, PISO0); gCaj.add(m); }
const charcos = [-1, 1].map(s => { const m = caja([0.5, 6.0, 0.03], [X2 + s * 5.0, 0.2, PISO0 + 0.02], toon([0.22, 0.52, 0.72], 0.9)); m.castShadow = false; return m; });
gCaj.add(R.suelo([X2 - 5.5, -2.9, X2 + 5.5, 2.9], { z: PISO0, densidad: 1.2, hojas: 0, papeles: 0, piedras: 4 }));
for (const [x, y, r] of [[-1.6, 0.0, 0.05], [-1.0, 1.4, -0.08], [1.8, -0.4, 0.12]]) caja([0.36, 2.6, 0.05], [X2 + x, y, PISO0 + 0.03], maderaOsc, [0, 0, r]);
for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(entre(0.12, 0.3), 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), azar() < 0.5 ? barroCl : barroOsc);
  m.scale.z = 0.6; m.position.set(X2 + entre(-5.2, 5.2), entre(-2.6, 2.6), PISO0); gCaj.add(m); }
{ const cx = X2 + 2.9, cy = 0.2; caja([0.9, 0.6, 0.35], [cx, cy, PISO0 + 0.45], maderaOsc, [0, rad(-8), 0]); caja([0.8, 0.5, 0.05], [cx, cy, PISO0 + 0.6], barroCl);
  disco(0.17, 0.06, [cx + 0.5, cy - 0.33, PISO0 + 0.18], maderaOsc, gCaj, 14);
  for (const dy of [-0.2, 0.2]) caja([1.1, 0.05, 0.05], [cx - 0.45, cy + dy, PISO0 + 0.4], madera, [0, rad(-12), 0]); }
R.poner('wooden_bucket_01', [X2 - 2.8, 1.8, PISO0], 0.4); R.poner('wooden_bucket_01', [X2 + 1.3, 2.4, PISO0], 1.2);
caja([0.4, 0.3, 0.4], [X2 - 4.4, 0.6, PISO0 + 0.2], madera); caja([0.36, 0.28, 0.05], [X2 - 4.4, 0.6, PISO0 + 0.42], barroCl);
for (const [x, r] of [[2.0, 0.25], [4.6, -0.3]]) { caja([0.05, 0.05, 1.4], [X2 + x, 2.85, PISO0 + 0.7], madera, [0, r, 0]); caja([0.22, 0.04, 0.28], [X2 + x - r * 0.65, 2.83, PISO0 + 0.1], gris, [0, r, 0]); }
const farolesK = [[-3.4, 0.6], [0.8, 1.0], [3.9, 0.4]].map(([x, y]) => farol(X2 + x, y, -8.25, gCaj, 7));
// la salida del aire adentro: caño por debajo del techo, llave y boquilla
tubo([[X2 + 5.4, 2.6, -7.85], [X2 + 2.6, 2.6, -7.85], [X2 + 2.4, 2.6, -8.0], [X2 + 2.4, 2.6, -8.6]], 0.08, verdeTubo, gCaj);
cil(0.13, 0.18, [X2 + 2.4, 2.6, -8.3], bronce, 12); caja([0.36, 0.05, 0.05], [X2 + 2.4, 2.45, -8.3], rojo);
// la pata de piedra: hiladas (aparecen arriba a medida que el cajón baja)
const HIL = 0.55, hiladas = [];
for (let i = 0; i < 13; i++) { const z0 = TECHO_ARR + i * HIL, g = new THREE.Group(); g.position.set(0, 0, z0); gCaj.add(g); en(g);
  caja([2.05, 6.4, HIL], [X2 - 3.975, 0.2, HIL / 2], piedra); caja([6.85, 6.4, HIL], [X2 + 1.575, 0.2, HIL / 2], piedra); caja([1.1, 5.85, HIL], [SHX, 0.475, HIL / 2], piedra);
  caja([2.05, 0.03, 0.05], [X2 - 3.975, YC - 0.015, 0.025], piedraOsc); caja([6.85, 0.03, 0.05], [X2 + 1.575, YC - 0.015, 0.025], piedraOsc);
  for (let j = 0; j < 5; j++) { const x = X2 - 4.5 + j * 2.1 + (i % 2) * 1.0; if (Math.abs(x - SHX) > 0.7 && Math.abs(x - X2) < 4.9) caja([0.05, 0.03, HIL], [x, YC - 0.015, HIL / 2], piedraOsc); }
  hiladas.push({ g, top: z0 + HIL }); en(gCaj); }
en(gK);
// el tubo con la escalera (va de la plataforma al cajón; se alarga cuando baja)
const tuboK = tuboAbierto(0.55, 1, hierroDS, gK, Math.PI / 2, Math.PI); tuboK.position.set(SHX, YC, 0);
const rielesK = [-0.28, 0.28].map(dx => { const g = new THREE.BoxGeometry(0.06, 0.06, 1); g.translate(0, 0, 0.5); const m = new THREE.Mesh(g, madera); m.position.set(SHX + dx, YC + 0.32, 0); gK.add(m); return m; });
const peldanos = []; for (let z = -13.2; z < 1.0; z += 0.38) peldanos.push(caja([0.56, 0.05, 0.05], [SHX, YC + 0.32, z], madera));
// el caño del aire: de la bomba, por el costado de la pata, al techo del cajón
const BKX = X2 + 3.6, BKY = 4.4;
cil(0.55, 1.4, [BKX, BKY, 0.7], hierroOsc, 16); cil(0.13, 1.6, [BKX - 0.15, BKY, 2.2], negro, 10); caja([1.0, 0.8, 0.8], [BKX - 1.1, BKY - 0.1, 0.4], hierro);
const volanteK = new THREE.Group(); volanteK.position.set(BKX - 1.1, BKY - 0.55, 0.95); gK.add(volanteK);
{ const r = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.05, 8, 24).rotateX(Math.PI / 2), negro); volanteK.add(r); for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.9), gris); s.rotation.y = i * Math.PI / 3; volanteK.add(s); } }
tubo([[BKX - 1.6, BKY - 0.3, 0.45], [X2 + 5.0, 1.0, 0.12], [X2 + 5.6, -2.6, 0.12], [X2 + 5.7, -2.7, -0.4]], 0.09, verdeTubo, gK);
const canoK = (() => { const g = new THREE.CylinderGeometry(0.09, 0.09, 1, 10); g.translate(0, -0.5, 0); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, verdeTubo); m.position.set(X2 + 5.7, -2.7, -0.4); gK.add(m); return m; })();
R.poner('street_lamp_01', [X2 - 5.0, 5.2, 0], 0); barril([X2 - 4.6, 1.4, 0]); R.poner('wooden_crate_01', [X2 + 1.4, 5.6, 0], 0.3);
R.suelo([X2 - 6.4, -2.9, X2 + 6.4, 6.9], { densidad: 0.5, hojas: 0.3, papeles: 0, piedras: 1.2, colores: [[0.78, 0.62, 0.42], [0.85, 0.75, 0.55]] });
fondoRio(X2, gK);
en(null);

// ============================== GALPÓN (x = 120) ==============================
const gG = en(new THREE.Group()); mundo.add(gG);
const FG = 5.5;
caja([7.8, 9, 0.2], [X3, 1, -0.1], tablas);
I.cuarto(X3, 7.6, FG, 3.9, tablasOsc, maderaOsc, -3, maderaOsc);
for (let y = -2.4; y < FG; y += 1.6) caja([7.6, 0.22, 0.26], [X3, y, 3.75], maderaOsc);
// la pared de las gorras: 15 ganchos con su gorra, y la vela
const GORRAS = [];
const gorraMat = [toon([0.40, 0.30, 0.22], 0.75), toon([0.30, 0.31, 0.34], 0.75), toon([0.45, 0.36, 0.25], 0.75)];
for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = X3 - 2.9 + i * 0.56, z = 2.95 - r * 0.52;
  disco(0.025, 0.1, [x, FG - 0.05, z + 0.12], negro, gG, 6);
  const g = new THREE.Group(); g.position.set(x, FG - 0.1, z); gG.add(g);
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI), gorraMat[(r + i) % 3]); cupula.scale.set(1, 0.55, 0.8); g.add(cupula);
  const vis = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), toon([0.20, 0.15, 0.11], 0.75)); vis.position.set(0, -0.04, -0.1); vis.scale.set(1.05, 0.9, 1); vis.rotation.x = rad(35); g.add(vis);
  GORRAS.push(g); }
caja([2.8, 0.36, 0.06], [X3 - 1.78, FG - 0.18, 1.35], madera);
cil(0.05, 0.26, [X3 - 1.78, FG - 0.22, 1.51], crema, 12); cil(0.09, 0.03, [X3 - 1.78, FG - 0.22, 1.39], bronce, 12);
cil(0.07, 0.22, [X3 - 2.55, FG - 0.2, 1.49], toon([0.30, 0.48, 0.62], 0.8), 12);
for (const [dx, cc] of [[-0.05, [0.95, 0.85, 0.2]], [0.04, [0.95, 0.3, 0.3]], [0.0, [0.98, 0.98, 0.95]]]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), toon(cc, 0.85)); f.position.set(X3 - 2.55 + dx, FG - 0.2, 1.68 + Math.abs(dx)); gG.add(f); }
const luzVela = new THREE.PointLight(0xffa850, 2.2, 3.5, 2); luzVela.position.set(X3 - 1.78, FG - 0.6, 1.85); gG.add(luzVela);
// la ventana, el reloj, el cartel de turnos
I.ventanaY(X3 + 0.55, FG - 0.01, 2.3, 1.1, 1.3);
R.poner('wall_clock', [X3 + 0.55, FG - 0.05, 3.35], 0, { centro: true });
const TB = [X3 + 2.2, FG - 0.06, 2.35];
caja([1.5, 0.06, 1.15], [TB[0], FG - 0.03, TB[2]], madera); caja([1.6, 0.05, 1.25], [TB[0], FG - 0.01, TB[2]], maderaOsc);
{ const t = texto('TURNOS', 0.17, '#2a1a10', { familia: 'mano', ancho: 1.2 }); t.position.set(TB[0], FG - 0.07, TB[2] + 0.36); }
const placa = (txt, fondo) => { const g = new THREE.Group(); g.position.set(TB[0], FG - 0.08, TB[2] - 0.12); gG.add(g); caja([1.0, 0.03, 0.5], [0, 0, 0], fondo, [0, 0, 0], g);
  const t = texto(txt, 0.3, '#2a1a10', { ancho: 0.85, padre: g }); t.position.set(0, -0.02, 0); return g; };
const placa8 = placa('8 HORAS', crema), placa4 = placa('4 HORAS', toon([1.0, 0.82, 0.2], 0.85));
I.contra('wooden_bookshelf_worn', X3 + 3.3, FG); I.estante(X3 - 1.78, FG - 0.2, 3.45, 2.6, 'frascos');
barril([X3 - 3.3, 4.6, 0]); R.poner('wooden_crate_01', [X3 - 3.25, 3.4, 0], 0.2);
// el escritorio con el cuaderno de las anotaciones
const DKX = X3 + 1.0, DKY = 2.3;
const mesaZ = I.mesa(DKX, DKY, 1.9, 0.9, 0.8, I.madera);
I.silla(DKX - 0.2, DKY + 1.0, rad(180));
cil(0.06, 0.08, [DKX + 0.85, DKY + 0.15, mesaZ + 0.04], negro, 10);
{ cil(0.1, 0.06, [DKX - 0.95, DKY + 0.2, mesaZ + 0.03], bronce, 12); cil(0.07, 0.24, [DKX - 0.95, DKY + 0.2, mesaZ + 0.18], liso([1, 0.9, 0.7], 0.3, [1, 0.8, 0.45], 1.5), 12);
  const l = new THREE.PointLight(0xffc070, 3, 4, 2); l.position.set(DKX - 0.95, DKY - 0.2, mesaZ + 0.4); gG.add(l); }
const NB = [DKX, DKY - 0.05, mesaZ + 0.012], NW = 0.5, NH = 0.66;
const dibujoTex = lienzo(256, 340, g => { g.fillStyle = '#f2e6c6'; g.fillRect(0, 0, 256, 340); g.strokeStyle = '#c9b88e'; g.lineWidth = 3; for (let y = 40; y < 340; y += 26) { g.beginPath(); g.moveTo(14, y); g.lineTo(242, y); g.stroke(); }
  const hombre = (x, y, dob, col) => { g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(x + dob * 16, y - 52 + dob * 16, 11, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(x + dob * 12, y - 40 + dob * 14); g.lineTo(x, y - 6); g.lineTo(x - 11, y + 20); g.moveTo(x, y - 6); g.lineTo(x + 11, y + 20); g.moveTo(x + dob * 9, y - 30 + dob * 12); g.lineTo(x + 18, y - 12 + dob * 10); g.stroke(); };
  hombre(50, 110, 1, '#3a2a20'); g.strokeStyle = '#3a2a20'; g.lineWidth = 6; g.strokeRect(120, 175, 110, 120);
  g.beginPath(); g.moveTo(80, 70); g.quadraticCurveTo(150, 80, 168, 160); g.stroke(); g.beginPath(); g.moveTo(168, 160); g.lineTo(152, 146); g.moveTo(168, 160); g.lineTo(176, 140); g.stroke();
  hombre(175, 278, 0, '#2f6fb8'); g.strokeStyle = '#2f8a4a'; g.lineWidth = 9; g.beginPath(); g.moveTo(40, 262); g.lineTo(62, 288); g.lineTo(100, 232); g.stroke(); });
const rayasTex = lienzo(256, 340, g => { g.fillStyle = '#f2e6c6'; g.fillRect(0, 0, 256, 340); g.strokeStyle = '#6a5a4a'; g.lineWidth = 4;
  for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(22, 34 + i * 30); for (let x = 22; x < 234; x += 12) g.lineTo(x, 34 + i * 30 + 3 * Math.sin(x * 0.5 + i)); g.stroke(); } });
planoTex(dibujoTex, NW, NH, gG, [NB[0] + NW / 2, NB[1], NB[2]], false);
const tapaCuad = new THREE.Group(); tapaCuad.position.set(NB[0], NB[1], NB[2] + 0.008); gG.add(tapaCuad);
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(NW + 0.02, NH + 0.02), toon([0.45, 0.22, 0.14], 0.8)); f.position.set(NW / 2, 0, 0.004); tapaCuad.add(f);
  const b = planoTex(rayasTex, NW, NH, tapaCuad, [NW / 2, 0, -0.001], false); b.rotation.x = Math.PI; b.material.side = THREE.FrontSide; }
I.luces(gG, X3, 1.5, 3.4, 15, FG);
en(null);

// ============================== TÚNEL (x = 180): 1890, otro río ==============================
const gT = en(new THREE.Group()); mundo.add(gT);
caja([44, 34, 0.2], [X4, 6, -0.1], adoquin);
caja([28, 1.0, 5.2], [X4, 9.5, 2.6], ladrillo); caja([28.4, 1.3, 0.35], [X4, 9.5, 5.35], piedra);
for (let x = -13; x <= 13; x += 3.2) caja([0.4, 0.3, 5.2], [X4 + x, 8.95, 2.6], ladrillo);
// la boca del túnel: arco de piedra, vías y la vagoneta
const PX4 = X4 - 1.6;
caja([2.8, 0.3, 2.5], [PX4, 8.9, 1.25], hueco); disco(1.4, 0.3, [PX4, 8.9, 2.5], hueco, gT);
{ const a = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.24, 8, 26, Math.PI).rotateX(Math.PI / 2), piedraT); a.position.set(PX4, 8.85, 2.5); a.castShadow = true; gT.add(a); }
for (const s of [-1, 1]) caja([0.46, 0.4, 2.5], [PX4 + s * 1.62, 8.85, 1.25], piedraT); caja([0.5, 0.45, 0.62], [PX4, 8.82, 4.15], piedraT);
for (const s of [-1, 1]) caja([0.08, 14, 0.1], [PX4 + s * 0.55, 2.4, 0.05], gris);
for (let y = -4.2; y < 9; y += 0.7) caja([1.6, 0.22, 0.06], [PX4, y, 0.02], maderaOsc);
{ const g = new THREE.Group(); g.position.set(PX4, 7.0, 0); gT.add(g); caja([1.3, 1.0, 0.7], [0, 0, 0.62], hierro, [0, 0, 0], g); caja([1.4, 1.1, 0.06], [0, 0, 0.98], hierroOsc, [0, 0, 0], g);
  const t = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), barro); t.scale.set(1.1, 0.85, 0.45); t.position.set(0, 0, 0.98); g.add(t);
  for (const dx of [-0.45, 0.45]) for (const dy of [-0.3, 0.3]) disco(0.16, 0.08, [dx, dy - 0.02, 0.22], negro, g, 12).rotation.z = Math.PI / 2; }
for (const s of [-1, 1]) R.poner('industrial_wall_lamp', [PX4 + s * 2.4, 8.95, 3.4], 0, { centro: true });
caja([2.6, 0.08, 0.72], [X4 + 4.6, 8.95, 4.3], maderaOsc); { const t = texto('TÚNEL BAJO EL RÍO', 0.26, '#f3e2b8', { familia: 'mano', ancho: 2.35 }); t.position.set(X4 + 4.6, 8.9, 4.3); }
for (const [x, r] of [[X4 + 0.4, 0.15], [X4 + 0.8, -0.1], [X4 + 5.2, 0.2]]) { caja([0.05, 0.05, 1.5], [x, 8.85, 0.8], madera, [0, r, 0]); caja([0.22, 0.04, 0.28], [x - r * 0.7, 8.83, 0.1], gris, [0, r, 0]); }
barril([X4 + 5.8, 8.4, 0]); barril([X4 + 6.6, 8.2, 0]); R.poner('wooden_crate_01', [X4 - 4.4, 8.3, 0], 0.2); R.poner('wooden_crate_02', [X4 - 5.3, 8.4, 0], 0.6);
R.poner('wooden_bucket_01', [X4 - 3.4, 8.3, 0], 0.2); R.poner('hand_truck', [X4 + 4.6, 7.6, 0], rad(20));
R.poner('street_lamp_01', [X4 - 6.0, 4.0, 0], 0); R.poner('street_lamp_01', [X4 + 6.4, 4.4, 0], 0);
// la ciudad atrás del paredón (Nueva York, 1890): edificios con ventanas, tanques y chimeneas
const COLT = [[0.80, 0.56, 0.44], [0.70, 0.50, 0.42], [0.88, 0.80, 0.64], [0.60, 0.44, 0.36], [0.76, 0.66, 0.54]].map(cc => toon(cc, 0.8));
for (let i = -6; i <= 6; i++) { const h = entre(9, 17), w = entre(3.2, 4.4), x = X4 + i * 4.3, y = entre(14, 18);
  caja([w, 4, h], [x, y + 2, h / 2], COLT[(i + 12) % COLT.length]); caja([w + 0.3, 4.3, 0.4], [x, y + 2, h + 0.2], maderaOsc);
  for (let j = 0; j < 2; j++) for (let r = 2; r < h / 1.6; r++) caja([0.6, 0.1, 0.8], [x - w / 4 + j * w / 2, y - 0.02, 1.6 * r], hierroOsc);
  if (i % 3 === 0) { cil(0.9, 1.6, [x, y + 2, h + 1.6], madera, 12); cil(0.06, 1.0, [x, y + 2, h + 0.5], negro, 6); } }
const CHIMT = [[X4 - 9, 20, 22], [X4 + 8, 21, 24]]; for (const [x, y, h] of CHIMT) cil(0.8, h, [x, y, h / 2], ladrillo, 12);
// el pizarrón: "1 de cada 4"
const PZX = X4 - 3.1, PZY = 2.4;
{ const g = new THREE.Group(); g.position.set(PZX, PZY, 0); g.rotation.z = rad(14); gT.add(g);
  for (const s of [-1, 1]) caja([0.07, 0.07, 2.4], [s * 0.7, 0.1, 1.15], madera, [rad(-8), 0, 0], g); caja([0.07, 0.07, 2.2], [0, 0.45, 1.05], madera, [rad(20), 0, 0], g);
  caja([1.6, 0.06, 1.15], [0, 0, 1.75], maderaOsc, [0, 0, 0], g);
  const tex = lienzo(512, 368, q => { q.fillStyle = '#2b4636'; q.fillRect(0, 0, 512, 368); q.fillStyle = '#f2efe4'; q.strokeStyle = '#f2efe4'; q.lineWidth = 9; q.lineCap = 'round';
    q.font = '74px Mano, sans-serif'; q.textAlign = 'center'; q.fillText('1 DE CADA 4', 256, 86);
    for (let i = 0; i < 4; i++) { const x = 80 + i * 118, y = 250; q.beginPath(); q.arc(x, y, 42, Math.PI, 0); q.closePath(); q.stroke(); q.beginPath(); q.moveTo(x - 56, y); q.lineTo(x + 56, y); q.stroke(); } });
  planoTex(tex, 1.5, 1.08, g, [0, -0.04, 1.75]); }
caja([0.75, 0.62, 0.55], [X4 - 1.55, 2.6, 0.275], madera); caja([0.76, 0.63, 0.04], [X4 - 1.55, 2.6, 0.52], maderaOsc);
// la cámara de hierro del ingeniero (el frente redondo mira a cámara; se arma por anillos)
const CHX = X4 + 2.7, CHY0 = 2.0, CHR = 1.2, CHZ = 1.6;
for (const y of [2.8, 5.4]) caja([2.0, 0.4, 0.5], [CHX, y, 0.25], maderaOsc);
const ANILLOS = [];
for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.set(CHX, CHY0 + 0.42 + i * 0.84, CHZ); gT.add(g);
  cil(CHR, 0.84, [0, 0, 0], azulCam, 30, g).rotation.x = Math.PI / 2;
  const a = new THREE.Mesh(new THREE.TorusGeometry(CHR + 0.03, 0.06, 6, 32).rotateX(Math.PI / 2), hierroOsc); a.position.y = -0.42; g.add(a);
  for (let j = 0; j < 14; j++) { const an = j / 14 * Math.PI * 2, r = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), hierroOsc); r.position.set(Math.cos(an) * (CHR + 0.03), -0.3, Math.sin(an) * (CHR + 0.03)); g.add(r); }
  ANILLOS.push(g); }
const frenteCam = new THREE.Group(); frenteCam.position.set(CHX, CHY0, CHZ); gT.add(frenteCam);
disco(CHR + 0.02, 0.1, [0, 0, 0], azulCam, frenteCam, 30);
{ const a = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.07, 8, 28).rotateX(Math.PI / 2), bronce); a.position.y = -0.06; frenteCam.add(a);
  caja([0.64, 0.04, 0.2], [0, -0.07, 0.92], bronce, [0, 0, 0], frenteCam); const t = texto('1890', 0.13, '#3a2410', { ancho: 0.52, padre: frenteCam }); t.position.set(0, -0.1, 0.92); }
disco(0.68, 0.01, [0, -0.065, 0], hueco, frenteCam, 26);
const puertaCam = new THREE.Group(); puertaCam.position.set(0.72, -0.12, 0); frenteCam.add(puertaCam);
{ disco(0.7, 0.08, [-0.72, 0, 0], hierro, puertaCam, 26); disco(0.2, 0.03, [-0.72, -0.05, 0.3], vidrioL, puertaCam, 18);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.035, 6, 18).rotateX(Math.PI / 2), bronce); r.position.set(-0.72, -0.06, 0.3); puertaCam.add(r);
  const w = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 6, 18).rotateX(Math.PI / 2), rojo); w.position.set(-0.72, -0.08, -0.22); puertaCam.add(w);
  for (let i = 0; i < 3; i++) caja([0.36, 0.03, 0.03], [-0.72, -0.08, -0.22], rojo, [0, i * Math.PI / 3, 0], puertaCam); }
// el manómetro de la cámara
const manoTex = lienzo(128, 128, q => { q.fillStyle = '#1e1428'; q.beginPath(); q.arc(64, 64, 62, 0, 7); q.fill(); q.fillStyle = '#fffaf0'; q.beginPath(); q.arc(64, 64, 54, 0, 7); q.fill();
  q.strokeStyle = '#e0302a'; q.lineWidth = 10; q.beginPath(); q.arc(64, 64, 40, -0.3, 0.8); q.stroke(); q.strokeStyle = '#1e1428'; q.lineWidth = 4;
  for (let i = 0; i <= 10; i++) { const a = 0.75 * Math.PI + i / 10 * 1.5 * Math.PI; q.beginPath(); q.moveTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); q.lineTo(64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40); q.stroke(); } });
function manometro(loc, r, padre) { const g = new THREE.Group(); g.position.set(...loc); padre.add(g); planoTex(manoTex, r * 2, r * 2, g, [0, 0, 0]);
  const ng = new THREE.BoxGeometry(r * 0.12, 0.01, r * 0.85); ng.translate(0, 0, r * 0.36); const n = new THREE.Mesh(ng, plano([0.88, 0.18, 0.15])); n.position.y = -0.01; g.add(n);
  return v => { n.rotation.y = -(Math.PI * 0.75) + clamp01(v) * Math.PI * 1.5; }; }
cil(0.05, 0.5, [CHX + 0.6, CHY0 + 0.3, CHZ + 1.25], bronce, 8);
const agujaCam = manometro([CHX + 0.6, CHY0 + 0.27, CHZ + 1.62], 0.24, gT);
tubo([[CHX + 0.9, CHY0 + 3.0, CHZ + 1.05], [CHX + 1.6, CHY0 + 4.8, 2.6], [CHX + 1.8, 8.9, 2.8]], 0.08, verdeTubo, gT);
// la mesa con el frasco (la sangre) y su bombita con manómetro
const JX = X4 - 0.05, JY = 0.9;
const mesaJ = I.mesa(JX, JY, 1.2, 0.7, 0.85, I.madera);
const JR = 0.22, JH = 0.56;
{ const vid = new THREE.Mesh(new THREE.CylinderGeometry(JR, JR, JH, 24, 1, true).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xcfe6f0, transparent: true, opacity: 0.3, roughness: 0.1, side: THREE.DoubleSide }));
  vid.position.set(JX - 0.15, JY, mesaJ + JH / 2); vid.renderOrder = 2; gT.add(vid); }
cil(JR - 0.02, JH - 0.12, [JX - 0.15, JY, mesaJ + (JH - 0.12) / 2 + 0.01], toon([0.72, 0.08, 0.10], 0.75), 22);
cil(JR + 0.03, 0.06, [JX - 0.15, JY, mesaJ + JH + 0.03], bronce, 22); cil(0.04, 0.22, [JX - 0.15, JY, mesaJ + JH + 0.15], bronce, 8);
caja([0.3, 0.05, 0.05], [JX - 0.15, JY, mesaJ + JH + 0.28], rojo);
const agujaJ = manometro([JX - 0.5, JY - 0.02, mesaJ + JH + 0.12], 0.13, gT); cil(0.03, 0.12, [JX - 0.5, JY, mesaJ + JH], bronce, 8); caja([0.2, 0.04, 0.04], [JX - 0.4, JY, mesaJ + JH + 0.03], bronce);
const JTOP = mesaJ + JH;
R.suelo([X4 - 9, -5, X4 + 9, 8.6], { densidad: 0.7, hojas: 0.6, papeles: 0.05, piedras: 1.6 });
en(null);

// botella de soda (la tiene el ingeniero en la mano)
const botella = new THREE.Group(); mundo.add(botella);
{ const prof = [[0.001, 0], [0.08, 0], [0.085, 0.03], [0.085, 0.24], [0.05, 0.32], [0.032, 0.38], [0.032, 0.44], [0.001, 0.44]].map(p => new THREE.Vector2(p[0], p[1]));
  botella.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 18).rotateX(Math.PI / 2), toon([0.35, 0.68, 0.45], 0.8)));
  const et = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.1, 18, 1, true).rotateX(Math.PI / 2), papel); et.position.z = 0.15; botella.add(et); }
const chapita = cil(0.038, 0.03, [0, 0, 0.455], rojo, 12, botella);

// ============================== personajes ==============================
const OB = personaje({ ropa: 'chaleco', sombrero: 'boina', extras: ['bigote'], manos: 'mano', calzado: 'bota' });
const CP = personaje({ ropa: 'traje_marron', sombrero: 'canotier', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato_marron' });
const MD = personaje({ ropa: 'traje', sombrero: 'galera', extras: ['barba_bigote_gris'], manos: 'mano_clara', calzado: 'zapato' });
const ING = personaje({ ropa: 'chaleco_marron', sombrero: 'bombin', extras: ['barba_bigote_negra'], manos: 'mano_clara', calzado: 'zapato_marron' });
const E = [['chaleco_marron', 'gorra_marron', []], ['camisa', 'gorra_gris', ['barba_negra']], ['mameluco', 'pelo_negro', []]].map(([ropa, sombrero, extras]) => personaje({ ropa, sombrero, extras, manos: 'mano', calzado: 'bota' }));
const D1 = personaje({ ropa: 'camisa', sombrero: 'gorra_marron', manos: 'mano', calzado: 'bota' });
const D2 = personaje({ ropa: 'chaleco', sombrero: 'pelo_marron', extras: ['barba_bigote_negra'], manos: 'mano', calzado: 'bota' });
const S1 = personaje({ ropa: 'chaleco_marron', sombrero: 'gorra_gris', extras: ['bigote'], manos: 'mano', calzado: 'bota' });
const S2 = personaje({ ropa: 'mameluco', sombrero: 'boina', extras: ['barba_gris'], manos: 'mano', calzado: 'bota' });
const TODOS = [OB, CP, MD, ING, ...E, D1, D2, S1, S2];
const palaOB = pala(OB), palaD1 = pala(D1), palaD2 = pala(D2);
const martillo = new THREE.Group(); ING.cuerpo.add(martillo);
{ palo(martillo, [0, -0.1], [0, 0.3], 0.022, madera); const h = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.09), hierroOsc); h.position.set(0, -0.025, 0.32); martillo.add(h); }
const maletin = new THREE.Group(); MD.cuerpo.add(maletin);
{ const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.28), toon([0.22, 0.12, 0.08], 0.75)); b.position.set(-0.42, -0.03, 0.05); maletin.add(b);
  const a = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 12, Math.PI).rotateX(Math.PI / 2), negro); a.position.set(-0.42, -0.03, 0.19); maletin.add(a); }

// posiciones fijas
const OBX = -0.3, OBY = 1.9, CPX = 1.9, CPY = 1.5;
const BANCO = [[-4.85, BAN_Y - 0.3], [-3.85, BAN_Y - 0.3], [-2.55, BAN_Y - 0.3]];
const MAN = sentado(0.62 - 0.87);
const DX1 = X2 + 0.7, DY1 = 1.0, DX2 = X2 + 4.0, DY2 = 1.5, LADX = SHX, LADY = YC + 0.22;
const OBC = X2 - 1.0, OBCY = 0.9;
const S1X = X4 + 0.9, S1Y = 1.0, S2X = X4 - 1.55, S2Y = 2.25, INGX = X4 + 4.4, INGY = 1.4, INGJX = JX + 0.45, INGJY = JY + 1.3;

// ---------- cámara ----------
const fz = s => PISO0 - s + 2.1;               // altura de ojos adentro del cajón
k.shots([
  // OBRA: sube por el tubo, ya en movimiento
  { t: 0, pos: [HX + 1.5, HY - 4.6, 1.3], look: [HX + 0.1, HY, 1.75], des: 0.5 },
  { t: 1.35, pos: [HX + 0.9, HY - 3.3, 2.0], look: [HX, HY, 1.9], des: 0.6 },
  { t: T.subir - 0.05, pos: [HX + 0.6, HY - 5.6, 2.3], look: [HX + 0.8, HY + 0.6, 1.6], des: 0.4 },
  { t: T.doblaban - 0.1, pos: [OBX + 0.25, OBY - 2.7, 1.85], look: [OBX, OBY, 1.45], des: 0.7 },
  // el banco: algunos se morían
  { t: c[1], pos: [-3.6, 3.4, 2.1], look: [-3.5, BAN_Y, 1.4], des: 0.5 },
  { t: T.morian - 0.5, pos: [-1.85, 5.2, 1.9], look: [-1.6, BAN_Y, 1.0], des: 0.6, glide: true },
  // el capataz se burla
  { t: c[2], pos: [1.1, CPY - 4.6, 2.2], look: [0.9, CPY + 0.5, 1.9], des: 0.5 },
  { t: T.pereza - 0.15, pos: [CPX + 0.15, CPY - 2.5, 2.15], look: [CPX, CPY, 2.15], des: 0.7 },
  { t: T.manana + 0.05, pos: [0.6, -4.4, 2.3], look: [0.4, 3.4, 1.6], des: 0.4 },
  // las patas de un puente: se abre al río
  { t: c[3], pos: [2.4, -9.0, 4.2], look: [-5.0, 26, 5.5], des: 0.3 },
  { t: T.puente + 0.1, pos: [0.6, -12.5, 6.4], look: [-8.5, 32, 9.0], des: 0.3, glide: true },
  // CORTE: la caja de hierro clavada en el fondo
  { t: T.bajaban, pos: [X2 + 2.2, -27, 0.4], look: [X2, 0, -5.6], cut: true, des: 0.3 },
  { t: T.gigante, pos: [X2 + 1.0, -20, -2.4], look: [X2, 0, -7.6], des: 0.3, glide: true },
  { t: T.clavada - 0.1, pos: [X2 + 5.2, -8.8, -9.0], look: [X2 + 6.4, -2.6, -10.9], des: 0.6 },
  { t: c[4], pos: [X2 + 0.9, -6.4, fz(0)], look: [X2 + 0.8, 1.6, -9.7], des: 0.5 },
  { t: T.aire - 0.1, pos: [X2 + 2.4, -5.2, -8.8], look: [X2 + 2.4, 2.6, -8.7], des: 0.7 },
  { t: T.agua - 0.25, pos: [X2 - 3.6, -5.0, -10.0], look: [X2 - 5.0, 1.2, -11.0], des: 0.8 },
  { t: c[5], pos: [X2 - 0.5, -24, 0.0], look: [X2, 0, -6.6], des: 0.3 },
  { t: T.hombres - 0.2, pos: [X2 - 1.2, -21, -2.2], look: [X2 - 1.6, 0, -8.6], des: 0.3, glide: true },
  // OBRA: salen doblados
  { t: T.hombres, pos: [HX + 1.7, HY - 4.8, 2.2], look: [HX + 0.3, HY, 1.6], cut: true, des: 0.45 },
  { t: T.salir - 0.35, pos: [-1.5, -2.2, 2.0], look: [-1.9, 1.9, 1.5], des: 0.6 },
  { t: c[6], pos: [0.0, -2.4, 2.0], look: [0.0, 2.6, 1.45], des: 0.5 },
  { t: T.apodo - 0.1, pos: [2.0, -2.2, 2.0], look: [2.0, 2.8, 1.45], des: 0.5, glide: true },
  { t: T.apodo + 0.05, pos: [1.6, -5.8, 2.3], look: [1.6, 3.6, 1.6], des: 0.4 },
  { t: T.dobleces - 0.05, pos: [1.5, -2.9, 2.1], look: [1.5, 2.6, 1.6], des: 0.55 },
  // GALPÓN: quince gorras y la vela
  { t: c[7], pos: [X3 - 1.3, -2.1, 2.2], look: [X3 - 1.5, FG, 2.0], cut: true, des: 0.45 },
  { t: T.quince - 0.1, pos: [X3 - 1.75, 1.3, 2.25], look: [X3 - 1.75, FG, 2.25], des: 0.6 },
  { t: 27.65, pos: [X3 - 1.78, 3.4, 1.8], look: [X3 - 1.78, FG - 0.2, 1.55], foco: 2.1, des: 1.3 },
  // CORTE: abajo bien, arriba mal
  { t: c[8], pos: [X2 + 0.4, -25, 0.6], look: [X2, 0, -5.4], cut: true, des: 0.3 },
  { t: T.abajo - 0.1, pos: [X2 - 0.8, -6.6, fz(S_MAX)], look: [X2 - 1.2, 1.4, fz(S_MAX) - 0.7], des: 0.5 },
  { t: 31.1, pos: [X2 - 1.4, -11.0, PISO0 - S_MAX + 2.0], look: [LADX + 0.3, -2.5, PISO0 - S_MAX + 1.3], des: 0.5 },
  { t: 32.2, pos: [X2 - 1.4, -11.0, 2.0], look: [LADX + 0.3, -2.5, 1.3], des: 0.5, glide: true },
  { t: T.subir8 - 0.1, pos: [X2 - 1.0, -6.0, 1.8], look: [X2 - 1.3, -1.2, 1.3], des: 0.6 },
  // GALPÓN: turnos y médico
  { t: c[9], pos: [TB[0] + 0.3, -0.9, 2.3], look: [TB[0] + 0.4, FG, 2.1], cut: true, des: 0.55 },
  { t: T.llaman - 0.2, pos: [X3 + 0.5, -3.6, 2.2], look: [X3 + 0.5, FG, 1.6], des: 0.4 },
  { t: c[10], pos: [NB[0] + 0.3, NB[1] - 1.45, 2.35], look: [NB[0] + 0.25, NB[1], NB[2]], foco: 1.9, des: 1.2 },
  { t: T.anotada - 0.05, pos: [NB[0] + 0.3, NB[1] - 0.95, 1.95], look: [NB[0] + 0.28, NB[1] + 0.05, NB[2]], foco: 1.3, des: 1.3 },
  // CORTE: lo vuelven a bajar y se endereza
  { t: T.enfermo - 0.15, pos: [X2 - 1.4, -11.0, 2.0], look: [LADX + 0.3, -2.5, 1.3], cut: true, des: 0.45 },
  { t: T.dolor - 0.2, pos: [X2 - 1.4, -11.0, PISO0 - S_MAX + 2.0], look: [LADX + 0.3, -2.5, PISO0 - S_MAX + 1.3], des: 0.5, glide: true },
  { t: T.dolor + 0.15, pos: [X2 - 1.5, -5.6, fz(S_MAX)], look: [X2 - 1.8, 0, fz(S_MAX) - 0.5], des: 0.6 },
  // TÚNEL: años después, otro río
  { t: c[11], pos: [X4 - 0.4, -7.2, 2.4], look: [X4 - 0.8, 8, 3.3], cut: true, des: 0.35 },
  { t: T.otro, pos: [X4 - 0.8, -4.3, 2.2], look: [X4 - 0.6, 5, 2.0], des: 0.4, glide: true },
  { t: T.cuatro - 0.6, pos: [PZX + 0.6, PZY - 3.6, 2.2], look: [PZX + 0.55, PZY, 1.7], des: 0.5 },
  { t: T.muriendo - 0.1, pos: [X4 - 1.9, -2.7, 2.2], look: [X4 - 2.0, 3, 1.5], des: 0.5 },
  { t: c[12], pos: [CHX - 0.6, CHY0 - 6.2, 2.4], look: [CHX + 0.3, CHY0 + 1.5, 1.8], des: 0.4 },
  { t: T.arma, pos: [CHX + 0.6, CHY0 - 5.2, 2.3], look: [CHX + 0.75, CHY0 + 1.2, 1.7], des: 0.5 },
  { t: T.meter12 - 0.6, pos: [CHX - 1.3, CHY0 - 5.4, 2.2], look: [CHX - 0.4, CHY0 + 0.6, 1.6], des: 0.45 },
  { t: T.presion12 - 0.1, pos: [CHX + 0.55, CHY0 - 1.3, CHZ + 1.65], look: [CHX + 0.6, CHY0 + 0.27, CHZ + 1.6], foco: 1.6, des: 1.2 },
  // TÚNEL: el porqué (el frasco)
  { t: c[13], pos: [JX - 0.2, JY - 3.6, 2.3], look: [JX - 0.4, JY + 0.6, 1.6], des: 0.5 },
  { t: T.presion13 - 0.1, pos: [JX - 0.1, JY - 1.55, 1.6], look: [JX - 0.02, JY, JTOP - 0.18], foco: 1.6, des: 1.2 },
  { t: T.suben - 0.1, pos: [JX + 0.05, JY - 1.15, 1.75], look: [JX + 0.04, JY, JTOP - 0.02], foco: 1.2, des: 1.3 },
  { t: T.burbujas13 - 0.1, pos: [JX - 0.1, JY - 2.0, 1.65], look: [JX - 0.1, JY, JTOP - 0.25], foco: 2.0, des: 1.0 },
  { t: T.adentro13 - 0.1, pos: [S2X + 0.2, S2Y - 2.6, 1.6], look: [S2X, S2Y, 1.2], des: 0.6 },
  // la gaseosa
  { t: c[14], pos: [INGJX + 0.4, INGJY - 3.0, 2.2], look: [INGJX + 0.3, INGJY, 1.9], des: 0.5 },
  { t: T.cerrada - 0.1, pos: [INGJX + 0.3, INGJY - 1.9, 1.9], look: [INGJX + 0.3, INGJY, 1.75], foco: 1.9, des: 1.1 },
  { t: T.destapa - 0.25, pos: [INGJX + 0.3, INGJY - 2.5, 2.1], look: [INGJX + 0.3, INGJY, 1.95], des: 0.7 },
  { t: T.explotan - 0.1, pos: [INGJX + 0.35, INGJY - 3.3, 2.4], look: [INGJX + 0.35, INGJY, 2.25], des: 0.6 },
  // 1890: la primera cámara
  { t: c[15], pos: [X4 + 0.8, -7.6, 2.6], look: [X4 + 0.6, 8, 3.5], des: 0.35 },
  { t: T.tunel - 0.15, pos: [CHX - 0.15, CHY0 - 1.9, 2.4], look: [CHX, CHY0, 2.3], foco: 1.9, des: 1.0 },
  { t: T.primera - 0.1, pos: [CHX - 0.5, CHY0 - 5.8, 2.2], look: [CHX + 0.1, CHY0 + 0.4, 1.7], des: 0.45 },
  // OBRA: no era pereza
  { t: c[16], pos: [0.9, -1.9, 2.1], look: [0.9, 2.4, 1.8], cut: true, des: 0.5 },
  { t: T.eran - 0.05, pos: [0.9, -5.4, 3.0], look: [0.8, 3.0, 2.5], des: 0.4, glide: true },
  { t: END + 0.5, pos: [0.9, -6.4, 3.4], look: [0.8, 3.0, 2.8], des: 0.4, glide: true },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('SOLO AL SUBIR', T.mal + 0.25, c[9] - 0.1, 82);
grande('BURBUJAS', T.burbujas13 + 0.05, c[14] - 0.1, 92);
grande('NUEVA YORK, 1890', c[15] + 0.1, T.tunel - 0.2, 74);
tag({ text: 'Capataz', en: () => CP.punto(0, 2.0), off: [200, -260], from: c[2] + 0.1, to: T.burla - 0.05 });
tag({ text: 'Pata del puente', en: [-11, 34, 11], off: [150, -200], from: T.patas + 0.05, to: T.bajaban - 0.1 });
tag({ text: 'Caja de hierro', en: [X2 + 3.5, YC, -8.0], off: [60, -330], from: T.caja + 0.05, to: T.clavada - 0.2 });
tag({ text: 'Aire a presión', en: [X2 + 2.4, 2.6, -8.6], off: [-60, -300], from: T.aire + 0.05, to: T.agua - 0.35 });
tag({ text: 'Más hondo', en: [X2 - 7.4, YC, FILO0 - 0.75], off: [230, -120], from: T.hondo, to: T.hombres - 0.25 });
tag({ text: 'Los dobleces', en: () => OB.punto(0, 2.0), off: [-120, -300], from: T.dobleces - 0.05, to: c[7] - 0.1 });
tag({ text: '15 muertos', en: [X3 - 1.78, FG - 0.1, 3.25], off: [0, -260], from: T.quince + 0.1, to: 27.55 });
tag({ text: 'Médico', en: () => MD.punto(0, 2.0), off: [170, -260], from: T.medico - 0.05, to: c[10] - 0.1 });
tag({ text: 'La pista', en: [NB[0] + 0.25, NB[1], NB[2]], off: [-150, -330], from: T.pista + 0.05, to: T.enfermo - 0.25 });
tag({ text: 'Años después', en: [PX4, 8.8, 4.6], off: [0, -250], from: c[11] + 0.15, to: T.cuatro - 0.7 });
tag({ text: 'Ingeniero', en: () => ING.punto(0, 2.0), off: [-200, -240], from: T.ingeniero, to: T.meter12 - 0.7 });
tag({ text: 'Aire en la sangre', en: [JX - 0.15, JY, JTOP - 0.25], off: [0, -330], from: T.disuelve, to: T.suben - 0.2 });
tag({ text: 'Primera cámara', en: [CHX, CHY0, CHZ + 1.2], off: [-80, -260], from: T.primera + 0.05, to: c[16] - 0.1 });

// ---------- sonidos ----------
sfx(0.05, 'clang', 0.3); sfx(0.6, 'step', 0.3); sfx(1.2, 'step', 0.3); sfx(T.subir + 0.1, 'thud', 0.45); sfx(T.doblaban + 0.05, 'thud', 0.6);
sfx(T.morian, 'hiss', 0.3); sfx(T.pereza, 'pop', 0.4);
sfx(T.bajaban - 0.4, 'riser_to', 0.5); sfx(T.caja, 'clang', 0.35); sfx(T.clavada, 'thud', 0.5);
sfx(T.aire, 'hiss', 0.55); sfx(T.agua + 0.1, 'splash', 0.3);
sfx(T.hondo - 0.3, 'roll', 0.45); sfx(T.hombres + 0.3, 'clang', 0.3); sfx(T.salir, 'thud', 0.45);
sfx(T.caminaban + 0.2, 'step', 0.35); sfx(T.caminaban + 0.75, 'step', 0.35); sfx(T.dobleces, 'pop', 0.4);
sfx(T.quince, 'boom', 0.35);
sfx(T.abajo, 'tap', 0.4); sfx(T.mal - 0.5, 'riser_to', 0.7); sfx(T.subir8, 'boom', 0.45);
sfx(T.acortan + 0.1, 'tap', 0.55); sfx(T.medico, 'step', 0.4);
sfx(T.pista - 0.5, 'riser_to', 0.7); sfx(T.pista, 'boom', 0.4); sfx(T.dolor + 0.35, 'pop', 0.5);
sfx(T.cuatro + 0.05, 'tap', 0.5);
for (let i = 0; i < 4; i++) sfx(T.ingeniero + 0.15 + i * 0.3, 'clang', 0.35);
sfx(T.meter12 + 0.5, 'thud', 0.45); sfx(T.presion12, 'hiss', 0.5);
sfx(T.suben, 'hiss', 0.55); sfx(T.burbujas13 - 0.45, 'riser_to', 0.6); sfx(T.burbujas13, 'boom', 0.35);
sfx(T.destapa, 'pop', 0.8); sfx(T.destapa + 0.05, 'hiss', 0.6); sfx(T.explotan, 'splash', 0.35);
sfx(c[15] + 0.05, 'thud', 0.4); sfx(T.primera, 'clang', 0.35);
sfx(T.eran + 0.1, 'pop', 0.5);

// ============================== línea de tiempo ==============================
const burbujas = (lista, t, t0, x, y, z, { ancho = 0.3, alto = 1.2, tam = 0.12, vel = 0.9, n = lista.length } = {}) => {
  for (let i = 0; i < n; i++) { const m = lista[i], u = ((t - t0) * vel + i / n) % 1; if (t < t0) { m.visible = false; continue; }
    ver(m, true, x + ancho * Math.sin(i * 2.3 + u * 3), y, z + alto * u, tam * (0.6 + 0.6 * ((i * 7) % 5) / 4) * Math.min(1, u * 5)); } };
function dolores(P, t, t0) { if (t < t0) return; DOLOR.forEach((m, i) => { const u = ((t - t0) * 1.6 + i / 3) % 1;
  ver(m, true, ...toBl(P.punto([-0.4, 0.38, 0.05][i], [-0.35, -0.2, 0.45][i] + 0.25 * u)), 0.22 * (1 - u) + 0.05); m.material.rotation = t * 4 + i; }); }
const JAs = (P, t, t0) => JA.forEach((m, i) => { if (t > t0 + i * 0.3) ver(m, true, ...toBl(P.punto([0.55, -0.6][i], 2.65 + 0.12 * Math.sin(t * 9 + i))), 0.5); });

function obra(t, on) {
  gO.visible = on; if (!on) return;
  vapores.forEach(v => { v.g.position.x = v.x0 + 0.9 * t; v.rueda.rotation.y = t * 2; }); volante.rotation.y = t * 4;
  HUMO.slice(0, 6).forEach((m, i) => { const u = ((t * 0.5) + i / 6) % 1; ver(m, true, BX - 0.2 + 0.3 * Math.sin(i + u * 3), BY + 0.1, 3.7 + 2.2 * u, 0.3 + 0.7 * u, 0.3 + 0.7 * u, 0.7 * (1 - u)); });
  const enF0 = t < c[3] + 1.6, enF5 = t >= T.hombres - 0.3 && t < c[6] - 0.1, enF6 = t >= c[6] - 0.1 && t < c[7], fin = t >= c[16] - 0.2;
  // el obrero: sube por el tubo, sale, se dobla; en la frase 6 camina doblado; al final, derecho
  if (enF0) {
    const sube = lin(t, -1.5, T.subir - 0.05), afuera = t > T.subir;
    if (!afuera) OB.posar(vivo({ x: HX, y: HY + 0.05, alto: lerp(-1.6, 0.05, sube), brazos: TREPA(t), cara: 'normal' }, t, 1));
    else { const p = anda(t, T.subir, T.subir + 0.45, HX, HY, OBX, OBY), dob = prog(t, T.doblaban - 0.1, T.doblaban + 0.2);
      OB.posar(vivo({ ...p, alto: (p.alto || 0) + hop(t, T.subir - 0.05, 0.4, 0.45) - 0.06 * dob, brazos: p.brazos && dob < 0.1 ? p.brazos : mezclar(POSES.quieto, DOBLA, dob),
        aplastar: 1 - 0.16 * dob, inclina: 9 * dob + 4 * dob * Math.sin(t * 9), cara: dob > 0.3 ? 'triste' : t > T.subir + 0.3 ? 'sorpresa' : 'normal' }, t, 1));
      dolores(OB, t, T.doblaban); }
  } else if (enF5) OB.posar(vivo({ x: 0.3, y: 3.4, brazos: DOBLA, aplastar: 0.84, alto: -0.05, inclina: 9, cara: 'triste' }, t, 1));
  else if (enF6) OB.posar(vivo(andaDoblado(t, c[6] + 0.1, T.apodo + 0.4, 0.3, 3.4, 2.6, 2.3), t, 1));
  else if (fin) OB.posar(vivo({ x: 0.3, y: 2.3, cara: t > T.eran ? 'canchero' : 'serio', brazos: t > T.eran ? 'jarras' : 'quieto' }, t, 1));
  // los del banco (frase 1) y el lugar vacío
  if (t < c[7]) E.forEach((P, i) => { const [x, y] = BANCO[i]; P.posar(vivo({ x, y, alto: -0.25, piernas: MAN, brazos: i === 1 ? PANZA : DOBLA, aplastar: 0.95, inclina: [-7, 5, -4][i], cara: ['triste', 'serio', 'triste'][i] }, t, i + 3)); });
  const apaga = prog(t, T.morian - 0.15, T.morian + 0.25); farolBanco.l.intensity = farolBanco.k * (1 - apaga) * (0.85 + 0.15 * Math.sin(t * 23)); farolBanco.v.material = apaga > 0.6 ? farolApagado : brilloFarol;
  // el capataz
  if (enF0) { const ja = t > T.burla && t < T.manana, se = prog(t, T.manana - 0.1, T.manana + 0.2);
    CP.posar(vivo({ x: CPX, y: CPY, cara: t > T.burla - 0.3 ? 'feliz' : 'canchero', brazos: se > 0 ? mezclar(POSES.jarras, SENALA_IZQ, se) : 'jarras', alto: ja ? 0.04 * Math.abs(Math.sin(t * 14)) : 0, ladeo: ja ? 8 * Math.sin(t * 12) : 0 }, t, 2));
    if (ja) JAs(CP, t, T.burla); }
  else if (enF5 || enF6) { const ja = t > T.apodo;
    CP.posar(vivo({ x: 3.5, y: 1.0, cara: ja ? 'feliz' : 'canchero', brazos: ja ? SENALA_IZQ : 'jarras', alto: ja ? 0.04 * Math.abs(Math.sin(t * 14)) : 0, ladeo: ja ? 8 * Math.sin(t * 12) : 0 }, t, 2));
    if (ja) JAs(CP, t, T.apodo); }
  else if (fin) { const baja = prog(t, c[16] + 0.1, c[16] + 0.6); CP.posar(vivo({ x: 1.9, y: 2.1, cara: 'triste', brazos: mezclar(POSES.quieto, ENCOGE, baja * (t > T.eran ? 1 : 0.4)), ladeo: -9 * baja, aplastar: 1 - 0.05 * baja }, t, 2));
    burbujas(BURB, t, c[16] + 0.4, 0.9, 1.4, 0.8, { ancho: 1.8, alto: 3.2, tam: 0.28, vel: 0.35, n: 12 }); }
  // frase 5: salen doblados D1 y D2; frase 6: caminan doblados detrás
  if (enF5 || enF6) {
    const salida = (P, t0, x1, y1, f) => { if (t < t0) return P.posar(oculto); const sube = lin(t, t0, t0 + 0.65);
      if (sube < 1) return P.posar(vivo({ x: HX, y: HY + 0.05, alto: lerp(-1.6, 0.05, sube), brazos: TREPA(t, f), cara: 'triste' }, t, f));
      const p = anda(t, t0 + 0.65, t0 + 1.1, HX, HY, x1, y1); P.posar(vivo({ ...p, brazos: DOBLA, aplastar: 0.85, alto: (p.alto || 0) + hop(t, t0 + 0.6, 0.3, 0.4) - 0.05, inclina: 8, cara: 'triste' }, t, f)); };
    if (enF5) { salida(D1, T.hombres - 0.2, -2.4, 1.2, 5); salida(D2, T.hombres + 0.45, -3.2, 2.9, 6); }
    else { D1.posar(vivo(andaDoblado(t, c[6] + 0.45, T.apodo + 0.5, -2.4, 1.2, 0.7, 1.15), t, 5)); D2.posar(vivo(andaDoblado(t, c[6] + 0.7, T.apodo + 0.6, -3.2, 2.9, -0.4, 3.0), t, 6)); }
  }
}

function corte(t, on) {
  gK.visible = on; if (!on) return;
  const s = hundido(t), piso = PISO0 - s;
  gCaj.position.z = -s;
  hiladas.forEach(h => { const kk = clamp01((-0.78 - (h.top - s)) / 0.12); h.g.visible = kk > 0.01; h.g.scale.z = Math.max(kk, 0.001); });
  barroAbajo.scale.z = (FILO0 - s) + 34; barroAbajo.position.z = (-34 + FILO0 - s) / 2;
  marca.position.z = FILO0 - s;
  const techo = TECHO0 - s; tuboK.position.z = techo; tuboK.scale.z = 1.1 - techo;
  rielesK.forEach(m => { m.position.z = piso; m.scale.z = 1.1 - piso; });
  peldanos.forEach(m => { m.visible = m.position.z > piso + 0.1; });
  canoK.scale.z = -0.4 - (TECHO_ARR - s);
  ALGAS.forEach(a => { a.g.rotation.y = 0.25 * Math.sin(t * 1.4 + a.f); });
  vapores.forEach(v => { v.g.position.x = v.x0 + 0.9 * t; v.rueda.rotation.y = t * 2; }); volanteK.rotation.y = t * 4;
  farolesK.forEach((f, i) => { f.l.intensity = f.k * (0.88 + 0.12 * Math.sin(t * 19 + i * 2)); });
  charcos.forEach((m, i) => { m.scale.x = 1 + 0.25 * Math.sin(t * 6 + i * 2); });
  // burbujas que se escapan por debajo del filo y suben por el agua
  const alto = WZK - (FILO0 - s);
  BURB.slice(0, 10).forEach((m, i) => { const u = (t * 0.2 + (i % 5) / 5) % 1, sx = i < 5 ? -1 : 1;
    ver(m, true, X2 + sx * (6.6 + 0.4 * Math.sin(i * 3 + u * 4)), YC - 0.2, FILO0 - s + 0.2 + alto * u, 0.2 * Math.min(1, u * 6)); });
  // el aire que baja por el caño y sale adentro (frase 4)
  const aireOn = t > T.aire - 0.3 && t < c[5];
  FLECHAS.forEach((m, i) => { const u = (t * 0.9 + i / 4) % 1; ver(m, aireOn, X2 + 5.7, YC - 0.35, -0.6 - 5.6 * u, 0.42, 0.52, Math.min(1, (1 - u) * 4)); });
  SOPLO.forEach((m, i) => { const u = (t * 1.3 + i / 8) % 1; ver(m, aireOn || (t > c[8] && t < c[9]), X2 + 2.4 + 0.5 * Math.sin(i * 2) * u, 2.4, -8.7 - s - 1.1 * u, 0.15 + 0.4 * u, 0.15 + 0.4 * u, 0.8 * (1 - u)); });
  // los que cavan
  const cavar = (P, pl, x, y, f) => { const u = Math.sin(t * 5 + f), br = CAVA(t, f); P.posar(vivo({ x, y, alto: piso, brazos: br, cara: 'normal', inclina: 6 * u, aplastar: 1 - 0.04 * Math.max(0, u) }, t, f)); pl.poner(br[1][2]);
    const v = (((t * 5 + f) / (2 * Math.PI)) % 1 + 1) % 1; if (v > 0.2 && v < 0.6) { const w = (v - 0.2) / 0.4; ver(TERRON[f % 6], true, x + 0.75 + 0.8 * w, y - 0.1, piso + 0.2 + 1.2 * w - 1.6 * w * w, 0.12); } };
  cavar(D1, palaD1, DX1, DY1, 1); cavar(D2, palaD2, DX2, DY2, 4);
  // el obrero: frase 8 cava abajo (bien) y sube por la escalera (mal); frase 10 lo vuelven a bajar y se endereza
  if (t >= c[8] - 0.1 && t < c[9]) {
    if (t < 30.75) { const br = CAVA(t, 2); OB.posar(vivo({ x: OBC, y: OBCY, alto: piso, brazos: br, cara: t > T.abajo - 0.2 ? 'feliz' : 'sonrisa', inclina: 6 * Math.sin(t * 5 + 2) }, t, 2)); palaOB.poner(br[1][2]);
      signo(OK[0], t > T.abajo ? popIn(t, T.abajo, 30.75) : 0, OB, 0.55); }
    else if (t < 31.1) OB.posar(vivo({ ...anda(t, 30.75, 31.1, OBC, OBCY, LADX, LADY), alto: piso }, t, 2));
    else if (t < 32.2) OB.posar(vivo({ x: LADX, y: LADY, alto: lerp(piso, 0.0, prog(t, 31.1, 32.2)), brazos: TREPA(t, 2), cara: 'normal' }, t, 2));
    else { const p = anda(t, 32.2, 32.5, LADX, LADY, X2 - 1.3, -1.6), dob = prog(t, T.subir8 - 0.1, T.subir8 + 0.2);
      OB.posar(vivo({ ...p, alto: (p.alto || 0) + hop(t, 32.15, 0.3, 0.35) - 0.06 * dob, brazos: dob > 0.05 ? mezclar(POSES.quieto, DOBLA, dob) : p.brazos, aplastar: 1 - 0.16 * dob, inclina: 9 * dob, cara: dob > 0.3 ? 'triste' : 'sorpresa' }, t, 2));
      dolores(OB, t, T.subir8); }
    Q.slice(0, 2).forEach((m, i) => { if (t < T.abajo - 0.1) ver(m, true, X2 + [-2.5, 2.8][i], YC - 0.3, -4.0 + 0.15 * Math.sin(t * 4 + i), 1.6 * popIn(t, T.nadie + i * 0.25, T.abajo)); });
    CP.posar(vivo({ x: X2 + 1.0, y: 3.6, cara: t > T.subir8 ? 'sorpresa' : 'canchero', brazos: t > T.subir8 ? ARRIBA : 'jarras' }, t, 3));
  }
  if (t >= c[10] - 0.1 && t < c[11]) {
    const t0 = T.enfermo - 0.15, t1 = T.dolor - 0.2;
    if (t < t1) OB.posar(vivo({ x: LADX, y: LADY, alto: lerp(0.0, piso, prog(t, t0, t1)), brazos: TREPA(t, 2), cara: 'triste', aplastar: 0.95 }, t, 2));
    else { const p = anda(t, t1, t1 + 0.4, LADX, LADY, OBC - 0.3, OBCY - 0.6), der = prog(t, T.dolor + 0.1, T.dolor + 0.5);
      OB.posar(vivo({ ...p, alto: piso + (p.alto || 0) + hop(t, T.dolor + 0.35, 0.18, 0.35), brazos: der > 0.05 ? mezclar(DOBLA, ARRIBA, der) : DOBLA, aplastar: lerp(0.86, 1, der), cara: der > 0.4 ? 'feliz' : 'triste' }, t, 2));
      signo(OK[0], der > 0.3 ? popIn(t, T.dolor + 0.3, c[11] + 1) : 0, OB, 0.55); }
    CP.posar(vivo({ x: X2 + 1.0, y: 3.6, cara: 'serio', brazos: 'jarras' }, t, 3));
  }
}

function galpon(t, on) {
  gG.visible = on; if (!on) return;
  luzVela.intensity = 2.2 * (0.8 + 0.2 * Math.sin(t * 17) * Math.sin(t * 7.3));
  fx.llamaEn(LLAMA, t, X3 - 1.78, FG - 0.24, 1.64, 0.13, 0);
  GORRAS.forEach((g, i) => { g.rotation.y = 0.04 * Math.sin(t * 1.3 + i); const ap = t < c[8] ? back(lin(t, c[7] + 0.15 + i * 0.07, c[7] + 0.45 + i * 0.07)) : 1; g.scale.setScalar(Math.max(ap, 0.001)); });
  const flip = prog(t, T.acortan - 0.05, T.acortan + 0.25); placa8.scale.x = Math.max(1 - flip * 2, 0.001); placa4.scale.x = Math.max(flip * 2 - 1, 0.001); placa4.visible = flip > 0.5; placa8.visible = flip <= 0.5;
  tapaCuad.rotation.y = -Math.PI * prog(t, T.pista - 0.1, T.pista + 0.5);
  if (t >= c[9] - 0.1 && t < c[11]) {
    const se = prog(t, T.acortan - 0.3, T.acortan);
    CP.posar(vivo({ x: X3 + 3.35, y: 3.6, cara: t > T.acortan ? 'serio' : 'neutro', brazos: mezclar(POSES.quieto, SENALA_IZQ, se), alto: hop(t, T.acortan, 0.08) }, t, 3));
    const llega = T.medico + 0.3;
    if (t < llega) MD.posar(vivo({ ...camina(t, T.llaman - 0.6, llega, X3 - 2.4, X3 - 0.7, 3.4), cara: 'serio' }, t, 4));
    else MD.posar(vivo({ x: X3 - 0.7, y: 3.4, cara: t > T.pista ? 'sorpresa' : 'serio', brazos: t > T.pista ? mezclar(POSES.quieto, TAPA, 0.5 * prog(t, T.pista, T.pista + 0.3)) : 'quieto', alto: hop(t, T.pista + 0.05, 0.1) }, t, 4));
    maletin.visible = true;
    signo(EX[0], t > T.pista ? popIn(t, T.pista, c[11]) : 0, MD, -0.5);
  }
}

function tunel(t, on) {
  gT.visible = on; if (!on) return;
  HUMO.forEach((m, i) => { const [x, y, h] = CHIMT[i % 2], u = ((t * 0.3) + i / 12) % 1; ver(m, true, x + 1.6 * u + 0.4 * Math.sin(i), y, h + 0.5 + 4 * u, 1.2 + 2.2 * u, 1.2 + 2.2 * u, 0.75 * (1 - u)); });
  // la cámara se arma por anillos (frase 12)
  ANILLOS.forEach((g, i) => { const kk = t < c[12] ? 0 : back(lin(t, T.ingeniero + 0.15 + i * 0.25, T.ingeniero + 0.45 + i * 0.25)); g.visible = kk > 0.01; g.scale.setScalar(Math.max(kk, 0.001)); });
  const kf = t < c[12] ? 0 : back(lin(t, T.arma + 0.1, T.arma + 0.45)); frenteCam.visible = kf > 0.01; frenteCam.scale.setScalar(Math.max(kf, 0.001));
  const abre = t < c[15] ? Math.min(prog(t, T.meter12 - 0.4, T.meter12), 1 - prog(t, T.meter12 + 0.45, T.meter12 + 0.8)) : prog(t, T.curarlos - 0.6, T.curarlos - 0.25);
  puertaCam.rotation.z = 1.9 * abre;
  agujaCam(t < T.presion12 - 0.2 ? 0.1 : 0.1 + 0.75 * prog(t, T.presion12 - 0.2, T.presion12 + 0.5) + 0.02 * Math.sin(t * 9));
  // S2 sentado en el cajón, enfermo; S1 sale doblado del túnel
  const muere = prog(t, T.muriendo - 0.1, T.muriendo + 0.3) * (t < c[12] ? 1 : 0);
  S2.posar(vivo({ x: S2X, y: S2Y, alto: -0.32, piernas: sentado(-0.32), brazos: t > T.adentro13 && t < c[14] ? DOBLA : PANZA, cara: t > T.adentro13 + 0.2 && t < c[14] ? 'sorpresa' : 'triste', aplastar: 0.95 - 0.08 * muere, inclina: -6 - 8 * muere, ladeo: -12 * muere }, t, 8));
  if (t < c[12]) S1.posar(vivo(andaDoblado(t, c[11] - 0.1, T.cuatro - 0.4, PX4 + 0.8, 8.0, S1X, S1Y), t, 7));
  if (t > T.cuatro && t < c[12]) ver(CRUZ, true, PZX + 0.505, PZY + 0.02, 1.56, 0.32 * popIn(t, T.cuatro, c[12]));
  // S1 entra en la cámara y sale curado
  if (t >= c[12] && t < c[13]) {
    if (t < T.meter12 - 0.3) S1.posar(vivo({ x: S1X, y: S1Y, cara: 'triste', brazos: DOBLA, aplastar: 0.85, inclina: 8 }, t, 7));
    else if (t < T.meter12 + 0.2) S1.posar(vivo(andaDoblado(t, T.meter12 - 0.3, T.meter12 + 0.2, S1X, S1Y, CHX, CHY0 - 0.7), t, 7));
    else if (t < T.meter12 + 0.5) S1.posar(vivo(andaDoblado(t, T.meter12 + 0.2, T.meter12 + 0.5, CHX, CHY0 - 0.7, CHX, CHY0 + 0.25), t, 7));
    else S1.posar(oculto);
  } else if (t >= c[15] && t > T.curarlos - 0.35) {
    const p = anda(t, T.curarlos - 0.35, T.curarlos + 0.3, CHX, CHY0 + 0.25, CHX - 1.3, CHY0 - 1.0), f = prog(t, T.curarlos + 0.1, T.curarlos + 0.4);
    S1.posar(vivo({ ...p, brazos: f > 0.05 ? mezclar(POSES.quieto, ARRIBA, f) : p.brazos, cara: 'feliz', alto: (p.alto || 0) + hop(t, T.curarlos + 0.3, 0.2, 0.4) }, t, 7));
    signo(OK[1], f > 0.3 ? popIn(t, T.curarlos + 0.3, END + 2) : 0, S1, 0.55);
  }
  // el ingeniero: martilla, explica con el frasco y destapa la botella
  if (t >= c[12] && t < T.meter12 + 0.8) { const ham = t < T.arma + 1.2, br = ham ? MARTILLA(t) : SENALA_IZQ;
    const pa = anda(t, T.arma + 1.2, T.arma + 1.7, INGX, INGY, INGX + 1.3, INGY);
    ING.posar(vivo({ ...pa, cara: ham ? 'serio' : 'canchero', brazos: ham ? br : pa.brazos || br, alto: ham ? 0.02 * Math.abs(Math.sin(t * 6)) : pa.alto || 0 }, t, 9));
    if (ham) { martillo.visible = true; martillo.position.set(br[1][2][0], 0, br[1][2][1] - 0.05); } }
  else if (t >= T.meter12 + 0.8 && t < c[13]) ING.posar(vivo(anda(t, T.meter12 + 0.8, c[13] + 0.2, INGX + 1.3, INGY, INGJX, INGJY), t, 9));
  else if (t >= c[13] && t < c[15]) {
    const val = prog(t, T.suben - 0.15, T.suben + 0.15), gas = c[14] <= t;
    const br = gas ? BOTELLA : t > T.suben - 0.4 && t < T.burbujas13 ? VALVULA : 'jarras';
    ING.posar(vivo({ x: INGJX, y: INGJY, cara: t > T.explotan ? 'sorpresa' : gas && t > T.destapa ? 'feliz' : 'canchero', brazos: br, alto: hop(t, T.destapa, 0.12) }, t, 9));
    agujaJ(0.85 - 0.75 * val + 0.02 * Math.sin(t * 11));
    if (t > T.suben + 0.05 && t < c[14] + 0.3) burbujas(BURB.slice(10), t, T.suben + 0.05, JX - 0.15, JY - JR - 0.02, mesaJ + 0.06, { ancho: 0.13, alto: JH - 0.12, tam: 0.07, vel: 1.4, n: 12 });
    if (t > T.adentro13 && t < c[14]) BURB.slice(0, 6).forEach((m, i) => { const g = popIn(t, T.adentro13 + i * 0.08, c[14]);
      const [bx, by, bz] = toBl(S2.punto([-0.25, 0.28, -0.3, 0.32, 0.0, 0.2][i] + 0.03 * Math.sin(t * 5 + i), [-0.45, -0.4, -0.15, -0.1, 0.25, 0.5][i] + 0.05 * Math.sin(t * 4 + i))); ver(m, true, bx, by - 0.25, bz, 0.22 * g); });
    if (gas) { botella.visible = true; const [bx, by, bz] = toBl(ING.cuerpo.localToWorld(V(0.5, -0.05, 1.18))); botella.position.set(bx, by, bz);
      const vuela = lin(t, T.destapa, T.destapa + 0.6); chapita.position.set(0.3 * vuela, 0, 0.455 + 1.4 * vuela - 1.2 * vuela * vuela); chapita.rotation.x = vuela * 9; chapita.visible = vuela < 1;
      if (t > T.destapa) ESPUMA.forEach((m, i) => { const u = ((t - T.destapa) * 1.6 + i / 18) % 1, f = clamp01(1 - (t - T.explotan - 0.8) / 0.8), a = i * 2.4;
        ver(m, f > 0.02, bx + Math.cos(a) * 0.45 * u, by - 0.05, bz + 0.45 + (t > T.explotan - 0.1 ? 1.5 : 0.5) * u - 0.6 * u * u, (0.06 + 0.12 * u) * f); }); }
  }
  signo(Q[2], t > T.presion13 && t < T.suben ? popIn(t, T.presion13, T.suben) : 0, ING, -0.5);
}

k.run(t => {
  TODOS.forEach(p => p.posar(oculto)); SPRITES.forEach(m => { m.visible = false; });
  [palaOB.g, palaD1.g, palaD2.g, martillo, maletin, botella].forEach(g => { g.visible = false; });
  const x = camera.position.x;
  obra(t, Math.abs(x) < 30); corte(t, Math.abs(x - X2) < 30); galpon(t, Math.abs(x - X3) < 25); tunel(t, Math.abs(x - X4) < 25);
});
