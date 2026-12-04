// Episodio (En 60 Segundos): el pulpo, tres corazones, sangre azul y neuronas en los brazos.
// Cuatro decorados lado a lado en x: ARRECIFE (0), LABORATORIO (40), ADENTRO DEL PULPO (80), AGUAS FRÍAS (120).
// El pulpo es un animal de caricatura hecho por código (huevo con contorno + 8 brazos de esferas); sus tres corazones
// se ven latir en una "ventanita" de la panza. Todo lo chico (burbujas, gotas, chispas) usa tamaños ABSOLUTOS.
//
// LISTA DE TOMAS (tiempos de out/pulpo/timing.json)
// ARRECIFE 0.0  general frontal: pulpo ENTERO y grande, 3 corazones latiendo, cartel "3 corazones" (cuadro 0)
//          0.9  zoom de un tirón a la ventanita: los tres corazones latiendo
//          1.7  contrapicado: el pulpo salta nadando y el corazón del medio se frena (zzz)  [2.14 "frena"]
//          2.6  general: cae el pulpo, cara de susto
// LAB      3.16 CORTE al laboratorio: general, la bióloga levanta el tubo azul, el pulpo en la pecera
//          4.15 primer plano del tubo azul ("¿sangre roja?")
//          5.05 contrapicado de la pecera: chispas de neuronas en los brazos
//          6.0  primer plano del pulpo en la pecera
//          6.7  general: la bióloga se rasca la cabeza
// ADENTRO  7.33 CORTE adentro del pulpo: general (3 corazones con cara, branquias, tubos azules)
//          8.05 el corazón branquial izquierdo manda sangre a la branquia
//          9.0  el derecho
//          10.0 el corazón del cuerpo (el del medio)
//          11.0 plano que baja siguiendo la sangre hacia los brazos
//          12.17 zoom al corazón del cuerpo; 12.8 se duerme (cara cerrada, zzz)
// ARRECIFE 13.5 CORTE: el pulpo nada para arriba (general)
//          14.4 primer plano de la cara agotada, gotas de sudor
//          15.0 plano medio: se hunde
//          15.54 general bajo: se arrastra por el fondo
//          16.5 contrapicado de los brazos que caminan; 17.4 primer plano de brazos sobre la arena
// LAB      18.22 CORTE: general, la bióloga y la mesa con los tubos
//          19.3 primer plano de los tubos en la mesa; 20.1 ella levanta el tubo azul
//          21.5 primer plano del tubo azul brillando (impacto); 22.4 cartel "Cu" cobre; 23.4 tubo rojo "Fe"; 24.2 los dos juntos
// FRÍO     24.92 CORTE: aguas frías, el pulpo tranquilo; 26.0 primer plano de la cara; 26.8 burbujas de poco oxígeno
// ARRECIFE 27.72 CORTE: pulpo con chispas; 28.5 brazo que agarra una caracola; 29.4 primer plano del brazo;
//          30.3 brazos haciendo cosas distintas; 31.4 primer plano de la cara que mira para otro lado
//          32.66 general igual al cuadro 0; 33.5 los tres corazones; 34.5 gotas azules; 35.3 brazos; 36.3 general
//          37.0 el pulpo nada y 38.05 el corazón del medio se frena (cierra el bucle con el cuadro 0)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic } from '/lib/decor.js';

const k = await setup('pulpo', { sky: [[0, '#2a98c0'], [0.55, '#3aa9cc'], [1, '#7fd0d8']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const RX = 0, LX = 40, IX = 80, CX = 120;
const T = { a: V(0, 0, 0), b: V(0, 0, 0), h: V(0, 0, 0), p: V(0, 0, 0), q: V(0, 0, 0) };
const easeIO = u => u * u * (3 - 2 * u);
const smooth = (t, a, b) => easeIO(clamp01((t - a) / (b - a)));
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
/** Elipsoide con contorno (w = 0: sin contorno). */
function ell(parent, color, sx, sy, sz, x, y, z, w = 0.02) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), flat(color)); m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  if (w > 0) outlined(m, w / Math.cbrt(sx * sy * sz)); parent.add(m); return m;
}
const cyl = (parent, r1, r2, h, color, x, y, z, w = 0.014) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 16), flat(color)), w); m.position.set(x, y, z); parent.add(m); return m; };
const cone = (parent, r, h, color, x, y, z, w = 0.016) => { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), flat(color)), w); m.position.set(x, y, z); parent.add(m); return m; };
/** Tubo plano de color por una lista de puntos (la sangre azul). */
function line(parent, pts, w, color, z = 0) {
  const g = new THREE.Group(); g.position.z = z; parent.add(g);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(dx, dy) + w, w), color.isMaterial ? color : basic(color));
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); m.rotation.z = Math.atan2(dy, dx); g.add(m);
  }
  return g;
}
const along = (pts, u) => { const n = pts.length - 1, f = clamp01(u) * n, i = Math.min(Math.floor(f), n - 1), r = f - i; return [lerp(pts[i][0], pts[i + 1][0], r), lerp(pts[i][1], pts[i + 1][1], r)]; };

// ---------- tiempos ----------
const frena1 = at('frena', 0), nada1 = at('nada', 0);
const rojaT = at('roja', c[1]), cerebroT = at('cerebro', c[1]), cabezaT = at('cabeza', c[1]);
const branqT = at('branquias', c[2]), terceroT = at('tercero', c[2]), restoT = at('resto', c[2]);
const frena2 = at('frena', c[3]), nada2 = at('nada', c[3]), agotaT = at('agota', c[3]);
const arrasT = at('arrastrarse', c[4]);
const esaT = at('esa', c[5]);
const IMPACT = at('es', c[6]), azulT = at('azul', c[6]), cobreT = at('cobre', c[6]), hierroT = at('hierro', c[6]), nuestraT = at('nuestra', c[6]);
const friasT = at('frias', c[7]), oxiT = at('oxigeno', c[7]);
const brazosT = at('brazos', c[8]), tercT = at('tercios', c[8]), mueveT = at('mueven', c[8]), indepT = at('independencia', c[8]);
const tresT = at('tres', c[9]), azul2T = at('azul', c[9]), brazos2T = at('brazos', c[9]), apenasT = at('apenas', c[9]), unoT = at('uno', c[9]), frena3 = at('frena', c[9]);

// ---------- latidos y corazones ----------
const beat = (t, ph = 0) => { const u = (((t * 1.35 + ph) % 1) + 1) % 1; return (u < 0.14 ? Math.sin(u / 0.14 * PI) : 0) + (u > 0.24 && u < 0.36 ? 0.6 * Math.sin((u - 0.24) / 0.12 * PI) : 0); };
function heartPts(w, n = 30) { const p = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; p.push([16 * Math.sin(a) ** 3 * w / 32, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5) * w / 32]); } return p; }
const PALE = new THREE.Color(0xb7c3d4);
function makeHeart(parent, w, color, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const body = k.poly(g, heartPts(w), color, Math.max(0.022, w * 0.09));
  const fill = body.children[0].material;
  const sh = disc(g, w * 0.07, 0xffffff, -w * 0.22, w * 0.2, 0.02, w * 0.045); sh.rotation.z = 0.6;
  return { g, fill, base: new THREE.Color(color), w };
}
const tintHeart = (h, act) => { h.fill.color.copy(h.base).lerp(PALE, 1 - act); };
/** Cara para un corazón del interior (como el diafragma del hipo). */
function addFace(h) {
  const w = h.w, f = new THREE.Group(); f.position.set(0, w * 0.03, 0.04); h.g.add(f);
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * w * 0.17, w * 0.07, 0); f.add(g);
    const a = disc(g, w * 0.125, INK, 0, 0, 0), b = disc(g, w * 0.1, 0xffffff, 0, 0, 0.004), p = disc(g, w * 0.046, INK, 0, 0, 0.008);
    const lid = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.26, w * 0.035), INK); lid.position.z = 0.01; lid.visible = false; g.add(lid);
    const brow = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.22, w * 0.04), INK); brow.position.set(0, w * 0.17, 0.01); brow.rotation.z = -s * 0.35; brow.visible = false; g.add(brow);
    return { a, b, p, lid, brow };
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(w * 0.09, w * 0.02, 6, 14, PI), INK); smile.rotation.z = PI; smile.position.set(0, -w * 0.04, 0.01);
  const frown = new THREE.Mesh(new THREE.TorusGeometry(w * 0.07, w * 0.02, 6, 14, PI), INK); frown.position.set(0, -w * 0.12, 0.01);
  const grit = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.2, w * 0.045), INK); grit.position.set(0, -w * 0.09, 0.01);
  f.add(smile, frown, grit); h.face = { eyes, smile, frown, grit };
}
function setFace(h, mood, lookx = 0) {
  const F = h.face, sleep = mood === 'sleep';
  F.eyes.forEach(e => { e.a.visible = e.b.visible = e.p.visible = !sleep; e.lid.visible = sleep; e.brow.visible = mood === 'grit' || mood === 'worry'; e.p.position.x = lookx * h.w * 0.03; });
  F.smile.visible = mood === 'happy' || sleep; F.frown.visible = mood === 'worry'; F.grit.visible = mood === 'grit';
}

