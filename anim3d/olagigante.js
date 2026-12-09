// Episodio: el MS München y la ola gigante (canal Misterios en 60 Segundos, lote 5, variante control).
// Decorados (cada uno en su x): A = TORMENTA (0: el buque rojo, la pared de agua, el puente de mando con el radiooperador),
// B = OFICINA de los expertos (-1000: mapa, pizarrón con la campana, sello), D = BÚSQUEDA (1000: avión, balsas, chalecos,
// barril, el barco grúa que saca el bote y lo sube a 20 m, la ola que le pega), F = PLATAFORMA del mar del Norte (2000:
// láser, pantalla con el pico), G = BAÑO (-2000: la bañera, la analogía), I = MAR EN CALMA (3000: satélite, boya y corona,
// la ola que vuelve: loop). Tragedia real con 28 muertos: nada de cuerpos ni humor sobre las víctimas.
//
// LISTA DE TOMAS (cortes = 7; todo lo demás son viajes de cámara o zooms de un tirón dentro del mismo lugar)
//  0,0  A: el buque sube una ola, la pared de agua crece adelante; la cámara ya viaja (lluvia)        [cuadro 0 en movimiento]
//  2,3  A: viaje hacia la proa y la pared de agua; 4,2 viaje a los dos marineros en el alerón; 5,0 primer plano
//  6,0  A: viaje al bote salvavidas naranja; 7,6 zoom a los ganchos que se doblan (brillo)  cartel LA ÚNICA PISTA (5,6)
//  8,98 CORTE B: dos expertos (marrón) se ríen; 10,4 uno hace olitas con la mano; 11,5 el otro se ríe "JA"   [burla]
// 12,79 CORTE A: el buque entero (enorme); viaje hasta la ventana del puente: el radiooperador (azul) avisa   [E1]
// 16,87 A: la radio: ondas que se cortan; 18,36 cara del radiooperador; 19,13 se apaga la luz (silencio)
// 20,02 CORTE D: el avión de búsqueda; viaje a las balsas vacías y el rescatista; chalecos y barril           [E2]
// 24,2  D: viaje al barco grúa; 26,3 la grúa saca el bote del agua (gotea)                                    [E3]
// 28,25 D: la regla de 20 m crece y el bote sube hasta arriba; 31,3 zoom a los pernos doblados (flecha)      [E4 impacto]
// 34,5  D: una pared de agua se levanta de frente y le pega al bote a 20 m                                   [E5]
// 37,87 CORTE B: pizarrón, la campana con el puntito en la cola, "1 EN 10.000 AÑOS"; 42,07 sello HECHO INUSUAL [E6]
// 44,0  CORTE F: plataforma en el mar del Norte, cartel MAR DEL NORTE 1995; el láser apunta al agua         [re-gancho]
// 48,86 F: la pantalla con olas de 12 m; 51,0 pasa la ola por abajo; 52,1 el pico de 25,6 m; el técnico se agarra [impacto]
// 53,5  CORTE G: un nene mueve el agua de la bañera; las olitas se juntan y una salta                       [analogía]
// 57,84 CORTE I: satélite que barre el mar y marca puntos rojos (10+); viaje hasta la boya con la corona
// 63,27 I: cartel MS MÜNCHEN / DICIEMBRE 1978 / 28 TRIPULANTES; 66,1 se levanta la ola en el horizonte; 67,18 la pared de agua (loop)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic } from '/lib/decor.js';
import { gradientTex } from '/lib/kit.js';

const k = await setup('olagigante', { light: { ambient: 1.6, sun: 1.8 } });
const { scene, c, at, END, sfx, tag } = k;
const BXo = -1000, DX = 1000, FX = 2000, GX = -2000, IX = 3000;
const T = { a: V(0, 0, 0), b: V(0, 0, 0), c: V(0, 0, 0), d: V(0, 0, 0), h1: V(0, 0, 0), h2: V(0, 0, 0), h3: V(0, 0, 0), q: new THREE.Quaternion() };
const S = (o, s) => { o.visible = s > 0.01; if (o.visible) o.scale.setScalar(Math.max(s, 0.001)); };
const YUP = V(0, 1, 0);

// ---------------- tiempos ----------------
const W = {
  desap: at('desaparecio'), tripul: at('tripulantes'), veintiocho: at('veintiocho'),
  pista: at('pista', c[1]), bote1: at('bote', c[1]), ganchos: at('ganchos', c[1]), doblados1: at('doblados', c[1]),
  expertos: at('expertos', c[2]), una2: at('una', c[2]), cuento: at('cuento', c[2]),
  enorme: at('enorme', c[3]), antes: at('antes', c[3]), aviso: at('aviso', c[3]), danos: at('danos', c[3]),
  llamadas: at('llamadas', c[4]), cortadas: at('cortadas', c[4]), silencio: at('silencio', c[4]),
  buscan: at('buscan', c[5]), balsas: at('balsas', c[5]), chalecos: at('chalecos', c[5]), barril: at('barril', c[5]),
  dos: at('dos', c[6]), sacan: at('sacan', c[6]), botes: at('botes', c[6]),
  colgado: at('colgado', c[7]), veinte7: at('veinte', c[7]), encima: at('encima', c[7]),
  pernos: at('pernos', c[8]), doblados8: at('doblados', c[8]), atras: at('atras', c[8]),
  pegado: at('pegado', c[9]), frente: at('frente', c[9]), veinte9: at('veinte', c[9]), altura: at('altura', c[9]),
  cientif: at('cientificos', c[10]), ola10: at('ola', c[10]), vez: at('vez', c[10]), diez: at('diez', c[10]),
  cierra: at('cierra', c[11]), hecho: at('hecho', c[11]),
  laser: at('laser', c[12]), plataforma: at('plataforma', c[12]), norte: at('norte', c[12]), apunta: at('apunta', c[12]),
  doce: at('doce', c[13]), golpe: at('golpe', c[13]), pasa: at('pasa', c[13]), veinticinco: at('veinticinco', c[13]), medio: at('medio', c[13]),
  banera: at('banera', c[14]), olitas: at('olitas', c[14]), punto: at('punto', c[14]), salta: at('salta', c[14]),
  satelites: at('satelites', c[15]), diez15: at('diez', c[15]), veinticinco15: at('veinticinco', c[15]), semanas: at('semanas', c[15]),
  nunca: at('nunca', c[16]), explic: at('explicacion', c[16]), gigante: at('gigante', c[16]),
  marineros17: at('marineros', c[17]), verdad: at('verdad', c[17]),
};
const ZONE = t => t < c[2] ? 'A' : t < c[3] ? 'B' : t < c[5] ? 'A' : t < c[10] ? 'D' : t < c[12] ? 'B' : t < c[14] ? 'F' : t < c[15] ? 'G' : 'I';

// ---------------- cielo (placas pegadas a la cámara), niebla y luz por lugar ----------------
scene.add(k.camera);
const SKYH = 2 * 550 * Math.tan(19 * PI / 180) * 1.12;
const skyPlane = tx => { const m = new THREE.Mesh(new THREE.PlaneGeometry(SKYH * 0.5625 * 1.1, SKYH), new THREE.MeshBasicMaterial({ map: tx, fog: false, depthWrite: false })); m.position.z = -550; m.renderOrder = -10; k.camera.add(m); return m; };
const SKY = {
  A: skyPlane(gradientTex([[0, '#141c2c'], [0.45, '#2c3a52'], [1, '#56667c']])),
  D: skyPlane(gradientTex([[0, '#6d7f92'], [0.5, '#a3b1bd'], [1, '#d3d9dc']])),
  F: skyPlane(gradientTex([[0, '#5f7891'], [0.5, '#9fb2c2'], [1, '#d9dfe0']])),
  I: skyPlane(gradientTex([[0, '#3f72b0'], [0.5, '#9cc0dc'], [1, '#f6dcb6']])),
};
const FOG = { A: new THREE.Fog(0x4a5a70, 70, 300), D: new THREE.Fog(0xc3cbd0, 90, 380), F: new THREE.Fog(0xcfd6d9, 90, 380), I: new THREE.Fog(0xeed8bc, 110, 460) };
const amb = scene.children.find(o => o.isAmbientLight);
const LIGHT = { A: [0xb4c0e8, 1.45, 0xc8d4ff, 1.5], B: [0xffe9d0, 1.6, 0xfff0d6, 1.7], D: [0xe4e6ee, 1.7, 0xf4f0e6, 1.6], F: [0xe4e8f0, 1.7, 0xfff0d6, 1.75], G: [0xf4ecff, 1.75, 0xfff0d6, 1.8], I: [0xffe6d0, 1.65, 0xffe2b8, 1.9] };

// ---------------- el mar (una sola malla que se mueve al lugar activo; las olas se calculan en coordenadas del mundo) ----------------
const SEAP = {
  A: { a: 1.35, sp: 1.0, deep: new THREE.Color(0x183450), hi: new THREE.Color(0x4f7896), foam: new THREE.Color(0xd8e6ee) },
  D: { a: 0.55, sp: 0.8, deep: new THREE.Color(0x2c5470), hi: new THREE.Color(0x6f98b0), foam: new THREE.Color(0xe8f0f2) },
  F: { a: 0.85, sp: 0.9, deep: new THREE.Color(0x24506e), hi: new THREE.Color(0x6a94ae), foam: new THREE.Color(0xe8f0f2) },
  I: { a: 0.28, sp: 0.6, deep: new THREE.Color(0x2f6a96), hi: new THREE.Color(0x7fb0cf), foam: new THREE.Color(0xf4f2ea) },
};
let SP = SEAP.A;
const seaH = (x, z, t, p = SP) => p.a * (Math.sin(0.07 * x + 0.04 * z - 1.1 * p.sp * t) + 0.6 * Math.sin(0.11 * x - 0.09 * z - 1.5 * p.sp * t + 1)
  + 0.35 * Math.sin(0.2 * x + 0.17 * z - 2.1 * p.sp * t + 2) + 0.18 * Math.sin(0.37 * x - 0.3 * z - 2.9 * p.sp * t + 3));
const SEA_W = 420, SEA_N = 150, STEP = SEA_W / SEA_N;
const seaGeo = new THREE.PlaneGeometry(SEA_W, SEA_W, SEA_N, SEA_N); seaGeo.rotateX(-PI / 2);
const seaBase = seaGeo.attributes.position.array.slice();
seaGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(seaGeo.attributes.position.count * 3), 3));
const sea = new THREE.Mesh(seaGeo, flat(0xffffff, { vertexColors: true })); sea.receiveShadow = true; scene.add(sea);
const farSea = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: 0x1d3a55 })); farSea.rotation.x = -PI / 2; farSea.position.y = -1.2; scene.add(farSea);
const seaC = new THREE.Color();
function updateSea(t, cx, cz) {
  const px = Math.round(cx / STEP) * STEP, pz = Math.round(cz / STEP) * STEP;
  sea.position.set(px, 0, pz); farSea.position.x = px; farSea.position.z = pz;
  const pos = seaGeo.attributes.position.array, col = seaGeo.attributes.color.array, n = pos.length / 3;
  for (let i = 0; i < n; i++) {
    const x = seaBase[i * 3] + px, z = seaBase[i * 3 + 2] + pz, h = seaH(x, z, t);
    pos[i * 3 + 1] = h;
    const u = h / SP.a;
    seaC.copy(SP.deep).lerp(SP.hi, clamp01((u + 1.2) / 2.6));
    if (u > 1.15) seaC.lerp(SP.foam, clamp01((u - 1.15) * 1.6));
    col[i * 3] = seaC.r; col[i * 3 + 1] = seaC.g; col[i * 3 + 2] = seaC.b;
  }
  seaGeo.attributes.position.needsUpdate = true; seaGeo.attributes.color.needsUpdate = true; seaGeo.computeVertexNormals();
  farSea.material.color.copy(SP.deep).multiplyScalar(0.95);
}
/** Flota: posa un objeto sobre el mar, con el bamboleo de la pendiente. */
function floatOn(o, x, z, t, dy = 0, tilt = 1) {
  const h = seaH(x, z, t); o.position.set(x, h + dy, z);
  o.rotation.z = tilt * 0.5 * Math.atan(seaH(x - 1, z, t) - seaH(x + 1, z, t)) * 0.5; o.rotation.x = tilt * 0.5 * Math.atan(seaH(x, z + 1, t) - seaH(x, z - 1, t)) * 0.5;
}

// ---------------- piezas reutilizables ----------------
const rodGeo = new THREE.CylinderGeometry(1, 1, 1, 8);
function rod(parent, r, color) { const m = new THREE.Mesh(rodGeo, typeof color === 'number' ? flat(color) : color); m.userData.r = r; parent.add(m); return m; }
function place(m, a, b) { T.d.copy(b).sub(a); const d = T.d.length() || 1e-4; m.position.copy(a).addScaledVector(T.d, 0.5); m.scale.set(m.userData.r, d, m.userData.r); m.quaternion.setFromUnitVectors(YUP, T.d.multiplyScalar(1 / d)); }

