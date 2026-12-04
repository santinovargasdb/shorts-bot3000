// Episodio (misterios): la señal "Wow!" (15-ago-1977, radiotelescopio Big Ear, Ohio): una señal de radio fortísima de 72 s desde
// Sagitario que el astrónomo Jerry Ehman marcó con "Wow!" en rojo y que nunca volvió a aparecer.
// Decorados lado a lado en x:  0 OFICINA de noche (hoja impresa, escritorio, impresora)   40 CAMPO con el radiotelescopio
//   80 PIZARRÓN (cometa / nube de hidrógeno / interferencia)   120 DESIERTO con varias antenas (la búsqueda).
// Dramatización: el astrónomo y un colega aparecen en el campo (en la realidad la señal la registró la máquina y se vio días después).
//
// LISTA DE TOMAS (una cada ~1,5-2 s, con su acción)
//  F1 OFICINA (0-4,2)  0.0 general: astrónomo entero y centrado, escribe "Wow!" en rojo sobre la hoja (cartel desde 0)
//                      0.95 primer plano de la cara   1.75 detalle de la hoja y la lapicera   2.55 medio, festeja
//                      3.3 contrapicado con ¡Wow!   3.85 primer plano, boca abierta
//  F2 CAMPO (4,2-9,4)  4.2 general del radiotelescopio con los dos   5.0 contrapicado del reflector (puntos de señal)
//                      5.8 cara del astrónomo   6.6 picado general   7.4 cara del colega   8.2 los dos (?)   8.8 contrapicado del cielo
//  F3 (9,4-16,3)       9.4 general   10.3 contrapicado a las estrellas   11.1 colega escuchando   12.0 picado de los dos
//                      12.55 zoom al reflector, llega la señal   13.4 astrónomo sorprendido   14.3 contrapicado a Sagitario   15.4 más cerca
//  F4 (16,3-20,4)     16.3 astrónomo y el gráfico   17.2 gráfico   18.0 cara   18.8 contrapicado del reflector   19.6 gráfico en el pico
//  F5 OFICINA (20,4-27,9) 20.4 general: el colega dormita junto a la impresora   21.15 cara del colega   21.75 pila de hojas
//                      22.6 el astrónomo entra   23.2 medio con la hoja   24.0 detalle de filas   24.9 cara   25.6 detalle de la fila fuerte
//                      26.4 la rodea con círculo   27.2 cara
//  F6 (27,9-29,4)     27.85 contrapicado serio   28.6 cara preocupada
//  F7 CAMPO (29,4-33)  29.35 general, cielo sin señal   30.2 cara   31.0 contrapicado cielo vacío   31.8 colega   32.4 picado
//  F8 DESIERTO (33-37,3) 33.0 general de las antenas   33.9 contrapicado   34.7 cara   35.4 colega   36.2 picado   36.8 cara, se encoge de hombros
//  F9 PIZARRÓN (37,3-41,1) 37.3 general   38.2 cara   39.0 cometa   39.8 colega   40.1 cometa con ✗
//  F10 (41,1-46,8)     41.1 nube   41.9 cara   42.7 los dos   43.5 colega   44.15 interferencia   45.0 cara   45.8 picado
//  F11 CAMPO (46,8-51,8) 46.8 general   47.6 contrapicado   48.5 cara   49.3 colega   50.0 picado   50.7 cara   51.2 contrapicado
//  F12 OFICINA (51,8-55,9) 51.8 igual que el cuadro 0 (loop)   52.7 cara   53.5 detalle de la hoja   54.3 contrapicado   55.1 cara
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture } from '/lib/decor.js';

