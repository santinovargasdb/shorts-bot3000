// Episodio: por qué los flamencos son rosas (canal En 60 Segundos).
// Decorados lado a lado en x: LAGUNA (0), ZOOLÓGICO (40), NIDOS (80) y BAJO EL AGUA (120).
// El flamenco está armado con primitivas: cuello de 40 bolitas sobre una curva (se dobla para comer
// con el pico dado vuelta o para darle de comer al pichón), patas con el "tobillo" que dobla para atrás
// y un solo material de plumas por ave, así el color pasa de gris/pálido a rosa con la línea de tiempo.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('flamencos');
const { scene, c, at, END, sfx, tag, BIG } = k;
const ZX = 40, NX = 80, WX = 120;                 // zoológico, nidos, bajo el agua
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });

// ---------- tiempos (de las palabras) ----------
const rosasT = at('rosas'), grisT = at('grises'), rosaT = at('rosa', 3), comerT = at('comer');
const pigT = at('pigmentos', c[1]), caroT = at('carotenoides', c[1]), naranjaT = at('naranja', c[1]), zanT = at('zanahoria', c[1]);
const algasT = at('algas', c[2]), fabT = at('fabrican', c[2]), pig2T = at('pigmento', c[2]);
const camT = at('camaroncitos', c[3]), artT = at('artemias', c[3]), comenT = at('comen', c[3]);
const flamT = at('flamenco', c[4]), todoT = at('todo', c[4]), filtT = at('filtrando', c[4]), picoT = at('pico', c[4]), vueltaT = at('vuelta', c[4]);
const higT = at('higado', c[5]), mandaT = at('manda', c[5]), plumT = at('plumas', c[5]);
const aniosT = at('anos', c[6]), rosa2T = at('rosa', c[6]);
const destT = at('destine', c[7]), zooT = at('zoologicos', c[7]), pig3T = at('pigmento', c[7]), comidaT = at('comida', c[7]);
const pichonT = at('pichon', c[8]), lecheT = at('leche', c[8]), bucheT = at('buche', c[8]), padresT = at('padres', c[8]), blancosT = at('blancos', c[8]);
const litT = at('literalmente', c[9]), comeT = at('come', c[9]);
const LAG2 = filtT - 0.05;                          // vuelta a la laguna (el flamenco filtrando)

// ---------- piezas ----------
function ell(parent, color, a, b, cc, x, y, z, w = 0.016) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), color.isMaterial ? color : flat(color));
  m.scale.set(a, b, cc); m.position.set(x, y, z); m.castShadow = true;
  if (w) { const h = new THREE.Mesh(m.geometry, HULL); h.scale.set((a + w) / a, (b + w) / b, (cc + w) / cc); m.add(h); }
  parent.add(m); return m;
}
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
const Yax = V(0, 1, 0);
/** Cilindro con contorno que se estira entre dos puntos cada cuadro (patas). */
function seg(parent, r, mat, w = 0.013) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10), mat); m.castShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r + w, r + w, 1, 10), HULL));
  parent.add(m); const d = V(0, 0, 0);
  m.set = (a, b) => { d.subVectors(b, a); const L = d.length() || 1e-4; m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(Yax, d.multiplyScalar(1 / L)); };
  return m;
}
function canvasTex(w, h, draw, rep = [1, 1]) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep[0] !== 1 || rep[1] !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
}
const gradPlane = (w, h, x, y, z, stops) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) })); m.position.set(x, y, z); scene.add(m); return m; };
/** Ojos de dibujo: abiertos con pupila; arco si está contento; ceja si se preocupa. */
function makeEyes(parent, list, r, iris = 0xffffff) {
  return list.map(([x, y, z, sd]) => {
    const e = new THREE.Group(); e.position.set(x, y, z); e.rotation.y = sd > 0 ? 0 : PI; parent.add(e);
    const open = new THREE.Group(); e.add(open);
    disc(open, r * 1.22, INK, 0, 0, 0); disc(open, r, iris, 0, 0, 0.001);
    const pupil = disc(open, r * 0.52, INK, 0.2 * r * sd, 0, 0.002); disc(open, r * 0.2, 0xffffff, 0.2 * r * sd + r * 0.16, r * 0.2, 0.003);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, r * 0.2, 6, 16, PI), INK); arc.position.z = 0.002; e.add(arc);
    const brow = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.1, r * 0.36), INK); brow.position.set(0, r * 1.65, 0.002); e.add(brow);
    return { e, open, arc, brow, sd };
  });
}
function setEyes(eyes, mood, bl) {
  const es = mood === 'surprised' ? 1.25 : 1;
  for (const o of eyes) {
    o.open.visible = mood !== 'happy'; o.arc.visible = mood === 'happy'; o.brow.visible = mood === 'worried';
    o.brow.rotation.z = 0.4 * o.sd; o.e.scale.set(es, es * (o.open.visible ? Math.max(1 - 0.92 * bl, 0.08) : 1), 1);
  }
}

// ---------- colores de plumas ----------
const GREY = new THREE.Color(0xaaa5b0), PALE = new THREE.Color(0xeee3e4), PINK = new THREE.Color(0xf4769c), WHITE = new THREE.Color(0xf6f1ef);
const pinkness = (u, from = PALE) => new THREE.Color().copy(from).lerp(PINK, clamp01(u));