/** Bote salvavidas cerrado (proa hacia +x), con dos pernos/ganchos arriba que se doblan hacia popa. */
function makeLifeboat(parent) {
  const g = new THREE.Group(); parent.add(g);
  const hull = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(1.0, 5.0, 8, 22), flat(0xf07a1e)), 0.05); hull.rotation.z = PI / 2; hull.scale.set(0.75, 1, 1.15); g.add(hull);
  const can = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.8, 4.2, 8, 22), flat(0xf4f1e8)), 0.04); can.rotation.z = PI / 2; can.scale.set(0.75, 1, 1.2); can.position.y = 0.45; g.add(can);
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), basic(0x2b4a7a)); w.position.set(-1.5 + i, 0.55, 0.93); g.add(w); }
  const hooks = [2.2, -2.2].map(x => {
    const h = new THREE.Group(); h.position.set(x, 0.95, 0); g.add(h);
    const r = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.85, 12), flat(0xc9ced6)), 0.02); r.position.y = 0.42; h.add(r);
    const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 8, 18), flat(0xc9ced6)), 0.016); ring.position.y = 0.98; h.add(ring);
    return h;
  });
  const glints = hooks.map(() => k.glyph('✦', '#fff4b0', 0.5));
  return { g, hooks, glints, bend(b) { hooks.forEach((h, i) => { h.rotation.z = b * (i ? 0.85 : 1); }); }, top(i, out) { return hooks[i].localToWorld(out.set(0, 1.05, 0)); } };
}

/** La pared de agua: perfil con labio que se curva, sacado a lo largo de z. Su cara mira a +x local. */
function makeWave() {
  const g = new THREE.Group(); scene.add(g);
  const L = 130;
  const body = [[-46, -8], [-34, 1], [-24, 8.5], [-14, 15.5], [-6, 21.5], [0, 25], [5, 26.2], [9.5, 25.4], [13, 23.2], [12.8, 21], [10.6, 20.3], [8.4, 21.2], [6.6, 19.8], [5.2, 16], [4.8, 10], [5.8, 4], [8.5, -1], [12, -8]];
  const foam = [[-9, 19.6], [-4.5, 23.2], [0, 25.6], [5, 26.9], [9.8, 26.1], [13.6, 23.6], [13.4, 20.6], [11.5, 20.0], [11.9, 22.6], [9.4, 24.6], [5, 25.2], [0.5, 24.1], [-4.4, 21.4]];
  const ext = (pts, color, w) => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), { depth: L, bevelEnabled: false, curveSegments: 6 });
    geo.translate(0, 0, -L / 2);
    // cresta curva: el centro adelanta y es más alto, los costados quedan atrás y más bajos (no es un muro recto)
    const pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) { const z = pa.getZ(i), q = (z / (L / 2)) ** 2, y = pa.getY(i); pa.setX(i, pa.getX(i) - 6 * q); if (y > 0) pa.setY(i, y * (1 - 0.12 * q)); }
    geo.computeVertexNormals();
    const m = outlined(new THREE.Mesh(geo, flat(color)), w); g.add(m); return m;
  };
  ext(body, 0x1f5274, 0.7);
  const f = ext(foam, 0xe9f3f6, 0.35); f.scale.z = 1.002;
  // vetas de espuma en la cara
  return g;
}
const wave = makeWave();
const spray = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.45 + (i % 3) * 0.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xf2f8fa, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
/** Spray: nubecitas blancas que saltan desde un punto (origin) a partir de t0. */
function sprayAt(t, t0, t1, o, { up = 6, side = 5, life = 1.3, dir = -1 } = {}) {
  spray.forEach((m, i) => {
    const u = (((t - t0) / life + i / spray.length) % 1 + 1) % 1, tb = t - u * life;
    if (t < t0 || tb < t0 || tb > t1) { m.visible = false; return; }
    const a = Math.sin(i * 12.99) * 0.5 + 0.5, b = Math.cos(i * 7.31);
    m.visible = true; m.position.set(o.x + dir * side * u * (0.4 + a), o.y + up * u * (0.6 + 0.5 * a) - 4 * u * u, o.z + b * 3 * u);
    m.scale.setScalar(0.6 + 1.6 * u); m.material.opacity = 0.9 * (1 - u);
  });
}

// lluvia (pegada a la cámara: solo en la tormenta)
const rain = new THREE.Group(); k.camera.add(rain);
const rainMat = new THREE.MeshBasicMaterial({ color: 0xd6e4f2, transparent: true, opacity: 0.5, depthWrite: false, fog: false });
const drops = Array.from({ length: 130 }, (_, i) => { const z = -2.5 - (i % 13) * 0.55, m = new THREE.Mesh(new THREE.PlaneGeometry(0.009, 0.32), rainMat); const r = Math.sin(i * 91.7) * 0.5 + 0.5, r2 = Math.cos(i * 37.3) * 0.5 + 0.5;
  m.userData = { z, x: (r - 0.5) * 2 * Math.tan(11 * PI / 180) * -z * 1.1, y0: r2, sp: 1.6 + (i % 5) * 0.25 }; m.rotation.z = 0.28; rain.add(m); return m; });
function updateRain(t, on) {
  rain.visible = on; if (!on) return;
  for (const m of drops) { const d = m.userData, hh = 2 * Math.tan(19 * PI / 180) * -d.z * 1.1, u = ((d.y0 - t * d.sp) % 1 + 1) % 1; m.position.set(d.x - (u - 0.5) * hh * 0.29, (u - 0.5) * hh, d.z); }
}

// =====================================================================================
// A: el buque en la tormenta (x = 0; proa hacia +x, el lado que mira a cámara es +z)
// =====================================================================================
const gA = new THREE.Group(); scene.add(gA);
const ship = new THREE.Group(); gA.add(ship);
const HULL = [[-30, -4.6], [23, -4.6], [29, -3], [33, 0], [29, 3], [23, 4.6], [-30, 4.6], [-31.2, 3], [-31.2, -3]];
{ const sh = new THREE.Shape(HULL.map(p => new THREE.Vector2(p[0], p[1])));
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 10, bevelEnabled: false }); hg.rotateX(-PI / 2); hg.translate(0, -3, 0);
  ship.add(outlined(new THREE.Mesh(hg, flat(0xb8332b)), 0.55));
  const dg = new THREE.ShapeGeometry(sh); dg.rotateX(-PI / 2); const deck = new THREE.Mesh(dg, flat(0x6b7868)); deck.position.y = 7.02; deck.receiveShadow = true; ship.add(deck);
  k.plane(ship, 0xf4f1e8, 53, 0.45, -3.5, 6.2, 4.62); k.plane(ship, 0x1e1428, 53, 0.12, -3.5, 1.2, 4.62);
  for (let i = 0; i < 22; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), INK); p.position.set(-27 + i * 2.3, 4.6, 4.63); ship.add(p); }
  // carga: barcazas y contenedores de colores
  const cols = [0x2f6fb8, 0xe0b030, 0x3f8f5a, 0xd6402e, 0x8a5a33, 0x2f6fb8, 0xe0b030];
  for (let i = 0; i < 7; i++) { const x0 = -15 + i * 5.2; block(ship, cols[i], x0, x0 + 4.8, 7, 10.2 + (i % 2) * 1.4, 3.8, -3.8, 0.06); }
  for (let i = 0; i < 3; i++) { const x0 = -13 + i * 9; block(ship, cols[(i + 3) % 7], x0, x0 + 4.6, 10.2 + ((i * 2 + 1) % 2) * 1.4, 13.2, 3.4, -3.4, 0.06); }
  // grúa pórtico amarilla
  for (const x of [-12.6, 16]) { block(ship, 0xf2b630, x - 0.5, x + 0.5, 7, 18, 4.5, 3.8, 0.05); block(ship, 0xf2b630, x - 0.5, x + 0.5, 7, 18, -3.8, -4.5, 0.05); block(ship, 0xf2b630, x - 0.9, x + 0.9, 17.4, 18.8, 4.8, -4.8, 0.06); }
  // superestructura blanca a popa
  block(ship, 0xf4f1e8, -29, -18.4, 7, 18.8, 4.2, -4.2, 0.08);
  for (const y of [9.2, 11.8, 14.4, 17]) { for (let j = 0; j < 6; j++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), basic(0x2b4a7a)); w.position.set(-28 + j * 1.75, y, 4.22); ship.add(w); }
    for (let j = 0; j < 4; j++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), basic(0x2b4a7a)); w.rotation.y = PI / 2; w.position.set(-18.38, y, -3 + j * 2); ship.add(w); } }
  // chimenea y mástil
  block(ship, 0x2b2f3a, -28.6, -25, 23.5, 29.5, 2, -2, 0.06); block(ship, 0xd6402e, -28.65, -24.95, 27, 28, 2.05, -2.05, 0.03);
  const mast = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5, 8), flat(0xf4f1e8)), 0.03); mast.position.set(-22, 26, 0); ship.add(mast);
  block(ship, 0xf4f1e8, -22.1, -21.9, 27, 27.2, 1.6, -1.6, 0.02);
}
// puente de mando (cortado: ventanas sin vidrio, se ve adentro)
{ block(ship, 0xd9cbb0, -28, -18, 18.6, 18.9, 4, -4, 0.04);                                       // piso
  block(ship, 0xe9e3d3, -28, -27.4, 18.9, 23, 4, -4, 0.05);                                       // pared del fondo
  block(ship, 0xe9e3d3, -28, -18.4, 18.9, 23, 4.2, 3.7, 0.05); block(ship, 0xe9e3d3, -28, -18.4, 18.9, 23, -3.7, -4.2, 0.05);
  block(ship, 0xf4f1e8, -28.4, -17.6, 23, 23.6, 4.8, -4.8, 0.06);                                   // techo
  block(ship, 0xf4f1e8, -18.6, -18, 18.9, 20.15, 4.2, -4.2, 0.05); block(ship, 0xf4f1e8, -18.6, -18, 22.3, 23, 4.2, -4.2, 0.05);
  for (const z of [3.7, 2.6, -2.6, -3.7]) block(ship, 0xf4f1e8, -18.6, -18, 20.15, 22.3, z + 0.18, z - 0.18, 0.03);
  // alerón con baranda (lado +z)
  block(ship, 0xd9cbb0, -21.5, -18.2, 18.6, 18.9, 7.6, 4.2, 0.04);
  block(ship, 0xf4f1e8, -21.5, -18.2, 18.9, 19.9, 7.7, 7.5, 0.03); block(ship, 0xf4f1e8, -18.4, -18.2, 18.9, 19.9, 7.7, 4.2, 0.03);
  // adentro: carta náutica, reloj, consola, lámpara
  const chart = picture(ship, 2.6, 1.6, -27.35, 21.2, -1.2, (g, Wd, H) => { g.fillStyle = '#e8dcb8'; g.fillRect(0, 0, Wd, H); g.strokeStyle = '#9aa7b8'; g.lineWidth = 2; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * Wd / 8, 0); g.lineTo(i * Wd / 8, H); g.stroke(); g.beginPath(); g.moveTo(0, i * H / 6); g.lineTo(Wd, i * H / 6); g.stroke(); }
    g.fillStyle = '#c9b48a'; g.beginPath(); g.moveTo(Wd * 0.7, 0); g.lineTo(Wd, 0); g.lineTo(Wd, H * 0.7); g.quadraticCurveTo(Wd * 0.8, H * 0.5, Wd * 0.75, H * 0.2); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, Wd - 8, H - 8); }, 256);
  chart.rotation.y = PI / 2;
  block(ship, 0x3a3f4a, -24, -21.5, 18.9, 20.0, 3.4, 1.6, 0.03);
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.08, 10), basic(i % 2 ? 0x59c36a : 0xffb020)); b.rotation.y = PI / 2; b.position.set(-21.49, 19.7, 3.2 - i * 0.35); ship.add(b); }
}
const lampDisc = new THREE.Mesh(new THREE.CircleGeometry(0.35, 18), new THREE.MeshBasicMaterial({ color: 0xfff0b0 })); lampDisc.rotation.x = PI / 2; lampDisc.position.set(-22.5, 22.98, 0); ship.add(lampDisc);
// la radio (frente hacia +x, hacia la cámara)
const radio = new THREE.Group(); radio.position.set(-19.5, 20.2, -1.35); ship.add(radio);
block(ship, 0x7a5a3a, -20.3, -18.9, 18.9, 20.2, -0.3, -2.4, 0.03);                                // mesa
block(radio, 0x5d6772, -0.3, 0.3, 0, 0.95, 0.65, -0.65, 0.025);
const radioFace = picture(radio, 1.2, 0.86, 0.31, 0.48, 0, (g, Wd, H) => {
  g.fillStyle = '#4a525e'; g.fillRect(0, 0, Wd, H); g.fillStyle = '#e8e2c8'; g.fillRect(16, 16, Wd * 0.45, H * 0.45);
  g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.strokeRect(16, 16, Wd * 0.45, H * 0.45);
  g.strokeStyle = '#d6302a'; g.lineWidth = 5; g.beginPath(); g.arc(16 + Wd * 0.225, 16 + H * 0.45, Wd * 0.18, PI * 1.15, PI * 1.85); g.stroke();
  g.fillStyle = '#2b2f3a'; for (let i = 0; i < 6; i++) g.fillRect(Wd * 0.58, 20 + i * 14, Wd * 0.36, 6);
  for (const x of [0.15, 0.32, 0.5]) { g.fillStyle = '#1e1428'; g.beginPath(); g.arc(Wd * x, H * 0.8, 14, 0, 7); g.fill(); g.fillStyle = '#c9ced6'; g.beginPath(); g.arc(Wd * x, H * 0.8, 9, 0, 7); g.fill(); }
}, 256);
radioFace.rotation.y = PI / 2;
const needle = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.16), basic(0x1e1428)); needle.geometry.translate(0, 0.08, 0); needle.rotation.y = PI / 2; needle.position.set(0.315, 0.43, 0.32); radio.add(needle);
const radioLamp = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), new THREE.MeshBasicMaterial({ color: 0xff3a2a })); radioLamp.rotation.y = PI / 2; radioLamp.position.set(0.315, 0.82, -0.45); radio.add(radioLamp);
const antenna = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), flat(0x2b2f3a)), 0.01); antenna.position.set(0, 1.35, 0.5); radio.add(antenna);
const arcs = Array.from({ length: 3 }, (_, i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.18 + i * 0.16, 0.23 + i * 0.16, 20, 1, -0.7, 1.4), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.rotation.y = PI / 2; m.position.set(0.05, 1.75, 0.5); radio.add(m); return m; });
const mic = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.08), flat(0x2b2f3a)), 0.01); scene.add(mic);
// bote salvavidas del buque (lado +z de la superestructura, con pescantes)
const shipBoat = makeLifeboat(ship); shipBoat.g.position.set(-23.6, 12.6, 6.4);
const davTop = [V(-21.4, 16.4, 6.4), V(-25.8, 16.4, 6.4)];
for (const p of davTop) { const d = rod(ship, 0.16, 0x9aa0a8); place(d, V(p.x, 10.5, 4.2), V(p.x, 16.6, 4.6)); const d2 = rod(ship, 0.16, 0x9aa0a8); place(d2, V(p.x, 16.6, 4.6), p); }
const shipCables = davTop.map(() => rod(ship, 0.04, 0x2b2f3a));
// tripulación: dos marineros (azul) en el alerón, el radiooperador (azul) en el puente
const sailors = [0x2f5fa8, 0x3a6ab8].map((shirt, i) => { const p = makeToon({ shirt, hair: i ? 0x6b4a2a : 0x2b2118, hat: { type: 'kepi', color: 0x1b2440 }, detail: ['collar'], trim: 0xffd23a }); ship.add(p.root); return p; });
const oper = makeToon({ shirt: 0x2f5fa8, hair: 0x2b2118, mustache: true, detail: ['stripes'] }); ship.add(oper.root);
const toWorld = (p, out) => ship.localToWorld(out.copy(p));
const bangOp = k.glyph('!', '#ffd23a', 0.34), qSail = k.glyph('!', '#ffd23a', 0.34);

