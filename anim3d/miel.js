// Episodio (En 60 Segundos): la miel casi no se echa a perder (poca agua, ácida y la enzima de las abejas que fabrica
// agua oxigenada). Cuatro decorados lado a lado en x: TUMBA EGIPCIA (0), COLMENA (40), ADENTRO DE LA MIEL (80), COCINA (120).
// Las abejas salen de abejas.js (copiadas). Todo lo chico (gotas, burbujas, chispas) usa tamaños ABSOLUTOS.
//
// LISTA DE TOMAS (tiempos de out/miel/timing.json)
// TUMBA   0.00 general: el arqueólogo ENTERO y grande, centrado, saca miel dorada de la vasija con una cuchara (antorchas)
//         1.60 primer plano de la vasija y la cuchara goteando miel (zoom de un tirón)
//         2.85 contrapicado: la cuchara sube a la boca ("todavía se podía comer")
//         4.41 plano medio: se rasca la cabeza, signo de pregunta ("nunca se comprobó")
//         5.90 primer plano de la vasija brillando ("lo raro")
//         7.00 primer plano de la cara, sonrisa pícara ("podría ser verdad")
// MIEL    7.93 CORTE adentro de la miel: general con tres microbios incómodos
//         9.40 primer plano de un microbio ("casi ningún microbio puede vivir")
//        10.73 gotas de agua que se escapan hacia arriba ("poquísima agua")
//        12.20 primer plano del microbio que se arruga
//        13.50 el microbio se seca del todo ("se seca")
//        14.49 general: llueven gotas ácidas ("es ácida")
//        15.60 primer plano del cartel pH 4 y el microbio que huye
//        16.50 general bajo: salen corriendo ("casi nada aguanta")
// COLMENA 17.82 CORTE panal: la abeja grande al centro ("las abejas")
//        19.20 primer plano de la cara de la abeja ("un truco")
//        20.33 empuje hacia la celda con miel (silencio del impacto)
//        20.95 la abeja suelta una gota de enzima en la celda
//        21.80 primer plano de la celda: burbujas de agua oxigenada
//        22.70 general: la celda burbujea ("oxigenada")
// COCINA  23.43 CORTE: general, la cocinera y el frasco abierto, llueve
//        24.55 primer plano del frasco: entran gotas de humedad
//        25.50 contrapicado: la miel espuma y rebasa ("fermentar")
//        26.52 la cocinera agarra otro frasco duro ("se pone dura")
//        27.50 detalle de los cristales
//        28.40 plano medio: lo prueba y está bien ("no está vencida")
//        29.50 detalle del azúcar que se separa
// TUMBA   31.12 CORTE: general igual al cuadro 0, el arqueólogo con la vasija cerrada
//        32.50 primer plano del sello de la vasija
//        33.90 contrapicado: abre la tapa ("abrirse siglos después")
//        35.00 primer plano: cuchara de miel dorada y sonrisa (cierra el bucle)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture } from '/lib/decor.js';

const k = await setup('miel', { sky: [[0, '#5b3a1e'], [1, '#c78b4a']], light: { ambient: 1.55, sun: 1.8 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const TX = 0, BX = 40, MX = 80, KX = 120;
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const v3 = () => new THREE.Vector3();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const easeIO = u => u * u * (3 - 2 * u);
const smooth = (t, a, b) => easeIO(clamp01((t - a) / (b - a)));
const T = { a: v3(), b: v3(), h: v3(), p: v3(), q: v3(), r: v3() };

// ---------- tiempos ----------
const comerT = at('comer', 0), nuncaT = at('nunca', c[1]), comprobT = at('comprobo', c[1]), raroT = at('raro', c[1]), verdadT = at('verdad', c[1]);
const microT = at('microbio', c[2]), vivirT = at('vivir', c[2]);
const aguaT = at('poquisima', c[3]), secaT = at('seca', c[3]);
const acidaT = at('acida', c[4]), aguantaT = at('aguanta', c[4]);
const trucoT = at('truco', c[5]), abejasT = at('abejas', c[5]);
const IMP = at('una', c[6]), enzT = at('enzima', c[6]), oxigT = at('oxigenada', c[6]), aguaoxT = at('agua', enzT);
const humedT = at('humedad', c[7]), fermT = at('fermentar', c[7]);
const duraT = at('dura', c[8]), cristT = at('cristales', c[8]), vencT = at('vencida', c[8]), azucT = at('azucar', c[8]);
const siglosT = at('siglos', c[9]), abrirT = at('abrirse', c[9]), yT = at('seguir', c[9]) - 0.1;

// ---------- piezas (de abejas.js) ----------
function ball(parent, color, r, x, y, z, w = 0.012, seg = 20) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), color.isMaterial ? color : flat(color));
  m.position.set(x, y, z); m.castShadow = true;
  if (w) { const h = new THREE.Mesh(m.geometry, HULL); h.scale.setScalar((r + w) / r); m.add(h); }
  parent.add(m); return m;
}
function ell(parent, color, a, b, cc, x, y, z, w = 0.014) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 14), color.isMaterial ? color : flat(color));
  m.scale.set(a, b, cc); m.position.set(x, y, z); m.castShadow = true;
  if (w) { const h = new THREE.Mesh(m.geometry, HULL); h.scale.set((a + w) / a, (b + w) / b, (cc + w) / cc); m.add(h); }
  parent.add(m); return m;
}
const Yax = new THREE.Vector3(0, 1, 0);
function rod(parent, a, b, r, color, w = 0.012, r2 = r) {
  const d = v3().subVectors(b, a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, len, 12), color.isMaterial ? color : flat(color));
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.castShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r2 + w, r + w, len + w, 12), HULL));
  parent.add(m); return m;
}
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const stripeMat = flat(0xffffff, { map: canvasTex(64, 256, (g, W, H) => {
  g.fillStyle = '#ffc928'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428';
  for (const [a, b] of [[0, 0.13], [0.25, 0.37], [0.49, 0.6], [0.71, 0.8]]) g.fillRect(0, a * H, W, (b - a) * H);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(W * 0.62, H * 0.38, W * 0.12, H * 0.1); g.fillRect(W * 0.62, H * 0.61, W * 0.12, H * 0.09);
}) });
const wingMat = new THREE.MeshBasicMaterial({ color: 0xe9f7ff, side: THREE.DoubleSide });
const wingVein = new THREE.MeshBasicMaterial({ color: 0xb9dcf0, side: THREE.DoubleSide });
const Zf = new THREE.Vector3(0, 0, 1);
function makeBee({ s = 1, head = 0xffd84a } = {}) {
  const root = new THREE.Group(); root.rotation.order = 'ZYX'; scene.add(root);
  const B = new THREE.Group(); root.add(B);
  const abdG = new THREE.Group(); abdG.position.set(-0.08, 0, 0); B.add(abdG);
  const ag = new THREE.SphereGeometry(1, 28, 18); ag.rotateZ(PI / 2);
  const abd = new THREE.Mesh(ag, stripeMat); abd.scale.set(0.27, 0.2, 0.2); abd.position.set(-0.19, -0.03, 0); abd.castShadow = true;
  const ah = new THREE.Mesh(ag, HULL); ah.scale.set(1.06, 1.08, 1.08); abd.add(ah); abdG.add(abd);
  const sting = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 10), INK); sting.rotation.z = PI / 2; sting.position.set(-0.5, -0.04, 0); abdG.add(sting);
  ball(B, 0xe8962c, 0.15, 0.02, 0.01, 0, 0.014);
  for (const [x, y, z] of [[0.05, 0.13, 0.06], [-0.04, 0.12, -0.06], [0.1, 0.09, 0.11], [-0.02, 0.06, 0.14]]) ball(B, 0xf2a83a, 0.045, x, y, z, 0);
  const headG = new THREE.Group(); headG.position.set(0.2, 0.06, 0); B.add(headG);
  ball(headG, head, 0.135, 0, 0, 0, 0.014, 24);
  const seat = (obj, dir, r = 0.138) => { const p = dir.clone().normalize(); obj.quaternion.setFromUnitVectors(Zf, p); obj.position.copy(p).multiplyScalar(r); headG.add(obj); return obj; };
  const eyes = [-1, 1].map(sd => {
    const e = new THREE.Group(), round = new THREE.Group(); e.add(round);
    disc(round, 0.058, INK, 0, 0, 0, 0.066); disc(round, 0.047, 0xffffff, 0, 0, 0.002, 0.055);
    disc(round, 0.026, INK, 0.006, -0.004, 0.004, 0.03); disc(round, 0.009, 0xffffff, 0.016, 0.014, 0.006);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.011, 6, 16, PI), INK); e.add(arc);
    seat(e, V(0.52, 0.3, sd * 0.8)); return { e, round, arc };
  });
  const mouths = [-1, 1].map(sd => {
    const g = new THREE.Group();
    const sm = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.01, 6, 16, PI), INK); sm.rotation.z = PI; g.add(sm);
    const oh = new THREE.Group(); g.add(oh); disc(oh, 0.022, INK, 0, -0.01, 0, 0.028); disc(oh, 0.014, 0x7a2638, 0, -0.012, 0.001, 0.019);
    seat(g, V(0.82, -0.32, sd * 0.48)); return { g, sm, oh };
  });
  for (const sd of [-1, 1]) seat(disc(new THREE.Group(), 0.03, new THREE.MeshBasicMaterial({ color: 0xff6f7d, transparent: true, opacity: 0.6 }), 0, 0, 0, 0.02).parent, V(0.3, -0.2, sd * 0.93));
  const ants = [-1, 1].map(sd => {
    const g = new THREE.Group(); g.position.set(0.05, 0.1, sd * 0.05); headG.add(g);
    const curve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.04, 0.12, sd * 0.03), V(0.13, 0.2, sd * 0.06)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.013, 6), INK)); ball(g, INK, 0.032, 0.13, 0.2, sd * 0.06, 0);
    return g;
  });
  const wings = [];
  for (const [fx, sz, lean] of [[0.04, 1, 0.55], [-0.05, 0.78, 1.0]]) for (const sd of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(fx, 0.12, sd * 0.05); B.add(g);
    const geo = new THREE.CircleGeometry(1, 26); geo.scale(0.11 * sz, 0.25 * sz, 1); geo.translate(0, 0.22 * sz, 0);
    const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.DoubleSide })); o.scale.set(1.14, 1.08, 1); o.position.y = -0.008; g.add(o);
    for (const zz of [0.004, -0.004]) { const m = new THREE.Mesh(geo, wingMat); m.position.z = zz; g.add(m); const v = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.3 * sz), wingVein); v.position.set(0, 0.2 * sz, zz * 1.6); g.add(v); }
    wings.push({ g, sd, lean });
  }
  for (const lx of [-0.07, 0.02, 0.1]) for (const sd of [-1, 1]) rod(B, V(lx, -0.1, sd * 0.06), V(lx - 0.03, -0.24, sd * 0.09), 0.013, 0x1e1428, 0);
  return {
    root, headG,
    headPos: (out = v3()) => headG.getWorldPosition(out),
    pose({ t = 0, x = 0, y = 0, z = 0, rz = 0, ry = -0.35, sc = 1, flap = 1, waggle = 0, mood = 'neutral', kk = 0, squash = 1 }) {
      root.visible = sc > 0.01; root.position.set(x, y, z); root.rotation.set(0, ry, rz); root.scale.setScalar(Math.max(sc, 0.001) * s);
      const w = Math.sin(t * 44 + kk);
      B.position.set(0, waggle * 0.05 * w, 0); B.rotation.z = waggle * 0.13 * w;
      const sq = Math.max(0.5, squash); B.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      abdG.rotation.z = waggle * 0.32 * Math.sin(t * 44 + kk + 1.3) + 0.05 * Math.sin(t * 3 + kk);
      const f = Math.sin(t * 58 + kk * 3), amp = 0.12 + 0.6 * flap + 0.35 * waggle;
      wings.forEach(({ g, sd, lean }) => { g.rotation.set(sd * (0.3 + 0.35 * flap + amp * 0.5 * f), 0, lean - 0.15 * flap * f); });
      const bl = blinkAt(t, kk), es = mood === 'surprised' ? 1.22 : 1;
      eyes.forEach(e => { const hap = mood === 'happy'; e.round.visible = !hap; e.arc.visible = hap; e.e.scale.set(es, es * (hap ? 1 : Math.max(1 - 0.92 * bl, 0.08)), 1); });
      mouths.forEach(m => { m.sm.visible = mood !== 'surprised'; m.oh.visible = mood === 'surprised'; m.sm.scale.setScalar(mood === 'happy' ? 1.3 : 1); });
      headG.rotation.set(0, 0, 0.08 * Math.sin(t * 2.3 + kk));
      ants.forEach((g, i) => { g.rotation.set(0.15 * Math.sin(t * 5 + i + kk), 0, 0.2 * Math.sin(t * 3.7 + i * 1.7 + kk) + 0.25 * waggle * Math.sin(t * 30 + i)); });
      root.updateMatrixWorld(true);
    },
  };
}

