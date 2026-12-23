// "Doblaron la PUNTA del guardarraíl… y los autos empezaron a volar" (faceless, lote 5). Pasado al look nuevo el 23-dic-2026
// (fondo 3D + personajes 2D, lib/look2d.js) sin tocar guion, voz ni tiempos. Coordenadas de Blender: x derecha, y fondo, z arriba.
// Decorados, lado a lado en x:
//   RUTA (0):          ruta de hoy, el guardarraíl corre a lo largo de x en y = RY y su punta (la cabeza amarilla) mira a +x.
//                      El auto rojo viene de +x, la golpea y la empuja hacia -x; la chapa sale aplastada de costado (+y).
//                      Detrás: banquina, alambrado, la gomería de chapa, un parador, postes de luz, cartel, árboles, lomas.
//   RUTA VIEJA (60):   antes de 1950 (en tonos sepia): camino de adoquines, baranda con postes de madera y punta roma,
//                      almacén de campo con galería, surtidor, molino, tanque. Jefe de obra, ingeniera, prensa, rampa.
//   TALLER (120):      la ingeniera trae la cabeza de acero y la suelda en la punta de un riel.
//   ESCRITORIO (180):  un chico saca punta con un sacapuntas; la maqueta del guardarraíl en el escritorio.
// Choques sin sangre: el conductor tiene el cinturón puesto; en la ruta vieja los autos van sin gente a la vista.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng, lerp, prog, lin, clamp01, win } from '/lib/kit.js';
import { efectos, decorado, relleno, back, popIn, hop, settle, vivo, camina, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';
import { kitCiudad } from '/lib/look2d_ciudad.js';

const k = await montar('guardarrail', { sol: { rx: -48, rz: 148, energia: 7.2, color: [1.0, 0.91, 0.78] } });
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, scene, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(43), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
const OX = 60, WX = 120, DX = 180;           // ruta vieja, taller, escritorio
const RY = 9.4, RY2 = 8.2;                    // línea del guardarraíl en la ruta de hoy y en la vieja
let NOW = 0;

// ---------- tiempos ----------
const chocaT = at('choca'), aceroT = at('acero'), enrollaT = at('enrolla'), cintaT = at('cinta');
const salvaT = at('salva', c[1]), manejaT = at('maneja', c[1]);
const romasT = at('romas', c[2]), choqueT = at('choque', c[2]), metianT = at('metian', c[2]), lanzasT = at('lanzas', c[2]);
const jefeT = at('jefe', c[3]), hombrosT = at('hombros', c[3]), esT = at('es', c[3] + 1.5), barandaT = at('baranda', c[3]);
const doblanT = at('doblan', c[4]), abajoT = at('abajo', c[4]), entierranT = at('entierran', c[4]), pisoT = at('piso', c[4]), yaT = at('ya', c[4]);
const rampaT = at('rampa', c[5]);
const subeT = at('sube', c[6]), volandoT = at('volando', c[6]), vueltasT = at('vueltas', c[6]), aireT = at('aire', c[6]);
const ablandanT = at('ablandan', c[7]), vuelcanT = at('vuelcan', c[7]), menosT = at('menos', c[7]), pero7T = at('pero', c[7]), chicosT = at('chicos', c[7]);
const inventanT = at('inventan', c[8]), cabezaT = at('cabeza', c[8]), punta8T = at('punta', c[8]);
const golpeaT = at('golpea', c[9]), empujaT = at('empuja', c[9]), baranda9T = at('baranda', c[9]);
const aplastaT = at('aplasta', c[10]), chapaT = at('chapa', c[10]), escupeT = at('escupe', c[10]), lejosT = at('lejos', c[10]);
const sacaT = at('sacapuntas', c[11]), lapizT = at('lapiz', c[11]), entraT = at('entra', c[11]), virutaT = at('viruta', c[11]), costado11T = at('costado', c[11]);
const metroT = at('metro', c[12]), velocT = at('velocidad', c[12]), frenaT = at('frena', c[12]), golpeT = at('golpe', c[12]);
const llamoT = at('llamo', c[13]), primeraT = at('primera', c[13]);
const lanza14T = at('lanza', c[14]), cinta14T = at('cinta', c[14]);

// ---------- materiales ----------
const [asfalto, grava, ladrillo, chapa, tablas, revoque, revoqueB, adoquin, fabrica, revoqueV, piso] = await Promise.all([
  L.pbr('asphalt_02', 0.35, [0.95, 0.95, 0.98]), L.pbr('cobblestone_01', 1.6, [0.85, 0.80, 0.72]), L.pbr('brick_wall_001', 0.5, [1.3, 1.12, 1.0]),
  L.pbr('corrugated_iron', 0.5, [0.80, 0.74, 0.66]), L.pbr('brown_planks_05', 0.6), L.pbr('beige_wall_001', 0.35, [1.55, 1.3, 1.0]),
  L.pbr('beige_wall_001', 0.35, [0.95, 1.2, 1.35]), L.pbr('cobblestone_01', 0.7, [1.0, 0.86, 0.68]), L.pbr('factory_wall', 0.4, [1.05, 1.0, 0.95]),
  L.pbr('beige_wall_001', 0.4, [1.0, 1.35, 1.05]), L.pbr('brown_planks_05', 0.7, [1.1, 0.95, 0.85])]);
await Promise.all([L.cargarPiezas(), L.cargarObjetos(['modular_electricity_poles', 'old_military_crate', 'wooden_barrels_01'])]);
const RL = await relleno(L, ['calle', 'taller', 'casa', 'negocio'], 9);
const C = kitCiudad(L, RL, 5);
const KI = kitInterior(L, RL);
const pastoM = liso([0.24, 0.47, 0.11], 0.95), pastoViejo = liso([0.44, 0.48, 0.17], 0.95), tierra = liso([0.40, 0.30, 0.20], 0.95);
const amar = [0.98, 0.72, 0.06], amarT = toon(amar, 0.72), negroT = toon([0.07, 0.07, 0.08], 0.7), grisT = toon([0.55, 0.57, 0.60], 0.7);
const blancoT = toon([0.95, 0.95, 0.93], 0.8), rojoT = toon([0.85, 0.12, 0.08], 0.72), cremaT = toon([0.96, 0.90, 0.72], 0.82);
const maderaT = toon([0.42, 0.26, 0.13], 0.65), maderaO = toon([0.28, 0.17, 0.09], 0.65), verdeT = toon([0.15, 0.45, 0.25], 0.7), azulT = toon([0.12, 0.30, 0.70], 0.7);
const rielM = toon([0.76, 0.79, 0.84], 0.6); rielM.side = THREE.DoubleSide;
const rielViejo = toon([0.62, 0.62, 0.60], 0.6); rielViejo.side = THREE.DoubleSide;
const chapaCinta = toon([0.82, 0.85, 0.90], 0.62), bordeCinta = toon([0.50, 0.54, 0.60], 0.7);
const marco = liso([0.10, 0.10, 0.12], 0.5), vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25), metal = liso([0.45, 0.47, 0.5], 0.35);
const interior = toon([0.10, 0.11, 0.16], 0.8), asiento = toon([0.30, 0.32, 0.40], 0.75), cromo = toon([0.82, 0.84, 0.88], 0.62), vidrioL = toon([0.17, 0.27, 0.40], 0.8);
const faro = plano([1.0, 0.93, 0.55]);
const { lienzo, bolaTex, llamaTex, chispaTex, figura, ver, manoMundo } = efectos(L);
const { arbol, HOJA, copas, mecer } = decorado(L, { marco, vidrio, repisa: marco }, 5);
const VERDES = [[0.20, 0.45, 0.14], [0.30, 0.55, 0.18], [0.16, 0.38, 0.12], [0.45, 0.60, 0.16]].map(x => toon(x, 0.62));
const EUCA = [[0.30, 0.42, 0.26], [0.36, 0.48, 0.30], [0.24, 0.36, 0.22]].map(x => toon(x, 0.62));

// ---------- piezas ----------
const meter = (o, g) => { g.add(o); return o; };            // lo que los kits ponen en mundo, al grupo del decorado
function rcaja(s, loc, mat, r, padre) { const m = new THREE.Mesh(new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(r, ...s.map(v => v / 2 - 0.001))), mat);
  m.castShadow = m.receiveShadow = true; m.position.set(...loc); padre.add(m); return m; }
function barra(a, b, r, mat, padre) { const A = V(...a), B = V(...b), d = B.clone().sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
  m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.castShadow = true; padre.add(m); return m; }
const bola = (mat, loc, r, padre, esc = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), mat); m.position.set(...loc); m.scale.set(...esc); m.castShadow = m.receiveShadow = true; padre.add(m); return m; };
/** Ventana en una pared que mira a -y. */
function ventanaY(x, y, z, w, h, padre, cortina = null) {
  caja([w + 0.16, 0.12, h + 0.16], [x, y, z], marco, [0, 0, 0], padre); caja([w, 0.06, h], [x, y - 0.04, z], vidrio, [0, 0, 0], padre);
  caja([0.05, 0.08, h], [x, y - 0.06, z], marco, [0, 0, 0], padre); caja([w, 0.08, 0.05], [x, y - 0.06, z], marco, [0, 0, 0], padre);
  caja([w + 0.3, 0.3, 0.08], [x, y - 0.12, z - h / 2 - 0.1], marco, [0, 0, 0], padre);
  if (cortina) for (const s of [-1, 1]) caja([w * 0.26, 0.04, h], [x + s * w * 0.37, y - 0.09, z], cortina, [0, 0, 0], padre);
}
/** Perfil W del guardarraíl extruido a lo largo de x en [0, largo]; y en [-A, A + gr]; z en [0, H]. */
const PERM = new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1);
function wGeo(largo, H = 0.42, A = 0.05, gr = 0.022) {
  const n = 24, pts = [];
  for (let i = 0; i <= n; i++) { const z = i / n * H; pts.push(new THREE.Vector2(A * Math.cos(4 * PI * z / H), z)); }
  for (let i = n; i >= 0; i--) { const z = i / n * H; pts.push(new THREE.Vector2(A * Math.cos(4 * PI * z / H) + gr, z)); }
  return new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: largo, bevelEnabled: false, curveSegments: 4 }).applyMatrix4(PERM);
}
const riel = (largo, mat, padre, H) => { const m = new THREE.Mesh(wGeo(largo, H), mat); m.castShadow = m.receiveShadow = true; padre.add(m); return m; };
/** Cinta de chapa enrollada: sale desde el origen hacia +y y se enrosca hacia +x. set(f) muestra la fracción f. */
function armarCinta(padre, { h = 0.4, largo = 4.4, n = 56, k0 = 1.1, k1 = 6.5, recto = 0.5, mat = chapaCinta, borde = bordeCinta, lado = -1 } = {}) {
  const g = new THREE.Group(); padre.add(g); const ds = largo / n, segs = [];
  let x = 0, y = 0, th = 0;
  for (let i = 0; i < n; i++) {
    const s = i * ds, kap = s < recto ? 0 : k0 + (k1 - k0) * (s - recto) / (largo - recto), thm = th + kap * ds / 2;
    const seg = new THREE.Group(); seg.position.set(x + lado * Math.sin(thm) * ds / 2, y + Math.cos(thm) * ds / 2, h / 2); seg.rotation.z = -lado * thm; g.add(seg);
    const m = new THREE.Mesh(new THREE.BoxGeometry(h * 0.045, ds * 1.12, h), mat); m.castShadow = true; seg.add(m);
    for (const dz of [-0.17, 0.17]) { const b = new THREE.Mesh(new THREE.BoxGeometry(h * 0.06, ds * 1.12, h * 0.07), borde); b.position.z = dz * h; seg.add(b); }
    segs.push(seg); x += lado * Math.sin(thm) * ds; y += Math.cos(thm) * ds; th += kap * ds;
  }
  return { g, segs, set(f) { const nn = clamp01(f) * n; segs.forEach((s, i) => { s.visible = i < nn; s.scale.y = i < Math.floor(nn) ? 1 : Math.max(nn - i, 0.001); }); } };
}
// texturas pintadas
const chevTex = lienzo(256, 296, q => { q.fillStyle = '#ffc61e'; q.fillRect(0, 0, 256, 296); q.fillStyle = '#181420';
  for (let i = -6; i < 10; i++) { q.beginPath(); q.moveTo(i * 52, 296); q.lineTo(i * 52 + 26, 296); q.lineTo(i * 52 + 26 + 180, 0); q.lineTo(i * 52 + 180, 0); q.fill(); }
  q.strokeStyle = '#181420'; q.lineWidth = 18; q.strokeRect(9, 9, 238, 278); });
