// Episodio: por qué los gatos casi siempre caen de pie (canal En 60 Segundos).
// Decorados lado a lado en x: LIVING (0: biblioteca, almohadón, ventana, alfombra) y ESTUDIO de cámara lenta (40).
// El gato está armado con primitivas: la columna son tres piezas (atrás / medio / adelante) que giran por separado.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, blinkAt, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, painting } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('gatos');
const { scene, c, at, END, sfx, tag, BIG } = k;
const SX = 40;                                   // estudio de cámara lenta
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const v3 = () => new THREE.Vector3();
const easeIn = u => clamp01(u) ** 2;

// ---------- tiempos ----------
// El arranque se reescribió (3 frases nuevas, 2-dic) y la animación del resto sigue en "tiempo viejo": todo lo que está
// abajo (poses, objetos) usa el reloj viejo `t`; W() pasa de viejo a real y Iw() de real a viejo (tramos lineales entre frases).
const AO = [1.3, 1.6, 2.95, 4.552, 7.64, 12.144, 16.336, 20.888, 25.824, 29.872, 33.536, 36.744];
const AN = [0, 0.45, 2.8, 3.2, 9.74, 14.94, 19.13, 24.55, 29.48, 33.53, 37.58, 41.424];
const pw = (X, Y, x) => { if (x <= X[0]) return Y[0] + (x - X[0]); const n = X.length; if (x >= X[n - 1]) return Y[n - 1] + (x - X[n - 1]);
  let i = 0; while (X[i + 1] < x) i++; return Y[i] + (Y[i + 1] - Y[i]) * (x - X[i]) / (X[i + 1] - X[i]); };
const W = x => pw(AO, AN, x), Iw = x => pw(AN, AO, x);
const oc = [0, 4.552, 7.64, 12.144, 16.336, 20.888, 25.824, 29.872, 33.536];   // inicio de cada frase en tiempo viejo
const ato = (w, from) => Iw(at(w, W(from)));                                  // palabra -> tiempo viejo
const ENDo = 36.744;
const T1 = oc[1], TL = 24.5, LAND0 = 2.95;       // fin del primer tramo, aterrizaje del estudio, aterrizaje del living
const espT = at('espaldas'), pieT = at('pie');   // reales
const oidoT = Iw(at('escondido')), suelT = Iw(at('suelo', 5.86));
const cabT = ato('cabeza', oc[2]), encT = ato('encogidas', oc[2]);
const estT = ato('estira', oc[3]), atrasT = ato('atras', oc[3]);
const colT = ato('columna', oc[4]), flexT = ato('flexible', oc[4]), clavT = ato('clavicula', oc[4]);
const arqT = ato('arquea', oc[5]), amoT = ato('amortiguan', oc[5]), resT = ato('resortes', oc[5]);
const gatT = ato('gatitos', oc[6]), tresT = ato('tres', oc[6]), sieteT = ato('siete', oc[6]);
const lastT = ato('lastimarse', oc[7]), probT = ato('probarlo', oc[7]);
const giroT = ato('giro', oc[8]), mitT = ato('mitades', oc[8]);

// ---------- piezas ----------
function ell(parent, color, a, b, cc, x, y, z, w = 0.016) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), color.isMaterial ? color : flat(color));
  m.scale.set(a, b, cc); m.position.set(x, y, z); m.castShadow = true;
  if (w) { const h = new THREE.Mesh(m.geometry, HULL); h.scale.set((a + w) / a, (b + w) / b, (cc + w) / cc); m.add(h); }
  parent.add(m); return m;
}
const Yax = new THREE.Vector3(0, 1, 0);
function rod(parent, a, b, r, color, w = 0.014) {
  const d = v3().subVectors(b, a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), color.isMaterial ? color : flat(color));
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.castShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r + w, r + w, len + w, 10), HULL));
  parent.add(m); return m;
}
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const gradPlane = (w, h, x, y, z, stops) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) })); m.position.set(x, y, z); scene.add(m); return m; };

