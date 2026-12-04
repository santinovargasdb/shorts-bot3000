// Episodio (Historia en 60 Segundos): el patólogo Thomas Harvey, que en 1955 hizo la autopsia de Einstein y se
// quedó con su cerebro. Seis decorados lado a lado en x: HOSPITAL (0), AIRE LIBRE con la urna (40), OFICINA del hijo (80),
// LABORATORIO (120), BODEGA de Kansas (160) y RUTA con el auto (200). Tiempos de out/einstein/timing.json
// (python -m anim3d.narrar einstein). Cerebro y frascos caricaturescos, sin sangre. Todas las partículas con tamaño ABSOLUTO.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting, windowPic, hills } from '/lib/decor.js';

const k = await setup('einstein');
const { scene, c, at, END, sfx, tag, BIG } = k;
const HX = 0, OX = 40, SX = 80, LX = 120, KX = 160, RX = 200;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };

// ---------- tiempos (palabras) ----------
const quedaT = at('queda', 0), permT = at('permiso', c[1]), peorT = at('peor', c[1]);
const patT = at('patologo', c[2]), autoT = at('autopsia', c[2]), cuarT = at('cuarenta', c[2]), devT = at('devolverlo', c[2]);
const cremT = at('cremaran', c[3]), espaT = at('esparcieran', c[3]), secrT = at('secreto', c[3]);
const pidT = at('pidio', c[4]), hijoT = at('hijo', c[4]), tardeT = at('tarde', c[4]);
const acepT = at('acepto', c[5]), condT = at('condicion', c[5]), soloT = at('solo', c[5]), cienT = at('ciencia', c[5]);
const raroT = at('raro', c[6]), cortoT = at('corto', c[6]), cientosT = at('cientos', c[6]), guardT = at('guardo', c[6]), frasT = at('frascos', c[6]);
const despT = at('despidio', c[7]), lleT = at('llevo', c[7]), kanT = at('kansas', c[7]), cajaT = at('caja', c[7]), sidraT = at('sidra', c[7]);
const decT = at('decadas', c[8]), perioT = at('periodista', c[8]), hastaT = at('hasta', c[8]), baulT = at('baul', c[8]), autoCarT = at('auto', c[8]);
const peroT = at('pero', c[9]), ningT = at('ningun', c[9]), logT = at('logro', c[9]), explT = at('explicar', c[9]), genT = at('genialidad', c[9]);
const celT = at('celulas', c[10]), zonaT = at('zona', c[10]), compT = at('comparando', c[10]), onceT = at('once', c[10]), otroT = at('otro', c[10]), pliT = at('pliegue', c[10]), fotT = at('fotos', c[10]), todoT = at('todo', c[10]), discT = at('discutido', c[10]);
const secr2T = at('secreto', c[11]), nuncaT = at('nunca', c[11]);
const CUT_K = lleT - 0.3;                  // corte a la bodega de Kansas
const CUT_R = hastaT - 0.15;               // corte a la ruta
const CAR_GO = autoCarT + 0.1;             // el auto arranca

// ---------- piezas propias ----------
const cvTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const PINK = 0xf2a3b4, PINK_D = 0xc9697f;
/** Cerebro caricaturesco: dos mitades rosadas con circunvoluciones. Mira a cámara (+z). Tamaño real ~0.5 m de ancho. */
function makeBrain() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 22, 16), flat(PINK)), 0.016); h.scale.set(1.05, 0.82, 0.95); h.position.set(s * 0.115, 0, 0); g.add(h); }
  const arcs = [[-0.2, 0.08, 0.5], [-0.1, 0.13, 2.5], [0.02, 0.1, 0.9], [0.14, 0.12, 2.2], [0.22, 0.04, 1.2], [-0.16, -0.04, 2.0], [-0.04, -0.03, 0.4], [0.1, -0.05, 2.6], [0.2, -0.09, 0.7], [-0.22, -0.11, 1.4]];
  for (const [x, y, r] of arcs) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.009, 6, 12, PI), basic(PINK_D));
    const zz = 0.19 * Math.sqrt(Math.max(0.05, 1 - (x / 0.3) ** 2 - (y / 0.2) ** 2)) + 0.012;
    a.position.set(x, y, zz); a.rotation.z = r; g.add(a);
  }
  const line = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.3), basic(PINK_D)); line.position.set(0, 0.0, 0.19); g.add(line);
  const stem = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.1, 10), flat(0xe8c9a8)), 0.01); stem.position.set(0.0, -0.17, -0.02); g.add(stem);
  scene.add(g); return g;
}
/** Frasco de vidrio (celeste) con tapa dorada y etiqueta; `content` es el pedacito rosa que se ve adentro. */
const jars = [];
function makeJar(s = 1, label = true) {
  const g = new THREE.Group(); g.userData.s0 = s;
  g.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.27, 18), flat(0xbfe3f2)), 0.014));
  const lid = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.045, 18), flat(0xd9a441)), 0.012); lid.position.y = 0.155; g.add(lid);
  const cont = new THREE.Group(); cont.position.set(0, 0.0, 0.1); g.add(cont);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.065, 14), basic(PINK)); blob.scale.y = 0.8; cont.add(blob);
  for (const [x, y] of [[-0.03, 0.02], [0.02, 0.03], [0.0, -0.02]]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 5, 9, PI), basic(PINK_D)); w.position.set(x, y, 0.004); cont.add(w); }
  if (label) { const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.045), basic(0xffffff)); lb.position.set(0, -0.09, 0.101); g.add(lb); const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.008), INK); ln.position.set(0, -0.09, 0.102); g.add(ln); }
  g.userData.cont = cont; scene.add(g); g.scale.setScalar(s); jars.push(g); return g;
}
/** Dibujo del retrato de Einstein (pelo blanco revuelto, bigote) para cuadros. */
const drawEinstein = (g, W, H) => {
  g.fillStyle = '#e9d9b0'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#6a7a8a'; g.beginPath(); g.ellipse(W / 2, H * 1.0, W * 0.42, H * 0.22, 0, 0, 7); g.fill();
  g.fillStyle = '#f4f4f4'; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g.beginPath(); g.arc(W / 2 + Math.cos(a) * W * 0.28, H * 0.38 + Math.sin(a) * H * 0.2, W * 0.12, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g.beginPath(); g.arc(W / 2 + Math.cos(a) * W * 0.28, H * 0.38 + Math.sin(a) * H * 0.2, W * 0.12, a + 0.6, a + 2.2); g.stroke(); }
  g.fillStyle = '#f2c9a4'; g.beginPath(); g.ellipse(W / 2, H * 0.44, W * 0.22, H * 0.22, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#1e1428'; for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * W * 0.09, H * 0.4, 6, 0, 7); g.fill(); }
  g.fillStyle = '#e8e8e8'; g.beginPath(); g.ellipse(W / 2, H * 0.52, W * 0.15, H * 0.05, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.arc(W / 2, H * 0.57, 12, 0.1, PI - 0.1); g.stroke();
  g.strokeStyle = '#d9a441'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.strokeRect(2, 2, W - 4, H - 4); g.strokeRect(16, 16, W - 32, H - 32);
};
const dotsMat = (col, o) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o });
const disc = (parent, r, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), mat.isMaterial ? mat : basic(mat)); m.position.set(x, y, z); parent.add(m); return m; };

// =====================================================================================
// HOSPITAL (x = 0): sala de autopsia, mesa de acero, lámpara, retrato de Einstein
// =====================================================================================
surface(scene, tex.tiles({ base: '#d7efe8', line: '#a9cfc4', n: 5 }, 14, 5), 34, 12, HX, 6, -2.2);
k.plane(scene, 0x8fc0b3, 34, 1.15, HX, 0.575, -2.19); k.plane(scene, INK, 34, 0.06, HX, 1.15, -2.18);
surface(scene, tex.tiles({ base: '#e8e4da', line: '#bdb6a4', n: 4 }, 16, 10), 34, 26, HX, 0.001, 3, true);
windowPic(scene, 1.0, 1.4, HX + 2.5, 2.5, -2.16, { curtain: '#6fa8c4' });
const portrait = picture(scene, 0.85, 1.05, HX - 0.55, 2.05, -2.15, drawEinstein, 300);
block(scene, 0xe3edf2, HX + 1.9, HX + 3.2, 0, 1.5, -1.3, -2.1, 0.02); block(scene, 0xcfdbe3, HX + 1.9, HX + 3.2, 1.5, 1.58, -1.2, -2.12, 0.015);
for (const [x, y, w] of [[2.15, 1.05, 0.55], [2.9, 1.05, 0.55], [2.15, 0.45, 0.55], [2.9, 0.45, 0.55]]) { k.plane(scene, 0xaebdc7, w, 0.45, HX + x, y, -1.29); k.plane(scene, INK, 0.1, 0.02, HX + x, y, -1.28); }
{ const tr = new THREE.Group(); tr.position.set(HX + 2.6, 0, 0.7); scene.add(tr);      // carrito con instrumentos
  block(tr, 0xb9c2cc, -0.4, 0.4, 0.55, 0.62, -0.25, 0.25, 0.015); block(tr, 0x8e98a4, -0.38, -0.33, 0, 0.55, -0.22, -0.18, 0.01); block(tr, 0x8e98a4, 0.33, 0.38, 0, 0.55, -0.22, -0.18, 0.01);
  for (const [x, col] of [[-0.25, 0xd63c3c], [-0.05, 0x3b82c4], [0.18, 0xffd23a]]) block(tr, col, x - 0.05, x + 0.05, 0.62, 0.72, -0.05, 0.05, 0.01); }
