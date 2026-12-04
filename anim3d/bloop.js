// Episodio (misterios): el Bloop. Un sonido submarino gravísimo captado en 1997 por los hidrófonos de la NOAA en el Pacífico sur;
// se imaginó un monstruo (y se lo asoció a Lovecraft), pero la NOAA lo atribuye a un sismo de hielo: un iceberg rompiéndose.
// Decorados lado a lado en x:  0 SALA de escucha (pantalla gigante, consola)   40 OCÉANO profundo (hidrófono con ojos, ballena, peces)
//   80 MAPA del Pacífico con los sensores   120 MUELLE de noche (la gente imagina monstruos)   160 ANTÁRTIDA (iceberg y pingüinos)
// Dramatización: el técnico, la colega y los pingüinos son inventados; la escena es una ilustración, no una reconstrucción.
//
// LISTA DE TOMAS (una cada ~1-2 s, con su acción)
//  SALA A (0-4,67)    0.0 general: el técnico entero, centrado, tapándose las orejas ante la onda enorme y la silueta del monstruo en la pantalla
//                     0.9 primer plano de su cara asustada   1.7 detalle de la pantalla (onda + silueta)   2.0 contrapicado: salta (golpe)
//                     2.9 primer plano, los auriculares tiemblan   3.7 medio, sobresalto
//  OCÉANO (4,67-6,31) 4.67 general: el hidrófono con ojos y los peces huyendo   5.5 primer plano del hidrófono, llegan las ondas
//  MAPA (6,31-9,34)   6.31 general del mapa, tres sensores pulsan   7.1 detalle de los sensores y las líneas   7.9 la técnica señala
//                     8.5 cara del técnico
//  OCÉANO (9,34-13,4) 9.34 general: una ballena pasa nadando   10.1 cara de la ballena   10.8 hidrófono mira   11.5 estalla una onda enorme
//                     12.0 cara de la ballena asustada   12.7 hidrófono sacudido
//  SALA B (13,4-18,0) 13.4 general: los dos, la onda sube de tono   14.2 detalle de la pantalla   15.0 cara de la colega   15.8 cara del técnico
//                     16.6 contrapicado de los dos   17.4 pantalla, aparece BLOOP
//  MUELLE (18,0-24,3) 18.0 general: dos personas con ?   18.8 cara 1   19.5 cara 2   20.3 piensan   21.3 burbuja: calamar   22.4 burbuja: ballena
//                     23.5 burbuja: monstruo
//  MAPA (24,3-30,2)   24.3 general, ? en el origen   25.3 detalle del pin   26.1 cara de la técnica   26.85 libro   27.6 contrapicado
//                     28.3 burbuja: ciudad hundida y criatura dormida   29.2 cara asustada
//  SALA C (30,2-34,9) 30.2 general: los dos escuchan   31.1 cara   31.9 pantalla con dos ondas parecidas   32.8 cara de la colega   33.7 pantalla
//                     34.3 los dos
//  ANTÁRTIDA (34,9-39,3) 34.9 general: iceberg y pingüinos   35.6 cara de un pingüino   36.2 contrapicado del iceberg (Era hielo)
//                     36.8 cara sobresaltada   37.5 grieta   38.1 general: se parte
//  OCÉANO (39,3-43,3) 39.3 general: ondas cruzan   40.1 cara del hidrófono   40.9 travelling   41.9 peces   42.6 hidrófono contento
//  MAPA (43,3-48,4)   43.3 general   44.0 detalle del origen   44.8 el pin pasa a iceberg   45.5 cara de la técnica   46.4 el técnico duda
//                     47.2 detalle del pin   47.9 contrapicado
//  SALA D (48,4-53,7) 48.4 general (monstruo en pantalla)   49.3 cara sonriente   50.1 pantalla con ✗   50.8 cara   51.5 contrapicado
//                     52.2 primer plano, se pone los auriculares   53.0 igual que el cuadro 0 (loop)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture } from '/lib/decor.js';

const k = await setup('bloop', { sky: [[0, '#2a5fa0'], [1, '#8ec8ea']], light: { ambient: 1.55, sun: 1.2 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const SA = 0, OC = 40, MP = 80, MU = 120, HI = 160;

// ---------------- tiempos ----------------
const T = {
  golpe: at('golpe', 0), sensores: at('sensores', c[1]), km: at('kil', c[1]), captan: at('captan', c[1]),
  ball: at('ballena', c[2]), no: at('no', c[2] + 0.2), fuerte: at('fuerte', c[2]),
  sonido: at('sonido', c[3]), minuto: at('minuto', c[3]), bloop: at('bloop', c[3]),
  nadie: at('nadie', c[4]), imagina: at('imagina', c[4]), calamar: at('calamar', c[4]), ball2: at('ballena', c[4]), monstruo: at('monstruo', c[4]),
  lugar: at('lugar', c[5]), lovecraft: at('lovecraft', c[5]), criatura: at('criatura', c[5]), terror: at('terror', c[5]),
  cientif: at('cient', c[6]), encontr: at('encontraron', c[6]), antartida: at('antartida', c[6]),
  era: at('era', c[7]), hielo: at('hielo', c[7]), iceberg: at('iceberg', c[7]), parti: at('partiendose', c[7]),
  sismo: at('sismo', c[8]), viajo: at('viajo', c[8]), km2: at('kilometros', c[8]),
  dos: at('dos', c[9]), noaa: at('noaa', c[9]), nunca: at('nunca', c[9]), compr: at('comprobar', c[9]),
  mons: at('monstruo', c[10]), nunca2: at('nunca', c[10]), tecnico: at('tecnico', c[10]), dudas: at('dudas', c[10]), sigue: at('sigue', c[10]), escuch: at('escuchando', c[10]),
};
const CUT_MAP = T.sensores - 0.05, CUT_HI = T.antartida - 0.1;
const inR = (t, a, b) => t >= a && t < b;
const SEG = {
  sa: t => inR(t, 0, c[1]) || inR(t, c[3], c[4]) || inR(t, c[6], CUT_HI) || t >= c[10],
  oc: t => inR(t, c[1], CUT_MAP) || inR(t, c[2], c[3]) || inR(t, c[8], c[9]),
  mp: t => inR(t, CUT_MAP, c[2]) || inR(t, c[5], c[6]) || inR(t, c[9], c[10]),
  mu: t => inR(t, c[4], c[5]),
  hi: t => inR(t, CUT_HI, c[8]),
};

// ---------------- piezas comunes ----------------
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const G = k.glyphAt;
const mk = o => { const t = makeToon(o); scene.add(t.root); return t; };
const ell = (parent, color, rx, ry, rz, x = 0, y = 0, z = 0, w = 0.02) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), flat(color)), w); m.scale.set(rx, ry, rz); m.position.set(x, y, z); parent.add(m); return m; };
const disc = (parent, color, r, x, y, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 18), basic(color)); m.position.set(x, y, z); parent.add(m); return m; };
const eyeAt = (parent, x, y, z, r = 0.1) => { disc(parent, 0x1e1428, r * 1.18, x, y, z); disc(parent, 0xffffff, r, x, y, z + 0.004); const p = disc(parent, 0x1e1428, r * 0.5, x, y, z + 0.008); return p; };
const tmp = V(0, 0, 0);
const qM = Array.from({ length: 5 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 4 }, () => k.glyph('!', '#ffd23a', 0.5));
const heads = { t: V(0, 0, 0), c: V(0, 0, 0), a: V(0, 0, 0), b: V(0, 0, 0) };
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
function headset(toon) {
  const g = new THREE.Group(); toon.head.add(g);
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.024, 8, 28, PI), basic(0x2b2f3a)));
  for (const s of [-1, 1]) { const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.09, 16), flat(0xe0a030)), 0.012); cup.rotation.z = PI / 2; cup.position.set(s * 0.325, 0, 0); g.add(cup); }
}
const backdrop = (cx, stops, y = 7, w = 44, h = 22, z = -17) => k.plane(scene, new THREE.MeshBasicMaterial({ map: cvTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([p, col]) => gr.addColorStop(p, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) }), w, h, cx, y, z);
const ears = (x, z, y = 1.42, s = 0.34) => ({ handL: V(x - s, y, z + 0.1), wL: 1, handR: V(x + s, y, z + 0.1), wR: 1 });
const lk = (x, y = 1.4) => V(x, y, 2.8);

// ---------------- personajes ----------------
const TECH = mk({ shirt: 0xe58a3a, hair: 0x3a2a1a, detail: ['collar', 'buttons'], trim: 0xf4f1e8 });
const COL = mk({ shirt: 0xf4f1e8, hair: 0x9a3a2a, detail: ['collar', 'buttons'], trim: 0x3b82c4 });
const PES = mk({ shirt: 0xf0c030, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'buttons'], trim: 0xc8793a });
const MUJ = mk({ shirt: 0xc8553d, hair: 0x23262d, detail: ['collar', 'apron'], trim: 0xf4f1e8 });
headset(TECH); headset(COL);

