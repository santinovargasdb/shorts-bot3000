// Episodio: por qué los aviones de pasajeros tiran combustible antes de un aterrizaje de emergencia
// (canal En 60 Segundos, lote 5, variante control). Caso real: Delta 89, Los Ángeles, 14-ene-2020 (sin víctimas graves:
// irritaciones leves, nadie al hospital). Decorados lado a lado en x:
//   PATIO (0: la escuela, los niños, la maestra, la mesa; el avión pasa bajo soltando combustible),
//   CIELO (1000: el avión gigante en vuelo sobre el mar, el avión chico que da vueltas, la regla de 1.800 m),
//   PISTA (2000: el avión sobre la báscula, carteles 350 t / MÁX 250 t, rueda y golpe del aterrizaje),
//   CABINA (3000: los pilotos y el parlante de control).
//
// LISTA DE TOMAS (una cada ~1,2-2,5 s; [E] = qué suma cada eslabón)
//  0,0  patio: la cámara ya viaja; el avión pasa bajo con dos chorros; los niños miran arriba (sin cartel)
//  1,8  zoom a la punta del ala con el chorro; 3,0 niños con gotas; 4,3 la maestra los llama
//  5,4  cartel "NO FUE UNA FUGA" sobre el cielo; 6,9 zoom a la válvula                         [E] a propósito
//  8,5  CORTE cielo: el avión sube; 9,5 el motor cercano echa humo y chispas; 10,5 se inclina y gira [E] motor
// 11,4  CORTE cabina; 12,3 el parlante "¿ESPERAR O TIRAR?"; 13,9 copiloto; 15,2 capitán; 16,4 "NEGATIVO"  [E] la respuesta
// 17,0  CORTE cielo: alas en rayos X llenas de combustible; 18,2 el mar abajo; 19,4 el ala se comba    [E] pesado
// 20,9  el avión chico que da vueltas atrás; 23,2 punta sin válvula (X roja); 24,7 vuelta completa      [E] no todos
// 26,2  el gigante de frente; 28,0 la punta del ala; 29,0 la válvula se abre; 30,4 / 31,6 los chorros   [E] el truco
// 33,3  plano alto: el mar, la ciudad lejos; 35,4 regla "1.800 m" del mar al avión                    [E] la regla
// 37,3  la estela se deshace en gotitas que desaparecen; 38,8 plano general                            [E] se dispersa
// 40,2  CORTE patio: el avión bajo sobre las casas; 41,7 chorros; 42,7 la ciudad desde arriba           [E] bajo
// 44,0  los niños se tapan; 45,2 se rascan; 46,8 ✓ nadie al hospital; 48,0 CORTE pista: la rueda      [E] el motivo
// 50,0  el avión en la báscula; 51,5 "350 t"; 54,0 "MÁX 250 t"; 56,0 "100 TONELADAS"; 57,2 alas amarillas [E] el porqué
// 57,6  el avión rueda; 59,3 ruedas girando; 60,5 cae a la pista; 61,1 el tren se aplasta, polvo          [E] el golpe
// 63,4  CORTE patio: el niño sobre la mesa con la mochila de piedras; 64,9 salta; 66,1 rodillas         [E] analogía
// 67,6  cartel "LOS ÁNGELES, 2020 / US$ 78,75 MILLONES"; 71,3 vuelve el cuadro 0 (loop)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, windowPic, hills } from '/lib/decor.js';

const k = await setup('combustible');
const { scene, c, at, END, sfx, tag } = k;
const SKX = 1000, RX = 2000, CX = 3000;
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), c: v3(), d: v3(), k1: v3(), k2: v3(), k3: v3(), tc: v3(), hp1: v3(), hp2: v3() };

// ---------- tiempos ----------
const rocioT = at('roci'), combT = at('combustible'), patioT = at('patio'), conT = at('con', 4.0);
const fugaT = at('fuga', c[1]), soltoT = at('solto', c[1]);
const motorT = at('motor', c[2]), fallaT = at('falla', c[2]), vueltaT = at('el', 10.3);
const pregT = at('pregunta', c[3]), esperarT = at('esperar', c[3]), pilotoT = at('el', 15.0), negT = at('negativo', c[3]);
const cargT = at('cargado', c[4]), oceT = at('oceano', c[4]), pesaT = at('pesa', c[4]);
const pasilloT = at('pasillo', c[5]), tirarloT = at('tirarlo', c[5]), quemT = at('quemarlo', c[5]);
const giganteT = at('gigante', c[6]), trucoT = at('tiene', c[6]);
const abreT = at('abre', c[7]), puntasT = at('puntas', c[7]), chorrosT = at('el', 31.3);
const lejosT = at('lejos', c[8]), milT = at('mil', c[8]);
const dispT = at('dispersa', c[9]), sueloT = at('antes', c[9]);
const sueltaT = at('suelta', c[10]), ciudadT = at('encima', c[10]);
const terminanT = at('terminan', c[11]), irritT = at('irritaciones', c[11]);
const nadieT = at('nadie', c[12]), motivoT = at('y', 47.8), ruedasT = at('ruedas', c[12]);
const despegaT = at('despega', c[13]), tresT = at('trescientas', c[13]), peroT = at('pero', c[13]), dosT = at('doscientas', c[13]);
const cienT = at('cien', c[14]), difT = at('diferencia', c[14]);
const ruedanT = at('ruedan', c[15]), alAterrT = at('al', 60.3), recibenT = at('reciben', c[15]), pesoT = at('todo', c[15]);
const mesaT = at('mesa', c[16]), mochilaT = at('mochila', c[16]), rodillasT = at('rodillas', c[16]), caerT = at('caer', c[16]);
const lluviaT = at('lluvia', c[17]), pagoT = at('pago', c[17]), millT = at('millones', c[17]);
const loopT = c[18], pesoFT = at('peso', c[18]);

