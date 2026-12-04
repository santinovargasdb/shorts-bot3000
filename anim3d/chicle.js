// Episodio: ¿qué pasa si alguien se traga un chicle? El mito de los siete años (canal En 60 Segundos).
// Decorados uno al lado del otro en x: AULA del colegio (0), ESTÓMAGO en corte (40: esófago, pileta de ácido,
// salida al intestino), INTESTINO como cinta transportadora (80: granos de choclo, contador de horas, puerta
// de salida) y CONSULTORIO del médico (120: negatoscopio, escritorio, afiche "7 AÑOS" y el sello MITO).
// Todo en corte simpático, nada asqueroso: el chicle es un personajito rosado con cara.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('chicle');
const { scene, at, END, sfx, tag, BIG } = k;
// El guion tiene 2 frases de arranque (gancho + sube la apuesta); c reindexa para que c[1] siga siendo "El chicle baja al estómago".
const c = [k.c[0], ...k.c.slice(2)];
const BX = 40, IX = 80, DX = 120;
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const v3 = () => new THREE.Vector3();
const GUM = 0xff6fae, GUM_PALE = 0xf9a9cf;

// ---------- tiempos ----------
const trT = at('traga'), pegT = at('pegado'), sieteT = at('siete'), peroT = at('pero', 4), menT = at('mentira'), A1 = at('dicen'), pasaT = at('pasa'), raroT = at('raro', 4), yT = at('y', c[5]);
const bajaT = at('baja', c[1]), estT = at('estomago', c[1]), piletaT = at('pileta', c[1]), acidoT = at('acido', c[1]), jugosT = at('jugos', c[1]);
const azuT = at('azucar', c[2]), saborT = at('sabor', c[2]), disT = at('disuelven', c[2]), gomaT = at('goma', c[2]), cuerpoT = at('cuerpo', c[2]), digT = at('digerirla', c[2]);
const igualT = c[3], pegadaT = at('pegada', c[3]), apT = at('aprieta', c[3]), empT = at('empuja', c[3]), intT = at('intestinos', c[3]);
const cintaT = at('cinta', c[4]), digiereT = at('digiere', c[4]), granosT = at('granos', c[4]), chocloT = at('choclo', c[4]);
const cuarT = at('cuarenta', c[5]), horasT = at('horas', c[5]), saleT = at('sale', c[5]), enteraT = at('entera', c[5]), caminoT = at('camino', c[5]);
const riesgoT = at('riesgo', c[6]), muchT = at('muchisimos', c[6]), seguT = at('seguidos', c[6]), casosT = at('casos', c[6]), rarosT = at('raros', c[6]), chicosT = at('chicos', c[6]), bolaT = at('bola', c[6]), sacarT = at('sacar', c[6]);
const siete2T = at('siete', c[7]), niT = at('ni', c[7] + 0.5), diasT = at('dias', c[7]);
const POP = trT - 0.18;                     // revienta el globo
const LAND = estT + 0.45;                   // el chicle cae al ácido
const STAMP = diasT - 0.05;                 // el sello golpea el afiche

// ---------- piezas ----------
function ell(parent, color, a, b, cc, x, y, z, w = 0.016) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), color.isMaterial ? color : flat(color));
  m.scale.set(a, b, cc); m.position.set(x, y, z); m.castShadow = true;
  if (w) { const h = new THREE.Mesh(m.geometry, HULL); h.scale.set((a + w) / a, (b + w) / b, (cc + w) / cc); m.add(h); }
  parent.add(m); return m;
}
const Yax = new THREE.Vector3(0, 1, 0);
function rod(parent, a, b, r, color, w = 0.016, r2 = r) {
  const d = v3().subVectors(b, a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, len, 16), color.isMaterial ? color : flat(color));
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.castShadow = true; m.receiveShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r2 + w, r + w, len + w, 16), HULL));
  parent.add(m); return m;
}
function cylX(parent, color, r, len, x, y, z, w = 0.014) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 28), color.isMaterial ? color : flat(color));
  m.rotation.z = PI / 2; m.position.set(x, y, z); m.castShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r + w, r + w, len + w, 28), HULL));
  parent.add(m); return m;
}
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Textura de "carne" de dibujo: pliegues ondulados y brillitos. */
const fleshTex = (base, line, rx, ry, seed = 1, n = 5) => canvasTex(256, 256, (g, W, H) => {
  g.fillStyle = base; g.fillRect(0, 0, W, H); g.strokeStyle = line; g.lineWidth = 8; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { g.beginPath(); for (let x = 0; x <= W; x += 8) { const y = (i + 0.5) * H / n + 10 * Math.sin(x / W * PI * 4 + i * 1.3); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  const r = rng(seed); g.fillStyle = 'rgba(255,255,255,0.22)'; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(r() * W, r() * H, 6 + r() * 9, 4 + r() * 5, 0, 0, 7); g.fill(); }
}, rx, ry);
/** Medio tubo (la mitad de atrás), visto en corte. alongX = acostado a lo largo de x. */
function halfTube(parent, r, len, map, x, y, z, { alongX = false, sz = 1, r2 = r } = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, len, 44, 1, true, PI / 2, PI), new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide }));
  if (alongX) m.rotation.z = PI / 2; m.scale.z = sz; m.position.set(x, y, z); m.receiveShadow = true;
  const h = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.04, r2 + 0.04, len + 0.05, 44, 1, true, PI / 2, PI), HULL); m.add(h);
  parent.add(m); return m;
}
/** Arco de pliegue (medio aro atrás) para los tubos. */
function backArc(parent, r, tube, color, x, y, z, sz = 1, alongX = true) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 36, PI), flat(color)); outlined(m, 0.012);
  if (alongX) m.rotation.set(0, PI / 2, -PI / 2); else m.rotation.set(0, 0, 0);
  m.position.set(x, y, z); m.scale.set(1, 1, 1); const g = new THREE.Group(); g.add(m); g.scale.z = sz; parent.add(g); g.position.set(0, 0, 0); return m;
}

// =====================================================================================
// EL CHICLE (personaje): bollo rosado con marcas de dientes, bracitos y cara
// =====================================================================================
function makeGum({ s = 1, color = GUM } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const mat = flat(color);
  const A = 0.32, B = 0.26, C = 0.24, CY = 0.26;
  const sz = (x, y) => C * Math.sqrt(Math.max(1 - (x / A) ** 2 - ((y - CY) / B) ** 2, 0.02));
  ell(body, mat, A, B, C, 0, CY, 0, 0.022);
  const dentM = flat(0xe0559a);
  for (const [x, y] of [[-0.21, 0.4], [0.2, 0.41], [-0.25, 0.17], [0.24, 0.15], [0.0, 0.48]]) ell(body, dentM, 0.035, 0.022, 0.02, x, y, sz(x, y) - 0.004, 0);
  ell(body, new THREE.MeshBasicMaterial({ color: 0xffe3f0 }), 0.05, 0.028, 0.01, -0.14, 0.42, sz(-0.14, 0.42), 0);
  const arms = [-1, 1].map(sd => {
    const g = new THREE.Group(); g.position.set(sd * 0.29, 0.22, 0.02); body.add(g);
    rod(g, V(0, 0, 0), V(sd * 0.17, 0, 0), 0.028, mat, 0.014);
    ell(g, mat, 0.05, 0.05, 0.05, sd * 0.19, 0, 0, 0.014);
    return g;
  });
  const faceG = new THREE.Group(); body.add(faceG);
  const eyes = [-1, 1].map(sd => {
    const ex = sd * 0.085, ey = 0.31;
    const g = new THREE.Group(); g.position.set(ex, ey, sz(ex, ey) + 0.006); faceG.add(g);
    const round = new THREE.Group(); g.add(round); disc(round, 0.058, INK, 0, 0, 0); disc(round, 0.046, 0xffffff, 0, 0, 0.001, 0.049);
    const pupil = disc(round, 0.024, INK, 0, 0, 0.002, 0.027);
    const shine = disc(round, 0.008, 0xffffff, 0, 0, 0.003); pupil.add(shine); shine.position.set(0.35, 0.4, 0.001); shine.scale.set(0.35, 0.32, 1);
    const dash = disc(g, 0.05, INK, 0, 0, 0, 0.014);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 16, PI), INK); arc.position.y = -0.012; g.add(arc);
    return { g, round, pupil, dash, arc };
  });
  const brows = [-1, 1].map(sd => { const b = disc(faceG, 0.05, INK, sd * 0.085, 0.385, sz(sd * 0.085, 0.385) + 0.006, 0.012); return b; });
  const mouth = new THREE.Group(); mouth.position.set(0, 0.2, sz(0, 0.2) + 0.006); faceG.add(mouth);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 16, PI), INK); smile.rotation.z = PI; smile.position.y = 0.025; mouth.add(smile);
  const frown = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 16, PI), INK); frown.position.y = -0.02; mouth.add(frown);
  const oh = new THREE.Group(); mouth.add(oh); disc(oh, 0.032, INK, 0, 0, 0, 0.04); disc(oh, 0.022, 0x4f1626, 0, -0.003, 0.001, 0.029);
  const flatM = disc(mouth, 0.04, INK, 0, 0, 0, 0.011);
  const open = new THREE.Group(); mouth.add(open); open.position.y = 0.015;
  open.add(new THREE.Mesh(new THREE.CircleGeometry(0.052, 18, PI, PI), INK)); { const cv = new THREE.Mesh(new THREE.CircleGeometry(0.041, 18, PI, PI), basic(0x4f1626)); cv.position.set(0, -0.004, 0.001); open.add(cv); disc(open, 0.017, 0xe8665c, 0, -0.03, 0.002, 0.012); }
  [-1, 1].forEach(sd => disc(faceG, 0.028, new THREE.MeshBasicMaterial({ color: 0xff3d7f, transparent: true, opacity: 0.45 }), sd * 0.16, 0.235, sz(sd * 0.16, 0.235) + 0.004, 0.018));
  const G = {
    root, body, mat, s,
    top: (out = v3()) => out.set(0, 0.55, 0).applyMatrix4(root.matrixWorld),
    center: (out = v3()) => out.set(0, CY, 0.1).applyMatrix4(root.matrixWorld),
    /** up = cuánto levanta cada bracito (radianes; -0.5 = colgando). */
    pose({ t = 0, x = 0, y = 0, z = 0, ry = 0, rz = 0, sc = 1, squash = 1, stretch = 1, mood = 'neutral', look = null, upL = -0.5, upR = -0.5, kk = 0, pale = 0 }) {
      root.visible = sc > 0.01;
      root.position.set(x, y, z); root.rotation.set(0, ry, rz); root.scale.setScalar(Math.max(sc, 0.001) * s);
      const sq = Math.max(0.35, squash); body.scale.set(stretch / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      arms[0].rotation.z = -upL; arms[1].rotation.z = upR;
      if (pale) mat.color.set(GUM).lerp(new THREE.Color(GUM_PALE), clamp01(pale));
      const es = mood === 'surprised' ? 1.22 : mood === 'worried' ? 1.06 : 1, bl = blinkAt(t, kk);
      eyes.forEach((e, i) => {
        e.round.visible = mood !== 'happy' && mood !== 'effort'; e.dash.visible = mood === 'effort'; e.arc.visible = mood === 'happy';
        e.g.scale.set(es, es * (e.round.visible ? Math.max(1 - 0.92 * bl, 0.08) : 1), 1);
        e.dash.rotation.z = mood === 'effort' ? (i ? -0.35 : 0.35) : 0;
        if (look) { const d = v3(); e.g.getWorldPosition(d); d.subVectors(look, d).normalize(); e.pupil.position.set(clamp01(Math.abs(d.x)) * Math.sign(d.x) * 0.014, d.y * 0.014, 0.002); }
        else e.pupil.position.set(0, 0, 0.002);
      });
      brows.forEach((b, i) => { b.visible = mood === 'worried' || mood === 'surprised' || mood === 'effort'; const sd = i ? 1 : -1; b.rotation.z = mood === 'worried' ? sd * -0.4 : mood === 'effort' ? sd * 0.35 : 0; b.position.y = mood === 'surprised' ? 0.4 : 0.385; });
      smile.visible = mood === 'neutral' || mood === 'sly'; frown.visible = mood === 'worried'; oh.visible = mood === 'surprised'; flatM.visible = mood === 'effort'; open.visible = mood === 'happy';
      root.updateMatrixWorld(true);
    },
  };
  return G;
}
/** Grano de choclo con carita. */
function makeKernel(seed) {
  const g = new THREE.Group(); scene.add(g);
  ell(g, 0xffcf3a, 0.13, 0.15, 0.11, 0, 0.15, 0, 0.016);
  ell(g, 0xf0a020, 0.08, 0.04, 0.07, 0, 0.02, 0, 0.012);
  ell(g, new THREE.MeshBasicMaterial({ color: 0xfff2b0 }), 0.03, 0.045, 0.01, -0.06, 0.21, 0.085, 0);
  for (const sd of [-1, 1]) { disc(g, 0.026, INK, sd * 0.042, 0.18, 0.108); disc(g, 0.02, 0xffffff, sd * 0.042, 0.18, 0.109); const p = disc(g, 0.011, INK, sd * 0.042 + 0.004, 0.176, 0.11); }
  const sm = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.008, 6, 14, PI), INK); sm.rotation.z = PI; sm.position.set(0, 0.125, 0.104); g.add(sm);
  g.userData.ph = seed; return g;
}
/** Anillo amarillo que late alrededor de algo (para señalar). */
function halo(r = 0.6) {
  const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.9, r, 40), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  m.renderOrder = 5; m.visible = false; scene.add(m); return m;
}
function haloAt(m, p, t, k0) { m.visible = k0 > 0.01; if (!m.visible) return; m.position.copy(p); m.position.z += 0.2; const u = (t * 1.4) % 1; m.scale.setScalar(Math.max(k0, 0.001) * (0.8 + 0.5 * u)); m.material.opacity = 0.9 * (1 - u) * Math.min(k0, 1); }

