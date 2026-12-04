// Episodio (misterios): la colonia perdida de Roanoke (1587-1590). Decorados lado a lado en x:
//   0 COLONIA VIVA (cabañas, fogata, cuna)   40 MAR ABIERTO (barco de White, bote)   80 PUERTO INGLÉS (guerra, calendario)
//   120 COLONIA VACÍA (poste CROATOAN, árbol CRO, isla vecina)   160 EXCAVACIÓN (cerámica)   200 ALDEA (teorías)
// Partículas con tamaños ABSOLUTOS (nada de setScalar sobre geometría de tamaño 1).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('roanoke', { sky: [[0, '#34456f'], [0.45, '#b9806e'], [1, '#f3c98f']], light: { ambient: 1.55, sun: 1.6 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xffe3c0);
const AX = 0, BX = 40, DX = 80, CX = 120, EX = 160, FX = 200;

// ---------------- tiempos ----------------
const T = {
  desap: at('desaparecen'), dejan: at('dejan'), tallada0: at('tallada', 0), poste0: at('poste', 0),
  queda: at('queda'), nadie0: at('nadie', 0), ni: at('ni', c[1]), solo2: at('solo', c[1]), mensaje: at('mensaje'),
  empieza: at('empieza'), colonos: at('colonos'), llegan: at('llegan'), gob: at('gobernador', c[2]),
  faltan: at('faltan'), prov: at('provisiones'), asi: at('asi', c[3]), cruza: at('cruza'),
  guerra: at('guerra'), espana: at('espana'), demora: at('demora'), tres2: at('tres', c[3]),
  regresa: at('regresa'), silencio: at('silencio'), pero5: at('pero', c[4]), raro: at('raro'),
  empal: at('empalizada'), sigue: at('sigue', c[5]), casas: at('casas'), desarm: at('desarmadas'), senales: at('senales'), lucha: at('lucha'),
  voz7: at('hasta', c[6]), palabra: at('palabra', c[6]), poste: at('poste', c[6]), croa: at('croatoan', c[6]), arbol: at('arbol'), letras: at('letras'),
  vecina: at('vecina'), cree: at('cree'), nunca: at('nunca', c[7]), encuentra: at('encuentra', c[7]),
  teoria: at('teoria'), nativos: at('nativos'), otra1: at('otra', c[8]), atacaron: at('atacaron'),
  arq: at('arqueologos'), hallaron: at('hallaron'), ceramica: at('ceramica'),
  pero: at('pero', c[9]), comerc: at('comerciantes'),
  aquella: at('aquella'), respuesta: at('respuesta'), nadie: at('nadie', c[10]), sabe: at('sabe', c[10]),
};
T.ciento = at('ciento'); T.tallada2 = at('tallada', c[10]);
T.otra2 = at('otra', T.atacaron); T.mar = at('mar', T.otra2 + 0.3); T.cro = at('cro', T.letras);
const CUT_H = T.dejan - 0.35;                   // del gancho en la colonia viva a la colonia vacía
const CUT_B = T.asi - 0.15, CUT_D = T.guerra - 0.2;          // corte a mar abierto y al puerto inglés
const CUT_E = c[9], CUT_F = c[8], CUT_SEA2 = T.otra2 - 0.2, CUT_C2 = c[10];
const SHIPC = T.regresa + 0.55;                  // White deja el barco y aparece en la playa
const CW = T.lucha + 0.25;                        // sale de las ruinas hacia el poste

// ---------------- piezas comunes ----------------
const rr = (hw, hh, r, n = 5) => { const pts = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, PI * 1.5]]) for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * PI / 2; pts.push([sx * (hw - r) + Math.cos(a) * r, sy * (hh - r) + Math.sin(a) * r]); } return pts; };
const earth = (cx, w, d, z, col, o = {}) => surface(scene, tex.grass({ base: col[0], blade: col[1], light: col[2], seed: o.seed || 11 }, 12, 6), w, d, cx, 0.001, z, true);
const waves = [];
function sea(cx, { z0 = -17, z1 = 9, w = 34, n = 70, color = 0x2c5a7a, crest = 0xcfe3ee, seed = 1, amp = 0.35 } = {}) {
  k.plane(scene, color, w * 2, z1 - z0, cx, 0, (z0 + z1) / 2, true);
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const z = z0 + 0.6 + r() * (z1 - z0 - 0.6), len = 0.7 + r() * 1.5, m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.05 + 0.03 * (z - z0) / (z1 - z0)), new THREE.MeshBasicMaterial({ color: crest, transparent: true, opacity: 0.5 }));
    m.rotation.x = -PI / 2; m.position.set(cx - w / 2 + r() * w, 0.015, z); waves.push({ m, x0: m.position.x, ph: r() * 6, sp: 0.5 + r() * 0.9, amp: amp * (0.6 + r() * 0.8) }); scene.add(m);
  }
}
function sun(cx, x, y, z, r = 1.1) {
  const g = new THREE.Group(); g.position.set(cx + x, y, z); scene.add(g);
  for (const [s, op] of [[5.2, 0.12], [3.6, 0.18], [2.4, 0.25]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r * s / 2.4, 40), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: op, depthWrite: false })); h.position.z = -0.05; g.add(h); }
  g.add(new THREE.Mesh(new THREE.CircleGeometry(r, 40), basic(0xfff0c0))); return g;
}
const sailTex = kind => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#efe4c8'; g.fillRect(10, 10, 236, 236);
  g.strokeStyle = '#b8283a'; g.lineWidth = 34; g.beginPath(); if (kind === 'x') { g.moveTo(26, 26); g.lineTo(230, 230); g.moveTo(230, 26); g.lineTo(26, 230); } else { g.moveTo(128, 20); g.lineTo(128, 236); g.moveTo(20, 128); g.lineTo(236, 128); } g.stroke();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** Galeón: proa hacia +x (para el otro lado: scale.x = -1). */
function galleon({ hull = 0x6a4326, kind = 'cross', scale = 1 } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const body = new THREE.Group(); body.scale.setScalar(scale); g.add(body);
  const pts = [[-1.95, 1.05], [-1.7, 0.05], [1.5, 0.05], [2.1, 0.6], [2.45, 1.2], [1.9, 1.05]];
  const h = k.poly(body, pts, hull, 0.06); h.position.z = 0.3;
  k.plane(body, 0xd9a441, 3.6, 0.08, 0.15, 0.62, 0.33); k.plane(body, 0xe9e4d6, 3.6, 0.06, 0.1, 0.9, 0.33);
  block(body, 0x7a4f2e, -1.95, -0.85, 1.05, 1.7, 0.42, -0.4, 0.025); block(body, 0x7a4f2e, 1.3, 2.1, 1.1, 1.38, 0.4, -0.35, 0.025);
  for (const x of [-1.6, -1.3, -1.0]) k.plane(body, 0xffe28a, 0.16, 0.2, x, 1.38, 0.43);
  for (const x of [-1.2, -0.3, 0.6]) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), INK); p.position.set(x, 0.42, 0.34); body.add(p); }
  const sails = [];
  for (const [mx, top, sw, sh] of [[-0.55, 4.1, 1.6, 1.3], [0.85, 3.8, 1.8, 1.4]]) {
    block(body, 0x4a3220, mx - 0.045, mx + 0.045, 1.0, top, 0.05, -0.05, 0.015);
    const s = picture(body, sw, sh, mx, top - 1.55, 0.12, (gg, W, H) => { gg.drawImage(sailTex(kind).image, 0, 0, W, H); }, 256); sails.push(s);
    const s2 = picture(body, sw * 0.62, sh * 0.6, mx, top - 0.48, 0.12, (gg, W, H) => { gg.drawImage(sailTex(kind).image, 0, 0, W, H); }, 256); sails.push(s2);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.24), new THREE.MeshBasicMaterial({ color: kind === 'x' ? 0xe8b830 : 0xc8283a, side: THREE.DoubleSide })); fl.geometry.translate(0.21, 0, 0); fl.position.set(mx, top + 0.15, 0); body.add(fl); sails.push(fl);
  }
  block(body, 0x4a3220, 2.0, 3.0, 1.15, 1.22, 0.05, -0.05, 0.012);
  g.userData.sails = sails; return g;
}
function poseShip(s, t, x, z, { rock = 0.04, bob = 0.07, flip = false } = {}) {
  s.visible = true; s.position.set(x, bob * Math.sin(t * 1.9 + z) + 0.02, z); s.rotation.z = rock * Math.sin(t * 1.5 + z * 2); s.rotation.x = 0.015 * Math.sin(t * 1.1);
  s.scale.x = flip ? -1 : 1;
  s.userData.sails.forEach((m, i) => { m.rotation.y = 0.12 * Math.sin(t * 2 + i); });
}
function palisade(cx, { x0 = -6.5, x1 = 1.4, z = -3.2, gap = [99, 99], seed = 4 } = {}) {
  const r = rng(seed);
  for (let x = x0; x <= x1; x += 0.26) {
    if (x > gap[0] && x < gap[1]) continue;
    const h = 1.55 + r() * 0.3, log = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, h, 8), flat(r() < 0.5 ? 0x8a6a42 : 0x7a5c38)), 0.02); log.position.set(cx + x, h / 2, z + (r() - 0.5) * 0.06); log.receiveShadow = true; scene.add(log);
    const tip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 8), flat(0x9a7a4e)), 0.02); tip.position.set(cx + x, h + 0.12, z); scene.add(tip);
  }
  block(scene, 0x5f4630, cx + x0, cx + x1, 0.85, 0.95, z + 0.16, z + 0.1, 0.01);
  { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.3, 8), flat(0x6f5130)), 0.02); p.position.set(cx + x1 + 0.1, 1.15, z); scene.add(p); }
}
function hut(x, z, { w = 1.9, d = 1.4, h = 1.05, ruin = false, seed = 1, wall = 0x9a7447 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  if (!ruin) {
    block(g, wall, -w / 2, w / 2, 0, h, d / 2, -d / 2, 0.025);
    for (let i = 1; i < 5; i++) k.plane(g, 0x6f5130, w - 0.04, 0.03, 0, i * h / 5, d / 2 + 0.004);
    const cg = new THREE.ConeGeometry(1, 0.85, 4); cg.rotateY(PI / 4);
    const roof = outlined(new THREE.Mesh(cg, flat(0xc9a24a)), 0.03); roof.scale.set(w * 0.8, 1, d * 0.8); roof.position.y = h + 0.42; roof.castShadow = true; g.add(roof);
    k.plane(g, 0x2a1c14, 0.4, 0.78, 0.35, 0.39, d / 2 + 0.008); k.plane(g, 0x2a1c14, 0.28, 0.28, -0.5, 0.66, d / 2 + 0.008);
  } else {
    const r = rng(seed);
    block(g, 0xc4a06a, -w / 2, w / 2, 0, 0.07, d / 2, -d / 2, 0.02); block(g, 0xb08a52, -w / 2, w / 2, 0.07, 0.45, -d / 2 + 0.08, -d / 2, 0.015);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) block(g, 0x7a5a37, sx * w / 2 - 0.08, sx * w / 2 + 0.08, 0, h * (0.8 + r() * 0.2), sz * d / 2 + 0.08, sz * d / 2 - 0.08, 0.015);
    block(g, 0x6f5130, -w / 2, w / 2, h * 0.9, h * 0.97, d / 2 + 0.04, d / 2 - 0.04, 0.012);
    for (let i = 0; i < 7; i++) { const m = block(g, 0x9a7447, -0.45, 0.45, 0, 0.07, 0.07, -0.07, 0.01); const lean = i < 2; m.position.set((r() - 0.5) * (w + 1.2), lean ? 0.38 : 0.035, (r() - 0.2) * 1.4 + d / 2 * 0.3); m.rotation.y = (r() - 0.5) * 1.5; if (lean) { m.rotation.z = 1.1; m.position.x = (i ? 1 : -1) * (w / 2 + 0.15); m.position.z = d / 2 + 0.2; } }
  }
  return g;
}
function barrel(parent, x, z, { open = false, tip = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.62, 14), flat(0x9a6a3a)), 0.02); b.position.y = 0.31; g.add(b);
  for (const y of [0.12, 0.5]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.018, 6, 20), INK); h.rotation.x = PI / 2; h.position.y = y; g.add(h); }
  if (open) { const inn = new THREE.Mesh(new THREE.CircleGeometry(0.25, 16), basic(0x1b120c)); inn.rotation.x = -PI / 2; inn.position.y = 0.625; g.add(inn); }
  g.rotation.z = tip; return g;
}
function carved(text, w, h, px, bg, fg) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w); const g = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx })); let last = -1;
  m.userData.set = n => {
    if (n === last) return; last = n;
    g.fillStyle = '#1e1428'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = bg; g.fillRect(8, 8, cv.width - 16, cv.height - 16);
    const size = Math.min(cv.height * 0.6, (cv.width - 50) / (text.length * 0.7)); g.font = `800 ${size}px Montserrat`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = fg;
    const W = g.measureText(text).width, x0 = (cv.width - W) / 2; for (let i = 0; i < n; i++) g.fillText(text[i], x0 + g.measureText(text.slice(0, i)).width, cv.height / 2 + size * 0.04);
    tx.needsUpdate = true;
  };
  m.userData.set(0); return m;
}
const mkT = o => { const t = makeToon(o); scene.add(t.root); return t; };
const tv = (x, y, z) => V(x, y, z);
const puffs = [k.puffs(5), k.puffs(5), k.puffs(5), k.puffs(5)];
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.3));
const qMarks = Array.from({ length: 4 }, () => k.glyph('?', '#ffd23a', 0.55));
const bang = k.glyph('!', '#ffd23a', 0.55), bang2 = k.glyph('!', '#ff6a4a', 0.55);
const flashes = Array.from({ length: 4 }, () => k.glyph('✦', '#ffcf6a', 0.7));
const smokeP = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: 0xdfe2ea, transparent: true, opacity: 0 })); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// COLONIA (viva en x = 0, vacía en x = 120): misma isla, el mar atrás
// =====================================================================================
function island(cx, { ruin, seed }) {
  earth(cx, 44, 16, 4, ruin ? ['#7e8f5a', '#627848', '#93a56c'] : ['#8da05c', '#6f8a45', '#a3b872'], { seed });
  k.plane(scene, ruin ? 0xcdb88a : 0xd9c08f, 44, 2.2, cx, 0.003, -5.0, true);
  sea(cx, { z0: -17, z1: -5.9, seed: seed + 2, color: ruin ? 0x2a4f6e : 0x2f6a8c });
  hills(scene, cx, -17.5, [[-9, 5, 0x4d6a5a], [8, 4.2, 0x3f5a4d]]);
  sun(cx, ruin ? -4.5 : 5.5, 7.2, -16.5);
  k.cloud(cx - 3.2, 7.4, -15, 1.1); k.cloud(cx + 6.5, 8.4, -15, 0.9); k.cloud(cx - 9, 8.9, -15, 1.0);
  palisade(cx, { seed });
  for (const [x, z, h, pine] of [[-8.2, -2.4, 2.8, true], [-7.0, -1.2, 2.2, false], [8.4, -2.2, 2.9, true], [7.2, -1.0, 2.3, false], [-6.2, -3.8, 3.0, true], [6.3, -3.9, 3.0, true]]) { if (ruin && x === 6.3) continue; k.tree(cx + x, z, { h, pine, leaf: pine ? 0x3f6a4a : 0x6a8f48 }); }
  for (const [x, z, s] of [[-2.6, 1.6, 1], [3.8, 2.2, 0.8], [-5.0, 2.6, 0.9], [6.0, 1.4, 1]]) { const tuft = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22 * s, 10, 8), flat(0x5f8a45)), 0.015); tuft.scale.y = 0.6; tuft.position.set(cx + x, 0.1, z); scene.add(tuft); }
}
island(AX, { ruin: false, seed: 3 });
island(CX, { ruin: true, seed: 9 });

