// Episodio: por qué desde la Tierra siempre se ve la misma cara de la Luna (canal En 60 Segundos).
// Decorados en x: TERRAZA de noche (0), ESPACIO visto desde arriba (40), PARQUE con la silla (80).
// El espacio se reutiliza para casi todo el episodio (sin cortes): órbita, frenado, Sol y sonda Luna 3.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, lamp } from '/lib/decor.js';

const k = await setup('luna', { sky: [[0, '#0b1030'], [1, '#2a1d5a']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const TX = 0, SX = 40, PXX = 80;
const INS = [[10.4, 11.7], [25.4, 26.7]];   // el chico reacciona en primer plano
const inIns = t => INS.some(([a, b]) => t >= a && t < b);
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), c: v3(), d: v3() };

// ---------- tiempos ----------
const quietaT = at('quieta', c[1]), giraT = at('gira', c[1]);
const veinteT = at('veintisiete', c[3]), vueltaT = at('vuelta', c[3]), porqueT = at('porque', c[3]);
const sillaT = at('silla', c[4]), mirarT = at('mirarla', c[4]);
const rapidoT = at('rapido', c[5]);
const gravT = at('gravedad', c[6]), frenT = at('freno', c[6]), sincT = at('sincron', c[6]), acopT = at('acoplamiento', c[6]);
const solT = at('sol', c[7]), ocultaT = at('oculta', c[7]), oscuraT = at('oscura', c[7]);
const milT = at('mil', c[8]), sondaT = at('sonda', c[8]), fotosT = at('fotos', c[8]);
const ritmoT = at('ritmo', c[9]), giraFT = at('gira', c[9]);
const SPIN0 = rapidoT - 0.6, SPIN1 = sincT + 0.5;       // el giro rápido se va frenando

// ---------- piezas ----------
const Yax = new THREE.Vector3(0, 1, 0);
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
function rod(parent, a, b, r, color, w = 0.016) {
  const d = v3().subVectors(b, a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 16), color.isMaterial ? color : flat(color));
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.castShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r + w, r + w, len + w, 16), HULL));
  parent.add(m); return m;
}
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const gradPlane = (w, h, x, y, z, stops) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) })); m.position.set(x, y, z); scene.add(m); return m; };
const twinkle = [];
function stars(cx, cy, w, h, z, n, seed = 1) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: i % 5 ? 0xffffff : 0xffe9a0, transparent: true }));
    const sz = 0.05 + r() * 0.1; m.position.set(cx + (r() - 0.5) * w, cy + (r() - 0.5) * h, z); m.userData = { sz, ph: r() * 6.3, sp: 1.5 + r() * 3 }; m.rotation.z = PI / 4; scene.add(m); twinkle.push(m);
  }
}
function pulseStars(t) { for (const m of twinkle) { const u = 0.5 + 0.5 * Math.sin(t * m.userData.sp + m.userData.ph); m.scale.setScalar(m.userData.sz * (0.45 + 0.9 * u)); m.material.opacity = 0.35 + 0.65 * u; } }
/** Cinta/banda plana de a a b (en el plano xy). */
function strip(parent, color, w, z = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), color.isMaterial ? color : basic(color)); m.position.z = z; parent.add(m); return m; }
function stripSet(m, a, b, w) { m.visible = true; m.position.x = (a.x + b.x) / 2; m.position.y = (a.y + b.y) / 2; m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x); m.scale.set(a.distanceTo(b), w, 1); }
function arrowArc(r, color = 0xffe14a) {
  const g = new THREE.Group();
  const outl = new THREE.Mesh(new THREE.TorusGeometry(r, 0.055, 6, 32, PI * 1.5), INK); outl.scale.z = 0.05; g.add(outl);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.032, 6, 32, PI * 1.5), basic(color)); arc.scale.z = 0.05; arc.position.z = 0.02; g.add(arc);
  const a = PI * 1.5, head = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 3), basic(color)); head.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.03); head.rotation.z = a; g.add(head);
  const hOut = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.27, 3), INK); hOut.position.copy(head.position); hOut.rotation.z = a; hOut.position.z = 0.025; g.add(hOut);
  g.visible = false; scene.add(g); return g;
}

// =====================================================================================
// TERRAZA (x = 0): de noche, un chico con un telescopio y la Luna con cara
// =====================================================================================
gradPlane(30, 16, TX, 4.5, -8, [[0, '#0b1030'], [0.55, '#2a2a6a'], [1, '#5a3f86']]);
stars(TX, 5.5, 18, 8, -7.5, 70, 3);
surface(scene, tex.tiles({ base: '#6b5a7a', line: '#53446a', n: 4 }, 16, 10), 34, 24, TX, 0.001, 0, true);
// ciudad de fondo con ventanas que parpadean
const winLights = [];
{ let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let x = -9; const cols = [0x2a2f5a, 0x353a6e, 0x232850];
  while (x < 9) { const w = 0.9 + r() * 1.1, h = 1.2 + r() * 2.4; block(scene, cols[Math.floor(r() * 3)], TX + x, TX + x + w, 0, h, -5.2, -6.4, 0.012);
    for (let yy = 0.4; yy < h - 0.2; yy += 0.45) for (let xx = x + 0.2; xx < x + w - 0.2; xx += 0.35) if (r() < 0.55) { const m = k.plane(scene, 0xffe39a, 0.14, 0.2, TX + xx, yy, -5.19); m.userData = { ph: r() * 9, on: r() }; winLights.push(m); }
    x += w + 0.1; } }
