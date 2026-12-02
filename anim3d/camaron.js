// Episodio: el corazón del camarón está en la cabeza (canal En 60 Segundos).
// Decorados uno al lado del otro en x: COCINA (0: el cocinero y el camarón que pierde la cabeza) y
// FONDO DEL MAR (40: el camarón protagonista en rayos X, el pez, el coletazo hacia atrás, la sangre azul).
// Sin crueldad: el camarón de la cocina se ríe nervioso, y al final el cocinero le vuelve a poner la cabeza.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('camaron');
const { scene, c, at, END, sfx, tag, BIG } = k;
const SX = 40;
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const v3 = () => new THREE.Vector3();
const Yax = new THREE.Vector3(0, 1, 0), Zax = new THREE.Vector3(0, 0, 1);

// ---------- tiempos ----------
const saca1 = at('saca'), cab1 = at('cabeza'), tambT = at('tambien'), cor1 = at('corazon');
const impT = at('importante', c[1]), adelT = at('adelante', c[1]), cefT = at('cefalotorax', c[1]), cab2 = at('cabeza', c[1]);
const lateT = at('late', c[2]), corT = at('corazon', c[2]), arrT = at('arriba', c[2]), capT = at('caparazon', c[2]);
const estT = at('estomago', c[3]), glaT = at('glandula', c[3]), braT = at('branquias', c[3]);
const cerT = at('cerebro', c[4]), nudT = at('nudito', c[4]), entreT = at('entre', c[4]), ojosT = at('ojos', c[4]);
const colaT = at('cola', c[5]), comeT = at('come', c[5]), musT = at('musculo', c[5]), escT = at('escapar', c[5]);
const pezT = at('pez', c[6]), doblaT = at('dobla', c[6]), golpeT = at('golpe', c[6]), dosT = at('dos', c[6]), saleT = at('sale', c[6]), atrasT = at('atras', c[6]);
const sangT = at('sangre', c[7]), rojaT = at('roja', c[7]), cobreT = at('cobre', c[7]), oxiT = at('oxigeno', c[7]), azulT = at('azulada', c[7]);
const tiraT = at('tira', c[8]), todoT = at('todo', c[8]), come2T = at('come', c[8]), motorT = at('motor', c[8]), huirT = at('huir', c[8]);
const PULL = saca1 + 0.3;                  // el cocinero tira de la cabeza
const F1 = golpeT, F2 = saleT;             // los dos coletazos
const JOIN = huirT - 0.05;                 // le vuelve a poner la cabeza