// =====================================================================================
// EL GATO
// =====================================================================================
const FOOT = 0.5;                                  // de la espalda a la planta de la pata (en unidades del gato)
function makeCat({ fur = 0xf59a3a, dark = 0xd9741f, belly = 0xfff1dc, paw = 0xffffff, s = 1, headS = 1, arrows = false } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const bodyG = new THREE.Group(); root.add(bodyG);
  const R = new THREE.Group(), M = new THREE.Group(), F = new THREE.Group(); bodyG.add(R, M, F);
  R.position.set(-0.32, 0, 0); F.position.set(0.3, 0, 0);
  ell(R, fur, 0.27, 0.22, 0.21, 0, 0, 0); ell(M, fur, 0.24, 0.2, 0.19, 0, 0, 0); ell(F, fur, 0.26, 0.23, 0.2, 0, 0, 0);
  ell(M, belly, 0.22, 0.1, 0.17, 0, -0.115, 0, 0); ell(R, belly, 0.2, 0.1, 0.15, 0.02, -0.12, 0, 0); ell(F, belly, 0.2, 0.12, 0.16, 0.05, -0.12, 0, 0);
  for (const [g, x] of [[R, -0.1], [R, 0.07], [M, -0.07], [M, 0.09], [F, -0.04]]) ell(g, dark, 0.03, 0.02, 0.11, x, 0.2 - Math.abs(x) * 0.1, 0, 0);
  const legs = [];
  const mkLeg = (parent, x, z, front) => {
    const g = new THREE.Group(); g.position.set(x, -0.12, z); parent.add(g);
    ell(g, fur, 0.075, 0.19, 0.075, 0, -0.15, 0); ell(g, paw, 0.09, 0.05, 0.1, 0.025, -0.33, 0);
    g.userData = { sd: Math.sign(z), front }; legs.push(g); return g;
  };
  mkLeg(F, 0.05, 0.12, true); mkLeg(F, 0.05, -0.12, true); mkLeg(R, 0.02, 0.13, false); mkLeg(R, 0.02, -0.13, false);
  // cola: siete bolitas que se enroscan
  const tailSegs = Array.from({ length: 7 }, (_, i) => ell(R, i > 4 ? dark : fur, 0.07 - i * 0.0045, 0.07 - i * 0.0045, 0.07 - i * 0.0045, 0, 0, 0, 0.014));
  // cabeza
  const H = new THREE.Group(); H.position.set(0.42, 0.13, 0); H.scale.setScalar(headS); F.add(H);
  ell(H, fur, 0.2, 0.19, 0.24, 0, 0, 0);
  for (const z of [-0.05, 0, 0.05]) ell(H, dark, 0.02, 0.012, 0.015, 0.0, 0.185 - Math.abs(z) * 0.5, z * 1.2, 0);
  ell(H, belly, 0.09, 0.07, 0.1, 0.14, -0.06, 0, 0);
  ell(H, 0xff8fa3, 0.028, 0.02, 0.035, 0.232, -0.02, 0, 0.008);
  const ears = [-1, 1].map(sd => {
    const e = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.2, 4), flat(fur)), 0.016); e.position.set(-0.03, 0.2, sd * 0.125); e.rotation.set(sd * 0.35, 0.78, 0.22); H.add(e);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 4), basic(0xff9fb2)); inner.position.set(0.03, -0.02, 0); e.add(inner);
    return e;
  });
  const eyes = [-1, 1].map(sd => {
    const g = new THREE.Group(); g.position.set(0.176, 0.05, sd * 0.1); g.rotation.y = PI / 2 - sd * 0.35; H.add(g);
    const open = new THREE.Group(); g.add(open);
    disc(open, 0.066, INK, 0, 0, 0, 0.078); disc(open, 0.054, 0xf2c230, 0, 0, 0.001, 0.066);
    const pupil = disc(open, 0.02, INK, 0, 0, 0.002, 0.046); disc(open, 0.014, 0xffffff, 0.02, 0.03, 0.003); disc(open, 0.007, 0xffffff, -0.016, -0.022, 0.003);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 16, PI), INK); arc.position.set(0, -0.012, 0.002); g.add(arc);
    const brow = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.022), INK); brow.position.set(0, 0.1, 0.002); g.add(brow);
    return { g, open, pupil, arc, brow, sd };
  });
  const mouthG = new THREE.Group(); H.add(mouthG);
  const smiles = [-1, 1].map(sd => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0065, 6, 14, PI), INK); m.position.set(0.232, -0.072, sd * 0.022); m.rotation.set(0, PI / 2, PI); mouthG.add(m); return m; });
  const frowns = [-1, 1].map(sd => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0065, 6, 14, PI), INK); m.position.set(0.232, -0.09, sd * 0.02); m.rotation.set(0, PI / 2, 0); mouthG.add(m); return m; });
  const oh = ell(mouthG, 0x3a1520, 0.012, 0.03, 0.026, 0.228, -0.09, 0, 0.006);
  const grin = ell(mouthG, 0x3a1520, 0.012, 0.036, 0.05, 0.226, -0.085, 0, 0.006); { const tg = ell(grin, 0xff8fa3, 0.5, 0.35, 0.5, 0.3, -0.5, 0, 0); }
  for (const sd of [-1, 1]) for (const dy of [-0.035, 0, 0.035]) rod(H, V(0.2, -0.045, sd * 0.06), V(0.235, -0.04 + dy, sd * 0.25), 0.0035, INK, 0);
  const band = new THREE.Group(); band.position.set(0.158, 0.13, 0.05); band.rotation.set(0, PI / 2 - 0.15, 0.5); band.visible = false; H.add(band);
  for (const rz of [0, PI / 2]) { const g = new THREE.Group(); g.rotation.z = rz; band.add(g); disc(g, 1, INK, 0, 0, 0, 1).geometry = new THREE.PlaneGeometry(0.19, 0.068); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.05), basic(0xfff8ec)); w.position.z = 0.002; g.add(w); }
  // flechas de giro (una por mitad)
  const arrow = col => {
    const hold = new THREE.Group(); hold.rotation.y = PI / 2; hold.visible = false; root.add(hold);
    const spin = new THREE.Group(); hold.add(spin);
    const arcL = PI * 1.35, r = 0.43;
    const tor = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 36, arcL), basic(col)); const th = new THREE.Mesh(new THREE.TorusGeometry(r, 0.058, 8, 36, arcL), HULL); th.position.z = -0.004; spin.add(th, tor);
    const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 10), basic(col)), 0.02); cone.position.set(r * Math.cos(arcL), r * Math.sin(arcL), 0); cone.rotation.z = arcL; spin.add(cone);
    return { hold, spin };
  };
  const aF = arrows ? arrow(0x2d7be0) : null, aR = arrows ? arrow(0xa24de0) : null;
  const cat = {
    root, H, F, R, ears, s, band,
    ear: (out = v3()) => ears[1].getWorldPosition(out),
    headPos: (out = v3()) => H.getWorldPosition(out),
    chestPos: (out = v3()) => F.getWorldPosition(out),
    pawPos: (out = v3()) => legs[0].children[1].getWorldPosition(out),
    pose({ t = 0, x = 0, y = 0, z = 0, yaw = -0.55, sc = 1, pitch = 0, rollF = 0, rollR = 0, tuckF = 0, tuckR = 0, splayF = 0, splayR = 0, arch = 0, squash = 1,
      mood = 'neutral', nod = 0, look = 0, tail = 0.14, tailAmp = 0.3, flail = 0, wiggle = 0, eyeY = 0, kk = 0, bandage = false, arrowF = 0, arrowR = 0, spinF = 0, spinR = 0, vis = true }) {
      root.visible = vis && sc > 0.01;
      root.position.set(x, y, z); root.rotation.set(0, yaw, 0); root.scale.setScalar(Math.max(sc, 0.001) * s);
      const sq = Math.max(0.45, squash);
      bodyG.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); bodyG.position.y = FOOT * (sq - 1); bodyG.rotation.z = pitch;
      R.position.y = -0.02 * arch; R.rotation.set(rollR, wiggle, 0.25 * arch);
      M.position.y = 0.08 * arch; M.rotation.set((rollR + rollF) / 2, 0, 0);
      F.position.y = -0.01 * arch; F.rotation.set(rollF, 0, -0.25 * arch);
      H.rotation.set(0, look, -nod);
      legs.forEach((g, i) => {
        const { sd, front } = g.userData, tuck = front ? tuckF : tuckR, splay = front ? splayF : splayR, sw = flail * Math.sin(t * 14 + i * 1.7) * 0.45;
        g.rotation.set(-sd * splay * 0.85, 0, (front ? 1.35 : 0.95) * tuck + (front ? 0.15 : -0.25) * splay + sw);
        g.scale.set(1, 1 - 0.38 * tuck + 0.08 * splay, 1);
      });
      let px = -0.2, py = 0.04;
      tailSegs.forEach((m, i) => {
        const phi = 0.3 + tail * (i + 1) + tailAmp * Math.sin(t * 4 - i * 0.7) * (i / 6);
        px += -Math.cos(phi) * 0.1; py += Math.sin(phi) * 0.1; m.position.set(px, py, tailAmp * 0.5 * Math.sin(t * 3 - i) * (i / 6));
      });
      const es = mood === 'surprised' ? 1.22 : mood === 'worried' ? 1.08 : 1, bl = blinkAt(t, kk);
      eyes.forEach(e => {
        e.open.visible = mood !== 'happy'; e.arc.visible = mood === 'happy'; e.brow.visible = mood === 'worried';
        e.brow.rotation.z = e.sd * 0.38; e.g.scale.set(es, es * (e.open.visible ? Math.max(1 - 0.92 * bl, 0.08) : 1), 1);
        e.pupil.position.y = eyeY * 0.02;
      });
      smiles.forEach(m => { m.visible = mood === 'neutral' || mood === 'surprised' && false; }); frowns.forEach(m => { m.visible = mood === 'worried'; });
      oh.visible = mood === 'surprised'; grin.visible = mood === 'happy';
      ears.forEach((e, i) => { e.rotation.z = 0.22 + (mood === 'worried' ? 0.45 : 0) + 0.05 * Math.sin(t * 5 + i * 2); });
      band.visible = bandage;
      for (const [a, on, ang, sp, ox] of [[aF, arrowF, rollF, spinF, 0.3], [aR, arrowR, rollR, spinR, -0.32]]) {
        if (!a) continue; a.hold.visible = on > 0.01; a.hold.position.set(ox, 0, 0); a.hold.scale.setScalar(Math.max(on, 0.001)); a.spin.rotation.z = ang + sp + 1.0;
      }
      root.updateMatrixWorld(true);
    },
  };
  return cat;
}

