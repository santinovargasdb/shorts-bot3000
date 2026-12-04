// Episodio (misterios): Ötzi, el hombre de hielo. 1991: dos excursionistas encuentran un cuerpo en un glaciar de
// los Alpes; es de la Edad del Cobre; su equipo; 2001: la radiografía con la punta de flecha; la última comida;
// los tatuajes; nadie se llevó el hacha; nadie sabe quién le disparó. Decorados lado a lado en x:
//   0 GLACIAR (1991, atardecer)   40 PRADO hace 5.300 años (fogata, cabra montés)   66 PASO NEVADO (la flecha)
//   110 LABORATORIO (radiografía, tatuajes, vitrina del hacha)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, draw, surface, picture } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('otzi', { sky: [[0, '#151c48'], [0.42, '#363a7a'], [0.72, '#94608c'], [1, '#f2a274']], light: { ambient: 1.55, sun: 1.55 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xffe2c8);
const GX = 0, FX = 40, PX = 66, LX = 110;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0), hv = V(0, 0, 0);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };

// ---------------- tiempos ----------------
const T = {
  excurs: at('excursionistas'), cuerpo0: at('cuerpo'), hielo0: at('hielo'), cinco0: at('cinco'),
  raro1: at('raro', c[1]), murio: at('murio', c[1]), diez: at('diez', c[1]),
  cuerpo2: at('cuerpo', c[2]), glaciar: at('glaciar', c[2]), alpinista: at('alpinista', c[2]),
  cientif: at('cientificos', c[3]), confirman: at('confirman', c[3]), edad: at('edad', c[3]), llaman: at('llaman', c[3]), otzi3: at('otzi', c[3]),
  hacha: at('hacha', c[4]), arco: at('arco', c[4]), carcaj: at('carcaj', c[4]), capa: at('capa', c[4]),
  ropa: at('ropa', c[5]), gorro: at('gorro', c[5]), hongos: at('hongos', c[5]),
  frio: at('frio', c[6]), pero6: at('pero', c[6]), dosmil: at('dos', c[6]), radio: at('radiografia', c[6]), hombro: at('hombro', c[6]),
  punta: at('una', c[7]) + 0.05, piedra: at('piedra', c[7]), dispararon: at('dispararon', c[7]), espalda: at('espalda', c[7]), desangro: at('desangro', c[7]),
  comida: at('comida', c[8]), cabra: at('cabra', c[8]), menos: at('menos', c[8]),
  tatuajes: at('tatuajes', c[9]), hollin: at('hollin', c[9]),
  raro: at('raro', c[10]), nadie10: at('nadie', c[10]), valiosa: at('valiosa', c[10]), hacha10: at('hacha', c[10]),
  hielo11: at('hielo', c[11]), nadie11: at('nadie', c[11]), quien: at('quien', c[11]), otzi11: at('quien', c[11]) + 0.55,
};
const LO = T.llaman - 0.17;                       // "Lo llaman Ötzi": corte al pasado
const HIT = T.espalda - 0.12;                     // la flecha llega

// ---------------- utilidades (como en kaspar) ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) { return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); }
function pointsCloud(n, color, size, op = 0.9) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: glowTex, transparent: true, opacity: op, depthWrite: false }));
  m.frustumCulled = false; scene.add(m); return m;
}
function paper(w, h, paint, px = 512) { const t = canvasTex(px, Math.round(px * h / w), paint); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true })); }
const flames = [];
function flame(parent, s = 1, { light = 0, glow = 1 } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const gl = glowMesh(0xffa050, 1.5 * s * glow, 0.55); gl.position.set(0, 0.08 * s, 0.03); g.add(gl);
  const fo = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.075 * s, 0.26 * s, 10), basic(0xff7a22)), 0.012 * s); fo.position.y = 0.13 * s; g.add(fo);
  const fi = new THREE.Mesh(new THREE.ConeGeometry(0.042 * s, 0.16 * s, 10), basic(0xffe48a)); fi.position.set(0, 0.1 * s, 0.035 * s); g.add(fi);
  let pl = null; if (light) { pl = new THREE.PointLight(0xffb060, light, 6, 1.3); pl.position.set(0, 0.35, 0.5); g.add(pl); }
  const f = { g, gl, fo, fi, pl, base: light, k: flames.length * 1.37 }; flames.push(f); return f;
}
/** Cordillera dibujada: picos con nieve en la cumbre, ladera iluminada y contorno de tinta. */
function range(cx, z, w, h, { body = '#4a3f78', lit = '#6a5a96', snow = '#f2ecff', seed = 1, peaks = 6, ink = 6 } = {}) {
  return picture(scene, w, h, cx, h / 2 - 0.02, z, (g, W, H) => {
    const r = rng(seed), pts = [[0, H * (0.45 + r() * 0.2)]];
    for (let i = 0; i < peaks; i++) { const x0 = (i + 0.5) / peaks * W + (r() - 0.5) * W / peaks * 0.5; pts.push([x0 - W / peaks * 0.28, H * (0.35 + r() * 0.25)]); pts.push([x0, H * (0.02 + r() * 0.3)]); }
    pts.push([W, H * (0.4 + r() * 0.2)]);
    g.fillStyle = body; g.beginPath(); g.moveTo(0, H); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(W, H); g.fill();
    for (let i = 2; i < pts.length - 1; i += 2) {                // ladera al sol (izquierda) y nieve
      const [px, py] = pts[i], [lx, ly] = pts[i - 1], base = H * 0.95;
      g.fillStyle = lit; g.beginPath(); g.moveTo(px, py); g.lineTo(lx, ly); g.lineTo(lx + (px - lx) * 0.3, base); g.lineTo(px, base); g.fill();
      const sh = (Math.min(ly, pts[i + 1][1]) - py) * 0.5;
      g.fillStyle = snow; g.beginPath(); g.moveTo(px, py);
      const sx = (lx - px) * 0.5, ex = (pts[i + 1][0] - px) * 0.5;
      g.lineTo(px + sx, py + sh); g.lineTo(px + sx * 0.6, py + sh * 0.8); g.lineTo(px + sx * 0.3, py + sh * 1.1); g.lineTo(px, py + sh * 0.85); g.lineTo(px + ex * 0.35, py + sh * 1.15); g.lineTo(px + ex * 0.65, py + sh * 0.8); g.lineTo(px + ex, py + sh);
      g.closePath(); g.fill();
    }
    g.strokeStyle = '#1e1428'; g.lineWidth = ink; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  }, 512);
}
/** Roca facetada con contorno y (opcional) nieve arriba. */
function rock(x, y, z, s = 1, { color = 0x6a6488, snow = true, seed = 1 } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 * s, 0), flat(color)), 0.02); m.scale.set(1.3, 0.75, 1); m.rotation.y = seed; m.receiveShadow = true; g.add(m);
  if (snow) { const sn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 14, 8, 0, 2 * PI, 0, 1.0), flat(0xf3f6ff)), 0.012); sn.scale.set(1.3, 0.55, 1); sn.position.y = 0.17 * s; g.add(sn); }
  return g;
}
function snowGround(cx, w, d, seed) {
  const t = canvasTex(512, 512, (g, W) => { g.fillStyle = '#dfe6f7'; g.fillRect(0, 0, W, W); const r = rng(seed); for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? '#c6d0ea' : '#f4f7ff'; g.beginPath(); g.ellipse(r() * W, r() * W, 6 + r() * 24, 3 + r() * 7, 0, 0, 7); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 4, d / 4); return surface(scene, t, w, d, cx, 0.001, 0, true);
}

// partículas
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(5), puffD = k.puffs(5);
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.42));
const bang = k.glyph('!', '#ffd23a', 0.55), bang2 = k.glyph('!', '#ffd23a', 0.45), bang3 = k.glyph('!', '#ffd23a', 0.4);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.24));
const drops = Array.from({ length: 2 }, () => k.glyph('~', '#cfe8ff', 0.28));

// =====================================================================================
// PERSONAJES
// =====================================================================================
/** Gorro de lana con pompón (los excursionistas). */
function beanie(toon, color, band) {
  const g = new THREE.Group(); g.rotation.x = -0.18; toon.head.add(g);
  const cap = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.318, 26, 14, 0, 2 * PI, 0, 1.1), flat(color)), 0.016); g.add(cap);
  const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.045, 8, 28), flat(band)), 0.01); rim.rotation.x = PI / 2; rim.position.y = 0.14; g.add(rim);
  const pom = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), flat(band)), 0.012); pom.position.y = 0.33; g.add(pom);
  return g;
}
function backpack(toon, color) {
  const body = toon.head.parent, g = new THREE.Group(); body.add(g);
  block(g, color, -0.17, 0.17, 0.62, 1.12, -0.17, -0.42, 0.016);
  block(g, 0x2b2f3a, -0.18, 0.18, 1.05, 1.15, -0.16, -0.43, 0.01);
  const roll = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 12), flat(0xd9a441)), 0.01); roll.rotation.z = PI / 2; roll.position.set(0, 1.2, -0.3); g.add(roll);
  return g;
}
function pole() { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 6), flat(0xb9bec8)), 0.006); m.geometry.translate(0, -0.5, 0); scene.add(m); return m; }
const helmut = makeToon({ shirt: 0xd6453a, hair: 0x8a7a6a, mustache: true, detail: ['collar', 'belt'], trim: 0x2b2f3a }); scene.add(helmut.root);
const erika = makeToon({ shirt: 0x3f86d0, hair: 0xc98a3a, detail: ['collar', 'belt'], trim: 0xf0d78a }); scene.add(erika.root);
beanie(helmut, 0x2f5a8a, 0xffd23a); beanie(erika, 0xd94a6a, 0xffffff);
backpack(helmut, 0x4f8f6b); backpack(erika, 0xe0a040);
const poles = [pole(), pole()];

const scientist = makeToon({ shirt: 0x6aa0b8, skin: 0xf0c296, hair: 0x9aa0a8, detail: ['apron', 'collar'], trim: 0xffffff }); scene.add(scientist.root);
const lens = new THREE.Group(); scene.add(lens);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 26), flat(0xd9a441)), 0.008); lens.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.3 })); lens.add(gl);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.16, 8), flat(0x5a3420)), 0.008); hd.position.set(0.11, -0.13, 0); hd.rotation.z = 0.7; lens.add(hd); }

