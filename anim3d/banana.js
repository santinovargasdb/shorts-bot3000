// Episodio (En 60 Segundos): la banana es una baya y la frutilla no.
// Cuatro decorados lado a lado en x: PODIO (0), VERDULERÍA (40), LABORATORIO con la flor (80), CORTE de frutilla (120).
// Frutas con cara hechas por código (banana, frutilla, tomate, uva, berenjena); botánico = makeToon.
// Todas las partículas usan tamaños ABSOLUTOS (nada de setScalar sobre geometrías de tamaño 1).
//
// LISTA DE TOMAS (tiempos de out/banana/timing.json)
//  0.0  PODIO general: el botánico levanta la corona de la frutilla (cuadro 0, cartel grande)
//  0.9  primer plano: lleva la corona hacia la banana; 1.9 cara de la banana coronada; 2.8 cara de la frutilla triste
//  3.7  CORTE a la VERDULERÍA: fila de cajones vacíos; 4.7 empuje; uva (5.7) / tomate (6.5) / berenjena (7.3) en primer plano
//  7.9  general con las tres y los tildes; 8.8 entra el botánico, aparecen banana y frutilla; 9.6 banana; 10.3 frutilla; 11.0 botánico rascándose
// 11.7  CORTE al LABORATORIO: general con la flor; 12.6 lupa; 13.5 el ovario brilla (primer plano); 14.5 cara; 15.3 flor entera
// 16.0  el ovario se hincha; 16.8 sale la banana; 17.7 banana festejando; 18.4 general con el botánico
// 19.0  CORTE a la mesa: la lámina tapada; 19.8 cara sospechosa; 20.7 la lámina cae (impacto); 21.4 la frutilla cortada; 22.4 cara asombrada
// 23.3  "no del ovario"; 24.2 receptáculo; 25.2 general
// 26.2  puntitos (primer plano); 27.2 lupa; 28.3 cara; 29.2 la lupa agranda un aquenio; 30.2 general con rótulo
// 31.2  CORTE a la VERDULERÍA: bananas en fila; 32.3 una cara; 33.3 lupa sobre una banana; 34.3 clones saltando; 35.3 general
// 36.4  CORTE al PODIO: corona en la banana (loop); 37.4 banana; 38.4 frutilla; 39.4 el botánico aplaude; 40.3 general
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, lamp } from '/lib/decor.js';

const k = await setup('banana');
const { scene, c, at, END, sfx, tag, BIG } = k;
const S0 = 0, S1 = 40, S2 = 80, S3 = 120;
const T = { a: V(0, 0, 0), b: V(0, 0, 0), d: V(0, 0, 0) };
const easeIO = u => u * u * (3 - 2 * u);
const smooth = (t, a, b) => easeIO(clamp01((t - a) / (b - a)));
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };

// ---------- tiempos ----------
const banT = at('banana', 0), fruT = at('frutilla', 0), baya1T = at('baya', 0);
const uvaT = at('uva', c[1]), tomT = at('tomate', c[1]), berT = at('berenjena', c[1]);
const ban3T = at('banana', c[2]), fru3T = at('frutilla', c[2]);
const carnT = at('carnoso', c[3]), ovaT = at('ovario', c[3]), florT = at('flor', c[3]);
const cumpT = at('cumple', c[4]), ova5T = at('ovario', c[4]);
const trucoT = at('truco', c[5]);
const rojoT = at('rojo', c[6]), ova7T = at('ovario', c[6]), recT = at('receptaculo', c[6]), baseT = at('base', c[6]);
const puntT = at('puntitos', c[7]), sem8T = at('semillas', c[7]), frutoT = at('fruto', c[7]), propT = at('propia', c[7]);
const hayT = at('hay', c[8]), sem9T = at('semillas', c[8]), clonT = at('clones', c[8]), repT = at('reproducen', c[8]);
const coroT = at('corona', c[9]), nuncaT = at('nunca', c[9]);

// ---------- cara de las frutas (la misma cara de las moléculas del episodio de la manzana) ----------
function addFace(parent, x, y, z, s) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const eyes = [-1, 1].map(sd => {
    const e = new THREE.Group(); e.position.set(sd * 0.36, 0.2, 0); g.add(e);
    disc(e, 0.25, INK, 0, 0, 0); disc(e, 0.2, 0xffffff, 0, 0, 0.01);
    const pupil = disc(e, 0.1, INK, 0, 0, 0.02); disc(pupil, 0.3, 0xffffff, 0.3, 0.3, 0.01);
    const bw = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.09), INK); bw.position.set(0, 0.3, 0.02); e.add(bw);
    return { e, pupil, bw, s: sd };
  });
  const mouth = new THREE.Group(); mouth.position.set(0, -0.3, 0.0); g.add(mouth);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 16, PI), INK); smile.rotation.z = PI; smile.position.y = 0.12; mouth.add(smile);
  const frown = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 6, 16, PI), INK); frown.position.y = -0.1; mouth.add(frown);
  const oh = new THREE.Group(); mouth.add(oh); disc(oh, 0.16, INK, 0, 0, 0, 0.2); disc(oh, 0.1, 0x4f1626, 0, -0.01, 0.01, 0.13);
  const open = new THREE.Group(); mouth.add(open); open.add(new THREE.Mesh(new THREE.CircleGeometry(0.26, 18, PI, PI), INK)); { const i = new THREE.Mesh(new THREE.CircleGeometry(0.19, 18, PI, PI), basic(0x4f1626)); i.position.z = 0.01; open.add(i); } open.position.y = 0.1;
  const cheeks = [-1, 1].map(sd => disc(g, 0.11, new THREE.MeshBasicMaterial({ color: 0xff5a5a, transparent: true, opacity: 0.4 }), sd * 0.6, -0.12, 0));
  return (root, mood, look, t, kk) => {
    const bl = blinkAt(t, kk), es = mood === 'surprised' ? 1.2 : 1;
    eyes.forEach(ey => {
      ey.e.scale.set(es, es * Math.max(1 - 0.9 * bl, 0.1) * (mood === 'angry' ? 0.8 : 1), 1);
      ey.bw.visible = mood === 'angry' || mood === 'worried'; ey.bw.rotation.z = (mood === 'angry' ? -0.35 : 0.3) * ey.s; ey.bw.position.y = mood === 'angry' ? 0.27 : 0.34;
      if (look) { T.d.copy(look); root.worldToLocal(T.d); const n = Math.hypot(T.d.x, T.d.y) || 1; ey.pupil.position.set(T.d.x / n * 0.07, T.d.y / n * 0.07, 0.02); } else ey.pupil.position.set(0, 0, 0.02);
    });
    smile.visible = mood === 'neutral'; frown.visible = mood === 'worried' || mood === 'angry'; oh.visible = mood === 'surprised'; open.visible = mood === 'happy';
    cheeks.forEach(m => { m.visible = mood === 'happy'; });
  };
}
const leaf = (parent, color, x, y, z, sx, sy, sz, rz = 0, ry = 0) => { const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), flat(color)), 0.012); l.scale.set(sx, sy, sz); l.position.set(x, y, z); l.rotation.set(0, ry, rz); parent.add(l); return l; };
const latheOf = (pts, color, w = 0.02) => outlined(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 28), flat(color)), w);
const SPROF = [[0.001, -0.55], [0.12, -0.52], [0.3, -0.4], [0.45, -0.15], [0.52, 0.1], [0.5, 0.3], [0.38, 0.46], [0.001, 0.5]];
const sr = y => { for (let i = 1; i < SPROF.length; i++) if (y <= SPROF[i][1]) return lerp(SPROF[i - 1][0], SPROF[i][0], (y - SPROF[i - 1][1]) / (SPROF[i][1] - SPROF[i - 1][1])); return 0.1; };

