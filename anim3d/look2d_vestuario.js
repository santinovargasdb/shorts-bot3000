// Prueba del vestuario en la escena real (no en la hoja plana): seis personajes con ropa, pelo y accesorios nuevos.
//   python -m anim3d.render look2d_vestuario stills 0
import * as THREE from 'three';
import { crearEscenario, rad } from '/lib/look2d.js';
import { decorado } from '/lib/look2d_kit.js';

await Promise.all([document.fonts.load('800 100px Montserrat'), document.fonts.load('600 100px Montserrat')]);
const L = await crearEscenario({ desenfoque: 4 });
const { mundo, camera, caja, liso, personaje } = L;
camera.position.set(0, -9.4, 2.2); camera.rotation.set(rad(87), 0, 0, 'ZYX');
const [adoquin, ladrillo, revoque] = await Promise.all([L.pbr('cobblestone_01', 0.8), L.pbr('brick_wall_001', 0.3), L.pbr('beige_wall_001', 0.25, [1.0, 0.86, 0.66])]);
await L.cargarPiezas();
caja([30, 40, 0.2], [0, 8, -0.1], adoquin); caja([30, 1, 6], [0, 14, 3], ladrillo); caja([8, 12, 7], [-13, 6, 3.5], revoque); caja([8, 12, 7], [13, 6, 3.5], revoque);
const { arbol, HOJA } = decorado(L, { marco: liso([0.1, 0.16, 0.14]), vidrio: liso([0.03, 0.04, 0.05]), repisa: ladrillo });
for (const [x, a] of [[-7, 6], [-1, 7], [6, 6.5]]) arbol(x, 17, a, HOJA, mundo);
const ELENCO = [
  [{ ropa: 'traje', sombrero: 'galera', extras: ['bigote'], manos: 'mano_clara', calzado: 'zapato' }, { x: -2.5, y: -1.6, cara: 'serio' }],
  [{ ropa: 'bata', sombrero: 'pelo_rodete_marron', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' }, { x: -0.9, y: -2.4, cara: 'sonrisa', brazos: 'senala' }],
  [{ ropa: 'vestido', sombrero: 'pelo_largo_marron', manos: 'mano_clara', calzado: 'zapato' }, { x: 0.8, y: -2.4, cara: 'feliz', brazos: 'saludo' }],
  [{ ropa: 'tunica', sombrero: 'pelo_gris', extras: ['barba_larga_blanca'], manos: 'mano_clara', calzado: 'zapato_marron' }, { x: 2.5, y: -1.6, cara: 'serio', brazos: 'jarras' }],
  [{ ropa: 'astronauta', sombrero: 'casco_astronauta', manos: 'mano_clara', calzado: 'bota_blanca' }, { x: -2.2, y: 0.4, cara: 'feliz', brazos: 'saludo' }],
  [{ ropa: 'capitan', sombrero: 'gorra_capitan', extras: ['barba_bigote_blanca'], manos: 'mano_clara', calzado: 'zapato' }, { x: 0, y: 2.2, cara: 'sonrisa' }],
  [{ ropa: 'rey', sombrero: 'corona', extras: ['barba_bigote'], manos: 'mano_clara', calzado: 'zapato' }, { x: 1.9, y: 1.6, cara: 'serio', brazos: 'jarras' }],
];
const pjs = ELENCO.map(([armado, pose]) => personaje(armado).posar(pose));
L.zonaLuz(0, 0); L.post.uniforms.uFoco.value = 8;
window.DURATION = 3; window.renderFrame = () => L.render(); L.render(); window.ready = true;