// =====================================================================================
// EL PULPO
// =====================================================================================
const SKIN = 0xe8694a, SPOT = 0xc4472f, BELLY = 0xffd6b8;
const NSEG = 22, NARM = 8, segGeo = new THREE.SphereGeometry(1, 12, 8), skinMat = new THREE.MeshBasicMaterial({ color: SKIN });
const zS = (x, y) => 0.7 * Math.sqrt(Math.max(0.0001, 1 - (x / 0.78) ** 2 - ((y - 1.3) / 1.0) ** 2));
function makeOcto() {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const mantle = ell(body, SKIN, 0.78, 1.0, 0.7, 0, 1.3, 0, 0.032);
  [[-0.42, 1.95, 0.075], [0.45, 2.0, 0.09], [-0.18, 2.22, 0.06], [0.22, 2.25, 0.07], [-0.6, 1.5, 0.06], [0.62, 1.42, 0.06], [-0.5, 1.1, 0.05], [0.52, 1.05, 0.05]].forEach(([x, y, r]) => disc(body, r, SPOT, x, y, zS(x, y) + 0.012, r * 0.85));
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * 0.3, 1.8, zS(s * 0.3, 1.8) - 0.02); body.add(g);
    ell(g, 0xffffff, 0.2, 0.24, 0.1, 0, 0, 0, 0.016);
    const pu = ell(g, 0x15171c, 0.1, 0.13, 0.05, 0, 0, 0.085, 0), hl = ell(g, 0xffffff, 0.035, 0.035, 0.02, 0.035, 0.055, 0.125, 0);
    const lid = ell(g, SKIN, 0.215, 0.26, 0.11, 0, 0, 0.004, 0); lid.scale.y = 0.0001;
    return { g, pu, hl, lid };
  });
  const mouth = new THREE.Group(); mouth.position.set(0, 1.42, zS(0, 1.42) + 0.01); body.add(mouth);
  const mSmile = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 14, PI), INK); mSmile.rotation.z = PI;
  const mWorry = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 6, 14, PI), INK); mWorry.position.y = -0.07;
  const mOh = disc(mouth, 0.065, INK, 0, -0.03, 0, 0.085);
  mouth.add(mSmile, mWorry);
  // la ventanita de la panza con los tres corazones
  ell(body, BELLY, 0.62, 0.44, 0.16, 0, 0.98, 0.58, 0.026);
  const bz = (x, y) => 0.58 + 0.16 * Math.sqrt(Math.max(0.0001, 1 - (x / 0.62) ** 2 - ((y - 0.98) / 0.44) ** 2)) + 0.012;
  const hearts = { sys: makeHeart(body, 0.4, 0xe8344e, 0, 1.06, bz(0, 1.06)), L: makeHeart(body, 0.27, 0xff6f88, -0.4, 0.84, bz(-0.4, 0.84)), R: makeHeart(body, 0.27, 0xff6f88, 0.4, 0.84, bz(0.4, 0.84)) };
  const arms = [];
  for (let i = 0; i < NARM; i++) {
    const a = [];
    for (let j = 0; j < NSEG; j++) {
      const s = j / (NSEG - 1), r = 0.17 * Math.pow(1 - s, 0.9) + 0.045, m = new THREE.Mesh(segGeo, skinMat);
      m.scale.setScalar(r); outlined(m, 0.02 / r); root.add(m); a.push({ m, r });
    }
    arms.push(a);
  }
  const tipBase = i => { const d = (i - 3.5) / 3.5; return [d * 0.5, 0.42, 0.28 + 0.2 * Math.cos(i * 1.9)]; };
  function pose({ x = 0, y = 0, z = 0, yaw = 0, s = 1, sq = 1, t = 0, swim = 0, crawl = 0, move = 1, cw = 0, sys = 1, look = null, lid = 0, mouth: mm = 'smile', ov = null, showHearts = true } = {}) {
    root.position.set(x, y, z); root.rotation.y = yaw; const q = 1 / Math.sqrt(sq); root.scale.set(s * q, s * sq, s * q);
    mantle.scale.set(0.78 * (1 - 0.012 * Math.sin(t * 2.4)), 1.0 * (1 + 0.018 * Math.sin(t * 2.4)), 0.7);
    const lx = look ? look.x : 0, ly = look ? look.y : 0;
    eyes.forEach(e => { e.pu.position.x = lx * 0.07; e.pu.position.y = ly * 0.08; e.hl.position.x = 0.035 + lx * 0.04; e.lid.visible = lid > 0.02; e.lid.scale.y = Math.max(lid, 0.0001) * 0.26; e.lid.position.y = (1 - lid) * 0.26; });
    mSmile.visible = mm === 'smile'; mWorry.visible = mm === 'worry'; mOh.visible = mm === 'oh';
    Object.values(hearts).forEach(h => { h.g.visible = showHearts; });
    const bs = beat(t, 0), bl = beat(t, 0.5);
    hearts.sys.g.scale.setScalar(1 + 0.26 * bs * sys); tintHeart(hearts.sys, 0.25 + 0.75 * sys);
    hearts.L.g.scale.setScalar(1 + 0.26 * bl); hearts.R.g.scale.setScalar(1 + 0.26 * bl);
    for (let i = 0; i < NARM; i++) {
      const d = (i - 3.5) / 3.5, ad = Math.abs(d), odd = i % 2 ? 1 : -1, b0 = tipBase(i), ovv = ov && ov[i];
      for (let j = 0; j < NSEG; j++) {
        const sg = j / (NSEG - 1), r = arms[i][j].r;
        let px = d * 0.5 + d * 0.55 * Math.pow(sg, 0.8) + odd * 0.3 * (1.2 - ad) * sg * sg;
        let pz = b0[2] + odd * 0.12 * sg + 0.55 * (1 - ad) * sg;
        let py = 0.07 + 0.35 * Math.pow(1 - sg, 2.2);
        const ph = t * 2.0 + i * 0.9 - sg * 4; px += 0.1 * sg * Math.sin(ph); py += 0.03 * sg * Math.sin(ph + 1);
        if (crawl > 0) { const cp = cw + i * 0.8; px += crawl * move * 0.38 * sg * Math.sin(cp); py += crawl * 0.2 * sg * Math.max(0, Math.sin(cp + 1.5)); }
        py = lerp(Math.max(py, r * 0.85), py, swim);
        if (swim > 0) { px = lerp(px, d * 0.22 * (1 + 0.5 * sg) + 0.04 * Math.sin(t * 9 + i + sg * 3) * sg, swim); py = lerp(py, 0.42 - 1.75 * sg, swim); pz = lerp(pz, 0.25 * Math.cos(i * 1.9) - 0.15 * sg, swim); }
        if (ovv && ovv.k > 0) {
          const w2 = ovv.k * easeIO(sg), e = Math.pow(sg, 1.2);
          px = lerp(px, b0[0] + (ovv.x - b0[0]) * e, w2); pz = lerp(pz, b0[2] + (ovv.z - b0[2]) * e, w2);
          py = lerp(py, b0[1] + (ovv.y - b0[1]) * e + (ovv.arch || 0) * Math.sin(PI * sg), w2);
        }
        arms[i][j].m.position.set(px, py, pz);
      }
    }
    root.updateMatrixWorld(true);
  }
  return { root, pose, arms, hearts, eyes };
}
const tipOf = (o, i, out, j = NSEG - 1) => { o.arms[i][j].m.getWorldPosition(out); return out; };
/** Chispas amarillas de neuronas que corren por los brazos. */
function makeSparks(n) { return Array.from({ length: n }, () => k.glyph('✦', '#ffe14a', 0.28)); }
function runSparks(pool, o, t, amt) {
  pool.forEach((m, i) => {
    const u = (t * 1.6 + i * 0.37) % 1, ai = (i * 3) % NARM, j = Math.min(NSEG - 1, Math.floor(u * NSEG * 0.95) + 1);
    if (amt <= 0.01) { m.visible = false; return; }
    o.arms[ai][j].m.getWorldPosition(T.q); k.glyphAt(m, T.q, 0, 0.04, amt * Math.sin(PI * u) * 1.1, t * 2 + i);
  });
}

