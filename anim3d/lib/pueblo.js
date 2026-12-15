// Escenarios del pueblo de "inthistown". Mismo look de juguete 3D que lib/blocky.js: piezas redondeadas,
// colores pastel saturados, sol cálido con sombras suaves (o luna azul con luces cálidas), y cosas que se
// mueven solas (nubes, árboles, guirnaldas, agua, luces). Cada función arma un grupo y devuelve
//   { group, anchors, lights, update(t), follow(p), activar() }
// anchors: Vector3 con nombre para parar personajes y cámara (lola, vecinos[], camA, camB, foco, ...).
// update(t): llamar cada cuadro. follow(p): la sombra se calcula alrededor de p (donde mira la cámara).
// activar(): pone el cielo y la niebla de ESTE escenario (hace falta solo si hay varios en la misma página).
import * as THREE from 'three';
import { rng, canvasTex, gradientTex } from '/lib/kit.js';
import { rbox, toy, V4, LOOK4 } from '/lib/blocky.js';

export const CIELO = { dia: [[0, '#3f9ff0'], [0.55, '#9fd8fb'], [1, '#eaf7ff']], noche: [[0, '#101638'], [0.6, '#27316b'], [1, '#55488a']] };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
// v4: paleta de juego clásico (saturada, nada pastel); v3: la pastel aprobada
const WALLS = V4 ? [0xe0a868, 0x6f9fd8, 0xe27d6b, 0x8cc76a, 0xf2cf5b, 0xa88ad8, 0xcf6a4c, 0x63c2ae] : [0xffd9a8, 0xbfe3ff, 0xffc6d9, 0xc9f2c7, 0xfff0a8, 0xd9c9ff, 0xffb9a8, 0xb8f2e6];
const ROOFS = [0xe0605a, 0x5c6f9c, 0x9a5f48, 0x4f9d8f, 0xc8553d, 0x7a5c9c];
const DOORS = [0xe63946, 0x2a9d8f, 0xf4a261, 0x6a4c93, 0x1d6fb8, 0xffd23a];
const FLOWERS = [0xff5a7a, 0xffd23a, 0xffffff, 0xb96bff, 0xff8a1f];
const PASTO = V4 ? 0x4fae3c : 0x6cc04a, VEREDA = V4 ? 0xc9c4b8 : 0xd8d2c4, ASFALTO = V4 ? 0x3b3e46 : 0x5b5f6b, MADERA = 0xb9783f, PIEDRA = 0xcfc7ba;

/** Ajusta el render al look del canal: colores tal cual (sin "tone mapping") y sombras suaves. */
export function prepararRender(renderer) {
  renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}

// ---------- piezas ----------
const P = (g, w, h, d, color, x, y, z, opt = {}) => { const m = rbox(w, h, d, color, { x, y, z, ...opt }); g.add(m); return m; };
const glow = (color, k = 1, extra = {}) => toy(color, { emissive: color, emissiveIntensity: k, ...extra });
const cylM = (g, rt, rb, h, color, x, y, z, seg = 20) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), color.isMaterial ? color : toy(color)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const sph = (g, r, color, x, y, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), color.isMaterial ? color : toy(color)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
const texMat = (color, tex, extra = {}) => new THREE.MeshStandardMaterial({ color, map: tex, roughness: V4 ? 0.55 : 0.8, ...extra });
let _t = {};
const T = {                                             // texturas dibujadas por código (una sola vez)
  siding: () => _t.siding ||= canvasTex(256, (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(60,40,80,.13)'; g.fillRect(0, i * s / 9, s, 4); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, i * s / 9 + 4, s, 3); } }),
  grass: () => _t.grass ||= canvasTex(256, (g, s) => { const r = rng(5); g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); for (let i = 0; i < (V4 ? 0 : 260); i++) { g.fillStyle = r() < 0.5 ? 'rgba(20,90,20,.10)' : 'rgba(255,255,160,.12)'; g.beginPath(); g.ellipse(r() * s, r() * s, 3 + r() * 9, 2 + r() * 5, r() * 3, 0, 7); g.fill(); } }, 70),
  /** v4: placa base de juego viejo: tachitas circulares en grilla (sutiles: un poco de luz arriba y sombra abajo). */
  tachas: (n = 1) => _t['tachas' + n] ||= canvasTex(256, (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = (i + 0.5) * s / 4, y = (j + 0.5) * s / 4, r = s / 11;
    g.fillStyle = 'rgba(40,40,60,.09)'; g.beginPath(); g.arc(x + 2, y + 3, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - 1, y - 1, r, 0, 7); g.fill(); g.fillStyle = '#fafafa'; g.beginPath(); g.arc(x, y, r * 0.86, 0, 7); g.fill(); } }, n),
  tiles: (n = 1) => _t['tiles' + n] ||= canvasTex(256, (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); g.strokeStyle = 'rgba(70,60,90,.22)'; g.lineWidth = 5; g.strokeRect(0, 0, s, s); const r = rng(9); for (let i = 0; i < (V4 ? 0 : 30); i++) { g.fillStyle = 'rgba(90,80,110,.05)'; g.fillRect(r() * s, r() * s, 30, 12); } }, n),
  planks: (n = 1) => _t['planks' + n] ||= canvasTex(256, (g, s) => { const r = rng(3); g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(90,50,20,${0.04 + r() * 0.1})`; g.fillRect(i * s / 4, 0, s / 4, s); g.fillStyle = 'rgba(70,40,20,.3)'; g.fillRect(i * s / 4, 0, 3, s); g.fillRect(i * s / 4, (r() * s) | 0, s / 4, 3); } }, n),
  checker: (a, b, n) => _t['ch' + a + b + n] ||= canvasTex(256, (g, s) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s / 2, j * s / 2, s / 2, s / 2); } g.strokeStyle = 'rgba(80,60,60,.25)'; g.lineWidth = 3; g.strokeRect(0, 0, s / 2, s / 2); g.strokeRect(s / 2, s / 2, s / 2, s / 2); g.strokeRect(0, s / 2, s / 2, s / 2); g.strokeRect(s / 2, 0, s / 2, s / 2); }, n),
  bricks: (n = 1) => _t['br' + n] ||= canvasTex(256, (g, s) => { const r = rng(4); g.fillStyle = '#e9e2d6'; g.fillRect(0, 0, s, s); for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { g.fillStyle = `rgba(255,255,255,${0.75 + r() * 0.25})`; g.fillRect(i * 64 + (j % 2 ? 32 : 0) + 3, j * 32 + 3, 58, 26); } }, n),
};
/** Cartel con texto (prop aparte: cada idioma pone el suyo). Devuelve un grupo con la tabla y el texto al frente. */
export function cartel(texto, { w = 2.4, h = 0.6, color = '#ffffff', fondo = 0x3a2a55, borde = 0xffd23a, font = 'Montserrat' } = {}) {
  const g = new THREE.Group();
  g.add(rbox(w + 0.12, h + 0.12, 0.08, borde, { r: 0.04 })); g.add(rbox(w, h, 0.1, fondo, { r: 0.03 }));
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d');
  let px = c.height * 0.66; x.font = `800 ${px}px ${font}, sans-serif`; const tw = x.measureText(texto).width; if (tw > c.width * 0.88) px *= c.width * 0.88 / tw;
  x.font = `800 ${px}px ${font}, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(texto, c.width / 2, c.height * 0.53);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.z = 0.052; g.add(m);
  return g;
}
/** Cuadro/póster dibujado en un canvas, con marco. */
function lamina(g, w, h, x, y, z, paint, { ry = 0, marco = 0xffffff, luz = false } = {}) {
  const k = new THREE.Group(); k.position.set(x, y, z); k.rotation.y = ry; g.add(k);
  if (marco !== null) k.add(rbox(w + 0.08, h + 0.08, 0.04, marco, { r: 0.015 }));
  const tex = canvasTex(512, (c, s) => paint(c, s, s)); tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), luz ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); m.position.z = 0.022; k.add(m); return k;
}

function ventana(g, x, y, z, w, h, { ry = 0, noche = false, lit = true, cortina = 0xff8fb1, postigos = null, cajon = false, r = Math.random } = {}) {
  const k = new THREE.Group(); k.position.set(x, y, z); k.rotation.y = ry; g.add(k);
  P(k, w + 0.16, h + 0.16, 0.1, 0xffffff, 0, 0, 0, { r: 0.03 });
  const glass = noche ? (lit ? glow(0xffd76a, 1.0) : toy(0x2a3566)) : toy(0x9fdcff, { emissive: 0x9fdcff, emissiveIntensity: 0.25, roughness: 0.25 });
  P(k, w, h, 0.12, glass, 0, 0, 0, { r: 0.015, shadow: false });
  P(k, 0.045, h, 0.14, 0xffffff, 0, 0, 0, { shadow: false }); P(k, w, 0.045, 0.14, 0xffffff, 0, 0, 0, { shadow: false });
  for (const s of [-1, 1]) P(k, w * 0.2, h * 0.86, 0.125, cortina, s * w * 0.38, 0.02, 0, { r: 0.01, shadow: false });
  P(k, w + 0.26, 0.06, 0.18, 0xffffff, 0, -h / 2 - 0.1, 0.03, { r: 0.02 });
  if (postigos !== null) for (const s of [-1, 1]) P(k, w * 0.3, h + 0.1, 0.05, postigos, s * (w / 2 + w * 0.15 + 0.1), 0, 0, { r: 0.015 });
  if (cajon) { P(k, w + 0.1, 0.16, 0.2, 0x9a5f48, 0, -h / 2 - 0.2, 0.12, { r: 0.03 }); for (let i = 0; i < 5; i++) { P(k, 0.16, 0.14, 0.14, 0x4fae4a, -w / 2 + 0.1 + i * (w - 0.2) / 4, -h / 2 - 0.08, 0.12, { r: 0.05 }); P(k, 0.09, 0.09, 0.09, FLOWERS[Math.floor(r() * 5)], -w / 2 + 0.1 + i * (w - 0.2) / 4 + (r() - 0.5) * 0.06, -h / 2 + 0.02, 0.14, { r: 0.03 }); } }
  return k;
}
/** Techo a dos aguas (dos tablas gruesas + el triángulo de pared). El frente del triángulo mira a +z. */
function techo(g, w, d, rh, y, color, wall, z) {
  const k = new THREE.Group(); k.position.set(0, y, z); g.add(k);
  const a = Math.atan2(rh, w / 2), ov = 0.38, L = Math.hypot(w / 2, rh) + ov;
  for (const s of [-1, 1]) { const m = rbox(L, 0.16, d + 0.7, color, { r: 0.05 }); m.position.set(s * (w / 4 + ov * Math.cos(a) / 2 - 0.02), rh / 2 - ov * Math.sin(a) / 2 + 0.06, 0); m.rotation.z = -s * a; k.add(m); }
  P(k, 0.22, 0.16, d + 0.74, new THREE.Color(color).multiplyScalar(0.82).getHex(), 0, rh + 0.1, 0, { r: 0.06 });
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, rh); sh.closePath();
  const tri = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d - 0.06, bevelEnabled: false }), toy(wall)); tri.position.z = -(d - 0.06) / 2; tri.castShadow = tri.receiveShadow = true; k.add(tri);
  return k;
}
function casa(g, x, z, { seed = 1, ry = 0, noche = false, simple = false, pisos = null } = {}) {
  const r = rng(seed * 7919 + 13), pick = a => a[Math.floor(r() * a.length)];
  const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h);
  const W = 4.3 + r() * 1.1, fl = pisos ?? (r() < 0.42 ? 2 : 1), Hh = fl * 2.15 + 0.45, D = 4.6;
  const wall = WALLS[(seed * 3 + Math.floor(r() * 2)) % WALLS.length], roofC = pick(ROOFS), doorC = pick(DOORS), cort = pick(FLOWERS);
  const frente = r() < 0.55, post = r() < 0.5 ? pick([0x4f9d8f, 0x5c6f9c, 0xe0605a, 0x7a5c9c]) : null;
  P(h, W + 0.2, 0.3, D + 0.2, 0xb9b2a6, 0, 0.15, -D / 2, { r: 0.04 });
  P(h, W, Hh, D, texMat(wall, V4 && (seed % 2 === 0) ? (() => { const t = T.bricks(1).clone(); t.repeat.set(W / 1.1, Hh / 1.1); t.needsUpdate = true; return t; })() : T.siding()), 0, Hh / 2 + 0.25, -D / 2, { r: 0.04 });   // v4: la mitad de las casas, de ladrillo
  for (const s of [-1, 1]) P(h, 0.16, Hh, 0.16, 0xffffff, s * (W / 2 - 0.04), Hh / 2 + 0.25, -0.04, { r: 0.03 });
  P(h, W + 0.1, 0.14, D + 0.1, 0xffffff, 0, Hh + 0.25, -D / 2, { r: 0.04 });
  const rh = frente ? W * 0.36 : D * 0.34;
  if (frente) techo(h, W, D, rh, Hh + 0.3, roofC, wall, -D / 2);
  else { const t = techo(h, D, W, rh, Hh + 0.3, roofC, wall, 0); t.rotation.y = PI / 2; t.position.set(0, Hh + 0.3, -D / 2); }
  P(h, 0.5, 1.1, 0.5, 0xc86a55, W * 0.28, Hh + 0.3 + rh * 0.75, -D * 0.62, { r: 0.04 }); P(h, 0.6, 0.14, 0.6, 0xe9e2d6, W * 0.28, Hh + 0.9 + rh * 0.75, -D * 0.62, { r: 0.04 });
  if (frente) { const o = cylM(h, 0.3, 0.3, 0.1, 0xffffff, 0, Hh + 0.3 + rh * 0.42, 0.02, 20); o.rotation.x = PI / 2; const o2 = cylM(h, 0.22, 0.22, 0.12, noche ? glow(0xffd76a, 0.9) : toy(0x9fdcff, { emissive: 0x9fdcff, emissiveIntensity: 0.25 }), 0, Hh + 0.3 + rh * 0.42, 0.03, 20); o2.rotation.x = PI / 2; }
  // puerta con marco, vidrio, picaporte, escalones, alero y farolito
  const dx = (r() < 0.5 ? -1 : 1) * W * 0.22, dz = 0.02;
  P(h, 1.06, 1.94, 0.12, 0xffffff, dx, 1.2, dz, { r: 0.03 }); P(h, 0.86, 1.78, 0.16, doorC, dx, 1.16, dz, { r: 0.03 });
  P(h, 0.5, 0.42, 0.18, noche ? glow(0xffd76a, 0.8) : toy(0xbfe9ff), dx, 1.62, dz, { r: 0.03, shadow: false }); P(h, 0.09, 0.09, 0.09, 0xffd23a, dx + 0.3, 1.1, dz + 0.1, { r: 0.03 });
  P(h, 1.5, 0.14, 0.7, PIEDRA, dx, 0.07, 0.36, { r: 0.03 }); P(h, 1.3, 0.14, 0.4, PIEDRA, dx, 0.2, 0.2, { r: 0.03 });
  P(h, 1.5, 0.1, 0.7, roofC, dx, 2.32, 0.3, { r: 0.03, rx: 0.16 }); for (const s of [-1, 1]) P(h, 0.07, 0.5, 0.07, 0xffffff, dx + s * 0.66, 2.05, 0.5, { rx: -0.7 });
  P(h, 0.12, 0.16, 0.12, noche ? glow(0xfff0b0, 1.6) : toy(0xfff7d6), dx - 0.72, 1.75, 0.1, { r: 0.03, shadow: false });
  P(h, 0.8, 0.03, 0.45, 0xc8553d, dx, 0.285, 0.16, { r: 0.01, shadow: false });
  const wx = -Math.sign(dx) * W * 0.24, ww = Math.min(1.25, W * 0.26);
  ventana(h, wx, 1.45, 0.02, ww, 1.1, { noche, lit: r() < 0.75, cortina: cort, postigos: post, cajon: !simple && r() < 0.65, r });
  if (fl === 2) for (const s of [-1, 1]) ventana(h, s * W * 0.24, 3.55, 0.02, ww * 0.9, 1.0, { noche, lit: r() < 0.6, cortina: cort, postigos: post, r });
  if (!simple) for (const s of [-1, 1]) for (let f = 0; f < fl; f++) ventana(h, s * (W / 2 + 0.02), 1.45 + f * 2.1, -D * 0.5, 1.0, 1.0, { ry: s * PI / 2, noche, lit: r() < 0.5, cortina: cort, r });
  if (!simple) for (const s of [-1, 1]) if (Math.abs(s * W * 0.36 - dx) > 0.9) arbusto(h, s * W * 0.4, 0.45, 0.55 + r() * 0.2, r);
  h.scale.setScalar(ESC_CASA);
  return { group: h, W: W * ESC_CASA, D: D * ESC_CASA, H: (Hh + rh) * ESC_CASA, dx: dx * ESC_CASA, frente };
}
const ESC_CASA = 0.88;
const VERDES = [0x4fae4a, 0x5fbf52, 0x3f9d4f, 0x78c850];
function arbusto(g, x, z, s = 0.6, r = Math.random, flores = true) {
  const k = new THREE.Group(); k.position.set(x, 0, z); g.add(k);
  P(k, s * 1.3, s, s, VERDES[Math.floor(r() * 4)], 0, s * 0.45, 0, { r: s * 0.3 }); P(k, s * 0.8, s * 0.7, s * 0.8, VERDES[Math.floor(r() * 4)], s * 0.4, s * 0.7, 0.05, { r: s * 0.26 });
  if (flores) for (let i = 0; i < 4; i++) P(k, 0.08, 0.08, 0.08, FLOWERS[Math.floor(r() * 5)], (r() - 0.5) * s * 1.2, s * (0.6 + r() * 0.4), s * 0.44 + 0.02, { r: 0.03, shadow: false });
  return k;
}
function arbol(g, vivos, x, z, { h = 3.4, r = Math.random, tipo = 0 } = {}) {
  const k = new THREE.Group(); k.position.set(x, 0, z); g.add(k);
  P(k, 0.32, h * 0.55, 0.32, 0x8a5a33, 0, h * 0.27, 0, { r: 0.08 });
  const top = new THREE.Group(); top.position.y = h * 0.5; k.add(top);
  const c0 = VERDES[Math.floor(r() * 4)], c1 = VERDES[Math.floor(r() * 4)];
  if (tipo === 1) for (let i = 0; i < 3; i++) P(top, 1.7 - i * 0.45, 0.9, 1.7 - i * 0.45, i % 2 ? c1 : c0, 0, 0.3 + i * 0.7, 0, { r: 0.3, ry: i * 0.5 });
  else { P(top, 1.9, 1.5, 1.8, c0, 0, 0.75, 0, { r: 0.55 }); P(top, 1.2, 1.1, 1.2, c1, -0.7, 0.55, 0.25, { r: 0.42 }); P(top, 1.25, 1.1, 1.2, c1, 0.7, 0.75, -0.2, { r: 0.42 }); P(top, 1.2, 1.0, 1.2, c0, 0.1, 1.55, 0.1, { r: 0.42 }); }
  const ph = r() * 6; vivos.push(t => { top.rotation.z = 0.035 * Math.sin(t * 1.1 + ph); top.rotation.x = 0.025 * Math.sin(t * 0.9 + ph * 2); });
  return k;
}
function cerca(g, x0, x1, z, color = 0xffffff) {
  const n = Math.max(2, Math.round((x1 - x0) / 0.34));
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; P(g, 0.13, 0.62, 0.05, color, x, 0.33, z, { r: 0.02 }); }
  for (const y of [0.22, 0.48]) P(g, x1 - x0, 0.07, 0.04, color, (x0 + x1) / 2, y, z - 0.03, { r: 0.015 });
}
function buzon(g, x, z, color = 0xe63946, ry = 0) {
  const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = ry; k.scale.setScalar(0.8); g.add(k);
  P(k, 0.09, 0.95, 0.09, 0x8a5a33, 0, 0.47, 0, { r: 0.02 }); P(k, 0.3, 0.26, 0.48, color, 0, 1.02, 0, { r: 0.1 }); P(k, 0.24, 0.2, 0.02, new THREE.Color(color).multiplyScalar(0.75).getHex(), 0, 1.02, 0.245, { r: 0.008, shadow: false });
  P(k, 0.03, 0.2, 0.05, 0xffd23a, 0.165, 1.12, 0.08, { r: 0.01 }); P(k, 0.03, 0.09, 0.12, 0xffd23a, 0.165, 1.2, 0.11, { r: 0.01 });
  return k;
}
function farola(g, x, z, noche, { ry = 0, luzReal = false } = {}) {
  const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k);
  P(k, 0.3, 0.3, 0.3, 0x3a3f52, 0, 0.15, 0, { r: 0.06 }); P(k, 0.13, 3.5, 0.13, 0x3a3f52, 0, 1.9, 0, { r: 0.04 }); P(k, 0.1, 0.1, 0.9, 0x3a3f52, 0, 3.6, 0.38, { r: 0.04 });
  P(k, 0.34, 0.1, 0.34, 0x3a3f52, 0, 3.56, 0.78, { r: 0.04 }); P(k, 0.26, 0.2, 0.26, noche ? glow(0xffe9a3, 2.2) : toy(0xfff7d6), 0, 3.42, 0.78, { r: 0.07, shadow: false });
  if (noche) charco(k, 0, 0.78, 2.6, 0xffc56a, 0.55);
  return k;
}
function nube(g, vivos, x, y, z, s = 1, vel = 0.25) {
  const k = new THREE.Group(), m = toy(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.55 }); k.position.set(x, y, z); k.scale.setScalar(s); g.add(k);
  for (const [dx, dy, w, h] of [[0, 0, 3.2, 1.0], [-0.9, 0.5, 1.6, 1.0], [0.5, 0.65, 1.9, 1.2], [1.5, 0.2, 1.3, 0.8], [-1.7, 0.1, 1.1, 0.7]]) { const b = rbox(w, h, 1.2, m, { x: dx, y: dy, r: Math.min(w, h) * 0.45, shadow: false }); b.receiveShadow = false; k.add(b); }
  vivos.push(t => { k.position.x = ((x + t * vel + 70) % 140 + 140) % 140 - 70; });
  return k;
}
/** Alrededores lejanos: pasto hasta el horizonte, colinas en todas las direcciones, nubes (o luna y estrellas). */
function entorno(g, vivos, { noche = false, colinasR = 62, seed = 1, y = -0.005 } = {}) {
  const r = rng(seed * 31 + 7);
  const sue = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), texMat(PASTO, T.grass())); sue.rotation.x = -PI / 2; sue.position.y = y; sue.receiveShadow = true; g.add(sue);
  for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2 + r() * 0.1, R = colinasR + r() * 26, rad = 12 + r() * 12; const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 22, 12), toy([0x63b54a, 0x57a84a, 0x78c45a, 0x4e9f58][i % 4])); m.scale.y = 0.42 + r() * 0.2; m.position.set(Math.cos(a) * R, -1.5, Math.sin(a) * R); g.add(m); }
  if (!noche) for (let i = 0; i < 9; i++) nube(g, vivos, -60 + i * 15 + r() * 6, 15 + r() * 9, -38 - r() * 20 + (i % 3 === 0 ? 80 : 0), 1.6 + r() * 1.4, 0.3 + r() * 0.3);
  else {
    const n = 420, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * PI * 2, e = 0.08 + r() * 1.3, R = 170; pos[i * 3] = Math.cos(a) * Math.cos(e) * R; pos[i * 3 + 1] = Math.sin(e) * R; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * R; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const st = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, fog: false })); g.add(st);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })); moon.position.set(-38, 78, -130); g.add(moon);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), new THREE.MeshBasicMaterial({ color: 0xbfd0ff, transparent: true, opacity: 0.16, fog: false })); halo.position.copy(moon.position); g.add(halo);
    for (let i = 0; i < 4; i++) { const c = nube(g, vivos, -50 + i * 30, 20 + r() * 6, -45, 1.8, 0.2); c.traverse(m => { if (m.isMesh) m.material = toy(0x56609c, { emissive: 0x56609c, emissiveIntensity: 0.5 }); }); }
  }
}
/** Sol cálido + cielo (día), luna azul (noche) o lámpara de interior. La sombra sigue a follow(p). */
function luz(g, { noche = false, interior = false, dir = null, R = 10, amb = null, sol = null } = {}) {
  const hemi = interior ? new THREE.HemisphereLight(noche ? 0xfff0e6 : 0xfff3e0, noche ? 0xc4b4b4 : 0xc9a98a, amb ?? (noche ? 1.8 : 1.9))
    : new THREE.HemisphereLight(noche ? 0xe6ecff : 0xdcefff, noche ? 0xb4b8d6 : 0xa9c48a, amb ?? (noche ? 1.72 : 1.75));
  const sun = new THREE.DirectionalLight(noche ? (interior ? 0xffecd6 : 0xeef2ff) : 0xfff0d2, sol ?? (noche ? 1.5 : 1.75)); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 0.5, far: 60 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 5;
  if (V4) { hemi.intensity *= LOOK4.luz.hemi; hemi.groundColor.multiplyScalar(LOOK4.luz.suelo); sun.intensity *= LOOK4.luz.sol; }   // estilo v4: más degradé luz/sombra (plástico con volumen), mismo brillo arriba
  const off = new THREE.Vector3(...(dir || (noche ? [5, 9, 6] : [-6, 10, 7]))).normalize().multiplyScalar(26);
  g.add(hemi, sun, sun.target);
  const follow = p => { sun.target.position.set(p.x, 0, p.z); sun.position.set(p.x + off.x, off.y, p.z + off.z); sun.target.updateMatrixWorld(); };
  follow(V(0, 0, 0));
  return { hemi, sun, follow };
}
/** Noche (o salón oscuro) SIN oscurecer a los personajes: las luces quedan casi como de día y lo que se oscurece y azula es el
 *  decorado, multiplicando el color de sus materiales (copias: los personajes comparten el caché de materiales y no se tocan).
 *  Lo que brilla (ventanas, faroles, lucecitas) y lo dibujado sin luz queda igual. */
function anochecer(g, tinte = [0.36, 0.42, 0.72]) {
  const hechos = new Map();
  const conv = m => { if (!m.isMeshStandardMaterial || (m.emissiveIntensity > 0 && m.emissive.getHex() !== 0)) return m;
    if (!hechos.has(m)) { const c = m.clone(); c.color.setRGB(m.color.r * tinte[0], m.color.g * tinte[1], m.color.b * tinte[2]); hechos.set(m, c); } return hechos.get(m); };
  g.traverse(o => { if (o.isMesh && !o.userData.sinNoche) o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); });
}
/** Charco de luz pintado en el piso (no ilumina de verdad: no tiñe a los personajes). */
function charco(g, x, z, r, color, op = 0.5, y = 0.012) {
  const t = _t.charco ||= canvasTex(128, (c, s) => { const gr = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.clearRect(0, 0, s, s); c.fillStyle = gr; c.fillRect(0, 0, s, s); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r), new THREE.MeshBasicMaterial({ map: t, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  m.rotation.x = -PI / 2; m.position.set(x, y, z); m.renderOrder = 2; g.add(m); return m;
}
/** Achica un escenario entero (los interiores se modelan en grande y se llevan a la escala de los personajes). */
function escalar(g, k, anchors) {
  g.scale.setScalar(k);
  for (const v of Object.values(anchors)) { if (v && v.isVector3) v.multiplyScalar(k); else if (Array.isArray(v)) v.forEach(p => p.multiplyScalar(k)); }
  return anchors;
}
function base(scene, sky, fogColor, fogNear = 55, fogFar = 150) {
  const group = new THREE.Group(); scene.add(group); const vivos = [];
  const bg = typeof sky === 'number' ? new THREE.Color(sky) : gradientTex(sky), fog = fogColor === null ? null : new THREE.Fog(fogColor, fogNear, fogFar);
  const activar = () => { scene.background = bg; scene.fog = fog; };
  activar();
  return { group, vivos, activar, update: t => { for (const f of vivos) f(t); } };
}
function cable(g, a, b, sag = 0.5, color = 0x2b2f3a, rad = 0.018) {
  const mid = a.clone().lerp(b, 0.5); mid.y -= sag;
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 16, rad, 5), toy(color)); g.add(m); return { a, mid, b };
}
/** Guirnalda de banderines entre dos puntos; se mece con el viento. */
function guirnalda(g, vivos, a, b, { sag = 0.6, n = 12, colores = [0xff5a7a, 0xffd23a, 0x3fa7d6, 0x6fc35a, 0xb96bff, 0xff8a1f], luces = false, noche = false } = {}) {
  const c = cable(g, a, b, sag, 0xffffff, 0.012), curve = new THREE.QuadraticBezierCurve3(c.a, c.mid, c.b), ang = Math.atan2(b.x - a.x, b.z - a.z) + PI / 2, flags = [];
  for (let i = 0; i < n; i++) { const p = curve.getPoint((i + 0.5) / n), k = new THREE.Group(); k.position.copy(p); k.rotation.y = ang; g.add(k);
    if (luces) { const m = rbox(0.11, 0.14, 0.11, glow(colores[i % colores.length], noche ? 2.2 : 0.9), { y: -0.09, r: 0.045, shadow: false }); k.add(m); flags.push([k, i, m]); }
    else { const sh = new THREE.Shape(); sh.moveTo(-0.13, 0); sh.lineTo(0.13, 0); sh.lineTo(0, -0.3); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), toy(colores[i % colores.length], { side: THREE.DoubleSide })); m.castShadow = true; k.add(m); flags.push([k, i, m]); } }
  vivos.push(t => { for (const [k, i, m] of flags) { k.rotation.x = 0.22 * Math.sin(t * 2.6 + i * 0.7) + 0.08 * Math.sin(t * 5.3 + i); if (luces) m.material.emissiveIntensity = (noche ? 2.0 : 0.9) * (0.75 + 0.25 * Math.sin(t * 4 + i * 1.9)); } });
}
function gato(g, vivos, x, y, z, color = 0xf2a03d, ry = 0) {
  const k = new THREE.Group(); k.position.set(x, y, z); k.rotation.y = ry; g.add(k);
  P(k, 0.26, 0.2, 0.42, color, 0, 0.14, 0, { r: 0.07 }); const hd = new THREE.Group(); hd.position.set(0, 0.32, 0.2); k.add(hd);
  P(hd, 0.26, 0.22, 0.22, color, 0, 0, 0, { r: 0.07 }); for (const s of [-1, 1]) { P(hd, 0.08, 0.1, 0.06, color, s * 0.085, 0.14, 0, { r: 0.02 }); P(hd, 0.035, 0.045, 0.02, 0x2b1a36, s * 0.06, 0.01, 0.11, { r: 0.012, shadow: false }); }
  P(hd, 0.04, 0.03, 0.02, 0xff8fb1, 0, -0.04, 0.115, { r: 0.01, shadow: false });
  const tail = new THREE.Group(); tail.position.set(0, 0.2, -0.2); k.add(tail); P(tail, 0.07, 0.34, 0.07, color, 0, 0.15, 0, { r: 0.03 }); P(tail, 0.075, 0.1, 0.075, 0xffffff, 0, 0.33, 0, { r: 0.03 });
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) P(k, 0.08, 0.1, 0.08, 0xffffff, sx * 0.08, 0.04, sz * 0.14, { r: 0.025 });
  vivos.push(t => { tail.rotation.z = 0.5 * Math.sin(t * 2.2 + x); tail.rotation.x = -0.4 + 0.15 * Math.sin(t * 1.3); hd.rotation.z = 0.12 * Math.sin(t * 0.8 + x); hd.rotation.y = 0.3 * Math.sin(t * 0.5 + x); });
  return k;
}
function bici(g, x, z, color = 0xff5a7a, ry = 0, tilt = 0.18) {
  const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.set(0, ry, 0); g.add(k); const b = new THREE.Group(); b.rotation.x = tilt; k.add(b);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 22), toy(0x2b2f3a)); w.position.set(0, 0.34, s * 0.48); w.rotation.y = PI / 2; w.castShadow = true; b.add(w); const hub = cylM(b, 0.05, 0.05, 0.06, 0xcfcfd6, 0, 0.34, s * 0.48, 10); hub.rotation.z = PI / 2; }
  P(b, 0.05, 0.05, 0.78, color, 0, 0.62, 0.02, { r: 0.02, rx: 0.1 }); P(b, 0.05, 0.5, 0.05, color, 0, 0.5, 0.24, { r: 0.02, rx: -0.75 }); P(b, 0.05, 0.56, 0.05, color, 0, 0.5, -0.2, { r: 0.02, rx: 0.6 }); P(b, 0.05, 0.5, 0.05, color, 0, 0.56, 0.44, { r: 0.02, rx: 0.3 });
  P(b, 0.16, 0.06, 0.26, 0x2b2f3a, 0, 0.84, -0.3, { r: 0.025 }); P(b, 0.5, 0.05, 0.05, 0x2b2f3a, 0, 0.9, 0.38, { r: 0.02 }); P(b, 0.3, 0.2, 0.22, 0xb9783f, 0, 0.78, 0.56, { r: 0.03 });
  return k;
}
function banco(g, x, z, ry = 0, color = 0xe8744f) {
  const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k);
  for (let i = 0; i < 3; i++) P(k, 1.6, 0.06, 0.14, color, 0, 0.46, -0.16 + i * 0.16, { r: 0.02 }); for (let i = 0; i < 2; i++) P(k, 1.6, 0.14, 0.05, color, 0, 0.68 + i * 0.2, -0.27, { r: 0.02, rx: -0.12 });
  for (const s of [-1, 1]) { P(k, 0.08, 0.46, 0.5, 0x3a3f52, s * 0.68, 0.23, 0, { r: 0.02 }); P(k, 0.08, 0.5, 0.06, 0x3a3f52, s * 0.68, 0.7, -0.26, { r: 0.02, rx: -0.12 }); }
  return k;
}
function maceta(g, x, z, r = Math.random, s = 1) {
  const k = new THREE.Group(); k.position.set(x, 0, z); k.scale.setScalar(s); g.add(k);
  cylM(k, 0.2, 0.15, 0.3, 0xd9774a, 0, 0.15, 0, 12); P(k, 0.34, 0.3, 0.34, VERDES[Math.floor(r() * 4)], 0, 0.42, 0, { r: 0.12 });
  for (let i = 0; i < 3; i++) P(k, 0.1, 0.1, 0.1, FLOWERS[Math.floor(r() * 5)], (r() - 0.5) * 0.24, 0.56 + r() * 0.06, (r() - 0.5) * 0.24, { r: 0.035 });
  return k;
}
function fila(g, vivos, z, ry, { noche, seed, x0 = -32, x1 = 32, paso = 6.6, simple = false, lado = 1 }) {
  const r = rng(seed * 101 + 3), casas = [];
  for (let x = x0, i = 0; x <= x1; x += paso, i++) {
    const c = casa(g, x + (r() - 0.5) * 0.5, z, { seed: seed * 17 + i * 5 + (lado > 0 ? 0 : 100), ry, noche, simple }); c.x = x; casas.push(c);
    if (r() < 0.75) arbol(g, vivos, x + paso / 2 + (r() - 0.5), z - lado * (1.5 + r() * 2.5), { h: 3.2 + r() * 1.6, r, tipo: r() < 0.3 ? 1 : 0 });
  }
  return casas;
}

