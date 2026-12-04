// Episodio: por qué un barco de acero flota y un clavo se hunde (canal En 60 Segundos).
// Decorados uno al lado del otro en x: PUERTO con el mar en corte (0), LABORATORIO con balanza, prensa y pecera (40),
// BAÑO griego de Arquímedes (80) y el BARCO EN CORTE en el mar con la balanza gigante (120).
// Sin tragedias: el único barco que se hunde es una maqueta en la pecera.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, lamp, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('barcos');
const { scene, at, END, sfx, tag, BIG } = k;
const c = [k.c[0], ...k.c.slice(2)];                // la frase 1 (el agujero) es del arranque: el resto conserva sus índices de siempre
const LX = 40, AX = 80, CX = 120;
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const v3 = () => new THREE.Vector3();
const STEEL = 0x9aa3ae;

// ---------- tiempos ----------
const agujeroT = at('aplastado', k.c[1]), hundeAT = at('hunde', agujeroT), clavoAT = at('clavo', agujeroT);   // agujeroT = "Aplastado"
const hundeT = at('hunde'), portaT = at('portaaviones'), cienT = at('cien'), tambienT = at('tambien'), flotaT = at('flota');
const secretoT = c[1], formaT = at('forma', c[1]);
const ochoT = at('ocho', c[2]), asiT = at('asi', c[2]), bolaT = at('bola', c[2]), hunde2T = at('hunde', c[2]);
const aplastaT = at('aplasta', c[3]), boteT = at('bote', c[3]), empujaT = at('empuja', c[3]);
const empuja2T = at('empuja', c[4]), arribaT = at('arriba', c[4]), fuerzaT = at('fuerza', c[4]), corrioT = at('corrio', c[4]);
const arquiT = at('arquimedes', c[5]), leyendaT = at('leyenda', c[5]), subirT = at('subir', c[5]), gritoT = at('grito', c[5]), eurekaT = at('eureka', c[5]);
const cascaraT = at('cascara', c[6]), aireT = at('aire', c[6]), bajaT = at('baja', c[6]), correT = at('corre', c[6]), mismoT = at('mismo', c[6]);
const entraT = at('entra', c[7]), cascoT = at('casco', c[7]), pesaT = at('pesa', c[7]), hunde3T = at('hunde', c[7]);
const vozImpT = at('un', c[6]);
const clavoT = at('clavo', c[8]), macizoT = at('macizo', c[8]), barcoT = at('barco', c[8]), hueco = at('hueco', c[8]);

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
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const gradPlane = (w, h, x, y, z, stops) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) })); m.position.set(x, y, z); scene.add(m); return m; };
const glass = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
/** Torno: perfil [[r, y], ...] girado (bañera, cuenco, jarra). */
function lathe(parent, pts, color, w = 0.016, seg = 32) {
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), color.isMaterial ? color : flat(color, { side: THREE.DoubleSide }));
  m.castShadow = true; if (w) outlined(m, w); parent.add(m); return m;
}
/** Flecha gruesa amarilla (asta + punta) que apunta hacia +y de su grupo. */
function arrow(parent, color = 0xffd23a, len = 0.5, r = 0.05) {
  const g = new THREE.Group(); parent.add(g);
  const s = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len * 0.62, 12), flat(color)), 0.016); s.position.y = len * 0.31; g.add(s);
  const h = outlined(new THREE.Mesh(new THREE.ConeGeometry(r * 2.3, len * 0.42, 14), flat(color)), 0.016); h.position.y = len * 0.62 + len * 0.2; g.add(h);
  g.visible = false; return g;
}

// ---------- olas ----------
const wave = (x, t) => 0.045 * Math.sin(1.6 * x - 2.2 * t) + 0.025 * Math.sin(3.1 * x + 1.7 * t);
const seas = [];
/** Mar en corte: cara de adelante transparente (se ve lo que hay abajo), superficie con olas y espuma. */
function makeSea({ cx, w, bottom, zf, zb, front = 0x3f9fd6, top = 0x6fc6ec, fop = 0.38, top_op = 0.72 }) {
  const nx = 90, h = -bottom;
  const fg = new THREE.PlaneGeometry(w, h, nx, 1); const fm = new THREE.Mesh(fg, glass(front, fop)); fm.position.set(cx, -h / 2, zf); fm.renderOrder = 3; scene.add(fm);
  const tg = new THREE.PlaneGeometry(w, zf - zb, nx, 1); const tm = new THREE.Mesh(tg, glass(top, top_op)); tm.rotation.x = -PI / 2; tm.position.set(cx, 0, (zf + zb) / 2); tm.renderOrder = 2; scene.add(tm);
  const lg = new THREE.PlaneGeometry(w, 0.07, nx, 1); const lm = new THREE.Mesh(lg, basic(0xffffff)); lm.position.set(cx, 0, zf + 0.005); lm.renderOrder = 4; scene.add(lm);
  const ig = new THREE.PlaneGeometry(w, 0.12, nx, 1); const im = new THREE.Mesh(ig, basic(0x1e1428)); im.position.set(cx, 0, zf + 0.002); im.renderOrder = 4; scene.add(im);
  const S = { cx, fg, tg, lg, ig, h, meshes: [fm, tm, lm, im] };
  S.update = t => {
    const f = fg.attributes.position; for (let i = 0; i <= nx; i++) f.setY(i, h / 2 + wave(cx + f.getX(i), t)); f.needsUpdate = true;
    const p = tg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, wave(cx + p.getX(i), t) - 0.004); p.needsUpdate = true;
    for (const [gg, dy] of [[lg, 0.0], [ig, -0.01]]) { const q = gg.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, (i <= nx ? 0.035 : -0.035) * (gg === ig ? 1.7 : 1) + wave(cx + q.getX(i), t) + dy); q.needsUpdate = true; }
  };
  seas.push(S); return S;
}
/** Salpicón: gotas que saltan y caen + anillos en la superficie. */
function makeSplash(n = 9) {
  const drops = Array.from({ length: n }, (_, i) => ell(scene, 0xdff6ff, 0.035, 0.045, 0.035, 0, 0, 0, 0.012));
  const rings = Array.from({ length: 2 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.renderOrder = 5; scene.add(m); return m; });
  const all = [...drops, ...rings]; all.forEach(m => { m.visible = false; });
  return (t, t0, x, y, z, s = 1) => {
    drops.forEach((m, i) => { const u = (t - t0) / 0.65; if (!(u > 0 && u < 1)) return; const a = i / n * PI * 2;
      m.visible = true; m.position.set(x + Math.cos(a) * 0.35 * u * s, y + s * (1.6 * u - 1.9 * u * u) * (0.6 + 0.4 * ((i * 0.37) % 1)), z + Math.sin(a) * 0.25 * u * s); m.scale.setScalar(0.04 * s * (1 - 0.4 * u)); m.scale.y *= 1.3; });
    rings.forEach((m, i) => { const u = (t - t0 - i * 0.18) / 1.1; if (!(u > 0 && u < 1)) return; m.visible = true; m.position.set(x, y + 0.01, z); m.scale.setScalar(s * (0.1 + 0.7 * u)); m.material.opacity = 0.85 * (1 - u); });
  };
}
const splashes = [];
const splashF = () => { const f = makeSplash(); splashes.push(f); return f; };
function bubbles(n, color = 0xe2f7ff) { return Array.from({ length: n }, (_, i) => { const m = ell(scene, color, 1, 1, 1, 0, 0, 0, 0.008); m.scale.setScalar(0.03 + (i % 3) * 0.012); m.userData.s = 0.03 + (i % 3) * 0.012; m.visible = false; return m; }); }
function makeFish(col, s) { const g = new THREE.Group(); scene.add(g); ell(g, col, 0.22, 0.13, 0.08, 0, 0, 0, 0.014); const tl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 3), flat(col)), 0.012); tl.rotation.z = PI / 2; tl.position.x = -0.26; g.add(tl); ell(g, 0xffffff, 0.04, 0.04, 0.03, 0.12, 0.03, 0.06, 0.008); ell(g, INK, 0.02, 0.022, 0.02, 0.135, 0.03, 0.085, 0); g.scale.setScalar(s); g.userData.tl = tl; return g; }

// =====================================================================================
// EL PORTAAVIONES (genérico, sin marcas reales). Línea de flotación en y = 0 del grupo.
// =====================================================================================
function makeJet(parent, x, z, ry, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 1.0, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
  block(g, 0xb3bac3, -0.28, 0.3, 0.02, 0.09, 0.05, -0.05, 0.01);
  const wing = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0.12, 0], [-0.12, 0.22], [-0.2, 0.22], [-0.12, 0], [-0.2, -0.22], [-0.12, -0.22]].map(p => new THREE.Vector2(...p)))), flat(0x9aa3ae, { side: THREE.DoubleSide }));
  wing.rotation.x = -PI / 2; wing.position.y = 0.05; g.add(wing);
  const fin = k.poly(g, [[-0.28, 0.08], [-0.16, 0.08], [-0.26, 0.22], [-0.32, 0.22]], 0x9aa3ae, 0.012); fin.position.z = 0;
  ell(g, 0x3b5f8a, 0.07, 0.035, 0.04, 0.16, 0.1, 0, 0.008);
  return g;
}
function makeCarrier(parent, s = 1, { hole = false } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const sh = new THREE.Shape([[-4.0, 0.9], [4.5, 0.9], [3.9, 0.05], [3.5, -0.6], [-3.7, -0.6], [-4.0, -0.15]].map(p => new THREE.Vector2(...p)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.3, bevelEnabled: false }); geo.translate(0, 0, -0.65);
  const hull = new THREE.Mesh(geo, flat(0x8d97a6)); hull.castShadow = true; hull.receiveShadow = true; g.add(hull);
  { const o = new THREE.Mesh(geo, HULL); o.scale.set(1.008, 1.03, 1.04); hull.add(o); }
  for (const zs of [1, -1]) {
    const red = k.poly(g, [[-3.7, -0.6], [3.5, -0.6], [3.72, -0.27], [3.84, -0.06], [-3.97, -0.06], [-4.0, -0.15]], 0xb8433a, 0.02); red.position.z = zs * 0.656; if (zs < 0) red.rotation.y = PI, red.scale.x = -1;
    k.plane(g, 0x23262d, 7.9, 0.05, 0.0, -0.05, zs * 0.658).rotation.y = zs < 0 ? PI : 0;
  }
  for (let i = 0; i < 5; i++) { k.plane(g, 0x2b2f3a, 0.55, 0.24, -3.0 + i * 1.3, 0.5, 0.657); k.plane(g, 0x4a505c, 0.45, 0.06, -3.0 + i * 1.3, 0.42, 0.658); }
  k.plane(g, 0xdfe3ea, 7.8, 0.04, 0.1, 0.78, 0.657);
  for (let i = 0; i < 14; i++) disc(g, 0.03, 0x2b3f63, -3.4 + i * 0.5, 0.2, 0.658);
  disc(g, 0.08, 0x23262d, 3.95, 0.55, 0.62);                                           // ancla
  // cubierta de vuelo con marcas
  block(g, 0x4f5560, -4.4, 4.8, 0.9, 1.0, 0.85, -0.85, 0.02);
  for (let i = 0; i < 12; i++) k.plane(g, 0xf4f4f4, 0.3, 0.04, -3.9 + i * 0.72, 1.003, 0.05, true);
  for (const z of [0.72, -0.72]) k.plane(g, 0xffd23a, 8.8, 0.025, 0.2, 1.003, z, true);
  { const l = k.plane(g, 0xf4f4f4, 4.2, 0.03, -1.6, 1.004, 0.25, true); l.rotation.z = 0.16; }
  // isla con puente, mástil y radar
  block(g, 0xa9b2bf, 0.6, 1.5, 1.0, 1.8, -0.48, -0.84, 0.02);
  block(g, 0xb9c1cc, 0.72, 1.38, 1.8, 2.08, -0.52, -0.8, 0.018);
  k.plane(g, 0x2b3f63, 0.84, 0.12, 1.05, 1.62, -0.475); k.plane(g, 0x2b3f63, 0.6, 0.08, 1.05, 1.96, -0.515);
  for (let i = 0; i < 4; i++) disc(g, 0.03, 0x2b3f63, 0.75 + i * 0.2, 1.3, -0.476);
  rod(g, V(1.05, 2.08, -0.66), V(1.05, 2.75, -0.66), 0.03, 0x5d6772, 0.012);
  rod(g, V(0.82, 2.5, -0.66), V(1.28, 2.5, -0.66), 0.018, 0x5d6772, 0.01);
  const radar = new THREE.Group(); radar.position.set(1.05, 2.78, -0.66); g.add(radar); block(radar, 0xdfe3ea, -0.22, 0.22, 0, 0.06, 0.04, -0.04, 0.012);
  const dish = new THREE.Group(); dish.position.set(0.8, 2.12, -0.66); g.add(dish); lathe(dish, [[0, 0], [0.1, 0.03], [0.14, 0.08]], 0xdfe3ea, 0.01, 18).rotation.x = -0.8;
  const flagG = new THREE.Group(); flagG.position.set(1.05, 2.75, -0.66); g.add(flagG);
  const flag = k.plane(flagG, 0xe0302a, 0.22, 0.12, 0.11, -0.06, 0); flag.material.side = THREE.DoubleSide;
  // aviones en cubierta
  const jets = [makeJet(g, -3.2, 0.35, 0.1), makeJet(g, -2.4, -0.4, 0.15), makeJet(g, -1.0, 0.45, -0.05), makeJet(g, 2.6, 0.3, 0.2), makeJet(g, 3.5, -0.35, 0.1)];
  let holeM = null;
  if (hole) { holeM = disc(g, 0.16, 0x1e1428, 2.3, -0.3, 0.66); }
  return { g, radar, dish, flag, flagG, jets, holeM };
}