block(scene, 0xb9c2cc, HX - 1.3, HX + 0.7, 0.8, 0.88, 0.0, 0.85, 0.02);                      // mesa de acero
for (const x of [-1.2, 0.6]) block(scene, 0x8e98a4, HX + x - 0.04, HX + x + 0.04, 0, 0.8, 0.1, 0.18, 0.012);
block(scene, 0xf4f6f8, HX - 1.25, HX + 0.4, 0.88, 1.0, 0.05, 0.8, 0.02);                    // sábana
k.stroke(scene, [[HX - 0.2, 1.0], [HX - 0.1, 1.0]], 0.01, false, 0.81);
{ const eh = new THREE.Group(); eh.position.set(HX - 0.92, 1.1, 0.4); scene.add(eh);        // cabeza de Einstein en la mesa (dibujo amable)
  const hair = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), flat(0xf4f4f4)), 0.014); hair.position.set(0, 0.03, -0.03); eh.add(hair);
  for (const [x, y] of [[-0.17, 0.05], [0.17, 0.05], [-0.1, 0.17], [0.1, 0.17], [0, 0.2]]) { const tf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), flat(0xf4f4f4)), 0.01); tf.position.set(x, y, -0.03); eh.add(tf); }
  const face = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 12), flat(0xf2c9a4)), 0.012); face.position.set(0, -0.02, 0.07); eh.add(face);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.012), INK); e.position.set(s * 0.055, 0.02, 0.215); eh.add(e); }
  const mus = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0xdcdcdc)), 0.008); mus.scale.set(1.5, 0.5, 0.6); mus.position.set(0, -0.06, 0.205); eh.add(mus); }
const lampH = new THREE.Group(); lampH.position.set(HX - 0.2, 3.5, 0.3); scene.add(lampH);
{ const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6), INK); rod.position.y = 0.65; lampH.add(rod);
  const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.55, 0.28, 24, 1, true), flat(0xdfe6ea, { side: THREE.DoubleSide })), 0.02); lampH.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), basic(0xfff3c4)); bulb.position.y = -0.12; lampH.add(bulb);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.9, 28), dotsMat(0xfff3c4, 0.22)); gl.rotation.x = -PI / 2; gl.scale.y = 0.55; gl.position.set(0.0, -2.6, 0.2); lampH.add(gl); }
k.walker({ toon: { shirt: 0x7fc8c0, hair: 0x6b4a2a, detail: ['collar', 'buttons'] }, cx: HX, z: -1.6, speed: 0.5, off: 0, dir: 1 });

// =====================================================================================
// AIRE LIBRE (x = 40): retrato con moño negro, la urna y las cenizas
// =====================================================================================
surface(scene, tex.grass({}, 11, 7), 34, 22, OX, 0.003, 4, true);
hills(scene, OX, -14, [[-5, 4.5, 0x9ad17a], [2, 5.5, 0x86c56c], [7, 3.6, 0x9ad17a]]);
k.cloud(OX - 2.6, 6.2, -12, 1.1); k.cloud(OX + 2.8, 7.4, -12, 0.9); k.cloud(OX + 0.2, 8.8, -12, 0.7); k.birds([[OX, 5.4, 2], [OX, 6.1, 8]], -9);
for (const [x, z, h] of [[-3.2, -3.4, 2.8], [-4.4, -2.4, 2.3], [3.0, -3.0, 2.9], [4.4, -2.1, 2.2], [1.6, -4.6, 2.5], [-1.6, -5, 2.6]]) k.tree(OX + x, z, { pine: true, h, leaf: (x * 7) % 2 ? 0x3f8f5a : 0x4a9a62 });
k.tree(OX + 4.9, -1.6, { h: 2.6, leaf: 0x6dbb58 });
{ const e = new THREE.Group(); e.position.set(OX - 0.6, 0, 0.0); scene.add(e);         // caballete con el retrato
  for (const [x, a] of [[-0.42, 0.14], [0.42, -0.14]]) { const l = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.9, 0.06), flat(0x7a4b2a)), 0.012); l.position.set(x, 0.95, -0.12); l.rotation.z = a; e.add(l); }
  const l3 = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.7, 0.06), flat(0x7a4b2a)), 0.012); l3.position.set(0, 0.9, -0.32); l3.rotation.x = -0.18; e.add(l3);
  block(e, 0x7a4b2a, -0.5, 0.5, 0.82, 0.88, 0.02, 0.1, 0.012);
  const pic = picture(e, 0.85, 1.05, 0, 1.42, 0.03, drawEinstein, 300); pic.position.z = 0.03;
  const rb = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), INK); rb.rotation.z = 0.78; rb.position.set(-0.43, 1.88, 0.05); e.add(rb); }
const urn = new THREE.Group(); urn.position.set(OX + 1.2, 0, 0.25); scene.add(urn);
block(urn, 0x8a8f99, -0.25, 0.25, 0, 0.7, 0.25, -0.25, 0.016);
{ const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.34, 18), flat(0xb9863a)), 0.014); body.position.y = 0.87; urn.add(body);
  const neck = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.1, 16), flat(0xb9863a)), 0.012); neck.position.y = 1.09; urn.add(neck); }
const urnLid = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), flat(0xd9a441)), 0.012); urnLid.position.set(OX + 1.2, 1.2, 0.25); scene.add(urnLid);
const ashes = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), dotsMat(i % 2 ? 0x8e98a4 : 0xb9bec8, 0.95)); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// OFICINA del hijo (x = 80): escritorio, ventana, reloj de pared
// =====================================================================================
surface(scene, tex.stripes({ a: '#efe0bf', b: '#e3cd9e', dot: '#cfae6c' }, 20, 5.5), 34, 12, SX, 6, -2.2);
surface(scene, tex.planks({ base: '#7a3f2a', line: '#4f2618' }, 30, 1), 34, 1.0, SX, 0.5, -2.19); k.plane(scene, INK, 34, 0.07, SX, 1.02, -2.18);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527', seed: 9 }, 9, 7), 34, 26, SX, 0.001, 3, true);
windowPic(scene, 1.0, 1.5, SX - 2.2, 2.45, -2.16, { curtain: '#2f4a8a' }); windowPic(scene, 0.9, 1.3, SX + 3.0, 2.45, -2.16, { curtain: '#2f4a8a' });
painting(scene, 0.8, 0.6, SX - 0.9, 3.05, -2.16, 2);
const clock = new THREE.Group(); clock.position.set(SX + 1.0, 3.0, -2.1); scene.add(clock);
{ const f = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 28), flat(0xffffff)), 0.02); f.rotation.x = PI / 2; clock.add(f);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, m = new THREE.Mesh(new THREE.PlaneGeometry(0.03, i % 3 ? 0.05 : 0.09), INK); m.position.set(Math.sin(a) * 0.32, Math.cos(a) * 0.32, 0.035); m.rotation.z = -a; clock.add(m); } }
const hourH = new THREE.Group(), minH = new THREE.Group(); clock.add(hourH, minH);
{ const h = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.22), INK); h.position.y = 0.11; hourH.add(h); hourH.position.z = 0.04; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.32), INK); m.position.y = 0.16; minH.add(m); minH.position.z = 0.045; }
block(scene, 0x6b3a22, SX + 0.1, SX + 2.5, 0, 0.78, -0.2, -1.0, 0.018); block(scene, 0x8a4f2e, SX + 0.0, SX + 2.6, 0.78, 0.86, -0.12, -1.08, 0.016);
block(scene, 0xf3ecd8, SX + 0.5, SX + 0.95, 0.86, 0.88, -0.35, -0.7, 0.006);
{ const l = new THREE.Group(); l.position.set(SX + 2.1, 0.86, -0.7); scene.add(l);
  block(l, 0x23262d, -0.1, 0.1, 0, 0.04, 0.1, -0.1, 0.01); block(l, 0x23262d, -0.015, 0.015, 0.04, 0.4, 0.015, -0.015, 0.006);
  const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.2, 14, 1, true), flat(0x3f8f6b, { side: THREE.DoubleSide })), 0.012); sh.position.y = 0.42; l.add(sh); }
{ const pot = new THREE.Group(); pot.position.set(SX + 3.3, 0, -0.9); scene.add(pot); block(pot, 0xb5654a, -0.2, 0.2, 0, 0.4, 0.2, -0.2, 0.016);
  for (const [dx, dy, r] of [[0, 0.8, 0.32], [-0.22, 0.58, 0.24], [0.22, 0.6, 0.24]]) { const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(0x4f9a5a)), 0.02); lf.position.set(dx, dy, 0); pot.add(lf); } }
const contract = k.sign('SOLO CIENCIA', 0.62, 0.4, { bg: '#fff7de' }); scene.add(contract);
const seal = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), basic(0xd63c3c)); seal.position.set(0.2, -0.13, 0.01); contract.add(seal);

