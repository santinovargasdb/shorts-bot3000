// "Se dormían en plena CALLE durante días… hasta que miraron la mina abandonada" (misterios, lote l2d-1).
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Decorados, lado a lado en x:
//   PUEBLO (0): la ruta de entrada con el arco "KALACHI" (y < -12) y la calle con casas, escuela y tienda (y > -10).
//   MINA (60): la mina de uranio abandonada por fuera (castillete, cartel, boca tapiada).
//   TÚNEL (120): la galería con los marcos de madera, que se inunda y larga burbujas.
//   CUARTO (-60): el cuarto cerrado con el brasero.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, back, popIn, hop, settle, vivo, camina, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';

const k = await montar('dormidos');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(23), entre = (a, b) => a + (b - a) * azar();
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const MX = 60, TX = 120, CX = -60;

// ---------- tiempos ----------
const despT = at('desperto'), pueT = at('pueblo', c[1]), dormiaT = at('dormia', c[1]);
const trabT = at('trabajo', c[2]), camT = at('caminando', c[2]), alDespT = at('despertar', c[2]), nadieT = at('nadie', c[2]), recT = at('recordaba', c[2]);
const vodT = at('vodka', c[3]), adulT = at('adulterado', c[3]);
const hastaT = at('hasta', c[4]), gatoT = at('gato', c[4]), roncaT = at('ronca', c[4]);
const buscT = at('buscan', c[5]), virT = at('virus', c[5]), bacT = at('bacterias', c[5]), nadaT = at('nada', c[5]);
const minaT = at('mina', c[6]), abanT = at('abandonada', c[6]);
const masT = at('mas', c[7]), yEsT = at('es', c[7] + 2), normalT = at('normal', c[7]);
const cayT = at('cayeron', c[8]), cientoT = at('ciento', c[8]), algT = at('algunos', c[8]), vecesT = at('veces', c[8]);
const miedoT = at('miedo', c[9]);
const siT = at('si', c[10] + 0.6), soloT = at('solo', c[10]), uranT = at('uranio', c[10]);
const sostT = at('sostenidos', c[11]), cerrT = at('cerrarla', c[11]), inunT = at('inundo', c[11]);
const esaT = at('esa', c[12]), soltT = at('soltaba', c[12]), gasT = at('gas', c[12]), monoT = at('monoxido', c[12]);
const dejT = at('dejaba', c[13]), oxiT = at('oxigeno', c[13]);
const brasT = at('brasero', c[14]), empT = at('empezaron', c[15]), lesT = at('les', c[16]);

// ---------- materiales ----------
const [ruta, sueloMina] = await Promise.all([L.pbr('asphalt_02', 0.22, [1.5, 1.22, 0.9]), L.pbr('asphalt_02', 0.2, [1.45, 1.15, 0.8])]);
await Promise.all([L.cargarPiezas(), L.cargarObjetos(['wooden_crate_01', 'Barrel_01', 'wooden_bucket_01', 'modular_electricity_poles', 'hand_truck'])]);
mundo.updateMatrixWorld(true); const CE = (() => { const o = traer('wooden_crate_01', [0, 0, 0]); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o); o.removeFromParent(); return 0.77 / (b.max.y - b.min.y); })();
const pasto = toon([0.66, 0.70, 0.30], 0.8), blanco = toon([0.96, 0.96, 0.94], 0.82), negro = toon([0.09, 0.09, 0.11], 0.7);
const gris = toon([0.56, 0.58, 0.62], 0.72), grisOsc = toon([0.26, 0.27, 0.31], 0.72), madera = toon([0.72, 0.48, 0.24], 0.72), maderaOsc = toon([0.46, 0.30, 0.16], 0.72);
const rojo = toon([0.86, 0.16, 0.13], 0.72), amarillo = toon([0.98, 0.80, 0.16], 0.78), azul = toon([0.16, 0.36, 0.72], 0.75), verde = toon([0.22, 0.56, 0.26], 0.75);
const oxido = toon([0.62, 0.33, 0.18], 0.7), chapaT = toon([0.60, 0.64, 0.68], 0.7), roca = toon([0.40, 0.35, 0.36], 0.75), rocaOsc = toon([0.25, 0.22, 0.25], 0.8);
const vidrioT = toon([0.30, 0.52, 0.70], 0.8), naranja = toon([0.95, 0.55, 0.14], 0.75), rosa = toon([0.98, 0.62, 0.66], 0.8);
const PARED = [[0.98, 0.86, 0.58], [0.62, 0.80, 0.86], [0.98, 0.72, 0.60], [0.80, 0.88, 0.62], [0.95, 0.93, 0.86]].map(x => toon(x, 0.84));
const TEJA = [[0.74, 0.26, 0.18], [0.30, 0.42, 0.58], [0.50, 0.34, 0.24]].map(x => toon(x, 0.72));
const marco = blanco, vidrio = liso([0.03, 0.04, 0.05], 0.06, [0.45, 0.70, 0.95], 0.45);

const fx = efectos(L), { lienzo, bolaTex, llamaTex, cruzTex, figura, ver, llamaEn, manoMundo } = fx;
const { ventana, arbol, HOJA, mecer } = decorado(L, { marco, vidrio, repisa: blanco });
const letra = (txt, fondo, color, px = 60) => lienzo(128, 128, g => { g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fillStyle = fondo; g.fill(); g.lineWidth = 9; g.strokeStyle = '#181420'; g.stroke();
  g.font = `800 ${px}px Montserrat`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 68); });
const coTex = letra('CO', '#8d929c', '#ffffff', 54), o2Tex = letra('O₂', '#37a4ff', '#ffffff', 58);
const zTex = lienzo(128, 128, g => { g.font = '800 104px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = '#181420'; g.strokeText('Z', 64, 70); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 70); });
const pregTex = lienzo(128, 128, g => { g.font = '800 112px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = '#181420'; g.strokeText('?', 64, 70); g.fillStyle = '#ffd23a'; g.fillText('?', 64, 70); });
const virusTex = lienzo(128, 128, g => { g.translate(64, 64); g.lineWidth = 9; g.strokeStyle = '#181420'; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = i * 0.698; g.beginPath(); g.moveTo(30 * Math.cos(a), 30 * Math.sin(a)); g.lineTo(52 * Math.cos(a), 52 * Math.sin(a)); g.stroke(); g.beginPath(); g.arc(54 * Math.cos(a), 54 * Math.sin(a), 6, 0, 7); g.fillStyle = '#39b54a'; g.fill(); g.stroke(); }
  g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fillStyle = '#5fd35f'; g.fill(); g.stroke(); });
const bactTex = lienzo(128, 128, g => { g.translate(64, 64); g.rotate(-0.5); g.lineWidth = 9; g.strokeStyle = '#181420'; g.lineJoin = 'round'; g.beginPath(); g.roundRect(-50, -24, 100, 48, 24); g.fillStyle = '#b86be0'; g.fill(); g.stroke();
  g.fillStyle = '#e4c4f5'; for (const [x, y] of [[-22, -4], [6, 6], [26, -6]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
const burbTex = lienzo(64, 64, g => { g.beginPath(); g.arc(32, 32, 24, 0, 7); g.fillStyle = 'rgba(210,240,255,0.55)'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#181420'; g.stroke(); g.beginPath(); g.arc(24, 24, 6, 0, 7); g.fillStyle = '#ffffff'; g.fill(); });
const radTex = lienzo(256, 256, g => { g.fillStyle = '#ffd21f'; g.strokeStyle = '#181420'; g.lineWidth = 14; g.lineJoin = 'round'; g.beginPath(); g.roundRect(10, 10, 236, 236, 18); g.fill(); g.stroke();
  g.translate(128, 128); g.fillStyle = '#181420'; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.094; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 88, a - 0.52, a + 0.52); g.closePath(); g.fill(); }
  g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fillStyle = '#ffd21f'; g.fill(); g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fillStyle = '#181420'; g.fill(); });

const esf = (r, mat, padre, loc = [0, 0, 0], seg = 16) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat); m.castShadow = true; m.position.set(...loc); padre.add(m); return m; };
/** Barra entre dos puntos (para el castillete y los puntales). */
const EJE_Z = V3(0, 0, 1);
function barra(a, b, th, mat, padre) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), m = new THREE.Mesh(new THREE.BoxGeometry(th, th, d.length()), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(EJE_Z, d.normalize()); m.castShadow = true; padre.add(m); return m; }
function castillete(g, x, y, alto) {
  const b = alto * 0.16, s = alto * 0.07, th = alto * 0.022;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) barra([x + sx * b, y + sy * b, 0], [x + sx * s, y + sy * s, alto], th, oxido, g);
  for (let i = 0; i < 4; i++) { const z0 = alto * i / 4, z1 = alto * (i + 1) / 4, w0 = lerp(b, s, i / 4), w1 = lerp(b, s, (i + 1) / 4);
    barra([x - w0, y - w0, z0], [x + w1, y - w1, z1], th * 0.7, oxido, g); barra([x + w0, y - w0, z0], [x - w1, y - w1, z1], th * 0.7, oxido, g); barra([x - w1, y - w1, z1], [x + w1, y - w1, z1], th * 0.8, oxido, g); }
  barra([x - s, y, alto], [x - s * 5.5, y + alto * 0.1, 0], th, oxido, g); barra([x + s, y, alto], [x + s * 5.5, y + alto * 0.1, 0], th, oxido, g);
  caja([s * 3.4, s * 3.4, th], [x, y, alto], grisOsc, [0, 0, 0], g);
  const rueda = new THREE.Group(); rueda.position.set(x, y - s * 1.2, alto + alto * 0.09); g.add(rueda);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(alto * 0.08, th * 0.6, 8, 28).rotateX(Math.PI / 2), grisOsc); aro.castShadow = true; rueda.add(aro);
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(alto * 0.16, th * 0.5, th * 0.5), grisOsc); r.rotation.y = i * Math.PI / 3; rueda.add(r); }
  barra([x - s * 0.6, y - s * 1.2, alto], [x - s * 0.6, y - s * 1.2, alto + alto * 0.09], th, oxido, g); barra([x + s * 0.6, y - s * 1.2, alto], [x + s * 0.6, y - s * 1.2, alto + alto * 0.09], th, oxido, g);
  return rueda;
}