/** Fruta con cara. kind: banana | frutilla | tomate | uva | berenjena. y = la base de la fruta. */
function makeFruit(kind) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  let face;
  if (kind === 'banana') {
    const R = 0.62, tube = 0.24, arc = 1.8, inner = new THREE.Group(); inner.position.y = 0.62; body.add(inner);
    const m = outlined(new THREE.Mesh(new THREE.TorusGeometry(R, tube, 14, 30, arc), flat(0xffd93a)), 0.02); m.rotation.z = -arc / 2; m.position.x = -R; inner.add(m);
    for (const sg of [-1, 1]) { const a = sg * arc / 2, px = -R + R * Math.cos(a), py = R * Math.sin(a);
      const cap = outlined(new THREE.Mesh(new THREE.SphereGeometry(tube, 14, 10), flat(0xffd93a)), 0.02); cap.position.set(px, py, 0); inner.add(cap);
      const tip = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), flat(sg > 0 ? 0x7a8a3a : 0x5a4220)), 0.012); tip.position.set(px + sg * -Math.sin(a) * (tube + 0.04), py + sg * Math.cos(a) * (tube + 0.04), 0); inner.add(tip); }
    face = addFace(inner, 0, 0, tube + 0.005, 0.27);
  } else if (kind === 'frutilla') {
    const inner = new THREE.Group(); inner.position.y = 0.55; body.add(inner);
    inner.add(latheOf(SPROF, 0xe5323b, 0.022));
    for (let i = 0; i < 26; i++) {                                      // semillitas (en realidad, frutos) afuera
      const y = -0.42 + (i % 7) * 0.12 + (i % 2) * 0.05, phi = -1.25 + ((i * 5) % 13) / 12 * 2.5; const x = Math.sin(phi) * sr(y);
      if (Math.abs(x) < 0.27 && y > -0.02 && y < 0.36) continue;
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), basic(0xffe27a)); s.scale.set(1, 1.5, 0.5); s.position.set(x, y, Math.cos(phi) * sr(y) * 1.0); s.rotation.y = phi; inner.add(s);
    }
    const lv = new THREE.Group(); lv.position.y = 0.5; inner.add(lv); lv.userData.leaves = true;
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; leaf(lv, 0x4fae4a, Math.cos(a) * 0.22, 0.02, Math.sin(a) * 0.2, 1.9, 0.38, 0.8, 0, -a); }
    face = addFace(inner, 0, 0.17, 0.515, 0.42);
  } else if (kind === 'tomate') {
    const inner = new THREE.Group(); inner.position.y = 0.5; body.add(inner);
    const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 26, 18), flat(0xe5342d)), 0.02); b.scale.set(1.05, 0.92, 1); inner.add(b);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; leaf(inner, 0x4fae4a, Math.cos(a) * 0.12, 0.45, Math.sin(a) * 0.12, 1.6, 0.35, 0.7, 0, -a); }
    face = addFace(inner, 0, 0.0, 0.5, 0.4);
  } else if (kind === 'uva') {
    const inner = new THREE.Group(); inner.position.y = 0.42; body.add(inner);
    inner.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), flat(0x7a3fb0)), 0.02));
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), basic(0xc9a0e8)); hl.scale.y = 1.6; hl.position.set(-0.26, 0.2, 0.36); inner.add(hl);
    const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.16, 8), flat(0x6a5a2a)), 0.008); st.position.set(0.04, 0.46, 0); st.rotation.z = -0.3; inner.add(st);
    leaf(inner, 0x4fae4a, 0.2, 0.5, 0, 1.4, 0.3, 0.8, 0.5);
    face = addFace(inner, 0, 0.0, 0.42, 0.36);
  } else {
    const inner = new THREE.Group(); inner.position.y = 0.7; body.add(inner);
    inner.add(latheOf([[0.001, -0.7], [0.2, -0.66], [0.38, -0.42], [0.42, -0.1], [0.34, 0.25], [0.22, 0.5], [0.18, 0.62], [0.001, 0.62]], 0x6a2c91, 0.02));
    const cap = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), flat(0x4fae4a)), 0.014); cap.scale.set(1, 0.5, 1); cap.position.y = 0.58; inner.add(cap);
    const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.2, 8), flat(0x4fae4a)), 0.01); st.position.set(0.04, 0.76, 0); st.rotation.z = -0.3; inner.add(st);
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), basic(0xa070d0)); hl.scale.y = 2.2; hl.position.set(-0.24, 0.1, 0.34); inner.add(hl);
    face = addFace(inner, 0, 0.1, 0.41, 0.38);
  }
  const lvs = []; body.traverse(o => { if (o.userData.leaves) lvs.push(o); });
  return {
    root, body, kind, lvs,
    pose({ x = 0, y = 0, z = 0, s = 1, squash = 1, mood = 'neutral', look = null, t = 0, kk = 0, rz = 0, ry = 0 }) {
      root.visible = s > 0.004; if (!root.visible) return;
      root.position.set(x, y, z); root.rotation.set(0, ry, rz); root.scale.setScalar(s);
      const sq = Math.max(squash, 0.4); body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      root.updateMatrixWorld(true); face(root, mood, look, t, kk);
    },
  };
}

// ---------- corona de "reina de las bayas" ----------
const crown = new THREE.Group(); scene.add(crown);
{ const ring = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.12, 18), flat(0xffc83a)), 0.014); ring.position.y = 0.06; crown.add(ring);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + 0.3; const cn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.17, 6), flat(0xffc83a)), 0.01); cn.position.set(Math.cos(a) * 0.15, 0.2, Math.sin(a) * 0.15); crown.add(cn); }
  for (const [x, col] of [[-0.09, 0xd63c3c], [0.0, 0x3b82c4], [0.09, 0x59c36a]]) { const j = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), basic(col)); j.position.set(x, 0.06, 0.17); crown.add(j); } }
crown.visible = false;

// ---------- lupa ----------
const lupa = new THREE.Group(); scene.add(lupa);
{ const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 8, 22), flat(0x3a2a1f)), 0.008); r.position.y = 0.32; lupa.add(r);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.4, depthWrite: false })); gl.position.set(0, 0.32, 0.005); lupa.add(gl);
  const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.22, 8), flat(0x3a2a1f)), 0.008); h.position.y = 0.1; lupa.add(h); }
lupa.visible = false;

// ---------- personajes ----------
const bot = makeToon({ shirt: 0xf4f1e8, hair: 0x6b4a2a, detail: ['collar', 'buttons'], trim: 0x3b82c4 }); scene.add(bot.root);
const straw = makeFruit('frutilla'), banana = makeFruit('banana');
const grape = makeFruit('uva'), tomato = makeFruit('tomate'), egg = makeFruit('berenjena');
const clones = [0, 1, 2, 3, 4].map(() => makeFruit('banana'));
const qMarks = [0, 1].map(() => k.glyph('?', '#ffd23a', 0.5));
const checks = [0, 1, 2].map(() => k.glyph('✓', '#59c36a', 0.5));
const bangs = [0, 1].map(() => k.glyph('!', '#ffd23a', 0.5));
const sparks = [0, 1, 2, 3, 4, 5].map(() => k.glyph('✦', '#fff1a8', 0.3));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const puff = k.puffs(4);

