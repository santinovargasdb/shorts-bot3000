// Episodio: la rampa de escape de grava que frena camiones sin frenos (canal En 60 Segundos, lote 5, variante control).
// Decorados lado a lado en x:
//   RUTA (x -90..60): una cuesta larga (x < -2) que baja a un llano; en x≈2 sale de costado el carril de grava
//        (z = -3.6, hasta x = 45); la ruta sigue hasta un cruce con autos y semáforo (x 47..53). Todo el mundo es
//        uno solo para que la cámara VIAJE entre la cuesta, la rampa y el cruce en lugar de cortar.
//   CORTE (x 200): corte transversal de la rampa (la grava finita al entrar y cada vez más honda), la rueda que se
//        entierra, la regla de 1,2 m, las piedras que empuja la rueda y un velocímetro.
//   CABINA (x 300): el camionero de frente, sudando, con el velocímetro que sube.
//   PLAYA (x 400): la analogía de correr en arena seca.
//
// LISTA DE TOMAS (cambio cada ~1,2-2,2 s; [E] = qué suma cada eslabón). Cortes fuertes: 7 (cambio de decorado).
//  0,0  RUTA: la cámara viaja al lado del camión azul "40 t" que ya va a toda velocidad y dobla hacia la grava (sin cartel)
//  2,0  zoom de un tirón al camionero (camisa celeste) que aprieta el volante; desde 2,55 s cartel "SIN FRENOS"
//  3,55 plano ancho: el camión entra a la grava y salta la piedrita        5,1 ruedas que levantan grava ("pozo de piedritas")
//  6,32 cara del camionero, decidido (✓)                                     7,45 plano alto: la rampa y, más allá, el cruce
//  9,0  VIAJE de cámara cuesta arriba hasta el compañero (gorra roja) que grita por radio; 10,15 primer plano con "!"
// 11,9  la cuesta larguísima desde abajo (flashback: el camión arriba)   [E] la cuesta
// 13,35 la cámara baja al lado del camión; 14,55 las luces de freno encendidas  [E] frenó todo el camino
// 16,09 la rueda: el freno al rojo, humo; 17,3 humo que crece                     [E] frenos recalentados
// 18,1  CORTE cabina: el camionero suda; 18,85 el velocímetro sube a la zona roja  [E] ya no agarran
// 19,45 CORTE ruta: el camión baja de frente; VIAJE por la ruta hasta la curva cerrada y el cruce con autos  [E] el peligro
// 23,8  la cámara vuelve por la ruta hasta el cartel verde "RAMPA DE ESCAPE"; 26,2 el carril de grava; 27,35 llega el camión  [E] la salida
// 28,54 se mete; 29,8 las ruedas se hunden                                          [E] empiezan a hundirse
// 31,55 CORTE corte transversal: la grava finita al entrar; VIAJE a la parte honda  [E] cada vez más honda
// 36,24 la rueda se entierra; 37,7 la regla "1,2 m"                                  [E] se entierran
// 38,94 CORTE ruta: el camión frena en la grava; 40,25 de frente, se clava (41,49); VIAJE por la cinta "26 m"  [E] LA revelación
// 43,65 CORTE playa: el chico de malla amarilla corre en arena seca; pies que se hunden; cara de esfuerzo  [E] analogía
// 48,17 CORTE corte: la rueda empuja piedras; flechas de fuerza contra la marcha; el velocímetro cae a cero  [E] el porqué
// 53,1  CORTE ruta: VIAJE por la cuesta hasta el cartel "OREGÓN"; cartel grande "OREGÓN, 1977"   [anclaje]
// 58,93 VIAJE al camión enterrado (el compañero se rasca la cabeza); 60,65 el cruce intacto; vuelve al camión (loop)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('rampaescape');
const { scene, c, at, END, sfx, tag } = k;
const CX = 200, CB = 300, PX = 400;
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), c: v3(), d: v3(), hd: v3(), hc: v3(), hk: v3(), hd2: v3() };

// ---------- tiempos ----------
const sinT = at('sin'), frenosT = at('frenos'), meteT = at('mete'), pozoT = at('pozo'), piedT = at('piedritas');
const mejorT = at('mejor', c[1]);
const gritaT = at('grita', c[2]), radioT = at('radio', c[2]), ahiT = at('ahi', c[2]), romperT = at('romper', c[2]);
const cuestaT = at('cuesta', c[3]), largT = at('larguisima', c[3]), frenoT = at('freno', c[3]), caminoT = at('camino', c[3]);
const recalT = at('recalentaron', c[4]), casiT = at('casi', c[4]), agarranT = at('agarran', c[4]);
const curvaT = at('curva', c[5]), cruceT = at('cruce', c[5]), autosT = at('autos', c[5]);
const antesT = at('antes', c[6]), apareceT = at('aparece', c[6]), carrilT = at('carril', c[6]), costadoT = at('costado', c[6]), gravaT = at('grava', c[6]);
const mete7T = at('mete', c[7]), ruedasT = at('ruedas', c[7]), hundT = at('hundirse', c[7]);
const finitaT = at('finita', c[8]), hondaT = at('honda', c[8]);
const entierranT = at('entierran', c[9]), metroT = at('metro', c[9]), veinteT = at('veinte', c[9]);
const clavaT = at('clava', c[10]), treintaT = at('treinta', c[10]), metrosT = at('metros', c[10]);
const arenaT = at('arena', c[11]), pasoT = at('paso', c[11]), hundeT = at('hunde', c[11]), dobleT = at('doble', c[11]);
const empujarT = at('empujar', c[12]), fuerzaT = at('fuerza', c[12]), comeT = at('come', c[12]), velocT = at('velocidad', c[12]);
const rampaT = at('rampa', c[13]), oregonT = at('oregon', c[13]), milT = at('mil', c[13]);
const enterradoT = at('enterrado', c[14]), cruce14T = at('cruce', c[14]), intactoT = at('intacto', c[14]);

// =====================================================================================
// texturas y piezas
// =====================================================================================
function dotsTex(base, colors, n, seed, rep, rmin = 3, rmax = 9) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { const x = r() * 256, y = r() * 256, rr = rmin + r() * (rmax - rmin);
    for (const [dx, dy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) { g.fillStyle = colors[i % colors.length]; g.beginPath(); g.ellipse(x + dx, y + dy, rr, rr * 0.8, r() * 3, 0, 7); g.fill();
      g.strokeStyle = 'rgba(30,20,40,0.35)'; g.lineWidth = 1.5; g.stroke(); } }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const gravelMap = () => dotsTex('#a89878', ['#c9bda2', '#8f8068', '#b5a78a', '#d8cdb4', '#7d705c'], 260, 21, 1);
const GRAVEL_MAT = new THREE.MeshLambertMaterial({ map: gravelMap() }); GRAVEL_MAT.map.repeat.set(0.7, 0.7);
const sandMap = dotsTex('#ecd49a', ['#e2c684', '#f4e0b0', '#d8bc7a'], 160, 5, 1, 1, 3);
const earthMap = dotsTex('#8a6040', ['#7a5236', '#9a6e4a', '#6c4a30'], 120, 9, 1, 2, 6);

/** Rueda de camión mirando a +z (o a -z con far=true): cubierta, llanta, bulones y disco de freno que se pone rojo. */
function makeWheel(parent, x, y, z, R = 0.45, far = false) {
  const g = new THREE.Group(); g.position.set(x, y, z); if (far) g.rotation.y = PI; parent.add(g);
  const spin = new THREE.Group(); g.add(spin);
  const tire = outlined(new THREE.Mesh(new THREE.CylinderGeometry(R, R, R * 0.7, 26), flat(0x2b2f3a)), 0.02); tire.rotation.x = PI / 2; spin.add(tire);
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(R * 0.12, R * 0.08, R * 0.72), basic(0x1e1428)); m.position.set(Math.cos(a) * R * 0.99, Math.sin(a) * R * 0.99, 0); m.rotation.z = a; spin.add(m); }
  const hub = new THREE.Mesh(new THREE.CircleGeometry(R * 0.58, 26), basic(0xc9ced6)); hub.position.z = R * 0.36; spin.add(hub);
  const ring = new THREE.Mesh(new THREE.RingGeometry(R * 0.58, R * 0.64, 26), basic(0x7d8590)); ring.position.z = R * 0.361; spin.add(ring);
  const brakeMat = new THREE.MeshBasicMaterial({ color: 0x7d8590 });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(R * 0.34, 22), brakeMat); disc.position.z = R * 0.363; spin.add(disc);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, b = new THREE.Mesh(new THREE.CircleGeometry(R * 0.05, 8), INK); b.position.set(Math.cos(a) * R * 0.46, Math.sin(a) * R * 0.46, R * 0.365); spin.add(b); }
  const cap = new THREE.Mesh(new THREE.CircleGeometry(R * 0.1, 12), INK); cap.position.z = R * 0.367; spin.add(cap);
  const cold = new THREE.Color(0x7d8590), hot = new THREE.Color(0xff3a14), white = new THREE.Color(0xffc060);
  return { g, spin, set(heat, t) { brakeMat.color.copy(cold).lerp(hot, clamp01(heat * 1.3)).lerp(white, clamp01(heat * 1.3 - 1) * 0.5 * (0.7 + 0.3 * Math.sin(t * 14))); } };
}