// =====================================================================================
// SALA de escucha (x = 0): pantalla gigante, consola, racks
// =====================================================================================
surface(scene, tex.stripes({ a: '#3d6e90', b: '#376688', dot: '#4a7ea0', n: 6 }, 20, 5.5), 44, 12, SA, 6, -2.4);
surface(scene, tex.tiles({ base: '#9aa7b8', line: '#76849a', n: 3 }, 14, 10), 44, 30, SA, 0.001, 0, true);
k.plane(scene, 0x2a4560, 44, 0.9, SA, 0.45, -2.38); k.plane(scene, INK, 44, 0.06, SA, 0.92, -2.36);
block(scene, 0x23262d, SA - 1.3, SA + 1.3, 1.45, 3.65, -2.3, -2.42, 0.03);
const SW = 540, SH = 472;
const scrCv = document.createElement('canvas'); scrCv.width = SW; scrCv.height = SH;
const scrTex = new THREE.CanvasTexture(scrCv); scrTex.colorSpace = THREE.SRGBColorSpace; scrTex.anisotropy = 4;
const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.1), new THREE.MeshBasicMaterial({ map: scrTex })); scr.position.set(SA, 2.55, -2.28); scene.add(scr);
const scrGlow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.4), new THREE.MeshBasicMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.12, depthWrite: false })); scrGlow.position.set(SA, 2.7, -2.25); scene.add(scrGlow);
function drawMonster(g, cx, cy, s, t, alpha) {
  g.save(); g.globalAlpha = alpha; g.fillStyle = '#081633'; g.strokeStyle = '#081633'; g.lineCap = 'round';
  g.beginPath(); g.ellipse(cx, cy - 70 * s, 52 * s, 100 * s, 0, 0, 7); g.fill();                  // manto
  g.beginPath(); g.ellipse(cx, cy + 15 * s, 70 * s, 48 * s, 0, 0, 7); g.fill();                  // cabeza
  g.lineWidth = 15 * s;
  for (let i = 0; i < 7; i++) { const a = (i - 3) / 3, x0 = cx + a * 55 * s, sw = Math.sin(t * 2.2 + i) * 18 * s;
    g.beginPath(); g.moveTo(x0, cy + 40 * s); g.bezierCurveTo(x0 + a * 40 * s + sw, cy + 90 * s, x0 + a * 70 * s - sw, cy + 120 * s, x0 + a * 95 * s + sw, cy + 165 * s); g.stroke(); }
  g.globalAlpha = Math.min(1, alpha * 1.4);
  for (const sx of [-1, 1]) { g.fillStyle = '#ffe14a'; g.beginPath(); g.arc(cx + sx * 30 * s, cy + 5 * s, 18 * s, 0, 7); g.fill(); g.fillStyle = '#081633'; g.beginPath(); g.arc(cx + sx * 30 * s, cy + 5 * s, 8 * s, 0, 7); g.fill(); }
  g.restore();
}
function drawScreen(t) {
  const g = scrCv.getContext('2d'), W = SW, H = SH;
  const A = inR(t, 0, c[1]) || t >= c[10], B = inR(t, c[3], c[4]), C = inR(t, c[6], CUT_HI);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#102a66'); gr.addColorStop(0.22, '#14408a'); gr.addColorStop(0.7, '#1f86c0'); gr.addColorStop(1, '#2aa0d0');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, H * i / 6); g.lineTo(W, H * i / 6); g.stroke(); } for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(W * i / 8, 0); g.lineTo(W * i / 8, H); g.stroke(); }
  g.fillStyle = '#e0c47c'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.86); for (let i = 0; i <= 10; i++) g.lineTo(i * W / 10, H * (0.86 + 0.03 * Math.sin(i * 1.7))); g.lineTo(W, H); g.fill();
  // monstruo imaginado (silueta caricaturesca): aparece en el cuadro 0, desaparece cuando se dice que nunca existió, y vuelve para el loop
  let ma = 0; if (t < c[1]) ma = 0.95; else if (t >= c[10]) ma = t < T.nunca2 + 0.5 ? 0.95 : t < T.tecnico ? 0.95 * (1 - prog(t, T.nunca2 + 0.5, T.tecnico - 0.2)) : t < T.escuch ? 0 : 0.95 * prog(t, T.escuch + 0.2, T.escuch + 0.9);
  if (ma > 0.01) drawMonster(g, W * 0.5, H * 0.66, 0.78 + 0.03 * Math.sin(t * 3), t, ma);
  // onda
  let amp = 0, mode = 'big';
  if (A) { mode = 'big'; amp = t < c[1] ? 0.95 + 0.05 * Math.sin(t * 9) : t < T.nunca2 ? 0.1 : t < T.escuch ? 0.1 : 0.1 + 0.85 * prog(t, T.escuch + 0.1, T.escuch + 0.8); if (t >= c[10] && t < T.escuch) amp = 0.1; }
  else if (B) { mode = 'chirp'; amp = 0.6; } else if (C) { mode = 'cmp'; amp = 0.55; }
  const drawWave = (y0, a, col, lw, chirp, off = 0) => {
    for (const [stroke, width] of [['#081633', lw + 8], [col, lw]]) {
      g.strokeStyle = stroke; g.lineWidth = width; g.lineJoin = 'round'; g.beginPath();
      for (let x = 0; x <= W; x += 3) { const u = x / W; const ph = chirp ? 2 * PI * (2 * u + 14 * u * u) * 0.9 - t * 7 + off : 2 * PI * 5.5 * u + t * 22 + off; const env = chirp ? 0.45 + 0.55 * Math.sin(PI * Math.min(1, u * 1.1)) ** 0.6 : 1;
        const y = y0 - a * 78 * env * Math.sin(ph); x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
  };
  if (mode === 'big') drawWave(H * 0.5, amp, '#e8fbff', 9, false);
  else if (mode === 'chirp') drawWave(H * 0.5, amp, '#e8fbff', 9, true);
  else { drawWave(H * 0.4, amp * 0.7, '#e8fbff', 8, true); drawWave(H * 0.68, amp * 0.7, '#ffe14a', 8, true, 0.4); }
  // ✗ rojo sobre el monstruo
  if (t >= T.nunca2 - 0.1 && t < T.tecnico) { const u = back(lin(t, T.nunca2 - 0.1, T.nunca2 + 0.25)); g.save(); g.translate(W / 2, H * 0.62); g.scale(u, u); g.lineCap = 'round'; for (const [col, w] of [['#081633', 50], ['#ff3a3a', 34]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(-95, -95); g.lineTo(95, 95); g.moveTo(95, -95); g.lineTo(-95, 95); g.stroke(); } g.restore(); }
  // título + REC
  g.fillStyle = '#0c2258'; g.fillRect(0, 0, W, 100);
  g.fillStyle = '#e8fbff'; g.font = '800 30px Montserrat'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('HIDRÓFONO', 22, 30);
  if (Math.sin(t * 6) > -0.3) { g.fillStyle = '#ff3a3a'; g.beginPath(); g.arc(W - 120, 29, 11, 0, 7); g.fill(); } g.fillStyle = '#ff7a7a'; g.textAlign = 'left'; g.fillText('REC', W - 98, 30);
  g.strokeStyle = '#081633'; g.lineWidth = 16; g.strokeRect(0, 0, W, H);
  scrTex.needsUpdate = true;
}
// consola con perillas, mini pantalla y luces
block(scene, 0x4a5a6e, SA - 1.7, SA + 1.7, 0, 0.82, -0.5, -1.4, 0.02); block(scene, 0x2f3a4a, SA - 1.8, SA + 1.8, 0.82, 0.9, -0.4, -1.5, 0.02);
const leds = [];
for (let i = 0; i < 9; i++) { const l = k.plane(scene, [0x59c36a, 0xffd23a, 0xff5a4a][i % 3], 0.1, 0.1, SA - 1.4 + i * 0.35, 0.96, -0.62); l.rotation.x = -0.9; leds.push(l); }
for (let i = 0; i < 5; i++) { const kb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12), flat(0xe8e2cf)), 0.01); kb.position.set(SA - 1.1 + i * 0.55, 0.94, -0.8); scene.add(kb); }
picture(scene, 0.9, 0.55, SA - 1.25, 1.2, -0.62, (g, W, H) => { g.fillStyle = '#0d2a33'; g.fillRect(0, 0, W, H); g.strokeStyle = '#59e07a'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x < W; x += 4) { const y = H / 2 + Math.sin(x * 0.13) * 40 * Math.sin(x * 0.02 + 0.6); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); }, 256);
// racks de equipo y reloj
for (const sx of [-3.3, 3.3]) { block(scene, 0x39475a, SA + sx - 0.6, SA + sx + 0.6, 0, 2.7, -1.5, -2.25, 0.02);
  for (let i = 0; i < 4; i++) { block(scene, 0x56677d, SA + sx - 0.5, SA + sx + 0.5, 0.25 + i * 0.6, 0.7 + i * 0.6, -1.45, -1.55, 0.01); for (let j = 0; j < 4; j++) leds.push(k.plane(scene, [0x59c36a, 0xffd23a, 0xff5a4a, 0x6ad0ff][(i + j) % 4], 0.07, 0.07, SA + sx - 0.3 + j * 0.2, 0.48 + i * 0.6, -1.44)); } }
picture(scene, 0.7, 0.7, SA - 2.25, 3.4, -2.35, (g, W) => { g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 2, 0, 7); g.fill(); g.fillStyle = '#f6efd8'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 14, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.moveTo(W / 2, W / 2); g.lineTo(W / 2, 30); g.moveTo(W / 2, W / 2); g.lineTo(W / 2 + 34, W / 2 + 18); g.stroke(); }, 128);
{ const mug = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.12, 12), flat(0xe8665c)), 0.01); mug.position.set(SA + 1.35, 0.96, -0.9); scene.add(mug); }

// =====================================================================================
// OCÉANO profundo (x = 40): luz, arena, algas, corales, hidrófono con ojos, ballena, peces, burbujas
// =====================================================================================
backdrop(OC, [[0, '#7fd4f2'], [0.5, '#2f96d0'], [1, '#1b6aa8']], 6, 44, 22);
{ const sandT = cvTex(512, 512, (g, W) => { g.fillStyle = '#e6cf94'; g.fillRect(0, 0, W, W); for (let i = 0; i < 90; i++) { g.fillStyle = i % 3 ? '#f0dba4' : '#d2b87a'; g.beginPath(); g.ellipse(rnd() * W, rnd() * W, 18 + rnd() * 50, 3 + rnd() * 6, 0, 0, 7); g.fill(); } for (let i = 0; i < 120; i++) { g.fillStyle = '#b89a62'; g.fillRect(rnd() * W, rnd() * W, 3, 3); } });
  sandT.wrapS = sandT.wrapT = THREE.RepeatWrapping; sandT.repeat.set(9, 5); surface(scene, sandT, 44, 30, OC, 0, -1, true); }
