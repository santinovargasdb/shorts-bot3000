// Episodio: los peces payaso empiezan siendo machos (canal En 60 Segundos).
// Decorados uno al lado del otro en x: ARRECIFE con la anémona y el buzo (0) y la ESCALERA de rocas
// del arrecife donde el grupo se ordena por tamaño (40). Peces payaso, anémona, pez cirujano y corona hechos acá.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('payaso', { sky: [[0, '#8fe0f5'], [0.45, '#3fb0dc'], [1, '#1a6fa0']], light: { ambient: 1.62, sun: 1.9 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
scene.fog = new THREE.Fog(0x4fb8e0, 13, 42);
const TX = 40;
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const v3 = () => new THREE.Vector3();
const ORANGE = 0xff7a1a;

// ---------- tiempos ----------
const machosT = at('machos'), unoT = at('uno'), hembraT = at('hembra');
const anemT = at('anemona', c[1]), picaT = at('pica', c[1]), peroT = at('pero', c[1]), mucT = at('ellos', c[1]);
const grupoT = at('adentro', c[2]), tamT = at('tamano', c[2]), mandaT = at('manda', c[2]);
const jefaT = at('hembra', c[3]), jefa2T = at('jefa', c[3]), segT = at('segundo', c[3]), machoT = at('macho', c[3]), parejaT = at('pareja', c[3]);
const chicosT = at('chicos', c[4]), crecenT = at('crecen', c[4]), echenT = at('para', c[4]);
const desT = at('desaparece', c[5]), convT = at('convierte', c[5]);
const hembra2T = at('hembra', convT);
const grandeT = at('grande', c[6]), subeT = at('sube', c[6]), nuevoT = at('nuevo', c[6]);
const asiT = c[7], nuncaT = at('nunca', c[7]), pareja2T = at('pareja', c[7]);
const realT = at('real', c[8]), peliT = at('pelicula', c[8]), distT = at('distinta', c[8]);

// ---------- piezas ----------
function ell(parent, color, a, b, cc, x, y, z, w = 0.016) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), color.isMaterial ? color : flat(color));
  m.scale.set(a, b, cc); m.userData.r = a; m.position.set(x, y, z); m.castShadow = true;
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
const gradPlane = (w, h, x, y, z, stops) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) })); m.position.set(x, y, z); scene.add(m); return m; };
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };

// =====================================================================================
// PEZ PAYASO: cuerpo naranja con 3 franjas blancas con borde negro (textura sobre la esfera
// acostada), aletas que se mueven, ojos con pupila a los dos lados, boca, pestañas (hembra), mucosa
// =====================================================================================
const clownTex = canvasTex(64, 512, (g, W, H) => {
  g.fillStyle = '#ff7a1a'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ff9a40'; g.fillRect(0, 0, W * 0.5, H);                 // un lado apenas más claro (volumen)
  const band = (cc, w) => { g.fillStyle = '#1e1428'; g.fillRect(0, (cc - w / 2 - 0.016) * H, W, (w + 0.032) * H); g.fillStyle = '#ffffff'; g.fillRect(0, (cc - w / 2) * H, W, w * H); };
  band(0.33, 0.075); band(0.58, 0.085); band(0.87, 0.05);
});
const fishGeo = new THREE.SphereGeometry(1, 40, 24); fishGeo.rotateZ(-PI / 2);
const EA = 0.45, EB = 0.27, EC = 0.17;                                       // semiejes del cuerpo (largo 0,9 a escala 1)
const fishes = [];
function makeClown({ lashes = false } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const b = new THREE.Group(); root.add(b);
  const bodyM = new THREE.Mesh(fishGeo, flat(0xffffff, { map: clownTex })); bodyM.scale.set(EA, EB, EC); bodyM.castShadow = true; b.add(bodyM);
  { const h = new THREE.Mesh(fishGeo, HULL); h.scale.set(1 + 0.02 / EA, 1 + 0.02 / EB, 1 + 0.02 / EC); bodyM.add(h); }
  const finMat = flat(ORANGE);
  // aletas: dorsal en dos lóbulos, anal, pélvicas, cola y pectorales
  const d1 = ell(b, finMat, 0.15, 0.09, 0.022, -0.06, 0.25, 0, 0.016); d1.rotation.z = 0.12;
  const d2 = ell(b, finMat, 0.13, 0.11, 0.022, -0.27, 0.22, 0, 0.016); d2.rotation.z = -0.25;
  ell(b, 0xffffff, 0.05, 0.05, 0.024, -0.18, 0.27, 0, 0.012);
  const an = ell(b, finMat, 0.11, 0.07, 0.022, -0.2, -0.21, 0, 0.016); an.rotation.z = 0.35;
  const pv = ell(b, finMat, 0.07, 0.05, 0.02, 0.1, -0.24, 0, 0.014); pv.rotation.z = -0.4;
  const tail = new THREE.Group(); tail.position.set(-0.42, 0, 0); b.add(tail);
  for (const s of [-1, 1]) { const l = ell(tail, finMat, 0.13, 0.085, 0.022, -0.09, s * 0.07, 0, 0.016); l.rotation.z = s * 0.55; const w = ell(tail, 0xffffff, 0.04, 0.03, 0.024, -0.17, s * 0.12, 0, 0.01); w.rotation.z = s * 0.55; }
  const pecs = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(0.17, -0.07, s * 0.14); b.add(p); const f = ell(p, finMat, 0.085, 0.05, 0.018, -0.07, 0, 0, 0.014); f.rotation.z = -0.2; p.userData.s = s; return p; });
  // ojos (uno por lado), cejas, pestañas y boca
  const eyes = [-1, 1].map(s => {
    const x = 0.355, y = 0.05, z = s * EC * Math.sqrt(Math.max(1 - (x / EA) ** 2 - (y / EB) ** 2, 0.01));
    const n = new THREE.Vector3(x / (EA * EA), y / (EB * EB), z / (EC * EC)).normalize();
    const g = new THREE.Group(); g.position.set(x, y, z).addScaledVector(n, 0.012); b.add(g); g.lookAt(v3().copy(g.position).add(n));
    const round = new THREE.Group(); g.add(round); disc(round, 0.064, INK, 0, 0, 0); disc(round, 0.052, 0xffffff, 0, 0, 0.001, 0.054);
    const pupil = disc(round, 0.027, INK, 0, 0, 0.002, 0.03); const sh = disc(pupil, 0.32, 0xffffff, 0.3, 0.35, 0.001);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 16, PI), INK); arc.position.y = -0.012; g.add(arc);
    const brow = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.022), INK); brow.position.set(0, 0.085, 0.003); g.add(brow);
    const lash = new THREE.Group(); g.add(lash);
    for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.045), INK); l.geometry.translate(0, 0.022, 0); const a = (i - 1) * 0.5 - s * 0.0; l.position.set(Math.sin(a) * 0.06 - 0.01 * s, Math.cos(a) * 0.06, 0.002); l.rotation.z = -a; lash.add(l); }
    return { g, round, pupil, arc, brow, lash, s };
  });
  const mouths = [-1, 1].map(s => {
    const x = 0.425, y = -0.07, z = s * EC * Math.sqrt(Math.max(1 - (x / EA) ** 2 - (y / EB) ** 2, 0.01));
    const n = new THREE.Vector3(x / (EA * EA), y / (EB * EB), z / (EC * EC)).normalize(); n.z += s * 0.8; n.normalize();
    const g = new THREE.Group(); g.position.set(x, y, z).addScaledVector(n, 0.01); b.add(g); g.lookAt(v3().copy(g.position).add(n));
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.01, 6, 14, PI), INK); smile.rotation.z = PI; g.add(smile);
    const oh = new THREE.Group(); g.add(oh); disc(oh, 0.026, INK, 0, -0.01, 0, 0.032); disc(oh, 0.017, 0x4f1626, 0, -0.012, 0.001, 0.022);
    const frown = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.01, 6, 14, PI), INK); frown.position.y = -0.03; g.add(frown);
    return { smile, oh, frown };
  });
  const cheeks = [-1, 1].map(s => { const m = ell(b, new THREE.MeshBasicMaterial({ color: 0xff5a7a, transparent: true, opacity: 0.0 }), 0.03, 0.02, 0.005, 0.29, -0.06, s * 0.125, 0); return m; });
  // mucosa: capa brillante transparente alrededor del cuerpo
  const mucMat = new THREE.MeshBasicMaterial({ color: 0xbff6ff, transparent: true, opacity: 0, depthWrite: false });
  const muc = new THREE.Mesh(fishGeo, mucMat); muc.scale.set(EA + 0.07, EB + 0.07, EC + 0.07); muc.renderOrder = 4; b.add(muc);
  const mucShine = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 30, PI * 0.6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); mucShine.scale.set(EA + 0.04, EB + 0.04, 1); mucShine.position.z = EC + 0.03; mucShine.rotation.z = 0.6; mucShine.renderOrder = 5; b.add(mucShine);
  const tmp = v3(), q = new THREE.Quaternion();
  const F = {
    root, b, s: 1,
    crownPos: (out = v3()) => { root.updateMatrixWorld(true); return b.localToWorld(out.set(0.22, 0.215, 0)); },
    head: (out = v3()) => { root.updateMatrixWorld(true); return b.localToWorld(out.set(0.25, 0.05, 0)); },
    pose({ t = 0, x = 0, y = 0, z = 0, ry = 0, rz = 0, s = 1, swim = 0.35, mood = 'neutral', look = null, kk = 0, mucus = 0, lashes: la = lashes, squash = 1, spin = 0, blush = 0 }) {
      root.visible = s > 0.01; F.s = s;
      root.position.set(x, y + 0.03 * Math.sin(t * 2.3 + kk), z); root.rotation.set(0, ry + spin, rz + 0.05 * Math.sin(t * 1.9 + kk));
      const sq = Math.max(0.5, squash); root.scale.set(Math.max(s, 0.001) / Math.sqrt(sq), Math.max(s, 0.001) * sq, Math.max(s, 0.001) / Math.sqrt(sq));
      const f = 6 + 7 * swim;
      b.rotation.y = (0.05 + 0.1 * swim) * Math.sin(t * f + kk);
      tail.rotation.y = (0.3 + 0.45 * swim) * Math.sin(t * f + kk - 1.1);
      pecs.forEach(p => { p.rotation.y = p.userData.s * (0.35 + 0.35 * Math.sin(t * 9 + kk + p.userData.s)); });
      d2.rotation.x = 0.1 * Math.sin(t * 4 + kk);
      const bl = blinkAt(t, kk), es = mood === 'surprised' ? 1.22 : mood === 'worried' ? 1.06 : 1;
      root.updateMatrixWorld(true);
      eyes.forEach(e => {
        e.round.visible = mood !== 'happy'; e.arc.visible = mood === 'happy';
        e.g.scale.set(es, es * (e.round.visible ? Math.max(1 - 0.92 * bl, 0.08) : 1), 1);
        e.brow.visible = mood === 'angry' || mood === 'worried' || mood === 'surprised';
        e.brow.position.y = mood === 'surprised' ? 0.1 : 0.078; e.brow.rotation.z = mood === 'angry' ? -e.s * 0.0 + 0.4 * (e.s > 0 ? -1 : 1) * -1 : mood === 'worried' ? 0.35 * (e.s > 0 ? 1 : -1) * -1 : 0;
        e.lash.visible = la;
        if (look) { e.g.getWorldPosition(tmp); tmp.subVectors(look, tmp).normalize(); e.g.getWorldQuaternion(q); tmp.applyQuaternion(q.invert()); e.pupil.position.set(THREE.MathUtils.clamp(tmp.x, -1, 1) * 0.018, THREE.MathUtils.clamp(tmp.y, -1, 1) * 0.018, 0.002); }
        else e.pupil.position.set(0, 0, 0.002);
      });
      mouths.forEach(m => { m.smile.visible = mood === 'neutral' || mood === 'happy' || mood === 'sly'; m.oh.visible = mood === 'surprised'; m.frown.visible = mood === 'worried' || mood === 'angry' || mood === 'effort'; m.smile.scale.setScalar(mood === 'happy' ? 1.35 : 1); });
      cheeks.forEach(m => { m.material.opacity = 0.5 * blush; });
      mucMat.opacity = 0.32 * mucus * (0.8 + 0.2 * Math.sin(t * 6 + kk)); muc.visible = mucus > 0.01;
      mucShine.material.opacity = 0.85 * mucus; mucShine.visible = mucus > 0.01; mucShine.rotation.z = 0.6 + 0.4 * Math.sin(t * 2.2);
    },
  };
  fishes.push(F); return F;
}