// ============================== PUEBLO ==============================
const gPueblo = en(new THREE.Group()); mundo.add(gPueblo);
caja([500, 500, 0.2], [0, 80, -0.13], pasto);
caja([6.4, 110, 0.2], [0, 5, -0.1], ruta);
function casa(x, y, w, d, h, pared, teja, cara) {             // cara = 1: la casa está a la derecha (su frente mira a -x)
  caja([w, d, h], [x, y, h / 2], pared); caja([w + 0.1, d + 0.1, 0.5], [x, y, 0.25], gris);
  const sube = w * 0.32, largo = Math.hypot(w / 2 + 0.35, sube * (w / 2 + 0.35) / (w / 2)), ang = Math.atan2(sube, w / 2);
  for (const s of [-1, 1]) caja([largo, d + 0.7, 0.14], [x + s * (w / 4 + 0.12), y, h + sube / 2 + 0.02], teja, [0, s * ang, 0]);
  for (const yy of [y - d / 2 - 0.01, y + d / 2 + 0.01]) { const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([x - w / 2, yy, h, x + w / 2, yy, h, x, yy, h + sube], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, -1, 0, 0, -1, 0, 0, -1, 0], 3)); const m = new THREE.Mesh(g, pared); m.material.side = THREE.DoubleSide; gPueblo.add(m); }
  const xf = x - cara * w / 2;
  for (const dy of [-d / 4 - 0.2, d / 4 + 0.2]) ventana(xf - cara * 0.04, y + dy, 1.75, 1.0, 1.15, cara);
  caja([0.14, 0.95, 2.0], [xf - cara * 0.03, y, 1.0], maderaOsc); caja([0.2, 1.2, 0.12], [xf - cara * 0.05, y, 2.07], blanco); esf(0.05, amarillo, gPueblo, [xf - cara * 0.12, y + 0.3, 1.0]);
  caja([1.1, 0.1, 1.2], [x, y - d / 2 - 0.03, 1.8], vidrioT); caja([1.3, 0.08, 0.1], [x, y - d / 2 - 0.05, 1.15], blanco); caja([1.3, 0.08, 0.1], [x, y - d / 2 - 0.05, 2.45], blanco); caja([0.08, 0.1, 1.2], [x, y - d / 2 - 0.06, 1.8], blanco);
  caja([0.5, 0.5, 1.0], [x + w * 0.2, y + d * 0.2, h + sube * 0.6 + 0.4], gris);
}
[[-7.6, -6, 0, 0], [-7.6, 2, 1, 1], [-7.6, 10, 2, 0], [-7.6, 18, 3, 2], [-7.6, 26, 4, 1], [-7.6, 34, 0, 0]].forEach(([x, y, p, t]) => casa(x, y, 5.6, 6.2, entre(2.9, 3.4), PARED[p], TEJA[t], -1));
[[7.6, -6.5, 3, 2], [7.6, 14.5, 2, 1], [7.6, 22.5, 4, 0], [7.6, 30.5, 1, 2]].forEach(([x, y, p, t]) => casa(x, y, 5.6, 6.2, entre(2.9, 3.4), PARED[p], TEJA[t], 1));
casa(8.1, 5.6, 6.6, 7.2, 3.7, PARED[0], TEJA[0], 1);                                    // la escuela
// cartel ESCUELA (mira a la calle, de frente a la cámara) y cartel de la tienda
const gEsc = new THREE.Group(); gPueblo.add(gEsc); en(gEsc);
for (const x of [2.45, 4.15]) caja([0.1, 0.1, 3.3], [x, 2.75, 1.65], maderaOsc);
caja([2.2, 0.08, 0.6], [3.3, 2.7, 3.1], blanco); texto('ESCUELA', 0.3, '#b5231d').position.set(3.3, 2.64, 3.1); en(gPueblo);
// cercas de madera a los costados de la calle (con huecos frente a la escuela y a la tienda)
for (const s of [-1, 1]) for (let y = -10; y < 36; y += 0.42) { if (s > 0 && y > -0.5 && y < 4.5) continue; if (s < 0 && y > 4.8 && y < 8.6) continue; if (s < 0 && y > -1.6 && y < 0.6) continue;
  caja([0.07, 0.3, entre(0.85, 0.98)], [s * 3.55, y, 0.47], blanco); }
for (const s of [-1, 1]) for (const z of [0.3, 0.7]) caja([0.05, 46, 0.08], [s * 3.6, 13, z], blanco);
for (const y of [-8, 8, 24]) traer('modular_electricity_poles', [-4.1, y, 0], rad(90));
for (const dz of [0, 0.35]) { cable([-4.1, -8, 8.2 + dz], [-4.1, 8, 8.2 + dz]); cable([-4.1, 8, 8.2 + dz], [-4.1, 24, 8.2 + dz]); }
for (const [x, y, a] of [[-11.5, -2, 6], [-11, 14, 7], [11.5, 0.5, 6.5], [12, 18, 7], [-4.6, -11.5, 4.6], [4.8, -11, 5], [-12, 30, 7], [11.5, 34, 6.5], [-3.9, 14.2, 4.4], [4.3, 10.6, 4.6], [0, 46, 7], [-5, 44, 6]]) arbol(x, y, a, HOJA, gPueblo);
const ruedaLejos = castillete(gPueblo, 15, 92, 15); caja([9, 6, 4], [24, 94, 2], chapaT);                // la mina, a lo lejos
// el arco de la entrada
for (const x of [-3.5, 3.5]) caja([0.22, 0.22, 5.0], [x, -14, 2.5], maderaOsc);
caja([7.4, 0.14, 0.95], [0, -14, 4.55], azul); caja([7.6, 0.2, 0.12], [0, -14, 5.08], maderaOsc); caja([7.6, 0.2, 0.12], [0, -14, 4.02], maderaOsc);
texto('KALACHI', 0.52, '#ffffff').position.set(0, -14.09, 4.55);
for (const [x, y, a] of [[-6, -20, 5], [6.5, -24, 5.5], [-7.5, -30, 6], [7, -34, 5]]) arbol(x, y, a, [HOJA[3], HOJA[2]], gPueblo);
for (const s of [-1, 1]) for (let y = -38; y < -15; y += 3) caja([0.1, 0.1, 0.8], [s * 3.6, y, 0.4], maderaOsc);
for (const s of [-1, 1]) cable([s * 3.6, -38, 0.7], [s * 3.6, -15, 0.7], 0.05);
// la tienda: puesto con toldo
const TI = V3(-2.2, 6.6, 0);
traer('wooden_crate_01', [TI.x - 0.42, TI.y, 0], 0.05, CE); traer('wooden_crate_01', [TI.x + 0.42, TI.y, 0], -0.08, CE);
for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) caja([0.07, 0.07, 2.8], [TI.x + sx * 1.05, TI.y + 0.45 + sy * 0.7, 1.4], maderaOsc);
caja([2.4, 1.7, 0.07], [TI.x, TI.y + 0.45, 2.84], rojo, [rad(7), 0, 0]); for (const dx of [-0.8, 0, 0.8]) caja([0.4, 1.72, 0.075], [TI.x + dx, TI.y + 0.45, 2.845], blanco, [rad(7), 0, 0]);
const gTieCartel = new THREE.Group(); gPueblo.add(gTieCartel); en(gTieCartel);
caja([1.9, 0.06, 0.42], [TI.x, TI.y - 0.42, 2.52], blanco); texto('TIENDA', 0.24, '#1d4fa0').position.set(TI.x, TI.y - 0.46, 2.52); en(gPueblo);
const frutas = [];
for (let i = 0; i < 9; i++) frutas.push(esf(0.075, i % 3 ? rojo : verde, gPueblo, [TI.x - 0.6 + (i % 5) * 0.2, TI.y - 0.12 + Math.floor(i / 5) * 0.2, 0.83]));
const manzana = esf(0.085, rojo, gPueblo);
// el gato dormido sobre un cajón
const GA = V3(-2.75, -0.5, 0.77); traer('wooden_crate_01', [GA.x, GA.y, 0], 0.2, CE);
const gGato = new THREE.Group(); gGato.position.copy(GA); gPueblo.add(gGato);
const gatoCuerpo = esf(1, naranja, gGato, [0.05, 0, 0.15], 20); gatoCuerpo.scale.set(0.34, 0.2, 0.16);
for (const dx of [-0.08, 0.08, 0.22]) { const r = esf(1, toon([0.75, 0.36, 0.08], 0.75), gGato, [dx + 0.05, 0, 0.165]); r.scale.set(0.025, 0.19, 0.15); }
const gatoCab = new THREE.Group(); gatoCab.position.set(-0.3, -0.08, 0.17); gGato.add(gatoCab); esf(0.135, naranja, gatoCab, [0, 0, 0], 20);
for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.09, 4).rotateX(Math.PI / 2), naranja); o.position.set(s * 0.085, 0, 0.125); gatoCab.add(o);
  caja([0.06, 0.012, 0.014], [s * 0.055, -0.128, 0.025], negro, [0, s * 0.25, 0], gatoCab);                // ojos cerrados
  for (const a of [-0.2, 0.15]) caja([0.13, 0.006, 0.006], [s * 0.13, -0.11, -0.03], negro, [0, s * a, 0], gatoCab); }