// =====================================================================================
// AULA (x = 0)
// =====================================================================================
surface(scene, tex.planks({ base: '#c98f55', line: '#9a6638' }, 8, 6), 30, 20, 0, 0.001, 0, true);
surface(scene, tex.stripes({ a: '#bfe0c8', b: '#acd4b8', dot: '#acd4b8', n: 12 }, 8, 1), 30, 9, 0, 4.5, -2.3);
k.plane(scene, 0x5f9a78, 30, 0.95, 0, 0.475, -2.28); k.plane(scene, INK, 30, 0.05, 0, 0.95, -2.27);
// pizarrón con dibujos de tiza
picture(scene, 3.0, 1.35, 0, 2.35, -2.26, (g, W, H) => {
  g.fillStyle = '#7a4b2a'; g.fillRect(0, 0, W, H); g.fillStyle = '#2f5e46'; g.fillRect(16, 16, W - 32, H - 32);
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.fillStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 5; g.lineCap = 'round';
  g.font = '800 44px Montserrat'; g.textAlign = 'left'; g.fillText('2 + 2 = 4', 40, 80); g.fillText('ABC', 40, 150);
  g.beginPath(); g.arc(W * 0.72, H * 0.5, 60, 0, 7); g.stroke(); g.beginPath(); g.moveTo(W * 0.72 - 25, H * 0.45); g.lineTo(W * 0.72 - 20, H * 0.45); g.moveTo(W * 0.72 + 20, H * 0.45); g.lineTo(W * 0.72 + 25, H * 0.45); g.stroke();
  g.beginPath(); g.arc(W * 0.72, H * 0.52, 30, 0.2, PI - 0.2); g.stroke();
  g.fillRect(W * 0.4, H - 40, 60, 10); g.fillStyle = '#ffd23a'; g.fillRect(W * 0.48, H - 42, 40, 12);
}, 512);
windowPic(scene, 1.5, 1.6, -3.0, 2.2, -2.26, { curtain: '#e0a030' });
windowPic(scene, 1.5, 1.6, 3.0, 2.2, -2.26, { curtain: '#e0a030' });
// reloj de pared
const sClock = new THREE.Group(); sClock.position.set(1.9, 3.35, -2.24); scene.add(sClock);
disc(sClock, 0.26, INK, 0, 0, 0); disc(sClock, 0.22, 0xffffff, 0, 0, 0.002);
const sHand = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.18), INK); sHand.geometry.translate(0, 0.08, 0); sHand.position.z = 0.005; sClock.add(sHand);
// pupitres atrás
for (const x of [-2.2, -0.7, 0.8, 2.3]) {
  block(scene, 0xd9a466, x - 0.5, x + 0.5, 0.7, 0.78, -1.0, -1.5, 0.016);
  for (const dx of [-0.44, 0.44]) block(scene, 0x5d6772, x + dx - 0.03, x + dx + 0.03, 0, 0.7, -1.05, -1.11, 0.01);
  block(scene, [0xc8443a, 0x3b82c4, 0xf2c230, 0x3f8f6b][Math.abs(Math.round(x)) % 4], x - 0.2, x + 0.08, 0.78, 0.84, -1.15, -1.4, 0.01);
}
// estante con libros
block(scene, 0x9a6638, 3.6, 4.8, 0, 1.6, -1.9, -2.25, 0.018);
{ const r = rng(4); for (let j = 0; j < 2; j++) { let x = 3.68; while (x < 4.7) { const w = 0.06 + r() * 0.06; block(scene, [0xc8443a, 0x3b82c4, 0xf2c230, 0x3f8f6b, 0x8a6bbf][Math.floor(r() * 5)], x, x + w, 0.2 + j * 0.7, 0.2 + j * 0.7 + 0.35 + r() * 0.15, -1.92, -2.15, 0.008); x += w + 0.015; } } }
const kid = makeToon({ shirt: 0xe0533a, hair: 0x3a2a1a, detail: ['stripes'] }); scene.add(kid.root);
const fA = makeToon({ shirt: 0x3b82c4, hair: 0xc98a3a, detail: ['collar'], trim: 0xf4f1e8 }); scene.add(fA.root);
const fB = makeToon({ shirt: 0xf2c230, hair: 0x2b2118, detail: ['buttons', 'belt'] }); scene.add(fB.root);
// el globo de chicle (va pegado a la cabeza del chico)
const bubMat = flat(GUM);
const bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), bubMat); outlined(bubble, 0.06); bubble.position.set(0, -0.12, 0.34); kid.head.add(bubble);
const bubShine = new THREE.Mesh(new THREE.CircleGeometry(0.25, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })); bubShine.position.set(-0.4, 0.35, 0.95); bubble.add(bubShine);
const bits = Array.from({ length: 6 }, () => ell(scene, GUM, 0.035, 0.025, 0.02, 0, 0, 0, 0.01));
const gulp = ell(scene, GUM, 0.05, 0.05, 0.03, 0, 0, 0, 0.012);
const sweat = [0, 1, 2].map(() => { const m = ell(scene, 0x7cc4f0, 0.03, 0.045, 0.03, 0, 0, 0, 0.01); m.visible = false; return m; });
k.walker({ toon: { shirt: 0x8a6bbf, hair: 0x6b4a2a, detail: ['collar'] }, cx: 0, z: -1.85, speed: 0.55, off: 3, dir: 1, span: 9 });

