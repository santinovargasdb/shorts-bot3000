// Episodio: para qué sirven las rayas de la cebra (canal En 60 Segundos).
// Decorados uno al lado del otro en x: SABANA (0: la cebra, acacias, el león; 10: el podio de las ideas)
// y GRANJA inglesa (40: tres caballos con mantas negra, blanca y a rayas; 46.6: la cebra y el caballo con cronómetros).
// Las moscas (tábanos) son el motor del movimiento: rondan, se tiran, aterrizan en lo liso y rebotan en lo rayado.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('cebras');
const { scene, c, at, END, sfx, tag, BIG } = k;
const FX = 40, SV2 = 10;
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const v3 = () => new THREE.Vector3();

// ---------- tiempos ----------
const escT = at('escond'), espT = at('espantar'), moscT = at('moscas');
const camuT = at('camuflaje', c[1]), mareT = at('mareaban', c[1]), leonT = at('leones', c[1]);
const pastaT = at('pasta', c[2]), abiT = at('abierto', c[2]), leon2T = at('leones', c[2]), cazT = at('cazan', c[2]);
const dosT = at('dos', c[3]), bioT = at('biologo', c[3]), granT = at('granja', c[3]);
const cabT = at('caballos', c[4]), mantT = at('mantas', c[4]), negT = at('negras', c[4]), blaT = at('blancas', c[4]), rayT = at('rayas', c[4]);
const tabT = at('tabanos', c[5]), picT = at('pican', c[5]), acerT = at('acercan', c[5]), todT = at('todos', c[5]);
const ray2T = at('rayas', c[6]), frenT = at('frenan', c[6]), largoT = at('largo', c[6]), chocT = at('chocan', c[6]), rebT = at('rebotan', c[6]);
const sobreT = c[7], ningT = at('ninguno', c[7]), aterT = at('aterrizar', c[7]);
const cebT = at('cebras', c[8]), segT = at('segundo', c[8]), diezT = at('diez', c[8]), cabaT = at('caballo', c[8]);
const ideasT = at('ideas', c[9]), calorT = at('calor', c[9]), pruT = at('pruebas', c[9]);
const antiT = at('antimoscas', c[10]);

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
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.castShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r2 + w, r + w, len + w, 16), HULL));
  parent.add(m); return m;
}
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const toonTex = map => new THREE.MeshLambertMaterial({ map });

// --- texturas de rayas dibujadas en canvas ---
// cuerpo (esfera): bandas verticales onduladas que se afinan hacia la panza; lomo con raya oscura
function bodyStripes(seed = 1, belly = true) {
  return canvasTex(1024, 512, (g, W, H) => {
    g.fillStyle = '#f7f5ef'; g.fillRect(0, 0, W, H);
    const r = rng(seed), n = 26;
    g.fillStyle = '#1e1428';
    for (let i = 0; i < n; i++) {
      const x0 = (i + 0.5) * W / n, w0 = W / n * (0.42 + 0.12 * r()), ph = r() * 6, L = [], R = [];
      const yEnd = belly ? H * (0.74 + 0.1 * r()) : H;
      for (let s = 0; s <= 24; s++) {
        const y = s / 24 * yEnd, u = y / yEnd, taper = belly ? 1 - 0.85 * u ** 2.2 : 1, x = x0 + 9 * Math.sin(u * 5 + ph);
        L.push([x - w0 * taper / 2, y]); R.push([x + w0 * taper / 2, y]);
      }
      g.beginPath(); L.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); R.reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill();
    }
    g.fillRect(0, 0, W, H * 0.06);
  });
}
// patas y cuello (cilindro): bandas horizontales
function ringStripes(n = 12, seed = 2, dark = '#1e1428') {
  return canvasTex(256, 512, (g, W, H) => {
    g.fillStyle = '#f7f5ef'; g.fillRect(0, 0, W, H); g.fillStyle = dark; const r = rng(seed);
    for (let i = 0; i < n; i++) { const y = (i + 0.3) * H / n, h = H / n * (0.45 + 0.1 * r()), ph = r() * 6;
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 16) g.lineTo(x, y + 6 * Math.sin(x / W * PI * 2 + ph)); for (let x = W; x >= 0; x -= 16) g.lineTo(x, y + h + 6 * Math.sin(x / W * PI * 2 + ph)); g.fill(); }
  });
}
const ZEB_BODY = toonTex(bodyStripes(3)), ZEB_LEG = toonTex(ringStripes(11, 4)), ZEB_NECK = toonTex(ringStripes(9, 5)), ZEB_HEAD = toonTex(bodyStripes(7, false));
const COAT_STRIPES = toonTex(bodyStripes(11, false)), COAT_NECK = toonTex(ringStripes(8, 12));

