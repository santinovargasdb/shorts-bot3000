// Hoja de look de "inthistown": Lola, sus caras y poses, la escala con los vecinos y cada escenario.
// renderFrame(i): cada segundo entero es una toma distinta (ver TOMAS). Cuadros sueltos:
//   python -m anim3d.render itt_lookdev stills 0 1 2 3 4 5 6 7 8 9 10 11 --cols 6
import * as THREE from 'three';
import { makeStage } from '/lib/kit.js';
import { makeBlocky, LOOKS, ANIM } from '/lib/blocky.js';
import { calle, plaza, casaLola, fiesta, panaderia, cancha, prepararRender } from '/lib/pueblo.js';

await document.fonts.load('800 100px Montserrat');
const { renderer, scene, camera } = makeStage({ fov: 38 });
prepararRender(renderer);
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- estudio: fondo liso con sombra en el piso ----
const estudio = new THREE.Group(); scene.add(estudio);
const BG = new THREE.Color(0xdfe6ec);
{ const hemi = new THREE.HemisphereLight(0xf2f7ff, 0xc9c2ba, 2.05), sun = new THREE.DirectionalLight(0xfff3df, 1.8);
  sun.position.set(-4, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 30 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0xd3dbe3, roughness: 1 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true;
  estudio.add(hemi, sun, floor); }

// ---- elenco ----
const lola = makeBlocky(LOOKS.lola); scene.add(lola.root);
const pool = new Map();
const actor = (key, look) => { if (!pool.has(key)) { const c = makeBlocky(look); scene.add(c.root); pool.set(key, c); } return pool.get(key); };
const esc = {};                                          // escenarios: se arman la primera vez que se piden
const escena = (key, make) => { if (!esc[key]) esc[key] = make(); return esc[key]; };

/** Simula el último segundo antes de t (para que coletas, mochila y resortes lleguen asentados al cuadro). */
function correr(t, cast) {
  for (let k = 30; k >= 0; k--) { const tt = t - k / 30; for (const [c, fn] of cast) { const p = fn(tt, c); if (p) c.pose(p); c.update(tt); } }
}
const put = (c, x, z, ry = 0, y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = ry; return c; };
function cam(pos, look) { camera.position.copy(pos); camera.lookAt(look); camera.updateMatrixWorld(); }

const CARAS = ['neutral', 'feliz', 'picara', 'enojada', 'sorprendida', 'aburrida', 'grito', 'ojos_cerrados'];
const QUIETA = 0.75;                                     // instante sin parpadeo
function enEstudio() { for (const k in esc) esc[k].group.visible = false; estudio.visible = true; scene.background = BG; scene.fog = null; }
function enEscena(e) { for (const k in esc) esc[k].group.visible = esc[k] === e; estudio.visible = false; e.activar(); }
const ACC = { wave: ANIM.wave, talk: ANIM.talk, listen: ANIM.listen, dance: ANIM.dance, cheer: ANIM.cheer, idle: ANIM.idle, hip: ANIM.hipHands, cross: ANIM.crossArms };

/** Vecinos haciendo lo suyo en los anchors del escenario. lista: [clave, look, nº de anchor, acción, giro, cara] */
function vecinos(e, lista) {
  return lista.map(([key, look, i, accion, ry, cara], n) => {
    const c = actor(key, look), p = e.anchors.vecinos[i]; put(c, p.x, p.z, ry, p.y); c.setFace(cara || 'feliz');
    return [c, tt => ACC[accion](tt, n * 1.7)];
  });
}
let ANCHA = false;
function tomaEscena(e, t, { lolaPose, lolaCara = 'picara', lolaRy = 0.25, lista = [], camPos = null, mira = null, extra = [] }) {
  enEscena(e); const a = e.anchors;
  put(lola, a.lola.x, a.lola.z, lolaRy); lola.setFace(lolaCara);
  correr(t, [[lola, lolaPose], ...vecinos(e, lista), ...extra]); e.update(t); e.follow(a.foco);
  if (ANCHA) cam(a.camB, a.miraB); else cam(camPos || a.camA, mira || a.miraA);
}
function grupo(lista, t = QUIETA) {                      // [clave, look, x, z, acción, cara]
  return lista.map(([k, look, x, z, ac, cara], n) => { const c = put(actor(k, look), x, z, -x * 0.22); c.setFace(cara || 'neutral'); return [c, tt => ACC[ac](tt, n * 1.7)]; });
}
const V1 = LOOKS.vecino(1), V2 = LOOKS.vecino(2), V3 = LOOKS.vecino(3), V4 = LOOKS.vecino(4), V5 = LOOKS.vecino(5), V6 = LOOKS.vecino(6);
const fiesteros = () => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => ['f' + i, { ...LOOKS.vecino(i + 10), gorro: i % 2 ? 'fiesta' : null, gorroColor: [0xff4fa3, 0x35e0d0, 0xffd23a][i % 3] }, i - 1, i % 3 === 0 ? 'cheer' : 'dance', (i % 2 ? 1 : -1) * 0.5 + (i - 5) * -0.1, i % 2 ? 'risa' : 'feliz']);
const CUERPO = [V(0, 0.66, 2.55), V(0, 0.6, 0)];

