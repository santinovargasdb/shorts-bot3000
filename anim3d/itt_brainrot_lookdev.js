// Hoja de reconocimiento de los invitados brainrot (lookdev 11-dic-2026): Tung Tung Tung Sahur y Tralalero.
// renderFrame(i): cada segundo entero es una toma (ver TOMAS). Cuadros sueltos:
//   python -m anim3d.render itt_brainrot_lookdev stills 0 1 2 3 ...
// Estudio y rasgos: anim3d/inthistown/refs_brainrot/. Helpers: crearSahur / crearTralalero en lib/itt.js.
import * as THREE from 'three';
import { makeStage } from '/lib/kit.js';
import { makeBlocky, LOOKS, ANIM, rbox, toy } from '/lib/blocky.js';
import { calle, plaza, prepararRender } from '/lib/pueblo.js';
import { crearSahur, crearTralalero, correaDe, golpeBate } from '/lib/itt.js';

await document.fonts.load('800 100px Montserrat');
const { renderer, scene, camera } = makeStage({ fov: 38 });
prepararRender(renderer);
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- estudio: fondo liso con sombra en el piso (igual que itt_lookdev) ----
const estudio = new THREE.Group(); scene.add(estudio);
const BG = new THREE.Color(0xdfe6ec);
const sun = new THREE.DirectionalLight(0xfff3df, 1.8);
{ const hemi = new THREE.HemisphereLight(0xf2f7ff, 0xc9c2ba, 2.05);
  sun.position.set(-4, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 40 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0xd3dbe3, roughness: 1 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true;
  estudio.add(hemi, sun, sun.target, floor); }
function sombraDe(c, r) { Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, far: r * 8 }); sun.shadow.camera.updateProjectionMatrix();
  sun.position.set(c.x - r * 0.8, r * 1.6, c.z + r * 1.2); sun.target.position.copy(c); sun.target.updateMatrixWorld(); }

// ---- elenco ----
const lola = makeBlocky(LOOKS.lola); scene.add(lola.root);
const sahur = crearSahur(); scene.add(sahur.g);
const gigante = crearSahur({ escala: 12 }); scene.add(gigante.g);
const tr = crearTralalero(); scene.add(tr.g);
const uno = crearTralalero({ una: 'L', flaco: 1, lomo: 0x8aa7bf, rota: true, etiqueta: 'UNO' }); scene.add(uno.g);
const oro = crearTralalero({ zapas: 0xffc83a, suela: 0xfff3c4 }); scene.add(oro.g);
const co = correaDe(0xe63946); scene.add(co.grupo);
const TODOS = [lola.root, sahur.g, gigante.g, tr.g, uno.g, oro.g, co.grupo];

// maqueta del pueblo arriba de la cabeza del gigante (casitas, fuente, faroles, vecinitos): en metros de mundo
const maqueta = new THREE.Group(); gigante.cima.add(maqueta);
{ const R = gigante.dims.R * 12 * 0.95;
  const cas = [[0xffd23a, 0xe63946], [0x7fd1ff, 0x6a4c93], [0xff8fb1, 0x2a9d8f], [0xb8f2a0, 0xe76f51], [0xfff3df, 0x3a86ff]];
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.08, 40), toy(0x8fd16a)); disco.position.y = 0.04; maqueta.add(disco);
  cas.forEach(([pared, techo], i) => { const a = i / cas.length * 2 * PI + 0.3, x = Math.cos(a) * R * 0.62, z = Math.sin(a) * R * 0.62, c = new THREE.Group();
    c.add(rbox(0.55, 0.5, 0.55, pared, { y: 0.33 })); const t = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.35, 4), toy(techo)); t.position.y = 0.76; t.rotation.y = PI / 4; t.castShadow = true; c.add(t);
    c.position.set(x, 0, z); c.rotation.y = -a; maqueta.add(c); });
  const fu = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.18, 20), toy(0xcfd8e3)); fu.position.y = 0.17; maqueta.add(fu);
  const ag = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 20), toy(0x5fc8ff)); ag.position.y = 0.26; maqueta.add(ag);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, v = rbox(0.09, 0.22, 0.07, [0xff5a7a, 0x3fa7d6, 0xffd23a, 0x8b46e0, 0x34d058, 0xff8c42][i], { x: Math.cos(a) * R * 0.88, y: 0.19, z: Math.sin(a) * R * 0.88 }); maqueta.add(v); } }