// =====================================================================================
// EL FLAMENCO
// =====================================================================================
const NECK_N = 40;
const UP = [[0.3, 1.13], [0.62, 1.42], [0.0, 1.74], [0.24, 2.02]];
const FEED = [[0.32, 1.1], [0.85, 1.2], [0.82, 0.45], [0.6, 0.11]];
const BOW = [[0.3, 1.13], [0.66, 1.34], [0.9, 1.0], [0.86, 0.62]];
function makeFlamingo({ s = 1, kk = 0, n = NECK_N } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const g = new THREE.Group(); g.scale.setScalar(s); root.add(g);
  const feather = flat(0xf4769c), wing = flat(0xe9668e), legM = flat(0xee7d9a), beakM = flat(0xf7ece6), black = flat(0x2a2030);
  const bodyG = new THREE.Group(); bodyG.position.set(0, 1.05, 0); g.add(bodyG);
  ell(bodyG, feather, 0.4, 0.24, 0.22, 0, 0, 0, 0.02);
  const tail = ell(bodyG, feather, 0.15, 0.08, 0.11, -0.4, 0.06, 0, 0.016); tail.rotation.z = 0.4;
  for (const sd of [-1, 1]) {
    const w = ell(bodyG, wing, 0.3, 0.14, 0.05, -0.06, 0.05, sd * 0.19, 0.016); w.rotation.z = 0.15;
    const tip = ell(bodyG, black, 0.12, 0.055, 0.04, -0.33, 0.1, sd * 0.19, 0.012); tip.rotation.z = 0.3;
  }
  const neck = Array.from({ length: n }, (_, i) => {
    const r = lerp(0.064, 0.048, i / (n - 1)), m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), feather); m.castShadow = true;
    m.add(new THREE.Mesh(new THREE.SphereGeometry(r + 0.016, 12, 10), HULL)); g.add(m); return m;
  });
  const H = new THREE.Group(); g.add(H);
  ell(H, feather, 0.13, 0.115, 0.105, 0, 0, 0, 0.018);
  const beak = new THREE.Group(); beak.position.set(0.1, -0.02, 0); H.add(beak);
  ell(beak, beakM, 0.11, 0.052, 0.048, 0.08, 0, 0, 0.014);
  const bend = new THREE.Group(); bend.position.set(0.17, -0.005, 0); bend.rotation.z = -1.05; beak.add(bend);
  ell(bend, black, 0.085, 0.04, 0.036, 0.06, 0, 0, 0.014);
  const tipMark = new THREE.Object3D(); tipMark.position.set(0.13, 0, 0); bend.add(tipMark);
  const eyes = makeEyes(H, [[0.025, 0.035, 0.104, 1], [0.025, 0.035, -0.104, -1]], 0.04, 0xfff1b0);
  const legs = [-1, 1].map(sd => {
    const foot = new THREE.Group(); g.add(foot); ell(foot, legM, 0.1, 0.018, 0.06, 0.04, 0, 0, 0.012);
    return { sd, up: seg(g, 0.027, legM), lo: seg(g, 0.023, legM), knee: ell(g, legM, 0.038, 0.038, 0.038, 0, 0, 0, 0.012), foot };
  });
  const P = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)], q = V(0, 0, 0), hip = V(0, 0, 0), ft = V(0, 0, 0), kn = V(0, 0, 0), d = V(0, 0, 0), pp = V(0, 0, 0);
  const bez = (s2, out) => { const u = 1 - s2; return out.set(0, 0, 0).addScaledVector(P[0], u * u * u).addScaledVector(P[1], 3 * u * u * s2).addScaledVector(P[2], 3 * u * s2 * s2).addScaledVector(P[3], s2 * s2 * s2); };
  const L = 0.47;
  const fl = {
    root, H, tipMark, bodyG,
    setColor(col) { feather.color.copy(col); wing.color.copy(col).multiplyScalar(0.94); },
    head: (out = V(0, 0, 0)) => H.getWorldPosition(out),
    tip: (out = V(0, 0, 0)) => tipMark.getWorldPosition(out),
    body: (out = V(0, 0, 0)) => bodyG.getWorldPosition(out),
    neckAt: (i, out = V(0, 0, 0)) => neck[i].getWorldPosition(out),
    pose({ t = 0, x = 0, y = 0, z = 0, yaw = -0.5, sc = 1, walk = 0, phase = 0, feed = 0, bow = 0, bowY = 0.62, bowX = 0.86, lift = 0, look = 0, mood = 'neutral', squash = 1,
      body = true, curve = null, headRz = null, sway = 1, vis = true, nod = 0 }) {
      root.visible = vis && sc > 0.01; if (!root.visible) return;
      root.position.set(x, y, z); root.rotation.set(0, yaw, 0); root.scale.set(Math.max(sc, 0.001) / Math.sqrt(squash), Math.max(sc, 0.001) * squash, Math.max(sc, 0.001) / Math.sqrt(squash));
      const bob = walk * 0.03 * Math.abs(Math.cos(phase * PI * 2)) + 0.008 * Math.sin(t * 2.4 + kk);
      bodyG.visible = body; bodyG.position.y = 1.05 + bob; bodyG.rotation.z = -0.1 * feed + 0.03 * Math.sin(t * 1.9 + kk);
      // patas: el tobillo (lo que parece rodilla) dobla para atrás
      for (const lg of legs) {
        lg.up.visible = lg.lo.visible = lg.knee.visible = lg.foot.visible = body;
        if (!body) continue;
        const a = phase * PI * 2 + (lg.sd > 0 ? PI : 0), tuck = lg.sd > 0 ? lift : 0;
        hip.set(-0.01, 0.9 + bob, lg.sd * 0.08);
        ft.set(0.03 + 0.17 * Math.sin(a) * walk, 0.02 + Math.max(0, Math.cos(a)) * 0.13 * walk, lg.sd * 0.09);
        if (tuck) ft.lerp(q.set(0.05, 0.58, lg.sd * 0.1), tuck);
        d.subVectors(ft, hip); let dl = d.length(); if (dl > 2 * L * 0.999) { ft.copy(hip).addScaledVector(d, 2 * L * 0.999 / dl); dl = 2 * L * 0.999; d.subVectors(ft, hip); }
        const h = Math.sqrt(Math.max(L * L - dl * dl / 4, 0)); d.multiplyScalar(1 / dl); pp.set(-1, 0, 0).addScaledVector(d, -(-d.x)).normalize();
        kn.copy(hip).add(ft).multiplyScalar(0.5).addScaledVector(pp, h);
        lg.up.set(hip, kn); lg.lo.set(kn, ft); lg.knee.position.copy(kn);
        lg.foot.position.copy(ft); lg.foot.rotation.z = tuck ? -1.2 * tuck : -0.5 * Math.max(0, Math.cos(a)) * walk;
      }
      // cuello: curva entre el cuerpo y la cabeza
      if (curve) for (let i = 0; i < 4; i++) P[i].set(curve[i][0], curve[i][1], 0);
      else for (let i = 0; i < 4; i++) {
        P[i].set(UP[i][0], UP[i][1], 0);
        if (feed) P[i].lerp(q.set(FEED[i][0], FEED[i][1], 0), feed);
        if (bow) P[i].lerp(q.set(i === 3 ? bowX : i === 2 ? bowX + 0.04 : BOW[i][0], i === 3 ? bowY : i === 2 ? bowY + 0.38 : BOW[i][1], 0), bow);
      }
      if (!curve) P[0].y += bob;
      P[3].x += sway * 0.025 * Math.sin(t * 1.7 + kk); P[3].y += sway * 0.02 * Math.sin(t * 2.3 + kk) * (1 - feed); P[2].x += sway * 0.015 * Math.sin(t * 1.7 + kk + 0.5);
      neck.forEach((m, i) => bez(i / (n - 1), m.position));
      H.position.copy(P[3]);
      const rz = headRz !== null ? headRz : feed * (PI - 0.45) + bow * -1.0 - nod;
      H.rotation.set(0, look, rz);
      setEyes(eyes, mood, blinkAt(t, kk));
      root.updateMatrixWorld(true);
    },
  };
  return fl;
}

// =====================================================================================
// EL PICHÓN (plumón gris, pico recto)
// =====================================================================================
function makeChick({ kk = 0 } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const g = new THREE.Group(); root.add(g);
  const fur = flat(0xaaa5b0), furL = flat(0xcdc9d2), legM = flat(0x5a5460), beakM = flat(0x3f3946);
  const bodyG = new THREE.Group(); bodyG.position.y = 0.32; g.add(bodyG);
  ell(bodyG, fur, 0.21, 0.19, 0.18, 0, 0, 0, 0.018);
  ell(bodyG, furL, 0.13, 0.11, 0.14, 0.07, -0.06, 0, 0);
  for (const [x, y, z, r] of [[-0.18, 0.08, 0.06, 0.06], [-0.15, 0.14, -0.06, 0.055], [-0.05, 0.18, 0.08, 0.05], [-0.22, -0.02, 0, 0.05]]) ell(bodyG, fur, r, r, r, x, y, z, 0.014);
  for (const sd of [-1, 1]) { const w = ell(bodyG, fur, 0.1, 0.06, 0.03, -0.04, 0.0, sd * 0.17, 0.012); w.rotation.z = 0.3; }
  const H = new THREE.Group(); H.position.set(0.15, 0.6, 0); g.add(H);
  ell(H, fur, 0.13, 0.12, 0.12, 0, 0, 0, 0.018);
  for (const [x, y, r] of [[-0.03, 0.12, 0.04], [0.02, 0.13, 0.035], [-0.07, 0.1, 0.035]]) ell(H, furL, r, r, r, x, y, 0, 0.012);
  const beakU = ell(H, beakM, 0.075, 0.025, 0.03, 0.17, 0.0, 0, 0.012);
  const jaw = new THREE.Group(); jaw.position.set(0.1, -0.025, 0); H.add(jaw);
  ell(jaw, beakM, 0.065, 0.02, 0.026, 0.06, 0, 0, 0.012);
  const mouthMark = new THREE.Object3D(); mouthMark.position.set(0.2, -0.01, 0); H.add(mouthMark);
  const eyes = makeEyes(H, [[0.06, 0.03, 0.108, 1], [0.06, 0.03, -0.108, -1]], 0.046);
  const legs = [-1, 1].map(sd => { const foot = new THREE.Group(); g.add(foot); ell(foot, legM, 0.07, 0.016, 0.045, 0.03, 0, 0, 0.01); return { sd, l: seg(g, 0.03, legM), foot }; });
  const a = V(0, 0, 0), b = V(0, 0, 0);
  return {
    root, H,
    head: (out = V(0, 0, 0)) => H.getWorldPosition(out),
    mouth: (out = V(0, 0, 0)) => mouthMark.getWorldPosition(out),
    setColor(col) { fur.color.copy(col); },
    pose({ t = 0, x = 0, y = 0, z = 0, yaw = -0.4, sc = 1, squash = 1, up = 0, open = 0, mood = 'neutral', look = 0, vis = true, step = 0 }) {
      root.visible = vis && sc > 0.01; if (!root.visible) return;
      root.position.set(x, y, z); root.rotation.set(0, yaw, 0);
      root.scale.set(Math.max(sc, 0.001) / Math.sqrt(squash), Math.max(sc, 0.001) * squash, Math.max(sc, 0.001) / Math.sqrt(squash));
      bodyG.rotation.z = 0.04 * Math.sin(t * 2.2 + kk) + 0.2 * up;
      H.position.set(0.15 - 0.05 * up, 0.6 + 0.06 * up + 0.01 * Math.sin(t * 3 + kk), 0); H.rotation.set(0, look, 0.55 * up + 0.06 * Math.sin(t * 2.6 + kk));
      jaw.rotation.z = -0.5 * open;
      for (const lg of legs) { const ph = Math.sin(t * 9 + (lg.sd > 0 ? PI : 0)) * step; a.set(0, 0.18, lg.sd * 0.07); b.set(0.02 + 0.05 * ph, 0.02 + Math.max(0, ph) * 0.05, lg.sd * 0.08); lg.l.set(a, b); lg.foot.position.copy(b); }
      setEyes(eyes, mood, blinkAt(t, kk));
      root.updateMatrixWorld(true);
    },
  };
}

