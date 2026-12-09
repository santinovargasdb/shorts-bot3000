// Episodio: el polvo de harina explota (molino Washburn A, Minneapolis, 1878). Canal En 60 Segundos.
// Decorados uno al lado del otro en x:
//   MOLINO (0): piedras de moler, costales, ejes con poleas; el polvo en el aire CRECE en cada eslabón.
//   AFUERA (40): el molino por fuera (explota en el gancho, intacto en la prueba del costal, en ruinas al final).
//   FOGÓN (80): tronco contra aserrín, y el cubo que se parte en pedacitos (más superficie).
//   MOLINO NUEVO (120): campana, caño y ventilador que chupan el polvo.
//   REFINERÍA (160): azúcar, 2008.
// Bandos: el molinero (protagonista) va de camisa AZUL y delantal blanco; el capataz (el que se burla), BORDÓ.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('harina', { sky: [[0, '#4a5f9f'], [0.5, '#e7a06c'], [1, '#fbdcaa']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const EX = 40, FX = 80, NX = 120, RX = 160;
const v3 = () => new THREE.Vector3();

// ---------- tiempos ----------
const fuerteT = at('fuerte'), explT = fuerteT - 0.02, escT = at('escucho'), dieT = at('dieciseis');
const polT = at('polvora', c[1]), harT = at('harina', c[1]);
const rieT = at('rie', c[2]), har3T = at('harina', c[2]), panT = at('pan', c[2]);
const costT = at('costal', c[3]), quietoT = at('quieto', c[3]), prenT = at('prenderlo', c[3]);
const piedT = at('piedras', c[4]), finaT = at('fina', c[4]), levT = at('levanta', c[4]);
const aire6T = at('aire', c[5]), flotaT = at('flota', c[5]), maqT = at('maquinas', c[5]);
const distT = at('distinto', c[6]), granT = at('granito', c[6]), rodT = at('rodeado', c[6]);
const invT = at('investigacion', c[7]), secoT = at('seco', c[7]), rozT = at('rozaron', c[7]), chispaT = at('chispa', c[7]);
const g9T = at('granito', c[8]), ladoT = at('lado', c[8]), otroT = at('otro', c[8]);
const impV = at('y', c[9]), golpeT = at('golpe', c[9]);
const tronT = at('tronco', c[10]), tardaT = at('tarda', c[10]), aserT = at('aserrin', c[10]), instT = at('instante', c[10]);
const finoT = at('fino', c[11]), supT = at('superficie', c[11]), aire12T = at('aire', c[11]), rapT = at('rapido', c[11]), ardeT = at('arde', c[11]);
const volT = at('volo', c[12]), murT = at('murieron', c[12]);
const ventT = at('ventilacion', c[13]), aparT = at('aparatos', c[13]), chupT = at('chupan', c[13]);
const dosmilT = at('dos', c[14]), nubeT = at('nube', c[14]), volarT = at('volar', c[14]);
const aire16T = at('aire', c[15]), polv16T = at('polvora', c[15]);
const BOOM1 = explT + 0.08;                      // el molino revienta (afuera, gancho)
const LIT = g9T - 0.1;                           // se prende el primer granito

// ---------- piezas ----------
function ell(parent, color, a, b, cc, x, y, z, w = 0.018) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 14), color.isMaterial ? color : flat(color));
  m.scale.set(a, b, cc); m.position.set(x, y, z); m.castShadow = true; if (w) outlined(m, w / Math.max(a, b, cc)); parent.add(m); return m;
}
function cyl(parent, color, r, h, x, y, z, w = 0.016, seg = 20, r2 = r) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, seg), color.isMaterial ? color : flat(color)); m.position.set(x, y, z); m.castShadow = true; if (w) outlined(m, w); parent.add(m); return m;
}
function sack(parent, x, y, z, { label = true, s = 1, col = 0xeadcbc } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  ell(g, col, 0.22, 0.27, 0.17, 0, 0.27, 0, 0.018);
  ell(g, col, 0.09, 0.06, 0.07, 0, 0.55, 0, 0.012);
  cyl(g, 0x8a5a33, 0.05, 0.03, 0, 0.51, 0, 0.008, 12);
  if (label) { const l = k.sign('HARINA', 0.3, 0.12, { bg: '#f7f1e2', fg: '#3b6fb6' }); l.position.set(0, 0.3, 0.172); g.add(l); }
  return g;
}
/** Llama de caricatura: tres conos que tiemblan. */
const flames = [];
function flame(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const drop = k_ => new THREE.LatheGeometry([[0, 0], [0.07, 0.02], [0.11, 0.08], [0.115, 0.15], [0.09, 0.24], [0.05, 0.32], [0.015, 0.39], [0, 0.42]].map(([a, b]) => new THREE.Vector2(a * k_, b * k_)), 18);
  const o = outlined(new THREE.Mesh(drop(1), flat(0xff7a1f)), 0.014); g.add(o);
  const m = new THREE.Mesh(drop(0.7), basic(0xffb52a)); m.position.set(0, 0.01, 0.035); g.add(m);
  const i = new THREE.Mesh(drop(0.4), basic(0xfff1a0)); i.position.set(0, 0.01, 0.07); g.add(i);
  g.userData.s = s; g.visible = false; flames.push(g); return g;
}
/** Bola de fuego: racimo de esferas naranja con centro amarillo. */
function fireball(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  for (const [dx, dy, r] of [[0, 0, 0.2], [-0.15, -0.05, 0.14], [0.16, -0.03, 0.15], [0.04, 0.15, 0.14], [-0.08, 0.12, 0.11]]) ell(g, 0xff7a1f, r, r, r, dx, dy, 0, 0.014);
  ell(g, 0xffb52a, 0.14, 0.13, 0.1, 0.02, 0.02, 0.12, 0); ell(g, 0xfff1a0, 0.07, 0.07, 0.05, 0.03, 0.03, 0.2, 0);
  g.userData.s = s; g.visible = false; flames.push(g); return g;
}
function flameAt(f, t, kk, ph = 0) { f.visible = kk > 0.01; if (!f.visible) return; const s = f.userData.s * Math.max(kk, 0.001); f.scale.set(s * (1 + 0.08 * Math.sin(t * 17 + ph)), s * (1 + 0.16 * Math.sin(t * 13 + ph * 2)), s); f.rotation.z = 0.08 * Math.sin(t * 9 + ph); }
/** Rueda de piedra de moler con estrías (para que se vea girar). */
function stoneDisc(parent, r, h, y, color = 0x9d9a92) {
  const g = new THREE.Group(); g.position.y = y; parent.add(g);
  cyl(g, color, r, h, 0, 0, 0, 0.018, 28);
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; const m = k.plane(g, 0x6f6b63, 0.06, h * 0.8, Math.sin(a) * (r + 0.002), 0, Math.cos(a) * (r + 0.002)); m.rotation.y = a; }
  for (let i = 0; i < 6; i++) { const a = i * PI / 3; const m = k.plane(g, 0x6f6b63, r * 0.85, 0.025, Math.sin(a) * r * 0.45, h / 2 + 0.002, Math.cos(a) * r * 0.45); m.rotation.x = -PI / 2; m.rotation.z = a + PI / 2; }
  return g;
}
/** Par de piedras de moler sobre su tarima, con tolva. */
function millstone(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  block(g, 0x8a5a33, -0.75, 0.75, 0, 0.62, 0.55, -0.55, 0.018);
  for (const sx of [-0.6, 0.6]) block(g, 0x6f4526, sx - 0.05, sx + 0.05, 0, 0.62, 0.6, 0.5, 0.012);
  const bed = stoneDisc(g, 0.56, 0.14, 0.69);
  const runner = stoneDisc(g, 0.55, 0.16, 0.86, 0xb0aca2);
  // tolva arriba, con su marco
  for (const sx of [-0.42, 0.42]) block(g, 0x6f4526, sx - 0.035, sx + 0.035, 0.94, 1.75, 0.035, -0.035, 0.012);
  block(g, 0x6f4526, -0.46, 0.46, 1.68, 1.75, 0.04, -0.04, 0.012);
  const hop_ = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.07, 0.42, 4, 1, true), flat(0xb07a44, { side: THREE.DoubleSide })), 0.016); hop_.rotation.y = PI / 4; hop_.position.y = 1.36; g.add(hop_);
  const grain = new THREE.Mesh(new THREE.CircleGeometry(0.2, 4), flat(0xe9cf8a)); grain.rotation.x = -PI / 2; grain.rotation.z = PI / 4; grain.position.y = 1.5; g.add(grain);
  cyl(g, 0x8a5a33, 0.03, 0.16, 0, 1.06, 0, 0.01, 10);
  // canaleta por donde cae la harina
  const ch = block(g, 0xb07a44, 0.5, 0.75, 0.62, 0.7, 0.2, 0.0, 0.012);
  return { g, runner, bed, grain, x, z, s };
}