// =====================================================================================
// LIVING (x = 0)
// =====================================================================================
const BCX0 = -1.95, BCX1 = -0.45, BCTOP = 2.3, CT = 0.46;          // biblioteca y almohadón
surface(scene, tex.planks({ base: '#c98f55', line: '#9c6636' }, 8, 6), 24, 14, 0, 0.001, -1, true);
surface(scene, tex.stripes({ a: '#fbe4c3', b: '#f4d3a8', dot: '#e8bd86', n: 18 }, 8, 1), 24, 9, 0, 4.5, -2.6);
k.plane(scene, INK, 24, 0.05, 0, 0.27, -2.58);
block(scene, 0xfff8ec, -12, 12, 0, 0.26, -2.5, -2.62, 0.016);
surface(scene, tex.stripes({ a: '#7fb7a4', b: '#6aa793', dot: '#bfe3d6', n: 8 }, 3, 1), 3.4, 2.4, 0.5, 0.004, 0.45, true);
k.plane(scene, INK, 3.5, 0.05, 0.5, 0.003, 1.67, true); k.plane(scene, INK, 3.5, 0.05, 0.5, 0.003, -0.77, true);
// biblioteca con libros
{ const wood = 0x8a5a33;
  block(scene, wood, BCX0, BCX0 + 0.08, 0, BCTOP, -1.0, -1.8); block(scene, wood, BCX1 - 0.08, BCX1, 0, BCTOP, -1.0, -1.8);
  block(scene, 0x6b4426, BCX0, BCX1, 0, BCTOP, -1.78, -1.82, 0.01);
  for (const y of [0.04, 0.82, 1.58]) block(scene, wood, BCX0, BCX1, y, y + 0.06, -1.0, -1.8);
  block(scene, 0x9a6638, BCX0 - 0.06, BCX1 + 0.06, BCTOP - 0.08, BCTOP, -0.94, -1.84, 0.02);
  const r = rng(4), cols = [0xc8443a, 0x3b82c4, 0xffd23a, 0x3f8f6b, 0x8a6bbf, 0xe0843a, 0xf4f1e8];
  for (const y0 of [0.1, 0.88, 1.64]) { let x = BCX0 + 0.14; while (x < BCX1 - 0.2) { const w = 0.07 + r() * 0.06, h = 0.4 + r() * 0.22; block(scene, cols[Math.floor(r() * cols.length)], x, x + w, y0, y0 + h, -1.2, -1.7, 0.012); x += w + 0.012 + (r() < 0.12 ? 0.18 : 0); } } }
// planta sobre la biblioteca
const plantG = new THREE.Group(); plantG.position.set(-1.78, BCTOP, -1.45); scene.add(plantG);
block(plantG, 0xc8553d, -0.12, 0.12, 0, 0.26, 0.12, -0.12, 0.014);
const leaves = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(); g.position.y = 0.26; g.rotation.z = (i - 2.5) * 0.28; plantG.add(g); ell(g, [0x4f9a45, 0x63ad4e][i % 2], 0.05, 0.22 + (i % 3) * 0.04, 0.03, 0, 0.2, 0, 0.012); g.userData.i = i; return g; });
// ventana, cuadros, mesita con planta grande
windowPic(scene, 1.7, 1.9, 1.75, 2.2, -2.57, { curtain: '#e07a5f' });
painting(scene, 1.0, 0.75, 0.15, 3.25, -2.57, 2); painting(scene, 0.7, 0.9, -1.2, 3.55, -2.57, 1);
block(scene, 0x9a6638, 2.0, 2.7, 0.7, 0.78, -1.5, -2.2); for (const x of [2.06, 2.64]) for (const z of [-1.55, -2.15]) block(scene, 0x7a4b2a, x - 0.03, x + 0.03, 0, 0.7, z + 0.03, z - 0.03, 0.01);
const bigPlant = new THREE.Group(); bigPlant.position.set(2.35, 0.78, -1.85); scene.add(bigPlant);
block(bigPlant, 0x3b82c4, -0.17, 0.17, 0, 0.3, 0.17, -0.17, 0.014);
const bigLeaves = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(); g.position.y = 0.3; g.rotation.z = (i - 3) * 0.3; g.rotation.x = (i % 2 - 0.5) * 0.4; bigPlant.add(g); ell(g, [0x4f9a45, 0x63ad4e, 0x3f8f5a][i % 3], 0.07, 0.36 + (i % 3) * 0.05, 0.04, 0, 0.3, 0, 0.012); return g; });
// almohadón
function pillow(x, z, col = 0xe8606a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const body = ell(g, col, 0.78, 0.25, 0.62, 0, 0.23, 0); body.castShadow = true;
  disc(body, 0.05, INK, 0, 0.96, 0.0).rotation.x = -PI / 2;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ell(g, 0xffd23a, 0.05, 0.05, 0.05, sx * 0.72, 0.24, sz * 0.5, 0.01);
  for (const s2 of [-1, 1]) for (const zz of [-0.12, 0.12]) { const st = k.plane(g, 0xf7a5aa, 0.34, 0.03, s2 * 0.3, 0.47, zz, true); st.rotation.z = 0; }
  return g;
}
const cushionL = pillow(0.5, 0.05);
// banquitos para los gatitos (aparecen en esa escena)
function stool(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  block(g, 0xb87a45, -0.3, 0.3, 0.9, 1.0, 0.3, -0.3, 0.016);
  for (const sx of [-0.24, 0.24]) for (const sz of [-0.24, 0.24]) block(g, 0x8a5a33, sx - 0.035, sx + 0.035, 0, 0.9, sz + 0.035, sz - 0.035, 0.012);
  return g;
}
const stoolA = stool(-0.8, -0.1), stoolB = stool(1.95, -0.1);
// ovillo
const ball = new THREE.Group(); scene.add(ball);
ell(ball, 0xf07aa8, 0.1, 0.1, 0.1, 0, 0, 0);
for (const [rx, ry] of [[0, 0], [1.1, 0.5], [0.4, 1.3]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.007, 6, 24), basic(0xffd0e2)); t.rotation.set(rx, ry, 0); ball.add(t); }
// mancha de sol en el piso
const sun = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ color: 0xfff6b8, transparent: true, opacity: 0.28, depthWrite: false })); sun.rotation.x = -PI / 2; sun.rotation.z = 0.3; sun.renderOrder = 2; scene.add(sun);
// motas de polvo en el aire (living y estudio)
const motes = Array.from({ length: 40 }, (_, i) => { const m = disc(scene, 0.018 + (i % 4) * 0.005, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }), 0, 0, 0); m.userData = { x0: (i * 0.73) % 5 - 2.5, y0: (i * 1.31) % 5, z: -0.8 + (i % 7) * 0.3, sp: 0.05 + (i % 5) * 0.02, base: i < 20 ? 0 : SX }; return m; });