const k = await setup('wow', { sky: [[0, '#1a2766'], [0.5, '#3045a0'], [1, '#6478c0']], light: { ambient: 1.6, sun: 1.25 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const OX = 0, BX = 40, PX = 80, RX = 120;

// ---------------- tiempos ----------------
const T = {
  espacio: at('espacio', c[1]), nadie: at('nadie', c[1]), explicar: at('explicar', c[1]),
  pronto: at('pronto', c[2]), senal: at('senal', c[2]), sag: at('sagitario', c[2]),
  seten: at('setenta', c[3]), seg72: at('segundos', c[3]),
  nadieN: at('nadie', c[4]), dias: at('dias', c[4]), astro: at('astronomo', c[4]), inten: at('intensidad', c[4]), rodeo: at('rodeo', c[4]), circ: at('circulo', c[4]),
  raro: at('raro', c[5]), nunca: at('nunca', c[6]), vez: at('vez', c[6]),
  dec: at('decadas', c[7]), nada: at('nada', c[7]),
  com: at('cometa', c[8]), desc: at('descarto', c[8]),
  nube: at('nube', c[9]), rec: at('reciente', c[9]), inter: at('interferencia', c[9]), ning: at('ninguna', c[9]),
  alg: at('alguien', c[10]), prue: at('pruebas', c[10]),
  nadie2: at('nadie', c[11]), rojo: at('rojo', c[11]), wow2: at('wow', c[11]),
};
const inR = (t, a, b) => t >= a && t < b;

// ---------------- piezas comunes ----------------
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const G = k.glyphAt;
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
const tmp = V(0, 0, 0);
const qM = Array.from({ length: 6 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 3 }, () => k.glyph('!', '#ffd23a', 0.5));
const xM = Array.from({ length: 4 }, () => k.glyph('✗', '#ff4a4a', 0.6));
const zM = Array.from({ length: 2 }, () => k.glyph('z', '#9fd0ff', 0.4));
const heads = { a: V(0, 0, 0), l: V(0, 0, 0) };
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
function glowMesh(color, op, w, h) {
  const t = cvTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color, transparent: true, opacity: op, depthWrite: false })); scene.add(m); return m;
}
function starsAt(cx, y0, y1, z, n, spread = 15) {
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.05 + rnd() * 0.06, 6), basic(i % 5 ? 0xffffff : 0xffe9b0)); s.position.set(cx - spread + rnd() * spread * 2, y0 + rnd() * (y1 - y0), z); scene.add(s); }
}
function nightBackdrop(cx, z) {
  k.plane(scene, new THREE.MeshBasicMaterial({ map: cvTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#16204f'); gr.addColorStop(0.45, '#2c3f8a'); gr.addColorStop(0.8, '#5a70b8'); gr.addColorStop(1, '#8da0d8'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) }), 44, 36, cx, 14, z);
}
const lampGlow = (x, y, z, s = 1.6, op = 0.4) => { const g = glowMesh(0xffe0a0, op, s, s); g.position.set(x, y, z); return g; };

// =====================================================================================
// OFICINA de noche (x = 0)
// =====================================================================================
surface(scene, tex.stripes({ a: '#46589a', b: '#405190', dot: '#4d5fa0', n: 6 }, 20, 5.5), 44, 12, OX, 6, -2.4);
surface(scene, tex.planks({ base: '#9a6a3c', line: '#6a4624', seed: 4 }, 10, 7), 44, 30, OX, 0.001, 0, true);
k.plane(scene, 0x2c3460, 44, 1.0, OX, 0.5, -2.38); k.plane(scene, INK, 44, 0.06, OX, 1.02, -2.36);
picture(scene, 1.3, 1.5, OX - 2.9, 2.5, -2.36, (g, W, H) => { g.fillStyle = '#1b2a70'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc((i * 73) % W, (i * 41) % (H - 20) + 6, 2 + (i % 3), 0, 7); g.fill(); } g.strokeStyle = '#e8ecf5'; g.lineWidth = 10; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); g.strokeStyle = INK.color ? '#1e1428' : '#000'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); }, 256);
picture(scene, 1.1, 0.85, OX + 1.95, 2.55, -2.36, (g, W, H) => { g.fillStyle = '#1e2a60'; g.fillRect(0, 0, W, H); const pts = [[0.2, 0.3], [0.4, 0.2], [0.55, 0.45], [0.72, 0.3], [0.8, 0.6], [0.5, 0.75], [0.3, 0.6]]; g.strokeStyle = '#8fb0e8'; g.lineWidth = 3; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * W, y * H)); g.stroke(); g.fillStyle = '#ffe9a0'; pts.forEach(([x, y]) => { g.beginPath(); g.arc(x * W, y * H, 7, 0, 7); g.fill(); }); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); g.strokeStyle = '#f0e3c0'; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, H - 20); }, 256);
// reloj
const clockX = OX - 1.75, clockY = 3.45;
picture(scene, 0.62, 0.62, clockX, clockY, -2.35, (g, W) => { g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 2, 0, 7); g.fill(); g.fillStyle = '#f6efd8'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 14, 0, 7); g.fill(); g.fillStyle = '#1e1428'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.arc(W / 2 + Math.sin(a) * (W / 2 - 30), W / 2 - Math.cos(a) * (W / 2 - 30), 5, 0, 7); g.fill(); } }, 128);
const handM = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.2), INK), handS = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.25), basic(0xd63c3c));
for (const h of [handM, handS]) { h.geometry.translate(0, h.geometry.parameters.height / 2 - 0.02, 0); h.position.set(clockX, clockY, -2.33); scene.add(h); }
// estante con libros
block(scene, 0x6a4424, OX - 3.9, OX - 2.5, 0, 3.0, -1.7, -2.3, 0.018);
for (const y of [0.55, 1.2, 1.85, 2.5]) block(scene, 0x8a5a30, OX - 3.85, OX - 2.55, y, y + 0.05, -1.65, -2.25, 0.01);
for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) block(scene, [0xc8443a, 0x3f8f6b, 0xe0a030, 0x3b82c4, 0x8a6bbf][(i + r) % 5], OX - 3.8 + i * 0.18, OX - 3.68 + i * 0.18, 0.05 + r * 0.65 + 0.02, 0.5 + r * 0.65 - (i % 3) * 0.05, -1.7, -2.15, 0.008);
// escritorio con la pila de hojas
block(scene, 0x7a4b2a, OX + 1.1, OX + 3.1, 0.7, 0.78, -0.3, -1.5, 0.016);
block(scene, 0x5f3b1f, OX + 1.2, OX + 1.3, 0, 0.7, -0.4, -0.5, 0.012); block(scene, 0x5f3b1f, OX + 2.9, OX + 3.0, 0, 0.7, -0.4, -0.5, 0.012);
block(scene, 0x5f3b1f, OX + 1.2, OX + 1.3, 0, 0.7, -1.3, -1.4, 0.012); block(scene, 0x5f3b1f, OX + 2.9, OX + 3.0, 0, 0.7, -1.3, -1.4, 0.012);
const piles = [];
for (const [x, h] of [[1.3, 0.2], [1.75, 0.28], [2.15, 0.16]]) { const g = new THREE.Group(); scene.add(g); block(g, 0xdcebd0, x - 0.2, x + 0.2, 0.78, 0.78 + h, -0.6, -1.2, 0.014); for (let i = 1; i < 4; i++) block(g, 0x9cc79a, x - 0.201, x + 0.201, 0.78 + h * i / 4 - 0.01, 0.78 + h * i / 4 + 0.01, -0.6, -1.2); piles.push(g); }
const deskLamp = new THREE.Group(); deskLamp.position.set(OX + 2.85, 0.78, -1.0); scene.add(deskLamp);
{ block(deskLamp, 0x2b2f3a, -0.1, 0.1, 0, 0.04, 0.1, -0.1, 0.01); block(deskLamp, 0x2b2f3a, -0.015, 0.015, 0.04, 0.5, 0.015, -0.015, 0.008); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.2, 14, 1, true), flat(0xffd86a, { side: THREE.DoubleSide })), 0.012); sh.position.set(-0.05, 0.55, 0); sh.rotation.z = 0.25; deskLamp.add(sh); }
lampGlow(OX + 2.75, 1.05, -0.95, 1.9, 0.45);
// impresora de matriz de puntos con papel que sale
const prX = OX - 1.55;
block(scene, 0x5f3b1f, prX - 0.55, prX + 0.55, 0, 0.62, -1.1, -2.0, 0.016);
block(scene, 0xd8dbe3, prX - 0.5, prX + 0.5, 0.62, 0.88, -1.15, -1.95, 0.016); block(scene, 0x4a505c, prX - 0.4, prX + 0.4, 0.88, 0.92, -1.2, -1.9, 0.01);
k.plane(scene, 0x69d070, 0.12, 0.05, prX + 0.35, 0.78, -1.14);
const paperOut = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.34), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xe6f2dd : 0xf6fbf0 })); m.position.set(prX, 1.1, -1.65); scene.add(m); return m; });
const paperStream = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.9), new THREE.MeshBasicMaterial({ color: 0xe6f2dd })); scene.add(paperStream);

// la hoja impresa (papel de impresora rayado de verde), la lapicera roja, el círculo y las letras "Wow!"
const SHW = 0.8, SHH = 0.58;
const sheetTex = cvTex(512, 368, (g, W, H) => {
  g.fillStyle = '#f8fbf1'; g.fillRect(0, 0, W, H); const rows = 13, rh = H / rows;
  for (let r = 0; r < rows; r++) { if (r % 2) { g.fillStyle = '#d6ecd0'; g.fillRect(0, r * rh, W, rh); } }
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10); g.fillRect(0, 0, 10, H); g.fillRect(W - 10, 0, 10, H);
  g.font = '700 22px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const r2 = rnd;
  for (let r = 0; r < rows; r++) for (let i = 0; i < 16; i++) {
    let ch = ['1', '1', '2', '1', '3', '1', '2', '1', '1'][Math.floor(r2() * 9)];
    if (r === 6) { const s = '6EQUJ5'; ch = i >= 5 && i <= 10 ? s[i - 5] : '1'; }
    g.fillStyle = r === 6 && i >= 5 && i <= 10 ? '#14102a' : '#5f6b86'; g.font = r === 6 && i >= 5 && i <= 10 ? '800 27px monospace' : '700 22px monospace';
    g.fillText(ch, (i + 0.5) * W / 16, (r + 0.5) * rh);
  }
});
const sheet = new THREE.Group(); scene.add(sheet);
sheet.add(new THREE.Mesh(new THREE.PlaneGeometry(SHW + 0.03, SHH + 0.03), INK));
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(SHW, SHH), new THREE.MeshBasicMaterial({ map: sheetTex })); m.position.z = 0.004; sheet.add(m); }
const circ = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), basic(0xe02a2a)); circ.scale.set(0.19, 0.048, 1); circ.position.z = 0.012; sheet.add(circ);
function letterMesh(ch) {
  const t = cvTex(256, 256, (g) => { g.font = '800 210px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#1e1428'; g.strokeText(ch, 128, 140); g.fillStyle = '#ee2b2b'; g.fillText(ch, 128, 140); });
  return new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
}
const WL = [[-0.27, -0.12], [-0.09, -0.12], [0.09, -0.12], [0.27, -0.12]];
const wowLetters = ['W', 'o', 'w', '!'].map((ch, i) => { const m = letterMesh(ch); m.position.set(WL[i][0], WL[i][1], 0.02); m.scale.setScalar(0.001); sheet.add(m); return m; });
const WOW_T = [0.45, 1.15, 1.85, 2.6];
const pen = new THREE.Group(); scene.add(pen);
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.17, 8), basic(0xd63c3c)); b.rotation.z = 0.9; pen.add(b); const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.014, 0.04, 8), INK); tip.position.set(-0.062, -0.062, 0); tip.rotation.z = 0.9; pen.add(tip); }