// =====================================================================================
// MOLINO (x = 0)
// =====================================================================================
surface(scene, tex.planks({ base: '#c08a54', line: '#8f5f33', seed: 4 }, 10, 7), 30, 20, 0, 0.001, 0, true);
surface(scene, tex.bricks({ base: '#b8674a', mortar: '#8f4d38', rows: 6, cols: 5 }, 12, 1), 30, 1.6, 0, 0.8, -2.5);
const wallUp = new THREE.Mesh(new THREE.PlaneGeometry(30, 9), new THREE.MeshLambertMaterial({ color: 0xefdfbf })); wallUp.position.set(0, 6.1, -2.51); wallUp.receiveShadow = true; scene.add(wallUp);
k.plane(scene, INK, 30, 0.06, 0, 1.6, -2.49);
const wallMats = [wallUp.material];
windowPic(scene, 1.0, 1.4, -3.1, 2.5, -2.48, { sky: '#f0a86a', curtain: '#b0603a' }); windowPic(scene, 1.0, 1.4, 3.2, 2.5, -2.48, { sky: '#f0a86a', curtain: '#b0603a' });
for (const x of [-4.4, -1.85, 1.95, 4.5]) block(scene, 0x7a4b2a, x - 0.1, x + 0.1, 0, 4.6, -2.0, -2.2, 0.016);       // columnas
block(scene, 0x7a4b2a, -6, 6, 4.4, 4.6, -1.9, -2.3, 0.016);                                                         // viga
// eje con poleas y correas
const shaftY = 2.55, shaftZ = -1.6;
const shaft = cyl(scene, 0x5d6772, 0.035, 9, 0, shaftY, shaftZ, 0.01, 10); shaft.rotation.z = PI / 2;
const pulleys = [-2.4, 1.2, 3.4].map(x => { const p = new THREE.Group(); p.position.set(x, shaftY, shaftZ); scene.add(p); const w = cyl(p, 0x8a5a33, 0.26, 0.1, 0, 0, 0, 0.014, 20); w.rotation.z = PI / 2; for (let i = 0; i < 4; i++) { const sp = k.plane(p, INK, 0.03, 0.46, 0.052, 0, 0); sp.rotation.y = PI / 2; sp.rotation.x = i * PI / 4; } return p; });
for (const [x, y1] of [[-2.4, 1.0], [3.4, 1.0]]) { k.plane(scene, 0x3a2a22, 0.1, shaftY - y1, x, (shaftY + y1) / 2, shaftZ + 0.27); }
for (const x of [-2.4, 1.2, 3.4]) block(scene, 0x6f4526, x - 0.04, x + 0.04, shaftY, 4.4, shaftZ - 0.05, shaftZ - 0.13, 0.01);
const MA = millstone(1.3, -0.85), MB = millstone(-2.45, -1.15, 0.9), MC = millstone(3.4, -1.15, 0.9);
// costales apilados y barril de pólvora vacío
const sacks = [[-1.3, 0, -0.6], [-1.72, 0, -0.75], [-1.5, 0.45, -0.7], [-4.0, 0, 0.1]].map(([x, y, z], i) => sack(scene, x, y, z, { label: i === 2 || i === 3 }));
const barrel = new THREE.Group(); barrel.position.set(-3.3, 0, 0.25); scene.add(barrel);
{ const b = cyl(barrel, 0x8a5a33, 0.3, 0.75, 0, 0.375, 0, 0.018, 22, 0.3); for (const y of [0.12, 0.63]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.018, 6, 26), INK); r.rotation.x = PI / 2; r.position.y = y; barrel.add(r); }
  const lb = k.sign('PÓLVORA', 0.44, 0.15, { bg: '#f7f1e2', fg: '#c8443a' }); lb.position.set(0, 0.42, 0.305); barrel.add(lb); }
const xBarrel = k.glyph('X', '#e0302a', 0.55);
// pan del capataz
const bread = new THREE.Group(); scene.add(bread);
{ const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.2, 6, 14), flat(0xd08a3a)); b.rotation.z = PI / 2; outlined(b, 0.014); bread.add(b); for (const dx of [-0.07, 0, 0.07]) { const s = k.plane(bread, 0xf3d08a, 0.025, 0.08, dx, 0.02, 0.075); s.rotation.z = 0.5; } }
// lupa
const lupa = new THREE.Group(); scene.add(lupa);
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.03, 8, 30), flat(0x2b2f3a)); outlined(ring, 0.01); lupa.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.265, 30), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.35, depthWrite: false })); lupa.add(glass);
  const hd = cyl(lupa, 0x7a4b2a, 0.035, 0.32, 0.27, -0.33, 0, 0.01, 10); hd.rotation.z = 0.7; }
const bigGrain = ell(scene, 0xf6ead0, 0.075, 0.07, 0.07, 0, 0, 0, 0.012);
const o2 = Array.from({ length: 5 }, () => k.glyph('O2', '#bff4ff', 0.12));

// polvo en el aire: cada partícula aparece cuando el "nivel" de polvo pasa su umbral
const DUST = [];
{ const r = rng(21);
  for (let i = 0; i < 300; i++) {
    const rad = 0.008 + r() * 0.012;
    const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
    m.visible = false; scene.add(m);
    DUST.push({ m, x: -3.6 + r() * 7.4, y: 0.2 + r() * 2.25, z: -2.1 + r() * 3.4, th: r(), ph: r() * 6.28, sp: 0.5 + r() });
  }
}
const dustCol = new THREE.Color(0xffffff), fireA = new THREE.Color(0xff8a1f), fireB = new THREE.Color(0xffd23a), tmpC = new THREE.Color();
/** Cuánto polvo flota en el molino en el instante t (0..1). Cada eslabón suma. */
function dustLevel(t) {
  if (t < explT) return 0.85;                                  // cuadro 0: el molino lleno de polvo
  if (t < c[4]) return 0.22;
  if (t < c[5]) return lerp(0.22, 0.5, prog(t, finaT - 0.3, c[5]));
  if (t < c[6]) return lerp(0.5, 0.78, prog(t, aire6T - 0.2, maqT));
  if (t < c[15]) return lerp(0.78, 1, prog(t, c[6], c[7]));
  return 1;
}
// polvo que sube desde la piedra A
const RISE = Array.from({ length: 26 }, (_, i) => ({ m: ell(scene, 0xffffff, 0.022, 0.022, 0.022, 0, 0, 0, 0), ph: i / 26 }));
// chispas
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#ffb52a', 0.22));
const bigSpark = k.glyph('✦', '#ffe14a', 0.42);
// granitos en cadena (plano cercano)
const CHAIN = [[0.95, 1.22, 0.05], [0.55, 1.35, 0.15], [0.15, 1.25, 0.1], [-0.25, 1.4, 0.05], [-0.65, 1.28, 0.15]].map(([x, y, z]) => ({ m: ell(scene, 0xf6ead0, 0.05, 0.048, 0.048, x, y, z, 0.01), x, y, z }));
const chainFl = CHAIN.map(() => fireball(scene, 0, 0, 0, 0.45));
// bolas de fuego y humo del estallido adentro
const FIRE = Array.from({ length: 14 }, (_, i) => { const r = rng(40 + i); return { f: fireball(scene, -3.4 + r() * 7, 0.3 + r() * 1.8, -1.8 + r() * 2.2, 0.9 + r() * 0.8), t0: r() * 0.7, ph: r() * 6 }; });

const miller = makeToon({ shirt: 0x3b6fb6, hair: 0x6b4a2a, detail: ['apron', 'collar'], trim: 0xf7f1e2 }); scene.add(miller.root);
const boss = makeToon({ shirt: 0x9a2f3f, hair: 0x2b2118, mustache: true, hat: { type: 'bowler', color: 0x2b2118, band: 0x15171c }, detail: ['buttons', 'belt'] }); scene.add(boss.root);
const heldSack = sack(scene, 0, 0, 0, { s: 0.85 });
const bangM = k.glyph('!', '#ffd23a', 0.45), bangB = k.glyph('!', '#ffd23a', 0.45), qM = k.glyph('?', '#ffd23a', 0.4);
const coughP = k.puffs(5);