// =====================================================================================
// PODIO (x = 0)
// =====================================================================================
surface(scene, tex.planks({ base: '#c9a27a', line: '#9a7650' }, 10, 7), 34, 24, S0, 0.001, 0, true);
k.plane(scene, 0x3f8fa8, 34, 12, S0, 5.4, -2.2); k.plane(scene, 0x2f6f86, 34, 1.1, S0, 0.55, -2.19); k.plane(scene, INK, 34, 0.06, S0, 1.12, -2.18);
k.plane(scene, 0x9a2f3f, 4.6, 2.8, S0 + 0.05, 0.005, 0.2, true);
for (const sg of [-1, 1]) { k.plane(scene, 0x8f2433, 0.7, 7, S0 + sg * 1.45, 3.2, -1.2); k.plane(scene, 0x6f1a28, 0.08, 7, S0 + sg * 1.12, 3.2, -1.19); }
const STX = S0 - 0.56, BAX = S0 + 0.68, BOX = S0 - 0.02;
block(scene, 0xe9e4d6, STX - 0.44, STX + 0.44, 0, 0.28, 0.4, -0.4, 0.018); block(scene, 0xd9a441, STX - 0.44, STX + 0.44, 0.2, 0.28, 0.41, 0.39, 0.0);
block(scene, 0xe9e4d6, BAX - 0.42, BAX + 0.42, 0, 0.2, 0.4, -0.4, 0.018); block(scene, 0xb9bec8, BAX - 0.42, BAX + 0.42, 0.13, 0.2, 0.41, 0.39, 0.0);

// =====================================================================================
// VERDULERÍA (x = 40)
// =====================================================================================
surface(scene, tex.tiles({ base: '#d9b98a', line: '#b8966a', n: 4 }, 12, 8), 34, 24, S1, 0.001, 0, true);
k.plane(scene, 0x5fae7a, 34, 12, S1, 5.4, -2.2); k.plane(scene, 0x3f8f5a, 34, 1.1, S1, 0.55, -2.19); k.plane(scene, INK, 34, 0.06, S1, 1.12, -2.18);
block(scene, 0x7a4b2a, S1 - 2.2, S1 + 2.2, 0, 0.62, -0.75, -1.25, 0.018); block(scene, 0x9a6638, S1 - 2.25, S1 + 2.25, 0.62, 0.7, -0.7, -1.3, 0.016);
for (const [x, col] of [[-1.1, 0xe5342d], [-0.55, 0xffd93a], [0.6, 0x7a3fb0], [1.15, 0xe5792d]]) for (let i = 0; i < 3; i++) { const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), flat(col)), 0.01); f.position.set(S1 + x + (i - 1) * 0.16, 0.82 + (i === 1 ? 0.1 : 0), -1.0); scene.add(f); }
for (const sg of [-1, 1]) { block(scene, 0x93603a, S1 + sg * 1.45 - 0.4, S1 + sg * 1.45 + 0.4, 0, 0.5, 0.2, -0.45, 0.018); block(scene, 0xc9a27a, S1 + sg * 1.45 - 0.43, S1 + sg * 1.45 + 0.43, 0.5, 0.56, 0.23, -0.48, 0.014); }
{ const aw = surface(scene, tex.stripes({}, 14, 1), 34, 1.0, S1, 4.0, -1.9); }