// --- Ötzi: abrigo de cuero, gorro de piel de oso, barba, capa de pasto, carcaj ---
const otzi = makeToon({ shirt: 0x8a5a36, skin: 0xe9b88e, hair: 0x3a2618, mustache: true, detail: ['belt'] }); scene.add(otzi.root);
const oBody = otzi.head.parent;
{ // gorro de piel de oso
  const g = new THREE.Group(); g.rotation.x = -0.15; otzi.head.add(g); const fur = flat(0x5a3a22);
  g.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.33, 26, 14, 0, 2 * PI, 0, 1.08), fur), 0.016));
  const r = rng(8); for (let i = 0; i < 16; i++) { const a = r() * 2 * PI, el = 0.25 + r() * 0.75; const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), fur), 0.008); b.position.set(0.31 * Math.sin(el) * Math.cos(a), 0.31 * Math.cos(el), 0.31 * Math.sin(el) * Math.sin(a)); g.add(b); }
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.012, 6, 30, PI), INK); strap.rotation.set(0, PI / 2, PI / 2); strap.position.set(0, 0.0, 0); strap.visible = false; g.add(strap);
  // barba (debajo de la boca)
  const beard = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 12), flat(0x3a2618)), 0.014); beard.scale.set(1.15, 0.8, 1); beard.position.set(0, -0.3, 0.05); otzi.head.add(beard);
}
const strawTex = canvasTex(256, 256, (g, W, H) => {
  g.clearRect(0, 0, W, H); const r = rng(3);
  for (let i = 0; i < 90; i++) { const x = r() * W, len = H * (0.75 + r() * 0.25); g.strokeStyle = ['#c9a24a', '#a8842e', '#e0bf62', '#8a6a24'][i % 4]; g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + (r() - 0.5) * 20, len * 0.5, x + (r() - 0.5) * 14, len); g.stroke(); }
  g.fillStyle = '#7a5a20'; g.fillRect(0, H * 0.08, W, 8); g.fillRect(0, H * 0.4, W, 6);
});
const cloak = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.36, 0.86, 26, 1, true, PI - 1.45, 2.9), flat(0xffffff, { map: strawTex, side: THREE.DoubleSide, transparent: true, alphaTest: 0.4 }));
cloak.position.y = 0.73; cloak.castShadow = true; oBody.add(cloak);
{ const collar = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 24), flat(0xb08a3a)), 0.01); collar.rotation.x = PI / 2; collar.position.y = 1.14; oBody.add(collar); }
const quiver = new THREE.Group(); quiver.position.set(0.08, 0.98, -0.37); quiver.rotation.z = -0.42; oBody.add(quiver);
{ quiver.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.62, 12), flat(0x7a4a2a)), 0.014));
  for (const y of [-0.2, 0.18]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.067, 0.012, 6, 16), INK); b.rotation.x = PI / 2; b.position.y = y; quiver.add(b); }
  for (let i = 0; i < 4; i++) { const ax = (i - 1.5) * 0.026; const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), flat(0xd9b070)); sh.position.set(ax, 0.42, (i % 2) * 0.02); quiver.add(sh);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.09), basic(i % 2 ? 0xd63c3c : 0xf4f1e8)); f.position.set(ax, 0.53, (i % 2) * 0.02 + 0.01); quiver.add(f); } }
// bolsita y hongos colgando del cinturón
const shroomCord = new THREE.Group(); oBody.add(shroomCord);
function shroomPair(parent) {
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 4), INK); cord.position.y = -0.11; parent.add(cord);
  for (const [dy, s] of [[-0.12, 1], [-0.22, 0.85]]) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 12, 8), flat(0xb07a4a)), 0.008); m.scale.set(1, 0.7, 1); m.position.y = dy; parent.add(m);
    const sp = new THREE.Mesh(new THREE.CircleGeometry(0.012, 8), basic(0xf3ead2)); sp.position.set(0.015, dy + 0.01, 0.05 * s); parent.add(sp); }
}
shroomPair(shroomCord); shroomCord.position.set(-0.235, 0.74, 0.02);
const shroomHand = new THREE.Group(); scene.add(shroomHand); shroomPair(shroomHand);
// hacha de cobre: mango de tejo y hoja de cobre
function makeAxe(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); scene.add(g);
  const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.62, 10), flat(0x9a6a3a)), 0.01); h.position.y = 0.22; g.add(h);
  const knee = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 10), flat(0x9a6a3a)), 0.01); knee.rotation.z = PI / 2; knee.position.set(0.04, 0.5, 0); g.add(knee);
  const shape = new THREE.Shape([[0, -0.03], [0.17, -0.06], [0.19, 0.0], [0.17, 0.06], [0, 0.03]].map(p => new THREE.Vector2(...p)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false }); geo.translate(0.04, 0, -0.0125);
  const blade = outlined(new THREE.Mesh(geo, flat(0xe0823e)), 0.01); blade.position.y = 0.5; g.add(blade);
  const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.012), basic(0xffd2a0)); shine.position.set(0.15, 0.52, 0.014); g.add(shine);
  const bind = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.01, 6, 12), INK); bind.position.set(0.04, 0.5, 0); bind.rotation.y = PI / 2; g.add(bind);
  return g;
}
const axe = makeAxe(1);
// arco largo sin terminar (sin cuerda), más alto que él
const bow = new THREE.Group(); scene.add(bow);
{ const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 1.82, 10), flat(0xb07a3c)), 0.01); bow.add(st);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.1, 10), flat(0x6a4a2a)); bow.add(grip); }
// carne asada en un palito
const meat = new THREE.Group(); meat.scale.setScalar(0.7); scene.add(meat);
{ const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), flat(0x8a5a33)), 0.006); st.position.y = 0.12; meat.add(st);
  const ch = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), flat(0x9a4a2a)), 0.01); ch.scale.set(1, 1.2, 0.85); ch.position.y = 0.25; meat.add(ch);
  const ch2 = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), flat(0xb25a32)), 0.01); ch2.position.y = 0.14; meat.add(ch2); }
// la flecha
const arrow = new THREE.Group(); scene.add(arrow);
{ const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.7, 6), flat(0xd9b070)), 0.006); sh.rotation.x = PI / 2; sh.position.z = -0.3; arrow.add(sh);
  const hd = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 4), flat(0x8a8aa0)), 0.006); hd.rotation.x = PI / 2; hd.position.z = 0.07; arrow.add(hd);
  for (const r of [0, PI / 2]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.12), new THREE.MeshBasicMaterial({ color: 0xd63c3c, side: THREE.DoubleSide })); f.rotation.set(PI / 2, r, 0); f.position.z = -0.6; arrow.add(f); } }
const speedLines = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, side: THREE.DoubleSide })); scene.add(m); return m; });

// cabra montés (íbice): cuerpo, patas, cuernos curvos, barbita
function makeIbex() {
  const g = new THREE.Group(); scene.add(g); const fur = flat(0x9a7a54), dk = flat(0x5a4430), horn = flat(0xc9b48a);
  const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.42, 6, 14), fur), 0.016); body.rotation.z = PI / 2; body.position.y = 0.5; g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), flat(0xd9c49a)); belly.scale.set(1.8, 0.5, 0.9); belly.position.set(0, 0.38, 0); g.add(belly);
  const legs = [];
  for (const [x, z] of [[-0.22, 0.09], [0.22, 0.09], [-0.22, -0.09], [0.22, -0.09]]) { const l = new THREE.Group(); l.position.set(x, 0.43, z); g.add(l);
    const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.4, 8), dk), 0.01); m.position.y = -0.2; l.add(m);
    const hf = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), INK); hf.position.y = -0.42; l.add(hf); legs.push(l); }
  const neck = new THREE.Group(); neck.position.set(0.32, 0.6, 0); g.add(neck);
  const nm = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.3, 10), fur), 0.012); nm.position.y = 0.12; nm.rotation.z = -0.45; neck.add(nm);
  const hd = new THREE.Group(); hd.position.set(0.1, 0.3, 0); neck.add(hd);
  const skull = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.12, 6, 12), fur), 0.012); skull.rotation.z = PI / 2 - 0.3; hd.add(skull);
  const snout = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), flat(0x7a5e40)), 0.01); snout.position.set(0.11, -0.04, 0); hd.add(snout);
  for (const z of [-1, 1]) {
    const hn = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 6, 18, 2.4), horn), 0.012); hn.position.set(-0.3, 0.0, z * 0.05); hn.rotation.z = 0.2; hd.add(hn);
    for (let i = 0; i < 6; i++) { const a = 0.45 + i * 0.36; const rg = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 4, 10), INK); rg.position.set(-0.3 + 0.28 * Math.cos(a), 0.28 * Math.sin(a), z * 0.05); rg.rotation.y = PI / 2; rg.rotation.x = a; hd.add(rg); }
    const ear = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 6), fur), 0.006); ear.position.set(-0.04, 0.06, z * 0.07); ear.rotation.x = z * 1.2; hd.add(ear);
    const ew = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), basic(0xffffff)); ew.position.set(0.03, 0.03, z * 0.071); ew.rotation.y = z > 0 ? 0 : PI; hd.add(ew);
    const ep = new THREE.Mesh(new THREE.CircleGeometry(0.011, 10), INK); ep.position.set(0.036, 0.028, z * 0.074); ep.rotation.y = z > 0 ? 0 : PI; hd.add(ep);
  }
  const beard = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 6), dk), 0.006); beard.position.set(0.08, -0.11, 0); beard.rotation.x = PI; hd.add(beard);
  const tail = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 6), dk), 0.006); tail.position.set(-0.34, 0.58, 0); tail.rotation.z = 1.2; g.add(tail);
  g.userData = { legs, neck, hd, tail }; return g;
}

// =====================================================================================
// GLACIAR (x = 0, 1991): nieve, hielo agrietado, cordilleras en capas, sol que se pone, viento con nieve
// =====================================================================================
snowGround(GX, 44, 30, 31);
{ const ice = picture(scene, 9, 5, GX + 1.5, 0.004, -1.2, (g, W, H) => {
    g.clearRect(0, 0, W, H); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fd2ee'); gr.addColorStop(1, '#c8ecfa');
    g.fillStyle = gr; g.beginPath(); g.ellipse(W / 2, H / 2, W / 2 - 6, H / 2 - 6, 0, 0, 7); g.fill();
    g.strokeStyle = '#5a8ab8'; g.lineWidth = 5; const r = rng(17);
    for (let i = 0; i < 12; i++) { let x = W * (0.15 + r() * 0.7), y = H * (0.2 + r() * 0.6); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 70; y += (r() - 0.3) * 40; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(r() * W, r() * H, 14 + r() * 30, 4 + r() * 6, 0, 0, 7); g.fill(); }
  }, 512); ice.rotation.x = -PI / 2; }
