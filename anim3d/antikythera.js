// Episodio (misterios): el mecanismo de Anticitera, el aparato de engranajes griego sacado de un naufragio.
// Decorados lado a lado en x:  0 FONDO DEL MAR (buzo, bloque verde, restos del barco)   40 BARCO DE ESPONJEROS
//   80 LABORATORIO de rayos X   120 TALLER GRIEGO (dial de Sol y Luna)   160 TORRE DEL RELOJ MEDIEVAL.
//   El final vuelve al fondo del mar igual que el cuadro 0 (loop).
//
// LISTA DE TOMAS (una cada 1,5-2 s, con su acción)
//  F1 (0-4,1)   0.0 general: buzo ENTERO y centrado saca del fondo el bloque verde (cartel desde 0)
//               0.9 primer plano de la cara con casco; 1.8 detalle del bloque con el engranaje; 2.6 contrapicado: lo alza,
//               burbujas y peces; 3.4 general lateral: peces cruzan, engranaje gira
//  F2 (4,1-8,4) 4.1 primer plano del bloque con engranajes girando; 4.9 buzo sorprendido con "?"; 5.8 general de los restos
//               del barco (costillas, ánforas); 6.6 detalle ánfora; 7.4 contrapicado del buzo con el bloque
//  F3 (8,4-14,3) BARCO: 8.4 general de la cubierta; 9.6 primer plano esponjero; 10.6 bomba de aire girando;
//               11.5 medio: dos hombres con el bloque; 12.4 detalle del bloque corroído; 13.3 primer plano capitán; 13.9 contrapicado
//  F4 (14,3-18,7) LAB: 14.3 general; 15.2 primer plano científica con lupa; 16.2 detalle bloque en la mesa; 17.0 contrapicado máquina;
//               17.8 primer plano de la pantalla que se enciende
//  F5 (18,7-25,1) 18.7 primer plano científico sorprendido; 19.6 general: pantalla con engranajes; 20.4 contrapicado;
//               21.2 detalle engranajes grandes; 22.2 primer plano científica; 23.1 detalle; 24.0 general con "!"
//  F6 (25,1-26,5) 25.1 primer plano cara con "!"; 25.8 detalle pantalla
//  F7 (26,5-35,2) TALLER: 26.5 general artesano girando manivela; 27.5 detalle del dial; 28.5 primer plano artesano;
//               29.5 contrapicado del dial; 30.4 detalle eclipse; 31.5 general; 32.4 primer plano artesano con copa y laurel;
//               33.4 detalle aguja; 34.3 contrapicado
//  F8 (35,2-41) RELOJ: 35.2 general torre; 36.2 contrapicado torre; 37.0 primer plano monje; 37.9 detalle dial;
//               38.8 general con gente; 39.7 primer plano monje; 40.3 detalle engranajes
//  F9 (41-46,7) 41.1 TALLER general con "?"; 42.0 primer plano artesano; 43.1 SEA restos del barco; 43.9 detalle ánfora;
//               44.6 contrapicado; 45.1 TALLER estante con tres cajas "?"; 45.9 primer plano artesano
//  F10 (46,7-49,3) LAB: 46.75 general dos científicos discuten; 47.6 primer plano; 48.3 pantalla; 48.9 contrapicado
//  F11 (49,3-54,7) SEA igual que el cuadro 0: 49.35 general; 50.2 cara; 51.1 detalle; 51.9 contrapicado; 52.7 cara; 53.5 general
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, lamp, hills } from '/lib/decor.js';

const k = await setup('antikythera', { sky: [[0, '#3f9fd6'], [0.5, '#86d0ea'], [1, '#d6f1ff']], light: { ambient: 1.5, sun: 1.5 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const SX = 0, BX = 40, LX = 80, TX = 120, RX = 160;

// ---------------- tiempos ----------------
const T = {
  eng1: at('engranajes', 0), raro2: at('raro', c[1]), dos: at('dos', c[1]), mil: at('mil', c[1]),
  espo: at('esponjas', c[2]), griego: at('griego', c[2]), corr: at('corroido', c[2]),
  dec: at('decadas', c[3]), rayos: at('rayos', c[3]),
  incre: at('increible', c[4]), trein: at('treinta', c[4]), encaj: at('encajados', c[4]),
  raro5: at('raro', c[5]),
  sol: at('sol', c[6]), eclip: at('eclipses', c[6]), juegos: at('juegos', c[6]), griegos: at('griegos', c[6]),
  nada: at('nada', c[7]), rel: at('relojes', c[7]), edad: at('edad', c[7]), mil8: at('mil', c[7] + 1),
  quien: at('quien', c[8]), barco9: at('barco', c[8]), otros: at('otros', c[8]),
  disc: at('discute', c[9]),
  buzo: at('buzo', c[10]), esc: at('escondia', c[10]),
};
const inR = (t, a, b) => t >= a && t < b;

// ---------------- piezas comunes ----------------
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const G = k.glyphAt;
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
const toCam = (x, y = 1.3) => V(x, y, 3.2);
const qM = Array.from({ length: 6 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 4 }, () => k.glyph('!', '#ffd23a', 0.5));
const heads = { buz: V(0, 0, 0), s1: V(0, 0, 0), s2: V(0, 0, 0), art: V(0, 0, 0), mon: V(0, 0, 0), e1: V(0, 0, 0), e2: V(0, 0, 0), cap: V(0, 0, 0) };
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const sm = (a, b, t) => { const u = clamp01((t - a) / (b - a)); return u * u * (3 - 2 * u); };

// engranaje con dientes (extruido); sale mirando a +z
function gearMesh(r, teeth, th, color, holes = 4) {
  const ro = r * 1.1, ri = r * 0.88, sh = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * PI * 2, da = PI * 2 / teeth;
    const pts = [[a, ri], [a + da * 0.14, ro], [a + da * 0.4, ro], [a + da * 0.54, ri]];
    pts.forEach(([an, rr], j) => { const x = Math.cos(an) * rr, y = Math.sin(an) * rr; (i === 0 && j === 0) ? sh.moveTo(x, y) : sh.lineTo(x, y); });
  }
  sh.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0, r * 0.2, 0, PI * 2, true); sh.holes.push(hole);
  for (let i = 0; i < holes; i++) { const a = i / holes * PI * 2 + 0.4, p = new THREE.Path(); p.absarc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.17, 0, PI * 2, true); sh.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false, curveSegments: 6 });
  const m = new THREE.Mesh(g, flat(color)); outlined(m, 0.012); m.castShadow = true; return m;
}
// tren de engranajes que se ve engranado: defs = [x, y, r, dientes]; devuelve actualizador(t)
function gearTrain(parent, defs, colors, th = 0.06) {
  const g = new THREE.Group(); parent.add(g);
  const list = defs.map(([x, y, r, n], i) => { const m = gearMesh(r, n, th, colors[i % colors.length], n > 12 ? 5 : 3); m.position.set(x, y, 0); g.add(m); return { m, n, dir: i % 2 ? -1 : 1, ph: i * 0.37 }; });
  const upd = (t, sp = 1) => list.forEach(o => { o.m.rotation.z = o.ph + o.dir * sp * t * 5 / o.n; });
  upd.group = g; return upd;
}
const BRONZE = [0xc8923a, 0xb07a2e, 0xd8a64a, 0xa86d2a];