// =====================================================================================
// LABORATORIO: la flor por dentro (x = 80)  y  MESA DE CORTE (x = 120)
// =====================================================================================
function labSet(X, wall, band) {
  surface(scene, tex.tiles({ base: '#e1edf3', line: '#bcd0db', n: 6 }, 14, 8), 34, 24, X, 0.001, 0, true);
  k.plane(scene, wall, 34, 12, X, 5.4, -2.2); k.plane(scene, band, 34, 1.0, X, 0.5, -2.19); k.plane(scene, INK, 34, 0.06, X, 1.0, -2.18);
  block(scene, 0xdfe3ea, X - 2.4, X - 1.2, 0, 0.8, 0.0, -0.7, 0.018); block(scene, 0x5d6772, X - 2.45, X - 1.15, 0.8, 0.86, 0.03, -0.73, 0.016);
  [[-2.15, 0x7cd6a0], [-1.75, 0xf08a8a], [-1.4, 0xf2d84a]].forEach(([x, col]) => { const fl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 14), flat(col)), 0.012); fl.position.set(X + x, 1.01, -0.35); scene.add(fl); const ne = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10), flat(0xcfeaf7)), 0.01); ne.position.set(X + x, 1.22, -0.35); scene.add(ne); });
}
labSet(S2, 0xcfe6f0, 0x5a86b8); labSet(S3, 0xd6ecd2, 0x4f8f6b);
// caballete con lámina (flor / frutilla cortada). Centro de la lámina en (X+0.6, 1.7), 1.4 x 2.0.
const BW = 1.0, BH = 1.43, BY = 1.1, BZ = -0.4, BXO = 0.45;
function easel(X) { for (const sg of [-1, 1]) block(scene, 0x7a4b2a, X + BXO + sg * 0.44 - 0.04, X + BXO + sg * 0.44 + 0.04, 0, 1.9, BZ - 0.05, BZ - 0.15, 0.012); block(scene, 0x7a4b2a, X + BXO - 0.48, X + BXO + 0.48, 0.3, 0.37, BZ + 0.02, BZ - 0.12, 0.012); }
easel(S2); easel(S3);
const wpt = (X, u, v) => V(X + BXO + (u - 0.5) * BW, BY + (0.5 - v) * BH, BZ);
const card = (g, W, H) => { g.fillStyle = '#1e1428'; g.beginPath(); g.roundRect(0, 0, W, H, 34); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(12, 12, W - 24, H - 24, 26); g.fill(); };
const ln = g => { g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.lineJoin = 'round'; g.lineCap = 'round'; };
// la flor cortada al medio
picture(scene, BW, BH, S2 + BXO, BY, BZ, (g, W, H) => {
  card(g, W, H); ln(g);
  g.fillStyle = '#6dbb58'; g.fillRect(W * 0.47, H * 0.82, W * 0.06, H * 0.14); g.strokeRect(W * 0.47, H * 0.82, W * 0.06, H * 0.14);
  g.fillStyle = '#6dbb58'; g.beginPath(); g.ellipse(W * 0.34, H * 0.9, W * 0.13, H * 0.03, -0.4, 0, 7); g.fill(); g.stroke();
  for (const sg of [-1, 1]) { g.fillStyle = '#f08ab0'; g.beginPath(); g.moveTo(W * 0.5 + sg * W * 0.1, H * 0.7); g.bezierCurveTo(W * 0.5 + sg * W * 0.42, H * 0.64, W * 0.5 + sg * W * 0.46, H * 0.3, W * 0.5 + sg * W * 0.3, H * 0.22); g.bezierCurveTo(W * 0.5 + sg * W * 0.2, H * 0.4, W * 0.5 + sg * W * 0.12, H * 0.5, W * 0.5 + sg * W * 0.1, H * 0.7); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#6dbb58'; g.beginPath(); g.moveTo(W * 0.34, H * 0.7); g.bezierCurveTo(W * 0.36, H * 0.84, W * 0.64, H * 0.84, W * 0.66, H * 0.7); g.lineTo(W * 0.6, H * 0.52); g.lineTo(W * 0.4, H * 0.52); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fff3a0'; g.beginPath(); g.ellipse(W * 0.5, H * 0.62, W * 0.12, H * 0.075, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#7a4b2a'; for (const [dx, dy] of [[-0.05, -0.01], [0.04, -0.02], [-0.01, 0.025], [0.06, 0.02]]) { g.beginPath(); g.arc(W * (0.5 + dx), H * (0.62 + dy), 8, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(W * 0.5, H * 0.545); g.lineTo(W * 0.5, H * 0.34); g.stroke(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(W * 0.5, H * 0.32, 16, 0, 7); g.fill(); g.stroke();
  for (const sg of [-1, 1]) { g.beginPath(); g.moveTo(W * 0.5 + sg * W * 0.03, H * 0.54); g.lineTo(W * 0.5 + sg * W * 0.13, H * 0.36); g.stroke(); g.fillStyle = '#ff9a3a'; g.beginPath(); g.arc(W * 0.5 + sg * W * 0.13, H * 0.35, 12, 0, 7); g.fill(); g.stroke(); }
}, 512);
// la frutilla cortada al medio
const HW = yn => 0.34 * Math.pow(Math.max(0.88 - yn, 0) / 0.63, 0.55) * (yn < 0.33 ? Math.sqrt(Math.max(0, 1 - ((0.33 - yn) / 0.08) ** 2)) : 1);                // semi-ancho (en fracción de ancho) según la altura de la lámina
const strawBoard = picture(scene, BW, BH, S3 + BXO, BY, BZ, (g, W, H) => {
  card(g, W, H); ln(g);
  const pts = []; for (let i = 0; i <= 24; i++) { const yn = 0.25 + i / 24 * 0.63; pts.push([W * (0.5 - HW(yn)), H * yn]); } for (let i = 24; i >= 0; i--) { const yn = 0.25 + i / 24 * 0.63; pts.push([W * (0.5 + HW(yn)), H * yn]); }
  g.fillStyle = '#e5323b'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fbd4cc'; g.beginPath(); g.moveTo(W * 0.5, H * 0.34); g.bezierCurveTo(W * 0.66, H * 0.4, W * 0.62, H * 0.62, W * 0.5, H * 0.74); g.bezierCurveTo(W * 0.38, H * 0.62, W * 0.34, H * 0.4, W * 0.5, H * 0.34); g.fill();
  g.strokeStyle = '#f2a9a0'; g.lineWidth = 6; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(W * 0.5, H * 0.74); g.lineTo(W * (0.5 + i * 0.07), H * 0.38); g.stroke(); }
  ln(g);
  for (let yn = 0.34; yn < 0.85; yn += 0.066) for (const sg of [-1, 1]) { const x = W * (0.5 + sg * HW(yn) * 0.8), y = H * yn; g.fillStyle = '#ffe27a'; g.beginPath(); g.ellipse(x, y, 11, 17, sg * 0.3, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); g.fillStyle = '#7a4b2a'; g.beginPath(); g.arc(x, y + 2, 4, 0, 7); g.fill(); g.lineWidth = 8; }
  g.fillStyle = '#4fae4a'; for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; g.beginPath(); g.ellipse(W * 0.5 + Math.sin(a) * W * 0.18, H * 0.235 - Math.cos(a) * 12, W * 0.1, 18, a * 0.8, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); }
}, 512);
const strawPt = (yn, sg) => wpt(S3, 0.5 + sg * HW(yn) * 0.8, yn);
const ACH = [[0.5, 1], [0.58, 1], [0.66, 1], [0.5, -1], [0.58, -1]];
// la lámina tapada (la "intriga") y los marcadores animados
const veil = k.sign('?', BW, BH, { bg: '#3b82c4', fg: '#ffffff' }); veil.position.copy(wpt(S3, 0.5, 0.5)); veil.position.z = BZ + 0.03; scene.add(veil);
const glowOv = new THREE.Mesh(new THREE.CircleGeometry(0.2, 22), new THREE.MeshBasicMaterial({ color: 0xfff3a0, transparent: true, opacity: 0.5, depthWrite: false })); glowOv.position.copy(wpt(S2, 0.5, 0.62)); glowOv.position.z = BZ + 0.02; scene.add(glowOv);
const redOutline = new THREE.Group(); scene.add(redOutline);
{ const pts = []; for (let i = 0; i <= 12; i++) { const yn = 0.25 + i / 12 * 0.63; pts.push([-HW(yn) * BW, (0.5 - yn) * BH]); } for (let i = 12; i >= 0; i--) { const yn = 0.25 + i / 12 * 0.63; pts.push([HW(yn) * BW, (0.5 - yn) * BH]); }
  const yel = new THREE.MeshBasicMaterial({ color: 0xffe14a });
  for (let i = 0; i < pts.length; i++) { const p0 = pts[i], p1 = pts[(i + 1) % pts.length], dx = p1[0] - p0[0], dy = p1[1] - p0[1]; const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(dx, dy) + 0.07, 0.07), yel); m.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 0); m.rotation.z = Math.atan2(dy, dx); redOutline.add(m); }
  redOutline.position.set(S3 + BXO, BY, BZ + 0.025); }
const achRings = ACH.map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 6, 18), basic(0xffe14a)); m.visible = false; scene.add(m); return m; });
// lente de aumento: un aquenio gigante con su semilla adentro
const lens = picture(scene, 1.0, 1.0, 0, 0, 0, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 2, 0, 7); g.fill(); g.fillStyle = '#cfeaf7'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 14, 0, 7); g.fill();
  ln(g); g.fillStyle = '#e2c06a'; g.beginPath(); g.moveTo(W * 0.5, H * 0.14); g.bezierCurveTo(W * 0.84, H * 0.36, W * 0.76, H * 0.8, W * 0.5, H * 0.88); g.bezierCurveTo(W * 0.24, H * 0.8, W * 0.16, H * 0.36, W * 0.5, H * 0.14); g.fill(); g.stroke();
  g.fillStyle = '#f4efd0'; g.beginPath(); g.ellipse(W * 0.5, H * 0.52, W * 0.13, H * 0.2, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = '#7a4b2a'; g.beginPath(); g.ellipse(W * 0.5, H * 0.56, W * 0.04, H * 0.07, 0, 0, 7); g.fill();
}, 256);
lens.visible = false; lens.renderOrder = 6;
const xMark = k.glyph('X', '#d63c3c', 0.7);
const arrowRec = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 4), flat(0xffd23a)), 0.014); arrowRec.rotation.z = PI / 2; scene.add(arrowRec); arrowRec.visible = false;

// ---------- aux ----------
const strawTopY = 0.28, SS = 0.72, BS = 0.86;
function crownAt(pos, tilt = 0, sc = 1.1) { crown.visible = true; crown.position.copy(pos); crown.rotation.set(0, 0, tilt); crown.scale.setScalar(sc); }
const shown = (t, a, b) => t >= a && t < b;
const inS0a = t => t < c[1], inS1a = t => t >= c[1] && t < c[3], inS2 = t => t >= c[3] && t < c[5], inS3 = t => t >= c[5] && t < c[8], inS1b = t => t >= c[8] && t < c[9], inS0b = t => t >= c[9];