// ---------- frascos y vasijas ----------
function lathe(parent, color, pts, w = 0.016) {
  const m = outlined(new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 28), flat(color, { side: THREE.DoubleSide })), w);
  m.castShadow = true; parent.add(m); return m;
}
const amphoraPts = (h, r) => [[0.001, 0], [r * 0.55, 0], [r * 0.9, h * 0.22], [r, h * 0.5], [r * 0.82, h * 0.8], [r * 0.5, h * 0.92], [r * 0.56, h]];
const HONEY = 0xf5a623;

// =====================================================================================
// TUMBA EGIPCIA (x = 0): paredes de arenisca con jeroglíficos, antorchas, columnas, tesoro y vasijas
// =====================================================================================
surface(scene, tex.tiles({ base: '#d2ac6c', line: '#94703c', n: 3 }, 14, 10), 44, 30, TX, 0.001, 0, true);
surface(scene, tex.bricks({ base: '#dcb676', mortar: '#a47c44', rows: 9, cols: 4 }, 12, 3.4), 44, 12, TX, 6, -2.4);
const brown = '#5a3a1c';
function glyphs(g, W, H, seed) {                                     // jeroglíficos sencillos pintados
  g.strokeStyle = brown; g.fillStyle = brown; g.lineWidth = 7; g.lineCap = 'round';
  const n = 8;
  for (let i = 0; i < n; i++) {
    const cx = (i + 0.5) * W / n, cy = H / 2, kind = (i + seed) % 5, s = H * 0.3;
    g.beginPath();
    if (kind === 0) { g.ellipse(cx, cy, s * 0.95, s * 0.5, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, s * 0.22, 0, 7); g.fill(); g.moveTo(cx - s * 0.5, cy + s * 0.5); g.lineTo(cx - s * 0.8, cy + s * 1.1); g.stroke(); }
    else if (kind === 1) { g.ellipse(cx, cy - s * 0.55, s * 0.3, s * 0.42, 0, 0, 7); g.stroke(); g.moveTo(cx, cy - s * 0.1); g.lineTo(cx, cy + s * 1.1); g.moveTo(cx - s * 0.5, cy + s * 0.25); g.lineTo(cx + s * 0.5, cy + s * 0.25); g.stroke(); }
    else if (kind === 2) { for (let j = 0; j < 3; j++) { g.moveTo(cx - s * 0.9, cy - s * 0.4 + j * s * 0.45); g.quadraticCurveTo(cx - s * 0.45, cy - s * 0.75 + j * s * 0.45, cx, cy - s * 0.4 + j * s * 0.45); g.quadraticCurveTo(cx + s * 0.45, cy - s * 0.05 + j * s * 0.45, cx + s * 0.9, cy - s * 0.4 + j * s * 0.45); } g.stroke(); }
    else if (kind === 3) { g.ellipse(cx, cy, s * 0.6, s * 0.38, 0.3, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx + s * 0.5, cy - s * 0.2); g.lineTo(cx + s * 1.0, cy - s * 0.7); g.lineTo(cx + s * 0.85, cy - s * 0.05); g.fill(); g.moveTo(cx - s * 0.2, cy + s * 0.3); g.lineTo(cx - s * 0.3, cy + s * 0.95); g.stroke(); }
    else { g.arc(cx, cy - s * 0.2, s * 0.5, 0, 7); g.stroke(); for (let j = 0; j < 8; j++) { const a = j * PI / 4; g.moveTo(cx + Math.cos(a) * s * 0.65, cy - s * 0.2 + Math.sin(a) * s * 0.65); g.lineTo(cx + Math.cos(a) * s * 0.95, cy - s * 0.2 + Math.sin(a) * s * 0.95); } g.stroke(); }
  }
}
for (let i = -3; i <= 3; i++) picture(scene, 3.2, 0.7, TX + i * 3.2, 3.55, -2.38, (g, W, H) => glyphs(g, W, H, i + 5), 512);
for (let i = -3; i <= 3; i++) picture(scene, 3.2, 0.5, TX + i * 3.2, 0.5, -2.38, (g, W, H) => glyphs(g, W, H, i + 9), 512);
picture(scene, 2.0, 1.4, TX + 0.05, 2.35, -2.38, (g, W, H) => {          // mural: disco solar con rayos y dos símbolos
  g.fillStyle = '#e8c27a'; g.fillRect(0, 0, W, H); g.strokeStyle = brown; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
  const cx = W / 2, cy = H * 0.46; g.fillStyle = '#c8402a'; g.beginPath(); g.arc(cx, cy, H * 0.22, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 8; for (let j = 0; j < 14; j++) { const a = j * PI / 7; g.beginPath(); g.moveTo(cx + Math.cos(a) * H * 0.27, cy + Math.sin(a) * H * 0.27); g.lineTo(cx + Math.cos(a) * H * 0.4, cy + Math.sin(a) * H * 0.4); g.stroke(); }
  g.fillStyle = brown; g.lineWidth = 9; for (const sx of [0.17, 0.83]) { g.beginPath(); g.ellipse(W * sx, H * 0.34, 16, 22, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(W * sx, H * 0.46); g.lineTo(W * sx, H * 0.82); g.moveTo(W * sx - 22, H * 0.58); g.lineTo(W * sx + 22, H * 0.58); g.stroke(); }
}, 512);
// columnas
for (const x of [-2.7, 2.8]) {
  const col = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.33, 3.8, 22), flat(0xe0bd7e)), 0.02); col.position.set(TX + x, 1.9, -1.7); col.castShadow = true; scene.add(col);
  block(scene, 0xc79a52, TX + x - 0.46, TX + x + 0.46, 3.8, 4.1, -1.24, -2.16, 0.018); block(scene, 0xc79a52, TX + x - 0.46, TX + x + 0.46, 0, 0.18, -1.24, -2.16, 0.018);
  for (const y of [1.2, 2.6]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.312, 0.312, 0.16, 22), flat(0x2f6fb0)), 0.014); b.position.set(TX + x, y, -1.7); scene.add(b); }
}
// antorchas con llama que titila y resplandor
const glowTex = canvasTex(128, 128, (g, W, H) => { const gr = g.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, W / 2); gr.addColorStop(0, 'rgba(255,190,90,0.85)'); gr.addColorStop(0.5, 'rgba(255,150,50,0.35)'); gr.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
const flames = [];
for (const [x, y] of [[-0.7, 1.45], [1.15, 1.45], [-3.2, 2.4], [3.4, 2.4]]) {
  block(scene, 0x4a3426, TX + x - 0.07, TX + x + 0.07, y - 0.5, y + 0.05, -2.2, -2.34, 0.012);
  const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.5, 10), flat(0x7a4b2a)), 0.014); st.position.set(TX + x, y + 0.15, -2.1); st.rotation.z = 0.12; scene.add(st);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.position.set(TX + x, y + 0.6, -2.3); scene.add(glow);
  const fl = new THREE.Group(); fl.position.set(TX + x + 0.03, y + 0.4, -2.08); scene.add(fl);
  const f1 = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), flat(0xff8a1f)), 0.014); f1.position.y = 0.1; fl.add(f1);
  const f1t = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 12), flat(0xff8a1f)), 0.012); f1t.position.y = 0.26; fl.add(f1t);
  const f2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), basic(0xffe27a)); f2.position.set(0, 0.09, 0.08); fl.add(f2);
  flames.push({ fl, glow, ph: x * 1.3 });
}
// estante con vasijas chicas
block(scene, 0x9a6638, TX - 4.8, TX + 4.8, 1.24, 1.32, -1.9, -2.3, 0.014);
[-3.4, -2.6, -2.1, -1.5, 0.3, 2.0, 3.3].forEach((x, i) => {
  const g = new THREE.Group(); g.position.set(TX + x, 1.32, -2.05); scene.add(g);
  lathe(g, [0xb5654a, 0xc9895a, 0x8f5a3a, 0xd9a441][i % 4], amphoraPts(0.4 + 0.08 * (i % 3), 0.15 + 0.02 * (i % 2)));
});
// tesoro: cofre con monedas y sarcófago dorado
block(scene, 0x7a4b2a, TX - 2.35, TX - 1.55, 0, 0.42, -0.5, -1.2, 0.018); block(scene, 0xd9a441, TX - 2.38, TX - 1.52, 0.42, 0.52, -0.46, -1.24, 0.016);
for (let i = 0; i < 14; i++) { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 14), flat(0xffd23a)), 0.01); m.position.set(TX - 2.15 + (i % 5) * 0.09 - Math.floor(i / 5) * 0.04, 0.56 + Math.floor(i / 5) * 0.02, -0.75 - (i % 3) * 0.12); m.rotation.set(0.2 * (i % 3), 0, 0.3); scene.add(m); }
block(scene, 0xd9a441, TX + 1.9, TX + 3.4, 0, 0.45, -0.6, -1.3, 0.02); block(scene, 0x2f6fb0, TX + 1.9, TX + 3.4, 0.45, 0.52, -0.58, -1.32, 0.016);
{ const mask = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 12), flat(0xe8b83a)), 0.016); mask.scale.set(1, 1.15, 0.6); mask.position.set(TX + 2.1, 0.78, -0.95); scene.add(mask); disc(mask, 0.05, INK, -0.1, 0.07, 0.29, 0.03); disc(mask, 0.05, INK, 0.1, 0.07, 0.29, 0.03); }
// pedestal y la vasija de la miel (grande, centrada)
const JXp = 0.5, JZ = 0.15, PED = 0.55, JH = 0.62, JR = 0.3, JTOP = PED + JH;
block(scene, 0xcaa066, TX + JXp - 0.46, TX + JXp + 0.46, 0, PED, JZ + 0.4, JZ - 0.4, 0.02); block(scene, 0xb08a52, TX + JXp - 0.52, TX + JXp + 0.52, PED - 0.06, PED + 0.02, JZ + 0.46, JZ - 0.46, 0.016);
const mainJar = new THREE.Group(); mainJar.position.set(TX + JXp, PED + 0.02, JZ); scene.add(mainJar);
lathe(mainJar, 0xb5654a, amphoraPts(JH, JR));
{ const band = outlined(new THREE.Mesh(new THREE.CylinderGeometry(JR * 0.99, JR * 0.99, 0.1, 28, 1, true), flat(0x2f6fb0, { side: THREE.DoubleSide })), 0.012); band.position.y = JH * 0.55; mainJar.add(band);
  const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(JR * 0.56, 0.035, 8, 24), flat(0x8f4a32)), 0.012); rim.rotation.x = PI / 2; rim.position.y = JH; mainJar.add(rim); }
