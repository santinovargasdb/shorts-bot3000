// Episodio (En 60 Segundos, serie "si-te-pasa", 2ª persona): qué pasa de verdad si caés en arenas movedizas.
// Cuatro decorados lado a lado en x: ORILLA con el pozo (0, "A"), CORTE de la arena (40, "C"), PLAYA con la marea (80, "S")
// y PELÍCULA (120, "M": el pozo con barras de cine, para el mito).
// Lista de tomas (una cada ~1,5-2 s, ver k.shots abajo):
//   0 vos hundiéndote hasta las rodillas, brazos arriba, cartel ¡ARENA MOVEDIZA! · 0,55 cara · 1,25 pozo bajo (anillos)
//   2 medio · 2,65 cabeza · 3,14 PELÍCULA: hundido hasta el cuello · 3,9 mano · 4,7 ¡MENTIRA! · 5,53 orilla, río
//   6,3 río y vos · 7,4 arena empapada · 8,8 agua · 9,24 ¿te traga? · 10 · 10,8 · 11,65 patalear
//   12,41 CORTE: la arena y vos · 14 doble de densa · 15,6 cuerpo · 16,6 flotás · 17,5 hasta la cintura · 18,7 cintura
//   19,43 pozo · 20,3 lo peligroso · 21,4 pierna · 22,6 no la suelta · 23,4 cara · 24,06 ancho · 24,55 físicos
//   26 laboratorio · 26,9 un pie · 28,2 fuerza · 28,7 auto · 29,7 mediano · 30,43 así que · 31,25 forcejeás
//   32,6 se afloja · 33,8 · 34,5 más hondo · 35,1 · 35,72 PLAYA · 36,9 marea · 38 sol · 38,7 cara · 39,3 sudor
//   40,25 amigo tira · 41,9 no tires · 43 tiran · 44,7 lastima · 46,1 tirate atrás · 47,35 boca arriba · 48,4 peso · 49,4 flota
//   50,48 CORTE: piernas · 51,9 mové · 53,5 entra agua · 54,6 afloja · 55,68 saliendo · 56,8 · 57,9 borde
//   59,1 a salvo (loop con el cuadro 0) · 60,5 · 62,45 flotá · 63,5 despacio
// Todas las partículas con tamaños ABSOLUTOS (nada de setScalar sobre geometría de tamaño 1 sin querer).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';

const k = await setup('arenas');
const { scene, camera, c, at, END, sfx, tag, BIG } = k;
scene.add(camera);
const CX = 40, SX = 80, MX = 120;
const easeIO = u => u * u * (3 - 2 * u);
const easeO = u => 1 - (1 - clamp01(u)) ** 3;

// ---------- tiempos (todo sale de la voz) ----------
const K = {};
K.golpe = at('golpe', c[0]); K.rodillas = at('rodillas', c[0]);
K.peli = at('peliculas', c[1]); K.mentira = at('mentira', c[1]);
K.orillas = at('orillas', c[2]); K.empap = at('empapada', c[2]); K.agua = at('agua', c[2]); K.crees = at('crees', c[2]); K.tragar = at('tragar', c[2]); K.asi2 = at('empezas', c[2]); K.patalear = at('patalear', c[2]);
K.doble = at('doble', c[3]); K.cuerpo = at('cuerpo', c[3]); K.flotas = at('flotas', c[3]); K.cintura = at('cintura', c[3]);
K.peligro = at('peligroso', c[4]); K.sacar = at('sacar', c[4]); K.pierna = at('pierna', c[4]); K.suelta = at('no', c[4] + 3.0);
K.unos = at('unos', c[5]); K.lab = at('laboratorio', c[5]); K.solo = at('solo', c[5]); K.pie = at('pie', c[5]); K.levantar = at('levantar', c[5]); K.auto = at('auto', c[5]); K.mediano = at('mediano', c[5]);
K.forc = at('forcejeas', c[6]); K.peor = at('peor', c[6]); K.afloja = at('afloja', c[6]); K.rapido = at('rapido', c[6]);
K.marea = at('marea', c[7]); K.sube = at('sube', c[7]); K.sol = at('sol', c[7]); K.desh = at('deshidratas', c[7]);
K.primero = at('primero', c[8]); K.tires = at('tires', c[8]); K.otros = at('otros', c[8]); K.lastimar = at('lastimar', c[8]);
K.atras = at('atras', c[9]); K.boca = at('boca', c[9]); K.reparti = at('repartir', c[9]); K.flotar = at('flotar', c[9]);
K.truco = at('truco', c[10]); K.mueve = at('move', c[10]); K.entre = at('entre', c[10]); K.afloje = at('afloje', c[10]);
K.poco = at('poco', c[11]); K.pacien = at('paciencia', c[11]); K.borde = at('borde', c[11]);
K.pelees = at('pelees', c[12]); K.flota2 = at('flota', c[12]); K.movete = at('movete', c[12]); K.sali = at('sali', c[12] + 3);
const VOZ5 = K.unos, VOZ10 = K.truco - 0.1;                       // donde termina el silencio de cada frase de impacto
// cambios de lugar
const S_M = c[1], S_A2 = c[2], S_C = c[3], S_A3 = c[4], S_S = c[7], S_A4 = c[8], S_C2 = VOZ10 - 0.05 + 0.1, S_A5 = c[11];
const SETS = [[0, 'A'], [S_M, 'M'], [S_A2, 'A'], [S_C, 'C'], [S_A3, 'A'], [S_S, 'S'], [S_A4, 'A'], [S_C2, 'C'], [S_A5, 'A']];
const where = t => { let w = 'A'; for (const [s, n] of SETS) if (t >= s) w = n; return w; };
const X0 = { A: 0, C: CX, S: SX, M: MX };
const P = { h: V(0, 0, 0), a: V(0, 0, 0), sci: V(0, 0, 0), fr: V(0, 0, 0) };

// ---------- decorado: orilla con pozo (A y M) y playa (S) ----------
const sandTex = (g, W, H, base, dot) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { g.fillStyle = dot; g.fillRect(((i * 97) % 1000) / 1000 * W, ((i * 53 + i * i) % 1000) / 1000 * H, 5, 3); }
  g.strokeStyle = 'rgba(160,120,60,0.22)'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); const y = (i + 0.5) / 9 * H; g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y - 24, W * 0.6, y + 24, W, y); g.stroke(); } };
