// Episodio (En 60 Segundos): el ojo del avestruz es más grande que su cerebro, y no esconde la cabeza en la arena.
// Decorados lado a lado en x: SABANA (0; con tres zonas: A = científico + avestruz, la del turista a la izquierda),
// LABORATORIO (40) y NIDO (80). El avestruz es un animal de caricatura hecho por código (elipsoides con contorno,
// cuello y patas de esferas en cadena). Todo lo chico usa tamaños ABSOLUTOS.
//
// LISTA DE TOMAS (tiempos de out/avestruz/timing.json)
// SABANA 0.0  general: avestruz entero mirando a cámara + científico con el ojo y el cerebro en las manos (cuadro 0)
//        1.1  medio cuerpo del científico: levanta el ojo y el cerebro
//        2.1  primer plano de la cara del avestruz: ojos enormes, parpadea
//        3.1  contrapicado general: el avestruz inclina la cabeza hacia abajo
//        4.4  plano medio lateral: baja la cabeza al piso (lo que "todos creen"), el científico niega
// LAB    5.96 CORTE: general del laboratorio, pizarrón con el ojo y el cerebro a escala
//        7.0  primer plano de la mesa: el ojo con la regla (5 cm)
//        8.2  contrapicado del científico asombrado
//        9.7  plano medio de la mesa con el ojo y el cerebro
//        10.8 primer plano: el cerebro (como una nuez) al lado del ojo
// SABANA 12.38 CORTE: avestruz alerta, el león aparece lejos
//        13.5 primer plano del ojo que mira al león
//        14.4 el avestruz arranca a correr (lateral, viaje de cámara)
//        15.5 general: sigue corriendo, polvo y líneas de velocidad
//        16.48 turista con binoculares en primer plano, el avestruz lejos con la cabeza baja
//        17.9 primer plano del turista con "?"
//        19.1 plano medio: el turista señala
// NIDO   20.14 CORTE: general del pozo con huevos y el avestruz parado al lado
//        21.5 primer plano del pozo con los huevos
//        22.8 contrapicado: el avestruz mira hacia adentro del pozo
//        23.7 plano medio: agacha la cabeza
//        24.9 primer plano: el pico da vuelta un huevo
// SABANA 26.15 CORTE: general, el león se acerca
//        27.2 plano medio: el avestruz se tira al piso
//        28.3 primer plano: cuello y cabeza estirados en el piso
//        29.4 el turista lo ve de lejos: parece un montículo sin cabeza
//        30.6 primer plano del turista "!"
//        31.55 CORTE: igual al cuadro 0 (cierra el bucle)
//        32.7 el ojo y el cerebro; 33.7 cara del avestruz; 34.7 general: la cabeza arriba, "no"
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';

const k = await setup('avestruz', { sky: [[0, '#6fbdf0'], [0.55, '#bfe6f7'], [1, '#ffeec2']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const LX = 40, NX = 80;
const T = { a: V(0, 0, 0), b: V(0, 0, 0), h: V(0, 0, 0), p: V(0, 0, 0), q: V(0, 0, 0), t: V(0, 0, 0) };
const easeIO = u => u * u * (3 - 2 * u);
const smooth = (t, a, b) => easeIO(clamp01((t - a) / (b - a)));
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function ell(parent, color, sx, sy, sz, x, y, z, w = 0.02) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), flat(color)); m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  if (w > 0) outlined(m, w / Math.cbrt(sx * sy * sz)); m.receiveShadow = false; parent.add(m); return m;
}
const bez = (a, b, c2, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * b[0] + u * u * c2[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c2[1]]; };

// ---------- tiempos ----------
const ojoT = at('ojo', 0), cerebroT = at('cerebro', 0), cabezaT = at('cabeza', c[1]), mentiraT = at('mentira', c[1]);
const cincoT = at('cinco', c[2]), grandeT = at('el', cincoT + 0.5), cerebro2T = at('cerebro', c[2]) , nuezT = at('nuez', c[2]);
const peligroT = at('peligro', c[3]), correT = at('corre', c[3]), setentaT = at('setenta', c[3]);
const esconT = at('esconde', c[4]), arenaT = at('arena', c[4]);
const IMPACT = at('porque', c[5]), nidoT = at('nido', c[5]), pozoT = at('pozo', c[5]), agachaT = at('agacha', c[5]), huevosT = at('huevos', c[5]), picoT = at('pico', c[5]);
const peligro2T = at('peligro', c[6]), tiraT = at('tira', c[6]), cuelloT = at('cuello', c[6]), lejosT = at('lejos', c[6]), enterroT = at('enterr', c[6]);
const ojo3T = at('ojo', c[7]), cerebro3T = at('cerebro', c[7]), peroT = at('pero', c[7]), nuncaT = at('nunca', c[7]);

