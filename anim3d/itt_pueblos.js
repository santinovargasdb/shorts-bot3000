// inthistown — itt_pueblos (13-dic): ULTRACORTO EN BUCLE (~7 s). "En este pueblo hay un pueblo. En ese pueblo hay un pueblo. En ese pueblo hay un pueblo."
// Microtendencia "In My Town There's A Town" (@Kirblx): UNA toma cenital sin cortes con zoom continuo hacia el centro; en el centro de cada
// pueblo redondo está el MISMO pueblo, 3 veces más chico (efecto Droste). Lo nuestro: Lola en la plaza de cada nivel, saludando.
//
// BUCLE PERFECTO: la cámara queda QUIETA y lo que se agranda es el mundo. El cuadro depende solo de u = (cuadro mod N) / N:
//  - fase de zoom φ = (3u) mod 1; el nivel k (k = -1 … 7, de afuera hacia adentro) mide R0 · 3^(φ − k). Al pasar φ de 1 a 0 cada nivel
//    ocupa exactamente el lugar del anterior (todos son iguales), así que el zoom tiene velocidad logarítmica constante y no hay salto;
//  - autos, gente y Lola se mueven con funciones periódicas de u (período = duración del video o un divisor), y los tres niveles
//    comparten las MISMAS matrices de instancias (están sincronizados, como exige el Droste);
//  - el cuadro N (el que seguiría al último) es idéntico al cuadro 0.
// Lola se posa con snap() en cada cuadro (sin resortes con memoria) y con un tiempo fijo para el parpadeo: no arrastra estado entre cuadros.
// Pueblo redondo propio (aditivo, en este archivo): puebloDenso de lib/itt.js es de calles en cuadrícula y la referencia es de anillos.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS } from '/lib/blocky.js';
import { prepararRender } from '/lib/pueblo.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const k = await setup(EP, { fov: 78 });
const { scene, camera, renderer, timing } = k;
prepararRender(renderer);
renderer.toneMapping = THREE.NoToneMapping;
for (const o of [...scene.children]) if (o.isLight || (o.isObject3D && o.type === 'Object3D' && !o.children.length)) scene.remove(o);
scene.background = new THREE.Color(0x8fd05c); scene.fog = null;

const PI = Math.PI, TAU = 2 * PI;
const N = timing.N ?? Math.round(timing.duration * 30);          // cuadros del video (múltiplo de 3)
const NL = N / 3;                                                // cuadros por nivel de zoom
const ESC = 3;                                                   // factor de escala entre niveles
const R0 = 10;                                                   // radio del nivel 0 cuando φ = 0 (borde exterior de su avenida)
const MITAD_ALTO = 1.45 * R0;                                    // medio alto del cuadro sobre el piso con φ = 0 (como la referencia)

// ---------------- cámara cenital fija ----------------
const FOV = 78, H = MITAD_ALTO / Math.tan(FOV / 2 * PI / 180);
camera.fov = FOV; camera.near = 4; camera.far = 90; camera.updateProjectionMatrix();
camera.position.set(0, H, 0); camera.up.set(0, 0, -1); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();

// ---------------- luz (la de los escenarios v4: hemi 1,75 × 0,72; sol 1,75 × 1,25) ----------------
scene.add(new THREE.HemisphereLight(0xdcefff, 0xa9c48a, 1.26));
const sol = new THREE.DirectionalLight(0xfff0d2, 2.19);
sol.position.set(-14, 40, -11); sol.target.position.set(0, 0, 0); scene.add(sol, sol.target);
sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096);
Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 }); sol.shadow.camera.updateProjectionMatrix();
sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.012;