const sunG = new THREE.Group(); sunG.position.set(GX - 1.5, 2.6, -21); scene.add(sunG);
{ const gl = glowMesh(0xffa060, 9, 0.75); sunG.add(gl); sunG.add(new THREE.Mesh(new THREE.CircleGeometry(0.9, 36), basic(0xffd08a))); }
range(GX, -20, 44, 8.5, { body: '#6a4f86', lit: '#8a6aa0', snow: '#ffe4ec', seed: 4, peaks: 9, ink: 5 });
range(GX + 1, -14, 36, 6.5, { body: '#4d4280', lit: '#6e5c9e', snow: '#f6eaff', seed: 7, peaks: 8 });
range(GX - 1, -9, 26, 4.2, { body: '#3b3668', lit: '#575090', snow: '#eef0ff', seed: 12, peaks: 6 });
k.plane(scene, new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,170,120,0)'); gr.addColorStop(1, 'rgba(255,190,140,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false }), 60, 4, GX, 2, -8.5);
rock(GX - 4.6, 0, -2.6, 1.3, { seed: 1 }); rock(GX + 4.2, 0, -3.1, 1.6, { seed: 2 }); rock(GX - 2.2, 0, -3.6, 0.9, { seed: 3 }); rock(GX + 2.9, 0, -1.9, 0.7, { seed: 4 });
rock(GX - 6.5, 0, -1.0, 1.0, { seed: 5 }); rock(GX + 6.4, 0, -1.4, 1.1, { seed: 6 });
const shooterRock = rock(GX - 2.5, 0, -4.6, 2.2, { seed: 7 });
const cl1 = k.cloud(GX - 3, 7.0, -12, 1.2), cl2 = k.cloud(GX + 3.5, 8.2, -12, 0.9), cl3 = k.cloud(GX + 0.5, 6.2, -12, 0.7);
for (const cl of [cl1, cl2, cl3]) cl.children.forEach(ch => ch.material = basic(0xd8a0b0));
k.birds([[GX - 2, 5.6, 0], [GX - 2, 6.3, 6]], -9);
// mojón de la frontera con dos carteles
const border = new THREE.Group(); border.position.set(GX - 0.35, 0, -2.2); scene.add(border);
{ block(border, 0x7a4b2a, -0.05, 0.05, 0, 2.3, 0.05, -0.05, 0.012);
  const sA = k.sign('ITALIA', 0.9, 0.24, { bg: '#ffffff', fg: '#2a7a3a' }); sA.position.set(0.32, 2.05, 0.07); sA.rotation.z = 0.04; border.add(sA);
  const sB = k.sign('AUSTRIA', 0.9, 0.24, { bg: '#ffffff', fg: '#c8202f' }); sB.position.set(-0.32, 1.72, 0.07); sB.rotation.z = -0.04; border.add(sB);
  const cap = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8, 0, 2 * PI, 0, 1.4), flat(0xf3f6ff)), 0.008); cap.position.y = 2.3; border.add(cap); }
// el cuerpo en el hielo: boca abajo, apenas asoma (caricatura, de lejos)
const BX = GX + 1.25, BZ = 0.05;
const mummy = new THREE.Group(); mummy.position.set(BX, 0, BZ); scene.add(mummy);
{ const skin = flat(0x8a6a4a);
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.9, 30), basic(0x7ab8e0)); puddle.scale.set(1.3, 0.75, 1); puddle.rotation.x = -PI / 2; puddle.position.set(0.1, 0.008, 0); mummy.add(puddle);
  const hl = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.56, 30, 1, 0.4, 1.4), basic(0xdff3ff)); hl.scale.set(1.3, 0.75, 1); hl.rotation.x = -PI / 2; hl.position.set(0.1, 0.01, 0); mummy.add(hl);
  const back = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.5, 6, 14), skin), 0.016); back.rotation.z = PI / 2; back.position.set(0.05, 0.02, 0); back.scale.set(1, 1, 0.8); mummy.add(back);
  const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), flat(0x6a4e36)), 0.016); hd.position.set(0.55, 0.03, 0.02); mummy.add(hd);
  const arm = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.4, 4, 10), skin), 0.01); arm.rotation.set(0, 0.5, PI / 2); arm.position.set(0.55, 0.02, 0.3); mummy.add(arm);
  // hielo encima de las piernas
  const slab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.7), new THREE.MeshLambertMaterial({ color: 0xbfe6fa, transparent: true, opacity: 0.85 })); slab.position.set(-0.45, 0.06, 0); mummy.add(slab);
  const slabO = outlined(slab, 0.012); slabO.castShadow = false;
  const shard = outlined(new THREE.Mesh(new THREE.TetrahedronGeometry(0.16), new THREE.MeshLambertMaterial({ color: 0xd8f2ff })), 0.01); shard.position.set(-0.2, 0.16, 0.25); mummy.add(shard); }
// viento con nieve (glaciar y paso)
const WN = 420, wind = pointsCloud(WN, 0xffffff, 0.06, 0.9), windSeed = Array.from({ length: WN }, (_, i) => { const r = rng(900 + i); return [r(), r(), r(), r()]; });
const FN = 360, fall = pointsCloud(FN, 0xffffff, 0.085, 0.95), fallSeed = Array.from({ length: FN }, (_, i) => { const r = rng(1500 + i); return [r(), r(), r(), r()]; });
// el tirador desconocido (final): silueta oscura con arco, solo dos ojitos
const shooter = new THREE.Group(); scene.add(shooter);
{ const m = flat(0x1e1832);
  const cloakS = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.36, 22), m), 0.024); cloakS.position.y = 0.68; shooter.add(cloakS);
  const hood = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 22, 16), m), 0.024); hood.position.y = 1.42; shooter.add(hood);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), basic(0x07040c)); hole.scale.y = 1.12; hole.position.set(0, 1.39, 0.296); shooter.add(hole);
  shooter.userData.eyes = [-1, 1].map(s => { const e = new THREE.Mesh(new THREE.CircleGeometry(0.03, 14), basic(0xfff1a8)); e.scale.y = 0.6; e.position.set(s * 0.075, 1.43, 0.3); shooter.add(e); return e; });
  const sb = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.02, 6, 30, 2.0), m), 0.01); sb.position.set(0.25, 1.05, 0.3); sb.rotation.z = -1.0; shooter.add(sb);
  const strg = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 1.1), basic(0xbfb8d8)); strg.position.set(0.68, 1.05, 0.31); shooter.add(strg); }

// =====================================================================================
// PRADO, hace 5.300 años (x = 40): pasto alpino, pinos, rocas, fogata, cabra montés en una roca
// =====================================================================================
surface(scene, tex.grass({ base: '#6a9a58', blade: '#4f7f45', light: '#8ab86a', seed: 5 }, 10, 8), 30, 30, FX, 0.001, 0, true);
range(FX, -20, 44, 8.5, { body: '#6a4f86', lit: '#8a6aa0', snow: '#ffe4ec', seed: 21, peaks: 9, ink: 5 });
range(FX - 1, -14, 36, 6.0, { body: '#4f5a86', lit: '#6a78a0', snow: '#f6eaff', seed: 23, peaks: 7 });
range(FX + 1, -9.5, 26, 3.4, { body: '#3f6a5a', lit: '#5a8a6a', snow: '#e6f2e6', seed: 25, peaks: 6 });
{ const sg = new THREE.Group(); sg.position.set(FX + 2.5, 3.0, -21); scene.add(sg); sg.add(glowMesh(0xffa060, 8, 0.7)); sg.add(new THREE.Mesh(new THREE.CircleGeometry(0.85, 36), basic(0xffd08a))); }
for (const [x, z, h] of [[-3.2, -3.2, 2.8], [-4.6, -4.8, 3.2], [3.8, -4.2, 3.0], [5.2, -3.0, 2.6], [-1.8, -6.5, 3.4], [1.6, -7.2, 3.0], [-6.2, -2.2, 2.6]]) k.tree(FX + x, z, { pine: true, leaf: 0x2f5a4a, h });
rock(FX + 2.6, 0, -2.4, 2.0, { color: 0x7a7090, snow: false, seed: 9 });
rock(FX - 2.4, 0, -1.6, 0.9, { color: 0x7a7090, snow: false, seed: 10 }); rock(FX + 4.4, 0, -1.2, 0.8, { color: 0x7a7090, snow: false, seed: 11 });
const ibex = makeIbex(); ibex.position.set(FX + 2.55, 0.72, -2.4); ibex.rotation.y = -0.5; ibex.scale.setScalar(1.05);
// flores
{ const r = rng(44); for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.035, 6), basic(['#ffffff', '#ffd23a', '#c88ad8'][i % 3] === '#ffffff' ? 0xffffff : i % 3 === 1 ? 0xffd23a : 0xc88ad8)); f.rotation.x = -PI / 2; f.position.set(FX + (r() - 0.5) * 10, 0.01, -3 + r() * 4.5); scene.add(f); } }
// fogata
const FIRE = V(FX + 1.4, 0, -0.1);
{ for (let a = 0; a < 2 * PI - 0.01; a += PI / 4) { const st = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), flat(0x8a8aa0)), 0.01); st.position.set(FIRE.x + 0.28 * Math.cos(a), 0.05, FIRE.z + 0.28 * Math.sin(a)); scene.add(st); }
  for (const r of [0.5, -0.6, 1.6]) { const lg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.45, 8), flat(0x6a4a2a)), 0.01); lg.rotation.set(PI / 2 - 0.3, r, 0); lg.position.set(FIRE.x, 0.07, FIRE.z); scene.add(lg); } }
const fireG = new THREE.Group(); fireG.position.set(FIRE.x, 0.06, FIRE.z); scene.add(fireG);
const fireF = flame(fireG, 1.4, { light: 5, glow: 1.6 });
const embers = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), basic(0xffb040)); m.userData.k = i * 0.37; scene.add(m); return m; });
const smoke = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xbfb8d0, transparent: true, opacity: 0.5, depthWrite: false })); m.userData.k = i / 5; scene.add(m); return m; });
const bowRest = { pos: V(FX + 0.1, 0.03, -0.45), rot: PI / 2 + 0.15 };

// =====================================================================================
// PASO NEVADO (x = 66): donde lo alcanzó la flecha
// =====================================================================================
snowGround(PX, 22, 30, 61);
range(PX, -20, 44, 8.5, { body: '#6a4f86', lit: '#8a6aa0', snow: '#ffe4ec', seed: 31, peaks: 9, ink: 5 });
range(PX + 1, -13, 34, 6.2, { body: '#4d4280', lit: '#6e5c9e', snow: '#f6eaff', seed: 33, peaks: 7 });
range(PX - 1, -8.5, 24, 3.8, { body: '#3b3668', lit: '#575090', snow: '#eef0ff', seed: 35, peaks: 6 });
{ const sg = new THREE.Group(); sg.position.set(PX - 2, 2.4, -21); scene.add(sg); sg.add(glowMesh(0xff9060, 8, 0.7)); sg.add(new THREE.Mesh(new THREE.CircleGeometry(0.8, 36), basic(0xffc080))); }
rock(PX - 2.2, 0, -2.0, 1.4, { seed: 12 }); rock(PX + 2.6, 0, -2.6, 1.7, { seed: 13 }); rock(PX + 0.6, 0, -4.0, 1.2, { seed: 14 }); rock(PX - 4.0, 0, -3.6, 1.6, { seed: 15 }); rock(PX + 3.8, 0, 0.2, 0.7, { seed: 16 });
k.cloud(PX - 2, 7.2, -12, 1.1).children.forEach(ch => ch.material = basic(0xd8a0b0));
const PA = V(PX - 1.1, 0, -0.75), PB = V(PX + 0.25, 0, 0.55);      // camino de Ötzi en el paso
const PDIR = PB.clone().sub(PA).normalize(), PFACE = Math.atan2(PDIR.x, PDIR.z);