// =====================================================================================
// PUERTO (x = 0): muelle a la izquierda, el portaaviones atrás, el mar en corte
// =====================================================================================
const SEA_BOT = -2.4;
const seaP = makeSea({ cx: 3, w: 40, bottom: SEA_BOT, zf: 2.4, zb: -16 });
surface(scene, tex.grass({ base: '#d9c48e', blade: '#c4ad74', light: '#e8d6a4', seed: 4 }, 14, 8), 40, 18.4, 3, SEA_BOT, -6.8, true);
{ const soil = picture(scene, 40, 18, 3, SEA_BOT - 9, 2.42, (g, W, H) => { g.fillStyle = '#b89a62'; g.fillRect(0, 0, W, H); const r = rng(9); for (let i = 0; i < 160; i++) { g.fillStyle = ['#a88a52', '#c9ad78', '#9a7c46'][i % 3]; g.beginPath(); g.ellipse(r() * W, r() * H, 6 + r() * 16, 4 + r() * 9, 0, 0, 7); g.fill(); } g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, 8); }, 1024); soil.renderOrder = 1; }
gradPlane(40, 2.4, 3, -1.2, -16.05, [[0, '#4f9fd6'], [1, '#1f5f8f']]);
hills(scene, 3, -17, [[-10, 5, 0xa9d3a2], [-3, 6, 0x97c88f], [6, 5.2, 0xa9d3a2], [14, 6, 0x97c88f]]);
for (const [x, y, s] of [[-5, 7, 1.1], [1, 8.5, 0.9], [7, 7.6, 1.2], [12, 9.2, 0.8], [-1, 11, 1.0], [4, 12.5, 1.1]]) k.cloud(x, y, -15, s);
k.birds([[2, 4.2, 0], [3, 4.8, 5], [6, 3.9, 9], [-1, 5.4, 3]], -3.5);
{ const r = rng(3); for (let i = 0; i < 18; i++) { const s = 0.12 + r() * 0.26; ell(scene, [0x8d8a9e, 0x9f9a8a, 0x7d7b8f][i % 3], s * 1.4, s, s, -5 + r() * 16, SEA_BOT + s * 0.4, -3 + r() * 5, 0.018); } }
const weedsP = [];
{ const r = rng(12); for (let i = 0; i < 20; i++) { const g = new THREE.Group(); g.position.set(-5 + r() * 16, SEA_BOT, -2.5 + r() * 4.5); scene.add(g); const n = 3 + Math.floor(r() * 4); for (let j = 0; j < n; j++) ell(g, [0x3f8a3f, 0x4f9a45, 0x63ad4e][i % 3], 0.06, 0.13, 0.04, 0, 0.1 + j * 0.22, 0, 0.012); g.userData.ph = r() * 6; weedsP.push(g); } }
const fishP = Array.from({ length: 7 }, (_, i) => ({ g: makeFish([0xffd23a, 0xe8604a, 0x6fd0ff, 0xb7d3a8][i % 4], 0.8 + (i % 3) * 0.3), y: -0.7 - (i * 0.37) % 1.4, z: 0.2 - (i % 3) * 1.2, off: i * 2.3, sp: 0.45 + (i % 4) * 0.12, dir: i % 2 ? 1 : -1 }));
// faro a lo lejos
{ const g = new THREE.Group(); g.position.set(-7, 0, -11); scene.add(g); for (let i = 0; i < 5; i++) { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42 - i * 0.04, 0.46 - i * 0.04, 0.6, 18), flat(i % 2 ? 0xe0302a : 0xf4f4f4)), 0.02); m.position.y = 0.3 + i * 0.6; g.add(m); }
  block(g, 0x2b2f3a, -0.3, 0.3, 3.0, 3.5, 0.3, -0.3, 0.02);
  const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.4, 16), flat(0xe0302a)), 0.02); cone.position.y = 3.7; g.add(cone); ell(g, new THREE.MeshBasicMaterial({ color: 0xfff1b8 }), 0.16, 0.16, 0.16, 0, 3.25, 0.31, 0.01); }
// velero lejano
const sail = new THREE.Group(); scene.add(sail);
{ block(sail, 0xf4f1e8, -0.5, 0.5, -0.1, 0.12, 0.15, -0.15, 0.016); k.poly(sail, [[0, 0.14], [0, 1.1], [0.42, 0.18]], 0xffffff, 0.025); k.poly(sail, [[-0.05, 0.2], [-0.05, 0.9], [-0.35, 0.22]], 0xffd23a, 0.025); }
// el muelle
const DOCK_Y = 0.5;
surface(scene, tex.planks({ base: '#b9783f', line: '#7a4b2a' }, 3, 2), 5.6, 4.8, -3.2, DOCK_Y, -0.1, true);
block(scene, 0x8a5527, -6, -0.4, DOCK_Y - 0.2, DOCK_Y, 2.34, 2.26, 0.016); block(scene, 0x8a5527, -0.48, -0.4, DOCK_Y - 0.2, DOCK_Y, 2.3, -2.5, 0.016);
for (const x of [-0.5, -2.5, -4.5]) for (const z of [2.2, -2.3]) rod(scene, V(x, SEA_BOT, z), V(x, DOCK_Y + 0.12, z), 0.12, 0x7a4b2a, 0.018);
{ rod(scene, V(-0.85, DOCK_Y, -0.6), V(-0.85, DOCK_Y + 0.28, -0.6), 0.09, 0x2b2f3a, 0.014); ell(scene, 0x2b2f3a, 0.12, 0.06, 0.12, -0.85, DOCK_Y + 0.3, -0.6, 0.014);
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 24), flat(0xd9b27a)); outlined(coil, 0.012); coil.rotation.x = -PI / 2; coil.position.set(-1.5, DOCK_Y + 0.05, -1.2); scene.add(coil);
  const coil2 = coil.clone(); coil2.position.y += 0.08; coil2.scale.setScalar(0.8); scene.add(coil2); }
{ const g = new THREE.Group(); g.position.set(-2.5, DOCK_Y + 0.55, 2.36); scene.add(g);                       // salvavidas
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.065, 10, 28), flat(0xe0302a)); outlined(ring, 0.014); g.add(ring);
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.068, 10, 6, 0.5), flat(0xf4f4f4)); w.rotation.z = i * PI / 2 + 0.5; g.add(w); } }
block(scene, 0xb07a44, -4.9, -4.1, DOCK_Y, DOCK_Y + 0.7, -1.2, -1.9); block(scene, 0xc08a54, -4.75, -4.2, DOCK_Y + 0.7, DOCK_Y + 1.2, -1.3, -1.8); block(scene, 0x3f8f6b, -3.9, -3.3, DOCK_Y, DOCK_Y + 0.5, -1.4, -2.0);
{ const l = lamp(scene, -2.0, -2.0); l.position.y = DOCK_Y; }
const kidG = new THREE.Group(); kidG.position.set(-1.15, DOCK_Y, 1.0); kidG.scale.setScalar(0.8); scene.add(kidG);
const kid = makeToon({ shirt: 0xf2c230, hair: 0x6b4a2a, detail: ['stripes'] }); kidG.add(kid.root);
const cap = new THREE.Group(); kid.head.add(cap); { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.31, 24, 12, 0, PI * 2, 0, 1.1), flat(0x3b82c4)), 0.02); m.rotation.x = -0.25; cap.add(m); const v = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 8), flat(0x2b5f9a)), 0.014); v.scale.set(1, 0.12, 1.1); v.position.set(0, 0.17, 0.24); cap.add(v); }
// el portaaviones de verdad
const CARRIER = V(4.6, 0, -6.2), CS = 1.5;
const carrier = makeCarrier(scene, CS); carrier.g.position.copy(CARRIER);
// remolcador con humo
const tug = new THREE.Group(); tug.position.set(12.2, 0, -2.6); scene.add(tug);
{ const sh = new THREE.Shape([[-0.9, 0.35], [1.1, 0.35], [0.85, -0.3], [-0.8, -0.3]].map(p => new THREE.Vector2(...p))); const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false }); geo.translate(0, 0, -0.3);
  const h = new THREE.Mesh(geo, flat(0xc8443a)); { const o = new THREE.Mesh(geo, HULL); o.scale.set(1.02, 1.06, 1.06); h.add(o); } tug.add(h);
  k.plane(tug, 0x23262d, 1.9, 0.08, 0.1, 0.0, 0.305);
  block(tug, 0xf4f1e8, -0.5, 0.35, 0.35, 0.85, 0.25, -0.25, 0.016); for (let i = 0; i < 3; i++) k.plane(tug, 0x2b3f63, 0.16, 0.14, -0.35 + i * 0.27, 0.66, 0.252);
  rod(tug, V(-0.2, 0.85, 0), V(-0.2, 1.3, 0), 0.09, 0x23262d, 0.014); k.plane(tug, 0xffd23a, 0.19, 0.08, -0.2, 1.15, 0.09);
  for (const x of [-0.7, 0.9]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.04, 8, 16), flat(0x2b2f3a)); t.position.set(x, 0.05, 0.33); tug.add(t); } }
const smoke = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshLambertMaterial({ color: 0xe4e4ea, transparent: true })); scene.add(m); return m; });
const nail1 = new THREE.Group(), nail2 = new THREE.Group();
for (const n of [nail1, nail2]) { scene.add(n); rod(n, V(0, -0.16, 0), V(0, 0.14, 0), 0.022, 0xb3bac3, 0.014); const hd = rod(n, V(0, 0.14, 0), V(0, 0.17, 0), 0.06, 0x9aa3ae, 0.012);
  const tip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.07, 10), flat(0xb3bac3)), 0.012); tip.rotation.z = PI; tip.position.y = -0.195; n.add(tip); n.scale.setScalar(1.8); }
const nailBub = bubbles(8), nailBub2 = bubbles(8);
const splN1 = splashF(), splN2 = splashF();
const BALL_R = 0.3, ballC = ell(scene, STEEL, BALL_R, BALL_R, BALL_R, 0, 0, 0, 0.03); ballC.visible = false;                // el portaaviones aplastado en una bola de acero
disc(ballC, 0.3, 0xffffff, -0.4, 0.45, 1.0).material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
const ballCub = bubbles(8), splBallC = splashF();

const carrierSparks = [0, 1, 2, 3, 4].map(() => k.glyph('✦', '#fff1a8', 0.5));

// =====================================================================================
// LABORATORIO (x = 40): balanza, prensa, pecera con desagüe a una jarra sobre una báscula
// =====================================================================================
const BX = LX - 3.8, PRX = LX - 1.7, TX = LX + 0.4, JX = LX + 2.15;
const TOP = 0.7, TANK = { x0: TX - 0.9, x1: TX + 0.9, y0: TOP, y1: TOP + 0.9, z0: -0.42, z1: 0.42 }, LEVEL0 = TOP + 0.5;
surface(scene, tex.tiles({ base: '#cfd8e0', line: '#9aa7b4', n: 4 }, 18, 10), 34, 24, LX, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#eef3f6', line: '#c3ced8', n: 5, seed: 7 }, 14, 4), 34, 9, LX, 4.5, -1.8);
k.plane(scene, 0x3b82c4, 34, 0.7, LX, 0.35, -1.79); k.plane(scene, INK, 34, 0.05, LX, 0.7, -1.785);
windowPic(scene, 1.6, 1.3, BX - 0.1, 2.35, -1.77, { curtain: '#3f8f6b' });
picture(scene, 1.9, 1.25, TX + 0.2, 2.45, -1.77, (g, W, H) => {                                            // pizarrón con el dibujo del barco
  g.fillStyle = '#2f5a46'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f4f4f4'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(W * 0.1, H * 0.55); for (let i = 0; i <= 20; i++) g.lineTo(W * (0.1 + 0.8 * i / 20), H * (0.55 + 0.02 * Math.sin(i * 1.5))); g.stroke();
  g.beginPath(); g.moveTo(W * 0.3, H * 0.42); g.lineTo(W * 0.7, H * 0.42); g.lineTo(W * 0.62, H * 0.66); g.lineTo(W * 0.38, H * 0.66); g.closePath(); g.stroke();
  for (const x of [0.42, 0.5, 0.58]) { g.beginPath(); g.moveTo(W * x, H * 0.92); g.lineTo(W * x, H * 0.72); g.moveTo(W * x - 12, H * 0.76); g.lineTo(W * x, H * 0.72); g.lineTo(W * x + 12, H * 0.76); g.stroke(); }
  g.fillStyle = '#f4f4f4'; g.font = '800 46px Montserrat'; g.textAlign = 'center'; g.fillText('EMPUJE', W * 0.5, H * 0.22);
  g.strokeStyle = '#7a4b2a'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16);
}, 512);
{ const g = new THREE.Group(); g.position.set(LX + 3.9, 0, -1.5); scene.add(g);                                   // estante con frascos
  for (const y of [1.0, 1.7, 2.4]) block(g, 0x9a6638, -0.7, 0.7, y, y + 0.06, 0.25, -0.25, 0.014);
  block(g, 0x7a4b2a, -0.74, -0.68, 0, 2.5, 0.25, -0.25, 0.012); block(g, 0x7a4b2a, 0.68, 0.74, 0, 2.5, 0.25, -0.25, 0.012);
  const cols = [0x59c36a, 0xe8604a, 0x6fd0ff, 0xffd23a, 0xb07ad0];
  for (let i = 0; i < 9; i++) { const y = [1.06, 1.76, 2.46][i % 3], x = -0.5 + Math.floor(i / 3) * 0.48 + (i % 3) * 0.06; lathe(g, [[0, 0], [0.09, 0], [0.09, 0.18], [0.04, 0.26], [0.04, 0.32]], cols[i % 5], 0.012, 16).position.set(x, y, 0); } }