// =====================================================================================
// AFUERA (x = 40): el molino por fuera
// =====================================================================================
surface(scene, tex.cobble({ base: '#c9b99a', line: '#a8977a' }, 14, 10), 36, 24, EX, 0.001, 0, true);
hills(scene, EX, -12, [[-7, 4, 0x8fa87a], [2, 5, 0x7f9a6c], [9, 4, 0x8fa87a]]);
k.cloud(EX - 4, 7.8, -11, 1); k.cloud(EX + 3.5, 8.4, -11, 0.8);
k.birds([[EX, 6.8, 0], [EX, 7.4, 6]], -9);
function millFace(w, h, seed) {
  return (g, W, H) => { const r = rng(seed); g.fillStyle = '#b8674a'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#a45a40'; for (let i = 0; i < 160; i++) g.fillRect(r() * W, r() * H, 22, 7);
    const cols = Math.round(w / 0.6), rows = Math.round(h / 0.8), cw = W / cols, rh = H / rows;
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols; i++) { const x = i * cw + cw * 0.25, y = j * rh + rh * 0.25; g.fillStyle = r() < 0.4 ? '#ffd88a' : '#3c4660'; g.fillRect(x, y, cw * 0.5, rh * 0.55); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.strokeRect(x, y, cw * 0.5, rh * 0.55); }
    g.fillStyle = '#5a3a28'; g.fillRect(W * 0.4, H - rh * 0.85, W * 0.2, rh * 0.85); g.lineWidth = 10; g.strokeStyle = '#1e1428'; g.strokeRect(0, 0, W, H); };
}
const bigMill = new THREE.Group(); scene.add(bigMill);
picture(bigMill, 3.4, 5.2, EX, 2.6, -2.0, millFace(3.4, 5.2, 3), 384);
block(bigMill, 0x9a5a44, EX - 1.7, EX + 1.7, 0, 5.2, -2.02, -4.2, 0.02);
block(bigMill, 0x5d6772, EX - 1.85, EX + 1.85, 5.2, 5.45, -1.9, -4.3, 0.02);
for (const [x, w, h, s] of [[-4.2, 2.4, 3.6, 5], [4.3, 2.6, 3.2, 7]]) { picture(scene, w, h, EX + x, h / 2, -2.6, millFace(w, h, s), 320); block(scene, 0x9a5a44, EX + x - w / 2, EX + x + w / 2, 0, h, -2.62, -4.4, 0.02); block(scene, 0x5d6772, EX + x - w / 2 - 0.1, EX + x + w / 2 + 0.1, h, h + 0.2, -2.5, -4.5, 0.02); }
// ruinas (se ven al final)
const ruins = new THREE.Group(); ruins.visible = false; scene.add(ruins);
{ const r = rng(77); for (let i = 0; i < 7; i++) { const x0 = EX - 1.7 + i * 0.48, h = 0.4 + r() * 1.9; block(ruins, i % 2 ? 0xa45a40 : 0x8f4d38, x0, x0 + 0.44, 0, h, -2.0, -2.5, 0.018); }
  for (let i = 0; i < 5; i++) { const b = new THREE.Group(); b.position.set(EX - 1.4 + i * 0.7, 0.25, -1.2 + (i % 2) * 0.4); b.rotation.z = (r() - 0.5) * 1.4; ruins.add(b); block(b, 0x5f3b1f, -0.55, 0.55, -0.05, 0.05, 0.06, -0.06, 0.012); }
  for (let i = 0; i < 10; i++) ell(ruins, [0x8f4d38, 0x7a6a5a, 0xa45a40][i % 3], 0.18 + r() * 0.15, 0.1 + r() * 0.08, 0.15, EX - 2 + r() * 4, 0.08, -1.6 + r() * 1.2, 0.014); }
// humo: bolas grises que suben (afuera)
const SMOKE = Array.from({ length: 16 }, (_, i) => ({ m: ell(scene, [0x6f6a72, 0x857f86, 0x5d5862][i % 3], 0.32, 0.3, 0.3, 0, 0, 0, 0.02), ph: i / 16, dx: ((i * 37) % 11 - 5) * 0.14 }));
// estallido: bolas de fuego y pedazos de techo
const BURST = Array.from({ length: 12 }, (_, i) => { const r = rng(90 + i); return { f: fireball(scene, 0, 0, 0, 1.4 + r() * 1.0), x: EX - 1.5 + r() * 3, y: 1 + r() * 4.2, t0: r() * 0.35, ph: r() * 6 }; });
const ROOF = Array.from({ length: 5 }, (_, i) => { const b = new THREE.Group(); scene.add(b); block(b, 0x5d6772, -0.35, 0.35, -0.06, 0.06, 0.25, -0.25, 0.014); return { b, vx: (i - 2) * 0.9, vy: 4 + (i % 3) * 1.1, sp: 2 + i }; });
const waves = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
// poste con la distancia (la cifra va como objeto de la escena)
const post = new THREE.Group(); post.position.set(EX + 3.7, 0, 0.6); scene.add(post);
block(post, 0x7a4b2a, -0.05, 0.05, 0, 1.9, 0.05, -0.05, 0.014);
{ const s = k.sign('ST. PAUL 16 KM', 1.0, 0.26, { bg: '#f3e2bd', fg: '#1e1428' }); s.position.set(0, 1.72, 0.07); post.add(s); }
const neighbor = makeToon({ shirt: 0x4f8f6b, hair: 0x9a6a3a, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['collar'] }); scene.add(neighbor.root);
const bangN = k.glyph('!', '#ffd23a', 0.45);
// la prueba del costal
const testG = new THREE.Group(); scene.add(testG);
block(testG, 0x9a6638, EX - 0.15, EX + 0.45, 0, 0.5, 0.55, 0.05, 0.016);
const testSack = sack(testG, EX + 0.15, 0.5, 0.3, { s: 0.95 });
const candle = new THREE.Group(); scene.add(candle);
cyl(candle, 0xf7f1e2, 0.03, 0.2, 0, 0.1, 0, 0.008, 12);
const candleFl = flame(candle, 0, 0.2, 0, 0.32);
const smokeP = k.puffs(4);
// gente que corre hacia las ruinas
const town = [
  makeToon({ shirt: 0x6a8f3a, hair: 0x2b2118, hat: { type: 'fedora', color: 0x4a3222, band: 0x15171c }, detail: ['buttons'] }),
  makeToon({ shirt: 0xd9a441, hair: 0x9a6a3a, detail: ['apron'], trim: 0xf7f1e2 }),
  makeToon({ shirt: 0x5a6a8a, hair: 0x23262d, mustache: true, hat: { type: 'kepi', color: 0x2b2f3a }, detail: ['buttons', 'badge'] }),
];
town.forEach(p => scene.add(p.root));

// =====================================================================================
// FOGÓN (x = 80)
// =====================================================================================
surface(scene, tex.grass({}, 14, 10), 36, 24, FX, 0.001, 0, true);
hills(scene, FX, -10, [[-5, 4, 0x9ad17a], [3, 5, 0x86c56c]]);
k.cloud(FX - 3, 6.5, -10, 1); k.cloud(FX + 3.2, 7.4, -10, 0.8);
k.tree(FX - 3.2, -2.6, { pine: true, leaf: 0x3f8f5a }); k.tree(FX + 3.6, -3.2); k.tree(FX - 1.6, -4.2, { pine: true, leaf: 0x4a9a62 });
{ const r = rng(5); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; ell(scene, 0x8a8f99, 0.1, 0.07, 0.09, FX + 0.05 + Math.cos(a) * 0.95, 0.05, 0.05 + Math.sin(a) * 0.5, 0.012); } }
const log = new THREE.Group(); log.position.set(FX - 0.42, 0.17, 0.05); scene.add(log);
{ const l = cyl(log, 0x8a5a33, 0.16, 0.8, 0, 0, 0, 0.018, 18); l.rotation.z = PI / 2; const e = new THREE.Mesh(new THREE.CircleGeometry(0.15, 18), basic(0xe0b07a)); e.position.x = 0.401; e.rotation.y = PI / 2; log.add(e); const e2 = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.075, 18), basic(0xb07a44)); e2.position.x = 0.403; e2.rotation.y = PI / 2; log.add(e2); }
const dustPile = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.2, 20), flat(0xe9c98f)), 0.014); dustPile.position.set(FX + 0.5, 0.1, 0.1); scene.add(dustPile);
const logFl = flame(scene, FX - 0.2, 0.3, 0.1, 0.35), pileFl = flame(scene, FX + 0.5, 0.15, 0.12, 1.9);
const match = new THREE.Group(); scene.add(match);
cyl(match, 0xe0b07a, 0.012, 0.32, 0, 0, 0, 0.006, 8); ell(match, 0xc8443a, 0.022, 0.03, 0.022, 0, 0.17, 0, 0.006);
const matchFl = flame(match, 0, 0.18, 0, 0.18);
const pileSparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#ffd23a', 0.2));
// el cubo que se parte
const CUX = FX + 2.1;
block(scene, 0x8a5a33, CUX - 0.3, CUX + 0.3, 0, 0.62, 0.3, -0.3, 0.018);
cyl(scene, 0xe0b07a, 0.3, 0.02, CUX, 0.63, 0, 0.012, 20);
const CUBES = [];
for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let l = 0; l < 4; l++) {
  const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), flat(0xc9925a)), 0.008); scene.add(m);
  const g = V((i - 1.5) * 0.11, (j - 1.5) * 0.11, (l - 1.5) * 0.11), cl = V(Math.sign(i - 1.5), Math.sign(j - 1.5), Math.sign(l - 1.5));
  CUBES.push({ m, g, cl, ph: (i * 7 + j * 3 + l) % 6 });
}
const cubeO2 = Array.from({ length: 6 }, () => k.glyph('O2', '#bff4ff', 0.12));