// baranda
for (let i = -7; i <= 7; i++) block(scene, 0x4a3f66, TX + i * 0.7 - 0.04, TX + i * 0.7 + 0.04, 0, 1.0, -2.2, -2.3, 0.01);
block(scene, 0x5d4f80, TX - 6, TX + 6, 0.98, 1.06, -2.1, -2.4, 0.014);
// Luna grande con cara
const moonT = picture(scene, 2.3, 2.3, TX + 1.0, 4.1, -4.0, (g, W) => {
  const R = W * 0.47; g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, W / 2, R + 12, 0, 7); g.fill(); g.fillStyle = '#f3efd8'; g.beginPath(); g.arc(W / 2, W / 2, R, 0, 7); g.fill();
  g.fillStyle = '#ddd7bb'; for (const [x, y, r] of [[0.25, 0.3, 0.1], [0.75, 0.28, 0.07], [0.8, 0.62, 0.11], [0.22, 0.68, 0.08], [0.5, 0.85, 0.07], [0.62, 0.18, 0.05]]) { g.beginPath(); g.arc(x * W, y * W, r * W, 0, 7); g.fill(); }
  for (const x of [0.36, 0.64]) { g.fillStyle = '#1e1428'; g.beginPath(); g.ellipse(x * W, 0.42 * W, W * 0.075, W * 0.095, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x * W, 0.42 * W, W * 0.06, W * 0.08, 0, 0, 7); g.fill(); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(x * W + W * 0.012, 0.43 * W, W * 0.032, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.arc(W / 2, 0.55 * W, W * 0.13, 0.15 * PI, 0.85 * PI); g.stroke();
  g.fillStyle = 'rgba(255,90,90,0.45)'; for (const x of [0.26, 0.74]) { g.beginPath(); g.ellipse(x * W, 0.56 * W, W * 0.05, W * 0.035, 0, 0, 7); g.fill(); }
}, 512);
const moonGlow = disc(scene, 1.9, new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.12, depthWrite: false }), TX + 1.0, 4.1, -4.05);
// telescopio
const scope = new THREE.Group(); scene.add(scope);
const SB = V(TX + 0.15, 1.15, 0.2), SE = V(TX + 0.95, 2.55, -0.45);
for (const [dx, dz] of [[-0.45, 0.3], [0.5, 0.25], [0.05, -0.5]]) rod(scope, SB, V(TX + 0.15 + dx, 0, 0.2 + dz), 0.025, 0x6b4a2a, 0.01);
rod(scope, SB, SE, 0.15, 0x3b82c4, 0.02); rod(scope, V().lerpVectors(SB, SE, 0.78), V().lerpVectors(SB, SE, 0.82), 0.17, 0xffd23a, 0.015);
rod(scope, V().lerpVectors(SB, SE, 0.88), SE, 0.19, 0x2b3f63, 0.02);
const finder = new THREE.Group(); scope.add(finder); rod(finder, V(TX + 0.35, 1.7, 0.1), V(TX + 0.65, 2.2, -0.12), 0.04, 0x23262d, 0.012);
const kid = makeToon({ shirt: 0xe0605a, hair: 0x3a2a1a, detail: ['collar', 'buttons'] }); scene.add(kid.root);
// estrella fugaz
const shoot = strip(scene, 0xffffff, 1, -7); const shoot2 = strip(scene, 0xffe9a0, 1, -7.01);
const qMark = k.glyph('?', '#ffe14a', 0.65);
const moonArrow = arrowArc(1.5);

function poseTerrace(t) {
  const on = t < c[2] + 0.1 || inIns(t);
  kid.root.visible = scope.visible = moonT.visible = moonGlow.visible = on; if (!on) { moonArrow.visible = false; return; }
  winLights.forEach(m => { m.material.opacity = 1; m.visible = ((t * 0.3 + m.userData.ph) % 4) < 3.6 + 0.4 * m.userData.on; });
  moonT.position.y = 4.1 + 0.06 * Math.sin(t * 1.4); moonT.rotation.z = 0.08 * Math.sin(t * 2.0); moonT.scale.setScalar(1 + 0.02 * Math.sin(t * 2.2));
  moonGlow.scale.setScalar(1.9 * (1 + 0.05 * Math.sin(t * 1.7))); moonGlow.position.y = moonT.position.y;
  const look = V(TX + 1.0, 4.1, -3.5);
  kid.pose(alive({ x: TX - 0.75, z: 0.45, face: 0.3, squash: breathe(t, 1) * settle(t, 2.6, 0.1), y: hop(t, 2.6, 0.14) + hop(t, INS[0][0] + 0.1, 0.14) + hop(t, INS[1][0] + 0.1, 0.14), blink: blinkAt(t, 0.3),
    look, handR: SB.clone().add(V(0.2, 0.15, 0.1)), wR: 1, handL: talk(t, TX - 0.75, 0.45, -1), wL: 0.8,
    ...moodAt(t, [[0, 'surprised'], [3.4, 'worried'], [quietaT + 0.3, 'surprised'], [INS[0][0], 'worried'], [INS[0][1], 'neutral'], [INS[1][0], 'happy']]) }, t, 0.8));
  kid.head.getWorldPosition(T.a);
  k.glyphAt(qMark, T.a, -0.05, 0.62, Math.max(popIn(t, 1.5, 2.55), popIn(t, INS[0][0] + 0.1, INS[0][1])), 0.12 * Math.sin(t * 6));
  { const sa = popIn(t, quietaT, c[2] - 0.2); moonArrow.visible = sa > 0.01; moonArrow.position.set(moonT.position.x, moonT.position.y, -3.85); moonArrow.scale.setScalar(Math.max(sa, 0.001)); moonArrow.rotation.z = -t * 3.2; }
  const u = ((t * 0.5) % 5) / 1; const su = lin(u, 0, 1); // estrella fugaz cada ~2 s
  const q = ((t + 0.4) % 2.4) / 0.5, vis = q < 1;
  [shoot, shoot2].forEach((m, i) => { m.visible = vis; if (vis) { m.position.set(TX - 5 + 6 * (q) + (i ? -0.05 : 0), 8 - 3.2 * q, -7); m.rotation.z = -0.5; m.scale.set(1.2 * Math.sin(PI * q) + 0.01, i ? 0.03 : 0.06, 1); } });
}