const honeySurf = new THREE.Mesh(new THREE.CircleGeometry(JR * 0.5, 24), basic(HONEY)); honeySurf.rotation.x = -PI / 2; honeySurf.position.y = JH - 0.015; mainJar.add(honeySurf);
const mound = outlined(new THREE.Mesh(new THREE.SphereGeometry(JR * 0.46, 20, 10, 0, PI * 2, 0, PI / 2), flat(HONEY)), 0.012); mound.scale.y = 0.4; mound.position.y = JH - 0.02; mainJar.add(mound);
const honeyShine = disc(mainJar, 0.1, 0xffe9a0, -0.1, JH - 0.01, 0.07, 0.05); honeyShine.rotation.x = -PI / 2;
const honeyGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); honeyGlow.position.set(0, JH + 0.35, 0.25); mainJar.add(honeyGlow);
const lid = new THREE.Group(); scene.add(lid);
{ const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(JR * 0.66, JR * 0.6, 0.07, 24), flat(0x8a5a33)), 0.014); lid.add(d);
  const kn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), flat(0x6b3f22)), 0.01); kn.position.y = 0.07; lid.add(kn);
  const seal = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 16), flat(0xc8402a)), 0.01); seal.position.set(0, 0.045, JR * 0.42); lid.add(seal); }
// cuchara con miel
const spoon = new THREE.Group(); scene.add(spoon);
{ rod(spoon, V(0, -0.05, 0), V(0, 0.32, 0), 0.016, 0xc9b48a, 0.01); const b = ell(spoon, HONEY, 0.07, 0.05, 0.035, 0, 0.36, 0, 0.012); b.name = 'bowl'; ell(spoon, 0xffe9a0, 0.03, 0.015, 0.02, -0.02, 0.385, 0.02, 0); }
const drips = Array.from({ length: 3 }, () => ell(scene, HONEY, 0.025, 0.04, 0.025, 0, 0, 0, 0.008));
const streak = ell(scene, HONEY, 0.014, 0.1, 0.014, 0, 0, 0, 0.006);

const arche = makeToon({ shirt: 0xb4924e, hair: 0x3a2a1c, hat: { type: 'fedora', color: 0xcfa55e, band: 0x6b3f22 }, detail: ['collar', 'buttons', 'belt'], trim: 0x6b3f22 }); scene.add(arche.root);
const AX = -0.2, AZ = 0.1;
const MOUTH = V(AX + 0.2, 1.5, AZ + 0.45);