// =====================================================================================
// piezas reutilizables
// =====================================================================================
const TIRE_C = 0x2b2f3a;
function makeWheel(parent, R, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const spin = new THREE.Group(); g.add(spin);
  const tire = outlined(new THREE.Mesh(new THREE.TorusGeometry(R * 0.74, R * 0.26, 14, 40), flat(TIRE_C)), 0.014); spin.add(tire);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(R * 0.5, 24), basic(0xc9ced6)); hub.position.z = R * 0.2; spin.add(hub);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, b = new THREE.Mesh(new THREE.CircleGeometry(R * 0.07, 8), INK); b.position.set(Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3, R * 0.21); spin.add(b); }
  const hub2 = hub.clone(); hub2.position.z = -R * 0.2; hub2.rotation.y = PI; spin.add(hub2);
  return { g, spin };
}
/** Avión de dos pasillos de caricatura, mirando a +x; centro del fuselaje en (0,0,0). */
function makePlane({ body = 0xf4f1e8, stripe = 0xd6402e, stripe2 = 0x2f6fb8, s = 1, small = false } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(s); scene.add(g);
  const R = small ? 0.5 : 0.72, L = small ? 5.0 : 7.2, span = small ? 3.0 : 4.4;
  const fus = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(R, L, 10, 24), flat(body)), 0.03); fus.rotation.z = PI / 2; g.add(fus);
  for (const sd of [1, -1]) {
    const st = k.plane(g, stripe, L + 0.2, R * 0.18, 0, -R * 0.17, sd * (R - 0.008)); if (sd < 0) st.rotation.y = PI;
    const st2 = k.plane(g, stripe2, L + 0.2, R * 0.07, 0, -R * 0.33, sd * (R - 0.02)); if (sd < 0) st2.rotation.y = PI;
    const n = small ? 11 : 16;
    for (let i = 0; i < n; i++) { const w = new THREE.Mesh(new THREE.CircleGeometry(R * 0.1, 12), basic(0x2b4a7a)); w.position.set(-L / 2 + 0.6 + i * (L - 1.4) / n, R * 0.16, sd * (R - 0.004)); if (sd < 0) w.rotation.y = PI; g.add(w); }
  }
  const nx = L / 2 + R * 0.55;
  const cw = k.poly(g, [[nx - 0.5 * R, R * 0.3], [nx - 0.02, R * 0.12], [nx - 0.08, R * 0.45], [nx - 0.5 * R, R * 0.55]], 0x2b4a7a, 0.03); cw.position.z = R * 0.72;
  const door = k.poly(g, [[L / 2 - 0.55, -R * 0.42], [L / 2 - 0.3, -R * 0.42], [L / 2 - 0.3, R * 0.5], [L / 2 - 0.55, R * 0.5]], 0xe6e1d3, 0.025); door.position.z = R + 0.004;
  // cola
  const fin = new THREE.Group(); fin.position.set(-L / 2 - R * 0.2, R * 0.5, 0); fin.rotation.z = 0.55; g.add(fin);
  block(fin, stripe, -0.55 * R / 0.72, 0.55 * R / 0.72, 0, 2.0 * R / 0.72, 0.06, -0.06, 0.02);
  block(g, 0xd9dde3, -L / 2 - R * 1.6, -L / 2 + R * 0.4, R * 0.15, R * 0.28, 2.0 * R / 0.72, -2.0 * R / 0.72, 0.016);
  // alas en flecha con motores, válvulas y tanques en rayos X
  const wings = [], nozzles = [], valves = [], tanks = [], engines = [];
  const tankMat = new THREE.MeshBasicMaterial({ color: 0xffc928, transparent: true, opacity: 0, depthWrite: false });
  for (const sd of [1, -1]) {
    const w = new THREE.Group(); w.position.set(0.3, -R * 0.55, 0); w.rotation.y = -sd * 0.45; g.add(w); wings.push(w);
    block(w, 0xd9dde3, -0.75 * R / 0.72, 0.75 * R / 0.72, -0.07, 0.07, sd > 0 ? span : 0, sd > 0 ? 0 : -span, 0.02);
    const tk = new THREE.Mesh(new THREE.BoxGeometry(1.1 * R / 0.72, 0.18, span * 0.7), tankMat); tk.position.set(0, 0, sd * span * 0.45); w.add(tk); tanks.push(tk);
    if (!small) { // motores (uno por ala)
      const en = new THREE.Group(); en.position.set(0.75, -0.42, sd * 1.55); w.add(en); engines.push(en);
      const cy = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 1.4, 22), flat(0xb9c4d0)), 0.02); cy.rotation.z = PI / 2; en.add(cy);
      const intake = new THREE.Mesh(new THREE.CircleGeometry(0.34, 22), INK); intake.rotation.y = PI / 2; intake.position.x = 0.71; en.add(intake);
      const spin = new THREE.Mesh(new THREE.CircleGeometry(0.1, 12), basic(0xc9ced6)); spin.rotation.y = PI / 2; spin.position.x = 0.72; en.add(spin);
      block(w, 0xd9dde3, 0.4, 0.9, -0.2, 0.0, sd * 1.55 + 0.05, sd * 1.55 - 0.05, 0.01);
    } else {
      const en = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.9, 18), flat(0xb9c4d0)), 0.016); en.rotation.z = PI / 2; en.position.set(0.5, -0.28, sd * 1.1); w.add(en);
    }
    const nz = new THREE.Object3D(); nz.position.set(-0.62 * R / 0.72, -0.08, sd * (span - 0.25)); w.add(nz); nozzles.push(nz);
    const vg = new THREE.Group(); vg.position.copy(nz.position); w.add(vg);
    const vb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.22, 12), flat(0x3a3f4a)), 0.01); vb.rotation.z = PI / 2; vb.position.x = -0.08; vg.add(vb);
    const flap = new THREE.Group(); flap.position.set(-0.19, 0, 0); vg.add(flap);
    block(flap, 0xffd23a, -0.02, 0.0, -0.07, 0.07, 0.07, -0.07, 0.008);
    valves.push(flap);
    if (small) { // punta sin válvula: X roja
      const x = picture(w, 0.5, 0.5, -0.1, 0.09, sd * (span - 0.4), (q, W, H) => { q.strokeStyle = '#d6302a'; q.lineCap = 'round'; q.lineWidth = 40; q.beginPath(); q.moveTo(30, 30); q.lineTo(W - 30, H - 30); q.moveTo(W - 30, 30); q.lineTo(30, H - 30); q.stroke(); }, 256);
      x.rotation.x = -PI / 2; x.material.depthTest = false; x.renderOrder = 9; x.visible = false; vg.userData.x = x; valves[valves.length - 1].userData.x = x;
      vg.visible = false;
    }
  }
  // tren de aterrizaje (solo se ve en la pista)
  const gearG = new THREE.Group(); g.add(gearG);
  const struts = [], bogies = [], wheels = [];
  for (const [gx, gz, gr, nw] of [[0.2, 1.0, 0.3, 2], [0.2, -1.0, 0.3, 2], [3.3, 0, 0.2, 1]]) {
    const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 12), flat(0xb9bec8)), 0.012); st.position.set(gx, -R, gz); gearG.add(st); struts.push(st);
    const bg = new THREE.Group(); bg.position.set(gx, -1.85 + gr, gz); gearG.add(bg); bogies.push(bg);
    if (nw === 2) block(bg, 0x7d8590, -0.45, 0.45, -0.04, 0.04, 0.05, -0.05, 0.01);
    for (let i = 0; i < nw; i++) { const wl = makeWheel(bg, gr, nw === 2 ? (i ? 0.32 : -0.32) : 0, 0, 0.12 * Math.sign(gz || 1)); wheels.push(wl); }
  }
  const setGear = (comp = 0, roll = 0) => {
    bogies.forEach((bg, i) => { const gr = i < 2 ? 0.3 : 0.2; bg.position.y = -1.85 + gr + comp; const top = -R * 0.8, bot = bg.position.y; struts[i].position.y = (top + bot) / 2; struts[i].scale.y = Math.max(0.05, top - bot); });
    wheels.forEach((wl, i) => { wl.spin.rotation.z = -roll / (i < 4 ? 0.3 : 0.2); });
  };
  setGear(0, 0);
  return {
    g, wings, nozzles, valves, tanks, tankMat, engines, gearG, setGear,
    nozzleWorld(i, out) { return nozzles[i].getWorldPosition(out); },
  };
}

/** Chorro o gotas: partículas que nacen en origin(tb) y caen/se abren. */
function makeJet(n, color, r, opacity = 0.85) {
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  return {
    hide() { list.forEach(m => { m.visible = false; }); },
    run(t, t0, t1, origin, { life = 1.4, fall = 1.2, back: bk = 0.6, spread = 0.25, grow = 1.6, fade = 1, fwd = 0 } = {}) {
      list.forEach((m, i) => {
        const u = (((t - t0) / life + i / n) % 1 + 1) % 1, tb = t - u * life;
        if (tb < t0 || tb > t1 || t < t0) { m.visible = false; return; }
        m.visible = true; origin(tb, T.tc);
        const s1 = Math.sin(i * 12.9898) * 0.5, s2 = Math.sin(i * 78.233) * 0.5;
        m.position.set(T.tc.x - bk * u + s1 * spread * u, T.tc.y - fall * u * u - 0.15 * u, T.tc.z + s2 * spread * u + fwd * u);
        m.scale.setScalar(0.6 + grow * u);
        m.material.opacity = opacity * (fade ? Math.min(1, (1 - u) * 2.2) : 1) * Math.min(1, u * 8);
      });
    },
  };
}
function makeSmoke(n, color, r, opacity = 0.75) {
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  return {
    hide() { list.forEach(m => { m.visible = false; }); },
    run(t, t0, t1, origin, { life = 1.6, rise = 0.6, drift = [-1, 0, 0], grow = 2.2, spread = 0.25 } = {}) {
      list.forEach((m, i) => {
        const u = (((t - t0) / life + i / n) % 1 + 1) % 1, tb = t - u * life;
        if (tb < t0 || tb > t1 || t < t0) { m.visible = false; return; }
        m.visible = true; origin(tb, T.tc);
        const s = Math.sin(i * 12.9898) * 0.5;
        m.position.set(T.tc.x + drift[0] * u + s * spread * u, T.tc.y + rise * u, T.tc.z + drift[2] * u + 0.05 * (i % 3));
        m.scale.setScalar(0.5 + grow * u); m.material.opacity = opacity * Math.sin(PI * Math.min(u * 1.3, 1));
      });
    },
  };
}

