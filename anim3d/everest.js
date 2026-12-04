// Episodio: el Monte Everest sigue creciendo (canal En 60 Segundos).
// Decorados uno al lado del otro en x: CUMBRE (0: alpinista, sherpa, cartel de altura), MAPA (40: la India viaja
// al norte y choca con Asia), CORTE DE LA TIERRA (80: dos placas que se empujan y la corteza que se arruga),
// VALLE DEL RÍO ARUN (120: el río se come el valle, la montaña rebota, el bote que sube al sacarle carga).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('everest');
const { scene, c, at, END, sfx, tag, BIG } = k;
const MX = 40, CX = 80, RX = 120;
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const v3 = () => new THREE.Vector3();

// ---------- tiempos ----------
const everT = 0.05, altaT = at('alta') + 0.2, crecT = at('creciendo');
const WALK = 0.7;                           // el alpinista llega a la cima y levanta la bandera
const mideT = 3.5, ochoT = 3.95, metrosT = 5.1, medT = 4.0, dosT = 5.3;   // cartel de altura que cuenta mientras "algo la empuja"
const empuT = at('empuja', c[1]);
const milloT = at('millones', c[2]);
const indiaT = c[2] + 1.2, norteT = c[2] + 2.0, chocoT = at('choco', c[3]), asiaT = at('asia', c[3]);
const arrT = at('arrugo', c[3]), alfT = at('alfombra', c[3]), himT = at('himalaya', c[3]);
const CUT0 = arrT - 0.25;                   // del mapa al corte de la tierra
const empT = at('empujar', c[4]), ever2T = at('everest', c[4]), milimT = at('milimetros', c[4]);
const veinT = at('veinticuatro', c[5]), estT = at('estudio', c[5]), rioT = at('rio', c[5]);
const arunT = at('arun', c[6]), comT = at('comiendo', c[6]), pesoT = at('peso', c[6]);
const rebT = at('rebota', c[7]), barcoT = at('barco', c[7]), sacanT = at('sacan', c[7]), cargaT = at('carga', c[7]);
const eseT = at('ese', c[8]), quinceT = at('quince', c[8]), cincT = at('cincuenta', c[8]);
const cimaT = at('montana', c[9]), tod2T = at('todavia', c[9]), crecerT = at('crecer', c[9]);
const PLANT = altaT + 0.35;                // la bandera se clava en la nieve
const CRASH = chocoT + 0.02;               // la India toca Asia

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
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, len, 14), color.isMaterial ? color : flat(color));
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.castShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r2 + w, r + w, len + w, 14), HULL));
  parent.add(m); return m;
}
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Montaña facetada: roca + capa de nieve (tronco de cono, cima en yTop). */
const ROCK_TEX = canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); const r = rng(41);
  for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#e2e2ea' : '#f2f2f6'; g.fillRect(0, i * H / 14, W, H / 14 + 1); }
  g.strokeStyle = '#d2d2de'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 22; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 30, y + 30 + r() * 50); g.lineTo(x + (r() - 0.5) * 40, y + 70 + r() * 60); g.stroke(); }
}, 4, 2);
const SNOW_TEX = canvasTex(512, 256, (g, W, H) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); const r = rng(43);
  g.strokeStyle = '#dde8f6'; g.lineWidth = 7; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 10, y + 20 + r() * 40); g.stroke(); }
  g.fillStyle = '#cfdcf0'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(r() * W, r() * H, 3 + r() * 4, 0, 7); g.fill(); }
}, 4, 1);
function peak(parent, x, yTop, z, { r = 6, h = 8, top = 0.25, seg = 9, snow = 0.42, rock = 0x8a8fa3, snowC = 0xf4f8ff, ry = 0, w = 0.04 } = {}) {
  const g = new THREE.Group(); g.position.set(x, yTop, z); g.rotation.y = ry; parent.add(g);
  const rg = new THREE.CylinderGeometry(top, r, h, seg); rg.translate(0, -h / 2, 0);
  const m = outlined(new THREE.Mesh(rg, flat(rock, { map: ROCK_TEX })), w); m.receiveShadow = true; g.add(m);
  const sh = h * snow, sr = top + (r - top) * snow + 0.05;
  const sg = new THREE.CylinderGeometry(top + 0.05, sr, sh, seg); sg.translate(0, -sh / 2 + 0.02, 0);
  const s = outlined(new THREE.Mesh(sg, flat(snowC, { map: SNOW_TEX })), w * 0.6); s.receiveShadow = true; g.add(s);
  // rocas que asoman en la nieve
  const rr = rng(Math.round(x * 7 + z * 3 + 50));
  for (let i = 0; i < seg; i++) { const a = (i + 0.2 + rr() * 0.6) / seg * PI * 2, yy = -sh * (0.35 + rr() * 0.5), rad = top + (r - top) * (-yy / h);
    const sz = 0.12 * r / 6 + rr() * 0.18 * r / 6; ell(g, rock, sz * 1.4, sz * 0.8, sz, Math.sin(a) * rad, yy, Math.cos(a) * rad, 0.02); }
  // lenguas de nieve que bajan por las caras
  for (let i = 0; i < seg; i += 2) { const a = (i + 0.5) / seg * PI * 2, yy = -sh - 0.3, rr = top + (r - top) * ((sh + 0.3) / h) + 0.02;
    const tg = new THREE.ConeGeometry(0.5 * (r / 6), 1.4 * (h / 8), 3); tg.rotateZ(PI); const tm = new THREE.Mesh(tg, flat(snowC)); tm.position.set(Math.sin(a) * rr, yy + 0.1, Math.cos(a) * rr); tm.rotation.set(-Math.atan((r - top) / h), a, 0, 'YXZ'); tm.receiveShadow = true; g.add(tm); }
  return g;
}
/** Cara simple (ojos con pupila, cejas, boca) para la India, Asia, el yak... */
function makeFace(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g);
  const eyes = [-1, 1].map(sd => {
    const e = new THREE.Group(); e.position.set(sd * 0.085 * s, 0.035 * s, 0); g.add(e);
    const round = new THREE.Group(); e.add(round); disc(round, 0.055 * s, INK, 0, 0, 0, 0.062 * s); disc(round, 0.044 * s, 0xffffff, 0, 0, 0.001, 0.051 * s);
    const pupil = disc(round, 0.022 * s, INK, 0, 0, 0.002, 0.026 * s); const sh = disc(pupil, 0.3, 0xffffff, 0.35, 0.4, 0.001); sh.scale.set(0.32, 0.3, 1);
    const dash = disc(e, 0.05 * s, INK, 0, 0, 0, 0.014 * s);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.038 * s, 0.012 * s, 6, 16, PI), INK); arc.position.y = -0.012 * s; e.add(arc);
    const brow = disc(e, 0.05 * s, INK, 0, 0.085 * s, 0.003, 0.012 * s);
    return { e, round, pupil, dash, arc, brow, sd };
  });
  const mouth = new THREE.Group(); mouth.position.set(0, -0.07 * s, 0.002); g.add(mouth);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.04 * s, 0.012 * s, 6, 16, PI), INK); smile.rotation.z = PI; smile.position.y = 0.02 * s; mouth.add(smile);
  const frown = new THREE.Mesh(new THREE.TorusGeometry(0.032 * s, 0.012 * s, 6, 16, PI), INK); frown.position.y = -0.02 * s; mouth.add(frown);
  const oh = new THREE.Group(); mouth.add(oh); disc(oh, 0.03 * s, INK, 0, 0, 0, 0.037 * s); disc(oh, 0.02 * s, 0x4f1626, 0, -0.003 * s, 0.001, 0.026 * s);
  const flatM = disc(mouth, 0.036 * s, INK, 0, 0, 0, 0.011 * s);
  const open = new THREE.Group(); mouth.add(open); open.position.y = 0.015 * s;
  open.add(new THREE.Mesh(new THREE.CircleGeometry(0.05 * s, 18, PI, PI), INK)); { const cv = new THREE.Mesh(new THREE.CircleGeometry(0.039 * s, 18, PI, PI), basic(0x4f1626)); cv.position.set(0, -0.004 * s, 0.001); open.add(cv); disc(open, 0.017 * s, 0xe8665c, 0, -0.028 * s, 0.002, 0.012 * s); }
  const teeth = new THREE.Mesh(new THREE.PlaneGeometry(0.06 * s, 0.012 * s), basic(0xffffff)); teeth.position.set(0, -0.009 * s, 0.003); open.add(teeth);
  const cheeks = [-1, 1].map(sd => disc(g, 0.024 * s, new THREE.MeshBasicMaterial({ color: 0xff5a5a, transparent: true, opacity: 0.4 }), sd * 0.135 * s, -0.035 * s, 0.001, 0.016 * s));
  const tmp = v3();
  return { g, set({ t = 0, mood = 'neutral', look = null, kk = 0 }) {
    const es = mood === 'surprised' ? 1.25 : 1, bl = blinkAt(t, kk);
    eyes.forEach(e => {
      e.round.visible = mood !== 'happy' && mood !== 'effort'; e.dash.visible = mood === 'effort'; e.arc.visible = mood === 'happy';
      e.e.scale.set(es, es * (e.round.visible ? Math.max(1 - 0.92 * bl, 0.08) : 1), 1);
      e.dash.rotation.z = mood === 'effort' ? -e.sd * 0.35 : 0;
      e.brow.visible = mood !== 'happy'; e.brow.position.y = (mood === 'surprised' ? 0.1 : 0.082) * s * (1 / es);
      e.brow.rotation.z = mood === 'effort' ? -e.sd * -0.4 : mood === 'worried' ? e.sd * 0.4 : mood === 'surprised' ? -e.sd * 0.15 : 0;
      if (look) { e.e.getWorldPosition(tmp); tmp.subVectors(look, tmp).normalize(); e.pupil.position.set(tmp.x * 0.014 * s, tmp.y * 0.014 * s, 0.002); } else e.pupil.position.set(0, 0, 0.002);
    });
    smile.visible = mood === 'neutral'; frown.visible = mood === 'worried'; oh.visible = mood === 'surprised'; flatM.visible = mood === 'effort'; open.visible = mood === 'happy';
  } };
}
/** Banderitas de oración en una cuerda de a hacia b (con caída), que flamean. */
const prayerSets = [];
function prayerFlags(a, b, n = 12, sag = 0.35, size = 0.2, parent = scene) {
  const cols = [0x3b82c4, 0xf4f6f9, 0xe0402a, 0x3f9a4a, 0xf2c230];
  const pts = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(v3().lerpVectors(a, b, u).add(V(0, -sag * 4 * u * (1 - u), 0))); }
  for (let i = 0; i < 24; i++) rod(parent, pts[i], pts[i + 1], 0.006, 0x3a3f4a, 0);
  const list = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, p = v3().lerpVectors(a, b, u).add(V(0, -sag * 4 * u * (1 - u), 0));
    const geo = new THREE.PlaneGeometry(size, size * 1.2); geo.translate(0, -size * 0.6, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: cols[i % 5], side: THREE.DoubleSide })); m.position.copy(p); m.castShadow = true;
    const o = new THREE.Mesh(new THREE.PlaneGeometry(size + 0.025, size * 1.2 + 0.025), basic(0x1e1428)); o.geometry.translate(0, -size * 0.6, -0.004); m.add(o);
    parent.add(m); list.push(m);
  }
  prayerSets.push(list); return list;
}
function flutterFlags(t) { prayerSets.forEach((list, j) => list.forEach((m, i) => { m.rotation.x = 0.35 + 0.25 * Math.sin(t * 5.5 + i * 0.9 + j); m.rotation.y = 0.3 * Math.sin(t * 4.1 + i * 1.3); m.rotation.z = 0.08 * Math.sin(t * 6 + i); })); }
/** Bandera de tela que flamea (vértices movidos cada cuadro). */
const flags = [];
function makeFlag(w = 0.7, h = 0.45, paint) {
  const g = new THREE.Group();
  rod(g, V(0, 0, 0), V(0, 1.9, 0), 0.02, 0xc9ced6, 0.012); ell(g, 0xffd23a, 0.04, 0.04, 0.04, 0, 1.92, 0, 0.01);
  const geo = new THREE.PlaneGeometry(w, h, 12, 4); geo.translate(w / 2, 0, 0);
  const cloth = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: canvasTex(256, 164, paint), side: THREE.DoubleSide })); cloth.position.y = 1.9 - h / 2; cloth.castShadow = true; g.add(cloth);
  const base = Float32Array.from(geo.attributes.position.array);
  flags.push({ geo, base, w }); return g;
}
function flutter(t) {
  flags.forEach((f, j) => { const p = f.geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = f.base[i * 3], y = f.base[i * 3 + 1], u = x / f.w;
    p.setZ(i, 0.09 * u * Math.sin(x * 9 - t * 10 + j) + 0.03 * u * Math.sin(y * 7 - t * 6)); p.setY(i, y - 0.04 * u * u); } p.needsUpdate = true; f.geo.computeVertexNormals(); });
}
const paintFlag = (g, W, H) => {
  g.fillStyle = '#ff7a1a'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(W * 0.18, H * 0.78); g.lineTo(W * 0.45, H * 0.22); g.lineTo(W * 0.58, H * 0.48); g.lineTo(W * 0.68, H * 0.36); g.lineTo(W * 0.86, H * 0.78); g.fill();
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(W * 0.78, H * 0.24, H * 0.09, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
};
/** Gorro de lana con pompón, sobre la cabeza de un toon. */
function beanie(toon, color, band = 0xf4f6f9) {
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.318, 28, 16, 0, PI * 2, 0, 1.18), flat(color)); outlined(cap, 0.018); cap.rotation.x = -0.18; toon.head.add(cap);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.045, 8, 28), flat(band)); rim.rotation.x = PI / 2 - 0.18; rim.position.set(0, 0.115, 0.02); outlined(rim, 0.012); toon.head.add(rim);
  ell(toon.head, band, 0.075, 0.075, 0.075, 0, 0.345, -0.05, 0.014);
}
function backpack(toon, color) { const g = new THREE.Group(); g.position.set(0, 0.86, -0.24); toon.root.add(g); block(g, color, -0.15, 0.15, -0.2, 0.2, 0.06, -0.1, 0.016); rod(g, V(-0.17, 0.25, -0.02), V(0.17, 0.25, -0.02), 0.045, 0x8a5a33, 0.01); return g; }
/** Flecha amarilla gorda (cono + palo) que apunta a +y. */
function arrowUp(parent, s = 1, color = 0xffd23a) {
  const g = new THREE.Group(); parent.add(g);
  const head = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.22 * s, 0.32 * s, 4), flat(color)), 0.02); head.position.y = 0.55 * s; head.rotation.y = PI / 4; g.add(head);
  const st = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.14 * s, 0.45 * s, 0.14 * s), flat(color)), 0.02); st.position.y = 0.2 * s; g.add(st);
  g.visible = false; return g;
}
function showArrow(g, k0, x, y, z, t, ph = 0, rz = 0) { g.visible = k0 > 0.01; if (!g.visible) return; g.position.set(x, y + 0.12 * Math.abs(Math.sin(t * 6 + ph)), z); g.scale.setScalar(Math.max(k0, 0.001)); g.rotation.z = rz; }

