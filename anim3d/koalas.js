// Episodio (En 60 Segundos): las huellas digitales del koala son casi iguales a las humanas.
// Cuatro decorados lado a lado en x: ESCENA DEL CRIMEN (0), LABORATORIO (40), EUCALIPTO (80), ARBOL DE LA EVOLUCION (120).
// Detective, científico y koala son de caricatura hechos por código; todo lo chico usa tamaños ABSOLUTOS.
//
// LISTA DE TOMAS (tiempos de out/koalas/timing.json)
// CRIMEN  0.00  general: detective ENORME con lupa sobre una tarjeta con huella, al lado el koala "yo no fui" (cuadro 0, cartel grande)
//         1.00  primer plano: lupa girando sobre la huella, cara del detective
//         1.85  contrapicado del koala: ojos que se escapan, gota de sudor ("es de un koala")
// LAB     2.85  CORTE al laboratorio: general, el científico se inclina sobre el microscopio, el tablero con dos huellas
//         3.95  primer plano de la cara pegada al ocular; 4.75 detalle del tablero: dos huellas iguales y el signo "="
//         5.65  las dos manos (koala / humana) sobre pedestales, lupas con las huellas girando (remolinos)
//         6.75  primer plano de la mano del koala; 7.60 primer plano de la mano humana
//         8.90  vuelve el científico con dos tarjetas, las compara; 10.30 primer plano de su cara; 11.50 detalle de las tarjetas
// ÁRBOL  13.10  CORTE: árbol de la evolución, humano y koala lejos (general); 14.20 koala; 15.10 humano
//        15.87  general (re-gancho); 17.00 koala + wombat; 18.05 canguro; 18.95 wombat con la palma sin huella; 19.90 general con las X
//        20.78  silencio; 21.27 plano medio humano + koala: aparecen las dos huellas; 22.40 huella humana; 23.10 huella del koala; 23.90 general
// EUCA   24.56  CORTE: el koala en la rama, la mano en la ramita; 25.60 la mano apretando con la huella en una lupa; 26.55 contrapicado
//        27.94  el koala camina por la rama; 28.90 estira el brazo (viaje); 29.80 arranca las hojas; 30.70 cara masticando
// CRIMEN 31.46  CORTE: general de la escena; 32.50 lupa sobre la huella; 33.60 cara de duda; 34.60 general
//        35.79  el detective se encoge de hombros; 36.90 el koala sonríe; 38.69 general igual al cuadro 0; 40.00 la huella; 41.10 el koala; 42.00 general
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, painting } from '/lib/decor.js';

const k = await setup('koalas', { sky: [[0, '#8fc9ea'], [1, '#e8f4e8']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const CX = 0, LX = 40, EX = 80, TX = 120;
const T = { a: V(0, 0, 0), b: V(0, 0, 0), c: V(0, 0, 0), h: V(0, 0, 0), p: V(0, 0, 0), q: V(0, 0, 0) };
const easeIO = u => u * u * (3 - 2 * u);
const smooth = (t, a, b) => easeIO(clamp01((t - a) / (b - a)));

// ---------- tiempos ----------
const koalaT = at('koala', 0);
const microT = at('microscopio', c[1]), difT = at('diferencia', c[1]);
const remT = at('remolinos', c[2]), casiT = at('casi', c[2]), manoT = at('mano', c[2]);
const invT = at('investigador', c[3]), adelT = at('adelaida', c[3]), compT = at('comparo', c[3]), distT = at('distinguirlas', c[3]);
const parT = at('parientes', c[4]), humT = at('humanos', c[4]);
const rarT = at('raro', c[5]), primT = at('primos', c[5]), cangT = at('canguros', c[5]), wombT = at('wombats', c[5]), huelT = at('huellas', c[5]);
const IMPACT = at('asi', c[6]), dosT = at('dos', c[6]), sepT = at('separado', c[6]);
const creeT = at('cree', c[7]), agaT = at('agarrar', c[7]), ramT = at('ramas', c[7]), eucT = at('eucalipto', c[7]);
const trepT = at('trepa', c[8]), estT = at('estira', c[8]), arrT = at('arranca', c[8]), hojT = at('hojas', c[8]);
const dicT = at('dicen', c[9]), polT = at('policia', c[9]), criT = at('crimen', c[9]);
const nadT = at('nadie', c[10]), casoT = at('caso', c[10]), rumT = at('rumor', c[10]);
const asiT = at('asi', c[11]), huelfT = at('huella', c[11]), peroT = at('pero', c[11]), koalafT = at('koala', c[11]);

// ---------- piezas ----------
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function ell(parent, color, sx, sy, sz, x, y, z, w = 0.02) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), flat(color)); m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  if (w > 0) outlined(m, w / Math.cbrt(sx * sy * sz)); parent.add(m); return m;
}
const cyl = (parent, r1, r2, h, color, x, y, z, w = 0.014) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 16), flat(color)), w); m.position.set(x, y, z); parent.add(m); return m; };
function line(parent, pts, w, color, z = 0) {
  const g = new THREE.Group(); g.position.z = z; parent.add(g);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(dx, dy) + w, w), color.isMaterial ? color : basic(color));
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); m.rotation.z = Math.atan2(dy, dx); g.add(m);
  }
  return g;
}

/** Huella dibujada en un canvas: crestas concéntricas con cortes (koala y humana casi idénticas: solo cambia la semilla). */
function paintPrint(seed, lens = false) {
  return (g, W, H) => {
    const cx = W / 2, cy = H / 2, R = W * 0.47;
    g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = lens ? '#fffbe9' : '#f7f1de'; g.fill();
    g.save(); g.beginPath(); g.arc(cx, cy, R * 0.93, 0, 7); g.clip();
    g.strokeStyle = '#2b2442'; g.lineWidth = W * 0.024; g.lineCap = 'round';
    for (let i = 1; i <= 10; i++) {
      g.beginPath(); const a0 = 0.3 * i + seed;
      g.ellipse(cx + Math.sin(i * 0.8 + seed) * W * 0.016, cy - i * H * 0.006, i * W * 0.043, i * H * 0.05, 0.2 * Math.sin(i * 0.45 + seed), a0, a0 + PI * 2 - 0.55);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = '#1e1428'; g.lineWidth = W * 0.05; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
  };
}
/** Lente flotante con una huella adentro (para mostrar el detalle). */
function makeLens(r, seed) {
  const g = new THREE.Group(); scene.add(g);
  const pic = picture(g, 2 * r, 2 * r, 0, 0, 0, paintPrint(seed, true), 256); g.userData.pic = pic;
  return g;
}
/** Tarjeta con una huella. */
function makeCard(border, seed) {
  const g = new THREE.Group(); scene.add(g);
  picture(g, 0.5, 0.6, 0, 0, 0, (gg, W, H) => {
    gg.fillStyle = '#1e1428'; gg.fillRect(0, 0, W, H); gg.fillStyle = border; gg.fillRect(8, 8, W - 16, H - 16); gg.fillStyle = '#fbf7ea'; gg.fillRect(22, 22, W - 44, H - 44);
    gg.save(); gg.translate(W * 0.1, H * 0.1); gg.scale(0.8, 0.8); paintPrint(seed)(gg, W, W); gg.restore();
  }, 256);
  return g;
}
/** Lupa: el origen es la mano; la lente queda arriba a la izquierda. */
function makeLupa() {
  const g = new THREE.Group(); scene.add(g);
  const h = cyl(g, 0.03, 0.036, 0.3, 0x7a4b2a, -0.12, -0.06, 0, 0.012); h.rotation.z = 1.15;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.038, 10, 28), flat(0xe0a92f)); outlined(ring, 0.014); ring.position.set(-0.27, -0.12, 0); g.add(ring);
  disc(g, 0.2, new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.25, depthWrite: false }), -0.27, -0.12, 0.004);
  return g;
}

