// Episodio (misterios): el incidente del Paso Diátlov (feb-1959). Nueve excursionistas cortan su carpa desde
// adentro y huyen descalzos; bajan hasta un pino; los rescatistas hallan la carpa vacía; fracturas; "fuerza natural"
// y teorías; 2021: la avalancha de placa de Gaume y Puzrin (corte en la ladera + nieve del viento); no explica todo.
// Decorados lado a lado en x:
//   -50 SENDERO (Urales al atardecer)   0 CAMPAMENTO (ladera de noche / de día en el rescate)   40 PINO (borde del bosque)
//   80 OFICINA (la investigación de 1959)   120 LABORATORIO (2021, la simulación)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture } from '/lib/decor.js';
import { rng, gradientTex } from '/lib/kit.js';

const NIGHT = [[0, '#070b24'], [0.45, '#16204a'], [0.8, '#2e3a6e'], [1, '#56608e']];
const k = await setup('dyatlov', { sky: NIGHT, light: { ambient: 1.25, sun: 1.3 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const SKY = { night: scene.background, dusk: gradientTex([[0, '#2a2560'], [0.45, '#6a4a86'], [0.78, '#d77f86'], [1, '#f6b884']]),
  day: gradientTex([[0, '#6aa6dc'], [0.6, '#bcdcf2'], [1, '#eef4fb']]) };
const amb = scene.children.find(o => o.isAmbientLight);
const TX = -50, CX = 0, PX = 40, OX = 80, LX = 120;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0), hv = V(0, 0, 0);

// ---------------- tiempos ----------------
const T = {
  excurs: at('excursionistas'), cortan: at('cortan'), adentro: at('adentro'), huyen: at('huyen'), descalzos: at('descalzos'),
  vuelve: at('vuelve', c[1]), vida: at('vida', c[1]), nadie1: at('nadie', c[1]), sabe1: at('sabe', c[1]), hizo: at('hizo', c[1]), salir: at('salir', c[1]),
  febrero: at('febrero', c[2]), urales: at('urales', c[2]), lidera: at('lidera', c[2]), igor: at('igor', c[2]),
  acampan: at('acampan', c[2]), treinta: at('treinta', c[2]),
  noche3: at('noche', c[3]), rajan: at('rajan', c[3]), salen: at('salen', c[3]), medias: at('medias', c[3]),
  kilometro: at('kilometro', c[4]), pino: at('pino', c[4]), bosque: at('bosque', c[4]),
  semanas: at('semanas', c[5]), vacia: at('vacia', c[5]), ninguno: at('muertos', c[5]),
  mayoria: at('mayoria', c[6]), frio: at('frio', c[6]), raro: at('raro', c[6]), tres: at('tres', c[6]), fracturas: at('fracturas', c[6]),
  investig: at('investigacion', c[7]), fuerza: at('fuerza', c[7]), nacen: at('nacen', c[7]), yeti: at('yeti', c[7]), pruebas: at('pruebas', c[7]), militares: at('militares', c[7]),
  cientif: at('cientificos', c[8]), suiza: at('suiza', c[8]), avalancha: at('avalancha', c[8]), placa: at('placa', c[8]),
  cavaron: at('cavaron', c[9]), viento: at('viento', c[9]), horas: at('horas', c[9]),
  bloque: at('bloque', c[10]), camioneta: at('camioneta', c[10]), caer: at('caer', c[10]), heridas: at('heridas', c[10]), simularon: at('simularon', c[10]), frozen: at('frozen', c[10]),
  explica: at('explica', c[11]), paso: at('huyeron', c[11]), nadie: at('nadie', c[11]),
};
const HIT = T.caer + 0.45;
const ESC0 = -0.7, ESC1 = T.salen + 0.2;      // empiezan a salir cuando ya terminó el zoom                 // el bloque cae sobre la carpa

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) { return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); }
function pointsCloud(n, color, size, op = 0.9) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: glowTex, transparent: true, opacity: op, depthWrite: false }));
  m.frustumCulled = false; scene.add(m); return m;
}
/** Cordillera dibujada: picos con nieve, ladera iluminada y contorno de tinta (como en otzi). */
function range(cx, z, w, h, { body = '#2c3466', lit = '#3e4880', snow = '#dfe6ff', seed = 1, peaks = 6, ink = 6, round = false } = {}) {
  return picture(scene, w, h, cx, h / 2 - 0.02, z, (g, W, H) => {
    const r = rng(seed), pts = [[0, H * (0.45 + r() * 0.2)]];
    for (let i = 0; i < peaks; i++) { const x0 = (i + 0.5) / peaks * W + (r() - 0.5) * W / peaks * 0.5; pts.push([x0 - W / peaks * 0.28, H * (0.38 + r() * 0.2)]); pts.push([x0, H * ((round ? 0.12 : 0.02) + r() * 0.25)]); }
    pts.push([W, H * (0.4 + r() * 0.2)]);
    g.fillStyle = body; g.beginPath(); g.moveTo(0, H); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(W, H); g.fill();
    for (let i = 2; i < pts.length - 1; i += 2) {
      const [px, py] = pts[i], [lx, ly] = pts[i - 1], base = H * 0.95;
      g.fillStyle = lit; g.beginPath(); g.moveTo(px, py); g.lineTo(lx, ly); g.lineTo(lx + (px - lx) * 0.3, base); g.lineTo(px, base); g.fill();
      const sh = (Math.min(ly, pts[i + 1][1]) - py) * 0.55, sx = (lx - px) * 0.5, ex = (pts[i + 1][0] - px) * 0.5;
      g.fillStyle = snow; g.beginPath(); g.moveTo(px, py); g.lineTo(px + sx, py + sh); g.lineTo(px + sx * 0.6, py + sh * 0.8); g.lineTo(px + sx * 0.3, py + sh * 1.1); g.lineTo(px, py + sh * 0.85); g.lineTo(px + ex * 0.35, py + sh * 1.15); g.lineTo(px + ex * 0.65, py + sh * 0.8); g.lineTo(px + ex, py + sh); g.closePath(); g.fill();
    }
    g.strokeStyle = '#1e1428'; g.lineWidth = ink; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  }, 512);
}
function snowTex(seed, rx, ry, base = '#dfe6f7') {
  const t = canvasTex(512, 512, (g, W) => { g.fillStyle = base; g.fillRect(0, 0, W, W); const r = rng(seed); for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? '#c3cde8' : '#f4f7ff'; g.beginPath(); g.ellipse(r() * W, r() * W, 6 + r() * 24, 3 + r() * 7, 0, 0, 7); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
function rock(x, y, z, s = 1, { color = 0x5a5f80, snow = true, seed = 1 } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 * s, 0), flat(color)), 0.02); m.scale.set(1.3, 0.75, 1); m.rotation.y = seed; m.receiveShadow = true; g.add(m);
  if (snow) { const sn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 14, 8, 0, 2 * PI, 0, 1.0), flat(0xf3f6ff)), 0.012); sn.scale.set(1.3, 0.55, 1); sn.position.y = 0.17 * s; g.add(sn); }
  return g;
}
/** Pino nevado (más grande y con más detalle que k.tree). */
function snowPine(x, z, h = 3, sway = true) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  block(g, 0x6a4428, -0.08 * h / 3, 0.08 * h / 3, 0, h * 0.3, 0.08 * h / 3, -0.08 * h / 3, 0.016);
  for (let i = 0; i < 4; i++) {
    const r = (0.95 - i * 0.2) * h / 3, y = h * (0.26 + i * 0.18);
    const cn = outlined(new THREE.Mesh(new THREE.ConeGeometry(r, h * 0.3, 14), flat(0x24504a)), 0.022); cn.position.y = y + h * 0.15; g.add(cn);
    const sn = outlined(new THREE.Mesh(new THREE.ConeGeometry(r * 0.62, h * 0.13, 14), flat(0xf1f5ff)), 0.012); sn.position.y = y + h * 0.26; g.add(sn);
  }
  pines.push(g); return g;
}
const pines = [];
function stars(cx, n, seed) {
  const r = rng(seed), geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) pos.set([cx + (r() - 0.5) * 70, 6 + r() * 26, -29 - r() * 2], i * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.22, map: glowTex, transparent: true, depthWrite: false })); scene.add(m); return m;
}

// partículas
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(6), puffD = k.puffs(5), puffE = k.puffs(4), puffF = k.puffs(4);
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.45));
const bang = k.glyph('!', '#ffd23a', 0.5), bang2 = k.glyph('!', '#ffd23a', 0.42);
const flakes = Array.from({ length: 6 }, () => k.glyph('✦', '#dff3ff', 0.3));
const shiver = Array.from({ length: 2 }, () => k.glyph('~', '#cfe8ff', 0.26));

// =====================================================================================
// PERSONAJES
// =====================================================================================
function beanie(toon, color, band) {
  const g = new THREE.Group(); g.rotation.x = -0.18; toon.head.add(g);
  g.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.318, 26, 14, 0, 2 * PI, 0, 1.1), flat(color)), 0.016));
  const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.045, 8, 28), flat(band)), 0.01); rim.rotation.x = PI / 2; rim.position.y = 0.14; g.add(rim);
  const pom = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), flat(band)), 0.012); pom.position.y = 0.33; g.add(pom);
  return g;
}
/** Gorro de piel con orejeras (los rescatistas). */
function ushanka(toon, color, fur) {
  const g = new THREE.Group(); g.rotation.x = -0.12; toon.head.add(g);
  g.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.325, 26, 14, 0, 2 * PI, 0, 1.08), flat(color)), 0.016));
  const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.06, 8, 28), flat(fur)), 0.01); rim.rotation.x = PI / 2; rim.position.y = 0.13; g.add(rim);
  for (const s of [-1, 1]) { const ear = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.26, 0.2), flat(fur)), 0.01); ear.position.set(s * 0.3, -0.02, -0.02); ear.rotation.z = s * 0.12; g.add(ear); }
  return g;
}
function backpack(toon, color) {
  const body = toon.head.parent, g = new THREE.Group(); body.add(g);
  block(g, color, -0.17, 0.17, 0.62, 1.12, -0.17, -0.42, 0.016);
  block(g, 0x2b2f3a, -0.18, 0.18, 1.05, 1.15, -0.16, -0.43, 0.01);
  const roll = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 12), flat(0xd9a441)), 0.01); roll.rotation.z = PI / 2; roll.position.set(0, 1.2, -0.3); g.add(roll);
  return g;
}
const HK = [
  { shirt: 0x2f6aa8, hair: 0x4a3222, cap: [0xc8362f, 0xffffff] },     // Ígor Diátlov
  { shirt: 0xc8463a, hair: 0x2a1c14, cap: [0x2f5a8a, 0xffd23a] },
  { shirt: 0x4f8f6b, hair: 0x7a4a2a, cap: [0xe0a040, 0x2b2f3a] },
  { shirt: 0xe0a040, hair: 0x3a2618, cap: [0x6a3f86, 0xffffff] },
  { shirt: 0x6a3f86, hair: 0xb07a3a, cap: [0xd94a6a, 0xffffff] },
  { shirt: 0x3f86d0, hair: 0x2a1c14, cap: [0x4f8f6b, 0xffd23a] },
  { shirt: 0xd94a6a, hair: 0x5a3a22, cap: [0x2f6aa8, 0xffffff] },
  { shirt: 0x8a5a36, hair: 0x9a7a54, cap: [0xc8463a, 0xffd23a] },
  { shirt: 0x5a6aa0, hair: 0x3a2618, cap: [0xe0d6c0, 0xc8362f] },
];
const hikers = HK.map(o => {
  const t = makeToon({ shirt: o.shirt, hair: o.hair, detail: ['collar', 'belt'], trim: 0x2b2f3a }); scene.add(t.root);
  beanie(t, ...o.cap); t.pack = backpack(t, 0x6a5a3a); return t;
});
const igor = hikers[0];
const shovel = new THREE.Group(); scene.add(shovel);
{ const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8), flat(0x9a6a3a)), 0.008); h.position.y = 0.45; shovel.add(h);
  const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.03), flat(0x9aa6be)), 0.01); b.position.y = -0.05; shovel.add(b); }