esf(0.02, rosa, gatoCab, [0, -0.135, -0.015], 8); esf(0.05, blanco, gatoCab, [0, -0.115, -0.05], 10);
const cola = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0.36, 0, 0.12), V3(0.5, -0.1, 0.08), V3(0.4, -0.26, 0.06), V3(0.15, -0.27, 0.05)]), 16, 0.035, 8), naranja); gGato.add(cola);
for (const dx of [-0.12, 0.16]) esf(0.05, blanco, gGato, [dx, -0.17, 0.04], 8);
// la botella de vodka
const gBot = new THREE.Group(); gPueblo.add(gBot);
cil(0.055, 0.2, [0, 0, 0.1], toon([0.80, 0.93, 1.0], 0.85), 14, gBot); cil(0.022, 0.1, [0, 0, 0.25], toon([0.80, 0.93, 1.0], 0.85), 10, gBot); cil(0.027, 0.03, [0, 0, 0.31], rojo, 10, gBot);
caja([0.1, 0.02, 0.085], [0, -0.05, 0.1], blanco, [0, 0, 0], gBot); texto('VODKA', 0.024, '#b5231d', { padre: gBot }).position.set(0, -0.062, 0.1);
// la mesa de los científicos: microscopio y tubos
const gMesa = new THREE.Group(); gPueblo.add(gMesa); const ME = V3(0.1, -1.5, 0);
en(gMesa); traer('wooden_crate_01', [ME.x, ME.y, 0], 0.1, CE);
caja([0.24, 0.2, 0.04], [ME.x - 0.12, ME.y - 0.05, 0.79], grisOsc); caja([0.05, 0.05, 0.34], [ME.x - 0.12, ME.y + 0.03, 0.96], grisOsc); caja([0.16, 0.14, 0.02], [ME.x - 0.12, ME.y - 0.05, 0.92], gris);
cil(0.035, 0.24, [ME.x - 0.12, ME.y - 0.06, 1.1], blanco, 12).rotation.x = rad(-18); cil(0.045, 0.05, [ME.x - 0.12, ME.y - 0.1, 1.23], grisOsc, 12).rotation.x = rad(-18);
caja([0.26, 0.08, 0.05], [ME.x + 0.2, ME.y - 0.12, 0.8], madera); for (let i = 0; i < 3; i++) { cil(0.018, 0.15, [ME.x + 0.12 + i * 0.08, ME.y - 0.12, 0.88], [verde, amarillo, rosa][i], 8); }
en(gPueblo);
const tubo = new THREE.Group(); gPueblo.add(tubo); cil(0.022, 0.2, [0, 0, 0.1], toon([0.85, 0.95, 1.0], 0.9), 10, tubo); cil(0.02, 0.1, [0, -0.004, 0.05], verde, 10, tubo);
// el contador de radiación
const gGeiger = new THREE.Group(); gPueblo.add(gGeiger);
caja([0.3, 0.1, 0.2], [0, 0, 0.1], amarillo, [0, 0, 0], gGeiger); caja([0.2, 0.02, 0.1], [0, -0.052, 0.12], blanco, [0, 0, 0], gGeiger); caja([0.16, 0.03, 0.03], [0, 0, 0.23], grisOsc, [0, 0, 0], gGeiger);
const aguja = new THREE.Group(); aguja.position.set(0, -0.066, 0.08); gGeiger.add(aguja); caja([0.012, 0.008, 0.085], [0, 0, 0.042], rojo, [0, 0, 0], aguja);
const luzGeiger = esf(0.022, new THREE.MeshBasicMaterial({ color: 0x22dd44 }), gGeiger, [0.11, -0.055, 0.045], 8);
// la pizarra con la cuenta de dormidos
const gPiz = new THREE.Group(); gPueblo.add(gPiz); const PZ = V3(-2.3, 1.9, 0);
for (const dx of [-0.75, 0.75]) caja([0.08, 0.08, 2.5], [PZ.x + dx, PZ.y, 1.25], maderaOsc, [0, 0, 0], gPiz);
caja([1.8, 0.07, 1.25], [PZ.x, PZ.y - 0.02, 1.85], toon([0.12, 0.30, 0.22], 0.8), [0, 0, 0], gPiz); caja([1.92, 0.09, 0.07], [PZ.x, PZ.y - 0.02, 2.5], madera, [0, 0, 0], gPiz); caja([1.92, 0.09, 0.07], [PZ.x, PZ.y - 0.02, 1.2], madera, [0, 0, 0], gPiz);
const pizCv = document.createElement('canvas'); pizCv.width = 512; pizCv.height = 340; const pizG = pizCv.getContext('2d'), pizTex = new THREE.CanvasTexture(pizCv); pizTex.colorSpace = THREE.SRGBColorSpace;
const pizMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.13).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: pizTex, transparent: true })); pizMesh.position.set(PZ.x, PZ.y - 0.065, 1.85); gPiz.add(pizMesh);
let pizN = -1; const pizarra = n => { if (n === pizN) return; pizN = n; pizG.clearRect(0, 0, 512, 340); pizG.textAlign = 'center'; pizG.fillStyle = '#ffffff'; pizG.font = '800 64px Montserrat'; pizG.fillText('DORMIDOS', 256, 92);
  pizG.fillStyle = '#ffd23a'; pizG.font = '800 190px Montserrat'; pizG.fillText((n >= 140 ? '+' : '') + n, 256, 285); pizTex.needsUpdate = true; };
// la pelota del niño y la valija
const pelota = esf(0.15, toon([0.25, 0.60, 0.95], 0.75), gPueblo); const franja = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 6, 20), blanco); pelota.add(franja);
const valija = caja([0.46, 0.16, 0.34], [0, 0, 0], maderaOsc); caja([0.2, 0.05, 0.05], [0, 0, 0.19], negro, [0, 0, 0], valija); for (const dx of [-0.13, 0.13]) caja([0.04, 0.17, 0.35], [dx, 0, 0], amarillo, [0, 0, 0], valija);
// la moto
const gMoto = new THREE.Group(); gPueblo.add(gMoto);
const ruedasMoto = [-0.72, 0.72].map(y => { const g = new THREE.Group(); g.position.set(0, y, 0.37); g.rotation.y = Math.PI / 2; gMoto.add(g); cil(0.37, 0.14, [0, 0, 0], negro, 22, g); cil(0.2, 0.15, [0, 0, 0], gris, 16, g);
  for (let i = 0; i < 3; i++) caja([0.62, 0.05, 0.155], [0, 0, 0], blanco, [0, 0, i * Math.PI / 3], g); return g; });
caja([0.3, 0.8, 0.3], [0, -0.05, 0.86], rojo, [0, 0, 0], gMoto); caja([0.36, 0.5, 0.34], [0, 0, 0.5], gris, [0, 0, 0], gMoto); caja([0.3, 0.75, 0.12], [0, 0.55, 0.92], negro, [0, 0, 0], gMoto);
for (const s of [-1, 1]) barra([s * 0.13, -0.72, 0.37], [s * 0.13, -0.5, 1.22], 0.05, gris, gMoto);
barra([-0.5, -0.48, 1.25], [0.5, -0.48, 1.25], 0.05, negro, gMoto); for (const s of [-1, 1]) barra([s * 0.36, -0.48, 1.25], [s * 0.52, -0.48, 1.25], 0.075, grisOsc, gMoto);
caja([0.2, 0.5, 0.05], [0, -0.72, 0.78], rojo, [0, 0, 0], gMoto); esf(0.14, amarillo, gMoto, [0, -0.62, 1.05]); esf(0.1, new THREE.MeshBasicMaterial({ color: 0xfff2a8 }), gMoto, [0, -0.7, 1.05], 10);
for (const s of [-1, 1]) caja([0.16, 0.1, 0.04], [s * 0.26, 0.05, 0.42], grisOsc, [0, 0, 0], gMoto);
const polvoMoto = Array.from({ length: 8 }, () => figura(bolaTex, [0.62, 0.52, 0.40]));