// =====================================================================================
// EL KOALA (caricatura de esferas con contorno)
// =====================================================================================
const KG = 0x8f98a6, KD = 0x59616e, KL = 0xdfe3ea, KP = 0xf9e1e6;
const segGeo = new THREE.SphereGeometry(1, 12, 8);
function makeKoala() {
  const holder = new THREE.Group(); scene.add(holder);
  const body = new THREE.Group(); holder.add(body);
  const legs = [-1, 1].map(s => ell(body, KD, 0.2, 0.25, 0.23, s * 0.23, 0.25, 0.08, 0.02));
  ell(body, KG, 0.52, 0.58, 0.44, 0, 0.82, 0, 0.03);
  ell(body, KL, 0.34, 0.4, 0.1, 0, 0.74, 0.38, 0);
  const head = new THREE.Group(); head.position.set(0, 1.66, 0.02); body.add(head);
  ell(head, KG, 0.54, 0.46, 0.44, 0, 0, 0, 0.03);
  for (const s of [-1, 1]) { ell(head, KG, 0.32, 0.32, 0.1, s * 0.5, 0.24, -0.04, 0.025); ell(head, KP, 0.2, 0.2, 0.06, s * 0.5, 0.24, 0.05, 0); }
  ell(head, 0x2a2a33, 0.13, 0.16, 0.1, 0, -0.04, 0.41, 0);
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * 0.22, 0.1, 0.385); head.add(g);
    ell(g, 0xffffff, 0.095, 0.105, 0.05, 0, 0, 0, 0.012);
    const pu = ell(g, 0x15171c, 0.05, 0.06, 0.04, 0, 0, 0.035, 0);
    const lid = ell(g, KG, 0.1, 0.11, 0.055, 0, 0, 0.004, 0); lid.scale.y = 0.0001;
    const lidLine = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.028), INK); lidLine.position.set(0, -0.02, 0.06); lidLine.visible = false; g.add(lidLine);
    const brow = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.038), INK); brow.position.set(s * 0.22, 0.27, 0.34); brow.visible = false; head.add(brow);
    return { g, pu, lid, lidLine, brow, s };
  });
  const mkMouth = (r, up) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.02, 6, 14, PI), INK); m.position.set(0, -0.27, 0.355); if (!up) m.rotation.z = PI; head.add(m); return m; };
  const mSmile = mkMouth(0.09, false), mWorry = mkMouth(0.07, true); mWorry.position.y = -0.33;
  const mOh = disc(head, 0.05, INK, 0, -0.29, 0.36, 0.065), mFlat = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.03), INK); mFlat.position.set(0, -0.28, 0.358); head.add(mFlat);
  const sweat = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(0x7cc4f0)), 0.01); sweat.scale.y = 1.4; sweat.visible = false; scene.add(sweat);
  const SH = [V(-0.5, 1.05, 0.05), V(0.5, 1.05, 0.05)], REST = [V(-0.7, 0.62, 0.22), V(0.7, 0.62, 0.22)];
  const arms = SH.map(() => {
    const segs = Array.from({ length: 14 }, (_, j) => { const r = 0.1 - 0.0045 * j, m = new THREE.Mesh(segGeo, flat(KG)); m.scale.setScalar(r); outlined(m, 0.02 / r); body.add(m); return m; });
    const paw = ell(body, KD, 0.13, 0.14, 0.11, 0, 0, 0, 0.018);
    return { segs, paw };
  });
  const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
  const obj = {
    holder, head, arms,
    hand: (i, out) => arms[i].paw.getWorldPosition(out),
    pose({ x = 0, y = 0, z = 0, yaw = 0, s = 1, sq = 1, mood = 'neutral', blink = 0, look = 0, lookY = 0, armL = null, armR = null, tilt = 0, legs: lg = null, cheek = 0, sw = 0 } = {}) {
      holder.position.set(x, y, z); holder.rotation.y = yaw; const q = 1 / Math.sqrt(sq); holder.scale.set(s * q, s * sq, s * q); holder.updateMatrixWorld(true);
      head.rotation.z = tilt; head.scale.set(1 + 0.05 * cheek, 1 - 0.03 * cheek, 1);
      const closed = mood === 'happy' ? 0.95 : 0;
      const lidK = Math.max(closed, blink * 0.95), brows = mood === 'innocent' || mood === 'worried' ? -1 : mood === 'smug' ? 0.5 : 0;
      eyes.forEach(e => {
        e.pu.position.x = look * 0.04; e.pu.position.y = lookY * 0.04; e.lid.visible = lidK > 0.02; e.lid.scale.y = Math.max(lidK, 0.0001) * 0.11; e.lid.position.y = (1 - lidK) * 0.11;
        e.lidLine.visible = closed > 0.5 || blink > 0.5; e.brow.visible = brows !== 0;
        e.brow.rotation.z = brows * e.s * 0.35; e.brow.position.y = brows < 0 ? 0.3 : 0.27;
      });
      mSmile.visible = mood === 'happy' || mood === 'smug' || mood === 'chew'; mWorry.visible = mood === 'innocent' || mood === 'worried'; mOh.visible = mood === 'surprised'; mFlat.visible = mood === 'neutral';
      if (mood === 'chew') mSmile.scale.set(1, 1 - 0.5 * cheek, 1); else mSmile.scale.set(1, 1, 1);
      sweat.visible = sw > 0.01;
      if (sw > 0.01) { head.getWorldPosition(tmp); const u = (sw * 1.3) % 1; sweat.position.set(tmp.x + 0.5 * s * (yaw ? 1 : 1), tmp.y + 0.35 * s - 0.35 * u * s, tmp.z + 0.3); sweat.scale.set(s, 1.4 * s, s); }
      [armL, armR].forEach((tg, i) => {
        const S = SH[i], Tt = tg ? body.worldToLocal(tmp2.copy(tg)).clone() : REST[i];
        const sd = i ? 1 : -1;
        arms[i].segs.forEach((m, j) => { const u = j / 13; m.position.set(lerp(S.x, Tt.x, u) + sd * 0.12 * Math.sin(PI * u), lerp(S.y, Tt.y, u) - 0.06 * Math.sin(PI * u), lerp(S.z, Tt.z, u)); });
        arms[i].paw.position.copy(Tt);
      });
      if (lg) legs.forEach((l, i) => { l.position.y = 0.25 + lg[i]; });
      else legs.forEach(l => { l.position.y = 0.25; });
      holder.updateMatrixWorld(true);
    },
  };
  return obj;
}