// =====================================================================================
// ARTEMIA (camaroncito) y ALGAS
// =====================================================================================
function makeArtemia(kk) {
  const root = new THREE.Group(); scene.add(root);
  const g = new THREE.Group(); root.add(g);
  const m = flat(0xf3c3a4);
  ell(g, m, 0.075, 0.065, 0.065, 0.22, 0, 0, 0.012);
  const segs = [];
  for (let i = 0; i < 6; i++) segs.push(ell(g, m, 0.062 - i * 0.005, 0.055 - i * 0.005, 0.055 - i * 0.005, 0.12 - i * 0.075, 0, 0, 0.012));
  const tailG = new THREE.Group(); tailG.position.set(-0.36, 0, 0); g.add(tailG);
  for (const sd of [-1, 1]) { const f = ell(tailG, m, 0.06, 0.016, 0.016, -0.05, sd * 0.02, 0, 0.01); f.rotation.z = sd * 0.35; }
  for (const sd of [-1, 1]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 6), INK); st.position.set(0.27, 0.05, sd * 0.05); st.rotation.set(sd * 0.6, 0, -0.6); g.add(st);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), INK); e.position.set(0.3, 0.09, sd * 0.08); g.add(e);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), basic(0xffffff)); hl.position.set(0.31, 0.1, sd * 0.1); g.add(hl);
  }
  const legs = Array.from({ length: 8 }, (_, i) => { const l = ell(g, m, 0.012, 0.05, 0.03, 0.16 - i * 0.055, -0.07, 0, 0.008); return l; });
  return {
    root, mat: m,
    pose({ t, x, y, z = 0, yaw = PI, sc = 1, col = null }) {
      root.visible = sc > 0.01; if (!root.visible) return;
      root.position.set(x, y + 0.03 * Math.sin(t * 5 + kk), z); root.rotation.set(0, yaw, 0.08 * Math.sin(t * 3 + kk)); root.scale.setScalar(Math.max(sc, 0.001));
      legs.forEach((l, i) => { l.rotation.z = 0.5 * Math.sin(t * 14 - i * 0.8 + kk); });
      segs.forEach((s2, i) => { s2.position.y = 0.012 * Math.sin(t * 6 - i * 0.7 + kk); });
      tailG.rotation.z = 0.25 * Math.sin(t * 6 + kk);
      if (col) m.color.copy(col);
    },
  };
}
const ALG = [0x4fa84a, 0x63b84e, 0x3f8f45];
function makeAlga(x, y, z, kk) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const r = rng(kk + 3);
  for (let i = 0; i < 4; i++) ell(g, ALG[i % 3], 0.055 + r() * 0.03, 0.05 + r() * 0.025, 0.05, (r() - 0.5) * 0.14, (r() - 0.5) * 0.1, (r() - 0.5) * 0.06, 0.012);
  const specks = new THREE.Group(); g.add(specks);
  for (let i = 0; i < 4; i++) { const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), basic(0xff7a22)); s2.position.set((r() - 0.5) * 0.16, (r() - 0.5) * 0.1, 0.06); specks.add(s2); }
  g.userData = { x, y, z, kk, specks };
  return g;
}

// =====================================================================================
// LAGUNA (x = 0)
// =====================================================================================
const waterTex = canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#7cc4d2'; g.fillRect(0, 0, W, H); const r = rng(21); g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H; g.strokeStyle = r() < 0.6 ? '#a9e0e9' : '#64b2c2'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 9, x + 40, y); g.stroke(); }
}, [7, 4]);
const water = surface(scene, waterTex, 36, 14, 0, 0.012, -3, true);
surface(scene, tex.cobble({ base: '#efe2c6', line: '#ddc9a2', rows: 5, cols: 7 }, 12, 2), 36, 6, 0, 0.006, -13, true);
for (const [x, z, w2] of [[-4, -10.6, 1.6], [1.5, -11.2, 2.2], [5.5, -10.8, 1.3]]) { const m = disc(scene, w2, 0xfbf7ef, x, 0.01, z, w2 * 0.25); m.rotation.x = -PI / 2; }
function mountains(x0, z) {
  for (const [dx, w2, h, col] of [[-6, 3.6, 4.6, 0xb79ac2], [-1.5, 4.2, 5.6, 0xa58bb5], [3.5, 3.4, 4.2, 0xb79ac2], [7.5, 3.8, 5.0, 0xa58bb5], [-9.5, 3.2, 3.8, 0xa58bb5]]) {
    const mt = k.poly(scene, [[-w2, 0], [0, h], [w2, 0]], col, 0.06); mt.position.set(x0 + dx, 0, z);
    const cap = k.poly(scene, [[-w2 * 0.24, h * 0.76], [0, h], [w2 * 0.24, h * 0.76], [w2 * 0.1, h * 0.7], [0, h * 0.78], [-w2 * 0.12, h * 0.7]], 0xffffff, 0.045); cap.position.set(x0 + dx, 0, z + 0.01);
  }
}
mountains(0, -16);
k.cloud(-3, 6.2, -14, 1.2); k.cloud(2.5, 7.4, -14, 1); k.cloud(6, 5.8, -14, 0.9); k.cloud(-7, 7, -14, 1.1);
k.birds([[0, 5.2, 0], [0, 6.0, 6], [0, 4.8, 11]], -9);
const islet = ell(scene, 0x9a7352, 0.62, 0.13, 0.45, -0.6, 0.0, 0.35, 0.02);
ell(scene, 0x7f5d41, 0.3, 0.06, 0.22, -0.82, 0.08, 0.45, 0.012);
// juncos a los costados
const reeds = [];
for (const [x, z, n] of [[-2.6, -0.6, 5], [3.0, -1.2, 6], [-3.6, -2.4, 4], [4.2, 0.4, 4]]) {
  const gg = new THREE.Group(); gg.position.set(x, 0, z); scene.add(gg); reeds.push(gg);
  for (let i = 0; i < n; i++) { const b = ell(gg, i % 2 ? 0x5f9a48 : 0x76b052, 0.03, 0.55 + (i % 3) * 0.15, 0.03, (i - n / 2) * 0.09, 0.5, (i % 2) * 0.06, 0.012); b.rotation.z = (i - n / 2) * 0.08; if (i % 2) { const tip = ell(gg, 0x8a5a33, 0.04, 0.11, 0.04, (i - n / 2) * 0.09 + (i - n / 2) * 0.08 * -1.1, 1.08 + (i % 3) * 0.3, (i % 2) * 0.06, 0.012); } }
}
// ondas en el agua
const ripples = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.13, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.visible = false; scene.add(m); return m; });
const ripple = (i, t, x, z, t0 = 0, per = 1.6) => { const m = ripples[i], u = (((t - t0) % per) + per) % per / per; m.visible = true; m.position.set(x, 0.02, z); m.scale.set(1 + 3 * u, 1 + 3 * u, 1); m.material.opacity = 0.75 * (1 - u); };

const A = makeFlamingo({ kk: 0.3 });
const chick = makeChick({ kk: 1.1 });
const bgF = [makeFlamingo({ s: 0.9, kk: 1.7 }), makeFlamingo({ s: 0.85, kk: 2.9 }), makeFlamingo({ s: 0.8, kk: 4.1 })];
const BGZ = [-3.2, -4.3, -5.3], BGS = [0.32, 0.26, 0.22], BGO = [1.5, 6.5, 3.5], BGD = [1, -1, 1];

// tarjeta de los carotenoides (cadena de la molécula con sus dos anillos)
const card = new THREE.Group(); scene.add(card);
card.add(k.sign('', 1.5, 0.62, { bg: '#fffbe6' }));
picture(card, 1.36, 0.5, 0, 0, 0.01, (g, W, H) => {
  const hex = (cx, cy, r) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = PI / 6 + i * PI / 3; g.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } g.closePath(); };
  const draw = (col, lw) => {
    g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round';
    hex(W * 0.1, H * 0.5, H * 0.26); g.stroke(); hex(W * 0.9, H * 0.5, H * 0.26); g.stroke();
    g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(W * 0.17 + i * W * 0.055, H * (i % 2 ? 0.36 : 0.6)); g.stroke();
  };
  draw('#1e1428', 26); draw('#ff7a1a', 12);
}, 512);
// zanahoria
const carrot = new THREE.Group(); scene.add(carrot);
{ const body = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.72, 16), flat(0xf58a24)), 0.02); body.rotation.z = PI; carrot.add(body);
  for (const [rz, h] of [[-0.35, 0.26], [0, 0.32], [0.35, 0.26]]) { const lf = new THREE.Group(); lf.position.y = 0.36; lf.rotation.z = rz; carrot.add(lf); ell(lf, 0x4f9a45, 0.035, h / 2, 0.035, 0, h / 2, 0, 0.014); } }
