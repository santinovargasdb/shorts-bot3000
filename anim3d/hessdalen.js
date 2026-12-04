// Episodio (misterios): las luces de Hessdalen (valle de Noruega).
// Lista de tomas (una cada 1,5-2 s; cut solo al cambiar de decorado):
//  VALLE  0.0 tres vecinos grandes mirando las luces | 1.35 zoom a las caras | 2.5 general con casas | 3.35 contrapicado
//         4.65 detalle de una esfera cambiando de color | 5.9 otro par de vecinos | 6.65 contrapicado | 7.55 cara | 8.65 cara cansada
//  CASA   9.5 vecino y esposa junto a la ventana | 10.6 zoom a la ventana con la esfera | 11.55 calendario con 20 marcas
//  CAMPAMENTO 12.45 turistas con carpa, fogata y camara | 13.5 zoom a las caras
//  ESTACION (1983) 14.8 cientificos con prismaticos y libreta | 15.9 zoom | 16.9 contrapicado | 18.05 general
//         19.2 aparece el contenedor | 20.4 mastil con camaras | 21.5 detalle | 22.5 cientifico senala | 23.6 contenedor azul
//  LAB    25.26 pantallas de pared | 26.4 grafico | 27.45 cara | 28.5 camara | 29.5 ambos | 30.2 impacto | 31.4 pantallas | 32.5 cara
//         33.4 sin respuesta | 34.35 cara y viaje | 35.2 pizarra polvo | 36.3 zoom | 37.5 cara | 39 pizarra plasma | 40.3 cara | 41.4 general
//  VALLE  42.84 avion | 43.55 detalle | 44.2 auto | 45.46 esfera vuelve | 46.4 contrapicado
//  ESTACION 47.2 espera | 48.3 caras | 49.35 camaras apuntan al cielo
//  VALLE  50.5 (cierre = cuadro 0) | 51.7 | 52.9 | 53.9 | 55.0
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';

const k = await setup('hessdalen', { sky: [[0, '#040a2a'], [0.5, '#0c1f63'], [1, '#2a4c9e']], light: { ambient: 1.3, sun: 1.15 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xbccdff);
const CA = 40, CP = 12, ST = 80, LB = 120;

// ---------------- tiempos ----------------
const T = {
  luces: at('luces', 0), nadie: at('nadie', 0),
  color: at('color', c[1]), flotan: at('flotan', c[1]), mueven: at('mueven', c[1]), hora: at('hora', c[1]),
  veinte: at('veinte', c[2]), vienen: at('vienen', c[2]), turistas: at('turistas', c[2]),
  grupo: at('grupo', c[3]), paran: at('paran', c[3]), hoy: at('hoy', c[3]),
  instalan: at('instalan', c[4]), camaras: at('camaras', c[4]), detector: at('detector', c[4]), conten: at('contenedor', c[4]),
  raro: at('raro', c[5]), regis: at('registros', c[5]), magn: at('magneticos', c[5]), aparecen: at('aparecen', c[5]),
  impacto: at('las', c[6]), reales: at('reales', c[6]), medir: at('medir', c[6]), pero7: at('pero', c[6] + 1),
  polvo: at('polvo', c[7]), ioniza: at('ioniza', c[7]), otra: at('otra', c[7]), plasma: at('plasma', c[7]), radiac: at('radiactividad', c[7]),
  aviones: at('aviones', c[8]), faros: at('faros', c[8]), pero9: at('pero', c[8] + 1), sinexp: at('explicacion', c[8]),
  anio: at('ano', c[9]), teoria: at('teoria', c[9]),
  noche: at('noche', c[10]), luces2: at('luces', c[10]), flotar: at('flotar', c[10]), nadie3: at('nadie', c[10]),
};
const CAMP0 = T.vienen - 0.15;
const S = { A: [0, c[2]], casa: [c[2], CAMP0], camp: [CAMP0, c[3]], est1: [c[3], c[5]], lab: [c[5], c[8]], B: [c[8], c[9]], est2: [c[9], c[10]], C: [c[10], END + 9] };
const inS = (t, n) => t >= S[n][0] && t < S[n][1];

// ---------------- piezas comunes ----------------
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const G = k.glyphAt;
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const qM = Array.from({ length: 4 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 3 }, () => k.glyph('!', '#ffd23a', 0.5));
const BASIC = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

// =====================================================================================
// NOCHE: nieve, cielo con estrellas, montañas
// =====================================================================================
const snowTex = cvTex(512, 512, (g, W) => {
  g.fillStyle = '#8fa9e0'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 90; i++) { g.fillStyle = i % 3 ? '#a9c0ee' : '#7690cf'; const x = rnd() * W, y = rnd() * W, w = 20 + rnd() * 60; g.beginPath(); g.ellipse(x, y, w, 4 + rnd() * 7, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 160; i++) { g.fillStyle = '#d4e1fa'; g.fillRect(rnd() * W, rnd() * W, 3, 3); }
});
snowTex.wrapS = snowTex.wrapT = THREE.RepeatWrapping; snowTex.repeat.set(30, 9);
k.plane(scene, BASIC(0xffffff, { map: snowTex }), 230, 64, 60, 0, -14, true);
for (let i = 0; i < 26; i++) {                                    // montañas (dos capas)
  hills(scene, -50 + i * 8, -40, [[0, 9 + rnd() * 8, 0x112058]]);
  hills(scene, -48 + i * 8, -27, [[0, 6 + rnd() * 5, 0x1a3375]]);
}
{ const n = 900, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = -30 + rnd() * 190; pos[i * 3 + 1] = 5 + rnd() * 30; pos[i * 3 + 2] = -46; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 3.5, sizeAttenuation: false }))); }
const flakes = Array.from({ length: 70 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 5), BASIC(0xffffff)); m.userData = { x: -6 + rnd() * 12, z: -5 + rnd() * 5.8, y0: rnd() * 7, sp: 0.35 + rnd() * 0.35, ph: rnd() * 6 }; scene.add(m); return m; });

// casas del valle, pinos, camino
function house(x, z, w, h, wall, roof) {
  const d = 2.2;
  block(scene, wall, x - w / 2, x + w / 2, 0, h, z + d / 2, z - d / 2, 0.03);
  const r = k.poly(scene, [[-w / 2 - 0.25, h], [w / 2 + 0.25, h], [0, h + w * 0.34]], roof, 0.05); r.position.set(x, 0, z + d / 2 + 0.02);
  const sn = k.poly(scene, [[-w / 2 - 0.25, h + 0.02], [w / 2 + 0.25, h + 0.02], [w / 2 + 0.05, h + 0.14], [-w / 2 - 0.05, h + 0.14]], 0xdbe6ff, 0.03); sn.position.set(x, 0, z + d / 2 + 0.03);
  const nW = Math.max(1, Math.round(w / 1.3));
  for (let i = 0; i < nW; i++) { const wx = x + (i - (nW - 1) / 2) * 1.2; k.plane(scene, 0xffd36a, 0.46, 0.56, wx, h * 0.55, z + d / 2 + 0.02); k.stroke(scene, [[wx - 0.23, h * 0.55 - 0.28], [wx + 0.23, h * 0.55 - 0.28], [wx + 0.23, h * 0.55 + 0.28], [wx - 0.23, h * 0.55 + 0.28]], 0.04, true, z + d / 2 + 0.03); k.plane(scene, INK, 0.03, 0.56, wx, h * 0.55, z + d / 2 + 0.035); }
  k.plane(scene, 0x4a2f22, 0.42, 0.8, x + w / 2 - 0.4, 0.4, z + d / 2 + 0.02);
}
const WALLS = [0x8f3a3a, 0x3f5f9a, 0xc9a24a, 0x7a5a8a, 0x3f8a7a], ROOFS = [0x2a2f45, 0x3a2f3f, 0x2f3a45];
for (let i = 0; i < 18; i++) house(-9 + i * 3.1 + rnd() * 0.8, -4.6 - rnd() * 3.5, 1.9 + rnd() * 1.2, 1.5 + rnd() * 0.7, WALLS[i % 5], ROOFS[i % 3]);
for (let i = 0; i < 14; i++) house(60 + i * 6.5, -12 - rnd() * 4, 2.2, 1.7, WALLS[(i + 2) % 5], ROOFS[i % 3]);
for (let i = 0; i < 34; i++) k.tree(-10 + i * 1.4 + rnd(), -2.2 - rnd() * 6.5, { pine: true, leaf: i % 2 ? 0x1c5a58 : 0x174a50, h: 2.2 + rnd() * 1.2 });
for (let i = 0; i < 24; i++) k.tree(62 + i * 2.2 + rnd(), -5 - rnd() * 5, { pine: true, leaf: i % 2 ? 0x1c5a58 : 0x174a50, h: 2.4 + rnd() * 1.4 });
k.plane(scene, 0x4a5f9c, 40, 1.5, 4, 0.012, -2.8, true);
for (let x = -14; x < 22; x += 1.4) k.plane(scene, 0xcfdcf5, 0.5, 0.06, x, 0.02, -2.8, true);