// =====================================================================================
// PATIO (x = 0)
// =====================================================================================
surface(scene, tex.tiles({ base: '#d9cdb6', line: '#bfae90', n: 4, seed: 11 }, 12, 8), 34, 22, 0, 0.001, 2, true);
// rayuela y círculo pintados
for (let i = 0; i < 4; i++) { const sq = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.3, 4), basic(0xffffff)); sq.rotation.x = -PI / 2; sq.rotation.z = PI / 4; sq.position.set(-3.6, 0.004, 1.6 - i * 0.5); scene.add(sq); }
{ const ring = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.08, 40), basic(0xffd23a)); ring.rotation.x = -PI / 2; ring.position.set(0.3, 0.004, 0.6); scene.add(ring); }
// la escuela
block(scene, 0xc5674a, -6, 6, 0, 3.8, -3.2, -5, 0.03);
block(scene, 0x6d4a3a, -6.2, 6.2, 3.8, 4.05, -3.0, -5.1, 0.03);
picture(scene, 12, 3.8, 0, 1.9, -3.18, (g, W, H) => {
  g.fillStyle = '#c5674a'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#b25a40'; for (let j = 0; j < 30; j++) for (let i = 0; i < 46; i++) if ((i + j) % 3 === 0) g.fillRect(i * 22 + (j % 2) * 11, j * 13, 20, 4);
  const win = (x, y, w, h) => { g.fillStyle = '#9fd0ea'; g.fillRect(x, y, w, h); g.fillStyle = '#ffffff'; g.fillRect(x + w / 2 - 3, y, 6, h); g.fillRect(x, y + h / 2 - 3, w, 6); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(x, y, w, h); g.fillStyle = '#f4f1e8'; g.fillRect(x - 6, y + h, w + 12, 8); };
  for (let i = 0; i < 8; i++) { if (i === 3 || i === 4) continue; win(40 + i * 120, 40, 70, 70); win(40 + i * 120, 180, 70, 80); }
  g.fillStyle = '#2f6b4f'; g.fillRect(W / 2 - 70, H - 150, 140, 150); g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.strokeRect(W / 2 - 70, H - 150, 140, 150); g.beginPath(); g.moveTo(W / 2, H - 150); g.lineTo(W / 2, H); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W / 2, 80, 42, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.beginPath(); g.moveTo(W / 2, 80); g.lineTo(W / 2, 50); g.moveTo(W / 2, 80); g.lineTo(W / 2 + 22, 88); g.stroke();
  g.lineWidth = 10; g.strokeRect(0, 0, W, H);
}, 1024);
// casas de la ciudad, detrás y a los costados
facade(scene, -16, -8, 3.4, -6.5, { wall: '#f1dcb4', seed: 3 });
facade(scene, 8, 16, 3.6, -6.5, { wall: '#d8e4f0', shutter: '#c8443a', awning: '#2f6fb8', seed: 4 });
facade(scene, -9, -1, 5.4, -11, { wall: '#e8c9d6', seed: 5 });
facade(scene, 1, 10, 5.8, -11, { wall: '#d9e8c6', shutter: '#7a4b2a', seed: 6 });
facade(scene, -20, -10, 4.6, -11, { wall: '#f3e0a8', seed: 7 });
facade(scene, 10, 20, 4.4, -11, { wall: '#e1d4f0', seed: 8 });
for (const [x, z] of [[-7, -2.4], [7.2, -2.2], [-9.5, 1.0], [9.5, 0.6]]) k.tree(x, z, { h: 2.4 });
// reja del patio
for (let i = 0; i < 28; i++) { const x = -13 + i * 0.95; if (Math.abs(x) < 6.3) continue; block(scene, 0x2f6b4f, x - 0.03, x + 0.03, 0, 1.2, -2.8, -2.86, 0.006); }
// mesa de picnic (para la analogía)
const TB = V(2.0, 0, 0.6);
block(scene, 0x9a6638, TB.x - 0.75, TB.x + 0.75, 0.62, 0.7, TB.z + 0.35, TB.z - 0.35, 0.014);
for (const dx of [-0.6, 0.6]) block(scene, 0x7a4b2a, TB.x + dx - 0.05, TB.x + dx + 0.05, 0, 0.62, TB.z + 0.25, TB.z - 0.25, 0.01);
for (const dz of [0.6, -0.6]) block(scene, 0x9a6638, TB.x - 0.7, TB.x + 0.7, 0.34, 0.4, TB.z + dz + 0.12, TB.z + dz - 0.12, 0.01);
// gente de fondo
k.walker({ toon: { shirt: 0x8a8f99, hair: 0x23262d }, cx: 0, z: -7.6, speed: 0.6, off: 2, dir: 1, span: 22 });
k.birds([[0, 7.5, 0], [6, 8.2, 5]], -12);
for (const [x, y, s] of [[-8, 9, 1.4], [2, 10.5, 1.2], [10, 9.4, 1.5], [-3, 12, 1.1]]) k.cloud(x, y, -16, s);

// niños y maestra
const KS = 0.72;                          // escala de los niños
const kids = [
  makeToon({ shirt: 0xd6402e, hair: 0x2b2118, detail: ['stripes'] }),
  makeToon({ shirt: 0xffc928, hair: 0x6b4a2a, detail: ['collar'] }),
  makeToon({ shirt: 0x7a4fb8, hair: 0x23262d, detail: ['buttons'] }),
];
kids.forEach(kd => scene.add(kd.root));
const packs = kids.map((kd, i) => { const p = new THREE.Group(); kd.root.add(p);
  block(p, [0x2f6fb8, 0x3f8f5a, 0xe07a2a][i], -0.17, 0.17, 0.82, 1.2, -0.17, -0.34, 0.012); return p; });
// piedras en la mochila del niño amarillo (analogía)
const stones = []; for (let i = 0; i < 4; i++) { const s = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), flat(0x8a8f99)), 0.01); s.position.set(-0.1 + i * 0.065, 1.23, -0.26); packs[1].add(s); stones.push(s); }
const teacher = makeToon({ shirt: 0x2f8f5a, hair: 0x6b4a2a, detail: ['collar', 'buttons'] }); scene.add(teacher.root);
const KID_P = [[-0.95, 1.0], [0.05, 1.35], [-1.8, 0.55]];
const TCH = V(-2.75, 0, 0.3);

// el avión del patio (A): pasa bajo, de izquierda a derecha, detrás de la escuela
const pA = makePlane({ s: 0.5 }); pA.gearG.visible = false;
const AZ = -4.2;
function PAx(t) {
  if (t < c[2]) return -0.5 + 0.7 * t;
  if (t >= c[10] - 0.1 && t < c[12] + 1.5) return -1.0 + 1.2 * (t - c[10]);
  return -0.8 + 0.7 * (t - END);
}
const PAy = t => (t >= c[10] - 0.1 && t < c[12] + 1.5) ? 4.6 : 5.4;
const jetA = [makeJet(46, 0xffeaa0, 0.075, 0.9), makeJet(46, 0xffeaa0, 0.075, 0.9)];
const rain = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff4c0, transparent: true, opacity: 0.85 })); m.scale.y = 2.2;
  m.userData = { x: -3.2 + ((i * 37) % 53) / 53 * 6.4, z: -0.6 + ((i * 19) % 29) / 29 * 2.8, ph: ((i * 13) % 17) / 17 }; m.visible = false; scene.add(m); return m; });

// =====================================================================================
// CIELO (x = 1000): mar abajo, ciudad lejos, el avión grande y el chico
// =====================================================================================
const SKY_Y = 16;
k.plane(scene, 0x3f8fc4, 600, 300, SKX, 0.0, -40, true);
for (let i = 0; i < 70; i++) { const w = k.plane(scene, 0x8fd0f0, 1.6, 0.12, SKX - 60 + (i * 47) % 160, 0.01, -60 + ((i * 29) % 90), true); w.userData.wave = i; }
// costa y ciudad lejos (atrás, a la izquierda)
k.plane(scene, 0xd9c48a, 90, 30, SKX - 55, 0.02, -95, true);
for (let i = 0; i < 26; i++) { const x = SKX - 92 + i * 2.9, h = 2 + ((i * 7) % 5) * 1.3; block(scene, [0xe8c9d6, 0xd8e4f0, 0xf3e0a8, 0xd9e8c6][i % 4], x, x + 2.2, 0, h, -88, -91, 0.05); }
for (let i = 0; i < 26; i++) { const x = SKX - 92 + i * 2.9; for (let j = 0; j < 3; j++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), basic(0x5b7fa8)); w.position.set(x + 0.6 + (j % 2) * 0.9, 1.0 + j * 0.9, -87.98); scene.add(w); } }
for (const [x, y, z, s] of [[-30, 22, -70, 5], [10, 26, -80, 6], [40, 20, -70, 5], [70, 25, -85, 6], [100, 21, -70, 5], [-10, 14, -45, 3], [30, 13, -50, 3.5], [60, 15, -48, 3], [90, 12, -52, 3.4], [120, 16, -50, 3]]) k.cloud(SKX + x, y, z, s);
const pB = makePlane({ s: 1 }); pB.gearG.visible = false;
const pS = makePlane({ s: 0.85, small: true, stripe: 0x2f6fb8, stripe2: 0xffc928 }); pS.gearG.visible = false;
function PBx(t) { return SKX + 1.3 * (t - c[2]); }
function PBy(t) { return t < c[3] ? SKY_Y - 2 + 2 * prog(t, c[2], c[3]) : SKY_Y + 0.15 * Math.sin(t * 1.3) - 0.35 * win(t, pesaT - 0.2, c[5], 0.3); }
const sCenter = t => T.d.set(PBx(t) + 3, SKY_Y + 3.2, -18);
const sPos = (t, o) => { const a = (t - c[5]) * 1.0, cx = PBx(t) + 3; return o.set(cx + Math.cos(a) * 5, SKY_Y + 3.2, -18 + Math.sin(a) * 2.5); };
const engSmoke = makeSmoke(14, 0x5d6470, 0.12, 0.85);
const jetB = [makeJet(60, 0xffeaa0, 0.075, 0.9), makeJet(60, 0xffeaa0, 0.075, 0.9)];
const sparks = Array.from({ length: 4 }, () => k.glyph('✦', '#ffd23a', 0.4));
// regla gigante del mar al avión
const ruler = new THREE.Group(); scene.add(ruler);
{ block(ruler, 0xffd23a, -0.35, 0.35, 0, SKY_Y, 0.15, -0.15, 0.04);
  for (let i = 1; i < 16; i++) block(ruler, 0x1e1428, i % 5 ? 0.0 : -0.35, 0.36, i - 0.05, i + 0.05, 0.17, 0.16, 0.0);
  const lab = k.sign('1.800 m', 4.6, 1.7, { bg: '#ffffff' }); lab.position.set(3.0, SKY_Y * 0.55, 0.2); ruler.add(lab);
  const arr = k.poly(ruler, [[0.45, SKY_Y * 0.55], [0.75, SKY_Y * 0.55 + 0.25], [0.75, SKY_Y * 0.55 - 0.25]], 0x1e1428, 0.02); arr.position.z = 0.18; }