// pez cirujano amarillo (el que se acerca a la anémona y se pica)
function makeTang() {
  const root = new THREE.Group(); scene.add(root);
  const yel = flat(0xffd23a);
  ell(root, yel, 0.3, 0.27, 0.07, 0, 0, 0, 0.018);
  const sn = ell(root, yel, 0.1, 0.07, 0.05, 0.27, -0.04, 0, 0.014);
  const fin1 = ell(root, yel, 0.24, 0.07, 0.02, -0.02, 0.25, 0, 0.014), fin2 = ell(root, yel, 0.22, 0.06, 0.02, -0.02, -0.24, 0, 0.014);
  const tl = new THREE.Group(); tl.position.x = -0.3; root.add(tl); const tf = ell(tl, yel, 0.1, 0.13, 0.02, -0.08, 0, 0, 0.014);
  ell(root, 0xffffff, 0.04, 0.012, 0.075, -0.25, 0, 0, 0.006);
  const eyes = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0.14, 0.07, s * 0.068); if (s < 0) g.rotation.y = PI; root.add(g); disc(g, 0.055, INK, 0, 0, 0); disc(g, 0.045, 0xffffff, 0, 0, 0.001); const p = disc(g, 0.024, INK, 0.008, 0, 0.002); return { g, p }; });
  return { root, tl, eyes, pose({ t, x, y, z, ry = 0, s = 1, scared = 0, swim = 0.5, kk = 0 }) {
    root.visible = s > 0.01; root.position.set(x, y, z); root.rotation.set(0, ry, 0.05 * Math.sin(t * 2 + kk)); root.scale.set(Math.max(s, 0.001) * 0.7, Math.max(s, 0.001) * 0.58, Math.max(s, 0.001) * 0.7);
    tl.rotation.y = (0.4 + 0.5 * swim) * Math.sin(t * (8 + 8 * swim) + kk);
    eyes.forEach(e => { const es = 1 + 0.35 * scared; e.g.scale.set(es, es * Math.max(1 - 0.9 * blinkAt(t, kk), 0.1), 1); });
  } };
}

// corona
function makeCrown() {
  const g = new THREE.Group(); scene.add(g);
  const gold = flat(0xffd23a);
  const ring = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.08, 24), gold), 0.012); ring.position.y = 0.04; g.add(ring);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const cn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 8), gold), 0.01); cn.position.set(Math.cos(a) * 0.115, 0.125, Math.sin(a) * 0.115); g.add(cn); ell(g, 0xffe98a, 0.018, 0.018, 0.018, Math.cos(a) * 0.115, 0.18, Math.sin(a) * 0.115, 0.006); }
  for (const a of [PI / 2 - 0.5, PI / 2, PI / 2 + 0.5]) ell(g, a === PI / 2 ? 0xe0302a : 0x3b82c4, 0.022, 0.022, 0.012, Math.cos(a) * 0.125, 0.04, Math.sin(a) * 0.125, 0.006);
  g.visible = false; return g;
}

// anémona: pie con rayas, disco y tentáculos que se mecen (cada uno con la punta de otro color)
const anemones = [];
function makeAnemone(x, z, R = 1.2, { col = '#b04a8a', col2 = '#c968a6', tent = 0xf2c9a0, tip = 0x9be07a, n = 80, seed = 1 } = {}) {
  const root = new THREE.Group(); root.position.set(x, 0, z); scene.add(root);
  const stripes = canvasTex(256, 64, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); g.fillStyle = col2; for (let i = 0; i < 16; i++) g.fillRect(i * 16, 0, 7, H); }, 1, 1);
  const col0 = outlined(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.58, R * 0.72, 0.5, 32), flat(0xffffff, { map: stripes })), 0.02); col0.position.y = 0.25; root.add(col0);
  const top = outlined(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.64, R * 0.58, 0.1, 32), flat(0xd98ab8)), 0.016); top.position.y = 0.53; root.add(top);
  const r = rng(seed), tents = [];
  const capGeo = L => { const g = new THREE.CapsuleGeometry(0.055, L, 4, 10); g.translate(0, L / 2 + 0.03, 0); return g; };
  const tentMat = flat(tent), tipMat = flat(tip);
  for (let i = 0; i < n; i++) {
    const a = r() * PI * 2, rr = Math.sqrt(0.08 + 0.92 * r()) * R * 0.62, L = 0.32 + r() * 0.3;
    const g = new THREE.Group(); g.position.set(Math.cos(a) * rr, 0.56, Math.sin(a) * rr); root.add(g);
    const m = outlined(new THREE.Mesh(capGeo(L), tentMat), 0.012); g.add(m);
    const tp = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 8), tipMat); outlined(tp, 0.01); tp.position.y = L + 0.06; g.add(tp);
    const d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), ax = new THREE.Vector3(d.z, 0, -d.x);
    tents.push({ g, ax, d, lean: 0.2 + (rr / (R * 0.62)) * 1.0, ph: r() * 6, tp });
  }
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const A = { root, tents, R, update(t, flare = 0) {
    for (const tt of tents) {
      qa.setFromAxisAngle(tt.ax, tt.lean * (1 + 0.25 * flare) + 0.16 * Math.sin(t * 1.5 + tt.ph + tt.g.position.x * 1.3));
      qb.setFromAxisAngle(tt.d, 0.14 * Math.sin(t * 1.1 + tt.ph * 1.7));
      tt.g.quaternion.multiplyQuaternions(qb, qa);
    }
    root.scale.set(1 + 0.01 * Math.sin(t * 1.3), 1 + 0.02 * Math.sin(t * 1.3 + 1), 1 + 0.01 * Math.sin(t * 1.3));
  } };
  anemones.push(A); return A;
}