// lupa con el hígado
const lupa = new THREE.Group(); scene.add(lupa);
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 10, 40), flat(0x3b3f4a)); lupa.add(ring);
  ring.add(new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.065, 10, 40), HULL));
  const glass = picture(lupa, 0.76, 0.76, 0, 0, -0.005, (g, W, H) => {
    g.fillStyle = '#e9f6ff'; g.beginPath(); g.arc(W / 2, H / 2, W / 2, 0, 7); g.fill();
    g.fillStyle = '#ffd6e2'; g.beginPath(); g.arc(W / 2, H / 2, W * 0.44, 0, 7); g.fill();
    const liver = (col, lw) => { g.fillStyle = col; g.strokeStyle = '#1e1428'; g.lineWidth = lw; g.beginPath(); g.moveTo(W * 0.2, H * 0.48); g.bezierCurveTo(W * 0.22, H * 0.25, W * 0.5, H * 0.28, W * 0.55, H * 0.36); g.bezierCurveTo(W * 0.66, H * 0.26, W * 0.84, H * 0.3, W * 0.8, H * 0.46); g.bezierCurveTo(W * 0.76, H * 0.62, W * 0.5, H * 0.74, W * 0.36, H * 0.68); g.bezierCurveTo(W * 0.26, H * 0.64, W * 0.2, H * 0.58, W * 0.2, H * 0.48); g.fill(); g.stroke(); };
    liver('#9a2a3c', 14); g.fillStyle = '#c4475a'; g.beginPath(); g.ellipse(W * 0.4, H * 0.42, W * 0.08, H * 0.04, -0.3, 0, 7); g.fill();
  }, 384);
  glass.material.depthTest = true;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 10), flat(0x8a5a33)); handle.position.set(0.42, -0.42, 0); handle.rotation.z = PI / 4; lupa.add(handle);
  handle.add(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.44, 10), HULL)); }
const dots = Array.from({ length: 10 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), basic(0xff7a1a)), 0.012); m.visible = false; m.renderOrder = 4; scene.add(m); return m; });
// calendario
const cal = new THREE.Group(); scene.add(cal);
{ block(cal, 0xc8443a, -0.42, 0.42, 0.28, 0.44, 0.03, -0.03, 0.016); for (const x of [-0.22, 0.22]) block(cal, 0x3b3f4a, x - 0.025, x + 0.025, 0.38, 0.5, 0.05, -0.05, 0.01);
  const back2 = k.sign('', 0.84, 0.7, { bg: '#ffffff' }); back2.position.set(0, -0.07, 0.0); cal.add(back2); }
const MONTHS = ['ENE', 'MAR', 'MAY', 'JUL', 'SEP', 'NOV'];
const pages = MONTHS.map(mo => { const p = k.sign(mo, 0.8, 0.66, { bg: '#fffbe6' }); p.geometry.translate(0, -0.33, 0); p.position.set(0, 0.26, 0.04); cal.add(p); return p; });

// =====================================================================================
// BAJO EL AGUA (x = 120)
// =====================================================================================
gradPlane(18, 7, WX, 1.75, -2.6, [[0, '#a6e8f2'], [0.12, '#6ccbe0'], [1, '#1f6d97']]);
const surfTex = canvasTex(512, 64, (g, W, H) => { g.fillStyle = '#e8fbff'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= W; x += 8) g.lineTo(x, H * 0.45 + 10 * Math.sin(x / W * PI * 8)); g.lineTo(W, 0); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, H * 0.45 + 10 * Math.sin(x / W * PI * 8)); g.stroke(); }, [3, 1]);
const surfBand = new THREE.Mesh(new THREE.PlaneGeometry(18, 0.5), new THREE.MeshBasicMaterial({ map: surfTex, transparent: true })); surfBand.position.set(WX, 3.3, -2.55); scene.add(surfBand);
surface(scene, tex.cobble({ base: '#e6d4a6', line: '#cdb985', rows: 6, cols: 8 }, 8, 3), 18, 8, WX, 0.0, -0.8, true);
const rays = [-2.4, -0.6, 1.2, 2.8].map((dx, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false })); m.position.set(WX + dx, 1.8, -2.4); m.rotation.z = 0.25; scene.add(m); return m; });
for (const [dx, z, r] of [[-2.2, -0.6, 0.22], [-1.9, -0.9, 0.14], [2.3, -0.5, 0.26], [2.6, -1.1, 0.15], [0.4, -1.6, 0.18]]) ell(scene, 0x9a95a3, r, r * 0.6, r * 0.8, WX + dx, r * 0.3, z, 0.016);
const weeds = [];
for (const [dx, z, n] of [[-2.7, -0.4, 4], [2.0, -0.3, 3], [-0.9, -1.8, 3], [1.4, -1.9, 4]]) {
  const gg = new THREE.Group(); gg.position.set(WX + dx, 0, z); scene.add(gg); weeds.push(gg);
  for (let i = 0; i < n; i++) { const b = ell(gg, i % 2 ? 0x3f8f45 : 0x5aa850, 0.045, 0.45 + (i % 3) * 0.12, 0.03, (i - n / 2) * 0.1, 0.42, 0, 0.012); b.rotation.z = (i - n / 2) * 0.12; }
}
const ALGP = [[-1.3, 2.3, 0.1], [-0.55, 1.55, 0.3], [0.2, 2.55, -0.2], [0.75, 1.3, 0.2], [1.4, 2.1, 0], [-1.6, 1.1, -0.3], [1.9, 2.75, -0.4], [-0.2, 0.75, -0.1], [0.55, 1.95, 0.35], [-0.95, 2.95, -0.3], [2.2, 1.35, -0.2], [-2.1, 2.0, -0.4]];
const algae = ALGP.map(([x, y, z], i) => makeAlga(WX + x, y, z, i));
const FOCUS_ALG = 1;                                 // la que se ve de cerca
const bubbles = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035 + (i % 3) * 0.012, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })); m.userData = { x: ((i * 0.83) % 5) - 2.5, sp: 0.35 + (i % 4) * 0.1, off: i * 0.37, z: -0.5 + (i % 5) * 0.25 }; scene.add(m); return m; });
const arts = Array.from({ length: 5 }, (_, i) => makeArtemia(i * 1.3));
// a qué alga va cada artemia y desde dónde entra
const ART = [{ alg: 3, dx: 0.32, dy: 0.02, t0: 0 }, { alg: 1, dx: 0.32, dy: 0.0, t0: 0.25 }, { alg: 4, dx: 0.32, dy: -0.02, t0: 0.5 }, { alg: 8, dx: 0.32, dy: 0.03, t0: 0.15 }, { alg: 0, dx: 0.32, dy: 0.0, t0: 0.4 }];
const U = makeFlamingo({ kk: 2.2, n: 90 });                 // cuello y cabeza que entran desde arriba
const ART_PALE = new THREE.Color(0xf3c3a4), ART_RED = new THREE.Color(0xf05a32);

// =====================================================================================
// ZOOLÓGICO (x = 40)
// =====================================================================================
surface(scene, tex.grass({}, 12, 8), 34, 22, ZX, 0.001, -2, true);
surface(scene, tex.bricks({ base: '#d9b48a', mortar: '#b8936a', rows: 4, cols: 4 }, 14, 1), 34, 1.2, ZX, 0.6, -4.2);
k.plane(scene, INK, 34, 0.05, ZX, 1.2, -4.19);
k.tree(ZX - 3.2, -5, { h: 2.6 }); k.tree(ZX + 2.6, -5.4, { h: 3, leaf: 0x6dbb58 }); k.tree(ZX - 0.4, -6, { h: 2.4, leaf: 0x4f9a45 }); k.tree(ZX + 4.8, -4.8, { h: 2.2 });
k.cloud(ZX - 2.5, 5.8, -10, 1); k.cloud(ZX + 2.8, 6.6, -10, 0.9);
{ const pond = disc(scene, 1.25, 0x6fc0d2, ZX - 0.9, 0.012, -1.4, 0.55); pond.rotation.x = -PI / 2; const rim = disc(scene, 1.33, INK, ZX - 0.9, 0.009, -1.4, 0.62); rim.rotation.x = -PI / 2;
  for (const [dx, dz, r] of [[-1.3, 0.2, 0.14], [0.9, -0.3, 0.12], [-0.2, 0.55, 0.11], [1.2, 0.2, 0.1]]) ell(scene, 0xb0aab8, r, r * 0.6, r * 0.8, ZX - 0.9 + dx, 0.04, -1.4 + dz, 0.014); }
for (let x = -5; x <= 5; x += 0.8) block(scene, 0x9a6638, ZX + x - 0.05, ZX + x + 0.05, 0, 1.0, -2.45, -2.55, 0.014);
for (const y of [0.45, 0.85]) block(scene, 0xb87a45, ZX - 5.1, ZX + 5.1, y - 0.04, y + 0.04, -2.42, -2.48, 0.012);
{ const zs = k.sign('ZOO', 1.2, 0.55, { bg: '#ffd23a' }); zs.position.set(ZX - 2.3, 1.75, -2.35); scene.add(zs);
  for (const x of [-0.45, 0.45]) block(scene, 0x7a4b2a, ZX - 2.3 + x - 0.04, ZX - 2.3 + x + 0.04, 0, 1.5, -2.38, -2.44, 0.012); }
k.walker({ toon: { shirt: 0xd9b23a, hair: 0x6b4a2a, detail: ['belt'] }, cx: ZX, z: -3.2, speed: 0.6, off: 4, dir: 1 });
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0x23262d, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['collar'] }, cx: ZX, z: -3.5, speed: 0.5, off: 9, dir: -1 });
const Z = makeFlamingo({ kk: 0.9 });
const ZFX = ZX - 0.4;
const bowl = new THREE.Group(); bowl.position.set(ZFX + 0.79, 0, 0.42); scene.add(bowl);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.13, 22), flat(0x8fa3b8)), 0.016); b.position.y = 0.065; bowl.add(b);
  const inside = new THREE.Mesh(new THREE.CircleGeometry(0.21, 22), basic(0x4a5462)); inside.rotation.x = -PI / 2; inside.position.y = 0.131; bowl.add(inside); }