const poles = hikers.map(() => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 6), flat(0xb9bec8)), 0.006); m.geometry.translate(0, -0.5, 0); scene.add(m); return m; });

const resc = [makeToon({ shirt: 0x5a6a4a, hair: 0x3a2618, mustache: true, detail: ['collar', 'belt', 'buttons'], trim: 0x3a3a3a }),
              makeToon({ shirt: 0x3a4a6a, hair: 0x7a4a2a, detail: ['collar', 'belt'], trim: 0x6a5a3a })];
resc.forEach((r, i) => { scene.add(r.root); ushanka(r, i ? 0x4a3a2a : 0x2b2f3a, 0x8a6a4a); backpack(r, i ? 0x4f8f6b : 0x8a5a36); });

const inv = makeToon({ shirt: 0x4a4f3a, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xe6e0d0 }); scene.add(inv.root);
const sciA = makeToon({ shirt: 0x6aa0b8, skin: 0xf0c296, hair: 0x3a2618, detail: ['apron', 'collar'], trim: 0xffffff }); scene.add(sciA.root);
const sciB = makeToon({ shirt: 0x8ab070, skin: 0xf6d2ae, hair: 0x9aa0a8, mustache: true, detail: ['apron', 'collar'], trim: 0xffffff }); scene.add(sciB.root);

// =====================================================================================
// LA CARPA (larga, para nueve): prisma triangular de lona, palos, vientos y esquís clavados
// =====================================================================================
const TENT = V(CX, 0, -0.3), TL = 3.8;
function makeTent() {
  const g = new THREE.Group(); scene.add(g);
  const body = new THREE.Group(); g.add(body);                         // lo que se aplasta
  const shape = new THREE.Shape([[-0.69, 0], [0.69, 0], [0, 1.2]].map(p => new THREE.Vector2(...p)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: TL, bevelEnabled: false }); geo.translate(0, 0, -TL / 2);
  const mat = flat(0xcdb47a); mat.emissive = new THREE.Color(0x000000);
  const m = outlined(new THREE.Mesh(geo, mat), 0.022); m.rotation.y = PI / 2; m.receiveShadow = true; body.add(m);
  // costuras y parches en la cara de adelante
  const face = new THREE.Group(); face.position.set(0, 0.6, 0.345); face.rotation.x = -PI / 6; body.add(face);
  for (const x of [-1.25, 0, 1.25]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 1.36), basic(0x8a7448)); s.position.set(x, 0, 0.006); face.add(s); }
  for (const [x, y] of [[0.7, -0.2], [-1.6, 0.25]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.2), basic(0xa8915a)); p.position.set(x, y, 0.007); face.add(p); }
  const ridge = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, TL + 0.3, 8), flat(0x6a4a2a)), 0.008); ridge.rotation.z = PI / 2; ridge.position.y = 1.21; body.add(ridge);
  for (const s of [-1, 1]) {
    const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 8), flat(0x6a4a2a)), 0.008); p.position.set(s * (TL / 2 + 0.12), 0.65, 0); body.add(p);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.3, 4), INK); rope.position.set(s * (TL / 2 + 0.55), 0.6, 0); rope.rotation.z = s * 0.75; body.add(rope);
  }
  // cortes (crecen desde arriba) y cuchillo
  const slits = [-0.55, -0.15].map((x, i) => { const sg = new THREE.PlaneGeometry(0.05, 0.82); sg.translate(0, -0.41, 0); const s = new THREE.Mesh(sg, basic(0x0b0814)); s.position.set(x, 0.45, 0.01); s.scale.y = 0.001; face.add(s); return s; });
  const knife = new THREE.Group(); face.add(knife);
  { const bl = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.22, 4), flat(0xdfe6f0)); bl.rotation.x = PI / 2; bl.scale.set(1, 1, 0.35); bl.position.z = 0.1; knife.add(outlined(bl, 0.006)); }
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x2a1a10, transparent: true, opacity: 0, depthWrite: false });
  const people = Array.from({ length: 9 }, (_, i) => { const p = new THREE.Group(); p.position.set(-1.6 + i * 0.4, -0.05 + 0.03 * (i % 2), 0.008); face.add(p);
    const hd = new THREE.Mesh(new THREE.CircleGeometry(0.085, 18), shadowMat); hd.position.y = 0.06; p.add(hd);
    const bd = new THREE.Mesh(new THREE.CircleGeometry(0.13, 18), shadowMat); bd.scale.set(1, 1.5, 1); bd.position.y = -0.22; p.add(bd); return p; });
  const glow = glowMesh(0xffb060, 2.6, 0.0); glow.position.set(0, 0.6, 0.7); g.add(glow);
  const pl = new THREE.PointLight(0xffb060, 0, 5, 1.3); pl.position.set(0, 0.6, 1.0); g.add(pl);
  // nieve encima (rescate)
  const snowCap = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, 2 * PI, 0, 1.2), flat(0xeef3ff)), 0.016); snowCap.scale.set(1.6, 0.35, 0.8); snowCap.position.set(-0.6, 0.35, 0); g.add(snowCap);
  // esquís clavados al lado
  for (const [x, z, r] of [[2.45, -0.5, 0.08], [2.62, -0.45, -0.06], [2.85, -0.62, -0.1], [3.02, -0.57, 0.07]]) { const sk = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.025), flat(0x9a5a2a)), 0.008); sk.position.set(x, 0.75, z); sk.rotation.z = r; g.add(sk); }
  g.position.copy(TENT);
  return { g, body, mat, face, slits, knife, glow, pl, snowCap, people, shadowMat };
}
const tent = makeTent();

// =====================================================================================
// CAMPAMENTO (x = 0): llano chico y la ladera que sube hacia atrás (28°), con el corte que cavaron
// =====================================================================================
const nightSnow = [];
nightSnow.push(surface(scene, snowTex(31, 11, 8), 44, 34, CX, 0.001, 3, true));
const SL = 0.489, DIR = V(0, Math.sin(SL), -Math.cos(SL)), NRM = V(0, Math.cos(SL), Math.sin(SL)), EDGE = V(CX, 0.45, -1.35);
{ const ramp = surface(scene, snowTex(37, 9, 1.6), 40, 6.4, CX, 0, 0); ramp.rotation.x = -PI / 2 + SL; ramp.position.copy(EDGE).addScaledVector(DIR, 3.2); nightSnow.push(ramp);
  const cut = picture(scene, 40, 0.45, CX, 0.225, -1.35, (g, W, H) => { g.fillStyle = '#b6c3e2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8fa0c8'; g.lineWidth = 3; for (let y = 6; y < H; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + 2); g.stroke(); } g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, 4); }, 1024);
  cut.material.transparent = false; }
for (const [x, sl, sz, sd] of [[-4.2, 1.6, 0.8, 21], [3.6, 3.4, 1.1, 22], [-1.8, 4.9, 0.7, 23], [5.6, 1.2, 0.6, 24], [-6.4, 3.8, 1.2, 25]]) { const p = V(0, 0, 0).copy(EDGE).addScaledVector(DIR, sl); rock(CX + x, p.y - 0.05, p.z, sz, { seed: sd }); }
for (const [x, sl, h] of [[-7.6, 2.4, 2.2], [7.8, 3.0, 2.6], [-9.8, 4.6, 2.8], [9.6, 1.6, 2.0]]) { const p = V(0, 0, 0).copy(EDGE).addScaledVector(DIR, sl); const g = snowPine(CX + x, p.z, h); g.position.y = p.y - 0.1; }
const cutHi = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.5), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0 })); cutHi.position.set(CX, 0.24, -1.33); scene.add(cutHi);
range(CX, -26, 70, 14, { body: '#1f2650', lit: '#2f3a6e', snow: '#cfd8f6', seed: 4, peaks: 10, ink: 5, round: true });
range(CX, -8.5, 44, 7.5, { body: '#3a4678', lit: '#4e5c92', snow: '#e6ecff', seed: 6, peaks: 7, ink: 5, round: true });
const moon = new THREE.Group(); moon.position.set(CX + 3.5, 13, -27); scene.add(moon);
{ moon.add(glowMesh(0xbfd8ff, 7, 0.55)); const d = new THREE.Mesh(new THREE.CircleGeometry(0.9, 36), basic(0xf3f0dc)); moon.add(d);
  for (const [x, y, r] of [[-0.3, 0.2, 0.18], [0.25, -0.25, 0.13], [0.3, 0.3, 0.09]]) { const cr = new THREE.Mesh(new THREE.CircleGeometry(r, 16), basic(0xd8d2b6)); cr.position.set(x, y, 0.01); moon.add(cr); } }