// =====================================================================================
// EL AVESTRUZ (caricatura: ojos enormes)
// =====================================================================================
const BLACK = 0x2c2a33, WHITE = 0xf4f1ea, SKIN = 0xe9b9a6, BEAK = 0xf0a48a;
const NECK_N = 20, LEG_N = 16;
const sph = new THREE.SphereGeometry(1, 12, 8);
function chain(parent, n, color) {
  const arr = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(sph, flat(color)); m.castShadow = true; parent.add(m); arr.push(m); }
  return arr;
}
function placeChain(arr, pts, r0, r1, z) {
  arr.forEach((m, i) => { const u = i / (arr.length - 1), p = pts(u), r = lerp(r0, r1, u); m.position.set(p[0], p[1], z); m.scale.setScalar(r); m.userData.r = r; });
}
function makeOstrich() {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const trunk = ell(body, BLACK, 0.62, 0.48, 0.44, 0, 0, 0, 0.03);
  const tail = ell(body, WHITE, 0.3, 0.24, 0.28, -0.62, 0.14, 0, 0.025);
  const tail2 = ell(body, WHITE, 0.22, 0.2, 0.2, -0.78, 0.0, 0.08, 0.02);
  const belly = ell(body, WHITE, 0.4, 0.2, 0.36, 0.05, -0.3, 0, 0.02);
  const wings = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(0.12, 0.12, s * 0.4); body.add(g);
    const w1 = ell(g, BLACK, 0.4, 0.17, 0.09, -0.32, 0, s * 0.02, 0.022); const w2 = ell(g, WHITE, 0.2, 0.13, 0.07, -0.66, 0, s * 0.02, 0.02);
    return g;
  });
  const neck = chain(root, NECK_N, SKIN);
  const legs = [-1, 1].map(s => ({ s, ch: chain(root, LEG_N, SKIN), foot: ell(root, 0xd9a58f, 0.2, 0.05, 0.1, 0, 0.05, s * 0.2, 0.014) }));
  const head = new THREE.Group(); root.add(head);
  ell(head, SKIN, 0.2, 0.15, 0.15, 0, 0, 0, 0.025);
  const beak = ell(head, BEAK, 0.17, 0.05, 0.085, 0.24, -0.04, 0, 0.018);
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(0.07, 0.07, s * 0.115); head.add(g);
    const w = ell(g, 0xffffff, 0.125, 0.13, 0.075, 0, 0, 0, 0.018);
    const pu = ell(g, 0x15171c, 0.065, 0.075, 0.04, 0.075, -0.005, s * 0.035, 0);
    const hl = ell(g, 0xffffff, 0.022, 0.022, 0.02, 0.105, 0.03, s * 0.05, 0);
    const lash = [0, 1, 2].map(i => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.014, 0.014), basic(0x15171c)); l.position.set(0.04 + i * 0.01, 0.15 + i * 0.012, s * (0.02 + i * 0.03)); l.rotation.z = 0.5 - i * 0.55; l.rotation.x = s * (0.2 + i * 0.25); g.add(l); return l; });
    return { g, w, pu, hl };
  });
  const headW = new THREE.Vector3();
  const NECKS = { // [base->control->head]: puntos en el espacio del cuerpo (sin la altura del cuerpo)
    up: { H: [0.78, 2.3], C: [0.3, 1.9] }, mid: { H: [1.1, 1.0], C: [1.25, 1.9] }, low: { H: [1.2, 0.3], C: [1.35, 1.55] },
  };
  const state = { head: V(0, 0, 0) };
  /** neck: { a: 'up'|'mid'|'low'|'flat', b, k } mezcla entre dos cuellos. lie: 0 parado, 1 tirado. */
  function pose({ x = 0, y = 0, z = 0, yaw = 0, s = 0.9, lie = 0, neck: nk = { a: 'up' }, hyaw = 0, hpitch = 0, hroll = 0, run = 0, ph = 0, spread = 0, blink = 0, look = [0, 0], sq = 1, visible = true, bob = 0 } = {}) {
    root.visible = visible; if (!visible) return;
    root.position.set(x, y, z); root.rotation.y = yaw; root.scale.setScalar(s);
    const bodyY = lerp(1.22, 0.52, lie) + bob + 0.05 * run * Math.abs(Math.sin(ph));
    body.position.set(0, bodyY, 0); body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); body.rotation.z = 0.12 * run + 0.1 * lie;
    wings.forEach((g, i) => { const s2 = i ? 1 : -1; g.rotation.y = s2 * (0.12 + 0.55 * spread); g.rotation.z = 0.05 * Math.sin(t0 * 2) + 0.25 * run * Math.sin(ph * 2 + i); });
    // cuello
    const get = n => n === 'flat' ? { H: [1.7, 0.24], C: [1.0, 0.22] } : NECKS[n];
    const A = get(nk.a), B = nk.b ? get(nk.b) : A, kk = nk.k || 0;
    const off = n => (n === 'up' || n === 'mid') ? bodyY - 1.22 : 0, nB = nk.b || nk.a;
    const Hn = [lerp(A.H[0], B.H[0], kk), lerp(A.H[1] + off(nk.a), B.H[1] + off(nB), kk)], Cn = [lerp(A.C[0], B.C[0], kk), lerp(A.C[1] + off(nk.a), B.C[1] + off(nB), kk)];
    const base = [0.46, bodyY + 0.3];
    placeChain(neck, u => bez(base, Cn, Hn, u), 0.1, 0.065, 0);
    head.position.set(Hn[0], Hn[1], 0);
    // la cabeza apunta en la dirección final del cuello (más lo que pida la toma)
    const dir = [Hn[0] - Cn[0], Hn[1] - Cn[1]];
    head.rotation.set(0, hyaw, Math.atan2(dir[1], dir[0]) * 0.55 + hpitch);
    head.rotation.order = 'YZX'; head.rotation.x = hroll;
    // ojos
    eyes.forEach(e => { const open = 1 - 0.92 * blink; e.w.scale.y = 0.13 * open + 0.0001; e.pu.visible = e.hl.visible = blink < 0.6; e.pu.position.y = -0.005 + look[1] * 0.025; e.pu.position.x = 0.075 + look[0] * 0.03; });
    // patas
    legs.forEach((L, i) => {
      const hip = [0.02, bodyY - 0.34], sg = i ? 1 : -1, zz = L.s * 0.22;
      const sw = Math.sin(ph + (i ? PI : 0)), lift = Math.max(0, Math.cos(ph + (i ? PI : 0)));
      let foot = [0.02 + 0.6 * run * sw, 0.06 + 0.5 * run * lift], knee = [hip[0] + 0.2 + 0.25 * run * lift, (hip[1] + foot[1]) / 2 + 0.05];
      if (lie > 0) { foot = [lerp(foot[0], 0.28, lie), lerp(foot[1], 0.06, lie)]; knee = [lerp(knee[0], 0.7, lie), lerp(knee[1], 0.3, lie)]; }
      placeChain(L.ch, u => bez(hip, knee, foot, u), 0.06, 0.05, zz);
      L.foot.position.set(foot[0] + 0.1, foot[1] - 0.0, zz); L.foot.rotation.z = 0.35 * run * (lift - 0.4);
    });
    root.updateMatrixWorld(true); head.getWorldPosition(state.head);
  }
  return { root, head, pose, state, eyes, beak };
}
let t0 = 0;