// =====================================================================================
// ESTÓMAGO EN CORTE (x = 40)
// =====================================================================================
const bodyBg = picture(scene, 32, 16, BX, 4, -3.4, (g, W, H) => {
  g.fillStyle = '#f7c6c0'; g.fillRect(0, 0, W, H); const r = rng(9);
  for (let i = 0; i < 70; i++) { g.fillStyle = ['#f2b3ae', '#fbd5cf', '#eea7a6'][i % 3]; g.beginPath(); g.ellipse(r() * W, r() * H, 20 + r() * 40, 14 + r() * 26, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = '#e48e95'; g.lineWidth = 8; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { g.beginPath(); let x = r() * W, y = r() * H; g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (r() - 0.5) * 120; y += (r() - 0.3) * 80; g.lineTo(x, y); } g.stroke(); }
}, 1024);
surface(scene, fleshTex('#e9878f', '#d46b78', 6, 4, 3), 34, 20, BX, 0.001, 0, true);
const STOM = fleshTex('#f07f96', '#c95775', 3, 2, 5, 6);
const stomWall = halfTube(scene, 2.0, 1.9, STOM, BX, 0.95, 0, { sz: 0.55, r2: 2.1 });
const stomFloor = disc(scene, 1.0, flat(0xe06a86), BX, 0.012, 0); stomFloor.rotation.x = -PI / 2; stomFloor.scale.set(2.05, 1.15, 1);
// pliegues en la pared del estómago
for (const y of [0.5, 1.05, 1.55]) { const m = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.035, 6, 40, PI), flat(0xd25a7a)); m.rotation.set(PI / 2, 0, PI); m.scale.set(2.02, 0.56 * 2.02 / 1.0 / 2.02 * 1.0, 1); m.scale.set(2.02, 1.12, 1); m.position.set(BX, y, 0); scene.add(m); }
const rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 8, 48, PI), flat(0xf59ab0)); outlined(rim, 0.012); rim.rotation.set(PI / 2, 0, PI); rim.scale.set(2.1, 1.16, 1); rim.position.set(BX, 1.9, 0); scene.add(rim);
// ácido: volumen translúcido y superficie
const acidVol = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.9, 48), new THREE.MeshBasicMaterial({ color: 0x9fe05a, transparent: true, opacity: 0.38, depthWrite: false }));
acidVol.scale.z = 0.53; acidVol.position.set(BX, 0.45, 0); acidVol.renderOrder = 3; scene.add(acidVol);
const acidTop = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0xc6f07a, transparent: true, opacity: 0.55, depthWrite: false }));
acidTop.rotation.x = -PI / 2; acidTop.scale.set(1.95, 1.03, 1); acidTop.position.set(BX, 0.905, 0); acidTop.renderOrder = 4; scene.add(acidTop);
const acidBub = Array.from({ length: 18 }, (_, i) => { const m = ell(scene, new THREE.MeshBasicMaterial({ color: 0xe6ffb8 }), 1, 1, 1, 0, 0, 0, 0.012); m.userData = { x: -1.6 + ((i * 0.618) % 1) * 3.2, z: -0.7 + ((i * 0.37) % 1) * 1.3, sp: 0.35 + (i % 4) * 0.1, r: 0.025 + (i % 3) * 0.015 }; return m; });
const ripples = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.renderOrder = 5; scene.add(m); return m; });
const splash = Array.from({ length: 8 }, () => ell(scene, new THREE.MeshBasicMaterial({ color: 0xd8ff9a }), 0.05, 0.07, 0.05, 0, 0, 0, 0.012));
// esófago (arriba a la izquierda) y la salida al intestino (abajo a la derecha)
const ESO = BX - 1.15;
halfTube(scene, 0.5, 4.8, fleshTex('#f59ab0', '#d46b88', 2, 3, 6, 4), ESO, 4.15, -0.05, { sz: 0.8 });
for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 6, 24, PI), flat(0xd25a7a)); m.rotation.set(PI / 2, 0, PI); m.scale.set(1, 0.8, 1); m.position.set(ESO, 2.2 + i * 0.7, -0.05); scene.add(m); }
const PYL = 0.5;
halfTube(scene, 0.46, 4.2, fleshTex('#f59ab0', '#d46b88', 3, 2, 8, 4), BX + 3.75, PYL, 0, { alongX: true, sz: 0.9 });
for (let i = 0; i < 5; i++) backArc(scene, 0.46, 0.03, 0xd25a7a, BX + 2.0 + i * 0.8, PYL, 0, 0.9);
// cosas que se desprenden del chicle: azúcar (cubitos) y sabor (gotitas rojas)
const sugar = Array.from({ length: 7 }, () => block(scene, 0xffffff, -0.035, 0.035, -0.035, 0.035, 0.035, -0.035, 0.01));
const flavor = Array.from({ length: 7 }, () => ell(scene, 0xe0303a, 0.035, 0.045, 0.035, 0, 0, 0, 0.01));
const arrowsS = Array.from({ length: 6 }, () => { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 4), flat(0xffd23a)), 0.016); scene.add(m); return m; });
const gum = makeGum({ s: 1 });
const stomSign = k.sign('ESTÓMAGO', 1.3, 0.3, { bg: '#ffd23a' }); stomSign.position.set(BX + 1.55, 2.2, -1.4); scene.add(stomSign);
rod(scene, V(BX + 1.05, 2.35, -1.42), V(BX + 1.05, 3.6, -1.42), 0.012, 0x23262d, 0); rod(scene, V(BX + 2.05, 2.35, -1.42), V(BX + 2.05, 3.6, -1.42), 0.012, 0x23262d, 0);

// =====================================================================================
// INTESTINO = CINTA TRANSPORTADORA (x = 80)
// =====================================================================================
picture(scene, 32, 16, IX + 2, 4, -3.4, (g, W, H) => {
  g.fillStyle = '#f3b9b4'; g.fillRect(0, 0, W, H); const r = rng(21);
  for (let i = 0; i < 70; i++) { g.fillStyle = ['#efaaa7', '#f8cbc5', '#e99c9e'][i % 3]; g.beginPath(); g.ellipse(r() * W, r() * H, 20 + r() * 40, 14 + r() * 26, r() * 3, 0, 7); g.fill(); }
}, 1024);
surface(scene, fleshTex('#e9878f', '#d46b78', 8, 3, 13), 34, 20, IX + 2, 0.001, 0, true);
const INT = fleshTex('#f5a0a8', '#d9707f', 8, 2, 17, 4);
halfTube(scene, 2.1, 17, INT, IX + 2, 1.1, 0, { alongX: true, sz: 0.62 });
for (let i = 0; i < 11; i++) backArc(scene, 2.1, 0.06, 0xd9707f, IX - 6 + i * 1.6, 1.1, 0, 0.62);
// vellosidades: deditos que se mecen en el fondo
const villi = [];
{ const r = rng(31); for (let i = 0; i < 34; i++) { const g = new THREE.Group(); g.position.set(IX - 5.5 + i * 0.46 + r() * 0.2, 0, -1.05 - r() * 0.15); scene.add(g); ell(g, [0xf07f96, 0xe86f8a, 0xf590a5][i % 3], 0.07, 0.28 + r() * 0.12, 0.06, 0, 0.25, 0, 0.014); g.userData.ph = r() * 6; villi.push(g); } }
// la cinta
const BELT_Y = 0.46, BELT0 = IX - 6, BELT1 = IX + 6.4;
block(scene, 0x4a505c, BELT0, BELT1, 0.12, BELT_Y - 0.02, 0.45, -0.45, 0.02);
const beltTex = canvasTex(128, 128, (g, W, H) => { g.fillStyle = '#2b2f3a'; g.fillRect(0, 0, W, H); g.fillStyle = '#3d4350'; for (let i = 0; i < 4; i++) g.fillRect(i * 32 + 4, 0, 14, H); }, 40, 3);
const beltTop = k.plane(scene, new THREE.MeshLambertMaterial({ map: beltTex }), BELT1 - BELT0, 0.9, (BELT0 + BELT1) / 2, BELT_Y - 0.01, 0, true); beltTop.receiveShadow = true;
k.plane(scene, 0xffd23a, BELT1 - BELT0, 0.05, (BELT0 + BELT1) / 2, 0.2, 0.453); k.plane(scene, 0xffd23a, BELT1 - BELT0, 0.05, (BELT0 + BELT1) / 2, 0.36, 0.453);
const rollers = [];
for (let x = BELT0 + 0.3; x < BELT1; x += 0.55) { const w = k.wheel(scene, x, 0.28, 0.46, 0.065); rollers.push(w); }
for (let x = BELT0 + 0.4; x < BELT1; x += 2.2) block(scene, 0x3a3f4a, x - 0.05, x + 0.05, 0, 0.12, 0.4, -0.4, 0.012);
// contador de horas
const hourCv = document.createElement('canvas'); hourCv.width = 320; hourCv.height = 220; const hourTex = new THREE.CanvasTexture(hourCv); hourTex.colorSpace = THREE.SRGBColorSpace;
let lastHour = -1;
function drawHour(n) { if (n === lastHour) return; lastHour = n; const g = hourCv.getContext('2d'); g.fillStyle = '#1e1428'; g.fillRect(0, 0, 320, 220); g.fillStyle = '#ffffff'; g.fillRect(14, 14, 292, 192); g.fillStyle = '#3b82c4'; g.fillRect(14, 14, 292, 56);
  g.fillStyle = '#ffffff'; g.font = '800 38px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HORAS', 160, 44); g.fillStyle = '#1e1428'; g.font = '800 112px Montserrat'; g.fillText(String(n), 160, 140); hourTex.needsUpdate = true; }