// =====================================================================================
// LABORATORIO (x = 110): luz fría, negatoscopio con la radiografía, cámara fría, tabla de tatuajes, vitrina
// =====================================================================================
surface(scene, tex.tiles({ base: '#4a5878', line: '#2e3652', n: 4, seed: 7 }, 12, 9), 44, 30, LX, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#5c6e92', line: '#3a4466', n: 5, seed: 3 }, 16, 5), 40, 12, LX, 6, -1.8);
k.plane(scene, 0x1e1428, 40, 0.06, LX, 0.03, -1.79);
k.plane(scene, 0x3a4466, 40, 0.9, LX, 0.45, -1.785);
// negatoscopio (radiografía)
const XR = { x: LX + 0.95, y: 2.15, w: 1.25, h: 1.6 };
block(scene, 0xdfe3ea, XR.x - XR.w / 2 - 0.08, XR.x + XR.w / 2 + 0.08, XR.y - XR.h / 2 - 0.08, XR.y + XR.h / 2 + 0.08, -1.79, -1.72, 0.014);
const xrMat = new THREE.MeshBasicMaterial({ map: canvasTex(400, 512, (g, W, H) => {
  g.fillStyle = '#0d1a2a'; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(W / 2, H * 0.5, 20, W / 2, H * 0.5, W * 0.7); gr.addColorStop(0, 'rgba(120,170,220,0.35)'); gr.addColorStop(1, 'rgba(120,170,220,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(225,240,255,0.92)'; g.lineCap = 'round';
  g.fillStyle = 'rgba(70,110,150,0.55)'; g.beginPath(); g.ellipse(W / 2, H * 0.1, W * 0.13, H * 0.1, 0, 0, 7); g.fill(); g.lineWidth = 7; g.stroke();        // cráneo (base)
  g.fillStyle = 'rgba(70,110,150,0.4)'; g.beginPath(); g.moveTo(W * 0.42, H * 0.2); g.quadraticCurveTo(W * 0.08, H * 0.24, W * 0.08, H * 0.5); g.lineTo(W * 0.14, H * 0.92); g.lineTo(W * 0.86, H * 0.92); g.lineTo(W * 0.92, H * 0.5); g.quadraticCurveTo(W * 0.92, H * 0.24, W * 0.58, H * 0.2); g.fill();
  g.lineWidth = 12; g.beginPath(); g.moveTo(W / 2, H * 0.2); g.lineTo(W / 2, H * 0.92); g.stroke();                      // columna
  g.lineWidth = 5; for (let i = 0; i < 12; i++) { const y = H * (0.23 + i * 0.05); g.beginPath(); g.moveTo(W * 0.46, y); g.lineTo(W * 0.54, y); g.stroke(); }
  g.lineWidth = 6; for (let i = 0; i < 8; i++) { const y = H * (0.32 + i * 0.065), sp = W * (0.26 + 0.05 * Math.sin(i / 7 * PI)); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(W / 2 + s * 14, y - 6); g.quadraticCurveTo(W / 2 + s * sp, y - 24, W / 2 + s * sp * 1.2, y + 30); g.stroke(); } }
  g.lineWidth = 9; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(W / 2 + s * 12, H * 0.25); g.quadraticCurveTo(W / 2 + s * W * 0.2, H * 0.22, W / 2 + s * W * 0.34, H * 0.26); g.stroke();   // clavículas
    g.beginPath(); g.moveTo(W / 2 + s * W * 0.18, H * 0.27); g.lineTo(W / 2 + s * W * 0.33, H * 0.28); g.lineTo(W / 2 + s * W * 0.28, H * 0.45); g.closePath(); g.lineWidth = 5; g.stroke(); g.lineWidth = 9;   // omóplatos
    g.beginPath(); g.arc(W / 2 + s * W * 0.37, H * 0.3, 18, 0, 7); g.stroke(); g.beginPath(); g.moveTo(W / 2 + s * W * 0.39, H * 0.33); g.lineTo(W / 2 + s * W * 0.43, H * 0.62); g.stroke(); }
  g.lineWidth = 8; g.beginPath(); g.ellipse(W / 2, H * 0.9, W * 0.22, H * 0.06, 0, PI, 2 * PI); g.stroke();              // pelvis
  // la punta de flecha: hombro izquierdo (a la derecha de la placa)
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(W * 0.66, H * 0.305); g.lineTo(W * 0.715, H * 0.33); g.lineTo(W * 0.665, H * 0.36); g.lineTo(W * 0.68, H * 0.333); g.closePath(); g.fill();
  g.fillStyle = '#ffffff'; g.font = '600 20px Montserrat'; g.textAlign = 'left'; g.fillText('BZ  2001', 16, H - 16); g.textAlign = 'right'; g.fillText('R', W - 16, 30);
}) });
const xr = new THREE.Mesh(new THREE.PlaneGeometry(XR.w, XR.h), xrMat); xr.position.set(XR.x, XR.y, -1.715); scene.add(xr);
const AH = V(XR.x + (0.685 - 0.5) * XR.w, XR.y + (0.5 - 0.333) * XR.h, -1.705);
const ahGlow = glowMesh(0xff5a4a, 0.4, 0.9); ahGlow.position.copy(AH).setZ(-1.7); scene.add(ahGlow);
const ahRing = new THREE.Mesh(new THREE.RingGeometry(0.075, 0.095, 36), basic(0xff4a3a)); ahRing.position.copy(AH).setZ(-1.698); scene.add(ahRing);
const shRing = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.225, 40), basic(0xffd23a)); shRing.position.copy(AH).setZ(-1.699); shRing.position.x -= 0.03; scene.add(shRing);
// tabla de tatuajes (se van marcando)
const TT = { x: LX - 1.05, y: 2.15, w: 1.2, h: 1.55 };
const ttCv = document.createElement('canvas'); ttCv.width = 400; ttCv.height = 516; const ttTex = new THREE.CanvasTexture(ttCv); ttTex.colorSpace = THREE.SRGBColorSpace; ttTex.anisotropy = 8;
const TATS = [];
{ const r = rng(61); const spots = [[0.27, 0.36, 0], [0.75, 0.42, 1], [0.24, 0.72, 2], [0.31, 0.74, 3], [0.26, 0.88, 4], [0.33, 0.9, 5], [0.72, 0.6, 6], [0.78, 0.6, 7], [0.7, 0.78, 8], [0.79, 0.8, 9], [0.73, 0.9, 10], [0.8, 0.9, 11], [0.15, 0.5, 12], [0.36, 0.55, 13], [0.65, 0.45, 14], [0.85, 0.47, 15], [0.29, 0.62, 16], [0.76, 0.7, 17], [0.22, 0.8, 18]];
  for (const [x, y] of spots) TATS.push([x, y, 2 + Math.floor(r() * 3), r() < 0.25]); }
let ttK = -1;
function drawTats(n) {
  if (n === ttK) return; ttK = n; const g = ttCv.getContext('2d'), W = 400, H = 516;
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#eef2f8'; g.fillRect(8, 8, W - 16, H - 16);
  g.fillStyle = '#3a4466'; g.font = '800 30px Montserrat'; g.textAlign = 'center'; g.fillText('TATUAJES', W / 2, 46);
  g.font = '600 18px Montserrat'; g.fillText('FRENTE', W * 0.27, 84); g.fillText('ESPALDA', W * 0.76, 84);
  for (const cx of [0.27, 0.76]) {                                    // silueta
    const X = cx * W; g.fillStyle = '#c9d2e6'; g.strokeStyle = '#3a4466'; g.lineWidth = 4;
    g.beginPath(); g.arc(X, 120, 22, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(X - 34, 150); g.lineTo(X + 34, 150); g.lineTo(X + 56, 280); g.lineTo(X + 42, 284); g.lineTo(X + 30, 200); g.lineTo(X + 30, 300); g.lineTo(X + 34, 486); g.lineTo(X + 8, 486); g.lineTo(X, 320); g.lineTo(X - 8, 486); g.lineTo(X - 34, 486); g.lineTo(X - 30, 300); g.lineTo(X - 30, 200); g.lineTo(X - 42, 284); g.lineTo(X - 56, 280); g.closePath(); g.fill(); g.stroke();
  }
  g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < n && i < TATS.length; i++) { const [x, y, cnt, cross] = TATS[i], X = x * W, Y = y * H;
    if (cross) { g.beginPath(); g.moveTo(X - 9, Y); g.lineTo(X + 9, Y); g.moveTo(X, Y - 9); g.lineTo(X, Y + 9); g.stroke(); }
    else for (let j = 0; j < cnt; j++) { g.beginPath(); g.moveTo(X - 10, Y + (j - (cnt - 1) / 2) * 9); g.lineTo(X + 10, Y + (j - (cnt - 1) / 2) * 9); g.stroke(); } }
  ttTex.needsUpdate = true;
}
drawTats(0);
const tt = new THREE.Mesh(new THREE.PlaneGeometry(TT.w, TT.h), new THREE.MeshBasicMaterial({ map: ttTex })); tt.position.set(TT.x, TT.y, -1.77); scene.add(tt);
// cámara fría (como en el museo de Bolzano): puerta de acero con ventanita escarchada
{ block(scene, 0x9aa6be, LX - 3.3, LX - 2.2, 0, 2.4, -1.79, -1.62, 0.016);
  block(scene, 0x6a7896, LX - 2.35, LX - 2.28, 1.0, 1.4, -1.6, -1.56, 0.008);
  picture(scene, 0.4, 0.4, LX - 2.75, 1.65, -1.61, (g, W, H) => { g.fillStyle = '#9fd0ea'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 4, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.75)'; const r = rng(5); for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * W, r() * H, 3 + r() * 8, 0, 7); g.fill(); } g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 6, 0, 7); g.stroke(); });
  const s = k.sign('-6 °C', 0.5, 0.18, { bg: '#8fe0ff', fg: '#1e1428' }); s.position.set(LX - 2.75, 2.15, -1.6); scene.add(s); }
const mist = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0.4, depthWrite: false })); m.userData.k = i / 6; scene.add(m); return m; });
// estantes con frascos
picture(scene, 1.1, 0.9, LX + 2.95, 2.35, -1.77, (g, W, H) => { g.fillStyle = '#3a4466'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a3250'; for (const y of [0.46, 0.94]) g.fillRect(8, y * H - 10, W - 16, 12);
  const r = rng(9); for (let s = 0; s < 2; s++) for (let i = 0; i < 6; i++) { const x = 18 + i * 38, hh = 40 + r() * 24, y = (s ? 0.94 : 0.46) * H - 10; g.fillStyle = ['#59c36a', '#ffd23a', '#ff6a5a', '#6ab0ff', '#c88ad8'][Math.floor(r() * 5)]; g.fillRect(x, y - hh * 0.6, 28, hh * 0.6); g.strokeStyle = '#dfe3ea'; g.lineWidth = 4; g.strokeRect(x, y - hh, 28, hh); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); });