function ground(x, { river = true } = {}) {
  const gnd = picture(scene, 40, 26, x, 0.0, -3, (g, W, H) => sandTex(g, W, H, '#e8cf96', 'rgba(150,110,60,0.35)'), 1024); gnd.rotation.x = -PI / 2;
  if (river) {
    k.plane(scene, 0x4ba3d9, 40, 3.4, x, 0.01, -7.2, true);
    k.plane(scene, 0x9bd6f2, 40, 0.14, x, 0.012, -5.6, true); k.plane(scene, 0x2f7fb8, 40, 0.1, x, 0.012, -8.6, true);
    hills(scene, x, -13, [[-9, 6, 0xd8b97c], [-1, 8, 0xc9a56a], [8, 6.5, 0xd8b97c]]);
  }
}
function pit(x, z = 0.4) {
  const p = picture(scene, 3.6, 3.0, x, 0.006, z, (g, W, H) => {
    const gr = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.5); gr.addColorStop(0, '#8e6c3c'); gr.addColorStop(0.7, '#a98550'); gr.addColorStop(1, 'rgba(201,165,111,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.49, H * 0.49, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(70,45,20,0.55)'; g.lineWidth = 6; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.46, H * 0.46, 0, 0, 7); g.stroke();
  }, 512); p.rotation.x = -PI / 2;
  const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0x5c4020, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x, 0.016, z); scene.add(m); return m; });
  return rings;
}
function reeds(x0, x1, z, n) { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, i / (n - 1)) + 0.15 * Math.sin(i * 3.1), h = 0.8 + 0.5 * ((i * 37) % 5) / 5; const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, h, 6), flat(0x6a9a3f)), 0.01); m.position.set(x, h / 2, z); m.rotation.z = 0.1 * Math.sin(i * 2.3); scene.add(m); } }
function rocks(list) { for (const [x, z, s] of list) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(s, 10, 8), flat(0xa89a86)), 0.018); m.scale.y = 0.6; m.position.set(x, s * 0.4, z); scene.add(m); } }
// ORILLA (A) y PELÍCULA (M): mismo lugar
for (const x of [0, MX]) {
  ground(x); reeds(x - 7, x - 3, -5.2, 9); reeds(x + 3, x + 8, -5.2, 9); rocks([[x - 3.2, 0.2, 0.32], [x + 3.4, -0.4, 0.4], [x + 4.2, 0.8, 0.22], [x - 4.4, 1.1, 0.26]]);
  k.tree(x - 5.3, -3.6, { h: 2.6 }); k.tree(x + 5.9, -3.9, { h: 3.0 }); k.cloud(x - 5, 5.2, -12, 1.6); k.cloud(x + 4, 6.1, -12, 1.2); k.cloud(x + 12, 4.6, -12, 1.4);
}
k.birds([[0, 6.5, 0], [0, 5.4, 5]]); k.birds([[0, 3.0, 1], [0, 3.8, 6], [0, 2.5, 11], [MX, 3.0, 1], [MX, 3.8, 6]], -2);
for (const x of [0, MX]) { block(scene, 0x8a5a33, x - 2.9, x - 2.82, 0, 1.9, -0.55, -0.63, 0.012); const fl = k.poly(scene, [[x - 2.82, 1.9], [x - 2.1, 1.7], [x - 2.82, 1.45]], 0xe8443a, 0.03); fl.position.z = -0.6; }
const ringsA = pit(0), ringsM = pit(MX);
// cartel de peligro junto al pozo
for (const x of [0, MX]) { block(scene, 0x7a4b2a, x + 3.35, x + 3.45, 0, 1.1, -0.65, -0.75, 0.012); const sg = k.sign('¡OJO!', 0.9, 0.5, { bg: '#ffd23a' }); sg.position.set(x + 3.4, 1.1, -0.63); sg.rotation.z = 0.08; scene.add(sg); }
const strangerA = k.walker({ toon: { shirt: 0xb4523a, hair: 0x2b2420, hat: { type: 'boater', color: 0xe9d9a0, band: 0xc8443a } }, cx: 0, z: -3.9, speed: 0.55, off: 4, dir: 1, span: 16 });

// PLAYA (S): arena + mar + sol
ground(SX, { river: false });
k.plane(scene, 0x2f9fd0, 60, 9, SX, 0.011, -9.5, true); k.plane(scene, 0x7fd0ef, 60, 0.2, SX, 0.013, -5.3, true); k.plane(scene, 0xf7f1e2, 60, 0.16, SX, 0.014, -5.0, true);
for (let i = 0; i < 6; i++) k.plane(scene, 0xcdeefb, 3.2, 0.08, SX - 9 + i * 3.6, 0.014, -6.2 - (i % 3) * 1.4, true);
hills(scene, SX, -16, [[-8, 7, 0x9ed0b0], [4, 9, 0x8dc3a2]]); k.cloud(SX - 4, 5.6, -14, 1.5); k.cloud(SX + 5, 6.3, -14, 1.2);
const ringsS = pit(SX);
const sun = new THREE.Group(); sun.position.set(SX + 0.8, 2.5, -3); scene.add(sun);
{ const core = new THREE.Mesh(new THREE.CircleGeometry(0.75, 28), basic(0xffd23a)); sun.add(core); const rim = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.84, 28), INK); sun.add(rim);
  for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.55), basic(0xffb21a)); const a = i / 10 * PI * 2; r.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0); r.rotation.z = a - PI / 2; sun.add(r); } }
const tide = new THREE.Group(); scene.add(tide);                       // la marea sube por delante de vos
const tideBody = new THREE.Mesh(new THREE.PlaneGeometry(14, 3), new THREE.MeshBasicMaterial({ color: 0x2f9fd0, transparent: true, opacity: 0.62 })); tideBody.position.y = -1.5; tide.add(tideBody);
const tideFoam = new THREE.Mesh(new THREE.PlaneGeometry(14, 0.14), new THREE.MeshBasicMaterial({ color: 0xf1fbff })); tide.add(tideFoam);
tide.position.set(SX, 0, 1.2);

