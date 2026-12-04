// Episodio: Tsutomu Yamaguchi, el hombre que sobrevivió a las dos bombas atómicas (Hiroshima y Nagasaki, agosto de 1945).
// Decorados (en x): HIROSHIMA (calle y puerto, x 0..12), NAGASAKI (colinas, x -9, solo en el gancho), REFUGIO (x 40, noche),
// TREN (x 80), OFICINA de Nagasaki (x 160) y OFICINA DE GOBIERNO 2009 (x 200).
// Las explosiones son solo destello, onda, papeles, polvo y el hongo lejano: nunca personas dañadas.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting, windowPic, hills, cloud } from '/lib/decor.js';

const k = await setup('yamaguchi');
const { scene, c, at, END, sfx, tag, BIG } = k;
const HX = 0, NX = -9, RX = 40, TX = 80, OX = 160, CX = 200;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);

// ---------- tiempos (palabras) ----------
const sobT = at('sobrevivió', 0), ingT = at('ingeniero', c[3]), hiroT = at('hiroshima', c[3]), trabT = at('trabajo', c[3]);
const estT = at('estalla', c[3]), kmT = at('tres', estT), seisT = hiroT, ochoT = estT - 0.8;
const luzT = at('luz', c[4]), ondaT = at('onda', c[4]), cieT = at('ciego', c[4]), timT = at('tímpanos', c[4]), quemT = at('quemaduras', c[4]);
const nocheT = at('noche', c[5]), diaT = at('día', c[5]), trenT = at('tren', c[5]), nagT = at('nagasaki', c[5]), peroT = at('pero', c[5]), pasoT = at('pasó', peroT);
const nueveT = at('nueve', c[6]), ofiT = at('oficina', c[6]), cuentaT = at('cuenta', c[6]), vendT = nueveT;
const noT = at('no', c[7]), creeT = at('cree', c[7]), onceT = at('once', c[7]), segT = at('segunda', c[7]), bombT = at('bomba', c[7]), voz7 = at('el', c[7]);
const destT = at('destello', c[8]), ondaT2 = at('según', c[8]) - 0.05, hongoT = at('hongo', c[8]);
const sobvT = at('sobrevive', c[9]), fieT = at('fiebre', c[9]), vomT = at('vómitos', c[9]);
const n09T = at('nueve', c[10]), oficT = at('oficialmente', c[10]), unicoT = at('único', c[10]);
const muereT = at('muere', c[11]), diezT = at('diez', c[11]), noveT = at('noventa', c[11]);
const FL1 = estT + 0.05, FL2 = bombT + 0.25;           // destellos de Hiroshima y de Nagasaki
const WAVE1 = ondaT, WAVE2 = ondaT2 - 0.1;
const NAGH = 3.55, HOOKEND = c[3];                     // gancho: 0-3,55 s Hiroshima, hasta c[3] Nagasaki

// ---------- piezas propias ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const seas = [];
function sea(x, z, w, h, rx, ry, base = '#3f9bd8') {
  const map = cvTex(256, 256, (g, W) => {
    g.fillStyle = base; g.fillRect(0, 0, W, W); g.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const px = (i * 97) % W, py = (i * 53) % W; g.strokeStyle = i % 3 ? '#6fb9ee' : '#e7f6ff'; g.lineWidth = i % 3 ? 7 : 5; for (const dx of [-W, 0, W]) { g.beginPath(); g.arc(px + dx, py, 16, 0.15 * PI, 0.85 * PI); g.stroke(); } }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(rx, ry); seas.push(map);
  return surface(scene, map, w, h, x, 0, z, true);
}
/** Casa japonesa de madera: paredes con puertas corredizas, techo de tejas oscuro y farol rojo. */
function house(cx, z, w = 1.9, h = 1.3, wall = '#e6d6b4', roof = 0x4a4f5e, lantern = true) {
  const g = new THREE.Group(); g.position.set(cx, 0, z); scene.add(g);
  block(g, 0x7a5a3a, -w / 2, w / 2, 0, h, 0.7, -0.7, 0.02);
  picture(g, w, h, 0, h / 2, 0.705, (c2, W, H) => {
    c2.fillStyle = wall; c2.fillRect(0, 0, W, H); c2.fillStyle = '#f4ecd4'; c2.strokeStyle = '#5a3f26'; c2.lineWidth = 6;
    const cols = Math.max(2, Math.round(w / 0.6)); const pw = (W - 30) / cols;
    for (let i = 0; i < cols; i++) { const x0 = 15 + i * pw; c2.fillRect(x0, H * 0.14, pw - 8, H * 0.72); c2.strokeRect(x0, H * 0.14, pw - 8, H * 0.72); for (let j = 1; j < 3; j++) { c2.beginPath(); c2.moveTo(x0, H * 0.14 + j * H * 0.24); c2.lineTo(x0 + pw - 8, H * 0.14 + j * H * 0.24); c2.stroke(); } c2.beginPath(); c2.moveTo(x0 + (pw - 8) / 2, H * 0.14); c2.lineTo(x0 + (pw - 8) / 2, H * 0.86); c2.stroke(); }
    c2.strokeStyle = '#1e1428'; c2.lineWidth = 10; c2.strokeRect(0, 0, W, H);
  }, 256);
  const sh = new THREE.Shape([[-w / 2 - 0.3, 0], [w / 2 + 0.3, 0], [w / 2 - 0.2, 0.62], [-w / 2 + 0.2, 0.62]].map(p => new THREE.Vector2(...p)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.7, bevelEnabled: false }); geo.translate(0, 0, -0.85);
  const r = outlined(new THREE.Mesh(geo, flat(roof)), 0.025); r.position.y = h; r.castShadow = true; g.add(r);
  if (lantern) { const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), flat(0xd63c3c)), 0.012); l.scale.y = 1.3; l.position.set(w / 2 - 0.25, h - 0.28, 0.78); g.add(l); }
  return g;
}
/** Buque tanque (lo que diseñaba Yamaguchi): casco, cubierta con caños, puente blanco, chimenea y grúas. */
function makeTanker(cx, z, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); g.position.set(cx, -0.05, z); scene.add(g);
  const hull = new THREE.Shape([[-2.9, 0.0], [2.8, 0.0], [3.4, 0.62], [-2.9, 0.62]].map(p => new THREE.Vector2(...p)));
  const hg = new THREE.ExtrudeGeometry(hull, { depth: 1.1, bevelEnabled: false }); hg.translate(0, 0, -0.55);
  g.add(outlined(new THREE.Mesh(hg, flat(0x8a2f2f)), 0.03));
  block(g, 0x2b2f3a, -2.9, 3.0, 0.5, 0.62, 0.56, -0.56, 0.01);
  block(g, 0xb9bec8, -2.8, 3.1, 0.62, 0.7, 0.5, -0.5, 0.012);                       // cubierta
  for (const x of [-1.2, -0.3, 0.6, 1.5]) { block(g, 0x9aa0a8, x - 0.28, x + 0.28, 0.7, 0.82, 0.3, -0.3, 0.012); block(g, 0x6f7681, x - 0.1, x + 0.1, 0.82, 0.9, 0.1, -0.1, 0.01); }   // escotillas de los tanques
  { const pp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.4, 8), flat(0xd9a441)), 0.01); pp.rotation.z = PI / 2; pp.position.set(0.4, 0.76, 0.42); g.add(pp); }
  block(g, 0xf3ecd8, -2.7, -1.9, 0.7, 1.5, 0.4, -0.4, 0.02);                          // puente
  block(g, 0xf3ecd8, -2.6, -2.0, 1.5, 1.85, 0.34, -0.34, 0.02);
  for (const x of [-2.55, -2.3, -2.05]) k.plane(g, 0x2b3a55, 0.13, 0.13, x, 1.15, 0.405);
  for (const x of [-2.45, -2.2]) k.plane(g, 0x2b3a55, 0.12, 0.12, x, 1.68, 0.355);
  const ch = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.6, 12), flat(0x23262d)), 0.014); ch.position.set(-2.15, 2.05, 0); g.add(ch);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 12), flat(0xc8302a)); band.position.set(-2.15, 2.2, 0); g.add(band);
  for (const x of [0.2, 1.1]) { block(g, 0x7a4b2a, x - 0.04, x + 0.04, 0.7, 2.0, 0.04, -0.04, 0.012); }       // grúas
  k.stroke(g, [[0.2, 2.0], [1.1, 2.0]], 0.06, false, 0.02); k.stroke(g, [[0.65, 2.0], [0.65, 1.2]], 0.03, false, 0.02);
  for (let x = -1.6; x < 3; x += 0.3) block(g, 0x7a4b2a, x - 0.015, x + 0.015, 0.7, 0.95, 0.5, 0.48, 0.006);
  return g;
}
/** Reloj de pared: setTime(h, m). */
function makeClock(parent, x, y, z, r = 0.3) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  g.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 28), flat(0xf6f0dc)), 0.02)); g.children[0].rotation.x = PI / 2;
  for (let i = 0; i < 12; i++) { const a = i * PI / 6, t = new THREE.Mesh(new THREE.PlaneGeometry(0.025, i % 3 ? 0.05 : 0.09), INK); t.position.set(Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8, 0.032); t.rotation.z = -a; g.add(t); }
  const mk = (len, w) => { const p = new THREE.Group(); p.position.z = 0.04; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), INK); m.position.y = len / 2 - 0.03; p.add(m); g.add(p); return p; };
  const hh = mk(r * 0.5, 0.035), mm = mk(r * 0.75, 0.025);
  return { g, set(h, m) { mm.rotation.z = -m / 60 * 2 * PI; hh.rotation.z = -((h % 12) + m / 60) / 12 * 2 * PI; } };
}
/** Hongo lejano (solo silueta de nube): se anima con setScalar sobre un grupo cuyas piezas ya tienen su tamaño real. */
function makeMushroom() {
  const g = new THREE.Group(); scene.add(g);
  const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.55, 3.0, 18), flat(0xa89684)), 0.03); st.position.y = 1.5; g.add(st);
  const add = (r, x, y, z, col, sy = 1) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), flat(col)), 0.03); m.scale.y = sy; m.position.set(x, y, z); g.add(m); return m; };
  add(1.2, 0, 3.4, 0, 0xcdb9a2); add(0.85, -1.05, 3.1, 0.1, 0xc3ad96); add(0.85, 1.05, 3.1, 0.1, 0xc3ad96); add(0.8, 0, 4.0, 0, 0xe0cfba); add(0.6, 0.0, 3.0, 0.8, 0xe8863a);
  add(1.35, 0, 0.15, 0, 0x8f7a6a, 0.35);
  g.visible = false; return g;
}
const mkBurst = () => {                     // destello: disco y rayos, todo de tamaño real (radio 1) y se anima solo con setScalar
  const g = new THREE.Group(); scene.add(g);
  const d = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0xfffbe0, transparent: true })); g.add(d);
  const rays = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 1.1), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true })); m.position.set(Math.cos(i * 0.449) * 1.45, Math.sin(i * 0.449) * 1.45, 0.001); m.rotation.z = i * 0.449 - PI / 2; g.add(m); return m; });
  g.visible = false; return { g, d, rays };
};
/** Pone el destello en un punto y lo anima entre t0 y t0+dur (crece y se apaga). */
function burstAt(b, t, t0, x, y, z, max = 8, dur = 2.2) {
  const u = (t - t0) / dur; b.g.visible = u > 0 && u < 1; if (!b.g.visible) return;
  b.g.position.set(x, y, z); const e = 1 - (1 - Math.min(u * 3, 1)) ** 3; b.g.scale.setScalar(Math.max(max * (0.1 + 0.9 * e), 0.01)); b.g.rotation.z = u * 0.6;
  const o = 1 - prog(u, 0.25, 1); b.d.material.opacity = o; b.rays.forEach(m => { m.material.opacity = o * 0.8; });
}
const papers = Array.from({ length: 16 }, (_, i) => {
  const g = new THREE.Group(); const back_ = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.25), INK); g.add(back_);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.21), new THREE.MeshBasicMaterial({ color: 0xfaf6ea })); f.position.z = 0.002; g.add(f);
  for (let j = 0; j < 3; j++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.015), new THREE.MeshBasicMaterial({ color: 0x7a7f8f })); l.position.set(0, 0.05 - j * 0.05, 0.004); g.add(l); }
  g.visible = false; scene.add(g); return g;
});
/** Papeles que vuela la onda: de derecha a izquierda desde (x0,z0), entre t0 y t0+2.4. */
function windPapers(t, t0, x0, z0, ylo = 0.4, span = 5.5) {
  papers.forEach((g, i) => {
    const u = (t - t0 - i * 0.07) / 2.2; g.visible = u > 0 && u < 1; if (!g.visible) return;
    g.position.set(x0 - span * u + 0.2 * Math.sin(u * 9 + i), ylo + 0.4 + (i % 5) * 0.28 + 0.5 * Math.sin(u * 7 + i * 1.7) + 0.5 * u, z0 + (i % 4) * 0.35 - 0.4);
    g.rotation.set(u * 9 + i, u * 7, u * 12 + i);
  });
}
const wind = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });
function windLines(t, t0, x0, z0) {
  wind.forEach((m, i) => { const u = (t - t0 - i * 0.05) / 0.7; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(x0 - 6 * u - 0.5 * i, 0.5 + i * 0.32, z0 + 0.3 * (i % 3)); m.material.opacity = 0.8 * (1 - u); });
}
const smokeCols = Array.from({ length: 5 }, (_, i) => { const g = cloud(scene, 0, 0, 0, 1); g.children.forEach(ch => { ch.material = new THREE.MeshBasicMaterial({ color: i % 2 ? 0x5b5560 : 0x484350, transparent: true }); }); g.visible = false; return g; });
const nightStars = Array.from({ length: 5 }, () => k.glyph('✦', '#fff1a8', 0.24));
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.3));
const dizzy = [0, 1, 2].map(() => k.glyph('✦', '#ffd23a', 0.22));
const qMark = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.55), okMark = k.glyph('✓', '#59c36a', 0.6), noMark = k.glyph('✗', '#ff5a4a', 0.55);
const flame = k.glyph('✦', '#ffb347', 0.2);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const dustA = k.puffs(5), dustB = k.puffs(5), dustC = k.puffs(5), dustD = k.puffs(5);
const bursts = { hiro: mkBurst(), naga: mkBurst(), h0: mkBurst(), n0: mkBurst() };
const mush = { hiro: makeMushroom(), win: makeMushroom(), h0: makeMushroom(), n0: makeMushroom() };

