// Episodio (Historia en 60 Segundos): la tregua de Navidad de 1914 en el frente occidental.
// Cuatro decorados lado a lado en x: TRINCHERA BRITANICA (0), TRINCHERA ALEMANA con arbolitos (40),
// TIERRA DE NADIE (80) y CUARTEL (120). Tiempos de out/kaiser/timing.json (python -m anim3d.narrar kaiser).
// Sin armas apuntando a nadie y sin violencia: los fusiles van al cielo o se bajan. Partículas con tamaño ABSOLUTO.
// Licencia visual: la nieve y el soldado "con las manos en alto" dramatizan el primer paso (ver notas del guion).
//
// LISTA DE TOMAS (una cada 1,5-2 s; plano / acción)
//  0.0 general: el soldado, grande y centrado, camina hacia la nieve con las manos en alto y un regalo   [cartel Navidad 1914]
//  0.9 primer plano: cara nerviosa, gota de sudor
//  1.6 contrapicado: el soldado contra la luna, farol y sacos
//  2.3 medio: dos compañeros asoman por el parapeto con el fusil al cielo                                [cartel Frente occidental]
//  3.0 detalle: el regalo en la mano alzada
//  3.7 primer plano: mira a cámara
//  4.4 general: manos en alto, cae nieve
//  5.2 medio: firme, no se rinde                                                                         [cartel No se rinde]
//  5.9 primer plano: sorprendido
//  6.6 (corte a la trinchera alemana) general: tres alemanes con fusil, arbolitos con velas
//  7.3 primer plano: alemán desconcertado
//  7.8 contrapicado: baja el fusil                                                                       [cartel Nadie disparó]
//  8.4 detalle: fusil apoyado
//  8.9 general: arbolitos con velas                                                                      [cartel Arbolitos con velas]
//  9.7 detalle: arbolito
// 10.5 medio: los alemanes señalan los arbolitos
// 11.3 primer plano: sonríe
// 12.0 medio alto: cantan, notas
// 12.9 primer plano: canta                                                                               [cartel Villancicos]
// 13.4 general: cantan
// 13.97 (corte a la trinchera británica) general: los tres británicos cantan
// 14.7 primer plano: canta
// 15.5 contrapicado: contra la luna
// 16.3 medio: grita el saludo con la mano en la boca                                                     [cartel Saludos]
// 17.0 detalle: gorra que se agita
// 17.69 (corte a tierra de nadie) general: el soldado camina por la nieve                                [cartel Tierra de nadie]
// 18.3 primer plano
// 18.76 general: salen de las dos trincheras
// 19.5 medio contrapicado: avanzan
// 20.3 medio: se acercan
// 21.0 primer plano: sonríen
// 21.5 detalle: apretón de manos
// 22.0 medio: saludan
// 22.45 medio: cigarrillos                                                                               [cartel Cigarrillos]
// 23.2 detalle: paquete
// 23.7 primer plano: pan                                                                                 [cartel Comida]
// 24.3 medio: botella
// 25.0 detalle: botón                                                                                    [cartel Botones]
// 25.7 medio: los dos con sus botones
// 26.66 medio: ven una pelota                                                                            [cartel Lo más famoso]
// 27.4 detalle: pelota
// 28.1 primer plano: patada                                                                              [cartel Fútbol]
// 28.7 general: pelotazo
// 29.34 general: patean                                                                                  [cartel ¿El gran partido?]
// 30.2 medio: pelota que se va
// 31.0 primer plano: cara de duda
// 31.9 contrapicado: pelota en el aire
// 32.7 medio: improvisan                                                                                 [cartel Pelotazos]
// 33.5 detalle: pie y pelota
// 34.2 general alto: pocos jugando                                                                       [cartel Pocos lugares]
// 34.8 primer plano: risa
// 35.26 medio: miran a cámara (revelación)
// 36.0 primer plano: tranquilo                                                                           [cartel Lo más increíble]
// 36.9 (corte al cuartel) general: dos jefes                                                             [cartel Nadie lo ordenó]
// 38.2 primer plano: jefe rechaza                                                                        [cartel Tregua rechazada]
// 39.0 detalle: sello NO
// 39.8 medio: brazos cruzados
// 40.4 (corte a tierra de nadie) general: festejan                                                       [cartel Lo hicieron solos]
// 41.2 primer plano: risas
// 41.8 medio: brindis
// 42.28 (corte al cuartel) general: llega el telegrama                                                   [cartel Los jefes]
// 43.0 primer plano: jefe enojado
// 43.65 detalle: sello PROHIBIDO                                                                         [cartel Prohibido]
// 44.4 medio: señala la puerta
// 45.25 (corte a tierra de nadie) general: se despiden                                                   [cartel No se repitió así]
// 45.9 medio: caminan hacia su lado
// 46.5 primer plano: mira atrás
// 47.17 (corte a la trinchera británica) general: vuelve a su trinchera                                  [cartel Casi 4 años más]
// 48.0 primer plano: serio
// 48.8 medio: los compañeros callados
// 49.5 contrapicado: luna
// 49.96 (corte a tierra de nadie, de noche) general: las dos trincheras cantan, él con las manos en alto [cartel Esa noche]
// 51.1 medio: cantan
// 51.9 primer plano: sonríe a cámara
// 52.5 general final: igual que el cuadro 0
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { gradientTex } from '/lib/kit.js';
import { tex, surface, picture, windowPic, hills } from '/lib/decor.js';