const starsC = stars(CX, 260, 5);
for (const [x, z, h] of [[9.5, -1.5, 3.2], [11, -3, 3.8], [12.6, -1.0, 3.0], [13.8, -3.6, 4.2], [15.5, -2.0, 3.4], [10.2, 2.5, 2.6], [16.5, 1.5, 3.6], [-8.5, 2.0, 2.8], [-10, 0.5, 3.2]]) snowPine(CX + x, z, h);
rock(CX - 4.6, 0, 1.0, 1.1, { seed: 1 }); rock(CX + 4.4, 0, -0.9, 0.9, { seed: 2 }); rock(CX - 3.2, 2.2, -5.6, 1.3, { seed: 3 }); rock(CX + 2.8, 3.1, -7.4, 1.6, { seed: 4 });
// termómetro clavado en la nieve
const thermo = new THREE.Group(); thermo.position.set(CX - 2.0, 0, 1.2); scene.add(thermo);
{ block(thermo, 0x7a4b2a, -0.03, 0.03, 0, 0.7, 0.03, -0.03, 0.008);
  const board = k.sign(' ', 0.34, 0.9, { bg: '#f4f1e8' }); board.position.set(0, 1.05, 0.04); thermo.add(board);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); tube.position.set(0, 1.1, 0.07); thermo.add(outlined(tube, 0.01));
  const bulb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), basic(0xd63c3c)), 0.01); bulb.position.set(0, 0.74, 0.07); thermo.add(bulb);
  for (let i = 0; i < 6; i++) { const tk = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.012), INK); tk.position.set(-0.08, 0.85 + i * 0.09, 0.06); thermo.add(tk); } }
const mercG = new THREE.CylinderGeometry(0.02, 0.02, 0.56, 8); mercG.translate(0, 0.28, 0);
const merc = new THREE.Mesh(mercG, basic(0xd63c3c)); merc.position.set(0, 0.79, 0.09); thermo.add(merc);
// huellas (aparecen cuando pasa cada uno)
const ESC = HK.map((_, i) => ({ x0: -0.35, z0: 0.62, x1: 4.2 + (i % 3) * 1.2 + Math.floor(i / 3) * 0.5, z1: 1.0 + (i % 3) * 0.5 + Math.floor(i / 3) * 0.9, d: i * 0.3 }));
const prints = [], printGeo = new THREE.CircleGeometry(0.06, 10), printMat = basic(0x7f8cb8);
ESC.forEach((e, i) => { const n = 22; for (let j = 0; j < n; j++) { const u = (j + 0.5) / n, m = new THREE.Mesh(printGeo, printMat); m.rotation.x = -PI / 2; m.scale.set(1.1, 2.0, 1);
  m.position.set(lerp(e.x0, e.x1, u) + 0.0, 0.006, lerp(e.z0, e.z1, u) + (j % 2 ? 0.09 : -0.09)); m.rotation.z = -Math.atan2(e.z1 - e.z0, e.x1 - e.x0) + PI / 2; m.userData = { i, u }; m.visible = false; scene.add(m); prints.push(m); } });
// el bloque de nieve (avalancha de placa) apoyado en la ladera, arriba del corte
const SLAB = { w: 3.4, th: 0.5, len: 4.8, s: 2.7 };
const slab = new THREE.Group(); scene.add(slab);
const slabMat = flat(0xffffff, { map: snowTex(91, 2, 3, '#eef3ff') });
const slabMesh = outlined(new THREE.Mesh(new THREE.BoxGeometry(SLAB.w, SLAB.th, SLAB.len), slabMat), 0.02); slab.add(slabMesh);
{ const edge = new THREE.Mesh(new THREE.PlaneGeometry(SLAB.w, SLAB.th * 0.8), basic(0xbcd0f0)); edge.position.set(0, 0, SLAB.len / 2 + 0.012); slabMesh.add(edge); }
const crack = new THREE.Mesh(new THREE.PlaneGeometry(SLAB.w + 0.1, 0.06), basic(0x1e1428)); crack.rotation.x = -PI / 2; crack.position.set(0, SLAB.th / 2 + 0.012, -SLAB.len / 2 + 0.1); slabMesh.add(crack);
slab.rotation.x = SL;
const slabRest = (th) => tmp3.copy(EDGE).addScaledVector(DIR, SLAB.s).addScaledVector(NRM, SLAB.th * th / 2);
const slabEnd = V(CX - 0.2, 1.32, -1.45);
// viento con nieve
const WN = 420, wind = pointsCloud(WN, 0xffffff, 0.06, 0.9), windSeed = Array.from({ length: WN }, (_, i) => { const r = rng(900 + i); return [r(), r(), r(), r()]; });
const SN = 300, snowfall = pointsCloud(SN, 0xffffff, 0.07, 0.9), snowSeed = Array.from({ length: SN }, (_, i) => { const r = rng(1600 + i); return [r(), r(), r(), r()]; });

// =====================================================================================
// SENDERO (x = -50): los Urales al atardecer, bosque ralo, el grupo con mochilas
// =====================================================================================
surface(scene, snowTex(51, 11, 8, '#e6dcef'), 44, 34, TX, 0.001, 0, true);
range(TX, -26, 70, 13, { body: '#5a4a86', lit: '#8a6aa0', snow: '#ffe4ec', seed: 21, peaks: 9, ink: 5, round: true });
range(TX - 2, -17, 46, 7.5, { body: '#4a3f78', lit: '#6a5a96', snow: '#f6eaff', seed: 23, peaks: 7, round: true });
{ const sg = new THREE.Group(); sg.position.set(TX + 4, 3.4, -25); scene.add(sg); sg.add(glowMesh(0xffa060, 9, 0.7)); sg.add(new THREE.Mesh(new THREE.CircleGeometry(0.95, 36), basic(0xffd08a))); }
for (const [x, z, h] of [[-4.5, -3.5, 3.4], [-6, -6, 4.2], [5, -4.4, 3.8], [6.6, -2.2, 3.0], [-1.6, -7.4, 4.4], [2.4, -6.8, 3.6], [-7.5, -1.2, 2.8], [8.2, -5.5, 4.0], [0.6, -4.6, 2.6]]) snowPine(TX + x, z, h);
rock(TX - 3, 0, 1.2, 0.8, { seed: 7, color: 0x6a5a88 }); rock(TX + 4.4, 0, 0.6, 1.0, { seed: 8, color: 0x6a5a88 });
k.cloud(TX - 4, 9.5, -18, 1.4).children.forEach(ch => ch.material = basic(0xe0a8b8));
k.cloud(TX + 4, 11, -18, 1.1).children.forEach(ch => ch.material = basic(0xe0a8b8));
k.birds([[TX - 1, 7.4, 0], [TX + 1, 8.2, 5]], -12);

// =====================================================================================
// PINO (x = 40): borde del bosque, un pino enorme
// =====================================================================================
nightSnow.push(surface(scene, snowTex(41, 11, 8), 44, 34, PX, 0.001, 0, true));
range(PX, -26, 70, 13, { body: '#1f2650', lit: '#2f3a6e', snow: '#cfd8f6', seed: 44, peaks: 9, ink: 5, round: true });
const starsP = stars(PX, 220, 9);
const bigPine = snowPine(PX + 0.2, -1.6, 6.2);
for (const [x, z, h] of [[-3.4, -3.2, 4.2], [-5.6, -5, 5.0], [3.6, -3.6, 4.6], [5.4, -2.0, 3.6], [-2.0, -6.5, 5.2], [2.2, -7.0, 4.8], [-6.4, -1.8, 3.2], [6.8, -5.6, 5.0], [0.0, -8.5, 5.4]]) snowPine(PX + x, z, h);
rock(PX - 2.9, 0, 0.2, 0.7, { seed: 11 }); rock(PX + 3.2, 0, 0.9, 0.8, { seed: 12 });
const PSLOT = [[-2.2, 1.6], [-1.0, 1.8], [0.0, 1.9], [1.0, 1.8], [2.2, 1.6], [-1.3, 0.7], [-0.45, 0.85], [0.45, 0.85], [1.3, 0.7]];