// ============================== MINA ==============================
const gMina = en(new THREE.Group()); mundo.add(gMina);
caja([500, 500, 0.2], [MX, 80, -0.13], toon([0.74, 0.66, 0.40], 0.8)); caja([44, 40, 0.2], [MX, 4, -0.1], sueloMina);
const ruedaMina = castillete(gMina, MX + 1.5, 13.5, 11.5);
caja([7, 5, 3.4], [MX + 8.5, 13, 1.7], chapaT); caja([7.4, 5.4, 0.25], [MX + 8.5, 13, 3.6], oxido, [0, rad(6), 0]); caja([1.2, 0.1, 2.1], [MX + 7.5, 10.48, 1.05], grisOsc);
for (const [x, y, r, col] of [[MX - 10, 20, 6, [0.62, 0.56, 0.42]], [MX - 4, 15.5, 4.6, [0.56, 0.50, 0.38]], [MX + 14, 22, 7, [0.66, 0.60, 0.44]]]) { const m = esf(r, toon(col, 0.78), gMina, [x, y, -r * 0.25], 24); m.scale.z = 0.8; }
// la boca tapiada
const BO = V3(MX - 3.6, 10.6, 0);
for (const s of [-1, 1]) caja([0.4, 0.6, 2.9], [BO.x + s * 1.2, BO.y, 1.45], gris); caja([3.2, 0.7, 0.45], [BO.x, BO.y, 3.1], gris); caja([2.0, 0.1, 2.9], [BO.x, BO.y + 0.2, 1.45], plano([0.02, 0.02, 0.03]));
for (const [z, a] of [[0.7, 6], [1.5, -8], [2.3, 5]]) caja([2.7, 0.08, 0.3], [BO.x, BO.y - 0.3, z], madera, [0, rad(a), 0]);
const cerrada = new THREE.Group(); cerrada.position.set(BO.x, BO.y - 0.38, 3.0); gMina.add(cerrada); caja([1.5, 0.05, 0.42], [0, 0, -0.75], blanco, [0, 0, 0], cerrada); texto('CERRADA', 0.2, '#b5231d', { padre: cerrada }).position.set(0, -0.04, -0.75);
for (const dx of [-0.6, 0.6]) barra([dx, 0, 0], [dx, 0, -0.55], 0.025, negro, cerrada);
// alambrado con el cartel
for (let x = -11; x <= 11; x += 2.2) caja([0.1, 0.1, 1.5], [MX + x, 5, 0.75], maderaOsc);
for (const z of [0.5, 0.95, 1.4]) cable([MX - 11, 5, z], [MX + 11, 5, z], 0.03);
for (const dx of [-1.3, 1.3]) caja([0.1, 0.1, 2.7], [MX - 0.2 + dx, 4.6, 1.35], maderaOsc);
caja([3.5, 0.08, 0.72], [MX - 0.2, 4.55, 2.2], blanco); texto('MINA DE URANIO', 0.25, '#181420').position.set(MX - 0.2, 4.49, 2.2);
const RA = V3(MX + 3.5, 4.55, 2.0); caja([0.1, 0.1, 2.5], [RA.x, RA.y + 0.1, 1.25], maderaOsc);
const radMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: radTex, transparent: true })); radMesh.position.copy(RA); gMina.add(radMesh);
const cruzRad = figura(cruzTex);
traer('Barrel_01', [MX - 6.5, 6.6, 0], 0.4); traer('Barrel_01', [MX - 7.3, 7.1, 0], 1.3); traer('wooden_crate_01', [MX + 4.6, 7.5, 0], 0.5); traer('hand_truck', [MX + 5.6, 8.4, 0], 2.2);
for (const [x, y, a] of [[MX - 14, 12, 5.5], [MX + 15, 9, 5]]) arbol(x, y, a, [HOJA[3], HOJA[2]], gMina);
const rodadora = esf(0.38, toon([0.66, 0.52, 0.28], 0.7), gMina, [0, 0, 0], 8);
const polvoMina = Array.from({ length: 8 }, (_, i) => ({ m: figura(bolaTex, [0.70, 0.60, 0.42]), f: i / 8, y: entre(0, 8) }));
const negroP = plano([0.01, 0.01, 0.012]), pajaros = [];
for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.userData = { x: entre(-7, 7), y: entre(14, 26), z: entre(9, 15), f: entre(0, 9) }; gMina.add(g); pajaros.push(g);
  for (const s of [-1, 1]) g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.08).translate(s * 0.2, 0, 0).rotateX(Math.PI / 2), negroP)); }

// ============================== TÚNEL ==============================
const gTunel = en(new THREE.Group()); mundo.add(gTunel);
caja([8, 34, 0.3], [TX, 6, -0.15], rocaOsc); caja([8, 34, 0.5], [TX, 6, 3.75], rocaOsc);
for (const s of [-1, 1]) caja([1.2, 34, 4], [TX + s * 3.1, 6, 1.9], roca);
caja([8, 1, 4], [TX, 21, 1.9], roca);
const MARCOS = [-5, -2, 1, 4, 7, 10, 13, 16];
for (const y of MARCOS) { for (const s of [-1, 1]) caja([0.3, 0.3, 3.1], [TX + s * 2.2, y, 1.55], madera); caja([5.2, 0.34, 0.3], [TX, y, 3.22], madera);
  for (const s of [-1, 1]) barra([TX + s * 2.2, y, 2.3], [TX + s * 1.5, y, 3.1], 0.16, maderaOsc, gTunel); }
for (const y of [-3.5, -0.5, 2.5, 5.5, 8.5, 11.5, 14.5]) caja([4.6, 0.9, 0.08], [TX, y, 3.42], maderaOsc);
for (const s of [-1, 1]) caja([0.08, 30, 0.1], [TX + s * 0.55, 6, 0.05], gris); for (let y = -8; y < 20; y += 0.9) caja([1.6, 0.2, 0.06], [TX, y, 0.02], maderaOsc);
for (let i = 0; i < 14; i++) esf(entre(0.2, 0.45), i % 2 ? roca : rocaOsc, gTunel, [TX + (i % 2 ? 1 : -1) * entre(1.5, 2.3), entre(-6, 18), 0.1], 7);
const vagon = new THREE.Group(); vagon.position.set(TX, 6.5, 0); gTunel.add(vagon); caja([1.4, 1.8, 0.75], [0, 0, 0.72], oxido, [0, 0, 0], vagon); caja([1.5, 1.9, 0.1], [0, 0, 1.1], grisOsc, [0, 0, 0], vagon);
for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const r = cil(0.2, 0.1, [sx * 0.55, sy * 0.6, 0.22], grisOsc, 14, vagon); r.rotation.y = Math.PI / 2; }
for (const y of [0, 9]) { const f = esf(0.16, new THREE.MeshBasicMaterial({ color: 0xffe08a }), gTunel, [TX - 1.4, y + 0.3, 3.0], 10); f.castShadow = false; caja([0.2, 0.2, 0.12], [TX - 1.4, y + 0.3, 3.12], grisOsc); }
const aguaTunel = new THREE.Mesh(new THREE.BoxGeometry(5.2, 34, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.10, 0.42, 0.80), transparent: true, opacity: 0.5, depthWrite: false })); gTunel.add(aguaTunel);
const aguaTapa = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 34), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 0.78, 1.0), transparent: true, opacity: 0.45, depthWrite: false })); gTunel.add(aguaTapa);
const BURB = Array.from({ length: 36 }, (_, i) => ({ m: figura(burbTex), x: i < 14 ? 1.95 + entre(-0.35, 0.3) : (i % 2 ? 1 : -1) * (2.0 + entre(-0.3, 0.25)), y: i < 14 ? 0.8 + entre(-0.3, 0.1) : MARCOS[2 + (i % 4)] + entre(-0.3, 0.1), f: entre(0, 1), v: entre(0.7, 1.2), s: entre(0.13, 0.26) }));
BURB.forEach(b => { b.m.renderOrder = 5; b.m.material.depthTest = false; });
const COS = Array.from({ length: 30 }, (_, i) => ({ m: figura(coTex), a: entre(0, 6.28), b: entre(0, 1), d: i * 0.07, v: entre(0.8, 1.2) }));
const O2S = Array.from({ length: 12 }, (_, i) => ({ m: figura(o2Tex), a: i * 0.52, b: entre(0, 1) }));
const rayoLuz = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.35, depthWrite: false })); rayoLuz.position.set(TX, 19.5, 2); gTunel.add(rayoLuz);

// ============================== CUARTO ==============================
const gCuarto = en(new THREE.Group()); mundo.add(gCuarto);
const muroC = toon([0.93, 0.78, 0.56], 0.84);
caja([8, 9, 0.2], [CX, -1, -0.1], toon([0.70, 0.50, 0.30], 0.8)); caja([8, 0.4, 4], [CX, 3.2, 2], muroC); for (const s of [-1, 1]) caja([0.4, 9, 4], [CX + s * 4, -1, 2], muroC); caja([8.4, 9, 0.3], [CX, -1, 4.15], blanco);
for (let x = -3.5; x < 4; x += 1) caja([0.03, 9, 0.21], [CX + x, -1, -0.1], maderaOsc); caja([8, 0.1, 0.25], [CX, 2.98, 0.125], maderaOsc);
caja([1.7, 0.1, 1.5], [CX - 1.9, 2.98, 2.2], toon([0.12, 0.16, 0.34], 0.8)); for (const [w, h, dx, dz] of [[1.9, 0.12, 0, 0.78], [1.9, 0.12, 0, -0.78], [0.12, 1.6, 0.9, 0], [0.12, 1.6, -0.9, 0], [0.08, 1.5, 0, 0], [1.7, 0.08, 0, 0]]) caja([w, 0.14, h], [CX - 1.9 + dx, 2.95, 2.2 + dz], blanco);
caja([1.15, 0.12, 2.3], [CX + 2.6, 2.97, 1.15], maderaOsc); esf(0.06, amarillo, gCuarto, [CX + 2.2, 2.88, 1.1]);
caja([1.4, 2.3, 0.4], [CX + 2.7, 1.2, 0.3], maderaOsc); caja([1.3, 2.2, 0.22], [CX + 2.7, 1.2, 0.6], blanco); caja([1.34, 1.5, 0.1], [CX + 2.7, 0.85, 0.74], rojo); caja([0.9, 0.45, 0.14], [CX + 2.7, 1.95, 0.78], blanco);
caja([2.6, 1.8, 0.03], [CX - 0.4, 0.3, 0.015], toon([0.62, 0.20, 0.20], 0.8));
const BR = V3(CX - 0.6, 0.2, 0);
for (let i = 0; i < 3; i++) barra([BR.x + 0.28 * Math.cos(i * 2.09), BR.y + 0.28 * Math.sin(i * 2.09), 0], [BR.x + 0.2 * Math.cos(i * 2.09), BR.y + 0.2 * Math.sin(i * 2.09), 0.5], 0.05, grisOsc, gCuarto);
cil(0.42, 0.2, [BR.x, BR.y, 0.58], grisOsc, 20); cil(0.36, 0.04, [BR.x, BR.y, 0.69], negro, 20);
const brasas = Array.from({ length: 9 }, (_, i) => esf(entre(0.07, 0.1), new THREE.MeshBasicMaterial({ color: 0xff5a14 }), gCuarto, [BR.x + 0.2 * Math.cos(i * 0.7) * (i ? 1 : 0), BR.y + 0.2 * Math.sin(i * 0.7) * (i ? 1 : 0), 0.74], 8));
const llamitas = [figura(llamaTex), figura(llamaTex), figura(llamaTex)];
const lampara = new THREE.Group(); lampara.position.set(CX + 0.6, 0.4, 4.0); gCuarto.add(lampara); barra([0, 0, 0], [0, 0, -0.7], 0.03, negro, lampara); const pant = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.26, 16).rotateX(Math.PI / 2), amarillo); pant.position.z = -0.8; lampara.add(pant);
en(null);

