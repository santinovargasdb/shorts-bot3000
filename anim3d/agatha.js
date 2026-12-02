// Episodio (misterios): los once días en que desapareció Agatha Christie (diciembre de 1926).
// Decorados lado a lado en x:
//   0 ESTUDIO (máquina de escribir, de noche)   40 CASA de Sunningdale (noche, sale en el auto)
//   80 NEWLANDS CORNER (niebla, el auto en la pendiente; el lago en 90; la búsqueda)
//   120 SALÓN de la médium (diarios, Conan Doyle, el guante)   160 HOTEL de Harrogate (calendario, registro, médicos)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, draw, surface, picture, painting, windowPic } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('agatha', { sky: [[0, '#0b0f2e'], [0.45, '#232a5c'], [0.8, '#4c4274'], [1, '#86607e']], light: { ambient: 1.55, sun: 1.45 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xe4dcff);
const SX = 0, HX = 40, NX = 80, LKX = 90, PX = 120, HT = 160;

// ---------------- tiempos ----------------
const T = {
  agatha: at('agatha'), reina: at('reina'), desap: at('desaparece'), once: at('once'), nunca: at('nunca'), porque: at('que', c[0] + 6),
  noche: at('noche', c[1]), sale: at('sale', c[1]), casa: at('casa', c[1]), auto: at('auto', c[1]), vuelve: at('vuelve', c[1]),
  manana: at('manana', c[2]), abandonado: at('abandonado', c[2]), pendiente: at('pendiente', c[2]), luces: at('luces', c[2]), ropa: at('ropa', c[2]),
  lago: at('lago', c[3]), silent: at('silent', c[3]), dragan: at('dragan', c[3]), pero: at('pero', c[3]), nada: at('nada', c[3]),
  policias: at('policias', c[4]), miles: at('miles', c[4]), perros: at('perros', c[4]), aviones: at('aviones', c[4]),
  diarios: at('diarios', c[5]), cosa: at('cosa', c[5]), arthur: at('arthur', c[5]), sherlock: at('sherlock', c[5]), lleva: at('lleva', c[5]), guante: at('guante', c[5]), medium: at('medium', c[5]),
  encuentran: at('encuentran', c[6]), hotel: at('hotel', c[6]), harrogate: at('harrogate', c[6]), tresc: at('trescientos', c[6]),
  registrada: at('registrada', c[7]), nombre: at('nombre', c[7]), apellido: at('apellido', c[7]), amante: at('amante', c[7]), marido: at('marido', c[7]),
  medicos: at('medicos', c[8]), memoria: at('memoria', c[8]), otros: at('otros', c[8]), planeo: at('planeo', c[8]),
  hablo: at('hablo', c[9]), autobio: at('autobiografia', c[9]), menciona: at('menciona', c[9]),
  reina10: at('reina', c[10]), propio: at('propio', c[10]), tumba: at('tumba', c[10]),
};

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function texRep(kind, opts, rx, ry) { const t = new THREE.CanvasTexture(draw[kind](opts)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const softTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) {
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
}
const flames = [];
function flame(parent, s = 1, { light = 0, glow = 1 } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const gl = glowMesh(0xffa050, 1.5 * s * glow, 0.55); gl.position.set(0, 0.08 * s, 0.03); g.add(gl);
  const fo = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.075 * s, 0.26 * s, 10), basic(0xff7a22)), 0.012 * s); fo.position.y = 0.13 * s; g.add(fo);
  const fi = new THREE.Mesh(new THREE.ConeGeometry(0.042 * s, 0.16 * s, 10), basic(0xffe48a)); fi.position.set(0, 0.1 * s, 0.035 * s); g.add(fi);
  let pl = null; if (light) { pl = new THREE.PointLight(0xffb060, light, 6, 1.3); pl.position.set(0, 0.25, 0.5); g.add(pl); }
  const f = { g, gl, fo, fi, pl, base: light, k: flames.length * 1.37, s }; flames.push(f); return f;
}
function candle(parent, x, y, z, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const w = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.18, 12), flat(0xf3ead2)), 0.01); w.position.y = 0.09; g.add(w);
  const dish = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.015, 16), flat(0xc9a24a)), 0.01); g.add(dish);
  const f = flame(g, 0.45, { glow: 1.8, ...opts }); f.g.position.y = 0.18; return g;
}
function moon(x, y, z, r) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const gl = glowMesh(0xaab6ff, r * 7, 0.5); gl.position.z = -0.05; g.add(gl);
  g.add(new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: 0xf6efcf, fog: false })));
  for (const [dx, dy, rr] of [[-0.3, 0.2, 0.18], [0.25, -0.15, 0.24], [0.1, 0.38, 0.1]]) { const cr = new THREE.Mesh(new THREE.CircleGeometry(r * rr, 20), new THREE.MeshBasicMaterial({ color: 0xddd3ad, fog: false })); cr.position.set(dx * r, dy * r, 0.01); g.add(cr); }
  return g;
}
const stars = [];
function starField(cx, list, z) { for (const [x, y, s] of list) { const st = k.glyph('✦', '#fff6d0', 0.3 * s); st.position.set(cx + x, y, z); st.visible = true; st.material.depthTest = true; st.renderOrder = 0; st.userData.tw = x * 3 + y; stars.push(st); } }
/** Hoja plana con dibujo de canvas: no recibe luz, así siempre se lee. */
function paper(w, h, paint, px = 512, side = THREE.FrontSide) { const t = canvasTex(px, Math.round(px * h / w), paint); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, side, fog: false })); }
const HAND = 'italic 700 %spx Georgia, "Times New Roman", serif';
const hand = s => HAND.replace('%s', s);
const SERIF = (w, s) => `${w} ${s}px Georgia, "Times New Roman", serif`;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), hv = V(0, 0, 0), Yup = V(0, 1, 0);
/** Ubica un cilindro de alto 1 entre dos puntos (correa, pértiga). */
function placeLine(m, a, b) { tmp.copy(b).sub(a); const d = tmp.length() || 1e-4; m.position.copy(a).addScaledVector(tmp, 0.5); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(Yup, tmp.multiplyScalar(1 / d)); }
function lineMesh(r = 0.008, color = 0x1e1428) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6), basic(color)); scene.add(m); return m; }
/** Niebla: manchas suaves que se arrastran a ras del piso. */
const fogs = [];
function fogBank(cx, n, { y0 = 0.3, y1 = 1.6, z0 = -6, z1 = 1.2, span = 18, op = 0.28, color = 0xc6cbe4, size = [3.5, 1.6], seed = 1 } = {}) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size[0] * (0.7 + r() * 0.6), size[1] * (0.7 + r() * 0.6)), new THREE.MeshBasicMaterial({ map: softTex, color, transparent: true, opacity: op * (0.6 + r() * 0.5), depthWrite: false, fog: false }));
    m.userData = { cx, x0: r() * span, span, sp: 0.15 + r() * 0.25, y: lerp(y0, y1, r()), z: lerp(z0, z1, r()), k: r() * 6 }; scene.add(m); fogs.push(m); }
}

// partículas
const puffA = k.puffs(6), puffB = k.puffs(5), puffC = k.puffs(5), puffD = k.puffs(5);
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.42));
const bang = k.glyph('!', '#ffd23a', 0.55), xMark = k.glyph('✗', '#ff4a4a', 0.5), heart = k.glyph('♥', '#ff5a7a', 0.34);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.26));
const zzz = Array.from({ length: 3 }, () => k.glyph('?', '#cfe8ff', 0.22));

// =====================================================================================
// PERSONAJES
// =====================================================================================
const COAT = 0x6f8f7a, CLOCHE = 0x7a3a5e;
const agatha = makeToon({ shirt: COAT, skin: 0xf8dcc4, hair: 0x7a4a2e, detail: [] }); scene.add(agatha.root);
{ const body = agatha.root.children[0];
  const coat = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.31, 0.64, 26), flat(COAT)), 0.022); coat.position.y = 0.79; body.add(coat);
  const fur = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.055, 10, 24), flat(0xd2b48a)), 0.012); fur.rotation.x = PI / 2; fur.position.y = 1.1; body.add(fur);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.022, 6, 28), flat(0x3e5a4c)); belt.rotation.x = PI / 2; belt.position.y = 0.73; belt.scale.set(1, 1, 1); body.add(belt);
  for (const [y, r] of [[0.95, 0.25], [0.83, 0.267], [0.62, 0.297]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), basic(0xf3e6c8)); b.position.set(0.06, y, r); body.add(b); }
  // pelo corto "bob" a los costados y atrás
  const hm = flat(0x7a4a2e);
  for (const s of [-1, 1]) { const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), hm), 0.014); h.scale.set(0.75, 1.25, 1.05); h.position.set(s * 0.255, -0.06, -0.06); agatha.head.add(h); }
  { const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), hm), 0.016); h.scale.set(1.15, 0.85, 0.7); h.position.set(0, -0.05, -0.15); agatha.head.add(h); }
  // sombrero cloche: casquete hondo, cinta y una flor al costado
  const cl = new THREE.Group(); cl.position.y = 0.045; cl.rotation.x = -0.16; agatha.head.add(cl);
  cl.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.33, 30, 16, 0, 2 * PI, 0, 1.22), flat(CLOCHE)), 0.022));
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.325 * Math.sin(1.12) + 0.008, 0.026, 8, 32), flat(0xe9d6b0)); band.rotation.x = PI / 2; band.position.y = 0.33 * Math.cos(1.12); cl.add(band);
  const brim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.33 * Math.sin(1.22) + 0.012, 0.03, 8, 32), flat(CLOCHE)), 0.01); brim.rotation.x = PI / 2; brim.position.y = 0.33 * Math.cos(1.22); brim.scale.set(1, 1, 0.8); cl.add(brim);
  const flower = new THREE.Group(); flower.position.set(0.27, 0.16, 0.12); cl.add(flower);
  for (let i = 0; i < 5; i++) { const p = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0xe8b8c8)), 0.006); const a = i * 2 * PI / 5; p.position.set(0.02, 0.04 * Math.sin(a), 0.04 * Math.cos(a)); flower.add(p); }
  { const ctr = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), flat(0xffd23a)); ctr.position.x = 0.04; flower.add(ctr); }
  // collar de perlas
  for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.225, p = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), basic(0xfaf4e8)); p.position.set(0.12 * Math.sin(a), 1.155 - 0.03 * Math.cos(a * 1.2), 0.12 * Math.cos(a) + 0.07); body.add(p); }
}

function bobbyHelmet(t) {
  const g = new THREE.Group(); g.position.y = 0.19; t.head.add(g); const m = flat(0x1b2034);
  const crown = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.27, 0.22, 24), m), 0.018); crown.position.y = 0.1; g.add(crown);
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 22, 12, 0, 2 * PI, 0, PI / 2), m), 0.018); dome.scale.y = 0.9; dome.position.y = 0.2; g.add(dome);
  const knob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flat(0xc9ccd8)), 0.008); knob.position.y = 0.41; g.add(knob);
  const brim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 26), m), 0.008); brim.rotation.x = PI / 2; brim.position.y = -0.01; g.add(brim);
  const badge = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.05, 8), flat(0xc9ccd8)), 0.008); badge.position.set(0, 0.13, 0.255); badge.rotation.x = -0.18; g.add(badge);
  return g;
}
const cop1 = makeToon({ shirt: 0x1f2a4a, hair: 0x2b2118, mustache: true, detail: ['buttons', 'belt'] }); scene.add(cop1.root); bobbyHelmet(cop1);
const cop2 = makeToon({ shirt: 0x1f2a4a, hair: 0x6b4a2a, detail: ['buttons', 'belt'] }); scene.add(cop2.root); bobbyHelmet(cop2);
const doyle = makeToon({ shirt: 0x7a6040, hair: 0x6a5446, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 }); scene.add(doyle.root);
const medium = makeToon({ shirt: 0x2e2648, hair: 0x18141c, detail: ['collar', 'tie'], trim: 0xf4f1e8 }); scene.add(medium.root);
const doctor = makeToon({ shirt: 0x4a4e66, hair: 0xd8d8e0, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(doctor.root);
{ const st = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.014, 6, 24, PI * 1.3), basic(0x23262d)); st.rotation.set(PI / 2 + 0.25, 0, -PI * 0.15); st.position.set(0, 1.06, 0.04); doctor.root.children[0].add(st);
  const disc = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.015, 12), flat(0xc9ccd8)), 0.006); disc.rotation.x = PI / 2; disc.position.set(0.1, 0.86, 0.2); doctor.root.children[0].add(disc);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.2, 6), basic(0x23262d)); cord.position.set(0.11, 0.96, 0.19); doctor.root.children[0].add(cord); }
const docBag = new THREE.Group(); scene.add(docBag);
{ block(docBag, 0x3a2418, -0.14, 0.14, -0.2, -0.02, 0.06, -0.06, 0.01); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12, PI), basic(0x1e1428)); docBag.add(hd); }
const clerk = makeToon({ shirt: 0x7a2a32, hair: 0x2b2118, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 }); scene.add(clerk.root);
const banjoMan = makeToon({ shirt: 0x2b2f3a, hair: 0x6b4a2a, detail: ['collar', 'tie'], trim: 0xf4f1e8 }); scene.add(banjoMan.root);
const banjo = new THREE.Group(); scene.add(banjo);
{ const drum = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 22), flat(0xd9a441)), 0.012); drum.rotation.x = PI / 2; banjo.add(drum);
  const skin = new THREE.Mesh(new THREE.CircleGeometry(0.12, 22), basic(0xf4ecd8)); skin.position.z = 0.027; banjo.add(skin);
  const neck = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.025), flat(0x6a3a1e)), 0.008); neck.position.y = 0.36; banjo.add(neck);
  const headp = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.03), flat(0x6a3a1e)), 0.008); headp.position.y = 0.64; banjo.add(headp); }