// =====================================================================================
// HIROSHIMA (x 0..12): calle de tierra, casas de madera, reloj, puerto con un buque tanque
// =====================================================================================
surface(scene, tex.cobble({ base: '#d2c4a2', line: '#a89a78', seed: 5 }, 14, 4), 36, 7.2, -1, 0.003, 1.2, true);
surface(scene, tex.grass({ base: '#8fbf6a', blade: '#6fa24d', light: '#a8d27d' }, 14, 2), 36, 2.0, -1, 0.002, 6.4, true);
k.plane(scene, 0xb8ab8a, 36, 0.35, -1, 0.004, -2.55, true);
surface(scene, tex.planks({ base: '#9a7a52', line: '#6f5438' }, 18, 1), 36, 0.5, -1, 0.25, -4.85);   // muelle (frente de piedra y madera)
sea(-1, -22, 80, 36, 28, 12);
hills(scene, 0, -34, [[-14, 8, 0x7fae78], [-3, 10, 0x6a9c66], [9, 7, 0x88b980], [18, 8, 0x6fa86a]]);
k.cloud(-2, 7.2, -26, 1.4); k.cloud(4, 8.5, -26, 1.1); k.cloud(10, 6.8, -26, 1.3); k.cloud(-9, 7.5, -26, 1.1);
k.birds([[2, 6.3, 0], [8, 7.0, 6], [-3, 6.0, 11]], -20);
const ship = makeTanker(5.6, -8.2, 1.15);
const shipN = makeTanker(NX + 1.0, -5.0, 0.8);
const funnelSmoke = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0xe6e6ea, transparent: true })); scene.add(m); return m; });
for (const [x, z, h] of [[-4.6, -2.2, 2.0], [14, -2.2, 2.2], [11.6, -1.9, 2.4], [-3.0, -1.9, 2.2]]) k.tree(x, z, { h, leaf: 0x6dbb58 });
const houses = [house(-1.6, -3.5, 2.0, 1.35, '#e6d6b4'), house(0.9, -3.4, 1.7, 1.2, '#ead9b0', 0x55505e), house(3.0, -3.5, 1.5, 1.3, '#e1cfa8'),
  house(8.2, -3.5, 1.9, 1.4, '#e6d6b4', 0x4a4f5e), house(10.2, -3.4, 1.6, 1.2, '#ead9b0', 0x55505e), house(12.2, -3.5, 1.8, 1.3, '#e1cfa8'), house(-3.6, -3.4, 1.7, 1.25, '#ead9b0', 0x55505e)];
// reloj de la calle (el de las 8:15)
const streetClock = (() => { const g = new THREE.Group(); g.position.set(3.0, 0, -2.6); scene.add(g); block(g, 0x2b2f3a, -0.05, 0.05, 0, 2.4, 0.05, -0.05, 0.014); block(g, 0x2b2f3a, -0.22, 0.22, 0, 0.18, 0.2, -0.2, 0.014); return makeClock(g, 0, 2.7, 0.02, 0.38); })();
for (const x of [-2.2, 6.9]) { const p = new THREE.Group(); p.position.set(x, 0, -2.0); scene.add(p); block(p, 0x5a4636, -0.05, 0.05, 0, 3.2, 0.05, -0.05, 0.012); block(p, 0x5a4636, -0.4, 0.4, 2.9, 2.98, 0.05, -0.05, 0.012); }
k.stroke(scene, [[-2.2, 3.0], [-1.0, 2.8], [0, 2.9], [1, 2.8], [2.2, 3.0]], 0.015, false, -2.0);
const stoneLamp = [0.3, 4.5, 9.4].map(x => { const l = new THREE.Group(); l.position.set(x, 0, -2.2); scene.add(l); block(l, 0xb0b4ba, -0.12, 0.12, 0, 0.18, 0.12, -0.12, 0.012); block(l, 0xb0b4ba, -0.06, 0.06, 0.18, 0.6, 0.06, -0.06, 0.012); block(l, 0xc4c8ce, -0.15, 0.15, 0.6, 0.82, 0.15, -0.15, 0.012); return l; });
const bgWalkers = [];

// =====================================================================================
// NAGASAKI (x -9): colinas con casas, puerto con astillero (solo para el gancho)
// =====================================================================================
sea(NX, -22, 40, 36, 14, 12);
surface(scene, tex.cobble({ base: '#d2c4a2', line: '#a89a78', seed: 8 }, 6, 3), 8, 4.8, NX, 0.003, 0.3, true);
const NH = [[-5.5, 6.5, 0x6fa86a], [-1.5, 8, 0x5f9a5e], [4.5, 6.5, 0x7bb574], [0, 5, 0x8fc17e]];
hills(scene, NX, -9, NH);
const slopeY = (dx) => { let y = 0; for (const [hx, r] of NH) { const d = dx - hx; if (Math.abs(d) < r) y = Math.max(y, 0.5 * Math.sqrt(r * r - d * d)); } return y; };
for (const [dx, z, s] of [[-4.2, -8.6, 0.55], [-3.2, -8.6, 0.5], [-2.2, -8.6, 0.55], [-1.2, -8.6, 0.5], [-0.2, -8.6, 0.55], [0.8, -8.6, 0.5], [1.8, -8.6, 0.55], [2.8, -8.6, 0.5], [3.8, -8.6, 0.55],
  [-3.7, -8.4, 0.5], [-2.7, -8.4, 0.5], [-1.7, -8.4, 0.5], [-0.7, -8.4, 0.5], [0.3, -8.4, 0.5], [1.3, -8.4, 0.5], [2.3, -8.4, 0.5], [3.3, -8.4, 0.5]]) {
  const hh = house(NX + dx, z, 1.5, 1.1, ['#e6d6b4', '#ead9b0', '#e1cfa8'][Math.abs(Math.round(dx * 2)) % 3], [0x4a4f5e, 0x55505e, 0x7a4b3a][Math.abs(Math.round(dx)) % 3], false);
  hh.scale.setScalar(s); hh.position.y = slopeY(dx) * 0.95 - 0.1;
}
{ const cr = new THREE.Group(); cr.position.set(NX - 2.0, 0, -4.2); scene.add(cr); for (const x of [-0.5, 0.5]) block(cr, 0x7a8fa6, x - 0.04, x + 0.04, 0, 2.8, 0.04, -0.04, 0.012); block(cr, 0x7a8fa6, -0.7, 1.6, 2.8, 2.9, 0.06, -0.06, 0.012); k.stroke(cr, [[-0.5, 0], [0.5, 2.8]], 0.03, false, 0.03); k.stroke(cr, [[0.5, 0], [-0.5, 2.8]], 0.03, false, 0.03); }
k.tree(NX - 3.4, -1.8, { pine: true, h: 2.0, leaf: 0x3f8f5a }); k.tree(NX + 3.2, -1.4, { h: 2.2, leaf: 0x6dbb58 });

// =====================================================================================
// REFUGIO (x 40): de noche, entrada de refugio, fogata, el cielo naranja de la ciudad
// =====================================================================================
const nightBack = picture(scene, 18, 10, RX, 5, -6, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0f1230'); gr.addColorStop(0.55, '#2a2858'); gr.addColorStop(0.82, '#6b3a4a'); gr.addColorStop(1, '#d9763a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff4c0'; for (let i = 0; i < 60; i++) { const x = (i * 211) % W, y = (i * 97) % (H * 0.55); g.beginPath(); g.arc(x, y, 1.5 + (i % 3), 0, 7); g.fill(); }
  g.fillStyle = '#fff1b8'; g.beginPath(); g.arc(W * 0.22, H * 0.2, H * 0.07, 0, 7); g.fill();
  g.fillStyle = '#2b2547'; for (let i = 0; i < 14; i++) { const x = i * W / 13, w = W / 13, h = 18 + ((i * 53) % 40); g.fillRect(x - 6, H - h - 40, w + 4, h + 40); g.beginPath(); g.moveTo(x - 6, H - h - 40); g.lineTo(x + w / 2, H - h - 62); g.lineTo(x + w + 4, H - h - 40); g.fill(); }
  g.fillStyle = '#ff8a3a'; for (let i = 0; i < 10; i++) { g.beginPath(); g.arc((i * 137) % W, H - 20 - (i * 41) % 50, 1.5 + i % 2, 0, 7); g.fill(); }
}, 512);
surface(scene, tex.grass({ base: '#4c6a4a', blade: '#3c5a3c', light: '#5b7a56', seed: 4 }, 10, 3), 24, 10, RX, 0.003, 1.5, true).material.color.set(0x6a7090);
for (const [x, y, r] of [[-1.0, 0.55, 1.5], [0.0, 0.7, 1.7], [1.1, 0.5, 1.4]]) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), flat(0x6a5238)), 0.03); m.scale.y = 0.55; m.position.set(RX + x * 1.5, 0.1, -2.5); scene.add(m); }
{ const e = new THREE.Group(); e.position.set(RX + 0.1, 0, -1.6); scene.add(e); block(e, 0x3a2a1c, -0.7, -0.55, 0, 1.2, 0.2, -0.2, 0.02); block(e, 0x3a2a1c, 0.55, 0.7, 0, 1.2, 0.2, -0.2, 0.02); block(e, 0x3a2a1c, -0.75, 0.75, 1.2, 1.35, 0.25, -0.25, 0.02); k.plane(e, 0x120d18, 1.1, 1.18, 0, 0.6, -0.05);
  for (let i = -4; i <= 4; i++) { const sb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), flat(0xb8a27a)), 0.012); sb.scale.set(1.4, 0.7, 1); sb.position.set(i * 0.36, 0.1, 0.55); e.add(sb); } }