// ---------- otros animales del árbol (wombat y canguro) ----------
function makeWombat() {
  const g = new THREE.Group(); scene.add(g);
  const C = 0xa6805a, D = 0x7c5c3c;
  ell(g, C, 0.5, 0.42, 0.42, 0, 0.42, 0, 0.03); ell(g, 0xd8bd96, 0.3, 0.26, 0.08, 0, 0.36, 0.38, 0);
  ell(g, C, 0.34, 0.3, 0.3, 0, 0.78, 0.18, 0.025);
  for (const s of [-1, 1]) { ell(g, D, 0.09, 0.09, 0.05, s * 0.22, 1.04, 0.14, 0.015); ell(g, 0xffffff, 0.06, 0.07, 0.03, s * 0.12, 0.84, 0.44, 0.01); ell(g, 0x15171c, 0.03, 0.035, 0.03, s * 0.12 + 0.005, 0.84, 0.47, 0); ell(g, D, 0.18, 0.1, 0.12, s * 0.27, 0.1, 0.22, 0.02); }
  ell(g, 0x3a2a24, 0.15, 0.1, 0.07, 0, 0.7, 0.46, 0);
  const paw = ell(g, D, 0.13, 0.14, 0.09, 0.45, 0.35, 0.28, 0.018), paw2 = ell(g, D, 0.13, 0.14, 0.09, -0.45, 0.35, 0.28, 0.018);
  g.userData = { paw, paw2 }; return g;
}
function makeRoo() {
  const g = new THREE.Group(); scene.add(g);
  const C = 0xd0925a, D = 0x9a6a3c;
  ell(g, D, 0.12, 0.12, 0.6, 0, 0.18, -0.45, 0.02);
  ell(g, C, 0.36, 0.58, 0.3, 0, 0.92, 0, 0.03); ell(g, 0xf0d5ae, 0.22, 0.34, 0.08, 0, 0.88, 0.26, 0);
  ell(g, C, 0.24, 0.27, 0.22, 0, 1.62, 0.04, 0.025); ell(g, C, 0.15, 0.14, 0.2, 0, 1.52, 0.2, 0.015);
  ell(g, 0x2a2a33, 0.045, 0.04, 0.04, 0, 1.58, 0.35, 0);
  for (const s of [-1, 1]) { ell(g, C, 0.07, 0.17, 0.05, s * 0.14, 1.97, -0.02, 0.015); ell(g, 0xf3b9b9, 0.035, 0.1, 0.03, s * 0.14, 1.97, 0.02, 0); ell(g, 0xffffff, 0.055, 0.065, 0.03, s * 0.1, 1.68, 0.2, 0.01); ell(g, 0x15171c, 0.028, 0.032, 0.03, s * 0.1, 1.68, 0.225, 0); ell(g, D, 0.16, 0.1, 0.34, s * 0.2, 0.08, 0.2, 0.02); ell(g, C, 0.14, 0.28, 0.2, s * 0.26, 0.46, 0.02, 0.02); }
  const paw = ell(g, D, 0.09, 0.1, 0.08, 0.38, 0.95, 0.3, 0.015), paw2 = ell(g, D, 0.09, 0.1, 0.08, -0.38, 0.95, 0.3, 0.015);
  g.userData = { paw, paw2 }; return g;
}

// ---------- manos grandes (koala y humana) ----------
const padTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; paintPrint(0.4)(cv.getContext('2d'), 128, 128); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function makeHand(kind) {
  const g = new THREE.Group(); scene.add(g);
  const koala = kind === 'koala', col = koala ? KG : 0xf6c9a0;
  ell(g, col, 0.36, 0.38, 0.16, 0, 0.4, 0, 0.03);
  const fingers = [];
  const add = (x, y, rot, len) => {
    const f = new THREE.Group(); f.position.set(x, y, 0); f.rotation.z = rot; g.add(f);
    ell(f, col, 0.085, len / 2, 0.085, 0, len / 2, 0, 0.022);
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.066, 20), new THREE.MeshBasicMaterial({ map: padTex, transparent: true })); pad.position.set(0, len - 0.03, 0.088); f.add(pad);
    fingers.push(f); return f;
  };
  if (koala) { add(-0.14, 0.64, 0.12, 0.44); add(0, 0.68, 0, 0.5); add(0.14, 0.64, -0.12, 0.44); add(-0.3, 0.45, 0.95, 0.36); add(-0.27, 0.34, 1.35, 0.34); }
  else { add(-0.23, 0.62, 0.15, 0.4); add(-0.08, 0.7, 0.04, 0.5); add(0.08, 0.7, -0.04, 0.54); add(0.23, 0.62, -0.15, 0.44); add(0.32, 0.35, -1.0, 0.38); }
  g.userData = { fingers };
  return g;
}

// =====================================================================================
// ESCENA DEL CRIMEN (x = 0)
// =====================================================================================
picture(scene, 46, 13, CX, 6.4, -2.2, (g, W, H) => { g.fillStyle = '#7b93b6'; g.fillRect(0, 0, W, H); g.fillStyle = '#6f87ab'; g.fillRect(0, H * 0.78, W, H * 0.22); g.fillStyle = '#5a7094'; g.fillRect(0, H * 0.77, W, 5); }, 512);
surface(scene, tex.planks({ base: '#9a7048', line: '#6a4a2c', seed: 3 }, 10, 7), 46, 30, CX, 0.001, 0, true);
k.plane(scene, 0x4f6488, 46, 0.7, CX, 0.35, -2.19); k.plane(scene, INK, 46, 0.06, CX, 0.72, -2.18);
windowPic(scene, 1.0, 1.25, CX - 3.0, 1.75, -2.17, { sky: '#17224a', curtain: '#a83246' });
painting(scene, 0.8, 0.62, CX + 3.0, 1.85, -2.17, 2);
// cinta policial entre dos postes
for (const x of [-3.4, 3.4]) { cyl(scene, 0.045, 0.045, 1.4, 0x8a8f9a, CX + x, 0.7, -1.2, 0.012); }
const tape = picture(scene, 6.8, 0.3, CX, 1.1, -1.2, (g, W, H) => {
  g.fillStyle = '#ffd23a'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428';
  for (let x = -H; x < W; x += H * 1.1) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + H * 0.45, H); g.lineTo(x + H * 0.45 + H, 0); g.lineTo(x + H, 0); g.fill(); }
  g.fillRect(0, 0, W, 6); g.fillRect(0, H - 6, W, 6);
}, 1024);
// marcadores de evidencia y una caja
for (const [x, z, n] of [[-1.95, 1.1, '1'], [2.1, 0.8, '2']]) {
  const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 4), flat(0xffd23a)), 0.012); cone.position.set(CX + x, 0.13, z); cone.rotation.y = PI / 4; scene.add(cone);
  const sg = k.sign(n, 0.12, 0.12, { bg: '#ffffff' }); sg.position.set(CX + x, 0.14, z + 0.1); scene.add(sg);
}
block(scene, 0x6d7b8e, CX - 2.9, CX - 2.1, 0, 0.9, -0.9, -1.6, 0.02); block(scene, 0x8f9db0, CX - 2.8, CX - 2.2, 0.35, 0.8, -0.88, -0.9, 0.012);
k.walker({ toon: { shirt: 0x2f4a8a, hair: 0x1b2440, hat: { type: 'kepi', color: 0x1b2440 }, detail: ['buttons', 'badge', 'belt'] }, cx: CX, z: -1.9, speed: 0.7, off: 10, dir: -1 });

const det = makeToon({ shirt: 0xa8865a, hair: 0x2b2118, hat: { type: 'fedora', color: 0x5a4a3a, band: 0x15171c }, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xf4f1e8 }); scene.add(det.root);
const koalaC = makeKoala();
const lupa = makeLupa(), cardD = makeCard('#b9c0cc', 0.25);
const DX = CX - 0.4, KX = CX + 0.55;