// =====================================================================================
// EQUINO (cebra o caballo): el modelo mira a +x; face 0 = de perfil mirando a la derecha
// =====================================================================================
function makeEquine({ zebra = false, coat = 0xa0643a, mane = 0x4a2a18, blanket = null, s = 1 } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const turn = new THREE.Group(); root.add(turn); turn.scale.setScalar(s);
  const m = new THREE.Group(); turn.add(m);
  const C = c0 => zebra ? c0 : coat;
  ell(m, zebra ? ZEB_BODY : coat, 0.58, 0.33, 0.3, 0, 1.0, 0, 0.024);           // la costura de la textura (u = 0) queda en la cola
  ell(m, zebra ? ZEB_BODY : coat, 0.3, 0.3, 0.29, -0.3, 1.03, 0, 0.022);
  // patas
  const legs = [[0.36, 1], [0.36, -1], [-0.36, 1], [-0.36, -1]].map(([x, sd]) => {
    const g = new THREE.Group(); g.position.set(x, 0.92, sd * 0.15); m.add(g);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.84, 14), zebra ? ZEB_LEG : flat(coat)); l.position.y = -0.42; l.castShadow = true; l.add(new THREE.Mesh(new THREE.CylinderGeometry(0.091, 0.071, 0.86, 14), HULL)); g.add(l);
    if (!zebra) { const sock = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.12, 14), flat(0xf4efe6)), 0.012); sock.position.y = -0.78; if (x > 0) g.add(sock); }
    const hoof = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.072, 0.08, 14), flat(0x2b2f3a)), 0.012); hoof.position.y = -0.86; g.add(hoof);
    return g;
  });
  // cuello y cabeza
  const neck = new THREE.Group(); neck.position.set(0.42, 1.12, 0); m.add(neck);
  { const n = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.19, 0.62, 18), zebra ? ZEB_NECK : flat(coat)); n.position.y = 0.27; n.castShadow = true; n.add(new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.21, 0.64, 18), HULL)); neck.add(n); }
  for (let i = 0; i < 8; i++) {                                    // crin
    const col = zebra ? (i % 2 ? 0xf7f5ef : 0x1e1428) : mane;
    const b = ell(neck, col, 0.045, 0.065, 0.035, -0.12, 0.08 + i * 0.07, 0, 0.012); b.rotation.z = 0.3;
  }
  const headG = new THREE.Group(); headG.position.set(0, 0.58, 0); neck.add(headG);
  ell(headG, zebra ? ZEB_HEAD : coat, 0.25, 0.15, 0.135, 0.1, 0, 0, 0.02);
  ell(headG, zebra ? 0x3a3340 : (coat === 0xf4f1e8 ? 0xd9cfc0 : 0x5a3a26), 0.13, 0.115, 0.12, 0.31, -0.03, 0, 0.018);   // hocico
  if (!zebra) { const blaze = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), flat(0xf4efe6)); blaze.scale.set(0.13, 0.02, 0.035); blaze.position.set(0.14, 0.135, 0); blaze.rotation.z = -0.25; headG.add(blaze); }
  for (const sd of [-1, 1]) { const nn = disc(headG, 0.018, 0x14101a, 0.43, -0.005, sd * 0.05, 0.026); nn.rotation.y = PI / 2 - sd * 0.5; }
  const ears = [-1, 1].map(sd => {
    const g = new THREE.Group(); g.position.set(-0.04, 0.12, sd * 0.07); headG.add(g);
    const e = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.17, 10), flat(zebra ? 0xf7f5ef : coat)), 0.014); e.scale.z = 0.6; e.position.y = 0.08; g.add(e);
    if (zebra) { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.06, 10), INK); tip.position.y = 0.145; g.add(tip); }
    g.rotation.set(sd * 0.35, 0, 0.25); return g;
  });
  { const f = ell(headG, zebra ? 0x1e1428 : mane, 0.05, 0.05, 0.04, 0.0, 0.14, 0, 0.01); f.rotation.z = -0.6; }   // flequillo
  // ojos: globos con pupila (miran hacia afuera y adelante)
  const eyes = [-1, 1].map(sd => {
    const g = new THREE.Group(); g.position.set(0.09, 0.07, sd * 0.1); headG.add(g);
    const ball = ell(g, 0xffffff, 0.062, 0.068, 0.05, 0, 0, 0, 0.014);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 10), INK); g.add(pupil);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), basic(0xffffff)); g.add(shine);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 16, PI), INK); arc.position.z = sd * 0.05; g.add(arc); arc.rotation.y = sd > 0 ? 0 : PI;
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.016, 0.012), INK); brow.position.set(0.0, 0.088, sd * 0.03); g.add(brow);
    return { g, ball, pupil, shine, arc, brow, sd };
  });
  const cheeks = [-1, 1].map(sd => { const ch = disc(headG, 0.028, new THREE.MeshBasicMaterial({ color: 0xff7d9a, transparent: true, opacity: 0.6 }), 0.24, -0.04, sd * 0.124); ch.rotation.y = sd > 0 ? 0 : PI; return ch; });
  const mouths = [-1, 1].map(sd => {
    const g = new THREE.Group(); g.position.set(0.33, -0.09, sd * 0.1); g.rotation.y = sd > 0 ? 0.35 : PI - 0.35; headG.add(g);
    const sm = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 6, 16, PI), INK); sm.rotation.z = PI; g.add(sm);
    const oh = new THREE.Group(); g.add(oh); disc(oh, 0.022, INK, 0, -0.01, 0.002, 0.028); disc(oh, 0.014, 0x4f1626, 0, -0.012, 0.003, 0.019);
    return { g, sm, oh };
  });
  // cola
  const tail = new THREE.Group(); tail.position.set(-0.56, 1.13, 0); m.add(tail);
  rod(tail, V(0, 0, 0), V(-0.12, -0.42, 0), 0.025, zebra ? 0xf7f5ef : mane, 0.012, 0.035);
  const tuft = ell(tail, zebra ? 0x1e1428 : mane, 0.06, 0.13, 0.06, -0.14, -0.5, 0, 0.014); tuft.rotation.z = -0.25;
  // manta
  let blanketG = null;
  if (blanket) {
    blanketG = new THREE.Group(); blanketG.position.set(-0.05, 1.0, 0); m.add(blanketG);
    const mat = blanket === 'stripes' ? COAT_STRIPES : flat(blanket === 'black' ? 0x2a2d36 : 0xf6f4ee);
    const geo = new THREE.SphereGeometry(1, 36, 18, 0, PI * 2, 0, 1.78);
    const sh = new THREE.Mesh(geo, mat); sh.scale.set(0.66, 0.36, 0.33); sh.castShadow = true; blanketG.add(sh);
    const hl = new THREE.Mesh(geo, HULL); hl.scale.set(0.68, 0.375, 0.345); blanketG.add(hl);
    const trim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 40), flat(blanket === 'white' ? 0x3b82c4 : 0xc8443a)); trim.rotation.x = PI / 2; trim.scale.set(0.655, 0.325, 1); trim.position.y = 0.36 * Math.cos(1.78); blanketG.add(trim);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 30), flat(0x7a4b2a)); strap.position.set(0.18, 0.0, 0); strap.rotation.y = PI / 2; strap.scale.set(1.08, 1.0, 1); blanketG.add(strap);
    // cuello cubierto
    const nc = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.215, 0.44, 18, 1, true), blanket === 'stripes' ? COAT_NECK : mat); nc.position.y = 0.2; nc.castShadow = true; nc.add(new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.23, 0.45, 18, 1, true), HULL)); neck.add(nc);
    blanketG.userData.neck = nc;
  }
  const look = v3(), tmpP = v3(), dirL = v3();
  const E = {
    root, turn, head: headG, blanket: blanketG, legs,
    /** Punto local del modelo (x adelante) al mundo. */
    surf: (x, y, z, out = v3()) => { turn.updateMatrixWorld(true); return turn.localToWorld(out.set(x, y, z)); },
    headPos: (out = v3()) => headG.getWorldPosition(out),
    pose({ t = 0, x = 0, y = 0, z = 0, face = 0, walk = 0, phase = 0, run = 0, graze = 0, mood = 'neutral', blink = 0, squash = 1, nod = 0, tailK = 1, swish = 0, cover = 1, kk = 0, lookAt = null, earK = 0 }) {
      root.position.set(x, y, z); root.rotation.y = face;
      const sq = Math.max(0.6, squash); turn.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
      const amp = 0.42 * walk + 0.75 * run, ph = phase * 2 * PI;
      legs.forEach((g, i) => { const diag = i === 0 || i === 3 ? 1 : -1; g.rotation.z = run > 0.3 ? (i < 2 ? 1 : -1) * amp * Math.sin(ph + (i % 2) * 0.5) : diag * amp * Math.sin(ph); });
      m.position.y = run * 0.09 * Math.abs(Math.sin(ph)) + walk * 0.02 * Math.abs(Math.sin(ph * 2)) + 0.008 * Math.sin(t * 2.6 + kk);
      m.rotation.z = run * 0.06 * Math.sin(ph) + 0.01 * Math.sin(t * 1.3 + kk);
      neck.rotation.z = lerp(-0.55, -2.05, graze) - 0.22 * run + 0.05 * Math.sin(t * 1.7 + kk) + nod;
      headG.rotation.z = lerp(-0.25, -1.55, graze) - neck.rotation.z + 0.05 * Math.sin(t * 2.3 + kk) + (graze > 0.5 ? 0.08 * Math.sin(t * 9) * graze : 0);
      headG.rotation.x = 0.06 * Math.sin(t * 1.9 + kk);
      ears.forEach((g, i) => { g.rotation.x = (i ? 1 : -1) * (0.35 + 0.12 * Math.sin(t * 5 + i * 2 + kk)) + (i ? 1 : -1) * 0.3 * earK; });
      tail.rotation.x = tailK * (0.35 * Math.sin(t * 6 + kk) + swish * 0.9 * Math.sin(t * 16));
      tail.rotation.z = -0.15 - 0.35 * run - swish * 0.4;
      if (blanketG) { const cv = Math.max(cover, 0.001); blanketG.visible = cover > 0.01; blanketG.userData.neck.visible = cover > 0.01; const sc = lerp(0.86, 1, back(cover)); blanketG.scale.setScalar(sc); blanketG.userData.neck.scale.set(sc, 1, sc); }
      turn.updateMatrixWorld(true);
      // gestos
      const es = mood === 'surprised' ? 1.22 : 1;
      eyes.forEach(e => {
        const happy = mood === 'happy';
        e.ball.visible = e.pupil.visible = e.shine.visible = !happy; e.arc.visible = happy;
        e.g.scale.set(es, es * Math.max(1 - 0.9 * blink, 0.1), es);
        if (lookAt) { e.g.getWorldPosition(tmpP); dirL.subVectors(lookAt, tmpP).normalize(); e.g.worldToLocal(look.copy(tmpP).add(dirL)); look.normalize(); }
        else look.set(0.45, 0.1, e.sd * 0.89).normalize();
        if (look.z * e.sd < 0.35) { look.z = e.sd * 0.35; look.normalize(); }
        const pr = mood === 'surprised' ? 0.022 : 0.028;
        e.pupil.scale.setScalar(pr / 0.028); e.pupil.position.set(look.x * 0.045, look.y * 0.05, look.z * 0.038);
        e.shine.position.set(look.x * 0.045 + 0.01, look.y * 0.05 + 0.014, look.z * 0.05);
        e.brow.visible = mood === 'worried' || mood === 'angry' || mood === 'surprised';
        e.brow.position.y = mood === 'surprised' ? 0.1 : 0.088; e.brow.rotation.x = 0; e.brow.rotation.z = mood === 'worried' ? 0.35 : mood === 'angry' ? -0.35 : 0;
      });
      mouths.forEach(o => { o.sm.visible = mood !== 'surprised'; o.oh.visible = mood === 'surprised'; o.sm.scale.set(mood === 'happy' ? 1.25 : 1, mood === 'worried' ? -0.7 : mood === 'happy' ? 1.3 : 1, 1); o.sm.position.y = mood === 'worried' ? -0.03 : 0; });
    },
  };
  return E;
}