const NIGHT = [[0, '#141b3d'], [0.5, '#2c3a73'], [1, '#6a74a8']], DAY = [[0, '#8fb8dc'], [0.55, '#cfe2ee'], [1, '#f3ead0']];
const mixHex = (a, b, u) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), u).getHexString();
const skyAt = u => DAY.map(([s, col], i) => [s, mixHex(NIGHT[i][1], col, u)]);
const k = await setup('kaiser', { sky: NIGHT, light: { ambient: 1.62, sun: 1.7 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const BX = 0, GX = 40, NX = 80, HX = 120;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);

// ---------- tiempos ----------
const T = {
  ger: at('otro', c[1]) - 0.4, brit2: c[3], nml: at('tierra', c[3]) - 0.15, hq: at('nadie', c[8]) - 0.1,
  nml2: at('soldados', 39) - 0.25, hq2: c[9], nml3: at('y', 45.0) - 0.15, brit3: c[10], nml4: at('pero', c[10]) - 0.1,
};
const lanzT = at('nadie', c[1]), arbT = at('arbolitos', c[2]), velT = at('velas', c[2]), cantT = at('cantaban', c[2]);
const britT = at('respondieron', c[3]), gritT = at('gritos', c[3]);
const salT = at('salieron', c[4]), manoT = at('mano', c[4]);
const cigT = at('cigarrillos', c[5]), comT = at('comida', c[5]), alcT = at('alcohol', c[5]), botT = at('botones', c[5]);
const famT = at('famoso', c[6]), futT = at('futbol', c[6]);
const ojoT = at('ojo', c[7]), peliT = at('peliculas', c[7]), pelaT = at('pelotazos', c[7]), pocoT = at('pocos', c[7]);
const increT = at('increible', c[8]), ordT = at('ordeno', c[8]), gobT = at('gobiernos', c[8]), rechT = at('rechazado', c[8]), solosT = at('solos', c[8]);
const jefT = at('jefes', c[9]), enteT = at('enteraron', c[9]), prohT = at('prohibieron', c[9]), repT = at('repitio', c[9]);
const guerT = at('guerra', c[10]), anosT = at('anos', c[10]), nocheT = at('noche', c[10]), ejeT = at('ejercitos', c[10]);
const IMPACT = c[8] + 0.46;                                // arranca la voz de la revelación
const placeOf = t => t < T.ger ? 'B' : t < T.brit2 ? 'G' : t < T.nml ? 'B' : t < T.hq ? 'N' : t < T.nml2 ? 'H' : t < T.hq2 ? 'N' : t < T.nml3 ? 'H' : t < T.brit3 ? 'N' : t < T.nml4 ? 'B' : 'N';
const PX = { B: BX, G: GX, N: NX, H: HX };

// ---------- piezas ----------
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const P = (tn, p, t, kk) => { tn.root.visible = true;
  if (p.z === -1.6) { p.y = (p.y || 0) + 0.2; for (const h of ['handL', 'handR']) if (p[h]) p[h] = V(p[h].x, p[h].y + 0.2, p[h].z); }       // escalón de tiro en la trinchera
  tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const ha = (x, y, z) => V(x, y, z < -1 && y < 1.5 ? z + 0.1 : z + 0.4);                   // mano en el mundo, delante del pecho
const toCam = v => V(v.x, v.y + 0.1, 3.4);
const sing = (t, kk = 0) => ({ mood: 'happy', mood2: 'surprised', mix: 0.5 + 0.5 * Math.sin(t * 10 + kk) });
const ins = (t, a, b) => t >= a && t < b;
const rnd = seed => { let s = seed * 9301 + 49297; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

const qMark = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.5), bang2 = k.glyph('!', '#ffd23a', 0.5);
const notes = [0, 1, 2, 3, 4, 5, 6, 7].map(() => k.glyph('♪', '#fff1a8', 0.34));
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.22));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const sweatAt = (on, pos, t) => sweat.forEach((m, i) => { const u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(pos.x + s * (0.3 + 0.25 * u), pos.y + 0.22 + 0.3 * u - 0.6 * u * u, 0.3); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });

// ---------- decorados ----------
const nightStuff = [];                                       // luna y estrellas (solo de noche)
function sky(x0) {
  hills(scene, x0, -14, [[-6, 6.5, 0xc4d2e6], [5, 7.5, 0xd2deec], [0, 5, 0xb8c8de]]);
  hills(scene, x0, -10, [[-3.5, 4.2, 0xdbe6f2], [4.8, 4.6, 0xe4edf6]]);
  const moon = new THREE.Group(); moon.position.set(x0 + 1.9, 3.9, -6); scene.add(moon);
  moon.add(new THREE.Mesh(new THREE.CircleGeometry(0.85, 30), new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.18 })));
  const mm = new THREE.Mesh(new THREE.CircleGeometry(0.5, 30), basic(0xfff4c8)); mm.position.z = 0.01; moon.add(mm);
  nightStuff.push(moon);
  const r = rnd(Math.round(x0) + 7);
  for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.03 + r() * 0.03, 8), basic(0xfff8da)); s.position.set(x0 - 4 + r() * 8, 3.3 + r() * 3, -7); scene.add(s); nightStuff.push(s); }
}
const snow = seed => tex.grass({ base: '#eaf0f7', blade: '#c3d2e4', light: '#ffffff', seed }, 11, 7);
function lantern(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.3 })));
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.26, 10), basic(0xffe9a3)), 0.018); b.position.z = 0.02; g.add(b);
  const cap = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.1, 10), flat(0x2b2f3a)), 0.012); cap.position.set(0, 0.17, 0.02); g.add(cap);
  const ch = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.5), INK); ch.position.set(0, 0.45, 0.01); g.add(ch);
  return g;
}
function trench(x0, seed, { wall = '#6b5239', line = '#3d2c1b' } = {}) {
  surface(scene, snow(seed), 36, 24, x0, 0.003, 3, true);
  surface(scene, tex.planks({ base: wall, line, seed, n: 8 }, 12, 1), 36, 2.6, x0, 1.3, -2.3);
  for (let i = -5; i <= 5; i++) block(scene, 0x3d2c1b, x0 + i * 2.6 - 0.11, x0 + i * 2.6 + 0.11, 0, 2.6, -2.22, -2.34, 0.014);
  block(scene, 0x3d2c1b, x0 - 18, x0 + 18, 2.4, 2.62, -2.2, -2.36, 0.014); k.plane(scene, 0xffffff, 36, 0.12, x0, 2.7, -2.3);
  surface(scene, tex.bricks({ base: '#c2ae7c', mortar: '#7d6a44', rows: 3, cols: 4, seed }, 18, 1), 36, 0.9, x0, 0.45, -1.2);
  k.plane(scene, INK, 36, 0.05, x0, 0.91, -1.19); k.plane(scene, 0xffffff, 36, 0.14, x0, 0.98, -1.195);
  sky(x0);
}
const flicker = [];
function xmasTree(x, z, s) {
  const g = new THREE.Group(); g.position.set(x, 0.96, z); g.scale.setScalar(s); scene.add(g);
  block(g, 0x6b4a2a, -0.06, 0.06, 0, 0.3, 0.06, -0.06, 0.016);
  for (let i = 0; i < 3; i++) { const cn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.62 - i * 0.14, 0.82, 12), flat(0x2f7a4a)), 0.022); cn.position.y = 0.55 + i * 0.5; g.add(cn); }
  for (const [dx, dy] of [[-0.3, 0.45], [0.28, 0.5], [0, 0.72], [-0.18, 1.0], [0.2, 1.05], [0, 1.4], [-0.08, 0.3], [0.1, 0.9]]) {
    const cd = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), basic(0xffe27a)); cd.position.set(dx, dy, 0.42 - Math.abs(dy - 0.4) * 0.25); g.add(cd);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.35 })); gl.position.set(dx, dy, 0.45 - Math.abs(dy - 0.4) * 0.25); g.add(gl); flicker.push(gl);
  }
  const st = new THREE.Mesh(new THREE.CircleGeometry(0.1, 5), basic(0xffd23a)); st.position.set(0, 1.78, 0.2); g.add(st);
  return g;
}
// BRITANICA (0): sacos, escalera, faroles, cajones
trench(BX, 3);
lantern(BX - 1.5, 1.85, -2.15); lantern(BX + 1.6, 1.9, -2.15); lantern(BX + 3.8, 1.85, -2.15);
{ const lad = new THREE.Group(); lad.position.set(BX + 2.3, 0, -1.0); scene.add(lad);
  block(lad, 0x8a5a33, -0.35, -0.29, 0, 1.9, 0.04, -0.04, 0.012); block(lad, 0x8a5a33, 0.29, 0.35, 0, 1.9, 0.04, -0.04, 0.012);
  for (let i = 0; i < 6; i++) block(lad, 0x8a5a33, -0.33, 0.33, 0.25 + i * 0.28, 0.31 + i * 0.28, 0.035, -0.035, 0.01); lad.rotation.x = -0.12; }