// ============================== efectos sueltos y personajes ==============================
const ZS = Array.from({ length: 6 }, () => [0, 1, 2].map(() => figura(zTex))); let zUso = 0;
/** Las Z de alguien que duerme: suben y crecen desde (x, y, z). */
function zzz(t, x, y, z, tam = 0.32, dir = 1) { const set = ZS[zUso++]; if (!set) return; set.forEach((m, i) => { const u = (t * 0.62 + i / 3) % 1; ver(m, true, x + dir * (0.42 + 0.42 * u), y, z + 0.28 + 0.75 * u, tam * (0.45 + 0.85 * u), tam * (0.45 + 0.85 * u), Math.sin(u * Math.PI)); m.material.rotation = -0.2 * dir; }); }
const pregs = [0, 1, 2].map(() => figura(pregTex)), virus = figura(virusTex), bact = figura(bactTex), cruces = [figura(cruzTex), figura(cruzTex)];

const Vk = personaje({ ropa: 'campesino', sombrero: 'gorra_marron', extras: ['bigote'], manos: 'mano', calzado: 'bota' });
const R = personaje({ ropa: 'vestido', sombrero: 'pelo_largo_marron', manos: 'mano_clara', calzado: 'zapato' });
const A = personaje({ ropa: 'vestido_delantal', sombrero: 'pelo_rodete_gris', manos: 'mano_clara', calzado: 'zapato' });
const J = personaje({ ropa: 'remera', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato_marron' });
const N = personaje({ ropa: 'remera_celeste', sombrero: 'pelo_rubio', manos: 'mano_clara', calzado: 'zapato', escala: 0.6 });
const P = personaje({ ropa: 'policia', sombrero: 'gorra_policia', manos: 'mano_clara', calzado: 'zapato' });
const S1 = personaje({ ropa: 'bata', sombrero: 'pelo_gris', extras: ['anteojos', 'bigote_blanco'], manos: 'mano_clara', calzado: 'zapato' });
const S2 = personaje({ ropa: 'bata', sombrero: 'pelo_rodete_marron', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });
const TODOS = { Vk, R, A, J, N, P, S1, S2 }; for (const n in TODOS) TODOS[n].raiz.rotation.order = 'ZYX';
const  DESF = { Vk: 0, R: 1.3, A: 2.6, J: 3.9, N: 5.2, P: 0.7, S1: 2, S2: 3.3 };
const MOTO_P = [[[-0.14, 1.02], [-0.42, 0.82], [-0.36, 0.52]], [[0.14, 1.02], [0.42, 0.82], [0.36, 0.52]]];
const MOTO_B = [[[-0.27, 1.02], [-0.52, 0.80], [-0.44, 0.54]], [[0.27, 1.02], [0.52, 0.80], [0.44, 0.54]]];
const AGARRA = [[[-0.27, 1.02], [-0.52, 1.10], [-0.60, 1.30]], [[0.27, 1.02], [0.62, 1.18], [0.50, 1.60]]];
const DORMIDO = { cara: 'serio', ladeo: 20, inclina: 5 };

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [-0.8, -26.6, 1.85], look: [0.2, -21, 1.5], des: 0.4 },
  { t: 1.0, pos: [0.9, -27.3, 1.8], look: [0.1, -23, 1.65], des: 0.5 },
  { t: despT - 0.2, pos: [0.6, -26.9, 1.9], look: [0.35, -23.3, 1.7], des: 0.6 },
  { t: c[1], pos: [0.2, -9.5, 2.2], look: [0, -2, 1.6], des: 0.35 },
  { t: pueT - 0.1, pos: [0.2, -7.9, 2.1], look: [0.2, -2.2, 1.5], des: 0.5 },
  { t: dormiaT - 0.1, pos: [-0.5, -9.3, 1.8], look: [-0.5, -2.4, 1.1], des: 0.45 },
  { t: c[2], pos: [2.3, -2.8, 2.0], look: [2.7, 1.9, 1.75], des: 0.6 },
  { t: trabT - 0.12, pos: [-1.7, 1.9, 2.1], look: [-2.2, 7.0, 1.6], des: 0.6 },
  { t: camT - 0.1, pos: [0.3, 4.0, 2.0], look: [0.3, 9.5, 1.2], des: 0.5 },
  { t: alDespT - 0.05, pos: [1.3, 5.7, 2.1], look: [1.2, 9.5, 1.65], des: 0.7 },
  { t: recT - 0.08, pos: [1.25, 6.7, 2.15], look: [1.2, 9.5, 1.95] },
  { t: c[3], pos: [0.6, 4.5, 2.15], look: [0.55, 9.4, 1.7], des: 0.5 },
  { t: vodT - 0.1, pos: [0.3, 7.15, 2.25], look: [0.15, 9.2, 2.2], foco: 2.0, des: 1.3 },
  { t: adulT - 0.1, pos: [0.7, 5.3, 2.1], look: [0.8, 9.35, 1.8], des: 0.6 },
  { t: c[4], pos: [2.1, -2.4, 1.8], look: [2.8, 1.9, 0.8], des: 0.6 },
  { t: hastaT - 0.1, pos: [-2.0, -3.5, 1.55], look: [-2.8, -0.5, 1.05], foco: 3.0, des: 1.2 },
  { t: roncaT - 0.1, pos: [-2.5, -2.5, 1.35], look: [-2.8, -0.5, 1.05], foco: 2.0, des: 1.4 },
  { t: c[5], pos: [0, -7.4, 2.25], look: [0, -1.4, 1.6], des: 0.35 },
  { t: buscT - 0.1, pos: [0.1, -5.9, 2.0], look: [0.1, -1.3, 1.7], des: 0.5 },
  { t: bacT + 0.35, pos: [0.1, -5.7, 2.3], look: [0.1, -1.3, 2.15], des: 0.5 },
  { t: c[6], pos: [MX - 1.5, -9, 2.4], look: [MX + 1, 10, 5.5], cut: true, des: 0.3 },
  { t: minaT - 0.1, pos: [MX - 0.7, -3.2, 2.1], look: [MX - 0.6, 4.5, 2.05], des: 0.4 },
  { t: abanT - 0.1, pos: [MX - 3.2, 0.6, 2.0], look: [MX - 3.8, 10.5, 1.7], des: 0.4 },
  { t: c[7], pos: [-0.4, 5.3, 2.15], look: [-0.6, 10.5, 1.6], cut: true, des: 0.5 },
  { t: masT - 0.1, pos: [0, 1.5, 3.9], look: [0, 18, 2.4], des: 0.3 },
  { t: yEsT - 0.25, pos: [-0.35, 7.5, 2.0], look: [-0.3, 10.5, 1.7], des: 0.7 },
  { t: c[8], pos: [0.4, -8.6, 2.6], look: [0, -0.5, 1.2], des: 0.35 },
  { t: cientoT - 0.15, pos: [-2.3, -1.9, 2.0], look: [-2.3, 1.9, 1.85], des: 0.6 },
  { t: algT - 0.1, pos: [0.5, -7.6, 2.0], look: [0.35, -2.6, 1.2], des: 0.45 },
  { t: c[9], pos: [0.05, 9.2, 2.15], look: [0.05, 13.3, 1.9], des: 0.6 },
  { t: miedoT - 0.2, pos: [0.05, 10.0, 2.2], look: [0.05, 13.3, 2.05], des: 0.8 },
  { t: c[10], pos: [MX + 2.5, -8, 2.6], look: [MX + 1.2, 10, 5.0], cut: true, des: 0.3 },
  { t: siT - 0.1, pos: [MX - 3.3, 0.9, 2.1], look: [MX - 3.8, 10.5, 1.8], des: 0.4 },
  { t: soloT - 0.1, pos: [MX + 3.3, 1.0, 2.0], look: [MX + 3.5, 4.55, 1.95], des: 0.8 },
  { t: c[11], pos: [TX + 0.3, -6.5, 2.0], look: [TX, 6, 1.7], cut: true, des: 0.35 },
  { t: sostT - 0.1, pos: [TX + 0.9, -2.0, 1.7], look: [TX - 1.0, 1.0, 2.2], des: 0.5 },
  { t: cerrT - 0.15, pos: [TX + 0.4, -4.6, 2.6], look: [TX, 5, 1.0], des: 0.35 },
  { t: c[12], pos: [TX + 0.7, -2.2, 2.4], look: [TX + 2.0, 1.0, 0.9], des: 0.5 },
  { t: esaT - 0.05, pos: [TX + 1.1, -0.9, 2.05], look: [TX + 2.0, 1.0, 1.0], des: 0.7 },
  { t: gasT - 0.1, pos: [TX - 0.3, -4.4, 2.5], look: [TX, 4, 2.0], des: 0.35 },
  { t: monoT - 0.1, pos: [TX + 0.2, -1.6, 2.4], look: [TX, 10, 2.3], des: 0.35 },
  { t: c[13], pos: [0.3, -9.5, 2.4], look: [0, -1, 1.4], cut: true, des: 0.35 },
  { t: dejT - 0.1, pos: [-0.5, -6.2, 2.2], look: [-0.55, -1.6, 2.0], des: 0.6 },
  { t: c[14], pos: [CX + 0.3, -4.1, 2.0], look: [CX + 0.2, 0.5, 1.5], cut: true, des: 0.4 },
  { t: brasT - 0.2, pos: [CX - 0.2, -2.7, 1.7], look: [CX - 0.6, 0.2, 0.95], des: 0.6 },
  { t: c[15], pos: [0.4, -26, 2.2], look: [0.3, -19, 1.7], cut: true, des: 0.4 },
  { t: empT - 0.1, pos: [-0.9, -24.4, 2.1], look: [-0.9, -19, 1.55], des: 0.5 },
  { t: c[16], pos: [-0.7, -23.5, 2.15], look: [-0.65, -19, 1.9], des: 0.7 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('¡5 DÍAS DORMIDO!', 2.55, c[1] - 0.05, 78);
grande('+7.000 CASAS', masT, yEsT - 0.3, 84);
grande('Kazajistán · 2015', c[15] + 0.1, empT - 0.2, 74);
tag({ text: 'Radiación normal', en: () => gGeiger.localToWorld(V3(0, 0, 0.2)), off: [130, 280], from: normalT - 0.05, to: c[8] - 0.1 });
tag({ text: 'Madera', en: [TX - 2.2, 1, 2.0], off: [250, -260], from: sostT, to: cerrT - 0.25 });
tag({ text: 'Monóxido de carbono', en: [TX + 0.2, 6, 2.7], off: [0, -420], from: monoT, to: c[13] - 0.1 });
tag({ text: 'Menos oxígeno', en: () => Vk.punto(0, 1.95), off: [150, -300], from: oxiT - 0.3, to: c[14] - 0.1 });
tag({ text: 'Brasero', en: [BR.x, BR.y, 0.8], off: [230, -230], from: brasT, to: c[15] - 0.1 });

// ---------- sonidos ----------
sfx(0, 'drill', 0.3); sfx(1.9, 'thud', 0.35);
sfx(dormiaT + 0.42, 'thud', 0.5); sfx(camT + 0.7, 'thud', 0.5); sfx(nadieT, 'pop', 0.4);
sfx(vodT, 'clang', 0.35); sfx(roncaT, 'roll', 0.4); sfx(virT, 'pop', 0.35); sfx(bacT, 'pop', 0.35); sfx(nadaT, 'tap', 0.5);
sfx(c[6] + 0.1, 'riser', 0.35); sfx(abanT, 'clang', 0.3); sfx(normalT, 'tap', 0.5);
sfx(cayT + 0.3, 'thud', 0.5); sfx(cayT + 0.85, 'thud', 0.5); sfx(vecesT + 0.25, 'thud', 0.55);
sfx(uranT, 'tap', 0.55); sfx(c[10] - 0.05, 'riser_to', 0.5);
sfx(cerrT + 0.7, 'splash', 0.6); sfx(inunT, 'splash', 0.45); sfx(soltT, 'hiss', 0.35); sfx(gasT, 'puff', 0.4); sfx(monoT, 'hiss', 0.3);
sfx(c[13] + 0.1, 'hiss', 0.35); sfx(brasT, 'hiss', 0.3); sfx(lesT, 'puff', 0.45);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
const cae = (t, t0, d = 0.38) => { const u = lin(t, t0, t0 + d); return u * u * (1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (t - t0 - d) / 0.3)) * Math.PI)); };
const fuera = (...ms) => ms.flat().forEach(m => { m.visible = false; });
/** Dónde queda la cabeza de alguien parado o tumbado (para las Z). */
const cabezaDe = (p, tumba = 0, lado = 1, esc = 0.85) => { const a = tumba * rad(86), h = 2.25 * esc; return [p.x + lado * Math.sin(a) * h, p.y - 0.05, Math.cos(a) * h + 0.40 * tumba + 0.1]; };