// =====================================================================================
// LEÓN
// =====================================================================================
const spiralTex = canvasTex(128, 128, (g, W) => {
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * PI * 5, r = 4 + i / 80 * 44; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.stroke();
});
function makeLion() {
  const root = new THREE.Group(); scene.add(root);
  const turn = new THREE.Group(); root.add(turn);
  const TAN = 0xe2aa5c, MANE = 0xb8602a;
  ell(turn, TAN, 0.5, 0.27, 0.25, 0, 0.75, 0, 0.022);
  const legs = [[0.32, 1], [0.32, -1], [-0.32, 1], [-0.32, -1]].map(([x, sd]) => {
    const g = new THREE.Group(); g.position.set(x, 0.66, sd * 0.13); turn.add(g);
    rod(g, V(0, 0, 0), V(0, -0.58, 0), 0.07, TAN, 0.014, 0.08); ell(g, 0xf0c88a, 0.085, 0.05, 0.08, 0.02, -0.6, 0, 0.012); return g;
  });
  const tail = new THREE.Group(); tail.position.set(-0.48, 0.82, 0); turn.add(tail);
  rod(tail, V(0, 0, 0), V(-0.35, 0.2, 0), 0.025, TAN, 0.012); ell(tail, MANE, 0.07, 0.07, 0.07, -0.37, 0.22, 0, 0.012);
  const head = new THREE.Group(); head.position.set(0.52, 1.0, 0); turn.add(head);
  const maneG = new THREE.Group(); head.add(maneG);
  for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; ell(maneG, i % 2 ? MANE : 0xc8702f, 0.1, 0.1, 0.09, -0.05, Math.sin(a) * 0.24, Math.cos(a) * 0.24, 0.014); }
  ell(maneG, MANE, 0.12, 0.26, 0.26, -0.1, 0, 0, 0.016);
  ell(head, TAN, 0.19, 0.19, 0.19, 0.02, 0, 0, 0.02);
  for (const sd of [-1, 1]) ell(head, TAN, 0.05, 0.06, 0.04, -0.02, 0.17, sd * 0.13, 0.012);
  ell(head, 0xf6dfb4, 0.1, 0.08, 0.12, 0.17, -0.07, 0, 0.014);
  ell(head, 0x5a3a2a, 0.035, 0.03, 0.05, 0.25, -0.02, 0, 0.01);
  const sm = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 16, PI), INK); sm.rotation.set(0, PI / 2, PI); sm.position.set(0.268, -0.1, 0); head.add(sm);
  const eyes = [-1, 1].map(sd => {
    const g = new THREE.Group(); g.position.set(0.14, 0.06, sd * 0.085); head.add(g);
    g.quaternion.setFromUnitVectors(V(0, 0, 1), V(0.85, 0.1, sd * 0.5).normalize());
    const ball = ell(g, 0xffffff, 0.05, 0.055, 0.03, 0, 0, 0, 0.012);
    const pupil = disc(g, 0.022, INK, 0, -0.004, 0.031); const sh = disc(g, 0.007, 0xffffff, 0.008, 0.01, 0.032);
    const sp = new THREE.Mesh(new THREE.CircleGeometry(0.058, 24), new THREE.MeshBasicMaterial({ map: spiralTex })); sp.position.z = 0.034; g.add(sp);
    return { g, pupil, sh, sp };
  });
  return {
    root, head,
    headPos: (out = v3()) => head.getWorldPosition(out),
    pose({ t = 0, x = 0, z = 0, face = 0, run = 0, phase = 0, dizzy = 0, blink = 0, squash = 1 }) {
      root.position.set(x, 0, z); root.rotation.y = face; const sq = Math.max(0.6, squash); turn.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      const ph = phase * 2 * PI;
      legs.forEach((g, i) => { g.rotation.z = (i < 2 ? 1 : -1) * 0.8 * run * Math.sin(ph + (i % 2) * 0.4) + 0.04 * Math.sin(t * 2 + i); });
      turn.position.y = run * 0.08 * Math.abs(Math.sin(ph)); turn.rotation.z = run * 0.07 * Math.sin(ph) + 0.12 * dizzy * Math.sin(t * 4);
      turn.rotation.x = 0.1 * dizzy * Math.cos(t * 4);
      head.rotation.set(0.25 * dizzy * Math.sin(t * 5), 0.2 * dizzy * Math.cos(t * 5), 0.03 * Math.sin(t * 2.2) - 0.15 * run);
      tail.rotation.z = 0.3 * Math.sin(t * 4) - 0.4 * run; tail.rotation.x = 0.3 * Math.sin(t * 3.1);
      eyes.forEach((e, i) => { e.sp.visible = dizzy > 0.5; e.sp.rotation.z = -t * 9 * (i ? 1 : -1); e.pupil.visible = e.sh.visible = dizzy <= 0.5; e.g.scale.set(1, Math.max(1 - 0.9 * blink, 0.1), 1); });
      root.updateMatrixWorld(true);
    },
  };
}

// =====================================================================================
// TÁBANO: ojos verdes enormes, alas que zumban
// =====================================================================================
const flies = [];
function makeFly() {
  const root = new THREE.Group(); scene.add(root); root.scale.setScalar(1.35);
  const turn = new THREE.Group(); root.add(turn);
  ell(turn, 0x6b5a48, 0.05, 0.045, 0.045, 0, 0, 0, 0.012);
  const ab = ell(turn, 0x8a7350, 0.075, 0.04, 0.045, -0.085, -0.005, 0, 0.012);
  for (let i = 0; i < 2; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.008, 6, 18), flat(0x3a2f26)); r.rotation.y = PI / 2; r.position.set(-0.07 - i * 0.04, -0.005, 0); r.scale.set(1.08, 0.95 - i * 0.15, 1); turn.add(r); }
  for (const sd of [-1, 1]) {
    ell(turn, 0x3fbf6f, 0.038, 0.04, 0.036, 0.045, 0.015, sd * 0.032, 0.01);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), INK); p.position.set(0.07, 0.018, sd * 0.05); turn.add(p);
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), basic(0xffffff)); sh.position.set(0.078, 0.028, sd * 0.06); turn.add(sh);
  }
  const wings = [-1, 1].map(sd => {
    const g = new THREE.Group(); g.position.set(-0.01, 0.04, sd * 0.02); turn.add(g);
    const w = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
    w.scale.set(0.075, 0.03, 1); w.position.set(-0.04, 0, sd * 0.06); w.rotation.x = PI / 2; g.add(w);
    const o = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 24), INK); o.material = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.DoubleSide }); w.add(o);
    return g;
  });
  for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) rod(turn, V(0.02 - i * 0.03, -0.03, sd * 0.02), V(0.03 - i * 0.04, -0.075, sd * 0.05), 0.006, 0x1e1428, 0);
  const F = { root, turn, wings, prev: v3(), on: false };
  flies.push(F); return F;
}
/** Ubica una mosca: posición, hacia dónde va (vel), aleteo (1 vuela, 0 posada). */
function setFly(F, t, pos, vel, flap = 1) {
  F.root.visible = true; F.root.position.copy(pos);
  if (vel && vel.lengthSq() > 1e-6) { F.turn.rotation.y = Math.atan2(-vel.z, vel.x); F.turn.rotation.z = clamp01(Math.abs(vel.y) * 2) * Math.sign(vel.y) * 0.5; }
  const a = flap ? 0.9 * Math.sin(t * 90) : 0.15;
  F.wings.forEach((g, i) => { g.rotation.x = (i ? 1 : -1) * (flap ? 0.3 + a : 0.2); });
}

// =====================================================================================
// SABANA (x = 0 y x = 10)
// =====================================================================================
surface(scene, tex.grass({ base: '#d8bf73', blade: '#c2a254', light: '#ecd890', seed: 3 }, 16, 10), 44, 26, 4, 0.001, 0, true);
hills(scene, 4, -16, [[-10, 4, 0xc9b06a], [-2, 5.5, 0xb89c5a], [7, 4.4, 0xc9b06a], [15, 5, 0xb89c5a], [22, 4, 0xc9b06a]]);
{ // montaña con nieve al fondo
  const mt = k.poly(scene, [[-6, 0], [-1.2, 5.6], [0.6, 5.8], [5.5, 0]], 0x9a8fa8, 0.08); mt.position.set(6, 0, -24);
  const cap = k.poly(scene, [[-1.2, 5.6], [-0.4, 4.6], [0.1, 5.0], [0.5, 4.5], [1.2, 5.2], [0.6, 5.8]], 0xffffff, 0.05); cap.position.set(6, 0, -23.9);
}
const sun = new THREE.Group(); sun.position.set(8, 7.4, -18); scene.add(sun);
{ const s0 = outlined(new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 16), basic(0xffd23a)), 0.06); sun.add(s0);
  for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.6), basic(0xffd23a)); r.position.set(Math.cos(i * PI / 6) * 1.6, Math.sin(i * PI / 6) * 1.6, 0); r.rotation.z = i * PI / 6 - PI / 2; sun.add(r); } }
for (const [x, y, s] of [[-5, 7, 1.2], [1, 8.4, 1], [5, 6.6, 1.1], [11, 7.8, 1.2], [15, 6.8, 0.9]]) k.cloud(x, y, -14, s);
k.birds([[0, 5.2, 0], [2, 5.8, 5], [11, 5.4, 9], [8, 6, 3]], -9);
const swayers = [];
function acacia(x, z, sc = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); scene.add(g);
  rod(g, V(0, 0, 0), V(0.15, 1.6, 0), 0.09, 0x6b4a30, 0.02, 0.07);
  rod(g, V(0.12, 1.4, 0), V(-0.55, 2.2, 0), 0.05, 0x6b4a30, 0.016, 0.04);
  rod(g, V(0.14, 1.5, 0), V(0.85, 2.25, 0), 0.05, 0x6b4a30, 0.016, 0.04);
  const top = new THREE.Group(); top.position.y = 2.35; g.add(top);
  for (const [cx, cy, a, b] of [[-0.6, 0, 0.75, 0.22], [0.2, 0.1, 0.95, 0.26], [0.95, -0.02, 0.7, 0.2], [0.25, 0.28, 0.6, 0.16]]) ell(top, [0x6f8f3a, 0x7c9c42, 0x627f33][Math.abs(Math.round(cx * 3)) % 3], a, b, 0.6, cx, cy, 0, 0.03);
  swayers.push(top); return g;
}
acacia(-2.0, -2.4, 1.05); acacia(3.4, -3.4, 1.2); acacia(-6.5, -6, 0.9); acacia(7.8, -6.5, 1); acacia(SV2 - 2.6, -2.6, 1.1); acacia(SV2 + 4.2, -3.8, 1.25); acacia(16, -7, 0.9);
// matas de pasto alto
const tufts = [];
{ const r = rng(9);
  const spots = [[-3.4, -0.8], [-3.2, 1.9], [1.8, 1.5], [2.6, -0.7], [-0.9, -1.4], [4.2, 0.6], [5.6, -1.1], [6.8, 0.9], [-4.6, 0.6], [SV2 - 1.8, 1.3], [SV2 + 2.4, 1.2], [SV2 - 3.2, -0.5], [SV2 + 1.2, -1.6], [8.2, -0.4]];
  for (const [x, z] of spots) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    for (let j = 0; j < 7; j++) { const h = 0.35 + r() * 0.35; const bl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.035, h, 5), flat([0xc9a84f, 0xb8963f, 0xdcc070][j % 3])), 0.01); bl.position.set((j - 3) * 0.05, h / 2, (r() - 0.5) * 0.12); bl.rotation.z = (j - 3) * 0.12; g.add(bl); }
    tufts.push(g); } }
