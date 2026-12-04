// Episodio (En 60 Segundos): el hipo. Para qué sirve, nadie sabe; el récord de Charles Osborne.
// Seis decorados lado a lado en x: OFICINA (0), ADENTRO DEL PECHO (40), CONSULTORIO (80), GRANJA (120), CANTINA (160).
// Todo lo chico (aire, burbujas, gotas, páginas) usa tamaños ABSOLUTOS: nada de setScalar sobre geometrías de tamaño 1.
//
// LISTA DE TOMAS (tiempos de out/hipo/timing.json)
//  0.0  OFICINA: general frontal, el oficinista salta con un ¡HIC! en plena reunión (cuadro 0, cartel grande)
//  1.5  primer plano de su cara sorprendida; 2.68 el jefe lo fulmina (plano medio); 3.7 reloj + calendario
//       que giran enloquecidos (pasan los años); 4.9 calendario con hojas que vuelan; 5.5 general, él sigue con hipo
//  6.01 CORTE al PECHO: corte del cuerpo con pulmones, diafragma y tráquea (general); 7.15 el diafragma de cerca
//  8.8  pulmones; 9.66 el diafragma se contrae de golpe (bajo, de cerca); 10.5 general con el rebote
// 10.96 la glotis (garganta); 12.3 la glotis ya cerrada, de cerca; 12.7 baja el aire en fila; 13.4 el aire frena en seco
// 13.85 general: sale el ¡HIC!
// 14.51 CORTE a la CANTINA: él engulle un sándwich; 15.9 sándwich de cerca; 16.9 gaseosa; 17.74 chiste y risa; 18.5 cara que se ríe
// 19.21 CORTE al CONSULTORIO: el doctor se encoge de hombros; 20.4 su cara; 21.3 la pizarra "¿PARA QUÉ?"
// 22.13 la pizarra con el doctor; 23.4 aparece la rana en el escritorio; 24.3 la rana de cerca; 25.5 mamadera; 26.65 el doctor niega
// 28.07 CORTE a la GRANJA: granjero y cerdo (general); 29.4 el cerdo; 30.2 la cara del granjero con hipo; 31.16 pasan los días
// 32.2  amanece, cara; 33.4 general; 34.0 primer plano del alivio
// 34.82 CORTE al CONSULTORIO: remedios sobre el escritorio; 35.9 la bolsa de papel; 36.9 cara del doctor; 37.4 "sin pruebas"
// 38.05 CORTE a la OFICINA: reunión otra vez; 39.2 primer plano; 39.68 otra vez ¡HIC!; 40.5 todos se encogen de hombros; 41.3 último salto (loop)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, lamp } from '/lib/decor.js';