lamp(scene, LX + 5.6, -1.4);
// mesa
block(scene, 0xdfe3ea, PRX - 0.9, JX + 0.55, TOP - 0.08, TOP, 0.55, -0.6, 0.02);
for (const x of [PRX - 0.82, JX + 0.47]) for (const z of [0.47, -0.52]) block(scene, 0x5d6772, x - 0.03, x + 0.03, 0, TOP - 0.08, z + 0.03, z - 0.03, 0.01);
block(scene, 0x5d6772, PRX - 0.8, JX + 0.45, 0.18, 0.22, 0.45, -0.5, 0.01);
// balanza de pie (acero contra agua)
const balance = new THREE.Group(); balance.position.set(BX, 0, 0.1); scene.add(balance);
block(balance, 0x5d6772, -0.35, 0.35, 0, 0.12, 0.25, -0.25, 0.018); rod(balance, V(0, 0.12, 0), V(0, 1.62, 0), 0.045, 0xd9a441, 0.014);
ell(balance, 0xd9a441, 0.08, 0.08, 0.08, 0, 1.66, 0, 0.014);
const beam = new THREE.Group(); beam.position.set(0, 1.66, 0.06); balance.add(beam); block(beam, 0xd9a441, -0.62, 0.62, -0.03, 0.03, 0.03, -0.03, 0.012);
const pans = [-0.6, 0.6].map(x => { const p = new THREE.Group(); scene.add(p); rod(p, V(-0.17, 0.02, 0), V(0, 0.48, 0), 0.008, 0x5d6772, 0); rod(p, V(0.17, 0.02, 0), V(0, 0.48, 0), 0.008, 0x5d6772, 0);
  const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.04, 24), flat(0xd9a441)), 0.014); p.add(d); p.userData.x = x; return p; });
const steelCube = new THREE.Group(); scene.add(steelCube); block(steelCube, 0x8d97a6, -0.08, 0.08, 0, 0.16, 0.08, -0.08, 0.014); k.plane(steelCube, 0xdfe3ea, 0.05, 0.1, -0.03, 0.09, 0.081);
const waterCubes = Array.from({ length: 8 }, () => { const g = new THREE.Group(); scene.add(g); const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshLambertMaterial({ color: 0x5fb8e8, transparent: true, opacity: 0.85 })); m.position.y = 0.08; outlined(m, 0.012); g.add(m); k.plane(g, 0xffffff, 0.04, 0.08, -0.03, 0.1, 0.081); g.visible = false; return g; });
const countCv = document.createElement('canvas'); countCv.width = 256; countCv.height = 160; const countTex = new THREE.CanvasTexture(countCv); countTex.colorSpace = THREE.SRGBColorSpace;
let lastN = -1;
function drawCount(n) { if (n === lastN) return; lastN = n; const g = countCv.getContext('2d'); g.fillStyle = '#1e1428'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#ffffff'; g.fillRect(10, 10, 236, 140);
  g.fillStyle = '#1e1428'; g.font = '800 96px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`×${n}`, 128, 86); countTex.needsUpdate = true; }
drawCount(0);
const counter = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), new THREE.MeshBasicMaterial({ map: countTex })); scene.add(counter);
// prensa
block(scene, 0x5d6772, PRX - 0.4, PRX + 0.4, TOP, TOP + 0.06, 0.3, -0.3, 0.016);
for (const x of [-0.33, 0.33]) block(scene, 0xe0a030, PRX + x - 0.05, PRX + x + 0.05, TOP + 0.06, TOP + 1.0, 0.05, -0.05, 0.014);
block(scene, 0xe0a030, PRX - 0.45, PRX + 0.45, TOP + 0.95, TOP + 1.1, 0.09, -0.09, 0.016);
const ram = new THREE.Group(); scene.add(ram);
{ block(ram, 0x3a3f4a, -0.24, 0.24, 0, 0.16, 0.2, -0.2, 0.016); picture(ram, 0.46, 0.08, 0, 0.08, 0.202, (g, W, H) => { for (let x = -40; x < W; x += 40) { g.fillStyle = (Math.round(x / 40) % 2) ? '#1e1428' : '#ffd23a'; g.beginPath(); g.moveTo(x, H); g.lineTo(x + 20, 0); g.lineTo(x + 40, 0); g.lineTo(x + 20, H); g.fill(); } });
  rod(ram, V(0, 0.16, 0), V(0, 0.9, 0), 0.04, 0xdfe3ea, 0.012); }
const ballP = ell(scene, STEEL, 0.12, 0.12, 0.12, 0, 0, 0, 0.016);              // la bola de la prensa
const ballT = ell(scene, STEEL, 0.12, 0.12, 0.12, 0, 0, 0, 0.016);              // la bola que se tira a la pecera
for (const b of [ballP, ballT]) disc(b, 0.3, 0xffffff, -0.35, 0.4, 0.95).material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
const BOWL_R = 0.26;
const bowl = new THREE.Group(); scene.add(bowl);
{ const pts = []; for (let i = 0; i <= 10; i++) { const a = PI / 2 * i / 10; pts.push([Math.sin(a) * BOWL_R, -Math.cos(a) * BOWL_R * 0.62]); } for (let i = 10; i >= 0; i--) { const a = PI / 2 * i / 10; pts.push([Math.sin(a) * (BOWL_R - 0.025), -Math.cos(a) * (BOWL_R * 0.62 - 0.025)]); }
  lathe(bowl, pts, STEEL, 0.014); const rim = new THREE.Mesh(new THREE.TorusGeometry(BOWL_R - 0.012, 0.016, 8, 32), flat(0xb3bac3)); rim.rotation.x = PI / 2; outlined(rim, 0.01); bowl.add(rim); }
// pecera
const tankG = new THREE.Group(); scene.add(tankG);
{ const { x0, x1, y0, y1, z0, z1 } = TANK, fr = 0x3a4352, e = 0.035;
  for (const [a, b] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) block(tankG, fr, a - e, a + e, y0, y1, b + e, b - e, 0.01);
  for (const y of [y0, y1]) { block(tankG, fr, x0 - e, x1 + e, y - e, y + e, z1 + e, z1 - e, 0.01); block(tankG, fr, x0 - e, x1 + e, y - e, y + e, z0 + e, z0 - e, 0.01); block(tankG, fr, x0 - e, x0 + e, y - e, y + e, z1, z0, 0.01); block(tankG, fr, x1 - e, x1 + e, y - e, y + e, z1, z0, 0.01); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), glass(0xcfeaf7, 0.25)); back.position.set(TX, (y0 + y1) / 2, z0); tankG.add(back);
  surface(tankG, tex.grass({ base: '#d9c48e', blade: '#c4ad74', light: '#e8d6a4', seed: 6 }, 2, 1), x1 - x0, z1 - z0, TX, y0 + 0.012, 0, true);
  const r = rng(4); for (let i = 0; i < 9; i++) { const s = 0.04 + r() * 0.04; ell(tankG, [0x8d8a9e, 0x9f9a8a, 0x59c36a][i % 3], s * 1.4, s, s, x0 + 0.12 + r() * 1.55, y0 + 0.02, z0 + 0.1 + r() * 0.3, 0.01); }
  // desagüe a la derecha, cerca del borde
  block(tankG, fr, x1, x1 + 0.3, LEVEL0 - 0.03, LEVEL0 + 0.03, 0.06, -0.06, 0.01); }
const tankWater = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), glass(0x4fb3e0, 0.34)); tankWater.geometry.translate(0, 0.5, 0); tankWater.position.set(TX, TANK.y0, 0); tankWater.scale.set(1.78, 0.5, 0.82); tankWater.renderOrder = 3; scene.add(tankWater);
const tankSurf = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.82), glass(0x9fdcf5, 0.5)); tankSurf.rotation.x = -PI / 2; tankSurf.renderOrder = 4; scene.add(tankSurf);
const tankLine = k.plane(scene, new THREE.MeshBasicMaterial({ color: 0xffffff }), 1.78, 0.025, TX, LEVEL0, TANK.z1 + 0.002); tankLine.renderOrder = 5;
const tankFish = [makeFish(0xffd23a, 0.4), makeFish(0xe8604a, 0.35)];
// chorro y jarra sobre báscula
const stream = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(TANK.x1 + 0.3, LEVEL0, 0), V(JX - 0.1, LEVEL0 + 0.05, 0), V(JX, TOP + 0.36, 0)), 16, 0.025, 8), glass(0x4fb3e0, 0.8)); stream.renderOrder = 4; scene.add(stream);
block(scene, 0xf4f6f9, JX - 0.25, JX + 0.25, TOP, TOP + 0.14, 0.25, -0.25, 0.016);
const dialN = (() => { picture(scene, 0.22, 0.22, JX, TOP + 0.07, 0.252, (g, W, H) => { g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, H / 2, W * 0.48, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W / 2, H / 2, W * 0.42, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 5; for (let i = 0; i < 10; i++) { const a = PI + i / 9 * PI; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * W * 0.3, H / 2 + Math.sin(a) * W * 0.3); g.lineTo(W / 2 + Math.cos(a) * W * 0.4, H / 2 + Math.sin(a) * W * 0.4); g.stroke(); } });
  const geo = new THREE.PlaneGeometry(0.012, 0.075); geo.translate(0, 0.035, 0); const n = new THREE.Mesh(geo, basic(0xe0302a)); n.position.set(JX, TOP + 0.07, 0.256); scene.add(n); return n; })();
const JAR_Y = TOP + 0.14, JAR_H = 0.36;
const jar = lathe(scene, [[0, 0], [0.16, 0], [0.17, JAR_H], [0.19, JAR_H + 0.02]], glass(0xdff4ff, 0.35), 0.012); jar.position.set(JX, JAR_Y, 0); jar.renderOrder = 4;
const jarWater = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 1, 24), glass(0x4fb3e0, 0.75)); jarWater.geometry.translate(0, 0.5, 0); jarWater.position.set(JX, JAR_Y + 0.01, 0); jarWater.renderOrder = 3; scene.add(jarWater);
const eqMark = k.glyph('=', '#ffd23a', 0.5);
const upArrows = [-0.14, 0, 0.14].map(() => arrow(scene, 0xffd23a, 0.34, 0.03));
const sideArrows = [-1, 1].map(() => arrow(scene, 0xffd23a, 0.3, 0.025));
const bowlBub = bubbles(6), ballBub = bubbles(6), modelBub = bubbles(10);
const splB = splashF(), splBall = splashF();
const pressStars = [0, 1, 2, 3].map(() => k.glyph('✦', '#ffe14a', 0.22));
const puffPress = k.puffs(5);
// maqueta (el barco que se hunde, solo en la pecera)
const MS = 0.14;
const model = makeCarrier(scene, MS, { hole: true });
const leak = Array.from({ length: 8 }, () => { const m = ell(scene, 0x4fb3e0, 0.014, 0.02, 0.014, 0, 0, 0, 0.006); m.visible = false; return m; });
const sci = makeToon({ shirt: 0xf4f6f9, hair: 0x2b2118, detail: ['collar', 'buttons'], trim: 0xdfe3ea }); scene.add(sci.root);
const goggles = new THREE.Group(); sci.head.add(goggles); { for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 20), flat(0x3b82c4)); r.position.set(s * 0.12, 0.2, 0.235); r.rotation.x = -0.6; goggles.add(r); } const b = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.014, 6, 36), flat(0x3b82c4)); b.rotation.x = PI / 2 - 0.35; b.position.y = 0.17; goggles.add(b); }

// =====================================================================================
// BAÑO de Arquímedes (x = 80): columnas, guarda griega, bañera
// =====================================================================================
surface(scene, tex.tiles({ base: '#efe9dc', line: '#cfc4ae', n: 3, seed: 2 }, 14, 10), 30, 20, AX, 0.001, 0, true);
surface(scene, tex.stripes({ a: '#7a6598', b: '#715c8f', dot: '#715c8f', n: 8 }, 10, 1), 30, 9, AX, 4.5, -2.0);
picture(scene, 30, 0.32, AX, 2.2, -1.98, (g, W, H) => { g.fillStyle = '#3b6ea8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f3e6cc'; g.lineWidth = 6; const s = H * 0.8;
  for (let x = 0; x < W; x += s * 1.2) { g.beginPath(); g.moveTo(x, H * 0.85); g.lineTo(x, H * 0.15); g.lineTo(x + s * 0.8, H * 0.15); g.lineTo(x + s * 0.8, H * 0.65); g.lineTo(x + s * 0.35, H * 0.65); g.lineTo(x + s * 0.35, H * 0.4); g.stroke(); } }, 2048);
