// Episodio (En 60 Segundos): el bostezo se contagia. Colectivo, zoológico, casa con perro y laboratorio.
// Cuatro decorados lado a lado en x: COLECTIVO (0), ZOO (40), CASA (80), LABORATORIO (120). Todo lo chico con tamaños absolutos.
//
// LISTA DE TOMAS (tiempos de out/bostezo/timing.json)
//  0.00 COLECTIVO general: el protagonista bosteza enorme, cartel "¡Se contagia!" (cuadro 0)
//  1.40 plano medio de la pasajera A, que lo copia; 2.15 contrapicado del B (bosteza); 2.90 general abierto: bosteza todo el pasaje
//  3.71 C con las manos en los ojos ("ni hace falta verlo"); 4.85 primer plano de C que bosteza igual
//  6.15 general: el AAAH vuela hacia D (oírlo); 6.90 D de cerca bosteza; 7.45 A con globo de pensamiento (pensarlo)
//  8.15 A bosteza; 8.40 B leyendo "BOSTEZOS" (leer); 9.20 B de cerca, bosteza
//  9.82 CORTE al ZOO: dos chimpancés y el monitor; 11.2 los dos mirando; 12.45 el monitor (chimpa que bosteza); 13.4 chimpancé bosteza de cerca
// 14.30 CORTE a la CASA: persona y perro (general); 15.35 la persona bosteza; 16.55 el perro de cerca, bosteza; 17.55 plano medio, la persona de nuevo
// 18.99 llega un nene: el adulto bosteza y el nene no; 20.5 cara del nene; 21.5 el adulto bosteza otra vez, el nene sigue igual
// 22.76 CORTE al ZOO: chimpancé adulto bosteza y la cría no; 23.45 cara de la cría
// 23.98 CORTE al LABORATORIO: general, el científico con "?"; 25.0 su cara; 25.75 pizarra "¿POR QUÉ?"
// 26.49 el tanque de oxígeno (silencio del impacto); 27.4 el sujeto se ahoga; 28.5 el científico anota; 29.3 el tanque larga oxígeno
// 30.1 general: burbujas de O2 hacia el sujeto; 31.0 cara del sujeto, bosteza igual
// 32.19 pizarra del cerebro; 33.45 el sujeto toma la compresa; 34.4 compresa en la frente; 35.35 monitor que bosteza y el sujeto como si nada; 36.2 general, bosteza el científico
// 37.10 CORTE al COLECTIVO: general; 38.15 el protagonista bosteza; 39.3 general abierto, cadena; 40.3 contrapicado; 40.95 primer plano (loop con el cuadro 0)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, lamp } from '/lib/decor.js';

