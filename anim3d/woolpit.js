// Episodio (misterios): los niños verdes de Woolpit (Inglaterra, siglo XII), según los cronistas Guillermo de Newburgh
// y Ralph de Coggeshall. Es una LEYENDA de crónicas medievales: se cuenta como "según los cronistas".
// Decorados lado a lado en x:  0 CAMPO de cosecha con el pozo   40 CASA del caballero (mesa con comida y habas)
//   80 CAPILLA (pila bautismal, velas)   120 TIERRA en penumbra (imaginada)   160 ESCRITORIO de los cronistas   200 PIZARRÓN de teorías
//
// LISTA DE TOMAS (una cada ~1-2 s, con su acción)
//  F1 CAMPO (0-7,06)    0.0 general: dos niños verdes asomando del pozo, campesinos sorprendidos (cartel desde 0)
//                       1.5 primer plano de la niña asustada   2.2 contrapicado: salen del pozo de un salto
//                       3.35 medio de los niños, hablan en un idioma raro   4.5 cara del campesino que no entiende
//                       5.3 cara del niño   6.1 el campesino les ofrece pan y ellos giran la cara
//  B1 ESCRITORIO (7,06-9,45) 7.06 general de los dos cronistas   8.0 detalle de la pluma   8.8 contrapicado del cronista
//  C1 CASA (9,45-15,62) 9.45 general: llegan los niños, el caballero los recibe   10.5 cara del caballero
//                       11.42 general de la mesa, no comen   12.2 cara de la niña   12.9 detalle del pan empujado
//                       13.45 aparecen las habas   14.3 medio, se lanzan sobre el cuenco   15.0 cara del niño comiendo
//  K CAPILLA (15,62-21,01) 15.62 general, pila bautismal   16.7 cara del niño débil   17.5 medio: el cura lo bautiza
//                       18.4 cara de la niña   19.1 el niño se tambalea   19.9 vela que se apaga (sin mostrar nada más)
//                       20.5 la niña sola, cabeza gacha
//  C2 CASA (21,01-28,3) 21.01 general: la niña come   21.9 cara masticando   22.7 detalle de la mesa llena
//                       23.5 contrapicado   24.1 su piel deja de ser verde   24.9 medio, sonríe tímida
//                       25.39 cara de la niña (?)   26.1 general, el caballero y el cronista se acercan
//                       26.94 medio, ya habla   27.7 cara del cronista
//  F2 CAMPO (28,3-31,06) 28.35 general: los niños y las campanas   29.0 contrapicado de las campanas
//                       29.8 cara sorprendida   30.4 general, miran alrededor
//  T TIERRA (31,06-35,78) 31.06 general en penumbra   32.0 cara de la niña   32.9 contrapicado del cielo sin sol
//                       33.7 medio   34.5 detalle del pasto brillante   35.1 general, caminan
//  B2 PIZARRÓN (35,78-43,92) 35.78 general   36.7 panel de la guerra   37.7 cara del cronista
//                       38.6 panel de la anemia   39.7 medio, señala   40.5 contrapicado del pizarrón
//                       41.53 panel del libro   42.4 cara del cronista, se encoge de hombros   43.1 general
//  F3 CAMPO (43,92-48,61) 43.92 general vacío, el cartel WOOLPIT   44.9 contrapicado del cartel   45.7 borde del pozo
//                       46.5 campesinos mirando   47.2 igual que el cuadro 0 (loop): los niños vuelven a asomar
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic } from '/lib/decor.js';

const k = await setup('woolpit', { sky: [[0, '#4d63b0'], [0.5, '#e9a56d'], [1, '#fbe0a6']], light: { ambient: 1.6, sun: 1.7 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const FX = 0, CX = 40, KX = 80, TX = 120, BX = 160, PX = 200;

// ---------------- tiempos ----------------
const T = {
  idioma: at('idioma', c[1]), comer: at('comer', c[1]), cron: at('cronistas', c[2]), llevan: at('llevan', c[2]), casa: at('casa', c[2]), cab: at('caballero', c[2]),
  dias: at('dias', c[3]), habas: at('habas', c[3]), tiran: at('tiran', c[3]),
  triste: at('triste', c[4]), nino: at('nino', c[4]), debil: at('debil', c[4]), enferma: at('enferma', c[4]), muere: at('muere', c[4]), bau: at('bautizarse', c[4]),
  sobrev: at('sobrevive', c[5]), come: at('come', c[5]), pierde: at('pierde', c[5]),
  raro: at('raro', c[6]),
  ingles: at('ingles', c[7]), camp: at('campanas', c[7]), pronto: at('pronto', c[7]),
  tierra: at('tierra', c[8]), sol: at('sol', c[8]), pen: at('penumbra', c[8]),
  flam: at('flamencos', c[9]), guerra: at('guerra', c[9]), anem: at('anemia', c[9]),
  cuento: at('cuento', c[10]),
  nadie: at('nadie', c[11]), pueblo: at('pueblo', c[11]),
};
// cambios de lugar (cortes directos)
const tB1 = c[2], tC1 = T.llevan - 0.1, tK = c[4], tC2 = c[5], tF2 = 28.35, tT = c[8], tB2 = c[9], tF3 = c[11], tLoop = 47.2;
const inR = (t, a, b) => t >= a && t < b;
const seg = t => t < tB1 ? 'F1' : t < tC1 ? 'B1' : t < tK ? 'C1' : t < tC2 ? 'K' : t < tF2 ? 'C2' : t < tT ? 'F2' : t < tB2 ? 'T' : t < tF3 ? 'B2' : 'F3';

// ---------------- piezas comunes ----------------
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const G = k.glyphAt;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const qM = Array.from({ length: 4 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 3 }, () => k.glyph('!', '#ffd23a', 0.5));
const hd = { boy: V(0, 0, 0), girl: V(0, 0, 0), p1: V(0, 0, 0), p2: V(0, 0, 0), kn: V(0, 0, 0), m1: V(0, 0, 0), m2: V(0, 0, 0) };
function glowMesh(color, op, w, h) {
  const t = cvTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color, transparent: true, opacity: op, depthWrite: false })); scene.add(m); return m;
}
const mat = (c0, o = {}) => flat(c0, o);
const ball = (r, color, x, y, z, parent = scene, w = 0.014) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(color)), w); m.position.set(x, y, z); parent.add(m); return m; };

// =====================================================================================
// CAMPO de cosecha con el pozo (x = 0)
// =====================================================================================
surface(scene, tex.grass({ base: '#d9b95c', blade: '#b58d32', light: '#ecd582', seed: 5 }, 14, 10), 44, 40, FX, 0, -8, true);
{ const hl = [[-9, 4, 0x9ab870], [-1, 4.6, 0x86a85f], [8, 3.8, 0x9ab870]]; for (const [dx, r, col] of hl) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 36), basic(col)); h.scale.y = 0.45; h.position.set(FX + dx, 0, -16); scene.add(h); } }
k.cloud(FX - 2.6, 5.4, -15, 1.1); k.cloud(FX + 3.2, 6.6, -15, 0.9); k.cloud(FX + 0.4, 7.8, -15, 0.8);
k.tree(FX - 3.4, -10, { h: 2.6, leaf: 0x6a9a4a }); k.tree(FX + 3.8, -11, { h: 2.4, leaf: 0x5f8f48 });
k.birds([[FX, 5.0, 0], [FX, 5.9, 6]]);
const wheatRows = [];
function wheatRow(z, n, h, shade) {
  const g = new THREE.Group(); g.position.set(FX, 0, z); scene.add(g);
  const st = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, h, 0.03), new THREE.MeshLambertMaterial({ color: shade }), n);
  const hdm = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.035, 0.2, 3, 6), new THREE.MeshLambertMaterial({ color: 0xc9971f }), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < n; i++) {
    const x = (i / n - 0.5) * 24 + (rnd() - 0.5) * 0.12, hh = 0.85 + rnd() * 0.3;
    q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), (rnd() - 0.5) * 0.12); p.set(x, h * hh / 2, (rnd() - 0.5) * 0.35); s.set(1, hh, 1); m.compose(p, q, s); st.setMatrixAt(i, m);
    p.set(x, h * hh + 0.06, p.z); s.set(1, 1, 1); m.compose(p, q, s); hdm.setMatrixAt(i, m);
  }
  st.castShadow = hdm.castShadow = false; g.add(st, hdm); wheatRows.push(g);
}
[[-1.9, 0.95], [-2.5, 1.0], [-3.2, 1.05], [-4.0, 1.1], [-5.0, 1.1], [-6.4, 1.15], [-8.0, 1.2]].forEach(([z, h], i) => wheatRow(z, 190, h, i % 2 ? 0xd7ae3c : 0xe0b84a));
function sheaf(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const a = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.75, 12), mat(0xdcb44e)), 0.02); a.position.y = 0.375; g.add(a);
  const b = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 14), INK); b.rotation.x = PI / 2; b.position.y = 0.3; g.add(b); return g; }