// termitero y piedras
{ const tm = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.4, 12), flat(0xb5794a)), 0.02); tm.position.set(-4.2, 0.7, -2.2); scene.add(tm);
  const tm2 = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.8, 10), flat(0xa86c40)), 0.016); tm2.position.set(-3.75, 0.4, -2.0); scene.add(tm2);
  for (const [x, z, r] of [[1.4, -1.5, 0.22], [-2.6, 1.6, 0.16], [5, 1.8, 0.2], [SV2 + 0.9, 1.9, 0.18], [SV2 - 1.1, -1.2, 0.24]]) { const rk = ell(scene, 0xa39a8e, r * 1.4, r * 0.7, r, x, r * 0.3, z, 0.016); rk.receiveShadow = true; } }
// manada a lo lejos
const herd = [0, 1, 2, 3].map(i => makeEquine({ zebra: true, s: 0.5 }));
// la cebra protagonista y el león
const zeb = makeEquine({ zebra: true });
const lion = makeLion();
// podio de las ideas (x = 10)
const bars = [['CALOR', 0xe8604a, 0.55], ['CAMUFLAJE', 0x9aa0a8, 0.4], ['MOSCAS', 0x59c36a, 1.45]].map(([txt, col, h], i) => {
  const g = new THREE.Group(); g.position.set(SV2 + 1.05 + i * 0.52, 0, -0.35); scene.add(g);
  const col3 = new THREE.Group(); g.add(col3); block(col3, col, -0.2, 0.2, 0, 1, 0.2, -0.2, 0.016);
  const lab = k.sign(txt, 0.5, 0.12, { bg: '#ffffff' }); lab.position.set(0, 0.16, 0.215); g.add(lab);
  return { g, col3, h };
});
const flyIcon = makeFly();
const thermo = new THREE.Group(); scene.add(thermo);
{ block(thermo, 0xffffff, -0.07, 0.07, 0, 0.9, 0.04, -0.04, 0.016); ell(thermo, 0xe0302a, 0.11, 0.11, 0.07, 0, 0, 0, 0.016); }
const merc = k.plane(thermo, 0xe0302a, 0.05, 1, 0, 0, 0.045); merc.geometry.translate(0, 0.5, 0);
const sweat = [0, 1, 2].map(() => { const m = ell(scene, 0x7cc4f0, 0.03, 0.045, 0.03, 0, 0, 0, 0.01); m.visible = false; return m; });
const heatW = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 6, 16, PI), basic(0xff9a3a)); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// GRANJA INGLESA (x = 40)
// =====================================================================================
surface(scene, tex.grass({}, 16, 10), 44, 26, FX + 3, 0.002, 0, true);
hills(scene, FX + 3, -14, [[-9, 4.5, 0x9ad17a], [-1, 5.5, 0x86c56c], [8, 4.2, 0x9ad17a], [15, 5, 0x86c56c]]);
for (const [x, y, s] of [[-5, 6.4, 1.1], [0, 7.6, 1], [5, 6.6, 1.2], [10, 7.4, 1.0], [14, 6.4, 0.9]]) k.cloud(FX + x, y, -12, s);
k.birds([[FX, 5.4, 2], [FX + 4, 6.1, 8], [FX + 8, 5.6, 4]], -9);
for (const [x, z, h, pine] of [[-6.5, -4.6, 2.6, true], [-7.4, -3.6, 2.2, false], [3.2, -5.2, 2.8, false], [6.6, -5.4, 2.5, true], [12.5, -4.8, 2.7, false], [13.6, -3.6, 2.2, true]]) k.tree(FX + x, z, { pine, h, leaf: pine ? 0x3f8f5a : 0x5fae4d });
{ // establo
  const B0 = FX - 5.4, B1 = FX - 2.0, BZ = -4.2;
  block(scene, 0xb8403a, B0, B1, 0, 2.2, BZ + 0.9, BZ - 0.9, 0.024);
  picture(scene, B1 - B0, 2.2, (B0 + B1) / 2, 1.1, BZ + 0.905, (g, W, H) => {
    for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#c24a40' : '#b8403a'; g.fillRect(i * W / 14, 0, W / 14, H); g.fillStyle = 'rgba(60,10,10,0.35)'; g.fillRect(i * W / 14, 0, 4, H); }
    g.fillStyle = '#f4f1e8'; g.fillRect(W * 0.36, H * 0.3, W * 0.28, H * 0.7); g.fillStyle = '#7a3a30'; g.fillRect(W * 0.385, H * 0.33, W * 0.23, H * 0.67);
    g.strokeStyle = '#f4f1e8'; g.lineWidth = 14; g.beginPath(); g.moveTo(W * 0.385, H * 0.33); g.lineTo(W * 0.615, H); g.moveTo(W * 0.615, H * 0.33); g.lineTo(W * 0.385, H); g.stroke();
    g.fillStyle = '#f4f1e8'; for (const x of [0.12, 0.78]) { g.fillRect(W * x, H * 0.35, W * 0.12, H * 0.22); g.fillStyle = '#3a4a6a'; g.fillRect(W * x + 8, H * 0.35 + 8, W * 0.12 - 16, H * 0.22 - 16); g.fillStyle = '#f4f1e8'; }
    g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H);
  }, 512);
  const roof = new THREE.Shape([[-1.95, 0], [1.95, 0], [0, 1.2]].map(p => new THREE.Vector2(...p)));
  const rg = new THREE.ExtrudeGeometry(roof, { depth: 2.0, bevelEnabled: false }); rg.translate(0, 0, -1.0);
  const rm = outlined(new THREE.Mesh(rg, flat(0x5d6772)), 0.025); rm.position.set((B0 + B1) / 2, 2.2, BZ); scene.add(rm);
  picture(scene, 0.9, 0.5, (B0 + B1) / 2, 2.6, BZ + 1.01, (g, W, H) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428'; g.font = '800 64px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FARM', W / 2, H / 2 + 4); g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 256);
}
// cerca blanca
for (let i = 0; i <= 16; i++) block(scene, 0xf4f1e8, FX - 6.5 + i * 1.1 - 0.05, FX - 6.5 + i * 1.1 + 0.05, 0, 1.05, -1.75, -1.85, 0.014);
for (const y of [0.45, 0.88]) block(scene, 0xf4f1e8, FX - 6.6, FX + 11.2, y, y + 0.09, -1.77, -1.83, 0.014);
// fardos de heno
for (const [x, z] of [[4.6, -2.6], [5.3, -2.9], [4.95, -2.75]]) { const hb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.6, 20), flat(0xe0c060)), 0.018); hb.rotation.z = PI / 2; hb.position.set(FX + x, z === -2.75 ? 1.15 : 0.4, z); scene.add(hb); disc(hb, 0.3, 0xc9a040, 0, 0.301, 0).rotation.x = -PI / 2; }
if (false) k.walker({ toon: { shirt: 0x3f8f6b, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xe0c060 }, detail: ['belt'] }, cx: FX + 2, z: -5.6, speed: 0.55, off: 3, dir: 1, span: 14 });
// los tres caballos con manta y los del cronómetro
const HX = [FX - 2.2, FX, FX + 2.2], HFACE = -0.45;
const horses = [makeEquine({ coat: 0xa0643a, mane: 0x3a2214, blanket: 'black' }), makeEquine({ coat: 0x8a5232, mane: 0x2b1a10, blanket: 'white' }), makeEquine({ coat: 0xb0703f, mane: 0x4a2a18, blanket: 'stripes' })];
const ZX = FX + 6.6, PHX = FX + 9.4;
const zeb2 = makeEquine({ zebra: true });
const plain = makeEquine({ coat: 0x9a5c34, mane: 0x2b1a10 });
const sci = makeToon({ shirt: 0xf4f6f9, hair: 0x9aa0a8, detail: ['collar', 'buttons', 'tie'], trim: 0xdfe3ea }); scene.add(sci.root);
const asst = makeToon({ shirt: 0x8a6bbf, hair: 0x2b2118, hat: { type: 'boater', color: 0x3b82c4 }, detail: ['collar'] }); scene.add(asst.root);
const clip = new THREE.Group(); scene.add(clip); block(clip, 0x9a6638, -0.1, 0.1, -0.13, 0.13, 0.01, -0.01, 0.01); k.plane(clip, 0xffffff, 0.16, 0.18, 0, -0.01, 0.012); block(clip, 0x9aa0a8, -0.04, 0.04, 0.11, 0.14, 0.02, -0.02, 0.006);
const watch = new THREE.Group(); scene.add(watch);
{ disc(watch, 0.1, INK, 0, 0, 0); disc(watch, 0.085, 0xffffff, 0, 0, 0.002); block(watch, 0x9aa0a8, -0.025, 0.025, 0.1, 0.14, 0.02, -0.02, 0.006); }
const wHand = k.plane(watch, 0xe0302a, 0.012, 0.075, 0, 0, 0.004); wHand.geometry.translate(0, 0.03, 0);
// cámara de video en trípode
const cam3 = new THREE.Group(); cam3.position.set(FX + 3.75, 0, 0.55); cam3.rotation.y = 0.9; scene.add(cam3);
{ for (const a of [0, 2.1, 4.2]) rod(cam3, V(0, 1.15, 0), V(Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35), 0.02, 0x3a3f4a, 0.01);
  block(cam3, 0x2b2f3a, -0.2, 0.2, 1.15, 1.42, 0.12, -0.12, 0.016);
  const lensM = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.18, 16), flat(0x23262d)); lensM.rotation.x = PI / 2; lensM.rotation.z = PI / 2; lensM.position.set(-0.28, 1.29, 0); outlined(lensM, 0.012); cam3.add(lensM);
  disc(cam3, 0.06, 0x6fb6e6, -0.371, 1.29, 0).rotation.y = -PI / 2; }