// CORTE (C): la arena vista de costado
picture(scene, 16, 10, CX, 2.4, -1.6, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fd0ea'); gr.addColorStop(1, '#e6f4fb'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, 256);
hills(scene, CX, -1.5, [[-5, 3.2, 0xd8b97c], [4, 3.8, 0xc9a56a]]); k.cloud(CX - 3, 4.6, -1.4, 1.1); k.cloud(CX + 3.4, 5.2, -1.4, 0.9);
picture(scene, 16, 5, CX, -2.5, -0.6, (g, W, H) => sandTex(g, W, H, '#cfae70', 'rgba(110,80,40,0.45)'), 512);
const pane = picture(scene, 9, 3.2, CX, -1.6, 0.9, (g, W, H) => { g.fillStyle = 'rgba(214,176,112,0.6)'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = i % 3 ? 'rgba(120,88,48,0.55)' : 'rgba(255,238,200,0.6)'; g.beginPath(); g.arc(((i * 97) % 1000) / 1000 * W, ((i * 61 + i * i * 3) % 1000) / 1000 * H, 2.2, 0, 7); g.fill(); } }, 1024);
k.plane(scene, INK, 9, 0.07, CX, 0.0, 0.92); k.plane(scene, 0x6a9a3f, 9, 0.12, CX, 0.07, 0.92);
const wdots = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3fa4e0 })); m.visible = false; scene.add(m); return m; });

// ---------- piezas sueltas ----------
const collar = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 8, 24), flat(0x9c7a46)), 0.014); collar.rotation.x = PI / 2; scene.add(collar);
const grains = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: 0x8a6838 })); m.visible = false; scene.add(m); return m; });
const puff = k.puffs(5);
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.4));
const bang = k.glyph('!', '#ffd23a', 0.6), bang2 = k.glyph('!', '#ffd23a', 0.6);
const xMent = k.glyph('X', '#e8443a', 0.8), xTire = k.glyph('X', '#e8443a', 0.9), okFlot = k.glyph('✓', '#59c36a', 0.7), okEnd = k.glyph('✓', '#59c36a', 0.8), dots = k.glyph('…', '#ffd23a', 0.6);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
// auto mediano colgado de un gancho
const car = new THREE.Group(); scene.add(car);
block(car, 0xe8443a, -0.8, 0.8, 0.22, 0.62, -0.4, 0.4, 0.018); block(car, 0xf2b0a8, -0.4, 0.45, 0.62, 0.98, -0.34, 0.34, 0.016); block(car, 0x9fd0ea, -0.32, 0.37, 0.66, 0.92, 0.35, 0.36, 0.004);
for (const x of [-0.5, 0.5]) { const w = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 14), flat(0x2b2f3a)), 0.014); w.rotation.x = PI / 2; w.position.set(x, 0.2, 0.4); car.add(w); }
const hook = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 1), INK); scene.add(hook);
// barras de cine y tinte sepia (solo en la toma de la película; van pegadas a la cámara)
const filmTint = new THREE.Mesh(new THREE.PlaneGeometry(4, 7), new THREE.MeshBasicMaterial({ color: 0x8a6a3a, transparent: true, opacity: 0, depthTest: false, depthWrite: false })); filmTint.renderOrder = 5; filmTint.position.z = -1; camera.add(filmTint);
const bars = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.09), new THREE.MeshBasicMaterial({ color: 0x0a0c12, transparent: true, opacity: 0, depthTest: false, depthWrite: false })); m.renderOrder = 6; m.position.set(0, s * 0.305, -1); camera.add(m); return m; });

// ---------- personajes ----------
const you = makeToon({ shirt: 0x3b82c4, hair: 0x4a3222, detail: ['collar'] }); scene.add(you.root);
const sci = makeToon({ shirt: 0xf4f1e8, hair: 0xb9b9b9, mustache: true, detail: ['collar', 'buttons'], trim: 0x3b82c4 }); scene.add(sci.root);
const friend = makeToon({ shirt: 0x4f9a5a, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x7a4b2a, band: 0x1e1428 }, detail: ['belt'] }); scene.add(friend.root);
const clip = new THREE.Group(); scene.add(clip); block(clip, 0xc08a54, -0.13, 0.13, -0.17, 0.17, 0.02, -0.02, 0.01); block(clip, 0xffffff, -0.1, 0.1, -0.13, 0.13, 0.03, 0.02, 0.004);

// ---------- cuánto se hunde (y de la cadera; 0 = parado en el borde, -0.35 = rodillas, -0.62 = cintura) ----------
function sink(t) {
  if (t < c[1]) return -0.1 - 0.27 * easeO(prog(t, 0, 0.45)) - 0.04 * prog(t, 0.5, c[1]);
  if (t < c[2]) { const u = easeIO(prog(t, c[1], K.mentira - 0.3)); return lerp(-0.4, -1.0, u) + 0.7 * easeO(prog(t, K.mentira + 0.2, K.mentira + 0.9)) * 0; }
  if (t < c[3]) return -0.4 - 0.14 * prog(t, K.crees, c[3]);
  if (t < c[4]) return -0.62;
  if (t < K.sacar) return -0.55 - 0.05 * prog(t, c[4], K.sacar);
  if (t < K.suelta) { const u = prog(t, K.sacar + 0.3, K.suelta - 0.35); return -0.6 + 0.2 * Math.sin(u * PI * 0.5) * (1 - 0 * u); }
  if (t < K.forc) return -0.6 - 0.05 * easeO(prog(t, K.suelta, K.suelta + 0.4));
  if (t < c[7]) return lerp(-0.62, -0.78, easeIO(prog(t, K.forc, c[7] - 0.2)));
  if (t < c[9]) return -0.62;
  if (t < K.flotar) return lerp(-0.62, -0.62, 1);
  if (t < c[11]) return lerp(-0.62, -0.5, easeO(prog(t, K.flotar - 0.2, K.flotar + 0.6)));
  const u = easeIO(prog(t, c[11] + 0.3, K.borde + 0.2)); return lerp(-0.5, 0, u);
}
const shakeT = t => 0.025 * Math.sin(t * 45);