// =====================================================================================
// EL AUTO: Morris Cowley "bullnose" descapotable (mira hacia +x)
// =====================================================================================
const CARC = 0x8a2a35;
function makeCar() {
  const g = new THREE.Group(); scene.add(g); const body = flat(CARC), dark = flat(0x23262d), brass = flat(0xe0b04a), chrome = flat(0xc9ccd8);
  block(g, dark, -1.55, 1.45, 0.3, 0.4, 0.42, -0.42, 0.012);                               // chasis
  block(g, body, -1.45, 0.32, 0.4, 0.95, 0.56, -0.56, 0.02);                                // carrocería abierta
  block(g, flat(0x5a1a24), -1.38, 0.25, 0.72, 0.96, 0.48, -0.48, 0.01);                     // hueco (interior)
  block(g, body, -1.5, -1.3, 0.45, 1.0, 0.56, -0.56, 0.02);                                 // cola
  // asientos de cuero
  const leather = flat(0x5a3420);
  block(g, leather, -0.35, -0.08, 0.6, 0.72, 0.46, -0.46, 0.012); block(g, leather, -0.42, -0.33, 0.7, 1.12, 0.46, -0.46, 0.012);
  block(g, leather, -1.28, -0.95, 0.6, 0.72, 0.46, -0.46, 0.012); block(g, leather, -1.36, -1.26, 0.7, 1.12, 0.46, -0.46, 0.012);
  // capota plegada atrás
  const hood = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 1.0, 6, 14), flat(0xb8a27a)), 0.014); hood.rotation.x = PI / 2; hood.position.set(-1.42, 1.12, 0); g.add(hood);
  for (const z of [-0.3, 0, 0.3]) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.012, 6, 16), INK); s.position.set(-1.42, 1.12, z); s.rotation.y = PI / 2; g.add(s); }
  // capó (dos tapas: la de +z se abre)
  block(g, body, 0.32, 1.18, 0.42, 0.86, 0.38, -0.38, 0.018);
  const bonnet = new THREE.Group(); bonnet.position.set(0.75, 0.88, 0); g.add(bonnet);
  block(bonnet, body, -0.43, 0.43, -0.02, 0.03, 0.4, 0.0, 0.012); block(bonnet, body, -0.43, 0.43, -0.46, 0.0, 0.42, 0.38, 0.012);
  for (let i = 0; i < 6; i++) block(bonnet, dark, -0.3 + i * 0.1, -0.27 + i * 0.1, -0.36, -0.12, 0.43, 0.425, 0.004);
  const engine = new THREE.Group(); engine.position.set(0.75, 0.42, 0); g.add(engine);
  block(engine, flat(0x5a6070), -0.3, 0.3, 0, 0.34, 0.24, -0.24, 0.012);
  for (let i = 0; i < 4; i++) { const cyl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 10), flat(0x8a95ab)), 0.006); cyl.position.set(-0.21 + i * 0.14, 0.39, 0); engine.add(cyl); }
  // nariz redonda ("bullnose") de bronce con panal
  const nose = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.4, 26, 18), brass), 0.016); nose.scale.set(0.24, 1.0, 0.95); nose.position.set(1.22, 0.66, 0); g.add(nose);
  const grille = new THREE.Mesh(new THREE.CircleGeometry(0.32, 28), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (cx, W) => { cx.fillStyle = '#2b2f3a'; cx.fillRect(0, 0, W, W); cx.strokeStyle = '#6a7080'; cx.lineWidth = 3; for (let i = 0; i < W; i += 10) { cx.beginPath(); cx.moveTo(i, 0); cx.lineTo(i, W); cx.stroke(); cx.beginPath(); cx.moveTo(0, i); cx.lineTo(W, i); cx.stroke(); } }) }));
  grille.scale.set(1, 1.15, 1); grille.rotation.y = PI / 2; grille.position.set(1.322, 0.64, 0); g.add(grille);
  const badge = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), flat(0x3f6ea8)), 0.008); badge.rotation.y = PI / 2; badge.position.set(1.33, 0.98, 0); g.add(badge);
  const cap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.06, 10), brass), 0.008); cap.position.set(1.2, 1.08, 0); g.add(cap);
  // faros
  const lamps = [];
  block(g, chrome, 1.3, 1.34, 0.86, 0.9, 0.48, -0.48, 0.006);
  for (const z of [-0.45, 0.45]) {
    const drum = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.16, 18), chrome), 0.012); drum.rotation.z = PI / 2; drum.position.set(1.4, 0.98, z); g.add(drum);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.095, 20), new THREE.MeshBasicMaterial({ color: 0xfff1b0, fog: false })); lens.rotation.y = PI / 2; lens.position.set(1.485, 0.98, z); g.add(lens);
    const gl = glowMesh(0xffe8a0, 0.9, 0.7); gl.rotation.y = PI / 2; gl.position.set(1.5, 0.98, z); g.add(gl);
    lamps.push({ lens, gl });
  }
  const beamTex = canvasTex(8, 256, (cx, W, H) => { const gr = cx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,240,190,0.7)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, W, H); });
  const beams = [-0.45, 0.45].map(z => { const b = new THREE.Mesh(new THREE.ConeGeometry(0.62, 3.0, 20, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    b.rotation.z = PI / 2; b.position.set(1.5 + 1.5, 0.9, z); g.add(b); return b; });
  const headLight = new THREE.PointLight(0xfff0c0, 5, 7, 1.2); headLight.position.set(2.2, 0.9, 0); g.add(headLight);
  // guardabarros, estribos, ruedas
  const wheels = [];
  for (const [x, z] of [[0.95, 0.6], [0.95, -0.6], [-1.0, 0.6], [-1.0, -0.6]]) {
    const w = new THREE.Group(); w.position.set(x, 0.34, z); g.add(w);
    const tire = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.13, 26), dark), 0.014); tire.rotation.x = PI / 2; w.add(tire);
    const rim = new THREE.Mesh(new THREE.CircleGeometry(0.24, 22), basic(0xe6d6b0)); rim.position.z = Math.sign(z) * 0.068; if (z < 0) rim.rotation.y = PI; w.add(rim);
    const spin = new THREE.Group(); w.add(spin); w.userData.spin = spin;
    for (let i = 0; i < 10; i++) { const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.44), basic(0x8a5a33)); sp.rotation.z = i * PI / 10; sp.position.z = Math.sign(z) * 0.072; if (z < 0) sp.rotation.y = PI; spin.add(sp); }
    const hub = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), basic(0xe0b04a)); hub.position.z = Math.sign(z) * 0.076; if (z < 0) hub.rotation.y = PI; spin.add(hub);
    const fender = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 22, 1, true, -PI * 0.62, PI * 0.95), flat(0x23262d, { side: THREE.DoubleSide })), 0.01);
    fender.rotation.x = PI / 2; fender.position.set(x, 0.36, z); g.add(fender);
    wheels.push(w);
  }
  for (const z of [0.6, -0.6]) block(g, dark, -0.62, 0.55, 0.3, 0.35, z + 0.12 * Math.sign(z), z - 0.1 * Math.sign(z), 0.008);
  // parabrisas y volante (a la derecha: -z)
  block(g, dark, 0.27, 0.31, 0.95, 1.42, 0.5, 0.46, 0.006); block(g, dark, 0.27, 0.31, 0.95, 1.42, -0.46, -0.5, 0.006); block(g, dark, 0.27, 0.31, 1.38, 1.42, 0.5, -0.5, 0.006);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.42), new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })); glass.rotation.y = PI / 2; glass.position.set(0.29, 1.17, 0); g.add(glass);
  const wheelS = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 8, 22), dark), 0.006); wheelS.position.set(0.08, 1.0, -0.24); wheelS.rotation.set(0, PI / 2, 0); wheelS.rotation.order = 'YXZ'; wheelS.rotation.x = 0.5; g.add(wheelS);
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6), basic(0x23262d)); column.position.set(0.2, 0.86, -0.24); column.rotation.z = 0.9; g.add(column);
  const tail = new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), basic(0xff4a3a)); tail.rotation.y = -PI / 2; tail.position.set(-1.51, 0.7, -0.42); g.add(tail);
  // ropa y valija (cuando aparece abandonado)
  const spill = new THREE.Group(); g.add(spill);
  block(spill, 0x8a5a33, -1.2, -0.75, 0.72, 0.9, 0.36, -0.05, 0.012);                       // valija abierta
  const lid = new THREE.Group(); lid.position.set(-0.975, 0.9, -0.05); spill.add(lid); block(lid, 0x8a5a33, -0.225, 0.225, 0, 0.02, 0, -0.38, 0.01); lid.rotation.x = -1.2;
  const cloth = [[0xd9c7e8, -1.05, 0.93, 0.15, 0.3], [0xf4f1e8, -0.85, 0.94, 0.25, -0.4], [0x8f2433, -0.25, 0.74, 0.2, 0.2], [0x3f6ea8, -0.2, 0.74, -0.2, -0.3]];
  for (const [col, x, y, z, rot] of cloth) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 8), flat(col)), 0.01); m.scale.set(1.2, 0.25, 0.9); m.position.set(x, y, z); m.rotation.y = rot; spill.add(m); }
  const fur = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.5, 6, 12), flat(0xb08a5a)), 0.01); fur.position.set(0.0, 0.98, 0.42); fur.rotation.set(0, 0.3, PI / 2 - 0.2); spill.add(fur);
  return { g, wheels, bonnet, lamps, beams, headLight, spill, wheelS };
}
const car = makeCar();

// =====================================================================================
// ESTUDIO (x = 0): escritorio, máquina de escribir, lámpara verde, chimenea, calendario
// =====================================================================================
surface(scene, tex.planks({ base: '#6a4430', line: '#3e2618', n: 7 }, 10, 7), 44, 30, SX, 0.001, 0, true);
surface(scene, tex.stripes({ a: '#3e5a52', b: '#36504a', dot: '#4a6a60' }, 18, 5), 40, 12, SX, 6, -1.8);
surface(scene, tex.planks({ base: '#4a2c1c', line: '#2e1a10', n: 8 }, 40, 1), 40, 1.0, SX, 0.5, -1.79);
k.plane(scene, 0xd9a441, 40, 0.05, SX, 1.02, -1.78);
{ // alfombra
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4), new THREE.MeshLambertMaterial({ map: canvasTex(256, 170, (g, W, H) => { g.fillStyle = '#7a2a32'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, H - 28); g.fillStyle = '#2e3a5a'; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.28, H * 0.26, 0, 0, 7); g.fill(); g.strokeRect(34, 34, W - 68, H - 68); }) }));
  rug.rotation.x = -PI / 2; rug.position.set(SX + 0.1, 0.004, 0.2); rug.receiveShadow = true; scene.add(rug); }
const studyWin = windowPic(scene, 1.0, 1.3, SX - 0.75, 2.25, -1.77, { sky: '#141a44', curtain: '#6a2a3a' });
moon(SX - 0.6, 2.55, -1.765, 0.09);
// estante de libros
picture(scene, 1.4, 2.4, SX - 2.35, 1.6, -1.77, (g, W, H) => { g.fillStyle = '#3a2214'; g.fillRect(0, 0, W, H); const r = rng(11);
  for (let s = 0; s < 5; s++) { const y0 = 20 + s * (H - 30) / 5, sh = (H - 30) / 5; g.fillStyle = '#24140c'; g.fillRect(10, y0 + sh - 10, W - 20, 10);
    let x = 16; while (x < W - 30) { const bw = 14 + r() * 14, bh = sh * (0.55 + r() * 0.35); g.fillStyle = ['#8f2433', '#3f6ea8', '#c9a24a', '#4f8f6b', '#e9dcc0', '#6a3a7a'][Math.floor(r() * 6)]; g.fillRect(x, y0 + sh - 10 - bh, bw, bh); g.fillStyle = 'rgba(255,230,160,0.5)'; g.fillRect(x + 3, y0 + sh - 10 - bh * 0.7, bw - 6, 3); x += bw + 2; } }
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); }, 300);
painting(scene, 0.6, 0.48, SX + 0.55, 2.55, -1.77, 1);
// calendario de pared
const studyCal = picture(scene, 0.42, 0.56, SX + 1.3, 2.35, -1.77, (g, W, H) => { g.fillStyle = '#f3ead2'; g.fillRect(0, 0, W, H); g.fillStyle = '#8f2433'; g.fillRect(0, 0, W, H * 0.26);
  g.fillStyle = '#fff'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.fillText('DIC 1926', W / 2, H * 0.18); g.fillStyle = '#1e1428'; g.font = SERIF(700, 120); g.fillText('3', W / 2, H * 0.72);
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); });
// chimenea con fuego
block(scene, 0x6a5a6a, SX + 1.75, SX + 3.05, 0, 1.25, -1.35, -1.78); block(scene, 0x8a7a8a, SX + 1.65, SX + 3.15, 1.25, 1.35, -1.25, -1.8);
k.plane(scene, 0x14101c, 0.8, 0.75, SX + 2.4, 0.38, -1.34);
const fireLight = new THREE.PointLight(0xff9a50, 4, 5, 1.3); fireLight.position.set(SX + 2.4, 0.6, -0.6); scene.add(fireLight);
const fireF = [-0.18, 0, 0.18].map((x, i) => { const f = flame(scene, 1.1 + 0.3 * (i % 2), { glow: 1.4 }); f.g.position.set(SX + 2.4 + x, 0.08, -1.3); return f; });
for (const x of [-0.2, 0.2]) { const lg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 10), flat(0x5a3420)), 0.01); lg.rotation.set(0, 0.4 * Math.sign(x), PI / 2); lg.position.set(SX + 2.4 + x * 0.3, 0.07, -1.3); scene.add(lg); }
{ const clock = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 20), flat(0x5a3420)), 0.012); clock.rotation.x = PI / 2; clock.position.set(SX + 2.4, 1.55, -1.5); scene.add(clock);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), basic(0xf3ead2)); face.position.set(SX + 2.4, 1.55, -1.45); scene.add(face); }
const studyHand = k.plane(scene, 0x1e1428, 0.012, 0.1, SX + 2.4, 1.55, -1.44); studyHand.geometry.translate(0, 0.04, 0);
// escritorio
const DESK = { x0: SX - 0.45, x1: SX + 0.95, z0: -0.5, z1: 0.6, top: 0.8 };
block(scene, 0x5a3420, DESK.x0 + 0.05, DESK.x0 + 0.35, 0, DESK.top - 0.05, DESK.z1 - 0.05, DESK.z0 + 0.05); block(scene, 0x5a3420, DESK.x1 - 0.35, DESK.x1 - 0.05, 0, DESK.top - 0.05, DESK.z1 - 0.05, DESK.z0 + 0.05);
block(scene, 0x7a4b2a, DESK.x0, DESK.x1, DESK.top - 0.06, DESK.top, DESK.z1, DESK.z0);
for (const x of [DESK.x0 + 0.2, DESK.x1 - 0.2]) for (const y of [0.25, 0.5]) { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), basic(0xe0b04a)); kn.position.set(x, y, DESK.z1 - 0.04); scene.add(kn); }
// lámpara de banquero
const bankLamp = new THREE.Group(); bankLamp.position.set(SX + 0.72, DESK.top, -0.2); scene.add(bankLamp);
{ const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.04, 16), flat(0xe0b04a)), 0.008); base.position.y = 0.02; bankLamp.add(base);
  const stem = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 8), flat(0xe0b04a)), 0.006); stem.position.y = 0.2; bankLamp.add(stem);
  const shade = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.36, 18, 1, false, 0, PI), flat(0x2e7a4a, { side: THREE.DoubleSide })), 0.01); shade.rotation.set(0, 0, PI / 2); shade.position.y = 0.38; bankLamp.add(shade);
  const gl = glowMesh(0xfff0b0, 1.1, 0.55); gl.position.set(0, 0.3, 0.12); bankLamp.add(gl);
  const pl = new THREE.PointLight(0xffd890, 4.5, 5, 1.2); pl.position.set(-0.3, 0.6, 0.6); bankLamp.add(pl); }
// pila de libros y taza
for (let i = 0; i < 3; i++) block(scene, [0x8f2433, 0x3f6ea8, 0xc9a24a][i], SX + 0.5, SX + 0.85, DESK.top + i * 0.05, DESK.top + 0.05 + i * 0.05, 0.42 - i * 0.02, 0.18 + i * 0.01, 0.006);
{ const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.08, 14), flat(0xf4f1e8)), 0.008); cup.position.set(SX + 0.4, DESK.top + 0.04, -0.3); scene.add(cup); }
const steam = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.06), new THREE.MeshBasicMaterial({ map: softTex, transparent: true, opacity: 0.5, depthWrite: false })); scene.add(m); return m; });
// máquina de escribir (teclas hacia +z en su sistema; se gira para que mire a Agatha)
const AGX = SX - 0.78, AGF = 1.0;
const tw = new THREE.Group(); tw.position.set(AGX + 0.62 * Math.sin(AGF), DESK.top, 0.62 * Math.cos(AGF)); scene.add(tw);
// las teclas miran hacia Agatha
tw.rotation.y = Math.atan2(-Math.sin(AGF), -Math.cos(AGF));
{ const blk = flat(0x23262d);
  block(tw, blk, -0.22, 0.22, 0, 0.06, 0.18, -0.16, 0.012);
  const slope = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.24), blk), 0.012); slope.position.set(0, 0.1, 0.02); slope.rotation.x = 0.35; tw.add(slope);
  block(tw, blk, -0.2, 0.2, 0.06, 0.2, -0.02, -0.16, 0.012);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const key = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 10), basic(0xf4f1e8)); key.position.set(-0.16 + i * 0.04 + (row % 2) * 0.02, 0.135 + row * 0.03, 0.15 - row * 0.045); tw.add(key);
    const rimk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.008, 10), basic(0xb9bec8)); rimk.position.copy(key.position).setY(key.position.y - 0.006); tw.add(rimk); }
  const space = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.025), flat(0xb9bec8)), 0.005); space.position.set(0, 0.1, 0.19); tw.add(space);
  const basket = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20, 0, PI), basic(0x3a3f4a)); basket.rotation.x = -0.9; basket.position.set(0, 0.2, -0.02); tw.add(basket);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.035), new THREE.MeshBasicMaterial({ map: canvasTex(256, 56, (g, W, H) => { g.fillStyle = '#23262d'; g.fillRect(0, 0, W, H); g.fillStyle = '#e0b04a'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.fillText('ROYAL', W / 2, 40); }) }));
  plate.position.set(0, 0.2, 0.012); plate.rotation.x = -0.3; tw.add(plate); }