// viento con nieve (se usa en la cumbre)
const snowFx = Array.from({ length: 46 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.018 + (i % 3) * 0.01, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })); m.renderOrder = 4; scene.add(m); return { m, y0: -1.6 + ((i * 0.618) % 1) * 4.4, z: -1.2 + ((i * 0.37) % 1) * 3.2, sp: 1.6 + (i % 4) * 0.5, off: i * 0.73 }; });

// =====================================================================================
// CUMBRE (x = 0): la cima con nieve, mar de nubes abajo, banderitas, cartel de altura
// =====================================================================================
const gA = new THREE.Group(); scene.add(gA);
const SUM_R = 1.2;
{ const m = peak(gA, 0, 0, 0, { r: 9, h: 10, top: SUM_R, seg: 10, snow: 0.3, rock: 0x7f86a0 });
  // montículos de nieve y piedras en la cima
  const r = rng(4);
  for (let i = 0; i < 7; i++) { const a = r() * PI * 2, d = 0.3 + r() * 0.6; ell(gA, 0xffffff, 0.18 + r() * 0.15, 0.05 + r() * 0.04, 0.14 + r() * 0.1, Math.cos(a) * d, 0.02, Math.sin(a) * d * 0.6 - 0.3, 0.012); }
}
// montañas de fondo
peak(scene, 6.5, -2.0, -11, { r: 6, h: 9, top: 0.2, seg: 8, rock: 0x8f93ad, snow: 0.45 });
peak(scene, -7.5, -3.0, -13, { r: 6, h: 8, top: 0.2, seg: 7, rock: 0x9599b5, snow: 0.45 });
peak(scene, 1.5, -4.2, -20, { r: 7, h: 8, top: 0.2, seg: 8, rock: 0xa9acc6, snowC: 0xf7f9ff, snow: 0.4, w: 0.03 });
for (const [x, y, z, s] of [[-4, -1.9, -4, 1.6], [3.5, -2.3, -3, 1.8], [0, -2.9, -6, 2.2], [-7, -2.5, -7, 2.0], [7, -2.0, -8, 2.0], [-2.5, -3.4, 2.5, 1.3], [3, -3.6, 3, 1.3], [-6, 1.6, -14, 1.2], [5, 2.6, -15, 1.0]]) k.cloud(x, y, z, s);
prayerFlags(V(1.75, 1.95, -0.6), V(3.9, -2.4, 0.4), 10, 0.3, 0.2, gA);
prayerFlags(V(1.75, 1.95, -0.6), V(-2.8, -2.0, -1.2), 15, 0.45, 0.2, gA);
rod(gA, V(1.75, -0.9, -0.6), V(1.75, 2.0, -0.6), 0.03, 0x8a5a33, 0.012);
// cartel de altura (contador)
const altCv = document.createElement('canvas'); altCv.width = 512; altCv.height = 288; const altTex = new THREE.CanvasTexture(altCv); altTex.colorSpace = THREE.SRGBColorSpace;
let lastAlt = '';
function drawAlt(txt) { if (txt === lastAlt) return; lastAlt = txt; const g = altCv.getContext('2d'); g.fillStyle = '#1e1428'; g.fillRect(0, 0, 512, 288); g.fillStyle = '#9a6638'; g.fillRect(14, 14, 484, 260);
  g.fillStyle = '#7a4b2a'; for (let y = 70; y < 270; y += 52) g.fillRect(14, y, 484, 5);
  g.fillStyle = '#ffd23a'; g.fillRect(14, 14, 484, 70); g.fillStyle = '#1e1428'; g.font = '800 50px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ALTURA', 256, 52);
  g.fillStyle = '#ffffff'; g.font = '800 78px Montserrat'; g.lineWidth = 12; g.strokeStyle = '#1e1428'; g.lineJoin = 'round'; g.strokeText(txt, 256, 180); g.fillText(txt, 256, 180); altTex.needsUpdate = true; }
drawAlt('? m');
const altSign = new THREE.Group(); scene.add(altSign);
{ rod(altSign, V(-0.42, -0.95, 0), V(-0.42, 0.1, 0), 0.035, 0x7a4b2a, 0.012); rod(altSign, V(0.42, -0.95, 0), V(0.42, 0.1, 0), 0.035, 0x7a4b2a, 0.012);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.65), new THREE.MeshBasicMaterial({ map: altTex })); m.position.z = 0.04; altSign.add(m);
  block(altSign, 0x5a3a20, -0.6, 0.6, -0.34, 0.34, 0.035, -0.04, 0.014); }