// =====================================================================================
// ARRECIFE (decorado común para los dos lugares): agua, arena, rocas, corales, esponjas, algas, estrellas
// =====================================================================================
const weeds = [], fans = [], bgFish = [], bubbleStreams = [], snow = [], rays = [];
function branchCoral(x, z, col, seed, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); const r = rng(seed);
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.45 + (r() - 0.5) * 0.2, top = V(Math.sin(a) * 0.55, 0.65 + r() * 0.4, (r() - 0.5) * 0.2);
    rod(g, V(0, 0, 0), top, 0.06, col, 0.014, 0.05); ell(g, col, 0.065, 0.065, 0.065, top.x, top.y, top.z, 0.012);
    for (let j = 0; j < 2; j++) { const b2 = V(top.x + (j ? 0.18 : -0.18), top.y + 0.25 + r() * 0.15, top.z); const mid = V(top.x * 0.8, top.y * 0.75, top.z); rod(g, mid, b2, 0.04, col, 0.012, 0.035); ell(g, col, 0.045, 0.045, 0.045, b2.x, b2.y, b2.z, 0.01); }
  }
  g.userData.ph = r() * 6; weeds.push(g); return g;
}
const brainTex = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#a9d36a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#6f9a3a'; g.lineWidth = 7; g.lineCap = 'round'; const r = rng(4); for (let i = 0; i < 26; i++) { g.beginPath(); let x = r() * W, y = r() * H; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.quadraticCurveTo(x + 20, y - 20, x, y); } g.stroke(); } });
function brainCoral(x, z, s = 1) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 30, 16, 0, PI * 2, 0, PI / 2), flat(0xffffff, { map: brainTex })); outlined(m, 0.016); m.scale.set(s, s * 0.75, s); m.position.set(x, 0, z); m.receiveShadow = true; scene.add(m); return m; }
function sponges(x, z, col, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  for (const [dx, h, r] of [[0, 0.9, 0.12], [0.22, 0.65, 0.1], [-0.2, 0.55, 0.09]]) { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, h, 18), flat(col)), 0.014); m.position.set(dx, h / 2, 0); g.add(m); const hole = disc(g, r * 0.78, 0x4a2a5a, dx, h + 0.002, 0); hole.rotation.x = -PI / 2; }
  return g; }
function fanCoral(x, y, z, s, col) {
  const m = picture(scene, 1.6 * s, 1.4 * s, x, y, z, (g, W, H) => {
    g.lineCap = 'round'; const cx = W / 2, cy = H; g.strokeStyle = '#1e1428'; g.lineWidth = 16;
    const draw = (lw, colr) => { g.strokeStyle = colr; g.lineWidth = lw; for (let i = 0; i < 11; i++) { const a = PI + 0.25 + i * (PI - 0.5) / 10; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * W * 0.25, cy + Math.sin(a) * H * 0.5, cx + Math.cos(a) * W * 0.46, cy + Math.sin(a) * H * 0.92); g.stroke(); }
      for (let j = 1; j < 5; j++) { g.beginPath(); g.ellipse(cx, cy, W * 0.1 * j, H * 0.2 * j, 0, PI + 0.2, 2 * PI - 0.2); g.stroke(); } };
    draw(14, '#1e1428'); draw(7, col);
  }, 384);
  m.material.side = THREE.DoubleSide; m.userData.ph = x; fans.push(m); return m;
}
function weed(x, z, col, n, ph) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); for (let j = 0; j < n; j++) ell(g, col, 0.07, 0.15, 0.04, 0, 0.12 + j * 0.24, 0, 0.012); g.userData.ph = ph; weeds.push(g); return g; }
const starShape = (() => { const s = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const a = PI / 2 + i * PI / 5, rr = i % 2 ? 0.07 : 0.17; i ? s.lineTo(rr * Math.cos(a), rr * Math.sin(a)) : s.moveTo(rr * Math.cos(a), rr * Math.sin(a)); } return s; })();
function starfish(x, z, col, rot = 0) { const m = outlined(new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.03, bevelEnabled: false }), flat(col)), 0.012); m.rotation.set(-PI / 2 + 0.2, 0, rot); m.position.set(x, 0.04, z); scene.add(m); return m; }
function makeBgFish(col, s, stripe) { const g = new THREE.Group(); scene.add(g); ell(g, col, 0.22, 0.13, 0.08, 0, 0, 0, 0.014); if (stripe) ell(g, stripe, 0.04, 0.125, 0.082, 0.02, 0, 0, 0); const tl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 3), flat(col)), 0.012); tl.rotation.z = PI / 2; tl.position.x = -0.26; g.add(tl); for (const sd of [-1, 1]) { ell(g, 0xffffff, 0.04, 0.04, 0.02, 0.12, 0.03, sd * 0.065, 0.008); ell(g, INK, 0.02, 0.022, 0.01, 0.135, 0.03, sd * 0.08, 0); } g.scale.setScalar(s); g.userData.tl = tl; return g; }

function reef(X, seed) {
  gradPlane(70, 22, X, 7, -9, [[0, '#9fe8f7'], [0.35, '#45b6de'], [1, '#1f78a8']]);
  surface(scene, tex.grass({ base: '#f2dfa6', blade: '#e2c98c', light: '#fff1c8', seed }, 14, 9), 44, 26, X, 0.001, 0, true);
  const r = rng(seed);
  // relieve del fondo: rocas grandes azuladas (lejos) y rocas violetas (cerca)
  for (let i = 0; i < 7; i++) ell(scene, [0x3c8fb8, 0x4a9cc2, 0x3584ae][i % 3], 2.2 + r() * 1.5, 1.2 + r() * 1.4, 1, X - 9 + i * 3, 0.2, -7 + r(), 0);
  for (let i = 0; i < 9; i++) { const s = 0.35 + r() * 0.5; ell(scene, [0x9a7fae, 0x8a6f9e, 0xa88fb8][i % 3], s * 1.5, s, s, X - 6 + i * 1.5 + r() * 0.5, s * 0.4, -3.4 + r() * 0.8, 0.018); }
  for (const [dx, dz, col, s] of [[-3.4, -2.2, 0xff7aa8, 1.0], [2.8, -2.4, 0xf0903a, 1.1], [-5.2, -1.4, 0xb98ae0, 0.9], [4.6, -1.6, 0xff6a5a, 0.9], [1.0, -3.0, 0xc56ad0, 0.8]]) branchCoral(X + dx, dz, col, seed + dx * 10, s);
  for (const [dx, dz, s] of [[-2.2, -1.6, 1.0], [3.6, -0.6, 0.8], [-4.4, 0.2, 0.7], [5.4, 0.8, 0.9]]) brainCoral(X + dx, dz, s);
  sponges(X - 1.2, -2.6, 0xf2c230, 1.0); sponges(X + 2.0, -1.4, 0x9a5fd0, 0.8); sponges(X - 5.0, -2.6, 0xe0602a, 0.9);
  fanCoral(X - 3.0, 1.1, -3.3, 1.2, '#e8508a'); fanCoral(X + 3.4, 1.0, -3.4, 1.1, '#9a5fd0'); fanCoral(X + 0.4, 1.3, -4.4, 1.4, '#f0803a');
  for (let i = 0; i < 16; i++) weed(X - 6 + r() * 12, -3.0 + r() * 2.4, [0x3f9a5f, 0x4fae6a, 0x63c07a][i % 3], 3 + Math.floor(r() * 3), r() * 6);
  starfish(X - 1.6, 1.2, 0xf08a3a, 0.4); starfish(X + 2.6, 1.6, 0xe8604a, 1.2); starfish(X - 3.6, 0.6, 0xffb03a, 2.1);
  for (let i = 0; i < 6; i++) { const sh = ell(scene, [0xfff1e0, 0xffd6c0][i % 2], 0.06, 0.04, 0.05, X - 4 + r() * 8, 0.03, 0.4 + r() * 2, 0.01); }
  for (let i = 0; i < 6; i++) { const g = new THREE.PlaneGeometry(0.8 + (i % 3) * 0.4, 12); g.translate(0, -6, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(X - 6 + i * 2.4, 9, -3 + (i % 2)); m.rotation.z = 0.28; scene.add(m); rays.push(m); }
  for (let i = 0; i < 10; i++) bgFish.push({ g: makeBgFish([0xffd23a, 0x3b82c4, 0x6fd0ff, 0xe8604a, 0xb98ae0][i % 5], 0.6 + (i % 3) * 0.25, i % 5 === 1 ? 0xffd23a : i % 5 === 3 ? 0xffffff : null), X, y: 2.3 + (i * 0.53) % 2.6, z: -2.6 - (i % 3) * 0.7, off: i * 2.3, sp: 0.45 + (i % 4) * 0.12, dir: i % 2 ? 1 : -1 });
  for (let i = 0; i < 3; i++) { const list = Array.from({ length: 7 }, (_, j) => ell(scene, 0xe8fbff, 0.035 + (j % 3) * 0.012, 0.035 + (j % 3) * 0.012, 0.035 + (j % 3) * 0.012, 0, 0, 0, 0.008)); bubbleStreams.push({ list, x: X + [-4.2, 1.6, 4.8][i], z: [-2.0, -2.6, -1.0][i], off: i * 0.37 }); }
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.014 + (i % 3) * 0.007, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); scene.add(m); snow.push({ m, x0: X - 5 + ((i * 0.618) % 1) * 10, y0: ((i * 0.414) % 1) * 5, z: -1.5 + ((i * 0.27) % 1) * 3.5 }); }
}
reef(0, 3); reef(TX, 9);