// ---------------- el bloque verde con engranajes (se reubica en cada decorado) ----------------
const BL = new THREE.Group(); scene.add(BL);
{
  const rock = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), flat(0x5f9070)), 0.03); rock.scale.set(1.25, 1.0, 0.7); BL.add(rock);
  for (const [x, y, z, r, col] of [[-0.3, 0.2, 0.2, 0.09, 0x7fb08e], [0.34, -0.12, 0.2, 0.11, 0x4d7a5a], [0.1, -0.28, 0.22, 0.08, 0x8a5a3a], [-0.32, -0.12, 0.2, 0.07, 0x86b898], [0.22, 0.28, 0.17, 0.07, 0x8a5a3a]]) {
    const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), flat(col)), 0.012); b.position.set(x, y, z); BL.add(b); }
  const g1 = gearMesh(0.2, 14, 0.07, 0xd6a24a, 4); g1.position.set(-0.02, 0.0, 0.2); g1.name = 'g1'; BL.add(g1);
  const g2 = gearMesh(0.11, 9, 0.07, 0xb07a2e, 3); g2.position.set(0.25, -0.08, 0.2); g2.name = 'g2'; BL.add(g2);
  const g3 = gearMesh(0.09, 8, 0.07, 0xc8923a, 3); g3.position.set(-0.25, 0.14, 0.2); g3.name = 'g3'; BL.add(g3);
}
const blGear = (t) => { BL.getObjectByName('g1').rotation.z = t * 1.1; BL.getObjectByName('g2').rotation.z = -t * 1.9; BL.getObjectByName('g3').rotation.z = -t * 2.3; };

// ---------------- personajes ----------------
const BUZ = mk({ shirt: 0x6b6f78, skin: 0xe6b98c, hair: 0x2b2118, mustache: true, detail: ['belt', 'buttons'], trim: 0xb9906a });
{ // casco de buzo de bronce (abierto adelante) + ring + manguera
  const helm = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.38, 22, 16), flat(0xb87a3a)), 0.02); helm.position.set(0, 0.02, -0.13); BUZ.head.add(helm);
  const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.05, 8, 26), flat(0xd8a050)), 0.012); ring.position.set(0, 0.0, 0.15); BUZ.head.add(ring);
  for (const a of [0.9, 2.2]) { const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), flat(0xf0d090)); bolt.position.set(Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0.2); BUZ.head.add(bolt); }
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0.3, -0.45), V(-0.1, 1.2, -0.9), V(0.3, 3, -1.2), V(0.1, 6, -1.4), V(0.4, 11, -1.6)]), 24, 0.035, 6), flat(0x4a3a2a)); BUZ.head.add(hose);
  const ph = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.5, 10), flat(0x9aa0a8)); ph.position.set(0, -0.6, -0.05); BUZ.root.add(ph); // tanque de lastre en la espalda (bajo la cabeza)
  ph.position.set(0, 0.95, -0.28); ph.rotation.z = 0;
}
const ESP1 = mk({ shirt: 0xd9d2b6, skin: 0xd8a47a, hair: 0x2b2118, mustache: true, detail: ['belt', 'collar'], trim: 0x8a6a4a });
const ESP2 = mk({ shirt: 0x7a9ab0, skin: 0xe0b08a, hair: 0x4a3222, detail: ['belt', 'stripes'], trim: 0xf4f1e8 });
const CAP = mk({ shirt: 0x34506e, skin: 0xd8a47a, hair: 0xb8b8b8, hat: { type: 'kepi', color: 0x23262d, band: 0xc8a040 }, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xe9dcc0 });
const SC1 = mk({ shirt: 0xf2f2f2, skin: 0xf0c8a4, hair: 0x5a3a2a, detail: ['collar', 'buttons'], trim: 0x9fbfd6 });
const SC2 = mk({ shirt: 0xf2f2f2, skin: 0xd8a47a, hair: 0x23262d, mustache: true, detail: ['collar', 'buttons', 'tie'], trim: 0x6a8a9a });
const ART = mk({ shirt: 0xe9dcb8, skin: 0xd8a47a, hair: 0x2b2118, mustache: true, detail: ['belt'], trim: 0xb0803a });
const MON = mk({ shirt: 0x6a4a30, skin: 0xf0c8a4, hair: 0x6a4a30, detail: ['belt'], trim: 0xe9dcc0 });
const BUZ2 = mk({ shirt: 0x7a6a58, skin: 0xd8a47a, hair: 0x4a3222, detail: ['belt', 'buttons'], trim: 0xb9906a });
{ const helm = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.38, 22, 16), flat(0xa86a30)), 0.02); helm.position.set(0, 0.02, -0.13); BUZ2.head.add(helm);
  const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.05, 8, 26), flat(0xd8a050)), 0.012); ring.position.set(0, 0.0, 0.15); BUZ2.head.add(ring);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0.3, -0.45), V(0.1, 1.2, -0.9), V(-0.2, 3, -1.2), V(0, 6, -1.4), V(-0.3, 11, -1.6)]), 24, 0.035, 6), flat(0x4a3a2a)); BUZ2.head.add(hose); }
const PEOPLE = [BUZ, BUZ2, ESP1, ESP2, CAP, SC1, SC2, ART, MON];

// =====================================================================================
// FONDO DEL MAR (x = 0)
// =====================================================================================
k.plane(scene, new THREE.MeshBasicMaterial({ map: cvTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fe0f4'); gr.addColorStop(0.3, '#62bfe4'); gr.addColorStop(0.7, '#2f94c8'); gr.addColorStop(1, '#2a7fb4'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) }), 60, 60, SX, 22, -18);
surface(scene, tex.grass({ base: '#e6d09a', blade: '#d2b676', light: '#f4e4b4', seed: 5 }, 14, 10), 40, 46, SX, 0, -8, true);
for (const [x, z, s] of [[-6, -6, 1.3], [5, -8, 1.8], [-10, -10, 2.2], [9, -4, 1.0], [-3, -12, 2.6]]) { const r = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 * s, 0), flat(0x7e8fa0)), 0.03); r.scale.y = 0.6; r.position.set(SX + x, 0.3 * s, z); scene.add(r); }
const algae = [];
for (let i = 0; i < 26; i++) { const x = -13 + i + (rnd() - 0.5), z = -3.5 - rnd() * 8, h = 1.2 + rnd() * 1.6; if (Math.abs(x) < 1.6 && z > -5) continue;
  const g = new THREE.Group(); g.position.set(SX + x, 0, z); scene.add(g);
  const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1 + rnd() * 0.07, h, 7), flat(i % 3 ? 0x3fa86a : 0x2f8f58)), 0.02); m.position.y = h / 2; g.add(m); algae.push({ g, ph: rnd() * 6 }); }