sheaf(FX - 1.9, -0.2); sheaf(FX + 2.0, 0.1, 1.1); sheaf(FX - 2.2, 1.4, 0.9); sheaf(FX + 1.9, 2.0, 0.9);
// el pozo (de piedra, con las tablas que lo tapaban rotas al costado)
const WZ = -0.3, WR = 0.8, WH = 0.4;
const well = new THREE.Group(); well.position.set(FX, 0, WZ); scene.add(well);
{ const wall = outlined(new THREE.Mesh(new THREE.CylinderGeometry(WR, WR + 0.05, WH, 28, 1, true), mat(0xb9ae9a, { side: THREE.DoubleSide })), 0.02); wall.position.y = WH / 2; wall.receiveShadow = true; well.add(wall);
  for (const y of [0.2, 0.4]) { const r = new THREE.Mesh(new THREE.TorusGeometry(WR + 0.012, 0.014, 6, 36), INK); r.rotation.x = PI / 2; r.position.y = y; well.add(r); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const s = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.2, 0.012), INK); s.position.set(Math.sin(a) * (WR + 0.025), 0.3 + (i % 2) * 0.2, Math.cos(a) * (WR + 0.025)); s.rotation.y = a; s.position.y = i % 2 ? 0.1 : 0.31; well.add(s); }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(WR + 0.03, 0.045, 8, 36), mat(0x8f8571)); rim.rotation.x = PI / 2; rim.position.y = WH; rim.castShadow = true; well.add(rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(WR - 0.02, 28), basic(0x2a201c)); floor.rotation.x = -PI / 2; floor.position.y = 0.01; well.add(floor);
  block(well, 0x8a5a33, 0.95, 1.6, 0.0, 0.07, 0.15, -0.2, 0.012); block(well, 0x7a4b2a, -1.5, -0.95, 0.0, 0.06, 0.25, -0.05, 0.012); }
// cartel del pueblo (aparece al final)
const post = new THREE.Group(); post.position.set(FX + 0.15, 0, 1.5); scene.add(post);
block(post, 0x7a4b2a, -0.05, 0.05, 0, 1.5, 0.05, -0.05, 0.014);
{ const s = k.sign('WOOLPIT', 0.95, 0.34, { bg: '#e8d8a8' }); s.position.set(0, 1.4, 0.07); post.add(s); block(post, 0x7a4b2a, -0.55, 0.55, 1.2, 1.26, 0.04, 0.0, 0.012); }
// props de los campesinos
const scythe = new THREE.Group(); scene.add(scythe);
{ const pole = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8), mat(0x8a5a33)), 0.01); pole.position.y = 0.4; scythe.add(pole);
  const bl = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.022, 6, 16, PI * 0.55), mat(0xaab0bb)), 0.01); bl.position.set(0.0, 1.14, 0); bl.rotation.z = PI * 0.0; scythe.add(bl); }
const bread = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), mat(0xd9a45a)), 0.014); bread.scale.set(1.5, 0.8, 1); scene.add(bread);
// segadores lejos
k.walker({ toon: { shirt: 0x9a6a44, hair: 0x4a3222, hat: { type: 'boater', color: 0xe6c870, band: 0x8a5a2a }, detail: ['belt'] }, cx: FX, z: -1.45, speed: 0.35, off: 1, dir: 1 });
k.walker({ toon: { shirt: 0x6a8f6a, hair: 0x23262d, detail: ['apron'], trim: 0xd8cfb6 }, cx: FX, z: -1.45, speed: 0.3, off: 8, dir: -1 });

// =====================================================================================
// CASA del caballero (x = 40)
// =====================================================================================
surface(scene, tex.bricks({ base: '#a79a86', mortar: '#7c705f', rows: 9, cols: 4, seed: 4 }, 12, 3.4), 44, 12, CX, 6, -2.4);
surface(scene, tex.planks({ base: '#8f6034', line: '#5a3a1e', seed: 12 }, 10, 7), 44, 30, CX, 0.001, 0, true);
k.plane(scene, 0x5a3a1e, 44, 0.5, CX, 0.25, -2.38); k.plane(scene, INK, 44, 0.05, CX, 0.52, -2.36);
windowPic(scene, 0.95, 1.2, CX - 0.05, 2.7, -2.36, { sky: '#a8c8e8', curtain: '#7a3a3a' });
// chimenea con fuego
const FPX = CX + 1.25;
block(scene, 0x8a7f6c, FPX - 0.6, FPX + 0.6, 0, 1.55, -2.0, -2.4, 0.018); k.plane(scene, 0x1a1210, 0.7, 0.8, FPX, 0.45, -1.99);
block(scene, 0x6f6553, FPX - 0.7, FPX + 0.7, 1.55, 1.68, -1.95, -2.45, 0.014);
const flames = [[-0.12, 0.5, 0xff8a2a, 0.26], [0.1, 0.5, 0xffb83a, 0.2], [0, 0.45, 0xffe08a, 0.14]].map(([x, y, col, s]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(s * 0.6, s * 2, 10), basic(col)); m.position.set(FPX + x, y + 0.1, -1.97); scene.add(m); return m; });
const fireGlow = glowMesh(0xffa040, 0.45, 2.2, 2.2); fireGlow.position.set(FPX, 0.7, -1.9);
// estante con jarras y escudo
block(scene, 0x6a4424, CX - 1.2, CX - 0.4, 2.0, 2.06, -2.05, -2.35, 0.012);
for (const [x, h, col] of [[-1.05, 0.24, 0x8a4a3a], [-0.8, 0.3, 0xc9a060], [-0.6, 0.2, 0x6a8f8a]]) { const j = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, h, 12), mat(col)), 0.012); j.position.set(CX + x, 2.06 + h / 2, -2.2); scene.add(j); }
picture(scene, 0.5, 0.62, CX - 1.75, 2.4, -2.36, (g, W, H) => { g.fillStyle = '#2f5aa0'; g.beginPath(); g.moveTo(8, 8); g.lineTo(W - 8, 8); g.lineTo(W - 8, H * 0.55); g.lineTo(W / 2, H - 8); g.lineTo(8, H * 0.55); g.closePath(); g.fill(); g.fillStyle = '#e8c850'; g.fillRect(W / 2 - 10, 20, 20, H * 0.6); g.fillRect(20, H * 0.3, W - 40, 18); g.lineWidth = 12; g.strokeStyle = '#1e1428'; g.stroke(); }, 160);
// mesa con comida
const TB = { x0: CX - 1.35, x1: CX + 1.35, y: 0.78 };
block(scene, 0x7a4b2a, TB.x0, TB.x1, TB.y - 0.07, TB.y, 0.15, -0.55, 0.016);
for (const x of [TB.x0 + 0.1, TB.x1 - 0.1]) for (const z of [0.05, -0.45]) block(scene, 0x5f3b1f, x - 0.05, x + 0.05, 0, TB.y - 0.07, z + 0.05, z - 0.05, 0.012);
const food = new THREE.Group(); scene.add(food);
{ const lo = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), mat(0xd9a45a)), 0.014); lo.scale.set(1.5, 0.8, 1); lo.position.set(CX - 0.75, TB.y + 0.08, -0.15); food.add(lo);
  const ch = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 3), mat(0xf0cf5a)), 0.012); ch.position.set(CX - 0.35, TB.y + 0.05, -0.1); ch.rotation.y = 0.6; food.add(ch);
  for (const [x, z] of [[CX + 0.75, -0.05], [CX + 0.9, -0.2], [CX + 0.6, -0.25]]) ball(0.055, 0xc8453a, x, TB.y + 0.06, z, food, 0.01);
  const jug = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.26, 12), mat(0x8a4a3a)), 0.012); jug.position.set(CX + 1.1, TB.y + 0.13, -0.3); food.add(jug);
  const plate = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), mat(0xd9d0b8)), 0.012); plate.position.set(CX - 0.55, TB.y + 0.02, -0.05); food.add(plate); }
// cuenco de habas (aparece cuando la voz las nombra)
const beans = new THREE.Group(); beans.position.set(CX + 0.1, TB.y, -0.12); scene.add(beans);
{ const bowl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10, 0, PI * 2, PI / 2, PI / 2), mat(0x8a5a30, { side: THREE.DoubleSide })), 0.014); bowl.position.y = 0.17; beans.add(bowl);
  for (let i = 0; i < 16; i++) { const a = rnd() * PI * 2, r = Math.sqrt(rnd()) * 0.17; const p = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.13, 3, 8), mat(i % 3 ? 0x5fb04a : 0x7cc455)), 0.008); p.position.set(Math.cos(a) * r, 0.14 + rnd() * 0.06, Math.sin(a) * r * 0.8); p.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); beans.add(p); } }
const beanFlash = [0, 1, 2].map(() => k.glyph('✦', '#bfe8a0', 0.3));

