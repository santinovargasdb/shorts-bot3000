// Episodio: Dagen H (Suecia pasa a manejar por la derecha, 3-sep-1967). Siete decorados lado a lado en x:
// CALLE (0), RELOJ (40), URNA + DESPACHO (80), CAMPAÑA (120), CARTELES (160), COLECTIVO (200), RUTA (240).
// Tiempos de out/dagenh/timing.json.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, lamp } from '/lib/decor.js';

const k = await setup('dagenh', { sky: [[0, '#4a5aa8'], [0.5, '#c58fb0'], [1, '#f6c08a']] });
const { scene, c, at, END, sfx, tag, BIG, plane, sign, glyph, glyphAt, wheel } = k;
const CA = 0, RL = 40, UR = 80, CP = 120, SG = 160, BS = 200, RT = 240;

// ---------- tiempos ----------
const yT = at('y', c[7]);                                           // arranca la voz del impacto
const diezT = at('diez', c[6]), puntoT = at('punto', c[7]);
const ochoT = at('ocho', c[2]), vecT = at('vecinos', c[3]), apT = at('aprobo', c[3]);
const cancT = at('canciones', c[4]), afT = at('afiches', c[4]), ropaT = at('ropa', c[4]);
const milesT = at('miles', c[5]), operT = at('operarios', c[5]);
const frenT = at('frenan', c[6]), carrT = at('carril', c[6]);
const equivT = at('equivocado', c[8]), milT = at('mil', c[8]), nuevT = at('nuevos', c[8]);
const menosT = at('menos', c[9]), prudT = at('prudencia', c[9]), normT = at('normalidad', c[10]);
const choqT = at('chocaba', c[1]);
const SWAP0 = c[6] + 2.5, SWAP1 = SWAP0 + 1.0;                      // los autos cambian de carril
const STOP_T = c[6] + 2.05;

// ---------- helpers ----------
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const Pz = (toon, o, t, kk) => {
  toon.root.visible = true;
  if (o.handL === undefined && !o.walk) { o.handL = talk(t, o.x, o.z || 0, -1, kk); o.wL = 0.85; }
  if (o.handR === undefined && !o.walk) { o.handR = talk(t, o.x, o.z || 0, 1, kk + 1); o.wR = 0.85; }
  toon.pose(alive({ blink: blinkAt(t, 0.4 + kk * 0.7), ...o }, t, kk));
};
const baseM = col => new THREE.MeshBasicMaterial({ color: col });
const smooth = u => { u = Math.min(Math.max(u, 0), 1); return u * u * (3 - 2 * u); };
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };

// =====================================================================================
// CALLE de Estocolmo (también sirve de base para RUTA, CARTELES y COLECTIVO)
// =====================================================================================
const WALLS = [['#f3e2bd', '#3f6ea8'], ['#e9c3a8', '#4f8f6b'], ['#f6d38a', '#a8504a'], ['#cfe0ee', '#3f6ea8'], ['#e3cfe6', '#4f8f6b'], ['#f1dcb4', '#a8504a']];
function street(X, { trees = false, seed = 0, lamps = [-2.6, 3.0] } = {}) {
  surface(scene, tex.cobble({ base: '#b9b3a6', line: '#968f80' }, 15, 10), 44, 30, X, 0, 0, true);
  plane(scene, 0x565c6b, 44, 4.4, X, 0.012, 0.4, true);
  for (let i = -11; i < 11; i++) plane(scene, 0xf2efe4, 0.9, 0.07, X + i * 2, 0.02, 0.4, true);
  block(scene, 0xcfc8b8, X - 22, X + 22, 0, 0.14, -1.8, -2.1, 0.01); block(scene, 0xcfc8b8, X - 22, X + 22, 0, 0.14, 2.6, 2.9, 0.01);
  for (let i = 0; i < 10; i++) { const x0 = -11 + i * 2.3, w = WALLS[(i + seed) % 6]; facade(scene, X + x0, X + x0 + 2.3, 2.3 + ((i + seed) % 3) * 0.15, -4.0, { wall: w[0], shutter: w[1], awning: (i + seed) % 2 ? '#c8443a' : '#3f8f6b', seed: 30 + i + seed }); }
  { const sun = new THREE.Mesh(new THREE.CircleGeometry(1.3, 30), new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.9 })); sun.position.set(X + 4.5, 2.6, -14); scene.add(sun); }
  lamps.forEach(dx => lamp(scene, X + dx, -2.5));
  k.cloud(X - 3.5, 6.5, -12, 1.2); k.cloud(X + 3.2, 7.4, -12, 1); k.birds([[X, 6.2, 0], [X, 7.0, 6]], -10);
  if (trees) { k.tree(X - 4.2, -3.1, { h: 2.0, leaf: 0x5fae4d }); k.tree(X + 5.3, -3.0, { h: 1.9, leaf: 0x6dbb58 }); }
}
street(CA); street(RT, { trees: true, seed: 2 }); street(SG, { seed: 4, lamps: [-6, 6.5] }); street(BS, { seed: 1, lamps: [-5, 6.5] });
block(scene, 0xcfc8b8, BS - 22, BS + 22, 0.14, 0.2, 2.1, 3.1, 0.01);                // vereda con escalón: parada de colectivos