const carriage = new THREE.Group(); carriage.position.set(0, 0.2, -0.11); tw.add(carriage);
{ block(carriage, 0x2b2f3a, -0.27, 0.27, 0, 0.05, 0.04, -0.04, 0.01);
  const roller = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 16), flat(0x15171c)), 0.008); roller.rotation.z = PI / 2; roller.position.y = 0.07; carriage.add(roller);
  for (const s of [-1, 1]) { const kb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12), flat(0xe6d6b0)), 0.006); kb.rotation.z = PI / 2; kb.position.set(s * 0.29, 0.07, 0); carriage.add(kb); }
  const lever = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), flat(0xc9ccd8)), 0.004); lever.rotation.z = 0.9; lever.position.set(-0.32, 0.12, 0.02); carriage.add(lever); }
const twCv = document.createElement('canvas'); twCv.width = 256; twCv.height = 300; const twTex = new THREE.CanvasTexture(twCv); twTex.colorSpace = THREE.SRGBColorSpace;
const twPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.3), new THREE.MeshBasicMaterial({ map: twTex, side: THREE.DoubleSide })); twPaper.position.set(0, 0.22, -0.01); twPaper.rotation.set(-0.18, PI, 0); carriage.add(twPaper);
let twK = -1;
function drawPaper(n) {
  n = Math.floor(n); if (n === twK) return; twK = n; const g = twCv.getContext('2d'), W = 256, H = 300;
  g.fillStyle = '#f7f1e0'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a2030';
  g.font = '700 22px "Courier New", monospace'; g.textAlign = 'center'; if (n > 0) g.fillText('CAPÍTULO I'.slice(0, Math.min(n, 10)), W / 2, 40);
  const r = rng(3); let left = n - 10;
  for (let l = 0; l < 8 && left > 0; l++) { const len = 18 + Math.floor(r() * 6), m = Math.min(left, len); for (let i = 0; i < m; i++) { g.fillRect(22 + i * 10, 74 + l * 26, 7, 9 + (r() < 0.3 ? 3 : 0)); } left -= len; }
  twTex.needsUpdate = true;
}
drawPaper(0);
// silla de Agatha
const chair = new THREE.Group(); chair.position.set(AGX, 0, 0); chair.rotation.y = AGF; scene.add(chair);
{ block(chair, 0x5a3420, -0.24, 0.24, 0.4, 0.48, 0.22, -0.24, 0.012); block(chair, 0x7a2a32, -0.22, 0.22, 0.48, 0.52, 0.2, -0.22, 0.01);
  block(chair, 0x5a3420, -0.24, 0.24, 0.48, 1.05, -0.2, -0.26, 0.012); block(chair, 0x7a2a32, -0.2, 0.2, 0.55, 0.98, -0.19, -0.2, 0.006);
  for (const [x, z] of [[-0.2, 0.18], [0.2, 0.18], [-0.2, -0.2], [0.2, -0.2]]) block(chair, 0x3a2214, x - 0.025, x + 0.025, 0, 0.4, z + 0.025, z - 0.025, 0.008); }
// la autobiografía (al final)
const book = new THREE.Group(); scene.add(book); book.position.set(SX + 0.42, DESK.top + 0.01, 0.22); book.rotation.set(0, 0.25, 0);
const bookCover = block(book, 0x2e3a6a, -0.3, 0.3, 0, 0.025, 0.2, -0.2, 0.008);
const pageL = paper(0.27, 0.36, (g, W, H) => { g.fillStyle = '#f7f1e0'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a2030'; g.textAlign = 'center'; g.font = SERIF(800, 40); g.fillText('AGATHA', W / 2, H * 0.38); g.fillText('CHRISTIE', W / 2, H * 0.48); g.font = SERIF(400, 30); g.fillText('Autobiografía', W / 2, H * 0.62); g.strokeStyle = '#c9b48a'; g.lineWidth = 4; g.strokeRect(20, 20, W - 40, H - 40); }, 256);
pageL.rotation.x = -PI / 2; pageL.position.set(-0.145, 0.03, 0); book.add(pageL);
const PAGE_YEARS = ['1890', '1914', '1920', '1926', '1928', '1930'];
const pageR = paper(0.27, 0.36, (g, W, H) => { g.fillStyle = '#f7f1e0'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a2030'; g.font = SERIF(700, 30); g.textAlign = 'left';
  PAGE_YEARS.forEach((y, i) => { const yy = 70 + i * 58; g.fillStyle = y === '1926' ? '#8f2433' : '#2a2030'; g.fillText(y, 24, yy);
    if (y !== '1926') { g.fillStyle = '#8a7a6a'; for (let j = 0; j < 9; j++) g.fillRect(110 + j * 14, yy - 10, 9, 8); } }); }, 256);
pageR.rotation.x = -PI / 2; pageR.position.set(0.145, 0.031, 0); book.add(pageR);
const flip = new THREE.Group(); flip.position.set(0, 0.033, 0); book.add(flip);
const flipPage = paper(0.27, 0.36, (g, W, H) => { g.fillStyle = '#efe6cc'; g.fillRect(0, 0, W, H); g.fillStyle = '#9a8a70'; for (let l = 0; l < 12; l++) for (let j = 0; j < 10; j++) g.fillRect(20 + j * 21, 30 + l * 30, 15, 7); }, 256, THREE.DoubleSide);
flipPage.rotation.x = -PI / 2; flipPage.position.set(0.145, 0, 0); flip.add(flipPage);
const ring1926 = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.006, 6, 24), basic(0xff4a4a)); ring1926.rotation.x = -PI / 2; ring1926.position.set(0.075, 0.045, -0.057); book.add(ring1926);

// =====================================================================================
// CASA DE SUNNINGDALE (x = 40): de noche, fachada con ventanas encendidas, entrada de grava
// =====================================================================================
surface(scene, tex.cobble({ base: '#6c6878', line: '#4a4658', rows: 10, cols: 8 }, 18, 12), 44, 30, HX, 0.001, 0, true);
starField(HX, [[-4, 6.5, 0.8], [-2, 7.6, 0.6], [0.5, 6.9, 0.7], [3.6, 7.4, 0.5], [5.4, 6.2, 0.7], [-5.6, 5.6, 0.5], [2, 8.4, 0.5], [7.2, 7.8, 0.6]], -9.5);
moon(HX + 3.4, 6.2, -10, 0.6);
const HOUSE_DOOR = HX - 1.25;
picture(scene, 8.4, 5.4, HX, 2.7, -3.2, (g, W, H) => {
  const r = rng(7), wall = '#d8c8a8', beam = '#3a2418', roof = '#4a3a4a';
  // dos alas con tejado a dos aguas y una torre de chimenea
  const wing = (x0, x1, top, gable) => { g.fillStyle = roof; g.beginPath(); g.moveTo(x0 - 12, gable); g.lineTo((x0 + x1) / 2, top); g.lineTo(x1 + 12, gable); g.fill();
    g.strokeStyle = '#2a1e2a'; g.lineWidth = 5; for (let i = 1; i < 8; i++) { const y = top + (gable - top) * i / 8, hw = (x1 - x0) / 2 * (i / 8) + 6; g.beginPath(); g.moveTo((x0 + x1) / 2 - hw, y); g.lineTo((x0 + x1) / 2 + hw, y); g.stroke(); }
    g.fillStyle = wall; g.fillRect(x0, gable, x1 - x0, H - gable); g.strokeStyle = beam; g.lineWidth = 12; g.strokeRect(x0, gable, x1 - x0, H - gable);
    for (let i = 1; i < 4; i++) { const x = x0 + (x1 - x0) * i / 4; g.beginPath(); g.moveTo(x, gable); g.lineTo(x, H); g.stroke(); }
    g.beginPath(); g.moveTo(x0, gable + (H - gable) * 0.5); g.lineTo(x1, gable + (H - gable) * 0.5); g.stroke(); };
  g.fillStyle = '#3a2a3a'; g.fillRect(W * 0.12, H * 0.08, W * 0.05, H * 0.3); g.fillRect(W * 0.8, H * 0.12, W * 0.05, H * 0.3);
  wing(W * 0.04, W * 0.46, H * 0.12, H * 0.42); wing(W * 0.5, W * 0.96, H * 0.18, H * 0.46);
  g.fillStyle = wall; g.fillRect(W * 0.38, H * 0.5, W * 0.16, H * 0.5); g.strokeStyle = beam; g.lineWidth = 12; g.strokeRect(W * 0.38, H * 0.5, W * 0.16, H * 0.5);
  const win = (x, y, w, h, lit) => { g.fillStyle = lit ? '#ffd36a' : '#2a3050'; g.fillRect(x, y, w, h); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(x, y, w, h);
    g.lineWidth = 3; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(x + w * i / 3, y); g.lineTo(x + w * i / 3, y + h); g.stroke(); } g.beginPath(); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke(); };
  for (const [x, y, lit] of [[0.08, 0.52, 1], [0.27, 0.52, 0], [0.08, 0.76, 0], [0.27, 0.76, 1], [0.56, 0.55, 0], [0.76, 0.55, 1], [0.6, 0.78, 1], [0.79, 0.78, 0]]) win(W * x, H * y, W * 0.12, H * 0.12, lit);
  // puerta en arco con farol
  const dx = W * (HOUSE_DOOR - (HX - 4.2)) / 8.4;
  g.fillStyle = '#5a2a1a'; g.beginPath(); g.moveTo(dx - W * 0.04, H); g.lineTo(dx - W * 0.04, H * 0.76); g.arc(dx, H * 0.76, W * 0.04, PI, 0); g.lineTo(dx + W * 0.04, H); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#ffd36a'; g.fillRect(dx - W * 0.02, H * 0.74, W * 0.04, H * 0.05);
  g.fillStyle = '#ffffff'; g.font = '800 40px Montserrat'; g.textAlign = 'center';
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
}, 768);
{ const sign = picture(scene, 0.9, 0.3, HX + 2.6, 1.15, -1.2, (g, W, H) => { g.fillStyle = '#2b2f3a'; g.fillRect(0, 0, W, H); g.fillStyle = '#e9dcc0'; g.font = SERIF(700, 60); g.textAlign = 'center'; g.fillText('Styles', W / 2, H * 0.68); g.strokeStyle = '#e0b04a'; g.lineWidth = 6; g.strokeRect(6, 6, W - 12, H - 12); });
  block(scene, 0x3a2214, HX + 2.57, HX + 2.63, 0, 1.0, -1.18, -1.24, 0.008); }
const porch = glowMesh(0xffc070, 1.8, 0.7); porch.position.set(HOUSE_DOOR, 1.25, -3.1); scene.add(porch);
const porchL = new THREE.PointLight(0xffb868, 5, 6, 1.3); porchL.position.set(HOUSE_DOOR, 1.6, -2.3); scene.add(porchL);
for (const [x, z, w] of [[-3.4, -2.4, 1.6], [3.4, -2.4, 1.6], [-4.6, -1.0, 1.0], [4.8, -0.8, 1.2]]) { const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), flat(0x2a4a3a)), 0.018); h.scale.set(w, 0.8, 0.6); h.position.set(HX + x, 0.35, z); h.castShadow = true; scene.add(h); }
k.tree(HX - 5.2, -3.6, { pine: true, leaf: 0x1f3a32, h: 3.0 }); k.tree(HX + 5.6, -3.8, { pine: true, leaf: 0x1f3a32, h: 3.2 }); k.tree(HX + 7.2, -2.6, { pine: true, leaf: 0x24423a, h: 2.6 });
k.birds([[HX, 5.6, 0], [HX, 6.4, 7]], -8);
fogBank(HX, 8, { op: 0.16, z0: -3, z1: 1, y0: 0.2, y1: 0.8, seed: 3 });

// =====================================================================================
// NEWLANDS CORNER (x = 80): madrugada con niebla, pendiente de tiza, arbustos; el lago (x = 90)
// =====================================================================================
surface(scene, tex.grass({ base: '#3e5a4c', blade: '#2e4a3e', light: '#5a7a62' }, 14, 10), 50, 30, NX + 5, 0.001, 0, true);
// fondo: lomas y la cantera de tiza blanca
picture(scene, 46, 9, NX + 5, 2.2, -12, (g, W, H) => {
  const r = rng(5); g.fillStyle = '#5a5f86'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 20; i++) g.lineTo(i * W / 20, H * (0.42 + 0.1 * Math.sin(i * 0.9) + 0.04 * r())); g.lineTo(W, H); g.fill();
  g.fillStyle = '#46506e'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 20; i++) g.lineTo(i * W / 20, H * (0.6 + 0.08 * Math.sin(i * 1.3 + 2))); g.lineTo(W, H); g.fill();
  g.fillStyle = '#5a5f86'; for (const [x, w] of []) { g.beginPath(); g.moveTo(W * x, H * 0.64); g.lineTo(W * (x + w * 0.2), H * 0.5); g.lineTo(W * (x + w * 0.8), H * 0.52); g.lineTo(W * (x + w), H * 0.66); g.fill(); }
  g.fillStyle = '#2e3a48'; for (let i = 0; i < 40; i++) { const x = r() * W, y = H * (0.55 + r() * 0.2); g.beginPath(); g.arc(x, y, 6 + r() * 10, 0, 7); g.fill(); }
}, 1024);
{ const sun = glowMesh(0xffd8c0, 6, 0.45); sun.position.set(NX + 9, 4.2, -11.5); scene.add(sun); const disc = new THREE.Mesh(new THREE.CircleGeometry(0.5, 30), new THREE.MeshBasicMaterial({ color: 0xffe8d0, transparent: true, opacity: 0.8, fog: false })); disc.position.set(NX + 9, 4.2, -11.4); scene.add(disc); }
// borde de la cantera de tiza (la pendiente adelante del auto)
const chalk = new THREE.Group(); chalk.position.set(NX + 2.1, 0, -0.2); scene.add(chalk);
{ const face = picture(chalk, 3.6, 1.4, 0.9, -0.05, -0.6, (g, W, H) => { g.fillStyle = '#ecebf2'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(0, H); g.fill(); g.strokeStyle = '#b9b8cc'; g.lineWidth = 5; const r = rng(2); for (let i = 0; i < 18; i++) { const x = r() * W; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 40, H); g.stroke(); } g.fillStyle = '#3e5a4c'; g.fillRect(0, 0, W, 16); });
  face.rotation.x = -1.1; face.visible = false; }