// =====================================================================================================
/** Calle del pueblo: vereda (y = 0, donde caminan los personajes), casas pastel con jardín, árboles y farolas.
 *  La vereda va por z entre -1 y 1,2; la calle queda del lado de la cámara (z > 1,3). */
export function calle(scene, { noche = false, seed = 1 } = {}) {
  const b = base(scene, noche ? CIELO.noche : CIELO.dia, noche ? 0x2c3470 : 0xcfeeff), g = b.group, vivos = b.vivos, r = rng(seed * 53 + 1);
  entorno(g, vivos, { noche, seed, y: -0.2 });
  const L = luz(g, { noche, R: 12 });
  for (const [z0, z1] of [[-1.0, -60], [8.1, 60]]) { const t = T.grass().clone(); t.repeat.set(46, Math.abs(z1 - z0) / 5.7); t.needsUpdate = true;      // jardines (al nivel de la vereda)
    const m = new THREE.Mesh(new THREE.BoxGeometry(260, 0.2, Math.abs(z1 - z0)), texMat(PASTO, t)); m.position.set(0, -0.1, (z0 + z1) / 2); m.receiveShadow = true; g.add(m); }
  // vereda con baldosas, cordón, calle con líneas y vereda de enfrente
  const ver = new THREE.Mesh(new THREE.BoxGeometry(140, 0.2, 2.2), texMat(VEREDA, (() => { const t = T.tiles(1).clone(); t.repeat.set(127, 2); t.needsUpdate = true; return t; })())); ver.position.set(0, -0.1, 0.1); ver.receiveShadow = true; g.add(ver);
  P(g, 140, 0.2, 0.16, 0xf1ece2, 0, -0.1, 1.28, { r: 0.04 });
  const asf = new THREE.Mesh(new THREE.BoxGeometry(140, 0.1, 4.4), toy(noche ? 0x4a4e63 : ASFALTO)); asf.position.set(0, -0.14, 3.55); asf.receiveShadow = true; g.add(asf);
  for (let x = -66; x < 68; x += 2.6) { const d = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.02, 0.14), toy(0xfff3c4)); d.position.set(x, -0.085, 3.55); d.receiveShadow = true; g.add(d); }
  P(g, 140, 0.2, 0.16, 0xf1ece2, 0, -0.1, 5.82, { r: 0.04 });
  const ver2 = ver.clone(); ver2.position.set(0, -0.1, 7.0); g.add(ver2);
  // casas de este lado (fondo) con su jardín, y de enfrente (detrás de la cámara, para los contraplanos)
  const casas = fila(g, vivos, -3.9, 0, { noche, seed, lado: 1 });
  fila(g, vivos, 12.2, PI, { noche, seed: seed + 9, lado: -1 });
  fila(g, vivos, -19, 0, { noche, seed: seed + 4, simple: true, paso: 7.4, lado: 1 });
  for (const [i, c] of casas.entries()) {
    const x = c.x, px = x + c.dx;                        // sendero de lajas hasta la puerta, cerca o cerco verde, buzón y flores
    for (let k = 0; k < 4; k++) P(g, 0.9, 0.05, 0.5, PIEDRA, px + (k % 2 ? 0.06 : -0.06), 0.012, -1.35 - k * 0.62, { r: 0.02, shadow: false });
    if (i % 3 !== 1) { cerca(g, x - 3.1, px - 0.75, -1.12, i % 2 ? 0xffffff : 0xfff0d6); cerca(g, px + 0.75, x + 3.1, -1.12, i % 2 ? 0xffffff : 0xfff0d6); }
    else for (let k = -3; k <= 3; k++) if (Math.abs(x + k * 0.95 - px) > 1.0) P(g, 0.9, 0.55, 0.5, VERDES[(k + 3) % 4], x + k * 0.95, 0.27, -1.3, { r: 0.16 });
    buzon(g, px + 0.95, -0.82, DOORS[(i + seed) % DOORS.length], 0);
    for (let k = 0; k < 5; k++) { const fx = x - 2.6 + r() * 5.2, fz = -1.7 - r() * 1.3; if (Math.abs(fx - px) < 0.7) continue; P(g, 0.05, 0.2, 0.05, 0x4fae4a, fx, 0.1, fz, { shadow: false }); P(g, 0.13, 0.13, 0.13, FLOWERS[Math.floor(r() * 5)], fx, 0.24, fz, { r: 0.05 }); }
    if (i % 2 === 0) maceta(g, px - 0.95, -2.9, r, 1.1);
  }
  // farolas con cables entre ellas, hidrante, banco, bici apoyada, gatos en un techo y en una cerca
  const postes = [-18, -11.5, -5.2, 4.6, 14, 22].map(x => { farola(g, x, 0.95, noche, { luzReal: Math.abs(x) < 9 }); return x; });
  for (let i = 0; i < postes.length - 1; i++) cable(g, V(postes[i], 3.74, 0.95), V(postes[i + 1], 3.74, 0.95), 0.45);
  const hid = new THREE.Group(); hid.position.set(2.2, 0, 0.95); g.add(hid); P(hid, 0.2, 0.5, 0.2, 0xffc145, 0, 0.25, 0, { r: 0.07 }); P(hid, 0.26, 0.1, 0.26, 0xffc145, 0, 0.5, 0, { r: 0.04 }); P(hid, 0.38, 0.1, 0.1, 0xe8a020, 0, 0.32, 0, { r: 0.03 });
  banco(g, -5.6, -0.72, 0, 0x4f9d8f); bici(g, 6.9, -0.9, 0xff5a7a, PI / 2 + 0.1, -0.2);
  if (casas[4]) gato(g, vivos, casas[4].x + 1.2, casas[4].H * 0.62 + 0.3, -5.6, 0xf2a03d, 0.4);
  gato(g, vivos, -1.55, 0.64, -1.12, 0x5a5f78, 0.2);
  P(g, 0.5, 0.7, 0.5, 0x3f9d6f, -7.4, 0.35, -0.75, { r: 0.08 }); P(g, 0.56, 0.08, 0.56, 0x35865e, -7.4, 0.74, -0.75, { r: 0.03 });
  for (const x of [-11, 9.2, 17]) arbol(g, vivos, x, 6.9, { h: 3.8, r });
  // primer plano del lado de la cámara: cerco verde bajo
  for (let x = -30; x <= 30; x += 1.5) P(g, 1.45, 0.7, 0.6, VERDES[Math.abs(Math.round(x)) % 4], x, 0.33, 8.1, { r: 0.2 });
  const anchors = { lola: V(0, 0, 0.15), vecinos: [V(-2.3, 0, -0.35), V(2.9, 0, -0.3), V(3.75, 0, -0.1), V(-4.6, 0, 0.3), V(6.2, 0, 0.4), V(-1.0, 0, -2.3)],
    camA: V(0.9, 0.75, 5.2), miraA: V(0, 1.2, 0), camB: V(-5.2, 2.6, 7.2), miraB: V(1.2, 1.3, -1.5), foco: V(0, 0, 0), casas: casas.map(c => V(c.x, 0, -3.9)) };
  if (noche) anochecer(g);
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar };
}

/** Plaza: fuente con agua que salta, bancos, kiosco con toldo rayado y globos, canteros, guirnaldas y palomas. */
export function plaza(scene, { noche = false, cartel: txt = 'KIOSCO', seed = 2 } = {}) {
  const b = base(scene, noche ? CIELO.noche : CIELO.dia, noche ? 0x2c3470 : 0xcfeeff), g = b.group, vivos = b.vivos, r = rng(seed * 77);
  entorno(g, vivos, { noche, seed }); const L = luz(g, { noche, R: 13 });
  const piso = cylM(g, 9.5, 9.5, 0.1, texMat(V4 ? 0xdcd2bf : 0xeadcc2, V4 ? T.tachas(26) : T.tiles(14)), 0, -0.05, -3, 48);   // v4: placa base con tachitas en grilla piso.castShadow = false;
  const aro = new THREE.Mesh(new THREE.RingGeometry(9.3, 9.9, 48), toy(0xcfbfa2)); aro.rotation.x = -PI / 2; aro.position.set(0, 0.004, -3); aro.receiveShadow = true; g.add(aro);
  const aro2 = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.7, 40), toy(0xe8a57a)); aro2.rotation.x = -PI / 2; aro2.position.set(0, 0.006, -3.6); aro2.receiveShadow = true; g.add(aro2);
  // fuente: dos platos, columna y chorros de agua (cubitos que saltan en arco)
  const f = new THREE.Group(); f.position.set(0, 0, -3.6); g.add(f);
  cylM(f, 1.9, 2.0, 0.42, PIEDRA, 0, 0.21, 0, 28); cylM(f, 2.0, 2.0, 0.08, 0xe9e2d6, 0, 0.44, 0, 28); const agua = toy(0x58c4f5, { emissive: 0x2a9fe0, emissiveIntensity: 0.35, roughness: 0.2 });
  cylM(f, 1.72, 1.72, 0.08, agua, 0, 0.45, 0, 28); cylM(f, 0.2, 0.3, 1.0, PIEDRA, 0, 0.9, 0, 14); cylM(f, 0.72, 0.3, 0.2, PIEDRA, 0, 1.42, 0, 20); cylM(f, 0.76, 0.76, 0.05, 0xe9e2d6, 0, 1.53, 0, 20); cylM(f, 0.62, 0.62, 0.06, agua, 0, 1.54, 0, 20);
  cylM(f, 0.1, 0.14, 0.42, PIEDRA, 0, 1.75, 0, 10); P(f, 0.22, 0.22, 0.22, 0xffd23a, 0, 2.04, 0, { r: 0.08, ry: 0.6 });
  const gotas = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 9; i++) { const d = rbox(0.06, 0.06, 0.06, agua, { r: 0.025, shadow: false }); f.add(d); gotas.push([d, j / 10 * PI * 2, i / 9]); }
  vivos.push(t => { for (const [d, a, o] of gotas) { const u = (t * 0.8 + o) % 1, R = 0.1 + u * 1.25, y = 2.0 + 1.5 * u - 3.0 * u * u; d.position.set(Math.cos(a) * R, Math.max(y, 0.5), Math.sin(a) * R); d.scale.setScalar(0.8 + 0.7 * u); d.rotation.set(t * 3 + a, t * 2, 0); } });
  for (const a of [0.55, PI - 0.55, PI + 0.6, -0.6]) banco(g, Math.cos(a) * 4.6, -3.6 + Math.sin(a) * 4.6, -a + PI / 2 + PI, 0xe8744f);
  // kiosco: mostrador, frascos, toldo a rayas, cartel y globos atados
  const k = new THREE.Group(); k.position.set(5.3, 0, -1.4); k.rotation.y = -0.55; g.add(k);
  P(k, 2.4, 1.0, 1.4, 0x3fa7d6, 0, 0.5, 0, { r: 0.05 }); P(k, 2.6, 0.1, 1.6, 0xfff3df, 0, 1.03, 0, { r: 0.04 }); P(k, 2.4, 1.5, 0.12, 0x2f8fc0, 0, 1.75, -0.64, { r: 0.04 });
  for (const s of [-1, 1]) P(k, 0.1, 1.6, 0.1, 0xffffff, s * 1.15, 1.8, 0.62, { r: 0.03 });
  for (let i = 0; i < 7; i++) P(k, 2.7 / 7, 0.08, 1.7, i % 2 ? 0xffffff : 0xff5a7a, -1.35 + (i + 0.5) * 2.7 / 7, 2.62, 0.1, { r: 0.02, rx: 0.14 });
  for (let i = 0; i < 7; i++) P(k, 2.7 / 7 - 0.02, 0.2, 0.05, i % 2 ? 0xffffff : 0xff5a7a, -1.35 + (i + 0.5) * 2.7 / 7, 2.42, 0.93, { r: 0.02 });
  for (let i = 0; i < 4; i++) { cylM(k, 0.13, 0.13, 0.3, toy(0xffffff, { transparent: true, opacity: 0.45 }), -0.85 + i * 0.42, 1.24, 0.3, 12); P(k, 0.17, 0.16, 0.17, FLOWERS[i], -0.85 + i * 0.42, 1.19, 0.3, { r: 0.05, shadow: false }); cylM(k, 0.14, 0.14, 0.05, 0xe63946, -0.85 + i * 0.42, 1.41, 0.3, 12); }
  for (let i = 0; i < 5; i++) P(k, 0.3, 0.2, 0.05, FLOWERS[(i + 2) % 5], -0.8 + i * 0.4, 1.6 + (i % 2) * 0.3, -0.56, { r: 0.02, rz: (i - 2) * 0.1 });
  const ct = cartel(txt, { w: 1.9, h: 0.42, fondo: 0xffffff, color: '#e63946', borde: 0xffd23a }); ct.position.set(0, 2.95, 0.5); k.add(ct);
  const globos = []; for (let i = 0; i < 5; i++) { const gl = new THREE.Group(); gl.position.set(-1.25, 1.1, 0.7); k.add(gl); const bb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), toy(FLOWERS[i], { roughness: 0.3 })); bb.scale.y = 1.2; bb.position.y = 1.5 + (i % 3) * 0.28; bb.castShadow = true; gl.add(bb); P(gl, 0.012, 1.4 + (i % 3) * 0.28, 0.012, 0xffffff, 0, 0.7 + (i % 3) * 0.14, 0, { shadow: false }); gl.rotation.z = (i - 2) * 0.16; gl.rotation.x = (i % 2 - 0.5) * 0.3; globos.push([gl, i, (i - 2) * 0.16]); }
  vivos.push(t => { for (const [gl, i, z0] of globos) { gl.rotation.z = z0 + 0.07 * Math.sin(t * 1.4 + i * 1.3); gl.rotation.x = (i % 2 - 0.5) * 0.3 + 0.06 * Math.sin(t * 1.1 + i); } });
  // canteros con flores, árboles en ronda, farolas con guirnaldas, casas alrededor, palomas
  for (const [x, z] of [[-6.2, -0.2], [6.6, -6.4], [-6.4, -6.8]]) { cylM(g, 1.2, 1.3, 0.36, 0xd9774a, x, 0.18, z, 16); cylM(g, 1.1, 1.1, 0.1, 0x7a5a3a, x, 0.36, z, 16); for (let i = 0; i < 12; i++) { const a = r() * 7, R = r() * 0.9; P(g, 0.2, 0.3, 0.2, VERDES[i % 4], x + Math.cos(a) * R, 0.5, z + Math.sin(a) * R, { r: 0.07 }); P(g, 0.16, 0.16, 0.16, FLOWERS[i % 5], x + Math.cos(a) * R, 0.7, z + Math.sin(a) * R, { r: 0.06 }); } }
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + 0.2; if (Math.abs(Math.sin(a) - 1) < 0.12) continue; arbol(g, vivos, Math.cos(a) * 12.4, -3 + Math.sin(a) * 12.4, { h: 3.6 + r() * 1.4, r, tipo: i % 4 === 0 ? 1 : 0 }); }
  const fp = [[-7.2, 2.2], [7.2, 2.2], [8.6, -6.5], [0, -11.2], [-8.6, -6.5]].map(([x, z]) => { farola(g, x, z, noche, { ry: Math.atan2(-x, -3 - z), luzReal: z > -8 }); return V(x, 3.5, z); });
  for (let i = 0; i < fp.length; i++) guirnalda(g, vivos, fp[i], fp[(i + 1) % fp.length], { sag: 0.9, n: 16, luces: i % 2 === 1, noche });
  for (let x = -26; x <= 26; x += 7.5) { casa(g, x, -18.5, { seed: seed * 7 + x, noche, simple: true }); casa(g, x, 16, { seed: seed * 9 + x, noche, simple: true, ry: PI }); }
  for (let z = -12; z <= 10; z += 7.5) { casa(g, -18.5, z, { seed: seed * 5 + z, noche, simple: true, ry: PI / 2 }); casa(g, 18.5, z, { seed: seed * 3 + z, noche, simple: true, ry: -PI / 2 }); }
  for (let i = 0; i < 6; i++) { const pg = new THREE.Group(); const px = -2.6 + r() * 2.2, pz = 0.3 + r() * 1.6; pg.position.set(px, 0, pz); pg.rotation.y = r() * 7; pg.scale.setScalar(0.6); g.add(pg);
    P(pg, 0.13, 0.12, 0.22, 0x9aa3b5, 0, 0.11, 0, { r: 0.05 }); const hd = new THREE.Group(); hd.position.set(0, 0.17, 0.1); pg.add(hd); P(hd, 0.09, 0.1, 0.09, 0x7d8799, 0, 0.04, 0, { r: 0.035 }); P(hd, 0.03, 0.025, 0.05, 0xffb347, 0, 0.03, 0.06, { r: 0.01, shadow: false });
    P(pg, 0.03, 0.06, 0.03, 0xff8a5a, -0.03, 0.03, 0, { shadow: false }); P(pg, 0.03, 0.06, 0.03, 0xff8a5a, 0.03, 0.03, 0, { shadow: false });
    vivos.push(t => { const u = (t * 1.7 + i * 0.37) % 1.6; hd.rotation.x = u < 0.3 ? 1.1 * Math.sin(u / 0.3 * PI) : 0; pg.position.y = 0.03 * Math.max(0, Math.sin(t * 6 + i * 2)) * (Math.sin(t * 0.7 + i) > 0.6 ? 1 : 0); }); }
  maceta(g, 3.6, -0.3, r, 1.2); buzon(g, -8.2, 3.2, 0x3fa7d6, 0.5); bici(g, -7.6, -3.4, 0x6fc35a, 0.3, 0.15);
  const anchors = { lola: V(-1.5, 0, 1.4), vecinos: [V(-3.4, 0, -0.6), V(1.0, 0, 0.3), V(1.9, 0, 0.6), V(-4.4, 0, 1.2), V(3.9, 0, -3.2), V(-3.4, 0, -6.2)], kiosco: V(4.2, 0, -0.3),
    camA: V(-1.9, 0.8, 6.6), miraA: V(-1.0, 1.25, 0), camB: V(-6.5, 3.4, 9.0), miraB: V(0.6, 1.2, -2.5), foco: V(-0.5, 0, 0) };
  if (noche) anochecer(g);
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar };
}

/** Cuarto de Lola: cama, ventana con cortinas que se mueven, escritorio con lámpara, estante con juguetes, pósters y lucecitas. */
export function casaLola(scene, { noche = false } = {}) {
  const b = base(scene, noche ? 0x1a1d3a : 0xbfe3ff, null), g = b.group, vivos = b.vivos, r = rng(41);
  const L = luz(g, { noche, interior: true, dir: noche ? [4, 6, 7] : [3.5, 7, 6], R: 7, sol: noche ? 1.35 : 1.35, amb: noche ? 1.05 : 1.85 });
  const X = 3.4, Z = -2.6, Hc = 3.3, pared = noche ? 0x9fb4e8 : 0xbfe0f2;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 14), texMat(0xe0a868, (() => { const t = T.planks(1).clone(); t.repeat.set(5, 9); t.needsUpdate = true; return t; })())); fl.rotation.x = -PI / 2; fl.position.set(0, 0, Z + 7); fl.receiveShadow = true; g.add(fl);
  const wl = (w, h, x, y, z, ry, c = pared) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toy(c)); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m; };
  wl(2 * X, Hc, 0, Hc / 2, Z, 0); wl(14, Hc, -X, Hc / 2, Z + 7, PI / 2); wl(14, Hc, X, Hc / 2, Z + 7, -PI / 2);
  const cl = wl(2 * X, 14, 0, Hc, Z + 7, 0, 0xf4f8fb); cl.rotation.x = PI / 2;
  P(g, 2 * X, 0.16, 0.06, 0xffffff, 0, 0.08, Z + 0.03, { r: 0.02 }); for (const s of [-1, 1]) P(g, 0.06, 0.16, 14, 0xffffff, s * (X - 0.03), 0.08, Z + 7, { r: 0.02 });
  P(g, 2 * X, 0.9, 0.05, noche ? 0xf0c9a0 : 0xffe1b8, 0, 0.6, Z + 0.025, { r: 0.01, shadow: false }); P(g, 2 * X, 0.07, 0.07, 0xffffff, 0, 1.07, Z + 0.035, { r: 0.02, shadow: false });
  // ventana con el cielo (o la luna), cortinas amarillas que se mecen
  const vx = 0.9, vy = 2.0, vw = 1.7, vh = 1.35;
  lamina(g, vw, vh, vx, vy, Z + 0.02, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); if (noche) { gr.addColorStop(0, '#101638'); gr.addColorStop(1, '#3d3f85'); } else { gr.addColorStop(0, '#3f9ff0'); gr.addColorStop(1, '#d7f1ff'); } c.fillStyle = gr; c.fillRect(0, 0, w, h);
    if (noche) { c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(w * 0.3, h * 0.3, 44, 0, 7); c.fill(); c.fillStyle = '#fff'; const q = rng(2); for (let i = 0; i < 40; i++) c.fillRect(q() * w, q() * h * 0.8, 4, 4); }
    else { c.fillStyle = '#fff'; for (const [x, y, s] of [[0.3, 0.3, 1], [0.72, 0.5, 0.7]]) { c.beginPath(); c.roundRect(w * x - 70 * s, h * y - 24 * s, 140 * s, 48 * s, 24 * s); c.fill(); c.beginPath(); c.arc(w * x - 10 * s, h * y - 22 * s, 34 * s, 0, 7); c.fill(); } }
    c.fillStyle = '#5fb24a'; c.beginPath(); c.ellipse(w * 0.3, h * 1.02, w * 0.5, h * 0.2, 0, 0, 7); c.fill(); c.fillStyle = '#4e9f58'; c.beginPath(); c.ellipse(w * 0.85, h * 1.04, w * 0.4, h * 0.26, 0, 0, 7); c.fill(); }, { luz: true });
  P(g, 0.06, vh, 0.07, 0xffffff, vx, vy, Z + 0.05, { shadow: false }); P(g, vw, 0.06, 0.07, 0xffffff, vx, vy, Z + 0.05, { shadow: false }); P(g, vw + 0.3, 0.08, 0.22, 0xffffff, vx, vy - vh / 2 - 0.08, Z + 0.1, { r: 0.03 });
  P(g, vw + 0.7, 0.07, 0.07, 0xb9783f, vx, vy + vh / 2 + 0.2, Z + 0.14, { r: 0.03 });
  for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(vx + s * (vw / 2 + 0.05), vy + vh / 2 + 0.2, Z + 0.14); g.add(c); for (let i = 0; i < 3; i++) P(c, 0.17, vh + 0.5, 0.07, i % 2 ? 0xffe27a : 0xffd23a, -s * (i * 0.15 - 0.1), -(vh + 0.5) / 2, 0.02 * (i % 2), { r: 0.03 }); vivos.push(t => { c.rotation.z = s * 0.035 * Math.sin(t * 1.3 + s); c.scale.x = 1 + 0.06 * Math.sin(t * 1.1 + s * 2); }); }
  P(g, 0.3, 0.22, 0.2, 0xd9774a, vx - 0.5, vy - vh / 2 + 0.07, Z + 0.14, { r: 0.05 }); P(g, 0.26, 0.3, 0.2, 0x4fae4a, vx - 0.5, vy - vh / 2 + 0.3, Z + 0.14, { r: 0.09 });
  // cama con acolchado naranja a lunares, almohada y un peluche
  const cama = new THREE.Group(); cama.position.set(-2.0, 0, Z + 1.25); g.add(cama);
  P(cama, 2.3, 0.3, 1.5, 0xfff3df, 0, 0.45, 0, { r: 0.08 }); P(cama, 2.4, 0.22, 1.6, 0xb9783f, 0, 0.2, 0, { r: 0.05 }); P(cama, 0.14, 1.15, 1.6, 0xb9783f, -1.2, 0.58, 0, { r: 0.05 }); P(cama, 0.12, 0.6, 1.6, 0xb9783f, 1.2, 0.36, 0, { r: 0.05 });
  P(cama, 1.5, 0.2, 1.56, 0xff8a1f, 0.38, 0.6, 0, { r: 0.08 }); P(cama, 0.2, 0.22, 1.58, 0xfff3df, -0.42, 0.61, 0, { r: 0.08 }); P(cama, 0.5, 0.18, 0.9, 0xffffff, -0.8, 0.66, 0, { r: 0.08, rz: 0.12 });
  for (let i = 0; i < 9; i++) P(cama, 0.13, 0.02, 0.13, 0xffd23a, -0.1 + (i % 3) * 0.48 + (Math.floor(i / 3) % 2) * 0.2, 0.705, -0.5 + Math.floor(i / 3) * 0.5, { r: 0.008, shadow: false });
  const pel = new THREE.Group(); pel.position.set(-0.75, 0.75, 0.45); pel.rotation.y = 0.5; cama.add(pel); P(pel, 0.24, 0.26, 0.2, 0xb96bff, 0, 0.13, 0, { r: 0.08 }); P(pel, 0.26, 0.22, 0.22, 0xb96bff, 0, 0.36, 0, { r: 0.08 }); for (const s of [-1, 1]) { P(pel, 0.08, 0.2, 0.06, 0xb96bff, s * 0.08, 0.54, 0, { r: 0.03 }); P(pel, 0.035, 0.035, 0.02, 0x2b1a36, s * 0.06, 0.38, 0.11, { shadow: false }); }
  // alfombra, mesa de luz, escritorio con lámpara, silla, estante con juguetes
  const alf = cylM(g, 1.25, 1.25, 0.03, 0xff7a8a, 0.3, 0.015, 0.4, 36); alf.castShadow = false; const alf2 = cylM(g, 0.95, 0.95, 0.034, 0xffd9de, 0.3, 0.016, 0.4, 36); alf2.castShadow = false; const alf3 = cylM(g, 0.55, 0.55, 0.038, 0xff7a8a, 0.3, 0.017, 0.4, 36); alf3.castShadow = false;
  P(g, 0.55, 0.55, 0.5, 0xffffff, -0.5, 0.275, Z + 0.3, { r: 0.04 }); P(g, 0.45, 0.16, 0.03, 0x3fa7d6, -0.5, 0.36, Z + 0.56, { r: 0.02 }); P(g, 0.08, 0.05, 0.04, 0xffd23a, -0.5, 0.36, Z + 0.585, { r: 0.015 });
  const rel = new THREE.Group(); rel.position.set(-0.5, 0.55, Z + 0.3); g.add(rel); P(rel, 0.26, 0.24, 0.12, 0xe63946, 0, 0.14, 0, { r: 0.06 }); P(rel, 0.18, 0.16, 0.02, 0xffffff, 0, 0.14, 0.065, { r: 0.04, shadow: false }); for (const s of [-1, 1]) P(rel, 0.08, 0.07, 0.08, 0xffd23a, s * 0.09, 0.28, 0, { r: 0.03 });
  const des = new THREE.Group(); des.position.set(2.65, 0, Z + 1.6); des.rotation.y = -PI / 2; g.add(des);
  P(des, 1.7, 0.08, 0.8, 0xfff3df, 0, 0.82, 0, { r: 0.03 }); for (const s of [-1, 1]) P(des, 0.08, 0.8, 0.7, 0xff8fb1, s * 0.78, 0.4, 0, { r: 0.03 }); P(des, 0.5, 0.36, 0.7, 0xff8fb1, 0.5, 0.6, 0, { r: 0.03 }); P(des, 0.1, 0.05, 0.04, 0xffffff, 0.5, 0.62, 0.36, { r: 0.015 });
  const lamp = new THREE.Group(); lamp.position.set(-0.55, 0.86, -0.15); des.add(lamp); cylM(lamp, 0.13, 0.15, 0.04, 0x3fa7d6, 0, 0.02, 0, 14); P(lamp, 0.04, 0.5, 0.04, 0x3fa7d6, 0, 0.27, 0, { rz: -0.25 }); P(lamp, 0.26, 0.16, 0.2, 0x3fa7d6, 0.14, 0.55, 0, { r: 0.06, rz: -0.5 }); P(lamp, 0.16, 0.04, 0.14, glow(0xfff0b0, noche ? 2.5 : 0.8), 0.17, 0.47, 0, { r: 0.015, rz: -0.5, shadow: false });
  if (noche) { const ch = charco(des, -0.3, 0.1, 1.5, 0xffc878, 0.6, 0.872); ch.userData.sinNoche = true; }
  for (let i = 0; i < 4; i++) P(des, 0.3 - i * 0.02, 0.05, 0.22, [0xe63946, 0x3fa7d6, 0xffd23a, 0x6fc35a][i], 0.15, 0.885 + i * 0.05, -0.1, { r: 0.012, ry: i * 0.2 });
  P(des, 0.4, 0.02, 0.3, 0xffffff, -0.1, 0.87, 0.2, { r: 0.005, ry: 0.2, shadow: false }); for (let i = 0; i < 3; i++) P(des, 0.03, 0.03, 0.2, [0xe63946, 0x3fa7d6, 0x6fc35a][i], -0.35 + i * 0.05, 0.875, 0.25, { ry: 0.5 + i * 0.4, shadow: false });
  const silla = new THREE.Group(); silla.position.set(1.85, 0, Z + 1.75); silla.rotation.y = -PI / 2 - 0.35; g.add(silla); P(silla, 0.5, 0.07, 0.5, 0x3fa7d6, 0, 0.5, 0, { r: 0.03 }); P(silla, 0.5, 0.55, 0.07, 0x3fa7d6, 0, 0.86, 0.23, { r: 0.03 }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P(silla, 0.06, 0.5, 0.06, 0xfff3df, sx * 0.2, 0.25, sz * 0.2, { r: 0.02 });
  P(g, 1.7, 0.07, 0.3, 0xfff3df, -1.9, 2.2, Z + 0.16, { r: 0.02 }); for (const s of [-1, 1]) P(g, 0.06, 0.2, 0.24, 0xb9783f, -1.9 + s * 0.7, 2.08, Z + 0.14, { r: 0.02 });
  P(g, 0.2, 0.2, 0.2, 0xe63946, -2.55, 2.34, Z + 0.17, { r: 0.03 }); P(g, 0.2, 0.2, 0.2, 0x3fa7d6, -2.33, 2.34, Z + 0.17, { r: 0.03, ry: 0.3 }); P(g, 0.2, 0.2, 0.2, 0xffd23a, -2.44, 2.54, Z + 0.17, { r: 0.03, ry: 0.2 });
  const coh = new THREE.Group(); coh.position.set(-1.85, 2.24, Z + 0.17); g.add(coh); cylM(coh, 0.09, 0.09, 0.3, 0xffffff, 0, 0.2, 0, 12); const nz = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 12), toy(0xe63946)); nz.position.y = 0.43; coh.add(nz); for (const s of [-1, 1]) P(coh, 0.08, 0.12, 0.03, 0xe63946, s * 0.11, 0.1, 0, { r: 0.01, rz: s * 0.4 });
  sph(g, 0.14, 0x6fc35a, -1.4, 2.38, Z + 0.17); for (let i = 0; i < 3; i++) P(g, 0.06, 0.26 - i * 0.03, 0.2, [0xb96bff, 0xff8a1f, 0x2ec4b6][i], -1.12 + i * 0.07, 2.36 - i * 0.015, Z + 0.17, { r: 0.012 });
  // pósters dibujados (sin texto ni marcas): cohete, rayo y planeta; patineta apoyada, caja de juguetes, pelota
  lamina(g, 0.8, 1.05, -2.3, 1.62, Z + 0.02, (c, w, h) => { c.fillStyle = '#2b2f6a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; const q = rng(8); for (let i = 0; i < 30; i++) c.fillRect(q() * w, q() * h, 6, 6); c.save(); c.translate(w / 2, h / 2); c.rotate(0.5); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-50, -120, 100, 220, 50); c.fill(); c.fillStyle = '#ff5a7a'; c.beginPath(); c.moveTo(-50, -70); c.quadraticCurveTo(0, -200, 50, -70); c.fill(); c.fillRect(-80, 50, 30, 70); c.fillRect(50, 50, 30, 70); c.fillStyle = '#3fa7d6'; c.beginPath(); c.arc(0, -20, 28, 0, 7); c.fill(); c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(-30, 100); c.lineTo(0, 190); c.lineTo(30, 100); c.fill(); c.restore(); }, { marco: 0xffd23a });
  lamina(g, 0.7, 0.7, -0.45, 2.1, Z + 0.02, (c, w, h) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, w, h); c.fillStyle = '#8b46e0'; c.beginPath(); c.moveTo(w * 0.58, h * 0.08); c.lineTo(w * 0.25, h * 0.55); c.lineTo(w * 0.47, h * 0.55); c.lineTo(w * 0.38, h * 0.93); c.lineTo(w * 0.76, h * 0.42); c.lineTo(w * 0.53, h * 0.42); c.closePath(); c.fill(); }, { marco: 0xffffff });
  lamina(g, 0.9, 0.65, X - 0.02, 2.15, Z + 1.6, (c, w, h) => { c.fillStyle = '#14b8a6'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff8a1f'; c.beginPath(); c.arc(w / 2, h / 2, 120, 0, 7); c.fill(); c.strokeStyle = '#fff3df'; c.lineWidth = 26; c.beginPath(); c.ellipse(w / 2, h / 2, 200, 50, -0.3, 0, 7); c.stroke(); }, { ry: -PI / 2, marco: 0xffffff });
  const pat = new THREE.Group(); pat.position.set(-3.22, 0, Z + 3.0); pat.rotation.set(0, PI / 2, 0); g.add(pat); const tb = new THREE.Group(); tb.rotation.x = -0.24; pat.add(tb); P(tb, 0.28, 0.95, 0.045, 0x14b8a6, 0, 0.52, 0, { r: 0.02 }); P(tb, 0.28, 0.12, 0.045, 0xffd23a, 0, 0.52, 0.003, { r: 0.02, shadow: false }); for (const y of [0.2, 0.84]) for (const s of [-1, 1]) { const w = cylM(tb, 0.055, 0.055, 0.05, 0xff5a7a, s * 0.11, y, 0.07, 10); w.rotation.z = PI / 2; }
  P(g, 0.9, 0.5, 0.6, 0x8b6bd6, 2.6, 0.25, Z + 3.4, { r: 0.05 }); P(g, 0.94, 0.08, 0.64, 0x7355bd, 2.6, 0.5, Z + 3.4, { r: 0.03 }); P(g, 0.22, 0.26, 0.22, 0xffd23a, 2.4, 0.66, Z + 3.35, { r: 0.05, ry: 0.4 }); sph(g, 0.17, 0xe63946, 2.8, 0.7, Z + 3.45); sph(g, 0.2, 0xffffff, 1.5, 0.2, Z + 0.6).receiveShadow = true;
  P(g, 0.55, 0.9, 0.06, 0xffffff, X - 0.03, 1.2, Z + 4.4, { r: 0.02, ry: 0 });
  // lucecitas de colores en la pared del fondo
  guirnalda(g, vivos, V(-X + 0.1, 3.0, Z + 0.1), V(-0.2, 3.02, Z + 0.1), { sag: 0.3, n: 9, luces: true, noche });
  guirnalda(g, vivos, V(-0.2, 3.02, Z + 0.1), V(X - 0.1, 3.0, Z + 0.1), { sag: 0.3, n: 9, luces: true, noche });
  const anchors = escalar(g, 0.74, { lola: V(0.3, 0, 0.5), vecinos: [V(-1.2, 0, 0.9), V(1.5, 0, 0.2)], cama: V(-1.6, 0.7, Z + 1.3), escritorio: V(1.9, 0, Z + 1.7), ventana: V(vx, vy, Z),
    camA: V(0.7, 1.3, 5.6), miraA: V(0.3, 1.3, 0), camB: V(-2.2, 2.4, 6.4), miraB: V(0.5, 1.2, -1.0), foco: V(0.2, 0, 0) });
  if (noche) anochecer(g, [0.6, 0.6, 0.86]);
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar };
}