// =====================================================================================
// OFICINA (x = 80): la investigación de 1959
// =====================================================================================
surface(scene, tex.planks({ base: '#8a5a33', line: '#5a3a20', seed: 3 }, 10, 8), 40, 30, OX, 0.001, 0, true);
surface(scene, tex.stripes({ a: '#6f7d5a', b: '#66744f', dot: '#58653f' }, 14, 4), 40, 12, OX, 6, -1.8);
k.plane(scene, 0x3a2a1a, 40, 0.9, OX, 0.45, -1.79);
k.plane(scene, 0x1e1428, 40, 0.06, OX, 0.92, -1.785);
// tabla de los nueve (frío / fracturas)
const CH = { x: OX - 1.0, y: 2.25, w: 1.5, h: 1.25 };
const chCv = document.createElement('canvas'); chCv.width = 480; chCv.height = 400; const chTex = new THREE.CanvasTexture(chCv); chTex.colorSpace = THREE.SRGBColorSpace; chTex.anisotropy = 8;
let chK = '';
function drawChart(cold, broke) {
  const key = cold + '|' + broke; if (key === chK) return; chK = key; const g = chCv.getContext('2d'), W = 480, H = 400;
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#f1ead6'; g.fillRect(8, 8, W - 16, H - 16);
  g.fillStyle = '#3a2a1a'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.fillText('EXPEDICIÓN 1959', W / 2, 52);
  for (let i = 0; i < 9; i++) {
    const col = i % 5, row = Math.floor(i / 5), X = 60 + col * 90 + row * 45, Y = 112 + row * 128;
    const isBroke = i >= 6, on = isBroke ? broke : cold;
    g.fillStyle = on ? (isBroke ? '#f3b0a8' : '#a8d0f3') : '#d6cdb6'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 4;
    g.beginPath(); g.arc(X, Y, 20, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(X - 26, Y + 24, 52, 70, 14); g.fill(); g.stroke();
    if (on && !isBroke) { g.strokeStyle = '#2f6aa8'; g.lineWidth = 4; for (let a = 0; a < 3; a++) { const r = a * PI / 3; g.beginPath(); g.moveTo(X - 13 * Math.cos(r), Y + 58 - 13 * Math.sin(r)); g.lineTo(X + 13 * Math.cos(r), Y + 58 + 13 * Math.sin(r)); g.stroke(); } }
    if (on && isBroke) { g.strokeStyle = '#d63c3c'; g.lineWidth = 6; g.beginPath(); g.arc(X, i === 6 ? Y : Y + 52, 26, 0, 7); g.stroke(); }
  }
  g.font = '800 24px Montserrat'; g.fillStyle = '#2f6aa8'; if (cold) g.fillText('6 · FRÍO', 150, H - 22); g.fillStyle = '#c8302a'; if (broke) g.fillText('3 · FRACTURAS', 340, H - 22);
  chTex.needsUpdate = true;
}
drawChart(0, 0);
block(scene, 0x5a3a20, CH.x - CH.w / 2 - 0.06, CH.x + CH.w / 2 + 0.06, CH.y - CH.h / 2 - 0.06, CH.y + CH.h / 2 + 0.06, -1.79, -1.74, 0.012);
const chart = new THREE.Mesh(new THREE.PlaneGeometry(CH.w, CH.h), new THREE.MeshBasicMaterial({ map: chTex })); chart.position.set(CH.x, CH.y, -1.735); scene.add(chart);
// ventana con nieve, mapa de los Urales, archivero, escritorio, lámpara, carpeta y sello
picture(scene, 1.0, 1.2, OX + 1.75, 2.3, -1.77, (g, W, H) => { g.fillStyle = '#16204a'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; const r = rng(4); for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * 3, 0, 7); g.fill(); } g.fillStyle = '#dfe6f7'; g.fillRect(0, H * 0.78, W, H * 0.22); g.strokeStyle = '#d8c8a8'; g.lineWidth = 12; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); g.strokeStyle = '#1e1428'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16); });
picture(scene, 0.75, 0.95, OX + 0.35, 2.45, -1.77, (g, W, H) => { g.fillStyle = '#efe3c0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8a6a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(W * 0.5, H * 0.08); g.bezierCurveTo(W * 0.3, H * 0.3, W * 0.7, H * 0.55, W * 0.45, H * 0.92); g.stroke(); g.fillStyle = '#c8302a'; g.beginPath(); g.arc(W * 0.47, H * 0.32, 9, 0, 7); g.fill(); g.fillStyle = '#3a2a1a'; g.font = '800 26px Montserrat'; g.textAlign = 'center'; g.fillText('URALES', W / 2, H - 16); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); });
block(scene, 0x6a6a5a, OX + 2.6, OX + 3.3, 0, 1.45, -1.2, -1.75); for (const y of [0.4, 0.85, 1.25]) block(scene, 0x8a8a76, OX + 2.68, OX + 3.22, y - 0.15, y + 0.1, -1.18, -1.2, 0.006);
const DESK = { x0: OX - 0.75, x1: OX + 1.05, z0: 0.35, z1: -0.25, y: 0.78 };
block(scene, 0x7a4a2a, DESK.x0, DESK.x1, DESK.y - 0.06, DESK.y, DESK.z0, DESK.z1, 0.016);
block(scene, 0x6a3f22, DESK.x0 + 0.05, DESK.x1 - 0.05, 0, DESK.y - 0.06, DESK.z0 - 0.05, DESK.z1 + 0.05, 0.014);
const lampO = new THREE.Group(); lampO.position.set(OX + 0.85, DESK.y, -0.1); scene.add(lampO);
{ block(lampO, 0x2f4a3a, -0.08, 0.08, 0, 0.03, 0.08, -0.08, 0.008); const arm = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6), flat(0x2f4a3a)), 0.006); arm.position.set(0, 0.22, 0); lampO.add(arm);
  const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.15, 16, 1, true), flat(0x2f6a4a, { side: THREE.DoubleSide })), 0.008); sh.position.set(-0.05, 0.44, 0.02); sh.rotation.z = 0.5; lampO.add(sh);
  const gl = glowMesh(0xffe0a0, 0.8, 0.5); gl.position.set(-0.12, 0.36, 0.06); lampO.add(gl);
  const pl = new THREE.PointLight(0xffe0a0, 2.5, 3, 1.3); pl.position.set(-0.2, 0.3, 0.2); lampO.add(pl); }
const folder = new THREE.Group(); folder.position.set(OX - 0.15, DESK.y + 0.012, 0.08); folder.rotation.x = -PI / 2; scene.add(folder);
{ const f = k.sign('EXPEDIENTE', 0.56, 0.4, { bg: '#e6c98a', fg: '#5a3a20' }); folder.add(f); }
const stampMark = k.sign('FUERZA NATURAL', 0.5, 0.13, { bg: '#f6e3df', fg: '#c8302a' }); stampMark.position.set(0, -0.08, 0.004); stampMark.rotation.z = 0.12; folder.add(stampMark);
const stamp = new THREE.Group(); scene.add(stamp);
{ const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(0x3a2a1a)), 0.008); h.position.y = 0.16; stamp.add(h);
  const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 8), flat(0x3a2a1a)), 0.006); st.position.y = 0.09; stamp.add(st);
  block(stamp, 0xc8302a, -0.07, 0.07, 0, 0.04, 0.05, -0.05, 0.006); }
for (const [x, z, r] of [[OX + 0.45, 0.1, 0.2], [OX + 0.5, -0.05, -0.1]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), basic(0xf4f1e8)); p.rotation.set(-PI / 2, 0, r); p.position.set(x, DESK.y + 0.006, z); scene.add(p); }
// globos de pensamiento con las teorías
function bubble(draw) {
  const g = new THREE.Group(); scene.add(g);
  const pic = picture(g, 1.25, 1.1, 0, 0, 0, (cx, W, H) => { cx.fillStyle = '#ffffff'; cx.strokeStyle = '#1e1428'; cx.lineWidth = 12; cx.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; cx.moveTo(W / 2 + W * 0.36 * Math.cos(a) + W * 0.11, H / 2 + H * 0.33 * Math.sin(a)); cx.arc(W / 2 + W * 0.36 * Math.cos(a), H / 2 + H * 0.33 * Math.sin(a), W * 0.11, 0, 7); } cx.stroke(); cx.fill(); cx.beginPath(); cx.ellipse(W / 2, H / 2, W * 0.38, H * 0.35, 0, 0, 7); cx.fill(); draw(cx, W, H); }, 512);
  pic.material.depthWrite = false;
  const dots = [0.09, 0.06].map((r, i) => { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 16), basic(0xffffff)); const o = new THREE.Mesh(new THREE.CircleGeometry(r + 0.02, 16), INK); o.position.z = -0.002; d.add(o); g.add(d); return d; });
  g.userData.dots = dots; return g;
}
const bubYeti = bubble((g, W, H) => {
  const x = W / 2, y = H / 2 + 20; g.lineWidth = 8; g.strokeStyle = '#1e1428';
  g.fillStyle = '#e8eef8'; g.beginPath(); g.ellipse(x, y + 40, 80, 100, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.arc(x, y - 70, 58, 0, 7); g.fill(); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 95, y + 30, 26, 70, s * 0.4, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#9fb0d0'; g.beginPath(); g.ellipse(x, y - 62, 38, 32, 0, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 16, y - 72, 11, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(x + s * 16, y - 70, 5, 0, 7); g.fill(); g.fillStyle = '#ffffff'; }
  g.lineWidth = 6; g.beginPath(); g.arc(x, y - 46, 12, 0.2, PI - 0.2); g.stroke();
});
const bubRocket = bubble((g, W, H) => {
  const x = W / 2, y = H / 2; g.lineWidth = 8; g.strokeStyle = '#1e1428';
  g.save(); g.translate(x, y); g.rotate(-0.6);
  g.fillStyle = '#ff8a3a'; g.beginPath(); g.moveTo(-26, 90); g.lineTo(0, 160); g.lineTo(26, 90); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(-14, 92); g.lineTo(0, 132); g.lineTo(14, 92); g.fill();
  g.fillStyle = '#c8302a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 34, 30); g.lineTo(s * 70, 100); g.lineTo(s * 34, 90); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#dfe6f0'; g.beginPath(); g.moveTo(0, -130); g.quadraticCurveTo(46, -60, 36, 92); g.lineTo(-36, 92); g.quadraticCurveTo(-46, -60, 0, -130); g.fill(); g.stroke();
  g.fillStyle = '#6ab0ff'; g.beginPath(); g.arc(0, -20, 20, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#c8302a'; g.beginPath(); g.moveTo(0, -130); g.quadraticCurveTo(26, -92, 30, -70); g.lineTo(-30, -70); g.quadraticCurveTo(-26, -92, 0, -130); g.fill(); g.stroke();
  g.restore();
});

// =====================================================================================
// LABORATORIO (x = 120): 2021, la simulación en pantalla
// =====================================================================================
surface(scene, tex.tiles({ base: '#d9dde6', line: '#aab2c4', n: 4, seed: 7 }, 12, 9), 40, 30, LX, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#c4cee0', line: '#9aa6be', n: 5, seed: 3 }, 16, 5), 40, 12, LX, 6, -1.8);
k.plane(scene, 0x1e1428, 40, 0.06, LX, 0.03, -1.79);
k.plane(scene, 0x8a95ab, 40, 0.9, LX, 0.45, -1.785);
const SC = { x: LX, y: 2.65, w: 2.3, h: 1.4 };
block(scene, 0x2b2f3a, SC.x - SC.w / 2 - 0.08, SC.x + SC.w / 2 + 0.08, SC.y - SC.h / 2 - 0.08, SC.y + SC.h / 2 + 0.08, -1.79, -1.72, 0.014);
const scCv = document.createElement('canvas'); scCv.width = 640; scCv.height = 390; const scTex = new THREE.CanvasTexture(scCv); scTex.colorSpace = THREE.SRGBColorSpace; scTex.anisotropy = 8;
let scK = -1;
/** Pantalla: corte de la ladera con la carpa; u = cuánto bajó el bloque (0..1); snow = copos (código de nieve). */
function drawScreen(u, snow) {
  const key = Math.round(u * 60) * 2 + snow; if (key === scK) return; scK = key;
  const g = scCv.getContext('2d'), W = 640, H = 390;
  g.fillStyle = '#0f1a30'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(120,170,220,0.18)'; g.lineWidth = 1; for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // ladera (sube a la izquierda), corte y carpa
  const sx = x => x, ground = x => x < 330 ? 300 - (330 - x) * 0.53 : 300;
  g.fillStyle = '#dfe6f7'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, ground(0)); g.lineTo(310, ground(310)); g.lineTo(330, 300 - 10.6); g.lineTo(330, 300); g.lineTo(W, 300); g.lineTo(W, H); g.fill();
  g.fillStyle = '#e0c88a'; g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.beginPath(); g.moveTo(350, 300); g.lineTo(390, 300 - 60 * (u > 0.85 ? 0.35 : 1)); g.lineTo(430, 300); g.closePath(); g.fill(); g.stroke();
  // bloque
  const a = Math.atan(0.53), L = 200, T2 = 22, p0 = 120, p1 = 300;
  const s = lerp(p0, p1, Math.min(u / 0.8, 1)), drop = Math.max(0, (u - 0.8) / 0.2);
  g.save(); g.translate(s + 30 * drop, ground(s) - T2 / 2 - 4 + 18 * drop); g.rotate(-a * (1 - drop)); g.fillStyle = u > 0 ? '#ffffff' : '#bcd0f0'; g.strokeStyle = '#ffd23a'; g.lineWidth = 4; g.fillRect(-L / 2, -T2 / 2, L, T2); g.strokeRect(-L / 2, -T2 / 2, L, T2); g.restore();
  if (snow) { const r = rng(Math.floor(u * 50) + 3); g.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(r() * W, r() * 300, 1.5 + r() * 3, 0, 7); g.fill(); } }
  g.fillStyle = '#9fd0ff'; g.font = '600 22px Montserrat'; g.textAlign = 'left'; g.fillText('SIMULACIÓN', 18, 32);
  scTex.needsUpdate = true;
}
drawScreen(0, 0);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SC.w, SC.h), new THREE.MeshBasicMaterial({ map: scTex })); screen.position.set(SC.x, SC.y, -1.715); scene.add(screen);
// mesas con monitores, estante, planta
const LDESK = { y: 0.8 };
for (const x0 of [LX - 2.9, LX + 1.7]) { block(scene, 0xe6e9f0, x0, x0 + 1.2, LDESK.y - 0.05, LDESK.y, -1.0, -1.75, 0.012); block(scene, 0x8a95ab, x0 + 0.05, x0 + 1.15, 0, LDESK.y - 0.05, -1.05, -1.7, 0.012);
  block(scene, 0x2b2f3a, x0 + 0.3, x0 + 0.9, LDESK.y + 0.15, LDESK.y + 0.55, -1.4, -1.45, 0.01);
  picture(scene, 0.54, 0.34, x0 + 0.6, LDESK.y + 0.35, -1.39, (g, W, H) => { g.fillStyle = '#16304a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#59c36a'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 20; i++) g.lineTo(i / 20 * W, H * (0.7 - 0.4 * Math.sin(i / 3) * Math.exp(-i / 14))); g.stroke(); }); }