const fire = new THREE.Group(); fire.position.set(RX, 0, 1.9); scene.add(fire);
for (const a of [0, 1.2, 2.4]) { const lg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8), flat(0x5f3b1f)), 0.01); lg.rotation.set(PI / 2.4, a, 0); lg.position.y = 0.06; fire.add(lg); }
const flames = [[0, 0.28, 0xffb02e, 0.2], [-0.1, 0.22, 0xf26b21, 0.16], [0.1, 0.22, 0xff8a2a, 0.15]].map(([x, h, col, r]) => { const f = outlined(new THREE.Mesh(new THREE.ConeGeometry(r, h * 2, 10), flat(col)), 0.012); f.position.set(x, h + 0.08, 0); fire.add(f); return f; });
const glowDisc = new THREE.Mesh(new THREE.CircleGeometry(1.3, 30), new THREE.MeshBasicMaterial({ color: 0xffb36a, transparent: true, opacity: 0.22, depthWrite: false })); glowDisc.rotation.x = -PI / 2; glowDisc.position.set(RX, 0.008, 1.9); scene.add(glowDisc);
for (const [x, z] of []) { const l = new THREE.Group(); l.position.set(RX + x, 0, z); scene.add(l); block(l, 0x5f3b1f, -0.03, 0.03, 0, 1.2, 0.03, -0.03, 0.01); const lc = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), flat(0xffd88a)), 0.012); lc.position.y = 1.3; l.add(lc); }

// =====================================================================================
// TREN (x 80): paisaje que corre, vía, locomotora a vapor y coches con pasajeros
// =====================================================================================
const V0 = 4.2;                                   // velocidad de lo que pasa por detrás
const trainS = t => { const a = Math.max(Math.min(t, T_TRAIN + 1.5) - (T_TRAIN - 0.2), 0), u = Math.min(Math.max((t - T_TRAIN - 1.5) / 1.5, 0), 1); return V0 * (a + 1.5 * (u - (u ** 3 - u ** 4 / 2))); };
const S_END = V0 * 2.45;
surface(scene, tex.grass({ base: '#9cc46a', blade: '#7fae52', light: '#b2d684' }, 14, 3), 60, 9, TX, 0.002, 4.6, true);
{ const bed = surface(scene, tex.cobble({ base: '#b3a995', line: '#8f8674', rows: 5, cols: 9 }, 30, 1), 60, 1.0, TX, 0.004, 0.45, true); bed.material.color.set(0xdddddd); }
k.plane(scene, INK, 60, 0.06, TX, 0.02, 0.05, true); k.plane(scene, INK, 60, 0.06, TX, 0.02, 0.85, true);
hills(scene, TX, -16, [[-8, 7, 0x8fbf7a], [0, 9, 0x7bb06a], [9, 7, 0x9ad17a]]);
k.cloud(TX - 3, 7, -20, 1.4); k.cloud(TX + 3, 8.2, -20, 1.1);
const fields = [[-4, 0x8fcf6a], [-1, 0xb9d86a], [2, 0x79c25a], [5, 0xd9cf6a]].map(([x, col]) => { const f = k.plane(scene, col, 3.4, 4.5, TX + x, 0.006, -3.2, true); return f; });
const scenery = []; // [objeto, x0, factor]
for (let i = 0; i < 6; i++) { const tr = k.tree(TX, -2.2 - (i % 2), { pine: i % 2 === 0, h: 2.2 + (i % 3) * 0.3, leaf: i % 2 ? 0x6dbb58 : 0x3f8f5a }); scenery.push([tr, i * 3.3, 0.8]); }
for (let i = 0; i < 5; i++) { const p = new THREE.Group(); scene.add(p); block(p, 0x5a4636, -0.05, 0.05, 0, 3.2, 0.05, -0.05, 0.012); block(p, 0x5a4636, -0.45, 0.45, 2.9, 2.98, 0.05, -0.05, 0.012); p.position.z = -1.0; scenery.push([p, i * 4.1, 1]); }
const ties = Array.from({ length: 16 }, (_, i) => { const m = k.plane(scene, 0x7a4b2a, 0.14, 0.9, TX, 0.012, 0.45, true); scenery.push([m, i * 1.0, 1.25]); return m; });
const train = new THREE.Group(); train.position.set(TX, 0, 0.1); scene.add(train);
{ // locomotora (mira a la izquierda: va hacia el oeste)
  const boiler = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.9, 20), flat(0x2f3340)), 0.025); boiler.rotation.z = PI / 2; boiler.position.set(-2.75, 0.95, 0); train.add(boiler);
  const front = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.1, 20), flat(0xb9bec8)), 0.015); front.rotation.z = PI / 2; front.position.set(-3.72, 0.95, 0); train.add(front);
  const ch = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.55, 12), flat(0x23262d)), 0.014); ch.position.set(-3.4, 1.55, 0); train.add(ch);
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), flat(0xc8a03a)), 0.014); dome.position.set(-2.7, 1.42, 0); train.add(dome);
  block(train, 0xc8443a, -1.85, -0.95, 0.35, 1.75, 0.4, -0.4, 0.02); block(train, 0x23262d, -1.95, -0.85, 1.75, 1.85, 0.5, -0.5, 0.015);
  k.plane(train, 0xcfeaf7, 0.45, 0.4, -1.4, 1.35, 0.41);
  block(train, 0x23262d, -3.75, -1.9, 0.38, 0.55, 0.36, -0.36, 0.014);
  block(train, 0x23262d, -4.0, -3.7, 0.2, 0.55, 0.3, -0.3, 0.014);                        // trompa
  const lamp = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), flat(0xffe9a3)), 0.012); lamp.position.set(-3.8, 1.0, 0); train.add(lamp);
  block(train, 0x3f5f8f, -0.9, -0.1, 0.35, 1.0, 0.36, -0.36, 0.02);                      // ténder
  for (let i = 0; i < 7; i++) { const cl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), flat(0x23262d)), 0.01); cl.position.set(-0.8 + i * 0.1, 1.05 + 0.04 * (i % 2), 0.1 * (i % 3 - 1)); train.add(cl); }
}
const trainWheels = [];
for (const x of [-3.3, -2.5, -1.75]) trainWheels.push(k.wheel(train, x, 0.42, 0.4, 0.4));
for (const x of [-0.6, 0.0]) trainWheels.push(k.wheel(train, x, 0.25, 0.37, 0.24));
const coach = (x0, x1, col) => { block(train, col, x0, x1, 0.3, 1.6, 0.4, -0.4, 0.02); block(train, 0x23262d, x0 - 0.05, x1 + 0.05, 1.6, 1.72, 0.46, -0.46, 0.015);
  k.plane(train, 0xf0c34a, x1 - x0, 0.07, (x0 + x1) / 2, 0.52, 0.405); };
coach(0.05, 2.75, 0x3f8f6b); coach(2.9, 5.6, 0x3f8f6b);
const heads = [];
for (const [x0, x1] of [[0.05, 2.75], [2.9, 5.6]]) for (let i = 0; i < 4; i++) {
  const wx = x0 + 0.25 + i * 0.58; if (x0 < 1 && i >= 2 && i < 3) continue;
  k.plane(train, 0x23262d, 0.42, 0.48, wx, 1.14, 0.402); k.plane(train, 0xcfeaf7, 0.36, 0.42, wx, 1.14, 0.405);
  const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), flat(0xf0c9a4)), 0.01); h.position.set(wx, 1.07, 0.38); train.add(h); heads.push(h);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 8, 0, PI * 2, 0, 1.2), basic(i % 2 ? 0x1b1b22 : 0x3a2a1c)); hair.position.set(wx, 1.08, 0.385); train.add(hair);
}
block(train, 0x1b1d22, 1.65, 2.45, 0.32, 1.55, 0.405, 0.4, 0.002);                           // puerta abierta (oscura)
block(train, 0x9a6638, 1.55, 2.55, 0.32, 0.4, 0.62, 0.4, 0.01);                              // escalón
block(train, 0x9a6638, 1.55, 1.6, 0.4, 1.3, 0.62, 0.58, 0.008); block(train, 0x9a6638, 2.5, 2.55, 0.4, 1.3, 0.62, 0.58, 0.008);
for (const x of [0.55, 1.15, 3.5, 4.1]) trainWheels.push(k.wheel(train, x, 0.25, 0.37, 0.24));
const steam = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(m); return m; });
const speedL = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(m); return m; });
// anden de Nagasaki (llega desde la izquierda y frena)
const platform = new THREE.Group(); scene.add(platform);
block(platform, 0xb8b2a0, -4.0, 4.0, 0, 0.34, -0.65, -1.5, 0.02); block(platform, 0x7a7466, -4.0, 4.0, 0.34, 0.38, -0.65, -1.5, 0.01);
for (const x of [-3, -0.4, 2.2]) block(platform, 0x7a4b2a, x - 0.05, x + 0.05, 0.38, 2.6, -1.05, -1.15, 0.012);
block(platform, 0x7a4b2a, -3.3, 2.5, 2.6, 2.72, -0.9, -1.3, 0.014);
const stSign = k.sign('NAGASAKI', 1.5, 0.4, { bg: '#f3e2bd', fg: '#7a2f3e' }); stSign.position.set(1.05, 2.75, -0.98); platform.add(stSign);