// =====================================================================================
// CAPILLA (x = 80)
// =====================================================================================
surface(scene, tex.bricks({ base: '#b3b0b8', mortar: '#7e7b88', rows: 9, cols: 4, seed: 9 }, 12, 3.4), 44, 12, KX, 6, -2.4);
surface(scene, tex.tiles({ base: '#8f8a95', line: '#6a6572', n: 3 }, 14, 10), 44, 30, KX, 0.001, 0, true);
picture(scene, 1.1, 2.3, KX, 2.6, -2.36, (g, W, H) => { g.fillStyle = '#1e1428'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.3); g.arc(W / 2, H * 0.3, W / 2, PI, 0); g.lineTo(W, H); g.fill();
  g.fillStyle = '#e8c850'; g.beginPath(); g.moveTo(14, H - 14); g.lineTo(14, H * 0.3); g.arc(W / 2, H * 0.3, W / 2 - 14, PI, 0); g.lineTo(W - 14, H - 14); g.fill();
  const cols = ['#4f7fcf', '#c8453a', '#59c36a', '#e8c850']; for (let r = 0; r < 6; r++) for (let q = 0; q < 2; q++) { g.fillStyle = cols[(r + q) % 4]; g.fillRect(22 + q * (W / 2 - 14), 20 + r * (H - 60) / 6, W / 2 - 34, (H - 60) / 6 - 8); }
  g.fillStyle = '#1e1428'; g.fillRect(W / 2 - 4, 10, 8, H); }, 200);
{ const gl = glowMesh(0xffe8a8, 0.35, 3.0, 4.2); gl.position.set(KX, 2.5, -2.3); }
for (const x of [-1.8, 1.8]) { block(scene, 0x9a97a5, KX + x - 0.2, KX + x + 0.2, 0, 3.4, -1.6, -2.0, 0.018); }
block(scene, 0x6a4424, KX + 1.45, KX + 1.55, 1.9, 3.1, -2.3, -2.33, 0.01); block(scene, 0x6a4424, KX + 1.25, KX + 1.75, 2.6, 2.7, -2.3, -2.33, 0.01);   // cruz
// pila bautismal
const font = new THREE.Group(); font.position.set(KX, 0, -0.3); scene.add(font);
{ block(font, 0x9a97a5, -0.12, 0.12, 0, 0.7, 0.12, -0.12, 0.016); const bowl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.2, 22), mat(0xaaa7b5)), 0.016); bowl.position.y = 0.8; font.add(bowl);
  const w = new THREE.Mesh(new THREE.CircleGeometry(0.26, 22), basic(0x8fc8f0)); w.rotation.x = -PI / 2; w.position.y = 0.905; font.add(w); }
const drops = Array.from({ length: 4 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), flat(0x7cc4f0)), 0.008); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
// velas
function candle(x, z, h = 0.3) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  block(g, 0x6a4424, -0.05, 0.05, 0, 0.7, 0.05, -0.05, 0.012); block(g, 0x6a4424, -0.14, 0.14, 0.66, 0.7, 0.14, -0.14, 0.012);
  const cn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, h, 10), mat(0xf2ead0)), 0.01); cn.position.y = 0.7 + h / 2; g.add(cn);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 8), basic(0xffd25a)); fl.position.y = 0.7 + h + 0.07; g.add(fl);
  const gl = glowMesh(0xffc860, 0.4, 0.5, 0.5); gl.position.set(x, 0.7 + h + 0.07, z + 0.03); return { fl, gl }; }
const cMain = candle(KX + 1.0, 0.3), cSide = candle(KX - 1.55, -0.6, 0.4);
const smoke = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xcfd2da, transparent: true })); m.visible = false; scene.add(m); return m; });
const T_OUT = 19.95;
                                  // banco de adelante (bajo, fuera de cuadro en la mayoría)

// =====================================================================================
// TIERRA en penumbra (x = 120): imaginada, "donde el sol nunca sale"
// =====================================================================================
k.plane(scene, new THREE.MeshBasicMaterial({ map: cvTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1d1a45'); gr.addColorStop(0.45, '#34336f'); gr.addColorStop(0.75, '#6a5f9c'); gr.addColorStop(1, '#b08aa8'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) }), 44, 36, TX, 14, -17);
for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.04 + rnd() * 0.05, 6), basic(i % 4 ? 0xe8ecff : 0xffe9b0)); s.position.set(TX - 13 + rnd() * 26, 5 + rnd() * 16, -16.5); scene.add(s); }
surface(scene, tex.grass({ base: '#2f7a58', blade: '#256a4a', light: '#4fa878', seed: 21 }, 14, 10), 44, 40, TX, 0, -4, true);
for (const [dx, r, col] of [[-9, 4, 0x24506a], [-2, 4.6, 0x2b5d78], [7, 4, 0x24506a], [13, 3.6, 0x2b5d78]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 36), basic(col)); h.scale.y = 0.45; h.position.set(TX + dx, 0, -13); scene.add(h); }
{ const sg = glowMesh(0xff9a6a, 0.55, 5.0, 2.2); sg.position.set(TX - 1.5, 0.9, -12.5); const sc = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), basic(0xd9805a)); sc.position.set(TX - 1.5, 0.35, -12.6); scene.add(sc); }   // un sol apagado, tapado por las colinas
for (const [dx, z, h] of [[-3.0, -3.0, 2.4], [3.2, -3.6, 2.8], [-5.0, -6, 3.0], [5.4, -6.5, 2.6], [0.6, -7.5, 3.0]]) { k.tree(TX + dx, z, { h, leaf: 0x2f8f6a }); }
const flies = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.035, 8), new THREE.MeshBasicMaterial({ color: 0xc8ffb0, transparent: true })); m.userData = { x: -3 + rnd() * 6, y: 0.3 + rnd() * 2.4, z: -1.2 + rnd() * 2.8, ph: rnd() * 6 }; scene.add(m); return m; });
const gGlows = [[-1.0, 0.6], [1.2, 1.4], [0.1, 2.0], [-1.9, 0.6], [-2.4, 1.2]].map(([x, z]) => { const g = glowMesh(0x6fffa0, 0.28, 1.8, 0.9); g.rotation.x = -PI / 2; g.position.set(TX + x, 0.02, z); return g; });

for (let i = 0; i < 16; i++) { const x = TX - 3 + rnd() * 6, z = -0.2 + rnd() * 1.8, hh = 0.18 + rnd() * 0.16; const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, hh, 5), basic(0x3f9a5a)); st.position.set(x, hh / 2, z); scene.add(st); const fl = new THREE.Mesh(new THREE.CircleGeometry(0.05, 8), basic(i % 3 ? 0xb8ffc0 : 0xfff0a0)); fl.position.set(x, hh + 0.02, z + 0.01); scene.add(fl); }

// =====================================================================================
// ESCRITORIO de los cronistas (x = 160) y PIZARRÓN de teorías (x = 200)
// =====================================================================================
surface(scene, tex.planks({ base: '#8a6a4a', line: '#5a422c', seed: 31 }, 10, 5), 44, 12, BX, 6, -2.4);
surface(scene, tex.planks({ base: '#9a6a3c', line: '#6a4624', seed: 4 }, 10, 7), 44, 30, BX, 0.001, 0, true);
{ const gl = glowMesh(0xffe0a0, 0.4, 2.4, 2.4); gl.position.set(BX - 1.3, 2.7, -2.2); }
block(scene, 0x5a3a22, BX - 1.8, BX - 0.8, 2.0, 3.4, -2.2, -2.4, 0.016); k.plane(scene, 0xe8d49a, 0.8, 1.2, BX - 1.3, 2.7, -2.19);   // ventanita
for (let r = 0; r < 3; r++) { block(scene, 0x6a4424, BX + 0.7, BX + 1.9, 1.6 + r * 0.55, 1.65 + r * 0.55, -2.05, -2.35, 0.012); for (let i = 0; i < 7; i++) block(scene, [0xc8453a, 0x3f8f6b, 0xe0a030, 0x3b82c4, 0x8a6bbf][(i + r) % 5], BX + 0.76 + i * 0.16, BX + 0.88 + i * 0.16, 1.65 + r * 0.55, 2.1 + r * 0.55 - (i % 3) * 0.04, -2.1, -2.3, 0.008); }
const DK = { x0: BX - 1.45, x1: BX + 1.45, y: 0.85 };
block(scene, 0x7a4b2a, DK.x0, DK.x1, DK.y - 0.08, DK.y, 0.25, -0.55, 0.016);
for (const x of [DK.x0 + 0.1, DK.x1 - 0.1]) for (const z of [0.15, -0.45]) block(scene, 0x5f3b1f, x - 0.05, x + 0.05, 0, DK.y - 0.08, z + 0.05, z - 0.05, 0.012);
const scrolls = [BX - 0.6, BX + 0.6].map(x => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.42), basic(0xefe2b8)); p.position.set(x, DK.y + 0.012, -0.15); p.rotation.x = -PI / 2 + 0.3; scene.add(p);
  const ln = []; for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.46 * (0.5 + 0.5 * ((i * 7) % 4) / 3), 0.012), INK); l.position.set(-0.04, 0.12 - i * 0.07, 0.004); p.add(l); ln.push(l); } return p; });