picture(scene, 1.1, 0.9, LX + 3.1, 2.4, -1.77, (g, W, H) => { g.fillStyle = '#5a6a8a'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a4466'; for (const y of [0.46, 0.94]) g.fillRect(8, y * H - 10, W - 16, 12); const r = rng(9); for (let s = 0; s < 2; s++) for (let i = 0; i < 7; i++) { const x = 14 + i * 34, hh = 50 + r() * 30, y = (s ? 0.94 : 0.46) * H - 10; g.fillStyle = ['#c8302a', '#ffd23a', '#2f6aa8', '#4f8f6b', '#e0a040'][Math.floor(r() * 5)]; g.fillRect(x, y - hh, 26, hh); g.strokeStyle = '#1e1428'; g.lineWidth = 3; g.strokeRect(x, y - hh, 26, hh); } g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); });
picture(scene, 0.7, 0.5, LX - 3.0, 2.6, -1.77, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8302a'; g.fillRect(W * 0.38, H * 0.18, W * 0.24, H * 0.64); g.fillRect(W * 0.2, H * 0.38, W * 0.6, H * 0.24); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); });
{ const pot = new THREE.Group(); pot.position.set(LX + 3.4, 0, -0.9); scene.add(pot); block(pot, 0xc86a3a, -0.18, 0.18, 0, 0.36, 0.18, -0.18, 0.012);
  for (const [x, y, r] of [[0, 0.62, 0.22], [-0.15, 0.5, 0.16], [0.16, 0.52, 0.17], [0.02, 0.82, 0.15]]) { const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), flat(0x4f8f45)), 0.012); l.position.set(x, y, 0); pot.add(l); } }
const lampL = new THREE.Group(); lampL.position.set(LX, 4.2, 0.3); scene.add(lampL);
{ block(lampL, 0x2b2f3a, -0.01, 0.01, 0, 1.0, 0.01, -0.01, 0.004); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.22, 20, 1, true), flat(0x8a95ab, { side: THREE.DoubleSide })), 0.012); sh.position.y = -0.05; lampL.add(sh);
  const g = glowMesh(0xfff2d0, 1.0, 0.45); g.position.y = -0.16; lampL.add(g); }
{ const pl = new THREE.PointLight(0xfff0e0, 5, 7, 1.2); pl.position.set(LX, 2.6, 1.8); scene.add(pl); }
const coffee = new THREE.Group(); coffee.position.set(LX + 2.1, LDESK.y, -1.15); scene.add(coffee);
{ const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 12), flat(0xffffff)), 0.006); cup.position.y = 0.05; coffee.add(cup); }
const steam = Array.from({ length: 3 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })); m.userData.k = i / 3; scene.add(m); return m; });

