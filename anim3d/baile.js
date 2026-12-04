// Episodio (Historia en 60 Segundos): la "epidemia de baile" de Estrasburgo, 1518. Cuatro decorados lado a lado en x:
// PLAZA (0) con la catedral al fondo, SANTUARIO (40), ARCHIVO (80) y CAMPO de centeno (120). Tiempos de out/baile/timing.json
// (python -m anim3d.narrar baile). Todas las partículas con tamaño ABSOLUTO (nada de setScalar sobre geometría de tamaño 1).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, windowPic, hills, lamp } from '/lib/decor.js';

const k = await setup('baile');
const { scene, c, at, END, sfx, tag, BIG } = k;
const PX = 0, SX = 40, AX = 80, CX = 120;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);

// ---------- tiempos (palabras) ----------
const solaT = at('sola', c[1]), decenasT = at('decenas', c[1]), imitanT = at('imitan', c[1]), detenerT = at('detener', c[1]);
const croT = at('cronicas', c[2]), mesT = at('mes', c[2]), cuatroT = at('cuatrocientos', c[2]), piesT = at('pies', c[2]);
const medT = at('medicos', c[3]), sangreT = at('sangre', c[3]), recetT = at('recetaron', c[3]);
const contT = at('contrato', c[4]), musT = at('musicos', c[4]), escT = at('escenarios', c[4]), merT = at('mercados', c[4]);
const rarT = at('raro', c[5]), revT = at('reves', c[5]), genteT = at('gente', c[5]);
const prohT = at('prohibieron', c[6]), llevT = at('llevaron', c[6]), santT = at('santuario', c[6]), zapT = at('zapatos', c[6]), aguaT = at('agua', c[6]);
const VOZ = c[7] + 0.45, quinceT = at('quince', c[7]);
const regT = at('registros', c[8]), menT = at('mencionan', c[8]), histsT = at('historiadores', c[8]), dudanT = at('dudan', c[8]);
const oblT = at('obligaba', c[9]), teoT = at('teoria', c[9]), hongoT = at('hongo', c[9]), peroT = at('pero', c[9]), histoT = at('historiador', c[9]), descT = at('descarta', c[9]);
const otraT = at('otra', c[10]), aceptT = at('aceptada', c[10]), histeT = at('histeria', c[10]), hambreT = at('hambre', c[10]), nadieT = at('nadie', c[10]);
const sola2T = at('sola', c[11]), nadie2T = at('nadie', c[11]);
const SANT_CUT = santT - 0.35;          // corte al santuario
const EXIT0 = c[11] + 0.45;             // la gente se va y queda ella sola

// ---------- piezas propias ----------
const mat = (col, o = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: o < 1, opacity: o });
const disc = (parent, r, col, x, y, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20), mat(col)); m.position.set(x, y, z); parent.add(m); return m; };
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };

// =====================================================================================
// PLAZA (x = 0): adoquines, casas, catedral al fondo, fuente, puesto de pan, escenario (aparece después)
// =====================================================================================
surface(scene, tex.cobble({ base: '#cfc4a8', line: '#a39877' }, 14, 10), 50, 30, PX, 0, 0, true);
hills(scene, PX, -16, [[-8, 5, 0x9ac28a], [1, 5.6, 0x86b47a], [9, 4.6, 0x9ac28a]]);
k.cloud(-3.5, 8.2, -14, 1.2); k.cloud(3.5, 9.2, -14, 1); k.cloud(0.5, 10.2, -14, 0.8); k.cloud(-8, 9, -14, 1);
// catedral (torre y aguja de arenisca rojiza)
{ const g = new THREE.Group(); g.position.set(1.8, 0, -12); scene.add(g);
  block(g, 0xc67a5a, -1.6, 1.6, 0, 6.6, 0.8, -0.8, 0.03); block(g, 0xb86b4c, -1.0, 1.0, 6.6, 9.0, 0.5, -0.5, 0.03);
  const spire = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.4, 8), flat(0xb86b4c)), 0.03); spire.position.y = 10.7; g.add(spire);
  for (const [x, y, w, h] of [[-0.8, 3.2, 0.5, 1.6], [0.8, 3.2, 0.5, 1.6], [0, 7.8, 0.5, 1.2], [0, 4.6, 0.7, 2.0]]) k.plane(g, 0x3a2a3a, w, h, x, y, 0.82);
}
// casas del frente
{ let fx = -11; const row = [[2.2, 3.4, '#f1dcb4', '#4f8f6b', '#c8443a'], [1.9, 2.8, '#e9c3a8', '#3f6ea8', '#3f8f6b'], [2.3, 3.6, '#f3e2bd', '#a8504a', '#3f6ea8'], [2.0, 3.0, '#e3cfe6', '#4f8f6b', '#c8443a'],
    [2.2, 3.3, '#f1dcb4', '#3f6ea8', '#d9a441'], [1.9, 3.7, '#e9c3a8', '#a8504a', '#3f8f6b'], [2.3, 3.0, '#f3e2bd', '#4f8f6b', '#3f6ea8'], [2.0, 3.4, '#e3cfe6', '#3f6ea8', '#c8443a'],
    [2.2, 2.9, '#f1dcb4', '#a8504a', '#3f8f6b'], [1.9, 3.5, '#e9c3a8', '#4f8f6b', '#d9a441'], [2.3, 3.2, '#f3e2bd', '#3f6ea8', '#c8443a'], [2.0, 3.3, '#e3cfe6', '#a8504a', '#3f6ea8']];
  row.forEach(([w, h, wall, shutter, awning], i) => { facade(scene, fx, fx + w, h, -7, { wall, shutter, awning, seed: i + 1 }); fx += w; }); }
k.tree(-4.6, -3.6, { h: 2.6, leaf: 0x6dbb58 }); k.tree(4.9, -3.8, { h: 2.4, leaf: 0x7ac46a }); lamp(scene, -3.6, -1.6); lamp(scene, 3.9, -2.0);
// fuente
const fountain = new THREE.Group(); fountain.position.set(-3.5, 0, -1.8); scene.add(fountain);
{ const ring = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.42, 22), flat(0xb9bec8)), 0.02); ring.position.y = 0.21; fountain.add(ring);
  const wat = new THREE.Mesh(new THREE.CircleGeometry(0.64, 22), mat(0x6fb8e8)); wat.rotation.x = -PI / 2; wat.position.y = 0.43; fountain.add(wat);
  const pil = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.1, 10), flat(0xb9bec8)), 0.014); pil.position.y = 0.8; fountain.add(pil);
  const bowl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.14, 0.18, 14), flat(0xb9bec8)), 0.014); bowl.position.y = 1.35; fountain.add(bowl); }