// =====================================================================================
// LABORATORIO (x = 40)
// =====================================================================================
surface(scene, tex.tiles({ base: '#e6f1f6', line: '#c3d6e0', n: 6 }, 14, 4), 46, 13, LX, 6.4, -2.2);
surface(scene, tex.tiles({ base: '#a9b7c6', line: '#8896a7', n: 3 }, 14, 10), 46, 30, LX, 0.001, 0, true);
k.plane(scene, 0x4f86b8, 46, 0.95, LX, 0.475, -2.19); k.plane(scene, INK, 46, 0.06, LX, 0.96, -2.18);
windowPic(scene, 1.2, 1.4, LX - 3.3, 2.5, -2.17, { sky: '#7fd0e8', curtain: '#3b82c4' });
picture(scene, 0.8, 0.8, LX + 2.9, 2.2, -2.16, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f8fb'; g.fillRect(10, 10, W - 20, H - 20); g.save(); g.translate(W * 0.12, H * 0.12); g.scale(0.76, 0.76); paintPrint(0.9)(g, W, H); g.restore(); }, 256);
block(scene, 0x8a6a4a, LX - 3.4, LX - 2.2, 3.35, 3.45, -1.7, -2.15, 0.014);
[[-3.25, 0xe0a030], [-2.9, 0x3f8f6b], [-2.55, 0xc8443a]].forEach(([x, col]) => block(scene, col, LX + x - 0.1, LX + x + 0.1, 3.45, 3.75, -1.85, -2.1, 0.012));
// mesa con microscopio
block(scene, 0xe2dcf2, LX - 1.9, LX + 0.35, 0, 0.74, 0.55, -0.05, 0.018); block(scene, 0x8a6a9a, LX - 1.96, LX + 0.41, 0.74, 0.8, 0.61, -0.11, 0.016);
const MX = LX - 0.25, scope = new THREE.Group(); scope.position.set(MX, 0.8, 0.22); scene.add(scope);
{ const bl = 0x6f86a6, dk = 0x2b2f3a;
  block(scope, bl, -0.3, 0.3, 0, 0.09, 0.22, -0.22, 0.014); block(scope, bl, 0.14, 0.26, 0.09, 1.0, 0.07, -0.07, 0.014);
  block(scope, bl, -0.12, 0.26, 0.9, 1.0, 0.07, -0.07, 0.014); block(scope, 0xdfe6ee, -0.26, 0.1, 0.32, 0.37, 0.16, -0.16, 0.012);
  const tube = cyl(scope, 0.075, 0.075, 0.55, bl, -0.06, 0.66, 0, 0.012); tube.rotation.z = 0;
  cyl(scope, 0.05, 0.05, 0.16, dk, -0.06, 1.0, 0, 0.01); cyl(scope, 0.04, 0.04, 0.12, dk, -0.06, 0.4, 0, 0.01); }
scope.scale.setScalar(0.95);
const EYE = V(MX - 0.06 * 0.95, 0.8 + 1.02 * 0.95, 0.22);
// tablero (caballete) con las dos huellas
const BX = LX + 1.15, board = new THREE.Group(); scene.add(board);
block(board, 0x7a4b2a, BX - 0.55, BX - 0.5, 0, 1.3, -0.75, -0.85, 0.012); block(board, 0x7a4b2a, BX + 0.5, BX + 0.55, 0, 1.3, -0.75, -0.85, 0.012);
block(board, 0x3a3f4d, BX - 0.75, BX + 0.75, 1.2, 2.3, -0.7, -0.78, 0.016);
picture(board, 1.4, 1.0, BX, 1.75, -0.65, (g, W, H) => {
  g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, W, H);
  for (const [i, lab] of [[0, 'KOALA'], [1, 'HUMANO']]) { g.save(); g.translate(W * (0.04 + i * 0.5), H * 0.08); g.scale(0.9, 0.9); paintPrint(i * 0.35)(g, W * 0.46, W * 0.46); g.restore();
    g.font = '800 34px Montserrat'; g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.fillText(lab, W * (0.25 + i * 0.5), H * 0.91); }
}, 512);
k.walker({ toon: { shirt: 0xf4f1e8, hair: 0x6b4a2a, detail: ['collar', 'buttons'], trim: 0x3b82c4 }, cx: LX, z: -1.7, speed: 0.6, off: 7, dir: 1 });
const sci = makeToon({ shirt: 0xf4f1e8, hair: 0x4a3222, mustache: true, detail: ['collar', 'buttons'], trim: 0x3b82c4 }); scene.add(sci.root);
const cardK = makeCard('#b9c0cc', 0.0), cardH = makeCard('#f1b8b8', 0.35);
// pedestales con las dos manos
const PK = LX + 0.35, PH = LX + 1.55;
const pedestals = [PK, PH].map((x, i) => { const g = new THREE.Group(); g.position.set(x, 0, 0.3); scene.add(g); block(g, 0xdfe3ea, -0.42, 0.42, 0, 0.7, 0.3, -0.3, 0.02); const sg = k.sign(i ? 'HUMANO' : 'KOALA', 0.72, 0.2, { bg: i ? '#f1b8b8' : '#b9c0cc' }); sg.position.set(0, 0.38, 0.305); g.add(sg); return g; });
const handK = makeHand('koala'), handH = makeHand('human');
const lensK = makeLens(0.4, 0.0), lensH = makeLens(0.4, 0.35);

// =====================================================================================
// ÁRBOL DE LA EVOLUCIÓN (x = 120)
// =====================================================================================
picture(scene, 30, 13, TX, 3.2, -1.5, (g, W, H) => { g.fillStyle = '#f3e7c8'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(160,120,60,0.10)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 193 % W), (i * 331 % H), 20 + (i % 5) * 9, 0, 7); g.fill(); } }, 512);
surface(scene, tex.grass({ base: '#d8c79a', blade: '#c8b682', light: '#e8dbb4' }, 14, 10), 30, 30, TX, 0.001, 0, true);
const BRN = 0x8a5a33;
for (const p of [[[0, 0.1], [0, 1.1], [-1.0, 1.8], [-1.0, 2.3]], [[0, 1.1], [1.15, 1.8], [1.15, 2.0]], [[1.15, 2.0], [0.05, 2.3]], [[1.15, 2.0], [2.3, 2.3]]]) { line(scene, p.map(([x, y]) => [TX + x, y]), 0.22, INK, 0.02); line(scene, p.map(([x, y]) => [TX + x, y]), 0.15, BRN, 0.03); }
for (const x of [-1.0, 0.05, 1.15, 2.3]) ell(scene, 0x7fb25a, 0.52, 0.1, 0.34, TX + x, 2.3, 0.3, 0.02);
const humanT = makeToon({ shirt: 0x3b82c4, hair: 0x4a3222, detail: ['collar', 'buttons'] });
const hHolder = new THREE.Group(); hHolder.position.set(TX - 1.0, 2.4, 0.3); hHolder.scale.setScalar(0.74); scene.add(hHolder); hHolder.add(humanT.root);
const koalaT2 = makeKoala(), wombat = makeWombat(), roo = makeRoo();
const lensTH = makeLens(0.3, 0.35), lensTK = makeLens(0.3, 0.0);
const xMarks = [0, 1].map(() => k.glyph('X', '#e8344e', 0.5));
const eqMark = k.glyph('=', '#ffd23a', 0.55);