// personajes de la cumbre
const climber = makeToon({ shirt: 0xe0402a, hair: null, detail: ['belt', 'buttons'] }); scene.add(climber.root); beanie(climber, 0x2f5fa8); backpack(climber, 0x3f8f6b);
const sherpa = makeToon({ shirt: 0xf2c230, hair: null, skin: 0xd9a77a, detail: ['belt', 'collar'], trim: 0xc8443a }); scene.add(sherpa.root); beanie(sherpa, 0xc8443a, 0xf2c230); backpack(sherpa, 0x7a4b2a);
const flagA = makeFlag(0.7, 0.45, paintFlag); scene.add(flagA);
const gps = new THREE.Group(); scene.add(gps);
{ rod(gps, V(0, 0, 0), V(0, 1.75, 0), 0.022, 0xdfe3ea, 0.012); for (const y of [0.35, 0.7, 1.05, 1.4]) rod(gps, V(0, y, 0), V(0, y + 0.17, 0), 0.026, 0xe0302a, 0.008);
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.08, 20), flat(0xf4f6f9)); outlined(dish, 0.014); dish.position.y = 1.8; gps.add(dish); ell(gps, 0x3a3f4a, 0.04, 0.03, 0.04, 0, 1.86, 0, 0.008); }
const gpsRings = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, depthWrite: false })); m.renderOrder = 6; m.visible = false; scene.add(m); return m; });
const arrowsA = [0, 1, 2, 3].map(() => arrowUp(scene, 1.6));
const puffA = k.puffs(5), puffA2 = k.puffs(4);
const sparkA = [0, 1, 2, 3, 4, 5].map(() => k.glyph('✦', '#fff1a8', 0.3));
const bangC = k.glyph('!', '#ffd23a', 0.5), bangS = k.glyph('!', '#ffd23a', 0.45);

// =====================================================================================
// MAPA (x = 40): océano, Asia arriba, la India viaja desde el sur
// =====================================================================================
const MW = 8, MH = 13;
const mapPx = (X, Y, W, H) => [(X + MW / 2) / MW * W, (MH / 2 - Y) / MH * H];
picture(scene, MW, MH, MX, 0, -0.05, (g, W, H) => {
  g.fillStyle = '#4aa2d8'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = 3; for (let x = 0; x < W; x += W / 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += H / 13) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const r = rng(9); g.strokeStyle = '#86cdef'; g.lineWidth = 6; g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const x = r() * W, y = H * 0.25 + r() * H * 0.75; g.beginPath(); g.arc(x, y, 14, PI * 1.15, PI * 1.85); g.stroke(); g.beginPath(); g.arc(x + 26, y, 14, PI * 1.15, PI * 1.85); g.stroke(); }
  // Asia (arriba), con Arabia a la izquierda e Indochina a la derecha
  const asia = [[-4, 6.5], [4, 6.5], [4, 1.2], [3.3, 1.0], [3.0, -0.2], [2.6, -0.9], [2.2, -0.2], [2.0, 0.8], [1.4, 1.35], [0.9, 1.55], [0.2, 1.5], [-0.6, 1.55], [-1.2, 1.4], [-1.8, 1.7], [-2.2, 1.2], [-2.6, 0.4], [-3.2, 0.1], [-3.5, 0.8], [-3.3, 1.6], [-4, 2.0]];
  g.beginPath(); asia.forEach(([X, Y], i) => { const [px, py] = mapPx(X, Y, W, H); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath();
  g.fillStyle = '#9ccf7a'; g.fill(); g.save(); g.clip();
  g.fillStyle = '#e3c98a'; for (const [X, Y, R] of [[-2.8, 2.6, 0.9], [-1.6, 4.2, 1.2], [1.5, 4.8, 1.0], [-3.2, 1.0, 0.5]]) { const [px, py] = mapPx(X, Y, W, H); g.beginPath(); g.ellipse(px, py, R / MW * W, R * 0.6 / MH * H, 0.3, 0, 7); g.fill(); }
  g.fillStyle = '#7fbf5f'; for (const [X, Y, R] of [[2.6, 2.4, 0.8], [0.6, 3.0, 0.6], [3.0, 0.2, 0.4]]) { const [px, py] = mapPx(X, Y, W, H); g.beginPath(); g.ellipse(px, py, R / MW * W, R * 0.7 / MH * H, -0.4, 0, 7); g.fill(); }
  g.restore();
  g.lineWidth = 12; g.strokeStyle = '#1e1428'; g.stroke();
  // Sri Lanka no (todavía no existe la India acá); Madagascar y un pedazo de África abajo a la izquierda
  g.beginPath(); for (const [i, [X, Y]] of [[-4, -1.5], [-3.3, -1.8], [-3.0, -3.0], [-3.4, -4.6], [-4, -5.2]].entries()) { const [px, py] = mapPx(X, Y, W, H); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.lineTo(0, H * 0.9); g.lineTo(0, H * 0.6); g.closePath(); g.fillStyle = '#c9b06a'; g.fill(); g.stroke();
  // rosa de los vientos
  { const [px, py] = mapPx(2.6, -4.6, W, H); g.fillStyle = '#ffffff'; g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.arc(px, py, 60, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#e0302a'; g.beginPath(); g.moveTo(px, py - 52); g.lineTo(px + 16, py); g.lineTo(px - 16, py); g.fill(); g.fillStyle = '#1e1428'; g.beginPath(); g.moveTo(px, py + 52); g.lineTo(px + 16, py); g.lineTo(px - 16, py); g.fill();
    g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillStyle = '#1e1428'; g.fillText('N', px, py - 72); }
  g.font = '800 40px Montserrat'; g.fillStyle = 'rgba(255,255,255,0.55)'; g.textAlign = 'center'; { const [px, py] = mapPx(0.4, -5.6, W, H); g.fillText('OCÉANO ÍNDICO', px, py); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 16; g.strokeRect(0, 0, W, H);
}, 1024);
// la India: pieza gruesa con cara
const INDIA_PTS = [[-0.95, 0.85], [-0.55, 1.1], [0.05, 0.98], [0.55, 1.12], [0.98, 0.78], [0.88, 0.38], [0.52, 0.08], [0.32, -0.42], [0.12, -0.92], [0.0, -1.18], [-0.16, -0.82], [-0.38, -0.32], [-0.62, 0.18], [-0.88, 0.46]];
const india = new THREE.Group(); scene.add(india);
{ const sh = new THREE.Shape(INDIA_PTS.map(p => new THREE.Vector2(p[0], p[1])));
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false }), flat(0xf0b04a)); m.castShadow = true; m.receiveShadow = true; india.add(m);
  k.stroke(india, INDIA_PTS, 0.06, true, 0.225);
  for (const [x, y, r] of [[-0.45, 0.65, 0.18], [0.55, 0.75, 0.16], [0.1, -0.5, 0.12], [-0.3, 0.1, 0.12]]) disc(india, r, 0x8fc46a, x, y, 0.224, r * 0.7);
  for (const [x, y, r] of [[0.35, 0.3, 0.14]]) disc(india, r, 0xe3c98a, x, y, 0.224, r * 0.7); }
const faceI = makeFace(india, 2.4); faceI.g.position.set(0.0, 0.42, 0.23);
const faceAs = makeFace(scene, 2.6); faceAs.g.position.set(MX + 0.75, 2.75, 0.0);
const trail = Array.from({ length: 14 }, () => { const m = disc(scene, 0.045, 0xffffff, 0, 0, 0.01); m.visible = false; return m; });
const wakes = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(m); return m; });
const miniPeaks = Array.from({ length: 8 }, (_, i) => { const g = new THREE.Group(); scene.add(g); const w = 0.17 + (i % 3) * 0.05, h = 0.32 + ((i * 3) % 4) * 0.08;
  k.poly(g, [[-w, 0], [w, 0], [0, h]], 0x8a8fa3, 0.035); const cap = k.poly(g, [[-w * 0.38, h * 0.62], [w * 0.38, h * 0.62], [0, h]], 0xffffff, 0.02); cap.position.z = 0.004; g.userData.h = h; g.visible = false; return g; });
const starsB = [0, 1, 2, 3, 4].map(() => k.glyph('✦', '#ffe14a', 0.32));
const puffB = k.puffs(6), puffB2 = k.puffs(5);
const mapBirds = []; k.birds([[MX, 4.8, 0], [MX, 5.6, 6]], 0.3);