/** Fiesta: salón oscuro con pista de discos luminosos que laten, cabina con parlantes, arco de globos,
 *  faroles de papel, guirnaldas, mesa con torta y reflectores de colores que barren (update). */
export function fiesta(scene, { seed = 3 } = {}) {
  const b = base(scene, 0x1a1030, null), g = b.group, vivos = b.vivos, r = rng(seed * 19);
  const L = luz(g, { noche: true, interior: true, dir: [2.5, 8, 7], R: 9, sol: 1.6, amb: 1.8 });
  L.sun.color.set(0xfff6f0); L.hemi.color.set(0xf6f0ff); L.hemi.groundColor.set(0xc0b4cc);
  const X = 7, Z = -6, Hc = 4.6;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 22), toy(0x3a2466, { roughness: 0.45 })); fl.rotation.x = -PI / 2; fl.position.set(0, 0, Z + 11); fl.receiveShadow = true; g.add(fl);
  const wl = (w, h, x, y, z, ry, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toy(c)); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m; };
  wl(2 * X, Hc, 0, Hc / 2, Z, 0, 0x5b3fa8); wl(22, Hc, -X, Hc / 2, Z + 11, PI / 2, 0x4c3494); wl(22, Hc, X, Hc / 2, Z + 11, -PI / 2, 0x4c3494); const cl = wl(2 * X, 22, 0, Hc, Z + 11, 0, 0x2a1b52); cl.rotation.x = PI / 2;
  P(g, 2 * X, 1.0, 0.08, 0x46308c, 0, 0.5, Z + 0.04, { r: 0.02, shadow: false }); P(g, 2 * X, 0.08, 0.1, 0xff5ab8, 0, 1.04, Z + 0.05, { r: 0.03, shadow: false });
  // pista: discos que se prenden en ola
  const pads = [], cols = [0xff4fa3, 0x35e0d0, 0xffd23a, 0x8f6bff, 0xff8a1f, 0x4fd16a];
  for (let i = -4; i <= 4; i++) for (let j = -3; j <= 4; j++) { const x = i * 1.25 + (j % 2 ? 0.62 : 0), z = -1.2 + j * 1.08; if (Math.abs(x) > 5.4) continue; const c = cols[((i + 9) * 2 + (j + 9) * 3) % cols.length];
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.03, 26), toy(c, { emissive: c, emissiveIntensity: 0.5, roughness: 0.35 })); m.position.set(x, 0.015, z); m.receiveShadow = true; g.add(m); pads.push([m, x, z]); }
  vivos.push(t => { for (const [m, x, z] of pads) { const w = 0.5 + 0.5 * Math.sin(t * 5.2 - Math.hypot(x, z + 1) * 1.5); m.material.emissiveIntensity = 0.25 + 1.2 * w * w; } });
  // cabina: tarima, mesa con bandejas, parlantes que laten
  P(g, 6.2, 0.4, 2.0, 0x2a1b52, 0, 0.2, Z + 1.1, { r: 0.05 }); P(g, 6.2, 0.06, 0.08, 0x35e0d0, 0, 0.42, Z + 2.08, { r: 0.02, shadow: false });
  P(g, 2.5, 0.9, 0.8, 0xff4fa3, 0, 0.85, Z + 1.3, { r: 0.06 }); P(g, 2.6, 0.08, 0.9, 0x2a1b52, 0, 1.33, Z + 1.3, { r: 0.03 });
  const discos = []; for (const s of [-1, 1]) { cylM(g, 0.36, 0.36, 0.05, 0x1c1c26, s * 0.7, 1.4, Z + 1.3, 22); const d = cylM(g, 0.12, 0.12, 0.06, s > 0 ? 0xffd23a : 0x35e0d0, s * 0.7, 1.405, Z + 1.3, 6); discos.push(d); }
  for (let i = 0; i < 4; i++) P(g, 0.06, 0.05, 0.06, cols[i], -0.14 + i * 0.09, 1.4, Z + 1.3, { r: 0.015, shadow: false });
  const estrella = new THREE.Group(); estrella.position.set(0, 0.86, Z + 1.72); g.add(estrella); for (let i = 0; i < 2; i++) P(estrella, 0.4, 0.4, 0.04, glow(0xffd23a, 1.2), 0, 0, 0, { r: 0.03, rz: i * PI / 4, shadow: false });
  const conos = []; for (const s of [-1, 1]) { const sp = new THREE.Group(); sp.position.set(s * 2.35, 0.4, Z + 1.2); sp.rotation.y = -s * 0.25; g.add(sp); P(sp, 1.0, 2.0, 0.8, 0x24183f, 0, 1.0, 0, { r: 0.06 });
    for (const [y, rr] of [[0.6, 0.34], [1.45, 0.24]]) { const c = cylM(sp, rr, rr, 0.08, 0x1c1c26, 0, y, 0.4, 22); c.rotation.x = PI / 2; const c2 = cylM(sp, rr * 0.55, rr * 0.7, 0.1, glow(s > 0 ? 0x35e0d0 : 0xff4fa3, 0.8), 0, y, 0.42, 18); c2.rotation.x = PI / 2; conos.push(c2); } }
  vivos.push(t => { const k = Math.abs(Math.sin(t * 5.2)); for (const c of conos) c.scale.set(1 + 0.18 * k, 1, 1 + 0.18 * k); discos.forEach((d, i) => d.rotation.y = t * (i ? 2.5 : -2.5)); estrella.rotation.z = 0.2 * Math.sin(t * 2.6); estrella.scale.setScalar(1 + 0.1 * k); });
  // arco de globos sobre la cabina
  const gls = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * PI, x = Math.cos(a) * 3.6, y = 0.5 + Math.sin(a) * 3.3; for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3 + r() * 0.1, 16, 12), toy(cols[(i + k * 2) % cols.length], { roughness: 0.25 })); m.position.set(x + (r() - 0.5) * 0.3, y + (r() - 0.5) * 0.3, Z + 0.45 + k * 0.32); m.castShadow = true; g.add(m); gls.push([m, m.position.y, i + k]); } }
  vivos.push(t => { for (const [m, y, i] of gls) m.position.y = y + 0.035 * Math.sin(t * 2 + i * 1.7); });
  // faroles de papel colgando (se mecen y brillan) y guirnaldas cruzadas
  const far = []; for (const [x, z, y, c] of [[-4.4, -1.5, 3.2, 0xff8a1f], [-1.6, 0.6, 3.5, 0x35e0d0], [1.8, -0.9, 3.3, 0xffd23a], [4.5, 0.8, 3.45, 0xff4fa3], [-3.2, 2.6, 3.55, 0x8f6bff], [3.0, 2.9, 3.4, 0x4fd16a], [0.2, -3.4, 3.6, 0xff4fa3], [-5.4, -4.2, 3.4, 0xffd23a], [5.5, -3.8, 3.5, 0x35e0d0]]) {
    const k = new THREE.Group(); k.position.set(x, Hc, z); g.add(k); P(k, 0.015, Hc - y, 0.015, 0xffffff, 0, -(Hc - y) / 2, 0, { shadow: false }); P(k, 0.5, 0.55, 0.5, glow(c, 1.1), 0, -(Hc - y) - 0.25, 0, { r: 0.2, shadow: false }); P(k, 0.24, 0.06, 0.24, 0x2a1b52, 0, -(Hc - y) + 0.02, 0, { r: 0.02, shadow: false }); P(k, 0.24, 0.06, 0.24, 0x2a1b52, 0, -(Hc - y) - 0.53, 0, { r: 0.02, shadow: false });
    charco(g, x, z, 1.5, c, 0.35, 0.05); far.push([k, x + z]); }
  vivos.push(t => { for (const [k, p] of far) { k.rotation.z = 0.07 * Math.sin(t * 1.5 + p); k.rotation.x = 0.05 * Math.sin(t * 1.2 + p * 2); } });
  guirnalda(g, vivos, V(-X, 3.9, Z + 0.3), V(X, 3.9, 4), { sag: 0.9, n: 22 }); guirnalda(g, vivos, V(X, 3.9, Z + 0.3), V(-X, 3.9, 4), { sag: 0.9, n: 22 });
  guirnalda(g, vivos, V(-X + 0.1, 3.6, Z + 0.15), V(X - 0.1, 3.6, Z + 0.15), { sag: 0.5, n: 20, luces: true, noche: true });
  // mesa con mantel, torta de tres pisos con velas, vasos y pizza; regalos apilados; serpentinas en el piso
  const mesa = new THREE.Group(); mesa.position.set(-5.2, 0, 0.2); mesa.rotation.y = PI / 2 - 0.15; g.add(mesa); P(mesa, 2.6, 0.85, 1.0, 0xfff3df, 0, 0.43, 0, { r: 0.05 }); P(mesa, 2.7, 0.06, 1.1, 0xff4fa3, 0, 0.88, 0, { r: 0.02 });
  for (let i = 0; i < 3; i++) cylM(mesa, 0.38 - i * 0.1, 0.38 - i * 0.1, 0.2, i % 2 ? 0xffd9de : 0xfff3df, -0.2, 1.02 + i * 0.2, 0, 22), cylM(mesa, 0.39 - i * 0.1, 0.39 - i * 0.1, 0.045, 0xff5a7a, -0.2, 1.125 + i * 0.2, 0, 22);
  const velas = []; for (let i = 0; i < 3; i++) { P(mesa, 0.03, 0.14, 0.03, cols[i], -0.2 + (i - 1) * 0.07, 1.62, 0, { shadow: false }); const f = rbox(0.045, 0.07, 0.045, glow(0xffc145, 2.5), { x: -0.2 + (i - 1) * 0.07, y: 1.73, r: 0.02, shadow: false }); mesa.add(f); velas.push(f); }
  vivos.push(t => velas.forEach((f, i) => f.scale.set(1, 1 + 0.3 * Math.sin(t * 14 + i * 2), 1)));
  for (let i = 0; i < 6; i++) cylM(mesa, 0.06, 0.045, 0.14, cols[i], 0.5 + (i % 3) * 0.2, 0.98, -0.25 + Math.floor(i / 3) * 0.3, 10); P(mesa, 0.55, 0.06, 0.55, 0xf4e2c0, -0.95, 0.94, 0.05, { r: 0.02 }); cylM(mesa, 0.22, 0.22, 0.03, 0xffc145, -0.95, 0.985, 0.05, 16);
  for (const [x, z, s, c, c2] of [[5.3, -0.4, 0.7, 0x35e0d0, 0xff4fa3], [5.9, 0.3, 0.5, 0xffd23a, 0x8f6bff], [5.5, -0.2, 0.42, 0xff4fa3, 0xffd23a]]) { const y = c === 0xff4fa3 ? 0.7 + 0.21 : s / 2; P(g, s, s, s, c, x, y, z, { r: 0.04, ry: x }); P(g, s * 1.02, s * 1.02, s * 0.16, c2, x, y, z, { r: 0.02, ry: x, shadow: false }); P(g, s * 0.16, s * 1.02, s * 1.02, c2, x, y, z, { r: 0.02, ry: x, shadow: false }); P(g, s * 0.3, s * 0.16, s * 0.1, c2, x, y + s * 0.58, z, { r: 0.03, ry: x + 0.5 }); }
  // papel picado que cae sin parar
  const conf = []; for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.05), toy(cols[i % cols.length], { side: THREE.DoubleSide, emissive: cols[i % cols.length], emissiveIntensity: 0.5 })); g.add(m); conf.push([m, (r() - 0.5) * 12, r() * 4.4, -4 + r() * 7.5, r() * 7]); }
  vivos.push(t => { for (const [m, x, y0, z, p] of conf) { const y = ((y0 - t * (0.5 + (p % 1) * 0.4)) % 4.4 + 4.4) % 4.4; m.position.set(x + 0.25 * Math.sin(t * 1.3 + p), y, z + 0.2 * Math.cos(t * 1.1 + p)); m.rotation.set(t * 2.3 + p, t * 1.7 + p, p); } });
  // reflectores de colores que barren la pista
  // reflectores pintados: un haz translúcido y su charco de color que barren la pista (no iluminan: la piel no se tiñe)
  const spots = [[-4.5, 0xff4fa3], [0, 0x35e0d0], [4.5, 0xffd23a]].map(([x, c], i) => { P(g, 0.3, 0.3, 0.42, 0x1c1c26, x, Hc - 0.2, 3.4, { r: 0.06, shadow: false });
    const haz = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1, 24, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); haz.geometry.translate(0, -0.5, 0); haz.renderOrder = 3; g.add(haz);
    return [haz, charco(g, x, 0, 1.5, c, 0.6, 0.06), x, i]; });
  charco(g, 0, 1.6, 1.7, 0xffffff, 0.3, 0.07);                                         // luz propia de la protagonista
  const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _up = new THREE.Vector3(0, -1, 0);
  vivos.push(t => { for (const [haz, ch, x, i] of spots) { const tx = x * 0.5 + 3 * Math.sin(t * 1.25 + i * 2.1), tz = 0.2 + 2.4 * Math.cos(t * 0.95 + i * 1.3); ch.position.set(tx, 0.06, tz); _o.set(x, Hc - 0.2, 3.4); _d.set(tx, 0, tz).sub(_o); const len = _d.length(); haz.position.copy(_o); haz.scale.set(1, len, 1); haz.quaternion.setFromUnitVectors(_up, _d.normalize()); } });
  const anchors = escalar(g, 0.76, { lola: V(0, 0, 1.6), vecinos: [V(-2.2, 0, 0.3), V(2.0, 0, 0.1), V(-0.9, 0, -1.2), V(1.1, 0, -1.5), V(-3.4, 0, -1.3), V(3.4, 0, -1.0), V(0.1, 0, -2.6), V(-2.0, 0, -2.6), V(2.3, 0, -2.8)], dj: V(0, 0.4, Z + 0.55), mesa: V(-4.3, 0, 0.3),
    camA: V(0.5, 1.2, 7.2), miraA: V(0, 1.45, 0.5), camB: V(-4.6, 2.9, 7.4), miraB: V(0.3, 1.3, -1.2), foco: V(0, 0, 0.5) });
  anochecer(g, [0.8, 0.76, 0.88]);
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar };
}

/** Panadería: mostrador con vitrina, estantes con panes, horno que brilla, pizarra y cartel (prop `cartel`). */
export function panaderia(scene, { cartel: txt = 'PANADERÍA', noche = false } = {}) {
  const b = base(scene, 0xffe9c9, null), g = b.group, vivos = b.vivos, r = rng(61);
  const L = luz(g, { interior: true, dir: [-3.5, 8, 6.5], R: 8, sol: 1.3, amb: 1.95 });
  const X = 4.6, Z = -3.2, Hc = 3.6, PAN = [0xd9a05b, 0xc98a45, 0xe3b877, 0xb87a3d];
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 16), new THREE.MeshStandardMaterial({ map: (() => { const t = T.checker('#fff1dc', '#f2a385', 1).clone(); t.repeat.set(2 * X / 1.3, 16 / 1.3); t.needsUpdate = true; return t; })(), roughness: 0.6 })); fl.rotation.x = -PI / 2; fl.position.set(0, 0, Z + 8); fl.receiveShadow = true; g.add(fl);
  const wl = (w, h, x, y, z, ry, c, tex = null) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), tex ? texMat(c, tex) : toy(c)); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m; };
  const br = T.bricks(1).clone(); br.repeat.set(5, 2.2); br.needsUpdate = true;
  wl(2 * X, Hc, 0, Hc / 2, Z, 0, 0xffe6c4, br); wl(16, Hc, -X, Hc / 2, Z + 8, PI / 2, 0xffdcb0); wl(16, Hc, X, Hc / 2, Z + 8, -PI / 2, 0xffdcb0); const cl = wl(2 * X, 16, 0, Hc, Z + 8, 0, 0xfff6e6); cl.rotation.x = PI / 2;
  P(g, 2 * X, 1.0, 0.06, 0x7fd0c0, 0, 0.5, Z + 0.03, { r: 0.01, shadow: false }); P(g, 2 * X, 0.08, 0.09, 0xffffff, 0, 1.04, Z + 0.045, { r: 0.03, shadow: false });
  for (const s of [-1, 1]) { P(g, 0.06, 1.0, 16, 0x7fd0c0, s * (X - 0.03), 0.5, Z + 8, { shadow: false }); P(g, 0.09, 0.08, 16, 0xffffff, s * (X - 0.045), 1.04, Z + 8, { shadow: false }); }
  // cartel (prop con texto), con dos espigas dibujadas con cubitos
  const ct = cartel(txt, { w: 3.4, h: 0.62, fondo: 0x7a3f1d, color: '#ffe9c2', borde: 0xffc145 }); ct.position.set(0.8, 3.05, Z + 0.08); g.add(ct);
  // estantes con panes, hogazas, baguettes en canasto, medialunas
  const pan = (p, x, y, z, t, ry = 0) => { const k = new THREE.Group(); k.position.set(x, y, z); k.rotation.y = ry; p.add(k); const c = PAN[Math.floor(r() * 4)];
    if (t === 0) { P(k, 0.42, 0.2, 0.22, c, 0, 0.1, 0, { r: 0.09 }); for (let i = -1; i <= 1; i++) P(k, 0.03, 0.02, 0.16, 0xf6ddb0, i * 0.11, 0.2, 0, { r: 0.008, ry: 0.5, shadow: false }); }
    if (t === 1) { cylM(k, 0.17, 0.19, 0.16, c, 0, 0.08, 0, 14); P(k, 0.2, 0.02, 0.03, 0xf6ddb0, 0, 0.165, 0, { shadow: false }); P(k, 0.03, 0.02, 0.2, 0xf6ddb0, 0, 0.165, 0, { shadow: false }); }
    if (t === 2) { P(k, 0.09, 0.62, 0.09, c, 0, 0.31, 0, { r: 0.04, rz: 0.12 }); }
    if (t === 3) { const d = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.05, 8, 16), toy([0xff8fb1, 0x7a4a2a, 0xfff3df][Math.floor(r() * 3)])); d.rotation.x = PI / 2; d.position.y = 0.05; d.castShadow = true; k.add(d); }
    if (t === 4) { for (let i = -1; i <= 1; i++) P(k, 0.12 - Math.abs(i) * 0.03, 0.1 - Math.abs(i) * 0.02, 0.12, 0xe3a85a, i * 0.09, 0.05, -Math.abs(i) * 0.03, { r: 0.04, ry: -i * 0.5 }); }
    return k; };
  for (let j = 0; j < 3; j++) { const y = 1.35 + j * 0.62; P(g, 4.4, 0.07, 0.42, MADERA, 0.8, y, Z + 0.24, { r: 0.02 }); for (const x of [-1.3, 0.8, 2.9]) P(g, 0.07, 0.22, 0.36, 0x8a5a33, x, y - 0.13, Z + 0.22, { r: 0.02 });
    for (let i = 0; i < 8; i++) { if (j === 2 && i > 2 && i < 6) continue; pan(g, -1.15 + i * 0.56, y + 0.035, Z + 0.26, j === 0 ? (i % 2 ? 0 : 1) : j === 1 ? (i % 3 === 0 ? 1 : 0) : 1, (r() - 0.5) * 0.4); } }
  const can = new THREE.Group(); can.position.set(-2.6, 0, Z + 0.5); g.add(can); cylM(can, 0.34, 0.26, 0.7, 0xc99a5b, 0, 0.35, 0, 14); for (let i = 0; i < 6; i++) pan(can, (r() - 0.5) * 0.3, 0.45, (r() - 0.5) * 0.3, 2, r() * 3).rotation.z = (r() - 0.5) * 0.5;
  // mostrador con vitrina de vidrio, caja registradora, campanita, frasco
  const mo = new THREE.Group(); mo.position.set(1.0, 0, -0.9); g.add(mo);
  P(mo, 4.2, 0.95, 0.9, 0xfff3df, 0, 0.48, 0, { r: 0.04 }); for (let i = 0; i < 6; i++) P(mo, 0.6, 0.7, 0.04, i % 2 ? 0xff8f7a : 0x7fd0c0, -1.75 + i * 0.7, 0.5, 0.46, { r: 0.02, shadow: false }); P(mo, 4.36, 0.09, 1.04, MADERA, 0, 1.0, 0, { r: 0.03 });
  P(mo, 2.0, 0.5, 0.7, toy(0xdff6ff, { transparent: true, opacity: 0.28, roughness: 0.1 }), -0.9, 1.3, 0.05, { r: 0.03, shadow: false }); for (const [x, z] of [[-1.9, 0.4], [0.1, 0.4], [-1.9, -0.3], [0.1, -0.3]]) P(mo, 0.04, 0.5, 0.04, 0xffffff, x, 1.3, z, { shadow: false }); P(mo, 2.06, 0.04, 0.76, 0xffffff, -0.9, 1.56, 0.05, { r: 0.015 });
  for (let i = 0; i < 4; i++) pan(mo, -1.6 + i * 0.47, 1.05, 0.2, 3); for (let i = 0; i < 3; i++) pan(mo, -1.45 + i * 0.5, 1.05, -0.12, 4, 0.2);
  const tor = new THREE.Group(); tor.position.set(-0.05, 1.05, -0.05); mo.add(tor); cylM(tor, 0.2, 0.2, 0.16, 0xffd9de, 0, 0.08, 0, 18); cylM(tor, 0.205, 0.205, 0.03, 0xffffff, 0, 0.17, 0, 18); P(tor, 0.06, 0.06, 0.06, 0xe63946, 0, 0.21, 0, { r: 0.025 });
  const caja = new THREE.Group(); caja.position.set(1.72, 1.05, 0.05); caja.rotation.y = -0.25; mo.add(caja); P(caja, 0.5, 0.26, 0.42, 0xe63946, 0, 0.13, 0, { r: 0.04 }); P(caja, 0.42, 0.2, 0.1, 0xc4303c, 0, 0.34, -0.12, { r: 0.03, rx: -0.3 }); P(caja, 0.3, 0.1, 0.02, glow(0xb8f2e6, 0.6), 0, 0.36, -0.06, { rx: -0.3, shadow: false }); for (let i = 0; i < 9; i++) P(caja, 0.07, 0.03, 0.06, 0xfff3df, -0.12 + (i % 3) * 0.12, 0.27, 0.02 + Math.floor(i / 3) * 0.09, { r: 0.01, shadow: false });
  cylM(mo, 0.08, 0.1, 0.07, 0xffc145, 0.45, 1.085, 0.3, 12); sph(mo, 0.03, 0xffc145, 0.45, 1.14, 0.3);
  cylM(mo, 0.13, 0.13, 0.3, toy(0xffffff, { transparent: true, opacity: 0.4 }), 1.3, 1.2, 0.25, 12); for (let i = 0; i < 5; i++) P(mo, 0.08, 0.04, 0.08, 0xc98a45, 1.3 + (r() - 0.5) * 0.1, 1.08 + i * 0.045, 0.25 + (r() - 0.5) * 0.1, { r: 0.015, ry: r() * 3, shadow: false });
  // horno con fuego que titila, bolsas de harina, pizarra con dibujos, lámparas colgantes, planta, ventana a la calle
  const ho = new THREE.Group(); ho.position.set(-3.5, 0, Z + 0.7); g.add(ho); P(ho, 1.6, 2.1, 1.3, 0xc8553d, 0, 1.05, 0, { r: 0.08 }); P(ho, 1.7, 0.14, 1.4, 0x8a3a2a, 0, 2.15, 0, { r: 0.04 }); P(ho, 0.4, 1.4, 0.4, 0x8a3a2a, 0, 2.9, -0.3, { r: 0.04 });
  P(ho, 1.1, 0.7, 0.1, 0x3a2a2a, 0, 1.15, 0.63, { r: 0.12 }); const fuego = P(ho, 0.9, 0.5, 0.06, glow(0xff8a1f, 1.6), 0, 1.12, 0.67, { r: 0.1, shadow: false }); P(ho, 1.2, 0.08, 0.2, 0x3a2a2a, 0, 0.72, 0.7, { r: 0.03 });
  const hl = new THREE.PointLight(0xff9a3a, 7, 5, 1.8); hl.position.set(0, 1.1, 1.1); ho.add(hl);
  vivos.push(t => { const k = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 5.3 + 1); fuego.material.emissiveIntensity = 1.6 * k; hl.intensity = 7 * k; });
  for (const [x, z, ry] of [[-2.3, Z + 1.5, 0.3], [-2.75, Z + 1.75, -0.2]]) { P(g, 0.55, 0.6, 0.4, 0xf4ead8, x, 0.3, z, { r: 0.12, ry }); P(g, 0.3, 0.2, 0.02, 0xd9a05b, x + Math.sin(ry) * 0.2, 0.32, z + 0.205, { r: 0.01, ry, shadow: false }); }
  lamina(g, 1.3, 0.95, 3.5, 2.2, Z + 0.03, (c, w, h) => { c.fillStyle = '#2f4a3f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.ellipse(w * 0.3, h * 0.32, 80, 44, 0, 0, 7); c.stroke(); for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(w * 0.3 + i * 40 - 12, h * 0.32 - 22); c.lineTo(w * 0.3 + i * 40 + 12, h * 0.32 + 22); c.stroke(); }
    c.strokeStyle = '#ffd23a'; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(w * 0.56, h * (0.2 + j * 0.12)); c.lineTo(w * 0.9, h * (0.2 + j * 0.12)); c.stroke(); }
    c.strokeStyle = '#ff8fb1'; c.beginPath(); c.arc(w * 0.3, h * 0.72, 50, 0, 7); c.stroke(); c.beginPath(); c.arc(w * 0.3, h * 0.72, 16, 0, 7); c.stroke(); c.strokeStyle = '#fff'; for (let j = 0; j < 2; j++) { c.beginPath(); c.moveTo(w * 0.56, h * (0.66 + j * 0.12)); c.lineTo(w * 0.84, h * (0.66 + j * 0.12)); c.stroke(); } }, { marco: 0xb9783f });
  const lamps = []; for (const x of [-2.4, 0.2, 3.0]) { const k = new THREE.Group(); k.position.set(x, Hc, 0.9); g.add(k); P(k, 0.02, 0.5, 0.02, 0x3a2a2a, 0, -0.25, 0, { shadow: false }); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.34, 18, 1, true), toy(0xff8f7a, { side: THREE.DoubleSide })); sh.position.y = -0.6; k.add(sh); sph(k, 0.11, glow(0xfff0b0, 2), 0, -0.72, 0).castShadow = false; lamps.push(k); }
  vivos.push(t => lamps.forEach((k, i) => { k.rotation.z = 0.035 * Math.sin(t * 1.3 + i * 2); }));
  maceta(g, 4.0, 0.6, r, 1.6); maceta(g, -4.0, 2.4, r, 1.3);
  lamina(g, 2.2, 1.7, -X + 0.03, 1.95, 0.9, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3f9ff0'); gr.addColorStop(0.62, '#d7f1ff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#6cc04a'; c.fillRect(0, h * 0.72, w, h); c.fillStyle = '#d8d2c4'; c.fillRect(0, h * 0.86, w, h);
    for (const [x, col, rf] of [[0.08, '#ffc6d9', '#e0605a'], [0.42, '#bfe3ff', '#5c6f9c'], [0.76, '#fff0a8', '#4f9d8f']]) { c.fillStyle = col; c.fillRect(w * x, h * 0.42, w * 0.26, h * 0.32); c.fillStyle = rf; c.beginPath(); c.moveTo(w * (x - 0.03), h * 0.43); c.lineTo(w * (x + 0.13), h * 0.26); c.lineTo(w * (x + 0.29), h * 0.43); c.fill(); c.fillStyle = '#fff'; c.fillRect(w * (x + 0.05), h * 0.5, w * 0.07, h * 0.1); c.fillStyle = '#e63946'; c.fillRect(w * (x + 0.16), h * 0.56, w * 0.06, h * 0.18); } }, { ry: PI / 2, luz: true });
  P(g, 0.08, 1.7, 0.06, 0xffffff, -X + 0.06, 1.95, 0.9, { shadow: false }); P(g, 0.08, 0.06, 2.2, 0xffffff, -X + 0.06, 1.95, 0.9, { shadow: false });
  for (let i = 0; i < 6; i++) P(g, 0.1, 0.12, 2.36 / 6, i % 2 ? 0xffffff : 0xff8f7a, -X + 0.3, 2.98, 0.9 - 1.18 + (i + 0.5) * 2.36 / 6, { r: 0.02, rz: -0.5 });
  // vapor que sube de la vitrina
  const vap = []; for (let i = 0; i < 6; i++) { const m = rbox(0.12, 0.12, 0.12, toy(0xffffff, { transparent: true, opacity: 0.5 }), { r: 0.05, shadow: false }); g.add(m); vap.push([m, i]); }
  vivos.push(t => { for (const [m, i] of vap) { const u = (t * 0.45 + i / 6) % 1; m.position.set(0.1 + (i % 3) * 0.5 - 1.5 + 0.06 * Math.sin(t * 2 + i), 1.7 + u * 0.8, -0.85); m.material.opacity = 0.5 * Math.sin(u * PI); m.scale.setScalar(0.6 + u); } });
  const anchors = escalar(g, 0.74, { lola: V(0.3, 0, 0.9), panadero: V(1.75, 0, -1.95), vecinos: [V(2.6, 0, 1.1), V(3.4, 0, 1.7), V(-2.2, 0, 1.6)], mostrador: V(1.0, 1.05, -0.9),
    camA: V(0.9, 1.3, 6.2), miraA: V(0.7, 1.35, 0), camB: V(-2.6, 2.5, 6.0), miraB: V(1.0, 1.1, -1.0), foco: V(0.4, 0, 0) });
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar };
}