for (const [dx, r, col] of [[-9, 4, 0x2c88c4], [-1, 5, 0x3496cf], [8, 4.2, 0x2c88c4]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 36), basic(col)); h.scale.y = 0.4; h.position.set(OC + dx, 0, -13); scene.add(h); }
const weeds = [];
function weed(x, z, h, col, n = 3) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  for (let i = 0; i < n; i++) { const bw = 0.16, hh = h * (0.8 + 0.2 * (i % 2)), pts = [[-bw, 0], [-bw * 0.6, hh * 0.35], [-bw * 0.3, hh * 0.7], [0, hh], [bw * 0.5, hh * 0.65], [bw * 0.7, hh * 0.3], [bw, 0]]; const b = k.poly(g, pts, col, 0.03); b.position.set((i - (n - 1) / 2) * 0.22, 0, 0.02 * i); b.userData.i = i; weeds.push(b); }
}
const coral = (x, z, col, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); for (const [dx, h, r] of [[0, 0.55, 0.11], [-0.2, 0.38, 0.09], [0.2, 0.42, 0.09]]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, h * s, 10), flat(col)), 0.012); b.position.set(dx * s, h * s / 2, 0); g.add(b); const tp = ell(g, col, r, r, r, dx * s, h * s, 0, 0.012); } };
const rock = (x, z, s, col = 0x7a8aa0) => { ell(scene, col, 0.6 * s, 0.4 * s, 0.4 * s, x, 0.18 * s, z, 0.02); };
weed(OC - 3.0, -1.6, 2.4, 0x3fa05a); weed(OC + 3.2, -1.8, 2.8, 0x4fb066, 4); weed(OC - 1.8, -3.0, 3.2, 0x3fa05a); weed(OC + 1.8, -3.4, 2.2, 0x56b86a); weed(OC - 4.5, -2.4, 2.6, 0x4fb066, 4); weed(OC + 4.6, -3.0, 3.0, 0x3fa05a);
coral(OC - 2.4, 0.3, 0xf07a9a); coral(OC + 2.6, 0.5, 0xf0a05a, 1.1); coral(OC - 0.5, -1.4, 0xd0609a, 0.9); coral(OC + 0.9, -1.0, 0xf07a9a, 0.8); coral(OC - 3.6, -0.6, 0xf0a05a);
rock(OC - 1.6, -0.6, 1.0); rock(OC + 3.4, -0.3, 0.8); rock(OC + 0.2, -2.2, 1.3); rock(OC - 3.4, -2.0, 1.1, 0x6a7a90);
for (const [dx, x2] of [[-2.2, 0.25], [1.8, -0.2]]) { const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 11), new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.1, depthWrite: false })); ray.position.set(OC + dx, 5.2, -5); ray.rotation.z = x2; scene.add(ray); }
// hidrófono con ojos (un personaje): cable, cuerpo de acero con franjas, ojos y antenita
const HYX = OC + 1.05, HYY = 1.95;
const hydro = new THREE.Group(); hydro.position.set(HYX, HYY, 0); scene.add(hydro);
{ const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.78, 8, 20), flat(0xb4bfce)), 0.026); hydro.add(body);
  for (const y of [-0.38, 0.4]) { const band = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.1, 22), flat(0xf0c030)), 0.012); band.position.y = y; hydro.add(band); }
  const cap = ell(hydro, 0x56677d, 0.2, 0.12, 0.2, 0, 0.78, 0, 0.012);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 9, 8), INK); cable.position.y = 0.8 + 4.5; hydro.add(cable);
  for (const s of [-1, 1]) { const ear = ell(hydro, 0x56677d, 0.09, 0.2, 0.09, s * 0.36, 0.1, 0, 0.012); }
  hydro.userData.eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.14, 0.2, 0.3); hydro.add(e); disc(e, 0x1e1428, 0.118, 0, 0, 0); disc(e, 0xffffff, 0.1, 0, 0, 0.004); const p = disc(e, 0x1e1428, 0.05, 0, 0, 0.008); return { e, p }; });
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 14, PI), INK); mouth.position.set(0, -0.02, 0.33); mouth.rotation.z = PI; hydro.add(mouth); hydro.userData.mouth = mouth; }
// ballena azul caricaturesca (mira a la derecha, el ojo del lado de la cámara)
const whale = new THREE.Group(); scene.add(whale);
{ ell(whale, 0x4f7fc0, 1.9, 0.78, 0.78, 0, 0, 0, 0.03); ell(whale, 0xbfd9f0, 1.8, 0.45, 0.7, 0.1, -0.3, 0.1, 0.0);
  const tail = new THREE.Group(); tail.position.set(-1.8, 0.05, 0); whale.add(tail); whale.userData.tail = tail;
  ell(tail, 0x4f7fc0, 0.7, 0.2, 0.3, -0.45, 0, 0, 0.02); const fl1 = ell(tail, 0x4f7fc0, 0.3, 0.55, 0.14, -0.9, 0.35, 0, 0.02), fl2 = ell(tail, 0x4f7fc0, 0.3, 0.55, 0.14, -0.9, -0.3, 0, 0.02); fl1.rotation.z = -0.5; fl2.rotation.z = 0.5;
  const fin = ell(whale, 0x3f6fb0, 0.5, 0.18, 0.12, 0.2, -0.55, 0.65, 0.02); fin.rotation.z = 0.5;
  const w = new THREE.Group(); w.position.set(1.15, 0.2, 0.74); whale.add(w); disc(w, 0x1e1428, 0.2, 0, 0, 0); disc(w, 0xffffff, 0.17, 0, 0, 0.004); const wp = disc(w, 0x1e1428, 0.085, 0.03, 0, 0.008); whale.userData.pupil = wp; whale.userData.eye = w;
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 6, 16, 1.2), INK); mouth.position.set(1.4, -0.15, 0.75); mouth.rotation.z = PI + 0.2; mouth.rotation.y = 0.2; whale.add(mouth); }
whale.scale.setScalar(0.5);
// peces de fondo
const fishes = Array.from({ length: 9 }, (_, i) => { const g = new THREE.Group(); scene.add(g); const col = [0xffb02e, 0xff6a4a, 0xf0e04a][i % 3]; ell(g, col, 0.3, 0.17, 0.14, 0, 0, 0, 0.015); const tl = k.poly(g, [[-0.26, 0], [-0.52, 0.17], [-0.52, -0.17]], col, 0.02); tl.position.z = 0.0; g.userData.tail = tl; eyeAt(g, 0.14, 0.04, 0.13, 0.045); g.userData = { tail: tl, i, y0: 0.9 + (i * 0.37) % 3.2, z: -0.8 - (i % 4) * 0.7, spd: 0.35 + (i % 3) * 0.12, dir: i % 2 ? 1 : -1, s: 0.8 + (i % 3) * 0.25 }; return g; });
const bubbles = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.7 })); m.userData = { x: OC - 3 + (i * 1.7) % 6.2, ph: i / 14, z: (i % 3) * 0.5 - 0.3 }; scene.add(m); return m; });
// anillos de sonido (radio 1, línea fina; se escalan)
const rings = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.0, 56), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
let ringN = 0;
const ringAt = (x, y, z, r, op, col = 0xffffff) => { const m = rings[ringN++ % rings.length]; m.visible = op > 0.02; if (!m.visible) return; m.position.set(x, y, z); m.scale.setScalar(Math.max(r, 0.01)); m.material.opacity = op; m.material.color.setHex(col); };

// =====================================================================================
// MAPA del Pacífico (x = 80): pizarra con el mapa, sensores y el punto de origen
// =====================================================================================
surface(scene, tex.stripes({ a: '#efe0b8', b: '#e6d4a6', dot: '#d9bd84', n: 6 }, 20, 5.5), 44, 12, MP, 6, -2.4);
surface(scene, tex.planks({ base: '#a8743f', line: '#6b4524', n: 8, seed: 3 }, 10, 7), 44, 30, MP, 0.001, 0, true);
k.plane(scene, 0x6b4a2a, 44, 0.9, MP, 0.45, -2.38); k.plane(scene, INK, 44, 0.06, MP, 0.92, -2.36);
const MB = MP + 0.1, MBY = 2.45, MBW = 3.4, MBH = 2.6;
block(scene, 0x5a3a22, MB - 1.85, MB + 1.85, MBY - 1.4, MBY + 1.4, -2.28, -2.4, 0.03);
const mapU = (u, v) => V(MB + (u - 0.5) * MBW, MBY + (0.5 - v) * MBH, -2.2);
picture(scene, MBW, MBH, MB, MBY, -2.22, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7fc4ea'); gr.addColorStop(1, '#a8dcf2'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 3; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(W * i / 8, 0); g.lineTo(W * i / 8, H); g.stroke(); } for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, H * i / 6); g.lineTo(W, H * i / 6); g.stroke(); }
  const land = (pts, col) => { g.beginPath(); pts.forEach(([u, v], i) => i ? g.lineTo(u * W, v * H) : g.moveTo(u * W, v * H)); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); };
  land([[0.70, 0.0], [1.0, 0.0], [1.0, 0.3], [0.9, 0.36], [0.84, 0.32], [0.8, 0.22], [0.72, 0.13]], '#d2bb7e');
  land([[0.84, 0.32], [0.9, 0.36], [0.93, 0.42], [0.88, 0.45]], '#d2bb7e');
  land([[0.88, 0.42], [1.0, 0.44], [1.0, 0.64], [0.95, 0.8], [0.915, 0.93], [0.885, 0.8], [0.865, 0.55]], '#cfb877');
  land([[0.0, 0.0], [0.4, 0.0], [0.36, 0.14], [0.28, 0.24], [0.18, 0.3], [0.1, 0.22], [0.0, 0.2]], '#d2bb7e');
  land([[0.12, 0.6], [0.28, 0.56], [0.34, 0.7], [0.22, 0.79], [0.12, 0.72]], '#d9c488');
  land([[0.0, 0.95], [0.12, 0.93], [0.25, 0.96], [0.4, 0.93], [0.55, 0.96], [0.7, 0.93], [0.85, 0.96], [1.0, 0.93], [1.0, 1.0], [0.0, 1.0]], '#f4f8fc');
  g.strokeStyle = '#1e1428'; g.lineWidth = 16; g.strokeRect(0, 0, W, H);
}, 768);
const ORI = mapU(0.78, 0.84), SEN = [mapU(0.80, 0.40), mapU(0.80, 0.55), mapU(0.58, 0.47)];
const senM = SEN.map(p => { const g = new THREE.Group(); g.position.set(p.x, p.y, -2.17); scene.add(g); disc(g, 0x1e1428, 0.13, 0, 0, 0); disc(g, 0xffffff, 0.1, 0, 0, 0.004); disc(g, 0xe0302a, 0.065, 0, 0, 0.008); return g; });
const senRing = SEN.map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 32), new THREE.MeshBasicMaterial({ color: 0xe0302a, transparent: true, depthWrite: false })); m.position.z = -2.16; scene.add(m); return m; });
const senLine = SEN.map(p => { const d = Math.hypot(ORI.x - p.x, ORI.y - p.y), m = new THREE.Mesh(new THREE.PlaneGeometry(d, 0.045), new THREE.MeshBasicMaterial({ color: 0xe0302a })); m.position.set((p.x + ORI.x) / 2, (p.y + ORI.y) / 2, -2.19); m.rotation.z = Math.atan2(ORI.y - p.y, ORI.x - p.x); scene.add(m); return m; });
const senDot = SEN.map(() => Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.z = -2.15; scene.add(m); return m; }));
const oriRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 32), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, depthWrite: false })); oriRing.position.set(ORI.x, ORI.y, -2.16); scene.add(oriRing);
const oriIce = new THREE.Group(); oriIce.position.set(ORI.x, ORI.y, -2.14); scene.add(oriIce);
{ const a = k.poly(oriIce, [[-0.28, -0.18], [-0.12, 0.1], [0.0, 0.26], [0.16, 0.08], [0.3, -0.18]], 0xf4fbff, 0.035); const b = k.poly(oriIce, [[-0.12, 0.1], [0.0, 0.26], [0.04, -0.18], [-0.1, -0.18]], 0xbfe0f5, 0.0); b.position.z = 0.005; }
const book = new THREE.Group(); scene.add(book);
{ block(book, 0x5a3a8a, -0.27, 0.27, -0.2, 0.2, 0.04, -0.04, 0.012); const sg = k.sign('LOVECRAFT', 0.46, 0.14, { bg: '#e8d28a', fg: '#2a1a4a' }); sg.position.set(0, 0.04, 0.05); book.add(sg); }

