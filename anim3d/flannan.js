// Episodio (misterios): los tres fareros de las islas Flannan (Escocia, diciembre de 1900). Decorados lado a lado en x:
//   0 ISLA (faro, casa, mar de noche)   40 PUERTO (Hesperus atado, calendario)   80 INTERIOR del faro (camas, lente, abrigos, mesa)
//   120 MUELLE OESTE (acantilado, barandas, roca, ola gigante)
// Paleta de noche con mar, niebla, luna y el haz del faro girando.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { draw, surface, picture, facade, lamp } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('flannan', { sky: [[0, '#070b24'], [0.5, '#1b2552'], [1, '#3d4a7c']], light: { ambient: 1.5, sun: 1.5 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xd2d9ff);
const AX = 0, BX = 40, CX = 80, DX = 120, LEDGE_Y_A = 0.83;

// ---------------- tiempos ----------------
const T = {
  tres: at('tres'), fareros: at('fareros'), desap: at('desaparecen'), isla: at('isla'), mar: at('mar'), nunca: at('nunca'),
  donde: at('adonde', c[1]), costa: at('costa', c[1]), treinta: at('treinta', c[1]), km: at('kilometros', c[1]),
  hasta: at('hasta', c[2]), vapor: at('vapor', c[2]), noche: at('noche', c[2]), faroV: at('faro', c[2]), apag: at('apagado', c[2]),
  mal: at('mal', c[3]), demora: at('demora', c[3]), once: at('once', c[3]),
  v26: at('veintiseis', c[4]), hesp: at('hesperus', c[4]), llega: at('llega', c[4]), bandera: at('bandera', c[4]), prov: at('provisiones', c[4]), nadie: at('nadie', c[4]),
  joseph: at('joseph', c[5]), baja: at('baja', c[5]), raro: at('raro', c[5]), puertas: at('puertas', c[5]), camas: at('camas', c[5]), lampara: at('lampara', c[5]), limpia: at('limpia', c[5]),
  faltan: at('faltan', c[6]), dos: at('dos', c[6]), imper: at('impermeables', c[6]), tercero: at('tercero', c[6]), adentro: at('adentro', c[6]),
  afuera: at('afuera', c[7]), doblo: at('doblo', c[7]), roca: at('roca', c[7]), tonelada: at('tonelada', c[7]),
  diario: at('diario', c[8]), trece: at('trece', c[8]), tormentas: at('tormentas', c[8]), rezos: at('rezos', c[8]), mesa: at('mesa', c[8]), leyenda: at('leyenda', c[8]),
  inspector: at('inspector', c[9]), muirhead: at('muirhead', c[9]), ola: at('ola', c[9]), enorme: at('enorme', c[9]), barrio: at('barrio', c[9]), asegur: at('aseguraban', c[9]),
  pero: at('pero', c[10]), nunca2: at('nunca', c[10]), cuerpo: at('cuerpo', c[10]), peleas: at('peleas', c[10]), espias: at('espias', c[10]), barco: at('barco', c[10]), fantasma: at('fantasma', c[10]), espec: at('especulacion', c[10]),
  cien: at('cien', c[11]), nadie2: at('nadie', c[11]), paso: at('fueron', c[11]),
};
const CUT_C1 = T.camas - 0.25, CUT_D2 = T.peleas - 0.2;   // corte isla -> interior; corte muelle -> isla (fantasma)
const HIT = T.barrio - 0.3;                               // la ola golpea a los fareros

// ---------------- piezas comunes ----------------
const cvCache = new Map();
function texW(kind, opts, w, h, S, ox = 0, oy = 0) {
  const key = kind + JSON.stringify(opts);
  if (!cvCache.has(key)) cvCache.set(key, draw[kind](opts));
  const t = new THREE.CanvasTexture(cvCache.get(key)); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(w / S, h / S); t.offset.set(ox / S, oy / S); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function wallRect(x0, x1, y0, y1, z, opts, S = 1.4) { return surface(scene, texW('bricks', opts, x1 - x0, y1 - y0, S, x0, y0), x1 - x0, y1 - y0, (x0 + x1) / 2, (y0 + y1) / 2, z); }
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) {
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
}
function moon(x, y, z, r) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const gl = glowMesh(0xaab6ff, r * 7, 0.5); gl.position.z = -0.05; g.add(gl);
  g.add(new THREE.Mesh(new THREE.CircleGeometry(r, 40), basic(0xf6efcf)));
  for (const [dx, dy, rr] of [[-0.3, 0.2, 0.18], [0.25, -0.15, 0.24], [0.1, 0.38, 0.1], [-0.2, -0.35, 0.12]]) { const cr = new THREE.Mesh(new THREE.CircleGeometry(r * rr, 20), basic(0xddd3ad)); cr.position.set(dx * r, dy * r, 0.01); g.add(cr); }
  return g;
}
const fogs = [];
const fogCanvas = seed => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d'), r = rng(seed);
  for (let i = 0; i < 30; i++) { const x = r() * 512, y = 128 + (r() - 0.5) * 110, rad = 45 + r() * 75;
    for (const dx of [-512, 0, 512]) { const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, rad); gr.addColorStop(0, 'rgba(235,238,255,0.55)'); gr.addColorStop(1, 'rgba(235,238,255,0)'); g.fillStyle = gr; g.fillRect(x + dx - rad, y - rad, rad * 2, rad * 2); } }
  return cv; };
function fogBank(x, y, z, w, h, op, speed, seed = 1) {
  const t = new THREE.CanvasTexture(fogCanvas(seed)); t.wrapS = THREE.RepeatWrapping; t.repeat.set(w / 7, 1); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: 0xc9cfff, transparent: true, opacity: op, depthWrite: false }));
  m.position.set(x, y, z); m.renderOrder = 2; scene.add(m); fogs.push({ m, t, speed, x0: x, k: fogs.length, op }); return m;
}
function stars(cx, n, seed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const st = k.glyph('✦', '#fff6d0', 0.12 + r() * 0.2); st.position.set(cx - 9 + r() * 18, 5 + r() * 9, -15); st.visible = true; st.material.depthTest = true; }
}
// mar: tira de olas que se mecen + espuma
const waves = [];
function sea(cx, { z0 = -14, z1 = 8, w = 30, n = 46, color = 0x12245a, crest = 0x4a6cb0, seed = 1, y = 0 } = {}) {
  k.plane(scene, color, w * 2, z1 - z0, cx, y, (z0 + z1) / 2, true);
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const z = z0 + 1 + r() * (z1 - z0 - 1), len = 0.7 + r() * 1.6, m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.05 + 0.03 * (z - z0) / (z1 - z0)), new THREE.MeshBasicMaterial({ color: crest, transparent: true, opacity: 0.55 }));
    m.rotation.x = -PI / 2; m.position.set(cx - w / 2 + r() * w, y + 0.015, z); waves.push({ m, x0: m.position.x, ph: r() * 6, sp: 0.5 + r() * 0.9, amp: 0.25 + r() * 0.5 }); scene.add(m);
  }
}
const horizon = (cx, z, h = 5, c1 = '#0e1a44', c2 = '#2c3b78') => {
  h = 14;
  const t = canvasTex(8, 128, (g, w, hh) => { const gr = g.createLinearGradient(0, hh, 0, 0); gr.addColorStop(0, c1); gr.addColorStop(0.35, c2); gr.addColorStop(1, 'rgba(44,59,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(90, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(cx, h / 2, z); scene.add(m); return m;
};
function rockBlob(parent, x, y, z, r, col = 0x585e76, sx = 1, sy = 0.7, sz = 1, seed = 1) {
  const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), basic(col)), 0.03); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(seed, seed * 2, 0); m.receiveShadow = true; parent.add(m); return m;
}

// partículas
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(5), puffD = k.puffs(5);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.28));
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.5));
const xMarks = Array.from({ length: 4 }, () => k.glyph('✗', '#ff4a4a', 0.55));
const bang = k.glyph('!', '#ffd23a', 0.5);

// ---------------- el faro ----------------
const LIGHT = { glass: null, glow: null, beams: [], pl: null };
function makeLighthouse(x, z, y0 = 0.8) {
  const g = new THREE.Group(); g.position.set(x, y0, z); scene.add(g);
  const tw = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.86, 5.2, 28), flat(0xf1ede0)), 0.04); tw.position.y = 2.6; tw.receiveShadow = true; g.add(tw);
  for (const [yy, rr] of [[1.1, 0.8], [2.4, 0.74], [3.7, 0.68]]) { const b = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.022, 6, 28), INK); b.rotation.x = PI / 2; b.position.y = yy; g.add(b); }
  const door = new THREE.Group(); door.position.set(0, 0, 0.855); g.add(door);
  block(door, 0x4a2c1e, -0.22, 0.22, 0, 0.95, 0.03, -0.03, 0.02);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), basic(0xffd23a)); knob.position.set(0.14, 0.5, 0.04); door.add(knob);
  for (const [yy, a] of [[2.0, 0.0], [3.3, 0.0]]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.34), basic(0x1b2347)); const rr = 0.86 - 0.26 * (yy / 5.2) + 0.02; w.position.set(0, yy, rr); g.add(w); const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.4), INK); fr.position.set(0, yy, rr - 0.004); g.add(fr); }
  const gal = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.75, 0.16, 28), flat(0x30343f)), 0.025); gal.position.y = 5.28; g.add(gal);
  for (let a = 0; a < 2 * PI - 0.01; a += PI / 7) block(g, 0x30343f, 0.84 * Math.sin(a) - 0.015, 0.84 * Math.sin(a) + 0.015, 5.35, 5.82, 0.84 * Math.cos(a) + 0.015, 0.84 * Math.cos(a) - 0.015, 0.008);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.022, 6, 28), basic(0x30343f)); rail.rotation.x = PI / 2; rail.position.y = 5.84; g.add(rail);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.95, 20), new THREE.MeshBasicMaterial({ color: 0xffe9a0 })); glass.position.y = 5.86; g.add(glass); outlined(glass, 0.025);
  for (let a = 0; a < 2 * PI - 0.01; a += PI / 4) block(g, 0x2b2f3a, 0.48 * Math.sin(a) - 0.012, 0.48 * Math.sin(a) + 0.012, 5.4, 6.33, 0.48 * Math.cos(a) + 0.012, 0.48 * Math.cos(a) - 0.012, 0.006);
  const dome = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.7, 20), flat(0x2b2f3a)), 0.03); dome.position.y = 6.68; g.add(dome);
  const ball = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), flat(0x2b2f3a)), 0.015); ball.position.y = 7.08; g.add(ball);
  const glow = glowMesh(0xffd98a, 3.2, 0.7); glow.position.set(0, 5.86, 0.7); g.add(glow);
  LIGHT.glass = glass; LIGHT.glow = glow;
  const lamp = new THREE.PointLight(0xffd68a, 4, 7, 1.3); lamp.position.set(0, 5.9, 1.3); g.add(lamp); LIGHT.pl = lamp;
  for (const dir of [1, -1]) {
    const shape = new THREE.Shape([new THREE.Vector2(0, -0.06), new THREE.Vector2(dir * 11, -1.5), new THREE.Vector2(dir * 11, 1.5), new THREE.Vector2(0, 0.06)]);
    const b = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    b.position.set(0, 5.86, 0); b.renderOrder = 3; g.add(b); LIGHT.beams.push(b);
  }
  return { g, door };
}
function lightOn(t, on) {
  const f = 0.88 + 0.12 * Math.sin(t * 13) + 0.05 * Math.sin(t * 29);
  LIGHT.glass.material.color.set(on ? 0xffe9a0 : 0x252c46); LIGHT.glow.visible = on; LIGHT.pl.intensity = on ? 4 * f : 0;
  LIGHT.glow.material.opacity = 0.7 * f;
  LIGHT.beams.forEach((b, i) => { b.visible = on; const a = t * 1.1 + i * PI; b.rotation.y = a; b.material.opacity = 0.22 * (0.4 + 0.6 * Math.abs(Math.cos(a))) * f; });
}