drawHour(0);
const HB = V(IX + 3.2, 2.0, -0.85);
const hourBoard = new THREE.Group(); hourBoard.position.copy(HB); scene.add(hourBoard);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.62), new THREE.MeshBasicMaterial({ map: hourTex })); hourBoard.add(m); rod(hourBoard, V(-0.3, -0.31, -0.02), V(-0.3, -2.0, -0.02), 0.025, 0x5d6772); rod(hourBoard, V(0.3, -0.31, -0.02), V(0.3, -2.0, -0.02), 0.025, 0x5d6772); }
// puerta de salida al final de la cinta
const DOORX = IX + 6.1;
for (const z of [0.5, -0.5]) block(scene, 0x5d6772, DOORX - 0.06, DOORX + 0.06, BELT_Y - 0.02, 1.45, z + 0.06, z - 0.06, 0.014);
block(scene, 0x5d6772, DOORX - 0.08, DOORX + 0.08, 1.45, 1.57, 0.58, -0.58, 0.014);
const exitSign = k.sign('SALIDA', 0.72, 0.22, { bg: '#3f9f5a', fg: '#ffffff' }); exitSign.position.set(DOORX, 1.78, 0.05); scene.add(exitSign);
const flap = new THREE.Group(); flap.position.set(DOORX, 1.43, 0); scene.add(flap);
{ const f = block(flap, 0xffb347, -0.03, 0.03, -0.93, 0, 0.42, -0.42, 0.014); for (let i = 0; i < 4; i++) block(flap, 0xe08a20, -0.035, 0.035, -0.85 + i * 0.22, -0.8 + i * 0.22, 0.42, -0.42, 0.006); }
const beltGum = makeGum({ s: 0.95 });
const kernels = [-1.15, 0.8, 1.75, -2.2].map((o, i) => ({ g: makeKernel(i), off: o, z: [0.12, -0.18, 0.15, -0.1][i] }));
const seeds = [-0.55, 1.3, 2.4, -1.7, 0.35].map((o, i) => ({ g: ell(scene, [0x6b4a2a, 0x8a5a33][i % 2], 0.055, 0.035, 0.04, 0, 0, 0, 0.012), off: o, z: [-0.25, 0.25, -0.2, 0.28, 0.3][i] }));
const intSign = k.sign('INTESTINO', 1.4, 0.3, { bg: '#ffd23a' }); intSign.position.set(IX - 1.0, 2.55, -1.15); scene.add(intSign);
const BELT_V = (DOORX + 0.1 - (IX - 3.3)) / (saleT + 0.15 - c[4]);   // la cinta lleva al chicle hasta la puerta justo en "sale"
const beltX = (t, off = 0) => IX - 3.3 + off + BELT_V * (t - c[4]);

// =====================================================================================
// CONSULTORIO (x = 120)
// =====================================================================================
surface(scene, tex.tiles({ base: '#e7edf0', line: '#b9c6cf', n: 4 }, 12, 8), 30, 20, DX, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#cdeee6', line: '#a8d6ca', n: 5, seed: 3 }, 12, 4), 30, 9, DX, 4.5, -1.6);
k.plane(scene, 0x5fae9a, 30, 0.6, DX, 0.3, -1.58); k.plane(scene, INK, 30, 0.05, DX, 0.6, -1.575);
windowPic(scene, 1.3, 1.4, DX - 2.6, 2.1, -1.57, { curtain: '#3b82c4' });
// cartel de la vista
picture(scene, 0.55, 0.8, DX - 1.75, 2.2, -1.57, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428'; g.textAlign = 'center'; const rows = [['E', 70], ['F P', 48], ['T O Z', 34], ['L P E D', 24], ['P E C F D', 17]]; rows.forEach(([s, f], i) => { g.font = `800 ${f}px Montserrat`; g.fillText(s, W / 2, 70 + i * 62); }); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); });
// negatoscopio con la radiografía
const LB = V(DX + 0.95, 2.2, -1.56);
block(scene, 0xdfe3ea, LB.x - 0.62, LB.x + 0.62, LB.y - 0.48, LB.y + 0.48, -1.5, -1.6, 0.016);
const xOff = picture(scene, 1.1, 0.84, LB.x, LB.y, -1.495, (g, W, H) => { g.fillStyle = '#2a3446'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); });
const xOn = picture(scene, 1.1, 0.84, LB.x, LB.y, -1.494, (g, W, H) => {
  g.fillStyle = '#16233a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d8ecff'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.arc(W * 0.5, H * 0.2, H * 0.12, 0, 7); g.stroke();
  g.beginPath(); g.roundRect(W * 0.36, H * 0.34, W * 0.28, H * 0.5, 30); g.stroke();
  g.strokeStyle = '#9fc4e8'; g.lineWidth = 9; g.beginPath(); let y = H * 0.48; g.moveTo(W * 0.41, y); for (let i = 0; i < 4; i++) { g.quadraticCurveTo(W * 0.62, y + 9, W * 0.59, y + 18); g.quadraticCurveTo(W * 0.38, y + 27, W * 0.41, y + 36); y += 36; } g.stroke();
  g.fillStyle = '#ff6fae'; g.beginPath(); g.arc(W * 0.52, H * 0.7, 18, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke();
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
}, 384);
xOn.visible = false;
const xHalo = halo(0.18);
// escritorio
block(scene, 0xb07a44, DX + 0.35, DX + 1.55, 0.74, 0.82, -0.15, -0.95, 0.018);
block(scene, 0x9a6638, DX + 1.0, DX + 1.5, 0, 0.74, -0.2, -0.9, 0.016);
for (const z of [-0.2, -0.9]) block(scene, 0x5d6772, DX + 0.38, DX + 0.44, 0, 0.74, z + 0.03, z - 0.03, 0.01);
// cosas sobre el escritorio: maceta, frasco de baja lenguas
block(scene, 0xc8553d, DX + 1.3, DX + 1.48, 0.82, 1.0, -0.7, -0.88, 0.012);
const plant = new THREE.Group(); plant.position.set(DX + 1.39, 1.0, -0.79); scene.add(plant);
for (let i = 0; i < 5; i++) { const l = ell(plant, 0x4f9a45, 0.035, 0.16, 0.02, (i - 2) * 0.03, 0.12, 0, 0.01); l.rotation.z = (i - 2) * 0.35; }
{ const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 16), new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.6 })); outlined(jar, 0.01); jar.position.set(DX + 0.55, 0.92, -0.8); scene.add(jar);
  for (let i = 0; i < 4; i++) { const s = block(scene, 0xe9c48a, -0.008, 0.008, 0, 0.22, 0.012, -0.012, 0.004); s.position.set(DX + 0.52 + i * 0.02, 0.86, -0.8); s.rotation.z = (i - 1.5) * 0.15; } }
// afiche "7 AÑOS" en un atril
const PO = V(DX - 0.95, 1.42, -0.28);
for (const [a, b] of [[V(PO.x - 0.3, 0, PO.z + 0.15), V(PO.x - 0.2, 1.85, PO.z - 0.05)], [V(PO.x + 0.3, 0, PO.z + 0.15), V(PO.x + 0.2, 1.85, PO.z - 0.05)], [V(PO.x, 0, PO.z - 0.4), V(PO.x, 1.8, PO.z - 0.08)]]) rod(scene, a, b, 0.022, 0x9a6638, 0.01);
block(scene, 0x9a6638, PO.x - 0.42, PO.x + 0.42, PO.y - 0.38, PO.y - 0.34, PO.z + 0.06, PO.z - 0.04, 0.01);
const poster = picture(scene, 0.78, 0.66, PO.x, PO.y, PO.z, (g, W, H) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8443a'; g.fillRect(0, 0, W, H * 0.24);
  g.fillStyle = '#ffffff'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CHICLE TRAGADO', W / 2, H * 0.12);
  g.fillStyle = '#1e1428'; g.font = '800 84px Montserrat'; g.fillText('7 AÑOS', W / 2, H * 0.52);
  g.font = '600 26px Montserrat'; g.fillText('pegado en la panza', W / 2, H * 0.78);
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
}, 384);
const mark = picture(scene, 0.66, 0.3, PO.x + 0.02, PO.y - 0.02, PO.z + 0.012, (g, W, H) => {
  g.strokeStyle = '#e0302a'; g.lineWidth = 16; g.beginPath(); g.roundRect(10, 10, W - 20, H - 20, 18); g.stroke();
  g.fillStyle = '#e0302a'; g.font = '800 130px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MITO', W / 2, H / 2 + 8);
}, 512);
mark.visible = false; mark.rotation.z = 0.18;
const doc = makeToon({ shirt: 0xf4f6f9, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'buttons'], trim: 0xdfe3ea }); scene.add(doc.root);
{ // guardapolvo largo + estetoscopio
  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.25, 0.34, 22, 1, true), flat(0xf4f6f9, { side: THREE.DoubleSide })); outlined(coat, 0.014); coat.position.set(0, 0.5, 0); doc.root.add(coat);
  k.plane(doc.root, INK, 0.015, 0.34, 0, 0.5, 0.235);
  const st = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.014, 6, 24, PI * 1.2), basic(0x2b2f3a)); st.rotation.set(PI / 2 + 0.5, 0, -0.95); st.position.set(0, 1.04, 0.05); doc.root.add(st);
  rod(doc.root, V(0.1, 1.0, 0.17), V(0.08, 0.82, 0.2), 0.01, 0x2b2f3a, 0); ell(doc.root, 0xc9ced6, 0.04, 0.04, 0.015, 0.08, 0.8, 0.205, 0.008);
  const pocket = k.plane(doc.root, 0xdfe3ea, 0.09, 0.07, -0.1, 0.9, 0.195); const pen = k.plane(doc.root, 0x3b82c4, 0.015, 0.08, -0.08, 0.95, 0.196); }
const tweez = new THREE.Group(); scene.add(tweez);
for (const s of [-1, 1]) { const b = block(tweez, 0xc9ced6, -0.012, 0.012, -0.34, 0, 0.012, -0.012, 0.006); b.position.x = s * 0.02; b.rotation.z = s * 0.06; }
const stamp = new THREE.Group(); scene.add(stamp);
{ rod(stamp, V(0, 0, 0.06), V(0, 0, -0.1), 0.035, 0x7a4b2a, 0.012); ell(stamp, 0x7a4b2a, 0.06, 0.06, 0.05, 0, 0, 0.08, 0.012); block(stamp, 0xc8443a, -0.13, 0.13, -0.07, 0.07, -0.1, -0.18, 0.012); block(stamp, 0x2b2f3a, -0.12, 0.12, -0.06, 0.06, -0.18, -0.2, 0.006); }
// pedacitos de chicle sobre el escritorio que se juntan en una bola
const DESK = V(DX + 0.9, 0.82, -0.5);
const pieces = Array.from({ length: 9 }, (_, i) => ({ m: ell(scene, GUM, 0.07, 0.035, 0.05, 0, 0, 0, 0.012), x: DESK.x - 0.4 + (i % 3) * 0.32 + (Math.floor(i / 3) % 2) * 0.1, z: DESK.z - 0.22 + Math.floor(i / 3) * 0.2 }));
const ball = makeGum({ s: 1.05 });
const puffDesk = k.puffs(5), puffBall = k.puffs(5), puffStamp = k.puffs(5), puffLand = k.puffs(5);