// =====================================================================================
// OFICINA (x 160): ventana con vista al cielo y a la ciudad, escritorios, reloj, calendario, planos
// =====================================================================================
const WALLZ = -2.2, WIN = { x0: OX + 0.4, x1: OX + 2.6, y0: 1.9, y1: 3.8 };
const wallTex = (rx, ry) => tex.stripes({ a: '#eadfc4', b: '#e2d4b2', dot: '#d1c19a' }, rx, ry);
surface(scene, wallTex(4, 3), WIN.x0 - (OX - 6), 6.2, (OX - 6 + WIN.x0) / 2, 3.1, WALLZ);
surface(scene, wallTex(2, 3), (OX + 6) - WIN.x1, 6.2, (WIN.x1 + OX + 6) / 2, 3.1, WALLZ);
surface(scene, wallTex(2, 1), WIN.x1 - WIN.x0, 1.9, (WIN.x0 + WIN.x1) / 2, 0.95, WALLZ);
surface(scene, wallTex(2, 1), WIN.x1 - WIN.x0, 2.4, (WIN.x0 + WIN.x1) / 2, 5.0, WALLZ);
surface(scene, tex.planks({ base: '#a87a4a', line: '#6f4d2c', seed: 9 }, 12, 6), 14, 8, OX, 0.001, 2.0, true);
surface(scene, tex.planks({ base: '#6f4d2c', line: '#4f3520' }, 14, 1), 12, 0.9, OX, 0.45, WALLZ + 0.01); k.plane(scene, INK, 12, 0.06, OX, 0.92, WALLZ + 0.02);
// lo que se ve por la ventana: cielo, ciudad lejana, destello y hongo
const winSky = picture(scene, 6.0, 4.4, OX + 1.5, 3.2, -6.2, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6fb8ec'); gr.addColorStop(1, '#d6efff'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#6a7f98'; for (let i = 0; i < 12; i++) { const x = i * W / 11, h = 30 + (i * 37) % 50; g.fillRect(x - 12, H - h, 34, h); g.beginPath(); g.moveTo(x - 14, H - h); g.lineTo(x + 5, H - h - 14); g.lineTo(x + 24, H - h); g.fill(); } g.fillStyle = '#7fae78'; g.beginPath(); g.arc(W * 0.75, H + 40, 160, Math.PI, 0); g.fill(); }, 384);
mush.win.position.set(OX + 1.6, 0.9, -5.6);
const winFrame = new THREE.Group(); scene.add(winFrame);
block(winFrame, 0x5a3f26, WIN.x0 - 0.08, WIN.x1 + 0.08, WIN.y0 - 0.08, WIN.y0 + 0.05, WALLZ + 0.12, WALLZ - 0.02, 0.014); block(winFrame, 0x5a3f26, WIN.x0 - 0.08, WIN.x1 + 0.08, WIN.y1 - 0.05, WIN.y1 + 0.08, WALLZ + 0.12, WALLZ - 0.02, 0.014);
block(winFrame, 0x5a3f26, WIN.x0 - 0.08, WIN.x0 + 0.05, WIN.y0, WIN.y1, WALLZ + 0.12, WALLZ - 0.02, 0.014); block(winFrame, 0x5a3f26, WIN.x1 - 0.05, WIN.x1 + 0.08, WIN.y0, WIN.y1, WALLZ + 0.12, WALLZ - 0.02, 0.014);
block(winFrame, 0x5a3f26, (WIN.x0 + WIN.x1) / 2 - 0.03, (WIN.x0 + WIN.x1) / 2 + 0.03, WIN.y0, WIN.y1, WALLZ + 0.1, WALLZ - 0.02, 0.012); block(winFrame, 0x5a3f26, WIN.x0, WIN.x1, (WIN.y0 + WIN.y1) / 2 - 0.03, (WIN.y0 + WIN.y1) / 2 + 0.03, WALLZ + 0.1, WALLZ - 0.02, 0.012);
const glassShine = k.plane(scene, 0xffffff, 0.3, 1.5, OX + 1.0, 2.85, WALLZ + 0.05); glassShine.material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 }); glassShine.rotation.z = 0.5;
const flashWin = new THREE.Mesh(new THREE.PlaneGeometry(WIN.x1 - WIN.x0, WIN.y1 - WIN.y0), new THREE.MeshBasicMaterial({ color: 0xfffbe0, transparent: true, opacity: 0 })); flashWin.position.set((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, WALLZ + 0.03); scene.add(flashWin);
const offClock = makeClock(scene, OX - 0.55, 2.4, WALLZ + 0.04, 0.3);
picture(scene, 0.5, 0.65, OX - 1.25, 2.5, WALLZ + 0.04, (g, W, H) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8302a'; g.fillRect(0, 0, W, H * 0.28); g.fillStyle = '#fff'; g.font = '800 30px Montserrat'; g.textAlign = 'center'; g.fillText('AGOSTO', W / 2, H * 0.2); g.fillStyle = '#1e1428'; g.font = '800 110px Montserrat'; g.fillText('9', W / 2, H * 0.78); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 256);
picture(scene, 0.9, 0.62, OX - 2.6, 2.7, WALLZ + 0.04, (g, W, H) => { g.fillStyle = '#2a5a9a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#cfe6ff'; g.lineWidth = 3; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(0, i * H / 8); g.lineTo(W, i * H / 8); g.stroke(); } g.beginPath(); g.moveTo(W * 0.1, H * 0.7); g.lineTo(W * 0.9, H * 0.7); g.lineTo(W * 0.78, H * 0.45); g.lineTo(W * 0.3, H * 0.45); g.closePath(); g.stroke(); g.lineWidth = 12; g.strokeStyle = '#1e1428'; g.strokeRect(0, 0, W, H); }, 256);   // plano de un barco
{ // escritorio del jefe con maqueta del buque
  const d = new THREE.Group(); scene.add(d);
  block(d, 0x6b3a22, OX + 0.05, OX + 1.5, 0, 0.74, -0.55, -1.15, 0.016); block(d, 0x8a4f2e, OX, OX + 1.55, 0.74, 0.82, -0.5, -1.2, 0.014);
  block(d, 0x23262d, OX + 1.15, OX + 1.4, 0.82, 0.86, -0.7, -0.95, 0.008); for (const x of [0.2, 0.5]) block(d, 0xfaf6ea, OX + x, OX + x + 0.24, 0.82, 0.88, -0.65, -0.9, 0.006);
  const mod = makeTanker(OX + 0.95, -0.85, 0.07); mod.position.y = 0.88;
}
for (const [x, z, flipped] of [[-2.5, -1.7, 0], [2.7, -1.5, 1]]) { const d = new THREE.Group(); scene.add(d); block(d, 0x7a4b2a, OX + x - 0.5, OX + x + 0.5, 0, 0.74, z + 0.3, z - 0.3, 0.016); block(d, 0x9a6638, OX + x - 0.55, OX + x + 0.55, 0.74, 0.8, z + 0.34, z - 0.34, 0.014); block(d, 0xfaf6ea, OX + x - 0.2, OX + x + 0.15, 0.8, 0.86, z + 0.15, z - 0.1, 0.006); block(d, 0xdfe6ef, OX + x + 0.2, OX + x + 0.45, 0.8, 0.84, z + 0.18, z - 0.15, 0.006); }
block(scene, 0x5f7f8f, OX - 4.0, OX - 3.4, 0, 1.5, WALLZ + 0.5, WALLZ + 0.02, 0.016); for (const y of [0.35, 0.75, 1.15]) k.plane(scene, INK, 0.5, 0.025, OX - 3.7, y, WALLZ + 0.52);
{ const pot = new THREE.Group(); pot.position.set(OX + 3.4, 0, -1.8); scene.add(pot); block(pot, 0xb5654a, -0.18, 0.18, 0, 0.36, 0.18, -0.18, 0.016); for (const [dx, dy, r] of [[0, 0.75, 0.3], [-0.2, 0.55, 0.22], [0.2, 0.58, 0.22]]) { const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(0x4f9a5a)), 0.02); lf.position.set(dx, dy, 0); pot.add(lf); } }
const pend = new THREE.Group(); pend.position.set(OX - 1.7, 5.2, -0.8); scene.add(pend);
{ const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 6), INK); rod.position.y = -0.7; pend.add(rod); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.26, 16, 1, true), flat(0xf3ecc4, { side: THREE.DoubleSide })), 0.014); sh.position.y = -1.45; pend.add(sh); const bu = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), basic(0xfff3b0)); bu.position.y = -1.5; pend.add(bu); }

// =====================================================================================
// OFICINA DE GOBIERNO 2009 (x 200): bandera, mesa, sello y certificado; grullas de papel
// =====================================================================================
surface(scene, tex.stripes({ a: '#e9e1cd', b: '#ddd3b8', dot: '#c9bd9a' }, 20, 5.5), 44, 12, CX, 6, -2.2);
surface(scene, tex.planks({ base: '#6f4d2c', line: '#4f3520' }, 40, 1), 44, 1.0, CX, 0.5, -2.19); k.plane(scene, INK, 44, 0.07, CX, 1.02, -2.18);
surface(scene, tex.tiles({ base: '#efe7d6', line: '#b9ab8f', n: 4 }, 14, 8), 44, 26, CX, 0.001, 0, true);
{ const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshLambertMaterial({ color: 0x4a5f8a })); rug.rotation.x = -PI / 2; rug.position.set(CX + 0.1, 0.004, 0.2); rug.receiveShadow = true; scene.add(rug); }
const hinomaru = (px, py, z, w, h) => picture(scene, w, h, px, py, z, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8202f'; g.beginPath(); g.arc(W / 2, H / 2, H * 0.3, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 384);
hinomaru(CX - 1.6, 3.0, -2.15, 1.5, 1.0); block(scene, 0xd9a441, CX - 2.45, CX - 0.75, 3.55, 3.62, -2.1, -2.2, 0.01);
windowPic(scene, 1.0, 1.5, CX + 2.2, 2.6, -2.17, { curtain: '#4a5f8a' }); painting(scene, 0.7, 0.9, CX - 0.35, 2.4, -2.17, 3);
const govDesk = new THREE.Group(); scene.add(govDesk);
block(govDesk, 0x6b3a22, CX - 0.1, CX + 1.9, 0, 0.74, -0.2, -0.85, 0.016); block(govDesk, 0x8a4f2e, CX - 0.15, CX + 1.95, 0.74, 0.82, -0.15, -0.9, 0.014);
const certificate = picture(scene, 0.56, 0.4, CX + 0.9, 0.9, -0.4, (g, W, H) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c8a03a'; g.lineWidth = 12; g.strokeRect(10, 10, W - 20, H - 20); g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.font = '800 38px Montserrat'; g.fillText('DOBLE', W / 2, H * 0.36); g.fillText('SOBREVIVIENTE', W / 2, H * 0.58); g.fillStyle = '#c8302a'; g.beginPath(); g.arc(W / 2, H * 0.8, 14, 0, 7); g.fill(); }, 384);
certificate.rotation.x = -PI / 2 + 0.3; certificate.position.y = 0.835; certificate.visible = false;
const sealStamp = new THREE.Group(); scene.add(sealStamp); block(sealStamp, 0xd63c3c, -0.05, 0.05, 0, 0.07, 0.05, -0.05, 0.012); block(sealStamp, 0x23262d, -0.025, 0.025, 0.07, 0.2, 0.025, -0.025, 0.012);
const cranes = Array.from({ length: 7 }, (_, i) => {
  const g = new THREE.Group(); g.userData.s = 1.6; const pts = [[-0.17, 0.02], [-0.34, 0.14], [-0.12, -0.01], [0, -0.09], [0.17, 0.02], [0.3, 0.14], [0.36, 0.12], [0.2, -0.02], [0.0, 0.05]]; const col = ['#ffffff', '#ffe9a3', '#ffc9d6', '#cfe6ff'][i % 4];
  const body = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))), new THREE.MeshBasicMaterial({ color: new THREE.Color(col), side: THREE.DoubleSide })); g.add(body);
  k.stroke(g, pts, 0.012, true, 0.002);
  const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(col), side: THREE.DoubleSide })); wingL.geometry.translate(0.1, 0.05, 0); wingL.position.set(0, 0.03, 0); g.add(wingL);
  const wingR = wingL.clone(); wingR.scale.x = -1; g.add(wingR); g.userData = { wingL, wingR };
  g.visible = false; scene.add(g); return g;
});

// ---------- personajes ----------
const YAM = { shirt: 0x7f9bb8, hair: 0x1b1b22, detail: ['collar', 'tie', 'buttons'] };
const yam = makeToon(YAM); scene.add(yam.root);
const col1 = makeToon({ shirt: 0x8a6a4a, hair: 0x1b1b22, hat: { type: 'kepi', color: 0x7a7a52 }, detail: ['belt', 'buttons'] }); scene.add(col1.root);
const col2 = makeToon({ shirt: 0x5f7f5a, hair: 0x2b2118, detail: ['collar', 'tie'] }); scene.add(col2.root);
const boss = makeToon({ shirt: 0x3a3f4d, hair: 0xcfcfcf, mustache: true, detail: ['collar', 'tie', 'buttons'] }); scene.add(boss.root);
const clerk1 = makeToon({ shirt: 0xe0d8c4, hair: 0x1b1b22, detail: ['collar'] }); scene.add(clerk1.root);
const clerk2 = makeToon({ shirt: 0x9aa7b8, hair: 0x2b2118, detail: ['collar', 'tie'] }); scene.add(clerk2.root);
const old = makeToon({ shirt: 0x4a5a78, skin: 0xf0c9a4, hair: 0xf0f0f0, detail: ['collar', 'tie', 'buttons'] }); scene.add(old.root);
const official = makeToon({ shirt: 0x2b3a55, hair: 0x1b1b22, detail: ['collar', 'tie', 'buttons', 'badge'] }); scene.add(official.root);
const guest1 = makeToon({ shirt: 0x8a5a6a, hair: 0x23262d, detail: ['collar', 'tie'] }); scene.add(guest1.root);
const guest2 = makeToon({ shirt: 0x5a7a6a, hair: 0x4a3222, detail: ['collar'] }); scene.add(guest2.root);
// vendas de Yamaguchi (aparecen cuando quedó herido): cinta en la cabeza y parche en la mejilla
const bandage = new THREE.Group(); yam.head.add(bandage);
{ const band = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.036, 8, 30), flat(0xf8f4ea)); band.rotation.x = PI / 2 - 0.12; band.position.y = 0.1; bandage.add(outlined(band, 0.012));
  const dir = V(-0.62, -0.62, 0.48).normalize(); const patch = new THREE.Group(); patch.quaternion.setFromUnitVectors(V(0, 0, 1), dir); patch.position.copy(dir).multiplyScalar(0.299); bandage.add(patch);
  const pb = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.08), INK); patch.add(pb); const pf = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.065), new THREE.MeshBasicMaterial({ color: 0xfaf6ea })); pf.position.z = 0.002; patch.add(pf);
  const cr = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 0.008), INK); cr.position.z = 0.004; patch.add(cr); const cr2 = cr.clone(); cr2.rotation.z = PI / 2; patch.add(cr2); }