// =====================================================================================
// ARRECIFE (x = 0)
// =====================================================================================
picture(scene, 46, 22, RX, 7, -10, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3fb0d2'); gr.addColorStop(0.6, '#2c8fba'); gr.addColorStop(1, '#1f77a3'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 7; i++) { const x = i * W / 6; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 70, 0); g.lineTo(x - 110, H); g.lineTo(x - 190, H); g.fill(); }
}, 512);
surface(scene, tex.grass({ base: '#ebd49a', blade: '#d8bd7e', light: '#f6e6b8' }, 14, 10), 46, 30, RX, 0.001, 0, true);
for (const [dx, r, col, dz] of [[-5, 4.5, 0x1c6f96, -8.5], [2, 5.5, 0x1a6890, -8.5], [7, 4, 0x1c6f96, -8.2]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 40), basic(col)); h.scale.y = 0.42; h.position.set(RX + dx, 0, dz); scene.add(h); }
function rock(x, y, z, sx, sy, sz, col = 0x7488a0) { return ell(scene, col, sx, sy, sz, x, y, z, 0.035); }
function coral(x, z, col, h = 1.3, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  cyl(g, 0.1 * s, 0.15 * s, h * 0.55, col, 0, h * 0.27, 0, 0.02);
  for (const [dx, a, len] of [[-0.12, 0.55, 0.8], [0.12, -0.55, 0.9], [0, 0.05, 1.0]]) {
    const L = h * 0.7 * len, b = cyl(g, 0.06 * s, 0.09 * s, L, col, dx * s, h * 0.5 + L * 0.42, 0, 0.016); b.rotation.z = a;
    ell(g, col, 0.11 * s, 0.11 * s, 0.11 * s, dx * s - Math.sin(a) * L * 0.5, h * 0.5 + L * 0.42 + Math.cos(a) * L * 0.5, 0, 0.016);
  }
  return g;
}
const seaweeds = [];
function weed(x, z, h = 1.6, col = 0x3fa86a) {
  const segs = []; for (let i = 0; i < 6; i++) { const m = ell(scene, col, 0.11, h / 12, 0.07, x, 0.12 + (i + 0.5) * h / 6, z, 0.014); segs.push(m); } seaweeds.push({ x, segs, h });
}
rock(-3.2, 0.5, -2.2, 1.0, 0.55, 0.7); rock(3.0, 0.45, -2.4, 1.2, 0.5, 0.8, 0x6a7e96); rock(-1.9, 0.3, -4.2, 0.9, 0.5, 0.6); rock(2.2, 0.7, -5.2, 1.6, 0.8, 1.0, 0x6a7e96); rock(-4.4, 0.8, -4.5, 1.4, 0.8, 0.9);
coral(-2.4, -1.4, 0xff7aa8, 1.5); coral(2.6, -1.2, 0xffb13a, 1.7); coral(-3.8, -2.8, 0xb07cff, 2.0, 1.2); coral(3.9, -3.2, 0xff7aa8, 2.0, 1.2); coral(-0.9, -4.4, 0xffb13a, 1.8, 1.1); coral(1.6, -4.0, 0xff8a5a, 1.4);
weed(-1.6, -1.8, 1.8); weed(-1.35, -2.0, 1.4); weed(1.8, -1.9, 1.9); weed(2.05, -2.1, 1.5); weed(-3.0, -3.5, 2.2); weed(3.2, -3.8, 2.2); weed(0.2, -3.6, 1.6);
// anémonas y esponjas
for (const [x, z, col] of [[-2.9, -0.6, 0xff6fa8], [2.9, -0.5, 0xffd23a]]) { for (let i = 0; i < 6; i++) cone(scene, 0.06, 0.4 + 0.08 * (i % 3), col, x + (i - 2.5) * 0.08, 0.2, z + 0.05 * (i % 2), 0.012); ell(scene, 0xffffff, 0.2, 0.08, 0.15, x, 0.06, z, 0.012); }
// estrella de mar en la arena
const star = new THREE.Group(); star.position.set(0.95, 0.03, 1.05); star.rotation.x = -PI / 2; scene.add(star);
{ const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + PI / 2, r = i % 2 ? 0.1 : 0.26; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } k.poly(star, pts, 0xff9a3a, 0.025); }
// caracola
const shell = new THREE.Group(); scene.add(shell);
{ ell(shell, 0xffb0c4, 0.15, 0.12, 0.13, 0, 0, 0, 0.014); for (const a of [-0.07, 0, 0.07]) ell(shell, 0xff8fa8, 0.012, 0.11, 0.03, a, 0.01, 0.12, 0); ell(shell, 0xfff0dc, 0.06, 0.05, 0.05, 0, -0.1, 0.05, 0.008); }
// rayos de luz suaves
const rays = [-4, -1.5, 1.8, 4.2].map((x, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 15), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, depthWrite: false })); m.position.set(RX + x, 6, -7); m.rotation.z = 0.32; scene.add(m); m.userData.x0 = x; return m; });
// peces
function makeFish(col, fin, sc) {
  const g = new THREE.Group(); scene.add(g);
  ell(g, col, 0.26, 0.15, 0.09, 0, 0, 0, 0.014);
  const tail = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 3), flat(fin)), 0.012); tail.rotation.z = -PI / 2; tail.position.x = -0.3; g.add(tail);
  for (const s of [-1, 1]) { ell(g, 0xffffff, 0.045, 0.045, 0.02, 0.14, 0.03, s * 0.08, 0.008); ell(g, 0x15171c, 0.022, 0.022, 0.02, 0.15, 0.03, s * 0.1, 0); }
  g.userData = { tail, sc }; g.scale.setScalar(sc); return g;
}
const fishes = [
  { g: makeFish(0xffd23a, 0xff8a3a, 1.0), y: 3.0, z: -3.0, sp: 0.5, off: 2, dir: 1, A: 0.35 },
  { g: makeFish(0x7cc4f0, 0x3b82c4, 0.8), y: 4.2, z: -4.0, sp: 0.7, off: 7, dir: -1, A: 0.3 },
  { g: makeFish(0xff7aa8, 0xb03a6a, 1.2), y: 2.2, z: -2.4, sp: 0.4, off: 5, dir: 1, A: 0.25 },
  { g: makeFish(0xb4f0a0, 0x3f8f6b, 0.9), y: 5.2, z: -3.4, sp: 0.6, off: 10, dir: -1, A: 0.3 },
];
function swimFish(t, cx) {
  for (const f of fishes) {
    const span = 16, u = ((t * f.sp + f.off) % span + span) % span, x = cx + (f.dir > 0 ? -8 + u : 8 - u);
    f.g.position.set(x, f.y + f.A * Math.sin(t * 1.3 + f.off), f.z); f.g.rotation.y = f.dir > 0 ? 0 : PI; f.g.userData.tail.rotation.y = 0.5 * Math.sin(t * 9 + f.off);
  }
}
// burbujas (tamaño absoluto)
const bubbles = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + 0.02 * (i % 3), 10, 8), new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.6 })); scene.add(m); return m; });
function moveBubbles(t, cx) { bubbles.forEach((m, i) => { const u = ((t * (0.35 + 0.05 * (i % 4)) + i * 0.173) % 1); m.position.set(cx + ((i * 37) % 70 - 35) * 0.075 + 0.1 * Math.sin(t * 2 + i), 0.3 + u * 6.5, -0.6 - (i % 5) * 0.7); m.material.opacity = 0.6 * Math.min(1, u * 6) * (1 - prog(u, 0.85, 1)); }); }