// ---------------- utilidades ----------------
const hh = (i, q) => { const x = Math.sin(i * 127.1 + q * 311.7) * 43758.5453; return x - Math.floor(x); };
const caja = new THREE.BoxGeometry(1, 1, 1), bola = new THREE.SphereGeometry(1, 18, 12), cil = new THREE.CylinderGeometry(1, 1, 1, 14);
const techoGeo = (() => {                       // prisma: cumbrera a lo largo de x, cae hacia ±z; base y = 0, alto 1
  const v = [-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5, -0.5, 1, 0, 0.5, 1, 0];
  const idx = [0, 4, 1, 1, 4, 5, 3, 2, 4, 2, 5, 4, 0, 3, 4, 1, 5, 2, 0, 1, 2, 0, 2, 3];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx);
  const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng;
})();
const matBase = (o = {}) => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, ...o });
const _o = new THREE.Object3D(), _c = new THREE.Color();
function inst(geo, mat, lista, { sombra = true } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, lista.length));
  lista.forEach((q, i) => { _o.position.set(...q.p); _o.rotation.set(q.rx || 0, q.ry || 0, 0); _o.scale.set(...q.s); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); m.setColorAt(i, _c.set(q.c ?? 0xffffff)); });
  m.count = lista.length; m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false;
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  return m;
}
const anillo = (g, r0, r1, color, y = 0) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 192, 1), new THREE.MeshStandardMaterial({ color, roughness: 0.9 }));
  m.rotation.x = -PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); return m; };
const rot = (ox, oz, ry) => [ox * Math.cos(ry) + oz * Math.sin(ry), -ox * Math.sin(ry) + oz * Math.cos(ry)];
const yawHacia = (dx, dz) => Math.atan2(dx, dz);
const yawTangente = a => -a - PI / 2;          // eje x local tangente al anillo en el ángulo a (x = r cos a, z = r sin a)