// =====================================================================================
// OBJETOS: ojo y cerebro (para comparar), león, turista
// =====================================================================================
function makeEyeObj(r = 0.17) {
  const g = new THREE.Group();
  ell(g, 0xffffff, r, r, r, 0, 0, 0, 0.022);
  disc(g, r * 0.62, 0x6b3a1c, 0, 0, r * 0.9); disc(g, r * 0.34, 0x15171c, 0, 0, r * 0.905); disc(g, r * 0.12, 0xffffff, r * 0.12, r * 0.14, r * 0.91);
  scene.add(g); return g;
}
function makeBrainObj(r = 0.085) {
  const g = new THREE.Group();
  for (const [dx, dy, dz, s] of [[-0.8, 0, 0, 0.7], [0.8, 0, 0, 0.7], [-0.35, 0.35, 0.1, 0.62], [0.35, 0.35, 0.1, 0.62], [0, -0.1, 0.35, 0.6], [-0.3, -0.3, 0, 0.55], [0.3, -0.3, 0, 0.55]]) ell(g, 0xf2a0b8, r * s, r * s, r * s, dx * r, dy * r, dz * r, 0.016);
  scene.add(g); return g;
}
function makeLion() {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  ell(body, 0xd9a24a, 0.62, 0.32, 0.3, 0, 0.62, 0, 0.025);
  const head = new THREE.Group(); head.position.set(0.72, 0.8, 0); body.add(head);
  ell(head, 0x9a5a2a, 0.34, 0.34, 0.2, -0.05, 0, 0, 0.025); ell(head, 0xe4b35a, 0.22, 0.2, 0.2, 0.1, -0.03, 0, 0.02);
  ell(head, 0x4a2a1a, 0.05, 0.04, 0.04, 0.3, -0.02, 0, 0);
  for (const s of [-1, 1]) { ell(head, 0xffffff, 0.05, 0.05, 0.03, 0.16, 0.08, s * 0.14, 0.01); ell(head, 0x15171c, 0.025, 0.025, 0.02, 0.2, 0.08, s * 0.16, 0); }
  const legs = [[0.45, -0.18], [0.45, 0.18], [-0.4, -0.18], [-0.4, 0.18]].map(([x, z]) => { const m = ell(body, 0xd9a24a, 0.09, 0.28, 0.09, x, 0.28, z, 0.015); return { m, x }; });
  const tl = ell(body, 0xd9a24a, 0.3, 0.04, 0.04, -0.85, 0.7, 0, 0.012); ell(body, 0x9a5a2a, 0.07, 0.07, 0.07, -1.15, 0.72, 0, 0.012);
  return { root, pose(x, z, yaw, t, vis = true) { root.visible = vis; if (!vis) return; root.position.set(x, 0, z); root.rotation.y = yaw; body.position.y = 0.03 * Math.abs(Math.sin(t * 6)); legs.forEach((L, i) => { L.m.position.x = L.x + 0.08 * Math.sin(t * 6 + (i % 2) * PI); }); head.rotation.z = 0.05 * Math.sin(t * 3); } };
}

// =====================================================================================
// SABANA (x = 0, ancho)
// =====================================================================================
surface(scene, tex.grass({ base: '#e3c872', blade: '#cfae57', light: '#f2dd92' }, 22, 12), 70, 40, 0, 0.001, -4, true);
hills(scene, 0, -13, [[-9, 6, 0xb9c47a], [-2, 8, 0xa9b86c], [8, 6.5, 0xb9c47a], [-16, 6, 0xa9b86c], [16, 6, 0xa9b86c]]);
hills(scene, 0, -10, [[-6, 4.2, 0xc9c27a], [5, 4.8, 0xc4bc72], [12, 4, 0xc9c27a], [-13, 4, 0xc4bc72]]);
{ const sun = new THREE.Mesh(new THREE.CircleGeometry(0.9, 30), basic(0xfff3b0)); sun.position.set(6.5, 6.4, -14); scene.add(sun); }
for (const [x, y, s] of [[-6, 6.8, 1.1], [1, 7.6, 0.9], [-12, 7.2, 1.0], [8, 5.6, 0.8], [-2.5, 5.4, 0.7]]) k.cloud(x, y, -12, s);
function acacia(x, z, h = 2.4, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const trunk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.11 * s, h, 8), flat(0x7a5232)), 0.018); trunk.position.y = h / 2; g.add(trunk);
  ell(g, 0x6fae4f, 1.1 * s, 0.26 * s, 0.7 * s, 0, h + 0.1, 0, 0.02); ell(g, 0x7cbc58, 0.7 * s, 0.2 * s, 0.5 * s, -0.5 * s, h + 0.32, 0.05, 0.016);
  return g;
}
acacia(-3.6, -7.5, 2.8, 1.2); acacia(3.4, -8, 2.4, 1.1); acacia(9, -6.5, 2.6, 1.2); acacia(-9.5, -8, 2.5, 1.1); acacia(-14, -7, 2.8, 1.2); acacia(15, -8, 2.4, 1.0); acacia(0, -9.5, 2.2, 1.0);
const tufts = [];
for (let i = 0; i < 36; i++) { const x = -13 + (i * 37 % 29) + (i % 3) * 0.3, z = -6.5 + ((i * 53) % 11) * 0.78; const g = new THREE.Group(); g.position.set(x, 0, z); for (let j = -1; j <= 1; j++) { const b = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3 + 0.08 * (j + 1), 5), flat(j ? 0xc9a850 : 0xb8963f)), 0.01); b.position.set(j * 0.07, 0.15, 0); b.rotation.z = -j * 0.22; g.add(b); } scene.add(g); tufts.push(g); }
for (const [x, z, s] of [[-7.4, -2.4, 0.5], [3.8, -3.4, 0.6], [6.2, -1.5, 0.5], [-1.2, -4.2, 0.45]]) ell(scene, 0xa8a090, s, s * 0.55, s * 0.7, x, s * 0.4, z, 0.03);
const lion = makeLion();
lion.root.scale.setScalar(0.9);