// =====================================================================================
// LABORATORIO (x = 40)
// =====================================================================================
surface(scene, tex.tiles({ base: '#e6f1f6', line: '#c3d6e0', n: 6 }, 14, 4), 46, 12, LX, 6, -2.2);
surface(scene, tex.tiles({ base: '#a9b7c6', line: '#8896a7', n: 3 }, 14, 10), 46, 30, LX, 0.001, 0, true);
k.plane(scene, 0x4f86b8, 46, 0.95, LX, 0.475, -2.19); k.plane(scene, INK, 46, 0.06, LX, 0.96, -2.18);
windowPic(scene, 1.2, 1.4, LX - 3.4, 2.6, -2.17, { sky: '#7fd0e8', curtain: '#3b82c4' });
picture(scene, 1.5, 0.62, LX - 3.0, 2.3, -2.15, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f8fb'; g.fillRect(8, 8, W - 16, H - 16); g.fillStyle = '#e8694a'; g.beginPath(); g.ellipse(W * 0.5, H * 0.4, W * 0.17, H * 0.26, 0, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#e8694a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(W * (0.36 + i * 0.056), H * 0.6); g.quadraticCurveTo(W * (0.3 + i * 0.08), H * 0.85, W * (0.28 + i * 0.09), H * 0.9); g.stroke(); } }, 384);
block(scene, 0x8a6a4a, LX - 3.6, LX - 2.0, 3.45, 3.55, -1.7, -2.15, 0.014);
[[-3.4, 0xe0a030], [-3.05, 0x3f8f6b], [-2.7, 0xc8443a], [-2.35, 0x3b82c4]].forEach(([x, col]) => { block(scene, col, LX + x - 0.1, LX + x + 0.1, 3.55, 3.85, -1.85, -2.1, 0.012); });
// mesa con tubos
block(scene, 0xe2dcf2, LX - 2.5, LX - 0.5, 0, 0.74, 0.6, 0.05, 0.018); block(scene, 0x8a6a9a, LX - 2.56, LX - 0.44, 0.74, 0.8, 0.66, 0.0, 0.016);
block(scene, 0xc9b89a, LX - 1.75, LX - 0.5, 0.8, 0.86, 0.45, 0.22, 0.012);
function makeTube(liquid) {
  const g = new THREE.Group(); scene.add(g);
  cyl(g, 0.07, 0.07, 0.4, 0xeaf6fc, 0, 0.2, 0, 0.012); cyl(g, 0.073, 0.073, 0.27, liquid, 0, 0.145, 0, 0.012); cyl(g, 0.078, 0.078, 0.03, 0xd9a441, 0, 0.415, 0, 0.01);
  g.scale.setScalar(0.75);
  return g;
}
const tubeB = makeTube(0x2f8cff), tubeR = makeTube(0xd9283a), tubeR2 = makeTube(0xd9283a);
const RACK_B = V(LX - 0.8, 0.86, 0.34), RACK_R = V(LX - 1.5, 0.86, 0.34);
const signCu = k.sign('Cu', 0.7, 0.5, { bg: '#8ecbff' }), signFe = k.sign('Fe', 0.7, 0.5, { bg: '#ffb3b3' }); scene.add(signCu, signFe);
// pecera
block(scene, 0xcfd6e4, LX - 0.4, LX + 1.8, 0, 0.95, 0.4, -0.7, 0.02);
k.plane(scene, 0x5cc3e6, 2.2, 1.9, LX + 0.7, 1.9, -0.7);
block(scene, 0xf0dca0, LX - 0.35, LX + 1.75, 0.95, 1.12, 0.38, -0.66, 0.012);
for (const x of [-0.35, 1.75]) block(scene, 0xcfd6e4, LX + x - 0.05, LX + x + 0.05, 0.95, 2.9, 0.42, 0.34, 0.014);
block(scene, 0xcfd6e4, LX - 0.4, LX + 1.8, 2.85, 2.95, 0.45, -0.7, 0.016);
{ const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false })); gl.position.set(LX + 0.7, 1.9, 0.43); scene.add(gl);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1.4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false })); st.position.set(LX + 0.0, 1.9, 0.44); st.rotation.z = 0.25; scene.add(st); }
for (const [x, h] of [[-0.1, 0.9], [0.1, 0.7], [1.5, 0.8]]) { for (let i = 0; i < 3; i++) ell(scene, 0x3fa86a, 0.09, h / 5, 0.06, LX + x, 1.12 + (i + 0.5) * h / 3 * 0.85, -0.3, 0.012); }
rock(LX + 1.35, 1.2, -0.2, 0.25, 0.14, 0.2, 0x7488a0);
const labBubbles = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })); scene.add(m); return m; });
const bio = makeToon({ shirt: 0xf4f1e8, hair: 0x3a2418, detail: ['collar', 'buttons'], trim: 0x3b82c4 }); scene.add(bio.root);

// =====================================================================================
// ADENTRO DEL PULPO (x = 80)
// =====================================================================================
picture(scene, 24, 14, IX, 2.6, -1.6, (g, W, H) => {
  g.fillStyle = '#f7a99a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f39485';
  for (let j = -1; j < 8; j++) for (let i = -1; i < 9; i++) { g.beginPath(); g.arc(i * W / 7 + (j % 2 ? W / 14 : 0), j * H / 6, 40, 0, 7); g.fill(); }
}, 512);
const eggPts = (rx, ry, n = 40) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; return [Math.cos(a) * rx, Math.sin(a) * ry * (Math.sin(a) > 0 ? 1 : 0.85)]; });
const sac = new THREE.Group(); sac.position.set(IX, 2.3, 0); scene.add(sac);
k.poly(sac, eggPts(2.15, 2.25), 0xffcfae, 0.1).position.z = 0;
k.poly(sac, eggPts(1.9, 2.0), 0xffb8a0, 0.05).position.z = 0.02;
// branquias (a los costados, arriba)
function makeGill(sx) {
  const g = new THREE.Group(); g.position.set(IX + sx * 1.05, 3.65, 0.06); scene.add(g);
  g.rotation.z = -sx * 0.25;
  const b = k.poly(g, Array.from({ length: 24 }, (_, i) => { const a = i / 24 * PI * 2; return [Math.cos(a) * 0.55, Math.sin(a) * 0.38]; }), 0xffe3ec, 0.045); b.position.z = 0;
  for (let i = -3; i <= 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.5 - Math.abs(i) * 0.05), INK); m.position.set(i * 0.15, 0, 0.02); g.add(m); }
  return g;
}
const gills = [makeGill(-1), makeGill(1)];
// tubos de sangre (el azul es la sangre del pulpo)
const PTH = {
  bl: [[-1.05, 2.8], [-1.05, 3.35]], br: [[1.05, 2.8], [1.05, 3.35]],
  gl: [[-0.7, 3.4], [-0.5, 2.8], [-0.2, 2.15]], gr: [[0.7, 3.4], [0.5, 2.8], [0.2, 2.15]],
  sm: [[0, 1.2], [0, 0.75]], sl: [[-0.3, 1.1], [-0.9, 0.7], [-1.5, 0.55]], sr: [[0.3, 1.1], [0.9, 0.7], [1.5, 0.55]],
};
for (const p of Object.values(PTH)) { line(scene, p.map(([x, y]) => [IX + x, y]), 0.2, INK, 0.03); line(scene, p.map(([x, y]) => [IX + x, y]), 0.12, 0x2f8cff, 0.04); }
for (const sx of [-1, 1]) { const a = k.poly(scene, [[0, 0.55], [sx * 0.9, 0.35], [sx * 1.0, 0.0], [0, 0.1]].map(([x, y]) => [IX + x * 1.5, y + 0.05]), 0xe8694a, 0.05); a.position.z = 0.01; }
const drops = Array.from({ length: 24 }, () => { const m = disc(scene, 0.07, 0x9fd4ff, 0, 0, 0.08); m.visible = false; return m; });
const hSys = makeHeart(scene, 1.5, 0xe8344e, IX, 1.7, 0.1), hL = makeHeart(scene, 1.0, 0xff6f88, IX - 1.05, 2.45, 0.1), hR = makeHeart(scene, 1.0, 0xff6f88, IX + 1.05, 2.45, 0.1);
addFace(hSys); addFace(hL); addFace(hR);
const zz = [0, 1, 2].map(() => k.glyph('Z', '#e8f4ff', 0.4));