const quills = [0, 1].map(() => { const g = new THREE.Group(); scene.add(g); const f = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), mat(0xf4f0e0)), 0.006); f.rotation.z = 0.9; g.add(f); const fe = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.04), basic(0xe9e4d6)); fe.position.set(0.1, 0.1, 0); g.add(fe); return g; });
block(scene, 0x23262d, BX - 0.1, BX + 0.06, DK.y, DK.y + 0.1, -0.3, -0.42, 0.01);                       // tintero
{ const cd = candle(BX + 0.0, -0.1, 0.2); cd.fl.position.y += 0; }
// pizarrón (a la derecha)
surface(scene, tex.bricks({ base: '#8a7f6c', mortar: '#675d4d', rows: 8, cols: 4, seed: 15 }, 12, 3.4), 44, 12, PX, 6, -2.4);
surface(scene, tex.planks({ base: '#8a6a4a', line: '#5a422c', seed: 31 }, 10, 7), 44, 30, PX, 0.001, 0, true);
block(scene, 0x5a3a22, PX - 2.4, PX + 2.4, 1.0, 3.9, -2.3, -2.4, 0.03); block(scene, 0x24473a, PX - 2.25, PX + 2.25, 1.15, 3.75, -2.25, -2.28, 0.0);
const BOARDY = 2.45;
picture(scene, 4.5, 2.6, PX, BOARDY, -2.22, (g, W, H) => {
  g.strokeStyle = '#f4f1e8'; g.fillStyle = '#f4f1e8'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(W / 3, 30); g.lineTo(W / 3, H - 30); g.moveTo(2 * W / 3, 30); g.lineTo(2 * W / 3, H - 30); g.stroke();
  // panel 1: espadas cruzadas y dos chicos perdidos
  let cx = W * 0.17, cy = H * 0.36; g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 60, cy - 70); g.lineTo(cx + 60, cy + 70); g.moveTo(cx + 60, cy - 70); g.lineTo(cx - 60, cy + 70); g.stroke();
  g.lineWidth = 12; g.beginPath(); g.moveTo(cx - 80, cy - 30); g.lineTo(cx - 40, cy - 10); g.moveTo(cx + 80, cy - 30); g.lineTo(cx + 40, cy - 10); g.stroke(); g.lineWidth = 6;
  for (const dx of [-40, 40]) { const hy = H * 0.7; g.beginPath(); g.arc(cx + dx, hy, 17, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx + dx - 15, hy + 22); g.lineTo(cx + dx + 15, hy + 22); g.lineTo(cx + dx + 11, hy + 62); g.lineTo(cx + dx - 11, hy + 62); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(cx + dx - 6, hy + 62); g.lineTo(cx + dx - 6, hy + 82); g.moveTo(cx + dx + 6, hy + 62); g.lineTo(cx + dx + 6, hy + 82); g.stroke(); }
  g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillText('?', cx, H * 0.7 + 14);
  // panel 2: plato casi vacío y cara verde triste
  cx = W * 0.5; cy = H * 0.4; g.beginPath(); g.ellipse(cx, H * 0.72, 70, 20, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(cx - 20, H * 0.7, 8, 0, 7); g.stroke();
  g.fillStyle = '#7fd46a'; g.beginPath(); g.arc(cx, cy, 52, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(cx - 18, cy - 8, 6, 0, 7); g.arc(cx + 18, cy - 8, 6, 0, 7); g.fill();
  g.beginPath(); g.arc(cx, cy + 36, 18, PI * 1.15, PI * 1.85); g.stroke(); g.fillStyle = '#f4f1e8';
  // panel 3: libro abierto con luna y estrellas (cuento)
  cx = W * 0.83; cy = H * 0.5; g.beginPath(); g.moveTo(cx - 90, cy - 50); g.quadraticCurveTo(cx - 45, cy - 70, cx, cy - 40); g.quadraticCurveTo(cx + 45, cy - 70, cx + 90, cy - 50); g.lineTo(cx + 90, cy + 60); g.quadraticCurveTo(cx + 45, cy + 40, cx, cy + 70); g.quadraticCurveTo(cx - 45, cy + 40, cx - 90, cy + 60); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(cx, cy - 40); g.lineTo(cx, cy + 70); g.stroke(); g.beginPath(); g.arc(cx - 45, cy - 5, 22, 0.5, 5.8); g.stroke();
  for (const [sx, sy] of [[cx + 45, cy - 10], [cx + 62, cy + 20], [cx + 30, cy + 25]]) { g.beginPath(); g.moveTo(sx - 9, sy); g.lineTo(sx + 9, sy); g.moveTo(sx, sy - 9); g.lineTo(sx, sy + 9); g.stroke(); }
}, 800);
const hl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.1), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0, depthWrite: false })); hl.position.set(PX, BOARDY, -2.2); scene.add(hl);
{ const gl = glowMesh(0xffe0a0, 0.35, 2.0, 2.0); gl.position.set(PX + 3.2, 2.6, -1.9); }

// =====================================================================================
// campanas (recuerdo del campo)
// =====================================================================================
function mkBell(s) { const g = new THREE.Group(); const pts = [[0.03, 0.34], [0.1, 0.3], [0.15, 0.2], [0.18, 0.06], [0.25, -0.12], [0.26, -0.16], [0.2, -0.16], [0.03, 0.3]].map(([r, y]) => new THREE.Vector2(r, y)).reverse();
  const b = outlined(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), mat(0xe0b030, { side: THREE.DoubleSide })), 0.014); g.add(b); g.add(ball(0.05, 0xb88a20, 0, -0.2, 0, g, 0.01));
  const cap = ball(0.04, 0x8a6a1a, 0, 0.36, 0, g, 0.01); g.scale.setScalar(s); scene.add(g); return g; }
const bells = [mkBell(0.95), mkBell(0.8)];
const rings = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, 6, 20, PI * 0.5), basic(0xfff1b8)); m.material.transparent = true; m.visible = false; scene.add(m); return m; });

// =====================================================================================
// personajes
// =====================================================================================
const KS = 0.78, GREEN = new THREE.Color(0x86cf5d), PEACH = new THREE.Color(0xf6d2ae);
function mkKid(o) { const g = new THREE.Group(); g.scale.setScalar(KS); scene.add(g); g.updateMatrixWorld(true); const t = makeToon({ skin: 0x86cf5d, ...o }); g.add(t.root); t.group = g; t.skinM = t.head.children[0].material; return t; }
const BOY = mkKid({ shirt: 0x6fa8a0, hair: 0x2b2118, detail: ['belt'] });
const GIRL = mkKid({ shirt: 0xb090c8, hair: 0xc29a52, detail: ['belt'], trim: 0xf0e8d0 });
const mk = o => { const t = makeToon(o); scene.add(t.root); return t; };
const P1 = mk({ shirt: 0x9a6a44, hair: 0x4a3222, mustache: true, detail: ['belt'] });
const P2 = mk({ shirt: 0xc9b27a, hair: 0x8a6b3a, hat: { type: 'boater', color: 0xe6c870, band: 0x8a5a2a }, detail: ['apron'], trim: 0xd8cfb6 });
const KN = mk({ shirt: 0x35609e, hair: 0x9aa0a8, mustache: true, detail: ['belt', 'buttons', 'collar'], trim: 0xe8e0c8 });
const M1 = mk({ shirt: 0x6a4a2a, hair: null, detail: ['belt'] });
const M2 = mk({ shirt: 0x3b3a40, hair: null, detail: ['belt'] });
const everyone = [P1, P2, KN, M1, M2];
function showKid(t, p, tm, kk, g = 1) {
  t.group.visible = true; t.skinM.color.copy(PEACH).lerp(GREEN, g);
  const q = { blink: blinkAt(tm, kk * 0.7), ...p }; q.x = (q.x || 0) / KS; q.y = (q.y || 0) / KS; q.z = (q.z || 0) / KS;
  t.pose(alive(q, tm, kk));
}
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const toward = (x, from) => (x < from ? -1 : 1);