const recLight = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), basic(0xe0302a)); recLight.position.set(0.12, 1.47, 0); cam3.add(recLight);
// carteles con contador (cronómetro) sobre la cebra y el caballo
function counter(bg) {
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 150; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.375), new THREE.MeshBasicMaterial({ map: tx })); scene.add(m);
  let last = '';
  m.userData.draw = str => { if (str === last) return; last = str; const g = cv.getContext('2d'); g.fillStyle = '#1e1428'; g.fillRect(0, 0, 320, 150); g.fillStyle = bg; g.fillRect(10, 10, 300, 130);
    g.fillStyle = '#1e1428'; g.font = '800 84px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 160, 80); tx.needsUpdate = true; };
  m.userData.draw('0,0 s'); return m;
}
const cntZ = counter('#ffffff'), cntH = counter('#ffd23a');

// ---------- signos ----------
const xMark = k.glyph('X', '#e0302a', 0.42), qLion = k.glyph('?', '#ffd23a', 0.45), bangZ = k.glyph('!', '#ffd23a', 0.5), bangZ2 = k.glyph('!', '#ffd23a', 0.45);
const okMark = k.glyph('✓', '#59c36a', 0.6), bangSci = k.glyph('!', '#ffd23a', 0.45), qZ = k.glyph('?', '#ffd23a', 0.45), xBar = k.glyph('✓', '#59c36a', 0.5);
const dizzyStars = [0, 1, 2].map(() => k.glyph('✦', '#ffe14a', 0.22));
const bumpStars = Array.from({ length: 10 }, () => k.glyph('✦', '#fff1a8', 0.2));
const sparkB = [0, 1, 2, 3, 4, 5].map(() => k.glyph('✦', '#fff1a8', 0.26));
const speedL = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })); m.renderOrder = 6; scene.add(m); return m; });
const puffRun = k.puffs(6), puffLion = k.puffs(6), puffZ = k.puffs(4);
const flyPool = Array.from({ length: 22 }, () => makeFly());

// =====================================================================================
// comportamiento de las moscas
// =====================================================================================
const H0 = v3(), H1 = v3(), P0 = v3(), P1 = v3(), Dv = v3(), Ov = v3(), Vv = v3();
/**
 * Ciclo de ataque: ronda en home(t), se tira hacia target, y según el modo:
 *  'bounce' choca y rebota (devuelve golpe 0..1), 'pass' pasa de largo, 'land' aterriza y se queda.
 */
function flyAt(t, start, period, home, target, mode, out) {
  home(t, H0);
  if (t < start) { out.copy(H0); return { hit: 0, sit: 0 }; }
  const local = t - start;
  if (mode === 'land') {
    const kA = clamp01(local / (period * 0.45)); const e = 1 - (1 - kA) ** 2;
    out.lerpVectors(H0, target, e); if (kA < 1) out.y += 0.12 * Math.sin(PI * kA);
    return { hit: 0, sit: kA >= 1 ? 1 : 0 };
  }
  const kk = (local % period) / period;
  if (kk < 0.42) { const u = kk / 0.42; out.lerpVectors(H0, target, u * u); return { hit: 0, sit: 0, fast: u }; }
  const u = (kk - 0.42) / 0.58;
  if (mode === 'bounce') {
    out.lerpVectors(target, H0, 1 - (1 - u) ** 3); out.y += 0.3 * Math.sin(PI * u);
    return { hit: u < 0.5 ? 1 - u * 2 : 0, sit: 0, dizzy: u < 0.7 ? 1 : 0 };
  }
  // pass: sigue derecho, pasa de largo y vuelve dando la vuelta
  Dv.subVectors(target, H0); Dv.z *= 0.25; Dv.normalize(); Ov.copy(target).addScaledVector(Dv, 1.3); Ov.y += 0.25;
  if (u < 0.35) out.lerpVectors(target, Ov, u / 0.35); else out.lerpVectors(Ov, H0, prog(u, 0.35, 1));
  return { hit: 0, sit: 0, fast: u < 0.35 ? 1 : 0 };
}
/** Pone una mosca con orientación por diferencia de posiciones. */
function driveFly(F, t, fn) {
  const r1 = fn(t, P0); fn(t - 0.03, P1); Vv.subVectors(P0, P1);
  setFly(F, t, P0, Vv, r1.sit ? 0 : 1); return r1;
}
const orbit = (cx, cy, cz, r, sp, ph) => (tt, out) => out.set(cx + r * Math.cos(sp * tt + ph), cy + 0.35 * r * Math.sin(1.7 * sp * tt + ph) + 0.04 * Math.sin(tt * 13 + ph), cz + 0.6 * r * Math.sin(sp * tt + ph));

// =====================================================================================
// posar
// =====================================================================================
const T = { a: v3(), b: v3(), hz: v3(), hl: v3(), hs: v3(), tg: v3(), z2: v3(), hp: v3() };
const ZFACE = -0.5;
const TC = v3(), TL = v3();