// =====================================================================================
// B: oficina de los expertos (x = -1000)
// =====================================================================================
const gB = new THREE.Group(); scene.add(gB);
surface(gB, tex.planks({ base: '#9a6a3f', line: '#6e4523' }, 5, 4), 16, 10, BXo, 0.001, 0, true);
surface(gB, tex.stripes({ a: '#cdbf9f', b: '#c2b290', dot: '#b0a07e', n: 8 }, 6, 2), 16, 6, BXo, 3, -2.3);
k.plane(gB, 0x5d4632, 16, 0.22, BXo, 0.11, -2.28);
windowPic(gB, 1.5, 1.8, BXo - 4.3, 2.0, -2.27, { sky: '#2b3850', curtain: '#6e4a5a' });
const mapPic = picture(gB, 2.6, 1.7, BXo - 1.1, 2.05, -2.27, (g, Wd, H) => {
  g.fillStyle = '#8bbad8'; g.fillRect(0, 0, Wd, H); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 2;
  for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(i * Wd / 10, 0); g.lineTo(i * Wd / 10, H); g.stroke(); } for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(0, i * H / 7); g.lineTo(Wd, i * H / 7); g.stroke(); }
  g.fillStyle = '#9cc47a'; g.strokeStyle = '#1e1428'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(Wd * 0.22, 0); g.quadraticCurveTo(Wd * 0.3, H * 0.2, Wd * 0.2, H * 0.38); g.quadraticCurveTo(Wd * 0.12, H * 0.55, Wd * 0.2, H * 0.75); g.lineTo(Wd * 0.16, H); g.lineTo(0, H); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(Wd, 0); g.lineTo(Wd * 0.72, 0); g.quadraticCurveTo(Wd * 0.66, H * 0.18, Wd * 0.74, H * 0.3); g.quadraticCurveTo(Wd * 0.7, H * 0.45, Wd * 0.78, H * 0.55); g.quadraticCurveTo(Wd * 0.72, H * 0.75, Wd * 0.8, H); g.lineTo(Wd, H); g.closePath(); g.fill(); g.stroke();
  g.setLineDash([10, 8]); g.strokeStyle = '#d6302a'; g.lineWidth = 5; g.beginPath(); g.moveTo(Wd * 0.7, H * 0.28); g.quadraticCurveTo(Wd * 0.55, H * 0.3, Wd * 0.46, H * 0.36); g.stroke(); g.setLineDash([]);
  g.lineWidth = 9; g.beginPath(); g.moveTo(Wd * 0.42, H * 0.32); g.lineTo(Wd * 0.5, H * 0.42); g.moveTo(Wd * 0.5, H * 0.32); g.lineTo(Wd * 0.42, H * 0.42); g.stroke();
  g.strokeStyle = '#5d4632'; g.lineWidth = 14; g.strokeRect(7, 7, Wd - 14, H - 14);
}, 384);
// pizarrón (se dibuja la campana con la tiza)
const BOARD = { x: BXo + 3.0, y: 1.75, w: 2.5, h: 1.9 };
block(gB, 0x7a5233, BOARD.x - BOARD.w / 2 - 0.08, BOARD.x + BOARD.w / 2 + 0.08, BOARD.y - BOARD.h / 2 - 0.08, BOARD.y + BOARD.h / 2 + 0.08, -2.2, -2.29, 0.02);
block(gB, 0x7a5233, BOARD.x - BOARD.w / 2, BOARD.x + BOARD.w / 2, BOARD.y - BOARD.h / 2 - 0.12, BOARD.y - BOARD.h / 2 - 0.06, -2.05, -2.2, 0.012);
const boardCv = document.createElement('canvas'); boardCv.width = 512; boardCv.height = 390;
const boardTex = new THREE.CanvasTexture(boardCv); boardTex.colorSpace = THREE.SRGBColorSpace; boardTex.anisotropy = 8;
const boardM = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), new THREE.MeshBasicMaterial({ map: boardTex })); boardM.position.set(BOARD.x, BOARD.y, -2.19); gB.add(boardM);
let boardKey = '';
function drawBoard(kc, kd, kt) {
  const key = `${kc.toFixed(2)}|${kd.toFixed(2)}|${kt.toFixed(2)}`; if (key === boardKey) return; boardKey = key;
  const g = boardCv.getContext('2d'), Wd = boardCv.width, H = boardCv.height;
  g.fillStyle = '#2f5a44'; g.fillRect(0, 0, Wd, H); g.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % Wd, (i * 53) % H, 40, 3);
  g.strokeStyle = '#eef2e8'; g.lineWidth = 5; g.lineCap = 'round';
  const x0 = 40, x1 = Wd - 30, yb = H - 60;
  g.beginPath(); g.moveTo(x0, yb); g.lineTo(x1, yb); g.stroke();
  g.lineWidth = 6; g.beginPath(); const n = Math.floor(160 * kc);
  for (let i = 0; i <= n; i++) { const u = i / 160, x = x0 + u * (x1 - x0), z = (u - 0.34) / 0.12, y = yb - 210 * Math.exp(-z * z / 2) - 2; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.stroke();
  if (kd > 0) { const x = x0 + 0.86 * (x1 - x0); g.fillStyle = '#ff6a5a'; g.beginPath(); g.arc(x, yb - 9, 9 + 7 * kd, 0, 7); g.fill(); g.strokeStyle = '#ff6a5a'; g.lineWidth = 4; g.beginPath(); g.arc(x, yb - 9, 22 + 6 * kd, 0, 7); g.stroke(); }
  if (kt > 0) { g.save(); g.globalAlpha = kt; g.fillStyle = '#eef2e8'; g.font = '800 46px Montserrat'; g.textAlign = 'center'; g.fillText('1 EN 10.000 AÑOS', Wd / 2, 62); g.restore(); }
  boardTex.needsUpdate = true;
}
drawBoard(0, 0, 0);
// escritorio con la carpeta, lámpara, taza
block(gB, 0x8a5a33, BXo - 2.3, BXo + 0.5, 0.74, 0.84, 0.9, -0.15, 0.02);
for (const [x, z] of [[-2.2, 0.8], [0.4, 0.8], [-2.2, -0.05], [0.4, -0.05]]) block(gB, 0x6e4523, BXo + x - 0.05, BXo + x + 0.05, 0, 0.74, z + 0.05, z - 0.05, 0.01);
block(gB, 0xd9c48e, BXo - 1.25, BXo - 0.45, 0.84, 0.87, 0.5, -0.08, 0.012);
const stampMark = picture(gB, 0.62, 0.42, BXo - 0.85, 0.885, 0.2, (g, Wd, H) => { g.strokeStyle = '#d6302a'; g.lineWidth = 10; g.strokeRect(8, 8, Wd - 16, H - 16); g.fillStyle = '#d6302a'; g.font = '800 44px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HECHO', Wd / 2, H * 0.36); g.fillText('INUSUAL', Wd / 2, H * 0.7); }, 256);
stampMark.rotation.x = -PI / 2; stampMark.visible = false;
const stampTool = new THREE.Group(); gB.add(stampTool);
{ block(stampTool, 0x2b2f3a, -0.16, 0.16, 0, 0.06, 0.11, -0.11, 0.01); const hnd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.18, 10), flat(0x8f2433)), 0.01); hnd.position.y = 0.15; stampTool.add(hnd); const kn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), flat(0x8f2433)), 0.01); kn.position.y = 0.27; stampTool.add(kn); }
{ const lb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.04, 14), flat(0x2f6b4f)), 0.01); lb.position.set(BXo + 0.15, 0.86, -0.0); gB.add(lb);
  const la = rod(gB, 0.02, 0x2f6b4f); place(la, V(BXo + 0.15, 0.86, 0), V(BXo + 0.05, 1.3, 0.0));
  const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.18, 14, 1, true), flat(0x2f6b4f, { side: THREE.DoubleSide })), 0.012); sh.position.set(BXo + 0.0, 1.3, 0.0); sh.rotation.z = 0.5; gB.add(sh);
  const mug = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.14, 12), flat(0xf4f1e8)), 0.01); mug.position.set(BXo - 1.9, 0.91, 0.5); gB.add(mug); }
const chalk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8), flat(0xffffff)), 0.006); gB.add(chalk);
// expertos (marrón)
const ex1 = makeToon({ shirt: 0x6b4226, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'tie', 'buttons'] }); gB.add(ex1.root);
const ex2 = makeToon({ shirt: 0x8a5a33, hair: 0x2b2118, detail: ['collar', 'tie'] }); gB.add(ex2.root);
const haha = [k.glyph('JA', '#ffffff', 0.26), k.glyph('JA', '#ffffff', 0.26)];
const bangEx = k.glyph('!', '#ffd23a', 0.34);

// =====================================================================================
// D: la búsqueda y el bote (x = 1000)
// =====================================================================================
const gD = new THREE.Group(); scene.add(gD);
// avión de búsqueda
const plane = new THREE.Group(); gD.add(plane);
const props = [];
{ const f = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 6, 8, 18), flat(0xf4f1e8)), 0.05); f.rotation.z = PI / 2; plane.add(f);
  k.plane(plane, 0xd6402e, 6.6, 0.3, 0, -0.1, 0.76); k.plane(plane, 0xd6402e, 6.6, 0.3, 0, -0.1, -0.76).rotation.y = PI;
  for (let i = 0; i < 5; i++) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12), basic(0x2b4a7a)); w.position.set(-1.5 + i * 0.75, 0.25, 0.74); plane.add(w); }
  block(plane, 0xe6e1d3, -0.8, 0.8, 0.35, 0.55, 6, -6, 0.05);
  block(plane, 0xd6402e, -3.9, -3.1, 0.4, 2.0, 0.12, -0.12, 0.04); block(plane, 0xe6e1d3, -3.9, -3.2, 0.3, 0.45, 1.8, -1.8, 0.04);
  for (const z of [-3, 3]) { const e = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 1.3, 14), flat(0x9aa0a8)), 0.03); e.rotation.z = PI / 2; e.position.set(0.5, 0.25, z); plane.add(e);
    const pr = new THREE.Group(); pr.position.set(1.2, 0.25, z); plane.add(pr); for (const r of [0, PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.12), INK); b.rotation.x = r; pr.add(b); } props.push(pr); } }