// ---------------- cuadro ----------------
const flames2 = [];
function frame(t) {
  BOY.group.visible = GIRL.group.visible = false; everyone.forEach(x => { x.root.visible = false; });
  qM.concat(bang, beanFlash).forEach(m => { m.visible = false; });
  scythe.visible = bread.visible = false; post.visible = false;
  beans.visible = false; hl.material.opacity = 0; drops.forEach(m => { m.visible = false; });
  bells.forEach(b => { b.visible = false; }); rings.forEach(m => { m.visible = false; });
  const S = seg(t);

  // fuego, velas y fondo vivo
  flames.forEach((m, i) => { const f = 0.8 + 0.3 * Math.sin(t * 11 + i * 2); m.scale.set(1, f, 1); m.position.y = 0.55 + 0.1 * f; });
  fireGlow.material.opacity = 0.4 + 0.1 * Math.sin(t * 7);
  const out = t >= T_OUT;
  cMain.fl.visible = !out; cMain.gl.visible = !out; cMain.fl.scale.set(1, 0.85 + 0.25 * Math.sin(t * 12), 1);
  cSide.fl.scale.set(1, 0.85 + 0.25 * Math.sin(t * 10 + 1), 1);
  smoke.forEach((m, i) => { const u = (t - T_OUT - i * 0.12) / 1.3; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(KX + 1.0 + 0.05 * Math.sin(u * 9 + i), 1.04 + 0.5 * u, 0.3); m.scale.setScalar(0.7 + 1.1 * u); m.material.opacity = 0.7 * (1 - u); });
  flies.forEach(m => { const d = m.userData; m.position.set(TX + d.x + 0.3 * Math.sin(t * 0.7 + d.ph), d.y + 0.2 * Math.sin(t * 1.1 + d.ph), d.z); m.material.opacity = 0.5 + 0.5 * Math.sin(t * 2.2 + d.ph); });
  wheatRows.forEach((g, i) => { g.rotation.z = 0.012 * Math.sin(t * 1.4 + i * 0.8); });
  quills.forEach(q => { q.visible = false; });

  // ------------------ CAMPO ------------------
  if (S === 'F1' || S === 'F2' || S === 'F3') {
    const loop = t >= tLoop, first = S === 'F1';
    post.visible = S === 'F3' && !loop;
    let bx, gx, bz, gz, by = 0, gy = 0;
    if (first || loop) {
      const t0 = first ? 0 : tLoop, lt = t - t0;
      const out = first ? prog(t, 1.9, 2.6) : 0;                       // salen del pozo de un salto (en el loop todavía no)
      const inX = [FX - 0.33, FX + 0.33], inZ = WZ, outX = [FX - 0.42, FX + 0.42], outZ = 1.2;
      bx = lerp(inX[0], outX[0], out); gx = lerp(inX[1], outX[1], out); bz = gz = lerp(inZ, outZ, out);
      by = gy = hop(t, 1.9, 0.5, 0.7) + (first ? 0 : 0.0) + (out < 0.05 ? 0.04 * Math.abs(Math.sin(lt * 3.2)) : 0);
      const scared = first ? moodAt(t, [[0, 'surprised'], [2.6, 'worried']]) : moodAt(lt, [[0, 'surprised'], [1.0, 'worried']]);
      const rimY = 0.5, grip = first ? 1 - prog(t, 2.1, 2.5) : 1;
      const lk = t < 1.4 && first ? V(FX, 1.2, 6) : V(FX + (first ? 0.3 : 0), 1.2, 6);
      const rest = (x, side) => first && t > 2.6 ? talk(t, x, outZ, side, 3) : V(x + side * 0.55, rimY, WZ + 0.55);
      showKid(BOY, { x: bx, y: by, z: bz, face: first && t > 2.6 ? 0.2 : 0, look: lk, handL: rest(bx, -1), wL: grip, handR: first && t > 3.3 && t < 5.3 ? talk(t, bx, outZ, 1, 1) : V(bx + 0.3, 0.5, bz + 0.2), wR: first && t > 3.3 && t < 5.3 ? 0.9 : grip, squash: settle(t, 2.6, 0.1) * breathe(t), ...scared }, t, 1, 1);
      showKid(GIRL, { x: gx, y: gy, z: gz, face: first && t > 2.6 ? -0.2 : 0, look: lk, handR: rest(gx, 1), wR: grip, handL: first && t > 4.4 && t < 6.0 ? talk(t, gx, outZ, -1, 2) : V(gx - 0.3, 0.5, gz + 0.2), wL: first && t > 4.4 && t < 6.0 ? 0.9 : grip, squash: settle(t, 2.6, 0.1) * breathe(t, 2), ...scared }, t, 2, 1);
      BOY.root.getWorldPosition(hd.boy); BOY.head.getWorldPosition(hd.boy); GIRL.head.getWorldPosition(hd.girl);
    } else if (S === 'F2') {                                           // F2: recuerdo, los dos de pie en el pasto y las campanas
      const lt = t - tF2, sur = moodAt(lt, [[0, 'neutral'], [0.65, 'surprised'], [2.2, 'worried']]);
      const look = lt < 0.5 ? V(FX, 1.3, 6) : V(FX, 3.2, 3);
      showKid(BOY, { x: FX - 0.5, z: 1.0, face: 0.15, look: lt > 0.55 && lt < 1.9 ? V(FX - 0.5, 3.2, 3) : V(FX - 1, 1.2, 6), handL: talk(t, FX - 0.5, 1.0, -1, 1), wL: 0.5, squash: breathe(t), ...sur }, t, 1, 1);
      showKid(GIRL, { x: FX + 0.5, z: 1.0, face: -0.15, look: lt > 0.55 && lt < 1.9 ? V(FX + 0.5, 3.2, 3) : V(FX + 1, 1.2, 6), handR: talk(t, FX + 0.5, 1.0, 1, 2), wR: 0.5, squash: breathe(t, 2), ...sur }, t, 2, 1);
      BOY.head.getWorldPosition(hd.boy); GIRL.head.getWorldPosition(hd.girl);
      if (lt > 0.95 && lt < 1.45) BOY.group.visible = GIRL.group.visible = false;       // el plano de las campanas mira al cielo: sin chicos cortados abajo
      bells.forEach((b, i) => { b.visible = lt < 1.5; const sw = 0.5 * Math.sin(t * (7 + i) + i) * win(t, tF2 + 0.3, tF2 + 3.0, 0.2); b.position.set(FX + (i ? 0.4 : -0.4), i ? 2.35 : 2.0, 0.2); b.rotation.z = sw; });
      rings.forEach((m, i) => { const u = ((t * 1.6 + i / 4) % 1), on = lt > 0.5 && lt < 1.5; m.visible = on; if (!on) return; const s = i % 2 ? 1 : -1; m.position.set(FX + (i < 2 ? -0.4 : 0.4) + s * 0.1, (i < 2 ? 1.95 : 2.3) + 0.05, 0.3); m.scale.setScalar(0.5 + u * 0.8); m.rotation.z = s > 0 ? -0.3 : PI + 0.3; m.material.opacity = 1 - u; });
    }
    // campesinos (solo en el primer cuadro, el cuadro de loop y el final)
    if (first || loop) {
      const arrive = first ? 0 : (loop ? 0 : 1);
      const lt = first ? t : (loop ? t - tLoop : t - tF3);
      const retreat = first ? prog(t, 0.35, 1.0) : 0;
      const bleh = first ? win(t, 6.0, 7.06, 0.15) : 0;
      if (!(S === 'F3' && !loop && lt < 0)) {
        // P1 (izquierda): se asusta, retrocede y mira confundido
        const p1x = FX - 0.8 - 0.8 * retreat, p2x = FX + 0.8 + 0.8 * retreat;
        const gasp = first || loop ? 1 : 0;
        show(P1, { x: p1x, z: -0.9, face: 0.45, look: loop || first ? (t < 2.4 && first ? V(FX, 1.2, 6) : V(FX - 0.2, 1.3, 6)) : V(FX + 0.5, 1.3, 6), handL: V(p1x - 0.3, 1.45, -0.6), wL: gasp, handR: V(p1x + 0.3, 1.5, -0.6), wR: gasp,
          squash: breathe(t) * settle(t, 0.5, 0.1), y: first ? hop(t, 0.3, 0.12, 0.3) : 0, ...(first ? moodAt(t, [[0, 'surprised'], [4.2, 'worried']]) : { mood: 'worried' }) }, t, 4);
        P1.head.getWorldPosition(hd.p1);
        const offer = first ? win(t, 5.6, 7.06, 0.3) : 0, p2z = lerp(-0.9, 0.2, offer), px2 = lerp(p2x, FX + 0.62, offer);
        show(P2, { x: px2, z: p2z, face: lerp(-0.45, -0.3, offer), look: V(FX + 0.5, 1.2, 6), handR: offer > 0.05 ? V(px2 - 0.45, 1.05, p2z + 0.55) : V(p2x + 0.3, 1.45, -0.6), wR: first ? Math.max(offer, gasp) : gasp,
          handL: V(p2x - 0.3, 1.45, -0.6), wL: offer > 0.05 ? 0 : gasp, squash: breathe(t, 2) * settle(t, 0.5, 0.1), y: first ? hop(t, 0.35, 0.12, 0.3) : 0, ...(first ? moodAt(t, [[0, 'surprised'], [4.0, 'worried'], [5.6, 'neutral']]) : { mood: 'worried' }) }, t, 6);
        P2.head.getWorldPosition(hd.p2);
        if (offer > 0.05) { bread.visible = true; P2.hand(1, bread.position); bread.position.y += 0.02; }
        
      }
    }
    // signos
    if (first) {
      G(bang[0], hd.p1, 0.0, 0.5, popIn(t, 0.2, 1.8) * 0.8, 0.1 * Math.sin(t * 7));
      G(bang[1], hd.p2, 0.0, 0.5, popIn(t, 0.3, 1.9) * 0.8, 0.1 * Math.sin(t * 7 + 1));
      G(qM[0], hd.p1, 0.0, 0.5, popIn(t, 4.1, 5.4) * 0.8, 0.12 * Math.sin(t * 6));
      G(qM[1], hd.p2, 0.0, 0.5, popIn(t, 4.5, 5.6) * 0.8, 0.12 * Math.sin(t * 6 + 1));
    }
    if (S === 'F3' && !loop) {
      G(qM[0], tmp.set(FX + 0.7, 0.95, WZ), 0, 0, popIn(t, T.nadie + 0.1, tLoop - 0.1) * 1.4, 0.1 * Math.sin(t * 5));
    }
    if (S === 'F2') { const gl = t - tF2; if (!(gl > 0.95 && gl < 1.45)) { G(bang[0], hd.girl, 0.0, 0.5, popIn(t, tF2 + 0.7, tF2 + 2.2) * 0.8, 0.1 * Math.sin(t * 7)); G(bang[1], hd.boy, 0.0, 0.5, popIn(t, tF2 + 0.8, tF2 + 2.2) * 0.8, 0.1 * Math.sin(t * 7 + 1)); } }
  }

  // ------------------ ESCRITORIO de los cronistas (frase 3) ------------------
  if (S === 'B1') {
    const lt = t - tB1, wr = (a) => V(BX + a + 0.07 * Math.sin(t * 13), DK.y + 0.04 + 0.02 * Math.sin(t * 19), -0.15);
    show(M1, { x: BX - 0.6, z: -1.0, face: 0.15, look: V(BX - 0.75, 0.9, 3), handR: wr(-0.6), wR: 1, handL: V(BX - 0.85, DK.y + 0.05, -0.2), wL: 1, lean: 0.14, squash: breathe(t), ...moodAt(t, [[tB1, 'neutral'], [T.cron + 0.4, 'sly']]) }, t, 1);
    show(M2, { x: BX + 0.6, z: -1.0, face: -0.15, look: V(BX + 0.75, 0.9, 3), handR: wr(0.6), wR: 1, handL: V(BX + 0.35, DK.y + 0.05, -0.2), wL: 1, lean: 0.14, squash: breathe(t, 2), ...moodAt(t, [[tB1, 'neutral'], [T.cron + 0.7, 'sly']]) }, t, 2);
    M1.head.getWorldPosition(hd.m1); M2.head.getWorldPosition(hd.m2);
    quills.forEach((q, i) => { q.visible = true; q.position.set(BX + (i ? 0.6 : -0.6) + 0.07 * Math.sin(t * 13) + 0.1, DK.y + 0.1, -0.15); q.rotation.z = 0.0; });
  }

  // ------------------ CASA ------------------
  if (S === 'C1' || S === 'C2') {
    food.visible = true;
    const c1 = S === 'C1', lt = c1 ? t - tC1 : t - tC2;
    // habas
    const bT = T.habas - 0.15, bp = c1 ? popIn(t, bT, 99, 0.35) : 0;
    beans.visible = c1 && t >= bT; beans.scale.setScalar(Math.max(bp, 0.001));
    if (c1) {
      const rej = win(t, 11.55, 13.2, 0.3), dive = prog(t, T.tiran - 0.35, T.tiran + 0.2), eat = prog(t, T.tiran + 0.2, c[4]);
      // niños llegan caminando
      const arr = 1.0, g1 = go(t, tC1 + 0.1, tC1 + arr + 0.1, CX + 2.7, CX - 0.15, 0.42), g2 = go(t, tC1, tC1 + arr, CX + 2.3, CX + 0.5, 0.42);
      const arrived = t > tC1 + arr + 0.2;
      const mBoy = moodAt(t, [[tC1, 'surprised'], [T.dias - 0.2, 'worried'], [T.habas, 'surprised'], [T.tiran + 0.2, 'happy']]);
      const mGirl = moodAt(t, [[tC1, 'surprised'], [T.dias - 0.2, 'worried'], [T.habas, 'surprised'], [T.tiran + 0.3, 'happy']]);
      const bPos = arrived ? CX - 0.15 : g1.x, gPos = arrived ? CX + 0.5 : g2.x;
      const lean = 0.25 * dive;
      showKid(BOY, { ...(arrived ? { face: 0 } : g1), x: bPos, z: -1.0, look: arrived ? (t < T.habas ? V(CX - 0.2, 0.9, 3) : V(CX + 0.1, 0.9, 1)) : g1.look, lean: arrived ? lean : g1.lean, squash: arrived ? breathe(t) * settle(t, tC1 + arr, 0.1) : g1.squash,
        handR: arrived && dive > 0.01 ? V(CX + 0.0, TB.y + 0.15, -0.15) : (rej > 0.05 ? V(bPos + 0.35, 1.0, -0.6) : undefined), wR: arrived ? Math.max(dive, rej) : 0, handL: arrived && rej > 0.05 ? V(bPos - 0.3, 1.0, -0.6) : undefined, wL: arrived ? rej : 0,
        tilt: arrived ? -0.3 * rej : 0, ...mBoy, ...(arrived ? {} : { mood: 'surprised' }) }, t, 1, 1);
      showKid(GIRL, { ...(arrived ? { face: 0 } : g2), x: gPos, z: -1.0, look: arrived ? (t < T.habas ? V(CX + 0.3, 0.9, 3) : V(CX + 0.1, 0.9, 1)) : g2.look, lean: arrived ? lean : g2.lean, squash: arrived ? breathe(t, 2) * settle(t, tC1 + arr + 0.15, 0.1) : g2.squash,
        handL: arrived && dive > 0.01 ? V(CX + 0.2, TB.y + 0.15, -0.15) : (rej > 0.05 ? V(gPos - 0.35, 1.0, -0.6) : undefined), wL: arrived ? Math.max(dive, rej) : 0, handR: arrived && rej > 0.05 ? V(gPos + 0.3, 1.0, -0.6) : undefined, wR: arrived ? rej : 0,
        tilt: arrived ? 0.3 * rej : 0, ...mGirl, ...(arrived ? {} : { mood: 'surprised' }) }, t, 2, 1);
      // el caballero recibe, ofrece pan y se asombra
      const offer = win(t, 11.5, 13.0, 0.25);
      show(KN, { x: CX - 1.2, z: -1.0, face: 0.4, look: arrived ? V(CX - 0.3, 1.3, 3) : V(CX + 1.0, 1.3, 3), handR: offer > 0.05 ? V(CX - 0.8, 1.05, -0.5) : talk(t, CX - 1.2, -1.0, 1, 0), wR: Math.max(offer, 0.85), handL: V(CX - 1.5, 1.0, -0.6), wL: 0.4,
        squash: breathe(t, 3) * settle(t, tC1 + 0.2, 0.08), y: hop(t, T.habas - 0.2, 0.1, 0.3), ...moodAt(t, [[tC1, 'happy'], [T.dias - 0.2, 'worried'], [T.habas, 'surprised']]) }, t, 3);
      BOY.head.getWorldPosition(hd.boy); GIRL.head.getWorldPosition(hd.girl); KN.head.getWorldPosition(hd.kn);
      G(qM[0], hd.kn, 0.0, 0.52, popIn(t, 12.0, 13.3) * 0.8, 0.1 * Math.sin(t * 6));
      G(bang[0], hd.boy, 0.0, 0.5, popIn(t, T.habas + 0.05, T.tiran - 0.1) * 0.8, 0.1 * Math.sin(t * 7));
      G(bang[1], hd.girl, 0.0, 0.5, popIn(t, T.habas + 0.1, T.tiran - 0.1) * 0.8, 0.1 * Math.sin(t * 7 + 1));
      beanFlash.forEach((m, i) => { G(m, tmp.set(CX + 0.1, TB.y + 0.4, -0.1), [-0.25, 0.28, 0.0][i], [0.1, 0.18, 0.34][i], popIn(t, T.habas + 0.1 + i * 0.1, T.habas + 0.9 + i * 0.1) * 0.9, t * 1.5 + i); });
      if (rej > 0.05 && t < T.habas - 0.1) { bread.visible = true; bread.position.set(CX - 0.78, 1.06, -0.5); bread.rotation.z = 0.2 * Math.sin(t * 9); }
    } else {                                                           // C2: la niña sola (con los adultos al final)
      const eatW = win(t, tC2 + 0.1, T.pierde - 0.2, 0.2), g = 1 - prog(t, T.pierde, c[6] - 0.15);
      const talking = t >= T.raro - 0.8, adults = t >= c[6] - 0.1;
      const bite = Math.abs(Math.sin(t * 6.5)) * eatW;
      const near = adults ? win(t, c[6] + 0.3, tF2, 0.3) : 0;
      const gm = moodAt(t, [[tC2, 'worried'], [T.sobrev, 'neutral'], [T.come, 'happy'], [T.pierde, 'happy'], [c[6] - 0.3, 'neutral'], [c[6] + 0.1, 'surprised'], [T.ingles + 0.5, 'neutral']]);
      showKid(GIRL, { x: CX + 0.1, z: -1.0, face: 0, look: adults ? V(CX - 0.1, 1.0, 3) : V(CX + 0.1, 1.0, 3), handR: eatW > 0.05 && !adults ? V(CX + 0.12, 1.06 - 0.12 * bite, -0.7) : (talking ? talk(t, CX + 0.1, -1.0, 1, 2) : undefined), wR: Math.max(eatW, talking ? 0.8 : 0),
        handL: eatW > 0.05 && !adults ? V(CX - 0.3, TB.y + 0.1, -0.25) : (talking ? talk(t, CX + 0.1, -1.0, -1, 3) : undefined), wL: eatW > 0.05 && !adults ? eatW : (talking ? 0.6 : 0), lean: 0.12 * eatW, squash: breathe(t, 2), ...gm }, t, 2, g);
      GIRL.head.getWorldPosition(hd.girl);
      const kx = CX - 1.1, mx = CX + 1.25;
      if (adults) {
        show(KN, { x: kx, z: -1.0, face: 0.5, look: V(CX + 0.1, 1.3, 3), handR: talk(t, kx, -1.0, 1, 0), wR: 0.5, lean: 0.12 * near, squash: breathe(t, 3), ...moodAt(t, [[c[6], 'surprised'], [T.ingles + 0.6, 'happy']]) }, t, 3);
        show(M1, { x: mx, z: -1.0, face: -0.5, look: V(CX + 0.1, 1.3, 3), handR: V(mx - 0.1, 1.2, -0.6), wR: 0.7, lean: 0.12 * near, squash: breathe(t, 4), ...moodAt(t, [[c[6], 'surprised'], [T.ingles + 0.6, 'neutral']]) }, t, 4);
        KN.head.getWorldPosition(hd.kn); M1.head.getWorldPosition(hd.m1);
        G(qM[0], hd.kn, 0.0, 0.5, popIn(t, c[6] + 0.3, T.ingles - 0.05) * 0.8, 0.1 * Math.sin(t * 6));
        G(qM[1], hd.m1, 0.0, 0.5, popIn(t, c[6] + 0.45, T.ingles - 0.05) * 0.8, 0.1 * Math.sin(t * 6 + 1));
      }
      if (t >= c[6] - 0.1 && t < T.ingles - 0.05) G(qM[2], hd.girl, 0.0, 0.36, popIn(t, c[6], T.ingles - 0.1) * 0.8, 0.1 * Math.sin(t * 6 + 2));
    }
  }

  // ------------------ CAPILLA ------------------
  if (S === 'K') {
    const lt = t - tK, weak = prog(t, T.triste, T.enferma), sway = win(t, T.enferma - 0.1, T_OUT, 0.2);
    const bx = KX - 0.55, gx = KX + 0.55, boyHere = t < T_OUT - 0.05;
    const pour = win(t, 17.5, 18.5, 0.15);
    if (boyHere) showKid(BOY, { x: bx, z: 0.2, face: 0.25, look: V(KX, 1.2, 4), lean: 0.12 * weak + 0.1 * Math.sin(t * 5) * sway, tilt: 0.25 * weak, squash: breathe(t) * (1 - 0.04 * weak), crouch: 0.15 * weak, handL: V(bx - 0.2, 0.7, 0.3), wL: 0.5, handR: V(bx + 0.28, 0.75, 0.3), wR: 0.4, ...moodAt(t, [[tK, 'worried'], [T.nino, 'neutral'], [T.debil, 'worried']]) }, t, 1, 1);
    const gm = t < T_OUT - 0.05 ? moodAt(t, [[tK, 'worried'], [T.debil, 'worried']]) : { mood: 'worried' };
    const lowered = prog(t, T_OUT + 0.3, T_OUT + 0.9);
    showKid(GIRL, { x: t < T_OUT + 0.3 ? gx : lerp(gx, KX, prog(t, T_OUT + 0.3, T_OUT + 1.0)), z: 0.2, face: -0.25 * (1 - lowered), look: t > T_OUT + 0.3 ? V(KX, 0.2, 4) : V(bx, 1.0, 3), tilt: 0.25 * lowered, lean: 0.2 * lowered, squash: breathe(t, 2), handL: V(gx - 0.1, 0.9 - 0.1 * lowered, 0.4), wL: 0.5 * lowered, ...gm }, t, 2, 1);
    BOY.head.getWorldPosition(hd.boy); GIRL.head.getWorldPosition(hd.girl);
    // el cura (cronista M2 de túnica oscura) en la pila
    if (t < T_OUT + 0.1) show(M2, { x: KX, z: -1.1, face: 0, look: V(bx, 1.0, 3), handR: V(KX - 0.3, 0.85 + 0.45 * pour, -0.55), wR: pour > 0 ? 1 : 0.4, handL: V(KX + 0.3, 1.0, -0.6), wL: 0.6, lean: 0.1 * pour, squash: breathe(t, 2), ...moodAt(t, [[tK, 'neutral'], [T.muere, 'worried']]) }, t, 3);
    M2.head.getWorldPosition(hd.m2);
    drops.forEach((m, i) => { const u = ((t - 17.55) * 2.0 + i / 4) % 1, on = pour > 0.3 && u >= 0; m.visible = on; if (!on) return; m.position.set(bx + 0.18 - 0.05 * i, lerp(1.3, 0.85, u), 0.3); });
    G(bang[0], hd.girl, 0.0, 0.52, popIn(t, T.enferma + 0.05, T_OUT - 0.1) * 0.8, 0.1 * Math.sin(t * 7));
  }

  // ------------------ TIERRA en penumbra ------------------
  if (S === 'T') {
    const lt = t - tT, sad = moodAt(lt, [[0, 'surprised'], [1.6, 'worried'], [3.0, 'neutral']]);
    const walk = win(t, 34.9, tB2, 0.1);
    showKid(BOY, { x: TX - 0.55 + (walk > 0 ? 0 : 0), z: 0.8, face: 0.2, look: lt < 2.2 ? V(TX - 0.8, 5.2, 3) : V(TX, 1.2, 6), handL: V(TX - 0.9, 1.0, 1.0), wL: 0.3, squash: breathe(t), ...sad }, t, 1, 1);
    showKid(GIRL, { x: TX + 0.55, z: 0.8, face: -0.2, look: lt < 2.2 ? V(TX + 0.8, 5.2, 3) : V(TX, 1.2, 6), handR: V(TX + 0.9, 1.0, 1.0), wR: 0.3, squash: breathe(t, 2), ...sad }, t, 2, 1);
    BOY.head.getWorldPosition(hd.boy); GIRL.head.getWorldPosition(hd.girl);
    G(qM[0], hd.girl, 0.0, 0.5, popIn(t, T.sol - 0.1, T.pen) * 0.8, 0.1 * Math.sin(t * 6));
  }

  // ------------------ PIZARRÓN (frases 10 y 11) ------------------
  if (S === 'B2') {
    const lt = t - tB2, ax = PX - 1.05;
    const sel = t < T.guerra + 0.6 ? -1.5 : t < c[10] ? 0 : 1.5;
    hl.position.x = PX + (t < T.flam + 0.0 ? -1.5 : t < T.anem - 0.4 ? -1.5 : t < c[10] ? 0 : 1.5);
    hl.material.opacity = 0.1;
    const point = win(t, T.flam, c[10] - 0.1, 0.3), shrug = win(t, T.cuento + 0.3, c[11], 0.3);
    show(M1, { x: ax, z: 0.1, face: 0.25, look: V(PX, 1.5, 3.2), handR: V(PX + (t < T.anem - 0.4 ? -1.3 : t < c[10] ? -0.3 : 1.3), 1.9 + 0.12 * Math.sin(t * 6), -1.2), wR: point, handL: shrug > 0 ? V(ax - 0.45, 1.25 + 0.15 * shrug, 0.6) : V(ax - 0.35, 0.95, 0.5), wL: Math.max(shrug, 0.4),
      y: hop(t, T.cuento + 0.3, 0.1, 0.3), squash: breathe(t), ...moodAt(t, [[tB2, 'neutral'], [T.guerra, 'worried'], [T.anem, 'sly'], [c[10], 'neutral'], [T.cuento, 'sly']]) }, t, 1);
    M1.head.getWorldPosition(hd.m1);
    G(qM[0], tmp.set(PX - 1.5, 3.4, -2.1), 0, 0, popIn(t, T.flam, T.anem - 0.2) * 1.3, 0.08 * Math.sin(t * 5));
    G(qM[1], tmp.set(PX, 3.4, -2.1), 0, 0, popIn(t, T.anem, c[10] - 0.05) * 1.3, 0.08 * Math.sin(t * 5 + 1));
    G(qM[2], tmp.set(PX + 1.5, 3.4, -2.1), 0, 0, popIn(t, T.cuento, c[11] - 0.05) * 1.3, 0.08 * Math.sin(t * 5 + 2));
  }
  if (S !== 'C1' && S !== 'C2') food.visible = false;
}