const bushes = [];
for (const [x, z, s] of [[1.75, 0.6, 0.55], [1.95, -0.3, 0.6], [2.4, 0.3, 0.5], [1.6, -0.9, 0.45], [2.7, -0.8, 0.5], [-1.9, -1.2, 0.5], [-2.6, -0.4, 0.4], [3.2, 0.9, 0.45]]) {
  const b = new THREE.Group(); b.position.set(NX + x, 0, z); scene.add(b); const col = [0x2e4a3a, 0x355a44, 0x2a4434][bushes.length % 3];
  for (const [dx, dy, r] of [[0, 0.3, 1], [-0.25, 0.2, 0.75], [0.25, 0.22, 0.8], [0, 0.48, 0.7]]) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.32 * s / 0.5 * r * 0.6, 14, 10), flat(col)), 0.016); m.position.set(dx * s, dy * s / 0.5, 0); b.add(m); }
  bushes.push(b);
}
for (const [x, z, h] of [[-3.4, -2.2, 3.0], [5.2, -3.4, 2.8], [-1.2, -4.8, 2.6], [7.6, -2.6, 3.2], [13.5, -3.5, 2.8], [15.2, -1.2, 2.6]]) k.tree(NX + x, z, { pine: true, leaf: 0x223a32, h });
// el lago (Silent Pool)
const lake = new THREE.Group(); lake.position.set(LKX, 0.01, -1.4); scene.add(lake);
{ const w = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, (g, W) => { const gr = g.createRadialGradient(W / 2, W / 2, 10, W / 2, W / 2, W / 2); gr.addColorStop(0, '#4a6a9a'); gr.addColorStop(1, '#2a3a62'); g.fillStyle = gr; g.fillRect(0, 0, W, W); g.strokeStyle = 'rgba(200,220,255,0.35)'; g.lineWidth = 3; const r = rng(8); for (let i = 0; i < 30; i++) { const x = r() * W, y = r() * W; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 20, y); g.stroke(); } }) }));
  w.rotation.x = -PI / 2; w.scale.set(1, 0.62, 1); w.receiveShadow = true; lake.add(w);
  const shore = new THREE.Mesh(new THREE.RingGeometry(3.15, 3.4, 48), basic(0x2e3a30)); shore.rotation.x = -PI / 2; shore.scale.set(1, 0.62, 1); shore.position.y = -0.002; lake.add(shore);
  const sign = picture(scene, 1.0, 0.36, LKX - 3.4, 1.1, -0.2, (g, W, H) => { g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, W, H); g.fillStyle = '#2b2f3a'; g.font = SERIF(700, 52); g.textAlign = 'center'; g.fillText('Silent Pool', W / 2, H * 0.66); g.strokeStyle = '#3a2214'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); });
  block(scene, 0x3a2214, LKX - 3.43, LKX - 3.37, 0, 0.95, -0.17, -0.23, 0.008); }
const reeds = [];
{ const r = rng(14); for (let i = 0; i < 26; i++) { const a = r() * 2 * PI, rr = 3.0 + r() * 0.35; const x = LKX + Math.cos(a) * rr, z = -1.4 + Math.sin(a) * rr * 0.62; if (z > 0.2 && Math.abs(x - LKX) < 1.6) continue;
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const h = 0.6 + r() * 0.5;
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, h, 5), basic(0x3a5a40)); st.position.y = h / 2; g.add(st);
  const top = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.1, 4, 8), flat(0x6a4a2a)), 0.006); top.position.y = h; g.add(top); g.userData.k = r() * 6; reeds.push(g); } }
const boat = new THREE.Group(); scene.add(boat);
{ const hull = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.9, 20, 1, false, PI / 2, PI), flat(0x7a4b2a, { side: THREE.DoubleSide })), 0.018); hull.rotation.z = PI / 2; hull.scale.set(1, 1, 0.55); hull.position.y = 0.12; boat.add(hull);
  const rim = outlined(new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.04, 0.5), flat(0x5a3420)), 0.008); rim.position.y = 0.13; rim.scale.set(1, 1, 1); boat.add(rim);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.42), basic(0x4a2c18)); inside.rotation.x = -PI / 2; inside.position.y = 0.12; boat.add(inside);
  for (const x of [-0.45, 0.45]) block(boat, 0x8a5a33, x - 0.08, x + 0.08, 0.12, 0.2, 0.22, -0.22, 0.008); }
const pole = lineMesh(0.018, 0x8a5a33);
const ripples = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.24, 30), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.6, depthWrite: false })); m.rotation.x = -PI / 2; scene.add(m); return m; });
// buscadores con faroles y perros
const lanterns = [], searchers = [];
function lantern() {
  const g = new THREE.Group(); scene.add(g);
  block(g, 0x23262d, -0.05, 0.05, -0.02, 0.0, 0.05, -0.05, 0.006); block(g, 0x23262d, -0.04, 0.04, -0.2, -0.18, 0.04, -0.04, 0.006);
  const gls = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.08), basic(0xffd98a)), 0.01); gls.position.y = -0.1; g.add(gls);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 4, 10, PI), INK); hd.position.y = 0.0; g.add(hd);
  const gl = glowMesh(0xffc070, 0.9, 0.6); gl.position.set(0, -0.1, 0.06); g.add(gl);
  g.userData.gl = gl; lanterns.push(g); return g;
}
const sOpts = [
  { shirt: 0x5a4a3a, hair: 0x3a2a1e, hat: { type: 'bowler', color: 0x2b2118 }, mustache: true, detail: ['buttons'] },
  { shirt: 0x3f5a7a, hair: 0x6b4a2a, hat: { type: 'fedora', color: 0x3a3a4a }, detail: ['collar'] },
  { shirt: 0x7a4a5a, hair: 0xc98a3a, detail: ['collar', 'buttons'] },
  { shirt: 0x4a5a3a, hair: 0x2b2118, hat: { type: 'fedora', color: 0x4a3a2a }, detail: ['belt'] },
  { shirt: 0x1f2a4a, hair: 0x2b2118, detail: ['buttons', 'belt'], helmet: true },
  { shirt: 0x6a5a8a, hair: 0x9a6a3a, hat: { type: 'bowler', color: 0x23262d }, detail: ['buttons'] },
];
[[-2, -2.2, 0.55, 1, 0], [0, -2.9, 0.5, 1, 5], [2, -3.6, 0.6, -1, 2], [1, -2.5, 0.5, -1, 8], [4, -3.2, 0.55, 1, 11], [3, -4.2, 0.45, -1, 3], [0, -1.9, 0.5, -1, 4], [2, -4.6, 0.5, 1, 7], [-1, -3.9, 0.55, -1, 9], [1, -1.7, 0.45, 1, 1.5]].forEach(([dx, z, sp, dir, off], i) => {
  const o = sOpts[i % sOpts.length]; const L = lantern();
  const tt = k.walker({ toon: o, cx: NX + 4 + dx * 0.5, z, speed: sp, off, dir, span: 10, pose: (t, px) => ({ handR: V(px + dir * 0.32, 1.12, z + 0.25), wR: 1 }) });
  if (o.helmet) bobbyHelmet(tt);
  searchers.push({ tt, L, dir });
});
function makeDog(col = 0x9a5a2a) {
  const g = new THREE.Group(); scene.add(g); const m = flat(col), dk = flat(0x5a3018);
  const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 6, 14), m), 0.014); body.rotation.z = PI / 2; body.position.y = 0.46; g.add(body);
  const head = new THREE.Group(); head.position.set(0.36, 0.56, 0); g.add(head);
  head.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), m), 0.014));
  const snout = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.12, 6, 10), m), 0.01); snout.rotation.z = PI / 2; snout.position.set(0.15, -0.05, 0); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), INK); nose.position.set(0.28, -0.03, 0); head.add(nose);
  for (const s of [-1, 1]) { const ear = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), dk), 0.01); ear.scale.set(0.55, 1.6, 0.3); ear.position.set(-0.02, -0.1, s * 0.12); head.add(ear);
    const e = new THREE.Mesh(new THREE.CircleGeometry(0.032, 14), basic(0xffffff)); e.position.set(0.07, 0.05, s * 0.115); e.rotation.y = s > 0 ? 0.5 : PI - 0.5; head.add(e);
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.017, 10), INK); p.position.set(0.08, 0.05, s * 0.121); p.rotation.y = e.rotation.y; head.add(p); }
  const legs = [];
  for (const [x, z] of [[0.22, 0.08], [0.22, -0.08], [-0.22, 0.08], [-0.22, -0.08]]) { const lg = new THREE.Group(); lg.position.set(x, 0.4, z); g.add(lg);
    const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.36, 8), m), 0.008); l.position.y = -0.18; lg.add(l); legs.push(lg); }
  const tail = new THREE.Group(); tail.position.set(-0.34, 0.5, 0); g.add(tail);
  { const tl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.26, 8), m), 0.008); tl.position.y = 0.13; tail.add(tl); tail.rotation.z = 0.6; }
  return { g, head, legs, tail };
}
const dogs = [makeDog(0x9a5a2a), makeDog(0xb07a3c)];
const leash = lineMesh(0.007, 0x5a3018);
const handler = makeToon({ shirt: 0x1f2a4a, hair: 0x2b2118, mustache: true, detail: ['buttons', 'belt'] }); scene.add(handler.root); bobbyHelmet(handler);
// el avión de la búsqueda (biplano)
const plane = new THREE.Group(); scene.add(plane);
{ const fus = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.4, 6, 14), flat(0xe6d6b0)), 0.016); fus.rotation.z = PI / 2; plane.add(fus);
  for (const y of [-0.2, 0.32]) block(plane, 0xb02a3a, -0.25, 0.2, y - 0.03, y + 0.03, 1.4, -1.4, 0.012);
  for (const z of [-1.0, 1.0]) block(plane, 0x3a2214, -0.05, -0.0, -0.2, 0.32, z + 0.02, z - 0.02, 0.006);
  block(plane, 0xb02a3a, -0.95, -0.75, 0.0, 0.04, 0.45, -0.45, 0.01); block(plane, 0xb02a3a, -0.95, -0.8, 0.0, 0.35, 0.02, -0.02, 0.01);
  for (const [z, col] of [[1.41, '#3f6ea8'], [-1.41, '#3f6ea8']]) { const ro = new THREE.Mesh(new THREE.CircleGeometry(0.14, 20), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (g, W) => { g.fillStyle = col; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 21, 0, 7); g.fill(); g.fillStyle = '#d23a3a'; g.beginPath(); g.arc(32, 32, 11, 0, 7); g.fill(); }), transparent: true })); ro.rotation.x = -PI / 2; ro.position.set(-0.02, 0.36, z * 0.75); plane.add(ro); }
  const prop = new THREE.Group(); prop.position.set(0.82, 0, 0); plane.add(prop); plane.userData.prop = prop;
  block(prop, 0x3a2214, -0.01, 0.01, -0.36, 0.36, 0.03, -0.03, 0.006);
  const pilot = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), flat(0x6a4a2a)), 0.01); pilot.position.set(-0.1, 0.25, 0); plane.add(pilot);
  for (const z of [-0.3, 0.3]) { const w = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 14), flat(0x23262d)), 0.008); w.rotation.x = PI / 2; w.position.set(0.25, -0.5, z); plane.add(w); } }
plane.scale.setScalar(0.9);
fogBank(NX + 5, 26, { op: 0.32, z0: -7, z1: 1.4, y0: 0.15, y1: 1.4, span: 26, seed: 9 });

// =====================================================================================
// SALÓN DE LA MÉDIUM (x = 120): diarios, mesa redonda, bola de cristal, velas, cortinas
// =====================================================================================
surface(scene, tex.planks({ base: '#4a2c20', line: '#2e1a10', n: 8 }, 10, 7), 44, 30, PX, 0.001, 0, true);
{ const t = canvasTex(256, 256, (g, W) => { g.fillStyle = '#3a1e3e'; g.fillRect(0, 0, W, W); g.fillStyle = '#4e2a52'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + (j % 2) * 32 + 16, y = j * 64 + 16; g.beginPath(); g.moveTo(x, y - 14); g.quadraticCurveTo(x + 16, y, x, y + 18); g.quadraticCurveTo(x - 16, y, x, y - 14); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(20, 6); surface(scene, t, 40, 12, PX, 6, -1.9); }
surface(scene, tex.planks({ base: '#3a2016', line: '#22120a', n: 8 }, 40, 1), 40, 1.0, PX, 0.5, -1.89);
k.plane(scene, 0xd9a441, 40, 0.05, PX, 1.02, -1.88);
for (const x of [-2.9, 2.3]) picture(scene, 1.0, 3.4, PX + x, 1.75, -1.85, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, i % 2 ? '#6a1a2a' : '#8a2434'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#d9a441'; g.fillRect(0, 0, W, H * 0.05); g.beginPath(); g.ellipse(W / 2, H * 0.62, W * 0.52, 14, 0, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); });
picture(scene, 0.9, 1.1, PX + 0.4, 2.5, -1.86, (g, W, H) => { g.fillStyle = '#2a1e3a'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9c7e8'; g.beginPath(); g.moveTo(W / 2, H * 0.2); g.lineTo(W * 0.72, H * 0.5); g.lineTo(W / 2, H * 0.8); g.lineTo(W * 0.28, H * 0.5); g.closePath(); g.fill();
  g.fillStyle = '#2a1e3a'; g.beginPath(); g.arc(W / 2, H * 0.5, W * 0.12, 0, 7); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(W / 2, H * 0.5, W * 0.05, 0, 7); g.fill(); g.strokeStyle = '#d9a441'; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18); });
// pared de diarios (a la izquierda)
const PAPERS = [['MRS. CHRISTIE', 'MISSING'], ['WHERE IS', 'AGATHA?'], ['NOVELIST', 'VANISHES']];
function newspaper([l1, l2], seed) {
  return paper(0.9, 1.15, (g, W, H) => { const r = rng(seed); g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#efe8d6'; g.fillRect(8, 8, W - 16, H - 16);
    g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.font = SERIF(800, 46); g.fillText('THE DAILY NEWS', W / 2, 72); g.fillRect(30, 92, W - 60, 5); g.font = SERIF(400, 22); g.fillText('LONDON · DECEMBER 1926', W / 2, 124); g.fillRect(30, 136, W - 60, 3);
    g.font = SERIF(800, 68); g.fillText(l1, W / 2, 214); g.fillText(l2, W / 2, 288);
    g.fillStyle = '#c9c0aa'; g.fillRect(40, 320, W * 0.42, 260); g.fillStyle = '#3a2a3a';                    // retrato
    const cx = 40 + W * 0.21; g.fillStyle = '#f2dcc6'; g.beginPath(); g.arc(cx, 440, 60, 0, 7); g.fill(); g.fillStyle = '#7a3a5e'; g.beginPath(); g.arc(cx, 425, 66, PI, 0); g.fill(); g.fillRect(cx - 78, 420, 156, 14);
    g.fillStyle = '#1e1428'; g.beginPath(); g.arc(cx - 20, 445, 6, 0, 7); g.arc(cx + 20, 445, 6, 0, 7); g.fill(); g.fillStyle = '#6f8f7a'; g.fillRect(cx - 70, 505, 140, 75);
    for (let l = 0; l < 11; l++) { g.fillStyle = '#8a8070'; g.fillRect(W * 0.55, 330 + l * 24, W * 0.38 * (0.7 + 0.3 * r()), 8); }
    for (let l = 0; l < 8; l++) { g.fillStyle = '#8a8070'; g.fillRect(40, 610 + l * 24, (W - 80) * (0.75 + 0.25 * r()), 8); } }, 512);
}
const papers = PAPERS.map((p, i) => { const m = newspaper(p, 30 + i); scene.add(m); return m; });
// mesa de la sesión
const TBX = PX + 0.5;
{ const top = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.05, 30), flat(0x4a2c20)), 0.014); top.position.set(TBX, 0.76, 0); scene.add(top);
  const cloth = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.72, 0.5, 30, 1, true), flat(0x5a2a6a, { side: THREE.DoubleSide })), 0.012); cloth.position.set(TBX, 0.53, 0); scene.add(cloth);
  const leg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.3, 12), flat(0x3a2016)), 0.01); leg.position.set(TBX, 0.15, 0); scene.add(leg);
  const tassel = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.015, 6, 40), basic(0xd9a441)); tassel.rotation.x = PI / 2; tassel.position.set(TBX, 0.28, 0); scene.add(tassel); }
const crystal = new THREE.Group(); crystal.position.set(TBX, 0.79, 0.05); scene.add(crystal);
{ const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.07, 16), flat(0xd9a441)), 0.008); base.position.y = 0.035; crystal.add(base);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 18), new THREE.MeshBasicMaterial({ color: 0xa8c8ff, transparent: true, opacity: 0.75 })); ball.position.y = 0.21; crystal.add(ball);
  const hl = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), basic(0xffffff)); hl.position.set(-0.05, 0.27, 0.14); crystal.add(hl);
  const gl = glowMesh(0x9ab8ff, 0.9, 0.6); gl.position.set(0, 0.21, 0.1); crystal.add(gl); crystal.userData = { gl, ball };
  const pl = new THREE.PointLight(0x9ab8ff, 3, 4, 1.3); pl.position.set(0, 0.6, 0.6); crystal.add(pl); crystal.userData.pl = pl; }