// ---------- vos ----------
function poseYou(t) {
  const w = where(t), x0 = X0[w], z = w === 'C' ? 0.1 : 0.4;
  let x = x0, y = sink(t), p = {}, face = 0, lean = 0;
  const flail = (amp, sp, up = 1.35) => ({ handL: V(x - 0.5 - 0.12 * amp * Math.sin(t * sp), y + up + 0.22 * amp * Math.sin(t * sp * 1.3), z + 0.15), handR: V(x + 0.5 + 0.12 * amp * Math.sin(t * sp + 2), y + up + 0.22 * amp * Math.sin(t * sp * 1.3 + 2), z + 0.15), wL: 1, wR: 1 });
  if (t < c[1]) {                                                         // se hunde de golpe
    p = { ...flail(1, 11), look: V(x, 1.3, 3), squash: settle(t, 0.5, 0.1), ...moodAt(t, [[0, 'surprised'], [2.0, 'worried']]) };
  } else if (w === 'M') {                                                 // en las películas: hasta el cuello, con la mano arriba
    const sub = prog(t, c[1], K.mentira - 0.3);
    p = { handL: V(x - 0.1, y + 1.7 + 0.1 * Math.sin(t * 7), z + 0.2), wL: 1, handR: V(x + 0.55, y + 1.45 + 0.15 * Math.sin(t * 9), z + 0.2), wR: 1, look: V(x, 1.2, 3), squash: breathe(t),
      ...moodAt(t, [[c[1], 'worried'], [K.mentira, 'sly'], [K.mentira + 0.6, 'neutral']]) };
    if (t >= K.mentira) { y = -1.0 + 0.62 * easeO(prog(t, K.mentira + 0.1, K.mentira + 0.7)); p.handL = V(x - 0.3, 0.7, z + 0.4); p.handR = V(x + 0.3, 0.7, z + 0.4); }
  } else if (t < K.crees) {                                                // orilla y arena empapada: intenta zafar
    p = { ...flail(0.5, 7, 1.2), look: V(x, 1.3, 3), squash: breathe(t), ...moodAt(t, [[c[2], 'worried'], [K.empap, 'surprised']]) };
  } else if (t < c[3]) {                                                   // "creés que te va a tragar... patalear"
    const a = 0.8 + 1.4 * win(t, K.patalear - 0.2, c[3], 0.2);
    p = { ...flail(a, 12, 1.1), look: V(x, 1.3, 3), squash: 1 + 0.03 * Math.sin(t * 16), ...moodAt(t, [[K.crees, 'worried'], [K.tragar, 'surprised']]) };
  } else if (w === 'C' && t < c[4]) {                                      // flotás: en el corte
    y = lerp(-0.64, -0.62, 1) + 0.03 * Math.sin(t * 2.6) * win(t, K.flotas, c[4], 0.3);
    const hw = win(t, K.cintura - 0.4, c[4], 0.25);
    p = { handL: V(x - 0.34, hw > 0.1 ? 0.18 : 1.0, z + 0.3), handR: V(x + 0.34, hw > 0.1 ? 0.18 : 1.0, z + 0.3), wL: 1, wR: 1, look: V(x + 0.3 * Math.sin(t), 1.3, 3), squash: breathe(t), face: 0.25,
      ...moodAt(t, [[c[3], 'surprised'], [K.doble, 'neutral'], [K.flotas, 'happy']]) };
    if (hw <= 0.1) { p.handL = talk(t, x, z, -1); p.wL = 0.7; p.handR = talk(t, x, z, 1, 2); p.wR = 0.5; }
  } else if (t < K.unos) {                                                 // querés sacar la pierna y no suelta
    const pull = win(t, K.sacar, K.suelta - 0.3, 0.2), snap = t >= K.suelta - 0.3 ? Math.exp(-6 * (t - (K.suelta - 0.3))) * Math.cos(26 * (t - (K.suelta - 0.3))) : 0;
    lean = 0.35 * pull; face = 0.45 * pull;
    p = { handL: V(x - 0.35, y + 0.55, z + 0.5 + 0.1 * pull), handR: V(x + 0.25, y + 0.7, z + 0.5), wL: 1, wR: 0.8, look: V(x, 1.3, 3), crouch: 0.4 * pull, squash: 1 - 0.06 * snap, tilt: 0.05 * snap,
      ...moodAt(t, [[c[4], 'surprised'], [K.sacar - 0.2, 'effort'], [K.suelta, 'worried']]) };
    x += 0.03 * snap;
  } else if (t < K.forc - 0.3) {                                           // mira a los físicos
    const tug = win(t, K.solo, K.mediano, 0.2);
    lean = 0.15 * tug; p = { handL: V(x - 0.3, y + 1.0, z + 0.4), handR: V(x + 0.3, y + 1.0, z + 0.4), wL: 0.5, wR: 0.5, look: V(x - 1.5, 1.3, 2.2), face: 0.2, squash: breathe(t), ...moodAt(t, [[K.unos, 'worried'], [K.solo, 'effort'], [K.mediano + 0.2, 'worried']]) };
  } else if (t < c[7]) {                                                   // forcejea
    p = { ...flail(1.9, 14, 1.2), look: V(x, 1.3, 3), squash: 1 + 0.035 * Math.sin(t * 20), lean: 0.1 * Math.sin(t * 11), ...moodAt(t, [[K.forc - 0.3, 'effort'], [K.peor, 'angry'], [K.rapido, 'surprised']]) };
  } else if (w === 'S') {                                                  // marea y sol
    const sw = win(t, K.sol, c[8], 0.2);
    p = { handL: V(x - 0.4, y + 1.2, z + 0.4), handR: sw > 0.2 ? V(x + 0.12, y + 1.1 + 0.05 * Math.sin(t * 8), z + 0.55) : V(x + 0.4, y + 1.25, z + 0.4), wL: 0.9, wR: 1, look: V(x, 1.3, 3), squash: breathe(t), ...moodAt(t, [[c[7], 'worried'], [K.marea, 'surprised'], [K.sol, 'worried']]) };
  } else if (t < c[9]) {                                                   // el amigo tira y duele
    const tug = win(t, K.tires, K.lastimar + 0.6, 0.2), jerk = Math.max(0, Math.sin((t - K.tires) * 5)) * tug;
    face = -0.3; p = { handR: V(x + 0.55, y + 1.0 + 0.1 * jerk, z + 0.45), wR: 1, handL: V(x - 0.4, y + 1.2, z + 0.3), wL: 0.8, look: V(x + 0.4, 1.3, 3), lean: 0.12 * jerk, squash: 1 - 0.03 * jerk,
      ...moodAt(t, [[c[8], 'worried'], [K.otros, 'effort'], [K.lastimar, 'angry']]) };
  } else if (w === 'A' && t < c[11]) {                                     // tirate hacia atrás y flotá
    const lie = easeIO(prog(t, K.atras - 0.1, K.atras + 0.55)), spread = win(t, K.reparti - 0.2, c[10], 0.3);
    lean = -1.3 * lie; face = 1.2 * lie; y = lerp(sink(t), -0.3, lie) + 0.1 * easeO(prog(t, K.flotar, K.flotar + 0.6));
    p = { handL: V(x - 0.7 - 0.1 * spread, y + 0.35 + 0.05 * Math.sin(t * 3), z + 0.2), handR: V(x + 0.7 + 0.1 * spread, y + 0.35 + 0.05 * Math.sin(t * 3 + 1), z + 0.2), wL: 0.9, wR: 0.9, look: V(x + 1.0, 2.5, 3), squash: breathe(t), ...moodAt(t, [[c[9], 'worried'], [K.boca, 'neutral'], [K.flotar, 'happy']]) };
  } else if (w === 'C') {                                                  // mueve las piernas despacio (corte)
    lean = -0.5; face = 0.3; y = -0.55;
    p = { handL: V(x - 0.6, 0.15, z + 0.1), handR: V(x + 0.6, 0.15, z + 0.1), wL: 0.9, wR: 0.9, look: V(x + 0.5, 1.6, 3), walk: 0.7, phase: (t - S_C2) * 0.9, stride: 0.34, ...moodAt(t, [[S_C2, 'neutral'], [K.mueve, 'sly'], [K.afloje, 'happy']]) };
  } else if (t < c[12]) {                                                  // sale de a poco y llega al borde
    const m = easeIO(prog(t, c[11] + 0.2, K.borde + 0.3)), up = easeIO(prog(t, K.borde - 0.2, K.borde + 0.7));
    x = xe(t); lean = 0.5 * (1 - up); face = lerp(-0.75, 0.25, up);
    y = lerp(-0.5, 0, easeIO(prog(t, c[11] + 0.3, K.borde + 0.3)));
    p = { handL: V(x - 0.45, y + 0.35 + 0.12 * Math.sin(t * 5), z + 0.55), handR: V(x + 0.25, y + 0.35 + 0.12 * Math.sin(t * 5 + 2), z + 0.55), wL: 1 - up, wR: 1 - up, look: V(x - 0.2, 1.6, 3), squash: settle(t, K.borde + 0.7, 0.1), ...moodAt(t, [[c[11], 'neutral'], [K.pacien, 'effort'], [K.borde, 'happy']]) };
  } else {                                                                 // a salvo
    x = -1.9; y = 0; face = 0.25;
    p = { handL: V(x - 0.45, 1.5 + 0.12 * Math.sin(t * 7), z + 0.2), wL: win(t, c[12], c[12] + 0.5, 0.3), handR: talk(t, x, z, 1, 1), wR: 0.7, look: V(x + 0.3, 1.4, 3), squash: breathe(t), mood: 'happy' };
  }
  you.pose(alive({ x, y, z, face, lean, blink: blinkAt(t, 0), ...p }, t, 0)); you.head.getWorldPosition(P.h);
  // el borde de barro alrededor de la cadera
  const sunk = (w === 'A' || w === 'M' || w === 'S') && y < -0.04, nearX = w === 'A' && t >= c[11] ? x : X0[w];
  collar.visible = sunk; if (sunk) { const st = 1 + 0.08 * Math.sin(t * 6); collar.position.set(nearX, 0.03, z); collar.scale.set(st * 1.15 + (t >= K.forc - 0.3 && t < c[7] ? 0.15 * Math.sin(t * 17) : 0), st, 1.15); }
}