// balsas, chalecos, barril
function raft(x, z) { const g = new THREE.Group(); gD.add(g); const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.32, 10, 24), flat(0xf07a1e)), 0.04); ring.rotation.x = PI / 2; g.add(ring);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(1.0, 20), flat(0x2b2f3a)); fl.rotation.x = -PI / 2; fl.position.y = -0.05; g.add(fl);
  const can = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.9, 18, 10, 0, PI * 1.2, 0, PI / 2), flat(0xf59a3a, { side: THREE.DoubleSide })), 0.04); can.rotation.y = 2.6; can.position.y = 0.15; can.scale.y = 0.8; g.add(can);
  g.userData = { x, z }; return g; }
const rafts = [raft(DX - 8.2, -3.2), raft(DX - 5.0, -6.5)];
function vest(x, z) { const g = new THREE.Group(); gD.add(g); block(g, 0xf07a1e, -0.35, 0.35, -0.05, 0.12, 0.45, -0.45, 0.02); block(g, 0xf07a1e, -0.2, 0.2, 0.05, 0.22, -0.2, -0.5, 0.02); k.plane(g, 0xf4f1e8, 0.7, 0.08, 0, 0.13, 0.1, true); g.userData = { x, z }; return g; }
const vests = [vest(DX - 5.6, 0.2), vest(DX - 4.0, -2.2), vest(DX - 9.8, -0.8), vest(DX - 2.2, 2.8)];
const barrel = new THREE.Group(); gD.add(barrel);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.3, 16), flat(0xf2c230)), 0.03); b.rotation.z = PI / 2; barrel.add(b);
  for (const x of [-0.35, 0.35]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 6, 18), INK); r.rotation.y = PI / 2; r.position.x = x; barrel.add(r); } }
// lancha del rescatista
const rhib = new THREE.Group(); gD.add(rhib);
{ const tb = outlined(new THREE.Mesh(new THREE.TorusGeometry(1, 0.32, 10, 26), flat(0x5d6772)), 0.04); tb.rotation.x = PI / 2; tb.scale.set(2.0, 1.0, 1); rhib.add(tb);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(1, 22), flat(0x3a3f4a)); fl.rotation.x = -PI / 2; fl.scale.set(1.9, 0.95, 1); fl.position.y = 0.0; rhib.add(fl); }
const rescuer = makeToon({ shirt: 0xf07a1e, hair: 0x2b2118, hat: { type: 'bowler', color: 0xf07a1e }, detail: ['belt', 'collar'], trim: 0xffd23a }); rhib.add(rescuer.root);
const binoc = new THREE.Group(); scene.add(binoc);
for (const s of [-1, 1]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.2, 10), flat(0x2b2f3a)), 0.01); b.rotation.x = PI / 2; b.position.x = s * 0.07; binoc.add(b); }
const qRes = k.glyph('?', '#ffd23a', 0.36);
// barco grúa
const tug = new THREE.Group(); gD.add(tug);
{ const sh = new THREE.Shape([[0, -2.2], [10, -2.2], [12.5, 0], [10, 2.2], [0, 2.2]].map(p => new THREE.Vector2(p[0], p[1])));
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: false }); hg.rotateX(-PI / 2); hg.translate(0, -1.5, 0);
  tug.add(outlined(new THREE.Mesh(hg, flat(0x4f5f72)), 0.2)); const dg = new THREE.ShapeGeometry(sh); dg.rotateX(-PI / 2); const dk = new THREE.Mesh(dg, flat(0x7d8590)); dk.position.y = 2.52; tug.add(dk);
  k.plane(tug, 0xf4f1e8, 10, 0.3, 5, 1.8, 2.22);
  block(tug, 0xf4f1e8, 0.5, 4, 2.5, 5.6, 1.8, -1.8, 0.05); for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), basic(0x2b4a7a)); w.position.set(1.1 + i * 1.1, 4.6, 1.81); tug.add(w); }
  const ped = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 1.8, 14), flat(0xf2b630)), 0.04); ped.position.set(8.2, 3.4, 0); tug.add(ped); }
tug.position.set(DX + 4, 0, -5);
const boom = rod(gD, 0.32, 0xf2b630); const boomTip = V(DX + 18, 26.8, -0.4);
const cranebox = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.8), flat(0xf2b630)), 0.03); gD.add(cranebox);
const tugCables = [rod(gD, 0.045, 0x2b2f3a), rod(gD, 0.045, 0x2b2f3a), rod(gD, 0.06, 0x2b2f3a)];
const craneMan = makeToon({ shirt: 0xf2c230, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0xf2c230 }, detail: ['collar'] }); tug.add(craneMan.root);
const dBoat = makeLifeboat(gD); dBoat.bend(1.0);
const drip = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), basic(0x8fc0d6)); m.visible = false; m.userData = { x: (i % 7 - 3) * 0.9, sp: 0.8 + (i % 3) * 0.3 }; gD.add(m); return m; });
// la regla de 20 m
const ruler = new THREE.Group(); ruler.position.set(DX + 14.0, 0, 1.2); gD.add(ruler);
{ const p = picture(ruler, 0.8, 21, 0, 10.5, 0, (g, Wd, H) => { for (let i = 0; i < 21; i++) { g.fillStyle = i % 2 ? '#1e1428' : '#ffd23a'; g.fillRect(0, H - (i + 1) * H / 21, Wd, H / 21); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 0, Wd - 8, H); }, 64);
  const top = k.sign('20 m', 2.4, 1.0, { bg: '#ffffff', fg: '#d6302a' }); top.position.set(0, 21.9, 0.05); ruler.add(top);
  const zero = k.sign('0', 0.9, 0.7, { bg: '#ffffff' }); zero.position.set(-1.0, 0.9, 0.05); ruler.add(zero);
  const tick = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.14), new THREE.MeshBasicMaterial({ color: 0xd6302a })); tick.position.set(1.0, 21, 0.03); ruler.add(tick); }
const arrow = new THREE.Group(); gD.add(arrow);
{ const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.26), basic(0xd6302a)); shaft.position.x = 0.5; arrow.add(shaft); const hd = new THREE.Mesh(new THREE.CircleGeometry(0.42, 3), basic(0xd6302a)); hd.rotation.z = PI; hd.position.x = -0.55; arrow.add(hd);
  const sO = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.4), INK); sO.position.set(0.5, 0, -0.01); arrow.add(sO); const hO = new THREE.Mesh(new THREE.CircleGeometry(0.55, 3), INK); hO.rotation.z = PI; hO.position.set(-0.6, 0, -0.01); arrow.add(hO); }
const bangBoat = k.glyph('!', '#ffd23a', 0.9);

// =====================================================================================
// F: la plataforma del mar del Norte (x = 2000)
// =====================================================================================
const gF = new THREE.Group(); scene.add(gF);
const rig = new THREE.Group(); gF.add(rig);
const DECK = 15.2;
{ for (const x of [-9, 9]) for (const z of [-16, -1]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 22, 16), flat(0xf2b630)), 0.08); l.position.set(FX + x, 3, z); rig.add(l); }
  for (const z of [-16, -1]) { const b1 = rod(rig, 0.25, 0xd9a020); place(b1, V(FX - 9, -2, z), V(FX + 9, 9, z)); const b2 = rod(rig, 0.25, 0xd9a020); place(b2, V(FX + 9, -2, z), V(FX - 9, 9, z)); }
  block(rig, 0x7d8590, FX - 12, FX + 12, 14, DECK, 1.5, -18, 0.12);
  k.plane(rig, 0x6c7480, 24, 19.5, FX, DECK + 0.01, -8.25, true);
  for (let i = 0; i <= 16; i++) block(rig, 0xf4f1e8, FX - 12 + i * 1.5 - 0.06, FX - 12 + i * 1.5 + 0.06, DECK, DECK + 1.1, 1.45, 1.3, 0.01);
  block(rig, 0xf4f1e8, FX - 12, FX + 12, DECK + 1.0, DECK + 1.14, 1.5, 1.25, 0.012);
  block(rig, 0xf4f1e8, FX + 2.5, FX + 11, DECK, DECK + 6, -8, -15, 0.08);
  for (let r = 0; r < 2; r++) for (let j = 0; j < 5; j++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), basic(0x2b4a7a)); w.position.set(FX + 3.5 + j * 1.6, DECK + 2 + r * 2.2, -7.99); rig.add(w); }
  const heli = outlined(new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 0.3, 24), flat(0x3a7a4a)), 0.06); heli.position.set(FX + 6.8, DECK + 6.3, -11.5); rig.add(heli);
  const H = k.sign('H', 2, 2, { bg: '#3a7a4a', fg: '#ffffff' }); H.rotation.x = -PI / 2; H.position.set(FX + 6.8, DECK + 6.47, -11.5); rig.add(H);
  // torre de perforación (reticulado)
  const tw = [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]];
  for (const [x, z] of tw) { const r = rod(rig, 0.16, 0xd6402e); place(r, V(FX - 5 + x, DECK, -10 + z), V(FX - 5 + x * 0.3, DECK + 17, -10 + z * 0.3)); }
  for (let i = 0; i < 6; i++) { const y = DECK + 1 + i * 2.8, s = 1 - (i * 2.8 + 1) / 17 * 0.7; for (let j = 0; j < 4; j++) { const a = tw[j], b = tw[(j + 1) % 4]; const r = rod(rig, 0.09, i % 2 ? 0xf4f1e8 : 0xd6402e); place(r, V(FX - 5 + a[0] * s, y, -10 + a[1] * s), V(FX - 5 + b[0] * s, y + 1.4, -10 + b[1] * s)); } }
  // brazo del láser
  block(rig, 0x5d6772, FX + 4.6, FX + 5.4, DECK - 0.4, DECK - 0.05, 1.5, 5.0, 0.03);
}
const laserBox = new THREE.Group(); laserBox.position.set(FX + 5, DECK - 0.4, 4.6); rig.add(laserBox);
{ block(laserBox, 0x2b2f3a, -0.5, 0.5, -1.0, 0, 0.5, -0.5, 0.03); const lens = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), basic(0xff4a3a)); lens.rotation.x = PI / 2; lens.position.y = -1.01; laserBox.add(lens);
  const lab = k.sign('LÁSER', 0.9, 0.3, { bg: '#ffd23a' }); lab.position.set(0, -0.5, 0.51); laserBox.add(lab); }
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 8), new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0.85, fog: false })); gF.add(beam);
const beamDot = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16), new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: 0.8 })); beamDot.rotation.x = -PI / 2; gF.add(beamDot);
// pantalla con el registro de olas
const MON = { x: FX - 1.4, y: DECK + 1.55, z: 0.7, w: 2.4, h: 1.6 };
block(rig, 0x3a3f4a, MON.x - 0.08, MON.x + 0.08, DECK, MON.y - MON.h / 2, MON.z - 0.15, MON.z - 0.3, 0.01);
block(rig, 0x2b2f3a, MON.x - MON.w / 2 - 0.1, MON.x + MON.w / 2 + 0.1, MON.y - MON.h / 2 - 0.1, MON.y + MON.h / 2 + 0.1, MON.z - 0.05, MON.z - 0.2, 0.02);
const monCv = document.createElement('canvas'); monCv.width = 480; monCv.height = 320;
const monTex = new THREE.CanvasTexture(monCv); monTex.colorSpace = THREE.SRGBColorSpace; monTex.anisotropy = 8;
const monM = new THREE.Mesh(new THREE.PlaneGeometry(MON.w, MON.h), new THREE.MeshBasicMaterial({ map: monTex })); monM.position.set(MON.x, MON.y, MON.z - 0.04); rig.add(monM);
const spikeT = W.veinticinco - 0.25;
function drawMon(t) {
  const g = monCv.getContext('2d'), Wd = monCv.width, H = monCv.height, y0 = H * 0.62, sc = 7.2;
  g.fillStyle = '#10241c'; g.fillRect(0, 0, Wd, H); g.strokeStyle = 'rgba(120,255,160,0.15)'; g.lineWidth = 2;
  for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * Wd / 8, 0); g.lineTo(i * Wd / 8, H); g.stroke(); } for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, i * H / 5); g.lineTo(Wd, i * H / 5); g.stroke(); }
  // línea de 12 m
  g.setLineDash([12, 10]); g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y0 - 12 * sc); g.lineTo(Wd, y0 - 12 * sc); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#ffd23a'; g.font = '800 34px Montserrat'; g.textAlign = 'left'; g.fillText('12 m', 12, y0 - 12 * sc - 10);
  // registro: avanza hacia la derecha; el pico entra en spikeT
  const head = Wd * 0.82, pxs = 120;                 // píxeles por segundo
  g.strokeStyle = '#7dff9a'; g.lineWidth = 4; g.beginPath();
  for (let x = 0; x <= head; x += 3) {
    const tt = t - (head - x) / pxs; if (tt < c[12] - 1) continue;
    const base = 6.5 * Math.sin(tt * 5.1) + 4 * Math.sin(tt * 8.3 + 1) + 1.5 * Math.sin(tt * 13 + 2);
    const sp = Math.exp(-(((tt - spikeT) / 0.09) ** 2));
    const y = y0 - (base * (1 - sp) + 25.6 * sp) * sc;
    if (x === 0 || tt - 3 / pxs < c[12] - 1) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke();
  const ks = clamp01((t - spikeT - 0.05) / 0.25);
  if (ks > 0) { const x = head - (t - spikeT) * pxs, y = y0 - 25.6 * sc; g.save(); g.globalAlpha = ks; g.fillStyle = '#ff5a4a'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill();
    g.font = '800 44px Montserrat'; g.textAlign = x > Wd * 0.55 ? 'right' : 'left'; g.fillStyle = '#ff6a5a'; g.fillText('25,6 m', x + (x > Wd * 0.55 ? -18 : 18), y + 16); g.restore(); }
  g.fillStyle = '#7dff9a'; g.beginPath(); g.arc(head, y0 - 4, 7, 0, 7); g.fill();
  monTex.needsUpdate = true;
}
const tech = makeToon({ shirt: 0x3f8f5a, hair: 0x2b2118, hat: { type: 'bowler', color: 0xf07a1e }, detail: ['collar', 'belt'], trim: 0xffd23a }); rig.add(tech.root);
const bangTech = k.glyph('!', '#ffd23a', 0.36);