// ---------- ARRECIFE (x = 0): la anémona grande y el buzo ----------
const A0 = V(0.6, 0, 0.2);
const anem = makeAnemone(A0.x, A0.z, 1.25, { n: 90, seed: 2 });
const diver = makeToon({ shirt: 0x23262d, skin: 0xf6d2ae, hair: null, detail: ['belt'], trim: 0xffd23a }); scene.add(diver.root);
{ const tank = new THREE.Group(); tank.position.set(0, 0.85, -0.22); diver.root.add(tank); rod(tank, V(-0.07, -0.2, 0), V(-0.07, 0.25, 0), 0.07, 0xffd23a, 0.014); rod(tank, V(0.07, -0.2, 0), V(0.07, 0.25, 0), 0.07, 0xffd23a, 0.014);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.315, 28, 16, 0, PI * 2, 0, 1.25), flat(0x23262d)); outlined(hood, 0.018); hood.rotation.x = -0.35; diver.head.add(hood);
  const mask = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 28), flat(0xffd23a)); mask.scale.set(1.25, 0.72, 1); mask.position.set(0, 0.02, 0.27); mask.rotation.x = -0.05; diver.head.add(mask);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), new THREE.MeshBasicMaterial({ color: 0xcff4ff, transparent: true, opacity: 0.25, depthWrite: false })); glass.scale.set(1.25, 0.72, 1); glass.position.set(0, 0.02, 0.285); diver.head.add(glass);
  rod(diver.head, V(0.26, 0.0, 0.1), V(0.3, 0.32, 0.0), 0.022, 0xffd23a, 0.01);
  for (const s of [-1, 1]) { const fl = ell(diver.root, 0xffd23a, 0.07, 0.025, 0.2, s * 0.1, 0.03, 0.12, 0.012); } }
const D0 = V(-1.75, 0, -0.7);
const board = new THREE.Group(); scene.add(board);
block(board, 0x9a6638, -0.12, 0.12, -0.16, 0.16, 0.012, -0.012, 0.01); k.plane(board, 0xffffff, 0.2, 0.24, 0, -0.015, 0.014);
for (let i = 0; i < 4; i++) k.plane(board, 0x9aa0a8, 0.15, 0.012, 0, 0.06 - i * 0.045, 0.016);
{ const f = new THREE.Group(); f.position.set(0.0, 0.02, 0.018); board.add(f); for (const [x, y, s] of [[-0.05, 0.03, 0.3], [0.03, -0.03, 0.22]]) { const m = ell(f, ORANGE, 0.04 * s * 3, 0.022 * s * 3, 0.004, x, y, 0, 0); } }
block(board, 0x9aa0a8, -0.04, 0.04, 0.14, 0.18, 0.02, -0.02, 0.006);
const pencil = new THREE.Group(); scene.add(pencil); rod(pencil, V(0, 0, 0), V(0, 0.2, 0), 0.014, 0xffd23a, 0.008); ell(pencil, 0xf2a0a0, 0.016, 0.02, 0.016, 0, 0.21, 0, 0.006);
const diverBub = Array.from({ length: 6 }, (_, i) => ell(scene, 0xe8fbff, 0.03 + (i % 2) * 0.015, 0.03 + (i % 2) * 0.015, 0.03 + (i % 2) * 0.015, 0, 0, 0, 0.008));
// claqueta de cine (genérica) para el remate
const clap = new THREE.Group(); scene.add(clap);
block(clap, 0x23262d, -0.28, 0.28, -0.22, 0.12, 0.02, -0.02, 0.014);
for (let i = 0; i < 3; i++) k.plane(clap, 0xffffff, 0.48, 0.014, 0, 0.05 - i * 0.09, 0.022);
const clapTop = new THREE.Group(); clapTop.position.set(-0.28, 0.13, 0); clap.add(clapTop);
picture(clapTop, 0.58, 0.09, 0.29, 0.045, 0.021, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); for (let x = -40; x < W + 40; x += 44) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x, H); g.lineTo(x + 22, 0); g.lineTo(x + 44, 0); g.lineTo(x + 22, H); g.fill(); } }, 384);
block(clapTop, 0x1e1428, 0, 0.58, 0.0, 0.09, 0.018, -0.018, 0.006);
picture(clap, 0.58, 0.09, 0, 0.17, 0.023, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); for (let x = -40; x < W + 40; x += 44) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x, H); g.lineTo(x + 22, 0); g.lineTo(x + 44, 0); g.lineTo(x + 22, H); g.fill(); } }, 384);
clap.visible = false;

// ---------- ESCALERA (x = 40): torre de roca con 5 escalones de coral ----------
const LED = [[TX - 0.42, 3.15], [TX + 0.46, 2.42], [TX - 0.42, 1.74], [TX + 0.42, 1.14], [TX - 0.36, 0.58]].map(([x, y]) => ({ x, y }));
{ const r = rng(21);
  for (let i = 0; i < 9; i++) { const y = 0.25 + i * 0.42, s = 0.75 - i * 0.03; ell(scene, [0x9a7fae, 0x8a6f9e, 0xa88fb8][i % 3], s * (0.95 + r() * 0.2), 0.32, 0.55, TX + (r() - 0.5) * 0.15, y, -0.75, 0.02); }
  LED.forEach((L, i) => {
    const slab = ell(scene, [0xff8fa8, 0xf0a05a, 0xffb0c8, 0xf08a6a, 0xd890e0][i], 0.55, 0.085, 0.48, L.x, L.y, -0.12, 0.02); slab.receiveShadow = true;
    for (let j = 0; j < 4; j++) ell(scene, 0xffffff, 0.035, 0.02, 0.035, L.x - 0.35 + j * 0.23, L.y + 0.07, 0.15 - (j % 2) * 0.25, 0.008);
    const sg = k.sign(String(i + 1), 0.2, 0.17, { bg: '#ffd23a' }); sg.position.set(L.x + (L.x < TX ? -0.38 : 0.38), L.y - 0.02, 0.37); scene.add(sg);
  });
  const sg = k.sign('RANGO', 0.7, 0.2, { bg: '#ffffff' }); sg.position.set(TX, 3.72, -0.5); scene.add(sg);
}
const anemT2 = makeAnemone(TX + 1.75, 0.3, 0.75, { n: 40, seed: 7, col: '#c24a5a', col2: '#d8687a', tent: 0xf4d6b0, tip: 0xff8fc8 });

// ---------- personajes ----------
const F = makeClown({ lashes: true });           // hembra
const M = makeClown();                           // macho reproductor
const S1 = makeClown(), S2 = makeClown(), S3 = makeClown(), NEW = makeClown();
const tang = makeTang();
const crown = makeCrown();
const heartPts = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.45); s.bezierCurveTo(-0.55, -0.05, -0.5, 0.42, -0.24, 0.42); s.bezierCurveTo(-0.08, 0.42, 0, 0.3, 0, 0.2); s.bezierCurveTo(0, 0.3, 0.08, 0.42, 0.24, 0.42); s.bezierCurveTo(0.5, 0.42, 0.55, -0.05, 0, -0.45); const p = s.getPoints(8).map(q => [q.x, q.y]); p.pop(); return p; })();
const hearts = Array.from({ length: 4 }, () => { const g = k.poly(scene, heartPts, 0xff5a8a, 0.06); g.visible = false; g.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.depthTest = false; } m.renderOrder = 9; }); return g; });
// barras de "crecimiento" sobre los chicos
const bars = [0, 1, 2].map(() => { const g = new THREE.Group(); scene.add(g); k.plane(g, INK, 0.42, 0.1, 0, 0, 0); k.plane(g, 0xffffff, 0.38, 0.065, 0, 0, 0.001); const fill = k.plane(g, 0x59c36a, 0.38, 0.065, 0, 0, 0.002); fill.geometry.translate(0.19, 0, 0); fill.position.x = -0.19; g.userData.fill = fill; g.visible = false; g.traverse(m => { m.renderOrder = 8; if (m.material) { m.material = m.material.clone(); m.material.depthTest = false; } }); return g; });
const sweat = [0, 1, 2].map(() => { const m = ell(scene, 0x7cc4f0, 0.03, 0.045, 0.03, 0, 0, 0, 0.01); m.visible = false; return m; });
const arrows = Array.from({ length: 4 }, () => { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 4), flat(0xffd23a)), 0.016); m.visible = false; scene.add(m); return m; });
function halo(r = 0.6) { const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.88, r, 40), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 5; m.visible = false; scene.add(m); return m; }
function haloAt(m, p, t, k0) { m.visible = k0 > 0.01; if (!m.visible) return; m.position.copy(p); m.position.z += 0.25; const u = (t * 1.4) % 1; m.scale.setScalar(Math.max(k0, 0.001) * (0.8 + 0.5 * u)); m.material.opacity = 0.9 * (1 - u) * Math.min(k0, 1); }
const haloS1 = halo(0.42), haloF = halo(0.5);
const trail = Array.from({ length: 8 }, (_, i) => ell(scene, 0xe8fbff, 0.04 + (i % 3) * 0.015, 0.04 + (i % 3) * 0.015, 0.04 + (i % 3) * 0.015, 0, 0, 0, 0.008));
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(5);