function poseArche(t) {
  const on = t < c[2] || t >= c[9];
  arche.root.visible = on; mainJar.visible = on; lid.visible = on; spoon.visible = on;
  const spoonOn = on;
  drips.forEach(d => { d.visible = false; }); streak.visible = false;
  if (!on) return;
  const final = t >= c[9];
  const hR = v3(), hL = v3(); let mood, wL = 0, wR = 1, face = 0.55, lean = 0;
  const sc = (tt, period, offs = 0) => 0.5 - 0.5 * Math.cos((tt + offs) * period);        // 0..1 sube y baja
  if (!final) {
    if (t < comerT - 0.15) {                                         // saca miel: la cuchara entra y sale de la vasija
      const e = sc(t, 4.4);
      hR.set(lerp(JXp + 0.16, JXp - 0.2, e), lerp(1.2, 1.5, e), 0.42); mood = t < 1.2 ? 'surprised' : 'happy'; hL.set(AX - 0.3, 1.1, 0.3);
    } else if (t < c[1] - 0.25) {                                    // se la lleva a la boca
      const u = smooth(t, comerT - 0.15, comerT + 0.45), e = 1 - smooth(t, c[1] - 0.55, c[1] - 0.2);
      hR.set(lerp(JXp - 0.2, MOUTH.x, u), lerp(1.5, MOUTH.y, u), 0.42 + 0.06 * u); mood = 'happy'; hL.set(AX - 0.3, 1.1, 0.3); lean = 0.1 * e;
    } else {                                                         // duda: se rasca la cabeza
      const u = smooth(t, c[1] - 0.25, c[1] + 0.25), sly = t > verdadT - 0.45;
      hR.set(lerp(MOUTH.x, JXp - 0.1, u) , lerp(MOUTH.y, 1.1, u), 0.45); hL.set(AX - 0.2 + 0.04 * Math.sin(t * 11), 1.78 + 0.03 * Math.sin(t * 13), AZ + 0.32); wL = u;
      if (sly) { hR.set(lerp(JXp - 0.1, JXp + 0.1, smooth(t, verdadT - 0.45, verdadT)), 1.32, 0.45); wL = 1 - smooth(t, verdadT - 0.45, verdadT - 0.15); hL.set(AX - 0.3, 1.1, 0.3); }
      mood = sly ? 'sly' : 'worried';
    }
  } else {
    const open = smooth(t, abrirT - 0.35, abrirT + 0.35), scoop = smooth(t, yT - 0.2, yT + 0.35);
    if (t < abrirT - 0.35) { hR.set(JXp - 0.3, 1.1, 0.5); hL.set(AX + 0.15, 1.1, 0.5); wL = 1; mood = 'sly'; }          // manos a los costados, mirando la vasija cerrada
    else if (t < yT - 0.2) { hR.set(JXp - 0.2, 1.25, 0.5); hL.copy(lid.position).add(V(-0.1, -0.05, 0.1)); wL = 1; mood = 'surprised'; }
    else { const e = sc(t, 4.4, 0); hR.set(lerp(JXp + 0.16, JXp - 0.2, e), lerp(1.2, 1.5, e), 0.42); hL.set(AX - 0.3, 1.1, 0.3); mood = 'happy'; void scoop; }
    wR = 1;
    void open;
  }
  arche.pose(alive({ x: AX, z: AZ, face, squash: breathe(t), blink: blinkAt(t, 0.3), lean, look: V(JXp, 1.2, 2.6), handR: hR, wR, handL: hL, wL: wL || 0.0, mood,
    y: hop(t, comerT, 0.06, 0.3) }, t, 0.7));
  if (!wL) { arche.pose(alive({ x: AX, z: AZ, face, squash: breathe(t), blink: blinkAt(t, 0.3), lean, look: V(JXp, 1.2, 2.6), handR: hR, wR, handL: talk(t, AX, AZ, -1), wL: 0.85, mood, y: hop(t, comerT, 0.06, 0.3) }, t, 0.7)); }
  // la vasija: tapa
  const sealed = final && t < abrirT - 0.25;
  const lidFlight = final ? smooth(t, abrirT - 0.25, abrirT + 0.55) : 1;
  if (!final) { lid.position.set(TX + JXp + 0.75, PED + 0.02 + 0.04, JZ + 0.05); lid.rotation.set(0, 0, 0.05); }
  else if (sealed) { lid.position.set(TX + JXp, PED + 0.02 + JH + 0.03, JZ); lid.rotation.set(0, 0, 0); }
  else { const u = lidFlight; lid.position.set(TX + lerp(JXp, JXp + 0.75, u), PED + 0.06 + lerp(JH + 0.03, 0.02, u) + 0.35 * Math.sin(PI * u), JZ + 0.05 * u); lid.rotation.set(0.2 * Math.sin(PI * u), 0, 0.05 * u); }
  honeySurf.visible = !sealed; honeyShine.visible = !sealed; mound.visible = !sealed;
  honeyGlow.visible = !sealed; honeyGlow.material.opacity = 0.8 + 0.2 * Math.sin(t * 3);
  // cuchara en la mano derecha
  arche.hand(1, T.a); spoon.position.copy(T.a); spoon.rotation.set(0.1, 0, -0.55);
  const showSpoon = !sealed && !(final && t < yT - 0.2) && !(t >= c[1] - 0.25 && t < verdadT - 0.45 && false);
  spoon.visible = showSpoon && spoonOn;
  spoon.getObjectByName('bowl').visible = true;
  if (spoon.visible) {
    spoon.updateMatrixWorld(true); const tip = spoon.localToWorld(T.b.set(0, 0.34, 0));
    const up = tip.y > JTOP + 0.12;
    drips.forEach((d, i) => { const u = (t * 1.3 + i / 3) % 1; d.visible = up; if (!up) return; d.position.set(tip.x + 0.01 * Math.sin(t * 7 + i), tip.y - 0.04 - 0.38 * u * u, tip.z); d.scale.set(0.025, 0.04 * (1 + 0.6 * u), 0.025).multiplyScalar(1 - 0.5 * u); });
    streak.visible = up && tip.x < JXp + 0.2 && tip.x > JXp - 0.2; if (streak.visible) streak.position.set(tip.x, (tip.y + JTOP) / 2 - 0.05, tip.z);
    if (streak.visible) streak.scale.set(0.014, 0.1 * Math.max(0.2, (tip.y - JTOP) / 0.2), 0.014);
  }
}

// =====================================================================================
// COLMENA (x = 40): panal con celdas, abejas, una celda grande con miel
// =====================================================================================
const combTex = canvasTex(2048, 1536, (g, W, H) => {
  g.fillStyle = '#c9822a'; g.fillRect(0, 0, W, H);
  const R = 40, dx = R * Math.sqrt(3), dy = R * 1.5;
  let seed = 21; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let j = -1; j * dy < H + R; j++) for (let i = -1; i * dx < W + dx; i++) {
    const cx = i * dx + (j % 2 ? dx / 2 : 0), cy = j * dy;
    const hexPath = rr => { g.beginPath(); for (let a = 0; a < 6; a++) { const an = PI / 6 + a * PI / 3; const x = cx + rr * Math.cos(an), y = cy + rr * Math.sin(an); a ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
    const kind = r();
    hexPath(R - 2); g.fillStyle = '#8a4f16'; g.fill(); hexPath(R - 8);
    if (kind < 0.2) { g.fillStyle = '#fbe0a0'; g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(cx - 8, cy - 8, 8, 0, 7); g.fill(); }
    else if (kind < 0.7) { const gr = g.createRadialGradient(cx - 6, cy - 6, 2, cx, cy, R); gr.addColorStop(0, '#ffd45a'); gr.addColorStop(1, '#e88a12'); g.fillStyle = gr; g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(cx - 10, cy - 12, 9, 5, -0.6, 0, 7); g.fill(); }
    else { g.fillStyle = '#e8a64a'; g.fill(); hexPath(R - 18); g.fillStyle = '#b8701e'; g.fill(); }
  }
});
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(13, 9.75), new THREE.MeshLambertMaterial({ map: combTex })); m.position.set(BX, 3.9, -0.1); m.receiveShadow = true; scene.add(m); }
block(scene, 0x9a6638, BX - 5, BX + 5, 7.2, 7.7, 0.1, -0.35, 0.025);
// la celda grande (hexágono con miel): ahí se ve la enzima trabajando
const CELL = V(BX + 0.6, 1.3, 0.15);
const cell = new THREE.Group(); cell.position.copy(CELL); cell.scale.setScalar(0.72); scene.add(cell);
{ const hexo = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 6), flat(0xa86a1c)), 0.02); hexo.rotation.x = PI / 2; hexo.rotation.y = PI / 6; cell.add(hexo);
  const hexi = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 6), basic(HONEY)); hexi.rotation.x = PI / 2; hexi.rotation.y = PI / 6; hexi.position.z = 0.16; cell.add(hexi);
  const sh = disc(cell, 0.15, 0xffe9a0, -0.18, 0.2, 0.19, 0.07); sh.rotation.z = 0.5; }
const cellGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); cellGlow.position.set(CELL.x, CELL.y, CELL.z + 0.2); scene.add(cellGlow);
const bubbles = Array.from({ length: 9 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), flat(0xe6faff)), 0.012); m.visible = false; scene.add(m); return m; });
const enzDrop = ell(scene, 0xffe9a0, 0.05, 0.07, 0.05, 0, 0, 0, 0.012);
const hero = makeBee({ s: 1.15 });
const workers = [[BX - 2.0, 4.6, 0.5], [BX + 2.6, 4.2, -0.6], [BX - 1.7, 0.9, 0.6], [BX + 2.9, 1.3, -0.4]].map(([x, y, p], i) => ({ bee: makeBee({ s: 0.7 }), x, y, p, i }));