bandage.visible = false;
const roll = new THREE.Group(); scene.add(roll);
{ const r = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 10), flat(0xeaf2fb)), 0.01); r.rotation.z = 0.5; roll.add(r); const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 10), flat(0x2a5a9a)); rb.rotation.z = 0.5; rb.position.set(0.0, 0, 0); roll.add(rb); }

const nag1 = makeToon({ shirt: 0x8a6a4a, hair: 0x1b1b22, hat: { type: 'kepi', color: 0x7a7a52 }, detail: ['belt'] }); scene.add(nag1.root);
const nag2 = makeToon({ shirt: 0x5f7f5a, hair: 0x1b1b22, detail: ['collar'] }); scene.add(nag2.root);
const head = { y: V(0, 0, 0), b: V(0, 0, 0), c1: V(0, 0, 0), c2: V(0, 0, 0), old: V(0, 0, 0), off: V(0, 0, 0) };
const TV = V(0, 0, 0), above = v => () => TV.copy(v).setY(v.y + 0.45), toCam = (x, y = 1.45) => V(x, y, 9);
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });

// ---------- posado por escenas ----------
const CLOSE = [[11.0, 12.0], [12.9, 13.45], [14.4, 15.2], [18.5, 19.7], [20.4, 21.5]];
const T_REF = c[5], T_TRAIN = diaT - 0.2, T_OFI = c[6], T_GOV = c[10];
const where = t => t < c[5] ? (t < c[4] + 6.2 ? 'hiro' : 'hiro') : t < T_TRAIN ? 'ref' : t < T_OFI ? 'tren' : t < T_GOV ? 'ofi' : 'gov';
function poseHook(t) {
  col1.root.visible = col2.root.visible = false; roll.visible = false; nag2.root.visible = false; bgWalkers.forEach(w => { w.root.visible = false; });
  const inN = t >= NAGH, hx = 1.7; streetClock.set(8, 15);
  nag1.root.visible = inN && t < 6.5;
  if (inN) { const x = NX + 1.7 + 0.2 * Math.sin(t * 0.9), d = Math.cos(t * 0.9) > 0 ? 1 : -1; nag1.pose({ x, z: -0.4, face: -0.35, walk: 0.6, phase: t * 1.6, look: V(x, 1.3, 4), blink: blinkAt(t, 1), mood: t > 4.6 ? 'surprised' : 'neutral' }); }
  let p;
  if (t < 2.3) {
    const hit = prog(t, 0, 0.5);
    p = { x: hx, z: 0.5, face: 0.15, squash: breathe(t, 1), lean: -0.18 * (1 - hit) + 0.05 * Math.sin(t * 9), crouch: 0.55 * (1 - 0.4 * prog(t, 1.2, 2.0)), look: toCam(hx, 1.3),
      handL: V(hx - 0.3, 1.55, 0.35), handR: V(hx + 0.3, 1.55, 0.35), wL: 1, wR: 1, ...moodAt(t, [[0, 'surprised'], [1.3, 'worried']]) };
    bandage.visible = false;
  } else if (!inN) {
    const g = go(t, 2.3, NAGH, hx, hx + 1.4, 0.46);
    p = { x: g.x, z: 0.5, face: 0.6, walk: g.walk, phase: g.phase, stride: 0.46, look: toCam(g.x, 1.3), squash: settle(t, 2.3, 0.1), mood: 'worried' };
    bandage.visible = true;
  } else {
    const nx = NX + 0.3;
    p = { x: nx, z: 0.3, face: 0.35, squash: breathe(t, 2) * settle(t, 7.55, 0.08), look: toCam(nx, 1.5), y: hop(t, 4.65, 0.12, 0.3),
      lean: t > 4.55 && t < 5.4 ? -0.2 : 0, crouch: t > 4.6 && t < 5.3 ? 0.5 : 0, handL: t > 4.6 && t < 5.3 ? V(nx - 0.3, 1.55, 0.3) : talk(t, nx, 0.3, -1), wL: t > 4.6 && t < 5.3 ? 1 : 0.5,
      ...moodAt(t, [[3.55, 'worried'], [4.6, 'surprised'], [5.4, 'worried'], [7.5, 'worried']]) };
    bandage.visible = true;
  }
  P(yam, p, t, 0); yam.head.getWorldPosition(head.y);
}
function poseHiro(t) {
  if (t < HOOKEND - 0.02) { poseHook(t); return; }
  const on = t < T_REF;
  nag1.root.visible = false; nag2.root.visible = false;
  if (false) for (const [tn, cx, amp, w, z, kk] of [[nag1, NX + 1.0, 0.4, 0.9, -0.3, 1]]) { const x = cx + amp * Math.sin(t * w + kk), d = Math.cos(t * w + kk) > 0 ? 1 : -1; tn.pose({ x, z, face: d * 1.0, walk: 1, phase: -amp * Math.cos(t * w + kk) / w / 0.92, look: V(x + d, 1.3, 4), blink: blinkAt(t, kk) }); }
  col1.root.visible = col2.root.visible = on; yam.root.visible = on || false;
  for (const w of bgWalkers) w.root.visible = on && t < FL1;
  if (!on) { roll.visible = false; return; }
  const X0 = 2.4, X1 = 5.2, walk0 = c[3] + 0.35, walk1 = FL1 - 0.05;
  const g = go(t, walk0, walk1, X0, X1, 0.46);
  const blast = t >= FL1;
  const toBlast = V(7, 4, -9);
  const thrown = prog(t, WAVE1 - 0.05, WAVE1 + 0.55), landed = prog(t, WAVE1 + 0.55, WAVE1 + 0.8);
  const stunned = t >= WAVE1 + 0.5;
  const mk = (off, z, hair, kk, who) => {
    const base = t < walk0 ? X0 + off : t < walk1 ? g.x + off : X1 + off;
    let p;
    if (t < walk0) p = { x: base, z, face: 0.5, squash: breathe(t, kk), look: toCam(base), mood: 'neutral' };
    else if (!blast) p = { x: base, z, face: 0.95, walk: g.walk, phase: g.phase + (who === 1 ? 0.2 : who === 2 ? 0.45 : 0), stride: 0.46, look: t < estT ? V(base + 1.2, 1.4, 6) : toBlast, squash: settle(t, walk1), mood: 'neutral' };
    else {
      const startle = hop(t, FL1, 0.18, 0.35);
      p = { x: base - 0.9 * thrown, z, face: lerp(0.95, 0.4, prog(t, FL1, FL1 + 0.3)), squash: breathe(t, kk) * settle(t, FL1 + 0.1, 0.1), y: startle + (t > WAVE1 - 0.05 ? 0.55 * Math.sin(PI * Math.min(thrown, 1)) * (1 - landed) : 0), look: t < WAVE1 ? toBlast : t < WAVE1 + 0.6 ? V(base - 1, 1.2, 3) : toCam(base, 0.9),
        lean: t > WAVE1 - 0.05 ? -0.6 * Math.sin(PI * Math.min(thrown, 1)) : 0, crouch: stunned ? 0.9 * prog(t, WAVE1 + 0.5, WAVE1 + 0.9) * (1 - (who === 0 ? 0 : 0.0) * 0) * (1 - prog(t, c[5] - 0.7, c[5] - 0.1)) : 0,
        ...moodAt(t, [[0, 'neutral'], [FL1, 'surprised'], [WAVE1 + 0.2, 'effort'], [timT, 'worried']]) };
      if (t < WAVE1 - 0.1) { p.handL = V(base - 0.2, 1.75, 0.3); p.handR = V(base + 0.2, 1.75, 0.3); p.wL = p.wR = back(lin(t, FL1 + 0.15, FL1 + 0.45)); }
      else if (stunned && t < c[5] - 0.4) { p.handL = V(base - 0.26, 1.5, 0.2); p.handR = V(base + 0.26, 1.5, 0.2); p.wL = p.wR = 1; }
      if (who === 0 && t >= cieT - 0.2) p.look = V(base + 0.9 * Math.sin(t * 1.3), 1.3 + 0.2 * Math.sin(t * 1.7), 3);
    }
    return p;
  };
  const py = mk(0, 0.5, 0, 0, 0), p1 = mk(-1.2, 0.1, 0, 3, 1), p2 = mk(1.2, 0.2, 0, 5, 2);
  // gancho: parado, gesticula
  if (t < walk0) { py.handL = talk(t, py.x, 0.5, -1); py.wL = 0.7; py.handR = V(py.x + 0.32, 1.0, 0.7); py.wR = 1; }
  Object.assign(py, t < walk0 ? moodAt(t, [[0, 'neutral']]) : {});
  if (t >= ingT - 0.2 && t < FL1 - 0.4) { Object.assign(py, moodAt(t, [[0, 'neutral'], [hiroT, 'neutral']])); }
  if (t >= walk0 && t < FL1) { py.handR = V(py.x + 0.22, 0.82, 0.62); py.wR = 1; }
  P(yam, py, t, 0); P(col1, p1, t, 3); P(col2, p2, t, 5);
  if (CLOSE.some(([a, b]) => t >= a && t < b)) { col1.root.visible = false; col2.root.visible = false; }
  yam.head.getWorldPosition(head.y); col1.head.getWorldPosition(head.c1); col2.head.getWorldPosition(head.c2);
  bandage.visible = t >= quemT - 0.1;
  roll.visible = t < FL1 + 0.4 && t >= 0; if (roll.visible) { yam.hand(1, tmp); roll.position.copy(tmp).add(tmp2.set(0.02, 0.04, 0.02)); roll.rotation.set(0, 0, 0); }
  // mareo: estrellitas y signo de pregunta
  dizzy.forEach((m, i) => { const a = t * 5 + i * 2.1; k.glyphAt(m, head.y, 0.32 * Math.cos(a), 0.4 + 0.07 * Math.sin(a), t > cieT - 0.2 && t < c[5] - 0.2 ? popIn(t, cieT - 0.2, c[5] - 0.2, 0.2) : 0, a); });
  k.glyphAt(qMark, head.y, 0.1, 0.78, t > timT - 0.3 && t < c[5] - 0.2 ? popIn(t, timT - 0.3, c[5] - 0.2) : 0, 0.15 * Math.sin(t * 6));
  k.glyphAt(bang, head.c1, 0, 0.62, t > estT && t < estT + 1.6 ? popIn(t, estT + 0.1, estT + 1.6) : 0, 0.1 * Math.sin(t * 9));
  // destello, onda, hongo, humo
  burstAt(bursts.hiro, t, FL1, HX + 7.0, 4.2, -18, 14, 2.6);
  { const u = prog(t, FL1 + 0.3, FL1 + 3.2); mush.hiro.visible = u > 0 && t < c[5]; mush.hiro.position.set(8.5, 0, -14); mush.hiro.scale.setScalar(Math.max(0.001, 0.2 + 0.8 * (1 - (1 - u) ** 2))); }
  smokeCols.forEach((g, i) => { const u = (t - FL1 - 0.8 - i * 0.35); g.visible = u > 0 && t < c[5]; if (!g.visible) return; const w = (u * 0.28) % 1.6; g.position.set(1.0 + i * 2.1 + 0.2 * Math.sin(t + i), 1.2 + w * 2.0, -9 - (i % 2)); g.scale.setScalar(0.9 + w * 0.7); g.children.forEach(ch => { ch.material.opacity = 0.8 * (1 - w / 1.7); }); });
  windPapers(t, WAVE1 - 0.15, 8.0, 0.6, 0.2, 9.0); windLines(t, WAVE1 - 0.2, 8.0, 0.8);
  dustA(t, WAVE1 + 0.35, X1 - 0.5, 0.5, -1); dustB(t, WAVE1 + 0.45, X1 - 1.5, 0.1, -1);
  // reloj de la calle: 8:10 -> 8:15 entre 11 y 12.6
  { const m = 10 + 5 * prog(t, seisT + 0.2, ochoT + 0.5); streetClock.set(8, t >= estT ? 15 : m); }
  // árboles: la onda los dobla
  nightStars.forEach(m => { m.visible = false; });
}