const k = await setup('hipo');
const { scene, c, at, END, sfx, tag, BIG } = k;
const OX = 0, CX = 40, DX = 80, GX = 120, KX = 160;
const T = { a: V(0, 0, 0), b: V(0, 0, 0), p: V(0, 0, 0), f: V(0, 0, 0), d: V(0, 0, 0), h: V(0, 0, 0), h2: V(0, 0, 0), q: V(0, 0, 0) };
const easeIO = u => u * u * (3 - 2 * u);
const smooth = (t, a, b) => easeIO(clamp01((t - a) / (b - a)));
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
const rr = (hw, hh, r, n = 5) => { const pts = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, PI * 1.5]]) for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * PI / 2; pts.push([sx * (hw - r) + Math.cos(a) * r, sy * (hh - r) + Math.sin(a) * r]); } return pts; };
const sph = (parent, r, color, x, y, z, sx = 1, sy = 1, sz = 1, w = 0.014) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), flat(color)), w); m.scale.set(sx, sy, sz); m.position.set(x, y, z); parent.add(m); return m; };
const cyl = (parent, r1, r2, h, color, x, y, z, w = 0.014) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 16), flat(color)), w); m.position.set(x, y, z); parent.add(m); return m; };
/** Cartel de texto suelto (HIC, JAJA...) con borde, siempre por delante. Se ubica con k.glyphAt. */
function bubble(text, color = '#ffd23a', w = 1.0) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  const size = Math.min(170, 470 / (text.length * 0.7)); g.font = `800 ${size}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 34; g.strokeStyle = '#1e1428'; g.strokeText(text, 256, 136); g.fillStyle = color; g.fillText(text, 256, 136);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }));
  m.renderOrder = 10; m.visible = false; scene.add(m); return m;
}

// ---------- tiempos ----------
const pechoT = at('pecho', c[2]), diaT = at('diafragma', c[2]), musT = at('musculo', c[2]), pulT = at('pulmones', c[2]), contraT = at('contrae', c[2]), golpeT = at('golpe', c[2]);
const glotT = at('glotis', c[3]), cierraT = at('cierra', c[3]), instT = at('instante', c[3]), aireT = at('aire', c[3]), frenaT = at('frena', c[3]), secoT = at('seco', c[3]), hicT = at('hic', c[3]);
const comerT = at('comer', c[4]), rapidoT = at('rapido', c[4]), gasT = at('gaseosa', c[4]), reirT = at('reirse', c[4]), carcaT = at('carcajadas', c[4]);
const raroT = at('raro', c[5]), existeT = at('existe', c[5]);
const hipoT = at('hipotesis', c[6]), reflT = at('reflejo', c[6]), anfT = at('anfibios', c[6]), lacT = at('lactancia', c[6]), ningT = at('ninguna', c[6]);
const granT = at('granjero', c[7]), cerdoT = at('cerdo', c[7]), hipo8T = at('hipo', c[7] + 1.5), paroT = at('paro', c[7]);
const hastaT = at('hasta', c[8]), manT = at('manana', c[8]), expT = at('explicacion', c[8]), fueT = at('fue', c[8]);
const remT = at('remedios', c[9]), ayuT = at('ayudan', c[9]), algT = at('algunos', c[9]), peroT = at('pero', c[9]), pruT = at('pruebas', c[9]);
const asiT = at('asi', c[10]), tenT = at('tenemos', c[10]), hipo11T = at('hipo', c[10]), nadieT = at('nadie', c[10]), queT = at('que', c[10] + 1.5);
const IMPACT = hastaT;                                            // el silencio del impacto termina cuando arranca la voz

// ---------- hipos (cada uno: salto + gesto + cartelito HIC) ----------
const HO = [-0.15, 0.85, 1.7, 3.15, 3.95, 4.8, 5.5];             // oficina, primera vez
const HO2 = [tenT + 0.45, 41.3];                                   // oficina, otra vez (el último cierra el loop)
const HC = [18.45, 18.95];                                         // cantina
const HF = [30.2, 30.65, 31.05, 31.45, 32.4, 33.2, 33.75];       // granja
const HD = [peroT + 0.35, 37.55];                                  // consultorio, vuelve el hipo
const hicHop = (t, list, h = 0.34) => list.reduce((s, x) => s + hop(t, x, h, 0.42), 0);
const hicAmt = (t, list, dur = 0.3) => list.reduce((s, x) => Math.max(s, win(t, x, x + dur, 0.06)), 0);
const hicMood = (t, list, rest = 'worried') => moodAt(t, [[-9, rest], ...list.flatMap(x => [[x, 'surprised'], [x + 0.32, rest]])].sort((a, b) => a[0] - b[0]));
const hicPool = [0, 1, 2].map(() => bubble('HIC', '#ffd23a', 0.95));
function hicBubbles(t, list, head, side = 1, sc = 1, dx0 = 0.5) {
  hicPool.forEach(m => { m.visible = false; });
  list.forEach((x, i) => { const u = t - x; if (u < 0 || u > 0.75) return; const m = hicPool[i % 3];
    k.glyphAt(m, head, side * (dx0 + 0.06 * (i % 2)), 0.38 + 0.08 * (i % 3) + 0.15 * prog(u, 0, 0.7), sc * back(u / 0.22) * (1 - prog(u, 0.55, 0.75)), side * -0.12 * Math.sin(u * 9)); });
}

// ---------- gente ----------
const P = makeToon({ shirt: 0x3b82c4, hair: 0x4a3222, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(P.root);
const boss = makeToon({ shirt: 0x4a505c, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xe9e4d6 }); scene.add(boss.root);
const colg = makeToon({ shirt: 0x3f8f6b, hair: 0xe0b050, detail: ['collar', 'belt'], trim: 0xffffff }); scene.add(colg.root);
const doc = makeToon({ shirt: 0xf4f1e8, hair: 0x23262d, mustache: true, detail: ['collar', 'buttons'], trim: 0x3b82c4 }); scene.add(doc.root);
const farmer = makeToon({ shirt: 0x3b6ea8, hair: 0x8a6a3a, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, mustache: true, detail: ['buttons', 'belt'] }); scene.add(farmer.root);
const cj = makeToon({ shirt: 0xd9b23a, hair: 0x23262d, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(cj.root);

// =====================================================================================
// OFICINA (x = 0)
// =====================================================================================
surface(scene, tex.stripes({ a: '#d4e6ee', b: '#c8dde8', dot: '#b6d0dd' }, 20, 5.5), 40, 12, OX, 6, -2.2);
surface(scene, tex.tiles({ base: '#8a9bb0', line: '#74869c', n: 4 }, 10, 7), 40, 30, OX, 0.001, 0, true);
k.plane(scene, 0x4f6f86, 40, 1.05, OX, 0.525, -2.19); k.plane(scene, INK, 40, 0.07, OX, 1.07, -2.18); k.plane(scene, INK, 40, 0.05, OX, 0.03, -2.17);
// mesa de reuniones al fondo con laptops, tazas y papeles
block(scene, 0x9a6638, -3.2, 3.2, 0, 0.7, -1.5, -2.05, 0.018); block(scene, 0xb8793f, -3.3, 3.3, 0.7, 0.77, -1.45, -2.1, 0.016);
for (const x of [-1.6, -0.5, 0.9, 2.0]) { block(scene, 0x5d6772, x - 0.22, x + 0.22, 0.77, 0.79, -1.55, -1.82, 0.01); block(scene, 0x23262d, x - 0.2, x + 0.2, 0.79, 1.05, -1.84, -1.86, 0.01); k.plane(scene, 0xcfeaf7, 0.34, 0.2, x, 0.93, -1.83); }
for (const x of [-1.05, 0.3, 1.45, -2.4]) { cyl(scene, 0.06, 0.05, 0.1, 0xf4f1e8, x, 0.82, -1.7, 0.01); k.plane(scene, 0xffffff, 0.3, 0.22, x + 0.3, 0.775, -1.75, true); }
// pantalla con un gráfico que sube (a la izquierda) y reloj + calendario (a la derecha)
picture(scene, 1.15, 0.8, -1.2, 1.62, -2.17, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f8fb'; g.fillRect(8, 8, W - 16, H - 16);
  g.fillStyle = '#3b82c4'; [0.28, 0.42, 0.55, 0.7, 0.86].forEach((v, i) => { g.fillRect(24 + i * (W - 48) / 5, H - 22 - v * (H - 60), (W - 48) / 5 - 12, v * (H - 60)); });
  g.strokeStyle = '#d63c3c'; g.lineWidth = 7; g.beginPath(); g.moveTo(24, H - 50); g.lineTo(W - 28, 40); g.stroke();
}, 384);
const clk = new THREE.Group(); clk.position.set(0.85, 3.65, -2.15); scene.add(clk);
disc(clk, 0.4, INK, 0, 0, 0); disc(clk, 0.35, 0xffffff, 0, 0, 0.005);
for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, m = new THREE.Mesh(new THREE.PlaneGeometry(0.03, i % 3 ? 0.05 : 0.09), INK); m.position.set(Math.sin(a) * 0.28, Math.cos(a) * 0.28, 0.01); m.rotation.z = -a; clk.add(m); }
const mkHand = (len, w) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), INK); m.position.y = len / 2; g.add(m); g.position.z = 0.02; clk.add(g); return g; };
const hMin = mkHand(0.28, 0.035), hHour = mkHand(0.19, 0.05); disc(clk, 0.03, 0xd63c3c, 0, 0, 0.03);
const cal = new THREE.Group(); cal.position.set(-0.85, 3.65, -2.15); scene.add(cal);
picture(cal, 0.8, 0.62, 0, 0, 0, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.fillRect(8, 8, W - 16, H - 16); g.fillStyle = '#d63c3c'; g.fillRect(8, 8, W - 16, 44);
  g.strokeStyle = '#b9c4cf'; g.lineWidth = 3; for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(8 + i * (W - 16) / 7, 52); g.lineTo(8 + i * (W - 16) / 7, H - 8); g.stroke(); } for (let j = 1; j < 5; j++) { g.beginPath(); g.moveTo(8, 52 + j * (H - 60) / 5); g.lineTo(W - 8, 52 + j * (H - 60) / 5); g.stroke(); }
}, 320);
const pages = [3, 17, 9, 25, 12].map((n, i) => { const m = k.sign(String(n), 0.3, 0.36); m.visible = false; scene.add(m); return m; });
// agua y planta
cyl(scene, 0.2, 0.22, 0.9, 0xdfe3ea, -2.0, 0.45, -1.2); cyl(scene, 0.18, 0.18, 0.5, 0x7cc4f0, -2.0, 1.15, -1.2);
{ const pot = new THREE.Group(); pot.position.set(1.95, 0, -1.2); scene.add(pot); block(pot, 0xb5654a, -0.2, 0.2, 0, 0.4, 0.2, -0.2, 0.016); for (const [dx, dy, r] of [[0, 0.85, 0.32], [-0.22, 0.62, 0.24], [0.22, 0.65, 0.24]]) sph(pot, r, 0x4f9a5a, dx, dy, 0, 1, 1, 1, 0.02); }
const pointer = new THREE.Group(); scene.add(pointer); cyl(pointer, 0.012, 0.012, 0.9, 0x23262d, 0, 0, 0, 0.006); cyl(pointer, 0.03, 0.012, 0.07, 0xd63c3c, 0, 0.45, 0, 0.006);
const mug = new THREE.Group(); scene.add(mug); cyl(mug, 0.055, 0.045, 0.1, 0xf4f1e8, 0, 0, 0, 0.008);
const clip = new THREE.Group(); scene.add(clip); k.plane(clip, 0xf2e2b0, 0.22, 0.3, 0, 0, 0); k.plane(clip, INK, 0.25, 0.33, 0, 0, -0.002);

// =====================================================================================
// ADENTRO DEL PECHO (x = 40)
// =====================================================================================
picture(scene, 14, 10, CX, 1.6, -1.6, (g, W, H) => {
  g.fillStyle = '#f7c2cf'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f3b0c1'; for (let j = -1; j < 8; j++) for (let i = -1; i < 9; i++) { g.beginPath(); g.arc(i * W / 7 + (j % 2 ? W / 14 : 0), j * H / 6, 34, 0, 7); g.fill(); }
}, 512);
const chest = new THREE.Group(); chest.position.set(CX, 1.6, 0); scene.add(chest);
{ const b = k.poly(chest, rr(1.32, 2.0, 0.6), 0xf6d2ae, 0.07); b.position.z = 0;
  const cv = k.poly(chest, rr(1.12, 1.82, 0.5), 0xe98aa0, 0.045); cv.position.z = 0.02;
  // costillas
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 1.1 - i * 0.42; k.plane(chest, INK, 0.52, 0.11, s * 0.92, y, 0.04).rotation.z = s * 0.28; k.plane(chest, 0xf4f1e8, 0.48, 0.07, s * 0.92, y, 0.045).rotation.z = s * 0.28; }
  // tráquea + bronquios
  block(chest, 0xbcd6e6, -0.11, 0.11, 0.42, 2.1, 0.22, -0.2, 0.016);
  for (const s of [-1, 1]) { const b = k.plane(chest, INK, 0.62, 0.14, s * 0.3, 0.55, 0.3); b.rotation.z = -s * 0.5; const b2 = k.plane(chest, 0xbcd6e6, 0.58, 0.1, s * 0.3, 0.55, 0.305); b2.rotation.z = -s * 0.5; } }
const lungs = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.62, 0.68, 0.18); chest.add(g); sph(g, 1, 0xff7f95, 0, 0, 0, 0.5, 0.86, 0.3, 0.03);
  for (let i = 0; i < 3; i++) { const l = k.plane(g, 0xd9566f, 0.3 - i * 0.04, 0.045, -s * 0.06, 0.28 - i * 0.28, 0.33); l.rotation.z = s * (0.5 - i * 0.15); } return g; });
const dia = new THREE.Group(); dia.position.set(0, -0.3, 0.22); chest.add(dia);
const diaBody = sph(dia, 1, 0xd9455a, 0, 0, 0, 1.02, 0.3, 0.36, 0.03);
const diaFace = new THREE.Group(); diaFace.position.set(0, 0.02, 0.4); dia.add(diaFace);
const diaEyes = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.24, 0.02, 0); diaFace.add(g); disc(g, 0.11, INK, 0, 0, 0); disc(g, 0.085, 0xffffff, 0, 0, 0.005); const pu = disc(g, 0.04, INK, 0, 0, 0.01); return { g, pu }; });
const diaMouth = { smile: new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 6, 14, PI), INK), oh: disc(diaFace, 0.06, INK, 0, -0.07, 0.01, 0.08), grit: new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.045), INK) };
diaMouth.smile.rotation.z = PI; diaMouth.smile.position.set(0, -0.02, 0.01); diaMouth.grit.position.set(0, -0.08, 0.01); diaFace.add(diaMouth.smile, diaMouth.grit);
const brows = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.035), INK); m.position.set(s * 0.24, 0.17, 0.01); m.rotation.z = -s * 0.35; m.visible = false; diaFace.add(m); return m; });
// panza abajo
sph(chest, 1, 0xe9a36a, 0, -1.3, 0.1, 0.74, 0.4, 0.25, 0.03); { const t = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 20), flat(0xf0b98a)), 0.02); t.position.set(0.1, -1.3, 0.38); chest.add(t); }
// glotis: dos tapitas que se cierran
const flaps = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, 1.55, 0); chest.add(g); block(g, 0xe8665c, s > 0 ? 0.0 : -0.125, s > 0 ? 0.125 : 0.0, -0.045, 0.045, 0.3, -0.3, 0.018); return g; });
const airs = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(); scene.add(g); sph(g, 0.075, 0x7cc4f0, 0, 0, 0, 1, 1, 1, 0.012); const h = new THREE.Mesh(new THREE.CircleGeometry(0.02, 8), basic(0xffffff)); h.position.set(-0.025, 0.03, 0.08); g.add(h); g.visible = false; return g; });
const sparkP = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.3));
const spasms = [contraT - 0.2, aireT - 0.25];
const pulse = (t, s0) => { const u = t - s0; return u < 0 ? 0 : u < 0.12 ? u / 0.12 : u < 0.3 ? 1 : Math.max(0, 1 - (u - 0.3) / 0.4); };
const diaBig = bubble('¡HIC!', '#ffd23a', 1.5);

// =====================================================================================
// CANTINA (x = 160)
// =====================================================================================
surface(scene, tex.tiles({ base: '#f4ead2', line: '#dccfae', n: 6 }, 14, 4), 34, 10, KX, 5, -2.2);
surface(scene, tex.planks({ base: '#b88a5a', line: '#8f6538' }, 10, 7), 34, 24, KX, 0.001, 0, true);
k.plane(scene, 0x4f8f8f, 34, 1.1, KX, 0.55, -2.19); k.plane(scene, INK, 34, 0.06, KX, 1.12, -2.18);
windowPic(scene, 1.4, 1.3, KX - 1.7, 2.6, -2.17, { curtain: '#e0a030' });
block(scene, 0xd63c3c, KX + 1.35, KX + 2.35, 0, 2.0, -1.6, -2.1, 0.02);
picture(scene, 0.8, 1.2, KX + 1.8, 1.2, -1.58, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#cfeaf7'; g.fillRect(10, 10, W - 20, H * 0.55); g.fillStyle = '#7a3f1f'; [0.15, 0.4, 0.65].forEach(x => g.fillRect(14 + x * (W - 30), 24, 40, H * 0.5)); g.fillStyle = '#ffd23a'; g.font = '800 44px Montserrat'; g.textAlign = 'center'; g.fillText('COLA', W / 2, H * 0.8); }, 256);
block(scene, 0x8f6538, KX - 0.9, KX + 0.9, 0, 0.72, 0.5, 1.1, 0.018); block(scene, 0xb8793f, KX - 1.0, KX + 1.0, 0.72, 0.78, 0.45, 1.15, 0.016);
lamp(scene, KX - 2.6, -1.5);
// sándwich (grande y claro)
const sandwich = new THREE.Group(); scene.add(sandwich); sandwich.scale.setScalar(0.85);
{ const b1 = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 20), flat(0xe0b060)), 0.012); b1.position.y = -0.09; sandwich.add(b1);
  const ln = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.035, 20), flat(0x59c36a)), 0.01); ln.position.y = -0.045; sandwich.add(ln);
  const hm = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.045, 20), flat(0xf08a9a)), 0.01); hm.position.y = -0.0; sandwich.add(hm);
  const b2 = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 10, 0, PI * 2, 0, PI / 2), flat(0xe0b060)), 0.012); b2.position.y = 0.025; b2.scale.y = 0.55; sandwich.add(b2); sandwich.rotation.z = 0.0; }
const cola = new THREE.Group(); scene.add(cola);
{ const bt = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.26, 16), flat(0x4a2a1a)), 0.012); cola.add(bt);
  const nk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.075, 0.1, 16), flat(0x4a2a1a)), 0.01); nk.position.y = 0.18; cola.add(nk);
  const cp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.03, 12), flat(0xd63c3c)), 0.008); cp.position.y = 0.245; cola.add(cp);
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.1, 16, 1, true), basic(0xd63c3c)); lb.position.y = 0; cola.add(lb); }
const fizz = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), basic(0xfff3d6)); m.visible = false; scene.add(m); return m; });
const bubJ = bubble('JAJA', '#ffd23a', 0.95);

// =====================================================================================
// CONSULTORIO (x = 80)
// =====================================================================================
surface(scene, tex.tiles({ base: '#e1edf3', line: '#bcd0db', n: 6 }, 14, 4), 36, 10, DX, 5, -2.2);
surface(scene, tex.tiles({ base: '#aeb8c2', line: '#8995a1', n: 3 }, 14, 10), 36, 24, DX, 0.001, 0, true);
k.plane(scene, 0x5a86b8, 36, 0.9, DX, 0.45, -2.19); k.plane(scene, INK, 36, 0.06, DX, 0.92, -2.18);
windowPic(scene, 1.2, 1.3, DX + 1.9, 2.6, -2.17);
picture(scene, 1.9, 1.15, DX - 0.95, 2.1, -2.15, (g, W, H) => {      // pizarra
  g.fillStyle = '#7a4b2a'; g.fillRect(0, 0, W, H); g.fillStyle = '#2f5d50'; g.fillRect(10, 10, W - 20, H - 20);
  g.fillStyle = '#f4f1e8'; g.font = '800 70px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¿PARA QUÉ?', W / 2, H * 0.36);
  g.font = '800 62px Montserrat'; g.fillStyle = '#ffd23a'; g.fillText('HIC  HIC', W / 2, H * 0.7);
}, 512);
picture(scene, 0.7, 0.95, DX + 0.55, 2.55, -2.15, (g, W, H) => {       // cartel de letras
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#fbf7ea'; g.fillRect(8, 8, W - 16, H - 16); g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.textBaseline = 'middle';
  [['E', 90], ['F P', 64], ['T O Z', 46], ['L P E D', 34]].forEach(([tx, sz], i) => { g.font = `800 ${sz}px Montserrat`; g.fillText(tx, W / 2, 40 + i * (H - 60) / 4 + 24); });
}, 256);
block(scene, 0x7a4b2a, DX - 0.7, DX + 1.0, 0, 0.74, 0.05, 0.6, 0.018); block(scene, 0x9a6638, DX - 0.76, DX + 1.06, 0.74, 0.8, 0.02, 0.64, 0.016);
const ODX = DX + 0.05, DY = 0.8, DZ = 0.34;                            // por donde están las cosas arriba del escritorio
const frog = new THREE.Group(); scene.add(frog);
{ sph(frog, 0.13, 0x59c36a, 0, 0.12, 0, 1.15, 0.85, 1, 0.014); for (const s of [-1, 1]) { sph(frog, 0.05, 0x59c36a, s * 0.08, 0.24, 0.07, 1, 1, 1, 0.01); const e = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), basic(0xffffff)); e.position.set(s * 0.08, 0.255, 0.121); frog.add(e); const p = new THREE.Mesh(new THREE.CircleGeometry(0.014, 10), INK); p.position.set(s * 0.08, 0.255, 0.123); frog.add(p); sph(frog, 0.045, 0x4aa85a, s * 0.14, 0.04, -0.03, 1.4, 0.7, 1, 0.01); }
  const m = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.01, 6, 14, PI), INK); m.rotation.z = PI; m.position.set(0, 0.145, 0.15); frog.add(m); }
const bottle = new THREE.Group(); scene.add(bottle);
{ cyl(bottle, 0.07, 0.07, 0.24, 0xf4f8fb, 0, 0.12, 0, 0.012); const mk = cyl(bottle, 0.072, 0.072, 0.08, 0x7cc4f0, 0, 0.12, 0, 0.008); const ci = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.03, 16), flat(0x3b82c4)), 0.01); ci.position.y = 0.255; bottle.add(ci); const ni = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 14), flat(0xffd68a)), 0.01); ni.position.y = 0.32; bottle.add(ni); }
const bag = new THREE.Group(); scene.add(bag);
{ block(bag, 0xc99a64, -0.1, 0.1, 0, 0.26, 0.07, -0.07, 0.012); block(bag, 0xb5854f, -0.06, 0.06, 0.26, 0.34, 0.05, -0.05, 0.01); k.plane(bag, 0xd9ad77, 0.12, 0.2, 0, 0.13, 0.075); }
const glass = new THREE.Group(); scene.add(glass);
{ cyl(glass, 0.06, 0.045, 0.14, 0xdff0fa, 0, 0.07, 0, 0.01); cyl(glass, 0.052, 0.04, 0.09, 0x7cc4f0, 0, 0.05, 0, 0.006); }
const lemonO = new THREE.Group(); scene.add(lemonO); sph(lemonO, 0.075, 0xf2d230, 0, 0.07, 0, 1.2, 1, 1, 0.012); sph(lemonO, 0.02, 0xe6c53a, 0.095, 0.07, 0, 1, 1, 1, 0.006);
const qs = [0, 1, 2].map(() => k.glyph('?', '#ffd23a', 0.5));
const okMark = k.glyph('✓', '#59c36a', 0.5);
const bigQ = k.glyph('?', '#ffd23a', 0.9);
const sparkD = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.28));

// =====================================================================================
// GRANJA (x = 120)
// =====================================================================================
surface(scene, tex.grass({ base: '#8fcf5a', blade: '#6bb040', light: '#a8e070' }, 14, 10), 36, 30, GX, 0.001, 0, true);
{ for (const [dx, r, col] of [[-4, 5, 0xa9d68a], [2, 6, 0x9ccf7a], [7, 4.5, 0xa9d68a]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: col })); h.scale.y = 0.45; h.position.set(GX + dx, 0, -11); scene.add(h); } }
const sunG = new THREE.Group(); scene.add(sunG); disc(sunG, 0.85, 0xffd23a, 0, 0, 0.02); disc(sunG, 1.15, new THREE.MeshBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: 0.35 }), 0, 0, 0.01);
const moonG = new THREE.Group(); scene.add(moonG); disc(moonG, 0.55, INK, 0, 0, 0.02); disc(moonG, 0.5, 0xeef0f6, 0, 0, 0.025); disc(moonG, 0.1, 0xc9ced6, -0.15, 0.1, 0.03); disc(moonG, 0.07, 0xc9ced6, 0.17, -0.12, 0.03);
k.cloud(GX - 3.6, 6.2, -9, 1.1); k.cloud(GX + 2.4, 7.4, -9, 0.9); k.cloud(GX + 5.5, 6.0, -9, 0.8);
k.tree(GX - 3.9, -4.2, { h: 2.6 }); k.tree(GX + 4.7, -3.6, { h: 2.4, leaf: 0x6dbb58 }); k.tree(GX + 6.0, -5.0, { h: 2.8 });
k.birds([[GX, 6.2, 0], [GX, 5.4, 6], [GX, 6.8, 10]]);
{ const barn = new THREE.Group(); barn.position.set(GX + 1.0, 0, -3.4); scene.add(barn);
  block(barn, 0xc8443a, -1.4, 1.4, 0, 1.9, 0.5, -0.5, 0.02);
  k.poly(barn, [[-1.55, 1.9], [1.55, 1.9], [0, 3.0]], 0x8a2b2b, 0.06).position.z = 0.51;
  k.plane(barn, 0xf4f1e8, 1.0, 1.35, 0, 0.68, 0.52); k.stroke(barn, [[-0.5, 0.0], [0.5, 1.35], [0.5, 0.0], [-0.5, 1.35]].slice(0, 2), 0.05, false, 0.53); k.stroke(barn, [[0.5, 0.0], [-0.5, 1.35]], 0.05, false, 0.53);
  k.stroke(barn, [[-0.5, 0.0], [-0.5, 1.35], [0.5, 1.35], [0.5, 0.0]], 0.05, false, 0.53);
  sph(barn, 0.17, 0xf4f1e8, 0, 2.35, 0.53, 1, 1, 0.1, 0.02);
  cyl(scene, 0.55, 0.55, 3.2, 0xb9c2cc, GX - 1.9, 1.6, -3.6, 0.02); sph(scene, 0.55, 0xb9c2cc, GX - 1.9, 3.2, -3.6, 1, 0.6, 1, 0.02); }
for (let i = -4; i <= 4; i++) block(scene, 0x9a6638, GX + i * 1.0 - 0.05, GX + i * 1.0 + 0.05, 0, 0.8, -1.05, -1.15, 0.012);
block(scene, 0xb8793f, GX - 4.5, GX + 4.5, 0.5, 0.58, -1.04, -1.16, 0.01); block(scene, 0xb8793f, GX - 4.5, GX + 4.5, 0.2, 0.28, -1.04, -1.16, 0.01);
for (const [dx, dz] of [[-2.0, -0.4], [2.5, -0.3]]) { const hb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.55, 18), flat(0xe6c35a)), 0.016); hb.rotation.z = PI / 2; hb.position.set(GX + dx, 0.34, dz); scene.add(hb); }
const pig = new THREE.Group(); scene.add(pig);
{ sph(pig, 1, 0xf4a3b0, 0, 0.4, 0, 0.38, 0.27, 0.27, 0.02); sph(pig, 0.2, 0xf4a3b0, -0.36, 0.44, 0, 1, 1, 1, 0.018);
  const sn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 14), flat(0xe0808f)), 0.01); sn.rotation.z = PI / 2; sn.position.set(-0.55, 0.4, 0); pig.add(sn);
  for (const s of [-1, 1]) { const ear = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 8), flat(0xe0808f)), 0.01); ear.position.set(-0.3, 0.64, s * 0.1); ear.rotation.z = 0.5; pig.add(ear);
    sph(pig, 0.05, 0xffffff, -0.44, 0.52, s * 0.14, 1, 1, 0.6, 0.008); sph(pig, 0.022, 0x1e1428, -0.47, 0.52, s * 0.17, 1, 1, 0.6, 0.004);
    for (const x of [-0.2, 0.22]) cyl(pig, 0.05, 0.04, 0.22, 0xe8909e, x, 0.11, s * 0.14, 0.01); }
  const tail = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 12, PI * 1.5), flat(0xe0808f)), 0.008); tail.position.set(0.4, 0.5, 0); pig.add(tail); }
const pagesF = [0, 1, 2, 3, 4].map(i => { const m = k.sign(String([4, 11, 20, 7, 28][i]), 0.34, 0.4); m.visible = false; scene.add(m); return m; });
const sunriseG = k.glyph('✦', '#fff1a8', 0.3);

// ---------- ayudas ----------
const blob = { x: 0 };
function setFace(mood, look) {
  diaEyes.forEach(e => { e.pu.position.x = look * 0.025; });
  diaMouth.smile.visible = mood === 'happy'; diaMouth.oh.visible = mood === 'surprised'; diaMouth.grit.visible = mood === 'grit';
  brows.forEach(b => { b.visible = mood === 'grit' || mood === 'surprised'; });
}

// ---------- OFICINA: poses ----------
function poseOffice(t) {
  const first = t < c[2], on = first || t >= c[10];
  const list = first ? HO : HO2;
  const hb = hicHop(t, list), arm = hicAmt(t, list, 0.55), hm = hicMood(t, list, first ? 'worried' : 'neutral');
  if (on) {
    const shrug = t >= nadieT - 0.1 && t < nadieT + 1.5 ? win(t, nadieT, nadieT + 1.3, 0.25) : 0;
    P.pose(alive({ x: 0, z: 0.4, y: hb, squash: breathe(t) * (1 + 0.04 * Math.sin(hb * 9)), face: 0, look: V(0, 1.3, 9), blink: blinkAt(t, 0.2),
      handL: V(-0.42, 1.0 + 0.55 * Math.max(arm, shrug), 0.55), wL: Math.max(arm, shrug), handR: V(0.42, 1.0 + 0.55 * Math.max(arm, shrug), 0.55), wR: Math.max(arm, shrug), ...hm }, t, 0.3));
    P.root.visible = true; boss.root.visible = true; colg.root.visible = true;
    P.head.getWorldPosition(T.p);
    const react = hicAmt(t, list, 0.7), pt = first ? 0 : 1;
    boss.pose(alive({ x: -0.98, z: -1.3, face: lerp(0.35, 0.6, react), y: 0.12 * hicHop(t, list, 0.3), look: react > 0.2 || t > c[1] ? V(0, 1.3, 1.5) : V(-1.2, 1.6, 1.5), blink: blinkAt(t, 1), squash: breathe(t, 1),
      handL: V(-1.35, 1.45 + 0.04 * Math.sin(t * 3), -0.95), wL: 1, handR: V(-0.7, 1.0, -0.9), wR: react * 0.9, tilt: -0.12 * react,
      ...(first ? moodAt(t, [[0, 'neutral'], [0.3, 'surprised'], [c[1], 'angry']]) : moodAt(t, [[c[10], 'neutral'], [HO2[0] - 0.05, 'surprised'], [HO2[0] + 0.5, 'angry'], [nadieT, 'worried']])) }, t, 1.1));
    boss.hand(0, T.h); pointer.visible = true; pointer.rotation.z = 0.9; pointer.position.copy(T.h).add(V(-Math.sin(0.9) * 0.38, Math.cos(0.9) * 0.38, 0));
    colg.pose(alive({ x: 0.98, z: -1.3, face: -0.4, y: 0.12 * hicHop(t, list, 0.3), look: V(0, 1.3, 1.2), blink: blinkAt(t, 2), squash: breathe(t, 2), handR: V(0.8, 1.05, -0.9), wR: 1, handL: V(1.25, 1.0, -0.9), wL: 0.4,
      ...(first ? moodAt(t, [[0, 'neutral'], [0.25, 'surprised']]) : moodAt(t, [[c[10], 'neutral'], [HO2[0] + 0.02, 'surprised'], [nadieT, 'worried']])) }, t, 2.2));
    colg.hand(1, T.h2); mug.visible = true; mug.position.copy(T.h2).add(V(0, 0.02, 0.03)); clip.visible = false;
    hicBubbles(t, list, T.p, 1);
  }
  // reloj y calendario: giran enloquecidos mientras se dice "sesenta y ocho años"
  const fast = win(t, 3.4, 6.0, 0.3), spinT = Math.max(0, t - 3.4);
  hMin.rotation.z = -(t * 0.3 + fast * spinT * 22); hHour.rotation.z = -(t * 0.025 + fast * spinT * 1.8);
  const flying = t > 3.7 && t < 6.05;
  pages.forEach((m, i) => { const u = (t - 3.7 - i * 0.2) / 1.6; m.visible = flying && u > 0 && u < 1; if (!m.visible) return;
    m.position.set(lerp(-0.85, 1.3, u) + 0.3 * Math.sin(u * 5 + i), 3.65 - 0.6 * u + 0.4 * Math.sin(u * PI), -1.9 + 1.4 * u); m.rotation.z = u * (3 + i) * (i % 2 ? 1 : -1); m.scale.setScalar(0.8 + 0.3 * u); });
}

// ---------- CANTINA ----------
function poseCantina(t) {
  const on = t >= c[4] && t < c[5];
  sandwich.visible = on; cola.visible = on; fizz.forEach(f => { f.visible = false; });
  cj.root.visible = on;
  if (!on) return;
  P.root.visible = true;
  const px = KX - 0.42, bite = 0.5 + 0.5 * Math.sin((t - c[4]) * 13), eating = t < gasT - 0.1, drinking = t >= gasT - 0.1 && t < reirT - 0.2, laugh = t >= reirT - 0.05;
  const lau = laugh ? Math.abs(Math.sin((t - reirT) * 8)) : 0;
  P.pose(alive({ x: px, z: -0.15, face: 0.28, y: hicHop(t, HC) + (laugh ? 0.05 * lau : 0), squash: breathe(t) * (1 - 0.05 * lau), look: V(0, 1.3, 9), blink: blinkAt(t, 0.2),
    handR: eating ? V(px + 0.08, 1.12 - 0.08 * bite, 0.3) : drinking ? V(px + 0.05, 1.28, 0.3) : V(px + 0.3, 0.95, 0.36), wR: 1,
    handL: laugh ? V(px - 0.2, 0.95, 0.4) : V(px - 0.3, 0.9, 0.35), wL: laugh ? 1 : 0.7, tilt: drinking ? -0.25 : 0.15 * Math.sin(t * 8) * (laugh ? 1 : 0), lean: drinking ? -0.12 : 0,
    ...(eating ? moodAt(t, [[c[4], 'effort'], [rapidoT, 'worried']]) : laugh ? hicMood(t, HC, 'happy') : { mood: 'neutral' }) }, t, 0.7));
  P.head.getWorldPosition(T.p);
  const jx = KX + 0.62, joke = win(t, reirT - 0.4, carcaT + 0.2, 0.2);
  cj.pose(alive({ x: jx, z: -0.2, face: -0.35, look: V(px, 1.3, 1.5), blink: blinkAt(t, 1.4), squash: breathe(t, 2), y: hop(t, reirT - 0.2, 0.1, 0.3),
    handL: V(jx - 0.1, 1.2 + 0.2 * joke * Math.sin(t * 7), 0.45), wL: joke, handR: V(jx + 0.45, 1.1 + 0.2 * joke * Math.sin(t * 7 + 1), 0.4), wR: joke, ...moodAt(t, [[c[4], 'surprised'], [gasT, 'neutral'], [reirT - 0.5, 'happy']]) }, t, 1.7));
  P.hand(1, T.h);
  sandwich.visible = t < gasT - 0.1 || true; sandwich.position.copy(eating ? T.h : V(KX - 0.35, 0.84, 0.75)); sandwich.position.y += eating ? 0.02 : 0; sandwich.rotation.z = eating ? 0.3 : 0;
  cola.position.copy(drinking ? T.h : V(KX + 0.2, 0.9, 0.75)); if (drinking) { cola.position.y += 0.05; cola.rotation.z = 0.9 + 0.2 * Math.sin(t * 20); } else cola.rotation.z = 0;
  fizz.forEach((f, i) => { const on2 = t >= gasT - 0.2 && t < reirT + 0.3, u = ((t * 1.8 + i / 7) % 1); f.visible = on2; if (!on2) return; f.position.set(cola.position.x + 0.08 * Math.sin(u * 9 + i) * (i % 2 ? 1 : -1) + (i - 3) * 0.02, cola.position.y + 0.3 + 0.55 * u, 0.9); f.scale.setScalar(0.7 + 1.2 * u); });
  k.glyphAt(bubJ, T.q.set(px, 1.5, 0), 0.55, 0.45, popIn(t, reirT, carcaT + 0.2), 0.1 * Math.sin(t * 12));
  hicBubbles(t, HC, T.p, 1, 0.55, 0.3);
}

// ---------- CONSULTORIO ----------
function poseDoc(t) {
  const d1 = t >= c[5] && t < c[7], d2 = t >= c[9] && t < c[10], on = d1 || d2;
  [frog, bottle, bag, glass, lemonO].forEach(o => { o.visible = false; }); qs.forEach(q => { q.visible = false; }); okMark.visible = false; bigQ.visible = false; sparkD.forEach(s => { s.visible = false; });
  if (!on) return;
  doc.root.visible = true;
  const dxp = d1 ? DX + 0.62 : DX + 0.62;
  if (d1) {
    const shrug = win(t, c[5] + 0.15, c[5] + 1.6, 0.25), point = win(t, hipoT - 0.1, reflT + 0.8, 0.25), nope = win(t, ningT - 0.1, ningT + 1.3, 0.2);
    doc.pose(alive({ x: dxp, z: -0.1, face: lerp(-0.1, 0.3, point), y: hop(t, c[5] + 0.1, 0.12, 0.35), squash: breathe(t), look: V(DX, 1.3, 9), blink: blinkAt(t, 0.4), tilt: 0.2 * Math.sin(t * 7) * nope,
      handL: V(dxp - 0.5, 1.0 + 0.75 * Math.max(shrug, point * 0.9), 0.2), wL: Math.max(shrug, point), handR: V(dxp + 0.5, 1.05 + 0.5 * shrug + 0.4 * nope, 0.2), wR: Math.max(shrug, nope),
      ...moodAt(t, [[c[5], 'sly'], [raroT, 'worried'], [existeT + 0.3, 'surprised'], [hipoT, 'happy'], [ningT - 0.1, 'worried']]) }, t, 0.9));
    doc.head.getWorldPosition(T.d);
    // ? que aparecen sobre el doctor
    qs.forEach((q, i) => { const kk = popIn(t, c[5] + 0.5 + 0.35 * i, raroT + 0.8 + 0.1 * i + (i === 2 ? 0.6 : 0)); k.glyphAt(q, T.d, [-0.36, 0.38, 0.0][i], [0.45, 0.42, 0.78][i], kk, 0.18 * Math.sin(t * 6 + i)); });
    // rana y mamadera sobre el escritorio
    const fk = popIn(t, anfT - 0.5, c[7] - 0.1), bk = popIn(t, lacT - 0.45, c[7] - 0.1);
    frog.visible = fk > 0.01; frog.position.set(DX - 0.55, DY + hop(t, anfT + 0.2, 0.14, 0.4) + hop(t, anfT + 0.9, 0.14, 0.4), DZ); frog.scale.setScalar(Math.max(fk, 0.001)); frog.rotation.y = 0.2;
    bottle.visible = bk > 0.01; bottle.position.set(DX - 0.1, DY, DZ); bottle.scale.setScalar(Math.max(bk, 0.001)); bottle.rotation.z = 0.04 * Math.sin(t * 5); bottle.rotation.y = 0.3;
    bigQ.visible = false;
    const nk = popIn(t, ningT + 0.1, c[7] - 0.1); k.glyphAt(bigQ, T.q.set(DX + 0.05, 2.1, 0), 0, 0, nk * 0.0, 0);
  } else {
    // remedios: bolsa, vaso y limón sobre el escritorio; el oficinista (con hipo) prueba la bolsa
    const px = DX - 0.4;
    const rk = [popIn(t, remT - 0.1, c[10] - 0.1), popIn(t, remT + 0.15, c[10] - 0.1), popIn(t, remT + 0.4, c[10] - 0.1)];
    const usingBag = t >= ayuT - 0.15 && t < peroT - 0.1, shrug = win(t, peroT, pruT + 0.9, 0.25);
    P.root.visible = true;
    const fresh = t >= algT - 0.2 && t < HD[0] - 0.05;                  // un ratito sin hipo
    P.pose(alive({ x: px, z: -0.1, face: 0.35, y: hicHop(t, HD), look: V(DX, 1.3, 9), blink: blinkAt(t, 0.2),
      handR: usingBag ? V(px + 0.1, 1.2, 0.35) : V(px + 0.42, 1.0, 0.4), wR: 1, handL: usingBag ? V(px + 0.2, 1.05, 0.35) : V(px - 0.3, 0.9, 0.3), wL: usingBag ? 1 : 0.5,
      ...(usingBag ? moodAt(t, [[ayuT - 0.15, 'effort'], [algT, 'happy']]) : t < ayuT - 0.15 ? hicMood(t, [c[9] + 0.2], 'worried') : hicMood(t, HD, fresh ? 'happy' : 'neutral')) }, t, 0.3));
    P.head.getWorldPosition(T.p);
    doc.pose(alive({ x: dxp, z: -0.1, face: -0.4, squash: breathe(t), look: V(0, 1.3, 9), blink: blinkAt(t, 0.4), y: hop(t, c[9] + 0.1, 0.1, 0.3),
      handL: V(dxp - 0.5, 1.0 + 0.75 * shrug, 0.2), wL: shrug, handR: V(dxp + 0.45, 1.0 + 0.75 * shrug, 0.2), wR: shrug, ...moodAt(t, [[c[9], 'neutral'], [peroT - 0.1, 'sly'], [pruT, 'worried']]) }, t, 0.9));
    doc.head.getWorldPosition(T.d);
    bag.visible = rk[0] > 0.01; glass.visible = rk[1] > 0.01; lemonO.visible = rk[2] > 0.01;
    if (usingBag) { P.hand(1, T.h); bag.position.copy(T.h).add(V(0.03, -0.12, 0.05)); bag.scale.set(1, 1 + 0.25 * Math.sin((t - ayuT) * 7), 1); }
    else { bag.position.set(DX - 0.15, DY, DZ); bag.scale.setScalar(Math.max(rk[0], 0.001)); }
    glass.position.set(DX + 0.15, DY, DZ); glass.scale.setScalar(Math.max(rk[1], 0.001));
    lemonO.position.set(DX + 0.4, DY, DZ); lemonO.scale.setScalar(Math.max(rk[2], 0.001));
    k.glyphAt(okMark, T.p, 0.45, 0.6, popIn(t, algT, HD[0] - 0.1), 0.1 * Math.sin(t * 5));
    k.glyphAt(bigQ, T.d, 0.0, 0.8, popIn(t, pruT - 0.15, c[10] - 0.05), 0.15 * Math.sin(t * 6));
    qs.forEach((q, i) => { k.glyphAt(q, T.d, [-0.5, 0.05, 0.1][i], [0.35, 0.8, 0.5][i], i < 2 ? popIn(t, peroT + 0.1 * i, c[10] - 0.1) : 0, 0.18 * Math.sin(t * 6 + i)); });
    hicBubbles(t, HD, T.p, -1, 0.65, 0.38);
  }
}

// ---------- GRANJA ----------
function poseFarm(t) {
  const on = t >= c[7] && t < c[9];
  farmer.root.visible = on; pig.visible = on; sunG.visible = on; moonG.visible = on; pagesF.forEach(m => { m.visible = false; });
  if (!on) return;
  const fx = GX - 0.55;
  const wres = t < HF[0] - 0.1, flee = prog(t, cerdoT + 0.1, HF[0] + 0.1);
  const px = lerp(GX + 0.45, GX + 3.2, flee * flee), pz = 0.1 + 0.2 * flee;
  pig.position.set(px, hop(t, c[7] + 0.15, 0.18, 0.4) * (wres ? 1 : 0) + (wres ? 0.14 * Math.abs(Math.sin(t * 9)) : 0.06 * Math.abs(Math.sin(t * 20)) * (1 - flee)), pz); pig.rotation.y = wres ? 0.1 * Math.sin(t * 10) : 0;
  pig.scale.setScalar(1.15);
  const relief = smooth(t, fueT - 0.2, fueT + 0.5), last = HF[HF.length - 1], hm = t < fueT ? hicMood(t, HF, 'worried') : moodAt(t, [[fueT - 0.5, 'worried'], [fueT - 0.1, 'happy']]);
  const armsUp = t >= fueT ? win(t, fueT + 0.2, fueT + 1.4, 0.3) : 0;
  farmer.pose(alive({ x: fx, z: 0.05, face: wres ? 0.9 : 0.15, y: hicHop(t, HF, 0.3) + hop(t, fueT + 0.35, 0.18, 0.4) , lean: wres ? 0.22 : 0, squash: breathe(t) * (1 - 0.05 * relief), look: V(wres ? GX + 0.4 : GX, 1.3, wres ? 1.5 : 9), blink: blinkAt(t, 0.5),
    handL: wres ? V(fx + 0.5, 0.75 + 0.08 * Math.sin(t * 9), 0.45) : V(fx - 0.4, 1.0 + 0.6 * armsUp, 0.45), wL: wres ? 1 : armsUp, handR: wres ? V(fx + 0.5, 0.95 + 0.08 * Math.sin(t * 9 + 1), 0.25) : V(fx + 0.4, 1.0 + 0.6 * armsUp, 0.45), wR: wres ? 1 : armsUp, ...hm }, t, 0.2));
  farmer.head.getWorldPosition(T.f);
  hicBubbles(t, HF, T.f, 1, 0.55, 0.3);
  // días que pasan: sol y luna cruzan el cielo; después amanece
  const d = (t - 30.15) / 0.72, kd = Math.floor(d), fd = d - kd, cyc = t >= 30.15 && t < IMPACT + 0.1;
  sunG.visible = false; moonG.visible = false;
  if (cyc) { const a = PI * (1 - fd), g = kd % 2 === 0 ? sunG : moonG; g.visible = true; g.position.set(GX + 4.6 * Math.cos(a), 1.6 + 5.2 * Math.sin(a), -10); }
  else if (t >= IMPACT + 0.1) { const u = smooth(t, IMPACT + 0.1, fueT), a = PI * lerp(0.98, 0.66, u); sunG.visible = true; sunG.position.set(GX + 4.6 * Math.cos(a), 1.2 + 5.2 * Math.sin(a), -10); }
  pagesF.forEach((m, i) => { const u = (t - 30.35 - i * 0.2) / 1.1; m.visible = u > 0 && u < 1 && t < IMPACT + 0.1; if (!m.visible) return;
    m.position.set(GX - 1.6 + i * 0.9 + 0.3 * Math.sin(u * 6 + i), 2.2 + 3.0 * u, 1.0); m.rotation.z = (u * 5 + i) * (i % 2 ? 1 : -1); });
}

// ---------- PECHO ----------
function poseChest(t) {
  const on = t >= c[2] && t < c[4];
  chest.visible = on; airs.forEach(a => { a.visible = false; }); sparkP.forEach(s => { s.visible = false; }); diaBig.visible = false;
  if (!on) return;
  const sp = Math.max(pulse(t, spasms[0]), pulse(t, spasms[1])), br = 0.5 + 0.5 * Math.sin(t * 2.2);
  const calm = 1 - sp;
  dia.position.y = -0.3 - 0.3 * sp + 0.05 * br * calm; diaBody.scale.set(1.02 + 0.05 * sp, 0.3 - 0.07 * sp, 0.36);
  dia.position.x = 0.015 * Math.sin(t * 50) * sp;
  setFace(t < spasms[0] ? (t > diaT ? 'happy' : 'happy') : sp > 0.2 ? 'grit' : t > cierraT ? 'surprised' : 'happy', 0);
  lungs.forEach((g, i) => { const k2 = 1 + 0.06 * br * calm + 0.14 * sp; g.scale.set(k2, k2 * (1 + 0.03 * sp), 1); });
  chest.position.y = 1.6 + 0.03 * Math.sin(t * 2.2) * calm - 0.04 * sp;
  // glotis: se cierra con "cierra" y se abre otra vez después del hic
  const cl = smooth(t, cierraT - 0.12, cierraT + 0.12) * (1 - smooth(t, c[4] - 0.45, c[4] - 0.1));
  flaps.forEach((f, i) => { f.position.x = (i ? 1 : -1) * 0.26 * (1 - cl); });
  // aire que baja y frena en seco sobre la glotis cerrada
  airs.forEach((a, i) => { const t0 = aireT - 0.3 + 0.11 * i, u = (t - t0) / 0.75; if (u < 0 || t > hicT + 0.25) return;
    const hit = t > secoT - 0.05, y = lerp(4.25, 3.36 + 0.07 * i * 0, Math.min(u, 1) ** 1.1) + (hit ? 0.09 * (i % 3) * prog(t, secoT, secoT + 0.3) : 0);
    a.visible = true; a.position.set(CX + (i % 2 ? 0.03 : -0.03) + (hit ? 0.1 * (i - 2.5) * prog(t, secoT, secoT + 0.3) : 0) + (hit ? 0.015 * Math.sin(t * 40 + i) : 0), y, 0.4);
    a.scale.set(1 + (hit ? 0.25 : 0), 1 - (hit ? 0.25 : 0), 1); });
  k.glyphAt(sparkP[0], T.a.set(CX, 3.55, 0.3), -0.35, 0.1, popIn(t, secoT, hicT + 0.5), t * 2); k.glyphAt(sparkP[1], T.a.set(CX, 3.55, 0.3), 0.35, 0.15, popIn(t, secoT + 0.05, hicT + 0.5), t * 2 + 1);
  k.glyphAt(diaBig, T.a.set(CX, 3.7, 0.4), 0.55, 0.3, popIn(t, hicT - 0.02, c[4] - 0.02), -0.12 + 0.08 * Math.sin(t * 20));
}

// ---------- cámara ----------
const OC = [0, 1.5, 5.4];
k.shots([
  // OFICINA 1
  { t: 0, pos: [0, 1.45, 6.9], look: [0, 1.45, 0] },
  { t: 1.5, pos: [0.0, 1.55, 2.4], look: [0, 1.5, 0.4] },
  { t: c[1], pos: [-0.5, 1.5, 4.8], look: [-0.5, 1.45, 0] },
  { t: 3.55, pos: [-0.6, 3.8, 1.5], look: [-0.6, 3.75, -2.1] },
  { t: 4.45, pos: [0.65, 3.8, 1.5], look: [0.65, 3.75, -2.1] },
  { t: 5.35, pos: [0.0, 1.5, 6.9], look: [0, 1.4, 0] },
  // PECHO
  { t: c[2], pos: [CX, 1.6, 7.6], look: [CX, 1.6, 0], cut: true },
  { t: diaT - 0.2, pos: [CX, 1.4, 4.2], look: [CX, 1.4, 0] },
  { t: pulT - 0.3, pos: [CX, 2.3, 5.2], look: [CX, 2.3, 0] },
  { t: contraT - 0.15, pos: [CX, 1.2, 3.4], look: [CX, 1.2, 0] },
  { t: golpeT, pos: [CX, 1.6, 7.0], look: [CX, 1.6, 0] },
  { t: c[3], pos: [CX, 3.2, 4.6], look: [CX, 3.2, 0] },
  { t: instT - 0.1, pos: [CX, 3.3, 3.2], look: [CX, 3.3, 0] },
  { t: aireT - 0.15, pos: [CX, 3.0, 5.6], look: [CX, 3.0, 0] },
  { t: secoT - 0.2, pos: [CX, 3.5, 3.2], look: [CX, 3.5, 0] },
  { t: hicT - 0.45, pos: [CX, 2.0, 7.4], look: [CX, 2.0, 0] },
  // CANTINA
  { t: c[4], pos: [KX - 0.1, 1.45, 4.8], look: [KX - 0.1, 1.4, 0], cut: true },
  { t: comerT, pos: [KX - 0.4, 1.2, 3.0], look: [KX - 0.4, 1.15, 0] },
  { t: gasT - 0.1, pos: [KX - 0.2, 1.3, 3.6], look: [KX - 0.2, 1.25, 0] },
  { t: reirT - 0.1, pos: [KX + 0.1, 1.5, 5.4], look: [KX + 0.1, 1.4, 0] },
  { t: carcaT + 0.1, pos: [KX - 0.4, 1.65, 3.2], look: [KX - 0.4, 1.6, 0] },
  // CONSULTORIO 1
  { t: c[5], pos: [DX + 0.45, 1.5, 4.7], look: [DX + 0.45, 1.4, 0], cut: true },
  { t: 20.35, pos: [DX + 0.6, 1.75, 3.2], look: [DX + 0.6, 1.7, 0] },
  { t: 21.4, pos: [DX - 0.1, 1.9, 5.4], look: [DX - 0.1, 1.8, 0] },
  { t: c[6], pos: [DX + 0.05, 1.5, 5.2], look: [DX + 0.05, 1.5, 0] },
  { t: anfT - 0.7, pos: [DX - 0.5, 1.2, 3.2], look: [DX - 0.5, 1.0, 0] },
  { t: anfT + 0.1, pos: [DX - 0.55, 1.0, 2.5], look: [DX - 0.55, 0.98, 0] },
  { t: lacT - 0.5, pos: [DX - 0.35, 1.15, 2.8], look: [DX - 0.35, 1.0, 0] },
  { t: ningT - 0.1, pos: [DX + 0.75, 1.7, 3.6], look: [DX + 0.75, 1.65, 0] },
  // GRANJA
  { t: c[7], pos: [GX + 0.1, 1.4, 6.4], look: [GX + 0.1, 1.2, 0], cut: true },
  { t: cerdoT - 0.2, pos: [GX + 0.0, 1.1, 4.9], look: [GX + 0.0, 1.0, 0] },
  { t: HF[0] - 0.2, pos: [GX - 0.5, 1.5, 3.9], look: [GX - 0.5, 1.45, 0] },
  { t: c[8], pos: [GX + 0.3, 2.2, 8.0], look: [GX + 0.3, 2.4, 0] },
  { t: manT - 0.3, pos: [GX - 0.5, 1.5, 3.8], look: [GX - 0.5, 1.45, 0] },
  { t: expT - 0.1, pos: [GX + 0.1, 1.9, 7.4], look: [GX + 0.1, 1.9, 0] },
  { t: fueT - 0.35, pos: [GX - 0.5, 1.5, 3.8], look: [GX - 0.5, 1.45, 0] },
  // CONSULTORIO 2
  { t: c[9], pos: [DX + 0.05, 1.35, 5.2], look: [DX + 0.05, 1.3, 0], cut: true },
  { t: ayuT - 0.3, pos: [DX - 0.4, 1.2, 3.0], look: [DX - 0.4, 1.1, 0] },
  { t: peroT - 0.1, pos: [DX + 0.5, 1.6, 3.4], look: [DX + 0.5, 1.55, 0] },
  { t: pruT - 0.2, pos: [DX + 0.05, 1.5, 5.8], look: [DX + 0.05, 1.4, 0] },
  // OFICINA 2
  { t: c[10], pos: [0, 1.45, 7.0], look: [0, 1.4, 0], cut: true },
  { t: tenT - 0.1, pos: [0.0, 1.55, 2.4], look: [0, 1.5, 0.4] },
  { t: nadieT - 0.1, pos: [0, 1.45, 6.9], look: [0, 1.45, 0] },
  { t: 40.9, pos: [0, 1.45, 6.9], look: [0, 1.45, 0] },
]);

// ---------- carteles ----------
tag({ text: '¿Para qué sirve?', big: true, off: BIG, from: -0.4, to: c[1] - 0.05 });
tag({ text: 'Récord mundial', big: true, off: BIG, from: c[1] + 0.15, to: sesentaT() - 0.1 });
function sesentaT() { return at('sesenta', c[1]); }
tag({ text: '68 años', big: true, off: BIG, from: sesentaT() - 0.05, to: c[2] });
tag({ text: 'Dentro del pecho', big: true, off: BIG, from: c[2] + 0.05, to: diaT - 0.15 });
tag({ text: 'Diafragma', at: () => T.a.set(CX, 1.3, 0.6), off: [190, -170], from: diaT, to: pulT - 0.1 });
tag({ text: 'Pulmones', at: () => T.a.set(CX + 0.62, 2.28, 0.6), off: [190, -120], from: pulT, to: contraT - 0.1 });
tag({ text: '¡Espasmo!', big: true, off: BIG, from: contraT - 0.05, to: c[3] - 0.05 });
tag({ text: 'Glotis', at: () => T.a.set(CX + 0.12, 3.15, 0.6), off: [170, -150], from: glotT, to: aireT - 0.1 });
tag({ text: 'Aire', at: () => T.a.set(CX, 3.7, 0.6), off: [170, -100], from: aireT + 0.05, to: secoT - 0.1 });
tag({ text: 'Comer rápido', big: true, off: BIG, from: comerT - 0.1, to: gasT - 0.2 });
tag({ text: 'Gaseosa', big: true, off: BIG, from: gasT - 0.2, to: reirT - 0.2 });
tag({ text: 'Reírse mucho', big: true, off: BIG, from: reirT - 0.2, to: c[5] - 0.05 });
tag({ text: 'Lo más raro', big: true, off: BIG, from: c[5] + 0.05, to: raroT + 0.3 });
tag({ text: '¿Para qué existe?', big: true, off: BIG, from: raroT + 0.3, to: c[6] - 0.05 });
tag({ text: 'Hipótesis', big: true, off: BIG, from: hipoT - 0.05, to: anfT - 0.55 });
tag({ text: 'Anfibios', at: () => T.a.set(DX - 0.55, 1.25, 0.5), off: [-20, -190], from: anfT - 0.3, to: lacT - 0.5 });
tag({ text: 'Lactancia', at: () => T.a.set(DX - 0.1, 1.35, 0.5), off: [30, -200], from: lacT - 0.3, to: ningT - 0.1 });
tag({ text: 'Sin comprobar', big: true, off: BIG, from: ningT - 0.05, to: c[7] - 0.05 });
tag({ text: 'Nebraska, 1922', big: true, off: BIG, from: c[7] + 0.05, to: granT + 0.1 });
tag({ text: 'Charles Osborne', at: () => T.f, off: [90, -250], from: granT + 0.1, to: cerdoT + 0.5 });
tag({ text: 'Sin parar', big: true, off: BIG, from: HF[0] - 0.1, to: IMPACT - 0.1 });
tag({ text: '1922 → 1990', big: true, off: BIG, from: IMPACT + 0.05, to: fueT - 0.25 });
tag({ text: '¡Se acabó!', big: true, off: BIG, from: fueT - 0.2, to: c[9] - 0.05 });
tag({ text: 'Remedios caseros', big: true, off: BIG, from: c[9] + 0.05, to: ayuT - 0.1 });
tag({ text: 'A algunos', big: true, off: BIG, from: ayuT - 0.05, to: peroT - 0.05 });
tag({ text: 'Sin pruebas', big: true, off: BIG, from: pruT - 0.2, to: c[10] - 0.05 });
tag({ text: 'Todos tenemos hipo', big: true, off: BIG, from: tenT - 0.1, to: nadieT - 0.1 });
tag({ text: '¿Para qué sirve?', big: true, off: BIG, from: 40.85, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
[...HO, ...HO2, ...HC, ...HF, ...HD].filter(x => x > 0.05).forEach(x => sfx(x, 'pop', 0.55));
sfx(0.1, 'pop', 0.55);
sfx(contraT - 0.1, 'thud', 0.7); sfx(aireT - 0.2, 'thud', 0.6);
sfx(cierraT, 'clang', 0.6); sfx(secoT, 'tap', 0.7);
sfx(hicT, 'boom', 0.4); sfx(hicT - 0.15, 'riser_to', 0.6);
sfx(comerT, 'tap', 0.4); sfx(gasT + 0.1, 'hiss', 0.5); sfx(reirT, 'pop', 0.5);
sfx(anfT, 'pop', 0.6); sfx(lacT, 'pop', 0.6); sfx(ningT, 'tap', 0.4);
sfx(c[7] + 0.15, 'thud', 0.5); sfx(cerdoT, 'puff', 0.5);
sfx(IMPACT, 'riser_to', 1); sfx(IMPACT, 'boom', 0.6); sfx(fueT, 'pop', 0.7);
sfx(remT, 'pop', 0.5); sfx(ayuT + 0.2, 'puff', 0.5); sfx(pruT, 'tap', 0.5);

k.follow(t => t < c[2] ? V(0, 1.2, 0) : t < c[4] ? V(CX, 1.6, 0) : t < c[5] ? V(KX, 1.2, 0) : t < c[7] ? V(DX, 1.2, 0) : t < c[9] ? V(GX, 1.2, 0) : t < c[10] ? V(DX, 1.2, 0) : V(0, 1.2, 0));
k.run(t => { [P, boss, colg, doc, farmer, cj].forEach(x => { x.root.visible = false; }); pointer.visible = false; mug.visible = false; hicPool.forEach(m => { m.visible = false; });
  poseOffice(t); poseCantina(t); poseDoc(t); poseFarm(t); poseChest(t); });