/** Cancha de básquet al aire libre (piso turquesa y naranja), dos aros, gradas, reloj de poste con agujas y reflectores. */
export function cancha(scene, { noche = false, seed = 5 } = {}) {
  const b = base(scene, noche ? CIELO.noche : CIELO.dia, noche ? 0x2c3470 : 0xcfeeff), g = b.group, vivos = b.vivos, r = rng(seed * 23);
  entorno(g, vivos, { noche, seed }); const L = luz(g, { noche, R: 14 });
  const cw = 15, cd = 9, cz = -2.5;
  // piso pintado en un canvas: borde naranja, cancha turquesa, llaves naranjas, líneas blancas
  const tex = canvasTex(1024, (c, s) => { const sx = s / (cw + 2), sy = s / (cd + 2), X = x => (x + cw / 2 + 1) * sx, Y = z => (z + cd / 2 + 1) * sy;
    c.fillStyle = '#f0724a'; c.fillRect(0, 0, s, s); c.fillStyle = '#2fb5a8'; c.fillRect(X(-cw / 2), Y(-cd / 2), cw * sx, cd * sy);
    c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.strokeRect(X(-cw / 2), Y(-cd / 2), cw * sx, cd * sy);
    for (const d of [-1, 1]) { c.fillStyle = '#ff9a5a'; c.fillRect(d > 0 ? X(cw / 2 - 3) : X(-cw / 2), Y(-1.3), 3 * sx, 2.6 * sy); c.strokeRect(d > 0 ? X(cw / 2 - 3) : X(-cw / 2), Y(-1.3), 3 * sx, 2.6 * sy);
      c.beginPath(); c.ellipse(X(d * (cw / 2 - 3)), Y(0), 1.3 * sx, 1.3 * sy, 0, d > 0 ? PI / 2 : -PI / 2, d > 0 ? PI * 1.5 : PI / 2); c.stroke();
      c.beginPath(); c.ellipse(X(d * (cw / 2 - 0.8)), Y(0), 4.6 * sx, 4.1 * sy, 0, d > 0 ? PI / 2 : -PI / 2, d > 0 ? PI * 1.5 : PI / 2); c.stroke(); }
    c.beginPath(); c.moveTo(X(0), Y(-cd / 2)); c.lineTo(X(0), Y(cd / 2)); c.stroke(); c.fillStyle = '#ffd23a'; c.beginPath(); c.ellipse(X(0), Y(0), 1.3 * sx, 1.3 * sy, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#2fb5a8'; c.beginPath(); c.moveTo(X(0), Y(-0.75)); for (let i = 1; i < 10; i++) { const a = i / 10 * PI * 2, R = i % 2 ? 0.32 : 0.75; c.lineTo(X(Math.sin(a) * R), Y(-Math.cos(a) * R)); } c.fill(); });
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  const piso = new THREE.Mesh(new THREE.BoxGeometry(cw + 2, 0.12, cd + 2), [toy(0xd9603c), toy(0xd9603c), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), toy(0xd9603c), toy(0xd9603c), toy(0xd9603c)]); piso.position.set(0, -0.06, cz); piso.receiveShadow = true; g.add(piso);
  for (const d of [-1, 1]) {                                // aros: poste, tablero, aro y red
    const a = new THREE.Group(); a.position.set(d * (cw / 2 + 0.55), 0, cz); a.rotation.y = d > 0 ? -PI / 2 : PI / 2; a.scale.setScalar(0.8); g.add(a);
    P(a, 0.5, 0.3, 0.5, 0x3a3f52, 0, 0.15, 0, { r: 0.06 }); P(a, 0.2, 3.3, 0.2, 0x8f6bff, 0, 1.65, 0, { r: 0.06 }); P(a, 0.16, 0.16, 1.2, 0x8f6bff, 0, 3.2, 0.5, { r: 0.05 });
    P(a, 1.9, 1.2, 0.09, 0xffffff, 0, 3.4, 1.1, { r: 0.04 }); P(a, 1.94, 1.24, 0.07, 0xff5a7a, 0, 3.4, 1.09, { r: 0.04 }); P(a, 0.66, 0.5, 0.02, 0xff5a7a, 0, 3.2, 1.15, { r: 0.01, shadow: false }); P(a, 0.56, 0.4, 0.025, 0xffffff, 0, 3.2, 1.152, { r: 0.01, shadow: false });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 22), toy(0xff8a1f)); rim.rotation.x = PI / 2; rim.position.set(0, 3.0, 1.5); rim.castShadow = true; a.add(rim);
    const net = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.19, 0.42, 10, 3, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true })); net.position.set(0, 2.78, 1.5); a.add(net);
    vivos.push(t => { net.rotation.z = 0.04 * Math.sin(t * 1.7 + d); });
  }
  // gradas de colores con barandas, banco de suplentes, conservadora, conos y pelotas
  for (let i = 0; i < 3; i++) { P(g, 11, 0.45, 0.8, [0xffd23a, 0xff8fb1, 0x8f6bff][i], 0, 0.22 + i * 0.45, cz - cd / 2 - 1.8 - i * 0.8, { r: 0.05 }); P(g, 11, 0.45 + i * 0.45, 0.76, 0xcfc7ba, 0, (0.45 + i * 0.45) / 2 - 0.23, cz - cd / 2 - 1.8 - i * 0.8, { r: 0.02 }); }
  for (const x of [-5.6, 5.6]) P(g, 0.1, 2.2, 2.6, 0xffffff, x, 1.1, cz - cd / 2 - 2.6, { r: 0.03 });
  banco(g, -4.2, cz + cd / 2 + 1.45, PI, 0x3fa7d6); P(g, 0.6, 0.5, 0.45, 0x3fa7d6, -2.4, 0.25, cz + cd / 2 + 1.5, { r: 0.06 }); P(g, 0.64, 0.12, 0.49, 0xffffff, -2.4, 0.55, cz + cd / 2 + 1.5, { r: 0.04 });
  for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 12), toy(0xff8a1f)); k.position.set(3.2 + i * 0.8, 0.18, cz + cd / 2 + 0.6); k.castShadow = true; g.add(k); P(g, 0.3, 0.03, 0.3, 0xff8a1f, 3.2 + i * 0.8, 0.015, cz + cd / 2 + 0.6, { r: 0.01 }); }
  const pelota = (x, y, z) => { const m = sph(g, 0.16, 0xff8a1f, x, y, z); const l = new THREE.Mesh(new THREE.TorusGeometry(0.162, 0.007, 5, 24), toy(0x3a2a2a)); m.add(l); const l2 = l.clone(); l2.rotation.y = PI / 2; m.add(l2); return m; };
  const rack = new THREE.Group(); rack.position.set(5.2, 0, cz + cd / 2 + 1.6); g.add(rack); P(rack, 1.5, 0.06, 0.5, 0x3a3f52, 0, 0.3, 0, { r: 0.02 }); for (const s of [-1, 1]) P(rack, 0.06, 0.6, 0.5, 0x3a3f52, s * 0.72, 0.3, 0, { r: 0.02 });
  for (let i = 0; i < 3; i++) pelota(5.2 - 0.45 + i * 0.45, 0.53, cz + cd / 2 + 1.6);
  // reloj de poste con agujas que giran
  const rl = new THREE.Group(); rl.position.set(-6.4, 0, cz - cd / 2 - 1.0); g.add(rl); P(rl, 0.18, 3.6, 0.18, 0x3a3f52, 0, 1.8, 0, { r: 0.05 }); const cara = cylM(rl, 0.62, 0.62, 0.2, 0x3a3f52, 0, 4.0, 0, 26); cara.rotation.x = PI / 2; const c2 = cylM(rl, 0.52, 0.52, 0.22, noche ? glow(0xfff6d8, 0.9) : toy(0xffffff), 0, 4.0, 0, 26); c2.rotation.x = PI / 2;
  for (let i = 0; i < 12; i++) P(rl, 0.035, i % 3 ? 0.06 : 0.11, 0.02, 0x3a3f52, Math.sin(i / 12 * PI * 2) * 0.43, 4.0 + Math.cos(i / 12 * PI * 2) * 0.43, 0.115, { rz: -i / 12 * PI * 2, shadow: false });
  const hh = new THREE.Group(), mm = new THREE.Group(); for (const h of [hh, mm]) { h.position.set(0, 4.0, 0.125); rl.add(h); } P(hh, 0.05, 0.26, 0.02, 0x3a3f52, 0, 0.11, 0, { shadow: false }); P(mm, 0.035, 0.38, 0.02, 0xe63946, 0, 0.17, 0.01, { shadow: false });
  vivos.push(t => { mm.rotation.z = -t * 0.8; hh.rotation.z = -1.1 - t * 0.8 / 12; });
  // alambrado detrás de las gradas, árboles, casas y reflectores
  const al = canvasTex(64, (c, s) => { c.clearRect(0, 0, s, s); c.strokeStyle = 'rgba(235,240,250,.85)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.moveTo(s, 0); c.lineTo(0, s); c.stroke(); }); al.repeat.set(60, 7);
  const fence = new THREE.Mesh(new THREE.PlaneGeometry(26, 3), new THREE.MeshBasicMaterial({ map: al, transparent: true, side: THREE.DoubleSide })); fence.position.set(0, 1.5, cz - cd / 2 - 4.6); g.add(fence);
  for (let x = -13; x <= 13; x += 3.25) P(g, 0.1, 3.1, 0.1, 0xdfe4ee, x, 1.55, cz - cd / 2 - 4.6, { r: 0.03 }); P(g, 26, 0.08, 0.08, 0xdfe4ee, 0, 3.05, cz - cd / 2 - 4.6, { r: 0.03 });
  for (let x = -21; x <= 21; x += 4.2) arbol(g, vivos, x + r(), cz - cd / 2 - 6.5 - r() * 1.5, { h: 3.6 + r() * 1.6, r, tipo: r() < 0.3 ? 1 : 0 });
  for (const s of [-1, 1]) for (let z = -8; z <= 6; z += 4.6) arbol(g, vivos, s * (12.5 + r() * 2), z, { h: 3.4 + r() * 1.5, r });
  for (let x = -26; x <= 26; x += 7.2) { casa(g, x, cz - cd / 2 - 11, { seed: seed * 3 + x, noche, simple: true }); casa(g, x, 15, { seed: seed * 5 + x, noche, simple: true, ry: PI }); }
  for (let z = -10; z <= 9; z += 7) for (const s of [-1, 1]) casa(g, s * 20, z, { seed: seed + z + s, noche, simple: true, ry: -s * PI / 2 });
  for (const [x, z] of [[-9.6, cz - cd / 2 - 1], [9.6, cz - cd / 2 - 1]]) { const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = Math.atan2(-x, cz - z + 4); g.add(k); P(k, 0.22, 6.6, 0.22, 0x3a3f52, 0, 3.3, 0, { r: 0.06 }); P(k, 1.5, 0.8, 0.25, 0x3a3f52, 0, 6.7, 0.1, { r: 0.06, rx: 0.35 });
    for (let i = 0; i < 6; i++) P(k, 0.36, 0.28, 0.06, noche ? glow(0xfff6d8, 2.6) : toy(0xf4f6fa), -0.48 + (i % 3) * 0.48, 6.55 + Math.floor(i / 3) * 0.34, 0.26, { r: 0.04, rx: 0.35, shadow: false });
  }
  if (noche) { anochecer(g); piso.material = piso.material.map((m, i) => { const c = m.clone(); c.color.setRGB(i === 2 ? 0.86 : 0.5, i === 2 ? 0.9 : 0.5, i === 2 ? 1.0 : 0.7); return c; }); for (const x of [-4.5, 0, 4.5]) charco(g, x, cz, 5.5, 0xfff3d6, 0.22); }
  for (let x = -12; x <= 12; x += 1.6) P(g, 1.55, 0.6, 0.6, VERDES[Math.abs(Math.round(x)) % 4], x, 0.3, cz + cd / 2 + 4.4, { r: 0.2 });
  const anchors = { lola: V(0, 0, 0.6), vecinos: [V(-2.6, 0, -1.2), V(2.4, 0, -0.9), V(-4.4, 0, -3.2), V(4.6, 0, -3.4), V(-1.4, 0.9, cz - cd / 2 - 2.35), V(1.6, 0.45, cz - cd / 2 - 1.55), V(3.4, 0.9, cz - cd / 2 - 2.35)],
    aroA: V(-cw / 2 + 0.65, 2.4, cz), aroB: V(cw / 2 - 0.65, 2.4, cz), centro: V(0, 0, cz), pelota, camA: V(0.8, 0.8, 5.8), miraA: V(0, 1.25, 0), camB: V(-7.5, 3.6, 8.5), miraB: V(1.0, 1.2, -2.5), foco: V(0, 0, 0) };
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar };
}

// =====================================================================================================
// Agregados del episodio itt_pan (9-dic-2026). Funciones NUEVAS: no cambian nada de lo anterior.

/** Piezas sueltas para armar rincones propios en un episodio (las mismas que usan los escenarios). */
export const PROPS = { P, cylM, sph, glow, texMat, lamina, ventana, casa, arbusto, arbol, cerca, buzon, farola, cable, guirnalda, gato, bici, banco, maceta, charco, T };

/** La cuadra de la panadería vista desde la calle: frente del local (toldo a rayas, vidriera con panes, cartel por idioma,
 *  chimenea que humea) y al lado la casa de Lola (amarilla, techo violeta, puerta violeta, ventana del cuarto arriba).
 *  Vereda en y = 0 (z entre -1 y 1,2), calle del lado de la cámara, casas de vecinos a los costados y enfrente.
 *  anchors: puertaPan, vidriera, frentePan (vereda frente al local), puertaLola, ventanaLola, vecinos[] (vereda), cartel. */
export function cuadra(scene, { noche = false, cartel: txt = 'PANADERÍA', seed = 7 } = {}) {
  const b = base(scene, noche ? CIELO.noche : CIELO.dia, noche ? 0x2c3470 : 0xcfeeff), g = b.group, vivos = b.vivos, r = rng(seed * 53 + 1);
  entorno(g, vivos, { noche, seed, y: -0.2 });
  const L = luz(g, { noche, R: 12 });
  for (const [z0, z1] of [[-1.0, -60], [8.1, 60]]) { const t = T.grass().clone(); t.repeat.set(46, Math.abs(z1 - z0) / 5.7); t.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.BoxGeometry(260, 0.2, Math.abs(z1 - z0)), texMat(PASTO, t)); m.position.set(0, -0.1, (z0 + z1) / 2); m.receiveShadow = true; g.add(m); }
  const ver = new THREE.Mesh(new THREE.BoxGeometry(140, 0.2, 2.2), texMat(VEREDA, (() => { const t = T.tiles(1).clone(); t.repeat.set(127, 2); t.needsUpdate = true; return t; })())); ver.position.set(0, -0.1, 0.1); ver.receiveShadow = true; g.add(ver);
  P(g, 140, 0.2, 0.16, 0xf1ece2, 0, -0.1, 1.28, { r: 0.04 });
  const asf = new THREE.Mesh(new THREE.BoxGeometry(140, 0.1, 4.4), toy(noche ? 0x4a4e63 : ASFALTO)); asf.position.set(0, -0.14, 3.55); asf.receiveShadow = true; g.add(asf);
  for (let x = -66; x < 68; x += 2.6) { const d = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.02, 0.14), toy(0xfff3c4)); d.position.set(x, -0.085, 3.55); d.receiveShadow = true; g.add(d); }
  P(g, 140, 0.2, 0.16, 0xf1ece2, 0, -0.1, 5.82, { r: 0.04 });
  const ver2 = ver.clone(); ver2.position.set(0, -0.1, 7.0); g.add(ver2);
  // baldosas delante de los dos frentes (el local y la casa llegan hasta la vereda)
  const pat = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.2, 0.6), texMat(VEREDA, (() => { const t = T.tiles(1).clone(); t.repeat.set(10, 0.5); t.needsUpdate = true; return t; })())); pat.position.set(0.25, -0.099, -1.25); pat.receiveShadow = true; g.add(pat);

  // ---------------- panadería (frente) ----------------
  const ZF = -1.45, pn = new THREE.Group(); pn.position.set(-2.5, 0, ZF); g.add(pn);
  const PW = 5.4, PH = 3.15, PD = 5.2, PAN = [0xd9a05b, 0xc98a45, 0xe3b877, 0xb87a3d];
  const br = T.bricks(1).clone(); br.repeat.set(4, 2.4); br.needsUpdate = true;
  P(pn, PW, PH + 0.75, PD, texMat(0xffd9a8, br), 0, (PH + 0.75) / 2, -PD / 2, { r: 0.04 });
  P(pn, PW + 0.04, 0.75, 0.06, 0x7fd0c0, 0, 0.375, 0.01, { r: 0.01, shadow: false }); P(pn, PW + 0.06, 0.08, 0.1, 0xffffff, 0, 0.78, 0.02, { r: 0.03, shadow: false });
  P(pn, PW + 0.3, 0.2, PD + 0.3, 0xfff3df, 0, PH + 0.8, -PD / 2, { r: 0.05 }); P(pn, PW + 0.16, 0.14, 0.2, 0xe8744f, 0, PH + 0.62, 0.02, { r: 0.04 });
  for (const s of [-1, 1]) P(pn, 0.22, PH + 0.75, 0.22, 0xfff3df, s * (PW / 2 - 0.06), (PH + 0.75) / 2, 0.0, { r: 0.04 });
  // chimenea con humo
  P(pn, 0.6, 1.2, 0.6, 0xc8553d, -1.6, PH + 1.4, -1.6, { r: 0.05 }); P(pn, 0.72, 0.16, 0.72, 0x8a3a2a, -1.6, PH + 2.05, -1.6, { r: 0.04 });
  const humo = []; for (let i = 0; i < 6; i++) { const m = rbox(0.4, 0.4, 0.4, toy(noche ? 0xaab4e0 : 0xffffff, { transparent: true, opacity: 0.6 }), { r: 0.16, shadow: false }); m.userData.sinNoche = true; pn.add(m); humo.push([m, i]); }
  vivos.push(t => { for (const [m, i] of humo) { const u = (((t * 0.22 + i / 6) % 1) + 1) % 1; m.position.set(-1.6 + 0.5 * u * Math.sin(t * 0.7 + i * 2) + 0.9 * u * u, PH + 2.2 + u * 2.6, -1.6); m.scale.setScalar(0.5 + 1.5 * u); m.rotation.set(t * 0.4 + i, t * 0.3, i); m.material.opacity = 0.6 * Math.sin(Math.PI * Math.min(1, u * 1.15)); } });
  // vidriera: marco, vidrio iluminado, estantes con panes
  const vx = -0.95, vw = 2.7, vh = 1.55, vy = 1.62;
  P(pn, vw + 0.2, vh + 0.2, 0.12, 0xffffff, vx, vy, 0.01, { r: 0.04 });
  P(pn, vw, vh, 0.1, noche ? glow(0xffd98a, 0.95) : toy(0xfff1cf, { emissive: 0xffe2a8, emissiveIntensity: 0.45 }), vx, vy, 0.03, { r: 0.02, shadow: false });
  for (const dx of [-vw / 6, vw / 6]) P(pn, 0.05, vh, 0.13, 0xffffff, vx + dx, vy, 0.03, { shadow: false });
  P(pn, vw + 0.36, 0.09, 0.3, 0xffffff, vx, vy - vh / 2 - 0.1, 0.1, { r: 0.03 });
  const panV = (x, y, t) => { const k = new THREE.Group(); k.position.set(x, y, 0.13); pn.add(k); const c = PAN[Math.floor(r() * 4)];
    if (t === 0) { P(k, 0.4, 0.2, 0.14, c, 0, 0.1, 0, { r: 0.07 }); for (let i = -1; i <= 1; i++) P(k, 0.03, 0.14, 0.02, 0xf6ddb0, i * 0.1, 0.12, 0.072, { r: 0.008, rz: 0.4, shadow: false }); }
    if (t === 1) { const m = cylM(k, 0.15, 0.15, 0.12, c, 0, 0.15, 0, 16); m.rotation.x = PI / 2; }
    if (t === 2) P(k, 0.09, 0.56, 0.09, c, 0, 0.28, 0, { r: 0.04, rz: 0.14 });
    if (t === 3) { const d = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.05, 8, 16), toy([0xff8fb1, 0x7a4a2a, 0xfff3df][Math.floor(r() * 3)])); d.position.y = 0.15; d.castShadow = true; k.add(d); } };
  for (let j = 0; j < 2; j++) { const y = vy - vh / 2 + 0.06 + j * 0.72; P(pn, vw - 0.1, 0.05, 0.16, MADERA, vx, y, 0.12, { r: 0.015 }); for (let i = 0; i < 5; i++) panV(vx - vw / 2 + 0.32 + i * (vw - 0.64) / 4, y + 0.03, (i + j * 2) % 4); }
  // puerta con vidrio, picaporte, escalón, felpudo y dos faroles
  const dx = 1.62;
  P(pn, 1.16, 2.1, 0.12, 0xffffff, dx, 1.05, 0.01, { r: 0.03 }); P(pn, 0.96, 1.96, 0.16, 0xe63946, dx, 1.0, 0.02, { r: 0.03 });
  P(pn, 0.62, 0.8, 0.18, noche ? glow(0xffd98a, 0.85) : toy(0xdff3ff, { emissive: 0xbfe6ff, emissiveIntensity: 0.3 }), dx, 1.38, 0.02, { r: 0.03, shadow: false });
  P(pn, 0.09, 0.2, 0.09, 0xffd23a, dx - 0.34, 0.95, 0.13, { r: 0.03 }); P(pn, 1.5, 0.1, 0.5, PIEDRA, dx, 0.05, 0.3, { r: 0.03 }); P(pn, 0.9, 0.03, 0.4, 0x7fd0c0, dx, 0.115, 0.32, { r: 0.01, shadow: false });
  for (const s of [-1, 1]) { P(pn, 0.06, 0.06, 0.2, 0x3a3f52, dx + s * 0.76, 2.0, 0.12, { r: 0.02 }); P(pn, 0.16, 0.22, 0.16, noche ? glow(0xfff0b0, 2.0) : toy(0xfff7d6), dx + s * 0.76, 1.88, 0.24, { r: 0.04, shadow: false }); }
  // toldo a rayas con faldón que se mueve
  const NR = 9, tw = PW + 0.2;
  for (let i = 0; i < NR; i++) P(pn, tw / NR, 0.08, 1.3, i % 2 ? 0xffffff : 0xff6f61, -tw / 2 + (i + 0.5) * tw / NR, 2.62, 0.62, { r: 0.02, rx: 0.3 });
  const fald = []; for (let i = 0; i < NR; i++) { const k = new THREE.Group(); k.position.set(-tw / 2 + (i + 0.5) * tw / NR, 2.44, 1.24); pn.add(k); P(k, tw / NR - 0.02, 0.2, 0.05, i % 2 ? 0xffffff : 0xff6f61, 0, -0.1, 0, { r: 0.02 }); fald.push(k); }
  vivos.push(t => fald.forEach((k, i) => { k.rotation.x = 0.16 * Math.sin(t * 2.2 + i * 0.6); }));
  // cartel grande (por idioma) y cartel colgante con un pan dibujado con piezas
  const ct = cartel(txt, { w: 3.9, h: 0.6, fondo: 0x7a3f1d, color: '#ffe9c2', borde: 0xffc145 }); ct.position.set(0, PH + 0.22, 0.14); pn.add(ct);
  const col = new THREE.Group(); col.position.set(PW / 2 - 0.1, 2.75, 0.75); pn.add(col); P(pn, 0.06, 0.06, 0.8, 0x3a3f52, PW / 2 - 0.1, 3.0, 0.5, { r: 0.02 });
  P(col, 0.03, 0.26, 0.03, 0x3a3f52, 0, 0.12, 0, { shadow: false }); const disco = cylM(col, 0.34, 0.34, 0.06, 0xfff3df, 0, -0.34, 0, 22); disco.rotation.z = PI / 2;
  for (const s of [-1, 1]) { P(col, 0.03, 0.2, 0.42, 0xc98a45, s * 0.045, -0.34, 0, { r: 0.01, shadow: false }); for (let i = -1; i <= 1; i++) P(col, 0.035, 0.16, 0.03, 0xf6ddb0, s * 0.05, -0.33, i * 0.12, { rx: 0.4, shadow: false }); }
  vivos.push(t => { col.rotation.x = 0.1 * Math.sin(t * 1.6); });
  maceta(pn, vx - vw / 2 - 0.1, 0.55, r, 1.25); maceta(pn, vx + vw / 2 + 0.15, 0.55, r, 1.1);

  // ---------------- casa de Lola ----------------
  const cs = new THREE.Group(); cs.position.set(3.35, 0, ZF); g.add(cs);
  const CW = 3.9, CH = 5.0, CD = 4.6, AM = 0xfff0a8, VIO = 0x7a5c9c;
  P(cs, CW + 0.16, 0.3, CD, 0xb9b2a6, 0, 0.15, -CD / 2, { r: 0.04 }); P(cs, CW, CH, CD, texMat(AM, T.siding()), 0, CH / 2 + 0.2, -CD / 2, { r: 0.04 });
  for (const s of [-1, 1]) P(cs, 0.16, CH, 0.16, 0xffffff, s * (CW / 2 - 0.04), CH / 2 + 0.2, -0.04, { r: 0.03 });
  P(cs, CW + 0.1, 0.14, 0.2, 0xffffff, 0, 2.62, 0.0, { r: 0.04 }); P(cs, CW + 0.1, 0.14, CD + 0.1, 0xffffff, 0, CH + 0.2, -CD / 2, { r: 0.04 });
  techo(cs, CW, CD, CW * 0.38, CH + 0.25, VIO, AM, -CD / 2);
  P(cs, 0.5, 1.1, 0.5, 0xc86a55, -CW * 0.26, CH + 0.3 + CW * 0.3, -CD * 0.6, { r: 0.04 });
  const od = -0.95;                                        // puerta violeta con rombo amarillo, alero, farol, escalones
  P(cs, 1.1, 2.0, 0.12, 0xffffff, od, 1.22, 0.02, { r: 0.03 }); P(cs, 0.9, 1.84, 0.16, 0x8b46e0, od, 1.18, 0.02, { r: 0.03 });
  P(cs, 0.26, 0.26, 0.18, 0xffd23a, od, 1.62, 0.02, { r: 0.05, rz: PI / 4, shadow: false }); P(cs, 0.09, 0.09, 0.09, 0xffd23a, od + 0.32, 1.12, 0.12, { r: 0.03 });
  P(cs, 1.5, 0.14, 0.7, PIEDRA, od, 0.07, 0.36, { r: 0.03 }); P(cs, 1.3, 0.14, 0.4, PIEDRA, od, 0.2, 0.2, { r: 0.03 });
  P(cs, 1.5, 0.1, 0.7, VIO, od, 2.36, 0.3, { r: 0.03, rx: 0.16 }); for (const s of [-1, 1]) P(cs, 0.07, 0.5, 0.07, 0xffffff, od + s * 0.66, 2.1, 0.5, { rx: -0.7 });
  P(cs, 0.14, 0.2, 0.14, noche ? glow(0xfff0b0, 2.0) : toy(0xfff7d6), od + 0.78, 1.8, 0.12, { r: 0.03, shadow: false });
  ventana(cs, 0.95, 1.45, 0.02, 1.1, 1.05, { noche, lit: false, cortina: 0xffd23a, postigos: VIO, cajon: true, r });
  // ventana del cuarto (arriba): grande, encendida de noche, cortinas amarillas y cajón con flores
  const wx = 0.35, wy = 3.72, ww = 1.7, wh = 1.3;
  P(cs, ww + 0.2, wh + 0.2, 0.1, 0xffffff, wx, wy, 0.02, { r: 0.03 });
  P(cs, ww, wh, 0.12, noche ? glow(0xffd76a, 1.25) : toy(0x9fdcff, { emissive: 0x9fdcff, emissiveIntensity: 0.25, roughness: 0.25 }), wx, wy, 0.02, { r: 0.015, shadow: false });
  P(cs, 0.05, wh, 0.14, 0xffffff, wx, wy, 0.02, { shadow: false }); P(cs, ww, 0.05, 0.14, 0xffffff, wx, wy, 0.02, { shadow: false });
  for (const s of [-1, 1]) { P(cs, ww * 0.17, wh * 0.9, 0.13, 0xffd23a, wx + s * ww * 0.4, wy, 0.02, { r: 0.01, shadow: false }); P(cs, ww * 0.3, wh + 0.1, 0.05, VIO, wx + s * (ww / 2 + ww * 0.15 + 0.12), wy, 0.02, { r: 0.015 }); }
  P(cs, ww + 0.3, 0.07, 0.24, 0xffffff, wx, wy - wh / 2 - 0.1, 0.06, { r: 0.02 }); P(cs, ww + 0.1, 0.18, 0.22, 0x9a5f48, wx, wy - wh / 2 - 0.24, 0.14, { r: 0.03 });
  for (let i = 0; i < 6; i++) { P(cs, 0.18, 0.16, 0.16, 0x4fae4a, wx - ww / 2 + 0.12 + i * (ww - 0.24) / 5, wy - wh / 2 - 0.1, 0.14, { r: 0.05 }); P(cs, 0.1, 0.1, 0.1, FLOWERS[i % 5], wx - ww / 2 + 0.12 + i * (ww - 0.24) / 5, wy - wh / 2 + 0.01, 0.16, { r: 0.03 }); }
  if (noche) charco(g, 3.35 + wx, 0.4, 2.2, 0xffd76a, 0.3);
  buzon(g, 3.35 + od + 1.05, -0.78, 0x8b46e0, 0); arbusto(cs, 1.25, 0.4, 0.55, r);

  // ---------------- vecinos, árboles, farolas y detalles ----------------
  const xs = [-9.6, -16.2, -22.8, -29.4, 9.4, 16.0, 22.6, 29.2];
  xs.forEach((x, i) => { const c = casa(g, x, -3.9, { seed: seed * 17 + i * 5, noche }); const px = x + c.dx;
    for (let k = 0; k < 4; k++) P(g, 0.9, 0.05, 0.5, PIEDRA, px + (k % 2 ? 0.06 : -0.06), 0.012, -1.35 - k * 0.62, { r: 0.02, shadow: false });
    cerca(g, x - 3.1, px - 0.75, -1.12, i % 2 ? 0xffffff : 0xfff0d6); cerca(g, px + 0.75, x + 3.1, -1.12, i % 2 ? 0xffffff : 0xfff0d6);
    buzon(g, px + 0.95, -0.82, DOORS[(i + seed) % DOORS.length], 0); if (i % 2) arbol(g, vivos, x + 3.3, -4.6 - r() * 2, { h: 3.4 + r() * 1.4, r, tipo: i % 3 === 0 ? 1 : 0 }); });
  arbol(g, vivos, -6.3, -4.2, { h: 4.4, r }); arbol(g, vivos, 6.3, -4.8, { h: 4.0, r, tipo: 1 });
  fila(g, vivos, 12.2, PI, { noche, seed: seed + 9, lado: -1 });
  fila(g, vivos, -19, 0, { noche, seed: seed + 4, simple: true, paso: 7.4, lado: 1 });
  const postes = [-19, -12.4, -5.9, 0.9, 7.6, 14.2, 21].map(x => { farola(g, x, 0.95, noche); return x; });
  for (let i = 0; i < postes.length - 1; i++) cable(g, V(postes[i], 3.74, 0.95), V(postes[i + 1], 3.74, 0.95), 0.45);
  banco(g, -7.2, -0.72, 0, 0x4f9d8f); bici(g, 6.2, -0.85, 0x3fa7d6, PI / 2 + 0.1, -0.2);
  gato(g, vivos, 3.35 + 1.05, CH + 0.25 + CW * 0.38 * 0.45 + 0.1, ZF - 1.0, 0x5a5f78, 0.5);
  for (const x of [-11, 9.2, 17]) arbol(g, vivos, x, 6.9, { h: 3.8, r });
  for (let x = -30; x <= 30; x += 1.5) P(g, 1.45, 0.7, 0.6, VERDES[Math.abs(Math.round(x)) % 4], x, 0.33, 8.1, { r: 0.2 });
  const anchors = { puertaPan: V(-2.5 + dx, 0, -0.75), vidriera: V(-2.5 + vx, vy, ZF + 0.1), frentePan: V(-2.5, 0, 0.1), cartel: V(-2.5, PH + 0.22, ZF + 0.2),
    puertaLola: V(3.35 + od, 0, -0.55), ventanaLola: V(3.35 + wx, wy, ZF + 0.1), lola: V(3.35 + od, 0, -0.3),
    vecinos: [V(-5.0, 0, 0.2), V(-3.6, 0, 0.3), V(-1.6, 0, 0.25), V(0.6, 0, 0.3), V(4.6, 0, 0.3), V(6.4, 0, 0.2), V(-8.2, 0, 0.3), V(8.6, 0, 0.3)],
    camA: V(0.5, 1.2, 7.0), miraA: V(0.3, 1.8, -1.4), foco: V(0.4, 0, 0) };
  if (noche) anochecer(g);
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar };
}