// ---------- autos ----------
const CAR_COL = [0xd9572f, 0x3b82c4, 0xe0b040, 0x5fae4d, 0x9a5fc4, 0xd9d4c8];
const SHIRTS = [0x8a6bbf, 0xc8553d, 0x2f6b4f, 0x3b82c4, 0xe0a030, 0xb5654a];
function makeCar(col, i) {
  const g = new THREE.Group(); scene.add(g);
  block(g, col, -0.85, 0.85, 0.18, 0.58, -0.4, 0.4, 0.02); block(g, col, 0.3, 0.85, 0.58, 0.7, -0.4, 0.4, 0.02); block(g, col, -0.85, -0.45, 0.58, 0.72, -0.4, 0.4, 0.02);
  block(g, 0x6a3b2a, -0.52, -0.42, 0.58, 1.0, -0.3, 0.3, 0.014); block(g, 0xdfe3ea, 0.85, 0.93, 0.2, 0.36, -0.36, 0.36, 0.012); block(g, 0xdfe3ea, -0.93, -0.85, 0.2, 0.36, -0.36, 0.36, 0.012);
  block(g, 0xcfeaf7, 0.3, 0.35, 0.58, 0.86, -0.4, 0.4, 0.012); block(g, 0x23262d, 0.35, 0.55, 0.58, 0.72, -0.38, 0.38, 0.01);
  const sw = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.035, 18), flat(0x23262d)), 0.01); sw.rotation.z = 0.93; sw.position.set(0.14, 0.9, -0.13); g.add(sw);
  const wheels = [];
  for (const s of [1, -1]) {
    plane(g, 0xffffff, 1.4, 0.05, 0.0, 0.42, s * 0.405).rotation.y = s > 0 ? 0 : PI;
    const lamp1 = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), baseM(0xfff1a8)); lamp1.position.set(0.7, 0.46, s * 0.406); lamp1.rotation.y = s > 0 ? 0 : PI; g.add(lamp1);
    for (const x of [-0.52, 0.52]) { const w = wheel(g, x, 0.2, s * 0.41, 0.2); if (s < 0) w.rotation.y = PI; wheels.push(w); }
  }
  const driver = makeToon({ shirt: SHIRTS[i], hair: [0x2b2118, 0x6b4a2a, 0x23262d, 0xc98a3a][i % 4], hat: i % 3 === 1 ? { type: 'fedora', color: 0x3a3f4d, band: 0x8f2433 } : null, mustache: i % 2 === 0, detail: ['collar', 'buttons'] });
  scene.add(driver.root);
  return { g, wheels, driver, head: V(0, 0, 0), vis: false };
}
const cars = CAR_COL.map(makeCar);
const hero = cars[0];
function placeCar(car, x, z, yaw, spin) {
  car.g.visible = true; car.vis = true; car.g.position.set(x, 0.012 * Math.sin(spin * 9), z); car.g.rotation.set(0, yaw, 0); car.g.updateMatrixWorld();
  car.wheels.forEach(w => { w.rotation.z = -spin; });
}
function hideCar(car) { car.g.visible = false; car.vis = false; car.driver.root.visible = false; }
/** Pone al conductor en su asiento (a la izquierda), con las manos en el volante, mirando a 3/4 hacia cámara. */
function seat(car, t, kk, o = {}) {
  const g = car.g, hh = Math.atan2(Math.sin(PI / 2 + g.rotation.y), Math.cos(PI / 2 + g.rotation.y));
  g.localToWorld(tmp.set(-0.1, 0.0, -0.13));
  const hl = g.localToWorld(V(0.1, 0.93, -0.3)), hr = g.localToWorld(V(0.1, 0.93, 0.04));
  Pz(car.driver, { x: tmp.x, y: g.position.y, z: tmp.z, face: hh * 0.5, crouch: 0.45, handL: hl, wL: 1, handR: hr, wR: 1, look: V(tmp.x + 0.4, 1.35, 9), squash: breathe(t, kk), ...o }, t, kk);
  car.driver.head.getWorldPosition(car.head);
}
const wrapX = (x, X) => ((((x - X) + 5.5) % 11) + 11) % 11 - 5.5 + X;
// rejilla de autos: los que van hacia +x (P) y hacia -x (N) se alternan cada 1,8 m, así no se pisan al cruzarse
const GRID = { 2: [-2.4, 1], 4: [1.2, 1], 1: [-4.2, -1], 3: [-0.6, -1], 5: [3.0, -1] };
const LANE_L = d => d > 0 ? -0.9 : 0.9, LANE_R = d => d > 0 ? 0.9 : -0.9;       // izquierda (antes) y derecha (después)
const base = d => d > 0 ? 0 : PI;
const bumps = k.puffs(5), bumps2 = k.puffs(5);

function driveTo(t, X) {                                                   // modo: todos por la derecha, andando
  [2, 3, 4, 5, 1].forEach(i => {
    const [x0, d] = GRID[i], t0 = X === CA && t > c[11] ? c[11] : (t > yT ? yT : 0);
    placeCar(cars[i], wrapX(X + x0 + d * 3.0 * (t - t0), X), LANE_R(d), base(d), (t - t0) * 12);
    seat(cars[i], t, i, moodAt(t, [[0, 'happy']]));
  });
}
function poseCars(t) {
  cars.forEach(hideCar);
  const hx = 0.15 * Math.sin(t * 1.4);
  if (t < c[1]) {                                                          // caos: todos cruzan de carril a la vez
    const u = Math.min(Math.max((t - 1.0) / 3.5, 0), 1), a = -Math.cos(PI * u), du = PI * Math.sin(PI * u) / 3.5, mv = Math.max(t - 0.8, 0);
    placeCar(hero, hx - 0.05, 1.9, -0.55 + 0.22 * Math.sin(t * 2.3), t * 3);
    seat(hero, t, 0, moodAt(t, [[0, 'worried'], [1.5, 'surprised'], [3.2, 'worried']]));
    const CH = { 2: [0.8, 1], 4: [-3.4, 1], 1: [-5.4, -1], 3: [-1.05, -1], 5: [-7.2, -1] };
    [2, 4, 1, 3, 5].forEach(i => {
      const [x0, d] = CH[i], dz = d * 0.9 * du, vx = t > 0.8 ? 3.0 : 0.3;
      placeCar(cars[i], wrapX(x0 + 3.0 * mv, 0), d * 0.9 * a, -Math.atan2(dz, vx), t * 12);
      seat(cars[i], t, i, moodAt(t, [[0, 'worried'], [2.0 + 0.2 * i, 'surprised']]));
    });
  } else if (t < c[2]) {                                                   // de frente: frenan a tiempo (sin choque)
    const u = smooth((t - c[1] + 0.1) / 1.5), bounce = 0.035 * Math.exp(-5 * Math.max(t - c[1] - 1.5, 0)) * Math.cos(30 * Math.max(t - c[1] - 1.5, 0)) * (t > c[1] + 1.5 ? 1 : 0);
    placeCar(hero, lerp(-3.4, -1.0, u) + bounce, 0.3, 0, (t - c[1]) * 8 * (1 - u) + 1);
    placeCar(cars[1], lerp(3.4, 1.0, u) - bounce, 0.3, PI, (t - c[1]) * 8 * (1 - u) + 1);
    seat(hero, t, 0, moodAt(t, [[0, 'worried'], [c[1] + 0.9, 'surprised'], [c[1] + 1.9, 'angry']]));
    seat(cars[1], t, 1, moodAt(t, [[0, 'worried'], [c[1] + 1.0, 'surprised'], [c[1] + 2.0, 'angry']]));
    bumps(t, c[1] + 1.4, -1.0, 0.7, -1, 0.1); bumps2(t, c[1] + 1.5, 1.0, 0.7, 1, 0.1);
  } else if (t >= c[3] + 1.9 && t < c[4]) {                                // los vecinos ya iban por la derecha
    [[2, -3.4], [3, 3.4], [4, -5.2]].forEach(([i, x0]) => { const d = GRID[i][1], tt = t - (c[3] + 1.9); placeCar(cars[i], x0 + d * 1.7 * tt, LANE_R(d), base(d), tt * 7); seat(cars[i], t, i, moodAt(t, [[0, 'neutral']])); });
  } else if (t >= c[6] + 1.3 && t < c[7]) {                                // frenan, cambian de carril
    const dt = Math.max(STOP_T - t, 0), s = smooth((t - SWAP0) / (SWAP1 - SWAP0)), turn = 0.5 * Math.sin(PI * s);
    placeCar(hero, hx - 0.05, 1.9, -0.4, t * 2);
    seat(hero, t, 0, moodAt(t, [[0, 'worried'], [SWAP0 - 0.5, 'surprised']]));
    [2, 4, 1, 3, 5].forEach(i => {
      const [x0, d] = GRID[i];
      placeCar(cars[i], x0 - d * 1.8 * dt * dt, lerp(LANE_L(d), LANE_R(d), s), base(d) - turn, dt > 0 ? (STOP_T - t) * 6 : 0);
      seat(cars[i], t, i, moodAt(t, [[0, 'worried'], [SWAP0, 'surprised']]));
    });
  } else if (t >= c[7] + 1.3 && t < c[8]) {                                // todo el país arranca por la derecha
    placeCar(hero, hx - 0.05, 1.9, -0.45, t * 3); seat(hero, t, 0, moodAt(t, [[0, 'happy']]));
    driveTo(t, CA);
  } else if (t >= c[11]) {                                                 // cierre: la calle fluye por la derecha
    placeCar(hero, hx - 0.05, 1.9, -0.5 + 0.12 * Math.sin(t * 1.1), t * 3); seat(hero, t, 0, moodAt(t, [[0, 'happy']]));
    driveTo(t, CA);
  } else if (t >= c[9] && t < c[11]) {                                     // días después: tranquilos y atentos
    const cal = t < c[10] ? 1.5 : 3.0, tt = t - c[9];
    placeCar(hero, RT + hx - 0.2, 0.9, 0, tt * cal * 4);
    seat(hero, t, 0, { ...moodAt(t, [[c[9], 'worried'], [c[10] - 0.3, 'neutral'], [c[10] + 0.4, 'happy']]), face: 0.75 });
    [[2, 1, 2.9, 0.3], [4, 1, -3.1, -0.1], [3, -1, 3.0, 0], [5, -1, 8.5, 0]].forEach(([i, d, x0, dv]) => {
      const x = d > 0 ? RT - 0.2 + x0 + dv * tt : wrapX(RT + x0 - cal * tt * 1.6, RT);
      placeCar(cars[i], x, LANE_R(d), base(d), tt * cal * 4);
      seat(cars[i], t, i, moodAt(t, [[0, 'worried'], [c[10], 'happy']]));
    });
  }
  // en los primeros planos del conductor, el resto del tránsito se va (si no, sus caras quedan cortadas por el borde)
  const quiet = (t >= c[7] + 2.4 && t < c[7] + 3.3) || (t >= c[11] && t < c[11] + 1.85) || t >= c[11] + 2.9 || (t >= c[9] + 1.4 && t < c[9] + 4.3) || (t >= prudT - 0.3 && t < c[10] + 1.5);
  if (quiet) cars.slice(1).forEach(hideCar);
  if (t >= c[11] && t < c[11] + 1.85) {                                    // como el cuadro 0: dos autos atrás que se van
    const m = Math.max(t - c[11] - 0.3, 0);
    placeCar(cars[3], -1.05 - 3.0 * m, -0.9, PI, t * 12); seat(cars[3], t, 3, moodAt(t, [[0, 'happy']]));
    placeCar(cars[2], 0.8 + 3.0 * m, 0.9, 0, t * 12); seat(cars[2], t, 2, moodAt(t, [[0, 'happy']]));
  }
}