// =====================================================================================
// POSES
// =====================================================================================
const head = Array.from({ length: 9 }, () => V(0, 0, 0)), hR = [V(0, 0, 0), V(0, 0, 0)], hI = V(0, 0, 0), hA = V(0, 0, 0), hB = V(0, 0, 0);
const scen = t => t < c[2] ? 'hook' : t < T.acampan - 0.1 ? 'trail' : t < c[3] + 0.35 ? 'camp' : t < c[4] ? 'esc' : t < c[5] ? 'pine' : t < c[6] ? 'rescue' : t < c[8] ? 'office' : t < c[9] ? 'lab' : 'aval';
/** Huida desde la carpa: sale por los cortes y corre cuesta abajo (a la derecha). */
function escPose(i, t, t0) {
  const e = ESC[i], s = t0 + e.d, dur = 3.4, run = t < s + 0.25 + dur;
  if (t < s) return null;
  const u = lin(t, s + 0.25, s + 0.25 + dur), x = lerp(e.x0, e.x1, u), z = lerp(e.z0, e.z1, u), dx = e.x1 - e.x0, dz = e.z1 - e.z0;
  const pop = back(lin(t, s, s + 0.25));
  return { x, z, face: Math.atan2(dx, dz), walk: t > s + 0.2 && run ? 1 : 0, phase: Math.hypot(dx, dz) * u / 1.4, stride: 0.7, lean: run ? 0.28 : 0.05, crouch: run ? 0 : 0.12, squash: Math.max(pop, 0.6),
    look: V(x + 1.5, 1.2, z + 2.5), ...moodAt(t, [[0, 'surprised'], [s + 1.0, 'worried']]) };
}
function poseHikers(t) {
  const sc = scen(t);
  hikers.forEach((h, i) => {
    let p = null, pack = false, pole = false;
    if (sc === 'hook') p = escPose(i, t, ESC0);
    else if (sc === 'esc') p = escPose(i, t, ESC1);
    else if (sc === 'trail') {
      const x = TX - 1.4 + 0.62 * (t - c[2]) - i * 0.62, z = 1.1 - i * 0.95, ph = (x - TX) / 0.84;
      p = { x, z, face: PI / 2 - 0.45, walk: 1, phase: ph + i * 0.3, stride: 0.42, lean: 0.1, look: i === 0 && t > T.igor - 0.2 ? V(x + 0.4, 1.4, z + 6) : V(x + 2, 1.3, z + 1.5),
        handR: V(x + 0.35, 0.8 + 0.06 * Math.sin(ph * 2 * PI), z + 0.25), wR: 1, ...moodAt(t, [[0, 'neutral'], [T.igor, i === 0 ? 'happy' : 'neutral']]) };
      pack = true; pole = true;
    } else if (sc === 'camp' && t < c[3] + 0.35) {
      const slots = [[0.6, 1.1], [1.7, 1.15], [2.8, 1.1], [3.9, 1.15], [1.15, 2.4], [2.25, 2.45], [3.35, 2.4], [1.7, 3.7], [2.8, 3.7]];
      const [sx, sz] = slots[i], arr = T.acampan - 0.1 + i * 0.07, x = CX + sx, z = sz;
      const cold = t > T.treinta - 0.2;
      p = { x: x + (cold ? 0.012 * Math.sin(t * 40 + i) : 0), z, face: -0.55, squash: settle(t, arr, 0.12) * breathe(t, i), y: hop(t, T.acampan + 0.25 + i * 0.03, 0.12),
        look: i === 0 && t < T.treinta ? V(TENT.x, 1.0, TENT.z) : V(x - 0.3, 1.4, z + 6), crouch: cold ? 0.12 : 0,
        handR: cold ? V(x - 0.1, 1.0, z + 0.25) : (i === 0 && t < T.treinta ? V(x - 0.4, 1.25, z + 0.2) : null), wR: cold || i === 0 ? 1 : 0,
        handL: cold ? V(x + 0.1, 1.0, z + 0.25) : null, wL: cold ? 1 : 0,
        ...moodAt(t, [[0, 'happy'], [T.treinta - 0.1, 'worried']]) };
      pole = !cold;
    } else if (sc === 'pine') {
      const [sx, sz] = PSLOT[i], x1 = PX + sx, z1 = sz, a0 = c[4] - 0.1 + i * 0.05, a1 = T.pino - 0.1 + i * 0.05;
      if (t < a1) { const g0 = go(t, a0, a1, x1 - 3.4, x1, 0.7); const z = z1; p = { ...g0, z, ...moodAt(t, [[0, 'worried']]) }; }
      else { const sh = 0.014 * Math.sin(t * 38 + i * 2);
        p = { x: x1 + sh, z: z1, face: i < 5 ? 0.15 * (2 - i) * 0.3 : 0, squash: settle(t, a1, 0.12) * breathe(t, i), crouch: 0.15, look: i === 2 && t > T.pino + 0.6 ? V(x1, 1.4, 9) : V(PX + 0.2, 2.6, -1.6),
          handR: V(x1 - 0.12, 1.0, z1 + 0.27), wR: 1, handL: V(x1 + 0.12, 1.0, z1 + 0.27), wL: 1, tilt: 0.05 * Math.sin(t * 30 + i), ...moodAt(t, [[0, 'worried']]) }; }
    } else if (sc === 'aval' && i === 0 && t < T.viento) {               // Ígor cava el corte con la pala
      const x = CX - 3.4, z = -0.8, dig = Math.sin((t - c[9]) * 7);
      p = { x, z, face: PI + 0.35, crouch: 0.35 + 0.15 * dig, lean: 0.2 + 0.12 * dig, squash: breathe(t),
        handR: V(x + 0.12, 0.75 + 0.18 * dig, z - 0.3), wR: 1, handL: V(x - 0.1, 0.55 + 0.18 * dig, z - 0.35), wL: 1, look: V(x + 0.3, 1.0, -4), mood: 'effort' };
    }
    h.root.visible = !!p; h.pack.visible = pack; poles[i].visible = !!p && pole;
    if (!p) return;
    h.pose(alive({ blink: blinkAt(t, i * 0.7), ...p }, t, i * 1.3)); h.head.getWorldPosition(head[i]);
    if (pole) { h.hand(1, hv); poles[i].position.copy(hv); poles[i].rotation.set(0.25, 0, -0.18); }
  });
  const dig = scen(t) === 'aval' && t < T.viento; shovel.visible = dig;
  if (dig) { igor.hand(1, hv); igor.hand(0, tmp); shovel.position.copy(tmp).addScaledVector(tmp2.copy(hv).sub(tmp).normalize(), -0.2); shovel.lookAt(hv); shovel.rotateX(PI / 2); }
}
function poseRescuers(t) {
  const on = scen(t) === 'rescue'; resc.forEach(r => r.root.visible = on); if (!on) return;
  // 1: llega caminando y se agacha junto a la carpa; 2: mira y se lleva la mano a la cabeza
  const w1 = c[5] + 0.1, w2 = T.vacia - 0.25;
  const p1 = t < w2 ? { ...go(t, w1, w2, CX + 3.4, CX + 1.45, 0.44), z: 1.3, mood: 'neutral' }
    : { x: CX + 1.45, z: 1.3, face: -0.35, crouch: 0.4 * prog(t, w2, w2 + 0.4), squash: settle(t, w2, 0.12) * breathe(t), look: t < T.ninguno ? V(CX - 0.2, 0.7, 3.0) : V(CX + 1.6, 1.3, 9),
        handR: V(CX + 1.05, 0.75, 0.95), wR: win(t, w2 + 0.2, T.ninguno, 0.2), ...moodAt(t, [[0, 'neutral'], [T.vacia, 'surprised'], [T.ninguno, 'worried']]) };
  resc[0].pose(alive({ blink: blinkAt(t, 0.2), ...p1 }, t, 2));
  const x2 = CX - 1.15, z2 = 1.6;
  resc[1].pose(alive({ blink: blinkAt(t, 1.1), x: x2, z: z2, face: 0.45, squash: breathe(t, 2), y: hop(t, T.vacia, 0.12), look: t < T.ninguno ? V(CX, 0.8, TENT.z) : V(x2, 1.4, 9),
    handL: t > T.ninguno - 0.1 ? V(x2 - 0.05, 1.7, z2 + 0.15) : V(x2 - 0.3, 0.8, z2 + 0.2), wL: t > T.ninguno - 0.1 ? 1 : 0.4,
    ...moodAt(t, [[0, 'neutral'], [T.vacia, 'surprised'], [T.ninguno, 'worried']]) }, t, 5));
  resc[0].head.getWorldPosition(hR[0]); resc[1].head.getWorldPosition(hR[1]);
}
function poseInvestigator(t) {
  const on = scen(t) === 'office'; inv.root.visible = stamp.visible = on; if (!on) return;
  const x = OX + 0.15, z = -0.85, stampT = T.fuerza - 0.05;
  const stampDown = Math.exp(-((t - stampT) ** 2) / 0.02);
  const toChart = t < T.investig;
  const handR = t > stampT - 0.6 && t < T.nacen ? V(OX - 0.2, DESK.y + 0.22 + 0.15 * (1 - stampDown), 0.0) : t < T.investig ? V(x - 0.62, 1.5, z + 0.2) : talk(t, x, z, 1, 2);
  inv.pose(alive({ blink: blinkAt(t, 0.5), x, z, face: toChart ? -0.35 : 0.1, squash: breathe(t, 3) * settle(t, stampT, 0.1), y: hop(t, T.tres - 0.05, 0.1),
    look: toChart ? (t < T.tres ? V(CH.x, CH.y, -1.7) : V(x, 1.45, 9)) : t < T.nacen ? V(OX - 0.15, DESK.y, 0.1) : t < T.yeti - 0.2 ? V(x + 0.2, 1.45, 9) : t < T.pruebas - 0.1 ? V(OX - 1.1, 2.4, -0.6) : V(OX + 1.45, 2.4, -0.6),
    handR, wR: 1, handL: toChart && t < T.tres ? V(x - 0.6, 1.25, z + 0.1) : talk(t, x, z, -1, 4), wL: toChart && t < T.tres ? 0.7 : 0.5,
    ...moodAt(t, [[0, 'neutral'], [T.frio, 'worried'], [T.tres, 'surprised'], [T.investig, 'neutral'], [T.fuerza, 'sly'], [T.yeti, 'surprised'], [T.pruebas + 0.3, 'worried']]) }, t, 3));
  inv.head.getWorldPosition(hI);
  if (t > T.investig) { stamp.position.copy(handR).add(tmp2.set(0, -0.16, 0)); stamp.position.y = Math.max(stamp.position.y, DESK.y + 0.01); } else stamp.position.set(OX + 0.55, DESK.y + 0.005, 0.15);
  stamp.rotation.y = 0.2;
}
function poseScientists(t) {
  const sc = scen(t), on = sc === 'lab';
  sciA.root.visible = sciB.root.visible = on; if (!on) return;
  const xa = LX - 0.6, xb = LX + 0.6, z = 0.6;
  sciA.pose(alive({ blink: blinkAt(t, 0.3), x: xa, z, face: t > T.avalancha - 0.2 ? 0.55 : 0.25, squash: breathe(t, 1) * settle(t, c[8] + 0.2, 0.1), y: hop(t, T.avalancha - 0.05, 0.12),
    look: t > T.avalancha - 0.2 ? V(SC.x - 0.3, SC.y - 0.2, -1.7) : V(xa + 0.2, 1.45, 9), handR: t > T.avalancha - 0.2 ? V(xa + 0.48, 1.5, z - 0.1) : talk(t, xa, z, 1, 1), wR: 1, handL: talk(t, xa, z, -1, 2), wL: 0.5,
    ...moodAt(t, [[0, 'neutral'], [T.cientif, 'happy'], [T.avalancha, 'surprised'], [T.placa + 0.2, 'happy']]) }, t, 1));
  sciB.pose(alive({ blink: blinkAt(t, 1.2), x: xb, z, face: -0.3, squash: breathe(t, 4), y: hop(t, T.suiza - 0.05, 0.1),
    look: t > T.placa - 0.2 ? V(SC.x + 0.3, SC.y - 0.2, -1.7) : V(xb - 0.2, 1.45, 9), handL: talk(t, xb, z, -1, 3), wL: 0.6, handR: V(xb + 0.18, 1.0, z + 0.3), wR: 0.4,
    ...moodAt(t, [[0, 'neutral'], [T.cientif, 'happy'], [T.placa, 'neutral']]) }, t, 4));
  sciA.head.getWorldPosition(hA); sciB.head.getWorldPosition(hB);
}