// puesto de pan (a la derecha)
const stall = new THREE.Group(); stall.position.set(3.7, 0, -1.5); scene.add(stall);
block(stall, 0x7a4b2a, -0.75, 0.75, 0, 0.8, 0.4, -0.4, 0.018); block(stall, 0x8a5a33, -0.85, 0.85, 0.8, 0.88, 0.5, -0.5, 0.016);
for (const x of [-0.8, 0.8]) block(stall, 0x5f3b1f, x - 0.04, x + 0.04, 0.88, 2.2, -0.35, -0.43, 0.012);
{ const aw = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.7), mat(0xc8443a)); aw.position.set(0, 2.15, 0.1); aw.rotation.x = -0.45; stall.add(aw);
  for (const x of [-0.6, 0, 0.6]) { const st = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.7), mat(0xf4f1e8)); st.position.set(x, 2.15, 0.101); st.rotation.x = -0.45; stall.add(st); } }
{ const sg = k.sign('PAN', 0.6, 0.26, { bg: '#ffd23a' }); sg.position.set(0, 1.5, 0.45); stall.add(sg); }
const bread = [-0.45, -0.15, 0.15, 0.45].map(x => { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), flat(0xd9a05a)), 0.012); b.scale.set(1.5, 0.8, 0.9); b.position.set(x, 0.97, 0.05); stall.add(b); return b; });
// escenario del mercado (aparece con "escenarios")
const stage = new THREE.Group(); stage.position.set(0, 0, -2.0); scene.add(stage);
block(stage, 0x9a6638, -2.5, 2.5, 0, 0.95, 0.8, -0.8, 0.02); block(stage, 0x7a4b2a, -2.55, 2.55, 0.95, 1.01, 0.85, -0.85, 0.016);
for (const x of [-2.2, 2.2]) { block(stage, 0x5f3b1f, x - 0.04, x + 0.04, 1.01, 3.6, -0.7, -0.78, 0.012); const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), mat(x < 0 ? 0xc8443a : 0xffd23a)); fl.position.set(x + (x < 0 ? 0.47 : -0.47), 3.25, -0.74); stage.add(fl); }
{ const sg = k.sign('MERCADO', 1.6, 0.4, { bg: '#fff7de', fg: '#7a2f3e' }); sg.position.set(0, 3.2, -0.74); stage.add(sg); }
// cartel de "prohibido" (aro rojo con raya)
const noSign = new THREE.Group(); noSign.position.set(0, 2.3, -0.9); scene.add(noSign);
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.075, 8, 28), mat(0xd63c3c)); noSign.add(ring);
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.15), mat(0xd63c3c)); bar.rotation.z = -0.78; noSign.add(bar);
  const note = k.sign('MÚSICA', 0.62, 0.22, { bg: '#fff7de' }); note.position.z = -0.01; noSign.add(note); }
// gota de sangre caliente y vapor
const hotDrop = new THREE.Group(); hotDrop.visible = false; scene.add(hotDrop);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), flat(0xd63c3c)), 0.014); hotDrop.add(b); const tp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 12), flat(0xd63c3c)), 0.012); tp.position.y = 0.13; hotDrop.add(tp); }
const steam = [0, 1, 2].map(() => k.glyph('~', '#ffffff', 0.18));

// =====================================================================================
// SANTUARIO (x = 40): piedra, estatua de madera del santo, velas, zapatos rojos
// =====================================================================================
surface(scene, tex.bricks({ base: '#b9b4ac', mortar: '#8b867e', rows: 9, cols: 5 }, 12, 3.4), 34, 12, SX, 6, -2.2);
surface(scene, tex.tiles({ base: '#cfc9bd', line: '#9d978b', n: 4 }, 16, 10), 34, 26, SX, 0.001, 3, true);
k.plane(scene, 0x7a4b2a, 34, 0.5, SX, 0.25, -2.19); k.plane(scene, INK, 34, 0.06, SX, 0.5, -2.18);
for (const x of [-2.5, 2.5]) { windowPic(scene, 0.9, 1.9, SX + x, 3.0, -2.16, { sky: '#bfe0f2', curtain: '#8a6bbf' });
  const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 3.4), new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.13, depthWrite: false })); ray.position.set(SX + x * 0.7, 1.4, -1.2); ray.rotation.z = x < 0 ? -0.35 : 0.35; scene.add(ray); }
for (const x of [-1.4, 1.4]) { const r1 = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.62), mat(0xd63c3c)), r2 = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.1), mat(0xd63c3c)); for (const r of [r1, r2]) { r.position.set(SX + x, 3.1, -2.15); scene.add(r); } r2.position.y = 3.2; }
block(scene, 0x8a8f99, SX - 0.6, SX + 0.6, 0, 1.3, -1.15, -2.0, 0.02);
const saint = makeToon({ shirt: 0x9a6638, skin: 0xb98a58, hair: 0x7a4b2a, detail: ['collar', 'belt'], trim: 0xd9a441 }); scene.add(saint.root);
saint.pose({ x: SX, y: 1.3, z: -1.55, face: 0, look: V(SX, 2.6, 9), mood: 'neutral', handR: V(SX + 0.4, 2.25, -1.35), wR: 1, handL: V(SX - 0.45, 1.75, -1.3), wL: 1 });
const halo = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 28), mat(0xffd23a)); halo.position.set(SX, 3.05, -1.7); scene.add(halo);
const candles = [];
for (const [x, z] of [[-1.55, -1.3], [-1.2, -1.45], [1.2, -1.45], [1.55, -1.3]]) { const g = new THREE.Group(); g.position.set(SX + x, 0, z); scene.add(g);
  block(g, 0x8a8f99, -0.12, 0.12, 0, 0.5, 0.12, -0.12, 0.014);
  const cd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.3, 10), flat(0xf4f1e8)), 0.01); cd.position.y = 0.65; g.add(cd);
  const fl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 8), basic(0xffb22e)), 0.008); fl.position.y = 0.86; g.add(fl); candles.push(fl);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.28, 18), mat(0xffe9a3, 0.22)); gl.position.y = 0.86; gl.position.z = -0.02; g.add(gl); }
// zapatos rojos (apoyados en un escalón de madera, bien visibles)
const shoes = new THREE.Group(); shoes.scale.setScalar(0.75); shoes.position.set(SX + 0.35, 0, 1.9); scene.add(shoes);
for (const [x, a] of [[-0.17, 0.12], [0.17, -0.1]]) { const sh = new THREE.Group(); sh.position.x = x; sh.rotation.y = a; shoes.add(sh);
  block(sh, 0xd63c3c, -0.1, 0.1, 0.05, 0.2, 0.26, -0.22, 0.014); block(sh, 0xd63c3c, -0.1, 0.1, 0.2, 0.34, -0.06, -0.22, 0.014); block(sh, 0x23262d, -0.105, 0.105, 0, 0.05, 0.27, -0.23, 0.01); }