const rayasTex = lienzo(512, 64, q => { q.fillStyle = '#ffc61e'; q.fillRect(0, 0, 512, 64); q.fillStyle = '#181420';
  for (let i = -2; i < 22; i++) { q.beginPath(); q.moveTo(i * 30, 64); q.lineTo(i * 30 + 15, 64); q.lineTo(i * 30 + 15 + 64, 0); q.lineTo(i * 30 + 64, 0); q.fill(); } });
const signoTex = (s, col) => lienzo(128, 128, q => { q.font = '700 112px Cartel'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round';
  q.lineWidth = 16; q.strokeStyle = '#181420'; q.strokeText(s, 64, 70); q.fillStyle = col; q.fillText(s, 64, 70); });
const bangTex = signoTex('!', '#ffd23a'), okTex = signoTex('✓', '#59c36a');

/** Cabeza de acero amarilla. Local: x de 0 a 1,6 (la placa de impacto mira a +x), el riel entra por x = 0, la cinta sale por +y. */
function armarCabeza(padre, { etiqueta = false } = {}) {
  const g = new THREE.Group(); padre.add(g);
  const B = (s, p, m, r = [0, 0, 0]) => caja(s, p, m, r, g);
  B([1.5, 0.62, 0.06], [0.75, 0, 0.38], amarT);
  B([1.5, 0.06, 0.8], [0.75, 0.29, 0.75], amarT);
  const frenteM = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(...amar), roughness: 0.55, transparent: true });
  const frente = B([1.5, 0.05, 0.8], [0.75, -0.29, 0.75], frenteM), tapa = B([1.56, 0.66, 0.07], [0.75, 0, 1.18], frenteM);
  for (const x of [0.02, 1.48]) B([0.06, 0.68, 0.86], [x, 0, 0.77], amarT);
  B([0.1, 0.86, 1.02], [1.56, 0, 0.78], negroT);
  const chev = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.9).rotateX(PI / 2).rotateZ(PI / 2), new THREE.MeshBasicMaterial({ map: chevTex })); chev.position.set(1.62, 0, 0.78); g.add(chev);
  const franjaM = new THREE.MeshBasicMaterial({ map: rayasTex, transparent: true });
  const franja = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.15).rotateX(PI / 2), franjaM); franja.position.set(0.75, -0.32, 0.5); g.add(franja);
  const pernos = []; for (const x of [0.15, 1.35]) for (const z of [0.47, 1.05]) { const p = cil(0.025, 0.03, [x, -0.32, z], negroT, 10, g); p.rotation.x = PI / 2; pernos.push(p); }
  const eti = etiqueta ? texto('ET-2000', 0.16, '#181420', { ancho: 1.1, padre: g }) : null; if (eti) { eti.position.set(0.72, -0.325, 0.9); eti.visible = false; }
  // adentro (se ve con la pared de adelante transparente)
  const dentro = new THREE.Group(); g.add(dentro); dentro.visible = false;
  const wIn = riel(0.62, rielM, dentro); wIn.position.set(-0.02, -0.04, 0.55);
  const rodillos = [-0.12, 0.12].map(y => { const r = cil(0.1, 0.6, [0.78, y, 0.76], rojoT, 18, dentro);
    const mk = caja([0.03, 0.03, 0.6], [0.09, 0, 0], amarT, [0, 0, 0], r); return r; });
  const defl = caja([0.06, 0.5, 0.5], [1.02, 0.06, 0.76], grisT, [0, 0, rad(-40)], dentro);
  const plana = caja([0.02, 0.34, 0.4], [0.93, 0.14, 0.76], chapaCinta, [0, 0, 0], dentro);
  const marcas = Array.from({ length: 6 }, () => caja([0.05, 0.03, 0.4], [0, 0, 0.76], negroT, [0, 0, 0], dentro));
  const cinta = armarCinta(g); cinta.g.position.set(0.93, 0.31, 0.56);
  return { g, frente, tapa, frenteM, franjaM, eti, dentro, rodillos, marcas, cinta, pernos,
    set({ f = 0, flujo = 0, rayos = 0 } = {}) {
      cinta.set(f);
      const op = 1 - 0.85 * rayos; frenteM.opacity = op; frenteM.depthWrite = op > 0.95; franjaM.opacity = op; pernos.forEach(p => { p.visible = op > 0.6; });
      if (eti) eti.material.opacity = op;
      dentro.visible = rayos > 0.02;
      rodillos.forEach((r, i) => { r.rotation.z = (i ? -1 : 1) * flujo * 9; });
      marcas.forEach((m, i) => { const u = ((flujo * 2.0 + i / 6) % 1 + 1) % 1;
        if (u < 0.6) { m.position.set(0.05 + 0.85 * u / 0.6, 0.0, 0.76); m.rotation.z = 0; } else { m.position.set(0.93, 0.02 + 0.32 * (u - 0.6) / 0.4, 0.76); m.rotation.z = PI / 2; } });
    } };
}

/** Auto de dibujo, frente hacia -x (largo 4 m en x, ancho 1,9 en y). viejo: guardabarros redondos, estribo, rueda de auxilio. */
function armarAuto({ col, osc, viejo = false, escala = 1, padre, vidrio: conVidrio = false }) {
  const g = new THREE.Group(); padre.add(g); const a = new THREE.Group(); a.scale.setScalar(escala); g.add(a);
  const body = toon(col, 0.72), dark = toon(osc, 0.72);
  const R = (s, p, m, r) => rcaja(s, p, m, r, a), B = (s, p, m, rot = [0, 0, 0]) => caja(s, p, m, rot, a);
  if (viejo) { R([3.9, 1.6, 0.66], [0, 0, 0.78], body, 0.28); R([1.4, 1.5, 0.5], [-1.25, 0, 0.95], body, 0.22); }
  else { R([4.0, 1.9, 0.62], [0, 0, 0.69], body, 0.2); R([4.06, 1.96, 0.16], [0, 0, 0.42], dark, 0.07); for (const s of [-1, 1]) B([3.2, 0.02, 0.07], [0.05, s * 0.955, 0.86], blancoT); }
  for (const x of [-2.06, 2.06]) R([0.18, viejo ? 1.7 : 2.02, 0.18], [x, 0, 0.44], cromo, 0.07);
  for (const s of [-1, 1]) { const f = cil(viejo ? 0.17 : 0.15, 0.06, [viejo ? -1.75 : -2.0, s * 0.62, viejo ? 1.08 : 0.8], faro, 16, a); f.rotation.y = PI / 2; f.castShadow = false;
    const ar = cil(viejo ? 0.2 : 0.18, 0.04, [viejo ? -1.74 : -1.99, s * 0.62, viejo ? 1.08 : 0.8], cromo, 16, a); ar.rotation.y = PI / 2;
    B([0.04, 0.3, 0.14], [2.02, s * 0.6, 0.8], rojoT); }
  B([0.06, viejo ? 0.6 : 0.95, viejo ? 0.5 : 0.24], [viejo ? -1.95 : -2.01, 0, viejo ? 0.88 : 0.76], viejo ? cromo : negroT);
  if (viejo) for (let i = 0; i < 6; i++) B([0.07, 0.03, 0.44], [-1.99, -0.25 + i * 0.1, 0.88], negroT);
  if (!viejo) B([1.2, 1.5, 0.03], [-1.35, 0, 1.01], dark);
  // cabina abierta de costado (se ve adentro), techo, parantes, tablero, asientos, volante
  const zc = viejo ? 1.55 : 1.47;
  R([2.34, viejo ? 1.56 : 1.8, 0.14], [0.4, 0, zc + 0.48], body, viejo ? 0.07 : 0.05);
  for (const s of [-1, 1]) for (const x of [-0.7, 0.4, 1.5]) B([0.1, 0.1, 0.95], [x, s * (viejo ? 0.72 : 0.83), zc], body);
  B([0.08, viejo ? 1.5 : 1.74, 0.95], [1.5, 0, zc], interior);
  B([2.1, 0.03, 0.9], [0.4, viejo ? 0.75 : 0.86, zc], vidrioL);
  B([2.1, viejo ? 1.5 : 1.74, 0.1], [0.4, 0, zc - 0.47], interior);
  B([0.12, viejo ? 1.5 : 1.7, 0.12], [-0.72, 0, zc - 0.44], interior);
  for (const s of [-1, 1]) { B([0.14, 0.6, 0.62], [0.2, s * 0.38, zc - 0.19], viejo ? toon([0.55, 0.34, 0.18], 0.75) : asiento); B([0.1, 0.34, 0.24], [0.22, s * 0.38, zc + 0.23], viejo ? toon([0.55, 0.34, 0.18], 0.75) : asiento); }
  const vol = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 22).rotateY(PI / 2), negroT); vol.position.set(-0.55, -0.36, zc - 0.39); a.add(vol);
  const ws = conVidrio ? B([0.03, viejo ? 1.4 : 1.6, 0.85], [-0.72, 0, zc], new THREE.MeshBasicMaterial({ color: 0xbfe6f7, transparent: true, opacity: 0.45, depthWrite: false })) : null;
  // ruedas
  const ruedas = [];
  for (const x of [-1.25, 1.25]) for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(x, s * (viejo ? 0.82 : 0.92), 0.38); a.add(w);
    const r = cil(0.38, 0.26, [0, 0, 0], negroT, 20, w); r.rotation.x = PI / 2;
    const h = cil(viejo ? 0.24 : 0.19, 0.28, [0, 0, 0], viejo ? cremaT : grisT, 14, w); h.rotation.x = PI / 2;
    caja([0.06, 0.3, 0.42], [0, 0, 0], grisT, [0, 0, 0], w);
    ruedas.push(w);
    if (viejo) { const gb = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.36, 18, 1, false, -PI / 2, PI), dark); gb.position.set(x, s * 0.84, 0.42); gb.castShadow = true; a.add(gb); }
  }
  if (viejo) { for (const s of [-1, 1]) B([2.0, 0.3, 0.05], [0, s * 0.92, 0.36], dark); const aux = cil(0.36, 0.2, [2.1, 0, 0.85], negroT, 18, a); aux.rotation.y = PI / 2; }
  return { g, a, ruedas, ws, girar(v) { ruedas.forEach(w => { w.rotation.y = v; }); } };
}
const mueveFig = (lista, t, t0, x, y, z, { dur = 0.9, abre = 1, sube = 1.4, tam = 0.12 } = {}) => lista.forEach((f, i) => {
  const u = (t - t0 - (i % 3) * 0.03) / dur, a = i * 2.39 + 0.4;
  ver(f, u > 0 && u < 1, x + Math.cos(a) * abre * u, y + Math.sin(a) * abre * 0.6 * u, z + Math.abs(Math.sin(a * 1.3)) * sube * u - 1.8 * u * u, tam * (1 - 0.5 * u), tam * (1 - 0.5 * u), 1 - u * u); });
const polvo = (lista, t, t0, x, y, z, tam = 1.0, dur = 1.1) => lista.forEach((f, i) => {
  const u = (t - t0 - i * 0.04) / dur, a = i * 2.1;
  ver(f, u > 0 && u < 1, x + Math.cos(a) * tam * 0.6 * Math.sqrt(u), y + Math.sin(a) * 0.3 * tam, z + 0.6 * tam * u, tam * (0.4 + 0.8 * u), tam * (0.4 + 0.8 * u), 0.7 * (1 - u)); });
const pasto = (g, n, zonas, z = 0.11) => {
  const hebra = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.014, 0, 0, 0.014, 0, 0, 0, 0, 1], 3));
  const m = new THREE.InstancedMesh(hebra, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n), o3 = new THREE.Object3D(), c3 = new THREE.Color();
  for (let i = 0; i < n; i++) { const [x0, y0, x1, y1] = zonas[i % zonas.length]; o3.position.set(entre(x0, x1), entre(y0, y1), z);
    o3.rotation.set(entre(-0.35, 0.35), entre(-0.35, 0.35), entre(0, 6.28)); o3.scale.set(1, 1, entre(0.12, 0.34)); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix);
    m.setColorAt(i, c3.setRGB(entre(0.20, 0.38), entre(0.50, 0.75), entre(0.05, 0.13))); }
  g.add(m); return m; };
const lomas = (g, X, lista, mat) => lista.forEach(([dx, y, r, h]) => bola(mat, [X + dx, y, -0.5], 1, g, [r, r * 0.7, h]));