// =====================================================================================
// LABORATORIO (x = 120): mesa larga, cuchillo, frascos, pizarrón, estante de comparación
// =====================================================================================
surface(scene, tex.tiles({ base: '#d4e4ec', line: '#9fbccb', n: 5 }, 14, 5), 34, 12, LX, 6, -2.2);
k.plane(scene, 0x7fa8bf, 34, 1.15, LX, 0.575, -2.19); k.plane(scene, INK, 34, 0.06, LX, 1.15, -2.18);
surface(scene, tex.tiles({ base: '#e6e2d8', line: '#bdb6a4', n: 4, seed: 8 }, 16, 10), 34, 26, LX, 0.001, 3, true);
picture(scene, 1.5, 0.75, LX + 2.8, 3.0, -2.15, (g, W, H) => { g.fillStyle = '#2f5a44'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
  g.font = '800 72px Montserrat'; g.fillStyle = '#f4f4f4'; g.textAlign = 'center'; g.fillText('GENIO = ?', W / 2, H * 0.62); g.strokeStyle = '#f4f4f4'; g.lineWidth = 4; g.beginPath(); g.moveTo(40, H * 0.82); g.lineTo(W - 40, H * 0.82); g.stroke(); }, 512);
windowPic(scene, 0.8, 1.1, LX - 3.0, 2.3, -2.16, { curtain: '#6fa8c4' });
block(scene, 0xb9c2cc, LX - 2.0, LX + 2.7, 0.8, 0.88, 0.1, 0.9, 0.02);                      // mesa larga
for (const x of [-1.9, 2.6]) block(scene, 0x8e98a4, LX + x - 0.05, LX + x + 0.05, 0, 0.8, 0.2, 0.3, 0.012);
block(scene, 0xf0c27a, LX - 0.62, LX + 0.28, 0.88, 0.9, 0.3, 0.85, 0.01);                   // tabla de cortar
const knife = new THREE.Group(); scene.add(knife);
block(knife, 0xcfd6de, -0.01, 0.01, -0.2, 0.06, 0.04, -0.04, 0.006); block(knife, 0x7a4b2a, -0.02, 0.02, 0.06, 0.22, 0.03, -0.03, 0.008);
const brain = makeBrain(); brain.position.set(LX - 0.2, 1.07, 0.6);
const brainL = makeBrain(); brainL.visible = false;
const brainH = makeBrain(); brainH.visible = false;                                         // el que lleva Harvey en el hospital
const microscope = new THREE.Group(); microscope.position.set(LX - 1.15, 0.88, 0.55); scene.add(microscope);
{ block(microscope, 0x23262d, -0.16, 0.16, 0, 0.04, 0.12, -0.12, 0.008); const arm = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), flat(0x3a3f4d)), 0.008); arm.position.set(-0.06, 0.24, 0); arm.rotation.z = -0.1; microscope.add(arm);
  const tube = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.28, 10), flat(0xb9c2cc)), 0.008); tube.position.set(0.02, 0.36, 0); tube.rotation.z = 0.25; microscope.add(tube); }
const pieces = Array.from({ length: 10 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), flat(i % 2 ? PINK : 0xe888a0)), 0.01); m.scale.set(1.2, 0.8, 1); m.visible = false; scene.add(m); return m; });
const benchJars = [0, 1, 2, 3].map(i => { const j = makeJar(1.0); j.position.set(LX + 1.0 + i * 0.36, 1.015, 0.55); j.userData.cont.visible = false; return j; });
const bigJar = makeJar(2.0); bigJar.position.set(LX - 0.2, 1.15, 0.5);
block(scene, 0xcfd6de, LX - 2.0, LX + 2.5, 2.0, 2.07, -1.8, -2.1, 0.012);                    // estante de comparación
const cmp = [makeJar(1.5), ...Array.from({ length: 11 }, () => makeJar(0.7))];
cmp.forEach((j, i) => { j.userData.s0 = i ? 0.7 : 1.5; j.position.set(i ? LX - 0.7 + (i - 1) * 0.2 : LX - 1.15, i ? 2.14 : 2.26, -1.95); });
const photos = [0, 1].map(i => picture(scene, 0.55, 0.45, LX + 0.9 - i * 0.7 - 0.5, 2.85, -2.12, (g, W, H) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8cdd3'; g.fillRect(14, 14, W - 28, H - 28); g.fillStyle = '#f2a3b4'; g.strokeStyle = '#1e1428'; g.lineWidth = 4; for (const cx of [W * 0.36, W * 0.64]) { g.beginPath(); g.ellipse(cx, H * 0.5, W * 0.2, H * 0.28, 0, 0, 7); g.fill(); g.stroke(); } g.strokeStyle = '#c9697f'; g.lineWidth = 5; for (const [x, y] of [[0.25, 0.4], [0.4, 0.62], [0.58, 0.38], [0.72, 0.6]]) { g.beginPath(); g.arc(W * x, H * y, 12, 0.3, 2.9); g.stroke(); } g.strokeStyle = '#d63c3c'; g.lineWidth = 8; g.beginPath(); g.arc(W * 0.5, H * 0.5, 24, 0, 7); g.stroke(); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(2, 2, W - 4, H - 4); }, 220));
const zoneG = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), dotsMat(0xffd23a, 0.85)); zoneG.visible = false; scene.add(zoneG);
const lampL = new THREE.Group(); scene.add(lampL);

// =====================================================================================
// BODEGA de Kansas (x = 160): ladrillos, banco con la heladera de cerveza, la caja de sidra abajo
// =====================================================================================
surface(scene, tex.bricks({ base: '#b57a55', mortar: '#7a4a33', rows: 9, cols: 4 }, 10, 3.4), 34, 12, KX, 6, -2.2);
surface(scene, tex.planks({ base: '#8a5a33', line: '#5f3b1f', seed: 4 }, 9, 7), 34, 26, KX, 0.001, 3, true);
{ const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.2), new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.14, depthWrite: false })); ray.position.set(KX - 1.4, 1.6, -1.2); ray.rotation.z = 0.5; scene.add(ray); }
picture(scene, 0.8, 0.6, KX - 1.6, 3.0, -2.16, (g, W, H) => { g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428'; g.fillRect(W / 2 - 4, 0, 8, H); g.lineWidth = 16; g.strokeStyle = '#1e1428'; g.strokeRect(0, 0, W, H); });
for (const [x, y, w, col] of [[-2.2, 1.0, 0.5, 0xc9a06a], [-1.6, 1.0, 0.45, 0xb08a60], [-2.2, 1.45, 0.4, 0xd9b27a], [-1.55, 1.5, 0.5, 0xc9a06a]]) block(scene, col, KX + x - w / 2, KX + x + w / 2, y - 0.2, y + 0.2, -1.2, -1.7, 0.014);
block(scene, 0x7a4b2a, KX - 2.7, KX - 1.0, 0.78, 0.84, -1.0, -2.0, 0.014);
// banco con la heladera encima y espacio libre abajo
block(scene, 0x7a4b2a, KX + 0.3, KX + 2.6, 0.78, 0.86, -0.3, 0.45, 0.016);
for (const x of [0.38, 2.5]) block(scene, 0x5f3b1f, KX + x - 0.04, KX + x + 0.04, 0, 0.78, -0.22, 0.37, 0.012);
block(scene, 0x3b82c4, KX + 0.8, KX + 1.9, 0.86, 1.28, -0.15, 0.4, 0.018); block(scene, 0xf4f6f8, KX + 0.75, KX + 1.95, 1.28, 1.36, -0.2, 0.45, 0.016);
{ const bl = k.sign('BIRRA', 0.6, 0.22, { bg: '#ffd23a', fg: '#7a2f3e' }); bl.position.set(KX + 1.35, 1.07, 0.405); scene.add(bl); }
const crate = new THREE.Group(); scene.add(crate);
block(crate, 0xc9a06a, -0.3, 0.3, -0.2, 0.2, 0.2, -0.2, 0.016);
{ const sl = k.sign('SIDRA', 0.4, 0.17, { bg: '#fff7de', fg: '#7a2f3e' }); sl.position.set(0, 0.02, 0.206); crate.add(sl); }
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.02), INK); fl.position.set(-0.14, 0.2, 0.206); crate.add(fl); }
const bulb = new THREE.Group(); bulb.position.set(KX + 0.4, 3.6, -0.6); scene.add(bulb);
{ const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 6), INK); cord.position.y = 0.7; bulb.add(cord); const bu = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), basic(0xfff3c4)); bu.position.y = -0.05; bulb.add(bu);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), dotsMat(0xfff3c4, 0.2)); gl.position.set(0, -0.05, -0.05); bulb.add(gl); }
const mouse = new THREE.Group(); scene.add(mouse);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), flat(0x8c8f99)), 0.012); b.scale.set(1.6, 0.9, 0.9); b.position.y = 0.07; mouse.add(b);
  const ear = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), flat(0xd9a0a8)), 0.008); ear.position.set(0.07, 0.14, 0.03); mouse.add(ear);
  const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.016), INK); tail.position.set(-0.2, 0.06, 0); mouse.add(tail); }