const RULER_X = t => PBx(milT) - 1.6;
const qS = k.glyph('?', '#ffd23a', 1.0);
const fuelGauge = new THREE.Group(); scene.add(fuelGauge);
const fuelBar = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 2.0), basic(0xffc928));
{ block(fuelGauge, 0xffffff, -0.35, 0.35, -1.15, 1.15, 0.02, -0.02, 0.03); fuelBar.geometry.translate(0, 1.0, 0); fuelBar.position.set(0, -1.05, 0.03); fuelGauge.add(fuelBar);
  const lab = k.sign('COMBUSTIBLE', 1.6, 0.36, { bg: '#ffd23a' }); lab.position.set(0, 1.45, 0.03); fuelGauge.add(lab); }

// =====================================================================================
// PISTA (x = 2000): báscula, carteles, golpe del aterrizaje
// =====================================================================================
surface(scene, tex.grass({}, 30, 8), 200, 40, RX + 40, 0.001, -4, true);
k.plane(scene, 0x50555f, 200, 7, RX + 40, 0.004, 0.4, true);
for (let i = 0; i < 60; i++) k.plane(scene, 0xffffff, 1.4, 0.14, RX - 20 + i * 3.4, 0.006, 0.4, true);
for (const z of [-2.9, 3.7]) k.plane(scene, 0xf4f1e8, 200, 0.1, RX + 40, 0.006, z, true);
hills(scene, RX + 10, -22, [[-20, 8, 0xa9d3a2], [-4, 9, 0x97c88f], [14, 8, 0xa9d3a2], [32, 9, 0x97c88f], [50, 8, 0xa9d3a2]]);
for (const [x, y, s] of [[-8, 8, 1.3], [3, 9.5, 1.1], [12, 8.4, 1.2], [24, 9.2, 1.4], [36, 8.6, 1.2]]) k.cloud(RX + x, y, -18, s);
for (let i = 0; i < 10; i++) k.tree(RX - 12 + i * 4.6, -9 - (i % 3), { h: 2.2, leaf: i % 2 ? 0x5fae4d : 0x4f9a45 });
{ const tw = new THREE.Group(); tw.position.set(RX - 8, 0, -12); scene.add(tw); block(tw, 0xe6e1d3, -0.45, 0.45, 0, 4.4, 0.45, -0.45, 0.03); block(tw, 0x2b4a7a, -0.8, 0.8, 4.4, 5.2, 0.8, -0.8, 0.03); }
// báscula bajo el tren
block(scene, 0x5d6772, RX - 1.2, RX + 1.6, 0, 0.09, 2.0, -2.0, 0.02);
k.plane(scene, 0xffd23a, 2.6, 0.08, RX + 0.2, 0.095, 1.9, true);
// carteles sobre postes (adelante del avión)
function board(text, x, z, bg, fg = '#1e1428') {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  for (const dx of [-0.55, 0.55]) block(g, 0x5d6772, dx - 0.04, dx + 0.04, 0, 1.45, 0.04, -0.04, 0.01);
  const s = k.sign(text, 1.5, 0.62, { bg, fg }); s.position.set(0, 1.75, 0.06); g.add(s);
  return g;
}
const bd350 = board('350 t', RX - 1.0, 3.3, '#ffffff');
const bd250 = board('MÁX 250 t', RX + 1.25, 3.3, '#ffd23a', '#d6302a');
const pC = makePlane({ s: 1 });
const RUN0 = ruedanT - 1.6;                        // arranca a rodar
function PCx(t) {
  if (t < RUN0) return RX;
  if (t < alAterrT - 0.15) return RX + 5.5 * (t - RUN0) ** 1.4;
  return RX + 40 + 6 * (t - alAterrT);             // el aterrizaje, más adelante en la pista
}
const TOUCH = recibenT - 0.05;
function PCy(t) {
  if (t < alAterrT - 0.15) return 1.85 + 0.09 * (t < RUN0 ? 1 : 0);
  if (t < TOUCH) return 1.85 + 1.6 * (1 - lin(t, alAterrT - 0.15, TOUCH)) ** 1.7;
  return 1.85;
}
const comp = t => t < TOUCH ? 0 : 0.32 * Math.exp(-3.5 * (t - TOUCH)) * (0.6 + 0.4 * Math.cos(14 * (t - TOUCH)));
const dustA = k.puffs(6), dustB = k.puffs(6);
const bangG = k.glyph('!', '#ffd23a', 0.7);
const speedL = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })); m.visible = false; scene.add(m); return m; });
const impact = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.06), INK); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// CABINA (x = 3000)
// =====================================================================================
surface(scene, tex.tiles({ base: '#b9b2a2', line: '#9a937f', n: 4, seed: 6 }, 4, 2), 4, 3, CX, 1.5, -1.2);
k.plane(scene, 0x5d6772, 4, 3, CX, 0.001, 0.2, true);
for (const sd of [-1, 1]) { const w = surface(scene, tex.tiles({ base: '#c9c2b2', line: '#a9a28f', n: 3, seed: 7 }, 2, 2), 3, 3, CX + sd * 1.75, 1.5, 0.3); w.rotation.y = -sd * PI / 2; }
const sideWin = []; for (const sd of [-1, 1]) { const g = new THREE.Group(); g.position.set(CX + sd * 1.72, 1.75, -0.4); g.rotation.y = -sd * PI / 2; scene.add(g);
  picture(g, 0.9, 0.62, 0, 0, 0, (q, W, H) => { const gr = q.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5fb0ea'); gr.addColorStop(1, '#d8f0fb'); q.fillStyle = gr; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 16; q.strokeRect(8, 8, W - 16, H - 16); }, 256);
  const cl = new THREE.Group(); g.add(cl); for (let i = 0; i < 2; i++) { const cc = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), basic(0xffffff)); cc.position.set(i * 0.16, 0, 0.004); cl.add(cc); } sideWin.push(cl); }
block(scene, 0x8f8676, CX - 0.35, CX + 0.35, 0, 2.0, -1.12, -1.18, 0.014);
block(scene, 0x3a3f4a, CX - 1.5, CX + 1.5, 2.25, 2.55, -0.2, -1.15, 0.016);
const alarms = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.045, 12), new THREE.MeshBasicMaterial({ color: 0x5a1a1a })); m.position.set(CX - 1.2 + i * 0.34, 2.4, -0.19); scene.add(m); return m; });
// parlante de la radio (control)
const spk = new THREE.Group(); spk.position.set(CX, 1.95, -1.1); scene.add(spk);
block(spk, 0x2b2f3a, -0.32, 0.32, -0.22, 0.22, 0.08, -0.02, 0.014);
for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.025, 8), basic(0x7d8590)); h.position.set(-0.2 + i * 0.1, -0.1 + j * 0.1, 0.085); spk.add(h); }
const spkLed = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), new THREE.MeshBasicMaterial({ color: 0x3a1a1a })); spkLed.position.set(0.26, 0.16, 0.086); spk.add(spkLed);
block(scene, 0x2b2f3a, CX - 1.6, CX + 1.6, 0, 0.92, 1.05, 0.6, 0.018);
const panelL = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshBasicMaterial({ color: 0x3a7a4a })); m.position.set(CX - 1.35 + i * 0.3, 0.78, 1.06); scene.add(m); return m; });
const yokes = [-0.45, 0.45].map(dx => { const g = new THREE.Group(); g.position.set(CX + dx, 0.85, 0.58); scene.add(g);
  const col = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 10), flat(0x3a3f4a)), 0.008); col.rotation.x = PI / 2 - 0.5; col.position.set(0, 0.08, -0.12); g.add(col);
  const wh = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 8, 24, PI * 1.3), flat(0x23262d)), 0.008); wh.rotation.z = -0.15 * PI - PI * 0.35 + PI; wh.position.set(0, 0.2, -0.28); g.add(wh);
  return g; });