// =====================================================================================
// CORTE DE LA TIERRA (x = 80): placa India (izq.) empuja a la placa de Asia (der.); en el medio la corteza se arruga
// =====================================================================================
const strata = (tint) => canvasTex(256, 512, (g, W, H) => {
  const cols = ['#d9b27a', '#c08a54', '#e8cf9a', '#a8744a', '#cfa36a', '#b98a5e', '#e0c08a', '#9c6a44'];
  const n = 16; for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(0, i * H / n, W, H / n + 1); }
  g.strokeStyle = 'rgba(30,20,40,0.35)'; g.lineWidth = 3; for (let i = 1; i < n; i++) { g.beginPath(); for (let x = 0; x <= W; x += 16) g.lineTo(x, i * H / n + 3 * Math.sin(x * 0.05 + i)); g.stroke(); }
  const r = rng(21); g.fillStyle = 'rgba(30,20,40,0.25)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * 4, 0, 7); g.fill(); }
  if (tint) { g.fillStyle = tint; g.fillRect(0, 0, W, H); }
});
// cielo de fondo y montañas lejanas, magma abajo
for (const [x, y, s] of [[-3, 5.2, 1], [1.5, 6.0, 0.9], [3.5, 4.6, 0.8], [-1, 7, 0.7]]) k.cloud(CX + x, y, -6, s);
k.birds([[CX, 4.2, 0], [CX + 1, 5.0, 5]], -4);
const magma = block(scene, 0xff6a2a, CX - 9, CX + 9, -5.2, -3.0, 1.0, -1.0, 0.03);
const lavaBlobs = Array.from({ length: 10 }, (_, i) => { const m = disc(scene, 0.12 + (i % 3) * 0.06, 0xffc23a, 0, 0, 1.012); return m; });
const plateI = new THREE.Group(); scene.add(plateI); plateI.position.x = CX - 1.5;
block(plateI, flat(0xffd2a0, { map: strata('rgba(255,150,60,0.18)') }), -6, 0, -3, 0, 1.0, -1.0, 0.03);
block(plateI, 0x7fc24f, -6, 0, 0, 0.12, 1.0, -1.0, 0.02);
const faceP = makeFace(plateI, 4.0); faceP.g.position.set(-0.75, -1.15, 1.012);
for (const x of [-4.8, -3.6, -2.4]) { const tr = k.tree(CX + x, -0.2, { h: 1.4, pine: true, leaf: 0x3f8f5a }); plateI.attach(tr); }
const plateA = new THREE.Group(); scene.add(plateA); plateA.position.x = CX + 1.5;
block(plateA, flat(0xd6e8c0, { map: strata('rgba(80,160,90,0.16)') }), 0, 6, -3, 0, 1.0, -1.0, 0.03);
block(plateA, 0x7fc24f, 0, 6, 0, 0.12, 1.0, -1.0, 0.02);
const faceQ = makeFace(plateA, 4.0); faceQ.g.position.set(0.8, -1.15, 1.012);
for (const x of [2.6, 3.8, 5.0]) { const tr = k.tree(CX + 1.5 + x, -0.2, { h: 1.3, leaf: 0x6dbb58 }); plateA.attach(tr); }
// la corteza del medio (se deforma)
const FW = 3.0;
const foldGeo = new THREE.BoxGeometry(FW, 3, 2, 90, 16, 1); foldGeo.translate(0, -1.5, 0);
const foldBase = Float32Array.from(foldGeo.attributes.position.array);
const foldMesh = new THREE.Mesh(foldGeo, flat(0xffffff, { map: strata() })); foldMesh.position.set(CX, 0, 0); foldMesh.castShadow = true; foldMesh.receiveShadow = true; scene.add(foldMesh);
const foldHull = new THREE.Mesh(foldGeo, HULL); foldHull.scale.set(1.012, 1.008, 1.02); foldMesh.add(foldHull);
const PEAKS = [[-0.78, 0.75, 0.28], [-0.42, 1.35, 0.32], [0.0, 2.15, 0.42], [0.42, 1.55, 0.32], [0.78, 0.85, 0.28]];
let growE = 0;
function fold(u) { let h = 0; PEAKS.forEach(([u0, hh, w], i) => { const d = Math.abs(u - u0) / w; if (d < 1) h = Math.max(h, (hh + (i === 2 ? growE : 0)) * (1 - d) ** 1.25); }); return h * (1 + 0.04 * Math.sin(u * 37)); }
const foldState = { A: 0, comp: 0 };
function updateFold(A, comp) {
  if (Math.abs(A - foldState.A) < 1e-4 && Math.abs(comp - foldState.comp) < 1e-4 && !foldState.dirty) return; foldState.A = A; foldState.comp = comp; foldState.dirty = false;
  const p = foldGeo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x0 = foldBase[i * 3], y0 = foldBase[i * 3 + 1]; const u = x0 / (FW / 2), hf = (y0 + 3) / 3;
    p.setX(i, FW / 2 - (FW / 2 - x0) * (1 - 0.15 * comp)); p.setY(i, y0 + A * fold(u) * hf); }
  p.needsUpdate = true; foldGeo.computeVertexNormals(); foldGeo.computeBoundingSphere();
}
const peakPos = (i, out = v3()) => { const u = PEAKS[i][0], x0 = u * FW / 2; return out.set(CX + FW / 2 - (FW / 2 - x0) * (1 - 0.15 * foldState.comp), foldState.A * fold(u), 0); };
const caps = PEAKS.map(([u, hh, w], i) => { const g = new THREE.Group(); scene.add(g); const ch = 0.38 + 0.08 * (i === 2), cw = ch * (w * 1.5) / (hh * 1.25) * 1.05;
  const pts = [[-cw, -ch], [-cw * 0.5, -ch * 0.8], [-cw * 0.25, -ch * 0.95], [0, -ch * 0.75], [cw * 0.3, -ch * 0.95], [cw * 0.6, -ch * 0.8], [cw, -ch], [0, 0]];
  const shp = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: 2.04, bevelEnabled: false }), flat(0xf8fbff)); m.position.z = -1.02; m.castShadow = true; g.add(m);
  k.stroke(g, pts, 0.035, true, 1.03); g.visible = false; return g; });
const pushArrows = [0, 1, 2].map(() => { const g = arrowUp(scene, 1.5, 0xffd23a); return g; });
const pushArrowsA = [0, 1].map(() => arrowUp(scene, 1.2, 0xff8a3a));
const puffC = k.puffs(6), puffC2 = k.puffs(6);
// regla gigante junto al Everest
const ruler = new THREE.Group(); scene.add(ruler);
{ block(ruler, 0xffd23a, -0.14, 0.14, 0, 3.4, 0.05, -0.05, 0.018);
  picture(ruler, 0.26, 3.36, 0, 1.7, 0.052, (g, W, H) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428';
    for (let i = 0; i <= 168; i++) { const y = H - i * H / 168, L = i % 10 === 0 ? W * 0.62 : i % 5 === 0 ? W * 0.42 : W * 0.24; g.fillRect(0, y - 1.5, L, 3); } }, 128); }
const marker = new THREE.Group(); scene.add(marker);
{ k.poly(marker, [[0, 0], [0.22, 0.12], [0.22, -0.12]], 0xe0302a, 0.03); }
const miniG = new THREE.Group(); miniG.scale.setScalar(0.3); scene.add(miniG);
const mini = makeToon({ shirt: 0xe0402a, hair: null, detail: ['belt'] }); miniG.add(mini.root); beanie(mini, 0x2f5fa8);
const flagMini = makeFlag(0.7, 0.45, paintFlag); miniG.add(flagMini);
const lupaTxt = null;

// =====================================================================================
// VALLE DEL RÍO ARUN (x = 120): la montaña al fondo, el río que corre y se lleva la tierra, campamento base
// =====================================================================================
surface(scene, tex.grass({ base: '#a9b878', blade: '#8a9a5c', light: '#c4cf92', seed: 31 }, 14, 10), 40, 30, RX, 0.001, 0, true);
hills(scene, RX, -7.5, [[-7, 4, 0x9aa870], [0, 3.2, 0x8f9e66], [7, 4.2, 0x9aa870]]);
for (const [x, y, s] of [[-5, 9.5, 1.2], [4.5, 10.5, 1.0], [-1.5, 12, 0.9], [6, 7.5, 0.8], [-6.5, 6.8, 0.9]]) k.cloud(RX + x, y, -12, s);
k.birds([[RX, 6.5, 0], [RX + 2, 7.4, 5], [RX - 2, 5.9, 9]], -6);
const gM = new THREE.Group(); scene.add(gM); gM.position.set(RX, 0, -10);
peak(gM, 0, 10, 0, { r: 7, h: 12, top: 0.25, seg: 9, snow: 0.5, rock: 0x7f86a0 });
peak(gM, -5.2, 6.5, -1.2, { r: 4.8, h: 8.5, top: 0.2, seg: 8, snow: 0.45, rock: 0x8f93ad });
peak(gM, 5.0, 7.2, -0.8, { r: 5, h: 9, top: 0.2, seg: 8, snow: 0.45, rock: 0x8a90aa });
const flagM = makeFlag(0.7, 0.45, paintFlag); flagM.scale.setScalar(0.9); flagM.position.set(0, 10, 0.1); gM.add(flagM);
const RA = -0.35, RD = V(Math.cos(RA), 0, -Math.sin(RA)), RN = V(-RD.z, 0, RD.x), RZ0 = 0.6;
const riverP = (s, off, out = v3()) => out.set(RX + RD.x * s + RN.x * off, 0, RZ0 + RD.z * s + RN.z * off);
const waterTex = canvasTex(256, 128, (g, W, H) => { g.fillStyle = '#3f9fd6'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7fd0f0'; g.lineWidth = 6; g.lineCap = 'round'; const r = rng(17); for (let i = 0; i < 22; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + r() * 30, y); g.stroke(); } g.fillStyle = '#5ab4e4'; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10); }, 8, 1);
const riverG = new THREE.Group(); riverG.rotation.y = RA; riverG.position.set(RX, 0.02, RZ0); scene.add(riverG);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 2.0), new THREE.MeshLambertMaterial({ map: waterTex })); m.rotation.x = -PI / 2; m.receiveShadow = true; riverG.add(m);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(26, 0.07), INK); e.rotation.x = -PI / 2; e.position.set(0, 0.002, s * 1.0); riverG.add(e); } }
// orillas: piedras y paredón de tierra del lado de atrás (el que se come el río)
{ const r = rng(23);
  for (let s = -9; s < 9; s += 0.45) { const p = riverP(s, 1.2 + r() * 0.25); const sz = 0.12 + r() * 0.12; ell(scene, [0x9f9a8a, 0x8d8a9e, 0xb0a993][Math.floor(r() * 3)], sz * 1.4, sz, sz, p.x, sz * 0.5, p.z, 0.014); }
  for (let s = -9; s < 9; s += 0.62) { if (Math.abs(s + 0.2) < 1.3) continue; const p = riverP(s, -1.35); const g = new THREE.Group(); g.position.copy(p); g.rotation.y = RA + (r() - 0.5) * 0.3; scene.add(g); const hh = 0.35 + r() * 0.4; block(g, [0xa8744a, 0x9c6a44, 0xb98a5e][Math.floor(r() * 3)], -0.33, 0.33, 0, hh, 0.3, -0.3, 0.018); block(g, 0x7fae5a, -0.34, 0.34, hh, hh + 0.06, 0.31, -0.31, 0.012); } }