// ---------------- el barco (Hesperus / vapor / fantasma) ----------------
function makeShip({ ghost = false, name = '', hull = 0x23262d, cabin = 0xece4d0, funnel = 0xc8443a, len = 4.2 } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const L = len / 2, M = c => ghost ? new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.0, depthWrite: false }) : flat(c);
  const mats = [];
  const reg = m => { mats.push(m); return m; };
  const hullShape = new THREE.Shape([[-L, 0.95], [-L * 0.86, 0.0], [L * 0.8, 0.0], [L * 1.1, 0.8], [L * 1.08, 0.95]].map(([x, y]) => new THREE.Vector2(x, y)));
  const hm = new THREE.Mesh(new THREE.ShapeGeometry(hullShape), ghost ? reg(M(0)) : basic(hull)); hm.position.z = 0.42; g.add(hm);
  if (!ghost) { k.stroke(g, [[-L, 0.95], [-L * 0.86, 0.0], [L * 0.8, 0.0], [L * 1.1, 0.8], [L * 1.08, 0.95]], 0.06, true, 0.425); k.plane(g, 0xc8443a, L * 2, 0.1, 0.05, 0.78, 0.43); k.plane(g, 0xe9e4d6, L * 2.1, 0.07, 0.1, 0.93, 0.43); }
  const cab = block(g, ghost ? reg(M(0)) : cabin, -L * 0.62, L * 0.15, 0.95, 1.95, 0.3, -0.3, 0.025);
  const bri = block(g, ghost ? reg(M(0)) : 0xd9d0b8, -L * 0.4, L * 0.0, 1.95, 2.5, 0.25, -0.25, 0.025);
  const roof = block(g, ghost ? reg(M(0)) : 0x3a3f4d, -L * 0.45, L * 0.05, 2.5, 2.58, 0.3, -0.3, 0.02);
  for (const x of [-L * 0.52, -L * 0.3, -L * 0.08]) k.plane(g, ghost ? 0xcfe0ff : 0xffe28a, 0.2, 0.22, x, 1.5, 0.32);
  k.plane(g, ghost ? 0xcfe0ff : 0xffe28a, 0.22, 0.2, -L * 0.2, 2.22, 0.27);
  const fun = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.95, 14), ghost ? reg(M(0)) : flat(funnel)); fun.position.set(L * 0.28, 2.0, 0); outlined(fun, 0.025); g.add(fun);
  if (!ghost) { const top = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.16, 14), INK); top.position.set(L * 0.28, 2.5, 0); g.add(top); }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 2.3, 6), ghost ? reg(M(0)) : basic(0x30343f)); mast.position.set(L * 0.78, 2.1, 0); g.add(mast);
  if (!ghost) for (const x of [-L * 0.8, -L * 0.45, L * 0.1, L * 0.55]) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), basic(0xffe28a)); p.position.set(x, 0.55, 0.43); g.add(p); const o = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), INK); o.position.set(x, 0.55, 0.428); g.add(o); }
  let nm = null;
  if (name && !ghost) { nm = k.sign(name, 1.5, 0.26, { bg: '#e9e4d6' }); nm.position.set(-L * 0.12, 0.5, 0.44); g.add(nm); }
  const smoke = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshBasicMaterial({ color: ghost ? 0xcfe0ff : 0xe9ecf6, transparent: true, opacity: 0 })); scene.add(m); return m; });
  const flagM = ghost ? null : (() => { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.24), new THREE.MeshBasicMaterial({ color: 0xc8443a, side: THREE.DoubleSide })); f.geometry.translate(0.2, 0, 0); f.position.set(L * 0.78, 3.12, 0); g.add(f); return f; })();
  return { g, L, ghost, mats, smoke, flag: flagM, deck: 0.95 };
}
function poseShip(s, t, x, z, { rock = 0.04, bob = 0.07, vis = 1, ox = 0 } = {}) {
  s.g.visible = vis > 0.01;
  s.g.position.set(x, bob * Math.sin(t * 1.9 + z) + 0.02, z); s.g.rotation.z = rock * Math.sin(t * 1.5 + z * 2); s.g.rotation.x = 0.015 * Math.sin(t * 1.1);
  if (s.ghost) { s.g.traverse(o => { if (o.material && o.material.transparent && o.material.color) o.material.opacity = 0.6 * vis; }); }
  s.smoke.forEach((m, i) => { const u = (t * 0.55 + i / s.smoke.length) % 1; m.visible = vis > 0.01; m.position.set(x + s.L * 0.28 + 0.15 + 1.0 * u, 2.7 + 1.2 * u + (s.g.position.y), z); m.material.opacity = (s.ghost ? 0.35 : 0.55) * (1 - u) * vis; m.scale.setScalar(0.4 + 0.9 * u); });
  if (s.flag) s.flag.rotation.y = 0.3 * Math.sin(t * 6);
}

// ---------------- personajes ----------------
const mk = o => { const t = makeToon(o); scene.add(t.root); return t; };
const ducat = mk({ shirt: 0x2a3a5a, hair: 0x9a9aa0, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['buttons', 'collar', 'belt'] });
const marshall = mk({ shirt: 0x6a4a2a, hair: 0x3a2a1e, hat: { type: 'bowler', color: 0x2b2f3a, band: 0x15171c }, detail: ['collar', 'buttons', 'belt'] });
const macarthur = mk({ shirt: 0x3a5a4a, hair: 0x7a3a1e, mustache: true, detail: ['collar', 'buttons'] });
const moore = mk({ shirt: 0x1b3a6a, hair: 0x4a3222, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['buttons', 'badge', 'belt', 'collar'] });
const sailor = mk({ shirt: 0xdfe6f0, hair: 0x23262d, skin: 0xe8b88a, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['stripes', 'collar'] });
const ducatY = mk({ shirt: 0xe8b830, hair: 0x9a9aa0, hat: { type: 'bowler', color: 0xe8b830, band: 0x2a3a5a }, mustache: true, detail: ['collar', 'buttons'], trim: 0xcfa21c });
const marshallY = mk({ shirt: 0xe8b830, hair: 0x3a2a1e, hat: { type: 'kepi', color: 0xe8b830 }, detail: ['collar', 'buttons'], trim: 0xcfa21c });
const muirhead = mk({ shirt: 0x3a3a4a, hair: 0x9a9aa0, hat: { type: 'top', color: 0x23262d, band: 0x6a2a2a }, mustache: true, detail: ['collar', 'tie', 'buttons'] });
const ALL = [ducat, marshall, macarthur, moore, sailor, ducatY, marshallY, muirhead];
const hv = V(0, 0, 0), tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const head = { mo: V(AX, 2, 0), du: V(0, 0, 0), ma: V(0, 0, 0), mc: V(0, 0, 0), mu: V(0, 0, 0) };
const show = (toon, p, t, kk) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const toCam = (x, y = 1.35) => V(x, y, 3);
/** Camina por una lista de [t, x]: entre puntos distintos camina, en puntos iguales se queda. Devuelve campos de pose. */
function path(t, keys, { stride = 0.5, face3q = 0.55 } = {}) {
  let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const u = b[0] > a[0] ? lin(t, a[0], b[0]) : 1, x = lerp(a[1], b[1], u);
  let dist = 0; for (let j = 0; j < i; j++) dist += Math.abs(keys[j + 1][1] - keys[j][1]); dist += Math.abs(x - a[1]);
  const moving = a[1] !== b[1] && t < b[0] && t >= a[0], dir = Math.sign(b[1] - a[1]) || 1;
  return { x, phase: dist / (2 * stride), walk: moving ? win(t, a[0] - 0.01, b[0] + 0.12, 0.1) : 0, stride, face: moving ? dir * (PI / 2 - face3q) : undefined, squash: 1 };
}

// =====================================================================================
// ISLA (x = 0)
// =====================================================================================
horizon(AX, -18, 6);
stars(AX, 14, 3);
moon(AX + 2.8, 8.4, -15, 0.95);
sea(AX, { seed: 2 });
const IL = new THREE.Group(); IL.position.set(AX, 0, -0.6); scene.add(IL);
{ const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(1, 1.12, 0.8, 30), basic(0x2b3150)), 0.035); body.scale.set(4.4, 1, 2.5); body.position.y = 0.4; body.receiveShadow = true; IL.add(body);
  const grass = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.03, 30), flat(0x3c5a48)); grass.scale.set(4.25, 1, 2.35); grass.position.y = 0.815; grass.receiveShadow = true; IL.add(grass);
  const r = rng(5);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI + r() * 0.3; rockBlob(IL, Math.sin(a) * 4.55, 0.08 + r() * 0.2, Math.cos(a) * 2.6, 0.45 + r() * 0.45, i % 2 ? 0x232843 : 0x303659, 1, 0.8, 1, i); }
  for (let i = 0; i < 14; i++) { const a = -0.9 + i * 0.15 + r() * 0.05, cr = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.35 + r() * 0.3), basic(0x1e2236)); cr.position.set(Math.sin(a) * 4.45, 0.55 - r() * 0.1, Math.cos(a) * 2.55); cr.rotation.y = a; IL.add(cr); }
  for (let i = 0; i < 9; i++) { const a = r() * 2 * PI, rr = 0.5 + r() * 0.8; const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 5), basic(0x56805a)); tuft.position.set(Math.sin(a) * 4.0 * rr, 0.93, Math.cos(a) * 2.1 * rr); IL.add(tuft); } }