// ---------------- UN nivel del pueblo (radio 1 = borde exterior de la avenida; el centro r < 1/3 queda libre para el nivel siguiente) ----------------
const PASTO = 0x8fd05c, PASTO2 = 0x80c450, BLANCO = 0xf4f1e8, BEIGE = 0xd9cba9, ASFALTO = 0x6b7184;
const R_LOLA = 0.632, A_LOLA = -PI / 2;          // Lola: plaza (anillo beige), arriba en pantalla, mirando al centro
function nivel() {
  const g = new THREE.Group(), din = {};
  // piso: pasto (casas) | cordón | plaza beige | cordón | pasto (faroles) | cordón | avenida | cordón
  anillo(g, 1 / 3, 0.55, PASTO); anillo(g, 0.55, 0.565, BLANCO); anillo(g, 0.565, 0.695, BEIGE); anillo(g, 0.695, 0.705, BLANCO);
  anillo(g, 0.705, 0.765, PASTO); anillo(g, 0.765, 0.78, BLANCO); anillo(g, 0.78, 0.985, ASFALTO); anillo(g, 0.985, 1.0, BLANCO);
  // baldosas de la plaza (dos filas) y línea amarilla punteada de la avenida
  const bald = [];
  for (const [rc, n] of [[0.598, 40], [0.663, 44]]) for (let i = 0; i < n; i++) { const a = (i + (n === 44 ? 0.5 : 0)) / n * TAU, arc = TAU * rc / n;
    bald.push({ p: [rc * Math.cos(a), 0.0012, rc * Math.sin(a)], s: [arc * 0.9, 0.0024, 0.058], ry: yawTangente(a), c: i % 2 ? 0xf2e8d0 : 0xebdec2 }); }
  g.add(inst(caja, matBase({ roughness: 0.85 }), bald, { sombra: false }));
  const lin = []; for (let i = 0; i < 44; i++) { const a = (i + 0.25) / 44 * TAU; lin.push({ p: [0.8825 * Math.cos(a), 0.001, 0.8825 * Math.sin(a)], s: [0.055, 0.002, 0.0085], ry: yawTangente(a), c: 0xffd84a }); }
  g.add(inst(caja, matBase({ roughness: 0.7 }), lin, { sombra: false }));
  // manchas de pasto y papelitos de colores (como la referencia)
  const manchas = [], papel = [];
  for (let i = 0; i < 70; i++) { const a = hh(i, 1) * TAU, r = i % 3 ? 0.36 + hh(i, 2) * 0.18 : 0.71 + hh(i, 2) * 0.05;
    manchas.push({ p: [r * Math.cos(a), 0.0008, r * Math.sin(a)], s: [0.012 + 0.02 * hh(i, 3), 0.0015, 0.008 + 0.012 * hh(i, 4)], ry: hh(i, 5) * PI, c: PASTO2 }); }
  g.add(inst(cil, matBase({ roughness: 0.95 }), manchas, { sombra: false }));
  const PAPEL = [0xffb3c7, 0xc9b3ff, 0xfff0a0, 0xb3e6ff, 0xffffff, 0xffc9a3];
  for (let i = 0; i < 150; i++) { const a = hh(i, 6) * TAU, r = i % 4 ? 0.37 + hh(i, 7) * 0.17 : 0.71 + hh(i, 7) * 0.05;
    papel.push({ p: [r * Math.cos(a), 0.0045, r * Math.sin(a)], s: [0.0045, 0.0045, 0.0045], c: PAPEL[i % PAPEL.length] }); }
  g.add(inst(bola, matBase({ roughness: 0.5 }), papel, { sombra: false }));
  // casas: 12 en ronda, mirando al centro (techos de colores vivos, paredes claras, puerta y ventanas al frente, chimenea)
  const PARED = [0xf7efdf, 0xfff7e8, 0xf3e6d3, 0xeef3f7], TECHO = [0xff6a3d, 0x8b5cf0, 0x3f86e8, 0x2fb5a3, 0xffb52e, 0xe8453c];
  const PUERTA = [0x2fb5a3, 0x8b5cf0, 0xe8453c, 0xffb52e, 0x3f86e8], casas = [], techos = [], puertas = [], vent = [], chim = [];
  for (let i = 0; i < 12; i++) {
    const a = (i + 0.5) / 12 * TAU, r = 0.462, X = r * Math.cos(a), Z = r * Math.sin(a), ry = yawHacia(-X, -Z);
    const w = 0.12, d = 0.1, h = 0.072;
    casas.push({ p: [X, h / 2, Z], s: [w, h, d], ry, c: PARED[i % 4] });
    techos.push({ p: [X, h, Z], s: [w * 1.12, 0.07, d * 1.2], ry, c: TECHO[i % 6] });
    let [dx, dz] = rot(-w * 0.16, d / 2 + 0.0015, ry); puertas.push({ p: [X + dx, h * 0.3, Z + dz], s: [w * 0.22, h * 0.6, 0.003], ry, c: PUERTA[(i * 2) % 5] });
    for (const fx of [0.2]) { [dx, dz] = rot(fx * w, d / 2 + 0.0015, ry); vent.push({ p: [X + dx, h * 0.58, Z + dz], s: [w * 0.24, h * 0.32, 0.003], ry, c: 0xbfe6ff }); }
    for (const fx of [-0.25, 0.25]) { [dx, dz] = rot(w / 2 + 0.0015, fx * d, ry); vent.push({ p: [X + dx, h * 0.58, Z + dz], s: [0.003, h * 0.3, d * 0.22], ry, c: 0xbfe6ff }); }
    [dx, dz] = rot(w * 0.28, -d * 0.2, ry); chim.push({ p: [X + dx, h + 0.035, Z + dz], s: [0.013, 0.035, 0.013], ry, c: 0xb5533f });
  }
  g.add(inst(caja, matBase(), casas), inst(techoGeo, matBase({ roughness: 0.55 }), techos), inst(caja, matBase(), puertas, { sombra: false }),
    inst(caja, matBase({ roughness: 0.3, emissive: 0x6fa8d8, emissiveIntensity: 0.15 }), vent, { sombra: false }), inst(caja, matBase(), chim));
  // árboles: entre las casas y dos rondas chicas
  const troncos = [], copas = [];
  const arbol = (X, Z, s, j) => { troncos.push({ p: [X, 0.016 * s, Z], s: [0.0055 * s, 0.032 * s, 0.0055 * s], c: 0x8a5a33 });
    copas.push({ p: [X, 0.05 * s, Z], s: [0.026 * s, 0.024 * s, 0.026 * s], c: [0x4caf3e, 0x5fbf4a, 0x3f9a3a, 0x6cc04a][j % 4] }); };
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = 0.462; arbol(r * Math.cos(a), r * Math.sin(a), 0.95, i); }
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU + 0.12, r = i % 2 ? 0.392 : 0.528; arbol(r * Math.cos(a), r * Math.sin(a), 0.75, i + 1); }
  g.add(inst(cil, matBase(), troncos), inst(bola, matBase({ roughness: 0.7 }), copas));
  // faroles (poste fino con sombrerito oscuro, como la referencia)
  const postes = [], gorros = [], luz = [];
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU, r = 0.735, X = r * Math.cos(a), Z = r * Math.sin(a);
    postes.push({ p: [X, 0.045, Z], s: [0.0032, 0.09, 0.0032], c: 0x2f3440 });
    gorros.push({ p: [X, 0.092, Z], s: [0.014, 0.006, 0.014], c: 0x2f3440 }); luz.push({ p: [X, 0.087, Z], s: [0.008, 0.004, 0.008], c: 0xfff3c4 }); }
  g.add(inst(cil, matBase(), postes), inst(cil, matBase(), gorros), inst(cil, matBase({ emissive: 0xffe9a3, emissiveIntensity: 0.4 }), luz, { sombra: false }));
  // ---- dinámicos: autos y gente (matrices compartidas entre niveles) ----
  const AUTO = [0xe8453c, 0xffc23a, 0xffffff, 0x3f86e8, 0x2fb5a3, 0xff8a3d];
  const autos = [];
  for (let i = 0; i < 6; i++) autos.push({ carril: 0.835, a0: i / 6 * TAU + 0.3, sent: 1, rep: 6, c: AUTO[i % 6] });
  for (let i = 0; i < 5; i++) autos.push({ carril: 0.932, a0: (i + 0.5) / 5 * TAU, sent: -1, rep: 5, c: AUTO[(i + 3) % 6] });
  const carro = inst(caja, matBase({ roughness: 0.45 }), autos.map(q => ({ p: [0, 0, 0], s: [1, 1, 1], c: q.c })));
  const cabina = inst(caja, matBase({ roughness: 0.3 }), autos.map(() => ({ p: [0, 0, 0], s: [1, 1, 1], c: 0xf4f7fb })));
  carro.userData.din = 'carro'; cabina.userData.din = 'cabina'; g.add(carro, cabina); din.carro = carro; din.cabina = cabina;
  const CAMISA = [0xe63946, 0x3fa7d6, 0xffd23a, 0x8cc76a, 0xb96bff, 0xff8a1f, 0xffffff, 0x2a9d8f], PANT = [0x2f3e5c, 0x4a4a55, 0x1d6fb8, 0x6b4a3a], PIEL = [0xf5cfae, 0xe8b186, 0xc68642, 0x8d5524], PELO = [0x2a1d14, 0x5a3a22, 0xd9b26a, 0x1a1a1a, 0x8a3a2a];
  const gente = [];
  for (let i = 0; i < 8; i++) gente.push({ modo: 'camina', r: 0.588, a0: i / 8 * TAU + 0.21, sent: -1, rep: 8, ph: hh(i, 11) * TAU });
  for (let i = 0; i < 8; i++) gente.push({ modo: 'camina', r: 0.676, a0: (i + 0.5) / 8 * TAU + 0.05, sent: 1, rep: 8, ph: hh(i, 12) * TAU });
  [[0.372, 0.9], [0.372, 3.3], [0.372, 5.1], [0.53, 1.7], [0.53, 4.2], [0.725, 0.15], [0.725, 2.6], [0.75, 3.9], [0.725, 5.55], [0.53, 2.75]]
    .forEach(([r, a], i) => gente.push({ modo: i % 3 === 0 ? 'saluda' : 'salta', r, a0: a, ph: hh(i, 13) * TAU }));
  gente.forEach((p, i) => { p.cam = CAMISA[Math.floor(hh(i, 21) * 8)]; p.pan = PANT[Math.floor(hh(i, 22) * 4)]; p.piel = PIEL[Math.floor(hh(i, 23) * 4)]; p.pelo = PELO[Math.floor(hh(i, 24) * 5)]; });
  const parte = (nombre, col) => { const m = inst(caja, matBase({ roughness: 0.5 }), gente.map(p => ({ p: [0, 0, 0], s: [1, 1, 1], c: p[col] }))); m.userData.din = nombre; g.add(m); din[nombre] = m; return m; };
  const [pL, pR, bL, bR, tor, cab, pel] = [['piernaL', 'pan'], ['piernaR', 'pan'], ['brazoL', 'cam'], ['brazoR', 'cam'], ['torso', 'cam'], ['cabeza', 'piel'], ['pelo', 'pelo']].map(([n, c]) => parte(n, c));
  // medidas de la gente (en radios de nivel): alto total ~0,05
  const PS = 1.7, LEG = 0.019 * PS, TOR = 0.017 * PS, HEAD = 0.012 * PS;
  const M = new THREE.Matrix4(), P = new THREE.Matrix4(), Q = new THREE.Matrix4(), S = new THREE.Matrix4(), RX = new THREE.Matrix4(), RZ = new THREE.Matrix4();
  const pieza = (mesh, i, base, px, py, pz, ang, len, sx, sz, rz = 0) => {       // pieza que cuelga de (px,py,pz) y gira ang en x (y rz en z)
    P.makeTranslation(px, py, pz); RX.makeRotationX(ang); RZ.makeRotationZ(rz); Q.makeTranslation(0, -len / 2, 0); S.makeScale(sx, len, sz);
    M.copy(base).multiply(P).multiply(RZ).multiply(RX).multiply(Q).multiply(S); mesh.setMatrixAt(i, M); };
  const B = new THREE.Matrix4(), Y = new THREE.Matrix4();
  const upd = u => {                       // u = 0..1 en todo el video (periódico)
    autos.forEach((q, i) => { const a = q.a0 + q.sent * (TAU / q.rep) * u, X = q.carril * Math.cos(a), Z = q.carril * Math.sin(a);
      const ry = yawHacia(-Math.sin(a) * q.sent, Math.cos(a) * q.sent);
      _o.position.set(X, 0.0135, Z); _o.rotation.set(0, ry, 0); _o.scale.set(0.036, 0.021, 0.072); _o.updateMatrix(); carro.setMatrixAt(i, _o.matrix);
      _o.position.set(X, 0.031, Z); _o.position.x += -0.004 * Math.sin(ry); _o.position.z += -0.004 * Math.cos(ry); _o.scale.set(0.031, 0.016, 0.036); _o.updateMatrix(); cabina.setMatrixAt(i, _o.matrix); });
    gente.forEach((p, i) => {
      let a = p.a0, X, Z, ry, y = 0, sw = 0, brL = 0, brR = 0, abreR = 0;
      if (p.modo === 'camina') {
        a += p.sent * (TAU / p.rep) * u; ry = yawHacia(-Math.sin(a) * p.sent, Math.cos(a) * p.sent);
        const fase = TAU * 14 * u + p.ph; sw = 0.55 * Math.sin(fase); y = 0.0012 * Math.abs(Math.cos(fase)); brL = -sw * 0.8; brR = sw * 0.8;
      } else {
        const fase = TAU * (p.modo === 'salta' ? 10 : 8) * u + p.ph;
        if (p.modo === 'salta') y = 0.008 * Math.max(0, Math.sin(fase));
        else abreR = -2.5 + 0.35 * Math.sin(fase);                        // saluda con el brazo derecho
      }
      X = p.r * Math.cos(a); Z = p.r * Math.sin(a); if (p.modo !== 'camina') ry = yawHacia(-X, -Z);
      Y.makeRotationY(ry); B.makeTranslation(X, y, Z).multiply(Y);
      pieza(pL, i, B, 0.0045 * PS, LEG, 0, sw, LEG, 0.0085 * PS, 0.0085 * PS); pieza(pR, i, B, -0.0045 * PS, LEG, 0, -sw, LEG, 0.0085 * PS, 0.0085 * PS);
      pieza(bL, i, B, 0.0128 * PS, LEG + TOR - 0.002 * PS, 0, brL, 0.0165 * PS, 0.0075 * PS, 0.0085 * PS, 0.05); pieza(bR, i, B, -0.0128 * PS, LEG + TOR - 0.002 * PS, 0, brR, 0.0165 * PS, 0.0075 * PS, 0.0085 * PS, abreR || -0.05);
      _o.position.set(0, LEG + TOR / 2, 0); _o.rotation.set(0, 0, 0); _o.scale.set(0.018 * PS, TOR, 0.0095 * PS); _o.updateMatrix(); M.copy(B).multiply(_o.matrix); tor.setMatrixAt(i, M);
      _o.position.set(0, LEG + TOR + HEAD / 2 + 0.0005 * PS, 0); _o.scale.set(HEAD, HEAD, HEAD); _o.updateMatrix(); M.copy(B).multiply(_o.matrix); cab.setMatrixAt(i, M);
      _o.position.set(0, LEG + TOR + HEAD + 0.0015 * PS, -0.001 * PS); _o.scale.set(HEAD * 1.06, 0.0035 * PS, HEAD * 1.04); _o.updateMatrix(); M.copy(B).multiply(_o.matrix); pel.setMatrixAt(i, M);
    });
    for (const m of Object.values(din)) m.instanceMatrix.needsUpdate = true;
  };
  return { g, din, upd };
}