// aguita bendita: cuenco y gotas (tamaño real chico)
const bowl = new THREE.Group(); bowl.visible = false; scene.add(bowl);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.09, 0.12, 16), flat(0xd9a441)), 0.012); bowl.add(b); const w = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), mat(0x6fb8e8)); w.rotation.x = -PI / 2; w.position.y = 0.062; bowl.add(w); }
const drops = Array.from({ length: 10 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.008); m.visible = false; scene.add(m); return m; });
const scroll = k.sign('15 x DÍA', 0.66, 0.4, { bg: '#f1e2b8' }); scroll.visible = false; scene.add(scroll);

// =====================================================================================
// ARCHIVO (x = 80): estantes, escritorio con el libro de registros, lámpara
// =====================================================================================
surface(scene, tex.stripes({ a: '#8a5a38', b: '#7a4b2a', dot: '#6a3f22' }, 20, 5.5), 34, 12, AX, 6, -2.2);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527', seed: 9 }, 9, 7), 34, 26, AX, 0.001, 3, true);
k.plane(scene, 0x4f2618, 34, 0.9, AX, 0.45, -2.19); k.plane(scene, INK, 34, 0.06, AX, 0.92, -2.18);
for (const x of [-2.5, 2.5]) { block(scene, 0x5f3b1f, AX + x - 0.7, AX + x + 0.7, 0, 3.6, -1.7, -2.1, 0.02);
  picture(scene, 1.3, 3.4, AX + x, 1.85, -1.68, (g, W, H) => { g.fillStyle = '#3a2214'; g.fillRect(0, 0, W, H);
    const cols = ['#c8443a', '#3f6ea8', '#d9a441', '#4f8f6b', '#8a6bbf', '#e9c3a8']; let s = 7;
    for (let row = 0; row < 5; row++) { let x = 10; while (x < W - 14) { s = (s * 9301 + 49297) % 233280; const w = 10 + (s % 14), h = (H / 5) * (0.62 + (s % 30) / 100); g.fillStyle = cols[s % 6]; g.fillRect(x, (row + 1) * (H / 5) - 6 - h, w, h); g.strokeStyle = '#1e1428'; g.lineWidth = 3; g.strokeRect(x, (row + 1) * (H / 5) - 6 - h, w, h); x += w + 2; } g.fillStyle = '#7a4b2a'; g.fillRect(0, (row + 1) * (H / 5) - 6, W, 8); } }, 256); }
{ const pl = k.sign('REGISTROS', 1.5, 0.34, { bg: '#fff7de', fg: '#5f3b1f' }); pl.position.set(AX, 3.55, -2.15); scene.add(pl); }
windowPic(scene, 0.95, 1.5, AX - 0.1, 2.35, -2.16, { sky: '#7f9fd0', curtain: '#8f2433' });
block(scene, 0x6b3a22, AX - 1.2, AX + 1.2, 0, 0.8, 1.2, 0.35, 0.018); block(scene, 0x8a4f2e, AX - 1.3, AX + 1.3, 0.8, 0.88, 1.3, 0.25, 0.016);
const book = new THREE.Group(); book.position.set(AX, 0.95, 0.8); book.rotation.x = -0.5; scene.add(book);
for (const s of [-1, 1]) { const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), mat(0xf1e2b8)); pg.position.x = s * 0.25; book.add(pg);
  for (let i = 0; i < 6; i++) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.016), INK); ln.position.set(s * 0.25, 0.22 - i * 0.07, 0.003); book.add(ln); } }
block(book, 0x7a2f3e, -0.27, 0.27, -0.33, -0.3, 0.02, -0.02, 0.008);
const pageFlip = new THREE.Group(); pageFlip.position.set(0, 0, 0.004); book.add(pageFlip);
{ const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), mat(0xe8d6a4)); pg.position.x = 0.25; pageFlip.add(pg); }
const lampA = new THREE.Group(); lampA.position.set(AX + 1.9, 3.4, 0.2); scene.add(lampA);
{ const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.2, 6), INK); cord.position.y = 0.6; lampA.add(cord);
  const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.3, 14, 1, true), flat(0x3f8f6b, { side: THREE.DoubleSide })), 0.014); lampA.add(sh);
  const bu = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), mat(0xfff3c4)); bu.position.y = -0.1; lampA.add(bu); }

// =====================================================================================
// CAMPO de centeno (x = 120): dorado, espigas que se mecen, una espiga gigante con cornezuelo
// =====================================================================================
surface(scene, tex.grass({ base: '#d9b653', blade: '#b8923a', light: '#efd37a' }, 11, 7), 34, 22, CX, 0.003, 4, true);
hills(scene, CX, -14, [[-5, 4.5, 0xd9c070], [2, 5.5, 0xcaa95a], [7, 3.6, 0xd9c070]]);
k.cloud(CX - 2.6, 6.2, -12, 1.1); k.cloud(CX + 2.8, 7.4, -12, 0.9); k.birds([[CX, 5.4, 2], [CX, 6.1, 8]], -9);
const rye = [];
for (let i = 0; i < 90; i++) { const r1 = Math.sin(i * 12.9898) * 43758.5453, r2 = Math.sin(i * 78.233 + 1.7) * 12345.678, r3 = Math.sin(i * 39.346 + 5.1) * 9871.13;
  const fr = v => v - Math.floor(v); const x = CX - 5 + fr(r1) * 10, z = -3.6 + fr(r2) * 3.2, h = 1.2 + fr(r3) * 0.55;
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, h, 5), mat(0xc79a2e)); st.position.y = h / 2; g.add(st);
  const ear = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), flat(0xe8be4a)), 0.008); ear.scale.set(0.8, 2.5, 0.8); ear.position.y = h + 0.08; g.add(ear);
  rye.push(g); }
const hero = new THREE.Group(); hero.position.set(CX + 0.75, 0, 0.3); scene.add(hero);
{ const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.6, 8), flat(0xc79a2e)), 0.012); st.position.y = 0.8; hero.add(st);
  const ear = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), flat(0xe8be4a)), 0.016); ear.scale.set(0.8, 2.3, 0.8); ear.position.y = 1.95; hero.add(ear);
  for (const [dx, dy, a] of [[-0.17, 0.2, 0.9], [0.17, 0.35, -0.9], [-0.15, 0.55, 0.8], [0.16, 0.75, -0.8], [-0.14, 0.95, 0.7], [0.14, 1.15, -0.7]]) { const h = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 8), flat(0x3a1a4a)), 0.01); h.position.set(dx, 1.55 + dy * 0.8, 0.05); h.rotation.z = a; hero.add(h); } }
const ergot = [];

// ---------- signos y partículas ----------
const qMarks = [0, 1, 2].map(() => k.glyph('?', '#ffd23a', 0.36)), bang = k.glyph('!', '#ffd23a', 0.55), xMark = k.glyph('X', '#d63c3c', 0.7);
const stars = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.3));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const blood = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.04, 10), mat(0xc22a2a)); m.rotation.x = -PI / 2; m.position.set(-0.45 + i * 0.17 + (i % 2) * 0.05, 0.012, 0.75 + (i % 3) * 0.12); m.visible = false; scene.add(m); return m; });
const puff = k.puffs(5), puff2 = k.puffs(4);