// =====================================================================================
// CAMPO con el radiotelescopio (x = 40)
// =====================================================================================
nightBackdrop(BX, -17);
starsAt(BX, 6, 24, -16.5, 110);
surface(scene, tex.grass({ base: '#2c4a78', blade: '#233d68', light: '#3b5d92', seed: 19 }, 14, 10), 44, 40, BX, 0, -4, true);
surface(scene, tex.tiles({ base: '#6e82b6', line: '#566a9e', n: 6 }, 8, 3), 24, 10, BX, 0.006, -6.2, true);
{ const hl = [[-9, 3, 0x1f2f66], [-1, 3.6, 0x253676], [8, 3.1, 0x1f2f66]]; for (const [dx, r, col] of hl) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 36), basic(col)); h.scale.y = 0.45; h.position.set(BX + dx, 0, -13); scene.add(h); } }
// reflector grande (Big Ear): panel con rejilla, patas y luz roja
const reflTex = cvTex(512, 368, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#b4c4e6'); gr.addColorStop(1, '#7488bc'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#5a6c9c'; g.lineWidth = 2; for (let x = 0; x <= W; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y <= H; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = '#3a4a78'; g.lineWidth = 7; for (let x = 0; x <= W; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 92; y < H; y += 92) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18); });
const refl = new THREE.Group(); refl.position.set(BX + 0.3, 0.9, -8.5); scene.add(refl);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 4.4), new THREE.MeshBasicMaterial({ map: reflTex })); p.position.y = 2.3; p.rotation.x = -0.14; refl.add(p);
  for (const x of [-2.6, 0, 2.6]) block(refl, 0x4a5578, x - 0.1, x + 0.1, -0.9, 2.2, -0.1, -0.5, 0.014);
  block(refl, 0x4a5578, -3.2, 3.2, -0.2, -0.05, -0.1, -0.5, 0.014); }
const beacon = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14), basic(0xff4a3a)); beacon.position.set(BX + 3.6, 5.4, -8.35); scene.add(beacon);
const beaconGlow = glowMesh(0xff5a3a, 0.5, 0.7, 0.7); beaconGlow.position.set(BX + 3.6, 5.4, -8.4);
// cabina con luz
block(scene, 0x4a5a8e, BX - 4.6, BX - 2.7, 0, 1.9, -2.2, -3.8, 0.02); block(scene, 0x34436e, BX - 4.7, BX - 2.6, 1.9, 2.05, -2.1, -3.9, 0.016);
k.plane(scene, 0xffe18a, 0.7, 0.55, BX - 3.65, 1.2, -2.18); k.plane(scene, INK, 0.78, 0.63, BX - 3.65, 1.2, -2.185);
lampGlow(BX - 3.65, 1.2, -2.1, 2.3, 0.35);
// constelación de Sagitario ("la tetera") y la estrella de la señal
const SAG = V(BX - 1.5, 9.2, -15.4), sagPts = [[0, 0], [1.1, 0.6], [2.1, 0.15], [2.5, -1.0], [1.5, -1.7], [0.4, -1.25], [-0.4, -0.15], [1.2, 1.7]];
{ const g = new THREE.Group(); g.position.copy(SAG); scene.add(g); k.stroke(g, sagPts.slice(0, 7), 0.035, true, 0.0); k.stroke(g, [sagPts[1], sagPts[7]], 0.035, false, 0.0); k.stroke(g, [sagPts[0], sagPts[2]], 0.03, false, 0.0);
  g.children.forEach(m => { if (m.material === INK) m.material = basic(0x8fb0e8); });
  sagPts.forEach(([x, y]) => { const s = new THREE.Mesh(new THREE.CircleGeometry(0.1, 10), basic(0xffeab0)); s.position.set(x, y, 0.02); g.add(s); }); }
const sagStar = glowMesh(0xffe08a, 0.0, 1.8, 1.8); sagStar.position.set(SAG.x + 1.1, SAG.y + 0.6, SAG.z + 0.1);
const sagCore = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), basic(0xfff1b8)); sagCore.position.copy(sagStar.position).add(V(0, 0, 0.05)); scene.add(sagCore);
// puntos de señal que viajan de la estrella al reflector
const BEAM_A = V(SAG.x + 1.1, SAG.y + 0.6, -15), BEAM_B = V(BX + 0.3, 3.2, -8.2);
const beamDots = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.17, 14), new THREE.MeshBasicMaterial({ color: 0xfff3b8, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
// gráfico de la intensidad (72 s): se dibuja mientras pasa la señal
const GX = BX + 1.05, GY = 2.0, GZ = 0.1;
const graphCv = document.createElement('canvas'); graphCv.width = 640; graphCv.height = 400; const graphG = graphCv.getContext('2d');
const graphTex = new THREE.CanvasTexture(graphCv); graphTex.colorSpace = THREE.SRGBColorSpace; graphTex.anisotropy = 8;
const graph = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.19), new THREE.MeshBasicMaterial({ map: graphTex })); graph.position.set(GX, GY, GZ); scene.add(graph);
const easel = new THREE.Group(); scene.add(easel);
block(easel, 0x6a4424, GX - 0.9, GX - 0.82, 0, 1.45, GZ - 0.05, GZ - 0.2, 0.012); block(easel, 0x6a4424, GX + 0.82, GX + 0.9, 0, 1.45, GZ - 0.05, GZ - 0.2, 0.012);
let lastGp = -1;
function drawGraph(p) {
  if (Math.abs(p - lastGp) < 0.004) return; lastGp = p; const g = graphG, W = 640, H = 400;
  g.fillStyle = '#f6efd8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16);
  g.lineWidth = 6; g.beginPath(); g.moveTo(60, 40); g.lineTo(60, 330); g.lineTo(590, 330); g.stroke();
  g.strokeStyle = '#c9bf9e'; g.lineWidth = 2; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(60, 330 - i * 58); g.lineTo(590, 330 - i * 58); g.stroke(); }
  g.strokeStyle = '#e02a2a'; g.lineWidth = 10; g.lineJoin = 'round'; g.beginPath();
  const N = Math.floor(p * 80); for (let i = 0; i <= N; i++) { const u = i / 80, y = 330 - 270 * Math.exp(-((u - 0.5) ** 2) / 0.03) - 10 * Math.sin(u * 60) * 0.5; g[i ? 'lineTo' : 'moveTo'](60 + u * 530, y); } g.stroke();
  g.fillStyle = '#1e1428'; g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillText('72 s', 325, 380);
  graphTex.needsUpdate = true;
}