/** Salón del bingo: tablero de números iluminado, bolillero con bolitas que saltan, mesas largas con cartones y fichas,
 *  sillas, lámparas, banderines y premios. anchors: mesa (centro de la mesa del frente, altura de la tabla), abuela, vecinos[]. */
export function bingo(scene, { cartel: txt = 'BINGO' } = {}) {
  const b = base(scene, 0xe9dcff, null), g = b.group, vivos = b.vivos, r = rng(71);
  const L = luz(g, { interior: true, dir: [3.5, 8, 6.5], R: 8, sol: 1.3, amb: 1.95 });
  const X = 4.6, Z = -3.2, Hc = 3.6;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 16), new THREE.MeshStandardMaterial({ map: (() => { const t = T.checker('#eafff2', '#7fd0a8', 1).clone(); t.repeat.set(2 * X / 1.3, 16 / 1.3); t.needsUpdate = true; return t; })(), roughness: 0.6 })); fl.rotation.x = -PI / 2; fl.position.set(0, 0, Z + 8); fl.receiveShadow = true; g.add(fl);
  const wl = (w, h, x, y, z, ry, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toy(c)); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m; };
  wl(2 * X, Hc, 0, Hc / 2, Z, 0, 0xd9c9ff); wl(16, Hc, -X, Hc / 2, Z + 8, PI / 2, 0xcdbcf5); wl(16, Hc, X, Hc / 2, Z + 8, -PI / 2, 0xcdbcf5); const cl = wl(2 * X, 16, 0, Hc, Z + 8, 0, 0xfaf6ff); cl.rotation.x = PI / 2;
  P(g, 2 * X, 1.0, 0.06, 0xff8fb1, 0, 0.5, Z + 0.03, { r: 0.01, shadow: false }); P(g, 2 * X, 0.08, 0.09, 0xffffff, 0, 1.04, Z + 0.045, { r: 0.03, shadow: false });
  for (const s of [-1, 1]) { P(g, 0.06, 1.0, 16, 0xff8fb1, s * (X - 0.03), 0.5, Z + 8, { shadow: false }); P(g, 0.09, 0.08, 16, 0xffffff, s * (X - 0.045), 1.04, Z + 8, { shadow: false }); }
  // tablero de números (algunos encendidos) y cartel
  const COL = ['#ff5a7a', '#ffd23a', '#3fa7d6', '#6fc35a', '#b96bff'], COLH = COL.map(c => new THREE.Color(c).getHex());
  lamina(g, 3.6, 1.7, 0.9, 2.05, Z + 0.03, (c, w, h) => { c.fillStyle = '#2b2350'; c.fillRect(0, 0, w, h); const q = rng(12); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 40px Montserrat, sans-serif';
    for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const on = q() < 0.38, cx = w * (0.075 + i * 0.106), cy = h * (0.12 + j * 0.19); c.fillStyle = on ? COL[j] : '#463c78'; c.beginPath(); c.ellipse(cx, cy, 24, 44, 0, 0, 7); c.fill(); c.fillStyle = on ? '#ffffff' : '#8f86c0'; c.save(); c.translate(cx, cy + 3); c.scale(1, 2.1); c.fillText(String(1 + i + j * 9), 0, 0); c.restore(); } }, { marco: 0xffd23a, luz: true });
  const ct = cartel(txt, { w: 2.4, h: 0.6, fondo: 0xe63946, color: '#ffffff', borde: 0xffd23a }); ct.position.set(0.9, 3.25, Z + 0.08); g.add(ct);
  const focoA = glow(0xffe9a3, 2.2), focoB = glow(0xff8fb1, 0.9);
  for (let i = 0; i < 12; i++) { const m = P(g, 0.1, 0.1, 0.06, focoA, 0.9 - 1.76 + i * 0.32, 2.98, Z + 0.06, { r: 0.04, shadow: false }); vivos.push(t => { m.material = (Math.floor(t * 4) + i) % 3 === 0 ? focoA : focoB; }); }
  // bolillero: jaula redonda que gira con bolitas adentro, sobre un pie
  const bo = new THREE.Group(); bo.position.set(-2.7, 0, Z + 1.1); g.add(bo);
  P(bo, 0.9, 0.9, 0.7, 0xe63946, 0, 0.45, 0, { r: 0.05 }); P(bo, 1.0, 0.08, 0.8, 0xffd23a, 0, 0.92, 0, { r: 0.03 }); for (const s of [-1, 1]) P(bo, 0.07, 0.8, 0.07, 0x3a3f52, s * 0.5, 1.35, 0, { r: 0.02 });
  const jaula = new THREE.Group(); jaula.position.y = 1.55; bo.add(jaula);
  jaula.add(new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd23a, wireframe: true })));
  const bol = []; for (let i = 0; i < 9; i++) { const m = sph(bo, 0.085, COLH[i % 5], 0, 1.5, 0); bol.push([m, i]); }
  P(bo, 0.1, 0.1, 0.3, 0x3a3f52, 0.6, 1.55, 0, { r: 0.03 }); const man = new THREE.Group(); man.position.set(0.66, 1.55, 0.14); bo.add(man); P(man, 0.05, 0.3, 0.05, 0x3a3f52, 0, 0.12, 0, { r: 0.02 }); P(man, 0.1, 0.1, 0.1, 0xe63946, 0, 0.28, 0.02, { r: 0.04 });
  vivos.push(t => { jaula.rotation.x = t * 2.2; man.rotation.z = -t * 2.2; for (const [m, i] of bol) { const a = t * (2 + (i % 3) * 0.7) + i * 1.9, R = 0.2 + 0.1 * Math.sin(t * 3 + i); m.position.set(Math.sin(a * 0.7 + i) * R, 1.55 + Math.cos(a) * R * 1.2, Math.sin(a) * R); } });
  // mesas largas con mantel, cartones y fichas; sillas
  const mesa = (x, z, w = 2.8) => { const k = new THREE.Group(); k.position.set(x, 0, z); g.add(k);
    P(k, w, 0.07, 0.95, 0xfff3df, 0, 0.74, 0, { r: 0.03 }); P(k, w - 0.5, 0.012, 0.6, 0x4fae8a, 0, 0.782, 0, { r: 0.005, shadow: false }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P(k, 0.08, 0.72, 0.08, 0xb9783f, sx * (w / 2 - 0.12), 0.36, sz * 0.38, { r: 0.02 });
    return k; };
  const carton = (k, x, z, ry = 0) => { const c = new THREE.Group(); c.position.set(x, 0.795, z); c.rotation.y = ry; k.add(c); P(c, 0.34, 0.012, 0.24, 0xffffff, 0, 0, 0, { r: 0.004, shadow: false });
    for (let i = 0; i < 12; i++) if (r() < 0.6) P(c, 0.05, 0.016, 0.05, COLH[Math.floor(r() * 5)], -0.12 + (i % 4) * 0.08, 0.008, -0.07 + Math.floor(i / 4) * 0.07, { r: 0.006, shadow: false }); };
  const m1 = mesa(0.3, 0.95, 3.0); for (const [x, z, ry] of [[-1.15, 0.2, 0.2], [1.15, 0.22, -0.15], [-1.1, -0.22, 0.1], [1.2, -0.2, 0.3]]) carton(m1, x, z, ry);
  const m2 = mesa(-1.9, -0.9, 2.4), m3 = mesa(2.3, -1.0, 2.6); for (const m of [m2, m3]) for (let i = 0; i < 4; i++) carton(m, -0.8 + i * 0.52, (i % 2 ? 0.2 : -0.18), (r() - 0.5) * 0.5);
  for (const [k, n] of [[m1, 0], [m2, 3], [m3, 2]]) { cylM(k, 0.07, 0.06, 0.16, COLH[n % 5], 1.3, 0.87, 0.3, 12); cylM(k, 0.1, 0.1, 0.03, 0xffffff, -1.3, 0.80, 0.3, 14); }
  const silla = (x, z, ry, c) => { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s); P(s, 0.5, 0.07, 0.5, c, 0, 0.5, 0, { r: 0.03 }); P(s, 0.5, 0.55, 0.07, c, 0, 0.86, -0.23, { r: 0.03 }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P(s, 0.06, 0.5, 0.06, 0xfff3df, sx * 0.2, 0.25, sz * 0.2, { r: 0.02 }); };
  silla(-2.7, -1.75, 0.2, 0xffd23a); silla(3.2, -1.85, -0.2, 0xff8fb1); silla(-1.2, -1.75, -0.1, 0x3fa7d6); silla(-3.6, 1.2, PI / 2, 0xff8fb1); silla(3.8, 1.4, -PI / 2, 0x3fa7d6);
  // mesa de premios, lámparas, banderines, planta, ventana
  const pr = new THREE.Group(); pr.position.set(3.5, 0, Z + 0.7); g.add(pr); P(pr, 1.5, 0.9, 0.7, 0xffd23a, 0, 0.45, 0, { r: 0.05 }); P(pr, 1.6, 0.06, 0.8, 0xffffff, 0, 0.93, 0, { r: 0.02 });
  for (let i = 0; i < 3; i++) { P(pr, 0.34, 0.3, 0.34, [0xff5a7a, 0x3fa7d6, 0x6fc35a][i], -0.5 + i * 0.5, 1.11, 0.1, { r: 0.04, ry: i * 0.3 }); P(pr, 0.36, 0.05, 0.06, 0xffffff, -0.5 + i * 0.5, 1.12, 0.1, { ry: i * 0.3, shadow: false }); P(pr, 0.14, 0.1, 0.1, 0xffffff, -0.5 + i * 0.5, 1.31, 0.1, { r: 0.03 }); }
  const copa = new THREE.Group(); copa.position.set(0, 0.96, -0.2); pr.add(copa); cylM(copa, 0.14, 0.07, 0.24, glow(0xffc145, 0.35), 0, 0.42, 0, 14); cylM(copa, 0.03, 0.03, 0.2, 0xffc145, 0, 0.2, 0, 8); cylM(copa, 0.11, 0.11, 0.06, 0xffc145, 0, 0.06, 0, 12);
  const lamps = []; for (const x of [-2.4, 0.3, 3.0]) { const k = new THREE.Group(); k.position.set(x, Hc, 0.9); g.add(k); P(k, 0.02, 0.5, 0.02, 0x3a2a2a, 0, -0.25, 0, { shadow: false }); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.34, 18, 1, true), toy(0x3fa7d6, { side: THREE.DoubleSide })); sh.position.y = -0.6; k.add(sh); sph(k, 0.11, glow(0xfff0b0, 2), 0, -0.72, 0).castShadow = false; lamps.push(k); }
  vivos.push(t => lamps.forEach((k, i) => { k.rotation.z = 0.035 * Math.sin(t * 1.3 + i * 2); }));
  guirnalda(g, vivos, V(-X + 0.1, 3.4, Z + 0.3), V(-1.0, 3.45, Z + 0.3), { sag: 0.4, n: 9 }); guirnalda(g, vivos, V(-X + 0.2, 3.4, Z + 3.4), V(X - 0.2, 3.4, Z + 3.4), { sag: 0.6, n: 18 });
  maceta(g, -4.0, 2.6, r, 1.5); maceta(g, 4.1, 2.6, r, 1.3);
  lamina(g, 2.0, 1.5, -X + 0.03, 2.0, 0.6, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3f9ff0'); gr.addColorStop(0.62, '#d7f1ff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#6cc04a'; c.fillRect(0, h * 0.72, w, h);
    for (const [x, col, rf] of [[0.1, '#ffc6d9', '#e0605a'], [0.55, '#fff0a8', '#4f9d8f']]) { c.fillStyle = col; c.fillRect(w * x, h * 0.42, w * 0.3, h * 0.32); c.fillStyle = rf; c.beginPath(); c.moveTo(w * (x - 0.03), h * 0.43); c.lineTo(w * (x + 0.15), h * 0.24); c.lineTo(w * (x + 0.33), h * 0.43); c.fill(); } }, { ry: PI / 2, luz: true });
  P(g, 0.08, 1.5, 0.06, 0xffffff, -X + 0.06, 2.0, 0.6, { shadow: false }); P(g, 0.08, 0.06, 2.0, 0xffffff, -X + 0.06, 2.0, 0.6, { shadow: false });
  const anchors = escalar(g, 0.74, { mesa: V(0.3, 0.79, 0.95), abuela: V(0.3, 0, 0.2), vecinos: [V(-1.5, 0, 1.9), V(2.1, 0, 1.9), V(-1.9, 0, -1.7), V(2.3, 0, -1.8), V(3.5, 0, Z + 1.6)], bolillero: V(-2.7, 1.55, Z + 1.1),
    camA: V(0.5, 1.3, 6.2), miraA: V(0.3, 1.2, 0), foco: V(0.3, 0, 0.5) });
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar };
}

/** Despacho de la alcaldesa: escritorio grande con papeles, lámpara y placa (prop `cartel`), ventanal al pueblo, dos banderas que
 *  flamean, escudo, biblioteca, archivero, alfombra y sillas para las visitas. anchors: escritorio (centro de la tabla), alcaldesa, visitas[]. */
export function despacho(scene, { cartel: txt = 'ALCALDESA' } = {}) {
  const b = base(scene, 0xfff0d6, null), g = b.group, vivos = b.vivos, r = rng(83);
  const L = luz(g, { interior: true, dir: [-3.5, 8, 6.5], R: 8, sol: 1.3, amb: 1.95 });
  const X = 4.2, Z = -3.0, Hc = 3.6, NOG = 0x9a5f48;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 16), texMat(0xd9a868, (() => { const t = T.planks(1).clone(); t.repeat.set(6, 10); t.needsUpdate = true; return t; })())); fl.rotation.x = -PI / 2; fl.position.set(0, 0, Z + 8); fl.receiveShadow = true; g.add(fl);
  const wl = (w, h, x, y, z, ry, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toy(c)); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m; };
  wl(2 * X, Hc, 0, Hc / 2, Z, 0, 0xbfe3d6); wl(16, Hc, -X, Hc / 2, Z + 8, PI / 2, 0xb2dccd); wl(16, Hc, X, Hc / 2, Z + 8, -PI / 2, 0xb2dccd); const cl = wl(2 * X, 16, 0, Hc, Z + 8, 0, 0xfdf8ee); cl.rotation.x = PI / 2;
  P(g, 2 * X, 1.1, 0.06, NOG, 0, 0.55, Z + 0.03, { r: 0.01, shadow: false }); P(g, 2 * X, 0.08, 0.09, 0xb9783f, 0, 1.14, Z + 0.045, { r: 0.03, shadow: false });
  for (let x = -X + 0.7; x < X; x += 1.4) P(g, 1.0, 0.7, 0.03, 0x8a5340, x, 0.55, Z + 0.07, { r: 0.02, shadow: false });
  for (const s of [-1, 1]) { P(g, 0.06, 1.1, 16, NOG, s * (X - 0.03), 0.55, Z + 8, { shadow: false }); P(g, 0.09, 0.08, 16, 0xb9783f, s * (X - 0.045), 1.14, Z + 8, { shadow: false }); }
  const alf = cylM(g, 2.3, 2.3, 0.03, 0xe0605a, 0, 0.015, 0.6, 40); alf.castShadow = false; const alf2 = cylM(g, 1.95, 1.95, 0.034, 0xffd9a8, 0, 0.016, 0.6, 40); alf2.castShadow = false; const alf3 = cylM(g, 1.6, 1.6, 0.038, 0xe0605a, 0, 0.017, 0.6, 40); alf3.castShadow = false;
  // ventanal al pueblo con cortinas pesadas
  const vw = 2.6, vh = 1.7, vy = 2.2;
  lamina(g, vw, vh, 0, vy, Z + 0.02, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3f9ff0'); gr.addColorStop(0.62, '#d7f1ff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (const [x, y, s] of [[0.25, 0.22, 1], [0.75, 0.3, 0.7]]) { c.beginPath(); c.roundRect(w * x - 70 * s, h * y - 24 * s, 140 * s, 48 * s, 24 * s); c.fill(); }
    c.fillStyle = '#63b54a'; c.beginPath(); c.ellipse(w * 0.3, h * 0.8, w * 0.5, h * 0.2, 0, 0, 7); c.fill(); c.fillStyle = '#6cc04a'; c.fillRect(0, h * 0.78, w, h);
    for (const [x, col, rf] of [[0.04, '#ffc6d9', '#e0605a'], [0.27, '#bfe3ff', '#5c6f9c'], [0.5, '#fff0a8', '#7a5c9c'], [0.74, '#c9f2c7', '#4f9d8f']]) { c.fillStyle = col; c.fillRect(w * x, h * 0.56, w * 0.2, h * 0.26); c.fillStyle = rf; c.beginPath(); c.moveTo(w * (x - 0.02), h * 0.57); c.lineTo(w * (x + 0.1), h * 0.42); c.lineTo(w * (x + 0.22), h * 0.57); c.fill(); c.fillStyle = '#fff'; c.fillRect(w * (x + 0.04), h * 0.62, w * 0.05, h * 0.08); } }, { luz: true });
  P(g, 0.06, vh, 0.07, 0xffffff, 0, vy, Z + 0.05, { shadow: false }); P(g, vw, 0.06, 0.07, 0xffffff, 0, vy, Z + 0.05, { shadow: false }); P(g, vw + 0.9, 0.09, 0.09, 0xffc145, 0, vy + vh / 2 + 0.22, Z + 0.16, { r: 0.03 });
  for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(s * (vw / 2 + 0.12), vy + vh / 2 + 0.22, Z + 0.16); g.add(c); for (let i = 0; i < 3; i++) P(c, 0.2, vh + 0.75, 0.08, i % 2 ? 0xc4303c : 0xe63946, -s * (i * 0.17 - 0.12), -(vh + 0.75) / 2, 0.02 * (i % 2), { r: 0.03 }); vivos.push(t => { c.scale.x = 1 + 0.04 * Math.sin(t * 1.1 + s * 2); }); }
  // banderas que flamean (colores del pueblo, sin escudo real)
  for (const [x, ca, cb] of [[-2.3, 0x14b8a6, 0xffd23a], [2.3, 0xffd23a, 0xe63946]]) { const k = new THREE.Group(); k.position.set(x, 0, Z + 0.55); g.add(k); cylM(k, 0.2, 0.24, 0.1, 0xffc145, 0, 0.05, 0, 14); P(k, 0.06, 2.7, 0.06, 0xffc145, 0, 1.4, 0, { r: 0.02 }); sph(k, 0.08, 0xffc145, 0, 2.8, 0);
    const tiras = []; for (let i = 0; i < 6; i++) { const m = P(k, 0.17, 0.8, 0.03, i < 3 ? ca : cb, 0.11 + i * 0.165, 2.25, 0, { r: 0.01 }); tiras.push(m); }
    vivos.push(t => tiras.forEach((m, i) => { m.position.z = 0.05 * (i / 5) * Math.sin(t * 3 - i * 0.9 + x); m.position.y = 2.25 - 0.012 * i * i + 0.01 * i * Math.sin(t * 2.2 - i); m.rotation.y = 0.3 * Math.cos(t * 3 - i * 0.9 + x) * (i / 5); })); }
  // escudo del pueblo (dibujado: sol y casita), diploma, reloj
  lamina(g, 0.9, 0.9, -3.1, 2.45, Z + 0.03, (c, w, h) => { c.fillStyle = '#14b8a6'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(w / 2, h * 0.42, 110, 0, 7); c.fill(); c.fillStyle = '#fff3df'; c.fillRect(w * 0.36, h * 0.5, w * 0.28, h * 0.26); c.fillStyle = '#e0605a'; c.beginPath(); c.moveTo(w * 0.3, h * 0.52); c.lineTo(w * 0.5, h * 0.3); c.lineTo(w * 0.7, h * 0.52); c.fill(); c.fillStyle = '#7a5c9c'; c.fillRect(w * 0.46, h * 0.6, w * 0.08, h * 0.16); }, { marco: 0xffc145 });
  lamina(g, 1.0, 0.7, 3.15, 2.5, Z + 0.03, (c, w, h) => { c.fillStyle = '#fff3df'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a2a55'; c.lineWidth = 12; for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(w * 0.14, h * (0.24 + j * 0.15)); c.lineTo(w * (0.86 - (j % 2) * 0.2), h * (0.24 + j * 0.15)); c.stroke(); } c.fillStyle = '#e63946'; c.beginPath(); c.arc(w * 0.78, h * 0.8, 44, 0, 7); c.fill(); }, { marco: NOG });
  const rl = new THREE.Group(); rl.position.set(X - 0.06, 2.6, Z + 2.2); rl.rotation.y = -PI / 2; g.add(rl); const rc = cylM(rl, 0.36, 0.36, 0.08, NOG, 0, 0, 0, 24); rc.rotation.x = PI / 2; const rc2 = cylM(rl, 0.3, 0.3, 0.09, 0xffffff, 0, 0, 0, 24); rc2.rotation.x = PI / 2;
  const hh = new THREE.Group(), mm = new THREE.Group(); for (const h of [hh, mm]) { h.position.z = 0.05; rl.add(h); } P(hh, 0.04, 0.16, 0.02, 0x3a3f52, 0, 0.07, 0, { shadow: false }); P(mm, 0.03, 0.24, 0.02, 0xe63946, 0, 0.11, 0.01, { shadow: false });
  vivos.push(t => { mm.rotation.z = -t * 0.8; hh.rotation.z = -0.6 - t * 0.07; });
  // escritorio con frente tallado, placa, papeles, lámpara verde, sello y teléfono
  const es = new THREE.Group(); es.position.set(0, 0, 0.1); g.add(es);
  P(es, 2.9, 0.1, 1.15, 0xb9783f, 0, 0.78, 0, { r: 0.03 }); P(es, 2.7, 0.74, 0.08, NOG, 0, 0.37, 0.48, { r: 0.02 }); for (const s of [-1, 1]) { P(es, 0.7, 0.74, 1.0, NOG, s * 1.0, 0.37, 0, { r: 0.03 }); P(es, 0.5, 0.2, 0.03, 0x8a5340, s * 1.0, 0.5, 0.52, { r: 0.02, shadow: false }); P(es, 0.5, 0.2, 0.03, 0x8a5340, s * 1.0, 0.22, 0.52, { r: 0.02, shadow: false }); }
  P(es, 0.9, 0.4, 0.03, 0xffc145, 0, 0.42, 0.53, { r: 0.03, shadow: false });
  const pl = cartel(txt, { w: 0.95, h: 0.2, fondo: 0x3a2a55, color: '#ffe9c2', borde: 0xffc145 }); pl.position.set(0, 0.95, 0.46); pl.rotation.x = -0.25; es.add(pl);
  for (let i = 0; i < 5; i++) P(es, 0.34, 0.012, 0.46, 0xffffff, -1.05 + (r() - 0.5) * 0.08, 0.84 + i * 0.013, -0.05 + (r() - 0.5) * 0.06, { r: 0.004, ry: (r() - 0.5) * 0.3, shadow: false });
  const lamp = new THREE.Group(); lamp.position.set(1.15, 0.83, -0.25); es.add(lamp); cylM(lamp, 0.14, 0.16, 0.04, 0xffc145, 0, 0.02, 0, 14); P(lamp, 0.04, 0.42, 0.04, 0xffc145, 0, 0.23, 0, {}); P(lamp, 0.5, 0.14, 0.22, 0x2f9d6f, 0, 0.48, 0.04, { r: 0.06 }); P(lamp, 0.4, 0.03, 0.14, glow(0xfff0b0, 1.6), 0, 0.41, 0.04, { r: 0.01, shadow: false });
  P(es, 0.3, 0.1, 0.2, 0xe63946, 1.05, 0.88, 0.25, { r: 0.03, ry: -0.3 }); P(es, 0.34, 0.07, 0.09, 0xc4303c, 1.05, 0.96, 0.25, { r: 0.03, ry: -0.3 });
  cylM(es, 0.07, 0.09, 0.1, NOG, -0.62, 0.88, 0.3, 12); cylM(es, 0.04, 0.04, 0.12, 0x3a3f52, -0.62, 0.98, 0.3, 10);
  // sillón, sillas de visita, biblioteca, archivero, plantas
  const si = new THREE.Group(); si.position.set(0, 0, Z + 1.0); g.add(si); P(si, 0.8, 0.14, 0.7, 0x7a3f55, 0, 0.55, 0, { r: 0.05 }); P(si, 0.86, 1.3, 0.16, 0x7a3f55, 0, 1.25, -0.3, { r: 0.07 }); cylM(si, 0.06, 0.06, 0.5, 0x3a3f52, 0, 0.26, 0, 8); cylM(si, 0.34, 0.34, 0.05, 0x3a3f52, 0, 0.03, 0, 12);
  const silla = (x, z, ry) => { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s); P(s, 0.55, 0.09, 0.5, 0x3fa7d6, 0, 0.5, 0, { r: 0.03 }); P(s, 0.55, 0.6, 0.08, 0x3fa7d6, 0, 0.9, -0.22, { r: 0.03 }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P(s, 0.06, 0.5, 0.06, NOG, sx * 0.22, 0.25, sz * 0.2, { r: 0.02 }); };
  silla(-3.2, 2.3, PI - 1.2); silla(3.3, 2.2, PI + 1.2);
  const bi = new THREE.Group(); bi.position.set(-X + 0.28, 0, Z + 2.4); bi.rotation.y = PI / 2; g.add(bi); P(bi, 2.2, 2.6, 0.5, NOG, 0, 1.3, 0, { r: 0.03 });
  for (let j = 0; j < 4; j++) { P(bi, 2.0, 0.5, 0.06, 0x6b3f2e, 0, 0.42 + j * 0.6, 0.24, { r: 0.01, shadow: false }); let x = -0.92; while (x < 0.86) { const w = 0.07 + r() * 0.08, h = 0.3 + r() * 0.16; P(bi, w, h, 0.3, [0xe63946, 0x3fa7d6, 0xffd23a, 0x6fc35a, 0xb96bff, 0xfff3df, 0xff8a1f][Math.floor(r() * 7)], x + w / 2, 0.19 + j * 0.6 + h / 2, 0.16, { r: 0.012, rz: r() < 0.12 ? 0.18 : 0 }); x += w + 0.012; } }
  const ar = new THREE.Group(); ar.position.set(X - 0.4, 0, Z + 0.5); g.add(ar); P(ar, 0.7, 1.5, 0.6, 0x8f9bb5, 0, 0.75, 0, { r: 0.04 }); for (let j = 0; j < 3; j++) { P(ar, 0.6, 0.4, 0.03, 0xa9b4cc, 0, 0.3 + j * 0.46, 0.31, { r: 0.02, shadow: false }); P(ar, 0.2, 0.05, 0.05, 0x3a3f52, 0, 0.36 + j * 0.46, 0.34, { r: 0.015 }); }
  P(ar, 0.3, 0.34, 0.3, 0xd9774a, 0, 1.67, 0, { r: 0.06 }); P(ar, 0.44, 0.4, 0.44, 0x4fae4a, 0, 2.0, 0, { r: 0.16 });
  maceta(g, -3.6, 0.2, r, 1.7); maceta(g, 3.7, 3.4, r, 1.5);
  const lamps = []; for (const x of [-2.2, 2.2]) { const k = new THREE.Group(); k.position.set(x, Hc, 1.2); g.add(k); P(k, 0.02, 0.4, 0.02, 0x3a2a2a, 0, -0.2, 0, { shadow: false }); cylM(k, 0.3, 0.4, 0.3, toy(0xffc145, { side: THREE.DoubleSide }), 0, -0.5, 0, 16); sph(k, 0.11, glow(0xfff0b0, 2), 0, -0.62, 0).castShadow = false; lamps.push(k); }
  vivos.push(t => lamps.forEach((k, i) => { k.rotation.z = 0.03 * Math.sin(t * 1.2 + i * 2); }));
  const anchors = escalar(g, 0.74, { escritorio: V(0, 0.83, 0.1), alcaldesa: V(0, 0, -0.8), visitas: [V(-1.9, 0, 1.5), V(2.0, 0, 1.4), V(-2.9, 0, 0.6)],
    camA: V(0.6, 1.3, 6.0), miraA: V(0, 1.2, 0), foco: V(0, 0, 0.3) });
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar };
}

/** Tienda de celulares (nació con itt_celular, 9-dic-2026): un LOCAL suelto para poner dentro de otro escenario (la plaza, la calle).
 *  No es un escenario: no trae cielo ni sol; trae su propia luz de adentro (se apaga sola cuando el grupo no se ve).
 *  Frente en z = 0 mirando a +z, piso en y = 0. Vidriera de vidrio de verdad (se ve el interior desde afuera y la plaza desde
 *  adentro), puerta abierta, mostrador, pared de celulares que brillan y cambian de pantalla, cargadores colgados, carteles por idioma.
 *    const t = localCelulares({ cartel: 'CELULARES', oferta: 'OFERTA' }); plazaSet.group.add(t.group); t.group.position.set(x, 0, z);
 *    cada cuadro: t.update(time)
 *  anchors (locales, sumarles la posición del grupo): duenio (detrás del mostrador), mostrador (centro de la tabla), puerta, adentro, vidriera. */