// ---- esferas de luz: chicas, nítidas, cambian de color ----
const ORB = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.068, 22, 16), BASIC(0xffffff)); m.visible = false; scene.add(m); return m; });
const OFF = [[0.4, 0.05, 0.6], [-1.1, 0.3, 0.5], [1.4, 0.15, 0.4], [-0.3, 0.5, 0.2]];
const PAL = [0xffffff, 0xffe14a, 0xff6a3d, 0x8dff7a, 0xffffff].map(h => new THREE.Color(h));
const orbCol = new THREE.Color();
const smooth = x => x * x * (3 - 2 * x);
function orbColor(t, i, out) { const u = (((t * 0.24 + i * 0.27) % 1) + 1) % 1 * 4, a = Math.floor(u); return out.lerpColors(PAL[a], PAL[a + 1], smooth(u - a)); }
const orbP = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
function orbs(t, cx, cy, cz, n, kk = 1) {
  ORB.forEach((m, i) => {
    m.visible = i < n && kk > 0.02; if (!m.visible) return;
    const o = OFF[i];
    m.position.set(cx + o[0] + 0.7 * Math.sin(0.8 * t + i * 1.9), cy + o[1] + 0.2 * Math.sin(0.9 * t + i * 1.3), cz + o[2] + 0.15 * Math.cos(0.4 * t + i));
    m.scale.setScalar(kk); m.material.color.copy(orbColor(t, i, orbCol)); orbP[i].copy(m.position);
  });
}

// =====================================================================================
// CAMPAMENTO (x = 12): carpa, fogata, cámara en trípode
// =====================================================================================
{ const tent = k.poly(scene, [[-1.15, 0], [1.15, 0], [0, 1.35]], 0xe0902a, 0.06); tent.position.set(CP - 2.1, 0, -0.9);
  k.poly(tent, [[-0.28, 0], [0.28, 0], [0.18, 0.75], [-0.18, 0.75]], 0x5a3410, 0.04).position.z = 0.02;
  k.stroke(tent, [[0, 1.35], [0, 0]], 0.04, false, 0.02);
  const sn = k.poly(scene, [[-0.4, 1.12], [0.4, 1.12], [0, 1.37]], 0xdbe6ff, 0.03); sn.position.set(CP - 2.1, 0, -0.88); }
function tripod(x, z, scale = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); scene.add(g);
  for (const [dx, dz] of [[-0.35, 0.2], [0.35, 0.2], [0, -0.35]]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.25, 8), flat(0x2b2f3a)), 0.008); l.position.set(dx * 0.5, 0.62, dz * 0.5); l.rotation.set(dz * 0.45, 0, -dx * 0.45); g.add(l); }
  const cam = new THREE.Group(); cam.position.y = 1.28; cam.rotation.x = -0.55; g.add(cam);
  block(cam, 0x23262d, -0.14, 0.14, -0.1, 0.1, 0.2, -0.2, 0.012);
  const lens = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.22, 12), flat(0x15171c)), 0.01); lens.rotation.x = PI / 2; lens.position.z = 0.3; cam.add(lens);
  return g;
}
tripod(CP + 1.05, 0.1); tripod(ST - 1.7, 0.5);
const fire = new THREE.Group(); fire.position.set(CP + 0.6, 0, 1.5); scene.add(fire);
{ block(fire, 0x5a3410, -0.3, 0.3, 0, 0.1, 0.1, -0.1, 0.012); block(fire, 0x4a2a0c, -0.12, 0.12, 0, 0.1, 0.3, -0.3, 0.012);
  fire.userData.fl = [[0, 0.28, 0xe8502a], [-0.12, 0.2, 0xf08a2a], [0.12, 0.2, 0xffd23a]].map(([dx, h, col]) => { const f = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1, h * 1.4, 8), flat(col)), 0.01); f.position.set(dx, 0.1 + h * 0.7, 0); fire.add(f); return f; }); }

// =====================================================================================
// CASA de un vecino (x = 40)
// =====================================================================================
surface(scene, tex.planks({ base: '#6a4428', line: '#3d2512', n: 9, seed: 3 }, 22, 3), 44, 12, CA, 6, -2.3);
surface(scene, tex.planks({ base: '#8a5c35', line: '#4f3219', n: 8, seed: 9 }, 10, 7), 44, 30, CA, 0.004, 0, true);
block(scene, 0x2f1c0c, CA - 22, CA + 22, 0, 0.8, -2.2, -2.35, 0.012);
// ventana con la noche y la esfera afuera
const WIN = [CA + 0.3, 2.4];
block(scene, 0xe8e0d0, WIN[0] - 0.85, WIN[0] + 0.85, WIN[1] - 0.95, WIN[1] + 0.95, -2.1, -2.2, 0.025);
picture(scene, 1.5, 1.7, WIN[0], WIN[1], -2.09, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#07123a'); gr.addColorStop(1, '#2a4c9e'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { g.fillRect((i * 97) % W, (i * 53) % (H * 0.7), 3, 3); }
  g.fillStyle = '#112058'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.7); g.lineTo(W * 0.3, H * 0.5); g.lineTo(W * 0.6, H * 0.72); g.lineTo(W * 0.85, H * 0.55); g.lineTo(W, H * 0.7); g.lineTo(W, H); g.fill();
  g.fillStyle = '#8fa9e0'; g.fillRect(0, H * 0.88, W, H * 0.12);
  g.fillStyle = '#e8e0d0'; g.fillRect(W / 2 - 4, 0, 8, H); g.fillRect(0, H / 2 - 4, W, 8);
}, 256);
{ const cur = (s) => { const m = k.poly(scene, [[0, 0], [0.42, 0], [0.5, -1.7], [0, -1.7]].map(([x, y]) => [x * s, y]), 0xb5404f, 0.04); m.position.set(WIN[0] + s * 0.78, WIN[1] + 0.95, -2.07); };
  cur(1); cur(-1); }