// ---------- personajes ----------
const troffea = makeToon({ shirt: 0xc8443a, hair: 0x6b3a1f, detail: ['apron', 'collar'], trim: 0xf4f1e8 }); scene.add(troffea.root);
const CD = [
  { shirt: 0x3f6ea8, hair: 0x2b2118, detail: ['collar', 'buttons'], mustache: true }, { shirt: 0x4f8f6b, hair: 0xc98a3a, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['belt'] },
  { shirt: 0x8a6bbf, hair: 0x6b4a2a, detail: ['apron'], trim: 0xf4f1e8 }, { shirt: 0xe0a030, hair: 0x23262d, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['buttons'] },
  { shirt: 0x7a5a3a, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'tie'] }, { shirt: 0xb5654a, hair: 0x23262d, detail: ['apron', 'collar'], trim: 0xf4f1e8 },
  { shirt: 0x6a8fd0, hair: 0xc98a3a, detail: ['collar'] }, { shirt: 0xd9b23a, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['belt'] },
  { shirt: 0x3b82c4, hair: 0x2b2118, detail: ['buttons', 'collar'] }, { shirt: 0xc8553d, hair: 0x6b4a2a, mustache: true, detail: ['buttons', 'belt'] },
  { shirt: 0x5f9a5a, hair: 0xe0b050, detail: ['apron'], trim: 0xf4f1e8 }, { shirt: 0x9a6638, hair: 0x23262d, hat: { type: 'bowler', color: 0x2b2f3a }, detail: ['collar', 'tie'] },
];
// slot (x, z), cuándo se suma (join), si entra caminando desde el costado (walkIn: true)
const SL = [[-1.05, 0.0, 3.9, false], [1.05, 0.05, 4.7, false], [-1.95, -0.65, 5.5, false], [1.95, -0.6, 6.0, false],
  [-0.75, -1.0, 6.3, true], [0.8, -1.05, 6.7, true], [-2.7, 0.2, 7.0, true], [2.7, 0.25, 7.3, true],
  [-1.6, 1.1, 22.6, true], [1.6, 1.15, 23.1, true], [-3.0, -0.3, 23.6, true], [3.0, -0.25, 24.1, true]];
const crowd = CD.map((d, i) => { const t = makeToon(d); scene.add(t.root); return { t, i, x: SL[i][0], z: SL[i][1], join: SL[i][2], walkIn: SL[i][3], head: V(0, 0, 0) }; });
const doctor = makeToon({ shirt: 0x23262d, hair: 0x9aa0a8, hat: { type: 'top', color: 0x23262d, band: 0x8f2433 }, mustache: true, detail: ['collar', 'tie', 'buttons'] }); scene.add(doctor.root);
const priest = makeToon({ shirt: 0x5a3a7a, hair: 0x9aa0a8, detail: ['collar', 'belt'], trim: 0xd9a441 }); scene.add(priest.root);
const hist = makeToon({ shirt: 0x3f6ea8, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'tie'], trim: 0xf4f1e8 }); scene.add(hist.root);
const musA = makeToon({ shirt: 0xc8443a, hair: 0x23262d, hat: { type: 'bowler', color: 0x23262d }, detail: ['buttons'] }); scene.add(musA.root);
const musB = makeToon({ shirt: 0x3f8f6b, hair: 0xc98a3a, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['belt'] }); scene.add(musB.root);
const drum = new THREE.Group(); drum.visible = false; scene.add(drum);
{ const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 18), flat(0xc8443a)), 0.014); d.rotation.x = PI / 2; drum.add(d); const t = new THREE.Mesh(new THREE.CircleGeometry(0.15, 18), mat(0xf4f1e8)); t.position.z = 0.102; drum.add(t); }
const horn = new THREE.Group(); horn.visible = false; scene.add(horn);
{ const h = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 12, 1, true), flat(0xd9a441, { side: THREE.DoubleSide })), 0.014); h.rotation.z = -PI / 2; h.position.x = 0.2; horn.add(h); }
const head = { tr: V(0, 0, 0), doc: V(0, 0, 0), pri: V(0, 0, 0), his: V(0, 0, 0) };
const dancePose = (i, t, x, z, dw, face0, mood, o = {}) => {
  const ph = t * 2.5 + i * 1.3, s = Math.sin(ph);
  return { x: x + 0.14 * Math.sin(t * 1.3 + i) * dw, z, face: face0 * (1 - dw) + 0.5 * Math.sin(t * 1.4 + i * 0.8) * dw, y: 0.08 * Math.abs(s) * dw,
    walk: dw, phase: t * 1.7 + i * 1.3, stride: 0.22, lean: 0.1 * s * dw, tilt: 0.12 * Math.sin(ph + 1) * dw,
    handL: V(x - 0.52, 1.45 + 0.4 * Math.sin(ph), z + 0.1), wL: dw, handR: V(x + 0.52, 1.45 + 0.4 * Math.sin(ph + PI), z + 0.1), wR: dw,
    look: V(x * 0.3, 1.35, 6), blink: blinkAt(t, i * 0.7), mood, ...o };
};
const crowdMood = (t, i) => t < c[3] ? 'happy' : t < c[5] ? (i % 2 ? 'worried' : 'effort') : (i % 3 ? 'worried' : 'effort');