// ============================== RUTA (0) ==============================
const gR = en(new THREE.Group()); mundo.add(gR);
caja([160, 8.4, 0.2], [0, 4.4, -0.1], asfalto);
caja([160, 20, 0.2], [0, -9.8, -0.12], pastoM);
caja([160, 1.6, 0.22], [0, 9.4, -0.1], grava);
caja([160, 70, 0.2], [0, 45.2, -0.11], pastoM);
const blancoP = plano([0.93, 0.93, 0.9]), amarilloP = plano([0.95, 0.75, 0.10]);
for (let x = -70; x < 70; x += 5) caja([2.6, 0.14, 0.012], [x, 4.4, 0.006], blancoP);
for (const y of [0.65, 8.2]) caja([160, 0.13, 0.012], [0, y, 0.006], y > 4 ? blancoP : amarilloP);
lomas(gR, 0, [[-40, 85, 28, 14], [-8, 95, 34, 18], [28, 88, 30, 15], [60, 100, 36, 20], [-70, 100, 30, 16]], liso([0.30, 0.50, 0.22], 0.95));
// riel moderno y postes (los postes caen cuando pasa la cabeza)
const rielA = riel(50, rielM, gR); rielA.position.set(-49.7, RY - 0.03, 0.55);
const postesA = Array.from({ length: 17 }, (_, i) => { const px = -1.25 - i * 2.4, p = new THREE.Group(); p.position.set(px, RY + 0.2, 0); gR.add(p);
  caja([0.14, 0.14, 1.06], [0, 0.04, 0.53], grisT, [0, 0, 0], p); caja([0.14, 0.18, 0.34], [0, -0.1, 0.76], negroT, [0, 0, 0], p); p.userData.x = px; return p; });
const cabA = armarCabeza(gR, { etiqueta: true }); cabA.g.position.set(0, RY, 0);
// el auto rojo y el conductor
const auto = armarAuto({ col: [0.82, 0.12, 0.08], osc: [0.52, 0.06, 0.04], padre: gR });
// gomería (chapa) con el portón abierto
{ const X0 = -4.2, YF = 14.8, AN = 6.4, FO = 6, AL = 3.9;
  caja([AN, 0.2, AL], [X0, YF + FO, AL / 2], chapa); for (const s of [-1, 1]) caja([0.2, FO, AL], [X0 + s * AN / 2, YF + FO / 2, AL / 2], chapa);
  caja([AN + 0.8, FO + 0.8, 0.14], [X0, YF + FO / 2, AL + 0.05], liso([0.25, 0.24, 0.22], 0.6), [rad(-3), 0, 0]);
  caja([1.3, 0.2, AL], [X0 - AN / 2 + 0.65, YF, AL / 2], chapa); caja([1.3, 0.2, AL], [X0 + AN / 2 - 0.65, YF, AL / 2], chapa); caja([AN - 2.6, 0.2, 0.9], [X0, YF, AL - 0.45], chapa);
  caja([AN - 2.6, FO - 0.2, 0.02], [X0, YF + FO / 2, 0.01], liso([0.28, 0.27, 0.26], 0.9));
  caja([5.8, 0.08, 1.0], [X0, YF - 0.16, AL + 0.6], blancoT); caja([6.0, 0.06, 1.15], [X0, YF - 0.12, AL + 0.6], rojoT);
  { const t = texto('GOMERÍA', 0.55, '#c0261c', { familia: 'mano', ancho: 5.3 }); t.position.set(X0, YF - 0.22, AL + 0.62); }
  { const t = texto('24 HS', 0.18, '#ffffff', { ancho: 0.9 }); caja([1.0, 0.05, 0.4], [X0 + AN / 2 - 0.65, YF - 0.13, 2.1], azulT); t.position.set(X0 + AN / 2 - 0.65, YF - 0.17, 2.1); }
  // adentro: cubiertas apiladas, compresor, banco y tubo de luz
  for (const [x, y, n] of [[-1.8, 2.2, 6], [-1.1, 3.6, 5], [1.4, 3.2, 7], [2.2, 1.6, 4]]) { let z = 0; for (let i = 0; i < n; i++) { RL.poner('old_tyre', [X0 + x, YF + y, z], entre(0, 6)); z += 0.26; } }
  RL.poner('Barrel_01', [X0 + 0.4, YF + 4.6, 0], 0.4); cil(0.35, 0.9, [X0 - 0.3, YF + 4.8, 0.55], rojoT, 16); cil(0.08, 0.5, [X0 - 0.3, YF + 4.8, 1.2], metal, 8);
  caja([2.2, 0.6, 0.9], [X0 + 0.6, YF + FO - 0.45, 0.45], maderaT); RL.sobre('taller', [X0 + 0.6, YF + FO - 0.45, 0.92], 2.0, 0, { prob: 0.7 });
  const tubo = caja([1.6, 0.25, 0.06], [X0, YF + 3, AL - 0.15], liso([1, 1, 1], 0.3, [1, 1, 0.95], 1.4));
  const luz = new THREE.PointLight(0xffe8c8, 14, 0, 2); luz.position.set(X0, YF + 2.5, AL - 0.5); gR.add(luz);
  // afuera: pilas de cubiertas contra el frente, tambor, matafuego (caja roja) y la cubierta-cartel en un poste
  for (const [x, n] of [[-AN / 2 + 0.4, 5], [AN / 2 - 0.4, 4]]) { let z = 0; for (let i = 0; i < n; i++) { RL.poner('old_tyre', [X0 + x, YF - 0.7, z], entre(0, 6)); z += 0.26; } }
  RL.poner('Barrel_01', [X0 - AN / 2 - 0.7, YF + 0.6, 0], 1.0); RL.poner('wooden_crate_01', [X0 + AN / 2 + 0.8, YF + 0.3, 0], 0.4);
  RL.pared('calle', [X0 - AN / 2, YF - 0.11], [X0 - AN / 2 + 1.3, YF - 0.11], { rot: 0, cada: [0.2, 0.6], prob: 1 });
  meter(C.auto(X0 - 7.0, YF + 2.6, rad(90), [0.80, 0.80, 0.80]), gR);
}
// cubierta pintada en un poste junto a la banquina (el cartel de toda gomería)
{ cil(0.06, 1.6, [4.3, 11.5, 0.8], maderaT, 8); const cu = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.17, 12, 28).rotateX(PI / 2), negroT); cu.position.set(4.3, 11.45, 1.9); cu.castShadow = true; gR.add(cu);
  caja([1.0, 0.04, 0.3], [4.3, 11.3, 1.15], blancoT); const t = texto('GOMERÍA', 0.12, '#c0261c', { ancho: 0.9 }); t.position.set(4.3, 11.27, 1.15); }
// parador (revoque) con toldo, mesas y plantas
{ const X0 = 7.6, YF = 15.2, AN = 7.4, FO = 5, AL = 3.7;
  caja([AN, FO, AL], [X0, YF + FO / 2, AL / 2], revoque); caja([AN + 0.4, FO + 0.4, 0.35], [X0, YF + FO / 2, AL + 0.17], ladrillo); caja([AN + 0.1, FO + 0.1, 0.55], [X0, YF + FO / 2, 0.27], ladrillo);
  ventanaY(X0 - 2.2, YF - 0.01, 1.9, 1.6, 1.3, gR, toon([0.75, 0.30, 0.25], 0.85)); ventanaY(X0 + 2.4, YF - 0.01, 1.9, 1.6, 1.3, gR, toon([0.75, 0.30, 0.25], 0.85));
  caja([1.2, 0.08, 2.4], [X0 + 0.1, YF - 0.04, 1.2], toon([0.20, 0.40, 0.25], 0.7)); caja([1.4, 0.06, 0.12], [X0 + 0.1, YF - 0.06, 2.45], marco);
  for (let i = 0; i < 10; i++) caja([AN / 10, 1.3, 0.06], [X0 - AN / 2 + AN / 20 + i * AN / 10, YF - 0.62, 2.85], i % 2 ? blancoT : rojoT, [rad(-14), 0, 0]);
  caja([5.4, 0.08, 0.7], [X0, YF - 0.06, 3.3], cremaT); { const t = texto('PARADOR', 0.36, '#7a1d14', { ancho: 5.0 }); t.position.set(X0, YF - 0.11, 3.3); }
  RL.poner('outdoor_table_chair_set_01', [X0 - 1.0, YF - 2.3, 0], 0.3); RL.poner('potted_plant_01', [X0 - AN / 2 + 0.4, YF - 0.5, 0], 0); RL.poner('potted_plant_02', [X0 + 1.2, YF - 0.45, 0], 0);
  C.tacho(X0 + 3.4, YF - 1.4, 0);
  RL.pared('calle', [X0 - AN / 2, YF - 0.01], [X0 + AN / 2, YF - 0.01], { rot: 0, cada: [0.8, 2.0], prob: 0.9, libre: [[X0 - 2.2, YF, 1.0], [X0 + 2.4, YF, 1.0], [X0 + 0.1, YF, 0.8]] });
}
// camino de ripio hasta la gomería, alambrado, postes de luz, cartel, árboles y pasto
caja([4.4, 4.4, 0.02], [-4.2, 12.6, 0.012], grava);
for (let x = -40; x < 40; x += 2.6) { if (x > -6.6 && x < -1.8) continue; cil(0.05, 1.3, [x, 12.4, 0.65], maderaT, 8); }
for (const z of [0.5, 0.85, 1.2]) { cable([-40, 12.4, z], [-6.6, 12.4, z], 0.05, 0.006); cable([-1.8, 12.4, z], [40, 12.4, z], 0.05, 0.006); }
for (const x of [-26, 26]) traer('modular_electricity_poles', [x, 13.2, 0], rad(90));
for (const dz of [0, 0.35, 0.7]) cable([-26, 13.2, 8.4 + dz], [26, 13.2, 8.4 + dz], 1.6);
{ const X0 = 15.5, Y0 = 22; for (const dx of [-2, 2]) cil(0.12, 5.2, [X0 + dx, Y0 + 0.2, 2.6], maderaO, 8);
  caja([6.4, 0.2, 3.0], [X0, Y0, 5.4], azulT); caja([6.6, 0.15, 3.2], [X0, Y0 + 0.06, 5.4], blancoT);
  for (const [s, z, h] of [['CINTURÓN', 6.0, 0.62], ['SIEMPRE', 5.0, 0.62]]) { const t = texto(s, h, '#ffffff', { ancho: 5.8 }); t.position.set(X0, Y0 - 0.12, z); } }
// señal de velocidad y el radar (muestra la velocidad del auto)
{ cil(0.04, 2.4, [8.5, 10.8, 1.2], metal, 8); const d = cil(0.36, 0.04, [8.5, 10.76, 2.45], rojoT, 24); d.rotation.x = PI / 2; const d2 = cil(0.28, 0.05, [8.5, 10.74, 2.45], blancoT, 24); d2.rotation.x = PI / 2;
  const t = texto('80', 0.22, '#181420', { ancho: 0.42 }); t.position.set(8.5, 10.7, 2.45); }
const RADX = -6.4, RADY = RY + 1.5;
caja([0.14, 0.14, 2.2], [RADX, RADY + 0.1, 1.1], metal); caja([1.5, 0.14, 1.15], [RADX, RADY, 2.65], negroT); caja([1.6, 0.1, 1.25], [RADX, RADY + 0.03, 2.65], grisT);
{ const t = texto('SU VELOCIDAD', 0.1, '#ffd23a', { ancho: 1.3 }); t.position.set(RADX, RADY - 0.09, 3.1); }
const numeros = Array.from({ length: 9 }, (_, i) => { const v = i * 10, t = texto(String(v), 0.42, v > 40 ? '#ff6a3a' : v > 0 ? '#ffd23a' : '#59c36a', { ancho: 1.2 });
  t.position.set(RADX, RADY - 0.09, 2.55); t.visible = false; return t; });