k.plane(scene, 0xb9a585, 30, 0.5, AX, 0.25, -1.99);
windowPic(scene, 1.2, 1.4, AX - 0.1, 1.95, -1.97, { sky: '#8fd0f0', curtain: '#c8443a' });
for (const x of [AX - 2.1, AX + 2.1]) { rod(scene, V(x, 0, -1.4), V(x, 3.2, -1.4), 0.2, 0xf4f1e8, 0.02, 0.18); for (let i = 0; i < 8; i++) k.plane(scene, 0xddd5c2, 0.025, 2.9, x - 0.14 + i * 0.04, 1.6, -1.2); block(scene, 0xe6dcc6, x - 0.32, x + 0.32, 3.2, 3.38, -1.08, -1.72, 0.018); block(scene, 0xe6dcc6, x - 0.3, x + 0.3, 0, 0.14, -1.1, -1.7, 0.018); }
const amphora = lathe(scene, [[0, 0], [0.12, 0], [0.22, 0.2], [0.24, 0.38], [0.16, 0.58], [0.08, 0.66], [0.1, 0.74]], 0xc8743a, 0.016); amphora.position.set(AX + 1.5, 0, -1.2);
k.plane(scene, INK, 0.36, 0.04, AX + 1.5, 0.35, -0.95); k.plane(scene, INK, 0.4, 0.03, AX + 1.5, 0.45, -0.97);
{ const p = lathe(scene, [[0, 0], [0.17, 0], [0.22, 0.32]], 0xb85a3a, 0.016); p.position.set(AX - 1.55, 0, -1.2); const tr = k.tree(AX - 1.55, -1.2, { h: 1.3, leaf: 0x5fae4d }); tr.position.y = 0.2; tr.scale.setScalar(0.7); }
// mesita con la corona (la del cuento)
block(scene, 0x9a6638, AX - 1.45, AX - 0.95, 0, 0.55, -0.2, -0.65, 0.016); block(scene, 0xb07a44, AX - 1.5, AX - 0.9, 0.55, 0.6, -0.15, -0.7, 0.014);
{ const g = new THREE.Group(); g.position.set(AX - 1.2, 0.6, -0.42); scene.add(g); const r = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 24), flat(0xe8b830)); r.rotation.x = PI / 2; r.position.y = 0.03; outlined(r, 0.01); g.add(r);
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7fb84a)), 0.008); l.scale.set(0.6, 1.3, 0.6); l.position.set(Math.cos(a) * 0.11, 0.07, Math.sin(a) * 0.11); g.add(l); } }
// toalla colgada
picture(scene, 0.5, 0.9, AX + 0.95, 1.5, -1.95, (g, W, H) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, W, H); for (let y = H * 0.7; y < H * 0.9; y += 18) { g.fillStyle = '#3b82c4'; g.fillRect(0, y, W, 8); } g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); g.fillStyle = '#7a4b2a'; g.fillRect(0, 0, W, 16); });
// bañera
const TUB = V(AX + 0.05, 0, 0.15), RIM = 0.72;
const tub = new THREE.Group(); tub.position.copy(TUB); tub.scale.set(1.55, 1, 1); scene.add(tub);
lathe(tub, [[0, 0.08], [0.5, 0.08], [0.6, 0.2], [0.62, RIM], [0.66, RIM + 0.02], [0.66, RIM - 0.06], [0.58, 0.12], [0.45, 0.02], [0, 0.02]], 0xf4f6f9, 0, 40);
{ const rim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.035, 8, 48), flat(0xd9a441)); rim.rotation.x = PI / 2; rim.position.y = RIM + 0.01; outlined(rim, 0.012); tub.add(rim); }
for (const [x, z] of [[-0.45, 0.3], [0.45, 0.3], [-0.45, -0.3], [0.45, -0.3]]) { const f = ell(tub, 0xd9a441, 0.06, 0.08, 0.06, x, 0.04, z, 0.012); f.scale.x = 0.06 / 1.55; }
const tubWater = new THREE.Mesh(new THREE.CircleGeometry(0.6, 40), glass(0x6fc6ec, 0.85)); tubWater.rotation.x = -PI / 2; tubWater.scale.set(1.55, 1, 1); tubWater.renderOrder = 3; scene.add(tubWater);
const foam = Array.from({ length: 10 }, (_, i) => ell(scene, 0xffffff, 0.08 + (i % 3) * 0.03, 0.05, 0.07, 0, 0, 0, 0.012));
const steam = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); scene.add(m); return m; });
const levelArrows = [-1, 1].map(() => arrow(scene, 0xffd23a, 0.28, 0.025));
const arch = makeToon({ shirt: 0xf4f1e8, hair: 0xdedede, mustache: true, detail: ['collar'], trim: 0x3b82c4 }); scene.add(arch.root);
{ const b = ell(arch.head, 0xe6e6e6, 0.2, 0.17, 0.12, 0, -0.24, 0.17, 0.018); b.castShadow = false;
  const wr = new THREE.Group(); wr.position.set(0, 0.16, 0); arch.head.add(wr);
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; if (Math.abs(Math.sin(a) - 1) < 0.1) continue; const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(0x6dbb58)), 0.01); l.scale.set(0.6, 0.35, 1.2); l.position.set(Math.cos(a) * 0.29, 0, Math.sin(a) * 0.29); l.rotation.y = -a; wr.add(l); } }
const towelSash = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.035, 6, 24), flat(0x3b82c4)); towelSash.rotation.set(PI / 2, 0.6, 0); arch.root.add(towelSash); towelSash.position.y = 0.86;
const dropsA = Array.from({ length: 10 }, () => { const m = ell(scene, 0xbfe9ff, 0.03, 0.04, 0.03, 0, 0, 0, 0.01); m.visible = false; return m; });
const bulb = k.glyph('!', '#ffd23a', 0.5), qArch = k.glyph('?', '#ffd23a', 0.45);

// =====================================================================================
// EL BARCO EN CORTE (x = 120): cáscara de acero con aire, el mar en corte, la balanza gigante
// =====================================================================================
gradPlane(40, 6, CX, -3, -3.0, [[0, '#3f8fc6'], [1, '#123d63']]);
const seaC = makeSea({ cx: CX, w: 40, bottom: -6, zf: 0.6, zb: -3.0, front: 0x2f8fd0, top: 0x6fc6ec, fop: 0.42, top_op: 0.8 });
for (const [x, y, s] of [[-4, 4.6, 1], [0.5, 5.6, 0.9], [4.5, 4.9, 1.1], [7.5, 6.2, 0.8], [-6.5, 6.4, 0.9]]) k.cloud(CX + x, y, -4, s);
k.birds([[CX, 3.6, 0], [CX + 2, 4.1, 4], [CX + 3, 3.3, 8]], -2);
const fishC = Array.from({ length: 6 }, (_, i) => ({ g: makeFish([0xffd23a, 0xe8604a, 0x6fd0ff, 0xb7d3a8][i % 4], 0.9 + (i % 3) * 0.3), y: -1.6 - (i * 0.53) % 2.4, z: -1.2 - (i % 2) * 0.6, off: i * 2.7, sp: 0.5 + (i % 3) * 0.15, dir: i % 2 ? 1 : -1 }));
const ship = new THREE.Group(); scene.add(ship);
const OUTER = [[-1.7, 1.0], [1.7, 1.0], [1.7, -0.5], [1.35, -1.1], [-1.35, -1.1], [-1.7, -0.5]];
const INNER = [[-1.57, 0.92], [1.57, 0.92], [1.57, -0.47], [1.28, -0.98], [-1.28, -0.98], [-1.57, -0.47]];
const REST_Y = 0.22;                         // a esa altura la línea de flotación queda en el borde del rojo
k.poly(ship, OUTER, 0x6b7684, 0.05);
{ const r = k.poly(ship, [[-1.7, -0.22], [1.7, -0.22], [1.7, -0.5], [1.35, -1.1], [-1.35, -1.1], [-1.7, -0.5]], 0xb8433a, 0.0001); r.position.z = 0.004; }
const airMat = new THREE.MeshBasicMaterial({ color: 0xeaf7ff });
const air = k.poly(ship, INNER, airMat, 0.03); air.position.z = 0.008;
for (const y of [0.42, -0.12, -0.6]) { const half = y < -0.5 ? 1.42 : 1.57; k.plane(ship, 0x9aa3ae, half * 2, 0.045, 0, y, 0.012); }
for (const x of [-0.8, 0.8]) k.plane(ship, 0x9aa3ae, 0.04, 1.4, x, -0.05, 0.012);
block(ship, 0x3a3f4a, -0.45, 0.45, -0.98, -0.66, 0.02, 0.0, 0.012);                       // máquina
k.poly(ship, [[-2.25, 1.0], [2.25, 1.0], [2.25, 1.14], [-2.25, 1.14]], 0x4f5560, 0.035).position.z = 0.016;
k.poly(ship, [[0.95, 1.14], [1.65, 1.14], [1.65, 1.95], [0.95, 1.95]], 0xa9b2bf, 0.035).position.z = 0.016;
k.plane(ship, 0x2b3f63, 0.6, 0.12, 1.3, 1.75, 0.03); k.stroke(ship, [[1.3, 1.95], [1.3, 2.4]], 0.04, false, 0.03); k.stroke(ship, [[1.1, 2.25], [1.5, 2.25]], 0.03, false, 0.03);
k.poly(ship, [[-1.6, 1.14], [-1.0, 1.14], [-0.9, 1.22], [-1.55, 1.24]], 0x9aa3ae, 0.02).position.z = 0.02;
const airBubs = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.07, 18), basic(0x9fd7f5)); m.position.z = 0.02; ship.add(m); m.userData.p = [(i * 0.618) % 1, (i * 0.37) % 1]; return m; });
const shipFace = new THREE.Group(); ship.add(shipFace); shipFace.position.set(0, 0.68, 0.03);
const sEyes = [-1, 1].map(s => { const g = new THREE.Group(); g.position.x = s * 0.18; shipFace.add(g); disc(g, 0.09, INK, 0, 0, 0); disc(g, 0.072, 0xffffff, 0, 0, 0.001, 0.078); const p = disc(g, 0.038, INK, 0, 0, 0.002, 0.042); return { g, p }; });
const sSmile = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 16, PI), INK); sSmile.rotation.z = PI; sSmile.position.set(0, -0.08, 0); shipFace.add(sSmile);
// gancho de grúa que lo sostiene
const hook = new THREE.Group(); scene.add(hook);
{ rod(hook, V(0, 0, 0), V(0, 9, 0), 0.025, 0x2b2f3a, 0.01); const h = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 20, PI * 1.4), flat(0xffd23a)); h.rotation.z = -0.6; h.position.y = -0.12; outlined(h, 0.012); hook.add(h); block(hook, 0xffd23a, -0.1, 0.1, 0, 0.2, 0.06, -0.06, 0.012); }
const slings = [-1, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), INK); scene.add(m); return m; });
const botArrows = [-1.0, -0.5, 0, 0.5, 1.0].map(() => arrow(scene, 0xffd23a, 0.5, 0.045));
const sArrows = [-1, 1].map(() => arrow(scene, 0xffd23a, 0.4, 0.04));
// el agua desplazada (misma forma que la parte sumergida)
const SUB = [[-1.7, -0.22], [1.7, -0.22], [1.7, -0.5], [1.35, -1.1], [-1.35, -1.1], [-1.7, -0.5]].map(([x, y]) => [x, y + 0.22]);
const ghost = new THREE.Group(); scene.add(ghost);
{ const p = k.poly(ghost, SUB, new THREE.MeshBasicMaterial({ color: 0x4fb3e0, transparent: true, opacity: 0.85 }), 0.04);
  for (let i = 0; i < 3; i++) k.plane(ghost, 0xbfe9ff, 2.4 - i * 0.5, 0.04, 0, -0.2 - i * 0.22, 0.01);
  const ge = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.2, -0.38, 0.02); ghost.add(g); disc(g, 0.09, INK, 0, 0, 0); disc(g, 0.072, 0xffffff, 0, 0, 0.001, 0.078); disc(g, 0.038, INK, 0, 0.0, 0.002, 0.042); return g; }); }
const ghostOutline = new THREE.Group(); ship.add(ghostOutline);
{ for (let i = 0; i < SUB.length; i++) { const a = SUB[i], b = SUB[(i + 1) % SUB.length], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.18)); for (let j = 0; j < n; j += 2) { const u0 = j / n, u1 = Math.min((j + 1) / n, 1); const x0 = lerp(a[0], b[0], u0), y0 = lerp(a[1], b[1], u0), x1 = lerp(a[0], b[0], u1), y1 = lerp(a[1], b[1], u1); const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(x1 - x0, y1 - y0), 0.045), basic(0xffffff)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2 - 0.22, 0.05); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); ghostOutline.add(m); } } }
// balanza gigante en el cielo
const GB = V(CX + 4.3, 2.35, 0.3);
const gBal = new THREE.Group(); gBal.position.copy(GB); scene.add(gBal);
rod(gBal, V(0, -2.35 + 0.0, 0), V(0, 0, 0), 0.07, 0xd9a441, 0.016);
block(gBal, 0x9a6638, -0.5, 0.5, -2.45, -2.25, 0.4, -0.4, 0.02);
const gBeam = new THREE.Group(); gBeam.position.y = 0.05; gBal.add(gBeam); block(gBeam, 0xd9a441, -1.05, 1.05, -0.045, 0.045, 0.045, -0.045, 0.014); ell(gBal, 0xd9a441, 0.11, 0.11, 0.11, 0, 0.05, 0.05, 0.016);
const gPans = [-1, 1].map(() => { const p = new THREE.Group(); scene.add(p); rod(p, V(-0.36, 0.03, 0), V(0, 0.75, 0), 0.012, 0x5d6772, 0); rod(p, V(0.36, 0.03, 0), V(0, 0.75, 0), 0.012, 0x5d6772, 0);
  const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.06, 28), flat(0xd9a441)), 0.016); p.add(d); return p; });