// =====================================================================================
// EUCALIPTO (x = 80)
// =====================================================================================
picture(scene, 36, 15, EX, 6.6, -6, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fd7e8'); gr.addColorStop(0.6, '#cfeadc'); gr.addColorStop(1, '#e8f3d8'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,0.5)'; for (const [x, y, r] of [[0.2, 0.2, 60], [0.55, 0.12, 80], [0.85, 0.28, 55]]) { g.beginPath(); g.ellipse(W * x, H * y, r * 1.8, r * 0.7, 0, 0, 7); g.fill(); } }, 512);
for (const [x, r, col] of [[-5, 3.2, 0x7fb596], [-1, 3.8, 0x93c4a4], [3, 3.4, 0x7fb596], [6.5, 3.0, 0x93c4a4]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 36), basic(col)); h.scale.y = 0.9; h.position.set(EX + x, 4.2 + (x % 2) * 0.4, -5.5); scene.add(h); }
for (const x of [-4.5, -0.2, 2.6, 5.2]) { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 8, 12), flat(0xdcd2bc)), 0.016); m.position.set(EX + x, 3, -4.5); scene.add(m); }
surface(scene, tex.grass({ base: '#a9cf8a', blade: '#8fba72', light: '#c4e0a4' }, 14, 10), 46, 30, EX, 0.001, 0, true);
// tronco a la izquierda y rama gruesa sobre la que se sienta el koala
cyl(scene, 0.62, 0.7, 9, 0xa88a68, EX - 2.7, 3.8, -0.6, 0.02);
for (const y of [0.7, 1.9, 3.1, 4.3]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.05), INK); m.position.set(EX - 2.7, y, -0.6 + 0.72); scene.add(m); }
const branch = cyl(scene, 0.22, 0.2, 6.4, 0xa88a68, EX + 0.5, 1.15, -0.15, 0.02); branch.rotation.z = PI / 2;
for (const x of [-1.2, 0.4, 2.1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.3), INK); m.position.set(EX + x, 1.15, 0.07); scene.add(m); }
const TWX = EX + 1.15, twig = cyl(scene, 0.03, 0.04, 2.6, 0x8c6f4c, TWX, 2.55, 0.05, 0.01);
const leaves = [];
for (let i = 0; i < 12; i++) {
  const y = 1.95 + i * 0.12, s = i % 2 ? 1 : -1, g = new THREE.Group(); g.position.set(TWX, y, 0.05); scene.add(g);
  const lf = ell(g, i % 3 ? 0x6fb08a : 0x8cc9a0, 0.09, 0.34, 0.025, s * 0.2, 0.18, 0, 0.012); lf.rotation.z = -s * 0.75;
  g.userData = { s, base: new THREE.Vector3(TWX, y, 0.05), lf };
  leaves.push(g);
}
const bunch = new THREE.Group(); scene.add(bunch);
for (let i = 0; i < 3; i++) { const lf = ell(bunch, 0x6fb08a, 0.08, 0.3, 0.025, (i - 1) * 0.12, 0.1, 0.02 * i, 0.012); lf.rotation.z = (i - 1) * 0.5; }
const koalaE = makeKoala(), lensE = makeLens(0.32, 0.0);
const fall = Array.from({ length: 6 }, (_, i) => { const lf = ell(scene, 0x6fb08a, 0.05, 0.18, 0.02, 0, 0, 0, 0.01); lf.visible = false; return lf; });

// ---------- signos ----------
const qMark = k.glyph('?', '#ffd23a', 0.55), qMark2 = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.6);
const puff = k.puffs(4);