const winOrb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), BASIC(0xffffff)); scene.add(winOrb);
// calendario con 20 marcas (una semana)
picture(scene, 1.5, 1.2, CA + 2.1, 2.3, -2.12, (g, W, H) => {
  g.fillStyle = '#f6f2e4'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8443a'; g.fillRect(0, 0, W, H * 0.2);
  g.fillStyle = '#fff'; g.font = '800 26px Montserrat'; g.textAlign = 'center'; g.fillText('SEMANA', W / 2, H * 0.14);
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'], cnt = [3, 3, 3, 3, 3, 3, 2];
  for (let i = 0; i < 7; i++) { const x = 18 + i * (W - 36) / 7, w = (W - 36) / 7 - 4; g.strokeStyle = '#15171c'; g.lineWidth = 3; g.strokeRect(x, H * 0.25, w, H * 0.68);
    g.fillStyle = '#15171c'; g.font = '800 22px Montserrat'; g.fillText(days[i], x + w / 2, H * 0.25 + 24);
    g.fillStyle = '#d63c3c'; for (let j = 0; j < cnt[i]; j++) { g.beginPath(); g.arc(x + w / 2, H * 0.25 + 54 + j * 36, 11, 0, 7); g.fill(); } }
  g.strokeStyle = '#15171c'; g.lineWidth = 8; g.strokeRect(0, 0, W, H);
}, 256);
{ const sh = (x0, x1, y) => block(scene, 0x4a2f18, CA + x0, CA + x1, y, y + 0.07, -1.7, -2.15, 0.012); sh(-4.4, -2.6, 1.9); sh(-4.4, -2.6, 2.7);   // estante con libros
  [0x3b82c4, 0xc8443a, 0xe0a030, 0x3f8a7a, 0x8a6bbf].forEach((col, i) => { block(scene, col, CA - 4.3 + i * 0.32, CA - 4.07 + i * 0.32, 1.97, 2.5, -1.85, -2.1, 0.012); block(scene, col, CA - 4.2 + i * 0.3, CA - 3.98 + i * 0.3, 2.77, 3.2, -1.85, -2.1, 0.012); });
  block(scene, 0x5a3a22, CA + 1.6, CA + 3.2, 0, 0.72, -0.8, -1.5, 0.02); block(scene, 0x7a4b2a, CA + 1.5, CA + 3.3, 0.72, 0.8, -0.7, -1.6, 0.02);   // mesa con lámpara
  const lp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.34, 12), flat(0xffe9a3)), 0.012); lp.position.set(CA + 2.5, 0.98, -1.15); scene.add(lp);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.9, 36), new THREE.MeshLambertMaterial({ color: 0x9a3f4f })); rug.rotation.x = -PI / 2; rug.scale.y = 0.45; rug.position.set(CA + 0.4, 0.008, 0.1); scene.add(rug);
  picture(scene, 0.7, 0.7, CA - 1.6, 2.5, -2.12, (g, W, H) => { g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 8, 0, 7); g.fill(); g.strokeStyle = '#15171c'; g.lineWidth = 10; g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(W / 2, 40); g.moveTo(W / 2, H / 2); g.lineTo(W / 2 + 50, H / 2 + 20); g.stroke(); }); }

// =====================================================================================
// ESTACIÓN (x = 80): contenedor azul, mástil con cámaras
// =====================================================================================
const box = new THREE.Group(); box.position.set(ST + 7.4, 0, 0); scene.add(box);
{ block(box, 0x2f6fcf, -1.6, 1.6, 0, 2.5, -0.8, -2.5, 0.03);
  for (let i = -5; i <= 5; i++) k.plane(box, 0x1f4f9f, 0.06, 2.3, i * 0.28, 1.25, -0.79);
  block(box, 0x1b3f80, 0.5, 1.45, 0.1, 2.1, -0.77, -0.82, 0.02); k.plane(box, 0xffd36a, 0.4, 0.34, -1.1, 1.5, -0.78); k.stroke(box, [[-1.3, 1.33], [-0.9, 1.33], [-0.9, 1.67], [-1.3, 1.67]], 0.04, true, -0.77);
  const sg = k.sign('BLUE BOX', 1.5, 0.34, { bg: '#ffd23a' }); sg.position.set(-0.35, 2.15, -0.76); box.add(sg);
  block(box, 0x23262d, -1.65, 1.65, 2.5, 2.58, -0.75, -2.55, 0.02);
  const sn = block(box, 0xdbe6ff, -1.6, 1.6, 2.58, 2.7, -0.8, -2.5, 0.02); }
const mast = new THREE.Group(); mast.position.set(ST + 0.6, 0, -0.7); scene.add(mast);
const mastBlink = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), BASIC(0xff3a3a));
{ block(mast, 0x8a929c, -0.07, 0.07, 0, 5.6, 0.07, -0.07, 0.015);
  for (const y of [1.0, 2.0, 3.0, 4.0, 5.0]) { k.stroke(mast, [[-0.28, y - 0.5], [0.28, y]], 0.025, false, 0.0); k.stroke(mast, [[0.28, y - 0.5], [-0.28, y]], 0.025, false, 0.0); }
  for (const [y, dx] of [[2.3, 0.45], [3.5, -0.45]]) { block(mast, 0xf4f1e8, dx - 0.22, dx + 0.22, y, y + 0.3, 0.3, -0.1, 0.015); const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.2, 12), flat(0x15171c)), 0.01); l.rotation.x = PI / 2 - 0.5; l.position.set(dx, y + 0.15, 0.4); mast.add(l); }
  const dish = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.2, 18, 1, true), flat(0xdfe3ea, { side: THREE.DoubleSide })), 0.015); dish.rotation.x = -PI / 2 + 0.25; dish.position.set(0, 4.6, 0.25); mast.add(dish);
  mastBlink.position.y = 5.65; mast.add(mastBlink); }