// ---------- físicos y amigo ----------
function poseOthers(t) {
  const w = where(t), sx = sci.root, fx = friend.root;
  const onSci = w === 'A' && t >= c[5] - 0.2 && t < c[7]; sx.visible = clip.visible = onSci;
  if (onSci) {
    const e = back(lin(t, c[5], c[5] + 0.5)), x = lerp(-3.4, -1.45, e);
    sci.pose(alive({ x, y: 0, z: 0.7, face: 0.95, walk: 1 - e > 0.02 ? 1 : 0, phase: x * 1.2, handL: V(x + 0.38, 1.0, 1.0), wL: 1, handR: talk(t, x, 0.7, 1, 1), wR: 0.5, look: V(0.4, 1.0, 1.5), mood: t >= K.solo ? 'surprised' : 'neutral', squash: breathe(t, 1), blink: blinkAt(t, 0.7) }, t, 3));
    clip.position.set(x + 0.38, 1.0, 1.0); clip.rotation.z = 0.1; sci.head.getWorldPosition(P.sci);
  }
  const onFr = w === 'A' && t >= c[8] && t < c[9]; fx.visible = onFr;
  if (onFr) {
    const e = back(lin(t, c[8], c[8] + 0.5)), pull = win(t, K.tires, K.lastimar + 0.6, 0.2), jerk = Math.max(0, Math.sin((t - K.tires) * 5)) * pull;
    const x = lerp(3.4, 1.5, e) + 0.12 * jerk;
    friend.pose(alive({ x, y: 0, z: 0.4, face: -1.0, walk: e < 0.98 ? 1 : 0, phase: -x * 1.2, handL: V(0.85, 0.75, 0.62), handR: V(0.85, 0.75, 0.62), wL: win(t, c[8] + 0.3, c[9], 0.15), wR: win(t, c[8] + 0.3, c[9], 0.15), lean: -0.28 * pull - 0.08, look: V(0, 1.3, 2.6), mood: t < K.tires ? 'neutral' : 'effort', squash: breathe(t, 2), blink: blinkAt(t, 1.2) }, t, 5));
    friend.head.getWorldPosition(P.fr);
  }
}