// =====================================================================================
// POSES
// =====================================================================================
const RING0 = V(0, 0, 0), CARDC = V(0, 0, 0);
function poseCrime(t) {
  const first = t < c[1], second = t >= c[9];
  const scan = t < c[1] + 0.001 || t >= c[9];
  // --- detective ---
  let mood = 'neutral', look = V(DX + 0.4, 0.9, 2.6), lookAt = 0, shrug = 0, scratch = 0, happy = 0, face = 0.3;
  if (first) { if (t > koalaT - 0.5) { look = V(KX, 1.3, 2.6); mood = 'surprised'; face = lerp(0.3, 0.55, prog(t, koalaT - 0.5, koalaT)); } }
  else if (t >= c[9] && t < dicT + 0.3) mood = 'neutral';
  if (t >= polT - 0.4 && t < c[10]) { scratch = win(t, polT - 0.2, c[10] - 0.1, 0.25); mood = 'worried'; look = V(0, 1.4, 3); }
  if (t >= c[10] && t < rumT - 0.3) { shrug = win(t, c[10] + 0.05, rumT - 0.3, 0.2); mood = 'worried'; look = V(0, 1.4, 3); }
  if (t >= rumT - 0.3 && t < c[11]) { happy = 1; mood = 'happy'; look = V(KX, 1.3, 2.6); }
  if (t >= c[11] + 0.9 && t < peroT - 0.2) look = V(DX + 0.4, 0.9, 2.6);
  if (t >= peroT - 0.3) { look = V(KX, 1.3, 2.6); mood = 'surprised'; face = lerp(0.3, 0.55, prog(t, peroT - 0.3, peroT + 0.1)); }
  const sh = 1 - 0.0, wob = Math.sin(t * 2.4);
  const ringC = T.a.set(DX + 0.3 + 0.05 * Math.sin(t * 2.2), 0.86 + 0.04 * Math.cos(t * 2.7), 0.65);
  const cardHand = V(DX - 0.02, 0.6, 0.5), lupaHand = V(ringC.x + 0.27, ringC.y + 0.12, 0.6);
  let hL = cardHand, hR = lupaHand, wL = 1, wR = 1;
  if (shrug > 0) { hR = V(DX + 0.7 + 0.1 * shrug, 0.8 + 0.5 * shrug, 0.3); hL = cardHand; }
  if (scratch > 0) { det.head.getWorldPosition(T.b); hR = V(lerp(lupaHand.x, T.b.x + 0.3, scratch), lerp(lupaHand.y, T.b.y + 0.05 + 0.04 * Math.sin(t * 14), scratch), lerp(lupaHand.z, T.b.z + 0.22, scratch)); }
  det.pose(alive({ x: DX, face, y: hop(t, nadT + 0.0, 0.14, 0.4) + hop(t, c[1] - 0.3, 0.1, 0.35), squash: breathe(t), look, blink: blinkAt(t, 0.2), handL: hL, handR: hR, wL, wR, mood, tilt: 0.12 * scratch }, t, 0.3));
  det.hand(0, T.b); cardD.position.set(T.b.x + 0.28, T.b.y + 0.22, T.b.z + 0.02); cardD.rotation.z = -0.05; cardD.scale.setScalar(1.1);
  det.hand(1, T.c); lupa.position.copy(T.c); lupa.rotation.z = shrug > 0 || scratch > 0 ? 0.6 : 0;
  det.head.getWorldPosition(T.h);
  // --- koala ---
  let km = 'innocent', look2 = 0.8 * Math.sin(t * 1.7), sw = 0, ay = 0;
  if (t >= koalaT - 0.3 && t < c[1]) { sw = 1; km = 'worried'; }
  if (t >= c[1] && t < c[1] + 0.001) km = 'innocent';
  if (t >= rumT - 0.3 && t < c[11]) km = 'smug';
  if (t >= peroT - 0.3) { km = 'worried'; sw = 1; }
  if (t >= polT - 0.5 && t < c[10]) sw = 1;
  const raise = win(t, 1.6, 2.9, 0.2) + win(t, peroT - 0.3, END + 1, 0.2);
  const rl = V(KX - 0.62, lerp(0.55, 1.2, Math.min(raise, 1)) + 0.04 * Math.sin(t * 9), 0.35), rr = V(KX + 0.62, lerp(0.55, 1.15, Math.min(raise, 1)) + 0.04 * Math.sin(t * 8 + 1), 0.35);
  koalaC.pose({ x: KX, s: 0.68, yaw: -0.3, y: hop(t, koalaT, 0.1, 0.3), sq: breathe(t, 1) * settle(t, koalaT + 0.3, 0.06), mood: km, look: look2, lookY: 0.2, blink: blinkAt(t, 1.3), armL: raise > 0.05 ? rl : null, armR: raise > 0.05 ? rr : null, tilt: 0.1 * Math.sin(t * 1.8), sw });
  koalaC.head.getWorldPosition(T.p);
  // signos al costado de la cabeza
  k.glyphAt(bang, T.h, -0.5, 0.35, 0.8 * popIn(t, koalaT - 0.2, c[1] - 0.05), 0.1 * Math.sin(t * 7));
  k.glyphAt(qMark, T.h, -0.5, 0.35, 0.8 * popIn(t, polT + 0.2, c[10] - 0.1), 0.12 * Math.sin(t * 6));
  const hm = t >= polT - 0.4 && t < c[10] || t >= koalaT - 0.2 && t < c[1];
  lupa.visible = cardD.visible = true;
}
function poseSci(t) {
  const sx = LX - 0.85, inMic = t < 4.25, cards = t >= c[3] && t < c[4];
  let look = V(sx + 0.5, 1.5, 2.6), mood = 'neutral', lean = 0, face = 0.55, hL = V(sx - 0.3, 0.95, 0.2), hR = V(sx + 0.35, 1.0, 0.3), scratch = 0;
  if (t < c[2]) {
    if (inMic) { look = EYE.clone(); lean = 0.22 * smooth(t, c[1], c[1] + 0.4); hR = V(MX + 0.25, 1.3, 0.25); face = 0.75; mood = 'neutral'; }
    else { mood = 'worried'; look = V(BX, 1.8, 2.6); scratch = win(t, 4.3, c[2], 0.2); }
  } else if (cards) {
    const cl = V(sx - 0.6, 1.1, 0.4), cr = V(sx + 0.6, 1.1, 0.4);
    hL = cl; hR = cr; face = 0.2;
    const ph = Math.floor((t - c[3]) / 0.75) % 2; look = ph ? V(sx + 0.6, 1.2, 2.6) : V(sx - 0.6, 1.2, 2.6);
    mood = t > distT - 0.2 ? 'worried' : 'neutral'; if (t > adelT) mood = 'surprised'; if (t > compT) mood = 'worried';
  } else if (t >= c[4] && t < c[5]) { look = V(sx, 1.5, 3); }
  if (scratch > 0) { sci.head.getWorldPosition(T.b); hR = V(lerp(hR.x, T.b.x + 0.3, scratch), lerp(hR.y, T.b.y - 0.08 + 0.04 * Math.sin(t * 12), scratch), lerp(hR.z, T.b.z + 0.22, scratch)); }
  sci.pose(alive({ x: sx, z: -0.45, face, lean, squash: breathe(t, 2), look, blink: blinkAt(t, 0.7), handL: hL, handR: hR, mood, y: hop(t, c[3] + 0.1, 0.1, 0.35) + hop(t, 4.25, 0.1, 0.3), tilt: 0.14 * (cards ? win(t, distT - 0.2, c[4], 0.2) : 0) }, t, 0.9));
  cardK.visible = cardH.visible = cards;
  if (cards) { sci.hand(0, T.a); cardK.position.set(T.a.x, T.a.y + 0.2, T.a.z + 0.06); sci.hand(1, T.b); cardH.position.set(T.b.x, T.b.y + 0.2, T.b.z + 0.06); cardK.rotation.z = 0.08; cardH.rotation.z = -0.08; cardK.scale.setScalar(0.85); cardH.scale.setScalar(0.85); }
  sci.head.getWorldPosition(T.q);
  const on = t < c[2] || cards;
  sci.root.visible = t < c[5];
  k.glyphAt(qMark2, T.q, 0.4, 0.5, popIn(t, 4.35, c[2] - 0.05), 0.12 * Math.sin(t * 6));
  board.visible = (t < c[2]) || (t >= c[3] - 0.25 && t < c[5]);
  k.glyphAt(eqMark, V(BX, 1.75, -0.3), 0, 0, popIn(t, difT - 0.1, c[2] - 0.1), 0);
}
function poseHands(t) {
  const on = t >= c[2] - 0.05 && t < c[3] - 0.25;
  const k0 = on ? back(lin(t, c[2], c[2] + 0.35)) : 0;
  [handK, handH].forEach((h, i) => {
    h.visible = on; if (!on) return;
    h.position.set(i ? PH : PK, 0.7, 0.3); h.scale.setScalar(Math.max(k0, 0.001));
    h.userData.fingers.forEach((f, j) => { f.rotation.z = f.userData.r0 ?? (f.userData.r0 = f.rotation.z); f.rotation.z = f.userData.r0 + 0.07 * Math.sin(t * 3 + j + i * 2) * (t > manoT - 0.3 && i ? 2 : 1); });
  });
  pedestals.forEach(p => { p.visible = on; p.scale.set(1, Math.max(k0, 0.001), 1); });
  const lk = on ? popIn(t, remT - 0.2, c[3] + 1) : 0;
  const near = smooth(t, casiT - 0.2, casiT + 0.7);
  [lensK, lensH].forEach((l, i) => {
    l.visible = lk > 0.01; if (!l.visible) return;
    l.position.set(lerp(i ? PH : PK, lerp(PK, PH, 0.5) + (i ? 0.46 : -0.46), near), 2.3 + 0.05 * Math.sin(t * 2 + i), 0.5); l.scale.setScalar(0.9 * Math.max(lk, 0.001));
    l.userData.pic.rotation.z = t * (i ? -0.7 : 0.7);
  });
}
function poseTree(t) {
  const on = t >= c[4] && t < c[7];
  const p1 = back(lin(t, c[4] + 0.0, c[4] + 0.4));
  humanT.root.visible = koalaT2.holder.visible = on;
  wombat.visible = roo.visible = on;
  if (!on) { lensTH.visible = lensTK.visible = false; xMarks.forEach(m => { m.visible = false; }); return; }
  const gl = t > rarT ? 'neutral' : 'neutral';
  hHolder.scale.setScalar(0.74 * Math.max(p1, 0.001));
  humanT.pose(alive({ x: 0, z: 0, face: 0.25, squash: breathe(t, 0.5), look: V(TX + 0.05, 2.8, 5), blink: blinkAt(t, 0.3), mood: t >= IMPACT ? 'happy' : 'neutral', handL: V(-0.2 - 0.2 * Math.sin(t * 4) * win(t, IMPACT, c[7], 0.3), 1.05 + 0.15 * win(t, IMPACT, c[7], 0.3), 0.3), wL: win(t, IMPACT, c[7], 0.3) }, t, 0.4));
  koalaT2.pose({ x: TX + 0.05, y: 2.4, z: 0.3, s: 0.78 * Math.max(p1, 0.001), yaw: -0.1, mood: t >= IMPACT ? 'happy' : 'neutral', look: -0.6, blink: blinkAt(t, 1.1), sq: breathe(t, 2) * settle(t, IMPACT + 0.1, 0.05), tilt: 0.08 * Math.sin(t * 1.6), });
  koalaT2.head.getWorldPosition(T.p);
  // marsupiales: aparecen cuando se los nombra
  const pw = popIn(t, primT - 0.2, c[7] - 0.05, 0.32), pr = popIn(t, cangT - 0.35, c[7] - 0.05, 0.32), pk = pw;
  wombat.visible = pw > 0.01; roo.visible = pr > 0.01;
  wombat.position.set(TX + 1.15, 2.4, 0.3); wombat.scale.setScalar(0.82 * Math.max(pw, 0.001)); wombat.position.y += 0.03 * Math.abs(Math.sin(t * 2));
  roo.position.set(TX + 2.3, 2.4, 0.3); roo.scale.setScalar(0.6 * Math.max(pr, 0.001)); roo.position.y += 0.03 * Math.abs(Math.sin(t * 2.3 + 1));
  const raisePaw = win(t, wombT - 0.1, c[7] - 0.2, 0.3);
  wombat.userData.paw.position.set(0.45 - 0.05 * raisePaw, 0.35 + 0.45 * raisePaw, 0.35); roo.userData.paw.position.set(0.38, 0.95 + 0.25 * raisePaw, 0.32);
  // X rojas al costado de las cabezas
  xMarks.forEach((m, i) => { const kk = popIn(t, huelT - 0.5 + i * 0.25, c[7] - 0.1); m.visible = kk > 0.01; if (m.visible) { (i ? roo : wombat).userData.paw.getWorldPosition(T.a); m.position.set(T.a.x, T.a.y, T.a.z + 0.25); m.scale.setScalar(0.7 * Math.max(kk, 0.001)); } });
  // huellas que aparecen en el humano y en el koala
  const lh = popIn(t, IMPACT, c[7] - 0.05, 0.4);
  [lensTH, lensTK].forEach((l, i) => { l.visible = lh > 0.01; if (!l.visible) return; l.position.set(i ? TX + 0.05 : TX - 1.0, (i ? 3.1 : 2.8) + 0.04 * Math.sin(t * 2.5 + i), 0.95); l.scale.setScalar(0.72 * Math.max(lh, 0.001)); l.userData.pic.rotation.z = Math.sin(t * 1.5 + i) * 0.1; });
}
const KX2 = EX + 0.3;
function poseEuca(t) {
  const on = t >= c[7] && t < c[9];
  koalaE.holder.visible = on;
  fall.forEach(f => { f.visible = false; }); bunch.visible = false;
  if (!on) { lensE.visible = false; leaves.forEach(g => { g.visible = true; }); return; }
  const wA = smooth(t, 26.5, 27.5), wB = smooth(t, trepT - 0.05, estT - 0.15);
  const x = KX2 - 0.6 * wA + 0.6 * wB, crawling = (t >= 26.5 && t < 27.55) || (t >= trepT - 0.05 && t < estT - 0.1);
  const reach = smooth(t, estT - 0.05, estT + 0.5), grip = t < trepT ? 1 : reach;
  const pull = smooth(t, arrT, arrT + 0.55), toMouth = smooth(t, arrT + 0.45, arrT + 1.05);
  const gripP = V(TWX + 0.0, 2.3, 0.2);
  // mano derecha del koala: en la ramita; después arranca y se lleva las hojas a la boca
  let hr = gripP.clone();
  if (t >= arrT) { koalaE.head.getWorldPosition(T.a); hr = V(lerp(gripP.x, lerp(TWX - 0.1, T.a.x + 0.18, toMouth), 1), lerp(2.3, lerp(2.15, T.a.y - 0.25, toMouth), pull), lerp(0.2, lerp(0.35, T.a.z + 0.3, toMouth), pull)); }
  const handR = t < 26.4 ? gripP : (t < estT ? V(x + 0.62, 1.7 + 0.14 * Math.sin(t * 10), 0.35) : (t < arrT ? V(lerp(x + 0.55, gripP.x, reach), lerp(1.9, 2.3, reach), 0.2) : hr));
  const leg = crawling ? [0.12 * Math.max(0, Math.sin(t * 10)), 0.12 * Math.max(0, Math.sin(t * 10 + PI))] : null;
  const chew = t > arrT + 1.0 ? Math.abs(Math.sin(t * 9)) : 0;
  koalaE.pose({ x, y: 1.38 + (crawling ? 0.03 * Math.abs(Math.sin(t * 10)) : 0), z: 0.05, s: 0.85, yaw: t < trepT - 0.1 ? -0.2 - 0.3 * win(t, 26.4, 27.8, 0.2) : (t < estT ? 0.4 : 0.1), mood: t > arrT + 1.0 ? 'chew' : (t > arrT ? 'happy' : 'neutral'), look: 0.6, blink: blinkAt(t, 0.4), sq: breathe(t, 3) * settle(t, trepT + 0.0, 0.03), armR: handR, armL: crawling ? V(x - 0.62, 1.7 + 0.14 * Math.sin(t * 10 + PI), 0.35) : null, legs: leg, cheek: chew });
  // hojas de la ramita: las que arranca se van con la mano; el resto se mece
  leaves.forEach((g, i) => { const picked = i >= 5 && i <= 8; g.visible = !(picked && t >= arrT + 0.25); g.rotation.z = 0.1 * Math.sin(t * 2.2 + i) + (t >= arrT && t < arrT + 0.6 ? 0.2 * Math.sin(t * 25 + i) : 0); });
  bunch.visible = t >= arrT + 0.25 && t < arrT + 1.3;
  if (bunch.visible) { koalaE.hand(1, T.b); bunch.position.set(T.b.x, T.b.y - 0.05, T.b.z + 0.06); bunch.scale.setScalar(1 - 0.9 * prog(t, arrT + 0.95, arrT + 1.3)); bunch.rotation.z = 0.3; }
  // hojitas que caen
  fall.forEach((f, i) => { const u = (t - arrT - 0.15 - i * 0.12) / 1.2; if (u < 0 || u > 1) return; f.visible = true; f.position.set(TWX + (i - 2.5) * 0.12 + 0.2 * Math.sin(u * 5 + i), 2.7 - 2.2 * u * u, 0.25); f.rotation.z = u * 6 + i; });
  // lupa con la huella apretando la rama
  const lk = popIn(t, agaT - 0.1, ramT + 0.02, 0.32); lensE.visible = lk > 0.01;
  if (lensE.visible) { lensE.position.set(TWX + 0.15, 3.15, 0.45); lensE.scale.setScalar(Math.max(lk, 0.001)); lensE.userData.pic.rotation.z = 0.15 * Math.sin(t * 3); }
}