export function localCelulares({ cartel: txt = 'CELULARES', oferta = 'OFERTA', seed = 4 } = {}) {
  const g = new THREE.Group(), vivos = [], r = rng(seed * 13 + 5);
  const W = 4.6, D = 3.6, H = 2.9, MENTA = 0x2ec4b6, ROSA = 0xff5a7a, BLANCO = 0xf4fbff, OSCURO = 0x1d2233;
  const sinS = { shadow: false };
  // piso de baldosas claras, paredes, techo (el techo no tira sombra: el interior queda iluminado)
  const pt = T.tiles(1).clone(); pt.repeat.set(5, 4); pt.needsUpdate = true;
  const piso = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), texMat(0xe6edf5, pt)); piso.position.set(0, 0.0, -D / 2); piso.receiveShadow = true; g.add(piso);
  P(g, W, H, 0.12, BLANCO, 0, H / 2, -D, { r: 0.03, ...sinS });
  for (const s of [-1, 1]) { P(g, 0.14, H, D, 0xe9f7fb, s * W / 2, H / 2, -D / 2, { r: 0.03, ...sinS }); P(g, 0.16, H + 0.02, D + 0.02, MENTA, s * (W / 2 + 0.02), H / 2, -D / 2 - 0.02, { r: 0.03 }); }
  P(g, W + 0.4, 0.24, D + 0.4, 0xffffff, 0, H + 0.12, -D / 2, { r: 0.05, ...sinS }); P(g, W + 0.44, 0.08, D + 0.44, MENTA, 0, H + 0.02, -D / 2, { r: 0.03, ...sinS });
  P(g, W - 0.2, 0.04, D - 0.2, 0xffffff, 0, H - 0.02, -D / 2, sinS);
  for (const x of [-1.2, 0, 1.2]) P(g, 0.9, 0.04, 0.3, glow(0xffffff, 1.2), x, H - 0.05, -1.6, { r: 0.015, ...sinS });
  const lz = new THREE.PointLight(0xf2fbff, 2.4, 7.5, 1.2); lz.position.set(0, H - 0.4, -1.6); g.add(lz);
  // frente: columnas, viga con el cartel luminoso, zócalo rosa, vidrios con reflejos y la puerta abierta en el medio
  const dW = 1.15, vy0 = 0.5, vy1 = 2.25;
  for (const x of [-W / 2, W / 2, -dW / 2, dW / 2]) P(g, 0.16, H, 0.18, 0xffffff, x, H / 2, 0, { r: 0.03 });
  P(g, W + 0.2, H - vy1, 0.2, MENTA, 0, vy1 + (H - vy1) / 2, 0, { r: 0.03 });
  const ct = cartel(txt, { w: 3.1, h: 0.46, fondo: OSCURO, color: '#7dffd8', borde: ROSA }); ct.position.set(0, vy1 + (H - vy1) / 2 + 0.02, 0.12); g.add(ct);
  const vidrio = toy(0xcfefff, { transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false });
  for (const s of [-1, 1]) {
    const x0 = s * dW / 2, x1 = s * W / 2, cx = (x0 + x1) / 2, w = Math.abs(x1 - x0) - 0.14;
    P(g, w, vy0, 0.16, ROSA, cx, vy0 / 2, 0, { r: 0.02 });
    const v = rbox(w, vy1 - vy0, 0.03, vidrio, { x: cx, y: (vy0 + vy1) / 2, z: 0, shadow: false }); v.renderOrder = 3; g.add(v);
    for (const k of [0, 1]) { const m = rbox(0.09 - k * 0.04, 1.1, 0.01, toy(0xffffff, { transparent: true, opacity: 0.35, depthWrite: false }), { x: cx - w * 0.25 + k * 0.16, y: 1.45, z: 0.025, rz: -0.5, shadow: false }); m.renderOrder = 4; g.add(m); }
    P(g, w + 0.06, 0.06, 0.06, 0xffffff, cx, vy1, 0.02, sinS);
    // escalones de vitrina con celulares parados mirando a la plaza
    for (let j = 0; j < 2; j++) { P(g, w - 0.1, 0.06, 0.32, 0xffffff, cx, 0.62 + j * 0.42, -0.3 - j * 0.12, { r: 0.015 });
      for (let i = 0; i < 4; i++) { const k = new THREE.Group(); k.position.set(cx - w / 2 + 0.25 + i * (w - 0.5) / 3, 0.65 + j * 0.42, -0.3 - j * 0.12); k.rotation.x = -0.15; g.add(k);
        P(k, 0.17, 0.32, 0.03, OSCURO, 0, 0.16, 0, { r: 0.02 }); const sc = rbox(0.14, 0.27, 0.01, glow([0x7dffd8, 0xff9ec0, 0xffd23a, 0x9fd8ff][(i + j) % 4], 1.1), { y: 0.16, z: 0.017, r: 0.008, shadow: false }); k.add(sc);
        P(k, 0.1, 0.06, 0.01, 0xffffff, 0.02, -0.02, 0.06, { rx: -0.6, shadow: false }); } }
  }
  // umbral y felpudo
  P(g, dW, 0.04, 0.4, 0xd8d2c4, 0, 0.02, 0.15, { r: 0.01 }); P(g, 0.8, 0.02, 0.5, ROSA, 0, 0.03, 0.55, { r: 0.01, ...sinS });
  // pared del fondo: tablero de celulares que brillan (las pantallas cambian solas)
  const pantallas = [];
  P(g, 3.6, 1.5, 0.06, 0xdff5f7, 0, 1.65, -D + 0.1, { r: 0.02, ...sinS });
  const PAL = [0x7dffd8, 0xff9ec0, 0xffd23a, 0x9fd8ff, 0xb9a2ff, 0xffffff];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) { const x = -1.55 + i * 0.443, y = 1.15 + j * 0.47, k = new THREE.Group(); k.position.set(x, y, -D + 0.15); g.add(k);
    P(k, 0.2, 0.36, 0.03, [OSCURO, 0xf4f4f4, 0xff5a7a, 0x3a3f8f][(i * 3 + j) % 4], 0, 0, 0, { r: 0.025, ...sinS });
    const m = rbox(0.165, 0.3, 0.01, glow(PAL[(i + j * 2) % 6], 1.0), { z: 0.018, r: 0.012, shadow: false }); k.add(m); pantallas.push([m.material, i + j * 8]); }
  const cols = PAL.map(c => new THREE.Color(c));
  vivos.push(t => { for (const [m, i] of pantallas) { const u = ((Math.floor(t * 0.9 + i * 0.37) % 6) + 6) % 6; m.color.copy(cols[u]); m.emissive.copy(cols[u]); m.emissiveIntensity = 0.85 + 0.25 * Math.sin(t * 3 + i); } });
  // cartel grande del fondo (por idioma): oferta
  const of = cartel(oferta, { w: 1.7, h: 0.34, fondo: ROSA, color: '#ffffff', borde: 0xffd23a }); of.position.set(0, 2.62, -D + 0.12); of.scale.setScalar(0.9); g.add(of);
  // mostrador con caja registradora, celular de muestra y frasquito de caramelos
  const mz = -2.3, mh = 0.86;
  P(g, 2.5, mh, 0.62, 0xffffff, 0.3, mh / 2, mz, { r: 0.04 }); P(g, 2.6, 0.06, 0.7, MENTA, 0.3, mh + 0.03, mz, { r: 0.02 }); P(g, 2.5, 0.12, 0.02, ROSA, 0.3, 0.62, mz + 0.315, sinS);
  P(g, 0.34, 0.22, 0.28, 0x3a3f52, 1.1, mh + 0.17, mz - 0.05, { r: 0.03 }); P(g, 0.28, 0.1, 0.02, glow(0x7dffd8, 1.0), 1.1, mh + 0.24, mz + 0.1, { rx: -0.3, ...sinS });
  P(g, 0.16, 0.3, 0.02, OSCURO, -0.4, mh + 0.15, mz, { r: 0.015, rx: -0.2 }); P(g, 0.13, 0.25, 0.01, glow(0xff9ec0, 1.1), -0.4, mh + 0.15, mz + 0.013, { r: 0.01, rx: -0.2, ...sinS });
  cylM(g, 0.09, 0.09, 0.2, toy(0xffffff, { transparent: true, opacity: 0.5 }), 0.55, mh + 0.13, mz + 0.05, 12); for (let i = 0; i < 5; i++) P(g, 0.05, 0.05, 0.05, FLOWERS[i], 0.52 + (i % 2) * 0.05, mh + 0.07 + i * 0.025, mz + 0.05, { r: 0.02, ...sinS });
  // cargadores colgados en la pared izquierda (blíster con cable enrollado)
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const z = -0.9 - i * 0.55, y = 1.0 + j * 0.5, x = -W / 2 + 0.12;
    P(g, 0.12, 0.03, 0.03, 0x9aa3b5, x + 0.06, y + 0.16, z, sinS); P(g, 0.03, 0.34, 0.26, toy(0xffffff, { transparent: true, opacity: 0.75 }), x + 0.12, y, z, { r: 0.01, ...sinS });
    const cab = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 6, 16), toy([0xffffff, 0x2b2f3a, ROSA][(i + j) % 3])); cab.position.set(x + 0.14, y - 0.03, z); cab.rotation.y = PI / 2; g.add(cab);
    P(g, 0.02, 0.07, 0.1, [0xffd23a, 0x7dffd8][i % 2], x + 0.14, y + 0.11, z, sinS); }
  // pared derecha: póster de un celular gigante dibujado y una planta
  lamina(g, 1.1, 1.5, W / 2 - 0.09, 1.55, -1.7, (c, w, h) => { c.fillStyle = '#ffe1ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d2233'; c.beginPath(); c.roundRect(w * 0.28, h * 0.1, w * 0.44, h * 0.8, 40); c.fill();
    const gr = c.createLinearGradient(0, h * 0.14, 0, h * 0.86); gr.addColorStop(0, '#7dffd8'); gr.addColorStop(1, '#b9a2ff'); c.fillStyle = gr; c.beginPath(); c.roundRect(w * 0.31, h * 0.14, w * 0.38, h * 0.72, 26); c.fill();
    c.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(w * 0.35, h * (0.22 + i * 0.15), w * 0.3, h * 0.1, 12); c.fill(); }
    c.fillStyle = '#ff5a7a'; c.beginPath(); c.arc(w * 0.66, h * 0.16, 30, 0, 7); c.fill(); }, { ry: -PI / 2 });
  maceta(g, W / 2 - 0.4, -D + 0.45, r, 1.1);
  // afuera: atril con la oferta, macetas y una tira de luces en la viga
  const at = new THREE.Group(); at.position.set(W / 2 - 0.35, 0, 0.75); at.rotation.y = -0.35; g.add(at);
  for (const s of [-1, 1]) P(at, 0.6, 0.8, 0.04, 0x3a3f52, 0, 0.42, s * 0.16, { r: 0.02, rx: s * 0.2 });
  const oc = cartel(oferta, { w: 0.5, h: 0.2, fondo: 0x3a3f52, color: '#ffd23a', borde: 0x3a3f52 }); oc.position.set(0, 0.55, 0.25); oc.rotation.x = -0.2; oc.scale.z = 0.3; at.add(oc);
  maceta(g, -W / 2 - 0.05, 0.45, r, 1.2);
  const luces = []; for (let i = 0; i < 14; i++) { const m = rbox(0.08, 0.08, 0.08, glow(PAL[i % 5], 1.2), { x: -W / 2 + 0.15 + i * (W - 0.3) / 13, y: vy1 - 0.08, z: 0.14, r: 0.03, shadow: false }); g.add(m); luces.push([m.material, i]); }
  vivos.push(t => { for (const [m, i] of luces) m.emissiveIntensity = 0.6 + 0.9 * Math.max(0, Math.sin(t * 5 - i * 0.7)); });
  const anchors = { duenio: V(0.3, 0, mz - 0.58), mostrador: V(0.3, mh, mz), puerta: V(0, 0, 0.35), adentro: V(-0.9, 0, -1.3), vidriera: V(-1.4, 1.3, 0) };
  return { group: g, anchors, update: t => { for (const f of vivos) f(t); }, dims: { W, D, H } };
}

// =====================================================================================================
/** Tarima del concurso canino (nació con itt_perro, 9-dic-2026): utilería suelta para poner dentro de otro escenario
 *  (p. ej. la plaza), como localCelulares. Tarima de madera con escalones y alfombra roja, arco con cartel por idioma y
 *  banderines, podio 1-2-3, estante con 11 copas doradas, mesa del jurado con escarapelas, postes con cordón y macetas.
 *  El frente mira a +z; la tarima ocupa x entre -2,2 y 2,2, z entre -2,2 y 0 (alto 0,32).
 *  anchors (locales, sumarles la posición del grupo): senora (sobre la tarima, al lado del podio), podio (tope del 1.º),
 *  frente (alfombra, abajo), mesa (centro de la mesa del jurado, a su altura), copas[] (cada copa), escalon. */
export function concursoCanino({ cartel: txt = 'CONCURSO CANINO', seed = 6 } = {}) {
  const g = new THREE.Group(), vivos = [], r = rng(seed * 31 + 7);
  const MAD = 0xc98a52, MAD2 = 0xa86b3c, ROJO = 0xd8344a, ORO = toy(0xffc145, { emissive: 0xffb020, emissiveIntensity: 0.28, metalness: 0.35, roughness: 0.32 });
  const W = 4.4, D = 2.2, HT = 0.32;
  P(g, W, HT, D, MAD, 0, HT / 2, -D / 2, { r: 0.03 });                                   // tarima
  for (let i = 0; i < 9; i++) P(g, 0.02, 0.005, D - 0.04, MAD2, -W / 2 + (i + 0.5) * W / 9, HT + 0.002, -D / 2, { shadow: false });
  P(g, W + 0.06, 0.08, D + 0.06, 0xffffff, 0, HT - 0.02, -D / 2, { r: 0.02 });
  for (let i = 0; i < 2; i++) P(g, 1.3, HT * (1 - (i + 1) / 3), 0.28, MAD, 0, HT * (1 - (i + 1) / 3) / 2, 0.14 + i * 0.28, { r: 0.02 });   // escalones
  const alf = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.012, 1.9), toy(ROJO)); alf.position.set(0, 0.006, 0.95); alf.receiveShadow = true; g.add(alf);
  P(g, 0.9, 0.012, 1.6, ROJO, 0, HT + 0.008, -0.8, { shadow: false });
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = s * 0.75, z = 0.55 + i * 1.0;               // postes con cordón
    cylM(g, 0.035, 0.035, 0.7, ORO, x, 0.35, z, 10); cylM(g, 0.1, 0.12, 0.04, ORO, x, 0.02, z, 14); sph(g, 0.05, ORO, x, 0.72, z);
    if (i < 1) { const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(x, 0.66, z), V(x, 0.5, z + 0.5), V(x, 0.66, z + 1.0)), 10, 0.022, 6), toy(ROJO)); c.castShadow = true; g.add(c); } }
  // arco con el cartel y banderines
  for (const s of [-1, 1]) { P(g, 0.2, 2.9, 0.2, 0xffffff, s * 2.05, 1.45, -2.05, { r: 0.04 }); P(g, 0.28, 0.14, 0.28, ROJO, s * 2.05, 2.95, -2.05, { r: 0.04 }); }
  P(g, 4.5, 0.5, 0.14, ROJO, 0, 2.66, -2.05, { r: 0.04 });
  const ct = cartel(txt, { w: 3.9, h: 0.44, fondo: 0xffffff, color: '#d8344a', borde: 0xffc145 }); ct.position.set(0, 2.66, -1.96); g.add(ct);
  guirnalda(g, vivos, V(-2.05, 2.35, -1.95), V(2.05, 2.35, -1.95), { sag: 0.35, n: 12 });
  // pared de fondo con estantes de copas
  P(g, 4.0, 2.2, 0.1, 0x3f6fb5, 0, HT + 1.1, -2.12, { r: 0.03 });
  for (let i = 0; i < 18; i++) P(g, 0.12, 0.12, 0.02, 0xffffff, -1.85 + (i % 9) * 0.46 + (i > 8 ? 0.23 : 0), HT + 0.25 + (i > 8 ? 1.75 : 1.55), -2.06, { r: 0.04, rz: PI / 4, shadow: false });
  const copas = [];
  const copa = (x, y, z, k = 1) => { const c = new THREE.Group(); c.position.set(x, y, z); c.scale.setScalar(k); g.add(c);
    cylM(c, 0.06, 0.07, 0.03, MAD2, 0, 0.015, 0, 12); cylM(c, 0.016, 0.02, 0.08, ORO, 0, 0.07, 0, 8); cylM(c, 0.075, 0.03, 0.1, ORO, 0, 0.16, 0, 16);
    for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 12, PI), ORO); a.position.set(s * 0.075, 0.17, 0); a.rotation.z = s > 0 ? -PI / 2 : PI / 2; c.add(a); }
    copas.push(V(x, y + 0.16 * k, z)); return c; };
  for (const [y, n] of [[HT + 0.62, 6], [HT + 1.12, 5]]) { P(g, 3.4, 0.05, 0.3, 0xffffff, 0, y, -1.95, { r: 0.015 });
    for (let i = 0; i < n; i++) copa(-1.4 + (i + (6 - n) / 2) * 0.56, y + 0.025, -1.93, 1.25 + 0.15 * ((i + n) % 3)); }
  // podio 1-2-3
  const pod = [[0, 0.42, '1'], [-0.72, 0.28, '2'], [0.72, 0.18, '3']];
  for (const [x, h, n] of pod) { P(g, 0.66, h, 0.55, [0xffffff, 0xeef2f8, 0xf6efe4][+n - 1], x, HT + h / 2, -1.15, { r: 0.03 });
    const c = cartel(n, { w: 0.28, h: 0.28, fondo: [0xffc145, 0xc9d1dc, 0xd99a5a][+n - 1], color: '#ffffff', borde: 0xffffff }); c.position.set(x, HT + h / 2, -0.86); g.add(c); }
  // mesa del jurado (a la derecha, abajo) con escarapelas y una campanita
  const mj = new THREE.Group(); mj.position.set(3.0, 0, 0.5); mj.rotation.y = -0.5; g.add(mj);
  P(mj, 1.3, 0.05, 0.6, 0xffffff, 0, 0.74, 0, { r: 0.015 }); P(mj, 1.32, 0.5, 0.02, ROJO, 0, 0.5, 0.3, { r: 0.01 });
  for (const s of [-1, 1]) for (const t of [-1, 1]) P(mj, 0.05, 0.72, 0.05, 0xffffff, s * 0.6, 0.36, t * 0.26, { r: 0.01 });
  for (let i = 0; i < 3; i++) { const e = new THREE.Group(); e.position.set(-0.4 + i * 0.4, 0.775, 0.05); mj.add(e);
    const col = [0x3f6fb5, 0xd8344a, 0xffc145][i]; cylM(e, 0.09, 0.09, 0.015, col, 0, 0.008, 0, 16); cylM(e, 0.05, 0.05, 0.02, 0xffffff, 0, 0.012, 0, 12);
    for (const s of [-1, 1]) P(e, 0.05, 0.005, 0.14, col, s * 0.03, 0.004, 0.13, { ry: s * 0.2, shadow: false }); }
  cylM(mj, 0.05, 0.07, 0.07, ORO, 0.5, 0.81, -0.1, 12);
  // macetas a los costados y escalera de flores
  maceta(g, -2.6, 0.4, r, 1.1); maceta(g, 2.4, -1.6, r, 1.0);
  const anchors = { senora: V(1.25, HT, -0.95), podio: V(0, HT + 0.42, -1.15), frente: V(0, 0, 1.1), escalon: V(0, 0, 0.3),
    mesa: V(3.0, 0.775, 0.5), copas };
  return { group: g, anchors, update: t => { for (const f of vivos) f(t); }, dims: { W, D, H: HT } };
}

// =====================================================================================================
// DÍA DE LLUVIA y utilería de itt_lluvia (9-dic-2026). Solo agregados: nada de lo anterior cambia.
const _lerp = (a, b, k) => a + (b - a) * k, _cl = (x, a, b) => Math.min(b, Math.max(a, x));
/** Día de lluvia para un escenario YA armado: cielo gris celeste, niebla más cerca, sol suave y más luz de ambiente, decorado apenas
 *  más oscuro y azulado ("mojado") y nubes grises. Los personajes NO se tocan (se tiñen copias de los materiales del decorado, como
 *  en anochecer): quedan iluminados y con sus colores vivos. Lo que brilla (ventanas, faroles) queda igual.
 *    const cl = clima(s);   cl.mix(k)  (0 = el día de sol de siempre, 1 = lluvia)  en entrar() de cada plano, o cada cuadro si escampa.
 *  Envuelve s.activar: E.set/E.plano siguen igual. */
export function clima(s, { cielo = [[0, '#7f8ea8'], [0.55, '#aebbcd'], [1, '#d8dfe9']], niebla = 0xbcc6d4, cerca = 18, lejos = 80, tinte = [0.8, 0.84, 0.93], sol = 0.55, amb = 1.2, nube = 0x9aa4b6 } = {}) {
  const g = s.group, L = s.lights, act0 = s.activar, NUBE = new THREE.Color(nube), NIEBLA = new THREE.Color(niebla);
  const mats = [], nubes = [], hechos = new Map();
  const conv = m => { if (!m || !m.isMeshStandardMaterial) return m;
    if (!hechos.has(m)) { const c = m.clone(); hechos.set(m, c);
      const esNube = m.emissive.getHex() === 0xffffff && m.emissiveIntensity > 0.3, brilla = !esNube && m.emissiveIntensity > 0 && m.emissive.getHex() !== 0;
      if (esNube) nubes.push([c, m.color.clone(), m.emissive.clone()]); else if (!brilla) mats.push([c, m.color.clone()]); }
    return hechos.get(m); };
  g.traverse(o => { if (o.isMesh && !o.userData.sinNoche) o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); });
  let bg0 = null, fog0 = null, k = 0; const cache = new Map();
  const mezcla = (a, b, u) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), u).getHexString();
  const cieloK = q => { if (!cache.has(q)) cache.set(q, q === 0 ? bg0 : gradientTex(cielo.map(([p, c], i) => [p, mezcla(CIELO.dia[Math.min(i, CIELO.dia.length - 1)][1], c, q / 16)]))); return cache.get(q); };
  const h0 = L.hemi.intensity, s0 = L.sun.intensity;
  const aplicar = () => { const sc = g.parent;
    sc.background = cieloK(Math.round(k * 16));
    if (sc.fog && fog0) { sc.fog.color.copy(fog0.color).lerp(NIEBLA, k); sc.fog.near = _lerp(fog0.near, cerca, k); sc.fog.far = _lerp(fog0.far, lejos, k); }
    for (const [m, c0] of mats) m.color.setRGB(c0.r * _lerp(1, tinte[0], k), c0.g * _lerp(1, tinte[1], k), c0.b * _lerp(1, tinte[2], k));
    for (const [m, c0, e0] of nubes) { m.color.copy(c0).lerp(NUBE, k); m.emissive.copy(e0).lerp(NUBE, k); }
    L.hemi.intensity = h0 * _lerp(1, amb, k); L.sun.intensity = s0 * _lerp(1, sol, k); };
  s.activar = () => { act0(); const sc = g.parent; if (!bg0) { bg0 = sc.background; fog0 = sc.fog ? { color: sc.fog.color.clone(), near: sc.fog.near, far: sc.fog.far } : null; } aplicar(); };
  return { mix(v) { k = _cl(v, 0, 1); s.activar(); return k; }, get k() { return k; } };
}

/** Frente de edificio con ventanas DE VERDAD (agujeros): adentro hay un cuarto iluminado y los vecinos se paran detrás del marco y
 *  se asoman. Prop suelto (como localCelulares): el grupo va donde se quiera; el frente mira a +z, origen = centro del frente en el piso.
 *  o: { cols, pisos, pared, cornisa, interior, cortinas, postigos, puerta (columna con puerta en planta baja, -1 = ninguna),
 *  cartel (texto sobre la puerta), toldo (color de las rayas o null), seed }.
 *  anchors (locales): ventanas[piso][col] = dónde pararse (y = piso del cuarto), puerta = adentro de la puerta, vereda = afuera. */
export function fachadaVentanas({ cols = 3, pisos = 2, pared = 0xbfe3ff, cornisa = 0xffffff, interior = 0xffe0b0, cortinas = null, postigos = 0x4f9d8f, puerta = -1, cartel: txt = null, toldo = null, seed = 3 } = {}) {
  const g = new THREE.Group(), r = rng(seed * 13 + 5), CW = 1.75, W = cols * CW, FH = 2.2, H = pisos * FH + 0.3, D = 0.3, ID = 1.6;
  const ww = 1.05, wh = 1.05, sill = 0.7, pm = toy(pared), im = toy(interior, { emissive: interior, emissiveIntensity: 0.32 });
  const ventanas = [];
  for (let f = 0; f < pisos; f++) {
    const y0 = f * FH, row = [];
    for (let c = 0; c < cols; c++) {
      const x = -W / 2 + (c + 0.5) * CW, esP = f === 0 && c === puerta, hw = esP ? 1.0 : ww, hy0 = esP ? 0.12 : y0 + sill, hy1 = esP ? 2.02 : y0 + sill + wh, pil = (CW - hw) / 2;
      for (const s of [-1, 1]) P(g, pil, FH, D, pm, x + s * (hw / 2 + pil / 2), y0 + FH / 2, -D / 2, { r: 0.005 });
      if (hy0 > y0) P(g, hw, hy0 - y0, D, pm, x, (y0 + hy0) / 2, -D / 2, { r: 0.005 });
      P(g, hw, y0 + FH - hy1, D, pm, x, (hy1 + y0 + FH) / 2, -D / 2, { r: 0.005 });
      // marco blanco, alféizar, cortinas adentro, postigos abiertos afuera
      const my = (hy0 + hy1) / 2, mh = hy1 - hy0;
      for (const s of [-1, 1]) P(g, 0.08, mh + 0.08, 0.08, 0xffffff, x + s * (hw / 2 + 0.02), my, 0.02, { r: 0.02 });
      P(g, hw + 0.12, 0.08, 0.08, 0xffffff, x, hy1 + 0.02, 0.02, { r: 0.02 });
      if (!esP) { P(g, hw + 0.22, 0.07, 0.2, 0xffffff, x, hy0 - 0.02, 0.07, { r: 0.02 });
        const cc = cortinas ?? FLOWERS[Math.floor(r() * 5)];
        for (const s of [-1, 1]) P(g, hw * 0.22, wh * 0.95, 0.04, cc, x + s * hw * 0.39, my, -D - 0.06, { r: 0.01, shadow: false });
        P(g, hw + 0.04, 0.1, 0.05, cc, x, hy1 - 0.06, -D - 0.06, { r: 0.01, shadow: false });
        if (postigos !== null) for (const s of [-1, 1]) P(g, hw * 0.42, mh + 0.04, 0.04, postigos, x + s * (hw / 2 + hw * 0.21 + 0.08), my, 0.03, { r: 0.01 });
        if (f > 0 && r() < 0.6) { P(g, hw + 0.06, 0.16, 0.18, 0x9a5f48, x, hy0 - 0.15, 0.12, { r: 0.03 }); for (let i = 0; i < 4; i++) P(g, 0.1, 0.1, 0.1, FLOWERS[(i + c) % 5], x - hw / 2 + 0.15 + i * (hw - 0.3) / 3, hy0 - 0.03, 0.14, { r: 0.035 }); }
      } else {                                                           // puerta abierta hacia adentro
        const hoja = new THREE.Group(); hoja.position.set(x - hw / 2, 0.12, -D); hoja.rotation.y = 1.15; g.add(hoja); P(hoja, hw * 0.96, 1.86, 0.06, DOORS[seed % DOORS.length], hw * 0.48, 0.93, 0, { r: 0.02 });
        P(g, hw + 0.4, 0.12, 0.5, PIEDRA, x, 0.06, 0.2, { r: 0.03 });
        if (txt) { const ct = cartel(txt, { w: 1.5, h: 0.38, fondo: 0xe63946, color: '#ffffff', borde: 0xffd23a }); ct.position.set(x, 2.42, 0.06); g.add(ct); }
      }
      row.push(V(x, y0, -D - 0.55));
    }
    ventanas.push(row);
    if (f > 0) P(g, W + 0.1, 0.12, D + 0.12, cornisa, 0, y0, -D / 2 + 0.03, { r: 0.03 });
  }
  // cuarto de adentro (fondo, pisos, techo, costados), una lámpara y cuadritos para que tenga vida
  P(g, W, H, 0.1, im, 0, H / 2, -D - ID, { r: 0.01 });
  for (const s of [-1, 1]) P(g, 0.12, H, ID + D, pm, s * (W / 2 + 0.06), H / 2, -(ID + D) / 2, { r: 0.01 });
  for (let f = 0; f <= pisos; f++) P(g, W, 0.1, ID, f === 0 ? toy(0xc9a27a) : im, 0, f * FH + (f === 0 ? 0.0 : 0), -D - ID / 2, { r: 0.01 });
  for (let f = 0; f < pisos; f++) for (let c = 0; c < cols; c++) { const x = -W / 2 + (c + 0.5) * CW;
    P(g, 0.36, 0.28, 0.03, FLOWERS[(c + f * 2) % 5], x + 0.45, f * FH + 1.55, -D - ID + 0.07, { r: 0.01, shadow: false });
    P(g, 0.2, 0.14, 0.2, glow(0xfff0b0, 0.9), x - 0.3, f * FH + 2.0, -D - ID / 2, { r: 0.05, shadow: false }); }
  // zócalo, cornisa de arriba, techo
  P(g, W + 0.06, 0.12, D + 0.06, 0xb9b2a6, 0, 0.06, -D / 2, { r: 0.02 });
  P(g, W + 0.34, 0.2, D + 0.34, cornisa, 0, H, -D / 2 + 0.05, { r: 0.04 }); P(g, W + 0.2, 0.14, ID + D + 0.2, ROOFS[seed % ROOFS.length], 0, H + 0.12, -(ID + D) / 2, { r: 0.03 });
  if (toldo !== null) { const NR = cols * 4, tw = W - 0.2;
    for (let i = 0; i < NR; i++) P(g, tw / NR, 0.06, 1.0, i % 2 ? 0xffffff : toldo, -tw / 2 + (i + 0.5) * tw / NR, 2.08, 0.45, { r: 0.015, rx: 0.28 });
    for (let i = 0; i < NR; i++) P(g, tw / NR - 0.01, 0.16, 0.04, i % 2 ? 0xffffff : toldo, -tw / 2 + (i + 0.5) * tw / NR, 1.87, 0.94, { r: 0.015 });
    for (const s of [-1, 1]) P(g, 0.04, 0.04, 1.0, 0x3a3f52, s * tw / 2, 1.98, 0.45, { rx: 0.28 }); }
  const anchors = { ventanas, puerta: puerta >= 0 ? V(-W / 2 + (puerta + 0.5) * CW, 0, -D - 0.4) : null, vereda: V(0, 0, 0.9) };
  return { group: g, anchors, dims: { W, H, D, FH, sill, CW } };
}

/** Persiana metálica de local que se baja (rodillo arriba, guías a los costados, tablillas y barra con manija). p.bajar(k): 0 = arriba. */
export function persianaDe({ w = 2.9, h = 1.75, color = 0xa9b5c6, n = 16 } = {}) {
  const g = new THREE.Group(), sh = h / n, sl = [];
  P(g, w + 0.24, 0.28, 0.28, 0x7d8799, 0, h + 0.14, 0.06, { r: 0.05 });
  for (const s of [-1, 1]) P(g, 0.06, h, 0.09, 0x6f7889, s * (w / 2 + 0.04), h / 2, 0.02, { r: 0.01 });
  const c2 = new THREE.Color(color).multiplyScalar(0.9).getHex();
  for (let i = 0; i < n; i++) { const m = rbox(w, sh * 0.9, 0.04, i % 2 ? color : c2, { r: 0.008 }); g.add(m); sl.push(m); }
  const barra = rbox(w + 0.03, 0.06, 0.07, 0x5c6577, { r: 0.015 }); g.add(barra); const mani = rbox(0.16, 0.05, 0.05, 0xffd23a, { r: 0.015 }); g.add(mani);
  const api = { g, h, y: h,
    bajar(k) { const yb = h - _cl(k, 0, 1) * h; api.y = yb;
      sl.forEach((m, i) => { const y = yb + (i + 0.5) * sh; m.visible = y - sh / 2 < h - 0.01; m.position.set(0, y, 0.03); });
      barra.position.set(0, yb, 0.04); mani.position.set(0, yb - 0.03, 0.08); barra.visible = mani.visible = k > 0.01; return api; } };
  api.bajar(0);
  return api;
}

/** Arco de fútbol chico con red (para un picadito en el pasto). Origen en el piso, en el medio de la línea; la red va hacia -z. */
export function arcoFutbol({ w = 2.0, h = 0.95, d = 0.7 } = {}) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) P(g, 0.07, h, 0.07, 0xffffff, s * w / 2, h / 2, 0, { r: 0.02 });
  P(g, w + 0.07, 0.07, 0.07, 0xffffff, 0, h, 0, { r: 0.02 });
  const red = canvasTex(128, (c, s) => { c.clearRect(0, 0, s, s); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * s / 8, 0); c.lineTo(i * s / 8, s); c.stroke(); c.beginPath(); c.moveTo(0, i * s / 8); c.lineTo(s, i * s / 8); c.stroke(); } });
  const mr = new THREE.MeshBasicMaterial({ map: red, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide });
  const pl = (pw, ph, x, y, z, rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mr); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); return m; };
  pl(w, Math.hypot(h, d), 0, h / 2, -d / 2, Math.atan2(d, h), 0);
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, h); sh.lineTo(-d, 0); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), mr); m.rotation.y = -PI / 2; m.position.set(s * w / 2, 0, 0); g.add(m); }
  return g;
}


// =====================================================================================================
// itt_huss (9-dic-2026): atril de discurso, cartel de ruta y las afueras con los pueblitos de las lomas.

/** Tarima de discurso con atril y micrófono (utilería suelta: sumar la posición del grupo a los anchors).
 *  Frente hacia +z. anchors: orador (detrás del atril, sobre la tarima), atril (tope del atril), mic, frente (piso, delante). */