function poseRef(t) {
  const on = t >= T_REF && t < T_TRAIN;
  if (!on) { glowDisc.visible = false; fire.visible = false; return; }
  fire.visible = true; glowDisc.visible = true; glowDisc.material.opacity = 0.2 + 0.05 * Math.sin(t * 13); glowDisc.scale.setScalar(1 + 0.06 * Math.sin(t * 9));
  flames.forEach((f, i) => { const s = 0.85 + 0.25 * Math.sin(t * (11 + i * 3) + i * 2); f.scale.set(0.9 + 0.1 * Math.sin(t * 8 + i), s, 0.9); });
  const st = (tn, x, z, face, kk, mood) => P(tn, { x, z, face, crouch: 0.85, squash: breathe(t, kk), look: V(RX + 0.2 * Math.sin(t * 0.7), 0.5, 1.2 + 0.2 * kk), handL: V(x + (face < 0 ? 0.0 : 0.0) + 0.1 * Math.sign(RX - x), 0.52, 0.9), wL: 0.9, mood, y: 0 }, t, kk);
  P(yam, { x: RX - 0.05, z: 0.6, face: 0.1, crouch: 0.85, squash: breathe(t), look: V(RX, 0.5, 2.2), handL: V(RX - 0.35, 0.6, 1.1), wL: 0.9, handR: V(RX + 0.25, 0.55, 1.1), wR: 0.9, ...moodAt(t, [[0, 'worried'], [diaT - 0.6, 'neutral']]) }, t, 0);
  P(col1, { x: RX - 1.25, z: 0.9, face: 0.65, crouch: 0.85, squash: breathe(t, 3), look: V(RX, 0.5, 2.2), handL: V(RX - 0.95, 0.55, 1.4), wL: 0.9, mood: 'worried' }, t, 3);
  P(col2, { x: RX + 1.25, z: 0.9, face: -0.65, crouch: 0.85, squash: breathe(t, 5), look: V(RX, 0.5, 2.2), handR: V(RX + 0.95, 0.55, 1.4), wR: 0.9, mood: 'worried' }, t, 5);
  roll.visible = false; bandage.visible = true;
  yam.head.getWorldPosition(head.y);
  flame.visible = false;
  nightStars.forEach((m, i) => { const u = (t * 0.6 + i / 5) % 1; k.glyphAt(m, tmp.set(RX + (i - 2) * 0.12, 0.6 + 2.2 * u, 0.5), 0, 0, (1 - u) * (0.6 + 0.4 * Math.sin(t * 6 + i)), t + i); });
}

function poseTren(t) {
  const on = t >= T_TRAIN && t < T_OFI;
  train.visible = platform.visible = on; scenery.forEach(([o]) => { o.visible = on; }); fields.forEach(f => { f.visible = on; });
  steam.forEach(m => { m.visible = on; }); speedL.forEach(m => { m.visible = on; });
  if (!on) return;
  const s = trainS(t), spd = Math.max(0, 1 - prog(t, T_TRAIN + 1.5, T_TRAIN + 3.0));
  const L = 20;
  scenery.forEach(([o, x0, f], i) => { o.position.x = TX - L / 2 + (((x0 + s * f) % L) + L) % L; });
  fields.forEach((fl, i) => { fl.position.x = TX + [-4, -1, 2, 5][i] + (((s * 0.5) % 3.4)); });
  platform.position.set(TX + 1.0 - (S_END - s) + 0.0, 0, 0);
  platform.visible = on && t > T_TRAIN + 0.7;
  train.position.y = 0.012 * Math.sin(t * 26) * spd;
  trainWheels.forEach(w => { w.rotation.z = s / 0.3; });
  heads.forEach((h, i) => { h.position.y = 1.07 + 0.015 * Math.sin(t * 17 + i) * spd; });
  steam.forEach((m, i) => { const u = (t * 0.9 + i / 6) % 1; m.position.set(TX - 3.4 + 2.0 * u * (0.4 + spd), 1.9 + 1.5 * u, 0.1); m.scale.setScalar(0.6 + 2.0 * u); m.material.opacity = 0.9 * (1 - u); });
  speedL.forEach(m => { m.visible = false; });
  P(yam, { x: TX + 2.05, z: 0.46, y: 0.32, face: 0.05, squash: breathe(t), look: toCam(TX + 2.05, 1.7), handL: V(TX + 1.7, 1.3, 0.6), wL: 1, handR: talk(t, TX + 2.05, 0.46, 1), wR: 0.5, lean: 0.02 * Math.sin(t * 13) * spd, ...moodAt(t, [[0, 'worried'], [trenT, 'neutral'], [nagT - 0.2, 'neutral']]) }, t, 0);
  yam.head.getWorldPosition(head.y); bandage.visible = true; roll.visible = false;
  hide(col1, col2);
}