const pile = new THREE.Group(); pile.position.y = 0.12; bowl.add(pile);
for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.05 + (i % 4) * 0.035; const p = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), flat(0xc4532e)), 0.008); p.position.set(Math.cos(a) * r, 0.02 + (i % 3) * 0.015, Math.sin(a) * r); pile.add(p); }
const pellets = Array.from({ length: 14 }, (_, i) => { const p = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), flat(0xc4532e)), 0.008); p.visible = false; p.userData = { dx: ((i * 7) % 5 - 2) * 0.03, dz: ((i * 3) % 5 - 2) * 0.025 }; scene.add(p); return p; });
const keeper = makeToon({ shirt: 0x7f8f4a, hair: 0x4a3222, hat: { type: 'fedora', color: 0xc9b27a, band: 0x6b4a2a }, detail: ['collar', 'buttons', 'belt'] }); scene.add(keeper.root);
const bucket = new THREE.Group(); scene.add(bucket);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.24, 16), flat(0xe0a030)), 0.014); b.position.y = -0.14; bucket.add(b);
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), basic(0xc4532e)); top.rotation.x = -PI / 2; top.position.y = -0.03; bucket.add(top);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 6, 16, PI), INK); bucket.add(hd); }

// =====================================================================================
// NIDOS (x = 80)
// =====================================================================================
const mudTex = canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#b08a63'; g.fillRect(0, 0, W, H); const r = rng(31); g.strokeStyle = '#8e6a48'; g.lineWidth = 4; for (let i = 0; i < 40; i++) { let x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); } g.fillStyle = '#c29c74'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(r() * W, r() * H, 6 + r() * 8, 0, 7); g.fill(); } }, [6, 4]);
surface(scene, mudTex, 34, 12, NX, 0.002, 0, true);
surface(scene, canvasTex(512, 512, (g, W, H) => { g.drawImage(waterTex.image, 0, 0); }, [7, 2]), 34, 8, NX, 0.006, -9.5, true);
mountains(NX, -16);
k.cloud(NX - 3, 6.2, -14, 1.1); k.cloud(NX + 3, 7.2, -14, 0.9); k.birds([[NX, 5.3, 2], [NX, 6.1, 8]], -9);
function nest(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const n = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.56, 0.38, 22), flat(0x8a6646)), 0.02); n.position.y = 0.19; n.receiveShadow = true; g.add(n);
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.3, 22), basic(0x6e4f35)); top.rotation.x = -PI / 2; top.position.y = 0.381; g.add(top);
  for (let i = 0; i < 6; i++) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.018), INK); const a = i * 1.05; ln.position.set(Math.cos(a) * 0.46, 0.12 + (i % 2) * 0.1, Math.sin(a) * 0.46); ln.rotation.y = -a + PI / 2; g.add(ln); }
  return g;
}
nest(NX, 0.1);
const NBG = [[-2.6, -2.4], [2.5, -2.8], [-0.6, -4.0], [1.0, -5.2]].map(([dx, dz]) => { nest(NX + dx, dz, 0.9); return [dx, dz]; });
const nbgF = NBG.slice(0, 3).map((_, i) => makeFlamingo({ s: 0.85, kk: 3 + i }));
const nbgChick = makeChick({ kk: 2.5 });
const N1 = makeFlamingo({ kk: 0.6 }), N2 = makeFlamingo({ kk: 1.9 });
const nChick = makeChick({ kk: 0.4 });
const milk = Array.from({ length: 8 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0xff8fb2)), 0.008); m.visible = false; scene.add(m); return m; });

// ---------- signos ----------
const sparks = Array.from({ length: 8 }, () => k.glyph('✦', '#ffe14a', 0.3));
const qMark = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.5), hearts = [0, 1].map(() => k.glyph('✦', '#ff8fb2', 0.18));
const puffSplash = k.puffs(4), puffSplash2 = k.puffs(4), puffZoo = k.puffs(3);

// ---------- ayudas ----------
const T = { a: V(0, 0, 0), ch: V(0, 0, 0), u: V(0, 0, 0), ut: V(0, 0, 0), z: V(0, 0, 0), kp: V(0, 0, 0), n1: V(0, 0, 0), n2: V(0, 0, 0), nc: V(0, 0, 0), tip: V(0, 0, 0), mouth: V(0, 0, 0), tmp: V(0, 0, 0), tmp2: V(0, 0, 0), body: V(0, 0, 0), art: V(0, 0, 0), alg: V(0, 0, 0), card: V(0, 0, 0), carrot: V(0, 0, 0), lupa: V(0, 0, 0), bowl: V(0, 0, 0), kh: V(0, 0, 0) };
const inLag1 = t => t < c[2], inWater = t => t >= c[2] && t < LAG2, inLag2 = t => t >= LAG2 && t < c[7], inZoo = t => t >= c[7] && t < c[8], inNest = t => t >= c[8] && t < c[9], inEnd = t => t >= c[9];
const AX = 0.7, AYAW = PI + 0.5;

// color del flamenco de la laguna a lo largo del episodio
function colorA(t) {
  if (t < LAG2) return pinkness(1);
  if (t < c[9]) {
    const fromLiver = 0.12 + 0.18 * prog(t, plumT - 0.2, c[6]);
    const years = prog(t, c[6] + 0.3, rosa2T + 0.4);
    return pinkness(lerp(fromLiver, 1, years));
  }
  return pinkness(1);
}

function poseLagoon(t) {
  const on = inLag1(t) || inLag2(t) || inEnd(t);
  A.root.visible = on;
  if (!on) { A.pose({ vis: false }); chick.pose({ vis: false }); bgF.forEach(f => f.pose({ vis: false })); return; }
  A.setColor(colorA(t));
  let p;
  if (inLag1(t)) {
    const eat = win(t, comerT - 0.5, c[1] + 0.35, 0.3);
    p = { feed: eat, look: eat > 0.5 ? 0 : -0.35, mood: moodAt(t, [[0, 'neutral'], [rosaT - 0.1, 'happy'], [comerT - 0.5, 'neutral'], [c[1] + 0.5, 'happy'], [caroT, 'surprised'], [naranjaT, 'happy']]).mood2 };
  } else if (inLag2(t)) {
    const feed = 1 - prog(t, c[5] - 0.15, c[5] + 0.3);
    const grow = lerp(0.88, 1, prog(t, c[6] + 0.3, rosa2T + 0.4));
    p = { feed, sc: grow, look: feed > 0.5 ? 0 : -0.3, nod: feed > 0.5 ? 0.12 * Math.sin(t * 9) : 0,
      mood: moodAt(t, [[0, 'neutral'], [higT, 'surprised'], [mandaT, 'neutral'], [c[6] + 0.2, 'neutral'], [rosa2T, 'happy']]).mood2 };
  } else {
    p = { look: -0.3, y: hop(t, litT - 0.1, 0.12, 0.45), squash: settle(t, litT + 0.35, 0.1), mood: 'happy' };
  }
  A.pose({ t, x: AX, z: 0, yaw: AYAW, ...p });
  A.head(T.a); A.tip(T.tip); A.body(T.body);
  // pichón en el islote: solo al principio y al final
  const chOn = inLag1(t) || inEnd(t);
  if (chOn) {
    const hopT = grisT - 0.05;
    chick.pose({ t, x: -0.62, y: 0.12 + hop(t, hopT, 0.14, 0.4) + hop(t, comeT - 0.2, 0.1, 0.4), z: 0.35, yaw: -0.55, squash: settle(t, hopT + 0.4, 0.15),
      mood: moodAt(t, [[0, 'neutral'], [hopT, 'surprised'], [hopT + 0.8, 'happy'], [c[1], 'neutral'], [comeT - 0.2, 'happy']]).mood2, look: 0.25 });
    chick.head(T.ch);
  } else chick.pose({ vis: false });
  // flamencos de fondo caminando
  bgF.forEach((f, i) => {
    f.setColor(pinkness(0.85 + 0.15 * (i % 2)));
    const span = 11, u = ((t * BGS[i] + BGO[i]) % span + span) % span, x = BGD[i] > 0 ? -5.5 + u : 5.5 - u;
    const feed = 0;
    f.pose({ t, x, z: BGZ[i], yaw: BGD[i] > 0 ? -0.25 : PI + 0.25, walk: feed > 0.1 ? 0 : 1, phase: u / 0.42, feed, mood: 'neutral' });
  });
}