const FG = [[-3.2, 3.3, 0.55], [-1.4, 4.0, 0.38], [0.6, 3.6, 0.5], [2.6, 3.9, 0.6], [-5.0, 3.6, 0.45]];
const FGF = FG.map(([x, z, r], i) => { rockBlob(scene, AX + x, r * 0.25, z, r, i % 2 ? 0x1d2240 : 0x262c4c, 1.15, 0.7, 1, i + 3);
  const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 28), new THREE.MeshBasicMaterial({ color: 0xe8eeff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -PI / 2; m.scale.set(r * 2.1, r * 1.3, 1); m.position.set(AX + x, 0.04, z); scene.add(m); return { m, ph: i * 1.3 }; });
const FOAMS = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.RingGeometry(0.96 + 0.05 * i, 1.0 + 0.05 * i, 40), new THREE.MeshBasicMaterial({ color: 0xdfe7ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -PI / 2; m.scale.set(5.1 + 0.4 * i, 3.1 + 0.3 * i, 1); m.position.set(AX, 0.03, -0.6); scene.add(m); return m; });
const LH = makeLighthouse(AX + 1.5, -1.9);
// casa del farero
const HOUSE = { x0: AX - 3.3, x1: AX - 0.6 }, HDX = (HOUSE.x0 + HOUSE.x1) / 2;
block(scene, 0xe6dcc4, HOUSE.x0, HOUSE.x1, 0.8, 2.3, -1.0, -2.4, 0.03);
{ const roof = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.0, 4), flat(0x7a3a34)), 0.03); roof.rotation.y = PI / 4; roof.scale.set(1.35, 1, 0.78); roof.position.set(HDX, 2.8, -1.7); roof.castShadow = true; scene.add(roof);
  block(scene, 0x5a4a44, HDX + 0.8, HDX + 1.1, 2.4, 3.4, -1.5, -1.85, 0.02);
  const hdoor = new THREE.Group(); hdoor.position.set(HDX - 0.25, 0.8, -1.0); scene.add(hdoor);
  const inside = k.plane(scene, 0x120d1c, 0.62, 1.1, HDX, 1.35, -1.01); inside.visible = true;
  block(hdoor, 0x6a3f22, 0.0, 0.5, 0.0, 1.1, 0.02, -0.02, 0.018); const hk = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), basic(0xffd23a)); hk.position.set(0.4, 0.55, 0.04); hdoor.add(hk);
  scene.userData.hdoor = hdoor;
  for (const dx of [-0.95, 0.95]) { const wf = k.plane(scene, 0x1e1428, 0.58, 0.58, HDX + dx - 0.0, 1.65, -0.99); const wl = k.plane(scene, 0xffd98a, 0.48, 0.48, HDX + dx, 1.65, -0.985); scene.userData['win' + dx] = wl; const bar = k.plane(scene, 0x1e1428, 0.04, 0.48, HDX + dx, 1.65, -0.98); const bar2 = k.plane(scene, 0x1e1428, 0.48, 0.04, HDX + dx, 1.65, -0.98); } }
const hdoorG = scene.userData.hdoor;
// valla con portón (cerrado)
const GATE = new THREE.Group(); GATE.position.set(HDX - 0.25, 0.8, -0.35); scene.add(GATE);
for (let i = -4; i <= 4; i++) block(scene, 0xb8a47a, HDX + i * 0.32 - 0.025, HDX + i * 0.32 + 0.025, 0.8, 1.15 + 0.03 * (i % 2), -0.35, -0.38, 0.012);
block(scene, 0x8a7650, HDX - 1.45, HDX + 1.45, 0.98, 1.02, -0.34, -0.37, 0.01);
// bandera en su mástil (se ve hasta la mañana del 26)
const FLAGP = new THREE.Group(); FLAGP.position.set(AX - 3.9, 0.8, 0.0); scene.add(FLAGP);
block(FLAGP, 0x6b4a2a, -0.03, 0.03, 0, 3.4, 0.03, -0.03, 0.012);
const flagBall = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), flat(0xffd23a)), 0.01); flagBall.position.y = 3.45; FLAGP.add(flagBall);
// driza (soga) suelta que se agita: el mástil sin bandera
const halyard = new THREE.Group(); halyard.position.set(0.0, 3.42, 0.06); FLAGP.add(halyard);
for (let i = 0; i < 6; i++) { const seg = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 0.2), basic(0x1e1428)); seg.position.y = -0.1 - i * 0.2; halyard.add(seg); }
const windLines = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.018), new THREE.MeshBasicMaterial({ color: 0xdfe7ff, transparent: true, opacity: 0.5 })); m.userData = { y: 2.2 + (i * 0.37) % 2.4, off: i * 0.31, sp: 1.2 + (i % 3) * 0.4 }; scene.add(m); return m; });
const flagCloth = new THREE.Group(); flagCloth.position.set(0.03, 3.1, 0); FLAGP.add(flagCloth);
for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.5), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xc8283a : 0xd8404c, side: THREE.DoubleSide })); p.position.x = 0.08 + i * 0.16; flagCloth.add(p); }
flagCloth.userData.parts = flagCloth.children.slice();
// cajas de provisiones (hasta el 26)
const CRATES = new THREE.Group(); scene.add(CRATES);
for (const [x, z, w, h, col] of [[AX + 2.7, 0.0, 0.8, 0.6, 0x9a6638], [AX + 3.55, 0.3, 0.7, 0.5, 0xa87440], [AX + 3.05, -0.55, 0.6, 0.5, 0x8a5a2e]]) { block(CRATES, col, x - w / 2, x + w / 2, 0.8, 0.8 + h, z + 0.35, z - 0.35, 0.025); k.plane(CRATES, 0x6a4020, w - 0.08, 0.05, x, 0.8 + h / 2, z + 0.355); }
const crateSpot = V(AX + 3.1, 1.1, 0.0);
fogBank(AX, 0.7, 2.4, 22, 1.5, 0.35, 0.22, 2); fogBank(AX, 1.4, -5, 26, 2.6, 0.25, -0.12, 5);
k.birds([[AX, 7.2, 0], [AX, 6.2, 7], [AX, 8.0, 11]], -7);
const steamer = makeShip({ name: '', hull: 0x2a2630, cabin: 0xd8d0b8, funnel: 0x8a8f9a, len: 3.2 });
const ghostShip = makeShip({ ghost: true, len: 3.6 });
const hesperus = makeShip({ name: 'HESPERUS', len: 4.2 });
const LHX = AX + 1.5, LHY = 0.8;
const lanternPos = V(LHX, LHY + 5.86, -1.9);

// =====================================================================================
// PUERTO (x = 40): Hesperus atado, tormenta, calendario
// =====================================================================================
horizon(BX, -18, 6, '#0c1638', '#26346c');
stars(BX, 6, 8);
moon(BX - 3.5, 8.8, -15, 0.9);
sea(BX, { seed: 4, color: 0x0f2050, crest: 0x6a8ac8 });
// muelle de madera y casas
surface(scene, texW('planks', { base: '#6a4a2a', line: '#3a2414', n: 8 }, 24, 3, 1.2), 24, 3, BX + 3.0, 0.62, -1.4, true);
block(scene, 0x5a3a22, BX - 8.5, BX + 14, 0.3, 0.62, -0.1, -2.9, 0.03);
for (let i = -8; i <= 12; i += 2) block(scene, 0x3a2414, BX + i - 0.09, BX + i + 0.09, 0, 0.35, -0.2, -0.4, 0.015);
for (const x of [BX + 1.6, BX + 3.6, BX - 2.0]) { const bol = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.35, 12), flat(0x2b2f3a)), 0.015); bol.position.set(x, 0.8, -0.3); scene.add(bol); }
facade(scene, BX + 4.2, BX + 6.6, 3.6, -4.0, { wall: '#9aa3b8', roof: '#4a4a62', shutter: '#3f5a7a', awning: '#6a3a3a', seed: 11 });
facade(scene, BX + 6.6, BX + 9.2, 4.2, -4.0, { wall: '#a39a8a', roof: '#3f4660', shutter: '#6a4a3a', awning: '#3a5a6a', seed: 12 });
facade(scene, BX - 6.4, BX - 3.6, 3.8, -4.0, { wall: '#8f98ae', roof: '#3f4660', shutter: '#3f5a7a', awning: '#6a3a3a', seed: 13 });
lamp(scene, BX + 3.0, -1.6); lamp(scene, BX - 2.4, -1.6);
// calendario gigante en un poste
const calCv = document.createElement('canvas'); calCv.width = 256; calCv.height = 300; const calTex = new THREE.CanvasTexture(calCv); calTex.colorSpace = THREE.SRGBColorSpace; calTex.anisotropy = 8;
let calK = -1;
function drawCal(day) {
  if (day === calK) return; calK = day; const g = calCv.getContext('2d'), W = 256, H = 300;
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4efe0'; g.fillRect(10, 10, W - 20, H - 20); g.fillStyle = '#c8283a'; g.fillRect(10, 10, W - 20, 62);
  g.fillStyle = '#fff'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.fillText('DICIEMBRE', W / 2, 54);
  g.fillStyle = '#1e1428'; g.font = '800 150px Montserrat'; g.fillText(String(day), W / 2, 215); g.font = '600 28px Montserrat'; g.fillText('1900', W / 2, 270);
  calTex.needsUpdate = true;
}
const CAL = new THREE.Group(); CAL.position.set(BX + 3.0, 0, 0.2); scene.add(CAL);
block(CAL, 0x6b4a2a, -0.05, 0.05, 0.6, 3.4, 0.03, -0.03, 0.015);
const calSheet = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.52), new THREE.MeshBasicMaterial({ map: calTex })); calSheet.position.set(0, 3.5, 0.04); CAL.add(calSheet);
drawCal(15);
// lluvia
const rain = Array.from({ length: 70 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.42), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.5 })); m.userData = { x: ((i * 37) % 70) / 70 * 8 - 4, z: ((i * 53) % 17) / 17 * 8 - 2, sp: 7 + (i % 5), off: (i * 0.137) % 1 }; scene.add(m); return m; });

// =====================================================================================
// INTERIOR (x = 80): camas, lente, abrigos, mesa del diario
// =====================================================================================
const STONE_IN = { base: '#c9c0aa', mortar: '#847a66', rows: 7, cols: 4, seed: 8 };
surface(scene, texW('planks', { base: '#7a5230', line: '#46301a', n: 9, seed: 3 }, 30, 24, 1.3), 30, 24, CX, 0.001, 0, true);
wallRect(CX - 8, CX + 9.5, 0, 6, -2.0, STONE_IN, 1.3);
k.plane(scene, 0x46301a, 17.5, 0.08, CX + 0.75, 0.04, -1.99);
block(scene, 0x6a4a2a, CX - 8, CX + 9.5, 1.0, 1.12, -1.98, -2.08, 0.015);
function skyPic(w, h, x, y, z, mx = 0.65) { return picture(scene, w, h, x, y, z, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141a44'); gr.addColorStop(1, '#3a3270'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f6efcf'; g.beginPath(); g.arc(W * mx, H * 0.3, 20, 0, 7); g.fill(); g.fillStyle = '#12306a'; g.fillRect(0, H * 0.72, W, H * 0.3); g.strokeStyle = '#4a6cb0'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(10 + i * 50, H * 0.8 + (i % 2) * 14); g.lineTo(40 + i * 50, H * 0.8 + (i % 2) * 14); g.stroke(); }
  g.strokeStyle = '#4a2c1e'; g.lineWidth = 16; g.strokeRect(0, 0, W, H); g.lineWidth = 8; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); }); }