// =====================================================================================
// LABORATORIO (x = 120): pantallas de pared, escritorio, pizarra
// =====================================================================================
surface(scene, tex.bricks({ base: '#4f6f8c', mortar: '#3a566f', rows: 8, cols: 3 }, 12, 3), 44, 12, LB, 6, -1.85);
surface(scene, tex.tiles({ base: '#8c98a8', line: '#6b7787', n: 4 }, 14, 10), 44, 30, LB, 0.004, 0, true);
block(scene, 0x24313f, LB - 22, LB + 22, 0, 0.35, -1.78, -1.9, 0.012);
block(scene, 0x8f6a3c, LB - 0.3, LB + 3.4, 0.7, 0.78, -0.4, -1.5, 0.02);
for (const x of [-0.2, 3.3]) block(scene, 0x4a3222, LB + x - 0.05, LB + x + 0.05, 0, 0.7, -0.5, -1.4, 0.012);
function screenFrame(cx, w, h) { block(scene, 0x1b1f2a, cx - w / 2 - 0.07, cx + w / 2 + 0.07, 2.55 - h / 2 - 0.07, 2.55 + h / 2 + 0.07, -1.7, -1.8, 0.02); }
const S1X = LB - 0.7, S2X = LB + 0.75;
screenFrame(S1X, 1.3, 0.9); screenFrame(S2X, 1.3, 0.9);
k.plane(scene, 0x06121e, 1.3, 0.9, S1X, 2.55, -1.68);
const bars = Array.from({ length: 24 }, (_, i) => { const g = new THREE.PlaneGeometry(0.036, 1); g.translate(0, 0.5, 0); const m = new THREE.Mesh(g, BASIC(0x4af0a0)); m.position.set(S1X - 0.58 + i * 0.05, 2.15, -1.66); scene.add(m); return m; });
k.plane(scene, 0x2f6f5a, 1.2, 0.02, S1X, 2.15, -1.665);
picture(scene, 1.3, 0.9, S2X, 2.55, -1.68, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#050b28'); gr.addColorStop(1, '#274a9a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect((i * 83) % W, (i * 47) % (H * 0.6), 2, 2);
  g.fillStyle = '#10205a'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.72); g.lineTo(W * 0.25, H * 0.52); g.lineTo(W * 0.5, H * 0.74); g.lineTo(W * 0.8, H * 0.58); g.lineTo(W, H * 0.74); g.lineTo(W, H); g.fill();
  g.fillStyle = '#ffd36a'; for (const [x, y] of [[0.2, 0.84], [0.45, 0.88], [0.7, 0.82]]) g.fillRect(W * x, H * y, 8, 7);
  g.fillStyle = '#fff'; g.font = '800 16px Montserrat'; g.fillText('CAM 1', 12, 22);
}, 256);
const feedOrb = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), BASIC(0xffffff)); feedOrb.position.z = -1.66; scene.add(feedOrb);
const rec = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), BASIC(0xff3a3a)); rec.position.set(S2X + 0.55, 2.95, -1.66); scene.add(rec);
for (const [x, w] of [[S1X, 0.55], [S2X, 0.55]]) { block(scene, 0x2b2f3a, x - w / 2, x + w / 2, 0.78, 0.82, -0.8, -1.1, 0.01); }
{ const mug = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.12, 10), flat(0xf4f1e8)), 0.008); mug.position.set(LB + 2.2, 0.84, -0.9); scene.add(mug); }
// pizarra con dos hipótesis
const BDX = LB + 3.45, BDY = 2.15;
block(scene, 0xcfd6de, BDX - 1.05, BDX + 1.05, BDY - 0.8, BDY + 0.8, -1.7, -1.8, 0.025);
function boardPic(paint) { const p = picture(scene, 1.9, 1.5, BDX, BDY, -1.68, paint, 384); p.visible = false; return p; }
const boardA = boardPic((g, W, H) => {
  g.fillStyle = '#f6f6ee'; g.fillRect(0, 0, W, H); g.fillStyle = '#15171c'; g.font = '800 30px Montserrat'; g.textAlign = 'center'; 
  g.fillStyle = '#8a6a4a'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.82); g.lineTo(W * 0.3, H * 0.66); g.lineTo(W * 0.55, H * 0.8); g.lineTo(W * 0.8, H * 0.68); g.lineTo(W, H * 0.82); g.lineTo(W, H); g.fill();
  const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(5);
  for (let i = 0; i < 70; i++) { g.fillStyle = i % 3 ? '#8c93a0' : '#d9a441'; const x = W * 0.2 + r() * W * 0.6, y = H * 0.78 - r() * H * 0.45; g.beginPath(); g.arc(x, y, 3 + r() * 4, 0, 7); g.fill(); }
  g.fillStyle = '#ffd23a'; g.strokeStyle = '#15171c'; g.lineWidth = 5; g.beginPath(); g.arc(W / 2, H * 0.3, 26, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#15171c'; g.font = '800 26px Montserrat'; g.fillText('POLVO CON METALES', W / 2, H - 14);
  g.strokeStyle = '#c8443a'; g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.85, H * 0.55); g.lineTo(W * 0.85, H * 0.32); g.moveTo(W * 0.85, H * 0.32); g.lineTo(W * 0.8, H * 0.38); g.moveTo(W * 0.85, H * 0.32); g.lineTo(W * 0.9, H * 0.38); g.stroke();
});
const boardB = boardPic((g, W, H) => {
  g.fillStyle = '#f6f6ee'; g.fillRect(0, 0, W, H); g.fillStyle = '#15171c'; g.font = '800 30px Montserrat'; g.textAlign = 'center'; 
  g.fillStyle = '#7c828c'; g.beginPath(); g.moveTo(W * 0.05, H); g.lineTo(W * 0.1, H * 0.7); g.lineTo(W * 0.35, H * 0.62); g.lineTo(W * 0.5, H * 0.72); g.lineTo(W * 0.55, H); g.fill();
  g.fillStyle = '#ffd23a'; g.strokeStyle = '#15171c'; g.lineWidth = 4; g.beginPath(); g.arc(W * 0.3, H * 0.82, 26, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#15171c'; for (let a = 0; a < 3; a++) { g.beginPath(); g.moveTo(W * 0.3, H * 0.82); g.arc(W * 0.3, H * 0.82, 21, a * 2.094 - 0.5, a * 2.094 + 0.5); g.closePath(); g.fill(); }
  g.strokeStyle = '#8a6bbf'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(W * 0.42 + i * 16, H * 0.7); g.lineTo(W * 0.52 + i * 16, H * 0.45); g.stroke(); }
  g.fillStyle = '#b48cf0'; g.strokeStyle = '#15171c'; g.lineWidth = 5; g.beginPath(); g.arc(W * 0.72, H * 0.38, 40, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#15171c'; g.font = '800 26px Montserrat'; g.fillText('PLASMA', W * 0.72, H * 0.38 + 9); g.font = '800 22px Montserrat'; g.fillText('RADIACTIVIDAD', W * 0.3, H - 8);
});
for (const [x, w] of [[-0.6, 0.5]]) block(scene, 0xe0a030, BDX - 0.5, BDX + 0.5, BDY - 0.88, BDY - 0.8, -1.5, -1.8, 0.01);

// auto y avión (para las luces que sí se explican)
const car = new THREE.Group(); scene.add(car);
{ block(car, 0xc0392b, -0.95, 0.95, 0.25, 0.68, 0.3, -0.3); block(car, 0xb03226, -0.5, 0.5, 0.68, 1.02, 0.28, -0.28); k.plane(car, 0xcfeaf7, 0.34, 0.26, -0.25, 0.85, 0.285); k.plane(car, 0xcfeaf7, 0.34, 0.26, 0.2, 0.85, 0.285);
  k.wheel(car, -0.55, 0.25, 0.31, 0.22); k.wheel(car, 0.55, 0.25, 0.31, 0.22);
  const hl = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14), BASIC(0xfff2a8)); hl.position.set(0.96, 0.5, 0.3); hl.rotation.y = PI / 2; car.add(hl);
  const tl = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), BASIC(0xff3a3a)); tl.position.set(-0.96, 0.5, 0.3); tl.rotation.y = -PI / 2; car.add(tl);
  const hl2 = new THREE.Mesh(new THREE.CircleGeometry(0.08, 14), BASIC(0xfff2a8)); hl2.position.set(0.94, 0.5, 0.31); car.add(hl2); }
const plane = new THREE.Group(); scene.add(plane);
const planeLight = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), BASIC(0xff3a3a));
{ plane.add(k.poly(plane, [[-1.1, 0], [-0.9, 0.14], [0.8, 0.16], [1.25, 0.04], [1.1, -0.06], [-0.8, -0.12]], 0xdfe6f2, 0.04));
  k.poly(plane, [[-1.05, 0.05], [-0.8, 0.62], [-0.58, 0.62], [-0.7, 0.1]], 0xc8d2e4, 0.04).position.z = 0.01;
  k.poly(plane, [[-0.15, 0.02], [0.35, 0.02], [-0.1, -0.5], [-0.36, -0.5]], 0xb8c4da, 0.04).position.z = 0.02;
  for (let i = 0; i < 6; i++) k.plane(plane, 0x1e2a4a, 0.07, 0.06, -0.5 + i * 0.22, 0.08, 0.03);
  planeLight.position.set(-0.2, 0.0, 0.05); plane.add(planeLight); }