// ---------- efectos ----------
function effects(t) {
  const w = where(t), x0 = X0[w];
  // anillos de ondas en el pozo (más fuertes cuando te movés)
  const act = w === 'A' || w === 'M' || w === 'S', stir = win(t, 0, 3.0, 0.4) + win(t, K.crees, c[3], 0.3) + win(t, K.sacar, K.suelta, 0.2) + win(t, K.forc - 0.3, c[7], 0.3) + win(t, S_A4, c[9], 0.3) + win(t, c[11], K.borde, 0.3) + 0.3;
  for (const [rings, cx] of [[ringsA, 0], [ringsM, MX], [ringsS, SX]]) rings.forEach((m, i) => {
    const on = act && cx === x0, u = ((t * (0.5 + 0.25 * Math.min(stir, 1.6)) + i / 3) % 1 + 1) % 1;
    m.visible = on; if (on) { const r = (0.55 + 1.1 * u) * (1 + 0.1 * Math.sin(t * 20) * (stir > 1.2 ? 1 : 0)); m.scale.set(r, r * 0.83, 1); m.material.opacity = 0.55 * (1 - u); }
  });
  // arena salpicando alrededor de la cadera
  const gy = you.root.position.y, gOn = (w === 'A' || w === 'M') && gy < -0.04 && (win(t, 0, 2.2, 0.3) + win(t, K.crees, c[3], 0.3) + win(t, K.sacar, K.suelta + 0.5, 0.2) + win(t, K.forc - 0.3, c[7], 0.3) + win(t, S_A4, c[9], 0.3)) > 0.4;
  grains.forEach((m, i) => { const u = ((t * 1.6 + i / grains.length) % 1 + 1) % 1, a = i * 2.4 + 0.7 * Math.floor(t * 1.6 + i / grains.length), r = 0.35 + 0.5 * u; m.visible = gOn;
    if (gOn) m.position.set(you.root.position.x + Math.cos(a) * r, 0.05 + 0.8 * u * (1 - u) * 2.2, you.root.position.z + Math.sin(a) * r * 0.8 + 0.2); });
  puff(t, 0.05, -0.25, 0.7, -1, 0.1); puff(t, 0.12, 0.35, 0.7, 1, 0.1); puff(t, K.suelta - 0.3, -0.3, 0.7, -1, 0.1); puff(t, K.rodillas + 0.0, 0.3, 0.8, 1, 0.1);
  // CORTE: gotitas de agua en la arena; entran por las piernas cuando las movés
  const flow = win(t, S_C2, S_A5, 0.5) * (t >= S_C2 ? 1 : 0), inC = w === 'C';
  wdots.forEach((m, i) => { m.visible = inC; if (!inC) return;
    if (t < c[4]) { const bx = CX + (i - 7.5) * 0.5, by = -0.4 - ((i * 37) % 10) / 10 * 1.9; m.position.set(bx + 0.08 * Math.sin(t * 1.6 + i), by + 0.06 * Math.cos(t * 1.9 + i), 0.96); }
    else { const u = (((t * 0.55) + i / 16) % 1 + 1) % 1, side = i % 2 ? 1 : -1; m.position.set(CX + side * (0.9 - 0.62 * u + 0.1 * Math.sin(t * 4 + i)), -0.05 - 1.55 * u, 0.96); } });
  // marea y sol (playa)
  const rise = lin(t, K.marea - 0.4, c[8]) , bob = 0.025 * Math.sin(t * 3);
  tide.visible = w === 'S'; tide.position.y = 0.02 + 0.42 * easeIO(rise) + bob; tideFoam.position.x = 0.15 * Math.sin(t * 2.2);
  sun.visible = w === 'S'; const sk = w === 'S' ? popIn(t, K.sol - 0.35, c[8] + 1, 0.4) : 0; sun.scale.setScalar(Math.max(sk * 0.5, 0.001)); sun.rotation.z = t * 0.4;
  // auto con gancho (el equivalente en fuerza)
  const ck = (w === 'A' && t >= K.levantar - 0.1 && t < c[6] + 0.0) ? popIn(t, K.levantar - 0.1, c[6], 0.3) : 0;
  car.visible = hook.visible = ck > 0.01;
  if (car.visible) { const ly = 1.0 + 0.5 * ck + 0.1 * Math.sin(t * 5) * ck; car.position.set(1.35, ly, 0.2); car.scale.setScalar(Math.max(ck * 0.65, 0.001)); car.rotation.z = 0.06 * Math.sin(t * 3);
    const top = 6.0, h0 = ly + 1.0; hook.scale.y = Math.max(top - h0, 0.01); hook.position.set(1.35, h0 + (top - h0) / 2, 0.2); }
  // cine
  const film = w === 'M'; filmTint.material.opacity = film ? 0.18 : 0; bars.forEach(b => { b.material.opacity = film ? 1 : 0; });
  strangerA.root.visible = w === 'A' && t >= S_A2 && t < c[3];
  // signos
  const gl = (m, pos, dx, dy, kk, spin) => k.glyphAt(m, pos, dx, dy, kk, spin);
  gl(bang, P.h, 0, 0.55, t < 1.1 ? popIn(t, -0.5, 1.1) : (t >= K.suelta - 0.1 && t < K.suelta + 1.2 && w === 'A' ? popIn(t, K.suelta - 0.1, K.suelta + 1.2) : 0), 0.1 * Math.sin(t * 9));
  gl(bang2, P.h, 0.45, 0.45, (w === 'A' && t >= K.rapido && t < c[7]) ? popIn(t, K.rapido, c[7]) : 0, 0.1 * Math.sin(t * 9));
  gl(xMent, P.a.set(MX + 0.6, 1.0, 1.0), 0, 0, w === 'M' && t >= K.mentira ? popIn(t, K.mentira, c[2] + 0.1) : 0, 0.08 * Math.sin(t * 6));
  gl(xTire, P.a.set(0.75, 1.9, 0.9), 0, 0, w === 'A' && t >= K.tires && t < K.otros ? popIn(t, K.tires, K.otros) : 0, 0.1 * Math.sin(t * 7));
  gl(okFlot, P.h, 0.5, 0.35, w === 'A' && t >= K.flotar && t < c[10] ? popIn(t, K.flotar, c[10] + 0.4) : 0, 0);
  gl(okEnd, P.h, 0.6, 0.35, t >= c[12] ? popIn(t, c[12] + 0.2, END + 1) : 0, 0);
  gl(dots, P.h, 0.5, 0.35, w === 'A' && t >= c[11] && t < K.borde ? popIn(t, c[11] + 0.1, K.borde) : 0, 0.1 * Math.sin(t * 4));
  sparks.forEach((m, i) => { const kk = (w === 'C' && t >= K.flotas && t < c[4] - 1) ? popIn(t, K.flotas + 0.08 * i, K.flotas + 0.9 + 0.1 * i) : 0; gl(m, P.h, (i % 2 ? 0.55 : -0.55) * (1 + 0.2 * i), 0.1 + 0.3 * (i >> 1), kk, t * 4 + i); });
  sweat.forEach((m, i) => { const on = (w === 'S' && t >= K.sol) || (w === 'A' && t >= c[9] - 0 && false), u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return;
    m.position.set(P.h.x + s * (0.3 + 0.2 * u), P.h.y + 0.2 + 0.25 * u - 0.55 * u * u, P.h.z + 0.25); m.scale.set(1 - u * 0.8, 1.4 * (1 - u * 0.8), 1 - u * 0.8); });
}