function poseWater(t) {
  const on = inWater(t);
  // cuello y cabeza del flamenco que bajan desde la superficie, con el pico dado vuelta
  if (on && t > flamT - 0.4) {
    const dn = back(lin(t, flamT - 0.3, flamT + 0.35));
    const hy = lerp(4.3, 1.75, dn), sweep = 0.22 * Math.sin((t - todoT) * 5) * prog(t, todoT - 0.2, todoT + 0.2);
    U.pose({ t, x: WX - 0.1 + sweep, y: 0, z: 0.35, yaw: -0.25, body: false, curve: [[-0.1, 4.3], [0.0, 3.5], [0.35, hy + 0.8], [0.4, hy]], headRz: PI - 0.15, sway: 0.4, mood: 'neutral' });
    U.head(T.u); U.tip(T.ut);
  } else U.pose({ vis: false });
  algae.forEach((g, i) => {
    g.visible = on; if (!on) return;
    const d = g.userData;
    g.position.set(d.x + 0.06 * Math.sin(t * 0.7 + i), d.y + 0.05 * Math.sin(t * 1.1 + i * 2), d.z);
    { const su = prog(t, todoT + 0.05 * (i % 6), todoT + 0.5 + 0.05 * (i % 6)) * (Math.abs(d.x - WX) < 1.7 ? 1 : 0); if (su > 0) g.position.lerp(T.ut, 0.4 * su); }
    g.rotation.z = 0.2 * Math.sin(t * 0.8 + i);
    // aparecen al empezar, fabrican pigmento, algunas se las comen las artemias
    let sc = back(lin(t, c[2] + 0.05 * (i % 6), c[2] + 0.35 + 0.05 * (i % 6)));
    const eater = ART.findIndex(a => a.alg === i);
    if (eater >= 0) sc *= 1 - prog(t, comenT + ART[eater].t0, comenT + ART[eater].t0 + 0.35);
    if (Math.abs(d.x - WX) < 1.7) sc *= 1 - prog(t, todoT + 0.1 + 0.05 * (i % 6), todoT + 0.35 + 0.05 * (i % 6));
    g.scale.setScalar(Math.max(sc, 0.001) * (i === FOCUS_ALG ? 1.15 : 1));
    const sp = back(lin(t, fabT + 0.06 * (i % 5), fabT + 0.32 + 0.06 * (i % 5)));
    d.specks.scale.setScalar(Math.max(sp, 0.001)); d.specks.visible = sp > 0.01;
  });
  bubbles.forEach(b => { const d = b.userData, u = ((t * d.sp + d.off) % 3.4); b.visible = on; b.position.set(WX + d.x + 0.05 * Math.sin(t * 3 + d.off), 0.1 + u, d.z); });
  // artemias: entran nadando, comen y se ponen rojas; después el flamenco las chupa
  arts.forEach((a, i) => {
    if (!on) { a.pose({ t, x: 0, y: 0, sc: 0 }); return; }
    const A0 = ART[i], ag = algae[A0.alg].userData;
    const t0 = c[3] + 0.1 + A0.t0, t1 = t0 + 1.4;
    const tx = ag.x + A0.dx, ty = ag.y + A0.dy;
    let x = lerp(WX + 3.6 + i * 0.3, tx, prog(t, t0, t1)), y = lerp(ty + 0.4 * Math.sin(i), ty, prog(t, t0, t1)), z = ag.z + 0.05;
    let sc = t < t0 ? 0 : 1;
    const eat = comenT + A0.t0;
    if (t > eat) x = lerp(tx, tx - 0.25, prog(t, eat, eat + 0.35));
    // al final, el pico las chupa
    U.tip(T.ut);
    const suck = prog(t, todoT + 0.08 * i, todoT + 0.5 + 0.08 * i);
    if (suck > 0) { x = lerp(x, T.ut.x, 0.3 * suck); y = lerp(y, T.ut.y, 0.3 * suck); z = lerp(z, T.ut.z, 0.3 * suck); sc *= 1 - prog(t, todoT + 0.0 + 0.08 * i, todoT + 0.2 + 0.08 * i); }
    a.pose({ t, x, y, z, yaw: PI, sc: sc * 0.95, col: new THREE.Color().copy(ART_PALE).lerp(ART_RED, prog(t, eat + 0.1, eat + 0.6)) });
    if (i === 1) T.art.set(x, y + 0.05, z);
  });
  algae[FOCUS_ALG].getWorldPosition(T.alg);
  weeds.forEach((g, i) => { g.rotation.z = 0.08 * Math.sin(t * 1.3 + i); });
  rays.forEach((m, i) => { m.material.opacity = 0.08 + 0.05 * Math.sin(t * 1.5 + i * 2); });
  surfTex.offset.x = t * 0.03;
}

function poseZoo(t) {
  const on = inZoo(t);
  if (!on) { Z.pose({ vis: false }); keeper.root.visible = false; bucket.visible = false; pellets.forEach(p => { p.visible = false; }); return; }
  const fade = prog(t, at('deja', c[7]) - 0.1, destT + 0.5), back2 = prog(t, comidaT - 0.35, c[8] - 0.05);
  Z.setColor(new THREE.Color().copy(PINK).lerp(WHITE, fade * (1 - back2) * 0.92));
  const bow = win(t, pig3T + 0.15, c[8] + 0.6, 0.25);
  Z.pose({ t, x: ZFX, z: 0.05, yaw: -0.45, bow, bowY: 0.22, nod: bow > 0.5 ? -0.12 * Math.abs(Math.sin(t * 10)) : 0, look: bow > 0.5 ? 0 : 0.35,
    y: hop(t, comidaT + 0.15, 0.08, 0.35), mood: moodAt(t, [[0, 'neutral'], [destT - 0.1, 'surprised'], [destT + 0.5, 'worried'], [pig3T, 'happy']]).mood2 });
  Z.head(T.z);
  // cuidador: entra con el balde, vuelca el alimento y se queda contento
  keeper.root.visible = t > zooT - 0.7;
  if (keeper.root.visible) {
    const KX = ZX + 1.3, arrive = zooT + 0.45;
    let p;
    if (t < arrive + 0.1) p = { ...go(t, zooT - 0.7, arrive, ZX + 3.6, KX, 0.46), mood: 'happy', handR: V(0, 0, 0), wR: 0 };
    else p = { x: KX, face: -0.75, squash: settle(t, arrive, 0.08) * breathe(t), look: V(ZFX + 0.6, 0.9, 1.6), mood: 'happy' };
    const pour = win(t, pig3T - 0.35, comidaT + 0.25, 0.25);
    const hx = lerp(KX + 0.3, bowl.position.x + 0.26, pour), hy = lerp(1.0, 1.02, pour);
    p.handR = T.kh.set(t < arrive ? p.x + 0.25 : hx, hy, t < arrive ? 0.2 : lerp(0.25, 0.5, pour)); p.wR = 1;
    if (t >= arrive) { p.handL = talk(t, KX, 0, -1); p.wL = 0.7; }
    keeper.pose(alive({ blink: blinkAt(t, 0.7), ...p }, t, 3));
    keeper.hand(1, bucket.position); bucket.position.y -= 0.02; bucket.rotation.set(0, 0, 1.35 * pour); bucket.visible = true;
    keeper.head.getWorldPosition(T.kp);
  } else bucket.visible = false;
  pellets.forEach((pe, i) => {
    const u = t - (pig3T - 0.05 + i * 0.05); pe.visible = u > 0 && u < 0.5;
    if (!pe.visible) return; const d = pe.userData;
    const k2 = u / 0.5, sx = bucket.position.x - 0.08, sy = bucket.position.y - 0.12;
    pe.position.set(lerp(sx, bowl.position.x, k2) + d.dx, sy - (sy - 0.13) * k2 * k2, lerp(bucket.position.z, bowl.position.z, k2) + d.dz);
    if (pe.position.y < 0.14) pe.visible = false;
  });
  pile.scale.set(1, Math.max(prog(t, pig3T + 0.1, comidaT + 0.2), 0.001), 1); pile.visible = t > pig3T + 0.1;
  T.bowl.set(bowl.position.x, 0.2, bowl.position.z);
}

