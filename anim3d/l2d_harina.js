// PRUEBA DE LOOK: "Lo oyeron explotar a 16 km… y era solo HARINA" (mismo guion y voz que harina.js) con el look
// fondo 3D + personajes 2D de lib/look2d.js. Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Decorados, uno al lado del otro en x:
//   CALLE (0): el molino por fuera (explota en el gancho; en ruinas en "así voló").
//   MOLINO (60): adentro, con las piedras, los costales y el polvo que crece. El mismo, "nuevo", con campana y ventilador.
//   FOGÓN (-60): tronco contra aserrín, y el cubo que se parte en pedacitos.
//   REFINERÍA (120): azúcar, 2008.
import * as THREE from 'three';
import { montar, rad, POSES, PIERNAS, PIEZAS, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, back, popIn, hop, settle, vivo, camina, ARRIBA, TAPA, OIDOS, ENCOGE, ACERCA, SENALA_IZQ, SOPLA } from '/lib/look2d_kit.js';

const k = await montar('l2d_harina');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(7), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const MX = 60, FX = -60, CUX = FX + 4.5, RX = 120;

// ---------- tiempos (las mismas palabras ancla que el episodio original) ----------
const fuerteT = at('fuerte'), dieT = at('dieciseis'), BOOM1 = fuerteT + 0.06;
const polT = at('polvora', c[1]), harT = at('harina', c[1]);
const rieT = at('rie', c[2]), har3T = at('harina', c[2]), panT = at('pan', c[2]);
const costT = at('costal', c[3]), prenT = at('prenderlo', c[3]);
const finaT = at('fina', c[4]), levT = at('levanta', c[4]);
const flotaT = at('flota', c[5]);
const granT = at('granito', c[6]), rodT = at('rodeado', c[6]);
const secoT = at('seco', c[7]), rozT = at('rozaron', c[7]), chispaT = at('chispa', c[7]);
const g9T = at('granito', c[8]), ladoT = at('lado', c[8]), otroT = at('otro', c[8]), LIT = g9T - 0.1;
const todoT = at('todo', c[9]), golpeT = at('golpe', c[9]);
const tronT = at('tronco', c[10]), tardaT = at('tarda', c[10]), aserT = at('aserrin', c[10]), instT = at('instante', c[10]);
const finoT = at('fino', c[11]), supT = at('superficie', c[11]), aire12T = at('aire', c[11]), rapT = at('rapido', c[11]), ardeT = at('arde', c[11]);
const volT = at('volo', c[12]), murT = at('murieron', c[12]), BOOM2 = volT + 0.05;
const ventT = at('ventilacion', c[13]), aparT = at('aparatos', c[13]), chupT = at('chupan', c[13]);
const dosmilT = at('dos', c[14]), nubeT = at('nube', c[14]), volarT = at('volar', c[14]);
const aire16T = at('aire', c[15]), polv16T = at('polvora', c[15]), blancaT = at('blanca', c[15]);

// ---------- materiales, piezas y objetos ----------
const [adoquin, vereda, ladrillo, chapa, tablas, revoque0, revoque1, revoque2, muro, piso, piedra] = await Promise.all([
  L.pbr('cobblestone_01', 0.8), L.pbr('asphalt_02', 0.25, [1.05, 1.0, 0.95]), L.pbr('brick_wall_001', 0.3),
  L.pbr('corrugated_iron', 0.3, [0.75, 0.68, 0.62]), L.pbr('brown_planks_05', 0.4),
  L.pbr('beige_wall_001', 0.25, [1.0, 0.86, 0.66]), L.pbr('beige_wall_001', 0.25, [0.78, 0.86, 0.80]), L.pbr('beige_wall_001', 0.25, [1.0, 0.74, 0.62]),
  L.pbr('brick_wall_001', 0.3, [1.2, 1.05, 0.95]), L.pbr('brown_planks_05', 0.3, [1.25, 1.1, 0.9]), L.pbr('beige_wall_001', 0.5, [0.80, 0.80, 0.78])]);
const piedraMoler = toon([0.74, 0.72, 0.67], 0.72);
const revoque = [revoque0, revoque1, revoque2];
const marco = liso([0.10, 0.16, 0.14], 0.5), vidrio = liso([0.03, 0.04, 0.05], 0.06, [1.0, 0.62, 0.30], 0.25), hierro = liso([0.05, 0.05, 0.05], 0.4);
const metal = liso([0.42, 0.45, 0.48], 0.35), tela = toon([0.95, 0.86, 0.66], 0.8), harinaMat = toon([0.97, 0.96, 0.92], 0.86);
await Promise.all([L.cargarPiezas([...PIEZAS, ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => `bufanda_amarilla_viento_f${i}`)]),
  L.cargarObjetos(['Barrel_01', 'wooden_crate_01', 'old_military_crate', 'metal_trash_can', 'fire_hydrant', 'hand_truck', 'modular_electricity_poles', 'industrial_wall_lamp', 'wooden_bucket_01'])]);

const { bolaTex, llamaTex, chispaTex, aroTex, cruzTex, figura, ver, llamaEn, explosion, manoMundo } = efectos(L);
const { ventana, arbol, HOJA, copas } = decorado(L, { marco, vidrio, repisa: ladrillo });