// =====================================================================================
// RELOJ (x = 40): estación, reloj de pared y policía
// =====================================================================================
plane(scene, 0xe8d6ae, 44, 9, RL, 4.5, -2.4); plane(scene, 0x8b6a45, 44, 0.9, RL, 0.45, -2.39); plane(scene, INK, 44, 0.06, RL, 0.92, -2.38);
surface(scene, tex.tiles({ base: '#9aa3b0', line: '#6c7682', n: 3 }, 14, 10), 44, 30, RL, 0.001, 0, true);
const clock = new THREE.Group(); clock.position.set(RL, 1.95, -2.3); scene.add(clock);
{ const ring = new THREE.Mesh(new THREE.CircleGeometry(1.05, 40), INK); clock.add(ring);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.97, 40), baseM(0xfff7e0)); face.position.z = 0.01; clock.add(face);
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, m = new THREE.Mesh(new THREE.PlaneGeometry(0.07, i % 3 === 0 ? 0.24 : 0.14), INK); m.position.set(Math.sin(a) * 0.8, Math.cos(a) * 0.8, 0.02); m.rotation.z = -a; clock.add(m); } }
const minH = new THREE.Group(), hourH = new THREE.Group(); minH.position.z = 0.04; hourH.position.z = 0.03; clock.add(minH, hourH);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.72), INK); m.position.y = 0.3; minH.add(m); const h = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.5), INK); h.position.y = 0.2; hourH.add(h);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), baseM(0xd63c3c)); dot.position.z = 0.05; clock.add(dot); }
const cop = makeToon({ shirt: 0x2f4a8a, hair: 0x1b2440, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['buttons', 'badge', 'belt'] }); scene.add(cop.root);
const whistle = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 10), flat(0xffd23a)), 0.01); scene.add(whistle);
const bench = new THREE.Group(); scene.add(bench); block(bench, 0x7a4b2a, RL + 2.6, RL + 4.2, 0.3, 0.38, -0.8, -1.4, 0.014); block(bench, 0x5a3a1f, RL + 2.7, RL + 2.8, 0, 0.3, -0.9, -1.3, 0.01); block(bench, 0x5a3a1f, RL + 4.0, RL + 4.1, 0, 0.3, -0.9, -1.3, 0.01);
{ const notice = sign('SOLO TRÁNSITO ESENCIAL', 1.3, 0.7, { bg: '#fff6c8' }); notice.position.set(RL - 3.0, 1.5, -2.35); scene.add(notice); }
function poseClock(t) {
  const m4 = t < c[7] ? lerp(262, 300, smooth((t - c[6]) / 0.8)) : 300 + 60 * smooth((t - c[7] - 0.2) / (yT - c[7] - 0.2 + 0.1));
  const h = t < c[7] ? 145 : lerp(145, 150, smooth((t - c[7]) / 1.0));
  minH.rotation.z = -m4 * PI / 180; hourH.rotation.z = -h * PI / 180;
  const clockOn = (t >= c[6] && t < c[6] + 1.35) || (t >= c[7] && t < c[7] + 1.2);
  const cx = RL - 1.2, blow = win(t, c[7] + 0.5, c[7] + 1.0, 0.1) + win(t, c[6] + 0.3, c[6] + 0.7, 0.1);
  if (!clockOn) { cop.root.visible = false; whistle.visible = false; return; }
  Pz(cop, { x: cx, z: 0.3, face: 0.45, squash: breathe(t, 3), y: hop(t, c[6] + 0.1, 0.1), look: V(cx + 0.5, 1.4, 9), handR: V(cx + 0.35, 1.62, 0.45), wR: 1, handL: V(cx - 0.25, 1.1, 0.3), wL: 1, ...moodAt(t, [[0, 'neutral'], [c[7], 'sly']]) }, t, 3);
  cop.head.getWorldPosition(tmp2); whistle.visible = true; whistle.position.set(tmp2.x + 0.1, tmp2.y - 0.1, tmp2.z + 0.25); whistle.rotation.z = PI / 2;
}