for (const [x, z, col] of [[-4, -3, 0xe0607a], [6, -3.5, 0xf08a4a], [3.6, -6, 0xe0607a], [-8, -5, 0xf0b04a]]) { for (let j = 0; j < 4; j++) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2 + 0.05 * (j % 2), 10, 8), flat(col)), 0.015); b.position.set(SX + x + j * 0.22 - 0.3, 0.2 + 0.18 * (j % 3), z - j * 0.05); scene.add(b); } }
function amphora(x, y, z, rotz = 0, rotx = 0, s = 1) {
  const pts = [[0.001, 0], [0.13, 0.02], [0.24, 0.3], [0.27, 0.55], [0.2, 0.82], [0.1, 0.95], [0.12, 1.05], [0.14, 1.1], [0.09, 1.08]].map(([r, h]) => new THREE.Vector2(r * s, h * s));
  const m = outlined(new THREE.Mesh(new THREE.LatheGeometry(pts, 14), flat(0xb8663a)), 0.02); m.position.set(x, y, z); m.rotation.z = rotz; m.rotation.x = rotx; scene.add(m);
  for (const sd of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.1 * s, 0.025 * s, 6, 10, PI), flat(0x9a5230)); h.position.set(0, 0.82 * s, 0); h.rotation.z = sd > 0 ? -PI / 2 : PI / 2; h.position.x = sd * 0.16 * s; m.add(h); }
  return m;
}
amphora(SX - 1.6, 0, -3.0, -0.4, 0, 1.1); amphora(SX + 1.0, 0, -3.4, 1.0, 0, 1.0); amphora(SX - 3.0, 0, -2.4, 0.5, 0, 1.0); amphora(SX + 3.6, 0, -2.0, -0.9, 0.2, 1.1); amphora(SX - 5.0, 0, -4.6, 0, 0, 1.3); amphora(SX + 6.0, 0, -5.5, 1.1, 0, 1.2); amphora(SX + 1.8, 0.22, -3.2, -1.4, 0.3, 0.9);
// restos del barco: costillas y tablones
for (const [x, z, r, a0] of [[-1.2, -5.2, 2.3, 0.0], [1.7, -6.4, 2.6, 0.1], [-3.8, -6.8, 2.0, -0.1], [4.6, -7.6, 2.2, 0.0]]) { const rib = outlined(new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 8, 24, PI), flat(0x7a5a3a)), 0.02); rib.position.set(SX + x, 0, z); rib.rotation.z = a0; scene.add(rib); }
for (const [x, z, w, rz] of [[-0.2, -4.1, 3.2, 0.05], [2.8, -5.0, 2.6, -0.08], [-4.8, -4.4, 2.4, 0.1]]) { const p = block(scene, 0x6a4a2a, -w / 2, w / 2, 0, 0.14, -0.3, 0.3, 0.02); p.position.set(SX + x, 0.1, z); p.rotation.y = rz; }
const bubbles = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xeaffff, transparent: true, opacity: 0.8 })); scene.add(m); return m; });
const FISHCOL = [0xf0a030, 0xf0d040, 0x5a9ae0, 0xe06a50, 0xf0a030, 0x7ad0a0, 0xf0d040, 0x5a9ae0, 0xe06a50, 0xf0a030, 0x7ad0a0, 0xf0d040];
const fish = FISHCOL.map((col, i) => {
  const g = new THREE.Group(); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), flat(col)), 0.015); b.scale.set(1.5, 0.85, 0.5); g.add(b);
  const tl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 4), flat(col)), 0.012); tl.rotation.z = PI / 2; tl.position.x = -0.4; g.add(tl);
  const e = new THREE.Mesh(new THREE.CircleGeometry(0.04, 8), basic(0xffffff)); e.position.set(0.22, 0.05, 0.13); g.add(e); const pu = new THREE.Mesh(new THREE.CircleGeometry(0.02, 8), INK); pu.position.set(0.23, 0.05, 0.135); g.add(pu);
  return { g, z: -0.6 - (i % 4) * 1.4 - (i > 3 ? 0.4 : 0), y: 0.9 + (i * 0.73) % 3.2, sp: (0.6 + 0.12 * (i % 4)) * (i % 2 ? 1 : -1), ph: i * 1.7, x0: -12 + i * 2.4 };
});

// =====================================================================================
// BARCO DE ESPONJEROS (x = 40)
// =====================================================================================
k.plane(scene, basic(0x2c86c0), 44, 44, BX, 0, -10, true);
for (let i = 0; i < 14; i++) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.5, 10), basic(0x6cb8e4)); w.rotation.x = -PI / 2; w.scale.set(1.8 + rnd(), 0.28, 1); w.position.set(BX - 13 + rnd() * 26, 0.01, -3 - rnd() * 12); scene.add(w); }
for (const [x, y, s] of [[-9, 8.5, 1.4], [-2, 10.5, 1.1], [8, 9.5, 1.5]]) k.cloud(BX + x, y, -24, s * 2);
k.birds([[BX, 9.2, 0], [BX, 8.0, 7]], -12);
const boat = new THREE.Group(); boat.position.set(BX, 0, 0); scene.add(boat);
{ // casco: cubierta + costados + proa
  block(boat, 0x8a5a30, -3.4, 3.4, 0.5, 0.9, -1.6, 1.6, 0.025);
  block(boat, 0x6a4424, -3.6, 3.6, 0.0, 0.5, -1.7, 1.7, 0.025);
  block(boat, 0x9a6a3a, -3.6, 3.6, 0.9, 1.25, -1.7, -1.5, 0.02); block(boat, 0x9a6a3a, -3.6, 3.6, 0.9, 1.25, 1.5, 1.7, 0.02);
  const bow = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.0, 4), flat(0x6a4424)), 0.025); bow.rotation.z = -PI / 2; bow.rotation.x = PI / 4; bow.position.set(4.5, 0.25, 0); boat.add(bow);
  block(boat, 0x4a2e16, -0.2, 0.2, 0.9, 6.4, -0.2, 0.2, 0.02);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.8), new THREE.MeshLambertMaterial({ color: 0xf1e6c8, side: THREE.DoubleSide })); sail.position.set(0.9, 4.2, 0.1); boat.add(sail);
  block(boat, 0xb08a58, -3.0, -1.6, 0.9, 2.0, -1.0, 1.0, 0.02);                           // cabina
  for (let i = 0; i < 5; i++) { const sp = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.28 + 0.05 * (i % 2), 10, 8), flat(i % 2 ? 0xd9b86a : 0xc8a050)), 0.015); sp.position.set(1.2 + (i % 3) * 0.55, 1.0 + 0.1 * (i % 2), -1.1 + 0.1 * i); boat.add(sp); }
}
// bomba de aire (manivela que gira)
const pumpW = new THREE.Group(); pumpW.position.set(BX + 2.5, 1.6, 1.0); scene.add(pumpW);
{ const w = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 20), flat(0x3a3a44)), 0.01); pumpW.add(w); for (let i = 0; i < 3; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.05), flat(0x3a3a44)); sp.rotation.z = i * PI / 3; pumpW.add(sp); } const hd = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), flat(0xd8a050)); hd.position.set(0.36, 0, 0.08); pumpW.add(hd); block(scene, 0x6a6a74, BX + 2.2, BX + 2.8, 0.9, 1.6, 0.8, 1.1, 0.02); }
const swell = (t) => 0.08 * Math.sin(t * 1.6);

// =====================================================================================
// LABORATORIO de rayos X (x = 80)
// =====================================================================================
surface(scene, tex.tiles({ base: '#d8e4ea', line: '#aebfc9', n: 6 }, 10, 8), 40, 30, LX, 0, 0, true);
surface(scene, tex.tiles({ base: '#b8d4e4', line: '#8fb0c6', n: 8 }, 12, 4), 44, 14, LX, 7, -3.4);
block(scene, 0x4a6a82, LX - 22, LX + 22, 0, 0.5, -3.4, -3.2, 0.0);
const labTable = block(scene, 0x8a96a2, LX - 1.5, LX + 0.4, 0.0, 1.0, -0.6, 0.6, 0.025); // mesa con el bloque
block(scene, 0xcfd8e0, LX - 1.7, LX + 0.6, 1.0, 1.1, -0.75, 0.75, 0.02);
const gantry = new THREE.Group(); gantry.position.set(LX + 4.6, 1.8, -1.6); scene.add(gantry);
const gantRing = outlined(new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.45, 12, 34), flat(0xe8eef4)), 0.03); gantry.add(gantRing);
const gantGlow = new THREE.Mesh(new THREE.CircleGeometry(1.0, 28), new THREE.MeshBasicMaterial({ color: 0x1a2f4a })); gantGlow.position.z = -0.05; gantry.add(gantGlow);
for (const a of [0.4, 1.1, 1.8]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.07, 8), basic(0x44e08a)); l.position.set(Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0.46); gantry.add(l); }
const bed = block(scene, 0x9aa6b0, LX + 3.2, LX + 6.0, 1.3, 1.4, -1.9, -1.3, 0.015); block(scene, 0x6a7886, LX + 5.8, LX + 6.2, 0.0, 1.3, -1.9, -1.3, 0.02);
// pantalla grande con los engranajes
const SCR = new THREE.Group(); SCR.position.set(LX - 3.1, 3.6, -3.0); scene.add(SCR);
block(SCR, 0x23303c, -2.2, 2.2, -1.7, 1.7, -0.1, 0.1, 0.03);
const scrBg = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.3), new THREE.MeshBasicMaterial({ color: 0x0c2036 })); scrBg.position.z = 0.12; SCR.add(scrBg);
const scrGears = gearTrain(SCR, [[-1.1, 0.5, 0.75, 22], [0.45, 0.62, 0.55, 16], [1.45, 0.1, 0.42, 12], [0.3, -0.7, 0.8, 24], [-1.15, -1.0, 0.45, 13], [1.35, -1.05, 0.38, 11]], [0x66d8ff, 0x8ae8ff, 0x4ab8e8], 0.05);
scrGears.group.position.z = 0.15;
const scan = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.08), new THREE.MeshBasicMaterial({ color: 0xaaf0ff, transparent: true, opacity: 0.7 })); scan.position.z = 0.2; SCR.add(scan);
for (let i = 0; i < 3; i++) block(scene, 0xbfc9d2, LX - 9.4 + 0.0, LX - 9.0, 0.0 + i * 0, 4.6, -3.0, -2.6, 0.02);
block(scene, 0x9ab0c0, LX - 8, LX - 5.6, 2.0, 2.15, -3.2, -2.6, 0.02); block(scene, 0x9ab0c0, LX - 8, LX - 5.6, 3.1, 3.25, -3.2, -2.6, 0.02);
for (let i = 0; i < 4; i++) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.4, 10), flat([0x7ac8a0, 0xe0a050, 0x7aa0e0, 0xd87a8a][i])), 0.01); b.position.set(LX - 7.6 + i * 0.55, 2.35, -2.9); scene.add(b); const b2 = b.clone(); b2.position.y = 3.35; scene.add(b2); }
const lens = new THREE.Group(); scene.add(lens);
{ const rg = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 18), flat(0x23262d)), 0.008); lens.add(rg); const hnd = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 6), flat(0x23262d)); hnd.position.set(0.0, -0.36, 0); lens.add(hnd);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.19, 14), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.35 })); lens.add(gl); }