// camilla con el cuerpo TAPADO por una sábana
const bed = new THREE.Group(); bed.position.set(LX - 1.1, 0, 0.15); scene.add(bed);
{ block(bed, 0xb9c2d4, -0.85, 0.85, 0.7, 0.78, 0.35, -0.35, 0.014);
  for (const x of [-0.75, 0.75]) for (const z of [-0.28, 0.28]) block(bed, 0x6a7896, x - 0.03, x + 0.03, 0, 0.7, z + 0.03, z - 0.03, 0.008);
  const sheet = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.1, 6, 16), flat(0xf4f6fb)), 0.016); sheet.rotation.z = PI / 2; sheet.scale.set(1, 1, 1.25); sheet.position.set(0, 0.86, 0); bed.add(sheet);
  const sh2 = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), flat(0xf4f6fb)), 0.014); sh2.position.set(0.72, 0.9, 0); bed.add(sh2);
  const drape = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.16), flat(0xe6eaf2, { side: THREE.DoubleSide })); drape.position.set(0, 0.7, 0.36); bed.add(drape);
  const lbl = k.sign('3.300 a.C.', 0.5, 0.16, { bg: '#ffd23a', fg: '#1e1428' }); lbl.position.set(-0.55, 0.66, 0.37); bed.add(lbl); }
// vitrina con el hacha de cobre
const CASE = V(LX + 2.15, 0, -0.35);
{ block(scene, 0x3a4466, CASE.x - 0.3, CASE.x + 0.3, 0, 1.0, CASE.z + 0.3, CASE.z - 0.3, 0.016); block(scene, 0xd9a441, CASE.x - 0.32, CASE.x + 0.32, 1.0, 1.04, CASE.z + 0.32, CASE.z - 0.32, 0.01);
  const gl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.6), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.13, depthWrite: false })); gl.position.set(CASE.x, 1.39, CASE.z); scene.add(gl);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(gl.geometry), new THREE.LineBasicMaterial({ color: 0xdff3ff })); edges.position.copy(gl.position); scene.add(edges);
  const pl = new THREE.PointLight(0xfff0d0, 3, 3, 1.3); pl.position.set(CASE.x, 2.0, CASE.z + 0.6); scene.add(pl); }
const caseAxe = makeAxe(1.0); caseAxe.position.set(CASE.x - 0.05, 1.12, CASE.z);
const tubes = [];
{ const rack = new THREE.Group(); rack.position.set(LX + 3.0, 0, -1.2); scene.add(rack); block(rack, 0xdfe3ea, -0.5, 0.5, 0, 0.88, 0.3, -0.3); block(rack, 0x8a95ab, -0.55, 0.55, 0.88, 0.94, 0.35, -0.35);
  [0x59c36a, 0xff6a5a, 0x6ab0ff, 0xffd23a].forEach((col, i) => { const x = -0.3 + i * 0.18; const tb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 10), new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.55 })), 0.008); tb.position.set(x, 1.1, 0); rack.add(tb);
    const lq = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 10), basic(col)); lq.position.set(x, 1.03, 0); rack.add(lq);
    const bub = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 4), basic(0xffffff)); rack.add(bub); tubes.push({ bub, x }); }); }
const lampL = new THREE.Group(); lampL.position.set(LX + 0.2, 3.6, 0.2); scene.add(lampL);
{ block(lampL, 0x2b2f3a, -0.01, 0.01, 0, 1.0, 0.01, -0.01, 0.004); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 20, 1, true), flat(0x8a95ab, { side: THREE.DoubleSide })), 0.012); sh.position.y = -0.05; lampL.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), basic(0xeaf6ff)); bulb.position.y = -0.14; lampL.add(bulb); const g = glowMesh(0xbfe6ff, 1.0, 0.5); g.position.y = -0.16; lampL.add(g); }
{ const pl = new THREE.PointLight(0xcfe6ff, 7, 7, 1.2); pl.position.set(LX + 0.2, 2.4, 1.6); scene.add(pl);
  const pl2 = new THREE.PointLight(0x9fd0ff, 4, 6, 1.2); pl2.position.set(LX - 1.6, 2.2, 1.4); scene.add(pl2); }


// =====================================================================================
// POSES
// =====================================================================================
const head = { h: V(0, 0, 0), e: V(0, 0, 0), o: V(0, 0, 0), s: V(0, 0, 0) };
const ARR = c[2] + 0.25;                           // los excursionistas llegan
const hX = t => lerp(GX - 4.3, GX - 0.55, lin(t, 0, ARR)), eX = t => hX(t) - 0.95;
const hZ = t => lerp(-0.9, 0.35, lin(t, 0, ARR)), eZ = t => hZ(t) - 0.4;
function hiker(toon, t, x, z, side, kk) {
  const walking = t < ARR, ph = (x - (GX - 4.3)) / (2 * 0.32);
  const BODY = V(BX + 0.5, 0.2, BZ);
  let p;
  if (walking) p = { x, z, face: 1.15, walk: 1, phase: ph, stride: 0.32, lean: 0.12, look: t < c[2] - 0.3 ? V(x + 1.2, 1.35, 3) : V(GX - 0.35, 1.9, -2.2),
    handR: V(x + 0.32, 0.75 + 0.06 * Math.sin(ph * 2 * PI), z + 0.35), wR: 1, ...moodAt(t, [[0, 'neutral'], [c[2] - 0.1, 'happy'], [ARR, 'neutral']]) };
  else {
    const pointing = side > 0 && t > T.glaciar - 0.3 && t < T.alpinista;
    p = { x, z, face: t < T.alpinista - 0.1 ? 0.75 : 0.15 * side, squash: settle(t, ARR, 0.14) * breathe(t, kk), y: hop(t, T.cuerpo2 - 0.05, 0.14),
      look: t < T.alpinista - 0.1 ? BODY : V(x + 0.2 * side, 1.4, 9),
      handR: pointing ? V(x + 0.5, 1.15, z + 0.35) : V(x + 0.3, 0.75, z + 0.3), wR: 1,
      handL: side < 0 && t > T.alpinista ? V(x - 0.12, 1.25, z + 0.3) : null, wL: side < 0 && t > T.alpinista ? win(t, T.alpinista, c[3], 0.25) : 0,
      ...moodAt(t, [[0, 'neutral'], [T.cuerpo2 - 0.05, 'surprised'], [T.alpinista + 0.1, 'worried']]) };
  }
  toon.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk));
}
function poseHikers(t) {
  const on = t < c[3]; helmut.root.visible = erika.root.visible = on; poles.forEach(p => p.visible = on);
  if (!on) return;
  hiker(helmut, t, hX(t), hZ(t), 1, 0.3); hiker(erika, t, eX(t), eZ(t), -1, 1.4);
  helmut.head.getWorldPosition(head.h); erika.head.getWorldPosition(head.e);
  [helmut, erika].forEach((tn, i) => { tn.hand(1, hv); poles[i].position.copy(hv); poles[i].rotation.set(0.25, 0, -0.18); });
}