candle(scene, TBX - 0.36, 0.785, -0.15, { light: 3 }); candle(scene, TBX + 0.34, 0.785, -0.2); candle(scene, PX - 1.6, 1.5, -1.6, { light: 2 });
block(scene, 0x3a2016, PX - 1.95, PX - 1.25, 1.42, 1.48, -1.55, -1.88, 0.01);
// silla de la médium
block(scene, 0x3a2016, TBX + 0.42, TBX + 0.92, 0.42, 0.48, 0.0, -0.5, 0.012); block(scene, 0x3a2016, TBX + 0.85, TBX + 0.92, 0.48, 1.25, 0.0, -0.5, 0.012);
// el guante (de cabritilla, color lila)
const glove = new THREE.Group(); scene.add(glove);
{ const m = flat(0xa878c8); const palm = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.035), m), 0.008); glove.add(palm);
  for (let i = 0; i < 4; i++) { const f = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.06 + (i === 1 || i === 2 ? 0.02 : 0), 4, 8), m), 0.006); f.position.set(-0.045 + i * 0.03, 0.11 + (i === 1 || i === 2 ? 0.01 : 0), 0); glove.add(f); }
  const th = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.05, 4, 8), m), 0.006); th.position.set(0.08, 0.01, 0); th.rotation.z = -0.8; glove.add(th);
  const cuff = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.08, 14), m), 0.008); cuff.scale.z = 0.4; cuff.position.y = -0.1; glove.add(cuff);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), basic(0xffffff)); b.position.set(0.0, -0.08 + i * 0.03, 0.02); glove.add(b); } }
const sherIcon = paper(0.5, 0.5, (g, W, H) => { g.fillStyle = '#f3ead2'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 6, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.stroke();
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W * 0.48, H * 0.55, W * 0.16, 0, 7); g.fill();                                   // cabeza de perfil
  g.beginPath(); g.moveTo(W * 0.62, H * 0.52); g.lineTo(W * 0.72, H * 0.6); g.lineTo(W * 0.62, H * 0.62); g.fill();
  g.beginPath(); g.ellipse(W * 0.48, H * 0.4, W * 0.24, H * 0.09, 0, PI, 2 * PI); g.fill(); g.beginPath(); g.moveTo(W * 0.24, H * 0.42); g.lineTo(W * 0.14, H * 0.46); g.lineTo(W * 0.26, H * 0.36); g.fill(); g.beginPath(); g.moveTo(W * 0.72, H * 0.42); g.lineTo(W * 0.82, H * 0.46); g.lineTo(W * 0.7, H * 0.36); g.fill();
  g.lineWidth = 10; g.beginPath(); g.moveTo(W * 0.6, H * 0.66); g.quadraticCurveTo(W * 0.72, H * 0.74, W * 0.74, H * 0.66); g.stroke(); g.fillRect(W * 0.7, H * 0.56, W * 0.08, H * 0.1);
  g.beginPath(); g.moveTo(W * 0.3, H * 0.9); g.quadraticCurveTo(W * 0.48, H * 0.66, W * 0.66, H * 0.9); g.fill(); }, 256);
scene.add(sherIcon);

// =====================================================================================
// HOTEL DE HARROGATE (x = 160): vestíbulo cálido, calendario, sillón, recepción con el registro
// =====================================================================================
surface(scene, tex.tiles({ base: '#c9b08a', line: '#6a4a3a', n: 4, seed: 6 }, 14, 10), 44, 30, HT, 0.001, 0, true);
surface(scene, tex.stripes({ a: '#d9b77a', b: '#cfa96a', dot: '#b98f52' }, 18, 5), 40, 12, HT, 6, -1.9);
surface(scene, tex.planks({ base: '#6a3a22', line: '#3e2010', n: 8 }, 40, 1), 40, 1.0, HT, 0.5, -1.89);
k.plane(scene, 0x3e2010, 40, 0.06, HT, 1.02, -1.88);
{ const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshLambertMaterial({ map: canvasTex(256, 160, (g, W, H) => { g.fillStyle = '#2e4a6a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 8; g.strokeRect(12, 12, W - 24, H - 24); g.fillStyle = '#8f2433'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(40 + i * 44, H / 2, 14, 0, 7); g.fill(); } }) }));
  rug.rotation.x = -PI / 2; rug.position.set(HT - 0.1, 0.004, 0.2); rug.receiveShadow = true; scene.add(rug); }
// ventanales con la noche
for (const x of [-2.4, 0.9]) { picture(scene, 1.0, 1.6, HT + x, 2.3, -1.87, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141a44'); gr.addColorStop(1, '#3a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f6efcf'; g.beginPath(); g.arc(W * 0.7, H * 0.22, 14, 0, 7); g.fill(); g.strokeStyle = '#f4ecd8'; g.lineWidth = 10; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); for (let i = 1; i < 4; i++) { g.moveTo(0, H * i / 4); g.lineTo(W, H * i / 4); } g.stroke();
    g.beginPath(); g.moveTo(0, H * 0.25); g.arc(W / 2, H * 0.25, W / 2, PI, 0); g.stroke(); g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); }); }
{ const s = picture(scene, 2.2, 0.38, HT + 2.5, 3.0, -1.86, (g, W, H) => { g.fillStyle = '#2e1a10'; g.fillRect(0, 0, W, H); g.fillStyle = '#e0b04a'; g.font = SERIF(800, 46); g.textAlign = 'center'; g.fillText('SWAN HYDROPATHIC', W / 2, H * 0.66); g.strokeStyle = '#e0b04a'; g.lineWidth = 6; g.strokeRect(8, 8, W - 16, H - 16); }, 512); }
// araña
const chand = new THREE.Group(); chand.position.set(HT + 0.2, 3.3, -0.4); scene.add(chand);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.03, 8, 30), flat(0xd9a441)), 0.01); ring.rotation.x = PI / 2; chand.add(ring);
  block(chand, 0xd9a441, -0.015, 0.015, 0, 1.0, 0.015, -0.015, 0.006);
  for (let a = 0; a < 2 * PI - 0.01; a += PI / 3) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), basic(0xfff0c0)); b.position.set(0.45 * Math.cos(a), 0.06, 0.45 * Math.sin(a)); chand.add(b); }
  const gl = glowMesh(0xffd890, 2.0, 0.45); gl.position.set(0, 0, 0.3); chand.add(gl); }
{ const pl = new THREE.PointLight(0xffc880, 7, 8, 1.2); pl.position.set(HT + 0.2, 2.5, 1.2); scene.add(pl); }
// palmera en maceta
function palm(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const pot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.35, 16), flat(0x8a4a2a)), 0.012); pot.position.y = 0.17; g.add(pot);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.8, 8), basic(0x5a3a20)); st.position.y = 0.75; g.add(st);
  for (let i = 0; i < 6; i++) { const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 6), flat(0x3f7a4a)), 0.01); lf.scale.set(1.9, 0.18, 0.5); const a = i * PI / 3; lf.position.set(0.25 * Math.cos(a), 1.15, 0.25 * Math.sin(a)); lf.rotation.y = -a; lf.rotation.z = -0.4; g.add(lf); }
  return g; }
const palms = [palm(HT - 3.6, -1.2), palm(HT + 1.25, -1.45)];
// calendario de hojas
const calCv = document.createElement('canvas'); calCv.width = 256; calCv.height = 320; const calTex = new THREE.CanvasTexture(calCv); calTex.colorSpace = THREE.SRGBColorSpace;
function drawCal(g, W, H, d) { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#f3ead2'; g.fillRect(8, 8, W - 16, H - 16); g.fillStyle = '#8f2433'; g.fillRect(8, 8, W - 16, 74);
  g.fillStyle = '#fff'; g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillText('DIC 1926', W / 2, 60); g.fillStyle = d === 14 ? '#8f2433' : '#1e1428'; g.font = SERIF(800, 160); g.fillText(String(d), W / 2, 250); }
let calK = -1; function setCal(d) { if (d === calK) return; calK = d; drawCal(calCv.getContext('2d'), 256, 320, d); calTex.needsUpdate = true; }
const CALX = HT - 1.6, CALY = 2.05;
const calendar = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.75), new THREE.MeshBasicMaterial({ map: calTex })); calendar.position.set(CALX, CALY, -1.84); scene.add(calendar);
block(scene, 0x3a2214, CALX - 0.33, CALX + 0.33, CALY + 0.37, CALY + 0.42, -1.83, -1.86, 0.006);
const flyCv = document.createElement('canvas'); flyCv.width = 256; flyCv.height = 320; const flyTex = new THREE.CanvasTexture(flyCv); flyTex.colorSpace = THREE.SRGBColorSpace;
let flyK = -1; function setFly(d) { if (d === flyK) return; flyK = d; drawCal(flyCv.getContext('2d'), 256, 320, d); flyTex.needsUpdate = true; }
const flyPage = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.75), new THREE.MeshBasicMaterial({ map: flyTex, side: THREE.DoubleSide, transparent: true })); scene.add(flyPage);
setCal(3);
// sillón de Agatha
const AHX = HT - 0.35, AHZ = 0.1, AHF = 0.5;
const armchair = new THREE.Group(); armchair.position.set(AHX, 0, AHZ); armchair.rotation.y = AHF; scene.add(armchair);
{ const v = 0x8f2433; block(armchair, v, -0.36, 0.36, 0.12, 0.44, 0.3, -0.32, 0.016); block(armchair, 0xa83246, -0.3, 0.3, 0.44, 0.52, 0.28, -0.26, 0.01);
  block(armchair, v, -0.38, 0.38, 0.44, 1.15, -0.24, -0.38, 0.016);
  for (const s of [-1, 1]) block(armchair, v, s * 0.38 - 0.08, s * 0.38 + 0.08, 0.44, 0.72, 0.3, -0.36, 0.014);
  for (const [x, z] of [[-0.3, 0.24], [0.3, 0.24], [-0.3, -0.3], [0.3, -0.3]]) block(armchair, 0x3a2214, x - 0.03, x + 0.03, 0, 0.12, z + 0.03, z - 0.03, 0.006); }
{ const side = new THREE.Group(); side.position.set(AHX - 0.85, 0, -0.25); scene.add(side);
  const top = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 20), flat(0x5a3420)), 0.01); top.position.y = 0.62; side.add(top);
  const leg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.6, 10), flat(0x3a2214)), 0.008); leg.position.y = 0.3; side.add(leg);
  const tea = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), flat(0xf4f1e8)), 0.008); tea.scale.y = 0.8; tea.position.set(0, 0.7, 0); side.add(tea); }
// el diario que lee Agatha
const herPaper = paper(0.5, 0.36, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#efe8d6'; g.fillRect(6, 6, W - 12, H - 12); g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.font = SERIF(800, 42); g.fillText('THE DAILY NEWS', W / 2, 54); g.fillRect(20, 66, W - 40, 4);
  g.font = SERIF(800, 50); g.fillText('WHERE IS', W / 2, 130); g.fillText('AGATHA?', W / 2, 184); g.fillStyle = '#8a8070'; for (let l = 0; l < 6; l++) g.fillRect(30, 214 + l * 22, W - 60, 7); }, 512, THREE.DoubleSide);
scene.add(herPaper);
// recepción con el libro de registro
const DSK = { x0: HT + 1.75, x1: HT + 3.4, z0: -0.75, z1: -0.15, top: 1.05 };
block(scene, 0x6a3a22, DSK.x0, DSK.x1, 0, DSK.top - 0.06, DSK.z1, DSK.z0, 0.018); block(scene, 0x8a5a33, DSK.x0 - 0.04, DSK.x1 + 0.04, DSK.top - 0.06, DSK.top, DSK.z1 + 0.04, DSK.z0 - 0.04, 0.012);
for (let i = 0; i < 4; i++) block(scene, 0x5a2c18, DSK.x0 + 0.1 + i * 0.4, DSK.x0 + 0.4 + i * 0.4, 0.15, 0.85, DSK.z1 + 0.005, DSK.z1, 0.006);
{ const bell = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 8, 0, 2 * PI, 0, PI / 2), flat(0xe0b04a)), 0.008); bell.position.set(DSK.x1 - 0.25, DSK.top, -0.35); scene.add(bell); }
picture(scene, 1.2, 0.8, HT + 2.65, 1.9, -1.86, (g, W, H) => { g.fillStyle = '#4a2c1a'; g.fillRect(0, 0, W, H); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = 30 + i * 46, y = 40 + j * 60; g.fillStyle = '#e0b04a'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillRect(x - 3, y, 6, 26); g.fillStyle = '#f4ecd8'; g.fillRect(x - 10, y + 26, 20, 14); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); });
const REGX = DSK.x0 + 0.42, REGZ = -0.42;
const register = new THREE.Group(); register.position.set(REGX, DSK.top + 0.005, REGZ); register.rotation.y = -0.15; scene.add(register);
block(register, 0x5a1a24, -0.32, 0.32, 0, 0.03, 0.22, -0.22, 0.008);
const regPage = paper(0.6, 0.4, (g, W, H) => { g.fillStyle = '#f7f1e0'; g.fillRect(0, 0, W, H); g.fillStyle = '#c9b48a'; g.fillRect(W / 2 - 2, 0, 4, H); g.strokeStyle = '#c9b48a'; g.lineWidth = 2;
  for (let y = 60; y < H; y += 52) { g.beginPath(); g.moveTo(14, y); g.lineTo(W - 14, y); g.stroke(); }
  g.fillStyle = '#5a4a3a'; g.font = SERIF(700, 26); g.textAlign = 'left'; g.fillText('GUESTS', 24, 40); g.fillText('FROM', W / 2 + 20, 40);
  g.strokeStyle = '#8a7a6a'; g.lineWidth = 4; const r = rng(6); for (const row of [0, 1, 3]) for (const half of [0, 1]) { g.beginPath(); let x = 26 + half * W / 2; const y = 96 + row * 52; g.moveTo(x, y); while (x < half * W / 2 + W / 2 - 60) { x += 10 + r() * 10; g.lineTo(x, y + (r() - 0.5) * 10); } g.stroke(); }
  g.fillStyle = '#1e1a3a'; g.font = hand(40); g.fillText('Mrs. T. Neele', 26, 96 + 2 * 52); g.font = hand(34); g.fillText('Capetown, S.A.', W / 2 + 20, 96 + 2 * 52); }, 768);
regPage.rotation.x = -PI / 2; regPage.position.y = 0.035; register.add(regPage);
const neeleRing = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.008, 6, 30), basic(0xff3a3a)); neeleRing.scale.set(1.15, 0.42, 1); neeleRing.rotation.x = -PI / 2; neeleRing.position.set(-0.13, 0.04, 0.045); register.add(neeleRing);
const pen = new THREE.Group(); register.add(pen); { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), flat(0x1e1428)), 0.004); b.rotation.set(PI / 2, 0, 0.8); pen.add(b); } pen.position.set(0.2, 0.05, 0.12);
// portarretrato: el marido y "la otra"
const frameP = new THREE.Group(); frameP.position.set(DSK.x1 - 0.55, DSK.top, -0.35); scene.add(frameP);
{ const fr = paper(0.42, 0.34, (g, W, H) => { g.fillStyle = '#d9a441'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a3a5a'; g.fillRect(16, 16, W - 32, H - 32);
    const face = (cx, skin, hair, woman) => { g.fillStyle = '#5a6a8a'; g.beginPath(); g.moveTo(cx - 52, H - 16); g.quadraticCurveTo(cx, H * 0.58, cx + 52, H - 16); g.fill(); g.fillStyle = skin; g.beginPath(); g.arc(cx, H * 0.48, 40, 0, 7); g.fill(); g.fillStyle = hair;
      if (woman) { g.beginPath(); g.arc(cx, H * 0.44, 46, PI, 0); g.fill(); g.fillRect(cx - 46, H * 0.44, 18, 40); g.fillRect(cx + 28, H * 0.44, 18, 40); } else { g.beginPath(); g.arc(cx, H * 0.43, 41, PI, 0); g.fill(); g.fillStyle = '#3a2418'; g.fillRect(cx - 18, H * 0.55, 36, 8); }
      g.fillStyle = '#1e1428'; g.beginPath(); g.arc(cx - 14, H * 0.47, 5, 0, 7); g.arc(cx + 14, H * 0.47, 5, 0, 7); g.fill(); };
    face(W * 0.33, '#f2d6be', '#5a3a22', false); face(W * 0.67, '#f6dcc8', '#2a1e1a', true); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); }, 384);
  fr.position.y = 0.19; frameP.add(fr); block(frameP, 0x8a5a33, -0.03, 0.03, 0, 0.15, -0.02, -0.12, 0.004); }