/** Camión: cabina (color) + caja con un cartel pintado. Mira a +x; el origen está en el piso, bajo la cola de la cabina. */
function makeTruck(color, label, labelColor = '#2a5ea8') {
  const g = new THREE.Group(); scene.add(g);
  const body = new THREE.Group(); g.add(body);
  block(body, 0x2b2f3a, -5.7, 2.0, 0.45, 0.62, 0.8, -0.8, 0.014);                                 // chasis
  block(body, color, 0.25, 2.05, 0.6, 1.5, 0.98, -0.98, 0.022);                                  // cabina abajo
  block(body, color, 0.2, 2.1, 2.45, 2.62, 1.0, -1.0, 0.02);                                     // techo
  block(body, color, 0.2, 0.4, 1.5, 2.45, 0.98, -0.98, 0.018);                                   // pared de atrás
  block(body, color, 1.93, 2.06, 1.5, 2.45, -0.82, -0.98, 0.014);                               // parante (solo el de atrás: el de adelante tapaba la cara)
  block(body, 0x2b2f3a, 1.75, 1.97, 1.42, 1.58, 0.9, -0.9, 0.012);                               // tablero
  block(body, 0x23262d, 1.95, 2.2, 0.48, 0.74, 1.02, -1.02, 0.014);                              // paragolpes
  const grille = picture(body, 1.3, 0.6, 2.062, 1.05, 0, (q, W, H) => { q.fillStyle = '#c9ced6'; q.fillRect(0, 0, W, H); q.fillStyle = '#4a505c'; for (let i = 0; i < 7; i++) q.fillRect(14, 10 + i * 16, W - 28, 8); q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.strokeRect(4, 4, W - 8, H - 8); }, 256);
  grille.rotation.y = PI / 2;
  for (const z of [0.72, -0.72]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.13, 18), basic(0xfff3c4)); l.position.set(2.063, 0.95, z); l.rotation.y = PI / 2; body.add(l);
    const lr = new THREE.Mesh(new THREE.RingGeometry(0.13, 0.17, 18), INK); lr.position.set(2.062, 0.95, z); lr.rotation.y = PI / 2; body.add(lr); }
  // (sin espejo: tapaba la cara del camionero en los planos cercanos)
  const ex = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 12), flat(0xb9bec8)), 0.012); ex.position.set(0.12, 2.3, 0.8); body.add(ex);
  block(body, 0x23262d, 0.6, 1.9, 1.0, 1.04, 0.99, 0.985, 0.004);                                // línea de la puerta
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.85), INK); door.position.set(1.15, 1.05, 0.985); body.add(door);
  // caja
  block(body, 0xf4f1e8, -5.75, 0.0, 0.85, 3.0, 1.02, -1.02, 0.024);
  k.plane(body, new THREE.Color(color).getHex(), 5.7, 0.16, -2.875, 1.0, 1.023);
  let plate = null;
  if (label) { plate = k.sign(label, 1.9, 0.95, { bg: '#ffd23a', fg: labelColor }); plate.position.set(-2.9, 2.0, 1.026); body.add(plate); }
  const lights = [];
  for (const z of [0.78, -0.78]) { const m = new THREE.MeshBasicMaterial({ color: 0x7a1a1a }); const l = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), m); l.position.set(-5.755, 1.05, z); l.rotation.y = -PI / 2; body.add(l); lights.push(m); }
  const glowM = new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const z of [0.78, -0.78]) { const gl = new THREE.Mesh(new THREE.CircleGeometry(0.32, 18), glowM); gl.position.set(-5.8, 1.05, z); gl.rotation.y = -PI / 2; body.add(gl); }
  const wheels = [];
  for (const x of [1.45, -0.55, -4.1, -5.0]) { wheels.push(makeWheel(body, x, 0.45, 0.9)); wheels.push(makeWheel(body, x, 0.45, -0.9, 0.45, true)); }
  // volante
  const wheelG = new THREE.Group(); wheelG.position.set(1.55, 1.58, 0.2); wheelG.rotation.z = 0.95; body.add(wheelG);
  const sw = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 26), flat(0x23262d)), 0.008); sw.rotation.y = PI / 2; wheelG.add(sw);
  block(wheelG, 0x23262d, -0.01, 0.01, -0.2, 0.2, 0.02, -0.02, 0.004);
  return { g, body, wheels, lights, glowM, plate, wheelG };
}
/** Punto local del camión en el mundo. */
const L2W = (tr, x, y, z, out) => { tr.g.updateMatrixWorld(true); return tr.body.localToWorld(out.set(x, y, z)); };

/** Humo: partículas que nacen en origin(tb) y suben. */
function makeSmoke(n, color, r, opacity = 0.75) {
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  return {
    hide() { list.forEach(m => { m.visible = false; }); },
    run(t, t0, t1, origin, { life = 1.6, rise = 1.2, drift = [0, 0, 0], grow = 2.2, spread = 0.25 } = {}) {
      list.forEach((m, i) => {
        const u = (((t - t0) / life + i / n) % 1 + 1) % 1, tb = t - u * life;
        if (tb < t0 || tb > t1 || t < t0) { m.visible = false; return; }
        m.visible = true; origin(tb, T.c);
        const s = Math.sin(i * 12.9898) * 0.5;
        m.position.set(T.c.x + drift[0] * u + s * spread * u, T.c.y + rise * u, T.c.z + drift[2] * u + 0.05 * (i % 3));
        m.scale.setScalar(0.5 + grow * u); m.material.opacity = opacity * Math.sin(PI * Math.min(u * 1.3, 1));
      });
    },
  };
}
/** Velocímetro: esfera con zona roja + aguja (0 = izquierda abajo, 1 = derecha abajo). */
function makeGauge(parent, r, label = 'km/h') {
  const g = new THREE.Group(); parent.add(g);
  block(g, 0x2b2f3a, -r * 1.12, r * 1.12, -r * 1.12, r * 1.12, -0.01, -0.06, 0.01);
  picture(g, r * 2, r * 2, 0, 0, 0, (q, W, H) => {
    q.fillStyle = '#1e1428'; q.beginPath(); q.arc(W / 2, H / 2, W / 2, 0, 7); q.fill();
    q.fillStyle = '#ffffff'; q.beginPath(); q.arc(W / 2, H / 2, W / 2 - 12, 0, 7); q.fill();
    q.strokeStyle = '#e0302a'; q.lineWidth = 24; q.beginPath(); q.arc(W / 2, H / 2, W / 2 - 34, -0.2, 0.78); q.stroke();
    q.strokeStyle = '#1e1428'; q.lineWidth = 7;
    for (let i = 0; i <= 10; i++) { const a = 0.75 * PI + i / 10 * 1.5 * PI; q.beginPath(); q.moveTo(W / 2 + Math.cos(a) * (W / 2 - 22), H / 2 + Math.sin(a) * (W / 2 - 22)); q.lineTo(W / 2 + Math.cos(a) * (W / 2 - 50), H / 2 + Math.sin(a) * (W / 2 - 50)); q.stroke(); }
    q.fillStyle = '#1e1428'; q.font = '800 34px Montserrat'; q.textAlign = 'center'; q.fillText(label, W / 2, H * 0.78);
  }, 256);
  const needle = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.1, r * 0.86), basic(0xe0302a)); needle.geometry.translate(0, r * 0.36, 0); needle.position.z = 0.004; g.add(needle);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(r * 0.12, 14), INK); hub.position.z = 0.006; g.add(hub);
  return { g, set: v => { needle.rotation.z = PI * 0.75 - clamp01(v) * PI * 1.5; } };
}
/** Auto chico (mira a +x). */
function makeCar(color) {
  const g = new THREE.Group(); scene.add(g);
  block(g, color, -1.0, 1.0, 0.25, 0.75, 0.55, -0.55, 0.018);
  block(g, color, -0.55, 0.45, 0.75, 1.15, 0.5, -0.5, 0.016);
  for (const z of [0.505, -0.505]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.28), basic(0x9fd0ea)); w.position.set(-0.05, 0.95, z); if (z < 0) w.rotation.y = PI; g.add(w); }
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.3), basic(0x9fd0ea)); fw.position.set(0.455, 0.95, 0); fw.rotation.y = PI / 2; g.add(fw);
  const wh = [];
  for (const x of [0.6, -0.6]) for (const z of [0.56, -0.56]) { const w = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 16), flat(0x2b2f3a)), 0.012); w.rotation.x = PI / 2; w.position.set(x, 0.22, z); g.add(w); wh.push(w); }
  for (const z of [0.35, -0.35]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), basic(0xfff3c4)); l.position.set(1.005, 0.55, z); l.rotation.y = PI / 2; g.add(l); }
  return g;
}