function poseNest(t) {
  const on = inNest(t);
  if (!on) { [N1, N2, ...nbgF].forEach(f => f.pose({ vis: false })); nChick.pose({ vis: false }); nbgChick.pose({ vis: false }); milk.forEach(m => { m.visible = false; }); return; }
  const fade = prog(t, padresT - 0.1, blancosT + 0.5);
  const col = new THREE.Color().copy(PINK).lerp(WHITE, fade * 0.9);
  N1.setColor(col); N2.setColor(col);
  const feedW = win(t, c[8] + 0.6, padresT - 0.05, 0.35);
  N1.pose({ t, x: NX - 0.95, z: 0.05, yaw: -0.32, bow: feedW, bowY: 1.36, bowX: 0.58, headRz: -0.5 * feedW - (feedW > 0.5 ? 0.06 * Math.sin(t * 7) : 0), look: feedW > 0.5 ? 0 : 0.3,
    mood: moodAt(t, [[0, 'happy'], [padresT, 'neutral'], [blancosT - 0.1, 'surprised']]).mood2, y: hop(t, blancosT - 0.05, 0.1, 0.35) });
  N2.pose({ t, x: NX + 1.0, z: -0.15, yaw: PI + 0.42, look: -0.35, mood: moodAt(t, [[0, 'happy'], [padresT, 'neutral'], [blancosT, 'surprised']]).mood2, y: hop(t, blancosT + 0.05, 0.1, 0.35) });
  N1.head(T.n1); N2.head(T.n2); N1.tip(T.tip);
  const open = win(t, lecheT - 0.6, padresT - 0.1, 0.2);
  nChick.pose({ t, x: NX + 0.2, y: 0.38 + hop(t, pichonT - 0.05, 0.08, 0.35), z: 0.1, yaw: PI + 0.45, up: 0.9 * feedW, open: open * (0.6 + 0.4 * Math.abs(Math.sin(t * 8))), mood: moodAt(t, [[0, 'neutral'], [pichonT, 'happy'], [padresT + 0.2, 'neutral']]).mood2, look: -0.2 });
  nChick.head(T.nc); nChick.mouth(T.mouth);
  // gotas de leche del pico del padre a la boca del pichón
  milk.forEach((m, i) => {
    const u = (t - lecheT + 0.3 - i * 0.18) < 0 ? -1 : ((t - lecheT + 0.3 - i * 0.18) % 1.44) / 0.5; m.visible = u > 0 && u < 1 && t < padresT - 0.15;
    if (!m.visible) return; m.position.copy(T.tip).lerp(T.mouth, u); m.position.y += 0.03 * Math.sin(u * PI);
  });
  NBG.slice(0, 3).forEach(([dx, dz], i) => nbgF[i].pose({ t, x: NX + dx + (i === 1 ? 0.6 : -0.55), z: dz, yaw: i === 1 ? PI + 0.3 : -0.3, mood: 'neutral', feed: i === 2 ? win((t + i) % 6, 1, 3.5, 0.5) * 0.0 : 0, bow: i === 0 ? 0.35 + 0.15 * Math.sin(t * 1.3) : 0, bowY: 0.9 }));
  nbgChick.pose({ t, x: NX + NBG[0][0] * 0.9 / 0.9, y: 0.34, z: NBG[0][1], yaw: -0.4, sc: 0.85, mood: 'neutral' });
}

// ---------- update por cuadro ----------
const update = t => {
  poseLagoon(t); poseWater(t); poseZoo(t); poseNest(t);
  for (const r of ripples) r.visible = false;
  waterTex.offset.set(t * 0.04, t * 0.012);
  reeds.forEach((g, i) => { g.rotation.z = 0.04 * Math.sin(t * 1.4 + i * 1.3); });
  if (inLag1(t) || inLag2(t) || inEnd(t)) {
    // ondas alrededor de las patas y donde come
    A.root.children[0].updateMatrixWorld(true);
    ripple(0, t, AX - 0.03, 0.08, 0); ripple(1, t, AX + 0.03, -0.08, 0.8);
    if (A.root.visible && T.a.y < 0.4) { ripple(2, t, T.a.x, T.a.z, 0, 0.9); ripple(3, t, T.a.x, T.a.z, 0.45, 0.9); }
    bgF.forEach((f, i) => { if (f.root.visible) ripple(4 + i, t, f.root.position.x, f.root.position.z, i * 0.5, 1.8); });
  }
  // tarjeta de carotenoides y zanahoria
  { const cs = inLag1(t) ? popIn(t, pigT - 0.1, naranjaT - 0.05) : 0;
    card.visible = cs > 0.01; card.scale.setScalar(Math.max(cs, 0.001) * 0.85); card.position.set(0.05, 2.75 + 0.04 * Math.sin(t * 2), 0.3); card.rotation.z = 0.03 * Math.sin(t * 1.7);
    card.getWorldPosition(T.card);
    const zs = inLag1(t) ? popIn(t, naranjaT - 0.15, c[2] + 0.1) : 0;
    carrot.visible = zs > 0.01; carrot.scale.setScalar(Math.max(zs, 0.001)); carrot.position.set(-0.3, 2.15 + 0.05 * Math.sin(t * 2.4), 0.5); carrot.rotation.set(0, t * 1.2, 0.35 + 0.08 * Math.sin(t * 2));
    carrot.getWorldPosition(T.carrot); }
  // lupa con el hígado y los puntitos de pigmento
  { const ls = inLag2(t) ? popIn(t, higT - 0.25, c[6] + 0.1) : 0;
    lupa.visible = ls > 0.01; lupa.scale.setScalar(Math.max(ls, 0.001) * 0.9);
    lupa.position.set(T.body.x + 0.05, T.body.y + 0.05 + 0.02 * Math.sin(t * 2.2), 0.62); lupa.rotation.z = 0.04 * Math.sin(t * 1.5);
    T.lupa.copy(lupa.position);
    const into = inLag2(t) && t > higT + 0.05 && t < mandaT + 0.1, out = inLag2(t) && t >= mandaT - 0.1 && t < c[6] + 0.1;
    dots.forEach((m, i) => {
      m.visible = false;
      if (into) { const u = ((t - higT - 0.05) * 0.9 - i * 0.17) % 1; if (u > 0 && u < 1) { A.neckAt(Math.round(lerp(NECK_N - 8, 0, u)), m.position); if (u > 0.85) m.position.lerp(T.lupa, (u - 0.85) / 0.15); m.position.z += 0.12; m.visible = true; } }
      if (out) { const u = lin(t, mandaT - 0.1 + i * 0.07, mandaT + 0.6 + i * 0.07); if (u > 0 && u < 1) { const a = i * 0.63 + 0.3, tgt = T.tmp.set(T.body.x + Math.cos(a) * 0.55, T.body.y + 0.12 + Math.sin(a) * 0.32, 0.4); m.position.copy(T.lupa).lerp(tgt, u); m.visible = true; } }
    }); }
  // calendario: hojas que vuelan
  { const cs = inLag2(t) ? popIn(t, c[6] - 0.05, rosa2T - 0.2) : 0;
    cal.visible = cs > 0.01; cal.scale.setScalar(Math.max(cs, 0.001) * 0.95); cal.position.set(-0.32, 2.3 + 0.03 * Math.sin(t * 2), 0.3); cal.rotation.z = -0.05;
    const per = 0.32, n = Math.floor(Math.max(0, t - c[6] - 0.2) / per);
    pages.forEach((p, i) => {
      const order = (i - n % pages.length + pages.length) % pages.length;     // 0 = la de adelante
      const flyT = c[6] + 0.2 + (n + 1) * per, u = 1 - (flyT - t) / per;
      p.visible = order <= 1; p.position.z = 0.04 + (order === 0 ? 0.004 : 0);
      if (order === 0 && t > c[6] + 0.2) { p.rotation.x = -2.6 * clamp01((u - 0.55) / 0.45); p.position.y = 0.26 + 0.25 * clamp01((u - 0.55) / 0.45); } else { p.rotation.x = 0; p.position.y = 0.26; }
    }); }
  // destellos y signos
  sparks.forEach((m, i) => {
    let kk = 0, pos = T.tmp2, dx = 0, dy = 0;
    if (inLag1(t) && i < 4) { kk = popIn(t, caroT, c[2] + 0.1) * (0.6 + 0.4 * Math.sin(t * 8 + i * 1.7)); pos.copy(T.card); dx = [-0.85, 0.85, -0.7, 0.7][i]; dy = [0.32, 0.3, -0.36, -0.36][i]; }
    else if (inWater(t) && i < 6) { kk = popIn(t, fabT + 0.1, camT) * (0.6 + 0.4 * Math.sin(t * 8 + i * 1.7)); pos.copy(algae[[1, 3, 4, 0, 2, 8][i]].position); dx = 0.18; dy = 0.14; }
    else if (inZoo(t) && i < 5) { kk = popIn(t, comidaT, c[8] + 0.2); pos.copy(T.z); dx = Math.cos(i * 1.26 + t * 2) * 0.45; dy = -0.15 + Math.sin(i * 1.26 + t * 2) * 0.25; }
    else if (inEnd(t) && i < 6) { kk = popIn(t, litT - 0.1, END + 2) * (0.7 + 0.3 * Math.sin(t * 7 + i)); pos.copy(T.body); dx = Math.cos(i * 1.05 + t * 1.5) * 0.75; dy = 0.3 + Math.sin(i * 1.05 + t * 1.5) * 0.45; }
    k.glyphAt(m, pos, dx, dy, kk, t * 2 + i);
  });
  k.glyphAt(qMark, T.z, -0.32, 0.02, inZoo(t) ? popIn(t, destT + 0.2, zooT + 0.2) : 0, 0.12 * Math.sin(t * 6));
  k.glyphAt(bang, T.n1, -0.35, 0.2, inNest(t) ? popIn(t, blancosT - 0.05, c[9]) : 0, 0.1 * Math.sin(t * 8));
  hearts.forEach((m, i) => k.glyphAt(m, T.nc, (i ? 0.3 : 0.12), 0.3 + 0.12 * i, inNest(t) ? popIn(t, bucheT + 0.1 * i, padresT) : 0, t * 2));
};