function poseBot(t) {
  let p, x, z = 0.4, face = 0, mood = 'neutral', keys = null;
  bot.root.visible = true; lupa.visible = false;
  if (inS0a(t)) {                                                    // le saca la corona a la frutilla y se la lleva a la banana
    const mv = smooth(t, 0.65, banT + 0.35); x = lerp(BOX - 0.22, BOX + 0.24, mv);
    const hl = V(lerp(STX + 0.04, BAX - 0.08, mv), lerp(1.3, 1.38, mv) - 0.3 * Math.sin(mv * PI), 0.7);
    p = { handL: hl, wL: 1, handR: V(x + 0.45, 1.0 + 0.1 * Math.sin(t * 7), 0.75), wR: win(t, 0.2, 1.5, 0.3), look: V(0, 1.4, 3), lean: 0.08 * Math.sin(mv * PI) };
    if (t >= banT + 1.0) { bot.root.visible = false; return; }
    keys = [[0, 'sly'], [banT + 0.3, 'happy']];
  } else if (inS1a(t)) {                                              // entra caminando y se rasca el mentón
    if (t < c[1]) { bot.root.visible = false; return; }
    if (t < c[2] + 0.9) { bot.root.visible = false; return; }
    const arrive = c[2] + 1.8, g = (() => { const xx = lerp(S1 + 2.3, S1 + 0.04, lin(t, c[2] + 0.9, arrive)); return { x: xx, phase: Math.abs(xx - (S1 + 2.3)) / 0.92, walk: win(t, c[2] + 0.88, arrive + 0.14, 0.12), face: -PI / 2, stride: 0.46 }; })();
    x = g.x; const arrived = t > arrive;
    p = arrived ? { handR: V(x + 0.14, 1.28, 0.5), wR: 1, look: V(S1 - 0.2, 1.35, 3), tilt: 0.14, handL: talk(t, x, z, -1), wL: 0.8, squash: settle(t, arrive) } : { ...g, look: V(x - 1.5, 1.25, 3.2), squash: 1 };
    face = arrived ? lerp(-PI / 2, 0, prog(t, arrive, arrive + 0.3)) : -PI / 2; z = 0.4;
    keys = [[c[2], 'neutral'], [arrive + 0.2, 'worried']];
  } else if (inS2(t)) {                                              // laboratorio: la flor
    x = S2 - 0.5; face = 0.35; z = 0.3;
    const point = win(t, c[3] + 0.4, c[5], 0.3), ovr = win(t, ovaT - 0.4, florT + 0.4, 0.2);
    const tgt = ovr > 0.05 ? wpt(S2, 0.5, 0.62) : wpt(S2, 0.5, 0.36);
    lupa.visible = true;
    p = { handR: V(x + 0.55, lerp(1.2, 1.1, ovr), 0.6), wR: point, handL: talk(t, x, z, -1, 1), wL: 0.85, look: V(x + 0.8, 1.4, 3), lean: 0.06 };
    keys = [[c[3], 'neutral'], [ovaT - 0.2, 'happy'], [cumpT, 'surprised'], [cumpT + 0.8, 'happy'], [c[5] - 0.45, 'sly']];
  } else if (inS3(t)) {
    x = S3 - 0.62; face = 0.3; z = 0.3;
    const lift = win(t, puntT - 0.3, propT + 1.0, 0.3), pull = prog(t, rojoT - 0.5, rojoT - 0.05);
    lupa.visible = t >= c[7] - 0.3;
    p = { handR: lift > 0.05 ? V(x + 0.55, 1.25, 0.5) : V(x + 0.5, 1.3 + 0.05 * Math.sin(t * 6), 0.5), wR: lift > 0.05 ? 1 : win(t, rojoT - 0.5, 31, 0.3), handL: talk(t, x, z, -1, 2), wL: 0.85, look: V(x + 0.6, 1.4, 3), lean: 0.08 * pull, squash: 1 };
    keys = [[c[5], 'sly'], [rojoT, 'surprised'], [recT - 0.2, 'happy'], [c[7] + 0.3, 'surprised'], [propT, 'happy']];
  } else if (inS1b(t)) { bot.root.visible = false; return; }
  else if ((t > coroT - 0.05 && t < coroT + 0.85) || (t > nuncaT - 0.25 && t < nuncaT + 0.85)) { bot.root.visible = false; return; }
  else {                                                             // final: aplaude
    x = BOX; const ap = win(t, c[9] + 1.2, END, 0.3), arr = c[9] + 0.9;
    if (t < arr) { const g = go(t, c[9] - 0.05, arr, 2.5, BOX, 0.5); x = g.x; face = g.face; p = { ...g }; }
    else p = { handL: V(x - 0.12 + 0.12 * Math.abs(Math.sin(t * 9)) * ap, 1.1, 0.7), handR: V(x + 0.12 - 0.12 * Math.abs(Math.sin(t * 9)) * ap, 1.1, 0.7), wL: 1, wR: 1, look: V(0, 1.4, 3), y: hop(t, coroT, 0.1, 0.4) };
    keys = [[c[9], 'happy']];
  }
  const mk = keys ? moodAt(t, keys) : { mood };
  bot.pose(alive({ x, z, face, blink: blinkAt(t, 0.3), squash: breathe(t), ...p, ...mk }, t, 0.7));
  if (lupa.visible) { bot.hand(1, lupa.position); lupa.position.y -= 0.02; lupa.position.z += 0.03; lupa.rotation.z = -0.5; }
}