// ---------------- cámara ----------------
const CUk = (x, z, dx = 0, d = 2.8) => ({ pos: [x + dx, 1.4, z + d], look: [x, 1.08, z] });
const CUa = (x, z, dx = 0, d = 3.0) => ({ pos: [x + dx, 1.75, z + d], look: [x, 1.45, z] });
const GEN = (x, d = 6.6, y = 1.35, ly = 1.1, lz = 0) => ({ pos: [x, y, d], look: [x, ly, lz] });
k.shots([
  // F1 CAMPO
  { t: 0, ...GEN(FX, 5.6, 1.25, 1.05) },
  { t: 1.05, ...CUk(FX, WZ, 0, 3.6) },
  { t: 1.9, pos: [FX, 0.6, 6.2], look: [FX, 1.2, 0.3] },
  { t: 3.35, pos: [FX + 0.1, 1.35, 6.3], look: [FX, 1.0, 1.0] },
  { t: 4.5, ...CUa(FX - 1.6, -0.9, 0.25, 3.0) },
  { t: 5.3, ...CUk(FX - 0.55, 1.2, 0.1, 2.7) },
  { t: 6.1, pos: [FX + 0.7, 1.25, 4.6], look: [FX + 0.45, 1.1, 0.5] },
  // B1 ESCRITORIO
  { t: tB1, pos: [BX, 1.5, 5.6], look: [BX, 1.1, -0.7], cut: true },
  { t: 8.0, pos: [BX - 0.4, 1.5, 2.6], look: [BX - 0.6, 0.9, -0.15] },
  { t: 8.8, ...CUa(BX + 0.6, -1.0, -0.1, 3.0) },
  // C1 CASA
  { t: tC1, pos: [CX - 0.3, 1.4, 5.6], look: [CX - 0.3, 1.1, -1.0], cut: true },
  { t: 10.5, ...CUa(CX - 1.2, -1.0, -0.35, 3.2) },
  { t: 11.42, pos: [CX - 0.2, 1.4, 5.6], look: [CX - 0.2, 1.05, -0.8] },
  { t: 12.2, ...CUk(CX + 0.17, -1.0, 0.0, 3.5) },
  { t: 12.9, pos: [CX - 0.5, 1.2, 2.3], look: [CX - 0.5, 0.9, -0.1] },
  { t: 13.45, pos: [CX + 0.2, 1.25, 3.3], look: [CX + 0.2, 0.95, -0.12] },
  { t: 14.3, pos: [CX + 0.15, 1.45, 5.0], look: [CX + 0.15, 1.0, -0.9] },
  { t: 15.0, ...CUk(CX - 0.15, -1.0, 0.1, 3.1) },
  // K CAPILLA
  { t: tK, pos: [KX, 1.45, 5.6], look: [KX, 1.05, -0.2], cut: true },
  { t: 16.7, ...CUk(KX - 0.55, 0.2, -0.2, 2.3) },
  { t: 17.5, pos: [KX - 0.2, 1.5, 4.4], look: [KX - 0.3, 1.0, -0.2] },
  { t: 18.4, ...CUk(KX + 0.55, 0.2, -0.1, 2.6) },
  { t: 19.1, pos: [KX - 0.6, 1.2, 3.6], look: [KX - 0.55, 1.0, 0.2] },
  { t: 19.85, pos: [KX + 1.05, 1.0, 2.0], look: [KX + 1.05, 0.95, 0.3] },
  { t: 20.5, pos: [KX, 1.2, 4.6], look: [KX, 0.9, 0.2] },
  // C2 CASA
  { t: tC2, pos: [CX, 1.45, 4.8], look: [CX, 1.0, -1.0], cut: true },
  { t: 21.9, ...CUk(CX + 0.1, -1.0, 0.0, 2.9) },
  { t: 22.7, pos: [CX - 0.2, 1.5, 3.2], look: [CX - 0.2, 0.9, -0.2] },
  { t: 23.5, pos: [CX + 0.1, 0.55, 3.8], look: [CX + 0.1, 1.2, -1.0] },
  { t: 24.2, ...CUk(CX + 0.1, -1.0, -0.05, 2.5) },
  { t: 24.95, pos: [CX + 0.1, 1.3, 4.8], look: [CX + 0.1, 1.0, -1.0] },
  { t: c[6], ...CUk(CX + 0.1, -1.0, 0.05, 2.6) },
  { t: 26.1, pos: [CX + 0.05, 1.55, 7.2], look: [CX + 0.05, 1.15, -1.0] },
  { t: 26.94, pos: [CX + 0.1, 1.3, 2.7], look: [CX + 0.1, 1.0, -1.0] },
  { t: 27.7, ...CUa(CX + 1.25, -1.0, -0.2, 3.1) },
  // F2 CAMPO (campanas)
  { t: tF2, pos: [FX, 1.4, 6.2], look: [FX, 1.5, 0.5], cut: true },
  { t: 29.0, pos: [FX, 0.5, 4.6], look: [FX, 3.0, 0.2] },
  { t: 29.8, ...CUk(FX, 1.0, 0, 4.6) },
  { t: 30.4, pos: [FX, 1.4, 6.8], look: [FX, 1.2, 1.0] },
  // T TIERRA
  { t: tT, pos: [TX, 1.3, 5.4], look: [TX, 1.15, 0.8], cut: true },
  { t: 32.0, ...CUk(TX + 0.55, 0.8, -0.15, 2.8) },
  { t: 32.9, pos: [TX, 0.35, 5.6], look: [TX, 1.7, 0.8] },
  { t: 33.7, pos: [TX, 1.3, 5.2], look: [TX, 1.05, 0.8] },
  { t: 34.5, pos: [TX - 1.9, 0.8, 3.2], look: [TX - 1.9, 0.35, 0.6] },
  { t: 35.1, pos: [TX, 1.45, 6.4], look: [TX, 1.15, 0.8] },
  // B2 PIZARRÓN
  { t: tB2, pos: [PX - 0.4, 1.9, 7.4], look: [PX - 0.4, 1.9, 0], cut: true },
  { t: 36.7, pos: [PX - 1.5, 3.0, 0.9], look: [PX - 1.5, 3.0, -2.2] },
  { t: 37.7, ...CUa(PX - 1.05, 0.1, 0.2, 3.1) },
  { t: 38.6, pos: [PX, 3.0, 0.9], look: [PX, 3.0, -2.2] },
  { t: 39.7, pos: [PX - 0.5, 1.6, 5.2], look: [PX - 0.5, 1.4, 0] },
  { t: 40.5, pos: [PX + 0.3, 0.7, 4.2], look: [PX + 0.2, 2.6, -2.0] },
  { t: c[10], pos: [PX + 1.5, 3.0, 0.9], look: [PX + 1.5, 3.0, -2.2] },
  { t: 42.4, ...CUa(PX - 1.05, 0.1, 0.2, 2.9) },
  { t: 43.1, pos: [PX - 0.3, 1.9, 7.4], look: [PX - 0.3, 1.7, 0] },
  // F3 CAMPO
  { t: tF3, pos: [FX + 0.1, 1.35, 6.4], look: [FX + 0.1, 1.0, 0.4], cut: true },
  { t: 44.9, pos: [FX + 0.15, 0.6, 3.8], look: [FX + 0.15, 1.45, 1.5] },
  { t: 45.7, pos: [FX, 1.4, 3.6], look: [FX, 0.3, WZ] },
  { t: 46.4, pos: [FX + 0.3, 1.7, 7.4], look: [FX, 1.0, 0.2] },
  { t: tLoop, ...GEN(FX, 5.6, 1.25, 1.05), cut: true },
], { sway: 0.025, push: 0.08, move: 0.28 });