// =====================================================================================
// URNA (x = 80) y DESPACHO (x = 86)
// =====================================================================================
plane(scene, 0xe9dfc6, 44, 9, UR, 4.5, -2.4); plane(scene, 0x8b6a45, 44, 0.9, UR, 0.45, -2.39); plane(scene, INK, 44, 0.06, UR, 0.92, -2.38);
surface(scene, tex.planks({ base: '#c08a54', line: '#8f5f33', seed: 9 }, 10, 7), 44, 30, UR, 0.001, 0, true);
const box = new THREE.Group(); box.position.set(UR + 0.5, 0, 0.3); scene.add(box);
block(box, 0x9a6638, -0.4, 0.4, 0.5, 1.1, -0.32, 0.32, 0.02); block(box, 0x7a4b2a, -0.44, 0.44, 0, 0.5, -0.28, 0.28, 0.02); block(box, INK === 0 ? 0 : 0x15171c, -0.2, 0.2, 1.1, 1.13, -0.04, 0.04, 0.005);
{ const lbl = sign('URNA', 0.55, 0.28, { bg: '#fff6c8' }); lbl.position.set(0, 0.8, 0.335); box.add(lbl); }
const ballots = [0, 1, 2, 3].map(() => { const b = sign('NO', 0.3, 0.2, { bg: '#ffffff' }); b.visible = false; scene.add(b); return b; });
const BARX = UR + 3.0;
const barNo = new THREE.Group(), barSi = new THREE.Group(); barNo.position.set(BARX, 0, -1.0); barSi.position.set(BARX + 1.1, 0, -1.0); scene.add(barNo, barSi);
block(barNo, 0xd9482f, -0.4, 0.4, 0, 1, -0.2, 0.2, 0.02); block(barSi, 0x3b82c4, -0.4, 0.4, 0, 1, -0.2, 0.2, 0.02);
const lblNo = sign('NO', 0.7, 0.35, { bg: '#fff6c8' }), lblSi = sign('SÍ', 0.7, 0.35, { bg: '#fff6c8' }); lblNo.position.set(BARX, 0.2, -0.75); lblSi.position.set(BARX + 1.1, 0.2, -0.75); scene.add(lblNo, lblSi);
const voters = [
  makeToon({ shirt: 0x3b82c4, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x2b2f3a, band: 0x15171c }, detail: ['buttons'] }),
  makeToon({ shirt: 0xc8553d, hair: 0xc98a3a, mustache: true, detail: ['collar'] }),
  makeToon({ shirt: 0x2f6b4f, hair: 0x23262d, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['belt'] })];
voters.forEach(v => scene.add(v.root));
const DK = UR + 6.4;
block(scene, 0x7a4b2a, DK - 0.6, DK + 1.6, 0, 0.75, -0.6, -1.4, 0.02); block(scene, 0x9a6638, DK - 0.7, DK + 1.7, 0.75, 0.82, -0.5, -1.5, 0.02);
const official = makeToon({ shirt: 0x4a5a3a, hair: 0x23262d, hat: { type: 'top', color: 0x23262d, band: 0xd63c3c }, mustache: true, detail: ['collar', 'tie', 'buttons'] }); scene.add(official.root);
const paperA = sign('LEY', 0.5, 0.36, { bg: '#fff6c8' }); paperA.position.set(DK + 0.1, 0.9, -0.85); paperA.rotation.x = -1.1; scene.add(paperA);
const stampMark = sign('APROBADO', 0.8, 0.3, { bg: '#d63c3c', fg: '#ffffff' }); stampMark.position.set(DK + 0.1, 0.92, -0.83); stampMark.rotation.x = -1.1; scene.add(stampMark);
const stamper = new THREE.Group(); scene.add(stamper); block(stamper, 0xd63c3c, -0.07, 0.07, 0, 0.1, 0.07, -0.07, 0.012); block(stamper, 0x23262d, -0.035, 0.035, 0.1, 0.3, 0.035, -0.035, 0.012);
const flagS = new THREE.Group(); flagS.position.set(DK + 2.4, 0, -1.8); scene.add(flagS); block(flagS, 0x4a3222, -0.03, 0.03, 0, 3.0, 0.03, -0.03, 0.01);
{ const bg = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), baseM(0x2a5fb0)); bg.position.set(0.58, 2.5, 0); flagS.add(bg); const h = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.14), baseM(0xffd23a)); h.position.set(0.58, 2.5, 0.01); flagS.add(h); const v = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.7), baseM(0xffd23a)); v.position.set(0.36, 2.5, 0.011); flagS.add(v); }
function poseUrna(t) {
  const hallA = t >= c[2] && t < c[3], hallB = t >= c[3] && t < c[3] + 1.9;
  voters.forEach(v => { v.root.visible = false; }); official.root.visible = false; stamper.visible = false;
  ballots.forEach(b => { b.visible = false; });
  paperA.visible = hallB; stampMark.visible = false;
  S(barNo, hallA ? back(lin(t, ochoT - 0.3, ochoT + 0.7)) : 0); S(barSi, hallA ? back(lin(t, ochoT + 0.3, ochoT + 0.9)) : 0);
  barNo.scale.set(1, hallA ? Math.max(1.66 * back(lin(t, ochoT - 0.3, ochoT + 0.7)), 0.001) : 0.001, 1); barSi.scale.set(1, hallA ? Math.max(0.31 * back(lin(t, ochoT + 0.3, ochoT + 0.9)), 0.001) : 0.001, 1);
  lblNo.visible = hallA && t > ochoT; lblSi.visible = hallA && t > ochoT + 0.3;
  if (hallA) {
    const drop = lin(t, c[2] + 1.0, c[2] + 1.6), vx = [UR - 0.5, UR - 2.0, UR - 3.6];
    voters.forEach((v, i) => {
      const nod = i === 0 ? hop(t, c[2] + 1.6, 0.1) : 0;
      const p = { x: vx[i], z: 0.5 + 0.1 * i, face: 0.55, squash: breathe(t, i), y: nod + hop(t, c[2] + 0.2 + 0.2 * i, 0.08), look: V(vx[i] + 0.3, 1.4, 9),
        ...(i === 0 ? { handR: V(UR + 0.05 - 0.12 * (1 - drop), 1.2 + 0.05 * (1 - drop), 0.35), wR: 1 } : {}), ...moodAt(t, [[0, 'neutral'], [ochoT, i === 0 ? 'angry' : 'worried'], [ochoT + 1.2, 'angry']]) };
      Pz(v, p, t, 20 + i);
    });
    ballots.forEach((b, i) => { const t0 = c[2] + 0.9 + 0.55 * i, u = lin(t, t0, t0 + 0.5); b.visible = u > 0 && u < 1; if (!b.visible) return; b.position.set(lerp(UR - 0.55, UR + 0.5, u), lerp(1.3, 1.1, u) + 0.2 * Math.sin(PI * u), 0.4); b.scale.setScalar(1 - 0.4 * u); b.rotation.z = 0.2 * Math.sin(u * 9); });
  }
  if (hallB) {
    const s1 = c[3] + 0.55, down = win(t, s1 - 0.1, s1 + 0.16, 0.09);
    stamper.visible = true; stamper.position.set(DK + 0.1, 0.9 + 0.35 * (1 - down), -0.85);
    stampMark.visible = t > s1;
    const x = DK - 0.95;
    Pz(official, { x, z: -0.5, face: 0.7, squash: breathe(t, 5) * settle(t, s1, 0.08), y: hop(t, s1, 0.1), look: V(x, 1.4, 9), handR: V(DK + 0.05, 1.0 + 0.4 * (1 - down), -0.45), wR: 1, ...moodAt(t, [[0, 'neutral'], [s1, 'happy']]) }, t, 30);
  }
}