// ---------- piezas ----------
function ell(parent, color, a, b, cc, x, y, z, w = 0.016, hull = HULL) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), color.isMaterial ? color : flat(color));
  m.scale.set(a, b, cc); m.position.set(x, y, z); m.castShadow = true;
  if (w) { const h = new THREE.Mesh(m.geometry, hull); h.scale.set((a + w) / a, (b + w) / b, (cc + w) / cc); m.add(h); }
  parent.add(m); return m;
}
function rod(parent, a, b, r, color, w = 0.016, r2 = r, hull = HULL) {
  const d = v3().subVectors(b, a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, len, 12), color.isMaterial ? color : flat(color));
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.castShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r2 + w, r + w, len + w * 0.5, 12), hull));
  parent.add(m); return m;
}
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const gradPlane = (w, h, x, y, z, stops) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) })); m.position.set(x, y, z); scene.add(m); return m; };
/** Corazón de caricatura (forma extruida con contorno). */
const heartGeo = (() => {
  const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.12, -0.36, -0.52, -0.14, -0.52, 0.16); s.bezierCurveTo(-0.52, 0.44, -0.2, 0.56, 0, 0.3);
  s.bezierCurveTo(0.2, 0.56, 0.52, 0.44, 0.52, 0.16); s.bezierCurveTo(0.52, -0.14, 0.12, -0.36, 0, -0.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3, curveSegments: 16 }); g.center(); return g;
})();
function heartMesh(parent, color, size) {
  const m = new THREE.Mesh(heartGeo, color.isMaterial ? color : basic(color)); m.scale.setScalar(size);
  const h = new THREE.Mesh(heartGeo, HULL); h.scale.setScalar(1.16); m.add(h); parent.add(m); return m;
}
const halos = [];
function halo(r = 0.6, color = 0xffe14a) {
  const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.88, r, 40), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
  m.renderOrder = 8; m.visible = false; scene.add(m); halos.push(m); return m;
}
function haloAt(m, p, t, k0) { m.visible = k0 > 0.01; if (!m.visible) return; m.position.copy(p); m.position.z += 0.25; const u = (t * 1.4) % 1; m.scale.setScalar(Math.max(k0, 0.001) * (0.8 + 0.5 * u)); m.material.opacity = 0.9 * (1 - u) * Math.min(k0, 1); }
/** Punto a la fracción u de una polilínea de Vector3. */
function pathLerp(out, pts, u) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = pts[i].distanceTo(pts[i - 1]); L.push(l); tot += l; }
  let d = clamp01(u) * tot, j = 0; while (j < L.length - 1 && d > L[j]) { d -= L[j]; j++; }
  return out.lerpVectors(pts[j], pts[j + 1], L[j] ? Math.min(d / L[j], 1) : 0);
}
const muscleTex = canvasTex(128, 64, (g, W, H) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ff8f9b' : '#ff5d73'; g.fillRect(i * W / 8, 0, W / 8, H); } g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 8; i++) g.fillRect(i * W / 8 + 3, 4, 3, H - 8); }, 2, 1);

// =====================================================================================
// EL CAMARÓN: cefalotórax con caparazón, rostro (espina), ojos en pedúnculos, antenas largas, patitas,
// abdomen de 6 segmentos que se curva, abanico de la cola. En "rayos X" el caparazón se vuelve
// transparente y se ven los órganos (corazón, estómago, glándula digestiva, branquias, cerebro, nervio,
// arteria) y el músculo de la cola.
// =====================================================================================
const shrimps = [];
function makeShrimp({ s = 1, color = 0xf59a7a, dark = 0xd9674c, parent = scene, antUp = 1.15 } = {}) {
  const root = new THREE.Group(); parent.add(root);
  const body = new THREE.Group(); root.add(body);
  const hullC = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide }), hullT = hullC.clone();
  const cMat = flat(color, { transparent: true }), tMat = flat(color, { transparent: true }), dMat = flat(dark), lMat = flat(color);
  const base = new THREE.Color(color), xcol = new THREE.Color(0xbdefff);
  // ---- cefalotórax ----
  const ceph = new THREE.Group(); body.add(ceph);
  const shell = ell(ceph, cMat, 0.5, 0.3, 0.27, 0.45, 0.02, 0, 0.022, hullC);
  const ridge = []; for (let i = 0; i < 5; i++) ridge.push(ell(ceph, cMat, 0.06, 0.03, 0.04, 0.2 + i * 0.13, 0.3 - Math.abs(i - 2) * 0.012, 0, 0.012, hullC));
  { const r = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.36, 10), cMat); r.rotation.z = -PI / 2 + 0.35; r.position.set(1.0, 0.2, 0); r.add(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 10), hullC)); ceph.add(r); }
  const cheeks = [disc(ceph, 0.05, new THREE.MeshBasicMaterial({ color: 0xff5a6a, transparent: true, opacity: 0.5 }), 0.66, -0.03, 0.247, 0.032)];
  cheeks[0].rotation.y = 0.35;
  // órganos (solo se ven en rayos X)
  const org = new THREE.Group(); ceph.add(org); org.visible = false;
  const heart = heartMesh(org, 0xe8344a, 0.13); heart.position.set(0.27, 0.17, 0.02);
  const stomach = ell(org, basic(0xb68be8), 0.12, 0.085, 0.09, 0.68, 0.06, 0, 0.012);
  const food = Array.from({ length: 5 }, (_, i) => ell(stomach, basic(0x6b4a9a), 0.18, 0.18, 0.18, -0.4 + i * 0.2, -0.2 + (i % 2) * 0.3, 0.6, 0));
  const gland = new THREE.Group(); org.add(gland); gland.position.set(0.42, -0.02, 0);
  for (const [x, y, r] of [[-0.08, 0.02, 0.1], [0.06, 0.04, 0.09], [0.0, -0.06, 0.09], [-0.15, -0.04, 0.07], [0.13, -0.04, 0.07]]) ell(gland, basic(0xf2b23a), r * 1.1, r, r * 0.9, x, y, 0.02, 0.012);
  const gills = new THREE.Group(); org.add(gills); gills.position.set(0.36, -0.17, 0.1);
  for (let i = 0; i < 6; i++) { const g = ell(gills, basic(0x8fd8f0), 0.03, 0.075, 0.02, -0.15 + i * 0.06, 0, 0, 0.01); g.rotation.z = 0.35; }
  const brain = ell(org, basic(0xfff1d0), 0.05, 0.034, 0.04, 0.86, 0.13, 0.02, 0.012);
  for (const sd of [-1, 1]) rod(org, V(0.86, 0.13, 0.02), V(0.93, 0.2, 0.02 + sd * 0.04), 0.008, basic(0xfff1d0), 0);
  const nerveC = [V(0.86, 0.11, 0.0), V(0.7, -0.12, 0.0), V(0.3, -0.22, 0.0), V(0.02, -0.18, 0.0)];
  for (let i = 1; i < nerveC.length; i++) rod(org, nerveC[i - 1], nerveC[i], 0.01, basic(0xfff1d0), 0.006);
  const aortaC = [V(0.27, 0.17, 0), V(0.6, 0.2, 0), V(0.86, 0.17, 0)];
  for (let i = 1; i < aortaC.length; i++) rod(org, aortaC[i - 1], aortaC[i], 0.012, basic(0xdfe6ea), 0.006);
  rod(org, V(0.27, 0.17, 0), V(0.02, 0.14, 0), 0.012, basic(0xdfe6ea), 0.006);
  // ---- ojos en pedúnculos ----
  const eyes = [[0.9, 0.36, 0.14], [1.05, 0.33, 0.03]].map(([x, y, z], i) => {
    rod(ceph, V(0.84, 0.18, z * 0.7), V(x, y, z), 0.028, lMat, 0.012);
    const E = new THREE.Group(); E.position.set(x, y, z); ceph.add(E);
    const knob = ell(E, lMat, 0.05, 0.05, 0.05, 0, 0, 0, 0.012);
    const ball = ell(E, basic(0xffffff), 0.085, 0.085, 0.085, 0, 0, 0, 0.016);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), INK); E.add(pupil);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), basic(0xffffff)); pupil.add(shine); shine.position.set(0.015, 0.018, 0.03);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 16, PI), INK); arc.position.set(0, -0.01, 0.07); E.add(arc);
    const dash = ell(E, INK, 0.06, 0.014, 0.014, 0, 0, 0.07, 0);
    const brow = ell(E, INK, 0.065, 0.015, 0.015, 0, 0.125, 0.04, 0); brow.userData.s = i ? 1 : -1;
    return { E, ball, pupil, arc, dash, brow };
  });
  // ---- boca ----
  const mouth = new THREE.Group(); mouth.position.set(0.8, -0.08, 0.2); mouth.rotation.y = 0.5; ceph.add(mouth);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 16, PI), INK); smile.rotation.z = PI; smile.position.y = 0.02; mouth.add(smile);
  const frown = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 16, PI), INK); frown.position.y = -0.02; mouth.add(frown);
  const oh = new THREE.Group(); mouth.add(oh); disc(oh, 0.032, INK, 0, 0, 0, 0.04); disc(oh, 0.022, 0x4f1626, 0, -0.002, 0.001, 0.029);
  const flatM = disc(mouth, 0.04, INK, 0, 0, 0, 0.011);
  const open = new THREE.Group(); mouth.add(open); open.position.y = 0.015;
  open.add(new THREE.Mesh(new THREE.CircleGeometry(0.06, 18, PI, PI), INK)); { const cv = new THREE.Mesh(new THREE.CircleGeometry(0.048, 18, PI, PI), basic(0x4f1626)); cv.position.set(0, -0.004, 0.001); open.add(cv); disc(open, 0.02, 0xe8665c, 0, -0.034, 0.002, 0.014); const te = k.plane(open, 0xffffff, 0.07, 0.013, 0, -0.012, 0.002); }
  const sweat = ell(ceph, basic(0x8fd3f5), 0.04, 0.06, 0.03, 0.6, 0.42, 0.16, 0.012); sweat.visible = false;
  // ---- antenas (cadenas de eslabones que ondulan) ----
  function chain(n, len, r, x, y, z) {
    const g0 = new THREE.Group(); g0.position.set(x, y, z); ceph.add(g0); const links = []; let p = g0;
    for (let i = 0; i < n; i++) { const g = new THREE.Group(); if (i) g.position.x = len; p.add(g); rod(g, V(0, 0, 0), V(len, 0, 0), r * (1 - i / n * 0.6), dMat, 0.006); links.push(g); p = g; }
    return { g0, links };
  }
  const ants = [chain(14, 0.12, 0.011, 0.97, 0.16, 0.08), chain(14, 0.115, 0.011, 1.0, 0.15, -0.06), chain(4, 0.08, 0.01, 1.02, 0.12, 0.12), chain(4, 0.08, 0.01, 1.04, 0.1, -0.02)];
  // ---- patitas (5 pares) ----
  const legs = [];
  for (let i = 0; i < 5; i++) for (const zs of [1, -1]) {
    const L = new THREE.Group(); L.position.set(0.3 + i * 0.12, -0.2, zs * 0.12); ceph.add(L);
    rod(L, V(0, 0, 0), V(0, -0.17, 0), 0.016, lMat, 0.008); const kn = new THREE.Group(); kn.position.y = -0.17; L.add(kn);
    rod(kn, V(0, 0, 0), V(0.0, -0.16, 0), 0.013, lMat, 0.008);
    legs.push({ L, kn, i, zs });
  }
  // ---- abdomen ----
  const SEGL = [0.27, 0.26, 0.25, 0.24, 0.22, 0.24], SEGR = [0.27, 0.25, 0.225, 0.2, 0.17, 0.13];
  const segs = [], muscles = [], pleo = [], art = [], nerv = [];
  let parentSeg = body;
  SEGL.forEach((L, i) => {
    const g = new THREE.Group(); g.position.set(i ? -SEGL[i - 1] * 0.9 : 0.05, i ? -0.005 : -0.01, 0); parentSeg.add(g);
    const r = SEGR[i];
    ell(g, tMat, L * 0.66, r, r * 0.92, -L / 2, 0, 0, 0.02, hullT);
    const band = ell(g, dMat, L * 0.12, r * 0.98, r * 0.9, -L * 0.08, 0.004, 0, 0.012, hullT);
    const mu = ell(g, new THREE.MeshBasicMaterial({ map: muscleTex }), L * 0.5, r * 0.72, r * 0.66, -L / 2, -0.01, 0, 0.012); mu.visible = false; muscles.push(mu);
    const a = new THREE.Object3D(); a.position.set(-L / 2, r * 0.62, 0); g.add(a); art.push(a);
    const nv = new THREE.Object3D(); nv.position.set(-L / 2, -r * 0.6, 0); g.add(nv); nerv.push(nv);
    if (i < 5) { const p = new THREE.Group(); p.position.set(-L / 2, -r * 0.8, 0.07); g.add(p); const pm = ell(p, lMat, 0.03, 0.1, 0.018, 0, -0.08, 0, 0.01); pleo.push(p); }
    segs.push(g); parentSeg = g;
  });
  // vena (intestino) y nervio dentro del abdomen: tramos que se rehacen cada cuadro
  const gut = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), basic(0x5a3a2a)); m.visible = false; scene.add(m); return m; });
  const fan = new THREE.Group(); fan.position.set(-SEGL[5] * 0.95, 0, 0); segs[5].add(fan);
  const fanP = [];
  ell(fan, lMat, 0.15, 0.045, 0.05, -0.12, 0, 0.01, 0.012);
  for (const a of [-0.55, -0.25, 0.25, 0.55]) { const p = new THREE.Group(); p.rotation.z = a; fan.add(p); ell(p, lMat, 0.16, 0.05, 0.02, -0.14, 0, 0.03, 0.012); disc(p, 0.04, dark, -0.24, 0, 0.052, 0.02); fanP.push({ p, a }); }
  const T0 = v3(), T1 = v3();
  const S = {
    root, body, ceph, org, heart, stomach, gland, gills, brain, segs, muscles, art, nerv, sweat, s, eyes,
    heartPos: (o = v3()) => heart.getWorldPosition(o), stomachPos: (o = v3()) => stomach.getWorldPosition(o), glandPos: (o = v3()) => gland.getWorldPosition(o),
    gillsPos: (o = v3()) => gills.getWorldPosition(o), brainPos: (o = v3()) => brain.getWorldPosition(o), cephPos: (o = v3()) => shell.getWorldPosition(o),
    tailPos: (o = v3()) => segs[2].localToWorld(o.set(-0.05, 0.05, 0)), eyePos: (o = v3()) => eyes[0].E.getWorldPosition(o),
    /** Puntos de la arteria: corazón -> abdomen (para la sangre). */
    artery(out) { out.length = 0; out.push(heart.getWorldPosition(v3()), ceph.localToWorld(v3().set(0.02, 0.14, 0))); art.forEach(a => out.push(a.getWorldPosition(v3()))); return out; },
    aorta(out) { out.length = 0; aortaC.forEach(p => out.push(ceph.localToWorld(p.clone()))); return out; },
    nerve(out) { out.length = 0; nerveC.forEach(p => out.push(ceph.localToWorld(p.clone()))); nerv.forEach(a => out.push(a.getWorldPosition(v3()))); return out; },
    pose({ t = 0, x = 0, y = 0, z = 0, ry = 0, rz = 0, sc = 1, swim = 1, curl = 0, xC = 0, xT = 0, mood = 'neutral', look = null, split = 0, beat = 0, hl = {}, nervous = 0, kk = 0, flex = 0 }) {
      root.visible = sc > 0.01; root.position.set(x, y, z); root.rotation.set(0, ry, rz); root.scale.setScalar(Math.max(sc, 0.001) * s);
      body.position.y = 0.02 * Math.sin(t * 2.4 + kk);
      // separar la cabeza (cocina)
      ceph.position.set(split * 0.42, split * 0.04, 0); ceph.rotation.z = split * 0.22 + 0.03 * Math.sin(t * 2 + kk);
      segs[0].position.x = 0.05 - split * 0.12; segs[0].rotation.z = -split * 0.18;
      // rayos X
      cMat.opacity = 1 - 0.7 * xC; cMat.color.copy(base).lerp(xcol, xC * 0.6); cMat.depthWrite = xC < 0.05; hullC.color.set(0x1e1428).lerp(new THREE.Color(0x14466e), xC);
      tMat.opacity = 1 - 0.68 * xT; tMat.color.copy(base).lerp(xcol, xT * 0.6); tMat.depthWrite = xT < 0.05; hullT.color.set(0x1e1428).lerp(new THREE.Color(0x14466e), xT);
      dMat.transparent = xT > 0.01; dMat.opacity = 1 - 0.7 * xT;
      org.visible = xC > 0.03;
      const pulse = Math.pow(Math.max(0, Math.sin(t * PI * 2 * 1.5)), 6);
      heart.scale.setScalar(0.13 * (1 + 0.28 * pulse * beat + 0.35 * (hl.heart || 0)));
      stomach.scale.set(0.12 * (1 + 0.3 * (hl.stomach || 0)), 0.085 * (1 + 0.3 * (hl.stomach || 0) + 0.04 * Math.sin(t * 5)), 0.09);
      food.forEach((f, i) => { f.position.y = -0.2 + (i % 2) * 0.3 + 0.08 * Math.sin(t * 4 + i); });
      gland.scale.setScalar(1 + 0.25 * (hl.gland || 0) + 0.03 * Math.sin(t * 3));
      gills.scale.setScalar(1 + 0.35 * (hl.gills || 0)); gills.children.forEach((g, i) => { g.rotation.z = 0.35 + 0.15 * Math.sin(t * 6 + i * 0.8); });
      brain.scale.set(0.05 * (1 + 0.6 * (hl.brain || 0)), 0.034 * (1 + 0.6 * (hl.brain || 0)), 0.04 * (1 + 0.6 * (hl.brain || 0)));
      // cola: curva de reposo + ondulación + coletazo
      segs.forEach((g, i) => { g.rotation.z = (i ? 0.1 : g.rotation.z) + (i ? 0 : 0.06) + curl * (i ? 0.38 : 0.2) + 0.04 * Math.sin(t * 2.6 - i * 0.7 + kk) * swim + flex * 0.12 * Math.sin(t * 14 - i); });
      muscles.forEach((m, i) => { m.visible = xT > 0.03; const f = 1 + (hl.muscle || 0) * (0.12 + 0.08 * Math.sin(t * 12 - i)); m.scale.set(SEGL[i] * 0.5 * f, SEGR[i] * 0.72 * f, SEGR[i] * 0.66 * f); });
      pleo.forEach((p, i) => { p.rotation.z = 0.5 * Math.sin(t * 9 * swim - i * 0.9) * swim + curl * 0.5; });
      fanP.forEach(({ p, a }, i) => { p.rotation.z = a * (1 + 0.25 * Math.sin(t * 3 + i)) * (1 + curl * 0.6); });
      // patitas y antenas
      legs.forEach(({ L, kn, i, zs }) => { L.rotation.z = -0.25 + 0.22 * Math.sin(t * 5 + i * 1.1 + (zs > 0 ? 0 : 1.5)); L.rotation.x = zs * 0.15; kn.rotation.z = 0.5 + 0.2 * Math.sin(t * 5 + i * 1.1 + 0.8); });
      ants.forEach(({ g0, links }, j) => {
        const long = links.length > 6; g0.rotation.z = long ? antUp - 0.1 * j : 0.5; g0.rotation.y = long ? (j ? 0.25 : -0.15) : (j % 2 ? 0.3 : -0.3);
        links.forEach((l, i) => { l.rotation.z = (long ? (antUp > 1 ? 0.2 : 0.06) : -0.1) + (long ? 0.08 : 0.15) * Math.sin(t * 3.2 - i * 0.55 + j * 1.3 + kk) - curl * 0.05; });
      });
      // cara
      const es = mood === 'surprised' ? 1.22 : 1, bl = blinkAt(t, kk);
      const roundE = mood !== 'happy' && mood !== 'effort';
      root.updateMatrixWorld(true);
      eyes.forEach((e, i) => {
        e.ball.visible = e.pupil.visible = roundE; e.arc.visible = mood === 'happy'; e.dash.visible = mood === 'effort';
        e.E.scale.set(es, es * (roundE ? Math.max(1 - 0.92 * bl, 0.08) : 1), es);
        const L0 = look ? e.E.worldToLocal(T0.copy(look)) : T0.set(0.25, 0.05, 1); L0.normalize();
        if (mood === 'cross') L0.set(i ? -0.7 : 0.7, -0.2, 0.7).normalize();
        e.pupil.position.copy(L0).multiplyScalar(0.068); e.pupil.quaternion.setFromUnitVectors(Zax, L0); e.pupil.scale.set(1, 1, 0.45);
        const bt = mood === 'worried' || mood === 'nervous' ? -0.45 : mood === 'surprised' ? -0.1 : mood === 'effort' ? 0.4 : 0;
        e.brow.visible = mood !== 'happy'; e.brow.rotation.z = e.brow.userData.s * bt; e.brow.position.y = mood === 'surprised' ? 0.15 : 0.125;
      });
      smile.visible = mood === 'neutral' || mood === 'cross'; frown.visible = mood === 'worried'; oh.visible = mood === 'surprised'; flatM.visible = mood === 'effort'; open.visible = mood === 'happy' || mood === 'nervous';
      mouth.rotation.z = nervous * 0.18 * Math.sin(t * 22); open.scale.set(1, mood === 'nervous' ? 0.7 + 0.25 * Math.sin(t * 20) : 1, 1);
      sweat.visible = nervous > 0.05; if (sweat.visible) { const u = (t * 0.9) % 1; sweat.position.set(0.62, 0.44 - 0.12 * u, 0.17); sweat.scale.set(0.04 * nervous, 0.06 * nervous, 0.03); }
      root.updateMatrixWorld(true);
      // vena del abdomen (se ve en rayos X)
      for (let i = 0; i < 6; i++) { const m = gut[i]; m.visible = xT > 0.03; if (!m.visible) continue;
        segs[i].localToWorld(T0.set(0, SEGR[i] * 0.45, 0)); (i < 5 ? segs[i + 1].localToWorld(T1.set(0, SEGR[i + 1] * 0.45, 0)) : segs[i].localToWorld(T1.set(-SEGL[i] * 0.9, SEGR[i] * 0.3, 0)));
        m.position.lerpVectors(T0, T1, 0.5); const d = T1.sub(T0); m.scale.set(s * sc, d.length(), s * sc); m.quaternion.setFromUnitVectors(Yax, d.normalize()); }
    },
  };
  shrimps.push(S); return S;
}