// =====================================================================================
// MOLINO NUEVO (x = 120): ventilación y colector de polvo
// =====================================================================================
surface(scene, tex.tiles({ base: '#e8dcc0', line: '#c9b99a', n: 4 }, 14, 10), 30, 20, NX, 0.001, 0, true);
surface(scene, tex.bricks({ base: '#d9c7a3', mortar: '#b9a585', rows: 10, cols: 5 }, 10, 3), 30, 9, NX, 4.5, -2.5);
windowPic(scene, 1.0, 1.4, NX - 3.0, 2.4, -2.48, { sky: '#9fd0ea', curtain: '#3f6ea8' });
const MN = millstone(NX - 0.4, -1.0);
// campana sobre la piedra, caño que sube y va al ventilador, y el ciclón
const hood = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.62, 0.36, 20, 1, true), flat(0x9aa3ad, { side: THREE.DoubleSide })), 0.016); hood.position.set(NX - 0.4, 2.05, -1.0); scene.add(hood);
const pipe1 = cyl(scene, 0x9aa3ad, 0.15, 0.8, NX - 0.4, 2.62, -1.0, 0.016, 16);
const pipe2 = cyl(scene, 0x9aa3ad, 0.15, 2.3, NX + 0.75, 3.02, -1.0, 0.016, 16); pipe2.rotation.z = PI / 2;
ell(scene, 0x9aa3ad, 0.16, 0.16, 0.16, NX - 0.4, 3.02, -1.0, 0.016);
const fanBox = new THREE.Group(); fanBox.position.set(NX + 2.1, 3.02, -0.95); scene.add(fanBox);
cyl(fanBox, 0x5d6772, 0.42, 0.18, 0, 0, 0, 0.018, 24).rotation.x = PI / 2;
const fanBlades = new THREE.Group(); fanBlades.position.z = 0.1; fanBox.add(fanBlades);
for (let i = 0; i < 4; i++) { const b = k.poly(fanBlades, [[0, 0], [0.1, 0.34], [-0.1, 0.34]], 0xd9a441, 0.02); b.rotation.z = i * PI / 2; }
{ const hub = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), INK); hub.position.z = 0.115; fanBox.add(hub); }
const cyclone = new THREE.Group(); cyclone.position.set(NX + 3.2, 0, -1.2); scene.add(cyclone);
cyl(cyclone, 0xb9bec8, 0.42, 0.9, 0, 2.6, 0, 0.018, 22); cyl(cyclone, 0xb9bec8, 0.42, 1.0, 0, 1.65, 0, 0.018, 22, 0.08).rotation.x = PI;
for (const sx of [-0.38, 0.38]) block(cyclone, 0x5d6772, sx - 0.04, sx + 0.04, 0, 2.2, 0.04, -0.04, 0.012);
cyl(scene, 0x9aa3ad, 0.12, 0.65, NX + 2.75, 3.02, -1.1, 0.014, 14).rotation.z = PI / 2;
const binS = sack(scene, NX + 3.2, 0, -0.6, { label: false, s: 0.8 });
const FLOW = Array.from({ length: 34 }, (_, i) => ({ m: ell(scene, 0xffffff, 0.022, 0.022, 0.022, 0, 0, 0, 0), ph: i / 34, dx: ((i * 13) % 9 - 4) * 0.12, dz: ((i * 7) % 5 - 2) * 0.12 }));
const miller2 = makeToon({ shirt: 0x3b6fb6, hair: 0x6b4a2a, detail: ['apron', 'collar'], trim: 0xf7f1e2 }); scene.add(miller2.root);
const boss2 = makeToon({ shirt: 0x9a2f3f, hair: 0x2b2118, mustache: true, hat: { type: 'bowler', color: 0x2b2118, band: 0x15171c }, detail: ['buttons', 'belt'] }); scene.add(boss2.root);
const okM = k.glyph('✓', '#59c36a', 0.45);

// =====================================================================================
// REFINERÍA (x = 160), 2008
// =====================================================================================
surface(scene, tex.cobble({ base: '#b8b2a6', line: '#8f897c' }, 14, 10), 36, 24, RX, 0.001, 0, true);
hills(scene, RX, -12, [[-6, 4, 0x7f9a6c], [4, 4.6, 0x8fa87a]]);
block(scene, 0xd9c7a3, RX - 3.2, RX - 0.9, 0, 2.8, -1.6, -3.4, 0.02); block(scene, 0x8f4d38, RX - 3.3, RX - 0.8, 2.8, 3.0, -1.5, -3.5, 0.02);
for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) picture(scene, 0.38, 0.5, RX - 2.75 + i * 0.75, 0.85 + j * 1.0, -1.59, (g, W, H) => { g.fillStyle = '#ffd88a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); });
{ const s = k.sign('AZÚCAR', 1.3, 0.38, { bg: '#f7f1e2', fg: '#c8443a' }); s.position.set(RX - 2.05, 2.35, -1.58); scene.add(s); }
for (const [x, h] of [[0.2, 3.4], [1.35, 3.8], [2.5, 3.2]]) { cyl(scene, 0xcfd3d8, 0.5, h, RX + x, h / 2, -2.4, 0.02, 24); const cap = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.45, 24), flat(0x9aa3ad)), 0.02); cap.position.set(RX + x, h + 0.22, -2.4); scene.add(cap); }
block(scene, 0x5d6772, RX - 0.9, RX + 2.5, 2.4, 2.55, -2.3, -2.5, 0.014);
const SUGAR = Array.from({ length: 60 }, (_, i) => { const r = rng(300 + i); return { m: ell(scene, 0xffffff, 0.03, 0.03, 0.03, RX - 3 + r() * 5.8, 0.3 + r() * 2.6, -1.2 + r() * 1.8, 0), th: r(), ph: r() * 6 }; });
const RFIRE = Array.from({ length: 10 }, (_, i) => { const r = rng(500 + i); return { f: fireball(scene, RX - 0.7 + r() * 3.2, 0.5 + r() * 2.2, -1.4 + r() * 1.2, 1.2 + r() * 1.0), t0: r() * 0.5, ph: r() * 6 }; });
const RSMOKE = Array.from({ length: 10 }, (_, i) => ({ m: ell(scene, [0x6f6a72, 0x857f86][i % 2], 0.34, 0.32, 0.32, 0, 0, 0, 0.02), ph: i / 10, x: RX - 2.5 + (i % 5) * 1.2 }));

// =====================================================================================
// posar todo
// =====================================================================================
const T = { a: v3(), b: v3(), h: v3(), hb: v3(), hn: v3() };
const inMill = t => t < explT || (t >= c[1] && t < c[3]) || (t >= c[4] && t < c[10]) || t >= c[15];
const firing = t => t >= LIT && t < c[10];
/** Dónde va el frente del fuego en el polvo (de la piedra A hacia la izquierda). */
const frontX = t => t < LIT ? 9 : lerp(1.4, -4.2, Math.pow(lin(t, LIT, impV + 0.2), 1.6));