export function atril({ seed = 9, color = 0x6a4c93 } = {}) {
  const g = new THREE.Group(), vivos = [], HT = 0.42, W = 2.8, D = 1.9;
  P(g, W, HT, D, texMat(MADERA, (() => { const t = T.planks(1).clone(); t.repeat.set(3, 2); t.needsUpdate = true; return t; })()), 0, HT / 2, 0, { r: 0.04 });
  // faldón a rayas y escalones
  for (let i = 0; i < 14; i++) P(g, W / 14 + 0.002, HT - 0.06, 0.03, i % 2 ? 0xffffff : 0xe63946, -W / 2 + (i + 0.5) * W / 14, (HT - 0.06) / 2, D / 2 + 0.01, { r: 0.004, shadow: false });
  for (let i = 0; i < 2; i++) P(g, 0.8, HT * (i + 1) / 3, 0.28, PIEDRA, W / 2 - 0.55, HT * (i + 1) / 6, D / 2 + 0.16 + (1 - i) * 0.26, { r: 0.03 });
  // atril: cuerpo, tapa inclinada, escudo dorado, micrófono con cuello de ganso
  const a = new THREE.Group(); a.position.set(0, HT, 0.25); g.add(a);
  P(a, 0.5, 0.78, 0.36, color, 0, 0.39, 0, { r: 0.04 }); P(a, 0.6, 0.06, 0.46, new THREE.Color(color).multiplyScalar(0.75).getHex(), 0, 0.81, -0.02, { r: 0.02, rx: -0.3 });
  P(a, 0.56, 0.08, 0.4, 0xffc145, 0, 0.05, 0, { r: 0.02 });
  const esc = cylM(a, 0.12, 0.12, 0.03, toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 }), 0, 0.48, 0.19, 24); esc.rotation.x = PI / 2;
  P(a, 0.1, 0.1, 0.035, 0xffffff, 0, 0.48, 0.205, { r: 0.02, rz: PI / 4, shadow: false });
  P(a, 0.025, 0.25, 0.025, 0x2b2f3a, 0.12, 0.95, -0.02, { r: 0.01, rx: -0.4 }); P(a, 0.06, 0.09, 0.06, 0x2b2f3a, 0.12, 1.08, 0.04, { r: 0.025, rx: -0.6 });
  P(a, 0.065, 0.05, 0.065, 0x9aa3b5, 0.12, 1.12, 0.07, { r: 0.025, rx: -0.6, shadow: false });
  // mástiles con banderas que flamean y guirnalda de banderines
  const flags = [];
  for (const s of [-1, 1]) { P(g, 0.06, 2.4, 0.06, 0xffffff, s * (W / 2 - 0.15), HT + 1.2, -D / 2 + 0.2, { r: 0.02 }); sph(g, 0.06, 0xffc145, s * (W / 2 - 0.15), HT + 2.43, -D / 2 + 0.2);
    const f = new THREE.Group(); f.position.set(s * (W / 2 - 0.15), HT + 2.15, -D / 2 + 0.2); g.add(f);
    const b = rbox(0.6, 0.38, 0.02, s < 0 ? 0x3fa7d6 : 0xffd23a, { x: -s * 0.32, r: 0.01 }); f.add(b); flags.push([f, s]); }
  guirnalda(g, vivos, V(-W / 2 + 0.15, HT + 2.0, -D / 2 + 0.2), V(W / 2 - 0.15, HT + 2.0, -D / 2 + 0.2), { sag: 0.35, n: 9 });
  vivos.push(t => { for (const [f, s] of flags) { f.rotation.y = s * (0.25 + 0.15 * Math.sin(t * 2.3 + s)); f.children[0].rotation.y = 0.2 * Math.sin(t * 4.1 + s * 2); } });
  // macetas a los costados
  const r = rng(seed); for (const s of [-1, 1]) maceta(g, s * (W / 2 + 0.3), D / 2 - 0.1, r, 1.1);
  const anchors = { orador: V(0, HT, -0.2), atril: V(0, HT + 0.82, 0.25), mic: V(0.12, HT + 1.12, 0.3), frente: V(0, 0, D / 2 + 0.9) };
  return { group: g, anchors, update: t => { for (const f of vivos) f(t); }, dims: { W, D, H: HT } };
}

/** Cartel de ruta de entrada al pueblo: dos postes y una tabla verde con borde blanco, texto en dos líneas (frente hacia +z).
 *  Devuelve { group, tabla } (tabla: el grupo que se puede ladear). */
export function cartelRuta(lineas, { fondo = '#2f8f57', color = '#ffffff', w = 3.1, h = 1.5, alto = 1.25 } = {}) {
  const g = new THREE.Group(), tabla = new THREE.Group(); tabla.position.y = alto; g.add(tabla);
  for (const s of [-1, 1]) P(g, 0.12, alto + h * 0.85, 0.12, 0xdfe3ea, s * w * 0.36, (alto + h * 0.85) / 2, -0.08, { r: 0.03 });
  P(tabla, w + 0.06, h + 0.06, 0.08, 0x245f3c, 0, h / 2, 0, { r: 0.05 });
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d');
  x.fillStyle = fondo; x.beginPath(); x.roundRect(0, 0, c.width, c.height, 40); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 18; x.beginPath(); x.roundRect(22, 22, c.width - 44, c.height - 44, 28); x.stroke();
  const n = lineas.length; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
  lineas.forEach((l, i) => { let px = c.height * (n === 1 ? 0.5 : i === n - 1 ? 0.36 : 0.24); x.font = `800 ${px}px Montserrat, sans-serif`; const tw = x.measureText(l).width; if (tw > c.width * 0.86) px *= c.width * 0.86 / tw;
    x.font = `${i === n - 1 ? 900 : 800} ${px}px Montserrat, sans-serif`; x.fillText(l, c.width / 2, c.height * (n === 1 ? 0.53 : i === 0 ? 0.33 : 0.66)); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); m.position.set(0, h / 2, 0.042); tabla.add(m);
  const r = rng(3); for (let i = 0; i < 7; i++) P(g, 0.12, 0.12, 0.12, FLOWERS[i % 5], (r() - 0.5) * w * 0.9, 0.08, 0.2 + r() * 0.3, { r: 0.04 });
  for (const s of [-1, 1]) arbusto(g, s * w * 0.52, 0.1, 0.5, r);
  return { group: g, tabla };
}

/** Las afueras: la ruta que entra al pueblo (las casas quedan atrás, hacia -z), el cartel de entrada al costado de la ruta y,
 *  hacia +z, lomas con pueblitos de colores (cada uno con su cartel). anchors: cartel, ruta (centro de la ruta en z = 0),
 *  pueblos[] ({ p: tope de la loma, color, cartel: dónde está su cartel }), lola, vecinos[]. */
export function afueras(scene, { cartel: lineas = ['BIENVENIDOS AL', 'PUEBLO DEL HUSS'], huss = 'HUSS', seed = 11 } = {}) {
  const b = base(scene, CIELO.dia, 0xd8f0ff, 75, 190), g = b.group, vivos = b.vivos, r = rng(seed * 13 + 5);
  entorno(g, vivos, { seed, colinasR: 120 });
  const L = luz(g, { R: 14, dir: [-5, 10, -6] });
  // ruta: asfalto con línea punteada, banquinas de tierra
  P(g, 3.2, 0.04, 160, ASFALTO, 0, 0, 20, { r: 0.01 });
  for (let z = -60; z < 100; z += 2.4) P(g, 0.12, 0.01, 1.2, 0xfff3df, 0, 0.025, z, { shadow: false });
  for (const s of [-1, 1]) P(g, 0.6, 0.03, 160, 0xc9a77a, s * 1.9, 0.0, 20, { r: 0.01, shadow: false });
  // el pueblo, atrás
  fila(g, vivos, -13, 0, { noche: false, seed: seed + 2, x0: -32, x1: -7, paso: 6.4 });
  fila(g, vivos, -13, 0, { noche: false, seed: seed + 5, x0: 7, x1: 32, paso: 6.4 });
  for (const s of [-1, 1]) { cerca(g, s > 0 ? 2.6 : -14, s > 0 ? 14 : -2.6, -6.5); arbol(g, vivos, s * 4.5, -7.5, { h: 3.6, r }); }
  // cartel de entrada al costado de la ruta
  const cr = cartelRuta(lineas); cr.group.position.set(3.4, 0, 3.0); cr.group.rotation.y = -0.18; g.add(cr.group);
  // lomas con pueblitos de colores
  const COL = [0xff8fb1, 0x5fb0f0, 0xffd23a, 0xb96bff, 0xff8a1f, 0x2ec4b6, 0xe8574f, 0x9ad94a];
  const LOMAS = [[-6.5, 19, 6, 1.4], [7.5, 23, 6.5, 2.0], [-10, 33, 8, 3.6], [6, 37, 8.5, 4.6], [-2.5, 50, 10, 7.5], [13, 55, 10, 9], [-15, 57, 10, 9.5], [3, 70, 13, 13]];
  const pueblos = [];
  const cartelHuss = (color, w) => { const k = new THREE.Group(), hh = w * 0.36;
    for (const s of [-1, 1]) P(k, w * 0.04, hh * 1.7, w * 0.04, 0xffffff, s * w * 0.34, hh * 0.85, -0.05, { r: w * 0.01 });
    const c = document.createElement('canvas'); c.width = 512; c.height = 184; const x = c.getContext('2d'); const css = '#' + new THREE.Color(color).getHexString();
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(0, 0, 512, 184, 30); x.fill(); x.strokeStyle = css; x.lineWidth = 22; x.beginPath(); x.roundRect(14, 14, 484, 156, 22); x.stroke();
    x.font = '900 120px Montserrat, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = css; x.strokeStyle = '#1e1428'; x.lineWidth = 10; x.lineJoin = 'round'; x.strokeText(huss, 256, 98); x.fillText(huss, 256, 98);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ map: t })); m.position.set(0, hh * 1.25, 0.03); k.add(m);
    P(k, w + 0.08, hh + 0.08, 0.05, 0x1e1428, 0, hh * 1.25, 0, { r: 0.04 }); return k; };
  LOMAS.forEach(([x, z, R, h], i) => {
    const sy = 0.42, cy = h - R * sy, col = COL[i % COL.length], roof = new THREE.Color(col).multiplyScalar(0.62).getHex();
    const lm = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 14), toy(VERDES[i % 4])); lm.scale.y = sy; lm.position.set(x, cy, z); lm.receiveShadow = true; g.add(lm);
    const alto = (dx, dz) => cy + sy * Math.sqrt(Math.max(0, R * R - dx * dx - dz * dz));
    const n = 6 + (i % 3), s = 0.8 + z / 70;
    for (let j = 0; j < n; j++) { const a = j / n * PI * 2 + r() * 0.5, d = R * (0.18 + 0.32 * r()), hx = x + Math.cos(a) * d, hz = z + Math.sin(a) * d, y = alto(hx - x, hz - z) - 0.1;
      const k = new THREE.Group(); k.position.set(hx, y, hz); k.rotation.y = r() * 0.8 - 0.4 + (hz < z ? 0 : PI); k.scale.setScalar(s * (0.8 + 0.4 * r())); g.add(k);
      P(k, 1.5, 1.2, 1.3, col, 0, 0.6, 0, { r: 0.06 }); const tc = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.8, 4), toy(roof)); tc.rotation.y = PI / 4; tc.position.y = 1.6; tc.castShadow = true; k.add(tc);
      P(k, 0.36, 0.6, 0.05, 0xffffff, 0.3, 0.3, 0.66, { r: 0.02, shadow: false }); P(k, 0.34, 0.3, 0.05, 0xbfe9ff, -0.38, 0.72, 0.66, { r: 0.02, shadow: false }); }
    for (let j = 0; j < 3; j++) { const a = r() * PI * 2, d = R * (0.45 + 0.2 * r()); const tx = x + Math.cos(a) * d, tz = z + Math.sin(a) * d; arbol(g, vivos, tx, tz, { h: 2.6 * s, r }).position.y = alto(tx - x, tz - z) - 0.15; }
    // su cartel, en el borde de la loma que mira al pueblo
    const w = 2.2 + z * 0.06, cx = x * (1 - 0.55 * R / Math.hypot(x, z)), cz = z * (1 - 0.55 * R / Math.hypot(x, z));
    const ch = cartelHuss(col, w); ch.position.set(cx, alto(cx - x, cz - z) - 0.1, cz); ch.rotation.y = Math.atan2(-cx, -cz); g.add(ch);
    pueblos.push({ p: V(x, h, z), color: col, cartel: V(cx, alto(cx - x, cz - z) + w * 0.45, cz) });
  });
  const anchors = { cartel: V(3.4, 0, 3.0), ruta: V(0, 0, 0), pueblos, lola: V(-1.2, 0, 2.6), vecinos: [V(2.0, 0, 4.4), V(4.9, 0, 4.2), V(5.6, 0, 3.0), V(-1.8, 0, 3.8)], foco: V(0, 0, 4) };
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar, cartel: cr };
}

/** El BORDE del pueblo (itt_patron, 10-dic-2026): el pasto termina en un corte seco (z = 0) y más allá hay un vacío celeste liso
 *  con una grilla (como un mapa sin terminar). Las casas del borde, vistas desde atrás, son decorados planos de cartón con
 *  puntales de madera y bolsas de arena. Lola camina por el pasto entre las fachadas (z ≈ -3) y el borde (z = 0).
 *  Devuelve además `fachadas`: grupos con el pivote en la base (rotation.x los hace bambolear). */
export function bordePueblo(scene, { seed = 13, cielo = 0xaee4ff } = {}) {
  const b = base(scene, cielo, null), g = b.group, vivos = b.vivos, r = rng(seed * 7 + 3);
  const L = luz(g, { R: 12, dir: [-4, 10, 6] });
  // pasto (losa gruesa: se ve el corte) y el borde de tierra
  const pt = T.grass().clone(); pt.repeat.set(24, 8); pt.needsUpdate = true;
  const losa = new THREE.Mesh(new THREE.BoxGeometry(140, 0.7, 40), [toy(0x8a5a36), toy(0x8a5a36), texMat(PASTO, pt), toy(0x6b4428), toy(0x8a5a36), toy(0x8a5a36)]);
  losa.position.set(0, -0.35, -20); losa.receiveShadow = true; g.add(losa);
  P(g, 140, 0.06, 0.08, 0x3f9d3a, 0, -0.03, -0.02, { r: 0.02 });                                    // labio de pasto sobre el corte
  for (let i = 0; i < 26; i++) { const x = -13 + i + (r() - 0.5) * 0.6; P(g, 0.18 + r() * 0.2, 0.08 + r() * 0.1, 0.2, VERDES[i % 4], x, 0.04, -0.25 - r() * 1.2, { r: 0.05, shadow: false }); }
  for (let i = 0; i < 8; i++) P(g, 0.16 + r() * 0.12, 0.1, 0.14, PIEDRA, -6 + r() * 12, 0.04, -0.4 - r() * 2.0, { r: 0.05 });
  // el vacío: plano celeste con grilla blanca, sin niebla (se funde con el cielo)
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const css = '#' + new THREE.Color(cielo).getHexString(); x.fillStyle = css; x.fillRect(0, 0, 128, 128);
  x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 5; x.strokeRect(0, 0, 128, 128);
  const gt = new THREE.CanvasTexture(c); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(150, 150); gt.colorSpace = THREE.SRGBColorSpace; gt.anisotropy = 16;
  const vacio = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshBasicMaterial({ map: gt, fog: false })); vacio.rotation.x = -PI / 2; vacio.position.set(0, -0.7, 150); g.add(vacio);
  // fachadas de cartón: frente pintado hacia el pueblo (-z), dorso de cartón con cinta y puntales hacia el borde (+z)
  const CARTON = 0xc9a06a, CINTA = 0xe8d6a8, PUNTAL = 0x9a6b43;
  const fachadas = [];
  const fachada = (x0, z0, w, h, i, s = 1) => {
    const k = new THREE.Group(); k.position.set(x0, 0, z0); k.scale.setScalar(s); g.add(k);
    const piv = new THREE.Group(); k.add(piv);
    const tri = new THREE.Shape(); tri.moveTo(-w / 2 - 0.12, 0); tri.lineTo(w / 2 + 0.12, 0); tri.lineTo(0, w * 0.42); tri.closePath();
    const triG = new THREE.ExtrudeGeometry(tri, { depth: 0.05, bevelEnabled: false });
    P(piv, w, h, 0.05, CARTON, 0, h / 2, 0, { r: 0.01 });
    const tc = new THREE.Mesh(triG, toy(CARTON)); tc.position.set(0, h, -0.025); tc.castShadow = tc.receiveShadow = true; piv.add(tc);
    // frente pintado (del lado del pueblo)
    P(piv, w, h, 0.02, WALLS[(i + seed) % WALLS.length], 0, h / 2, -0.04, { r: 0.005, shadow: false });
    const tf = new THREE.Mesh(triG, toy(ROOFS[i % ROOFS.length])); tf.scale.z = 0.4; tf.position.set(0, h, -0.06); piv.add(tf);
    // dorso: cinta de embalar, una marca de "este lado arriba" y los puntales
    P(piv, w * 0.9, 0.09, 0.012, CINTA, 0, h * 0.62, 0.032, { shadow: false }); P(piv, 0.09, h * 0.8, 0.012, CINTA, -w * 0.28, h * 0.5, 0.032, { shadow: false });
    P(piv, 0.16, 0.05, 0.01, 0x6b4428, w * 0.3, h * 0.3, 0.033, { shadow: false }); P(piv, 0.05, 0.16, 0.01, 0x6b4428, w * 0.3, h * 0.33, 0.033, { shadow: false });
    for (const sx of [-0.3, 0.3]) {
      const top = new THREE.Vector3(sx * w, h * 0.78, 0.05), pie = new THREE.Vector3(sx * w, 0.02, 1.05), len = top.distanceTo(pie);
      const m = rbox(0.08, len, 0.06, PUNTAL, { r: 0.012 }); m.position.copy(top).lerp(pie, 0.5); m.rotation.x = Math.atan2(top.z - pie.z, top.y - pie.y); piv.add(m);
      P(piv, 0.34, 0.2, 0.26, 0xd9c79c, sx * w, 0.1, 1.08, { r: 0.08 });                         // bolsa de arena
      P(piv, 0.12, 0.12, 0.1, PUNTAL, sx * w, h * 0.78, 0.07, { r: 0.02 });                       // taco clavado
    }
    fachadas.push(piv); return k;
  };
  const XS = [-9.6, -6.4, -3.2, 0, 3.2, 6.4, 9.6];
  XS.forEach((x0, i) => fachada(x0 + (r() - 0.5) * 0.3, -3.3, 2.7, 1.9 + r() * 0.5, i));
  [-8, -4, 0, 4, 8].forEach((x0, i) => fachada(x0 + 1.6, -9.5, 3.0, 2.6 + r() * 0.6, i + 3, 1.15));
  for (let i = 0; i < 6; i++) arbol(g, vivos, -10 + i * 4 + r(), -6.4 - r() * 1.2, { h: 3.4 + r() * 1.2, r });
  const anchors = { lola: V(0, 0, -0.75), borde: V(0, 0, 0), casa: V(0, 0, -3.3), fachadas: XS.map(x0 => V(x0, 0, -3.3)), foco: V(0, 0, -1.5) };
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar, fachadas };
}

// =====================================================================================================
// CASAS "LET GO" (itt_letgo, 13-dic-2026). ADITIVO: funciones nuevas, nada de lo anterior cambia.
// La estética de TikTok de casas modernas re cómodas: cubos negros con listones de madera, ventanales de piso a techo,
// piscina, luz cálida. El ventanal muestra una "pantalla" de lluvia (es un video en bucle: modos lluvia / video / off).
// =====================================================================================================

/** Pantalla de lluvia para los ventanales Let Go: un canvas animado (bosque con niebla + lluvia + gotas en el vidrio).
 *  modo: 'lluvia' | 'video' (barra de reproducción + ícono de repetir + título) | 'off' (negro con "SIN SEÑAL").
 *  pantalla.mat = MeshBasicMaterial con la textura (compartir entre ventanales); pantalla.update(t) cada cuadro (cuantiza a 30 fps).
 *  textos: { video: '10 HORAS DE LLUVIA', off: 'SIN SEÑAL' }. */
export function pantallaLluvia({ w = 768, h = 432, seed = 21, textos = { video: '10 HORAS DE LLUVIA', off: 'SIN SEÑAL' }, modo = 'lluvia' } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const fondo = document.createElement('canvas'); fondo.width = w; fondo.height = h; const f = fondo.getContext('2d'), r = rng(seed);
  { const gr = f.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#a9bcc0'); gr.addColorStop(0.55, '#7f9a94'); gr.addColorStop(1, '#46604f'); f.fillStyle = gr; f.fillRect(0, 0, w, h);
    const capas = [['#7b958e', 0.42, 0.34], ['#5c7a6c', 0.55, 0.46], ['#3f5e4d', 0.7, 0.6], ['#2c4a39', 0.86, 0.78]];
    for (const [col, y0, s] of capas) { f.fillStyle = col; for (let i = -1; i < 14; i++) { const cx = (i + r()) * w / 12, ch = h * (0.18 + 0.2 * r()) * s * 2.2, cw = w * 0.05 * (1 + s);
      f.beginPath(); f.moveTo(cx - cw, h * y0 + ch * 0.25); f.lineTo(cx, h * y0 - ch); f.lineTo(cx + cw, h * y0 + ch * 0.25); f.closePath(); f.fill(); }
      f.fillRect(0, h * y0, w, h); }
    f.fillStyle = 'rgba(210,225,228,.22)'; f.fillRect(0, 0, w, h * 0.5); }
  const G = Array.from({ length: 190 }, () => ({ x: r() * w, y: r() * h, v: 0.9 + r() * 0.8, L: 14 + r() * 22, a: 0.18 + r() * 0.3 }));
  const D = Array.from({ length: 46 }, () => ({ x: r() * w, y: r() * h, v: 0.05 + r() * 0.12, s: 2 + r() * 4 }));
  let m = modo, q0 = null;
  const dibujar = t => {
    const q = Math.round(t * 30); if (q === q0) return; q0 = q; const tt = q / 30;
    if (m === 'off') { x.fillStyle = '#07080c'; x.fillRect(0, 0, w, h); x.fillStyle = '#9aa0ad'; x.font = `800 ${Math.round(h * 0.13)}px Montserrat, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(textos.off, w / 2, h / 2); tex.needsUpdate = true; return; }
    x.drawImage(fondo, 0, 0);
    x.lineCap = 'round';
    for (const g of G) { const y = (g.y + tt * h * 1.35 * g.v) % (h + 40) - 20, xx = (g.x + y * 0.12) % w;
      x.strokeStyle = `rgba(235,242,245,${g.a})`; x.lineWidth = 1.6; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx + g.L * 0.12, y + g.L); x.stroke(); }
    for (const d of D) { const y = (d.y + tt * h * d.v) % h; x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.arc(d.x, y, d.s, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(d.x - d.s * 0.3, y - d.s * 5, d.s * 0.6, d.s * 4); }
    if (m === 'video') {
      x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, h * 0.84, w, h * 0.16);
      x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(w * 0.06, h * 0.875, w * 0.88, h * 0.018);
      const p = 0.62 + 0.004 * tt; x.fillStyle = '#ff2a2a'; x.fillRect(w * 0.06, h * 0.875, w * 0.88 * (p % 1), h * 0.018);
      x.beginPath(); x.arc(w * 0.06 + w * 0.88 * (p % 1), h * 0.884, h * 0.022, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.moveTo(w * 0.06, h * 0.92); x.lineTo(w * 0.06, h * 0.975); x.lineTo(w * 0.095, h * 0.947); x.closePath(); x.fill();   // play
      x.strokeStyle = '#fff'; x.lineWidth = h * 0.012; x.beginPath(); x.arc(w * 0.9, h * 0.947, h * 0.026, 0.3, 5.6); x.stroke();                  // repetir
      x.beginPath(); x.moveTo(w * 0.9 + h * 0.03, h * 0.947 - h * 0.022); x.lineTo(w * 0.9 + h * 0.03, h * 0.947 + h * 0.004); x.lineTo(w * 0.9 + h * 0.01, h * 0.947 - h * 0.006); x.closePath(); x.fillStyle = '#fff'; x.fill();
      x.font = `800 ${Math.round(h * 0.075)}px Montserrat, sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle';
      const tw = x.measureText(textos.video).width; x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(w * 0.04, h * 0.05, tw + w * 0.04, h * 0.12);
      x.fillStyle = '#fff'; x.fillText(textos.video, w * 0.06, h * 0.112);
    }
    tex.needsUpdate = true;
  };
  dibujar(0);
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  return { tex, mat, canvas: c, update: dibujar, get modo() { return m; }, set modo(v) { if (v !== m) { m = v; q0 = null; } } };
}

const LG = { negro: 0x26282e, negro2: 0x34363e, madera: 0xc28a52, madera2: 0xa86f3c, blanco: 0xeeece6, piedra: 0xd6d2c8, agua: 0x39cfe3, marco: 0x15161a };
/** Listones verticales de madera (panel) de w x h, al frente en z. */
function listones(g, w, h, x, y, z, { color = LG.madera, n = null } = {}) {
  const k = new THREE.Group(); k.position.set(x, y, z); g.add(k);
  P(k, w, h, 0.05, LG.madera2, 0, 0, 0, { r: 0.005 });
  const N = n ?? Math.max(3, Math.round(w / 0.16));
  for (let i = 0; i < N; i++) P(k, w / N * 0.62, h, 0.07, i % 3 === 1 ? LG.madera2 : color, -w / 2 + (i + 0.5) * w / N, 0, 0.03, { r: 0.004 });
  return k;
}
/** Piscina rectangular hundida (agua emisiva que titila) con borde de piedra. Devuelve el grupo; agua = userData.agua. */
function piscina(g, x, z, w, d, { y = 0 } = {}) {
  const k = new THREE.Group(); k.position.set(x, y, z); g.add(k);
  for (const s of [-1, 1]) { P(k, w + 0.36, 0.12, 0.18, LG.piedra, 0, 0.05, s * (d / 2 + 0.09), { r: 0.02 }); P(k, 0.18, 0.12, d, LG.piedra, s * (w / 2 + 0.09), 0.05, 0, { r: 0.02 }); }
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toy(LG.agua, { emissive: 0x2bb8d8, emissiveIntensity: 0.55, roughness: 0.12 })); agua.rotation.x = -PI / 2; agua.position.y = 0.02; agua.receiveShadow = true; k.add(agua);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(w * (0.2 + 0.1 * (i % 2)), 0.03), new THREE.MeshBasicMaterial({ color: 0xbff6ff, transparent: true, opacity: 0.55 })); b.rotation.x = -PI / 2; b.position.set((i - 1.5) * w * 0.2, 0.025, (i % 2 ? 0.2 : -0.25) * d); k.add(b); k.userData.brillos = (k.userData.brillos || []).concat([[b, i]]); }
  k.userData.agua = agua;
  return k;
}
/** Una casa Let Go con el frente hacia +z (z=0 = línea del frente; la casa va hacia -z). pantalla: material del ventanal.
 *  Devuelve { group, ventanales: [mallas], W, D, puerta: Vector3 local }. */
export function casaLetGo(g, x, z, { seed = 1, ry = 0, pantalla = null, simple = false, pileta = true } = {}) {
  const r = rng(seed * 4241 + 7), h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h);
  const W = 4.6 + r() * 1.0, D = 4.4, H1 = 2.15, H2 = 2.0, dos = r() < 0.8, izq = r() < 0.5 ? -1 : 1, arriba = [LG.negro, LG.blanco, LG.negro2][Math.floor(r() * 3)];
  const vmat = pantalla || toy(0x9fdcff, { emissive: 0x9fdcff, emissiveIntensity: 0.3 });
  const vent = [];
  P(h, W + 0.5, 0.18, D + 0.4, LG.piedra, 0, 0.09, -D / 2, { r: 0.02 });
  P(h, W, H1, D, LG.negro, 0, 0.18 + H1 / 2, -D / 2, { r: 0.02 });
  // planta baja: ventanal grande (la mayor parte del frente) + panel de listones con la puerta
  const vw = W * 0.6, vx = izq * (W / 2 - vw / 2 - 0.12), vh = H1 * 0.86, vy = 0.18 + 0.08 + vh / 2;
  P(h, vw + 0.1, vh + 0.1, 0.06, LG.marco, vx, vy, 0.02, { r: 0.01 });
  const v1 = new THREE.Mesh(new THREE.PlaneGeometry(vw, vh), vmat); v1.position.set(vx, vy, 0.056); h.add(v1); vent.push(v1);
  for (const q of [-1 / 3, 1 / 3]) P(h, 0.05, vh, 0.07, LG.marco, vx + q * vw, vy, 0.06, { shadow: false });
  const pw = W - vw - 0.36, px = -izq * (W / 2 - pw / 2 - 0.1);
  listones(h, pw, H1 - 0.1, px, 0.18 + H1 / 2, 0.02);
  P(h, 0.82, 1.9, 0.09, 0x3a2a1e, px, 0.18 + 0.95, 0.07, { r: 0.01 }); P(h, 0.04, 0.5, 0.06, 0xc9c9cf, px + 0.3 * izq, 0.18 + 1.0, 0.13, { r: 0.01, shadow: false });
  P(h, 1.0, 0.1, 0.6, LG.piedra, px, 0.23, 0.32, { r: 0.02 });
  // alero con tira de luz cálida
  P(h, W + 0.5, 0.14, D + 0.5, LG.marco, 0, 0.18 + H1 + 0.07, -D / 2 + 0.15, { r: 0.01 });
  P(h, W * 0.9, 0.03, 0.06, glow(0xffd8a0, 1.6), 0, 0.18 + H1 - 0.02, 0.36, { shadow: false });
  if (dos) {      // planta alta en voladizo, corrida hacia un lado: banda de vidrio + madera o blanco
    const W2 = W * 0.82, x2 = -izq * (W - W2) / 2, y2 = 0.18 + H1 + 0.14 + H2 / 2;
    P(h, W2, H2, D * 0.92, arriba, x2, y2, -D * 0.46 + 0.45, { r: 0.02 });
    const v2w = W2 * 0.7, v2x = x2 + izq * (W2 / 2 - v2w / 2 - 0.12);
    P(h, v2w + 0.1, H2 * 0.7 + 0.1, 0.06, LG.marco, v2x, y2, 0.47, { r: 0.01 });
    const v2 = new THREE.Mesh(new THREE.PlaneGeometry(v2w, H2 * 0.7), vmat); v2.position.set(v2x, y2, 0.506); h.add(v2); vent.push(v2);
    P(h, 0.05, H2 * 0.7, 0.07, LG.marco, v2x, y2, 0.51, { shadow: false });
    if (arriba !== LG.blanco) listones(h, W2 - v2w - 0.3, H2 - 0.2, x2 - izq * (W2 / 2 - (W2 - v2w - 0.3) / 2 - 0.08), y2, 0.47);
    P(h, W2 + 0.3, 0.12, D * 0.92 + 0.3, LG.marco, x2, y2 + H2 / 2 + 0.06, -D * 0.46 + 0.45, { r: 0.01 });
    // baranda de vidrio del balcón (sobre el alero)
    if (!simple) { const bal = new THREE.Mesh(new THREE.BoxGeometry(W * 0.9, 0.5, 0.03), new THREE.MeshStandardMaterial({ color: 0xbfe6f2, transparent: true, opacity: 0.35, roughness: 0.1 })); bal.position.set(0, 0.18 + H1 + 0.4, 0.55); h.add(bal); }
  }
  if (!simple) {   // patio de adelante: piscina, plantas y luces de piso
    if (pileta) piscina(h, izq * (W / 2 - 1.15), 1.55, 2.1, 1.4, { y: 0.06 });
    for (let i = 0; i < 3; i++) { const k = new THREE.Group(); k.position.set(-izq * (W / 2 - 0.4 - i * 0.55), 0, 0.55); h.add(k); P(k, 0.36, 0.34, 0.36, LG.negro2, 0, 0.17, 0, { r: 0.03 }); P(k, 0.3, 0.42 + 0.2 * r(), 0.3, VERDES[i % 4], 0, 0.55, 0, { r: 0.1 }); }
    for (const s of [-1, 1]) P(h, 0.08, 0.3, 0.08, glow(0xffe0a8, 1.4), s * (W / 2 + 0.1), 0.15, 0.5, { shadow: false });
  }
  return { group: h, ventanales: vent, W, D, izq };
}

/** Carpa naranja de Lola (canon): prisma de lona con puerta, palo, vientos y TRES estacas al frente que se pueden clavar
 *  (estacas[i].userData.clavar(k) con k 0 = afuera, 1 = clavada). Frente hacia +z, base en y=0. */
export function carpaNaranja({ s = 0.85, cartel: txt = null } = {}) {
  const g = new THREE.Group(), lona = toy(0xff8a1f), estacas = [];
  const sh = new THREE.Shape(); sh.moveTo(-1.0, 0); sh.lineTo(1.0, 0); sh.lineTo(0, 1.45); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); geo.translate(0, 0, -1.1);
  const m = new THREE.Mesh(geo, lona); m.castShadow = m.receiveShadow = true; g.add(m);
  const sh2 = new THREE.Shape(); sh2.moveTo(-0.5, 0); sh2.lineTo(0.5, 0); sh2.lineTo(0, 1.0); sh2.closePath();
  const pu = new THREE.Mesh(new THREE.ShapeGeometry(sh2), toy(0x3a1e10)); pu.position.set(0, 0.01, 1.14); g.add(pu);
  for (const sx of [-1, 1]) { const sol = new THREE.Mesh(new THREE.ShapeGeometry((() => { const q = new THREE.Shape(); q.moveTo(0, 0); q.lineTo(sx * 0.5, 0); q.lineTo(0, 1.0); q.closePath(); return q; })()), toy(0xe8761a, { side: THREE.DoubleSide })); sol.position.set(0, 0.01, 1.15); sol.rotation.y = sx * 0.5; g.add(sol); }
  g.add(rbox(0.06, 1.7, 0.06, 0x8a5a33, { y: 0.85, z: 1.18 })); g.add(rbox(0.06, 1.7, 0.06, 0x8a5a33, { y: 0.85, z: -1.18 }));
  g.add(rbox(0.08, 0.06, 2.4, 0xd96f12, { y: 1.47, r: 0.02 }));
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) { const c = rbox(0.015, 0.015, 1.0, 0xffffff, { x: sx * 0.55, y: 0.85, z: sz * 1.45, rx: sz * 0.55, shadow: false }); c.rotation.z = sx * 0.4; g.add(c); }
  [[-0.95, 1.25], [0, 1.55], [0.95, 1.25]].forEach(([ex, ez]) => { const e = new THREE.Group(); e.position.set(ex, 0, ez); g.add(e);
    e.add(rbox(0.05, 0.32, 0.05, 0x9a9aa6, { y: 0.16, r: 0.01 })); e.add(rbox(0.1, 0.035, 0.05, 0x9a9aa6, { y: 0.31, r: 0.01 }));
    e.userData.clavar = k => { e.position.y = 0.22 * (1 - Math.min(1, Math.max(0, k))) - 0.1; }; e.userData.clavar(0); estacas.push(e); });
  if (txt) { const ct = cartel(txt, { w: 0.95, h: 0.2, fondo: 0xffffff, color: '#e63946', borde: 0x2a9d8f }); ct.position.set(0.48, 0.52, 1.18); g.add(ct); }
  g.scale.setScalar(s);
  return { group: g, estacas, lona };
}