skyPic(0.9, 1.2, CX - 3.3, 2.55, -1.97); skyPic(0.9, 1.2, CX + 5.0, 2.55, -1.97, 0.3); skyPic(0.9, 1.2, CX + 2.6, 2.7, -1.97, 0.5);
const wallLamp = [CX - 0.9, CX + 4.0].map(x => { const gl = glowMesh(0xffe0a0, 1.5, 0.35); gl.position.set(x, 2.6, -1.9); scene.add(gl); block(scene, 0xd9a441, x - 0.03, x + 0.03, 2.35, 2.5, -1.9, -1.97, 0.01); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.17, 10, 1, true), flat(0xffe9a0, { side: THREE.DoubleSide })), 0.014); sh.position.set(x, 2.6, -1.88); scene.add(sh); return gl; });
// camas deshechas
function bed(x0, seed) {
  const g = new THREE.Group(); g.position.set(x0, 0, -1.2); scene.add(g);
  block(g, 0x5a3a22, 0, 1.8, 0.0, 0.34, 0.45, -0.45, 0.02); block(g, 0x5a3a22, -0.05, 0.05, 0, 0.8, 0.45, -0.45, 0.02);
  block(g, 0xcfc5a6, 0.05, 1.75, 0.34, 0.46, 0.4, -0.4, 0.015);
  const r = rng(seed);
  for (let i = 0; i < 4; i++) { const lump = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), flat(i % 2 ? 0x3f6ea8 : 0x6a8fd0)), 0.015); lump.scale.set(1.2 + r() * 0.5, 0.45, 0.9); lump.position.set(0.55 + i * 0.32 + r() * 0.1, 0.56 + r() * 0.08, -0.05 + (r() - 0.5) * 0.5); lump.rotation.z = (r() - 0.5) * 0.6; g.add(lump); }
  const hang = block(g, 0x3f6ea8, 0.75, 1.55, -0.5, 0.0, 0.0, 0.05, 0.012); hang.position.set(1.1, 0.25, 0.5); hang.rotation.x = 0.18;
  const pil = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), flat(0xf4f1e8)), 0.015); pil.scale.set(1.3, 0.45, 1); pil.position.set(0.28, 0.58, 0.0); pil.rotation.z = 0.5 + seed * 0.1; g.add(pil);
  return g;
}
bed(CX - 5.0, 1); bed(CX - 2.9, 2);
// lente del faro, limpia y lista
const LENS = new THREE.Group(); LENS.position.set(CX + 0.6, 0, -0.6); scene.add(LENS);
block(LENS, 0x6a717e, -0.5, 0.5, 0, 0.7, 0.5, -0.5, 0.025); block(LENS, 0x8a919e, -0.6, 0.6, 0.7, 0.8, 0.6, -0.6, 0.02);
{ const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.25, 24), new THREE.MeshBasicMaterial({ color: 0xffeaa8, transparent: true, opacity: 0.78 })); gl.position.y = 1.43; LENS.add(gl); outlined(gl, 0.025);
  for (const y of [0.9, 1.43, 1.96]) { const rg = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.03, 8, 28), flat(0xc9a24a)); rg.rotation.x = PI / 2; rg.position.y = y; LENS.add(rg); }
  for (let a = 0; a < 2 * PI - 0.01; a += PI / 4) block(LENS, 0xc9a24a, 0.5 * Math.sin(a) - 0.014, 0.5 * Math.sin(a) + 0.014, 0.82, 2.0, 0.5 * Math.cos(a) + 0.014, 0.5 * Math.cos(a) - 0.014, 0.006);
  const bulb = glowMesh(0xfff0b0, 1.6, 0.8); bulb.position.set(0, 1.45, 0.3); LENS.add(bulb); LENS.userData.bulb = bulb;
  const cap = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.28, 24), flat(0xc9a24a)), 0.02); cap.position.y = 2.14; LENS.add(cap); }
const cloth = block(scene, 0xf4f1e8, CX - 0.35, CX - 0.05, 0.8, 0.92, -0.3, -0.5, 0.01); cloth.visible = false;
// abrigos: 3 clavijas, 1 impermeable
const HOOKS = [CX + 3.0, CX + 3.6, CX + 4.2];
block(scene, 0x5a3a22, CX + 2.75, CX + 4.45, 1.55, 1.8, -1.92, -1.99, 0.015);
for (const x of HOOKS) { const pg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), basic(0x9aa1ad)); pg.rotation.x = PI / 2; pg.position.set(x, 1.62, -1.84); scene.add(pg); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), basic(0xc9ced8)); kn.position.set(x, 1.62, -1.73); scene.add(kn); }
const COAT = new THREE.Group(); COAT.position.set(HOOKS[0], 1.62, -1.78); scene.add(COAT);
{ const pts = [[-0.03, 0.02], [-0.12, 0.0], [-0.34, -0.2], [-0.4, -0.85], [-0.28, -1.15], [0.28, -1.15], [0.4, -0.85], [0.34, -0.2], [0.12, 0.0], [0.03, 0.02]];
  const body = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])))), basic(0xe8b830)); COAT.add(body); k.stroke(COAT, pts, 0.04, true, 0.01);
  for (const y of [-0.4, -0.65, -0.9]) k.plane(COAT, 0xcfa21c, 0.04, 0.12, 0, y, 0.012);
  k.stroke(COAT, [[-0.34, -0.2], [-0.18, -0.45], [-0.12, -1.1]], 0.025, false, 0.012); k.stroke(COAT, [[0.34, -0.2], [0.18, -0.45], [0.12, -1.1]], 0.025, false, 0.012);
  const hood = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16, 0, PI), basic(0xcfa21c)); hood.position.set(0, 0.0, 0.005); COAT.add(hood); }
// mesa con el diario y la pizarra
const TBX = CX + 6.8;
block(scene, 0x6a3a1e, TBX - 0.9, TBX + 0.9, 0.7, 0.78, 0.1, -0.7, 0.02);
for (const [dx, dz] of [[-0.8, 0.0], [0.8, 0.0], [-0.8, -0.6], [0.8, -0.6]]) block(scene, 0x4a2a14, TBX + dx - 0.04, TBX + dx + 0.04, 0, 0.7, dz + 0.04, dz - 0.04, 0.012);
const logBook = k.sign('DIARIO · 13 DIC', 0.62, 0.42, { bg: '#efe2c0' }); logBook.position.set(TBX - 0.15, 0.8, -0.35); logBook.rotation.x = -1.2; scene.add(logBook);
const slate = k.sign('PIZARRA: LÁMPARA LIMPIA', 0.66, 0.46, { bg: '#2e3844', fg: '#eef2f7' }); slate.position.set(TBX + 0.5, 0.84, -0.4); slate.rotation.set(-0.5, 0, 0); scene.add(slate);
const candleBody = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.16, 10), flat(0xf3ead2)), 0.01); candleBody.position.set(TBX - 0.75, 0.86, -0.4); scene.add(candleBody);
const candleGlow = glowMesh(0xffb060, 0.9, 0.55); candleGlow.position.set(TBX - 0.7, 1.0, -0.45); scene.add(candleGlow);
const cflame = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 8), basic(0xff9a30)), 0.008); cflame.position.set(TBX - 0.7, 1.01, -0.5); scene.add(cflame);
const legend = ['TORMENTAS', 'REZOS', 'MESA SERVIDA'].map((tx, i) => { const s = k.sign(tx, 1.05, 0.34, { bg: '#f3e6c4' }); s.visible = false; scene.add(s); return s; });
const dustC = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.012, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); m.userData = { off: i * 0.73 }; scene.add(m); return m; });

// =====================================================================================
// MUELLE OESTE (x = 120): acantilado, barandas, roca, caja, ola
// =====================================================================================
horizon(DX, -18, 6, '#0c1638', '#26346c');
stars(DX, 12, 12);
moon(DX - 3.8, 9.0, -15, 0.95);
sea(DX, { seed: 7, color: 0x0f2050, crest: 0x6a8ac8, z0: -12, z1: 9 });
{ const P = [[-16, 0], [-16, 9], [-11, 8.2], [-9, 9.6], [-7, 7.8], [-5.5, 8.6], [-4.2, 6.6], [-3.4, 5.6], [-2.0, 6.0], [-1.2, 4.4], [-0.3, 3.4], [0.8, 3.1], [1.4, 2.3], [2.6, 2.2], [3.0, 0]].map(([x, y]) => [DX + x, y]);
  const w = k.poly(scene, P, 0x2f344c, 0.06); w.position.z = -3.4;
  const r = rng(21);
  for (let i = 0; i < 26; i++) { const cx = DX - 14 + r() * 15.5, cy = 0.6 + r() * 6.5, sz = 0.5 + r() * 1.1, pts = [[0, 0], [sz, 0.1 * sz], [sz * 1.1, 0.5 * sz], [sz * 0.5, 0.65 * sz], [-0.05 * sz, 0.4 * sz]].map(([x, y]) => [cx + x, cy + y]);
    const lim = DX - 2.0 + (4.0 - cy) * 0.0; if (cx + sz > lim && cy > 3.2 - (cx - DX + 2.0) * 0.4) continue;
    const q = k.poly(scene, pts, [0x3a4060, 0x262a40, 0x454b6a][i % 3], 0.02); q.position.z = -3.39; }
  for (let i = 0; i < 12; i++) { const x = DX - 13 + r() * 12, y = 1 + r() * 5; k.stroke(scene, [[x, y], [x + (r() - 0.5) * 0.7, y - 0.5 - r() * 0.7]], 0.04, false, -3.38); } }