// =====================================================================================
// ESTUDIO de cámara lenta (x = 40): fondo azul, piso, almohadón, regla, motas
// =====================================================================================
gradPlane(30, 16, SX, 3.5, -5, [[0, '#2a4f8f'], [0.55, '#4f86c6'], [1, '#9cc9ee']]);
surface(scene, tex.tiles({ base: '#e9f0f8', line: '#b9cbe0', n: 4 }, 16, 10), 34, 24, SX, 0.001, 0, true);
const spot = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g, W, H) => { const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false }));
spot.position.set(SX, 3, -3.5); scene.add(spot);
surface(scene, tex.stripes({ a: '#3d70b5', b: '#4d84c8', dot: '#7aa9de', n: 14 }, 6, 1), 30, 14, SX, 4, -4.5);   // fondo con textura: da paralaje cuando la cámara se corre de costado
rod(scene, V(SX - 1.55, 0, -0.6), V(SX - 1.55, 5.2, -0.6), 0.03, 0xdfe7f0, 0.014);
for (let i = 0; i <= 10; i++) k.plane(scene, INK, i % 2 ? 0.16 : 0.3, 0.025, SX - 1.55 + (i % 2 ? 0.1 : 0.17), i * 0.5, -0.57);
const cushionS = pillow(SX, 0);

const cat = makeCat({ s: 0.85, arrows: true });   // el gato grande (living y estudio)
const kitA = makeCat({ fur: 0x9aa3ad, dark: 0x6b7380, belly: 0xf1f1f4, s: 0.5, headS: 1.3 });
const kitB = makeCat({ fur: 0xf3d9a4, dark: 0xd9b06a, belly: 0xfffaf0, s: 0.5, headS: 1.3 });

// ---------- nivel de burbuja (el oído interno) ----------
const level = new THREE.Group(); scene.add(level);
picture(level, 1.05, 0.34, 0, 0, 0, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 28); g.fill();
  g.fillStyle = '#ffd23a'; g.beginPath(); g.roundRect(14, 14, W - 28, H - 28, 20); g.fill();
  g.fillStyle = '#1e1428'; g.beginPath(); g.roundRect(34, H * 0.3, W - 68, H * 0.4, 20); g.fill();
  g.fillStyle = '#e9fbff'; g.beginPath(); g.roundRect(42, H * 0.34, W - 84, H * 0.32, 16); g.fill();
  g.fillStyle = '#1e1428'; for (const x of [W * 0.42, W * 0.58]) g.fillRect(x - 3, H * 0.3, 6, H * 0.4);
}, 420);
const bubbleCol = new THREE.MeshBasicMaterial({ color: 0xff6a5a });
const bubble = new THREE.Group(); level.add(bubble); bubble.position.z = 0.01;
disc(bubble, 0.088, INK, 0, 0, 0, 0.088); disc(bubble, 0.07, bubbleCol, 0, 0, 0.002, 0.07); disc(bubble, 0.02, 0xffffff, -0.02, 0.025, 0.003);
const levelGlow = disc(level, 0.7, new THREE.MeshBasicMaterial({ color: 0x59c36a, transparent: true, opacity: 0.0, depthWrite: false }), 0, 0, -0.01, 0.3);
// anillos de "ping" en el oído
const rings = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 36), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 6; m.visible = false; scene.add(m); return m; });
// flecha "abajo"
const downArrow = new THREE.Group(); scene.add(downArrow);
k.poly(downArrow, [[-0.16, 0.3], [0.16, 0.3], [0.16, -0.05], [0.34, -0.05], [0, -0.42], [-0.34, -0.05], [-0.16, -0.05]], 0xe0302a, 0.04);
// tarjetas: resorte (columna) y hueso (clavícula)
const cardS = new THREE.Group(); scene.add(cardS);
cardS.add(k.sign('', 1.6, 0.95, { bg: '#fffbe6' }));
const springG = new THREE.Group(); springG.position.z = 0.03; cardS.add(springG);
const rings9 = Array.from({ length: 10 }, () => { const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 24), flat(0xff7a1a)), 0.016); r.rotation.set(0, PI / 2 - 1.0, 0); springG.add(r); return r; });
const cardB = new THREE.Group(); scene.add(cardB);
cardB.add(k.sign('', 1.6, 0.95, { bg: '#fffbe6' }));
picture(cardB, 1.2, 0.5, 0, 0, 0.03, (g, W, H) => {
  const bone = (col, lw) => { g.fillStyle = col; g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); g.rect(W * 0.2, H * 0.36, W * 0.6, H * 0.28); g.fill(); for (const [cx, cy] of [[0.16, 0.34], [0.16, 0.66], [0.84, 0.34], [0.84, 0.66]]) { g.beginPath(); g.arc(W * cx, H * cy, H * 0.17, 0, 7); g.fill(); } };
  bone('#1e1428', 22); bone('#ffffff', 0);
}, 384);
// "¡POF!" y compañía
const pofL = k.sign('¡POF!', 0.95, 0.34, { bg: '#fff3a8' }); scene.add(pofL);
const pofS = k.sign('¡POF!', 0.95, 0.34, { bg: '#fff3a8' }); scene.add(pofS);
const pofA = k.sign('¡UF!', 0.8, 0.32, { bg: '#ffd9d0' }); scene.add(pofA);
const pofB = k.sign('¡POF!', 0.8, 0.3, { bg: '#fff3a8' }); scene.add(pofB);
const noSign = new THREE.Group(); scene.add(noSign);
picture(noSign, 0.9, 0.9, 0, 0, 0, (g, W, H) => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W / 2, H / 2, W * 0.46, 0, 7); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.beginPath(); g.arc(W / 2, H / 2, W * 0.46, 0, 7); g.stroke();
  g.fillStyle = '#c8443a'; g.fillRect(W * 0.3, H * 0.14, W * 0.4, H * 0.1);                       // estante
  g.fillStyle = '#1e1428'; g.fillRect(W * 0.34, H * 0.28, W * 0.32, H * 0.3); g.beginPath(); g.moveTo(W * 0.5, H * 0.82); g.lineTo(W * 0.32, H * 0.58); g.lineTo(W * 0.68, H * 0.58); g.fill();
  g.strokeStyle = '#e0302a'; g.lineWidth = 34; g.beginPath(); g.arc(W / 2, H / 2, W * 0.4, 0, 7); g.stroke(); g.beginPath(); g.moveTo(W * 0.2, H * 0.2); g.lineTo(W * 0.8, H * 0.8); g.stroke();
}, 300);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#ffe14a', 0.3));
const dizzy = k.glyph('?', '#ffffff', 0.26), bang = k.glyph('!', '#ff4a3a', 0.5);
const sweat = Array.from({ length: 3 }, () => { const m = ell(scene, 0x7fd0f0, 0.03, 0.045, 0.03, 0, 0, 0, 0.01); m.visible = false; return m; });

const puffL1 = k.puffs(4), puffL2 = k.puffs(4), puffS1 = k.puffs(4), puffS2 = k.puffs(4), puffA1 = k.puffs(3), puffB1 = k.puffs(3), puffB2 = k.puffs(3);