// ---------- signos ----------
const bangKid = k.glyph('!', '#ffd23a', 0.5), qA = k.glyph('?', '#ffd23a', 0.42), qB = k.glyph('?', '#ffd23a', 0.42), okDoc = k.glyph('!', '#ffd23a', 0.45);
const xGum = k.glyph('X', '#e0302a', 0.5), okGum = k.glyph('✓', '#59c36a', 0.32), bangGum = k.glyph('!', '#ffd23a', 0.45), okKid = k.glyph('✓', '#59c36a', 0.5);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.26));
const endSparks = Array.from({ length: 5 }, () => k.glyph('✦', '#ffe14a', 0.3));
const beltSparks = Array.from({ length: 4 }, () => k.glyph('✦', '#fff1a8', 0.26));

// =====================================================================================
// posar todo en el instante t
// =====================================================================================
const T = { tmp: v3(), tmp2: v3(), hK: v3(), hA: v3(), hB: v3(), hD: v3(), g: v3(), bg: v3(), ball: v3() };
const KID = V(0, 0, 0.35), FA = V(-1.08, 0, 0.2), FB = V(1.08, 0, 0.2);

function poseSchool(t) {
  const on = t < c[1] + 0.1;
  fA.root.visible = fB.root.visible = on; bits.forEach(m => { m.visible = false; }); gulp.visible = false; sweat.forEach(m => { m.visible = false; });
  bubble.visible = false;
  if (!on) return;
  sHand.rotation.z = -t * 2;
  const throat = win(t, trT - 0.05, sieteT, 0.15), tummy = win(t, sieteT - 0.1, c[1] - 0.2, 0.2);
  kid.pose(alive({ x: KID.x, z: KID.z, face: 0, y: hop(t, trT - 0.05, 0.14) + hop(t, menT + 0.15, 0.12) + hop(t, raroT - 0.1, 0.1), squash: settle(t, trT + 0.35, 0.14) * settle(t, menT + 0.55, 0.1) * breathe(t),
    look: t < POP ? V(0, 1.5, 3) : t < A1 + 0.2 ? V(0, 1.2, 3) : t < sieteT ? V(-1.0, 1.5, 2.6) : V(0.3, 1.45, 3), blink: blinkAt(t, 0.4),
    handR: throat > 0.01 ? V(0.06, 1.13, KID.z + 0.28) : V(0.3, 0.68, KID.z + 0.05), wR: throat > 0.01 ? throat : 0.6,
    handL: tummy > 0.01 ? V(-0.05, 0.82, KID.z + 0.3) : V(-0.3, 0.68, KID.z + 0.05), wL: tummy > 0.01 ? tummy : 0.6,
    ...moodAt(t, [[0, 'surprised'], [POP, 'surprised'], [A1, 'worried'], [sieteT, 'surprised'], [sieteT + 0.5, 'worried'], [menT, 'surprised'], [menT + 0.5, 'neutral'], [pasaT, 'worried'], [raroT - 0.2, 'surprised']]) }, t, 0.3));
  kid.head.getWorldPosition(T.hK);
  // el globo crece y revienta
  const g0 = lin(t, 0.0, POP);
  bubble.visible = t < POP + 0.05; bubble.scale.setScalar(t < POP ? 0.2 + 0.1 * Math.pow(g0, 0.8) + 0.008 * Math.sin(t * 14) : 0.3 * (1 - lin(t, POP, POP + 0.05)) + 0.001);
  bits.forEach((m, i) => { const u = lin(t, POP, POP + 0.45); m.visible = u > 0 && u < 1; if (!m.visible) return; const a = [0.3, -0.4, 0.9, PI - 0.3, PI + 0.4, PI - 0.9][i]; m.position.set(T.hK.x + Math.cos(a) * (0.22 + 0.6 * u), T.hK.y - 0.15 + Math.sin(a) * (0.1 + 0.3 * u) - 0.3 * u * u, T.hK.z + 0.4); m.rotation.z = t * 8 + i; m.scale.set(0.022, 0.016, 0.014); });
  sparks.forEach((m, i) => { const kk = popIn(t, POP, POP + 0.7) * (0.6 + 0.4 * Math.sin(t * 10 + i)); const a = i / 6 * PI * 2; k.glyphAt(m, T.hK, Math.cos(a) * 0.42, -0.05 + Math.sin(a) * 0.38, kk, t * 2 + i); });
  // el bocado baja por la garganta
  { const u = lin(t, trT, trT + 0.5); gulp.visible = u > 0 && u < 1; gulp.position.set(KID.x, lerp(1.17, 0.78, u), KID.z + 0.2 + 0.02 * Math.sin(PI * u)); gulp.scale.set(0.05 * (1 + 0.3 * Math.sin(PI * u)), 0.05, 0.03); }
  sweat.forEach((m, i) => { const onS = t > A1 + 0.4 && t < menT, u = (t * 1.5 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = onS; if (!onS) return; m.position.set(T.hK.x + s * (0.32 + 0.1 * u), T.hK.y + 0.18 - 0.4 * u * u, T.hK.z + 0.1); });
  // los amigos lo asustan
  const point = win(t, A1, menT, 0.2);
  fA.pose(alive({ x: FA.x, z: FA.z, face: 0.45, y: hop(t, POP + 0.05, 0.1) + hop(t, menT + 0.05, 0.14), squash: breathe(t, 1), blink: blinkAt(t, 1.1), lean: 0.12 * point,
    look: t < A1 ? V(-0.2, 1.4, 1.5) : t < sieteT + 0.4 ? V(-0.4, 1.5, 3) : V(0, 1.3, 1),
    handR: point > 0.01 ? V(-0.5, 1.05 + 0.03 * Math.sin(t * 9), FA.z + 0.35) : talk(t, FA.x, FA.z, 1), wR: point > 0.01 ? point : 0.5,
    handL: t > sieteT - 0.2 && t < menT ? talk(t, FA.x, FA.z, -1, 1) : V(FA.x - 0.3, 0.68, FA.z), wL: 0.8,
    ...moodAt(t, [[0, 'surprised'], [POP, 'happy'], [A1 - 0.1, 'sly'], [menT, 'surprised']]) }, t, 1.7));
  const spooky = win(t, A1 + 0.2, menT, 0.25);
  fB.pose(alive({ x: FB.x, z: FB.z, face: -0.45, y: hop(t, POP + 0.1, 0.1) + hop(t, menT + 0.12, 0.14), squash: breathe(t, 2), blink: blinkAt(t, 1.9),
    look: t < A1 + 0.2 ? V(0.3, 1.4, 1.5) : V(0.4, 1.5, 3),
    handL: V(FB.x - 0.28, 1.55 + 0.07 * Math.sin(t * 11), FB.z + 0.3), wL: spooky > 0.01 ? spooky : 0, handR: V(FB.x + 0.28, 1.55 + 0.07 * Math.sin(t * 11 + 1.5), FB.z + 0.3), wR: spooky > 0.01 ? spooky : 0,
    ...moodAt(t, [[0, 'surprised'], [POP, 'surprised'], [A1, 'sly'], [menT, 'surprised']]) }, t, 2.6));
  fA.head.getWorldPosition(T.hA); fB.head.getWorldPosition(T.hB);
  k.glyphAt(bangKid, T.hK, 0.36, 0.42, popIn(t, trT, A1 + 0.3), 0.12 * Math.sin(t * 8));
  k.glyphAt(qA, T.hA, -0.1, 0.55, popIn(t, menT, c[1] + 0.1), 0.12 * Math.sin(t * 6));
  k.glyphAt(qB, T.hB, 0.1, 0.55, popIn(t, menT + 0.08, c[1] + 0.1), 0.12 * Math.sin(t * 6 + 1));
  k.glyphAt(okKid, T.hK, 0.0, 0.58, popIn(t, menT + 0.25, pasaT), 0.1 * Math.sin(t * 7));
}

function poseStomach(t) {
  const on = t >= c[1] - 0.1 && t < c[4] + 0.1;
  gum.root.visible = on; sugar.forEach(m => { m.visible = false; }); flavor.forEach(m => { m.visible = false; }); splash.forEach(m => { m.visible = false; }); arrowsS.forEach(m => { m.visible = false; });
  ripples.forEach(m => { m.visible = false; }); acidBub.forEach(m => { m.visible = on; });
  if (!on) return;
  // la pared se contrae (más fuerte cuando "se aprieta")
  const sqz = win(t, apT - 0.15, intT + 0.3, 0.25), pulse = 0.5 + 0.5 * Math.sin((t - apT) * 9);
  const wsx = 1 - 0.015 * Math.sin(t * 2.2) - 0.1 * sqz * pulse;
  stomWall.scale.x = wsx; rim.scale.x = 2.1 * wsx; acidVol.scale.x = wsx; acidTop.scale.x = 1.95 * wsx;
  acidTop.position.y = 0.905 + 0.01 * Math.sin(t * 3); acidTop.material.opacity = 0.5 + 0.08 * Math.sin(t * 2);
  acidBub.forEach((m, i) => { const d = m.userData, u = ((t * d.sp + i * 0.137) % 1); m.position.set(BX + d.x * wsx, 0.06 + 0.82 * u, d.z); m.scale.setScalar(d.r * (u > 0.92 ? 1 + 4 * (u - 0.92) : 1)); });
  // recorrido del chicle
  let x, y, z = 0.05, squash = breathe(t, 2), stretch = 1, rz = 0, mood = 'neutral', upL = -0.4 + 0.15 * Math.sin(t * 4), upR = -0.4 + 0.15 * Math.sin(t * 4 + 1), look = V(BX, 1.4, 6);
  const FLOAT = 0.74;
  if (t < estT + 0.15) { const u = lin(t, c[1] - 0.05, estT + 0.15); x = ESO; y = lerp(5.2, 1.9, u); rz = 0.3 * Math.sin(t * 7); squash = 1.12; stretch = 0.85; mood = 'surprised'; upL = upR = 1.3 + 0.2 * Math.sin(t * 12); }
  else if (t < LAND) { const u = lin(t, estT + 0.15, LAND); x = ESO + 0.25 * u; y = lerp(1.9, FLOAT, u * u); mood = 'surprised'; upL = upR = 1.4; squash = 1.1; }
  else if (t < c[2] - 0.3) { const u = prog(t, LAND + 0.2, c[2] - 0.3); x = lerp(ESO + 0.25, BX + 0.1, u); y = FLOAT + 0.03 * Math.sin(t * 3); squash = settle(t, LAND, 0.25) * breathe(t, 2); mood = t < LAND + 0.4 ? 'surprised' : t < acidoT ? 'happy' : 'worried'; look = t > acidoT ? V(BX + 0.6, 0.3, 1) : V(BX, 1.4, 6); upL = t > acidoT ? 0.4 + 0.2 * Math.sin(t * 9) : upL; }
  else if (t < igualT + 0.1) {   // azúcar y sabor se van; la goma aguanta
    x = BX + 0.1; y = FLOAT + 0.03 * Math.sin(t * 3);
    mood = t < disT + 0.4 ? 'surprised' : t < gomaT ? 'happy' : t < cuerpoT ? 'effort' : 'sly';
    const ef = win(t, gomaT, cuerpoT + 0.2, 0.15);
    squash = breathe(t, 2) * (1 + 0.06 * ef * Math.sin(t * 16)) * settle(t, cuerpoT + 0.1, 0.15); stretch = 1 + 0.04 * ef * Math.sin(t * 16 + 1);
    upL = ef > 0.1 ? 0.9 : t > digT ? 1.2 + 0.3 * Math.sin(t * 10) : -0.3; upR = ef > 0.1 ? 0.9 : t > digT ? 1.2 + 0.3 * Math.sin(t * 10 + 1) : -0.3;
    look = t > digT - 0.1 ? V(BX + 0.1, 1.2, 6) : V(BX + 0.1, 0.2, 2);
  } else if (t < apT - 0.1) {     // intenta pegarse a la pared y se resbala
    const WX = BX - 1.15, WZ = -0.62;
    const reach = prog(t, igualT + 0.1, pegadaT - 0.35), slip = prog(t, pegadaT, pegadaT + 0.6), ret = prog(t, pegadaT + 0.5, apT - 0.15);
    x = lerp(lerp(BX + 0.1, WX + 0.36, reach), BX - 0.2, ret); z = lerp(lerp(0.05, WZ, reach), 0.05, ret);
    y = FLOAT + 0.03 * Math.sin(t * 3) - 0.12 * slip * (1 - ret);
    stretch = 1 + 0.18 * win(t, pegadaT - 0.5, pegadaT + 0.1, 0.2); squash = settle(t, pegadaT + 0.15, 0.2) * breathe(t, 2);
    upL = reach > 0.8 && slip < 0.5 ? 1.6 : 0.5; upR = 0.2; rz = 0.15 * reach * (1 - slip);
    mood = t < pegadaT - 0.4 ? 'effort' : t < pegadaT + 0.6 ? 'surprised' : 'worried'; look = t < pegadaT ? V(WX - 0.5, 0.7, WZ) : V(x, 1.3, 5);
  } else {                         // el estómago lo empuja hacia la salida
    const u = lin(t, empT - 0.05, c[4] + 0.05) ** 1.3;
    x = lerp(BX - 0.2, BX + 5.8, u); y = lerp(FLOAT, 0.07, prog(t, empT + 0.2, empT + 0.75)) + 0.03 * Math.sin(t * 6);
    const shake = win(t, apT - 0.1, empT + 0.1, 0.1);
    stretch = 1 + 0.25 * prog(t, empT, empT + 0.3) + 0.05 * shake * Math.sin(t * 25); squash = 1 - 0.15 * prog(t, empT, empT + 0.3);
    mood = t < empT ? 'worried' : 'surprised'; upL = upR = 1.3 + 0.2 * Math.sin(t * 13); rz = -0.12 * prog(t, empT, empT + 0.3);
    look = V(x + 2, 0.6, 2);
  }
  gum.pose({ t, x, y, z, rz, squash, stretch, mood, look, upL, upR, kk: 0.5, pale: prog(t, azuT, disT + 0.8) });
  gum.center(T.g);
  // salpicadura al caer
  splash.forEach((m, i) => { const u = lin(t, LAND, LAND + 0.55); m.visible = u > 0 && u < 1; if (!m.visible) return; const a = (i / 8) * PI * 2; m.position.set(ESO + 0.25 + Math.cos(a) * 0.5 * u, 0.9 + 0.7 * u - 1.4 * u * u, Math.sin(a) * 0.25 * u + 0.1); });
  ripples.forEach((m, i) => { const u = ((t - LAND) * 0.9 + i / 3) % 1; m.visible = t > LAND && t < c[3] + 1; if (!m.visible) return; m.position.set(T.g.x, 0.915, T.g.z - 0.05); m.scale.setScalar(0.25 + 0.6 * u); m.material.opacity = 0.75 * (1 - u); });
  // azúcar y sabor se desprenden y se hunden
  sugar.forEach((m, i) => { const u = lin(t, azuT + i * 0.08, azuT + 1.3 + i * 0.08); m.visible = u > 0 && u < 1; if (!m.visible) return; const a = -0.6 - i * 0.35; m.position.set(T.g.x + Math.cos(a) * (0.32 + 0.35 * u), FLOAT + 0.2 + Math.sin(a) * 0.2 - 0.45 * u, 0.2 + 0.05 * i % 0.2); m.scale.setScalar(1 - u); m.rotation.set(t * 3 + i, t * 2, 0); });
  flavor.forEach((m, i) => { const u = lin(t, saborT + i * 0.08, saborT + 1.3 + i * 0.08); m.visible = u > 0 && u < 1; if (!m.visible) return; const a = PI + 0.6 + i * 0.35; m.position.set(T.g.x + Math.cos(a) * (0.32 + 0.35 * u), FLOAT + 0.2 + Math.sin(a) * 0.2 - 0.45 * u, 0.2); m.scale.set(0.035 * (1 - u), 0.045 * (1 - u), 0.035 * (1 - u)); });
  // ácido que ataca y rebota
  arrowsS.forEach((m, i) => { const kk = win(t, apT - 0.1, empT + 0.2, 0.15); m.visible = kk > 0.01; if (!m.visible) return; const sd = i < 3 ? -1 : 1, j = i % 3; m.position.set(BX + sd * (1.6 - 0.22 * pulse), 0.35 + j * 0.42, 0.9); m.rotation.set(0, 0, sd * PI / 2); m.scale.setScalar(kk); });
  k.glyphAt(xGum, T.g, 0.22, 0.3, popIn(t, pegadaT + 0.1, pegadaT + 1.2), 0.15 * Math.sin(t * 8));
  k.glyphAt(okGum, T.g, -0.3, 0.22, popIn(t, digT, igualT), 0.1 * Math.sin(t * 6));
  k.glyphAt(bangGum, T.g, 0.0, 0.6, popIn(t, LAND, LAND + 0.8) + popIn(t, empT, empT + 0.9), 0.12 * Math.sin(t * 8));
}

function poseBelt(t) {
  const on = t >= c[4] - 0.1 && t < c[6] + 0.1;
  beltGum.root.visible = on; kernels.forEach(o => { o.g.visible = on; }); seeds.forEach(o => { o.g.visible = on; });
  if (!on) return;
  beltTex.offset.x = -(t * BELT_V) / ((BELT1 - BELT0) / 40);
  rollers.forEach(w => { w.rotation.z = -t * BELT_V / 0.065; });
  villi.forEach(g => { g.rotation.z = 0.15 * Math.sin(t * 1.6 + g.userData.ph); });
  const vis = x => x < DOORX + 0.05;
  const gx = beltX(t);
  beltGum.pose({ t, pale: 1, x: Math.min(gx, DOORX + 0.6), y: BELT_Y + 0.02 * Math.abs(Math.sin(t * 6)), z: 0.02, sc: vis(gx) ? 1 : 0, squash: settle(t, c[4] + 0.05, 0.2) * breathe(t, 3), ry: 0.25 * Math.sin(t * 1.3),
    mood: t < cintaT ? 'surprised' : t < saleT - 0.6 ? 'happy' : 'happy', look: V(gx, 1.2, 4), upL: t > saleT - 0.7 ? 1.4 + 0.35 * Math.sin(t * 12) : 0.6 + 0.4 * Math.sin(t * 5), upR: t > granosT ? 1.1 + 0.3 * Math.sin(t * 9) : -0.3, kk: 1.1 });
  beltGum.center(T.bg);
  kernels.forEach((o, i) => { const x = beltX(t, o.off); o.g.visible = vis(x); o.g.position.set(x, BELT_Y + 0.015 * Math.abs(Math.sin(t * 7 + i)), o.z); o.g.rotation.set(0, 0.3 * Math.sin(t * 1.5 + i), 0.12 * Math.sin(t * 5 + i)); const sq = 1 + 0.05 * Math.sin(t * 8 + i); o.g.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); });
  seeds.forEach((o, i) => { const x = beltX(t, o.off); o.g.visible = vis(x); o.g.position.set(x, BELT_Y + 0.035, o.z); o.g.rotation.y = t * 2 + i; });
  // la puerta se balancea cada vez que pasa algo
  let sw = 0; for (const off of [0, ...kernels.map(o => o.off), ...seeds.map(o => o.off)]) { const tp = c[4] + (DOORX - (IX - 3.3 + off)) / BELT_V; if (t > tp - 0.1) sw = Math.max(sw, Math.exp(-3 * (t - tp)) * Math.sin(Math.min((t - tp + 0.1) * 9, 30)) * (off === 0 ? 1 : 0.5)); }
  flap.rotation.z = -0.9 * Math.abs(sw);
  const hr = Math.round(40 * prog(t, cuarT - 0.15, horasT + 0.3)); drawHour(hr);
  hourBoard.scale.setScalar(1 + 0.08 * Math.exp(-6 * Math.max(t - (horasT + 0.3), 0)) * (t > horasT ? 1 : 0)); hourBoard.rotation.z = 0.03 * Math.sin(t * 2);
  beltSparks.forEach((m, i) => { const kk = popIn(t, saleT - 0.05, caminoT + 0.6) * (0.6 + 0.4 * Math.sin(t * 10 + i * 1.7)); k.glyphAt(m, T.tmp.set(DOORX, 1.0, 0.3), [-0.45, 0.45, -0.3, 0.35][i], [0.5, 0.45, -0.25, -0.2][i], kk, t * 2 + i); });
}