// =====================================================================================
// AGUAS FRÍAS (x = 120)
// =====================================================================================
picture(scene, 46, 22, CX, 7, -10, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fdcf2'); gr.addColorStop(0.6, '#4f9fd0'); gr.addColorStop(1, '#2a6fae'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 6; i++) { const x = i * W / 5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 80, 0); g.lineTo(x - 120, H); g.lineTo(x - 200, H); g.fill(); } }, 512);
surface(scene, tex.grass({ base: '#dff2fa', blade: '#c4e4f2', light: '#f6fcff' }, 14, 10), 46, 30, CX, 0.001, 0, true);
function ice(x, z, w, h, col = 0xcfeefc) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); block(g, col, -w / 2, w / 2, 0, h, 0.5, -0.5, 0.025); cone(g, w * 0.3, h * 0.5, 0xe8f8ff, w * 0.1, h + h * 0.22, 0, 0.02); return g; }
ice(CX - 2.8, -1.8, 1.4, 1.6); ice(CX + 2.9, -1.6, 1.2, 2.2, 0xb8e4f8); ice(CX - 4.0, -3.4, 1.8, 2.6, 0xb8e4f8); ice(CX + 4.3, -3.2, 1.6, 1.8); ice(CX - 1.2, -4.6, 1.5, 2.0); ice(CX + 1.4, -5.0, 2.0, 3.0, 0xb8e4f8);
for (const [x, h] of [[-3.2, 1.2], [-2.0, 0.9], [2.2, 1.1], [3.5, 1.5], [0.4, 0.8], [-0.6, 1.0]]) { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.16, h, 5), flat(0xd8f2ff)), 0.016); m.rotation.z = PI; m.position.set(CX + x, 6.6 - h / 2, -2.5 - (x % 2)); scene.add(m); }
const snow = Array.from({ length: 22 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })); scene.add(m); return m; });
function moveSnow(t, cx) { snow.forEach((m, i) => { const u = ((t * (0.08 + 0.02 * (i % 4)) + i * 0.137) % 1); m.position.set(cx + ((i * 53) % 90 - 45) * 0.075 + 0.2 * Math.sin(t + i), 6.2 - u * 6, -0.4 - (i % 6) * 0.6); }); }
const o2 = [0, 1, 2].map(() => k.sign('O2', 0.5, 0.3, { bg: '#e8f4ff' }));
o2.forEach(m => { m.visible = false; scene.add(m); });

// ---------- personajes ----------
const oc = makeOcto(), ocLab = makeOcto();
const sparksR = makeSparks(9), sparksL = makeSparks(7);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0x7cc4f0)), 0.012); m.visible = false; scene.add(m); return m; });
const drip = [0, 1, 2, 3].map(() => disc(scene, 0.06, 0x2f8cff, 0, 0, 0)); drip.forEach(m => { m.visible = false; });
const qMark = k.glyph('?', '#ffd23a', 0.55), qMark2 = k.glyph('?', '#ffd23a', 0.45), bang = k.glyph('!', '#ffd23a', 0.6);

// ---------- estado del pulpo del arrecife (y del frío) ----------
function ocState(t) {
  const S = { x: 0, y: 0, swim: 0, crawl: 0, move: 1, cw: 0, sys: 1, lid: 0, mouth: 'smile', look: V(0, 0, 0), ov: null, yaw: 0, sq: 1 };
  const bl = blinkAt(t, 0.3) * 0.95;
  if (t < c[1]) {
    S.swim = smooth(t, 2.15, 2.55) * (1 - smooth(t, 2.9, 3.14)); S.y = 0.4 * smooth(t, 2.15, 2.7) * (1 - smooth(t, 2.9, 3.14));
    S.sys = 1 - smooth(t, frena1 + 0.05, frena1 + 0.35); S.mouth = t < frena1 ? 'smile' : 'oh'; S.lid = bl * (t < 1.6 ? 1 : 0);
    S.look = V(0.3 * Math.sin(t * 1.2), 0.1, 0); S.sq = 1 - 0.06 * Math.sin(t * 8) * (t > 2.1 ? 0 : 1);
  } else if (t < c[5]) {
    const up = smooth(t, 13.5, 14.2), down = smooth(t, 14.95, 15.6);
    S.swim = smooth(t, 13.5, 13.8) * (1 - smooth(t, 14.9, 15.45)); S.y = 1.4 * up * (1 - down); S.x = lerp(0, -0.9, smooth(t, 13.55, 15.4));
    S.sys = smooth(t, 15.3, 15.9); S.lid = Math.max(0.5 * smooth(t, 14.3, 14.7) * (1 - smooth(t, 15.7, 16.2)), blinkAt(t, 0.5) * 0.9);
    S.mouth = t < 14.25 ? 'oh' : t < 15.9 ? 'worry' : 'smile'; S.look = V(0.6, -0.2, 0);
    if (t >= 15.5) { const cr = smooth(t, 15.45, 15.8); S.crawl = cr; S.cw = t * 6.5; S.move = 1; S.x = lerp(-0.9, 0.9, clamp01((t - 15.54) / 2.6)); S.look = V(0.9, 0, 0); S.sq = 1 - 0.03 * Math.sin(t * 6.5 * 1.3); }
    S.yaw = t >= 15.5 ? -0.25 * cr0(t) : 0;
  } else if (t < c[8]) {                    // aguas frías
    S.mouth = 'smile'; S.look = V(0.4 * Math.sin(t * 0.9), 0.1, 0); S.lid = blinkAt(t, 0.2) * 0.95; S.y = 0.05 * Math.sin(t * 1.4);
  } else if (t < c[9]) {                    // neuronas en los brazos
    const k1 = smooth(t, brazosT + 0.2, brazosT + 0.9), end = smooth(t, 32.1, 32.55);
    S.ov = Array(NARM).fill(null);
    S.ov[1] = { k: k1 * (1 - end), x: -1.3, y: 1.05, z: 0.7, arch: 0.35 };
    S.ov[6] = { k: smooth(t, brazosT + 0.5, brazosT + 1.1) * (1 - end), x: 1.75 + 0.15 * Math.sin(t * 7), y: 2.05 + 0.2 * Math.sin(t * 6), z: 0.5, arch: 0.15 };
    S.ov[4] = { k: win(t, mueveT - 0.3, indepT + 0.3, 0.25) * (0.6 + 0.4 * Math.sin(t * 5)), x: 0.8, y: 0.14, z: 1.05, arch: 0.25 };
    S.look = t < mueveT ? V(1, 0.1, 0) : V(-0.8, 0.2, 0); S.lid = blinkAt(t, 0.7) * 0.95; S.mouth = 'smile';
  } else {                                  // final
    const sw = smooth(t, apenasT - 0.05, apenasT + 0.4) * (1 - smooth(t, 38.45, 38.95)); S.swim = sw; S.y = 0.9 * smooth(t, apenasT - 0.05, apenasT + 0.6) * (1 - smooth(t, 38.5, 39.0));
    S.sys = t < unoT ? 1 : 1 - smooth(t, unoT, unoT + 0.3); S.lid = blinkAt(t, 0.3) * 0.95 * (t < 36.5 ? 1 : 0); S.mouth = t < unoT ? 'smile' : 'oh';
    S.look = V(0.2 * Math.sin(t), 0.1, 0);
    S.ov = Array(NARM).fill(null); const kk = win(t, 35.2, 36.7, 0.3);
    S.ov[1] = { k: kk, x: -1.4, y: 1.5 + 0.2 * Math.sin(t * 5), z: 0.5, arch: 0.2 }; S.ov[6] = { k: kk, x: 1.4, y: 1.0 + 0.2 * Math.sin(t * 5 + 2), z: 0.6, arch: 0.3 };
  }
  return S;
}
const cr0 = t => smooth(t, 15.5, 15.9) * (1 - smooth(t, 17.7, 18.1));