// =====================================================================================
// G: el baño (x = -2000)
// =====================================================================================
const gG = new THREE.Group(); scene.add(gG);
surface(gG, tex.tiles({ base: '#cfe6ee', line: '#a8c8d4', n: 6, seed: 4 }, 4, 2), 8, 5, GX, 2.5, -2.4);
surface(gG, tex.tiles({ base: '#e8e2d6', line: '#c8bfae', n: 5, seed: 9 }, 5, 3), 8, 6, GX, 0.001, 0.5, true);
k.plane(gG, 0x9ac4d2, 8, 0.12, GX, 1.4, -2.38);
{ const mir = picture(gG, 1.0, 1.2, GX + 2.1, 2.1, -2.37, (g, Wd, H) => { const gr = g.createLinearGradient(0, 0, Wd, H); gr.addColorStop(0, '#e8f4f8'); gr.addColorStop(1, '#a9cfe0'); g.fillStyle = gr; g.fillRect(0, 0, Wd, H); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 10; g.beginPath(); g.moveTo(Wd * 0.2, H * 0.5); g.lineTo(Wd * 0.5, H * 0.2); g.stroke(); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, Wd - 12, H - 12); }, 256);
  const tw = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), flat(0xc9ced6)), 0.01); tw.rotation.z = PI / 2; tw.position.set(GX - 2.2, 1.9, -2.3); gG.add(tw);
  block(gG, 0xf0a0b8, GX - 2.6, GX - 1.8, 1.2, 1.88, -2.32, -2.36, 0.012); }
// bañera
const TUB = { x0: GX - 1.35, x1: GX + 1.35, z0: -0.25, z1: -1.4, y: 0.88, wl: 0.7 };
block(gG, 0xf8f8f4, TUB.x0, TUB.x1, 0.12, 0.3, TUB.z0, TUB.z1, 0.03);
block(gG, 0xf8f8f4, TUB.x0, TUB.x1, 0.3, TUB.y, TUB.z0, TUB.z0 - 0.14, 0.03); block(gG, 0xf8f8f4, TUB.x0, TUB.x1, 0.3, TUB.y, TUB.z1 + 0.14, TUB.z1, 0.03);
block(gG, 0xf8f8f4, TUB.x0, TUB.x0 + 0.14, 0.3, TUB.y, TUB.z0, TUB.z1, 0.03); block(gG, 0xf8f8f4, TUB.x1 - 0.14, TUB.x1, 0.3, TUB.y, TUB.z0, TUB.z1, 0.03);
for (const x of [TUB.x0 + 0.2, TUB.x1 - 0.2]) { const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), flat(0xd9b44a)), 0.012); f.position.set(x, 0.08, TUB.z0 - 0.15); gG.add(f); }
{ const tap = rod(gG, 0.04, 0xc9ced6); place(tap, V(TUB.x1 - 0.3, TUB.y, TUB.z1 + 0.07), V(TUB.x1 - 0.3, TUB.y + 0.3, TUB.z1 + 0.07)); const sp2 = rod(gG, 0.035, 0xc9ced6); place(sp2, V(TUB.x1 - 0.3, TUB.y + 0.3, TUB.z1 + 0.07), V(TUB.x1 - 0.3, TUB.y + 0.3, TUB.z1 + 0.32));
  for (const [x, col] of [[TUB.x0 + 0.25, 0x59a6e8], [TUB.x0 + 0.48, 0xf07a9a]]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.26, 10), flat(col)), 0.01); b.position.set(x, TUB.y + 0.13, TUB.z1 + 0.07); gG.add(b); } }
const WAT = { w: TUB.x1 - TUB.x0 - 0.28, d: TUB.z0 - TUB.z1 - 0.28, cx: GX, cz: (TUB.z0 + TUB.z1) / 2 };
const watGeo = new THREE.PlaneGeometry(WAT.w, WAT.d, 60, 24); watGeo.rotateX(-PI / 2);
const watBase = watGeo.attributes.position.array.slice();
watGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(watGeo.attributes.position.count * 3), 3));
const water = new THREE.Mesh(watGeo, flat(0xffffff, { vertexColors: true })); water.position.set(WAT.cx, TUB.wl, WAT.cz); gG.add(water);
const wDeep = new THREE.Color(0x5fb0dc), wHi = new THREE.Color(0xbfe6f6), wFoam = new THREE.Color(0xffffff);
const SRC = [-0.62, 0.62];
const tubH = (x, z, t) => {
  let h = 0.006 * Math.sin(x * 9 + t * 3) + 0.006 * Math.sin(z * 11 - t * 2.6);
  const t0 = W.olitas - 0.5;
  if (t > t0) for (const sx of SRC) { const r = Math.hypot(x - sx, z), front = (t - t0) * 0.55; h += 0.035 * Math.sin(18 * (r - front)) * Math.exp(-(((r - front) / 0.18) ** 2)) * (r < front + 0.3 ? 1 : 0); }
  const r0 = Math.hypot(x, z), sp = W.salta - 0.15;
  h += 0.32 * Math.exp(-((r0 / 0.13) ** 2)) * Math.exp(-(((t - sp - 0.25) / 0.32) ** 2)) * (t > sp - 0.3 ? 1 : 0);
  return h;
};
function updateWater(t) {
  const pos = watGeo.attributes.position.array, col = watGeo.attributes.color.array, n = pos.length / 3;
  for (let i = 0; i < n; i++) { const x = watBase[i * 3], z = watBase[i * 3 + 2], h = tubH(x, z, t); pos[i * 3 + 1] = h; seaC.copy(wDeep).lerp(wHi, clamp01(h * 25 + 0.4)); if (h > 0.05) seaC.lerp(wFoam, clamp01((h - 0.05) * 6)); col[i * 3] = seaC.r; col[i * 3 + 1] = seaC.g; col[i * 3 + 2] = seaC.b; }
  watGeo.attributes.position.needsUpdate = true; watGeo.attributes.color.needsUpdate = true; watGeo.computeVertexNormals();
}
const duck = new THREE.Group(); gG.add(duck);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), flat(0xffd23a)), 0.014); b.scale.set(1.25, 0.8, 1); duck.add(b); const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), flat(0xffd23a)), 0.012); h.position.set(0.1, 0.13, 0); duck.add(h);
  const bk = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.08, 8), flat(0xf07a1e)), 0.008); bk.rotation.z = -PI / 2; bk.position.set(0.2, 0.12, 0); duck.add(bk);
  for (const z of [-0.045, 0.045]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), INK); e.position.set(0.15, 0.16, z); duck.add(e); } }
const tubDrops = Array.from({ length: 10 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), flat(0x8fd0ee)), 0.006); m.visible = false; m.userData = { a: i / 10 * PI * 2, s: 0.25 + (i % 3) * 0.1 }; gG.add(m); return m; });
const kidG = new THREE.Group(); kidG.scale.setScalar(0.9); kidG.position.set(GX, 0.14, -1.85); gG.add(kidG);
const kid = makeToon({ shirt: 0x8fc8ee, hair: 0x6b4a2a, detail: ['stripes', 'buttons'] }); kidG.add(kid.root);
const wowKid = k.glyph('!', '#ffd23a', 0.24);

// =====================================================================================
// I: el mar en calma (x = 3000): satélite, boya, corona, la ola que vuelve
// =====================================================================================
const gI = new THREE.Group(); scene.add(gI);
const sun = new THREE.Mesh(new THREE.CircleGeometry(16, 40), new THREE.MeshBasicMaterial({ color: 0xffe2a8, fog: false })); sun.position.set(IX - 30, 22, -420); gI.add(sun);
const sat = new THREE.Group(); gI.add(sat);
{ block(sat, 0xd9b44a, -1.0, 1.0, -1.2, 1.2, 1.0, -1.0, 0.06);
  for (const s of [-1, 1]) { const arm = rod(sat, 0.08, 0x9aa0a8); place(arm, V(s * 1.0, 0, 0), V(s * 2.0, 0, 0));
    const pnl = picture(sat, 4.2, 1.8, s * 4.1, 0, 0.02, (g, Wd, H) => { g.fillStyle = '#2f5fa8'; g.fillRect(0, 0, Wd, H); g.strokeStyle = '#9cc0e8'; g.lineWidth = 3; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * Wd / 8, 0); g.lineTo(i * Wd / 8, H); g.stroke(); } for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(0, i * H / 3); g.lineTo(Wd, i * H / 3); g.stroke(); } g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, Wd - 10, H - 10); }, 256);
    pnl.material.side = THREE.DoubleSide; }
  const dish = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.8, 18, 8, 0, PI * 2, 0, PI / 3), flat(0xf4f1e8, { side: THREE.DoubleSide })), 0.03); dish.rotation.x = PI; dish.position.y = -1.6; sat.add(dish); }
const satCv = document.createElement('canvas'); satCv.width = 256; satCv.height = 128;
const satTex = new THREE.CanvasTexture(satCv); satTex.colorSpace = THREE.SRGBColorSpace;
const satScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.85), new THREE.MeshBasicMaterial({ map: satTex })); satScreen.position.set(0, 0.25, 1.02); sat.add(satScreen);
let satN = -1;
function drawSat(n) { if (n === satN) return; satN = n; const g = satCv.getContext('2d'); g.fillStyle = '#10241c'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, 246, 118);
  g.fillStyle = '#ff6a5a'; g.font = '800 78px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n >= 11 ? '10+' : String(n), 128, 68); satTex.needsUpdate = true; }
drawSat(0);
const scan = new THREE.Mesh(new THREE.ConeGeometry(14, 34, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x9fe6ff, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })); gI.add(scan);
const PINGS = Array.from({ length: 12 }, (_, i) => ({ x: IX - 34 + ((i * 37) % 70), z: -12 - ((i * 53) % 70), t: W.satelites + 0.2 + i * 0.36 }));
const pingMs = PINGS.map(() => { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.CircleGeometry(0.9, 18), basic(0xff3a2a)); d.rotation.x = -PI / 2; g.add(d);
  const r = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.7, 24), new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, side: THREE.DoubleSide })); r.rotation.x = -PI / 2; g.add(r); g.visible = false; gI.add(g); return g; });
const buoy = new THREE.Group(); gI.add(buoy);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 1.6, 16), flat(0xd6402e)), 0.03); b.position.y = 0.4; buoy.add(b);
  const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.35, 16), flat(0xf4f1e8)), 0.02); st.position.y = 0.55; buoy.add(st);
  const cage = rod(buoy, 0.06, 0x2b2f3a); place(cage, V(0, 1.2, 0), V(0, 2.4, 0));
  const lt = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe08a })), 0.02); lt.position.y = 2.5; buoy.add(lt); buoy.userData.lt = lt; }
const wreath = new THREE.Group(); gI.add(wreath);
{ const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.15, 10, 28), flat(0x3f7a3f)), 0.03); r.rotation.x = PI / 2; wreath.add(r);
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), flat(i % 3 ? 0xd6302a : 0xf4f1e8)), 0.012); f.position.set(Math.cos(a) * 0.62, 0.12, Math.sin(a) * 0.62); wreath.add(f); }
  const rib = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.5), flat(0x8f2433, { side: THREE.DoubleSide })); rib.rotation.x = -PI / 2 + 0.3; rib.position.set(0.1, 0.08, 0.8); wreath.add(rib); }