const miniShip = new THREE.Group(); scene.add(miniShip);
{ k.poly(miniShip, OUTER, 0x6b7684, 0.04); k.poly(miniShip, [[-2.25, 1.0], [2.25, 1.0], [2.25, 1.14], [-2.25, 1.14]], 0x4f5560, 0.03).position.z = 0.01; k.poly(miniShip, [[0.95, 1.14], [1.65, 1.14], [1.65, 1.95], [0.95, 1.95]], 0xa9b2bf, 0.03).position.z = 0.01; miniShip.scale.setScalar(0.17); }
const wSignA = k.sign('100.000 t', 0.8, 0.24, { bg: '#ffffff' }); scene.add(wSignA);
const wSignB = k.sign('100.000 t', 0.8, 0.24, { bg: '#bfe9ff' }); scene.add(wSignB);
const eqBig = k.glyph('=', '#ffd23a', 0.7);
const shipSparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.32));
const splShip = splashF();

// ---------- signos ----------
const qKid = k.glyph('?', '#ffd23a', 0.42), bangKid = k.glyph('!', '#ffd23a', 0.42), okKid = k.glyph('✓', '#59c36a', 0.5), bangSci = k.glyph('!', '#ffd23a', 0.4), qSci = k.glyph('?', '#ffd23a', 0.4), sweatSci = k.glyph('!', '#6fd0ff', 0.34);
const xNail = k.glyph('X', '#e0302a', 0.4);

// =====================================================================================
// posar todo en el instante t
// =====================================================================================
const T = { a: v3(), b: v3(), c: v3(), hK: v3(), hS: v3(), hA: v3(), n1: v3(), n2: v3(), ball: v3(), bowl: v3(), model: v3(), ghost: v3() };
const NAIL_HOLD = -0.6, NAIL_IN = 0.55, NAIL_BOT = 1.75;      // el clavo ya va cayendo en el cuadro 0
const N2_HOLD = c[8] + 0.25, N2_IN = c[8] + 0.6, N2_BOT = macizoT + 0.15;
const ENTRY1 = V(0.2, 0, 1.7), ENTRY2 = V(0.45, 0, 1.6);
function poseNail(n, t, tHold, tIn, tBot, entry, rest, bub, spl, from) {
  if (t < tHold) { kid.hand(1, n.position); n.rotation.set(0, 0, 0.5 + 0.2 * Math.sin(t * 3)); n.visible = t > from; return; }
  n.visible = true;
  if (t < tIn) { const u = lin(t, tHold, tIn); kid.hand(1, T.a); T.a.y = Math.max(T.a.y, 0.9); n.position.lerpVectors(T.a, entry, u); n.position.y += 0.7 * 4 * u * (1 - u) * 0.6; n.rotation.set(0, 0, 0.5 + u * 5.5); return; }
  const u = lin(t, tIn, tBot), e = u * u * (3 - 2 * u);
  n.position.set(lerp(entry.x, rest.x, e) + 0.05 * Math.sin(t * 6) * (1 - u), lerp(0, rest.y, e), lerp(entry.z, rest.z, e));
  n.rotation.set(0, 0, lerp(PI, PI / 2 + 0.15, e) + 0.25 * Math.sin(t * 5) * (1 - u));
  if (t > tBot) { n.position.set(rest.x, rest.y, rest.z); n.rotation.z = PI / 2 + 0.15; }
  spl(t, tIn, entry.x, 0, entry.z, 1);
  bub.forEach((m, i) => { const uu = ((t - tIn) * 1.2 + i / bub.length) % 1; m.visible = t > tIn && t < tBot + 1.2; if (!m.visible) return; m.position.set(n.position.x + 0.08 * Math.sin(i * 2 + t * 4), Math.min(n.position.y + 0.2 + 2.2 * uu, -0.03), n.position.z); });
}
const N1REST = V(0.25, SEA_BOT + 0.05, 2.0), N2REST = V(0.6, SEA_BOT + 0.05, 1.3);
function posePort(t) {
  const on = t < c[2] + 0.1 || t >= c[8] - 0.1;
  kid.root.visible = on; nail1.visible = nail2.visible = on && false; carrier.g.visible = tug.visible = on; smoke.forEach(m => { m.visible = on; });
  nailBub.forEach(m => { m.visible = false; }); nailBub2.forEach(m => { m.visible = false; });
  if (!on) return;
  const end = t >= c[8] - 0.1;
  // el chico
  let handR, wR = 1, handL, wL = 0.0, look, mood;
  const X = -1.15;
  if (!end) {
    const wind = lin(t, 0.55, NAIL_HOLD);
    handR = t < 0.55 ? V(X + 0.6, DOCK_Y + 1.0, 1.35) : t < NAIL_HOLD ? V(X + 0.05 - 0.15 * wind, DOCK_Y + 1.2 + 0.35 * wind, 1.0) : V(X + 0.45, DOCK_Y + 1.0 - 0.1 * lin(t, NAIL_HOLD, NAIL_HOLD + 0.3), 1.4);
    wR = t < NAIL_HOLD + 0.5 ? 1 : 1 - lin(t, NAIL_HOLD + 0.5, NAIL_HOLD + 0.9);
    if (t > secretoT) { kid.headTop(T.a); handR = V(X + 0.22, DOCK_Y + 1.32, 1.05); wR = t < formaT - 0.1 ? win(t, secretoT, formaT - 0.1, 0.2) : 0; handL = V(X - 0.35, DOCK_Y + 1.35 + 0.05 * Math.sin(t * 9), 1.2); wL = t > formaT - 0.1 ? back(lin(t, formaT - 0.1, formaT + 0.2)) : 0; }
    look = t < 0.6 ? nail1.position.clone() : t < portaT ? V(nail1.position.x, Math.max(nail1.position.y, -0.6), 1.5) : t < secretoT ? V(CARRIER.x, 1.6, CARRIER.z) : V(X + 0.2, 1.2, 4);
    mood = moodAt(t, [[0, 'neutral'], [hundeT + 0.2, 'surprised'], [portaT - 0.2, 'neutral'], [cienT, 'surprised'], [flotaT, 'happy'], [secretoT + 0.1, 'worried'], [formaT, 'happy']]);
  } else {
    const wind = lin(t, c[8] - 0.1, N2_HOLD);
    handR = t < N2_HOLD ? V(X + 0.05 - 0.15 * wind, DOCK_Y + 1.1 + 0.4 * wind, 1.0) : V(X + 0.45, DOCK_Y + 1.0, 1.4); wR = t < N2_HOLD + 0.5 ? 1 : 1 - lin(t, N2_HOLD + 0.5, N2_HOLD + 0.9);
    if (t > barcoT - 0.2) { handR = V(X + 0.5, DOCK_Y + 1.35 + 0.05 * Math.sin(t * 8), 1.1); wR = back(lin(t, barcoT - 0.2, barcoT + 0.1)); }
    look = t < macizoT + 0.3 ? V(nail2.position.x, Math.max(nail2.position.y, -0.5), 1.5) : V(X + 0.3, 1.2, 4);
    mood = moodAt(t, [[0, 'neutral'], [N2_IN, 'surprised'], [macizoT + 0.2, 'neutral'], [barcoT, 'happy']]);
  }
  kid.pose(alive({ x: 0, z: 0, face: end ? 0.5 : t < portaT ? 0.55 : t < secretoT ? 0.15 : 0.3, y: Math.max(hop(t, formaT, 0.16), hop(t, hueco - 0.1, 0.18)), squash: settle(t, formaT + 0.4, 0.12) * breathe(t, 1),
    look, blink: blinkAt(t, 0.4), handR, wR, handL, wL, ...mood }, t, 0.6));
  kid.head.getWorldPosition(T.hK);
  // clavos
  nail1.visible = true; poseNail(nail1, t, NAIL_HOLD, NAIL_IN, NAIL_BOT, ENTRY1, N1REST, nailBub, splN1, -1);
  if (end) { nail2.visible = true; poseNail(nail2, t, N2_HOLD, N2_IN, N2_BOT, ENTRY2, N2REST, nailBub2, splN2, -1); } else nail2.visible = false;
  // portaaviones
  const SQ0 = agujeroT, FLY0 = agujeroT + 0.95, WIN = hundeAT - 0.3, WBOT = WIN + 0.95, BACK0 = c[1] - 0.15;
  const sq = lin(t, SQ0, FLY0 - 0.05), restore = back(lin(t, BACK0, BACK0 + 0.55));
  const cf = t < FLY0 ? 1 - 0.985 * sq * sq * (3 - 2 * sq) : t < BACK0 ? 0.015 : 0.015 + 0.985 * restore;      // el gigante se aplasta hasta casi nada y vuelve
  carrier.g.position.set(CARRIER.x, 0.02 * Math.sin(t * 0.9) + (1 - cf) * 0.7, CARRIER.z); carrier.g.rotation.z = 0.006 * Math.sin(t * 0.7); carrier.g.scale.set(CS * Math.max(cf, 0.001) * (1 + 0.35 * sq * (1 - sq) * 4), CS * Math.max(cf, 0.001) * (1 - 0.3 * sq * (1 - sq) * 4), CS * Math.max(cf, 0.001));
  const BREST = V(0.95, SEA_BOT + BALL_R, 2.0), BIN = V(0.95, 0, 1.9), BSRC = V(CARRIER.x - 0.3, 0.9, CARRIER.z + 0.6);
  ballC.visible = t > SQ0 + 0.35 && t < c[1] + 2;
  if (ballC.visible) {
    if (t < FLY0) { const u = lin(t, SQ0 + 0.35, FLY0); ballC.position.set(BSRC.x, BSRC.y + 0.2, BSRC.z); ballC.scale.setScalar(BALL_R * back(u)); }
    else if (t < WIN) { const u = lin(t, FLY0, WIN); ballC.scale.setScalar(BALL_R); ballC.position.lerpVectors(BSRC, BIN, u); ballC.position.y += 2.3 * 4 * u * (1 - u); ballC.rotation.z = u * 6; }
    else { const u = lin(t, WIN, WBOT), e = u * u * (3 - 2 * u); ballC.scale.setScalar(BALL_R); ballC.position.set(BIN.x, lerp(BIN.y, BREST.y, e), lerp(BIN.z, BREST.z, e)); }
  }
  splBallC(t, WIN, BIN.x, 0, BIN.z, 1.4);
  ballCub.forEach((m, i) => { const uu = ((t - WIN) * 1.3 + i / 8) % 1; m.visible = t > WIN && t < WBOT + 1.0; if (!m.visible) return; m.position.set(ballC.position.x + 0.2 * Math.sin(i * 2 + t * 4), Math.min(ballC.position.y + 0.6 + 1.6 * uu, -0.03), ballC.position.z); });
  carrier.radar.rotation.y = t * 2.2; carrier.flagG.rotation.y = 0.25 * Math.sin(t * 3);
  tug.position.y = 0.04 * Math.sin(t * 1.6); tug.rotation.z = 0.04 * Math.sin(t * 1.3); tug.position.x = 12.2 - 0.15 * t;
  smoke.forEach((m, i) => { const u = (t * 0.45 + i / smoke.length) % 1; m.position.set(tug.position.x - 0.2 - 0.9 * u, 1.35 + 1.6 * u, -2.6); m.scale.setScalar(0.5 + 1.6 * u); m.material.opacity = 0.85 * (1 - u); });
  sail.position.set(-3 + 0.12 * t, 0.02 * Math.sin(t * 1.4), -12.5); sail.rotation.z = 0.04 * Math.sin(t * 1.2);
  carrierSparks.forEach((m, i) => { const kk = (end ? popIn(t, hueco - 0.2, END + 2) : popIn(t, flotaT - 0.05, secretoT + 0.3)) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6));
    k.glyphAt(m, T.a.set(CARRIER.x, 1.2, CARRIER.z + 1.5), [-5.5, -2.5, 0.5, 3.5, 6.2][i], [1.6, 2.6, 2.2, 3.2, 1.4][i], Math.max(kk, 0), t * 1.5 + i); });
  k.glyphAt(qKid, T.hK, 0.1, 0.5, popIn(t, secretoT + 0.1, formaT - 0.05), 0.15 * Math.sin(t * 6));
  k.glyphAt(bangKid, T.hK, 0.25, 0.45, popIn(t, cienT - 0.05, flotaT) + popIn(t, formaT, c[2] + 0.2), 0.1 * Math.sin(t * 7));
  k.glyphAt(okKid, T.hK, 0.2, 0.5, end ? popIn(t, hueco - 0.1, END + 2) : 0, 0.1 * Math.sin(t * 6));
  k.glyphAt(xNail, T.n1.set(end ? N2REST.x : N1REST.x, SEA_BOT + 0.4, end ? 1.3 : 2.1), 0.0, 0.0, end ? popIn(t, N2_BOT, barcoT) : popIn(t, hundeAT + 0.6, c[1] + 0.2), 0.1 * Math.sin(t * 8));
}