// ---------------- personajes ----------------
const N1 = mk({ shirt: 0xc0392b, hair: 0x6b4a2a, mustache: true, detail: ['collar', 'buttons'] });
const N2 = mk({ shirt: 0x2f6b9a, hair: 0x23262d, detail: ['collar', 'buttons', 'stripes'] });
const N3 = mk({ shirt: 0x3f8f6b, hair: 0xe0b050, detail: ['collar', 'buttons'] });
const SC1 = mk({ shirt: 0xe0802a, hair: 0x9aa0a8, detail: ['collar', 'badge', 'belt'], trim: 0xf4f1e8 });
const SC2 = mk({ shirt: 0x2f8f8a, hair: 0x15171c, detail: ['collar', 'badge', 'belt'], trim: 0xf4f1e8 });
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const heads = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
const notebook = new THREE.Group(); scene.add(notebook); block(notebook, 0xf4f1e8, -0.12, 0.12, -0.08, 0.08, 0.02, -0.02, 0.008);
const binos = new THREE.Group(); scene.add(binos); block(binos, 0x23262d, -0.2, 0.2, -0.04, 0.04, 0.03, -0.03, 0.008);
const lk = (o) => V(o.x, o.y, 2.2);
const up = (x, side = 1, y = 1.95) => V(x + 0.38 * side, y + 0.05 * Math.sin(frameT * 5 + side), 0.45);
let frameT = 0;