// =====================================================================================
// RUTA: cuesta, rampa de grava, curva y cruce
// =====================================================================================
const S = 0.16, ALPHA = Math.atan(S), X0 = -2;
const groundY = x => x < X0 ? S * (X0 - x) : 0;
// cielo de fondo: montañas con la ruta en zigzag
picture(scene, 420, 70, -40, 16, -70, (q, W, H) => {
  const r = rng(4);

  const peaks = [[0.02, 0.5], [0.12, 0.22], [0.24, 0.42], [0.36, 0.16], [0.5, 0.36], [0.62, 0.2], [0.75, 0.4], [0.88, 0.24], [1.0, 0.45]];
  q.fillStyle = '#7f9fb5'; q.beginPath(); q.moveTo(0, H); peaks.forEach(([x, y]) => q.lineTo(x * W, y * H)); q.lineTo(W, H); q.fill();
  q.fillStyle = '#ffffff'; peaks.forEach(([x, y]) => { if (y < 0.3) { q.beginPath(); q.moveTo(x * W - 26, y * H + 22); q.lineTo(x * W, y * H); q.lineTo(x * W + 26, y * H + 22); q.fill(); } });
  q.fillStyle = '#6f9a6a'; q.beginPath(); q.moveTo(0, H); for (let i = 0; i <= 20; i++) q.lineTo(i / 20 * W, H * (0.52 + 0.08 * Math.sin(i * 1.7) + 0.04 * r())); q.lineTo(W, H); q.fill();
  q.strokeStyle = '#d9d2c0'; q.lineWidth = 6; q.beginPath(); let y = H * 0.3, x = W * 0.33; q.moveTo(x, y);
  for (let i = 0; i < 6; i++) { x += (i % 2 ? -1 : 1) * W * 0.07; y += H * 0.07; q.lineTo(x, y); } q.stroke();
}, 1024);
hills(scene, -10, -40, [[-60, 16, 0x8fbf86], [-30, 18, 0x7fb27a], [0, 15, 0x8fbf86], [30, 17, 0x7fb27a], [60, 15, 0x8fbf86], [90, 16, 0x7fb27a]]);
// llano
surface(scene, tex.grass({}, 50, 16), 160, 60, X0 + 80, 0.001, -8, true);
// cuesta: grupo inclinado (x local a lo largo de la bajada)
const slopeG = new THREE.Group(); slopeG.position.set(X0, 0, 0); slopeG.rotation.z = -ALPHA; scene.add(slopeG);
const SL = 100 / Math.cos(ALPHA);
surface(slopeG, tex.grass({ base: '#79b84c' }, 30, 16), SL, 60, -SL / 2, 0.0, -8, true);
k.plane(slopeG, 0x50555f, SL, 4.2, -SL / 2, 0.012, 0, true);
for (const z of [-1.95, 1.95]) k.plane(slopeG, 0xf4f1e8, SL, 0.1, -SL / 2, 0.016, z, true);
for (let i = 0; i < 40; i++) k.plane(slopeG, 0xffd23a, 1.4, 0.12, -1.5 - i * 2.6, 0.016, 0, true);
// guardarraíl de la cuesta (lado de atrás)
for (let i = 0; i < 26; i++) { const lx = -2 - i * 3.6; const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.6, 0.1), flat(0x9aa0a8)); p.position.set(lx, 0.3, -2.4); slopeG.add(p); }
block(slopeG, 0xc9ced6, -96, -1, 0.42, 0.62, -2.34, -2.46, 0.01);
// ruta del llano
k.plane(scene, 0x50555f, 49.5, 4.2, X0 + 24.6, 0.006, 0, true);
for (const z of [1.95]) k.plane(scene, 0xf4f1e8, 49, 0.1, X0 + 24.6, 0.01, z, true);
k.plane(scene, 0xf4f1e8, 8, 0.1, X0 + 4, 0.01, -1.95, true); k.plane(scene, 0xf4f1e8, 34, 0.1, 30, 0.01, -1.95, true);
for (let i = 0; i < 17; i++) k.plane(scene, 0xffd23a, 1.4, 0.12, -0.5 + i * 2.8, 0.01, 0, true);
// carril de grava (rampa de escape)
const LZ = -3.6, LX0 = 2.0, LX1 = 45;
const laneZ = x => LZ * (1 - (1 - clamp01((x - 1) / 8)) ** 2) * (x > 1 ? 1 : 0) + (x > 1 ? 0 : 0);
{ const pts = [];
  for (let i = 0; i <= 16; i++) { const x = 0.5 + i * 0.6; pts.push([x, -Math.min(laneZ(x) - 1.55, -2.02)]); }
  pts.push([LX1, -(LZ - 1.55)]); pts.push([LX1, 2.02]); pts.push([0.5, 2.02]);
  const p = k.poly(scene, pts, GRAVEL_MAT, 0.05); p.rotation.x = -PI / 2; p.position.y = 0.03; p.traverse(m => { if (m.isMesh) m.receiveShadow = true; }); }
block(scene, 0x8a6a4a, 9, LX1 + 0.4, 0, 0.35, LZ - 1.55, LZ - 1.95, 0.016);                     // talud de atrás
block(scene, 0x8a6a4a, LX1, LX1 + 1.4, 0, 0.9, LZ + 1.6, LZ - 1.95, 0.016);                     // fin de la rampa
for (let i = 0; i < 4; i++) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 16), flat(i % 2 ? 0xffd23a : 0xf08a24)), 0.016); b.position.set(LX1 - 0.6, 0.45, LZ - 1.1 + i * 0.72); scene.add(b); }
for (let i = 0; i < 40; i++) { const r = rng(77 + i); const st = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.06 + 0.05 * r(), 0), flat([0x8f8068, 0xb5a78a, 0x7d705c][i % 3])), 0.008); st.position.set(4 + r() * 40, 0.06, LZ - 1.3 + r() * 2.6); st.rotation.set(r() * 3, r() * 3, 0); scene.add(st); }
// cartel verde "RAMPA DE ESCAPE"
const escSign = new THREE.Group(); escSign.position.set(-0.4, 0, -2.7); scene.add(escSign); escSign.scale.setScalar(0.001);
for (const x of [-0.95, 0.95]) block(escSign, 0x9aa0a8, x - 0.05, x + 0.05, 0, 2.3, 0.05, -0.05, 0.01);
{ const s1 = k.sign('RAMPA DE', 2.4, 0.42, { bg: '#1f7a3f', fg: '#ffffff' }); s1.position.set(0, 2.68, 0.06); escSign.add(s1);
  const s2 = k.sign('ESCAPE', 2.4, 0.42, { bg: '#1f7a3f', fg: '#ffffff' }); s2.position.set(0, 2.27, 0.06); escSign.add(s2);
  const ar = k.poly(escSign, [[0.6, 1.62], [1.0, 1.82], [0.6, 2.02], [0.6, 1.92], [-0.4, 1.92], [-0.4, 1.72], [0.6, 1.72]], 0xffffff, 0.03); ar.position.z = 0.07;
  block(escSign, 0x1f7a3f, -1.2, 1.2, 1.55, 2.06, 0.05, 0.0, 0.012); }
// cinta métrica (aparece en la revelación)
const TAPE0 = 9.3, TAPE1 = 35.3, TZ = -1.62;
const tape = new THREE.Group(); tape.position.set(TAPE0, 0.05, TZ); scene.add(tape);
{ const strip = picture(tape, 26, 0.3, 13, 0, 0, (q, W, H) => { q.fillStyle = '#ffd23a'; q.fillRect(0, 0, W, H); q.fillStyle = '#1e1428'; for (let i = 0; i <= 26; i++) { const x = i / 26 * W; q.fillRect(x - 2, 0, 4, i % 5 ? H * 0.45 : H * 0.8); } q.fillRect(0, 0, W, 3); q.fillRect(0, H - 3, W, 3); }, 2048);
  strip.rotation.x = -PI / 2; }
const tapeSigns = ['0 m', '26 m'].map((txt, i) => { const g = new THREE.Group(); g.position.set(i ? TAPE1 : TAPE0, 0, TZ + 0.25); scene.add(g);
  block(g, 0x7a4b2a, -0.04, 0.04, 0, 0.75, 0.04, -0.04, 0.008); const s = k.sign(txt, 0.95, 0.42, { bg: '#ffffff', fg: '#d6302a' }); s.position.set(0, 0.95, 0.05); g.add(s); g.visible = false; return g; });
// curva cerrada y cruce
const danger = new THREE.Group(); danger.position.set(24, 0, 2.7); scene.add(danger);
block(danger, 0x9aa0a8, -0.04, 0.04, 0, 1.7, 0.04, -0.04, 0.008);
{ const d = picture(danger, 0.9, 0.9, 0, 2.05, 0.05, (q, W, H) => { q.save(); q.translate(W / 2, H / 2); q.rotate(PI / 4); q.fillStyle = '#1e1428'; q.fillRect(-W * 0.35, -H * 0.35, W * 0.7, H * 0.7); q.fillStyle = '#ffd23a'; q.fillRect(-W * 0.31, -H * 0.31, W * 0.62, H * 0.62); q.restore();
    q.strokeStyle = '#1e1428'; q.lineWidth = 18; q.lineCap = 'round'; q.beginPath(); q.moveTo(W * 0.42, H * 0.75); q.lineTo(W * 0.42, H * 0.45); q.quadraticCurveTo(W * 0.42, H * 0.3, W * 0.62, H * 0.3); q.stroke();
    q.fillStyle = '#1e1428'; q.beginPath(); q.moveTo(W * 0.72, H * 0.3); q.lineTo(W * 0.58, H * 0.2); q.lineTo(W * 0.58, H * 0.4); q.fill(); }, 256); }