// =====================================================================================
// MUELLE de noche (x = 120): dos personas que imaginan monstruos
// =====================================================================================
backdrop(MU, [[0, '#4a5ab0'], [0.4, '#8f7cc0'], [0.7, '#e0a2b8'], [1, '#f6d0b8']], 7, 44, 24);
for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.05 + rnd() * 0.05, 6), basic(0xffffff)); s.position.set(MU - 16 + rnd() * 32, 6 + rnd() * 9, -16.5); scene.add(s); }
{ const mo = new THREE.Mesh(new THREE.CircleGeometry(0.9, 30), basic(0xfff4c2)); mo.position.set(MU - 3.6, 8.2, -16); scene.add(mo); }
k.plane(scene, 0x3f72b8, 44, 16, MU, 0.001, -9, true);
const waves = []; for (let i = 0; i < 18; i++) { const m = k.plane(scene, 0x8fb8e8, 1.4, 0.07, MU - 9 + i * 1.1, 0.02, -2.2 - (i % 6) * 1.2, true); waves.push(m); }
surface(scene, tex.planks({ base: '#a8743f', line: '#6b4524', n: 8, seed: 12 }, 12, 4), 44, 5.5, MU, 0.004, 1.9, true);
for (let i = -3; i <= 3; i++) { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.3, 10), flat(0x6a4a2a)), 0.014); p.position.set(MU + i * 1.6, 0.65, -0.7); scene.add(p); }
block(scene, 0x8a5a30, MU - 11, MU + 11, 0.95, 1.05, -0.62, -0.78, 0.01);
{ const lp = new THREE.Group(); lp.position.set(MU + 2.9, 0, -0.9); scene.add(lp); block(lp, 0x2b2f3a, -0.05, 0.05, 0, 2.5, 0.05, -0.05, 0.01); const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), flat(0xffe9a3)), 0.015); hd.position.y = 2.6; lp.add(hd);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(1.0, 28), new THREE.MeshBasicMaterial({ color: 0xffe9a3, transparent: true, opacity: 0.28, depthWrite: false })); gl.position.set(MU + 2.9, 2.6, -0.8); scene.add(gl); }
{ const bt = new THREE.Group(); bt.position.set(MU - 4.2, 0.1, -5); scene.add(bt); block(bt, 0xc8443a, -0.9, 0.9, 0, 0.35, 0.3, -0.3, 0.02); block(bt, 0xf4f1e8, -0.3, 0.4, 0.35, 0.75, 0.2, -0.2, 0.02); const m = block(bt, 0x6b4524, 0.0, 0.04, 0.75, 1.7, 0.02, -0.02, 0.01); }
// burbuja de pensamiento: nube + tres dibujos que van apareciendo
const BUB = new THREE.Group(); BUB.position.set(MU, 3.3, 0.4); scene.add(BUB);
function cloudPic(w, h) { return picture(BUB, w, h, 0, 0, 0, (g, W, H) => { g.fillStyle = '#ffffff'; g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.lineJoin = 'round'; for (const pass of [0, 1]) { for (const [u, v, rx, ry] of [[0.5, 0.5, 0.42, 0.4], [0.2, 0.5, 0.2, 0.3], [0.8, 0.5, 0.2, 0.3], [0.35, 0.2, 0.24, 0.2], [0.65, 0.2, 0.24, 0.2], [0.35, 0.8, 0.24, 0.2], [0.65, 0.8, 0.24, 0.2]]) { g.beginPath(); g.ellipse(u * W, v * H, rx * W, ry * H, 0, 0, 7); if (pass) g.fill(); else g.stroke(); } } }, 512); }
const bubCloud = cloudPic(3.0, 2.5); bubCloud.position.z = 0;
const bubPics = [
  picture(BUB, 1.8, 1.45, 0, 0, 0.02, (g, W, H) => {                                   // calamar gigante
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#bfe6f7'); gr.addColorStop(1, '#6fb6e0'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#d0506a'; g.strokeStyle = '#1e1428'; g.lineWidth = 9; g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a = (i - 3) / 3; g.beginPath(); g.moveTo(W * 0.5 + a * 40, H * 0.55); g.bezierCurveTo(W * 0.5 + a * 90, H * 0.75, W * 0.5 + a * 60 + 30, H * 0.85, W * 0.5 + a * 130, H * 0.97); g.lineWidth = 16; g.strokeStyle = '#1e1428'; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#d0506a'; g.stroke(); }
    g.lineWidth = 9; g.strokeStyle = '#1e1428'; g.beginPath(); g.moveTo(W * 0.5, H * 0.04); g.quadraticCurveTo(W * 0.74, H * 0.3, W * 0.62, H * 0.58); g.lineTo(W * 0.38, H * 0.58); g.quadraticCurveTo(W * 0.26, H * 0.3, W * 0.5, H * 0.04); g.fill(); g.stroke();
    for (const sx of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(W * 0.5 + sx * 36, H * 0.5, 26, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W * 0.5 + sx * 36, H * 0.5, 11, 0, 7); g.fill(); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 384),
  picture(BUB, 1.8, 1.45, 0, 0, 0.02, (g, W, H) => {                                   // ballena colosal con un barquito al lado
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#bfe6f7'); gr.addColorStop(1, '#4f9ad0'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#1e1428'; g.lineWidth = 9; g.fillStyle = '#5a7fb8'; g.beginPath(); g.ellipse(W * 0.5, H * 0.58, W * 0.46, H * 0.3, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#c4dcf0'; g.beginPath(); g.ellipse(W * 0.5, H * 0.7, W * 0.4, H * 0.14, 0, 0, PI); g.fill(); g.stroke();
    g.fillStyle = '#5a7fb8'; g.beginPath(); g.moveTo(W * 0.06, H * 0.5); g.lineTo(0, H * 0.22); g.lineTo(W * 0.14, H * 0.38); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(W * 0.74, H * 0.48, 22, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W * 0.76, H * 0.48, 9, 0, 7); g.fill();
    g.fillStyle = '#c8443a'; g.fillRect(W * 0.16, H * 0.12, 50, 16); g.strokeRect(W * 0.16, H * 0.12, 50, 16); g.fillStyle = '#fff'; g.fillRect(W * 0.16 + 24, H * 0.04, 4, 10);
    g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 384),
  picture(BUB, 1.8, 1.45, 0, 0, 0.02, (g, W, H) => {                                   // monstruo caricaturesco con tentáculos y un solo ojo
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a7f8a'); gr.addColorStop(1, '#1f4a5a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#1e1428'; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = (i - 2.5) / 2.5; g.beginPath(); g.moveTo(W * 0.5 + a * 50, H * 0.62); g.bezierCurveTo(W * 0.5 + a * 110, H * 0.8, W * 0.5 + a * 70 - 30, H * 0.9, W * 0.5 + a * 150, H * 0.98); g.lineWidth = 22; g.strokeStyle = '#1e1428'; g.stroke(); g.lineWidth = 14; g.strokeStyle = '#6ab04a'; g.stroke(); }
    g.lineWidth = 9; g.strokeStyle = '#1e1428'; g.fillStyle = '#6ab04a'; g.beginPath(); g.ellipse(W * 0.5, H * 0.42, W * 0.3, H * 0.3, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(W * 0.5, H * 0.34, 46, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c8443a'; g.beginPath(); g.arc(W * 0.5, H * 0.34, 20, 0, 7); g.fill(); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W * 0.5, H * 0.34, 9, 0, 7); g.fill();
    g.fillStyle = '#4a0a1a'; g.beginPath(); g.moveTo(W * 0.34, H * 0.56); g.quadraticCurveTo(W * 0.5, H * 0.68, W * 0.66, H * 0.56); g.quadraticCurveTo(W * 0.5, H * 0.6, W * 0.34, H * 0.56); g.fill(); g.stroke();
    g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(W * (0.38 + i * 0.06), H * 0.575); g.lineTo(W * (0.405 + i * 0.06), H * 0.63); g.lineTo(W * (0.43 + i * 0.06), H * 0.575); g.fill(); }
    g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 384),
];
const bubDots = [[-0.55, -1.45, 0.12], [-0.4, -1.75, 0.18], [-0.2, -2.05, 0.26]].map(([x, y, r]) => { const m = new THREE.Group(); BUB.add(m); disc(m, 0x1e1428, r * 1.2, x, y, 0); disc(m, 0xffffff, r, x, y, 0.004); return m; });
// bubble en el mapa (ciudad hundida de Lovecraft) comparte la nube: otra copia
const BUB2 = new THREE.Group(); BUB2.position.set(MB - 0.1, 3.55, -0.2); scene.add(BUB2);
{ const cl = cloudPic(3.0, 2.5); BUB2.add(cl); BUB.remove(cl); BUB2.add(cl); cl.position.set(0, 0, 0); }
const cityPic = picture(BUB2, 1.8, 1.45, 0, 0, 0.02, (g, W, H) => {                      // ciudad hundida con torres torcidas y una criatura dormida
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3f8a9a'); gr.addColorStop(1, '#1f4f6a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.lineJoin = 'round';
  [[0.08, 0.34, 0.14], [0.26, 0.2, 0.15], [0.6, 0.26, 0.14], [0.8, 0.38, 0.14]].forEach(([u, v, w], i) => { g.fillStyle = ['#7a9a8a', '#8aaa98', '#6a8a7a', '#7a9a8a'][i]; g.beginPath(); g.moveTo(u * W, H * 0.8); g.lineTo(u * W + (i % 2 ? 8 : -8), v * H); g.lineTo((u + w) * W + (i % 2 ? 8 : -8), v * H); g.lineTo((u + w) * W, H * 0.8); g.closePath(); g.fill(); g.stroke(); });
  g.fillStyle = '#5a7a6a'; g.fillRect(0, H * 0.8, W, H * 0.2); g.strokeRect(0, H * 0.8, W, H * 0.2);
  g.fillStyle = '#6ab04a'; g.beginPath(); g.ellipse(W * 0.5, H * 0.62, W * 0.2, H * 0.17, 0, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 7; for (const sx of [-1, 1]) { g.beginPath(); g.arc(W * 0.5 + sx * 28, H * 0.6, 12, 0.2, PI - 0.2); g.stroke(); }
  g.fillStyle = '#1e1428'; g.font = '800 40px Montserrat'; g.fillText('z', W * 0.68, H * 0.45); g.font = '800 30px Montserrat'; g.fillText('z', W * 0.76, H * 0.36);
  g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 384);
const bubDots2 = [[-0.5, -1.45, 0.12], [-0.35, -1.75, 0.18], [-0.15, -2.05, 0.26]].map(([x, y, r]) => { const m = new THREE.Group(); BUB2.add(m); disc(m, 0x1e1428, r * 1.2, x, y, 0); disc(m, 0xffffff, r, x, y, 0.004); return m; });

// =====================================================================================
// ANTÁRTIDA (x = 160): iceberg que se parte, mar, témpano de pingüinos
// =====================================================================================
backdrop(HI, [[0, '#7cc4ee'], [0.55, '#c4e6f8'], [1, '#f2fbff']], 6, 44, 22);
k.plane(scene, 0x2f86c4, 44, 22, HI, 0.001, -6, true);
const seaStrips = []; for (let i = 0; i < 20; i++) seaStrips.push(k.plane(scene, 0xbfe6fa, 1.6, 0.07, HI - 9 + (i * 1.0), 0.02, -1.5 - (i % 7) * 1.5, true));
for (const [dx, w, h] of [[-8, 3, 1.6], [-3, 4, 2.4], [6, 3.2, 1.8], [10, 3, 2.2]]) { const f = k.poly(scene, [[-w / 2, 0], [-w * 0.3, h], [0, h * 0.7], [w * 0.3, h * 1.1], [w / 2, 0]], 0xe8f6ff, 0.05); f.position.set(HI + dx, 0, -12); }
const floe = new THREE.Group(); scene.add(floe);
{ block(floe, 0xeaf6ff, HI - 2.8, HI + 2.8, -0.35, 0.05, 3.6, -0.6, 0.03); block(floe, 0xc4e2f5, HI - 2.8, HI + 2.8, -0.35, -0.15, 3.6, -0.6, 0.0); }
const BERG_Z = -3.6; const bergL = new THREE.Group(), bergR = new THREE.Group(); bergL.position.set(HI, 0, BERG_Z); bergR.position.set(HI, 0, BERG_Z); scene.add(bergL, bergR);
{ // contorno del iceberg: [x, y] de izquierda a derecha; la grieta en zigzag lo separa en dos mitades
  const crack = [[0.1, 4.6], [-0.15, 4.0], [0.15, 3.3], [-0.12, 2.6], [0.14, 1.9], [-0.1, 1.2], [0.08, 0.6], [0, 0]];
  const left = [[-2.2, 0], [-2.0, 1.2], [-1.4, 2.4], [-0.9, 3.0], [-0.5, 4.0], ...crack.slice(0, 1).map(p => [p[0], p[1]])];
  const poly = (grp, pts, col) => k.poly(grp, pts, col, 0.055);
  poly(bergL, [[-2.2, 0], [-2.0, 1.2], [-1.4, 2.4], [-0.9, 3.0], [-0.5, 4.0], ...crack], 0xf4fbff);
  poly(bergR, [[2.3, 0], [2.0, 1.3], [1.5, 2.2], [1.0, 3.2], [0.6, 3.8], ...crack], 0xe6f4ff);
  const f1 = k.poly(bergL, [[-2.0, 1.2], [-1.4, 2.4], [-0.9, 3.0], [-1.0, 1.7], [-1.5, 1.0]], 0xc4e2f5, 0.0); f1.position.z = 0.01;
  const f2 = k.poly(bergL, [[-0.9, 3.0], [-0.5, 4.0], [-0.1, 3.4], [-0.3, 2.2]], 0xd4eaf8, 0.0); f2.position.z = 0.01;
  const f3 = k.poly(bergR, [[1.5, 2.2], [1.0, 3.2], [0.6, 3.8], [0.9, 2.4], [1.3, 1.4]], 0xc0dff4, 0.0); f3.position.z = 0.01;
  const f4 = k.poly(bergR, [[2.3, 0], [2.0, 1.3], [1.6, 1.0], [1.7, 0.2]], 0xb4d6ee, 0.0); f4.position.z = 0.01; }
const crackLine = new THREE.Group(); crackLine.position.set(HI, 0, BERG_Z + 0.05); scene.add(crackLine);
{ const pts = [[0.1, 4.6], [-0.15, 4.0], [0.15, 3.3], [-0.12, 2.6], [0.14, 1.9], [-0.1, 1.2], [0.08, 0.6], [0, 0]]; k.stroke(crackLine, pts, 0.09, false, 0.02); crackLine.userData.n = pts.length; }
const iceChunks = Array.from({ length: 8 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), flat(0xeaf6ff)), 0.02); m.visible = false; m.userData = { vx: (i - 3.5) * 0.35, vy: 2 + (i % 3) * 0.7 }; scene.add(m); return m; });
const splash = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });
const sparkles = Array.from({ length: 5 }, () => k.glyph('✦', '#ffffff', 0.34));
function penguin(scale = 1) {
  const g = new THREE.Group(); const pivot = new THREE.Group(); g.add(pivot); g.userData.p = pivot;
  ell(pivot, 0x1b2230, 0.36, 0.5, 0.3, 0, 0.5, 0, 0.022);
  ell(pivot, 0xf4f1e8, 0.27, 0.4, 0.2, 0, 0.47, 0.17, 0.0);
  const head = new THREE.Group(); head.position.set(0, 1.14, 0); pivot.add(head); g.userData.head = head;
  ell(head, 0x1b2230, 0.28, 0.27, 0.26, 0, 0, 0, 0.02);
  for (const sx of [-1, 1]) { eyeAt(head, sx * 0.1, 0.04, 0.25, 0.062); }
  const beak = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 10), flat(0xf08a24)), 0.01); beak.rotation.x = PI / 2; beak.position.set(0, -0.04, 0.3); head.add(beak);
  g.userData.fl = [-1, 1].map(s => { const f = ell(pivot, 0x1b2230, 0.09, 0.3, 0.07, s * 0.4, 0.55, 0, 0.012); f.rotation.z = s * 0.35; return f; });
  for (const sx of [-1, 1]) { const ft = ell(g, 0xf08a24, 0.14, 0.05, 0.2, sx * 0.17, 0.04, 0.12, 0.012); }
  g.scale.setScalar(scale); scene.add(g); return g;
}
const PEN = [penguin(1.15), penguin(1.0), penguin(1.25)];
const PEN_X = [HI - 1.0, HI + 0.05, HI + 1.05];