// =====================================================================================
// PIZARRÓN (x = 80)
// =====================================================================================
surface(scene, tex.bricks({ base: '#7f8bb8', mortar: '#5d6894', rows: 8, cols: 4 }, 12, 3.4), 44, 12, PX, 6, -2.4);
surface(scene, tex.planks({ base: '#8a6a4a', line: '#5a422c', seed: 31 }, 10, 7), 44, 30, PX, 0.001, 0, true);
block(scene, 0x5a3a22, PX - 2.4, PX + 2.4, 1.0, 3.9, -2.3, -2.4, 0.03); block(scene, 0x24473a, PX - 2.25, PX + 2.25, 1.15, 3.75, -2.25, -2.28, 0.0);
const BOARDY = 2.45;
picture(scene, 4.5, 2.6, PX, BOARDY, -2.22, (g, W, H) => {
  g.strokeStyle = '#f4f1e8'; g.fillStyle = '#f4f1e8'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(W / 3, 30); g.lineTo(W / 3, H - 30); g.moveTo(2 * W / 3, 30); g.lineTo(2 * W / 3, H - 30); g.stroke();
  // cometa
  let cx = W * 0.14, cy = H * 0.4; g.beginPath(); g.arc(cx, cy, 24, 0, 7); g.stroke(); for (const o of [-14, 0, 14]) { g.beginPath(); g.moveTo(cx + 22, cy + o * 0.5); g.lineTo(cx + 105, cy + 70 + o * 1.7); g.stroke(); }
  // nube de hidrógeno con "H"
  cx = W * 0.5; cy = H * 0.45; g.beginPath(); for (const [dx, dy, r] of [[-40, 6, 30], [-8, -16, 38], [30, -2, 32], [8, 22, 30]]) { g.moveTo(cx + dx + r, cy + dy); g.arc(cx + dx, cy + dy, r, 0, 7); } g.stroke(); g.font = '800 46px Montserrat'; g.textAlign = 'center'; g.fillText('H', cx, cy + 16);
  // interferencia: antena y ondas en zigzag
  cx = W * 0.83; cy = H * 0.7; g.beginPath(); g.moveTo(cx, cy + 60); g.lineTo(cx, cy - 70); g.moveTo(cx - 22, cy - 50); g.lineTo(cx, cy - 70); g.lineTo(cx + 22, cy - 50); g.stroke(); g.beginPath(); g.moveTo(cx - 100, cy - 100); for (let i = 0; i < 8; i++) g.lineTo(cx - 100 + (i + 1) * 25, cy - 100 + (i % 2 ? -22 : 22)); g.stroke();
}, 800);
const hl = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 2.1), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0, depthWrite: false })); hl.position.set(PX, BOARDY, -2.2); scene.add(hl);
{ const gl = new THREE.Group(); gl.position.set(PX + 3.3, 2.5, -1.9); scene.add(gl); const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.26, 10), flat(0xffe9a3)), 0.012); gl.add(l); }
lampGlow(PX + 3.3, 2.5, -1.8, 1.8, 0.35);

// =====================================================================================
// DESIERTO con varias antenas (x = 120)
// =====================================================================================
nightBackdrop(RX, -17);
starsAt(RX, 5, 24, -16.5, 100);
surface(scene, tex.grass({ base: '#4a5a8e', blade: '#3e4e82', light: '#5a6a9e', seed: 29 }, 14, 10), 44, 40, RX, 0, -4, true);
for (const [dx, r, col] of [[-9, 3.4, 0x27377a], [-2, 4, 0x2e3e86], [7, 3.2, 0x27377a], [13, 3.6, 0x2e3e86]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 36), basic(col)); h.scale.y = 0.5; h.position.set(RX + dx, 0, -14); scene.add(h); }
const dishes = [];
function dish(x, z, s) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  block(g, 0x8a95b8, -0.12, 0.12, 0, 1.3, 0.12, -0.12, 0.02);
  const pivot = new THREE.Group(); pivot.position.y = 1.35; pivot.rotation.x = -0.35; g.add(pivot);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(1.2, 28, 10, 0, PI * 2, 0, 0.95), new THREE.MeshLambertMaterial({ color: 0xdfe6f4, side: THREE.DoubleSide })); bowl.rotation.x = PI; bowl.position.y = 0.95; pivot.add(bowl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.2 * Math.sin(0.95), 0.03, 6, 40), INK); rim.rotation.x = PI / 2; rim.position.y = 0.95 - 1.2 * Math.cos(0.95); pivot.add(rim);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 5), INK); arm.position.y = 0.95 - 1.2 * Math.cos(0.95) + 0.55; pivot.add(arm);
  dishes.push(pivot); return g;
}
dish(RX - 3.4, -4.2, 1.0); dish(RX + 3.2, -4.8, 1.1); dish(RX - 0.2, -8.0, 1.2); dish(RX - 6.0, -8.4, 1.1); dish(RX + 6.5, -9.0, 1.2);
k.walker({ toon: { shirt: 0xd9a441, hair: 0x4a3222, detail: ['belt'] }, cx: RX, z: -6.2, speed: 0.6, off: 4, dir: -1 });

// =====================================================================================
// personajes
// =====================================================================================
const ASTRO = mk({ shirt: 0xe9e4d6, hair: 0x6b4a2a, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff });
const COL = mk({ shirt: 0x3f8a6e, hair: 0x23262d, detail: ['collar', 'buttons'], trim: 0xf4f1e8 });
const AZ = 1.5, SZ = AZ + 0.45;

// la hoja sostenida por el astrónomo (o en el aire cuando no está)
function placeSheet(t, show, ax = OX) {
  sheet.visible = show; if (!show) return;
  sheet.position.set(ax, 0.9, SZ); sheet.rotation.set(-0.95, 0, 0); sheet.updateMatrixWorld();
}
const sheetPt = (lx, ly) => sheet.localToWorld(V(lx, ly, 0.03));