function otziItems(t, mode) {
  // mode: 'show' (la presentación), 'cold', 'walk', 'sit', 'pop'
  otzi.hand(1, hv); otzi.hand(0, tmp3);
  const axeInHand = mode === 'show' && t > T.hacha - 0.4 && t < T.carcaj - 0.2;
  if (axeInHand) { axe.position.copy(hv).add(tmp2.set(0, -0.2, 0)); axe.rotation.set(0, 0.3, -0.15 + 0.06 * Math.sin(t * 5)); }
  else { oBody.updateMatrixWorld(); tmp2.set(0.2, 0.42, 0.05); oBody.localToWorld(tmp2); axe.position.copy(tmp2); axe.quaternion.copy(otzi.root.quaternion); axe.rotateZ(0.25); axe.rotateY(PI / 2); }
  if (mode === 'sit' || mode === 'cold') { bow.position.copy(bowRest.pos); bow.rotation.set(0, 0, bowRest.rot); }
  else { bow.position.copy(tmp3).add(tmp2.set(0, 0.0, 0)); bow.rotation.set(0.05, 0, (mode === 'show' ? 0.05 : 0.12) + 0.03 * Math.sin(t * 1.7)); }
  const inHand = mode === 'show' && t > T.hongos - 0.3;
  shroomCord.visible = !inHand; shroomHand.visible = inHand;
  if (inHand) { shroomHand.position.copy(hv).add(tmp2.set(0, -0.02, 0.03)); shroomHand.rotation.z = 0.25 * Math.sin(t * 3); }
  meat.visible = mode === 'sit'; if (meat.visible) { meat.position.copy(hv).add(tmp2.set(0, -0.12, 0)); meat.rotation.set(0, 0, -0.4); }
}
function poseOtzi(t) {
  let p = null, mode = 'show';
  const OX = FX, OZ = 0.3;
  if (t >= LO && t < c[4]) {                                          // aparece y saluda
    const s = back(lin(t, LO + 0.05, LO + 0.4));
    p = { x: OX, z: OZ, face: 0.2, squash: Math.max(s, 0.05) * breathe(t), y: hop(t, LO + 0.05, 0.2),
      look: V(OX + 0.1, 1.45, 9), handR: V(OX + 0.38, 1.6 + 0.08 * Math.sin(t * 12), OZ + 0.2), wR: win(t, LO + 0.3, c[4] + 0.2, 0.2),
      ...moodAt(t, [[0, 'happy'], [T.otzi3, 'happy']]) };
  } else if (t >= c[4] && t < c[6]) {                                 // el equipo
    const turn = win(t, T.carcaj - 0.25, T.capa + 1.0, 0.35);
    const face = lerp(0.25, 1.75, turn);
    const raiseAxe = win(t, T.hacha - 0.3, T.arco + 0.1, 0.2), showBow = win(t, T.arco - 0.25, T.carcaj - 0.2, 0.2);
    let handR = V(OX + 0.3, 0.8, OZ + 0.2), wR = 0.3, handL = V(OX - 0.32, 0.9, OZ + 0.15), wL = 0.8;
    if (raiseAxe > 0) { handR = V(OX + 0.38, 1.3 + 0.15 * raiseAxe, OZ + 0.25); wR = raiseAxe; }
    if (showBow > 0) { handL = V(OX - 0.4, 1.0, OZ + 0.35); wL = 1; }
    if (t >= c[5]) {
      if (t < T.gorro - 0.2) { handR = V(OX + 0.1, 0.95, OZ + 0.32); wR = win(t, T.ropa - 0.3, T.gorro - 0.2, 0.2); handL = V(OX - 0.38, 0.85, OZ + 0.1); wL = 0.8; }
      else if (t < T.hongos - 0.3) { handR = V(OX + 0.18, 1.78, OZ + 0.15); wR = win(t, T.gorro - 0.25, T.hongos - 0.3, 0.2); }
      else { handR = V(OX + 0.36, 1.15 + 0.03 * Math.sin(t * 6), OZ + 0.42); wR = win(t, T.hongos - 0.3, c[6] + 0.3, 0.2); }
    }
    p = { x: OX, z: OZ, face, squash: settle(t, T.hacha - 0.1, 0.1) * breathe(t), y: hop(t, T.hacha - 0.2, 0.1) + hop(t, T.arco - 0.2, 0.08) + hop(t, T.gorro - 0.2, 0.08),
      look: turn > 0.3 ? V(OX + 0.2, 1.5, 9) : V(OX + 0.15, 1.45, 9), handR, wR, handL, wL,
      ...moodAt(t, [[0, 'happy'], [T.arco, 'neutral'], [T.carcaj, 'happy'], [c[5], 'neutral'], [T.gorro, 'happy'], [T.hongos, 'sly']]) };
  } else if (t >= c[6] && t < T.pero6) {                              // ¿murió de frío?
    mode = 'cold'; const sh = 0.025 * Math.sin(t * 45) * win(t, c[6] + 0.6, T.pero6, 0.2);
    p = { x: OX + sh, z: OZ, face: 0.2, crouch: 0.25, squash: breathe(t),
      look: V(OX + 0.1, 1.4, 9), handR: V(OX - 0.12, 1.0, OZ + 0.3), wR: win(t, c[6] + 0.3, T.pero6, 0.2), handL: V(OX + 0.12, 1.02, OZ + 0.3), wL: win(t, c[6] + 0.3, T.pero6, 0.2),
      tilt: 0.06 * Math.sin(t * 30), ...moodAt(t, [[0, 'neutral'], [c[6] + 0.5, 'worried']]) };
  } else if (t >= T.dispararon - 0.1 && t < c[8]) {                  // el paso: la flecha
    mode = 'walk';
    const w0 = T.dispararon - 0.6, u = lin(t, w0, HIT + 0.05), pos = PA.clone().lerp(PB, u), dist = PA.distanceTo(PB) * u;
    const kneel = prog(t, T.desangro - 0.1, T.desangro + 0.7), hitK = t > HIT ? 1 : 0;
    p = { x: pos.x, z: pos.z, face: PFACE - 0.25 * hitK, walk: t < HIT ? 1 : 0, phase: dist / 0.84, stride: 0.42,
      lean: hitK * (0.3 * Math.exp(-5 * (t - HIT)) + 0.25 * kneel), crouch: 1.0 * kneel, y: -0.05 * kneel + hop(t, HIT, 0.08, 0.3), squash: settle(t, HIT, 0.18) * breathe(t),
      look: t < HIT ? V(pos.x + 0.6, 1.4, 6) : V(pos.x + 0.4, 1.35, 9),
      handR: t > HIT ? V(pos.x - 0.12, 1.08 - 0.25 * kneel, pos.z + 0.25) : null, wR: hitK * 0.9,
      ...moodAt(t, [[0, 'neutral'], [HIT, 'surprised'], [HIT + 0.7, 'worried']]) };
  } else if (t >= c[8] && t < c[9]) {                                 // la última comida
    mode = 'sit'; const MX = FX + 0.6, MZ = 0.35, bite = Math.max(0, Math.sin((t - c[8]) * 3.2)) ** 3;
    p = { x: MX, z: MZ, face: 0.45, crouch: 1.0, y: -0.06, squash: breathe(t),
      look: t < T.cabra - 0.2 || t > T.menos - 0.3 ? V(MX + 0.2, 1.3, 9) : V(FX + 2.6, 1.6, -2.4),
      handR: V(MX + 0.25 - 0.14 * bite, 0.72 + 0.12 * bite, MZ + 0.38), wR: 1, handL: V(MX - 0.25, 0.6, MZ + 0.25), wL: 0.6,
      ...moodAt(t, [[0, 'happy'], [T.cabra, 'surprised'], [T.cabra + 0.8, 'happy'], [T.menos, 'neutral']]) };
  }
  if (!p) { otzi.root.visible = axe.visible = bow.visible = meat.visible = shroomHand.visible = false; return; }
  otzi.root.visible = axe.visible = true; bow.visible = mode !== 'walk';
  otzi.pose(alive({ blink: blinkAt(t, 0.9), ...p }, t, 3)); otzi.head.getWorldPosition(head.o);
  otziItems(t, mode);
}

function poseScientist(t) {
  let p = null;
  if (t >= c[3] && t < LO) {                                          // la lupa sobre la sábana
    const x = LX - 1.05, z = -0.62, lensUp = t < T.confirman + 0.2;
    p = { x, z, face: t < T.edad - 0.2 ? 0.1 : 0.7, squash: breathe(t, 4), y: hop(t, T.confirman, 0.12),
      look: t < T.cientif + 0.3 ? V(x + 0.1, 1.45, 9) : t < T.edad - 0.2 ? V(x - 0.2, 0.95, 0.2) : V(CASE.x, 1.3, CASE.z),
      handL: lensUp ? V(x - 0.25, 1.12, z + 0.45) : V(x - 0.35, 1.0, z + 0.3), wL: 1, handR: talk(t, x, z, 1, 2), wR: 0.6,
      ...moodAt(t, [[0, 'neutral'], [T.confirman, 'surprised'], [T.edad + 0.3, 'happy']]) };
  } else if (t >= T.pero6 && t < T.dispararon - 0.1) {               // la radiografía
    const x = LX + 0.15, z = 0.4, pt = t > T.hombro - 0.3;
    p = { x, z, face: t < T.radio - 0.1 ? 0.2 : 0.55, squash: breathe(t, 4), y: hop(t, T.punta - 0.05, 0.14),
      look: t < T.radio - 0.1 ? V(x + 0.2, 1.45, 9) : t < T.punta + 0.5 ? V(XR.x, XR.y, -1.7) : V(x + 0.3, 1.45, 9),
      handR: pt ? V(x + 0.45, 1.55, z - 0.1) : talk(t, x, z, 1, 1), wR: pt ? 1 : 0.6, handL: talk(t, x, z, -1, 3), wL: 0.5,
      ...moodAt(t, [[0, 'neutral'], [T.radio, 'neutral'], [T.punta, 'surprised'], [T.piedra + 0.5, 'worried']]) };
  } else if (t >= c[9] && t < c[11]) {                                // tatuajes y la vitrina
    const w0 = c[10] + 0.05, w1 = T.valiosa - 0.25;
    const x0 = LX - 0.15, x1 = CASE.x - 0.9;
    if (t < w0) p = { x: x0, z: 0.35, face: -0.45, squash: breathe(t, 4), y: hop(t, T.tatuajes - 0.1, 0.1),
      look: t < T.tatuajes + 0.3 ? V(TT.x, TT.y, -1.7) : V(x0 - 0.1, 1.45, 9),
      handL: V(x0 - 0.42, 1.5 + 0.04 * Math.sin(t * 5), 0.15), wL: win(t, c[9] + 0.2, w0, 0.2), handR: talk(t, x0, 0.35, 1, 1), wR: 0.6,
      ...moodAt(t, [[0, 'neutral'], [T.tatuajes, 'surprised'], [T.hollin, 'neutral']]) };
    else if (t < w1) p = { ...go(t, w0, w1, x0, x1, 0.44), z: 0.35, mood: 'neutral' };
    else p = { x: x1, z: 0.35, face: 0.5, squash: settle(t, w1, 0.12) * breathe(t, 4),
      look: t < T.valiosa + 0.2 ? V(CASE.x, 1.3, CASE.z) : V(x1 + 0.3, 1.45, 9),
      handR: V(x1 + 0.3, 1.25, 0.15), wR: win(t, w1, c[11], 0.2), handL: V(x1 - 0.05, 1.55, 0.42), wL: win(t, T.hacha10 + 0.3, c[11], 0.2), tilt: t > T.hacha10 + 0.3 ? 0.16 : 0,
      ...moodAt(t, [[0, 'neutral'], [T.valiosa, 'surprised'], [T.hacha10 + 0.4, 'worried']]) };
  }
  scientist.root.visible = !!p; lens.visible = !!p && t < LO;
  if (!p) return;
  scientist.pose(alive({ blink: blinkAt(t, 0.4), ...p }, t, 7)); scientist.head.getWorldPosition(head.s);
  if (lens.visible) { scientist.hand(0, hv); lens.position.copy(hv).add(tmp2.set(-0.08, 0.14, 0.03)); lens.rotation.set(0, -0.4, 0.1 * Math.sin(t * 2)); }
}