// =====================================================================================
// TALLER GRIEGO (x = 120)
// =====================================================================================
surface(scene, tex.tiles({ base: '#e6d6b0', line: '#bda57a', n: 4 }, 10, 8), 40, 30, TX, 0, 0, true);
surface(scene, tex.bricks({ base: '#d8b88a', mortar: '#b08c5e', rows: 8, cols: 5 }, 12, 4), 44, 16, TX, 8, -3.6);
for (const x of [-7, -3.5, 3.5, 7]) { const col = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 7, 14), flat(0xf0e6cc)), 0.025); col.position.set(TX + x, 3.5, -3.1); scene.add(col); block(scene, 0xe6dab8, TX + x - 0.6, TX + x + 0.6, 6.9, 7.3, -3.7, -2.5, 0.02); block(scene, 0xe6dab8, TX + x - 0.6, TX + x + 0.6, 0, 0.3, -3.7, -2.5, 0.02); }
const sky2 = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.8), new THREE.MeshBasicMaterial({ color: 0x8ad0f0 })); sky2.position.set(TX - 0.0, 4.2, -3.55); scene.add(sky2);
const tbl = block(scene, 0x8a5a30, TX - 2.4, TX + 2.4, 0.9, 1.1, -0.7, 0.7, 0.025); for (const [x, z] of [[-2.2, -0.55], [2.2, -0.55], [-2.2, 0.55], [2.2, 0.55]]) block(scene, 0x6a4424, TX + x - 0.1, TX + x + 0.1, 0, 0.9, z - 0.1, z + 0.1, 0.015);
amphora(TX - 5.6, 0, -1.6, 0, 0, 1.2); amphora(TX + 5.8, 0, -1.4, 0, 0, 1.0);
// el aparato nuevo: caja con dial de Sol y Luna + engranajes a la vista
const APP = new THREE.Group(); APP.position.set(TX + 0.2, 1.1, -0.1); scene.add(APP);
block(APP, 0x9a6a3a, -1.3, 1.3, 0, 2.5, -0.35, 0.05, 0.025);
const dial = new THREE.Mesh(new THREE.CircleGeometry(0.95, 36), flat(0xd8a64a)); dial.position.set(-0.1, 1.5, 0.07); APP.add(dial);
for (const [r, tb, col] of [[0.95, 0.05, 0x5a3a1a], [0.62, 0.025, 0x8a5a2a]]) { const rn = new THREE.Mesh(new THREE.TorusGeometry(r, tb, 6, 40), flat(col)); rn.position.set(-0.1, 1.5, 0.09); APP.add(rn); }
for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2, mk2 = new THREE.Mesh(new THREE.BoxGeometry(0.025, i % 2 ? 0.07 : 0.12, 0.02), basic(0x5a3a1a)); mk2.position.set(-0.1 + Math.cos(a) * 0.8, 1.5 + Math.sin(a) * 0.8, 0.09); mk2.rotation.z = a - PI / 2; APP.add(mk2); }
const sunD = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.17, 18), flat(0xffd23a)), 0.012); sunD.position.z = 0.12; APP.add(sunD);
const sunR = new THREE.Mesh(new THREE.RingGeometry(0.19, 0.27, 16, 1), basic(0xffe58a)); sunR.position.z = 0.115; APP.add(sunR);
const moonD = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.16, 18), flat(0xe8eefc)), 0.012); moonD.position.z = 0.16; APP.add(moonD);
const eclipseRing = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.21, 20), basic(0xffe58a)); eclipseRing.position.z = 0.13; APP.add(eclipseRing);
const needle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.55, 0.02), basic(0x23262d)); needle.position.set(-0.1, 1.5, 0.14); APP.add(needle);
const needleG = new THREE.Group(); needleG.position.set(-0.1, 1.5, 0.14); APP.add(needleG); needleG.add(needle); needle.position.set(0, 0.27, 0);
const appGears = gearTrain(APP, [[1.55, 0.7, 0.34, 12], [2.05, 1.1, 0.26, 9], [1.7, 1.6, 0.3, 11]], BRONZE, 0.07); appGears.group.position.set(0, 0.2, 0.0);
const tblGears = gearTrain(scene, [[TX - 1.9, 1.3, 0.25, 10], [TX - 1.4, 1.35, 0.2, 8]], BRONZE, 0.06); tblGears.group.position.set(0, 0, 0.2);
const crank = new THREE.Group(); crank.position.set(TX + 1.55, 1.7, 0.1); scene.add(crank);
{ const w = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), flat(0x6a4424)), 0.008); w.rotation.z = PI / 2; w.position.x = 0.25; crank.add(w); const kn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), flat(0xd8a050)), 0.01); kn.position.x = 0.5; crank.add(kn); }
// copa y corona de laurel (los juegos)
const trophy = new THREE.Group(); trophy.position.set(TX - 1.6, 1.1, 0.25); scene.add(trophy);
{ const cup = outlined(new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.14, 0.02], [0.05, 0.14], [0.05, 0.25], [0.22, 0.36], [0.2, 0.5], [0.16, 0.5]].map(([r, h]) => new THREE.Vector2(r, h)), 14), flat(0xf0c040)), 0.015); trophy.add(cup);
  const wr = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 8, 22, PI * 1.5), flat(0x4aa860)), 0.01); wr.position.set(0, 0.5, 0.0); wr.rotation.z = PI * 0.75; trophy.add(wr); trophy.scale.setScalar(1.4); }
const shelf = new THREE.Group(); scene.add(shelf);
block(shelf, 0x8a5a30, TX - 4.2, TX + 4.2, 4.2, 4.35, -3.4, -2.8, 0.02);
const qBoxes = [-2.6, 0, 2.6].map(dx => { const b = block(scene, 0xb08a58, TX + dx - 0.7, TX + dx + 0.7, 4.35, 5.35, -3.4, -2.9, 0.02); return b; });

