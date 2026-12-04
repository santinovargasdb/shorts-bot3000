// Episodio (Historia en 60 Segundos): Phineas Gage, el capataz que en 1848 sobrevivió a una barra de hierro en la cabeza.
// Siete decorados lado a lado en x: CANTERA 1 (0, con la carreta), CANTERA 2 (40, el accidente y el recuerdo),
// PENSIÓN (80), TABERNA (120), ESTUDIO de los historiadores (160), CHILE (200) y CEMENTERIO (240).
// Tiempos de out/gage/timing.json (python -m anim3d.narrar gage). Sin sangre: la barra es un palo gris, el vendaje es una cinta blanca.
// Todas las partículas con tamaño ABSOLUTO (geometría del tamaño real; el humo crece suave, sin destellos).
//
// LISTA DE TOMAS (una cada 1,5-2 s, con su acción):
//  0.0  general: Gage al centro, la barra le cruza la cabeza, humo, dos obreros con los brazos arriba   [cartel Vermont, 1848]
//  0.9  primer plano: Gage aplastado en el piso, aturdido, vendaje
//  1.7  contrapicado: obreros asustados y la barra volando / cayendo
//  2.4  medio: los tres, la barra clavada en el piso
//  3.0  primer plano: Gage se levanta de un salto                                                        [cartel ¡Se levanta!]
//  3.7  más cerca: mira a cámara, aliviado
//  4.2  (corte a la cantera con carreta) medio: Gage habla con el vendaje puesto                         [cartel ¡Sobrevive!]
//  5.0  general: los dos obreros lo miran con la boca abierta
//  5.8  primer plano: Gage gesticula                                                                     [cartel ¡Habla!]
//  6.6  obrero 1 de cerca, sorprendido
//  7.3  contrapicado: lo toman de los hombros
//  7.9  viaje: caminan hacia la carreta                                                                  [cartel ¡Camina!]
//  8.7  bajo: pasos y buey
//  9.2  medio: sube a la carreta
//  9.75 (corte al recuerdo) medio: el capataz con los brazos en jarra, obreros picando                   [cartel Capataz]
// 10.5  primer plano: Gage da órdenes
// 11.3  detalle: agujero en la roca y la barra apretando pólvora                                         [cartel ¡Chispa!]
// 11.8  primer plano de la chispa con Gage mirando
// 12.4  general: la explosión (humo y polvo que crecen suave)
// 13.2  obrero corre, otro se agacha
// 13.8  contrapicado: la barra viene en diagonal                                                         [cartel 6 kg]
// 14.6  primer plano: la barra le cruza la cabeza
// 15.3  la barra sale hacia arriba, cae el vendaje blanco
// 15.9  medio: Gage aturdido
// 16.46 (corte a la pensión) general: cama, médico, Gage vendado                                         [cartel Dr. Harlow]
// ... y así cada 1,5-2 s hasta el final (ver `shots` abajo).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, hills } from '/lib/decor.js';

const k = await setup('gage');
const { scene, c, at, END, sfx, tag, BIG } = k;
const Q1 = 0, Q2 = 40, BX = 80, CX = 120, DX = 160, EX = 200, FX = 240;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const mat = (col, o = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: o < 1, opacity: o });
const disc = (parent, r, color, x, y, z, ground = false) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), color.isMaterial ? color : basic(color)); if (ground) m.rotation.x = -PI / 2; m.position.set(x, y, z); parent.add(m); return m; };
const link = (m, a, b) => { m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x); m.scale.x = Math.max(Math.hypot(b.x - a.x, b.y - a.y), 0.001); };

// ---------- tiempos (palabras) ----------
const habT = at('habla', c[1]), camT = at('camina', c[1]), ayT = at('ayuda', c[1]);
const capT = at('capataz', c[2]), chiT = at('chispa', c[2]), estT = at('estallar', c[2]), barT = at('barra', c[2]), kilT = at('kilos', c[2]), salT = at('salio', c[2]), craT = at('craneo', c[2]);
const medT = at('medico', c[3]), limT = at('limpio', c[3]), infT = at('infeccion', c[3]), cayT = at('cayo', c[3]), delT = at('delirio', c[3]);
const sobT = at('sobrevivio', c[4]), dosT = at('dos', c[4]), mesT = at('meses', c[4]), med2T = at('medico', c[4]), altaT = at('alta', c[4]);
const ranoT = at('raro', c[5]), anosT = at('anos', c[5]), escT = at('escribio', c[5]), impT = at('impaciente', c[5]), terT = at('terco', c[5]), groT = at('grosero', c[5]);
const amiT = at('amigos', c[6]), decT = at('decian', c[6]), mismoT = at('mismo', c[6]), nacT = at('nacio', c[6]), casoT = at('casos', c[6]), neuT = at('neurociencia', c[6]);
const hisT = at('historiadores', c[7]), dudT = at('dudan', c[7]), relT = at('relato', c[7]), tarT = at('tarde', c[7]), testT = at('testigos', c[7]);
const segT = at('segun', c[8]), manT = at('manejo', c[8]), dilT = at('diligencias', c[8]), chiLT = at('chile', c[8]), ordT = at('ordenado', c[8]), ayuT = at('ayudo', c[8]), recT = at('recuperarse', c[8]);
const murT = at('murio', c[9]), doceT = at('doce', c[9]), autT = at('autopsia', c[9]), nadT = at('nadie', c[9]), cerT = at('cerebro', c[9]);
const bar2T = at('barra', c[10]), atrT = at('atraveso', c[10]), cabT = at('cabeza', c[10]), disT = at('discuten', c[10]), cuaT = at('cuanto', c[10]);
const BOOM1 = 12.39 - 0.05;                              // la explosión del recuerdo (estallar)
const BAR_HIT = salT;                                     // la barra cruza la cabeza (le salió)
const FIN_HIT = atrT;                                     // lo mismo al final (bucle)
const qx = t => (t < c[1] || (t >= c[2] && t < c[3]) || t >= c[10]) ? Q2 : Q1;   // en qué cantera está la acción

// ---------- piezas ----------
const dustMat = i => new THREE.MeshBasicMaterial({ color: i % 2 ? 0xf0ece4 : 0xdcd6c8, transparent: true });
const smokeP = Array.from({ length: 24 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), dustMat(i)); m.visible = false; scene.add(m); return m; });
/** Humo y polvo que crecen suave (radio de 0,1 a ~0,4 m) y se desvanecen. */
function smoke(t, t0, x, y, z, from, n = 8, spread = 0.9, life = 1.7) {
  for (let i = 0; i < n; i++) {
    const m = smokeP[from + i], u = (t - t0 - i * 0.07) / life;
    if (!(u > 0 && u < 1)) continue;
    const sgn = i % 2 ? 1 : -1, r = ((i * 37) % 10) / 10;
    m.visible = true; m.position.set(x + sgn * (0.12 + spread * 0.5 * r) * (0.3 + u), y + 0.15 + 0.7 * u * (0.5 + r) , z - 0.04 * i);
    m.scale.setScalar(0.6 + 1.25 * Math.sqrt(u) * (0.7 + 0.5 * r)); m.material.opacity = 0.62 * (1 - u) * Math.min(1, u * 6);
  }
}

const IRONC = 0x8794a3;
const bar = new THREE.Group(); scene.add(bar);
{ const rod = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 10), flat(IRONC)), 0.01); bar.add(rod);
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.12, 10), new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide })); bar.add(hull);
  const tip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.2, 10), flat(IRONC)), 0.01); tip.position.y = 0.65; bar.add(tip);
  const hull2 = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.22, 10), new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide })); hull2.position.y = 0.65; bar.add(hull2); }
const placeBar = (x, y, z, rz, ry = 0) => { bar.visible = true; bar.scale.set(1.7, 1.25, 1.7); bar.position.set(x, y, z); bar.rotation.set(0, ry, rz); };

const dizzy = k.glyph('@', '#7cc4f0', 0.36), qMark = k.glyph('?', '#ffd23a', 0.55), qMark2 = k.glyph('?', '#ffd23a', 0.55), bang = k.glyph('!', '#ffd23a', 0.55), bang2 = k.glyph('!', '#ffd23a', 0.5);
const check = k.glyph('✓', '#59c36a', 0.6), swear = k.glyph('#', '#ff5a5a', 0.28), spark = k.glyph('✦', '#fff1a8', 0.34), sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.3));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const sweatAt = (on, pos, t, z = 0.3) => sweat.forEach((m, i) => { const u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(pos.x + s * (0.3 + 0.25 * u), pos.y + 0.22 + 0.3 * u - 0.6 * u * u, z); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });

// =====================================================================================
// CANTERA (x0): acantilado de roca, vía en construcción, barril, árboles. Q1 con la carreta y el buey.
// =====================================================================================
const cliff = (g, W, H) => {
  g.fillStyle = '#8d939e'; g.fillRect(0, 0, W, H); let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, w = W * 0.05 + r() * W * 0.07, h = H * 0.12 + r() * H * 0.2;
    g.fillStyle = ['#a3a9b4', '#7d848f', '#979dab', '#6f7681'][i % 4]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + r() * h * 0.3); g.lineTo(x + w * 0.9, y + h); g.lineTo(x + w * 0.1, y + h * 0.9); g.closePath(); g.fill();
    g.strokeStyle = '#59606d'; g.lineWidth = 3; g.stroke(); }
  g.fillStyle = '#6fae48'; g.fillRect(0, 0, W, H * 0.07); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, H * 0.07); g.lineTo(W, H * 0.07); g.stroke();
};
function quarry(x0) {
  surface(scene, tex.grass({}, 11, 7), 34, 22, x0, 0.003, 4, true);
  k.plane(scene, 0xa39880, 34, 1.7, x0, 0.006, 0.85, true);
  for (let i = -13; i <= 13; i++) block(scene, 0x7a4b2a, x0 + i * 0.6 - 0.07, x0 + i * 0.6 + 0.07, 0, 0.05, 0.1, 1.6, 0.008);
  block(scene, 0x6a737f, x0 - 10, x0 + 10, 0.05, 0.1, 0.34, 0.42, 0.008); block(scene, 0x6a737f, x0 - 10, x0 + 10, 0.05, 0.1, 1.28, 1.36, 0.008);
  picture(scene, 20, 2.0, x0, 1.0, -2.6, cliff, 1024);
  for (const [dx, dz, r, col] of [[-3.4, -1.7, 0.55, 0x8d939e], [-2.6, -1.9, 0.4, 0xa3a9b4], [3.0, -1.8, 0.6, 0x7d848f], [4.1, -1.6, 0.4, 0x979dab], [-0.3, -2.0, 0.45, 0x8d939e]]) {
    const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(col)), 0.02); b.scale.y = 0.75; b.position.set(x0 + dx, r * 0.6, dz); b.receiveShadow = true; scene.add(b); }
  k.tree(x0 - 4.6, -1.2, { pine: true, h: 2.7, leaf: 0x3f8f5a }); k.tree(x0 + 5.2, -1.0, { pine: true, h: 2.5, leaf: 0x4a9a62 }); k.tree(x0 - 5.6, -2.0, { h: 2.6, leaf: 0x6dbb58 });
  k.cloud(x0 - 3, 6.4, -12, 1.1); k.cloud(x0 + 3.2, 7.4, -12, 0.9); k.birds([[x0, 5.6, 2], [x0, 6.3, 9]], -9);
  const bar0 = new THREE.Group(); bar0.position.set(x0 - 2.5, 0, 0.9); scene.add(bar0);                       // barril de pólvora
  { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.6, 18), flat(0x9a6638)), 0.016); b.position.y = 0.3; bar0.add(b);
    for (const y of [0.14, 0.46]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.016, 6, 22), INK); r.rotation.x = PI / 2; r.position.y = y; bar0.add(r); } }
  block(scene, 0x9a6638, x0 + 2.2, x0 + 2.9, 0, 0.5, 1.0, 1.6, 0.016);                                         // cajón de herramientas
}
quarry(Q1); quarry(Q2);
// agujero en la roca (Q2) donde se aprieta la pólvora
const hole = disc(scene, 0.13, INK, Q2 + 0.6, 0.02, 0.62, true);
// carreta y buey (Q1)
const cart = new THREE.Group(); cart.position.set(Q1 + 3.8, 0, 0.1); scene.add(cart);
block(cart, 0x9a6638, -0.95, 0.95, 0.35, 0.6, -0.5, 0.5, 0.016); block(cart, 0x8a5a33, -0.95, 0.95, 0.6, 0.95, 0.45, 0.5, 0.012); block(cart, 0x8a5a33, -0.95, -0.9, 0.6, 0.95, -0.5, 0.5, 0.012);
for (const x of [-0.6, 0, 0.6]) { block(cart, 0xe0c060, x - 0.28, x + 0.28, 0.6, 0.72, -0.4, 0.4, 0.01); }
const cartWheels = [k.wheel(cart, -0.55, 0.34, 0.52, 0.34), k.wheel(cart, 0.55, 0.34, 0.52, 0.34)];
block(cart, 0x7a4b2a, 0.95, 1.9, 0.38, 0.44, -0.04, 0.04, 0.008);
const ox = new THREE.Group(); ox.position.set(Q1 + 6.0, 0, 0.1); scene.add(ox);
{ const body = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), flat(0x8a5a3a)), 0.02); body.scale.set(1.35, 0.85, 0.8); body.position.y = 0.85; ox.add(body);
  const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), flat(0x9a6a46)), 0.016); hd.position.set(0.75, 0.9, 0); ox.add(hd);
  for (const s of [-1, 1]) { const hn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.32, 8), flat(0xf1e6cf)), 0.01); hn.position.set(0.7, 1.2, s * 0.2); hn.rotation.x = s * 0.7; ox.add(hn);
    const e = new THREE.Mesh(new THREE.CircleGeometry(0.04, 10), INK); e.position.set(0.9, 0.97, s * 0.2); e.rotation.y = s * 0.6; ox.add(e); }
  const nose = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), flat(0xd9a0a8)), 0.01); nose.position.set(1.0, 0.82, 0); ox.add(nose); }