function poseMill(t) {
  const on = inMill(t);
  const lvl = on ? dustLevel(t) : 0, fx = frontX(t), boom = firing(t) ? prog(t, impV - 0.1, impV + 0.5) : 0;
  DUST.forEach((d, i) => {
    d.m.visible = on && lvl > d.th; if (!d.m.visible) return;
    d.m.position.set(d.x + 0.12 * Math.sin(t * 0.4 * d.sp + d.ph), d.y + 0.1 * Math.sin(t * 0.55 * d.sp + d.ph * 2), d.z + 0.06 * Math.sin(t * 0.3 + d.ph));
    const lit = firing(t) && (d.x > fx || boom > 0);
    if (lit) { tmpC.copy(fireA).lerp(fireB, 0.5 + 0.5 * Math.sin(t * 19 + d.ph * 3)); d.m.material.color.copy(tmpC); d.m.scale.setScalar(1.7 + 0.4 * Math.sin(t * 15 + d.ph)); }
    else { d.m.material.color.copy(dustCol); d.m.scale.setScalar(1); }
  });
  const tint = firing(t) ? 0.55 * prog(t, impV - 0.1, impV + 0.6) + 0.15 * prog(t, LIT, impV) : 0;
  wallMats.forEach(m => m.color.set(0xefdfbf).lerp(new THREE.Color(0xff9a50), tint));
  // piedras girando (en seco, temblando, en el eslabón 8)
  const dry = win(t, secoT - 0.3, c[8] + 0.6, 0.2), shake = win(t, rozT - 0.1, chispaT + 0.6, 0.1);
  [MA, MB, MC].forEach((M, i) => { M.runner.rotation.y = t * (2.2 + i * 0.3); M.runner.position.x = i ? 0 : 0.015 * Math.sin(t * 40) * shake; M.runner.position.y = 0.86 + (i ? 0 : 0.01 * Math.sin(t * 33) * shake); });
  MA.grain.visible = dry < 0.5; MA.grain.position.y = 1.5 - 0.15 * dry;
  pulleys.forEach((p, i) => { p.rotation.x = t * 3 * (i % 2 ? 1 : -1); });
  // polvo que sube de la piedra A
  const riseK = on ? (t < explT ? 1 : t < c[4] ? 0.4 : 1) : 0;
  RISE.forEach((r, i) => { const u = (t * 0.45 + r.ph) % 1; r.m.visible = riseK > 0 && (i / 26) < riseK; if (!r.m.visible) return;
    const a = r.ph * 6.28 * 3; r.m.position.set(MA.x + Math.cos(a) * (0.5 + 0.6 * u), 0.95 + 1.6 * u, MA.z + Math.sin(a) * (0.35 + 0.4 * u)); r.m.scale.setScalar(0.022 * (1 + 1.2 * u));
    const lit = firing(t) && MA.x > fx; r.m.material.color.copy(lit ? fireA : dustCol); });
  // chispas de las piedras: cuadro 0 y "se rozaron"
  const sp0 = t < explT ? 1 : 0, sp1 = win(t, rozT, LIT + 0.3, 0.15);
  sparks.forEach((m, i) => { const kk = Math.max(sp0, sp1), u = ((t * 2.2 + i / 6) % 1); k.glyphAt(m, T.a.set(MA.x - 0.35, 0.9, MA.z + 0.5), -0.1 - 0.45 * u * (0.5 + 0.5 * Math.cos(i * 1.7)), 0.05 + 0.45 * u * (0.6 + 0.4 * Math.sin(i * 2.3)), kk * (1 - u) * 1.2, t * 3 + i); });
  const bs = popIn(t, chispaT - 0.05, LIT + 0.4); const bu = lin(t, chispaT, LIT);
  k.glyphAt(bigSpark, T.a.set(lerp(MA.x - 0.35, CHAIN[0].x, bu), lerp(0.95, CHAIN[0].y, bu) + 0.25 * Math.sin(PI * bu), lerp(MA.z + 0.5, CHAIN[0].z, bu)), 0, 0, bs, t * 4);
  // granitos en cadena
  const chainOn = on && t >= c[7] && t < c[9] + 0.6;
  const litAt = [LIT, ladoT - 0.15, ladoT + 0.25, otroT - 0.1, otroT + 0.2];
  CHAIN.forEach((g, i) => { g.m.visible = chainOn; g.m.position.set(g.x + 0.02 * Math.sin(t * 1.3 + i), g.y + 0.03 * Math.sin(t * 1.1 + i * 2), g.z);
    g.m.material.color.set(t > litAt[i] ? 0xff9a3a : 0xf6ead0); flameAt(chainFl[i], t, chainOn ? popIn(t, litAt[i], c[9] + 0.6) : 0, i); chainFl[i].position.set(g.x, g.y + 0.02, g.z + 0.05); });
  // estallido adentro
  FIRE.forEach((F, i) => { flameAt(F.f, t, on && firing(t) ? popIn(t, impV + F.t0 * 0.6, c[10] + 1) * (0.8 + 0.2 * Math.sin(t * 7 + F.ph)) : 0, F.ph) });
  // lupa con un granito y su oxígeno
  const lp = on ? popIn(t, c[6] - 0.1, c[7] + 0.05) : 0; lupa.visible = bigGrain.visible = lp > 0.01;
  const LP = T.b.set(0.76 + 0.02 * Math.sin(t * 2), 1.36 + 0.02 * Math.sin(t * 2.6), 0.5);
  lupa.position.copy(LP); lupa.scale.setScalar(Math.max(lp, 0.001)); lupa.rotation.z = 0.05 * Math.sin(t * 1.7);
  bigGrain.position.set(LP.x, LP.y, LP.z + 0.06); bigGrain.scale.set(0.075 * Math.max(lp, 0.001), 0.07 * Math.max(lp, 0.001), 0.07 * Math.max(lp, 0.001)); bigGrain.rotation.y = t;
  o2.forEach((m, i) => { const a = t * 1.2 + i * PI * 2 / 5; k.glyphAt(m, LP, Math.cos(a) * 0.17, Math.sin(a) * 0.15, lp * popIn(t, rodT - 0.2, c[7] + 0.05), 0); });
  // personajes
  miller.root.visible = boss.root.visible = heldSack.visible = bread.visible = false; barrel.visible = true;
  k.glyphAt(xBarrel, T.a.set(-3.3, 0.45, 0.6), 0, 0, on ? popIn(t, polT, c[2]) : 0, 0.1 * Math.sin(t * 6));
  coughP(t, flotaT, -0.15, 0.4, 1, 1.35); coughP(t, maqT, -0.15, 0.4, 1, 1.35);
  if (!on) return;
  poseMiller(t); poseBoss(t);
}

/** Correr de (x0,z0) a (x1,z1) de frente a la cámara (cara a 3/4), sin patinar. */
function runTo(t, t0, t1, x0, z0, x1, z1, stride = 0.7) {
  const u = lin(t, t0, t1), x = lerp(x0, x1, u), z = lerp(z0, z1, u), d = Math.hypot(x - x0, z - z0);
  return { x, z, phase: d / (2 * stride), walk: win(t, t0 - 0.02, t1 + 0.14, 0.12), stride, face: Math.atan2(x1 - x0, z1 - z0) * 0.8, lean: 0.25, look: V(x, 1.4, 6) };
}
function poseMiller(t) {
  let p = null; heldSack.visible = false;
  if (t < explT || t >= c[15]) {                                   // cuadro 0 y remate: con el costal, mirando el polvo
    const x = t < explT ? -0.05 : -0.2, S = T.a.set(x + 0.05, 0.95, 0.38);
    heldSack.visible = true; heldSack.position.set(S.x, S.y - 0.3, S.z); heldSack.rotation.z = 0.06 * Math.sin(t * 3);
    p = { x, face: 0.35, squash: breathe(t), look: t < explT ? V(MA.x + 0.4, 1.0, 1.5) : V(0.5, 1.7, 2.5), handL: V(S.x - 0.21, S.y, S.z + 0.05), wL: 1, handR: V(S.x + 0.21, S.y, S.z + 0.05), wR: 1,
      ...moodAt(t, t < explT ? [[0, 'surprised']] : [[0, 'worried'], [polv16T, 'surprised']]), y: t >= c[15] ? hop(t, polv16T, 0.1) : hop(t, 0.15, 0.08) };
  } else if (t < c[3]) {                                           // barril y costales; burla
    if (t < c[2]) p = { ...(t < harT - 0.3 ? go(t, c[1], harT - 0.3, -0.3, -0.85) : { x: -0.85, face: -0.6 }), handL: V(-1.25, 1.0, -0.2), wL: prog(t, harT - 0.2, harT + 0.2), mood: 'happy' };
    else p = { x: -0.3, face: 0.55, squash: breathe(t), look: V(0.6, 1.45, 2), ...moodAt(t, [[0, 'neutral'], [har3T, 'worried']]), tilt: 0.12 * win(t, panT - 0.4, c[3], 0.2) };
  } else if (t < c[5]) {                                           // carga la tolva
    const up = win(t, c[4] + 0.1, finaT + 0.2, 0.25);
    p = { x: 0.62, face: -0.25, squash: breathe(t), look: t < finaT - 0.2 ? V(MA.x, 1.5, -0.8) : V(MA.x, 2.4, 0.5), handR: V(0.92, 1.35 + 0.05 * Math.sin(t * 5), -0.25), wR: up, ...moodAt(t, [[0, 'effort'], [finaT, 'surprised']]) };
  } else if (t < c[6]) {                                           // tose entre el polvo
    const fan = win(t, aire6T, c[6], 0.2);
    p = { x: -0.3, face: 0.25, squash: breathe(t) * (1 - 0.04 * Math.abs(Math.sin(t * 9)) * fan), lean: 0.1 * fan, look: V(0.4, 1.8, 2), handR: V(-0.05 + 0.12 * Math.sin(t * 10), 1.45, 0.35), wR: fan, ...moodAt(t, [[0, 'surprised'], [aire6T + 0.3, 'effort']]) };
  } else if (t < c[7]) {                                           // la lupa
    p = { x: -0.05, face: 0.45, squash: breathe(t), look: T.b.clone(), handR: V(0.92, 1.08, 0.5), wR: 1, ...moodAt(t, [[0, 'neutral'], [granT, 'surprised']]) };
  } else if (t < c[9]) {                                           // ve la chispa y retrocede
    const x = lerp(-0.5, -1.2, prog(t, chispaT, chispaT + 0.6));
    p = { x, face: 0.5, squash: breathe(t) * settle(t, chispaT + 0.6), look: t < LIT ? V(MA.x + 0.4, 1.0, 0) : V(0.2, 1.3, 1), y: hop(t, chispaT, 0.14), ...moodAt(t, [[0, 'neutral'], [chispaT, 'surprised'], [ladoT, 'worried']]) };
  } else {                                                         // sale corriendo
    p = { ...runTo(t, c[9] + 0.05, c[10], -1.2, 0, -0.45, 2.2), mood: 'worried' };
  }
  if (p.handL === undefined && !p.walk) { p.handL = talk(t, p.x, p.z || 0, -1, 1); p.wL = 0.5; }
  miller.root.visible = true; miller.pose(alive({ blink: blinkAt(t, 0.3), ...p }, t, 0.5)); miller.head.getWorldPosition(T.h);
  k.glyphAt(bangM, T.h, 0.42, 0.25, t < explT ? 1 : popIn(t, chispaT, LIT + 0.6) + popIn(t, polv16T - 0.1, END + 1), 0.1 * Math.sin(t * 7));
  k.glyphAt(qM, T.h, 0.42, 0.25, popIn(t, har3T, c[3]), 0.12 * Math.sin(t * 6));
}