// cornisa de roca donde está el muelle
const LEDGE_Y = 2.2;
block(scene, basic(0x2c3252), DX - 4.2, DX + 3.9, 0, LEDGE_Y, 1.8, -2.0, 0.035);
for (let i = 0; i < 9; i++) k.stroke(scene, [[DX - 3.8 + i * 0.95, 0.15 + (i % 3) * 0.3], [DX - 3.7 + i * 0.95 + (i % 2) * 0.2, 1.5 + (i % 2) * 0.4]], 0.04, false, 1.81);
for (let i = 0; i < 6; i++) k.plane(scene, 0x3a4168, 0.9, 0.12, DX - 3.2 + i * 1.3, 0.6 + (i % 3) * 0.5, 1.805);
surface(scene, texW('cobble', { base: '#6a7088', line: '#3a3f58', rows: 4, cols: 6, seed: 5 }, 8.1, 3.8, 1.0), 8.1, 3.8, DX - 0.15, LEDGE_Y + 0.005, -0.1, true);
for (const [dx, dz, r] of [[-4.3, 1.5, 0.7], [-4.5, -0.6, 0.8], [3.9, 1.3, 0.65], [4.1, -0.5, 0.75], [-2.2, 2.0, 0.55], [1.2, 2.0, 0.5], [2.8, 1.9, 0.55]]) rockBlob(scene, DX + dx, 0.5 + r * 0.3, dz, r, 0x363c58, 1, 0.8, 1, dx);
// pasto arrancado (manchas oscuras)
for (const [dx, dz, w] of [[-3.3, -1.3, 1.2], [3.0, -1.2, 1.0]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 14), basic(0x35503f)); p.rotation.x = -PI / 2; p.scale.y = 0.6; p.position.set(DX + dx, LEDGE_Y + 0.012, dz); scene.add(p); }
// barandas
const RAILPOSTS = [];
for (let i = 0; i < 12; i++) {
  const x = DX - 3.6 + i * 0.65, post = new THREE.Group(); post.position.set(x, LEDGE_Y, 1.5); scene.add(post);
  block(post, 0x30343f, -0.025, 0.025, 0, 0.95, 0.025, -0.025, 0.012); block(post, 0x30343f, 0.02, 0.69, 0.5, 0.54, 0.015, -0.015, 0.008); block(post, 0x30343f, 0.02, 0.69, 0.9, 0.95, 0.015, -0.015, 0.008);
  RAILPOSTS.push({ g: post, i, bend: 0.7 + 0.5 * ((i * 5) % 4) / 3, dir: i % 2 ? 1 : -1, x0: x });
}
// caja de provisiones (intacta antes de la ola, destrozada después)
const CRATE = new THREE.Group(); CRATE.position.set(DX + 0.3, LEDGE_Y, 0.45); scene.add(CRATE);
block(CRATE, 0x9a6638, -0.4, 0.4, 0, 0.7, 0.3, -0.3, 0.025); k.plane(CRATE, 0x6a4020, 0.7, 0.06, 0, 0.35, 0.305); k.plane(CRATE, 0x6a4020, 0.06, 0.62, 0, 0.35, 0.306);
const SPLINT = Array.from({ length: 7 }, (_, i) => { const m = block(scene, 0x9a6638, -0.22, 0.22, 0, 0.07, 0.04, -0.04, 0.012); m.userData = { a: i * 0.9, vx: (i % 3 - 1) * 1.6 - 0.8, vy: 1.8 + (i % 4) * 0.7 }; m.visible = false; return m; });
// la roca de más de una tonelada
const BOULDER = rockBlob(scene, DX + 2.4, LEDGE_Y + 0.55, -0.4, 0.8, 0x6a7088, 1.1, 0.8, 1, 2); BOULDER.castShadow = true;
// splash al pie del muelle
const splash = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 30), new THREE.MeshBasicMaterial({ color: 0xe8eeff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -PI / 2; m.scale.set(0.9, 0.32, 1); m.position.set(DX - 4.2 + i * 1.4, 0.03, 2.2); m.userData = { ph: i * 1.1 }; scene.add(m); return m; });
// la ola gigante
const BIGWAVE = new THREE.Group(); scene.add(BIGWAVE);
{ const body = [[-3.4, -1.4], [-3.4, 0.6], [-3.0, 1.8], [-2.6, 3.0], [-2.1, 3.95], [-1.5, 4.55], [-0.7, 4.75], [0.2, 4.25], [1.2, 3.2], [2.4, 2.0], [3.6, 1.1], [3.6, -1.4]];
  const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(body.map(p => new THREE.Vector2(p[0], p[1])))), basic(0x2c5aa0)); BIGWAVE.add(m); k.stroke(BIGWAVE, body, 0.07, true, 0.02);
  const foam = [[-2.1, 3.95], [-1.5, 4.55], [-0.7, 4.75], [0.2, 4.25], [1.0, 3.45], [0.3, 3.7], [-0.4, 4.0], [-1.0, 3.7], [-1.6, 3.9]];
  const f = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(foam.map(p => new THREE.Vector2(p[0], p[1])))), basic(0xeef3ff)); f.position.z = 0.01; BIGWAVE.add(f);
  for (const [x, y, s] of [[-2.7, 0.8, 0.4], [-2.4, 1.9, 0.35], [-1.8, 3.2, 0.3]]) { const sp = new THREE.Mesh(new THREE.CircleGeometry(s * 0.5, 12), basic(0xeef3ff)); sp.position.set(x, y, 0.012); BIGWAVE.add(sp); }
  k.stroke(BIGWAVE, [[-2.9, 1.2], [-1.8, 2.4], [-0.9, 3.1]], 0.06, false, 0.015); k.stroke(BIGWAVE, [[-1.4, 0.3], [0.5, 1.3], [2.2, 1.5]], 0.05, false, 0.015); }
BIGWAVE.position.set(DX + 40, 0.5, 2.3);
fogBank(DX, 0.8, 2.6, 22, 1.5, 0.35, 0.2, 3); fogBank(DX, 1.8, -6, 28, 3.0, 0.25, -0.1, 6);

// =====================================================================================
// POSES
// =====================================================================================
const inA = t => t < c[3] || (t >= c[4] && t < CUT_C1) || t >= CUT_D2;
const inB = t => t >= c[3] && t < c[4];
const inC = t => (t >= CUT_C1 && t < c[7]) || (t >= c[8] && t < c[9]);
const inD = t => (t >= c[7] && t < c[8]) || (t >= c[9] && t < CUT_D2);
const KP = { du: -1.55, ma: -0.5, mc: 0.55 };                    // dónde están los tres fareros en la isla
const KZ = 0.35;