// mapa del supuesto plan
const mapCard = paper(0.9, 1.1, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#efe2c0'; g.fillRect(10, 10, W - 20, H - 20); g.fillStyle = '#9ab8d8'; g.fillRect(20, 20, W - 40, H - 40);
  g.fillStyle = '#c9d8a0'; g.beginPath(); const pts = [[0.52, 0.06], [0.6, 0.16], [0.58, 0.3], [0.66, 0.42], [0.72, 0.58], [0.82, 0.7], [0.86, 0.82], [0.7, 0.88], [0.5, 0.9], [0.3, 0.92], [0.22, 0.86], [0.36, 0.78], [0.3, 0.7], [0.36, 0.6], [0.3, 0.5], [0.38, 0.38], [0.34, 0.26], [0.42, 0.14]];
  pts.forEach(([x, y], i) => i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H)); g.closePath(); g.fill(); g.strokeStyle = '#4a6a3a'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#2a2030'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.fillText('INGLATERRA', W / 2, 60); }, 512);
scene.add(mapCard);
const dashes = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.018, 10), basic(0x8f2433)); scene.add(m); return m; });
const pinA = new THREE.Mesh(new THREE.CircleGeometry(0.035, 14), basic(0x1e1428)), pinB = new THREE.Mesh(new THREE.CircleGeometry(0.04, 14), basic(0xd23a3a)); scene.add(pinA, pinB);
// globo de pensamiento (memoria)
const bubble = new THREE.Group(); scene.add(bubble);
const bubbleImg = paper(0.62, 0.48, (g, W, H) => { g.fillStyle = '#1e1428'; g.beginPath(); g.ellipse(W / 2, H / 2, W / 2 - 2, H / 2 - 2, 0, 0, 7); g.fill(); g.fillStyle = '#f4f1ff'; g.beginPath(); g.ellipse(W / 2, H / 2, W / 2 - 12, H / 2 - 12, 0, 0, 7); g.fill();
  g.fillStyle = '#d8c8a8'; g.fillRect(W * 0.32, H * 0.42, W * 0.36, H * 0.3); g.fillStyle = '#4a3a4a'; g.beginPath(); g.moveTo(W * 0.28, H * 0.44); g.lineTo(W / 2, H * 0.22); g.lineTo(W * 0.72, H * 0.44); g.fill();
  g.fillStyle = '#ffd36a'; g.fillRect(W * 0.37, H * 0.5, W * 0.08, H * 0.08); g.fillRect(W * 0.55, H * 0.5, W * 0.08, H * 0.08); g.fillStyle = '#5a2a1a'; g.fillRect(W * 0.46, H * 0.56, W * 0.08, H * 0.16); }, 384);
bubble.add(bubbleImg);
const bubbleDots = [0.05, 0.08].map((r, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 16), basic(0xf4f1ff)); const o = new THREE.Mesh(new THREE.CircleGeometry(r + 0.012, 16), INK); o.position.z = -0.002; m.add(o); scene.add(m); return m; });
k.walker({ toon: { shirt: 0x23262d, hair: 0x2b2118, detail: ['apron', 'collar'], trim: 0xffffff }, cx: HT - 0.8, z: -1.55, speed: 0.45, off: 4, dir: -1, span: 5 });

// =====================================================================================
// POSES
// =====================================================================================
const head = { a: V(0, 0, 0), d: V(0, 0, 0), m: V(0, 0, 0), doc: V(0, 0, 0), c1: V(0, 0, 0), c2: V(0, 0, 0), cl: V(0, 0, 0) };
const fwd = f => V(Math.sin(f), 0, Math.cos(f));
const keyPt = (side, t) => { tmp.set(side * 0.08, 0.17 + 0.025 * Math.max(0, Math.sin(t * 17 + side * 1.6)), 0.12); return tw.localToWorld(tmp.clone()); };
tw.updateMatrixWorld(true);
// el auto: dónde está en cada momento
const CAR0 = HX + 0.6, CARZ = 0.35, DRIVE0 = T.auto + 0.15;
const carX = t => t < DRIVE0 ? CAR0 : CAR0 + 10 * Math.pow(prog(t, DRIVE0, DRIVE0 + 2.6), 1.6);
const SEAT = V(-0.22, 0.28, -0.22);                                           // asiento del conductor (a la derecha)
const DOORZ = CARZ + 0.75, WALK0 = c[1] + 0.25, WALK1 = T.auto - 0.45;

function poseAgatha(t) {
  let p = null, scaleK = 1; agatha.root.visible = true; herPaper.visible = false;
  if (t < c[1]) {                                         // estudio: escribe... y desaparece
    const gone = T.desap + 0.05; scaleK = 1 - back(lin(t, gone, gone + 0.3)) * (t > gone ? 1 : 0);
    if (t > gone + 0.3) { agatha.root.visible = false; return; }
    const typing = t < T.agatha - 0.1 || (t > T.reina + 0.6 && t < T.desap - 0.3);
    p = { x: AGX, z: 0, y: 0.09, face: AGF, crouch: 1, lean: 0.12, squash: breathe(t),
      handL: typing ? keyPt(-1, t) : V(AGX + 0.3, 1.0, 0.35), wL: 1, handR: typing ? keyPt(1, t + 0.13) : t < T.desap - 0.3 ? talk(t, AGX + 0.1, 0.0, 1) : V(AGX + 0.32, 1.25, 0.32), wR: 1,
      look: typing ? tw.position.clone().setY(1.0) : V(AGX + 0.4, 1.45, 9),
      ...moodAt(t, [[0, 'neutral'], [T.agatha, 'happy'], [T.reina + 0.6, 'neutral'], [T.desap - 0.35, 'surprised']]) };
    p.y += hop(t, T.desap - 0.35, 0.08);
  } else if (t < c[2]) {                                  // casa: sale y se sube al auto
    if (t < WALK1 + 0.25) {
      const u = lin(t, WALK0, WALK1), x = lerp(HOUSE_DOOR, CAR0 - 0.2, u), z = lerp(-2.6, DOORZ, u), dist = Math.hypot(CAR0 - 0.2 - HOUSE_DOOR, DOORZ + 2.6) * u;
      const walking = t > WALK0 && t < WALK1, fA = t < WALK1 ? Math.atan2(CAR0 - 0.2 - HOUSE_DOOR, DOORZ + 2.6) : 0.3;
      p = { x, z, face: t < WALK1 ? Math.atan2(CAR0 - 0.2 - HOUSE_DOOR, DOORZ + 2.6) : 0.3, walk: win(t, WALK0 - 0.02, WALK1 + 0.1, 0.12), phase: dist / 0.92, stride: 0.46,
        look: walking ? V(x + 0.6, 1.4, 9) : V(CAR0, 1.0, CARZ), handR: V(x + 0.3 * Math.cos(fA), 0.62, z - 0.3 * Math.sin(fA)), wR: 1, squash: settle(t, WALK1), ...moodAt(t, [[0, 'worried'], [T.casa, 'neutral'], [WALK1, 'worried']]) };
    } else {                                              // adentro del auto
      const cx = carX(t); tmp2.set(cx + SEAT.x, SEAT.y, CARZ + SEAT.z);
      car.wheelS.getWorldPosition(hv);
      p = { x: tmp2.x, y: tmp2.y + hop(t, WALK1 + 0.25, 0.15), z: tmp2.z, face: PI / 2 - 0.25, crouch: 1, lean: 0.05, squash: settle(t, WALK1 + 0.55, 0.12),
        handL: V(hv.x - 0.02, hv.y + 0.08, hv.z + 0.12), handR: V(hv.x - 0.02, hv.y + 0.08, hv.z - 0.12), wL: 1, wR: 1,
        look: t < DRIVE0 + 0.4 ? V(tmp2.x + 1.2, 1.4, 6) : V(tmp2.x + 3, 1.3, 0), ...moodAt(t, [[0, 'worried'], [DRIVE0 + 0.2, 'effort']]) };
    }
  } else if (t >= c[6] && t < c[9]) {                     // hotel de Harrogate: en el sillón, con el diario
    const x = AHX + 0.02, z = AHZ + 0.05, reading = t < c[8] - 0.1;
    p = { x, z, y: 0.06, face: AHF, crouch: 1, lean: -0.05, squash: breathe(t, 1),
      handL: reading ? V(x - 0.12, 0.9, z + 0.45) : V(x - 0.32, 0.72, z + 0.1), handR: reading ? V(x + 0.34, 0.9, z + 0.3) : t > T.planeo - 0.2 ? V(x + 0.2, 1.22, z + 0.38) : V(x + 0.3, 0.72, z + 0.05), wL: 1, wR: 1,
      look: reading ? (t < T.hotel + 0.6 ? V(x + 0.1, 0.95, z + 0.5) : V(x + 0.4, 1.45, 9)) : t < T.memoria - 0.2 ? V(AHX + 1.1, 1.6, 0.0) : t < T.otros ? V(x - 0.2, 2.2, 0.5) : V(x + 0.4, 1.45, 9),
      ...moodAt(t, [[0, 'neutral'], [T.hotel + 0.6, 'surprised'], [T.harrogate + 0.6, 'neutral'], [c[8], 'worried'], [T.memoria, 'surprised'], [T.otros + 0.2, 'neutral'], [T.planeo, 'sly']]) };
    herPaper.visible = reading;
    if (reading) { herPaper.position.set(x + 0.1 + 0.42 * Math.sin(AHF) * 0.3, 0.9, z + 0.4); herPaper.rotation.set(-0.55, AHF - 0.15, 0.03 * Math.sin(t * 1.3)); }
  } else if (t >= c[9]) {                                 // estudio otra vez: la autobiografía y el secreto
    const shh = t > c[10] + 0.2 && t < T.tumba + 0.4;
    p = { x: AGX, z: 0, y: 0.09, face: AGF, crouch: 1, lean: 0.12, squash: breathe(t),
      handL: t > T.autobio - 0.4 && t < c[10] ? V(SX + 0.5, DESK.top + 0.12 + 0.04 * Math.sin(t * 6), 0.3) : V(AGX + 0.3, 1.0, 0.35), wL: 1,
      handR: shh ? tmp2.copy(head.a).addScaledVector(fwd(AGF - 0.35), 0.36).add(V(0, -0.1, 0)) : talk(t, AGX + 0.1, 0, 1), wR: 1,
      look: t > T.autobio - 0.4 && t < T.menciona ? V(SX + 0.45, DESK.top, 0.3) : V(AGX + 0.4, 1.45, 9),
      ...moodAt(t, [[0, 'neutral'], [T.menciona, 'sly'], [c[10] + 0.2, 'sly'], [T.tumba + 0.4, 'happy']]) };
  } else { agatha.root.visible = false; return; }
  agatha.pose(alive({ blink: blinkAt(t, 0), ...p }, t, 0));
  if (scaleK < 1) { agatha.root.scale.multiplyScalar(Math.max(scaleK, 0.001)); agatha.root.updateMatrixWorld(true); }
  agatha.head.getWorldPosition(head.a);
}
const suitcase = new THREE.Group(); scene.add(suitcase); block(suitcase, 0x8a5a33, -0.12, 0.12, -0.2, 0, 0.05, -0.05, 0.01);
{ const hd = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 4, 10, PI), INK); suitcase.add(hd); }

function posePolice(t) {
  const on = t >= c[3] && t < c[5]; cop1.root.visible = cop2.root.visible = on; boat.visible = on; pole.visible = on;
  boat.position.set(LKX + 0.2, 0.0 + 0.03 * Math.sin(t * 1.6), -1.0); boat.rotation.z = 0.03 * Math.sin(t * 1.3); boat.rotation.y = 0.15;
  if (!on) return;
  const dr = (t - T.dragan) * 1.3;
  const tipX = LKX + 1.25 + 0.15 * Math.sin(t * 1.4), tipY = -0.3, tipZ = -0.65;
  cop1.pose(alive({ x: LKX - 0.35, y: boat.position.y - 0.12, z: -1.0, face: 0.9, crouch: 1, squash: breathe(t, 2),
    handL: V(LKX + 0.05, 0.95 + 0.06 * Math.sin(dr), -0.8), handR: V(LKX + 0.35, 0.82 + 0.06 * Math.sin(dr), -0.75), wL: 1, wR: 1,
    look: t < T.pero ? V(tipX, 0.4, 1.2) : V(LKX, 1.45, 9), blink: blinkAt(t, 1),
    ...moodAt(t, [[0, 'effort'], [T.pero, 'worried']]) }, t, 2));
  cop2.pose(alive({ x: LKX + 0.75, y: boat.position.y - 0.12, z: -1.15, face: -0.4, crouch: 1, squash: breathe(t, 3),
    handL: V(LKX + 0.5, 0.75, -0.8), handR: V(LKX + 1.05, 0.75 + 0.1 * Math.sin(t * 3), -0.75), wL: 0.8, wR: 0.8,
    look: t < T.pero ? V(tipX, 0.4, 1.5) : V(LKX + 0.8, 1.45, 9), blink: blinkAt(t, 2),
    ...moodAt(t, [[0, 'neutral'], [T.nada, 'worried']]) }, t, 3));
  cop1.head.getWorldPosition(head.c1); cop2.head.getWorldPosition(head.c2);
  placeLine(pole, V(LKX - 0.05, 1.05 + 0.06 * Math.sin(dr), -0.85), V(tipX, tipY, tipZ));
  ripples.forEach((m, i) => { const u = ((t * 0.6 + i / 3) % 1); m.visible = true; m.position.set(tipX - 0.15, 0.02, tipZ + 0.05); m.scale.set(0.5 + 2.2 * u, 0.5 + 2.2 * u, 1); m.material.opacity = 0.6 * (1 - u); });
}

function poseSearch(t) {
  const on = t >= c[4] - 0.3 && t < c[5];
  searchers.forEach(({ tt, L, dir }, i) => { tt.root.visible = on; L.visible = on; if (!on) return; tt.hand(1, hv); L.position.copy(hv).add(tmp.set(0, -0.02, 0)); L.rotation.z = 0.15 * Math.sin(t * 5 + i); L.userData.gl.material.opacity = 0.5 + 0.12 * Math.sin(t * 9 + i * 2); });
  handler.root.visible = on; leash.visible = on;
  dogs.forEach((d, i) => { d.g.visible = on; if (!on) return;
    const x0 = NX + 3.2 + i * 1.1, x = x0 + 0.35 * Math.sin(t * 0.9 + i * 2), z = -0.6 - i * 0.55;
    d.g.position.set(x, 0, z); d.g.rotation.y = Math.cos(t * 0.9 + i * 2) > 0 ? -0.3 : PI + 0.3;
    const sniff = Math.max(0, Math.sin(t * 7 + i)); d.head.position.set(0.36, 0.5 - 0.1 * sniff, 0); d.head.rotation.z = -0.4 - 0.2 * sniff;
    d.legs.forEach((lg, j) => { lg.rotation.z = 0.5 * Math.sin(t * 9 + (j % 2 ? PI : 0) + (j > 1 ? PI / 2 : 0)); });
    d.tail.rotation.x = 0.5 * Math.sin(t * 12 + i); d.g.position.y = 0.02 * Math.abs(Math.sin(t * 9 + i)); });
  if (on) {
    const hx = NX + 2.5;
    handler.pose(alive({ x: hx, z: -0.9, face: 0.6, squash: breathe(t, 4), handR: V(hx + 0.35, 0.95, -0.6), wR: 1, look: dogs[0].g.position, blink: blinkAt(t, 3), ...moodAt(t, [[0, 'neutral'], [T.perros, 'surprised']]) }, t, 4));
    handler.hand(1, hv); dogs[0].head.getWorldPosition(tmp2); placeLine(leash, hv, tmp2.clone().add(V(0, -0.08, 0)));
  }
  const pOn = t >= c[4] + 1.6 && t < c[5]; plane.visible = pOn;
  if (pOn) { const u = t - T.aviones; plane.position.set(NX + 4.4 + 2.2 * u, 3.7 + 0.15 * Math.sin(t * 1.5), -3.2); plane.rotation.z = 0.05 * Math.sin(t * 1.2); plane.rotation.x = 0.08 * Math.sin(t * 0.9); plane.userData.prop.rotation.x = t * 40; }
}