// ---------------- cuadro ----------------
const seg = t => t < c[1] ? 'o1' : t < c[4] ? 'f1' : t < c[6] ? 'o2' : t < c[7] ? 'f2' : t < c[8] ? 'd' : t < c[10] ? 'p' : t < c[11] ? 'f3' : 'o3';
const AXf = BX - 0.8, CXf = BX + 0.7;
const skyLook = (x) => V(x - 1.6, 6.5, 2.8);
function frame(t) {
  [ASTRO, COL].forEach(x => { x.root.visible = false; });
  qM.concat(bang, xM, zM).forEach(m => { m.visible = false; });
  pen.visible = false; sheet.visible = false; circ.visible = false;
  hl.material.opacity = 0;
  beamDots.forEach(m => { m.visible = false; });
  const S = seg(t);

  // reloj y papel de la impresora (siempre se mueven)
  handM.rotation.z = -t * 0.01; handS.rotation.z = -t * 0.9;
  paperOut.forEach((m, i) => { const u = (t * 0.35 + i / 3) % 1; m.position.set(prX + 0.02 * Math.sin(i * 3), 0.9 + 0.55 * u, -1.65); m.scale.y = 0.3 + 0.7 * (1 - u); m.material.opacity = 1; m.visible = true; });
  paperStream.position.set(prX, 0.88 + 0.2 * Math.sin(t * 1.1), -1.55); paperStream.visible = false;
  deskLamp.rotation.z = 0.02 * Math.sin(t * 1.3);
  beaconGlow.material.opacity = 0.35 + 0.25 * Math.sin(t * 2.2); beaconGlow.visible = beacon.visible = true;

  // señal: puntos que viajan de Sagitario al reflector
  const envA = win(t, 5.4, 9.2, 0.5) * 0.55, envB = win(t, T.pronto - 0.15, c[4] - 0.3, 0.5) * (0.7 + 0.3 * Math.sin(t * 2.5));
  const env = Math.max(envA, envB);
  if (env > 0.02) beamDots.forEach((m, i) => { const u = (t * 0.55 + i / 10) % 1; m.visible = true; m.position.lerpVectors(BEAM_A, BEAM_B, u); m.scale.setScalar(0.5 + 1.0 * u); m.material.opacity = Math.min(1, env * (0.4 + 0.6 * Math.sin(u * PI))); });
  sagStar.material.opacity = 0.6 * win(t, T.pronto - 0.1, c[4] - 0.2, 0.4) * (0.8 + 0.2 * Math.sin(t * 3)); sagStar.visible = sagStar.material.opacity > 0.01;
  sagCore.visible = sagStar.visible;
  drawGraph(clamp01((t - (c[3] + 0.25)) / (T.seg72 + 0.9 - c[3] - 0.25 + 1.8)));
  graph.visible = easel.visible = inR(t, c[3] - 0.05, c[4]);

  // ------------------ OFICINA (frase 1 y el final) ------------------
  if (S === 'o1' || S === 'o3') {
    const t0 = S === 'o1' ? 0 : c[11] - 0.05, lt = t - t0;
    const wr = S === 'o1' ? 1 : 0;           // solo el cuadro 0 escribe; el final ya lo tiene escrito
    const wi = Math.min(3, Math.max(0, Math.floor((lt - 0.45) / 0.7)));
    const writing = S === 'o1' && lt > 0.4 && lt < 3.4;
    const pt = sheetPt(WL[wi][0] + 0.07 * Math.sin(lt * 17), WL[wi][1] + 0.04 * Math.cos(lt * 23));
    const cheer = S === 'o1' ? prog(lt, 3.35, 3.75) : 0;
    const penUp = V(OX + 0.5, 1.95, AZ + 0.3);
    placeSheet(t, true);
    wowLetters.forEach((m, i) => { const kk = S === 'o1' ? back(lin(lt, WOW_T[i] + 0.3, WOW_T[i] + 0.62)) : 1; m.scale.setScalar(Math.max(kk, 0.001)); });
    circ.visible = S === 'o3'; if (S === 'o3') circ.scale.set(0.19, 0.048, 1);
    const hr = writing ? pt : (S === 'o1' ? tmp.copy(penUp).lerp(pt, 1 - cheer) : V(OX + 0.4, 0.85, SZ + 0.0));
    show(ASTRO, { x: OX, z: AZ, face: 0.12, y: S === 'o1' ? hop(lt, 3.5, 0.14, 0.4) : hop(t, T.rojo, 0.1, 0.4), squash: breathe(t) * settle(t, S === 'o1' ? 3.9 : c[11], 0.08),
      look: writing ? V(OX, 1.0, 3.2) : V(OX, 1.3, 3.2), handL: V(OX - 0.4, 0.85, SZ + 0.0), wL: 1, handR: hr, wR: 1, lean: writing ? 0.12 : 0,
      ...(S === 'o1' ? moodAt(lt, [[0, 'neutral'], [1.8, 'happy'], [3.55, 'surprised']]) : moodAt(t, [[c[11], 'worried'], [T.wow2 - 0.05, 'surprised']])) }, t, 1);
    ASTRO.head.getWorldPosition(heads.a);
    pen.visible = writing || (S === 'o1' && cheer > 0 && lt < 4.2);
    if (pen.visible) pen.position.copy(hr).add(V(0.06, 0.06, 0.02));
    if (S === 'o1' && lt > 3.4) G(bang[0], heads.a, 0.45, 0.45, popIn(lt, 3.6, 4.4) * 0.8, 0.1 * Math.sin(t * 7));
  }

  // ------------------ OFICINA frase 5 y 6 ------------------
  if (S === 'o2') {
    const hasSheet = t >= T.astro + 0.3;
    const walkIn = go(t, T.astro - 0.45, T.astro + 0.5, OX - 2.0, OX, 0.5);
    // colega dormitando junto a la impresora
    const dz = t < T.dias + 0.6 ? 1 : 0;
    if (t < T.astro + 0.8) {
      show(COL, { x: OX - 0.8, z: 0.8, face: 0.3, lean: 0.3, tilt: 0.35 + 0.1 * Math.sin(t * 1.4), squash: breathe(t, 2), look: V(OX - 0.9, 0.4, 3.0),
        handL: V(OX - 1.0, 0.95, 1.1), wL: 1, ...moodAt(t, [[c[4], 'neutral']]) }, t, 3); COL.head.getWorldPosition(heads.l);
      G(zM[0], heads.l, 0.35, 0.45, popIn(t, c[4] + 0.2, T.dias + 0.8) * 0.9 * (0.9 + 0.1 * Math.sin(t * 3)), 0.1 * Math.sin(t * 3));
      G(zM[1], heads.l, 0.6, 0.75, popIn(t, c[4] + 0.6, T.dias + 0.8) * 0.9, 0.1 * Math.sin(t * 3 + 1));
    }
    if (t >= T.astro - 0.45) {
      const ax = hasSheet ? OX : walkIn.x;
      const circP = lin(t, T.rodeo - 0.1, T.circ + 0.35), drawing = circP > 0 && circP < 1;
      placeSheet(t, hasSheet, ax); sheet.scale.setScalar(Math.max(back(lin(t, T.astro + 0.3, T.astro + 0.6)), 0.001));
      wowLetters.forEach(m => { m.scale.setScalar(0.001); });
      circ.visible = circP > 0; circ.scale.set(0.19 * Math.max(back(clamp01(circP * 1.2)), 0.001), 0.048 * Math.max(back(clamp01(circP * 1.2)), 0.001), 1);
      const ang = circP * PI * 2, pt = sheetPt(0.2 * Math.sin(ang), 0.05 * Math.cos(ang));
      const walkP = hasSheet ? { face: 0.12, squash: breathe(t) } : { ...walkIn, z: AZ };
      show(ASTRO, { z: AZ, ...walkP, x: ax, handL: hasSheet ? V(ax - 0.4, 0.85, SZ + 0.0) : undefined, wL: hasSheet ? 1 : 0, handR: hasSheet ? (drawing ? pt : V(ax + 0.4, 0.85, SZ + 0.0)) : undefined, wR: hasSheet ? 1 : 0,
        look: hasSheet ? (t < T.rodeo - 0.5 ? V(ax, 1.0, 3.0) : V(ax, 1.3, 3.2)) : V(ax + 1.5, 1.25, 3.2),
        ...moodAt(t, [[c[4], 'neutral'], [T.inten - 0.2, 'surprised'], [T.circ + 0.4, 'worried']]) }, t, 1); ASTRO.head.getWorldPosition(heads.a);
      pen.visible = drawing; if (drawing) pen.position.copy(pt).add(V(0.06, 0.06, 0.02));
      G(bang[0], heads.a, 0.45, 0.5, popIn(t, T.inten, T.circ + 0.2) * 0.8, 0.1 * Math.sin(t * 7));
      G(qM[0], heads.a, 0.45, 0.5, popIn(t, c[5] + 0.3, c[6] - 0.05) * 0.8, 0.1 * Math.sin(t * 6));
    }
  }

  // ------------------ CAMPO ------------------
  if (S === 'f1' || S === 'f2' || S === 'f3') {
    const withGraph = S === 'f1' && t >= c[3];
    const ax = withGraph ? BX - 0.6 : AXf;
    const upN = S === 'f1' ? prog(t, c[1] + 0.2, c[1] + 0.8) : 1;
    const point = S === 'f1' ? win(t, T.pronto, c[3] - 0.1, 0.3) : (S === 'f2' ? win(t, c[6] + 0.5, c[7] - 0.2, 0.3) : win(t, T.alg - 0.2, c[11] - 0.1, 0.3));
    const mA = S === 'f1' ? moodAt(t, [[c[1], 'surprised'], [T.nadie, 'worried'], [c[2], 'neutral'], [T.pronto, 'surprised'], [c[3] + 0.9, 'worried']])
      : S === 'f2' ? moodAt(t, [[c[6], 'worried'], [T.nunca + 0.2, 'worried']]) : moodAt(t, [[c[10], 'neutral'], [T.alg, 'worried']]);
    const watchG = withGraph ? V(GX - 0.3, 1.9, 2.8) : skyLook(ax);
    show(ASTRO, { x: ax, z: 1.2, face: 0.35, look: (S === 'f1' && t >= c[3] + 1.2 && t < c[3] + 2.0) ? V(ax + 0.5, 1.4, 3.2) : (withGraph ? watchG : skyLook(ax)),
      handR: V(ax + 0.35, 1.85, 1.5), wR: back(point), handL: V(ax - 0.3, 1.0, 1.5), wL: 0.35, squash: breathe(t), ...mA }, t, 1); ASTRO.head.getWorldPosition(heads.a);
    if (!withGraph) {
      const listen = S === 'f1' ? win(t, c[2] + 0.6, T.pronto - 0.15, 0.2) : 0;
      show(COL, { x: CXf, z: 1.2, face: -0.35, look: skyLook(CXf), handL: V(CXf - 0.25, 1.5, 1.45), wL: Math.max(listen, S === 'f1' && t > c[1] + 3.2 && t < c[2] ? 0.6 : 0), handR: V(CXf + 0.3, 1.0, 1.5), wR: 0.3, squash: breathe(t, 2),
        ...(S === 'f1' ? moodAt(t, [[c[1], 'surprised'], [T.nadie, 'worried'], [c[2], 'neutral'], [T.pronto, 'surprised']]) : S === 'f2' ? moodAt(t, [[c[6], 'worried']]) : moodAt(t, [[c[10], 'neutral'], [T.alg, 'worried']])) }, t, 3); COL.head.getWorldPosition(heads.l);
    }
    if (S === 'f1') {
      G(bang[0], heads.a, 0.0, 0.52, popIn(t, T.pronto, c[3] - 0.3) * 0.8, 0.1 * Math.sin(t * 7));
      if (!withGraph) {
        G(qM[0], heads.a, 0.0, 0.52, popIn(t, T.nadie, c[2] - 0.05) * 0.8, 0.12 * Math.sin(t * 6));
        G(qM[1], heads.l, 0.0, 0.5, popIn(t, T.explicar - 0.2, c[2] - 0.05) * 0.8, 0.1 * Math.sin(t * 5 + 1));
      }
    }
    if (S === 'f2') {
      G(xM[0], tmp.set(BX - 0.5, 4.4, -8.3), 0, 0, popIn(t, T.nunca + 0.1, c[7] - 0.05) * 1.6, 0.08 * Math.sin(t * 5));
      G(qM[0], heads.a, 0.0, 0.52, popIn(t, T.vez, c[7] - 0.05) * 0.8, 0.12 * Math.sin(t * 6));
    }
    if (S === 'f3') {
      G(qM[0], heads.a, 0.0, 0.52, popIn(t, T.alg + 0.3, c[11] - 0.05) * 0.8, 0.12 * Math.sin(t * 6));
      G(qM[1], heads.l, 0.0, 0.5, popIn(t, T.alg + 0.5, c[11] - 0.05) * 0.8, 0.1 * Math.sin(t * 5 + 1));
      G(xM[0], tmp.set(BX + 0.3, 4.6, -8.3), 0, 0, popIn(t, T.prue - 0.1, c[11] - 0.05) * 1.6, 0.08 * Math.sin(t * 5));
    }
  }

  // ------------------ DESIERTO ------------------
  if (S === 'd') {
    const ax = RX - 0.8, cx = RX + 0.8;
    show(ASTRO, { x: ax, z: 1.0, face: 0.3, look: V(ax + 0.2, 1.3, 3.2), handL: talk(t, ax, 1.0, -1, 2), wL: 0.7, squash: breathe(t),
      ...moodAt(t, [[c[7], 'neutral'], [T.dec, 'worried'], [T.nada - 0.1, 'worried']]) }, t, 1); ASTRO.head.getWorldPosition(heads.a);
    show(COL, { x: cx, z: 1.0, face: -0.3, look: V(cx - 0.3, 1.3, 3.2), handR: V(cx + 0.38, 1.45, 1.3), wR: win(t, c[7] + 0.9, T.nada, 0.25), handL: V(cx - 0.3, 1.0, 1.3), wL: 0.3, squash: breathe(t, 2),
      ...moodAt(t, [[c[7], 'neutral'], [T.dec, 'worried'], [T.nada - 0.1, 'sly']]) }, t, 3); COL.head.getWorldPosition(heads.l);
    dishes.forEach((p, i) => { p.rotation.y = 0.5 * Math.sin(t * 0.5 + i); });
    G(xM[0], heads.a, 0.0, 0.55, popIn(t, T.nada, c[8] - 0.05) * 0.8, 0.1 * Math.sin(t * 6));
    G(xM[1], heads.l, 0.0, 0.55, popIn(t, T.nada + 0.1, c[8] - 0.05) * 0.8, 0.1 * Math.sin(t * 6 + 1));
  }

  // ------------------ PIZARRÓN ------------------
  if (S === 'p') {
    const ax = PX - 1.35, cx = PX + 1.35;
    const sel = t < T.nube - 0.1 ? -1.5 : t < T.inter - 0.1 ? 0 : 1.5;
    hl.position.x = PX + sel * 1.0 * 1.0; hl.position.x = PX + (sel === -1.5 ? -1.5 : sel === 0 ? 0 : 1.5);
    hl.material.opacity = (t >= T.com - 0.2 ? 0.10 : 0) * (t < c[9] ? 1 : 1) * (t < T.ning ? 1 : 0.0);
    show(ASTRO, { x: ax, z: 0.3, face: 0.2, look: V(PX - 0.2, 1.4, 3.2), handR: V(ax + 0.6, 1.5 + 0.15 * Math.max(0, Math.sin(t * 7)), 1.0), wR: win(t, c[8] + 0.2, T.desc, 0.3), handL: V(ax - 0.4, 1.0, 0.9), wL: 0.4, squash: breathe(t),
      ...moodAt(t, [[c[8], 'neutral'], [T.com, 'angry'], [T.desc, 'neutral'], [T.rec, 'worried'], [T.ning, 'worried']]) }, t, 1); ASTRO.head.getWorldPosition(heads.a);
    show(COL, { x: cx, z: 0.3, face: -0.2, look: V(PX + 0.2, 1.4, 3.2), handL: V(cx - 0.6, 1.5 + 0.15 * Math.max(0, Math.sin(t * 7 + 2)), 1.0), wL: win(t, T.desc, T.nube, 0.3), handR: V(cx + 0.4, 1.0, 0.9), wR: 0.4, squash: breathe(t, 2),
      ...moodAt(t, [[c[8], 'neutral'], [T.desc, 'sly'], [T.nube, 'neutral'], [T.ning, 'worried']]) }, t, 3); COL.head.getWorldPosition(heads.l);
    G(xM[0], tmp.set(PX - 1.5, 3.2, -2.1), 0, 0, popIn(t, T.desc, c[9] + 0.1) * 1.3, 0.06 * Math.sin(t * 5));
    G(qM[0], tmp.set(PX, 3.3, -2.1), 0, 0, popIn(t, T.rec, T.inter - 0.1) * 1.2, 0.08 * Math.sin(t * 6));
    G(qM[1], tmp.set(PX + 1.5, 3.3, -2.1), 0, 0, popIn(t, T.ning, c[10] - 0.05) * 1.2, 0.08 * Math.sin(t * 6 + 1));
    G(qM[2], tmp.set(PX, 3.3, -2.1), 0, 0, popIn(t, T.ning + 0.1, c[10] - 0.05) * 1.2, 0.08 * Math.sin(t * 6 + 2));
  }
}