// =====================================================================================
// COCINA (x = 0)
// =====================================================================================
surface(scene, tex.tiles({ base: '#e9dcc4', line: '#c9b99a', n: 4 }, 14, 10), 30, 20, 0, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#f4f7fa', line: '#b9cfe0', n: 8, seed: 4 }, 12, 4), 30, 9, 0, 4.5, -2.3);
k.plane(scene, 0x4f8fc8, 30, 0.12, 0, 1.75, -2.28);
// mesada con puertas, mármol arriba
block(scene, 0xf2ede4, -3.4, 3.4, 0, 0.9, -1.25, -2.2, 0.02); block(scene, 0xdcd6cc, -3.45, 3.45, 0.9, 0.98, -1.2, -2.25, 0.016);
for (let i = 0; i < 6; i++) { const x = -3.0 + i * 1.15; block(scene, 0xe3ddd2, x - 0.5, x + 0.5, 0.1, 0.8, -1.22, -1.26, 0.01); disc(scene, 0.035, 0x9aa0a8, x + 0.38, 0.65, -1.215); }
// alacena con frascos
block(scene, 0xb07a44, -3.2, -0.6, 2.4, 2.48, -1.9, -2.25, 0.014);
for (let i = 0; i < 6; i++) { const col = [0xe8604a, 0xffd23a, 0x6fbf73, 0x6fb6e6, 0xf0a03a, 0xc58ad8][i]; rod(scene, V(-3.0 + i * 0.42, 2.48, -2.05), V(-3.0 + i * 0.42, 2.78 + (i % 2) * 0.08, -2.05), 0.12, col, 0.014); rod(scene, V(-3.0 + i * 0.42, 2.78 + (i % 2) * 0.08, -2.05), V(-3.0 + i * 0.42, 2.84 + (i % 2) * 0.08, -2.05), 0.125, 0x7a4b2a, 0.012); }
windowPic(scene, 1.5, 1.3, 1.7, 2.55, -2.28, { sky: '#8fd0f0', curtain: '#e8604a' });
// riel con sartenes que se mecen
rod(scene, V(-0.4, 3.1, -2.1), V(1.0, 3.1, -2.1), 0.02, 0x7d8590, 0.01);
const pans = [-0.2, 0.3, 0.8].map((x, i) => { const g = new THREE.Group(); g.position.set(x, 3.1, -2.05); scene.add(g); rod(g, V(0, 0, 0), V(0, -0.35, 0), 0.02, 0x2b2f3a, 0.01);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.17 + i * 0.03, 0.15 + i * 0.03, 0.05, 24), flat([0x3a3f4a, 0xc8743a, 0x3a3f4a][i])); p.rotation.x = PI / 2; p.position.y = -0.52 - i * 0.03; outlined(p, 0.014); g.add(p); return g; });
// hornalla con olla que humea
block(scene, 0x3a3f4a, 2.2, 3.2, 0.98, 1.04, -1.4, -2.1, 0.014);
const pot = new THREE.Group(); pot.position.set(2.7, 1.04, -1.75); scene.add(pot);
rod(pot, V(0, 0, 0), V(0, 0.42, 0), 0.32, 0xc8443a, 0.02); rod(pot, V(0, 0.42, 0), V(0, 0.46, 0), 0.34, 0xa8342a, 0.014);
for (const sd of [-1, 1]) block(pot, 0x2b2f3a, sd * 0.33, sd * 0.43, 0.32, 0.37, 0.04, -0.04, 0.01);
const steam = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(m); return m; });
// bol con camarones cocidos y limones
{ const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 12, 0, PI * 2, PI / 2, PI / 2), flat(0x6fb6e6, { side: THREE.DoubleSide })); outlined(bowl, 0.016); bowl.position.set(-1.6, 1.3, -1.65); scene.add(bowl);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.035, 8, 14, PI * 1.25), flat(0xff7a52)); outlined(m, 0.012); m.position.set(-1.82 + (i % 3) * 0.2, 1.33 + Math.floor(i / 3) * 0.05, -1.6 + (i % 2) * 0.08); m.rotation.set(0.6, i, 0.3 * i); scene.add(m); }
  for (const x of [-0.9, -0.7]) { ell(scene, 0xffe14a, 0.1, 0.08, 0.08, x, 1.06, -1.5, 0.014); }
  block(scene, 0xc08a54, -0.5, 0.4, 0.98, 1.02, -1.35, -1.8, 0.012); }