// ---------------- cuadro ----------------
const ALLT = [TECH, COL, PES, MUJ];
function poseSala(t) {
  const A = inR(t, 0, c[1]) || t >= c[10], B = inR(t, c[3], c[4]), C = inR(t, c[6], CUT_HI);
  drawScreen(t);
  leds.forEach((l, i) => { l.visible = Math.sin(t * (3 + (i % 4)) + i * 2) > -0.4; });
  if (A) {
    const second = t >= c[10], x = 0, z = 1.4;
    const loopOn = second && t >= T.escuch - 0.3;                      // al final vuelve a ser el cuadro 0
    const shock = !second || loopOn;
    const tr = shock ? 0.03 * Math.sin(t * 41) : 0;
    const hs = second ? (loopOn ? 1 : 0) : 1;
    const jump = second ? (loopOn ? hop(t, T.escuch + 0.7, 0.16, 0.4) : 0) : (hop(t, 0.12, 0.12, 0.4) + hop(t, T.golpe - 0.1, 0.22, 0.45));
    const m = second ? moodAt(t, [[c[10], 'happy'], [T.nunca2, 'happy'], [T.tecnico, 'worried'], [T.sigue, 'worried'], [T.escuch + 0.5, 'surprised']]) : moodAt(t, [[0, 'surprised'], [1.4, 'worried'], [T.golpe - 0.1, 'surprised']]);
    const wave = second && !loopOn && t < T.tecnico ? win(t, c[10] + 0.1, T.nunca2 + 0.8, 0.2) : 0;
    const p = { x, z, face: 0.1, tilt: tr + (second && !loopOn ? 0 : 0.05 * Math.sin(t * 9)), lean: shock ? -0.12 : 0, y: jump, squash: breathe(t) * (shock ? settle(t, second ? T.escuch + 0.7 : T.golpe, 0.12) : 1), look: shock ? V(x, 1.3, 3.2) : lk(x + 0.4, 1.5), ...m };
    if (shock) Object.assign(p, ears(x, z, 1.42, 0.33)); else if (second) { p.handR = V(x + 0.4, 1.9 + 0.1 * Math.sin(t * 8), z + 0.3); p.wR = wave; p.handL = talk(t, x, z, -1, 3); p.wL = 0.6; }
    show(TECH, p, t, 1); TECH.head.getWorldPosition(heads.t);
    if (!second) { G(bang[0], heads.t, -0.6, 0.3, popIn(t, 0.25, 1.6) * 0.9, 0.1 * Math.sin(t * 7)); G(bang[1], heads.t, -0.6, 0.3, popIn(t, T.golpe + 0.1, c[1] - 0.1) * 0.9, 0.1 * Math.sin(t * 7)); }
    else { G(qM[0], heads.t, -0.6, 0.3, popIn(t, T.tecnico + 0.1, T.escuch - 0.3) * 0.8, 0.1 * Math.sin(t * 6)); if (loopOn) G(bang[2], heads.t, -0.6, 0.3, popIn(t, T.escuch + 0.7, END + 2) * 0.9, 0.1 * Math.sin(t * 7)); }
  } else {
    const tx = -0.55, cx = 0.6;
    const sB = B ? 1 : 0;
    show(TECH, { x: tx, z: 1.4, face: 0.3, look: B ? (t < T.sonido + 1.2 ? V(tx + 0.3, 2.7, 2.8) : lk(tx + 0.4, 1.5)) : (t < T.encontr + 0.4 ? lk(tx, 1.4) : V(tx + 0.5, 2.8, 2.8)), squash: breathe(t),
      handL: V(tx - 0.34, 1.42, 1.5), wL: 1, handR: B ? V(tx + 0.4, 2.0 + 0.1 * Math.sin(t * 5), 1.5) : talk(t, tx, 1.4, 1, 1), wR: B ? win(t, c[3] + 0.5, c[4] - 0.2, 0.3) : 0.8,
      ...(B ? moodAt(t, [[c[3], 'worried'], [T.minuto - 0.3, 'surprised'], [T.bloop, 'neutral']]) : moodAt(t, [[c[6], 'neutral'], [T.encontr, 'surprised'], [T.encontr + 1.4, 'happy']])), y: B ? hop(t, T.minuto - 0.3, 0.1) : hop(t, T.encontr, 0.12) }, t, 1);
    show(COL, { x: cx, z: 1.2, face: -0.3, look: B ? (t < T.minuto ? V(cx - 0.3, 2.7, 2.8) : lk(cx - 0.4, 1.5)) : (t < T.encontr + 0.4 ? lk(cx, 1.4) : V(cx - 0.4, 2.8, 2.8)), squash: breathe(t, 2),
      handR: V(cx + 0.34, 1.42, 1.3), wR: 1, handL: talk(t, cx, 1.2, -1, 2), wL: 0.6,
      ...(B ? moodAt(t, [[c[3], 'worried'], [T.sonido + 1.0, 'surprised'], [T.bloop, 'neutral']]) : moodAt(t, [[c[6], 'neutral'], [T.encontr, 'surprised'], [T.encontr + 1.2, 'happy']])), y: hop(t, B ? T.sonido + 0.9 : T.encontr + 0.15, 0.1) }, t, 2);
    TECH.head.getWorldPosition(heads.t); COL.head.getWorldPosition(heads.c);
    G(qM[0], heads.c, 0.6, 0.3, B ? popIn(t, T.sonido + 0.1, T.minuto - 0.2) * 0.8 : popIn(t, c[6] + 0.2, T.encontr) * 0.8, 0.1 * Math.sin(t * 6));
    G(bang[0], heads.t, -0.6, 0.3, B ? popIn(t, T.minuto - 0.3, T.bloop - 0.1) * 0.8 : popIn(t, T.encontr, T.encontr + 1.2) * 0.8, 0.1 * Math.sin(t * 7));
  }
}
function poseOcean(t) {
  const seg = inR(t, c[1], CUT_MAP) ? 1 : inR(t, c[2], c[3]) ? 2 : 3;
  // hidrófono: se sacude cuando llega el sonido
  let shake = 0;
  if (seg === 1) shake = 0.05 * win(t, 5.2, CUT_MAP + 0.2, 0.2);
  if (seg === 2) shake = 0.09 * Math.exp(-2.2 * Math.max(0, t - T.fuerte)) * (t >= T.fuerte ? 1 : 0);
  if (seg === 3) shake = 0.04 * win(t, 39.8, 42.7, 0.4);
  const startled = seg === 2 && t >= T.fuerte - 0.1, glad = seg === 3 && t >= T.viajo + 0.6;
  hydro.position.set(HYX + shake * Math.sin(t * 58), HYY + 0.05 * Math.sin(t * 1.3) + shake * 0.6 * Math.sin(t * 47), 0); hydro.rotation.z = 0.03 * Math.sin(t * 1.1) + shake * 1.4 * Math.sin(t * 52);
  const src = seg === 3 ? -0.5 : 0.5;
  hydro.userData.eyes.forEach(({ e, p }) => { const big = startled ? 1.25 : 1; e.scale.setScalar(big * (1 - 0.9 * clamp01(blinkAt(t, 0.3)) * 0)); p.position.set(src * 0.035 * (startled ? 0 : 1), startled ? 0 : 0.01, 0.01); p.scale.setScalar(startled ? 0.55 : 1); });
  hydro.userData.mouth.rotation.z = glad ? 0 : PI; hydro.userData.mouth.scale.setScalar(startled ? 1.6 : 1);
  // anillos
  ringN = 0;
  if (seg === 1) { for (let i = 0; i < 3; i++) { const u = (((t * 0.7 + i / 3) % 1) + 1) % 1; ringAt(OC + 4.6, 1.9, -0.3, 1 + u * 4.5, 0.7 * (1 - u) * win(t, c[1] + 0.2, CUT_MAP, 0.3), 0xffffff); } }
  if (seg === 2) { for (let i = 0; i < 4; i++) { const u = (t - T.fuerte - i * 0.28) / 1.5; if (u > 0 && u < 1) ringAt(OC + 5.0, 1.8, -0.3, 0.5 + u * 7.5, 0.9 * (1 - u), i % 2 ? 0xffe14a : 0xffffff); } }
  if (seg === 3) { for (let i = 0; i < 4; i++) { const u = (t - c[8] - 0.1 - i * 0.55) / 1.6; if (u > 0 && u < 1) ringAt(OC - 3.4, 1.8, -0.3, 0.5 + u * 6.5, 0.95 * (1 - u * 0.7), i % 2 ? 0xffe14a : 0xffffff); } }
  // ballena
  whale.visible = seg === 2;
  if (seg === 2) {
    const wx = OC - 1.9 + 0.5 * (t - c[2]) - (t > T.fuerte ? 0.55 * prog(t, T.fuerte, T.fuerte + 0.6) : 0), wy = 1.45 + 0.1 * Math.sin(t * 1.6);
    whale.position.set(wx, wy, 0.5); whale.rotation.z = 0.05 * Math.sin(t * 1.6) + (t > T.fuerte ? -0.12 * prog(t, T.fuerte, T.fuerte + 0.4) : 0); whale.userData.tail.rotation.z = 0.3 * Math.sin(t * 3.4);
    const sc = (t > T.fuerte ? 1 + 0.08 * Math.exp(-4 * (t - T.fuerte)) * Math.cos(30 * (t - T.fuerte)) : 1) * 0.5; whale.scale.setScalar(sc);
    const surprised = t > T.fuerte - 0.05; whale.userData.eye.scale.setScalar(surprised ? 1.35 : 1); whale.userData.pupil.scale.setScalar(surprised ? 0.5 : 1);
    tmp.set(wx - 0.1, wy + 0.1, 0.5);
    G(qM[0], tmp, 0.1, 0.0, popIn(t, T.ball + 0.1, T.no - 0.1) * 0.7, 0.1 * Math.sin(t * 6));
    G(bang[0], tmp, 0.0, 0.1, popIn(t, T.fuerte + 0.1, c[3] - 0.2) * 0.9, 0.1 * Math.sin(t * 9));
  } else { G(qM[0], tmp, 0, 0, 0); G(bang[0], tmp, 0, 0, 0); }
  // peces y burbujas (siempre algo moviéndose)
  fishes.forEach(g => { const d = g.userData, span = 14, u = ((t * d.spd + d.i * 1.7) % span + span) % span, flee = seg === 2 && t > T.fuerte ? 1 : 0;
    const px = OC + (d.dir > 0 ? -7 + u : 7 - u); g.position.set(px, d.y0 + 0.18 * Math.sin(t * 1.5 + d.i), d.z); g.scale.set(d.dir * d.s, d.s, 1); d.tail.rotation.y = 0; d.tail.position.x = 0; g.children[1].rotation.z = 0.35 * Math.sin(t * 9 + d.i); });
  bubbles.forEach(m => { const d = m.userData, u = ((t * 0.35 + d.ph) % 1 + 1) % 1; m.position.set(d.x + 0.12 * Math.sin(t * 2 + d.ph * 9), 0.2 + u * 5.2, d.z); m.material.opacity = 0.7 * (1 - u * 0.6); });
  weeds.forEach(b => { if (b.position.x > OC - 8 && b.position.x < OC + 8) { } b.rotation.z = 0.12 * Math.sin(t * 1.4 + b.userData.i * 1.3 + b.parent.position.x); });
}
function poseMap(t) {
  const seg = inR(t, CUT_MAP, c[2]) ? 1 : inR(t, c[5], c[6]) ? 2 : 3;
  const tx = MP - 0.7, cx = MP + 0.1;
  const noaa = seg === 3 && t >= T.noaa - 0.1;
  // sensores pulsando y puntos de sonido que viajan al origen
  senM.forEach((g, i) => { const pul = 1 + 0.18 * Math.sin(t * 5 + i * 2), pop = popIn(t, (seg === 1 ? CUT_MAP : seg === 2 ? c[5] : c[9]) + 0.1 + i * 0.12, END + 9, 0.3); g.scale.setScalar(Math.max(pop, 0.001) * pul);
    const u = ((t * 0.7 + i / 3) % 1 + 1) % 1; senRing[i].position.set(SEN[i].x, SEN[i].y, -2.16); senRing[i].scale.setScalar(0.12 + 0.3 * u); senRing[i].material.opacity = 0.85 * (1 - u) * (pop > 0.5 ? 1 : 0);
    senLine[i].visible = seg === 1 && t >= T.km - 0.2; senDot[i].forEach((m, j) => { const v = (((t * 0.8 + j / 3 + i * 0.2) % 1) + 1) % 1; m.visible = senLine[i].visible; m.position.set(lerp(SEN[i].x, ORI.x, v), lerp(SEN[i].y, ORI.y, v), -2.15); }); });
  if (seg !== 1) senLine.forEach(l => { l.visible = false; });
  const oi = 0.5 + 0.5 * Math.sin(t * 4), oriOn = seg === 3 ? 1 : 1;
  oriRing.scale.setScalar(0.16 + 0.1 * oi); oriRing.material.opacity = 0.5 + 0.4 * oi; oriRing.visible = !noaa || t < T.noaa;
  oriIce.visible = noaa; oriIce.scale.setScalar(Math.max(back(lin(t, T.noaa - 0.05, T.noaa + 0.35)), 0.001));
  G(qM[1], ORI, 0.0, 0.0, !noaa ? popIn(t, seg === 1 ? T.km : seg === 2 ? c[5] + 0.2 : c[9], END + 9) * 1.0 : (t > T.nunca + 0.2 ? popIn(t, T.nunca + 0.2, c[10]) * 0.7 : 0), 0.08 * Math.sin(t * 5));
  qM[1].material.depthTest = true; qM[1].position.set(ORI.x, ORI.y + 0.0, -2.1);
  if (noaa && t <= T.nunca + 0.2) qM[1].visible = false;
  if (seg === 3 && t > T.nunca + 0.2) { qM[1].visible = true; qM[1].position.set(ORI.x, ORI.y + 0.35, -2.1); }
  // personajes
  const point = seg === 1 ? win(t, T.captan - 0.6, c[2] - 0.2, 0.3) : seg === 2 ? win(t, T.lugar - 0.2, T.lovecraft - 0.1, 0.3) : win(t, T.dos - 0.1, T.compr, 0.3);
  const mT = seg === 1 ? moodAt(t, [[CUT_MAP, 'worried'], [T.captan, 'surprised']]) : seg === 2 ? moodAt(t, [[c[5], 'worried'], [T.criatura, 'surprised']]) : moodAt(t, [[c[9], 'neutral'], [T.nunca, 'worried'], [T.compr, 'sly']]);
  const mC = seg === 1 ? moodAt(t, [[CUT_MAP, 'neutral'], [T.captan - 0.3, 'surprised']]) : seg === 2 ? moodAt(t, [[c[5], 'neutral'], [T.lugar, 'worried'], [T.criatura, 'surprised']]) : moodAt(t, [[c[9], 'neutral'], [T.dos, 'happy'], [T.nunca, 'neutral']]);
  const bookIn = seg === 2 ? popIn(t, T.lovecraft - 0.15, c[6] - 0.1, 0.3) : 0;
  show(TECH, { x: tx, z: 1.2, face: 0.3, look: seg === 2 && t < T.lovecraft ? V(ORI.x, ORI.y, 3) : lk(tx + 0.4, 1.5), squash: breathe(t), handL: talk(t, tx, 1.2, -1, 1), wL: 0.7, handR: V(tx + 0.4, 1.0, 1.4), wR: 0.4, ...mT, y: hop(t, seg === 1 ? T.captan : seg === 2 ? T.criatura : T.nunca, 0.1) }, t, 1);
  const pointTo = V(ORI.x - 0.15, ORI.y - 0.1, 0.9);
  show(COL, { x: cx, z: 1.2, face: -0.3, look: point > 0.3 ? V(ORI.x, ORI.y, 3) : lk(cx - 0.4, 1.5), squash: breathe(t, 2), handR: pointTo, wR: Math.max(point, 0), handL: bookIn > 0.01 ? V(cx - 0.25, 1.2, 1.6) : talk(t, cx, 1.2, -1, 2), wL: bookIn > 0.01 ? bookIn : 0.5, ...mC, y: hop(t, seg === 2 ? T.lovecraft : T.noaa, 0.1) }, t, 2);
  TECH.head.getWorldPosition(heads.t); COL.head.getWorldPosition(heads.c);
  book.visible = bookIn > 0.01; if (book.visible) { COL.hand(0, book.position); book.position.add(V(-0.15, 0.25, 0.1)); book.rotation.set(-0.15, 0.4, 0.1); book.scale.setScalar(Math.max(bookIn, 0.001) * 0.7); }
  // burbuja: ciudad hundida y criatura dormida
  BUB2.visible = seg === 2 && t >= T.criatura - 0.2; const pb = popIn(t, T.criatura - 0.15, c[6] - 0.1, 0.35); BUB2.scale.setScalar(Math.max(pb, 0.001));
  bubDots2.forEach((d, i) => { d.scale.setScalar(Math.max(popIn(t, T.criatura - 0.5 + i * 0.1, c[6] - 0.1, 0.2), 0.001)); });
  BUB2.position.y = 3.55 + 0.04 * Math.sin(t * 2);
  G(qM[2], heads.t, -0.6, 0.3, seg === 3 ? popIn(t, T.nunca, T.compr - 0.1) * 0.8 : 0, 0.1 * Math.sin(t * 6));
  G(bang[1], heads.c, 0.6, 0.3, seg === 2 ? popIn(t, T.criatura + 0.2, c[6] - 0.1) * 0.8 : 0, 0.1 * Math.sin(t * 7));
}
function poseDock(t) {
  waves.forEach((m, i) => { m.position.x = MU - 9 + ((i * 1.1 + t * 0.4) % 19); });
  const fx = MU - 0.75, mx = MU + 0.8;
  const think = t >= T.imagina - 0.2;
  show(PES, { x: fx, z: 0.9, face: 0.35, look: think ? V(fx + 0.4, 3.4, 2.8) : lk(fx + 0.3, 1.5), squash: breathe(t), handR: V(fx + 0.35, 1.9 + 0.05 * Math.sin(t * 9), 1.1), wR: think ? win(t, T.imagina, c[5] - 0.2, 0.3) : 0, handL: talk(t, fx, 0.9, -1, 1), wL: think ? 0.4 : 0.7,
    ...moodAt(t, [[c[4], 'surprised'], [T.nadie, 'worried'], [T.imagina, 'neutral'], [T.calamar, 'surprised'], [T.monstruo, 'worried']]), y: hop(t, T.calamar, 0.12) + hop(t, T.monstruo, 0.12) }, t, 1);
  show(MUJ, { x: mx, z: 0.9, face: -0.35, look: think ? V(mx - 0.4, 3.4, 2.8) : lk(mx - 0.3, 1.5), squash: breathe(t, 2), handL: V(mx - 0.3, 1.55, 1.1), wL: think ? win(t, T.ball2 - 0.3, c[5] - 0.2, 0.3) : 0, handR: talk(t, mx, 0.9, 1, 2), wR: 0.6,
    ...moodAt(t, [[c[4], 'worried'], [T.nadie, 'surprised'], [T.imagina, 'neutral'], [T.ball2, 'surprised'], [T.monstruo, 'worried']]), y: hop(t, T.ball2, 0.12) }, t, 2);
  PES.head.getWorldPosition(heads.a); MUJ.head.getWorldPosition(heads.b);
  G(qM[3], heads.a, -0.6, 0.3, popIn(t, c[4] + 0.15, T.imagina - 0.1) * 0.8, 0.1 * Math.sin(t * 6));
  G(qM[4], heads.b, 0.6, 0.3, popIn(t, c[4] + 0.35, T.imagina - 0.1) * 0.8, 0.1 * Math.sin(t * 6 + 1));
  BUB.visible = t >= T.calamar - 0.35; BUB.position.y = 3.25 + 0.05 * Math.sin(t * 2); BUB.scale.setScalar(Math.max(popIn(t, T.calamar - 0.35, c[5], 0.4), 0.001));
  bubDots.forEach((d, i) => { d.scale.setScalar(Math.max(popIn(t, T.imagina - 0.2 + i * 0.1, c[5], 0.2), 0.001)); });
  const sel = t < T.ball2 - 0.1 ? 0 : t < T.monstruo - 0.1 ? 1 : 2;
  bubPics.forEach((p, i) => { const t0 = [T.calamar - 0.1, T.ball2 - 0.1, T.monstruo - 0.1][i]; p.visible = sel === i && t >= t0; p.scale.setScalar(Math.max(back(lin(t, t0, t0 + 0.3)), 0.001)); });
}
function poseIce(t) {
  seaStrips.forEach((m, i) => { m.position.x = HI - 9 + ((i * 1.0 + t * 0.5) % 20); });
  const crackP = lin(t, T.iceberg - 0.1, T.parti - 0.4), apart = t >= T.parti - 0.4 ? prog(t, T.parti - 0.4, T.parti + 1.1) : 0;
  crackLine.visible = t >= T.iceberg - 0.1 && apart < 0.02;
  crackLine.children.forEach((m, i) => { m.visible = i / crackLine.children.length <= crackP; });
  bergL.position.set(HI - 0.9 * apart, -0.5 * apart, BERG_Z); bergL.rotation.z = 0.28 * apart; bergR.position.set(HI + 0.9 * apart, -0.45 * apart, BERG_Z); bergR.rotation.z = -0.24 * apart;
  const shk = t >= T.iceberg && apart < 0.02 ? 0.03 * Math.sin(t * 50) : 0; bergL.position.x += shk; bergR.position.x -= shk;
  iceChunks.forEach((m, i) => { const u = t - (T.parti - 0.35 + i * 0.05); m.visible = u > 0 && u < 1.6; if (!m.visible) return; m.position.set(HI + (i - 3.5) * 0.22 + m.userData.vx * u, 3.2 - 3.4 * u + m.userData.vy * u * (1 - u) * 1.2 + 0.2, BERG_Z + 0.6); m.rotation.set(u * 4, u * 3, 0); m.scale.setScalar(1 - 0.3 * u); });
  splash.forEach((m, i) => { const u = (t - (T.parti + 0.5 + i * 0.04)) / 0.9; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(HI + (i - 4.5) * 0.35, 0.2 + 1.8 * u * (1 - u) * 2, BERG_Z + 0.9); m.scale.setScalar(0.8 + u); m.material.opacity = 1 - u; });
  sparkles.forEach((m, i) => { const kk = (0.6 + 0.4 * Math.sin(t * 6 + i * 1.7)) * (t < T.iceberg ? 1 : 0.5); G(m, V(HI + [-1.5, -0.9, 1.4, 0.8, -0.3][i], [1.8, 3.2, 2.2, 3.0, 4.2][i], BERG_Z), 0, 0, kk, t + i); });
  const hopT = [T.era + 0.1, T.era + 0.2, T.era + 0.05];
  PEN.forEach((g, i) => { const d = g.userData; const scared = t >= T.era - 0.05;
    g.position.set(PEN_X[i], hop(t, hopT[i], 0.22, 0.4), 1.6 + (i === 1 ? 0.3 : 0)); g.rotation.y = [0.35, -0.15, -0.4][i];
    d.p.rotation.z = 0.05 * Math.sin(t * 3 + i * 2) + (scared ? 0.08 * Math.sin(t * 40 + i) * Math.exp(-2 * (t - T.era)) : 0); d.p.scale.set(1, settle(t, hopT[i] + 0.4, 0.1) * (1 + 0.012 * Math.sin(t * 2.6 + i)), 1);
    d.head.rotation.x = -0.08 + (t > T.hielo + 0.3 ? 0.18 * Math.sin(t * 2 + i) : 0); d.head.rotation.y = -0.2 * (i - 1) * 0.6 + (t > T.era ? 0.4 * Math.sin(t * 2.3 + i) : 0);
    d.fl.forEach((f, j) => { f.rotation.z = (j ? 1 : -1) * (0.35 + (scared ? 0.9 * Math.exp(-1.5 * (t - T.era)) + 0.3 * Math.sin(t * 20 + i) * Math.exp(-1.5 * (t - T.era)) : 0.1 * Math.sin(t * 3 + i + j))); }); });
  tmp.set(PEN_X[0], 1.9, 1.6); G(bang[0], tmp, 0.0, 0.0, popIn(t, T.era + 0.05, T.iceberg - 0.1) * 0.9, 0.1 * Math.sin(t * 8));
  tmp.set(PEN_X[2], 2.1, 1.6); G(bang[1], tmp, 0.0, 0.0, popIn(t, T.iceberg + 0.05, c[8] - 0.1) * 0.9, 0.1 * Math.sin(t * 8 + 1));
  tmp.set(PEN_X[1], 1.8, 1.9); G(qM[0], tmp, 0.0, 0.0, popIn(t, CUT_HI + 0.2, T.era - 0.1) * 0.7, 0.1 * Math.sin(t * 6));
  PEN[0].userData.head.getWorldPosition(heads.a); PEN[2].userData.head.getWorldPosition(heads.b);
}