for (const [x, y, a] of [[-11, 18, 6.5], [-12.5, 24, 7], [12, 19.5, 6], [21, 17, 5.5], [-20, 22, 7], [24, 27, 6.5], [1, 26, 7], [6, 31, 7.5], [-6, 29, 6.5], [-26, 16, 6], [30, 20, 6]]) arbol(x, y, a, VERDES, gR);
pasto(gR, 6500, [[-16, 10.25, -6.5, 14.5], [-1.9, 10.25, 14, 14.8], [-16, -4, 14, -0.2]]);
RL.suelo([-30, 8.7, 30, 10.15], { z: 0.01, hojas: 0.6, papeles: 0.03, piedras: 4 });
RL.suelo([-30, 0.5, 30, 8.4], { hojas: 0.35, papeles: 0.02, piedras: 0.4 });
// chispas, polvo y signos de la ruta
const chispasA = Array.from({ length: 10 }, () => figura(chispaTex, [1, 1, 1], gR));
const polvoA = Array.from({ length: 7 }, () => figura(bolaTex, [0.42, 0.40, 0.38], gR));
const okConductor = figura(okTex, [1, 1, 1], gR), bangJefe = figura(bangTex, [1, 1, 1], gR);
const trozo = armarCinta(gR, { largo: 0.9, n: 14, k0: 2.5, k1: 7 }); trozo.set(1); trozo.g.visible = false;
en(null);

// ============================== RUTA VIEJA (60) ==============================
const gV = en(new THREE.Group()); mundo.add(gV);
caja([160, 7.4, 0.2], [OX, 4.1, -0.1], adoquin);
caja([160, 20, 0.2], [OX, -9.8, -0.12], pastoViejo);
caja([160, 72, 0.2], [OX, 43.8, -0.11], pastoViejo);
caja([160, 1.4, 0.21], [OX, 8.3, -0.1], tierra);
lomas(gV, OX, [[-40, 80, 28, 10], [-5, 95, 36, 13], [30, 85, 30, 11], [60, 98, 36, 14]], liso([0.42, 0.50, 0.24], 0.95));
// baranda vieja: postes de madera, riel más alto y la punta (un tramo que se dobla con el pivote en OX - 4,2)
const rielV = riel(36, rielViejo, gV); rielV.position.set(OX - 40.2, RY2 - 0.03, 0.75);
for (let i = 0; i < 15; i++) { const px = OX - 4.7 - i * 2.5; caja([0.22, 0.22, 1.35], [px, RY2 + 0.2, 0.67], maderaO); caja([0.26, 0.26, 0.06], [px, RY2 + 0.2, 1.36], maderaT); }
const punta = new THREE.Group(); punta.position.set(OX - 4.2, RY2, 0.95); gV.add(punta);
{ const r = riel(4.2, rielViejo, punta); r.position.set(0, -0.03, -0.2); caja([0.07, 0.16, 0.44], [4.2, 0.03, 0], toon([0.45, 0.45, 0.44], 0.7), [0, 0, 0], punta); }
const muescas = [1.4, 2.2, 3.0].map(x => { const m = caja([0.08, 0.14, 0.24], [x, -0.05, 0.08], maderaO, [0, 0, 0], punta); m.visible = false; return m; });
const monticulo = bola(tierra, [OX + 0.05, RY2, 0], 0.6, gV, [1, 0.9, 0.38]); monticulo.visible = false;
const cartelViejo = new THREE.Group(); cartelViejo.position.set(OX - 1.0, RY2 + 2.2, 0); cartelViejo.rotation.z = rad(-8); gV.add(cartelViejo);
for (const dx of [-0.75, 0.75]) caja([0.1, 0.1, 1.9], [dx, 0.05, 0.95], maderaO, [0, 0, 0], cartelViejo);
caja([1.9, 0.08, 0.62], [0, 0, 1.75], tablas, [0, 0, 0], cartelViejo);
{ const t = texto('ANTES DE 1950', 0.2, '#2a1a10', { familia: 'mano', ancho: 1.7, padre: cartelViejo }); t.position.set(0, -0.06, 1.75); }
// prensa para bajar la punta
const prensa = new THREE.Group(); prensa.position.set(OX - 0.8, RY2, 0); gV.add(prensa);
for (const s of [-1, 1]) caja([0.16, 0.16, 2.6], [0, s * 0.55, 1.3], toon([0.22, 0.30, 0.42], 0.7), [0, 0, 0], prensa);
caja([0.3, 1.4, 0.24], [0, 0, 2.6], toon([0.22, 0.30, 0.42], 0.7), [0, 0, 0], prensa);
const piston = cil(0.09, 1, [0, 0, 0], rojoT, 14, prensa);
const palanca = new THREE.Group(); palanca.position.set(-0.1, -0.62, 1.5); prensa.add(palanca);
barra([0, 0, 0], [-0.75, 0, 0], 0.03, negroT, palanca); bola(rojoT, [-0.78, 0, 0], 0.06, palanca);
// almacén de campo con galería, surtidor, molino, tanque, alambrado y postes de telégrafo
{ const X0 = OX - 2.5, YF = 15.5, AN = 10, FO = 6, AL = 4.2;
  caja([AN, FO, AL], [X0, YF + FO / 2, AL / 2], ladrillo); caja([AN + 0.3, FO + 0.3, 0.4], [X0, YF + FO / 2, AL + 0.2], revoque);
  caja([AN + 0.6, 2.4, 0.12], [X0, YF - 1.1, 3.25], chapa, [rad(-6), 0, 0]);
  for (let i = 0; i < 5; i++) cil(0.09, 3.2, [X0 - AN / 2 + 0.3 + i * (AN - 0.6) / 4, YF - 2.1, 1.6], maderaT, 8);
  caja([AN + 0.6, 2.4, 0.12], [X0, YF - 1.1, 0.06], tablas);
  caja([5.6, 0.1, 0.8], [X0, YF - 0.06, 3.75], cremaT); { const t = texto('ALMACÉN Y BAR', 0.4, '#4a1d10', { familia: 'mano', ancho: 5.2 }); t.position.set(X0, YF - 0.12, 3.75); }
  caja([1.3, 0.1, 2.5], [X0, YF - 0.03, 1.25], toon([0.30, 0.20, 0.12], 0.7));
  ventanaY(X0 - 2.8, YF - 0.01, 1.8, 1.4, 1.5, gV, toon([0.85, 0.80, 0.62], 0.85)); ventanaY(X0 + 2.8, YF - 0.01, 1.8, 1.4, 1.5, gV, toon([0.85, 0.80, 0.62], 0.85));
  RL.poner('painted_wooden_bench', [X0 - 2.6, YF - 0.7, 0.12], 0); RL.poner('Barrel_01', [X0 + 4.3, YF - 0.6, 0.12], 0.3); RL.poner('wooden_crate_01', [X0 + 1.7, YF - 0.6, 0.12], 0.2);
  traer('wooden_barrels_01', [X0 - 4.6, YF - 0.4, 0.12], 0.3, 1.1); RL.poner('wooden_bucket_01', [X0 - 1.4, YF - 0.6, 0.12], 0.5);
  RL.pared('calle', [X0 - AN / 2, YF - 0.01], [X0 + AN / 2, YF - 0.01], { rot: 0, cada: [1.0, 2.5], prob: 0.6, libre: [[X0 - 2.8, YF, 1.0], [X0 + 2.8, YF, 1.0], [X0, YF, 0.8]] }); }
{ const sx = OX + 4.6, sy = 13.0; cil(0.3, 1.7, [sx, sy, 0.85], rojoT, 18); cil(0.34, 0.12, [sx, sy, 0.06], negroT, 18); bola(blancoT, [sx, sy, 1.95], 0.26, gV);
  caja([0.3, 0.06, 0.4], [sx, sy - 0.3, 1.2], cremaT); barra([sx + 0.25, sy - 0.1, 1.3], [sx + 0.45, sy - 0.2, 0.4], 0.03, negroT, gV); }
const molino = new THREE.Group(); molino.position.set(OX + 11, 22, 0); gV.add(molino);
{ const hierroT = toon([0.35, 0.33, 0.30], 0.7);
  for (const [dx, dy] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) barra([dx, dy, 0], [dx * 0.2, dy * 0.2, 10], 0.07, hierroT, molino);
  for (const z of [3, 6, 8.5]) { const r = 1.3 * (1 - z / 12.5); for (const [a, b] of [[[-r, -r], [r, -r]], [[r, -r], [r, r]], [[r, r], [-r, r]], [[-r, r], [-r, -r]]]) barra([...a, z], [...b, z], 0.04, hierroT, molino); }
  caja([1.0, 1.0, 0.12], [0, 0, 10], hierroT, [0, 0, 0], molino); barra([0, 0, 10.4], [0, 1.8, 10.4], 0.05, hierroT, molino); caja([0.05, 1.2, 0.9], [0, 2.2, 10.5], toon([0.80, 0.78, 0.72], 0.7), [0, 0, 0], molino); }
const rotor = new THREE.Group(); rotor.position.set(OX + 11, 21.6, 10.4); gV.add(rotor);
for (let i = 0; i < 14; i++) { const p = new THREE.Group(); p.rotation.y = i * 2 * PI / 14; rotor.add(p); caja([0.34, 0.03, 1.5], [0.12, 0, 1.05], toon([0.85, 0.84, 0.80], 0.7), [0, rad(10), 0], p); }
cil(1.9, 1.2, [OX + 15.5, 24, 0.6], chapa, 28);
for (let x = OX - 40; x < OX + 40; x += 2.8) cil(0.06, 1.25, [x, 12.0, 0.62], maderaO, 6);
for (const z of [0.5, 0.85, 1.15]) cable([OX - 40, 12.0, z], [OX + 40, 12.0, z], 0.06, 0.006);
for (const x of [OX - 14, OX + 8, OX + 30]) { cil(0.11, 7, [x, 11.2, 3.5], maderaO, 8); caja([1.6, 0.1, 0.1], [x, 11.2, 6.6], maderaO); for (const dx of [-0.65, 0, 0.65]) cil(0.04, 0.12, [x + dx, 11.2, 6.72], blancoT, 6); }
for (const dx of [-0.65, 0, 0.65]) { cable([OX - 14 + dx, 11.2, 6.75], [OX + 8 + dx, 11.2, 6.75], 0.5, 0.008); cable([OX + 8 + dx, 11.2, 6.75], [OX + 30 + dx, 11.2, 6.75], 0.5, 0.008); }
for (const [x, y, a] of [[OX - 11, 17, 8], [OX - 15, 21, 9], [OX + 6, 25, 8.5], [OX + 19, 18, 8], [OX - 22, 15, 7.5], [OX + 25, 24, 9], [OX - 4, 27, 9]]) arbol(x, y, a, EUCA, gV);
pasto(gV, 5000, [[OX - 18, 9.0, OX + 18, 14.5], [OX - 18, -4, OX + 18, 0.3]]);
RL.suelo([OX - 25, 0.5, OX + 25, 8.9], { hojas: 0.4, papeles: 0, piedras: 1.2 });
// autos viejos
const autoV = armarAuto({ col: [0.25, 0.42, 0.30], osc: [0.15, 0.28, 0.20], viejo: true, padre: gV, vidrio: true });
const autoVuela = armarAuto({ col: [0.25, 0.60, 0.70], osc: [0.15, 0.42, 0.50], viejo: true, padre: gV });
const camioneta = armarAuto({ col: [0.22, 0.35, 0.65], osc: [0.14, 0.22, 0.45], viejo: true, escala: 1.12, padre: gV });
const autito = armarAuto({ col: [0.95, 0.75, 0.20], osc: [0.70, 0.52, 0.10], viejo: true, escala: 0.72, padre: gV });
const vidrios = Array.from({ length: 12 }, () => figura(bolaTex, [0.85, 0.95, 1.1], gV));
const polvoV = Array.from({ length: 7 }, () => figura(bolaTex, [0.50, 0.42, 0.32], gV)), polvoV2 = Array.from({ length: 7 }, () => figura(bolaTex, [0.50, 0.42, 0.32], gV));
const taza = new THREE.Group(); gV.add(taza); cil(0.08, 0.16, [0, 0, 0.08], blancoT, 14, taza); cil(0.07, 0.01, [0, 0, 0.165], toon([0.35, 0.2, 0.1], 0.8), 14, taza);
const vapor = Array.from({ length: 5 }, () => figura(bolaTex, [1.2, 1.2, 1.2], gV));
const serrucho = new THREE.Group(); gV.add(serrucho); caja([0.62, 0.02, 0.13], [-0.31, 0, 0], toon([0.85, 0.87, 0.9], 0.6), [0, 0, 0], serrucho); caja([0.16, 0.05, 0.16], [0.06, 0, 0], maderaT, [0, 0, 0], serrucho);
const bangV = figura(bangTex, [1, 1, 1], gV), okV = figura(okTex, [1, 1, 1], gV), okV2 = figura(okTex, [1, 1, 1], gV), bangMini = figura(bangTex, [1, 1, 1], gV);
en(null);