function poseOctoMain(t) {
  const inCold = t >= c[7] && t < c[8], inReef = !inCold;
  const S = ocState(t), X0 = inCold ? CX : RX;
  oc.root.visible = (t < c[1]) || (t >= 13.4 && t < c[5]) || inCold || t >= c[8];
  if (!oc.root.visible) { runSparks(sparksR, oc, t, 0); return; }
  oc.pose({ x: X0 + S.x, y: S.y, yaw: S.yaw, sq: S.sq, t, swim: S.swim, crawl: S.crawl, move: S.move, cw: S.cw, sys: S.sys, look: S.look, lid: S.lid, mouth: S.mouth, ov: S.ov });
  const chips = t >= c[8] && t < 32.6 ? smooth(t, brazosT, brazosT + 0.4) * (1 - smooth(t, 32.2, 32.6)) : 0;
  runSparks(sparksR, oc, t, chips);
  // la caracola en la punta del brazo 1
  const sh = S.ov && S.ov[1] ? S.ov[1].k : 0; shell.visible = sh > 0.5 || (t >= c[8] && t < c[9] && sh > 0.05);
  if (shell.visible) { tipOf(oc, 1, shell.position); shell.position.y += 0.05; shell.position.z += 0.08; shell.rotation.z = 0.5 * Math.sin(t * 3); shell.scale.setScalar(Math.min(1, sh * 1.2)); }
  // sudor (agotado) y zzz del corazón que se frena
  sweat.forEach((m, i) => { const on = t >= 14.4 && t < 15.7, u = ((t * 1.3 + i / 3) % 1); m.visible = on; if (on) { oc.root.localToWorld(T.a.set((i - 1) * 0.55, 2.35 - u * 0.4, 0.6)); m.position.copy(T.a); m.position.y -= 0.0; m.scale.set(1, 1.4, 1); } });
  // chispa de frenazo
  const frozen = (t < c[1] && t > frena1) || (t > 13.4 && t < 15.5) || (t >= apenasT + 0.3 && t >= unoT && t < END + 1);
  oc.root.localToWorld(T.p.set(0, 1.55, 0.9));
  zz.forEach((m, i) => { const u = ((t * 0.9 + i / 3) % 1), on = frozen && t >= c[8] ? 0 : 0; });
}

// =====================================================================================
// POSES: laboratorio, interior
// =====================================================================================
const holdK = t => smooth(t, 19.3, 20.0);
function poseLab(t) {
  const on = (t >= c[1] && t < c[2]) || (t >= c[5] && t < c[7]);
  bio.root.visible = on; ocLab.root.visible = on; tubeB.visible = on; tubeR.visible = on; tubeR2.visible = false; signCu.visible = false; signFe.visible = false;
  qMark.visible = false; qMark2.visible = false; bang.visible = false; runSparks(sparksL, ocLab, t, 0);
  labBubbles.forEach(m => { m.visible = on; if (on) { const u = ((t * 0.5 + m.id * 0.31) % 1); m.position.set(LX + 0.2 + 0.9 * ((m.id * 7) % 5) / 4 + 0.05 * Math.sin(t * 3 + m.id), 1.2 + u * 1.55, -0.2); } });
  if (!on) return;
  const bx = LX - 0.95, first = t < c[2];
  // pulpo de la pecera
  const sparks = first ? win(t, cerebroT - 0.3, c[2] - 0.15, 0.3) : 0;
  ocLab.pose({ x: LX + 0.7, y: 1.17, z: -0.25, s: 0.5, t: t + 1.3, look: V(-0.9, 0.1, 0), lid: blinkAt(t, 1.1) * 0.9, mouth: 'smile', sys: 1,
    ov: first ? [null, null, { k: win(t, 5.4, 6.8, 0.3), x: -0.9, y: 1.4, z: 0.6, arch: 0.3 }, null, null, { k: win(t, 5.6, 7.0, 0.3), x: 1.5, y: 1.2, z: 0.4, arch: 0.3 }, null, null] : null });
  runSparks(sparksL, ocLab, t, sparks);
  let hy = 0, hand = V(bx + 0.5, 1.0, 0.3), wR = 1, mood = 'neutral', face = 0.35, look = V(LX, 1.4, 9), tilt = 0, hop0 = 0;
  if (first) {
    const rise = smooth(t, c[1] + 0.05, c[1] + 0.4); hand = V(bx + 0.4, lerp(1.1, 1.55, rise), 0.28); mood = 'surprised'; look = t < cerebroT - 0.4 ? V(bx + 0.5, 1.9, 2.6) : V(LX + 1.4, 1.5, 2.6);
    face = t < cerebroT ? 0.35 : 0.1; hop0 = hop(t, c[1] + 0.1, 0.12, 0.35) + hop(t, cerebroT - 0.1, 0.1, 0.3);
    if (t > cabezaT - 0.1) { hand = V(bx + 0.36, 1.62, 0.25); mood = 'worried'; tilt = 0.18; }
  } else {
    const grab = holdK(t), lift = smooth(t, 20.0, 20.7);
    hand = V(lerp(RACK_B.x, bx + 0.4, lift), lerp(RACK_B.y + 0.2, 1.55, lift), lerp(RACK_B.z, 0.28, lift)); mood = t < esaT ? 'neutral' : 'happy';
    if (t >= IMPACT - 0.4) mood = 'surprised';
    hy = hop(t, IMPACT - 0.05, 0.14, 0.35); wR = 1; face = lerp(0.5, 0.3, lift); look = t < 20.7 ? V(RACK_B.x, 1.0, 2.6) : V(LX - 1, 1.6, 2.8);
    if (t >= cobreT - 0.2 && t < hierroT - 0.3) look = V(LX - 1.2, 1.7, 2.8);
    
  }
  tubeR.position.copy(RACK_R); tubeR2.position.set(LX - 1.15, 0.86, 0.34); tubeR2.visible = !first;
  bio.pose(alive({ x: bx, z: -0.5, face, y: hop0 + hy, squash: breathe(t), look, blink: blinkAt(t, 0.4), tilt, handR: hand, wR, handL: V(bx - 0.35, 1.0, 0.05), wL: 0.5, mood }, t, 0.6));
  bio.hand(1, T.h);
  const held = first ? t < cabezaT - 0.1 : t >= 19.6;
  if (held) tubeB.position.copy(T.h).add(V(0, 0.07, 0.05)); else tubeB.position.copy(RACK_B);
  tubeB.rotation.z = held ? -0.1 : 0;
  if (!first) {
    const sK = popIn(t, cobreT - 0.15, hierroT - 0.2), fK = popIn(t, hierroT - 0.1, c[7] - 0.15);
    signCu.visible = sK > 0.01; signCu.position.set(tubeB.position.x, tubeB.position.y + 0.72, 0.25); signCu.scale.setScalar(Math.max(sK, 0.001));
    signFe.visible = fK > 0.01; signFe.position.set(RACK_R.x - 0.25, RACK_R.y + 0.85, 0.3); signFe.scale.setScalar(Math.max(fK, 0.001));
  }
  if (first) { bio.head.getWorldPosition(T.p); k.glyphAt(qMark, T.p, -0.5, 0.6, popIn(t, c[1] + 0.9, cerebroT + 0.2), 0.15 * Math.sin(t * 6)); k.glyphAt(qMark2, T.p, 0.55, 0.7, popIn(t, cerebroT + 0.1, c[2] - 0.1), 0.15 * Math.sin(t * 6 + 1)); }
}