// =====================================================================================
// LABORATORIO (x = 40)
// =====================================================================================
k.plane(scene, 0xcfe6ea, 44, 12, LX, 6, -2.3);
surface(scene, tex.tiles({ base: '#e6f1f6', line: '#c3d6e0', n: 6 }, 14, 4), 44, 5, LX, 0.9 + 2.5 - 2.5, -2.25);
k.plane(scene, 0xcfe6ea, 44, 7.5, LX, 6.5, -2.2);
surface(scene, tex.tiles({ base: '#a9b7c6', line: '#8896a7', n: 3 }, 14, 10), 44, 30, LX, 0.001, 0, true);
k.plane(scene, 0x4f86b8, 44, 0.95, LX, 0.475, -2.15); k.plane(scene, INK, 44, 0.06, LX, 0.96, -2.14);
// pizarrón con el ojo y el cerebro a escala
block(scene, 0x7a5a3a, LX - 1.85, LX + 0.05, 1.1, 2.75, -2.0, -2.1, 0.02);
picture(scene, 1.7, 1.45, LX - 0.9, 1.93, -1.97, (g, W, H) => {
  g.fillStyle = '#2f5a48'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#f4f1ea'; g.lineWidth = 7; g.fillStyle = 'rgba(255,255,255,0.92)';
  g.beginPath(); g.ellipse(W * 0.3, H * 0.5, W * 0.2, W * 0.2, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#6b3a1c'; g.beginPath(); g.arc(W * 0.3, H * 0.5, W * 0.1, 0, 7); g.fill(); g.fillStyle = '#15171c'; g.beginPath(); g.arc(W * 0.3, H * 0.5, W * 0.05, 0, 7); g.fill();
  g.fillStyle = '#f2a0b8'; g.strokeStyle = '#f4f1ea'; g.lineWidth = 5; for (const [dx, dy, r] of [[0, 0, 24], [30, 4, 22], [14, -22, 20], [44, -18, 18]]) { g.beginPath(); g.arc(W * 0.72 + dx, H * 0.52 + dy, r, 0, 7); g.fill(); g.stroke(); }
  g.strokeStyle = '#ffe14a'; g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.5, H * 0.5); g.lineTo(W * 0.58, H * 0.5); g.moveTo(W * 0.56, H * 0.46); g.lineTo(W * 0.6, H * 0.5); g.lineTo(W * 0.56, H * 0.54); g.stroke();
}, 512);
// mesa
const TABLE_Y = 0.86;
block(scene, 0xe2dcf2, LX + 0.3, LX + 2.3, 0, TABLE_Y - 0.06, 0.6, -0.1, 0.018); block(scene, 0x8a6a9a, LX + 0.22, LX + 2.38, TABLE_Y - 0.06, TABLE_Y, 0.68, -0.18, 0.016);
const ruler = new THREE.Group(); scene.add(ruler);
block(ruler, 0xf0d070, -0.45, 0.45, 0, 0.012, 0.07, -0.07, 0.008);
for (let i = 0; i <= 10; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.01, i % 5 ? 0.03 : 0.045), INK); m.rotation.x = -PI / 2; m.position.set(-0.4 + i * 0.08, 0.016, 0.03 - (i % 5 ? 0.0 : 0.005)); ruler.add(m); }
const eyeT = makeEyeObj(0.17), brainT = makeBrainObj(0.085), eyeH = makeEyeObj(0.17), brainH = makeBrainObj(0.085);
for (const [x, z] of [[-2.7, -0.9], [2.6, -1.2]]) { const p = new THREE.Group(); p.position.set(LX + x, 0, z); scene.add(p); block(p, 0xb5654a, -0.2, 0.2, 0, 0.4, 0.2, -0.2, 0.016); for (const [dx, dy, r] of [[0, 0.78, 0.3], [-0.2, 0.55, 0.22], [0.2, 0.58, 0.22]]) { const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(0x4f9a5a)), 0.02); lf.position.set(dx, dy, 0); p.add(lf); } }

// =====================================================================================
// NIDO (x = 80)
// =====================================================================================
surface(scene, tex.grass({ base: '#e9cf86', blade: '#d6b668', light: '#f6e4a8' }, 22, 12), 60, 40, NX, 0.001, -4, true);
hills(scene, NX, -13, [[-9, 6, 0xb9c47a], [-2, 8, 0xa9b86c], [8, 6.5, 0xb9c47a], [-16, 6, 0xa9b86c], [16, 6, 0xa9b86c]]);
hills(scene, NX, -10, [[-6, 4.2, 0xc9c27a], [5, 4.8, 0xc4bc72]]);
for (const [x, y, s] of [[-6, 6.6, 1.1], [3, 7.4, 0.9], [-1, 5.6, 0.7]]) k.cloud(NX + x, y, -12, s);
acacia(NX - 4, -7, 2.6, 1.2); acacia(NX + 5, -7.5, 2.4, 1.1); acacia(NX + 9.5, -6, 2.6, 1.1); acacia(NX - 9, -7.5, 2.5, 1.1);
{ const g = new THREE.Mesh(new THREE.CircleGeometry(1, 40), basic(0xb89a5a)); g.rotation.x = -PI / 2; g.scale.set(1.35, 0.85, 1); g.position.set(NX, 0.004, 0.05); scene.add(g);
  const p = new THREE.Mesh(new THREE.CircleGeometry(1, 40), basic(0x6b4e2a)); p.rotation.x = -PI / 2; p.scale.set(1.08, 0.66, 1); p.position.set(NX, 0.006, 0.05); scene.add(p);
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; ell(scene, 0xa8895a, 0.2, 0.08, 0.14, NX + Math.cos(a) * 1.3, 0.06, 0.05 + Math.sin(a) * 0.84, 0.014).rotation.y = -a; } }
const EGG_POS = [[-0.62, -0.05], [-0.28, 0.36], [0.2, 0.06], [0.58, -0.22], [-0.1, -0.38]];
const eggs = EGG_POS.map(([x, z]) => ell(scene, 0xf6ecd2, 0.19, 0.25, 0.19, NX + x, 0.2, z + 0.05, 0.022));
const NEST_FLUFF = V(0, 0, 0);
for (const [x, s] of [[-3.3, 0.5], [3.8, 0.6]]) ell(scene, 0xa8a090, s, s * 0.55, s * 0.7, NX + x, s * 0.4, -1.5, 0.03);

// ---------- personajes ----------
const og = makeOstrich();
const sci = makeToon({ shirt: 0xf4f1e8, hair: 0x3a2418, detail: ['collar', 'buttons'], trim: 0x3b82c4 }); scene.add(sci.root);
const tour = makeToon({ shirt: 0xe8a23a, hair: 0x5a3a22, hat: { type: 'fedora', color: 0xc9b07a, band: 0x6b4a2a }, detail: ['collar', 'buttons', 'belt'], trim: 0xffffff }); scene.add(tour.root);
const binos = new THREE.Group(); scene.add(binos);
for (const s of [-1, 1]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.2, 12), flat(0x23262d)), 0.012); b.rotation.x = PI / 2; b.position.x = s * 0.08; binos.add(b); const l = disc(binos, 0.045, 0x7cc4f0, s * 0.08, 0, 0.105); }
block(binos, 0x23262d, -0.09, 0.09, -0.02, 0.02, 0.04, -0.04, 0.008);
const qMark = k.glyph('?', '#ffd23a', 0.55), qMark2 = k.glyph('?', '#ffd23a', 0.45), bang = k.glyph('!', '#ffd23a', 0.6), bang2 = k.glyph('!', '#ffd23a', 0.5), bangT = k.glyph('!', '#ffd23a', 0.6);
const puff = k.puffs(6);
const speed = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });
const dustN = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xf4e6c0, transparent: true })); m.visible = false; scene.add(m); return m; });