// ---------- cámara ----------
const GC = [0.08, 1.15, 5.9], GCL = [0.08, 1.0, 0];
k.shots([
  // CRIMEN 1
  { t: 0, pos: GC, look: GCL },
  { t: 1.0, pos: [0.08, 1.2, 5.6], look: [0.08, 1.05, 0] },
  { t: 1.85, pos: [0.75, 0.85, 4.0], look: [0.75, 1.2, 0] },
  // LAB
  { t: c[1], pos: [LX + 0.15, 1.75, 9.4], look: [LX + 0.15, 1.5, 0], cut: true },
  { t: 3.95, pos: [LX - 0.5, 1.7, 4.6], look: [LX - 0.5, 1.5, 0] },
  { t: 4.75, pos: [BX, 1.75, 4.0], look: [BX, 1.7, 0] },
  { t: c[2], pos: [LX + 0.95, 1.5, 7.8], look: [LX + 0.95, 1.5, 0] },
  { t: 6.75, pos: [PK, 2.0, 3.9], look: [PK, 2.0, 0] },
  { t: 7.6, pos: [PH, 2.0, 3.9], look: [PH, 2.0, 0] },
  { t: c[3] - 0.25, pos: [LX + 0.15, 1.75, 9.4], look: [LX + 0.15, 1.5, 0] },
  { t: 10.3, pos: [LX - 0.85, 1.6, 4.6], look: [LX - 0.85, 1.45, 0] },
  { t: 11.5, pos: [LX - 0.85, 1.25, 3.5], look: [LX - 0.85, 1.25, 0] },
  // ÁRBOL
  { t: c[4], pos: [TX + 0.65, 3.4, 11.4], look: [TX + 0.65, 3.3, 0], cut: true },
  { t: 14.2, pos: [TX + 0.15, 3.0, 3.8], look: [TX + 0.15, 3.0, 0] },
  { t: 15.1, pos: [TX - 1.2, 3.0, 3.3], look: [TX - 1.2, 3.0, 0] },
  { t: c[5], pos: [TX + 0.65, 3.4, 11.4], look: [TX + 0.65, 3.3, 0] },
  { t: 17.0, pos: [TX + 0.55, 3.6, 6.4], look: [TX + 0.55, 3.6, 0] },
  { t: 18.05, pos: [TX + 2.3, 3.3, 3.4], look: [TX + 2.3, 3.3, 0] },
  { t: 18.95, pos: [TX + 1.15, 3.0, 3.2], look: [TX + 1.15, 3.0, 0] },
  { t: 19.9, pos: [TX + 0.65, 3.4, 11.4], look: [TX + 0.65, 3.3, 0] },
  { t: 21.4, pos: [TX - 0.5, 3.1, 5.6], look: [TX - 0.5, 3.1, 0] },
  { t: 22.4, pos: [TX - 1.2, 3.3, 3.3], look: [TX - 1.2, 3.3, 0] },
  { t: 23.1, pos: [TX + 0.05, 3.5, 3.6], look: [TX + 0.05, 3.5, 0] },
  { t: 23.9, pos: [TX + 0.65, 3.4, 11.4], look: [TX + 0.65, 3.3, 0] },
  // EUCALIPTO
  { t: c[7], pos: [EX + 0.6, 2.3, 8.2], look: [EX + 0.6, 2.2, 0], cut: true },
  { t: 25.6, pos: [EX + 0.7, 2.5, 4.8], look: [EX + 0.7, 2.5, 0] },
  { t: 26.55, pos: [EX + 0.2, 1.0, 6.8], look: [EX + 0.2, 2.6, 0] },
  { t: c[8], pos: [EX + 0.2, 2.0, 8.0], look: [EX + 0.2, 2.0, 0] },
  { t: 28.9, pos: [EX + 0.7, 2.4, 5.6], look: [EX + 0.7, 2.4, 0], glide: true },
  { t: 29.8, pos: [EX + 0.7, 2.5, 4.9], look: [EX + 0.7, 2.5, 0] },
  { t: 30.7, pos: [EX + 0.3, 2.65, 3.6], look: [EX + 0.3, 2.65, 0] },
  // CRIMEN 2
  { t: c[9], pos: GC, look: GCL, cut: true },
  { t: 32.5, pos: [-0.5, 1.25, 3.4], look: [-0.5, 1.1, 0] },
  { t: 33.6, pos: [-0.75, 1.4, 4.0], look: [-0.75, 1.35, 0] },
  { t: 34.6, pos: GC, look: GCL },
  { t: c[10], pos: [-0.05, 1.15, 6.4], look: [-0.05, 1.0, 0] },
  { t: 36.9, pos: [0.75, 1.0, 4.0], look: [0.75, 1.2, 0] },
  { t: c[11], pos: GC, look: GCL },
  { t: 40.0, pos: [-0.5, 1.25, 3.4], look: [-0.5, 1.1, 0] },
  { t: 41.1, pos: [0.75, 0.85, 4.0], look: [0.75, 1.2, 0] },
  { t: 42.0, pos: GC, look: GCL },
]);