// ---------------- niveles: el molde + 8 copias que comparten las matrices dinámicas ----------------
const molde = nivel(); molde.upd(0);
const K0 = -1, K1 = 7, LOLA_HASTA = 5, LOLA_H = 0.095;
const niveles = [];
const grupos = [];
for (let kk = K0; kk <= K1; kk++) {                 // primero todas las copias (antes de agregarle Lola al molde)
  const g = kk === K0 ? molde.g : molde.g.clone();
  if (g !== molde.g) g.traverse(o => { if (o.userData.din) o.instanceMatrix = molde.din[o.userData.din].instanceMatrix; });
  grupos.push(g);
}
for (let kk = K0; kk <= K1; kk++) {
  const g = grupos[kk - K0];
  scene.add(g);
  let lola = null;
  if (kk <= LOLA_HASTA) {
    lola = makeBlocky(LOOKS.lola); g.add(lola.root);
    lola.root.scale.setScalar(LOLA_H / LOOKS.lola.h); lola.root.position.set(R_LOLA * Math.cos(A_LOLA), 0, R_LOLA * Math.sin(A_LOLA));
    lola.root.rotation.y = yawHacia(-Math.cos(A_LOLA), -Math.sin(A_LOLA));        // mira al centro (y a la cámara, que está arriba del centro)
    lola.root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    lola.setFace('feliz');
  }
  niveles.push({ k: kk, g, lola });
}