function poseBoss(t) {
  const vis = (t >= c[2] && t < c[3]) || (t >= c[5] && t < c[6]) || (t >= c[8] && t < c[10]) || t >= c[15];
  if (!vis) return;
  let p;
  if (t < c[3]) {                                                  // se ríe con el pan en la mano
    const laugh = win(t, rieT - 0.1, c[3], 0.2), B = T.a.set(0.85, 1.18 + 0.05 * Math.sin(t * 8) * laugh, 0.45);
    bread.visible = true; bread.position.copy(B); bread.rotation.z = 0.2 * Math.sin(t * 4);
    p = { x: 0.5, face: -0.45, y: hop(t, panT - 0.1, 0.12), squash: breathe(t) * (1 + 0.03 * Math.sin(t * 16) * laugh), lean: -0.12 * laugh, look: V(0.4, 1.4, 4),
      handR: B.clone().add(V(-0.03, -0.05, 0)), wR: 1, ...moodAt(t, [[0, 'neutral'], [rieT, 'happy']]) };
  } else if (t < c[6]) {                                           // pasea tranquilo entre el polvo
    p = { ...go(t, c[5], c[6], -2.2, -1.35, 0.4), mood: 'happy' };
    if (t > c[6] - 0.6) p.look = V(-0.3, 1.4, 2);
  } else if (t < c[10] && t >= c[8]) {                             // ve el fuego y corre
    p = t < c[9] + 0.15 ? { x: -2.2, face: 0.5, squash: breathe(t), look: V(0.5, 1.3, 1), y: hop(t, ladoT, 0.14), ...moodAt(t, [[0, 'neutral'], [ladoT, 'surprised']]) }
      : { ...runTo(t, c[9] + 0.15, c[10], -2.2, 0, -1.25, 1.6), mood: 'worried' };
  } else {                                                         // remate: retrocede con el pan, mirando el polvo
    const B = T.a.set(1.1, 1.12, 0.45); bread.visible = true; bread.position.copy(B); bread.rotation.z = 0.1;
    const x = lerp(0.62, 0.82, prog(t, aire16T, aire16T + 0.5));
    B.x = x + 0.3; bread.position.copy(B);
    p = { x, face: -0.4, squash: breathe(t) * settle(t, aire16T + 0.5), look: V(0, 1.9, 1.5), handR: B.clone().add(V(-0.03, -0.05, 0)), wR: 1, y: hop(t, aire16T, 0.12), ...moodAt(t, [[0, 'neutral'], [aire16T, 'surprised'], [polv16T, 'worried']]) };
  }
  if (p.handL === undefined && !p.walk) { p.handL = talk(t, p.x, p.z || 0, -1, 2); p.wL = 0.6; }
  boss.root.visible = true; boss.pose(alive({ blink: blinkAt(t, 1.1), ...p }, t, 2)); boss.head.getWorldPosition(T.hb);
  k.glyphAt(bangB, T.hb, -0.42, 0.25, popIn(t, ladoT, c[9] + 0.2) + popIn(t, polv16T - 0.1, END + 1), 0.1 * Math.sin(t * 7));
}

function poseOutside(t) {
  const blast = t >= explT - 0.1 && t < c[1];
  const ruin = t >= c[12] - 0.1 && t < c[13];
  bigMill.visible = !ruin; ruins.visible = ruin;
  // estallido del gancho
  BURST.forEach((B, i) => { const kk = blast ? popIn(t, BOOM1 + B.t0, c[1] + 0.5) * (0.85 + 0.15 * Math.sin(t * 8 + B.ph)) : 0; flameAt(B.f, t, kk, B.ph); B.f.position.set(B.x, B.y + 0.3 * lin(t, BOOM1, c[1]), -1.6); });
  ROOF.forEach((R, i) => { const u = t - BOOM1; R.b.visible = blast && u > 0; if (!R.b.visible) return; R.b.position.set(EX - 1 + i * 0.5 + R.vx * u, 5.3 + R.vy * u - 4.9 * u * u * 0.6, -2.5); R.b.rotation.set(u * R.sp, 0, u * R.sp * 0.7); });
  waves.forEach((m, i) => { const u = (t - BOOM1 - i * 0.25) / 1.4; m.visible = blast && u > 0 && u < 1; if (!m.visible) return; m.position.set(EX, 3, -1.5); m.scale.setScalar(0.6 + 3.4 * u); m.material.opacity = 0.7 * (1 - u); });
  // humo: en el estallido y en las ruinas
  const sm = blast ? prog(t, BOOM1, BOOM1 + 0.6) : ruin ? 1 : (t >= c[14] - 0.1 && false ? 1 : 0);
  SMOKE.forEach((s, i) => { s.m.visible = sm > 0.01; if (!s.m.visible) return; const u = (t * 0.22 + s.ph) % 1; s.m.position.set(EX + s.dx + 0.5 * Math.sin(u * 4 + i), (ruin ? 0.6 : 3.5) + (ruin ? 2.6 : 4.5) * u, -2.3 + (i % 3) * 0.2); s.m.scale.set(0.32 * (0.6 + 1.4 * u) * sm, 0.3 * (0.6 + 1.4 * u) * sm, 0.3 * (0.6 + 1.4 * u) * sm); });
  // vecino que escucha junto al poste
  const nOn = t < c[1] + 0.1;
  neighbor.root.visible = nOn;
  if (nOn) {
    const heard = prog(t, dieT - 0.3, dieT + 0.1);
    neighbor.pose(alive({ x: EX + 2.75, face: 0.35, squash: breathe(t) * settle(t, dieT + 0.2), y: hop(t, dieT, 0.14), blink: blinkAt(t, 0.7), look: V(EX + 3.6, 1.6, 4),
      handR: V(EX + 3.07, 1.42, 0.1), wR: heard, ...moodAt(t, [[0, 'neutral'], [BOOM1 + 0.2, 'surprised']]) }, t, 3));
    neighbor.head.getWorldPosition(T.hn); k.glyphAt(bangN, T.hn, -0.42, 0.25, popIn(t, BOOM1 + 0.3, c[1] + 0.2), 0.1 * Math.sin(t * 7));
  } else bangN.visible = false;
  // prueba del costal (capataz bordó, molinero azul)
  const test = t >= c[3] - 0.1 && t < c[4] + 0.1;
  candle.visible = test; testG.visible = test;
  if (test) {
    const reach = prog(t, costT - 0.2, costT + 0.3) * (1 - prog(t, prenT + 0.2, prenT + 0.6));
    const C = T.a.set(lerp(EX - 0.12, EX - 0.02, reach), lerp(0.98, 0.66, reach), 0.48); candle.position.copy(C);
    flameAt(candleFl, t, 1, 1);
    smokeP(t, quietoT, EX + 0.02, 0.5, 1, 0.85); smokeP(t, quietoT + 0.9, EX + 0.02, 0.5, 1, 0.85);
    boss.root.visible = true;
    boss.pose(alive({ x: EX - 0.42, face: 0.55, squash: breathe(t) * settle(t, prenT + 0.3), y: hop(t, prenT, 0.12), blink: blinkAt(t, 1.1), look: t < prenT ? V(EX + 0.1, 0.8, 0.3) : V(EX - 0.5, 1.4, 4),
      handR: C.clone().add(V(-0.04, -0.06, 0)), wR: 1, handL: t > prenT ? V(EX - 0.72, 1.75, 0.2) : talk(t, EX - 0.42, 0, -1, 2), wL: t > prenT ? prog(t, prenT, prenT + 0.3) : 0.6,
      ...moodAt(t, [[0, 'sly'], [prenT, 'happy']]) }, t, 2));
    miller.root.visible = true;
    miller.pose(alive({ x: EX + 0.72, face: -0.5, squash: breathe(t), blink: blinkAt(t, 0.3), look: t < prenT ? V(EX + 0.1, 0.8, 0.3) : V(EX - 0.7, 1.4, 0.5),
      handL: talk(t, EX + 0.72, 0, -1, 1), wL: 0.4, ...moodAt(t, [[0, 'neutral'], [quietoT + 0.5, 'surprised']]) }, t, 0.5));
  } else candleFl.visible = false;
  // gente que corre a las ruinas
  town.forEach((p, i) => {
    p.root.visible = ruin; if (!ruin) return;
    const x0 = [EX - 3.2, EX + 3.4, EX - 2.4][i], x1 = [EX - 1.15, EX + 1.15, EX - 0.0][i], z = [0.6, 0.5, 1.2][i], t0 = c[12] + 0.1 * i, t1 = c[12] + 1.4 + 0.2 * i;
    const g = go(t, t0, t1, x0, x1, 0.72);
    p.pose(alive({ ...g, z, ...(t > t1 + 0.1 ? { face: i === 2 ? 0.15 : (x1 < EX ? 2.6 : -2.6), look: V(EX + (i - 1) * 0.5, 2.2, -2) } : {}), blink: blinkAt(t, i), mood: t > murT ? 'worried' : 'surprised' }, t, 4 + i));
  });
}