// ---------- carteles ----------
tag({ text: '¿Huella humana?', big: true, off: BIG, from: -0.4, to: koalaT - 0.3 });
tag({ text: '¡Es de un koala!', big: true, off: BIG, from: koalaT - 0.3, to: c[1] - 0.05 });
tag({ text: 'Ni al microscopio', big: true, off: BIG, from: c[1] + 0.1, to: c[2] - 0.05 });
tag({ text: 'Lazos y remolinos', big: true, off: BIG, from: c[2] + 0.05, to: casiT - 0.05 });
tag({ text: 'Casi idénticas', big: true, off: BIG, from: casiT - 0.05, to: c[3] - 0.05 });
tag({ text: 'Univ. de Adelaida', big: true, off: BIG, from: adelT - 0.7, to: compT - 0.05 });
tag({ text: 'Maciej Henneberg', at: () => T.q, off: [-100, -270], from: adelT - 0.2, to: compT + 0.1 });
tag({ text: '¿Cuál es cuál?', big: true, off: BIG, from: compT, to: c[4] - 0.05 });
tag({ text: 'No son parientes', big: true, off: BIG, from: c[4] + 0.05, to: c[5] - 0.05 });
tag({ text: '¡Lo más raro!', big: true, off: BIG, from: c[5] + 0.05, to: primT - 0.2 });
tag({ text: 'Sus primos', big: true, off: BIG, from: primT - 0.2, to: huelT - 0.8 });
tag({ text: 'Sin huellas', big: true, off: BIG, from: huelT - 0.8, to: c[6] - 0.05 });
tag({ text: '¡Dos veces!', big: true, off: BIG, from: IMPACT + 0.0, to: sepT - 0.1 }); tag({ text: 'Evolución convergente', at: () => T.p, off: [-170, -170], from: IMPACT + 0.5, to: 22.3 });
tag({ text: 'Por separado', big: true, off: BIG, from: sepT - 0.1, to: c[7] - 0.05 });
tag({ text: 'Para agarrar mejor', big: true, off: BIG, from: c[7] + 0.05, to: eucT - 0.1 });
tag({ text: 'Eucalipto', big: true, off: BIG, from: eucT - 0.1, to: c[8] - 0.05 });
tag({ text: 'Trepa', big: true, off: BIG, from: c[8] + 0.05, to: estT - 0.1 });
tag({ text: '¡Arranca hojas!', big: true, off: BIG, from: estT - 0.1, to: c[9] - 0.05 });
tag({ text: 'Escena del crimen', big: true, off: BIG, from: criT - 0.9, to: c[10] - 0.05 });
tag({ text: 'Policía', at: () => T.h, off: [-230, -240], from: polT - 0.1, to: criT - 0.9 });
tag({ text: 'Cero casos', big: true, off: BIG, from: c[10] + 0.05, to: rumT - 0.1 });
tag({ text: 'Solo un rumor', big: true, off: BIG, from: rumT - 0.1, to: c[11] - 0.05 });
tag({ text: 'Parecía humana', big: true, off: BIG, from: c[11] + 0.05, to: peroT - 0.1 });
tag({ text: '¡Era de un koala!', big: true, off: BIG, from: peroT - 0.1, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(koalaT - 0.1, 'pop', 0.5); sfx(microT, 'tap', 0.5); sfx(difT, 'pop', 0.5);
sfx(remT, 'whoosh', 0.4); sfx(casiT, 'pop', 0.5); sfx(adelT, 'pop', 0.4); sfx(distT - 0.2, 'tap', 0.5);
sfx(primT, 'pop', 0.5); sfx(cangT - 0.1, 'pop', 0.5); sfx(huelT - 0.4, 'thud', 0.5);
sfx(IMPACT, 'riser_to', 1); sfx(IMPACT, 'boom', 0.6);
sfx(agaT, 'tap', 0.4); sfx(arrT, 'puff', 0.5); sfx(arrT + 0.9, 'tap', 0.4);
sfx(polT, 'pop', 0.5); sfx(c[10] + 0.1, 'thud', 0.5); sfx(rumT, 'pop', 0.4); sfx(peroT, 'pop', 0.5);

k.follow(t => t < c[1] ? V(0, 1.4, 0) : t < c[4] ? V(LX, 1.4, 0) : t < c[7] ? V(TX, 2.0, 0) : t < c[9] ? V(EX + 0.4, 2.2, 0) : V(0, 1.4, 0));
k.run(t => {
  poseCrime(t); poseSci(t); poseHands(t); poseTree(t); poseEuca(t);
  tape.rotation.z = 0.012 * Math.sin(t * 1.3); tape.position.y = 1.1 + 0.015 * Math.sin(t * 1.7);

});