// viva: cabañas, fogata, barriles, cuna
hut(AX - 4.6, -1.4, { w: 1.9 }); hut(AX - 2.3, -1.7, { w: 1.7, wall: 0xa6804f });
{ // la tercera cabaña, a medio hacer: marco y techo a medias
  const g = hut(AX + 5.0, -1.5, { ruin: true, seed: 5 }); g.userData.half = true;
  block(scene, 0x9a7447, AX + 4.15, AX + 5.85, 0.0, 0.6, -1.2, -1.8, 0.02);
}
const fire = new THREE.Group(); fire.position.set(AX + 1.4, 0, 0.1); scene.add(fire);
{ for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2, st = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), flat(0x8a8d95)), 0.012); st.position.set(Math.cos(a) * 0.32, 0.07, Math.sin(a) * 0.32); fire.add(st); }
  for (const a of [0.5, 2.1]) { const lg = block(fire, 0x6a4a2a, -0.28, 0.28, 0, 0.1, 0.05, -0.05, 0.012); lg.position.y = 0.1; lg.rotation.y = a; } }
const flames = [[0xff7a1a, 0.17, 0.5], [0xffb62a, 0.12, 0.4], [0xffe27a, 0.07, 0.28]].map(([col, r, h], i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), basic(col)); m.position.set(AX + 1.4 + (i - 1) * 0.04, 0.22 + h / 2 - 0.1, 0.1); scene.add(m); return { m, h }; });
const fireGlow = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.22, depthWrite: false })); fireGlow.rotation.x = -PI / 2; fireGlow.position.set(AX + 1.4, 0.012, 0.1); scene.add(fireGlow);
const crates = new THREE.Group(); scene.add(crates);
barrel(crates, AX - 2.2, -0.3, { open: true }); barrel(crates, AX - 1.6, -0.5, { open: true }); barrel(crates, AX - 1.9, 0.1, { open: true });
block(crates, 0xa87440, AX - 2.7, AX - 2.2, 0, 0.45, 0.0, -0.5, 0.02);
// la cuna de Virginia
const cradle = new THREE.Group(); cradle.position.set(AX - 1.8, -30, 0.7); scene.add(cradle);
{ block(cradle, 0x8a5a33, -0.34, 0.34, 0.14, 0.2, 0.2, -0.2, 0.012); block(cradle, 0x8a5a33, -0.34, 0.34, 0.2, 0.42, 0.22, 0.18, 0.012); block(cradle, 0x8a5a33, -0.34, 0.34, 0.2, 0.42, -0.18, -0.22, 0.012); block(cradle, 0x8a5a33, -0.36, -0.3, 0.2, 0.46, 0.2, -0.2, 0.012); block(cradle, 0x8a5a33, 0.3, 0.36, 0.2, 0.46, 0.2, -0.2, 0.012);
  block(cradle, 0xf3ead2, -0.3, 0.3, 0.2, 0.32, 0.17, -0.17, 0.01);
  const head = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), flat(0xf6d2ae)), 0.014); head.position.set(-0.12, 0.42, 0.0); cradle.add(head);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.022, 8), INK); e.position.set(-0.12 + s * 0.05, 0.43, 0.15); cradle.add(e); }
  const sm = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 5, 10, PI), INK); sm.rotation.z = PI; sm.position.set(-0.12, 0.4, 0.15); cradle.add(sm);
  const cap = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 8, 0, PI * 2, 0, 1.0), flat(0xf3ead2)), 0.012); cap.position.set(-0.12, 0.42, 0); cradle.add(cap); }
// ruina: pozo de la fogata apagado y ceniza
const ashes = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), basic(0x4a4a50)); ashes.rotation.x = -PI / 2; ashes.position.set(CX + 0.5, 0.012, 0.5); scene.add(ashes);
hut(CX - 4.4, -1.4, { ruin: true, seed: 1 }); hut(CX - 2.2, -1.6, { ruin: true, seed: 2 }); hut(CX + 9.0, -2.2, { ruin: true, seed: 6 });
for (const [x, z, a] of [[-0.6, 1.2, 0.5], [1.0, 1.7, -0.3], [-3.2, 1.0, 1.2], [3.4, 1.3, 0.2]]) { const m = block(scene, 0x9a7447, -0.4, 0.4, 0, 0.06, 0.07, -0.07, 0.01); m.position.set(CX + x, 0.03, z); m.rotation.y = a; }
barrel(scene, CX - 3.0, 0.2, { open: true, tip: 1.45 }).position.y = 0.28;
// poste con CROATOAN y árbol con CRO
const POSTX = CX + 1.9, POSTZ = -0.6;
block(scene, 0x7a5a37, POSTX - 0.16, POSTX + 0.16, 0, 2.2, POSTZ + 0.16, POSTZ - 0.16, 0.02);
const boardMesh = carved('CROATOAN', 0.95, 0.3, 512, '#c9a46a', '#3a2412'); boardMesh.position.set(POSTX, 1.62, POSTZ + 0.175); scene.add(boardMesh);
const OAKX = CX + 3.5, OAKZ = -0.9;
{ const tr = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2.8, 12), flat(0x6a4a2a)), 0.025); tr.position.set(OAKX, 1.4, OAKZ); tr.castShadow = true; scene.add(tr);
  for (const [dx, dy, r] of [[0, 3.1, 0.95], [-0.8, 2.8, 0.7], [0.8, 2.9, 0.75], [0.1, 3.7, 0.6]]) { const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), flat(0x5f7a3a)), 0.02); l.position.set(OAKX + dx, dy, OAKZ); scene.add(l); }
  for (const a of [-0.6, 0.7]) { const b = block(scene, 0x6a4a2a, -0.5, 0.5, 0, 0.12, 0.08, -0.08, 0.012); b.position.set(OAKX + a * 0.9, 2.4, OAKZ); b.rotation.z = a * 0.7; } }
const oakMesh = carved('CRO', 0.5, 0.38, 256, '#d9bd8a', '#3a2412'); oakMesh.position.set(OAKX, 1.4, OAKZ + 0.36); scene.add(oakMesh);
// la isla vecina Croatoan, al fondo del mar
{ const isl = outlined(new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 12), flat(0x4f7a4a)), 0.03); isl.scale.set(1.5, 0.35, 0.9); isl.position.set(CX + 9.5, 0, -12); scene.add(isl);
  for (const [dx, h] of [[-1.5, 1.9], [-0.5, 1.5], [0.7, 2.1], [1.9, 1.6]]) k.tree(CX + 9.5 + dx, -11.5, { h, pine: true, leaf: 0x2f5a3c }); }

// hojas que vuelan en la colonia vacía (tamaño real)
const leaves = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.07), new THREE.MeshBasicMaterial({ color: [0xb5742c, 0xc98a3a, 0x8a5a24][i % 3], side: THREE.DoubleSide })); m.userData = { y: 0.3 + (i * 0.37) % 2.6, z: -2 + (i * 0.71) % 5.5, sp: 1.2 + (i % 4) * 0.45, off: i * 0.137 }; scene.add(m); return m; });
const windLines = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.02), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 })); m.userData = { y: 0.9 + (i * 0.53) % 2.4, off: i * 0.29, sp: 1.3 + (i % 3) * 0.3 }; scene.add(m); return m; });
k.birds([[AX, 7.6, 0], [AX, 6.6, 6], [CX, 7.0, 2], [CX, 8.0, 9]], -9);

// =====================================================================================
// MAR ABIERTO (x = 40)
// =====================================================================================
sea(BX, { z0: -17, z1: 12, seed: 7, amp: 0.45 });
sun(BX, 3.0, 5.2, -16.5, 1.0);
k.cloud(BX - 4, 6.8, -15, 1.0); k.cloud(BX + 5, 8.0, -15, 0.9); k.cloud(BX - 8, 8.6, -15, 0.8);
hills(scene, BX, -17.5, [[-12, 3, 0x4d6a5a]]);
const whiteShip = galleon({ scale: 1 });
const rowboat = new THREE.Group(); scene.add(rowboat);
{ const pts = [[-1.0, 0.5], [-0.7, 0.0], [0.7, 0.0], [1.05, 0.55], [0.0, 0.42]];
  const h = k.poly(rowboat, [[-1.0, 0.55], [-0.7, 0.02], [0.7, 0.02], [1.05, 0.62], [0.0, 0.46]], 0x8a5a33, 0.05); h.position.z = 0.2;
  block(rowboat, 0x6f4526, -0.6, -0.5, 0.2, 0.5, 0.3, -0.3, 0.012); block(rowboat, 0x6f4526, 0.3, 0.4, 0.2, 0.5, 0.3, -0.3, 0.012); }
const oars = [-1, 1].map(s => { const g = new THREE.Group(); rowboat.add(g); block(g, 0x9a6638, -0.6, 0.6, -0.025, 0.025, 0.02, -0.02, 0.008); g.position.set(0.1, 0.55, 0.5 * s); return g; });
const rain = Array.from({ length: 50 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.4), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.45 })); m.userData = { x: ((i * 37) % 50) / 50 * 8 - 4, z: ((i * 53) % 17) / 17 * 8 - 2, sp: 7 + (i % 5), off: (i * 0.137) % 1 }; scene.add(m); return m; });