function poseFruits(t) {
  crown.visible = false;
  [straw, banana, grape, tomato, egg, ...clones].forEach(f => f.pose({ s: 0 }));
  sweat.forEach(s => { s.visible = false; });
  [...qMarks, ...checks, ...bangs, ...sparks].forEach(m => { m.visible = false; });
  // --- frase 1: podio (corona de la frutilla a la banana) y frase 10 (final)
  if (inS0a(t) || inS0b(t)) {
    const u = inS0a(t) ? 0 : 1, tt = inS0a(t) ? t : t - c[9], cr = inS0a(t) ? t : c[9] + 99;
    const landed = inS0a(t) ? prog(t, banT + 0.25, banT + 0.5) : 1;
    const worry = inS0a(t) ? win(t, 0.6, 3.7, 0.3) : 0.5;
    straw.pose({ x: STX, y: strawTopY, z: 0, s: SS * (inS0a(t) ? 1 : popIn(t, c[9] - 0.1, END + 5, 0.1)), squash: settle(t, fruT, 0.1) * breathe(t, 1) * (1 + 0.05 * Math.sin(t * 9) * worry), mood: inS0a(t) ? (t < 0.5 ? 'angry' : t < fruT - 0.3 ? 'worried' : 'worried') : (t < coroT ? 'worried' : 'worried'), look: V(BOX, 1.3, 3), t, kk: 0.4, rz: 0.04 * Math.sin(t * 7) * worry });
    straw.lvs.forEach(l => { l.visible = true; });
    banana.pose({ x: BAX, y: 0.2, z: 0, s: BS * (inS0a(t) ? 1 : popIn(t, c[9] - 0.1, END + 5, 0.1)), squash: settle(t, banT + 0.5, 0.14) * breathe(t, 2), mood: inS0a(t) ? (t < banT + 0.5 ? 'surprised' : 'happy') : 'happy', look: V(0, 1.4, 3), t, kk: 1.2, rz: 0.03 * Math.sin(t * 4) });
    // corona: en la frutilla → en la mano del botánico → sobre la banana
    const bx = BAX - 0.2 * BS, by = 0.2 + 1.22 * BS + 0.05 + 0.1 * (1 - back(lin(t, banT + 0.25, banT + 0.55)));
    if (inS0a(t)) {
      if (t < banT + 0.25) { bot.root.updateMatrixWorld(true); bot.hand(0, T.a); crownAt(T.a.set(T.a.x, T.a.y + 0.06, T.a.z), 0.1 * Math.sin(t * 5)); }
      else crownAt(V(bx, by, 0), 0.25 + 0.2 * Math.exp(-6 * (t - banT - 0.3)) * Math.cos(18 * (t - banT)) , 1.1);
    } else crownAt(V(bx, 0.2 + 1.22 * BS + 0.05 + 0.04 * Math.abs(Math.sin((t - c[9]) * 6)) * win(t, coroT, END, 0.2), 0), 0.25, 1.1);
    if (inS0a(t)) {
      sweat.forEach((s, i) => { const u2 = ((t * 1.3 + i / 3) % 1), on = t > 0.5; s.visible = on; s.position.set(STX + 0.34 + 0.08 * i - 0.16 * u2, 0.28 + 0.9 * SS + 0.1 - 0.5 * u2 * u2 + 0.05 * i, 0.6); });
      sparks.forEach((m, i) => { const kk = t > banT + 0.3 ? popIn(t, banT + 0.3 + 0.05 * i, banT + 1.4) : 0; k.glyphAt(m, T.b.set(BAX + 0.25, 1.1, 0.5), [0.0, 0.3, 0.1, 0.45, 0.35, 0.2][i], [0.1, 0.25, 0.5, 0.5, 0.0, -0.2][i], kk, t * 2 + i); });
      k.glyphAt(bangs[0], T.a.set(STX + 0.55, 0.28 + 1.05 * SS + 0.15, 0.4), 0.0, 0.0, popIn(t, 0.1, 0.8), 0.15 * Math.sin(t * 9));
      k.glyphAt(bangs[1], T.b.set(BAX + 0.5, 1.35, 0.4), 0.0, 0.0, popIn(t, banT + 0.25, banT + 1.2), -0.15 * Math.sin(t * 9));
    } else {
      sparks.forEach((m, i) => { const kk = popIn(t, c[9] + 0.3 + 0.06 * i, c[9] + 1.6); k.glyphAt(m, T.b.set(BAX + 0.25, 1.1, 0.5), [0.0, 0.3, 0.1, 0.45, 0.35, 0.2][i], [0.1, 0.25, 0.5, 0.5, 0.0, -0.2][i], kk, t * 2 + i); });
    }
    return;
  }
  // --- frase 2: la verdulería con uva, tomate y berenjena
  const FX = [S1 - 0.7, S1 + 0.0, S1 + 0.7];
  if (t >= c[1] && t < c[3]) {
    const gone = 1 - prog(t, c[2] - 0.25, c[2] + 0.05);
    const fr = [[grape, c[1] + 0.1, 0.9], [tomato, c[1] + 0.3, 0.82], [egg, c[1] + 0.5, 0.75]], nm = [uvaT, tomT, berT];
    fr.forEach(([f, tt, s], i) => { const pp = popIn(t, tt, END + 9, 0.3) * gone; f.pose({ x: FX[i], y: 0, z: 0.1, s: s * pp, squash: settle(t, tt - 0.05, 0.14) * breathe(t, i), mood: 'happy', look: V(S1, 1.3, 3), t, kk: i * 0.7, rz: 0.05 * Math.sin(t * 5 + i) });
      k.glyphAt(checks[i], T.a.set(FX[i], [0.8, 0.85, 1.2][i], 0.5), 0.0, 0.25, t > nm[i] + 0.1 && t < c[2] - 0.2 ? popIn(t, nm[i] + 0.1, c[2] - 0.2) : 0, 0.1 * Math.sin(t * 6 + i)); });
    sparks.forEach((m, i) => { const base = [uvaT, tomT, berT][i % 3], on = t > base && t < base + 0.9 && i < 3; k.glyphAt(m, T.b.set(FX[i % 3], 0.6, 0.3), -0.5, 0.35, on ? popIn(t, base + 0.05, base + 0.9) : 0, t * 2); });
    // frase 3: botánico + banana coronada + frutilla
    if (t >= c[2]) {
      straw.pose({ x: S1 - 0.62, y: 0, z: 0.15, s: SS * popIn(t, c[2] + 0.25, END + 9, 0.3), squash: settle(t, c[2] + 0.45, 0.14) * breathe(t, 1), mood: t < fru3T ? 'neutral' : 'worried', look: V(S1, 1.3, 3), t, kk: 0.4 });
      banana.pose({ x: S1 + 0.72, y: 0, z: 0.15, s: BS * popIn(t, c[2] + 0.05, END + 9, 0.3), squash: settle(t, c[2] + 0.25, 0.14) * breathe(t, 2), mood: 'neutral', look: V(S1, 1.3, 3), t, kk: 1.2 });
      if (banana.root.visible) { const pk = banana.root.scale.x / BS; crownAt(V(S1 + 0.72 - 0.2 * BS * pk, 1.22 * BS * pk + 0.05, 0.15), 0.25, 1.1 * pk); }
      k.glyphAt(qMarks[0], T.a.set(S1 - 0.32, 1.05, 0.4), 0.0, 0.0, popIn(t, fru3T, c[3] - 0.15), 0.15 * Math.sin(t * 6));
      k.glyphAt(qMarks[1], T.b.set(S1 + 1.05, 1.5, 0.4), 0.0, 0.0, popIn(t, ban3T, c[3] - 0.15), -0.15 * Math.sin(t * 6));
    }
    return;
  }
  // --- laboratorio: el ovario se hincha y sale la banana
  if (inS2(t)) {
    const g = prog(t, ova5T - 0.3, ova5T + 0.9);
    if (t >= cumpT) {
      const px = lerp(S2 + BXO, S2 + 0.25, easeIO(g)), py = lerp(1.35, 0.0, easeIO(g));
      banana.pose({ x: px, y: py, z: lerp(-0.2, 0.3, g), s: BS * lerp(0.06, 1, back(g)) * popIn(t, cumpT, END + 9, 0.2), squash: settle(t, ova5T + 0.9, 0.16) * breathe(t, 2), mood: g < 1 ? 'surprised' : 'happy', look: V(S2, 1.3, 3), t, kk: 1.2, rz: 0.4 * (1 - g) + 0.04 * Math.sin(t * 5) });
      if (g >= 1) k.glyphAt(checks[0], T.a.set(S2 + 0.1, 1.45, 0.5), 0.5, 0.0, popIn(t, ova5T + 0.9, c[5] - 0.2), 0.1 * Math.sin(t * 6));
      sparks.forEach((m, i) => { const kk = g >= 0.9 ? popIn(t, ova5T + 0.8 + 0.06 * i, ova5T + 2.0) : 0; k.glyphAt(m, T.b.set(S2 + 0.1, 1.3, 0.6), [-0.4, 0.4, 0.0, -0.55, 0.55, 0.2][i], [0.1, 0.2, 0.55, 0.4, 0.45, -0.1][i], kk, t * 2 + i); });
    }
    return;
  }
  // --- verdulería, otra vez: la banana y sus clones
  if (inS1b(t)) {
    const cl = [[banana, 0, c[8] + 0.15, 0.78, 0], [clones[0], -0.85, repT + 0.1, 0.78, 1], [clones[1], 0.85, repT + 0.28, 0.78, 2]];
    cl.forEach(([f, dx, tt, sc, i]) => { const pp = popIn(t, tt, END + 9, 0.25);
      f.pose({ x: S1 + dx, y: hop(t, repT + 0.5 + 0.12 * i, 0.2, 0.4), z: 0.2, s: sc * pp, squash: settle(t, tt + 0.1, 0.14) * breathe(t, i), mood: t > repT ? 'happy' : 'neutral', look: V(S1, 1.2, 3), t, kk: 0.6 + i, rz: 0.04 * Math.sin(t * 4 + i) });
      if (i) k.glyphAt(sparks[i], T.b.set(S1 + dx, 1.0, 0.5), 0.0, 0.4, popIn(t, tt + 0.1, tt + 1.0), t * 2); });
  }
}