const gulls = new THREE.Group(); gI.add(gulls);
for (let i = 0; i < 4; i++) { const g = new THREE.Group(); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.1), basic(0xf4f1e8)); w.geometry.translate(s * 0.35, 0, 0); g.add(w); } g.userData = { off: i * 2.1 }; gulls.add(g); }

// =====================================================================================
// posar todo
// =====================================================================================
const rideK = t => 1 - 0.8 * Math.max(win(t, c[3] + 1.6, c[5] + 0.3, 0.6), win(t, 3.6, c[2] + 0.2, 0.6));       // el buque se mueve menos con la cámara adentro del puente
function poseA(t, on) {
  gA.visible = on; if (!on) { mic.visible = false; [bangOp, qSail].forEach(m => { m.visible = false; }); shipBoat.glints.forEach(m => { m.visible = false; }); return; }
  const rk = rideK(t);
  ship.position.set(0, 0.55 * Math.sin(t * 0.9) * rk - 0.2, 0); ship.rotation.z = 0.035 * Math.sin(t * 0.8 + 0.4) * rk; ship.rotation.x = 0.02 * Math.sin(t * 0.6 + 1) * rk;
  ship.updateMatrixWorld(true);
  // el bote del buque: los ganchos se doblan (presagio) y brillan
  const bend = t < c[2] ? 0.95 * back(lin(t, W.doblados1 - 0.15, W.doblados1 + 0.25)) : 0;
  shipBoat.bend(bend); shipBoat.g.rotation.x = 0.06 * Math.sin(t * 1.7); shipBoat.g.updateMatrixWorld(true);
  shipCables.forEach((m, i) => { place(m, davTop[i], ship.worldToLocal(shipBoat.top(i, T.a))); });
  shipBoat.glints.forEach((m, i) => { shipBoat.top(i, T.a); k.glyphAt(m, T.a, 0.25, 0.25, t < c[2] ? popIn(t, W.ganchos - 0.1 + i * 0.15, c[2] - 0.1) * (0.75 + 0.25 * Math.sin(t * 14 + i)) : 0, t * 2); });
  // ola en el arranque
  // marineros en el alerón
  sailors.forEach((p, i) => {
    const x = i ? -19.0 : -20.6, z = i ? 5.2 : 6.7, rail = toWorld(V(x + 0.35, 19.9, 7.55), T.b).clone();
    p.pose(alive({ x, y: 18.9, z, face: 1.05, crouch: 0.08, squash: breathe(t, i), blink: blinkAt(t, i * 0.9), look: i ? V(40, 18, 60) : toWorld(V(-19.1, 20.3, 6.5), T.c).clone(),
      handL: rail, wL: 0.9, handR: i ? toWorld(V(x + 0.6, 20.6 + 0.05 * Math.sin(t * 8), 6.8), T.c).clone() : rail.clone().add(V(0.4, 0, 0)), wR: i ? 0.9 : 0.8,
      ...moodAt(t, [[0, 'worried'], [W.veintiocho, 'surprised'], [c[1], 'worried']]) }, t, i * 1.3));
  });
  sailors[1].head.getWorldPosition(T.h1); k.glyphAt(qSail, T.h1.clone().add(V(0.35, 0, -0.55)), 0, 0.25, t < c[2] ? popIn(t, W.veintiocho + 0.2, c[1] + 0.3) : 0, 0.1 * Math.sin(t * 7)); qSail.rotation.y = 0.9;
  // radiooperador
  const talking = t > W.aviso - 0.6 && t < W.cortadas;
  const silence = t > W.silencio - 0.05;
  const opLook = t < W.silencio ? toWorld(V(-10, 21, 3.5), T.c).clone() : toWorld(V(-19.5, 20.6, -1.3), T.c).clone();
  oper.pose(alive({ x: -20.75, y: 18.9, z: 0.55, face: 1.3 - 0.35 * prog(t, W.cortadas, W.silencio), squash: breathe(t, 2), blink: blinkAt(t, 0.4), look: opLook,
    handR: toWorld(V(-20.3, 19.95 + (talking ? 0.03 * Math.sin(t * 9) : 0), 1.1), T.c).clone(), wR: 1,
    handL: talking ? toWorld(talk(t, -20.75, 0.55, -1).add(V(0, 18.9, 0)), T.d).clone() : toWorld(V(-19.9, 20.25, -0.2), T.d).clone(), wL: 0.9,
    lean: 0.08 * prog(t, W.cortadas, W.silencio),
    ...moodAt(t, [[0, 'worried'], [W.aviso, 'effort'], [W.llamadas, 'worried'], [W.cortadas, 'surprised'], [W.silencio + 0.2, 'worried']]) }, t, 2.6));
  oper.hand(1, T.a); mic.visible = true; mic.position.copy(T.a).add(V(0.02, 0.08, 0)); mic.quaternion.copy(ship.quaternion);
  oper.head.getWorldPosition(T.h2); k.glyphAt(bangOp, T.h2.clone().add(V(0.25, 0, -0.78)), 0, 0.22, popIn(t, W.cortadas, W.silencio + 0.4), 0.1 * Math.sin(t * 8)); bangOp.rotation.y = PI / 2;
  // radio: aguja, luz, ondas que se cortan
  needle.rotation.x = silence ? 0.9 : -0.7 + 0.5 * Math.sin(t * 11) * (t > W.cortadas ? 1 - prog(t, W.cortadas, W.silencio) : 1);
  radioLamp.material.color.set(silence ? 0x3a1a1a : (Math.sin(t * 10) > 0 ? 0xff3a2a : 0x7a1a1a));
  lampDisc.material.color.set(silence ? 0x6a6450 : 0xfff0b0);
  arcs.forEach((m, i) => { const u = ((t * 1.6 - i * 0.33) % 1 + 1) % 1, on2 = t > c[3] && t < W.silencio && (t < W.cortadas || Math.sin(t * 23 + i) > 0.2);
    m.visible = on2; if (!on2) return; m.scale.setScalar(0.5 + 0.6 * u); m.material.opacity = 0.9 * (1 - u); });
}
function poseB(t, on) {
  gB.visible = on; if (!on) { [bangEx, ...haha].forEach(m => { m.visible = false; }); return; }
  const late = t >= c[10];
  // pizarrón y sello
  drawBoard(late ? prog(t, c[10] - 0.1, W.ola10 + 0.4) : 0, late ? popIn(t, W.ola10 + 0.1, END + 5) * (0.85 + 0.15 * Math.sin(t * 9)) : 0, late ? clamp01((t - W.vez + 0.15) / 0.35) : 0);
  const st = W.hecho - 0.1;
  stampMark.visible = late && t > st; if (stampMark.visible) stampMark.scale.setScalar(1 + 0.25 * (1 - back(lin(t, st, st + 0.25))));
  stampTool.visible = late && t > c[11] - 0.1;
  const sy = t < st - 0.35 ? 1.04 + 0.03 * Math.sin(t * 6) : t < st ? lerp(1.04, 0.87, prog(t, st - 0.35, st)) : lerp(0.87, 1.02, prog(t, st + 0.25, st + 0.7));
  stampTool.position.set(BXo - 0.85, sy, 0.2); stampTool.rotation.z = 0.08 * Math.sin(t * 3);
  const laugh = !late ? win(t, W.expertos - 0.2, c[3], 0.15) : 0;
  if (!late) {
    // los dos detrás del escritorio, se ríen; ex2 hace olitas con la mano
    const wv = t > W.una2 - 0.3;
    ex2.pose(alive({ x: BXo - 0.25, z: -0.85, face: -0.15, squash: breathe(t, 1) * (1 - 0.04 * laugh * Math.abs(Math.sin(t * 13))), y: hop(t, W.cuento, 0.06),
      look: V(BXo - 0.4, 1.4, 5), blink: blinkAt(t, 0.3),
      handR: wv ? V(BXo + 0.15 + 0.25 * Math.sin(t * 7), 1.15 + 0.12 * Math.sin(t * 14), -0.35) : V(BXo + 0.05, 0.86, -0.25), wR: 1,
      handL: V(BXo - 0.55, 0.86, -0.3), wL: 0.9, lean: -0.06 * laugh,
      ...moodAt(t, [[0, 'sly'], [W.una2 - 0.2, 'happy'], [W.cuento, 'sly']]) }, t, 1.1));
    ex1.pose(alive({ x: BXo - 1.6, z: -0.75, face: 0.2, squash: breathe(t, 2) * (1 - 0.05 * laugh * Math.abs(Math.sin(t * 15))), y: hop(t, W.cuento + 0.1, 0.1),
      look: t < W.una2 ? V(BXo - 0.25, 1.4, -0.6) : V(BXo - 1.5, 1.4, 5), blink: blinkAt(t, 1.2),
      handL: V(BXo - 1.85, 0.95 + 0.04 * Math.abs(Math.sin(t * 13)), -0.45), wL: laugh, handR: V(BXo - 1.3, 0.86, -0.2), wR: 1 - 0.5 * laugh, lean: -0.1 * laugh,
      ...moodAt(t, [[0, 'neutral'], [W.expertos, 'sly'], [W.una2 + 0.3, 'happy']]) }, t, 2.4));
  } else {
    // ex2 en el pizarrón, señala el puntito; ex1 en el escritorio con el sello
    const chalkHand = V(BOARD.x - 0.2 + 1.0 * prog(t, c[10], W.ola10 + 0.4), BOARD.y - 0.5 + 0.55 * Math.exp(-(((prog(t, c[10], W.ola10 + 0.4) - 0.3) / 0.15) ** 2)), -2.05);
    const pointT = t > W.ola10 + 0.5;
    ex2.pose(alive({ x: BOARD.x - 1.05, z: -1.25, face: pointT ? 0.35 : 0.9, squash: breathe(t, 1), blink: blinkAt(t, 0.3),
      look: pointT ? V(BOARD.x - 0.6, 1.4, 5) : chalkHand, handR: pointT ? V(BOARD.x + 0.55, BOARD.y - 0.45, -2.0) : chalkHand, wR: 1,
      handL: talk(t, BOARD.x - 1.05, -1.25, -1), wL: pointT ? 0.8 : 0,
      ...moodAt(t, [[0, 'neutral'], [W.vez, 'sly']]) }, t, 1.1));
    ex2.hand(1, T.a); chalk.visible = true; chalk.position.copy(T.a); chalk.rotation.z = 0.6;
    const stamping = t > c[11] - 0.1;
    ex1.pose(alive({ x: BXo - 1.35, z: -0.5, face: 0.25, squash: breathe(t, 2) * settle(t, st, 0.08), blink: blinkAt(t, 1.2), lean: stamping ? 0.12 : 0,
      look: stamping ? (t < st + 0.6 ? V(BXo - 0.85, 0.9, 0.2) : V(BXo - 1.2, 1.4, 5)) : V(BOARD.x, BOARD.y, -2),
      handR: stamping ? V(BXo - 0.85, sy + 0.27, 0.2) : V(BXo - 1.0, 0.86, -0.05), wR: 1, handL: V(BXo - 1.75, 0.86, -0.05), wL: 0.8,
      ...moodAt(t, [[0, 'neutral'], [W.diez, 'sly'], [st + 0.3, 'happy']]) }, t, 2.4));
  }
  if (!late) chalk.visible = false;
  ex2.head.getWorldPosition(T.h1); ex1.head.getWorldPosition(T.h2);
  haha.forEach((m, i) => { const u = ((t - W.una2) * 1.2 + i * 0.5) % 1; k.glyphAt(m, i ? T.h2 : T.h1, (i ? -0.45 : 0.45), 0.05 + 0.3 * u, !late && t > W.una2 - 0.1 && t < c[3] - 0.1 ? Math.sin(PI * u) : 0, 0.2 * (i ? 1 : -1)); });
  k.glyphAt(bangEx, T.h1, 0.45, 0.25, !late ? popIn(t, W.expertos, W.una2 - 0.1) : 0, 0.1 * Math.sin(t * 8));
}
function poseD(t, on) {
  gD.visible = on; if (!on) { binoc.visible = false; [qRes, bangBoat, ...dBoat.glints].forEach(m => { m.visible = false; }); return; }
  // avión en círculo
  const a = (t - c[5]) * 0.42 + 2.2, R = 15;
  plane.position.set(DX - 6 + Math.cos(a) * R, 19 + 0.4 * Math.sin(t * 1.3), -8 + Math.sin(a) * R * 0.7); plane.rotation.order = 'YXZ'; plane.rotation.set(0.3, Math.atan2(-Math.cos(a) * 0.7, -Math.sin(a)), 0);
  props.forEach(p => { p.rotation.x = t * 30; });
  rafts.forEach((g, i) => floatOn(g, g.userData.x, g.userData.z, t + i * 0.3, -0.05));
  vests.forEach((g, i) => { floatOn(g, g.userData.x, g.userData.z, t + i, 0.02); g.rotation.y = 0.5 * i + 0.1 * Math.sin(t + i); });
  floatOn(barrel, DX - 3.6, 1.2, t, 0.05); barrel.rotation.y = 0.6; barrel.rotation.x += 0.2 * Math.sin(t * 1.3);
  floatOn(rhib, DX - 7.6, 4.2, t, 0.0); rhib.rotation.y = 0.15; rhib.updateMatrixWorld(true);
  plane.visible = t < c[6] + 0.5;
  const lookRaft = t > W.balsas - 0.3;
  rescuer.pose(alive({ x: 0.4, y: 0.02, z: 0.15, face: lookRaft ? 0.25 : 0.4, squash: breathe(t, 3), blink: blinkAt(t, 0.8), crouch: 0.05,
    look: lookRaft ? V(DX - 8.2, 0.5, -3.2) : V(DX - 12, 2, 12),
    handL: rhib.localToWorld(V(0.75, 1.32, 0.4)), wL: 1, handR: rhib.localToWorld(V(0.85, 1.32, 0.15)), wR: lookRaft ? 0 : 1,
    ...moodAt(t, [[0, 'neutral'], [W.balsas, 'surprised'], [W.chalecos + 0.3, 'worried']]) }, t, 0.7));
  rescuer.head.getWorldPosition(T.h3); binoc.visible = !lookRaft; if (binoc.visible) { binoc.position.copy(T.h3).add(V(0.22, -0.02, 0.22)); binoc.rotation.y = 0.6; }
  k.glyphAt(qRes, T.h3, 0.45, 0.25, popIn(t, W.balsas + 0.2, W.chalecos + 0.6), 0.1 * Math.sin(t * 7));
  // barco grúa y el bote
  floatOn(tug, DX + 4, -5, t, 0, 0.5); tug.updateMatrixWorld(true);
  const pedTop = tug.localToWorld(V(8.2, 4.4, 0));
  cranebox.position.copy(pedTop); place(boom, pedTop, boomTip);
  const lift = t < W.sacan ? 0 : t < c[7] ? prog(t, W.sacan, W.botes + 0.3) * 2.6 : 2.6 + prog(t, c[7] + 0.1, W.encima) * 16.6;
  const waterY = seaH(DX + 18, 0, t);
  const hit = W.frente, swing = t > hit - 0.2 ? 0.35 * Math.exp(-2.2 * (t - hit + 0.2)) * Math.sin(9 * (t - hit + 0.2)) : 0;
  const by = t < W.sacan ? waterY - 0.25 : Math.max(waterY - 0.25 + lift, waterY - 0.25) + 0.05 * Math.sin(t * 2.2);
  dBoat.g.position.set(DX + 18, by, 0); dBoat.g.rotation.set(0.02 * Math.sin(t * 1.9), 0, (t < W.sacan ? 0.05 * Math.sin(t * 1.3) : 0.03 * Math.sin(t * 1.6)) + swing);
  dBoat.g.updateMatrixWorld(true);
  dBoat.top(0, T.a); dBoat.top(1, T.b); T.c.copy(T.a).add(T.b).multiplyScalar(0.5).add(V(0, 2.2, 0));
  const hookOn = t > W.dos;
  tugCables.forEach(m => { m.visible = hookOn; });
  if (hookOn) { place(tugCables[0], T.c, T.a); place(tugCables[1], T.c, T.b); place(tugCables[2], boomTip, T.c); }
  dBoat.glints.forEach((m, i) => { dBoat.top(i, T.d); k.glyphAt(m, T.d, 0.3, 0.3, popIn(t, W.pernos - 0.05 + i * 0.12, c[9]) * (0.75 + 0.25 * Math.sin(t * 14 + i)), t * 2); });
  drip.forEach((m, i) => { const d = m.userData, u = ((t * d.sp + i / drip.length) % 1); m.visible = t > W.sacan + 0.2 && t < c[8]; if (!m.visible) return; m.position.set(DX + 18 + d.x, by - 0.7 - u * Math.max(1, by - waterY), 0.6 * Math.sin(i)); });
  craneMan.pose(alive({ x: 9.2, y: 2.52, z: 1.5, face: 0.9, squash: breathe(t, 4), blink: blinkAt(t, 0.2), look: dBoat.g.position.clone(),
    handR: t > W.sacan - 0.2 ? tug.localToWorld(V(9.6, 4.8 + 0.1 * Math.sin(t * 4), 1.8)) : null, wR: 1, handL: tug.localToWorld(V(8.8, 3.6, 1.3)), wL: 0.8,
    ...moodAt(t, [[0, 'effort'], [W.botes, 'surprised'], [c[7], 'neutral']]) }, t, 0.3));
  // regla
  const rk = t < c[7] - 0.1 ? 0 : back(lin(t, c[7] - 0.1, c[7] + 0.5));
  ruler.visible = rk > 0.01; ruler.scale.set(1, Math.max(rk, 0.001), 1); ruler.position.y = seaH(DX + 14, 1.2, t) * 0.3;
  // flecha de adelante hacia atrás sobre el bote
  const ak = popIn(t, W.doblados8 - 0.2, c[9] + 0.1);
  arrow.visible = ak > 0.01; if (arrow.visible) { arrow.scale.setScalar(Math.max(ak, 0.001) * 0.75); arrow.position.set(DX + 18 + 0.9 - 1.6 * ((t - W.doblados8) * 0.8 % 1), by + 2.9, 0.4); }
  // la ola que le pega de frente
  const wOn = t > c[9] - 0.2;
  dBoat.g.getWorldPosition(T.h1);
  k.glyphAt(bangBoat, T.h1, -2.6, 3.8, popIn(t, hit + 0.1, c[10]), 0.1 * Math.sin(t * 8));
  if (wOn) sprayAt(t, hit - 0.05, c[10] - 0.4, T.h1.clone().add(V(1.5, 1.5, 0)), { up: 8, side: 6, dir: -1, life: 1.2 });
  return wOn;
}
function poseF(t, on) {
  gF.visible = on; if (!on) { bangTech.visible = false; return; }
  const shake = win(t, W.pasa - 0.2, c[14], 0.15) * 0.08;
  rig.position.set(shake * Math.sin(t * 37), shake * 0.6 * Math.sin(t * 29), 0);
  rig.updateMatrixWorld(true);
  const bk = t < W.laser - 0.2 ? 0 : prog(t, W.laser - 0.2, W.laser + 0.2);
  const bx = FX + 5 + rig.position.x, bz = 4.6, wy = seaH(bx, bz, t), top = DECK - 1.45 + rig.position.y;
  beam.visible = bk > 0.01; if (beam.visible) { beam.position.set(bx, wy + (top - wy) * (1 - bk / 2) - (top - wy) * (1 - bk) / 2, bz); beam.scale.set(1, Math.max((top - wy) * bk, 0.01), 1); beam.position.y = top - (top - wy) * bk / 2; }
  beamDot.visible = bk > 0.95; beamDot.position.set(bx, wy + 0.06, bz); beamDot.scale.setScalar(0.8 + 0.2 * Math.sin(t * 20));
  drawMon(t);
  const big = t > spikeT - 0.1;
  tech.pose(alive({ x: FX + 0.75, y: DECK, z: 0.45, face: big ? 0.05 : -0.55 + 0.1 * Math.sin(t * 1.5), squash: breathe(t, 5) * settle(t, spikeT, 0.1), blink: blinkAt(t, 0.5),
    look: big ? V(FX + 0.6, DECK + 1.5, 9) : t > c[13] - 0.2 ? V(MON.x, MON.y, MON.z) : V(FX + 5, DECK - 1, 4.6), lean: big ? -0.12 : 0, crouch: big ? 0.1 : 0,
    handR: big ? V(FX + 1.35, DECK + 1.07, 1.35) : V(FX + 1.0, DECK + 0.95 + 0.04 * Math.sin(t * 4), 0.95), wR: big ? 1 : 0.6,
    handL: big ? V(FX + 0.25, DECK + 1.07, 1.35) : (t > c[13] - 0.2 ? V(MON.x + 0.9, MON.y - 0.2, MON.z) : V(FX + 0.45, DECK + 0.9, 0.8)), wL: big ? 1 : t > c[13] - 0.2 ? 1 : 0.5,
    ...moodAt(t, [[0, 'neutral'], [W.doce, 'neutral'], [W.golpe, 'worried'], [spikeT, 'surprised']]) }, t, 0.9));
  tech.head.getWorldPosition(T.h1); k.glyphAt(bangTech, T.h1, 0.45, 0.25, popIn(t, spikeT + 0.1, c[14] + 0.3), 0.1 * Math.sin(t * 8));
  const wOn = t > W.golpe - 0.6;
  if (wOn) sprayAt(t, W.pasa - 0.1, c[14] - 0.2, V(FX + 9 - (t - W.pasa) * 14, DECK - 2, -1), { up: 5, side: 3, dir: -1, life: 1.0 });
  return wOn;
}
function poseG(t, on) {
  gG.visible = on; if (!on) { wowKid.visible = false; return; }
  updateWater(t);
  duck.position.set(WAT.cx + 0.75 + 0.05 * Math.sin(t * 1.3), TUB.wl + tubH(0.75, 0.15, t) + 0.05, WAT.cz + 0.15); duck.rotation.set(0.15 * Math.sin(t * 3), 2.6, 0.15 * Math.sin(t * 2.4));
  const pushing = t > W.olitas - 0.6 && t < W.salta - 0.1;
  const hx = sx => V(WAT.cx + sx + (pushing ? 0.12 * Math.sin(t * 7 + (sx > 0 ? PI : 0)) : 0), TUB.wl + 0.05 + (pushing ? 0.04 * Math.abs(Math.sin(t * 7)) : 0.12), WAT.cz - 0.15);
  const surpr = t > W.salta;
  kid.pose(alive({ x: 0, z: 0, face: 0, crouch: 0.15, lean: surpr ? -0.05 : 0.32, squash: breathe(t, 6) * settle(t, W.salta, 0.1), blink: blinkAt(t, 0.1), y: hop(t, W.salta + 0.05, 0.08),
    look: surpr ? V(GX, 1.6, 4) : V(WAT.cx, TUB.wl, WAT.cz + 0.1), handL: surpr ? V(GX - 0.5, 1.35, -1.3) : hx(-0.6), wL: 1, handR: surpr ? V(GX + 0.5, 1.35, -1.3) : hx(0.6), wR: 1,
    ...moodAt(t, [[0, 'happy'], [W.punto, 'neutral'], [W.salta, 'surprised']]) }, t, 1.5));
  kid.head.getWorldPosition(T.h1); k.glyphAt(wowKid, T.h1, 0.35, 0.2, popIn(t, W.salta + 0.1, c[15]), 0.1 * Math.sin(t * 8));
  tubDrops.forEach((m, i) => { const u = t - (W.salta + 0.05), d = m.userData; m.visible = u > 0 && u < 0.9; if (!m.visible) return;
    m.position.set(WAT.cx + Math.cos(d.a) * d.s * u * 1.3, TUB.wl + 0.2 + 1.0 * u - 2.2 * u * u, WAT.cz + Math.sin(d.a) * d.s * u * 0.8); });
}
function poseI(t, on) {
  gI.visible = on; if (!on) return;
  sat.position.set(IX - 7 + 0.9 * (t - c[15]), 34 + 0.3 * Math.sin(t), -14); sat.rotation.set(0.25, -0.35 + 0.05 * Math.sin(t * 0.7), 0.1 * Math.sin(t * 0.5));
  const nP = PINGS.filter(p => t > p.t).length; drawSat(nP);
  scan.visible = t < c[16]; scan.position.set(sat.position.x, sat.position.y - 17.5, sat.position.z); scan.material.opacity = 0.1 + 0.04 * Math.sin(t * 5);
  PINGS.forEach((p, i) => { const g = pingMs[i], on2 = t > p.t && t < c[16] + 0.5; g.visible = on2; if (!on2) return; const u = ((t - p.t) * 0.9) % 1;
    g.position.set(p.x, seaH(p.x, p.z, t) + 0.1, p.z); g.children[0].scale.setScalar(back(lin(t, p.t, p.t + 0.3))); g.children[1].scale.setScalar(0.6 + 2 * u); g.children[1].material.opacity = 1 - u; });
  floatOn(buoy, IX, 0, t, -0.1, 1.6); buoy.userData.lt.material.color.set(Math.sin(t * 4) > 0.3 ? 0xfff2b0 : 0xb09040);
  floatOn(wreath, IX + 1.8, 1.1, t + 0.4, 0.02, 1.4); wreath.rotation.y = 0.2 * Math.sin(t * 0.4);
  gulls.children.forEach((g, i) => { const d = g.userData, u = ((t * 0.07 + d.off * 0.1) % 1); g.position.set(IX - 30 + 60 * u, 14 + i * 2.5 + Math.sin(t + d.off), -40 - i * 6); const f = 0.5 * Math.sin(t * 7 + d.off); g.children[0].rotation.z = f; g.children[1].rotation.z = -f; });
}