// =====================================================================================
// RUTA (x = 200): camino, auto de otra época con el baúl, campo
// =====================================================================================
surface(scene, tex.grass({}, 11, 7), 34, 22, RX, 0.003, 4, true);
k.plane(scene, 0x5a6270, 34, 2.2, RX, 0.006, 1.6, true); for (let i = -7; i < 7; i++) k.plane(scene, 0xf3e7b0, 0.8, 0.08, RX + i * 1.5, 0.008, 1.9, true);
hills(scene, RX, -14, [[-5, 4.5, 0x9ad17a], [2, 5.5, 0x86c56c], [7, 3.6, 0x9ad17a]]);
k.cloud(RX - 2.6, 6.2, -12, 1.1); k.cloud(RX + 2.8, 7.4, -12, 0.9); k.cloud(RX + 0.2, 8.8, -12, 0.7); k.birds([[RX, 5.4, 2], [RX, 6.1, 8]], -9);
for (const [x, z, h] of [[-3.8, -2.6, 2.8], [-5.0, -1.6, 2.3], [3.6, -2.8, 2.9], [5.0, -1.9, 2.2], [1.2, -4.6, 2.5]]) k.tree(RX + x, z, { pine: true, h, leaf: (x * 7) % 2 ? 0x3f8f5a : 0x4a9a62 });
const car = new THREE.Group(); car.position.set(RX + 0.2, 0, 0.5); scene.add(car);
block(car, 0xd9542f, -1.7, 1.7, 0.28, 0.75, -0.32, 0.32, 0.02); block(car, 0xd9542f, -0.75, 0.95, 0.75, 1.3, -0.3, 0.3, 0.02); block(car, 0x23262d, -1.72, -1.4, 0.28, 0.45, -0.34, 0.34, 0.016);
for (const x of [-0.45, 0.35]) { k.plane(car, INK, 0.62, 0.46, x, 1.03, 0.321); k.plane(car, 0xcfeaf7, 0.54, 0.38, x, 1.03, 0.323); }
k.plane(car, 0xffd23a, 0.12, 0.12, -1.66, 0.55, 0.325); k.plane(car, 0xb9bec8, 3.0, 0.05, 0.0, 0.5, 0.325);
const carWheels = [k.wheel(car, -1.0, 0.28, 0.34, 0.28), k.wheel(car, 1.1, 0.28, 0.34, 0.28)];
const lidPivot = new THREE.Group(); lidPivot.position.set(0.95, 0.76, 0); car.add(lidPivot);
block(lidPivot, 0xd9542f, 0, 0.75, 0, 0.06, -0.3, 0.3, 0.016);
const carHeads = [-0.45, 0.35].map(x => { const g2 = new THREE.Group(); g2.position.set(x, 1.0, 0.33); car.add(g2); disc(g2, 0.13, 0xf2c9a4, 0, 0, 0); for (const e of [-0.04, 0.04]) disc(g2, 0.016, INK, e, 0.015, 0.003); g2.visible = false; return g2; });
const dustCar = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), dotsMat(0xffffff, 0.8)); m.visible = false; scene.add(m); return m; });

// ---------- signos y partículas ----------
const qMark = k.glyph('?', '#ffd23a', 0.5), qMarkA = k.glyph('?', '#ffd23a', 0.55), qMark2 = k.glyph('?', '#ffd23a', 0.55), bang = k.glyph('!', '#ffd23a', 0.55);
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.3));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const speed = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.025), dotsMat(0xffffff, 0.8)); m.visible = false; scene.add(m); return m; });
const puff = k.puffs(5), puff2 = k.puffs(5);

// ---------- personajes ----------
const harvey = makeToon({ shirt: 0xf4f4f0, hair: 0x9aa0a8, detail: ['collar', 'buttons'], trim: 0x3f6ea8 }); scene.add(harvey.root);
const son = makeToon({ shirt: 0x7a5a3a, hair: 0x2b2118, mustache: true, detail: ['collar', 'tie', 'buttons'] }); scene.add(son.root);
const journ = makeToon({ shirt: 0x3f8f5a, hair: 0x6b4a2a, hat: { type: 'fedora', color: 0x3a3f4d, band: 0x8f2433 }, detail: ['collar', 'tie'] }); scene.add(journ.root);
const sciA = makeToon({ shirt: 0xf4f4f0, hair: 0x2b2118, detail: ['collar', 'buttons'], trim: 0x3b82c4 }); scene.add(sciA.root);
const sciB = makeToon({ shirt: 0xf4f4f0, hair: 0xc98a3a, mustache: true, detail: ['collar', 'buttons'], trim: 0xd63c3c }); scene.add(sciB.root);
const head = { h: V(0, 0, 0), s: V(0, 0, 0), j: V(0, 0, 0), a: V(0, 0, 0), b: V(0, 0, 0) };
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const TV = V(0, 0, 0), above = v => () => TV.copy(v).setY(v.y + 0.4), toCam = v => V(v.x, v.y, 2.6);
const pulse = (t, t0, d = 0.35) => { const u = lin(t, t0, t0 + d); return Math.sin(PI * u); };
const chops = [cortoT + 0.05, cortoT + 0.65, cortoT + 1.25];
const down = (t, ct) => win(t, ct - 0.14, ct + 0.1, 0.07);
const CRATE_FLOOR = V(KX + 1.45, 0.22, 0.05);
let carried = 0;                                                       // la caja va en brazos de Harvey