// ---------- ayudas de pose ----------
const T = { head: V(0, 1, 0), ear: V(0, 0, 0), chest: V(0, 0, 0), paw: V(0, 0, 0), tmp: V(0, 0, 0), kA: V(0, 0, 0), kB: V(0, 0, 0), lv: V(0, 0, 0), cs: V(0, 0, 0), cb: V(0, 0, 0) };
const moodOf = (t, list) => { let m = list[0][1]; for (const [t0, name] of list) if (t >= t0) m = name; return m; };
const S_L = 0.85, yTop = BCTOP + FOOT * S_L, yCush = CT + FOOT * S_L;            // altura del centro del gato parado (biblioteca / almohadón)
const yStage = t => t < 20.9 ? lerp(3.4, 2.5, (t - 4.55) / 16.35) : t < TL ? lerp(2.5, CT + FOOT * S_L, easeIn((t - 20.9) / (TL - 20.9))) : CT + FOOT * S_L;

function poseCat(t) {
  let p;
  if (t < T1) {                                                    // 1) el gato en la biblioteca se cae y gira
    const fall = lin(t, 1.5, LAND0), lunge = prog(t, 1.0, 1.45), both = prog(t, 1.45, 1.75);
    let x = lerp(-1.1, -0.7, lunge), y = yTop, z = -1.45;
    if (t >= 1.5) { x = lerp(-0.7, 0.5, fall); z = lerp(-1.45, 0.05, fall); y = lerp(yTop, yCush, fall * fall); }
    if (t >= LAND0) { x = 0.5; z = 0.05; y = yCush + hop(t, 3.55, 0.12, 0.4); }
    const spl = prog(t, 1.5, 1.7) * (1 - prog(t, 1.95, 2.1)) * 0.7;
    p = { x, y, z, yaw: lerp(-0.55, -1.0, prog(t, 3.3, 3.9)), pitch: -0.3 * lunge * (1 - prog(t, 1.5, 1.75)), nod: 0.4 * prog(t, 0.3, 0.7) * (1 - prog(t, 1.5, 1.7)),
      rollF: PI * both * (1 - prog(t, 2.0, 2.45)), rollR: PI * both * (1 - prog(t, 2.4, 2.85)),
      tuckF: prog(t, 2.0, 2.2) * (1 - prog(t, 2.5, 2.7)) + 0.45 * lunge * (1 - both), tuckR: prog(t, 2.4, 2.6) * (1 - prog(t, 2.8, 2.95)),
      splayF: Math.max(spl, prog(t, 2.6, 2.9) * (1 - prog(t, 3.0, 3.4))), splayR: Math.max(spl, prog(t, 2.85, 2.95) * (1 - prog(t, 3.0, 3.4))),
      arch: 0.9 * prog(t, 2.6, 2.9) * (1 - prog(t, 3.0, 3.5)), squash: settle(t, LAND0, 0.28), flail: spl > 0.05 ? 0.8 : 0,
      wiggle: 0.14 * Math.sin(t * 26) * win(t, 0.7, 1.25, 0.15), tailAmp: t > 1.5 && t < LAND0 ? 0.7 : 0.35,
      mood: moodOf(t, [[0, 'neutral'], [1.0, 'surprised'], [1.5, 'worried'], [2.1, 'neutral'], [2.95, 'surprised'], [3.5, 'happy']]), eyeY: t < 1.45 ? -1 : 0 };
  } else if (t < oc[6]) {                                           // 2) repetición en cámara lenta (estudio)
    const spl = Math.max(prog(t, 7.9, 8.3) * (1 - prog(t, 13.6, 14.0)));
    const landSq = settle(t, TL, 0.28);
    p = { x: SX + 0.05 * Math.sin(t * 0.6), y: yStage(t) + (t < 20.9 ? 0.04 * Math.sin(t * 1.4) : 0), z: 0.1, yaw: -0.55 + 0.12 * Math.sin(t * 0.45),
      rollF: PI * (1 - prog(t, 8.05, 10.35)), rollR: PI * (1 - prog(t, 14.1, 16.1)),
      tuckF: prog(t, 7.7, 8.3) * (1 - prog(t, 12.4, 12.9)), tuckR: prog(t, 13.6, 14.1) * (1 - prog(t, 16.1, 16.6)),
      splayF: Math.max(prog(t, 12.4, 12.9) * (1 - prog(t, 16.3, 16.8)), prog(t, 22.4, 23.0) * (1 - prog(t, TL + 0.2, TL + 0.9))), splayR: Math.max(spl, prog(t, 22.4, 23.0) * (1 - prog(t, TL + 0.2, TL + 0.9))),
      arch: 0.9 * prog(t, 21.4, 22.1) * (1 - prog(t, TL, TL + 0.6)), squash: landSq, tail: 0.14, tailAmp: t > 7.5 && t < 16.5 ? 0.65 : 0.35,
      wiggle: 0.05 * Math.sin(t * 2.3), mood: moodOf(t, [[0, 'neutral'], [4.8, 'surprised'], [7.0, 'worried'], [10.4, 'neutral'], [16.34, 'surprised'], [19, 'neutral'], [23.4, 'worried'], [TL + 0.12, 'happy']]), eyeY: 0 };
    if (t >= TL) p.y += hop(t, TL + 0.9, 0.1, 0.4);
  } else {                                                         // 3) en el living: herido y festejo
    const mood = moodOf(t, [[0, 'worried'], [33.54, 'happy']]);
    p = { x: 0.5, y: yCush + hop(t, 34.4, 0.16, 0.4) + hop(t, giroT, 0.16, 0.4), z: 0.05, yaw: -1.0 + 0.1 * Math.sin(t * 0.8), sc: back(lin(t, 29.87, 30.25)),
      squash: t < 33.54 ? 0.94 + 0.03 * Math.sin(t * 9) * win(t, 29.9, 30.8, 0.2) + 0.02 * Math.sin(t * 2) : settle(t, 33.54, 0.1) * 1.0, mood, wiggle: 0.12 * Math.sin(t * 30) * win(t, 30.0, 30.6, 0.15),
      splayF: 0.15, splayR: 0.15, tail: t < 33.54 ? 0.04 : 0.16, tailAmp: t < 33.54 ? 0.1 : 0.5, bandage: t > 30.5, nod: t < 33.54 ? 0.25 : 0,
      arrowF: popIn(t, giroT - 0.4, ENDo + 2), arrowR: popIn(t, giroT - 0.4, ENDo + 2), spinF: t * 2.2, spinR: -t * 2.2, kk: 0.3 };
    if (t < 29.87) p.sc = 0;
  }
  cat.pose({ t, kk: 0.3, ...p });
  cat.headPos(T.head); cat.ear(T.ear); cat.chestPos(T.chest); cat.pawPos(T.paw);
  const st = t >= T1 && t < oc[6];
  // flechas de giro en el estudio
  if (st) {
    const aF = win(t, 7.9, 10.6, 0.3), aR = win(t, 13.9, 16.4, 0.3);
    cat.pose({ t, kk: 0.3, ...p, arrowF: aF, arrowR: aR, spinF: 0, spinR: 0 });
    cat.headPos(T.head); cat.ear(T.ear); cat.chestPos(T.chest); cat.pawPos(T.paw);
  }
}