function poseSavanna(t) {
  const on = t < c[3] + 0.1 || t >= c[9] - 0.1;
  zeb.root.visible = on; herd.forEach(h => { h.root.visible = on; }); bars.forEach(b => { b.g.visible = false; }); thermo.visible = false; flyIcon.root.visible = false;
  sweat.forEach(m => { m.visible = false; }); heatW.forEach(m => { m.visible = false; });
  lion.root.visible = on && t >= c[1] && t < c[3] + 0.1;
  if (!on) return;
  swayers.forEach((g, i) => { g.rotation.z = 0.03 * Math.sin(t * 1.2 + i); });
  tufts.forEach((g, i) => { g.rotation.z = 0.12 * Math.sin(t * 2.2 + i * 1.3); g.rotation.x = 0.05 * Math.sin(t * 1.7 + i); });
  herd.forEach((h, i) => { const u = ((t * 0.35 + i * 1.3) % 20); h.pose({ t, x: -6 + u + (i % 2) * 0.4, z: -7.5 - (i % 2) * 0.6, face: 0, walk: 1, phase: u / 0.5, kk: i, graze: i === 2 ? 0.6 : 0, blink: blinkAt(t, i) }); });
  const late = t >= c[9] - 0.1;
  let zp;
  if (late) {
    // podio de ideas: la cebra mira a la izquierda; calor y después la barra de las moscas
    const hot = win(t, calorT - 0.2, pruT, 0.25);
    zp = { x: SV2, z: 0, face: PI + 0.5, mood: t < calorT ? 'neutral' : t < pruT ? 'worried' : 'happy', swish: 0.3 };
    zeb.pose({ t, ...zp, blink: blinkAt(t, 0.3), squash: settle(t, pruT + 0.1, 0.12) * breathe(t), kk: 0.2, nod: -0.1 * hop(t, antiT, 1, 0.5), lookAt: t > pruT ? V(SV2 + 2, 1.4, 4) : null });
    const th = popIn(t, calorT - 0.2, pruT + 0.1);
    thermo.visible = th > 0.01; thermo.scale.setScalar(Math.max(th, 0.001) * 0.7); thermo.position.set(SV2 - 1.55, 1.25 + 0.03 * Math.sin(t * 3), -0.1); thermo.rotation.z = 0.08 * Math.sin(t * 4);
    merc.scale.y = 0.15 + 0.8 * prog(t, calorT - 0.1, calorT + 0.6) + 0.02 * Math.sin(t * 20);
    zeb.headPos(T.hz);
    sweat.forEach((m, i) => { const u = (t * 1.5 + i / 3) % 1; m.visible = hot > 0.3; m.position.set(T.hz.x + (i - 1) * 0.15, T.hz.y + 0.2 - 0.4 * u * u, T.hz.z + 0.25); });
    heatW.forEach((m, i) => { const u = (t * 0.8 + i / 4) % 1; m.visible = hot > 0.3; m.position.set(SV2 - 0.3 + (i - 1.5) * 0.4, 2.1 + 0.5 * u, 0.2); m.material.opacity = 1; m.scale.setScalar(0.8 + 0.4 * Math.sin(t * 5 + i)); });
    bars.forEach((b, i) => {
      const g0 = popIn(t, ideasT - 0.1 + i * 0.12, END + 2); b.g.visible = g0 > 0.01; b.g.scale.setScalar(Math.max(g0, 0.001));
      const hh = i === 2 ? lerp(0.35, b.h, back(lin(t, pruT - 0.25, pruT + 0.35))) : b.h * (1 + 0.03 * Math.sin(t * 3 + i));
      b.col3.scale.y = Math.max(hh, 0.01);
    });
    const fi = popIn(t, pruT, END + 2); flyIcon.root.visible = fi > 0.01;
    if (flyIcon.root.visible) { const top = bars[2].h + 0.3; setFly(flyIcon, t, T.a.set(bars[2].g.position.x, top + 0.08 * Math.sin(t * 3), 0.1), T.b.set(-Math.sin(t * 2), 0, 0.5), 1); flyIcon.root.scale.setScalar(1.35 * Math.max(fi, 0.001)); }
    k.glyphAt(xBar, T.a.set(bars[2].g.position.x + 0.35, bars[2].h + 0.55, 0.1), 0, 0, popIn(t, pruT + 0.15, END + 2), 0.1 * Math.sin(t * 6));
  } else if (t < c[2]) {
    // F0-F1: la cebra parada; ríe cuando las moscas rebotan
    zp = { x: 0, z: 0, face: ZFACE };
    const md = moodAt(t, [[0, 'neutral'], [escT, 'worried'], [espT + 0.2, 'happy'], [c[1], 'neutral'], [leonT + 0.2, 'surprised'], [leonT + 0.7, 'happy']]);
    zeb.pose({ t, ...zp, blink: blinkAt(t, 0.3), squash: settle(t, espT + 0.1, 0.1) * breathe(t), kk: 0.2, swish: 0.4, mood: md.mix > 0.5 ? md.mood2 : md.mood,
      lookAt: t > leonT - 0.2 ? lion.headPos(T.hl) : null, earK: win(t, espT, c[1], 0.2) * Math.sin(t * 10) });
  } else {
    // F2: pasta en campo abierto, el león la corre y ella escapa
    const runT0 = leon2T - 0.15;
    const ru = lin(t, runT0, c[3] + 0.2), zx = lerp(0, 7.2, ru * ru * 0.6 + ru * 0.4);
    const running = t > runT0;
    zeb.pose({ t, x: running ? zx : 0, z: 0, face: running ? -0.15 : ZFACE, graze: running ? 0 : win(t, pastaT - 0.3, runT0 + 0.1, 0.3), run: running ? 1 : 0, phase: zx / 1.4,
      blink: blinkAt(t, 0.3), kk: 0.2, mood: running ? 'surprised' : 'neutral', lookAt: running ? lion.headPos(T.hl) : null, swish: running ? 1 : 0 });
    puffRun(t, runT0, 0.1, 0, -1);
  }
  // león
  if (lion.root.visible) {
    if (t < c[2]) {
      const inn = back(lin(t, leonT - 0.5, leonT));
      lion.pose({ t, x: lerp(-3.8, -1.95, inn), z: 0.8, face: -0.75, dizzy: t > mareT + 0.15 ? 1 : 0, blink: blinkAt(t, 1.1), squash: breathe(t, 2) * settle(t, leonT, 0.1), run: win(t, leonT - 0.5, leonT + 0.05, 0.1), phase: t * 2 });
      lion.headPos(T.hl);
      dizzyStars.forEach((m, i) => { const a = t * 5 + i * 2.1; k.glyphAt(m, T.hl, Math.cos(a) * 0.32, 0.38 + Math.sin(a) * 0.06, t > mareT + 0.15 ? 1 : 0, t * 2); });
    } else {
      const runT0 = leon2T - 0.15, ru = lin(t, runT0 + 0.15, c[3] + 0.2);
      const lx = t < runT0 ? -2.0 : lerp(-2.0, 5.0, ru * ru * 0.5 + ru * 0.5);
      lion.pose({ t, x: lx, z: 0.6, face: t < runT0 ? -0.5 : -0.12, run: t > runT0 ? 1 : 0, phase: lx / 1.3, blink: blinkAt(t, 1.1), squash: breathe(t, 2) });
      lion.headPos(T.hl); dizzyStars.forEach(m => { m.visible = false; });
      puffLion(t, runT0 + 0.15, -2.0, 0.6, -1);
    }
  } else dizzyStars.forEach(m => { m.visible = false; });
  zeb.headPos(T.hz);
  k.glyphAt(xMark, T.a.set(T.hz.x - 0.3, T.hz.y - 0.2, T.hz.z + 0.25), 0, 0, late ? 0 : popIn(t, escT + 0.1, espT - 0.05), 0.12 * Math.sin(t * 8));
  k.glyphAt(qZ, T.hz, 0.25, 0.45, late ? 0 : popIn(t, camuT, mareT), 0.15 * Math.sin(t * 6));
  k.glyphAt(bangZ, T.hz, 0.1, 0.5, late ? 0 : popIn(t, leon2T, c[3] + 0.3), 0.12 * Math.sin(t * 7));
}

function poseFarm(t) {
  const on = t >= c[3] - 0.1 && t < c[9] + 0.1;
  horses.forEach(h => { h.root.visible = on; }); zeb2.root.visible = plain.root.visible = sci.root.visible = asst.root.visible = clip.visible = watch.visible = cam3.visible = on;
  cntZ.visible = cntH.visible = false;
  if (!on) return;
  // caballos: las mantas aparecen al nombrarlas
  const covT = [negT, blaT, rayT];
  horses.forEach((h, i) => {
    const landed = t > c[5] + 1.6 && i < 2;
    h.pose({ t, x: HX[i], z: 0, face: HFACE, cover: lin(t, covT[i] - 0.1, covT[i] + 0.25), blink: blinkAt(t, i * 0.8), kk: i * 1.7, squash: settle(t, covT[i] + 0.2, 0.12) * breathe(t, i),
      mood: landed ? (t > c[7] ? 'worried' : 'surprised') : i === 2 && t > frenT ? 'happy' : 'neutral', swish: landed ? 1 : 0.2, earK: landed ? Math.sin(t * 9 + i) : 0, nod: landed ? 0.08 * Math.sin(t * 7 + i) : 0 });
  });
  // cebra y caballo del cronómetro
  zeb2.pose({ t, x: ZX, z: 0, face: HFACE, blink: blinkAt(t, 0.5), kk: 0.8, squash: breathe(t, 3), swish: win(t, segT - 0.3, segT + 0.5, 0.15) * 1.0 + 0.2,
    mood: t > segT + 0.1 ? 'happy' : t > cebT + 0.2 ? 'neutral' : 'neutral' });
  plain.pose({ t, x: PHX, z: 0, face: HFACE, blink: blinkAt(t, 1.4), kk: 2.2, squash: breathe(t, 1), mood: t > diezT ? 'worried' : 'neutral', swish: 0.3, earK: t > diezT ? Math.sin(t * 8) : 0 });
  // científico: entra caminando, presenta las mantas, mide con el cronómetro
  let p;
  if (t < c[8] - 0.3) p = t < bioT - 0.2 ? go(t, c[3] - 0.05, bioT - 0.25, FX - 5.6, FX - 3.7, 0.46) : { x: FX - 3.7, face: 0.55 };
  else p = { x: FX + 8.0, face: 0.25 };
  const atZ = t >= c[8] - 0.3, pointing = !atZ && t > mantT - 0.2;
  const handPt = atZ ? V(p.x - 0.05, 1.35 + 0.03 * Math.sin(t * 6), 1.25) : pointing ? V(p.x + 0.45, 1.42 + 0.04 * Math.sin(t * 5), 0.95) : talk(t, p.x, 0.9, 1);
  sci.pose(alive({ z: 0.9, ...p, y: hop(t, dosT, 0.12) + hop(t, rebT, 0.12) + (atZ ? hop(t, segT + 0.1, 0.12) + hop(t, diezT + 0.1, 0.12) : 0), squash: (p.walk ? 1 : settle(t, bioT, 0.1)) * breathe(t, 4), blink: blinkAt(t, 0.8),
    look: p.walk ? p.look : atZ ? (t < diezT - 0.2 ? V(ZX + 0.6, 1.4, 1.0) : V(PHX + 0.5, 1.4, 1.0)) : t < mantT ? V(p.x + 0.3, 1.4, 3.6) : V(p.x + 1.6, 1.3, 2),
    handR: handPt, wR: 1, handL: V(p.x - 0.28, 1.1, 1.22), wL: 1,
    ...moodAt(t, [[0, 'happy'], [bioT, 'happy'], [c[5], 'neutral'], [frenT, 'surprised'], [rebT + 0.3, 'happy'], [c[8], 'neutral'], [segT, 'surprised'], [diezT + 0.3, 'happy']]) }, t, 3.3));
  sci.hand(0, clip.position); clip.position.z += 0.05; clip.rotation.set(-0.3, 0.3, 0.2);
  watch.visible = atZ; if (atZ) { sci.hand(1, watch.position); watch.position.z += 0.08; watch.position.y += 0.06; watch.rotation.set(0, 0.25, 0.1 * Math.sin(t * 4)); wHand.rotation.z = -t * 6; }
  sci.head.getWorldPosition(T.hs);
  k.glyphAt(bangSci, T.hs, 0.05, 0.6, popIn(t, frenT, rebT + 0.6), 0.12 * Math.sin(t * 7));
  // asistente detrás de la cámara
  asst.pose(alive({ x: FX + 4.25, z: 0.2, face: -1.0, squash: breathe(t, 5), blink: blinkAt(t, 1.9), look: V(FX + 2.2, 1.2, 0.5), handR: V(FX + 3.95, 1.3, 0.45), wR: 1, handL: V(FX + 4.0, 1.38, 0.15), wL: 1,
    ...moodAt(t, [[0, 'neutral'], [chocT, 'surprised'], [rebT + 0.4, 'happy']]) }, t, 1.4));
  recLight.visible = (t * 2) % 1 < 0.6;
  // contadores
  if (t > c[8] - 0.2) {
    const zc = popIn(t, cebT, c[9] + 0.3), hc = popIn(t, cebT + 0.15, c[9] + 0.3);
    zeb2.headPos(T.z2); plain.headPos(T.hp);
    cntZ.visible = zc > 0.01; cntZ.scale.setScalar(Math.max(zc, 0.001)); cntZ.position.set(ZX - 0.1, 2.2 + 0.03 * Math.sin(t * 3), 0.3); cntZ.rotation.z = 0.03 * Math.sin(t * 2);
    cntH.visible = hc > 0.01; cntH.scale.setScalar(Math.max(hc, 0.001)); cntH.position.set(PHX - 0.1, 2.2 + 0.03 * Math.sin(t * 3 + 1), 0.3); cntH.rotation.z = 0.03 * Math.sin(t * 2 + 1);
    const zLand = segT - 0.75, zOff = segT + 0.35;
    const zs = clamp01((t - zLand) / (zOff - zLand));
    cntZ.userData.draw((t < zLand ? 0 : zs).toFixed(1).replace('.', ',') + ' s');
    const hLand = c[8] + 0.2, hs = clamp01((t - hLand) / (diezT + 0.2 - hLand)) * 10;
    cntH.userData.draw((t < hLand ? '0' : String(Math.floor(hs))) + (t < hLand ? ',0' : '') + ' s');
  }
}