// =====================================================================================
// PUERTO INGLÉS (x = 80)
// =====================================================================================
sea(DX, { z0: -12, z1: 9, seed: 13, color: 0x34607a, amp: 0.25 });
k.plane(scene, 0x6e7a5a, 44, 6, DX, 0.002, -15, true); k.plane(scene, 0x9a8a6a, 44, 1.2, DX, 0.003, -11.6, true);
for (const [x0, x1, h, wall, roof, sh, aw, s] of [[-9.5, -6.4, 4.4, '#c9a27a', '#5a4a5a', '#3f5a7a', '#6a3a3a', 21], [-6.4, -3.4, 3.6, '#b79a8a', '#4a4a62', '#6a4a3a', '#3a5a6a', 22], [-3.4, -0.2, 4.2, '#d3b890', '#5a4a5a', '#3f5a7a', '#6a3a3a', 23], [-0.2, 2.9, 3.4, '#a89a8a', '#4a4a62', '#6a4a3a', '#3a5a6a', 24], [2.9, 6.1, 4.6, '#c9a27a', '#5a4a5a', '#3f5a7a', '#6a3a3a', 25], [6.1, 9.5, 3.8, '#b79a8a', '#4a4a62', '#6a4a3a', '#3a5a6a', 26]]) {
  const w = x1 - x0; picture(scene, w, h, DX + (x0 + x1) / 2, h / 2, -14, (g, W, H) => { const r = rng(s); g.fillStyle = wall; g.fillRect(0, 0, W, H); g.fillStyle = roof; g.beginPath(); g.moveTo(0, H * 0.18); g.lineTo(W / 2, 0); g.lineTo(W, H * 0.18); g.fill();
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = W * (0.12 + i * 0.3), y = H * (0.26 + j * 0.22); g.fillStyle = r() < 0.3 ? '#ffe9a3' : '#5b7fa8'; g.fillRect(x, y, W * 0.17, H * 0.12); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.strokeRect(x, y, W * 0.17, H * 0.12); g.fillStyle = sh; g.fillRect(x - W * 0.04, y, W * 0.04, H * 0.12); g.fillRect(x + W * 0.17, y, W * 0.04, H * 0.12); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(0, 0, W, H); }, 320);
}
k.cloud(DX - 3, 7.2, -15, 1.0); k.cloud(DX + 5.5, 8.4, -15, 0.9);
block(scene, 0x6a4a2a, DX - 9, DX + 9, 0.35, 0.6, -0.9, 3.1, 0.03);
surface(scene, tex.planks({ base: '#8a5a33', line: '#4a3016', n: 7 }, 12, 2), 18, 4, DX, 0.605, 1.1, true);
for (let x = -8.5; x <= 8.5; x += 1.4) { block(scene, 0x4a3220, DX + x - 0.1, DX + x + 0.1, 0, 0.4, 3.0, 2.8, 0.015); }
for (const x of [-6.8, -2.0, 3.4, 7.6]) { const bol = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.38, 12), flat(0x2b2f3a)), 0.015); bol.position.set(DX + x, 0.8, -0.5); scene.add(bol); }
const dockA = galleon({ scale: 1.0 }), dockB = galleon({ scale: 0.9 }), armada = [galleon({ kind: 'x', hull: 0x3a2a2a, scale: 0.9 }), galleon({ kind: 'x', hull: 0x4a3030, scale: 0.8 })];
// pizarra con los años
const yearCv = document.createElement('canvas'); yearCv.width = 256; yearCv.height = 128; const yearTex = new THREE.CanvasTexture(yearCv); yearTex.colorSpace = THREE.SRGBColorSpace; yearTex.anisotropy = 8; let yearK = '';
function drawYear(y) { if (y === yearK) return; yearK = y; const g = yearCv.getContext('2d'); g.fillStyle = '#1e1428'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#efe2c0'; g.fillRect(8, 8, 240, 112); g.fillStyle = '#1e1428'; g.font = '800 82px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(y, 128, 68); yearTex.needsUpdate = true; }
const YB = new THREE.Group(); YB.position.set(DX - 1.9, 0.6, 0.4); scene.add(YB);
block(YB, 0x6b4a2a, -0.05, 0.05, 0, 2.2, 0.03, -0.03, 0.015);
const yearBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshBasicMaterial({ map: yearTex })); yearBoard.position.set(0, 2.45, 0.04); YB.add(yearBoard); drawYear('1587');

// =====================================================================================
// EXCAVACIÓN (x = 160)
// =====================================================================================
earth(EX, 44, 16, 4, ['#8a6a48', '#6f5238', '#a58360'], { seed: 31 });
hills(scene, EX, -9, [[-6, 4, 0x6a8a5a], [5, 5, 0x5a7a4a]]);
for (const [x, z, h] of [[-6.5, -4, 3.2], [-4.8, -5, 2.8], [5.8, -4.5, 3.1], [7.2, -3.4, 2.7], [-8.5, -3, 2.9]]) k.tree(EX + x, z, { h, pine: true, leaf: 0x3f6a4a });
k.cloud(EX - 3, 7.2, -12, 1.0); k.cloud(EX + 5, 8.2, -12, 0.9);
{ const trench = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.3), basic(0x4a3626)); trench.rotation.x = -PI / 2; trench.position.set(EX + 0.3, 0.004, -0.1); scene.add(trench);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.0), basic(0x5f472f)); inner.rotation.x = -PI / 2; inner.position.set(EX + 0.3, 0.006, -0.1); scene.add(inner);
  for (const [sx, sz] of [[-1.85, -0.85], [2.45, -0.85], [-1.85, 0.7], [2.45, 0.7]]) block(scene, 0xc9a46a, EX + sx - 0.03, EX + sx + 0.03, 0, 0.5, sz + 0.03, sz - 0.03, 0.01);
  for (const z of [-0.85, 0.7]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 0.02), basic(0xe9e4d6)); l.rotation.x = -PI / 2; l.position.set(EX + 0.3, 0.3, z); scene.add(l); l.rotation.x = 0; }
  const mound = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), flat(0x7a5a3a)), 0.03); mound.scale.set(1.3, 0.55, 0.8); mound.position.set(EX + 3.6, 0.1, -0.6); scene.add(mound);
  const tcg = new THREE.ConeGeometry(1, 1.3, 4); tcg.rotateY(PI / 4); const tent = outlined(new THREE.Mesh(tcg, flat(0xe9ddbd)), 0.03); tent.scale.set(1.5, 1, 1.2); tent.position.set(EX - 4.0, 0.65, -2.2); tent.castShadow = true; scene.add(tent);
  k.plane(scene, 0x2a1c14, 0.5, 0.7, EX - 4.0, 0.35, -1.0); }
const shards = Array.from({ length: 6 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 0.09), flat(0xc2623a)), 0.008); m.visible = false; m.userData = { a: i * 1.05, dx: -0.8 + i * 0.4 }; scene.add(m); return m; });
const potG = new THREE.Group(); scene.add(potG);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), flat(0xc2623a)), 0.02); b.scale.set(1, 0.85, 1); b.position.y = 0.26; potG.add(b);
  const nk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.18, 14), flat(0xc2623a)), 0.015); nk.position.y = 0.56; potG.add(nk);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.015, 6, 22), INK); band.rotation.x = PI / 2; band.position.y = 0.3; potG.add(band); }
const magnifier = new THREE.Group(); scene.add(magnifier);
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 20), INK); magnifier.add(ring); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.095, 16), new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.5 })); magnifier.add(gl); block(magnifier, 0x3a2a1f, -0.015, 0.015, -0.28, -0.1, 0.015, -0.015, 0.006); }
const brush = new THREE.Group(); scene.add(brush);
block(brush, 0x3a2a1f, -0.015, 0.015, 0, 0.14, 0.015, -0.015, 0.006); block(brush, 0xe8c25a, -0.03, 0.03, -0.07, 0, 0.03, -0.03, 0.006);

// =====================================================================================
// ALDEA (x = 200): teorías
// =====================================================================================
earth(FX, 44, 16, 4, ['#7d9a55', '#5f7f3f', '#98b46c'], { seed: 41 });
hills(scene, FX, -10, [[-7, 4.2, 0x5f8a5a], [6, 5, 0x4d7a4d]]);
for (const [x, z, h, p] of [[-7.5, -3.2, 3.0, true], [-5.6, -4.6, 3.3, true], [7.2, -3.8, 3.1, true], [8.8, -2.8, 2.7, false], [-9.0, -2.2, 2.8, false], [1.4, -5.6, 3.4, true]]) k.tree(FX + x, z, { h, pine: p, leaf: p ? 0x3a6a45 : 0x6a9a45 });
k.cloud(FX - 3, 7.4, -12, 1.0); k.cloud(FX + 5.5, 8.4, -12, 0.9);
for (const [x, z, s] of [[-1.7, -2.0, 1.2], [1.0, -2.5, 1.0], [3.6, -1.9, 1.15]]) {
  const dg = new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2), d = outlined(new THREE.Mesh(dg, flat(0xb89664)), 0.03); d.scale.set(s, 0.85 * s, s); d.position.set(FX + x, 0, z); d.castShadow = true; scene.add(d);
  k.plane(scene, 0x2a1c14, 0.4 * s, 0.6 * s, FX + x, 0.3 * s, z + s * 0.9); }
const campfire = new THREE.Group(); campfire.position.set(FX + 0.9, 0, 0.9); scene.add(campfire);
for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, st = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), flat(0x8a8d95)), 0.012); st.position.set(Math.cos(a) * 0.28, 0.06, Math.sin(a) * 0.28); campfire.add(st); }
const cflames = [[0xff7a1a, 0.15, 0.45], [0xffb62a, 0.1, 0.35]].map(([col, r, h], i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), basic(col)); m.position.set(FX + 0.9 + (i - 0.5) * 0.04, 0.2 + h / 2 - 0.08, 0.9); scene.add(m); return { m, h }; });
const arrows = Array.from({ length: 5 }, (_, i) => { const g = new THREE.Group(); block(g, 0x8a6a42, -0.28, 0.28, -0.012, 0.012, 0.012, -0.012, 0.006); const tipg = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 5), INK); tipg.rotation.z = PI / 2; tipg.position.x = -0.32; g.add(tipg); g.visible = false; scene.add(g); return g; });

// ---------------- personajes ----------------
const white = mkT({ shirt: 0x8a2f3a, hair: 0xb5b5bd, hat: { type: 'bowler', color: 0x4a3222, band: 0x15171c }, mustache: true, detail: ['collar', 'buttons', 'belt'] });
const col = [
  mkT({ shirt: 0x6a7a4a, hair: 0x4a3222, hat: { type: 'boater', color: 0xd9c27a, band: 0x3f6ea8 }, detail: ['collar', 'buttons'] }),
  mkT({ shirt: 0x3f5a8a, hair: 0x7a3a1e, detail: ['stripes'] }),
  mkT({ shirt: 0x9a7a3a, hair: 0x23262d, hat: { type: 'bowler', color: 0x3a2a1f, band: 0x6a4a2a }, mustache: true, detail: ['apron'], trim: 0xe9e4d6 }),
  mkT({ shirt: 0xa8483a, hair: 0xc99a3a, detail: ['belt', 'collar'] }),
  mkT({ shirt: 0x5a8a7a, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xe9ddbd, band: 0xa8483a }, detail: ['apron'], trim: 0xe9e4d6 }),
];
const captain = mkT({ shirt: 0x2a3a5a, hair: 0x7a5a3a, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['buttons', 'belt', 'collar'] });
const sailor = mkT({ shirt: 0xdfe6f0, hair: 0x23262d, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['stripes', 'collar'] });
const villagers = [
  mkT({ shirt: 0xc89a5a, skin: 0xd9a070, hair: 0x4a2a14, detail: ['belt'] }),
  mkT({ shirt: 0x9a6a3a, skin: 0xd9a070, hair: 0x3a2412, detail: ['stripes'] }),
  mkT({ shirt: 0xb8803a, skin: 0xcf9460, hair: 0x5a3418, detail: ['belt', 'collar'] }),
];
const archaeo = mkT({ shirt: 0xc2b27a, hair: 0x4a3222, hat: { type: 'fedora', color: 0x8a6a3a, band: 0x3a2a1f }, detail: ['collar', 'belt'] });
const digger = mkT({ shirt: 0x5a8a7a, hair: 0x23262d, hat: { type: 'boater', color: 0xe9ddbd, band: 0x3f6ea8 }, detail: ['stripes'] });
const trader = mkT({ shirt: 0x7a3a5a, hair: 0x3a2a1e, hat: { type: 'top', color: 0x23262d, band: 0x8a6a2a }, mustache: true, detail: ['collar', 'buttons'] });
const ALL = [white, ...col, captain, sailor, ...villagers, archaeo, digger, trader];
// gente de fondo que camina sin parar
const walkA = k.walker({ toon: { shirt: 0x7a5a8a, hair: 0x5a3418, hat: { type: 'boater', color: 0xd9c27a, band: 0x8a2f3a }, detail: ['apron'], trim: 0xe9e4d6 }, cx: AX, z: -2.4, span: 11, speed: 1.0, off: 2, dir: -1 });
const walkD = [k.walker({ toon: { shirt: 0x3a5a4a, hair: 0x23262d, hat: { type: 'bowler', color: 0x2a2a2a, band: 0x6a4a2a }, detail: ['buttons'] }, cx: DX, z: -0.4, span: 15, speed: 1.1, off: 3, dir: 1, pose: () => ({ y: 0.6 }) }),
  k.walker({ toon: { shirt: 0xa86a3a, hair: 0x7a3a1e, detail: ['stripes'] }, cx: DX, z: 0.1, span: 15, speed: 0.9, off: 9, dir: -1, pose: () => ({ y: 0.6 }) })];