function poseClinic(t) {
  const on = t >= c[6] - 0.1;
  doc.root.visible = tweez.visible = stamp.visible = on; ball.root.visible = false; pieces.forEach(p => { p.m.visible = false; }); mark.visible = false; xOn.visible = false; xHalo.visible = false;
  if (!on) return;
  // pedacitos que van apareciendo en fila y se juntan en una bola
  const MERGE0 = bolaT - 0.55, MERGE1 = bolaT - 0.05;
  pieces.forEach((p, i) => {
    const t0 = muchT - 0.1 + i * 0.13, a = back(lin(t, t0, t0 + 0.25)), mg = prog(t, MERGE0, MERGE1);
    p.m.visible = a > 0.01 && t < MERGE1; if (!p.m.visible) return;
    p.m.position.set(lerp(p.x, DESK.x, mg), DESK.y + 0.035 + 0.25 * Math.sin(PI * mg), lerp(p.z, DESK.z + 0.05, mg)); p.m.scale.set(0.07 * a, 0.035 * a, 0.05 * a); p.m.rotation.y = i + 2 * mg;
  });
  puffDesk(t, MERGE1, DESK.x, DESK.z + 0.2, 1, DESK.y + 0.1);
  // la bola: aparece, se preocupa, la pinza la saca
  const GRAB = sacarT - 0.15, lift = prog(t, GRAB + 0.05, GRAB + 0.55), gone = lin(t, GRAB + 0.55, GRAB + 0.75);
  const bA = back(lin(t, MERGE1 - 0.05, MERGE1 + 0.25)) * (1 - gone);
  ball.pose({ t, x: DESK.x, y: DESK.y + lift * 0.6, z: DESK.z + 0.05, sc: bA, squash: settle(t, MERGE1 + 0.25, 0.2) * breathe(t, 1) * (1 + 0.08 * lift), mood: t < GRAB ? 'worried' : 'surprised', look: V(DESK.x, 1.3, 4), upL: t > GRAB ? 1.3 : -0.2, upR: t > GRAB ? 1.3 : -0.2, kk: 0.7 });
  ball.center(T.ball);
  puffBall(t, GRAB + 0.6, DESK.x, DESK.z + 0.2, -1, DESK.y + 0.7);
  // negatoscopio
  const lit = t > casosT - 0.05; xOn.visible = lit; xOn.material.opacity = lit ? 0.85 + 0.15 * Math.sin(t * 20) * (t < casosT + 0.3 ? 1 : 0.1) : 0;
  haloAt(xHalo, T.tmp.set(LB.x + 0.022, LB.y - 0.17, -1.49), t, popIn(t, chicosT - 0.1, bolaT + 0.4));
  // médico: explica, señala el escritorio, la radiografía, saca la bola y sella el afiche
  const DOCX = DX - 0.12, DZ = 0.28;
  let dp = { x: DOCX, face: 0.35 };
  if (t > c[7] - 0.3 && t < c[7] + 0.35) dp = { ...go(t, c[7] - 0.3, c[7] + 0.3, DOCX, DOCX - 0.08, 0.3), face: -0.5 };
  else if (t >= c[7] + 0.35) dp = { x: DOCX - 0.08, face: -0.55 };
  const pointDesk = win(t, muchT - 0.15, casosT - 0.1, 0.2), pointX = win(t, casosT - 0.05, GRAB - 0.4, 0.2), grab = win(t, GRAB - 0.35, GRAB + 0.9, 0.2);
  const stampHover = win(t, siete2T, END + 2, 0.25);
  const press = Math.max(0, 1 - Math.abs(t - STAMP) / 0.12);
  let handR, wR = 1, handL = V(dp.x - 0.32, 0.7, DZ), wL = 0.5;
  if (grab > 0.01) { handR = V(DESK.x - 0.3, 1.25 + 0.6 * lift, DZ + 0.05); wR = grab; }
  else if (pointDesk > 0.01) { handR = V(dp.x + 0.5, 1.05 + 0.03 * Math.sin(t * 8), DZ + 0.15); wR = pointDesk; }
  else if (pointX > 0.01) { handR = V(dp.x + 0.42, 1.55 + 0.04 * Math.sin(t * 8), DZ); wR = pointX; }
  else handR = talk(t, dp.x, DZ, 1);
  if (stampHover > 0.01) {
    const pre = prog(t, STAMP - 0.35, STAMP), post = prog(t, STAMP + 0.15, STAMP + 0.5);
    handL = V(lerp(PO.x + 0.5, PO.x + 0.15, pre) + 0.38 * post, lerp(1.72, PO.y - 0.02, pre) + 0.08 * post, lerp(0.25, PO.z + 0.3, pre) + 0.22 * post); wL = stampHover; }
  else if (t < muchT - 0.2) { handL = talk(t, dp.x, DZ, -1, 2); wL = 0.8; }
  doc.pose(alive({ ...dp, z: DZ, y: hop(t, STAMP + 0.05, 0.08), squash: settle(t, STAMP, 0.1) * breathe(t, 2), blink: blinkAt(t, 0.9), handR, wR, handL, wL,
    look: stampHover > 0.01 ? V(PO.x, PO.y, 1.2) : grab > 0.01 ? T.ball.clone() : pointX > 0.01 ? V(LB.x, LB.y, 0) : pointDesk > 0.01 ? V(DESK.x, 1.0, 1.0) : V(DX + 0.3, 1.4, 4),
    ...moodAt(t, [[0, 'neutral'], [riesgoT, 'worried'], [rarosT, 'surprised'], [rarosT + 0.5, 'worried'], [GRAB, 'effort'], [GRAB + 0.7, 'happy'], [siete2T, 'sly'], [STAMP, 'happy']]) }, t, 1.3));
  doc.head.getWorldPosition(T.hD);
  doc.hand(1, tweez.position); tweez.rotation.set(0, 0, 0.5); tweez.visible = grab > 0.01;
  doc.hand(0, stamp.position); stamp.visible = stampHover > 0.01; stamp.rotation.set(0, 0, 0.1 * Math.sin(t * 3) * (1 - press)); stamp.scale.setScalar(Math.max(stampHover, 0.001));
  // marca de MITO en el afiche
  const mk = back(lin(t, STAMP, STAMP + 0.2)); mark.visible = mk > 0.01; mark.scale.setScalar(Math.max(mk, 0.001) * (1 + 0.04 * Math.sin(t * 5)));
  poster.rotation.z = 0.03 * Math.sin(t * 1.6) + 0.04 * Math.exp(-6 * Math.max(t - STAMP, 0)) * (t > STAMP ? Math.sin((t - STAMP) * 30) : 0); mark.rotation.z = 0.18 + poster.rotation.z;
  puffStamp(t, STAMP, PO.x + 0.3, PO.z + 0.2, 1, PO.y - 0.1);
  endSparks.forEach((m, i) => { const kk = popIn(t, STAMP + 0.05, END + 3) * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)); k.glyphAt(m, T.tmp2.set(PO.x, PO.y, PO.z), [-0.5, 0.5, -0.45, 0.48, 0][i], [0.25, 0.3, -0.3, -0.25, 0.45][i], kk, t * 1.5 + i); });
  k.glyphAt(okDoc, T.hD, 0.05, 0.6, popIn(t, rarosT, rarosT + 1.0), 0.12 * Math.sin(t * 7));
  // el chico vuelve, ahora como paciente
  const KX2 = DX + 1.75, KZ = 0.5;
  kid.pose(alive({ x: KX2, z: KZ, face: -0.45, y: hop(t, STAMP + 0.1, 0.18) + hop(t, MERGE1, 0.08), squash: settle(t, STAMP + 0.5, 0.12) * breathe(t, 3), blink: blinkAt(t, 0.2),
    look: t > STAMP - 0.4 ? V(PO.x + 0.5, 1.5, 2.6) : t > MERGE1 - 0.3 && t < GRAB + 0.8 ? V(DESK.x, 1.0, 1) : V(DX + 0.6, 1.5, 3.5),
    handL: t > MERGE1 && t < GRAB + 0.6 ? V(KX2 - 0.12, 1.2, KZ + 0.3) : V(KX2 - 0.3, 0.68, KZ), wL: t > MERGE1 && t < GRAB + 0.6 ? 1 : 0.6,
    handR: t > STAMP ? V(KX2 + 0.3, 1.7 + 0.06 * Math.sin(t * 12), KZ + 0.15) : V(KX2 + 0.3, 0.68, KZ), wR: t > STAMP ? win(t, STAMP, END + 3, 0.15) : 0.6,
    ...moodAt(t, [[0, 'neutral'], [muchT, 'surprised'], [MERGE1, 'worried'], [GRAB + 0.7, 'neutral'], [siete2T, 'surprised'], [STAMP, 'happy']]) }, t, 2.2));
}