// =====================================================================================
// CAMPAÑA (x = 120): afiches con la H, megáfono, ropa con H, cartón de leche con H
// =====================================================================================
plane(scene, 0x7fb3e0, 44, 9, CP, 4.5, -2.4); plane(scene, 0x5f8fc0, 44, 0.9, CP, 0.45, -2.39); plane(scene, INK, 44, 0.06, CP, 0.92, -2.38);
surface(scene, tex.cobble({ base: '#b9b3a6', line: '#968f80' }, 15, 10), 44, 30, CP, 0, 0, true);
const poster = sign('H', 1.0, 1.3, { bg: '#ffd23a' }); poster.position.set(CP - 0.1, 1.4, -2.35); scene.add(poster);
{ const p2 = sign('H', 0.6, 0.75, { bg: '#ffffff' }); p2.position.set(CP - 2.2, 1.45, -2.35); scene.add(p2); const p3 = sign('H', 0.6, 0.75, { bg: '#ffffff' }); p3.position.set(CP + 2.0, 1.45, -2.35); scene.add(p3); }
const cA = makeToon({ shirt: 0xd9572f, hair: 0x23262d, hat: { type: 'bowler', color: 0x2b2f3a, band: 0x15171c }, mustache: true, detail: ['buttons'] }); scene.add(cA.root);
const cB = makeToon({ shirt: 0xf6e8a8, hair: 0x6b4a2a, detail: ['collar'] }); scene.add(cB.root);
const shirtH = sign('H', 0.2, 0.2, { bg: '#ffd23a' }); shirtH.position.set(0, 0.9, 0.2); cB.root.add(shirtH);
const mega = new THREE.Group(); scene.add(mega);
{ const cone = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.07, 0.32, 14), flat(0xd63c3c)), 0.014); cone.rotation.z = -PI / 2; cone.position.x = 0.16; mega.add(cone); block(mega, 0x23262d, -0.07, 0.05, -0.1, 0.0, 0.04, -0.04, 0.01); }
const carton = new THREE.Group(); scene.add(carton);
{ block(carton, 0xffffff, -0.1, 0.1, 0, 0.3, 0.1, -0.1, 0.014); const hh = sign('H', 0.14, 0.14, { bg: '#ffd23a' }); hh.position.set(0, 0.14, 0.105); carton.add(hh); }
const sparks = [0, 1, 2, 3].map(() => glyph('✦', '#fff1a8', 0.32));
function poseCamp(t) {
  const on = t >= c[4] && t < c[5];
  cA.root.visible = on; cB.root.visible = on; mega.visible = on; carton.visible = on; sparks.forEach(m => { m.visible = false; });
  if (!on) return;
  const ax = CP - 1.2, bx = CP + 1.0, shout = win(t, cancT - 0.2, afT, 0.2);
  Pz(cA, { x: ax, z: 0.3, face: 0.5, squash: breathe(t, 1) * (1 + 0.02 * Math.sin(t * 14) * shout), y: hop(t, cancT, 0.12), look: V(ax + 0.4, 1.4, 9), handR: V(ax + 0.38, 1.38, 0.5), wR: 1, handL: V(ax - 0.4, 1.3 + 0.1 * Math.sin(t * 7), 0.4), wL: 1, ...moodAt(t, [[0, 'happy'], [cancT, 'surprised'], [cancT + 0.6, 'happy']]) }, t, 40);
  cA.hand(1, tmp); mega.position.copy(tmp); mega.rotation.z = 0.1; mega.position.x += 0.04;
  const up = prog(t, ropaT - 0.4, ropaT);
  Pz(cB, { x: bx, z: 0.3, face: -0.5, squash: breathe(t, 2), y: hop(t, ropaT, 0.12), look: V(bx - 0.3, 1.4, 9), handR: V(bx - 0.5, lerp(1.0, 1.25, up), 0.5), wR: 1, handL: V(bx + 0.45, 1.0 + 0.1 * Math.sin(t * 6), 0.4), wL: 1, ...moodAt(t, [[0, 'neutral'], [afT, 'surprised'], [ropaT, 'happy']]) }, t, 41);
  cB.hand(1, tmp); carton.position.copy(tmp).add(tmp2.set(-0.05, -0.12, 0.05));
  sparks.forEach((m, i) => { const u = ((t - cancT) * 0.8 + i / 4) % 1, kk = t > cancT - 0.1 && t < afT + 0.6 ? Math.sin(PI * u) : 0; glyphAt(m, tmp2.set(ax + 0.9 + 0.35 * i, 1.4 + 0.9 * u, 0.4), 0.2, 0, kk, 0.3 * i); });
}

