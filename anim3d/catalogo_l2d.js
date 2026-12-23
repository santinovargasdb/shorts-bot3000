// Hoja de catálogo de los objetos de assets/look2d/models: de a 4 por cuadro, con nombre y medidas (ancho x fondo x alto).
// node capture.mjs --page catalogo_l2d.html --stills 0 1 2 ...   (cuadro i = grupo i). Las medidas quedan en window.DEBUG.
import * as THREE from 'three';
import { crearEscenario, rad } from '/lib/look2d.js';

const IDS = await (await fetch('/assets/look2d/models/lista.json')).json();
const L = await crearEscenario({ desenfoque: 0 });
const { caja, camera, mundo, traer, texto } = L;
const piso = await L.pbr('brown_planks_05', 0.8);
await L.cargarObjetos(IDS);
const medidas = {}, caja3 = new THREE.Box3(), v = new THREE.Vector3();
IDS.forEach((id, i) => {
  const f = Math.floor(i / 4), c = i % 4, x = (c % 2 - 0.5) * 3.6, y = f * 14 + Math.floor(c / 2) * 4;
  if (c === 0) caja([10, 11, 0.2], [0, f * 14 + 2.5, -0.1], piso);
  const o = traer(id, [x, y, 0], rad(20)); o.updateMatrixWorld(true);
  caja3.setFromObject(o).getSize(v);                                       // en three: x ancho, y alto, z fondo
  medidas[id] = [v.x, v.z, v.y].map(n => +n.toFixed(2));
  const t = texto(id.slice(0, 24), 0.15, '#ffffff'); t.position.set(x, y - 1.2, 0.02); t.rotation.x = -rad(50);
  const m = texto(medidas[id].join(' x '), 0.13, '#ffd23a'); m.position.set(x, y - 1.55, 0.02); m.rotation.x = -rad(50);
});
window.DEBUG = medidas;
window.DURATION = Math.ceil(IDS.length / 4);
const w = new THREE.Vector3();
window.renderFrame = t => {
  const y = Math.round(t) * 14;
  camera.position.set(0, y - 7.5, 4.8); camera.lookAt(mundo.localToWorld(w.set(0, y + 2, 0.9)));
  L.zonaLuz(0, y + 2); L.render();
};
window.renderFrame(0); window.ready = true;