// ---------- cámara ----------
const A = 0.4;
// vocabulario de planos: G general, W muy general (dos personajes), M medio, F cara, D detalle piernas/arena, L contrapicado, T cenital
// (cG/cF/cD/cL/cM: lo mismo en el corte de la arena, donde el personaje está a z = 0,1 y hay un vidrio de arena en z = 0,9)
const KIND = {
  G: x => [[x, 1.5, 6.2], [x, 0.9, A]], W: x => [[x, 1.5, 7.6], [x, 1.0, A]], M: x => [[x + 0.3, 1.3, 4.8], [x, 1.0, A]],
  F: (x, h = 1.3) => [[x, h + 0.15, 3.5], [x, h, A]], D: x => [[x + 0.5, 0.45, 3.3], [x, 0.1, A]], L: x => [[x - 0.4, 0.12, 4.0], [x, 1.2, A]], T: x => [[x, 5.2, 2.6], [x, 0, A]],
  cG: x => [[x, 0.7, 5.4], [x, 0.35, 0.1]], cF: x => [[x, 0.9, 3.9], [x, 0.75, 0.1]], cD: x => [[x + 0.3, -0.1, 4.2], [x, -0.6, 0.1]], cL: x => [[x - 0.4, -0.3, 4.4], [x, 0.8, 0.1]], cM: x => [[x + 0.3, 0.6, 4.8], [x, 0.4, 0.1]],
};
const sh = (t, kind, x = 0, o = {}, h) => { const [pos, look] = KIND[kind](x, h); return { t, pos, look, ...o }; };
const xe = t => -1.9 * easeIO(prog(t, c[11] + 0.2, K.borde + 0.3));      // dónde está vos mientras sale
const shotList = [
  // 0-3: se hunde de golpe (general, cara, arena, cenital, contrapicado)
  sh(0, 'G'), sh(0.55, 'F', 0, {}, 1.2), sh(1.2, 'D'), sh(1.9, 'T'), sh(2.5, 'L', 0.2),
  // 3-5,5: película (mito)
  sh(S_M, 'G', MX, { cut: true }), sh(3.8, 'F', MX, {}, 0.7), sh(4.4, 'L', MX), sh(K.mentira - 0.1, 'T', MX),
  // 5,5-12,4: orillas, arena empapada, creés que te traga, patalear
  { t: S_A2, pos: [-1.0, 1.7, 7.0], look: [0, 1.3, -2], cut: true }, { t: 6.3, pos: [-1.6, 1.3, 4.4], look: [0.8, 1.2, -3], glide: true },
  sh(K.empap - 0.2, 'D'), sh(K.agua + 0.2, 'L', -0.1), sh(K.crees - 0.1, 'M'), sh(K.tragar - 0.2, 'F'), sh(K.asi2 - 0.1, 'T'), sh(K.asi2 + 0.7, 'G'), sh(K.patalear, 'L', 0),
  // 12,4-19,4: corte de la arena (flotás, cintura)
  sh(S_C, 'cG', CX, { cut: true }), sh(13.6, 'cD', CX), sh(K.doble - 0.3, 'cF', CX), sh(K.cuerpo + 0.3, 'cG', CX), sh(K.flotas - 0.1, 'cM', CX), sh(17.5, 'cD', CX), sh(K.cintura - 0.5, 'cL', CX), sh(K.cintura + 0.3, 'cF', CX),
  // 19,4-24: lo peligroso, la pierna que no suelta
  sh(S_A3, 'G', 0, { cut: true }), sh(K.peligro - 0.1, 'F'), sh(K.sacar - 0.4, 'D'), sh(K.pierna, 'L'), sh(K.suelta - 0.3, 'F'), sh(K.suelta + 0.5, 'T'),
  // 24-30,4: físicos y el auto
  sh(c[5], 'W', -0.7), sh(K.unos + 0.5, 'F', -1.45, {}, 1.3), sh(K.lab + 0.3, 'W', -0.7), sh(K.solo - 0.2, 'D'), sh(K.pie + 0.6, 'L', 0.3), sh(K.levantar - 0.3, 'W', 0.7), sh(K.auto - 0.1, 'M', 0.9), sh(K.mediano, 'W', 0.7),
  // 30,4-35,7: forcejea y se hunde más
  sh(c[6], 'G'), sh(K.forc - 0.1, 'F'), sh(K.afloja - 0.5, 'D'), sh(K.afloja + 0.6, 'T'), sh(34.3, 'L'), sh(K.rapido - 0.2, 'F'),
  // 35,7-40,2: marea y sol
  sh(S_S, 'G', SX, { cut: true }), sh(K.marea - 0.4, 'D', SX), sh(K.marea + 0.7, 'L', SX), { t: K.sol - 0.7, pos: [SX + 0.4, 1.5, 7.0], look: [SX + 0.5, 1.6, 0] }, sh(K.sol + 0.3, 'F', SX), sh(K.desh, 'D', SX),
  // 40,2-46: el amigo tira
  sh(S_A4, 'W', 0.75, { cut: true }), sh(K.primero - 0.3, 'M', 0.5), sh(K.tires - 0.1, 'F'), sh(K.tires + 0.8, 'W', 0.75), sh(K.otros, 'L', 0.75), sh(K.otros + 1.0, 'F'), sh(K.lastimar, 'T'),
  // 46-50: tirate hacia atrás y flotá
  sh(c[9], 'G', -0.5), sh(c[9] + 0.8, 'L', -0.5), sh(K.boca - 0.1, 'T', -0.5), sh(K.reparti - 0.2, 'M', -0.5), sh(K.flotar - 0.2, 'D', -0.5),
  // 50,5-55,7: corte, piernas despacio, entra el agua
  sh(S_C2, 'cG', CX, { cut: true }), sh(K.mueve - 0.2, 'cD', CX), sh(K.mueve + 0.8, 'cF', CX), sh(K.entre - 0.3, 'cD', CX), sh(K.entre + 0.7, 'cL', CX), sh(K.afloje, 'cM', CX),
  // 55,7-59: sale de a poco, camina hacia el borde
  sh(S_A5, 'G', xe(S_A5), { cut: true }), sh(K.poco - 0.3, 'F', xe(K.poco), {}, 0.9), sh(K.poco + 0.5, 'D', xe(K.poco + 0.5)), sh(K.pacien, 'L', xe(K.pacien)), sh(K.pacien + 0.9, 'M', xe(K.pacien + 0.9)),
  // 59-65: a salvo (cierra como abre)
  sh(c[12], 'G', -1.9), sh(c[12] + 0.9, 'F', -1.9, {}, 1.5), sh(K.pelees, 'L', -1.9), sh(K.flota2 - 0.1, 'M', -1.9), sh(K.movete - 0.3, 'T', -1.9), sh(K.movete + 0.6, 'F', -1.9, {}, 1.5), sh(K.sali - 0.3, 'G', -1.9),
];
k.shots(shotList, { sway: 0.026, push: 0.06 });