// =====================================================================================
// cámara
// =====================================================================================
const Sh = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const SB = toWorld;  // (los puntos del buque se dan en coordenadas del buque en reposo)
const shots = [
  // A: tormenta, el buque y la pared de agua (cuadro 0 ya viajando)
  Sh(0, [24, 9, 68], [39, 17, -6]),
  Sh(2.3, [27, 11, 57], [39, 18, -6], { glide: true }),
  Sh(4.2, [-10, 22.5, 16], [-19.8, 20.0, 5.8], { glide: true }),
  Sh(5.0, [-15.2, 21.0, 11.4], [-19.9, 19.9, 5.8]),
  Sh(6.2, [-17, 15, 26], [-23.6, 13.4, 6.4], { glide: true }),
  Sh(W.ganchos - 0.1, [-22.0, 15.2, 21.5], [-23.6, 13.8, 6.4]),
  // B: los expertos se burlan
  Sh(c[2], [BXo - 0.95, 1.5, 6.6], [BXo - 0.95, 1.25, -0.6], { cut: true }),
  Sh(W.una2, [BXo - 0.2, 1.55, 3.0], [BXo - 0.2, 1.35, -0.8]),
  Sh(W.cuento, [BXo - 1.55, 1.55, 3.0], [BXo - 1.55, 1.35, -0.7], { glide: true }),
  // A: el buque entero; viaje hasta el puente
  Sh(c[3], [-62, 14, 58], [-12, 13, 0], { cut: true }),
  Sh(W.antes, [-4, 24, 15], [-20, 21, 0], { glide: true }),
  Sh(W.aviso + 0.1, [-15.4, 20.8, 2.0], [-20.8, 20.25, 0.4], { glide: true }),
  Sh(c[4], [-16.9, 20.85, 0.2], [-19.4, 20.6, -1.3]),
  Sh(W.cortadas, [-17.0, 20.65, 2.2], [-20.75, 20.3, 0.55]),
  Sh(W.silencio, [-14.6, 21.2, 2.4], [-21.0, 20.6, 0.2]),
  // D: la búsqueda
  Sh(c[5], [DX - 14, 3.5, 30], [DX - 7, 14, -4], { cut: true }),
  Sh(W.balsas - 0.2, [DX - 7, 4.4, 13.5], [DX - 7, 0.9, -3], { glide: true }),
  Sh(W.chalecos, [DX - 4.6, 3.0, 8.5], [DX - 4.8, 0.5, -0.5], { glide: true }),
  Sh(W.barril + 0.3, [DX - 3.2, 2.2, 6.6], [DX - 3.4, 0.6, 1.5]),
  Sh(W.sacan - 0.3, [DX + 12, 7, 32], [DX + 14, 6.5, -2], { glide: true }),
  Sh(W.sacan + 0.4, [DX + 17, 5.2, 15], [DX + 17, 3.3, 0]),
  Sh(c[7], [DX + 22, 7, 44], [DX + 17, 9, 0]),
  Sh(W.encima, [DX + 21, 19, 24], [DX + 17, 19.6, 0], { glide: true }),
  Sh(c[8], [DX + 18.4, 22.6, 13.5], [DX + 18, 20.8, 0]),
  Sh(W.doblados8, [DX + 15.5, 22.2, 12.5], [DX + 18.2, 20.8, 0], { glide: true }),
  Sh(c[9], [DX + 30, 13, 56], [DX + 22, 14, 0]),
  Sh(W.veinte9, [DX + 24, 21, 21], [DX + 19.5, 19.5, 0]),
  // B: la campana y el sello
  Sh(c[10], [BOARD.x - 0.1, 1.6, 6.8], [BOARD.x - 0.1, 1.45, -1.5], { cut: true }),
  Sh(W.ola10 + 0.3, [BOARD.x + 0.9, 1.45, 2.9], [BOARD.x + 0.9, 1.3, -2.2]),
  Sh(W.vez, [BOARD.x, 2.25, 4.4], [BOARD.x, 2.15, -2.2]),
  Sh(c[11], [BXo - 1.1, 1.75, 4.1], [BXo - 1.1, 1.1, -0.2]),
  Sh(W.hecho - 0.15, [BXo - 1.05, 1.65, 3.3], [BXo - 1.05, 1.12, -0.1]),
  // F: la plataforma
  Sh(c[12], [FX + 34, 9, 62], [FX + 2, 12, -6], { cut: true }),
  Sh(W.laser - 0.1, [FX + 10, 16.5, 12], [FX + 5, 14.2, 4.6], { glide: true }),
  Sh(W.norte, [FX + 9, 6, 16], [FX + 5, 3, 4.6], { glide: true }),
  Sh(c[13], [FX - 1.4, DECK + 1.75, 7.4], [FX - 1.4, DECK + 1.5, 0.6]),
  Sh(W.golpe - 0.1, [FX + 30, 9, 58], [FX + 0, 10, -4]),
  Sh(W.veinticinco - 0.15, [FX - 1.4, DECK + 1.6, 7.0], [FX - 1.4, DECK + 1.55, 0.6]),
  Sh(W.medio - 0.1, [FX + 0.6, DECK + 1.6, 4.6], [FX + 0.7, DECK + 1.35, 0.4], { glide: true }),
  // G: la bañera
  Sh(c[14], [GX, 1.75, 3.3], [GX, 0.85, -1.0], { cut: true }),
  Sh(W.olitas, [GX, 1.85, 2.4], [GX, 0.95, -1.0]),
  Sh(W.punto, [GX + 0.5, 2.0, 1.9], [GX, 0.85, -1.0], { glide: true }),
  Sh(W.salta - 0.1, [GX, 1.5, 2.6], [GX, 1.05, -1.2]),
  // I: satélite, boya, la ola que vuelve
  Sh(c[15], [IX + 1, 3, 20], [IX - 2, 28, -12], { cut: true }),
  Sh(W.diez15, [IX - 1, 27, 2], [IX - 2.5, 33.5, -14], { glide: true }),
  Sh(W.veinticinco15, [IX + 2, 10, 30], [IX - 2, 0, -20]),
  Sh(c[16], [IX + 1.4, 2.6, 8.5], [IX + 0.8, 1.0, 0], { glide: true }),
  Sh(W.explic, [IX + 1.5, 3.2, 12], [IX + 0.8, 2.0, 0]),
  Sh(W.gigante - 0.1, [IX + 1, 2.6, 16], [IX + 2, 11, -30], { glide: true }),
  Sh(c[17], [IX + 3, 2.2, 22], [IX + 2, 14, -30]),
];
k.shots(shots);