const oxLegs = [[-0.4, 0.2], [-0.4, -0.2], [0.4, 0.2], [0.4, -0.2]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0.55, z); ox.add(g); const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.55, 8), flat(0x6a4630)), 0.012); l.position.y = -0.28; g.add(l); return g; });
const picks = [0, 1].map(() => { const g = new THREE.Group(); scene.add(g);
  const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), flat(0x7a4b2a)), 0.008); g.add(h);
  const hd = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.06), flat(0x6a737f)), 0.01); hd.position.y = 0.42; g.add(hd); g.visible = false; return g; });
const keg = (() => { const g = new THREE.Group(); scene.add(g); const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 14), flat(0x4a3a2a)), 0.01); g.add(b); g.visible = false; return g; })();

// =====================================================================================
// PENSIÓN (x = 80): habitación de madera, cama, mesita con frasco, ventana, calendario
// =====================================================================================
surface(scene, tex.stripes({ a: '#efe0bf', b: '#e3cd9e', dot: '#cfae6c' }, 20, 5.5), 34, 12, BX, 6, -2.2);
surface(scene, tex.planks({ base: '#7a3f2a', line: '#4f2618' }, 30, 1), 34, 1.0, BX, 0.5, -2.19); k.plane(scene, INK, 34, 0.07, BX, 1.02, -2.18);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527', seed: 9 }, 9, 7), 34, 26, BX, 0.001, 3, true);
windowPic(scene, 1.0, 1.5, BX - 2.4, 2.5, -2.16, { curtain: '#2f4a8a' }); windowPic(scene, 0.9, 1.3, BX + 3.3, 2.5, -2.16, { curtain: '#2f4a8a' });
{ const r = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40), new THREE.MeshLambertMaterial({ color: 0x9a2f3f })); r.rotation.x = -PI / 2; r.scale.y = 0.5; r.position.set(BX + 0.2, 0.004, 1.0); r.receiveShadow = true; scene.add(r); }
const bed = new THREE.Group(); scene.add(bed);
block(bed, 0x7a4b2a, BX - 1.3, BX - 1.15, 0, 1.7, -0.1, -0.7, 0.016);                              // cabecera
block(bed, 0x7a4b2a, BX + 0.95, BX + 1.05, 0, 0.85, -0.1, -0.7, 0.016);                               // pie
block(bed, 0xf4f1e8, BX - 1.15, BX + 0.95, 0.3, 0.55, -0.1, -0.7, 0.012);                             // colchón
block(bed, 0xf4f1e8, BX - 1.1, BX - 0.55, 0.55, 0.78, -0.2, -0.6, 0.012);                             // almohada
block(bed, 0x3f6ea8, BX - 1.1, BX + 0.97, 0.3, 0.86, 0.9, 0.32, 0.016);                                // frazada por delante: tapa las piernas
block(bed, 0x2f5a8a, BX - 1.1, BX + 0.97, 0.78, 0.86, 0.9, 0.32, 0.012);
block(scene, 0x7a4b2a, BX + 1.8, BX + 2.6, 0, 0.75, 0.0, 0.45, 0.016); block(scene, 0x9a6638, BX + 1.75, BX + 2.65, 0.75, 0.8, -0.05, 0.5, 0.012);  // mesita
{ const jar = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 14), flat(0xbfe3f2)), 0.012); jar.position.set(BX + 2.45, 0.92, 0.2); scene.add(jar);
  const bw = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.13, 0.12, 18), flat(0xf4f1e8)), 0.012); bw.position.set(BX + 2.05, 0.86, 0.2); scene.add(bw); }
const lampB = new THREE.Group(); lampB.position.set(BX + 2.1, 2.3, -0.3); scene.add(lampB);
{ const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.0, 6), INK); rod.position.y = 0.5; lampB.add(rod);
  const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.3, 14, 1, true), flat(0xffe9a3, { side: THREE.DoubleSide })), 0.014); sh.position.y = 0; lampB.add(sh); }
// calendario de pared con hojas que vuelan
picture(scene, 0.85, 1.05, BX - 0.1, 3.0, -2.15, (g, W, H) => { g.fillStyle = '#f7f1df'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8443a'; g.fillRect(0, 0, W, H * 0.22);
  g.strokeStyle = '#1e1428'; g.lineWidth = 4; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(10, H * 0.22 + i * H * 0.12); g.lineTo(W - 10, H * 0.22 + i * H * 0.12); g.stroke(); }
  for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * W / 6, H * 0.22); g.lineTo(i * W / 6, H); g.stroke(); } g.lineWidth = 8; g.strokeRect(2, 2, W - 4, H - 4); }, 300);
const sheets = Array.from({ length: 6 }, () => { const m = k.sign('·', 0.42, 0.5, { bg: '#f7f1df' }); m.visible = false; scene.add(m); return m; });
const paperAlta = k.sign('ALTA', 0.5, 0.34, { bg: '#fff7de' }); paperAlta.visible = false; scene.add(paperAlta);
const sponge = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.1), flat(0xf4f1e8)), 0.01); sponge.visible = false; scene.add(sponge);
const germs = [0, 1, 2].map(i => { const g = new THREE.Group(); scene.add(g); const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), flat(0x7bbf5a)), 0.012); g.add(b);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.02, 8), basic(0xffffff)); e.position.set(s * 0.03, 0.02, 0.075); g.add(e); const p = new THREE.Mesh(new THREE.CircleGeometry(0.01, 8), INK); p.position.set(s * 0.03, 0.02, 0.078); g.add(p); }
  g.visible = false; return g; });

// =====================================================================================
// TABERNA (x = 120): madera, estantes con botellas, mostrador, escritorio del médico con libro y pluma
// =====================================================================================
surface(scene, tex.planks({ base: '#9a6a3f', line: '#6a4524', seed: 5 }, 22, 3), 34, 12, CX, 6, -2.2);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527', seed: 2 }, 9, 7), 34, 26, CX, 0.001, 3, true);
picture(scene, 3.6, 1.5, CX + 1.6, 3.3, -2.15, (g, W, H) => { g.fillStyle = '#6a4524'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { g.fillStyle = ['#3f8f6b', '#c8443a', '#d9a441', '#3b82c4'][(i + r) % 4]; g.fillRect(12 + i * (W - 24) / 12, 14 + r * H / 2, (W - 24) / 12 - 8, H / 2 - 30); g.strokeRect(12 + i * (W - 24) / 12, 14 + r * H / 2, (W - 24) / 12 - 8, H / 2 - 30); } }, 512);
block(scene, 0x7a4b2a, CX + 0.3, CX + 3.6, 0, 1.0, -1.1, -1.7, 0.016); block(scene, 0x9a6638, CX + 0.2, CX + 3.7, 1.0, 1.07, -1.0, -1.8, 0.012);   // mostrador
for (const [x, y] of [[0.9, 1.17], [1.5, 1.17], [2.6, 1.17]]) { const mg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.14, 12), flat(0xe0c060)), 0.01); mg.position.set(CX + x, y, -1.4); scene.add(mg); }
block(scene, 0x7a4b2a, CX - 2.9, CX - 1.4, 0, 0.82, -0.25, 0.6, 0.016); block(scene, 0x9a6638, CX - 3.0, CX - 1.3, 0.82, 0.88, -0.3, 0.65, 0.014);   // escritorio
const bookOpen = k.sign('', 0.5, 0.32, { bg: '#fff7de' }); bookOpen.position.set(CX - 2.1, 0.95, 0.42); bookOpen.rotation.x = -PI / 2 + 0.55; scene.add(bookOpen);
for (let i = 0; i < 5; i++) k.plane(bookOpen, INK, 0.36 - (i % 2) * 0.1, 0.012, 0, 0.1 - i * 0.045, 0.002);
const quill = new THREE.Group(); scene.add(quill);
{ const q = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 6), flat(0xf4f1e8)), 0.006); quill.add(q); const f = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 8), flat(0xf4f1e8)), 0.006); f.position.y = 0.2; f.scale.z = 0.3; quill.add(f); }
const lampC = new THREE.Group(); lampC.position.set(CX - 2.8, 0.88, 0.1); scene.add(lampC);
{ block(lampC, 0x23262d, -0.08, 0.08, 0, 0.03, 0.08, -0.08, 0.008); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.22, 12, 1, true), flat(0x3f8f6b, { side: THREE.DoubleSide })), 0.01); sh.position.y = 0.36; lampC.add(sh); block(lampC, 0x23262d, -0.01, 0.01, 0.03, 0.3, 0.01, -0.01, 0.006); }
// cerebro de caricatura (solo adorno: "caso famoso de la neurociencia")
const PINK = 0xf2a3b4, PINK_D = 0xc9697f;
const brain = new THREE.Group(); scene.add(brain);
{ for (const s of [-1, 1]) { const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 22, 16), flat(PINK)), 0.016); h.scale.set(1.05, 0.82, 0.95); h.position.set(s * 0.115, 0, 0); brain.add(h); }
  for (const [x, y, r] of [[-0.2, 0.08, 0.5], [-0.1, 0.13, 2.5], [0.02, 0.1, 0.9], [0.14, 0.12, 2.2], [0.22, 0.04, 1.2], [-0.16, -0.04, 2.0], [-0.04, -0.03, 0.4], [0.1, -0.05, 2.6], [0.2, -0.09, 0.7]]) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.009, 6, 12, PI), basic(PINK_D)); const zz = 0.19 * Math.sqrt(Math.max(0.05, 1 - (x / 0.3) ** 2 - (y / 0.2) ** 2)) + 0.012; a.position.set(x, y, zz); a.rotation.z = r; brain.add(a); }
  const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.3), basic(PINK_D)); ln.position.set(0, 0, 0.19); brain.add(ln); }
brain.userData.s0 = 1; brain.visible = false;
const cheers = [0, 1].map(() => { const m = k.glyph('✦', '#fff1a8', 0.3); return m; });

// =====================================================================================
// ESTUDIO de los historiadores (x = 160): estantes con libros, pizarrón con la línea de tiempo, reloj, escritorio con papeles
// =====================================================================================
surface(scene, tex.stripes({ a: '#dfe8ef', b: '#d0dce6', dot: '#b9c8d4' }, 20, 5.5), 34, 12, DX, 6, -2.2);
surface(scene, tex.planks({ base: '#6b4a3a', line: '#3f2a20' }, 30, 1), 34, 1.0, DX, 0.5, -2.19); k.plane(scene, INK, 34, 0.07, DX, 1.02, -2.18);
surface(scene, tex.planks({ base: '#a86f3a', line: '#7a4a24', seed: 4 }, 9, 7), 34, 26, DX, 0.001, 3, true);
picture(scene, 3.0, 2.6, DX - 3.0, 2.3, -2.15, (g, W, H) => { g.fillStyle = '#6a4524'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 6; let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let row = 0; row < 4; row++) { let x = 12; while (x < W - 40) { const w = 18 + r() * 22, h = H / 4 * (0.55 + r() * 0.35); g.fillStyle = ['#c8443a', '#3b82c4', '#d9a441', '#3f8f6b', '#8a6bbf', '#e9e0c8'][Math.floor(r() * 6)]; g.fillRect(x, (row + 1) * H / 4 - 8 - h, w, h); g.strokeRect(x, (row + 1) * H / 4 - 8 - h, w, h); x += w + 3; }
    g.fillStyle = '#8a5a33'; g.fillRect(0, (row + 1) * H / 4 - 10, W, 10); g.strokeRect(0, (row + 1) * H / 4 - 10, W, 10); } g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 400);