// ---------- carteles ----------
const B2 = (text, from, to) => tag({ text, big: true, off: BIG, from, to });
const B3 = (text, from, to) => tag({ text, big: true, off: [540, 250], from, to });
B2('¡ARENA MOVEDIZA!', -0.4, 2.95);
B2('En las películas', K.peli - 0.15, K.mentira - 0.05); B2('¡MENTIRA!', K.mentira, S_A2 + 0.5);
B2('Ríos y playas', K.orillas - 0.1, K.empap - 0.3); B2('Arena + agua', K.empap - 0.1, K.crees - 0.1); B2('¿Te traga entero?', K.crees, K.asi2 - 0.1);
B2('Arena: 2 g/cm³', K.doble - 0.1, K.flotas - 0.1); B3('Cuerpo: 1 g/cm³', K.cuerpo - 0.05, K.flotas - 0.1); B2('¡Flotás!', K.flotas, K.cintura - 0.5);
tag({ text: 'Máximo: la cintura', at: () => P.a.set(CX, 0.15, 0.5), off: [0, 200], from: K.cintura - 0.4, to: c[4] - 0.05 });
B2('¡No la suelta!', K.suelta - 0.15, c[5] - 0.05);
tag({ text: 'Físicos', at: () => P.h.copy(P.sci).add(P.a.set(0, 0.35, 0)), off: [-60, -250], from: K.unos + 0.05, to: K.lab + 0.6 });
B2('Un solo pie', K.solo, K.levantar - 0.1); B2('Un auto mediano', K.levantar, c[6] - 0.1);
B2('¡No forcejees!', K.forc, K.afloja - 0.2); B3('La arena se afloja', K.afloja - 0.1, K.rapido - 0.1); B2('¡Más rápido!', K.rapido, c[7] - 0.1);
B2('¡Sube la marea!', K.marea - 0.1, K.sol - 0.3); B2('Deshidratación', K.sol, S_A4 - 0.1);
B2('¡No tires!', K.tires, K.otros - 0.1); B3('Pueden lastimarte', K.otros, c[9] - 0.1);
B2('Boca arriba', K.boca - 0.05, K.reparti - 0.15); B2('Repartí el peso', K.reparti - 0.1, K.flotar - 0.1); B2('¡Flotás!', K.flotar, S_C2 - 0.15);
B2('Mové despacio', K.mueve - 0.1, K.entre - 0.2); B2('Entra agua', K.entre - 0.15, c[11] - 0.1);
B2('De a poco', K.poco - 0.05, K.borde - 0.5); B2('¡Al borde!', K.borde - 0.4, c[12] - 0.05);
B3('No pelees', K.pelees - 0.1, K.flota2 - 0.1); B3('Flotá', K.flota2 - 0.05, K.movete - 0.1); B3('Movete despacio', K.movete - 0.05, K.sali - 0.1); B3('Salí', K.sali - 0.05, END + 1);

// ---------- sonidos (pocos tipos: riser_to hasta cada revelación, boom en el golpe) ----------
sfx(0.04, 'thud', 0.9); sfx(0.1, 'puff', 0.5); sfx(0.5, 'thud', 0.4);
sfx(K.mentira, 'boom', 0.5);
sfx(K.sacar + 0.1, 'tap', 0.4); sfx(K.suelta - 0.3, 'thud', 0.7);
sfx(VOZ5 - 0.05, 'riser_to', 0.9); sfx(VOZ5, 'boom', 0.55);
sfx(K.levantar, 'clang', 0.5); sfx(K.auto, 'thud', 0.5);
sfx(K.forc, 'puff', 0.5); sfx(K.rapido, 'thud', 0.5);
sfx(K.marea, 'splash', 0.5); sfx(K.sol, 'pop', 0.5);
sfx(K.tires, 'thud', 0.5); sfx(K.lastimar, 'tap', 0.5);
sfx(K.flotar, 'splash', 0.4);
sfx(VOZ10 - 0.05, 'riser_to', 0.9); sfx(VOZ10, 'boom', 0.55);
sfx(K.entre, 'splash', 0.5); sfx(K.borde, 'thud', 0.6); sfx(c[12] + 0.2, 'pop', 0.5);

// ---------- cuadro ----------
k.follow(t => { const w = where(t); return V(X0[w], 1.0, 0.4); });
k.run(t => { poseYou(t); poseOthers(t); effects(t); });