// ============================== CALLE: el molino por fuera ==============================
const gCalle = en(new THREE.Group()); mundo.add(gCalle);
caja([7, 46, 0.2], [0, 6, -0.1], adoquin);
for (const x of [-4.4, 4.4]) caja([1.8, 46, 0.28], [x, 6, 0.04], vereda);
for (const x of [-3.48, 3.48]) caja([0.12, 46, 0.3], [x, 6, 0.04], vereda);
caja([6, 30, 8], [8.3, 9, 4], ladrillo); caja([6.4, 30.4, 0.5], [8.3, 9, 8.2], ladrillo);
const techoMolino = new THREE.Group(); gCalle.add(techoMolino);                          // el techo de dientes de sierra vuela con la explosión
for (let i = 0; i < 8; i++) {
  caja([6.2, 3.9, 0.12], [8.3, -4.5 + i * 3.8, 9.4], chapa, [rad(-30), 0, 0], techoMolino); caja([6.2, 0.1, 1.9], [8.3, -6.2 + i * 3.8, 9.3], vidrio, [0, 0, 0], techoMolino);
  for (let j = 0; j < 2; j++) ventana(5.27, -4 + i * 3.6, 2.4 + j * 3.1, 1.7, 2.2, 1);
}
caja([0.2, 3.6, 4.0], [5.25, 19.5, 2.0], tablas);
caja([0.15, 9, 1.3], [5.22, 5, 7.0], liso([0.80, 0.70, 0.45], 0.8));
const letrero = texto('MOLINO WASHBURN', 0.62, '#b5231d'); letrero.position.set(5.13, 5, 7.0); letrero.rotation.z = rad(-90);
cil(1.0, 22, [10.5, 21, 11], ladrillo); cil(1.15, 0.6, [10.5, 21, 22], hierro);
caja([18, 1.0, 5.4], [0, 31, 2.7], revoque1); caja([18.4, 1.4, 0.45], [0, 31, 5.5], ladrillo);
caja([4.6, 0.2, 4.0], [0, 30.42, 2.0], tablas); caja([5.2, 0.3, 0.35], [0, 30.4, 4.2], hierro);
cil(0.9, 19, [-4.5, 35, 9.5], ladrillo); cil(1.05, 0.6, [-4.5, 35, 19], hierro);
const FLOR = [[0.95, 0.15, 0.25], [0.98, 0.85, 0.15], [0.95, 0.45, 0.70]].map(x => toon(x, 0.85)), hojaVerde = toon([0.25, 0.55, 0.15], 0.75);
const bola = (mat, loc, r, padre = gCalle) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat); m.position.set(...loc); padre.add(m); return m; };
for (let i = 0; i < 6; i++) {
  const h = entre(4.6, 6.2), y = -8 + i * 6.2;
  caja([4, 6.0, h], [-7.3, y, h / 2], revoque[i % 3]); caja([4.4, 6.4, 0.25], [-7.3, y, h + 0.1], ladrillo); caja([4.2, 6.2, 0.6], [-7.3, y, 0.3], ladrillo);
  ventana(-5.27, y - 1.6, 2.8, 1.1, 1.5, -1); ventana(-5.27, y + 1.6, 2.8, 1.1, 1.5, -1);
  caja([0.15, 1.2, 2.3], [-5.25, y, 1.4], tablas); caja([0.5, 1.5, 0.15], [-5.1, y, 2.7], chapa);
  for (const dy of [-1.6, 1.6]) { caja([0.3, 1.0, 0.25], [-5.1, y + dy, 1.85], tablas);
    for (let j = 0; j < 6; j++) { bola(hojaVerde, [-5.0, y + dy - 0.4 + j * 0.16, 2.02], 0.09); bola(FLOR[Math.floor(azar() * 3)], [-4.95, y + dy - 0.35 + j * 0.16, 2.12], 0.06); } }
}
traer('Barrel_01', [3.0, 1.2, 0.18], 0.4); traer('Barrel_01', [3.15, 2.1, 0.18], 1.7); traer('wooden_crate_01', [3.1, -0.4, 0.18], 0.2);
traer('wooden_crate_01', [3.2, -0.4, 0.95], 0.6, 0.85); traer('old_military_crate', [2.6, 3.3, 0.18], 1.2); traer('metal_trash_can', [-3.0, 0.4, 0.18], 0.3);
traer('fire_hydrant', [-3.1, -2.6, 0.18], 1.1); traer('hand_truck', [2.6, -2.6, 0.18], 2.6); traer('wooden_bucket_01', [2.9, 4.2, 0.18], 0.3);
for (const y of [-5, 9, 23]) traer('modular_electricity_poles', [-3.7, y, 0.18], rad(90));
for (const y of [-2, 6, 14]) traer('industrial_wall_lamp', [5.15, y, 5.0], rad(-90));
for (const dz of [0, 0.35, 0.7]) { cable([-3.7, -5, 8.4 + dz], [-3.7, 9, 8.4 + dz]); cable([-3.7, 9, 8.4 + dz], [-3.7, 23, 8.4 + dz]); }
arbol(-5.0, 4.5, 5.5, [HOJA[0], HOJA[1], HOJA[0]], gCalle);
for (const [x, y, a] of [[-5.2, 16.5, 6.2], [-4.8, 27, 5.0], [12.5, 28, 7.0], [-9.5, 30, 6.5], [5.6, -6.0, 5.0], [-9.0, 10.5, 7.0], [13.0, 2.0, 8.0], [2.5, 40.0, 7.5], [-2.0, 42.0, 8.0], [7.0, 38.0, 6.5], [-6.5, 36.0, 7.0]]) arbol(x, y, a, HOJA, gCalle);
const hebra = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.012, 0, 0, 0.012, 0, 0, 0, 0, 1], 3));
const pasto = new THREE.InstancedMesh(hebra, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 9000), o3 = new THREE.Object3D(), c3 = new THREE.Color();
for (let i = 0; i < 9000; i++) { o3.position.set((i % 2 ? 1 : -1) * 5.15 + entre(-0.17, 0.17), entre(-16, 28), 0.19); o3.rotation.set(entre(-0.35, 0.35), entre(-0.35, 0.35), entre(0, 6.28));
  o3.scale.set(1, 1, entre(0.10, 0.30)); o3.updateMatrix(); pasto.setMatrixAt(i, o3.matrix); pasto.setColorAt(i, c3.setRGB(entre(0.22, 0.40), entre(0.55, 0.80), entre(0.06, 0.14))); }
gCalle.add(pasto);
for (const x of [-5.15, 5.15]) caja([0.35, 44, 0.02], [x, 6, 0.19], toon([0.30, 0.62, 0.10], 0.6));
const COLS = [[0.95, 0.20, 0.15], [0.98, 0.78, 0.10], [0.15, 0.45, 0.85], [0.98, 0.98, 0.95], [0.20, 0.65, 0.30]].map(x => plano(x));
const banderinGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.2, 0, 0, 0.2, 0, 0, 0, 0, -0.42], 3)), banderines = [];
for (const [ya, yb, za, zb] of [[-1.0, 3.0, 6.2, 6.6], [7.0, 11.0, 6.4, 6.0], [15.0, 18.0, 6.5, 6.3]]) { const punto = cable([-4.6, ya, za], [5.2, yb, zb], 0.7);
  for (let i = 1; i < 15; i++) { const m = new THREE.Mesh(banderinGeo, COLS[i % COLS.length]); m.position.copy(punto(i / 15)); m.castShadow = true; gCalle.add(m); banderines.push(m); } }
const negro = plano([0.01, 0.01, 0.012]), pajaros = [];
for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.userData = { x: entre(-6, 6), y: entre(14, 30), z: entre(11, 17), f: entre(0, 9) }; gCalle.add(g); pajaros.push(g);
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.07).translate(s * 0.18, 0, 0).rotateX(Math.PI / 2), negro); g.add(a); } }
// la explosión y las ruinas del molino
const EXC = V(8.0, 5.5, 9.0);
const fuegos = Array.from({ length: 14 }, () => figura(bolaTex)), llamasRuina = Array.from({ length: 6 }, (_, i) => ({ m: figura(llamaTex), x: entre(5.6, 9.5), y: -3 + i * 3.0, k: entre(3.2, 5.6), f: entre(0, 9) }));
const humoRuina = Array.from({ length: 12 }, (_, i) => ({ m: figura(bolaTex, [0.16, 0.15, 0.17]), x: entre(6, 9.5), y: entre(-1, 13), f: i / 12, r: entre(2.2, 4.0) }));
const escombro = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), ladrillo, 46); escombro.castShadow = true; gCalle.add(escombro);
const ESC = Array.from({ length: 46 }, () => ({ vx: entre(-9, 1.5), vy: entre(-7, 7), vz: entre(4, 13), s: entre(0.18, 0.5), r: entre(0, 6), w: entre(-7, 7) }));

// ============================== MOLINO: adentro ==============================
const gMolino = en(new THREE.Group()); mundo.add(gMolino);
caja([17, 15, 0.2], [MX, 0.5, -0.1], piso);
const pared = (x0, x1, z0, z1) => caja([x1 - x0, 0.5, z1 - z0], [MX + (x0 + x1) / 2, 7, (z0 + z1) / 2], muro);
pared(-8.5, 8.5, 0, 1.6); pared(-8.5, 8.5, 5.2, 7.7); for (const [x0, x1] of [[-8.5, -5.8], [-3.2, -1.3], [1.3, 3.2], [5.8, 8.5]]) pared(x0, x1, 1.6, 5.2);
for (const cx of [-4.5, 0, 4.5]) { caja([0.09, 0.2, 3.6], [MX + cx, 7, 3.4], marco); for (const z of [2.8, 4.0]) caja([2.6, 0.2, 0.09], [MX + cx, 7, z], marco); caja([2.9, 0.7, 0.12], [MX + cx, 6.9, 1.62], tablas); }
caja([0.5, 15, 7.7], [MX - 8.5, 0.5, 3.85], muro); caja([0.5, 15, 7.7], [MX + 8.5, 0.5, 3.85], muro);
caja([17.5, 15, 0.3], [MX, 0.5, 7.85], tablas);                                          // techo: tapa el sol, que entra solo por las ventanas
for (const y of [-3, 0.5, 4]) caja([17, 0.3, 0.45], [MX, y, 7.5], tablas);
function molienda(x, y, conTolva = true) {
  caja([1.9, 1.9, 0.7], [x, y, 0.35], tablas); cil(1.02, 0.05, [x, y, 0.725], harinaMat); cil(0.8, 0.28, [x, y, 0.87], toon([0.62, 0.60, 0.56], 0.72));
  const arriba = cil(0.8, 0.28, [x, y, 1.17], piedraMoler);
  for (let i = 0; i < 4; i++) { const r = caja([0.7, 0.07, 0.03], [0.4 * Math.cos(i * Math.PI / 2), 0.4 * Math.sin(i * Math.PI / 2), 0.145], hierro, [0, 0, i * Math.PI / 2], arriba); r.castShadow = false; }
  cil(0.09, 0.5, [0, 0, 0.3], hierro, 12, arriba);
  for (const [dx, dy] of [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]]) caja([0.1, 0.1, 2.5], [x + dx, y + dy, 1.25], tablas);
  if (conTolva) { caja([1.0, 1.0, 0.6], [x, y, 2.2], tablas); caja([1.8, 1.8, 0.1], [x, y, 2.5], tablas); }
  return arriba;
}
const SA = V(MX + 2.7, 3.4, 1.17), SB = V(MX - 4.3, 4.4, 1.17);
const piedraA = molienda(SA.x, SA.y), piedraB = molienda(SB.x, SB.y);
const eje = cil(0.07, 16, [MX, 3.6, 6.4], hierro, 12); eje.rotation.y = Math.PI / 2;
const poleas = [SA.x, SB.x].map(x => { const p = cil(0.5, 0.16, [x, 3.6, 6.4], hierro, 20); p.rotation.y = Math.PI / 2; for (const s of [-1, 1]) caja([0.03, 0.14, 4.9], [x, 3.6 + s * 0.5, 3.95], liso([0.25, 0.16, 0.10], 0.9)); return p; });
const sacoGeo = new THREE.SphereGeometry(1, 18, 12);
const costal = (x, y, z, giro = 0, parado = false) => { const m = new THREE.Mesh(sacoGeo, tela); m.castShadow = m.receiveShadow = true; m.position.set(x, y, z);
  m.scale.set(...(parado ? [0.36, 0.27, 0.52] : [0.52, 0.34, 0.2])); m.rotation.z = giro; gMolino.add(m); return m; };