// ---------------- carteles ----------------
const Tg = (text, from, to, extra = {}) => tag({ text, big: true, off: [540, 230], from, to, ...extra });
Tg('Inglaterra · s. XII', -0.4, 3.3);
Tg('Idioma desconocido', T.idioma - 0.1, 5.5);
Tg('No quieren comer', T.comer - 0.2, c[2] - 0.05);
Tg('Dos cronistas', T.cron - 0.2, tC1 - 0.1);
Tg('Casa de un caballero', T.casa - 0.3, c[3] - 0.05);
Tg('Días sin comer', T.dias - 0.1, T.habas - 0.7);
Tg('Habas crudas', T.habas - 0.15, T.tiran - 0.2);
Tg('¡Las devoran!', T.tiran - 0.1, c[4] - 0.05);
Tg('Final triste', T.triste - 0.1, T.nino + 0.5);
Tg('El más débil', T.debil - 0.2, T.enferma - 0.05);
Tg('Murió el niño', T.muere - 0.05, c[5] - 0.1);
Tg('La niña sobrevive', T.sobrev - 0.2, T.come - 0.1);
Tg('Come de todo', T.come - 0.1, T.pierde - 0.15);
Tg('Pierde el verde', T.pierde - 0.1, c[6] - 0.05);
Tg('Lo más raro…', c[6] + 0.05, c[7] - 0.05);
Tg('Ya habla inglés', T.ingles - 0.2, T.camp - 0.4);
Tg('Un ruido de campanas', T.camp - 0.3, T.pronto - 0.1);
Tg('¿Cómo llegaron?', T.pronto - 0.05, c[8] - 0.05);
Tg('Tierra de San Martín', c[8] + 0.35, T.sol - 0.1);
Tg('Sin sol', T.sol - 0.1, T.pen - 0.1);
Tg('Siempre penumbra', T.pen - 0.1, c[9] - 0.05);
Tg('¿Niños flamencos?', T.flam - 0.2, T.guerra - 0.2);
Tg('Tras una guerra', T.guerra - 0.2, T.anem - 0.3);
Tg('¿Anemia?', T.anem - 0.2, c[10] - 0.05);
Tg('¿Cuento popular?', c[10] + 0.1, c[11] - 0.05);
Tg('Nadie sabe', T.nadie - 0.15, T.pueblo - 0.3);
Tg('Woolpit', T.pueblo - 0.2, END + 1);
tag({ text: 'Cronista', at: () => hd.m1, off: [150, -300], from: tB1 + 0.15, to: 8.0 });
tag({ text: 'Caballero', at: () => hd.kn, off: [180, -310], from: tC1 + 1.2, to: 10.9 });


// ---------------- sonidos ----------------
sfx(0, 'boom', 0.45); sfx(2.1, 'thud', 0.5); sfx(2.25, 'puff', 0.5);
sfx(T.habas - 0.1, 'pop', 0.6); sfx(T.tiran, 'tap', 0.5);
sfx(T_OUT, 'hiss', 0.5);
sfx(c[6] + 0.1, 'riser_to', 0.7); sfx(T.raro, 'boom', 0.4);
sfx(T.camp - 0.1, 'clang', 0.55); sfx(T.camp + 0.4, 'clang', 0.4); sfx(T.camp + 0.9, 'clang', 0.3);
const tv = at('venian', c[8]); sfx(tv, 'riser_to', 1); sfx(tv, 'boom', 0.55);
sfx(T.anem, 'tap', 0.4); sfx(T.cuento, 'pop', 0.5); sfx(tLoop, 'whoosh', 0.5);

k.run(frame);