// =====================================================================================
// CARTELES (x = 160): operarios cambian las señales de tránsito de madrugada
// =====================================================================================
function roundSign(text) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#15171c'; g.beginPath(); g.arc(128, 128, 126, 0, PI * 2); g.fill(); g.fillStyle = '#d63c3c'; g.beginPath(); g.arc(128, 128, 116, 0, PI * 2); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 82, 0, PI * 2); g.fill();
  g.font = '800 88px Montserrat'; g.fillStyle = '#15171c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 134);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
}
const POLES = [SG - 1.6, SG + 1.6];
POLES.forEach(x => block(scene, 0x8b8f99, x - 0.04, x + 0.04, 0, 2.1, -1.8, -1.9, 0.012));
const oldS = POLES.map((x, i) => { const s = roundSign(['50', '30', '70'][i]); s.position.set(x, 2.35, -1.78); scene.add(s); return s; });
const newS = POLES.map((x, i) => { const s = roundSign(['30', '50', '30'][i]); s.position.set(x, 2.35, -1.77); s.visible = false; scene.add(s); return s; });
const swapT = [c[5] + 1.7, c[5] + 4.6];
const pile = [0, 1, 2, 3].map(i => { const s = roundSign(['30', '50', '70', '30'][i]); s.position.set(SG - 2.2 + 0.05 * i, 0.4 + 0.05 * i, 0.9 + 0.04 * i); s.rotation.set(-0.35, 0, 0.1 * i); scene.add(s); return s; });
const cones = [[SG + 0.7, 1.3], [SG + 4.0, 1.3], [SG - 3.0, 1.3]].map(([x, z]) => { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.5, 14), flat(0xf08a24)), 0.014); m.position.set(x, 0.25, z); scene.add(m); return m; });
const wk1 = makeToon({ shirt: 0xf08a24, hair: 0x23262d, hat: { type: 'bowler', color: 0xffd23a, band: 0xf08a24 }, detail: ['stripes'] }), wk2 = makeToon({ shirt: 0xf08a24, hair: 0x6b4a2a, mustache: true, hat: { type: 'bowler', color: 0xffd23a, band: 0xf08a24 }, detail: ['stripes'] });
scene.add(wk1.root, wk2.root);
const carrying = sign('30', 0.5, 0.5, { bg: '#ffffff' }); scene.add(carrying);
function poseSigns(t) {
  const on = t >= c[5] && t < c[6];
  wk1.root.visible = on; wk2.root.visible = on; carrying.visible = false;
  oldS.forEach((s, i) => { const u = lin(t, swapT[i], swapT[i] + 0.5); s.visible = !on ? true : u < 1; if (on && u > 0 && u < 1) { s.position.set(POLES[i] + 0.3 * u, 2.35 - 2.2 * u * u, -1.78 + 1.0 * u); s.rotation.z = -1.2 * u; } else if (on && u <= 0) { s.position.set(POLES[i], 2.35, -1.78); s.rotation.z = 0; } });
  newS.forEach((s, i) => { s.visible = on && t >= swapT[i] + 0.3; if (s.visible) { const k2 = back(lin(t, swapT[i] + 0.3, swapT[i] + 0.7)); s.scale.setScalar(Math.max(k2, 0.001)); } });
  if (t >= c[6]) { oldS.forEach(s => { s.visible = false; }); newS.forEach(s => { s.visible = true; s.scale.setScalar(1); }); }
  if (!on) return;
  const idx = swapT.findIndex(x => t < x + 0.7), i = idx < 0 ? 1 : idx, WX = POLES.map(x => x + 1.5);
  const lift = prog(t, swapT[i] - 0.5, swapT[i] + 0.1);
  let wp, wx;
  if (t > swapT[0] + 0.7 && t < swapT[1] - 1.0) { wp = go(t, swapT[0] + 0.7, swapT[1] - 1.0, WX[0], WX[1], 0.72); wx = wp.x; }
  else wx = t <= swapT[0] + 0.7 ? WX[0] : WX[1];
  Pz(wk1, wp ? { ...wp, z: 0.1, mood: 'effort' } : { x: wx, z: 0.1, face: -0.4, squash: breathe(t, 1) * settle(t, swapT[i] + 0.3, 0.06), y: hop(t, swapT[i] + 0.3, 0.1), look: V(wx - 0.4, 1.5, 6), handL: V(wx - 0.3, lerp(0.95, 1.0, lift), 0.45), wL: 1, handR: V(wx + 0.3, lerp(0.95, 1.0, lift), 0.45), wR: 1, ...moodAt(t, [[0, 'effort'], [swapT[i] + 0.4, 'happy']]) }, t, 50);
  Pz(wk2, { x: SG - 1.5, z: 0.9, face: 0.5, squash: breathe(t, 2), look: V(SG - 1.1, 1.4, 9), handR: V(SG - 1.15, 0.95, 1.1), wR: 1, handL: V(SG - 1.9, 1.0, 1.1), wL: 1, ...moodAt(t, [[0, 'neutral'], [operT, 'worried'], [milesT + 1.8, 'effort']]) }, t, 51);
  carrying.visible = lift > 0.05 && t < swapT[i] + 0.35; if (carrying.visible) { wk1.hand(1, tmp); wk1.hand(0, tmp2); carrying.position.set((tmp.x + tmp2.x) / 2, 0.85, 0.5); carrying.scale.setScalar(0.9); }
  wk1.head.getWorldPosition(tmp3);
}

// =====================================================================================
// COLECTIVO (x = 200)
// =====================================================================================
function makeBus(door) {
  const g = new THREE.Group(); scene.add(g);
  block(g, 0xe0b040, -1.7, 1.7, 0.25, 1.55, -0.6, 0.6, 0.03); block(g, 0xc8943f, -1.7, 1.7, 0.25, 0.55, -0.62, 0.62, 0.02); block(g, 0xf4efe3, -1.65, 1.65, 1.55, 1.62, -0.55, 0.55, 0.02);
  for (const s of [1, -1]) {
    for (let i = 0; i < 4; i++) { const w = plane(g, 0xcfeaf7, 0.5, 0.45, -1.0 + i * 0.7 - (door ? 0 : 0), 1.15, s * 0.612); if (s < 0) w.rotation.y = PI; }
    for (const x of [-1.0, 1.0]) { const w = wheel(g, x, 0.28, s * 0.62, 0.28); if (s < 0) w.rotation.y = PI; }
  }
  const wsh = plane(g, 0xcfeaf7, 1.0, 0.5, 0, 1.1, 0.0); wsh.visible = false;
  if (door) { plane(g, INK, 0.62, 1.25, 1.2, 0.95, 0.611); const d = plane(g, 0x2f8f4f, 0.5, 1.1, 1.2, 0.95, 0.614); plane(g, 0xffd23a, 0.5, 0.08, 1.2, 1.55, 0.615); d.userData.door = true; }
  return g;
}
const busOld = makeBus(false), busNew = makeBus(true);
block(scene, 0x4a4f5c, BS + 3.9 - 0.03, BS + 3.9 + 0.03, 0.2, 2.2, 2.55, 2.6, 0.01);
{ const bp = sign('BUS', 0.55, 0.55, { bg: '#2f6bd0', fg: '#ffffff' }); bp.position.set(BS + 3.9, 2.15, 2.62); scene.add(bp); }
const pax = makeToon({ shirt: 0xb5654a, hair: 0x6b4a2a, hat: { type: 'fedora', color: 0x3a3f4d, band: 0x8f2433 }, detail: ['collar', 'buttons'] }); scene.add(pax.root);
const qM = glyph('?', '#ffd23a', 0.5), okM = glyph('✓', '#59c36a', 0.55), bangs = [0, 1, 2, 3, 4, 5].map(() => glyph('!', '#ffd23a', 0.5));
const bpuff = k.puffs(4);
function poseBus(t) {
  const on = t >= c[8] && t < c[9];
  busOld.visible = on; busNew.visible = on; pax.root.visible = on;
  if (!on) return;
  const stopO = c[8] + 1.1, leaveO = equivT + 1.2, newIn = milT - 0.8, stopN = newIn + 1.2;
  const xo = t < stopO ? lerp(BS - 3.3, BS - 0.4, smooth((t - c[8]) / 1.1)) : t < leaveO ? BS - 0.4 : BS - 0.4 + 9 * smooth((t - leaveO) / 1.6) ** 2;
  const xn = t < newIn ? BS - 5 : t < stopN ? lerp(BS - 5, BS - 0.4, smooth((t - newIn) / 1.2)) : BS - 0.4;
  busOld.position.set(xo, 0, 0.25); busNew.position.set(xn, 0, 0.25);
  busOld.visible = t < leaveO + 1.8; busNew.visible = t >= newIn;
  busOld.position.y = 0.012 * Math.sin(t * 19) * (t < stopO || t > leaveO ? 1 : 0); busNew.position.y = 0.012 * Math.sin(t * 19) * (t < stopN ? 1 : 0);
  const px = BS + 1.9, board = prog(t, nuevT + 0.2, nuevT + 1.0);
  Pz(pax, { x: lerp(px, BS + 0.8, board), z: lerp(2.35, 1.3, board), y: lerp(0.14, 0, board), face: 0.4 - 0.5 * board, squash: breathe(t, 4) * settle(t, stopO, 0.08), look: V(px, 1.5, 9), handR: V(px + 0.3, 1.0, 2.5), wR: 1, handL: V(px - 0.3, 1.0, 2.5), wL: 1,
    ...moodAt(t, [[0, 'neutral'], [stopO + 0.2, 'surprised'], [equivT, 'angry'], [stopN + 0.4, 'surprised'], [nuevT + 0.5, 'happy']]) }, t, 60);
  pax.head.getWorldPosition(tmp);
  glyphAt(qM, tmp, 0.62, 0.35, popIn(t, stopO + 0.3, equivT + 1.5), 0.1 * Math.sin(t * 6));
  glyphAt(okM, tmp, 0.62, 0.35, popIn(t, nuevT + 0.5, c[9] - 0.1), 0);
  bpuff(t, stopO - 0.1, xo - 1.6, 0.9, -1, 0.1); bpuff(t, stopN - 0.1, xn - 1.6, 0.9, -1, 0.1);
}