// signos
const qM = k.glyph('?', '#ffd23a', 0.42), qD = k.glyph('?', '#ffd23a', 0.45), bangT = k.glyph('!', '#ffd23a', 0.42), bangD = k.glyph('!', '#ffd23a', 0.48), bangS = k.glyph('!', '#ffd23a', 0.36), okF = k.glyph('✓', '#59c36a', 0.42);
const sparks = [0, 1, 2, 3, 4, 5].map(() => k.glyph('✦', '#fff1a8', 0.26));
const zaps = [0, 1, 2, 3, 4].map(() => k.glyph('✦', '#ffe14a', 0.3));
const mucSp = [0, 1, 2].map(() => k.glyph('✦', '#ffffff', 0.18));

// =====================================================================================
// posar todo en el instante t
// =====================================================================================
const T = { a: v3(), b: v3(), c: v3(), hD: v3(), crown: v3(), cF: v3() };
/** Nada de un punto a otro entre t0 y t1 (con suavidad); devuelve posición y hacia dónde mira. */
function swimTo(t, t0, t1, p0, p1, out = {}) {
  const u = smooth(lin(t, t0, t1)), moving = t > t0 && t < t1;
  out.x = lerp(p0[0], p1[0], u); out.y = lerp(p0[1], p1[1], u) + (moving ? 0.08 * Math.sin(PI * u) : 0); out.z = lerp(p0[2], p1[2], u);
  out.swim = moving ? 1 : 0.35; out.dir = Math.sign(p1[0] - p0[0]) || 1; return out;
}
const RY = dir => dir > 0 ? -0.55 : PI + 0.55;          // de 3/4 hacia cámara, mirando a la derecha (1) o a la izquierda (-1)
const ledgeSpot = (i, s) => [LED[i].x, LED[i].y + 0.09 + EB * s, 0.12];
const faceFor = i => LED[i].x < TX ? 1 : -1;
const CAM = () => k.camera.position;

// tamaños
const SZ = { F: 0.8, M: 0.64, S1: 0.5, S2: 0.42, S3: 0.35, NEW: 0.27 };

// posiciones en el arrecife (alrededor de la anémona), antes y después del cambio
const R1 = { F: [A0.x - 0.2, 1.9, 0.9, 1], M: [A0.x + 0.9, 1.62, 0.7, -1], S1: [A0.x - 1.15, 1.45, 0.85, 1], S2: [A0.x + 0.25, 1.22, 1.35, -1], S3: [A0.x - 0.6, 1.0, 1.55, 1] };
const R2 = { M: [A0.x - 0.2, 1.9, 0.9, 1], S1: [A0.x + 0.9, 1.62, 0.7, -1], S2: [A0.x - 1.15, 1.45, 0.85, 1], S3: [A0.x + 0.25, 1.22, 1.35, -1], NEW: [A0.x - 0.6, 1.02, 1.55, 1] };