function frame(t) {
  ALLT.forEach(x => { x.root.visible = false; });
  qM.concat(bang).forEach(m => { m.visible = false; });
  rings.forEach(m => { m.visible = false; });
  if (SEG.sa(t)) poseSala(t);
  if (SEG.oc(t)) poseOcean(t); else { whale.visible = false; }
  if (SEG.mp(t)) poseMap(t); else { BUB2.visible = false; book.visible = false; senLine.forEach(l => { l.visible = false; }); senDot.flat().forEach(m => { m.visible = false; }); oriIce.visible = false; }
  if (SEG.mu(t)) poseDock(t); else { BUB.visible = false; }
  PEN.forEach(g => { g.visible = SEG.hi(t); }); fishes.forEach(g => { g.visible = SEG.oc(t); }); bubbles.forEach(g => { g.visible = SEG.oc(t); });
  if (SEG.hi(t)) poseIce(t);
  else { sparkles.forEach(m => { m.visible = false; }); }
}

// ---------------- cámara ----------------
// SALA con el técnico solo (x 0, z 1,4)
const sA = {
  gen: { pos: [0.05, 1.4, 5.8], look: [0, 1.3, 1.4] }, face: { pos: [0.2, 1.45, 3.7], look: [0, 1.35, 1.4] }, scr: { pos: [0, 3.3, 4.8], look: [0, 3.3, -2.3] },
  low: { pos: [0.4, 0.45, 4.0], look: [0, 1.5, 1.4] }, ear: { pos: [-0.5, 1.45, 3.4], look: [0, 1.4, 1.4] }, med: { pos: [0, 1.25, 4.7], look: [0, 1.15, 1.4] },
};
// SALA con dos (técnico x -0,6, colega x 0,65)
const sB = {
  gen: { pos: [0.05, 1.4, 7.2], look: [0.02, 1.3, 1.3] }, tec: { pos: [-0.45, 1.45, 3.6], look: [-0.6, 1.35, 1.4] }, col: { pos: [0.5, 1.45, 3.6], look: [0.65, 1.35, 1.2] },
  low: { pos: [0, 0.5, 4.8], look: [0, 1.5, 1.3] }, scr: { pos: [0, 3.3, 4.8], look: [0, 3.3, -2.3] }, duo: { pos: [0.02, 1.35, 6.0], look: [0.02, 1.3, 1.3] },
};
const OCg = { gen: { pos: [OC + 0.3, 1.8, 8.0], look: [OC + 0.3, 1.7, 0] }, hyd: { pos: [HYX, 1.95, 4.4], look: [HYX, 1.95, 0] }, whaleF: { pos: [OC - 0.5, 1.5, 3.6], look: [OC - 0.5, 1.5, 0.5] } };
const MPg = { gen: { pos: [MP + 0.2, 2.0, 9.0], look: [MP + 0.2, 2.1, 0.5] }, ori: { pos: [ORI.x + 0.3, ORI.y + 0.3, 4.4], look: [ORI.x + 0.3, ORI.y, -2.2] }, sens: { pos: [MB + 0.5, 3.1, 5.2], look: [MB + 0.5, 3.0, -2.2] },
  col: { pos: [MP + 0.0, 1.45, 3.7], look: [MP + 0.1, 1.35, 1.2] }, tec: { pos: [MP - 0.6, 1.45, 3.7], look: [MP - 0.7, 1.35, 1.2] }, low: { pos: [MP - 0.3, 0.5, 6.4], look: [MP - 0.3, 1.8, 1.0] } };