const cook = makeToon({ shirt: 0xffffff, hair: 0x4a3222, mustache: true, detail: ['apron', 'buttons', 'collar'], trim: 0x6fb6e6 }); scene.add(cook.root);
{ const toque = new THREE.Group(); toque.position.y = 0.0; toque.rotation.x = -0.08; cook.head.add(toque);
  const band = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.2, 24), flat(0xffffff)), 0.02); band.position.y = 0.34; toque.add(band);
  for (const [x, y, z, r] of [[-0.13, 0.5, 0.02, 0.17], [0.13, 0.5, 0.02, 0.17], [0, 0.56, -0.06, 0.19], [0, 0.5, 0.12, 0.15]]) { const p = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), flat(0xffffff)), 0.02); p.position.set(x, y, z); toque.add(p); } }
const shrK = makeShrimp({ s: 0.55, color: 0xff8a5c, dark: 0xe0603a, antUp: 0.45 });
const heartHalo = halo(0.22, 0xff6a7a);

// =====================================================================================
// FONDO DEL MAR (x = 40)
// =====================================================================================
gradPlane(44, 18, SX - 2, 4.5, -7, [[0, '#5fc0e6'], [0.45, '#2a86bf'], [1, '#14507f']]);
hills(scene, SX - 2, -6.5, [[-8, 4, 0x2f78a8], [-1, 5, 0x2a6f9f], [7, 4.5, 0x2f78a8]]);
surface(scene, tex.grass({ base: '#e0c98f', blade: '#c9ae70', light: '#efdcaa' }, 14, 8), 36, 24, SX - 2, 0.001, 0, true);
const seaRays = Array.from({ length: 7 }, (_, i) => { const g = new THREE.PlaneGeometry(0.8 + (i % 3) * 0.35, 10); g.translate(0, -5, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xdff8ff, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(SX - 8 + i * 2.2, 7.5, -3.5 + (i % 2)); m.rotation.z = 0.22; scene.add(m); return m; });
{ const r = rng(3); for (let i = 0; i < 20; i++) { const s = 0.14 + r() * 0.32; ell(scene, [0x8a8f9e, 0x9a9a8a, 0x7d8590][i % 3], s * 1.4, s, s, SX - 9 + r() * 14, s * 0.5, -3.4 + r() * 2.2, 0.018); }
  const star = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const a = PI / 2 + i * PI / 5, rr = i % 2 ? 0.07 : 0.17; i ? star.lineTo(rr * Math.cos(a), rr * Math.sin(a)) : star.moveTo(rr * Math.cos(a), rr * Math.sin(a)); }
  for (const [x, z, col] of [[-1.8, 1.0, 0xf08a3a], [1.9, 0.8, 0xe8604a], [-4.4, -0.4, 0xf0a03a], [-6.2, 0.9, 0xe8604a]]) { const geo = new THREE.ExtrudeGeometry(star, { depth: 0.03, bevelEnabled: false }); const m = outlined(new THREE.Mesh(geo, flat(col)), 0.012); m.rotation.x = -PI / 2 + 0.25; m.position.set(SX + x, 0.04, z); scene.add(m); }
  // corales ramificados
  for (const [x, z, col] of [[2.6, -1.6, 0xff7aa8], [-3.2, -2.0, 0xffa64a], [-6.8, -1.4, 0xff7aa8], [0.6, -2.6, 0xc58ad8]]) { const g = new THREE.Group(); g.position.set(SX + x, 0, z); scene.add(g);
    rod(g, V(0, 0, 0), V(0, 0.6, 0), 0.06, col, 0.014); for (const [a, h] of [[-0.6, 0.5], [0.5, 0.55], [0.1, 0.7]]) { const top = V(Math.sin(a) * h, 0.5 + Math.cos(a) * h, 0); rod(g, V(0, 0.45, 0), top, 0.045, col, 0.012); ell(g, col, 0.06, 0.06, 0.06, top.x, top.y, 0, 0.012); } }
  // caracolas
  for (const [x, z] of [[0.9, 1.3], [-5.2, 1.4]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 12), flat(0xf4e2c4)); outlined(m, 0.012); m.rotation.z = 1.2; m.position.set(SX + x, 0.08, z); scene.add(m); } }