// ---------------- carteles grandes (3; ninguno antes de 2,5 s) ----------------
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.08'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: 'LA ÚNICA PISTA', big: true, off: [540, 330], from: Math.max(2.6, W.pista - 0.25), to: c[2] - 0.1 }), 82);
multi(tag({ text: 'MAR DEL NORTE\n1995', big: true, off: [540, 320], from: W.plataforma - 0.2, to: c[13] - 0.1 }), 80);
multi(tag({ text: 'MS MÜNCHEN\nDICIEMBRE 1978\n28 TRIPULANTES', big: true, off: [540, 360], from: c[16] + 0.1, to: c[17] - 0.1 }), 70);
tag({ text: 'Expertos', at: () => T.h2, off: [-120, -250], from: W.expertos, to: W.una2 - 0.15 });
tag({ text: 'Pernos', at: () => dBoat.top(1, T.b), off: [-210, -260], from: W.pernos, to: W.doblados8 - 0.2 });

// ---------------- sonidos ----------------
sfx(0.04, 'splash', 0.45); sfx(W.desap, 'whoosh', 0.35); sfx(W.doblados1, 'clang', 0.45);
sfx(W.una2, 'pop', 0.4);
sfx(c[3] + 0.2, 'splash', 0.35); sfx(W.aviso, 'tap', 0.4); sfx(W.llamadas, 'tap', 0.4); sfx(W.cortadas, 'tap', 0.5);
sfx(c[5] + 0.3, 'whoosh', 0.4); sfx(W.balsas, 'splash', 0.3);
sfx(W.sacan + 0.1, 'splash', 0.55); sfx(c[7] + 0.1, 'roll', 0.4);
sfx(c[8] - 0.02, 'riser_to', 0.8); sfx(c[8], 'boom', 0.35); sfx(W.doblados8, 'clang', 0.5);
sfx(W.frente - 0.1, 'splash', 0.75); sfx(W.frente, 'thud', 0.6);
sfx(W.vez, 'tap', 0.4); sfx(W.hecho - 0.08, 'thud', 0.75);
sfx(W.laser, 'hiss', 0.35);
sfx(W.veinticinco - 0.02, 'riser_to', 0.85); sfx(W.veinticinco, 'boom', 0.5); sfx(W.pasa, 'splash', 0.6);
sfx(W.olitas, 'splash', 0.3); sfx(W.salta, 'splash', 0.55);
sfx(W.satelites, 'tap', 0.3); sfx(W.diez15, 'pop', 0.4);
sfx(W.gigante - 0.3, 'riser_to', 0.6); sfx(c[17] + 0.05, 'splash', 0.5);

// ---------------- la ola gigante: dónde está en cada lugar ----------------
function poseWave(t, z, dOn, fOn) {
  let on = false;
  if (z === 'A' && t < c[2]) {
    on = true; const r = 1.1 + 0.25 * prog(t, 0, 4.5);
    wave.position.set(51 - 4 * prog(t, 0, 6), -3 + 1.2 * Math.sin(t * 0.9), -7); wave.rotation.set(0, PI, 0); wave.scale.set(1.05, r, 0.28);
    wave.updateMatrixWorld(true); wave.localToWorld(T.a.set(12, 21, 62)); sprayAt(t, -2, c[2], T.a, { up: 5, side: 4, dir: -1, life: 1.2 });
  } else if (z === 'D' && dOn) {
    on = true; const u = prog(t, c[9] - 0.2, W.frente + 0.1), down = prog(t, W.altura, c[10] + 0.2);
    wave.position.set(DX + 46 - 19.5 * u, -1.5 - 8 * down, -9); wave.rotation.set(0, PI, 0); wave.scale.set(0.6, Math.max(0.05, 0.25 + 0.65 * u - 0.5 * down), 0.12);
  } else if (z === 'F' && fOn) {
    on = true; const u = lin(t, W.golpe - 0.6, c[14]);
    wave.position.set(FX + 40 - 75 * u, -2, -6); wave.rotation.set(0, PI, 0); wave.scale.set(0.7, 0.55 * win(t, W.golpe - 0.6, c[14] + 0.2, 0.5), 0.3);
  } else if (z === 'I' && t > W.gigante - 0.6) {
    on = true; const r = prog(t, W.gigante - 0.6, c[17] + 0.8);
    wave.position.set(IX - 12, -3 + 1.5 * r, -34 + 6 * prog(t, c[17] - 0.2, END)); wave.rotation.set(0, -PI / 2 + 1.2, 0); wave.scale.set(1.0, 0.2 + 1.1 * r, 1);
    if (t > c[17]) { wave.updateMatrixWorld(true); wave.localToWorld(T.a.set(12, 23, 0)); sprayAt(t, c[17], END, T.a, { up: 7, side: 6, dir: 1, life: 1.4 }); }
  }
  wave.visible = on;
  if (!on && !(z === 'D' && dOn) && !(z === 'F' && fOn)) spray.forEach(m => { m.visible = false; });
}

k.follow(t => { const z = ZONE(t); return z === 'A' ? (t < c[2] ? T.h1 : T.h2) : z === 'B' ? T.h1 : z === 'D' ? V(DX + 18, 10, 0) : z === 'F' ? T.h1 : z === 'G' ? T.h1 : V(IX, 1, 0); });
k.run(t => {
  const z = ZONE(t);
  SP = SEAP[z] || SEAP.A;
  for (const key of Object.keys(SKY)) SKY[key].visible = key === z || ((z === 'B' || z === 'G') && key === 'A');
  scene.fog = FOG[z] || null;
  const L = LIGHT[z]; amb.color.set(L[0]); amb.intensity = L[1]; k.light.sun.color.set(L[2]); k.light.sun.intensity = L[3];
  const outdoors = z !== 'B' && z !== 'G';
  sea.visible = farSea.visible = outdoors;
  updateRain(t, z === 'A');
  poseA(t, z === 'A');
  poseB(t, z === 'B');
  const dOn = poseD(t, z === 'D');
  const fOn = poseF(t, z === 'F');
  poseG(t, z === 'G');
  poseI(t, z === 'I');
  spray.forEach(m => { if (!(z === 'D' && dOn) && !(z === 'F' && fOn) && z !== 'A' && !(z === 'I' && t > c[17])) m.visible = false; });
  poseWave(t, z, dOn, fOn);
  if (outdoors) { const sh = shots.reduce((p, s) => s.t <= t ? s : p, shots[0]); updateSea(t, sh.look[0], sh.look[2] - 10); }
});