function poseFogon(t) {
  const on = t >= c[10] - 0.1 && t < c[12] + 0.1;
  // fósforo: primero al tronco, después al aserrín
  const toPile = prog(t, aserT - 0.5, aserT - 0.1);
  const M = T.a.set(lerp(FX - 0.25, FX + 0.35, toPile), 0.45 + 0.03 * Math.sin(t * 3), 0.05); match.position.copy(M); match.rotation.z = lerp(0.9, -0.9, toPile);
  match.visible = on && t < c[11];
  flameAt(matchFl, t, match.visible ? 1 : 0, 2);
  flameAt(logFl, t, on ? 0.25 * prog(t, tronT, tardaT + 0.6) + 0.15 * prog(t, tardaT + 0.6, c[12]) : 0, 3);
  const burst = on ? back(lin(t, aserT + 0.15, aserT + 0.45)) : 0; flameAt(pileFl, t, burst, 4);
  dustPile.scale.setScalar(1 - 0.5 * prog(t, aserT + 0.2, instT + 0.6));
  pileSparks.forEach((m, i) => { const u = ((t * 1.8 + i / 4) % 1); k.glyphAt(m, T.b.set(FX + 0.5, 0.4, 0.3), (i - 1.5) * 0.18 * (0.5 + u), 0.2 + 0.7 * u, on ? popIn(t, aserT + 0.15, c[11] + 0.3) * (1 - u) : 0, t * 3 + i); });
  // cubo que se parte
  const s1 = prog(t, finoT - 0.2, finoT + 0.3), s2 = prog(t, supT - 0.2, supT + 0.5), hot = prog(t, ardeT - 0.2, ardeT + 0.2);
  CUBES.forEach((q, i) => { q.m.visible = on; if (!on) return;
    const p = q.m.position.set(CUX, 1.0 + 0.04 * Math.sin(t * 2), 0.0).add(T.b.copy(q.cl).multiplyScalar(0.12 * s1)).add(T.h.copy(q.g).multiplyScalar(0.9 * s2));
    p.y += 0.05 * s2 * Math.sin(t * 2.5 + q.ph); q.m.rotation.set(s2 * (t + q.ph) * 0.8, s2 * (t * 1.3 + q.ph), 0);
    q.m.material.color.set(0xc9925a).lerp(tmpC.set(q.ph % 2 ? 0xff8a1f : 0xffc23a), hot * (0.7 + 0.3 * Math.sin(t * 15 + q.ph))); });
  cubeO2.forEach((m, i) => { const a = t * 0.9 + i * PI / 3; k.glyphAt(m, T.b.set(CUX, 1.02, 0.2), Math.cos(a) * 0.3, Math.sin(a) * 0.24, on ? popIn(t, aire12T - 0.15, c[12] + 0.2) : 0, 0); });
  if (!on) return;
  const kneel = t < c[11] + 0.2;
  const x = kneel ? FX + 0.05 : CUX - 0.62;
  miller.root.visible = true;
  miller.pose(alive({ x, z: kneel ? -0.6 : 0.15, face: kneel ? 0 : 0.55, crouch: kneel ? 0.7 : 0, squash: breathe(t) * settle(t, aserT + 0.3, 0.14), y: kneel ? 0 : 0, blink: blinkAt(t, 0.3),
    look: kneel ? (t < aserT - 0.4 ? V(FX - 0.3, 0.3, 0.3) : V(FX + 0.5, 0.6, 0.3)) : V(CUX, 1.0, 0.2),
    handR: kneel ? M.clone().add(V(0, -0.1, -0.05)) : talk(t, x, 0.15, 1, 1), wR: kneel ? 1 : 0.6, handL: kneel ? V(x - 0.3, 0.75, -0.3) : talk(t, x, 0.15, -1, 1), wL: 0.4,
    ...moodAt(t, kneel ? [[0, 'neutral'], [tardaT, 'worried'], [aserT + 0.2, 'surprised']] : [[0, 'neutral'], [supT, 'surprised'], [ardeT + 0.2, 'happy']]) }, t, 0.5));
  miller.head.getWorldPosition(T.h);
  k.glyphAt(bangM, T.h, -0.42, 0.25, popIn(t, aserT + 0.2, c[11]), 0.1 * Math.sin(t * 7));
}

function poseNewMill(t) {
  const on = t >= c[13] - 0.1 && t < c[14] + 0.1;
  MN.runner.rotation.y = t * 2.4; fanBlades.rotation.z = -t * 9;
  const suck = on ? prog(t, c[13], ventT + 0.3) : 0;
  FLOW.forEach((f, i) => { f.m.visible = on && suck > 0.05; if (!f.m.visible) return; const u = (t * 0.35 + f.ph) % 1;
    let p;
    if (u < 0.45) { const v = u / 0.45; p = T.a.set(MN.x + f.dx * (1 - v), 1.0 + 1.0 * v, MN.z + 0.4 + f.dz * (1 - v) - 0.4 * v); }
    else if (u < 0.6) { const v = (u - 0.45) / 0.15; p = T.a.set(MN.x, 2.0 + 1.0 * v, MN.z); }
    else { const v = (u - 0.6) / 0.4; p = T.a.set(lerp(MN.x, NX + 3.2, v), 3.02, MN.z + 0.18); }
    f.m.position.copy(p); f.m.scale.setScalar(u < 0.45 ? 0.022 : 0.018); });
  miller2.root.visible = boss2.root.visible = on; if (!on) { okM.visible = false; return; }
  miller2.pose(alive({ x: NX - 1.35, face: 0.4, squash: breathe(t), y: hop(t, chupT, 0.12), blink: blinkAt(t, 0.3), look: t < aparT ? V(MN.x, 2.2, -1) : V(NX + 2.1, 3.0, -0.5),
    handR: V(NX - 1.0, 1.75, 0.3), wR: popIn(t, chupT, END + 2), ...moodAt(t, [[0, 'neutral'], [ventT, 'happy']]) }, t, 0.5));
  boss2.pose(alive({ x: NX + 0.85, face: -0.45, squash: breathe(t), blink: blinkAt(t, 1.1), look: V(MN.x, 2.0, -1), lean: 0.06 * Math.sin(t * 6) * win(t, aparT, c[14], 0.2), ...moodAt(t, [[0, 'neutral'], [aparT, 'happy']]) }, t, 2));
  miller2.head.getWorldPosition(T.h); k.glyphAt(okM, T.h, 0.42, 0.25, popIn(t, chupT + 0.1, c[14] + 0.2), 0.1 * Math.sin(t * 5));
}