// moscas: guiones por tramo
function poseFlies(t) {
  flyPool.forEach(F => { F.root.visible = false; });
  bumpStars.forEach(m => { m.visible = false; }); speedL.forEach(m => { m.visible = false; });
  let bi = 0, si = 0;
  const star = (pos, kk) => { if (kk <= 0.01 || bi > 8) return; const a = t * 6 + bi; k.glyphAt(bumpStars[bi], pos, Math.cos(a) * 0.14, 0.12 + Math.sin(a) * 0.05, kk, t * 3 + bi); bi++; };
  const speed = (pos, vel) => { if (si >= speedL.length) return; const m = speedL[si++]; m.visible = true; m.position.copy(pos).addScaledVector(vel.clone().normalize(), -0.35); m.rotation.z = Math.atan2(vel.y, vel.x); m.material.opacity = 0.85; };
  const sav = t < c[3] || t >= c[9] - 0.05;
  if (sav) {
    // seis moscas alrededor de la cebra de la sabana
    const late = t >= c[9] - 0.05;
    for (let i = 0; i < 6; i++) {
      const F = flyPool[i];
      const zc = late ? zeb.surf(0, 1.15, 0, T.tg) : zeb.surf(0, 1.15, 0, T.tg);
      const cx = zc.x, cy = zc.y + 0.35, cz = zc.z - (late ? 0.75 : 0.35);
      const home = orbit(cx, cy, cz, (late ? 0.85 : 1.0) + 0.25 * (i % 3), 1.6 + 0.2 * i, i * 1.05);
      const tp = zeb.surf([0.2, -0.1, -0.3, 0.35, 0.05, -0.2][i], [1.32, 1.3, 1.28, 1.25, 1.33, 1.22][i], 0.27 * (i % 2 ? 1 : -0.4), v3());
      const start = late ? c[9] + 0.1 + i * 0.25 : t < c[1] ? espT - 0.5 + i * 0.18 : 1e9;
      const running = !late && t > c[2];
      const r = driveFly(F, t, (tt, out) => running ? home(tt, out) : flyAt(tt, start, 1.25 + 0.1 * (i % 3), home, tp, 'bounce', out));
      if (r.hit) star(F.root.position, r.hit);
    }
  } else if (t < c[9]) {
    // granja: 4 por caballo; las lisas aterrizan y se quedan, las rayadas chocan o pasan de largo
    horses.forEach((h, hi) => {
      const nF = hi < 2 ? 6 : 4;
      for (let j = 0; j < nF; j++) {
        const F = flyPool[hi * 6 + j];
        const ctr = h.surf(0, 1.2, 0, T.tg);
        const home = orbit(ctr.x, ctr.y + 0.5, ctr.z - 0.2, 0.85 + 0.15 * (j % 4), 1.5 + 0.25 * j, j * 1.6 + hi);
        const lp = [[0.15, 1.36, 0.1], [-0.25, 1.33, 0.18], [0.35, 1.12, 0.3], [-0.1, 1.05, 0.33], [-0.4, 1.2, 0.26], [0.05, 1.2, 0.33]][j];
        const tp = h.surf(lp[0], lp[1], lp[2], v3());
        const start = c[5] + 0.7 + j * 0.25 + hi * 0.12;
        const mode = hi < 2 ? 'land' : (j % 2 ? 'pass' : 'bounce');
        const r = driveFly(F, t, (tt, out) => flyAt(tt, start, hi < 2 ? 2.0 : 1.5 + 0.12 * j, home, tp, mode, out));
        if (r.hit) star(F.root.position, r.hit);
        if (r.fast && hi === 2 && t > c[6] - 0.3) speed(F.root.position, Vv);
      }
    });
    // la mosca protagonista del primer plano
    if (t > c[5] - 0.2 && t < acerT + 0.6) {
      const F = flyPool[16], hx = FX + 1.15;
      const go2 = lin(t, acerT - 0.1, acerT + 0.6);
      driveFly(F, t, (tt, out) => { const g2 = lin(tt, acerT - 0.1, acerT + 0.6); return (out.set(lerp(hx, FX + 2.2, g2) + 0.06 * Math.sin(tt * 7), 2.45 + 0.08 * Math.sin(tt * 5) - 1.0 * g2, lerp(1.6, 0.4, g2)), { sit: 0 }); });
      if (go2 < 0.01) F.turn.rotation.y = -1.2 + 0.25 * Math.sin(t * 3);
    }
    // cronómetro: una mosca en la cebra (la cola la espanta) y otra en el caballo
    if (t > c[8] - 0.4) {
      const Fz = flyPool[17], Fh = flyPool[18];
      const zLand = segT - 0.75, zOff = segT + 0.35;
      const zt = zeb2.surf(-0.1, 1.33, 0.12, v3()), zh = orbit(ZX + 0.2, 2.0, 0.3, 0.6, 1.8, 0.5);
      const r = driveFly(Fz, t, (tt, out) => {
        if (tt < zOff) return flyAt(tt, zLand - 0.6, 1.33, zh, zt, 'land', out);
        const u = lin(tt, zOff, zOff + 0.7); zh(tt, H1); out.lerpVectors(zt, H1, 1 - (1 - u) ** 3); out.y += 0.35 * Math.sin(PI * u); return { hit: u < 0.5 ? 1 - 2 * u : 0, sit: 0 };
      });
      if (r.hit) star(Fz.root.position, r.hit);
      const ht = plain.surf(0.1, 1.34, 0.12, v3()), hh = orbit(PHX + 0.2, 2.0, 0.3, 0.6, 1.6, 2.0);
      driveFly(Fh, t, (tt, out) => flyAt(tt, c[8] - 0.4, 1.33, hh, ht, 'land', out));
      for (let j = 0; j < 2; j++) driveFly(flyPool[19 + j], t, orbit(ZX + 1.3, 1.9, 0.4, 1.6, 1.3 + j * 0.4, j * 2));
    }
  }
}