k.run(t => {
  const cx = camera.position.x, enPueblo = Math.abs(cx) < 30, enMina = Math.abs(cx - MX) < 30, enTunel = Math.abs(cx - TX) < 30, enCuarto = Math.abs(cx - CX) < 30;
  gPueblo.visible = enPueblo; gMina.visible = enMina; gTunel.visible = enTunel; gCuarto.visible = enCuarto;
  const pose = {}; zUso = 0; ZS.flat().forEach(m => { m.visible = false; });
  const pon = (n, p, tumba = 0, lado = 1, ronca = false, esc = 0.85) => { pose[n] = { p, tumba, lado }; if (ronca) { const h = cabezaDe(p, tumba, lado, esc); zzz(t + DESF[n], h[0], h[1], h[2] + (p.alto || 0), 0.34 * esc / 0.85 + 0.04, tumba > 0.5 ? lado : (p.ladeo || 0) < 0 ? -1 : 1); } };
  fuera(pregs, virus, bact, cruces, cruzRad, polvoMoto, COS.map(x => x.m), O2S.map(x => x.m), BURB.map(x => x.m), polvoMina.map(x => x.m), llamitas);
  gMoto.visible = gBot.visible = gMesa.visible = tubo.visible = gGeiger.visible = gPiz.visible = pelota.visible = valija.visible = manzana.visible = false;

  if (enPueblo) {
    mecer(t); ruedaLejos.rotation.y = t * 0.3;
    gEsc.visible = (t >= c[2] && t < trabT - 0.12) || (t >= c[4] && t < hastaT - 0.1); gTieCartel.visible = (t >= c[1] && t < camT - 0.1) || (t >= hastaT - 0.1 && t < c[5]);
    // el gato respira (y ronca cuando le toca)
    const resp = 1 + 0.10 * Math.sin(t * 3.2); gatoCuerpo.scale.set(0.34, 0.2, 0.16 * resp); gatoCab.position.z = 0.17 + 0.012 * Math.sin(t * 3.2);
    if (t >= c[4] && t < c[5]) zzz(t, GA.x - 0.3, GA.y - 0.2, GA.z + 0.45, t > roncaT - 0.1 ? 0.3 : 0.24, -1);

    if (t < c[1]) {                                                                     // ---- la moto ----
      const u = clamp01(t / 2.2), ym = -19.5 - 4.0 * (1 - (1 - u) * (1 - u)), anda = 1 - prog(t, 1.5, 2.2), xm = 0.28 * Math.sin(t * 4.3 + 0.4) * anda, lean = 0.13 * Math.sin(t * 4.3 + 0.9) * anda;
      gMoto.visible = true; gMoto.position.set(xm, ym, 0); gMoto.rotation.y = lean; ruedasMoto.forEach(r => { r.rotation.z = (ym + 19.5) / 0.37; });
      const tl = lean / rad(86), sacude = 0.5 + 0.5 * Math.sin(t * 13);
      pon('Vk', { x: xm, y: ym + 0.18, alto: 0.03, piernas: MOTO_P, brazos: MOTO_B, cara: 'serio', ladeo: 17 + 5 * Math.sin(t * 2.4) + (t > 2.2 ? 6 * sacude : 0), inclina: 5 }, tl, 1, true);
      pon('R', { x: xm + 0.78, y: ym + 0.66, alto: 0.16, piernas: MOTO_P, cara: 'sorpresa', brazos: mezclar(ARRIBA, AGARRA, t > 1.6 ? sacude : 0.3 + 0.3 * Math.sin(t * 9)) }, tl, 1);
      polvoMoto.forEach((m, i) => { const q = (t * 1.6 + i / 8) % 1; ver(m, anda > 0.1, xm + 0.5 * Math.sin(i * 2.1) * q, ym + 1.0 + 2.2 * q, 0.25 + 0.5 * q, (0.3 + 0.8 * q) * anda, (0.3 + 0.8 * q) * anda, 0.6 * (1 - q)); });
    } else if (t < c[2]) {                                                              // ---- se duermen en plena calle ----
      const tj = cae(t, dormiaT + 0.12), suenio = prog(t, 6.2, 6.6);
      pon('J', t < 5.7 ? { ...camina(t, c[1] - 0.4, 5.7, -1.2, 0.0, -2.5), cara: 'normal' } : { x: 0.0, y: -2.5, cara: suenio > 0.5 ? 'serio' : 'neutro', brazos: mezclar(TAPA, POSES.quieto, suenio), ladeo: 20 * suenio, inclina: 6 * suenio }, tj, -1, suenio > 0.6);
      pon('R', t < dormiaT + 0.3 ? { ...camina(t, c[1] - 0.6, 5.6, 2.1, 1.3, -1.2), cara: 'sonrisa' } : { x: 1.3, y: -1.2, cara: 'sorpresa', brazos: ARRIBA, alto: hop(t, dormiaT + 0.32, 0.2) });
    } else if (t < c[3]) {                                                              // ---- escuela, trabajo, caminando ----
      pon('N', { x: 1.8, y: 1.9, escala: 0.6, ...DORMIDO }, 0, 1, true, 0.6);
      pelota.visible = true; { const q = clamp01((t - c[2]) / 1.2), bx = 2.45 + 0.9 * q; pelota.position.set(bx, 1.6, 0.15 + 0.3 * Math.abs(Math.sin(q * 7)) * (1 - q)); pelota.rotation.y = bx * 5; }
      pon('A', { x: TI.x, y: TI.y + 0.75, cara: 'serio', ladeo: -22, inclina: -6, brazos: 'jarras' }, 0, 1, true);
      manzana.visible = true; { const q = clamp01((t - trabT) / 0.7); manzana.position.set(TI.x + 0.55 + 0.5 * q, TI.y - 0.35, Math.max(0.085, 0.86 - 2.6 * q * q + (q > 0.55 ? 0.25 * Math.sin((q - 0.55) / 0.45 * Math.PI) : 0))); }
      const tv = t < alDespT - 0.35 ? cae(t, camT + 0.36) : 1 - prog(t, alDespT - 0.35, alDespT), despierto = t > alDespT - 0.1;
      if (t > trabT - 0.1) pon('Vk', t < camT + 0.36 ? { ...camina(t, camT - 0.45, camT + 0.36, 2.2, 1.2, 9.5), cara: 'serio', ladeo: 14 } : despierto ? { x: 1.2, y: 9.5, cara: 'sorpresa', brazos: mezclar(POSES.quieto, ENCOGE, prog(t, nadieT - 0.15, nadieT + 0.15)), alto: hop(t, alDespT, 0.16) }
        : { x: 1.2, y: 9.5, ...DORMIDO }, tv, -1, t > camT + 0.2 && !despierto);
      pregs.forEach((m, i) => { const kq = popIn(t, nadieT + i * 0.14, c[3] - 0.05, 0.22); ver(m, kq > 0.01, 1.2 + (i - 1) * 0.5, 9.45, 2.62 + 0.14 * (i === 1) + 0.03 * Math.sin(t * 5 + i), 0.34 * kq); m.material.rotation = (i - 1) * -0.25; });
    } else if (t < c[4]) {                                                              // ---- culpan al vodka ----
      const sube = prog(t, c[3] + 0.5, c[3] + 0.85), brP = mezclar(POSES.quieto, POSES.saludo, sube), agita = t > adulT - 0.1 ? 0.06 * Math.sin(t * 16) : 0;
      pon('P', t < c[3] + 0.55 ? { ...camina(t, c[3] - 0.5, c[3] + 0.55, -1.15, -0.1, 9.2), cara: 'enojado' } : { x: -0.1, y: 9.2, cara: 'enojado', brazos: brP, ladeo: agita * 60, alto: hop(t, adulT, 0.1) });
      pon('Vk', t < c[3] + 0.4 ? { ...camina(t, c[3] - 0.3, c[3] + 0.4, 1.2, 1.75, 9.5), cara: 'triste' } : { x: 1.75, y: 9.5, cara: 'triste', brazos: mezclar(POSES.quieto, ENCOGE, prog(t, adulT - 0.2, adulT + 0.1)) });
      pon('A', { x: TI.x, y: TI.y + 0.75, cara: 'serio', ladeo: -22, inclina: -6, brazos: 'jarras' }, 0, 1, true);
      pose.P && TODOS.P.posar(vivo(pose.P.p, t, DESF.P));
      if (t > c[3] + 0.5) { const h = manoMundo(P, brP); gBot.visible = true; gBot.position.set(h.x + agita, h.y - 0.06, h.z - 0.02); gBot.rotation.y = agita * 3; }
    } else if (t < c[5]) {                                                              // ---- los niños y el gato ----
      pon('N', { x: 1.8, y: 1.9, escala: 0.6, cara: 'serio' }, 1, 1, true, 0.6); pelota.visible = true; pelota.position.set(1.35, 1.5, 0.15);
      pon('A', { x: TI.x, y: TI.y + 0.75, cara: 'serio', ladeo: -22, inclina: -6, brazos: 'jarras' }, 0, 1, true);
    } else if (t < c[6]) {                                                              // ---- los científicos ----
      gMesa.visible = true;
      const mira = prog(t, buscT - 0.2, buscT + 0.15), nada = prog(t, nadaT - 0.15, nadaT + 0.15);
      pon('S1', t < 20.95 ? { ...camina(t, c[5] - 0.3, 20.95, -1.95, -0.8, -1.25), cara: 'serio' } : { x: -0.8, y: -1.25, cara: nada > 0.5 ? 'triste' : 'serio', brazos: mezclar(mezclar(POSES.quieto, ACERCA, mira), ENCOGE, nada), inclina: 9 * mira * (1 - nada) });
      const brS2 = mezclar(mezclar(POSES.quieto, POSES.saludo, prog(t, virT - 0.1, virT + 0.2)), ENCOGE, nada);
      pon('S2', t < 21.1 ? { ...camina(t, c[5] - 0.1, 21.1, 1.95, 1.05, -1.1), cara: 'normal' } : { x: 1.05, y: -1.1, cara: nada > 0.5 ? 'triste' : 'normal', brazos: brS2 });
      pose.S2 && S2.posar(vivo(pose.S2.p, t, DESF.S2));
      if (t > virT - 0.1 && nada < 0.4) { const h = manoMundo(S2, brS2); tubo.visible = true; tubo.position.set(h.x, h.y - 0.05, h.z - 0.02); }
      const kv = popIn(t, virT, c[6] + 1, 0.25), kb = popIn(t, bacT, c[6] + 1, 0.25);
      ver(virus, kv > 0.01, -0.2, -1.4, 2.95 + 0.04 * Math.sin(t * 4), 0.5 * kv); virus.material.rotation = t * 0.8; ver(bact, kb > 0.01, 0.45, -1.4, 2.95 + 0.04 * Math.sin(t * 4 + 2), 0.5 * kb); bact.material.rotation = 0.2 * Math.sin(t * 3);
      cruces.forEach((m, i) => { const kc = popIn(t, nadaT + i * 0.12, c[6] + 1, 0.2); ver(m, kc > 0.01, i ? 0.45 : -0.2, -1.5, 2.95, 0.55 * kc); });
    } else if (t < c[8]) {                                                              // ---- miden la radiación ----
      const brG = mezclar(POSES.quieto, ACERCA, prog(t, c[7] + 0.8, c[7] + 1.1));
      pon('S2', t < c[7] + 0.9 ? { ...camina(t, c[7] - 0.4, c[7] + 0.9, -1.6, -0.5, 10.5), cara: 'normal' } : { x: -0.5, y: 10.5, cara: t > normalT ? 'neutro' : 'serio', brazos: brG });
      pose.S2 && S2.posar(vivo(pose.S2.p, t, DESF.S2));
      const h = manoMundo(S2, t < c[7] + 0.9 ? POSES.quieto : brG); gGeiger.visible = true; gGeiger.position.set(h.x, h.y - 0.08, h.z - 0.02);
      aguja.rotation.y = t < normalT - 0.2 ? 0.5 * Math.sin(t * 9) + 0.3 * Math.sin(t * 23) : -0.75 + 0.05 * Math.sin(t * 12); luzGeiger.visible = t > normalT - 0.1;
    } else if (t < c[9]) {                                                              // ---- ya cayeron más de 140 ----
      gPiz.visible = t < algT - 0.1; pizarra(Math.round(lerp(97, 140, lin(t, c[8] + 0.2, cientoT + 0.45))));
      pon('J', { x: -1.3, y: -1.0, cara: 'serio' }, 1, 1, true);
      pon('N', { x: 1.6, y: 7.2, escala: 0.6, cara: 'serio' }, 1, 1, true, 0.6);
      const ta = cae(t, cayT + 0.05), tp = cae(t, cayT + 0.55), tv = cae(t, vecesT + 0.0), bostezo = prog(t, algT - 0.1, algT + 0.2);
      pon('A', { x: -0.3, y: 1.6, ...(ta > 0 ? DORMIDO : { cara: 'neutro', brazos: TAPA }) }, ta, 1, ta > 0.6);
      pon('P', { x: 2.2, y: 2.6, ...(t > cayT + 0.3 ? DORMIDO : { cara: 'sorpresa', brazos: ARRIBA }) }, tp, -1, tp > 0.6);
      if (t > algT - 0.1) pon('Vk', { x: 1.5, y: -2.6, cara: tv > 0 ? 'serio' : t > algT - 0.1 ? 'neutro' : 'triste', brazos: mezclar(POSES.quieto, TAPA, bostezo * (1 - tv)), ladeo: 16 * bostezo }, tv, -1, tv > 0.6);
    } else if (t < c[10]) {                                                             // ---- miedo a cerrar los ojos ----
      const tiembla = 0.012 * Math.sin(t * 31);
      pon('R', { x: -0.42 + tiembla, y: 13.2, cara: 'sorpresa', brazos: mezclar(TAPA, ARRIBA, 0.25 + 0.2 * Math.sin(t * 7)), alto: hop(t, miedoT, 0.12) });
      pon('J', { x: 0.52 - tiembla, y: 13.5, cara: 'sorpresa', brazos: mezclar(POSES.jarras, TAPA, 0.5 + 0.5 * Math.sin(t * 5 + 1)), alto: hop(t, miedoT + 0.25, 0.12) });
    } else if (t >= c[13] && t < c[14]) {                                               // ---- el gas llega al pueblo ----
      const falta = prog(t, dejT, oxiT + 0.3), duerme = prog(t, oxiT + 0.25, oxiT + 0.6);
      pon('R', { x: -1.3, y: -2.0, cara: duerme > 0.5 ? 'serio' : falta > 0.5 ? 'neutro' : 'normal', brazos: mezclar(POSES.quieto, TAPA, falta * (1 - duerme)), ladeo: -20 * duerme }, 0, 1, duerme > 0.6);
      pon('Vk', { x: 0.2, y: -1.2, cara: duerme > 0.5 ? 'serio' : falta > 0.5 ? 'triste' : 'normal', brazos: mezclar(POSES.quieto, TAPA, falta * (1 - duerme)), ladeo: 20 * duerme }, 0, 1, duerme > 0.6);
      COS.forEach((o, i) => { const u = ((t - c[13] + 1.5) * 0.3 * o.v + o.b) % 1, x = -2.6 + 5.2 * ((i * 0.618) % 1), y = -4.2 + 5 * ((i * 0.381) % 1);
        ver(o.m, true, x + 0.25 * Math.sin(t * 1.3 + o.a), y, 0.15 + 2.9 * u, 0.38 * back(Math.min(1, u * 5)), undefined, Math.min(1, (1 - u) * 4)); });
      O2S.forEach((o, i) => { if (i > 7) return; const px = i < 4 ? -1.3 : 0.2, py = i < 4 ? -2.0 : -1.2, a = o.a * 3 + t * 0.6, kq = 1 - prog(t, dejT + 0.1 + i * 0.12, dejT + 0.4 + i * 0.12);
        ver(o.m, kq > 0.01, px + 0.7 * Math.cos(a), py - 0.15, 2.45 + 0.4 * Math.sin(a * 1.3) + 0.5 * (1 - kq), 0.27 * kq); });
    } else if (t >= c[15]) {                                                            // ---- se mudan; el remate ----
      const xv = lerp(0.6, -1.5, lin(t, c[15] - 0.2, c[16] - 0.15)), anda = t < c[16] - 0.15, resp = prog(t, lesT - 0.1, lesT + 0.25), fase = (0.6 - xv) / 0.62;
      const cam = (dx, y) => camina(t, c[15] - 0.2, c[16] - 0.15, 0.6 + dx, -1.5 + dx, y);
      const brResp = mezclar(POSES.quieto, ARRIBA, resp);
      pon('Vk', anda ? { ...cam(0, -19), cara: 'neutro' } : { x: -1.5, y: -19, cara: resp > 0.5 ? 'feliz' : 'normal', brazos: brResp, alto: hop(t, lesT, 0.16), aplastar: 1 + 0.05 * resp });
      pon('R', anda ? { ...cam(0.9, -18.8), cara: 'triste' } : { x: -0.6, y: -18.8, cara: resp > 0.5 ? 'feliz' : 'normal', brazos: mezclar(POSES.quieto, POSES.abierto, resp), alto: hop(t, lesT + 0.12, 0.14) });
      pon('N', anda ? { ...cam(1.7, -19.1), escala: 0.6, cara: 'normal' } : { x: 0.2, y: -19.1, escala: 0.6, cara: resp > 0.5 ? 'feliz' : 'sonrisa', brazos: brResp, alto: hop(t, lesT + 0.2, 0.2) });
      pon('P', { x: 2.9, y: -17.2, cara: 'serio', brazos: t < c[16] ? SENALA_IZQ : 'quieto' });
      if (anda) { valija.visible = true; valija.position.set(xv - 0.36, -19.06, 0.42 + 0.03 * Math.abs(Math.sin(fase * 6.28))); }
      else { valija.visible = true; valija.position.set(-2.0, -19.25, 0.17); }
      O2S.forEach((o, i) => { const kq = popIn(t, lesT - 0.15 + i * 0.05, END + 2, 0.25), a = o.a + t * 0.5; if (i < 9) ver(o.m, kq > 0.01, -0.65 + 1.6 * Math.cos(a), -18.2, 2.55 + 0.3 * Math.sin(a * 2 + i), 0.34 * kq); });
    }
  }

  if (enMina) {
    ruedaMina.rotation.y = 0.5 * Math.sin(t * 0.7); cerrada.rotation.y = 0.14 * Math.sin(t * 2.3);
    const t0 = t < c[8] ? c[6] : c[10], q = (t - t0) * 0.42; rodadora.position.set(MX - 7 + 16 * q / 1.6, 2.2 + 0.8 * q, 0.38 + 0.3 * Math.abs(Math.sin(q * 9))); rodadora.rotation.set(0, q * 14, 0);
    polvoMina.forEach((p, i) => { const u = ((t - t0) * 0.22 + p.f) % 1; ver(p.m, true, MX - 9 + 18 * u, p.y, 0.5 + 0.5 * Math.sin(u * 6 + i), 0.9 + 0.8 * u, undefined, 0.35 * Math.sin(u * Math.PI)); });
    pajaros.forEach(g => { const d = g.userData, u = (t * 1.2 + d.f) % 16; g.position.set(MX + d.x - 8 + u, d.y, d.z + 0.2 * Math.sin(t * 1.7 + d.f)); const f = 0.5 * Math.sin(t * 10 + d.f); g.children[0].rotation.y = f; g.children[1].rotation.y = -f; });
    const kc = t >= c[10] ? popIn(t, uranT, c[11] + 1, 0.22) : 0; ver(cruzRad, kc > 0.01, RA.x, RA.y - 0.1, RA.z, 1.05 * kc);
  }

  if (enTunel) {
    const nivel = 1.55 * prog(t, cerrT + 0.55, c[12] - 0.1) + 0.03 * Math.sin(t * 2.1); aguaTunel.visible = aguaTapa.visible = nivel > 0.03;
    aguaTunel.scale.z = Math.max(nivel, 0.001); aguaTunel.position.set(TX, 6, nivel / 2); aguaTapa.position.set(TX, 6, nivel + 0.005);
    vagon.position.z = Math.max(0, nivel - 0.75) * 0.5 + (nivel > 0.8 ? 0.03 * Math.sin(t * 2.6) : 0); vagon.rotation.y = nivel > 0.8 ? 0.05 * Math.sin(t * 1.9) : 0;
    rayoLuz.material.opacity = 0.3 + 0.08 * Math.sin(t * 3);
    const fuerza = prog(t, esaT - 0.6, soltT);
    BURB.forEach((b, i) => { const u = (t * 0.9 * b.v + b.f) % 1; ver(b.m, fuerza > 0.02 && i < 36 * fuerza + 5, TX + b.x + 0.12 * Math.sin(t * 5 + i), b.y, 0.15 + (nivel - 0.2) * u, b.s * (0.6 + 0.6 * u), undefined, 0.95); });
    COS.forEach((o, i) => { const tt = t - (soltT + 0.25) - o.d; if (tt < 0) return; const u = (tt * 0.22 * o.v) % 1, x = (i % 2 ? 1 : -1) * (0.3 + 1.6 * o.b) * (1 - 0.5 * u), y = MARCOS[2 + (i % 4)] - 2 + 12 * u;
      ver(o.m, true, TX + x + 0.15 * Math.sin(t * 1.7 + o.a), y, nivel + 0.1 + 1.25 * Math.sqrt(u) + (u > 0.75 ? (u - 0.75) * 5 : 0), 0.44 * back(Math.min(1, u * 6)), undefined, Math.min(1, (1 - u) * 5)); });
  }

  if (enCuarto) {
    lampara.rotation.y = 0.06 * Math.sin(t * 1.4);
    brasas.forEach((b, i) => { const q = 0.75 + 0.25 * Math.sin(t * 6 + i * 1.7); b.material.color.setRGB(1.0 * q, 0.32 * q, 0.06); });
    llamitas.forEach((m, i) => llamaEn(m, t, BR.x + (i - 1) * 0.16, BR.y - 0.12, 0.72, 0.22 + 0.06 * Math.sin(t * 7 + i * 2), i * 2));
    const suenio = prog(t, c[14] + 1.0, c[14] + 1.5), tj = cae(t, brasT + 0.25, 0.45);
    pon('J', { x: CX + 1.0, y: 0.5, cara: suenio > 0.5 ? 'serio' : 'normal', brazos: mezclar(SENALA_IZQ, POSES.quieto, suenio), ladeo: 18 * suenio, inclina: -4 * (1 - suenio) }, tj, 1, suenio > 0.6);
    COS.forEach((o, i) => { if (i > 13) return; const u = ((t - c[14] + 2) * 0.33 * o.v + o.b) % 1; ver(o.m, true, BR.x + (0.3 + 1.9 * u) * Math.cos(o.a), BR.y - 0.2 - 0.3 * u, 0.9 + 2.6 * u, 0.26 * back(Math.min(1, u * 5)), undefined, Math.min(1, (1 - u) * 4)); });
  }

  // personajes: se posan los que tocan y se esconde al resto
  for (const n in TODOS) { const q = pose[n], Pn = TODOS[n]; if (!q) { Pn.posar(oculto); continue; }
    Pn.posar(vivo(q.p, t, DESF[n])); Pn.raiz.rotation.y = q.lado * q.tumba * rad(86); if (q.tumba) Pn.raiz.position.z += 0.40 * (q.p.escala || 0.85) / 0.85 * Math.min(1, Math.abs(q.tumba) * 1.2); }
});