const TOUR = { x: -2.7, z: 0.9 };
const OS_A = { x: 0.45, z: 0 }, OS_T = { x: -4.5, z: -3.2 };
const SCI = { x: -0.9, z: 0.3 };
const RUN0 = correT - 0.05, RUN1 = 16.25;

// ---------- el avestruz en cada momento ----------
function poseOstrich(t) {
  t0 = t;
  const bl = blinkAt(t, 0.4) * 0.95;
  let p;
  if (t < c[2]) {                                          // cuadro 0 y el mito: mira a cámara y después baja la cabeza al piso
    const down = smooth(t, cabezaT - 0.35, cabezaT + 0.25), nodK = win(t, 3.0, 4.2, 0.3);
    const turn = smooth(t, cabezaT - 0.4, cabezaT + 0.2);
    p = { x: OS_A.x, z: OS_A.z, yaw: lerp(-1.15, -0.25, turn), hyaw: lerp(-0.4, 0, turn) + 0.12 * Math.sin(t * 1.7) * (1 - turn), neck: { a: 'up', b: 'low', k: down }, blink: bl, look: [0.3 * Math.sin(t * 1.4), 0.2], spread: 0.25 + 0.2 * Math.sin(t * 5) * win(t, 0.3, 1.2, 0.2), bob: 0.015 * Math.sin(t * 4), sq: settle(t, 0.3, 0.05) };
    p.hroll = 0.18 * Math.sin(t * 2.2) * (1 - turn) + 0.2 * nodK * Math.sin((t - 3.0) * 7);
  } else if (t < c[3]) { p = { visible: false }; }
  else if (t < c[4]) {              // sabana: alerta, ve al león, corre
    if (t < RUN0) {
      const lookT = smooth(t, 12.4, 12.9);
      p = { x: 0.6, z: -0.5, yaw: lerp(0.45, 0.0, lookT), hyaw: lerp(-0.4, -0.18, lookT), neck: { a: 'up' }, blink: bl, look: [0.9, 0.2], spread: 0.15, bob: 0.01 * Math.sin(t * 5), hroll: 0.06 * Math.sin(t * 3) };
      p.sq = settle(t, 13.0, 0.05);
    } else {
      const u = lin(t, RUN0 + 0.1, RUN1), e = u, x = lerp(0.6, OS_T.x, e), z = lerp(-0.5, OS_T.z, e);
      const th = Math.atan2(-(OS_T.z + 0.5), OS_T.x - 0.6), turn = smooth(t, RUN0 - 0.1, RUN0 + 0.3);
      const running = t >= RUN0 + 0.15 && t < RUN1 + 0.15;
      p = { x, z, yaw: lerp(0.0, th, turn), hyaw: 0, neck: { a: 'up' }, blink: 0, look: [-0.8, 0], spread: 0.55 * (running ? 1 : 0.2), run: running ? 1 : 0, ph: (t - RUN0) * 15, bob: 0, sq: settle(t, RUN1 + 0.05, 0.08) };
      p.neck = { a: 'up', b: 'low', k: smooth(t, RUN1, RUN1 + 0.45) };
    }
  } else if (t < c[5]) {                                    // turista: el avestruz lejos, cabeza baja (parece enterrada)
    p = { x: OS_T.x, z: OS_T.z, yaw: 0.0, hyaw: 0, neck: { a: 'low' }, blink: bl, look: [0, -0.5], spread: 0.1, sq: settle(t, 16.4, 0.06) };
    p.neck = { a: 'low', b: 'up', k: win(t, 18.9, 20.1, 0.25) * 0.0 };
  } else if (t < c[6]) {                                    // nido
    const nx = NX + 1.38;
    const dive = smooth(t, agachaT - 0.2, agachaT + 0.35);
    const sway = Math.sin((t - agachaT) * 5) * 0.12 * win(t, agachaT + 0.8, huevosT + 0.9, 0.3) * dive;
    p = { x: nx, z: 0.2, yaw: PI, hyaw: 0, neck: { a: 'mid', b: 'low', k: dive }, blink: bl, look: [0.1, -0.7], spread: 0.15, bob: 0.01 * Math.sin(t * 3), sq: 1 };
    p.hpitch = sway; p.x = nx + 0.05 * Math.sin((t - agachaT) * 4) * win(t, 24.0, 25.8, 0.3);
  } else if (t < c[7]) {                                    // sabana: peligro, se tira al piso
    const lie = smooth(t, tiraT - 0.15, tiraT + 0.4);
    p = { x: OS_T.x, z: OS_T.z, yaw: 0.0, hyaw: 0, neck: { a: 'up', b: 'flat', k: smooth(t, tiraT - 0.1, tiraT + 0.5) }, lie, blink: lie > 0.9 ? 0 : bl, look: [0.9, 0.1], spread: lerp(0.35, 0, lie), sq: settle(t, tiraT + 0.4, 0.09), bob: 0 };
    if (t < tiraT - 0.2) p.hroll = 0.1 * Math.sin(t * 6);
  } else {                                                  // final: igual que el cuadro 0, la cabeza arriba y "no"
    const no = win(t, nuncaT - 0.1, END + 1, 0.2);
    p = { x: OS_A.x, z: OS_A.z, yaw: -1.15, hyaw: -0.4 + 0.3 * Math.sin((t - nuncaT) * 6) * no, neck: { a: 'up' }, blink: bl, look: [0.3 * Math.sin(t * 1.4), 0.2], spread: 0.25, bob: 0.015 * Math.sin(t * 4), hroll: 0.18 * Math.sin(t * 2.2) * (1 - no) + 0.1 * no * Math.sin((t - nuncaT) * 6) };
    p.sq = settle(t, c[7] + 0.3, 0.05);
  }
  og.pose(p);
  if (p.run) {                                                // polvo y líneas de velocidad
    puff(t, RUN0 + 0.3, og.root.position.x + 0.4, og.root.position.z, 1);
    speed.forEach((m, i) => { m.visible = true; m.position.set(og.root.position.x + 0.9 + 0.15 * ((i * 3) % 5) + 0.25 * Math.sin(t * 40 + i), 0.35 + i * 0.36, og.root.position.z + 0.2); m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); });
  } else speed.forEach(m => { m.visible = false; });
}