const PILA = V(MX - 0.9, 2.5, 0);                                                        // la pila de costales, a la derecha del molinero
for (const [dx, dy, z, g] of [[-0.5, 0, 0.2, 0.1], [0.5, 0.05, 0.2, -0.15], [0, 0.6, 0.2, 0.3], [-0.25, 0.1, 0.56, -0.1], [0.3, 0.2, 0.56, 0.2], [0.05, 0.15, 0.92, 0.05]]) costal(PILA.x + dx, PILA.y + dy, z, g);
const costalParado = costal(PILA.x + 0.05, PILA.y - 0.55, 0.52, 0, true);
texto('HARINA', 0.13, '#6b4a22', { padre: gMolino }).position.set(PILA.x + 0.05, PILA.y - 0.83, 0.6);
for (const [x, y, g] of [[MX + 6.3, 4.8, 0.3], [MX + 6.9, 3.9, 1.2], [MX - 7.0, 1.5, 0.6], [MX + 5.6, -1.5, 0.2]]) { costal(x, y, 0.2, g); costal(x + 0.2, y + 0.1, 0.56, g + 0.4); }
traer('wooden_crate_01', [MX - 6.6, 3.0, 0], 0.5); traer('wooden_crate_01', [MX + 6.4, 0.8, 0], 1.1); traer('wooden_bucket_01', [MX + 1.2, 4.4, 0], 0.4); traer('hand_truck', [MX - 6.4, -0.6, 0], 0.8);
traer('industrial_wall_lamp', [MX - 2.25, 6.72, 5.9], 0); traer('industrial_wall_lamp', [MX + 2.25, 6.72, 5.9], 0);
const barril = traer('Barrel_01', [MX + 0.5, -0.9, 0], 0.5);                               // "no había pólvora": aparece y se tacha
const cruz = figura(cruzTex), manchaQuemada = figura(bolaTex, [0.12, 0.09, 0.07]), llamaCostal = figura(llamaTex), humoCostal = Array.from({ length: 4 }, () => figura(bolaTex, [0.55, 0.55, 0.56]));
const pan = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), toon([0.80, 0.52, 0.22], 0.7)); pan.castShadow = true; gMolino.add(pan);
const panCortes = [-1, 0, 1].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), toon([0.98, 0.85, 0.55], 0.9)); m.position.set(i * 0.38, -0.55, 0.45); m.scale.set(0.12, 0.3, 0.3); pan.add(m); return m; });
// molino nuevo: campana sobre las piedras, caño y ventilador
const gNuevo = new THREE.Group(); gMolino.add(gNuevo);
caja([2.3, 2.3, 0.5], [SA.x, SA.y, 3.1], metal, [0, 0, 0], gNuevo); caja([1.3, 1.3, 0.5], [SA.x, SA.y, 3.55], metal, [0, 0, 0], gNuevo);
cil(0.33, 2.6, [SA.x, SA.y, 5.0], metal, 20, gNuevo); const canio = cil(0.33, 5.4, [SA.x - 2.45, SA.y + 1.6, 6.3], metal, 20, gNuevo); canio.rotation.y = Math.PI / 2;
caja([0.7, 3.6, 0.7], [SA.x, SA.y + 1.6, 6.3], metal, [0, 0, 0], gNuevo);
const VENT = V(MX - 2.25, 6.7, 6.35); cil(0.95, 0.25, [VENT.x, VENT.y, VENT.z], hierro, 28, gNuevo).rotation.x = Math.PI / 2;
const aspas = new THREE.Group(); aspas.position.set(VENT.x, VENT.y - 0.16, VENT.z); gNuevo.add(aspas);
for (let i = 0; i < 6; i++) { const a = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.74).translate(0, 0.42, 0).rotateX(Math.PI / 2), plano([0.62, 0.66, 0.70])); a.rotation.y = i * Math.PI / 3; aspas.add(a); }
// el polvo de harina que flota: puntos que nacen cerca de las piedras y van llenando el aire
const NP = 900, polvoGeo = new THREE.BufferGeometry(), pPos = new Float32Array(NP * 3), pCol = new Float32Array(NP * 3);
const POL = Array.from({ length: NP }, (_, i) => { const cerca = i < 260; return { x: cerca ? SA.x + entre(-1.6, 1.6) : MX + entre(-7.5, 7.5), y: cerca ? SA.y + entre(-1.8, 1.4) : entre(-4.5, 6), z: cerca ? entre(1.0, 3.6) : entre(0.4, 5.6), f: entre(0, 9), v: entre(0.5, 1.3) }; });
polvoGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); polvoGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const polvo = new THREE.Points(polvoGeo, new THREE.PointsMaterial({ size: 0.11, map: bolaTex, transparent: true, depthWrite: false, vertexColors: true, opacity: 0.9 })); polvo.frustumCulled = false; gMolino.add(polvo);
const chorro = Array.from({ length: 16 }, (_, i) => ({ m: figura(bolaTex, [1, 1, 0.96]), a: i * 0.39, f: entre(0, 1) }));       // la harina que salta del borde de las piedras
// los granitos vistos de cerca (se mudan de lugar según la escena)
const gGranos = new THREE.Group(); mundo.add(gGranos);
const GRANOS = [[0, 0, 0, 0.075], [0.26, 0.05, 0.10, 0.06], [-0.24, 0.1, -0.08, 0.055], [0.5, 0.0, -0.09, 0.062], [0.13, 0.12, -0.24, 0.05], [-0.42, 0.06, 0.16, 0.058], [0.72, 0.1, 0.12, 0.055], [-0.1, 0.05, 0.27, 0.05], [0.4, 0.1, 0.3, 0.048]]
  .map(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), toon([1.0, 0.98, 0.93], 0.82)); m.position.set(x, y, z); gGranos.add(m);
    return { m, x, y, z, r, aro: figura(aroTex, [1, 1, 1], gGranos), llama: figura(llamaTex, [1, 1, 1], gGranos), brasa: toon([1.0, 0.45, 0.08], 0.8), blanco: m.material }; });
const chispaViaja = figura(chispaTex), chispaGrande = figura(chispaTex), chispitas = Array.from({ length: 12 }, (_, i) => ({ m: figura(bolaTex, [3.0, 1.8, 0.4]), a: i * 0.55, v: entre(1.5, 3.2) }));
const brasaPiedra = figura(bolaTex, [3.0, 1.2, 0.2]);
const fuegoMolino = Array.from({ length: 12 }, () => ({ m: figura(llamaTex), x: MX + entre(-6.5, 6.5), y: entre(0.5, 5.5), k: entre(1.6, 3.4), f: entre(0, 9), d: entre(0, 0.3) }));
const tituloVent = [];