const k = await setup('bostezo');
const { scene, c, at, END, sfx, tag, BIG } = k;
const BX = 0, ZX = 40, HX = 80, LX = 120;
const T = { p: V(0, 0, 0), q: V(0, 0, 0), a: V(0, 0, 0) };
const easeIO = u => u * u * (3 - 2 * u);
const smooth = (t, a, b) => easeIO(clamp01((t - a) / (b - a)));
const lv = (a, b, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u), lerp(a.z, b.z, u));
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
const sph = (parent, r, color, x, y, z, sx = 1, sy = 1, sz = 1, w = 0.014) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), flat(color)), w); m.scale.set(sx, sy, sz); m.position.set(x, y, z); parent.add(m); return m; };
const cyl = (parent, r1, r2, h, color, x, y, z, w = 0.014) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 16), flat(color)), w); m.position.set(x, y, z); parent.add(m); return m; };
function bubble(text, color = '#ffd23a', w = 1.0) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  const size = Math.min(170, 470 / (text.length * 0.7)); g.font = `800 ${size}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 34; g.strokeStyle = '#1e1428'; g.strokeText(text, 256, 136); g.fillStyle = color; g.fillText(text, 256, 136);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }));
  m.renderOrder = 10; m.visible = false; scene.add(m); return m;
}

// ---------- bostezos: ventanas de 1,15 s ----------
const YD = 1.15;
const ya = (t, list) => list.reduce((m, x) => Math.max(m, win(t, x, x + YD, 0.3)), 0);
const yMood = (t, list, rest = 'neutral') => { const keys = [[-99, rest]]; list.forEach(x => keys.push([x, 'happy'], [x + YD, rest])); return moodAt(t, keys); };
const aaah = (m, t, list, head, sc = 0.85, side = 1, dx = 0.55, dy = 0.5) => {
  let on = false;
  for (const x of list) { const u = t - x; if (u < 0 || u > YD) continue; on = true;
    k.glyphAt(m, head, side * Math.min(dx, 0.32), dy + 0.03 * prog(u, 0, 0.9), sc * back(u / 0.25) * (1 - prog(u, 0.85, 1.15)), side * -0.1 * Math.sin(u * 9)); }
  if (!on) m.visible = false;
};
const AB = {}; ['P', 'A', 'B', 'C', 'D', 'H', 'S', 'ch1', 'ch2', 'baby', 'dog'].forEach(n => { AB[n] = bubble('AAAH', '#ffd23a', 0.6); });

// ---------- gente ----------
const P = makeToon({ shirt: 0x3b82c4, hair: 0x4a3222, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(P.root);
const A = makeToon({ shirt: 0xc8443a, hair: 0x23262d, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(A.root);
const B = makeToon({ shirt: 0x3f8f6b, hair: 0x9aa0a8, hat: { type: 'bowler', color: 0x2b2f3a, band: 0x15171c }, mustache: true, detail: ['collar', 'tie'], trim: 0xffffff }); scene.add(B.root);
const C = makeToon({ shirt: 0xd9b23a, hair: 0xe0b050, detail: ['collar', 'belt'], trim: 0xffffff }); scene.add(C.root);
const D = makeToon({ shirt: 0x7a5aa8, hair: 0x4a3222, detail: ['stripes'], trim: 0xffffff }); scene.add(D.root);
const H = makeToon({ shirt: 0xe0803a, hair: 0x23262d, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(H.root);
const S = makeToon({ shirt: 0xf4f1e8, hair: 0x8a6a3a, mustache: true, detail: ['collar', 'buttons'], trim: 0x3b82c4 }); scene.add(S.root);
const KID = makeToon({ shirt: 0xe0663a, hair: 0x23262d, detail: ['stripes'] }); scene.add(KID.root);

// =====================================================================================
// COLECTIVO (x = 0)
// =====================================================================================
surface(scene, tex.tiles({ base: '#c9d6e2', line: '#b4c3d1', n: 5 }, 20, 5), 40, 12, BX, 6, -2.2);
surface(scene, tex.tiles({ base: '#8f98a6', line: '#7a8392', n: 4 }, 10, 7), 40, 30, BX, 0.001, 0, true);
k.plane(scene, 0x2f6fb0, 40, 1.4, BX, 0.7, -2.19); k.plane(scene, INK, 40, 0.07, BX, 1.42, -2.18);
for (const x of [-2.4, -0.8, 0.8, 2.4]) windowPic(scene, 1.3, 0.8, BX + x, 2.1, -2.17);
block(scene, 0x2f6fb0, -3.2, 3.2, 0.0, 0.46, -1.95, -1.55, 0.018); block(scene, 0x2a5f9a, -3.2, 3.2, 0.46, 1.1, -2.15, -2.0, 0.018);
{ const rail = cyl(scene, 0.025, 0.025, 7, 0xb9c2cc, BX, 2.3, -1.0, 0.008); rail.rotation.z = PI / 2; }
for (const x of [-1.6, -0.8, 0.8, 1.6]) { cyl(scene, 0.012, 0.012, 0.8, 0x23262d, BX + x - 0.4, 1.9, -1.2, 0.004); const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 18), flat(0xffd23a)), 0.006); r.position.set(BX + x - 0.4, 1.55, -1.2); scene.add(r); }
for (const x of [-0.4, 0.4]) cyl(scene, 0.03, 0.03, 2.3, 0xb9c2cc, BX + x, 1.15, -0.95, 0.008);
{ const s60 = k.sign('60', 0.6, 0.4); s60.position.set(BX - 3.0, 3.3, -2.15); scene.add(s60); }
const phone = new THREE.Group(); scene.add(phone); block(phone, 0x23262d, -0.07, 0.07, -0.12, 0.12, 0.012, -0.012, 0.008); k.plane(phone, 0x7cc4f0, 0.1, 0.18, 0, 0, 0.015);
const book = new THREE.Group(); scene.add(book);
picture(book, 0.5, 0.36, 0, 0, 0, (g, W, H2) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H2); g.fillStyle = '#c8443a'; g.fillRect(10, 10, W - 20, H2 - 20); g.fillStyle = '#ffd23a'; g.font = '800 46px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BOSTEZOS', W / 2, H2 / 2); }, 320);
const thoughtB = bubble('AAAH', '#ffd23a', 0.6);
const dots = [0.07, 0.11].map(r => { const g = new THREE.Group(); scene.add(g); disc(g, r + 0.022, INK, 0, 0, 0); disc(g, r, 0xffffff, 0, 0, 0.004); g.renderOrder = 9; g.visible = false; return g; });
const flyB = bubble('AAAH', '#ffd23a', 0.45);

// =====================================================================================
// ZOO (x = 40)
// =====================================================================================
surface(scene, tex.grass({ base: '#8fcf5a', blade: '#6bb040', light: '#a8e070' }, 14, 10), 36, 30, ZX, 0.001, 0, true);
{ for (const [dx, r, col] of [[-4, 5, 0xa9d68a], [2, 6, 0x9ccf7a], [7, 4.5, 0xa9d68a]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: col })); h.scale.y = 0.45; h.position.set(ZX + dx, 0, -11); scene.add(h); } }
k.cloud(ZX - 3.6, 6.2, -9, 1.1); k.cloud(ZX + 2.4, 7.4, -9, 0.9); k.cloud(ZX + 5.5, 6.0, -9, 0.8);
k.tree(ZX - 3.2, -3.8, { h: 2.8 }); k.tree(ZX + 3.6, -3.6, { h: 2.5, leaf: 0x6dbb58 }); k.tree(ZX + 5.2, -5.0, { h: 2.8 });
k.birds([[ZX, 6.2, 0], [ZX, 5.4, 6]]);
for (let i = -5; i <= 5; i++) block(scene, 0x9a6638, ZX + i * 0.9 - 0.05, ZX + i * 0.9 + 0.05, 0, 1.0, -1.55, -1.65, 0.012);
block(scene, 0xb8793f, ZX - 5, ZX + 5, 0.7, 0.8, -1.54, -1.66, 0.01); block(scene, 0xb8793f, ZX - 5, ZX + 5, 0.3, 0.4, -1.54, -1.66, 0.01);
sph(scene, 1, 0xb9bec8, ZX - 1.9, 0.3, -0.8, 0.7, 0.45, 0.5, 0.02); sph(scene, 1, 0xa7adb8, ZX + 1.9, 0.25, -0.9, 0.55, 0.38, 0.45, 0.02);
for (const [dx, r] of [[-2.8, 0.5], [2.6, 0.6], [-1.0, 0.45]]) sph(scene, r, 0x5fb35a, ZX + dx, 0.45, -2.2, 1.3, 1, 0.7, 0.02);
function makeChimp(s) {
  const g = new THREE.Group(); scene.add(g); const fur = 0x4a3322, skin = 0xd9ad88;
  sph(g, 0.33, fur, 0, 0.52, 0, 1, 1.15, 0.85, 0.02);
  sph(g, 1, 0x6b4a33, 0, 0.46, 0.2, 0.2, 0.25, 0.1, 0.01);
  const head = new THREE.Group(); head.position.set(0, 1.08, 0.04); g.add(head);
  sph(head, 0.27, fur, 0, 0, 0, 1, 1, 1, 0.02);
  sph(head, 1, skin, 0, -0.03, 0.14, 0.17, 0.15, 0.16, 0.012);
  for (const sd of [-1, 1]) sph(head, 0.075, skin, sd * 0.28, 0.02, 0, 1, 1, 0.5, 0.01);
  const eyes = [-1, 1].map(sd => { const e = disc(head, 0.03, 0xffffff, sd * 0.075, 0.035, 0.306); const p = disc(head, 0.015, INK, sd * 0.075, 0.035, 0.309); return { e, p }; });
  const brows = [-1, 1].map(sd => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.022), INK); b.position.set(sd * 0.075, 0.085, 0.3); b.rotation.z = -sd * 0.15; head.add(b); return b; });
  const mouth = disc(head, 0.05, INK, 0, -0.105, 0.31, 0.012); const tongue = disc(head, 0.03, 0xe8667a, 0, -0.12, 0.312, 0.01);
  for (const sd of [-1, 1]) { const arm = cyl(g, 0.06, 0.05, 0.7, fur, sd * 0.38, 0.5, 0.05, 0.012); arm.rotation.z = sd * 0.12; sph(g, 0.075, skin, sd * 0.42, 0.14, 0.08, 1, 0.9, 1, 0.01); sph(g, 0.13, fur, sd * 0.2, 0.1, 0.22, 1, 0.7, 1.3, 0.012); }
  g.scale.setScalar(s); g.visible = false;
  return { g, head, eyes, brows, mouth, tongue, s };
}
function poseChimp(ch, x, z, t, list, face = 0.3, look = 0) {
  const a = ya(t, list);
  ch.g.position.set(x, 0.015 * Math.sin(t * 2.6 + x), z); ch.g.rotation.y = face; ch.g.scale.set(ch.s * (1 + 0.012 * Math.sin(t * 2.6)), ch.s * (1 + 0.01 * Math.sin(t * 2.6 + 1) + 0.03 * a), ch.s);
  ch.head.rotation.x = -0.28 * a + 0.03 * Math.sin(t * 1.7); ch.head.rotation.y = look + 0.05 * Math.sin(t * 1.3 + x);
  ch.mouth.scale.set(0.05 + 0.03 * a, 0.012 + 0.09 * a, 1); ch.mouth.position.y = -0.105 - 0.04 * a; ch.tongue.visible = a > 0.3; ch.tongue.scale.set(0.035, 0.012 + 0.04 * a, 1); ch.tongue.position.y = -0.14 - 0.04 * a;
  const bl = blinkAt(t, x); ch.eyes.forEach(e => { e.e.scale.set(0.03, 0.03 * (1 - 0.9 * Math.max(a, bl)), 1); e.p.visible = a < 0.5 && bl < 0.5; });
  ch.head.getWorldPosition(T.p); return T.p;
}
const chA = makeChimp(1.0), chB = makeChimp(1.0), chBaby = makeChimp(0.5);
const faceDraw = (open, fur, skin) => (g, W, H2) => {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H2); g.fillStyle = '#bfe3f2'; g.fillRect(10, 10, W - 20, H2 - 20);
  g.fillStyle = fur; g.beginPath(); g.arc(W / 2, H2 / 2, H2 * 0.36, 0, 7); g.fill(); g.fillStyle = skin; g.beginPath(); g.ellipse(W / 2, H2 * 0.54, H2 * 0.22, H2 * 0.2, 0, 0, 7); g.fill();
  g.fillStyle = '#1e1428'; [-1, 1].forEach(sd => { g.beginPath(); g.arc(W / 2 + sd * W * 0.09, H2 * 0.45, 7, 0, 7); g.fill(); });
  g.beginPath(); g.ellipse(W / 2, H2 * (open ? 0.66 : 0.64), W * 0.07, open ? H2 * 0.1 : H2 * 0.012, 0, 0, 7); g.fill();
};
function makeMonitor(x, y, z, ry, fur, skin) {
  const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = ry; scene.add(gr);
  cyl(gr, 0.05, 0.05, y - 0.35, 0x5d6772, 0, (y - 0.35) / 2, 0, 0.01); block(gr, 0x2b2f3a, -0.3, 0.3, y - 0.3, y + 0.3, 0.02, -0.04, 0.012);
  const s0 = picture(gr, 0.5, 0.5, 0, y, 0.025, faceDraw(false, fur, skin), 256), s1 = picture(gr, 0.5, 0.5, 0, y, 0.026, faceDraw(true, fur, skin), 256);
  return { gr, s0, s1 };
}
const zMon = makeMonitor(ZX + 0.8, 1.1, 0.1, -0.55, '#4a3322', '#d9ad88');

// =====================================================================================
// CASA (x = 80)
// =====================================================================================
surface(scene, tex.stripes({ a: '#f2d9b5', b: '#ecd0a8', dot: '#e2c297' }, 20, 5.5), 40, 12, HX, 6, -2.2);
surface(scene, tex.planks({ base: '#b88a5a', line: '#8f6538' }, 10, 7), 40, 30, HX, 0.001, 0, true);
k.plane(scene, 0x8a5a3a, 40, 0.5, HX, 0.25, -2.19); k.plane(scene, INK, 40, 0.05, HX, 0.52, -2.18);
windowPic(scene, 1.4, 1.5, HX - 1.9, 2.3, -2.17, { curtain: '#d63c3c' });
picture(scene, 0.9, 0.7, HX + 0.4, 2.5, -2.15, (g, W, H2) => { g.fillStyle = '#7a4b2a'; g.fillRect(0, 0, W, H2); g.fillStyle = '#cfeaf7'; g.fillRect(10, 10, W - 20, H2 - 20); g.fillStyle = '#59c36a'; g.fillRect(10, H2 * 0.6, W - 20, H2 * 0.4 - 10); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(W * 0.75, H2 * 0.32, 22, 0, 7); g.fill(); }, 256);
block(scene, 0x3f8f8f, HX + 1.0, HX + 3.6, 0, 0.55, -1.2, -2.0, 0.02); block(scene, 0x4aa0a0, HX + 1.0, HX + 3.6, 0.55, 1.2, -1.95, -2.1, 0.02);
for (const x of [1.4, 2.3, 3.2]) sph(scene, 0.22, 0xf2d9b5, HX + x, 0.72, -1.4, 1.2, 0.6, 0.8, 0.012);
{ const pot = new THREE.Group(); pot.position.set(HX - 3.0, 0, -1.4); scene.add(pot); block(pot, 0xb5654a, -0.2, 0.2, 0, 0.4, 0.2, -0.2, 0.016); for (const [dx, dy, r] of [[0, 0.9, 0.34], [-0.24, 0.65, 0.26], [0.24, 0.68, 0.26]]) sph(pot, r, 0x4f9a5a, dx, dy, 0, 1, 1, 1, 0.02); }
lamp(scene, HX - 2.4, -1.5);
{ const rug = new THREE.Mesh(new THREE.CircleGeometry(1.8, 36), new THREE.MeshBasicMaterial({ color: 0xc8643a })); rug.rotation.x = -PI / 2; rug.position.set(HX + 0.1, 0.004, 0.2); rug.scale.set(1.4, 1, 1); scene.add(rug); }
const dog = new THREE.Group(); scene.add(dog); const dogHead = new THREE.Group(); dogHead.position.set(0, 0.62, 0.02); dog.add(dogHead);
const dogEyes = [], dogParts = {};
{ sph(dog, 0.2, 0xc98f55, 0, 0.3, -0.02, 1, 1.25, 0.9, 0.016); sph(dog, 1, 0xf0d9b0, 0, 0.26, 0.15, 0.12, 0.18, 0.06, 0.008);
  sph(dogHead, 0.16, 0xc98f55, 0, 0, 0, 1, 1, 1, 0.016); sph(dogHead, 0.075, 0xe3b27a, 0, -0.06, 0.13, 1, 0.8, 1, 0.01); sph(dogHead, 0.025, 0x1e1428, 0, -0.035, 0.205, 1, 0.8, 1, 0.004);
  for (const sd of [-1, 1]) { const ear = sph(dogHead, 0.07, 0x8a5a2e, sd * 0.15, 0.02, -0.02, 0.5, 1.4, 0.5, 0.01); ear.rotation.z = sd * 0.3;
    const e = disc(dogHead, 0.032, 0xffffff, sd * 0.065, 0.05, 0.145); const p = disc(dogHead, 0.016, INK, sd * 0.065, 0.05, 0.148); dogEyes.push({ e, p });
    cyl(dog, 0.04, 0.035, 0.24, 0xc98f55, sd * 0.09, 0.12, 0.12, 0.01); sph(dog, 0.045, 0xe3b27a, sd * 0.09, 0.025, 0.15, 1, 0.6, 1.3, 0.008); }
  dogParts.mouth = disc(dogHead, 0.05, INK, 0, -0.105, 0.14, 0.01); dogParts.tongue = disc(dogHead, 0.03, 0xe8667a, 0, -0.12, 0.142, 0.01);
  dogParts.tail = sph(dog, 0.06, 0xc98f55, 0.2, 0.15, -0.15, 0.6, 1.5, 0.6, 0.01); }
function poseDog(x, z, t, list, face = -0.25) {
  const a = ya(t, list); dog.position.set(x, 0, z); dog.rotation.y = face; dog.scale.set(1.35, 1.35 * (1 + 0.015 * Math.sin(t * 3)), 1.35);
  dogHead.rotation.x = -0.45 * a + 0.04 * Math.sin(t * 2); dogHead.rotation.z = 0.12 * Math.sin(t * 1.3) * (1 - a);
  dogParts.mouth.scale.set(0.05 + 0.03 * a, 0.01 + 0.075 * a, 1); dogParts.mouth.position.y = -0.105 - 0.03 * a; dogParts.tongue.visible = a > 0.3; dogParts.tongue.scale.set(0.035, 0.01 + 0.04 * a, 1); dogParts.tongue.position.y = -0.135 - 0.03 * a;
  dogParts.tail.rotation.z = 0.5 * Math.sin(t * 9); const bl = blinkAt(t, 0.7); dogEyes.forEach(e => { e.e.scale.set(0.032, 0.032 * (1 - 0.9 * Math.max(a, bl)), 1); e.p.visible = a < 0.5 && bl < 0.5; });
  dogHead.getWorldPosition(T.q); return T.q;
}

// =====================================================================================
// LABORATORIO (x = 120)
// =====================================================================================
surface(scene, tex.tiles({ base: '#dfeaef', line: '#bccfd8', n: 6 }, 14, 4), 36, 10, LX, 5, -2.2);
surface(scene, tex.tiles({ base: '#aeb8c2', line: '#8995a1', n: 3 }, 14, 10), 36, 24, LX, 0.001, 0, true);
k.plane(scene, 0x5a86b8, 36, 0.9, LX, 0.45, -2.19); k.plane(scene, INK, 36, 0.06, LX, 0.92, -2.18);
block(scene, 0x7a4b2a, LX - 2.4, LX + 2.4, 0, 0.85, -1.0, -1.7, 0.018); block(scene, 0x9a6638, LX - 2.5, LX + 2.5, 0.85, 0.92, -0.95, -1.75, 0.016);
for (const [x, col] of [[1.2, 0x59c36a], [1.55, 0xf08a9a], [1.9, 0x7cc4f0]]) { sph(scene, 0.11, col, LX + x, 1.08, -1.35, 1, 1, 1, 0.012); cyl(scene, 0.04, 0.04, 0.12, 0xdff0fa, LX + x, 1.22, -1.35, 0.008); }
const lMon = makeMonitor(LX - 0.3, 1.0, -1.35, 0, '#6b4a33', '#f6d2ae');
picture(scene, 1.5, 1.0, LX - 0.95, 2.35, -2.15, (g, W, H2) => { g.fillStyle = '#7a4b2a'; g.fillRect(0, 0, W, H2); g.fillStyle = '#2f5d50'; g.fillRect(10, 10, W - 20, H2 - 20); g.fillStyle = '#f4f1e8'; g.font = '800 60px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¿POR QUÉ?', W / 2, H2 * 0.5); }, 512);
picture(scene, 1.5, 1.0, LX + 0.75, 2.35, -2.15, (g, W, H2) => {
  g.fillStyle = '#7a4b2a'; g.fillRect(0, 0, W, H2); g.fillStyle = '#2f5d50'; g.fillRect(10, 10, W - 20, H2 - 20);
  g.fillStyle = '#f08aa0'; g.strokeStyle = '#1e1428'; g.lineWidth = 6; [[-0.17, 0], [0.01, -0.02], [-0.08, 0.1], [0.07, 0.1]].forEach(([dx, dy]) => { g.beginPath(); g.ellipse(W * 0.38 + dx * W, H2 * 0.42 + dy * H2 * 0.8, W * 0.13, H2 * 0.17, 0, 0, 7); g.fill(); g.stroke(); });
  g.fillStyle = '#f4f1e8'; g.fillRect(W * 0.78, H2 * 0.2, 22, H2 * 0.5); g.fillStyle = '#7cc4f0'; g.fillRect(W * 0.78, H2 * 0.45, 22, H2 * 0.25); g.beginPath(); g.arc(W * 0.78 + 11, H2 * 0.74, 26, 0, 7); g.fill();
  g.fillStyle = '#ffd23a'; g.font = '800 44px Montserrat'; g.textAlign = 'center'; g.fillText('CEREBRO', W * 0.4, H2 * 0.88); }, 512);
const tank = new THREE.Group(); tank.position.set(LX + 1.05, 0, 0.1); scene.add(tank);
{ cyl(tank, 0.22, 0.22, 1.1, 0x59c36a, 0, 0.55, 0, 0.018); sph(tank, 0.22, 0x59c36a, 0, 1.1, 0, 1, 0.6, 1, 0.018); cyl(tank, 0.05, 0.05, 0.14, 0xb9c2cc, 0, 1.3, 0, 0.01);
  picture(tank, 0.34, 0.3, 0, 0.62, 0.225, (g, W, H2) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H2); g.fillStyle = '#f4f8fb'; g.fillRect(8, 8, W - 16, H2 - 16); g.fillStyle = '#1e1428'; g.font = '800 120px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('O2', W / 2, H2 / 2 + 6); }, 200); }
const pack = new THREE.Group(); scene.add(pack); k.plane(pack, INK, 0.36, 0.17, 0, 0, 0); k.plane(pack, 0x9fdcf5, 0.32, 0.13, 0, 0, 0.003);
const flakes = [0, 1, 2].map(() => k.glyph('✦', '#cfefff', 0.3));
const o2s = [0, 1, 2, 3, 4].map(() => k.glyph('O2', '#bfe8ff', 0.4));
const qs = [0, 1, 2].map(() => k.glyph('?', '#ffd23a', 0.5));

// ---------- ayudas ----------
const stand = (p, x, z, t, list, o = {}) => {
  const a = ya(t, list), L = o.handL, R = o.handR;
  const pr = { ...(o.mood ? { mood: o.mood, mood2: o.mood, mix: 1 } : {}), x, z, face: o.face || 0, y: o.y || 0, squash: breathe(t, x) * (1 + 0.04 * a), lean: -0.12 * a, tilt: -0.18 * a, look: V(0, 1.3, 9), blink: blinkAt(t, x), ...(o.mood ? {} : yMood(t, list, o.rest || 'neutral')) };
  if (o.big) { pr.handL = V(x - 0.5, 1.0 + 0.62 * a, z + 0.4); pr.handR = V(x + 0.5, 1.0 + 0.62 * a, z + 0.4); pr.wL = pr.wR = a; }
  else { pr.handL = L ? L.h : V(x - 0.3, 0.9, z + 0.3); pr.wL = L ? L.w : 0.6;
    const cov = o.cover === false ? 0 : a; pr.handR = R ? R.h : lv(V(x + 0.3, 0.95, z + 0.3), V(x + 0.03, 1.26, z + 0.38), cov); pr.wR = R ? R.w : 1; }
  p.pose(alive(pr, t, o.k || 0)); p.head.getWorldPosition(T.p); return T.p;
};
const hide = () => { [P, A, B, C, D, H, S, KID].forEach(x => { x.root.visible = false; }); [chA, chB, chBaby].forEach(x => { x.g.visible = false; }); dog.visible = false; phone.visible = false; book.visible = false; pack.visible = false;
  thoughtB.visible = false; dots.forEach(d => { d.visible = false; }); flyB.visible = false; flakes.forEach(f => { f.visible = false; }); o2s.forEach(f => { f.visible = false; }); qs.forEach(q => { q.visible = false; }); Object.values(AB).forEach(m => { m.visible = false; }); };
const qOver = (t, t0, t1, head, dy = 0.5) => qs.forEach((q, i) => k.glyphAt(q, head, [-0.3, 0.3, 0.0][i], dy + [0, 0.05, 0.38][i], popIn(t, t0 + 0.25 * i, t1), 0.15 * Math.sin(t * 6 + i)));

// ---------- tiempos de bostezo ----------
const yP = [-0.35, 4.2, 6.3, 38.25, 40.95], yA = [0.95, 8.15, 38.95], yB = [1.6, 9.2, 39.45], yC = [2.2, 4.7, 39.95], yD = [2.7, 6.95, 40.4];
const yCh1 = [13.0, 22.95], yCh2 = [13.75], yH = [15.55, 17.6, 19.6, 21.7], yDog = [16.85], ySci = [36.15];
const yPlab = [31.0];
const inBus = t => t < 9.82 || t >= 37.1;
const wide = [-1.6, -0.8, 0.8, 1.6];

function poseBus(t) {
  P.root.visible = A.root.visible = B.root.visible = C.root.visible = D.root.visible = true;
  const hP = stand(P, BX, 0.4, t, yP, { big: true, k: 0.3 }); aaah(AB.P, t, yP, hP, 1.0, 1, 0.3, 0.42);
  const strapH = x => ({ h: V(BX + x - 0.4, 1.5, -1.2), w: 1 });
  const hA = stand(A, BX - 0.8, -1.3, t, yA, { handL: strapH(-0.8), k: 1.1 }); aaah(AB.A, t, yA, hA, 0.75, -1, 0.45, 0.4);
  const reading = t >= 8.3 && t < 9.9, readU = win(t, 8.3, 9.9, 0.2);
  const hB = stand(B, BX + 0.8, -1.3, t, yB, reading ? { handL: { h: V(BX + 0.6, 1.02, -0.9), w: 1 }, handR: { h: V(BX + 1.0, 1.02, -0.9), w: 1 }, k: 2.2 } : { handL: strapH(0.8), k: 2.2 }); aaah(AB.B, t, yB, hB, 0.75, 1, 0.45, 0.4);
  const eyes = t >= 3.9 && t < 6.0, eu = win(t, 3.9, 6.0, 0.25);
  const hC = stand(C, BX + 1.6, -1.3, t, yC, eyes ? { handL: { h: V(BX + 1.52, 1.42, -0.9), w: 1 }, handR: { h: V(BX + 1.74, 1.42, -0.9), w: 1 }, k: 3.3 } : { handL: strapH(1.6), k: 3.3 }); aaah(AB.C, t, yC, hC, 0.75, 1, 0.3, 0.36);
  const ph = t < 7.45;
  const hD = stand(D, BX - 1.6, -1.3, t, yD, { handL: strapH(-1.6), handR: ph ? { h: V(BX - 1.5, 1.08, -0.9), w: 1 } : undefined, k: 4.4, face: 0.1 }); aaah(AB.D, t, yD, hD, 0.75, -1, 0.4, 0.45);
  phone.visible = ph; if (ph) { phone.position.set(BX - 1.5, 1.1, -0.9); phone.rotation.x = -0.3; }
  book.visible = reading; if (reading) { book.position.set(BX + 0.8, 1.0, -0.82); book.rotation.x = -0.3; book.scale.setScalar(Math.max(readU, 0.001)); }
  // el AAAH que vuela de P hacia D ("oírlo")
  const fu = (t - 6.4) / 0.6; flyB.visible = fu > 0 && fu < 1;
  if (flyB.visible) { flyB.position.set(lerp(BX + 0.4, BX - 1.5, fu), 1.9 + 0.3 * Math.sin(fu * PI), 0.6); flyB.scale.setScalar(0.8 * (1 - 0.3 * fu)); flyB.rotation.z = 0.15 * Math.sin(fu * 14); }
  // globo de pensamiento de A ("pensarlo")
  const tu = popIn(t, 7.5, 8.15); k.glyphAt(thoughtB, T.a.set(BX - 0.8, 1.66, -1.3), 0.0, 0.72, tu * 0.95, 0);
  dots.forEach((d, i) => { d.visible = tu > 0.02; d.position.set(BX - 0.8 + [0.22, 0.12][i], 1.8 + [0.0, 0.2][i] + 0.0, -0.9); d.scale.setScalar(Math.max(tu, 0.001)); });
}

function poseZoo(t) {
  const first = t < 14.3;
  if (first) {
    const mon = t >= 12.35 && t < 13.5 ? (Math.sin((t - 12.35) / 1.15 * PI) > 0.25) : false; zMon.s0.visible = !mon; zMon.s1.visible = mon;
    const wa = lerp(0.25, 0.45, smooth(t, 10.5, 11.5));
    chA.g.visible = chB.g.visible = true;
    const h1 = poseChimp(chA, ZX - 0.95, 0, t, yCh2, 0.35, wa).clone(); const h2 = poseChimp(chB, ZX - 0.1, 0.1, t, yCh1, 0.2, wa);
    aaah(AB.ch2, t, yCh2, h1, 0.75, -1, 0.4, 0.5); aaah(AB.ch1, t, yCh1, h2, 0.8, 1, 0.45, 0.5);
  } else {
    chB.g.visible = chBaby.g.visible = true; zMon.s0.visible = true; zMon.s1.visible = false;
    const h2 = poseChimp(chB, ZX + 0.05, 0.0, t, yCh1.filter(x => x > 20), 0.2, 0).clone(); poseChimp(chBaby, ZX - 0.7, 0.3, t, [], 0.3, 0.15 * Math.sin(t * 0.9));
    aaah(AB.ch1, t, yCh1, h2, 0.8, 1, 0.45, 0.5);
    chBaby.head.getWorldPosition(T.a); qOver(t, 23.25, 23.98, T.a, 0.3);
  }
}

function poseHome(t) {
  H.root.visible = true; dog.visible = true;
  const hH = stand(H, HX - 0.6, 0.0, t, yH, { face: 0.3, k: 5.1, rest: 'neutral' }); aaah(AB.H, t, yH, hH, 0.9, -1, 0.5, 0.5);
  const hd = poseDog(HX + 0.72, 0.3, t, yDog).clone(); aaah(AB.dog, t, yDog, hd, 0.7, 1, 0.4, 0.35);
  const kk = popIn(t, 18.95, 99, 0.4); KID.root.visible = kk > 0.01;
  if (KID.root.visible) {
    KID.pose(alive({ x: HX + 0.12, z: 0.35, face: -0.25, squash: breathe(t, 2), look: V(HX - 0.6, 1.3, 2.5), blink: blinkAt(t, 1.3), ...moodAt(t, [[18.9, 'neutral'], [21.9, 'worried']]) }, t, 6.2)); KID.root.scale.setScalar(0.62 * Math.max(kk, 0.01)); KID.head.getWorldPosition(T.a);
    qOver(t, 20.1, 22.7, T.a, 0.4); }
}

function poseLab(t) {
  P.root.visible = S.root.visible = true;
  // sujeto (P): se ahoga, con oxígeno de más bosteza igual, compresa fría en la frente
  const gasp = t >= 27.4 && t < 28.9, boardT = t >= 33.4;
  const gm = gasp ? { mood: Math.floor((t - 27.4) / 0.35) % 2 ? 'worried' : 'surprised' } : null;
  const px = LX - 0.85, pu = smooth(t, 33.4, 34.1);
  const head0 = V(px, 1.36, 0); const packTo = V(px + 0.02, 1.53, 0.3);
  const packPos = lv(V(LX - 0.55, 1.0, 0.4), packTo, pu);
  const holding = t >= 33.4;
  const lo = { face: 0.25, k: 0.3, rest: t < 33.4 ? 'neutral' : 'worried' };
  if (holding) lo.handR = { h: packPos, w: 1 }; else if (gasp) lo.handR = { h: V(px + 0.05, 1.12, 0.38), w: 1 };
  if (gm) lo.mood = gm.mood; const hP = stand(P, px, 0.0, t, yPlab, lo); aaah(AB.P, t, yPlab, hP, 0.9, -1, 0.5, 0.5);
  pack.visible = holding; if (holding) pack.position.copy(packPos);
  flakes.forEach((f, i) => k.glyphAt(f, hP, [-0.38, 0.4, 0.05][i], [0.15, 0.3, 0.55][i] + 0.06 * Math.sin(t * 3 + i), popIn(t, 34.3 + 0.2 * i, 37.0), t * 1.5 + i));
  // científico (S)
  const sx = LX + 0.25, scr = t >= 24.0 && t < 25.9, writing = t >= 28.0 && t < 29.2;
  const sm = t < 26.5 ? { rest: 'worried' } : { rest: 'neutral' };
  const so = { face: -0.25, k: 4.4, ...sm };
  if (scr) so.handR = { h: V(sx + 0.05, 1.62 + 0.04 * Math.sin(t * 9), 0.2), w: 1 }; else if (writing) so.handR = { h: V(sx + 0.3, 1.05 + 0.03 * Math.sin(t * 8), 0.45), w: 1 };
  const hS = stand(S, sx, 0.0, t, ySci, so); aaah(AB.S, t, ySci, hS, 0.9, 1, 0.5, 0.5);
  qOver(t, 24.1, 26.3, hS, 0.5);
  // monitor con el video que bosteza
  const mon = t >= 35.2 && t < 36.5 ? Math.sin((t - 35.2) / 1.3 * PI * 1.0) > 0.25 : false; lMon.s0.visible = !mon; lMon.s1.visible = mon;
  // oxígeno de más: burbujas O2 del tanque al sujeto
  o2s.forEach((f, i) => { const u = (t - 29.4 - 0.3 * i) / 1.3; if (u < 0 || u > 1) { f.visible = false; return; }
    f.visible = true; f.position.set(lerp(LX + 1.0, LX - 0.7, easeIO(u)), 1.35 + 0.35 * Math.sin(u * PI) + 0.08 * i, 0.5); f.scale.setScalar(0.9 + 0.2 * Math.sin(u * PI)); f.rotation.z = 0.2 * Math.sin(u * 9 + i); });
}

// ---------- cámara ----------
k.shots([
  // COLECTIVO 1
  { t: 0, pos: [0, 1.35, 5.3], look: [0, 1.3, 0] },
  { t: 1.4, pos: [-0.75, 1.35, 2.0], look: [-0.8, 1.3, -1.3] },
  { t: 2.15, pos: [0.9, 0.5, 1.8], look: [0.8, 1.45, -1.3] },
  { t: 2.9, pos: [0, 1.5, 9.0], look: [0, 1.4, -0.5] },
  { t: 3.71, pos: [1.5, 1.4, 2.2], look: [1.6, 1.3, -1.3] },
  { t: 4.85, pos: [1.6, 1.45, 0.9], look: [1.6, 1.35, -1.3] },
  { t: 6.15, pos: [-0.4, 1.5, 6.2], look: [-0.4, 1.4, -0.5] },
  { t: 6.9, pos: [-1.55, 1.4, 1.0], look: [-1.6, 1.3, -1.3] },
  { t: 7.45, pos: [-0.8, 1.6, 2.6], look: [-0.8, 1.7, -1.3] },
  { t: 8.4, pos: [0.85, 1.2, 2.2], look: [0.8, 1.1, -1.3] },
  { t: 9.2, pos: [0.8, 1.45, 0.9], look: [0.8, 1.35, -1.3] },
  // ZOO
  { t: 9.82, pos: [ZX - 0.1, 1.3, 7.2], look: [ZX - 0.1, 1.0, 0], cut: true },
  { t: 11.2, pos: [ZX - 0.52, 1.1, 4.6], look: [ZX - 0.52, 1.0, 0] },
  { t: 12.45, pos: [ZX + 0.6, 1.2, 2.6], look: [ZX + 0.75, 1.05, 0.1] },
  { t: 13.4, pos: [ZX - 0.1, 1.1, 2.2], look: [ZX - 0.1, 1.05, 0] },
  // CASA
  { t: 14.3, pos: [HX + 0.1, 1.3, 6.6], look: [HX + 0.1, 1.0, 0], cut: true },
  { t: 15.35, pos: [HX - 0.6, 1.4, 3.4], look: [HX - 0.6, 1.3, 0] },
  { t: 16.55, pos: [HX + 0.72, 0.6, 2.2], look: [HX + 0.72, 0.55, 0.3] },
  { t: 17.55, pos: [HX + 0.05, 1.0, 5.6], look: [HX + 0.05, 0.9, 0] },
  { t: 18.99, pos: [HX + 0.05, 1.1, 5.6], look: [HX + 0.05, 1.0, 0] },
  { t: 20.5, pos: [HX + 0.2, 0.9, 2.2], look: [HX + 0.2, 0.85, 0.3] },
  { t: 21.5, pos: [HX - 0.2, 1.1, 3.6], look: [HX - 0.2, 1.0, 0.2] },
  // ZOO 2
  { t: 22.76, pos: [ZX - 0.3, 1.0, 5.6], look: [ZX - 0.3, 0.9, 0], cut: true },
  { t: 23.45, pos: [ZX - 0.75, 0.7, 2.0], look: [ZX - 0.75, 0.6, 0.3] },
  // LAB
  { t: 23.98, pos: [LX + 0.1, 1.4, 7.4], look: [LX + 0.1, 1.3, 0], cut: true },
  { t: 25.0, pos: [LX + 0.25, 1.5, 2.6], look: [LX + 0.25, 1.5, 0] },
  { t: 25.75, pos: [LX - 0.9, 2.0, 3.8], look: [LX - 0.9, 2.1, -2.1] },
  { t: 26.49, pos: [LX + 1.05, 1.1, 3.2], look: [LX + 1.05, 1.0, 0.1] },
  { t: 27.4, pos: [LX - 0.85, 1.4, 3.4], look: [LX - 0.85, 1.3, 0] },
  { t: 28.5, pos: [LX + 0.25, 1.4, 3.6], look: [LX + 0.25, 1.3, 0] },
  { t: 29.3, pos: [LX + 0.9, 1.0, 3.0], look: [LX + 0.9, 1.0, 0.1] },
  { t: 30.1, pos: [LX + 0.1, 1.4, 6.8], look: [LX + 0.1, 1.3, 0] },
  { t: 31.0, pos: [LX - 0.85, 1.45, 2.3], look: [LX - 0.85, 1.4, 0] },
  { t: 32.19, pos: [LX + 0.75, 2.0, 3.6], look: [LX + 0.75, 2.1, -2.1] },
  { t: 33.45, pos: [LX - 0.85, 1.4, 3.5], look: [LX - 0.85, 1.35, 0] },
  { t: 34.4, pos: [LX - 0.85, 1.55, 2.0], look: [LX - 0.85, 1.5, 0] },
  { t: 35.35, pos: [LX - 0.45, 1.3, 3.4], look: [LX - 0.45, 1.2, -0.3] },
  { t: 36.2, pos: [LX + 0.1, 1.4, 7.0], look: [LX + 0.1, 1.3, 0] },
  // COLECTIVO 2
  { t: 37.1, pos: [0, 1.35, 6.0], look: [0, 1.3, 0], cut: true },
  { t: 38.15, pos: [0.0, 1.45, 2.6], look: [0, 1.4, 0.4] },
  { t: 39.3, pos: [0, 1.5, 9.0], look: [0, 1.4, -0.5] },
  { t: 40.3, pos: [0.3, 0.5, 3.8], look: [0, 1.4, 0.4] },
  { t: 40.95, pos: [0, 1.4, 3.4], look: [0, 1.4, 0.4] },
]);

// ---------- carteles ----------
const bt = (text, from, to) => tag({ text, big: true, off: BIG, from, to });
bt('¡Se contagia!', -0.4, 3.65);
bt('¿Sin verlo?', 3.78, 6.1);
bt('Oírlo', 6.2, 7.4); bt('Pensarlo', 7.45, 8.35); bt('Leerlo', 8.4, 9.78);
bt('Chimpancés', 9.9, 14.25);
bt('Perros', 14.4, 15.3); bt('21 de 29 perros', 15.35, 18.95);
bt('Detalle raro', 19.05, 20.95); bt('Niños: no', 21.0, 22.7); bt('Crías: tampoco', 22.8, 23.95);
bt('Nadie sabe…', 24.05, 26.45);
bt('Falta de oxígeno', 27.0, 29.2); bt('Más oxígeno', 29.3, 32.1);
bt('Hipótesis', 32.25, 33.4); bt('Enfriar el cerebro', 33.45, 35.9); bt('Contagio: menos', 35.95, 37.05);
bt('¿Bostezaste?', 37.2, END + 1);

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
[0.1, 4.2, 6.3, 38.25, 40.95].forEach(x => sfx(x, 'puff', 0.4));
sfx(0.95, 'pop', 0.4); sfx(1.6, 'pop', 0.4); sfx(2.2, 'pop', 0.4); sfx(2.7, 'pop', 0.4);
sfx(7.5, 'pop', 0.5); sfx(12.4, 'tap', 0.4); sfx(13.0, 'pop', 0.5); sfx(16.85, 'pop', 0.5);
sfx(25.0, 'tap', 0.4); sfx(26.93, 'riser_to', 0.9); sfx(26.98, 'boom', 0.6);
sfx(29.3, 'hiss', 0.6); sfx(34.0, 'tap', 0.5); sfx(36.15, 'pop', 0.5);
k.follow(t => t < 9.82 || t >= 37.1 ? V(0, 1.2, 0) : t < 14.3 ? V(ZX, 1.2, 0) : t < 22.76 ? V(HX, 1.2, 0) : t < 23.98 ? V(ZX, 1.2, 0) : V(LX, 1.2, 0));

k.run(t => { hide();
  if (inBus(t)) poseBus(t);
  else if (t < 14.3 || (t >= 22.76 && t < 23.98)) poseZoo(t);
  else if (t < 22.76) poseHome(t);
  else poseLab(t);
});