// =====================================================================================
// CUADRO
// =====================================================================================
const windPos = wind.geometry.attributes.position, snowPos = snowfall.geometry.attributes.position;
const slabRot = new THREE.Euler(SL, 0, 0), slabRotEnd = new THREE.Euler(0.3, 0.04, 0.02), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
qa.setFromEuler(slabRot); qb.setFromEuler(slabRotEnd);
function frame(t) {
  const sc = scen(t);
  // cielo y luz según el lugar
  const isDay = sc === 'rescue', isDusk = sc === 'trail', indoor = sc === 'office' || sc === 'lab';
  scene.background = isDay ? SKY.day : isDusk ? SKY.dusk : SKY.night;
  amb.intensity = isDay ? 1.75 : isDusk ? 1.5 : indoor ? 1.55 : 1.3;
  k.light.sun.intensity = isDay ? 2.0 : isDusk ? 1.6 : indoor ? 1.7 : 1.35;
  k.light.sun.color.setHex(isDay ? 0xfff0d6 : isDusk ? 0xffc8a0 : indoor ? 0xfff0d6 : 0xbfd0ff);
  starsC.visible = moon.visible = !isDay;
  nightSnow.forEach(m => m.material.color.setHex(isDay ? 0xffffff : 0x95a6dc));
  poseHikers(t); poseRescuers(t); poseInvestigator(t); poseScientists(t);
  pines.forEach((g, i) => { g.rotation.z = 0.02 * Math.sin(t * 1.3 + i * 1.7); });

  // --- la carpa ---
  const inCamp = sc === 'hook' || sc === 'camp' || sc === 'esc' || sc === 'rescue' || sc === 'aval';
  tent.g.visible = inCamp;
  let tentK = 1, cutK = 0, open = 0, lit = 0, squash = 1, shake = 0, knifeOn = 0, knifeY = 0.45;
  if (sc === 'hook') { const u = prog(t, -0.6, T.adentro + 0.7); cutK = u; knifeOn = win(t, -0.5, T.huyen - 0.1, 0.12); knifeY = 0.45 - 0.82 * u; open = prog(t, 0.1, 1.3); lit = 1 - 0.6 * open; shake = win(t, -0.3, T.huyen, 0.2); }
  else if (sc === 'camp') { tentK = back(lin(t, T.acampan + 0.1, T.acampan + 0.45)); lit = prog(t, T.acampan + 0.3, T.acampan + 0.8); }
  else if (sc === 'esc') { lit = 1 - 0.7 * prog(t, T.salen, T.salen + 0.5); shake = win(t, T.noche3 - 0.1, T.salen, 0.2); const u = prog(t, T.rajan - 0.05, T.salen - 0.1); cutK = u; knifeOn = win(t, T.rajan - 0.15, T.salen - 0.05, 0.12); knifeY = 0.45 - 0.82 * u; open = prog(t, T.salen - 0.2, T.salen + 0.3); }
  else if (sc === 'rescue') { cutK = 1; open = 1; squash = 0.55; }
  else if (sc === 'aval') {
    lit = 1 - prog(t, HIT, HIT + 0.3) * 0.85; squash = lerp(1, 0.32, prog(t, HIT - 0.3, HIT + 0.1));
    if (t >= c[11]) { cutK = 1; open = 1; lit = 0; squash = 1; }
  }
  tent.g.scale.set(1, Math.max(tentK, 0.001), Math.max(tentK, 0.001)); tent.body.scale.y = squash * (1 + 0.015 * shake * Math.sin(t * 40));
  tent.body.rotation.z = 0.01 * shake * Math.sin(t * 33);
  tent.slits.forEach((s, i) => { s.scale.y = Math.max(cutK * (i ? 0.85 : 1), 0.001); s.scale.x = 1 + 2.4 * open; s.visible = cutK > 0.01; });
  tent.knife.visible = knifeOn > 0.02; tent.knife.position.set(-0.55 + 0.4 * (sc === 'esc' && t > T.rajan + 0.6 ? 1 : 0), knifeY, 0.0); tent.knife.scale.setScalar(Math.max(knifeOn, 0.001));
  const flick = 0.85 + 0.1 * Math.sin(t * 13) + 0.05 * Math.sin(t * 29);
  tent.mat.emissive.setRGB(0.3 * lit * flick, 0.17 * lit * flick, 0.03 * lit * flick);
  const inside = sc === 'hook' ? 1 - prog(t, 1.0, 2.0) : sc === 'esc' ? 1 - prog(t, ESC1 - 0.1, ESC1 + 0.3) : sc === 'aval' && t > T.viento - 0.2 && t < HIT ? 1 : 0;
  tent.shadowMat.opacity = 0.55 * lit * inside; tent.people.forEach((p, i) => { p.position.y = -0.05 + 0.03 * (i % 2) + 0.025 * Math.sin(t * (sc === 'esc' || sc === 'hook' ? 14 : 2) + i * 1.7) * (1 + 2 * shake); }); tent.glow.material.opacity = 0.5 * lit * flick; tent.pl.intensity = 3 * lit * flick;
  tent.snowCap.visible = sc === 'rescue';

  // --- termómetro ---
  thermo.visible = sc === 'camp'; merc.scale.y = Math.max(lerp(0.75, 0.12, prog(t, T.treinta - 0.3, T.treinta + 0.6)), 0.01);
  thermo.scale.setScalar(Math.max(back(lin(t, T.acampan + 0.1, T.acampan + 0.45)), 0.001)); thermo.rotation.z = 0.04 * Math.sin(t * 3);

  // --- huellas ---
  const showPrints = sc === 'hook' || sc === 'esc' || sc === 'rescue' || (sc === 'aval' && t >= c[11]);
  for (const m of prints) {
    const { i, u } = m.userData; let vis = false;
    if (showPrints) { if (sc === 'rescue' || sc === 'aval') vis = true; else { const s = (sc === 'hook' ? ESC0 : ESC1) + ESC[i].d + 0.25; vis = t > s + u * 3.4; } }
    m.visible = vis;
  }

  // --- el bloque de nieve ---
  const slabOn = sc === 'aval' && t < c[11];
  slab.visible = slabOn; cutHi.visible = slabOn;
  if (slabOn) {
    const th = lerp(0.12, 1, prog(t, T.viento - 0.1, T.horas + 0.5));
    slabMesh.scale.y = th;
    const u = prog(t, T.caer - 0.3, HIT);
    slabRest(th);
    if (u <= 0) { slab.position.copy(tmp3); slab.quaternion.copy(qa); slab.position.x += 0.012 * Math.sin(t * 50) * win(t, T.bloque, T.caer, 0.2); }
    else { const uu = u * u; slab.position.lerpVectors(tmp3, slabEnd, uu); slab.position.y += 0.6 * Math.sin(PI * u) * (1 - u); slab.quaternion.slerpQuaternions(qa, qb, uu); }
    crack.visible = t > T.bloque - 0.1; crack.scale.x = Math.max(prog(t, T.bloque - 0.1, T.bloque + 0.4), 0.001);
    cutHi.material.opacity = 0.55 * win(t, T.cavaron - 0.1, T.viento + 0.2, 0.2) * (0.7 + 0.3 * Math.sin(t * 8));
  }

  // --- viento / nieve ---
  const windOn = sc === 'hook' || sc === 'esc' || sc === 'pine' || sc === 'aval' || sc === 'camp';
  wind.visible = windOn;
  if (windOn) {
    const onSlope = sc === 'aval' && t > T.viento - 0.3 && t < T.caer, cx = sc === 'pine' ? PX : CX, gust = 1 + 0.5 * Math.sin(t * 0.9);
    for (let i = 0; i < WN; i++) { const [a, b, cc, d] = windSeed[i], u = ((t * (0.12 + 0.1 * d) * gust + a) % 1);
      if (onSlope) { const s = 6.0 - 4.2 * u; windPos.setXYZ(i, CX + (b - 0.5) * 5, EDGE.y + DIR.y * s + NRM.y * (0.1 + 0.6 * cc), EDGE.z + DIR.z * s + NRM.z * (0.1 + 0.6 * cc)); }
      else windPos.setXYZ(i, cx - 7 + 14 * u, 0.1 + 4.2 * b + 0.25 * Math.sin(t * (2 + cc * 3) + i), -5 + 9 * cc); }
    windPos.needsUpdate = true;
  }
  const fallOn = sc === 'pine' || sc === 'rescue' || (sc === 'aval' && t >= c[11]); snowfall.visible = fallOn;
  if (fallOn) { const cx = sc === 'pine' ? PX : CX; for (let i = 0; i < SN; i++) { const [a, b, cc, d] = snowSeed[i], sp = 0.5 + 0.4 * d, y = 6 - ((t * sp + a * 6) % 6);
      snowPos.setXYZ(i, cx + (b - 0.5) * 10 + 0.3 * Math.sin(t * (1 + cc) + i), y, -4 + 8 * cc); } snowPos.needsUpdate = true; }

  // --- oficina ---
  drawChart(t >= T.frio - 0.1 ? 1 : 0, t >= T.tres - 0.05 ? 1 : 0);
  stampMark.visible = t > T.fuerza - 0.05; stampMark.scale.setScalar(Math.max(back(lin(t, T.fuerza - 0.05, T.fuerza + 0.2)), 0.001));
  lampO.rotation.z = 0.02 * Math.sin(t * 1.4);
  for (const [b, t0, t1, x] of [[bubYeti, T.yeti - 0.25, c[8], OX - 0.6], [bubRocket, T.pruebas - 0.2, c[8], OX + 0.9]]) {
    const s = sc === 'office' ? popIn(t, t0, t1 + 0.2) : 0; b.visible = s > 0.01;
    b.position.set(x, 2.62 + 0.05 * Math.sin(t * 2 + x), -0.6); b.scale.setScalar(Math.max(s, 0.001) * 0.78); b.rotation.z = 0.04 * Math.sin(t * 1.7 + x);
    const dx = (OX + 0.15 - x) / 0.78; b.userData.dots.forEach((d, j) => d.position.set(dx * (0.3 + 0.15 * j), -0.68 - 0.2 * j, 0.01));
  }

  // --- laboratorio ---
  if (sc === 'lab') drawScreen(t > T.avalancha - 0.1 ? ((t - T.avalancha) * 0.45) % 1.25 > 1 ? 1 : ((t - T.avalancha) * 0.45) % 1.25 : 0, 0);
  lampL.rotation.z = 0.04 * Math.sin(t * 1.1);
  steam.forEach(m => { const u = (t * 0.5 + m.userData.k) % 1; m.position.set(LX + 2.1 + 0.03 * Math.sin(t * 3 + m.userData.k * 9), LDESK.y + 0.12 + 0.3 * u, -1.15); m.scale.setScalar(0.6 + 1.4 * u); m.material.opacity = 0.5 * (1 - u); });

  // --- signos ---
  const tentTop = tmp.set(TENT.x - 0.35, 0.85, TENT.z + 0.75);
  k.glyphAt(bang, tentTop, -0.55, 0.0, 0 * (0), 0.12 * Math.sin(t * 9));
  k.glyphAt(bang2, sc === 'rescue' ? hR[1] : tentTop, sc === 'rescue' ? 0.0 : 0.55, sc === 'rescue' ? 0.55 : 0.1, sc === 'rescue' ? popIn(t, T.vacia, T.ninguno) : 0, -0.12 * Math.sin(t * 9));
  const qOn = sc === 'hook' ? popIn(t, T.nadie1 - 0.05, c[2] - 0.1) : sc === 'aval' && t >= c[11] ? popIn(t, T.paso - 0.2, END + 2) : 0;
  qMarks.forEach((m, i) => k.glyphAt(m, tmp2.set(TENT.x, 1.3, TENT.z + 0.4), [-0.5, 0, 0.5][i], [0, 0.2, 0][i] + 0.05 * Math.sin(t * 5 + i), qOn * 1.3, 0.15 * Math.sin(t * 4 + i)));
  flakes.forEach((m, i) => {
    let on = 0, p = null;
    if (sc === 'aval' && t > T.frozen - 0.8 && t < c[11]) { on = prog(t, T.frozen - 0.8, T.frozen - 0.4); p = tmp2.set(slabEnd.x, 1.9, slabEnd.z + 0.8); }
    else if (sc === 'lab') { on = popIn(t, T.avalancha - 0.05, c[9]) * 0.8; p = tmp2.set(SC.x, SC.y, -1.6); }
    if (!p) { m.visible = false; return; }
    k.glyphAt(m, p, [-1.2, 1.2, -0.8, 0.9, -1.4, 1.4][i], [0.4, 0.5, -0.4, -0.3, 0.0, -0.05][i] + 0.1 * Math.sin(t * 2 + i), on * (0.7 + 0.3 * Math.sin(t * 7 + i * 1.6)), t * 1.5 + i);
  });
  // temblor de frío (pino)
  shiver.forEach((m, i) => k.glyphAt(m, head[[2, 6][i]], [-0.38, 0.38][i], 0.05 + 0.04 * Math.sin(t * 9 + i), sc === 'pine' ? popIn(t, T.pino + 0.2, c[5]) : 0, 0));
  // polvo de nieve
  puffA(t, 0.2, -0.35, 0.75, 1); puffB(t, ESC1 + 0.1, -0.35, 0.75, 1);
  puffC(t, HIT, slabEnd.x - 1.6, 0.7, -1, 0.4); puffD(t, HIT + 0.05, slabEnd.x + 1.6, 0.7, 1, 0.4);
  puffE(t, T.pino - 0.1, PX - 0.8, 1.4, -1); puffF(t, c[9] + 0.5, CX - 3.4, -1.15, -1, 0.3);
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const esX = (t, t0) => { const u = lin(t, t0 + 0.4, t0 + 3.6); return lerp(-0.3, 3.6, u); };
k.shots([
  // gancho: la carpa de noche rajada, los excursionistas saliendo (mismo lugar: zoom de un tirón, sin cut)
  { t: 0, pos: [CX + 0.6, 1.7, 8.4], look: [CX - 0.1, 0.95, 0.4] },
  { t: T.cortan + 0.05, pos: [CX + 1.4, 0.6, 6.4], look: [CX + 0.5, 1.2, 0.6] },
  { t: T.adentro - 0.3, pos: [CX - 1.3, 1.0, 1.9], look: [CX - 0.5, 0.8, 0.2] },
  { t: T.descalzos - 0.3, pos: [CX + 4.0, 0.7, 6.4], look: [CX + 3.7, 0.6, 1.5] },
  { t: c[1], pos: [CX + 5.6, 5.0, 12.8], look: [CX + 5.9, 0.5, 2.4] },
  { t: T.nadie1 - 0.15, pos: [CX + 0.5, 1.1, 4.6], look: [CX - 0.2, 0.85, -0.2] },
  { t: T.hizo - 0.1, pos: [CX - 0.4, 0.85, 1.6], look: [CX - 0.4, 0.7, -0.1] },
  // febrero, los Urales
  { t: c[2], pos: [TX + 0.5, 2.8, 10.5], look: [TX - 2.6, 1.5, -2.5], cut: true },
  { t: T.lidera - 0.15, pos: [TX + 2.4, 1.6, 5.4], look: [TX + 0.2, 1.2, 0.4] },
  { t: T.igor - 0.1, pos: [TX + 2.4, 1.6, 4.4], look: [TX + 0.55, 1.3, 1.1] },
  { t: T.acampan - 0.5, pos: [TX + 3.7, 1.6, 4.4], look: [TX + 1.85, 1.3, 1.1], glide: true },
  // acampan
  { t: T.acampan - 0.1, pos: [CX + 2.3, 3.0, 13.5], look: [CX + 2.2, 1.0, 1.5], cut: true },
  { t: T.treinta - 0.15, pos: [CX - 1.5, 1.3, 4.6], look: [CX - 1.95, 1.05, 1.2] },
  // de noche rajan la lona
  { t: c[3] - 0.2, pos: [CX - 0.3, 1.25, 3.4], look: [CX - 0.3, 0.8, -0.3] },
  { t: T.rajan - 0.2, pos: [CX - 0.5, 0.95, 2.0], look: [CX - 0.45, 0.72, -0.1] },
  { t: T.salen - 0.2, pos: [CX + 1.5, 1.8, 9.8], look: [CX + 0.6, 0.9, 0.6] },
  { t: T.medias - 0.15, pos: [CX + 1.6, 1.2, 8.8], look: [CX + 1.4, 0.9, 1.0] },
  // el pino
  { t: c[4], pos: [PX - 1.0, 2.6, 11.0], look: [PX - 1.4, 1.1, 1.0], cut: true },
  { t: T.pino - 0.2, pos: [PX, 3.6, 15.5], look: [PX, 2.7, -0.5] },
  { t: T.bosque - 0.1, pos: [PX, 1.8, 9.6], look: [PX, 1.3, 1.2] },
  // el rescate
  { t: c[5], pos: [CX + 0.3, 2.4, 12.5], look: [CX + 0.2, 1.0, 0.4], cut: true },
  { t: T.vacia - 0.2, pos: [CX + 1.1, 1.5, 6.0], look: [CX + 0.9, 0.85, 0.5] },
  { t: T.ninguno - 0.15, pos: [CX - 0.7, 1.6, 4.6], look: [CX - 1.05, 1.4, 1.6] },
  // la oficina
  { t: c[6], pos: [OX - 0.3, 1.85, 6.4], look: [OX - 0.3, 1.75, -1.0], cut: true },
  { t: T.tres - 0.15, pos: [CH.x, CH.y + 0.25, 2.6], look: [CH.x, CH.y + 0.25, -1.73] },
  { t: c[7], pos: [OX + 0.1, 1.75, 3.6], look: [OX + 0.1, 1.15, -0.4] },
  { t: T.fuerza - 0.2, pos: [OX - 0.05, 1.7, 3.4], look: [OX - 0.05, 1.3, -0.2] },
  { t: T.nacen - 0.1, pos: [OX + 0.15, 2.05, 7.6], look: [OX + 0.15, 1.95, -0.5] },
  // el laboratorio
  { t: c[8], pos: [LX + 0.6, 1.8, 8.6], look: [LX, 1.6, -0.5], cut: true },
  { t: T.avalancha - 0.15, pos: [LX, 2.3, 6.6], look: [LX, 2.25, -0.8] },
  // la ladera: el corte, el viento, el bloque
  { t: c[9], pos: [CX - 3.5, 2.9, -4.6], look: [CX - 3.45, 0.8, -0.7], cut: true },
  { t: T.viento - 0.1, pos: [CX + 7.5, 4.0, 9.0], look: [CX - 0.5, 1.6, -2.2], cut: true },   // corte: el zoom desde la ladera atravesaba la nieve
  { t: T.bloque - 0.1, pos: [CX + 5.4, 3.6, 6.8], look: [CX - 0.5, 1.9, -2.6] },
  { t: T.caer - 0.3, pos: [CX + 6.4, 3.0, 8.6], look: [CX - 0.3, 1.3, -1.2] },
  { t: T.heridas - 0.2, pos: [CX + 1.6, 1.0, 5.2], look: [CX - 0.1, 0.7, -0.4] },
  { t: T.simularon - 0.1, pos: [CX + 5.2, 3.0, 8.6], look: [CX - 0.3, 1.3, -1.2] },
  // final
  { t: c[11], pos: [CX + 0.9, 3.4, 12.0], look: [CX + 0.1, 0.8, 0.2] },
  { t: T.paso - 0.15, pos: [CX + 1.0, 2.0, 8.2], look: [CX, 1.0, -0.2] },
]);
k.follow(t => { const sc = scen(t); return sc === 'office' ? hI : sc === 'lab' ? hA : sc === 'rescue' ? hR[0] : head[0]; });

// =====================================================================================
// CARTELES
// =====================================================================================
const above = (v, dy) => () => tmp2.copy(v).setY(v.y + dy);
tag({ text: '1959', big: true, off: BIG, from: -0.4, to: T.adentro - 0.2 });
tag({ text: '¡Desde adentro!', big: true, off: BIG, from: T.adentro - 0.15, to: T.descalzos - 0.1 });
tag({ text: 'Descalzos', big: true, off: BIG, from: T.descalzos - 0.05, to: c[1] + 0.1 });
tag({ text: 'Sin sobrevivientes', big: true, off: BIG, from: T.vuelve - 0.1, to: T.nadie1 - 0.1 });
tag({ text: '¿Por qué salieron?', big: true, off: BIG, from: T.nadie1 - 0.05, to: c[2] - 0.05 });
tag({ text: 'Urales, URSS', big: true, off: BIG, from: c[2] + 0.1, to: T.lidera - 0.15 });
tag({ text: 'Ígor Diátlov, 23', at: above(head[0], 0.45), off: [60, -230], from: T.igor - 0.05, to: T.acampan - 0.15 });
tag({ text: '-30 °C', big: true, off: BIG, from: T.treinta - 0.1, to: c[3] + 0.25 });
tag({ text: 'Cortes desde adentro', at: () => tmp2.set(TENT.x - 0.4, 0.75, TENT.z + 0.55), off: [80, -380], from: T.rajan + 0.05, to: T.medias - 0.2 });
tag({ text: 'En medias', big: true, off: BIG, from: T.medias - 0.1, to: c[4] });
tag({ text: '≈ 1,5 km', big: true, off: BIG, from: T.kilometro - 0.1, to: T.pino - 0.2 });
tag({ text: 'Un pino', at: () => tmp2.set(PX + 0.2, 4.2, -1.6), off: [150, -120], from: T.pino, to: T.bosque - 0.15 });
tag({ text: '26 de febrero', big: true, off: BIG, from: c[5] + 0.1, to: T.vacia - 0.2 });
tag({ text: 'Carpa vacía', at: () => tmp2.set(TENT.x + 0.6, 0.6, TENT.z + 0.4), off: [-40, -380], from: T.vacia - 0.05, to: T.ninguno - 0.15 });
tag({ text: 'Ninguno sobrevivió', big: true, off: BIG, from: T.ninguno - 0.05, to: c[6] });
tag({ text: '6 de frío', big: true, off: BIG, from: T.frio - 0.1, to: T.tres - 0.15 });
tag({ text: '3 con fracturas', big: true, off: BIG, from: T.tres - 0.05, to: c[7] });
tag({ text: '«Fuerza natural»', big: true, off: BIG, from: T.fuerza - 0.05, to: T.nacen - 0.1 });
tag({ text: '¿Un yeti?', at: () => tmp2.set(OX - 0.6, 3.08, -0.6), off: [0, -70], from: T.yeti, to: c[8] });
tag({ text: '¿Pruebas militares?', at: () => tmp2.set(OX + 0.9, 3.08, -0.6), off: [-40, -150], from: T.pruebas + 0.05, to: c[8] });
tag({ text: '2021', big: true, off: BIG, from: c[8] + 0.05, to: T.cientif - 0.1 });
tag({ text: 'Johan Gaume', at: above(hA, 0.4), off: [-20, -220], from: T.cientif, to: T.avalancha - 0.2 });
tag({ text: 'Alexander Puzrin', at: above(hB, 0.4), off: [-60, -330], from: T.cientif + 0.15, to: T.avalancha - 0.2 });
tag({ text: 'Avalancha de placa', big: true, off: BIG, from: T.avalancha - 0.05, to: c[9] });
tag({ text: 'El corte', at: () => tmp2.copy(shovel.position).setY(0.4), off: [-60, 200], from: T.cavaron, to: T.viento - 0.1 });
tag({ text: 'Horas de viento', big: true, off: BIG, from: T.viento - 0.05, to: c[10] });
tag({ text: '≈ 5 m de nieve', at: () => slab.getWorldPosition(tmp2), off: [-120, -260], from: T.bloque, to: T.camioneta - 0.1 });
tag({ text: 'Como una camioneta', big: true, off: BIG, from: T.camioneta - 0.05, to: T.heridas - 0.2 });
tag({ text: '¿Las fracturas?', big: true, off: BIG, from: T.heridas - 0.1, to: T.simularon - 0.15 });
tag({ text: 'Simulado con Frozen', big: true, off: BIG, from: T.frozen - 0.6, to: c[11] });
tag({ text: 'No lo explica todo', big: true, off: BIG, from: c[11] + 0.05, to: T.paso - 0.2 });
tag({ text: '¿Qué pasó esa noche?', big: true, off: BIG, from: T.paso - 0.1, to: END + 1 });

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.5);
sfx(T.adentro - 0.05, 'boom', 0.45);
sfx(T.huyen - 0.1, 'puff', 0.5);
sfx(T.treinta - 0.1, 'hiss', 0.35);
sfx(T.rajan + 0.05, 'tap', 0.4);
const IMP1 = at('la', c[6]), IMP2 = at('un', c[10]);          // arranca la voz tras el silencio de cada impacto
sfx(IMP1 - 0.03, 'riser_to', 0.9); sfx(IMP1, 'boom', 0.5);
sfx(T.fuerza - 0.05, 'thud', 0.6);
sfx(T.bloque, 'tap', 0.5);
sfx(IMP2 - 0.03, 'riser_to', 0.9); sfx(IMP2, 'boom', 0.5);
sfx(HIT - 0.4, 'roll', 0.6); sfx(HIT, 'thud', 0.9);
sfx(T.paso - 0.15, 'boom', 0.5);

k.run(frame);