// ============================== FOGÓN: tronco contra aserrín, y el cubo ==============================
const gFogon = en(new THREE.Group()); mundo.add(gFogon);
caja([26, 24, 0.2], [FX + 2, 3, -0.1], adoquin); caja([26, 0.6, 3.6], [FX + 2, 7, 1.8], ladrillo); caja([26.4, 1.0, 0.3], [FX + 2, 7, 3.7], vereda);
for (const [x, a] of [[FX - 6, 6], [FX - 1.5, 7], [FX + 4, 6.5], [FX + 9, 7.5]]) arbol(x, 10.5, a, HOJA, gFogon);
for (let i = 0; i < 11; i++) { const a = i * 2 * Math.PI / 11; const m = bola(piedra, [FX + 0.72 * Math.cos(a), 0.72 * Math.sin(a), 0.1], entre(0.10, 0.14), gFogon); m.castShadow = m.receiveShadow = true; m.scale.z = 0.8; }
cil(0.6, 0.03, [FX, 0, 0.015], liso([0.05, 0.04, 0.04], 1));
const troncoLenia = cil(0.17, 1.15, [FX - 0.05, 0.05, 0.2], toon([0.50, 0.31, 0.15], 0.66), 16); troncoLenia.rotation.y = Math.PI / 2; troncoLenia.rotation.z = 0.25;
const aserrinPila = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.34, 20).rotateX(Math.PI / 2), toon([0.86, 0.68, 0.38], 0.75)); aserrinPila.position.set(FX + 1.3, -0.5, 0.17); aserrinPila.castShadow = true; gFogon.add(aserrinPila);
traer('wooden_bucket_01', [FX + 2.2, 0.3, 0], 0.7); traer('wooden_crate_01', [FX - 2.6, 1.4, 0], 0.3); traer('Barrel_01', [FX - 3.4, 2.2, 0], 0.2);
const llamaTronco = figura(llamaTex), llamaAserrin = [figura(llamaTex), figura(llamaTex), figura(llamaTex)], humoTronco = Array.from({ length: 3 }, () => figura(bolaTex, [0.5, 0.5, 0.52]));
const aserrinVuela = Array.from({ length: 22 }, () => ({ m: figura(bolaTex, [0.95, 0.78, 0.45]), dx: entre(-0.25, 0.25), dz: entre(0, 0.5), d: entre(0, 0.18) }));
traer('wooden_crate_01', [CUX, 0, 0], 0.15, 1.2);
const NC = 64, LADO = 0.17, cubitos = new THREE.InstancedMesh(new THREE.BoxGeometry(LADO * 0.95, LADO * 0.95, LADO * 0.95), liso([0.66, 0.45, 0.24], 0.9, [0.66, 0.45, 0.24], 0.5), NC); cubitos.castShadow = true; gFogon.add(cubitos);
const llamasCubo = Array.from({ length: 18 }, (_, i) => ({ m: figura(llamaTex), i: Math.floor(azar() * NC), d: entre(0, 0.3), f: entre(0, 9) })), aireCubo = Array.from({ length: 10 }, () => ({ m: figura(bolaTex, [0.55, 0.85, 1.0]), x: entre(-0.5, 0.5), z: entre(-0.5, 0.5), f: entre(0, 9) }));

// ============================== REFINERÍA (2008) ==============================
const gRefi = en(new THREE.Group()); mundo.add(gRefi);
caja([44, 44, 0.2], [RX, 6, -0.1], vereda);
const blancoSilo = liso([0.82, 0.83, 0.85], 0.45);
for (let i = 0; i < 3; i++) { const x = RX - 4.6 + i * 5.0; cil(2.3, 13, [x, 10, 6.5], blancoSilo, 32); const tapa = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.6, 32).rotateX(Math.PI / 2), metal); tapa.position.set(x, 10, 13.8); tapa.castShadow = true; gRefi.add(tapa); cil(0.5, 3, [x, 10, 1.5], metal, 16); }
caja([13, 9, 7], [RX + 10.5, 15, 3.5], chapa); caja([13.4, 9.4, 0.4], [RX + 10.5, 15, 7.1], metal); caja([12, 1.2, 0.5], [RX + 0.4, 10, 13.2], metal);
const cartelAzucar = texto('AZÚCAR', 0.9, '#1d4fa0', { padre: gRefi }); cartelAzucar.position.set(RX + 0.4, 7.62, 6.2);
caja([6.4, 0.12, 1.9], [RX + 0.4, 7.7, 6.2], liso([0.95, 0.95, 0.92], 0.6));
for (const [x, y, g] of [[RX - 5, 2, 0.3], [RX + 5.5, 3.5, 1.3], [RX + 6.2, 2.6, 0.2]]) traer('Barrel_01', [x, y, 0], g);
traer('metal_trash_can', [RX - 6, 4, 0], 0.4); traer('hand_truck', [RX + 3.6, 1.2, 0], 2.1);
for (const [x, a] of [[RX - 12, 7], [RX + 15, 8]]) arbol(x, 22, a, [HOJA[3], HOJA[2], HOJA[3]], gRefi);
const RXC = V(RX + 0.4, 8.2, 5.0), nubeAzucar = Array.from({ length: 16 }, (_, i) => ({ m: figura(bolaTex, [1.5, 1.5, 1.5]), a: i * 1.3, r: entre(1.5, 3.4), h: entre(0, 5.5), f: entre(0, 9) })), fuegosRefi = Array.from({ length: 14 }, () => figura(bolaTex));
const llamasRefi = Array.from({ length: 5 }, (_, i) => ({ m: figura(llamaTex), x: RX - 5 + i * 2.7, k: entre(3, 5), f: entre(0, 9) }));
en(null);