// ---------------- cuadro ----------------
function frame(t) {
  frameT = t;
  [N1, N2, N3, SC1, SC2].forEach(x => { x.root.visible = false; });
  qM.concat(bang).forEach(m => { m.visible = false; });
  const A = inS(t, 'A') || inS(t, 'C') || inS(t, 'B');
  // nieve
  const snowOn = !inS(t, 'casa') && !inS(t, 'lab');
  const sx = inS(t, 'camp') ? CP + 0.8 : (inS(t, 'est1') || inS(t, 'est2')) ? ST + 4 : 0.2;
  flakes.forEach(m => { const d = m.userData; m.visible = snowOn; m.position.set(sx + d.x + 0.3 * Math.sin(t * 0.8 + d.ph), ((d.y0 - t * d.sp) % 7 + 7) % 7, d.z); });
  // vida de fondo
  fire.userData.fl.forEach((f, i) => { f.scale.set(1 + 0.15 * Math.sin(t * 13 + i * 2), 0.8 + 0.3 * Math.sin(t * 11 + i), 1); });
  mastBlink.visible = Math.sin(t * 5) > 0;
  const bx = prog(t, T.instalan + 0.05, T.instalan + 0.4), mx = prog(t, T.instalan + 0.45, T.instalan + 0.9);
  box.visible = (inS(t, 'est1') && t >= T.instalan - 0.05) || inS(t, 'est2'); box.scale.setScalar(Math.max(t >= c[9] ? 1 : back(bx), 0.001));
  mast.visible = box.visible; mast.scale.setScalar(Math.max(t >= c[9] ? 1 : back(mx), 0.001));

  // ======== VALLE (apertura, cierre y las luces que sí se explican) ========
  if (A) {
    const phase = inS(t, 'A') ? 'A' : inS(t, 'B') ? 'B' : 'C';
    const kk = phase === 'C' ? popIn(t, c[10] + 1.6, END + 9) : phase === 'B' ? popIn(t, T.pero9 - 0.1, c[9] - 0.05) : 1;
    orbs(t, 0.2, 1.95, 0, phase === 'B' ? 2 : 4, phase === 'A' ? 1 : kk);
    const mood = phase === 'A' ? moodAt(t, [[0, 'surprised'], [T.color, 'worried'], [T.hora - 0.2, 'surprised']])
      : phase === 'B' ? moodAt(t, [[0, 'neutral'], [T.pero9, 'worried']]) : moodAt(t, [[0, 'worried'], [T.flotar - 0.2, 'surprised']]);
    if (phase === 'B') {
      const px = lerp(-4.4, 6, lin(t, S.B[0] + 0.05, S.B[0] + 2.4)), cx = lerp(-1.5, 6.5, lin(t, T.faros - 0.15, T.faros + 1.35));
      plane.visible = t < S.B[0] + 3.2; plane.position.set(px, 4.6, -6); planeLight.visible = Math.sin(t * 7) > 0;
      car.visible = t >= T.faros - 0.4; car.position.set(cx, 0.0, -1.4); car.children.forEach(ch => { if (ch.userData) { } });
      show(N1, { x: 2.2, z: 0.4, face: -0.4, look: lk(t < T.faros ? plane.position : car.position), handR: up(2.2, 1), wR: t < T.faros ? 1 : 0, handL: talk(t, 2.2, 0.4, -1, 1), wL: t < T.faros ? 0 : 0.8, ...mood }, t, 1);
      show(N2, { x: 0.4, z: 0.3, face: 0.4, look: lk(t < T.faros ? plane.position : car.position), handL: up(0.4, -1), wL: 1, y: hop(t, T.faros, 0.12), ...mood }, t, 2);
      N1.head.getWorldPosition(heads[0]); N2.head.getWorldPosition(heads[1]);
      G(qM[0], heads[0], 0.0, 0.52, popIn(t, T.pero9 + 0.1, c[9] - 0.05) * 0.8, 0.1 * Math.sin(t * 6));
      G(qM[1], heads[1], 0.0, 0.52, popIn(t, T.pero9 + 0.3, c[9] - 0.05) * 0.8, 0.1 * Math.sin(t * 6 + 1));
    } else {
      plane.visible = false; car.visible = false;
      const tired = phase === 'A' ? win(t, T.hora - 1.2, S.A[1], 0.3) : 0;
      show(N1, { x: -0.9, z: 0.35, face: 0.4, look: lk(orbP[1]), handR: up(-0.9, 1), wR: 1 - 0.7 * tired, ...mood, y: hop(t, T.mueven, 0.1) }, t, 1);
      show(N2, { x: 0.0, z: 0.0, face: -0.12, look: lk(orbP[0]), handL: up(0.0, -1), wL: 1 - 0.8 * tired, handR: V(0.2, 1.4, 0.5), wR: tired * 0.9, ...mood, tilt: 0.12 * tired }, t, 2);
      show(N3, { x: 0.9, z: 0.4, face: -0.4, look: lk(orbP[2]), handL: up(0.9, -1), wL: 1 - 0.7 * tired, ...mood, y: hop(t, T.flotan, 0.1) }, t, 3);
      N2.head.getWorldPosition(heads[1]); N3.head.getWorldPosition(heads[2]);
      if (phase === 'A') G(bang[0], heads[2], 0.25, 0.52, popIn(t, 0.3, T.nadie + 0.3) * 0.7, 0.1 * Math.sin(t * 7));
      if (phase === 'A') G(qM[0], heads[1], 0, 0.52, popIn(t, T.nadie, c[1] - 0.1) * 0.8, 0.1 * Math.sin(t * 6));
      if (phase === 'C') { G(qM[0], heads[1], 0, 0.52, popIn(t, T.nadie3 - 0.05, END + 9) * 0.8, 0.1 * Math.sin(t * 6)); G(qM[1], heads[2], 0.2, 0.5, popIn(t, T.nadie3 + 0.25, END + 9) * 0.7, 0.1 * Math.sin(t * 6 + 1)); }
    }
  } else { plane.visible = false; car.visible = false; }

  // ======== CASA ========
  winOrb.visible = inS(t, 'casa');
  if (inS(t, 'casa')) {
    ORB.forEach(m => { m.visible = false; });
    winOrb.position.set(WIN[0] - 0.25 + 0.3 * Math.sin(t * 0.9) + 0.2 * Math.sin(t * 2.3), WIN[1] + 0.1 + 0.18 * Math.sin(t * 1.4), -2.07);
    winOrb.material.color.copy(orbColor(t, 0, orbCol));
    const pointC = win(t, T.veinte - 0.2, c[3] - 2.2, 0.2);
    show(N1, { x: CA - 0.1, z: 0.1, face: 0.55, look: V(winOrb.position.x, winOrb.position.y, 0.5), handR: V(CA + 0.25, 2.0, 0.4), wR: 1, ...moodAt(t, [[S.casa[0], 'surprised'], [T.veinte, 'happy']]), y: hop(t, S.casa[0] + 0.3, 0.1) }, t, 1);
    show(N2, { x: CA + 1.7, z: 0.2, face: -0.5, look: pointC > 0.3 ? V(CA + 2.0, 2.3, 1.4) : V(winOrb.position.x, winOrb.position.y, 0.5), handL: talk(t, CA + 1.7, 0.2, -1, 2), wL: 0.8 * (1 - pointC), handR: V(CA + 2.0, 2.0, 0.3), wR: pointC, ...moodAt(t, [[S.casa[0], 'surprised'], [T.veinte, 'neutral'], [T.turistas - 0.6, 'happy']]), y: hop(t, T.veinte, 0.1) }, t, 2);
    N1.head.getWorldPosition(heads[0]);
    G(bang[0], heads[0], 0.2, 0.5, popIn(t, S.casa[0] + 0.1, T.veinte - 0.3) * 0.7, 0.1 * Math.sin(t * 7));
  }
  // ======== CAMPAMENTO ========
  if (inS(t, 'camp')) {
    orbs(t, CP + 0.8, 2.2, 0, 3, back(lin(t, S.camp[0], S.camp[0] + 0.4)));
    const eye = win(t, T.turistas + 0.6, c[3], 0.3);
    show(N2, { x: CP + 0.2, z: 0.45, face: 0.4, look: lk(orbP[0]), handR: up(CP + 0.2, 1), wR: 1, ...moodAt(t, [[0, 'happy'], [T.turistas + 0.5, 'surprised']]) }, t, 2);
    show(N3, { x: CP + 1.9, z: 0.5, face: -0.4, look: lk(orbP[1]), handL: up(CP + 1.9, -1), wL: 1, ...moodAt(t, [[0, 'happy'], [T.turistas + 0.7, 'surprised']]), y: hop(t, T.turistas, 0.12) }, t, 3);
  }
  // ======== ESTACIÓN ========
  if (inS(t, 'est1') || inS(t, 'est2')) {
    const e2 = inS(t, 'est2');
    orbs(t, ST + 3.4, 2.6, -0.3, 3, back(lin(t, e2 ? S.est2[0] + 0.4 : S.est1[0], (e2 ? S.est2[0] + 0.4 : S.est1[0]) + 0.4)));
    if (!e2) {
      const mv = prog(t, T.instalan + 0.2, T.instalan + 1.2), toMast = ST + 1.7, atBox = prog(t, T.camaras + 0.9, T.detector + 0.4);
      const s1x = lerp(lerp(lerp(ST + 3.5, toMast, mv), ST + 4.0, atBox), ST + 4.9, prog(t, T.detector + 0.7, T.conten));
      const walkS1 = Math.max(win(t, T.instalan + 0.15, T.instalan + 1.25, 0.15), win(t, T.camaras + 0.85, T.detector + 0.45, 0.15), win(t, T.detector + 0.65, T.conten + 0.05, 0.15));
      show(SC1, { x: s1x, z: 0.5, face: lerp(0.35, 0.2, mv), look: t < T.instalan ? lk(orbP[0]) : V(ST + 0.9, 3.3, 3), phase: s1x * 1.3, walk: walkS1 * 0.9, stride: 0.45, handR: t < T.instalan ? V(s1x - 0.05, 1.47, 0.55) : V(ST + 1.2 + (s1x - ST - 1.9) * 0.2, 2.2, 0.35), wR: 1,
        handL: t < T.instalan ? V(s1x + 0.15, 1.47, 0.55) : undefined, wL: t < T.instalan ? 1 : 0, ...moodAt(t, [[S.est1[0], 'neutral'], [T.paran, 'effort'], [T.instalan, 'happy'], [T.camaras, 'surprised']]) }, t, 4);
      binos.visible = t < T.instalan; if (binos.visible) { binos.position.set(s1x + 0.05, 1.5, 0.62); }
      notebook.visible = t < T.instalan + 1.6;
      const s2x = lerp(ST + 4.5, ST + 5.7, prog(t, T.detector + 0.7, T.conten));
      show(SC2, { x: s2x, z: 0.4, face: -0.4, phase: s2x * 1.3, walk: win(t, T.detector + 0.65, T.conten + 0.05, 0.15) * 0.9, stride: 0.45, look: t < T.instalan ? V(ST + 4.2, 0.9, 1.8) : V(ST + 4.3, 1.5, 3), handL: t < T.instalan ? V(ST + 4.25, 1.05, 0.55) : V(ST + 5.5, 1.8, 0.3), wL: t < T.conten ? 1 : 0.4,
        handR: t < T.instalan ? V(ST + 4.65 + 0.05 * Math.sin(t * 14), 1.05, 0.55) : talk(t, s2x, 0.4, 1, 2), wR: t < T.instalan ? 1 : 0.7, ...moodAt(t, [[S.est1[0], 'neutral'], [T.instalan, 'surprised'], [T.detector, 'happy']]), y: hop(t, T.conten, 0.14) }, t, 5);
      if (notebook.visible) notebook.position.set(ST + 4.25, 1.08, 0.6);
      SC1.head.getWorldPosition(heads[0]);
    } else {
      notebook.visible = false; binos.visible = false;
      const aim = win(t, T.teoria - 0.3, c[10], 0.3);
      show(SC1, { x: ST + 3.6, z: 0.5, face: 0.4, look: lk(orbP[0]), handR: V(ST + 4.0, 1.95, 0.5), wR: aim, handL: talk(t, ST + 3.6, 0.5, -1, 1), wL: 0.8 * (1 - aim), ...moodAt(t, [[S.est2[0], 'neutral'], [T.anio, 'worried'], [T.teoria, 'effort']]) }, t, 4);
      show(SC2, { x: ST + 4.5, z: 0.4, face: -0.4, look: lk(orbP[2]), handL: talk(t, ST + 4.5, 0.4, -1, 2), wL: 0.8, handR: V(ST + 4.9, 1.2, 0.45), wR: 0.6, ...moodAt(t, [[S.est2[0], 'neutral'], [T.anio, 'worried'], [T.teoria, 'neutral']]) }, t, 5);
      SC1.head.getWorldPosition(heads[0]);
    }
    if (!e2) G(bang[0], heads[0], 0.25, 0.5, popIn(t, T.paran - 0.8, T.paran) * 0.0, 0);
  } else { notebook.visible = false; binos.visible = false; }

  // ======== LABORATORIO ========
  if (inS(t, 'lab')) {
    const board = t >= c[7] - 0.4;                                   // desde la pizarra de las hipótesis
    boardA.visible = board && t < T.otra - 0.05; boardB.visible = t >= T.otra - 0.05;
    const spike = win(t, T.magn - 0.4, T.reales + 0.3, 0.4) + 0.25 * win(t, S.lab[0], T.magn, 0.5);
    bars.forEach((b, i) => { const h = 0.05 + 0.04 * Math.abs(Math.sin(i * 0.9 + t * 3)) + spike * (0.15 + 0.5 * Math.abs(Math.sin(i * 0.55 + t * 6.5))) * (0.6 + 0.4 * Math.sin(i * 0.3 + t)); b.scale.y = Math.min(h, 0.68); b.material.color.setHex(h > 0.45 ? 0xff6a3d : h > 0.22 ? 0xffe14a : 0x4af0a0); });
    const fa = (t * 0.6) % 6.283; feedOrb.position.set(S2X - 0.1 + 0.3 * Math.sin(t * 0.8) + 0.15 * Math.sin(t * 2.1), 2.75 + 0.1 * Math.sin(t * 1.3), -1.66); feedOrb.material.color.copy(orbColor(t, 0, orbCol));
    feedOrb.visible = true; rec.visible = Math.sin(t * 4) > 0;
    const gap = t >= T.pero7 - 0.2 ? 1 : 0;
    if (!board) {
      const shrug = win(t, T.pero7 - 0.1, c[7], 0.2);
      show(SC1, { x: S1X + 0.15, z: 0.45, face: 0.4, look: V(S1X, 2.55, -1.2), handR: V(S1X + 0.55, 1.5, 0.45), wR: win(t, T.regis, T.reales, 0.2) * 0.9, handL: shrug > 0.05 ? V(S1X - 0.6, 1.15, 0.35) : talk(t, S1X + 0.15, 0.45, -1, 1), wL: shrug > 0.05 ? shrug : 0.6,
        ...moodAt(t, [[S.lab[0], 'neutral'], [T.magn - 0.4, 'surprised'], [T.reales, 'happy'], [T.pero7, 'worried']]), y: hop(t, T.reales, 0.14) }, t, 4);
      show(SC2, { x: S2X - 0.15, z: 0.4, face: -0.4, look: t < T.regis ? V(S2X, 2.55, -1.2) : V(S2X + 0.2, 2.6, -1.2), handL: V(S2X - 0.45, 2.0, 0.35), wL: win(t, S.lab[0] + 0.5, T.regis + 0.6, 0.2), handR: shrug > 0.05 ? V(S2X + 0.75, 1.15, 0.35) : V(S2X + 0.45, 1.15, 0.45), wR: shrug > 0.05 ? shrug : 0.5,
        ...moodAt(t, [[S.lab[0], 'neutral'], [T.magn - 0.3, 'surprised'], [T.reales + 0.1, 'happy'], [T.pero7, 'worried']]), y: hop(t, T.reales + 0.05, 0.14) }, t, 5);
      SC1.head.getWorldPosition(heads[0]); SC2.head.getWorldPosition(heads[1]);
      G(qM[0], heads[0], 0, 0.52, popIn(t, T.pero7 + 0.2, c[7] - 0.05) * 0.8, 0.1 * Math.sin(t * 6)); G(qM[1], heads[1], 0, 0.52, popIn(t, T.pero7 + 0.4, c[7] - 0.05) * 0.8, 0.1 * Math.sin(t * 6 + 1));
      G(bang[0], heads[0], 0.2, 0.5, popIn(t, T.raro, T.magn) * 0.7, 0.1 * Math.sin(t * 7)); G(bang[1], heads[1], 0.2, 0.5, popIn(t, T.magn - 0.1, T.reales - 0.2) * 0.7, 0.1 * Math.sin(t * 7 + 1));
    } else {
      const pt1 = win(t, c[7], T.otra - 0.1, 0.2), pt2 = win(t, T.otra, c[8], 0.2);
      show(SC1, { x: BDX + 1.0, z: 0.45, face: -0.4, look: V(BDX, BDY, -1.2), handL: talk(t, BDX + 1.0, 0.45, -1, 1), wL: 0.7, ...moodAt(t, [[c[7], 'neutral'], [T.ioniza, 'surprised'], [T.otra, 'neutral'], [T.radiac, 'surprised']]) }, t, 4);
      show(SC2, { x: BDX - 0.95, z: 0.45, face: 0.4, look: t < T.ioniza ? V(BDX, BDY, -1.2) : V(BDX + 1.0, 1.5, 3), handR: V(BDX - 0.5 + 0.15 * Math.sin(t * 2), BDY - 0.1 + 0.15 * (pt2 ? 1 : 0), -0.2), wR: Math.max(pt1, pt2), handL: talk(t, BDX - 0.95, 0.45, -1, 2), wL: 0.5 * (1 - Math.max(pt1, pt2)),
        ...moodAt(t, [[c[7], 'neutral'], [T.otra, 'neutral'], [T.plasma, 'happy']]) }, t, 5);
    }
  } else { boardA.visible = false; boardB.visible = false; feedOrb.visible = false; rec.visible = false; }
}