const chevron = new THREE.Group(); chevron.position.set(55.2, 0, -0.6); chevron.rotation.y = -PI / 2 + 0.75; scene.add(chevron);
for (const x of [-1.2, 1.2]) block(chevron, 0x9aa0a8, x - 0.05, x + 0.05, 0, 1.0, 0.05, -0.05, 0.01);
picture(chevron, 3.0, 0.9, 0, 1.4, 0.06, (q, W, H) => { q.fillStyle = '#ffd23a'; q.fillRect(0, 0, W, H); q.fillStyle = '#1e1428';
  for (let i = 0; i < 4; i++) { const x = W * (0.12 + i * 0.22); q.beginPath(); q.moveTo(x, H * 0.12); q.lineTo(x + W * 0.1, H * 0.5); q.lineTo(x, H * 0.88); q.lineTo(x + W * 0.06, H * 0.88); q.lineTo(x + W * 0.16, H * 0.5); q.lineTo(x + W * 0.06, H * 0.12); q.fill(); }
  q.lineWidth = 10; q.strokeRect(5, 5, W - 10, H - 10); }, 512);
k.plane(scene, 0x50555f, 6.2, 80, 50, 0.007, -20, true);
for (let i = 0; i < 18; i++) k.plane(scene, 0xffffff, 0.12, 1.4, 50, 0.011, -44 + i * 3.2, true);
for (const x of [46.95, 53.05]) k.plane(scene, 0xf4f1e8, 0.1, 80, x, 0.011, -20, true);
{ for (let i = 0; i < 6; i++) k.plane(scene, 0xffffff, 0.35, 1.0, 46.3, 0.012, -1.7 + i * 0.68, true); }
// semáforo
const tl = new THREE.Group(); tl.position.set(46.3, 0, 2.8); scene.add(tl);
block(tl, 0x2b2f3a, -0.06, 0.06, 0, 2.6, 0.06, -0.06, 0.01); block(tl, 0x23262d, -0.22, 0.22, 2.6, 3.6, 0.18, -0.12, 0.016);
const tlL = [0xd6302a, 0xffd23a, 0x3fbf5a].map((col, i) => { const m = new THREE.MeshBasicMaterial({ color: 0x3a3f4a }); const l = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), m); l.position.set(0, 3.43 - i * 0.32, 0.19); tl.add(l); return [m, col]; });
// casas del pueblo
facade(scene, 56, 61, 3.6, -15, { wall: '#f1dcb4', seed: 3 }); facade(scene, 62, 66, 4.2, -16, { wall: '#d9e6f1', awning: '#2f6fb8', seed: 5 });
facade(scene, 40, 45, 3.6, -15, { wall: '#f4cfc2', awning: '#3f8f5a', seed: 7 });
const cars = [0xd6402e, 0x3fbf5a, 0xffd23a, 0x9b59b6, 0x2f6fb8, 0xf08a24, 0xe6e1d3, 0x3fbf5a].map(col => makeCar(col));
// árboles, rocas, nubes, pájaros
for (let i = 0; i < 22; i++) { const x = -88 + i * 4.1, r = rng(300 + i); const z = i % 2 ? -7 - r() * 4 : 5.5 + r() * 3; const tr = k.tree(x, z, { pine: true, h: 2.4 + r(), leaf: i % 3 ? 0x3f8a4a : 0x4f9a55 }); tr.position.y = groundY(x); }
for (let i = 0; i < 12; i++) { const x = 4 + i * 5.2, r = rng(500 + i); k.tree(x, -9 - r() * 5, { h: 2.2 + r(), leaf: i % 2 ? 0x5fae4d : 0x4f9a45 }); }
for (let i = 0; i < 6; i++) { const x = 6 + i * 7, r = rng(600 + i); k.tree(x, 6.5 + r() * 3, { h: 2.0 + r(), leaf: 0x5fae4d }); }
for (let i = 0; i < 16; i++) { const r = rng(700 + i), x = -85 + r() * 90; const rk = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.4 + 0.5 * r(), 0), flat(i % 2 ? 0x9aa0a8 : 0x8a8f99)), 0.02); rk.position.set(x, groundY(x) + 0.2, i % 2 ? -4 - r() * 3 : 3.2 + r() * 2); rk.rotation.set(r() * 3, r() * 3, 0); scene.add(rk); }
for (const [x, y, s] of [[-70, 22, 1.4], [-50, 19, 1.2], [-30, 17, 1.3], [-10, 13, 1.1], [8, 12, 1.2], [25, 11, 1.3], [42, 12, 1.1], [58, 11, 1.2]]) k.cloud(x, y, -30, s * 1.8);
k.birds([[-40, 14, 0], [-20, 12, 5], [10, 9, 9], [30, 8, 3], [48, 8, 7]], -14);
// cartel de ruta "OREGÓN" (aparece en el anclaje)
const OGX = -21;
const ogSign = new THREE.Group(); ogSign.position.set(OGX, groundY(OGX), 3.0); scene.add(ogSign);
for (const x of [-1.0, 1.0]) block(ogSign, 0x9aa0a8, x - 0.06, x + 0.06, 0, 2.2, 0.06, -0.06, 0.01);
{ const s = k.sign('OREGÓN', 2.3, 0.7, { bg: '#1f7a3f', fg: '#ffffff' }); s.position.set(0, 2.5, 0.07); ogSign.add(s); }
ogSign.scale.setScalar(0.001);

// ---------- camiones y personajes ----------
const truck = makeTruck(0x2a5ea8, '40 t');
const gaugeT = makeGauge(truck.body, 0.14); gaugeT.g.position.set(1.82, 1.7, -0.35); gaugeT.g.rotation.y = PI / 2;
const driver = makeToon({ shirt: 0x5fb0ea, hair: 0x2b2118, detail: ['collar'], trim: 0xffffff }); truck.body.add(driver.root);
const comp = makeTruck(0xc8443a, '', '#d6302a');
const compT = makeToon({ shirt: 0xd6402e, hair: 0x6b4a2a, hat: { type: 'kepi', color: 0xc8302a }, detail: ['belt'] }); comp.body.add(compT.root);
const mic = new THREE.Group(); scene.add(mic);
{ block(mic, 0x23262d, -0.05, 0.05, -0.08, 0.08, 0.035, -0.035, 0.008); const grid = new THREE.Mesh(new THREE.CircleGeometry(0.03, 10), basic(0x9aa0a8)); grid.position.set(0, 0.03, 0.037); mic.add(grid); }
const compW = makeToon({ shirt: 0xd6402e, hair: 0x6b4a2a, hat: { type: 'kepi', color: 0xc8302a }, detail: ['belt'] }); scene.add(compW.root);   // a pie, al final
const spray = Array.from({ length: 26 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.045 + 0.02 * (i % 3), 0), flat([0x8f8068, 0xc9bda2, 0x7d705c][i % 3])), 0.006); m.visible = false; scene.add(m); return m; });
const mounds = [1.45, -0.55, -4.1, -5.0].map(x => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10, 0, PI * 2, 0, PI / 2), GRAVEL_MAT), 0.012); m.visible = false; scene.add(m); return { m, x }; });
const smokeW = makeSmoke(14, 0xa9aeb8, 0.12, 0.7);
const puffStop = k.puffs(6), puffStop2 = k.puffs(6), puffEnter = k.puffs(5);

// =====================================================================================
// CORTE (x = 200)
// =====================================================================================
surface(scene, tex.grass({}, 12, 4), 40, 14, CX, 0.0, -7.2, true);
hills(scene, CX, -16, [[-10, 6, 0x9fcf96], [-2, 7, 0x8fbf86], [8, 6.5, 0x9fcf96]]);
for (let i = 0; i < 6; i++) k.tree(CX - 5 + i * 2.1, -4 - (i % 2) * 1.5, { h: 1.8 + (i % 3) * 0.4, pine: i % 2 === 0, leaf: 0x4f9a45 });
for (const [x, y, s] of [[-3, 4.2, 0.8], [2.5, 5, 0.9], [6, 3.6, 0.7]]) k.cloud(CX + x, y, -10, s);
{ const em = new THREE.MeshBasicMaterial({ map: earthMap }); earthMap.repeat.set(0.5, 0.5);
  const e = k.poly(scene, [[CX - 8, 0], [CX + 8, 0], [CX + 8, -9], [CX - 8, -9]], em, 0.04); e.position.z = 0;
  const asp = k.poly(scene, [[CX - 8, 0], [CX - 1.9, 0], [CX - 1.9, -0.26], [CX - 8, -0.26]], 0x50555f, 0.04); asp.position.z = 0.01;
  const gm = new THREE.MeshBasicMaterial({ map: gravelMap() }); gm.map.repeat.set(1.6, 1.6);
  const gr = k.poly(scene, [[CX - 1.9, 0], [CX + 1.9, 0], [CX + 1.9, -1.2], [CX - 1.9, -0.12]], gm, 0.04); gr.position.z = 0.012;
  // tapa de arriba (piso que se aleja)
  k.plane(scene, 0x50555f, 6.1, 1.4, CX - 4.95, 0.002, -0.7, true);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.4), GRAVEL_MAT); top.rotation.x = -PI / 2; top.position.set(CX, 0.003, -0.7); top.receiveShadow = true; scene.add(top);
  k.plane(scene, 0x8a6a4a, 6.1, 1.4, CX + 4.95, 0.002, -0.7, true); }