// ---------- cámara ----------
const ZH = [0.66, 1.55, 0.4];                  // cabeza de la cebra (face -0.5) aproximada
k.shots([
  { t: 0, pos: [0.25, 1.45, 5.6], look: [0.25, 1.2, 0] },
  { t: escT - 0.05, pos: [0.55, 1.6, 2.7], look: [0.55, 1.5, 0.2] },
  { t: espT - 0.1, pos: [0.2, 1.5, 4.8], look: [0.2, 1.25, 0] },
  { t: c[1], pos: [0.2, 0.85, 6.2], look: [0.2, 1.0, 0] },
  { t: leonT - 0.45, pos: [-1.15, 1.3, 6.8], look: [-1.15, 1.0, 0] },
  { t: leonT + 0.3, pos: [-1.55, 1.2, 3.3], look: [-1.55, 1.0, 0.6] },
  { t: c[2], pos: [0.8, 3.2, 11.5], look: [0.4, 0.9, 0] },
  { t: abiT - 0.05, pos: [0.4, 1.3, 4.6], look: [0.4, 0.9, 0] },
  { t: leon2T - 0.2, pos: [-0.3, 1.7, 10.5], look: [-0.3, 0.9, 0] },
  { t: c[3] - 0.05, pos: [3.0, 1.7, 10.5], look: [3.0, 0.9, 0], glide: true },
  { t: c[3], pos: [FX - 4.6, 1.5, 4.8], look: [FX - 4.6, 1.3, 0], cut: true },
  { t: dosT + 0.2, pos: [FX - 4.3, 1.5, 4.0], look: [FX - 4.3, 1.3, 0], glide: true },
  { t: bioT - 0.15, pos: [FX - 3.65, 1.65, 3.0], look: [FX - 3.65, 1.55, 0.9] },
  { t: granT - 0.1, pos: [FX - 1.0, 2.8, 12.5], look: [FX - 1.4, 1.4, 0] },
  { t: c[4], pos: [FX - 2.6, 1.6, 5.5], look: [FX - 2.6, 1.25, 0] },
  { t: negT - 0.15, pos: [FX - 2.0, 1.5, 4.2], look: [FX - 2.0, 1.2, 0] },
  { t: blaT - 0.2, pos: [FX + 0.2, 1.5, 4.2], look: [FX + 0.2, 1.2, 0], glide: true },
  { t: rayT - 0.2, pos: [FX + 2.4, 1.5, 4.2], look: [FX + 2.4, 1.2, 0], glide: true },
  { t: c[5] - 0.1, pos: [FX + 1.2, 2.5, 3.6], look: [FX + 1.15, 2.4, 1.6] },
  { t: acerT - 0.1, pos: [FX + 0.1, 2.6, 13.0], look: [FX + 0.1, 1.3, 0] },
  { t: c[6], pos: [FX + 2.4, 1.6, 4.4], look: [FX + 2.4, 1.35, 0] },
  { t: largoT - 0.25, pos: [FX + 2.6, 1.5, 3.3], look: [FX + 2.5, 1.35, 0] },
  { t: chocT - 0.1, pos: [FX + 2.35, 1.5, 2.5], look: [FX + 2.35, 1.4, 0.2] },
  { t: c[7], pos: [FX - 1.0, 1.7, 7.4], look: [FX - 1.0, 1.2, 0] },
  { t: ningT - 0.5, pos: [FX - 1.0, 1.7, 6.6], look: [FX - 1.0, 1.2, 0], glide: true },
  { t: ningT - 0.05, pos: [FX + 2.3, 1.6, 5.0], look: [FX + 2.3, 1.25, 0], glide: true },
  { t: aterT, pos: [FX + 2.4, 1.5, 3.8], look: [FX + 2.4, 1.3, 0] },
  { t: c[8], pos: [FX + 8.2, 2.0, 10.0], look: [FX + 8.2, 1.5, 0] },
  { t: segT - 0.8, pos: [ZX + 0.3, 1.8, 4.6], look: [ZX + 0.3, 1.6, 0] },
  { t: contraT(), pos: [ZX + 0.3, 1.8, 4.2], look: [ZX + 0.3, 1.6, 0], glide: true },
  { t: diezT + 0.15, pos: [PHX + 0.2, 1.8, 4.6], look: [PHX + 0.2, 1.6, 0], glide: true },
  { t: cabaT + 0.25, pos: [FX + 8.2, 2.0, 10.0], look: [FX + 8.2, 1.6, 0] },
  { t: c[9], pos: [SV2 - 0.1, 1.6, 5.2], look: [SV2 - 0.1, 1.35, 0], cut: true },
  { t: calorT - 0.25, pos: [SV2 - 0.95, 1.7, 4.0], look: [SV2 - 0.95, 1.5, 0.2] },
  { t: pruT - 0.3, pos: [SV2 + 0.65, 1.6, 8.6], look: [SV2 + 0.65, 1.15, 0] },
  { t: c[10] - 0.05, pos: [SV2 - 0.2, 1.6, 4.4], look: [SV2 - 0.2, 1.35, 0] },
  { t: antiT + 0.1, pos: [SV2 - 0.3, 1.55, 5.4], look: [SV2 - 0.3, 1.3, 0] },
]);
function contraT() { return at('contra', c[8]) - 0.1; }

// ---------- carteles ----------
tag({ text: 'Rayas', at: () => zeb.surf(0, 1.25, 0.3, T.b), off: [-170, -200], from: 0.25, to: escT - 0.1 });
tag({ text: '¿Para esconderse?', big: true, off: BIG, from: escT - 0.1, to: espT - 0.1 });
tag({ text: '¡Espantan MOSCAS!', big: true, off: BIG, from: espT, to: c[1] });
tag({ text: '¿Camuflaje?', big: true, off: BIG, from: camuT - 0.1, to: mareT - 0.05 });
tag({ text: '¿Marean al león?', big: true, off: BIG, from: mareT, to: c[2] });
tag({ text: 'León', at: () => { lion.headPos(TL); TL.y += 0.5; return TL; }, off: [-40, -120], from: leonT, to: c[2] });
tag({ text: 'Campo abierto', big: true, off: BIG, from: abiT - 0.15, to: leon2T - 0.1 });
tag({ text: 'La cazan igual', big: true, off: BIG, from: cazT - 0.1, to: c[3] });
tag({ text: '2019', big: true, off: BIG, from: dosT, to: bioT - 0.1 });
tag({ text: 'Tim Caro, biólogo', at: () => TC.set(T.hs.x, T.hs.y + 0.42, T.hs.z), off: [0, -150], from: bioT, to: granT - 0.1 });
tag({ text: 'Granja inglesa', big: true, off: BIG, from: granT, to: c[4] });
tag({ text: 'Manta negra', at: () => horses[0].surf(0, 1.4, 0, V(0, 0, 0)), off: [-20, -280], from: negT, to: blaT - 0.2 });
tag({ text: 'Manta blanca', at: () => horses[1].surf(0, 1.4, 0, V(0, 0, 0)), off: [-20, -280], from: blaT, to: rayT - 0.2 });
tag({ text: 'Manta a rayas', at: () => horses[2].surf(0, 1.4, 0, V(0, 0, 0)), off: [-20, -280], from: rayT, to: c[5] - 0.1 });
tag({ text: 'Tábano', at: () => flyPool[16].root.position, off: [0, -200], from: tabT, to: acerT - 0.15 });
tag({ text: '¡Pica!', big: true, off: BIG, from: picT - 0.1, to: acerT - 0.15 });
tag({ text: 'Se acercan a TODOS', big: true, off: BIG, from: acerT, to: c[6] });
tag({ text: '¡No frenan!', big: true, off: BIG, from: frenT - 0.1, to: largoT - 0.1 });
tag({ text: 'De largo', big: true, off: BIG, from: largoT, to: chocT - 0.1 });
tag({ text: '¡Chocan y rebotan!', big: true, off: BIG, from: chocT, to: c[7] });
tag({ text: 'Lisas: llenas de moscas', off: [540, 520], from: c[7] + 0.1, to: ningT - 0.2 });
tag({ text: 'Casi NINGUNO aterriza', big: true, off: BIG, from: ningT, to: c[8] });
tag({ text: 'Cebra real', at: () => zeb2.headPos(V(0, 0, 0)), off: [-60, 260], from: cebT, to: segT - 0.3 });
tag({ text: 'Cebra: 1 segundo', big: true, off: BIG, from: segT - 0.1, to: diezT - 0.2 });
tag({ text: 'Caballo: 10 segundos', big: true, off: BIG, from: diezT - 0.1, to: c[9] });
tag({ text: '¿Calor?', big: true, off: BIG, from: calorT - 0.15, to: pruT - 0.2 });
tag({ text: '¡Más pruebas!', big: true, off: BIG, from: pruT - 0.1, to: c[10] });
tag({ text: '¡ANTIMOSCAS!', big: true, off: BIG, from: antiT - 0.1, to: END + 1 });

// ---------- sonidos ----------
sfx(escT, 'tap', 0.6);
sfx(espT - 0.1, 'riser_to', 0.9); sfx(espT, 'boom', 0.45);
for (let i = 0; i < 4; i++) sfx(espT + 0.25 + i * 0.3, 'pop', 0.35);
sfx(mareT + 0.15, 'roll', 0.4);
sfx(leon2T - 0.1, 'puff', 0.6);
sfx(dosT, 'boom', 0.45);
sfx(rayT, 'pop', 0.6); sfx(negT, 'pop', 0.5); sfx(blaT, 'pop', 0.5);
sfx(frenT, 'riser_to', 0.8);
sfx(chocT + 0.1, 'thud', 0.5); sfx(rebT, 'tap', 0.6);
sfx(ningT, 'boom', 0.4);
sfx(segT + 0.35, 'tap', 0.6); sfx(diezT, 'tap', 0.6);
sfx(pruT, 'riser_to', 0.8); sfx(pruT + 0.1, 'pop', 0.6);
sfx(antiT, 'boom', 0.5);

k.follow(t => t < c[3] ? zeb.headPos(T.a) : t < c[9] ? V(FX + 1, 1.3, 0) : zeb.headPos(T.a));
k.run(t => { poseSavanna(t); poseFarm(t); poseFlies(t); });