/** Barrio Let Go visto de día: pueblo DENSO en cuadrícula (calles cada 18 m con casas Let Go de los dos lados, cruces), la calle
 *  principal en z = 2,4 (vereda de las casas de este lado en z entre -1 y 1,2, como cuadra()). En x = 0 de este lado, el TERRENO
 *  DE LA CARPA (pasto y cerco bajo, sin casa) y en x = panX la panadería con persiana y cartel "CERRADO" (cerrado.visible).
 *  o: { pantalla (material de los ventanales), seed, cartel: 'PANADERÍA', cerrado: 'CERRADO', panX: -7.4 }.
 *  Devuelve además casas: [{ group, ventanales, x, z, fila }] (fila 0 = las de este lado de la calle principal), panaderia: { cerrado, telarana }. */
export function barrioLetGo(scene, { pantalla = null, seed = 31, cartel: txt = 'PANADERÍA', cerrado: txtC = 'CERRADO', panX = -7.4 } = {}) {
  const b = base(scene, CIELO.dia, 0xcfeeff, 70, 190), g = b.group, vivos = b.vivos, r = rng(seed * 53 + 1);
  entorno(g, vivos, { seed, y: -0.2, colinasR: 95 });
  const L = luz(g, { R: 16 });
  const casas = [];
  const PASO = 7.2, ZC = [2.4, -15.6, 20.4];                          // calles (la principal es la 1.ª)
  const asf = (cx, cz, w, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), toy(ASFALTO)); m.position.set(cx, -0.14, cz); m.receiveShadow = true; g.add(m); return m; };
  const vereda = (cx, cz, w, d) => { const t = T.tiles(1).clone(); t.repeat.set(w / 1.1, d / 1.1); t.needsUpdate = true; const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), texMat(VEREDA, t)); m.position.set(cx, -0.1, cz); m.receiveShadow = true; g.add(m); };
  const XCRUCE = [-25.2, 25.2];
  for (const zc of ZC) {
    asf(0, zc + 1.15, 130, 4.4); for (let x = -64; x < 66; x += 2.6) P(g, 1.3, 0.02, 0.14, 0xfff3c4, x, -0.085, zc + 1.15, { shadow: false });
    vereda(0, zc - 2.3, 130, 2.2); vereda(0, zc + 4.6, 130, 2.2);
    P(g, 130, 0.2, 0.16, 0xf1ece2, 0, -0.1, zc - 1.12, { r: 0.04 }); P(g, 130, 0.2, 0.16, 0xf1ece2, 0, -0.1, zc + 3.42, { r: 0.04 });
  }
  for (const xc of XCRUCE) asf(xc, 2.4, 4.4, 50);
  const enCruce = x => XCRUCE.some(xc => Math.abs(x - xc) < 4.0);
  ZC.forEach((zc, fi) => {
    for (const lado of [-1, 1]) {                                    // -1: casas del lado de -z (miran a +z); 1: del lado de +z (miran a -z)
      const zf = lado < 0 ? zc - 3.4 : zc + 5.7, ry = lado < 0 ? 0 : PI, off = lado < 0 ? 0 : PASO / 2;
      for (let i = -6; i <= 6; i++) {
        const x = i * PASO + off;
        if (enCruce(x)) continue;
        if (fi === 0 && lado < 0 && (Math.abs(x) < 1 || Math.abs(x - panX) < 1)) continue;    // terreno de la carpa y panadería
        const lejos = Math.abs(x) > 26 || fi > 0;
        const c = casaLetGo(g, x + (r() - 0.5) * 0.3, zf, { seed: seed * 13 + fi * 50 + (lado + 1) * 20 + i, ry, pantalla, simple: lejos && Math.abs(x) > 16 });
        casas.push({ ...c, x, z: zf, fila: fi === 0 ? (lado < 0 ? 0 : 1) : 2 + fi });
        if (r() < 0.55) arbol(g, vivos, x + PASO / 2 + (r() - 0.5) * 0.4, zf + (lado < 0 ? 0.6 : -0.6), { h: 3.0 + r() * 1.2, r, tipo: r() < 0.4 ? 1 : 0 });
      }
    }
  });
  // farolas modernas (negras) en la vereda principal
  for (let x = -32; x <= 32; x += 7.2) { const k = new THREE.Group(); k.position.set(x + 3.6, 0, 0.95); g.add(k); P(k, 0.1, 3.4, 0.1, LG.marco, 0, 1.7, 0, { r: 0.02 }); P(k, 0.5, 0.08, 0.16, LG.marco, 0, 3.4, 0.2, { r: 0.02 }); P(k, 0.4, 0.03, 0.1, toy(0xfff4dc), 0, 3.35, 0.2, { shadow: false }); }
  // terreno de la carpa (x = 0): pasto, cerco bajo de madera, caminito de piedras
  { const t = T.grass().clone(); t.repeat.set(1.2, 1.2); t.needsUpdate = true; const m = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.2, 6.2), texMat(PASTO, t)); m.position.set(0, -0.09, -4.3); m.receiveShadow = true; g.add(m);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) P(g, 0.1, 0.45, 0.1, 0xb9783f, s * 3.2, 0.22, -1.4 - i * 0.7, { r: 0.02 });
    for (let k = 0; k < 3; k++) P(g, 0.6, 0.05, 0.4, PIEDRA, 0.2 * (k % 2 ? 1 : -1), 0.012, -1.5 - k * 0.6, { r: 0.02, shadow: false }); }
  // panadería (local de siempre, no es casa): fachada de ladrillo, persiana metálica baja, cartel y cartelito "CERRADO" con telaraña
  const pan = new THREE.Group(); pan.position.set(panX, 0, -1.4); g.add(pan);
  { const br = T.bricks(1).clone(); br.repeat.set(3.6, 2.2); br.needsUpdate = true;
    P(pan, 5.2, 3.6, 4.6, texMat(0xffd9a8, br), 0, 1.8, -2.3, { r: 0.03 }); P(pan, 5.5, 0.2, 4.9, 0xfff3df, 0, 3.7, -2.3, { r: 0.04 });
    const pr = new THREE.Group(); pr.position.set(-0.3, 1.25, 0.04); pan.add(pr);
    for (let i = 0; i < 12; i++) P(pr, 3.4, 0.17, 0.05, i % 2 ? 0xa3a8b3 : 0xb9bec8, 0, -1.1 + i * 0.19, 0, { r: 0.01, shadow: false });
    P(pan, 3.6, 0.22, 0.25, 0x7f8592, -0.3, 2.45, 0.08, { r: 0.03 });
    const ct = cartel(txt, { w: 3.9, h: 0.6, fondo: 0x7a3f1d, color: '#ffe9c2', borde: 0xffc145 }); ct.position.set(0, 3.05, 0.12); pan.add(ct);
    P(pan, 1.0, 2.0, 0.12, 0x6b4f3a, 1.95, 1.0, 0.03, { r: 0.02 }); }
  const cerrado = cartel(txtC, { w: 1.1, h: 0.36, fondo: 0xe63946, color: '#ffffff', borde: 0xffffff }); cerrado.position.set(-0.3, 1.45, 0.12); cerrado.rotation.z = -0.06; pan.add(cerrado);
  const telarana = new THREE.Group(); telarana.position.set(1.4, 2.25, 0.1); pan.add(telarana);
  { const mt = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }); const pts = [];
    for (let a = 0; a < 6; a++) { const ang = -PI / 2 + a * PI / 5 * 0.5 - 0.2; pts.push(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(ang) * 0.7, Math.sin(ang) * 0.7, 0)); }
    for (let k = 1; k <= 4; k++) for (let a = 0; a < 5; a++) { const a0 = -PI / 2 + a * PI / 10 - 0.2, a1 = a0 + PI / 10, R0 = k * 0.16; pts.push(new THREE.Vector3(Math.cos(a0) * R0, Math.sin(a0) * R0, 0), new THREE.Vector3(Math.cos(a1) * R0, Math.sin(a1) * R0, 0)); }
    telarana.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), mt)); telarana.rotation.z = PI * 0.62; }
  // plantas, autos estacionados, setos
  const auto = (x, z, col) => { const k = new THREE.Group(); k.position.set(x, -0.09, z); g.add(k); P(k, 2.3, 0.5, 1.1, col, 0, 0.42, 0, { r: 0.1 }); P(k, 1.3, 0.45, 1.0, col, -0.15, 0.88, 0, { r: 0.1 }); P(k, 1.2, 0.34, 1.02, toy(0x2a3644, { roughness: 0.2 }), -0.15, 0.9, 0, { r: 0.05, shadow: false });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.15, 16), toy(0x1e1f24)); w.rotation.x = PI / 2; w.position.set(sx * 0.75, 0.21, sz * 0.52); k.add(w); } };
  auto(11.0, 4.6, 0xeeeeee); auto(-18.5, 4.6, 0x2b2d33); auto(25.0, -13.0, 0xd9534f); auto(-4.5, -13.2, 0x3f7fd9); auto(15.0, 22.2, 0x2b2d33);
  for (let x = -40; x <= 40; x += 1.5) if (!enCruce(x)) P(g, 1.45, 0.55, 0.5, VERDES[Math.abs(Math.round(x)) % 4], x, 0.27, 8.6, { r: 0.18 });
  vivos.push(t => casas.forEach((c, i) => { const p = c.group.children.find(o => o.userData && o.userData.brillos); if (p) p.userData.brillos.forEach(([m, j]) => { m.position.x += 0.0; m.material.opacity = 0.35 + 0.25 * Math.sin(t * 2.4 + i + j); }); }));
  const anchors = { lote: V(0, 0, -4.2), frenteLote: V(0, 0, 0.1), panaderia: V(panX - 0.3, 0, 0.2), calle: V(0, 0, 2.4), foco: V(0, 0, 0) };
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar, casas, panaderia: { group: pan, cerrado, telarana } };
}

/** Sala Let Go (interior): ventanal gigante de piso a techo al fondo (pantalla de lluvia), chimenea colgante con fuego,
 *  sillón grande mullido, puf, mesa ratona con velas, alfombra, plantas, ducha cascada azul en un nicho (izquierda, con luces
 *  en el techo y agua que cae) y piscina en la sala (derecha). Piso y.0. Fondo (ventanal) en z = -3,5; la cámara del lado +z.
 *  anchors: sillon[] (lugares para sentarse: x, z del asiento, mira a -z), puf, sillonAlc, pileta, ducha, chimenea, ventanal. */
export function interiorLetGo(scene, { pantalla = null, seed = 5 } = {}) {
  const b = base(scene, 0x8fa39c, null), g = b.group, vivos = b.vivos, r = rng(seed * 17 + 3);
  const L = luz(g, { interior: true, dir: [3, 7, 6], R: 8, sol: 1.25, amb: 1.75 });
  const X0 = -6.2, X1 = 6.6, Z0 = -3.5, Z1 = 6.5, HC = 3.7;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), texMat(0xc08655, (() => { const t = T.planks(1).clone(); t.repeat.set(7, 6); t.needsUpdate = true; return t; })())); fl.rotation.x = -PI / 2; fl.position.set((X0 + X1) / 2, 0, (Z0 + Z1) / 2); fl.receiveShadow = true; g.add(fl);
  const wl = (w, h, x, y, z, ry, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toy(c)); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m; };
  wl(Z1 - Z0, HC, X0, HC / 2, (Z0 + Z1) / 2, PI / 2, LG.negro2); wl(Z1 - Z0, HC, X1, HC / 2, (Z0 + Z1) / 2, -PI / 2, LG.negro2);
  const cl = wl(X1 - X0, Z1 - Z0, (X0 + X1) / 2, HC, (Z0 + Z1) / 2, 0, 0x8a5a33); cl.rotation.x = PI / 2;
  for (let i = 0; i < 26; i++) P(g, 0.08, 0.06, Z1 - Z0, LG.madera, X0 + 0.3 + i * (X1 - X0 - 0.6) / 25, HC - 0.04, (Z0 + Z1) / 2, { shadow: false });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const d = cylM(g, 0.09, 0.09, 0.02, glow(0xfff1d6, 2.0), -3 + i * 3, HC - 0.08, -1.5 + j * 2.6, 16); d.castShadow = false; }
  // ventanal gigante (pared del fondo): pantalla + parantes negros; muros a los costados con listones
  const VW = 7.4, VH = 3.3, VX = 0.4;
  const v = new THREE.Mesh(new THREE.PlaneGeometry(VW, VH), pantalla || toy(0x9fdcff)); v.position.set(VX, 0.12 + VH / 2, Z0 + 0.01); g.add(v);
  P(g, VW + 0.14, 0.12, 0.14, LG.marco, VX, 0.1, Z0 + 0.05); P(g, VW + 0.14, 0.12, 0.14, LG.marco, VX, VH + 0.16, Z0 + 0.05);
  for (let i = 0; i <= 4; i++) P(g, 0.08, VH, 0.12, LG.marco, VX - VW / 2 + i * VW / 4, 0.12 + VH / 2, Z0 + 0.05, { shadow: false });
  wl(X1 - X0, HC, (X0 + X1) / 2, HC / 2, Z0 - 0.02, 0, LG.negro);
  listones(g, VX - VW / 2 - X0 - 0.2, HC - 0.3, (X0 + VX - VW / 2) / 2, HC / 2, Z0 + 0.03);
  listones(g, X1 - (VX + VW / 2) - 0.2, HC - 0.3, (X1 + VX + VW / 2) / 2, HC / 2, Z0 + 0.03);
  // alfombra, sillón grande (mira al ventanal), puf, mesa ratona con velas
  const alf = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.2), toy(0xe9dfcf)); alf.rotation.x = -PI / 2; alf.position.set(-0.4, 0.012, -0.6); alf.receiveShadow = true; g.add(alf);
  const SOF = { x: -0.4, z: 0.75 };
  const sofa = new THREE.Group(); sofa.position.set(SOF.x, 0, SOF.z); sofa.rotation.y = PI; g.add(sofa);
  const TELA = 0xd9d0c2, TELA2 = 0xb9ae9c;
  P(sofa, 3.6, 0.36, 1.15, TELA2, 0, 0.18, 0, { r: 0.06 });
  for (let i = 0; i < 3; i++) P(sofa, 1.16, 0.26, 1.0, TELA, -1.2 + i * 1.2, 0.48, 0.06, { r: 0.12 });
  P(sofa, 3.6, 0.72, 0.36, TELA2, 0, 0.62, -0.42, { r: 0.12 });
  for (let i = 0; i < 3; i++) P(sofa, 1.1, 0.6, 0.26, TELA, -1.2 + i * 1.2, 0.86, -0.22, { r: 0.13, rx: -0.15 });
  for (const s of [-1, 1]) P(sofa, 0.36, 0.6, 1.15, TELA2, s * 1.98, 0.42, 0, { r: 0.14 });
  [[-1.5, 0x8fa39c], [1.45, 0xc28a52], [0.2, 0xeeece6]].forEach(([x, c]) => P(sofa, 0.5, 0.42, 0.16, c, x, 0.82, -0.08, { r: 0.12, rz: 0.15 }));
  P(sofa, 1.6, 0.06, 1.3, 0xf3efe6, 1.1, 0.64, 0.2, { r: 0.03, rz: 0.04, ry: 0.15 });                                        // manta
  const mesa = new THREE.Group(); mesa.position.set(-0.4, 0, -0.85); g.add(mesa);
  P(mesa, 1.5, 0.12, 0.8, LG.madera, 0, 0.36, 0, { r: 0.04 }); P(mesa, 1.3, 0.3, 0.6, LG.negro2, 0, 0.15, 0, { r: 0.03 });
  const velas = []; for (let i = 0; i < 3; i++) { P(mesa, 0.1, 0.14 + i * 0.05, 0.1, 0xfff3df, -0.4 + i * 0.18, 0.49 + i * 0.025, 0.1, { r: 0.02 }); const fl2 = P(mesa, 0.035, 0.07, 0.035, glow(0xffb84a, 2.6), -0.4 + i * 0.18, 0.6 + i * 0.05, 0.1, { r: 0.015, shadow: false }); velas.push(fl2); }
  P(mesa, 0.36, 0.06, 0.26, 0x6a4c93, 0.4, 0.45, -0.05, { r: 0.01, ry: 0.3 }); P(mesa, 0.3, 0.06, 0.24, 0xe0605a, 0.42, 0.51, -0.06, { r: 0.01, ry: 0.1 });
  vivos.push(t => velas.forEach((m, i) => { m.scale.y = 1 + 0.25 * Math.sin(t * 13 + i * 2); m.material.emissiveIntensity = 2.2 + 0.6 * Math.sin(t * 17 + i); }));
  const PUF = { x: 1.9, z: -0.3 }; cylM(g, 0.42, 0.46, 0.42, toy(0x8fa39c), PUF.x, 0.21, PUF.z, 22);
  const SAL = { x: -2.75, z: -0.4 };                                          // sillón individual (de costado, mira a +x)
  const si = new THREE.Group(); si.position.set(SAL.x, 0, SAL.z); si.rotation.y = PI / 2 + 0.35; g.add(si);
  P(si, 1.05, 0.36, 1.0, TELA2, 0, 0.18, 0, { r: 0.06 }); P(si, 0.9, 0.26, 0.86, TELA, 0, 0.48, 0.05, { r: 0.12 }); P(si, 1.05, 0.7, 0.3, TELA2, 0, 0.62, -0.38, { r: 0.12 });
  for (const s of [-1, 1]) P(si, 0.24, 0.56, 1.0, TELA2, s * 0.52, 0.42, 0, { r: 0.1 });
  // chimenea colgante negra con fuego (a la derecha del ventanal) + base de piedra
  const CH = { x: 2.9, z: -1.9 };
  const ch = new THREE.Group(); ch.position.set(CH.x, 0, CH.z); g.add(ch);
  cylM(ch, 0.95, 0.95, 0.12, toy(0x6f6a64), 0, 0.06, 0, 28);
  cylM(ch, 0.12, 0.12, HC - 2.0, toy(LG.marco), 0, 2.0 + (HC - 2.0) / 2, 0, 14);
  const cono = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.62, 0.7, 24, 1, true), toy(LG.marco, { side: THREE.DoubleSide })); cono.position.y = 1.7; ch.add(cono);
  const bol = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 12, 0, PI * 2, PI / 2, PI / 2), toy(LG.marco, { side: THREE.DoubleSide })); bol.position.y = 1.36; ch.add(bol);
  const boca = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), new THREE.MeshBasicMaterial({ color: 0x2a0f05 })); boca.position.set(0, 1.18, 0.5); boca.rotation.x = -0.25; ch.add(boca);
  const llamas = []; for (let i = 0; i < 7; i++) { const c = [0xffd23a, 0xff8a1f, 0xff5a1f][i % 3]; const m = rbox(0.12, 0.3, 0.12, glow(c, 2.4), { x: (i - 3) * 0.08, y: 1.08, z: 0.26, r: 0.04, shadow: false }); ch.add(m); llamas.push([m, i]); }
  for (let i = 0; i < 3; i++) P(ch, 0.5, 0.09, 0.12, 0x5a3a22, (i - 1) * 0.12, 0.98, 0.25, { r: 0.03, ry: i * 0.6 });
  const halo = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), new THREE.MeshBasicMaterial({ color: 0xff9a3a, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.set(0, 1.2, 0.6); ch.add(halo);
  vivos.push(t => { llamas.forEach(([m, i]) => { const k = 0.7 + 0.5 * Math.abs(Math.sin(t * 9 + i * 1.7)); m.scale.set(1, k, 1); m.position.y = 1.03 + 0.15 * k * 0.5; m.rotation.y = t * 2 + i; }); halo.material.opacity = 0.14 + 0.06 * Math.sin(t * 11); });
  // plantas grandes (macetas negras, hojas de bloques) y colgantes
  const planta = (x, z, s = 1) => { const k = new THREE.Group(); k.position.set(x, 0, z); k.scale.setScalar(s); g.add(k); cylM(k, 0.3, 0.24, 0.55, toy(LG.negro2), 0, 0.27, 0, 16);
    for (let i = 0; i < 7; i++) { const a = i * 2.4 + r(), hh = 0.7 + r() * 0.7; P(k, 0.05, hh, 0.05, 0x3f7a3a, Math.cos(a) * 0.08, 0.55 + hh / 2, Math.sin(a) * 0.08, { rz: Math.cos(a) * 0.35, rx: Math.sin(a) * 0.35, shadow: false });
      P(k, 0.42, 0.06, 0.3, VERDES[i % 4], Math.cos(a) * (0.12 + hh * 0.35), 0.55 + hh, Math.sin(a) * (0.12 + hh * 0.35), { r: 0.02, ry: -a, rz: 0.4 }); } return k; };
  planta(-4.9, -2.7, 1.25); planta(5.6, -2.9, 1.1); planta(-1.8, -2.9, 0.8); planta(5.9, 2.3, 1.2);
  for (const [x, z] of [[-3.6, -1.6], [4.6, -0.5]]) { const k = new THREE.Group(); k.position.set(x, HC, z); g.add(k); P(k, 0.01, 0.6, 0.01, 0x2a2a33, 0, -0.3, 0, { shadow: false }); cylM(k, 0.2, 0.16, 0.25, toy(LG.blanco), 0, -0.7, 0, 14);
    for (let i = 0; i < 6; i++) P(k, 0.08, 0.5 + 0.4 * r(), 0.08, VERDES[i % 4], Math.cos(i) * 0.16, -1.0 - 0.2 * r(), Math.sin(i) * 0.16, { r: 0.03, shadow: false }); }
  // DUCHA CASCADA AZUL (nicho a la izquierda, frente a la cámara): azulejos azul noche, luces redondas, agua que cae
  const DU = { x: -4.7, z: 2.2 };
  const du = new THREE.Group(); du.position.set(DU.x, 0, DU.z); g.add(du);
  const azul = canvasTex(256, (c, s) => { c.fillStyle = '#0d1f6e'; c.fillRect(0, 0, s, s); c.strokeStyle = 'rgba(80,140,255,.35)'; c.lineWidth = 4; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * s / 4, 0); c.lineTo(i * s / 4, s); c.stroke(); c.beginPath(); c.moveTo(0, i * s / 4); c.lineTo(s, i * s / 4); c.stroke(); } });
  const aT = azul.clone(); aT.repeat.set(4, 6); aT.needsUpdate = true; const mAz = texMat(0x2a4cff, aT, { emissive: 0x0b2aa8, emissiveIntensity: 0.55 });
  P(du, 0.1, HC, 2.2, mAz, -1.0, HC / 2, 0); P(du, 2.0, HC, 0.1, mAz, 0, HC / 2, -1.1); P(du, 0.1, HC, 2.2, mAz, 1.0, HC / 2, 0);
  P(du, 2.0, 0.06, 2.2, toy(0x10205a, { emissive: 0x0a1f7a, emissiveIntensity: 0.4 }), 0, 0.03, 0);
  P(du, 1.6, 0.06, 1.6, toy(0x1b2b4f), 0, HC - 0.4, 0);
  const leds = []; for (let i = 0; i < 4; i++) { const d = cylM(du, 0.14, 0.14, 0.03, glow(0x7fb8ff, 2.6), -0.4 + (i % 2) * 0.8, HC - 0.44, -0.4 + Math.floor(i / 2) * 0.8, 16); d.castShadow = false; leds.push(d); }
  const aguaC = document.createElement('canvas'); aguaC.width = 128; aguaC.height = 512; const ax = aguaC.getContext('2d');
  const aguaT = new THREE.CanvasTexture(aguaC); aguaT.wrapS = aguaT.wrapT = THREE.RepeatWrapping;
  { ax.clearRect(0, 0, 128, 512); const q = rng(77); for (let i = 0; i < 60; i++) { const xx = q() * 128, L2 = 30 + q() * 90, y = q() * 512; ax.strokeStyle = `rgba(190,225,255,${0.4 + q() * 0.5})`; ax.lineWidth = 1.5 + q() * 2; ax.beginPath(); ax.moveTo(xx, y); ax.lineTo(xx, y + L2); ax.stroke(); } aguaT.needsUpdate = true; }
  const chorros = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, HC - 0.5), new THREE.MeshBasicMaterial({ map: aguaT.clone(), color: 0x9fd0ff, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    m.material.map.needsUpdate = true; m.position.set(-0.4 + (i % 2) * 0.8, (HC - 0.5) / 2, -0.4 + Math.floor(i / 2) * 0.8); du.add(m); chorros.push([m, i]); }
  const salp = cylM(du, 0.9, 0.9, 0.01, new THREE.MeshBasicMaterial({ color: 0x6fa8ff, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0.07, 0, 24); salp.castShadow = false;
  vivos.push(t => { chorros.forEach(([m, i]) => { m.material.map.offset.y = (t * 1.6 + i * 0.27) % 1; m.rotation.y = i * 0.8 + 0.3 * Math.sin(t * 0.5); }); leds.forEach((d, i) => { d.material.emissiveIntensity = 2.3 + 0.4 * Math.sin(t * 3 + i); }); });
  // PISCINA EN LA SALA (derecha, más cerca de la cámara)
  const PI0 = { x: 4.1, z: 2.4 };
  const pil = piscina(g, PI0.x, PI0.z, 3.2, 3.0, { y: 0.0 });
  vivos.push(t => { pil.userData.agua.material.emissiveIntensity = 0.5 + 0.08 * Math.sin(t * 2.1); (pil.userData.brillos || []).forEach(([m, i]) => { m.position.x = (i - 1.5) * 0.64 + 0.15 * Math.sin(t * 1.3 + i); m.material.opacity = 0.4 + 0.25 * Math.sin(t * 2.6 + i); }); });
  // lámparas de pie y cuadro abstracto
  for (const [x, z] of [[-2.2, 1.6], [1.6, 1.9]]) { P(g, 0.05, 1.6, 0.05, LG.marco, x, 0.8, z); const pt = cylM(g, 0.22, 0.3, 0.32, toy(0xfff3df, { emissive: 0xffd9a0, emissiveIntensity: 0.9 }), x, 1.7, z, 18); pt.castShadow = false; }
  const anchors = { sillon: [V(SOF.x - 1.2, 0.48, SOF.z - 0.06), V(SOF.x, 0.48, SOF.z - 0.06), V(SOF.x + 1.2, 0.48, SOF.z - 0.06)], puf: V(PUF.x, 0.42, PUF.z), sillonAlc: V(SAL.x, 0.48, SAL.z), salYaw: PI / 2 + 0.35 - PI,
    pileta: V(PI0.x, 0, PI0.z), ducha: V(DU.x, 0, DU.z), chimenea: V(CH.x, 1.2, CH.z), ventanal: V(VX, 0.12 + VH / 2, Z0), mesa: V(-0.4, 0.42, -0.85), foco: V(0, 0, 0) };
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar };
}

/** Adentro de la carpa naranja: lona de los dos lados en ángulo (luz naranja que la atraviesa), bolsa de dormir con una piedra que
 *  hace bulto, almohada, linterna, la gotera (gota que cae del techo en update; gotera.userData.t0 = arranque de cada gota).
 *  La cámara mira a -z (fondo de la carpa); el piso y=0. anchors: bolsa (centro, a la altura de la cabeza), gotera (punto de caída). */
export function interiorCarpa(scene) {
  const b = base(scene, 0xffa64a, null), g = b.group, vivos = b.vivos;
  const L = luz(g, { interior: true, dir: [1, 6, 4], R: 4, sol: 1.0, amb: 2.1 });
  L.hemi.color.set(0xffd3a0);
  const mL = toy(0xff9a3a, { emissive: 0xff7a1a, emissiveIntensity: 0.45, side: THREE.DoubleSide });
  const ANG = Math.atan2(1.75, 1.3), LAD = Math.hypot(1.3, 1.75);
  for (const s of [-1, 1]) { const geo = new THREE.PlaneGeometry(LAD, 4.8); geo.rotateX(-PI / 2); geo.rotateZ(-s * ANG); geo.translate(s * 0.65, 0.875, -0.2); const p = new THREE.Mesh(geo, mL); p.receiveShadow = true; g.add(p);
    for (let i = 0; i < 3; i++) { const cs = rbox(LAD * 0.98, 0.012, 0.03, 0xd96f12, { shadow: false }); cs.position.set(s * 0.64, 0.87, -2.0 + i * 1.6); cs.rotation.z = -s * ANG; g.add(cs); } }
  const fondo = new THREE.Mesh(new THREE.ShapeGeometry((() => { const q = new THREE.Shape(); q.moveTo(-1.3, 0); q.lineTo(1.3, 0); q.lineTo(0, 1.75); q.closePath(); return q; })()), toy(0xff8a1f, { emissive: 0xff6a10, emissiveIntensity: 0.35 })); fondo.position.z = -2.4; g.add(fondo);
  P(g, 0.05, 1.8, 0.05, 0x8a5a33, 0, 0.9, -2.35);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 4.6), toy(0x5a7a3a)); piso.rotation.x = -PI / 2; piso.position.set(0, 0, -0.4); piso.receiveShadow = true; g.add(piso);
  // bolsa de dormir (azul) con una piedra debajo (bulto), almohada, linterna
  const bolsa = new THREE.Group(); bolsa.position.set(0, 0, -0.6); g.add(bolsa);
  P(bolsa, 0.75, 0.16, 2.0, 0x2f5fb8, 0, 0.08, 0, { r: 0.07 }); P(bolsa, 0.7, 0.04, 1.2, 0x3a72d0, 0.02, 0.17, 0.35, { r: 0.02 });
  P(bolsa, 0.5, 0.14, 0.32, 0xfff3df, 0, 0.2, -0.82, { r: 0.07 });
  const piedra = new THREE.Group(); piedra.position.set(0.12, 0.0, 0.25); bolsa.add(piedra); P(piedra, 0.26, 0.2, 0.22, 0x8f8c86, 0, 0.1, 0, { r: 0.06, ry: 0.4 });
  const linterna = new THREE.Group(); linterna.position.set(-0.6, 0, -1.5); g.add(linterna); P(linterna, 0.1, 0.24, 0.1, 0xe63946, 0, 0.12, 0, { r: 0.03 }); P(linterna, 0.12, 0.04, 0.12, glow(0xfff4c0, 2.0), 0, 0.26, 0, { r: 0.02, shadow: false });
  P(g, 0.4, 0.3, 0.3, 0xffd23a, 0.75, 0.15, -1.9, { r: 0.04 });                                                   // mochila naranja/amarilla de Lola
  const gota = rbox(0.035, 0.05, 0.035, toy(0x9fdcff, { emissive: 0x6fbfff, emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }), { r: 0.015, shadow: false }); g.add(gota);
  const GOT = V(0.02, 1.52, -0.75); const gotera = new THREE.Group(); gotera.userData.t0 = [];
  P(g, 0.12, 0.03, 0.12, 0x6a3a10, GOT.x, GOT.y + 0.02, GOT.z, { shadow: false });                                  // mancha de humedad
  vivos.push(t => { const ts = gotera.userData.t0, caer = gotera.userData.caer ?? 0.6; let vis = false;
    for (const t0 of ts) { const u = t - t0; if (u >= -0.4 && u < 0) { gota.position.set(GOT.x, GOT.y - 0.02 - 0.03 * (1 + u / 0.4), GOT.z); gota.scale.set(1, 0.8 + 0.6 * (1 + u / 0.4), 1); vis = true; }
      else if (u >= 0 && u < caer) { const y = GOT.y - 0.05 - 4.9 * u * u; gota.position.set(GOT.x, Math.max(gotera.userData.piso ?? 0.2, y), GOT.z); gota.scale.set(1, 1.4, 1); vis = y > (gotera.userData.piso ?? 0.2); } }
    gota.visible = vis; });
  const anchors = { bolsa: V(0, 0.22, -0.6), cabeza: V(0, 0.25, -1.2), gotera: GOT, piedra: V(0.12, 0.2, -0.35), foco: V(0, 0, -0.6) };
  return { group: g, anchors, lights: L, update: b.update, follow: L.follow, activar: b.activar, gotera, gota, piedra, bolsa };
}