const ruler = new THREE.Group(); ruler.position.set(CX + 1.72, 0, 0.06); scene.add(ruler);
{ picture(ruler, 0.16, 1.2, 0, -0.6, 0, (q, W, H) => { q.fillStyle = '#ffd23a'; q.fillRect(0, 0, W, H); q.fillStyle = '#1e1428'; for (let i = 0; i <= 12; i++) q.fillRect(0, i / 12 * (H - 4), i % 5 ? W * 0.45 : W * 0.8, 4); q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(3, 3, W - 6, H - 6); }, 64);
  const lab = k.sign('1,2 m', 0.62, 0.26, { bg: '#ffffff', fg: '#d6302a' }); lab.position.set(-0.48, -0.62, 0.02); ruler.add(lab); }
ruler.scale.setScalar(0.001);
const cw = makeWheel(scene, CX - 2.7, 0.45, 0.45);
const cwBody = new THREE.Group(); scene.add(cwBody);
{ block(cwBody, 0x2b2f3a, -1.6, 1.6, 0.35, 0.52, 0.2, -0.4, 0.012); block(cwBody, 0x2a5ea8, -1.6, 1.6, 0.62, 1.5, 0.3, -0.5, 0.02);
  const mg = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 8, 20, PI), flat(0x23262d)), 0.01); mg.position.set(0, 0, 0.45); cwBody.add(mg); }
const stones = Array.from({ length: 16 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.045 + 0.025 * ((i * 7) % 3), 0), flat([0x8f8068, 0xc9bda2, 0x7d705c, 0xb5a78a][i % 4])), 0.007); m.visible = false; scene.add(m); return m; });
const arrows = [0, 1].map(i => { const g = new THREE.Group(); scene.add(g);
  k.poly(g, [[0, 0], [0.22, 0.13], [0.22, 0.05], [0.55, 0.05], [0.55, -0.05], [0.22, -0.05], [0.22, -0.13]], 0xe0302a, 0.025); g.visible = false; return g; });
const goArrow = new THREE.Group(); scene.add(goArrow);
k.poly(goArrow, [[0.55, 0], [0.33, 0.14], [0.33, 0.06], [0, 0.06], [0, -0.06], [0.33, -0.06], [0.33, -0.14]], 0x3fbf5a, 0.025); goArrow.visible = false;
const gaugeC = makeGauge(scene, 0.34); gaugeC.g.position.set(CX + 2.3, 0.95, 0.8);
block(scene, 0x7a4b2a, CX + 2.27, CX + 2.33, 0, 0.6, 0.77, 0.71, 0.008);

// =====================================================================================
// CABINA (x = 300)
// =====================================================================================
k.plane(scene, 0x4a505c, 4, 3, CB, 0.001, 0, true);
block(scene, 0x2a5ea8, CB - 1.6, CB - 0.65, 0, 2.6, -0.7, -0.85, 0.016); block(scene, 0x2a5ea8, CB + 0.65, CB + 1.6, 0, 2.6, -0.7, -0.85, 0.016);
block(scene, 0x2a5ea8, CB - 0.65, CB + 0.65, 0, 1.55, -0.7, -0.85, 0.016); block(scene, 0x2a5ea8, CB - 0.65, CB + 0.65, 2.25, 2.6, -0.7, -0.85, 0.016);
block(scene, 0x23446f, CB - 1.6, CB + 1.6, 2.6, 2.75, 1.2, -0.85, 0.016);
for (const sd of [-1, 1]) block(scene, 0x2a5ea8, CB + sd * 1.6 - 0.08, CB + sd * 1.6 + 0.08, 0, 2.6, 1.2, -0.85, 0.016);
const outside = new THREE.Group(); scene.add(outside);
k.plane(scene, 0xbfe6f7, 6, 4, CB, 1.8, -3.0);
for (let i = 0; i < 8; i++) { const tr = k.tree(CB - 6 + i * 1.6, -2.2 - (i % 2) * 0.4, { pine: true, h: 1.9 + (i % 3) * 0.3, leaf: 0x3f8a4a }); outside.add(tr); }
block(scene, 0x2b2f3a, CB - 1.5, CB + 1.5, 0, 1.0, 1.0, 0.62, 0.018);                             // tablero
const dashL = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.07), new THREE.MeshBasicMaterial({ color: 0x3a7a4a })); m.position.set(CB - 1.25 + i * 0.13, 0.85, 1.003); scene.add(m); return m; });
const gaugeB = makeGauge(scene, 0.26); gaugeB.g.position.set(CB + 0.72, 1.22, 0.82); gaugeB.g.rotation.x = -0.25;
const swB = new THREE.Group(); swB.position.set(CB, 1.0, 0.5); swB.rotation.x = -0.75; scene.add(swB);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.035, 8, 28), flat(0x23262d)), 0.01); swB.add(ring); block(swB, 0x23262d, -0.27, 0.27, -0.015, 0.015, 0.02, -0.02, 0.004); block(swB, 0x23262d, -0.015, 0.015, -0.27, 0, 0.02, -0.02, 0.004); }
const driverB = makeToon({ shirt: 0x5fb0ea, hair: 0x2b2118, detail: ['collar'], trim: 0xffffff }); scene.add(driverB.root);
const sweat = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flat(0x7cc4f0)), 0.008); sweat.scale.y = 1.4; scene.add(sweat); sweat.visible = false;

// =====================================================================================
// PLAYA (x = 400)
// =====================================================================================
sandMap.repeat.set(10, 6);
surface(scene, sandMap, 50, 16, PX, 0.001, 2, true);
k.plane(scene, 0xc9a86a, 50, 2.2, PX, 0.002, -6.9, true);
const sea = k.plane(scene, 0x3f9fd6, 80, 60, PX, 0.0, -38, true); sea.position.y = -0.02;
const foam = Array.from({ length: 5 }, (_, i) => k.plane(scene, 0xffffff, 50, 0.12, PX, 0.004, -8 - i * 1.6, true));
{ const sun = new THREE.Mesh(new THREE.CircleGeometry(1.6, 28), basic(0xfff1a8)); sun.position.set(PX + 6, 9, -40); scene.add(sun); }
for (const [x, y, s] of [[-6, 6, 1], [3, 7.5, 1.2], [10, 6.4, 0.9]]) k.cloud(PX + x, y, -25, s);
k.birds([[PX - 2, 5.5, 2], [PX + 6, 6.2, 8]], -15);
{ const ug = new THREE.Group(); ug.position.set(PX + 2.6, 0, -2.2); scene.add(ug);
  block(ug, 0xf4f1e8, -0.03, 0.03, 0, 1.9, 0.03, -0.03, 0.006);
  for (let i = 0; i < 8; i++) { const seg = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.45, 8, 1, true, i / 8 * PI * 2, PI / 4), flat(i % 2 ? 0xffffff : 0xd6402e, { side: THREE.DoubleSide })), 0.012); seg.position.y = 2.0; ug.add(seg); }
  const towel = k.plane(ug, 0x3fbf5a, 0.8, 1.6, -0.9, 0.01, 0.6, true); towel.rotation.z = 0.3; }
{ const ball = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), flat(0xffd23a)), 0.012); ball.position.set(PX + 1.4, 0.18, -1.0); scene.add(ball);
  const bk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.22, 14), flat(0x2f6fb8)), 0.012); bk.position.set(PX - 3.8, 0.11, -1.4); scene.add(bk); }
for (let i = 0; i < 5; i++) { const tr = k.tree(PX - 10 + i * 5, -5.2, { h: 2.6, leaf: 0x4f9a45 }); }
const kidG = new THREE.Group(); kidG.scale.setScalar(0.8); scene.add(kidG);
const kid = makeToon({ shirt: 0xffd23a, hair: 0x6b4a2a, detail: [] }); kidG.add(kid.root);
const prints = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), new THREE.MeshBasicMaterial({ color: 0xb8975a })); m.rotation.x = -PI / 2; m.scale.set(0.7, 1.4, 1); m.visible = false; scene.add(m); return m; });
const kidPuffs = [k.puffs(4), k.puffs(4), k.puffs(4)];
const sweatK = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x7cc4f0)), 0.006); sweatK.scale.y = 1.4; scene.add(sweatK); sweatK.visible = false;

// ---------- signos ----------
/** Punto al costado (a la derecha en pantalla) de una cabeza. */
const RIGHT = v3(), SIDE = v3(), GL = {};
const side = (p, d) => { RIGHT.setFromMatrixColumn(k.camera.matrixWorld, 0); return SIDE.copy(p).addScaledVector(RIGHT, d); };
const bangC = k.glyph('!', '#ffd23a', 0.32), qC = k.glyph('?', '#ffd23a', 0.4), okD = k.glyph('✓', '#59c36a', 0.32), bangD = k.glyph('!', '#ffd23a', 0.32);