block(scene, 0x8a6a3a, BX - 2.3, BX - 1.7, 0, 0.5, -0.4, -0.95, 0.016); block(scene, 0xe9e0c8, BX - 2.3, BX - 1.7, 0.5, 0.56, -0.38, -0.97, 0.01);
block(scene, 0x7a5a30, BX + 1.6, BX + 2.0, 0, 0.4, -0.5, -0.9, 0.016);
// ALEMANA (40): arbolitos con velas encima del parapeto
trench(GX, 5, { wall: '#5a4a3c', line: '#33281e' });
lantern(GX - 1.7, 1.9, -2.15); lantern(GX + 1.7, 1.9, -2.15);
for (const [dx, s] of [[-0.66, 0.5], [0.66, 0.5], [-2.2, 0.62], [2.2, 0.62]]) xmasTree(GX + dx, -1.1, s);
for (const dx of [-3.4, -1.7, 1.7, 3.4]) { const stg = new THREE.Mesh(new THREE.CircleGeometry(0.06, 8), basic(0xffe27a)); stg.position.set(GX + dx, 2.15 + 0.1 * Math.sin(dx), -2.15); scene.add(stg); }
block(scene, 0x6a6258, GX + 2.4, GX + 3.0, 0, 0.45, -0.3, -0.9, 0.016);
// TIERRA DE NADIE (80): nieve abierta, alambre de púas a los lados, cráteres, trincheras lejanas
surface(scene, snow(8), 40, 28, NX, 0.003, 3, true); sky(NX);
for (const sx of [-1, 1]) {
  surface(scene, tex.bricks({ base: '#c2ae7c', mortar: '#7d6a44', rows: 3, cols: 4, seed: 4 }, 3, 1), 6, 1.0, NX + sx * 6.2, 0.5, -3.0); k.plane(scene, 0xffffff, 6, 0.13, NX + sx * 6.2, 1.06, -2.99);
}
for (const [dx, rz, rr] of [[-1.6, -1.6, 0.9], [1.9, -2.3, 1.1], [0.3, -3.6, 1.3], [-3.5, -2.6, 1.0]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(rr, 24), new THREE.MeshBasicMaterial({ color: 0x9aa8bd })); m.rotation.x = -PI / 2; m.scale.y = 0.45; m.position.set(NX + dx, 0.008, rz); scene.add(m); }
function wire(x0, z) {
  for (let i = 0; i < 4; i++) block(scene, 0x4a3a2a, x0 + i * 0.7 - 0.03, x0 + i * 0.7 + 0.03, 0, 0.8, z + 0.03, z - 0.03, 0.01);
  for (const y of [0.3, 0.55, 0.78]) { const pts = []; for (let i = 0; i <= 14; i++) pts.push([x0 + i * 0.15, y + (i % 2 ? 0.06 : -0.02)]); k.stroke(scene, pts, 0.022, false, z); }
}
wire(NX - 4.3, -1.5); wire(NX + 2.2, -1.5);
for (const dx of [-3.4, -2.9, 3.1, 3.6]) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), flat(0xf4f8ff)), 0.014); m.scale.y = 0.6; m.position.set(NX + dx, 0.12, -0.8); scene.add(m); }
lantern(NX - 5.4, 2.3, -2.9); lantern(NX + 5.6, 2.3, -2.9);
k.birds([[NX, 5.6, 2]], -9);
// CUARTEL (120)
surface(scene, tex.stripes({ a: '#efe0bf', b: '#e3cd9e', dot: '#cfae6c' }, 20, 5.5), 36, 12, HX, 6, -2.2);
surface(scene, tex.planks({ base: '#6b4a3a', line: '#3f2a20' }, 30, 1), 36, 1.0, HX, 0.5, -2.19); k.plane(scene, INK, 36, 0.07, HX, 1.02, -2.18);
surface(scene, tex.planks({ base: '#a86f3a', line: '#7a4a24', seed: 4 }, 9, 7), 36, 28, HX, 0.001, 3, true);
windowPic(scene, 1.2, 1.7, HX - 2.6, 3.0, -2.16, { curtain: '#2f4a8a' }); windowPic(scene, 1.2, 1.7, HX + 2.6, 3.0, -2.16, { curtain: '#6a2f3a' });
picture(scene, 2.2, 1.5, HX, 3.3, -2.15, (g, W, H) => { g.fillStyle = '#e8d9ae'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c8443a'; g.lineWidth = 7; g.beginPath(); g.moveTo(W * 0.1, H * 0.2); for (let i = 1; i <= 8; i++) g.lineTo(W * (0.1 + i * 0.1), H * (0.5 + 0.28 * Math.sin(i * 1.7))); g.stroke();
  g.strokeStyle = '#3f6ea8'; g.beginPath(); g.moveTo(W * 0.1, H * 0.35); for (let i = 1; i <= 8; i++) g.lineTo(W * (0.1 + i * 0.1), H * (0.62 + 0.26 * Math.sin(i * 1.7 + 0.5))); g.stroke();
  g.fillStyle = '#1e1428'; for (const [x, y] of [[0.3, 0.3], [0.5, 0.7], [0.72, 0.4]]) { g.beginPath(); g.arc(W * x, H * y, 9, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 420);
block(scene, 0x6b3a22, HX - 1.7, HX + 1.7, 0.72, 0.84, -0.85, 0.15, 0.016); for (const x of [-1.6, 1.6]) block(scene, 0x6b3a22, HX + x - 0.06, HX + x + 0.06, 0, 0.72, -0.8, 0.1, 0.012);
lantern(HX - 1.3, 3.3, -2.1);
const docT = k.sign('TREGUA', 0.52, 0.36, { bg: '#fff7de' }); docT.position.set(HX - 0.15, 0.9, 0.0); docT.rotation.x = -0.6; scene.add(docT);
const noS = k.sign('NO', 0.8, 0.5, { bg: '#e04a4a', fg: '#ffffff' }); noS.visible = false; scene.add(noS);
const proS = k.sign('PROHIBIDO', 1.1, 0.38, { bg: '#e04a4a', fg: '#ffffff' }); proS.visible = false; scene.add(proS);
const wire2 = k.sign('TELEGRAMA', 0.36, 0.25, { bg: '#fff7de' }); wire2.visible = false; scene.add(wire2);

// ---------- props ----------
const prop = fn => { const g = new THREE.Group(); fn(g); g.visible = false; scene.add(g); return g; };
const pack = prop(g => { block(g, 0xd9453a, -0.1, 0.1, -0.11, 0.11, 0.07, -0.07, 0.014); block(g, 0xffd23a, -0.016, 0.016, -0.11, 0.11, 0.075, -0.075, 0.006); block(g, 0xffd23a, -0.1, 0.1, -0.016, 0.016, 0.075, -0.075, 0.006); });
const bread = prop(g => { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), flat(0xd9a45a)), 0.012); b.scale.set(1.5, 0.8, 0.9); g.add(b); });
const bottle = prop(g => { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 10), flat(0x3f8f5a)), 0.01); g.add(b); const n = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.1, 8), flat(0x3f8f5a)), 0.008); n.position.y = 0.14; g.add(n); });
const buttons = [0, 1].map(() => prop(g => { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 14), flat(0xffd23a)), 0.01); b.rotation.x = PI / 2; g.add(b); }));
const ball = prop(g => { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), flat(0xf4f1e8)), 0.014); g.add(b);
  for (const [x, y, z] of [[0, 0.15, 0], [0.13, -0.05, 0.05], [-0.1, -0.08, 0.1], [0, 0, 0.15]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.05, 6), basic(0x1e1428)); p.position.set(x, y, z); p.lookAt(x * 3, y * 3, z * 3 + 0.001); b.add(p); } });
const stamper = prop(g => { block(g, 0xd63c3c, -0.07, 0.07, 0, 0.09, 0.07, -0.07, 0.012); block(g, 0x23262d, -0.03, 0.03, 0.09, 0.26, 0.03, -0.03, 0.012); });
function makeRifle() { const g = new THREE.Group(); g.visible = false; scene.add(g);
  const st = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 0.06), flat(0x8a5a33)), 0.008); st.position.y = -0.4; g.add(st);
  const br = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8), flat(0x4a4f5a)), 0.008); br.position.y = 0.3; g.add(br); return g; }
const rifles = Array.from({ length: 5 }, makeRifle);
const rifleHold = (r, tn, hi, rz) => { tn.hand(hi, tmp); r.visible = true; r.position.copy(tmp).add(tmp2.set(0, 0.1, 0.02)); r.rotation.set(0, 0, rz); };

// ---------- personajes ----------
const KH = 0x9a8a55, GR = 0x6d747d;
const hero = makeToon({ shirt: KH, hair: 0x4a3222, hat: { type: 'kepi', color: 0x8d7f4a, band: 0x3a2c1a }, detail: ['collar', 'belt', 'buttons'], trim: 0xcbbf8a }); scene.add(hero.root);
const B2 = makeToon({ shirt: 0x8d7f4a, hair: 0x23262d, mustache: true, hat: { type: 'kepi', color: 0x8d7f4a, band: 0x3a2c1a }, detail: ['collar', 'belt'], trim: 0xcbbf8a }); scene.add(B2.root);
const B3 = makeToon({ shirt: 0xa3945c, hair: 0xb07a3a, hat: { type: 'kepi', color: 0x8d7f4a, band: 0x3a2c1a }, detail: ['collar', 'buttons'], trim: 0xcbbf8a }); scene.add(B3.root);
const G1 = makeToon({ shirt: GR, hair: 0x6b4a2a, mustache: true, hat: { type: 'kepi', color: 0x59606a, band: 0x2a2f38 }, detail: ['collar', 'buttons', 'belt'], trim: 0xb9bfc8 }); scene.add(G1.root);
const G2 = makeToon({ shirt: 0x7a8088, hair: 0x23262d, hat: { type: 'kepi', color: 0x59606a, band: 0x2a2f38 }, detail: ['collar', 'belt'], trim: 0xb9bfc8 }); scene.add(G2.root);
const G3 = makeToon({ shirt: 0x656c75, hair: 0xe0b050, mustache: true, hat: { type: 'kepi', color: 0x59606a, band: 0x2a2f38 }, detail: ['collar', 'buttons'], trim: 0xb9bfc8 }); scene.add(G3.root);
const J1 = makeToon({ shirt: 0x6b2f3a, hair: 0xc8c8c8, mustache: true, hat: { type: 'kepi', color: 0x8d2a3a, band: 0xffd23a }, detail: ['collar', 'tie', 'badge', 'buttons'], trim: 0xffd23a }); scene.add(J1.root);
const J2 = makeToon({ shirt: 0x4a5560, hair: 0x23262d, mustache: true, hat: { type: 'kepi', color: 0x3a4450, band: 0xd63c3c }, detail: ['collar', 'tie', 'badge', 'buttons'], trim: 0xd9d9d9 }); scene.add(J2.root);
const hd = { h: V(0, 0, 0), b2: V(0, 0, 0), b3: V(0, 0, 0), g1: V(0, 0, 0), g2: V(0, 0, 0), g3: V(0, 0, 0), j1: V(0, 0, 0), j2: V(0, 0, 0) };

// ---------- posiciones del grupo en tierra de nadie ----------
const HXN = NX - 0.3, G1X = NX + 0.45, B2X = NX - 1.15, G2X = NX + 1.3, B3X = NX - 1.9, G3X = NX + 2.1;
const heroX0 = t => 0.1;       // dónde está el héroe en el arranque (las tomas lo siguen)
const kickAt = [28.1, 29.9, 32.6, 34.0];                    // patadas (pelota)
const kick = (t, tk) => ({ y: hop(t, tk - 0.12, 0.1, 0.35), lean: -0.22 * win(t, tk - 0.3, tk + 0.15, 0.1) });