// ---------- signos "!" y demás ----------
const bangPool = [0, 1, 2, 3, 4, 5].map(() => glyph('!', '#ff5a4a', 0.5)), qPool = glyph('?', '#ffd23a', 0.5), sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
function signs(t) {
  [...bangPool, qPool, ...bangs].forEach(m => { if (m !== qM && m !== okM) m.visible = false; });
  sweat.forEach(m => { m.visible = false; });
  if (t < c[1]) glyphAt(bangPool[0], hero.head, 0.5, 0.5, popIn(t, 0.2, 1.4) + popIn(t, 3.0, c[1] - 0.2), 0.1 * Math.sin(t * 8));
  if (t >= c[1] && t < c[2]) { glyphAt(bangPool[1], hero.head, -0.45, 0.55, popIn(t, c[1] + 0.8, c[2] - 0.2), 0.1 * Math.sin(t * 9)); glyphAt(bangPool[2], cars[1].head, 0.45, 0.55, popIn(t, c[1] + 0.9, c[2] - 0.2), 0.1 * Math.sin(t * 9 + 1)); }
  if (t >= c[6] + 1.3 && t < c[7]) glyphAt(bangPool[3], cars[2].head, 0.0, 0.62, popIn(t, SWAP0, SWAP1 + 0.4), 0.1 * Math.sin(t * 8));
  if (t >= c[9] && t < c[10]) sweat.forEach((m, i) => { const u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = true; m.position.set(hero.head.x + s * (0.3 + 0.25 * u), hero.head.y + 0.2 + 0.3 * u - 0.6 * u * u, 0.3 + hero.g.position.z); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  if (t >= c[5] && t < c[6]) glyphAt(bangPool[4], tmp3, 0.62, 0.3, popIn(t, milesT, milesT + 1.4), 0.1 * Math.sin(t * 7));
}

// =====================================================================================
// Cámara
// =====================================================================================
k.shots([
  // 0-4.8 CALLE: la imagen fuerte desde el cuadro 0
  { t: 0, pos: [-0.12, 1.45, 8.9], look: [-0.12, 1.0, 1.9] },
  { t: 1.6, pos: [0.0, 1.7, 11.8], look: [0.0, 1.1, 0.2] },
  { t: 2.9, pos: [0.4, 0.6, 5.9], look: [-0.1, 1.4, 1.9] },
  { t: 3.8, pos: [-0.1, 1.2, 5.9], look: [-0.1, 1.1, 1.9] },
  // 4.8-7.7 de frente (sin choque)
  { t: c[1], pos: [0.0, 1.55, 11.5], look: [0.0, 1.1, 0.3] },
  { t: c[1] + 1.2, pos: [-1.3, 1.3, 3.9], look: [-1.25, 1.35, 0.3] },
  { t: c[1] + 2.1, pos: [1.3, 1.3, 3.9], look: [1.25, 1.35, 0.3] },
  // 7.7-12.5 URNA
  { t: c[2], pos: [UR - 1.25, 1.5, 8.6], look: [UR - 1.25, 1.4, 0], cut: true },
  { t: c[2] + 1.3, pos: [UR - 0.2, 1.45, 4.3], look: [UR - 0.2, 1.3, 0.3] },
  { t: ochoT - 0.35, pos: [UR + 3.55, 1.3, 6.0], look: [UR + 3.55, 1.2, -1.0] },
  { t: ochoT + 1.0, pos: [UR - 0.5, 1.45, 4.0], look: [UR - 0.5, 1.4, 0.5] },
  // 12.5-14.4 despacho
  { t: c[3], pos: [DK - 0.3, 1.5, 6.4], look: [DK - 0.3, 1.4, -0.4] },
  { t: c[3] + 0.9, pos: [DK - 0.45, 1.35, 3.8], look: [DK - 0.45, 1.25, -0.4] },
  // 14.4-16.4 los vecinos (calle)
  { t: c[3] + 1.9, pos: [0.0, 1.6, 11.5], look: [0.0, 1.2, 0], cut: true },
  { t: c[3] + 2.9, pos: [-0.5, 1.2, 6.0], look: [-0.5, 1.15, -0.4] },
  // 16.4-21.4 CAMPAÑA
  { t: c[4], pos: [CP - 0.1, 1.6, 9.5], look: [CP - 0.1, 1.5, 0], cut: true },
  { t: c[4] + 1.3, pos: [CP - 0.1, 1.4, 3.6], look: [CP - 0.1, 1.35, -2.3] },
  { t: cancT - 0.3, pos: [CP - 1.2, 1.5, 3.6], look: [CP - 1.2, 1.4, 0.3] },
  { t: ropaT - 0.5, pos: [CP + 1.0, 1.35, 3.6], look: [CP + 1.0, 1.3, 0.3] },
  { t: ropaT + 1.2, pos: [CP - 0.1, 1.5, 8.2], look: [CP - 0.1, 1.4, 0] },
  // 21.4-26.7 CARTELES
  { t: c[5], pos: [SG + 0.2, 1.7, 10.5], look: [SG + 0.2, 1.5, -0.5], cut: true },
  { t: c[5] + 1.1, pos: [SG - 0.1, 1.45, 4.0], look: [SG - 0.1, 1.4, 0] },
  { t: c[5] + 2.35, pos: [SG - 0.1, 1.45, 4.0], look: [SG - 0.1, 1.4, 0] },
  { t: c[5] + 3.55, pos: [SG + 3.1, 1.45, 4.2], look: [SG + 3.1, 1.4, 0.2], glide: true },
  { t: c[5] + 4.4, pos: [SG + 1.6, 0.8, 3.6], look: [SG + 1.6, 2.2, -1.8] },
  // 26.7-27.9 RELOJ 4:50
  { t: c[6], pos: [RL - 0.5, 1.7, 7.6], look: [RL - 0.5, 1.7, -2.1], cut: true },
  { t: c[6] + 0.75, pos: [RL - 0.3, 1.9, 5.0], look: [RL - 0.3, 1.9, -2.1] },
  // 27.9-30.4 CALLE: frenan y cambian de carril
  { t: c[6] + 1.3, pos: [0.0, 1.8, 11.8], look: [0.0, 1.1, 0], cut: true },
  { t: STOP_T, pos: [1.2, 1.3, 5.0], look: [1.2, 1.2, 0.2] },
  { t: SWAP0 + 0.5, pos: [0.0, 2.6, 11.5], look: [0.0, 1.0, 0.3] },
  // 30.4-31.7 RELOJ 5:00
  { t: c[7], pos: [RL, 1.9, 5.4], look: [RL, 1.9, -2.1], cut: true },
  { t: yT + 0.2, pos: [RL, 1.9, 4.1], look: [RL, 1.9, -2.1] },
  // 31.7-34.3 CALLE: arranca el país
  { t: c[7] + 1.3, pos: [0.0, 1.6, 11.5], look: [0.0, 1.2, 0], cut: true },
  { t: c[7] + 2.4, pos: [-0.12, 1.45, 8.0], look: [-0.12, 1.0, 1.9] },
  { t: c[7] + 3.3, pos: [0.2, 2.4, 10.0], look: [0.2, 1.2, 0.6] },
  // 34.3-39.4 COLECTIVO
  { t: c[8], pos: [BS + 0.1, 1.7, 12.0], look: [BS + 0.1, 1.2, 0.5], cut: true },
  { t: c[8] + 1.2, pos: [BS + 1.9, 1.5, 6.4], look: [BS + 1.9, 1.3, 2.0] },
  { t: equivT + 1.0, pos: [BS + 0.1, 1.7, 12.0], look: [BS + 0.1, 1.3, 0.5] },
  { t: nuevT + 0.1, pos: [BS + 1.3, 1.5, 6.0], look: [BS + 1.3, 1.3, 1.6] },
  // 39.4-45.3 RUTA: días después
  { t: c[9], pos: [RT, 1.8, 11.5], look: [RT, 1.2, 0.5], cut: true },
  { t: c[9] + 1.4, pos: [RT - 0.1, 1.3, 4.5], look: [RT - 0.1, 1.4, 0.9] },
  { t: c[9] + 2.7, pos: [RT + 0.9, 0.75, 4.2], look: [RT - 0.1, 1.2, 0.9] },
  { t: menosT + 0.6, pos: [RT + 0.4, 2.4, 10.0], look: [RT + 0.4, 1.1, 0.9] },
  { t: prudT - 0.3, pos: [RT - 0.2, 1.4, 4.4], look: [RT - 0.2, 1.35, 0.9] },
  // 45.3-48 todo normal
  { t: c[10], pos: [RT + 0.3, 1.5, 5.2], look: [RT - 0.1, 1.35, 0.9] },
  { t: c[10] + 1.5, pos: [RT, 1.7, 11.5], look: [RT, 1.1, 0.5] },
  // 48-52.5 cierre: el mismo cuadro del principio, ahora tranquilo
  { t: c[11], pos: [-0.12, 1.45, 8.9], look: [-0.12, 1.0, 1.9], cut: true },
  { t: c[11] + 1.5, pos: [0.0, 1.8, 11.8], look: [0.0, 1.1, 0.2] },
  { t: c[11] + 2.9, pos: [-0.2, 1.3, 5.6], look: [-0.25, 1.15, 1.9] },
]);

// ---------- carteles ----------
{ const t0 = tag({ text: 'Suecia, 1967', big: true, off: BIG, from: -0.6, to: c[1] - 0.2 }); Object.assign(t0.el.style, { background: '#1e1428', padding: '8px 30px 10px', borderRadius: '16px' }); }
tag({ text: '¡De frente!', big: true, off: BIG, from: choqT - 0.2, to: c[2] - 0.2 });
tag({ text: 'Referéndum, 1955', big: true, off: BIG, from: c[2] + 0.2, to: ochoT - 0.65 });
tag({ text: '82,9 % NO', big: true, off: BIG, from: ochoT - 0.55, to: c[3] - 0.1 });
tag({ text: '¡Aprobado!', big: true, off: BIG, from: apT - 0.2, to: c[3] + 1.8 });
tag({ text: 'Noruega y Finlandia', big: true, off: BIG, from: vecT - 0.2, to: c[4] - 0.1 });
tag({ text: 'Dagen H', at: () => tmp3.set(CP - 0.1, 2.2, -2.3), off: [0, -30], from: c[4] + 0.4, to: cancT - 0.2 });
tag({ text: '¡Campaña!', big: true, off: BIG, from: cancT - 0.2, to: ropaT - 0.2 });
tag({ text: '¡Ropa con H!', big: true, off: BIG, from: ropaT - 0.2, to: c[5] - 0.1 });
tag({ text: 'Madrugada', big: true, off: BIG, from: c[5] + 0.1, to: c[5] + 2.2 });
tag({ text: '¡Miles de carteles!', big: true, off: BIG, from: c[5] + 2.3, to: c[6] - 0.4 });
tag({ text: '4:50', big: true, off: BIG, from: c[6] - 0.3, to: frenT - 0.2 });
tag({ text: '¡Frenan!', big: true, off: BIG, from: frenT - 0.2, to: carrT - 0.3 });
tag({ text: '¡Cambian de carril!', big: true, off: BIG, from: carrT - 0.3, to: c[7] - 0.1 });
tag({ text: '5:00', big: true, off: BIG, from: yT - 0.1, to: c[7] + 1.3 });
tag({ text: '¡Del otro lado!', big: true, off: BIG, from: c[7] + 1.4, to: c[8] - 0.1 });
tag({ text: '¡Puerta al revés!', big: true, off: BIG, from: equivT - 0.2, to: milT - 0.2 });
tag({ text: '+1.000 buses nuevos', big: true, off: BIG, from: milT - 0.2, to: c[9] - 0.1 });
tag({ text: '¡Menos accidentes!', big: true, off: BIG, from: menosT - 0.2, to: prudT - 0.3 });
tag({ text: '¿Prudencia?', big: true, off: BIG, from: prudT - 0.3, to: c[10] - 0.1 });
tag({ text: 'Todo normal', big: true, off: BIG, from: normT - 0.2, to: c[11] - 0.1 });
tag({ text: 'Dagen H', big: true, off: BIG, from: c[11] + 0.3, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(c[1] + 1.4, 'thud', 0.5); sfx(c[1] + 1.4, 'hiss', 0.4);
sfx(c[3] + 0.55, 'thud', 0.6); sfx(c[6] + 0.4, 'tap', 0.6); sfx(STOP_T, 'hiss', 0.5);
sfx(yT, 'riser_to', 1); sfx(yT, 'boom', 0.55); sfx(c[7] + 0.9, 'tap', 0.5);
for (const st of swapT) sfx(st + 0.35, 'thud', 0.5);
sfx(nuevT + 0.5, 'pop', 0.7);

// ---------- cuadro ----------
k.follow(t => t < c[2] ? hero.head : t < c[3] ? tmp3.set(UR, 1.4, 0) : t < c[3] + 1.9 ? tmp3.set(DK, 1.4, -1) : t < c[4] ? tmp3.set(0, 1.2, 0) : t < c[5] ? tmp3.set(CP, 1.5, 0) : t < c[6] ? tmp3.set(SG, 1.5, 0) : t < c[6] + 1.3 ? tmp3.set(RL, 1.8, 0) : t < c[7] ? tmp3.set(0, 1.2, 0) : t < c[7] + 1.3 ? tmp3.set(RL, 1.8, 0) : t < c[8] ? hero.head : t < c[9] ? tmp3.set(BS, 1.4, 1) : t < c[11] ? tmp3.set(RT, 1.3, 0.9) : hero.head);
k.run(t => {
  poseCars(t); poseClock(t); poseUrna(t); poseCamp(t); poseSigns(t); poseBus(t); signs(t);
});