const walkF = k.walker({ toon: { shirt: 0xb07a3a, skin: 0xd9a070, hair: 0x3a2412, detail: ['belt'] }, cx: FX, z: -0.9, span: 12, speed: 0.8, off: 5, dir: 1 });
const sack = new THREE.Group(); scene.add(sack);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), flat(0xb59a6a)), 0.02); b.scale.set(0.9, 1.1, 0.8); sack.add(b); }
const potSmall = new THREE.Group(); scene.add(potSmall);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), flat(0xc2623a)), 0.014); potSmall.add(b); const nk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.1, 10), flat(0xc2623a)), 0.01); nk.position.y = 0.17; potSmall.add(nk); }
const plank = block(scene, 0x9a7447, -0.45, 0.45, 0, 0.07, 0.07, -0.07, 0.01);
const H = { w: V(0, 0, 0), h1: V(0, 0, 0), h2: V(0, 0, 0), tmp: V(0, 0, 0) };
const show = (toon, p, t, kk) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const toCam = (x, y = 1.4) => V(x, y, 3);
/** Recorrido por puntos [[t, x, z], ...]: posición, si camina, hacia dónde mira (nunca de espaldas del todo) y fase sin patinar. */
function route(t, keys, stride = 0.5) {
  let dist = 0, i = 0;
  while (i < keys.length - 2 && keys[i + 1][0] <= t) { dist += Math.hypot(keys[i + 1][1] - keys[i][1], keys[i + 1][2] - keys[i][2]); i++; }
  const [t0, x0, z0] = keys[i], [t1, x1, z1] = keys[i + 1], u = lin(t, t0, t1), dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
  const x = lerp(x0, x1, u), z = lerp(z0, z1, u), moving = len > 0.01 && t > t0 && t < t1, sp = len / Math.max(t1 - t0, 0.01);
  let face = Math.atan2(dx, dz); face = Math.sign(face || 1) * Math.min(Math.abs(face), PI / 2 + 0.15);
  return { x, z, walk: moving ? 1 : 0, phase: (dist + len * u) / (2 * stride), stride: sp > 2.4 ? 0.68 : stride, lean: sp > 2.4 ? 0.25 : 0, face: moving ? face : 0.2, look: moving ? V(x + Math.sign(dx || 1) * 1.4, 1.35, 3.2) : toCam(x, 1.5) };
}
let focus = V(AX, 1.4, 0);

// ---------------- poses ----------------
const WX = AX - 0.8;
const inA = t => t >= c[2] && t < CUT_B;
const inHook = t => t < CUT_H;
const inC1 = t => t >= CUT_H && t < c[2];
const inC = t => (t >= c[4] && t < c[8]) || t >= CUT_C2;
const inSea1 = t => t >= CUT_B && t < CUT_D;
const inD = t => t >= CUT_D && t < c[4];
const inF = t => t >= CUT_F && t < CUT_SEA2;
const inSea2 = t => t >= CUT_SEA2 && t < CUT_E;
const inE = t => t >= CUT_E && t < CUT_C2;

function poseA(t) {
  const t0 = c[2];
  poseShip(shipA1, t, lerp(AX + 8.5, AX + 3.6, lin(t, t0 - 0.1, t0 + 2.6)), -8.5, { flip: true });
  poseShip(shipA2, t, lerp(AX + 12.5, AX + 6.8, lin(t, t0 - 0.1, t0 + 3.0)), -10.2, { flip: true, rock: 0.05 });
  shipA1.visible = shipA2.visible = true;
  const SX = AX + 5.0;
  // llegada: caminan desde la derecha hasta su puesto de trabajo (misma posición que el oficio, sin saltos)
  const plan = [[col[0], AX + 3.85, 0.2, 0.0], [col[1], AX - 4.0, -0.3, 0.0], [col[2], AX + 2.9, 1.4, 0.3], [col[3], AX + 1.9, 0.9, 0.5], [col[4], AX - 3.3, 1.0, 0.2], [white, WX, 0.3, 0.4]];
  const arr = ([m, x1, z1, d]) => { const idx = plan.findIndex(q => q[0] === m), sx0 = SX + 1.1 * idx, ts = t0 + d, dur = Math.abs(sx0 - x1) / 4.6; return { ts, dur, done: t >= ts + dur, p: { ...go(t, ts, ts + dur, sx0, x1, 0.6), z: z1 } }; };
  const A = plan.map(arr);
  const walkPose = (A_, kk, m) => { const p = A_.p; if (t < A_.ts) { m.root.visible = false; return false; } show(m, { ...p, ...moodAt(t, [[0, 'neutral'], [T.gob, 'happy']]) }, t, kk); return true; };
  const hammer = Math.max(0, Math.sin(t * 9));
  // 0: martilla la cabaña de la derecha
  if (A[0].done) show(col[0], { x: AX + 3.85, z: 0.2, face: -0.9, look: V(AX + 4.8, 1.0, -1.4), handR: V(AX + 4.25, 1.05 + 0.4 * hammer, -0.4), wR: 1, handL: V(AX + 4.1, 0.95, -0.5), wL: 0.6, mood: 'effort', lean: 0.08 }, t, 1); else walkPose(A[0], 1, col[0]);
  // 1: carga tablas de un lado al otro
  if (A[1].done) { const u = (((t - A[1].ts - A[1].dur) * 0.5) % 1), x = AX + lerp(-4.0, -2.9, u < 0.5 ? u * 2 : 2 - u * 2), dir = u < 0.5 ? 1 : -1;
    show(col[1], { x, z: -0.3, face: dir * (PI / 2 - 0.4), walk: 1, phase: t * 1.9, look: V(x + dir * 1.5, 1.3, 3), handR: V(x + 0.15 * dir, 1.2, -0.05), wR: 1, handL: V(x - 0.15 * dir, 1.1, -0.05), wL: 1, mood: 'neutral' }, t, 2);
    plank.visible = true; plank.position.set(x, 1.2, -0.05); plank.rotation.set(0, 0, 0.12); } else walkPose(A[1], 2, col[1]);
  // 2: serrucha un tronco
  if (A[2].done) show(col[2], { x: AX + 2.9, z: 1.4, face: 0.4, look: toCam(AX + 3.1, 1.2), handR: V(AX + 3.3 + 0.15 * Math.sin(t * 8), 0.7, 1.8), wR: 1, handL: V(AX + 3.1, 0.75, 1.8), wL: 0.9, mood: 'effort', lean: 0.2 }, t, 3); else walkPose(A[2], 3, col[2]);
  // 3: revuelve la olla de la fogata
  if (A[3].done) show(col[3], { x: AX + 1.9, z: 0.9, face: -0.5, look: V(AX + 1.4, 0.7, 2.5), handR: V(AX + 1.55 + 0.1 * Math.sin(t * 4), 0.75, 0.6), wR: 1, handL: V(AX + 2.2, 1.0, 1.1), wL: 0.5, mood: t >= c[3] ? 'worried' : 'happy' }, t, 4); else walkPose(A[3], 4, col[3]);
  // 4: mira y festeja
  if (A[4].done) show(col[4], { x: AX - 3.3, z: 1.0, face: 0.5, look: toCam(AX - 3.3, 1.5), handR: talk(t, AX - 3.3, 1.0, 1, 4), wR: 0.5, handL: talk(t, AX - 3.3, 1.0, -1, 5), wL: 0.4, ...moodAt(t, [[0, 'neutral'], [T.gob, 'happy'], [c[3], 'worried']]) }, t, 5); else walkPose(A[4], 5, col[4]);
  // White: llega, es presentado, y se da cuenta de que faltan provisiones
  const leave = c[3] - 0.05;
  if (!A[5].done && t < leave) walkPose(A[5], 9, white);
  else if (t < leave) show(white, { x: WX, z: 0.3, face: 0.3, y: hop(t, T.gob, 0.14), look: toCam(WX, 1.5), squash: breathe(t), handR: V(WX + 0.5, 1.2 + 0.05 * Math.sin(t * 5), 0.55), wR: win(t, T.gob - 0.3, leave, 0.3), handL: talk(t, WX, 0.3, -1, 1), wL: 0.5, ...moodAt(t, [[0, 'neutral'], [T.gob, 'happy']]) }, t, 9);
  else {
    const to = go(t, leave, leave + 0.45, WX, WX - 0.5, 0.5), arrivedB = t > leave + 0.5, zz = lerp(0.3, 0.6, prog(t, leave, leave + 0.45));
    show(white, { ...to, z: zz, face: arrivedB ? lerp(to.face, -0.6, prog(t, leave + 0.5, leave + 0.7)) : to.face, look: arrivedB ? V(AX - 1.8, 0.75, 1.5) : to.look, squash: to.squash * breathe(t), handR: V(to.x + 0.1, 1.9, 0.9), wR: win(t, T.prov - 0.1, CUT_B, 0.2), handL: V(to.x - 0.1, 1.9, 0.9), wL: win(t, T.prov - 0.1, CUT_B, 0.2), y: hop(t, T.prov - 0.1, 0.12), ...moodAt(t, [[0, 'happy'], [c[3], 'worried'], [T.prov, 'surprised']]) }, t, 9);
  }
  white.head.getWorldPosition(H.w); focus = tv(AX + 1, 1.4, 0);
  flames.forEach((f, i) => { f.m.scale.set(1, 1 + 0.25 * Math.sin(t * 13 + i * 2), 1); f.m.rotation.z = 0.08 * Math.sin(t * 9 + i); });
  cradle.rotation.z = 0.05 * Math.sin(t * 3);
}

// gancho (0 s): los colonos trabajan y se esfuman uno por uno en una nube
const VAN = [0.95, 1.15, 1.3, 1.75, 1.95];       // col[0], col[2], col[3], col[4], col[1]
const hookOrder = [0, 2, 3, 4, 1];
const hookPuffs = [k.puffs(6), k.puffs(6), k.puffs(6), k.puffs(6), k.puffs(6)];
function poseHook(t) {
  const hammer = Math.max(0, Math.sin(t * 9));
  const P = [
    { x: AX + 3.85, z: 0.2, face: -0.6, look: V(AX + 4.8, 1.0, -1.4), handR: V(AX + 4.25, 1.05 + 0.4 * hammer, -0.4), wR: 1, handL: V(AX + 4.1, 0.95, -0.5), wL: 0.6, mood: 'effort', lean: 0.08 },
    { x: AX - 3.2 + 0.3 * Math.sin(t * 2.2), z: -0.3, face: 0.5, walk: 1, phase: t * 1.9, look: toCam(AX - 3.2, 1.3), handR: V(AX - 3.05 + 0.3 * Math.sin(t * 2.2), 1.2, -0.05), wR: 1, handL: V(AX - 3.35 + 0.3 * Math.sin(t * 2.2), 1.1, -0.05), wL: 1, mood: 'neutral' },
    { x: AX + 2.9, z: 1.4, face: 0.4, look: toCam(AX + 3.1, 1.2), handR: V(AX + 3.3 + 0.15 * Math.sin(t * 8), 0.7, 1.8), wR: 1, handL: V(AX + 3.1, 0.75, 1.8), wL: 0.9, mood: 'effort', lean: 0.2 },
    { x: AX + 1.9, z: 0.9, face: -0.3, look: toCam(AX + 1.9, 1.4), handR: V(AX + 1.55 + 0.1 * Math.sin(t * 4), 0.75, 0.6), wR: 1, handL: talk(t, AX + 1.9, 0.9, -1, 2), wL: 0.5, mood: 'happy' },
    { x: AX - 2.25, z: 1.0, face: 0.4, look: toCam(AX - 2.25, 1.5), handR: talk(t, AX - 2.25, 1.0, 1, 4), wR: 0.5, handL: talk(t, AX - 2.25, 1.0, -1, 5), wL: 0.4, mood: 'happy' },
  ];
  hookOrder.forEach((ci, j) => {
    const tv0 = VAN[j], p = P[ci];
    if (t < tv0) { show(col[ci], { ...p, y: hop(t, tv0 - 0.4, 0.18), ...(t > tv0 - 0.4 ? { mood: 'surprised', look: toCam(p.x, 1.5), face: 0.2 } : {}) }, t, ci + 1);
      if (ci === 1) { plank.visible = true; plank.position.set(p.x, 1.2, -0.05); plank.rotation.set(0, 0, 0.12); } }
    hookPuffs[j](t, tv0 - 0.05, p.x - 0.3, p.z, 1, 0.5); hookPuffs[j](t, tv0 + 0.05, p.x + 0.3, p.z, -1, 0.9);
    k.glyphAt(sparks[j], V(p.x, 1.4, p.z), 0.1, 0.2 + 0.6 * prog(t, tv0, tv0 + 0.6), popIn(t, tv0, tv0 + 0.6, 0.15) * 0.9, t * 3 + j);
  });
  flames.forEach((f, i) => { f.m.scale.set(1, 1 + 0.25 * Math.sin(t * 13 + i * 2), 1); f.m.rotation.z = 0.08 * Math.sin(t * 9 + i); });
  focus = tv(AX + 1, 1.4, 0);
}