function poseOfi(t) {
  const on = t >= T_OFI && t < T_GOV;
  pend.rotation.z = on ? 0.05 * Math.sin(t * 1.4) + (t > FL2 + 0.3 ? 0.22 * Math.sin((t - FL2) * 9) * Math.exp(-(t - FL2) * 0.7) : 0) : 0;
  [clerk1, clerk2].forEach(cl => { if (!on) cl.root.visible = false; });
  if (!on) { hide(boss); windowOff(); return; }
  const YX = OX - 0.75, BXp = OX + 0.8;
  const enter = go(t, T_OFI + 0.05, nueveT + 2.2, OX - 3.4, YX, 0.46);
  const speaking = win(t, cuentaT - 0.2, c[7] - 0.15, 0.2);
  const shake = win(t, noT - 0.05, creeT + 0.9, 0.12), hit = t >= FL2;
  const waveHit = prog(t, WAVE2, WAVE2 + 0.5), fallen = win(t, WAVE2 - 0.05, sobvT - 0.2, 0.2);
  // Yamaguchi
  let p;
  if (t < nueveT + 2.3) p = { ...enter, face: t < nueveT + 2.3 && enter.walk > 0.05 ? 0.95 : 0.55, look: toCam(YX - 0.4), mood: 'neutral', wL: 0, wR: 0 };
  else {
    const tt = t - 0, lean = 0.0;
    p = { x: YX, z: 0.15, face: 0.55 + 0.1 * Math.sin(t * 0.8), squash: settle(t, nueveT + 2.3, 0.1) * breathe(t), look: t < onceT ? toCam(YX + 0.3, 1.5) : t < FL2 ? V(BXp, 1.7, 3) : toCam(YX + 0.2, 1.3),
      handL: talk(t, YX, 0.15, -1), wL: 0.85, handR: speaking > 0.05 ? V(YX + 0.5, 1.45 + 0.12 * Math.sin(t * 7), 0.4) : V(YX + 0.2, 0.9, 0.35), wR: speaking > 0.05 ? speaking : 0.4,
      y: hop(t, cuentaT + 0.2, 0.1) + hop(t, onceT, 0.06, 0.3),
      ...moodAt(t, [[0, 'neutral'], [cuentaT, 'worried'], [noT, 'sly'], [FL2, 'surprised'], [WAVE2 + 0.2, 'effort'], [hongoT - 0.2, 'worried'], [sobvT, 'neutral'], [fieT, 'worried']]) };
    if (t >= FL2 && t < WAVE2) { p.handL = V(YX - 0.2, 1.7, 0.3); p.handR = V(YX + 0.2, 1.7, 0.3); p.wL = p.wR = back(lin(t, FL2 + 0.1, FL2 + 0.4)); p.face = 0.2; p.look = V(OX + 1.7, 2.6, 0); }
    if (t >= WAVE2) { const dn = 0.9 * prog(t, WAVE2 + 0.05, WAVE2 + 0.35) * (1 - prog(t, sobvT - 0.1, sobvT + 0.7)); p.crouch = dn; p.lean = -0.4 * Math.sin(PI * Math.min(waveHit, 1)) * (t < WAVE2 + 0.6 ? 1 : 0); p.x = YX - 0.3 * waveHit * (1 - prog(t, sobvT, sobvT + 0.9)); p.y = 0.3 * Math.sin(PI * Math.min(waveHit, 1)) * (t < WAVE2 + 0.6 ? 1 : 0); p.handL = V(p.x - 0.28, 1.45 - 0.2 * dn, 0.25); p.handR = V(p.x + 0.28, 1.45 - 0.2 * dn, 0.25); p.wL = p.wR = dn > 0.1 ? 1 : p.wL; p.face = 0.35;
      if (t >= hongoT - 0.3) p.look = V(OX + 1.8, 2.6, -3); if (t >= sobvT) p.look = toCam(YX, 1.4); }
    if (t >= fieT - 0.2) { p.x = YX; p.lean = 0.12 + 0.03 * Math.sin(t * 5); p.crouch = 0.2; p.handL = V(YX - 0.15, 1.5, 0.3); p.wL = 0.9; p.handR = V(YX + 0.2, 0.9, 0.3); p.wR = 0.5; }
  }
  P(yam, p, t, 0); yam.head.getWorldPosition(head.y); bandage.visible = true; roll.visible = false;
  // jefe
  { const bp = { x: BXp, z: -0.1, face: -0.55 + 0.08 * Math.sin(t * 0.9), squash: breathe(t, 2) * settle(t, onceT - 0.1, 0.05), look: t < FL2 ? V(YX + 0.2, 1.55, 3) : t < WAVE2 + 0.4 ? V(OX + 1.7, 2.6, 0) : toCam(BXp, 1.4),
      handL: V(BXp - 0.5, 1.28 + 0.05 * Math.sin(t * 4), 0.35), wL: t < noT ? 0.6 : 1, handR: V(BXp + 0.22, 1.28, 0.38), wR: 1, tilt: 0.3 * Math.sin(t * 14) * shake,
      ...moodAt(t, [[0, 'neutral'], [cuentaT + 0.6, 'sly'], [noT, 'angry'], [FL2, 'surprised'], [WAVE2 + 0.2, 'effort'], [sobvT, 'worried']]) };
    if (t >= noT && t < FL2) { bp.handL = V(BXp - 0.12, 1.2, 0.4); bp.handR = V(BXp + 0.12, 1.22, 0.4); bp.wL = bp.wR = 1; bp.look = V(YX + 0.4, 1.55, 2.6); }
    if (t >= WAVE2) { const dn = 0.8 * prog(t, WAVE2 + 0.05, WAVE2 + 0.4) * (1 - prog(t, sobvT + 0.2, sobvT + 1.0)); bp.crouch = dn; bp.lean = 0.25 * dn; bp.handL = V(BXp - 0.2, 1.5, 0.3); bp.handR = V(BXp + 0.2, 1.5, 0.3); bp.wL = bp.wR = dn > 0.1 ? 1 : 0.5; }
    if (t >= sobvT + 0.6) { bp.x = YX + 1.15; bp.z = 0.1; bp.face = -0.85; bp.crouch = 0; bp.lean = 0.12; bp.handR = V(YX + 0.42, 1.2, 0.35); bp.wR = 1; bp.look = V(YX + 0.1, 1.5, 2.6); bp.mood = 'worried'; }
    P(boss, bp, t, 2); boss.head.getWorldPosition(head.b); }
  // empleados al fondo: tipean, se asustan con la bomba
  { const typ = (tn, x, z, off, face) => { const sc = t >= FL2 ? 1 : 0; const tt = t + off; P(tn, { x, z, face, y: 0, crouch: 0.35, squash: breathe(t, off), look: t < FL2 ? V(x, 0.9, 1.6) : V(OX + 1.7, 2.6, 0), handL: V(x - 0.2 + face * 0.0, 0.9 + 0.03 * Math.sin(tt * 19), z + 0.45), wL: 1, handR: V(x + 0.2, 0.9 + 0.03 * Math.cos(tt * 17), z + 0.45), wR: 1, mood: t >= FL2 ? 'surprised' : 'neutral' }, t, off); };
    typ(clerk1, OX - 2.5, -1.35, 1, 0.3); typ(clerk2, OX + 2.7, -1.15, 4, -0.3); }
  // reloj y destello
  { const m = 52 + 8 * prog(t, c[7] + 0.3, onceT + 0.3); offClock.set(m >= 60 ? 11 : 10, m >= 60 ? 0 : m); if (t >= onceT + 0.3) offClock.set(11, 0); }
  // ventana: destello, hongo, vidrios que tiemblan
  winSky.visible = true;
  burstAt(bursts.naga, t, FL2, OX + 1.6, 2.9, -5.8, 3.2, 2.2);
  flashWin.material.opacity = t >= FL2 ? 0.95 * (1 - prog(t, FL2 + 0.15, FL2 + 1.0)) * (t < FL2 + 1.2 ? 1 : 0) : 0;
  winFrame.position.set(0.03 * Math.sin(t * 52) * win(t, WAVE2, WAVE2 + 1.0, 0.1), 0.02 * Math.sin(t * 61) * win(t, WAVE2, WAVE2 + 1.0, 0.1), 0);
  { const u = prog(t, hongoT - 0.2, hongoT + 2.6); mush.win.visible = u > 0; mush.win.scale.setScalar(Math.max(0.001, 0.62 * (1 - (1 - u) ** 2))); }
  windPapers(t, WAVE2 - 0.1, OX + 2.8, 0.2, 0.2, 7); windLines(t, WAVE2 - 0.15, OX + 2.8, 0.7);
  dustC(t, WAVE2 + 0.35, OX - 0.5, 0.5, 1); dustD(t, WAVE2 + 0.5, OX + 0.6, 0.3, -1);
  // signos
  k.glyphAt(noMark, head.b, 0.05, 0.64, popIn(t, noT + 0.1, onceT - 0.2), 0.12 * Math.sin(t * 7));
  k.glyphAt(okMark, head.y, 0.05, 0.7, popIn(t, sobvT, sobvT + 1.6), 0);
  sparks.forEach((m, i) => k.glyphAt(m, head.y, [-0.5, 0.5, -0.4, 0.45][i], [0.3, 0.35, -0.25, -0.2][i], popIn(t, sobvT + 0.1, sobvT + 1.8) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)), t * 1.5 + i));
  sweat.forEach((m, i) => { const o = t > fieT && t < c[10], u = (t * 1.7 + i / 3) % 1, sg = i % 2 ? 1 : -1; m.visible = o; if (!o) return; m.position.set(head.y.x + sg * (0.3 + 0.25 * u), head.y.y + 0.22 + 0.3 * u - 0.6 * u * u, 0.25); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  k.glyphAt(bang, head.y, 0.05, 0.7, popIn(t, FL2 + 0.05, FL2 + 1.4), 0.1 * Math.sin(t * 10));
}
function windowOff() { mush.win.visible = false; bursts.naga.g.visible = false; flashWin.material.opacity = 0; }

function poseGov(t) {
  const on = t >= T_GOV;
  if (!on) { hide(old, official, guest1, guest2); certificate.visible = false; sealStamp.visible = false; cranes.forEach(m => { m.visible = false; }); return; }
  hide(yam, col1, col2, boss, clerk1, clerk2); roll.visible = false;
  const gclose = (t >= n09T + 0.5 && t < oficT - 0.3) || t >= muereT - 0.1 && t < diezT + 0.2;
  const stampT = oficT + 0.1, ST = stampT + 0.3;
  const down = win(t, ST - 0.1, ST + 0.15, 0.09);
  sealStamp.visible = t < ST + 1.3; sealStamp.position.set(CX + 0.9, 0.9 + 0.14 * (1 - down), -0.5);
  certificate.visible = t >= ST - 0.1;
  const clap = win(t, unicoT, muereT - 0.2, 0.2);
  P(official, { x: CX + 0.9, z: -1.05, face: -0.3, squash: breathe(t, 2) * settle(t, ST, 0.08), look: t < ST ? V(CX - 0.2, 1.5, 2) : toCam(CX + 0.9, 1.5), handR: t < ST + 0.4 ? tmp.set(CX + 0.9, 0.9 + 0.14 * (1 - down) + 0.2, -0.5) : V(CX + 1.2, 0.95, -0.5), wR: win(t, n09T + 0.4, ST + 0.5, 0.2), handL: talk(t, CX + 0.9, -1.05, -1), wL: 0.5, mood: 'neutral', y: hop(t, ST, 0.06) }, t, 2);
  const stand = prog(t, muereT - 0.3, muereT + 0.2);
  P(old, { x: CX - 0.7, z: 0.1, face: 0.5, squash: breathe(t) * settle(t, n09T + 0.2, 0.06), look: t < muereT ? V(CX + 0.4, 1.0, 1.0) : toCam(CX - 0.7, 1.6), handL: talk(t, CX - 0.7, 0.1, -1), wL: t < muereT ? 0.6 : 0, handR: V(CX - 0.45, 1.0, 0.4), wR: t < muereT ? 0.5 : 0, lean: -0.03, y: hop(t, unicoT, 0.12), ...moodAt(t, [[0, 'neutral'], [ST, 'happy'], [muereT, 'neutral']]) }, t, 0);
  P(guest1, { x: CX + 0.3, z: -1.05, face: 0.35, squash: breathe(t, 1), look: V(CX - 0.4, 1.5, 2.0), handL: V(CX + 0.3 - 0.15, clap > 0.2 ? 1.2 + 0.18 * Math.sin(t * 14) : 1.0, 0.4), wL: clap > 0.2 ? 1 : 0.3, handR: V(CX + 0.3 + 0.15, clap > 0.2 ? 1.2 - 0.18 * Math.sin(t * 14) : 1.0, 0.4), wR: clap > 0.2 ? 1 : 0.3, mood: t >= unicoT && t < muereT ? 'happy' : 'neutral' }, t, 1);
  P(guest2, { x: CX + 1.5, z: -1.05, face: -0.35, squash: breathe(t, 3), look: V(CX - 0.4, 1.5, 2.0), handL: V(CX + 1.5 - 0.15, clap > 0.2 ? 1.2 + 0.18 * Math.sin(t * 14 + 1) : 1.0, 0.4), wL: clap > 0.2 ? 1 : 0.3, handR: V(CX + 1.5 + 0.15, clap > 0.2 ? 1.2 - 0.18 * Math.sin(t * 14 + 1) : 1.0, 0.4), wR: clap > 0.2 ? 1 : 0.3, mood: t >= unicoT && t < muereT ? 'happy' : 'neutral' }, t, 3);
  if (gclose) { official.root.visible = guest1.root.visible = guest2.root.visible = false; }
  old.head.getWorldPosition(head.old); official.head.getWorldPosition(head.off);
  sparks.forEach((m, i) => k.glyphAt(m, head.old, [-0.5, 0.5, -0.4, 0.45][i], [0.3, 0.35, -0.25, -0.2][i], popIn(t, ST + 0.1, ST + 1.6) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)), t * 1.5 + i));
  // grullas de papel que suben cuando Yamaguchi muere
  cranes.forEach((m, i) => { const u = (t - muereT - 0.15 * i) / 3.6; m.visible = u > 0 && u < 1.1; if (!m.visible) return; const f = 0.5 * Math.sin(t * 9 + i);
    m.position.set(CX - 1.0 + i * 0.45 + 0.25 * Math.sin(u * 4 + i), 0.9 + 3.4 * u + 0.1 * Math.sin(t * 3 + i), 1.0 + 0.2 * (i % 3)); m.rotation.set(0, 0.15 * Math.sin(t + i), 0.12 * Math.sin(t * 2 + i)); m.scale.setScalar(0.9 * Math.min(1, u * 5) * (1 - prog(u, 0.9, 1.1)) + 0.001);
    m.userData.wingL.rotation.z = f; m.userData.wingR.rotation.z = -f; });
}