// =====================================================================================
// ADENTRO DE LA MIEL (x = 80): ámbar, burbujas flotando, microbios
// =====================================================================================
const amberTex = canvasTex(512, 512, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffcb3d'); gr.addColorStop(1, '#e68d12'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(160,80,0,0.18)'; g.lineWidth = 6; const R = 64, dx = R * Math.sqrt(3), dy = R * 1.5;
  for (let j = 0; j * dy < H + R; j++) for (let i = 0; i * dx < W + dx; i++) { const cx = i * dx + (j % 2 ? dx / 2 : 0), cy = j * dy; g.beginPath(); for (let a = 0; a < 6; a++) { const an = PI / 6 + a * PI / 3; g.lineTo(cx + R * Math.cos(an), cy + R * Math.sin(an)); } g.closePath(); g.stroke(); }
  g.fillStyle = 'rgba(255,245,200,0.22)'; for (const [x, y, rr] of [[90, 120, 34], [400, 300, 46], [220, 420, 28], [440, 80, 24], [60, 330, 30]]) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
});
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(44, 12), new THREE.MeshBasicMaterial({ map: amberTex })); m.material.map.wrapS = m.material.map.wrapT = THREE.RepeatWrapping; m.material.map.repeat.set(8, 2.2); m.position.set(MX, 6, -2.2); scene.add(m); }
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), new THREE.MeshLambertMaterial({ color: 0xd9831b })); m.rotation.x = -PI / 2; m.position.set(MX, 0.001, 0); m.receiveShadow = true; scene.add(m); }
const floaters = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + 0.03 * (i % 4), 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.45 })); scene.add(m); return m; });
function makeMicrobe(color, kind) {
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const mat = flat(color);
  const geo = kind === 'rod' ? new THREE.CapsuleGeometry(0.3, 0.34, 6, 18) : new THREE.SphereGeometry(0.42, 24, 16);
  const m = outlined(new THREE.Mesh(geo, mat), 0.022); body.add(m);
  if (kind === 'spiky') for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, sp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 8), mat), 0.012); sp.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42, -0.05); sp.rotation.z = a - PI / 2; body.add(sp); }
  if (kind === 'blob') for (const sd of [-1, 1]) { const ft = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mat), 0.012); ft.position.set(sd * 0.2, -0.4, 0.05); body.add(ft); }
  if (kind === 'rod') { const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, -0.45, 0), V(0.1, -0.62, 0), V(-0.08, -0.78, 0), V(0.06, -0.92, 0)]), 14, 0.022, 6), INK); body.add(tail); }
  const fz = kind === 'rod' ? 0.28 : 0.39, fy = kind === 'rod' ? 0.12 : 0.06;
  const mk = {};
  mk.eyes = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.set(sd * 0.14, fy, fz); body.add(g);
    disc(g, 0.105, INK, 0, 0, 0); disc(g, 0.085, 0xffffff, 0, 0, 0.003); const pu = disc(g, 0.042, INK, 0, 0, 0.006); mk.pu = mk.pu || []; mk.pu.push(pu);
    const x = new THREE.Group(); x.visible = false; g.add(x); for (const a of [PI / 4, -PI / 4]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.035), INK); l.rotation.z = a; l.position.z = 0.01; x.add(l); }
    return { g, x }; });
  mk.smile = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 14, PI), INK); mk.smile.rotation.z = PI; mk.smile.position.set(0, fy - 0.09, fz); body.add(mk.smile);
  mk.frown = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 14, PI), INK); mk.frown.position.set(0, fy - 0.29, fz); body.add(mk.frown);
  mk.o = disc(body, 0.055, INK, 0, fy - 0.2, fz, 0.07);
  const wr = new THREE.Group(); wr.visible = false; body.add(wr);
  for (const [x, y, a] of [[-0.12, 0.28, 0.5], [0.15, 0.22, -0.3], [-0.05, -0.1, 0.1]]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.025), INK); l.position.set(x, y, fz - 0.02); l.rotation.z = a; wr.add(l); }
  const base = new THREE.Color(color), dried = new THREE.Color(0x8a6a3a);
  return { root, body, mat, mk, wr, base, dried,
    pose({ x, y, z = 0, s = 1, dry = 0, mood = 'worried', rot = 0, t = 0 }) {
      root.visible = s > 0.01; root.position.set(x, y, z); root.rotation.z = rot; root.scale.setScalar(Math.max(s, 0.001) * 0.82);
      body.scale.set(1 + 0.08 * dry, 1 - 0.5 * dry, 1); body.position.y = -0.2 * dry * 0.5;
      mat.color.copy(base).lerp(dried, dry); wr.visible = dry > 0.45;
      const x_ = dry > 0.9; mk.eyes.forEach(e => { e.x.visible = x_; e.g.children[1].visible = !x_; e.g.children[2].visible = !x_; });
      mk.smile.visible = mood === 'happy' && !x_; mk.frown.visible = (mood === 'worried' || mood === 'sad') && !x_ || x_; mk.o.visible = mood === 'surprised' && !x_;
      const bl = blinkAt(t, rot + x); mk.eyes.forEach(e => e.g.scale.y = mood === 'surprised' ? 1.15 : Math.max(1 - 0.85 * bl, 0.1));
    } };
}
const mics = [makeMicrobe(0x6fcf5a, 'blob'), makeMicrobe(0xa97ae0, 'spiky'), makeMicrobe(0xf08aa8, 'rod'), makeMicrobe(0x6fcf5a, 'blob'), makeMicrobe(0xa97ae0, 'spiky')];
const waterDrops = Array.from({ length: 12 }, () => { const g = new THREE.Group(); g.visible = false; scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), flat(0x59b8f2)), 0.014); g.add(b);
  const tip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 12), flat(0x59b8f2)), 0.012); tip.position.y = 0.1; g.add(tip); return g; });
const acidDrops = Array.from({ length: 10 }, () => { const g = new THREE.Group(); g.visible = false; scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), flat(0xb9e233)), 0.014); g.add(b);
  const tip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.13, 12), flat(0xb9e233)), 0.012); tip.position.y = 0.11; g.add(tip); return g; });
const phSign = k.sign('pH ≈ 4', 1.0, 0.46, { bg: '#d9f26a' }); phSign.visible = false; scene.add(phSign);
const hiss = k.puffs(5);
const sweat = [0, 1].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });

// =====================================================================================
// COCINA (x = 120): azulejos, ventana con lluvia, mesada, frasco abierto y frasco cristalizado
// =====================================================================================
surface(scene, tex.tiles({ base: '#eef3ec', line: '#b9c7c0', n: 5 }, 14, 5), 44, 12, KX, 6, -2.2);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527' }, 10, 7), 44, 30, KX, 0.001, 0, true);
block(scene, 0x9a6a3d, KX - 4, KX + 4, 1.95, 2.0, -1.95, -2.2, 0.012);
// ventana con lluvia
const WINC = V(KX - 0.25, 2.55, -2.17);
{ block(scene, 0x7a4b2a, WINC.x - 0.78, WINC.x + 0.78, WINC.y - 0.62, WINC.y + 0.62, -2.18, -2.22, 0.02);
  const sk = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 1.1), basic(0x8fa6b8)); sk.position.set(WINC.x, WINC.y, -2.15); scene.add(sk);
  block(scene, 0x7a4b2a, WINC.x - 0.02, WINC.x + 0.02, WINC.y - 0.55, WINC.y + 0.55, -2.14, -2.16, 0.01); }