// ============================== personajes ==============================
const W1 = personaje({ ropa: 'azul', sombrero: 'gorra_marron', bufanda: 'amarilla_viento' }), W2 = personaje({ ropa: 'rojo', sombrero: 'gorra_azul', bufanda: 'blanca' });
const M = personaje({ ropa: 'mameluco', sombrero: 'gorra_marron' }), C = personaje({ ropa: 'gris', sombrero: 'gorra_gris', bufanda: 'roja' });
const H = personaje({ ropa: 'camisa', sombrero: 'gorra_azul' }), R = personaje({ ropa: 'verde', sombrero: 'casco' });

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [-0.9, -10.2, 2.2], look: [1.3, 3.0, 3.7], foco: 7, des: 0.3 },
  { t: 0.85, pos: [-0.7, -9.0, 2.2], look: [1.6, 3.0, 4.0], foco: 6, des: 0.3 },
  { t: dieT - 0.1, pos: [-1.0, -6.2, 2.15], look: [-0.75, -3.4, 1.92] },
  { t: c[1], pos: [MX - 0.3, -6.4, 2.2], look: [MX - 0.3, 2.4, 1.9], cut: true, des: 0.4 },
  { t: polT - 0.35, pos: [MX + 0.45, -3.7, 2.0], look: [MX + 0.5, -0.9, 0.95] },
  { t: harT - 0.3, pos: [MX - 1.75, -2.1, 2.05], look: [MX - 1.5, 2.2, 1.2] },
  { t: c[2], pos: [MX - 0.1, -3.4, 2.15], look: [MX - 0.1, 1.9, 1.75] },
  { t: har3T - 0.1, pos: [MX + 1.35, -1.25, 2.15], look: [MX + 1.35, 1.7, 1.98] },
  { t: panT - 0.5, pos: [MX + 0.6, -2.9, 2.15], look: [MX + 0.7, 1.8, 1.9] },
  { t: c[3], pos: [MX - 1.8, -2.5, 2.1], look: [MX - 1.6, 2.2, 1.35] },
  { t: costT - 0.1, pos: [MX - 1.6, -1.2, 2.0], look: [MX - 1.5, 2.2, 1.45] },
  { t: prenT - 0.35, pos: [MX - 1.7, -1.6, 2.1], look: [MX - 1.6, 2.1, 1.6] },
  { t: c[4], pos: [SA.x + 1.0, -1.0, 2.2], look: [SA.x + 0.15, SA.y, 1.25] },
  { t: finaT - 0.2, pos: [SA.x + 1.1, -1.4, 2.5], look: [SA.x + 0.15, SA.y, 2.7], glide: true },
  { t: c[5], pos: [MX - 0.3, -6.6, 2.4], look: [MX - 0.3, 2.4, 2.1], des: 0.4 },
  { t: flotaT - 0.1, pos: [MX + 0.4, -3.4, 2.15], look: [MX + 0.5, -0.4, 1.95] },
  { t: c[6], pos: [MX - 2.6, -3.2, 1.98], look: [MX - 2.6, -1.9, 1.95], foco: 1.3, des: 2.2 },
  { t: granT - 0.1, pos: [MX - 2.58, -2.62, 1.96], look: [MX - 2.6, -1.9, 1.95], foco: 0.72, des: 2.2 },
  { t: c[7], pos: [SB.x + 0.3, -0.6, 2.2], look: [SB.x, SB.y, 1.5] },
  { t: secoT - 0.2, pos: [SB.x + 0.15, 1.5, 1.9], look: [SB.x, SB.y, 1.2] },
  { t: chispaT - 0.15, pos: [SB.x + 0.1, 2.2, 1.6], look: [SB.x, SB.y - 0.6, 1.15], glide: true },
  { t: c[8], pos: [SB.x + 0.1, 1.7, 1.52], look: [SB.x + 0.1, 3.0, 1.5], foco: 1.3 },
  { t: ladoT - 0.1, pos: [SB.x + 0.3, 2.1, 1.52], look: [SB.x + 0.35, 3.0, 1.5], foco: 0.9, glide: true },
  { t: c[9], pos: [MX - 0.3, -6.9, 2.4], look: [MX - 0.3, 2.4, 2.2], des: 0.4 },
  { t: golpeT - 0.15, pos: [MX - 0.3, -5.2, 2.3], look: [MX - 0.3, 2.4, 2.3], des: 0.4 },
  { t: c[10], pos: [FX + 0.6, -4.8, 2.1], look: [FX + 0.6, 0, 1.1], cut: true },
  { t: tronT - 0.1, pos: [FX - 0.1, -2.5, 1.45], look: [FX - 0.05, 0, 0.5] },
  { t: aserT - 0.15, pos: [FX + 0.65, -4.3, 2.05], look: [FX + 0.6, 0, 1.25] },
  { t: c[11], pos: [CUX + 0.35, -3.9, 2.0], look: [CUX + 0.35, 0, 1.45] },
  { t: supT - 0.1, pos: [CUX + 0.15, -2.7, 1.9], look: [CUX + 0.1, 0, 1.5] },
  { t: rapT - 0.2, pos: [CUX + 0.35, -3.6, 2.0], look: [CUX + 0.35, 0, 1.5] },
  { t: c[12], pos: [-2.8, -12.5, 2.6], look: [3.4, 5.0, 5.4], cut: true, des: 0.3 },
  { t: murT - 0.1, pos: [-0.5, -7.3, 2.15], look: [0.7, -2.0, 2.0] },
  { t: c[13], pos: [MX + 0.7, -5.6, 2.3], look: [MX + 0.9, 3.2, 3.0], cut: true, des: 0.4 },
  { t: aparT - 0.15, pos: [SA.x - 0.6, -1.4, 2.6], look: [SA.x, SA.y, 3.3] },
  { t: chupT + 0.1, pos: [MX + 0.3, -3.0, 2.15], look: [MX + 0.7, 1.4, 2.0], glide: true },
  { t: c[14], pos: [RX - 1.6, -13.5, 2.6], look: [RX + 0.6, 6, 6.2], cut: true, foco: 8, des: 0.3 },
  { t: volarT - 0.2, pos: [RX - 0.9, -10.2, 2.4], look: [RX + 0.5, 5, 5.2], foco: 5, des: 0.3 },
  { t: c[15], pos: [MX - 0.4, -3.6, 2.15], look: [MX - 0.3, 0.2, 1.9], cut: true },
  { t: polv16T - 0.25, pos: [MX - 0.35, -2.5, 2.12], look: [MX - 0.3, 0.2, 1.95] },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('¡SE OYÓ A 16 KM!', 2.5, c[1] - 0.05, 72);
grande('Minneapolis · 1878', c[12] + 0.05, murT - 0.15, 66);
grande('Georgia · 2008', dosmilT - 0.15, c[15] - 0.05, 68);
tag({ text: 'El molino más grande del mundo', en: [5.2, 5, 7.0], off: [-210, 250], from: 0.15, to: fuerteT - 0.15 });
tag({ text: 'Capataz', en: () => C.punto(0, 1.95), off: [150, -150], from: c[2] + 0.1, to: har3T - 0.2 });
tag({ text: 'Un granito de harina', en: () => gGranos.localToWorld(V(0, 0, 0)), off: [-120, -330], from: granT - 0.05, to: rodT - 0.1 });
tag({ text: 'Aire', en: () => gGranos.localToWorld(V(0.13, 0, 0.1)), off: [190, -250], from: rodT, to: c[7] - 0.1 });
tag({ text: 'Sin grano', en: [SB.x, SB.y - 0.5, 2.3], off: [190, -210], from: secoT - 0.15, to: rozT + 0.2 });
tag({ text: 'Tronco', en: [FX - 0.05, 0, 0.35], off: [-40, -330], from: tronT - 0.05, to: aserT - 0.2 });
tag({ text: 'Aserrín', en: [FX + 0.5, 0, 0.5], off: [230, -380], from: aserT, to: c[11] - 0.1 });
tag({ text: 'Más superficie', en: [CUX, -0.4, 1.5], off: [0, -430], from: supT - 0.05, to: rapT - 0.25 });
tag({ text: '18 trabajadores', en: [0.2, -2.0, 2.3], off: [0, -330], from: murT + 0.25, to: c[13] - 0.1 });
tag({ text: 'Ventilación', en: [VENT.x, VENT.y - 0.3, VENT.z], off: [-150, 260], from: ventT - 0.1, to: aparT - 0.25 });
tag({ text: 'Colector de polvo', en: [SA.x, SA.y - 1.2, 3.2], off: [-200, -300], from: aparT, to: c[14] - 0.1 });

// ---------- sonidos ----------
sfx(BOOM1 - 0.02, 'riser_to', 0.5); sfx(BOOM1, 'boom', 0.85); sfx(BOOM1 + 0.1, 'thud', 0.5);
sfx(polT + 0.25, 'tap', 0.5); sfx(harT, 'puff', 0.4);
sfx(costT + 0.2, 'hiss', 0.3); sfx(prenT + 0.1, 'puff', 0.35);
sfx(rozT, 'drill', 0.35); sfx(chispaT, 'clang', 0.45);
sfx(LIT, 'puff', 0.5); sfx(ladoT, 'puff', 0.5); sfx(otroT, 'puff', 0.5);
sfx(golpeT - 0.03, 'riser_to', 0.9); sfx(golpeT, 'boom', 0.85);
sfx(instT - 0.1, 'puff', 0.8); sfx(ardeT, 'hiss', 0.35);
sfx(BOOM2, 'boom', 0.7); sfx(c[13] + 0.1, 'roll', 0.35);
sfx(volarT, 'boom', 0.7); sfx(blancaT, 'thud', 0.4);
k.destello(BOOM1, 0.55, '#fff3c4', 0.95); k.sacudir(BOOM1, 0.16, 0.9);
k.destello(golpeT, 0.7, '#ffe9a8', 1); k.sacudir(golpeT, 0.2, 0.6);
k.destello(BOOM2, 0.5, '#fff3c4', 0.9); k.sacudir(BOOM2, 0.2, 0.9);
k.destello(volarT, 0.5, '#fff3c4', 0.9); k.sacudir(volarT, 0.18, 0.8);
k.destello(instT - 0.05, 0.25, '#ffd98a', 0.35);

// ============================== línea de tiempo ==============================
const oculto = { visible: false }, m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(), p4 = new THREE.Vector3(), colP = new THREE.Color();