// ---------------- cámara ----------------
const SX0 = 0.2;
k.shots([
  // VALLE: la imagen más fuerte desde el cuadro 0 (tres vecinos grandes, las luces arriba)
  { t: 0, pos: [0.0, 1.35, 7.2], look: [0.0, 1.75, 0] },
  { t: 1.35, pos: [-0.45, 1.4, 4.7], look: [-0.45, 1.6, 0] },
  { t: 2.5, pos: [0.6, 2.3, 9.2], look: [0.6, 2.4, 0] },
  { t: 3.35, pos: [1.1, 0.5, 4.4], look: [1.1, 2.0, 0] },
  { t: S.A[0] + 4.65, pos: [0.15, 1.9, 4.4], look: [0.2, 2.1, 0.4] },
  { t: T.color + 0.7, pos: [-0.45, 1.3, 4.9], look: [-0.45, 1.7, 0] },
  { t: 6.65, pos: [-0.95, 0.45, 4.4], look: [-0.7, 2.0, 0] },
  { t: T.mueven - 0.1, pos: [0.0, 1.45, 3.6], look: [0.0, 1.5, 0] },
  { t: T.hora - 0.4, pos: [0.48, 1.5, 4.4], look: [0.48, 1.5, 0] },
  // CASA
  { t: S.casa[0], pos: [CA + 0.9, 1.6, 8.6], look: [CA + 0.9, 1.7, 0], cut: true },
  { t: S.casa[0] + 1.1, pos: [CA + 0.15, 1.9, 5.0], look: [CA + 0.15, 2.1, -0.5] },
  { t: T.veinte - 0.2, pos: [CA + 2.0, 1.8, 5.0], look: [CA + 2.0, 2.05, -0.5] },
  // CAMPAMENTO
  { t: S.camp[0], pos: [CP + 1.05, 1.5, 7.2], look: [CP + 1.05, 1.4, 0], cut: true },
  { t: T.turistas + 0.7, pos: [CP + 0.6, 1.5, 4.6], look: [CP + 0.6, 1.6, 0] },
  // ESTACIÓN (1983)
  { t: S.est1[0], pos: [ST + 3.6, 1.5, 7.2], look: [ST + 3.6, 1.5, 0], cut: true },
  { t: S.est1[0] + 1.1, pos: [ST + 4.0, 1.5, 4.9], look: [ST + 4.0, 1.55, 0] },
  { t: S.est1[0] + 2.1, pos: [ST + 4.0, 0.5, 5.0], look: [ST + 4.0, 2.0, 0] },
  { t: T.hoy - 0.7, pos: [ST + 4.6, 2.2, 11.0], look: [ST + 4.6, 2.3, 0] },
  { t: c[4], pos: [ST + 5.2, 1.7, 10.0], look: [ST + 5.2, 2.0, 0] },
  { t: T.instalan + 0.55, pos: [ST + 1.2, 1.9, 5.8], look: [ST + 1.2, 2.1, -0.5] },
  { t: T.camaras - 0.1, pos: [ST + 1.2, 2.0, 4.8], look: [ST + 1.2, 2.3, -0.3] },
  { t: T.detector - 0.1, pos: [ST + 4.5, 1.5, 5.0], look: [ST + 4.5, 1.6, 0] },
  { t: T.conten - 0.2, pos: [ST + 6.0, 1.8, 9.6], look: [ST + 6.0, 1.6, 0] },
  // LABORATORIO
  { t: S.lab[0], pos: [LB + 0.05, 1.8, 7.8], look: [LB + 0.05, 2.0, 0], cut: true },
  { t: S.lab[0] + 1.1, pos: [S1X + 0.1, 2.0, 5.0], look: [S1X + 0.1, 2.0, 0] },
  { t: T.regis + 0.1, pos: [LB - 0.55, 1.5, 3.6], look: [LB - 0.55, 1.6, 0] },
  { t: T.magn - 0.4, pos: [S2X - 0.1, 2.0, 5.0], look: [S2X - 0.1, 2.0, 0] },
  { t: T.aparecen + 0.35, pos: [LB + 0.05, 1.9, 5.7], look: [LB + 0.05, 2.0, 0] },
  { t: c[6], pos: [LB + 0.05, 1.65, 5.5], look: [LB + 0.05, 1.7, 0] },
  { t: T.reales + 0.7, pos: [LB + 0.05, 2.0, 5.2], look: [LB + 0.05, 2.1, 0] },
  { t: T.medir - 0.1, pos: [LB + 0.6, 1.5, 3.7], look: [LB + 0.6, 1.6, 0] },
  { t: T.pero7 - 0.1, pos: [LB + 0.05, 1.6, 5.6], look: [LB + 0.05, 1.65, 0] },
  { t: c[7] - 0.9, pos: [LB - 0.55, 1.5, 3.6], look: [LB - 0.55, 1.6, 0] },
  { t: c[7] - 0.05, pos: [BDX, 1.95, 7.8], look: [BDX, 2.0, 0], glide: true },
  { t: T.polvo + 0.9, pos: [BDX, 2.05, 4.6], look: [BDX, 2.1, 0] },
  { t: T.ioniza - 0.2, pos: [BDX - 0.95, 1.5, 3.9], look: [BDX - 0.95, 1.6, 0] },
  { t: T.otra, pos: [BDX, 2.05, 5.0], look: [BDX, 2.1, 0] },
  { t: T.plasma + 0.5, pos: [BDX + 1.0, 1.5, 3.9], look: [BDX + 1.0, 1.6, 0] },
  { t: T.radiac + 0.6, pos: [BDX, 1.85, 7.8], look: [BDX, 1.95, 0] },
  // VALLE: aviones y autos
  { t: S.B[0], pos: [1.3, 1.5, 7.6], look: [1.3, 2.0, -1.0], cut: true },
  { t: T.aviones - 0.2, pos: [0.3, 1.3, 5.4], look: [0.3, 2.5, -0.5] },
  { t: T.faros - 0.2, pos: [2.0, 1.4, 5.2], look: [2.0, 1.2, -1.0] },
  { t: T.pero9, pos: [0.1, 1.7, 4.8], look: [0.1, 2.1, 0] },
  { t: T.sinexp - 0.5, pos: [0.7, 0.5, 4.6], look: [0.5, 2.0, 0] },
  // ESTACIÓN otra vez
  { t: S.est2[0], pos: [ST + 4.8, 1.6, 9.0], look: [ST + 4.8, 1.55, 0], cut: true },
  { t: T.anio - 0.3, pos: [ST + 4.05, 1.55, 4.9], look: [ST + 4.05, 1.6, 0] },
  { t: T.teoria - 0.3, pos: [ST + 4.0, 1.1, 6.2], look: [ST + 4.0, 2.4, -0.3] },
  // VALLE: cierre (= cuadro 0)
  { t: S.C[0], pos: [0.0, 1.35, 7.2], look: [0.0, 1.75, 0], cut: true },
  { t: S.C[0] + 1.2, pos: [-0.45, 1.4, 4.7], look: [-0.45, 1.6, 0] },
  { t: T.flotar - 0.4, pos: [0.6, 2.3, 9.2], look: [0.6, 2.4, 0] },
  { t: T.nadie3 - 0.3, pos: [1.15, 0.5, 4.4], look: [1.15, 2.0, 0] },
  { t: T.nadie3 + 0.9, pos: [0.5, 1.7, 4.3], look: [0.5, 1.8, 0] },
], { sway: 0.03, push: 0.11, move: 0.28 });