// ---------- cámara ----------
k.shots([
  // laguna: el pichón gris y el adulto rosa
  { t: 0, pos: [0.05, 1.45, 7.6], look: [0.05, 1.2, 0] },
  { t: rosasT - 0.2, pos: [0.55, 1.95, 3.3], look: [0.55, 1.9, 0] },
  { t: grisT - 0.2, pos: [-0.62, 0.85, 3.4], look: [-0.62, 0.62, 0] },
  { t: rosaT - 0.15, pos: [0.75, 1.5, 5.0], look: [0.75, 1.3, 0] },
  // carotenoides y zanahoria
  { t: c[1] + 0.1, pos: [0.45, 1.95, 3.0], look: [0.45, 1.9, 0] },
  { t: pigT - 0.15, pos: [0.15, 1.9, 6.6], look: [0.15, 1.85, 0] },
  { t: caroT - 0.1, pos: [0.1, 2.25, 4.6], look: [0.1, 2.25, 0] },
  { t: naranjaT - 0.2, pos: [0.05, 1.5, 6.2], look: [0.05, 1.45, 0] },
  // bajo el agua: algas
  { t: c[2], pos: [WX, 1.75, 5.4], look: [WX, 1.75, 0], cut: true },
  { t: algasT - 0.1, pos: [WX - 0.5, 1.6, 2.7], look: [WX - 0.5, 1.6, 0] },
  { t: pig2T - 0.1, pos: [WX - 0.3, 1.8, 4.6], look: [WX - 0.3, 1.8, 0] },
  // artemias
  { t: c[3], pos: [WX + 0.6, 1.7, 3.2], look: [WX + 0.6, 1.7, 0] },
  { t: camT + 0.1, pos: [WX + 0.3, 1.75, 5.4], look: [WX + 0.3, 1.75, 0] },
  { t: artT - 0.15, pos: [WX - 0.15, 1.55, 2.7], look: [WX - 0.15, 1.55, 0] },
  { t: comenT - 0.1, pos: [WX + 0.4, 1.7, 4.4], look: [WX + 0.4, 1.7, 0] },
  // el pico entra
  { t: flamT - 0.25, pos: [WX + 0.1, 2.1, 5.4], look: [WX + 0.1, 2.15, 0] },
  { t: todoT, pos: [WX + 0.15, 1.8, 3.4], look: [WX + 0.15, 1.75, 0] },
  // laguna: filtra con el pico dado vuelta
  { t: LAG2, pos: [0.4, 0.95, 5.6], look: [0.4, 0.8, 0], cut: true },
  { t: picoT - 0.2, pos: [0.15, 0.4, 2.5], look: [0.15, 0.25, 0] },
  // hígado
  { t: c[5], pos: [0.55, 1.45, 5.4], look: [0.55, 1.4, 0] },
  { t: higT + 0.7, pos: [0.55, 1.35, 3.7], look: [0.55, 1.3, 0] },
  { t: mandaT - 0.15, pos: [0.6, 1.4, 5.2], look: [0.6, 1.35, 0] },
  // varios años
  { t: c[6], pos: [0.1, 1.7, 6.2], look: [0.1, 1.65, 0] },
  { t: aniosT - 0.2, pos: [-0.02, 2.05, 4.1], look: [-0.02, 2.0, 0] },
  { t: rosa2T - 0.25, pos: [0.5, 1.75, 3.4], look: [0.5, 1.7, 0] },
  // zoológico
  { t: c[7], pos: [ZX + 0.1, 1.35, 5.4], look: [ZX + 0.1, 1.25, 0], cut: true },
  { t: destT - 0.2, pos: [ZX - 0.15, 1.85, 3.3], look: [ZX - 0.15, 1.8, 0] },
  { t: zooT - 0.2, pos: [ZX + 0.45, 1.4, 6.6], look: [ZX + 0.45, 1.2, 0] },
  { t: pig3T - 0.1, pos: [ZX + 0.72, 0.8, 5.2], look: [ZX + 0.72, 0.6, 0] },
  // nidos
  { t: c[8], pos: [NX, 1.3, 6.0], look: [NX, 1.0, 0], cut: true },
  { t: pichonT - 0.2, pos: [NX - 0.15, 1.05, 3.5], look: [NX - 0.15, 0.95, 0] },
  { t: bucheT - 0.1, pos: [NX - 0.22, 1.05, 3.6], look: [NX - 0.22, 1.0, 0] },
  { t: padresT - 0.15, pos: [NX + 0.1, 1.45, 6.2], look: [NX + 0.1, 1.3, 0] },
  { t: blancosT - 0.15, pos: [NX + 0.12, 1.6, 5.6], look: [NX + 0.12, 1.5, 0] },
  // final en la laguna
  { t: c[9], pos: [0.05, 1.45, 7.2], look: [0.05, 1.25, 0], cut: true },
  { t: litT - 0.15, pos: [0.0, 1.35, 5.4], look: [0.0, 1.25, 0] },
  { t: comeT - 0.1, pos: [0.45, 1.85, 3.4], look: [0.45, 1.8, 0] },
], { move: 0.16, push: 0.085, sway: 0.017 });

// ---------- carteles ----------
tag({ text: '¡NO NACEN ROSAS!', big: true, off: BIG, from: 0.6, to: grisT - 0.25 });
tag({ text: 'NACEN GRISES', big: true, off: BIG, from: grisT - 0.15, to: rosaT - 0.2 });
tag({ text: '¡SE LO COMEN!', big: true, off: BIG, from: rosaT, to: c[1] + 0.05 });
tag({ text: 'CAROTENOIDES', big: true, off: [540, 330], from: caroT - 0.1, to: naranjaT - 0.25 });
tag({ text: 'Zanahoria', at: () => T.carrot, off: [230, 220], from: zanT - 0.3, to: c[2] - 0.05 });
tag({ text: 'Algas', at: () => T.alg, off: [-240, -280], from: algasT, to: pig2T - 0.2 });
tag({ text: 'PIGMENTO', big: true, off: BIG, from: pig2T - 0.15, to: c[3] - 0.05 });
tag({ text: 'Artemia', at: () => T.art, off: [220, -260], from: artT - 0.1, to: comenT - 0.15 });
tag({ text: '¡ÑAM!', big: true, off: BIG, from: comenT, to: c[4] - 0.05 });
tag({ text: '¡TODO JUNTO!', big: true, off: BIG, from: todoT - 0.1, to: LAG2 - 0.05 });
tag({ text: 'PICO DADO VUELTA', big: true, off: BIG, from: picoT - 0.1, to: c[5] - 0.05 });
tag({ text: 'Hígado', at: () => T.lupa, off: [-260, 260], from: higT, to: mandaT - 0.1 });
tag({ text: '→ PLUMAS', big: true, off: BIG, from: mandaT, to: c[6] - 0.05 });
tag({ text: 'VARIOS AÑOS', big: true, off: [540, 290], from: aniosT - 0.3, to: c[7] - 0.05 });
tag({ text: '¡SE DESTIÑE!', big: true, off: BIG, from: destT - 0.1, to: zooT - 0.25 });
tag({ text: 'Pigmento en la comida', at: () => T.bowl, off: [230, 150], from: pig3T + 0.1, to: c[8] - 0.05 });
tag({ text: 'Pichón', at: () => T.nc, off: [230, -400], from: pichonT, to: lecheT - 0.1 });
tag({ text: 'Leche de buche', at: () => T.mouth, off: [120, 330], from: lecheT, to: padresT - 0.2 });
tag({ text: '¡CASI BLANCOS!', big: true, off: BIG, from: blancosT - 0.15, to: c[9] - 0.05 });
tag({ text: '¡ES LO QUE COME!', big: true, off: BIG, from: litT - 0.2, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.45);
sfx(grisT - 0.2, 'riser_to', 0.8); sfx(grisT - 0.2, 'boom', 0.35);
sfx(comerT - 0.15, 'splash', 0.6);
sfx(caroT - 0.1, 'riser_to', 0.8); sfx(caroT - 0.1, 'boom', 0.35);
for (let i = 0; i < 4; i++) sfx(fabT + i * 0.08, 'tap', 0.4);
sfx(comenT, 'tap', 0.6); sfx(comenT + 0.25, 'tap', 0.5);
sfx(flamT - 0.25, 'splash', 0.7);
sfx(LAG2 + 0.1, 'splash', 0.5);
sfx(mandaT, 'riser_to', 0.7); sfx(mandaT, 'boom', 0.3);
for (let i = 0; i < 6; i++) sfx(c[6] + 0.2 + (i + 1) * 0.32, 'tap', 0.3);
sfx(destT - 0.1, 'riser_to', 0.8);
sfx(pig3T - 0.05, 'roll', 0.6);
sfx(blancosT - 0.15, 'riser_to', 0.9); sfx(blancosT - 0.15, 'boom', 0.4);
sfx(litT - 0.2, 'boom', 0.4);

k.follow(t => inWater(t) ? T.alg : inZoo(t) ? T.z : inNest(t) ? T.n1 : T.a);
k.run(update);