const rain = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.14), new THREE.MeshBasicMaterial({ color: 0xe9f4ff, transparent: true, opacity: 0.8 })); m.position.z = -2.13; scene.add(m); return m; });
// mesada
const CT = 0.92; block(scene, 0xc9a06a, KX + 0.7, KX + 3.5, 0, CT, 0.5, -1.1, 0.02); block(scene, 0x8f6a42, KX + 0.65, KX + 3.55, CT, CT + 0.06, 0.55, -1.15, 0.016);
// estante con frascos de fondo
[0.2, 1.0, 1.7].forEach((x, i) => { const g = new THREE.Group(); g.position.set(KX + x - 2.2, 2.0, -2.0); scene.add(g); lathe(g, [0xd9a441, 0x9ac0d8, 0xc86a4a][i], amphoraPts(0.38, 0.14)); });
function makeJar(honeyColor, crystal) {
  const g = new THREE.Group(); scene.add(g);
  const H = 0.5, R = 0.22;
  const honey = outlined(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.93, R * 0.93, H * 0.8, 24), flat(honeyColor)), 0.012); honey.position.y = H * 0.42; g.add(honey);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = H / 2; g.add(glass);
  const rimm = outlined(new THREE.Mesh(new THREE.TorusGeometry(R, 0.022, 8, 24), flat(0xe6f3fb)), 0.01); rimm.rotation.x = PI / 2; rimm.position.y = H; g.add(rimm);
  const top = new THREE.Mesh(new THREE.CircleGeometry(R * 0.93, 24), basic(crystal ? 0xf6dc94 : honeyColor)); top.rotation.x = -PI / 2; top.position.y = H * 0.82 + 0.001; g.add(top);
  const label = k.sign(crystal ? 'MIEL' : 'MIEL', 0.26, 0.15, { bg: '#fff6d8' }); label.position.set(0, H * 0.4, R * 0.94 + 0.005); g.add(label);
  if (crystal) { const r = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); for (let i = 0; i < 26; i++) { const a = r() * PI * 2, rr = Math.sqrt(r()) * R * 0.88; const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.018 + 0.016 * r(), 0), basic(r() < 0.5 ? 0xfff2c4 : 0xf8e3a0)); cr.position.set(Math.cos(a) * rr, H * 0.83 + 0.012, Math.sin(a) * rr); cr.rotation.set(r() * 3, r() * 3, 0); g.add(cr); }
    for (let i = 0; i < 14; i++) { const a = r() * PI * 2, hh = 0.1 + r() * 0.32; const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.02 + 0.015 * r(), 0), basic(0xfff2c4)); cr.position.set(Math.cos(a) * R * 0.95, hh, Math.sin(a) * R * 0.95); if (Math.sin(a) > 0.1) g.add(cr); } }
  const lidJ = new THREE.Group(); scene.add(lidJ); const ld = outlined(new THREE.Mesh(new THREE.CylinderGeometry(R * 1.02, R * 1.02, 0.06, 24), flat(0xc8402a)), 0.012); lidJ.add(ld);
  return { g, honey, top, lidJ, H, R };
}
const jarA = makeJar(HONEY, false), jarB = makeJar(0xe9c36a, true);
const foam = Array.from({ length: 12 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05 + 0.02 * (i % 3), 12, 8), flat(0xfff0c2)), 0.01); m.visible = false; scene.add(m); return m; });
const humid = Array.from({ length: 8 }, () => { const g = new THREE.Group(); g.visible = false; scene.add(g);
  g.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), flat(0x59b8f2)), 0.012)); const tip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.047, 0.09, 12), flat(0x59b8f2)), 0.01); tip.position.y = 0.08; g.add(tip); return g; });
const JKX = KX + 1.2, JKZ = 0.0;
const cook = makeToon({ shirt: 0xe9e4d4, hair: 0x6b4a2a, detail: ['apron', 'collar'], trim: 0xffffff }); scene.add(cook.root);
const CKX = KX + 0.0;
const specks = Array.from({ length: 10 }, () => k.glyph('✦', '#fff1a8', 0.2));
const spoonK = new THREE.Group(); scene.add(spoonK);
{ rod(spoonK, V(0, -0.05, 0), V(0, 0.3, 0), 0.015, 0xc9ced6, 0.01); ell(spoonK, 0xc9ced6, 0.06, 0.045, 0.03, 0, 0.33, 0, 0.01); const hb = ell(spoonK, 0xf0d27a, 0.04, 0.02, 0.025, 0, 0.345, 0.01, 0); }
const bang = k.glyph('?', '#ffd23a', 0.5), okM = k.glyph('✓', '#59c36a', 0.55), exc = k.glyph('!', '#ffd23a', 0.5);