const chunks = [-1.0, -0.25, 0.5].map((s, i) => { const g = new THREE.Group(); scene.add(g); block(g, [0xb98a5e, 0xa8744a, 0x9c6a44][i], -0.2, 0.2, -0.17, 0.17, 0.18, -0.18, 0.016); block(g, 0x7fae5a, -0.21, 0.21, 0.17, 0.21, 0.19, -0.19, 0.01); g.userData.s = s; return g; });
const pebbles = Array.from({ length: 14 }, (_, i) => ell(scene, [0x8a6a4a, 0x9f9a8a, 0x7a5a3a][i % 3], 0.07 + (i % 3) * 0.025, 0.05, 0.06, 0, 0, 0, 0.012));
const splashes = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.renderOrder = 4; m.visible = false; scene.add(m); return m; });
const puffD = k.puffs(5), puffD2 = k.puffs(5), puffD3 = k.puffs(5);
// campamento base: carpas, banderitas
function tent(x, z, color, ry = 0, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); scene.add(g);
  const shp = new THREE.Shape([new THREE.Vector2(-0.55, 0), new THREE.Vector2(0.55, 0), new THREE.Vector2(0, 0.75)]);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: 1.2, bevelEnabled: false }), flat(color)); m.position.z = -0.6; m.castShadow = true; m.receiveShadow = true; g.add(m);
  k.stroke(g, [[-0.55, 0], [0.55, 0], [0, 0.75]], 0.035, true, 0.605);
  const door = k.poly(g, [[-0.2, 0], [0.2, 0], [0, 0.42]], 0x2b2f3a, 0.02); door.position.z = 0.607; return g;
}
tent(RX - 3.4, -3.2, 0xff7a1a, 0.3); tent(RX - 2.1, -3.9, 0xf2c230, -0.2); tent(RX + 3.1, -3.4, 0x3b82c4, -0.3); tent(RX + 4.4, -4.1, 0xff7a1a, 0.2, 0.9);
for (const [x, z] of [[RX - 4.2, -2.4], [RX - 0.3, -4.6], [RX + 2.0, -4.6], [RX + 5.2, -2.6]]) rod(scene, V(x, 0, z), V(x, 1.9, z), 0.03, 0x8a5a33, 0.012);
prayerFlags(V(RX - 4.2, 1.9, -2.4), V(RX - 0.3, 1.9, -4.6), 12, 0.45, 0.17);
prayerFlags(V(RX + 2.0, 1.9, -4.6), V(RX + 5.2, 1.9, -2.6), 10, 0.4, 0.17);
for (const [x, z, s] of [[RX - 5.5, -1.0, 0.5], [RX + 5.8, 0.2, 0.6], [RX - 4.5, 3.2, 0.4], [RX + 4.6, 3.6, 0.45]]) ell(scene, 0x8d8a9e, s * 1.3, s, s, x, s * 0.5, z, 0.02);
// yak
function makeYak() {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body);
  ell(body, 0x4a3426, 0.55, 0.36, 0.32, 0, 0.78, 0, 0.022); ell(body, 0x3a281c, 0.58, 0.18, 0.34, 0, 0.52, 0, 0.018);
  ell(body, 0x4a3426, 0.22, 0.24, 0.26, 0.28, 1.02, 0, 0.018);
  const head = new THREE.Group(); head.position.set(0.62, 0.84, 0); body.add(head);
  ell(head, 0x4a3426, 0.2, 0.19, 0.19, 0, 0, 0, 0.018); ell(head, 0xc9a27a, 0.1, 0.09, 0.12, 0.14, -0.08, 0, 0.014); ell(head, 0x3a281c, 0.14, 0.06, 0.16, -0.04, 0.16, 0, 0.012);
  for (const s of [-1, 1]) { rod(head, V(0, 0.12, s * 0.14), V(0.02, 0.24, s * 0.3), 0.03, 0xf4f1e8, 0.01, 0.012); }
  const face = makeFace(head, 1.3); face.g.position.set(0.06, 0.04, 0.19); face.g.rotation.y = 0.55;
  const legs = [[0.36, 0.2], [0.36, -0.2], [-0.36, 0.2], [-0.36, -0.2]].map(([x, z]) => { const lg = new THREE.Group(); lg.position.set(x, 0.55, z); body.add(lg); rod(lg, V(0, 0, 0), V(0, -0.52, 0), 0.06, 0x3a281c, 0.014); ell(lg, 0x23262d, 0.07, 0.04, 0.07, 0, -0.53, 0, 0.01); return lg; });
  const tail = new THREE.Group(); tail.position.set(-0.55, 0.85, 0); body.add(tail); ell(tail, 0x3a281c, 0.05, 0.2, 0.05, -0.04, -0.15, 0, 0.012);
  return { g, body, head, legs, tail, face };
}
const yak = makeYak();
// bote con carga
const boat = new THREE.Group(); scene.add(boat);
block(boat, 0xc8553d, -0.65, 0.65, -0.3, 0.12, 0.3, -0.3, 0.02); for (const z of [0.29, -0.29]) block(boat, 0xf4f1e8, -0.67, 0.67, 0.12, 0.2, z + 0.03, z - 0.03, 0.012); for (const x of [-0.64, 0.64]) block(boat, 0xf4f1e8, x - 0.03, x + 0.03, 0.12, 0.2, 0.32, -0.32, 0.012); k.plane(boat, 0x9a6638, 1.22, 0.54, 0, 0.122, 0, true); for (let i = 0; i < 4; i++) k.plane(boat, 0x7a4b2a, 1.22, 0.02, 0, 0.124, -0.2 + i * 0.13, true);
const sacks = [0, 1, 2].map(i => { const g = new THREE.Group(); scene.add(g); ell(g, [0xc9a86a, 0xb9955a, 0xd8b878][i], 0.17, 0.15, 0.15, 0, 0.15, 0, 0.016); rod(g, V(0, 0.27, 0), V(0, 0.34, 0), 0.04, 0x8a5a33, 0.01); return g; });
const SACK0 = [[-0.05, 0.12, 0.08], [0.25, 0.12, -0.06], [0.5, 0.12, 0.08]];
const sherpaB = makeToon({ shirt: 0x3f8f6b, hair: null, skin: 0xd9a77a, detail: ['belt', 'collar'], trim: 0xf2c230 }); scene.add(sherpaB.root); beanie(sherpaB, 0xf2c230, 0xc8443a);
const boatRings = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 36), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.renderOrder = 4; scene.add(m); return m; });
// científica con tablilla
const sci = makeToon({ shirt: 0xf4f6f9, hair: 0x6b4a2a, detail: ['collar', 'buttons'], trim: 0xdfe3ea }); scene.add(sci.root);
const clip = new THREE.Group(); scene.add(clip); block(clip, 0x9a6638, -0.1, 0.1, -0.13, 0.13, 0.01, -0.01, 0.01); k.plane(clip, 0xffffff, 0.16, 0.18, 0, -0.01, 0.012); block(clip, 0x9aa0a8, -0.04, 0.04, 0.11, 0.14, 0.02, -0.02, 0.006);
const bigArrowsD = [0, 1, 2].map(() => arrowUp(scene, 2.6));
const boatArrows = [0, 1].map(() => arrowUp(scene, 0.8));
k.walker({ toon: { shirt: 0xc8443a, hair: 0x1e1a18, skin: 0xd9a77a, detail: ['belt'] }, cx: RX - 1.2, z: -2.7, speed: 0.55, off: 1, dir: 1, span: 6 });
const bangD = k.glyph('!', '#ffd23a', 0.5), bangE = k.glyph('!', '#ffd23a', 0.45), okD = k.glyph('✓', '#59c36a', 0.5);

// =====================================================================================
// posar todo en el instante t
// =====================================================================================
const T = { tmp: v3(), tmp2: v3(), hC: v3(), hS: v3(), hX: v3(), hB: v3(), ep: v3(), river: v3() };
const liftA = t => 0.22 * back(lin(t, crecT, crecT + 0.4)) + 0.25 * back(lin(t, tod2T, tod2T + 0.4));
const slopeY = x => x < -SUM_R ? -(-SUM_R - x) * 1.28 : 0;