k.shots([
  // SALA A
  { t: 0, ...sA.gen }, { t: 0.9, ...sA.face }, { t: 1.7, ...sA.scr }, { t: T.golpe - 0.1, ...sA.low }, { t: 2.9, ...sA.ear }, { t: 3.7, ...sA.med },
  // OCÉANO
  { t: c[1], pos: [OC + 0.3, 1.8, 8.0], look: [OC + 0.3, 1.7, 0], cut: true }, { t: 5.5, ...OCg.hyd },
  // MAPA
  { t: CUT_MAP, ...MPg.gen, cut: true }, { t: 7.1, ...MPg.sens }, { t: 7.9, ...MPg.col }, { t: 8.6, ...MPg.tec },
  // OCÉANO 2
  { t: c[2], pos: [OC - 0.2, 1.7, 7.4], look: [OC - 0.2, 1.6, 0.5], cut: true }, { t: 10.1, ...OCg.whaleF }, { t: 10.85, pos: [HYX, 1.95, 4.2], look: [HYX, 1.9, 0] },
  { t: T.fuerte - 0.1, ...OCg.gen }, { t: 12.0, pos: [OC - 0.4, 1.5, 4.3], look: [OC - 0.4, 1.45, 0.5] }, { t: 12.7, pos: [HYX, 1.7, 3.4], look: [HYX, 1.9, 0] },
  // SALA B
  { t: c[3], ...sB.gen, cut: true }, { t: 14.2, ...sB.scr }, { t: 15.0, ...sB.col }, { t: 15.8, ...sB.tec }, { t: 16.6, ...sB.low }, { t: 17.4, ...sB.scr },
  // MUELLE
  { t: c[4], pos: [MU, 1.8, 6.2], look: [MU, 1.8, 0.9], cut: true }, { t: 18.8, pos: [MU - 0.5, 1.45, 3.7], look: [MU - 0.75, 1.35, 0.9] }, { t: 19.5, pos: [MU + 0.5, 1.45, 3.7], look: [MU + 0.8, 1.35, 0.9] },
  { t: 20.3, pos: [MU, 2.2, 7.4], look: [MU, 2.3, 0.5] }, { t: T.calamar - 0.1, pos: [MU, 3.0, 6.4], look: [MU, 3.1, 0.4] }, { t: T.ball2 - 0.1, pos: [MU, 2.3, 7.4], look: [MU, 2.6, 0.5] }, { t: T.monstruo - 0.1, pos: [MU, 3.0, 6.4], look: [MU, 3.1, 0.4] }, { t: 23.9, pos: [MU, 2.1, 7.4], look: [MU, 2.3, 0.5] },
  // MAPA 2
  { t: c[5], ...MPg.gen, cut: true }, { t: 25.3, ...MPg.ori }, { t: 26.1, ...MPg.col }, { t: T.lovecraft - 0.2, pos: [MP - 0.12, 1.6, 4.2], look: [MP - 0.12, 1.5, 1.2] }, { t: 27.6, ...MPg.low },
  { t: 28.3, pos: [MB - 0.1, 3.3, 5.6], look: [MB - 0.1, 3.3, 0] }, { t: 29.2, ...MPg.tec },
  // SALA C
  { t: c[6], ...sB.gen, cut: true }, { t: 31.1, ...sB.tec }, { t: 31.9, ...sB.scr }, { t: 32.8, ...sB.col }, { t: 33.7, ...sB.scr }, { t: 34.3, ...sB.duo },
  // ANTÁRTIDA
  { t: CUT_HI, pos: [HI, 2.3, 9.5], look: [HI, 2.1, -1], cut: true }, { t: 35.6, pos: [HI - 0.5, 1.5, 4.0], look: [HI - 0.9, 1.4, 1.6] }, { t: T.era - 0.1, pos: [HI, 0.5, 6.5], look: [HI, 3.4, -3.6] },
  { t: 36.8, pos: [HI + 0.5, 1.5, 4.0], look: [HI + 0.9, 1.5, 1.6] }, { t: T.iceberg - 0.05, pos: [HI, 3.0, 6.0], look: [HI, 2.6, -3.6] }, { t: T.parti - 0.4, pos: [HI, 2.3, 9.7], look: [HI, 2.0, -1] },
  // OCÉANO 3
  { t: c[8], pos: [OC - 0.4, 1.8, 8.0], look: [OC - 0.4, 1.7, 0], cut: true }, { t: 40.1, pos: [HYX, 1.9, 4.0], look: [HYX, 1.95, 0] }, { t: 40.9, pos: [OC - 1.0, 1.6, 6.0], look: [OC - 1.0, 1.6, 0], glide: true },
  { t: 41.9, pos: [OC + 0.3, 1.8, 8.4], look: [OC + 0.3, 1.9, 0] }, { t: 42.6, pos: [HYX, 1.7, 3.4], look: [HYX, 1.9, 0] },
  // MAPA 3
  { t: c[9], ...MPg.gen, cut: true }, { t: 44.0, ...MPg.ori }, { t: T.noaa + 0.2, ...MPg.sens }, { t: 45.6, ...MPg.col }, { t: 46.45, ...MPg.tec },
  { t: 47.2, ...MPg.ori }, { t: 47.9, ...MPg.low },
  // SALA D (el final vuelve al cuadro 0)
  { t: c[10], ...sA.gen, cut: true }, { t: 49.3, ...sA.face }, { t: 50.1, ...sA.scr }, { t: 50.85, ...sA.ear }, { t: 51.6, ...sA.low }, { t: 52.2, ...sA.ear }, { t: 52.95, ...sA.gen },
], { sway: 0.03, push: 0.09, move: 0.28 });