function frame(t) {
  for (const a of ALL) a.root.visible = false;
  steamer.g.visible = ghostShip.g.visible = hesperus.g.visible = false; for (const s of [steamer, ghostShip, hesperus]) s.smoke.forEach(m => { m.visible = false; });
  head.mo.set(AX, 2, 0);

  // ---------------- ISLA: fijos ----------------
  const flagUp = t < c[4], cratesUp = t < c[4];
  FLAGP.visible = true; flagCloth.visible = flagUp; flagBall.visible = true; CRATES.visible = cratesUp;
  flagCloth.userData.parts.forEach((p, i) => { p.position.z = 0.06 * Math.sin(t * 5 - i * 0.9) * (i / 5); p.rotation.y = 0.3 * Math.sin(t * 5 - i * 0.9); });
  lightOn(t, (t < T.apag - 0.1) || t >= c[11]);
  const lit = t < T.apag - 0.1 || t >= c[11];
  for (const dx of [-0.95, 0.95]) scene.userData['win' + dx].visible = t < c[2];
  FOAMS.forEach((m, i) => { m.material.opacity = 0.35 + 0.2 * Math.sin(t * 1.3 + i * 1.7); });
  halyard.children.forEach((sg, i) => { sg.position.x = 0.08 * Math.sin(t * 5 - i * 0.7) * (i / 5 + 0.3); sg.rotation.z = 0.25 * Math.sin(t * 5 - i * 0.7); });
  windLines.forEach((m, i) => { const on = t >= c[4] && t < T.prov; m.visible = on; if (!on) return; const d = m.userData, u = (t * d.sp * 0.5 + d.off) % 1; m.position.set(AX - 6.5 + 7.5 * u, d.y, 0.8 + 0.1 * i); m.material.opacity = 0.5 * Math.sin(PI * u); });
  FGF.forEach(f => { f.m.material.opacity = 0.35 + 0.25 * Math.sin(t * 2 + f.ph); });

  // ---------------- 0: los tres fareros y su desaparición ----------------
  const vanish = prog(t, T.desap, T.desap + 0.2);
  if (t < c[1]) {
    const here = t < T.desap + 0.05;
    if (here) {
      const w = (x, i, who) => ({ x, z: KZ, y: LEDGE_Y_A, face: 0.2 * (i - 1), look: toCam(x, 1.5), squash: breathe(t, i) * settle(t, T.fareros, 0.08) * (1 - 0.3 * vanish), y: LEDGE_Y_A + hop(t, T.tres + 0.1 * i, 0.12), tilt: 0.05 * Math.sin(t * 2 + i), ...moodAt(t, [[0, 'worried'], [T.desap - 0.15, 'surprised']]) });
      const hx = (x, i) => ({ handR: V(x + 0.34, 1.75 + 0.15 * Math.sin(t * 9 + i), KZ + 0.2), wR: 1, handL: talk(t, x, KZ, -1, i), wL: 0.5 });
      show(ducat, { ...w(KP.du, 0), ...hx(KP.du, 0) }, t, 0); show(marshall, { ...w(KP.ma, 1), ...hx(KP.ma, 1) }, t, 1); show(macarthur, { ...w(KP.mc, 2), ...hx(KP.mc, 2) }, t, 2);
      ducat.head.getWorldPosition(head.du); marshall.head.getWorldPosition(head.ma); macarthur.head.getWorldPosition(head.mc);
    }
    puffA(t, T.desap + 0.05, KP.du, KZ + 0.2, -1, LEDGE_Y_A); puffB(t, T.desap + 0.05, KP.ma, KZ + 0.2, 1, LEDGE_Y_A); puffC(t, T.desap + 0.05, KP.mc, KZ + 0.2, 1, LEDGE_Y_A);
  }
  // ---------------- 2: el vapor pasa y el faro se apaga ----------------
  if (t >= c[2] && t < c[3]) {
    const sx = lerp(AX - 8, AX + 9, lin(t, c[2] - 0.3, c[3] + 0.3));
    poseShip(steamer, t, sx, -8.5, { rock: 0.03, bob: 0.05 });
    const o = win(t, T.apag - 0.2, T.apag + 0.5, 0.15);
    k.glyphAt(xMarks[0], lanternPos, 0.0, 0.0, 0, 0);
  }
  // ---------------- 4/5: llega el Hesperus; Moore baja a la isla ----------------
  if (t >= c[4] && t < CUT_C1) {
    const shipX = lerp(AX + 8.6, AX + 6.4, lin(t, c[4] + 0.05, T.llega + 0.1)), shipZ = 3.4;
    poseShip(hesperus, t, shipX, shipZ, { rock: 0.04, bob: 0.07 });
    const dk = 0.95 + 0.07 * Math.sin(t * 1.9 + shipZ) + 0.02;
    if (t < c[5]) {
      show(moore, { x: shipX + 1.6, z: shipZ - 0.05, y: dk, face: -0.5, look: toCam(AX + 1, 1.4), squash: breathe(t, 3), tilt: 0.05 * Math.sin(t * 1.9), handR: V(shipX + 1.95, dk + 1.0, shipZ + 0.1), wR: win(t, T.hesp - 0.1, T.llega + 0.4, 0.2), ...moodAt(t, [[0, 'neutral'], [T.bandera - 0.1, 'worried']]) }, t, 3);
      show(sailor, { x: shipX + 0.95, z: shipZ - 0.05, y: dk, face: -0.3, look: toCam(AX + 1, 1.4), squash: breathe(t, 4), handL: V(shipX + 1.2, dk + 0.9, shipZ + 0.2), wL: 0.7, ...moodAt(t, [[0, 'neutral'], [T.prov - 0.1, 'surprised'], [T.nadie + 0.3, 'worried']]) }, t, 4);
      moore.head.getWorldPosition(head.mo);
    } else {
      // Moore ya en la isla: camina hasta la puerta cerrada y la empuja
      const mp = path(t, [[c[5], AX + 2.6], [c[5] + 0.12, AX + 2.6], [T.puertas - 0.3, AX + 0.6], [T.puertas + 0.35, HDX + 1.0], [CUT_C1 + 1, HDX + 1.0]], { stride: 0.55, face3q: 0.5 });
      show(moore, { ...mp, z: 0.3, y: LEDGE_Y_A, face: mp.face === undefined ? -0.3 : mp.face, look: toCam(mp.x, 1.45), handR: V(mp.x - 0.35, 1.25, 0.1), wR: win(t, T.puertas + 0.5, CUT_C1 + 0.5, 0.12), mood: 'worried', tilt: 0.05 * Math.sin(t * 2) }, t, 3);
      moore.head.getWorldPosition(head.mo);
    }
  }
  // puerta de la casa: cerrada; la empujan justo antes del corte
  hdoorG.rotation.y = -1.45 * prog(t, T.camas - 0.55, T.camas - 0.15);
  scene.userData.hdoor.visible = true;

  // ---------------- 3: puerto ----------------
  if (inB(t)) {
    const dayK = prog(t, T.mal, c[4] - 0.2); const day = Math.min(26, 15 + Math.floor(dayK * 11.99)); drawCal(day);
    CAL.rotation.z = 0.02 * Math.sin(t * 3);
    poseShip(hesperus, t, BX - 0.4, 0.55, { rock: 0.07, bob: 0.14 });
    const dk = 0.95 + 0.14 * Math.sin(t * 1.9 + 0.55) + 0.02;
    show(moore, { x: BX + 0.95, z: 0.5, y: dk, face: -0.5, look: toCam(BX + 1.5, 1.7), squash: breathe(t, 3), tilt: 0.05 * Math.sin(t * 1.9), handR: V(BX + 1.3, dk + 1.15, 0.65), wR: win(t, T.demora - 0.2, T.once + 0.3, 0.2), ...moodAt(t, [[0, 'neutral'], [T.mal, 'worried']]) }, t, 3);
    show(sailor, { x: BX + 1.7, z: 0.5, y: dk, face: 0.3, look: toCam(BX + 1.0, 1.7), squash: breathe(t, 4), handL: V(BX + 1.35, dk + 0.95, 0.7), wL: 0.6, ...moodAt(t, [[0, 'neutral'], [T.demora, 'worried']]) }, t, 4);
    moore.head.getWorldPosition(head.mo);
  }
  rain.forEach((m, i) => { const on = inB(t); m.visible = on; if (!on) return; const d = m.userData, u = (t * d.sp * 0.2 + d.off) % 1; m.position.set(BX + d.x + 0.4 * u, 6.5 - 7 * u, d.z); m.rotation.z = 0.12; });

  // ---------------- INTERIOR ----------------
  const lensOn = t >= T.lampara - 0.2;
  LENS.userData.bulb.material.opacity = 0.65 + 0.12 * Math.sin(t * 7);
  wallLamp.forEach((gl, i) => { gl.material.opacity = 0.32 + 0.06 * Math.sin(t * 9 + i * 2); });
  cflame.scale.y = 1 + 0.15 * Math.sin(t * 17); candleGlow.material.opacity = 0.5 + 0.07 * Math.sin(t * 13);
  if (t >= CUT_C1 && t < c[7]) {
    const keys = [[CUT_C1, CX - 5.0], [CUT_C1 + 0.05, CX - 5.0], [T.lampara + 0.2, CX - 1.6], [T.lampara + 0.7, CX - 0.4], [c[6] - 0.15, CX - 0.4], [T.imper + 0.5, CX + 2.5], [T.imper + 0.52, CX + 2.5]];
    const mp = path(t, keys, { stride: 0.5, face3q: 0.5 });
        const polish = win(t, T.limpia, T.limpia + 1.0, 0.15), pw = Math.sin(t * 14);
    const atHooks = t > T.imper + 0.5;
    const p = { ...mp, z: lerp(0.75, -1.0, prog(t, c[6] - 0.1, T.imper + 0.5)), face: mp.face === undefined ? (atHooks ? -0.5 : t > T.lampara - 0.05 ? 0.5 : 0.25) : mp.face,
      look: atHooks ? V(HOOKS[0] + 0.6, 1.55, 0.2) : toCam(mp.x, 1.5), tilt: 0.05 * Math.sin(t * 2.2), ...moodAt(t, [[0, 'worried'], [T.camas, 'surprised'], [T.lampara, 'neutral'], [T.limpia + 0.4, 'happy'], [T.faltan, 'worried'], [T.tercero, 'surprised']]) };
    if (t > T.limpia - 0.15 && t < T.limpia + 1.3) { p.handR = V(CX + 0.1 + 0.15 * pw, 1.45, 0.25); p.wR = polish; }
    if (atHooks) { p.handR = V(HOOKS[0] - 0.12, 1.45 + 0.03 * Math.sin(t * 5), -1.45); p.wR = back(lin(t, T.tercero - 0.2, T.tercero + 0.2)); p.handL = V(mp.x - 0.3 + 0.05 * Math.sin(t * 6), 1.3, -0.7); p.wL = win(t, T.dos, T.dos + 1.0, 0.2); }
    show(moore, p, t, 3); moore.head.getWorldPosition(head.mo);
    cloth.visible = t > T.limpia - 0.15 && t < T.limpia + 1.3; if (cloth.visible) { cloth.position.set(0.1 + 0.12 * pw - 0.4, 0.55, 0); }
  }
  sparks.forEach((m, i) => { const on = (t > T.limpia - 0.1 && t < T.limpia + 1.6 && t < c[7]) ? popIn(t, T.limpia + 0.12 * i, T.limpia + 1.55) : 0; k.glyphAt(m, V(CX + 0.6, 1.4, -0.1), [-0.55, 0.55, -0.4, 0.45, 0, 0.1][i], [0.5, 0.6, -0.1, 0.0, 0.95, -0.5][i], on * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
  COAT.rotation.z = 0.03 * Math.sin(t * 1.7);
  dustC.forEach((m, i) => { const u = (t * 0.08 + m.userData.off) % 1; m.position.set(CX - 4 + 8 * u + 0.1 * Math.sin(t + i), 0.3 + 2.4 * ((u * 1.7 + i * 0.13) % 1), -0.5 + 0.05 * i); m.material.opacity = 0.25 + 0.3 * Math.sin(t * 2 + i); m.visible = inC(t); });
  // f8: el diario y las leyendas
  if (t >= c[8] && t < c[9]) {
    const tm = [T.tormentas, T.rezos, T.mesa];
    const mp = { x: TBX - 0.6, z: -1.05 };
    const grab = back(lin(t, T.diario - 0.1, T.diario + 0.3)), drop = prog(t, T.trece + 0.5, T.trece + 0.9);
    const lift = grab * (1 - drop);
    show(moore, { ...mp, face: 0.3, look: toCam(mp.x + 0.2, 1.5), squash: breathe(t, 3) * settle(t, T.diario, 0.06), y: hop(t, T.trece - 0.1, 0.06), handR: V(TBX - 0.15, 0.95 + 0.1 * lift, -0.5 + 0.05 * lift), wR: grab, handL: win(t, T.leyenda - 0.2, c[9], 0.2) > 0.1 ? V(mp.x - 0.35, 1.5 + 0.1 * Math.sin(t * 9), -0.5) : talk(t, mp.x, mp.z, -1, 1), wL: win(t, T.tormentas - 0.2, c[9], 0.2) > 0.1 ? 1 : 0.4,
      ...moodAt(t, [[0, 'neutral'], [T.trece, 'worried'], [T.tormentas, 'angry'], [T.leyenda, 'sly']]) }, t, 3);
    moore.head.getWorldPosition(head.mo);
    logBook.position.set(TBX - 0.15, 0.8 + 0.12 * lift, -0.35 + 0.05 * lift); logBook.rotation.x = lerp(-1.2, -0.7, lift);
    legend.forEach((s, i) => { const q = back(lin(t, tm[i], tm[i] + 0.3)) * (1 - prog(t, T.leyenda + 1.1, T.leyenda + 1.4)); s.visible = q > 0.02; s.scale.setScalar(Math.max(q, 0.001)); s.position.set(TBX + 0.35, 3.1 - 0.5 * i + 0.03 * Math.sin(t * 4 + i), 0.0); s.rotation.z = (i - 1) * 0.06; });
    xMarks.slice(0, 3).forEach((m, i) => { const q = popIn(t, tm[i] + 0.35, T.leyenda + 1.3); k.glyphAt(m, V(TBX + 1.05, 3.1 - 0.5 * i, 0.0), 0.0, 0.0, q, 0.15 * Math.sin(t * 5 + i)); });
  } else { legend.forEach(s => { s.visible = false; }); }

  // ---------------- MUELLE ----------------
  const wvx = t < T.ola - 0.1 ? DX + 40 : t < T.barrio - 0.05 ? DX + 5.5 : t < T.barrio + 1.45 ? lerp(DX + 5.5, DX - 10, lin(t, T.barrio - 0.05, T.barrio + 1.4)) : DX + 40;
  const wvy = lerp(-5.4, 0.4, back(lin(t, T.ola - 0.1, T.enorme + 0.5)));
  const bendNow = t < c[9] ? prog(t, T.doblo - 0.05, T.doblo + 0.35) : (t > T.barrio + 0.7 ? 1 : 0);
  RAILPOSTS.forEach(r => { r.g.rotation.z = r.dir * 0.5 * r.bend * bendNow * (r.i % 3 === 0 ? 1.4 : 0.6); r.g.rotation.x = 0.7 * r.bend * bendNow * (r.i % 2 ? 1 : 0.5); r.g.position.y = LEDGE_Y - 0.06 * bendNow; });
  const bMove = t < c[9] ? prog(t, T.roca - 0.15, T.roca + 0.35) : (t > T.barrio + 0.7 ? 1 : 0);
  BOULDER.position.set(DX - 3.0 + 0.9 * bMove, LEDGE_Y + 0.55, -0.95);
  CRATE.visible = t >= c[9] && t < T.barrio + 0.1;
  SPLINT.forEach((m, i) => { const d = m.userData, u = t - (T.barrio + 0.1), on = t >= T.barrio + 0.1 && t < CUT_D2; m.visible = on; if (!on) return; const uu = Math.min(u, 1.1), y = LEDGE_Y + 0.5 + d.vy * uu - 3.2 * uu * uu; m.position.set(DX + 0.5 + d.vx * uu * 0.7 + (i - 3) * 0.12, Math.max(y, LEDGE_Y + 0.05), 0.4 + 0.2 * (i % 3)); m.rotation.z = d.a + uu * 6; });
  BIGWAVE.position.set(wvx, wvy, 2.3);
  if (inD(t)) {
    splash.forEach(m => { m.material.opacity = 0.35 + 0.3 * Math.sin(t * 2.2 + m.userData.ph); m.position.z = 2.2 + 0.12 * Math.sin(t * 1.6 + m.userData.ph); });
    if (t < c[8]) {
      const mp = path(t, [[c[7], DX - 3.0], [c[7] + 0.1, DX - 3.0], [T.doblo + 0.4, DX - 1.3], [T.doblo + 0.45, DX - 1.3]], { stride: 0.5, face3q: 0.5 });
      show(moore, { ...mp, z: 0.6, y: LEDGE_Y, face: mp.face === undefined ? 0.4 : mp.face, look: toCam(mp.x, 1.5), squash: breathe(t, 3), tilt: 0.05 * Math.sin(t * 2), handR: V(mp.x + 0.35, LEDGE_Y + 1.7, 0.7), wR: win(t, T.doblo - 0.1, T.tonelada + 0.8, 0.2), handL: talk(t, mp.x, 0.6, -1, 1).setY(LEDGE_Y + 1.0), wL: 0.5, ...moodAt(t, [[0, 'worried'], [T.roca - 0.1, 'surprised']]) }, t, 3);
      moore.head.getWorldPosition(head.mo);
      puffA(t, T.doblo, DX + 0.2, 1.5, -1, LEDGE_Y); puffB(t, T.roca + 0.1, DX - 2.0, -0.95, 1, LEDGE_Y);
    } else {
      // f9: los tres fareros aseguran la caja y la ola se los lleva; el inspector lo cuenta
      const looming = prog(t, T.ola - 0.1, T.ola + 0.3);
      const men = [[ducatY, DX - 0.5, -0.0, 0.5, 0.5, 5], [marshallY, DX + 0.5, -0.45, 0.0, 0.2, 6], [macarthur, DX + 1.5, 0.0, -0.5, 0.5, 7]];
      men.forEach(([m, x0, z, fc, off, kk], i) => {
        if (wvx - 3.2 < x0 - 0.2 || t >= T.barrio + 1.45) return;
        const cx = DX + 0.5, tgt = V(wvx - 1.0, LEDGE_Y + 3.0, 2.0);
        show(m, { x: x0, z: z + 0.5, y: LEDGE_Y, face: lerp(fc, 0.0, looming), look: looming > 0.2 ? tgt : toCam(x0, 1.5), squash: breathe(t, kk) * settle(t, T.ola, 0.1), lean: lerp(0.2 + 0.05 * Math.sin(t * 6 + i), -0.12, looming),
          handL: looming > 0.3 ? V(x0 - 0.3, LEDGE_Y + 1.6, z + 0.9) : V(i === 0 ? cx - 0.4 : i === 1 ? cx - 0.2 : cx + 0.4, LEDGE_Y + (i === 1 ? 0.78 : 0.5), 0.5), wL: 1,
          handR: looming > 0.3 ? V(x0 + 0.3, LEDGE_Y + 1.6, z + 0.9) : V(i === 0 ? cx - 0.4 : i === 1 ? cx + 0.2 : cx + 0.4, LEDGE_Y + (i === 1 ? 0.78 : 0.7), 0.5), wR: 1, ...moodAt(t, [[0, 'effort'], [T.ola, 'surprised']]) }, t, kk);
        if (i === 0) ducatY.head.getWorldPosition(head.du);
      });
      const mpt = back(lin(t, T.inspector - 0.05, T.inspector + 0.3));
      if (t < T.barrio + 1.45) { show(muirhead, { x: DX - 1.7, z: 1.0, y: LEDGE_Y + hop(t, T.inspector, 0.1), face: 0.55, look: looming > 0.2 ? V(wvx - 1, LEDGE_Y + 3, 2) : toCam(DX - 1.7, 1.55), squash: breathe(t, 8) * settle(t, T.inspector, 0.1) * Math.max(mpt, 0.01), handR: V(DX - 1.25, LEDGE_Y + 1.1 + 0.08 * Math.sin(t * 7), 1.2), wR: mpt, handL: talk(t, DX - 1.7, 1.0, -1, 5), wL: 0.5, ...moodAt(t, [[0, 'neutral'], [T.muirhead, 'sly'], [T.ola, 'surprised']]) }, t, 8); muirhead.head.getWorldPosition(head.mu); }
      puffA(t, T.barrio + 0.0, DX + 1.0, 0.8, -1, LEDGE_Y); puffB(t, T.barrio + 0.25, DX - 0.2, 0.8, -1, LEDGE_Y);
    }
  }
  // ---------------- fantasma (f10 tramo 2) ----------------
  if (t >= CUT_D2 && t < c[11]) {
    const vis = prog(t, T.barco - 0.1, T.barco + 0.5) * (1 - prog(t, c[11] - 0.2, c[11] + 0.3));
    poseShip(ghostShip, t, lerp(AX - 4.5, AX + 5.5, lin(t, T.barco - 0.5, END)), 4.8, { rock: 0.03, bob: 0.1, vis });
  }

  // ---------------- signos ----------------
  const qOnA = (t >= T.desap + 0.3 && t < c[1]) ? popIn(t, T.desap + 0.3, c[1] - 0.05) : 0;
  const qOnN = (t >= T.barrio + 1.5 && t < CUT_D2) ? popIn(t, T.barrio + 1.5, CUT_D2 - 0.05) : 0;
  const qOnF = (t >= c[11]) ? popIn(t, T.nadie2, END + 2) : 0;
  const qOn = Math.max(qOnA, qOnN, qOnF);
  const qAt = t < c[1] ? V(KP.ma, 2.6, KZ) : t < c[11] ? V(DX + 0.3, LEDGE_Y + 2.0, 0.4) : V(AX + 0.5, 4.8, 0.5);
  const qq = t < c[1] ? 0.8 : 1.3;
  qMarks.forEach((m, i) => k.glyphAt(m, qAt, [-0.7, 0.0, 0.7][i] * qq, [0.0, 0.25, 0.0][i] + 0.06 * Math.sin(t * 5 + i), qOn * (t >= c[11] ? 1.5 : 1.0), 0.15 * Math.sin(t * 4 + i)));
  const xOn = [0, 1, 2].map(i => 0);
  [[T.peleas + 0.5, 0], [T.espias + 0.5, 1], [T.fantasma + 0.45, 2]].forEach(([a, i]) => { xOn[i] = (t >= CUT_D2 && t < c[11]) ? popIn(t, a, i === 2 ? c[11] - 0.1 : a + 1.0) * 1.3 : 0; });
  if (!(t >= c[8] && t < c[9])) [0, 1, 2].forEach(i => k.glyphAt(xMarks[i], V(AX - 0.9 + i * 0.9, 3.4, 0.5), 0, 0, xOn[i], 0.1 * Math.sin(t * 6 + i)));
  k.glyphAt(bang, V(AX - 3.55, 4.3, 0.0), 0, 0, (t >= c[4] && t < T.prov - 0.2) ? popIn(t, T.bandera - 0.1, T.prov - 0.25) : 0, 0.1 * Math.sin(t * 7));
  // vida de fondo
  for (const f of fogs) { f.t.offset.x = t * f.speed * 0.05 + f.k * 0.3; f.m.position.x = f.x0 + 0.4 * Math.sin(t * 0.3 + f.k); }
  for (const w of waves) { w.m.position.x = w.x0 + w.amp * Math.sin(t * w.sp + w.ph); w.m.material.opacity = 0.35 + 0.3 * Math.sin(t * 1.4 + w.ph); }
}

// ---------------- cámara ----------------
k.shots([
  // 0-1: los tres fareros desaparecen (contrapicado, general, detalle del faro, el hueco vacio) y "adonde iban a ir"
  { t: 0, pos: [AX - 0.5, 1.0, 10.4], look: [AX - 0.5, 2.4, 0.3] },
  { t: T.desap + 0.4, pos: [AX + 0.3, 3.4, 15], look: [AX + 0.3, 3.4, -2] },
  { t: T.mar - 0.1, pos: [LHX, 6.3, 8.5], look: [LHX, 6.4, -1.9] },
  { t: T.nunca - 0.3, pos: [KP.ma, 2.2, 6.4], look: [KP.ma, 2.3, 0.3] },
  { t: c[1], pos: [AX + 0.9, 0.9, 7.8], look: [LHX, 6.0, -1.9] },
  { t: T.costa - 0.5, pos: [AX - 3.5, 3.2, 15], look: [AX, 2.0, 0] },
  { t: T.costa + 0.55, pos: [AX - 7.0, 0.9, 11], look: [AX - 5.5, 3.2, -1.9] },
  { t: T.km - 0.3, pos: [AX + 0.8, 4.0, 19], look: [AX + 0.8, 4.6, -2], glide: true },
  // 2: el vapor y el faro apagado
  { t: c[2], pos: [AX + 0.5, 3.0, 14.5], look: [AX + 0.5, 3.6, -6] },
  { t: T.vapor - 0.2, pos: [AX + 0.2, 2.6, 13.5], look: [AX + 0.2, 3.2, -6] },
  { t: T.apag - 0.45, pos: [LHX, 6.7, 7.0], look: [LHX, 6.5, -1.9] },
  // 3: puerto (corte)
  { t: c[3], pos: [BX + 0.4, 2.6, 11.5], look: [BX + 0.4, 2.2, 0], cut: true },
  { t: T.demora - 0.15, pos: [BX + 1.3, 2.2, 8.0], look: [BX + 1.3, 2.1, 0.3] },
  { t: T.once - 0.3, pos: [BX + 1.9, 2.8, 8.0], look: [BX + 1.9, 2.7, 0.3] },
  // 4: llega el Hesperus a la isla
  { t: c[4], pos: [AX + 6.2, 2.5, 16], look: [AX + 6.2, 2.3, 2], cut: true },
  { t: T.hesp - 0.2, pos: [AX + 7.5, 2.6, 13.5], look: [AX + 7.5, 2.2, 3.4] },
  { t: T.bandera - 0.25, pos: [AX - 2.9, 3.1, 7.6], look: [AX - 2.9, 3.4, 0] },
  { t: T.prov - 0.2, pos: [AX + 7.0, 2.0, 11], look: [AX + 7.4, 1.8, 3.4] },
  { t: T.nadie - 0.15, pos: [AX + 7.7, 2.4, 9.2], look: [AX + 7.7, 2.4, 3.4] },
  // 5: Moore a la puerta
  { t: c[5], pos: [AX + 1.6, 1.9, 9.0], look: [AX + 1.6, 1.65, 0], cut: true },
  { t: T.raro - 0.7, pos: [AX + 1.3, 1.7, 6.0], look: [AX + 1.3, 1.6, 0] },
  { t: T.puertas + 0.35, pos: [AX - 1.0, 1.9, 9.0], look: [AX - 1.0, 1.65, -0.4], glide: true },
  // interior
  { t: CUT_C1, pos: [CX - 4.4, 1.7, 7.5], look: [CX - 4.4, 1.2, -1], cut: true },
  { t: T.camas + 0.35, pos: [CX - 2.6, 1.7, 7.5], look: [CX - 2.6, 1.25, -1] },
  { t: T.limpia - 0.15, pos: [CX - 0.4, 1.7, 8.0], look: [CX - 0.4, 1.45, -0.3] },
  { t: c[6], pos: [CX + 0.3, 1.75, 6.8], look: [CX + 0.3, 1.4, -1] },
  { t: T.imper + 0.3, pos: [CX + 2.8, 1.85, 6.6], look: [CX + 2.8, 1.5, -1.0], glide: true },
  { t: T.tercero - 0.15, pos: [CX + 2.9, 1.75, 5.3], look: [CX + 2.9, 1.55, -1.5] },
  { t: T.adentro - 0.2, pos: [CX + 2.7, 1.7, 3.9], look: [CX + 2.7, 1.5, -1.0] },
  // 7: muelle oeste
  { t: c[7], pos: [DX - 1.0, 3.7, 12.0], look: [DX - 1.0, 3.1, -0.5], cut: true },
  { t: T.doblo - 0.25, pos: [DX - 0.9, 3.4, 6.8], look: [DX - 0.9, 3.0, 1.0] },
  { t: T.roca - 0.2, pos: [DX - 1.7, 3.5, 7.4], look: [DX - 1.7, 3.0, -0.8] },
  { t: T.tonelada - 0.2, pos: [DX - 1.4, 3.8, 11.0], look: [DX - 1.4, 3.2, -0.5] },
  // 8: el diario
  { t: c[8], pos: [TBX + 0.1, 1.9, 6.0], look: [TBX + 0.1, 1.7, -1], cut: true },
  { t: T.trece - 0.3, pos: [TBX - 0.2, 1.5, 4.0], look: [TBX - 0.2, 1.3, -0.6] },
  { t: T.tormentas - 0.25, pos: [TBX + 0.1, 2.2, 7.8], look: [TBX + 0.1, 2.1, -1] },
  { t: T.leyenda - 0.3, pos: [TBX + 0.2, 2.2, 6.6], look: [TBX + 0.2, 2.1, -1] },
  // 9: la ola
  { t: c[9], pos: [DX - 0.2, 3.8, 15.5], look: [DX - 0.2, 3.5, 0], cut: true },
  { t: T.ola - 0.3, pos: [DX + 0.9, 4.0, 14.5], look: [DX + 0.9, 4.0, 0] },
  { t: T.barrio + 0.6, pos: [DX - 0.6, 3.4, 10.0], look: [DX - 0.6, 3.5, 0.5] },
  // 10: nunca aparece un cuerpo
  { t: T.asegur + 0.4, pos: [DX - 0.4, 3.5, 10.5], look: [DX - 0.4, 3.2, 0] },
  { t: T.cuerpo - 0.25, pos: [DX + 0.2, 3.3, 7.6], look: [DX + 0.2, 3.3, 0.3] },
  // 10b: las otras teorías
  { t: CUT_D2, pos: [AX + 0.2, 3.2, 14.5], look: [AX + 0.2, 3.5, -4], cut: true },
  { t: T.espias - 0.15, pos: [AX + 0.6, 3.1, 12.5], look: [AX + 0.6, 3.4, -4] },
  { t: T.barco - 0.25, pos: [AX - 1.0, 2.2, 14.5], look: [AX - 1.0, 1.9, 0] },
  { t: T.espec - 0.2, pos: [AX + 0.3, 3.4, 14.0], look: [AX + 0.3, 3.6, -3] },
  // 11: nadie lo sabe
  { t: c[11], pos: [AX + 0.5, 3.8, 12.0], look: [AX + 0.5, 4.0, -2] },
  { t: T.nadie2 - 0.2, pos: [AX + 0.6, 4.2, 17.0], look: [AX + 0.6, 4.2, -2], glide: true },
]);
k.follow(() => head.mo);

// ---------------- carteles ----------------
const LOW = [540, 1500];                              // cartel grande abajo (sobre la isla), para que no tape el faro
tag({ text: '3 fareros', big: true, off: BIG, from: -0.5, to: T.fareros + 0.45 });
tag({ text: 'Desaparecen', big: true, off: LOW, from: T.fareros + 0.4, to: T.mar - 0.1 });
tag({ text: 'Isla Flannan · 1900', big: true, off: BIG, from: T.mar - 0.05, to: T.nunca - 0.05 });
tag({ text: 'Sin rastro', big: true, off: BIG, from: T.nunca - 0.05, to: T.donde - 0.1 });
tag({ text: '¿Adónde?', big: true, off: BIG, from: T.donde - 0.1, to: T.costa - 0.55 });
tag({ text: 'A 32 km de la costa', big: true, off: LOW, from: T.costa - 0.1, to: c[2] - 0.05 });
tag({ text: '15 dic', big: true, off: LOW, from: c[2] - 0.05, to: T.noche + 0.3 });
tag({ text: 'Vapor Archtor', at: () => V(steamer.g.position.x, 3.2, -8.5), off: [0, -60], from: T.vapor, to: T.apag - 0.5 });
tag({ text: 'Faro apagado', big: true, off: BIG, from: T.apag - 0.15, to: c[3] - 0.05 });
tag({ text: 'Mal tiempo', big: true, off: BIG, from: T.mal - 0.1, to: T.once - 0.15 });
tag({ text: '11 días', big: true, off: BIG, from: T.once - 0.1, to: c[4] - 0.05 });
tag({ text: '26 dic', big: true, off: BIG, from: T.v26 - 0.1, to: T.hesp + 0.7 });
tag({ text: 'Hesperus', at: () => V(hesperus.g.position.x, 3.5, 3.4), off: [0, -40], from: T.hesp, to: T.bandera - 0.35 });
tag({ text: 'Sin bandera', big: true, off: BIG, from: T.bandera - 0.1, to: T.prov - 0.2 });
tag({ text: 'Sin provisiones', big: true, off: BIG, from: T.prov - 0.05, to: T.nadie - 0.15 });
tag({ text: 'Nadie', big: true, off: BIG, from: T.nadie - 0.05, to: c[5] - 0.05 });
tag({ text: 'Joseph Moore', at: () => V(head.mo.x, head.mo.y + 0.45, head.mo.z), off: [0, -60], from: T.joseph, to: T.baja + 0.5 });
tag({ text: 'Puertas cerradas', big: true, off: BIG, from: T.puertas - 0.1, to: CUT_C1 + 0.05 });
tag({ text: 'Lo más raro', big: true, off: LOW, from: T.raro - 1.0, to: T.puertas - 0.2 });
tag({ text: 'Camas deshechas', big: true, off: BIG, from: T.camas, to: T.lampara - 0.2 });
tag({ text: 'Lámpara lista', big: true, off: BIG, from: T.lampara - 0.1, to: c[6] - 0.05 });
tag({ text: 'Faltan 2', big: true, off: BIG, from: T.faltan, to: T.tercero - 0.2 });
tag({ text: 'Quedó 1 adentro', big: true, off: BIG, from: T.tercero - 0.05, to: c[7] - 0.05 });
tag({ text: 'Muelle oeste', big: true, off: BIG, from: c[7] + 0.05, to: T.doblo - 0.2 });
tag({ text: 'Barandas torcidas', big: true, off: BIG, from: T.doblo - 0.1, to: T.roca - 0.1 });
tag({ text: 'Roca de +1 tonelada', big: true, off: BIG, from: T.roca, to: c[8] - 0.05 });
tag({ text: 'Diario: 13 dic', big: true, off: BIG, from: T.diario, to: T.tormentas - 0.15 });
tag({ text: 'Inspector Muirhead', at: () => V(head.mu.x, head.mu.y + 0.45, head.mu.z), off: [0, -60], from: T.inspector, to: T.ola - 0.2 });
tag({ text: 'Ola gigante', big: true, off: BIG, from: T.ola - 0.05, to: T.barrio + 0.9 });
tag({ text: 'Ni un cuerpo', big: true, off: BIG, from: T.barrio + 1.0, to: T.peleas - 0.35 });
tag({ text: '¿Una pelea?', big: true, off: BIG, from: T.peleas - 0.1, to: T.espias - 0.1 });
tag({ text: '¿Espías?', big: true, off: BIG, from: T.espias - 0.05, to: T.barco - 0.1 });
tag({ text: '¿Barco fantasma?', big: true, off: BIG, from: T.barco - 0.05, to: T.espec - 0.1 });
tag({ text: 'Especulación', big: true, off: BIG, from: T.espec - 0.05, to: c[11] - 0.05 });
tag({ text: 'Más de 100 años', big: true, off: BIG, from: T.cien - 0.1, to: T.nadie2 - 0.1 });
tag({ text: 'Nadie lo sabe', big: true, off: BIG, from: T.nadie2, to: END + 1 });

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
sfx(T.desap - 0.1, 'riser_to', 0.9); sfx(T.desap - 0.1, 'boom', 0.5); sfx(T.desap + 0.05, 'puff', 0.6);
sfx(T.apag - 0.1, 'thud', 0.6);
sfx(c[3] + 0.1, 'riser_to', 0.7); sfx(T.once, 'thud', 0.5);
sfx(T.hesp, 'whoosh', 0.5);
sfx(T.bandera, 'tap', 0.5);
sfx(CUT_C1 - 0.3, 'tap', 0.6);
sfx(T.limpia, 'pop', 0.5); sfx(T.limpia + 0.4, 'pop', 0.4);
sfx(T.faltan, 'riser_to', 0.8); sfx(T.faltan, 'boom', 0.4); sfx(T.tercero - 0.1, 'boom', 0.5);
sfx(T.pero, 'riser_to', 0.8); sfx(T.pero, 'boom', 0.5);
sfx(T.doblo, 'clang', 0.7); sfx(T.doblo + 0.25, 'clang', 0.5); sfx(T.roca, 'thud', 0.7);
sfx(T.leyenda, 'boom', 0.5);
sfx(T.ola - 0.1, 'riser_to', 1); sfx(T.barrio - 0.05, 'splash', 0.9); sfx(T.barrio, 'boom', 0.6);
sfx(T.barco, 'hiss', 0.4);
sfx(c[11], 'riser_to', 0.7); sfx(T.nadie2, 'boom', 0.5);

k.run(frame);