// =====================================================================================
// movimiento del camión
// =====================================================================================
const V0 = 5.2, TR0 = c[7] + 0.05, TSTOP = clavaT, ACC = V0 / (TSTOP - TR0), HOOK = 1.2, XTOP = -62;
const RD = TR0 - c[3], A2 = 2 * (V0 * RD - (1.8 - XTOP)) / (RD * RD);
const rampX = tau => tau < 0 ? 1.8 + V0 * tau : 1.8 + V0 * Math.min(tau, TSTOP - TR0) - 0.5 * ACC * Math.min(tau, TSTOP - TR0) ** 2;
const rampV = tau => tau < 0 ? V0 : Math.max(0, V0 - ACC * tau);
function truckX(t) {
  if (t < c[3]) return { x: rampX(t - HOOK), v: rampV(t - HOOK), lane: true, tau: t - HOOK };
  if (t < TR0) { const r = TR0 - t; return { x: 1.8 - (V0 * r - 0.5 * A2 * r * r), v: V0 - A2 * r, lane: false, tau: -1 }; }
  return { x: rampX(t - TR0), v: rampV(t - TR0), lane: true, tau: t - TR0 };
}
const sinkAt = x => 0.5 * clamp01((x - 4) / 31);
const dLaneZ = x => (laneZ(x + 0.05) - laneZ(x - 0.05)) / 0.1;
function poseTruck(t) {
  const s = truckX(t), x = s.x, z = laneZ(x), sink = s.lane ? sinkAt(x) : 0;
  const stopU = s.lane ? s.tau - (TSTOP - TR0) : -1;
  const shake = stopU > 0 ? 0.05 * Math.exp(-4 * stopU) * Math.cos(16 * stopU) : 0;
  const rumble = s.lane && s.v > 0.3 && x > 3.5 ? 0.012 * Math.sin(t * 37) + 0.008 * Math.sin(t * 53) : 0.006 * Math.sin(t * 29);
  truck.g.position.set(x, groundY(x) - sink + rumble, z);
  truck.g.rotation.set(0, -Math.atan(dLaneZ(x)), -ALPHA * clamp01((-1 - x) / 2) - shake);
  truck.wheels.forEach(w => { w.spin.rotation.z = -x / 0.45; });
  // calor de los frenos
  const heat = t < c[3] ? 0.85 : t < TR0 ? prog(t, frenoT - 0.4, recalT + 0.6) * 1.05 : 1.05 - 0.5 * prog(t, TSTOP, TSTOP + 12);
  truck.wheels.forEach((w, i) => w.set(i < 2 ? heat * 0.6 : heat, t));
  const braking = t >= c[3] && t < c[5] + 0.5 && t > frenoT - 0.3;
  truck.lights.forEach(m => m.color.set(braking ? 0xff3a2a : 0x7a1a1a)); truck.glowM.opacity = braking ? 0.55 + 0.1 * Math.sin(t * 9) : 0;
  return { ...s, z, sink };
}
function poseComp(t) {
  const on = (t >= c[1] - 0.05 && t < c[3]) || t >= c[13] - 0.05;
  comp.g.visible = on; compT.root.visible = on && t < c[3]; mic.visible = on && t < c[3];
  if (!on) return;
  if (t < c[3]) { const x = 13 + 0.9 * (t - c[1]); comp.g.position.set(x, groundY(x), 0); comp.g.rotation.set(0, 0, -ALPHA * clamp01((-1 - x) / 2)); comp.wheels.forEach(w => { w.spin.rotation.z = -x / 0.45; w.set(0, t); }); }
  else { comp.g.position.set(27, 0, 0.6); comp.g.rotation.set(0, 0, 0); }
}

// =====================================================================================
// posar todo
// =====================================================================================
function poseRuta(t) {
  const st = poseTruck(t); poseComp(t);
  const ON = !(t >= c[8] && t < c[10]) && !(t >= c[11] && t < c[13]);
  // camionero en la cabina
  const mainT = truck;
  L2W(mainT, 1.55, 1.72, 0.2, T.a);
  const gripL = L2W(mainT, 1.5, 1.66, 0.38, v3()), gripR = L2W(mainT, 1.5, 1.6, 0.02, v3());
  const lookFwd = L2W(mainT, 8, 2.0, 0.2, v3());
  const camLook = k.camera.position.clone();
  const nearCam = (t > 1.95 && t < 3.6) || (t > c[1] && t < 8.2) || (t > 18.0 && t < c[5]) || (t > 41.3 && t < 43.6) || t > c[14] - 0.1;
  const relief = t > TSTOP + 0.5;
  driver.pose(alive({ x: 1.0, y: 0.69 + (st.v > 0.3 && st.lane && st.x > 3.5 ? 0.03 * Math.abs(Math.sin(t * 23)) : 0), z: 0.2, face: PI / 2, crouch: 0.05,
    look: nearCam ? camLook : lookFwd, handL: gripL, wL: relief && t > c[14] ? 0 : 1, handR: gripR, wR: 1, lean: relief ? -0.05 : 0.08, blink: blinkAt(t, 0.3),
    ...moodAt(t, [[0, 'effort'], [2.0, 'angry'], [c[1], 'neutral'], [mejorT, 'happy'], [c[3], 'worried'], [frenoT, 'effort'], [c[5], 'worried'], [apareceT, 'surprised'], [c[7], 'effort'], [TSTOP, 'surprised'], [TSTOP + 0.6, 'happy']]) }, t, 0.3));
  mainT.wheelG.rotation.x = st.lane && st.tau > 0 && st.tau < 2.5 ? -0.5 * Math.sin(PI * clamp01(st.tau / 2.5)) : (t < c[3] && t < 3.5 ? -0.4 * win(t, 0, 3.5, 0.8) : 0);
  driver.head.getWorldPosition(T.hd);
  gaugeT.set(t < c[3] ? 0.7 + 0.02 * Math.sin(t * 19) : t < TR0 ? 0.3 + 0.62 * prog(t, c[3], 19.3) + 0.02 * Math.sin(t * 23) : 0.62 * (1 - prog(t, TR0, TSTOP)));
  GL.sweat = () => { const on = t > 17.2 && t < c[5]; sweat.visible = on; if (on) { const u = (t * 1.5) % 1; const p = side(T.hd, -0.32); sweat.position.set(p.x, p.y + 0.15 - 0.3 * u, p.z); } };
  GL.okD = () => k.glyphAt(okD, side(T.hd, 0.42), 0.0, 0.32, popIn(t, mejorT, c[2] - 0.1), 0.1 * Math.sin(t * 5));
  GL.bangD = () => k.glyphAt(bangD, side(T.hd, 0.42), 0.0, 0.32, popIn(t, apareceT, carrilT + 0.8), 0.1 * Math.sin(t * 7));
  // compañero
  if (t < c[3]) {
    const cg = L2W(comp, 1.5, 1.66, 0.38, v3()), micP = L2W(comp, 1.6, 2.12, 0.0, v3());
    compT.pose(alive({ x: 1.0, y: 0.69, z: 0.2, face: PI / 2, crouch: 0.05, look: t > 8.9 ? camLook : L2W(comp, 8, 2.0, 0.2, v3()), handL: cg, wL: 1,
      handR: micP, wR: win(t, gritaT - 0.4, c[3], 0.25), lean: -0.05 * win(t, ahiT, romperT + 0.5, 0.2), blink: blinkAt(t, 1.1),
      ...moodAt(t, [[0, 'neutral'], [gritaT - 0.2, 'worried'], [ahiT - 0.05, 'surprised'], [romperT, 'angry']]) }, t, 1.2));
    compT.hand(1, mic.position); mic.position.y += 0.05; mic.quaternion.copy(comp.g.quaternion);
    compT.head.getWorldPosition(T.hc);
  }
  GL.bangC = () => k.glyphAt(bangC, side(T.hc, 0.55), 0.0, 0.3, t < c[3] ? popIn(t, ahiT - 0.05, c[3] - 0.05) : 0, 0.12 * Math.sin(t * 9));
  // compañero a pie al final
  const endOn = t >= c[14] - 0.05;
  compW.root.visible = endOn;
  if (endOn) {
    const ex = TAPE1 + 2.9, ez = -1.5;
    compW.pose(alive({ x: ex, z: ez, face: -0.6, look: t < enterradoT + 0.3 ? V(TAPE1, 1.2, LZ) : k.camera.position.clone(), handR: V(ex + 0.12, 1.75, ez + 0.05), wR: win(t, c[14] + 0.1, END + 1, 0.25),
      tilt: 0.12 * Math.sin(t * 6), blink: blinkAt(t, 0.8), ...moodAt(t, [[0, 'surprised'], [intactoT, 'happy']]) }, t, 2));
    compW.head.getWorldPosition(T.hk);
  }
  GL.qC = () => k.glyphAt(qC, side(T.hk, -0.45), 0.0, 0.22, endOn ? popIn(t, c[14] + 0.15, END + 1) : 0, 0.15 * Math.sin(t * 6));
  // grava que salta y montículos
  const inG = st.lane && st.x > 3.5 && st.v > 0.25;
  spray.forEach((m, i) => { const w = mounds[i % 4]; const u = ((t * 1.9 + i * 0.137) % 1); m.visible = inG; if (!inG) return;
    L2W(truck, w.x - 0.3 - 0.9 * u, 0.2, (i % 2 ? 1 : -1) * (0.9 + 0.15 * u), T.b);
    m.position.set(T.b.x, groundY(st.x) + 0.05 + (1.2 + 0.4 * (i % 3)) * u * (1 - u) * 2 * Math.min(1, st.v / 3), T.b.z); m.rotation.set(t * 5 + i, t * 3, 0); });
  mounds.forEach(({ m, x }) => { const kk = st.lane ? clamp01(st.sink / 0.35) : 0; m.visible = kk > 0.02 && ON; if (!m.visible) return; L2W(truck, x + 0.5, 0, 0.9, T.b); m.position.set(T.b.x, 0.02, T.b.z); m.scale.set(0.9 + 0.4 * kk, 0.7 * kk, 1.6); });
  // humo de frenos
  if (ON && (t < c[3] || (t > recalT - 0.6 && t < c[5] + 0.3) || (t > TSTOP - 0.2))) smokeW.run(t, 0, END, (tb, o) => L2W(truck, -0.55, 0.6, 1.05, o), { life: 1.3, rise: 1.1, grow: 2.4, spread: 0.35, drift: [-0.6, 0, 0.3] }); else smokeW.hide();
  puffStop(t, TSTOP, truckX(TSTOP).x + 2.0, laneZ(TSTOP) + 0.4 + LZ, 1, 0.15); puffStop2(t, TSTOP + 0.05, truckX(TSTOP).x + 1.6, LZ - 1.0, 1, 0.2);
  puffEnter(t, HOOK + 0.8, 6, LZ + 1.2, -1, 0.1);
  // cinta y carteles
  const tk = prog(t, 42.15, 43.1); tape.visible = t > 41.6 && ON; tape.scale.x = Math.max(0.001, tk);
  tapeSigns[0].visible = t > 41.6 && t < c[11] && ON; tapeSigns[1].visible = t > 42.95 && t < c[11] && ON; tapeSigns[1].scale.setScalar(Math.max(0.001, back(lin(t, 42.95, 43.25))));
  const es = t < c[6] ? 0 : back(lin(t, apareceT - 0.35, apareceT)); escSign.scale.setScalar(Math.max(es, 0.001));
  const og = t >= c[13] ? back(lin(t, rampaT - 0.6, rampaT - 0.2)) : 0; ogSign.scale.setScalar(Math.max(og, 0.001));
  // autos del cruce
  cars.forEach((car, i) => { const dir = i % 2 ? -1 : 1, lane = dir > 0 ? 48.5 : 51.5, span = 26, u = ((t * 3.2 + Math.floor(i / 2) * 8 + (i % 2) * 3) % span + span) % span;
    car.position.set(lane, 0, dir > 0 ? -22 + u : 4 - u); car.rotation.y = dir > 0 ? -PI / 2 : PI / 2; });
  tlL.forEach(([m, col], i) => m.color.set(i === 2 ? col : 0x3a3f4a));
}