function calle(t, on) {
  gCalle.visible = on; if (!on) { [W1, W2].forEach(p => p.posar(oculto)); fuegos.forEach(m => { m.visible = false; }); llamasRuina.forEach(f => { f.m.visible = false; }); humoRuina.forEach(h => { h.m.visible = false; }); return; }
  const gancho = t < c[1], t0 = gancho ? BOOM1 : BOOM2, ruina = t > t0, luto = !gancho && t > murT - 0.1;
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  banderines.forEach((m, i) => { m.rotation.y = 0.35 * Math.sin(t * 3.1 + i * 0.7); m.rotation.x = 0.12 * Math.sin(t * 2.3 + i); });
  pajaros.forEach(g => { const d = g.userData, u = (t * 1.1 + d.f) % 14; g.position.set(d.x - 7 + u, d.y, d.z + 0.2 * Math.sin(t * 1.7 + d.f)); const f = 0.5 * Math.sin(t * 11 + d.f); g.children[0].rotation.y = f; g.children[1].rotation.y = -f; });
  techoMolino.visible = !ruina;
  explosion(t, t0, EXC, 7.5, fuegos);
  const vivoFuego = ruina ? back(lin(t, t0, t0 + 0.3)) * (1 + 0.9 * Math.exp(-(t - t0) * 3)) : 0;
  llamasRuina.forEach(f => llamaEn(f.m, t, f.x, f.y, 8.3, f.k * vivoFuego, f.f));
  humoRuina.forEach((h, i) => { const u = ((t - t0) * 0.16 + h.f) % 1; ver(h.m, ruina && t - t0 > 0.25 + h.f * 0.8, h.x - 1.5 * u + 0.6 * Math.sin(u * 5 + i), h.y, 9.5 + 15 * u, h.r * (0.8 + 2.2 * u), h.r * (0.8 + 2.2 * u), 0.78 * (1 - u * u)); });
  ESC.forEach((e, i) => { let dt = t - t0; const vuelo = (e.vz + Math.sqrt(e.vz * e.vz + 19.6 * (EXC.z - e.s * 0.5))) / 9.8; if (dt < 0) dt = -1; const u = Math.min(Math.max(dt, 0), vuelo);
    p4.set(EXC.x + e.vx * u, EXC.y + e.vy * u, Math.max(e.s * 0.5, EXC.z + e.vz * u - 4.9 * u * u)); q4.setFromEuler(new THREE.Euler(e.r + e.w * u, e.r * 2 + e.w * 0.7 * u, e.r)); s4.setScalar(dt < 0 ? 0.0001 : e.s);
    escombro.setMatrixAt(i, m4.compose(p4, q4, s4)); }); escombro.instanceMatrix.needsUpdate = true;
  if (gancho) {
    const susto = t > BOOM1, cerca = t > dieT - 0.1;
    W1.posar(vivo(susto ? { x: -1.0, y: -3.4, cara: 'sorpresa', brazos: mezclar(ARRIBA, OIDOS, prog(t, BOOM1 + 0.45, BOOM1 + 0.75)), aplastar: settle(t, BOOM1, 0.22), alto: hop(t, BOOM1 + 0.02, 0.3, 0.42), ladeo: cerca ? -7 : 0 }
      : { ...camina(t, -0.6, BOOM1 - 0.1, -3.5, -1.0, -3.4), cara: 'sonrisa' }, t, 0));
    W2.posar(vivo(susto ? { x: 1.5, y: 1.8, cara: 'sorpresa', brazos: ARRIBA, aplastar: settle(t, BOOM1 + 0.05, 0.2), alto: hop(t, BOOM1 + 0.06, 0.25, 0.4) }
      : { ...camina(t, -1.2, BOOM1 + 0.3, 3.2, 1.5, 1.8), cara: 'normal' }, t, 2));
    H.posar(vivo(susto ? { x: -1.9, y: 6.5, cara: 'sorpresa', brazos: ARRIBA, alto: hop(t, BOOM1 + 0.1, 0.22, 0.4) } : { x: -1.9, y: 6.5, cara: 'feliz', brazos: 'saludo' }, t, 4));
  } else {
    const d = luto ? prog(t, murT - 0.1, murT + 0.3) : 0, susto = t > BOOM2;
    const cara = luto ? 'triste' : susto ? 'sorpresa' : 'normal', brazos = luto || !susto ? 'quieto' : ARRIBA;
    W1.posar(vivo({ x: -0.7, y: -2.2, cara, brazos, sinSombrero: luto, inclina: -3 * d, alto: hop(t, BOOM2 + 0.02, 0.25, 0.4) }, t * (luto ? 0.5 : 1), 0));
    H.posar(vivo({ x: 0.35, y: -1.7, cara, brazos, sinSombrero: luto, alto: hop(t, BOOM2 + 0.06, 0.22, 0.4) }, t * (luto ? 0.5 : 1), 2));
    W2.posar(vivo({ x: 1.45, y: -2.3, cara, brazos, sinSombrero: luto, inclina: 3 * d, alto: hop(t, BOOM2 + 0.1, 0.25, 0.4) }, t * (luto ? 0.5 : 1), 4));
  }
}