function poseSummit(t) {
  const on = t < c[2] + 0.1 || t >= c[9] - 0.1;
  [climber.root, sherpa.root, flagA, gps, altSign].forEach(o => { o.visible = on; }); snowFx.forEach(s => { s.m.visible = on; }); gpsRings.forEach(m => { m.visible = false; });
  if (!on) return;
  const L = liftA(t), end = t >= c[9] - 0.1; gA.position.y = L;
  // alpinista: sube la última cuesta, levanta la bandera y la clava
  const walking = !end && t < WALK;
  const w = walking ? go(t, 0, WALK, -1.5, -0.45, 0.42) : { x: -0.45, face: 0.35 };
  const cx = w.x, cy = slopeY(cx) + L;
  const raise = lin(t, WALK, altaT), plant = lin(t, altaT + 0.05, PLANT);
  let hl, wl = 1;
  if (end) hl = V(cx - 0.4, 1.95 + L + 0.08 * Math.sin(t * 9), 0.25);
  else if (t < WALK) hl = V(cx + 0.05, cy + 1.2, 0.3);
  else if (t < altaT + 0.05) hl = V(lerp(cx + 0.05, cx - 0.35, raise), cy + lerp(1.2, 2.05, back(raise)), 0.3);
  else if (t < PLANT + 0.15) hl = V(lerp(cx - 0.35, -0.9, plant), lerp(2.05, 1.2, plant * plant) + L, 0.25);
  else { hl = V(cx - 0.4, 1.9 + L + 0.08 * Math.sin(t * 9), 0.25); }
  const cheer = end || t > PLANT + 0.15;
  const hr = cheer ? V(cx + 0.38, 1.95 + L + 0.08 * Math.sin(t * 9 + 1), 0.25) : walking ? undefined : V(cx + 0.3, cy + 1.1, 0.3);
  const lookC = end ? V(-0.3, 1.4 + L, 6) : t < WALK ? V(cx + 1.5, cy + 1.0, 2.5) : t > mideT && t < metrosT ? V(-0.1, 2.0 + L, 3.5) : V(-0.2, 1.5 + L, 4);
  climber.pose(alive({ ...w, x: cx, z: 0.25, y: cy + (end ? hop(t, tod2T + 0.05, 0.2) : Math.max(hop(t, PLANT + 0.1, 0.18), hop(t, crecT + 0.02, 0.22))), lean: walking ? 0.22 : 0,
    squash: (walking ? 1 : settle(t, crecT + 0.4, 0.14)) * breathe(t), blink: blinkAt(t, 0.3), look: lookC, handL: hl, wL: wl, handR: hr, wR: hr ? 1 : 0,
    ...(end ? moodAt(t, [[0, 'happy'], [tod2T, 'surprised'], [tod2T + 0.6, 'happy']]) : moodAt(t, [[0, 'effort'], [WALK, 'neutral'], [PLANT, 'happy'], [crecT, 'surprised'], [crecT + 0.7, 'happy'], [mideT, 'neutral'], [metrosT, 'surprised'], [metrosT + 0.5, 'happy']])) }, t, 0.4));
  // bandera: en la mano hasta que se clava
  if (!end && t < PLANT) { climber.hand(0, T.tmp); flagA.position.set(T.tmp.x, T.tmp.y - 1.1, T.tmp.z - 0.05); flagA.rotation.set(0, 0, 0.12 * (1 - raise)); }
  else { flagA.position.set(-0.95, 0.02 + L, 0.2); flagA.rotation.set(0, 0, 0); }
  puffA(t, PLANT, -0.95, 0.25, -1, 0.05 + L); puffA2(t, PLANT, -0.95, 0.25, 1, 0.05 + L);
  climber.head.getWorldPosition(T.hC);
  // sherpa con la antena de medición
  const sx = 0.72, wave = !end && t > 1.2 && t < crecT;
  sherpa.pose(alive({ x: sx, z: 0.05, face: -0.4, y: L + (end ? hop(t, tod2T + 0.12, 0.18) : Math.max(hop(t, crecT + 0.08, 0.2), hop(t, dosT, 0.12))), squash: settle(t, crecT + 0.45, 0.12) * breathe(t, 2), blink: blinkAt(t, 1.4),
    look: end ? V(0.4, 1.4 + L, 6) : t > medT - 0.2 && t < dosT ? V(1.1, 2.3 + L, 0.4) : wave ? V(cx, 1.4 + L, 1.5) : V(0.8, 1.5 + L, 4),
    handR: V(1.05, 1.22 + L, 0.3), wR: 1, handL: wave || end ? V(sx - 0.38, 1.85 + L + 0.1 * Math.sin(t * 11), 0.35) : talk(t, sx, 0.05, -1, 1), wL: 1,
    ...(end ? moodAt(t, [[0, 'happy']]) : moodAt(t, [[0, 'neutral'], [PLANT, 'happy'], [crecT, 'surprised'], [crecT + 0.7, 'happy'], [medT, 'neutral'], [dosT, 'happy']])) }, t, 2.1));
  gps.position.set(1.08, 0.02 + L, 0.32); gps.rotation.z = 0.04 * Math.sin(t * 1.3);
  sherpa.head.getWorldPosition(T.hS);
  if (!end && t > medT) gpsRings.forEach((m, i) => { const u = ((t - medT) * 1.1 + i / 3) % 1; m.visible = t < c[2]; m.position.set(1.08, 1.9 + L, 0.32); m.scale.setScalar(0.1 + 0.6 * u); m.material.opacity = 0.9 * (1 - u); });
  // cartel de altura
  const sg = end ? 1 : popIn(t, mideT - 0.25, END + 5);
  altSign.visible = sg > 0.01; altSign.scale.setScalar(Math.max(sg, 0.001)); altSign.position.set(0.3, (end ? 2.2 : 2.75) + L + 0.03 * Math.sin(t * 2), -0.75); altSign.rotation.z = 0.03 * Math.sin(t * 1.6);
  if (end || t > metrosT + 0.1) drawAlt('8.848,86 m');
  else if (t > ochoT - 0.05) { const v = 8848.86 * (1 - (1 - prog(t, ochoT - 0.05, metrosT + 0.1)) ** 2); const s = v.toFixed(2).replace('.', ','), [a, b] = s.split(','); drawAlt(`${a.length > 3 ? a.slice(0, -3) + '.' + a.slice(-3) : a},${b} m`); }
  else drawAlt('? m');
  // la montaña sube: flechas a los costados
  const ar = end ? popIn(t, tod2T - 0.1, END + 5) : popIn(t, crecT - 0.1, c[2] + 0.2);
  arrowsA.forEach((g, i) => showArrow(g, ar, [-2.5, 2.6, -3.9, 4.0][i], [-1.5, -1.7, -3.0, -3.3][i] + L, [2.6, 2.5, 2.4, 2.2][i], t, i));
  sparkA.forEach((m, i) => { const kk = (end ? popIn(t, crecerT - 0.4, END + 5) : popIn(t, PLANT, crecT)) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); k.glyphAt(m, T.tmp2.set(-0.95, 1.95 + L, 0.2), [-0.45, 0.25, -0.5, 0.3, -0.15, 0.1][i], [0.3, 0.45, -0.1, 0.2, 0.55, 0.62][i], Math.max(kk, 0), t * 1.5 + i); });
  k.glyphAt(bangC, T.hC, 0.35, 0.5, end ? popIn(t, tod2T, tod2T + 1.2) : popIn(t, crecT, crecT + 1.1), 0.1 * Math.sin(t * 7));
  k.glyphAt(bangS, T.hS, -0.3, 0.52, end ? 0 : popIn(t, crecT + 0.05, crecT + 1.1), 0.1 * Math.sin(t * 7));
  snowFx.forEach(s => { const u = ((t * s.sp + s.off) % 9); s.m.position.set(-4.5 + u, s.y0 + 0.25 * Math.sin(t * 2 + s.off) + L, s.z); });
}

const iy = t => lerp(-4.6, 0.4, lin(t, c[2] + 0.3, CRASH) ** 1.3);
function poseMap(t) {
  const on = t >= c[2] - 0.1 && t < CUT0 + 0.1;
  india.visible = on; faceAs.g.visible = on; trail.forEach(m => { m.visible = false; }); wakes.forEach(m => { m.visible = on; }); miniPeaks.forEach(g => { g.visible = false; });
  if (!on) return;
  const y = iy(t), crashed = t > CRASH;
  const shake = crashed ? 0.05 * Math.exp(-5 * (t - CRASH)) * Math.sin(50 * (t - CRASH)) : 0;
  const sq = crashed ? settle(t, CRASH, 0.16) : 1;
  india.position.set(MX + shake + 0.05 * Math.sin(t * 2.2) * (crashed ? 0 : 1), y + (crashed ? 0.04 * prog(t, CRASH, CRASH + 1) : 0), 0.02);
  india.rotation.z = crashed ? 0.02 * Math.sin(t * 3) : 0.07 * Math.sin(t * 2.6); india.scale.set(1 / Math.sqrt(sq), sq, 1);
  faceI.set({ t, mood: crashed ? (t < CRASH + 0.5 ? 'surprised' : 'effort') : t > indiaT - 0.2 ? 'happy' : 'neutral', look: crashed ? V(MX + 0.6, 3, 3) : V(MX, y + 3, 4), kk: 0.3 });
  faceAs.set({ t, mood: t > CRASH - 0.25 ? (t < asiaT + 0.4 ? 'surprised' : 'worried') : t > norteT ? 'worried' : 'neutral', look: V(MX, y + 0.4, 3), kk: 1.1 });
  faceAs.g.position.set(MX + 0.75 + (crashed ? 0.03 * Math.sin(50 * (t - CRASH)) * Math.exp(-5 * (t - CRASH)) : 0), 2.75, 0.0);
  trail.forEach((m, i) => { const ty = y - 1.3 - i * 0.32; m.visible = ty > -6 && t > c[2] + 0.4; m.position.set(MX + 0.02 * Math.sin(i), ty, 0.0); m.scale.setScalar(0.045 * (1 - i / 16)); });
  wakes.forEach((m, i) => { const u = ((t * 1.3 + i / 6) % 1), s = i % 2 ? 1 : -1; m.position.set(MX + s * (0.35 + 0.5 * u), y - 1.0 - 0.6 * u, 0.0); m.rotation.z = s * 0.9; m.material.opacity = crashed ? 0 : 0.85 * (1 - u); m.scale.x = 0.6 + u; });
  miniPeaks.forEach((g, i) => { const kk = back(lin(t, CRASH + 0.05 + i * 0.06, CRASH + 0.35 + i * 0.06)); g.visible = kk > 0.01; g.position.set(MX - 0.95 + i * 0.27, 1.42 + 0.02 * Math.sin(i * 2), 0.06 + (i % 2) * 0.01); g.scale.set(1, Math.max(kk, 0.001) * (1 + 0.04 * Math.sin(t * 4 + i)), 1); });
  starsB.forEach((m, i) => { const kk = popIn(t, CRASH, CUT0); const a = t * 3 + i * PI * 0.4; k.glyphAt(m, T.tmp.set(MX, 1.5, 0.1), Math.cos(a) * 1.0, Math.sin(a) * 0.3 + 0.2, kk, t * 3); });
  puffB(t, CRASH, MX - 0.4, 0.3, -1, 1.45); puffB2(t, CRASH, MX + 0.4, 0.3, 1, 1.45);
}