function poseCorte(t) {
  const segA = t >= c[8] - 0.05 && t < c[10] + 0.05, segB = t >= c[12] - 0.05 && t < c[13] + 0.05;
  const on = segA || segB;
  let wx;
  if (segA) { const u = lin(t, c[8], c[10] - 0.2); wx = CX - 2.5 + 3.75 * (1 - (1 - u) ** 1.6); }
  else { const u = lin(t, c[12], comeT + 0.6); wx = CX + 0.55 + 0.7 * (1 - (1 - u) ** 2); }
  const d = clamp01((wx - (CX - 1.9)) / 3.8), sink = 0.56 * d;
  const vel = segA ? (1 - lin(t, c[8], c[10])) : (1 - prog(t, fuerzaT, comeT + 0.6));
  cw.g.position.set(wx, 0.45 - sink + 0.01 * Math.sin(t * 31) * vel, 0.45); cw.spin.rotation.z = -(wx - CX) / 0.45; cw.set(0.5, t);
  cwBody.position.set(wx, 0.45 - sink, 0); cwBody.visible = on;
  stones.forEach((m, i) => { m.visible = on && d > 0.05; if (!m.visible) return;
    const row = i % 4, col = Math.floor(i / 4), pile = 0.3 + 0.9 * d, jig = 0.015 * Math.sin(t * 20 + i * 3) * vel;
    m.position.set(wx + 0.38 + col * 0.11 * pile + jig, -0.02 + (0.05 + row * 0.07) * pile * (1 - col * 0.18) - 0.05, 0.7 + (i % 3) * 0.04); m.rotation.set(t * 4 * vel + i, i, 0); });
  arrows.forEach((g, i) => { const kk = segB ? popIn(t, fuerzaT - 0.3 + i * 0.12, c[13]) : 0; g.visible = kk > 0.01; g.position.set(wx + 0.95, -0.1 - i * 0.22, 0.78); g.scale.setScalar(Math.max(kk, 0.001)); });
  const ga = segB ? popIn(t, c[12] + 0.3, c[13]) * (1 - 0.85 * prog(t, fuerzaT, velocT + 0.3)) : 0; goArrow.visible = ga > 0.01; goArrow.position.set(wx - 0.3, 1.75 - sink, 0.6); goArrow.scale.set(Math.max(ga, 0.001), Math.max(Math.min(ga * 3, 1), 0.001), 1);
  const rs = segA ? popIn(t, metroT - 0.5, c[10] + 0.3) : 0; ruler.scale.setScalar(Math.max(rs, 0.001));
  gaugeC.g.visible = !segA;
  gaugeC.set(segB ? 0.62 * (1 - prog(t, comeT - 0.4, velocT + 0.3)) + 0.02 * Math.sin(t * 17) * (1 - prog(t, comeT, velocT)) : 0.6);
}

function poseCabina(t) {
  const on = t >= 18.05 && t < c[5] + 0.05;
  driverB.root.visible = on; if (!on) { sweat.visible = false; return; }
  outside.position.x = -((t * 2.6) % 1.6);
  dashL.forEach((m, i) => m.material.color.set(Math.sin(t * 8 + i * 1.7) > 0.2 ? 0xffb020 : 0x3a7a4a));
  const hl = V(CB - 0.25, 1.04, 0.5), hr = V(CB + 0.25, 1.02, 0.5);
  driverB.pose(alive({ x: CB, y: 0.08, z: 0.0, face: 0, crouch: 0.25, lean: -0.12, squash: 1 - 0.02 * Math.abs(Math.sin(t * 6)), look: t < 18.8 ? V(CB, 1.5, 3) : V(CB + 0.7, 1.1, 0.8),
    handL: hl, wL: 1, handR: hr, wR: 1, blink: blinkAt(t, 0.1), ...moodAt(t, [[0, 'effort'], [casiT, 'worried']]) }, t, 0.6));
  swB.rotation.z = 0.08 * Math.sin(t * 7);
  gaugeB.set(0.5 + 0.42 * prog(t, 18.2, 19.4) + 0.02 * Math.sin(t * 23));
  driverB.head.getWorldPosition(T.hd2);
  sweat.visible = true; const u = (t * 1.5) % 1; sweat.position.set(T.hd2.x + 0.26, T.hd2.y + 0.18 - 0.3 * u, T.hd2.z + 0.2);
}

function posePlaya(t) {
  const on = t >= c[11] - 0.05 && t < c[12] + 0.05;
  kidG.visible = on; if (!on) { prints.forEach(m => { m.visible = false; }); sweatK.visible = false; return; }
  foam.forEach((m, i) => { m.position.z = -8 - ((i * 1.6 + t * 0.8) % 8); m.material.color.setHSL(0, 0, 1); });
  const t0 = c[11] - 0.3, x0 = PX - 3.0, sp = 0.85, rate = 2.6;
  const xw = x0 + sp * (t - t0), ph = (t - t0) * rate;
  const sinkY = -0.07 - 0.05 * Math.abs(Math.sin(ph * PI));
  kid.pose(alive({ x: xw / 0.8, y: sinkY / 0.8, z: 0.6 / 0.8, face: PI / 2 - 0.35, walk: 1, phase: ph, stride: 0.62, lean: 0.22, look: t < pasoT ? V(xw + 1.5, 0.9, 2.5) : k.camera.position.clone(),
    blink: blinkAt(t, 0.5), ...moodAt(t, [[0, 'effort'], [hundeT, 'worried'], [dobleT, 'effort']]) }, t, 0.9));
  kid.head.getWorldPosition(T.hk);
  // pisadas y polvo en cada paso
  const nStep = Math.floor(ph * 2);
  prints.forEach((m, i) => { const s = nStep - i; m.visible = s >= 0; if (!m.visible) return; const ts = t0 + s / (2 * rate); m.position.set(x0 + sp * (ts - t0) + 0.05, 0.004, 0.6 + (s % 2 ? 0.07 : -0.07)); });
  for (let j = 0; j < 3; j++) { const s = nStep - j, ts = t0 + s / (2 * rate); if (s >= 0) kidPuffs[s % 3](t, ts, x0 + sp * (ts - t0) + 0.05, 0.6, -1, 0.05); }
  sweatK.visible = t > pasoT - 0.3; if (sweatK.visible) { const u = (t * 1.6) % 1; sweatK.position.set(T.hk.x + 0.22, T.hk.y + 0.12 - 0.25 * u, T.hk.z + 0.15); }
}

