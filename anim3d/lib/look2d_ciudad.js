// Kit de ciudad con vida (23-dic): fachadas con relieve (marcos, dinteles, alféizares, cornisa, zócalo, balcones con
// baranda y macetas, persianas, aires, escaleras de incendio, caños, rejas, ventanas encendidas), negocios, autos y motos
// estacionados, mobiliario urbano (buzón, señales, carteles de calle, semáforo, bolardos, árboles con cantero) y cables.
// La foto de referencia del usuario: ninguna superficie lisa; lo cotidiano (autos, postes, rejas, macetas) es lo que da vida.
//
//   const C = kitCiudad(L, R);                               // R = await relleno(L, ['calle'])
//   C.fachada({ xp: 6, y0: -10, y1: 30, cara: 1 });           // cuadra de edificios cuya cara mira a -x (vereda derecha)
//   C.autos(6.05 - 1.1, -8, 28, 1);                           // fila de autos estacionados junto a ese cordón
//   ... C.listo();                                            // al final: arma las barandas (instanciadas)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng } from '/lib/kit.js';

// K: escala de mundo de dibujo (personajes de ~2,6 m): puertas, vidrieras, pisos y ventanas más altos que en la realidad.
export function kitCiudad(L, R, semilla = 3, K = 1.25) {
  const { caja, cil, liso, toon, plano, texto, traer } = L;
  const azar = rng(semilla), entre = (a, b) => a + (b - a) * azar(), de = l => l[Math.floor(azar() * l.length)], si = p => azar() < p;
  const rad = g => g * Math.PI / 180;
  const marco = liso([0.12, 0.11, 0.11], 0.5), hierro = liso([0.06, 0.06, 0.07], 0.45), caño = liso([0.30, 0.31, 0.32], 0.4);
  const vidrio = liso([0.05, 0.07, 0.10], 0.06, [0.35, 0.50, 0.70], 0.22), luz = liso([0.9, 0.75, 0.45], 0.4, [1.0, 0.78, 0.42], 1.1);
  const MOLD = [[0.92, 0.88, 0.80], [0.85, 0.82, 0.76], [0.70, 0.66, 0.60]].map(c => liso(c, 0.8));
  const PERS = [[0.20, 0.45, 0.30], [0.55, 0.30, 0.18], [0.25, 0.35, 0.60], [0.85, 0.85, 0.80], [0.70, 0.20, 0.15]].map(c => toon(c, 0.75));
  const CORT = [[0.85, 0.80, 0.65], [0.75, 0.30, 0.25], [0.45, 0.60, 0.80], [0.90, 0.90, 0.88], [0.80, 0.65, 0.30]].map(c => toon(c, 0.85));
  const VIVOS = [[0.85, 0.15, 0.12], [0.12, 0.40, 0.80], [0.95, 0.75, 0.10], [0.15, 0.60, 0.30], [0.90, 0.45, 0.10], [0.60, 0.20, 0.55], [0.95, 0.95, 0.92]].map(c => toon(c, 0.7));
  const HOJAS = [[0.25, 0.55, 0.15], [0.35, 0.62, 0.20], [0.20, 0.45, 0.12]].map(c => toon(c, 0.7)), FLOR = [[0.95, 0.2, 0.3], [0.98, 0.85, 0.2], [0.95, 0.5, 0.75]].map(c => toon(c, 0.85));
  const maceta = toon([0.62, 0.30, 0.16], 0.7);
  // barras de barandas y rejas: muchísimas -> una sola malla instanciada al final
  const barras = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const barra = (x, y, z, alto, grosor = 0.025) => barras.push([x, y, z, alto, grosor]);
  // en coordenadas de "fachada": u = a lo largo de la pared, s = cuánto sale de la pared (hacia la calle), z = altura
  const P = (f, u, s) => f.cara === 0 ? [u, f.yp - s] : [f.xp - f.cara * s, u];                   // cara 0: pared que mira a -y
  const rotF = f => f.cara === 0 ? 0 : rad(f.cara * -90);
  const cajaF = (f, du, ds, dz, u, s, z, mat) => { const [x, y] = P(f, u, s); return caja(f.cara === 0 ? [du, ds, dz] : [ds, du, dz], [x, y, z], mat); };
  function maceta1(f, u, s, z) { const [x, y] = P(f, u, s); cil(0.09, 0.16, [x, y, z + 0.08], maceta, 10);
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(entre(0.12, 0.18), 1), de(HOJAS)); b.position.set(x, y, z + 0.25); b.castShadow = true; L.mundo.add(b);
    if (si(0.5)) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), de(FLOR)); fl.position.set(x + 0.05, y + 0.03, z + 0.36); L.mundo.add(fl); } }

  /** Ventana con relieve y una vida al azar (balcón, persianas, cortinas, macetero, aire, luz prendida, reja). */
  function ventana(f, u, z, w, h, { planta = false } = {}) {
    const mold = f.mold;
    cajaF(f, w + 0.36, 0.14, 0.18, u, 0.07, z + h / 2 + 0.13, mold);                                  // dintel
    cajaF(f, w + 0.26, 0.2, 0.07, u, 0.1, z - h / 2 - 0.05, mold);                                    // alféizar
    for (const s of [-1, 1]) cajaF(f, 0.1, 0.09, h, u + s * (w / 2 + 0.05), 0.045, z, mold);          // jambas
    const prendida = si(planta ? 0.05 : 0.14);
    cajaF(f, w, 0.04, h, u, 0.02, z, prendida ? luz : vidrio);
    cajaF(f, 0.05, 0.06, h, u, 0.04, z, marco); cajaF(f, w, 0.06, 0.05, u, 0.04, z + h * 0.15, marco);
    if (si(0.55)) { const c = de(CORT); for (const s of [-1, 1]) cajaF(f, w * entre(0.2, 0.35), 0.045, h * 0.92, u + s * w * 0.33, 0.03, z, c); }
    if (planta) { for (let i = 0; i <= 6; i++) { const [x, y] = P(f, u - w / 2 + i * w / 6, 0.12); barra(x, y, z - h / 2, h); }        // reja
      for (const dz of [-h / 2, 0, h / 2]) cajaF(f, w, 0.03, 0.03, u, 0.12, z + dz, hierro); return; }
    const r = azar();
    if (r < 0.28) {                                                                                    // balcón con baranda y macetas
      const bw = w + 0.7, bs = 0.55, zb = z - h / 2 - 0.12;
      cajaF(f, bw, bs, 0.1, u, bs / 2, zb, f.mold);
      for (let i = 0; i <= Math.round(bw / 0.13); i++) { const [x, y] = P(f, u - bw / 2 + i * bw / Math.round(bw / 0.13), bs - 0.03); barra(x, y, zb + 0.05, 0.9 * K); }
      for (const s of [-1, 1]) for (let i = 1; i < 4; i++) { const [x, y] = P(f, u + s * bw / 2, i * bs / 4); barra(x, y, zb + 0.05, 0.9 * K); }
      cajaF(f, bw, 0.05, 0.04, u, bs - 0.03, zb + 0.95 * K, hierro);
      for (let i = 0; i < 1 + Math.floor(azar() * 3); i++) maceta1(f, u + entre(-bw / 2 + 0.2, bw / 2 - 0.2), entre(0.15, bs - 0.15), zb + 0.05);
      if (si(0.3)) { const [x, y] = P(f, u + entre(-0.3, 0.3), 0.3); caja([0.45, 0.45, 0.04], [x, y, zb + 0.55], de(VIVOS)); }   // ropa / toalla colgada
    } else if (r < 0.5) {                                                                              // persianas abiertas a los costados
      const c = de(PERS); for (const s of [-1, 1]) { cajaF(f, w * 0.5, 0.05, h, u + s * (w * 0.75 + 0.1), 0.05, z, c);
        for (let i = 1; i < 8; i++) cajaF(f, w * 0.48, 0.065, 0.015, u + s * (w * 0.75 + 0.1), 0.05, z - h / 2 + i * h / 8, marco); }
    } else if (r < 0.65) {                                                                             // macetero con flores
      cajaF(f, w + 0.1, 0.25, 0.22, u, 0.22, z - h / 2 - 0.05, maceta);
      for (let i = 0; i < 6; i++) { const [x, y] = P(f, u - w / 2 + 0.1 + i * (w - 0.2) / 5, 0.22);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), i % 2 ? de(FLOR) : de(HOJAS)); b.position.set(x, y, z - h / 2 + 0.12); L.mundo.add(b); }
    } else if (r < 0.78 && R) { const [x, y] = P(f, u, 0.3); R.poner('exterior_aircon_unit', [x, y, z - h / 2 - 0.55], rotF(f)); }   // aire acondicionado
    if (si(0.12)) { const [x, y] = P(f, u, 0.02); const t = plano([0.95, 0.95, 0.92]); caja(f.cara === 0 ? [0.32, 0.02, 0.22] : [0.02, 0.32, 0.22], [x, y, z + 0.1], t); }  // cartel "se alquila"
  }

  /** Escalera de incendio de hierro en la columna u: descansos de listones con baranda (pasamanos, travesaño y barrotes),
   *  tramos de escalera con zancas y escalones entre un piso y el de abajo, y la escalera rebatible colgando del último. */
  function escaleraIncendio(f, u, zs, ancho = 2.4) {
    const prof = 0.9, run = ancho - 0.7, eje0 = f.cara === 0;
    const largo = (du, ds, dz) => eje0 ? [du, ds, dz] : [ds, du, dz];
    zs.forEach((z, k) => {
      for (let i = 0; i < 6; i++) cajaF(f, ancho, 0.11, 0.035, u, 0.1 + i * 0.15, z, hierro);              // listones del descanso
      for (const s of [0.04, prof]) cajaF(f, ancho, 0.04, 0.07, u, s, z, hierro);                              // marco
      for (const dz of [0.5, 1.0]) cajaF(f, ancho + 0.04, 0.035, 0.035, u, prof, z + dz, hierro);            // pasamanos y travesaño
      for (const s of [-1, 1]) for (const dz of [0.5, 1.0]) cajaF(f, 0.035, prof, 0.035, u + s * ancho / 2, prof / 2, z + dz, hierro);
      for (let i = 0; i <= Math.round(ancho / 0.16); i++) { const [x, y] = P(f, u - ancho / 2 + i * ancho / Math.round(ancho / 0.16), prof); barra(x, y, z, 1.0, 0.018); }
      for (const s of [-1, 1]) for (let i = 1; i < 6; i++) { const [x, y] = P(f, u + s * ancho / 2, i * prof / 6); barra(x, y, z, 1.0, 0.018); }
      if (k === 0) {                                                                                             // escalera rebatible
        for (const s of [-1, 1]) cajaF(f, 0.04, 0.04, 2.2, u - ancho / 2 + 0.45 + s * 0.22, 0.55, z - 1.1, hierro);
        for (let i = 1; i < 8; i++) cajaF(f, 0.44, 0.03, 0.03, u - ancho / 2 + 0.45, 0.55, z - i * 0.28, hierro);
        return;
      }
      const H = z - zs[k - 1], ang = Math.atan2(H, run), len = Math.hypot(H, run), uc = u + 0.05, zc = z - H / 2;
      const rot = eje0 ? [0, -ang, 0] : [ang, 0, 0];
      for (const s of [0.28, 0.72]) { const [x, y] = P(f, uc, s); caja(largo(len, 0.04, 0.14), [x, y, zc], hierro, rot); }   // zancas
      const n = Math.round(H / 0.24);
      for (let i = 1; i < n; i++) { const t = i / n, [x, y] = P(f, uc - run / 2 + run * t, 0.5); caja(largo(0.22, 0.44, 0.03), [x, y, zc - H / 2 + H * t], hierro); }
      const [x, y] = P(f, uc, 0.28); caja(largo(len, 0.03, 0.03), [x, y, zc + 0.9], hierro, rot);           // pasamanos del tramo
    });
  }

  /** Planta baja: negocio (vidriera, toldo, cartel), entrada de edificio (puerta con escalón, faroles) o portón. */
  const NEGOCIOS = ['FARMACIA', 'KIOSCO', 'PANADERÍA', 'FERRETERÍA', 'PIZZERÍA', 'LIBRERÍA', 'BAZAR', 'CAFÉ', 'VERDULERÍA', 'PELUQUERÍA', 'ALMACÉN', 'LAVADERO'];
  function plantaBaja(f, u0, u1) {
    const hayPorton = R && R.ids.includes('rollershutter_door');           // se carga con relleno(L, ['calle', ...])
    const L2 = u1 - u0, tipo = L2 > 4.5 && hayPorton ? de(['negocio', 'negocio', 'entrada', 'porton']) : de(['negocio', 'entrada']), u = (u0 + u1) / 2;
    if (tipo === 'negocio') {
      const w = Math.min(L2 - 0.8, 4.2), col = de(VIVOS), nombre = de(NEGOCIOS);
      cajaF(f, w, 0.06, 2.3 * K, u, 0.03, 0.2 + 1.15 * K, vidrio); cajaF(f, w + 0.2, 0.12, 0.12, u, 0.06, 0.2 + 2.35 * K, marco);
      for (const s of [-1, 1]) cajaF(f, 0.12, 0.12, 2.5 * K, u + s * (w / 2 + 0.06), 0.06, 1.25 * K, marco);
      const tol = cajaF(f, w + 0.3, 1.1 * K, 0.06, u, 0.55 * K, 2.85 * K, col);                                     // toldo inclinado
      if (f.cara === 0) tol.rotation.x = rad(18); else tol.rotation.y = rad(f.cara * -18);
      for (let i = 0; i < Math.round(w / 0.5); i++) cajaF(f, 0.25, 0.02, 0.18, u - w / 2 + 0.25 + i * 0.5, 1.08 * K, 2.62 * K, i % 2 ? col : MOLD[0]);   // flecos
      cajaF(f, w * 0.9, 0.1, 0.6, u, 0.05, 3.45 * K, MOLD[0]);
      const t = texto(nombre, 0.34, '#1e1428', { ancho: w * 0.8 }); const [x, y] = P(f, u, 0.12); t.position.set(x, y, 3.45 * K); t.rotation.z = rotF(f);
      for (let i = 0; i < Math.round(w / 0.45); i++) { const [a, b] = P(f, u - w / 2 + 0.25 + i * 0.45, 0.25); caja([0.3, 0.3, 0.36], [a, b, 0.6 + (i % 3) * 0.45], de(VIVOS)); }
      if (R && si(0.5)) { const [a, b] = P(f, u + w / 2 - 0.4, 0.9); R.poner(de(['standing_chalkboard_01', 'plastic_crate_01', 'potted_plant_02']), [a, b, f.z], rotF(f)); }
    } else if (tipo === 'entrada') {
      cajaF(f, 1.5, 0.08, 2.4 * K, u, 0.04, 1.2 * K + f.z, toon([0.30, 0.18, 0.10], 0.7)); cajaF(f, 1.9, 0.14, 0.25, u, 0.07, 2.55 * K + f.z, f.mold);
      cajaF(f, 1.8, 0.5, 0.15, u, 0.25, f.z + 0.075, MOLD[2]);                                          // escalón
      if (R) for (const s of [-1, 1]) { const [x, y] = P(f, u + s * 1.05, 0.12); R.poner('industrial_wall_lamp', [x, y, 2.3 * K + f.z], rotF(f), { centro: true }); }
      for (const s of [-1, 1]) ventana(f, u + s * (L2 / 2 - 0.9), 1.5 * K + f.z, 1.0 * K, 1.3 * K, { planta: true });
      const [x, y] = P(f, u + 0.85, 0.03); caja(f.cara === 0 ? [0.18, 0.02, 0.12] : [0.02, 0.18, 0.12], [x, y, 1.6 + f.z], toon([0.15, 0.25, 0.6], 0.7));   // número
    } else {
      const [x, y] = P(f, u, 0.3); traer('rollershutter_door', [x, y, f.z], rotF(f), K);
    }
    if (si(0.6)) { const c = de(VIVOS), [x, y] = P(f, u0 + entre(0.3, 0.8), 0.02); caja(f.cara === 0 ? [0.5, 0.02, 0.7] : [0.02, 0.5, 0.7], [x, y, 1.6 * K], c); }   // afiche
  }

  /** Cuadra de edificios. Pared en x = xp (cara 1 mira a -x, -1 a +x) o en y = yp (cara 0, mira a -y). u de u0 a u1. */
  // propio: [[u0, u1]] tramos donde el episodio pone su planta baja (un kiosco, una entrada especial): ahí no se genera otra.
  function fachada({ xp = 0, yp = 0, cara = 1, u0, u1, z = 0.15, mats, alto = [11, 24], ancho = [6.5, 10], fondo = 8, incendio = 0.35, propio = [] }) {
    let u = u0;
    while (u < u1 - 2) {
      const w = Math.min(entre(...ancho), u1 - u), h = entre(...alto), m = de(mats), mold = de(MOLD);
      const f = { xp, yp, cara, z, mold }, uc = u + w / 2;
      const [cx, cy] = P(f, uc, -fondo / 2); caja(cara === 0 ? [w, fondo, h] : [fondo, w, h], [cx, cy, h / 2], m);
      cajaF(f, w, 0.12, 0.9 * K, uc, 0.06, z + 0.45 * K, MOLD[2]);                                              // zócalo
      cajaF(f, w + 0.1, 0.45, 0.3, uc, 0.2, h - 0.25, mold); cajaF(f, w + 0.2, 0.6, 0.12, uc, 0.28, h - 0.06, mold);   // cornisa
      for (let zz = 4.6; zz < h - 1.5; zz += 3.1 * K) cajaF(f, w, 0.08, 0.1, uc, 0.04, zz, mold);              // impostas entre pisos
      if (!propio.some(([a, b]) => u < b && u + w > a)) plantaBaja(f, u, u + w);
      const cols = Math.max(1, Math.floor((w - 0.8) / (1.9 * K))), paso = (w - 0.4) / cols, wv = Math.min(1.3 * K, paso - 0.6);
      const pisos = []; for (let zz = 4.6 + 1.9 * K; zz < h - 1.6; zz += 3.1 * K) pisos.push(zz);
      for (const zz of pisos) for (let c = 0; c < cols; c++) ventana(f, u + 0.2 + paso * (c + 0.5), zz, wv, 1.6 * K);
      if (h > 11 && cols >= 2 && si(incendio)) escaleraIncendio(f, u + 0.2 + paso * 0.5 + paso / 2, pisos.slice(0, -1).map(zz => zz - 0.9 * K + 0.15), Math.min(2.6, paso * 1.6));
      const [px, py] = P(f, u + 0.12, 0.1); cil(0.055, h - 0.3, [px, py, (h - 0.3) / 2], caño, 8);       // caño de desagüe
      u += w + (si(0.25) ? entre(0, 0.3) : 0);
    }
  }

  /** Auto a escala real (~4,2 m), estacionado: x, y del centro; rot 0 = el frente hacia -y. La carrocería es la silueta
   *  de costado extruida (capó bajo, parabrisas inclinado, techo, luneta, baúl, pasaruedas) con bordes redondeados. */
  const COLAUTO = [[0.62, 0.06, 0.05], [0.80, 0.80, 0.80], [0.07, 0.08, 0.09], [0.10, 0.22, 0.52], [0.42, 0.44, 0.47], [0.85, 0.66, 0.15], [0.14, 0.34, 0.22], [0.92, 0.92, 0.90]];
  const goma = liso([0.04, 0.04, 0.045], 0.85), llantaM = liso([0.62, 0.64, 0.68], 0.3), cromo = liso([0.75, 0.77, 0.80], 0.25), negroP = liso([0.05, 0.05, 0.055], 0.6);
  const vidrioA = liso([0.04, 0.06, 0.09], 0.06), farol = liso([0.95, 0.95, 0.9], 0.15, [1, 0.97, 0.85], 0.3), freno = liso([0.55, 0.04, 0.03], 0.2, [0.6, 0.03, 0.02], 0.25);
  const RUEDA_X = 1.33, RUEDA_R = 0.33, ANCHO = 1.62;
  const siluetaAuto = (() => {                                       // (x = largo, y = alto), frente en -x
    const s = new THREE.Shape(); s.moveTo(-2.12, 0.32);
    s.lineTo(-2.17, 0.52); s.quadraticCurveTo(-2.18, 0.76, -1.98, 0.80); s.lineTo(-0.88, 0.92);
    s.quadraticCurveTo(-0.62, 1.12, -0.32, 1.38); s.quadraticCurveTo(-0.22, 1.45, 0.05, 1.46); s.lineTo(0.95, 1.45);
    s.quadraticCurveTo(1.15, 1.44, 1.3, 1.30); s.lineTo(1.72, 1.00); s.lineTo(2.08, 0.96); s.quadraticCurveTo(2.18, 0.92, 2.17, 0.70); s.lineTo(2.14, 0.32);
    for (const cx of [RUEDA_X, -RUEDA_X]) { s.lineTo(cx + 0.44, 0.32); s.absarc(cx, 0.34, 0.44, 0, Math.PI, false); }
    s.lineTo(-2.12, 0.32); return s;
  })();
  const geoAuto = new THREE.ExtrudeGeometry(siluetaAuto, { depth: ANCHO, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.07, bevelSegments: 4, curveSegments: 20 })
    .translate(0, 0, -ANCHO / 2).rotateX(Math.PI / 2).rotateZ(Math.PI / 2);
  // ventanillas de costado (delantera y trasera, separadas por el parante) y parabrisas / luneta
  const poli = pts => { const s = new THREE.Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach(p => s.lineTo(...p)); return s; };
  const ventCostado = [poli([[-0.80, 0.97], [-0.36, 1.33], [0.08, 1.38], [0.08, 0.97]]), poli([[0.18, 0.97], [0.18, 1.38], [0.92, 1.37], [1.22, 1.24], [1.58, 0.99]])]
    .map(sh => new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }).rotateX(Math.PI / 2).rotateZ(Math.PI / 2));
  function auto(x, y, rot = 0, color = null) {
    const g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.z = rot; g.scale.setScalar(1 + (K - 1) * 0.6); L.mundo.add(g);
    const pintura = liso(color || de(COLAUTO), 0.28);
    const add = (geo, mat, p = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    add(geoAuto, pintura);
    const media = ANCHO / 2 + 0.085;
    for (const s of [-1, 1]) for (const v of ventCostado) add(v, vidrioA, [s * media + (s > 0 ? 0.01 : -0.01), 0, 0]);
    const vidrioInclinado = (a, b) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = add(new THREE.BoxGeometry(ANCHO - 0.1, len, 0.02), vidrioA, [0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.035]);
      m.rotation.x = Math.atan2(b[1] - a[1], b[0] - a[0]); return m; };
    vidrioInclinado([-0.86, 0.94], [-0.30, 1.38]); vidrioInclinado([1.32, 1.28], [1.70, 1.01]);
    for (const s of [-1, 1]) {
      add(new THREE.BoxGeometry(0.012, 0.012, 0.52), negroP, [s * (media + 0.002), 0.12, 0.62]);                    // línea de puertas
      add(new THREE.BoxGeometry(0.012, 0.012, 0.5), negroP, [s * (media + 0.002), 1.15, 0.64]);
      add(new THREE.BoxGeometry(0.03, 0.14, 0.03), cromo, [s * (media + 0.012), -0.1, 0.82]);                      // manijas
      add(new THREE.BoxGeometry(0.03, 0.14, 0.03), cromo, [s * (media + 0.012), 0.95, 0.82]);
      add(new RoundedBoxGeometry(0.16, 0.1, 0.1, 2, 0.03), pintura, [s * (media + 0.06), -0.72, 1.0]);              // espejos
      add(new RoundedBoxGeometry(0.34, 0.06, 0.14, 2, 0.025), farol, [s * 0.55, -2.2, 0.66]);                     // faros
      add(new RoundedBoxGeometry(0.3, 0.06, 0.13, 2, 0.025), freno, [s * 0.58, 2.2, 0.74]);                       // luces de atrás
      for (const sy of [-1, 1]) {                                                                                  // ruedas: cubierta, llanta y centro
        const w = add(new THREE.CylinderGeometry(RUEDA_R, RUEDA_R, 0.22, 24).rotateZ(Math.PI / 2), goma, [s * 0.74, sy * RUEDA_X, RUEDA_R]);
        add(new THREE.CylinderGeometry(0.19, 0.19, 0.225, 16).rotateZ(Math.PI / 2), llantaM, [s * 0.745, sy * RUEDA_X, RUEDA_R]);
        add(new THREE.CylinderGeometry(0.06, 0.06, 0.23, 10).rotateZ(Math.PI / 2), negroP, [s * 0.75, sy * RUEDA_X, RUEDA_R]); }
    }
    for (const sy of [-1, 1]) add(new RoundedBoxGeometry(ANCHO + 0.16, 0.16, 0.18, 3, 0.07), negroP, [0, sy * 2.17, 0.42]);   // paragolpes
    add(new THREE.BoxGeometry(0.9, 0.04, 0.16), negroP, [0, -2.24, 0.6]);                                           // parrilla
    add(new THREE.BoxGeometry(0.5, 0.03, 0.13), plano([0.95, 0.95, 0.95]), [0, -2.27, 0.42]);                      // patente
    add(new THREE.BoxGeometry(0.5, 0.03, 0.13), plano([0.95, 0.95, 0.95]), [0, 2.27, 0.5]);
    return g;
  }
  /** Fila de autos estacionados sobre la línea x = xc (paralelos al cordón), con huecos al azar. libre: [[y0, y1]]. */
  function autos(xc, y0, y1, { prob = 0.8, libre = [] } = {}) {
    let y = y0 + entre(0, 2);
    while (y < y1 - 2) { const l = entre(5.4, 7.0);
      if (si(prob) && !libre.some(([a, b]) => y + l > a && y < b)) { if (si(0.85)) auto(xc, y + l / 2, si(0.5) ? 0 : Math.PI); else moto(xc + entre(-0.3, 0.3), y + l / 2); }
      y += l; }
  }
  /** Moto / scooter estacionada. */
  function moto(x, y, rot = rad(entre(-30, 30))) {
    const g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.z = rot; L.mundo.add(g); const c = liso(de(COLAUTO), 0.3);
    for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 16).rotateY(Math.PI / 2), goma); w.position.set(0, s * 0.62, 0.3); g.add(w); }
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.34, 1.0, 0.36, 2, 0.1), c); b.position.set(0, 0.05, 0.55); b.castShadow = true; g.add(b);
    const a = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.55, 0.12, 2, 0.05), toon([0.08, 0.08, 0.08], 0.7)); a.position.set(0, 0.25, 0.8); g.add(a);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.7), hierro); m.position.set(0, -0.5, 0.75); m.rotation.x = rad(-15); g.add(m);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.05), hierro); h.position.set(0, -0.56, 1.1); g.add(h);
    return g;
  }

  // ---------------- mobiliario urbano ----------------
  const verdeCalle = toon([0.10, 0.40, 0.22], 0.7);
  /** Poste con los carteles verdes de nombre de calle (dos, cruzados). */
  function carteles(x, y, a = 'AV. RIVADAVIA', b = 'BELGRANO') {
    cil(0.04, 3.0, [x, y, 1.5], caño, 8);
    for (const [t, r, z] of [[a, 0, 2.85], [b, 90, 2.6]]) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = rad(r); L.mundo.add(g);
      caja([1.1, 0.03, 0.22], [0.5, 0, 0], verdeCalle, [0, 0, 0], g); const tx = texto(t, 0.1, '#ffffff', { padre: g, ancho: 1.0 }); tx.position.set(0.5, -0.02, 0); }
  }
  /** Señal redonda o cuadrada en un caño (prohibido estacionar, pare...). */
  function señal(x, y, rot = 0, tipo = de(['pare', 'estacionar', 'flecha'])) {
    cil(0.03, 2.4, [x, y, 1.2], caño, 8);
    const g = new THREE.Group(); g.position.set(x, y, 2.35); g.rotation.z = rot; L.mundo.add(g);
    if (tipo === 'pare') { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 8).rotateX(Math.PI / 2), toon([0.8, 0.08, 0.08], 0.7)); s.position.set(0, -0.03, 0); g.add(s);
      const t = texto('PARE', 0.1, '#ffffff', { padre: g, ancho: 0.42 }); t.position.set(0, -0.05, 0); }
    else if (tipo === 'estacionar') { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 24).rotateX(Math.PI / 2), toon([0.85, 0.1, 0.1], 0.7)); s.position.set(0, -0.03, 0); g.add(s);
      const i = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.035, 24).rotateX(Math.PI / 2), toon([0.15, 0.3, 0.75], 0.7)); i.position.set(0, -0.035, 0); g.add(i);
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.06), toon([0.85, 0.1, 0.1], 0.7)); d.rotation.y = rad(45); d.position.set(0, -0.04, 0); g.add(d); }
    else { caja([0.6, 0.03, 0.3], [0, -0.02, 0], toon([0.15, 0.3, 0.75], 0.7), [0, 0, 0], g); const t = texto('→', 0.18, '#ffffff', { padre: g, ancho: 0.5 }); t.position.set(0, -0.04, 0); }
  }
  /** Buzón del correo (rojo, cilíndrico, sobre pie). */
  function buzon(x, y, rot = 0) {
    const rojo = toon([0.82, 0.10, 0.08], 0.7); cil(0.12, 0.7, [x, y, 0.35 + 0.15], toon([0.15, 0.15, 0.15], 0.7), 12); cil(0.28, 0.75, [x, y, 1.2], rojo, 20);
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), rojo); t.position.set(x, y, 1.575); L.mundo.add(t);
    const r = new THREE.Group(); r.position.set(x, y, 1.35); r.rotation.z = rot; L.mundo.add(r); caja([0.25, 0.05, 0.04], [0, -0.27, 0], toon([0.1, 0.1, 0.1], 0.7), [0, 0, 0], r);
  }
  /** Semáforo de esquina con las tres luces (la verde prendida brilla). */
  function semaforo(x, y, rot = 0, prendida = 2) {
    cil(0.07, 4.0, [x, y, 2.0], marco, 10); const g = new THREE.Group(); g.position.set(x, y, 3.6); g.rotation.z = rot; L.mundo.add(g);
    caja([0.38, 0.32, 1.05], [0, 0, 0], marco, [0, 0, 0], g);
    [[1, 0.1, 0.05], [1, 0.7, 0.05], [0.1, 1, 0.3]].forEach((c, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), liso(c, 0.4, c, i === prendida ? 2.5 : 0.12)); b.position.set(0, -0.15, 0.33 - i * 0.33); g.add(b); });
  }
  /** Árbol de vereda con su cantero. */
  const arbolVereda = (x, y, arbol, hojas, padre, z = 0.15) => { caja([1.0, 1.0, 0.12], [x, y, z + 0.02], MOLD[2]); caja([0.8, 0.8, 0.13], [x, y, z + 0.025], toon([0.25, 0.17, 0.10], 0.9)); arbol(x, y, entre(4.5, 6), hojas, padre); };
  /** Tacho de basura municipal: cesto verde en un caño (el metal_trash_can de Poly Haven son dos tachos con las tapas tiradas). */
  function tacho(x, y, z = 0.15) { cil(0.04, 0.9, [x, y, z + 0.45], caño, 8); const v = toon([0.12, 0.38, 0.22], 0.7);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.6, 18, 1, true).rotateX(Math.PI / 2), v); c.material.side = THREE.DoubleSide; c.position.set(x, y + 0.27, z + 0.85); c.castShadow = true; L.mundo.add(c);
    cil(0.22, 0.02, [x, y + 0.27, z + 0.56], v, 18); }
  /** Bolardos (pilotes bajos) en línea. */
  const bolardos = (x0, y0, x1, y1, n = 5, z = 0.15) => { for (let i = 0; i < n; i++) cil(0.08, 0.7, [x0 + (x1 - x0) * i / (n - 1), y0 + (y1 - y0) * i / (n - 1), z + 0.35], hierro, 10); };
  /** Cables que cruzan la calle de vereda a vereda (de fachada a fachada), con algo de caída. */
  const cables = (xa, xb, ys, z = 6.5) => ys.forEach(y => { L.cable([xa, y, z + entre(-0.6, 0.6)], [xb, y + entre(-2, 2), z + entre(-0.6, 0.6)], entre(0.4, 1.0), 0.012); });

  /** Al final: arma todas las barandas y rejas en una sola malla. */
  function listo() {
    if (!barras.length) return;
    const geo = new THREE.BoxGeometry(1, 1, 1), im = new THREE.InstancedMesh(geo, hierro, barras.length); im.castShadow = true;
    barras.forEach(([x, y, z, alto, gr], i) => { m4.compose(v1.set(x, y, z + alto / 2), q.identity(), v2.set(gr, gr, alto)); im.setMatrixAt(i, m4); });
    L.mundo.add(im); barras.length = 0;
  }
  return { fachada, ventana, plantaBaja, escaleraIncendio, auto, autos, moto, carteles, señal, buzon, semaforo, arbolVereda, bolardos, cables, tacho, listo, VIVOS };
}