// =====================================================================================
// CUADRO
// =====================================================================================
const windPos = wind.geometry.attributes.position, fallPos = fall.geometry.attributes.position;
const arrowLocal = V(-0.16, 1.06, -0.15), arrowDirL = V(0.25, -0.1, 1).normalize(), qd = new THREE.Quaternion();
function frame(t) {
  poseHikers(t); poseOtzi(t); poseScientist(t);
  flames.forEach(f => { const fl = 0.86 + 0.1 * Math.sin(t * 17 + f.k) + 0.06 * Math.sin(t * 29 + f.k * 2);
    f.fo.scale.set(1, fl, 1); f.fi.scale.set(1, 0.9 + 0.2 * Math.sin(t * 23 + f.k), 1); f.g.rotation.z = 0.06 * Math.sin(t * 7 + f.k);
    f.gl.material.opacity = 0.45 + 0.15 * fl; if (f.pl) f.pl.intensity = f.base * fl; });
  // viento con nieve: en el glaciar (hasta c[3] y al final) y en el paso
  const inGl = t < c[3] || t >= c[11], inPass = t >= T.dispararon - 0.1 && t < c[8];
  wind.visible = inGl || inPass;
  if (wind.visible) { const cx = inGl ? GX - 1 : PX, gust = 1 + 0.5 * Math.sin(t * 0.9);
    for (let i = 0; i < WN; i++) { const [a, b, cc, d] = windSeed[i], u = ((t * (0.12 + 0.1 * d) * gust + a) % 1);
      windPos.setXYZ(i, cx - 7 + 14 * u, 0.1 + 4.2 * b + 0.25 * Math.sin(t * (2 + cc * 3) + i), -5 + 9 * cc); }
    windPos.needsUpdate = true; }
  // nieve que cae en el prado (¿murió de frío?)
  const fk = t >= c[6] && t < T.pero6 ? prog(t, c[6], c[6] + 0.6) : 0; fall.visible = fk > 0.01; fall.material.opacity = 0.95 * fk;
  if (fall.visible) { for (let i = 0; i < FN; i++) { const [a, b, cc, d] = fallSeed[i], sp = 0.6 + 0.5 * d, y = 4.5 - ((t * sp + a * 4.5) % 4.5);
      fallPos.setXYZ(i, FX + (b - 0.5) * 8 + 0.3 * Math.sin(t * (1 + cc) + i) + 0.4 * (4.5 - y), y, -4 + 7 * cc); } fallPos.needsUpdate = true; }
  // fogata: brasas y humo (se achica con el frío)
  fireG.scale.setScalar(t >= c[6] && t < T.pero6 ? lerp(1, 0.45, prog(t, c[6], c[6] + 1.5)) : 1);
  embers.forEach(m => { const u = (t * 0.7 + m.userData.k) % 1; m.position.set(FIRE.x + 0.15 * Math.sin(t * 3 + m.userData.k * 9), 0.2 + 1.0 * u, FIRE.z + 0.1 * Math.cos(t * 2 + m.userData.k * 5)); m.scale.setScalar(1 - u); });
  smoke.forEach(m => { const u = (t * 0.25 + m.userData.k) % 1; m.position.set(FIRE.x + 0.4 * u + 0.08 * Math.sin(t + m.userData.k * 7), 0.5 + 2.0 * u, FIRE.z - 0.2 * u); m.scale.setScalar(0.6 + 1.8 * u); m.material.opacity = 0.45 * (1 - u); });
  // cabra montés: mira, mueve la cabeza; con la "carne" se sobresalta
  { const ud = ibex.userData, alarm = t >= c[8] && t < c[9] ? win(t, T.cabra - 0.1, T.menos, 0.15) : 0;
    ud.neck.rotation.z = 0.15 * Math.sin(t * 1.3) + 0.25 * alarm; ud.hd.rotation.y = 0.3 * Math.sin(t * 0.8) - 0.6 * alarm; ud.tail.rotation.z = 1.2 + 0.3 * Math.sin(t * 9);
    ibex.position.y = 0.72 + hop(t, T.cabra - 0.1, 0.25, 0.5) + 0.005 * Math.sin(t * 3);
    ud.legs.forEach((l, i) => { l.rotation.z = 0.08 * Math.sin(t * 2 + i); }); }
  // la flecha
  const fly0 = HIT - 0.4;
  arrow.visible = t >= fly0 && t < c[8];
  speedLines.forEach(m => m.visible = false);
  if (arrow.visible) {
    oBody.updateMatrixWorld(); tmp.copy(arrowLocal); oBody.localToWorld(tmp);
    oBody.getWorldQuaternion(qd); tmp2.copy(arrowDirL).applyQuaternion(qd);
    if (t < HIT) { const u = prog(t, fly0, HIT); tmp3.copy(tmp).addScaledVector(tmp2, -9 * (1 - u)); tmp3.y += 0.6 * (1 - u) * (1 - u); arrow.position.copy(tmp3);
      arrow.lookAt(tmp3.clone().add(tmp2)); arrow.rotation.z += 0;
      speedLines.forEach((m, i) => { m.visible = true; m.position.copy(tmp3).addScaledVector(tmp2, -0.9 - i * 0.25); m.position.y += (i - 1) * 0.07; m.lookAt(m.position.clone().add(tmp2)); m.rotateX(PI / 2); });
    } else { arrow.position.copy(tmp).addScaledVector(tmp2, 0.0); arrow.lookAt(tmp.clone().add(tmp2)); }
  }
  // laboratorio
  const xrOn = t < T.radio - 0.15 ? 0.12 : t < T.radio + 0.35 ? (Math.sin(t * 60) > 0 ? 0.9 : 0.3) : 1;
  xrMat.color.setScalar(xrOn);
  const ahk = t >= T.punta - 0.1 && t < T.dispararon ? popIn(t, T.punta - 0.05, T.dispararon) : 0;
  ahGlow.visible = ahk > 0.01; ahGlow.scale.setScalar(Math.max(ahk, 0.001) * (1 + 0.25 * Math.sin(t * 9))); ahRing.visible = ahk > 0.01; ahRing.scale.setScalar(Math.max(ahk, 0.001) * (1 + 0.08 * Math.sin(t * 7)));
  const shk = t >= T.hombro - 0.2 && t < T.punta ? popIn(t, T.hombro - 0.15, T.punta) : 0; shRing.visible = shk > 0.01; shRing.scale.setScalar(Math.max(shk, 0.001)); shRing.rotation.z = t;
  drawTats(t >= c[9] && t < c[10] + 0.1 ? Math.floor(TATS.length * prog(t, T.tatuajes - 0.3, T.hollin - 0.1)) : t >= c[10] ? TATS.length : 0);
  caseAxe.rotation.y = 0.6 * Math.sin(t * 0.7); caseAxe.position.y = 1.12 + 0.02 * Math.sin(t * 1.8);
  tubes.forEach((b, i) => { const u = (t * 0.8 + i * 0.3) % 1; b.bub.position.set(b.x, 1.0 + 0.14 * u, 0); b.bub.scale.setScalar(1 - u * 0.6); });
  lampL.rotation.z = 0.04 * Math.sin(t * 1.1);
  mist.forEach(m => { const u = (t * 0.2 + m.userData.k) % 1; m.position.set(LX - 2.75 + 0.9 * u, 0.15 + 0.15 * Math.sin(t + m.userData.k * 6), -1.4 + 0.5 * u); m.scale.setScalar(0.7 + 1.5 * u); m.material.opacity = 0.4 * (1 - u); });
  // el cuerpo en el glaciar (no se ve al final: ya no está)
  mummy.visible = t < c[3] || t >= c[11];
  border.visible = !(t < c[1] - 0.1 || t >= c[11]);
  // el tirador desconocido
  const sk = t >= c[11] ? back(lin(t, T.nadie11 - 0.3, T.nadie11 + 0.2)) : 0;
  shooter.visible = sk > 0.01; shooter.scale.set(Math.max(sk, 0.001), Math.max(sk, 0.001), Math.max(sk, 0.001));
  shooter.position.set(GX - 2.5, 0.68, -4.6); shooter.rotation.y = 0.35 + 0.08 * Math.sin(t * 1.2); shooter.rotation.z = 0.03 * Math.sin(t * 2);
  { const bl = blinkAt(t, 0.3); shooter.userData.eyes.forEach(e => { e.scale.y = 0.6 * Math.max(1 - bl, 0.1); }); }

  // signos
  k.glyphAt(bang, head.h, 0.05, 0.62, t < c[3] ? popIn(t, T.cuerpo2 - 0.05, T.cuerpo2 + 0.9) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(bang2, head.e, 0.05, 0.6, t < c[3] ? popIn(t, T.cuerpo2 + 0.05, T.cuerpo2 + 0.9) : 0, -0.1 * Math.sin(t * 8));
  k.glyphAt(bang3, head.o, 0.42, 0.3, (t >= c[7] && t < c[8] ? popIn(t, HIT, HIT + 0.9) : 0) + (t >= c[8] && t < c[9] ? 0 : 0), 0.1 * Math.sin(t * 8));
  const qAt = t < c[2] ? tmp.set(BX + 0.3, 0.3, BZ + 0.2) : t < c[11] ? head.s : tmp.set(GX - 2.5, 2.1, -4.6);
  const qOn = (t >= c[1] && t < c[2] ? popIn(t, T.murio - 0.1, c[2] - 0.1) : 0) + (t >= c[11] ? popIn(t, T.quien - 0.1, END + 2) : 0);
  qMarks.forEach((m, i) => k.glyphAt(m, qAt, [-0.42, 0, 0.42][i] * (t >= c[11] ? 1.5 : 1), (t >= c[11] ? 0.35 : t >= c[10] ? 0.42 : 0.35) + [0, 0.16, 0][i] + 0.04 * Math.sin(t * 5 + i), Math.max(qOn, 0) * (t >= c[11] ? 1.4 : t < c[2] ? 0.6 : 1), 0.15 * Math.sin(t * 4 + i)));
  // destellos: el hacha (equipo, Edad del Cobre, vitrina)
  sparks.forEach((m, i) => {
    let on = 0, at3 = null;
    if (t >= c[3] && t < LO) { on = popIn(t, T.edad, LO); at3 = tmp2.set(CASE.x + 0.1, 1.55, CASE.z); }
    else if (t >= c[4] && t < c[5]) { on = 0.6 * popIn(t, T.hacha, T.arco); at3 = axe.position.clone().add(V(0.3, 0.55, 0.1)); }
    else if (t >= c[10] && t < c[11]) { on = popIn(t, T.valiosa - 0.1, c[11]); at3 = tmp2.set(CASE.x + 0.1, 1.55, CASE.z); }
    if (!at3) { m.visible = false; return; }
    k.glyphAt(m, at3, [-0.3, 0.3, -0.22, 0.25, 0, 0.05][i], [0.1, 0.15, -0.2, -0.18, 0.3, -0.32][i], on * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i);
  });
  drops.forEach((m, i) => k.glyphAt(m, head.o, [-0.38, 0.38][i], 0.15 + 0.05 * Math.sin(t * 6 + i), t >= c[6] && t < T.pero6 ? popIn(t, T.frio - 0.2, T.pero6) * 0.9 : 0, 0));
  puffA(t, LO + 0.05, FX, 0.3, 1); puffB(t, LO + 0.05, FX, 0.3, -1); puffC(t, T.desangro + 0.5, PB.x, PB.z, 1); puffD(t, ARR, hX(ARR), hZ(ARR), 1);
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const hx = t => hX(t), mid = t => (hX(t) + eX(t)) / 2;
const OTX = FX, FH = 1.4;
k.shots([
  { t: 0, pos: [BX + 0.35, 0.8, 4.5], look: [BX + 0.35, 0.75, -1] },
  { t: 1.0, pos: [BX - 1.0, 2.6, 4.2], look: [BX + 0.3, 0.05, 0] },
  { t: T.cinco0 - 0.65, pos: [BX + 1.1, 1.3, 3.9], look: [BX + 0.25, 0.1, 0] },
  { t: c[1] - 0.05, pos: [GX - 0.7, 2.6, 16], look: [GX - 0.7, 1.0, -3] },
  { t: T.murio - 0.35, pos: [BX + 0.05, 1.8, 4.4], look: [BX + 0.05, 0.2, 0] },
  { t: T.diez - 0.5, pos: [BX - 1.2, 1.9, 4.1], look: [BX + 0.1, 0.15, 0] },
  { t: c[2] - 0.15, pos: [mid(8.7) + 0.15, 1.7, 6.2], look: [mid(8.7) + 0.15, 1.25, 0] },
  { t: T.glaciar - 0.15, pos: [GX - 1.55, 1.9, 2.6], look: [BX + 0.3, 0.35, BZ] },
  { t: T.alpinista - 0.2, pos: [mid(14) + 0.1, 1.5, 5.4], look: [mid(14) + 0.1, 1.3, 0] },
  { t: c[3], pos: [LX - 1.05, 1.95, 2.6], look: [LX - 1.05, 1.15, -0.5], cut: true },
  { t: T.confirman - 0.1, pos: [LX - 0.6, 1.8, 4.3], look: [LX - 0.6, 1.1, -0.2] },
  { t: T.edad - 0.15, pos: [CASE.x - 0.1, 1.5, 1.9], look: [CASE.x - 0.1, 1.3, CASE.z] },
  { t: LO, pos: [OTX, 1.45, 2.3], look: [OTX, 1.35, 0.3], cut: true },
  { t: c[4], pos: [OTX + 0.25, 1.3, 4.6], look: [OTX + 0.25, 1.0, 0] },
  { t: T.hacha - 0.15, pos: [OTX + 0.35, 1.55, 2.3], look: [OTX + 0.3, 1.4, 0.3] },
  { t: T.arco - 0.15, pos: [OTX - 0.2, 1.2, 4.1], look: [OTX - 0.2, 0.95, 0] },
  { t: T.carcaj - 0.1, pos: [OTX - 0.15, 1.45, 2.7], look: [OTX - 0.05, 1.1, 0] },
  { t: T.capa - 0.1, pos: [OTX - 0.3, 1.15, 3.1], look: [OTX - 0.1, 0.95, 0.1] },
  { t: c[5], pos: [OTX, 1.3, 2.7], look: [OTX, 1.05, 0.3] },
  { t: T.gorro - 0.15, pos: [OTX + 0.05, 1.65, 1.9], look: [OTX + 0.05, 1.58, 0.3] },
  { t: T.hongos - 0.15, pos: [OTX + 0.3, 1.3, 2.1], look: [OTX + 0.3, 1.12, 0.4] },
  { t: c[6], pos: [OTX + 0.25, 1.9, 4.8], look: [OTX + 0.25, 1.2, -0.2] },
  { t: T.frio - 0.35, pos: [OTX, 1.42, 2.1], look: [OTX, 1.3, 0.3] },
  { t: T.pero6, pos: [LX + 0.45, 1.75, 4.5], look: [LX + 0.45, 1.6, -0.5], cut: true },
  { t: T.radio - 0.15, pos: [XR.x - 0.1, 2.0, 2.4], look: [XR.x, 2.05, -1.7] },
  { t: T.hombro - 0.15, pos: [AH.x - 0.02, AH.y, 0.75], look: [AH.x - 0.02, AH.y, -1.7] },
  { t: T.punta - 0.1, pos: [AH.x, AH.y, 0.3], look: [AH.x, AH.y, -1.7] },
  { t: T.piedra + 0.25, pos: [LX + 0.5, 1.6, 2.6], look: [LX + 0.65, 1.55, -0.4] },
  { t: T.dispararon - 0.1, pos: [PX + 1.4, 1.7, 4.4], look: [PX - 0.2, 1.15, -0.4], cut: true },
  { t: HIT + 0.05, pos: [PB.x - 1.0, 1.5, PB.z + 2.5], look: [PB.x - 0.1, 1.2, PB.z] },
  { t: T.desangro - 0.15, pos: [PB.x + 0.3, 2.5, PB.z + 5.6], look: [PB.x, 0.9, PB.z - 1] },
  { t: c[8], pos: [FX + 0.9, 1.3, 3.7], look: [FX + 0.9, 0.8, 0] },
  { t: T.cabra - 0.15, pos: [FX + 2.2, 1.75, 0.9], look: [FX + 2.55, 1.35, -2.4] },
  { t: T.menos - 0.15, pos: [FX + 0.7, 1.2, 2.2], look: [FX + 0.7, 1.08, 0.35] },
  { t: c[9], pos: [LX - 0.6, 1.8, 4.2], look: [LX - 0.6, 1.65, -0.8], cut: true },
  { t: T.tatuajes - 0.1, pos: [TT.x, TT.y - 0.05, 1.5], look: [TT.x, TT.y, -1.77] },
  { t: T.hollin - 0.15, pos: [LX - 0.1, 1.48, 2.2], look: [LX - 0.15, 1.42, 0.35] },
  { t: c[10], pos: [LX + 0.2, 1.7, 5.8], look: [LX + 0.2, 1.2, 0] },
  { t: T.valiosa - 0.2, pos: [CASE.x - 0.5, 1.6, 3.4], look: [CASE.x - 0.5, 1.35, -0.1], glide: true },
  { t: c[11], pos: [BX + 0.35, 0.8, 4.5], look: [BX + 0.35, 0.75, -1], cut: true },
  { t: T.hielo11 - 0.3, pos: [BX - 0.6, 1.5, 3.8], look: [BX + 0.1, 0.3, 0] },
  { t: T.nadie11 - 0.1, pos: [GX - 1.9, 2.1, 1.8], look: [GX - 2.45, 1.9, -4.6] },
  { t: T.otzi11 - 0.1, pos: [GX - 1.4, 2.4, 3.6], look: [GX - 2.2, 1.9, -4.6] },
]);
k.follow(t => t < c[3] ? head.h : t < LO ? head.s : t < T.pero6 ? head.o : t < T.dispararon - 0.1 ? head.s : t < c[9] ? head.o : t < c[11] ? head.s : tmp.set(GX - 2.5, 2.1, -4.6));

// =====================================================================================
// CARTELES
// =====================================================================================
const at3 = (v, dy) => () => tmp2.copy(v).setY(v.y + dy);
tag({ text: 'Alpes, 1991', big: true, off: BIG, from: 0.0, to: 1.7 });
tag({ text: '¿Un cuerpo?', at: () => tmp2.set(BX + 0.3, 0.35, BZ), off: [0, -300], from: 1.8, to: 2.8 });
tag({ text: '+5.000 años', big: true, off: BIG, from: T.cinco0 - 0.2, to: c[1] - 0.1 });
tag({ text: '¿Cómo murió?', big: true, off: BIG, from: T.murio - 0.35, to: T.diez - 0.15 });
tag({ text: '10 años', big: true, off: BIG, from: T.diez - 0.05, to: c[2] - 0.05 });
tag({ text: 'Italia - Austria', big: true, off: BIG, from: c[2] + 0.05, to: T.cuerpo2 - 0.25 });
tag({ text: '¿Un alpinista?', big: true, off: BIG, from: T.alpinista - 0.1, to: c[3] });
tag({ text: 'Edad del Cobre', big: true, off: BIG, from: T.edad - 0.05, to: LO });
tag({ text: 'ÖTZI', big: true, off: BIG, from: T.otzi3 - 0.05, to: c[4] + 0.6 });
tag({ text: 'Hace 5.300 años', at: at3(head.o, 0.5), off: [0, -330], from: T.otzi3 + 0.15, to: c[4] + 0.6 });
tag({ text: 'Hacha de cobre', at: () => tmp2.copy(axe.position).setY(axe.position.y + 0.6), off: [-120, -140], from: T.hacha + 0.05, to: T.arco - 0.2 });
tag({ text: 'Arco de 1,82 m', at: () => tmp2.copy(bow.position).setY(1.75), off: [-60, -170], from: T.arco + 0.1, to: T.carcaj - 0.15 });
tag({ text: 'Carcaj con flechas', at: () => quiver.getWorldPosition(tmp2), off: [170, -230], from: T.carcaj + 0.05, to: T.capa - 0.15 });
tag({ text: 'Capa de pasto', big: true, off: BIG, from: T.capa, to: c[5] });
tag({ text: 'Ropa de cuero', at: at3(head.o, -0.55), off: [200, -60], from: T.ropa, to: T.gorro - 0.2 });
tag({ text: 'Gorro de oso', at: at3(head.o, 0.35), off: [0, -230], from: T.gorro + 0.05, to: T.hongos - 0.2 });
tag({ text: 'Hongos medicinales', at: () => shroomHand.position, off: [-40, -260], from: T.hongos, to: c[6] });
tag({ text: '¿Murió de frío?', big: true, off: BIG, from: T.frio - 0.3, to: T.pero6 });
tag({ text: '2001', big: true, off: BIG, from: T.dosmil - 0.05, to: T.radio - 0.1 });
tag({ text: 'Radiografía', big: true, off: [540, 330], from: T.radio + 0.1, to: T.hombro - 0.2 });
tag({ text: 'Hombro izquierdo', big: true, off: [540, 1350], from: T.hombro, to: T.punta - 0.1 });
tag({ text: '¡Punta de flecha!', big: true, off: [540, 1350], from: T.punta, to: T.dispararon - 0.1 });
tag({ text: 'Por la espalda', big: true, off: BIG, from: HIT, to: T.desangro - 0.15 });
tag({ text: 'Murió en minutos', big: true, off: BIG, from: T.desangro + 0.1, to: c[8] });
tag({ text: 'Última comida', big: true, off: BIG, from: c[8] + 0.15, to: T.cabra - 0.15 });
tag({ text: 'Cabra montés', at: () => tmp2.copy(ibex.position).setY(ibex.position.y + 1.0), off: [-60, -150], from: T.cabra, to: T.menos - 0.2 });
tag({ text: '-2 h antes de morir', big: true, off: BIG, from: T.menos, to: c[9] });
tag({ text: '+60 tatuajes', big: true, off: [540, 240], from: T.tatuajes - 0.1, to: T.hollin - 0.15 });
tag({ text: 'Hechos con hollín', at: at3(head.s, 0.45), off: [60, -220], from: T.hollin, to: c[10] });
tag({ text: '¿Y el hacha?', big: true, off: BIG, from: c[10] + 0.1, to: T.valiosa - 0.2 });
tag({ text: 'Nadie se la llevó', big: true, off: BIG, from: T.valiosa - 0.1, to: c[11] });
tag({ text: '5.000 años después', big: true, off: BIG, from: c[11] + 0.05, to: T.hielo11 - 0.35 });
tag({ text: '¿Quién le disparó?', big: true, off: BIG, from: T.quien - 0.1, to: END + 1 });

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.5);
sfx(T.cinco0 - 0.3, 'riser_to', 0.9); sfx(T.cinco0 - 0.25, 'boom', 0.5);
sfx(T.murio - 0.1, 'boom', 0.45); sfx(T.diez - 0.05, 'thud', 0.35);
sfx(T.cuerpo2 - 0.05, 'riser_to', 0.8); sfx(T.cuerpo2 - 0.05, 'boom', 0.4);
sfx(T.edad - 0.1, 'riser_to', 0.8); sfx(T.edad - 0.05, 'boom', 0.45);
sfx(LO + 0.05, 'puff', 0.6);
sfx(T.hacha, 'clang', 0.45);
sfx(T.radio - 0.1, 'tap', 0.6); sfx(T.radio + 0.05, 'hiss', 0.35);
sfx(T.punta - 0.03, 'riser_to', 1); sfx(T.punta, 'boom', 0.55);
sfx(HIT - 0.4, 'whoosh', 0.9); sfx(HIT, 'thud', 0.8);
sfx(T.desangro + 0.5, 'thud', 0.4);
sfx(T.tatuajes - 0.1, 'pop', 0.5);
sfx(T.valiosa - 0.15, 'riser_to', 0.8); sfx(T.valiosa - 0.1, 'boom', 0.45);
sfx(T.quien - 0.1, 'riser_to', 1); sfx(T.quien - 0.1, 'boom', 0.6);

k.run(frame);