function poseC1(t) {
  // gancho: la colonia vacía, la palabra que se talla letra por letra delante del gobernador, y nadie más
  boardMesh.userData.set(Math.min(8, Math.floor(9 * prog(t, CUT_H + 0.25, T.poste0 + 0.1))));
  oakMesh.userData.set(0);
  // White: junto al poste (asombrado) → camina al medio de la colonia vacía → vuelve a leer la palabra
  const PX0 = POSTX - 1.0, PX1 = CX - 0.3, ZP = 0.6, ZM = 1.0;
  let p;
  if (t < T.queda + 0.1) p = { x: PX0, z: ZP, face: 0.75, look: V(POSTX, 1.62, 1.6), y: hop(t, T.poste0 - 0.1, 0.14), handR: V(PX0 + 0.1, 1.3, ZP + 0.35), wR: win(t, T.tallada0, T.queda, 0.2) * 0.7, ...moodAt(t, [[0, 'surprised'], [T.poste0, 'worried']]) };
  else if (t < T.ni + 0.6) { const g = go(t, T.queda + 0.1, T.ni + 0.2, PX0, PX1, 0.5); p = { ...g, z: lerp(ZP, ZM, prog(t, T.queda + 0.1, T.ni + 0.2)), look: t > T.nadie0 ? toCam(g.x, 1.5) : g.look, mood: 'worried' }; if (t > T.ni + 0.2) { p.face = 0.15; p.look = toCam(PX1, 1.5); } }
  else if (t < T.solo2 - 0.1) p = { x: PX1, z: ZM, face: 0.1, look: toCam(PX1, 1.5), handR: V(PX1 + 0.55, 1.45 + 0.05 * Math.sin(t * 6), ZM + 0.3), wR: 1, handL: V(PX1 - 0.55, 1.45 + 0.05 * Math.sin(t * 6 + 1), ZM + 0.3), wL: 1, y: hop(t, T.ni + 0.6, 0.1), mood: 'worried' };
  else { const g = go(t, T.solo2 - 0.1, T.solo2 + 0.9, PX1, PX0, 0.5); const arrived = t > T.solo2 + 0.95;
    p = { ...g, z: lerp(ZM, ZP, prog(t, T.solo2 - 0.1, T.solo2 + 0.9)), face: arrived ? 0.75 : g.face, look: arrived ? (t > T.mensaje - 0.3 ? toCam(PX0, 1.5) : V(POSTX, 1.62, 1.6)) : g.look, handR: V(PX0 + 0.45, 1.55, ZP + 0.2), wR: arrived ? win(t, T.solo2 + 1.0, c[2], 0.2) : 0, ...moodAt(t, [[0, 'worried'], [T.mensaje - 0.3, 'surprised']]) }; }
  show(white, p, t, 9);
  white.head.getWorldPosition(H.w);
  focus = tv(CX + 1, 1.4, 0);
  // signos de pregunta sobre su cabeza en "ni una explicación"
  qMarks.slice(0, 3).forEach((m, i) => k.glyphAt(m, white.root.position, [-0.7, 0, 0.7][i], 1.75 + [0, 9, 0][i] + 0.06 * Math.sin(t * 5 + i), 0 * popIn(t, T.ni + 0.1 * i, T.solo2 - 0.1), 0.15 * Math.sin(t * 4 + i)));
  // el tablero brilla en "como un mensaje"
  k.glyphAt(bang, V(POSTX, 2.05, POSTZ), 0.75, 0.1, popIn(t, T.mensaje - 0.2, c[2] + 0.1), 0.1 * Math.sin(t * 7));
  const lv = t >= 0; leaves.forEach((m, i) => { const d = m.userData, u = (t * d.sp * 0.25 + d.off) % 1; m.position.set(CX + 7 - 14 * u, d.y + 0.3 * Math.sin(t * 3 + i), d.z); m.rotation.set(t * 6 + i, t * 4, t * 5); m.visible = lv; });
  windLines.forEach((m, i) => { const d = m.userData, u = (t * d.sp * 0.4 + d.off) % 1; m.position.set(CX + 7 - 14 * u, d.y, 0.9 + 0.1 * i); m.material.opacity = 0.35 * Math.sin(PI * u); });
  // chispas de tallado mientras aparecen las letras
  const s0 = CUT_H + 0.25;
  sparks.forEach((m, i) => { const kk = (t > s0 - 0.05 && t < T.poste0 + 0.4) ? popIn(t, s0 + 0.22 * i, s0 + 0.7 + 0.22 * i) : 0; k.glyphAt(m, V(POSTX, 1.62, POSTZ + 0.2), [-0.5, 0.3, -0.2, 0.55, 0.0, 0.15][i], [0.3, 0.35, -0.3, -0.2, 0.55, 0.0][i], kk * 0.7, t * 2 + i); });
  // al final de la frase 2 las letras laten como un mensaje
  if (t > T.mensaje - 0.2) boardMesh.scale.setScalar(1 + 0.06 * Math.max(0, Math.sin((t - T.mensaje) * 9)));
}

function poseSea1(t) {
  const u = lin(t, CUT_B, CUT_D), x = lerp(BX - 1.5, BX + 1.5, u);
  poseShip(whiteShip, t, x, -2.0, { rock: 0.05, bob: 0.1 });
  const dk = 1.05 + 0.1 * Math.sin(t * 1.9 - 2.0) + 0.02;
  show(white, { x: x + 1.55, z: -1.2, y: dk, face: 0.55, look: V(x + 4, dk + 1.2, 3), squash: breathe(t), tilt: 0.05 * Math.sin(t * 1.9), handR: V(x + 1.95, dk + 1.3, -0.9), wR: win(t, T.cruza - 0.2, CUT_D, 0.25), handL: talk(t, x + 1.55, -1.2, -1, 3), wL: 0.4, mood: 'neutral' }, t, 9);
  show(sailor, { x: x - 0.4, z: -1.2, y: dk, face: 0.2, look: toCam(x, 1.7), squash: breathe(t, 2), handL: V(x - 0.2, dk + 1.0, -1.0), wL: 0.5, mood: 'happy' }, t, 8);
  white.head.getWorldPosition(H.w); focus = white.root.position.clone();
  // salpicaduras
  for (let i = 0; i < 4; i++) { const m = smokeP[i], s = (t * 1.4 + i / 4) % 1; m.visible = true; m.position.set(x - 1.9 - 0.9 * s, 0.1 + 0.15 * Math.sin(s * PI), -1.0 + 0.2 * i); m.scale.setScalar(0.6 + 0.5 * s); m.material.opacity = 0.6 * (1 - s); }
}

const DOCK = { a: [DX - 4.6, -4.4], b: [DX + 4.8, -4.8] };
function poseD(t) {
  poseShip(dockA, t, DOCK.a[0], DOCK.a[1], { rock: 0.03, bob: 0.06 }); poseShip(dockB, t, DOCK.b[0], DOCK.b[1], { rock: 0.03, bob: 0.07, flip: true });
  // armada cruzando al fondo, con cañonazos
  const ax = [lerp(DX - 7.5, DX + 3.5, lin(t, CUT_D - 0.4, c[4])), lerp(DX - 11, DX + 0.5, lin(t, CUT_D - 0.4, c[4]))];
  poseShip(armada[0], t, ax[0], -9.5, { rock: 0.05, bob: 0.1 }); poseShip(armada[1], t, ax[1], -11.0, { rock: 0.05, bob: 0.1 });
  const shots = [T.guerra + 0.1, T.espana + 0.3, T.demora - 0.1, T.tres2 + 0.05];
  flashes.forEach((m, i) => { const u = t - shots[i], on = u > 0 && u < 0.35 ? Math.sin(PI * u / 0.35) : 0, sh = armada[i % 2], px = sh.position.x + 1.2 + 0.2 * i, py = 0.8 + 0.1 * i; k.glyphAt(m, V(px, py, sh.position.z), 0, 0, on * 1.1, u * 8); });
  puffs[0](t, shots[0], ax[0] + 1.3, -9.2, 1, 1.0); puffs[1](t, shots[1], ax[1] + 1.2, -10.8, 1, 1.0); puffs[2](t, shots[2], ax[0] + 1.3, -9.2, 1, 1.0); puffs[3](t, shots[3], ax[1] + 1.2, -10.8, 1, 1.0);
  // año
  const Y1 = T.espana + 0.35, Y2 = T.demora + 0.1, Y3 = T.tres2 + 0.2;
  drawYear(t < Y1 ? '1587' : t < Y2 ? '1588' : t < Y3 ? '1589' : '1590');
  const pulse = 1 + 0.12 * Math.max(...[Y1, Y2, Y3].map(y => t > y ? Math.exp(-8 * (t - y)) : 0));
  yearBoard.scale.setScalar(pulse);
  // White impaciente en el muelle; el capitán le muestra la guerra
  const pace = (Math.sin(t * 1.6) * 0.5 + 0.5);
  show(white, { x: DX - 1.2 + 0.25 * pace * win(t, T.espana, T.tres2 - 0.3, 0.3), z: 1.6, y: 0.6, face: -0.5, look: toCam(DX - 1.2, 1.7), squash: breathe(t), handR: V(DX - 1.0, 0.6 + 2.0, 1.9), wR: win(t, T.guerra - 0.2, T.tres2 + 0.5, 0.3), handL: talk(t, DX - 1.2, 1.6, -1, 3).setY(0.6 + 1.0), wL: 0.6, ...moodAt(t, [[0, 'worried'], [T.espana, 'surprised'], [T.demora - 0.2, 'angry'], [T.tres2, 'worried']]) }, t, 9);
  show(captain, { x: DX - 3.0, z: 1.3, y: 0.6, face: 0.4, look: toCam(DX - 3.0, 1.7), squash: breathe(t, 3), handR: V(DX - 2.6, 0.6 + 1.4, 1.5), wR: win(t, T.guerra - 0.2, T.demora, 0.2), handL: talk(t, DX - 3.0, 1.3, -1, 4).setY(0.6 + 1.0), wL: 0.5, ...moodAt(t, [[0, 'neutral'], [T.guerra, 'surprised'], [T.tres2, 'worried']]) }, t, 7);
  white.head.getWorldPosition(H.w); focus = tv(DX, 1.4, 0);
}