const pilots = [-0.45, 0.45].map((dx, i) => { const p = makeToon({ shirt: 0xf4f1e8, hair: i ? 0x6b4a2a : 0x2b2118, hat: { type: 'kepi', color: 0x1b2440 }, mustache: !i, detail: ['tie', 'collar', 'buttons'] }); scene.add(p.root); return p; });
// auriculares: arco sobre la gorra
const phones = pilots.map(() => { const g = new THREE.Group(); scene.add(g);
  const arc = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.022, 8, 20, PI), flat(0x23262d)), 0.006); g.add(arc);
  for (const sd of [-1, 1]) { const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 14), flat(0x23262d)), 0.006); cup.rotation.z = PI / 2; cup.position.set(sd * 0.25, 0, 0); g.add(cup); }
  return g; });
const bubQ = k.sign('¿ESPERAR O TIRAR?', 0.95, 0.22, { bg: '#ffffff' }); scene.add(bubQ);
const bubN = k.sign('NEGATIVO', 0.9, 0.3, { bg: '#ffd23a' }); scene.add(bubN);

// ---------- signos ----------
const bangK = k.glyph('!', '#ffd23a', 0.3), qK = k.glyph('?', '#ffd23a', 0.3), okK = k.glyph('✓', '#59c36a', 0.36), ayK = k.glyph('AY', '#ffffff', 0.3);
const bangP = k.glyph('!', '#ffd23a', 0.3), bangW = k.glyph('!', '#ffd23a', 0.9);
const kneeM = [k.glyph('✦', '#ff5a3a', 0.16), k.glyph('✦', '#ff5a3a', 0.16)];
const sweat = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x7cc4f0)), 0.008); sweat.scale.y = 1.4; scene.add(sweat); sweat.visible = false;

// =====================================================================================
// posar todo
// =====================================================================================
const inPatio = t => t < c[2] || (t >= c[10] - 0.05 && t < motivoT + 0.05) || t >= c[16] - 0.05;
const inSky = t => (t >= c[2] - 0.05 && t < c[3] + 0.05) || (t >= c[4] - 0.05 && t < c[10] + 0.05);
const inRun = t => t >= motivoT - 0.05 && t < c[16] + 0.05;
const inCab = t => t >= c[3] - 0.05 && t < c[4] + 0.05;
const kidL = (x, z, w) => V(x + (w.x - x) / KS, w.y / KS, z + (w.z - z) / KS);   // mano del niño en coords "sin escalar"