picture(scene, 3.0, 1.6, DX + 3.9, 2.6, -2.15, (g, W, H) => { g.fillStyle = '#2f5a44'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 16; g.strokeRect(6, 6, W - 12, H - 12);
  g.strokeStyle = '#f4f4f4'; g.lineWidth = 8; g.beginPath(); g.moveTo(W * 0.14, H * 0.55); g.lineTo(W * 0.86, H * 0.55); g.stroke();
  g.fillStyle = '#f4f4f4'; for (const x of [0.14, 0.86]) { g.beginPath(); g.arc(W * x, H * 0.55, 15, 0, 7); g.fill(); }
  g.font = '800 62px Montserrat'; g.textAlign = 'center'; g.fillText('1848', W * 0.17, H * 0.35); g.fillText('1868', W * 0.83, H * 0.35); g.font = '800 44px Montserrat'; g.fillText('20 años', W * 0.5, H * 0.8); }, 512);
const clockD = new THREE.Group(); clockD.position.set(DX + 0.2, 3.7, -2.1); scene.add(clockD);
{ const f = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 28), flat(0xffffff)), 0.02); f.rotation.x = PI / 2; clockD.add(f);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, m = new THREE.Mesh(new THREE.PlaneGeometry(0.025, i % 3 ? 0.04 : 0.08), INK); m.position.set(Math.sin(a) * 0.27, Math.cos(a) * 0.27, 0.035); m.rotation.z = -a; clockD.add(m); } }
const hourD = new THREE.Group(), minD = new THREE.Group(); clockD.add(hourD, minD);
{ const h = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.18), INK); h.position.y = 0.09; hourD.add(h); hourD.position.z = 0.04; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 0.27), INK); m.position.y = 0.135; minD.add(m); minD.position.z = 0.045; }
block(scene, 0x6b3a22, DX - 1.5, DX + 1.5, 0.74, 0.82, 0.55, 1.35, 0.016); for (const x of [-1.4, 1.4]) block(scene, 0x6b3a22, DX + x - 0.05, DX + x + 0.05, 0, 0.74, 0.65, 1.25, 0.012);   // mesa
const paperD = k.sign('1868', 0.5, 0.34, { bg: '#fff7de' }); paperD.position.set(DX - 0.6, 0.85, 0.95); paperD.rotation.x = -PI / 2 + 0.6; scene.add(paperD);
const paperD2 = k.sign('', 0.4, 0.3, { bg: '#fff7de' }); paperD2.position.set(DX + 0.5, 0.85, 1.0); paperD2.rotation.x = -PI / 2 + 0.6; paperD2.rotation.z = 0.2; scene.add(paperD2);

// =====================================================================================
// CHILE (x = 200): cordillera nevada, camino de tierra, diligencia con dos caballos
// =====================================================================================
surface(scene, tex.grass({ base: '#b7a86a', blade: '#8f8a4a', light: '#cdbf7e', seed: 4 }, 11, 7), 34, 22, EX, 0.003, 4, true);
k.plane(scene, 0xcdb88a, 34, 2.4, EX, 0.006, 0.9, true);
for (const [dx, h, w, col] of [[-8, 5.5, 5.5, 0x7d8aa6], [-2.5, 7.2, 6.5, 0x6f7d9c], [3.5, 6.2, 5.5, 0x7d8aa6], [8.5, 7.0, 6.0, 0x6f7d9c], [-5, 4.2, 4.0, 0x93a0b8], [1.0, 4.6, 4.2, 0x93a0b8], [6, 3.9, 3.6, 0x93a0b8]]) {
  const sh = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(0, h), new THREE.Vector2(w / 2, 0)]);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), basic(col)); m.position.set(EX + dx, 0, -9 - h * 0.1); scene.add(m);
  const cap = new THREE.Shape([new THREE.Vector2(-w * 0.14, h * 0.72), new THREE.Vector2(0, h), new THREE.Vector2(w * 0.14, h * 0.72), new THREE.Vector2(w * 0.05, h * 0.66), new THREE.Vector2(-w * 0.03, h * 0.74)]);
  const sn = new THREE.Mesh(new THREE.ShapeGeometry(cap), basic(0xffffff)); sn.position.set(EX + dx, 0, -8.99 - h * 0.1); scene.add(sn); }
k.cloud(EX - 3, 7.4, -12, 1.1); k.cloud(EX + 3.5, 8.4, -12, 0.9); k.birds([[EX, 6.2, 2], [EX, 7.0, 9]], -10);
for (const [x, z, r] of [[-3.0, -1.4, 0.45], [1.0, -1.9, 0.5], [4.4, -1.3, 0.4], [-5.5, -1.8, 0.5]]) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), flat(0x7a9a4a)), 0.016); b.scale.y = 0.7; b.position.set(EX + x, r * 0.5, z); b.receiveShadow = true; scene.add(b); }
for (const x of [-4.2, 2.6]) { const cc = new THREE.Group(); cc.position.set(EX + x, 0, -1.2); scene.add(cc); block(cc, 0x5a8a4a, -0.07, 0.07, 0, 1.3, 0.07, -0.07, 0.014); for (const s of [-1, 1]) block(cc, 0x5a8a4a, s * 0.22 - 0.05, s * 0.22 + 0.05, 0.55 + (s > 0 ? 0.15 : 0), 1.0 + (s > 0 ? 0.15 : 0), 0.05, -0.05, 0.012); }
const coach = new THREE.Group(); scene.add(coach);
const faceTex = (hat, skin) => (g, W, H) => { g.fillStyle = '#cfeaf7'; g.fillRect(0, 0, W, H); g.fillStyle = skin; g.beginPath(); g.arc(W / 2, H * 0.62, W * 0.28, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#1e1428'; for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * W * 0.11, H * 0.58, 6, 0, 7); g.fill(); } g.beginPath(); g.arc(W / 2, H * 0.7, 13, 0.1, PI - 0.1); g.stroke();
  g.fillStyle = hat; g.fillRect(W * 0.2, H * 0.28, W * 0.6, H * 0.12); g.fillRect(W * 0.3, H * 0.14, W * 0.4, H * 0.16); g.strokeRect(W * 0.2, H * 0.28, W * 0.6, H * 0.12); g.strokeRect(W * 0.3, H * 0.14, W * 0.4, H * 0.16);
  g.lineWidth = 12; g.strokeStyle = '#1e1428'; g.strokeRect(0, 0, W, H); };
{ block(coach, 0xc0392b, -1.15, 0.95, 0.55, 1.75, -0.5, 0.5, 0.02); block(coach, 0x8a2a20, -1.2, 1.0, 1.75, 1.82, -0.55, 0.55, 0.014);
  block(coach, 0x9a6638, -0.9, 0.5, 1.82, 2.1, -0.3, 0.3, 0.014); block(coach, 0xd9a441, -0.2, 0.9, 1.82, 2.02, -0.3, 0.3, 0.014);
  block(coach, 0x23262d, 0.95, 1.7, 0.55, 0.9, -0.45, 0.45, 0.016); block(coach, 0x7a4b2a, 0.95, 1.7, 0.9, 1.0, -0.45, 0.45, 0.012);
  block(coach, 0xd9a441, -1.15, 0.95, 0.9, 0.97, 0.5, 0.52, 0.006);
  [[-0.7, '#6a4524', '#f6d2ae'], [0.1, '#2b2f3a', '#e8c39a']].forEach(([x, hat, skin]) => { picture(coach, 0.62, 0.66, x, 1.25, 0.505, faceTex(hat, skin), 200); });
  block(coach, 0xd9a441, -1.15, 0.95, 1.7, 1.75, 0.5, 0.53, 0.006);
  block(coach, 0x7a4b2a, 1.65, 3.6, 0.42, 0.48, -0.04, 0.04, 0.008); }
const coachWheels = [k.wheel(coach, -0.6, 0.44, 0.56, 0.44), k.wheel(coach, 0.55, 0.44, 0.56, 0.44)];
function makeHorse(col) {
  const g = new THREE.Group(); scene.add(g);
  const body = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), flat(col)), 0.02); body.scale.set(1.3, 0.78, 0.7); body.position.y = 0.95; g.add(body);
  const neck = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.6, 12), flat(col)), 0.016); neck.position.set(0.58, 1.28, 0); neck.rotation.z = -0.6; g.add(neck);
  const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), flat(col)), 0.016); hd.scale.set(1.5, 0.8, 0.8); hd.position.set(0.9, 1.5, 0); hd.rotation.z = -0.4; g.add(hd);
  for (const s of [-1, 1]) { const e = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), flat(col)), 0.008); e.position.set(0.72, 1.74, s * 0.07); g.add(e);
    const ey = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), INK); ey.position.set(0.9, 1.56, s * 0.15); ey.rotation.y = s * 0.7; g.add(ey); }
  const mane = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.08), flat(0x3a2a1c)), 0.01); mane.position.set(0.5, 1.44, 0); mane.rotation.z = -0.6; g.add(mane);
  const tail = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.5, 8), flat(0x3a2a1c)), 0.01); tail.position.set(-0.7, 0.95, 0); tail.rotation.z = 0.9; g.add(tail);
  g.userData.legs = [[0.4, 0.17], [0.4, -0.17], [-0.4, 0.17], [-0.4, -0.17]].map(([x, z]) => { const lg = new THREE.Group(); lg.position.set(x, 0.7, z); g.add(lg); const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.7, 8), flat(col)), 0.01); l.position.y = -0.35; lg.add(l); return lg; });
  return g; }
const horses = [makeHorse(0x8a5a3a), makeHorse(0xd9c9a4)];
const reinA = new THREE.Mesh(new THREE.BoxGeometry(1, 0.025, 0.025), INK), reinB = new THREE.Mesh(new THREE.BoxGeometry(1, 0.025, 0.025), INK); scene.add(reinA, reinB);
const dustC = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat(0xe0d2ae, 0.8)); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// CEMENTERIO (x = 240): pasto, cerca, lápida, árboles
// =====================================================================================
surface(scene, tex.grass({ base: '#7aa85a', blade: '#5f8a42', light: '#93bd72' }, 11, 7), 34, 22, FX, 0.003, 4, true);
hills(scene, FX, -14, [[-5, 4.5, 0x8fbf8a], [2, 5.5, 0x7fb07a], [7, 3.6, 0x8fbf8a]]);
k.cloud(FX - 2.6, 6.2, -12, 1.1); k.cloud(FX + 2.8, 7.4, -12, 0.9); k.birds([[FX, 5.4, 2]], -9);
for (const [x, z, h] of [[-3.4, -2.4, 2.8], [3.6, -2.6, 2.9], [-5.0, -1.6, 2.3], [5.2, -1.8, 2.4], [1.2, -4.4, 2.6]]) k.tree(FX + x, z, { pine: true, h, leaf: (x * 7) % 2 ? 0x3f8f5a : 0x4a9a62 });
for (let i = -8; i <= 8; i++) { block(scene, 0xf1e6cf, FX + i * 0.45 - 0.05, FX + i * 0.45 + 0.05, 0, 0.8, -1.5, -1.58, 0.01); }
block(scene, 0xf1e6cf, FX - 4, FX + 4, 0.6, 0.66, -1.52, -1.56, 0.01);
const stone = new THREE.Group(); stone.position.set(FX + 0.1, 0, -0.5); scene.add(stone);
{ block(stone, 0xb9c0c8, -0.4, 0.4, 0, 0.35, 0.3, -0.3, 0.02); block(stone, 0x9aa3ad, -0.3, 0.3, 0.35, 1.2, 0.18, -0.18, 0.02);
  const top = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), flat(0x9aa3ad)), 0.02); top.scale.set(1, 0.5, 0.6); top.position.y = 1.2; stone.add(top); }
const stoneTxt = k.sign('1860', 0.46, 0.2, { bg: '#c9d0d8' }); stoneTxt.position.set(FX + 0.1, 0.95, -0.3); scene.add(stoneTxt);
for (const [x, z, h] of [[-2.2, -1.0, 0.7], [2.4, -0.8, 0.6], [-3.4, -0.7, 0.5]]) { const sm = new THREE.Group(); sm.position.set(FX + x, 0, z); scene.add(sm); block(sm, 0xb9c0c8, -0.22, 0.22, 0, h, 0.08, -0.08, 0.014); }
const flowers = [[-0.5, 0.4], [0.7, 0.45], [0.1, 0.55]].map(([x, z]) => { const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), flat(0xe6537a)), 0.01); f.position.set(FX + x, 0.1, z); scene.add(f); return f; });