// =====================================================================================
function poseHero(t) {
  let p, x, z = 0.35;
  if (t < T.ger) {                                                  // BRIT: sale con las manos en alto y el regalo
    x = 0.1;
    p = { x, z, face: 0.35, squash: breathe(t) * settle(t, 0.5, 0.08), y: hop(t, 0.3, 0.1) + hop(t, 2.7, 0.08), look: V(x + 1.2, 1.5, 3.2),
      handL: ha(x - 0.42, 1.95, z), wL: 1, handR: ha(x + 0.42, 1.95, z), wR: 1, ...moodAt(t, [[0, 'worried'], [5.0, 'neutral'], [5.9, 'surprised']]) };
  } else if (t < T.nml && t >= T.brit2) {                           // BRIT: cantan
    x = -0.1; p = { x, z, face: 0.3, squash: breathe(t), look: toCam(V(x, 1.4, 0)), ...sing(t, 0), handL: ha(x - 0.3, 1.15, z), wL: 1, handR: ha(x + 0.42, 1.55 + 0.12 * Math.sin(t * 6), z), wR: 1 };
  } else if (t >= T.nml && t < T.hq) {                              // NML: camina, se acerca, intercambios, fútbol
    if (t < c[4]) { const w = go(t, T.nml, c[4] - 0.1, NX - 2.0, HXN, 0.4); x = w.x; p = { ...w, z, face: 0.9, look: V(x + 1.2, 1.4, 3.2), handL: ha(x - 0.3, 1.1, z), wL: 1, handR: ha(x + 0.3, 1.1, z), wR: 0.8, ...moodAt(t, [[0, 'worried'], [T.nml + 0.8, 'surprised']]) }; }
    else {
      x = HXN; const shake = win(t, manoT - 0.3, cigT + 0.1, 0.15), gp = win(t, cigT + 0.2, cigT + 0.9, 0.15), br = win(t, comT + 0.0, comT + 0.7, 0.15), bo = win(t, alcT - 0.1, alcT + 0.7, 0.15), bt = win(t, botT - 0.1, botT + 0.7, 0.15);
      p = { x, z, face: 0.5, squash: breathe(t) * settle(t, c[4], 0.06), look: V(G1X, 1.45, 2.8), y: hop(t, manoT, 0.1),
        handL: ha(x - 0.3, 1.1, z), wL: 1, handR: ha(x + 0.3, 1.05, z), wR: 0.9,
        ...moodAt(t, [[0, 'surprised'], [salT + 1.0, 'happy'], [famT, 'surprised'], [peliT, 'sly'], [pelaT + 0.5, 'happy']]) };
      if (shake > 0.01) { p.handR = ha(NX + 0.08, 1.06 + 0.035 * Math.sin(t * 14), z + 0.15); p.wR = 1; }
      if (gp > 0.01) { p.handL = ha(NX + 0.05, 1.05, z + 0.15); p.wL = 1; }
      if (br > 0.01) { p.handR = ha(NX + 0.1, 1.02, z + 0.15); p.wR = 1; }
      if (bo > 0.01) { p.handL = ha(NX + 0.08, 1.05, z + 0.15); p.wL = 1; }
      if (bt > 0.01) { p.handR = ha(NX + 0.1, 1.0, z + 0.15); p.wR = 1; }
      if (t > 27.0) { p.look = t < 28.0 ? V(G3X, 0.3, 1.4) : toCam(V(x, 1.4, 0)); }
      if (t > kickAt[1] - 0.4 && t < kickAt[1] + 0.3) Object.assign(p, kick(t, kickAt[1]));
      if (t > 35.0) { p.look = toCam(V(x, 1.4, 0)); p.mood = 'happy'; p.mood2 = 'happy'; }
    }
  } else if (t >= T.nml2 && t < T.hq2) {                            // NML: lo hicieron solos
    x = HXN; p = { x, z, face: 0.4, squash: breathe(t), look: toCam(V(x, 1.4, 0)), y: hop(t, T.nml2 + 0.1, 0.14) + 0.06 * Math.abs(Math.sin(t * 5)), mood: 'happy',
      handL: ha(x - 0.4, 1.85, z), wL: 1, handR: ha(x + 0.4, 1.85, z), wR: 1 };
  } else if (t >= T.nml3 && t < T.brit3) {                          // NML: se despiden
    const w = go(t, T.nml3 + 0.2, c[10] - 0.1, HXN, NX - 2.5, 0.4); x = w.x;
    p = { ...w, z, face: lerp(0.5, -PI / 2, prog(t, T.nml3 + 0.2, T.nml3 + 0.6)), mood: 'happy', handR: ha(x + 0.3, 1.85 + 0.12 * Math.sin(t * 11), z), wR: 1, handL: ha(x - 0.3, 1.05, z), wL: 0.8 };
    if (t < T.nml3 + 0.5) { p.walk = 0; p.x = HXN; x = HXN; p.look = V(G1X, 1.4, 2.8); }
  } else if (t >= T.brit3 && t < T.nml4) {                          // BRIT: vuelve serio a su trinchera
    const w = go(t, c[10], c[10] + 1.5, BX + 1.7, BX + 0.1, 0.38); x = w.x; const done = t > c[10] + 1.6;
    p = { ...(done ? {} : w), x, z, face: done ? 0.3 : -PI / 2 + 0.5, squash: breathe(t) * settle(t, c[10] + 1.6, 0.06), look: done ? V(x + 0.6, 1.3, 3.2) : V(x - 1.0, 1.3, 3.0), ...moodAt(t, [[0, 'neutral'], [anosT, 'worried']]),
      handL: ha(x - 0.3, 1.0, z), wL: 0.9, handR: ha(x + 0.3, 1.0, z), wR: 0.9 };
  } else {                                                          // NML de noche: manos en alto, como el cuadro 0
    x = NX; p = { x, z, face: 0.3, squash: breathe(t) * settle(t, T.nml4, 0.08), y: hop(t, T.nml4 + 0.05, 0.1), look: toCam(V(x, 1.4, 0)), ...sing(t, 0.7),
      handL: ha(x - 0.42, 1.95, z), wL: 1, handR: ha(x + 0.42, 1.95, z), wR: 1 };
  }
  P(hero, p, t, 0.9); hero.head.getWorldPosition(hd.h);
}