// ---------- científico ----------
function poseSci(t) {
  const inA = t < c[2] || t >= c[7], inL = t >= c[2] && t < c[3];
  sci.root.visible = inA || inL;
  eyeT.visible = brainT.visible = eyeH.visible = brainH.visible = false; ruler.visible = false;
  if (!sci.root.visible) return;
  let p, hx = SCI.x, hz = 0;
  if (inA) {
    const f8 = t >= c[7];
    const shock = t < c[2] ? smooth(t, cabezaT - 0.3, cabezaT + 0.1) : 0;
    const shake = t < c[2] ? win(t, mentiraT - 0.8, c[2], 0.2) : 0;
    const up = lin(t, 0.0, 0.45);                              // levanta el ojo y el cerebro
    const raise = f8 ? 1 : 1;
    hz = SCI.z; p = { x: hx, z: hz, face: 0.3, y: hop(t, f8 ? c[7] + 0.1 : 0.1, 0.1, 0.35), squash: breathe(t),
      look: shock > 0.5 && !shake ? V(OS_A.x, 2.0, 2.6) : V(0, 1.4, 9),
      handR: V(hx + 0.34, 1.4 + 0.06 * Math.sin(t * 3), hz + 0.45), wR: 1, handL: V(hx - 0.32, 1.38 + 0.05 * Math.sin(t * 3 + 1), hz + 0.45), wL: 1,
      tilt: 0.14 * shake * Math.sin(t * 9), ...(shake > 0.01 ? { mood: 'worried' } : shock > 0.3 ? { mood: 'surprised' } : { mood: 'happy' }) };
    if (f8 && t >= peroT - 0.2) p.mood = 'happy';
    sci.pose(alive({ blink: blinkAt(t, 0.9), ...p }, t, 0.3));
    sci.hand(1, T.h); eyeH.visible = true; eyeH.position.copy(T.h).add(V(0.0, 0.17, 0.12)); eyeH.rotation.y = -0.3;
    sci.hand(0, T.a); brainH.visible = true; brainH.position.copy(T.a).add(V(0, 0.09, 0.1)); brainH.rotation.y = 0.4 + t * 0.8;
  } else {                                                      // laboratorio
    const bx = LX + 1.2, z0 = -0.4;
    const ex = LX + 0.8, ey = TABLE_Y + 0.17;
    const ptr = win(t, 6.8, 8.05, 0.2), awe = smooth(t, 8.1, 8.4), nutUp = win(t, 10.4, 12.1, 0.25), shrug = smooth(t, 11.6, 12.0);
    p = { x: bx, z: z0, face: 0.25, y: hop(t, grandeT - 0.15, 0.14, 0.35) + hop(t, 10.45, 0.08, 0.3), squash: breathe(t), look: awe > 0.5 && nutUp < 0.1 ? V(bx - 0.4, 1.4, 2.8) : V(ex, ey, 2.6),
      handR: V(lerp(ex + 0.1, bx + 0.45, awe), lerp(1.12, 1.52, awe), 0.35), wR: 1,
      handL: nutUp > 0.01 ? V(bx - 0.78, 1.2 + 0.08 * nutUp, 0.4) : V(bx - 0.4, 1.0, 0.3), wL: 1,
      ...moodAt(t, [[0, 'happy'], [8.0, 'surprised'], [10.4, 'sly'], [11.5, 'surprised']]) };
    if (t < 8.0) { p.handR = V(ex - 0.2 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2.5)) * ptr, ey + 0.12, 0.38); }
    sci.pose(alive({ blink: blinkAt(t, 0.9), ...p }, t, 0.3));
    ruler.visible = true; ruler.position.set(LX + 0.8, TABLE_Y, 0.34);
    eyeT.visible = true; eyeT.position.set(ex, TABLE_Y + 0.17 + 0.02 * Math.sin(t * 2), 0.2); eyeT.rotation.y = 0.15; eyeT.rotation.x = -0.1;
    brainT.visible = true;
    if (nutUp > 0.01) { sci.hand(0, T.a); brainT.position.copy(T.a).add(V(0, 0.09, 0.08)); brainT.position.y += 0.0; }
    else brainT.position.set(LX + 1.65, TABLE_Y + 0.08, 0.2);
    brainT.rotation.y = t * 0.8;
  }
  sci.head.getWorldPosition(T.p);
}

// ---------- turista ----------
function poseTourist(t) {
  const on = (t >= 16.4 && t < c[5]) || (t >= c[7] - 2.25 && t < c[7]);
  tour.root.visible = on; binos.visible = false;
  if (!on) return;
  const pk = t < c[5] ? popIn(t, 16.3, 99, 0.3) : popIn(t, c[7] - 2.25, 99, 0.3); tour.root.scale.setScalar(Math.max(pk, 0.001));
  const first = t < c[5], x = TOUR.x, z = TOUR.z;
  const eyes = first ? smooth(t, 16.5, 16.9) * (1 - smooth(t, 17.4, 17.8)) : smooth(t, c[6] + 3.0, c[6] + 3.4) * (1 - smooth(t, 30.5, 30.8));
  const point = first ? win(t, 18.6, 20.1, 0.25) : 0;
  const doubt = first ? smooth(t, 17.7, 18.1) : 0;
  const aw = first ? 0 : smooth(t, enterroT - 0.5, enterroT);
  let p = { x, z, face: -0.75 + 0.2 * smooth(t, 17.7, 18.3) * (first ? 1 : 0), squash: breathe(t, 1), look: V(OS_T.x, 1.2, OS_T.z), tilt: 0.12 * doubt * Math.sin(t * 4) * 0 + 0.1 * doubt,
    handL: V(x - 0.2, 1.0, z + 0.3), wL: 0.6, handR: V(x + 0.42, 1.0, z + 0.3), wR: 0.6, mood: doubt > 0.3 ? 'worried' : 'happy' };
  if (eyes > 0.05) { const fc = p.face, dx = Math.sin(fc), dz = Math.cos(fc), sx2 = Math.cos(fc), sz2 = -Math.sin(fc); p.handR = V(x + dx * 0.36 + sx2 * 0.15, 1.42, z + dz * 0.36 + sz2 * 0.15); p.handL = V(x + dx * 0.36 - sx2 * 0.15, 1.42, z + dz * 0.36 - sz2 * 0.15); p.wR = p.wL = 1; p.look = V(OS_T.x, 1.3, OS_T.z); }
  if (point > 0.05) { p.handL = V(x - 0.75 - 0.08 * Math.sin(t * 5), 1.5, z + 0.3); p.wL = point; }
  if (!first) { p.mood = aw > 0.3 ? 'surprised' : 'happy'; if (aw > 0.05) { p.handR = V(x + 0.3, 1.8, z + 0.2); p.wR = aw; p.handL = V(x - 0.3, 1.8, z + 0.2); p.wL = aw; p.look = V(x + 0.2, 1.4, 4); } }
  if (first && t > 17.6) { p.look = V(x - 0.4, 1.4, 4); if (t < 18.7) { p.handR = V(x + 0.35, 1.5, z + 0.3); p.wR = 1; } }          // se rasca la cabeza
  tour.pose(alive({ blink: blinkAt(t, 1.5), ...p }, t, 2));
  tour.head.getWorldPosition(T.t);
  binos.visible = eyes > 0.05;
  if (binos.visible) { const fc = p.face; binos.position.set(T.t.x + Math.sin(fc) * 0.36, T.t.y - 0.03, T.t.z + Math.cos(fc) * 0.36); binos.rotation.y = fc; }
}