const PATHS = ['bl', 'br', 'gl', 'gr', 'sm', 'sl', 'sr'];
function poseInside(t) {
  const on = t >= c[2] && t < c[3] + 1.4, stopT = frena2 - 0.1;
  [hSys, hL, hR].forEach(h => { h.g.visible = on; }); drops.forEach(m => { m.visible = false; }); zz.forEach(m => { m.visible = false; });
  if (!on) return;
  const act = t < stopT ? 1 : 1 - smooth(t, stopT, stopT + 0.3), dead = t >= stopT + 0.3;
  hSys.g.scale.setScalar(1 + 0.2 * beat(t, 0) * act); hL.g.scale.setScalar(1 + 0.2 * beat(t, 0.5)); hR.g.scale.setScalar(1 + 0.2 * beat(t, 0.5));
  tintHeart(hSys, 0.25 + 0.75 * act);
  setFace(hSys, dead ? 'sleep' : t >= frena2 - 0.2 ? 'worry' : t >= terceroT - 0.2 ? 'happy' : 'happy', 0); setFace(hL, t >= branqT - 0.6 ? 'grit' : 'happy', 0); setFace(hR, t >= branqT - 0.3 ? 'grit' : 'happy', 0);
  hSys.g.position.y = 1.7 + 0.04 * Math.sin(t * 3) * act; hL.g.position.y = 2.45 + 0.03 * Math.sin(t * 3 + 1); hR.g.position.y = 2.45 + 0.03 * Math.sin(t * 3 + 2);
  gills.forEach((g, i) => { g.rotation.z = (i ? 1 : -1) * -0.25 + 0.05 * Math.sin(t * 3 + i * 2); });
  // gotas de sangre azul
  let n = 0;
  const flow = (name, speedK, cnt, active) => { PATHS.includes(name); const p = PTH[name]; for (let i = 0; i < cnt; i++) { const u = ((t * speedK + i / cnt) % 1), q = along(p, u); const m = drops[n++]; m.visible = active; m.position.set(IX + q[0], q[1], 0.08); } };
  flow('bl', 0.7, 3, t >= c[2] + 0.1); flow('br', 0.7, 3, t >= c[2] + 0.1); flow('gl', 0.55, 3, t >= branqT - 0.3); flow('gr', 0.55, 3, t >= branqT - 0.3);
  const sysOn = t >= terceroT - 0.4 && !dead && act > 0.3; flow('sm', 0.8, 2, sysOn); flow('sl', 0.6, 3, sysOn); flow('sr', 0.6, 3, sysOn);
  // zzz
  zz.forEach((m, i) => { const u = ((t * 0.7 + i / 3) % 1); k.glyphAt(m, T.a.set(IX + 0.6, 2.25, 0.2), 0.3 * i + 0.25 * u, 0.25 + 0.55 * u, dead ? Math.sin(PI * u) * (0.6 + 0.2 * i) : 0, 0.2 * i); });
}

// ---------- cámara ----------
const GEN = [0, 1.6, 6.8], GL = [0, 1.35, 0];
k.shots([
  // ARRECIFE 1
  { t: 0, pos: GEN, look: GL },
  { t: 0.9, pos: [0, 1.1, 3.6], look: [0, 1.05, 0] },
  { t: 1.75, pos: [0.3, 0.9, 7.4], look: [0, 1.4, 0] },
  { t: 2.7, pos: [0, 1.7, 8.0], look: [0, 1.5, 0] },
  // LAB 1
  { t: c[1], pos: [LX + 0.3, 1.75, 9.0], look: [LX + 0.3, 1.7, 0], cut: true },
  { t: 4.15, pos: [LX - 0.75, 1.65, 3.6], look: [LX - 0.75, 1.6, 0.3] },
  { t: 5.05, pos: [LX + 1.2, 0.55, 5.2], look: [LX + 0.7, 1.8, 0] },
  { t: 6.0, pos: [LX + 0.7, 1.8, 3.6], look: [LX + 0.7, 1.75, 0] },
  { t: 6.7, pos: [LX - 0.7, 1.7, 5.5], look: [LX - 0.7, 1.6, 0] },
  // ADENTRO 1
  { t: c[2], pos: [IX, 3.0, 10.5], look: [IX, 3.0, 0], cut: true },
  { t: 8.05, pos: [IX - 1.05, 2.7, 5.6], look: [IX - 1.05, 2.7, 0] },
  { t: 9.0, pos: [IX + 1.05, 2.7, 5.6], look: [IX + 1.05, 2.7, 0] },
  { t: 10.05, pos: [IX, 1.6, 5.6], look: [IX, 1.6, 0] },
  { t: 11.0, pos: [IX, 1.5, 8.0], look: [IX, 1.5, 0], glide: true },
  { t: c[3], pos: [IX, 1.55, 4.2], look: [IX, 1.55, 0] },
  { t: 12.85, pos: [IX, 1.8, 5.0], look: [IX, 1.8, 0] },
  // ARRECIFE 2
  { t: 13.45, pos: [-0.2, 2.2, 8.6], look: [-0.3, 2.3, 0], cut: true },
  { t: 14.35, pos: [-0.65, 3.2, 5.8], look: [-0.65, 2.9, 0] },
  { t: 15.0, pos: [-0.9, 2.0, 6.4], look: [-0.9, 1.6, 0] },
  { t: c[4], pos: [-0.7, 1.3, 7.4], look: [-0.7, 1.2, 0] },
  { t: 16.5, pos: [-0.25, 0.5, 5.4], look: [-0.25, 1.0, 0], glide: true },
  { t: 17.4, pos: [0.4, 0.9, 5.0], look: [0.4, 1.2, 0] },
  // LAB 2
  { t: c[5], pos: [LX - 0.4, 1.7, 7.2], look: [LX - 0.4, 1.5, 0], cut: true },
  { t: 19.3, pos: [LX - 1.1, 1.2, 3.4], look: [LX - 1.1, 1.1, 0.3] },
  { t: 20.1, pos: [LX - 0.7, 1.6, 5.0], look: [LX - 0.7, 1.5, 0] },
  { t: 21.4, pos: [LX - 0.8, 1.65, 3.4], look: [LX - 0.8, 1.6, 0.3] },
  { t: 22.4, pos: [LX - 0.6, 1.95, 4.2], look: [LX - 0.6, 1.9, 0.3] },
  { t: 23.45, pos: [LX - 1.5, 1.4, 4.0], look: [LX - 1.5, 1.35, 0.3] },
  { t: 24.2, pos: [LX - 1.0, 1.5, 5.3], look: [LX - 1.0, 1.45, 0] },
  // FRÍO
  { t: c[7], pos: [CX, 1.6, 6.8], look: [CX, 1.35, 0], cut: true },
  { t: 26.0, pos: [CX, 1.9, 4.6], look: [CX, 1.95, 0] },
  { t: 26.8, pos: [CX + 0.2, 1.1, 6.8], look: [CX, 1.4, 0] },
  // ARRECIFE 3
  { t: c[8], pos: GEN, look: GL, cut: true },
  { t: 28.5, pos: [-0.35, 1.4, 6.0], look: [-0.35, 1.35, 0] },
  { t: 29.45, pos: [0.5, 1.8, 6.6], look: [0.5, 1.7, 0] },
  { t: 30.35, pos: [0, 1.6, 7.6], look: [0, 1.4, 0] },
  { t: 31.4, pos: [0, 2.0, 3.8], look: [0, 1.95, 0] },
  // FINAL
  { t: c[9], pos: GEN, look: GL },
  { t: 33.55, pos: [0, 1.0, 5.6], look: [0, 1.35, 0] },
  { t: 34.45, pos: [0.4, 0.7, 5.6], look: [0, 1.3, 0] },
  { t: 35.3, pos: [0, 1.6, 7.6], look: [0, 1.4, 0] },
  { t: 36.3, pos: [0, 2.0, 4.4], look: [0, 1.9, 0] },
  { t: 37.0, pos: [0, 1.9, 8.8], look: [0, 1.9, 0] },
  { t: 38.1, pos: [0, 1.5, 7.4], look: [0, 1.4, 0] },
]);