function poseReef(t) {
  const on1 = t < c[2] + 0.05, on2 = t >= c[7] - 0.05;
  anem.update(t, win(t, picaT - 0.1, picaT + 0.6, 0.15));
  diver.root.visible = board.visible = pencil.visible = true;
  tang.root.visible = false;
  // ---------- buzo: anota, se sorprende ----------
  const end = t > c[8] - 0.1;
  const writing = !end && t < c[2];
  diver.pose(alive({ x: D0.x, z: D0.z, y: 0.05 + 0.05 * Math.sin(t * 1.6), face: end ? 0.25 : 0.7, squash: breathe(t) * settle(t, peliT + 0.4, 0.12), blink: blinkAt(t, 0.6),
    look: end ? (t < peliT ? V(D0.x + 0.6, 1.6, 3) : V(D0.x + 0.7, 1.7, 2.6)) : t > hembraT && t < c[1] ? V(R1.F[0], R1.F[1], R1.F[2]) : t > picaT - 0.3 && t < mucT ? V(A0.x + 1.1, 1.1, 1.0) : V(A0.x, 1.3, 1.0),
    handL: V(D0.x + 0.22, 1.05, D0.z + 0.42), wL: 1,
    handR: end ? (t > peliT - 0.1 ? V(D0.x + 0.5, 1.55 + 0.05 * Math.sin(t * 8), D0.z + 0.45) : talk(t, D0.x, D0.z, 1)) : writing ? V(D0.x + 0.2 + 0.04 * Math.sin(t * 9), 1.12 + 0.03 * Math.sin(t * 13), D0.z + 0.46) : V(D0.x + 0.33, 0.95, D0.z + 0.35), wR: 1,
    y2: 0, ...moodAt(t, end ? [[0, 'neutral'], [realT - 0.1, 'surprised'], [distT - 0.2, 'happy']] : [[0, 'neutral'], [hembraT, 'surprised'], [hembraT + 0.8, 'happy'], [picaT, 'surprised'], [mucT, 'happy'], [c[2], 'neutral']]) }, t, 1.2));
  diver.root.position.y += hop(t, hembraT, 0.12) + hop(t, distT, 0.12);
  diver.hand(0, board.position); board.position.y += 0.08; board.position.z += 0.03; board.rotation.set(-0.5, 0.5, 0.1);
  diver.hand(1, pencil.position); pencil.rotation.set(0.3, 0, -0.5);
  diver.head.getWorldPosition(T.hD);
  diverBub.forEach((m, i) => { const u = (t * 0.7 + i / 6) % 1; m.position.set(T.hD.x + 0.32 + 0.07 * Math.sin(t * 5 + i), T.hD.y + 0.35 + 1.4 * u, T.hD.z); m.scale.setScalar(m.userData.r * (0.7 + 0.7 * (1 - u))); });
  k.glyphAt(qD, T.hD, -0.25, 0.6, end ? popIn(t, realT - 0.2, peliT) : popIn(t, 0.25, machosT), 0.15 * Math.sin(t * 6));
  k.glyphAt(bangD, T.hD, 0.1, 0.62, end ? popIn(t, peliT, END + 1) : popIn(t, hembraT, c[1] + 0.3), 0.12 * Math.sin(t * 7));
  // claqueta
  const cl = end ? popIn(t, peliT - 0.15, END + 2) : 0;
  clap.visible = cl > 0.01; clap.scale.setScalar(Math.max(cl, 0.001) * 0.9); clap.position.set(D0.x + 0.95, 1.85 + 0.04 * Math.sin(t * 2.4), D0.z + 0.6); clap.rotation.z = 0.12 * Math.sin(t * 1.8);
  clapTop.rotation.z = t < peliT + 0.35 ? 0.45 * back(lin(t, peliT - 0.1, peliT + 0.15)) : t < peliT + 0.45 ? lerp(0.45, 0, lin(t, peliT + 0.35, peliT + 0.45)) : 0.04 * Math.exp(-6 * (t - peliT - 0.45)) * Math.sin(30 * (t - peliT));

  // ---------- peces en la anémona ----------
  if (on1) {
    const ids = ['F', 'M', 'S1', 'S2', 'S3'], fs = [F, M, S1, S2, S3];
    fs.forEach((f, i) => {
      const id = ids[i]; let [x, y, z, dir] = R1[id];
      x += 0.12 * Math.sin(t * 0.8 + i * 1.7); y += 0.06 * Math.sin(t * 1.4 + i);
      let swim = 0.35, mood = 'neutral', look = CAM(), sq = 1, muc = 0;
      // "machos": cada uno da un saltito en fila
      y += hop(t, machosT - 0.15 + i * 0.1, 0.12);
      if (t > hembraT - 0.1 && t < c[1] + 0.5 && id !== 'F') look = F.crownPos(T.a).clone();
      if (id === 'F') { mood = t > hembraT ? 'happy' : 'neutral'; sq = settle(t, hembraT + 0.2, 0.15); }
      else mood = t > hembraT && t < c[1] ? 'surprised' : 'neutral';
      // "pica": todos se sorprenden; "a ellos no": se meten entre los tentáculos
      if (t > picaT && t < peroT) { mood = 'surprised'; }
      const dive = smooth(lin(t, peroT - 0.05 + i * 0.08, peroT + 0.55 + i * 0.08));
      if (id === 'F') { x = lerp(x, A0.x + 0.05, dive); y = lerp(y, 1.5, dive); z = lerp(z, 0.95, dive); }
      else y -= 0.18 * dive;
      if (dive > 0.05) { swim = 0.35 + 0.6 * win(t, peroT, mucT, 0.2); if (t > peroT + 0.3) mood = 'happy'; }
      if (id === 'F') muc = smooth(lin(t, mucT - 0.15, mucT + 0.3));
      else muc = 0.6 * smooth(lin(t, mucT + 0.3, mucT + 0.8));
      f.pose({ t, x, y, z, ry: RY(dir) + 0.15 * Math.sin(t * 0.9 + i), s: SZ[id], swim, mood, look, kk: i * 0.9, mucus: muc, squash: sq });
    });
    NEW.root.visible = false;
    // corona en la hembra
    const cr = back(lin(t, hembraT - 0.1, hembraT + 0.2));
    F.crownPos(T.crown);
    crown.visible = cr > 0.01; crown.position.copy(T.crown); crown.position.y += 0.8 * (1 - lin(t, hembraT - 0.1, hembraT + 0.2)); crown.scale.setScalar(Math.max(cr, 0.001) * SZ.F); crown.rotation.set(0, F.root.rotation.y, -0.2);
    sparks.forEach((m, i) => { const kk = popIn(t, hembraT + 0.1, c[1] + 0.3) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); const a = i / 6 * PI * 2 + t; k.glyphAt(m, T.crown, Math.cos(a) * 0.4, 0.1 + Math.sin(a) * 0.25, Math.max(kk, 0), t * 2 + i); });
    // pez cirujano que se pica
    const tg = t < picaT ? swimTo(t, anemT - 0.3, picaT, [A0.x + 3.4, 1.5, 1.1], [A0.x + 1.18, 1.0, 1.05]) : swimTo(t, picaT + 0.15, picaT + 0.8, [A0.x + 1.18, 1.0, 1.05], [A0.x + 3.8, 2.8, 0.8]);
    const scared = win(t, picaT - 0.02, picaT + 1.0, 0.08);
    tang.root.visible = t > anemT - 0.4 && t < picaT + 0.85;
    const jit = t > picaT && t < picaT + 0.25 ? 0.04 * Math.sin(t * 90) : 0;
    tang.pose({ t, x: tg.x + jit, y: tg.y, z: tg.z, ry: t < picaT ? PI + 0.45 : -0.4, s: tang.root.visible ? 1 : 0, scared, swim: t < picaT ? 0.5 : 1.2 });
    T.b.set(A0.x + 1.05, 1.0, 1.05);
    zaps.forEach((m, i) => { const kk = popIn(t, picaT - 0.02, picaT + 0.7); const a = i / 5 * PI * 2 + t * 6; k.glyphAt(m, T.b, Math.cos(a) * 0.35, Math.sin(a) * 0.3, kk, t * 5 + i); });
    k.glyphAt(bangT, T.c.set(tg.x, tg.y, tg.z), 0.05, 0.5, popIn(t, picaT, picaT + 0.85), 0.1 * Math.sin(t * 9));
    F.head(T.cF);
    mucSp.forEach((m, i) => { const u = (t * 0.8 + i / 3) % 1; k.glyphAt(m, T.cF, -0.25 + i * 0.22, 0.2 + 0.25 * Math.sin(PI * u), (t > mucT && t < c[2] ? 1 : 0) * Math.sin(PI * u), t * 2 + i); });
    k.glyphAt(okF, T.cF, -0.05, 0.55, popIn(t, peroT + 0.4, mucT - 0.1), 0.1 * Math.sin(t * 6));
  }
  if (on2) {
    const ids = ['M', 'S1', 'S2', 'S3', 'NEW'], fs = [M, S1, S2, S3, NEW], sizes = [0.8, 0.64, 0.5, 0.42, 0.27];
    F.root.visible = false;
    fs.forEach((f, i) => {
      let [x, y, z, dir] = R2[ids[i]];
      x += 0.12 * Math.sin(t * 0.8 + i * 1.7); y += 0.06 * Math.sin(t * 1.4 + i);
      y += hop(t, asiT + 0.05 + i * 0.08, 0.1) + hop(t, distT - 0.1 + i * 0.06, 0.15);
      const mood = t > nuncaT - 0.2 ? 'happy' : 'neutral';
      f.pose({ t, x, y, z, ry: RY(dir) + 0.15 * Math.sin(t * 0.9 + i), s: sizes[i], swim: 0.4, mood, look: CAM(), kk: i * 0.9, lashes: i === 0, blush: i < 2 ? win(t, pareja2T - 0.3, END + 1, 0.2) : 0 });
    });
    M.crownPos(T.crown); crown.visible = true; crown.position.copy(T.crown); crown.scale.setScalar(0.8); crown.rotation.set(0, M.root.rotation.y, -0.2);
    // corazones entre la pareja
    M.head(T.a); S1.head(T.b); T.c.lerpVectors(T.a, T.b, 0.5);
    hearts.forEach((h, i) => { const u = (t * 0.6 + i / 4) % 1, kk = popIn(t, pareja2T - 0.35, END + 1) * Math.sin(PI * u); h.visible = kk > 0.01; h.position.set(T.c.x + 0.2 * Math.sin(i * 2 + t), T.c.y + 0.3 + 0.7 * u, T.c.z + 0.3); h.scale.setScalar(Math.max(kk, 0.001) * 0.32); h.rotation.z = 0.2 * Math.sin(t * 3 + i); });
    sparks.forEach((m, i) => { const kk = popIn(t, distT - 0.2, END + 2) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); const a = i / 6 * PI * 2 + t; k.glyphAt(m, T.crown, Math.cos(a) * 0.4, 0.1 + Math.sin(a) * 0.25, Math.max(kk, 0), t * 2 + i); });
  }
}