function poseLab(t) {
  const on = (t >= c[2] - 0.1 && t < c[5] + 0.1) || (t >= c[7] - 0.1 && t < c[8] + 0.1);
  const maq = t >= c[7] - 0.1;
  sci.root.visible = on; [balance, ...pans, steelCube, counter, ram, ballP, ballT, bowl, tankG, tankWater, tankSurf, tankLine, stream, jar, jarWater, model.g, ...tankFish].forEach(m => { m.visible = on; });
  waterCubes.forEach(m => { m.visible = false; }); upArrows.forEach(m => { m.visible = false; }); sideArrows.forEach(m => { m.visible = false; }); leak.forEach(m => { m.visible = false; });
  [bowlBub, ballBub, modelBub].forEach(a => a.forEach(m => { m.visible = false; }));
  if (!on) return;
  // balanza: un cubo de acero contra ocho de agua del mismo tamaño
  const n = Math.min(8, Math.floor(lin(t, ochoT - 0.6, ochoT + 0.55) * 8.999));
  const tilt = 0.32 * (1 - n / 8) + 0.02 * Math.sin(t * 3) * (n < 8 ? 1 : 0.3);
  beam.rotation.z = tilt;
  pans.forEach((p, i) => { const x = BX + p.userData.x * Math.cos(tilt), y = 1.66 + p.userData.x * Math.sin(tilt) - 0.48; p.position.set(x, y, 0.16); });
  steelCube.position.set(pans[0].position.x, pans[0].position.y + 0.02, 0.16);
  waterCubes.forEach((m, i) => { const vis = i < n; m.visible = vis; if (!vis) return; const col = i % 2, row = Math.floor(i / 2), pop = back(lin(t, ochoT - 0.6 + i * 0.144, ochoT - 0.45 + i * 0.144));
    m.position.set(pans[1].position.x + (col - 0.5) * 0.17, pans[1].position.y + 0.02 + row * 0.165, 0.16); m.scale.setScalar(Math.max(pop, 0.001)); });
  drawCount(n); counter.position.set(BX + 0.6, 2.15 + 0.03 * Math.sin(t * 3), 0.2); const cs = popIn(t, ochoT - 0.6, c[3]); counter.visible = cs > 0.01; counter.scale.setScalar(Math.max(cs, 0.001));
  // la científica
  let p, handR, wR = 0, handL, wL = 0;
  const SX0 = BX + 1.25, SX1 = PRX + 0.75;
  if (maq) p = { x: SX1, face: 0.35 };
  else if (t < asiT - 0.15) p = { x: SX0, face: -0.25 };
  else if (t < bolaT - 0.05) p = go(t, asiT - 0.15, bolaT - 0.1, SX0, SX1, 0.5);
  else p = { x: SX1, face: 0.55 };
  const TOSS = bolaT + 0.05, BALL_IN = TOSS + 0.32, BALL_BOT = hunde2T + 0.05;
  if (!maq) {
    if (t < asiT - 0.15) { handL = V(SX0 - 0.45, 1.15 + 0.05 * Math.sin(t * 6), 0.45); wL = 1; handR = V(SX0 + 0.28, 1.0, 0.55); wR = 0.9; }
    else if (t < TOSS + 0.3) { handR = t < TOSS - 0.25 ? V(p.x + 0.28, 1.0, 0.6) : V(p.x + 0.35, 1.25 + 0.25 * lin(t, TOSS - 0.25, TOSS), 0.5); wR = p.walk ? 0.6 : 1; }
    else if (t < c[4]) { handR = talk(t, p.x, 0.9, 1); wR = 0.7; handL = V(p.x - 0.3, 1.1, 0.7); wL = 0.5; }
    else { handR = V(p.x + 0.4, 1.2 + 0.04 * Math.sin(t * 7), 0.55); wR = win(t, c[4], c[5], 0.2); handL = talk(t, p.x, 0.9, -1); wL = 0.6; }
  } else { handL = V(p.x - 0.32, 1.12, 0.72); wL = 0.7; handR = t > hunde3T ? V(p.x + 0.35, 1.25, 0.6) : talk(t, p.x, 0.9, 1); wR = 0.8; }
  const lookS = maq ? V(TX, 1.1, 0.3) : t < asiT - 0.15 ? V(BX, 1.4, 0.5) : p.walk ? p.look : t < c[3] ? V(TX, 1.0, 0.3) : t < boteT + 0.2 ? V(PRX, 0.9, 0.3) : t < fuerzaT ? V(TX, 1.1, 0.3) : V(JX, 1.0, 0.4);
  sci.pose(alive({ z: 0.95, ...p, y: Math.max(hop(t, hunde2T, 0.12), hop(t, boteT + 0.1, 0.12), hop(t, corrioT, 0.1), hop(t, hunde3T + 0.1, 0.1)), squash: (p.walk ? 1 : settle(t, hunde2T + 0.4, 0.1)) * breathe(t, 2),
    look: lookS, blink: blinkAt(t, 1.1), handR, wR, handL, wL,
    ...moodAt(t, maq ? [[0, 'neutral'], [cascoT, 'worried'], [hunde3T, 'surprised'], [hunde3T + 0.5, 'happy']] : [[0, 'neutral'], [ochoT, 'surprised'], [asiT - 0.2, 'neutral'], [hunde2T, 'surprised'], [aplastaT, 'neutral'], [boteT, 'happy'], [empuja2T, 'neutral'], [arribaT, 'surprised'], [corrioT, 'happy']]) }, t, 1.7));
  sci.head.getWorldPosition(T.hS);
  // la bola que se tira y se hunde
  const tankFloor = TANK.y0 + 0.13, ballRest = V(TX - 0.45, tankFloor, 0.05);
  if (t < TOSS) { sci.hand(1, ballT.position); ballT.position.z += 0.06; }
  else if (t < BALL_IN) { const u = lin(t, TOSS, BALL_IN); sci.hand(1, T.a); ballT.position.lerpVectors(T.a, T.b.set(ballRest.x, LEVEL0, 0.05), u); ballT.position.y += 0.5 * 4 * u * (1 - u); }
  else { const u = lin(t, BALL_IN, BALL_BOT); ballT.position.set(ballRest.x, lerp(LEVEL0, tankFloor, u * u * (3 - 2 * u)), 0.05); }
  ballT.visible = true;
  if (maq) ballT.position.copy(ballRest);
  splBall(t, BALL_IN, ballRest.x, LEVEL0, 0.05, 0.6);
  ballBub.forEach((m, i) => { const u = ((t - BALL_IN) * 1.3 + i / 6) % 1; m.visible = !maq && t > BALL_IN && t < BALL_BOT + 1.0; if (!m.visible) return; m.position.set(ballRest.x + 0.05 * Math.sin(i * 2 + t * 4), Math.min(ballT.position.y + 0.1 + 0.6 * u, LEVEL0 - 0.08), 0.05); m.scale.setScalar(m.userData.s * 0.6 * (1 - 0.6 * u)); });
  // prensa: baja de golpe, aplasta la bola y la deja en forma de bote
  const HIT = aplastaT + 0.18, MORPH = HIT + 0.12, HOPB = boteT + 0.05, BOWL_IN = HOPB + 0.45;
  const restY = TOP + 0.6, hitY = TOP + 0.06 + 0.07;
  let ry = restY + 0.05 * Math.sin(t * 2);
  if (!maq && t > aplastaT - 0.4 && t < HIT) ry = lerp(restY, restY + 0.15, prog(t, aplastaT - 0.4, HIT - 0.1)) - (restY + 0.15 - hitY) * lin(t, HIT - 0.1, HIT) ** 2;
  else if (!maq && t >= HIT && t < HIT + 0.9) ry = lerp(hitY, restY, prog(t, HIT + 0.25, HIT + 0.9));
  ram.position.set(PRX, ry, 0);
  const sq = t < HIT - 0.02 ? 1 : 0;
  ballP.visible = !maq && t < MORPH; ballP.position.set(PRX, TOP + 0.06 + 0.12 * (sq ? 1 : 0.4), 0); ballP.scale.set(sq ? 0.12 : 0.18, sq ? 0.12 : 0.05, sq ? 0.12 : 0.18);
  pressStars.forEach((m, i) => { const kk = maq ? 0 : popIn(t, HIT, HOPB); const a = t * 4 + i * PI / 2; k.glyphAt(m, T.a.set(PRX, TOP + 0.3, 0.1), Math.cos(a) * 0.4, Math.sin(a) * 0.1 + 0.05, kk, t * 3); });
  puffPress(t, HIT, PRX - 0.2, 0.2, -1, TOP + 0.1);
  // el bote: sale de la prensa y salta a la pecera
  const level = maq ? LEVEL0 : LEVEL0 + 0.06 * back(lin(t, BOWL_IN, BOWL_IN + 0.35)) - 0.03 * lin(t, BOWL_IN + 0.4, fuerzaT);
  const bowlFloat = V(TX + 0.2, level + 0.05, 0.02);
  if (maq) bowl.visible = false;
  else if (t < MORPH) bowl.visible = false;
  else if (t < HOPB) { bowl.visible = true; bowl.position.set(PRX, TOP + 0.06 + BOWL_R * 0.62, 0); bowl.scale.setScalar(Math.max(back(lin(t, MORPH, MORPH + 0.3)), 0.001)); bowl.rotation.set(0, 0, 0); }
  else if (t < BOWL_IN) { const u = lin(t, HOPB, BOWL_IN); bowl.visible = true; bowl.scale.setScalar(1); bowl.position.lerpVectors(T.a.set(PRX, TOP + 0.06 + BOWL_R * 0.62, 0), bowlFloat, u); bowl.position.y += 0.75 * 4 * u * (1 - u); bowl.rotation.z = -PI * 2 * u; }
  else { bowl.visible = true; bowl.scale.setScalar(1); bowl.position.set(bowlFloat.x, bowlFloat.y + 0.012 * Math.sin(t * 2.2) + (settle(t, BOWL_IN, 0.6) - 1) * 0.1, bowlFloat.z); bowl.rotation.set(0.03 * Math.sin(t * 1.7), 0, 0.04 * Math.sin(t * 1.4)); }
  splB(t, BOWL_IN, bowlFloat.x, level, 0.02, 0.7);
  tankWater.scale.y = level - TANK.y0; tankSurf.position.set(TX, level + 0.004 * Math.sin(t * 3), 0); tankLine.position.y = level + 0.004 * Math.sin(t * 3 + 1);
  // flechas: agua corrida hacia los costados y empuje hacia arriba
  sideArrows.forEach((m, i) => { const s = i ? 1 : -1, kk = maq ? 0 : popIn(t, empujaT - 0.05, c[4] + 0.4); m.visible = kk > 0.01; if (!m.visible) return; m.position.set(bowlFloat.x + s * (BOWL_R + 0.05 + 0.04 * Math.sin(t * 8)), level - 0.06, 0.3); m.rotation.set(0, 0, -s * PI / 2); m.scale.setScalar(Math.max(kk, 0.001)); });
  upArrows.forEach((m, i) => { const grow = 0.55 + 0.6 * prog(t, arribaT - 0.2, arribaT + 0.5), kk = maq ? 0 : popIn(t, empuja2T - 0.05 + i * 0.08, c[5] + 0.3) * grow; m.visible = kk > 0.01; if (!m.visible) return;
    m.position.set(bowlFloat.x + [-0.14, 0, 0.14][i], TANK.y0 + 0.06 + 0.02 * Math.sin(t * 6 + i), 0.32); m.rotation.set(0, 0, 0); m.scale.set(Math.max(kk, 0.001), Math.max(kk, 0.001), Math.max(kk, 0.001)); });
  // chorro a la jarra y báscula
  const flow = maq ? 0 : win(t, BOWL_IN + 0.25, corrioT + 0.2, 0.15);
  stream.visible = flow > 0.05; stream.scale.set(1, 1, 1); stream.material.opacity = 0.8 * flow;
  const fill = maq ? 0.17 : 0.17 * prog(t, BOWL_IN + 0.3, corrioT + 0.3);
  jarWater.scale.set(1, Math.max(fill, 0.001), 1); jarWater.visible = fill > 0.002;
  dialN.rotation.z = 1.3 - 2.6 * (fill / 0.17) + 0.04 * Math.sin(t * 9) * flow;
  k.glyphAt(eqMark, T.a.set((bowlFloat.x + JX) / 2 + 0.25, TOP + 0.95, 0.4), 0, 0, maq ? 0 : popIn(t, corrioT - 0.05, c[5] + 0.2), 0.06 * Math.sin(t * 5));
  // la maqueta: flota, le entra agua por el agujero y baja al fondo
  const mBase = V(TX + 0.1, LEVEL0 + 0.005, -0.02), SINK0 = pesaT - 0.25, SINK1 = hunde3T + 0.35;
  const sink = maq ? prog(t, SINK0, SINK1) : 0;
  model.g.visible = maq; model.g.position.set(mBase.x, lerp(mBase.y + 0.008 * Math.sin(t * 2), TANK.y0 + 0.085 + 0.02, sink), mBase.z); model.g.rotation.set(0.02 * Math.sin(t * 1.5), 0.15, 0.03 * Math.sin(t * 1.3) - 0.12 * sink * (1 - sink) * 4 + 0.05 * sink);
  model.radar.rotation.y = t * 3;
  if (maq) { model.holeM.getWorldPosition(T.model);
    leak.forEach((m, i) => { const u = ((t - entraT) * 1.6 + i / 8) % 1; m.visible = t > entraT - 0.1 && t < SINK1; if (!m.visible) return; m.position.set(T.model.x + 0.25 * (1 - u), T.model.y + 0.06 * Math.sin(PI * u), T.model.z + 0.12 * (1 - u)); m.scale.setScalar(0.018 * (0.8 + 0.4 * Math.sin(PI * u))); });
    modelBub.forEach((m, i) => { const u = ((t - cascoT) * 1.1 + i / 10) % 1; m.visible = t > cascoT && t < SINK1 + 0.8; if (!m.visible) return; m.position.set(mBase.x - 0.5 + ((i * 0.37) % 1) * 1.0, TANK.y0 + 0.12 + (LEVEL0 - TANK.y0 - 0.2) * u, 0.05 + 0.1 * Math.sin(i)); m.scale.setScalar(m.userData.s * 0.55 * (1 - 0.75 * u)); }); }
  tankFish.forEach((f, i) => { const u = ((t * (0.22 + 0.06 * i) + i * 0.5) % 1), dir = i ? -1 : 1; f.position.set(TX + dir * (-0.7 + 1.4 * u), TANK.y0 + 0.22 + 0.1 * i + 0.03 * Math.sin(t * 2 + i), -0.2 + 0.12 * i); f.rotation.y = dir > 0 ? 0 : PI; f.userData.tl.rotation.y = 0.5 * Math.sin(t * 9 + i); });
  k.glyphAt(bangSci, T.hS, 0.3, 0.45, maq ? popIn(t, hunde3T, c[8]) : popIn(t, hunde2T, c[3]) + popIn(t, boteT, empujaT) + popIn(t, arribaT, fuerzaT), 0.1 * Math.sin(t * 7));
  k.glyphAt(qSci, T.hS, -0.25, 0.5, maq ? popIn(t, cascoT, hunde3T - 0.1) : 0, 0.12 * Math.sin(t * 6));
}