// ---------- carteles ----------
tag({ text: '3 corazones', big: true, off: BIG, from: -0.4, to: 0.85 });
tag({ text: '¡Uno se frena!', big: true, off: BIG, from: 1.95, to: c[1] - 0.05 });
tag({ text: '¿Sangre roja?', big: true, off: BIG, from: c[1] + 0.1, to: cerebroT - 0.1 });
tag({ text: '¿Cerebro en la cabeza?', big: true, off: BIG, from: cerebroT - 0.05, to: c[2] - 0.05 });
tag({ text: 'Adentro del pulpo', big: true, off: BIG, from: c[2] + 0.05, to: 8.0 });
tag({ text: 'Branquial', at: () => T.a.set(IX - 1.35, 2.5, 0.6), off: [-150, -70], from: 8.1, to: 9.0 });
tag({ text: 'Branquial', at: () => T.a.set(IX + 1.35, 2.5, 0.6), off: [150, -70], from: 9.05, to: terceroT - 0.15 });
tag({ text: 'Del cuerpo', at: () => T.a.set(IX - 0.6, 1.9, 0.6), off: [-140, -80], from: terceroT - 0.1, to: c[3] - 0.05 });
tag({ text: 'Se frena al nadar', big: true, off: BIG, from: c[3] + 0.05, to: 13.4 });
tag({ text: 'Se agota', big: true, off: BIG, from: 14.0, to: c[4] - 0.05 });
tag({ text: 'Prefiere arrastrarse', big: true, off: BIG, from: c[4] + 0.05, to: c[5] - 0.05 });
tag({ text: 'Esa sangre…', big: true, off: BIG, from: esaT - 0.9, to: IMPACT - 0.05 });
tag({ text: 'SANGRE AZUL', big: true, off: BIG, from: IMPACT + 0.0, to: cobreT - 0.1 });
tag({ text: 'Lleva cobre', big: true, off: BIG, from: cobreT - 0.1, to: hierroT - 0.15 });
tag({ text: 'La nuestra: hierro', big: true, off: BIG, from: hierroT - 0.15, to: c[7] - 0.05 });
tag({ text: 'Aguas frías', big: true, off: BIG, from: c[7] + 0.05, to: 26.45 });
tag({ text: 'Poco oxígeno', big: true, off: BIG, from: 26.5, to: c[8] - 0.05 });
tag({ text: 'En los brazos', big: true, off: BIG, from: c[8] + 0.05, to: tercT - 0.05 });
tag({ text: '2/3 de sus neuronas', big: true, off: BIG, from: tercT - 0.05, to: mueveT - 0.15 });
tag({ text: 'Brazos independientes', big: true, off: BIG, from: mueveT - 0.1, to: c[9] - 0.05 });
tag({ text: '3 corazones', big: true, off: BIG, from: c[9] + 0.05, to: azul2T - 0.2 });
tag({ text: 'Sangre azul', big: true, off: BIG, from: azul2T - 0.2, to: brazos2T - 0.1 });
tag({ text: 'Brazos casi solos', big: true, off: BIG, from: brazos2T - 0.1, to: apenasT - 0.05 });
tag({ text: '¡Se frena!', big: true, off: BIG, from: unoT - 0.05, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
for (const tt of [0.25, 0.95, 1.65]) sfx(tt, 'tap', 0.4);
sfx(frena1, 'thud', 0.6); sfx(nada1 - 0.15, 'splash', 0.5);
sfx(c[1] + 0.2, 'pop', 0.5); sfx(cerebroT, 'pop', 0.5);
sfx(c[2] + 0.1, 'whoosh', 0.4); sfx(terceroT, 'pop', 0.5); sfx(frena2, 'thud', 0.7);
sfx(nada2 - 0.2, 'splash', 0.6); sfx(agotaT, 'tap', 0.4); sfx(arrasT, 'puff', 0.4);
sfx(IMPACT, 'riser_to', 1); sfx(IMPACT, 'boom', 0.6);
sfx(cobreT, 'clang', 0.5); sfx(hierroT, 'clang', 0.4);
sfx(c[7] + 0.2, 'hiss', 0.4); sfx(brazosT + 0.2, 'pop', 0.5); sfx(tercT, 'tap', 0.5); sfx(indepT - 0.3, 'pop', 0.4);
sfx(apenasT, 'splash', 0.5); sfx(unoT + 0.15, 'thud', 0.6);

k.follow(t => t < c[1] ? V(0, 1.4, 0) : t < c[2] ? V(LX, 1.4, 0) : t < c[3] + 1.0 ? V(IX, 1.7, 0) : t < c[5] ? V(0, 1.4, 0) : t < c[7] ? V(LX, 1.4, 0) : t < c[8] ? V(CX, 1.4, 0) : V(0, 1.4, 0));
k.run(t => {
  seaweeds.forEach((w, wi) => w.segs.forEach((m, i) => { m.position.x = w.x + 0.05 * (i + 1) * Math.sin(t * 1.3 + wi + i * 0.4); }));
  rays.forEach((m, i) => { m.position.x = RX + m.userData.x0 + 0.5 * Math.sin(t * 0.25 + i * 1.7); });
  swimFish(t, RX); moveBubbles(t, t >= c[7] && t < c[8] ? CX : RX); moveSnow(t, CX);
  poseOctoMain(t); poseLab(t); poseInside(t);
  const cold = t >= c[7] && t < c[8];
  o2.forEach((m, i) => { const kk = cold ? popIn(t, oxiT - 0.4 + 0.25 * i, c[8] - 0.1) : 0; m.visible = kk > 0.01; if (m.visible) { m.position.set(CX + [-1.0, 1.0, 1.0][i], [1.4, 1.0, 2.0][i] + 0.1 * Math.sin(t * 2 + i), 0.3); m.scale.setScalar(Math.max(kk, 0.001) * 0.9); } });
  const dk = t >= c[9] ? win(t, azul2T - 0.1, brazos2T - 0.1, 0.2) : 0;
  drip.forEach((m, i) => { const u = ((t * 0.9 + i / 4) % 1); m.visible = dk > 0.01; if (m.visible) { m.position.set([-0.7, 0.75, -0.25, 0.4][i] * 1.2, 0.5 + 1.4 * u + [0.2, 0.1, 0.5, 0.0][i], 0.8); m.scale.setScalar(dk * (0.8 + 0.5 * Math.sin(PI * u))); } });
});