function poseParlor(t) {
  const on = t >= c[5] && t < c[6]; doyle.root.visible = medium.root.visible = on; glove.visible = on; sherIcon.visible = false;
  papers.forEach((m, i) => { const t0 = c[5] + 0.05 + i * 0.5, s = on ? back(lin(t, t0, t0 + 0.35)) : 0; m.visible = s > 0.01; m.scale.setScalar(Math.max(s, 0.001));
    const spin = (1 - prog(t, t0, t0 + 0.4)) * 4 * PI;
    m.position.set(PX - 1.55 + [-0.55, 0.45, -0.05][i], 1.55 + [0.15, 0.05, -0.15][i] + 0.02 * Math.sin(t * 2 + i), -0.9 + i * 0.12); m.rotation.set(0, 0, spin + [-0.12, 0.1, 0.03][i]); });
  if (!on) return;
  const DX = PX - 0.35, MX = TBX + 0.7, give0 = T.lleva - 0.05, give1 = T.guante + 0.35, giveU = prog(t, give0, give1);
  doyle.pose(alive({ x: DX, z: 0.15, face: t < T.lleva - 0.2 ? 0.35 : 0.75, squash: breathe(t, 5), y: hop(t, T.sherlock, 0.08),
    handL: talk(t, DX, 0.15, -1, 1), wL: t < T.lleva ? 0.8 : 0.3,
    handR: t < give0 ? V(DX + 0.28, 1.05, 0.45) : V(lerp(DX + 0.28, TBX + 0.15, giveU), lerp(1.05, 1.08, giveU), lerp(0.45, 0.25, giveU)), wR: t < T.medium + 0.6 ? 1 : 0.2,
    look: t < T.lleva - 0.2 ? V(DX + 0.3, 1.45, 9) : V(MX, 1.4, -0.2), blink: blinkAt(t, 5),
    ...moodAt(t, [[0, 'neutral'], [T.arthur, 'happy'], [T.lleva - 0.2, 'neutral'], [T.medium, 'surprised']]) }, t, 5));
  doyle.head.getWorldPosition(head.d);
  const recv = t > give1;
  medium.pose(alive({ x: MX, y: 0.08, z: -0.25, face: -0.75, crouch: 1, squash: breathe(t, 6),
    handL: recv ? V(MX - 0.32, 1.25, -0.0) : V(TBX + 0.14, 1.0 + 0.04 * Math.sin(t * 3), 0.15), wL: 1,
    handR: V(TBX + 0.32, 1.02 + 0.04 * Math.sin(t * 3 + 1), 0.05), wR: 1,
    look: t < T.medium - 0.3 ? V(TBX, 0.95, 0.05) : t < T.medium + 0.5 ? V(MX - 0.3, 1.5, 9) : V(TBX, 1.0, 0.05), blink: blinkAt(t, 6) * (t > T.medium - 0.3 && t < T.medium + 0.6 ? 0 : 1),
    ...moodAt(t, [[0, 'sly'], [T.lleva, 'neutral'], [T.medium - 0.2, 'surprised']]) }, t, 6));
  medium.head.getWorldPosition(head.m);
  if (!recv) { doyle.hand(1, glove.position); glove.position.add(tmp.set(0.02, 0.07, 0.03)); glove.rotation.set(0, 0.3, -0.3 + 0.2 * Math.sin(t * 2)); }
  else { medium.hand(0, glove.position); glove.position.add(tmp.set(0, 0.08, 0.04)); glove.rotation.set(0, -0.4, 0.15 * Math.sin(t * 3)); }
  const sk = popIn(t, T.sherlock - 0.15, T.lleva); sherIcon.visible = sk > 0.01; sherIcon.scale.setScalar(Math.max(sk, 0.001)); sherIcon.position.copy(head.d).add(tmp.set(0.55, 0.45 + 0.03 * Math.sin(t * 3), 0.2)); sherIcon.rotation.z = 0.1 * Math.sin(t * 2);
  const glowK = 0.6 + 0.25 * Math.sin(t * 4) + 0.6 * win(t, T.medium - 0.2, c[6], 0.3); crystal.userData.gl.material.opacity = Math.min(glowK, 1); crystal.userData.gl.scale.setScalar(1 + 0.8 * win(t, T.medium - 0.2, c[6], 0.3)); crystal.userData.pl.intensity = 3 + 4 * win(t, T.medium - 0.2, c[6], 0.3);
}

function poseHotel(t) {
  const on = t >= c[6] && t < c[9]; clerk.root.visible = banjoMan.root.visible = banjo.visible = on; doctor.root.visible = docBag.visible = on && t >= c[8] - 0.6;
  if (!on) return;
  const cx = DSK.x0 + 0.42;
  clerk.pose(alive({ x: cx, z: -1.15, face: -0.25, squash: breathe(t, 7), handL: t > c[7] && t < c[8] ? V(REGX + 0.2, DSK.top + 0.1, REGZ - 0.1) : V(cx - 0.3, 1.1, -0.75), wL: 0.9, handR: talk(t, cx, -1.15, 1, 2), wR: t > T.registrada ? 0.7 : 0.3,
    look: t > c[7] && t < T.apellido ? V(REGX, DSK.top, REGZ) : t < c[8] ? V(AHX, 1.2, AHZ) : V(cx + 0.3, 1.45, 9), blink: blinkAt(t, 7),
    ...moodAt(t, [[0, 'neutral'], [T.registrada, 'sly'], [T.apellido, 'surprised'], [c[8], 'neutral']]) }, t, 7));
  clerk.head.getWorldPosition(head.cl);
  const bx = HT - 2.8, bz = -0.9, strum = Math.sin(t * 14);
  banjoMan.pose(alive({ x: bx, z: bz, face: 0.45, squash: breathe(t, 8), y: 0.01 * Math.abs(strum), handL: V(bx - 0.28, 1.2, bz + 0.3), handR: V(bx + 0.08, 0.86 + 0.04 * strum, bz + 0.32), wL: 1, wR: 1,
    look: V(bx + 0.5, 1.4, 4), blink: blinkAt(t, 8), mood: 'happy' }, t, 8));
  banjo.position.set(bx - 0.05, 0.85, bz + 0.3); banjo.rotation.set(0, 0.45, 0.9);
  if (doctor.root.visible) {
    const dx0 = AHX + 2.4, dx1 = AHX + 0.95, arrive = c[8] + 0.4;
    const p = t < arrive ? { ...go(t, c[8] - 0.6, arrive, dx0, dx1, 0.42), z: 0.2 } : { x: dx1, z: 0.2, face: -0.75, squash: settle(t, arrive) * breathe(t, 9),
      handL: talk(t, dx1, 0.2, -1, 3), wL: t < T.otros ? 0.8 : 0.2, look: t < T.memoria ? head.a : V(dx1, 1.45, 9),
      ...moodAt(t, [[0, 'neutral'], [T.memoria, 'worried'], [T.otros, 'sly']]) };
    doctor.pose(alive({ blink: blinkAt(t, 9), handR: V((p.x || dx1) + 0.3, 0.75, 0.3), wR: 1, ...p }, t, 9)); doctor.head.getWorldPosition(head.doc);
    doctor.hand(1, docBag.position); docBag.rotation.y = 0.3;
  }
}