// ============================== TALLER (120) ==============================
const gW = en(new THREE.Group()); mundo.add(gW);
const FW = 5.5;
caja([8.6, 9, 0.2], [WX, 1, -0.1], liso([0.42, 0.42, 0.40], 0.9));
KI.cuarto(WX, 8, FW, 4.3, ladrillo, liso([0.16, 0.14, 0.12], 0.9));
for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(entre(0.2, 0.5), 18), new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.3, transparent: true, opacity: entre(0.3, 0.6) }));
  m.position.set(WX + entre(-3.5, 3.5), entre(0, 5), 0.004); m.receiveShadow = true; gW.add(m); }
ventanaY(WX - 2.5, FW - 0.01, 2.3, 1.6, 1.3, gW);
{ const pl = lienzo(512, 340, q => { q.fillStyle = '#2f5f9a'; q.fillRect(0, 0, 512, 340); q.strokeStyle = '#d8ecff'; q.lineWidth = 5; q.strokeRect(14, 14, 484, 312);
    q.strokeRect(250, 90, 170, 120); q.beginPath(); q.moveTo(40, 150); q.lineTo(250, 150); q.moveTo(40, 170); q.lineTo(250, 170); q.stroke();
    q.beginPath(); for (let a = 0; a < 14; a += 0.1) { const r = 6 + a * 4; q.lineTo(330 + Math.cos(a) * r, 270 + Math.sin(a) * r * 0.45); } q.stroke();
    q.fillStyle = '#d8ecff'; q.font = '600 30px Cartel'; q.fillText('CABEZA DE ACERO', 40, 60); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2).rotateX(PI / 2), new THREE.MeshBasicMaterial({ map: pl })); m.position.set(WX + 0.9, FW - 0.04, 2.5); gW.add(m);
  caja([1.9, 0.03, 1.3], [WX + 0.9, FW - 0.02, 2.5], maderaO); }
{ caja([1.5, 0.04, 1.0], [WX - 0.6, FW - 0.03, 2.5], toon([0.75, 0.6, 0.4], 0.8));
  for (const [x, l, m] of [[-1.15, 0.5, grisT], [-0.9, 0.35, rojoT], [-0.6, 0.55, grisT], [-0.3, 0.4, azulT], [-0.05, 0.5, grisT]]) caja([0.06, 0.05, l], [WX + x, FW - 0.07, 2.55], m); }
KI.contra('steel_frame_shelves_01', WX - 3.2, FW); KI.contra('steel_frame_shelves_01', WX + 3.2, FW);
for (const x of [-3.0, 3.4]) for (const z of [0.5, 1.15, 1.8]) for (let i = 0; i < 3; i++) caja([0.3, 0.3, 0.3], [WX + x - 0.3 + i * 0.32, FW - 0.4, z + 0.12], [rojoT, azulT, amarT, verdeT][(i + Math.round(z * 3)) % 4]);
RL.poner('Barrel_01', [WX - 3.4, 2.2, 0], 0.4); RL.poner('Barrel_01', [WX - 2.9, 1.3, 0], 1.1); RL.poner('wooden_crate_01', [WX + 3.3, 1.6, 0], 0.3);
RL.poner('power_box_01', [WX - 1.6, FW - 0.2, 1.6], 0, { centro: true }); RL.poner('industrial_wall_lamp', [WX + 2.3, FW - 0.15, 3.3], 0, { centro: true });
for (const x of [-2.4, 2.4]) { RL.techo('hanging_industrial_lamp', [WX + x, 3.4, 3.9]); bola(liso([1, 0.95, 0.8], 0.4, [1, 0.9, 0.7], 2), [WX + x, 3.4, 3.55], 0.08, gW); }
KI.luces(gW, WX, 1.2, 3.0, 12, FW);
const topeBanco = KI.mesa(WX + 0.6, 3.7, 2.8, 0.85, 0.9, KI.madera);
const rielW = riel(2.2, rielM, gW); rielW.position.set(WX - 1.7, 3.6, topeBanco + 0.05);
for (const x of [-1.4, -0.4]) caja([0.12, 0.3, 0.1], [WX + x, 3.6, topeBanco + 0.05], negroT);
const cabW = armarCabeza(gW); cabW.g.scale.setScalar(0.62);
const soplete = new THREE.Group(); gW.add(soplete); { const s = cil(0.03, 0.34, [0, 0, 0], negroT, 10, soplete); s.rotation.y = PI / 2; }
const llamaS = figura(bolaTex, [0.7, 1.1, 2.4], gW);
const chispasW = Array.from({ length: 10 }, () => figura(chispaTex, [1, 1, 1], gW));
RL.suelo([WX - 3.8, 0.5, WX + 3.8, FW - 0.1], { hojas: 0, papeles: 0.05, piedras: 0.6 });
en(null);

// ============================== ESCRITORIO (180) ==============================
const gD = en(new THREE.Group()); mundo.add(gD);
const FD = 4.6;
caja([7.6, 9, 0.2], [DX, 0.6, -0.1], piso);
KI.cuarto(DX, 7, FD, 3.8, revoqueV, plano([0.93, 0.90, 0.84], false));
ventanaY(DX + 1.7, FD - 0.01, 2.0, 1.5, 1.3, gD, toon([0.95, 0.75, 0.25], 0.85));
{ const po = lienzo(256, 360, q => { q.fillStyle = '#f2e6c8'; q.fillRect(0, 0, 256, 360); q.fillStyle = '#d6402e'; q.beginPath(); q.ellipse(128, 200, 100, 46, 0, 0, 7); q.fill();
    q.fillStyle = '#181420'; for (const x of [70, 186]) { q.beginPath(); q.arc(x, 246, 26, 0, 7); q.fill(); } q.fillStyle = '#2f5f9a'; q.font = '700 46px Cartel'; q.textAlign = 'center'; q.fillText('RALLY', 128, 80);
    q.strokeStyle = '#181420'; q.lineWidth = 10; q.strokeRect(5, 5, 246, 350); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.05).rotateX(PI / 2), new THREE.MeshBasicMaterial({ map: po })); m.position.set(DX - 1.0, FD - 0.03, 2.15); gD.add(m); }
RL.cuadro([DX + 0.2, FD - 0.03, 2.45], 0.5, 0.38); RL.poner('wall_clock', [DX - 2.2, FD - 0.05, 2.7], 0, { centro: true });
KI.contra('wooden_bookshelf_worn', DX - 2.9, FD); RL.poner('potted_plant_02', [DX + 3.0, FD - 0.5, 0], 0);
KI.estante(DX + 0.1, FD - 0.2, 1.75, 1.3, 'frascos', [[0.85, 0.2, 0.15], [0.2, 0.45, 0.8], [0.95, 0.75, 0.1], [0.2, 0.6, 0.3]]);
caja([1.5, 2.4, 0.5], [DX + 2.85, 2.6, 0.25], maderaT); caja([1.4, 2.3, 0.18], [DX + 2.85, 2.6, 0.58], toon([0.25, 0.45, 0.80], 0.8)); caja([1.2, 0.5, 0.15], [DX + 2.85, 3.5, 0.72], blancoT);
caja([2.0, 1.3, 0.02], [DX - 0.2, 1.6, 0.011], toon([0.70, 0.25, 0.22], 0.85)); caja([1.7, 1.0, 0.025], [DX - 0.2, 1.6, 0.013], toon([0.90, 0.78, 0.52], 0.85));
const ZM = 0.98;                                       // alto de la tabla del escritorio
caja([2.8, 1.1, 0.06], [DX, 2.95, ZM - 0.03], KI.madera); caja([2.8, 0.05, 0.9], [DX, 2.42, 0.47], toon([0.62, 0.42, 0.24], 0.7)); for (const s of [-1, 1]) caja([0.05, 1.1, 0.9], [DX + s * 1.38, 2.95, 0.47], toon([0.55, 0.36, 0.2], 0.7));
caja([0.3, 0.4, 0.22], [DX + 1.05, 3.25, ZM + 0.11], azulT); caja([0.28, 0.38, 0.06], [DX + 1.05, 3.25, ZM + 0.25], rojoT); caja([0.26, 0.34, 0.05], [DX + 1.07, 3.25, ZM + 0.3], amarT);
{ cil(0.1, 0.03, [DX + 1.2, 3.3, ZM + 0.35], negroT, 14); barra([DX + 1.2, 3.3, ZM + 0.35], [DX + 1.05, 3.35, ZM + 0.75], 0.02, negroT, gD); barra([DX + 1.05, 3.35, ZM + 0.75], [DX + 0.85, 3.3, ZM + 0.8], 0.02, negroT, gD);
  const pant = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.16, 16, 1, true).rotateX(-PI / 2), verdeT); pant.material = toon([0.15, 0.45, 0.25], 0.7); pant.position.set(DX + 0.82, 3.3, ZM + 0.74); gD.add(pant);
  bola(liso([1, 0.95, 0.8], 0.4, [1, 0.9, 0.7], 1.6), [DX + 0.82, 3.3, ZM + 0.68], 0.04, gD); }
const SH = V(DX + 0.25, 2.78, ZM);
caja([0.26, 0.17, 0.2], [SH.x, SH.y, ZM + 0.1], rojoT); caja([0.27, 0.18, 0.03], [SH.x, SH.y, ZM + 0.21], toon([0.65, 0.08, 0.06], 0.7));
{ const h = cil(0.035, 0.02, [SH.x + 0.135, SH.y, ZM + 0.12], negroT, 14); h.rotation.y = PI / 2; caja([0.06, 0.02, 0.04], [SH.x - 0.02, SH.y - 0.09, ZM + 0.12], negroT); }
const lapiz = new THREE.Group(); gD.add(lapiz);
{ const b = cil(0.022, 0.32, [0.2, 0, 0], amarT, 6, lapiz); b.rotation.y = PI / 2; const p = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.06, 6).rotateZ(PI / 2), toon([0.9, 0.78, 0.6], 0.8)); p.position.set(0.01, 0, 0); lapiz.add(p);
  const g2 = cil(0.023, 0.04, [0.38, 0, 0], toon([0.95, 0.55, 0.65], 0.8), 10, lapiz); g2.rotation.y = PI / 2; const f = cil(0.024, 0.02, [0.355, 0, 0], cromo, 10, lapiz); f.rotation.y = PI / 2; }
const viruta = armarCinta(gD, { h: 0.035, largo: 0.5, n: 30, k0: 10, k1: 40, recto: 0.03, mat: toon([0.88, 0.70, 0.45], 0.8), borde: toon([0.75, 0.15, 0.1], 0.7) });
viruta.g.position.set(SH.x + 0.02, SH.y - 0.09, ZM + 0.1); viruta.g.rotation.z = PI;
// maqueta: tablita con pasto, riel, cabeza y autito a escala 0,2
const MQ = V(DX - 1.0, 2.85, ZM);
caja([1.4, 0.5, 0.04], [MQ.x - 0.1, MQ.y, ZM + 0.02], toon([0.30, 0.55, 0.20], 0.8)); caja([1.4, 0.2, 0.045], [MQ.x - 0.1, MQ.y - 0.15, ZM + 0.022], toon([0.35, 0.35, 0.38], 0.8));
const toy = new THREE.Group(); toy.position.set(MQ.x - 0.35, MQ.y + 0.06, ZM + 0.04); toy.scale.setScalar(0.15); gD.add(toy);
const toyRiel = riel(6, rielM, toy); for (let i = 0; i < 3; i++) caja([0.14, 0.14, 1.06], [-1.25 - i * 2.4, 0.24, 0.53], grisT, [0, 0, 0], toy);
const toyCab = armarCabeza(toy); const toyAuto = armarAuto({ col: [0.82, 0.12, 0.08], osc: [0.52, 0.06, 0.04], padre: toy });
RL.suelo([DX - 3.2, -1, DX + 3.2, FD - 0.1], { hojas: 0, papeles: 0.08, piedras: 0 });
KI.luces(gD, DX, 1.0, 3.0, 12, FD);
en(null);
C.listo();