function poseB2(t) {
  const pl = placeOf(t); let p; const z = -1.6;
  if (t < T.ger) { const x = BX - 0.72; p = { x, z, face: 0.45, squash: breathe(t, 1), look: V(heroX0(t), 1.5, 0.6), ...moodAt(t, [[0, 'worried'], [lanzT - 0.4, 'surprised']]), handR: ha(x + 0.34, 1.0, z), wR: 1, handL: ha(x - 0.3, 1.0, z), wL: 0.8 }; rifleHold(rifles[0], B2, 1, -0.05); }
  else if (ins(t, T.brit2, T.nml)) { const x = BX - 1.0; p = { x, z, face: 0.4, squash: breathe(t, 1), look: toCam(V(x, 1.4, 0)), ...sing(t, 1.3), handL: ha(x - 0.3, 1.1, z), wL: 1, handR: ha(x + 0.35, 1.0 + 0.9 * win(t, gritT - 0.2, T.nml, 0.2) + 0.1 * Math.sin(t * 9), z), wR: 1 }; }
  else if (ins(t, T.nml, T.hq)) {
    if (t < c[4]) { hide(B2); return; }
    const w = go(t, c[4], 20.7, NX - 3.2, B2X, 0.34), st = t > 20.7; const x = st ? B2X : w.x;
    p = { ...(st ? {} : w), x, z: 0.1, face: st ? 0.6 : 0.9, squash: breathe(t, 1), look: st ? V(G2X, 1.4, 2.6) : V(x + 1.4, 1.4, 3.0), ...moodAt(t, [[0, 'surprised'], [21.5, 'happy']]), handL: ha(x - 0.3, 1.0, 0.1), wL: 0.8, handR: ha(x + 0.3, 1.0, 0.1), wR: 0.8 };
    if (st && t > kickAt[2] - 0.45 && t < kickAt[2] + 0.3) Object.assign(p, kick(t, kickAt[2]));
    if (st && t > 27.0) p.look = V(NX + 0.5, 0.5, 2.0);
  } else if (ins(t, T.nml2, T.hq2)) { const x = B2X; p = { x, z: 0.1, face: 0.5, squash: breathe(t, 1), y: hop(t, T.nml2 + 0.25, 0.14) + 0.05 * Math.abs(Math.sin(t * 5 + 1)), look: toCam(V(x, 1.4, 0)), mood: 'happy', handL: ha(x - 0.4, 1.8, 0.1), wL: 1, handR: ha(x + 0.4, 1.8, 0.1), wR: 1 }; }
  else if (ins(t, T.nml3, T.brit3)) { const w = go(t, T.nml3 + 0.3, c[10] - 0.1, B2X, NX - 4.8, 0.42); p = { ...w, z: 0.1, mood: 'happy', handL: ha(w.x - 0.3, 1.0, 0.1), wL: 0.8, handR: ha(w.x + 0.3, 1.0, 0.1), wR: 0.8 }; if (t < T.nml3 + 0.55) { p.walk = 0; p.x = B2X; p.face = 0.5; } }
  else if (ins(t, T.brit3, T.nml4)) { const x = BX - 1.0; p = { x, z, face: 0.4, squash: breathe(t, 1), look: V(BX + 0.1, 1.4, 1.6), ...moodAt(t, [[0, 'neutral'], [anosT, 'worried']]), handL: ha(x - 0.3, 1.0, z), wL: 0.8, handR: ha(x + 0.3, 1.0, z), wR: 0.8 }; }
  else if (t >= T.nml4) { const x = NX - 1.35; p = { x, z: 0.1, face: 0.5, squash: breathe(t, 1) * settle(t, T.nml4, 0.06), look: toCam(V(x, 1.4, 0)), ...sing(t, 1.7), handL: ha(x - 0.3, 1.1, 0.1), wL: 1, handR: ha(x + 0.35, 1.5 + 0.1 * Math.sin(t * 6), 0.1), wR: 1 }; }
  else { hide(B2); return; }
  P(B2, p, t, 1.7); B2.head.getWorldPosition(hd.b2);
}
function poseB3(t) {
  let p; const z = -1.6;
  if (t < T.ger) { const x = BX + 0.72; p = { x, z, face: -0.45, squash: breathe(t, 2), look: V(heroX0(t), 1.5, 0.6), ...moodAt(t, [[0, 'worried'], [lanzT - 0.4, 'surprised']]), handL: ha(x - 0.34, 1.0, z), wL: 1, handR: ha(x + 0.3, 1.0, z), wR: 0.8 }; rifleHold(rifles[1], B3, 0, 0.05); }
  else if (ins(t, T.brit2, T.nml)) { const x = BX + 1.0; p = { x, z, face: -0.4, squash: breathe(t, 2), look: toCam(V(x, 1.4, 0)), ...sing(t, 2.6), handR: ha(x + 0.3, 1.1, z), wR: 1, handL: ha(x - 0.5, 1.7 + 0.14 * Math.sin(t * 8), z), wL: 1 }; }
  else if (ins(t, T.nml, T.hq)) {
    if (t < c[4] + 0.1) { hide(B3); return; }
    const w = go(t, c[4] + 0.1, 20.9, NX - 3.6, B3X, 0.34), st = t > 20.9; const x = st ? B3X : w.x;
    p = { ...(st ? {} : w), x, z: 0.05, face: st ? 0.6 : 0.9, squash: breathe(t, 2), look: st ? V(G3X, 1.4, 2.6) : V(x + 1.4, 1.4, 3.0), ...moodAt(t, [[0, 'surprised'], [21.8, 'happy']]), handL: ha(x - 0.3, 1.0, 0.05), wL: 0.8, handR: ha(x + 0.3, 1.0, 0.05), wR: 0.8 };
    if (st && t > kickAt[2] - 0.45 && t < kickAt[2] + 0.3) Object.assign(p, kick(t, kickAt[2]));
    if (st && t > 27.0) p.look = V(NX - 0.5, 0.5, 2.0);
  } else if (ins(t, T.nml2, T.hq2)) { const x = B3X; p = { x, z: 0.05, face: 0.5, squash: breathe(t, 2), y: hop(t, T.nml2 + 0.4, 0.14) + 0.05 * Math.abs(Math.sin(t * 5 + 2)), look: toCam(V(x, 1.4, 0)), mood: 'happy', handL: ha(x - 0.4, 1.8, 0.05), wL: 1, handR: ha(x + 0.4, 1.8, 0.05), wR: 1 }; }
  else if (ins(t, T.nml3, T.brit3)) { const w = go(t, T.nml3 + 0.35, c[10] - 0.1, B3X, NX - 5.2, 0.42); p = { ...w, z: 0.05, mood: 'happy', handL: ha(w.x - 0.3, 1.0, 0.05), wL: 0.8, handR: ha(w.x + 0.3, 1.0, 0.05), wR: 0.8 }; if (t < T.nml3 + 0.6) { p.walk = 0; p.x = B3X; p.face = 0.5; } }
  else if (ins(t, T.brit3, T.nml4)) { const x = BX + 1.0; p = { x, z, face: -0.4, squash: breathe(t, 2), look: V(BX + 0.1, 1.4, 1.6), ...moodAt(t, [[0, 'neutral'], [anosT + 0.2, 'worried']]), handL: ha(x - 0.3, 1.0, z), wL: 0.8, handR: ha(x + 0.3, 1.0, z), wR: 0.8 }; }
  else if (t >= T.nml4) { const x = NX - 2.4; p = { x, z: 0.0, face: 0.5, squash: breathe(t, 2) * settle(t, T.nml4, 0.06), look: toCam(V(x, 1.4, 0)), ...sing(t, 2.2), handL: ha(x - 0.3, 1.1, 0), wL: 1, handR: ha(x + 0.35, 1.45 + 0.1 * Math.sin(t * 7), 0), wR: 1 }; }
  else { hide(B3); return; }
  P(B3, p, t, 2.7); B3.head.getWorldPosition(hd.b3);
}

function poseG(t) {
  // G1, G2, G3: trinchera alemana (40), llegada y tierra de nadie (80), festejo, despedida, final
  const z = -1.6, defs = [
    { tn: G1, i: 0, gx: -1.3, nx: G1X, fx: NX + 1.35, nz: 0.3, off: 3.4, d0: c[4], d1: 20.9, k: 3.1, rf: rifles[2], gf: -0.4 },
    { tn: G2, i: 1, gx: 0.0, nx: G2X, fx: NX + 2.5, nz: 0.05, off: 3.8, d0: c[4] + 0.1, d1: 21.2, k: 4.2, rf: rifles[3], gf: 0.0 },
    { tn: G3, i: 2, gx: 1.3, nx: G3X, fx: NX + 3.6, nz: 0.0, off: 4.2, d0: c[4] + 0.2, d1: 21.5, k: 5.3, rf: rifles[4], gf: 0.4 }];
  for (const d of defs) {
    let p; const tn = d.tn, i = d.i;
    if (ins(t, T.ger, T.brit2)) {                                    // trinchera alemana
      const x = GX + d.gx, lower = prog(t, lanzT + 0.5 + 0.2 * i, lanzT + 1.0 + 0.2 * i), singing = t > cantT - 0.3;
      p = { x, z, face: d.gf, squash: breathe(t, d.k), look: t < lanzT - 0.3 ? V(GX - 4, 1.6, 2.6) : toCam(V(x, 1.4, 0)), ...(singing ? sing(t, d.k) : moodAt(t, [[0, 'worried'], [lanzT, 'surprised'], [arbT - 0.2, 'happy']])),
        handL: ha(x - 0.3, 1.0, z), wL: 0.8, handR: ha(x + 0.3, 1.0, z), wR: 1 };
      if (t > arbT - 0.2 && t < cantT - 0.2) { const pt = win(t, arbT - 0.1, velT + 1.0, 0.2); p.handR = ha(x + (i === 1 ? 0.7 : -0.7) * 0.6 + (i === 0 ? 0.5 : 0.0), 1.45, z); p.wR = Math.max(pt, 0.01); p.face = i === 0 ? 0.6 : i === 2 ? -0.6 : 0; }
      if (singing) { p.handL = ha(x - 0.3, 1.1, z); p.wL = 1; p.handR = ha(x + 0.35, 1.4 + 0.1 * Math.sin(t * 7 + i), z); p.wR = 1; }
      if (t < lanzT + 0.5 + 0.2 * i) { rifleHold(d.rf, tn, 1, -0.05); } else if (t < cantT - 0.5) { tn.hand(1, tmp); d.rf.visible = true; d.rf.position.set(x + 0.45, 0.05 + 0.0, z + 0.35); d.rf.rotation.set(0, 0, -PI / 2 + 0.7); p.handR = ha(x + 0.35, 0.95, z); }
      void lower;
    } else if (ins(t, T.nml, T.hq)) {
      if (t < d.d0) { hide(tn); continue; }
      const w = go(t, d.d0, d.d1, NX + d.off, d.nx, 0.42), st = t > d.d1, x = st ? d.nx : w.x;
      p = { ...(st ? {} : w), x, z: d.nz, face: st ? -0.5 : -0.9, squash: breathe(t, d.k), look: st ? V(i === 0 ? HXN : B2X, 1.4, 2.6) : V(x - 1.4, 1.4, 3.0), ...moodAt(t, [[0, 'surprised'], [22.0 + 0.3 * i, 'happy']]), handL: ha(x - 0.3, 1.0, d.nz), wL: 0.8, handR: ha(x + 0.3, 1.0, d.nz), wR: 0.8 };
      if (st && i === 0) {
        const shake = win(t, manoT - 0.3, cigT + 0.1, 0.15), gp = win(t, cigT + 0.2, cigT + 0.9, 0.15), br = win(t, comT, comT + 0.7, 0.15), bo = win(t, alcT - 0.1, alcT + 0.7, 0.15), bt = win(t, botT - 0.1, botT + 0.7, 0.15);
        if (shake > 0.01) { p.handL = ha(NX + 0.08, 1.06 + 0.035 * Math.sin(t * 14), 0.45); p.wL = 1; }
        if (gp > 0.01) { p.handR = ha(NX + 0.05, 1.05, 0.45); p.wR = 1; }
        if (br > 0.01) { p.handL = ha(NX + 0.1, 1.02, 0.45); p.wL = 1; }
        if (bo > 0.01) { p.handR = ha(NX + 0.08, 1.05, 0.45); p.wR = 1; }
        if (bt > 0.01) { p.handL = ha(NX + 0.1, 1.0, 0.45); p.wL = 1; }
        p.face = -0.5; p.look = t < 27.0 ? V(HXN, 1.45, 2.8) : toCam(V(x, 1.4, 0));
      }
      if (st && t > 27.0) p.look = V(NX + 1.0, 0.5, 2.0);
      if (st && i === 2 && t > kickAt[0] - 0.4 && t < kickAt[0] + 0.3) Object.assign(p, kick(t, kickAt[0]));
      if (st && i === 1 && t > kickAt[3] - 0.45 && t < kickAt[3] + 0.3) Object.assign(p, kick(t, kickAt[3]));
      if (st && t > 35.0) p.look = toCam(V(x, 1.4, 0));
    } else if (ins(t, T.nml2, T.hq2)) {
      const x = d.nx; p = { x, z: d.nz, face: -0.5, squash: breathe(t, d.k), y: hop(t, T.nml2 + 0.1 + 0.15 * i, 0.14) + 0.05 * Math.abs(Math.sin(t * 5 + i)), look: toCam(V(x, 1.4, 0)), mood: 'happy', handL: ha(x - 0.4, 1.8, d.nz), wL: 1, handR: ha(x + 0.4, 1.8, d.nz), wR: 1 };
    } else if (ins(t, T.nml3, T.brit3)) {
      const w = go(t, T.nml3 + 0.25 + 0.05 * i, c[10] - 0.1, d.nx, NX + 4.4 + i * 0.5, 0.42);
      p = { ...w, z: d.nz, mood: 'happy', handL: ha(w.x - 0.3, 1.0, d.nz), wL: 0.8, handR: ha(w.x + 0.3, 1.0, d.nz), wR: 0.8 };
      if (t < T.nml3 + 0.55) { p.walk = 0; p.x = d.nx; p.face = -0.5; }
      if (i === 0) { p.handR = ha(p.x + 0.3, 1.85 + 0.12 * Math.sin(t * 11), d.nz); p.wR = 1; }
    } else if (t >= T.nml4) {
      if (i === 2) { hide(tn); continue; }
      const x = d.fx; p = { x, z: d.nz, face: -0.5, squash: breathe(t, d.k) * settle(t, T.nml4, 0.06), look: toCam(V(x, 1.4, 0)), ...sing(t, d.k), handL: ha(x - 0.3, 1.1, d.nz), wL: 1, handR: ha(x + 0.35, 1.45 + 0.1 * Math.sin(t * 6 + i), d.nz), wR: 1 };
    } else { hide(tn); continue; }
    P(tn, p, t, d.k + 0.6); tn.head.getWorldPosition([hd.g1, hd.g2, hd.g3][i]);
  }
}