// ---------------- cámara ----------------
const CU = (x, z, dx = 0, d = 3.0) => ({ pos: [x + dx, 1.9, z + d], look: [x, 1.58, z] });
const OF0 = { pos: [0, 1.4, 5.8], look: [0, 1.1, AZ] };
const OCU = (dx = 0, d = 3.4) => ({ pos: [dx, 1.62, AZ + d], look: [0, 1.36, AZ] });
const ODET = { pos: [0, 1.3, SZ + 2.6], look: [0, 1.2, SZ] };
const OLOW = { pos: [0.3, 0.5, 4.3], look: [0, 1.7, AZ] };
const OMED = { pos: [-0.2, 1.5, 5.4], look: [0, 1.3, AZ] };
const SKY = (x = BX) => ({ pos: [x, 0.5, 9.2], look: [x - 0.7, 5.5, -12] });
k.shots([
  // F1 OFICINA
  { t: 0, ...OF0 },
  { t: 0.95, ...OCU(0.15) },
  { t: 1.75, ...ODET },
  { t: 2.55, ...OMED },
  { t: 3.3, ...OLOW },
  { t: 3.85, ...OCU(-0.1, 3.1) },
  // F2 CAMPO
  { t: c[1], pos: [BX + 0.1, 2.1, 10.2], look: [BX + 0.1, 2.3, 0], cut: true },
  { t: 5.0, pos: [BX - 0.3, 0.45, 5.2], look: [BX + 0.3, 3.4, -8.5] },
  { t: 5.8, ...CU(AXf, 1.2, 0.2, 3.4) },
  { t: 6.6, pos: [BX, 5.2, 11], look: [BX, 1.8, -2] },
  { t: 7.4, ...CU(CXf, 1.2, -0.2, 3.4) },
  { t: 8.2, pos: [BX, 1.6, 6.8], look: [BX, 1.4, 1.2] },
  { t: 8.8, ...SKY() },
  // F3
  { t: c[2], pos: [BX - 0.3, 2.0, 9.8], look: [BX, 2.0, 0] },
  { t: 10.3, ...SKY(BX + 0.2) },
  { t: 11.1, ...CU(CXf, 1.2, -0.3, 3.2) },
  { t: 12.0, pos: [BX, 3.6, 7.8], look: [BX, 1.0, 1.2] },
  { t: 12.55, pos: [BX + 0.2, 1.5, 3.6], look: [BX + 0.2, 2.8, -8.5] },
  { t: 13.4, ...CU(AXf, 1.2, 0.3, 3.2) },
  { t: 14.3, pos: [BX - 0.5, 0.4, 5.0], look: [BX - 1.5, 8.8, -14] },
  { t: 15.3, pos: [BX - 1.2, 0.5, 6.8], look: [BX - 1.5, 9.5, -14] },
  // F4 gráfico de los 72 s
  { t: c[3], pos: [BX + 0.5, 1.9, 8.7], look: [BX + 0.5, 1.7, 1.2] },
  { t: 17.2, pos: [GX, 2.0, 5.0], look: [GX, 2.0, 0.2] },
  { t: 18.0, ...CU(BX - 0.6, 1.2, 0.2, 3.2) },
  { t: 18.8, pos: [BX + 0.3, 0.5, 4.0], look: [BX, 3.5, -8.5] },
  { t: 19.6, pos: [GX, 2.1, 4.4], look: [GX, 2.1, 0.2] },
  // F5 OFICINA: hojas
  { t: c[4], pos: [-0.4, 1.7, 8.8], look: [-0.8, 1.5, 0.3], cut: true },
  { t: 21.15, ...CU(OX - 0.8, 0.8, 0.0, 3.2) },
  { t: 21.75, pos: [0.5, 1.5, 9.0], look: [0.5, 1.2, 0] },
  { t: 22.6, pos: [-0.5, 1.6, 8.0], look: [-0.5, 1.3, 1.0] },
  { t: 23.3, ...OMED },
  { t: 24.0, ...ODET },
  { t: 24.9, ...OCU(0.1, 3.2) },
  { t: 25.6, pos: [0.05, 1.3, SZ + 2.5], look: [0, 1.15, SZ] },
  { t: 26.4, pos: [-0.05, 1.3, SZ + 2.7], look: [0, 1.2, SZ] },
  { t: 27.2, ...OCU(-0.1, 3.0) },
  // F6
  { t: c[5], ...OLOW },
  { t: 28.6, ...OCU(0.1, 3.0) },
  // F7 CAMPO sin señal
  { t: c[6], pos: [BX, 2.0, 10], look: [BX, 2.2, 0], cut: true },
  { t: 30.2, ...CU(AXf, 1.2, 0.2, 3.2) },
  { t: 31.0, ...SKY(BX - 0.3) },
  { t: 31.8, ...CU(CXf, 1.2, -0.2, 3.2) },
  { t: 32.4, pos: [BX, 5.0, 10.5], look: [BX, 1.5, -1] },
  // F8 DESIERTO
  { t: c[7], pos: [RX, 2.2, 10.5], look: [RX, 2.4, 0], cut: true },
  { t: 33.9, pos: [RX - 0.5, 0.5, 5.5], look: [RX, 3.2, -6] },
  { t: 34.7, ...CU(RX - 0.8, 1.0, 0.2, 3.2) },
  { t: 35.4, ...CU(RX + 0.8, 1.0, -0.2, 3.2) },
  { t: 36.2, pos: [RX, 3.8, 7.5], look: [RX, 0.9, 1.0] },
  { t: 36.8, ...CU(RX - 0.8, 1.0, 0.1, 2.8) },
  // F9 PIZARRÓN
  { t: c[8], pos: [PX, 1.9, 10.4], look: [PX, 2.0, 0], cut: true },
  { t: 38.2, ...CU(PX - 1.35, 0.3, 0.2, 3.2) },
  { t: 39.0, pos: [PX - 1.5, 2.4, 3.2], look: [PX - 1.5, 2.4, -2.2] },
  { t: 39.8, ...CU(PX + 1.35, 0.3, -0.2, 3.2) },
  { t: 40.1, pos: [PX - 1.3, 2.4, 3.6], look: [PX - 1.3, 2.4, -2.2] },
  // F10
  { t: c[9], pos: [PX, 2.4, 3.2], look: [PX, 2.4, -2.2] },
  { t: 41.9, ...CU(PX - 1.35, 0.3, 0.2, 3.0) },
  { t: 42.7, pos: [PX, 1.6, 6.8], look: [PX, 1.4, 0.3] },
  { t: 43.5, ...CU(PX + 1.35, 0.3, -0.2, 3.0) },
  { t: 44.15, pos: [PX + 1.5, 2.4, 3.2], look: [PX + 1.5, 2.4, -2.2] },
  { t: 45.0, ...CU(PX - 1.35, 0.3, 0.2, 3.2) },
  { t: 45.8, pos: [PX, 4.0, 8.5], look: [PX, 1.0, 0.0] },
  // F11 CAMPO
  { t: c[10], pos: [BX, 1.9, 9.8], look: [BX, 2.3, 0], cut: true },
  { t: 47.6, ...SKY(BX - 0.4) },
  { t: 48.5, ...CU(AXf, 1.2, 0.2, 3.2) },
  { t: 49.3, ...CU(CXf, 1.2, -0.2, 3.2) },
  { t: 50.0, pos: [BX, 5.2, 11], look: [BX, 1.8, -2] },
  { t: 50.7, ...CU(AXf, 1.2, 0.1, 2.8) },
  { t: 51.2, ...SKY(BX) },
  // F12 OFICINA: el final vuelve al cuadro 0
  { t: c[11], ...OF0, cut: true },
  { t: 52.7, ...OCU(0.15) },
  { t: 53.5, ...ODET },
  { t: 54.3, ...OLOW },
  { t: 55.1, ...OCU(-0.1, 3.1) },
], { sway: 0.03, push: 0.09, move: 0.28 });