// ---------- cámara ----------
k.shots([
  // gancho (0-10 s): destello sobre Yamaguchi, hongo lejano, camina vendado; corte a Nagasaki: bomba, contrapicado, y él ahí con vendas
  { t: 0, pos: [1.7, 1.5, 4.2], look: [1.7, 1.55, 0.5] },
  { t: 1.3, pos: [2.4, 2.3, 13.0], look: [3.0, 2.7, -6] },
  { t: 2.3, pos: [2.5, 0.6, 4.4], look: [2.7, 1.4, 0.5] },
  { t: NAGH, pos: [NX + 0.2, 2.3, 11.5], look: [NX + 0.2, 1.9, -3], cut: true },
  { t: 4.9, pos: [NX + 0.9, 1.8, 6.6], look: [NX + 0.9, 1.6, -3] },
  { t: 6.2, pos: [NX - 1.0, 0.45, 2.0], look: [NX - 1.6, 2.4, -4.2] },
  { t: 7.6, pos: [NX + 0.4, 1.5, 4.2], look: [NX + 0.3, 1.45, 0.3] },
  { t: 9.0, pos: [NX + 0.35, 1.6, 2.8], look: [NX + 0.3, 1.55, 0.3] },
  // Hiroshima: Y avanza ~0,9 m/s desde 10,4 s; los primeros planos se centran en donde estará a mitad de toma
  { t: c[3], pos: [2.6, 1.8, 13.5], look: [2.6, 1.4, 0.5], cut: true },
  { t: 11.0, pos: [3.2, 1.5, 4.4], look: [3.2, 1.4, 0.5] },
  { t: 12.0, pos: [3.9, 2.1, 14.0], look: [3.9, 1.8, -2] },
  { t: 12.9, pos: [4.6, 1.55, 4.4], look: [4.6, 1.45, 0.4] },
  { t: FL1 - 0.05, pos: [5.2, 2.2, 13.5], look: [5.6, 2.6, -3] },
  { t: 14.4, pos: [5.2, 1.6, 4.2], look: [5.2, 1.5, 0.4] },
  { t: 15.2, pos: [5.0, 2.0, 14.0], look: [5.0, 1.7, 0] },
  // la onda y el aturdimiento
  { t: c[4], pos: [5.0, 1.8, 13.5], look: [5.0, 1.4, 0] },
  { t: WAVE1 - 0.15, pos: [4.6, 1.6, 13.5], look: [4.6, 1.1, 0] },
  { t: 18.5, pos: [4.4, 1.15, 4.0], look: [4.4, 1.0, 0.5] },
  { t: 19.7, pos: [4.2, 1.6, 13.5], look: [4.2, 1.1, 0] },
  { t: 20.4, pos: [4.4, 1.3, 3.4], look: [4.4, 1.05, 0.5] },
  { t: 21.5, pos: [4.2, 1.6, 13.5], look: [4.2, 1.1, 0] },
  // refugio de noche
  { t: c[5], pos: [RX, 1.5, 9.0], look: [RX, 0.9, 1.0], cut: true },
  { t: c[5] + 1.3, pos: [RX - 0.05, 1.45, 6.6], look: [RX - 0.05, 1.0, 0.6] },
  // tren: establecer, primer plano de frente, y llegada a Nagasaki con el cartel detrás
  { t: T_TRAIN, pos: [TX + 0.6, 2.0, 15.5], look: [TX + 0.6, 1.4, 0], cut: true },
  { t: T_TRAIN + 0.6, pos: [TX + 2.05, 1.95, 4.0], look: [TX + 2.05, 1.85, 0.4] },
  { t: T_TRAIN + 1.7, pos: [TX + 2.05, 2.0, 6.0], look: [TX + 2.05, 1.95, 0.4] },
  { t: peroT - 0.1, pos: [TX + 2.05, 1.85, 4.8], look: [TX + 2.05, 2.0, 0.4] },
  { t: peroT + 1.5, pos: [TX + 1.2, 2.2, 8.5], look: [TX + 2.05, 1.9, 0.4] },
  // oficina
  { t: c[6], pos: [OX - 2.7, 1.5, 7.0], look: [OX - 2.2, 1.35, 0], cut: true },
  { t: nueveT + 1.6, pos: [OX - 0.9, 1.45, 8.8], look: [OX - 0.7, 1.4, 0] },
  { t: ofiT + 0.4, pos: [OX - 0.2, 1.6, 9.4], look: [OX - 0.2, 1.6, 0] },
  { t: cuentaT - 0.2, pos: [OX + 0.0, 1.45, 6.6], look: [OX + 0.0, 1.4, 0.15] },
  { t: c[7], pos: [OX + 0.7, 1.6, 4.3], look: [OX + 0.7, 1.5, -0.1] },
  { t: noT + 0.1, pos: [OX + 0.1, 1.55, 8.4], look: [OX + 0.1, 1.6, 0] },
  { t: onceT - 0.4, pos: [OX - 0.3, 2.2, 7.6], look: [OX - 0.3, 2.1, 0] },
  { t: segT - 0.6, pos: [OX - 0.75, 1.5, 4.0], look: [OX - 0.75, 1.45, 0.2] },
  { t: FL2 - 0.3, pos: [OX + 0.15, 2.2, 10.2], look: [OX + 0.15, 2.3, 0] },
  { t: destT - 0.3, pos: [OX - 0.75, 1.5, 3.8], look: [OX - 0.75, 1.4, 0.2] },
  { t: WAVE2 - 0.25, pos: [OX - 0.1, 1.6, 9.4], look: [OX - 0.1, 1.6, 0] },
  { t: hongoT - 0.6, pos: [OX - 1.05, 1.4, 4.2], look: [OX - 1.05, 1.3, 0.2] },
  { t: hongoT + 0.4, pos: [OX - 0.1, 2.3, 12.0], look: [OX - 0.1, 2.4, 0] },
  { t: c[9], pos: [OX - 0.5, 1.5, 8.8], look: [OX - 0.3, 1.4, 0] },
  { t: sobvT + 0.2, pos: [OX - 0.75, 1.6, 4.2], look: [OX - 0.75, 1.5, 0.2] },
  { t: fieT - 0.3, pos: [OX - 0.75, 1.35, 3.9], look: [OX - 0.75, 1.3, 0.2] },
  // gobierno 2009
  { t: c[10], pos: [CX + 0.4, 1.6, 12.0], look: [CX + 0.4, 1.5, 0], cut: true },
  { t: n09T + 0.5, pos: [CX - 0.7, 1.6, 3.4], look: [CX - 0.7, 1.5, 0.1] },
  { t: oficT - 0.3, pos: [CX + 0.4, 1.5, 11.5], look: [CX + 0.4, 1.35, 0] },
  { t: oficT + 0.7, pos: [CX + 0.9, 1.45, 7.2], look: [CX + 0.9, 1.3, -0.3] },
  { t: unicoT - 0.4, pos: [CX + 0.4, 1.6, 12.0], look: [CX + 0.4, 1.5, 0] },
  { t: muereT - 0.1, pos: [CX - 0.7, 1.6, 3.3], look: [CX - 0.7, 1.5, 0.1] },
  { t: diezT + 0.2, pos: [CX + 0.4, 2.0, 12.0], look: [CX + 0.4, 2.2, 0] },
]);

// ---------- carteles ----------
const h0 = tag({ text: 'Hiroshima 1945', big: true, off: BIG, from: -1, to: 2.2 }); h0.el.style.fontSize = '92px';
tag({ text: 'Vuelve a casa', big: true, off: BIG, from: 2.35, to: NAGH - 0.05 });
tag({ text: 'Nagasaki', big: true, off: BIG, from: NAGH + 0.05, to: 6.1 });
tag({ text: '3 días después', big: true, off: BIG, from: 6.2, to: 7.55 });
tag({ text: 'Tsutomu Yamaguchi', at: above(head.y), off: [-30, -290], from: 7.7, to: HOOKEND - 0.05 });
tag({ text: 'Ingeniero', at: above(head.y), off: [-40, -280], from: ingT, to: hiroT - 0.3 });
tag({ text: 'Hiroshima', big: true, off: BIG, from: hiroT, to: trabT - 0.1 });
tag({ text: '6 de agosto · 8:15', big: true, off: BIG, from: trabT, to: estT - 0.05 });
tag({ text: '¡La bomba!', big: true, off: BIG, from: estT, to: kmT - 0.5 });
tag({ text: '3 km', big: true, off: BIG, from: kmT - 0.1, to: c[4] });
tag({ text: '¡La onda!', big: true, off: BIG, from: ondaT - 0.1, to: cieT - 0.2 });
tag({ text: 'Ciego un rato', at: above(head.y), off: [-90, -290], from: cieT, to: timT - 0.1 });
tag({ text: 'Tímpanos rotos', at: above(head.y), off: [-90, -290], from: timT, to: quemT - 0.1 });
tag({ text: 'Quemaduras graves', at: above(head.y), off: [-80, -290], from: quemT - 0.05, to: c[5] - 0.1 });
tag({ text: 'Refugio', big: true, off: BIG, from: nocheT - 0.2, to: diaT - 0.4 });
tag({ text: 'Al día siguiente', big: true, off: BIG, from: diaT, to: trenT - 0.3 });
tag({ text: 'Tren', at: () => tmp2.set(TX - 3.7, 2.1, 0), off: [120, -160], from: trenT - 0.1, to: nagT - 0.5 });
tag({ text: 'Nagasaki', big: true, off: BIG, from: nagT - 0.1, to: peroT - 0.1 });
tag({ text: 'Pero…', big: true, off: BIG, from: peroT, to: c[6] - 0.1 });
tag({ text: '9 de agosto', big: true, off: BIG, from: nueveT, to: vendT + 1.0 });
tag({ text: 'Su jefe', at: above(head.b), off: [60, -270], from: cuentaT + 0.4, to: noT - 0.2 });
tag({ text: 'Hiroshima', at: above(head.y), off: [-30, -290], from: cuentaT + 1.0, to: noT - 0.1 });
tag({ text: '¡No le cree!', big: true, off: BIG, from: creeT - 0.1, to: onceT - 0.5 });
tag({ text: '11:00', big: true, off: BIG, from: onceT - 0.2, to: segT - 0.1 });
tag({ text: '¡Segunda bomba!', big: true, off: BIG, from: segT, to: destT + 0.4 });
tag({ text: 'Otra vez', big: true, off: BIG, from: destT + 0.4, to: ondaT2 - 0.2 });
tag({ text: '¿Lo siguió?', at: above(head.y), off: [-40, -290], from: at('pensó', c[8]), to: c[9] - 0.1 });
tag({ text: '¡Sobrevive!', big: true, off: BIG, from: sobvT, to: fieT - 0.3 });
tag({ text: 'Fiebre y vómitos', at: above(head.y), off: [-100, -280], from: fieT, to: c[10] - 0.1 });
tag({ text: '2009', big: true, off: BIG, from: c[10] + 0.2, to: oficT - 0.5 });
tag({ text: 'Japón lo reconoce', at: above(head.off), off: [-40, -280], from: oficT - 0.3, to: unicoT - 0.2 });
tag({ text: 'El único', big: true, off: BIG, from: unicoT, to: muereT - 0.1 });
tag({ text: '2010', big: true, off: [540, 330], from: diezT - 0.2, to: END + 1 });
tag({ text: '93 años', big: true, off: [540, 430], from: noveT, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.4);
sfx(estT - 0.0, 'riser_to', 1); sfx(FL1, 'boom', 0.9); sfx(4.62, 'boom', 0.8); sfx(2.3, 'whoosh', 0.4);
sfx(WAVE1, 'whoosh', 0.9); sfx(WAVE1 + 0.6, 'thud', 0.7);
sfx(ochoT, 'tap', 0.6);
sfx(T_TRAIN + 0.1, 'roll', 0.6); sfx(T_TRAIN + 1.8, 'hiss', 0.7);
sfx(onceT, 'tap', 0.6);
sfx(voz7, 'riser_to', 1); sfx(FL2, 'boom', 0.9);
sfx(WAVE2, 'whoosh', 0.9); sfx(WAVE2 + 0.5, 'thud', 0.7);
sfx(creeT, 'pop', 0.6); sfx(sobvT, 'pop', 0.7);
sfx(oficT + 0.4, 'thud', 0.7); sfx(unicoT, 'pop', 0.6); sfx(muereT + 0.2, 'puff', 0.4);

// ---------- cuadro ----------
k.follow(t => t < c[5] ? head.y : t >= T_GOV ? head.old : head.y);
function hookFx(t) {
  burstAt(bursts.h0, t, -0.6, 4.6, 3.4, -18, 14, 3.2);
  { const u = prog(t, -0.4, 2.2), e = 1 - (1 - u) ** 2; mush.h0.visible = t < 2.3; mush.h0.position.set(0.3, 0, -15); mush.h0.scale.setScalar(0.7 + 0.3 * e); }
  if (t < 2.6) { windPapers(t, -0.5, 9.0, 0.6, 0.2, 10.0); windLines(t, -0.3, 9.0, 0.8); }
  else if (t >= 4.7 && t < HOOKEND) { windPapers(t, 4.8, NX + 7.5, 0.6, 0.2, 10.0); windLines(t, 4.9, NX + 7.5, 0.8); }
  burstAt(bursts.n0, t, 4.62, NX + 0.8, 4.0, -16, 14, 2.4);
  { const u = prog(t, 4.75, 6.6), e = 1 - (1 - u) ** 2; mush.n0.visible = t > 4.75 && t < HOOKEND; mush.n0.position.set(NX + 1.6, 0, -14); mush.n0.scale.setScalar(0.2 + 0.8 * e); }
}
k.run(t => {
  poseHiro(t); poseRef(t); poseTren(t); poseOfi(t); poseGov(t);
  if (t < T_REF) poseHiro(t);
  if (t >= T_OFI && t < T_GOV) poseOfi(t);
  if (t >= T_GOV) poseGov(t);
  hookFx(t);
  seas.forEach((m, i) => { m.offset.set(t * 0.012 * (i + 1), t * 0.02); });
  funnelSmoke.forEach((m, i) => { const sh = i < 4 ? [5.6 - 2.15 * 1.15, 2.1 * 1.15 - 0.05 + 0.7, -8.2, 1.15] : [NX + 1.0 - 2.15 * 0.8, 2.1 * 0.8 + 0.6, -5.0, 0.8]; const u = (t * 0.55 + (i % 4) / 4) % 1; m.visible = true; m.position.set(sh[0] - 0.9 * u * sh[3], sh[1] + 1.4 * u * sh[3], sh[2]); m.scale.setScalar((0.35 + 1.0 * u) * sh[3]); m.material.opacity = 0.7 * (1 - u); m.material.color.set(0xb9b9c4); });
  streetClock.g.visible = t >= 1.3;
  for (const g of houses) g.visible = true;
});