// Lola saluda mirando para arriba (a cámara). Frecuencias enteras en el video: el saludo vuelve a empezar justo en el empalme.
const NW = Math.max(2, Math.round(1.35 * timing.duration / 2) * 2);
const poseLola = u => { const w = Math.sin(TAU * NW * u), h2 = Math.sin(TAU * (NW / 2) * u);
  return { armR: [0, 0, -2.55 + 0.42 * w], armL: [0, 0, 0.1], torso: [-0.12, 0, 0.05 + 0.025 * w], head: [-0.5, 0, -0.06 + 0.05 * h2], hips: [0, 0, -0.02], legL: [0, 0, 0.03], legR: [0, 0, -0.03] }; };

window.renderFrame = t => {
  const i = Math.round(t * 30), iu = ((i % N) + N) % N, u = iu / N, phi = (iu % NL) / NL;
  molde.upd(u);
  const p = poseLola(u);
  for (const nv of niveles) {
    nv.g.scale.setScalar(R0 * Math.pow(ESC, phi - nv.k));
    if (nv.lola) { nv.lola.pose(p); nv.lola.snap(); nv.lola.update(0.37); }
  }
  renderer.render(scene, camera);
};
window.DEBUG = { N, NL, H: +H.toFixed(3), NW };
window.renderFrame(0); window.ready = true;