// ---------- Troffea: siempre bailando en la plaza ----------
function poseTroffea(t) {
  const vis = t < SANT_CUT || t >= c[10]; troffea.root.visible = vis; if (!vis) return;
  const ph = t * 2.5, s = Math.sin(ph), tired = prog(t, c[2], c[6]);
  troffea.pose(alive({ x: PX + 0.18 * Math.sin(t * 1.3), z: 0.5, face: 0.12 + 0.45 * Math.sin(t * 1.1), y: 0.1 * Math.abs(s) * (1 - 0.3 * tired), walk: 1, phase: t * 1.7, stride: 0.24, lean: 0.12 * s, tilt: 0.14 * Math.sin(ph + 1),
    handL: V(PX - 0.55, 1.5 + 0.42 * Math.sin(ph), 0.6), wL: 1, handR: V(PX + 0.55, 1.5 + 0.42 * Math.sin(ph + PI), 0.6), wR: 1,
    look: V(0, 1.4, 8), blink: blinkAt(t, 0), ...moodAt(t, [[0, 'happy'], [at('no', 0), 'worried'], [c[2], 'effort']]) }, t, 0));
  troffea.head.getWorldPosition(head.tr);
  sweat.forEach((m, i) => { const on = t > at('no', 0) && t < SANT_CUT, u = (t * 1.7 + i / 3) % 1, sd = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(head.tr.x + sd * (0.3 + 0.25 * u), head.tr.y + 0.22 + 0.3 * u - 0.6 * u * u, 0.7); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
}
// ---------- la gente: curiosos que se suman, en la plaza, en el santuario y en el campo ----------
function poseCrowd(t) {
  crowd.forEach(o => {
    const { t: tn, i } = o; let p = null;
    const inPlaza = t < SANT_CUT || t >= c[10], inSant = t >= SANT_CUT && t < c[8], inField = false;
    if (inPlaza) {
      const side = o.x < 0 ? -1 : 1, exit = t >= EXIT0 ? lin(t, EXIT0 + 0.14 * i, EXIT0 + 0.14 * i + 1.5) : 0;
      const enterT0 = o.join - 1.2;
      if (t < enterT0 && o.walkIn) { tn.root.visible = false; return; }
      if (t >= c[10] && exit > 0.99) { tn.root.visible = false; return; }
      if (o.walkIn && t < o.join) { p = { ...go(t, enterT0, o.join, side * 6.4, o.x, 0.5), z: o.z, mood: 'surprised' }; }
      else if (t >= c[10] && exit > 0) { p = { ...go(t, EXIT0 + 0.14 * i, EXIT0 + 0.14 * i + 1.5, o.x, side * 6.4, 0.5), z: o.z, mood: 'worried' }; }
      else {
        const dw = t < o.join ? 0 : prog(t, o.join, o.join + 0.35);
        p = dancePose(i, t, o.x, o.z, dw, side > 0 ? -0.8 : 0.8, dw < 0.5 ? 'surprised' : crowdMood(t, i));
        if (dw < 0.5) { p.handR = V(o.x + 0.12 * -side, 1.2, o.z + 0.34); p.wR = 1; p.look = V(0, 1.3, 1.5); }
      }
    } else if (inSant) {
      if (i > 3) { tn.root.visible = false; return; }
      const sx = SX + [-1.5, -0.7, 0.1, -2.3][i], sz = [0.4, 0.9, 0.4, 0.9][i];
      const arrive = SANT_CUT + 0.2 + 0.35 * i, arrive1 = arrive + 1.1, col = prog(t, c[7], c[7] + 0.5 + 0.12 * i);
      if (t < arrive1) p = { ...dancePose(i, t, lerp(SX - 6, sx, lin(t, arrive, arrive1)), sz, 1, 0, 'effort'), face: 0.9 };
      else {
        p = dancePose(i, t, sx, sz, 1 - col, 0, col > 0.4 ? 'effort' : crowdMood(t, i));
        p.crouch = 0.95 * col; p.lean = (p.lean || 0) * (1 - col) + 0.35 * col; p.squash = settle(t, c[7] + 0.5 + 0.12 * i, 0.12);
        if (col > 0.01) { p.handL = V(sx - 0.28, 0.62, sz + 0.35); p.handR = V(sx + 0.28, 0.62, sz + 0.35); p.wL = p.wR = Math.max(col, p.wL * (1 - col)); p.look = V(sx, 0.9, 6); p.face = 0.15; }
      }
    } else if (inField) {
      const fx = CX + (i ? 2.0 : -2.2);
      p = dancePose(i, t, fx, -0.9, 1, 0, 'worried');
    } else { tn.root.visible = false; return; }
    tn.root.visible = true; tn.pose(alive(p, t, i + 2));
    tn.head.getWorldPosition(o.head);
  });
}
// ---------- médico (sangre caliente) ----------
function poseDoctor(t) {
  const on = t >= c[3] - 0.2 && t < c[5] + 1.2; doctor.root.visible = on; if (!on) return;
  const x = PX - 1.2, z = 1.9, talkW = win(t, c[3] + 0.1, recetT - 0.2, 0.2), point = win(t, recetT - 0.1, c[4] + 1.2, 0.2);
  const walkIn = t < c[3] + 0.5, off = t > c[5] + 0.2;
  const p = walkIn ? { ...go(t, c[3] - 0.2, c[3] + 0.5, x - 4, x, 0.5), z, mood: 'neutral' }
    : off ? { ...go(t, c[5] + 0.2, c[5] + 1.2, x, x - 4, 0.5), z, mood: 'happy' }
    : { x, z, face: 0.55, squash: breathe(t, 1), y: hop(t, sangreT, 0.1) + hop(t, recetT, 0.1), look: V(-0.3, 1.4, 4.5),
      handL: talk(t, x, z, -1, 1), wL: 0.9, handR: point > 0.05 ? V(x + 0.7, 1.55, z - 0.1) : V(x + 0.45, 1.5 + 0.1 * Math.sin(t * 7), z + 0.2), wR: Math.max(talkW, point),
      ...moodAt(t, [[0, 'neutral'], [sangreT - 0.2, 'sly'], [recetT, 'happy']]) };
  doctor.pose(alive({ blink: blinkAt(t, 1.2), ...p }, t, 9)); doctor.head.getWorldPosition(head.doc);
}
// ---------- músicos en el escenario ----------
function poseMus(t) {
  const sk = popIn(t, escT - 0.1, 1e9) * (1 - prog(t, prohT + 0.1, prohT + 0.5)); stage.visible = sk > 0.01;
  stage.scale.set(1, Math.max(sk, 0.001), 1);
  [musA, musB].forEach((m, j) => {
    const on = sk > 0.9 && t >= musT - 0.1 && t < prohT + 0.1; m.root.visible = on; if (!on) return;
    const x = PX + (j ? 1.0 : -1.0), beat = Math.abs(Math.sin(t * 7 + j * 1.5));
    const p = { x, y: 1.02 + 0.05 * beat, z: -2.0, face: j ? -0.35 : 0.35, walk: 0.5, phase: t * 2.2 + j, stride: 0.16, lean: 0.08 * Math.sin(t * 3.5 + j), look: V(0, 1.4, 6), blink: blinkAt(t, 0.3 * j), mood: 'happy', tilt: 0.1 * Math.sin(t * 3.5 + j) };
    if (j === 0) { p.handL = V(x - 0.1, 1.0 + 0.08 * beat, -1.6); p.wL = 1; p.handR = V(x + 0.35, 1.1 + 0.2 * beat, -1.55); p.wR = 1; }
    else { p.handR = V(x + 0.05, 1.28, -1.7); p.wR = 1; p.handL = V(x - 0.1, 1.2, -1.7); p.wL = 1; }
    m.pose(alive(p, t, 3 + j));
  });
  drum.visible = musA.root.visible; horn.visible = musB.root.visible;
  if (drum.visible) { musA.hand(0, tmp); drum.position.copy(tmp).add(tmp2.set(0.0, 0.0, 0.18)); }
  if (horn.visible) { musB.hand(1, tmp); horn.position.copy(tmp).add(tmp2.set(0.0, 0.05, 0.08)); horn.rotation.set(0, -0.25, 0.4); }
}
// ---------- cura del santuario ----------
function posePriest(t) {
  const on = t >= SANT_CUT && t < c[8]; priest.root.visible = on; bowl.visible = on; scroll.visible = false; if (!on) return;
  const x = SX + 0.75, z = 0.2, sprinkle = win(t, aguaT - 0.2, c[7] - 0.1, 0.2), speak = t >= c[7];
  const bw = prog(t, SANT_CUT, SANT_CUT + 0.5);
  const p = { x, z, face: -0.6, squash: breathe(t, 2) * settle(t, SANT_CUT + 0.8, 0.1), y: hop(t, aguaT, 0.1) + hop(t, VOZ, 0.12), look: V(SX, 1.4, 5),
    handL: V(x - 0.35, 1.0, z + 0.4), wL: 1, handR: speak ? V(x + 0.3, 1.95, z + 0.3) : V(x - 0.55 + 0.25 * Math.sin(t * 9) * sprinkle, 1.25 + 0.1 * Math.cos(t * 9) * sprinkle, z + 0.45), wR: 1,
    ...moodAt(t, [[0, 'neutral'], [aguaT, 'happy'], [c[7], 'worried']]) };
  priest.pose(alive({ blink: blinkAt(t, 0.8), ...p }, t, 6)); priest.head.getWorldPosition(head.pri);
  priest.hand(0, tmp); bowl.position.copy(tmp).add(tmp2.set(-0.02, 0.1, 0.05));
  scroll.visible = speak; if (speak) { priest.hand(1, tmp); scroll.position.copy(tmp).add(tmp2.set(0.0, 0.36, 0.05)); scroll.rotation.z = 0.06 * Math.sin(t * 5); S(scroll, back(lin(t, c[7], c[7] + 0.5))); }
}
// ---------- historiador ----------
function poseHist(t) {
  const inA = t >= c[8] && t < c[9], inF = t >= c[9] && t < c[10]; hist.root.visible = inA || inF; if (!hist.root.visible) return;
  let p;
  if (inA) {
    const x = AX, z = -0.25, look = win(t, regT - 0.2, menT + 0.6, 0.2), shrug = win(t, dudanT - 0.3, c[9], 0.15);
    p = { x, z, face: 0.12, squash: breathe(t, 1), y: hop(t, histsT, 0.1) + hop(t, dudanT, 0.1), tilt: 0.1 * Math.sin(t * 2) + 0.12 * win(t, histsT, c[9], 0.2),
      look: look > 0.4 ? V(x, 0.95, 3) : V(x, 1.5, 9),
      handL: shrug > 0.05 ? V(x - 0.6, 1.15, z + 0.4) : V(x - 0.35, 1.0, z + 0.9), wL: 1, handR: shrug > 0.05 ? V(x + 0.6, 1.15, z + 0.4) : V(x + 0.45, 1.0, z + 0.9), wR: 1,
      ...moodAt(t, [[0, 'neutral'], [menT, 'surprised'], [histsT, 'sly'], [dudanT, 'worried']]) };
  } else {
    const x = CX - 0.6, z = 0.35, nope = win(t, descT - 0.3, c[10], 0.15);
    p = { x, z, face: 0.45, squash: breathe(t, 1), y: hop(t, oblT, 0.1) + hop(t, hongoT, 0.1) + hop(t, histoT, 0.1), look: t < teoT ? V(x, 1.5, 9) : V(CX + 0.75, 1.5, 3),
      handL: V(x - 0.4, 1.0, z + 0.4), wL: 1, handR: nope > 0.05 ? V(x + 0.55, 1.5 + 0.12 * Math.sin(t * 11), z + 0.3) : (t >= hongoT - 0.2 ? V(x + 0.8, 1.55, z + 0.2) : talk(t, x, z, 1, 2)), wR: 1,
      ...moodAt(t, [[0, 'worried'], [teoT, 'surprised'], [peroT, 'sly'], [descT, 'angry']]) };
  }
  hist.pose(alive({ blink: blinkAt(t, 0.4), ...p }, t, 12)); hist.head.getWorldPosition(head.his);
}

// ---------- cámara ----------
const shots = [
  // plaza: la mujer que baila sola (0-3.3), se suman (3.3-8), crecen (8-12.4)
  { t: 0, pos: [0, 1.7, 10.2], look: [0, 1.4, 0.5] },
  { t: 0.85, pos: [0.3, 0.5, 5.6], look: [0, 1.5, 0.5] },
  { t: 1.7, pos: [-1.4, 1.5, 4.6], look: [-1.1, 1.45, 0] },
  { t: 2.3, pos: [1.3, 1.55, 5.6], look: [1.2, 1.4, 0] },
  { t: c[1], pos: [0, 2.6, 10.4], look: [0, 1.2, 0] },
  { t: solaT - 0.3, pos: [-0.9, 1.5, 7.2], look: [-0.9, 1.35, 0] },
  { t: decenasT - 0.15, pos: [0.9, 1.6, 7.6], look: [0.9, 1.3, 0] },
  { t: imitanT - 0.1, pos: [0, 3.4, 9.6], look: [0, 1.0, 0] },
  { t: 6.9, pos: [-0.2, 1.5, 6.4], look: [-0.5, 1.4, -0.3] },
  { t: c[2], pos: [0, 1.7, 10.0], look: [0, 1.2, 0] },
  { t: mesT - 0.2, pos: [1.4, 1.3, 7.6], look: [1.2, 1.3, 0] },
  { t: cuatroT - 0.3, pos: [0, 5.0, 10.5], look: [0, 0.8, 0] },
  { t: piesT - 0.25, pos: [0.4, 0.6, 4.6], look: [0.2, 0.3, 0.8] },
  { t: c[3], pos: [-1.0, 1.6, 7.6], look: [-1.0, 1.35, 1.9] },
  { t: sangreT - 0.2, pos: [-0.9, 1.6, 6.9], look: [-0.9, 1.5, 1.9] },
  { t: recetT - 0.2, pos: [0, 1.5, 8.5], look: [0, 1.3, 0.3] },
  { t: c[4], pos: [0, 2.0, 9.8], look: [0, 1.2, -0.8] },
  { t: musT - 0.2, pos: [0, 1.8, 7.2], look: [0, 1.5, -1.8] },
  { t: escT - 0.15, pos: [0, 2.6, 10.8], look: [0, 1.4, -0.8] },
  { t: merT - 0.2, pos: [2.2, 1.6, 7.0], look: [2.8, 1.3, -0.8] },
  { t: c[5], pos: [0, 1.4, 8.0], look: [0, 1.4, 0.3] },
  { t: revT - 0.2, pos: [0.8, 1.5, 6.4], look: [0.6, 1.4, 0.4] },
  { t: genteT - 0.7, pos: [0, 4.2, 11.0], look: [0, 0.9, 0] },
  { t: c[6], pos: [0, 1.6, 8.6], look: [0, 1.6, -1.0] },
  { t: prohT + 0.5, pos: [0, 2.5, 6.4], look: [0, 2.3, -0.9] },
  // santuario (cut)
  { t: SANT_CUT, pos: [SX - 0.1, 1.8, 9.4], look: [SX - 0.1, 1.4, 0], cut: true },
  { t: SANT_CUT + 1.7, pos: [SX + 0.1, 1.6, 6.0], look: [SX - 0.3, 1.3, 0.4] },
  { t: zapT - 0.25, pos: [SX + 0.3, 0.7, 4.9], look: [SX + 0.35, 0.3, 1.9] },
  { t: aguaT - 0.3, pos: [SX + 1.0, 1.3, 5.2], look: [SX + 0.6, 0.8, 1.2] },
  { t: c[7], pos: [SX - 0.3, 2.0, 9.4], look: [SX - 0.4, 0.9, 0.6] },
  { t: VOZ + 0.45, pos: [SX + 0.8, 1.6, 5.8], look: [SX + 0.8, 1.5, 0.2] },
  { t: quinceT, pos: [SX - 0.15, 1.5, 10.0], look: [SX - 0.15, 1.2, 0.7] },
  // archivo (cut)
  { t: c[8], pos: [AX, 1.7, 7.4], look: [AX, 1.4, 0], cut: true },
  { t: regT - 0.3, pos: [AX, 1.9, 3.9], look: [AX, 0.95, 0.8] },
  { t: menT - 0.2, pos: [AX + 0.1, 1.5, 3.4], look: [AX, 1.3, -0.25] },
  { t: histsT - 0.2, pos: [AX - 0.1, 1.55, 5.3], look: [AX, 1.3, 0] },
  { t: dudanT - 0.3, pos: [AX, 1.5, 6.8], look: [AX, 1.3, 0] },
  // campo (cut)
  { t: c[9], pos: [CX - 0.2, 1.6, 7.6], look: [CX - 0.2, 1.3, 0], cut: true },
  { t: oblT - 0.3, pos: [CX - 0.7, 1.45, 4.4], look: [CX - 0.7, 1.35, 0.3] },
  { t: teoT - 0.1, pos: [CX + 0.4, 1.7, 6.0], look: [CX + 0.4, 1.5, 0.2] },
  { t: hongoT - 0.2, pos: [CX + 0.8, 1.8, 4.6], look: [CX + 0.8, 1.8, 0.3] },
  { t: peroT - 0.15, pos: [CX, 1.5, 6.4], look: [CX, 1.3, 0.3] },
  { t: descT - 0.35, pos: [CX - 0.6, 1.5, 3.6], look: [CX - 0.6, 1.4, 0.35] },
  // plaza otra vez (cut)
  { t: c[10], pos: [0, 1.7, 10.2], look: [0, 1.3, 0], cut: true },
  { t: aceptT - 0.2, pos: [-0.6, 1.4, 6.0], look: [-0.6, 1.4, 0.2] },
  { t: histeT - 0.15, pos: [0, 3.6, 10.0], look: [0, 1.0, 0] },
  { t: hambreT - 0.4, pos: [3.1, 1.5, 7.4], look: [3.1, 1.3, -0.8] },
  { t: nadieT - 0.4, pos: [0, 1.6, 8.0], look: [0, 1.4, 0.3] },
  { t: c[11], pos: [0, 1.7, 10.2], look: [0, 1.4, 0.5] },
  { t: sola2T - 0.2, pos: [0.2, 1.5, 5.4], look: [0, 1.45, 0.5] },
  { t: nadie2T - 0.3, pos: [0.3, 0.5, 5.2], look: [0, 1.5, 0.5] },
];
k.shots(shots);

// ---------- carteles ----------
const BIG2 = [540, 360];
tag({ text: 'Estrasburgo, 1518', big: true, off: BIG, from: -0.4, to: 2.1 });
tag({ text: '¡No puede parar!', big: true, off: BIG, from: at('no', 0) - 0.05, to: c[1] });
tag({ text: 'Decenas', big: true, off: BIG, from: decenasT - 0.15, to: c[2] });
tag({ text: 'Según las crónicas', big: true, off: BIG, from: croT - 0.1, to: cuatroT - 0.15 });
tag({ text: '≈ 400 en un mes', big: true, off: BIG, from: cuatroT - 0.1, to: piesT - 0.1 });
tag({ text: '¡Pies sangrando!', big: true, off: BIG, from: piesT - 0.1, to: c[3] });
tag({ text: '¿Sangre caliente?', big: true, off: BIG, from: sangreT - 0.15, to: recetT - 0.1 });
tag({ text: '¡Más baile!', big: true, off: BIG, from: recetT - 0.1, to: c[4] });
tag({ text: 'Músicos', at: () => tmp3.set(0, 2.1, -2), off: [0, -250], from: musT - 0.1, to: escT - 0.1 });
tag({ text: 'Escenarios', big: true, off: BIG, from: escT - 0.1, to: c[5] });
tag({ text: '¡Lo más raro!', big: true, off: BIG, from: rarT - 0.35, to: revT - 0.1 });
tag({ text: '¡Salió al revés!', big: true, off: BIG, from: revT - 0.1, to: c[6] });
tag({ text: 'Prohibido', big: true, off: BIG, from: prohT - 0.1, to: SANT_CUT });
tag({ text: 'Santuario de San Vito', big: true, off: BIG, from: SANT_CUT + 0.1, to: zapT - 0.2 });
tag({ text: 'Zapatos rojos', big: true, off: BIG, from: zapT - 0.2, to: aguaT - 0.15 });
tag({ text: 'Agua bendita', big: true, off: BIG, from: aguaT - 0.15, to: c[7] });
tag({ text: '¿15 por día?', big: true, off: BIG, from: VOZ - 0.05, to: c[8] });
tag({ text: 'Registros: 0 muertes', big: true, off: BIG, from: at('registros', c[8]) - 0.1, to: histsT - 0.1 });
tag({ text: 'Historiadores dudan', big: true, off: BIG, from: histsT - 0.1, to: c[9] });
tag({ text: '¿Qué los obligaba?', big: true, off: BIG, from: oblT - 0.3, to: teoT - 0.1 });
tag({ text: 'Teoría: cornezuelo', big: true, off: BIG, from: teoT - 0.05, to: peroT - 0.1 });
tag({ text: 'Poco probable', big: true, off: BIG, from: histoT - 0.1, to: c[10] });
tag({ text: 'La más aceptada', big: true, off: BIG, from: aceptT - 0.45, to: histeT - 0.1 });
tag({ text: 'Histeria colectiva', big: true, off: BIG, from: histeT - 0.1, to: hambreT - 0.1 });
tag({ text: 'Hambre y miedo', big: true, off: BIG, from: hambreT - 0.1, to: nadieT - 0.05 });
tag({ text: 'Sin certeza', big: true, off: BIG, from: nadieT - 0.05, to: c[11] });
tag({ text: 'Nadie pudo detenerla', big: true, off: BIG, from: nadie2T - 0.2, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(cuatroT - 0.05, 'riser_to', 0.6); sfx(cuatroT, 'boom', 0.35);
sfx(escT + 0.25, 'thud', 0.6); sfx(prohT + 0.2, 'puff', 0.7); sfx(aguaT + 0.1, 'splash', 0.5);
sfx(VOZ - 0.05, 'riser_to', 1); sfx(VOZ, 'boom', 0.6); sfx(histoT + 0.4, 'tap', 0.5); sfx(nadie2T, 'pop', 0.5);
sfx(sangreT, 'pop', 0.6); sfx(descT, 'tap', 0.6);

// ---------- cuadro ----------
k.follow(t => t < SANT_CUT ? head.tr : t < c[8] ? head.pri : t < c[9] ? head.his : t < c[10] ? head.his : head.tr);
k.run(t => {
  poseTroffea(t); poseCrowd(t); poseDoctor(t); poseMus(t); posePriest(t); poseHist(t);
  // plaza: fuente, sangre en el piso, gota y vapor, cartel de prohibido, pan
  fountain.children[1].rotation.z = t * 0.5;
  blood.forEach((m, i) => { const on = t >= piesT && t < SANT_CUT || t >= c[10] && t < c[11]; m.visible = on; if (on) { m.position.x = 0.2 * Math.sin(t * 1.3) + (-0.45 + i * 0.17); } });
  { const on = t >= sangreT - 0.1 && t < recetT; S(hotDrop, on ? popIn(t, sangreT - 0.1, recetT) : 0); hotDrop.position.set(head.doc.x + 0.15, head.doc.y + 0.75 + 0.06 * Math.sin(t * 6), head.doc.z + 0.1);
    steam.forEach((m, i) => { k.glyphAt(m, hotDrop.position, -0.35 + i * 0.35, 0.28 + 0.06 * Math.sin(t * 5 + i * 2), on ? popIn(t, sangreT + 0.1 + i * 0.1, recetT) : 0, 0.3 * Math.sin(t * 4 + i)); }); }
  { const on = t >= prohT && t < SANT_CUT; S(noSign, on ? popIn(t, prohT, SANT_CUT - 0.1) : 0); noSign.position.set(0 + 0.05 * Math.sin(t * 3), 2.4, -0.9); }
  bread.forEach((b, i) => { b.visible = t < hambreT - 0.3 + i * 0.12; });
  // santuario: halo, velas, zapatos, gotas
  halo.rotation.z = t * 0.4; candles.forEach((f, i) => { f.scale.set(1, 1 + 0.25 * Math.sin(t * 13 + i * 2), 1); });
  { const on = t >= SANT_CUT && t < c[8]; shoes.visible = on; shoes.position.set(SX + 0.35, 0.02 * Math.abs(Math.sin(t * 6)) * win(t, zapT - 0.2, c[7], 0.2), 1.9); shoes.rotation.y = 0.15 * Math.sin(t * 3); }
  drops.forEach((m, i) => { const u = (t - (aguaT + 0.15 + i * 0.12)) / 0.7, on = t >= SANT_CUT && u > 0 && u < 1; m.visible = on; if (!on) return;
    m.position.set(lerp(SX + 0.65, SX + 0.35 + 0.12 * (i % 3), u), 1.25 - 1.05 * u * u + 0.35 * Math.sin(PI * u), lerp(0.5, 1.9, u) + 0.05 * (i % 4)); m.scale.setScalar(1 - 0.3 * u); });
  stars.forEach((m, i) => { const cr = crowd[i % 4], on = t >= c[7] + 0.5 && t < c[8] ? popIn(t, c[7] + 0.5 + 0.1 * i, c[8]) : 0; k.glyphAt(m, cr.head, 0.15 * Math.sin(t * 4 + i), 0.42 + 0.06 * Math.sin(t * 7 + i), on * (0.6 + 0.4 * Math.sin(t * 9 + i)), t * 2 + i); });
  // archivo: página que pasa y signos de pregunta
  { const f = ((t - regT + 0.2) % 0.9 + 0.9) % 0.9, on = t >= regT - 0.2 && t < c[9] && f < 0.4; pageFlip.visible = on; if (on) pageFlip.rotation.y = -PI * lin(f, 0, 0.4); }
  lampA.rotation.z = 0.04 * Math.sin(t * 1.3);
  qMarks.forEach((m, i) => {
    const a = t >= histsT && t < c[9] ? popIn(t, histsT + 0.1 * i, c[9]) : 0, f = t >= c[9] && t < teoT - 0.1 ? popIn(t, c[9] + 0.15 * i, teoT - 0.1) : 0, h = t >= aceptT + 1.0 && t >= nadieT && t < c[11] ? popIn(t, nadieT + 0.12 * i, c[11]) : 0;
    const src = a > 0 ? head.his : f > 0 ? head.his : head.tr, dx = [-0.4, 0.0, 0.4][i], dy = [0.42, 0.62, 0.42][i];
    k.glyphAt(m, h > 0 ? head.tr : src, dx, dy, Math.max(a, f, h), 0.12 * Math.sin(t * 6 + i));
  });
  // campo: espigas que se mecen, cornezuelo que "late", X al descartar
  rye.forEach((g, i) => { g.rotation.z = 0.05 * Math.sin(t * 1.7 + i * 0.9); });
  hero.rotation.z = 0.025 * Math.sin(t * 1.5); hero.scale.setScalar(1 + 0.02 * Math.sin(t * 6));
  hero.visible = t >= c[9] - 0.5 && t < c[10] + 0.5; hero.scale.setScalar(hero.visible ? back(lin(t, c[9] + 0.5, teoT + 0.5)) * (1 + 0.02 * Math.sin(t * 6)) : 0.001);
  k.glyphAt(xMark, tmp3.set(CX + 0.75, 2.4, 0.3), 0, 0, t >= descT && t < c[10] ? popIn(t, descT, c[10]) : 0, 0.1 * Math.sin(t * 8));
  // contagio: un "!" que salta de cabeza en cabeza en la plaza
  { const t0 = histeT, i = Math.max(0, Math.floor((t - t0) / 0.3)) % 8, on = t >= t0 && t < hambreT - 0.1, tg = i === 0 ? head.tr : crowd[i - 1].head;
    k.glyphAt(bang, tg, 0, 0.5 + 0.08 * Math.sin(t * 9), on ? 1 : 0, 0.1 * Math.sin(t * 8)); }
  puff(t, prohT + 0.2, 0, -0.9, 1, 0.5); puff2(t, c[7], SX, 0.5, 1);
});