function molino(t, on) {
  gMolino.visible = on; gGranos.visible = on && ((t >= c[6] && t < c[7]) || (t >= c[8] && t < c[9]));
  if (!on) { [M, C].forEach(p => p.posar(oculto)); if (t >= c[1] && t < c[12]) H.posar(oculto); [cruz, manchaQuemada, llamaCostal, chispaViaja, chispaGrande, brasaPiedra].forEach(m => { m.visible = false; });
    [...humoCostal, ...chorro.map(x => x.m), ...chispitas.map(x => x.m), ...fuegoMolino.map(x => x.m)].forEach(m => { m.visible = false; }); return; }
  const nuevo = t >= c[13] && t < c[14], final = t >= c[15]; gNuevo.visible = nuevo;
  piedraA.rotation.z = t * 3.2; piedraB.rotation.z = -t * (t > rozT && t < c[9] ? 5.2 : 3.0); poleas.forEach((p, i) => { p.rotation.x = t * (i ? -4 : 4); }); aspas.rotation.y = t * 9;

  // el barril de pólvora que NO había
  const kb = t < c[2] ? popIn(t, c[1] + 0.5, harT - 0.2, 0.3) : 0; barril.visible = kb > 0.01; barril.scale.setScalar(Math.max(kb, 0.001));
  ver(cruz, kb > 0.5, MX + 0.5, -1.4, 0.75, 0.8 * popIn(t, polT + 0.25, harT - 0.2, 0.2));

  // la harina que salta de las piedras y el polvo del aire
  const chorroOn = t >= c[4] && t < c[9];
  chorro.forEach((g, i) => { const u = (t * 1.4 + g.f) % 1, a = g.a + t * 3.2, r = 0.8 + 0.75 * u; ver(g.m, chorroOn, SA.x + r * Math.cos(a), SA.y + r * Math.sin(a), 1.05 + 0.5 * Math.sin(u * Math.PI) + (t > levT ? 1.2 * u : 0), 0.16 + 0.2 * u, 0.16 + 0.2 * u, 0.9 * (1 - u)); });
  let nivel = t < c[4] ? 0.06 : t < c[5] ? lerp(0.06, 0.28, prog(t, levT - 0.6, c[5])) : t < c[9] ? lerp(0.28, 1, prog(t, c[5], flotaT + 0.6)) : t < c[10] ? 1 : nuevo ? 0.3 : final ? 0.32 : 0;
  const arde = t >= todoT - 0.1 && t < c[10], chupa = nuevo && t > chupT - 0.5, cuenta = Math.floor(NP * nivel);
  for (let i = 0; i < NP; i++) {
    const p = POL[i]; let x = p.x + 0.25 * Math.sin(t * 0.5 * p.v + p.f), y = p.y + 0.2 * Math.cos(t * 0.4 * p.v + p.f * 2), z = p.z + 0.18 * Math.sin(t * 0.7 * p.v + p.f * 3);
    if (chupa) { const u = (((t - chupT + 0.5) * 0.55 + p.f / 9) % 1), e = u * u; x = lerp(x, SA.x, e); y = lerp(y, SA.y, e); z = lerp(z, 3.0, e); }
    if (final) { const u = clamp01((t - aire16T) / 0.9), a = p.f * 0.7; x = MX - 0.05 + (0.25 + 1.5 * u) * Math.cos(a) * (p.v - 0.4); y = -0.3 - 1.4 * u * p.v; z = 1.9 + (0.2 + 0.9 * u) * Math.sin(a * 1.7) * (p.v - 0.3); }
    pPos[i * 3] = x; pPos[i * 3 + 1] = i < cuenta ? y : -999; pPos[i * 3 + 2] = z;
    const q = arde ? clamp01((t - todoT - Math.abs(p.x - SB.x) * 0.07) / 0.25) : 0; colP.setRGB(lerp(1, 3.0, q), lerp(1, 1.3, q), lerp(0.96, 0.15, q));
    pCol[i * 3] = colP.r; pCol[i * 3 + 1] = colP.g; pCol[i * 3 + 2] = colP.b;
  }
  polvoGeo.attributes.position.needsUpdate = true; polvoGeo.attributes.color.needsUpdate = true; polvo.material.size = arde ? 0.2 : final ? 0.14 : 0.11;
  fuegoMolino.forEach(f => llamaEn(f.m, t, f.x, f.y, 0.1, arde ? f.k * popIn(t, todoT + 0.2 + f.d + Math.abs(f.x - SB.x) * 0.03, c[10] + 1, 0.3) : 0, f.f));

  // el costal quieto que no prende
  const prueba = t >= c[3] - 0.2 && t < c[4];
  manchaQuemada.material.opacity = 0.55;
  // los granitos de cerca
  if (gGranos.visible) {
    const cadena = t >= c[8]; gGranos.position.set(cadena ? SB.x + 0.1 : MX - 2.6, cadena ? 3.0 : -1.9, cadena ? 1.5 : 1.95);
    const prende = [LIT, ladoT, otroT, otroT + 0.12, otroT + 0.2, otroT + 0.26, otroT + 0.3, otroT + 0.33, otroT + 0.36];
    GRANOS.forEach((g, i) => {
      const quemado = cadena && t > prende[i]; g.m.material = quemado ? g.brasa : g.blanco;
      g.m.position.set(g.x + 0.012 * Math.sin(t * 1.3 + i), g.y, g.z + 0.014 * Math.sin(t * 1.1 + i * 2));
      const ka = !cadena && t > rodT - 0.05 ? back(lin(t, rodT - 0.05 + i * 0.03, rodT + 0.25 + i * 0.03)) : cadena && !quemado ? 0.85 : 0;
      ver(g.aro, ka > 0.01, g.m.position.x, g.m.position.y - 0.02, g.m.position.z, g.r * 3.6 * ka * (1 + 0.06 * Math.sin(t * 5 + i))); g.aro.material.rotation = t * 0.8 + i;
      llamaEn(g.llama, t, g.m.position.x, g.m.position.y - 0.03, g.m.position.z - g.r * 0.4, quemado ? g.r * 4.2 * back(lin(t, prende[i], prende[i] + 0.2)) : 0, i);
    });
    const uv = lin(t, c[8] + 0.25, LIT); ver(chispaViaja, cadena && t < LIT + 0.05, gGranos.position.x + lerp(-0.75, 0, uv), gGranos.position.y - 0.05, gGranos.position.z + lerp(0.35, 0, uv) + 0.12 * Math.sin(uv * Math.PI), 0.16); chispaViaja.material.rotation = t * 9;
  } else chispaViaja.visible = false;

  // las piedras en seco: brasa en el borde y la chispa
  const roce = t > rozT - 0.05 && t < c[8];
  ver(brasaPiedra, roce, SB.x + 0.1, SB.y - 0.82, 1.02, 0.35 + 0.12 * Math.sin(t * 40), 0.2, 0.95);
  chispitas.forEach((s, i) => { const u = (t - chispaT - (i % 3) * 0.02) / 0.5; ver(s.m, u > 0 && u < 1, SB.x + 0.1 + Math.cos(s.a) * s.v * 0.5 * u, SB.y - 0.85 - 0.4 * u, 1.05 + Math.sin(s.a) * s.v * 0.35 * u + 0.3 * u - 1.2 * u * u, 0.09 * (1 - u) + 0.03); });
  ver(chispaGrande, t > chispaT - 0.02 && t < c[8], SB.x + 0.1, SB.y - 0.9, 1.25, 0.75 * popIn(t, chispaT, c[8], 0.18)); chispaGrande.material.rotation = 0.3 * Math.sin(t * 7);

  // ---- personajes ----
  if (final) {
    const sopla = prog(t, aire16T - 0.25, aire16T + 0.1);
    M.posar(vivo({ x: MX - 0.3, y: 0.2, cara: t > polv16T + 0.35 ? 'serio' : 'normal', brazos: mezclar(POSES.quieto, SOPLA, prog(t, c[15] + 0.05, c[15] + 0.4)), inclina: 5 * sopla * (1 - prog(t, aire16T + 0.5, aire16T + 0.9)) }, t, 1));
    C.posar(vivo({ x: MX + 1.15, y: 2.0, cara: 'sorpresa', brazos: TAPA }, t, 3)); H.posar(oculto);
    ver(chispaGrande, t > polv16T + 0.2, MX + 0.3, -1.3, 2.32, 0.42 * popIn(t, polv16T + 0.2, END + 1, 0.2)); chispaGrande.material.rotation = t * 3;
    pan.visible = false; llamaCostal.visible = manchaQuemada.visible = false; humoCostal.forEach(m => { m.visible = false; }); return;
  }
  if (nuevo) {
    M.posar(vivo({ x: MX + 0.7, y: 1.4, cara: t > aparT ? 'feliz' : 'sonrisa', brazos: t > chupT ? 'saludo' : mezclar(POSES.quieto, POSES.senala, prog(t, aparT - 0.2, aparT + 0.1)), alto: hop(t, chupT + 0.1, 0.14) }, t, 1));
    H.posar(vivo({ ...camina(t, c[13] - 0.3, c[14] + 0.4, MX - 5.5, MX - 2.2, 4.2), cara: 'sonrisa' }, t, 2)); C.posar(vivo({ x: MX - 2.6, y: 0.6, cara: 'sonrisa', brazos: 'jarras' }, t, 3));
    pan.visible = false; llamaCostal.visible = manchaQuemada.visible = false; humoCostal.forEach(m => { m.visible = false; }); return;
  }
  const pasmo = t > golpeT - 0.9 && t < c[10], tose = t > c[5] && !pasmo;
  // el molinero: junto a la pila de costales
  const acerca = prueba ? prog(t, costT - 0.25, costT + 0.1) * (1 - prog(t, prenT + 0.1, prenT + 0.4)) : 0;
  const brM = pasmo ? ARRIBA : t < c[2] ? mezclar(POSES.quieto, POSES.senala, prog(t, harT - 0.15, harT + 0.15)) : t < c[3] ? 'quieto' : prueba ? mezclar(mezclar(POSES.quieto, ACERCA, acerca), ENCOGE, prog(t, prenT + 0.25, prenT + 0.55)) : tose ? mezclar(POSES.quieto, TAPA, 0.5 + 0.5 * Math.sin(t * 5)) : 'quieto';
  M.posar(vivo({ x: MX - 2.35, y: 2.2, cara: pasmo ? 'sorpresa' : t < c[2] ? 'sonrisa' : t < c[3] ? 'serio' : prueba ? (t > prenT ? 'neutro' : 'normal') : tose ? 'triste' : 'normal', brazos: brM, alto: pasmo ? hop(t, golpeT - 0.85, 0.2) : hop(t, harT - 0.05, 0.1) }, t, 1));
  // el capataz: se ríe
  const rie = t > rieT - 0.1 && t < c[3];
  const manoPan = mezclar(POSES.jarras, POSES.saludo, prog(t, panT - 0.55, panT - 0.25));
  C.posar(vivo({ x: MX + 1.35, y: 1.7, cara: pasmo ? 'sorpresa' : rie ? 'feliz' : t < c[2] ? 'canchero' : t < c[4] ? 'canchero' : 'serio', brazos: pasmo ? ARRIBA : rie ? manoPan : t < c[2] ? 'jarras' : 'jarras',
    alto: rie ? 0.07 * Math.abs(Math.sin(t * 13)) : pasmo ? hop(t, golpeT - 0.8, 0.2) : 0, ladeo: rie ? 6 * Math.sin(t * 13) : 0, inclina: rie ? -4 : 0 }, rie ? t * 0.3 : t, 3));
  const kp = rie ? popIn(t, panT - 0.3, c[3] - 0.05, 0.25) : 0; pan.visible = kp > 0.01;
  if (pan.visible) { const h = manoMundo(C, manoPan); pan.position.set(h.x, h.y - 0.05, h.z + 0.3 + 0.03 * Math.sin(t * 6)); pan.scale.set(0.34 * kp, 0.17 * kp, 0.17 * kp); }
  // el ayudante: pasa por el fondo, y después tose
  if (t < c[5]) H.posar(vivo({ ...camina(t, c[1] - 0.5, c[5], MX + 6.5, MX - 1.5, 5.2), cara: 'normal' }, t, 2));
  else H.posar(vivo({ x: MX + 0.5, y: -0.4, cara: pasmo ? 'sorpresa' : 'triste', brazos: pasmo ? ARRIBA : mezclar(TAPA, POSES.saludo, 0.5 + 0.5 * Math.sin(t * 7)), alto: pasmo ? hop(t, golpeT - 0.75, 0.2) : 0.04 * Math.abs(Math.sin(t * 6.5)), inclina: pasmo ? 0 : 5 }, t, 2));
  // la llama contra el costal: tiembla, tizna un poco y se apaga
  const hm = prueba ? manoMundo(M, mezclar(POSES.quieto, ACERCA, acerca)) : null, kl = prueba ? popIn(t, costT - 0.1, prenT + 0.15, 0.2) : 0;
  if (hm) llamaEn(llamaCostal, t, hm.x + 0.12, hm.y - 0.06, hm.z + 0.02, 0.42 * kl, 2); else llamaCostal.visible = false;
  ver(manchaQuemada, t > costT + 0.5 && t < c[9], PILA.x - 0.42, PILA.y - 0.36, 0.95, 0.3 * prog(t, costT + 0.5, prenT), 0.22 * prog(t, costT + 0.5, prenT), 0.55);
  humoCostal.forEach((m, i) => { const u = (t - prenT - 0.1 - i * 0.09) / 0.9; ver(m, u > 0 && u < 1, PILA.x - 0.55 + 0.1 * Math.sin(u * 5 + i), PILA.y - 0.5, 1.5 + 0.9 * u, 0.18 + 0.4 * u, 0.18 + 0.4 * u, 0.7 * (1 - u)); });
}