function poseJefes(t) {
  const on = ins(t, T.hq, T.nml2) || ins(t, T.hq2, T.nml3);
  if (!on) { hide(J1, J2); stamper.visible = false; return; }
  const z = -0.7, x1 = HX - 0.8, x2 = HX + 0.8, first = t < T.nml2;
  const rej = win(t, rechT - 0.2, T.nml2, 0.2), stampNo = win(t, 39.45, 39.85, 0.1);
  let p1, p2;
  if (first) {
    p1 = { x: x1, z, face: 0.5, squash: breathe(t, 1) * settle(t, T.hq, 0.08), y: hop(t, T.hq, 0.1), look: toCam(V(x1, 1.4, 0)), ...moodAt(t, [[0, 'neutral'], [gobT, 'sly'], [rechT - 0.1, 'angry']]),
      handR: stampNo > 0.05 ? V(HX - 0.15, 1.25 - 0.3 * stampNo, 0.1) : ha(x1 + 0.35, 1.05, z), wR: 1, handL: ha(x1 - 0.3, 1.05, z), wL: 0.8 };
    p2 = { x: x2, z, face: -0.5, squash: breathe(t, 2) * settle(t, T.hq + 0.1, 0.08), look: toCam(V(x2, 1.4, 0)), ...moodAt(t, [[0, 'neutral'], [gobT, 'sly'], [rechT + 0.4, 'angry']]),
      handL: rej > 0.5 && t > rechT + 0.9 ? ha(x2 - 0.2, 1.05, z + 0.2) : ha(x2 - 0.3, 1.05, z), wL: 1, handR: rej > 0.5 && t > rechT + 0.9 ? ha(x2 + 0.2, 1.05, z + 0.2) : ha(x2 + 0.35, 1.05, z), wR: 1 };
  } else {
    const st = win(t, prohT - 0.1, prohT + 0.45, 0.1), point = win(t, repT - 0.5, T.nml3, 0.2);
    p1 = { x: x1, z, face: 0.5, squash: breathe(t, 1) * settle(t, T.hq2, 0.08), y: hop(t, T.hq2, 0.1) + hop(t, prohT, 0.1), look: toCam(V(x1, 1.4, 0)), ...moodAt(t, [[0, 'surprised'], [enteT, 'angry']]),
      handR: st > 0.05 ? V(HX - 0.15, 1.3 - 0.3 * st, 0.1) : ha(x1 + 0.35, 1.05, z), wR: 1, handL: t < T.hq2 + 1.3 ? V(x1 - 0.4, 1.35, z + 0.5) : ha(x1 - 0.3, 1.05, z), wL: 0.8 };
    p2 = { x: x2, z, face: -0.5, squash: breathe(t, 2) * settle(t, T.hq2 + 0.1, 0.08), look: toCam(V(x2, 1.4, 0)), ...moodAt(t, [[0, 'surprised'], [enteT + 0.2, 'angry']]),
      handL: ha(x2 - 0.3, 1.05, z), wL: 0.8, handR: point > 0.05 ? ha(x2 + 0.5, 1.7, z) : ha(x2 + 0.35, 1.05, z), wR: 1 };
  }
  P(J1, p1, t, 6.1); P(J2, p2, t, 7.3); J1.head.getWorldPosition(hd.j1); J2.head.getWorldPosition(hd.j2);
  // sello
  const stOn = (first && t > 39.3 && t < 40.0) || (!first && t > prohT - 0.15 && t < prohT + 0.7);
  stamper.visible = stOn;
  if (stOn) { const s = first ? stampNo : win(t, prohT - 0.1, prohT + 0.45, 0.1); J1.hand(1, tmp); stamper.position.copy(tmp); stamper.position.y -= 0.05; stamper.position.z += 0.05; void s; }
}

// props que pasan de mano en mano: keys = [[t, toon, mano], ...]; se ve entre t0 y t1
function carry(m, keys, t0, t1, off = V(0.07, 0.03, 0.08)) {
  m.visible = t >= t0 && t < t1; return m.visible;
}
let tNow = 0;
function placeProp(m, keys, t0, t1, scaleOut = true) {
  const t = tNow; m.visible = t >= t0 && t < t1; if (!m.visible) return;
  let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  const [kt, tn, hi0] = keys[i]; tn.hand(hi0, tmp); const a = tmp.clone();
  if (i > 0 && t < kt + 0.4) { const [, tn0, hb] = keys[i - 1]; tn0.hand(hb, tmp); a.lerp(tmp.clone(), 1 - prog(t, kt, kt + 0.4)); }
  m.position.copy(a).add(tmp2.set(hi0 === 0 ? -0.09 : 0.09, 0.04, 0.1));
  const pop = Math.max(back(lin(t, t0, t0 + 0.25)), 0.001) * (scaleOut ? 1 - prog(t, t1 - 0.25, t1) : 1); m.scale.setScalar(Math.max(pop, 0.001));
}