// =====================================================================================
// TORRE DEL RELOJ MEDIEVAL (x = 160)
// =====================================================================================
surface(scene, tex.cobble({ base: '#9a9aa8', line: '#6a6a7a', rows: 5, cols: 6 }, 14, 8), 40, 36, RX, 0, -6, true);
block(scene, 0xb8b0a0, RX - 2.3, RX + 2.3, 0, 8.4, -3.8, -2.0, 0.035);
for (let i = 0; i < 8; i++) { block(scene, 0xa49c8a, RX - 2.3, RX + 2.3, 0.9 * i + 0.4, 0.9 * i + 0.5, -2.02, -1.98, 0.0); }
const roof = outlined(new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.8, 4), flat(0x9a3a3a)), 0.03); roof.rotation.y = PI / 4; roof.position.set(RX, 9.8, -2.9); scene.add(roof);
const clockF = new THREE.Group(); clockF.position.set(RX, 5.6, -1.98); scene.add(clockF);
{ const face = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), flat(0xf2ead0)); clockF.add(face);
  const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.12, 8, 44), flat(0x3a4a7a)), 0.015); clockF.add(rim);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), flat(0x3a4a7a)); inner.position.z = 0.02; clockF.add(inner);
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.03), basic(0x2b2f3a)); m.position.set(Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0.04); m.rotation.z = a - PI / 2; clockF.add(m); }
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), basic(0xffd23a)); sun.position.set(0, 0.5, 0.05); clockF.add(sun); const moon = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), basic(0xe8eefc)); moon.position.set(0, -0.5, 0.05); clockF.add(moon); }
const hand1 = new THREE.Group(), hand2 = new THREE.Group(); hand1.position.z = hand2.position.z = 0.09; clockF.add(hand1, hand2);
{ const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.04), basic(0xffd23a)); b1.position.y = 0.55; hand1.add(b1); const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.0, 0.04), basic(0xf2ead0)); b2.position.y = 0.45; hand2.add(b2); }
// ventana con engranajes a la vista
block(scene, 0x1e1a2a, RX - 1.7, RX + 1.7, 1.2, 3.4, -2.05, -1.9, 0.02);
const towGears = gearTrain(scene, [[RX - 0.9, 2.55, 0.55, 18], [RX + 0.3, 2.5, 0.42, 14], [RX + 1.1, 2.05, 0.32, 10], [RX - 0.3, 1.75, 0.3, 9]], BRONZE, 0.07); towGears.group.position.z = -1.85;
facade(scene, RX - 9, RX - 4.4, 4.6, -4.6, { wall: '#c8b898', roof: '#6d5a7a', shutter: '#4f8f6b', awning: '#c8443a', seed: 31 }); facade(scene, RX + 4.4, RX + 9, 5.0, -4.6, { wall: '#d8c8a0', roof: '#6d5a7a', shutter: '#8f5a4f', awning: '#3f6e8a', seed: 32 });
k.walker({ toon: { shirt: 0x8a5f4a, hair: 0x23262d, detail: ['belt'] }, cx: RX, z: -1.0, speed: 0.8, off: 3, dir: -1 });
k.walker({ toon: { shirt: 0x3f8a6e, hair: 0xe0b050, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['belt'] }, cx: RX, z: -0.5, speed: 1.2, off: 8, dir: 1 });

// =====================================================================================
// cuadro
// =====================================================================================
const S = { sea1: [0, c[2] - 0.0 + 0.0], ship: [c[2], c[3]], lab1: [c[3], c[6]], tal1: [c[6], c[7]], rel: [c[7], c[8]], tal2: [c[8], T.barco9 - 0.35], sea2: [T.barco9 - 0.35, T.otros - 0.35], tal3: [T.otros - 0.35, c[9]], lab2: [c[9], c[10]], sea3: [c[10], END + 9] };
const inS = (t, n) => t >= S[n][0] && t < S[n][1];
const bubbleF = (t, x, y0, z = 0.0) => bubbles.forEach((b, i) => { const u = ((t * 0.5 + i * 0.173) % 1); b.position.set(x + 0.25 * Math.sin(t * 2 + i * 2) + (i % 4) * 0.1 - 0.15, y0 + u * 6.5, z + 0.3 + (i % 3) * 0.12); b.scale.setScalar(0.7 + 0.6 * ((i * 7) % 5) / 5); b.material.opacity = 0.85 * (1 - u * 0.7); });
// el buzo: sale del fondo con el bloque y lo alza (tl = tiempo local desde el cuadro 0 / el cierre)
function diver(tl, t, kk) {
  const up = back(prog(tl, 0, 1.4)), up2 = 1, blockY = lerp(0.55, 1.45, up);
  const crouch = 0.45 * (1 - prog(tl, 0, 1.2)), step = tl > 2.4 ? 0.04 * Math.sin((tl - 2.4) * 1.4) : 0;
  const x = SX + step; const bx = x + 0.55, bz = 1.5;
  BL.position.set(bx, blockY, bz); BL.rotation.set(0, 0.2 + 0.18 * Math.sin(tl * 1.1), 0.08 * Math.sin(tl * 1.7)); BL.scale.setScalar(0.8); BL.visible = true;
  const m = tl < 4.2 ? 'surprised' : 'neutral';
  show(BUZ, { x, z: 1.0, face: 0.0, look: V(x, 1.4, 3.2), crouch, squash: breathe(t), lean: 0.1 * (1 - up),
    handR: V(bx - 0.28, blockY - 0.12, bz + 0.1), wR: 1, handL: V(x - 0.45, 1.05, 1.2), wL: 0.5, mood: m }, t, 1);
  BUZ.head.getWorldPosition(heads.buz);
}