const put = (o, x, z, ry = 0, y = 0) => { o.visible = true; o.position.set(x, y, z); o.rotation.y = ry; return o; };
function cam(pos, look, fov = 38) { camera.fov = fov; camera.updateProjectionMatrix(); camera.position.copy(pos); camera.lookAt(look); camera.updateMatrixWorld(); }
function lolaQuieta(t = 0.75, cara = 'feliz', pose = ANIM.idle) { lola.setFace(cara); for (let k = 30; k >= 0; k--) { const tt = t - k / 30; lola.pose(pose(tt)); lola.update(tt); } }
const esc = {}; const escena = (key, make) => { if (!esc[key]) esc[key] = make(); return esc[key]; };
function enEstudio() { for (const k in esc) esc[k].group.visible = false; estudio.visible = true; scene.background = BG; scene.fog = null; }
function enEscena(e) { for (const k in esc) esc[k].group.visible = esc[k] === e; estudio.visible = false; e.activar(); }

const T = 0.75;                                           // instante sin parpadeo
const SAHUR_CUERPO = [V(0, 1.2, 5.0), V(0, 1.08, 0)];
const TRA_CUERPO = [V(0, 0.55, 2.6), V(0, 0.5, 0)];
const sa = (ry, o = {}, t = T) => { enEstudio(); sombraDe(V(0, 0, 0), 4); put(sahur.g, 0, 0, ry); sahur.anim(t, o); };
const tra = (c, x, z, ry, o = {}, t = T) => { put(c.g, x, z, ry); c.anim(t, o); return c; };