const weeds = [];
{ const r = rng(12); for (let i = 0; i < 26; i++) { const g = new THREE.Group(); const back = r() < 0.6; g.position.set(SX - 9 + r() * 14, 0, back ? -3.4 + r() * 1.4 : -1.4 + r() * 0.6); scene.add(g); const n = back ? 6 + Math.floor(r() * 6) : 3 + Math.floor(r() * 3); for (let j = 0; j < n; j++) ell(g, [0x3f8a3f, 0x4f9a45, 0x63ad4e][i % 3], 0.07, 0.15, 0.045, 0.03 * Math.sin(j), 0.12 + j * 0.26, 0, 0.012); g.userData.ph = r() * 6; weeds.push(g); } }
function makeFishS(col, s) { const g = new THREE.Group(); scene.add(g); ell(g, col, 0.22, 0.13, 0.08, 0, 0, 0, 0.014); const tl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 3), flat(col)), 0.012); tl.rotation.z = PI / 2; tl.position.x = -0.26; g.add(tl); ell(g, 0xffffff, 0.04, 0.04, 0.03, 0.12, 0.03, 0.06, 0.008); ell(g, INK, 0.02, 0.022, 0.02, 0.135, 0.03, 0.085, 0); g.scale.setScalar(s); g.userData.tl = tl; return g; }
const seaFish = Array.from({ length: 10 }, (_, i) => ({ g: makeFishS([0xffd23a, 0xe8604a, 0x6fd0ff, 0xb7d3a8][i % 4], 0.6 + (i % 3) * 0.25), y: 1.9 + (i * 0.53) % 2.4, z: -2.6 - (i % 3) * 0.6, off: i * 2.3, sp: 0.45 + (i % 4) * 0.12, dir: i % 2 ? 1 : -1 }));
const snow = Array.from({ length: 46 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.013 + (i % 3) * 0.007, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); scene.add(m); return { m, x0: SX - 7 + ((i * 0.618) % 1) * 12, y0: ((i * 0.414) % 1) * 5, z: -1.6 + ((i * 0.27) % 1) * 2.8 }; });
const vents = [[SX - 2.2, -1.2], [SX + 1.6, -1.8], [SX - 5.5, -1.0]];
const ventBub = Array.from({ length: 18 }, (_, i) => ell(scene, 0xe2f7ff, 0.03 + (i % 3) * 0.012, 0.03 + (i % 3) * 0.012, 0.03 + (i % 3) * 0.012, 0, 0, 0, 0.008));
const shr = makeShrimp({ s: 0.85 });
// escáner de rayos X: barra de luz que barre al camarón
const scanG = new THREE.Group(); scene.add(scanG);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 2.2), new THREE.MeshBasicMaterial({ color: 0x9ff6ff, transparent: true, opacity: 0.9, depthTest: false })); m.renderOrder = 7; scanG.add(m);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 2.2), new THREE.MeshBasicMaterial({ color: 0x9ff6ff, transparent: true, opacity: 0.22, depthTest: false, blending: THREE.AdditiveBlending })); glow.renderOrder = 7; scanG.add(glow); }
const cephHalo = halo(0.75), organHalo = halo(0.18), brainHalo = halo(0.12, 0xfff1d0);
// pez grande que ataca (mira hacia -x)
const fish = new THREE.Group(); scene.add(fish);
const fishJaw = new THREE.Group(), fishTail = new THREE.Group(), fishEye = {};
{ ell(fish, 0x4f7fc8, 0.78, 0.46, 0.34, 0, 0, 0, 0.024); ell(fish, 0xcfe3f5, 0.6, 0.22, 0.3, -0.05, -0.2, 0.04, 0);
  for (let i = 0; i < 3; i++) k.plane(fish, 0x3b67a8, 0.06, 0.5 - i * 0.08, 0.15 + i * 0.2, 0.05, 0.332);
  const dor = k.poly(fish, [[-0.3, 0.38], [0.25, 0.42], [0.45, 0.78], [-0.05, 0.62]], 0x3b67a8, 0.03); dor.position.z = 0;
  const sfin = k.poly(fish, [[0.05, -0.1], [0.35, -0.05], [0.42, -0.32]], 0x3b67a8, 0.025); sfin.position.z = 0.34; fish.userData.sfin = sfin;
  fishTail.position.set(0.72, 0, 0); fish.add(fishTail); k.poly(fishTail, [[0, 0], [0.5, 0.42], [0.42, 0], [0.5, -0.42]], 0x3b67a8, 0.035);
  const eg = new THREE.Group(); eg.position.set(-0.4, 0.16, 0.27); fish.add(eg); ell(eg, 0xffffff, 0.12, 0.12, 0.06, 0, 0, 0, 0.016); fishEye.p = ell(eg, INK, 0.055, 0.06, 0.03, -0.04, -0.01, 0.05, 0);
  fishEye.brow = ell(eg, INK, 0.13, 0.025, 0.02, 0, 0.14, 0.05, 0); fishEye.brow.rotation.z = 0.45;
  fishJaw.position.set(-0.72, -0.06, 0.1); fish.add(fishJaw);
  const mo = disc(fishJaw, 0.16, 0x4f1626, 0, 0, 0.12); fishJaw.userData.mo = mo;
  for (let i = 0; i < 4; i++) { const tth = k.poly(mo, [[-0.6 + i * 0.4, 0.85], [-0.4 + i * 0.4, 0.4], [-0.2 + i * 0.4, 0.85]], 0xffffff, 0.06); tth.position.z = 0.01; }
  for (let i = 0; i < 3; i++) { const tth = k.poly(mo, [[-0.45 + i * 0.4, -0.85], [-0.25 + i * 0.4, -0.4], [-0.05 + i * 0.4, -0.85]], 0xffffff, 0.06); tth.position.z = 0.01; } }
const speedL = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false })); scene.add(m); return m; });
const trailBub = Array.from({ length: 14 }, (_, i) => ell(scene, 0xe2f7ff, 0.035 + (i % 3) * 0.015, 0.035 + (i % 3) * 0.015, 0.035 + (i % 3) * 0.015, 0, 0, 0, 0.008));
const puffA = k.puffs(6), puffB = k.puffs(6);
// cronómetro
const watch = new THREE.Group(); scene.add(watch);
const watchHand = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.24), basic(0xe0302a));
{ disc(watch, 0.36, INK, 0, 0, 0); disc(watch, 0.31, 0xffffff, 0, 0, 0.002); for (let i = 0; i < 12; i++) { const m = k.plane(watch, INK, 0.025, 0.06, Math.sin(i * PI / 6) * 0.25, Math.cos(i * PI / 6) * 0.25, 0.004); m.rotation.z = -i * PI / 6; }
  block(watch, 0xc9ced6, -0.06, 0.06, 0.34, 0.46, 0.04, -0.04, 0.012); block(watch, 0xe0302a, -0.1, 0.1, 0.46, 0.52, 0.05, -0.05, 0.012);
  watchHand.geometry.translate(0, 0.1, 0); watchHand.position.z = 0.006; watch.add(watchHand); disc(watch, 0.03, INK, 0, 0, 0.008); }
// flecha "hacia atrás"
const arrow = k.poly(scene, [[0, 0], [0.4, 0.3], [0.4, 0.13], [1.0, 0.13], [1.0, -0.13], [0.4, -0.13], [0.4, -0.3]], 0xffd23a, 0.04);
// sangre: partículas por la arteria, gota roja tachada, cuadrito del cobre, burbujas de oxígeno
const bloodDots = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: 0xdfe6ea })); const o = new THREE.Mesh(m.geometry, HULL); o.scale.setScalar(1.35); m.add(o); m.visible = false; m.renderOrder = 6; scene.add(m); return m; });
const nervePulse = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff6a0, depthTest: false })); m.renderOrder = 9; m.visible = false; scene.add(m); return m; });
const drop = new THREE.Group(); scene.add(drop);
{ const pts = []; for (let i = 0; i <= 20; i++) { const a = -PI / 2 + i / 20 * PI * 2; const r = 0.2; pts.push([Math.cos(a) * r * (1 - 0.0), Math.sin(a) * r]); }
  const sh = new THREE.Shape(); sh.moveTo(0, 0.42); sh.bezierCurveTo(0.08, 0.25, 0.22, 0.12, 0.22, -0.04); sh.bezierCurveTo(0.22, -0.2, 0.1, -0.26, 0, -0.26); sh.bezierCurveTo(-0.1, -0.26, -0.22, -0.2, -0.22, -0.04); sh.bezierCurveTo(-0.22, 0.12, -0.08, 0.25, 0, 0.42);
  k.poly(drop, sh.getPoints(10).map(p => [p.x, p.y]), 0xe0302a, 0.035); disc(drop, 0.04, 0xffffff, -0.08, 0.02, 0.01, 0.06); }
const cuTile = picture(scene, 0.62, 0.7, 0, 0, 0, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9824a'; g.fillRect(12, 12, W - 24, H - 24); g.fillStyle = '#f2a66e'; g.fillRect(12, 12, W - 24, 40);
  g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 40px Montserrat'; g.fillText('29', W * 0.24, 70);
  g.font = '800 150px Montserrat'; g.fillText('Cu', W / 2, H * 0.55); g.font = '800 38px Montserrat'; g.fillText('COBRE', W / 2, H * 0.86); }, 256);
const o2 = Array.from({ length: 4 }, () => k.glyph('O2', '#bff4ff', 0.17));
const blueHalo = halo(0.3, 0x6fb6ff);

// ---------- signos ----------
const qMark = k.glyph('?', '#ffd23a', 0.32), bangS = k.glyph('!', '#ffd23a', 0.55), bangC = k.glyph('!', '#ffd23a', 0.45), qFish = k.glyph('?', '#ffd23a', 0.55), xDrop = k.glyph('X', '#e0302a', 0.45);
const sparks = [0, 1, 2, 3, 4, 5].map(() => k.glyph('✦', '#fff1a8', 0.26));
const seaSparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.24));

// =====================================================================================
// posar todo en el instante t
// =====================================================================================
const T = { a: v3(), b: v3(), c: v3(), hC: v3(), hd: v3(), tl: v3(), hp: v3(), path: [], path2: [] };
const SH0 = V(0.0, 0.86, 0.42);             // camarón de la cocina en las manos del cocinero
const P0 = V(SX, 1.2, 0);                   // camarón del mar