// ---------- gatitos ----------
function poseKittens(t) {
  const on = t >= oc[6] - 0.1 && t < 29.9;
  kitA.root.visible = kitB.root.visible = on;
  const pop = back(lin(t, 25.85, 26.15)) * (1 - prog(t, 29.5, 29.85));
  if (!on) { kitA.pose({ vis: false }); kitB.pose({ vis: false }); return; }
  // A (3 semanas): torpe, cae de espaldas
  { const u = lin(t, 26.45, 27.05), r0 = 2.6 * prog(t, 26.45, 26.62), rr = t < 27.25 ? r0 - 0.35 * prog(t, 26.7, 27.05) : 2.25 * (1 - prog(t, 27.25, 27.95));
    let x = lerp(-0.8, -0.6, prog(t, 26.1, 26.4)), y = 1.0 + FOOT * 0.5, z = -0.1;
    if (t >= 26.45) { x = lerp(-0.6, 0.0, u); y = lerp(1.25, CT + FOOT * 0.5, u * u); z = lerp(-0.1, 0.1, u); }
    if (t >= 27.05) { x = 0.0; z = 0.1; y = CT + FOOT * 0.5; }
    kitA.pose({ t, x, y, z, yaw: -0.55, sc: pop, rollF: rr, rollR: rr, splayF: t > 26.45 && t < 27.9 ? 0.9 : 0, splayR: t > 26.45 && t < 27.9 ? 0.9 : 0, flail: t > 26.45 && t < 27.9 ? 1 : 0,
      squash: settle(t, 27.05, 0.22), tailAmp: 0.5, nod: t < 26.45 ? 0.5 * prog(t, 26.1, 26.4) : 0, wiggle: 0.1 * Math.sin(t * 22) * win(t, 26.1, 26.45, 0.1),
      mood: moodOf(t, [[0, 'neutral'], [26.2, 'worried'], [26.5, 'surprised'], [27.1, 'worried'], [27.95, 'neutral'], [28.6, 'happy']]), kk: 0.9 });
  }
  // B (7 semanas): gira en dos mitades y cae de pie
  { const u = lin(t, 28.4, 28.95), both = prog(t, 28.4, 28.55);
    let x = lerp(1.95, 1.75, prog(t, 28.0, 28.35)), y = 1.0 + FOOT * 0.5, z = -0.1;
    if (t >= 28.4) { x = lerp(1.75, 1.25, u); y = lerp(1.25, CT + FOOT * 0.5, u * u); z = lerp(-0.1, 0.1, u); }
    if (t >= 28.95) { x = 1.25; z = 0.1; y = CT + FOOT * 0.5 + hop(t, 29.3, 0.1, 0.35); }
    kitB.pose({ t, x, y, z, yaw: PI + 0.55, sc: pop, rollF: PI * both * (1 - prog(t, 28.6, 28.8)), rollR: PI * both * (1 - prog(t, 28.7, 28.9)),
      tuckF: prog(t, 28.58, 28.7) * (1 - prog(t, 28.85, 28.95)), tuckR: prog(t, 28.68, 28.8) * (1 - prog(t, 28.88, 28.95)), splayF: prog(t, 28.82, 28.95) * (1 - prog(t, 29.05, 29.4)), splayR: prog(t, 28.9, 28.95) * (1 - prog(t, 29.05, 29.4)),
      arch: 0.8 * prog(t, 28.8, 28.92) * (1 - prog(t, 29.0, 29.3)), squash: settle(t, 28.95, 0.25), tailAmp: 0.5, nod: t < 28.4 ? 0.3 : 0, wiggle: 0.1 * Math.sin(t * 22) * win(t, 28.0, 28.4, 0.1),
      mood: moodOf(t, [[0, 'neutral'], [28.4, 'surprised'], [28.95, 'happy']]), kk: 1.7 });
  }
  kitA.headPos(T.kA); kitB.headPos(T.kB);
}