function poseTower(t) {
  const on = t >= c[2] - 0.05 && t < c[7] + 0.05;
  bars.forEach(b => { b.visible = false; }); sweat.forEach(m => { m.visible = false; }); arrows.forEach(m => { m.visible = false; }); trail.forEach(m => { m.visible = false; });
  haloS1.visible = haloF.visible = false;
  anemT2.update(t, 0);
  if (!on) { if (t >= c[2] && t < c[7]) hearts.forEach(h => { h.visible = false; }); return; }
  hearts.forEach(h => { h.visible = false; });
  const look = CAM();
  // --- hembra: llega a su escalón, recibe la corona, mira mal a los chicos, desaparece ---
  let f = swimTo(t, c[2] - 0.05, grupoT + 0.5, [TX - 3.2, 4.4, 0.4], ledgeSpot(0, SZ.F));
  let fdir = t < grupoT + 0.5 ? 1 : faceFor(0);
  const lunge = win(t, echenT - 0.05, echenT + 0.75, 0.15);
  let fy = f.y - 0.22 * lunge, fx = f.x + 0.25 * lunge;
  const gone = smooth(lin(t, desT - 0.05, desT + 0.55));
  fy += 4.5 * gone * gone; fx += 0.4 * gone;
  F.pose({ t, x: fx, y: fy, z: f.z, ry: RY(fdir) - 0.4 * lunge + (gone > 0 ? -0.6 * gone : 0), rz: 0.9 * gone, s: t > desT + 0.6 ? 0 : SZ.F, swim: Math.max(f.swim, gone > 0 ? 1.3 : 0, lunge), kk: 0.3,
    mood: lunge > 0.3 ? 'angry' : t > jefaT ? 'happy' : 'neutral', look: lunge > 0.3 ? V(TX, 1.2, 0.3) : look, squash: settle(t, jefaT + 0.25, 0.15) });
  trail.forEach((m, i) => { const u = (t - desT - i * 0.06) / 0.9; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(LED[0].x + 0.1 * Math.sin(i * 2.3) + 0.3 * u, LED[0].y + 0.3 + 2.4 * u * u + i * 0.05, 0.2); m.scale.setScalar(m.userData.r * (1 - 0.5 * u)); });
  puffA(t, desT, LED[0].x, 0.2, 1, LED[0].y + 0.25);
  // --- macho: escalón 2, después se vuelve hembra y sube al 1 ---
  const m0 = swimTo(t, c[2] + 0.1, grupoT + 0.7, [TX + 3.2, 3.6, 0.4], ledgeSpot(1, SZ.M));
  const up = smooth(lin(t, convT - 0.05, hembra2T + 0.1));
  const grow = lerp(SZ.M, SZ.F, back(lin(t, convT, hembra2T + 0.05)));
  const spot1 = ledgeSpot(0, SZ.F);
  const mx = lerp(m0.x, spot1[0], up), my = lerp(m0.y, spot1[1], up) + 0.12 * Math.sin(PI * up), mz = lerp(m0.z, spot1[2], up);
  const mdir = t < grupoT + 0.7 ? -1 : up > 0.5 ? faceFor(0) : faceFor(1);
  const isFem = t > hembra2T - 0.05;
  M.pose({ t, x: mx, y: my, z: mz, ry: RY(mdir), spin: 2 * PI * smooth(lin(t, convT - 0.05, hembra2T)), s: t < convT ? SZ.M : grow, swim: Math.max(m0.swim, up > 0 && up < 1 ? 1 : 0), kk: 1.1,
    mood: t > desT && t < convT ? 'surprised' : t > hembra2T ? 'happy' : t > machoT - 0.1 && t < c[4] ? 'happy' : t > echenT && t < desT ? 'neutral' : 'neutral',
    look: t > desT - 0.1 && t < convT ? V(LED[0].x, 5, 0.3) : t > segT && t < c[4] ? F.head(T.a).clone() : look, lashes: isFem, squash: settle(t, hembra2T + 0.1, 0.18), blush: win(t, parejaT - 0.3, c[4] + 0.3, 0.2) });
  // corazón entre la pareja ("su pareja")
  if (t > parejaT - 0.4 && t < c[4] + 0.6) { F.head(T.a); M.head(T.b); T.c.lerpVectors(T.a, T.b, 0.5);
    hearts.forEach((h, i) => { const u = (t * 0.7 + i / 4) % 1, kk = popIn(t, parejaT - 0.35, c[4] + 0.6) * Math.sin(PI * u); h.visible = kk > 0.01; h.position.set(T.c.x + 0.15 * Math.sin(i * 2 + t), T.c.y + 0.1 + 0.6 * u, 0.6); h.scale.setScalar(Math.max(kk, 0.001) * 0.28); h.rotation.z = 0.2 * Math.sin(t * 3 + i); }); }
  // --- los chicos ---
  const smalls = [[S1, 'S1', 2, 1.15], [S2, 'S2', 3, 1.25], [S3, 'S3', 4, 1.35]];
  smalls.forEach(([fish, id, li, arr], j) => {
    const e = swimTo(t, c[2] + 0.2 + j * 0.15, grupoT + 0.8 + j * 0.15, [j % 2 ? TX + 3.0 : TX - 3.0, 1.2 + j * 0.2, 0.5], ledgeSpot(li, SZ[id]));
    const t0 = subeT + j * 0.25, mv = smooth(lin(t, t0, t0 + 0.6));
    const s = id === 'S1' ? lerp(SZ.S1, SZ.M, back(lin(t, subeT + 0.3, nuevoT))) : SZ[id];
    const to = ledgeSpot(li - 1, s);
    const x = lerp(e.x, to[0], mv), y = lerp(e.y, to[1], mv) + 0.1 * Math.sin(PI * mv), z = e.z;
    const dir = t < grupoT + 0.8 + j * 0.15 ? (j % 2 ? -1 : 1) : mv > 0.5 ? faceFor(li - 1) : faceFor(li);
    const fear = win(t, echenT + 0.05, desT - 0.1, 0.15);
    const mood = fear > 0.3 ? 'worried' : (id === 'S1' && t > nuevoT) ? 'happy' : t > desT && t < hembra2T ? 'surprised' : t > hembra2T + 0.2 ? 'happy' : 'neutral';
    fish.pose({ t, x: x - (faceFor(li) * 0.08) * fear, y: y - 0.05 * fear, z, ry: RY(dir), s, swim: Math.max(e.swim, mv > 0 && mv < 1 ? 1 : 0), mood, kk: 2 + j, look: fear > 0.3 ? F.head(T.a).clone() : look, squash: (1 - 0.08 * fear) * settle(t, nuevoT, id === 'S1' ? 0.18 : 0) });
    // barra de crecimiento: se llena muy despacio
    const bk = popIn(t, crecenT - 0.1, desT - 0.2);
    const b = bars[j]; b.visible = bk > 0.01;
    if (b.visible) { fish.head(T.b); b.position.set(LED[li].x, LED[li].y + 0.2 + 2 * EB * SZ[id] + 0.18, 0.5); b.scale.setScalar(Math.max(bk, 0.001) * (0.8 + 0.4 * SZ[id])); b.userData.fill.scale.x = Math.max(0.04 + 0.12 * prog(t, crecenT, echenT) + 0.01 * Math.sin(t * 3 + j), 0.001); }
    if (fear > 0.05) { const m = sweat[j]; fish.head(T.b); const u = (t * 1.5 + j / 3) % 1; m.visible = true; m.position.set(T.b.x - faceFor(li) * 0.1, T.b.y + 0.18 - 0.25 * u, T.b.z + 0.2); m.scale.set(0.03 * (1 - 0.6 * u), 0.045 * (1 - 0.6 * u), 0.03); }
  });
  // el nuevito que llega abajo
  const nw = swimTo(t, nuevoT - 0.25, c[7] - 0.05, [TX + 2.8, 0.9, 0.5], ledgeSpot(4, SZ.NEW));
  NEW.pose({ t, x: nw.x, y: nw.y, z: nw.z, ry: RY(t < c[7] - 0.05 ? -1 : faceFor(4)), s: t > nuevoT - 0.3 ? SZ.NEW : 0, swim: nw.swim, kk: 5, mood: 'happy', look });
  // corona: cae sobre la hembra; cuando ella se va queda flotando; después vuela al macho que cambió
  F.crownPos(T.a); M.crownPos(T.b);
  const drop = back(lin(t, jefaT - 0.15, jefaT + 0.15));
  if (t < desT) { crown.position.copy(T.a); crown.position.y += 0.9 * (1 - lin(t, jefaT - 0.15, jefaT + 0.15)); crown.scale.setScalar(Math.max(drop, 0.001) * SZ.F); crown.rotation.set(0, F.root.rotation.y, -0.2); crown.visible = drop > 0.01; }
  else {
    const fl = V(LED[0].x, LED[0].y + 0.75 + 0.06 * Math.sin(t * 3), 0.2);
    const fly = smooth(lin(t, convT + 0.1, hembra2T));
    crown.visible = true; crown.position.lerpVectors(fl, T.b, fly); crown.position.y += 0.25 * Math.sin(PI * fly);
    crown.scale.setScalar(lerp(SZ.F, M.s, fly)); crown.rotation.set(0, lerp(t * 2, M.root.rotation.y, fly), lerp(0.3 * Math.sin(t * 3), -0.2, fly));
  }
  F.head(T.a); haloAt(haloF, T.a, t, popIn(t, jefaT, segT - 0.1));
  M.head(T.b);
  k.glyphAt(qM, T.b, 0.05, 0.42, popIn(t, desT + 0.1, convT), 0.15 * Math.sin(t * 6));
  sparks.forEach((m, i) => { const kk = popIn(t, convT - 0.05, hembra2T + 0.8) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); const a = i / 6 * PI * 2 + t * 3; k.glyphAt(m, T.b, Math.cos(a) * 0.5, Math.sin(a) * 0.35, Math.max(kk, 0), t * 2 + i); });
  puffB(t, hembra2T, T.b.x, 0.3, -1, T.b.y - 0.1);
  // el más grande de los chicos: halo, flechas de "crece", sube
  S1.head(T.c); haloAt(haloS1, T.c, t, popIn(t, grandeT - 0.1, subeT + 0.2));
  arrows.forEach((m, i) => { const kk = popIn(t, subeT + 0.1 + i * 0.06, nuevoT + 0.3); m.visible = kk > 0.01; if (!m.visible) return; const u = (t * 1.2 + i / 4) % 1;
    m.position.set(T.c.x + [-0.32, 0.32, -0.1, 0.1][i], T.c.y + 0.3 + 0.45 * u + (i > 1 ? 0.12 : 0), T.c.z + 0.3); m.scale.setScalar(Math.max(kk, 0.001) * 0.55 * (1 - 0.4 * u)); });
  k.glyphAt(bangS, T.c, 0.05, 0.42, popIn(t, nuevoT, c[7]), 0.12 * Math.sin(t * 7));
  puffC(t, nuevoT, T.c.x, 0.3, 1, T.c.y - 0.1);
}