function poseC(t) {
  // llegada de White (barco) y entrada a la colonia vacía
  const ships = t >= c[4] && t < SHIPC + 0.6;
  const sx = lerp(CX - 9.0, CX - 4.6, lin(t, c[4] - 0.2, T.regresa - 0.1));
  shipC.visible = ships; if (ships) poseShip(shipC, t, sx, -8.2, { flip: false, rock: 0.04 });
  const hx = (x, s) => x;
  leaves.forEach((m, i) => { const d = m.userData, u = (t * d.sp * 0.25 + d.off) % 1; m.position.set(CX + 7 - 14 * u, d.y + 0.3 * Math.sin(t * 3 + i), d.z); m.rotation.set(t * 6 + i, t * 4, t * 5); m.visible = true; });
  windLines.forEach((m, i) => { const d = m.userData, u = (t * d.sp * 0.4 + d.off) % 1; m.position.set(CX + 7 - 14 * u, d.y, 0.9 + 0.1 * i); m.material.opacity = 0.35 * Math.sin(PI * u); });
  const writing = Math.floor(8 * prog(t, T.croa - 0.0, T.croa + 0.9)), writingTree = Math.floor(3 * prog(t, T.cro - 0.05, T.cro + 0.3));
  boardMesh.userData.set(t >= T.croa - 0.05 ? writing : 0); oakMesh.userData.set(t >= T.cro - 0.05 ? writingTree : 0);
  if (t >= c[8] || t >= CUT_C2) { boardMesh.userData.set(8); oakMesh.userData.set(3); }
  if (t >= CUT_C2) { // cierre: el gobernador junto al poste, mira la palabra y se encoge de hombros
    const x = POSTX - 1.0, z = 0.6, sh = win(t, T.nadie - 0.1, END + 1, 0.25);
    show(white, { x, z, face: t < T.respuesta ? 0.75 : 0.3, look: t < T.respuesta ? V(POSTX, 1.62, 1.6) : toCam(x, 1.5), squash: breathe(t),
      handR: t < T.nadie - 0.1 ? V(x + 0.45, 1.55, z + 0.2) : V(x + 0.55, 1.45 + 0.04 * Math.sin(t * 5), z + 0.3), wR: Math.max(win(t, T.aquella, T.respuesta, 0.2) * 0.9, sh),
      handL: V(x - 0.55, 1.45 + 0.04 * Math.sin(t * 5 + 1), z + 0.3), wL: sh, y: hop(t, T.nadie, 0.1), ...moodAt(t, [[0, 'worried'], [T.nadie, 'surprised'], [T.sabe + 0.4, 'worried']]) }, t, 9);
    white.head.getWorldPosition(H.w); focus = tv(CX + 2.5, 1.4, 0); return; }
  const dk = 1.05 + 0.04 * Math.sin(t * 1.9 - 8.2);
  const PX0 = POSTX - 1.0, ZP = 0.6, OX = POSTX + 0.6;
  let p;
  if (t < SHIPC) { // en cubierta, mirando la costa con la mano en la frente
    p = { x: sx + 1.3, z: -8.0, y: dk, face: 0.5, look: V(CX + 3, 1.5, 2), squash: breathe(t), handR: V(sx + 1.65, dk + 1.35, -7.7), wR: win(t, T.regresa - 0.2, SHIPC, 0.25), handL: talk(t, sx + 1.3, -8.0, 1, 2), wL: 0.4, ...moodAt(t, [[0, 'neutral'], [T.regresa, 'happy'], [SHIPC - 0.3, 'neutral']]) };
    show(white, p, t, 9); show(sailor, { x: sx - 0.6, z: -8.0, y: dk, face: 0.3, look: toCam(sx - 0.6, 1.7), handR: V(sx - 0.4, dk + 1.0, -7.8), wR: 0.5, mood: 'happy', squash: breathe(t, 2) }, t, 8);
  } else if (t < c[7]) { // playa → empalizada → ruinas → poste → árbol
    const KEYS = [[SHIPC, CX + 5.0, -4.6], [T.silencio - 0.3, CX + 5.0, -4.6], [T.silencio + 0.2, CX + 4.4, -4.4], [T.raro + 0.2, CX + 4.4, -4.4],
      [T.empal - 0.35, CX + 4.4, 0.5], [T.sigue + 0.6, CX + 1.4, 1.2], [T.casas + 0.4, CX - 0.4, 1.3], [CW, CX - 0.4, 1.3],
      [T.voz7 - 0.05, PX0, ZP], [T.croa + 0.75, PX0, ZP], [T.arbol + 0.45, OX, ZP], [c[7], OX, ZP]];
    const r = route(t, KEYS, 0.55);
    p = { ...r, squash: breathe(t), ...moodAt(t, [[0, 'neutral'], [T.silencio, 'worried'], [T.pero5, 'sly'], [T.empal, 'surprised'], [T.casas, 'worried'], [T.poste, 'surprised'], [T.croa + 0.4, 'worried'], [T.cro, 'surprised']]) };
    if (!r.walk) {
      if (t < T.empal) { p.face = 0.25; p.look = t > T.pero5 - 0.1 ? toCam(r.x, 1.5) : V(CX - 2, 1.5, 2); p.handR = V(r.x + 0.4, 1.75, r.z + 0.25); p.wR = win(t, T.silencio, T.pero5 - 0.1, 0.25) * 0.9; p.handL = talk(t, r.x, r.z, -1, 3); p.wL = win(t, T.pero5, T.empal, 0.2) * 0.5; p.y = hop(t, T.pero5, 0.1); }
      else if (t < CW) { p.face = -0.35; p.look = t > T.senales - 0.2 ? toCam(r.x, 1.5) : V(CX - 2.2, 0.6, -1.2); p.crouch = 0.35 * win(t, T.desarm - 0.2, T.senales - 0.2, 0.25);
        p.handR = V(r.x + 0.5, 1.45, r.z + 0.3); p.wR = win(t, T.senales, CW, 0.2); p.handL = V(r.x - 0.5, 1.45, r.z + 0.3); p.wL = win(t, T.senales, CW, 0.2); p.y = hop(t, T.senales, 0.08); }
      else if (t < T.croa + 0.75) { p.face = 0.75; p.look = V(POSTX, 1.62, 1.6); p.y = hop(t, T.poste + 0.05, 0.12); p.handR = V(r.x + 0.1, 1.45, r.z + 0.35); p.wR = win(t, T.poste + 0.1, T.croa + 0.7, 0.25) * 0.9; }
      else { p.face = 0.7; p.look = t > T.cro + 0.5 ? toCam(r.x, 1.5) : V(OAKX, 1.4, OAKZ); p.y = hop(t, T.cro, 0.12); p.handR = V(r.x + 0.3, 1.35, r.z + 0.3); p.wR = win(t, T.letras - 0.2, T.cro + 0.4, 0.2) * 0.9; }
    }
    show(white, p, t, 9);
  } else { // F8: junto al árbol, señala la isla vecina, se decepciona
    const r = route(t, [[c[7], OX, ZP], [c[7] + 0.9, CX + 5.6, -2.8], [END, CX + 5.6, -2.8]], 0.55), x = r.x, z = r.z, pt = win(t, T.vecina - 0.3, T.nunca - 0.1, 0.25);
    p = { ...r, face: r.walk ? r.face : 0.6, look: r.walk ? r.look : (t < T.cree - 0.1 ? V(CX + 9.5, 1.5, -12) : toCam(x, 1.5)), squash: breathe(t),
      handR: V(x + 0.6, 1.8, z - 0.2), wR: pt, handL: talk(t, x, z, -1, 3), wL: win(t, T.cree, T.nunca, 0.2) * 0.5,
      crouch: 0.12 * win(t, T.encuentra, END, 0.3), y: hop(t, T.cree, 0.1), ...moodAt(t, [[0, 'neutral'], [T.cree, 'happy'], [T.nunca, 'worried']]) };
    show(white, p, t, 9);
  }
  white.head.getWorldPosition(H.w); focus = white.root.position.clone().setY(1.4);
}

const ATK = T.otra1 + 0.35;
function poseF(t) {
  const u0 = t - CUT_F;
  const spots = [FX - 1.2, FX - 2.2, FX - 3.2];
  const atk = prog(t, ATK - 0.15, ATK + 0.2), flee = t >= ATK + 0.35;
  [col[0], col[1], col[3]].forEach((m, i) => {
    if (!flee) { const p = go(t, CUT_F - 0.1, CUT_F + 1.4 + 0.15 * i, FX - 4.0 - i * 0.9, spots[i], 0.5); const arrived = t > CUT_F + 1.7 + 0.15 * i;
      show(m, { ...p, z: 0.5 + 0.35 * i, face: arrived ? lerp(p.face, 0.5, prog(t, CUT_F + 1.7, CUT_F + 2.1)) : p.face, y: hop(t, T.nativos + 0.15 * i, 0.15), handR: arrived ? V(spots[i] + 0.35, 1.7 + 0.12 * Math.sin(t * 9 + i), 0.9 + 0.35 * i) : undefined, wR: arrived ? 1 : 0, ...moodAt(t, [[0, 'neutral'], [CUT_F + 1.7, 'happy'], [ATK - 0.1, 'surprised']]) }, t, i + 1);
    } else { const f = go(t, ATK + 0.35, ATK + 1.4, spots[i], FX - 9.5 - i * 0.6, 0.78); show(m, { ...f, z: 0.5 + 0.35 * i, mood: 'surprised', crouch: 0.1 }, t, i + 1); }
  });
  villagers.forEach((m, i) => {
    const x = FX + 0.1 + 1.3 * i, z = 0.2 + 0.1 * (i % 2);
    const base = { x, z, face: -0.5 + 0.3 * i * 0.3, look: toCam(x, 1.5), y: hop(t, T.nativos + 0.1 * i, 0.16) };
    if (!flee || t < ATK + 0.05) {
      if (t < ATK - 0.1) show(m, { ...base, handR: V(x - 0.3, 1.7 + 0.12 * Math.sin(t * 9 + i), z + 0.3), wR: win(t, CUT_F + 1.0, ATK - 0.1, 0.25), handL: talk(t, x, z, -1, i), wL: 0.4, ...moodAt(t, [[0, 'neutral'], [CUT_F + 1.4, 'happy']]) }, t, i + 5);
      else show(m, { ...base, face: -0.9, lean: -0.2, handR: V(x - 0.45, 1.3, z + 0.35), wR: 1, handL: V(x - 0.2, 1.2, z + 0.4), wL: 1, mood: 'angry', y: 0 }, t, i + 5);
    } else show(m, { ...base, face: -0.9, lean: -0.1, handR: V(x - 0.5, 1.9, z + 0.3), wR: 1, mood: 'angry', y: hop(t, ATK + 0.5 + 0.1 * i, 0.12) }, t, i + 5);
  });
  // flechas (solo vuelan por encima, no pegan en nadie)
  arrows.forEach((g, i) => { const s = ATK + 0.05 + i * 0.28, u = (t - s) / 0.9; g.visible = u > 0 && u < 1; if (!g.visible) return; g.position.set(lerp(FX + 4.5, FX - 8, u), 2.4 + 0.5 * Math.sin(PI * u) + 0.15 * i - 0.5 * u, 0.4 + 0.25 * i); g.rotation.z = 0.12 * (1 - 2 * u); });
  cflames.forEach((f, i) => { f.m.scale.set(1, 1 + 0.25 * Math.sin(t * 13 + i * 2), 1); });
  // brillitos de amistad, signos de alarma
  const sp = win(t, CUT_F + 1.8, T.otra1 + 0.4, 0.2);
  sparks.forEach((m, i) => k.glyphAt(m, V(FX - 0.3, 1.6, 0.9), [-0.9, 0.3, -0.5, 0.8, 0, 0.55][i], [0.4, 0.55, -0.1, 0.1, 0.9, -0.2][i], sp > 0.05 ? popIn(t, CUT_F + 1.9 + 0.1 * i, T.otra1 + 0.3) * (0.6 + 0.4 * Math.sin(t * 9 + i)) : 0, t * 2 + i));
  k.glyphAt(bang2, V(FX - 1.6, 2.1, 0.9), 0, 0, popIn(t, ATK + 0.1, ATK + 1.2), 0.1 * Math.sin(t * 9));
  focus = tv(FX, 1.4, 0);
}