function frame(t) {
  PEOPLE.forEach(x => { x.root.visible = false; });
  qM.concat(bang).forEach(m => { m.visible = false; });
  BL.visible = false; lens.visible = false;
  const sea = inS(t, 'sea1') || inS(t, 'sea2') || inS(t, 'sea3');
  // peces, algas, burbujas (siempre animados; solo importa lo que ve la cámara)
  fish.forEach(f => { const x = SX + ((f.x0 + t * f.sp + 30) % 28) - 14; f.g.position.set(x, f.y + 0.25 * Math.sin(t * 1.6 + f.ph), f.z); f.g.rotation.y = f.sp > 0 ? 0 : PI; f.g.rotation.z = 0.1 * Math.sin(t * 5 + f.ph); });
  algae.forEach(a => { a.g.rotation.z = 0.12 * Math.sin(t * 1.4 + a.ph); });
  // ------------------ FONDO DEL MAR ------------------
  if (sea) {
    if (inS(t, 'sea1')) {
      if (t < c[2]) { diver(t, t, 1); }
      bubbleF(t, SX + 0.1, 0.6);
      { const b2 = prog(t, 4.0, 5.0); show(BUZ2, { x: SX - 1.9, z: 1.3, face: 0.45, look: V(SX - 0.6, 1.6, 2.6), handR: V(SX - 1.6 + 0.2 * Math.sin(t * 3), 1.75 + 0.1 * Math.sin(t * 5), 1.9), wR: 1, handL: V(SX - 2.3, 1.05, 1.5), wL: 0.4, squash: breathe(t, 1), ...moodAt(t, [[0, 'neutral'], [4.4, 'surprised'], [T.dos, 'worried']]) }, t, 11); BUZ2.root.visible = t >= 3.9; }
      G(qM[0], heads.buz, 0.0, 0.62, popIn(t, T.raro2 + 0.3, T.dos + 0.1) * 0.8, 0.1 * Math.sin(t * 6));
    } else if (inS(t, 'sea3')) {
      const tl = t - c[10]; diver(tl, t, 1); bubbleF(t, SX + 0.1, 0.6);
      G(qM[0], heads.buz, 0.0, 0.62, popIn(t, T.esc - 0.2, END + 5) * 0.8, 0.1 * Math.sin(t * 6));
    } else { bubbleF(t, SX - 2, 0.2, -3); }
    blGear(t);
  }
  // ------------------ BARCO ------------------
  if (inS(t, 'ship')) {
    boat.position.y = swell(t); boat.rotation.z = 0.02 * Math.sin(t * 1.3);
    const tt = t - c[2];
    pumpW.rotation.z = -t * 2.6; pumpW.position.y = 1.6 + swell(t);
    show(ESP1, { x: BX + 1.3, z: 1.7, y: swell(t) + 0.9, face: -0.3, look: toCam(BX + 1.0, 1.3), handR: V(BX + 2.1 + 0.36 * Math.cos(-t * 2.6), 1.6 + 0.36 * Math.sin(-t * 2.6) + swell(t), 1.15), wR: 1, handL: talk(t, BX + 1.0, 1.7, -1, 1), wL: 0.5, squash: breathe(t), ...moodAt(t, [[0, 'neutral'], [T.corr, 'surprised']]) }, t, 2); ESP1.head.getWorldPosition(heads.e1);
    show(ESP2, { x: BX - 1.2, z: 1.5, y: swell(t) + 0.9, face: 0.35, look: toCam(BX - 0.9, 1.3), handR: V(BX - 0.5, 1.85 + 0.1 * Math.sin(t * 4), 2.0), wR: 1, handL: V(BX - 1.1, 1.3, 2.0), wL: 0.4, squash: breathe(t, 1), ...moodAt(t, [[0, 'neutral'], [T.griego, 'happy'], [T.corr, 'surprised']]) }, t, 3); ESP2.head.getWorldPosition(heads.e2);
    show(CAP, { x: BX + 3.4, z: 0.8, y: swell(t) + 0.9, face: -0.5, look: toCam(BX + 3.4, 1.3), handL: talk(t, BX + 3.4, 0.8, -1, 2), wL: 0.6, squash: breathe(t, 2), ...moodAt(t, [[0, 'neutral'], [T.corr, 'worried']]) }, t, 4); CAP.head.getWorldPosition(heads.cap);
    BL.visible = true; BL.position.set(BX + 0.1, swell(t) + 1.6 + 0.04 * Math.sin(t * 3), 2.1); BL.scale.setScalar(1.35); BL.rotation.set(0, 0.25 * Math.sin(t * 0.9), 0); blGear(t);
    bubbles.forEach(b => { b.visible = false; });
    G(qM[1], heads.e2, 0.0, 0.5, popIn(t, T.corr, c[3] - 0.05) * 0.8, 0.1 * Math.sin(t * 6));
  } else { bubbles.forEach(b => { b.visible = sea; }); }
  // ------------------ LABORATORIO ------------------
  if (inS(t, 'lab1') || inS(t, 'lab2')) {
    const l2 = inS(t, 'lab2'), tr = T.rayos;
    const slide = l2 ? 1 : sm(tr - 1.0, tr + 0.9, t);                 // la camilla mete el bloque en la máquina
    BL.visible = true; BL.scale.setScalar(1.5); BL.rotation.set(0, 0.2, 0);
    BL.position.set(lerp(LX - 0.6, LX + 4.5, slide), lerp(1.55, 1.9, slide), lerp(0.0, -1.6, slide) );
    if (slide > 0.01) { bed.position.x = lerp(0, 0, slide); }
    blGear(t * (l2 ? 0.3 : 1));
    const on = l2 ? 1 : sm(tr + 0.4, tr + 1.2, t);
    gantGlow.material.color.setRGB(lerp(0.1, 0.35, on), lerp(0.18, 0.75, on), lerp(0.29, 1.0, on));
    const showScr = l2 ? 1 : sm(c[4] - 0.2, c[4] + 0.5, t);
    scrBg.material.color.setRGB(lerp(0.05, 0.05, 1), lerp(0.1, 0.13, showScr), lerp(0.18, 0.21, showScr));
    scrGears.group.visible = scan.visible = showScr > 0.02; scrGears.group.scale.setScalar(Math.max(0.02, back(showScr)));
    scrGears(t, 0.6); scan.position.y = 1.5 * Math.sin(t * 1.6) ;
    if (!l2 && t < T.dec + 2.6) { lens.visible = true; lens.position.set(LX - 0.2, 1.9 + 0.04 * Math.sin(t * 3), 1.0); lens.rotation.z = 0.1 * Math.sin(t * 2); }
    const thinkA = !l2 && t < c[4];
    show(SC1, { x: LX - 2.2, z: 1.2, face: 0.45, look: thinkA ? V(LX - 0.4, 1.9, 2.5) : toCam(LX - 2.2, 1.3), handR: thinkA ? V(LX - 1.2, 1.95 + 0.04 * Math.sin(t * 3), 1.3) : talk(t, LX - 2.2, 1.2, 1, 3), wR: thinkA ? 1 : 0.6, handL: l2 ? talk(t, LX - 2.2, 1.2, -1, 4) : V(LX - 2.5, 1.0, 1.4), wL: l2 ? 0.8 : 0.3, squash: breathe(t),
      ...(l2 ? moodAt(t, [[0, 'worried'], [T.disc, 'worried']]) : moodAt(t, [[0, 'neutral'], [T.dec, 'worried'], [T.rayos, 'neutral'], [T.incre, 'surprised'], [T.raro5, 'surprised']])) }, t, 5); SC1.head.getWorldPosition(heads.s1);
    show(SC2, { x: LX + 0.9, z: 1.5, face: -0.4, look: toCam(LX + 0.9, 1.3), handL: l2 ? talk(t, LX + 0.9, 1.5, -1, 6) : V(LX + 0.6, 1.1, 1.8), wL: l2 ? 0.9 : 0.3, handR: V(LX + 1.35, 1.5 + 0.05 * Math.sin(t * 5), 1.8), wR: l2 ? 0.7 : 0, squash: breathe(t, 1),
      ...(l2 ? moodAt(t, [[0, 'angry'], [T.disc, 'angry']]) : moodAt(t, [[0, 'neutral'], [T.dec + 0.3, 'worried'], [T.rayos, 'surprised'], [T.trein, 'happy']])) }, t, 6); SC2.head.getWorldPosition(heads.s2);
    if (!l2) {
      G(qM[2], heads.s1, 0.0, 0.5, popIn(t, T.dec + 0.2, T.rayos - 0.3) * 0.8, 0.1 * Math.sin(t * 6));
      G(bang[0], heads.s2, 0.0, 0.5, popIn(t, T.trein - 0.2, c[5] - 0.05) * 0.8, 0.1 * Math.sin(t * 7));
      G(bang[1], heads.s1, 0.0, 0.5, popIn(t, T.raro5 - 0.1, c[6] - 0.05) * 0.8, 0.1 * Math.sin(t * 7 + 1));
    } else {
      G(qM[3], heads.s1, 0.0, 0.5, popIn(t, T.disc + 0.1, c[10] - 0.05) * 0.8, 0.1 * Math.sin(t * 6));
      G(qM[4], heads.s2, 0.0, 0.5, popIn(t, T.disc + 0.3, c[10] - 0.05) * 0.8, 0.1 * Math.sin(t * 6 + 1));
    }
  }
  // ------------------ TALLER ------------------
  if (inS(t, 'tal1') || inS(t, 'tal2') || inS(t, 'tal3')) {
    const t1 = inS(t, 'tal1');
    const sa = t * 0.55;                                              // el Sol da la vuelta
    const sunX = -0.1 + Math.cos(sa) * 0.62 * 0.9, sunY = 1.5 + Math.sin(sa) * 0.62 * 0.9;
    const near = t1 ? 1 - sm(T.eclip - 0.5, T.eclip + 0.5, t) * 0 : 1;
    const off = t1 ? lerp(1.9, 0.0, sm(T.sol, T.eclip + 0.3, t)) : 0.9;   // la Luna alcanza al Sol: eclipse
    const eclip = t1 ? win(t, T.eclip - 0.1, T.eclip + 1.4, 0.35) : 0;
    sunD.position.set(sunX, sunY, 0.12); sunR.position.set(sunX, sunY, 0.115);
    moonD.position.set(sunX + Math.cos(sa + 1.2) * off * 0.4, sunY + Math.sin(sa + 1.2) * off * 0.4 * 0.0 + off * 0.0, 0.16);
    moonD.position.x = sunX + (1 - eclip * 0.0) * off * 0.5 * (t1 ? 1 : 1); moonD.position.y = sunY + 0.18 * off * 0.5;
    if (eclip > 0.05) { moonD.position.x = sunX + (1 - eclip) * 0.45; moonD.position.y = sunY + (1 - eclip) * 0.12; }
    moonD.material.color.setRGB(lerp(0.91, 0.16, eclip), lerp(0.93, 0.16, eclip), lerp(0.99, 0.22, eclip));
    eclipseRing.visible = eclip > 0.5; eclipseRing.position.set(sunX, sunY, 0.13); eclipseRing.scale.setScalar(1.0 + 0.1 * Math.sin(t * 6));
    needleG.rotation.z = -sm(T.juegos - 0.1, T.juegos + 1.6, t) * 2.2 - (t1 ? 0 : 2.2) - t * 0.15;
    appGears(t, 1.2); tblGears(t, 1.4); crank.rotation.x = t * 5;
    trophy.visible = t1 ? popIn(t, T.juegos - 0.1, c[7] - 0.05) > 0.01 : false; trophy.scale.setScalar(1.4 * Math.max(0.01, t1 ? popIn(t, T.juegos - 0.1, c[7] - 0.05) : 0));
    const hold = t1 ? t > T.juegos : false;
    show(ART, { x: TX + 1.7, z: 1.4, face: -0.35, look: toCam(TX + 1.7, 1.3), handR: V(TX + 1.55 + 0.0, 1.7 + 0.12 * Math.sin(t * 5) * (t1 ? 1 : 0), 0.7), wR: 1, handL: hold ? V(TX + 1.0, 1.2, 0.8) : (t1 ? V(TX + 0.7, 2.5, 0.9) : talk(t, TX + 1.7, 1.4, -1, 5)), wL: hold ? 1 : (t1 ? 1 : 0.5), squash: breathe(t),
      ...(t1 ? moodAt(t, [[0, 'neutral'], [T.sol, 'happy'], [T.eclip, 'surprised'], [T.juegos, 'happy']]) : moodAt(t, [[0, 'worried'], [T.otros, 'worried']])) }, t, 7); ART.head.getWorldPosition(heads.art);
    if (!t1) {
      G(qM[5], heads.art, 0.0, 0.52, popIn(t, T.quien - 0.1, c[9] - 0.05) * 0.8, 0.12 * Math.sin(t * 6));
      qBoxes.forEach((b, i) => { b.visible = true; });
    }
    if (inS(t, 'tal3')) { G(qM[4], V(TX - 2.6, 4.85, -2.6), 0, 0, popIn(t, T.otros - 0.3, c[9]) * 1.4, 0.1 * Math.sin(t * 5)); G(qM[3], V(TX, 4.85, -2.6), 0, 0, popIn(t, T.otros - 0.15, c[9]) * 1.4, 0.1 * Math.sin(t * 5 + 1)); G(qM[2], V(TX + 2.6, 4.85, -2.6), 0, 0, popIn(t, T.otros, c[9]) * 1.4, 0.1 * Math.sin(t * 5 + 2)); }
  }
  // ------------------ RELOJ MEDIEVAL ------------------
  if (inS(t, 'rel')) {
    const tt = t - c[7];
    hand1.rotation.z = -t * 0.9; hand2.rotation.z = -t * 0.07 - 1.0; towGears(t, 1.1);
    show(MON, { x: RX - 0.9, z: 3.0, face: 0.4, look: V(RX + 0.6, 4.2, 4.6), handR: V(RX - 0.5, 1.9, 3.3), wR: 0.8, handL: talk(t, RX - 0.9, 3.0, -1, 8), wL: 0.5, squash: breathe(t), ...moodAt(t, [[0, 'neutral'], [T.nada, 'surprised'], [T.mil8, 'happy']]) }, t, 8); MON.head.getWorldPosition(heads.mon);
    G(bang[2], heads.mon, 0.0, 0.5, popIn(t, T.nada + 0.2, c[8] - 0.05) * 0.8, 0.1 * Math.sin(t * 7));
  } else { hand1.rotation.z = -t * 0.9; }
  const pumpHide = !inS(t, 'ship');
  void pumpHide;
}