function poseBath(t) {
  const on = t >= c[5] - 0.1 && t < c[6] + 0.1;
  arch.root.visible = on; [tubWater, ...foam, ...steam].forEach(m => { m.visible = on; }); levelArrows.forEach(m => { m.visible = false; }); dropsA.forEach(m => { m.visible = false; });
  if (!on) return;
  const rise = lin(t, subirT - 0.1, gritoT);
  const wl = 0.52 + 0.14 * rise + 0.01 * Math.sin(t * 2.5);
  tubWater.position.set(TUB.x, wl, TUB.z); tubWater.scale.set(1.55 * (0.93 + 0.08 * rise), 0.93 + 0.08 * rise, 1);
  foam.forEach((m, i) => { const a = i / foam.length * PI * 2 + 0.2 * Math.sin(t * 0.8 + i); m.position.set(TUB.x + Math.cos(a) * 0.75, wl + 0.02, TUB.z + Math.sin(a) * 0.42); });
  steam.forEach((m, i) => { const u = (t * 0.35 + i / steam.length) % 1; m.position.set(TUB.x - 0.6 + ((i * 0.41) % 1) * 1.2 + 0.15 * Math.sin(t + i), RIM + 0.15 + 1.4 * u, TUB.z - 0.2); m.scale.setScalar(0.6 + 1.4 * u); m.material.opacity = 0.35 * Math.sin(PI * u); });
  const UP = gritoT - 0.05, standK = back(lin(t, UP, UP + 0.3));
  const y = lerp(-0.4, 0.06, standK) + hop(t, eurekaT - 0.05, 0.12);
  const ax = TUB.x - 0.15;
  let handL, handR, wL = 1, wR = 1, look;
  if (t < UP) {
    handR = t < subirT - 0.2 ? V(ax + 0.12, 0.98 + 0.02 * Math.sin(t * 4), 0.45) : V(ax + 0.45, 0.72, 0.4);       // mano en el mentón, después señala el agua
    handL = V(ax - 0.55, RIM + 0.05, 0.25); wL = 0.9;
    look = t < leyendaT ? V(ax + 0.4, 1.9, 2.6) : t < subirT - 0.2 ? V(ax, 1.2, 2.6) : V(ax + 0.6, 0.6, 0.6);
  } else {
    handL = V(ax - 0.42, 1.65 + y + 0.06 * Math.sin(t * 10), 0.3); handR = V(ax + 0.42, 1.65 + y + 0.06 * Math.sin(t * 10 + 1), 0.3);
    look = V(ax, 1.3, 2.6);
  }
  arch.pose(alive({ x: ax, y, z: TUB.z, face: 0.1, squash: settle(t, UP + 0.3, 0.14) * breathe(t, 3), look, blink: blinkAt(t, 0.9), handL, wL, handR, wR,
    ...moodAt(t, [[0, 'happy'], [arquiT, 'neutral'], [subirT, 'surprised'], [gritoT + 0.1, 'happy']]) }, t, 2.2));
  arch.head.getWorldPosition(T.hA);
  levelArrows.forEach((m, i) => { const kk = popIn(t, subirT - 0.05, gritoT + 0.2); m.visible = kk > 0.01; if (!m.visible) return; m.position.set(TUB.x + (i ? 0.75 : -0.85), wl + 0.08 + 0.05 * Math.sin(t * 8), TUB.z + 0.5); m.scale.setScalar(Math.max(kk, 0.001)); });
  dropsA.forEach((m, i) => { const u = (t - UP - (i % 3) * 0.05) / 0.8; if (!(u > 0 && u < 1)) return; m.visible = true; const a = i / dropsA.length * PI * 2;
    m.position.set(TUB.x + Math.cos(a) * (0.4 + 0.7 * u), RIM + 0.1 + 1.3 * u - 1.8 * u * u, TUB.z + 0.35 + Math.sin(a) * 0.3 * u); });
  k.glyphAt(qArch, T.hA, 0.3, 0.5, popIn(t, arquiT, subirT - 0.1), 0.12 * Math.sin(t * 6));
  k.glyphAt(bulb, T.hA, 0.3, 0.5, popIn(t, subirT, c[6] + 0.2), 0.1 * Math.sin(t * 8));
}

function poseSection(t) {
  const on = t >= c[6] - 0.1 && t < c[7] + 0.1;
  [ship, hook, ghost, miniShip, wSignA, wSignB, gBal, ...gPans, ...slings].forEach(m => { m.visible = on; }); botArrows.forEach(m => { m.visible = false; }); sArrows.forEach(m => { m.visible = false; });
  seaC.meshes.forEach(m => { m.visible = on; });
  if (!on) return;
  const appear = back(lin(t, c[6] - 0.05, c[6] + 0.3));
  const REL = bajaT - 0.05, LAND = mismoT + 0.15;
  const sub = prog(t, REL, LAND);                                            // cuánto bajó (0 = colgado, 1 = flotando)
  const sy = lerp(REST_Y + 1.25, REST_Y, sub) + (t > LAND ? (settle(t, LAND, 0.5) - 1) * 0.12 : 0) + 0.02 * Math.sin(t * 1.6) * sub;
  ship.position.set(CX, sy, 0); ship.scale.setScalar(Math.max(appear, 0.001)); ship.rotation.z = 0.015 * Math.sin(t * 1.2);
  sEyes.forEach(e => { e.p.position.set(0.012 * Math.sin(t * 1.3), sub < 1 && t > REL ? -0.02 : 0.012, 0.002); e.g.scale.y = Math.max(1 - 0.92 * blinkAt(t, 0.5), 0.08); });
  airMat.color.set(t > aireT - 0.1 && t < bajaT ? (Math.sin(t * 12) > 0 ? 0xffffff : 0xd4efff) : 0xeaf7ff);
  airBubs.forEach((m, i) => { const [px, py] = m.userData.p, u = (t * 0.25 + py) % 1; m.position.set(-1.3 + px * 2.6 + 0.05 * Math.sin(t * 2 + i), -0.85 + 1.65 * u, 0.02); m.scale.setScalar(0.7 + 0.5 * Math.sin(PI * u)); });
  // gancho y eslingas: lo sostiene hasta "baja", después lo suelta y sube
  const hookY = sy + 2.6 + 3.5 * prog(t, REL, REL + 1.2);
  hook.position.set(CX, hookY, 0.05);
  slings.forEach((m, i) => { const s = i ? 1 : -1; const a = T.a.set(CX + s * 1.9, sy + 1.14, 0.05), b = T.b.set(CX, hookY - 0.2, 0.05); const vis = t < REL + 0.05; m.visible = vis; if (!vis) return; m.position.copy(a).lerp(b, 0.5); m.scale.y = a.distanceTo(b); m.quaternion.setFromUnitVectors(Yax, T.c.subVectors(b, a).normalize()); });
  splShip(t, REL + 0.25, CX, 0, 0.55, 2.2);
  // flechas del agua: crecen a medida que se hunde
  botArrows.forEach((m, i) => { const kk = sub * popIn(t, REL + 0.2, c[7] + 0.3); m.visible = kk > 0.02; if (!m.visible) return; m.position.set(CX + [-1.0, -0.5, 0, 0.5, 1.0][i], sy - 1.1 - 0.62 * kk - 0.04 * Math.sin(t * 6 + i), 0.3); m.scale.setScalar(Math.max(kk, 0.001) * (1.0 + 0.4 * sub)); });
  sArrows.forEach((m, i) => { const s = i ? 1 : -1, kk = sub * popIn(t, REL + 0.4, c[7] + 0.3); m.visible = kk > 0.02; if (!m.visible) return; m.position.set(CX + s * (1.75 + 0.45 * kk), sy - 0.45, 0.3); m.rotation.z = s * PI / 2; m.scale.setScalar(Math.max(kk, 0.001)); });
  ghostOutline.visible = t > correT - 0.3;
  // el agua desplazada sube a la balanza
  const LIFT0 = correT - 0.1, LIFT1 = mismoT - 0.15;
  const gu = prog(t, LIFT0, LIFT1);
  ghost.visible = t > LIFT0 - 0.05;
  const pansY = (tilt) => [-1, 1].map(s => GB.y + 0.05 + s * 1.0 * Math.sin(tilt) - 0.75);
  const tilt = 0.28 * (1 - back(lin(t, LIFT1, LIFT1 + 0.45))) + 0.015 * Math.sin(t * 3);
  gBeam.rotation.z = tilt;
  const py = pansY(tilt);
  gPans.forEach((p, i) => { p.position.set(GB.x + (i ? 1 : -1) * Math.cos(tilt) * 1.0, py[i], GB.z); });
  miniShip.position.set(gPans[0].position.x, gPans[0].position.y + 0.03 + 0.19, GB.z + 0.02);
  const gs = lerp(1, 0.2, gu);
  ghost.position.set(lerp(CX, gPans[1].position.x, gu), lerp(sy - REST_Y + 0.0, gPans[1].position.y + 0.03 + 0.18, gu) + 0.6 * Math.sin(PI * gu), 0.45 + 0.1 * gu);
  ghost.scale.setScalar(gs); ghost.rotation.z = 0.2 * Math.sin(PI * gu);
  wSignA.position.set(gPans[0].position.x, gPans[0].position.y - 0.28, GB.z + 0.1); wSignB.position.set(gPans[1].position.x, gPans[1].position.y - 0.28, GB.z + 0.1);
  const sA = popIn(t, LIFT0, END + 2), sB = popIn(t, LIFT1, END + 2); wSignA.scale.setScalar(Math.max(sA, 0.001)); wSignB.scale.setScalar(Math.max(sB, 0.001));
  k.glyphAt(eqBig, T.a.set(GB.x, GB.y + 0.55, GB.z), 0, 0, popIn(t, LIFT1 + 0.35, END + 2), 0.06 * Math.sin(t * 5));
  shipSparks.forEach((m, i) => { const kk = popIn(t, LIFT1 + 0.3, END + 2) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); k.glyphAt(m, T.b.set(GB.x, GB.y - 0.3, GB.z), [-1.4, 1.4, -1.1, 1.2][i], [0.4, 0.5, -0.5, -0.4][i], Math.max(kk, 0), t * 1.5 + i); });
  fishC.forEach(f => { const u = ((t * f.sp + f.off) % 14), x = CX + (f.dir > 0 ? -7 + u : 7 - u); f.g.position.set(x, f.y + 0.1 * Math.sin(t * 2 + f.off), f.z); f.g.rotation.y = f.dir > 0 ? 0 : PI; f.g.userData.tl.rotation.y = 0.5 * Math.sin(t * 9 + f.off); });
}