// ---------------- carteles ----------------
const Tg = (text, from, to, big = true, extra = {}) => tag({ text, big, off: [540, 250], from, to, ...extra });
Tg('Pacífico, 1997', 0.05, 1.9);
Tg('¡Algo enorme!', 2.0, c[1] - 0.05);
Tg('Más sensores', c[1] + 0.1, CUT_MAP - 0.1);
Tg('Sensores', CUT_MAP + 0.05, T.km - 0.15);
Tg('+5.000 km', T.km - 0.1, c[2] - 0.05);
Tg('¿Una ballena?', c[2] + 0.05, T.no - 0.05);
Tg('No', T.no - 0.05, T.no + 0.9);
Tg('¡Más fuerte!', T.fuerte - 0.1, c[3] - 0.05);
Tg('Gravísimo', c[3] + 0.05, T.minuto - 0.1);
Tg('Casi un minuto', T.minuto - 0.05, T.bloop - 0.05);
Tg('BLOOP', T.bloop - 0.05, c[4] + 1.2);
Tg('Nadie sabe', c[4] + 1.35, T.imagina - 0.1);
Tg('Imaginan lo peor', T.imagina - 0.05, T.calamar - 0.15);
Tg('¿Calamar gigante?', T.calamar - 0.1, T.ball2 - 0.15);
Tg('¿Ballena colosal?', T.ball2 - 0.1, T.monstruo - 0.15);
Tg('¿Monstruo?', T.monstruo - 0.1, c[5] - 0.05);
Tg('¿Cerca de dónde?', c[5] + 0.05, T.lovecraft - 0.1);
Tg('Lovecraft', T.lovecraft - 0.1, T.criatura - 0.1);
Tg('Criatura dormida', T.criatura - 0.05, c[6] - 0.05);
Tg('Siguen escuchando', c[6] + 0.05, T.encontr - 0.1);
Tg('Sonidos parecidos', T.encontr - 0.05, T.antartida - 0.1);
Tg('Antártida', T.antartida - 0.1, T.era - 0.2);
Tg('¡Hielo!', T.era - 0.15, T.iceberg - 0.1);
Tg('Iceberg partiéndose', T.iceberg - 0.1, c[8] - 0.05);
Tg('Sismo de hielo', c[8] + 0.05, T.viajo - 0.15);
Tg('Miles de km', T.viajo - 0.1, c[9] - 0.05);
Tg('2005', T.dos - 0.05, T.noaa - 0.1);
Tg('NOAA', T.noaa - 0.1, T.nunca - 0.2);
Tg('Sin comprobar', T.nunca - 0.15, c[10] - 0.05);
Tg('Nunca existió', c[10] + 0.05, T.tecnico - 0.1);
Tg('¿Seguro?', T.tecnico - 0.05, T.sigue - 0.1);
Tg('Sigue escuchando…', T.sigue - 0.05, END + 1);
tag({ text: 'Sensor', at: () => SEN[0], off: [-150, -180], from: T.km + 0.4, to: T.km + 1.4 });
tag({ text: 'Origen', at: () => ORI, off: [-80, 190], from: CUT_MAP + 1.6, to: T.km });

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.6); sfx(T.golpe, 'boom', 0.5);
[6.6, 7.1, 7.6].forEach(s => sfx(s, 'tap', 0.4));
sfx(T.fuerte, 'boom', 0.7);
sfx(T.bloop, 'tap', 0.4);
sfx(T.era, 'riser_to', 1); sfx(T.era, 'boom', 0.55);
sfx(T.parti - 0.4, 'thud', 0.7); sfx(T.parti + 0.35, 'splash', 0.6);
sfx(T.noaa, 'tap', 0.4); sfx(T.nunca2 + 0.1, 'thud', 0.6);
sfx(T.escuch + 0.65, 'boom', 0.5);

k.run(frame);