function poseKitchen(t) {
  const on = t < c[1] + 0.1 || t >= c[8] - 0.1, end = t >= c[8] - 0.1;
  cook.root.visible = on; shrK.root.visible = on; heartHalo.visible = false; steam.forEach(m => { m.visible = on; });
  if (!on) return;
  const split = end ? 1 - back(lin(t, JOIN, JOIN + 0.35)) : back(lin(t, PULL, PULL + 0.35));
  const xC = end ? 0.75 * (1 - prog(t, JOIN, JOIN + 0.3)) : 0.75 * prog(t, tambT - 0.2, tambT + 0.2);
  const mood = end ? (t > JOIN + 0.1 ? 'happy' : t > come2T ? 'neutral' : 'surprised') : (t < PULL ? 'nervous' : t < tambT ? 'surprised' : t < cor1 ? 'worried' : 'surprised');
  shrK.pose({ t, x: SH0.x, y: SH0.y + hop(t, JOIN + 0.15, 0.12), z: SH0.z, ry: -0.2, rz: 0.04 * Math.sin(t * 2), swim: 0.6, split, xC, xT: 0, mood, nervous: !end && t < PULL + 0.1 ? 1 : 0,
    look: end ? V(0.3, 1.2, 6) : t > tambT ? V(0.3, 0.7, 1) : V(0.2, 1.1, 6), beat: 1, hl: { heart: end ? 0 : popIn(t, cor1 - 0.1, c[1] + 0.3) * 0.6 }, kk: 0.3 });
  shrK.ceph.localToWorld(T.hC.set(0.45, -0.3, 0.12)); segs2World(T.tl);
  const cookMood = end ? moodAt(t, [[0, 'surprised'], [come2T, 'happy']]) : moodAt(t, [[0, 'sly'], [PULL, 'happy'], [cor1 - 0.1, 'surprised']]);
  cook.pose(alive({ x: -0.32, z: 0.0, face: 0.25, squash: breathe(t) * settle(t, PULL + 0.1, 0.1), y: end ? hop(t, JOIN + 0.1, 0.1) : hop(t, cor1, 0.12), blink: blinkAt(t, 0.4),
    look: end ? (t < come2T ? T.hC.clone().setZ(1.5) : V(T.tl.x, T.tl.y, 1.6)) : t > tambT ? T.hC.clone().setZ(1.2) : V(0.2, 1.4, 4),
    handR: T.hC.clone(), wR: 1, handL: T.tl.clone(), wL: 1, ...cookMood }, t, 1.2));
  shrK.heartPos(T.hp); haloAt(heartHalo, T.hp, t, end ? 0 : popIn(t, cor1 - 0.1, c[1] + 0.3));
  cook.head.getWorldPosition(T.hd);
  k.glyphAt(bangC, T.hd, 0.42, 0.42, end ? popIn(t, tiraT, come2T) : popIn(t, cor1, c[1] + 0.3), 0.1 * Math.sin(t * 7));
  shrK.eyePos(T.a); k.glyphAt(qMark, T.a, 0.05, 0.3, end ? 0 : popIn(t, PULL + 0.3, tambT), 0.12 * Math.sin(t * 6));
  pans.forEach((g, i) => { g.rotation.z = 0.06 * Math.sin(t * 1.6 + i * 1.3) + (t > PULL && t < PULL + 1 ? 0.12 * Math.exp(-3 * (t - PULL)) * Math.sin(12 * (t - PULL)) : 0); });
  steam.forEach((m, i) => { const u = (t * 0.35 + i / 6) % 1; m.position.set(2.7 + 0.15 * Math.sin(t * 1.3 + i * 2), 1.55 + 1.3 * u, -1.75); m.scale.setScalar(0.6 + 1.4 * u); m.material.opacity = 0.6 * Math.sin(PI * u); });
  sparks.forEach((m, i) => { const kk = popIn(t, JOIN + 0.1, END + 2) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); k.glyphAt(m, T.b.set(SH0.x, SH0.y + 0.1, 0.5), [-0.75, 0.8, -0.6, 0.7, -0.2, 0.3][i], [0.3, 0.35, -0.2, -0.25, 0.5, 0.55][i], Math.max(kk, 0), t * 1.5 + i); });
}
function segs2World(out) { return shrK.segs[3].localToWorld(out.set(-0.08, -0.18, 0.12)); }