// ---------- posar la miel por dentro ----------
const MPOS = [[79.7, 1.5], [80.35, 1.15], [80.7, 1.95]];
function poseHoney(t) {
  const A = t >= c[2] && t < c[3], Bp = t >= c[3] && t < c[4], C = t >= c[4] && t < c[5];
  const wob = (i, a = 0.06) => ({ dx: a * Math.sin(t * 1.6 + i * 2.1), dy: a * Math.sin(t * 2.2 + i * 1.3) });
  mics.forEach((m, i) => {
    let s = 0, mood = 'worried', dry = 0, x = 0, y = 0, rot = 0;
    if (i < 3 && (A || Bp)) {
      const w = wob(i), [bx, by] = MPOS[i];
      const gone = [13.85, 11.95, 14.35][i];                           // cuando ya se secó del todo, se esfuma
      s = popIn(t, c[2] - 0.05 + 0.08 * i, gone, 0.25); x = bx + w.dx; y = by + w.dy; rot = 0.1 * Math.sin(t * 5 + i);
      if (Bp) { const d0 = [12.1, 11.05, 12.9][i], d1 = [13.4, 11.8, 14.0][i]; dry = smooth(t, d0, d1); y -= 0.1 * dry; }
      if (A) mood = i === 1 ? 'surprised' : 'worried'; else mood = dry > 0.7 ? 'sad' : 'worried';
      if (i === 0 && A && t > c[2] + 1.3) mood = 'sad';
    } else if (C && i < 3) {
      const [bx, by] = MPOS[i], dir = i === 0 ? -1 : 1;
      const run = lin(t, aguantaT - 0.2, c[5] - 0.05) ** 2;
      s = popIn(t, c[4] - 0.05 + 0.06 * i, c[5] - 0.05, 0.25); x = bx + dir * 2.0 * run + 0.05 * Math.sin(t * 2 + i); y = by + 0.08 * Math.sin(t * 3 + i) + 0.12 * Math.abs(Math.sin(t * 13 + i)) * run; rot = -dir * 0.25 * run;
      mood = t < acidaT + 0.5 ? 'surprised' : 'worried';
    }
    if (s > 0.01) m.pose({ x, y, z: 0.2 * (i % 2), s, dry, mood, rot, t }); else m.root.visible = false;
  });
  // gotas de agua que se escapan hacia arriba
  waterDrops.forEach((g, i) => {
    const j = i % 3, t0 = aguaT + 0.1 + 0.28 * Math.floor(i / 3) + 0.07 * j, u = (t - t0) / 1.5, on = Bp && u > 0 && u < 1;
    g.visible = on; if (!on) return;
    const [bx, by] = MPOS[j]; g.position.set(bx + (i % 2 ? 0.25 : -0.25) + 0.1 * Math.sin(u * 6 + i), by + 0.3 + 2.0 * u * u * (3 - 2 * u), 0.35); g.scale.setScalar(0.8 * Math.min(1, u * 6) * (1 - prog(u, 0.75, 1)));
  });
  // gotas de ácido que caen y chisporrotean
  acidDrops.forEach((g, i) => {
    const per = 0.9, t0 = c[4] + 0.1 + 0.16 * (i % 5), u = ((t - t0) % per + per) % per / per, on = C && t > t0;
    g.visible = on && u < 0.82; if (!g.visible) return;
    const tx = [79.7, 80.35, 80.7, 80.0, 80.5][i % 5];
    g.position.set(tx + 0.18 * Math.sin(i * 2.3), 4.2 - 3.1 * (u / 0.82) ** 2, 0.4 + 0.05 * (i % 3)); g.scale.setScalar(1);
  });
  hiss(t, c[4] + 0.3, 79.7, 0.4, 1, 1.0); hiss(t, c[4] + 0.75, 80.7, 0.4, -1, 1.5); hiss(t, c[4] + 1.2, 80.35, 0.4, 1, 1.0);
  floaters.forEach((m, i) => { const u = (t * (0.18 + 0.03 * (i % 5)) + i * 0.173) % 1; m.position.set(MX - 3.4 + ((i * 1.37) % 6.8) + 0.2 * Math.sin(t * 1.3 + i), 4.0 * u - 0.1, -0.6 - 0.3 * (i % 3)); m.visible = t >= c[2] - 0.2 && t < c[5]; });
  const ps = popIn(t, c[4] + 0.85, aguantaT - 0.35, 0.3); phSign.visible = ps > 0.01 && C; phSign.scale.setScalar(Math.max(ps, 0.001)); phSign.position.set(MX - 0.05, 2.45 + 0.05 * Math.sin(t * 2.4), 0.7); phSign.rotation.z = 0.05 * Math.sin(t * 1.8);
  sweat.forEach((m, i) => { const on = (Bp && t > c[3] + 0.9 && t < c[4] - 0.2) || (A && t > c[2] + 0.5), u = (t * 1.7 + i / 2) % 1, s = i ? 1 : -1; m.visible = on; if (!on) return; const bx = i ? 80.35 : 79.7, by = i ? 1.15 : 1.5; m.position.set(bx + s * (0.3 + 0.2 * u), by + 0.4 + 0.2 * u - 0.5 * u * u, 0.5); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
}

// ---------- posar la colmena ----------
function poseHive(t) {
  const on = t >= c[5] && t < c[7];
  hero.root.visible = on; workers.forEach(w => w.bee.root.visible = on);
  cell.visible = cellGlow.visible = on; enzDrop.visible = false; bubbles.forEach(b => b.visible = false);
  if (!on) { hero.pose({ sc: 0 }); workers.forEach(w => w.bee.pose({ sc: 0 })); return; }
  workers.forEach(w => { const a = t * (0.5 + 0.1 * w.i) * (w.i % 2 ? 1 : -1) + w.p * 5; w.bee.pose({ t, x: w.x + 0.45 * Math.cos(a), y: w.y + 0.3 * Math.sin(a), z: 0.22, rz: a + (w.i % 2 ? 1 : -1) * PI / 2, ry: -0.4, flap: 0.08, kk: w.i * 1.7, mood: 'neutral' }); });
  // abeja grande: aparece en el centro y después vuela a la celda
  const toCell = smooth(t, c[6] - 0.2, c[6] + 0.55);
  const exit = smooth(t, enzT + 0.5, enzT + 1.1), hx = lerp(BX + 0.35, BX + 0.4, toCell) + 0.2 * exit, hy = 2.12 + 1.8 * exit;
  hero.pose({ t, x: hx + 0.04 * Math.sin(t * 1.9), y: hy + 0.06 * Math.sin(t * 3.1), z: 0.5, ry: lerp(-0.3, -0.75, toCell), rz: lerp(0.0, -0.1, toCell), flap: 1, kk: 0.4, sc: back(lin(t, c[5], c[5] + 0.3)) * (t < enzT + 1.2 ? 1 : 0),
    waggle: 0.15 * win(t, trucoT - 0.3, trucoT + 0.5, 0.2), mood: t < trucoT ? 'happy' : (t < IMP ? 'surprised' : 'happy'), squash: 1 + 0.03 * Math.sin(t * 9) });
  hero.headPos(T.h);
  // la gota de enzima cae a la celda
  const dt = enzT - 0.05, du = (t - dt) / 0.55; enzDrop.visible = du > 0 && du < 1;
  if (enzDrop.visible) enzDrop.position.set(lerp(T.h.x + 0.1, CELL.x - 0.05, easeIO(du)), lerp(T.h.y - 0.1, CELL.y + 0.1, du * du) + 0.1 * Math.sin(PI * du), CELL.z + 0.3);
  // burbujas de agua oxigenada subiendo de la celda
  bubbles.forEach((b, i) => { const t0 = aguaoxT - 0.35 + 0.2 * i, u = (t - t0) / 1.4, vis = u > 0 && u < 1 && t < c[7] - 0.1; b.visible = vis; if (!vis) return;
    b.position.set(CELL.x - 0.3 + 0.075 * ((i * 5) % 9) + 0.07 * Math.sin(u * 9 + i), CELL.y + 0.1 + 1.1 * u, CELL.z + 0.3); b.scale.setScalar(Math.min(1, u * 5) * (1 - prog(u, 0.8, 1)) * (0.8 + 0.5 * ((i * 7) % 3) / 2)); });
  cellGlow.material.opacity = 0.5 + 0.4 * smooth(t, aguaoxT - 0.4, aguaoxT + 0.4);
}

// ---------- posar la cocina ----------
function poseKitchen(t) {
  const on = t >= c[7] && t < c[9];
  cook.root.visible = on; jarA.g.visible = jarB.g.visible = jarA.lidJ.visible = jarB.lidJ.visible = false;
  foam.forEach(m => m.visible = false); humid.forEach(g => g.visible = false); specks.forEach(m => m.visible = false); spoonK.visible = false;
  bang.visible = okM.visible = exc.visible = false;
  // lluvia en la ventana (siempre en movimiento)
  rain.forEach((m, i) => { const u = (t * 1.4 + i * 0.137) % 1; m.position.set(WINC.x - 0.65 + ((i * 0.37) % 1.3), WINC.y + 0.5 - 1.0 * u, -2.13); m.visible = true; });
  if (!on) return;
  const inA = t < c[8], pickT = c[8] + 0.2, putT = vencT - 0.5;
  // frasco abierto: espuma al fermentar
  if (inA) {
    jarA.g.visible = true; jarA.g.position.set(JKX, CT + 0.06, JKZ); jarA.lidJ.visible = true; jarA.lidJ.position.set(JKX + 0.5, CT + 0.09, JKZ + 0.1); jarA.lidJ.rotation.z = 0.3;
    const f = smooth(t, fermT - 0.2, fermT + 1.2);
    jarA.honey.scale.y = 1 + 0.12 * f;
    foam.forEach((m, i) => { const u = (t * 0.9 + i * 0.13) % 1, on2 = t > fermT - 0.25; m.visible = on2; if (!on2) return;
      const ang = i * 2.4, rr = 0.15 * ((i % 3) / 2 + 0.3);
      m.position.set(JKX + Math.cos(ang) * rr * (i > 7 ? 1.35 : 0.8), CT + 0.06 + jarA.H * (0.8 + 0.1 * f) + (i > 7 ? 0.0 : 0.25 * u), JKZ + Math.sin(ang) * rr * 0.8 + (i > 7 ? 0.1 : 0)); m.scale.setScalar((i > 7 ? 1.1 : 1 - 0.3 * u) * smooth(t, fermT - 0.25, fermT + 0.25)); });
    humid.forEach((g, i) => { const t0 = humedT - 0.45 + 0.17 * i, u = (t - t0) / 1.1, vis = u > 0 && u < 1; g.visible = vis; if (!vis) return;
      g.position.set(lerp(WINC.x + 0.5 - 0.1 * i, JKX, easeIO(u)), lerp(WINC.y - 0.4, CT + jarA.H + 0.15, u) + 0.35 * Math.sin(PI * u) * (i % 2 ? 1 : -0.2), lerp(-1.6, JKZ, u)); g.scale.setScalar(Math.min(1, u * 4) * (1 - prog(u, 0.88, 1))); });
  }
  // la cocinera
  let hR = v3(), hL = v3(), mood = 'neutral', face = 0.55, lean = 0, look = V(JKX, 1.1, 2.8);
  const jarPos = V(JKX, CT + 0.35, JKZ + 0.05);
  if (inA) {
    hR.set(CKX + 0.32, 1.12, 0.32); hL.set(CKX - 0.25, 1.0, 0.3);
    mood = t < humedT ? 'worried' : (t < fermT ? 'worried' : 'surprised'); lean = 0.12 * smooth(t, fermT, fermT + 0.5);
    bang.visible = false;
    if (t > fermT) { k.glyphAt(exc, V(CKX, 1.65, 0), 0.05, 0.62, popIn(t, fermT + 0.1, c[8] - 0.1), 0.1 * Math.sin(t * 7)); }
  } else {
    // agarra el frasco duro, lo mira, lo prueba y está bien
    const pick = smooth(t, pickT, pickT + 0.5), hold = t < putT;
    const heldPos = V(CKX + 0.5, 1.2 + 0.04 * Math.sin(t * 3), 0.5);
    const place = smooth(t, putT, putT + 0.4);
    const taste = win(t, vencT - 0.55, vencT + 0.35, 0.2);
    hR.set(lerp(CKX + 0.52, heldPos.x, 1), lerp(1.1, heldPos.y, pick), 0.4 + 0.15 * pick);
    hL.set(CKX - 0.25 + 0.5 * taste, 1.0 + 0.45 * taste, 0.3 + 0.2 * taste);
    mood = t < vencT - 0.5 ? 'surprised' : 'happy'; look = V(CKX + 0.55, 1.35, 2.8);
    jarB.g.visible = true; jarB.lidJ.visible = true;
    const jp = V(lerp(heldPos.x, JKX, place), lerp(heldPos.y - 0.3, CT + 0.06, place), lerp(0.5, JKZ, place));
    const fromShelf = 1 - pick; const jpS = V(lerp(JKX + 0.7, jp.x, 1 - fromShelf), lerp(CT + 0.06, jp.y, 1 - fromShelf), lerp(JKZ, jp.z, 1 - fromShelf));
    jarB.g.position.copy(jpS); jarB.g.rotation.z = -0.1 * pick * (1 - place);
    jarB.lidJ.position.set(KX + 2.4, CT + 0.09, JKZ + 0.15); jarB.lidJ.rotation.z = 0.2;
    spoonK.visible = taste > 0.05 || (t > cristT + 0.2 && t < vencT + 0.6);
    if (spoonK.visible) { cook.hand(0, spoonK.position); spoonK.rotation.set(0, 0, -0.6); }
    if (t > vencT - 0.05) k.glyphAt(okM, V(CKX, 1.65, 0), 0.05, 0.62, popIn(t, vencT, azucT + 1.2), 0.0);
    specks.forEach((m, i) => { const kk0 = popIn(t, cristT, c[9] - 0.3) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); k.glyphAt(m, jarB.g.position, [-0.4, 0.4, -0.3, 0.3, 0, 0.15, -0.2, 0.5, -0.5, 0.05][i] * 0.7, [0.55, 0.62, 0.25, 0.3, 0.8, 0.45, 0.7, 0.05, 0.1, 0.35][i], Math.max(kk0, 0) * (cristT < t ? 1 : 0), t * 1.5 + i); });
  }
  cook.pose(alive({ x: CKX, z: 0.1, face, lean, squash: breathe(t, 1), blink: blinkAt(t, 0.9), look, handR: hR, wR: 1, handL: hL, wL: 1, mood, y: hop(t, c[8] + 0.1, 0.06, 0.3) + hop(t, vencT, 0.1, 0.35) }, t, 2.3));
  if (!inA) { cook.hand(1, T.a); /* el frasco se sostiene con la mano derecha mientras lo agarra */ if (t < putT && t > pickT + 0.3) { jarB.g.position.set(T.a.x + 0.02, T.a.y - 0.05, T.a.z + 0.05); } }
}

// ---------- cámara ----------
const GEN = [TX + 0.1, 1.25, 4.8];
k.shots([
  { t: 0, pos: GEN, look: [0.1, 1.1, 0] },
  { t: 1.6, pos: [0.1, 1.5, 3.8], look: [0.1, 1.25, 0] },
  { t: comerT - 0.6, pos: [-0.1, 0.45, 3.6], look: [-0.1, 1.45, 0] },
  { t: c[1], pos: [-0.1, 1.3, 4.3], look: [-0.1, 1.2, 0] },
  { t: raroT - 0.35, pos: [0.2, 1.35, 3.4], look: [0.2, 1.2, 0] },
  { t: 7.0, pos: [-0.1, 1.6, 3.5], look: [-0.1, 1.5, 0] },
  { t: c[2], pos: [MX + 0.2, 1.6, 5.4], look: [MX + 0.2, 1.5, 0], cut: true },
  { t: microT - 0.3, pos: [MX + 0.2, 1.65, 4.4], look: [MX + 0.2, 1.6, 0] },
  { t: c[3], pos: [MX + 0.2, 1.8, 5.2], look: [MX + 0.2, 1.65, 0] },
  { t: 12.2, pos: [MX - 0.25, 1.55, 3.0], look: [MX - 0.25, 1.5, 0] },
  { t: secaT - 0.6, pos: [MX + 0.2, 1.65, 4.6], look: [MX + 0.2, 1.6, 0] },
  { t: c[4], pos: [MX + 0.2, 2.0, 5.6], look: [MX + 0.2, 1.55, 0] },
  { t: acidaT + 0.2, pos: [MX + 0.2, 2.1, 4.4], look: [MX + 0.2, 1.95, 0] },
  { t: aguantaT - 0.4, pos: [MX + 0.2, 1.3, 6.0], look: [MX + 0.2, 1.5, 0] },
  { t: c[5], pos: [BX + 0.4, 2.0, 5.4], look: [BX + 0.4, 1.9, 0], cut: true },
  { t: trucoT - 0.4, pos: [BX + 0.35, 2.2, 3.4], look: [BX + 0.35, 2.15, 0] },
  { t: c[6], pos: [BX + 0.45, 2.0, 4.6], look: [BX + 0.45, 1.9, 0] },
  { t: enzT + 0.2, pos: [BX + 0.5, 1.9, 3.9], look: [BX + 0.5, 1.8, 0] },
  { t: aguaoxT - 0.4, pos: [BX + 0.6, 1.45, 2.9], look: [BX + 0.6, 1.4, 0] },
  { t: oxigT - 0.1, pos: [BX + 0.5, 1.75, 5.2], look: [BX + 0.5, 1.75, 0] },
  { t: c[7], pos: [KX + 0.55, 1.5, 5.4], look: [KX + 0.55, 1.3, 0], cut: true },
  { t: humedT - 0.1, pos: [KX + 1.2, 1.5, 2.8], look: [KX + 1.2, 1.2, 0] },
  { t: fermT - 0.1, pos: [KX + 1.15, 0.75, 3.3], look: [KX + 1.15, 1.45, 0] },
  { t: c[8], pos: [KX + 0.35, 1.45, 4.5], look: [KX + 0.35, 1.3, 0] },
  { t: cristT - 0.15, pos: [KX + 0.25, 1.5, 3.5], look: [KX + 0.25, 1.35, 0] },
  { t: vencT - 0.5, pos: [KX + 0.6, 1.55, 5.4], look: [KX + 0.6, 1.35, 0] },
  { t: azucT - 0.2, pos: [KX + 1.25, 1.4, 2.9], look: [KX + 1.25, 1.15, 0] },
  { t: c[9], pos: GEN, look: [0.1, 1.1, 0], cut: true },
  { t: c[9] + 1.35, pos: [-0.02, 1.5, 3.8], look: [-0.02, 1.25, 0] },
  { t: abrirT - 0.3, pos: [-0.05, 0.5, 3.8], look: [0.05, 1.4, 0] },
  { t: yT - 0.15, pos: [-0.1, 1.5, 3.2], look: [-0.1, 1.4, 0] },
  { t: yT + 0.55, pos: GEN, look: [0.1, 1.1, 0] },
]);

// ---------- carteles ----------
tag({ text: 'TUMBA EGIPCIA', big: true, off: BIG, from: -0.4, to: comerT - 1.0 });
tag({ text: '¿SE PODÍA COMER?', big: true, off: BIG, from: comerT - 0.95, to: c[1] - 0.1 });
tag({ text: 'NUNCA SE COMPROBÓ', big: true, off: BIG, from: nuncaT, to: c[2] - 0.1 });
tag({ text: 'ADENTRO DE LA MIEL', big: true, off: BIG, from: c[2] + 0.05, to: c[3] - 0.1 });
tag({ text: 'POCA AGUA: 17 %', big: true, off: BIG, from: aguaT - 0.1, to: c[4] - 0.1 });
tag({ text: 'MUY ÁCIDA', big: true, off: BIG, from: acidaT - 0.2, to: c[5] - 0.1 });
tag({ text: 'LAS ABEJAS', big: true, off: BIG, from: c[5] + 0.05, to: c[6] - 0.1 });
tag({ text: 'ENZIMA', big: true, off: BIG, from: IMP, to: aguaoxT - 0.1 });
tag({ text: 'AGUA OXIGENADA', big: true, off: BIG, from: aguaoxT - 0.05, to: c[7] - 0.1 });
tag({ text: 'HUMEDAD', big: true, off: BIG, from: c[7] + 0.05, to: fermT - 0.15 });
tag({ text: 'FERMENTA', big: true, off: BIG, from: fermT - 0.1, to: c[8] - 0.1 });
tag({ text: 'CRISTALES', big: true, off: BIG, from: c[8] + 0.05, to: vencT - 0.55 });
tag({ text: 'NO ESTÁ VENCIDA', big: true, off: BIG, from: vencT - 0.5, to: azucT - 0.15 });
tag({ text: 'SOLO AZÚCAR', big: true, off: BIG, from: azucT - 0.1, to: c[9] - 0.1 });
tag({ text: 'SIGLOS DESPUÉS', big: true, off: BIG, from: c[9] + 0.05, to: yT - 0.2 });
tag({ text: 'SIGUE SIENDO MIEL', big: true, off: BIG, from: yT - 0.15, to: END + 1 });
tag({ text: 'Microbio', at: () => mics[1].root.position, off: [-170, -260], from: microT - 0.2, to: vivirT });
tag({ text: 'H₂O₂', at: () => CELL, off: [-230, 190], from: aguaoxT + 0.3, to: c[7] - 0.2 });

// ---------- sonidos ----------
sfx(0.05, 'boom', 0.5); sfx(0.3, 'puff', 0.4);
sfx(comerT + 0.1, 'pop', 0.5);
sfx(c[2], 'whoosh', 0.5);
sfx(aguaT, 'splash', 0.4); sfx(secaT, 'pop', 0.6);
sfx(c[4] + 0.3, 'hiss', 0.5); sfx(c[4] + 1.2, 'hiss', 0.4);
sfx(IMP, 'riser_to', 1); sfx(IMP, 'boom', 0.5);
sfx(enzT + 0.1, 'tap', 0.6); sfx(aguaoxT, 'pop', 0.5);
sfx(fermT, 'puff', 0.5);
sfx(vencT, 'pop', 0.6);
sfx(abrirT, 'thud', 0.6);

// ---------- cuadro ----------
k.follow(t => t < c[2] ? T.h : t < c[5] ? V(MX, 1.8, 0) : t < c[7] ? hero.headPos(T.r) : t < c[9] ? V(KX + 0.3, 1.3, 0) : T.h);
k.run(t => {
  flames.forEach(f => { const s = 1 + 0.12 * Math.sin(t * 9 + f.ph) + 0.06 * Math.sin(t * 17 + f.ph * 2); f.fl.scale.set(1 - 0.05 * (s - 1), s, 1); f.glow.material.opacity = 0.85 + 0.12 * Math.sin(t * 5 + f.ph); });
  poseArche(t); arche.head.getWorldPosition(T.h);
  poseHoney(t); poseHive(t); poseKitchen(t);
});