// ---------------- cámara ----------------
const CU = (x, z, dx = 0, y = 1.75) => ({ pos: [x + dx, y, z + 3.1], look: [x, 1.55, z] });          // primer plano de cara
const CUs = (x, z, dx = 0) => ({ pos: [x + dx, 2.65, z + 3.1], look: [x, 2.45, z] });          // cara sobre la cubierta del barco
const GEN = (x, z, d = 9.5, h = 1.9, ly = 1.1) => ({ pos: [x, h, z + d], look: [x, ly, z] });
const LOW = (x, z, d = 4.6, lx = 0, ly = 2.8, lz = -3) => ({ pos: [x, 0.35, z + d], look: [x + lx, ly, lz] });
k.shots([
  // F1 FONDO DEL MAR: buzo entero, centrado, saca el bloque
  { t: 0, pos: [0.25, 1.1, 5.7], look: [0.25, 1.0, 1.0] },
  { t: 0.85, pos: [0.05, 1.8, 4.1], look: [0.0, 1.55, 1.0] },                                 // cara con casco
  { t: 1.75, pos: [0.1, 1.45, 3.7], look: [0.0, 1.4, 2.0] },                                  // detalle bloque + engranaje
  { t: 2.55, pos: [0.4, 0.3, 4.6], look: [0.0, 1.9, 1.0] },                                   // contrapicado
  { t: 3.35, pos: [-0.2, 1.8, 7.2], look: [0.0, 1.3, 1.5] },                                 // general: peces
  // F2
  { t: c[1], pos: [-0.6, 1.9, 5.2], look: [-0.5, 1.4, 1.4] },
  { t: 4.9, ...CU(0, 1.0, 0.2) },
  { t: 5.75, pos: [-0.9, 1.9, 7.6], look: [-0.9, 1.2, 1.0] },                                 // restos del barco
  { t: 6.55, ...CU(-1.9, 1.3, 0.4) },                               // ánfora
  { t: 7.35, pos: [0.3, 1.9, 4.8], look: [0.2, 1.5, 1.0] },
  // F3 BARCO
  { t: c[2], pos: [BX + 0.9, 2.8, 14.5], look: [BX + 0.9, 1.4, 0.5], cut: true },
  { t: 9.55, ...CUs(BX - 1.2, 1.5, 0.2) },
  { t: 10.55, pos: [BX + 1.8, 2.6, 6.2], look: [BX + 1.8, 2.1, 1.4] },                       // bomba
  { t: 11.45, pos: [BX + 0.1, 2.0, 7.2], look: [BX + 0.1, 1.7, 1.8] },
  { t: 12.35, pos: [BX + 0.05, 2.6, 9.9], look: [BX + 0.05, 2.1, 2.0] },                       // bloque corroído
  { t: 13.2, ...CUs(BX + 3.4, 0.8, -0.2) },
  { t: 13.85, ...CUs(BX + 1.3, 1.7, -0.2) },
  // F4 LAB
  { t: c[3], ...GEN(LX - 0.6, 0.5, 12.5, 2.4, 1.4), cut: true },
  { t: 15.15, ...CU(LX - 2.2, 1.2, 0.4) },
  { t: 16.15, pos: [LX - 0.3, 2.6, 4.6], look: [LX - 0.4, 1.4, 0.5] },                        // detalle bloque en la mesa
  { t: 16.95, pos: [LX + 1.2, 1.9, 12.0], look: [LX + 1.3, 1.8, -0.8] },                      // contrapicado máquina
  { t: 17.75, pos: [LX + 2.6, 2.6, 10.4], look: [LX + 2.8, 1.8, -0.8] },
  // F5
  { t: c[4], ...CU(LX + 0.9, 1.5, -0.3) },
  { t: 19.6, pos: [LX - 1.0, 3.3, 8.2], look: [LX - 2.2, 3.3, -3] },                          // pantalla con engranajes
  { t: 20.4, pos: [LX - 3.4, 0.5, 3.4], look: [LX - 3.1, 3.4, -3] },
  { t: 21.15, pos: [LX - 3.1, 3.6, 2.8], look: [LX - 3.1, 3.6, -3] },                         // detalle engranajes
  { t: 22.2, ...CU(LX - 2.2, 1.2, 0.2) },
  { t: 23.1, pos: [LX - 3.3, 3.4, 1.8], look: [LX - 3.1, 3.5, -3] },
  { t: 23.95, ...GEN(LX - 0.6, 1.0, 12, 2.4, 1.5) },
  // F6
  { t: c[5], ...CU(LX - 2.2, 1.2, 0.4, 1.8) },
  { t: 25.85, pos: [LX - 3.2, 3.5, 2.4], look: [LX - 3.1, 3.5, -3] },
  // F7 TALLER
  { t: c[6], ...GEN(TX + 0.9, 0.3, 12, 2.5, 1.7), cut: true },
  { t: 27.45, pos: [TX + 0.9, 2.4, 9.0], look: [TX + 0.9, 2.0, 0.0] },                       // dial
  { t: 28.45, ...CU(TX + 1.7, 1.4, 0.2) },
  { t: 29.4, pos: [TX + 1.2, 0.9, 7.2], look: [TX + 0.9, 2.3, 0.0] },                        // contrapicado dial
  { t: 30.35, pos: [TX + 0.9, 2.4, 7.6], look: [TX + 0.9, 2.2, 0.0] },                       // eclipse
  { t: 31.45, ...GEN(TX + 0.9, 0.4, 12, 2.5, 1.7) },
  { t: 32.4, ...CU(TX + 1.7, 1.4, -0.4) },
  { t: 33.35, pos: [TX + 0.9, 2.3, 7.8], look: [TX + 0.9, 2.1, 0.0] },                       // aguja
  { t: 34.3, pos: [TX + 1.5, 0.7, 7.0], look: [TX + 1.0, 2.0, 0.0] },
  // F8 TORRE DEL RELOJ
  { t: c[7], pos: [RX, 2.6, 14.5], look: [RX, 3.9, -2], cut: true },
  { t: 36.2, pos: [RX + 0.6, 0.5, 7.0], look: [RX, 6.2, -2] },                                // contrapicado torre
  { t: 37.0, ...CU(RX - 0.9, 3.0, 0.3) },
  { t: 37.9, pos: [RX - 0.5, 1.9, 8.0], look: [RX - 0.5, 3.0, 0] },                                      // dial
  { t: 38.8, pos: [RX - 0.2, 2.2, 9.6], look: [RX, 3.2, -2] },
  { t: 39.65, ...CU(RX - 0.9, 3.0, -0.3) },
  { t: 40.3, pos: [RX - 0.5, 2.2, 7.0], look: [RX - 0.5, 2.3, 0] },                                      // engranajes del reloj
  // F9
  { t: c[8], ...GEN(TX + 0.9, 0.3, 12, 2.5, 1.7), cut: true },
  { t: 42.0, ...CU(TX + 1.7, 1.4, 0.0) },
  { t: 42.75, pos: [TX + 1.4, 0.9, 6.8], look: [TX + 1.0, 2.2, 0.0] },
  { t: T.barco9 - 0.35, pos: [0.0, 2.2, 9.0], look: [0.0, 1.0, -3.0], cut: true },
  { t: 44.75, pos: [-1.2, 1.1, 2.2], look: [-1.5, 0.8, -3.0] },
  { t: 45.25, pos: [0.4, 0.4, 5.0], look: [0.0, 2.2, -4.5] },
  { t: T.otros - 0.35, pos: [TX, 4.2, 13.0], look: [TX, 4.4, -3], cut: true },                // estante con tres cajas
  { t: 46.2, ...CU(TX + 1.7, 1.4, 0.0) },
  // F10 LAB
  { t: c[9], ...GEN(LX - 0.6, 0.8, 12, 2.4, 1.5), cut: true },
  { t: 47.6, ...CU(LX + 0.9, 1.5, -0.3) },
  { t: 48.3, pos: [LX - 3.1, 3.5, 2.6], look: [LX - 3.1, 3.5, -3] },
  { t: 48.9, pos: [LX - 1.5, 0.5, 5.2], look: [LX - 1.5, 2.2, 0.5] },
  // F11 FINAL: igual que el cuadro 0
  { t: c[10], pos: [0.25, 1.1, 5.7], look: [0.25, 1.0, 1.0], cut: true },
  { t: 50.2, pos: [0.05, 1.8, 4.1], look: [0.0, 1.55, 1.0] },
  { t: 51.1, pos: [0.1, 1.45, 3.7], look: [0.0, 1.4, 2.0] },
  { t: 51.9, pos: [0.4, 0.3, 4.6], look: [0.0, 1.9, 1.0] },
  { t: 52.7, pos: [0.1, 1.8, 4.2], look: [0.0, 1.55, 1.0] },
  { t: 53.55, pos: [-0.2, 1.8, 7.2], look: [0.0, 1.3, 1.5] },
], { sway: 0.03, push: 0.09, move: 0.28 });