function poseCut(t) {
  const on = t >= CUT0 - 0.1 && t < c[5] + 0.1;
  [plateI, plateA, foldMesh, ruler, marker, miniG].forEach(o => { o.visible = on; }); caps.forEach(g => { g.visible = false; }); lavaBlobs.forEach(m => { m.visible = on; });
  if (!on) return;
  // la India empuja dos veces: el choque y el empujón que sigue
  const comp = 0.7 * prog(t, arrT - 0.3, himT) + 0.3 * prog(t, empT - 0.4, milimT);
  const A = 0.04 + 0.96 * prog(t, arrT - 0.25, himT - 0.1);
  const g2 = 0.28 * prog(t, milimT - 0.1, milimT + 0.5); if (Math.abs(g2 - growE) > 1e-4) { growE = g2; foldState.dirty = true; }
  updateFold(A, comp);
  const pushing = t > arrT - 0.3 && t < himT || t > empT - 0.4 && t < milimT + 0.3;
  const sh = 0.015 * Math.sin(t * 30) * (pushing ? 1 : 0);
  plateI.position.set(CX - FW / 2 + 0.45 * comp + sh, 0, 0);
  faceP.set({ t, mood: pushing ? 'effort' : t > himT ? 'happy' : 'neutral', look: V(CX, 1, 4), kk: 0.2 });
  faceQ.set({ t, mood: pushing ? 'worried' : t > himT + 0.4 && t < empT - 0.4 ? 'surprised' : 'neutral', look: V(CX - 1, 0.5, 4), kk: 1.3 });
  pushArrows.forEach((g, i) => { const kk = !pushing ? 0 : t < himT ? back(lin(t, arrT - 0.3 + i * 0.08, arrT + i * 0.08)) : back(lin(t, empT - 0.4 + i * 0.08, empT - 0.1 + i * 0.08));
    showArrow(g, kk, CX - 2.9 + i * 0.75 + 0.45 * comp + 0.15 * Math.sin(t * 8 + i), -2.35 - (i % 2) * 0.35, 1.25, 0, i, -PI / 2); });
  pushArrowsA.forEach((g, i) => { const kk = pushing ? back(lin(t, arrT, arrT + 0.3)) : 0; showArrow(g, kk, CX + 2.1 + i * 0.8 - 0.12 * Math.sin(t * 8 + i), -2.2 + i * 0.6, 1.25, 0, i, PI / 2); });
  caps.forEach((g, i) => { const kk = back(lin(t, himT - 0.15 + i * 0.07, himT + 0.15 + i * 0.07)); g.visible = kk > 0.01; peakPos(i, g.position); g.position.y += 0.005; g.scale.set(Math.max(kk, 0.001), Math.max(kk, 0.001) * clamp01(A), 1); });
  puffC(t, arrT + 0.1, CX - 1.1, 1.2, -1, 0.2); puffC2(t, empT, CX - 1.0, 1.2, -1, 0.2);
  lavaBlobs.forEach((m, i) => { const u = (t * 0.25 + i * 0.137) % 1; m.position.set(CX - 6 + ((i * 0.618) % 1) * 12 + 0.5 * Math.sin(t + i), -4.9 + 1.7 * u, 1.012); m.scale.setScalar((0.12 + (i % 3) * 0.06) * Math.sin(PI * u)); });
  // Everest: alpinista chiquito con bandera y la regla
  const ep = peakPos(2, T.ep);
  const me = popIn(t, c[4] + 0.5, END + 5);
  miniG.visible = me > 0.01; miniG.position.set(ep.x - 0.02, ep.y - 0.03, 0.3); miniG.scale.setScalar(0.3 * Math.max(me, 0.001));
  mini.pose(alive({ x: 0, z: 0, face: 0.25, y: hop(t, ever2T, 0.3) + hop(t, milimT + 0.2, 0.3), blink: blinkAt(t, 0.7), handR: V(ep.x + 0.12, ep.y + 0.6 + 0.03 * Math.sin(t * 9), 0.45), wR: 1, look: V(ep.x, ep.y + 0.5, 5),
    ...moodAt(t, [[0, 'happy'], [milimT, 'surprised'], [milimT + 0.6, 'happy']]) }, t, 0.6));
  flagMini.position.set(-0.55, 0, 0);
  const rl = popIn(t, ever2T - 0.2, END + 5);
  ruler.visible = rl > 0.01; ruler.position.set(ep.x + 0.42, -0.6, 1.25); ruler.scale.set(1, Math.max(rl, 0.001), 1);
  marker.visible = rl > 0.01; marker.position.set(ep.x + 0.58, ep.y + 0.02, 1.32); marker.scale.setScalar(Math.max(rl, 0.001));
}

function poseValley(t) {
  const on = t >= c[5] - 0.1 && t < c[9] + 0.1;
  [yak.g, boat, sherpaB.root, sci.root, clip].forEach(o => { o.visible = on; }); sacks.forEach(s => { s.visible = on; }); chunks.forEach(g => { g.visible = on; }); pebbles.forEach(m => { m.visible = on; });
  splashes.forEach(m => { m.visible = false; }); boatRings.forEach(m => { m.visible = on; });
  if (!on) return;
  waterTex.offset.x = -t * 0.18;
  // la montaña rebota
  const LM = 0.7 * back(lin(t, rebT - 0.1, rebT + 0.35)) + 0.9 * back(lin(t, quinceT - 0.15, quinceT + 0.3));
  gM.position.y = LM - 0.001 + 0.04 * Math.sin(t * 9) * win(t, rebT - 0.1, rebT + 0.6, 0.1);
  bigArrowsD.forEach((g, i) => { const kk = Math.max(popIn(t, rebT - 0.15, barcoT - 0.3), popIn(t, quinceT - 0.2, c[9])); showArrow(g, kk, RX - 2.6 + i * 2.6, 2.2 + (i === 1 ? 0.5 : 0), -2.6, t, i); });
  // piedras que el río arrastra
  pebbles.forEach((m, i) => { const s = ((t * 0.55 + i * 1.17) % 16) - 8, off = (((i * 0.37) % 1) - 0.5) * 1.3; riverP(s, off, m.position); m.position.y = 0.04 + 0.02 * Math.sin(t * 3 + i); m.rotation.y = t + i; });
  // el paredón se desarma: tres terrones caen al agua y se van río abajo
  chunks.forEach((g, i) => { const t0 = comT - 0.15 + i * 0.22, u = lin(t, t0, t0 + 0.45), s0 = g.userData.s;
    if (t < t0) { riverP(s0, -1.35, g.position); g.position.y = 0.25 + 0.01 * Math.sin(t * 20 + i) * win(t, t0 - 0.5, t0, 0.1); g.rotation.set(0, RA, 0); }
    else { const drift = Math.max(t - t0 - 0.45, 0) * 0.6; riverP(s0 + drift, lerp(-1.35, -0.35, u), g.position); g.position.y = lerp(0.25, -0.05, u * u) + 0.5 * Math.sin(PI * u) * 0.5 - 0.35 * prog(t, t0 + 1.5, t0 + 3.5); g.rotation.set(0.35 * u, RA + 0.3 * u, 0.5 * u); }
  });
  splashes.forEach((m, i) => { const t0 = comT - 0.15 + i * 0.22 + 0.45, u = (t - t0) / 0.8; if (u < 0 || u > 1) return; m.visible = true; riverP(chunks[i].userData.s, -0.35, m.position); m.position.y = 0.04; m.scale.setScalar(0.2 + 0.7 * u); m.material.opacity = 0.9 * (1 - u); });
  riverP(-1.0, -1.1, T.tmp); puffD(t, comT - 0.1, T.tmp.x, T.tmp.z, 1, 0.3);
  // yak que camina por la orilla de atrás
  { const span = 3.2, u = (t * 0.32) % (2 * span), dir = u < span ? 1 : -1, x = RX + 1.0 + (dir > 0 ? u : 2 * span - u);
    yak.g.position.set(x, 0, -2.1); yak.g.rotation.y = dir > 0 ? 0 : PI; yak.body.position.y = 0.025 * Math.abs(Math.sin(t * 5));
    yak.legs.forEach((lg, i) => { lg.rotation.z = 0.35 * Math.sin(t * 5 + (i % 2 ? PI : 0) + (i > 1 ? PI : 0)); });
    yak.head.rotation.z = 0.08 * Math.sin(t * 2.5); yak.tail.rotation.x = 0.4 * Math.sin(t * 4);
    yak.face.g.rotation.y = dir > 0 ? 0.55 : PI - 0.55; yak.face.g.position.z = dir > 0 ? 0.19 : -0.19;
    yak.face.set({ t, mood: t > rebT && t < rebT + 1.2 || t > quinceT && t < quinceT + 1 ? 'surprised' : 'neutral', look: V(x, 1, 5), kk: 0.9 }); }
  // el bote: con carga va hundido; cada bolsa que sale lo deja subir
  const thr = [sacanT - 0.4, sacanT - 0.02, cargaT + 0.12];
  const nOut = thr.reduce((a, t0) => a + prog(t, t0 + 0.1, t0 + 0.35), 0);
  const BS = 2.2, bp = riverP(BS, 0.15, T.river);
  const by = -0.08 + 0.06 * nOut + 0.025 * Math.sin(t * 2.4) + (t > thr[2] + 0.35 ? 0.04 * Math.exp(-4 * (t - thr[2] - 0.35)) * Math.sin(16 * (t - thr[2])) : 0);
  boat.position.set(bp.x, by, bp.z); boat.rotation.set(0.03 * Math.sin(t * 1.7), RA, 0.04 * Math.sin(t * 2.1));
  boat.updateMatrixWorld(true);
  sacks.forEach((g, i) => { const t0 = thr[i], u = lin(t, t0, t0 + 0.45);
    const from = boat.localToWorld(T.tmp.set(...SACK0[i])), to = riverP(BS - 0.6 + i * 0.55, 1.75, T.tmp2);
    if (t < t0) { g.position.copy(from); g.rotation.set(0, RA, 0); }
    else { g.position.lerpVectors(from, to, u); g.position.y += 1.0 * Math.sin(PI * u); g.rotation.set(0, RA, 2.5 * u); if (u >= 1) { g.position.y = to.y; g.rotation.set(0, RA, 0.3); } } });
  const sp = boat.localToWorld(T.tmp.set(-0.4, 0.12, 0));
  const reachI = thr.findIndex(t0 => t < t0 + 0.2);
  let hr = undefined, hl = undefined, wr = 0, wl = 0;
  if (reachI >= 0 && t > thr[0] - 0.5) { const sk = sacks[reachI].position; hr = V(sk.x, sk.y + 0.2, sk.z + 0.1); hl = V(sk.x - 0.05, sk.y + 0.15, sk.z + 0.2); wr = wl = 1; }
  else if (t > thr[2] + 0.2) { hr = V(sp.x + 0.35, sp.y + 1.85 + 0.08 * Math.sin(t * 10), sp.z + 0.3); wr = 1; }
  sherpaB.pose(alive({ x: sp.x, y: sp.y, z: sp.z, face: 0.35, crouch: reachI >= 0 && t > thr[0] - 0.5 ? 0.35 * win(t, thr[0] - 0.5, thr[2] + 0.2, 0.15) : 0,
    squash: breathe(t, 3), blink: blinkAt(t, 1.6), handR: hr, wR: wr, handL: hl, wL: wl, look: t > thr[2] + 0.2 ? V(sp.x, 1.4, 6) : V(sp.x + 0.5, 0.8, sp.z + 2),
    ...moodAt(t, [[0, 'neutral'], [thr[0] - 0.3, 'effort'], [thr[2] + 0.3, 'happy']]) }, t, 2.6));
  sherpaB.head.getWorldPosition(T.hB);
  boatRings.forEach((m, i) => { const u = ((t * 0.6 + i / 3) % 1); m.position.set(bp.x, 0.035, bp.z); m.scale.set(0.8 + 0.9 * u, 0.6 + 0.6 * u, 1); m.rotation.set(-PI / 2, 0, -RA); m.material.opacity = 0.6 * (1 - u); });
  boatArrows.forEach((g, i) => showArrow(g, popIn(t, thr[2] + 0.3, c[8] + 0.3), bp.x + (i ? 0.85 : -0.85) * RD.x, 0.15, bp.z + (i ? 0.85 : -0.85) * RD.z + 0.3, t, i));
  puffD2(t, thr[1] + 0.45, T.tmp2.x, T.tmp2.z, 1, 0.1); puffD3(t, thr[2] + 0.45, T.tmp2.x, T.tmp2.z, -1, 0.1);
  // científica en la orilla de adelante
  const scP = riverP(-1.6, 1.95, T.tmp); const scx = scP.x, scz = scP.z;
  const point = t > rioT - 0.2 && t < comT + 0.6;
  sci.pose(alive({ x: scx, z: scz, face: 0.45, y: hop(t, estT, 0.14) + hop(t, comT + 0.1, 0.12), squash: breathe(t, 4), blink: blinkAt(t, 0.8),
    look: point ? riverP(-0.5, 0, T.tmp2).setY(0.3) : V(scx + 0.3, 1.4, scz + 5),
    handR: point ? V(scx + 0.55, 1.25, scz - 0.25) : talk(t, scx, scz, 1, 0.5), wR: 1, handL: V(scx - 0.25, 1.05, scz + 0.3), wL: 1,
    ...moodAt(t, [[0, 'neutral'], [estT, 'surprised'], [estT + 0.6, 'happy'], [comT, 'surprised'], [comT + 0.6, 'neutral'], [rebT, 'surprised'], [rebT + 0.7, 'happy']]) }, t, 3.1));
  sci.hand(1 - 1, clip.position); clip.position.z += 0.05; clip.rotation.set(-0.3, 0.4, 0.2);
  sci.head.getWorldPosition(T.hX);
  k.glyphAt(bangD, T.hX, 0.05, 0.62, popIn(t, estT, rioT), 0.12 * Math.sin(t * 7));
  k.glyphAt(bangE, T.hB, 0.05, 0.62, popIn(t, thr[2] + 0.4, c[8] + 0.4), 0.12 * Math.sin(t * 7));
}

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [-0.4, 2.05, 7.8], look: [-0.4, 1.5, 0] },
  { t: altaT + 0.2, pos: [-0.65, 1.7, 3.9], look: [-0.65, 1.55, 0] },
  { t: crecT - 0.25, pos: [0.1, 0.8, 17], look: [0.1, 0.5, 0] },
  { t: mideT - 0.1, pos: [-0.05, 2.0, 6.4], look: [-0.05, 2.0, -0.5] },
  { t: empuT - 0.2, pos: [0.2, -0.3, 9.0], look: [0.2, 1.6, 0] },
  { t: c[2], pos: [MX, -3.7, 7.4], look: [MX, -3.7, 0], cut: true },
  { t: c[2] + 1.0, pos: [MX, iy(c[2] + 1.6) + 0.25, 5.3], look: [MX, iy(c[2] + 1.6), 0] },
  { t: c[2] + 2.2, pos: [MX, iy(CRASH - 0.9) + 0.2, 5.8], look: [MX, iy(CRASH - 0.9), 0], glide: true },
  { t: CRASH - 0.08, pos: [MX, 1.25, 6.2], look: [MX, 1.25, 0], glide: true },
  { t: asiaT - 0.1, pos: [MX + 0.25, 1.75, 4.4], look: [MX + 0.25, 1.75, 0] },
  { t: CUT0, pos: [CX, 0.3, 12.5], look: [CX, 0.3, 0], cut: true },
  { t: alfT - 0.2, pos: [CX, 0.9, 8.2], look: [CX, 0.9, 0] },
  { t: himT - 0.25, pos: [CX + 0.1, 0.9, 12.5], look: [CX + 0.1, 0.7, 0] },
  { t: c[4] + 0.05, pos: [CX - 1.5, -0.8, 6.6], look: [CX - 1.5, -1.0, 0] },
  { t: ever2T - 0.3, pos: [CX + 0.3, 2.2, 5.0], look: [CX + 0.3, 2.05, 0] },
  { t: milimT - 0.25, pos: [CX + 0.42, 2.95, 2.9], look: [CX + 0.42, 2.9, 0] },
  { t: c[5], pos: [RX, 3.2, 15], look: [RX, 3.6, -5], cut: true },
  { t: estT - 0.15, pos: [RX - 1.95, 1.35, 5.6], look: [RX - 1.95, 1.2, 1.8] },
  { t: rioT - 0.15, pos: [RX - 0.3, 2.3, 7.6], look: [RX - 0.3, 0.3, 0.6] },
  { t: comT - 0.3, pos: [RX + 0.1, 1.35, 4.8], look: [RX + 0.1, 0.3, 0.0] },
  { t: pesoT - 0.2, pos: [RX, 3.0, 15.5], look: [RX, 3.4, -6] },
  { t: rebT - 0.05, pos: [RX, 3.2, 11], look: [RX, 3.6, -9] },
  { t: barcoT - 0.25, pos: [RX + 2.0, 1.2, 5.6], look: [RX + 2.0, 0.6, 1.5] },
  { t: c[8], pos: [RX, 3.0, 15.5], look: [RX, 3.6, -6] },
  { t: quinceT - 0.1, pos: [RX + 0.3, 4.0, 12.5], look: [RX + 0.3, 4.6, -9] },
  { t: c[9], pos: [-0.2, 1.5, 5.8], look: [-0.2, 1.3, 0], cut: true },
  { t: tod2T - 0.1, pos: [0.0, 0.9, 14], look: [0.0, 0.6, 0] },
]);