// ---------- Harvey ----------
function poseHarvey(t) {
  let p; carried = 0; knife.visible = false; brainH.visible = false; jarH.visible = false;
  if (t < c[3]) {                                                      // hospital
    const HXH = lerp(0.35, 0.9, prog(t, peorT - 0.2, c[2]));
    if (t < c[2]) {
      const jarOn = prog(t, 1.5, 2.15), sneak = win(t, peorT - 0.1, c[2], 0.2);
      p = { x: HXH, z: -0.3, face: -0.2, squash: breathe(t), y: hop(t, quedaT - 0.5, 0.12),
        look: t < quedaT ? V(0.3, 1.8, 2.6) : V(0, 1.5, 9), ...moodAt(t, [[0, 'sly'], [quedaT - 0.5, 'sly'], [permT, 'worried'], [peorT, 'surprised']]) };
      p.handR = V(HXH + 0.2, lerp(1.98, 1.1, jarOn) + 0.06 * Math.sin(t * 7) * (1 - jarOn), 0.3); p.wR = 1;
      p.handL = V(HXH - 0.4, 0.78, 0.45); p.wL = 1;
      p.lean = -0.1 * sneak;
    } else {
      p = { x: HXH, z: -0.3, face: -0.35, squash: breathe(t), y: hop(t, cuarT, 0.12) + hop(t, patT, 0.08), look: t < autoT ? V(0, 1.5, 9) : V(HX - 0.8, 1.2, 1.4),
        ...moodAt(t, [[c[2], 'neutral'], [autoT, 'sly'], [cuarT, 'worried'], [devT, 'sly']]) };
      p.handL = V(HXH - 0.4, 0.78, 0.45); p.wL = 1; const point = win(t, autoT - 0.2, cuarT - 0.1, 0.2);
      p.handR = point > 0.05 ? V(HXH - 0.75, 1.15, 0.45) : V(HXH + 0.3, 1.0, 0.3); p.wR = point > 0.05 ? point : 0.7;
    }
    P(harvey, p, t, 0); harvey.hand(0, tmp); jarH.position.copy(tmp).add(tmp2.set(-0.02, 0.2, 0.12)); jarH.visible = t >= 1.5;
    jarH.userData.cont.visible = t >= 2.0;
    const lift = prog(t, 1.5, 2.15);
    if (t < 2.15) { harvey.hand(1, tmp); brainH.visible = true; brainH.position.copy(tmp).add(tmp2.set(0, 0.2 + 0.0, 0)); brainH.position.lerp(jarH.position, lift); brainH.scale.setScalar(1 - 0.5 * lift); brainH.rotation.set(0.05, 0.4 * Math.sin(t * 3), 0.2 * Math.sin(t * 4)); } else brainH.visible = false;
    sweat.forEach((m, i) => { const on = t > permT && t < c[2], u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(head.h.x + s * (0.3 + 0.25 * u), head.h.y + 0.22 + 0.3 * u - 0.6 * u * u, 0.25); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  } else if (t < c[4]) {                                               // aire libre: se asoma con el frasco
    const t0 = espaT - 0.3, t1 = t0 + 0.8, shh = win(t, secrT - 0.2, c[4], 0.2);
    if (t < t0) { harvey.root.visible = false; jarH.visible = false; return; }
    p = t < t1 + 0.1 ? { ...go(t, t0, t1, OX + 6.2, OX + 3.0, 0.5), z: -0.3, mood: 'sly' }
      : { x: OX + 3.0, z: -0.3, face: -0.3, squash: breathe(t), look: V(OX + 1.0, 1.4, 2.6), y: hop(t, secrT, 0.1), ...moodAt(t, [[0, 'sly'], [secrT, 'surprised']]) };
    if (t >= t1 + 0.1) { p.handR = V(OX + 3.0 + 0.3, 1.02, 0.0); p.wR = 1; p.handL = V(OX + 3.0 - 0.12, 1.34, 0.05); p.wL = shh; }
    P(harvey, p, t, 0); harvey.hand(1, tmp); jarH.position.copy(tmp).add(tmp2.set(0.05, 0.22, 0.08)); jarH.visible = true; jarH.userData.cont.visible = true;
  } else if (t < c[6]) {                                               // oficina: entra y habla con el hijo
    const x = SX - 0.75, t1 = c[4] + 0.9, ten = win(t, c[4] + 0.9, cienT, 0.2);
    p = t < t1 + 0.1 ? { ...go(t, c[4], t1, SX - 2.5, x, 0.5), z: 0.3, mood: 'worried' }
      : { x, z: 0.3, face: 0.4, squash: settle(t, t1) * breathe(t), look: t < acepT ? toCam(head.s) : V(x, 1.4, 4), y: hop(t, tardeT, 0.14) + hop(t, cienT, 0.1),
          ...moodAt(t, [[0, 'worried'], [tardeT, 'surprised'], [acepT, 'neutral'], [cienT - 0.3, 'happy']]) };
    if (t >= t1 + 0.1) {
      const shake = win(t, acepT + 0.35, cienT + 0.4, 0.2);
      p.handR = shake > 0.05 ? V(SX + 0.03 + 0.05 * Math.sin(t * 12), 1.0, 0.3) : V(x + 0.3, 1.0, 0.45); p.wR = 1;
      p.handL = V(x - 0.4, 0.78, 0.42); p.wL = t < acepT ? 0.8 : win(t, condT - 0.2, soloT + 0.5, 0.2);
    }
    P(harvey, p, t, 0); harvey.hand(1, tmp); harvey.hand(0, tmp); jarH.position.copy(tmp).add(tmp2.set(0.0, 0.2, 0.1)); jarH.visible = t < acepT + 0.2; jarH.userData.cont.visible = true;
    if (t < t1 + 0.1) { jarH.visible = true; harvey.hand(0, tmp); jarH.position.copy(tmp).add(tmp2.set(0, 0.2, 0.1)); }
    sweat.forEach((m, i) => { const on = t > c[4] + 0.9 && t < acepT, u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(head.h.x + s * (0.3 + 0.25 * u), head.h.y + 0.22 + 0.3 * u - 0.6 * u * u, 0.3); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  } else if (t < CUT_K) {                                              // laboratorio: corta el cerebro y después se va con la caja
    const x = LX - 0.65, ch = chops.map(ct => down(t, ct)), cd = Math.max(...ch);
    if (t < despT - 0.15) {
      p = { x, z: -0.05, face: 0.05, squash: breathe(t) * (1 - 0.06 * cd), lean: 0.12 * cd, look: t < cortoT ? V(x, 1.4, 4) : V(LX - 0.2, 1.1, 1.6), y: hop(t, raroT, 0.1),
        ...moodAt(t, [[0, 'sly'], [cortoT - 0.1, 'effort'], [guardT, 'happy'], [frasT + 0.2, 'sly']]) };
      p.handR = V(x + 0.45, lerp(1.3, 1.0, cd), 0.5); p.wR = 1; p.handL = V(x - 0.25, 1.0, 0.45); p.wL = t > raroT + 0.6 ? 1 : 0.7;
      knife.visible = t >= raroT + 0.3 && t < guardT + 0.2;
    } else {
      const t0 = despT - 0.15, t1 = lleT - 0.35;
      p = { ...go(t, t0, t1, x, LX + 3.8, 0.5), z: -0.3, mood: 'worried' }; p.handL = V(p.x - 0.3, 0.95, 0.45); p.handR = V(p.x + 0.3, 0.95, 0.45); p.wL = p.wR = 1; carried = 1;
    }
    P(harvey, p, t, 0);
    if (knife.visible) { harvey.hand(1, tmp); knife.position.copy(tmp).add(tmp2.set(0, 0.12, 0)); knife.rotation.z = 0.55 + 0.4 * Math.sin(t * 3) * 0; knife.rotation.x = 0.0; }
  } else if (t < CUT_R) {                                              // Kansas: guarda la caja bajo el banco y la vuelve a llevar
    const tIn = CUT_K, tArr = tIn + 0.95, putT = cajaT - 0.3, putEnd = sidraT + 0.1, takeT = c[8] + 0.15, tLeave = takeT + 0.5;
    const put = prog(t, putT, putT + 0.5);
    if (t < tArr + 0.1) { p = { ...go(t, tIn, tArr, KX - 1.8, KX + 0.2, 0.5), z: 0.1, mood: 'neutral' }; p.handL = V(p.x - 0.3, 0.95, 0.45); p.handR = V(p.x + 0.3, 0.95, 0.45); p.wL = p.wR = 1; carried = 1; }
    else if (t < takeT) {
      const crouch = win(t, putT, putEnd, 0.2), x = KX + 0.2 + 0.5 * prog(t, putT, putT + 0.5) * 0;
      p = { x: KX + 0.2 + 0.35 * put, z: 0.2, face: 0.35, squash: breathe(t) * (1 - 0.1 * crouch), crouch: 0.5 * crouch, look: t < putT ? toCam(V(KX, 1.4, 0)) : V(KX + 1.4, 0.5, 1.6), y: hop(t, sidraT + 0.15, 0.14),
        ...moodAt(t, [[0, 'neutral'], [kanT, 'sly'], [putT, 'effort'], [sidraT, 'happy']]) };
      const hold = 1 - put;
      p.handL = V(p.x - 0.3 + 0.55 * put * 0, hold > 0.02 ? 0.95 : 0.35, 0.45); p.handR = V(p.x + 0.3 + 0.6 * put, lerp(0.95, 0.35, put), 0.45); p.wL = p.wR = 1; carried = hold > 0.02 ? 1 : 0;
      if (t >= putT + 0.5 && t < sidraT + 0.2) { p.handL = V(p.x - 0.1, 0.75, 0.5); p.handR = V(p.x + 0.5, 0.45, 0.5); }
      if (t >= sidraT + 0.2) { p.handL = talk(t, p.x, 0.2, -1); p.wL = 0.8; p.handR = V(p.x + 0.3, 1.0, 0.4); p.wR = 0.8; }
    } else {
      const f = 1 - prog(t, takeT - 0.05, takeT + 0.4), x0 = KX + 0.55;
      p = { ...go(t, tLeave, CUT_R, x0, KX - 2.4, 0.5), z: 0.2, mood: 'happy' }; p.handL = V(p.x - 0.3, 0.95, 0.45); p.handR = V(p.x + 0.3, 0.95, 0.45); p.wL = p.wR = 1; carried = t > takeT ? 1 : 0;
      if (t < tLeave) { p.x = x0; p.walk = 0; p.phase = 0; p.face = 0.3; p.squash = settle(t, takeT, 0.1); }
    }
    P(harvey, p, t, 0);
  } else if (t < c[9] - 0.25) {                                        // ruta: ayuda a meter la caja en el baúl
    const t1 = CUT_R + 1.0, load = prog(t, baulT - 0.4, baulT + 0.1), lid = win(t, baulT - 0.9, baulT + 0.45, 0.25);
    if (t < CAR_GO - 0.3) {
      p = t < t1 + 0.1 ? { ...go(t, CUT_R, t1, RX + 5.2, RX + 2.1, 0.5), z: 0.95, mood: 'neutral' }
        : { x: RX + 2.1, z: 0.95, face: -0.5, squash: settle(t, t1) * breathe(t), look: t < perioT ? V(RX, 1.4, 4) : toCam(head.j), y: hop(t, baulT, 0.1), ...moodAt(t, [[0, 'neutral'], [baulT, 'happy']]) };
      p.handL = V(p.x - 0.3, lerp(0.95, 1.35, load), 0.5); p.handR = V(p.x + 0.3, lerp(0.95, 1.35, load), 0.5); p.wL = p.wR = 1; carried = load < 0.99 ? 1 : 0;
      if (t > baulT + 0.1) { p.handL = talk(t, p.x, 0.9, -1); p.wL = 0.6; p.handR = V(p.x + 0.3, 1.0, 0.9); p.wR = 0.6; }
      P(harvey, p, t, 0);
    } else harvey.root.visible = false;
  } else if (t >= c[11]) {                                             // hospital otra vez (cierre)
    const x = 0.35, raise = prog(t, c[11] - 0.1, c[11] + 0.3) * (1 - prog(t, nuncaT - 0.35, nuncaT)), shr = win(t, nuncaT - 0.1, END + 1, 0.2);
    p = { x, z: -0.3, face: -0.2, squash: breathe(t), y: hop(t, nuncaT, 0.12), look: t < secr2T ? V(0.3, 1.8, 2.6) : V(0, 1.5, 9),
      ...moodAt(t, [[0, 'sly'], [secr2T, 'effort'], [nuncaT, 'worried']]) };
    p.handR = V(x + 0.2 + 0.3 * shr, lerp(0.95, 1.98, raise) + 0.05 * Math.sin(t * 7) * raise + 0.1 * shr, 0.3); p.wR = 1;
    p.handL = V(x - 0.3 - 0.3 * shr, 0.95 + 0.2 * shr, 0.4); p.wL = 1;
    P(harvey, p, t, 0); harvey.hand(1, tmp); brainH.visible = true; brainH.position.copy(tmp).add(tmp2.set(0, 0.2, 0)); brainH.scale.setScalar(1); brainH.rotation.set(0.05, 0.4 * Math.sin(t * 3), 0.2 * Math.sin(t * 4));
    if (shr > 0.5) brainH.position.copy(tmp).add(tmp2.set(0, 0.2, 0));
  } else harvey.root.visible = false;
  if (harvey.root.visible) harvey.head.getWorldPosition(head.h);
  if (carried) { harvey.hand(0, tmp); harvey.hand(1, tmp2); crate.position.copy(tmp).add(tmp2).multiplyScalar(0.5).add(tmp3.set(0, 0.05, 0.06)); crate.rotation.set(0, 0, 0); crate.visible = true; }
}
const jarH = makeJar(1.5);

// ---------- el hijo (oficina) ----------
function poseSon(t) {
  if (t < c[4] || t >= c[6]) { son.root.visible = false; return; }
  const x = SX + 0.8, shake = win(t, acepT + 0.35, cienT + 0.4, 0.2), say = win(t, hijoT, condT, 0.2);
  const p = { x, z: -0.2, face: -0.45, squash: breathe(t, 1), y: hop(t, pidT + 0.2, 0.18) + hop(t, soloT, 0.08), look: t < pidT ? V(x, 1.4, 4) : toCam(head.h),
    ...moodAt(t, [[0, 'neutral'], [pidT + 0.15, 'surprised'], [tardeT - 0.2, 'worried'], [acepT, 'sly'], [soloT, 'happy']]) };
  p.handR = shake > 0.05 ? V(SX + 0.03 + 0.05 * Math.sin(t * 12), 1.0, 0.3) : (t > condT - 0.2 ? V(x - 0.4, 1.35 + 0.05 * Math.sin(t * 6), 0.4) : V(x + 0.3, 0.95, 0.4));
  p.wR = shake > 0.05 ? 1 : (t > condT - 0.2 ? win(t, condT - 0.2, soloT + 0.8, 0.2) : 0.6); p.handL = V(x + 0.28, 1.0, 0.3); p.wL = 0.7;
  P(son, p, t, 2); son.head.getWorldPosition(head.s);
}
// ---------- periodista ----------
function poseJourn(t) {
  if (t < CUT_R || t >= CAR_GO - 0.3) { journ.root.visible = false; return; }
  const t1 = CUT_R + 0.7, open = win(t, baulT - 1.0, baulT + 0.5, 0.2), x = RX + 0.35;
  const p = { x, z: 0.95, face: 0.35, squash: breathe(t, 1), y: hop(t, perioT, 0.14), look: toCam(head.h), ...moodAt(t, [[0, 'happy'], [baulT, 'surprised']]) };
  p.handR = V(x + 1.0 + 0.1 * Math.sin(t * 5) * (1 - open), lerp(1.35, 1.2, open), 0.7); p.wR = 1; p.handL = V(x - 0.3, 1.0, 0.45); p.wL = 0.7;
  P(journ, p, t, 3); journ.head.getWorldPosition(head.j);
}
// ---------- científicos (laboratorio, de la revelación en adelante) ----------
function poseSci(t) {
  const on = t >= c[9] - 0.2 && t < c[11];
  if (!on) { hide(sciA, sciB); return; }
  const ax = LX - 0.85, bx = LX + 0.45 + 0.5 * win(t, c[10] - 0.3, compT, 0.25), shrug = win(t, logT - 0.1, explT + 0.6, 0.15), argue = win(t, todoT - 0.1, c[11], 0.2);
  const micro = t >= c[10] && t < compT;
  P(sciA, { x: micro ? LX - 1.6 : ax, z: -0.45, face: micro ? 0.25 : 0.4, squash: breathe(t, 1), lean: micro ? 0.28 : 0, y: hop(t, logT, 0.12) + hop(t, todoT, 0.12), look: micro ? V(LX - 1.15, 1.0, 0.8) : V(LX - 0.2, 1.4, 1.2),
    ...moodAt(t, [[0, 'neutral'], [logT, 'worried'], [c[10], 'neutral'], [zonaT, 'surprised'], [onceT, 'worried'], [todoT, 'angry']]),
    handR: shrug > 0.05 ? V(ax + 0.55, 1.1, 0.35) : (argue > 0.05 ? V(ax + 0.6, 1.5 + 0.1 * Math.sin(t * 10), 0.3) : V(ax + 0.15, 1.24, 0.4)), wR: shrug > 0.05 ? shrug : (argue > 0.05 ? argue : 0.8),
    handL: shrug > 0.05 ? V(ax - 0.5, 1.1, 0.35) : V(ax - 0.3, 1.0, 0.3), wL: shrug > 0.05 ? shrug : 0.6 }, t, 4);
  const pt = win(t, pliT - 0.2, fotT + 0.9, 0.2);
  P(sciB, { x: bx, z: -0.45, face: -0.4, squash: breathe(t, 2), y: hop(t, genT - 0.3, 0.1) + hop(t, todoT + 0.2, 0.12), look: pt > 0.05 ? V(LX + 0.6, 2.1, -1) : V(LX - 0.2, 1.4, 1.2),
    ...moodAt(t, [[0, 'neutral'], [ningT + 0.3, 'worried'], [c[10], 'neutral'], [pliT, 'surprised'], [todoT, 'happy']]),
    handR: pt > 0.05 ? V(bx - 0.6, 1.9, -0.5) : (argue > 0.05 ? V(bx - 0.6, 1.4 + 0.1 * Math.sin(t * 9), 0.3) : V(bx - 0.15, 1.0, 0.3)), wR: pt > 0.05 ? pt : (argue > 0.05 ? argue : 0.6),
    handL: shrug > 0.05 ? V(bx + 0.5, 1.1, 0.35) : V(bx + 0.3, 1.0, 0.3), wL: shrug > 0.05 ? shrug : 0.5 }, t, 5);
  sciA.head.getWorldPosition(head.a); sciB.head.getWorldPosition(head.b);
}

// ---------- cámara ----------
const shots = [
  // gancho en el hospital (0..c[3]): el médico con el cerebro en alto
  { t: 0, pos: [-0.1, 1.7, 6.3], look: [-0.1, 1.5, 0] },
  { t: 0.7, pos: [0.35, 0.9, 2.7], look: [0.4, 1.9, 0.3] },
  { t: 1.4, pos: [-0.6, 1.5, 2.9], look: [-0.9, 1.1, 0.4] },
  { t: 2.1, pos: [0.4, 1.4, 4.2], look: [0.4, 1.2, 0.3] },
  { t: c[1], pos: [0.45, 1.5, 2.9], look: [0.45, 1.4, 0] },
  { t: permT + 0.2, pos: [-0.45, 2.0, 5.2], look: [-0.55, 2.05, -2] },
  { t: peorT - 0.1, pos: [0.6, 1.45, 6.4], look: [0.6, 1.4, 0], glide: true },
  { t: c[2], pos: [0.2, 3.4, 8.8], look: [0.2, 1.0, 0] },
  { t: autoT - 0.35, pos: [-0.55, 1.5, 3.9], look: [-0.55, 1.15, 0.4] },
  { t: cuarT - 0.3, pos: [0.9, 1.5, 4.6], look: [0.9, 1.4, 0] },
  { t: devT - 0.2, pos: [0.9, 0.8, 2.5], look: [0.9, 1.3, 0.2] },
  // aire libre
  { t: c[3], pos: [OX - 0.5, 1.6, 6.3], look: [OX - 0.5, 1.4, 0], cut: true },
  { t: cremT - 0.1, pos: [OX + 1.1, 1.3, 3.2], look: [OX + 1.2, 1.0, 0.2] },
  { t: espaT - 0.25, pos: [OX + 1.6, 1.8, 9.6], look: [OX + 1.6, 1.6, 0] },
  { t: secrT - 0.35, pos: [OX + 3.0, 1.5, 4.0], look: [OX + 3.0, 1.2, -0.3] },
  // oficina
  { t: c[4], pos: [SX - 0.1, 1.7, 7.6], look: [SX - 0.1, 1.4, 0], cut: true },
  { t: pidT - 0.15, pos: [SX - 0.75, 1.5, 3.9], look: [SX - 0.75, 1.35, 0.3] },
  { t: hijoT - 0.2, pos: [SX + 0.8, 1.5, 3.6], look: [SX + 0.8, 1.4, -0.2] },
  { t: tardeT - 0.4, pos: [SX + 0.9, 2.5, 6.6], look: [SX + 0.9, 2.4, -2.1] },
  { t: c[5], pos: [SX + 0.8, 1.5, 3.4], look: [SX + 0.8, 1.4, -0.2] },
  { t: condT - 0.2, pos: [SX + 0.8, 1.3, 4.4], look: [SX + 0.8, 1.2, -0.2] },
  { t: soloT + 0.2, pos: [SX - 0.1, 1.5, 6.4], look: [SX - 0.1, 1.3, 0] },
  { t: cienT - 0.1, pos: [SX, 1.5, 6.0], look: [SX, 1.2, 0.3] },
  // laboratorio: lo corta
  { t: c[6], pos: [LX - 0.4, 1.7, 7.0], look: [LX - 0.4, 1.4, 0], cut: true },
  { t: raroT + 0.1, pos: [LX - 0.4, 1.55, 3.9], look: [LX - 0.4, 1.5, 0] },
  { t: cortoT - 0.15, pos: [LX - 0.1, 1.5, 3.2], look: [LX - 0.2, 1.0, 0.5] },
  { t: cortoT + 0.8, pos: [LX - 0.2, 1.6, 2.8], look: [LX - 0.2, 1.0, 0.6] },
  { t: cientosT - 0.1, pos: [LX + 0.1, 2.2, 5.6], look: [LX + 0.1, 1.2, 0.4] },
  { t: guardT - 0.1, pos: [LX + 0.6, 1.2, 3.8], look: [LX + 0.6, 1.05, 0.5] },
  { t: frasT - 0.1, pos: [LX + 1.4, 1.4, 4.4], look: [LX + 1.4, 1.1, 0.5] },
  { t: c[7], pos: [LX - 0.2, 1.5, 7.2], look: [LX - 0.2, 1.2, 0] },
  { t: despT, pos: [LX + 0.9, 1.0, 4.2], look: [LX + 0.9, 1.2, 0], glide: true },
  // Kansas
  { t: CUT_K, pos: [KX - 0.4, 1.7, 7.4], look: [KX - 0.4, 1.4, 0], cut: true },
  { t: kanT, pos: [KX + 0.3, 1.45, 4.3], look: [KX + 0.3, 1.3, 0.1] },
  { t: cajaT - 0.45, pos: [KX + 0.8, 1.1, 5.3], look: [KX + 0.8, 0.8, 0.1] },
  { t: sidraT - 0.1, pos: [KX + 1.0, 1.4, 4.8], look: [KX + 1.0, 0.9, 0.1], glide: true },
  { t: c[8], pos: [KX + 0.8, 1.5, 6.6], look: [KX + 0.8, 1.3, 0.2] },
  { t: decT + 0.5, pos: [KX - 0.3, 1.2, 5.2], look: [KX - 0.3, 1.1, 0.2] },
  { t: CUT_R - 0.1, pos: [KX - 2.3, 1.2, 5.2], look: [KX - 2.3, 1.1, 0.2], glide: true },
  // ruta
  { t: CUT_R, pos: [RX + 1.2, 1.7, 8.8], look: [RX + 1.2, 1.2, 0], cut: true },
  { t: perioT - 0.15, pos: [RX + 1.35, 1.5, 7.4], look: [RX + 1.35, 1.3, 0.8] },
  { t: baulT - 0.5, pos: [RX + 1.35, 1.6, 7.3], look: [RX + 1.35, 1.2, 0.5] },
  { t: baulT + 0.25, pos: [RX + 0.6, 1.4, 8.4], look: [RX + 0.6, 1.0, 0] },
  { t: CAR_GO + 0.1, pos: [RX - 0.4, 1.0, 7.0], look: [RX - 1.4, 0.9, 0.5] },
  // laboratorio: revelación y estudios
  { t: c[9] - 0.25, pos: [LX - 0.1, 1.7, 6.6], look: [LX - 0.1, 1.3, 0], cut: true },
  { t: peroT, pos: [LX - 0.1, 1.6, 5.2], look: [LX - 0.1, 1.5, 0.3] },
  { t: logT - 0.15, pos: [LX - 0.8, 1.5, 3.6], look: [LX - 0.8, 1.35, -0.4] },
  { t: explT - 0.1, pos: [LX - 0.1, 1.7, 5.0], look: [LX - 0.1, 1.45, 0.5] },
  { t: c[10], pos: [LX - 0.8, 1.4, 5.2], look: [LX - 0.8, 1.2, 0.4] },
  { t: celT - 0.3, pos: [LX - 0.2, 1.5, 5.8], look: [LX - 0.2, 1.15, 0.6] },
  { t: compT - 0.2, pos: [LX + 0.05, 2.3, 7.2], look: [LX + 0.05, 2.2, -1.9] },
  { t: onceT - 0.2, pos: [LX + 0.5, 2.3, 4.6], look: [LX + 0.5, 2.2, -1.9] },
  { t: otroT - 0.25, pos: [LX - 0.1, 1.5, 5.6], look: [LX - 0.1, 1.4, 0] },
  { t: pliT - 0.2, pos: [LX + 0.1, 2.2, 5.6], look: [LX + 0.1, 2.3, -2.0] },
  { t: todoT - 0.3, pos: [LX - 0.1, 1.5, 6.2], look: [LX - 0.1, 1.4, 0] },
  { t: discT - 0.1, pos: [LX - 0.1, 1.5, 5.0], look: [LX - 0.1, 1.5, 0] },
  // hospital: cierre
  { t: c[11], pos: [-0.1, 1.7, 6.3], look: [-0.1, 1.5, 0], cut: true },
  { t: c[11] + 1.3, pos: [0.4, 0.9, 2.7], look: [0.4, 1.9, 0.3] },
  { t: secr2T - 0.3, pos: [-0.45, 2.0, 4.6], look: [-0.55, 2.05, -2] },
  { t: nuncaT - 0.4, pos: [-0.1, 1.7, 5.6], look: [-0.1, 1.5, 0] },
  { t: nuncaT + 0.5, pos: [-0.1, 1.7, 5.0], look: [-0.1, 1.5, 0] },
];
k.shots(shots);

// ---------- carteles ----------
const RAIS = [540, 340];
tag({ text: 'Princeton, 1955', big: true, off: BIG, from: -0.4, to: 1.9 });
tag({ text: '¡Se lo queda!', big: true, off: BIG, from: quedaT - 0.2, to: c[1] });
tag({ text: '¡Sin permiso!', big: true, off: BIG, from: permT - 0.25, to: c[2] });
tag({ text: 'Thomas Harvey', at: above(head.h), off: [-120, -300], from: patT - 0.1, to: autoT - 0.3 });
tag({ text: 'Autopsia', at: () => tmp3.set(HX - 0.4, 1.0, 0.4), off: [-170, -300], from: autoT, to: cuarT - 0.3 });
tag({ text: '+40 años', big: true, off: BIG, from: cuarT - 0.2, to: c[3] });
tag({ text: 'Su deseo: cremación', big: true, off: BIG, from: c[3] + 0.15, to: espaT - 0.15 });
tag({ text: 'Cenizas en secreto', big: true, off: BIG, from: espaT, to: c[4] - 0.1 });
tag({ text: 'Hans Albert, el hijo', at: above(head.s), off: [140, -260], from: hijoT, to: tardeT - 0.45 });
tag({ text: '¡Tarde!', big: true, off: BIG, from: tardeT - 0.2, to: c[5] });
tag({ text: 'Con una condición', big: true, off: BIG, from: condT - 0.1, to: soloT - 0.1 });
tag({ text: 'Solo ciencia', big: true, off: BIG, from: soloT - 0.1, to: c[6] });
tag({ text: '¡Algo muy raro!', big: true, off: BIG, from: raroT - 0.4, to: cortoT + 0.1 });
tag({ text: 'Cientos de pedazos', big: true, off: BIG, from: cientosT - 0.15, to: guardT - 0.1 });
tag({ text: 'En frascos', big: true, off: BIG, from: frasT - 0.15, to: c[7] });
tag({ text: '¡Despedido!', big: true, off: BIG, from: despT - 0.15, to: lleT - 0.4 });
tag({ text: 'Kansas', big: true, off: BIG, from: kanT - 0.35, to: cajaT - 0.3 });
tag({ text: 'Caja de sidra', big: true, off: BIG, from: cajaT - 0.25, to: c[8] });
tag({ text: 'Décadas', big: true, off: BIG, from: decT - 0.15, to: CUT_R });
tag({ text: 'Un periodista', at: above(head.j), off: [-60, -300], from: perioT - 0.1, to: baulT - 0.6 });
tag({ text: '¡En el baúl!', big: true, off: BIG, from: baulT - 0.3, to: c[9] - 0.25 });
tag({ text: 'Ningún estudio', big: true, off: BIG, from: peroT - 0.15, to: explT - 0.1 });
tag({ text: '¿Su genialidad?', big: true, off: BIG, from: explT - 0.1, to: c[10] });
tag({ text: 'Más células de apoyo', at: () => zoneG.position, off: [230, -330], from: celT - 0.1, to: compT - 0.3 });
tag({ text: '1 cerebro vs 11', big: true, off: BIG, from: compT - 0.2, to: otroT - 0.1 });
tag({ text: 'Un pliegue raro', big: true, off: BIG, from: pliT - 0.25, to: fotT - 0.1 });
tag({ text: 'Solo fotos', big: true, off: BIG, from: fotT - 0.15, to: todoT - 0.1 });
tag({ text: '¡Discutido!', big: true, off: BIG, from: todoT - 0.15, to: c[11] });
tag({ text: 'Nunca lo encontró', big: true, off: BIG, from: nuncaT - 0.3, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(quedaT, 'boom', 0.45); sfx(2.1, 'pop', 0.6);
sfx(permT, 'pop', 0.7); sfx(cuarT, 'riser_to', 0.6);
sfx(cremT + 0.1, 'puff', 0.6); sfx(tardeT, 'pop', 0.7);
sfx(acepT + 0.45, 'tap', 0.6); sfx(condT, 'tap', 0.6);
for (const ct of chops) sfx(ct, 'thud', 0.8);
sfx(cientosT - 0.05, 'riser_to', 0.8); sfx(cientosT, 'boom', 0.4);
for (let i = 0; i < 4; i++) sfx(guardT + 0.35 + i * 0.28, 'pop', 0.5);
sfx(despT, 'thud', 0.7); sfx(sidraT - 0.2, 'thud', 0.6); sfx(baulT - 0.05, 'thud', 0.8);
sfx(CAR_GO, 'roll', 0.7); sfx(peroT - 0.02, 'riser_to', 1); sfx(peroT, 'boom', 0.6);
sfx(logT + 0.1, 'pop', 0.5); sfx(onceT, 'tap', 0.6); sfx(fotT, 'tap', 0.5);
sfx(secr2T, 'pop', 0.4); sfx(nuncaT, 'pop', 0.6);

// ---------- cuadro ----------
const cmpT = [compT, compT + 0.1];
k.follow(t => t < c[3] || t >= c[11] ? head.h : t < c[4] ? head.h : t < c[6] ? head.s : t < CUT_R ? head.h : head.h);
k.run(t => {
  const inH = t < c[3] || t >= c[11];
  poseHarvey(t); poseSon(t); poseJourn(t); poseSci(t);
  if (t >= c[4] && t < c[6]) { poseHarvey(t); poseSon(t); }                      // segunda pasada: se miran
  if (t >= CUT_R && t < CAR_GO - 0.3) { poseHarvey(t); poseJourn(t); }
  // hospital: lámpara que se mece, la luz y el retrato
  lampH.rotation.z = 0.03 * Math.sin(t * 1.4);
  portrait.visible = true;
  // aire libre: urna y cenizas
  const lidUp = prog(t, cremT - 0.1, cremT + 0.3); urnLid.visible = t >= c[3] && t < c[4]; urnLid.position.set(OX + 1.2 + 0.25 * lidUp, 1.2 + 0.12 * Math.sin(PI * lidUp) + 0.0 * lidUp - 0.0, 0.25 + 0.15 * lidUp);
  if (t >= c[3] && t < c[4] && lidUp > 0.99) urnLid.position.set(OX + 1.45, 1.17, 0.4);
  ashes.forEach((m, i) => { const u = (t - (cremT + 0.4 + i * 0.12)) / 2.0; m.visible = t >= c[3] && t < c[4] && u > 0 && u < 1; if (!m.visible) return; m.position.set(OX + 1.2 + 3.2 * u + 0.15 * Math.sin(u * 9 + i), 1.2 + 0.9 * u + 0.18 * Math.sin(u * 13 + i * 2) - 0.3 * u * u, 0.25 + 0.2 * Math.sin(i)); m.scale.setScalar(1 - 0.5 * u); m.material.opacity = 0.9 * (1 - prog(u, 0.7, 1)); });
  // oficina: reloj, contrato
  hourH.rotation.z = -t * 0.35; minH.rotation.z = -t * (tardeT - 0.4 < t && t < tardeT + 1.2 ? 6.5 : 0.8);
  contract.visible = t >= condT - 0.1 && t < c[6]; contract.position.set(SX + 0.7, 0.9 + 0.02 * Math.sin(t * 4), -0.6); contract.rotation.x = -PI / 2 + 0.5; contract.scale.setScalar(Math.max(back(lin(t, condT - 0.1, condT + 0.3)), 0.001)); seal.visible = t > soloT;
  // laboratorio: el cerebro entero, los pedazos, los frascos
  const cut1 = t >= chops[0];
  brain.visible = t >= c[6] && t < chops[0] + 0.05; brain.position.set(LX - 0.2, 1.07, 0.6); brain.rotation.set(0.1, 0.15 * Math.sin(t * 2), 0.0);
  brain.scale.setScalar(1 + 0.04 * Math.sin(t * 5)); if (brain.visible) brain.scale.y = 1 - 0.12 * Math.max(...chops.map(ct => down(t, ct)));
  pieces.forEach((m, i) => {
    const ct = chops[i % 3], land = guardT + 0.3 + i * 0.1, fl = lin(t, land, land + 0.5), j = benchJars[i % 4];
    m.visible = t >= ct && fl < 1 && t < c[7];
    if (!m.visible) return;
    const x0 = LX - 0.55 + 0.13 * (i % 5), z0 = 0.5 + 0.1 * (i % 2), s0 = back(lin(t, ct, ct + 0.2));
    tmp.set(x0, 0.98 + 0.1 * Math.sin(PI * lin(t, ct, ct + 0.3)), z0);
    tmp2.set(j.position.x, j.position.y + 0.2, j.position.z);
    m.position.lerpVectors(tmp, tmp2, fl); m.position.y += 0.6 * Math.sin(PI * fl); m.scale.setScalar(Math.max(s0, 0.001) * (1 - 0.4 * fl));
  });
  benchJars.forEach((j, i) => { const land = guardT + 0.8 + i * 0.1; j.visible = t >= guardT - 0.8 && t < c[9] - 0.3; j.userData.cont.visible = t >= land; j.scale.setScalar(j.userData.s0 * (1 + 0.12 * win(t, land, land + 0.4, 0.08))); });
  bigJar.visible = t >= c[9] - 0.3 && t < c[11] && !(t >= compT - 0.2 && t < c[11]) || (t >= c[10] && t < compT); bigJar.position.set(LX - 0.2, 1.08, 0.4); bigJar.userData.cont.visible = true;
  S(bigJar, bigJar.visible ? back(lin(t, c[9] - 0.3, c[9] + 0.1)) : 0);
  // estante de comparación: 1 cerebro vs 11
  cmp.forEach((j, i) => { const t0 = i ? onceT - 0.8 + i * 0.07 : compT; S(j, t >= compT - 0.2 && t < otroT ? back(lin(t, t0, t0 + 0.3)) : 0); j.userData.cont.visible = true; });
  photos.forEach((p2, i) => { const t0 = pliT - 0.1 + i * 0.5, on = t >= t0 && t < todoT - 0.1; p2.visible = on; p2.scale.setScalar(on ? Math.max(back(lin(t, t0, t0 + 0.3)), 0.001) : 0.001); });
  { const on = t >= celT - 0.2 && t < compT - 0.2; brainL.visible = on; brainL.position.set(LX - 0.35, 1.15, 0.8); brainL.scale.setScalar(1.1); brainL.rotation.set(0.1, 0.1 * Math.sin(t * 2), 0);
    zoneG.visible = on; zoneG.position.set(LX - 0.7, 1.35, 1.05); zoneG.scale.setScalar(1 + 0.2 * Math.sin(t * 6)); }
  // Kansas: caja, bombita, ratón
  if (!carried) {
    crate.visible = (t >= CUT_K && t < CUT_R) || (t >= c[7] - 0.1 && t < CUT_K);
    if (t >= putT0() && t < c[8] + 0.15) { const u = back(lin(t, putT0(), putT0() + 0.5)); crate.position.set(lerp(KX + 0.65, CRATE_FLOOR.x, u), lerp(0.55, CRATE_FLOOR.y, u), 0.05); crate.rotation.set(0, 0, 0); crate.visible = true; }
  }
  if (t >= CUT_R && t < CAR_GO - 0.3 && !carried) { crate.visible = t < baulT + 0.4; const u = prog(t, baulT - 0.05, baulT + 0.35); crate.position.set(RX + 0.2 + 1.3, lerp(1.5, 0.65, u), 0.0); }
  if (t >= CAR_GO - 0.3 || (t >= c[7] - 0.1 && t < CUT_K && !carried)) crate.visible = t >= c[7] - 0.1 && t < CUT_K;
  if (t >= c[6] && t < c[7] - 0.1) crate.visible = false;
  bulb.rotation.z = 0.06 * Math.sin(t * 1.5);
  { const u = ((t * 0.4) % 2); mouse.visible = t >= CUT_K && t < CUT_R; mouse.position.set(KX - 2.0 + 4.2 * (u < 1 ? u : 2 - u), 0.02 * Math.abs(Math.sin(t * 22)), 0.9); mouse.rotation.y = u < 1 ? 0 : PI; }
  // ruta: baúl, cabezas en las ventanas, el auto arranca
  const lidOpen = win(t, baulT - 0.9, baulT + 0.45, 0.25); lidPivot.rotation.z = 1.15 * lidOpen;
  const drive = lin(t, CAR_GO, c[9] + 0.2), cx = RX + 0.2 - 7 * drive * drive;
  car.position.set(t >= CUT_R && t < c[9] ? cx : RX + 0.2, 0.012 * Math.sin(t * 28) * (drive > 0 ? 1 : 0), 0.5);
  carWheels.forEach(w => { w.rotation.z = -(cx - RX) / 0.28; });
  carHeads.forEach(h2 => { h2.visible = t >= CAR_GO - 0.3; });
  dustCar.forEach((m, i) => { const u = (t - CAR_GO - i * 0.09) / 0.6; m.visible = u > 0 && u < 1 && t < c[9]; if (!m.visible) return; m.position.set(cx + 1.8 + 0.4 * u + 0.12 * i, 0.15 + 0.3 * u, 0.9); m.scale.setScalar(0.6 + 1.4 * u); m.material.opacity = 0.8 * (1 - u); });
  // signos
  k.glyphAt(qMarkA, head.a, 0.1, 0.55, t >= explT && t < c[10] ? popIn(t, explT, c[10]) : 0, 0.12 * Math.sin(t * 6));
  k.glyphAt(qMark2, head.b, -0.1, 0.55, t >= logT && t < c[10] ? popIn(t, logT + 0.1, c[10]) : 0, -0.12 * Math.sin(t * 6));
  k.glyphAt(bang, head.h, 0, 0.7, t >= peorT && t < c[2] ? popIn(t, peorT, c[2]) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(qMark, head.h, 0.45, 0.5, t >= nuncaT && t >= c[11] ? popIn(t, nuncaT, END + 1) : 0, 0.1 * Math.sin(t * 6));
  sparks.forEach((m, i) => { const on = t >= c[9] && t < c[10] ? popIn(t, peroT, c[10]) : 0; k.glyphAt(m, tmp3.set(LX - 0.2, 1.5, 0.4), [-0.6, 0.62, -0.5, 0.52][i], [0.45, 0.5, -0.1, -0.2][i], on * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)), t * 1.5 + i); });
  const running = (t > despT && t < lleT - 0.4) || (t > CUT_K && t < CUT_K + 0.9);
  speed.forEach((m, i) => { m.visible = running; if (!running) return; m.position.set(head.h.x - 0.55 - 0.13 * ((i * 3) % 5), 0.5 + i * 0.28, 0.2); m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); });
  puff(t, despT + 0.1, LX + 0.2, -0.3, 1); puff2(t, CUT_K + 0.1, KX - 3.2, 0.1, 1);
  jars.forEach(j => { if (j === jarH) return; });
  if (!inH && t >= c[3]) brainH.visible = brainH.visible && false;
});
function putT0() { return cajaT - 0.3 + 0.0; }