// ---------- cámara ----------
const close = (t, x, z = 0.35, ly = 1.55, d = 3.0, o = {}) => ({ t, pos: [x, ly, z + d], look: [x, ly, z], ...o });
const med = (t, x, z = 0.35, d = 4.8, ly = 1.3, o = {}) => ({ t, pos: [x, ly, z + d], look: [x, ly, z], ...o });
const gen = (t, x, z = 0.35, d = 8.0, ly = 1.45, o = {}) => ({ t, pos: [x, ly, z + d], look: [x, ly - 0.15, z], ...o });
const low = (t, x, z = 0.35, d = 4.0, o = {}) => ({ t, pos: [x, 0.5, z + d], look: [x, 1.9, z], ...o });
const det = (t, x, y, z = 0.4, d = 2.0, o = {}) => ({ t, pos: [x, y, z + d], look: [x, y, z], ...o });
const hi = (t, x, z = 0.35, d = 6.5, o = {}) => ({ t, pos: [x, 2.6, z + d], look: [x, 1.2, z], ...o });
const mid = (a, b) => (a + b) / 2;
const shots = [
  // 1) trinchera británica: el gancho
  gen(0, heroX0(0), 0.35, 4.3, 1.3),
  close(0.9, heroX0(0.9), 0.35, 1.6, 3.0),
  low(1.6, heroX0(1.6), 0.35, 4.2),
  med(2.3, BX - 0.1, -0.6, 6.0, 1.45),
  det(3.0, -0.12, 1.85, 0.35, 2.8),
  close(3.7, 0.1, 0.35, 1.6, 3.0),
  gen(4.4, 0.1, 0.35, 6.0, 1.5),
  med(5.2, 0.1, 0.35, 4.2, 1.35),
  close(5.9, 0.1, 0.35, 1.6, 2.7),
  // 2) trinchera alemana
  gen(T.ger, GX, -1.0, 7.0, 1.7, { cut: true }),
  close(7.3, GX - 1.3, -1.6, 1.6, 3.0),
  low(7.8, GX, -1.6, 4.2),
  det(8.4, GX + 0.35, 0.85, -1.3, 2.4),
  gen(c[2] + 0.0, GX, -0.8, 6.5, 2.0),
  det(9.7, GX + 0.66, 1.75, -1.1, 2.4),
  med(10.5, GX + 0.0, -1.5, 5.0, 1.75),
  close(11.3, GX + 1.3, -1.6, 1.6, 3.0),
  med(12.0, GX, -1.5, 5.4, 1.5),
  close(12.9, GX, -1.6, 1.6, 3.0),
  gen(13.4, GX, -1.0, 7.4, 1.8),
  // 3) británica cantando
  gen(c[3], BX, 0.0, 7.0, 1.7, { cut: true }),
  close(14.7, BX - 1.0, -1.6, 1.6, 3.0),
  low(15.5, BX + 0.0, -0.9, 5.0),
  med(16.3, BX + 1.0, -1.6, 4.6, 1.5),
  det(17.0, BX + 1.0, 1.75, -1.6, 2.3),
  // 4) tierra de nadie
  gen(T.nml, NX - 1.3, 0.35, 3.8, 1.3, { cut: true }),
  close(18.3, NX - 0.8, 0.35, 1.6, 3.0),
  gen(c[4], NX - 0.2, 0.2, 9.0, 1.55),
  med(19.5, NX - 1.0, 0.2, 6.4, 1.4),
  med(20.3, NX - 0.1, 0.2, 5.0, 1.4),
  close(21.0, NX + 0.1, 0.35, 1.5, 4.6),
  det(21.55, NX + 0.08, 1.06, 0.55, 1.9),
  med(22.0, NX + 0.1, 0.3, 5.8, 1.4),
  med(cigT - 0.05, NX + 0.1, 0.35, 5.4, 1.3),
  det(23.2, NX + 0.05, 1.18, 0.5, 1.8),
  close(comT - 0.05, NX + 0.2, 0.3, 1.45, 4.4),
  med(24.3, NX + 0.1, 0.35, 5.4, 1.3),
  det(25.0, NX + 0.1, 1.06, 0.55, 1.8),
  med(25.7, NX + 0.1, 0.3, 5.8, 1.4),
  // 5) fútbol
  med(c[6], NX + 0.3, 0.3, 6.8, 1.3),
  det(27.4, NX + 1.95, 0.25, 0.6, 2.4),
  close(28.15, NX + 1.9, 0.3, 1.0, 4.6),
  gen(28.7, NX + 0.5, 0.3, 9.0, 1.3),
  gen(c[7], NX - 0.1, 0.3, 9.4, 1.35),
  med(30.2, NX - 0.4, 0.3, 5.8, 1.3),
  close(31.0, HXN, 0.35, 1.5, 3.0),
  low(31.9, NX - 1.2, 0.3, 6.0),
  med(32.7, NX - 1.4, 0.15, 5.4, 1.2),
  med(33.5, NX + 1.25, 0.3, 4.2, 0.95),
  hi(34.2, NX + 0.1, 0.3, 9.0),
  close(34.8, G2X, 0.05, 1.5, 3.0),
  med(c[8] - 0.05, NX + 0.1, 0.3, 4.8, 1.4),
  close(36.0, HXN + 0.15, 0.35, 1.6, 4.0),
  // 6) cuartel
  gen(T.hq, HX, -0.2, 6.0, 1.45, { cut: true }),
  close(rechT - 0.1, HX - 0.8, -0.7, 1.5, 3.2),
  det(39.0, HX + 0.1, 0.95, 0.1, 2.2),
  med(39.7, HX + 0.1, -0.7, 5.8, 1.4),
  // 7) tierra de nadie: lo hicieron solos
  gen(T.nml2, NX + 0.1, 0.2, 10.5, 1.6, { cut: true }),
  close(41.2, HXN + 0.1, 0.35, 1.6, 3.0),
  med(41.8, NX + 0.4, 0.3, 4.6, 1.5),
  // 8) cuartel: prohíben
  gen(T.hq2, HX, -0.2, 6.0, 1.45, { cut: true }),
  close(43.0, HX - 0.8, -0.7, 1.5, 3.0),
  med(prohT - 0.1, HX, -0.4, 6.0, 1.3),
  med(44.4, HX + 0.15, -0.7, 6.0, 1.6),
  // 9) tierra de nadie: se despiden
  gen(T.nml3, NX + 0.2, 0.2, 9.4, 1.5, { cut: true }),
  med(45.9, NX - 1.4, 0.3, 5.4, 1.4),
  close(46.5, NX - 1.6, 0.35, 1.6, 3.2),
  // 10) británica: vuelve
  gen(T.brit3, BX + 0.1, -0.3, 6.4, 1.6, { cut: true }),
  close(48.0, BX + 0.1, 0.35, 1.6, 3.0),
  med(48.8, BX - 0.9, -1.6, 4.4, 1.5),
  low(49.5, BX - 0.1, 0.35, 4.4),
  // 11) cierre: de noche, igual que el cuadro 0
  gen(T.nml4, NX, 0.2, 8.4, 1.5, { cut: true }),
  med(51.1, NX + 0.1, 0.25, 5.4, 1.4),
  close(51.9, NX + 0.0, 0.35, 1.6, 3.0),
  gen(52.5, NX, 0.35, 5.0, 1.4),
];
shots.sort((a, b) => a.t - b.t);
k.shots(shots);