function posePatio(t) {
  const on = inPatio(t);
  [...kids, teacher].forEach(p => { p.root.visible = on; });
  pA.g.visible = on;
  if (!on) { jetA.forEach(j => j.hide()); rain.forEach(m => { m.visible = false; }); return; }
  // avión A
  const ax = PAx(t), ay = PAy(t);
  pA.g.position.set(ax, ay, AZ); pA.g.rotation.set(0.04 * Math.sin(t * 1.1), 0, 0.03 * Math.sin(t * 0.9));
  pA.engines.forEach(e => { e.children[2].rotation.x = t * 20; });
  pA.valves.forEach(v => { v.rotation.y = -1.1; });
  pA.g.updateMatrixWorld(true);
  const jetOn = t < c[2] || (t >= c[10] - 0.1 && t < c[12] + 1.5) || t >= loopT - 0.6;
  for (let i = 0; i < 2; i++) {
    pA.nozzleWorld(i, T.k1); const dx = T.k1.x - ax, dy = T.k1.y - ay, dz = T.k1.z - AZ;
    const t0 = t < c[2] ? -3 : t < c[12] + 1.5 ? c[10] - 0.6 : loopT - 3;
    if (jetOn) jetA[i].run(t, t0, t < c[2] ? c[2] + 1 : t < c[12] + 1.5 ? c[12] + 1.5 : END + 1, (tb, o) => o.set(PAx(tb) + dx, PAy(tb) + dy, AZ + dz), { life: 1.9, fall: 2.4, back: 0.4, spread: 0.6, grow: 2.2, fade: 1, fwd: 2.6 });
    else jetA[i].hide();
  }
  // llovizna sobre el patio
  const rainK = t < c[2] ? prog(t, 0.8, 1.6) : t >= c[10] && t < nadieT ? prog(t, c[10] + 0.6, c[10] + 1.4) * (1 - prog(t, irritT, nadieT)) : 0;
  rain.forEach((m, i) => { const d = m.userData, u = ((t * 0.55 + d.ph) % 1); m.visible = rainK > 0.05 && (i / rain.length) < rainK; if (!m.visible) return; m.position.set(d.x + 0.25 * u, 4.2 * (1 - u), d.z + 0.4 * u); });

  // ---------- niños ----------
  const endA = t >= c[16] - 0.05;           // analogía + cierre
  kids.forEach((kd, i) => {
    let [x, z] = KID_P[i];
    let p = { x, z, face: [0.25, -0.15, 0.45][i], squash: breathe(t, i), blink: blinkAt(t, i * 0.8) };
    const lookUp = V(PAx(t) * 0.6, 4.5, AZ);
    if (t < c[2]) {
      Object.assign(p, { look: t < patioT - 0.3 ? lookUp : i === 0 ? V(x, 1.0, 4) : lookUp,
        ...moodAt(t, [[0, 'surprised'], [patioT + i * 0.2, 'worried']]) });
      if (i === 0) { p.handR = kidL(x, z, V(x + 0.25, 1.35, z + 0.15)); p.wR = prog(t, 0.2, 0.6); }   // señala arriba
      if (t > conT - 0.2 && i > 0) { p.handL = kidL(x, z, V(x - 0.1, 1.32, z + 0.05)); p.handR = kidL(x, z, V(x + 0.1, 1.32, z + 0.05)); p.wL = p.wR = prog(t, conT - 0.2, conT + 0.2); }
    } else if (!endA) {
      // segunda pasada: se tapan, se rascan, se van tranquilos
      const cover = win(t, c[10] + 0.4, terminanT + 0.2, 0.25), itch = win(t, terminanT - 0.1, nadieT + 0.1, 0.2);
      Object.assign(p, { look: t < terminanT ? lookUp : V(x, 0.9, 4), ...(t < nadieT ? moodAt(t, [[0, 'surprised'], [c[10] + 0.6, 'worried']]) : moodAt(t, [[0, 'neutral'], [nadieT + 0.2, 'happy']])) });
      if (cover > 0.01) { p.handL = kidL(x, z, V(x - 0.08, 1.3, z + 0.05)); p.handR = kidL(x, z, V(x + 0.08, 1.3, z + 0.05)); p.wL = p.wR = cover; }
      if (itch > 0.01) { p.handR = kidL(x, z, V(x - 0.12, 0.82 + 0.05 * Math.sin(t * 22 + i), z + 0.22)); p.wR = itch; p.tilt = 0.1 * Math.sin(t * 5 + i); }
      if (t > nadieT + 0.2) { p.handR = kidL(x, z, V(x + 0.22, 1.05, z + 0.25)); p.wR = prog(t, nadieT + 0.2, nadieT + 0.5); }
    } else {
      // analogía: el niño amarillo sube a la mesa, salta y cae con la mochila de piedras
      Object.assign(p, { look: V(TB.x, 0.9, 3), ...moodAt(t, [[0, 'neutral'], [c[17], 'happy']]) });
      if (t > loopT - 0.3) Object.assign(p, { look: lookUp, ...moodAt(t, [[0, 'surprised']]) });
    }
    if (endA && i === 1) {
      const J0 = mesaT + 0.25, J1 = J0 + 0.42;
      const jx = lerp(TB.x, TB.x - 0.95, lin(t, J0, J1)), jz = lerp(TB.z, TB.z + 0.35, lin(t, J0, J1));
      const jy = t < J0 ? 0.7 : t < J1 ? 0.7 * (1 - lin(t, J0, J1)) + 0.45 * 4 * lin(t, J0, J1) * (1 - lin(t, J0, J1)) : 0;
      const land = t >= J1 ? 1 - prog(t, caerT + 0.3, caerT + 0.9) * 0.6 : 0;
      p = { x: t < J0 ? TB.x : jx, z: t < J0 ? TB.z : jz, y: jy, face: 0.5, blink: blinkAt(t, 3), crouch: t < J0 ? 0.25 * win(t, J0 - 0.35, J0, 0.15) : land * 0.9,
        squash: t >= J1 ? settle(t, J1, 0.22) : 1, look: t < J0 ? V(TB.x - 1, 0.4, 2.5) : V(jx, 1.0, 4),
        ...moodAt(t, [[0, 'effort'], [J1, 'worried'], [caerT + 0.6, 'effort'], [c[17] + 0.4, 'happy']]) };
      if (t > loopT - 0.3) Object.assign(p, { look: lookUp, ...moodAt(t, [[0, 'surprised']]) });
    }
    kd.pose(alive(p, t, i * 1.3)); kd.root.scale.multiplyScalar(KS);
  });
  stones.forEach(s => { s.visible = endA && t < c[17] + 0.2; });
  // signos sobre el niño amarillo
  kids[1].head.getWorldPosition(T.k2); kids[0].head.getWorldPosition(T.k1); kids[2].head.getWorldPosition(T.k3);
  k.glyphAt(ayK, T.k2, 0.0, 0.42, endA ? popIn(t, rodillasT - 0.1, c[17] - 0.1) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(bangK, T.k1, 0.3, 0.12, t < c[2] ? popIn(t, 0.0, fugaT) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(qK, T.k3, -0.3, 0.12, !endA && t > c[10] ? popIn(t, c[10] + 0.4, terminanT) : 0, 0.12 * Math.sin(t * 6));
  k.glyphAt(okK, T.k2, 0.32, 0.12, !endA ? popIn(t, nadieT + 0.15, motivoT + 0.2) : 0, 0.1 * Math.sin(t * 5));
  // rodillas
  const kn = endA ? win(t, rodillasT - 0.1, c[17] - 0.1, 0.12) : 0;
  kneeM.forEach((m, i) => { kids[1].root.getWorldPosition(T.a); k.glyphAt(m, T.a, (i ? 0.09 : -0.09) * KS, 0.32 * KS, kn * (0.8 + 0.3 * Math.sin(t * 14 + i * 2)), t * 3); });
  // ---------- maestra ----------
  let q = { x: TCH.x, z: TCH.z, face: 0.55, squash: breathe(t, 5), blink: blinkAt(t, 1.7) };
  if (t < c[2]) {
    Object.assign(q, { look: t < conT - 0.4 ? V(PAx(t) * 0.6, 4.5, AZ) : V(KID_P[2][0], 0.9, 1.5), ...moodAt(t, [[0, 'surprised'], [conT, 'worried']]),
      handR: t > conT - 0.3 ? V(TCH.x + 0.42, 1.15 + 0.12 * Math.sin(t * 9), TCH.z + 0.3) : null, wR: prog(t, conT - 0.3, conT), handL: talk(t, TCH.x, TCH.z, -1), wL: prog(t, conT - 0.3, conT) * 0.8 });
  } else if (!endA) {
    const rub = win(t, terminanT, nadieT, 0.2);
    Object.assign(q, { look: t < terminanT ? V(PAx(t) * 0.6, 4.5, AZ) : V(KID_P[0][0], 0.9, 2), ...moodAt(t, [[0, 'surprised'], [c[10] + 0.6, 'worried'], [nadieT + 0.2, 'happy']]),
      handR: rub > 0.01 ? V(TCH.x + 0.08, 1.52 + 0.02 * Math.sin(t * 20), TCH.z + 0.25) : t > nadieT + 0.2 ? V(TCH.x + 0.42, 1.3, TCH.z + 0.3) : V(TCH.x + 0.45, 1.1 + 0.1 * Math.sin(t * 8), TCH.z + 0.3),
      wR: rub > 0.01 ? rub : 0.9, handL: talk(t, TCH.x, TCH.z, -1), wL: 0.6 });
  } else {
    Object.assign(q, { look: t < c[17] ? V(TB.x - 0.5, 1.0, TB.z) : t < loopT - 0.3 ? V(TCH.x + 0.5, 1.5, 4) : V(PAx(t) * 0.6, 4.5, AZ),
      ...moodAt(t, [[0, 'worried'], [caerT + 0.4, 'neutral'], [pagoT, 'surprised'], [loopT, 'worried']]),
      handL: t > c[17] && t < loopT ? talk(t, TCH.x, TCH.z, -1) : null, wL: 0.8, handR: t < c[17] ? V(TCH.x + 0.4, 1.0 + 0.05 * Math.sin(t * 6), TCH.z + 0.35) : null, wR: 0.8 });
  }
  teacher.pose(alive(q, t, 2.2));
}

function poseSky(t) {
  const on = inSky(t);
  pB.g.visible = on; pS.g.visible = on && t > c[5] - 0.5 && t < c[7] + 0.5; ruler.visible = false; fuelGauge.visible = false;
  sparks.forEach(m => { m.visible = false; }); qS.visible = false; bangW.visible = false;
  if (!on) { engSmoke.hide(); jetB.forEach(j => j.hide()); return; }
  const x = PBx(t), y = PBy(t);
  const bank = t < c[3] ? 0.45 * prog(t, vueltaT - 0.2, vueltaT + 0.5) : 0, yaw = t < c[3] ? 0.55 * prog(t, vueltaT, c[3]) : 0;
  pB.g.position.set(x, y, 0); pB.g.rotation.set(-bank, yaw, (t < c[3] ? 0.12 : 0.02) + 0.02 * Math.sin(t * 0.8));
  pB.gearG.visible = false;
  pB.engines.forEach(e => { e.children[2].rotation.x = t * 25; });
  // tanques en rayos X
  const tk = win(t, c[4] - 0.05, c[5] + 0.1, 0.25);
  pB.tankMat.opacity = 0.85 * tk * (0.85 + 0.15 * Math.sin(t * 6));
  pB.tanks.forEach(m => { m.visible = tk > 0.01; m.scale.set(1, 1 + 0.6 * win(t, pesaT - 0.1, c[5], 0.2) * (0.8 + 0.2 * Math.sin(t * 9)), 1); });
  // alas que se comban de peso
  const sag = 0.06 * win(t, pesaT - 0.2, c[5], 0.3);
  pB.wings[0].rotation.x = sag; pB.wings[1].rotation.x = -sag;
  // válvulas
  const vo = back(lin(t, abreT - 0.05, abreT + 0.35));
  pB.valves.forEach(v => { v.rotation.y = t < c[7] ? 0 : -1.2 * vo; });
  pB.g.updateMatrixWorld(true);
  // motor que falla (el cercano, ala 0)
  if (t > fallaT - 0.15 && t < c[3]) {
    pB.engines[0].getWorldPosition(T.a); const ex = T.a.x - x, ey = T.a.y - y, ez = T.a.z;
    engSmoke.run(t, fallaT - 0.15, c[3] + 1, (tb, o) => o.set(PBx(tb) + ex - 0.8, PBy(tb) + ey, ez), { life: 1.3, rise: 0.4, drift: [-2.2, 0, 0], grow: 3, spread: 0.4 });
    sparks.forEach((m, i) => k.glyphAt(m, T.a, [-0.8, -0.5, -1.1, -0.3][i], [0.2, -0.3, 0.0, 0.35][i], popIn(t, fallaT - 0.05 + i * 0.08, fallaT + 0.9) * (0.7 + 0.3 * Math.sin(t * 25 + i)), t * 4 + i));
  } else engSmoke.hide();
  // chorros (válvulas abiertas): se deshacen arriba
  for (let i = 0; i < 2; i++) {
    pB.nozzleWorld(i, T.k1); const dx = T.k1.x - x, dy = T.k1.y - y, dz = T.k1.z;
    if (t > abreT + 0.15 && t >= c[7]) jetB[i].run(t, abreT + 0.15, END, (tb, o) => o.set(PBx(tb) + dx, PBy(tb) + dy, dz), { life: t > dispT - 0.3 ? 1.5 : 2.2, fall: 0.9, back: 0.6, spread: t > dispT - 0.3 ? 1.6 : 0.5, grow: t > dispT - 0.3 ? 0.6 : 2.0, fade: 1 });
    else jetB[i].hide();
  }
  // avión chico: da vueltas detrás
  if (pS.g.visible) {
    const sc = sCenter(t), a = (t - c[5]) * 1.0;
    pS.g.position.set(sc.x + Math.cos(a) * 5, sc.y, sc.z + Math.sin(a) * 2.5);
    pS.g.rotation.set(0, Math.atan2(-0.5 * Math.cos(a), -Math.sin(a)), 0); pS.g.rotateX(-0.4);
    pS.valves.forEach(v => { if (v.userData.x) v.userData.x.visible = win(t, tirarloT - 0.2, c[6], 0.15) > 0.5; });
    pS.g.updateMatrixWorld(true);
    pS.g.getWorldPosition(T.b); k.glyphAt(qS, T.b, 0, 1.3, popIn(t, c[5] + 0.2, c[6] - 0.1), 0.15 * Math.sin(t * 5));
    // medidor de combustible que baja
    fuelGauge.visible = t > quemT - 0.4 && t < c[6]; sPos(t, T.b); fuelGauge.position.set(T.b.x + 2.6, T.b.y + 0.3, T.b.z + 1.5);
    fuelGauge.scale.setScalar(Math.max(0.001, popIn(t, quemT - 0.4, c[6]) * 1.3));
    fuelBar.scale.y = Math.max(0.03, 1 - 0.85 * lin(t, quemT, c[6]));
  }
  // la regla
  if (t > lejosT + 0.5 && t < c[9] + 0.3) {
    ruler.visible = true; ruler.position.set(RULER_X(t), 0, 1.5);
    ruler.scale.set(1, Math.max(0.001, back(lin(t, milT - 0.5, milT + 0.1))), 1);
  }
  bangW.visible = false;
  if (t > pesaT - 0.2 && t < c[5]) { T.a.set(x, y, 0.8); k.glyphAt(bangW, T.a, 0.6, 1.5, popIn(t, pesaT - 0.1, c[5]), 0.1 * Math.sin(t * 8)); }
}

function poseRun(t) {
  const on = inRun(t);
  pC.g.visible = on; bd350.visible = bd250.visible = on;
  speedL.forEach(m => { m.visible = false; }); impact.forEach(m => { m.visible = false; }); bangG.visible = false;
  if (!on) return;
  const x = PCx(t), y = PCy(t);
  pC.g.position.set(x, y - comp(t), 0); pC.g.rotation.set(0, 0, t > alAterrT - 0.15 && t < TOUCH ? 0.07 : 0.0);
  pC.setGear(comp(t), x - RX);
  pC.engines.forEach(e => { e.children[2].rotation.x = t * 25; });
  pC.valves.forEach(v => { v.rotation.y = 0; });
  const tk = win(t, cienT - 0.1, ruedanT - 1.7, 0.2);
  pC.tankMat.opacity = 0.9 * tk * (0.8 + 0.2 * Math.sin(t * 8)); pC.tanks.forEach(m => { m.visible = tk > 0.01; });
  bd350.scale.setScalar(Math.max(0.001, popIn(t, tresT - 0.25, END)) * (t < RUN0 ? 1 : 0.001));
  bd250.scale.setScalar(Math.max(0.001, popIn(t, dosT - 0.25, END)) * (t < RUN0 ? 1 : 0.001));
  // líneas de velocidad
  const sl = t > RUN0 + 0.4 && t < alAterrT - 0.15;
  speedL.forEach((m, i) => { m.visible = sl; if (!sl) return; const u = (t * 2.2 + i / 6) % 1; m.position.set(x - 3 - 4 * u, 0.25 + (i % 3) * 0.45, 1.6 + (i % 2) * 0.2); m.material.opacity = 0.9 * (1 - u); });
  // golpe
  dustA(t, TOUCH, x - 0.1, 1.2, -1, 0.1); dustB(t, TOUCH + 0.03, x + 0.5, 1.2, 1, 0.1);
  const ik = t > TOUCH && t < TOUCH + 0.6;
  impact.forEach((m, i) => { m.visible = ik; if (!ik) return; const a = PI * (0.15 + 0.7 * i / 5), u = lin(t, TOUCH, TOUCH + 0.6); m.position.set(x + 0.2 + Math.cos(a) * (0.5 + 0.7 * u), 0.15 + Math.sin(a) * (0.35 + 0.5 * u), 1.6); m.rotation.z = a; m.scale.x = 1 - u; });
  pC.g.updateMatrixWorld(true);
  T.a.set(x + 0.2, 1.3, 1.3); k.glyphAt(bangG, T.a, 0.9, 0.3, popIn(t, TOUCH, c[16]), 0.1 * Math.sin(t * 8));
}

function poseCab(t) {
  const on = inCab(t);
  pilots.forEach(p => { p.root.visible = on; }); phones.forEach(p => { p.visible = on; }); bubQ.visible = bubN.visible = false; bangP.visible = false;
  if (!on) return;
  alarms.forEach((m, i) => { const bl = Math.sin(t * 9 + i * 1.3) > 0 && i % 3 === 0; m.material.color.set(bl ? 0xff3a2a : 0x5a1a1a); });
  panelL.forEach((m, i) => { m.material.color.set(Math.sin(t * 7 + i * 2.1) > 0.3 ? 0xffb020 : 0x3a7a4a); });
  sideWin.forEach((cl, i) => { cl.position.x = ((t * 0.6 + i * 0.3) % 1.2) - 0.6; });
  const talking = t > pregT - 0.6 && t < pilotoT; spkLed.material.color.set(talking && Math.sin(t * 20) > 0 ? 0x5aff6a : 0x1a3a1a);
  spk.scale.setScalar(1 + (talking ? 0.03 * Math.abs(Math.sin(t * 18)) : 0));
  const shake = 0.008 * Math.sin(t * 31);
  yokes.forEach((g, i) => { g.rotation.z = 0.15 * Math.sin(t * 2.3 + i) + shake * 3; g.position.y = 0.85 + shake; });
  pilots.forEach((p, i) => {
    const px = CX + (i ? 0.45 : -0.45), y0 = yokes[i].position;
    const gripL = V(y0.x - 0.15 * Math.cos(yokes[i].rotation.z), y0.y + 0.2 - 0.15 * Math.sin(yokes[i].rotation.z), 0.3), gripR = V(y0.x + 0.15 * Math.cos(yokes[i].rotation.z), y0.y + 0.2 + 0.15 * Math.sin(yokes[i].rotation.z), 0.3);
    const cap = i === 0, answer = cap && t > pilotoT - 0.1;
    p.pose(alive({ x: px, z: 0, face: i ? -0.15 : 0.15, crouch: 0.1, lean: 0.08 + shake, squash: breathe(t, i), blink: blinkAt(t, i * 0.7),
      look: t < pregT ? V(px, 1.3, 3) : t < pilotoT - 0.2 ? V(CX, 1.95, -1.1) : cap ? V(px + 0.2, 1.45, 4) : V(CX - 0.45, 1.5, 0),
      handL: gripL, wL: 1, handR: answer ? V(px + 0.3, 1.25 + 0.05 * Math.sin(t * 7), 0.4) : gripR, wR: 1,
      ...(cap ? moodAt(t, [[0, 'worried'], [pilotoT, 'neutral'], [negT, 'sly']]) : moodAt(t, [[0, 'worried'], [negT + 0.2, 'surprised']])) }, t, i * 1.7));
    p.head.getWorldPosition(i ? T.hp2 : T.hp1);
    phones[i].position.copy(i ? T.hp2 : T.hp1); phones[i].position.y += 0.08; phones[i].rotation.y = i ? -0.15 : 0.15;
  });
  const bq = popIn(t, pregT - 0.1, pilotoT); bubQ.visible = bq > 0.01; bubQ.scale.setScalar(Math.max(bq, 0.001)); bubQ.position.set(CX, 2.42, -0.12);
  const bn = popIn(t, negT - 0.1, c[4] + 0.2); bubN.visible = bn > 0.01; bubN.scale.setScalar(Math.max(bn, 0.001)); bubN.position.set(T.hp1.x + 0.15, T.hp1.y + 0.5, T.hp1.z + 0.2);
  k.glyphAt(bangP, T.hp2, 0.32, 0.2, popIn(t, negT + 0.2, c[4] + 0.2), 0.1 * Math.sin(t * 8));
}

// ---------- cámara ----------
const TRK = [];                     // tomas que siguen a un avión: [toma, fn base(t,out), d, ld]
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const trk = (fn, t, d, ld, o = {}) => { const s = S(t, [0, 0, 0], [0, 0, 0], o); TRK.push([s, fn, d, ld]); return s; };
const fA = (t, o) => o.set(PAx(t), PAy(t), AZ);
const fB = (t, o) => o.set(PBx(t), PBy(t), 0);
const fS = (t, o) => sPos(t, o);
const fC = (t, o) => o.set(PCx(t), PCy(t), 0);
const shots = [
  // PATIO: la cámara ya viaja desde el cuadro 0
  S(0, [-0.8, 0.6, 7.3], [-0.6, 2.2, -1.5]),
  S(rocioT, [-0.2, 0.75, 6.4], [0.0, 2.5, -1.5], { glide: true }),
  trk(fA, combT - 0.1, [1.2, -2.2, 6.4], [-0.4, -0.4, 0]),
  S(patioT - 0.1, [-0.5, 1.05, 3.3], [-0.55, 0.95, 0.9]),
  S(conT - 0.15, [-2.3, 1.3, 5.2], [-2.25, 1.0, 0.4]),
  trk(fA, fugaT - 0.6, [3.0, -4.6, 13.5], [0.6, -1.4, 0]),
  trk(fA, soltoT - 0.15, [-0.3, -3.6, 7.0], [-0.8, -0.3, 2.0]),
  // CIELO: motor
  trk(fB, c[2], [8, -1.5, 15], [0.2, 0.2, 0], { cut: true }),
  trk(fB, motorT - 0.15, [0.6, -0.6, 6.5], [0.5, -0.9, 1.4]),
  trk(fB, vueltaT - 0.25, [-6, -2.5, 14], [0, 0, 0]),
  // CABINA
  S(c[3], [CX, 1.45, 4.6], [CX, 1.4, 0], { cut: true }),
  S(pregT - 0.1, [CX, 2.3, 3.0], [CX, 2.12, -1.0]),
  S(esperarT + 0.4, [CX + 0.45, 1.45, 2.3], [CX + 0.45, 1.4, 0]),
  S(pilotoT - 0.1, [CX - 0.45, 1.5, 2.3], [CX - 0.45, 1.45, 0]),
  S(negT - 0.15, [CX - 0.2, 1.6, 3.0], [CX - 0.25, 1.6, 0]),
  // CIELO: pesado
  trk(fB, c[4], [1.0, 3.2, 13], [0, -0.2, 0], { cut: true }),
  trk(fB, oceT - 0.2, [-3.0, 7.5, 12], [1.0, -4.0, -3]),
  trk(fB, pesaT - 0.15, [1.5, 1.4, 11.5], [0.2, 0.2, 1.0]),
  // el avión chico
  trk(fS, c[5] + 0.05, [3, 1, 14], [0, 0, 0]),
  trk(fS, pasilloT - 0.15, [2, 1.5, 9], [0, 0, 0]),
  trk(fS, tirarloT - 0.2, [0.5, 6, 6], [0, 0, 0]),
  trk(fS, quemT - 0.2, [1.5, 2, 16], [1.3, 0, 0]),
  // el gigante y la válvula
  trk(fB, c[6] + 0.05, [5.5, -2.2, 9], [0.5, 0, 0]),
  trk(fB, trucoT - 0.15, [-0.2, -0.9, 6.5], [-1.6, -0.5, 3.4]),
  trk(fB, abreT - 0.1, [-2.4, -0.6, 6.6], [-2.2, -0.45, 3.8]),
  trk(fB, puntasT - 0.15, [-8.5, -1.2, 7.5], [-1.5, -0.6, 0.6]),
  trk(fB, chorrosT - 0.1, [-6.5, -3.5, 11], [-3.5, -1.5, 0]),
  // la regla
  trk(fB, c[8] + 0.05, [6, 8, 22], [-1, -6, 0]),
  trk(fB, lejosT + 0.3, [8, 6, 26], [-89, -14, -88], { glide: true }),
  trk(fB, milT - 0.6, [3.5, -6, 36], [0, -8, 0]),
  // se dispersa
  trk(fB, c[9] + 0.05, [-5.5, -1.5, 9], [-4.0, -1.8, 1.5]),
  trk(fB, sueloT - 0.15, [-6, -5, 17], [-5, -4, 0]),
  // PATIO: bajo sobre la ciudad
  S(c[10], [0.6, 0.7, 8.0], [0.0, 2.5, -2], { cut: true }),
  trk(fA, sueltaT - 0.15, [-0.5, -1.8, 5.6], [-0.2, -0.8, 1.0]),
  S(ciudadT - 0.15, [-1.0, 7.5, 11], [-0.5, 1.5, -2.5]),
  S(c[11] + 0.05, [-0.7, 1.15, 3.6], [-0.8, 0.95, 0.9]),
  S(irritT - 0.2, [-0.95, 1.0, 3.1], [-0.95, 0.85, 1.0]),
  S(nadieT - 0.05, [-1.2, 1.4, 4.6], [-1.3, 1.05, 0.6]),
  // PISTA
  S(motivoT, [RX + 0.45, 0.45, 3.4], [RX + 0.25, 0.35, 1.0], { cut: true }),
  S(ruedasT - 0.1, [RX + 0.6, 1.1, 5.6], [RX + 0.4, 0.9, 0.5]),
  S(c[13] + 0.05, [RX + 1.0, 2.0, 12.5], [RX + 0.6, 1.5, 0]),
  S(tresT - 0.3, [RX - 1.0, 1.75, 8.0], [RX - 1.0, 1.6, 3.3]),
  S(peroT - 0.1, [RX + 0.2, 1.9, 9.0], [RX + 0.2, 1.6, 2.0]),
  S(dosT - 0.2, [RX + 1.25, 1.75, 8.2], [RX + 1.25, 1.6, 3.3]),
  S(c[14] + 0.05, [RX + 5.5, 1.2, 10.5], [RX + 0.4, 1.8, 0]),
  S(difT - 0.15, [RX - 2.5, 5.5, 7.5], [RX + 0.3, 1.2, 0]),
  trk(fC, c[15] + 0.05, [-1.5, 0.2, 11.5], [1.0, -0.4, 0]),
  trk(fC, ruedanT - 0.6, [0.8, -0.9, 5.6], [0.2, -1.35, 1.0]),
  trk(fC, alAterrT - 0.05, [0.5, -0.4, 9.5], [0.5, -0.4, 0]),
  trk(fC, recibenT + 0.25, [-4.5, -1.3, 4.6], [0.2, -1.35, 0.9]),
  trk(fC, pesoT - 0.1, [2.5, 0.0, 9.0], [0.2, -0.6, 0]),
  // PATIO: analogía
  S(c[16], [TB.x - 0.2, 1.0, 4.0], [TB.x - 0.2, 0.95, 0.6], { cut: true }),
  S(mochilaT - 0.2, [TB.x - 0.5, 1.2, 3.0], [TB.x - 0.4, 1.05, 0.6]),
  S(mesaT + 0.55, [TB.x - 0.6, 0.55, 3.8], [TB.x - 0.8, 0.6, 0.8]),
  S(rodillasT - 0.15, [TB.x - 0.95, 0.65, 3.1], [TB.x - 0.95, 0.55, 0.9]),
  S(c[17], [0.4, 2.6, 9.5], [0.0, 1.9, -2]),
  S(pagoT, [-2.2, 1.45, 3.8], [-2.4, 1.2, 0.3]),
  S(millT - 0.2, [0.2, 1.4, 5.6], [-0.2, 1.0, 0.6]),
  // loop: vuelve el encuadre del cuadro 0
  S(loopT, [-0.8, 0.6, 7.3], [-0.6, 2.2, -1.5]),
  trk(fA, pesoFT - 0.15, [1.2, -2.2, 6.4], [-0.4, -0.4, 0]),
];
k.shots(shots);

// ---------- carteles (3 grandes, ninguno antes de 2,5 s) ----------
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: 'NO FUE\nUNA FUGA', big: true, off: [540, 330], from: fugaT - 0.35, to: c[2] - 0.1 }), 100);
multi(tag({ text: '100\nTONELADAS', big: true, off: [540, 320], from: cienT - 0.05, to: c[15] - 0.1 }), 104);
multi(tag({ text: 'LOS ÁNGELES, 2020\nUS$ 78,75 MILLONES', big: true, off: [540, 300], from: lluviaT - 0.2, to: c[18] - 0.1 }), 70);
tag({ text: 'Motor', at: () => pB.engines[0].getWorldPosition(T.c), off: [-60, -260], from: motorT, to: vueltaT - 0.3 });
tag({ text: 'Control', at: () => T.b.set(CX, 2.15, -1.1), off: [0, -170], from: pregT, to: esperarT + 0.35 });
tag({ text: 'Válvula', at: () => pB.nozzleWorld(0, T.c), off: [-180, -260], from: abreT + 0.1, to: puntasT - 0.2 });
tag({ text: 'Un solo pasillo', at: () => pS.g.getWorldPosition(T.c), off: [0, 280], from: pasilloT - 0.1, to: tirarloT - 0.25 });