// =====================================================================================
// ESPACIO (x = 40): Tierra en el centro, Luna con cara, órbita dibujada, vista desde arriba
// =====================================================================================
const E = V(SX, 3.2, 0), R = 1.2;
gradPlane(40, 26, SX, 3, -9, [[0, '#070a24'], [0.6, '#1b1650'], [1, '#34205f']]);
stars(SX, 3, 26, 17, -8.5, 120, 11);
const saturn = new THREE.Group(); saturn.position.set(SX - 1.7, -0.4, -6); scene.add(saturn);
{ disc(saturn, 0.62, INK, 0, 0, 0); disc(saturn, 0.57, 0xe8b86a, 0, 0, 0.001); disc(saturn, 0.4, 0xf2cf8a, -0.08, 0.08, 0.002, 0.2);
  const rg = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.05, 40), new THREE.MeshBasicMaterial({ color: 0xcdb7ff, side: THREE.DoubleSide })); rg.scale.set(1, 0.28, 1); rg.rotation.z = 0.4; rg.position.z = 0.01; saturn.add(rg); }
const comet = new THREE.Group(); scene.add(comet);
{ const head = disc(comet, 0.09, 0xffffff, 0, 0, 0); const tail = strip(comet, new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.6 }), 1, -0.01); tail.scale.set(1.2, 0.07, 1); tail.position.x = 0.62; }
const nebula = disc(scene, 3.2, new THREE.MeshBasicMaterial({ color: 0x6a3fa0, transparent: true, opacity: 0.12, depthWrite: false }), SX + 4.2, 6.0, -8);
// órbita punteada
picture(scene, 2 * R + 0.3, 2 * R + 0.3, E.x, E.y, -0.2, (g, W) => {
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 9; g.lineCap = 'round'; const rr = W / 2 * (2 * R) / (2 * R + 0.3) - 6;
  for (let i = 0; i < 48; i++) { const a0 = i / 48 * PI * 2; g.beginPath(); g.arc(W / 2, W / 2, rr, a0, a0 + 0.07); g.stroke(); }
}, 1024);
// Tierra
const earthG = new THREE.Group(); earthG.position.set(E.x, E.y, 0.1); scene.add(earthG);
const earthRot = new THREE.Group(); earthG.add(earthRot);
const earth = picture(earthRot, 1.24, 1.24, 0, 0, 0, (g, W) => {
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, W / 2, W * 0.49, 0, 7); g.fill(); g.fillStyle = '#3b82c4'; g.beginPath(); g.arc(W / 2, W / 2, W * 0.45, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(W / 2, W / 2, W * 0.45, 0, 7); g.clip(); g.fillStyle = '#4fae5e';
  for (const [x, y, rx, ry, a] of [[0.35, 0.34, 0.16, 0.1, 0.5], [0.6, 0.62, 0.13, 0.17, -0.4], [0.25, 0.66, 0.08, 0.09, 0.2], [0.72, 0.28, 0.1, 0.07, 0.3]]) { g.beginPath(); g.ellipse(x * W, y * W, rx * W, ry * W, a, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.8)'; for (const [x, y, rx] of [[0.5, 0.15, 0.1], [0.3, 0.5, 0.08], [0.75, 0.5, 0.09], [0.5, 0.88, 0.1]]) { g.beginPath(); g.ellipse(x * W, y * W, rx * W, rx * W * 0.4, 0.2, 0, 7); g.fill(); }
  g.restore();
}, 512);
const atmo = disc(earthG, 0.68, new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.12, depthWrite: false }), 0, 0, -0.01);
const earthSh = picture(scene, 1.24, 1.24, E.x, E.y, 0.12, (g, W) => { g.fillStyle = 'rgba(8,6,30,0.6)'; g.beginPath(); g.arc(W / 2, W / 2, W * 0.49, -PI / 2, PI / 2); g.closePath(); g.fill(); }, 256);
// Luna vista desde arriba: mitad de arriba = cara que mira a la Tierra (con carita), mitad de abajo = cara oculta
const MR = 0.4;
const moonG = new THREE.Group(); scene.add(moonG);
const moonRot = new THREE.Group(); moonG.add(moonRot);
picture(moonRot, MR * 2, MR * 2, 0, 0, 0, (g, W) => {
  const C = W / 2, Rr = W * 0.47;
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(C, C, Rr + 14, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(C, C, Rr, 0, 7); g.clip();
  g.fillStyle = '#f3efd8'; g.fillRect(0, 0, W, C); g.fillStyle = '#b9b4d2'; g.fillRect(0, C, W, C);
  g.fillStyle = '#ddd7bb'; for (const [x, y, r] of [[0.2, 0.25, 0.07], [0.8, 0.3, 0.06]]) { g.beginPath(); g.arc(x * W, y * W, r * W, 0, 7); g.fill(); }
  g.fillStyle = '#9993bb'; for (const [x, y, r] of [[0.3, 0.64, 0.08], [0.7, 0.68, 0.1], [0.5, 0.85, 0.07], [0.55, 0.6, 0.04], [0.2, 0.8, 0.05], [0.82, 0.84, 0.05]]) { g.beginPath(); g.arc(x * W, y * W, r * W, 0, 7); g.fill(); }
  g.restore();
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.setLineDash([22, 16]); g.beginPath(); g.moveTo(C - Rr, C); g.lineTo(C + Rr, C); g.stroke(); g.setLineDash([]);
  for (const x of [0.36, 0.64]) { g.fillStyle = '#1e1428'; g.beginPath(); g.ellipse(x * W, 0.3 * W, W * 0.075, W * 0.085, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x * W, 0.3 * W, W * 0.06, W * 0.07, 0, 0, 7); g.fill(); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(x * W, 0.27 * W, W * 0.032, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.arc(C, 0.36 * W, W * 0.1, 0.2 * PI, 0.8 * PI); g.stroke();
  g.fillStyle = '#ffd23a'; g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, rr = i % 2 ? W * 0.045 : W * 0.1; g.lineTo(C + Math.cos(a) * rr, 0.72 * W + Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke();
}, 512);
const moonSh = picture(scene, MR * 2, MR * 2, 0, 0, 0.3, (g, W) => { g.fillStyle = 'rgba(8,6,30,0.62)'; g.beginPath(); g.arc(W / 2, W / 2, W * 0.49, -PI / 2, PI / 2); g.closePath(); g.fill(); }, 256);
const sight = strip(scene, new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.8 }), 1, 0.05);
const bands = [0, 1].map(() => ({ o: strip(scene, INK, 1, 0.04), f: strip(scene, 0xe0302a, 1, 0.05), s: strip(scene, 0xff8f7a, 1, 0.055) }));
const spinA = arrowArc(0.58);
// Sol (entra desde la izquierda en la parte del sol)
const sunG = new THREE.Group(); sunG.position.set(SX - 2.9, 6.7, -0.6); scene.add(sunG);
const sunPic = picture(sunG, 2.6, 2.6, 0, 0, 0, (g, W) => {
  const C = W / 2; g.fillStyle = '#1e1428'; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; g.beginPath(); g.moveTo(C + Math.cos(a - 0.15) * W * 0.4, C + Math.sin(a - 0.15) * W * 0.4); g.lineTo(C + Math.cos(a) * W * 0.5, C + Math.sin(a) * W * 0.5); g.lineTo(C + Math.cos(a + 0.15) * W * 0.4, C + Math.sin(a + 0.15) * W * 0.4); g.fill(); }
  g.fillStyle = '#ffb81f'; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; g.beginPath(); g.moveTo(C + Math.cos(a - 0.11) * W * 0.4, C + Math.sin(a - 0.11) * W * 0.4); g.lineTo(C + Math.cos(a) * W * 0.46, C + Math.sin(a) * W * 0.46); g.lineTo(C + Math.cos(a + 0.11) * W * 0.4, C + Math.sin(a + 0.11) * W * 0.4); g.fill(); }
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(C, C, W * 0.33, 0, 7); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(C, C, W * 0.3, 0, 7); g.fill();
  g.fillStyle = '#1e1428'; for (const x of [-0.1, 0.1]) { g.beginPath(); g.ellipse(C + x * W, C - 0.03 * W, W * 0.03, W * 0.04, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(C, C + 0.02 * W, W * 0.1, 0.15 * PI, 0.85 * PI); g.stroke();
}, 512);
const rays = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(); k.poly(g, [[-0.12, -0.07], [0.12, 0], [-0.12, 0.07], [-0.05, 0]], 0xffe14a, 0.02); g.visible = false; scene.add(g); return g; });
// sonda Luna 3
const probe = new THREE.Group(); scene.add(probe);
{ k.poly(probe, [[-0.2, -0.12], [0.2, -0.12], [0.2, 0.12], [-0.2, 0.12]], 0xc9ced6, 0.03);
  for (const s of [-1, 1]) { const p = k.poly(probe, [[s * 0.22, -0.1], [s * 0.62, -0.1], [s * 0.62, 0.1], [s * 0.22, 0.1]], 0x3b82c4, 0.03); for (let i = 1; i < 4; i++) k.plane(p, 0x9fd0ff, 0.012, 0.2, s * (0.22 + i * 0.1), 0, 0.01); }
  rod(probe, V(0, 0.12, 0), V(0, 0.34, 0), 0.012, 0x23262d, 0); disc(probe, 0.06, 0xff5a3a, 0, 0.36, 0.01);
  disc(probe, 0.075, INK, 0, -0.02, 0.02); disc(probe, 0.055, 0x6fd0ff, 0, -0.02, 0.025); disc(probe, 0.02, 0xffffff, 0.02, 0, 0.03); }