// ---------------- carteles ----------------
const TgA = (text, from, to) => tag({ text, big: true, off: [540, 215], from, to });
TgA('Anticitera, 1901', -0.4, 2.95);
TgA('¡Engranajes!', 3.05, c[1] - 0.05);
TgA('¿Qué es?', c[1] + 0.05, 6.6);
TgA('+2.000 años', 6.75, c[2] - 0.05);
TgA('Naufragio griego', c[2] + 0.05, 11.7);
TgA('Bronce corroído', 11.85, c[3] - 0.05);
TgA('Décadas después', c[3] + 0.05, T.rayos - 0.15);
TgA('Rayos X', T.rayos - 0.1, c[4] + 1.2);
TgA('¿Qué hay adentro?', c[4] + 1.3, T.trein - 0.2);
TgA('30 engranajes', T.trein - 0.15, c[5] - 0.05);
TgA('¡Hay más!', c[5] + 0.05, c[6] - 0.05);
TgA('Sol y Luna', c[6] + 0.05, T.eclip - 0.2);
TgA('Eclipses', T.eclip - 0.15, T.juegos - 0.3);
TgA('Juegos griegos', T.juegos - 0.25, c[7] - 0.05);
TgA('Relojes medievales', c[7] + 0.05, T.mil8 - 0.3);
TgA('+1.000 años después', T.mil8 - 0.25, c[8] - 0.05);
TgA('¿Quién lo hizo?', c[8] + 0.05, T.barco9 - 0.45);
TgA('¿Cómo llegó ahí?', T.barco9 - 0.4, T.otros - 0.4);
TgA('¿Hubo más?', T.otros - 0.35, c[9] - 0.05);
TgA('Aún en debate', c[9] + 0.05, c[10] - 0.05);
TgA('¿Quién lo hizo?', c[10], END + 1);

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.45); sfx(0.3, 'splash', 0.35);
sfx(T.eng1 - 0.2, 'clang', 0.4);
sfx(T.dos - 0.1, 'tap', 0.35);
sfx(T.espo, 'puff', 0.3);
sfx(T.rayos - 0.2, 'riser', 0.5); sfx(T.rayos + 0.4, 'hiss', 0.35);
sfx(T.trein, 'clang', 0.4);
sfx(T.raro5 - 0.1, 'riser', 0.45);
sfx(T.eclip, 'thud', 0.4);
sfx(T.nada - 0.0, 'riser_to', 0.8); sfx(T.nada, 'boom', 0.55);
sfx(c[8] + 0.2, 'tap', 0.3);
sfx(T.barco9, 'splash', 0.3);
sfx(T.buzo, 'boom', 0.35);

k.run(frame);