// ---------- león ----------
function poseLion(t) {
  const on = (t >= 12.3 && t < RUN1 + 0.6) || (t >= c[6] - 0.2 && t < c[7] - 2.4);
  if (!on) { lion.pose(0, 0, 0, t, false); return; }
  if (t < c[5]) { const u = lin(t, 12.4, 16.8); lion.pose(lerp(2.5, 2.0, u), -7.2, PI, t, true); }
  else { const u = lin(t, c[6], c[7]); lion.pose(lerp(-1.6, -2.1, u), -6.0, PI + 0.1, t, true); }
}

// ---------- nido: huevos ----------
function poseEggs(t) {
  eggs.forEach((e, i) => { e.position.y = 0.2; e.rotation.set(0.04 * Math.sin(t * 2 + i), 0, 0.03 * Math.cos(t * 2.3 + i)); e.visible = true; });
  const turn = lin(t, 24.2, 25.6), e = eggs[2];
  e.rotation.y = easeIO(turn) * PI * 2; e.position.y = 0.2 + 0.09 * Math.sin(PI * clamp01(turn));
  e.position.x = NX + EGG_POS[2][0] + 0.05 * Math.sin(PI * clamp01(turn)); e.rotation.z += 0.25 * Math.sin(PI * clamp01(turn));
  const turn2 = lin(t, 22.9 + 0.0, 23.5); eggs[1].rotation.z = 0.2 * Math.sin(PI * clamp01(turn2));
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const TX = -4.3;
k.shots([
  // SABANA 1
  { t: 0, pos: [-0.2, 1.5, 8.2], look: [-0.2, 1.95, 0] },
  { t: 1.1, pos: [-0.8, 1.5, 5.4], look: [-0.8, 1.5, 0] },
  { t: 2.1, pos: [0.5, 2.1, 5.0], look: [0.6, 2.05, 0.64] },
  { t: 3.1, pos: [1.5, 0.5, 7.0], look: [0.6, 1.9, 0] },
  { t: 4.4, pos: [1.4, 1.0, 7.6], look: [1.0, 0.95, 0] },
  // LAB
  { t: c[2], pos: [LX + 0.2, 1.55, 9.4], look: [LX + 0.2, 1.55, 0], cut: true },
  { t: 7.0, pos: [LX + 1.0, 1.45, 3.5], look: [LX + 1.0, 1.15, 0.2] },
  { t: 8.2, pos: [LX + 0.9, 0.55, 3.6], look: [LX + 1.3, 1.3, 0] },
  { t: 9.7, pos: [LX + 1.1, 1.4, 3.9], look: [LX + 1.1, 1.3, 0] },
  { t: 10.8, pos: [LX + 1.0, 1.3, 3.3], look: [LX + 1.0, 1.2, 0.2] },
  // SABANA 2
  { t: c[3], pos: [0.9, 1.5, 7.2], look: [1.2, 1.8, -1], cut: true },
  { t: 12.95, pos: [1.5, 1.8, 5.2], look: [1.1, 1.9, -0.5] },
  { t: 13.5, pos: [1.9, 2.1, 3.6], look: [1.3, 2.1, -0.5] },
  { t: 14.4, pos: [1.5, 1.0, 7.4], look: [0.4, 1.5, -0.4] },
  // TURISTA (el viaje de cámara sigue al avestruz que corre y termina en el plano del turista)
  { t: c[4], pos: [-3.7, 1.5, 7.8], look: [-3.6, 1.35, -0.8], glide: true },
  { t: 17.2, pos: [-3.0, 1.5, 6.0], look: [-2.9, 1.4, 0.5] },
  { t: 17.9, pos: [-2.3, 1.5, 5.0], look: [-2.5, 1.45, 0.9] },
  { t: 18.6, pos: [-2.8, 1.45, 4.4], look: [-2.6, 1.4, 0.9] },
  { t: 19.1, pos: [-2.0, 1.4, 5.8], look: [-2.8, 1.3, 0.9] },
  // NIDO
  { t: c[5], pos: [NX + 1.0, 1.3, 9.2], look: [NX + 1.0, 0.95, 0], cut: true },
  { t: 20.8, pos: [NX + 1.0, 1.2, 8.6], look: [NX + 1.0, 0.9, 0] },
  { t: 21.5, pos: [NX + 1.0, 1.4, 8.4], look: [NX + 1.0, 0.8, 0] },
  { t: 22.8, pos: [NX + 1.6, 0.5, 8.6], look: [NX + 0.9, 1.0, 0] },
  { t: 23.7, pos: [NX + 2.3, 1.1, 8.6], look: [NX + 0.9, 1.0, 0] },
  { t: 24.9, pos: [NX + 0.5, 1.1, 7.2], look: [NX + 0.6, 0.7, 0] },
  { t: 25.6, pos: [NX + 0.3, 0.9, 6.0], look: [NX + 0.6, 0.6, 0] },
  // SABANA 3
  { t: c[6], pos: [-3.6, 1.4, 8.8], look: [-3.5, 1.2, -3], cut: true },
  { t: 26.7, pos: [-3.9, 1.1, 6.6], look: [-4.0, 1.0, -3] },
  { t: 27.2, pos: [-3.9, 1.0, 4.8], look: [-3.9, 0.8, -3.2] },
  { t: 28.3, pos: [-2.9, 0.6, 1.2], look: [-2.9, 0.4, -3.2] },
  { t: c[7] - 2.15, pos: [-3.7, 1.5, 7.8], look: [-3.6, 1.35, -0.8] },
  { t: 30.0, pos: [-3.2, 1.4, 6.4], look: [-3.1, 1.3, 0.2] },
  { t: 30.6, pos: [-2.3, 1.5, 5.0], look: [-2.5, 1.45, 0.9] },
  // FINAL (cierra el bucle)
  { t: c[7], pos: [-0.2, 1.5, 8.2], look: [-0.2, 1.95, 0], cut: true },
  { t: 32.1, pos: [0.0, 1.7, 7.4], look: [0.0, 1.8, 0] },
  { t: 32.7, pos: [-0.8, 1.5, 5.4], look: [-0.8, 1.5, 0] },
  { t: 33.7, pos: [0.5, 2.1, 5.0], look: [0.6, 2.05, 0.64] },
  { t: 34.7, pos: [0.0, 1.6, 7.4], look: [0.0, 1.7, 0] },
  { t: 35.2, pos: [0.4, 1.9, 5.0], look: [0.5, 1.95, 0.3] },
], { sway: 0.03, push: 0.13, move: 0.3 });

// ---------- carteles ----------
tag({ text: 'Ojo > cerebro', big: true, off: BIG, from: -0.4, to: c[1] - 0.1 });
tag({ text: 'El mito', big: true, off: BIG, from: c[1] + 0.5, to: mentiraT - 0.1 });
tag({ text: '¡Mentira!', big: true, off: BIG, from: mentiraT - 0.05, to: c[2] - 0.05 });
tag({ text: 'Ojo: 5 cm', big: true, off: BIG, from: cincoT - 0.3, to: grandeT - 0.1 });
tag({ text: 'Récord terrestre', big: true, off: BIG, from: grandeT - 0.1, to: cerebro2T - 0.1 });
tag({ text: 'Cerebro: una nuez', big: true, off: BIG, from: cerebro2T - 0.1, to: c[3] - 0.05 });
tag({ text: 'Ve de lejos', big: true, off: BIG, from: c[3] + 0.1, to: correT - 0.2 });
tag({ text: 'Hasta 70 km/h', big: true, off: BIG, from: correT - 0.1, to: c[4] - 0.05 });
tag({ text: '¿Cabeza enterrada?', big: true, off: BIG, from: c[4] + 0.15, to: IMPACT - 0.35 });
tag({ text: 'Su nido: un pozo', big: true, off: BIG, from: nidoT - 0.1, to: 22.1 });
tag({ text: 'Da vuelta los huevos', big: true, off: BIG, from: 23.7, to: 25.0 });
tag({ text: 'Se tira al piso', big: true, off: BIG, from: peligro2T - 0.05, to: 27.15 });
tag({ text: '¡Parece enterrada!', big: true, off: BIG, from: lejosT - 0.1, to: c[7] - 0.05 });
tag({ text: 'Ojo > cerebro', big: true, off: BIG, from: c[7] + 0.1, to: peroT - 0.1 });
tag({ text: '¡Nunca enterrada!', big: true, off: BIG, from: nuncaT - 0.25, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
sfx(cabezaT, 'pop', 0.4); sfx(mentiraT, 'thud', 0.4);
sfx(cincoT, 'tap', 0.5); sfx(grandeT - 0.1, 'pop', 0.5); sfx(cerebro2T, 'tap', 0.5);
sfx(peligroT - 0.4, 'pop', 0.4); sfx(correT, 'whoosh', 0.8); sfx(setentaT, 'whoosh', 0.5);
sfx(esconT, 'pop', 0.5);
sfx(IMPACT, 'riser_to', 1); sfx(IMPACT, 'boom', 0.6);
sfx(agachaT, 'thud', 0.4); sfx(24.3, 'tap', 0.5); sfx(huevosT + 0.4, 'tap', 0.4);
sfx(tiraT, 'thud', 0.8); sfx(lejosT, 'pop', 0.4); sfx(enterroT, 'pop', 0.5);
sfx(c[7] + 0.1, 'whoosh', 0.4); sfx(nuncaT, 'tap', 0.4);

k.follow(t => t < c[2] ? V(0, 1.4, 0) : t < c[3] ? V(LX + 1.0, 1.2, 0) : t < c[4] ? V(0, 1.4, 0) : t < c[5] ? V(-3.5, 1.4, 0) : t < c[6] ? V(NX, 1, 0) : t < c[7] ? V(-4, 1, -2) : V(0, 1.4, 0));
k.run(t => {
  poseOstrich(t); poseSci(t); poseTourist(t); poseLion(t); poseEggs(t);
  // signos al costado de las cabezas
  sci.head.getWorldPosition(T.b);
  k.glyphAt(bang, T.b, 0.62, 0.1, sci.root.visible && t >= c[2] && t < c[3] ? popIn(t, 8.15, 9.6) : 0, 0.1 * Math.sin(t * 6));
  k.glyphAt(bang2, T.b, -0.62, 0.1, t >= c[2] && t < c[3] ? popIn(t, 11.55, c[3] - 0.1) : 0, -0.1 * Math.sin(t * 6));
  const tv = tour.root.visible;
  k.glyphAt(qMark, T.t, 0.55, 0.1, tv && t < c[5] ? popIn(t, 17.7, 19.3) : 0, 0.12 * Math.sin(t * 6));
  k.glyphAt(qMark2, T.t, 0, 0, 0);
  k.glyphAt(bangT, T.t, 0.55, 0.1, tv && t >= c[6] ? popIn(t, enterroT - 0.1, c[7] + 0.1) : 0, 0.1 * Math.sin(t * 7));
  tufts.forEach((g, i) => { g.rotation.z = 0.06 * Math.sin(t * 1.6 + i); });
  // el polvo de los pasos
  dustN.forEach((m, i) => { const on = t > RUN0 + 0.2 && t < RUN1, u = ((t * 2.2 + i / 5) % 1); m.visible = on; if (!on) return; m.position.set(og.root.position.x + 0.7 + 0.8 * u, 0.08 + 0.35 * u, og.root.position.z + 0.15 * (i - 2)); m.scale.setScalar(0.5 + 1.5 * u); m.material.opacity = 0.8 * (1 - u); });
});