const TOMAS = {
  // ---- SAHUR: vueltas ----
  0: () => { sa(0); cam(...SAHUR_CUERPO); },
  1: () => { sa(-0.7); cam(...SAHUR_CUERPO); },
  2: () => { sa(-PI / 2); cam(...SAHUR_CUERPO); },
  3: () => { sa(0.15); cam(V(0.25, 1.75, 1.7), V(0, 1.72, 0)); },                         // cara de cerca
  // ---- SAHUR: acciones de los guiones ----
  4: () => { sa(-0.75, { golpe: -0.7 }); cam(...SAHUR_CUERPO); },                          // bate levantado (antes del tung)
  5: () => { sa(-0.75, { golpe: 1 }); cam(...SAHUR_CUERPO); },                             // TUNG: bate contra el piso
  6: () => { sa(-0.6, { walk: 0.3, hombro: 1 }); cam(...SAHUR_CUERPO); },                  // camina con el bate al hombro
  7: () => { sa(-0.5, { walk: 0.2, puntas: 1, bailarina: 1 }); cam(...SAHUR_CUERPO); },    // en puntitas, brazos de bailarina
  8: () => { sa(-0.35, { unPie: 1 }, 1.2); cam(...SAHUR_CUERPO); },                        // parado en un pie
  9: () => { sa(-0.9, { sentar: 1, apoyo: 0.6 }); const loma = escena('loma', () => { const g = new THREE.Group(); g.add(rbox(0.6, 0.48, 0.5, 0x8fd16a, { y: 0.24, z: -0.05 })); scene.add(g); return { group: g, activar() {} }; });
    loma.group.visible = true; cam(...SAHUR_CUERPO); },
  10: () => { sa(0.2, { mira: [1, 0], dormido: 1, cuelga: 1 }); cam(...SAHUR_CUERPO); },   // mira abajo dormido, bate colgando
  11: () => { sa(-0.6, { golpe: 0.6, parte: 1 }); cam(...SAHUR_CUERPO); },                 // el bate se parte
  12: () => { sa(-0.25, { boca: 1, golpe: 1 }); cam(V(0.3, 1.7, 2.2), V(0, 1.55, 0)); },    // "tung" con la boca abierta
  // ---- escala ----
  13: () => { enEstudio(); sombraDe(V(0, 0, 0), 4); put(sahur.g, -0.55, 0, 0.25); sahur.anim(T); put(lola.root, 0.55, 0.3, -0.3); lolaQuieta(T, 'sorprendida');
    cam(V(0, 1.15, 5.4), V(0, 1.0, 0)); },
  14: () => { enEstudio(); sombraDe(V(0, 0, 0), 30); put(gigante.g, 0, 0, 0.3); gigante.anim(2.0, { walk: 0.15, mira: [0.3, 0] }); put(lola.root, 3.2, 3.2, -0.5); lolaQuieta(T, 'feliz', ANIM.wave);
    cam(V(16, 34, 44), V(0, 14, 0)); },
  // ---- TRALALERO ----
  15: () => { enEstudio(); sombraDe(V(0, 0, 0), 3); tra(tr, 0, 0, 0); cam(...TRA_CUERPO); },
  16: () => { enEstudio(); sombraDe(V(0, 0, 0), 3); tra(tr, 0, 0, -0.75); cam(...TRA_CUERPO); },
  17: () => { enEstudio(); sombraDe(V(0, 0, 0), 3); tra(tr, 0, 0, -PI / 2); cam(...TRA_CUERPO); },
  18: () => { enEstudio(); sombraDe(V(0, 0, 0), 3); tra(tr, 0, 0, -1.1, { walk: 0.3, corre: 1 }); cam(...TRA_CUERPO); },     // corriendo
  19: () => { enEstudio(); sombraDe(V(0, 0, 0), 3); tra(tr, 0, 0, -0.4, { risa: 1 }, 0.12); cam(V(0.2, 0.8, 1.8), V(0, 0.68, 0)); },  // risa con dientes
  20: () => { enEstudio(); sombraDe(V(0, 0, 0), 3); tra(uno, 0, 0, -0.6); cam(...TRA_CUERPO); },                           // Uno (una zapatilla)
  21: () => { enEstudio(); sombraDe(V(0, 0, 0), 4); put(lola.root, -0.35, 0.2, 0.5); lolaQuieta(T, 'picara');
    tra(tr, 0.45, 0.35, -0.5); tra(oro, 1.15, -0.5, -0.7, { risa: 0.6 }, 0.3); tra(uno, -1.1, -0.3, 0.4, { mira: [0.3, 0] });
    co.grupo.visible = true; scene.updateMatrixWorld(true); co.tensar(lola.hand('L'), tr.collar(), 0.08); cam(V(0, 1.0, 4.4), V(0, 0.55, 0)); },
  // ---- MINIATURAS: cuadros de "feed" en el pueblo ----
  22: () => { const e = escena('calle', () => calle(scene)), a = e.anchors; enEscena(e);
    put(sahur.g, a.lola.x - 0.2, a.lola.z - 0.6, 0.2); sahur.anim(T); put(lola.root, a.lola.x + 0.75, a.lola.z + 0.2, -0.35); lolaQuieta(T, 'picara');
    e.update(2); e.follow(a.foco); cam(V(a.lola.x + 0.1, 1.15, a.lola.z + 4.6), V(a.lola.x, 1.0, a.lola.z)); },
  23: () => { const e = escena('calle', () => calle(scene)), a = e.anchors; enEscena(e);
    put(lola.root, a.lola.x - 0.3, a.lola.z, 0.4); lolaQuieta(T, 'picara'); tra(tr, a.lola.x + 0.45, a.lola.z + 0.25, -0.4, { risa: 0.7 }, 0.3); tra(oro, a.lola.x + 1.1, a.lola.z - 0.8, -0.7, { walk: 0.3 });
    co.grupo.visible = true; scene.updateMatrixWorld(true); co.tensar(lola.hand('L'), tr.collar(), 0.08);
    e.update(2); e.follow(a.foco); cam(V(a.lola.x + 0.1, 0.8, a.lola.z + 3.4), V(a.lola.x + 0.2, 0.55, a.lola.z)); },
  24: () => { const e = escena('plaza', () => plaza(scene)), a = e.anchors; enEscena(e);                                  // gigante con el pueblo encima, Lola abajo
    put(gigante.g, a.lola.x - 1.5, a.lola.z - 6, 0.15); gigante.anim(2.0, { mira: [0.4, 0] }); put(lola.root, a.lola.x + 0.4, a.lola.z + 1.2, 0.1); lolaQuieta(T, 'feliz', ANIM.wave);
    e.update(2); e.follow(a.foco); cam(V(a.lola.x + 2.5, 1.6, a.lola.z + 13), V(a.lola.x - 1, 11, a.lola.z - 6), 62); },
};
window.DURATION = Object.keys(TOMAS).length;
window.renderFrame = i => {
  i = Math.round(i); for (const o of TODOS) o.visible = false; if (esc.loma) esc.loma.group.visible = false;
  (TOMAS[i] || TOMAS[0])();
  renderer.render(scene, camera);
};
window.renderFrame(0); window.ready = true;