// ============================== personajes ==============================
const P = personaje({ ropa: 'remera', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato' });                 // conductor
caja([0.1, 0.006, 0.95], [0.02, -0.03, 0.62], plano([0.12, 0.12, 0.14]), [0, rad(-36), 0], P.cuerpo);                 // cinturón
const ING = personaje({ ropa: 'mameluco', sombrero: 'pelo_rodete_marron', manos: 'mano', calzado: 'bota' });
const ING2 = personaje({ ropa: 'mameluco', sombrero: 'pelo_rodete_marron', extras: ['anteojos'], manos: 'mano', calzado: 'bota' });
const JEFE = personaje({ ropa: 'gris', sombrero: 'casco', extras: ['bigote'], manos: 'mano', calzado: 'bota' });
const NENE = personaje({ ropa: 'remera', sombrero: 'pelo_marron', manos: 'mano_clara', calzado: 'zapato', escala: 0.6 });
const oculto = { visible: false };
const VOLANTE = [[[-0.27, 1.02], [-0.44, 0.88], [-0.20, 0.98]], [[0.27, 1.02], [0.44, 0.88], [0.20, 0.98]]];
const PULGAR = [VOLANTE[0], POSES.saludo[1]];
const CARGA = [[[-0.27, 1.02], [-0.30, 0.80], [0.02, 0.78]], [[0.27, 1.02], [0.30, 0.80], [0.12, 0.8]]];
const TAZA = [[[-0.27, 1.02], [-0.44, 0.62], [-0.40, 0.24]], [[0.27, 1.02], [0.52, 0.70], [0.42, 0.86]]];
const SACA = [[[-0.27, 1.02], [-0.10, 0.74], [0.18, 0.62]], [[0.27, 1.02], [0.62, 0.82], [0.88, 0.66]]];
const DOS_DEDOS = [POSES.quieto[0], [[0.27, 1.02], [0.62, 1.10], [0.78, 1.30]]];

// ============================== movimiento de la ruta ==============================
const TI1 = chocaT - 0.08, TE1 = 4.9, D1 = 3.1, V0 = 9, TI2 = golpeaT - 0.05, D2 = 3.3;
const KMH = t => t < TI2 ? 80 : t < c[11] ? lerp(80, 63, lin(t, TI2, c[11])) : t < metroT ? lerp(63, 58, lin(t, c[11], metroT)) : 58 * (1 - prog(t, metroT, golpeT));
const TAB = []; { let d = 0; for (let t = TI2; t <= END + 0.02; t += 0.01) { TAB.push(d); d += KMH(t) * 0.01; } const tot = TAB[TAB.length - 1]; for (let i = 0; i < TAB.length; i++) TAB[i] = TAB[i] / tot * D2; }
const d2 = t => t <= TI2 ? 0 : TAB[Math.min(TAB.length - 1, Math.floor((t - TI2) / 0.01))];
const PH1 = t => t < c[2];
const empuje = t => PH1(t) ? (t < TI1 ? 0 : D1 * (1 - (1 - lin(t, TI1, TE1)) ** 2)) : d2(t);
const HXf = t => -empuje(t);
const carX = t => HXf(t) + 3.77 + (PH1(t) ? (t < TI1 ? V0 * (TI1 - t) : 0) : (t < TI2 ? 5.5 * (TI2 - t) : 0));
const kmh = t => PH1(t) ? (t < TI1 ? 80 : 80 * (1 - lin(t, TI1, TE1)) ** 1.1) : KMH(t);
const impacto = t => PH1(t) ? TI1 : TI2;

// ============================== movimiento de la ruta vieja ==============================
const OLD_T0 = choqueT - 0.12;
const oldX = t => t < OLD_T0 ? OX + 2.15 + 4.5 * (OLD_T0 - t) : OX + 2.15 - 1.7 * (1 - (1 - lin(t, OLD_T0, OLD_T0 + 0.45)) ** 2);
const VAN0 = vuelcanT - 0.35, vanX = t => OX + 4.0 - 6.2 * (t - VAN0);
const vanEncima = t => t < VAN0 || t > pero7T + 0.5 ? 0 : win(vanX(t), OX - 4.8, OX + 1.4, 0.8);
const anguloPunta = t => { let a = 0.235 * prog(t, doblanT, abajoT + 0.45) + 0.01 * prog(t, entierranT, pisoT); if (t >= ablandanT) a *= 1 - 0.75 * vanEncima(t); return a; };
const altoRampa = (x, a) => x > OX || x < OX - 4.2 ? 0 : Math.max(0, 1.15 - (x - (OX - 4.2)) * Math.tan(a) - 0.1);
const FLY_UP = subeT - 0.05, FLY_L = FLY_UP + 0.55, FLY_E = aireT + 0.3;
function vuelo(t) {
  const o = { x: 0, y: RY2, z: 0, rx: 0, ry: 0 };
  if (t < FLY_UP) { o.x = OX + 2.2 + 9 * (FLY_UP - t); return o; }
  if (t < FLY_L) { const u = lin(t, FLY_UP, FLY_L); o.x = OX + 2.2 - 6.2 * u; o.z = altoRampa(o.x, 0.235) * 0.9; o.ry = 0.24 * prog(t, FLY_UP, FLY_UP + 0.2); return o; }
  const u = lin(t, FLY_L, FLY_E), e = prog(t, FLY_L, FLY_E), roll = 3 * PI * e;
  o.x = OX - 4.0 - 6.6 * u; o.y = RY2 + 3.4 * e; o.rx = roll; o.ry = 0.24 * (1 - prog(t, FLY_L, FLY_L + 0.6));
  o.z = lerp(1.0, 0, u) + 2.8 * 4 * u * (1 - u) + (1 - Math.cos(roll)) / 2 * 2.05;
  if (t > FLY_E) o.z = 2.05 + 0.06 * Math.exp(-(t - FLY_E) * 6) * Math.abs(Math.sin((t - FLY_E) * 20));
  return o;
}
const MINI0 = pero7T + 0.1, MINI_UP = MINI0 + 0.7, MINI_L = MINI_UP + 0.42;
function mini(t) {
  const o = { x: 0, z: 0, rx: 0, ry: 0 }, sp = 6.2;
  if (t < MINI_UP) { o.x = OX + 1.5 + sp * (MINI_UP - t); return o; }
  if (t < MINI_L) { const u = lin(t, MINI_UP, MINI_L); o.x = OX + 1.5 - 4.6 * u; o.z = altoRampa(o.x, anguloPunta(t)) * 0.7; o.ry = 0.2; return o; }
  const u = lin(t, MINI_L, MINI_L + 0.9);
  o.x = OX - 3.1 - 2.2 * u - 0.5 * lin(t, MINI_L + 0.9, MINI_L + 2.2); o.z = lerp(0.5, 0, u) + 0.8 * 4 * u * (1 - u);
  o.rx = -(0.85 * Math.sin(PI * Math.min(u * 1.2, 1)) + (t > MINI_L + 0.9 ? 0.5 * Math.exp(-(t - MINI_L - 0.9) * 1.2) * Math.abs(Math.sin((t - MINI_L - 0.9) * 5)) : 0));
  o.ry = 0.2 * (1 - u); return o;
}

// ============================== cámara ==============================
const SEG = [];                       // tomas que siguen a la cabeza o al auto: [toma, fx, dpos, dlook]
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const T = (t, fx, d, ld, o = {}) => { const s = S(t, [...d], [...ld], o); SEG.push([s, fx, d, ld]); return s; };
const fxH = t => HXf(t), fxC = t => carX(t);
const JX = OX - 3.4, JY = RY2 - 1.8;                    // el jefe en la ruta vieja
const IX = OX - 2.0, IY = RY2 - 1.5;                    // la ingeniera en la prensa y con el serrucho
k.shots([
  // RUTA: el choque
  T(0, fxH, [13.5, RY - 3.8, 2.4], [3.0, RY + 0.4, 1.0], { des: 0.3 }),
  T(1.7, fxH, [2.4, RY - 4.6, 2.05], [0.3, RY + 0.4, 0.85], { glide: true, des: 0.4 }),
  T(3.3, fxH, [1.8, RY - 1.7, 3.4], [0.0, RY + 1.4, 0.4], { glide: true, des: 0.6 }),
  T(4.6, fxH, [0.9, RY - 1.1, 3.0], [-0.2, RY + 1.6, 0.4], { glide: true, des: 0.7 }),
  T(c[1], fxC, [-0.15, RY - 2.9, 1.7], [-0.2, RY - 0.36, 1.45], { foco: 2.6, des: 0.9 }),
  T(salvaT + 0.4, fxC, [-0.2, RY - 2.4, 1.65], [-0.2, RY - 0.36, 1.5], { glide: true, foco: 2.1, des: 0.9 }),
  T(manejaT - 0.2, fxH, [5.0, RY - 7.6, 2.3], [0.8, RY + 1.2, 1.2], { des: 0.35 }),
  // RUTA VIEJA: la punta roma, el choque, el jefe
  S(c[2], [OX + 4.2, RY2 - 7.2, 2.3], [OX + 0.6, RY2 + 1.4, 1.2], { cut: true, des: 0.35 }),
  S(romasT - 0.1, [OX + 1.9, RY2 - 3.4, 1.7], [OX - 0.4, RY2 + 0.3, 0.95], { glide: true, des: 0.5 }),
  S(metianT - 0.05, [OX + 1.6, RY2 - 3.6, 2.0], [OX + 0.4, RY2, 1.15], { des: 0.6 }),
  S(lanzasT - 0.1, [OX + 2.6, RY2 - 4.8, 4.6], [OX + 0.4, RY2 + 0.3, 0.7], { glide: true, des: 0.45 }),
  S(c[3], [JX + 0.4, JY - 3.8, 2.15], [JX + 0.4, JY + 0.5, 1.9], { des: 0.5 }),
  S(hombrosT - 0.15, [JX + 0.2, JY - 2.9, 2.2], [JX + 0.2, JY + 0.5, 1.95], { glide: true, des: 0.6 }),
  S(barandaT - 0.2, [JX + 1.4, JY - 4.8, 2.25], [JX + 0.6, JY + 2.0, 1.4], { des: 0.4 }),
  // la prensa: doblan y entierran la punta
  S(c[4], [OX - 1.0, RY2 - 5.2, 2.1], [OX - 1.2, RY2, 1.3], { des: 0.4 }),
  S(entierranT - 0.3, [OX + 0.6, RY2 - 4.2, 1.9], [OX - 0.6, RY2 + 0.2, 0.5], { des: 0.6 }),
  S(yaT - 0.1, [IX + 0.2, IY - 3.6, 2.15], [IX + 0.2, IY + 0.4, 1.8], { des: 0.55 }),
  // rampa y vuelo
  S(c[5], [OX + 3.2, RY2 - 2.6, 0.75], [OX - 2.2, RY2, 0.7], { des: 0.5 }),
  S(rampaT - 0.5, [OX + 1.4, RY2 - 1.9, 0.65], [OX - 2.6, RY2, 0.75], { glide: true, des: 0.5 }),
  S(c[6], [OX - 3.0, RY2 - 11.5, 3.0], [OX - 3.0, RY2 + 0.8, 1.9], { des: 0.3 }),
  S(volandoT - 0.25, [OX - 5.0, RY2 - 9.5, 3.4], [OX - 5.0, RY2 + 1.6, 2.6], { glide: true, des: 0.3 }),
  S(vueltasT - 0.1, [OX - 8.0, RY2 - 7.8, 2.9], [OX - 8.2, RY2 + 2.8, 1.6], { glide: true, des: 0.35 }),
  // la ablandan: serrucho, camioneta, autito
  S(c[7], [IX + 0.4, IY - 3.4, 2.0], [IX + 0.2, IY + 1.0, 1.1], { des: 0.5 }),
  S(vuelcanT - 0.15, [OX + 1.2, RY2 - 8.4, 2.4], [OX - 2.2, RY2 + 0.6, 1.0], { des: 0.35 }),
  S(pero7T - 0.08, [OX + 0.6, RY2 - 4.4, 1.3], [OX - 2.6, RY2, 0.8], { glide: true, des: 0.45 }),
  S(chicosT + 0.15, [OX - 1.6, RY2 - 5.6, 1.7], [OX - 3.4, RY2 + 0.2, 0.9], { glide: true, des: 0.45 }),
  // TALLER
  S(c[8], [WX + 1.0, -2.6, 2.1], [WX + 0.8, FW, 1.5], { cut: true, des: 0.45 }),
  S(cabezaT - 0.2, [WX + 0.8, -0.8, 2.0], [WX + 0.6, 3.7, 1.35], { glide: true, des: 0.6 }),
  S(punta8T - 0.1, [WX + 0.1, -0.4, 2.0], [WX + 0.2, 3.7, 1.4], { glide: true, des: 0.6 }),
  // RUTA: segunda pasada y la revelación
  T(c[9], fxH, [5.4, RY - 6.6, 2.25], [2.0, RY + 0.4, 0.95], { cut: true, des: 0.35 }),
  T(empujaT - 0.2, fxH, [2.6, RY - 4.6, 1.95], [0.6, RY + 0.3, 0.85], { glide: true, des: 0.45 }),
  T(baranda9T - 0.15, fxH, [0.4, RY - 4.6, 2.0], [-2.4, RY + 0.4, 0.8], { glide: true, des: 0.45 }),
  T(c[10], fxH, [0.8, RY - 2.7, 1.4], [0.75, RY, 0.8], { foco: 2.7, des: 1.0 }),
  T(chapaT - 0.15, fxH, [0.9, RY - 2.3, 1.3], [0.85, RY + 0.1, 0.78], { glide: true, foco: 2.3, des: 1.0 }),
  T(escupeT - 0.1, fxH, [1.6, RY - 1.5, 3.0], [0.3, RY + 1.2, 0.5], { glide: true, des: 0.9 }),
  T(lejosT - 0.05, fxH, [2.6, RY - 4.6, 4.4], [0.0, RY + 1.4, 0.4], { glide: true, des: 0.4 }),
  // ESCRITORIO
  S(c[11], [DX + 0.15, -0.7, 1.75], [DX + 0.05, 3.4, 1.25], { cut: true, des: 0.5 }),
  S(lapizT - 0.15, [SH.x + 0.05, SH.y - 1.45, ZM + 0.42], [SH.x - 0.05, SH.y + 0.2, ZM + 0.3], { foco: 1.45, des: 1.6 }),
  S(virutaT - 0.3, [SH.x + 0.2, SH.y - 1.05, ZM + 0.5], [SH.x + 0.0, SH.y + 0.1, ZM + 0.45], { glide: true, foco: 1.05, des: 1.8 }),
  S(costado11T - 0.15, [MQ.x - 0.1, MQ.y - 1.3, ZM + 0.5], [MQ.x - 0.12, MQ.y, ZM + 0.1], { glide: true, foco: 1.05, des: 2.0 }),
  // RUTA: frena de a poco, ET-2000, el jefe y el cierre
  T(c[12], fxH, [4.8, RY - 6.0, 2.2], [1.6, RY + 0.5, 1.0], { cut: true, des: 0.35 }),
  S(velocT - 0.35, [RADX + 0.7, RY - 2.6, 2.3], [RADX, RADY, 2.4], { des: 0.6 }),
  T(frenaT - 0.2, fxC, [-0.15, RY - 2.9, 1.7], [-0.2, RY - 0.36, 1.45], { foco: 2.6, des: 0.9 }),
  T(golpeT - 0.3, fxC, [0.4, RY - 3.6, 1.85], [-0.4, RY - 0.2, 1.3], { glide: true, des: 0.7 }),
  T(c[13], fxH, [0.1, RY - 4.2, 2.05], [0.1, RY + 0.2, 1.35], { des: 0.5 }),
  T(primeraT - 0.15, fxH, [0.0, RY - 3.7, 2.0], [0.2, RY + 0.2, 1.2], { glide: true, des: 0.55 }),
  T(c[14], fxH, [0.0, RY - 2.7, 3.3], [-0.4, RY + 1.7, 1.0], { des: 0.5 }),
  T(cinta14T - 0.2, fxH, [4.6, RY - 6.6, 3.1], [1.0, RY + 1.0, 0.8], { des: 0.35 }),
  T(END + 0.5, fxH, [5.4, RY - 7.6, 3.3], [1.2, RY + 1.0, 0.8], { glide: true, des: 0.35 }),
]);

// ---------- carteles (grandes: 3, ninguno antes de 2,5 s) ----------
const grande = (text, from, to, size, html) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px';
  if (html) { o.el.innerHTML = html; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '1000px'; o.el.style.lineHeight = '1.1'; } return o; };
grande('A PROPÓSITO', aceroT - 0.35, c[1] - 0.1, 92);
grande('¡ES UNA RAMPA!', rampaT - 0.55, c[6] - 0.05, 88);
grande('ET-2000', primeraT - 0.2, c[14] - 0.1, 70, 'ET-2000:<br>LA PRIMERA QUE<br>ABSORBÍA EL CHOQUE');
const pt = (x, y, z) => () => mundo.localToWorld(V(x, y, z));
tag({ text: 'Cinturón puesto', en: () => P.punto(0, 1.95), off: [-90, -300], from: salvaT - 0.3, to: c[2] - 0.15 });
tag({ text: 'Jefe de obra', en: () => JEFE.punto(0, 1.95), off: [160, -250], from: jefeT, to: hombrosT - 0.2 });
tag({ text: 'Ingeniera', en: () => ING.punto(0, 1.95), off: [200, -170], from: c[4] + 0.15, to: abajoT });
tag({ text: 'Chapa ondulada', en: () => mundo.localToWorld(V(HXf(NOW) + 0.3, RY - 0.3, 0.8)), off: [150, -330], from: aplastaT - 0.4, to: chapaT + 0.2 });
tag({ text: 'Sale plana', en: () => mundo.localToWorld(V(HXf(NOW) + 0.95, RY + 0.45, 0.76)), off: [150, 280], from: chapaT + 0.35, to: escupeT + 0.1 });
tag({ text: 'Cabeza de acero', en: pt(WX + 0.5, 3.7, topeBanco + 0.6), off: [140, -330], from: cabezaT, to: punta8T - 0.1 });

// ---------- sonidos ----------
sfx(0.0, 'roll', 0.55); sfx(TI1, 'clang', 0.75); sfx(TI1 + 0.03, 'thud', 0.7); sfx(TI1 + 0.3, 'drill', 0.3);
sfx(OLD_T0, 'clang', 0.7); sfx(OLD_T0 + 0.05, 'thud', 0.7); sfx(OLD_T0 + 0.12, 'tap', 0.6);
for (let i = 0; i < 4; i++) sfx(doblanT + i * 0.35, 'tap', 0.35);
sfx(entierranT + 0.05, 'thud', 0.7); sfx(rampaT - 0.6, 'riser_to', 0.6);
sfx(FLY_UP - 0.2, 'roll', 0.6); sfx(FLY_L, 'whoosh', 0.7); sfx(FLY_E, 'thud', 0.8); sfx(FLY_E + 0.04, 'clang', 0.5);
sfx(ablandanT, 'drill', 0.35); sfx(VAN0, 'roll', 0.5); sfx(MINI_L + 0.9, 'thud', 0.6);
sfx(cabezaT - 0.2, 'thud', 0.5); sfx(cabezaT + 0.3, 'hiss', 0.5);
sfx(TI2 - 0.5, 'roll', 0.5); sfx(TI2, 'clang', 0.7); sfx(TI2 + 0.03, 'thud', 0.6); sfx(TI2 + 0.3, 'drill', 0.25);
sfx(aplastaT - 0.02, 'riser_to', 0.8); sfx(aplastaT, 'boom', 0.45);
sfx(lapizT, 'drill', 0.25); sfx(velocT, 'tap', 0.4); sfx(frenaT, 'tap', 0.4);
sfx(llamoT, 'boom', 0.35);
k.destello(TI1, 0.35, '#fff6d8', 0.5); k.sacudir(TI1, 0.1, 0.6); k.sacudir(OLD_T0, 0.08, 0.5); k.sacudir(FLY_E, 0.1, 0.6); k.sacudir(TI2, 0.06, 0.5);

// ============================== línea de tiempo ==============================
const tmp = V(0, 0, 0);
function ruta(t, on) {
  gR.visible = on; if (!on) return;
  mecer(t);
  const hx = HXf(t), d = empuje(t), ti = impacto(t);
  cabA.g.position.set(hx, RY, 0.012 * Math.sin(t * 47) * win(t, ti, ti + 0.6, 0.05));
  rielA.position.x = hx - 49.7;
  const rayos = t >= c[10] - 0.05 && t < c[11] ? win(t, c[10] + 0.05, c[11] - 0.1, 0.35) : 0;
  cabA.set({ f: d / D2, flujo: d, rayos });
  if (cabA.eti) { const s = popIn(t, llamoT - 0.2, END + 2); cabA.eti.visible = t >= c[13] - 0.05 && s > 0.01; cabA.eti.scale.setScalar(Math.max(s, 0.001)); }
  postesA.forEach(p => { const cae = prog(p.userData.x + 0.3 - hx, 0, 0.4); p.rotation.y = -1.35 * cae; p.position.z = -0.05 * cae; });
  // auto
  const cx = carX(t), golpe = t > ti ? Math.exp(-(t - ti) * 3) : 0;
  auto.g.position.set(cx, RY, 0.03 * Math.abs(Math.sin((t - ti) * 18)) * golpe);
  auto.g.rotation.y = t > ti ? -0.04 * golpe * Math.sin((t - ti) * 14) : 0;
  auto.a.scale.x = t > ti ? settle(t, ti, 0.08) : 1;
  auto.girar(cx / 0.38);
  // radar
  const idx = Math.max(0, Math.min(8, Math.round(kmh(t) / 10))); numeros.forEach((n, i) => { n.visible = i === idx; });
  // chispas y polvo del golpe
  mueveFig(chispasA, t, ti, hx + 1.6, RY - 0.1, 0.8, { dur: 0.8, abre: 1.0, tam: 0.16 });
  polvo(polvoA, t, ti + 0.05, hx + 1.4, RY + 0.2, 0.2, 1.2);
  // conductor
  const sentado = (cara, brazos, extra = {}) => P.posar(vivo({ x: cx - 0.2, y: RY - 0.36, escala: 0.66, alto: -0.23 + (extra.alto || 0), cara, brazos, ladeo: extra.ladeo || 0, inclina: extra.inclina || 0 }, t, 0));
  const sacudon = t > ti ? 0.06 * Math.exp(-(t - ti) * 3) * Math.max(0, Math.sin((t - ti) * 9 + 0.3)) : 0;
  let pulgar = 0;
  if (PH1(t)) { pulgar = win(t, salvaT - 0.15, c[2] + 1, 0.2);
    if (t < ti) sentado('normal', VOLANTE); else if (pulgar > 0.02) sentado('feliz', mezclar(VOLANTE, PULGAR, pulgar), { alto: hop(t, salvaT - 0.1, 0.06, 0.3) });
    else sentado('sorpresa', VOLANTE, { alto: sacudon, ladeo: -12 * sacudon / 0.06 * 0.5, inclina: -8 * sacudon / 0.06 * 0.5 }); }
  else { pulgar = win(t, golpeT - 0.35, c[13], 0.2);
    const suave = 6 * win(t, frenaT - 0.3, END + 1, 0.8);
    if (t < ti) sentado('normal', VOLANTE); else if (pulgar > 0.02) sentado('feliz', mezclar(VOLANTE, PULGAR, pulgar));
    else sentado(t > frenaT ? 'neutro' : 'sorpresa', VOLANTE, { alto: sacudon * 0.6, inclina: -suave * (0.5 + 0.5 * Math.sin(t * 2)) }); }
  const cab = mundo.worldToLocal(P.punto(0, 1.64).clone());
  ver(okConductor, pulgar > 0.02, cab.x + 0.45, cab.y - 0.1, cab.z + 0.3, 0.32 * pulgar);
  // jefe (final): mira la cinta y levanta un trozo con dos dedos
  const enFinal = t >= c[14] - 0.05;
  trozo.g.visible = false; bangJefe.visible = false;
  if (enFinal) { const levanta = prog(t, lanza14T - 0.3, lanza14T + 0.2), br = mezclar(POSES.quieto, DOS_DEDOS, levanta);
    JEFE.posar(vivo({ x: hx - 1.6, y: RY + 2.2, cara: t > lanza14T ? 'sorpresa' : 'serio', brazos: br, alto: hop(t, cinta14T - 0.1, 0.08) }, t, 2));
    if (levanta > 0.3) { const h = manoMundo(JEFE, br); trozo.g.visible = true; trozo.g.position.set(h.x + 0.04, h.y - 0.12, h.z - 0.42); trozo.g.rotation.z = PI + 0.3 * Math.sin(t * 2); }
    const cj = mundo.worldToLocal(JEFE.punto(0, 1.64).clone()); const s = popIn(t, cinta14T - 0.3, END + 2); ver(bangJefe, s > 0.01, cj.x - 0.5, cj.y - 0.1, cj.z + 0.35, 0.36 * s); }

  // ingeniera (ET-2000)
  if (t >= c[13] - 0.05 && t < c[14] - 0.05) ING.posar(vivo({ x: hx - 0.55, y: RY - 0.75, cara: 'feliz', brazos: t > primeraT ? mezclar(POSES.senala, ARRIBA, prog(t, primeraT, primeraT + 0.3)) : 'senala', alto: hop(t, primeraT - 0.1, 0.1) }, t, 1));

}

function rutaVieja(t, on) {
  gV.visible = on; if (!on) return;
  mecer(t); rotor.rotation.y = t * 2.2;
  const a = anguloPunta(t); punta.rotation.y = a;
  cartelViejo.visible = t < c[4];
  // auto viejo
  autoV.g.visible = t < c[4];
  const ox = oldX(t); autoV.g.position.set(ox, RY2, t > OLD_T0 ? 0.04 * Math.exp(-(t - OLD_T0) * 5) * Math.abs(Math.sin((t - OLD_T0) * 22)) : 0);
  autoV.g.rotation.y = t > OLD_T0 ? 0.05 * Math.exp(-(t - OLD_T0) * 4) * Math.sin((t - OLD_T0) * 16) : 0;
  autoV.girar(ox / 0.38); if (autoV.ws) autoV.ws.visible = t < OLD_T0 + 0.12;
  mueveFig(vidrios, t, OLD_T0 + 0.12, OX - 0.5, RY2, 1.4, { dur: 1.0, abre: 1.2, tam: 0.1 });
  polvo(polvoV, t, OLD_T0, OX, RY2 - 0.4, 0.2, 1.1);
  // prensa
  const pk = popIn(t, c[4] - 0.4, entierranT + 0.4); prensa.visible = t > c[3] && pk > 0.01; prensa.scale.setScalar(Math.max(pk, 0.001));
  { const xl = 3.4, top = 0.95 + 0.2 - xl * Math.sin(a), len = Math.max(0.05, 2.5 - top); piston.scale.set(1, 1, len); piston.position.set(0, 0, top + len / 2); }
  const mk = popIn(t, entierranT + 0.05, END + 9) * (t > c[4] ? 1 : 0); monticulo.visible = mk > 0.01; monticulo.scale.set(Math.max(mk, 0.001), 0.9 * Math.max(mk, 0.001), 0.38 * Math.max(mk, 0.001));
  polvo(polvoV2, t, entierranT + 0.05, OX, RY2 - 0.3, 0.1, 1.0);
  muescas.forEach((m, i) => { const s = popIn(t, ablandanT + 0.25 + i * 0.3, END + 9); m.visible = s > 0.01 && t > c[7]; m.scale.setScalar(Math.max(s, 0.001)); });
  // auto que vuela
  const v = vuelo(t); autoVuela.g.visible = t > c[6] - 0.6 && t < c[8];
  autoVuela.g.position.set(v.x, v.y, v.z); autoVuela.g.rotation.set(v.rx, v.ry, 0); autoVuela.girar(t < FLY_E ? v.x / 0.38 : t * 14);
  // camioneta
  camioneta.g.visible = t > VAN0 - 0.3 && t < pero7T + 1.2;
  { const x = vanX(t), ov = vanEncima(t); camioneta.g.position.set(x, RY2, altoRampa(x, a) * 0.6 + 0.03 * Math.sin(t * 25) * ov); camioneta.g.rotation.y = 0.5 * a * ov; camioneta.girar(x / 0.42); }
  const m = mini(t); autito.g.visible = t > MINI0 - 0.3 && t < c[8];
  autito.g.position.set(m.x, RY2, m.z); autito.g.rotation.set(m.rx, m.ry, 0); autito.girar(m.x / 0.27);
  ver(okV2, t > menosT && t < pero7T, vanX(t), RY2, 2.6, 0.45 * popIn(t, menosT, pero7T));
  ver(bangMini, t > MINI_L + 0.4 && t < c[8], m.x, RY2, 1.9, 0.4 * popIn(t, MINI_L + 0.4, c[8]));
  // jefe con el café
  taza.visible = false; vapor.forEach(f => { f.visible = false; }); bangV.visible = false;
  if (t >= c[3] - 0.05 && t < c[4]) {
    const enc = win(t, hombrosT - 0.25, barandaT + 0.5, 0.25), br = mezclar(TAZA, ENCOGE, enc);
    JEFE.posar(vivo({ x: JX, y: JY, cara: t < hombrosT - 0.2 ? 'neutro' : t < esT ? 'canchero' : 'feliz', brazos: br, alto: hop(t, esT, 0.06), ladeo: 8 * enc }, t, 2));
    const h = manoMundo(JEFE, br); taza.visible = true; taza.position.set(h.x, h.y - 0.05, h.z - 0.02);
    vapor.forEach((f, i) => { const u = ((t * 0.8 + i / 5) % 1); ver(f, true, h.x + 0.05 * Math.sin(i * 3 + t), h.y - 0.05, h.z + 0.18 + 0.4 * u, 0.06 + 0.1 * u, 0.06 + 0.1 * u, 0.6 * (1 - u)); });
    const cj = mundo.worldToLocal(JEFE.punto(0, 1.64).clone()); const s = popIn(t, esT - 0.05, c[4]); ver(bangV, s > 0.01, cj.x - 0.5, cj.y - 0.1, cj.z + 0.3, 0.36 * s);
  }
  // ingeniera: prensa (c4) y serrucho (c7)
  serrucho.visible = false; okV.visible = false;
  if (t >= c[4] - 0.05 && t < c[5]) {
    const bombea = win(t, doblanT - 0.2, entierranT + 0.1, 0.2), ph = 0.5 + 0.5 * Math.sin(t * 9);
    const br = bombea > 0.05 ? mezclar(mezclar(POSES.quieto, ACERCA, bombea), [ACERCA[0], [[0.27, 1.02], [0.62, 1.0], [0.92, 0.9]]], ph * bombea) : t > yaT ? mezclar(POSES.quieto, ARRIBA, prog(t, yaT, yaT + 0.25)) : 'quieto';
    ING.posar(vivo({ x: IX, y: IY, cara: t > yaT ? 'feliz' : bombea > 0.05 ? 'serio' : 'normal', brazos: br, inclina: 5 * bombea * ph, alto: hop(t, yaT, 0.12) }, t, 1));
    if (bombea > 0.05 || t < yaT) { const h = manoMundo(ING, typeof br === 'string' ? POSES[br] : br), pv = V(OX - 0.9, RY2 - 0.62, 1.5); palanca.rotation.y = clamp01(bombea) > 0.05 ? Math.atan2(h.z - pv.z, pv.x - h.x) : 0; }
    const ci = mundo.worldToLocal(ING.punto(0, 1.64).clone()); const s = popIn(t, yaT, c[5]); ver(okV, s > 0.01, ci.x + 0.5, ci.y - 0.1, ci.z + 0.3, 0.4 * s);
  } else if (t >= c[7] - 0.05 && t < c[8]) {
    const corta = t < vuelcanT - 0.4, ph = Math.sin(t * 15);
    const br = corta ? [POSES.quieto[0], [[0.27, 1.02], [0.6 + 0.12 * ph, 0.7], [0.95 + 0.18 * ph, 0.5]]] : t > MINI_L ? ARRIBA : POSES.jarras;
    ING.posar(vivo({ x: IX + 0.2, y: IY + 0.2, cara: corta ? 'serio' : t > MINI_L ? 'sorpresa' : t > menosT ? 'feliz' : 'normal', brazos: br, inclina: corta ? 8 : 0, alto: hop(t, MINI_L, 0.12) }, t, 1));
    if (corta) { const h = manoMundo(ING, br); serrucho.visible = true; serrucho.position.set(h.x, h.y - 0.02, h.z); serrucho.rotation.set(0, rad(25), 0); }
  }
}

function taller(t, on) {
  gW.visible = on; if (!on) return;
  llamaS.visible = false; soplete.visible = false; chispasW.forEach(f => { f.visible = false; });
  const lleva = t < cabezaT - 0.1, sube = prog(t, inventanT, cabezaT - 0.15);
  let x, y, br;
  if (lleva) { x = lerp(WX + 2.0, WX + 1.5, prog(t, c[8], cabezaT - 0.2)); y = 2.6; br = CARGA; }
  else { const u = prog(t, cabezaT - 0.1, cabezaT + 0.5); x = lerp(WX + 1.6, WX - 0.3, u); y = 2.6; br = u < 1 ? POSES.quieto : ACERCA; }
  const andando = lleva ? prog(t, c[8], cabezaT - 0.2) < 1 : (t > cabezaT - 0.1 && t < cabezaT + 0.5);
  const fase = Math.abs(x - WX) / 0.62;
  const suelda = win(t, cabezaT + 0.6, punta8T + 0.4, 0.15);
  ING2.posar(vivo({ x, y, cara: t > punta8T + 0.3 ? 'feliz' : suelda > 0.1 ? 'serio' : 'normal', brazos: suelda > 0.05 ? ACERCA : br, piernas: andando ? piernasCaminando(fase) : 'quieto', alto: andando ? 0.03 * Math.abs(Math.sin(fase * PI * 2)) : 0 }, t, 1));
  const h = manoMundo(ING2, br);
  if (lleva) { cabW.g.position.set(h.x - 0.62, h.y - 0.25, h.z - 0.55); cabW.g.rotation.z = 0; }
  else { const u = prog(t, cabezaT - 0.1, cabezaT + 0.15); cabW.g.position.set(lerp(h.x - 0.62, WX + 0.5, u), 3.6, lerp(h.z - 0.55, topeBanco + 0.05 - 0.38 * 0.62 + 0.05, u)); }
  cabW.set({});
  if (suelda > 0.02) { const hs = manoMundo(ING2, ACERCA), J = V(WX + 0.5, 3.45, topeBanco + 0.45); soplete.visible = true; soplete.position.set(hs.x + 0.1, hs.y, hs.z);
    ver(llamaS, true, J.x - 0.05, J.y - 0.05, J.z, 0.12 + 0.04 * Math.sin(t * 40), 0.12, 0.9);
    chispasW.forEach((f, i) => { const u = ((t * 2.4 + i / 10) % 1); ver(f, Math.sin(PI * u) * suelda > 0.1, J.x + Math.sin(i * 7.3) * 0.5 * u, J.y - 0.15 * u, J.z + 0.35 * u - 0.7 * u * u, 0.08 * (1 - u) + 0.03); }); }
}

function escritorio(t, on) {
  gD.visible = on; if (!on) return;
  const mete = prog(t, lapizT - 0.4, costado11T + 0.6);
  lapiz.position.set(SH.x + 0.13 + 0.22 * (1 - mete), SH.y, ZM + 0.12); lapiz.rotation.x = t * 10;
  viruta.set(prog(t, entraT - 0.2, c[12] - 0.2));
  NENE.posar(vivo({ x: DX + 0.0, y: 3.55, alto: 0.06, cara: t > virutaT ? (t > costado11T ? 'feliz' : 'sorpresa') : t > lapizT ? 'serio' : 'sonrisa', brazos: SACA, inclina: 3 * Math.sin(t * 7) * (t > lapizT ? 1 : 0) }, t, 1.5));
  const tp = prog(t, virutaT - 0.3, c[12] - 0.15), td = 1.5 * tp;
  toyCab.g.position.set(-td, 0, 0); toyRiel.position.set(-6 + 0.3 - td, -0.03, 0.55); toyCab.set({ f: 0.9 * tp, flujo: td });
  toyAuto.g.position.set(-td + 3.77 + 0.6 * (1 - prog(t, virutaT - 0.9, virutaT - 0.3)), 0, 0); toyAuto.girar(-td * 3);
}

const satBase = L.post.uniforms.uSat.value, ganBase = L.post.uniforms.uGan.value.clone(), ganSepia = new THREE.Vector3(1.14, 1.0, 0.78);
k.run(t => {
  NOW = t;
  [P, ING, ING2, JEFE, NENE].forEach(p => p.posar(oculto));
  const x = camera.position.x;
  const enV = Math.abs(x - OX) < 30;
  L.post.uniforms.uSat.value = enV ? 0.6 : satBase; L.post.uniforms.uGan.value.copy(enV ? ganSepia : ganBase);
  ruta(t, Math.abs(x) < 30); rutaVieja(t, enV); taller(t, Math.abs(x - WX) < 30); escritorio(t, Math.abs(x - DX) < 30);
});
// las tomas que siguen a la cabeza o al auto se ponen al día antes de mover la cámara
const cuadro = window.renderFrame;
window.renderFrame = t => { for (const [s, fx, d, ld] of SEG) { const xx = fx(Math.max(t, s.t)); s.pos[0] = xx + d[0]; s.look[0] = xx + ld[0]; } cuadro(t); };
window.renderFrame(0);