// ---------------- carteles ----------------
const Tg = (text, from, to, big = true, extra = {}) => tag({ text, big, off: BIG, from, to, ...extra });
Tg('Hessdalen, Noruega', -0.4, T.nadie - 0.05);
Tg('¿Qué son?', T.nadie - 0.0, c[1] - 0.05);
Tg('Cambian de color', c[1] + 0.05, T.mueven - 0.1);
Tg('Se mueven', T.mueven - 0.05, T.hora - 0.4);
Tg('Más de 1 hora', T.hora - 0.35, c[2] - 0.05);
Tg('Hasta 20 por semana', c[2] + 0.1, T.vienen - 0.2);
Tg('Turistas', T.vienen - 0.1, c[3] - 0.1);
Tg('1983', c[3] + 0.05, T.paran - 0.15);
Tg('Sigue hasta hoy', T.paran - 0.1, c[4] - 0.05);
Tg('1998', c[4] + 0.05, T.camaras - 0.15);
Tg('Cámaras', T.camaras - 0.1, T.detector - 0.1);
Tg('Magnetómetro', T.detector - 0.05, T.conten - 0.1);
Tg('BLUE BOX', T.conten - 0.05, c[5] - 0.05);
Tg('Lo más raro…', c[5] + 0.05, T.regis + 0.3);
Tg('Cambios magnéticos', T.regis + 0.35, c[6] - 0.05);
Tg('¡Son reales!', c[6] + 0.45, T.medir - 0.2);
Tg('Se pueden medir', T.medir - 0.15, T.pero7 - 0.1);
Tg('Pero… ¿qué son?', T.pero7 - 0.05, c[7] - 0.05);
Tg('Hipótesis: polvo', c[7] + 0.05, T.otra - 0.1);
Tg('Hipótesis: plasma', T.otra - 0.05, c[8] - 0.05);
Tg('Aviones y autos', c[8] + 0.05, T.pero9 - 0.1);
Tg('Sin explicación', T.pero9 - 0.05, c[9] - 0.05);
Tg('~20 por año', c[9] + 0.05, T.teoria - 0.1);
Tg('Nada confirmado', T.teoria - 0.05, c[10] - 0.05);
Tg('Cae la noche…', c[10] + 0.0, T.flotar - 0.1);
Tg('¿Qué son?', T.nadie3 - 0.1, END + 1);

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
sfx(T.instalan + 0.05, 'thud', 0.5); sfx(T.instalan + 0.45, 'clang', 0.35);
sfx(T.regis, 'tap', 0.4); sfx(T.magn, 'tap', 0.4);
sfx(T.impacto, 'riser_to', 0.9); sfx(T.impacto, 'boom', 0.55);
sfx(T.aviones, 'whoosh', 0.45); sfx(T.faros, 'whoosh', 0.55);
sfx(T.pero7, 'tap', 0.3); sfx(T.nadie3, 'boom', 0.4);

k.run(frame);