function poseSea2(t) {
  const x = BX - 0.2 + 0.3 * Math.sin(t * 0.6), roll = 0.13 * Math.sin(t * 1.5);
  rowboat.position.set(x, 0.12 * Math.sin(t * 1.8) + 0.12, 0.2); rowboat.rotation.z = roll; rowboat.visible = true;
  oars.forEach((o, i) => { o.rotation.z = 0.35 * Math.sin(t * 2.6 + i * 0.3); o.rotation.y = 0.2 * Math.sin(t * 2.6 + i * 0.3); });
  const dk = rowboat.position.y + 0.1;
  show(col[1], { x: x - 0.45, z: 0.35, y: dk, face: 0.5, look: V(x + 4, 1.5, 5), squash: breathe(t), crouch: 0.35, handR: V(x - 0.1, dk + 0.55 + 0.2 * Math.sin(t * 2.6), 0.55), wR: 1, handL: V(x - 0.1, dk + 0.55 + 0.2 * Math.sin(t * 2.6 + 0.3), 0.1), wL: 1, mood: 'worried' }, t, 2);
  show(col[0], { x: x + 0.45, z: 0.3, y: dk, face: -0.4, look: toCam(x + 0.4, 1.5), squash: breathe(t, 2), crouch: 0.35, handR: V(x + 0.7, dk + 1.1, 0.6), wR: 0.8 + 0.2 * Math.sin(t * 5), handL: V(x + 0.25, dk + 0.9, 0.6), wL: 0.5, mood: 'surprised', tilt: 0.1 * Math.sin(t * 3) }, t, 1);
  rain.forEach((m, i) => { const d = m.userData, u = (t * d.sp * 0.2 + d.off) % 1; m.visible = true; m.position.set(BX + d.x + 0.4 * u, 6.5 - 7 * u, d.z); m.rotation.z = 0.12; });
  focus = tv(x, 1.2, 0);
}

function poseE(t) {
  const u = t - CUT_E;
  // arqueóloga: cepilla la zanja y levanta la cerámica
  const brushing = Math.sin(t * 7), found = back(lin(t, T.hallaron, T.hallaron + 0.4));
  show(archaeo, { x: EX - 0.2, z: -1.05, face: 0.25, look: t > T.ceramica + 0.6 ? toCam(EX - 0.2, 1.4) : V(EX + 0.1, 0.2, -0.3), crouch: t > T.ceramica + 0.6 ? 0 : 0.5, lean: t > T.ceramica + 0.6 ? 0 : 0.25, squash: breathe(t), handR: V(EX + 0.05 + 0.18 * brushing, 0.15, -0.5), wR: t > T.ceramica + 0.6 ? 0 : 1, handL: t > T.ceramica + 0.6 ? V(EX - 0.45, 1.25 + 0.05 * Math.sin(t * 3), -0.6) : V(EX - 0.45, 0.3, -0.6), wL: 1, ...moodAt(t, [[0, 'neutral'], [T.hallaron, 'surprised'], [T.pero, 'neutral']]) }, t, 6);
  brush.position.set(EX + 0.05 + 0.18 * brushing, 0.22, -0.5); brush.rotation.z = 0.5; brush.visible = t < T.ceramica + 0.6;
  magnifier.visible = t > T.ceramica + 0.6; magnifier.position.set(EX - 0.45, 1.3 + 0.05 * Math.sin(t * 3), -0.5);
  // el segundo excavador cava al fondo
  const dig = Math.max(0, Math.sin(t * 5));
  show(digger, { x: EX + 3.0, z: -0.6, face: -0.6, look: toCam(EX + 3, 1.4), lean: 0.2 * dig, handR: V(EX + 2.7, 0.7 + 0.2 * dig, -0.2), wR: 1, handL: V(EX + 2.8, 0.9, -0.2), wL: 1, mood: 'effort' }, t, 7);
  shards.forEach((m, i) => { const d = m.userData, s = lin(t, T.hallaron - 0.2 + 0.1 * i, T.hallaron + 0.7 + 0.1 * i); m.visible = s > 0; if (!m.visible) return; const arc = Math.sin(PI * Math.min(s * 1.3, 1)); m.position.set(EX + 0.3 + d.dx * 0.5 + 0.4 * s * (i % 2 ? 1 : -1), 0.05 + 0.5 * arc * (0.5 + 0.1 * i), -0.1 + 0.2 * (i % 3)); m.rotation.set(s * 5, s * 7, d.a); if (s >= 1) { m.position.y = 0.04; m.position.x = EX + 0.3 + (i - 2.5) * 0.4; m.position.z = -0.1 + 0.15 * (i % 2); m.rotation.set(0, d.a, 0); } });
  const pot = popIn(t, T.ceramica - 0.1, END + 1); potG.visible = pot > 0.01; potG.position.set(EX + 0.9, 0, 0.9); potG.scale.setScalar(Math.max(pot, 0.001) * 1.2);
  sparks.forEach((m, i) => k.glyphAt(m, V(EX + 0.9, 0.5, 1.0), [-0.5, 0.45, -0.3, 0.6, 0, 0.2][i], [0.55, 0.65, 0.1, 0.2, 0.95, -0.1][i], popIn(t, T.ceramica + 0.05 * i, T.pero - 0.1) * (0.6 + 0.4 * Math.sin(t * 9 + i)), t * 2 + i));
  // comerciante del futuro cruzando con su cerámica
  const tu = lin(t, T.pero - 0.3, c[10] - 0.1), tx = lerp(EX + 0.2, EX + 2.0, tu);
  trader.root.visible = t > T.pero - 0.3;
  if (trader.root.visible) { show(trader, { x: tx, z: -2.4, face: PI / 2 - 0.35, walk: 1, phase: tx / 0.92, look: V(tx + 1.5, 1.3, 3), handR: V(tx + 0.3, 1.0, -2.15), wR: 1, handL: V(tx - 0.2, 0.9, -2.15), wL: 1, mood: 'happy' }, t, 3);
    potSmall.visible = true; potSmall.position.set(tx + 0.28, 1.12, -2.1); sack.visible = true; sack.position.set(tx - 0.3, 1.0, -2.7); }
  k.glyphAt(qMarks[0], V(tx, 1.9, -2.4), 0.45, 0, trader.root.visible ? popIn(t, T.comerc - 0.1, c[10] - 0.1) : 0, 0.15 * Math.sin(t * 5));
  focus = tv(EX, 1.0, 0);
}

function poseEnd(t) { // colonia vacía del final: signos de pregunta sobre el poste
  const q = popIn(t, T.nadie, END + 2) * 1.6;
  qMarks.slice(0, 3).forEach((m, i) => k.glyphAt(m, V(POSTX, 2.7, POSTZ), [-0.7, 0, 0.7][i], [0, 0.3, 0][i] + 0.06 * Math.sin(t * 5 + i), q * 1.5, 0.15 * Math.sin(t * 4 + i)));
}

const shipA1 = galleon({ scale: 1 }), shipA2 = galleon({ scale: 0.8 }), shipC = galleon({ scale: 1 });

function frame(t) {
  for (const a of ALL) a.root.visible = false;
  plank.visible = false; sack.visible = false; potSmall.visible = false; magnifier.visible = false; brush.visible = false; trader.root.visible = false;
  rowboat.visible = false; shipA1.visible = shipA2.visible = shipC.visible = false; potG.visible = false;
  arrows.forEach(g => { g.visible = false; }); shards.forEach(m => { m.visible = false; }); leaves.forEach(m => { m.visible = false; }); smokeP.forEach(m => { m.visible = false; });
  sparks.forEach(m => { m.visible = false; }); qMarks.forEach(m => { m.visible = false; }); flashes.forEach(m => { m.visible = false; }); bang.visible = bang2.visible = false;
  rain.forEach(m => { m.visible = false; });
  for (const g of [whiteShip, dockA, dockB, shipA1, shipA2, shipC, ...armada]) g.visible = false;
  boardMesh.scale.setScalar(1);
  walkA.root.visible = inA(t); walkD.forEach(w => { w.root.visible = inD(t); }); walkF.root.visible = inF(t);
  if (inA(t)) poseA(t);
  if (inHook(t)) poseHook(t);
  if (inC1(t)) poseC1(t);
  if (inSea1(t)) poseSea1(t);
  if (inD(t)) poseD(t);
  if (inC(t)) poseC(t);
  if (inF(t)) poseF(t);
  if (inSea2(t)) poseSea2(t);
  if (inE(t)) poseE(t);
  if (t >= CUT_C2) poseEnd(t);
  // signos
  if (inC(t) && t >= T.poste && t < T.croa) k.glyphAt(bang, V(POSTX - 0.8, 2.6, 0.2), 0, 0, popIn(t, T.poste + 0.05, T.croa), 0.1 * Math.sin(t * 7));
  if (inC(t) && t >= T.raro + 0.25 && t < T.empal) qMarks.slice(0, 2).forEach((m, i) => k.glyphAt(m, white.root.position, [-0.55, 0.55][i], 1.75 + 0.1 * i, popIn(t, T.raro + 0.3 + 0.1 * i, T.empal), 0.15 * Math.sin(t * 5 + i)));
  if (inC(t) && t >= T.nunca && t < c[8]) qMarks.slice(0, 2).forEach((m, i) => k.glyphAt(m, white.root.position, [-0.4, 0.4][i], 2.1 + 0.2 * i, popIn(t, T.nunca + 0.1 * i, c[8] - 0.05), 0.15 * Math.sin(t * 5 + i)));
  if (inSea2(t)) qMarks.slice(0, 3).forEach((m, i) => { const base = inSea2(t) ? V(BX, 2.6, 0.6) : V(FX - 4.2, 2.6, 0.6); k.glyphAt(m, base, [-0.8, 0, 0.8][i], [0, 0.3, 0][i] + 0.06 * Math.sin(t * 5 + i), popIn(t, T.mar + 0.12 * i, CUT_E) * 1.1, 0.15 * Math.sin(t * 4 + i)); });
  // vida de fondo
  for (const w of waves) { w.m.position.x = w.x0 + w.amp * Math.sin(t * w.sp + w.ph); w.m.material.opacity = 0.35 + 0.3 * Math.sin(t * 1.4 + w.ph); }
  const gl = win(t, 0, END, 0); fireGlow.material.opacity = 0.2 + 0.06 * Math.sin(t * 11);
}