// ---------- personajes ----------
const gage = makeToon({ shirt: 0xb4532f, hair: 0x3a2a1c, detail: ['collar', 'belt'], trim: 0xf1e6cf }); scene.add(gage.root);
const gageB = makeToon({ shirt: 0xb4532f, hair: 0x3a2a1c, hat: { type: 'boater', color: 0xd9c28a, band: 0x7a2f3e }, detail: ['collar', 'belt'], trim: 0xf1e6cf }); scene.add(gageB.root);
const harlow = makeToon({ shirt: 0x2f3a5a, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(harlow.root);
const w1 = makeToon({ shirt: 0x3f7f5a, hair: 0x5a3a22, detail: ['collar', 'belt'], trim: 0xe9e0c8 }); scene.add(w1.root);
const w2 = makeToon({ shirt: 0x4a6fa8, hair: 0x23262d, hat: { type: 'bowler', color: 0x4a3222, band: 0x15171c }, detail: ['belt'] }); scene.add(w2.root);
const f1 = makeToon({ shirt: 0x5a6fa8, hair: 0x5a3a22, hat: { type: 'bowler', color: 0x4a3222, band: 0x15171c }, detail: ['buttons'] }); scene.add(f1.root);
const f2 = makeToon({ shirt: 0x6a8f4f, hair: 0xc98a3a, mustache: true, detail: ['collar', 'belt'], trim: 0xf1e6cf }); scene.add(f2.root);
const h1 = makeToon({ shirt: 0x6b4a8a, hair: 0x2b2118, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(h1.root);
const h2 = makeToon({ shirt: 0x3f6ea8, hair: 0xe0e0e0, mustache: true, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(h2.root);
const m1 = makeToon({ shirt: 0x23262d, hair: 0x2b2118, hat: { type: 'top', color: 0x23262d, band: 0x4a4f5a }, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(m1.root);
const m2 = makeToon({ shirt: 0x3a3f4d, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x23262d, band: 0x15171c }, mustache: true, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(m2.root);
// vendaje: cinta blanca alrededor de la frente y un parche arriba (caricatura, sin heridas ni sangre)
const band = new THREE.Group(); gage.head.add(band);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.048, 8, 30), flat(0xf4f1e8)), 0.01); ring.rotation.x = PI / 2; ring.position.y = 0.2; band.add(ring);
  const patch = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), flat(0xf4f1e8)), 0.01); patch.scale.set(1, 0.5, 1); patch.position.set(0, 0.28, 0.0); band.add(patch); }
const head = { g: V(0, 0, 0), h: V(0, 0, 0), w1: V(0, 0, 0), w2: V(0, 0, 0), f1: V(0, 0, 0), f2: V(0, 0, 0), h1: V(0, 0, 0), h2: V(0, 0, 0) };
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const toCam = v => V(v.x, v.y + 0.1, 3.4);
const above = v => () => tmp3.copy(v).setY(v.y + 0.45);
const GHEAD = (x, sq = 1) => V(x, 1.45 * sq, 0.2);

// ---------- Gage ----------
// accidente (Q2, de 0 a c[1]) | cantera 1 (habla y camina) | recuerdo en Q2 (c[2]..c[3]) | pensión | taberna | Chile (gageB) | final
const WALK0 = camT - 0.1, WALK1 = ayT + 0.25, CARTT = WALK1;
let gBand = false;
function poseGage(t) {
  let p; gBand = false; gage.root.rotation.z = 0;
  if (t < c[1]) {                                               // 1) el accidente
    const x = Q2, sit = prog(t, 0.2, 0.55) * (1 - prog(t, 2.9, 3.35)), sq = lerp(1, 0.62, sit);
    p = { x, z: 0.2, face: 0.12, squash: sq * breathe(t) * settle(t, 3.35, 0.1), lean: -0.15 * sit + 0.08 * Math.sin(t * 3.2) * sit, y: hop(t, 2.95, 0.25, 0.4),
      look: V(x, 1.2, 4), ...moodAt(t, [[0, 'surprised'], [0.4, 'worried'], [2.9, 'surprised'], [3.7, 'neutral']]) };
    const hy = 1.45 * sq;
    p.handL = V(x - 0.34, t < 0.3 ? 1.75 : hy - 0.1, 0.42); p.wL = 1; p.handR = V(x + 0.34, t < 0.3 ? 1.75 : hy - 0.1 + 0.12 * Math.sin(t * 4) * sit, 0.42); p.wR = 1;
    gBand = t >= 1.0;
  } else if (t < c[2]) {                                        // 2) cantera 1: habla, lo ayudan, camina, sube a la carreta
    gBand = true;
    if (t < WALK0) {
      const x = 0.3; p = { x, z: 0.2, face: 0.2, squash: breathe(t), look: V(x + 0.1, 1.4, 4), y: hop(t, habT, 0.1) + hop(t, c[1] + 0.2, 0.1),
        ...moodAt(t, [[0, 'surprised'], [c[1] + 0.9, 'neutral'], [habT - 0.1, 'surprised'], [habT + 0.6, 'neutral']]) };
      p.handR = talk(t, x, 0.2, 1, 1); p.wR = 0.9; p.handL = talk(t, x, 0.2, -1, 2.5); p.wL = t > habT ? 0.9 : 0.5;
    } else if (t < WALK1) {
      const w = go(t, WALK0, WALK1, 0.3, 3.15, 0.36);
      p = { ...w, z: 0.2, look: V(w.x + 0.3, 1.5, 5), mood: 'neutral', lean: 0 }; p.handR = V(w.x + 0.25, 1.0, 0.3); p.wR = 0.8; p.handL = V(w.x - 0.25, 1.0, 0.3); p.wL = 0.8;
    } else {
      const up = back(lin(t, CARTT, CARTT + 0.4));
      p = { x: 3.4 + 0.3 * (1 - up), y: 0.6 * up, z: 0.1, face: 0.15, squash: settle(t, CARTT + 0.4, 0.12) * breathe(t), look: V(3.4, 1.5, 5), mood: 'happy', handR: talk(t, 3.4, 0.1, 1, 1), wR: 0.8, handL: V(3.1, 1.1, 0.4), wL: 0.7 };
    }
  } else if (t < c[3]) {                                        // 3) el recuerdo: capataz, pólvora, chispa, explosión, barra
    const x = Q2 - 0.15, kneel = win(t, chiT - 0.8, BOOM1, 0.2), re = prog(t, BOOM1, BOOM1 + 0.25);
    p = { x, z: 0.2, face: lerp(0.15, 0.55, kneel), squash: breathe(t) * settle(t, BOOM1 + 0.3, 0.12), crouch: 0.9 * kneel, lean: 0.2 * kneel - 0.3 * re * (1 - prog(t, BOOM1 + 0.3, BOOM1 + 0.8)),
      look: kneel > 0.4 ? V(Q2 + 0.55, 0.3, 1.0) : V(x, 1.4, 4), y: hop(t, BOOM1 + 0.05, 0.2, 0.4) + hop(t, craT - 0.05, 0.18, 0.4),
      ...moodAt(t, [[0, 'happy'], [capT + 0.5, 'neutral'], [chiT - 0.8, 'effort'], [BOOM1, 'surprised'], [BAR_HIT - 0.2, 'worried'], [craT + 0.4, 'surprised']]) };
    if (t < chiT - 0.9) { p.handL = V(x - 0.4, 0.95, 0.3); p.wL = 1; p.handR = V(x + 0.45, 1.35 + 0.1 * Math.sin(t * 5), 0.3) ; p.wR = win(t, c[2] + 1.2, chiT - 0.9, 0.2) + 0.2; }
    else if (t < BOOM1) { p.handR = V(Q2 + 0.58, 0.9, 0.62); p.wR = 1; p.handL = V(x + 0.3, 0.8, 0.5); p.wL = 1; }
    else { p.handL = V(x - 0.34, 1.0, 0.42); p.wL = 0.9; p.handR = V(x + 0.34, 1.0, 0.42); p.wR = 0.9; }
    gBand = t >= craT + 0.25;
  } else if (t < c[4]) {                                        // 4) pensión: limpieza, infección, delirio
    gBand = true;
    const x = BX - 0.25, del = win(t, cayT - 0.1, c[4], 0.25), ill = prog(t, infT - 0.1, infT + 0.4);
    p = { x, z: -0.15, face: 0.15, squash: breathe(t), lean: -0.05 + 0.22 * Math.sin(t * 2.6) * del, y: hop(t, limT, 0.06, 0.3), look: t < medT ? V(x, 1.4, 4) : (del > 0.1 ? V(x + 0.4 * Math.sin(t * 3), 1.9, 2) : V(x + 0.6, 1.5, 2)),
      tilt: 0.28 * Math.sin(t * 2.1) * del,
      ...moodAt(t, [[0, 'worried'], [limT, 'effort'], [infT - 0.2, 'worried'], [cayT, 'surprised'], [delT, 'worried']]) };
    p.handL = V(x - 0.4, 0.95, 0.4); p.wL = 1; p.handR = V(x + 0.28, 1.05 + 0.2 * del * Math.sin(t * 4), 0.4); p.wR = 0.8 + 0.2 * ill;
  } else if (t < c[5]) {                                        // 5) pensión: sobrevive, dos meses, alta
    gBand = t < altaT + 0.5;
    const x = BX - 0.25, shake = win(t, altaT + 0.05, c[5] - 0.2, 0.2);
    p = { x, z: -0.15, face: 0.2, squash: settle(t, sobT, 0.1) * breathe(t), y: hop(t, sobT + 0.05, 0.2, 0.4) + hop(t, altaT + 0.1, 0.1, 0.3), look: toCam(V(x, 1.4, 0)),
      ...moodAt(t, [[0, 'worried'], [sobT - 0.1, 'surprised'], [sobT + 0.4, 'happy']]) };
    p.handL = V(x - 0.4, 0.95, 0.4); p.wL = 1;
    p.handR = shake > 0.05 ? V(BX + 0.45, 1.0 + 0.04 * Math.sin(t * 12), 0.5) : V(x + 0.3, 1.0, 0.4); p.wR = 1;
  } else if (t < c[7]) {                                        // 6) taberna: años después, gruñón; los amigos hablan de él
    const x = CX + 0.25, calm = prog(t, c[6], c[6] + 0.8), arg = win(t, c[5] + 0.05, impT - 0.1, 0.2);
    const tap = win(t, impT - 0.1, terT - 0.05, 0.1), arms = win(t, terT - 0.05, groT - 0.05, 0.15), shout = win(t, groT - 0.05, c[6] - 0.1, 0.1);
    p = { x, z: 0.0, face: lerp(0.35, 0.8, calm), squash: breathe(t), y: 0.07 * Math.abs(Math.sin(t * 9)) * tap + hop(t, ranoT, 0.1) + 0.1 * Math.abs(Math.sin(t * 12)) * shout, lean: 0.1 * shout,
      look: calm > 0.5 ? V(x - 1.2, 1.2, 1.5) : V(x + 0.2, 1.4, 4),
      ...moodAt(t, [[0, 'angry'], [impT - 0.1, 'angry'], [terT - 0.05, 'neutral'], [groT - 0.05, 'surprised'], [c[6], 'worried'], [nacT, 'neutral']]) };
    p.handR = arms > 0.05 ? V(x - 0.25, 1.0, 0.4) : V(x + 0.45, 1.35 + 0.15 * Math.sin(t * 8) * arg, 0.4); p.wR = arms > 0.05 ? arms : Math.max(0.8, arg);
    p.handL = arms > 0.05 ? V(x + 0.25, 1.0, 0.4) : V(x - 0.4, 1.1 + 0.1 * Math.sin(t * 7 + 1) * arg, 0.4); p.wL = arms > 0.05 ? arms : 0.8;
  } else if (t >= c[10]) {                                      // 7) final (bucle con el cuadro 0): otra vez la barra y, después, la discusión
    const x = Q2, hit = prog(t, FIN_HIT - 0.1, FIN_HIT + 0.1), after = prog(t, FIN_HIT + 0.5, FIN_HIT + 0.9);
    p = { x, z: 0.2, face: 0.12, squash: breathe(t) * settle(t, FIN_HIT, 0.1), y: hop(t, FIN_HIT, 0.2, 0.4), look: V(x, 1.2, 4),
      ...moodAt(t, [[0, 'neutral'], [FIN_HIT - 0.15, 'surprised'], [FIN_HIT + 0.7, 'worried']]) };
    p.handL = V(x - 0.34, lerp(1.0, 1.75, hit) * (1 - after) + 1.15 * after, 0.42); p.wL = 1; p.handR = V(x + 0.34, lerp(1.0, 1.75, hit) * (1 - after) + 1.15 * after, 0.42); p.wR = 1;
    gBand = t >= FIN_HIT + 0.6;
  } else { hide(gage); return; }
  if (!gage.root.visible || true) gage.root.visible = true;
  gage.pose(alive({ blink: blinkAt(t, 0.9), ...p }, t, 0)); band.visible = gBand; gage.head.getWorldPosition(head.g);
}

// ---------- Gage con sombrero manejando la diligencia (Chile) ----------
const coachX = t => EX - 4.6 + 8.4 * lin(t, c[8], c[9] + 0.3);
function poseGageB(t) {
  if (!(t >= c[8] && t < c[9])) { gageB.root.visible = false; return; }
  const cx = coachX(t), x = cx + 1.25, ay = 0.98, hap = prog(t, ayuT - 0.3, ayuT);
  const hr = V(x + 0.5, ay + 0.55, 0.35);
  P(gageB, { x, y: ay, z: 0.0, face: 0.45, squash: breathe(t, 3) * (1 - 0.02 * Math.sin(t * 14)), crouch: 0.8, lean: 0.06 + 0.03 * Math.sin(t * 7), look: V(x - 0.8, ay + 1.35, 4), tilt: 0.04 * Math.sin(t * 5),
    handR: hr, wR: 1, handL: V(x + 0.5, ay + 0.5, 0.2), wL: 1, ...moodAt(t, [[0, 'neutral'], [dilT, 'happy'], [ordT, 'neutral'], [ayuT, 'happy']]) }, t, 3);
  gageB.head.getWorldPosition(tmp);
}

// ---------- doctor ----------
function poseHarlow(t) {
  let p;
  if (t >= c[3] && t < c[5]) {                                   // pensión
    const x = BX + 0.95, wipe = win(t, limT - 0.15, infT - 0.4, 0.2), fan = win(t, delT - 0.3, c[4], 0.25), shake = win(t, altaT + 0.05, c[5] - 0.2, 0.2);
    p = { x: lerp(BX + 2.0, x, prog(t, c[3], c[3] + 0.9)) , z: 0.25, face: -0.6, squash: breathe(t, 1), y: hop(t, limT, 0.05), look: t < c[3] + 0.9 ? V(BX, 1.4, 3) : (shake > 0.05 ? toCam(V(BX + 0.2, 1.4, 0)) : V(BX - 0.3, 1.5, 2.2)),
      ...moodAt(t, [[0, 'neutral'], [limT, 'effort'], [infT - 0.2, 'worried'], [cayT, 'surprised'], [sobT, 'happy'], [altaT, 'happy']]) };
    p.handR = wipe > 0.05 ? V(BX - 0.05 + 0.1 * Math.sin(t * 9), 1.5, 0.5) : (shake > 0.05 ? V(BX + 0.45, 1.0 + 0.04 * Math.sin(t * 12), 0.5) : V(x - 0.15, 1.15, 0.55)); p.wR = 1;
    p.handL = fan > 0.05 ? V(x + 0.3, 1.5 + 0.1 * Math.sin(t * 9), 0.4) : V(x + 0.3, 1.0, 0.35); p.wL = fan > 0.05 ? fan : 0.7;
    if (t >= sobT && t < altaT - 0.1) { p.handL = V(x + 0.1, 1.35, 0.4); p.wL = 1; }
  } else if (t >= c[5] && t < c[7]) {                            // taberna: escribe en el libro
    const x = CX - 2.1, wr = 1, look = t < escT - 0.5 ? V(x, 1.4, 4) : toCam(V(x, 1.4, 0));
    const poin = win(t, nacT - 0.3, neuT + 0.8, 0.25);
    p = { x, z: -0.35, face: 0.4, squash: breathe(t, 1), y: hop(t, nacT, 0.1), look: t < anosT - 0.3 ? V(x + 1.8, 1.4, 3) : (t < escT + 1.2 ? V(x, 0.9, 1.6) : look),
      ...moodAt(t, [[0, 'neutral'], [anosT, 'neutral'], [escT, 'effort'], [escT + 1.6, 'neutral'], [nacT, 'happy']]) };
    p.handR = V(x + 0.2 + 0.12 * Math.sin(t * 7) , 0.98 + 0.03 * Math.sin(t * 15), 0.42); p.wR = wr; p.handL = poin > 0.05 ? V(x - 0.4, 1.75, 0.4) : V(x - 0.3, 0.95, 0.4); p.wL = poin > 0.05 ? poin : 0.9;
  } else if (t >= c[9] && t < c[10]) {                           // cementerio
    const x = FX - 1.5, no = win(t, autT - 0.2, c[10], 0.2);
    p = { x, z: 0.6, face: 0.5, squash: breathe(t, 1), y: hop(t, autT, 0.1), look: toCam(V(x, 1.4, 0)), tilt: 0.12 * Math.sin((t - autT) * 6) * no,
      ...moodAt(t, [[0, 'worried'], [autT - 0.1, 'worried'], [nadT, 'neutral']]) };
    p.handR = V(x + 0.3, 1.0, 0.45); p.wR = 1; p.handL = V(x - 0.3, 1.0, 0.45); p.wL = 1;
  } else if (t >= disT - 0.5) {                                  // final: discute con el historiador
    const x = Q2 - 1.0, arg = win(t, disT - 0.5, END + 1, 0.15), pop = back(lin(t, disT - 0.5, disT - 0.1));
    p = { x, z: 0.3, face: 0.6, squash: Math.max(pop, 0.01) * breathe(t, 1), y: hop(t, disT, 0.1) + 0.05 * Math.abs(Math.sin(t * 10)) * arg, look: V(Q2 + 0.7, 1.4, 2.4), mood: 'angry', handR: V(x + 0.5, 1.4 + 0.15 * Math.sin(t * 9), 0.5), wR: 1, handL: V(x - 0.3, 1.0, 0.4), wL: 0.8 };
  } else { hide(harlow); return; }
  P(harlow, p, t, 1); harlow.head.getWorldPosition(head.h);
}

// ---------- obreros (cantera) ----------
function poseWorkers(t) {
  let a, b;
  const fl = t >= c[2] && t < c[3], acc = t < c[1], q1 = t >= c[1] && t < c[2], fin = t >= c[10] && t < disT - 0.5;
  picks.forEach(pk => { pk.visible = false; }); keg.visible = false;
  if (acc || fin) {
    const t0 = acc ? 0 : c[10], lt = t - t0, x1 = Q2 - 0.8, x2 = Q2 + 0.8, up = 1 - prog(lt, 0.5, 0.9), hit = fin ? prog(t, FIN_HIT - 0.2, FIN_HIT + 0.2) : 1;
    a = { x: x1, z: -0.1, face: 0.55, squash: breathe(t, 1) * settle(t, t0 + 0.02, 0.1), y: hop(t, t0 + 0.02, 0.18, 0.4), look: V(Q2, 1.4, 3), handL: V(x1 - 0.2, 1.75 * up + 1.1 * (1 - up), 0.4), wL: 1, handR: V(x1 + 0.2, 1.75 * up + 1.2 * (1 - up), 0.4), wR: 1, ...moodAt(t, [[0, 'surprised'], [t0 + 1.6, 'worried']]) };
    b = { x: x2, z: -0.1, face: -0.55, squash: breathe(t, 2) * settle(t, t0 + 0.05, 0.1), y: hop(t, t0 + 0.05, 0.18, 0.4), look: V(Q2, 1.4, 3), handL: V(x2 - 0.2, 1.75 * up + 1.2 * (1 - up), 0.4), wL: 1, handR: V(x2 + 0.2, 1.75 * up + 1.1 * (1 - up), 0.4), wR: 1, ...moodAt(t, [[0, 'surprised'], [t0 + 1.9, 'worried']]) };
    if (fin) { a.mood = 'neutral'; b.mood = 'neutral'; a.handL = V(x1 - 0.3, 1.0, 0.4); a.handR = V(x1 + 0.3, 1.0, 0.4); b.handL = V(x2 - 0.3, 1.0, 0.4); b.handR = V(x2 + 0.3, 1.0, 0.4); a.look = V(Q2, 1.5, 3); b.look = V(Q2, 1.5, 3); }
  } else if (q1) {
    const w = go(t, WALK0, WALK1, 0.3, 3.15, 0.36), gx = t < WALK0 ? 0.3 : (t < WALK1 ? w.x : 3.4);
    if (t < WALK0) {
      a = { x: -0.8, z: -0.05, face: 0.6, squash: breathe(t, 1), y: hop(t, c[1] + 0.1, 0.12), look: V(0.3, 1.45, 2.4), ...moodAt(t, [[0, 'surprised'], [habT + 0.6, 'worried']]), handL: V(-1.05, 0.95, 0.4), wL: 1, handR: V(-0.55, 1.35 + 0.05 * Math.sin(t * 8), 0.45), wR: win(t, c[1] + 0.9, habT, 0.2) };
      b = { x: 1.35, z: 0.0, face: -0.6, squash: breathe(t, 2), y: hop(t, c[1] + 0.2, 0.12), look: V(0.3, 1.45, 2.4), ...moodAt(t, [[0, 'surprised'], [habT, 'happy']]), handL: V(1.1, 1.2, 0.4), wL: 1, handR: V(1.6, 1.0, 0.4), wR: 1 };
    } else if (t < WALK1) {
      a = { ...w, x: gx - 0.85, z: -0.05, look: V(gx, 1.5, 3), mood: 'worried', handR: V(gx - 0.3, 1.0, 0.25), wR: 1, handL: V(gx - 1.1, 0.9, 0.3), wL: 0.6 };
      b = { ...w, x: gx + 0.85, z: 0.05, look: V(gx, 1.5, 3), mood: 'worried', handL: V(gx + 0.35, 1.0, 0.3), wL: 1, handR: V(gx + 1.1, 0.9, 0.3), wR: 0.6 };
    } else {
      a = { x: 1.5, z: 0.05, face: 0.7, squash: breathe(t, 1) * settle(t, WALK1, 0.1), look: V(3.3, 1.4, 2.4), mood: 'happy', handL: V(1.3, 0.95, 0.4), wL: 1, handR: V(1.8, 1.2 + 0.1 * Math.sin(t * 6), 0.4), wR: 1 };
      b = { x: 5.5, z: 0.4, face: -0.5, squash: breathe(t, 2) * settle(t, WALK1, 0.1), look: V(3.4, 1.4, 2.4), mood: 'happy', handR: V(5.7, 1.2 + 0.1 * Math.sin(t * 6 + 1), 0.4), wR: 1, handL: V(5.25, 0.95, 0.4), wL: 1 };
    }
  } else if (fl) {
    const lt = t - c[2], boom = prog(t, BOOM1, BOOM1 + 0.2), run = win(t, BOOM1 + 0.1, BAR_HIT - 0.5, 0.15);
    const sw1 = 0.5 + 0.5 * Math.sin(t * 5.2), sw2 = 0.5 + 0.5 * Math.sin(t * 5.2 + 1.6), x1 = Q2 - 1.5, x2 = Q2 + 1.5;
    a = { x: x1, z: -0.2, face: 0.8, squash: breathe(t, 1) * settle(t, BOOM1 + 0.15, 0.14), y: hop(t, BOOM1 + 0.05, 0.22, 0.4), look: boom > 0.5 ? V(Q2, 1.4, 2.4) : V(x1 + 0.8, 1.2, 1.6),
      crouch: 0.5 * boom, ...moodAt(t, [[0, 'effort'], [BOOM1, 'surprised'], [BAR_HIT, 'worried']]), handR: boom > 0.4 ? V(x1 + 0.2, 1.7, 0.4) : V(x1 + 0.5, 0.9 + 0.9 * sw1, 0.4), wR: 1, handL: boom > 0.4 ? V(x1 - 0.2, 1.7, 0.4) : V(x1 + 0.45, 0.95 + 0.7 * sw1, 0.35), wL: 1 };
    b = { x: x2, z: -0.2, face: -0.8, squash: breathe(t, 2) * settle(t, BOOM1 + 0.15, 0.14), y: hop(t, BOOM1 + 0.1, 0.22, 0.4), look: boom > 0.5 ? V(Q2, 1.4, 2.4) : V(x2 - 0.8, 1.2, 1.6),
      ...moodAt(t, [[0, 'effort'], [BOOM1, 'surprised'], [BAR_HIT, 'worried']]), handL: boom > 0.4 ? V(x2 - 0.2, 1.7, 0.4) : V(x2 - 0.5, 0.9 + 0.9 * sw2, 0.4), wL: 1, handR: boom > 0.4 ? V(x2 + 0.2, 1.7, 0.4) : V(x2 - 0.45, 0.95 + 0.7 * sw2, 0.35), wR: 1 };
    if (t < chiT - 0.85) { picks.forEach((pk, i) => { const tn = i ? w2 : w1; pk.visible = true; pk.rotation.z = (i ? -1 : 1) * (0.2 + 0.9 * (i ? sw2 : sw1)); }); }
    a.x = x1; b.x = x2;
  } else { hide(w1, w2); return; }
  P(w1, a, t, 4); P(w2, b, t, 5);
  if (fl && t < chiT - 0.85) { picks.forEach((pk, i) => { const tn = i ? w2 : w1; tn.hand(1, tmp); pk.visible = true; pk.position.copy(tmp).add(tmp2.set(0, 0.05, 0.02)); pk.rotation.z = (i ? 1 : -1) * (0.55 - 0.9 * (0.5 + 0.5 * Math.sin(t * 5.2 + i * 1.6))); }); }
  w1.head.getWorldPosition(head.w1); w2.head.getWorldPosition(head.w2);
}

// ---------- amigos (taberna) ----------
function poseFriends(t) {
  if (!(t >= c[5] && t < c[7])) { hide(f1, f2); return; }
  const whisper = win(t, amiT - 0.1, mismoT + 0.1, 0.25), shake = win(t, decT, mismoT + 0.7, 0.2), x1 = CX + 1.5, x2 = CX + 2.3;
  const scared = 1 - prog(t, c[5] + 0.2, c[5] + 0.5);
  P(f1, { x: x1 + 0.2 * scared, z: 0.3, face: -0.6, squash: breathe(t, 1), y: hop(t, c[5] + 0.3, 0.1), look: t < c[6] ? V(CX + 0.4, 1.4, 2.4) : (t < mismoT + 0.9 ? V(CX + 0.4, 1.4, 2.4) : toCam(V(x1, 1.4, 0))), tilt: 0.1 * Math.sin(t * 8) * shake,
    ...moodAt(t, [[0, 'surprised'], [c[5] + 1.5, 'worried'], [c[6] + 0.5, 'worried'], [nacT, 'neutral']]), handR: whisper > 0.05 ? V(x1 + 0.28, 1.35, 0.5) : V(x1 + 0.3, 1.0, 0.4), wR: 1, handL: V(x1 - 0.3, 1.0, 0.4), wL: 0.7 }, t, 6);
  P(f2, { x: x2 + 0.2 * scared, z: 0.3, face: -0.5, squash: breathe(t, 2), y: hop(t, c[5] + 0.35, 0.1), look: t < mismoT + 0.9 ? V(CX + 0.4, 1.4, 2.4) : toCam(V(x2, 1.4, 0)), tilt: -0.1 * Math.sin(t * 8) * shake,
    ...moodAt(t, [[0, 'surprised'], [c[5] + 1.5, 'worried'], [decT, 'worried'], [nacT, 'neutral']]), handL: V(x2 - 0.3, 1.0, 0.4), wL: 0.9, handR: whisper > 0.05 ? V(x2 - 0.1, 1.4, 0.5) : V(x2 + 0.3, 1.0, 0.4), wR: 1 }, t, 7);
  f1.head.getWorldPosition(head.f1); f2.head.getWorldPosition(head.f2);
}
// ---------- historiadores (estudio) y el del final ----------
function poseHist(t) {
  let a, b;
  if (t >= c[7] && t < c[8]) {
    const x1 = DX - 0.7, x2 = DX + 0.8, no = win(t, dudT - 0.1, relT - 0.1, 0.2), clk = win(t, relT, testT - 0.2, 0.2), shr = win(t, testT - 0.2, c[8] - 0.1, 0.2);
    a = { x: x1, z: 0.1, face: 0.55, squash: breathe(t, 1), y: hop(t, hisT, 0.1) + hop(t, tarT, 0.1), look: t < relT ? V(x2, 1.4, 2.2) : (t < testT ? V(DX + 0.2, 3.1, 1) : toCam(V(x1, 1.4, 0))), tilt: 0.15 * Math.sin(t * 7) * no,
      ...moodAt(t, [[0, 'neutral'], [dudT, 'worried'], [relT, 'surprised'], [testT, 'worried']]), handR: V(x1 + 0.35, 1.4 + 0.1 * Math.sin(t * 8) * no, 0.5), wR: Math.max(no, shr, 0.3), handL: shr > 0.05 ? V(x1 - 0.5, 1.1, 0.4) : V(x1 - 0.3, 1.0, 0.4), wL: shr > 0.05 ? shr : 0.7 };
    b = { x: x2, z: 0.1, face: -0.55, squash: breathe(t, 2), y: hop(t, hisT + 0.1, 0.1), look: t < relT ? V(x1, 1.4, 2.2) : (t < testT ? V(DX + 0.2, 3.1, 1) : toCam(V(x2, 1.4, 0))), tilt: -0.15 * Math.sin(t * 7 + 1) * no,
      ...moodAt(t, [[0, 'neutral'], [dudT, 'angry'], [relT, 'surprised'], [testT, 'worried']]), handL: V(x2 - 0.35, 1.0 + 0.5 * clk, 0.5), wL: 1, handR: shr > 0.05 ? V(x2 + 0.5, 1.1, 0.4) : V(x2 + 0.3, 1.0, 0.4), wR: shr > 0.05 ? shr : 0.7 };
  } else if (t >= disT - 0.5) {
    const x1 = Q2 + 1.0, arg = win(t, disT - 0.5, END + 1, 0.15), pop = back(lin(t, disT - 0.5, disT - 0.1));
    a = { x: x1, z: 0.3, face: -0.6, squash: Math.max(pop, 0.01) * breathe(t, 1), y: hop(t, disT + 0.1, 0.1) + 0.05 * Math.abs(Math.sin(t * 11)) * arg, look: V(Q2 - 0.7, 1.4, 2.4), mood: 'angry', handL: V(x1 - 0.5, 1.4 + 0.15 * Math.sin(t * 9 + 1), 0.5), wL: 1, handR: V(x1 + 0.3, 1.0, 0.4), wR: 0.8 };
    P(h1, a, t, 8); h1.head.getWorldPosition(head.h1); hide(h2); return;
  } else { hide(h1, h2); return; }
  P(h1, a, t, 8); P(h2, b, t, 9); h1.head.getWorldPosition(head.h1); h2.head.getWorldPosition(head.h2);
}
// ---------- dolientes (cementerio) ----------
function poseMourners(t) {
  if (!(t >= c[9] && t < c[10])) { hide(m1, m2); return; }
  const x1 = FX + 1.3, x2 = FX + 2.1, hd = win(t, murT, doceT + 0.6, 0.3), shk = win(t, autT, c[10] - 0.2, 0.2), wd = win(t, nadT, cerT + 0.8, 0.3);
  P(m1, { x: x1, z: 0.4, face: -0.5, squash: breathe(t, 1), look: t < nadT ? V(FX + 0.1, 0.9, 1.6) : toCam(V(x1, 1.4, 0)), tilt: 0.12 * Math.sin(t * 6) * wd + 0.1 * hd, ...moodAt(t, [[0, 'worried'], [autT, 'surprised'], [nadT, 'worried']]),
    handR: V(x1 - 0.2, 0.95, 0.5), wR: 1, handL: V(x1 + 0.1, 0.95, 0.5), wL: 1, y: hop(t, autT, 0.08) }, t, 10);
  P(m2, { x: x2, z: 0.2, face: -0.4, squash: breathe(t, 2), look: t < nadT ? V(FX + 0.1, 0.9, 1.6) : toCam(V(x2, 1.4, 0)), tilt: -0.1 * Math.sin(t * 6) * wd, ...moodAt(t, [[0, 'worried'], [autT, 'worried'], [nadT, 'surprised']]),
    handL: V(x2 - 0.3, 1.0, 0.4), wL: 1, handR: V(x2 + 0.3, 1.0, 0.4), wR: 1, y: hop(t, nadT, 0.08) }, t, 11);
}

// ---------- cámara ----------
const cx = coachX;
const shots = [
  // 1) el accidente (cantera 2)
  { t: 0, pos: [Q2 + 0.0, 1.35, 5.8], look: [Q2 + 0.0, 1.1, 0] },
  { t: 0.85, pos: [Q2 - 0.1, 0.85, 3.3], look: [Q2 - 0.1, 0.95, 0.2] },
  { t: 1.65, pos: [Q2, 1.0, 7.6], look: [Q2, 2.5, 0] },
  { t: 2.35, pos: [Q2 + 0.1, 1.45, 7.6], look: [Q2 + 0.1, 1.2, 0] },
  { t: 3.0, pos: [Q2, 1.5, 3.4], look: [Q2, 1.42, 0.2] },
  { t: 3.65, pos: [Q2 + 0.05, 1.55, 2.9], look: [Q2 + 0.05, 1.48, 0.2] },
  // 2) cantera 1: habla y camina
  { t: c[1], pos: [Q1 + 0.3, 1.5, 3.8], look: [Q1 + 0.3, 1.35, 0], cut: true },
  { t: c[1] + 0.85, pos: [Q1 + 0.25, 1.4, 7.4], look: [Q1 + 0.25, 1.25, 0] },
  { t: 5.9, pos: [Q1 + 0.2, 1.6, 3.1], look: [Q1 + 0.25, 1.55, 0.2] },
  { t: 6.55, pos: [Q1 - 0.8, 1.3, 3.5], look: [Q1 - 0.8, 1.45, 0] },
  { t: 7.25, pos: [Q1 + 0.3, 1.6, 3.0], look: [Q1 + 0.3, 1.55, 0.2] },
  { t: 7.85, pos: [Q1 + 0.2, 0.6, 3.4], look: [Q1 + 0.2, 1.5, 0] },
  { t: WALK0 + 0.2, pos: [Q1 + 1.3, 1.3, 6.6], look: [Q1 + 1.3, 1.25, 0], glide: true },
  { t: WALK0 + 0.95, pos: [Q1 + 2.5, 1.2, 6.6], look: [Q1 + 2.5, 1.2, 0], glide: true },
  { t: WALK1 - 0.15, pos: [Q1 + 3.3, 1.3, 6.8], look: [Q1 + 3.3, 1.2, 0] },
  { t: WALK1 + 0.1, pos: [Q1 + 3.8, 1.5, 4.0], look: [Q1 + 3.6, 1.2, 0] },
  // 3) el recuerdo (cantera 2)
  { t: c[2], pos: [Q2 + 0.0, 1.6, 9.6], look: [Q2 + 0.0, 1.3, 0], cut: true },
  { t: capT - 0.1, pos: [Q2 - 0.2, 1.5, 4.0], look: [Q2 - 0.2, 1.4, 0.1] },
  { t: capT + 0.65, pos: [Q2 - 1.3, 1.2, 4.2], look: [Q2 - 1.7, 1.3, 0] },
  { t: chiT - 0.8, pos: [Q2 + 0.25, 1.0, 4.6], look: [Q2 + 0.25, 0.85, 0.3] },
  { t: chiT - 0.1, pos: [Q2 + 0.3, 1.0, 3.9], look: [Q2 + 0.3, 0.8, 0.4] },
  { t: estT - 0.45, pos: [Q2, 1.5, 9.6], look: [Q2, 1.2, 0] },
  { t: BOOM1 + 0.55, pos: [Q2 - 1.6, 1.3, 4.6], look: [Q2 - 1.8, 1.4, 0] },
  { t: BOOM1 + 1.25, pos: [Q2 + 1.5, 1.2, 3.6], look: [Q2 + 1.5, 1.3, 0] },
  { t: barT - 0.1, pos: [Q2 - 0.3, 0.8, 4.8], look: [Q2, 1.6, 0] },
  { t: salT - 0.35, pos: [Q2 + 0.0, 1.5, 4.0], look: [Q2 - 0.05, 1.55, 0.2] },
  { t: salT + 0.45, pos: [Q2 + 0.1, 1.8, 4.2], look: [Q2 + 0.05, 2.0, 0.2] },
  { t: craT + 0.1, pos: [Q2, 1.4, 5.2], look: [Q2, 1.25, 0] },
  // 4) pensión (corte)
  { t: c[3], pos: [BX + 0.35, 1.5, 6.0], look: [BX + 0.35, 1.35, 0], cut: true },
  { t: medT + 0.45, pos: [BX + 0.35, 1.45, 5.0], look: [BX + 0.35, 1.4, 0.2] },
  { t: limT + 0.1, pos: [BX + 0.35, 1.5, 5.0], look: [BX + 0.35, 1.5, 0.2] },
  { t: infT - 0.2, pos: [BX + 0.35, 1.5, 5.2], look: [BX + 0.35, 1.4, 0] },
  { t: infT + 0.7, pos: [BX - 0.25, 1.6, 3.0], look: [BX - 0.25, 1.65, 0] },
  { t: cayT - 0.05, pos: [BX + 0.35, 1.4, 6.0], look: [BX + 0.35, 1.4, 0] },
  { t: delT - 0.1, pos: [BX - 0.2, 1.7, 3.3], look: [BX - 0.2, 1.7, 0] },
  { t: c[4] - 0.05, pos: [BX + 0.4, 1.4, 6.0], look: [BX + 0.4, 1.4, 0] },
  { t: sobT - 0.1, pos: [BX - 0.2, 1.7, 3.6], look: [BX - 0.2, 1.65, 0] },
  { t: dosT - 0.15, pos: [BX + 0.35, 2.4, 6.4], look: [BX + 0.35, 2.4, 0] },
  { t: mesT + 0.25, pos: [BX + 0.4, 1.6, 6.6], look: [BX + 0.4, 1.5, 0] },
  { t: med2T + 0.1, pos: [BX + 0.95, 1.5, 3.4], look: [BX + 0.95, 1.45, 0.3] },
  { t: altaT - 0.1, pos: [BX + 0.35, 1.3, 5.0], look: [BX + 0.35, 1.2, 0.3] },
  // 5) taberna (corte)
  { t: c[5], pos: [CX + 1.2, 1.5, 6.8], look: [CX + 1.2, 1.35, 0], cut: true },
  { t: ranoT - 0.2, pos: [CX + 0.35, 1.6, 3.0], look: [CX + 0.35, 1.55, 0.2] },
  { t: anosT - 0.35, pos: [CX - 2.0, 1.4, 4.6], look: [CX - 2.1, 1.3, 0] },
  { t: escT - 0.05, pos: [CX - 2.0, 1.2, 3.3], look: [CX - 2.1, 1.0, 0.4] },
  { t: impT - 0.35, pos: [CX + 0.1, 1.4, 4.4], look: [CX + 0.1, 1.3, 0] },
  { t: impT + 0.2, pos: [CX + 0.2, 0.7, 3.2], look: [CX + 0.25, 1.1, 0] },
  { t: terT - 0.05, pos: [CX + 0.35, 1.5, 3.2], look: [CX + 0.35, 1.2, 0.1] },
  { t: groT - 0.1, pos: [CX + 0.3, 1.65, 2.9], look: [CX + 0.3, 1.6, 0.2] },
  { t: c[6], pos: [CX + 1.2, 1.4, 7.8], look: [CX + 1.2, 1.35, 0] },
  { t: amiT - 0.1, pos: [CX + 1.9, 1.5, 3.9], look: [CX + 1.9, 1.45, 0.2] },
  { t: decT - 0.1, pos: [CX + 0.25, 1.5, 3.3], look: [CX + 0.25, 1.45, 0.2] },
  { t: mismoT + 0.35, pos: [CX + 1.2, 1.5, 7.8], look: [CX + 1.2, 1.4, 0] },
  { t: nacT - 0.2, pos: [CX - 2.0, 1.6, 4.8], look: [CX - 2.0, 1.6, 0] },
  { t: casoT - 0.15, pos: [CX - 1.9, 1.9, 4.4], look: [CX - 1.95, 1.9, 0.3] },
  { t: neuT - 0.3, pos: [CX - 2.1, 1.9, 6.0], look: [CX - 2.1, 1.9, 0] },
  // 6) estudio de los historiadores (corte)
  { t: c[7], pos: [DX + 0.05, 1.5, 7.4], look: [DX + 0.05, 1.35, 0], cut: true },
  { t: dudT - 0.15, pos: [DX - 0.7, 1.55, 3.4], look: [DX - 0.7, 1.5, 0.2] },
  { t: relT - 0.35, pos: [DX + 0.1, 2.4, 6.4], look: [DX + 0.1, 2.4, 0] },
  { t: tarT + 0.1, pos: [DX + 0.8, 1.5, 3.4], look: [DX + 0.8, 1.45, 0.2] },
  { t: testT - 0.45, pos: [DX + 0.05, 1.5, 7.4], look: [DX + 0.05, 1.5, 0] },
  { t: testT + 0.5, pos: [DX - 0.7, 1.5, 3.2], look: [DX - 0.7, 1.45, 0.2] },
  // 7) Chile (corte)
  { t: c[8], pos: [cx(c[8]) + 2.6, 1.5, 11.0], look: [cx(c[8]) + 2.6, 1.3, 0], cut: true },
  { t: manT + 0.1, pos: [cx(manT) + 1.3, 1.7, 3.4], look: [cx(manT) + 1.25, 1.75, 0.2] },
  { t: dilT - 0.1, pos: [cx(dilT) + 0.2, 1.0, 5.6], look: [cx(dilT) + 0.3, 1.2, 0] },
  { t: chiLT - 0.15, pos: [cx(chiLT) + 2.3, 0.95, 8.8], look: [cx(chiLT) + 2.3, 1.3, 0] },
  { t: ordT - 0.45, pos: [cx(ordT) + 1.0, 1.5, 7.6], look: [cx(ordT) + 1.0, 1.4, 0] },
  { t: ayuT - 0.45, pos: [cx(ayuT) + 1.3, 1.75, 3.1], look: [cx(ayuT) + 1.25, 1.8, 0.2] },
  { t: recT - 0.15, pos: [cx(recT) + 0.6, 1.4, 8.4], look: [cx(recT) + 0.6, 1.4, 0] },
  // 8) cementerio (corte)
  { t: c[9], pos: [FX + 0.5, 1.5, 6.6], look: [FX + 0.5, 1.2, 0], cut: true },
  { t: doceT - 0.1, pos: [FX + 0.1, 1.2, 3.4], look: [FX + 0.1, 1.0, -0.3] },
  { t: autT - 0.25, pos: [FX - 1.4, 1.5, 3.4], look: [FX - 1.5, 1.45, 0.4] },
  { t: 49.9, pos: [FX + 1.7, 1.45, 3.7], look: [FX + 1.7, 1.4, 0.3] },
  { t: nadT - 0.1, pos: [FX + 1.2, 1.4, 4.6], look: [FX + 1.5, 1.35, 0.2] },
  { t: cerT - 0.2, pos: [FX + 0.6, 1.4, 7.4], look: [FX + 0.6, 1.3, 0] },
  // 9) final (cantera 2, bucle con el cuadro 0)
  { t: c[10], pos: [Q2, 1.35, 5.8], look: [Q2, 1.1, 0], cut: true },
  { t: bar2T + 0.1, pos: [Q2 + 0.05, 1.5, 3.0], look: [Q2 + 0.05, 1.5, 0.2] },
  { t: atrT - 0.1, pos: [Q2, 0.8, 3.4], look: [Q2, 1.9, 0] },
  { t: cabT + 0.2, pos: [Q2, 1.55, 7.6], look: [Q2, 1.3, 0] },
  { t: disT - 0.3, pos: [Q2 + 0.0, 1.55, 8.6], look: [Q2 + 0.0, 1.3, 0] },
  { t: cuaT - 0.15, pos: [Q2, 1.55, 8.2], look: [Q2, 1.3, 0] },
  { t: END - 1.0, pos: [Q2, 1.6, 7.6], look: [Q2, 1.3, 0] },
];
shots.sort((a, b) => a.t - b.t);
k.shots(shots);

// ---------- carteles ----------
const GHD = () => head.g;
tag({ text: 'Vermont, 1848', big: true, off: BIG, from: -0.4, to: 2.9 });
tag({ text: '¡Se levanta!', big: true, off: BIG, from: 3.0, to: c[1] });
tag({ text: '¡Sobrevive!', big: true, off: BIG, from: c[1] + 0.1, to: habT - 0.1 });
tag({ text: '¡Habla!', big: true, off: BIG, from: habT - 0.1, to: camT - 0.2 });
tag({ text: '¡Camina!', big: true, off: BIG, from: camT - 0.2, to: c[2] });
tag({ text: 'Capataz', big: true, off: BIG, from: capT - 0.1, to: chiT - 0.2 });
tag({ text: '¡Chispa!', big: true, off: BIG, from: chiT - 0.1, to: estT - 0.1 });
tag({ text: 'Barra: 6 kg', big: true, off: BIG, from: barT - 0.1, to: c[3] - 0.1 });
tag({ text: 'Dr. John Harlow', at: () => head.h, off: [60, -300], from: c[3] + 0.9, to: infT - 0.4 });
tag({ text: '¡Infección!', big: true, off: BIG, from: infT - 0.2, to: delT - 0.2 });
tag({ text: '¡Delirio!', big: true, off: BIG, from: delT - 0.2, to: c[4] });
tag({ text: 'Sobrevivió', big: true, off: BIG, from: sobT - 0.1, to: dosT - 0.1 });
tag({ text: '2 meses', big: true, off: BIG, from: dosT - 0.1, to: med2T });
tag({ text: 'Dado de alta', big: true, off: BIG, from: altaT - 0.5, to: c[5] });
tag({ text: '¡Lo más raro!', big: true, off: BIG, from: c[5] + 0.1, to: anosT - 0.1 });
tag({ text: 'Años después', big: true, off: BIG, from: anosT - 0.1, to: escT + 0.4 });
tag({ text: 'Según el médico', at: () => head.h, off: [0, -300], from: escT + 0.3, to: impT - 0.1 });
tag({ text: 'Impaciente', big: true, off: BIG, from: impT - 0.05, to: terT });
tag({ text: 'Terco', off: [830, 600], from: terT - 0.05, to: c[6] });
tag({ text: 'Grosero', big: true, off: BIG, from: groT - 0.1, to: c[6] });
tag({ text: '“Ya no era él”', big: true, off: BIG, from: amiT, to: nacT - 0.2 });
tag({ text: '¡Caso famoso!', big: true, off: BIG, from: nacT, to: neuT - 0.2 });
tag({ text: 'Neurociencia', big: true, off: BIG, from: neuT - 0.15, to: c[7] });
tag({ text: 'Historiadores', at: () => head.h1, off: [-60, -300], from: hisT - 0.05, to: dudT - 0.2 });
tag({ text: '¡Dudan!', big: true, off: BIG, from: dudT - 0.1, to: relT - 0.1 });
tag({ text: 'Relato tardío', big: true, off: BIG, from: relT - 0.05, to: testT - 0.15 });
tag({ text: 'Pocos testigos', big: true, off: BIG, from: testT - 0.15, to: c[8] });
tag({ text: 'Diligencias', big: true, off: BIG, from: dilT - 0.1, to: chiLT - 0.1 });
tag({ text: 'Chile', big: true, off: BIG, from: chiLT - 0.1, to: ordT - 0.1 });
tag({ text: 'Valparaíso → Santiago', at: () => tmp.set(cx(ordT) + 0.2, 2.3, 0), off: [0, -140], from: ordT - 0.1, to: ayuT - 0.4 });
tag({ text: '¿Lo ayudó?', big: true, off: BIG, from: ayuT - 0.4, to: c[9] });
tag({ text: 'Murió: 1860', big: true, off: BIG, from: murT - 0.1, to: autT - 0.3 });
tag({ text: 'Sin autopsia', big: true, off: BIG, from: autT - 0.3, to: nadT - 0.1 });
tag({ text: '¿Su cerebro?', big: true, off: BIG, from: nadT - 0.1, to: c[10] });
tag({ text: 'Vermont, 1848', big: true, off: BIG, from: c[10] + 0.05, to: atrT - 0.2 });
tag({ text: '¡Una barra!', big: true, off: BIG, from: atrT - 0.2, to: disT - 0.4 });
tag({ text: '¿Cuánto cambió?', big: true, off: BIG, from: cuaT - 0.15, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.55); sfx(0.4, 'whoosh', 0.5); sfx(1.85, 'clang', 0.7); sfx(2.95, 'pop', 0.6);
sfx(habT - 0.05, 'pop', 0.5); sfx(CARTT + 0.2, 'thud', 0.6); sfx(c[2] + 0.1, 'whoosh', 0.4);
sfx(chiT, 'tap', 0.7); sfx(BOOM1, 'boom', 0.8); sfx(BAR_HIT - 0.55, 'riser_to', 0.9); sfx(BAR_HIT, 'boom', 0.6);
sfx(limT, 'tap', 0.5); sfx(infT, 'pop', 0.6); sfx(sobT, 'pop', 0.7); sfx(mesT - 0.2, 'whoosh', 0.5); sfx(altaT + 0.35, 'tap', 0.7);
sfx(c[5] + 0.05, 'thud', 0.8); sfx(escT, 'tap', 0.5); sfx(c[6] + 0.45, 'riser_to', 1); sfx(c[6] + 0.45, 'boom', 0.6);
sfx(nacT, 'pop', 0.6); sfx(relT, 'tap', 0.5); sfx(testT, 'tap', 0.5); sfx(c[8] + 0.1, 'roll', 0.5);
sfx(murT, 'thud', 0.5); sfx(autT, 'tap', 0.6); sfx(c[10] + 0.1, 'boom', 0.45); sfx(atrT - 0.5, 'riser_to', 0.6); sfx(atrT, 'boom', 0.45);

// ---------- cuadro ----------
k.follow(t => head.g);
const pulse = (t, t0, d = 0.35) => Math.sin(PI * lin(t, t0, t0 + d));
k.run(t => {
  smokeP.forEach(m => { m.visible = false; });
  poseGage(t); poseHarlow(t); poseWorkers(t); poseFriends(t); poseHist(t); poseMourners(t); poseGageB(t);
  if (t >= c[3] && t < c[5]) { poseGage(t); poseHarlow(t); }
  // ----- cantera: barra, humo, barril -----
  const accidente = t < 2.2, accEnd = 2.2;
  bar.visible = false;
  if (t < c[1]) {                                                           // barra que sale disparada de la cabeza, cae y queda clavada
    const u = t - 0.3;
    if (t < 0.3) placeBar(Q2 + 0.04, 1.5, 0.28, 0.55);
    else if (t < 1.87) { const s = u; placeBar(Q2 + 0.04 + 1.15 * s, 1.5 + 7 * s - 4.9 * s * s, 0.28, 0.55 - 2.6 * s); }
    else placeBar(Q2 + 1.9, 0.45, 0.25, 0.28);
    smoke(t, -0.6, Q2, 0.55, -0.15, 0, 8, 1.1, 1.9);
  }
  if (t >= c[2] && t < c[3]) {                                              // el recuerdo: la barra rodea el agujero, sube y le cruza la cabeza
    const pk = lin(t, BOOM1, BAR_HIT - 0.25), out = lin(t, BAR_HIT + 0.05, craT + 0.5);
    if (t < chiT - 0.7) { bar.visible = false; }
    else if (t < BOOM1) { placeBar(Q2 + 0.58, 0.6, 0.62, 0.0); }
    else if (t < BAR_HIT - 0.25) { const u2 = lin(t, BAR_HIT - 0.9, BAR_HIT - 0.25); bar.visible = t > BAR_HIT - 0.9; placeBar(lerp(Q2 + 1.4, Q2 - 0.15 + 0.04, u2), lerp(0.3, 1.5, u2), 0.28, lerp(0.2, 0.55, u2)); bar.visible = t > BAR_HIT - 0.9; }
    else if (t < BAR_HIT + 0.05) { placeBar(Q2 - 0.11, 1.5, 0.28, 0.55); }
    else { placeBar(Q2 - 0.11 + 0.9 * out, 1.5 + 4.5 * out * out + 1.6 * out, 0.28, 0.55 - 1.2 * out); bar.visible = out < 0.98; }
    smoke(t, BOOM1, Q2 + 0.6, 0.25, 0.7, 8, 8, 1.2, 1.9);
  }
  if (t >= c[10]) {                                                         // final: lo mismo que el cuadro 0
    const u = lin(t, FIN_HIT - 0.55, FIN_HIT), out = lin(t, FIN_HIT + 0.6, FIN_HIT + 1.9);
    if (t < FIN_HIT - 0.55) bar.visible = false;
    else if (t < FIN_HIT + 0.6) placeBar(lerp(Q2 + 1.3, Q2 + 0.04, u), lerp(0.4, 1.5, u), 0.28, lerp(0.2, 0.55, u));
    else { placeBar(Q2 + 0.04 + 0.9 * out, 1.5 + 4.5 * out * out + 1.6 * out, 0.28, 0.55 - 1.2 * out); bar.visible = out < 0.98; }
    smoke(t, FIN_HIT - 0.15, Q2, 0.5, -0.15, 16, 8, 1.1, 1.9);
  }
  hole.visible = t >= c[2] && t < c[3];
  keg.visible = false;
  cart.position.x = Q1 + 3.8; cartWheels.forEach(w => { w.rotation.z = 0; });
  ox.position.x = Q1 + 6.0; oxLegs.forEach((l, i) => { l.rotation.z = 0.06 * Math.sin(t * 1.5 + i); });
  ox.rotation.z = 0.01 * Math.sin(t * 2);
  // ----- signos de la cantera -----
  k.glyphAt(bang, head.w1, 0.1, 0.55, t < c[1] ? popIn(t, 0.3, 2.4) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(bang2, head.w2, -0.1, 0.55, t < c[1] ? popIn(t, 0.35, 2.4) : 0, -0.1 * Math.sin(t * 8));
  k.glyphAt(dizzy, head.g, 0, 0.65, t < c[1] ? popIn(t, 0.6, 3.0) : (t >= cayT && t < c[4] ? popIn(t, delT - 0.1, c[4]) : (t >= c[10] + 0.7 && t < END + 1 ? popIn(t, FIN_HIT + 0.7, FIN_HIT + 2.2) : 0)), t * 6);
  { const on = t >= chiT - 0.1 && t < BOOM1 ? popIn(t, chiT - 0.1, BOOM1) * (0.7 + 0.3 * Math.sin(t * 20)) : 0; k.glyphAt(spark, tmp3.set(Q2 + 0.58, 0.9, 0.62), 0.05, 0.3, on, t * 3); }
  sparks.forEach((m, i) => { const on = t >= altaT && t < c[5] ? popIn(t, altaT + 0.35, c[5]) : (t >= sobT && t < sobT + 1.2 ? popIn(t, sobT, sobT + 1.2) : 0);
    k.glyphAt(m, head.g, [-0.55, 0.58, -0.4, 0.45][i], [0.25, 0.3, -0.2, 0.4][i], on * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)), t * 1.5 + i); });
  // ----- pensión: esponja, gérmenes, calendario, papel de alta -----
  { const on = t >= limT - 0.2 && t < infT - 0.35; sponge.visible = on; if (on) { harlow.hand(1, tmp); sponge.position.copy(tmp).add(tmp2.set(0.02, 0.03, 0)); sponge.rotation.z = 0.3 * Math.sin(t * 9); } }
  germs.forEach((g, i) => { const on = t >= infT - 0.1 && t < sobT - 0.1; g.visible = on; if (!on) return; const u = t * 2 + i * 2.1, s = back(lin(t, infT - 0.1 + i * 0.1, infT + 0.3 + i * 0.1)) * (1 - prog(t, sobT - 0.4, sobT - 0.1));
    g.position.set(head.g.x + 0.55 * Math.cos(u), head.g.y + 0.45 + 0.1 * Math.sin(u * 1.7), 0.45 + 0.25 * Math.sin(u)); g.scale.setScalar(Math.max(s, 0.001)); });
  sheets.forEach((m, i) => { const t0 = dosT - 0.05 + i * 0.22, u = lin(t, t0, t0 + 0.9), on = u > 0 && u < 1; m.visible = on; if (!on) return;
    m.position.set(BX - 0.1 + 0.5 * Math.sin(i * 2.3) * u + 0.3 * (i % 2 ? 1 : -1) * u, 3.0 - 0.9 * u + 0.5 * Math.sin(PI * u), -2.05 + 1.0 * u); m.rotation.z = (i % 2 ? 1 : -1) * 3 * u; m.scale.setScalar(0.5 + 0.5 * (1 - u * 0.4)); });
  { const on = t >= altaT && t < c[5]; paperAlta.visible = on; if (on) { paperAlta.position.set(BX + 0.12, 1.35 + 0.06 * Math.sin(t * 6), 0.7); paperAlta.rotation.z = 0.12 * Math.sin(t * 5); paperAlta.scale.setScalar(Math.max(back(lin(t, altaT, altaT + 0.3)), 0.001)); } }
  k.glyphAt(check, head.g, 0.55, 0.55, t >= altaT && t < c[5] ? popIn(t, altaT + 0.25, c[5]) : 0);
  lampB.rotation.z = 0.04 * Math.sin(t * 1.5); lampC.rotation.z = 0;
  // ----- taberna: pluma, cerebro, signos -----
  { const on = t >= c[5] && t < c[7]; quill.visible = on; if (on) { harlow.hand(1, tmp); quill.scale.setScalar(0.6); quill.position.copy(tmp).add(tmp2.set(0.05, 0.08, 0)); quill.rotation.z = -0.5 + 0.2 * Math.sin(t * 7); } }
  { const u = lin(t, nacT, nacT + 0.4), on = t >= nacT && t < c[7] - 0.15; brain.visible = on; if (on) { brain.position.set(CX - 1.95, 2.15 + 0.07 * Math.sin(t * 3), 0.2); brain.rotation.set(0.1, 0.35 * Math.sin(t * 1.6), 0.05); brain.scale.setScalar(Math.max(back(u), 0.001) * 1.2 * (1 - prog(t, c[7] - 0.4, c[7] - 0.15))); } }
  cheers.forEach((m, i) => { const on = t >= nacT && t < c[7] - 0.15 ? popIn(t, nacT + 0.2, c[7] - 0.15) : 0; k.glyphAt(m, tmp3.set(CX - 1.95, 2.15, 0.2), [-0.55, 0.55][i], [0.3, 0.35][i], on * (0.6 + 0.4 * Math.sin(t * 8 + i * 2)), t * 1.2 + i); });
  k.glyphAt(swear, head.g, 0.42, 0.3, t >= groT && t < c[6] ? popIn(t, groT, c[6]) : 0, 0.15 * Math.sin(t * 12));
  k.glyphAt(qMark, head.f1, 0.1, 0.55, t >= decT && t < nacT ? popIn(t, decT, nacT - 0.2) : 0, 0.12 * Math.sin(t * 6));
  k.glyphAt(qMark2, head.h1, 0.1, 0.55, t >= testT && t < c[8] ? popIn(t, testT, c[8]) : (t >= disT && t < END + 1 ? popIn(t, disT, END + 1) : 0), 0.12 * Math.sin(t * 6));
  sweatAt(t >= c[5] + 1.5 && t < c[5] + 3.0 || (t >= c[3] && t < infT - 0.3) || (t >= infT && t < c[4]), head.g, t);
  // ----- estudio: reloj que gira rápido -----
  hourD.rotation.z = -t * 0.3 - (t > relT && t < testT ? (t - relT) * 3 : 0); minD.rotation.z = -t * 1.0 - (t > relT && t < testT ? (t - relT) * 22 : 0);
  // ----- Chile: diligencia, caballos, riendas, polvo -----
  { const x = coachX(t), on = t >= c[8] - 0.2 && t < c[9] + 0.2;
    coach.position.set(x, 0.012 * Math.sin(t * 22) * (on ? 1 : 0), 0.15);
    coachWheels.forEach(w => { w.rotation.z = -x / 0.44; });
    horses.forEach((h, i) => { h.position.set(x + 3.0 + i * 1.5, 0.014 * Math.abs(Math.sin(t * 9 + i)), 0.12 - 0.05 * i); h.userData.legs.forEach((l, j) => { l.rotation.z = 0.6 * Math.sin(t * 9 + (j % 2 ? PI : 0) + (j > 1 ? 0.6 : 0) + i); }); h.rotation.z = 0.03 * Math.sin(t * 9 + i); });
    if (on) { gageB.hand(1, tmp); link(reinA, tmp, tmp2.set(x + 3.3, 1.65, 0.2)); gageB.hand(0, tmp); link(reinB, tmp, tmp2.set(x + 4.8, 1.65, 0.2)); }
    reinA.visible = reinB.visible = on;
    dustC.forEach((m, i) => { const u = ((t * 1.1 + i / 6) % 1); m.visible = on; if (!on) return; m.position.set(x - 1.3 - 0.9 * u, 0.15 + 0.3 * u, 0.6 + 0.1 * (i % 3)); m.scale.setScalar(0.6 + 1.2 * u); m.material.opacity = 0.7 * (1 - u); });
  }
  // ----- cementerio: flores que se mecen -----
  flowers.forEach((f, i) => { f.position.y = 0.1 + 0.015 * Math.sin(t * 3 + i * 2); });
});

