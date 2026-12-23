// Kit de interiores (23-dic): lo aprendido con la demo de escenarios, para reusar en los episodios.
//  - En vertical se ve la pared del fondo y sus esquinas: cuarto poco profundo (fondo a ~5,5 m de la cámara), cosas contra
//    el fondo y en las esquinas del fondo; nada importante contra las paredes de los costados (no entra en cuadro).
//  - Los personajes miden ~2,6 m: todo a escala de mundo de dibujo (K = 1,25, la misma de relleno()); techos de 3,7 m o más.
//  - Adentro no llega el sol: luces() alumbra el frente y la pared del fondo (sin eso las paredes se ven marrones).
//  - Lo justo: pocas cosas cotidianas que digan "dónde estoy", bien separadas.
//
//   const I = kitInterior(L, R);   I.cuarto(X, 7, 5.5, 3.7, pared, techo);   I.luces(g, X, 2.0, 3.3, 20, 5.5);
import * as THREE from 'three';

export function kitInterior(L, R) {
  const { caja, cil, liso, toon, plano, texto } = L, K = R.mundo;
  const madera = liso([0.35, 0.20, 0.10], 0.6), marco = liso([0.12, 0.11, 0.11], 0.5), metal = liso([0.6, 0.62, 0.65], 0.3);
  const vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25);
  /** Cuarto abierto hacia la cámara: piso de y0 a F (cara de la pared del fondo), paredes a ±an/2, techo a alto. */
  function cuarto(X, an, F, alto, pared, techo, y0 = -3, zocalo = madera) {
    caja([an, 0.3, alto], [X, F + 0.15, alto / 2], pared);
    for (const s of [-1, 1]) caja([0.3, F - y0, alto], [X + s * (an / 2 + 0.15), (F + y0) / 2, alto / 2], pared);
    caja([an + 0.6, F - y0, 0.2], [X, (F + y0) / 2, alto + 0.1], techo);
    caja([an, 0.05, 0.14], [X, F - 0.02, 0.07], zocalo);
  }
  /** Franja de pintura en la parte de abajo de las paredes (como en escuelas, hospitales, bares). */
  function franja(X, an, F, alto, mat, y0 = -3) {
    caja([an, 0.02, alto], [X, F - 0.01, alto / 2], mat);
    for (const s of [-1, 1]) caja([0.02, F - y0, alto], [X + s * (an / 2 - 0.01), (F + y0) / 2, alto / 2], mat);
  }
  /** Piso de baldosas (dos colores alternados). */
  function baldosas(X, an, y0, y1, lado, c1, c2) {
    const a = toon(c1, 0.85), b = toon(c2, 0.85);
    for (let x = -an / 2; x < an / 2 - 0.01; x += lado) for (let y = y0; y < y1 - 0.01; y += lado)
      caja([lado - 0.012, lado - 0.012, 0.02], [X + x + lado / 2, y + lado / 2, 0.01], (Math.round((x + an) / lado) + Math.round((y - y0) / lado)) % 2 ? a : b);
  }
  /** Ventana en la pared del fondo (que mira a -y). */
  function ventanaY(x, y, z, w, h) {
    caja([w + 0.16, 0.12, h + 0.16], [x, y, z], marco); caja([w, 0.06, h], [x, y - 0.04, z], vidrio);
    caja([0.05, 0.08, h], [x, y - 0.06, z], marco); caja([w, 0.08, 0.05], [x, y - 0.06, z], marco);
    caja([w + 0.3, 0.3, 0.08], [x, y - 0.12, z - h / 2 - 0.1], marco);
  }
  /** Puerta en la pared del fondo, con marco, picaporte y (opcional) cartelito. */
  function puertaY(x, F, color = [0.45, 0.28, 0.15], cartel = null) {
    const w = 1.0 * K, h = 2.15 * K;
    caja([w + 0.2, 0.1, h + 0.1], [x, F - 0.03, h / 2 + 0.05], marco); caja([w, 0.06, h], [x, F - 0.08, h / 2], toon(color, 0.7));
    cil(0.04, 0.06, [x + w * 0.38, F - 0.13, h * 0.47], metal, 10);
    if (cartel) { caja([w * 0.7, 0.02, 0.22], [x, F - 0.12, h * 0.75], plano([0.95, 0.95, 0.92])); const t = texto(cartel, 0.09, '#1e2a5a', { ancho: w * 0.62 }); t.position.set(x, F - 0.14, h * 0.75); }
  }
  const fondo = id => (L.medida(id).max.z - L.medida(id).min.z) * R.escalaDe(id);
  const tope = id => (L.medida(id).max.y - L.medida(id).min.y) * R.escalaDe(id);
  /** Objeto contra la pared del fondo (cara en y = F), mirando a cámara. */
  const contra = (id, x, F, z = 0) => R.poner(id, [x, F - fondo(id) / 2 - 0.03, z], 0);
  /** Luz de adentro: una al frente y otra (más fuerte) que alumbra la pared del fondo. */
  function luces(g, x, y, z, i = 20, F = y + 3) {
    for (const [yy, k] of [[y, i], [F - 1.6, i * 1.8]]) { const l = new THREE.PointLight(0xffe4bd, k, 0, 2); l.position.set(x, yy, z - 0.3); g.add(l); }
  }
  /** Tubo de luz en el techo (brilla con el bloom). */
  const tubo = (x, y, z) => { caja([1.3, 0.4, 0.05], [x, y, z - 0.02], liso([1, 1, 1], 0.3, [1, 1, 0.96], 1.4)); caja([1.4, 0.5, 0.04], [x, y, z], metal); };
  /** Silla simple de madera (asiento, respaldo y patas) a escala del personaje. Mira hacia rot (0 = a cámara). */
  function silla(x, y, rot = 0, mat = madera) {
    const g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.z = rot; g.scale.setScalar(K); L.mundo.add(g);
    caja([0.44, 0.42, 0.04], [0, 0, 0.46], mat, [0, 0, 0], g); caja([0.44, 0.04, 0.5], [0, 0.2, 0.73], mat, [0, 0, 0], g);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) caja([0.035, 0.035, 0.46], [sx * 0.19, sy * 0.18, 0.23], mat, [0, 0, 0], g);
    return g;
  }
  /** Banqueta alta de barra: caño cromado y asiento redondo. */
  function banqueta(x, y, color = [0.7, 0.12, 0.1]) {
    const g = new THREE.Group(); g.position.set(x, y, 0); g.scale.setScalar(K); L.mundo.add(g);
    cil(0.2, 0.03, [0, 0, 0.015], metal, 18, g); cil(0.03, 0.74, [0, 0, 0.39], metal, 10, g); cil(0.19, 0.08, [0, 0, 0.78], toon(color, 0.7), 20, g);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 6, 20), metal); aro.position.z = 0.3; g.add(aro); return g;
  }
  /** Mesa simple (tabla y 4 patas): centro, ancho x fondo, alto real (se escala con K). Devuelve la altura de la tabla. */
  function mesa(x, y, w, d, h = 0.76, mat = madera, rot = 0) {
    const g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.z = rot; g.scale.setScalar(K); L.mundo.add(g);
    caja([w, d, 0.04], [0, 0, h - 0.02], mat, [0, 0, 0], g);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) caja([0.05, 0.05, h - 0.04], [sx * (w / 2 - 0.06), sy * (d / 2 - 0.06), (h - 0.04) / 2], mat, [0, 0, 0], g);
    return h * K;
  }
  /** Estante de pared con botellas o frascos de colores (bar, almacén, farmacia). */
  function estante(x, y, z, largo, tipo = 'botellas', cols = [[0.15, 0.4, 0.2], [0.45, 0.25, 0.1], [0.7, 0.65, 0.5], [0.2, 0.25, 0.5], [0.6, 0.1, 0.1]]) {
    caja([largo, 0.35, 0.04], [x, y, z], madera); const mats = cols.map(c => liso(c, 0.15));
    for (let u = -largo / 2 + 0.12; u < largo / 2 - 0.1; u += 0.13 + Math.random() * 0.06) {
      const m = mats[Math.floor(Math.random() * mats.length)];
      if (tipo === 'botellas') { const h = 0.28 + Math.random() * 0.12; cil(0.045, h, [x + u, y, z + 0.02 + h / 2], m, 10); cil(0.017, 0.09, [x + u, y, z + 0.06 + h], m, 8); }
      else { cil(0.06, 0.16, [x + u, y, z + 0.1], m, 12); cil(0.065, 0.03, [x + u, y, z + 0.19], metal, 12); }
    }
  }
  return { cuarto, franja, baldosas, ventanaY, puertaY, contra, tope, fondo, luces, tubo, silla, banqueta, mesa, estante, K, madera, marco, metal, vidrio };
}