// ---------- cámara ----------
const KX = -1.15;
k.shots([
  { t: 0, pos: [0.0, 1.1, 6.6], look: [0.8, 0.9, -6] },                                      // el clavo cayendo con el gigante atrás
  { t: NAIL_IN + 0.05, pos: [0.9, -0.6, 6.6], look: [0.7, -1.25, 1.2] },                      // bajo el agua, primer plano
  { t: NAIL_IN + 0.75, pos: [0.9, -1.5, 6.2], look: [0.5, -2.15, 1.5], glide: true },         // lo sigue hasta el fondo
  { t: portaT - 0.1, pos: [4.3, 0.3, 3.6], look: [6.0, 2.0, -6] },                            // contrapicado: el casco enorme
  { t: cienT + 0.1, pos: [4.8, 2.2, 10.5], look: [4.8, 1.6, -6] },                            // general
  { t: tambienT - 0.1, pos: [1.0, 3.4, 0.5], look: [1.8, 1.6, -6.2] },                        // detalle: la cubierta, aviones de acero
  { t: flotaT - 0.1, pos: [3.4, 0.6, 6.0], look: [3.4, 0.15, -6] },                           // a ras del agua: flota
  { t: agujeroT - 0.1, pos: [6.6, 1.0, 7.5], look: [5.2, 0.9, -6] },                           // el gigante empieza a aplastarse
  { t: agujeroT + 0.85, pos: [1.8, 1.4, 7.4], look: [1.4, 0.8, 0.5] },                         // la bola vuela y cae junto al clavo
  { t: hundeAT + 0.1, pos: [1.0, -0.9, 6.4], look: [0.8, -1.5, 1.9] },                        // bajo el agua: se hunde la bola
  { t: clavoAT - 0.25, pos: [0.6, -1.9, 6.8], look: [0.6, -2.2, 2.0] },                     // el clavo del fondo, con la X
  { t: secretoT, pos: [-1.05, 1.62, 3.9], look: [-1.05, 1.42, 1.0] },
  { t: formaT - 0.3, pos: [-0.75, 1.5, 6.2], look: [-0.75, 1.15, 1.0] },
  { t: c[2], pos: [BX + 0.9, 1.4, 5.0], look: [BX + 0.9, 1.25, 0], cut: true },
  { t: ochoT + 0.1, pos: [BX + 1.15, 1.4, 3.9], look: [BX + 1.15, 1.35, 0] },
  { t: asiT - 0.2, pos: [BX + 1.2, 1.5, 5.4], look: [BX + 1.2, 1.2, 0] },
  { t: bolaT, pos: [PRX + 1.1, 1.35, 5.2], look: [PRX + 1.1, 1.1, 0], glide: true },
  { t: hunde2T - 0.15, pos: [TX - 0.4, 0.95, 2.6], look: [TX - 0.4, 0.95, 0] },
  { t: c[3] + 0.05, pos: [PRX + 0.5, 1.25, 3.8], look: [PRX + 0.5, 1.1, 0] },
  { t: boteT - 0.25, pos: [PRX + 0.5, 1.05, 3.4], look: [PRX + 0.5, 0.95, 0] },
  { t: boteT + 0.15, pos: [TX - 0.6, 1.4, 4.6], look: [TX - 0.6, 1.15, 0] },
  { t: empujaT - 0.15, pos: [TX + 0.25, 1.2, 2.7], look: [TX + 0.25, 1.1, 0] },
  { t: c[4] + 0.05, pos: [TX + 0.2, 1.3, 3.8], look: [TX + 0.2, 1.1, 0] },
  { t: c[4] + 1.5, pos: [JX - 0.6, 1.25, 3.9], look: [JX - 0.6, 1.0, 0] },
  { t: empuja2T, pos: [TX + 0.2, 0.95, 2.4], look: [TX + 0.2, 1.05, 0] },
  { t: arribaT, pos: [TX + 0.2, 0.75, 2.9], look: [TX + 0.2, 1.15, 0], glide: true },
  { t: fuerzaT - 0.05, pos: [JX - 0.2, 1.35, 3.8], look: [JX - 0.2, 1.0, 0] },
  { t: corrioT - 0.3, pos: [TX + 0.9, 1.35, 4.9], look: [TX + 0.9, 1.1, 0] },
  { t: c[5], pos: [AX, 1.55, 7.2], look: [AX, 1.2, 0], cut: true },
  { t: leyendaT - 0.3, pos: [AX - 0.15, 1.2, 4.0], look: [AX - 0.15, 1.05, 0] },
  { t: subirT - 0.05, pos: [AX - 0.1, 1.1, 4.2], look: [AX - 0.1, 0.85, 0] },
  { t: gritoT - 0.1, pos: [AX - 0.1, 1.55, 6.0], look: [AX - 0.1, 1.4, 0] },
  { t: eurekaT, pos: [AX - 0.15, 1.75, 3.6], look: [AX - 0.15, 1.65, 0] },
  { t: c[6], pos: [CX, 0.7, 12.5], look: [CX, 0.6, 0], cut: true },
  { t: aireT - 0.25, pos: [CX - 0.2, 1.25, 6.4], look: [CX - 0.2, 1.1, 0] },
  { t: bajaT, pos: [CX + 0.3, 0.2, 11.5], look: [CX + 0.3, -0.3, 0] },
  { t: correT - 0.1, pos: [CX + 1.6, 0.5, 11.0], look: [CX + 1.6, 0.3, 0] },
  { t: mismoT - 0.55, pos: [GB.x - 0.5, 2.0, 7.4], look: [GB.x - 0.5, 1.85, 0], glide: true },
  { t: c[7] - 0.05, pos: [GB.x - 0.35, 2.0, 6.2], look: [GB.x - 0.35, 1.9, 0], glide: true },
  { t: c[7], pos: [TX + 0.1, 1.35, 4.4], look: [TX + 0.1, 1.1, 0], cut: true },
  { t: cascoT - 0.2, pos: [TX + 0.25, 1.15, 2.4], look: [TX + 0.25, 1.1, 0] },
  { t: pesaT - 0.1, pos: [TX - 0.3, 1.3, 4.3], look: [TX - 0.3, 1.1, 0] },
  { t: hunde3T - 0.15, pos: [TX + 0.1, 0.95, 2.7], look: [TX + 0.1, 0.95, 0] },
  { t: c[8], pos: [-0.5, 1.0, 7.0], look: [-0.45, 0.5, 1.0], cut: true },
  { t: N2_IN + 0.1, pos: [0.45, -0.7, 6.6], look: [0.5, -1.35, 1.2], glide: true },
  { t: macizoT + 0.2, pos: [0.5, -0.8, 6.0], look: [0.5, -1.45, 1.2], glide: true },
  { t: barcoT - 0.1, pos: [3.6, 1.8, 19], look: [3.6, 0.8, -5] },
  { t: hueco - 0.05, pos: [2.4, 1.3, 12.5], look: [2.4, 0.6, -3] },
]);

// ---------- carteles ----------
tag({ text: '¡SE HUNDE!', big: true, off: BIG, from: -0.4, to: NAIL_IN + 0.25 });                    // ya legible en el cuadro 0
tag({ text: '100.000 TONELADAS', big: true, off: BIG, from: cienT, to: tambienT - 0.05 });
tag({ text: 'También de acero', at: () => T.c.set(CARRIER.x - 2.5, 0.7, CARRIER.z + 1.0), off: [-60, -330], from: tambienT, to: flotaT });
tag({ text: '¡FLOTA!', big: true, off: BIG, from: flotaT - 0.05, to: agujeroT - 0.2 });
tag({ text: '¡APLASTADO!', big: true, off: BIG, from: agujeroT - 0.05, to: hundeAT - 0.1 });
tag({ text: '¡SE HUNDE!', big: true, off: BIG, from: hundeAT, to: c[1] });
tag({ text: '¿Por qué?', big: true, off: [540, 230], from: secretoT + 0.1, to: formaT - 0.1 });
tag({ text: 'LA FORMA', big: true, off: [540, 230], from: formaT, to: c[2] });
tag({ text: 'Acero', at: () => steelCube.position, off: [-110, -170], from: c[2] + 0.2, to: asiT - 0.2 });
tag({ text: 'Agua', at: () => pans[1].position, off: [130, -290], from: ochoT - 0.5, to: asiT - 0.2 });
tag({ text: '8 VECES MÁS PESADO', big: true, off: [540, 560], from: ochoT + 0.4, to: bolaT - 0.2 });
tag({ text: 'Bola maciza', at: () => ballT.position, off: [-150, -200], from: bolaT - 0.1, to: hunde2T });
tag({ text: '¡AL FONDO!', big: true, off: BIG, from: hunde2T, to: c[3] });
tag({ text: 'Bola igual', at: () => ballP.position, off: [-130, -230], from: c[3] + 0.1, to: aplastaT + 0.3 });
tag({ text: 'FORMA DE BOTE', big: true, off: BIG, from: boteT - 0.1, to: empujaT });
tag({ text: 'Agua corrida', at: () => T.bowl.set(TX + 0.75, LEVEL0 + 0.05, 0.3), off: [120, -260], from: empujaT, to: c[4] + 0.2 });
tag({ text: 'EMPUJE HACIA ARRIBA', big: true, off: BIG, from: arribaT - 0.3, to: fuerzaT });
tag({ text: 'Agua que corrió', at: () => jar.position, off: [-230, -330], from: fuerzaT, to: c[5] });
tag({ text: '= PESO DEL BOTE', big: true, off: BIG, from: corrioT - 0.05, to: c[5] });
tag({ text: 'Arquímedes', at: () => T.hA, off: [-220, -330], from: c[5] + 0.15, to: leyendaT - 0.2 });
tag({ text: 'Según la leyenda…', off: [540, 330], from: leyendaT - 0.2, to: gritoT - 0.1 });
tag({ text: 'El agua sube', at: () => tubWater.position, off: [200, 150], from: subirT, to: gritoT });
tag({ text: '¡EUREKA!', big: true, off: BIG, from: eurekaT - 0.05, to: c[6] });
tag({ text: 'Casco de acero', at: () => T.a.set(CX - 1.2, ship.position.y + 0.2, 0.1), off: [90, -380], from: c[6] + 0.25, to: aireT - 0.1 });
tag({ text: 'LLENA DE AIRE', big: true, off: [540, 230], from: aireT - 0.1, to: bajaT + 0.3 });
tag({ text: 'Agua que corre', at: () => ghost.position, off: [-90, 260], from: correT, to: mismoT - 0.3 });
tag({ text: 'MISMO PESO', big: true, off: BIG, from: mismoT - 0.1, to: c[7] });
tag({ text: 'Maqueta', at: () => model.g.position, off: [-140, -230], from: c[7] + 0.15, to: cascoT });
tag({ text: 'Entra agua', at: () => T.model, off: [-110, -260], from: cascoT, to: pesaT + 0.3 });
tag({ text: '¡SE HUNDE!', big: true, off: BIG, from: hunde3T - 0.05, to: c[8] });
tag({ text: 'MACIZO = SE HUNDE', big: true, off: BIG, from: macizoT - 0.3, to: barcoT - 0.15 });
tag({ text: 'HUECO = FLOTA', big: true, off: BIG, from: barcoT, to: END + 1 });

// ---------- sonidos ----------
sfx(NAIL_IN, 'splash', 0.6); sfx(vozImpT, 'riser_to', 0.9); sfx(vozImpT, 'boom', 0.4); sfx(hundeAT + 0.3, 'thud', 0.5); sfx(NAIL_BOT - 0.05, 'thud', 0.4);
sfx(cienT - 0.05, 'riser_to', 1); sfx(cienT - 0.05, 'boom', 0.5);
sfx(formaT, 'tap', 0.7);
sfx(bolaT + 0.37, 'splash', 0.45); sfx(hunde2T, 'thud', 0.7);
sfx(aplastaT + 0.18, 'clang', 0.7); sfx(aplastaT + 0.18, 'thud', 0.8);
sfx(boteT + 0.5, 'splash', 0.5);
sfx(arribaT - 0.05, 'riser_to', 0.8);
sfx(eurekaT, 'riser_to', 1); sfx(eurekaT, 'boom', 0.45); sfx(gritoT, 'splash', 0.6);
sfx(bajaT + 0.2, 'splash', 0.6); sfx(mismoT + 0.15, 'boom', 0.4);
sfx(cascoT, 'hiss', 0.4); sfx(hunde3T + 0.35, 'thud', 0.5);
sfx(N2_IN, 'splash', 0.6); sfx(barcoT, 'riser_to', 0.9); sfx(barcoT, 'pop', 0.7);

k.follow(t => t < c[2] ? (t < portaT ? nail1.position : CARRIER) : t < c[5] ? V(TX, 1, 0) : t < c[6] ? V(AX, 1, 0) : t < c[7] ? V(CX, 0.5, 0) : t < c[8] ? V(TX, 1, 0) : nail2.position);
k.run(t => {
  seas.forEach(s => s.update(t));
  fishP.forEach(f => { const u = ((t * f.sp + f.off) % 16), x = 3 + (f.dir > 0 ? -8 + u : 8 - u); f.g.position.set(x, f.y + 0.1 * Math.sin(t * 2 + f.off), f.z); f.g.rotation.y = f.dir > 0 ? 0 : PI; f.g.userData.tl.rotation.y = 0.5 * Math.sin(t * 9 + f.off); });
  weedsP.forEach(g => { g.rotation.z = 0.12 * Math.sin(t * 1.4 + g.userData.ph); });
  posePort(t); poseLab(t); poseBath(t); poseSection(t);
});