function poseLife(t) {
  bgFish.forEach(f => { const u = ((t * f.sp + f.off) % 16), x = f.X + (f.dir > 0 ? -8 + u : 8 - u); f.g.position.set(x, f.y + 0.12 * Math.sin(t * 1.7 + f.off), f.z); f.g.rotation.y = f.dir > 0 ? 0 : PI; f.g.userData.tl.rotation.y = 0.5 * Math.sin(t * 9 + f.off); });
  weeds.forEach(g => { g.rotation.z = 0.1 * Math.sin(t * 1.3 + g.userData.ph); g.rotation.x = 0.05 * Math.sin(t * 1.0 + g.userData.ph); });
  fans.forEach(m => { m.rotation.y = 0.18 * Math.sin(t * 0.9 + m.userData.ph); });
  snow.forEach((s, i) => { s.m.position.set(s.x0 + 0.2 * Math.sin(t * 0.6 + i), ((s.y0 - t * 0.12) % 5 + 5) % 5, s.z); });
  rays.forEach((m, i) => { m.material.opacity = 0.06 + 0.04 * Math.sin(t * 1.3 + i); });
  bubbleStreams.forEach(b => b.list.forEach((m, i) => { const u = (t * 0.35 + i / 7 + b.off) % 1; m.position.set(b.x + 0.08 * Math.sin(t * 3 + i), 0.2 + 5 * u, b.z); m.scale.setScalar(m.userData.r * (0.8 + 0.5 * u)); }));
}

// ---------- cámara ----------
const L1 = LED[0], L2 = LED[1];
k.shots([
  { t: 0, pos: [R1.F[0] + 0.3, 1.9, 3.7], look: [R1.F[0] + 0.1, 1.9, 0.9] },
  { t: machosT - 0.25, pos: [A0.x - 0.15, 1.55, 5.6], look: [A0.x - 0.15, 1.35, 0] },
  { t: unoT - 0.2, pos: [R1.F[0] - 0.4, 0.6, 3.4], look: [R1.F[0] - 0.1, 1.95, 0.9] },
  { t: hembraT - 0.12, pos: [R1.F[0] + 0.1, 2.1, 3.7], look: [R1.F[0] + 0.05, 2.05, 0.9] },
  { t: c[1], pos: [A0.x + 0.1, 1.95, 5.2], look: [A0.x + 0.1, 1.45, 0] },
  { t: anemT - 0.05, pos: [A0.x + 0.75, 1.2, 3.9], look: [A0.x + 0.75, 0.95, 0.5] },
  { t: picaT - 0.15, pos: [A0.x + 1.1, 1.3, 4.3], look: [A0.x + 1.1, 1.1, 1.0] },
  { t: peroT - 0.1, pos: [A0.x, 1.5, 5.0], look: [A0.x, 1.15, 0.5] },
  { t: mucT - 0.05, pos: [A0.x - 0.05, 1.5, 4.1], look: [A0.x - 0.05, 1.3, 1.15] },
  { t: c[2], pos: [TX, 2.25, 7.7], look: [TX, 2.25, 0], cut: true },
  { t: tamT - 0.15, pos: [TX + 0.05, 2.25, 6.4], look: [TX + 0.05, 2.2, 0] },
  { t: jefaT - 0.2, pos: [L1.x + 0.1, 3.3, 2.9], look: [L1.x + 0.1, 3.2, 0] },
  { t: segT - 0.1, pos: [TX + 0.05, 2.9, 5.2], look: [TX + 0.05, 2.8, 0] },
  { t: c[4], pos: [TX, 1.5, 5.4], look: [TX, 1.45, 0] },
  { t: crecenT, pos: [TX - 0.1, 2.5, 6.6], look: [TX - 0.1, 2.45, 0] },
  { t: echenT - 0.1, pos: [TX, 2.05, 5.4], look: [TX, 2.0, 0] },
  { t: c[5], pos: [TX, 2.5, 6.0], look: [TX, 2.55, 0] },
  { t: convT - 0.15, pos: [TX - 0.05, 2.85, 3.2], look: [TX - 0.05, 2.8, 0] },
  { t: hembra2T + 0.35, pos: [L1.x + 0.1, 3.3, 2.7], look: [L1.x + 0.1, 3.25, 0] },
  { t: c[5] + 1.1, pos: [L1.x + 0.2, 3.7, 3.6], look: [L1.x, 3.9, 0] },
  { t: c[6], pos: [TX, 1.85, 3.7], look: [TX, 1.8, 0] },
  { t: subeT, pos: [TX + 0.05, 1.85, 3.7], look: [TX + 0.05, 1.8, 0] },
  { t: nuevoT - 0.4, pos: [L2.x - 0.1, 2.5, 3.0], look: [L2.x - 0.1, 2.45, 0], glide: true },
  { t: nuevoT + 0.15, pos: [TX, 2.0, 6.6], look: [TX, 1.95, 0] },
  { t: c[7], pos: [A0.x, 1.6, 5.4], look: [A0.x, 1.35, 0], cut: true },
  { t: nuncaT - 0.05, pos: [A0.x + 0.3, 2.0, 4.2], look: [A0.x + 0.3, 1.8, 0.8] },
  { t: c[8], pos: [D0.x + 0.4, 1.55, 3.3], look: [D0.x + 0.4, 1.45, -0.6] },
  { t: peliT - 0.2, pos: [D0.x + 0.6, 1.65, 3.8], look: [D0.x + 0.6, 1.55, -0.4] },
  { t: peliT + 0.9, pos: [D0.x + 0.55, 1.75, 3.6], look: [D0.x + 0.55, 1.75, 0.4] },
  { t: distT - 0.35, pos: [-0.3, 1.6, 7.2], look: [-0.3, 1.35, 0] },
]);

// ---------- carteles ----------
tag({ text: 'Peces payaso', big: true, off: BIG, from: -0.4, to: machosT - 0.15 });
tag({ text: '¡Todos MACHOS!', big: true, off: BIG, from: machosT, to: unoT - 0.1 });
tag({ text: 'Solo 1 HEMBRA', big: true, off: BIG, from: hembraT, to: c[1] + 0.6 });
tag({ text: 'Anémona', at: () => V(A0.x + 0.3, 1.0, 0.8), off: [40, 250], from: anemT - 0.1, to: picaT - 0.1 });
tag({ text: '¡PICA!', big: true, off: [540, 1150], from: picaT, to: peroT });
tag({ text: 'A ellos NO', big: true, off: BIG, from: peroT - 0.02, to: mucT + 0.55 });
tag({ text: 'Mucosa especial', at: () => T.cF, off: [60, -250], from: mucT + 0.1, to: c[2] });
tag({ text: 'El TAMAÑO manda', big: true, off: [540, 1000], from: tamT, to: jefaT - 0.2 });
tag({ text: 'Hembra: la jefa', at: () => F.head(V(0, 0, 0)), off: [60, -230], from: jefaT, to: segT - 0.1 });
tag({ text: 'Macho: su pareja', at: () => M.head(V(0, 0, 0)), off: [-30, 230], from: machoT - 0.1, to: c[4] });
tag({ text: 'Machos chicos', at: () => S2.head(V(0, 0, 0)), off: [-120, 260], from: chicosT - 0.2, to: crecenT - 0.05 });
tag({ text: 'Crecen DESPACIO', big: true, off: [540, 1000], from: crecenT, to: echenT - 0.1 });
tag({ text: '¡Si no, los echan!', big: true, off: BIG, from: echenT, to: c[5] });
tag({ text: 'Sin hembra…', big: true, off: [540, 300], from: desT + 0.2, to: convT - 0.15 });
tag({ text: '¡Se vuelve HEMBRA!', big: true, off: [540, 1150], from: hembra2T - 0.1, to: c[6] + 0.3 });
tag({ text: 'El más grande', at: () => S1.head(V(0, 0, 0)), off: [-60, 250], from: grandeT, to: subeT });
tag({ text: '¡CRECE!', big: true, off: BIG, from: subeT + 0.1, to: nuevoT - 0.1 });
tag({ text: 'Nuevo MACHO', big: true, off: BIG, from: nuevoT, to: c[7] });
tag({ text: 'Siempre hay PAREJA', big: true, off: BIG, from: nuncaT - 0.1, to: c[8] });
tag({ text: 'En la vida real…', big: true, off: BIG, from: c[8] + 0.05, to: distT - 0.4 });
tag({ text: 'MUY distinta', big: true, off: BIG, from: distT - 0.3, to: END + 1 });

// ---------- sonidos ----------
sfx(machosT, 'pop', 0.6);
sfx(hembraT - 0.1, 'riser_to', 0.9); sfx(hembraT, 'boom', 0.45);
sfx(picaT, 'tap', 0.8); sfx(picaT + 0.05, 'hiss', 0.4);
sfx(mucT, 'tap', 0.5);
sfx(jefaT + 0.1, 'thud', 0.5);
sfx(echenT, 'tap', 0.6);
sfx(desT, 'puff', 0.6);
const impT = at('pero', c[5]);
sfx(impT, 'riser_to', 1); sfx(impT, 'boom', 0.5); sfx(hembra2T, 'boom', 0.35);
sfx(subeT + 0.1, 'pop', 0.7); sfx(nuevoT, 'pop', 0.7);
sfx(peliT + 0.4, 'tap', 0.9);
sfx(distT - 0.3, 'boom', 0.4);

k.follow(t => t < c[2] ? V(A0.x, 1.3, 0.8) : t < c[7] ? V(TX, 2.2, 0.2) : V(A0.x - 0.5, 1.3, 0.5));
k.run(t => {
  poseLife(t); poseTower(t); poseReef(t);
});