// ---------- cámara ----------
const BV = x => x;   // posiciones de la cinta
k.shots([
  // AULA (arranque: 8 cambios de imagen en el mismo lugar, zoom de un tirón)
  { t: 0, pos: [0, 1.5, 2.5], look: [0, 1.4, 0.2] },
  { t: trT - 0.12, pos: [0, 1.4, 2.15], look: [0, 1.3, 0] },
  { t: A1 - 0.1, pos: [0, 1.8, 9.6], look: [0, 1.25, 0] },
  { t: sieteT - 0.15, pos: [-0.85, 1.5, 3.6], look: [-0.85, 1.35, 0] },
  { t: peroT - 0.2, pos: [0.05, 1.42, 2.4], look: [0.05, 1.3, 0] },
  { t: pasaT - 0.25, pos: [0.05, 1.65, 9.2], look: [0.05, 1.4, 0] },
  { t: raroT - 0.5, pos: [0, 1.28, 2.75], look: [0, 1.2, 0] },
  // ESTÓMAGO
  { t: c[1], pos: [ESO + 0.2, 4.9, 3.0], look: [ESO, 4.6, 0], cut: true },
  { t: LAND, pos: [ESO + 0.6, 1.7, 4.2], look: [ESO + 0.4, 1.0, 0], glide: true },
  { t: piletaT + 0.05, pos: [BX + 0.1, 2.2, 7.4], look: [BX + 0.1, 0.9, 0] },
  { t: acidoT - 0.1, pos: [BX + 0.2, 1.35, 3.1], look: [BX + 0.2, 0.9, 0] },
  { t: azuT - 0.1, pos: [BX + 0.15, 1.3, 2.4], look: [BX + 0.15, 1.0, 0] },
  { t: gomaT - 0.15, pos: [BX + 0.1, 1.6, 4.3], look: [BX + 0.1, 1.0, 0] },
  { t: digT - 0.15, pos: [BX + 0.1, 1.3, 2.7], look: [BX + 0.1, 1.05, 0] },
  { t: igualT, pos: [BX - 0.6, 1.5, 3.6], look: [BX - 0.65, 1.0, 0] },
  { t: pegadaT - 0.1, pos: [BX - 0.8, 1.3, 2.4], look: [BX - 0.85, 0.95, -0.3] },
  { t: pegadaT + 0.5, pos: [BX - 0.35, 1.5, 4.4], look: [BX - 0.4, 0.95, 0] },
  { t: apT - 0.15, pos: [BX + 0.4, 2.3, 8.0], look: [BX + 0.4, 0.9, 0] },
  { t: empT, pos: [BX + 0.4, 2.3, 8.0], look: [BX + 0.4, 0.9, 0], glide: true },
  { t: empT + 0.35, pos: [BX + 0.9, 1.3, 5.0], look: [BX + 0.9, 0.6, 0], glide: true },
  { t: empT + 0.9, pos: [BX + 2.3, 1.2, 5.0], look: [BX + 2.3, 0.6, 0], glide: true },
  { t: empT + 1.35, pos: [BX + 3.9, 1.1, 4.8], look: [BX + 3.9, 0.6, 0], glide: true },
  { t: c[4] - 0.05, pos: [BX + 5.5, 0.9, 3.2], look: [BX + 5.5, 0.5, 0], glide: true },
  // INTESTINO (la cámara acompaña al chicle por la cinta)
  { t: c[4], pos: [beltX(c[4]) + 0.3, 1.1, 3.0], look: [beltX(c[4]) + 0.3, 0.8, 0], cut: true },
  { t: cintaT - 0.1, pos: [beltX(cintaT - 0.1) + 0.5, 1.9, 6.4], look: [beltX(cintaT - 0.1) + 0.5, 0.95, 0], glide: true },
  { t: digiereT - 0.3, pos: [beltX(digiereT - 0.3) + 0.5, 1.7, 5.2], look: [beltX(digiereT - 0.3) + 0.5, 0.95, 0], glide: true },
  { t: granosT - 0.15, pos: [beltX(granosT - 0.15) + 0.55, 1.0, 2.7], look: [beltX(granosT - 0.15) + 0.55, 0.72, 0], glide: true },
  { t: c[5] - 0.2, pos: [beltX(c[5] - 0.2) + 0.45, 1.0, 2.9], look: [beltX(c[5] - 0.2) + 0.45, 0.75, 0], glide: true },
  { t: horasT, pos: [beltX(horasT) - 0.2, 1.6, 5.0], look: [beltX(horasT) - 0.2, 1.25, 0], glide: true },
  { t: saleT, pos: [DOORX - 0.4, 1.1, 3.4], look: [DOORX - 0.4, 0.9, 0], glide: true },
  { t: caminoT - 0.2, pos: [DOORX - 1.2, 1.7, 6.0], look: [DOORX - 1.2, 1.0, 0] },
  // CONSULTORIO
  { t: c[6], pos: [DX + 0.4, 1.6, 10.0], look: [DX + 0.4, 1.3, 0], cut: true },
  { t: muchT - 0.1, pos: [DESK.x, 1.3, 1.9], look: [DESK.x, 0.95, -0.4] },
  { t: casosT - 0.1, pos: [DX + 0.42, 1.8, 4.3], look: [DX + 0.42, 1.6, -0.8] },
  { t: bolaT - 0.4, pos: [DESK.x, 1.25, 1.7], look: [DESK.x, 1.0, -0.4] },
  { t: sacarT - 0.2, pos: [DX + 0.45, 1.55, 3.9], look: [DX + 0.45, 1.3, 0] },
  { t: c[7], pos: [PO.x + 0.42, 1.5, 3.5], look: [PO.x + 0.42, 1.38, 0] },
  { t: niT - 0.1, pos: [PO.x + 0.2, 1.42, 2.5], look: [PO.x + 0.2, 1.35, 0] },
  { t: STAMP + 0.4, pos: [DX + 0.42, 1.6, 8.6], look: [DX + 0.42, 1.3, 0] },
]);