// ---------- cámara ----------
const TR = [];
const Sh = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
/** Toma que sigue a algo: fol(t, out) da el punto; d y ld son desplazamientos de la cámara y de la mirada. */
const trk = (t, fol, d, ld, o = {}) => { const s = Sh(t, [0, 0, 0], [0, 0, 0], o); TR.push([s, fol, d, ld]); return s; };
const fTruck = (t, o) => o.copy(truck.g.position);
const fCab = (t, o) => L2W(truck, 1.0, 0, 0.2, o).setY(truck.g.position.y);
const fGauge = (t, o) => L2W(truck, 1.82, 1.7, -0.35, o);
const fWheel = (t, o) => L2W(truck, -0.55, 0.45, 0.9, o);
const fComp = (t, o) => L2W(comp, 1.0, 0, 0.2, o).setY(comp.g.position.y);
const fKid = (t, o) => o.set(PX - 3.0 + 0.85 * (t - c[11] + 0.3), 0, 0.6);
const fCW = (t, o) => cw.g.getWorldPosition(o);
const gY = groundY(OGX);
const shots = [
  trk(0, fTruck, [6.6, 2.5, 7.2], [-0.5, 1.3, -0.6]),
  trk(2.0, fCab, [2.6, 2.15, 1.25], [0.3, 2.0, 0.1]),
  trk(3.55, fTruck, [4.2, 3.0, 9.6], [-1.2, 0.9, -0.4]),
  trk(5.1, fTruck, [1.6, 1.6, 4.2], [-0.9, 0.2, 0.9]),
  trk(c[1], fCab, [2.1, 2.1, 0.95], [0.25, 2.0, 0.1]),
  trk(7.3, fCab, [2.7, 2.3, 1.6], [0.25, 2.0, 0.05]),
  trk(8.7, fComp, [2.6, 2.15, 1.25], [0.3, 2.0, 0.1], { glide: true }),
  trk(10.15, fComp, [2.5, 2.1, 1.05], [0.25, 2.0, 0.1]),
  Sh(c[3], [-40, 7.2, 10], [-59, 9.6, -1]),
  trk(13.35, fTruck, [5.2, 1.8, 7.0], [-0.8, 1.1, 0]),
  trk(14.55, fTruck, [-11.5, 4.2, 5.0], [-5.4, 1.4, 0.3]),
  trk(c[4], fWheel, [0.55, 0.3, 2.0], [0, 0, 0]),
  trk(17.3, fTruck, [3.4, 1.5, 5.0], [-0.3, 0.9, 0.6]),
  trk(18.1, fCab, [3.2, 1.8, 1.3], [0.65, 1.85, 0.1]),
  trk(18.85, fGauge, [0.9, 0.06, 0.12], [0, 0, 0]),
  trk(c[5], fTruck, [7.6, 1.5, 3.4], [0, 1.3, 0]),

  Sh(20.6, [43, 2.6, 7.0], [54, 1.2, -1.0], { glide: true }),
  Sh(21.7, [44.5, 2.4, 9.8], [49.8, 1.0, 0.0], { glide: true }),
  Sh(23.0, [47.6, 1.6, 6.8], [50.0, 0.8, 0]),
  trk(c[6], fTruck, [7.0, 1.2, 4.5], [0, 1.3, 0]),
  Sh(25.0, [3.4, 2.6, 5.0], [-0.4, 2.3, -2.7]),
  Sh(26.2, [6.5, 3.6, 3.2], [11, 0.0, -3.6]),
  trk(27.35, fTruck, [5.5, 2.0, 5.0], [-0.6, 1.2, 0]),
  trk(c[7], fTruck, [3.0, 2.7, 9.0], [-0.8, 0.9, -0.5]),
  trk(29.8, fTruck, [1.5, 1.6, 4.6], [-1.5, 0.4, 0.9]),
  Sh(c[8], [CX - 0.4, 0.3, 12.5], [CX - 0.4, -0.3, 0], { cut: true }),
  Sh(33.0, [CX - 1.2, 0.05, 4.4], [CX - 1.2, -0.15, 0]),
  Sh(35.0, [CX + 1.0, -0.2, 4.8], [CX + 1.0, -0.45, 0], { glide: true }),
  trk(c[9], fCW, [0.4, 0.25, 3.0], [0.15, -0.15, -0.45]),
  Sh(37.7, [CX + 1.5, -0.45, 3.2], [CX + 1.5, -0.55, 0]),
  trk(c[10], fTruck, [4.6, 3.1, 10], [0.2, 1.0, -0.4], { cut: true }),
  trk(40.25, fTruck, [6.2, 1.4, 4.8], [0, 0.9, 0]),
  trk(41.0, fTruck, [6.0, 1.5, 4.4], [1.0, 1.2, 0]),
  Sh(43.15, [TAPE1 - 1.2, 2.6, 4.2], [TAPE1 + 0.6, 1.0, -2.4], { glide: true }),
  trk(c[11], fKid, [2.3, 1.05, 4.6], [0.4, 0.65, 0], { cut: true }),
  trk(45.3, fKid, [1.6, 0.7, 3.0], [0.3, 0.55, 0]),
  trk(46.6, fKid, [1.3, 1.1, 2.1], [0.12, 0.95, 0]),
  trk(c[12], fCW, [0.9, 0.3, 3.6], [0.4, -0.05, -0.45], { cut: true }),
  trk(49.6, fCW, [0.8, 0.1, 2.1], [0.55, -0.05, -0.3]),
  trk(50.9, fCW, [1.4, 0.45, 3.7], [1.3, 0.25, -0.3]),
  Sh(52.1, [CX + 2.3, 0.95, 2.3], [CX + 2.3, 0.95, 0.8]),
  Sh(c[13], [-6, 3.8, 11], [-24, 4.5, 0], { cut: true }),
  Sh(54.6, [OGX + 5, gY + 3.4, 12.5], [OGX, gY + 2.6, 3.0], { glide: true }),
  Sh(56.2, [OGX + 1.5, gY + 2.9, 10.6], [OGX, gY + 2.4, 3.0]),
  Sh(57.6, [OGX + 6, gY + 4.5, 13], [OGX - 4, gY + 3.0, 0]),
  Sh(59.2, [TAPE1 + 2.6, 2.5, 6.4], [TAPE1 + 1.9, 1.1, -2.0], { glide: true }),
  Sh(60.65, [45.8, 2.2, 8.2], [50.2, 0.9, -1.0]),
];
const camF = k.shots(shots);

// ---------- carteles (3 grandes, ninguno antes de 2,5 s) ----------
const multi = (o, size = 80) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: 'SIN FRENOS', big: true, off: [540, 330], from: 2.55, to: 5.1 }), 96);
tag({ text: 'Freno', at: () => L2W(truck, -0.55, 0.45, 1.08, T.d), off: [-150, -300], from: c[4] + 0.1, to: 17.25 });
tag({ text: 'Curva cerrada', at: () => T.d.set(55.2, 1.6, -0.6), off: [-300, -280], from: curvaT + 0.2, to: 21.65 });
tag({ text: 'Fuerza', at: () => T.d.set(cw.g.position.x + 1.2, -0.15, 0.8), off: [-140, -300], from: fuerzaT, to: 51.95 });
multi(tag({ text: 'EN 26 METROS', big: true, off: [540, 330], from: 42.55, to: c[11] - 0.05 }), 92);
multi(tag({ text: 'OREGÓN, 1977', big: true, off: [540, 330], from: oregonT - 0.1, to: c[14] - 0.1 }), 92);

// ---------- sonidos ----------
sfx(0.02, 'roll', 0.45); sfx(HOOK + 1.6, 'roll', 0.55); sfx(meteT, 'puff', 0.4);
sfx(ahiT, 'pop', 0.45);
sfx(frenoT, 'hiss', 0.45); sfx(recalT, 'hiss', 0.5); sfx(casiT - 0.05, 'tap', 0.4);
sfx(apareceT, 'pop', 0.45); sfx(mete7T, 'roll', 0.6); sfx(hundT, 'puff', 0.5);
sfx(entierranT, 'roll', 0.5);
sfx(clavaT - 0.02, 'riser_to', 0.9); sfx(clavaT, 'boom', 0.5); sfx(clavaT + 0.03, 'thud', 0.7);
sfx(pasoT, 'puff', 0.35); sfx(hundeT, 'puff', 0.35);
sfx(empujarT, 'roll', 0.45); sfx(velocT, 'thud', 0.5);
sfx(oregonT, 'pop', 0.4);
sfx(enterradoT, 'thud', 0.5); sfx(intactoT, 'pop', 0.5);

k.follow(t => t < c[8] || (t >= c[10] && t < c[11]) || t >= c[13] ? truck.g.position : t < c[10] ? cw.g.position : t < c[12] ? T.hk : cw.g.position);
k.run(t => {
  poseRuta(t); poseCorte(t); poseCabina(t); posePlaya(t);
  for (const [s, fol, d, ld] of TR) { fol(t, T.a); s.pos[0] = T.a.x + d[0]; s.pos[1] = T.a.y + d[1]; s.pos[2] = T.a.z + d[2]; s.look[0] = T.a.x + ld[0]; s.look[1] = T.a.y + ld[1]; s.look[2] = T.a.z + ld[2]; }
  // los signos van al costado de la cabeza según la cámara de ESTE cuadro
  camF(t);
  for (const g of ['okD', 'bangD', 'bangC', 'qC', 'sweat']) if (GL[g]) GL[g]();
});