// ---------- update por cuadro ----------
const kLiving = t => t < T1 || t >= oc[6];
const update0 = t => {
  const stage = t >= T1 && t < oc[6];
  poseCat(t); poseKittens(t);
  // --- living: bola, plantas, sol, almohadón, banquitos ---
  const live = kLiving(t);
  { // ovillo: lo toca el gato (0.7-1.1), rueda al borde, cae, rueda por el piso
    const roll = prog(t, 0.75, 1.15);
    if (t < 1.15) ball.position.set(-0.62 + 0.17 * roll, BCTOP + 0.1 + 0.0, -1.45);
    else if (t < 1.7) { const u = (t - 1.15) / 0.55; ball.position.set(-0.45 + 0.2 * u, BCTOP + 0.1 - (BCTOP + 0.1 - 0.1) * u * u, -1.45 + 0.35 * u); }
    else { const u = prog(t, 1.7, 4.2); ball.position.set(-0.25 + 1.9 * u, 0.1 + Math.max(0, 0.12 * Math.sin(Math.min((t - 1.7) * 6, 9))) * Math.exp(-(t - 1.7)), -1.1 + 1.55 * u); }
    if (t >= oc[6]) ball.position.set(1.45, 0.1, 0.95);
    ball.rotation.z = -t * 5; ball.visible = live;
  }
  leaves.forEach((g, i) => { g.rotation.x = 0.1 * Math.sin(t * 1.4 + i); }); bigLeaves.forEach((g, i) => { g.rotation.x = (i % 2 - 0.5) * 0.4 + 0.07 * Math.sin(t * 1.2 + i * 1.3); });
  sun.position.set(1.0 + 0.15 * Math.sin(t * 0.4), 0.006, -1.2 + 0.1 * Math.cos(t * 0.3)); sun.visible = live;
  const dip = Math.min(settle(t, LAND0, 0.1), settle(t, 27.05, 0.08), settle(t, 28.95, 0.08)); cushionL.scale.y = dip;
  cushionS.scale.y = settle(t, TL, 0.12);
  const sA = popIn(t, oc[6] - 0.15, 29.85); stoolA.scale.setScalar(Math.max(sA, 0.001)); stoolB.scale.setScalar(Math.max(sA, 0.001)); stoolA.visible = stoolB.visible = sA > 0.01;
  motes.forEach(m => { const d = m.userData, u = ((d.y0 + t * d.sp) % 5 + 5) % 5; m.position.set(d.base + d.x0 + 0.2 * Math.sin(t * 0.5 + d.y0), u, d.z); m.visible = d.base ? stage : live; m.material.opacity = 0.5 * Math.sin(PI * u / 5); });
  spot.position.set(SX, yStage(Math.min(Math.max(t, T1), TL)) + 0.2, -3.5);
  // --- gafas de estudio: nivel de burbuja, anillos, flecha abajo ---
  { const lv = popIn(t, oidoT - 0.05, 10.9);
    level.visible = lv > 0.01 && stage; level.scale.setScalar(Math.max(lv, 0.001) * 0.95);
    level.position.set(T.head.x - 0.05, T.head.y + 0.85 + 0.03 * Math.sin(t * 2), T.head.z + 0.25);
    const roll = PI * (1 - prog(t, 8.05, 10.35)), off = (roll / PI) * 0.36;
    bubble.position.x = off + (roll > 0.05 ? 0.02 * Math.sin(t * 9) : 0);
    const ok = roll < 0.12; bubbleCol.color.set(ok ? 0x59c36a : 0xff6a5a); levelGlow.material.opacity = ok ? 0.28 + 0.1 * Math.sin(t * 8) : 0;
    rings.forEach((m, i) => { const age = ((t - oidoT + 0.1) - i * 0.5) % 1.5; const on = stage && t > oidoT - 0.1 && t < 7.7 && age > 0 && age < 1.2; m.visible = on; if (on) { m.position.copy(T.ear); m.position.z += 0.25; m.scale.setScalar(0.12 + 0.55 * age); m.material.opacity = 0.9 * (1 - age / 1.2); } });
    const da = popIn(t, suelT - 0.7, 7.75); downArrow.visible = false && da > 0.01 && stage; downArrow.scale.setScalar(Math.max(da, 0.001) * 0.7); downArrow.position.set(SX + 1.0, T.head.y - 0.95 + 0.07 * Math.sin(t * 6), 0.6);
  }
  { const cs = popIn(t, colT - 0.1, clavT - 0.1), cb = popIn(t, clavT - 0.1, 21.0);
    cardS.visible = cs > 0.01 && stage; cardS.scale.setScalar(Math.max(cs, 0.001) * 0.78); cardS.position.set(SX + 0.22, T.chest.y + 0.95, 0.7); cardS.rotation.z = 0.03 * Math.sin(t * 2);
    cardB.visible = cb > 0.01 && stage; cardB.scale.setScalar(Math.max(cb, 0.001) * 0.78); cardB.position.set(SX + 0.3, T.chest.y + 0.95, 0.7); cardB.rotation.z = 0.03 * Math.sin(t * 2.2);
    const wob = Math.exp(-0.4 * Math.max(0, t - colT)) * Math.sin((t - colT) * 7), sp = 0.115 * (1 + 0.5 * wob);
    rings9.forEach((r, i) => { r.position.x = (i - 4.5) * sp; r.rotation.y = PI / 2 - 1.0; }); springG.rotation.z = 0.12 * wob;
    cardB.children[1].rotation.z = 0.12 * Math.sin(t * 3.2);
    T.cs.set(cardS.position.x, cardS.position.y, 0.75); T.cb.set(cardB.position.x, cardB.position.y, 0.75);
  }
  // --- carteles de golpe ---
  { const x0 = cat.root.position.x;
    const pl = popIn(t, LAND0 + 0.03, LAND0 + 0.75); pofL.visible = pl > 0.01; pofL.scale.setScalar(Math.max(pl, 0.001) * 0.65); pofL.position.set(1.1, 1.0, 0.6); pofL.rotation.z = 0.1;
    const ps = popIn(t, TL + 0.05, TL + 0.95); pofS.visible = ps > 0.01; pofS.scale.setScalar(Math.max(ps, 0.001) * 0.6); pofS.position.set(SX + 0.2, 1.65, 0.6); pofS.rotation.z = -0.1;
    const pa = popIn(t, 27.08, 27.85); pofA.visible = pa > 0.01; pofA.scale.setScalar(Math.max(pa, 0.001) * 0.5); pofA.position.set(0.0, 1.35, 0.7); pofA.rotation.z = -0.08;
    const pb = popIn(t, 28.97, 29.7); pofB.visible = pb > 0.01; pofB.scale.setScalar(Math.max(pb, 0.001) * 0.5); pofB.position.set(1.45, 1.3, 0.7); pofB.rotation.z = 0.08;
    const ns = popIn(t, 31.7, 33.55); noSign.visible = ns > 0.01; noSign.scale.setScalar(Math.max(ns, 0.001) * 0.8); noSign.position.set(1.3, 1.7 + 0.04 * Math.sin(t * 3), 0.5); noSign.rotation.z = 0.05 * Math.sin(t * 2);
  }
  puffL1(t, LAND0, 0.2, 0.2, -1, 0.5); puffL2(t, LAND0, 0.85, 0.2, 1, 0.5);
  puffS1(t, TL, SX - 0.35, 0.3, -1, 0.46); puffS2(t, TL, SX + 0.4, 0.3, 1, 0.46);
  puffA1(t, 27.05, 0.2, 0.3, -1, 0.5); puffB1(t, 28.95, 0.6, 0.3, -1, 0.5); puffB2(t, 28.95, 1.3, 0.3, 1, 0.5);
  // --- chispas, signos, sudor ---
  const lands = [[LAND0 + 0.1, 0.5, 1.5, 3.8], [TL + 0.1, SX + 0.1, 1.6, 26.0], [28.97, 1.0, 1.2, 29.7]];
  sparks.forEach((m, i) => { const [t0, x0, y0, t1] = lands[i % 3], a = i * 1.1 + t * 2, kk = i < 3 ? popIn(t, t0, t1) : (i === 3 ? popIn(t, giroT, ENDo + 2) : popIn(t, mitT - 0.1, ENDo + 2));
    if (i < 3) k.glyphAt(m, T.tmp.set(x0, y0 + 0.3, 0.3), Math.cos(a) * 0.5 * (i === 0 ? 1 : -1), Math.sin(a) * 0.12, kk, t * 3);
    else k.glyphAt(m, T.tmp.set(0.5, 1.7, 0.3), [-0.9, 0.9, 0.0][i - 3] * 1.0, [0.3, 0.2, 0.75][i - 3], kk * 0.8, t * 2 + i); });
  k.glyphAt(dizzy, T.kA, 0.1, 0.55, popIn(t, 27.15, 27.9), 0.2 * Math.sin(t * 8));
  k.glyphAt(bang, T.head, 0.15, 0.7, popIn(t, 30.0, 31.0), 0.12 * Math.sin(t * 9));
  sweat.forEach((m, i) => { const on = t > 30.1 && t < 33.4, u = (t * 1.5 + i / 3) % 1, sd = i % 2 ? 1 : -1; m.visible = on; if (on) { m.position.set(T.head.x + sd * (0.3 + 0.1 * u), T.head.y + 0.25 - 0.45 * u * u, T.head.z + 0.3); m.scale.set(0.03 * (1 - 0.5 * u), 0.045 * (1 - 0.5 * u), 0.03 * (1 - 0.5 * u)); } });
};