const TOMAS = {
  // 0-3: vuelta completa
  ...Object.fromEntries([0, -0.75, -PI / 2, PI].map((ry, i) => [i, () => { enEstudio(); put(lola, 0, 0, ry); lola.setFace('neutral'); correr(QUIETA, [[lola, tt => ANIM.idle(tt)]]); cam(...CUERPO); }])),
  // 4-11: caras
  ...Object.fromEntries(CARAS.map((c, i) => [4 + i, () => { enEstudio(); put(lola, 0, 0, 0.18); lola.setFace(c); correr(QUIETA, [[lola, tt => ({ ...ANIM.idle(tt), head: [0, 0, c === 'picara' ? 0.1 : 0] })]]); cam(V(0.1, 1.0, 1.6), V(0, 0.93, 0)); }])),
  // 12-15: poses (mitad del ciclo)
  12: () => { enEstudio(); put(lola, 0, 0, -0.75); lola.setFace('feliz'); correr(3.0, [[lola, tt => ANIM.walk(tt + 0.07)]]); cam(...CUERPO); },
  13: () => { enEstudio(); put(lola, 0, 0, -0.9); lola.setFace('picara'); correr(3.0, [[lola, tt => ANIM.run(tt + 0.06)]]); cam(...CUERPO); },
  14: () => { enEstudio(); put(lola, 0, 0, 0.2); lola.setFace('risa'); correr(3.25, [[lola, tt => ANIM.dance(tt)]]); cam(...CUERPO); },
  15: () => { enEstudio(); put(lola, 0, 0, -0.35); lola.setFace('enojada'); correr(QUIETA, [[lola, tt => ANIM.crossArms(tt)]]); cam(...CUERPO); },
  // 16: escala con vecinos y un adulto
  16: () => { enEstudio(); lola.setFace('picara');
    correr(QUIETA, [[put(lola, -0.05, 0.75, 0.1), tt => ANIM.hipHands(tt)], ...grupo([['v1', V1, -0.72, -0.45, 'idle'], ['ad', LOOKS.adulto, 0, -0.55, 'wave', 'feliz'], ['v2', V2, 0.72, -0.45, 'idle'], ['v3', V3, -0.95, 0.4, 'talk'], ['v4', V4, 0.95, 0.4, 'listen']])]);
    cam(V(0, 1.0, 8.6), V(0, 0.68, 0)); },
  // 17-22: escenarios
  17: () => tomaEscena(escena('calle', () => calle(scene)), 2.0, { lolaPose: tt => ANIM.hipHands(tt), lista: [['v1', V1, 0, 'wave', 0.5], ['v2', V2, 1, 'talk', 0.9], ['v3', V3, 2, 'listen', -1.3, 'neutral'], ['v5', V5, 3, 'idle', 0.6]] }),
  18: () => tomaEscena(escena('calleN', () => calle(scene, { noche: true })), 2.0, { lolaPose: tt => ANIM.idle(tt), lolaCara: 'sorprendida', lista: [['v1', V1, 0, 'idle', 0.5], ['v2', V2, 1, 'talk', 0.9], ['v3', V3, 2, 'listen', -1.3, 'neutral']] }),
  19: () => tomaEscena(escena('plaza', () => plaza(scene)), 2.0, { lolaPose: tt => ANIM.idle(tt), lolaCara: 'feliz', lista: [['v1', V1, 0, 'wave', 0.6], ['v2', V2, 1, 'talk', 0.8], ['v3', V3, 2, 'listen', -1.2, 'neutral'], ['ab', LOOKS.abuela, 3, 'idle', 0.7], ['v6', V6, 4, 'idle', -0.6]] }),
  20: () => tomaEscena(escena('fiesta', () => fiesta(scene)), 2.2, { lolaPose: tt => ({ ...ANIM.idle(tt), head: [0.06, 0.1, 0.12] }), lolaCara: 'aburrida', lolaRy: 0.15, lista: fiesteros() }),
  21: () => { const e = escena('panaderia', () => panaderia(scene)), pa = actor('pa', LOOKS.panadero), p = e.anchors.panadero; put(pa, p.x, p.z, -0.35); pa.setFace('risa');
    tomaEscena(e, 2.0, { lolaPose: tt => ANIM.think(tt), lolaCara: 'picara', lolaRy: 0.5, lista: [['v2', V2, 0, 'idle', -0.6], ['ab', LOOKS.abuela, 1, 'talk', -0.9]], extra: [[pa, tt => ANIM.wave(tt)]] }); },
  22: () => tomaEscena(escena('cancha', () => cancha(scene)), 2.0, { lolaPose: tt => ANIM.hipHands(tt), lista: [['v1', V1, 0, 'cheer', 0.5], ['v2', V2, 1, 'wave', -0.4], ['v3', V3, 2, 'idle', 0.9, 'neutral'], ['v4', V4, 3, 'idle', -0.8]] }),
  // 29-34: los mismos escenarios en plano general
  ...Object.fromEntries([17, 19, 20, 21, 22, 23].map((n, i) => [29 + i, () => { ANCHA = true; try { TOMAS[n](); } finally { ANCHA = false; } }])),
  // extras
  23: () => tomaEscena(escena('cuarto', () => casaLola(scene)), 2.0, { lolaPose: tt => ANIM.think(tt), lolaCara: 'picara', lolaRy: 0.2 }),
  24: () => tomaEscena(escena('cuartoN', () => casaLola(scene, { noche: true })), 2.0, { lolaPose: tt => ANIM.idle(tt), lolaCara: 'sorprendida', lolaRy: 0.2 }),
  25: () => tomaEscena(escena('plazaN', () => plaza(scene, { noche: true })), 2.0, { lolaPose: tt => ANIM.idle(tt), lolaCara: 'feliz', lista: [['v1', V1, 0, 'wave', 0.6], ['v2', V2, 1, 'talk', 0.8], ['v3', V3, 2, 'listen', -1.2, 'neutral']] }),
  26: () => tomaEscena(escena('canchaN', () => cancha(scene, { noche: true })), 2.0, { lolaPose: tt => ANIM.hipHands(tt), lista: [['v1', V1, 0, 'cheer', 0.5], ['v2', V2, 1, 'wave', -0.4]] }),
  // 35-36: planos cercanos para comparar el estilo de avatar con la referencia
  35: () => { const e = escena('canchaN', () => cancha(scene, { noche: true })); tomaEscena(e, 2.0, { lolaPose: tt => ANIM.idle(tt), lolaCara: 'enojada', lolaRy: 0.1, lista: [['v1', V1, 0, 'cheer', 0.5], ['v2', V2, 1, 'wave', -0.4]],
    camPos: V(0.25, 0.75, 3.1), mira: V(0, 0.72, 0.6) }); },
  36: () => { const e = escena('panaderia', () => panaderia(scene)), ab = actor('ab', LOOKS.abuela), a = e.anchors; enEscena(e); lola.root.visible = false;
    put(ab, a.lola.x, a.lola.z, 0.15); ab.setFace('risa'); correr(2.0, [[ab, tt => ANIM.cheer(tt)]]); e.update(2.0); e.follow(a.foco); cam(V(a.lola.x + 0.3, 0.95, a.lola.z + 2.5), V(a.lola.x, 0.8, a.lola.z)); },
  27: () => { enEstudio(); put(lola, 0, 0, -0.4); lola.setFace('risa'); correr(1.47, [[lola, tt => ({ ...ANIM.idle(tt), ...ANIM.jump(tt, 1.0) })]]); cam(V(0, 0.8, 2.9), V(0, 0.75, 0)); },
  28: () => { enEstudio(); lola.root.visible = false;
    correr(QUIETA, grupo([['ab', LOOKS.abuela, -0.75, 0.45, 'idle', 'feliz'], ['pa', LOOKS.panadero, -0.36, -0.4, 'wave', 'risa'], ['ca', LOOKS.cartero, 0.36, -0.4, 'idle', 'neutral'], ['n1', LOOKS.nene(1), 0.8, 0.5, 'cheer', 'risa'], ['n2', LOOKS.nene(2), 0.05, 0.75, 'idle', 'feliz'], ['v5', V5, -1.05, -0.5, 'idle', 'neutral'], ['v6', V6, 1.05, -0.5, 'talk', 'feliz']]));
    cam(V(0, 1.0, 8.6), V(0, 0.68, 0)); },
};
window.DURATION = Object.keys(TOMAS).length;
window.renderFrame = i => {
  i = Math.round(i); for (const c of pool.values()) c.root.visible = false; lola.root.visible = true;
  (TOMAS[i] || TOMAS[0])();
  renderer.render(scene, camera);
};
window.renderFrame(0); window.ready = true;