function fogon(t, on) {
  gFogon.visible = on; if (!on) { [llamaTronco, ...llamaAserrin, ...humoTronco, ...aserrinVuela.map(x => x.m), ...llamasCubo.map(x => x.m), ...aireCubo.map(x => x.m)].forEach(m => { m.visible = false; }); return; }
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  // el tronco grueso: una llamita que no agarra
  const kt = t < tardaT + 0.25 ? 0.32 * (0.7 + 0.3 * Math.sin(t * 9)) * (1 - prog(t, tardaT - 0.1, tardaT + 0.25)) : 0;
  llamaEn(llamaTronco, t, FX - 0.15, -0.12, 0.33, kt, 1);
  humoTronco.forEach((m, i) => { const u = (t - tardaT - 0.15 - i * 0.12) / 1.0; ver(m, u > 0 && u < 1, FX - 0.15 + 0.1 * Math.sin(u * 4 + i), -0.12, 0.5 + 0.8 * u, 0.16 + 0.35 * u, 0.16 + 0.35 * u, 0.7 * (1 - u)); });
  // el aserrín: vuela de la mano al fogón y prende de una
  const tira = aserT + 0.05, cae = instT - 0.12;
  aserrinVuela.forEach((a, i) => { const u = (t - tira - a.d) / (cae - tira); ver(a.m, u > 0 && u < 1, lerp(FX + 0.85, FX + 0.1, u) + a.dx * u, -0.15, lerp(1.25, 0.3, u) + (0.9 + a.dz) * Math.sin(u * Math.PI) * 0.6, 0.07 + 0.03 * (i % 3)); });
  const ka = t > cae ? back(lin(t, cae, cae + 0.22)) * (1.0 + 0.15 * Math.exp(-(t - cae) * 2.5)) : 0;
  llamaAserrin.forEach((m, i) => llamaEn(m, t, FX + (i - 1) * 0.34, -0.1 - i * 0.02, 0.12, ka * [1.15, 1.7, 1.2][i], i * 2));
  M.posar(vivo(t < c[11] ? { x: FX + 1.45, y: 0.5, cara: t > cae ? 'sorpresa' : t > tardaT ? 'neutro' : 'normal', brazos: t > cae ? ARRIBA : mezclar(POSES.jarras, SENALA_IZQ, prog(t, aserT - 0.1, aserT + 0.12)),
    alto: hop(t, cae + 0.03, 0.22), inclina: t > cae ? 6 : -4 * prog(t, aserT - 0.1, aserT + 0.1) }
    : { x: CUX + 1.3, y: 1.5, cara: t > rapT + 0.1 ? 'sorpresa' : 'normal', brazos: t > rapT + 0.1 ? ARRIBA : mezclar(POSES.quieto, SENALA_IZQ, 0.5 + 0.5 * Math.sin(t * 4)), alto: hop(t, rapT + 0.1, 0.2) }, t, 1));
  // el cubo que se parte: 1 -> 8 -> 64 pedacitos, cada vez con más caras al aire
  const e1 = t < c[11] ? 0 : back(lin(t, finoT - 0.05, finoT + 0.3)) * 0.13, e2 = back(lin(t, supT - 0.1, supT + 0.3)) * 0.085, gira = t * 0.5, quema = t > rapT;
  for (let i = 0; i < NC; i++) { const a = i % 4, b = (i >> 2) % 4, d = i >> 4, f = v => (v - 1.5) * LADO + (v < 2 ? -1 : 1) * e1 + (v - 1.5) * e2;
    p4.set(f(a), f(b), f(d)).applyAxisAngle(new THREE.Vector3(0, 0, 1), gira); p4.x += CUX; p4.z += 1.5 + 0.03 * Math.sin(t * 2); q4.setFromAxisAngle(new THREE.Vector3(0, 0, 1), gira); s4.setScalar(quema ? 1 - 0.35 * prog(t, rapT, c[12]) : 1);
    cubitos.setMatrixAt(i, m4.compose(p4, q4, s4)); }
  cubitos.instanceMatrix.needsUpdate = true;
  aireCubo.forEach((a, i) => { const u = (t * 0.8 + a.f) % 1; ver(a.m, t > aire12T - 0.15 && !quema, CUX + a.x * (1.5 - u), -0.1, 1.5 + a.z * (1.5 - u), 0.1 + 0.08 * u, 0.1 + 0.08 * u, 0.75 * Math.sin(u * Math.PI)); });
  llamasCubo.forEach(l => { cubitos.getMatrixAt(l.i, m4); p4.setFromMatrixPosition(m4); llamaEn(l.m, t, p4.x, p4.y - 0.12, p4.z, quema ? 0.36 * popIn(t, rapT + l.d, c[12] + 1, 0.2) : 0, l.f); });
}

function refineria(t, on) {
  gRefi.visible = on; if (!on) { R.posar(oculto); [...nubeAzucar.map(x => x.m), ...fuegosRefi, ...llamasRefi.map(x => x.m)].forEach(m => { m.visible = false; }); return; }
  const kn = prog(t, nubeT - 0.35, volarT), bum = t > volarT;
  nubeAzucar.forEach((n, i) => { const r = n.r * kn; ver(n.m, kn > 0.02 && t < volarT + 0.15, RXC.x + Math.cos(n.a + t * 0.3) * (1.5 + n.r) * kn, RXC.y - 1.6 - 0.2 * i % 2, 1.2 + n.h * kn + 0.2 * Math.sin(t * 2 + n.f), r * 1.7, r * 1.7, 0.85); });
  explosion(t, volarT, RXC, 8.5, fuegosRefi, 2);
  llamasRefi.forEach(f => llamaEn(f.m, t, f.x, 7.4, 0.1, bum ? f.k * popIn(t, volarT + 0.2, END + 9, 0.3) : 0, f.f));
  R.posar(vivo({ x: RX - 1.0, y: -6.4, cara: bum ? 'sorpresa' : t > nubeT ? 'neutro' : 'normal', brazos: bum ? ARRIBA : 'quieto', alto: hop(t, volarT + 0.03, 0.3), aplastar: settle(t, volarT, 0.2) }, t, 5));
}

k.run(t => {
  const x = camera.position.x;
  calle(t, Math.abs(x) < 30); molino(t, Math.abs(x - MX) < 30); fogon(t, Math.abs(x - FX) < 30); refineria(t, Math.abs(x - RX) < 30);
  if (Math.abs(x - RX) < 30) { H.posar(oculto); W1.posar(oculto); W2.posar(oculto); M.posar(oculto); C.posar(oculto); }
  if (Math.abs(x - FX) < 30) { H.posar(oculto); C.posar(oculto); }
});