// ---------------- carteles ----------------
const Tg = (text, from, to, big = true, extra = {}) => tag({ text, big, off: [540, 230], from, to, ...extra });
const TgA = (text, from, to) => Tg(text, from, to, true, { off: [540, 230] });
TgA('Ohio, 1977', 0.05, 3.4);
TgA('¡Wow!', 3.55, c[1] + 0.35);
Tg('Radiotelescopio', c[1] + 0.4, T.espacio - 0.1);
Tg('Algo del espacio', T.espacio, T.nadie - 0.05);
Tg('Sin explicación', T.nadie, c[2] - 0.05);
Tg('Buscan vida', c[2] + 0.1, T.pronto - 0.1);
Tg('¡Señal fortísima!', T.pronto + 0.05, T.sag - 0.15);
Tg('Sagitario', T.sag - 0.1, c[3] - 0.05);
Tg('72 segundos', T.seten - 0.05, c[4] - 0.05);
Tg('Nadie lo notó', c[4] + 0.05, T.dias - 0.1);
Tg('Días después', T.dias - 0.05, T.astro + 0.6);
Tg('Intensidad enorme', T.inten - 0.1, T.rodeo - 0.2);
Tg('6EQUJ5', T.rodeo - 0.15, c[5] - 0.05);
Tg('Lo más raro…', c[5] + 0.05, c[6] - 0.05);
Tg('Nunca se repitió', T.nunca - 0.1, T.vez - 0.15);
Tg('Ni una vez', T.vez - 0.1, c[7] - 0.05);
Tg('Décadas buscando', T.dec - 0.1, T.nada - 0.15);
Tg('Y nada', T.nada - 0.1, c[8] - 0.05);
Tg('¿Un cometa?', T.com - 0.1, T.desc - 0.15);
Tg('Descartado', T.desc - 0.1, c[9] - 0.05);
Tg('Nube de hidrógeno', T.nube - 0.1, T.rec - 0.15);
Tg('Idea reciente', T.rec - 0.1, T.inter - 0.15);
Tg('¿Interferencia?', T.inter - 0.1, T.ning - 0.15);
Tg('Sin confirmar', T.ning - 0.1, c[10] - 0.05);
Tg('¿Alguien llamó?', T.alg - 0.1, T.prue - 0.25);
Tg('Sin pruebas', T.prue - 0.2, c[11] - 0.05);
Tg('Nadie sabe qué fue', c[11] + 0.1, T.rojo - 0.2);
Tg('¡Wow!', T.rojo - 0.1, END + 1);
tag({ text: 'Jerry Ehman', at: () => heads.a, off: [200, -300], from: T.astro - 0.05, to: T.astro + 1.1 });
tag({ text: 'Big Ear', at: () => tmp.set(BX + 2.4, 4.0, -8.3), off: [0, 0], from: 5.05, to: 5.95 });

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.45);
[0.8, 1.5, 2.2, 3.0].forEach(s => sfx(s, 'tap', 0.4));
sfx(T.pronto, 'riser_to', 0.7); sfx(T.pronto, 'boom', 0.45);
sfx(T.rodeo, 'tap', 0.4); sfx(T.circ + 0.35, 'thud', 0.45);
const esaT = at('esa', c[6]); sfx(esaT, 'riser_to', 1); sfx(esaT, 'boom', 0.55);
sfx(T.desc, 'tap', 0.4); sfx(T.rojo, 'boom', 0.4);

k.run(frame);