// ---------- carteles ----------
tag({ text: '¡SE LO TRAGÓ!', big: true, off: BIG, from: -0.3, to: A1 - 0.1 });
tag({ text: '¡GLUP!', at: () => V(0.0, 1.12, 0.6), off: [180, 40], from: trT + 0.05, to: A1 - 0.1 });
tag({ text: '¡7 AÑOS!', big: true, off: BIG, from: sieteT, to: peroT - 0.1 });
tag({ text: '¡MENTIRA!', big: true, off: BIG, from: menT - 0.1, to: pasaT - 0.1 });
tag({ text: '¿Qué pasa adentro?', big: true, off: BIG, from: pasaT, to: c[1] });
tag({ text: 'Esófago', at: () => V(ESO + 0.4, 3.6, 0), off: [170, -60], from: c[1] + 0.2, to: estT });
tag({ text: 'Estómago', big: true, off: BIG, from: LAND + 0.1, to: acidoT - 0.15 });
tag({ text: 'Ácido', at: () => V(BX + 0.9, 0.5, 0.5), off: [100, 200], from: acidoT, to: c[2] });
tag({ text: 'Azúcar', at: () => V(T.g.x + 0.3, 0.7, 0.2), off: [40, 190], from: azuT + 0.05, to: disT + 0.6 });
tag({ text: 'Sabor', at: () => V(T.g.x - 0.3, 0.7, 0.2), off: [-40, 190], from: saborT, to: disT + 0.8 });
tag({ text: 'Goma base', at: () => gum.top(T.tmp2), off: [0, -170], from: gomaT, to: digT - 0.1 });
tag({ text: '¡NO SE DIGIERE!', big: true, off: BIG, from: digT - 0.2, to: igualT + 0.2 });
tag({ text: '¡No se pega!', big: true, off: BIG, from: pegadaT, to: apT - 0.2 });
tag({ text: 'Se aprieta', big: true, off: BIG, from: apT, to: intT });
tag({ text: 'Intestinos', at: () => V(BX + 3.3, 0.9, 0), off: [-80, -200], from: intT - 0.1, to: c[4] });
tag({ text: 'Como una CINTA', big: true, off: BIG, from: cintaT, to: digiereT + 0.3 });
tag({ text: 'Semillas', at: () => seeds[1].g.position, off: [120, 180], from: digiereT - 0.2, to: granosT - 0.1 });
tag({ text: 'Granos de choclo', at: () => kernels[1].g.position, off: [-40, -220], from: granosT, to: c[5] });
tag({ text: '40 HORAS', big: true, off: BIG, from: horasT, to: saleT });
tag({ text: '¡Sale ENTERA!', big: true, off: BIG, from: enteraT - 0.1, to: c[6] });
tag({ text: 'Muchísimos seguidos', big: true, off: BIG, from: muchT, to: casosT - 0.1 });
tag({ text: 'Casos RAROS', big: true, off: BIG, from: rarosT - 0.2, to: bolaT - 0.3 });
tag({ text: 'Bola de chicle', at: () => ball.top(T.tmp), off: [-250, 170], from: bolaT, to: sacarT + 0.4 });
tag({ text: '¿7 AÑOS?', big: true, off: BIG, from: siete2T, to: niT - 0.05 });
tag({ text: 'Ni 7 DÍAS', big: true, off: BIG, from: niT, to: END + 3 });

// ---------- sonidos ----------
sfx(POP, 'pop', 0.9); sfx(trT + 0.05, 'tap', 0.7);
sfx(menT - 0.4, 'riser_to', 0.9); sfx(menT, 'boom', 0.5);
sfx(LAND, 'splash', 0.8);
sfx(acidoT, 'hiss', 0.4);
sfx(digT, 'boom', 0.45);
sfx(yT, 'riser_to', 1);   // impacto: sube y termina justo cuando arranca la voz
sfx(pegadaT + 0.1, 'thud', 0.6);
sfx(empT, 'puff', 0.6);
sfx(cintaT, 'roll', 0.5);
sfx(horasT + 0.3, 'tap', 0.7);
sfx(saleT, 'riser_to', 0.9); sfx(saleT + 0.15, 'boom', 0.4);
for (let i = 0; i < 9; i += 2) sfx(muchT - 0.1 + i * 0.13, 'tap', 0.5);
sfx(bolaT - 0.05, 'thud', 0.6);
sfx(sacarT, 'pop', 0.6);
sfx(STAMP - 0.4, 'riser_to', 1); sfx(STAMP, 'thud', 1); sfx(STAMP + 0.02, 'boom', 0.5);

k.follow(t => t < c[1] ? V(0, 1.3, 0.35) : t < c[4] ? T.g : t < c[6] ? T.bg : t < c[7] ? V(DESK.x, 1.0, 0) : V(PO.x, PO.y, 0));
k.run(t => {
  poseSchool(t); poseStomach(t); poseBelt(t); poseClinic(t);
});