// ---------------- cámara ----------------
// Una toma cada 1,5-2,5 s; zoom de un tirón dentro de cada lugar, cut solo al cambiar de decorado.
const PX0 = POSTX - 1.0, OX = POSTX + 0.6;
k.shots([
  // F1 gancho: los colonos trabajan y se esfuman
  { t: 0, pos: [AX + 2.9, 1.8, 10.8], look: [AX + 2.9, 1.1, 0.5] },
  { t: 1.3, pos: [AX - 2.75, 1.6, 9.4], look: [AX - 2.75, 1.0, 0.3] },
  // la palabra tallada delante del gobernador
  { t: CUT_H, pos: [POSTX - 0.5, 1.6, 8.2], look: [POSTX - 0.5, 1.4, -0.3], cut: true },
  { t: T.tallada0 - 0.15, pos: [POSTX + 0.12, 1.62, 4.4], look: [POSTX + 0.12, 1.62, -0.4] },
  // F2 no queda nadie
  { t: c[1] + 0.05, pos: [CX + 0.6, 2.2, 9.5], look: [CX + 0.6, 1.3, -0.5] },
  { t: T.ni - 0.1, pos: [CX - 0.3, 1.6, 4.9], look: [CX - 0.3, 1.45, 1.0] },
  { t: T.solo2 - 0.1, pos: [CX + 1.3, 1.3, 8.8], look: [CX + 0.85, 1.5, -0.3] },
  { t: T.mensaje - 0.45, pos: [PX0 + 0.1, 1.7, 4.6], look: [PX0 + 0.1, 1.6, 0] },
  // F3 llegan los colonos con su gobernador
  { t: c[2], pos: [AX + 4.6, 2.6, 14], look: [AX + 4.6, 2.3, -8], cut: true },
  { t: T.ciento - 0.1, pos: [AX + 1.8, 2.1, 14.5], look: [AX + 1.8, 1.3, 0.3] },
  { t: T.llegan - 0.1, pos: [AX - 2.9, 1.8, 10.0], look: [AX - 2.9, 1.1, 0.3] },
  { t: T.gob - 0.15, pos: [WX + 0.1, 1.6, 4.6], look: [WX, 1.5, 0.3] },
  // F4 faltan provisiones
  { t: c[3] + 0.1, pos: [AX - 1.1, 1.5, 6.6], look: [AX - 1.2, 1.0, 0.3] },
  { t: T.prov - 0.05, pos: [AX - 1.1, 1.4, 4.6], look: [AX - 1.2, 1.1, 0.3] },
  // cruza el océano
  { t: CUT_B, pos: [BX + 0.4, 1.9, 11.0], look: [BX + 0.4, 1.7, -1.5], cut: true },
  { t: T.cruza - 0.1, pos: [BX + 1.9, 2.5, 3.5], look: [BX + 1.9, 2.4, -1.2] },
  { t: T.cruza + 0.65, pos: [BX + 1.0, 3.2, 13], look: [BX + 1.0, 1.5, -2] },
  // la guerra con España
  { t: CUT_D, pos: [DX - 0.5, 2.5, 14.5], look: [DX - 0.5, 1.7, -4], cut: true },
  { t: T.demora - 0.15, pos: [DX - 2.0, 2.2, 9.6], look: [DX - 2.0, 1.8, 1.4] },
  { t: T.tres2 - 0.1, pos: [DX - 1.5, 2.5, 7.0], look: [DX - 1.5, 2.4, 0.9] },
  // F5 regresa
  { t: c[4], pos: [CX - 4.2, 5.6, 13], look: [CX - 4.6, 1.6, -8], cut: true },
  { t: T.regresa - 0.1, pos: [CX - 3.4, 2.8, -1.5], look: [CX - 3.4, 2.2, -8] },
  { t: SHIPC, pos: [CX + 4.9, 1.7, 0.6], look: [CX + 4.8, 1.4, -4.5], cut: true },
  { t: T.silencio - 0.1, pos: [CX + 6.4, 2.0, 3.8], look: [CX + 4.4, 1.0, -4.4] },
  { t: T.pero5 - 0.1, pos: [CX + 4.4, 1.6, -1.0], look: [CX + 4.4, 1.5, -4.4] },
  { t: T.raro + 0.25, pos: [CX + 4.3, 1.9, 6.5], look: [CX + 4.6, 1.1, -2] },
  // F6 empalizada y casas
  { t: T.empal - 0.05, pos: [CX + 3.4, 1.8, 10.5], look: [CX + 3.0, 1.3, -1.0] },
  { t: T.sigue + 0.05, pos: [CX + 2.4, 0.7, 6.0], look: [CX + 2.4, 1.7, -3] },
  { t: T.casas - 0.1, pos: [CX + 1.0, 0.8, 6.0], look: [CX + 1.0, 1.7, -3], glide: true },
  { t: T.casas + 0.2, pos: [CX - 0.9, 1.7, 9.0], look: [CX - 1.0, 1.0, -1.2] },
  { t: T.desarm + 0.1, pos: [CX - 1.4, 1.3, 4.6], look: [CX - 0.1, 1.0, 0.3] },
  { t: T.senales - 0.2, pos: [CX - 0.4, 1.6, 5.4], look: [CX - 0.4, 1.35, 1.3] },
  { t: CW, pos: [CX + 0.5, 1.9, 8.0], look: [CX + 0.6, 1.3, 0] },
  // F7 CROATOAN (impacto)
  { t: T.voz7 - 0.02, pos: [PX0 + 0.1, 1.7, 4.6], look: [PX0 + 0.1, 1.6, 0] },
  { t: T.poste - 0.15, pos: [POSTX - 0.5, 1.6, 8.2], look: [POSTX - 0.5, 1.4, -0.3] },
  { t: T.croa - 0.1, pos: [POSTX + 0.12, 1.62, 4.4], look: [POSTX + 0.12, 1.62, -0.4] },
  { t: T.arbol - 0.2, pos: [POSTX + 0.6, 1.7, 6.8], look: [POSTX + 0.6, 1.4, -0.8] },
  { t: T.cro - 0.15, pos: [OAKX - 0.5, 1.5, 4.8], look: [OAKX - 0.5, 1.4, -0.9] },
  // F8 la isla vecina
  { t: c[7], pos: [CX + 3.6, 1.9, 6.5], look: [CX + 4.2, 1.2, -2.5] },
  { t: T.vecina - 0.2, pos: [CX + 4.6, 1.8, 2.2], look: [CX + 8.0, 1.0, -12] },
  { t: T.cree - 0.1, pos: [CX + 5.65, 1.7, 0.9], look: [CX + 5.45, 1.55, -2.8] },
  { t: T.nunca - 0.1, pos: [CX + 5.5, 2.0, 3.6], look: [CX + 5.6, 1.4, -2.8] },
  // F9 teorías
  { t: c[8], pos: [FX - 0.4, 2.4, 14.5], look: [FX - 0.4, 1.5, 0], cut: true },
  { t: T.teoria + 0.6, pos: [FX - 2.1, 1.7, 8.0], look: [FX - 2.1, 1.3, 0.5] },
  { t: T.nativos - 0.2, pos: [FX - 0.45, 1.6, 7.4], look: [FX - 0.45, 1.4, 0.5] },
  { t: T.otra1 - 0.1, pos: [FX - 0.5, 2.0, 9.0], look: [FX - 0.5, 1.7, 0.4] },
  { t: ATK + 0.4, pos: [FX + 1.4, 2.0, 9.0], look: [FX + 1.4, 1.5, 0.3] },
  { t: CUT_SEA2, pos: [BX, 1.6, 8.0], look: [BX, 1.1, 0.2], cut: true },
  { t: T.mar - 0.6, pos: [BX, 1.5, 4.8], look: [BX, 1.0, 0.3] },
  // F10 arqueología
  { t: CUT_E, pos: [EX + 0.4, 2.1, 9.5], look: [EX + 0.4, 1.0, 0.2], cut: true },
  { t: T.arq + 0.3, pos: [EX - 0.1, 0.85, 2.5], look: [EX - 0.1, 0.8, -1.0] },
  { t: T.ceramica - 0.1, pos: [EX + 0.4, 1.3, 6.5], look: [EX + 0.4, 0.6, 0.3] },
  { t: T.ceramica + 0.85, pos: [EX - 0.2, 1.3, 2.8], look: [EX - 0.2, 1.05, -1.0] },
  { t: T.pero - 0.1, pos: [EX + 1.0, 1.9, 8.5], look: [EX + 1.0, 1.3, -1.4] },
  { t: T.comerc - 0.1, pos: [EX + 1.5, 1.6, 2.7], look: [EX + 1.5, 1.4, -2.4] },
  // F11 cierre: vuelve a la palabra tallada (loop con el arranque)
  { t: CUT_C2, pos: [POSTX - 0.5, 1.6, 8.2], look: [POSTX - 0.5, 1.4, -0.3], cut: true },
  { t: T.tallada2 - 0.1, pos: [POSTX + 0.12, 1.62, 4.4], look: [POSTX + 0.12, 1.62, -0.4] },
  { t: T.respuesta - 0.1, pos: [PX0 + 0.1, 1.7, 4.6], look: [PX0 + 0.1, 1.6, 0] },
  { t: T.nadie - 0.15, pos: [POSTX - 0.2, 1.9, 6.5], look: [POSTX - 0.2, 1.6, -0.4] },
  { t: END - 0.2, pos: [POSTX - 0.2, 2.4, 10.5], look: [POSTX - 0.2, 1.9, -0.4], glide: true },
], { sway: 0.028, push: 0.085, move: 0.28 });
k.follow(() => focus);

// ---------------- carteles ----------------
tag({ text: 'Desaparecieron', big: true, off: BIG, from: 0.05, to: T.dejan - 0.1 });
tag({ text: 'Una palabra tallada', big: true, off: BIG, from: T.dejan, to: c[1] - 0.05 });
tag({ text: 'Nadie', big: true, off: BIG, from: T.queda - 0.1, to: T.ni - 0.1 });
tag({ text: 'Sin explicación', big: true, off: BIG, from: T.ni, to: T.solo2 - 0.1 });
tag({ text: '¿Un mensaje?', big: true, off: BIG, from: T.solo2, to: c[2] - 0.05 });
tag({ text: 'Roanoke · 1587', big: true, off: BIG, from: c[2] + 0.05, to: T.colonos - 0.15 });
tag({ text: '115 colonos ingleses', big: true, off: BIG, from: T.colonos - 0.1, to: T.gob - 0.15 });
tag({ text: 'Gobernador John White', at: () => V(H.w.x, H.w.y + 0.45, H.w.z), off: [0, -70], from: T.gob, to: c[3] - 0.05 });
tag({ text: 'Sin provisiones', big: true, off: BIG, from: T.faltan - 0.05, to: CUT_B - 0.05 });
tag({ text: '→ Inglaterra', big: true, off: BIG, from: T.cruza - 0.05, to: CUT_D - 0.05 });
tag({ text: 'Guerra con España', big: true, off: BIG, from: CUT_D + 0.05, to: T.demora - 0.2 });
tag({ text: '3 años', big: true, off: BIG, from: T.tres2 - 0.1, to: c[4] - 0.05 });
tag({ text: 'Roanoke · 1590', big: true, off: BIG, from: c[4] + 0.05, to: T.silencio - 0.35 });
tag({ text: 'Silencio', big: true, off: BIG, from: T.silencio - 0.3, to: T.pero5 - 0.1 });
tag({ text: 'Lo más raro…', big: true, off: BIG, from: T.pero5, to: c[5] - 0.05 });
tag({ text: 'Empalizada intacta', big: true, off: BIG, from: T.empal - 0.1, to: T.casas - 0.15 });
tag({ text: 'Casas desarmadas', big: true, off: BIG, from: T.casas - 0.1, to: T.senales - 0.15 });
tag({ text: 'Sin lucha', big: true, off: BIG, from: T.senales - 0.1, to: T.voz7 - 0.1 });
tag({ text: 'CROATOAN', big: true, off: BIG, from: T.croa - 0.05, to: T.arbol - 0.15 });
tag({ text: 'CRO', big: true, off: BIG, from: T.cro - 0.05, to: c[7] - 0.05 });
tag({ text: 'Isla Croatoan', at: () => V(CX + 9.5, 1.3, -12), off: [-150, -80], from: T.vecina - 0.2, to: T.cree - 0.15 });
tag({ text: '¿Se mudaron allí?', big: true, off: BIG, from: T.cree + 0.05, to: T.nunca - 0.05 });
tag({ text: 'Nunca los encontró', big: true, off: BIG, from: T.nunca, to: c[8] - 0.05 });
tag({ text: '¿Con pueblos nativos?', big: true, off: BIG, from: T.teoria, to: T.otra1 - 0.05 });
tag({ text: '¿Un ataque?', big: true, off: BIG, from: T.otra1, to: T.otra2 - 0.1 });
tag({ text: '¿Perdidos en el mar?', big: true, off: BIG, from: T.otra2 + 0.05, to: c[9] - 0.05 });
tag({ text: 'Cerámica inglesa', big: true, off: BIG, from: T.ceramica - 0.1, to: T.pero - 0.1 });
tag({ text: '¿Comerciantes?', big: true, off: BIG, from: T.pero, to: c[10] - 0.05 });
tag({ text: 'CROATOAN', big: true, off: BIG, from: c[10] + 0.05, to: T.respuesta - 0.15 });
tag({ text: 'Sin respuesta', big: true, off: BIG, from: T.respuesta - 0.1, to: T.nadie - 0.1 });
tag({ text: 'Nadie lo sabe', big: true, off: BIG, from: T.nadie, to: END + 1 });

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
VAN.forEach(v => sfx(v - 0.05, 'puff', 0.45));
for (let i = 0; i < 8; i++) sfx(CUT_H + 0.3 + i * 0.2, 'tap', 0.4);
sfx(T.ni, 'thud', 0.4);
sfx(T.mensaje - 0.5, 'riser_to', 0.6); sfx(T.mensaje - 0.15, 'boom', 0.4);
sfx(T.gob, 'pop', 0.5);
for (let i = 0; i < 4; i++) sfx(c[2] + 0.6 + i * 0.7, 'tap', 0.3);
sfx(T.prov, 'thud', 0.5);
sfx(CUT_B, 'splash', 0.4); sfx(T.cruza, 'whoosh', 0.4);
for (const s of [T.guerra + 0.1, T.espana + 0.3, T.demora - 0.1, T.tres2 + 0.05]) sfx(s, 'boom', 0.4);
sfx(T.espana + 0.35, 'tap', 0.6); sfx(T.demora + 0.1, 'tap', 0.6); sfx(T.tres2 + 0.2, 'tap', 0.6);
sfx(T.silencio, 'hiss', 0.3);
sfx(T.pero5, 'thud', 0.4);
sfx(T.voz7, 'riser_to', 0.9); sfx(T.voz7, 'boom', 0.5);
sfx(T.croa, 'boom', 0.45);
for (let i = 0; i < 8; i++) sfx(T.croa + i * 0.1, 'tap', 0.4);
for (let i = 0; i < 3; i++) sfx(T.cro + i * 0.1, 'tap', 0.4);
sfx(T.cro + 0.3, 'boom', 0.4); sfx(ATK, 'whoosh', 0.7); sfx(T.mar, 'splash', 0.5);
sfx(T.ceramica, 'pop', 0.6); sfx(T.hallaron, 'tap', 0.5);
sfx(T.nadie - 0.35, 'riser_to', 0.7); sfx(T.nadie, 'boom', 0.5);

k.run(frame);