// ---------- carteles ----------
tag({ text: 'Monte Everest', big: true, off: BIG, from: 0, to: crecT - 0.15 });
tag({ text: '¡Todavía crece!', big: true, off: BIG, from: crecT, to: mideT - 0.1 });
tag({ text: '¿Qué la empuja?', big: true, off: BIG, from: empuT - 0.1, to: c[2] + 0.1 });
tag({ text: 'Hace 50 millones', big: true, off: BIG, from: milloT - 0.5, to: indiaT + 1.2 });
tag({ text: 'India', at: () => india.position, off: [-230, 160], from: indiaT, to: CRASH });
tag({ text: 'Asia', at: () => faceAs.g.position, off: [220, -200], from: norteT, to: CUT0 });
tag({ text: '¡CRASH!', big: true, off: BIG, from: CRASH, to: CUT0 });
tag({ text: 'Placa India', at: () => T.tmp.set(plateI.position.x - 1.5, -2.2, 1), off: [-60, 120], from: CUT0 + 0.3, to: c[4] + 0.6 });
tag({ text: 'Placa de Asia', at: () => T.tmp2.set(CX + 2.6, -2.2, 1), off: [40, 120], from: CUT0 + 0.5, to: c[4] + 0.6 });
tag({ text: 'Como una alfombra', off: [540, 560], from: alfT - 0.1, to: himT - 0.2 });
tag({ text: 'Himalaya', big: true, off: BIG, from: himT - 0.1, to: c[4] + 0.3 });
tag({ text: '¡Sigue empujando!', big: true, off: BIG, from: empT - 0.3, to: ever2T - 0.2 });
tag({ text: 'Everest', at: () => T.ep, off: [-200, -230], from: ever2T - 0.1, to: milimT });
tag({ text: '+2 mm por año', big: true, off: BIG, from: milimT - 0.05, to: c[5] });
tag({ text: 'Estudio de 2024', big: true, off: BIG, from: veinT, to: rioT - 0.1 });
tag({ text: 'Río Arun', at: () => riverP(-0.2, 0, T.tmp), off: [-200, 220], from: rioT - 0.1, to: pesoT - 0.3 });
tag({ text: 'Se come el valle', off: [540, 560], from: comT, to: pesoT - 0.3 });
tag({ text: 'Menos peso', big: true, off: BIG, from: pesoT - 0.1, to: rebT - 0.1 });
tag({ text: '¡REBOTA!', big: true, off: BIG, from: rebT, to: barcoT - 0.2 });
tag({ text: 'Como un bote', at: () => boat.position, off: [-150, -330], from: barcoT, to: c[8] });
tag({ text: '+15 a 50 m', big: true, off: BIG, from: quinceT - 0.1, to: c[9] });
tag({ text: 'En unos 89.000 años', off: [540, 560], from: cincT + 0.2, to: c[9] });
tag({ text: '¡Sigue subiendo!', big: true, off: BIG, from: tod2T, to: END + 1 });

// ---------- sonidos ----------
sfx(PLANT, 'thud', 0.7);
sfx(crecT, 'boom', 0.45);
for (let i = 0; i < 6; i++) sfx(ochoT + i * 0.22, 'tap', 0.35);
sfx(metrosT + 0.1, 'pop', 0.6);
sfx(CRASH, 'riser_to', 0.8); sfx(CRASH, 'boom', 0.6); sfx(CRASH + 0.02, 'thud', 0.9);
sfx(arrT - 0.2, 'roll', 0.5); sfx(himT - 0.1, 'boom', 0.35);
sfx(milimT, 'tap', 0.7);
sfx(comT, 'splash', 0.45); sfx(comT + 0.5, 'splash', 0.35);
sfx(rebT + 0.1, 'boom', 0.4);
sfx(sacanT - 0.4 + 0.45, 'thud', 0.4); sfx(sacanT + 0.43, 'thud', 0.4); sfx(cargaT + 0.57, 'thud', 0.45);
sfx(eseT, 'riser_to', 1); sfx(eseT + 0.04, 'boom', 0.55);
sfx(tod2T, 'boom', 0.3);

k.follow(t => t < c[2] ? V(-0.3, 1.3, 0) : t < CUT0 ? V(MX, iy(t), 0) : t < c[5] ? V(CX, 1.0, 0) : t < c[9] ? V(RX, 2, 0) : V(-0.3, 1.3, 0));
k.run(t => {
  flutterFlags(t); flutter(t);
  poseSummit(t); poseMap(t); poseCut(t); poseValley(t);
});