function poseSheet(t) {                                              // láminas, marcadores y lente
  veil.visible = inS3(t) && t < rojoT - 0.05; if (veil.visible) { veil.position.y = wpt(S3, 0.5, 0.5).y; veil.position.x = S3 + BXO; veil.rotation.z = 0.01 * Math.sin(t * 5); }
  if (inS3(t) && t >= rojoT - 0.05 && t < rojoT + 0.6) { veil.visible = true; const u = prog(t, rojoT - 0.05, rojoT + 0.55); veil.position.y = wpt(S3, 0.5, 0.5).y - 2.6 * Math.pow(u, 1.5); veil.rotation.z = 0.25 * u; }
  glowOv.visible = inS2(t) && t >= ovaT - 0.35 && t < c[5]; if (glowOv.visible) { const pu = 0.5 + 0.5 * Math.sin(t * 8); glowOv.material.opacity = 0.35 + 0.35 * pu; glowOv.scale.setScalar((0.9 + 0.35 * pu) * (1 + 0.5 * prog(t, ova5T - 0.3, ova5T + 0.4)) * (1 - prog(t, ova5T + 0.7, ova5T + 1.0))); }
  // contorno amarillo del "rojo y jugoso"
  const ro = win(t, rojoT - 0.1, recT + 1.0, 0.25); redOutline.visible = ro > 0.01; if (redOutline.visible) redOutline.scale.setScalar(1 + 0.025 * Math.sin(t * 9));
  xMark.visible = false; arrowRec.visible = false;
  if (inS3(t)) {
    k.glyphAt(xMark, T.a.set(S3 + BXO, 1.0, BZ + 0.1), 0.0, 0.0, popIn(t, ova7T, ova7T + 1.4, 0.2), 0.1 * Math.sin(t * 8));
    const ar = popIn(t, recT - 0.15, baseT + 1.0, 0.25); arrowRec.visible = ar > 0.01; arrowRec.scale.setScalar(Math.max(ar, 0.001)); arrowRec.position.set(S3 + BXO - 0.44 + 0.04 * Math.sin(t * 9), 0.95, BZ + 0.1);
    ACH.forEach((a, i) => { const m = achRings[i], tt = puntT - 0.1 + 0.18 * i, on = popIn(t, tt, propT + 1.0, 0.2); m.visible = on > 0.01; if (m.visible) { m.position.copy(strawPt(a[0], a[1])); m.position.z = BZ + 0.05; m.scale.setScalar(Math.max(on, 0.001) * (1 + 0.1 * Math.sin(t * 9 + i))); } });
    const ln0 = popIn(t, frutoT - 0.4, c[8] - 0.2, 0.3); lens.visible = ln0 > 0.01; if (lens.visible) { lens.position.set(S3 + 0.15 + 0.03 * Math.sin(t * 3), 1.0, BZ + 0.3); lens.scale.setScalar(Math.max(ln0, 0.001)); }
  } else { lens.visible = false; achRings.forEach(m => { m.visible = false; }); }
}

// ---------- cámara ----------
const SB = (X, y, d) => ({ pos: [X, y, d], look: [X, y, 0] });
k.shots([
  { t: 0, pos: [S0 + 0.02, 1.1, 6.6], look: [S0 + 0.02, 1.05, 0] },
  { t: 0.9, pos: [S0 + 0.0, 1.2, 5.6], look: [S0 + 0.0, 1.15, 0] },
  { t: banT + 0.2, pos: [S0 + 0.3, 1.15, 4.8], look: [S0 + 0.3, 1.1, 0] },
  { t: banT + 1.0, pos: [BAX - 0.05, 0.95, 4.0], look: [BAX - 0.05, 0.95, 0] },
  { t: fruT - 0.1, pos: [STX - 0.05, 0.95, 3.2], look: [STX - 0.05, 0.85, 0] },
  { t: c[1], pos: [S1, 0.75, 5.9], look: [S1, 0.7, 0], cut: true },
  { t: uvaT - 0.35, pos: [FXc(0), 0.8, 3.3], look: [FXc(0), 0.6, 0] },
  { t: tomT - 0.25, pos: [FXc(1), 0.85, 3.4], look: [FXc(1), 0.6, 0] },
  { t: berT - 0.25, pos: [FXc(2), 0.9, 3.5], look: [FXc(2), 0.65, 0] },
  { t: berT + 0.9, pos: [S1, 0.8, 5.9], look: [S1, 0.75, 0] },
  { t: c[2], pos: [S1 + 0.03, 0.9, 5.9], look: [S1 + 0.03, 0.85, 0] },
  { t: ban3T - 0.2, pos: [S1 + 0.72, 0.95, 4.0], look: [S1 + 0.72, 0.95, 0] },
  { t: c[2] + 1.4, pos: [S1 + 0.04, 1.0, 6.0], look: [S1 + 0.04, 0.95, 0] },
  { t: fru3T - 0.15, pos: [S1 - 0.62, 0.9, 3.4], look: [S1 - 0.62, 0.8, 0] },
  { t: c[3], pos: [S2 + 0.2, 1.4, 6.4], look: [S2 + 0.2, 1.4, 0], cut: true },
  { t: carnT - 0.3, pos: [S2 + 0.15, 1.4, 5.4], look: [S2 + 0.15, 1.4, 0] },
  { t: ovaT - 0.7, pos: [S2 + 0.45, 1.45, 3.4], look: [S2 + 0.45, 1.5, 0] },
  { t: ovaT, pos: [S2 + 0.45, 1.5, 2.7], look: [S2 + 0.45, 1.5, 0] },
  { t: ovaT + 1.1, pos: [S2 - 0.4, 1.4, 3.1], look: [S2 - 0.4, 1.35, 0] },
  { t: florT - 0.2, pos: [S2 + 0.3, 1.65, 5.6], look: [S2 + 0.3, 1.65, 0] },
  { t: c[4], pos: [S2 + 0.45, 1.35, 3.2], look: [S2 + 0.45, 1.4, 0] },
  { t: ova5T + 0.0, pos: [S2 - 0.05, 1.25, 5.0], look: [S2 - 0.05, 1.25, 0], glide: true },
  { t: ova5T + 1.0, pos: [S2 - 0.0, 1.2, 5.0], look: [S2 - 0.0, 1.2, 0] },
  { t: ova5T + 1.9, pos: [S2 + 0.1, 1.25, 6.2], look: [S2 + 0.1, 1.2, 0] },
  { t: c[5], pos: [S3 + 0.15, 1.45, 6.4], look: [S3 + 0.15, 1.4, 0], cut: true },
  { t: c[5] + 0.85, pos: [S3 - 0.75, 1.35, 3.4], look: [S3 - 0.75, 1.3, 0] },
  { t: rojoT - 1.0, pos: [S3 + 0.45, 1.5, 4.6], look: [S3 + 0.45, 1.45, 0] },
  { t: rojoT - 0.25, pos: [S3 + 0.45, 1.5, 3.4], look: [S3 + 0.45, 1.5, 0] },
  { t: rojoT + 1.0, pos: [S3 + 0.0, 1.5, 4.8], look: [S3 + 0.0, 1.45, 0] },
  { t: ova7T - 0.3, pos: [S3 + 0.62, 1.6, 4.5], look: [S3 + 0.62, 1.6, 0] },
  { t: recT - 0.4, pos: [S3 + 0.62, 1.4, 3.4], look: [S3 + 0.62, 1.4, 0] },
  { t: baseT + 0.1, pos: [S3 + 0.2, 1.4, 5.4], look: [S3 + 0.2, 1.4, 0] },
  { t: c[7], pos: [S3 + 0.4, 1.5, 3.4], look: [S3 + 0.4, 1.5, 0] },
  { t: sem8T - 0.9, pos: [S3 + 0.4, 1.45, 3.8], look: [S3 + 0.4, 1.45, 0] },
  { t: frutoT - 0.8, pos: [S3 - 0.78, 1.35, 3.2], look: [S3 - 0.78, 1.3, 0] },
  { t: frutoT, pos: [S3 + 0.2, 1.4, 2.6], look: [S3 + 0.2, 1.35, 0] },
  { t: propT - 0.3, pos: [S3 + 0.15, 1.5, 5.6], look: [S3 + 0.15, 1.5, 0] },
  { t: c[8], pos: [S1, 0.85, 4.8], look: [S1, 0.8, 0], cut: true },
  { t: c[8] + 1.1, pos: [S1, 0.8, 3.5], look: [S1, 0.7, 0] },
  { t: sem9T - 0.3, pos: [S1, 1.1, 4.8], look: [S1, 0.9, 0] },
  { t: repT - 0.4, pos: [S1, 0.85, 6.3], look: [S1, 0.8, 0] },
  { t: repT + 0.5, pos: [S1 - 0.42, 0.85, 5.0], look: [S1 - 0.42, 0.75, 0] },
  { t: repT + 1.1, pos: [S1, 0.85, 6.0], look: [S1, 0.8, 0] },
  { t: c[9], pos: [S0 + 0.02, 1.1, 6.6], look: [S0 + 0.02, 1.05, 0], cut: true },
  { t: coroT - 0.4, pos: [BAX - 0.05, 0.95, 4.0], look: [BAX - 0.05, 0.95, 0] },
  { t: coroT + 0.85, pos: [S0 + 0.05, 1.1, 6.6], look: [S0 + 0.05, 1.05, 0] },
  { t: nuncaT - 0.3, pos: [STX - 0.05, 0.95, 3.2], look: [STX - 0.05, 0.85, 0] },
  { t: nuncaT + 0.85, pos: [BOX + 0.1, 1.35, 3.8], look: [BOX + 0.1, 1.3, 0] },
  { t: END - 1.0, pos: [S0 + 0.02, 1.1, 6.6], look: [S0 + 0.02, 1.1, 0] },
]);
function FXc(i) { return [S1 - 0.7, S1, S1 + 0.7][i]; }