probe.scale.setScalar(1.2); probe.visible = false;
const flash = disc(scene, 1, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0.6); flash.visible = false;
const photo = new THREE.Group(); scene.add(photo);
picture(photo, 2.0, 2.0, 0, 0, 0, (g, W) => {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, W); g.fillStyle = '#f4f1e8'; g.fillRect(12, 12, W - 24, W - 24); g.fillStyle = '#1b1b24'; g.fillRect(40, 40, W - 80, W - 150);
  g.save(); g.beginPath(); g.rect(40, 40, W - 80, W - 150); g.clip();
  g.fillStyle = '#b9b9c4'; g.beginPath(); g.arc(W / 2, W * 0.43, W * 0.31, 0, 7); g.fill();
  g.fillStyle = '#8f8fa0'; for (const [x, y, r] of [[0.42, 0.34, 0.07], [0.6, 0.4, 0.09], [0.5, 0.55, 0.06], [0.35, 0.5, 0.05], [0.64, 0.57, 0.04], [0.52, 0.3, 0.035]]) { g.beginPath(); g.arc(x * W, y * W, r * W, 0, 7); g.fill(); }
  let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.25})`; g.fillRect(40 + r() * (W - 80), 40 + r() * (W - 150), 4, 4); }
  g.restore(); g.fillStyle = '#1e1428'; g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillText('LUNA 3 · 1959', W / 2, W - 50);
}, 512);
photo.visible = false;

const wMoon = 1.124, th = t => {
  if (t < c[5]) return -0.2 + wMoon * (t - c[2]);
  if (t < c[7]) return PI + wMoon * (t - c[7]);
  if (t < c[9]) return PI + 0.12 * (t - c[7]);
  return PI + 0.12 * (c[9] - c[7]) + wMoon * (t - c[9]);
};
const moonPos = (t, out = v3()) => { const a = th(t); return out.set(E.x + R * Math.cos(a), E.y + R * Math.sin(a), 0.2); };
const spinExtra = t => { const u = prog(t, SPIN0, SPIN1); return t < SPIN0 ? 0 : 2 * PI * 5 * (1 - u) ** 2; };

function poseSpace(t) {
  saturn.position.set(SX - 1.5 + 0.25 * Math.sin(t * 0.3), -0.9 + 0.12 * Math.sin(t * 0.5), -6); saturn.rotation.z = 0.15 * Math.sin(t * 0.25);
  { const q = ((t * 0.28) % 1); comet.position.set(SX + 4 - 8 * q, 7.8 - 2.6 * q, -5); comet.rotation.z = 0.3; comet.visible = t >= c[2] && (t < c[4] || t >= c[5]); }
  const on = t >= c[2] - 0.1 && t < c[4] + 0.1 || t >= c[5] - 0.1;
  [earthG, moonG, earthSh, moonSh, sight].forEach(m => { m.visible = on; }); bands.forEach(b => { b.o.visible = b.f.visible = b.s.visible = false; });
  spinA.visible = false; sunG.visible = false; rays.forEach(g => { g.visible = false; }); probe.visible = false; flash.visible = false; photo.visible = false;
  if (!on) return;
  earthRot.rotation.z = t * 0.35; atmo.scale.setScalar(0.68 * (1 + 0.03 * Math.sin(t * 2)));
  earthG.scale.setScalar(1 + 0.012 * Math.sin(t * 2.4));
  const a = th(t), M = moonPos(t, T.a);
  moonG.position.copy(M); moonRot.rotation.z = a + PI / 2 + spinExtra(t); moonG.scale.setScalar(1 + 0.02 * Math.sin(t * 3.1));
  // sombra solo cuando entra el Sol
  const sunK = popIn(t, solT - 0.3, c[9] - 0.1), SP = V(SX - 2.9, 6.7, 0), shade = Math.min(sunK, 1);
  earthSh.visible = moonSh.visible = shade > 0.02; earthSh.material.opacity = moonSh.material.opacity = shade; moonSh.position.set(M.x, M.y, 0.3); moonSh.rotation.z = Math.atan2(M.y - SP.y, M.x - SP.x); earthSh.rotation.z = Math.atan2(E.y - SP.y, E.x - SP.x);
  // línea de mirada hacia la Tierra
  const sv = win(t, c[2] + 0.4, c[4], 0.25) * 0.8 + win(t, c[9], END + 1, 0.3) * 0.8;
  sight.visible = sv > 0.02; sight.material.opacity = sv * (0.6 + 0.3 * Math.sin(t * 6));
  { const d = V(E.x - M.x, E.y - M.y, 0).normalize(); stripSet(sight, T.b.copy(M).addScaledVector(d, MR + 0.04), T.c.copy(E).addScaledVector(d, -0.62), 0.045); sight.position.z = 0.15; }
  // flecha de giro
  const sa = Math.max(popIn(t, c[2] + 0.2, c[3] + 0.4), popIn(t, SPIN0 + 0.3, SPIN1 + 0.4), popIn(t, c[9] + 0.2, END + 2));
  if (sa > 0.01) { spinA.visible = true; spinA.position.set(M.x, M.y, 0.4); spinA.scale.setScalar(sa); spinA.rotation.z = moonRot.rotation.z + t * (t >= SPIN0 && t < SPIN1 ? 0 : 0) + 0.5; }
  // bandas elásticas de la gravedad
  const bv = win(t, gravT - 0.1, SPIN1 + 1.2, 0.2);
  if (bv > 0.02) {
    const d = V(M.x - E.x, M.y - E.y, 0).normalize(), p = V(-d.y, d.x, 0);
    bands.forEach((b, i) => { const s = i ? 1 : -1, wob = 0.03 * Math.sin(t * 9 + i * 2);
      const A = V(E.x, E.y, 0).addScaledVector(d, 0.5).addScaledVector(p, s * 0.27), B = M.clone().addScaledVector(d, -MR * 0.85).addScaledVector(p, s * 0.17 + wob);
      const th0 = 0.085 * bv * (1 + 0.25 * Math.sin(t * 8 + i));
      stripSet(b.o, A, B, th0 + 0.04); stripSet(b.f, A, B, th0); stripSet(b.s, A, B, th0 * 0.3); b.o.position.z = 0.04; b.f.position.z = 0.05; b.s.position.z = 0.055; b.s.position.y += 0.012; }); }
  // Sol y rayos
  // Sol y rayos
  if (sunK > 0.01) { sunG.visible = true; sunG.scale.setScalar(sunK); sunG.rotation.z = t * 0.2; }
  rays.forEach((g, i) => { const u = ((t * 0.7 + i / 6) % 1), ang = Math.atan2(M.y - SP.y, M.x - SP.x); g.visible = sunK > 0.3; if (!g.visible) return; const dx = Math.cos(ang), dy = Math.sin(ang), off = (i % 3 - 1) * 0.28; g.position.set(lerp(SP.x + dx * 1.4, M.x - dx * 0.6, u) - dy * off, lerp(SP.y + dy * 1.4, M.y - dy * 0.6, u) + dx * off, -0.3); g.scale.setScalar(sunK * 1.2); g.rotation.z = ang; });
  // sonda y foto
  const pk = popIn(t, c[8] + 0.1, c[9] - 0.1, 0.4);
  if (pk > 0.01) {
    probe.visible = true; const u = back(lin(t, c[8] + 0.1, sondaT + 0.5)); const tgt = V(M.x - 0.8, M.y + 1.05, 0.4), st = V(M.x - 1.9, M.y + 2.9, 0.4);
    probe.position.lerpVectors(st, tgt, u); probe.position.y += 0.05 * Math.sin(t * 3); probe.rotation.z = 0.2 * Math.sin(t * 1.6) - 0.3 * (1 - u); probe.scale.setScalar(0.9 * pk);
    const fl = win(t, fotosT - 0.05, fotosT + 0.4, 0.04); flash.visible = fl > 0.02 && t < fotosT + 0.5; flash.position.set(probe.position.x - 0.06, probe.position.y - 0.02, 0.6); flash.scale.setScalar(0.1 + 0.9 * lin(t, fotosT, fotosT + 0.35)); flash.material.opacity = 0.9 * (1 - lin(t, fotosT, fotosT + 0.4)) * (t >= fotosT ? 1 : 0);
    const ph = back(lin(t, fotosT + 0.15, fotosT + 0.55)); photo.visible = ph > 0.01; photo.position.set(SX + 0.85, 5.3 + 0.05 * Math.sin(t * 2), 0.8); photo.scale.setScalar(Math.max(ph, 0.001) * 0.95); photo.rotation.z = -0.07 + 0.02 * Math.sin(t * 1.5);
  }
}

// =====================================================================================
// PARQUE (x = 80): una persona camina alrededor de una silla sin dejar de mirarla
// =====================================================================================
const CC = V(PXX, 0, 0), WR = 1.45;
gradPlane(30, 16, PXX, 4.5, -9, [[0, '#4f9fe0'], [0.6, '#a9dcf5'], [1, '#fdf3d6']]);
surface(scene, tex.grass({}, 14, 10), 34, 24, PXX, 0.001, 0, true);
{ const ring = new THREE.Mesh(new THREE.RingGeometry(WR - 0.28, WR + 0.28, 56), basic(0xe8d8a8)); ring.rotation.x = -PI / 2; ring.position.set(PXX, 0.012, 0); scene.add(ring);
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(WR - 0.33, WR - 0.28, 56), INK); ring2.rotation.x = -PI / 2; ring2.position.set(PXX, 0.013, 0); scene.add(ring2);
  const ring3 = new THREE.Mesh(new THREE.RingGeometry(WR + 0.28, WR + 0.33, 56), INK); ring3.rotation.x = -PI / 2; ring3.position.set(PXX, 0.013, 0); scene.add(ring3); }
for (const [x, y, s] of [[-4, 6, 1], [1, 7.2, 0.9], [5, 6.2, 1.1]]) k.cloud(PXX + x, y, -9, s);
k.tree(PXX - 4.2, -3.2, { h: 2.8 }); k.tree(PXX + 4.6, -3.6, { h: 2.5, leaf: 0x6dbb58 }); k.tree(PXX - 2.4, -5, { pine: true, leaf: 0x3f8f5a }); k.tree(PXX + 2.6, -5.2, { pine: true, leaf: 0x4a9a62 });
k.birds([[PXX, 5.6, 0], [PXX, 6.3, 5], [PXX + 2, 5.9, 9]], -8);
// la silla (con ojitos en el respaldo)
const chair = new THREE.Group(); chair.position.set(PXX, 0, 0); scene.add(chair);
for (const [x, z] of [[-0.3, 0.3], [0.3, 0.3], [-0.3, -0.3], [0.3, -0.3]]) block(chair, 0x7a4b2a, x - 0.04, x + 0.04, 0, 0.45, z + 0.04, z - 0.04, 0.012);
block(chair, 0xc8443a, -0.38, 0.38, 0.45, 0.55, 0.38, -0.38, 0.016); block(chair, 0xc8443a, -0.38, 0.38, 0.55, 1.2, -0.28, -0.38, 0.016);
for (const x of [-0.14, 0.14]) { disc(chair, 0.085, INK, x, 0.9, -0.27); disc(chair, 0.07, 0xffffff, x, 0.9, -0.268); disc(chair, 0.032, INK, x, 0.89, -0.266); }
chair.children.forEach(() => {});
const walker0 = makeToon({ shirt: 0x3b82c4, hair: 0x6b4a2a, detail: ['collar', 'belt'], trim: 0x2f5a8a }); scene.add(walker0.root);
const bangs = k.glyph('!', '#ffe14a', 0.6);
k.walker({ toon: { shirt: 0xf2c230, hair: 0x2b2118, detail: ['belt'] }, cx: PXX + 0.5, z: -3.4, speed: 0.55, off: 3, dir: -1, span: 12 });

function posePark(t) {
  const on = t >= c[4] - 0.1 && t < c[5] + 0.1; chair.visible = walker0.root.visible = on; if (!on) return;
  const u = lin(t, c[4] - 0.1, c[5] - 0.2), a = -0.8 + u * 2 * PI * 1.0;
  const x = PXX + WR * Math.sin(a), z = WR * Math.cos(a), dist = WR * (a + 0.8);
  const face = Math.atan2(PXX - x, 0 - z);
  chair.rotation.y = 0.04 * Math.sin(t * 3); chair.position.y = 0.01 * Math.sin(t * 5);
  walker0.pose(alive({ x, z, face, walk: 1, phase: dist / 0.9, stride: 0.45, squash: breathe(t, 1), blink: blinkAt(t, 0.5), look: V(PXX, 1.0, 0.2),
    handL: V(x + 0.3, 1.0, z), wL: 0, handR: talk(t, x, z, 1), wR: 0.6, ...moodAt(t, [[0, 'neutral'], [sillaT, 'happy']]) }, t, 1.4));
  walker0.head.getWorldPosition(T.d);
  k.glyphAt(bangs, T.d, 0.0, 0.62, popIn(t, mirarT, c[5] - 0.3), 0.1 * Math.sin(t * 7));
}

// ---------- cámara ----------
const sp = (t, z, dx = 0, dy = 0, extra = {}) => ({ t, pos: [SX + dx, E.y + dy, z], look: [SX + dx, E.y + dy, 0], ...extra });
const sa = (t, dx, dy, z) => ({ t, pos: [SX + dx, E.y + dy, z], look: [SX, E.y + 0.2, 0] });   // espacio desde un costado / de abajo
// cámara que sigue a la Luna en su órbita: tomas encadenadas con glide cada 0,2 s
const chase = (mode, t0, t1, first = {}) => { const out = []; for (let i = 0; t0 + i * 0.2 < t1 - 1e-6; i++) { const t = +(t0 + i * 0.2).toFixed(3); const m = moonPos(t, v3()); const [pos, look] = mode(m); out.push({ t, pos, look, ...(i ? { glide: true } : first) }); } return out; };
const mid = m => [E.x + (m.x - E.x) * 0.5, E.y + (m.y - E.y) * 0.5];
const mA = m => [[m.x, m.y, 4.6], [m.x, m.y, 0]];                       // Luna de cerca
const mB = m => { const [x, y] = mid(m); return [[x, y, 6.2], [x, y, 0]]; };   // Tierra grande con la Luna al lado
const mC = m => [[m.x + 0.3, m.y - 1.7, 4.8], [m.x, m.y + 0.3, 0]];     // contrapicado a la Luna
const mD = m => { const [x, y] = mid(m); return [[x, y, 7.6], [x, y, 0]]; };   // Tierra y Luna juntas
const kidShot = t => ({ t, pos: [TX - 0.55, 1.6, 3.6], look: [TX - 0.6, 1.45, 0.4], cut: true });
k.shots([
  // arranque: Luna con cara a todo cuadro -> general -> primer plano del chico -> contrapicado -> Luna con flecha
  { t: 0, pos: [TX + 1.0, 4.0, 3.4], look: [TX + 1.0, 4.1, -4] },
  { t: 1.3, pos: [TX - 0.1, 2.5, 9.6], look: [TX - 0.1, 2.5, 0] },
  { t: 2.6, pos: [TX - 0.55, 1.6, 3.6], look: [TX - 0.6, 1.45, 0.4] },
  { t: 3.9, pos: [TX + 2.0, 1.4, 7.0], look: [TX + 0.7, 4.2, -3] },
  { t: 4.95, pos: [TX + 1.0, 4.0, 6.0], look: [TX + 1.0, 4.1, -4] },
  // pregunta y explicación en el espacio (la cámara sigue a la Luna)
  ...chase(mA, c[2], c[2] + 1.1, { cut: true }), ...chase(mD, c[2] + 1.1, c[3]),
  ...chase(mB, c[3], 9.3), ...chase(mA, 9.3, INS[0][0]),
  kidShot(INS[0][0]),
  ...chase(mC, INS[0][1], 12.9, { cut: true }), ...chase(mD, 12.9, c[4]),
  // parque de la silla
  { t: c[4], pos: [PXX, 4.4, 9.6], look: [PXX, 0.6, 0], cut: true },
  { t: sillaT - 0.2, pos: [PXX, 3.6, 10.0], look: [PXX, 0.7, 0] },
  { t: mirarT - 0.4, pos: [PXX, 4.9, 9.2], look: [PXX, 0.6, 0] },
  { t: c[5] - 1.5, pos: [PXX + 0.2, 3.8, 10.2], look: [PXX + 0.2, 0.7, 0] },
  // antes giraba más rápido / frenado
  ...chase(mA, c[5], 20.2, { cut: true }), ...chase(mD, 20.2, 21.6), ...chase(mC, 21.6, 23.0), ...chase(mB, 23.0, 24.4),
  ...chase(mA, 24.4, INS[1][0]),
  kidShot(INS[1][0]),
  ...chase(mD, INS[1][1], 27.6, { cut: true }), ...chase(mC, 27.6, c[7]),
  // cara oculta, sol, Luna 3
  ...chase(mB, c[7], 29.5), ...chase(mA, 29.5, 30.8),
  { t: 30.8, pos: [SX - 0.6, 4.0, 11.6], look: [SX - 0.6, 4.0, 0] },
  { t: c[8], pos: [SX - 0.5, 4.3, 12.4], look: [SX - 0.5, 4.3, 0] },
  { t: 32.6, pos: [SX + 1.5, 3.2, 10.8], look: [SX - 0.5, 4.0, 0] },
  { t: sondaT - 0.3, pos: [SX - 0.8, 3.9, 11.6], look: [SX - 0.8, 3.9, 0] },
  { t: 34.6, pos: [SX - 0.4, 4.7, 12.0], look: [SX - 0.4, 4.4, 0] },
  { t: fotosT - 0.3, pos: [SX - 0.1, 4.4, 12.4], look: [SX - 0.1, 4.5, 0] },
  // cierre
  ...chase(mA, c[9], 38.0), ...chase(mD, 38.0, 39.4), ...chase(mC, 39.4, 40.5), ...chase(mB, 40.5, END + 0.5),
]);

// ---------- carteles ----------
{ const t0 = tag({ text: '¡Nunca la ves!', big: true, off: [540, 300], from: 0, to: quietaT - 0.15 }); t0.from = -0.5; }   // ya visible desde el cuadro 0
tag({ text: '¡No está quieta!', big: true, off: BIG, from: quietaT - 0.1, to: giraT - 0.05 });
tag({ text: '¡Sí gira!', big: true, off: BIG, from: giraT, to: c[2] - 0.05 });
tag({ text: '¿Y la otra cara?', big: true, off: BIG, from: c[2] + 0.5, to: c[3] - 0.1 });
tag({ text: 'Cara visible', at: () => moonG.position, off: [-30, -190], from: c[3] + 0.9, to: veinteT - 0.3 });
tag({ text: '27 días', big: true, off: BIG, from: veinteT, to: c[4] - 0.15 });
tag({ text: 'Una vuelta = una vuelta', off: [540, 500], from: vueltaT + 1.0, to: c[4] - 0.2 });
tag({ text: 'Silla', at: () => V(PXX - 0.3, 1.0, 0.3), off: [-190, 20], from: sillaT, to: sillaT + 1.6 });
tag({ text: 'Siempre de frente', big: true, off: BIG, from: mirarT - 0.2, to: c[5] - 0.2 });
tag({ text: 'Giraba más rápido', big: true, off: BIG, from: rapidoT - 0.6, to: c[6] - 0.2 });
tag({ text: 'La Tierra la frena', big: true, off: BIG, from: gravT - 0.2, to: acopT - 0.1 });
tag({ text: 'Gravedad', at: () => T.b.set(E.x + (moonG.position.x - E.x) * 0.55, E.y + (moonG.position.y - E.y) * 0.55, 0.3), off: [150, -150], from: gravT + 0.2, to: acopT - 0.1 });
tag({ text: 'Acoplamiento de marea', big: false, off: [540, 400], from: acopT - 0.1, to: c[7] - 0.1 });
tag({ text: 'Cara oculta', at: () => T.b.set(moonG.position.x - 0.1, moonG.position.y + 0.0, 0.4), off: [-20, 240], from: ocultaT - 0.1, to: c[8] - 0.15 });
tag({ text: '¡Recibe sol!', big: true, off: BIG, from: solT - 0.1, to: c[8] - 0.15 });
tag({ text: '1959', big: true, off: BIG, from: milT - 0.15, to: sondaT - 0.1 });
tag({ text: 'Luna 3', at: () => probe.position, off: [30, -140], from: sondaT, to: c[9] - 0.2 });
tag({ text: 'Primeras fotos', big: true, off: BIG, from: fotosT, to: c[9] });
tag({ text: 'Gira, al mismo ritmo', big: true, off: BIG, from: ritmoT - 0.7, to: at('otra', c[9]) - 0.15 });
tag({ text: '¡Nunca la ves!', big: true, off: BIG, from: at('otra', c[9]) - 0.1, to: END + 1 });

// ---------- sonidos ----------
sfx(quietaT, 'pop', 0.5); sfx(giraT, 'pop', 0.6);
sfx(porqueT - 0.01, 'riser_to', 0.8); sfx(porqueT, 'boom', 0.5); sfx(veinteT, 'tap', 0.4);
sfx(sillaT, 'pop', 0.5); sfx(mirarT, 'tap', 0.5);
sfx(rapidoT, 'riser_to', 0.6); sfx(gravT, 'thud', 0.7); sfx(gravT + 0.1, 'clang', 0.3); sfx(acopT, 'boom', 0.45);
sfx(solT, 'riser_to', 0.7); sfx(solT + 0.05, 'boom', 0.4);
sfx(sondaT, 'pop', 0.6); sfx(fotosT, 'tap', 0.8); sfx(fotosT + 0.1, 'pop', 0.7);
sfx(ritmoT, 'boom', 0.4);

k.follow(t => t < c[2] ? V(TX + 0.5, 3.2, 0) : t < c[4] ? E : t < c[5] ? CC : E);
k.run(t => { pulseStars(t); poseTerrace(t); poseSpace(t); posePark(t); });