// ---------- sonidos ----------
sfx(0.02, 'hiss', 0.4); sfx(soltoT, 'hiss', 0.5);
sfx(fallaT, 'boom', 0.5); sfx(fallaT + 0.05, 'clang', 0.35);
sfx(pregT, 'tap', 0.4); sfx(negT, 'pop', 0.5);
sfx(pesaT, 'thud', 0.4);
sfx(abreT + 0.05, 'clang', 0.4); sfx(abreT + 0.2, 'hiss', 0.6);
sfx(milT - 0.5, 'roll', 0.35);
sfx(sueltaT, 'hiss', 0.5);
sfx(cienT - 0.02, 'riser_to', 0.9); sfx(cienT, 'boom', 0.45);
sfx(RUN0 + 0.2, 'roll', 0.6); sfx(TOUCH, 'thud', 0.85); sfx(TOUCH + 0.04, 'boom', 0.35);
sfx(mesaT + 0.67, 'thud', 0.5);
sfx(pesoFT, 'hiss', 0.4);

k.follow(t => inPatio(t) ? T.k1 : inSky(t) ? V(PBx(t), PBy(t), 0) : inRun(t) ? V(PCx(t), 1.0, 0) : V(CX, 1.4, 0));
k.run(t => {
  for (const [s, fn, d, ld] of TRK) { const tt = Math.max(t, s.t); fn(tt, T.d); s.pos[0] = T.d.x + d[0]; s.pos[1] = T.d.y + d[1]; s.pos[2] = T.d.z + d[2]; s.look[0] = T.d.x + ld[0]; s.look[1] = T.d.y + ld[1]; s.look[2] = T.d.z + ld[2]; }
  posePatio(t); poseSky(t); poseRun(t); poseCab(t);
});