function poseSea(t) {
  const on = t >= c[1] - 0.1 && t < c[8] + 0.1;
  shr.root.visible = fish.visible = on; [scanG, watch, arrow, drop, cuTile].forEach(o => { o.visible = false; });
  speedL.forEach(m => { m.visible = false; }); trailBub.forEach(m => { m.visible = false; }); bloodDots.forEach(m => { m.visible = false; }); nervePulse.forEach(m => { m.visible = false; });
  [cephHalo, organHalo, brainHalo, blueHalo].forEach(h => { h.visible = false; }); fork.visible = false;
  seaLife(t);
  if (!on) return;
  // --- dónde está el camarón ---
  let x = P0.x, swim = 1, curl = 0;
  if (t < c[1] + 1.4) { x = lerp(SX - 2.6, SX, prog(t, c[1] - 0.1, c[1] + 1.4)); swim = 1.4; }
  const f1 = lin(t, F1, F1 + 0.45), f2 = lin(t, F2, F2 + 0.45);
  if (t >= F1) x = lerp(SX, SX - 2.5, 1 - (1 - f1) ** 3);
  if (t >= F2) x = lerp(SX - 2.5, SX - 4.8, 1 - (1 - f2) ** 3);
  const flipK = (tt) => { const u = t - tt; return u < 0 ? 0 : u < 0.08 ? u / 0.08 : Math.max(0, 1 - (u - 0.08) / 0.35); };
  curl = Math.max(flipK(F1), flipK(F2)) * 1.0 + 0.25 * win(t, doblaT - 0.1, F1, 0.15);
  const flexK = win(t, musT, escT, 0.2);
  const xC = prog(t, impT - 0.05, impT + 0.5), xT = Math.max(0.45 * xC * (1 - prog(t, pezT, pezT + 0.4)), prog(t, colaT, colaT + 0.5) * (1 - prog(t, pezT, pezT + 0.4)), prog(t, sangT - 0.2, sangT + 0.3));
  const xCC = xC * (1 - 0.85 * win(t, pezT, sangT - 0.1, 0.3));
  const mood = t < c[2] ? (t < cefT ? 'neutral' : 'surprised') : t < c[4] ? 'happy' : t < cerT + 0.4 ? 'surprised' : t < entreT ? 'neutral' : t < c[5] ? 'cross' : t < comeT - 0.1 ? 'neutral' : t < musT ? 'worried' : t < escT ? 'effort' : t < pezT ? 'neutral' : t < F1 ? 'surprised' : t < F1 + 0.5 || (t > F2 && t < F2 + 0.5) ? 'effort' : t < c[7] ? 'happy' : t < rojaT ? 'neutral' : t < azulT ? 'surprised' : 'happy';
  const lookP = t > pezT && t < c[7] ? fish.position.clone() : t > comeT - 0.3 && t < musT ? V(SX - 0.7, 3, 0.5) : null;
  shr.pose({ t, x, y: P0.y + 0.05 * Math.sin(t * 1.7) + hop(t, corT, 0.06), z: 0, rz: 0.04 * Math.sin(t * 1.3) + (t > F1 && t < F1 + 0.5 ? 0.12 * Math.sin(PI * f1) : 0), swim, curl, flex: flexK,
    xC: xCC, xT, mood, look: lookP, beat: 1, kk: 1.1, nervous: t > comeT - 0.2 && t < musT ? 1 : 0,
    hl: { heart: popIn(t, corT - 0.1, c[3]) * 0.6, stomach: popIn(t, estT - 0.1, glaT), gland: popIn(t, glaT - 0.1, braT), gills: popIn(t, braT - 0.1, c[4]) + popIn(t, oxiT, azulT + 0.4) * 0.5, brain: popIn(t, cerT - 0.1, c[5]), muscle: win(t, musT - 0.1, escT + 0.4, 0.2) } });
  // escáneres
  if (t > impT - 0.4 && t < impT + 0.9) { scanG.visible = true; scanG.position.set(lerp(SX + 1.4, SX - 0.4, lin(t, impT - 0.4, impT + 0.9)), P0.y + 0.1, 0.5); }
  if (t > colaT - 0.2 && t < colaT + 0.9) { scanG.visible = true; scanG.position.set(lerp(SX + 0.1, SX - 1.8, lin(t, colaT - 0.2, colaT + 0.9)), P0.y, 0.5); }
  shr.cephPos(T.hC); haloAt(cephHalo, T.hC, t, popIn(t, cefT - 0.1, c[2] - 0.2));
  const organT = t < c[3] ? null : t < glaT ? shr.stomachPos(T.a) : t < braT ? shr.glandPos(T.a) : t < c[4] ? shr.gillsPos(T.a) : null;
  if (organT) haloAt(organHalo, organT, t, 1);
  if (t > corT - 0.1 && t < c[3]) haloAt(organHalo, shr.heartPos(T.a), t, popIn(t, corT - 0.1, c[3]));
  haloAt(brainHalo, shr.brainPos(T.b), t, popIn(t, cerT - 0.1, c[5] - 0.2));
  // pulso por el nervio (al decir "nervios")
  if (t > nudT - 0.2 && t < c[5]) { shr.nerve(T.path); nervePulse.forEach((m, i) => { const u = ((t - nudT) * 0.7 + i / 3) % 1; m.visible = true; pathLerp(m.position, T.path, u); }); }
  // el tenedor... no: la cola "que se come" la señala un tenedor que baja y se va
  fork.visible = t > comeT - 0.6 && t < musT + 0.2;
  if (fork.visible) { const d = back(lin(t, comeT - 0.6, comeT - 0.1)) * (1 - prog(t, musT - 0.3, musT + 0.2)); shr.tailPos(T.tl); fork.position.set(T.tl.x + 0.1, lerp(4.2, T.tl.y + 0.3, d) + 0.04 * Math.sin(t * 9), 0.15); fork.rotation.z = 0.25 + 0.1 * Math.sin(t * 5); }
  // pez
  const fx = t < pezT - 0.9 ? SX + 6 : t < F1 ? lerp(SX + 3.3, SX + 1.85, prog(t, pezT - 0.9, F1 - 0.2)) : t < F2 + 0.6 ? SX + 1.85 - 0.35 * prog(t, F1, F1 + 0.3) : lerp(SX + 1.75, SX + 6, prog(t, F2 + 0.6, c[7] + 0.8));
  fish.position.set(fx, P0.y + 0.15 + 0.06 * Math.sin(t * 2.3), -0.1); fish.rotation.z = 0.05 * Math.sin(t * 1.9) + (t > F2 + 0.6 ? 0 : 0); fish.rotation.y = t > F2 + 0.6 ? lerp(0, PI, prog(t, F2 + 0.5, F2 + 0.9)) : 0;
  fishTail.rotation.y = 0.5 * Math.sin(t * (t > pezT - 0.6 && t < F1 ? 14 : 6)); fish.userData.sfin.rotation.x = 0.4 * Math.sin(t * 8);
  const chomp = t < F1 - 0.3 ? 0.6 + 0.2 * Math.sin(t * 6) : t < F1 + 0.15 ? 1 : t < F1 + 0.35 ? 0.05 : 0.25 + 0.1 * Math.sin(t * 5);
  fishJaw.userData.mo.scale.set(0.16, Math.max(0.16 * chomp, 0.012), 1);
  fishEye.p.position.x = t > F1 + 0.3 ? -0.04 + 0.03 * Math.sin(t * 7) : -0.04; fishEye.brow.rotation.z = t > F1 + 0.3 ? -0.3 : 0.45;
  k.glyphAt(qFish, fish.position, -0.2, 0.8, popIn(t, F1 + 0.35, F2 + 0.6), 0.15 * Math.sin(t * 6));
  shr.eyePos(T.c); k.glyphAt(bangS, T.c, 0.0, 0.45, popIn(t, pezT, F1) + popIn(t, cerT, cerT + 0.9) * 0, 0.12 * Math.sin(t * 8));
  // coletazos: líneas de velocidad, burbujas, arena
  const fast = Math.max(win(t, F1, F1 + 0.6, 0.1), win(t, F2, F2 + 0.6, 0.1));
  speedL.forEach((m, i) => { if (fast < 0.02) return; m.visible = true; const u = ((t * 3 + i * 0.27) % 1); m.position.set(x + 1.3 + 1.6 * u, P0.y - 0.35 + (i % 5) * 0.2, 0.4); m.material.opacity = 0.85 * fast * Math.sin(PI * u); m.scale.x = 0.6 + u; });
  trailBub.forEach((m, i) => { const age = t - (i < 7 ? F1 : F2) - (i % 7) * 0.03; if (age < 0 || age > 1.6) return; m.visible = true; const x0 = i < 7 ? SX - 0.3 : SX - 2.8; m.position.set(x0 + 0.4 * ((i * 0.37) % 1) - (i % 7) * 0.25, P0.y - 0.3 + 0.9 * age + 0.2 * Math.sin(i), 0.3); m.scale.setScalar(Math.max(0.04 * (1 - age / 1.6), 0.002)); });
  puffA(t, F1, SX - 0.8, 0.3, 1, 0.12); puffB(t, F2, SX - 3.2, 0.3, 1, 0.12);
  // cronómetro
  const w = popIn(t, dosT - 0.15, saleT + 0.1);
  watch.visible = w > 0.01; watch.scale.setScalar(Math.max(w, 0.001) * 0.8); watch.position.set(SX - 2.0, 2.35 + 0.04 * Math.sin(t * 3), 0.4); watch.rotation.z = 0.06 * Math.sin(t * 4);
  watchHand.rotation.z = -lin(t, dosT, dosT + 0.6) * PI * 2 * 1.5;
  const ar = popIn(t, atrasT - 0.4, c[7] + 0.2); arrow.visible = ar > 0.01; arrow.scale.setScalar(Math.max(ar, 0.001) * 0.9); arrow.position.set(SX - 5.95 - 0.15 * Math.sin(t * 8), P0.y + 0.85, 0.4);
  // sangre: partículas por las arterias, primero casi transparentes, después azules
  if (t > sangT - 0.3 && t < c[8]) {
    shr.artery(T.path); shr.aorta(T.path2);
    const blue = prog(t, oxiT, azulT + 0.1), col = new THREE.Color(0xdfe6ea).lerp(new THREE.Color(0x2f7fff), blue);
    bloodDots.forEach((m, i) => { m.visible = true; const u = ((t * 0.45 + i / 22) % 1); pathLerp(m.position, i % 4 === 3 ? T.path2 : T.path, u); m.position.z += 0.05; m.material.color.copy(col); m.scale.setScalar(0.85 + 0.4 * blue); });
    haloAt(blueHalo, shr.heartPos(T.a), t, popIn(t, azulT - 0.1, c[8]));
  }
  const dr = popIn(t, rojaT - 0.25, cobreT - 0.05); drop.visible = dr > 0.01; drop.scale.setScalar(Math.max(dr, 0.001)); drop.position.set(x + 0.15, P0.y + 0.85 + 0.04 * Math.sin(t * 3), 0.4); drop.scale.multiplyScalar(0.7); drop.rotation.z = 0.1 * Math.sin(t * 4);
  k.glyphAt(xDrop, drop.position, 0, 0.0, popIn(t, rojaT + 0.1, cobreT - 0.05), 0.1);
  const cu = popIn(t, cobreT - 0.15, oxiT + 0.3); cuTile.visible = cu > 0.01; cuTile.scale.setScalar(Math.max(cu, 0.001) * 0.85); cuTile.position.set(x + 0.15, P0.y + 1.0 + 0.04 * Math.sin(t * 2.5), 0.4); cuTile.rotation.z = 0.06 * Math.sin(t * 2);
  shr.gillsPos(T.b);
  o2.forEach((m, i) => { const u = ((t - oxiT) * 0.8 + i / 4) % 1; k.glyphAt(m, T.c.set(T.b.x - 0.75 + 0.7 * u + 0.12 * i, T.b.y - 0.15 - 0.12 * i + 0.1 * u, T.b.z), 0, 0, win(t, oxiT - 0.2, azulT + 0.5, 0.2) * Math.sin(PI * u), 0); });
  seaSparks.forEach((m, i) => { const kk = popIn(t, azulT, c[8] + 0.2) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); k.glyphAt(m, shr.heartPos(T.c), [-0.45, 0.5, -0.35, 0.45][i], [0.3, 0.35, -0.2, -0.25][i], Math.max(kk, 0), t * 1.5 + i); });
}
function seaLife(t) {
  const fast = Math.max(win(t, F1, F1 + 0.6, 0.1), win(t, F2, F2 + 0.6, 0.1));
  seaFish.forEach(f => { const u = ((t * f.sp + f.off) % 18), xx = SX - 2 + (f.dir > 0 ? -9 + u : 9 - u); f.g.position.set(xx, f.y + 0.1 * Math.sin(t * 2 + f.off), f.z); f.g.rotation.y = f.dir > 0 ? 0 : PI; f.g.userData.tl.rotation.y = 0.5 * Math.sin(t * 9 + f.off); });
  weeds.forEach(g => { g.rotation.z = 0.12 * Math.sin(t * 1.3 + g.userData.ph) + 0.15 * fast * Math.sin(t * 10); g.rotation.x = 0.06 * Math.sin(t * 1.1 + g.userData.ph); });
  snow.forEach((s, i) => { s.m.position.set(s.x0 + 0.2 * Math.sin(t * 0.6 + i), ((s.y0 - t * 0.12) % 5 + 5) % 5, s.z); });
  seaRays.forEach((m, i) => { m.material.opacity = 0.07 + 0.04 * Math.sin(t * 1.3 + i); });
  ventBub.forEach((m, i) => { const v = vents[i % 3], u = (t * 0.35 + i / 18 * 3) % 1; m.position.set(v[0] + 0.12 * Math.sin(t * 2 + i), 0.1 + 4.5 * u, v[1]); });
}
// tenedor gigante
const fork = new THREE.Group(); scene.add(fork);
{ const sil = 0xc9ced6; block(fork, sil, -0.05, 0.05, 0.35, 1.5, 0.03, -0.03, 0.014); block(fork, sil, -0.16, 0.16, 0.25, 0.37, 0.035, -0.035, 0.014);
  for (let i = 0; i < 4; i++) block(fork, sil, -0.15 + i * 0.1 - 0.025, -0.15 + i * 0.1 + 0.025, -0.1, 0.27, 0.03, -0.03, 0.012); }