// ---------- carteles ----------
tag({ text: 'Reina de las bayas', big: true, off: BIG, from: -0.4, to: 2.3 });
tag({ text: 'Frutilla: no', big: true, off: BIG, from: 2.3, to: c[1] - 0.05 });
tag({ text: '¡Hay más bayas!', big: true, off: BIG, from: c[1] + 0.1, to: berT + 0.2 });
tag({ text: 'Uva', at: () => T.a.set(FXc(0), 0.0, 0.5), off: [0, 70], from: uvaT, to: c[2] - 0.2 });
tag({ text: 'Tomate', at: () => T.a.set(FXc(1), 0.0, 0.5), off: [0, 70], from: tomT, to: c[2] - 0.2 });
tag({ text: 'Berenjena', at: () => T.a.set(FXc(2), 0.0, 0.5), off: [0, 70], from: berT, to: c[2] - 0.2 });
tag({ text: 'Todas bayas', big: true, off: BIG, from: berT + 0.35, to: c[2] - 0.1 });
tag({ text: '¿Qué las separa?', big: true, off: BIG, from: c[2] + 0.1, to: c[3] - 0.05 });
tag({ text: 'Fruto carnoso', big: true, off: BIG, from: c[3] + 0.1, to: ovaT - 0.35 });
tag({ text: 'Un solo ovario', big: true, off: BIG, from: ovaT - 0.35, to: c[4] - 0.05 });
tag({ text: 'Banana: baya', big: true, off: BIG, from: c[4] + 0.05, to: c[5] - 0.05 });
tag({ text: '¿Y la frutilla?', big: true, off: BIG, from: c[5] + 0.05, to: rojoT - 0.15 });
tag({ text: 'No es del ovario', big: true, off: BIG, from: rojoT, to: recT - 0.3 });
tag({ text: 'Receptáculo', big: true, off: BIG, from: recT - 0.3, to: c[7] - 0.05 });
tag({ text: 'Los puntitos', big: true, off: BIG, from: c[7] + 0.1, to: frutoT - 0.5 });
tag({ text: 'Aquenio = fruto', big: true, off: BIG, from: frutoT - 0.5, to: c[8] - 0.05 });
tag({ text: 'Casi sin semillas', big: true, off: BIG, from: c[8] + 0.1, to: repT - 0.1 });
tag({ text: 'Clones', big: true, off: BIG, from: repT - 0.1, to: c[9] - 0.05 });
tag({ text: 'La corona: banana', big: true, off: BIG, from: c[9] + 0.05, to: nuncaT - 0.25 });
tag({ text: 'Falso fruto', big: true, off: BIG, from: nuncaT - 0.25, to: END + 1 });

// ---------- sonidos ----------
sfx(0.65, 'tap', 0.5); sfx(banT + 0.3, 'thud', 0.7); sfx(banT + 0.35, 'pop', 0.5);
sfx(c[1] + 0.1, 'pop', 0.5); sfx(c[1] + 0.3, 'pop', 0.5); sfx(c[1] + 0.5, 'pop', 0.5);
sfx(c[2] + 0.25, 'pop', 0.5); sfx(c[2] + 0.05, 'pop', 0.5);
sfx(ovaT, 'tap', 0.5); sfx(ova5T + 0.2, 'riser', 0.4); sfx(ova5T + 0.9, 'pop', 0.6);
sfx(rojoT, 'riser_to', 0.8); sfx(rojoT, 'boom', 0.6); sfx(rojoT + 0.1, 'thud', 0.6);
sfx(recT, 'tap', 0.4); sfx(frutoT - 0.4, 'pop', 0.5);
sfx(c[8] + 0.15, 'pop', 0.5); sfx(repT + 0.1, 'pop', 0.5); sfx(repT + 0.28, 'pop', 0.5);
sfx(coroT, 'tap', 0.5);

k.follow(t => inS0a(t) || inS0b(t) ? V(0, 1.2, 0) : inS1a(t) || inS1b(t) ? V(S1, 1.0, 0) : inS2(t) ? V(S2 + 0.3, 1.4, 0) : V(S3 + 0.3, 1.4, 0));
k.run(t => { poseBot(t); poseFruits(t); poseSheet(t); });