// =====================================================================================
// CUADRO
// =====================================================================================
function frame(t) {
  // niebla del aire: solo en Newlands
  scene.fog = t >= c[2] && t < c[5] ? fogObj : null;
  // auto (primero: Agatha se sienta en él)
  if (t < c[2]) { const x = carX(t); car.g.position.set(x, 0, CARZ); car.g.rotation.set(0, 0, 0); car.wheels.forEach(w => { w.userData.spin.rotation.z = -(x - CAR0) / 0.34; }); car.bonnet.rotation.x = 0; car.spill.visible = false;
    car.g.position.y = 0.015 * Math.sin(t * 22) * (t > DRIVE0 ? 1 : 0); }
  else { car.g.position.set(NX, 0, 0); car.g.rotation.set(0, -0.12, -0.05); car.bonnet.rotation.x = -1.15; car.spill.visible = true; car.wheels.forEach(w => { w.userData.spin.rotation.z = 0; }); }
  const lampsOn = t > T.auto - 0.6 || t >= c[2]; car.lamps.forEach(l => { l.lens.material.color.set(lampsOn ? 0xfff1b0 : 0x8a8a7a); l.gl.visible = lampsOn; l.gl.material.opacity = 0.6 + 0.1 * Math.sin(t * 11); });
  car.beams.forEach(b => { b.visible = lampsOn; b.material.opacity = 0.32 + 0.05 * Math.sin(t * 7); }); car.headLight.intensity = lampsOn ? 5 : 0;
  poseAgatha(t); posePolice(t); poseSearch(t); poseParlor(t); poseHotel(t);
  flames.forEach(f => { const fl = 0.86 + 0.1 * Math.sin(t * 17 + f.k) + 0.06 * Math.sin(t * 29 + f.k * 2);
    if (f.fo) { f.fo.scale.set(1, fl, 1); f.fi.scale.set(1, 0.9 + 0.2 * Math.sin(t * 23 + f.k), 1); f.g.rotation.z = 0.06 * Math.sin(t * 7 + f.k); }
    f.gl.material.opacity = 0.45 + 0.15 * fl; if (f.pl) f.pl.intensity = f.base * fl; });
  fireLight.intensity = 3.5 + 0.8 * Math.sin(t * 13) + 0.4 * Math.sin(t * 31);
  stars.forEach(s => s.scale.setScalar(0.7 + 0.3 * Math.sin(t * 3 + s.userData.tw)));
  fogs.forEach(m => { const d = m.userData, u = ((t * d.sp + d.x0) % d.span); m.position.set(d.cx - d.span / 2 + u, d.y + 0.08 * Math.sin(t * 0.7 + d.k), d.z); });
  reeds.forEach(r => { r.rotation.z = 0.08 * Math.sin(t * 1.4 + r.userData.k); });
  bushes.forEach((b, i) => { b.rotation.z = 0.03 * Math.sin(t * 1.6 + i); });
  studyHand.rotation.z = -t * 0.6;
  steam.forEach((m, i) => { const u = (t * 0.5 + i / 3) % 1; m.position.set(SX + 0.4 + 0.03 * Math.sin(t * 3 + i), DESK.top + 0.12 + 0.3 * u, -0.3); m.scale.setScalar(0.6 + u); m.material.opacity = 0.5 * (1 - u); });
  // máquina de escribir: papel y carro
  const typed = t < c[1] ? 6 + t * 7 : 6 + c[1] * 7;
  drawPaper(Math.min(typed, 160)); { const lp = ((((typed - 10) / 20) % 1) + 1) % 1; carriage.position.x = 0.1 - 0.2 * lp; }
  // valija en la mano de Agatha (en la casa)
  suitcase.visible = t >= c[1] && t < WALK1 + 0.25;
  if (suitcase.visible) { agatha.hand(1, suitcase.position); suitcase.rotation.y = agatha.root.rotation.y; }
  // autobiografía
  const bk = t >= c[9] ? back(lin(t, c[9], c[9] + 0.35)) : 0; book.visible = bk > 0.01; book.scale.setScalar(Math.max(bk, 0.001));
  flip.rotation.z = t < T.autobio ? 0 : PI * Math.min(1, ((t - T.autobio) * 1.6) % 1.0001) * (t < T.menciona - 0.2 ? 1 : 0);
  flip.visible = t > T.autobio && t < T.menciona - 0.2;
  { const rk = popIn(t, T.menciona - 0.1, END + 1); ring1926.visible = rk > 0.01 && t < c[10] + 0.6; ring1926.scale.set(1.3 * Math.max(rk, 0.001), 0.6 * Math.max(rk, 0.001), 1); }
  // hotel: calendario
  { const u = prog(t, c[6] + 0.1, T.hotel - 0.15), d = 3 + Math.floor(u * 11 + 1e-6); setCal(t < c[6] ? 3 : Math.min(d, 14));
    const fu = (u * 11) % 1; flyPage.visible = t >= c[6] + 0.1 && u < 1; setFly(Math.max(3, d - 1));
    flyPage.position.set(CALX + 1.6 * fu, CALY + 0.9 * fu, -1.82 + 1.2 * fu); flyPage.rotation.set(-1.2 * fu, 0.9 * fu, -1.8 * fu); flyPage.material.opacity = Math.max(0, 1 - 1.6 * fu); }
  // registro: anillo rojo en "Neele"
  { const rk = popIn(t, T.apellido - 0.1, c[8]); neeleRing.visible = rk > 0.01; neeleRing.scale.set(1.15 * rk, 0.42 * rk, rk); }
  pen.rotation.y = 0.2 * Math.sin(t * 2);
  { const fk = t >= c[7] ? back(lin(t, T.amante - 0.25, T.amante + 0.1)) : 0; frameP.scale.setScalar(t >= c[6] && t < c[9] ? 0.3 + 0.7 * fk : 1); frameP.rotation.y = -0.35 + 0.05 * Math.sin(t * 1.5); }
  // mapa y globo
  { const mk = t >= c[8] ? popIn(t, T.otros - 0.05, c[9]) : 0; mapCard.visible = mk > 0.01; mapCard.scale.setScalar(Math.max(mk, 0.001));
    const MX0 = AHX - 1.05, MY0 = 1.75, MZ0 = 0.35; mapCard.position.set(MX0, MY0 + 0.02 * Math.sin(t * 2), MZ0); mapCard.rotation.set(0, 0.35, -0.04 + 0.02 * Math.sin(t * 1.5));
    const A = mapCard.localToWorld(V(0.02, -0.38, 0.01)), B = mapCard.localToWorld(V(-0.02, 0.18, 0.01));
    pinA.visible = pinB.visible = mapCard.visible; pinA.position.copy(A); pinB.position.copy(B); pinA.rotation.y = pinB.rotation.y = 0.35;
    const dk = prog(t, T.otros + 0.3, T.planeo + 0.3);
    dashes.forEach((m, i) => { const u = (i + 1) / 8; m.visible = mapCard.visible && u < dk; m.position.lerpVectors(A, B, u).add(tmp.set(0.04 * Math.sin(u * PI * 2), 0, 0.002)); m.rotation.y = 0.35; }); }
  { const bk2 = t >= c[8] ? popIn(t, T.memoria - 0.25, T.otros + 0.1) : 0; bubble.visible = bk2 > 0.01; bubble.scale.setScalar(Math.max(bk2, 0.001));
    bubble.position.copy(head.a).add(tmp.set(-0.55, 0.62 + 0.03 * Math.sin(t * 2.5), 0.25)); bubble.rotation.z = 0.04 * Math.sin(t * 2);
    bubbleImg.material.opacity = 1 - 0.75 * prog(t, T.memoria + 0.1, T.memoria + 0.6);
    bubbleDots.forEach((m, i) => { m.visible = bubble.visible; m.position.copy(head.a).add(tmp.set(-0.22 - i * 0.12, 0.3 + i * 0.12, 0.3)); m.scale.setScalar(Math.max(bk2, 0.001)); }); }
  chand.rotation.y = 0.1 * Math.sin(t * 0.6);
  palms.forEach((p, i) => { p.rotation.z = 0.02 * Math.sin(t * 1.2 + i); });

  // signos
  const qOn = (t < c[1] ? popIn(t, T.nunca - 0.05, c[1]) : 0) + (t >= c[3] && t < c[4] ? popIn(t, T.nada - 0.1, c[4]) : 0) + (t >= c[8] && t < c[9] ? popIn(t, T.memoria + 0.3, T.otros) : 0) + (t >= c[10] ? popIn(t, T.propio - 0.1, END + 2) : 0);
  const qAt = t < c[1] ? tmp2.set(AGX, 1.0, 0) : t < c[4] ? head.c1 : t < c[9] ? bubble.position : head.a;
  qMarks.forEach((m, i) => k.glyphAt(m, qAt, [-0.42, 0, 0.42][i], (t >= c[8] && t < c[9] ? 0.05 : 0.5) + [0, 0.16, 0][i] + 0.04 * Math.sin(t * 5 + i), Math.max(qOn, 0), 0.15 * Math.sin(t * 4 + i)));
  k.glyphAt(bang, t < c[6] ? head.c2 : head.cl, 0.05, 0.62, (t >= c[3] && t < c[4] ? popIn(t, T.pero - 0.05, T.nada) : 0) + (t >= c[7] && t < c[8] ? popIn(t, T.apellido, T.amante - 0.2) : 0), 0.1 * Math.sin(t * 8));
  k.glyphAt(heart, frameP.position, 0, 0.5 + 0.03 * Math.sin(t * 4), t >= c[7] && t < c[8] ? popIn(t, T.amante + 0.1, c[8]) * (0.85 + 0.15 * Math.sin(t * 8)) : 0, 0);
  sparks.forEach((m, i) => { const on = t < c[1] ? popIn(t, T.desap, T.once) : t >= c[5] && t < c[6] ? popIn(t, T.medium - 0.1, c[6]) : 0;
    const at0 = t < c[1] ? tmp.set(AGX, 1.1, 0.1) : tmp.set(TBX, 1.05, 0.1), a = i * PI / 3 + t * 1.5;
    k.glyphAt(m, at0, 0.45 * Math.cos(a), 0.35 * Math.sin(a), on * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
  zzz.forEach((m, i) => { const on = t >= c[5] && t < c[6] ? popIn(t, T.guante, c[6]) : 0, u = (t * 0.7 + i / 3) % 1; k.glyphAt(m, crystal.position, -0.1 + 0.25 * u, 0.4 + 0.5 * u, on * Math.sin(PI * u), 0.3 * Math.sin(t * 3 + i)); });
  puffA(t, T.desap + 0.1, AGX - 0.1, 0.1, 1, 0.8); puffB(t, DRIVE0, CAR0 - 1.6, CARZ, -1); puffC(t, DRIVE0 + 0.6, CAR0 - 0.4, CARZ, -1); puffD(t, WALK1 + 0.3, CAR0 - 0.2, CARZ + 0.6, 1, 0.5);
}
const fogObj = new THREE.Fog(0x7a80a6, 7, 30);

// =====================================================================================
// CÁMARA
// =====================================================================================
const RX0 = HT + 1.75;
k.shots([
  { t: 0, pos: [SX + 0.1, 2.0, 6.6], look: [SX + 0.1, 1.3, 0] },
  { t: T.agatha - 0.2, pos: [AGX + 0.25, 1.45, 2.4], look: [AGX + 0.05, 1.35, 0] },
  { t: T.reina - 0.1, pos: [SX + 0.45, 1.4, 1.9], look: [SX - 0.15, 1.05, 0] },
  { t: T.desap - 0.25, pos: [AGX + 0.35, 1.6, 3.4], look: [AGX + 0.2, 1.2, 0] },
  { t: T.once - 0.1, pos: [SX + 0.6, 2.0, 4.3], look: [SX + 0.9, 1.75, -1.2] },
  { t: T.nunca - 0.1, pos: [AGX + 0.2, 1.35, 2.6], look: [AGX, 0.95, 0] },
  { t: c[1], pos: [HOUSE_DOOR + 0.4, 1.7, 3.4], look: [HOUSE_DOOR + 0.2, 1.35, -2.0], cut: true },
  { t: T.sale - 0.1, pos: [HOUSE_DOOR + 0.9, 1.6, 3.9], look: [HOUSE_DOOR + 0.6, 1.25, -0.6], glide: true },
  { t: T.auto - 0.4, pos: [CAR0 + 0.3, 1.9, 5.8], look: [CAR0 + 0.3, 1.0, CARZ] },
  { t: T.vuelve - 0.3, pos: [CAR0 + 2.5, 1.9, 6.2], look: [CAR0 + 4.5, 1.0, CARZ] },
  { t: T.vuelve + 0.35, pos: [HX + 0.2, 2.1, 6.4], look: [HX - 0.4, 1.4, -2.0] },
  { t: c[2], pos: [NX - 1.0, 1.8, 5.6], look: [NX + 0.2, 0.8, 0], cut: true },
  { t: T.abandonado - 0.1, pos: [NX + 1.9, 1.4, 3.6], look: [NX + 0.9, 0.85, 0] },
  { t: T.luces - 0.15, pos: [NX + 2.9, 1.25, 2.2], look: [NX + 1.6, 0.95, 0.1] },
  { t: T.ropa - 0.15, pos: [NX - 0.4, 2.3, 2.4], look: [NX - 0.6, 0.85, 0] },
  { t: c[3], pos: [NX + 4.5, 2.6, 7.2], look: [NX + 6.5, 0.8, -1.6] },
  { t: T.silent - 0.2, pos: [LKX - 1.2, 2.6, 5.4], look: [LKX - 0.3, 0.4, -1.2], glide: true },
  { t: T.dragan - 0.1, pos: [LKX + 0.4, 1.7, 3.4], look: [LKX + 0.4, 0.6, -1.0] },
  { t: T.pero - 0.1, pos: [LKX - 0.2, 1.35, 1.6], look: [LKX - 0.3, 1.05, -1.0] },
  { t: c[4], pos: [NX + 4.5, 2.5, 8.6], look: [NX + 4.5, 1.4, -2.2] },
  { t: T.miles - 0.1, pos: [NX + 3.6, 1.6, 4.6], look: [NX + 3.6, 1.3, -2.2] },
  { t: T.perros - 0.15, pos: [NX + 3.9, 1.35, 3.6], look: [NX + 3.9, 0.6, -0.8] },
  { t: T.aviones - 0.2, pos: [NX + 4.4, 1.9, 5.2], look: [NX + 4.6, 3.8, -4.0] },
  { t: c[5], pos: [PX - 1.55, 1.6, 2.6], look: [PX - 1.55, 1.55, -0.9], cut: true },
  { t: T.cosa - 0.1, pos: [PX - 1.5, 1.6, 1.4], look: [PX - 1.5, 1.6, -0.8] },
  { t: T.arthur - 0.15, pos: [PX - 0.15, 1.6, 3.5], look: [PX - 0.15, 1.3, 0] },
  { t: T.sherlock - 0.15, pos: [PX - 0.1, 1.65, 2.5], look: [PX - 0.1, 1.55, 0] },
  { t: T.lleva - 0.1, pos: [PX + 0.25, 1.85, 4.0], look: [PX + 0.25, 1.1, 0] },
  { t: T.medium - 0.25, pos: [TBX + 0.4, 1.4, 2.3], look: [TBX + 0.4, 1.15, 0] },
  { t: c[6], pos: [CALX, CALY, 0.6], look: [CALX, CALY, -1.84], cut: true },
  { t: T.hotel - 0.1, pos: [HT + 0.4, 2.1, 6.8], look: [HT + 0.4, 1.3, 0] },
  { t: T.harrogate + 0.3, pos: [AHX + 0.35, 1.5, 2.8], look: [AHX + 0.15, 1.15, 0] },
  { t: c[7], pos: [REGX + 0.05, 1.8, 0.9], look: [REGX, DSK.top, REGZ] },
  { t: T.apellido - 0.1, pos: [REGX - 0.1, 1.5, 0.35], look: [REGX - 0.12, DSK.top, REGZ + 0.02] },
  { t: T.amante - 0.25, pos: [DSK.x1 - 0.5, 1.5, 1.4], look: [DSK.x1 - 0.65, 1.2, -0.35] },
  { t: c[8], pos: [AHX + 0.6, 1.7, 3.8], look: [AHX + 0.6, 1.2, 0] },
  { t: T.memoria - 0.25, pos: [AHX + 0.0, 1.75, 2.7], look: [AHX - 0.2, 1.55, 0] },
  { t: T.otros - 0.1, pos: [AHX - 0.5, 1.6, 3.4], look: [AHX - 0.5, 1.4, 0] },
  { t: T.planeo - 0.1, pos: [AHX + 0.25, 1.35, 1.95], look: [AHX + 0.05, 1.2, 0] },
  { t: c[9], pos: [AGX + 0.3, 1.5, 2.6], look: [AGX + 0.1, 1.3, 0], cut: true },
  { t: T.autobio - 0.25, pos: [SX + 0.55, 1.75, 1.3], look: [SX + 0.42, DESK.top, 0.22] },
  { t: T.menciona - 0.2, pos: [SX + 0.5, 1.4, 0.8], look: [SX + 0.48, DESK.top, 0.18] },
  { t: c[10], pos: [AGX + 0.25, 1.45, 2.1], look: [AGX + 0.05, 1.38, 0] },
  { t: T.propio - 0.1, pos: [SX + 0.1, 2.0, 5.4], look: [SX - 0.1, 1.3, 0] },
]);
k.follow(t => t < c[2] ? head.a : t < c[5] ? head.c1 : t < c[6] ? head.d : head.a);

// =====================================================================================
// CARTELES
// =====================================================================================
const at3 = (v, dy) => () => tmp2.copy(v).setY(v.y + dy);
tag({ text: 'Inglaterra, 1926', big: true, off: BIG, from: 0.15, to: T.agatha - 0.1 });
tag({ text: 'Agatha Christie', at: at3(head.a, 0.45), off: [0, -200], from: T.agatha, to: T.reina - 0.1 });
tag({ text: 'La reina del misterio', big: true, off: BIG, from: T.reina, to: T.desap - 0.2 });
tag({ text: '¡Desaparece!', big: true, off: BIG, from: T.desap + 0.05, to: T.once - 0.1 });
tag({ text: '11 días', big: true, off: BIG, from: T.once, to: T.nunca - 0.1 });
tag({ text: '¿Por qué?', big: true, off: BIG, from: T.nunca, to: c[1] });
tag({ text: '3 de diciembre', big: true, off: BIG, from: c[1] + 0.1, to: T.auto - 0.4 });
tag({ text: 'Su Morris Cowley', at: () => tmp2.set(CAR0 + 0.3, 1.5, CARZ), off: [0, -240], from: T.auto - 0.3, to: T.vuelve - 0.3 });
tag({ text: 'No vuelve', big: true, off: BIG, from: T.vuelve, to: c[2] });
tag({ text: 'Newlands Corner', big: true, off: BIG, from: c[2] + 0.1, to: T.abandonado - 0.1 });
tag({ text: 'Abandonado', big: true, off: BIG, from: T.abandonado, to: T.luces - 0.2 });
tag({ text: 'Luces prendidas', at: () => tmp2.set(NX + 1.5, 1.15, 0.2), off: [-80, -260], from: T.luces, to: T.ropa - 0.2 });
tag({ text: 'Su ropa adentro', at: () => tmp2.set(NX - 0.7, 1.05, 0.1), off: [60, -280], from: T.ropa, to: c[3] });
tag({ text: 'Silent Pool', big: true, off: BIG, from: T.silent - 0.05, to: T.dragan - 0.1 });
tag({ text: 'Lo dragan', at: () => tmp2.set(LKX + 1.2, 0.3, -0.65), off: [80, -300], from: T.dragan, to: T.pero - 0.1 });
tag({ text: 'Nada', big: true, off: BIG, from: T.nada - 0.05, to: c[4] });
tag({ text: '+1.000 policías', big: true, off: BIG, from: c[4] + 0.1, to: T.miles - 0.1 });
tag({ text: 'Miles de voluntarios', big: true, off: BIG, from: T.miles, to: T.perros - 0.15 });
tag({ text: 'Perros', at: () => dogs[0].g.position, off: [40, -260], from: T.perros, to: T.aviones - 0.2 });
tag({ text: '¡Y aviones!', big: true, off: BIG, from: T.aviones, to: c[5] });
tag({ text: 'En todos los diarios', big: true, off: BIG, from: c[5] + 0.15, to: T.arthur - 0.15 });
tag({ text: 'Arthur Conan Doyle', at: at3(head.d, 0.45), off: [-40, -200], from: T.arthur, to: T.sherlock - 0.15 });
tag({ text: 'Creador de Sherlock Holmes', big: true, off: BIG, from: T.sherlock, to: T.lleva - 0.1 });
tag({ text: 'Un guante de ella', at: () => glove.position, off: [-60, -260], from: T.guante - 0.1, to: T.medium - 0.25 });
tag({ text: 'Un médium', at: at3(head.m, 0.45), off: [60, -200], from: T.medium - 0.1, to: c[6] });
tag({ text: '11 días después', big: true, off: BIG, from: c[6] + 0.1, to: T.hotel - 0.15 });
tag({ text: 'Harrogate', big: true, off: BIG, from: T.hotel, to: T.tresc - 0.1 });
tag({ text: 'A más de 300 km', big: true, off: BIG, from: T.tresc, to: c[7] });
tag({ text: 'Otro nombre', big: true, off: BIG, from: c[7] + 0.1, to: T.apellido - 0.1 });
tag({ text: '“Neele”', big: true, off: BIG, from: T.apellido, to: T.amante - 0.25 });
tag({ text: 'Nancy Neele', at: () => tmp2.copy(frameP.position).add(V(0.12, 0.38, 0)), off: [120, -220], from: T.amante, to: c[8] });
tag({ text: '¿Amnesia?', big: true, off: BIG, from: T.memoria - 0.2, to: T.otros - 0.1 });
tag({ text: '¿Un plan?', big: true, off: BIG, from: T.otros + 0.1, to: c[9] });
tag({ text: 'Su autobiografía', at: () => tmp2.copy(book.position).add(V(0, 0.12, 0)), off: [0, -300], from: T.autobio, to: T.menciona - 0.2 });
tag({ text: 'Ni una palabra', big: true, off: BIG, from: T.menciona - 0.1, to: c[10] });
tag({ text: '¿Amnesia o plan?', big: true, off: BIG, from: T.propio, to: END + 1 });

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.5);
for (let i = 0; i < 5; i++) sfx(0.3 + i * 0.28, 'tap', 0.35);
sfx(T.desap, 'riser_to', 0.9); sfx(T.desap + 0.05, 'puff', 0.8); sfx(T.once, 'boom', 0.45);
sfx(WALK1 + 0.3, 'thud', 0.5); sfx(DRIVE0, 'roll', 0.5);
sfx(c[2], 'riser_to', 0.9); sfx(c[2], 'boom', 0.45);
sfx(T.dragan, 'splash', 0.6); sfx(T.nada - 0.05, 'thud', 0.5);
sfx(T.aviones, 'whoosh', 0.7);
sfx(c[5] + 0.05, 'whoosh', 0.5); sfx(c[5] + 0.55, 'whoosh', 0.4); sfx(c[5] + 1.05, 'whoosh', 0.4);
sfx(T.medium - 0.2, 'riser_to', 0.9); sfx(T.medium - 0.15, 'boom', 0.4);
sfx(T.hotel - 0.1, 'riser_to', 0.9); sfx(T.hotel - 0.1, 'boom', 0.5);
sfx(T.apellido, 'riser_to', 1); sfx(T.apellido, 'boom', 0.55);
sfx(T.planeo, 'tap', 0.6);
sfx(T.menciona - 0.1, 'thud', 0.5);
sfx(T.propio, 'riser_to', 1); sfx(T.propio, 'boom', 0.6);

k.run(frame);