// ---------- cámara ----------
// Tomas en tiempo REAL. Arranque (0-9,7 s) hecho a medida; del seg 9,74 en adelante son las de siempre pasadas por W().
const old = (t, o) => ({ ...o, t: W(t) });
// Generador de tomas: alterna general / cara / patas / contrapicado / costado, una nueva cada ~1,7 s.
function gen(t0, t1) {
  const out = []; let i = 0;
  for (let t = t0; t < t1 - 0.5; t += 1.7, i++) {
    const cx = SX + 0.05, cy = yStage(Math.min(Math.max(Iw(t + 0.85), T1), TL)), sd = i % 2 ? 1 : -1;
    const v = [
      { pos: [cx + 0.9 * sd, cy + 0.2, 7.0], look: [cx, cy, 0] },                 // general
      { pos: [cx + 0.7, cy + 0.1, 2.7], look: [cx + 0.4, cy + 0.05, 0] },         // cara
      { pos: [cx - 0.3 * sd, cy - 1.4, 4.6], look: [cx, cy + 0.25, 0] },          // contrapicado
      { pos: [cx + 0.1, cy - 0.45, 2.9], look: [cx + 0.05, cy - 0.3, 0] },        // patas / columna
      { pos: [cx + 1.7 * sd, cy + 0.4, 5.8], look: [cx, cy, 0] },                 // costado
    ][i % 5];
    out.push({ t, ...v });
  }
  return out;
}
function genL(t0, t1) {
  const out = []; let i = 0;
  for (let t = t0; t < t1 - 0.5; t += 1.7, i++) {
    const sd = i % 2 ? 1 : -1;
    const v = [
      { pos: [0.5 + 0.4 * sd, 1.3, 6.0], look: [0.5, 1.25, 0] },
      { pos: [0.85, 1.4, 2.5], look: [0.75, 1.4, 0] },
      { pos: [0.3, 0.2, 4.4], look: [0.5, 1.4, 0] },
      { pos: [0.55, 0.65, 2.9], look: [0.5, 0.6, 0] },
      { pos: [0.5 + 1.5 * sd, 1.5, 5.2], look: [0.5, 1.2, 0] },
    ][i % 5];
    out.push({ t, ...v });
  }
  return out;
}
k.shots([
  // living: el gato en el borde de la biblioteca, cae
  { t: 0, pos: [-0.75, 2.85, 4.4], look: [-0.9, 2.7, 0] },                 // cuadro 0: el gato se tira del borde, el ovillo rueda
  { t: 0.45, pos: [-0.2, 2.1, 7.0], look: [-0.2, 2.1, 0] },                // plano general: cae de espaldas
  { t: 1.4, pos: [0.5, 0.35, 5.4], look: [0.35, 1.8, 0] },                 // contrapicado desde el piso
  { t: 2.1, pos: [0.6, 1.15, 5.6], look: [0.6, 1.0, 0] },                 // detalle del aterrizaje
  // estudio de cámara lenta
  { t: 3.2, pos: [SX + 0.1, 3.5, 6.2], look: [SX + 0.1, 3.4, 0], cut: true },
  { t: 4.4, pos: [SX + 0.2, 3.6, 5.8], look: [SX + 0.2, 3.5, 0] },
  { t: 5.9, pos: [SX - 1.0, 3.3, 6.0], look: [SX + 0.1, 3.3, 0] },
  { t: 7.1, pos: [SX + 0.7, 3.75, 5.4], look: [SX + 0.1, 3.6, 0] },
  { t: 8.4, pos: [SX - 0.9, 3.0, 5.6], look: [SX + 0.2, 3.0, 0] },
  ...gen(9.74, W(17.9)),                                                           // estudio: giro adelante y atrás (cada ~1,7 s, ángulos que cambian de verdad)
  old(17.9, { pos: [SX + 0.1, 3.1, 5.0], look: [SX + 0.1, 3.2, 0] }),           // cartas del resorte y la clavícula
  old(19.55, { pos: [SX + 0.1, 3.05, 5.0], look: [SX + 0.1, 3.1, 0] }),
  ...gen(W(20.9), 29.48),                                                    // se arquea y estira
  // living: gatitos
  old(oc[6], { pos: [0.55, 1.3, 7.4], look: [0.55, 1.0, 0], cut: true }),
  old(26.3, { pos: [-0.3, 1.45, 3.6], look: [-0.3, 1.2, 0] }),
  old(26.95, { pos: [0.15, 0.85, 3.6], look: [0.15, 0.75, 0] }),
  old(27.9, { pos: [0.55, 1.3, 7.2], look: [0.55, 1.0, 0] }),
  old(28.2, { pos: [1.3, 1.4, 3.6], look: [1.3, 1.1, 0] }),
  old(29.1, { pos: [0.7, 0.95, 4.6], look: [0.7, 0.8, 0] }),
  // living: el gato grande (herido, festejo)
  ...genL(33.53, 41.3),
]);
// ---------- carteles (tiempo real; los de más allá del seg 9,7 con W()) ----------
const tg = (o, a, b) => tag({ ...o, from: W(a), to: W(b) });
const pill = o => { Object.assign(o.el.style, { fontSize: '100px', background: 'rgba(30,20,40,0.86)', padding: '6px 34px 10px', borderRadius: '30px' }); return o; };
pill(tag({ text: '¡DE ESPALDAS!', big: true, off: [540, 330], from: -0.3, to: pieT - 0.05 }));      // visible desde el cuadro 0, sobre fondo oscuro
pill(tag({ text: '¡DE PIE!', big: true, off: [540, 330], from: pieT, to: 3.15 }));
tag({ text: 'CÁMARA LENTA', big: true, off: BIG, from: 3.3, to: 5.8 });
tag({ text: 'Oído interno', at: () => T.ear, off: [-140, -200], from: 7.35, to: 9.0 });
tag({ text: '¿DÓNDE ES ABAJO?', big: true, off: [540, 1400], from: 8.7, to: 9.7 });
tg({ text: '1. ADELANTE', big: true, off: [540, 1250] }, 7.9, 10.4);
tg({ text: 'Patas encogidas', at: () => T.paw, off: [30, 260] }, 10.45, 12.1);
tg({ text: 'Patas estiradas', at: () => T.paw, off: [30, 260] }, 12.5, 13.8);
tg({ text: '2. ATRÁS', big: true, off: BIG }, 13.9, 16.3);
tg({ text: 'SE RETUERCE', big: true, off: BIG }, 16.45, 17.9);
tg({ text: 'Columna flexible', at: () => T.cs, off: [0, 260] }, 17.7, 19.4);
tg({ text: 'Clavícula suelta', at: () => T.cb, off: [0, 260] }, 19.6, 20.9);
tg({ text: 'ARQUEA Y ESTIRA', big: true, off: BIG }, 21.55, 23.7);
tg({ text: '¡AMORTIGUA!', big: true, off: BIG }, 23.8, 25.6);
tg({ text: '¡GATITOS!', big: true, off: BIG }, 25.9, 27.3);
tag({ text: '3 SEMANAS', big: true, off: BIG, from: W(tresT) - 0.05, to: W(28.35) });
tg({ text: '7 SEMANAS', big: true, off: BIG }, 28.45, 29.82);
tg({ text: 'Puede lastimarse', at: () => T.head, off: [0, -430] }, 30.3, 32.0);
tg({ text: '¡NO PROBAR!', big: true, off: BIG }, 32.1, 33.5);
tag({ text: 'GIRO EN 2 MITADES', big: true, off: BIG, from: W(giroT) - 0.4, to: END + 1 });

// ---------- sonidos ----------
const sf = (t, n, v) => sfx(W(t), n, v);
sf(1.0, 'tap', 0.5); sf(1.45, 'whoosh', 0.5); sf(LAND0, 'thud', 0.8); sf(LAND0 + 0.02, 'puff', 0.6);
sfx(3.2, 'boom', 0.4);
sfx(10.23, 'riser_to', 0.8);                                                  // arranca la voz del impacto (frase 4)
for (let i = 0; i < 3; i++) sfx(6.8 + i * 0.7, 'tap', 0.4);
sf(8.1, 'tap', 0.6); sf(14.0, 'tap', 0.6);
sf(colT, 'tap', 0.6);
sf(TL - 0.05, 'riser_to', 0.8); sf(TL, 'thud', 0.9); sf(TL + 0.02, 'puff', 0.6);
sf(27.05, 'thud', 0.6); sf(28.95, 'thud', 0.6); sf(28.97, 'pop', 0.5);
sf(giroT, 'boom', 0.4);

k.follow(t => T.head);

const update = tr => update0(Iw(tr));
k.run(update);