// ---------- cámara ----------
const H0 = V(SX + 0.38, 1.22, 0);
k.shots([
  { t: 0, pos: [0.05, 1.35, 4.6], look: [0.05, 1.2, 0] },
  { t: PULL - 0.05, pos: [0.02, 1.22, 3.9], look: [0.02, 1.1, 0.3] },
  { t: tambT - 0.1, pos: [0.42, 1.12, 2.0], look: [0.42, 1.05, 0.4] },
  { t: c[1], pos: [SX - 1.0, 1.7, 9.0], look: [SX - 1.0, 1.3, 0], cut: true },
  { t: impT - 0.35, pos: [SX - 0.1, 1.35, 6.2], look: [SX - 0.1, 1.2, 0] },
  { t: cefT - 0.1, pos: [SX + 0.4, 1.3, 3.6], look: [SX + 0.4, 1.22, 0] },
  { t: cab2 - 0.15, pos: [SX + 0.55, 1.4, 3.0], look: [SX + 0.5, 1.3, 0] },
  { t: c[2], pos: [SX + 0.24, 1.38, 2.2], look: [SX + 0.24, 1.33, 0] },
  { t: arrT - 0.1, pos: [SX + 0.3, 1.55, 3.0], look: [SX + 0.3, 1.4, 0] },
  { t: capT - 0.15, pos: [SX + 0.35, 1.3, 4.0], look: [SX + 0.4, 1.25, 0] },
  { t: estT - 0.15, pos: [SX + 0.6, 1.28, 2.3], look: [SX + 0.6, 1.25, 0] },
  { t: glaT - 0.1, pos: [SX + 0.35, 1.2, 2.6], look: [SX + 0.35, 1.18, 0], glide: true },
  { t: braT - 0.15, pos: [SX + 0.3, 1.02, 2.3], look: [SX + 0.3, 1.04, 0] },
  { t: c[4], pos: [SX + 0.78, 1.42, 2.1], look: [SX + 0.75, 1.38, 0] },
  { t: nudT - 0.1, pos: [SX + 0.75, 1.5, 2.8], look: [SX + 0.75, 1.5, 0] },
  { t: entreT - 0.15, pos: [SX + 0.85, 1.5, 2.5], look: [SX + 0.82, 1.45, 0] },
  { t: c[5] - 0.05, pos: [SX + 0.85, 1.5, 2.5], look: [SX + 0.82, 1.45, 0] },
  { t: comeT - 0.2, pos: [SX - 0.6, 1.7, 4.4], look: [SX - 0.6, 1.5, 0], glide: true },
  { t: musT - 0.1, pos: [SX - 0.65, 1.2, 3.0], look: [SX - 0.65, 1.15, 0] },
  { t: escT - 0.2, pos: [SX - 0.1, 1.4, 4.6], look: [SX - 0.1, 1.3, 0] },
  { t: c[6], pos: [SX + 1.0, 1.6, 8.6], look: [SX + 1.0, 1.35, 0] },
  { t: doblaT - 0.1, pos: [SX - 0.55, 1.2, 3.6], look: [SX - 0.55, 1.15, 0] },
  { t: F1 - 0.05, pos: [SX + 0.55, 1.55, 9.0], look: [SX + 0.55, 1.3, 0] },
  { t: F1 + 0.5, pos: [SX - 1.7, 1.5, 7.0], look: [SX - 1.7, 1.3, 0], glide: true },
  { t: dosT - 0.2, pos: [SX - 2.3, 1.7, 5.0], look: [SX - 2.3, 1.6, 0] },
  { t: F2 - 0.05, pos: [SX - 3.4, 1.55, 7.6], look: [SX - 3.4, 1.35, 0] },
  { t: atrasT - 0.4, pos: [SX - 4.7, 1.55, 5.4], look: [SX - 4.7, 1.45, 0], glide: true },
  { t: c[7], pos: [SX - 4.55, 1.45, 3.0], look: [SX - 4.55, 1.35, 0] },
  { t: rojaT - 0.3, pos: [SX - 4.5, 1.75, 4.4], look: [SX - 4.5, 1.65, 0] },
  { t: cobreT - 0.2, pos: [SX - 4.6, 1.6, 3.6], look: [SX - 4.6, 1.55, 0] },
  { t: oxiT - 0.15, pos: [SX - 4.5, 1.15, 2.6], look: [SX - 4.5, 1.12, 0] },
  { t: azulT - 0.15, pos: [SX - 4.65, 1.4, 4.9], look: [SX - 4.65, 1.3, 0] },
  { t: c[8], pos: [0.05, 1.35, 4.4], look: [0.05, 1.2, 0], cut: true },
  { t: tiraT - 0.2, pos: [0.5, 1.05, 2.3], look: [0.5, 0.98, 0.4] },
  { t: come2T - 0.25, pos: [-0.35, 1.05, 2.4], look: [-0.35, 1.0, 0.4] },
  { t: huirT - 0.3, pos: [0.0, 1.3, 3.7], look: [0.0, 1.15, 0] },
]);

// ---------- carteles ----------
tag({ text: 'Cabeza', at: () => shrK.cephPos(V(0, 0, 0)), off: [150, 200], from: cab1 + 0.1, to: tambT - 0.1 });
tag({ text: '¡Y el CORAZÓN!', big: true, off: BIG, from: cor1 - 0.1, to: c[1] });
tag({ text: 'Casi todo, ADELANTE', big: true, off: BIG, from: adelT - 0.2, to: cefT - 0.1 });
tag({ text: 'CEFALOTÓRAX', big: true, off: BIG, from: cefT - 0.05, to: c[2] - 0.05 });
tag({ text: 'La "cabeza"', at: () => shr.cephPos(V(0, 0, 0)), off: [-170, 330], from: cab2 - 0.1, to: c[2] });
tag({ text: 'Corazón', at: () => shr.heartPos(V(0, 0, 0)), off: [-200, -300], from: corT - 0.1, to: c[3] });
tag({ text: 'Caparazón', at: () => shr.ceph.localToWorld(V(0.4, 0.31, 0.1)), off: [190, -260], from: capT - 0.1, to: c[3] });
tag({ text: 'Estómago', at: () => shr.stomachPos(V(0, 0, 0)), off: [120, 300], from: estT - 0.05, to: glaT + 0.7 });
tag({ text: 'Glándula digestiva', at: () => shr.glandPos(V(0, 0, 0)), off: [-120, -330], from: glaT - 0.05, to: c[4] });
tag({ text: 'Branquias', at: () => shr.gillsPos(V(0, 0, 0)), off: [-170, 320], from: braT - 0.05, to: c[4] });
tag({ text: 'Cerebro', at: () => shr.brainPos(V(0, 0, 0)), off: [-250, 300], from: cerT - 0.05, to: c[5] - 0.1 });
tag({ text: 'Un nudito de nervios', big: true, off: BIG, from: nudT - 0.1, to: entreT });
tag({ text: 'Cola', at: () => shr.tailPos(V(0, 0, 0)), off: [-120, 300], from: colaT, to: musT - 0.1 });
tag({ text: 'MÚSCULO', big: true, off: BIG, from: musT - 0.1, to: c[6] });
tag({ text: '¡PEZ!', big: true, off: BIG, from: pezT - 0.1, to: doblaT });
tag({ text: '¡Coletazo!', big: true, off: BIG, from: F1 - 0.05, to: dosT - 0.2 });
tag({ text: '0,02 segundos', big: true, off: BIG, from: dosT - 0.1, to: atrasT - 0.4 });
tag({ text: 'Hacia ATRÁS', big: true, off: BIG, from: atrasT - 0.35, to: c[7] });
tag({ text: '¿Roja? NO', big: true, off: BIG, from: rojaT - 0.2, to: cobreT - 0.1 });
tag({ text: 'Tiene COBRE', big: true, off: BIG, from: cobreT - 0.05, to: oxiT - 0.1 });
tag({ text: 'Oxígeno', at: () => shr.gillsPos(V(0, 0, 0)), off: [170, 330], from: oxiT - 0.05, to: azulT - 0.1 });
tag({ text: '¡AZULADA!', big: true, off: BIG, from: azulT - 0.1, to: c[8] });
tag({ text: 'Se tira', at: () => shrK.cephPos(V(0, 0, 0)), off: [170, 260], from: tiraT - 0.1, to: come2T - 0.2 });
tag({ text: 'Casi TODO el camarón', big: true, off: BIG, from: todoT - 0.2, to: come2T - 0.2 });
tag({ text: 'Se come', at: () => shrK.tailPos(V(0, 0, 0)), off: [-150, 280], from: come2T - 0.1, to: END });
tag({ text: 'Su MOTOR para huir', big: true, off: BIG, from: motorT - 0.2, to: END + 1 });

// ---------- sonidos ----------
sfx(PULL, 'pop', 0.9); sfx(PULL + 0.05, 'thud', 0.4);
sfx(cor1 - 0.1, 'riser_to', 0.9); sfx(cor1 - 0.1, 'boom', 0.45);
sfx(impT - 0.4, 'riser', 0.5);
sfx(cefT - 0.05, 'riser_to', 0.8); sfx(cefT - 0.05, 'boom', 0.4);
for (let i = 0; i < 3; i++) sfx(lateT + 0.15 + i * 0.67, 'tap', 0.5);
sfx(colaT - 0.2, 'riser', 0.4); sfx(comeT - 0.1, 'clang', 0.4);
sfx(musT - 0.1, 'boom', 0.45);
sfx(F1, 'splash', 0.8); sfx(F1 + 0.02, 'thud', 0.6); sfx(F1 + 0.18, 'clang', 0.35);
sfx(dosT - 0.1, 'riser_to', 0.8); sfx(F2, 'splash', 0.7);
sfx(rojaT - 0.2, 'tap', 0.6); sfx(cobreT - 0.05, 'clang', 0.35);
sfx(azulT - 0.1, 'riser_to', 0.9); sfx(azulT - 0.1, 'boom', 0.45);
sfx(JOIN + 0.1, 'pop', 0.9); sfx(motorT - 0.2, 'boom', 0.4);

k.follow(t => t < c[1] ? SH0 : t < c[8] ? V(SX, 1.2, 0) : SH0);
k.run(t => { poseKitchen(t); poseSea(t); });