// ---------- carteles ----------
tag({ text: 'Navidad 1914', big: true, off: BIG, from: -0.4, to: 2.25 });
tag({ text: 'Frente occidental', big: true, off: BIG, from: 2.3, to: 5.1 });
tag({ text: 'No se rendía', big: true, off: BIG, from: 5.3, to: lanzT - 0.1 });
tag({ text: '¡Nadie disparó!', big: true, off: BIG, from: lanzT - 0.05, to: c[2] - 0.05 });
tag({ text: 'Arbolitos con velas', big: true, off: BIG, from: arbT - 0.3, to: cantT - 0.15 });
tag({ text: 'Villancicos', big: true, off: BIG, from: cantT - 0.1, to: c[3] - 0.1 });
tag({ text: 'Respuesta británica', big: true, off: BIG, from: britT - 0.1, to: gritT - 0.15 });
tag({ text: '¡Saludos!', big: true, off: BIG, from: gritT - 0.1, to: T.nml - 0.05 });
tag({ text: 'Tierra de nadie', big: true, off: BIG, from: T.nml + 0.05, to: c[4] - 0.1 });
tag({ text: 'Salen todos', big: true, off: BIG, from: c[4] + 0.05, to: manoT - 0.55 });
tag({ text: 'Apretón de manos', big: true, off: BIG, from: manoT - 0.5, to: c[5] - 0.05 });
tag({ text: 'Cigarrillos', big: true, off: BIG, from: cigT - 0.05, to: comT - 0.1 });
tag({ text: 'Comida', big: true, off: BIG, from: comT - 0.05, to: alcT - 0.1 });
tag({ text: 'Botones', big: true, off: BIG, from: botT - 0.15, to: c[6] - 0.05 });
tag({ text: 'Lo más famoso', big: true, off: BIG, from: c[6] + 0.05, to: futT - 0.4 });
tag({ text: 'Fútbol', big: true, off: BIG, from: futT - 0.35, to: c[7] - 0.05 });
tag({ text: '¿El gran partido?', big: true, off: BIG, from: ojoT + 0.3, to: pelaT - 0.1 });
tag({ text: 'Pelotazos', big: true, off: BIG, from: pelaT - 0.05, to: pocoT - 0.1 });
tag({ text: 'Pocos lugares', big: true, off: BIG, from: pocoT - 0.05, to: c[8] - 0.05 });
tag({ text: 'Lo más increíble', big: true, off: BIG, from: increT - 0.35, to: T.hq - 0.05 });
tag({ text: 'Nadie lo ordenó', big: true, off: BIG, from: T.hq + 0.05, to: gobT - 0.1 });
tag({ text: 'Tregua rechazada', big: true, off: BIG, from: gobT - 0.05, to: T.nml2 - 0.05 });
tag({ text: 'Lo hicieron solos', big: true, off: BIG, from: T.nml2 + 0.1, to: c[9] - 0.05 });
tag({ text: 'Los jefes', big: true, off: BIG, from: c[9] + 0.05, to: prohT - 0.1 });
tag({ text: '¡Prohibido!', big: true, off: BIG, from: prohT - 0.05, to: T.nml3 - 0.05 });
tag({ text: 'No se repitió así', big: true, off: BIG, from: T.nml3 + 0.05, to: c[10] - 0.05 });
tag({ text: 'Casi 4 años más', big: true, off: BIG, from: c[10] + 0.05, to: T.nml4 - 0.05 });
tag({ text: 'Esa noche', big: true, off: BIG, from: T.nml4 + 0.05, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(2.7, 'thud', 0.4); sfx(lanzT + 0.3, 'tap', 0.5); sfx(arbT, 'pop', 0.5); sfx(cantT, 'pop', 0.4);
sfx(manoT, 'tap', 0.6); sfx(cigT, 'pop', 0.5); sfx(comT, 'pop', 0.5); sfx(alcT, 'pop', 0.5); sfx(botT, 'tap', 0.5);
for (const kt of kickAt) sfx(kt, 'thud', 0.5);
sfx(IMPACT, 'riser_to', 1); sfx(IMPACT, 'boom', 0.65);
sfx(rechT + 0.1, 'thud', 0.7); sfx(prohT, 'thud', 0.8); sfx(T.nml4 + 0.05, 'boom', 0.45);

// ---------- cuadro ----------
k.follow(t => (t < 40 ? hd.h : hd.h));
const snowFlakes = Array.from({ length: 36 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), basic(0xffffff)); scene.add(m); m.userData = { a: (i * 0.37) % 1, b: (i * 0.61) % 1, c: (i * 0.83) % 1 }; return m; });
const skies = Array.from({ length: 9 }, (_, i) => gradientTex(skyAt(i / 8)));
const notePos = [[-0.5, 0.1], [0.4, 0.55], [-0.2, 1.0], [0.6, 1.4]];
function notesAt(pos, t, on) { notes.forEach(m => { m.visible = false; }); return; }
let noteIdx = 0;
function noteBurst(pos, on, t, n0) {                                    // notas que suben sobre las cabezas de quienes cantan
  for (let i = 0; i < 2; i++) { const m = notes[n0 + i], u = ((t * 0.9 + i * 0.5 + n0 * 0.13) % 1);
    k.glyphAt(m, pos, (i ? 0.35 : -0.3) + 0.12 * Math.sin(t * 3 + i), 0.45 + 0.6 * u, on * Math.sin(PI * u) * 1.0, 0.25 * Math.sin(t * 4 + i)); }
}
k.run(t => {
  tNow = t;
  const pl = placeOf(t), px = PX[pl];
  // cielo: noche -> amanecer -> día -> noche
  let su = t < T.nml ? 0 : t < c[4] + 1.0 ? prog(t, T.nml, c[4] + 1.0) : t < T.nml4 ? 1 : 0;
  scene.background = skies[Math.min(8, Math.round(su * 8))];
  nightStuff.forEach(m => { m.visible = su < 0.85; });
  rifles.forEach(r => { r.visible = false; });
  poseHero(t); poseB2(t); poseB3(t); poseG(t); poseJefes(t);
  // props
  placeProp(pack, [[0, hero, 0], [cigT + 0.2, G1, 1], [comT + 0.5, G1, 1]], 0, comT + 0.9);
  placeProp(bread, [[comT, G1, 0], [comT + 0.2, hero, 1]], comT - 0.1, alcT + 0.6);
  placeProp(bottle, [[alcT, G1, 1], [alcT + 0.15, hero, 0]], alcT - 0.1, botT + 0.4);
  placeProp(buttons[0], [[botT - 0.1, hero, 1], [botT + 0.15, G1, 0]], botT - 0.2, c[6] + 0.3);
  placeProp(buttons[1], [[botT + 0.2, G1, 1], [botT + 0.45, hero, 1]], botT + 0.1, c[6] + 0.3);
  // pelota (trayectoria con partes)
  { const seg = [[27.3, 28.1, NX + 2.0, 0.55, NX + 2.0, 0.55, 0], [28.1, 28.85, NX + 2.0, 0.55, NX + 0.15, 0.55, 0.6], [28.85, 29.9, NX + 0.15, 0.55, NX + 0.1, 0.5, 0],
      [29.9, 31.4, NX + 0.1, 0.5, NX - 2.0, 0.6, 2.6], [31.4, 32.6, NX - 2.0, 0.6, NX - 1.85, 0.55, 0], [32.6, 33.4, NX - 1.85, 0.55, NX + 1.2, 0.55, 0.35], [33.4, 34.0, NX + 1.2, 0.55, NX + 1.3, 0.5, 0], [34.0, 34.9, NX + 1.3, 0.5, NX - 0.2, 0.5, 0.9], [34.9, 36.6, NX - 0.2, 0.5, NX - 0.2, 0.5, 0]];
    const on = t >= 27.3 && t < 36.6; ball.visible = on;
    if (on) { const s = seg.find(q => t >= q[0] && t < q[1]) || seg[seg.length - 1], u = lin(t, s[0], s[1]); const a = s[6] ? 4 * u * (1 - u) * s[6] : 0;
      ball.position.set(lerp(s[2], s[4], u), 0.15 + a, lerp(s[3], s[5], u)); ball.rotation.z = -(ball.position.x) * 4; ball.scale.setScalar(Math.max(back(lin(t, 27.3, 27.55)), 0.001)); } }
  // cuartel: papeles y carteles
  docT.visible = pl === 'H' && !(t > 39.75 && t < T.nml2);
  noS.visible = ins(t, 39.75, T.nml2) && pl === 'H'; if (noS.visible) { noS.position.set(HX - 0.15, 0.98, 0.1); noS.rotation.x = -0.6; noS.scale.setScalar(Math.max(back(lin(t, 39.75, 40.05)), 0.001)); }
  proS.visible = false; if (false) if (proS.visible) { proS.position.set(HX, 2.3, -0.8); proS.rotation.z = 0.05 * Math.sin(t * 6); proS.scale.setScalar(Math.max(back(lin(t, prohT + 0.4, prohT + 0.7)), 0.001)); }
  wire2.visible = ins(t, T.hq2, T.hq2 + 1.2); if (wire2.visible) { J1.hand(0, tmp); wire2.position.copy(tmp).add(tmp2.set(-0.16, 0.08, 0.1)); wire2.rotation.z = 0.2 * Math.sin(t * 9); wire2.scale.setScalar(Math.max(back(lin(t, T.hq2, T.hq2 + 0.3)), 0.001)); }
  // signos
  k.glyphAt(qMark, hd.h, 0.6, 0.3, t < T.ger ? popIn(t, 5.8, T.ger) : (ins(t, T.nml, T.nml + 1.4) ? popIn(t, T.nml + 0.2, T.nml + 1.4) : (ins(t, ojoT + 0.2, pelaT) ? popIn(t, ojoT + 0.4, pelaT) : 0)), 0.12 * Math.sin(t * 6));
  k.glyphAt(bang, hd.g2, 0.1, 0.62, ins(t, lanzT + 0.1, lanzT + 1.0) ? popIn(t, lanzT + 0.15, lanzT + 1.0) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(bang2, hd.j1, 0.1, 0.62, ins(t, T.hq2, T.hq2 + 1.0) ? popIn(t, T.hq2 + 0.2, T.hq2 + 1.0) : 0, 0.1 * Math.sin(t * 8));
  sparks.forEach((m, i) => { const on = ins(t, manoT, manoT + 0.9) ? popIn(t, manoT, manoT + 0.9) : 0; k.glyphAt(m, tmp2.set(NX + 0.08, 1.2, 0.5), [-0.35, 0.35, -0.25, 0.3][i], [0.2, 0.3, -0.2, -0.1][i], on * (0.6 + 0.4 * Math.sin(t * 9 + i)), t * 1.5 + i); });
  sweatAt(t < 4.6 || ins(t, T.nml, T.nml + 1.2), hd.h, t);
  // notas: quienes cantan
  notes.forEach(m => { m.visible = false; });
  if (ins(t, cantT - 0.1, T.brit2)) { noteBurst(hd.g1, 1, t, 0); noteBurst(hd.g3, 1, t, 2); }
  if (ins(t, T.brit2, T.nml)) { noteBurst(hd.b2, 1, t, 0); noteBurst(hd.b3, 1, t, 2); noteBurst(hd.h, 1, t, 4); }
  if (t >= T.nml4) { noteBurst(hd.b2, 1, t, 0); noteBurst(hd.g1, 1, t, 2); noteBurst(hd.g2, 1, t, 4); noteBurst(hd.b3, 1, t, 6); }
  // nieve que cae alrededor de donde se mira
  snowFlakes.forEach((m, i) => { const d = m.userData, vis = pl !== 'H'; m.visible = vis; if (!vis) return;
    const fall = (t * (0.5 + 0.35 * d.c) + d.a) % 1;
    m.position.set(px - 3.4 + 6.8 * ((d.b + 0.07 * Math.sin(t * 0.8 + i)) % 1), 5.0 - 5.2 * fall, -1.5 + 1.9 * ((d.a * 7.3 + d.c) % 1)); });
  // velas que parpadean
  flicker.forEach((m, i) => { m.material.opacity = 0.28 + 0.12 * Math.sin(t * 9 + i * 1.7); });
});