function poseRefinery(t) {
  const on = t >= c[14] - 0.1 && t < c[15] + 0.1;
  const cloudK = on ? prog(t, nubeT - 0.3, nubeT + 0.6) : 0, fire = on ? prog(t, volarT - 0.1, volarT + 0.3) : 0;
  SUGAR.forEach(s => { s.m.visible = on && cloudK > s.th; if (!s.m.visible) return; s.m.position.y += 0; s.m.material.color.copy(fire > 0.3 ? tmpC.copy(fireA).lerp(fireB, 0.5 + 0.5 * Math.sin(t * 17 + s.ph)) : dustCol); s.m.rotation.y = t; s.m.scale.setScalar(0.03 * (1 + 0.8 * fire)); s.m.position.x += 0.002 * Math.sin(t + s.ph); });
  RFIRE.forEach(F => flameAt(F.f, t, fire > 0 ? popIn(t, volarT + F.t0 * 0.5, END + 2) * (0.8 + 0.2 * Math.sin(t * 7 + F.ph)) : 0, F.ph));
  RSMOKE.forEach((s, i) => { s.m.visible = fire > 0.05; if (!s.m.visible) return; const u = (t * 0.25 + s.ph) % 1; s.m.position.set(s.x + 0.4 * Math.sin(u * 4 + i), 1.6 + 1.3 * u, -2.0); s.m.scale.setScalar(0.28 * (0.6 + 1.0 * u) * fire); });
}

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [0.2, 1.28, 4.7], look: [0.2, 1.18, 0] },
  { t: explT - 0.05, pos: [EX + 0.3, 2.9, 14.5], look: [EX + 0.3, 2.9, -2], cut: true },
  { t: dieT - 0.1, pos: [EX + 3.25, 1.35, 5.8], look: [EX + 3.25, 1.25, 0] },
  { t: c[1], pos: [-3.0, 1.15, 3.6], look: [-3.05, 0.75, 0], cut: true },
  { t: harT - 0.3, pos: [-1.15, 1.25, 4.4], look: [-1.15, 1.05, -0.2] },
  { t: c[2], pos: [0.1, 1.3, 5.8], look: [0.1, 1.15, 0] },
  { t: har3T - 0.1, pos: [0.55, 1.42, 3.0], look: [0.55, 1.32, 0] },
  { t: panT - 0.5, pos: [0.0, 1.4, 5.0], look: [0.0, 1.3, 0] },
  { t: c[3], pos: [EX + 0.15, 1.3, 5.4], look: [EX + 0.15, 1.05, 0], cut: true },
  { t: costT - 0.1, pos: [EX - 0.1, 1.15, 4.4], look: [EX - 0.1, 0.95, 0.2] },
  { t: prenT - 0.35, pos: [EX - 0.3, 1.3, 4.0], look: [EX - 0.3, 1.15, 0] },
  { t: c[4], pos: [1.0, 1.35, 4.2], look: [1.0, 1.0, -0.6], cut: true },
  { t: finaT - 0.2, pos: [0.95, 1.9, 4.6], look: [0.95, 1.85, -0.6], glide: true },
  { t: c[5], pos: [0.0, 1.7, 7.8], look: [0.0, 1.35, -0.5] },
  { t: flotaT - 0.1, pos: [-0.35, 1.45, 3.6], look: [-0.35, 1.3, 0] },
  { t: c[6], pos: [0.38, 1.35, 4.5], look: [0.38, 1.28, 0.2] },
  { t: granT - 0.1, pos: [0.8, 1.38, 2.6], look: [0.8, 1.36, 0.5] },
  { t: c[7], pos: [0.7, 1.45, 4.0], look: [0.9, 1.1, -0.6] },
  { t: secoT - 0.2, pos: [1.35, 1.35, 2.45], look: [1.35, 1.05, -0.6] },
  { t: chispaT - 0.15, pos: [0.85, 1.4, 2.9], look: [0.85, 1.25, -0.1], glide: true },
  { t: LIT, pos: [0.6, 1.4, 2.8], look: [0.6, 1.3, 0] },
  { t: ladoT - 0.1, pos: [-0.2, 1.42, 2.9], look: [-0.2, 1.3, 0], glide: true },
  { t: otroT - 0.15, pos: [-0.6, 1.55, 5.6], look: [-0.6, 1.35, 0] },
  { t: c[9], pos: [0.0, 1.75, 8.6], look: [0.0, 1.4, -0.5] },
  { t: golpeT - 0.1, pos: [-0.8, 1.5, 6.4], look: [-0.8, 1.3, 1] },
  { t: c[10], pos: [FX, 1.15, 4.3], look: [FX, 0.6, 0], cut: true },
  { t: tronT - 0.1, pos: [FX - 0.2, 0.9, 3.1], look: [FX - 0.2, 0.55, 0] },
  { t: aserT - 0.15, pos: [FX + 0.3, 0.95, 3.1], look: [FX + 0.3, 0.6, 0] },
  { t: c[11], pos: [CUX - 0.25, 1.3, 4.3], look: [CUX - 0.25, 1.05, 0] },
  { t: supT - 0.1, pos: [CUX - 0.3, 1.2, 4.7], look: [CUX - 0.3, 1.0, 0] },
  { t: rapT - 0.2, pos: [CUX - 0.2, 1.3, 4.4], look: [CUX - 0.2, 1.1, 0] },
  { t: c[12], pos: [EX, 2.3, 10.5], look: [EX, 2.1, -1.5], cut: true },
  { t: murT - 0.1, pos: [EX, 1.5, 6.0], look: [EX, 1.35, -0.5] },
  { t: c[13], pos: [NX - 0.2, 1.8, 7.6], look: [NX - 0.2, 1.7, -0.6], cut: true },
  { t: aparT - 0.15, pos: [NX + 2.3, 2.5, 4.4], look: [NX + 2.3, 2.45, -1] },
  { t: chupT, pos: [NX - 0.95, 1.55, 5.2], look: [NX - 0.95, 1.4, -0.4], glide: true },
  { t: c[14], pos: [RX - 0.3, 2.2, 11.5], look: [RX - 0.3, 2.2, -2], cut: true },
  { t: volarT - 0.2, pos: [RX - 1.2, 1.7, 8.2], look: [RX - 1.2, 1.6, -1.5] },
  { t: c[15], pos: [0.3, 1.3, 5.2], look: [0.3, 1.18, 0], cut: true },
  { t: polv16T - 0.3, pos: [0.3, 1.35, 4.6], look: [0.3, 1.22, 0] },
]);

// ---------- carteles (grandes: 3) ----------
const big = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
big('¡HARINA EXPLOSIVA!', -0.5, explT - 0.05, 68);
big('Minneapolis · 1878', c[12] + 0.05, murT - 0.15, 66);
big('Georgia · 2008', dosmilT - 0.15, c[15] - 0.05, 68);
tag({ text: 'Tronco', at: () => log.position, off: [0, -260], from: tronT - 0.1, to: aserT - 0.2 });
tag({ text: 'Aserrín', at: () => dustPile.position, off: [0, -330], from: aserT - 0.1, to: c[11] - 0.1 });
tag({ text: 'Un granito de harina', at: () => bigGrain.position, off: [-130, -330], from: granT - 0.1, to: c[7] - 0.1 });

// ---------- sonidos ----------
sfx(0.05, 'hiss', 0.35);
sfx(BOOM1, 'boom', 0.8); sfx(BOOM1 + 0.1, 'thud', 0.5);
sfx(polT, 'tap', 0.5);
sfx(costT + 0.2, 'hiss', 0.3);
sfx(rozT, 'drill', 0.35); sfx(chispaT, 'clang', 0.4);
sfx(LIT, 'puff', 0.5); sfx(ladoT, 'puff', 0.5);
sfx(impV - 0.03, 'riser_to', 0.9); sfx(impV, 'boom', 0.8);
sfx(aserT + 0.15, 'puff', 0.8);
sfx(ardeT, 'hiss', 0.35);
sfx(c[13] + 0.1, 'roll', 0.4);
sfx(volarT, 'boom', 0.6);
sfx(polv16T, 'thud', 0.4);

k.follow(t => inMill(t) ? V(0, 1.2, 0) : t < c[4] ? V(EX, 1.2, 0) : t < c[12] ? V(FX, 1, 0) : t < c[13] ? V(EX, 1.2, 0) : t < c[14] ? V(NX, 1.2, 0) : V(RX, 1.5, 0));
k.run(t => { [bangM, bangB, qM, bangN, okM].forEach(g => { g.visible = false; }); poseMill(t); poseOutside(t); poseFogon(t); poseNewMill(t); poseRefinery(t); });
