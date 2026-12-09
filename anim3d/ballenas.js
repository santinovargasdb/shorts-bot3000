// Episodio: la ballena jorobada que se subió una foca al pecho para salvarla de diez orcas (Antártida, 2009) y el
// estudio de 115 encuentros entre jorobadas y orcas (canal En 60 Segundos, lote 4, variante "compartir").
// Decorados lado a lado en x:
//   A (x = 0)   MAR ANTÁRTICO EN CORTE: témpanos, la foca, las orcas, la jorobada y el barco del científico.
//   B (x = 40)  CABINA DEL BARCO: el tablero con las 115 fichas del estudio y las fotos de las presas.
//   C (x = 80)  CALLE: el vecino que le grita al ladrón (la analogía).
//   D (x = 120) MAR ABIERTO: orcas contra una cría de jorobada; otra jorobada acude al oírlas y salva a un lobo marino.
// La narración trae 1,8 s de silencio al final (cola de "compartir", la pone narrar): ahí va el cartel "Mandáselo…".
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, lamp } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('ballenas', { sky: [[0, '#6fa8de'], [0.5, '#c4e2f4'], [1, '#eef7fb']] });
const { scene, c, at, END, sfx, tag, timing } = k;
const VOZ = timing.words[timing.words.length - 1].end + 0.12;         // fin de la voz: después, el cartel de compartir
const WL = 0, FLOOR = -4.4, ZF = 1.5, BX = 40, CX = 80, DX = 120;
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const v3 = () => new THREE.Vector3();

// ---------- tiempos (todo cuelga de la voz) ----------
const pechoT = at('pecho'), diezT = at('diez');
const especieT = at('especie', c[1]);
const olaT = at('ola', c[2]), tirT = at('tirarla', c[2]), tempT = at('tempano', c[2]);
const cientT = at('cientifico', c[3]), barcoT = at('barco', c[3]), esoT = at('eso', c[3]);
const panzaT = at('panza', c[4]), foca5T = at('foca', c[4]), pecho5T = at('pecho', c[4]);
const acercanT = at('acercan', c[5]), levT = at('levanta', c[5]);
const chorT = at('chorrea', c[6]), arrT = at('arrastra', c[6]), bordeT = at('borde', c[6]);
const empT = at('empuja', c[7]), aletaT = at('aleta', c[7]), medioT = at('medio', c[7]);
const escT = at('escapa', c[8]), otroT = at('otro', c[8]);
const estT = at('estudio', c[9]), cientoT = at('ciento', c[9]), encT = at('encuentros', c[9]);
const v11 = at('y', c[10]), nueveT = at('nueve', c[10]), jorT = at('jorobada', c[10]), focasT = at('focas', c[10]), lobosT = at('lobos', c[10]), marsT = at('marsopas', c[10]);
const hacenT = at('hacen', c[11]), discT = at('discute', c[11]);
const cazanT = at('cazan', c[12]), criasT = at('crias', c[12]), acudenT = at('acuden', c[12]), oyenT = at('oyen', c[12]), sinT = at('sin', c[12]);
const vecT = at('vecino', c[13]), gritaT = at('grita', c[13]), aunqT = at('aunque', c[13]), casaT = at('casa', c[13]);
const salvT = at('salvan', c[14]), bondT = at('bondad', c[14]), nadieT = at('nadie', c[14]);
const antT = at('antartida', c[15]);
const temp17T = at('tempano', c[16]), ball17T = at('ballena', c[16]);

// ---------- piezas ----------
function ell(parent, color, a, b, cc, x, y, z, w = 0.016) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), color.isMaterial ? color : flat(color));
  m.scale.set(a, b, cc); m.position.set(x, y, z); m.castShadow = true;
  if (w) { const h = new THREE.Mesh(m.geometry, HULL); h.scale.set((a + w) / a, (b + w) / b, (cc + w) / cc); m.add(h); }
  parent.add(m); return m;
}
function disc(r, color, z = 0) { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 24), color.isMaterial ? color : basic(color)); d.position.z = z; return d; }
function arcM(r, tube, up) { const a = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 6, 18, PI), INK); if (!up) a.rotation.z = PI; const g = new THREE.Group(); g.add(a); return g; }
function canvasT(w, h, draw, rx = 1, ry = 1) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const WHITE = basic(0xffffff);
/** Ojo de caricatura (blanco con pupila) mirando hacia +z del grupo; se le cambia la escala para parpadear. */
function cartoonEye(parent, r, x, y, z, side) {
  const g = new THREE.Group(); g.position.set(x, y, z); if (side < 0) g.rotation.y = PI; parent.add(g);
  const round = new THREE.Group(); round.add(disc(r, 0x1e1428), disc(r * 0.84, WHITE, 0.002)); const pupil = disc(r * 0.46, 0x1e1428, 0.004); round.add(pupil);
  const shine = disc(r * 0.16, WHITE, 0.003); shine.position.set(r * 0.16, r * 0.18, 0.002); pupil.add(shine); g.add(round);
  const brow = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.2, r * 0.42), INK); brow.position.set(0, r * 1.25, 0.006); g.add(brow);
  const joy = arcM(r * 0.7, r * 0.2, true); joy.position.y = -r * 0.2; joy.position.z = 0.006; g.add(joy);
  return { g, round, pupil, brow, joy };
}
function setEye(e, mood, blink, t, ph = 0) {
  const happy = mood === 'happy';
  e.round.visible = !happy; e.joy.visible = happy;
  const big = mood === 'surprised' || mood === 'scared' ? 1.18 : 1;
  e.round.scale.set(big, big * Math.max(1 - 0.92 * blink, 0.08), 1);
  e.pupil.position.set(0.01 * Math.sin(t * 0.9 + ph), 0.008 * Math.sin(t * 1.3 + ph), 0.004);
  e.brow.visible = mood !== 'happy';
  e.brow.rotation.z = mood === 'angry' ? -0.45 : mood === 'worried' || mood === 'scared' ? 0.35 : 0.05;
  e.brow.position.y = (mood === 'surprised' || mood === 'scared' ? 1.55 : 1.25) * e.round.children[0].geometry.parameters.radius;
}

// =====================================================================================
// LA JOROBADA: lomo gris azulado, panza blanca con surcos, aletas largas blancas con bultos
// (grupo: root = posición y giro; tilt = cabeceo; body = rolido, para poder ponerse panza arriba)
// =====================================================================================
const grooves = canvasT(512, 256, (g, w, h) => { g.fillStyle = '#eef3f5'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,70,90,0.55)'; g.lineWidth = 6;
  for (let i = 0; i < 9; i++) { const y = 20 + i * (h - 40) / 8; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.35, y + 6, w * 0.7, y - 4, w, y); g.stroke(); } });
function makeWhale({ s = 1, back: col = 0x3f4c63, belly = 0xeef3f5 } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const tilt = new THREE.Group(); root.add(tilt); tilt.scale.setScalar(s);
  const body = new THREE.Group(); tilt.add(body);
  ell(body, col, 1.55, 0.56, 0.6, 0, 0, 0, 0.03);                                         // cuerpo
  ell(body, col, 0.8, 0.45, 0.5, 1.2, -0.02, 0, 0.03);                                    // cabeza
  const bm = new THREE.MeshLambertMaterial({ map: grooves, color: belly });
  ell(body, bm, 1.45, 0.4, 0.52, 0.35, -0.22, 0, 0.02);                                   // panza con surcos
  ell(body, bm, 0.78, 0.24, 0.44, 1.25, -0.24, 0, 0.02);                                  // mandíbula
  for (let i = 0; i < 7; i++) { const x = 1.25 + i * 0.1, y = 0.45 * Math.sqrt(Math.max(0, 1 - ((x - 1.2) / 0.8) ** 2)) - 0.03; ell(body, 0x56637a, 0.045, 0.04, 0.045, x, y, (i % 2 ? 0.07 : -0.07), 0.01); }
  // boca: línea curva a cada lado
  for (const sd of [-1, 1]) {
    const pts = [[0.55, -0.12], [0.9, -0.1], [1.4, -0.08], [1.85, -0.12]].map(([x, y]) => V(x, y, sd * (0.42 * Math.sqrt(Math.max(0.05, 1 - ((x - 1.2) / 0.82) ** 2)) + 0.03)));
    body.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.016, 6), INK));
  }
  const eyes = [-1, 1].map(sd => cartoonEye(body, 0.085, 0.92, 0.04, sd * 0.47, sd));
  eyes.forEach((e, i) => { e.g.rotation.y = (i ? 0 : PI) + (i ? -0.25 : 0.25); });
  // aletas pectorales: largas, blancas, con bultos y percebes
  const flips = [-1, 1].map(sd => {
    const p = new THREE.Group(); p.position.set(0.72, -0.3, sd * 0.52); body.add(p);
    const f = ell(p, 0xe9eef1, 0.95, 0.07, 0.2, -0.85, 0, 0, 0.022);
    for (let i = 0; i < 6; i++) ell(p, 0xe9eef1, 0.05, 0.05, 0.05, -0.15 - i * 0.28, 0.0, sd * 0.17 * Math.sqrt(1 - ((i * 0.28 + 0.15 - 0.85) / 0.95) ** 2), 0.01);
    for (const [x, z] of [[-0.5, 0.05], [-1.2, -0.05], [-0.9, 0.08]]) ell(p, 0x9a9aa0, 0.04, 0.035, 0.04, x, 0.06, sd * z, 0.008);
    p.rotation.y = sd * -0.35; return { p, sd };
  });
  ell(body, col, 0.2, 0.12, 0.05, -0.95, 0.56, 0, 0.012).rotation.z = 0.5;               // aleta dorsal chica
  ell(body, col, 0.85, 0.3, 0.27, -1.75, 0.04, 0, 0.022);                                  // pedúnculo
  const fluke = new THREE.Group(); fluke.position.set(-2.4, 0.06, 0); body.add(fluke);
  for (const sd of [-1, 1]) { const m = ell(fluke, col, 0.3, 0.045, 0.5, -0.12, 0, sd * 0.38, 0.016); m.rotation.y = sd * 0.55; const u = ell(fluke, 0xdfe5ea, 0.24, 0.02, 0.38, -0.12, -0.03, sd * 0.36, 0); u.rotation.y = sd * 0.55; }
  const wp = v3();
  return {
    root, tilt, body, eyes, flips, fluke, s,
    show(v) { root.visible = v; },
    pt: (x, y, z, out = v3()) => { root.updateMatrixWorld(true); return body.localToWorld(out.set(x, y, z)); },
    headPos(out = v3()) { root.updateMatrixWorld(true); return body.localToWorld(out.set(1.25, 0.15, 0)); },
    pose({ x, y, z, yaw = 0, pitch = 0, roll = 0, mood = 'neutral', blink = 0, t = 0, swim = 0.3, flipUp = 0, ph = 0 }) {
      root.position.set(x, y, z); root.rotation.set(0, yaw, 0);
      tilt.rotation.set(0, 0, pitch + 0.04 * Math.sin(t * 1.1 + ph)); body.rotation.set(roll, 0, 0);
      fluke.rotation.z = (0.18 + 0.4 * swim) * Math.sin(t * (1.6 + 3 * swim) + ph);
      flips.forEach(({ p, sd }, i) => { p.rotation.z = -0.75 + 0.12 * Math.sin(t * 1.3 + ph + i) + (sd > 0 ? flipUp : 0) * 1.9; p.rotation.x = sd * (0.15 + 0.1 * Math.sin(t * 1.1 + i)); });
      eyes.forEach((e, i) => setEye(e, mood, blink, t, ph + i));
    },
  };
}

// =====================================================================================
// ORCA: negra con panza y mancha del ojo blancas, aleta dorsal alta, ojo de caricatura con ceja de mala
// =====================================================================================
function makeOrca({ s = 1 } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body); body.scale.setScalar(s);
  ell(body, 0x1d1f26, 0.95, 0.32, 0.33, 0, 0, 0, 0.022);
  ell(body, 0xf4f6f8, 0.72, 0.18, 0.26, 0.15, -0.15, 0, 0);
  ell(body, 0xf4f6f8, 0.22, 0.09, 0.05, 0.5, 0.11, 0.26, 0).rotation.z = 0.25;          // mancha del ojo
  ell(body, 0xf4f6f8, 0.22, 0.09, 0.05, 0.5, 0.11, -0.26, 0).rotation.z = 0.25;
  ell(body, 0xa7aab5, 0.25, 0.08, 0.2, -0.3, 0.25, 0, 0);                                // montura gris
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.75, 4), flat(0x1d1f26)); outlined(dorsal, 0.02); dorsal.scale.z = 0.3; dorsal.position.set(-0.05, 0.58, 0); dorsal.rotation.z = 0.28; body.add(dorsal);
  for (const sd of [-1, 1]) ell(body, 0x1d1f26, 0.2, 0.05, 0.12, 0.35, -0.22, sd * 0.3, 0.012).rotation.set(sd * 0.5, 0, -0.4);
  const fluke = new THREE.Group(); fluke.position.set(-0.95, 0.03, 0); body.add(fluke);
  for (const sd of [-1, 1]) ell(fluke, 0x1d1f26, 0.17, 0.03, 0.26, -0.08, 0, sd * 0.2, 0.012).rotation.y = sd * 0.5;
  const eyes = [-1, 1].map(sd => cartoonEye(body, 0.055, 0.68, 0.01, sd * 0.27, sd));
  eyes.forEach((e, i) => { e.g.rotation.y = (i ? 0 : PI) + (i ? -0.35 : 0.35); });
  for (const sd of [-1, 1]) { const m = arcM(0.07, 0.012, false); m.position.set(0.82, -0.1, sd * 0.22); m.rotation.y = sd > 0 ? -0.5 : PI + 0.5; m.scale.set(1.4, 0.6, 1); body.add(m); }
  return {
    root, body, fluke,
    headPos: (out = v3()) => { root.updateMatrixWorld(true); return body.localToWorld(out.set(0.7, 0.2, 0)); },
    pose({ x, y, z, yaw = 0, pitch = 0, roll = 0, t = 0, ph = 0, swim = 0.6, mood = 'angry' }) {
      root.position.set(x, y, z); root.rotation.set(0, yaw, 0);
      body.rotation.set(roll, 0, pitch + 0.05 * Math.sin(t * 3 + ph));
      fluke.rotation.z = (0.2 + 0.4 * swim) * Math.sin(t * (3 + 5 * swim) + ph);
      eyes.forEach((e, i) => setEye(e, mood, blinkAt(t, ph + i * 0.1), t, ph));
    },
  };
}

// =====================================================================================
// FOCA de Weddell (gris con manchas) y LOBO MARINO (marrón, con orejitas)
// =====================================================================================
const spots = (base, dot) => canvasT(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(4); g.fillStyle = dot;
  for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 12, 4 + r() * 8, r() * 3, 0, 7); g.fill(); } });
function makeSeal({ base = '#8a95a3', dot = '#5d6776', face = 0xb7c0cb, ears = false, s = 1 } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body); body.scale.setScalar(s);
  const fm = new THREE.MeshLambertMaterial({ map: spots(base, dot) });
  ell(body, fm, 0.46, 0.2, 0.22, 0, 0, 0, 0.018);
  ell(body, face, 0.3, 0.1, 0.16, 0.05, -0.1, 0, 0);
  ell(body, fm, 0.16, 0.1, 0.13, -0.46, -0.02, 0, 0.014);
  const hind = [-1, 1].map(sd => { const m = ell(body, 0x4d5563, 0.12, 0.025, 0.08, -0.62, -0.02, sd * 0.07, 0.01); m.rotation.y = sd * 0.5; return m; });
  const fore = [-1, 1].map(sd => { const m = ell(body, 0x4d5563, 0.11, 0.03, 0.06, 0.2, -0.14, sd * 0.2, 0.01); m.rotation.x = sd * 0.6; return m; });
  const head = new THREE.Group(); head.position.set(0.44, 0.1, 0); body.add(head);
  ell(head, fm, 0.18, 0.16, 0.17, 0, 0, 0, 0.018);
  ell(head, face, 0.1, 0.075, 0.08, 0, -0.06, 0.13, 0.01);
  ell(head, 0x24160f, 0.035, 0.024, 0.02, 0, -0.025, 0.205, 0.006);
  if (ears) for (const sd of [-1, 1]) ell(head, 0x4d3524, 0.025, 0.045, 0.02, sd * 0.13, 0.13, -0.03, 0.008);
  for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.007), INK); w.geometry.translate(sd * 0.065, 0, 0);
    w.position.set(sd * 0.06, -0.06 - j * 0.016, 0.19); w.rotation.z = sd * (0.18 - j * 0.16); head.add(w);
  }
  const eyes = [-1, 1].map(sd => { const e = cartoonEye(head, 0.05, sd * 0.075, 0.035, 0.145, 1); e.g.rotation.y = sd * 0.35; return e; });
  const mouth = { smile: arcM(0.025, 0.008, false), o: (() => { const g = new THREE.Group(); g.add(disc(0.026, 0x1e1428), disc(0.019, basic(0x5a1a22), 0.002)); g.scale.y = 1.3; return g; })() };
  for (const m of Object.values(mouth)) { m.position.set(0, -0.11, 0.165); m.rotation.x = 0.3; head.add(m); }
  const lk = v3();
  return {
    root, body, head,
    headPos: (out = v3()) => head.getWorldPosition(out),
    pose({ x, y, z, yaw = 0, pitch = 0, roll = 0, t = 0, ph = 0, mood = 'neutral', look = null, swim = 0 }) {
      root.position.set(x, y, z); root.rotation.set(0, yaw, 0); body.rotation.set(roll, 0, pitch); root.updateMatrixWorld(true);
      head.rotation.set(0, 0, 0); head.lookAt(look || lk.set(x * 0.7, y + 0.6, z + 9)); head.rotateZ(0.08 * Math.sin(t * 1.7 + ph));
      hind.forEach((m, i) => { m.rotation.z = (0.15 + 0.5 * swim) * Math.sin(t * (3 + 6 * swim) + i * 1.5 + ph); });
      fore.forEach((m, i) => { m.rotation.z = -0.3 + 0.3 * Math.sin(t * (2 + 5 * swim) + i + ph); });
      eyes.forEach((e, i) => setEye(e, mood, blinkAt(t, ph + i * 0.05), t, ph));
      mouth.o.visible = mood === 'scared' || mood === 'surprised'; mouth.smile.visible = !mouth.o.visible; mouth.smile.scale.setScalar(mood === 'happy' ? 1.3 : 1);
    },
  };
}

// =====================================================================================
// MAR EN CORTE (copiado del episodio de las nutrias: frente del agua con ondas, fondo, superficie)
// =====================================================================================
function strip(color, opacity, z, x0, x1, n, order) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((n + 1) * 6); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const idx = []; for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = order; m.frustumCulled = false; scene.add(m);
  return (top, bot) => { for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); pos.set([x, top(x), z, x, bot(x), z], i * 6); } geo.attributes.position.needsUpdate = true; };
}
const wave = (x, t) => WL + 0.05 * Math.sin(x * 1.7 + t * 2.1) + 0.028 * Math.sin(x * 3.9 - t * 2.7);
const slope = (x, t) => 0.05 * 1.7 * Math.cos(x * 1.7 + t * 2.1) + 0.028 * 3.9 * Math.cos(x * 3.9 - t * 2.7);
const fronts = [];
function sea(cx, { top = '#5fb4d6', deep = ['#4fa7cf', '#2a76a6', '#174a78'], tint = 0x2b8fc7, far = 22, sand = '#c8c4b4' } = {}) {
  const wallTex = canvasT(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); deep.forEach((col, i) => gr.addColorStop(i / (deep.length - 1), col)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(cx + 3); g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const x = r() * w; g.lineWidth = 14 + r() * 20; g.beginPath(); g.moveTo(x, -10); g.lineTo(x - 90, h + 10); g.stroke(); }
  }, 4, 1);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(30, WL - FLOOR + 0.6), new THREE.MeshBasicMaterial({ map: wallTex })); m.position.set(cx, (WL + FLOOR) / 2 - 0.3, -8); scene.add(m); }
  const sandTex = canvasT(512, 512, (g, w, h) => { g.fillStyle = sand; g.fillRect(0, 0, w, h); const r = rng(9);
    for (let i = 0; i < 800; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,90,110,0.3)' : 'rgba(255,255,255,0.35)'; g.fillRect(r() * w, r() * h, 3 + r() * 4, 3 + r() * 4); } }, 8, 3);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), new THREE.MeshLambertMaterial({ map: sandTex, color: 0x9fb8c8 })); m.rotation.x = -PI / 2; m.position.set(cx, FLOOR, -3); scene.add(m); }
  const topTex = canvasT(256, 256, (g, w, h) => { g.fillStyle = top; g.fillRect(0, 0, w, h); const r = rng(cx + 2); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 5;
    for (let i = 0; i < 24; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 8, x + 40, y); g.stroke(); } }, 16, 10);
  const len = far + ZF;
  const topM = new THREE.Mesh(new THREE.PlaneGeometry(40, len), new THREE.MeshBasicMaterial({ map: topTex, transparent: true, opacity: 0.94, depthWrite: true }));
  topM.rotation.x = -PI / 2; topM.position.set(cx, WL - 0.03, ZF - len / 2); scene.add(topM);
  const f = { cx, topTex, tint: strip(tint, 0.4, ZF, cx - 11, cx + 11, 220, 2), hi: strip(0xd9f6ff, 0.9, ZF + 0.01, cx - 11, cx + 11, 220, 3), line: strip(0x1e1428, 1, ZF + 0.02, cx - 11, cx + 11, 220, 4) };
  fronts.push(f); return f;
}
sea(0, { top: '#86bcd2', deep: ['#5f9fc2', '#2f6690', '#173b5e'], tint: 0x3a7fb0, far: 18 });
sea(DX, { top: '#5fb4d6', deep: ['#4fa7cf', '#2a76a6', '#174a78'], tint: 0x2b8fc7, far: 22, sand: '#d9c48e' });

// --- A: montañas nevadas, témpanos, icebergs, nieve que cae, el barco ---
picture(scene, 36, 15, 0, WL + 5.0, -17, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6fa8de'); gr.addColorStop(0.6, '#c4e2f4'); gr.addColorStop(1, '#eef7fb'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const r = rng(77);
  for (const [col, base, amp] of [['#b7cbe0', 0.76, 0.12], ['#9db6cf', 0.85, 0.08]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); let x = 0; const peaks = []; while (x < W) { const pk = 90 + r() * 120, py = H * (base - amp * (0.5 + r() * 0.5)); g.lineTo(x + pk / 2, py); g.lineTo(x + pk, H * base); peaks.push([x + pk / 2, py, pk]); x += pk; } g.lineTo(W, H); g.fill();
    g.fillStyle = '#ffffff'; for (const [px, py, pk] of peaks) { const d = (H * base - py) * 0.3; g.beginPath(); g.moveTo(px, py); g.lineTo(px - pk * 0.15, py + d); g.lineTo(px, py + d * 0.7); g.lineTo(px + pk * 0.15, py + d); g.fill(); } }
}, 1024);
for (const [x, y, s] of [[-6, 7.5, 1.4], [-1, 8.8, 1.1], [4, 7.8, 1.5], [8.5, 9.2, 1.1]]) k.cloud(x, y, -19, s);
k.birds([[0, 4.2, 0], [0, 4.9, 4], [0, 3.8, 8.5]], -7);
function floe(x, z, w, d, h) {
  const g = new THREE.Group(); g.position.set(x, WL, z); scene.add(g);
  block(g, 0xd6ecf7, -w / 2, w / 2, -0.25, h, d / 2, -d / 2, 0.024); block(g, 0xffffff, -w / 2 + 0.05, w / 2 - 0.1, h, h + 0.05, d / 2 - 0.05, -d / 2 + 0.1, 0.014);
  return g;
}
function berg(x, z, w, h) {
  const g = new THREE.Group(); g.position.set(x, WL, z); scene.add(g);
  for (const [dx, sc, hh] of [[0, 1, 1], [-w * 0.32, 0.6, 0.65], [w * 0.3, 0.5, 0.5]]) {
    const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(w * 0.4 * sc, h * 1.8 * hh, 5), flat(0xe4f3fb)), 0.03); m.position.set(dx, h * 0.9 * hh - 0.2, 0); m.rotation.y = dx; g.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(w * 0.14 * sc, h * 0.6 * hh, 5), flat(0xffffff)); cap.position.set(dx, h * 1.5 * hh - 0.2, 0.01); cap.rotation.y = dx; g.add(cap);
  }
  return g;
}
const F0 = floe(-0.55, 0.4, 1.5, 1.0, 0.22);                 // el témpano de la foca
const F1 = floe(-2.7, 0.2, 1.3, 0.9, 0.2);                   // el témpano donde escapa
const bergs = [berg(3.6, -4.5, 2.0, 0.8), berg(-3.4, -5.5, 2.4, 1.0), berg(6.5, -7, 2.6, 1.1), floe(1.9, -2.6, 1.6, 0.9, 0.18), floe(-5.8, -2.2, 1.4, 0.8, 0.16)];
const snowA = Array.from({ length: 50 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022 + (i % 3) * 0.008, 8, 6), basic(0xffffff)); scene.add(m); return { m, x0: lerp(-6.5, 4, (i * 0.618) % 1), z: lerp(-3, 1.3, (i * 0.37) % 1), sp: 0.3 + (i % 5) * 0.06, ph: i * 0.53 }; });
// el barco del científico
const BOAT = V(-4.9, WL, -0.6);
const boat = new THREE.Group(); boat.position.copy(BOAT); scene.add(boat);
block(boat, 0xc8443a, -1.25, 1.25, -0.3, 0.32, 0.55, -0.55, 0.03); block(boat, 0xf4efe6, -1.3, 1.3, 0.32, 0.4, 0.58, -0.58, 0.02);
block(boat, 0xf4efe6, -1.0, -0.1, 0.4, 1.35, 0.4, -0.45, 0.025); block(boat, 0x3a3f4d, -1.05, -0.05, 1.35, 1.45, 0.45, -0.5, 0.02);
for (const x of [-0.8, -0.35]) { block(boat, 0x9fd0ea, x - 0.15, x + 0.15, 0.85, 1.12, 0.42, 0.4, 0.012); }
block(boat, 0x3a3f4d, -0.62, -0.56, 1.45, 2.6, 0.04, -0.04, 0.012);
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.24), basic(0xffd23a)); fl.position.set(-0.38, 2.45, 0.05); boat.add(fl); }
for (let x = 0.0; x <= 1.2; x += 0.2) block(boat, 0xf4efe6, x - 0.02, x + 0.02, 0.4, 0.72, 0.52, 0.48, 0.008);
block(boat, 0xf4efe6, -0.02, 1.25, 0.7, 0.74, 0.53, 0.47, 0.008);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 20), flat(0xf08a24)), 0.012); ring.position.set(0.9, 0.05, 0.57); boat.add(ring); }
const sci = makeToon({ shirt: 0xf08a24, hair: 0x6b4a2a, mustache: true, detail: ['collar', 'buttons'], trim: 0xf4f1e8 }); scene.add(sci.root);
const binos = new THREE.Group(); scene.add(binos);
for (const sd of [-1, 1]) { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.16, 12), flat(0x23262d)), 0.01); m.rotation.x = PI / 2; m.position.x = sd * 0.055; binos.add(m); }

// --- B: CABINA (pared lisa arriba, madera abajo, tablero con las 115 fichas, ojos de buey) ---
surface(scene, tex.planks({ base: '#a8743f', line: '#7a5027', seed: 3 }, 10, 7), 30, 20, BX, 0.001, 0, true);
picture(scene, 30, 8, BX, 4.4 + 0.4, -1.62, (g, W, H) => { g.fillStyle = '#dfe9ef'; g.fillRect(0, 0, W, H); });
surface(scene, tex.planks({ base: '#c08a54', line: '#8f5f33', seed: 9, n: 10 }, 12, 1), 30, 2.0, BX, 1.0, -1.6);
picture(scene, 30, 0.12, BX, 2.04, -1.59, (g, W, H) => { g.fillStyle = '#7a5027'; g.fillRect(0, 0, W, H); });
for (const x of [BX - 2.6, BX + 3.4]) picture(scene, 0.9, 0.9, x, 2.75, -1.58, (g, W, H) => { g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, H / 2, W / 2, 0, 7); g.fill(); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 8, 0, 7); g.fill();
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 30, 0, 7); g.fill(); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fd0ea'); gr.addColorStop(0.55, '#cfeaf7'); gr.addColorStop(0.56, '#3f86b8'); gr.addColorStop(1, '#2a5f8a'); g.fillStyle = gr; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 36, 0, 7); g.fill(); });
const BOARD = V(BX + 0.55, 2.3, -1.52), BW = 2.9, BH = 1.75;
picture(scene, BW + 0.16, BH + 0.16, BOARD.x, BOARD.y, BOARD.z - 0.01, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#8f5f33'; g.fillRect(6, 6, W - 12, H - 12); g.fillStyle = '#c99a62'; g.fillRect(16, 16, W - 32, H - 32);
  const r = rng(3); for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,80,40,0.25)' : 'rgba(255,240,210,0.25)'; g.fillRect(r() * W, r() * H, 3, 3); } }, 512);
const COLS = 15, ROWS = 8, NC = 115, CW = 0.16;
const cardGeo = new THREE.PlaneGeometry(CW, CW * 0.82);
const cards = new THREE.InstancedMesh(cardGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), NC); scene.add(cards);
const cardEdge = new THREE.InstancedMesh(new THREE.PlaneGeometry(CW + 0.024, CW * 0.82 + 0.024), new THREE.MeshBasicMaterial({ color: 0x1e1428 }), NC); scene.add(cardEdge);
const cardPos = [], cardKind = [];
{ const r = rng(12), idx = Array.from({ length: NC }, (_, i) => i).sort(() => r() - 0.5), blue = new Set(idx.slice(0, 13));
  for (let i = 0; i < NC; i++) { const col = i % COLS, row = Math.floor(i / COLS); cardPos.push(V(BOARD.x - BW / 2 + 0.2 + col * ((BW - 0.4) / (COLS - 1)), BOARD.y + BH / 2 - 0.2 - row * ((BH - 0.4) / (ROWS - 1)), BOARD.z + 0.02)); cardKind.push(blue.has(i)); } }
const cm = new THREE.Matrix4(), cq = new THREE.Quaternion(), cs = V(1, 1, 1), cp = v3(), Yax = V(0, 1, 0), Zax = V(0, 0, 1);
const C_WHITE = new THREE.Color(0xf7f3e8), C_ORANGE = new THREE.Color(0xf08a24), C_BLUE = new THREE.Color(0x4f86d0);
// fotos de las presas: foca, lobo marino, marsopa (dibujos)
function photo(draw, label) {
  return picture(scene, 0.95, 1.08, 0, 0, 0, (g, W, H) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
    const gr = g.createLinearGradient(0, 24, 0, H * 0.76); gr.addColorStop(0, '#8fcbe6'); gr.addColorStop(1, '#2f6f9a'); g.fillStyle = gr; g.fillRect(24, 24, W - 48, H * 0.74);
    g.save(); g.translate(W / 2, H * 0.43); draw(g); g.restore();
    g.fillStyle = '#1e1428'; g.font = '800 50px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, W / 2, H * 0.89);
    g.fillStyle = '#d63c3c'; g.beginPath(); g.arc(W / 2, 22, 14, 0, 7); g.fill();
  }, 400);
}
const eyeDraw = (g, x, y, r) => { g.fillStyle = '#1e1428'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + r * 0.3, y - r * 0.3, r * 0.3, 0, 7); g.fill(); };
const animalDraw = (body, belly, ears) => g => { g.lineWidth = 9; g.strokeStyle = '#1e1428';
  g.fillStyle = body; g.beginPath(); g.ellipse(-20, 20, 120, 52, -0.15, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(95, -25, 52, 46, 0, 0, 7); g.fill(); g.stroke();
  if (ears) { g.beginPath(); g.ellipse(70, -68, 10, 16, -0.4, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = belly; g.beginPath(); g.ellipse(118, -12, 22, 16, 0, 0, 7); g.fill(); eyeDraw(g, 92, -36, 11); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(136, -18, 7, 0, 7); g.fill();
  g.fillStyle = body; g.beginPath(); g.moveTo(-130, 30); g.lineTo(-175, 0); g.lineTo(-170, 60); g.closePath(); g.fill(); g.stroke(); };
const porpDraw = g => { g.lineWidth = 9; g.strokeStyle = '#1e1428'; g.fillStyle = '#6d7a8c'; g.beginPath(); g.ellipse(0, 10, 140, 48, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#e6ebf0'; g.beginPath(); g.ellipse(10, 34, 100, 20, 0, 0, 7); g.fill();
  g.fillStyle = '#6d7a8c'; g.beginPath(); g.moveTo(-10, -32); g.lineTo(20, -80); g.lineTo(40, -36); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-135, 10); g.lineTo(-180, -25); g.lineTo(-175, 45); g.closePath(); g.fill(); g.stroke(); eyeDraw(g, 95, -2, 10); };
const photos = [photo(animalDraw('#8a95a3', '#c7ced8', false), 'FOCA'), photo(animalDraw('#8a5a36', '#c49a70', true), 'LOBO MARINO'), photo(porpDraw, 'MARSOPA')];
const PHX = [BOARD.x - 0.95, BOARD.x + 0.05, BOARD.x + 1.05];
const sci2 = makeToon({ shirt: 0x3b6fb0, hair: 0x23262d, detail: ['collar', 'belt'], trim: 0xf4f1e8 }); scene.add(sci2.root);
const lampB = new THREE.Group(); lampB.position.set(BX - 1.2, 3.9, -0.4); scene.add(lampB);
{ const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.25, 16, 1, true), flat(0x3f8f6b, { side: THREE.DoubleSide })), 0.014); lampB.add(sh); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), basic(0xfff1b8)); bulb.position.y = -0.1; lampB.add(bulb);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.2, 6), INK); cord.position.y = 0.7; lampB.add(cord); }
block(scene, 0x7a4b2a, BX - 2.4, BX - 1.4, 0, 0.78, 0.2, -0.5);                       // mesa con mapa y taza
block(scene, 0x9a6638, BX - 2.45, BX - 1.35, 0.78, 0.84, 0.25, -0.55);
picture(scene, 0.6, 0.4, BX - 1.9, 0.86, -0.15, (g, W, H) => { g.fillStyle = '#f3e7c4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7a5027'; g.lineWidth = 4; g.strokeRect(4, 4, W - 8, H - 8); g.fillStyle = '#9fd0ea'; g.fillRect(14, 14, W - 28, H - 28); g.fillStyle = '#e9f2f5'; g.beginPath(); g.ellipse(W * 0.5, H * 0.55, W * 0.25, H * 0.22, 0.3, 0, 7); g.fill(); }).rotation.x = -PI / 2;

// --- C: CALLE (la analogía) ---
surface(scene, tex.cobble({}, 15, 10), 30, 20, CX, 0, 0, true);
facade(scene, CX - 5.2, CX - 0.5, 3.4, -1.6, { wall: '#f1dcb4', shutter: '#3f6ea8', awning: '#c8443a', seed: 2 });
facade(scene, CX - 0.5, CX + 3.1, 3.0, -1.6, { wall: '#cfe3c8', shutter: '#a8504a', awning: '#3f8f6b', seed: 5 });
facade(scene, CX + 3.1, CX + 6.5, 3.5, -1.6, { wall: '#e3cfe6', shutter: '#4f8f6b', awning: '#3f6ea8', seed: 7 });
for (const x of [CX - 4.5, CX + 2.4]) lamp(scene, x, -0.9);
k.tree(CX - 3.2, -1.2, { h: 2.4, leaf: 0x6dbb58 }); k.tree(CX + 4.6, -1.1, { h: 2.6 });
for (const [x, y, s] of [[CX - 3, 5.6, 1], [CX + 2.5, 6.4, 0.9]]) k.cloud(x, y, -9, s);
// puerta de la casa del robo (izquierda) y su número
block(scene, 0x7a4b2a, CX - 1.45, CX - 0.75, 0, 1.6, -1.45, -1.55, 0.018);
const door = new THREE.Group(); door.position.set(CX - 1.42, 0, -1.4); scene.add(door); block(door, 0xa8504a, 0, 0.64, 0, 1.55, 0.03, -0.03, 0.018);
{ const kn = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), basic(0xffd23a)); kn.position.set(0.54, 0.8, 0.05); door.add(kn); }
const thief = makeToon({ shirt: 0x23262d, hair: 0x23262d, detail: ['stripes'], hat: { type: 'bowler', color: 0x23262d, band: 0x15171c } }); scene.add(thief.root);
const sack = ell(scene, 0xb08a5a, 0.24, 0.27, 0.22, 0, 0, 0, 0.02);
const neighbor = makeToon({ shirt: 0x3f8f5a, hair: 0x9aa0a8, mustache: true, detail: ['apron'], trim: 0xf4f1e8 }); scene.add(neighbor.root);

// --- D: mar abierto (costa, sol) ---
for (const [dx, r, col, z] of [[-9, 6, 0x7f9d93, -21.5], [-1, 5, 0x6f9184, -21.4], [7, 7, 0x86a59a, -21.6]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 40), basic(col)); h.scale.y = 0.3; h.position.set(DX + dx, WL, z); scene.add(h); }
{ const sun = new THREE.Group(); sun.position.set(DX + 2.5, 6.5, -30); scene.add(sun); for (const [r, col, op] of [[4.2, 0xffe2a0, 0.22], [2.6, 0xffd27a, 0.35], [1.6, 0xfff0b8, 1]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: false })); m.position.z = r < 2 ? 0.02 : 0; sun.add(m); } }
for (const [x, y, s] of [[DX - 5, 7.5, 1.3], [DX + 1, 8.6, 1.1], [DX + 6, 7.2, 1.4]]) k.cloud(x, y, -19, s);
k.birds([[DX, 4.4, 1], [DX, 5.1, 6]], -7);
const rocks = rng(8); for (let i = 0; i < 10; i++) { const s = 0.2 + rocks() * 0.25; ell(scene, [0x8d8a9e, 0x7d7b8f, 0x9f9a8a][i % 3], s * 1.5, s, s, DX + lerp(-8, 8, rocks()), FLOOR + s * 0.4, lerp(-4, 0.5, rocks()), 0.018); }
const kelpD = [];
for (const [x, z] of [[DX - 6.5, -2.5], [DX - 4.2, -3.5], [DX + 5.5, -2.8], [DX + 7, -1.2], [DX - 7.5, -0.8]]) {
  const root = new THREE.Group(); root.position.set(x, FLOOR, z); scene.add(root); let p = root; const segs = [];
  for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.y = i ? 0.6 : 0; p.add(g); ell(g, 0x6f7a22, 0.025, 0.33, 0.025, 0, 0.3, 0, 0.01); const bl = ell(g, 0x8a8a2a, 0.06, 0.22, 0.014, (i % 2 ? 1 : -1) * 0.12, 0.35, 0, 0.01); bl.rotation.z = (i % 2 ? -1 : 1) * 0.7; segs.push(g); p = g; }
  kelpD.push({ segs, ph: x });
}
const fishD = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(); scene.add(g); ell(g, [0xf2a33a, 0xffd23a, 0x7fd0c8][i % 3], 0.13, 0.065, 0.045, 0, 0, 0, 0.012); const tl = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.11, 3), flat([0xf2a33a, 0xffd23a, 0x7fd0c8][i % 3])); outlined(tl, 0.01); tl.rotation.z = PI / 2; tl.position.x = -0.15; g.add(tl); return { g, tl, y: lerp(-3.5, -1.2, (i * 0.37) % 1), z: lerp(-3, -0.5, (i * 0.61) % 1), sp: 0.5 + (i % 3) * 0.2, off: i * 2.3, dir: i % 2 ? 1 : -1 }; });

// =====================================================================================
// LOS ANIMALES DE LA HISTORIA
// =====================================================================================
const W = makeWhale();                                                    // la jorobada de la Antártida (y del final)
const seal = makeSeal();
const ORC = Array.from({ length: 10 }, (_, i) => ({ o: makeOrca({ s: i < 4 ? 1 : 0.85 }), i }));
// D: mamá jorobada + cría, la jorobada que acude, orcas, lobo marino
const MOM = makeWhale({ back: 0x46536b }), CALF = makeWhale({ s: 0.45, back: 0x56637a }), W2 = makeWhale({ back: 0x3b4760 });
const ORD = Array.from({ length: 3 }, () => makeOrca());
const lion = makeSeal({ base: '#8a5a36', dot: '#6e4528', face: 0xc49a70, ears: true });

// ---------- signos, salpicones, la ola, sonido ----------
const bang = k.glyph('!', '#ffd23a', 0.5), bang2 = k.glyph('!', '#ffd23a', 0.45), qm = k.glyph('?', '#ffd23a', 0.5), qm2 = k.glyph('?', '#ffd23a', 0.45), qm3 = k.glyph('?', '#ffd23a', 0.42);
const hearts = [0, 1, 2].map(() => k.glyph('♥', '#ff6b8a', 0.28));
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.3));
const drops = Array.from({ length: 30 }, () => { const m = ell(scene, basic(0xe8fbff), 0.03, 0.045, 0.03, 0, 0, 0, 0.008); m.visible = false; return m; });
const rings = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 30), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.visible = false; m.renderOrder = 5; scene.add(m); return m; });
const sound = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40, 1, -0.9, 1.8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.visible = false; m.renderOrder = 6; scene.add(m); return m; });
const waveM = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 24, 1, false, -PI / 2, PI), new THREE.MeshBasicMaterial({ color: 0xa9dcef, transparent: true, opacity: 0.8 }));
waveM.rotation.x = -PI / 2; scene.add(waveM);
const foam = Array.from({ length: 10 }, () => { const m = ell(scene, basic(0xffffff), 0.09, 0.07, 0.09, 0, 0, 0, 0.01); m.visible = false; return m; });
const speedL = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// POSES
// =====================================================================================
const T = { s: v3(), w: v3(), sci: v3(), sci2: v3(), th: v3(), nb: v3(), mom: v3(), calf: v3(), w2: v3(), lion: v3(), o: v3(), q: v3(), q2: v3() };
const float = (x, t) => wave(x, t) - 0.04;

// --- A: la jorobada (cabeceo, rolido y altura en el tiempo) ---
const ROLL0 = panzaT - 0.15, ROLL1 = panzaT + 0.75;                  // se pone panza arriba
const LIFT0 = levT - 0.1, LIFT1 = levT + 0.9;                        // levanta el pecho
const SLIDE0 = arrT - 0.1, SLIDE1 = bordeT + 0.25;                   // la foca resbala al borde
const PUSH0 = empT - 0.15, PUSH1 = medioT + 0.25;                    // la empuja con la aleta
const LEAVE0 = escT - 0.25;                                          // la foca se va
function whaleA(t) {
  // antes de rodar: sube desde el fondo cabeza arriba; después flota panza arriba; al final descansa con la foca
  let x, y, pitch, roll = 0, swim = 0.35, flipUp = 0, mood = 'neutral';
  if (t < c[2]) { const u = prog(t, -0.5, c[2]); x = -0.15; y = lerp(-2.9, -1.95, u); pitch = lerp(0.75, 0.55, u); swim = 0.7; mood = 'angry'; }
  else if (t < ROLL0) { const u = prog(t, c[2], ROLL0); x = lerp(-0.15, -0.6, u); y = lerp(-1.95, -0.85, u); pitch = lerp(0.55, 0.05, u); swim = 0.5; mood = t > tempT ? 'surprised' : 'angry'; }
  else {
    const r = prog(t, ROLL0, ROLL1), lift = prog(t, LIFT0, LIFT1) * (1 - prog(t, medioT + 0.4, escT + 0.4));
    x = -0.6; y = lerp(-0.85, -0.14, r) + 0.42 * lift + 0.03 * Math.sin(t * 1.6); pitch = 0.05 * (1 - r) + 0.2 * lift; roll = PI * back(r) * 0.985 + 0.02;
    swim = 0.15; flipUp = win(t, PUSH0, PUSH1, 0.35); mood = t > PUSH1 + 0.2 ? 'happy' : t > LIFT0 ? 'angry' : 'neutral';
    if (t > c[15]) { y = -0.14 + 0.03 * Math.sin(t * 1.6); pitch = 0; mood = 'happy'; flipUp = 0.25 + 0.1 * Math.sin(t * 2); }
  }
  W.pose({ t, x, y, z: -0.2, yaw: 0, pitch, roll, swim, flipUp, mood, blink: blinkAt(t, 0.4), ph: 0 });
}
// punto del pecho (en coordenadas del cuerpo) donde va la foca: u = posición a lo largo
const chest = (u, out) => W.pt(u, -0.58, 0.05, out);
function sealA(t) {
  let x, y, z = 0.4, yaw = 0.15, pitch = 0, roll = 0, mood = 'scared', swim = 0, look = null;
  const fp = F0.position;
  if (t < tempT - 0.2 || (t >= c[1] && t < c[2] && false)) { x = fp.x + 0.05; y = fp.y + 0.22 + 0.2; z = fp.z; pitch = F0.rotation.z; if (t > 3.6 && t < c[2]) mood = 'worried'; }
  else if (t < tempT + 0.5) { const u = prog(t, tempT - 0.2, tempT + 0.5); x = lerp(fp.x + 0.05, fp.x - 0.75, u); y = lerp(fp.y + 0.42, WL - 0.05, u) + 0.35 * Math.sin(PI * u); z = fp.z; pitch = lerp(F0.rotation.z, -0.6, u); }
  else if (t < ROLL1 - 0.2) {                                      // nada hacia la ballena
    const u = prog(t, tempT + 0.5, ROLL1 - 0.2); x = lerp(fp.x - 0.75, -0.25, u); y = float(x, t) - 0.08; z = lerp(fp.z, 0.35, u); swim = 1; yaw = 0.2; pitch = 0.05 * Math.sin(t * 6);
  } else if (t < LEAVE0) {                                         // arriba del pecho
    let u = 0.45;
    if (t > SLIDE0) u = lerp(0.45, -0.75, prog(t, SLIDE0, SLIDE1));
    if (t > PUSH0 + 0.35) u = lerp(-0.75, 0.45, prog(t, PUSH0 + 0.35, PUSH1));
    const lift = prog(t, ROLL1 - 0.2, ROLL1 + 0.25);
    chest(u, T.q); x = T.q.x; y = lerp(float(-0.25, t), T.q.y + 0.17, lift); z = T.q.z + 0.15;
    pitch = W.tilt.rotation.z; mood = t > PUSH1 ? 'happy' : t > SLIDE0 ? 'scared' : t > pecho5T ? 'surprised' : 'scared';
  } else if (t < c[15]) {                                          // se escapa al otro témpano
    const fp1 = F1.position, u1 = prog(t, LEAVE0, LEAVE0 + 0.6), u2 = prog(t, LEAVE0 + 0.6, otroT + 0.3), u3 = prog(t, otroT + 0.3, otroT + 0.75);
    chest(0.45, T.q);
    if (u2 <= 0) { x = lerp(T.q.x, T.q.x - 0.7, u1); y = lerp(T.q.y + 0.17, WL - 0.05, u1) + 0.25 * Math.sin(PI * u1); z = T.q.z + 0.15; pitch = -0.4 * u1; }
    else if (u3 <= 0) { x = lerp(T.q.x - 0.7, fp1.x + 0.6, u2); y = float(x, t) - 0.08; z = lerp(T.q.z + 0.15, fp1.z, u2); swim = 1; yaw = PI - 0.2; }
    else { x = lerp(fp1.x + 0.6, fp1.x, u3); y = lerp(WL - 0.05, fp1.y + 0.42, u3) + 0.25 * Math.sin(PI * u3); z = fp1.z; yaw = lerp(PI - 0.2, 0.2, u3); }
    mood = 'happy';
  } else {                                                         // final: descansa en el pecho, como en un témpano
    chest(0.45, T.q); x = T.q.x; y = T.q.y + 0.17; z = T.q.z + 0.15; pitch = 0; mood = 'happy';
  }
  seal.pose({ t, x, y, z, yaw, pitch, roll, mood, swim, look, ph: 1 });
  seal.headPos(T.s);
}
function orcasA(t) {
  const cx = -0.6;
  ORC.forEach(({ o, i }) => {
    const near = i < 4, lane = near ? i : i - 4;
    let x, y, z, yaw = PI, pitch = 0, roll = 0, swim = 0.8;
    if (t < tempT + 0.4) {                                        // en fila, cargando contra el témpano (y una salta al lado)
      const u = prog(t, -1.0, tempT - 0.3);
      z = near ? [0.3, -0.5, -1.2, -1.9][lane] : -3 - lane * 0.7;
      x = lerp(near ? 5.2 + lane * 0.35 : 6.5 + lane * 0.6, near ? 1.0 + lane * 0.3 : 2.6 + lane * 0.5, u);
      y = WL - 0.18 + 0.05 * Math.sin(t * 4 + i);
      if (i === 0 && t < c[2]) { const ph = ((t + 0.25) % 1.55) / 1.55; x = 1.08 - 0.15 * ph; y = WL - 0.35 + 0.9 * Math.sin(PI * ph); pitch = lerp(0.7, -0.7, ph); z = -0.9; yaw = PI + 0.95; }
    } else if (t < LEAVE0 - 0.4) {                                // dan vueltas alrededor, cada vez más cerca
      const close = prog(t, acercanT - 0.3, acercanT + 1.2), R = lerp(2.6, 1.75, close) + (near ? 0 : 1.2), a = t * 0.55 + i * (2 * PI / 10);
      x = cx + 0.3 + R * Math.cos(a) * 1.25; z = -0.4 + R * Math.sin(a) * 0.75; y = WL - 0.15 + 0.04 * Math.sin(t * 3 + i);
      yaw = -a - PI / 2 + PI; swim = 0.7;
      if (z > 0.2) z = 0.2;
    } else {                                                      // se rinden y se van
      const u = prog(t, LEAVE0 - 0.4, LEAVE0 + 1.6), a0 = (LEAVE0 - 0.4) * 0.55 + i * (2 * PI / 10), R = 1.75 + (near ? 0 : 1.2);
      x = lerp(cx + 0.3 + R * Math.cos(a0) * 1.25, 7.5 + lane * 0.5, u); z = lerp(Math.min(-0.4 + R * Math.sin(a0) * 0.75, 0.2), -1 - lane * 0.6, u); y = WL - 0.15 - 0.4 * u; yaw = lerp(-a0 - PI / 2 + PI, 0, prog(u, 0, 0.3));
    }
    o.root.visible = t < c[9] - 0.05;
    o.pose({ t, x, y, z, yaw, pitch, roll, swim, ph: i * 0.9, mood: t > LEAVE0 - 0.4 ? 'worried' : 'angry' });
  });
}
function floesA(t) {
  const hit = tempT - 0.25, tip = Math.sin(PI * prog(t, hit, hit + 0.9)) * 0.45 * (t < hit + 0.9 ? 1 : 0);
  for (const f of [F0, F1, ...bergs]) { f.position.y = wave(f.position.x, t) - 0.03; f.rotation.z = 0.4 * slope(f.position.x, t); }
  F0.rotation.z += tip; F0.position.y += 0.15 * tip;
  { const d = prog(t, tempT + 0.6, c[4] + 0.5); F0.position.x = lerp(-0.55, 2.3, d); F0.position.z = lerp(0.4, -1.6, d); }
  // la ola de las orcas
  const wu = prog(t, olaT - 0.3, tempT), on = t > olaT - 0.4 && t < tempT + 0.5;
  waveM.visible = on; if (on) { const s = lerp(0.15, 0.38, wu) * (1 - prog(t, tempT, tempT + 0.5)); waveM.scale.set(Math.max(s, 0.01), 2.6, Math.max(s * 1.3, 0.01)); waveM.position.set(lerp(2.4, 0.1, wu), WL - 0.02, -0.6); }
  foam.forEach((m, i) => { m.visible = on && s1(i, t); if (!m.visible) return; m.position.set(waveM.position.x + 0.1 * Math.sin(t * 9 + i), WL + waveM.scale.z * 0.9 + 0.05 * Math.sin(t * 7 + i), -2.2 + i * 0.32); const kk = 1 + 0.3 * Math.sin(t * 8 + i); m.scale.set(0.09 * kk, 0.07 * kk, 0.09 * kk); });
}
const s1 = (i, t) => true;
function sci_(t) {
  // en la cubierta del barco, con los binoculares; se los saca para gritar
  const x = BOAT.x + 0.55, y = BOAT.y + 0.4 + wave(BOAT.x, t) * 0.5, z = BOAT.z + 0.1;
  const shout = prog(t, esoT - 0.35, esoT - 0.05) * (1 - prog(t, c[4] + 0.6, c[4] + 1.0));
  const look = V(x + 3, y + 0.9, 3.2), lookC = V(x + 0.4, y + 1.5, 9);
  const p = { x, y, z, face: lerp(0.9, 0.35, shout), squash: breathe(t), look: shout > 0.5 ? lookC : look,
    handL: V(x - 0.12 + 0.12 * shout, y + 1.55 - 0.45 * shout, z + 0.3), handR: shout > 0.5 ? V(x + 0.45, y + 1.95 + 0.06 * Math.sin(t * 14), z + 0.25) : V(x + 0.12, y + 1.55, z + 0.3), wL: 1, wR: 1,
    y: y + hop(t, esoT - 0.1, 0.16), ...moodAt(t, [[0, 'neutral'], [cientT + 0.4, 'surprised'], [esoT - 0.2, 'angry']]) };
  sci.root.visible = t < c[9]; if (!sci.root.visible) { binos.visible = false; return; }
  sci.pose(alive({ blink: blinkAt(t, 0.3), ...p }, t, 2)); sci.head.getWorldPosition(T.sci);
  sci.hand(0, binos.position); binos.position.y += 0.04; binos.rotation.y = 0.5; binos.visible = true;
}

// --- B: la cabina ---
function cabin(t) {
  const on = t >= c[9] - 0.05 && t < c[12]; sci2.root.visible = on && t > c[11] - 0.1;
  // fichas: aparecen de a una mientras dice "ciento quince"; en la frase 11 se dan vuelta y se pintan
  const shown = Math.floor(lerp(0, NC, prog(t, estT, encT + 0.6)));
  for (let i = 0; i < NC; i++) {
    const p = cardPos[i], a = clamp01((shown - i) / 6), fl = prog(t, v11 + 0.2 + (i % COLS) * 0.03 + Math.floor(i / COLS) * 0.05, v11 + 0.55 + (i % COLS) * 0.03 + Math.floor(i / COLS) * 0.05);
    const sc = i < shown ? back(a) : 0.0001, flip = Math.cos(PI * fl);
    cq.setFromAxisAngle(Zax, 0.05 * Math.sin(i * 1.7)); cs.set(sc * Math.max(Math.abs(flip), 0.05), sc, 1);
    cm.compose(cp.copy(p), cq, cs); cards.setMatrixAt(i, cm); cm.compose(cp.set(p.x, p.y, p.z - 0.004), cq, cs); cardEdge.setMatrixAt(i, cm);
    cards.setColorAt(i, fl > 0.5 ? (cardKind[i] ? C_BLUE : C_ORANGE) : C_WHITE);
  }
  cards.instanceMatrix.needsUpdate = true; cardEdge.instanceMatrix.needsUpdate = true; cards.instanceColor.needsUpdate = true;
  cards.visible = cardEdge.visible = on;
  photos.forEach((ph, i) => { const tt = [focasT, lobosT, marsT][i] - 0.1, s = back(lin(t, tt, tt + 0.3)) * (t < c[12] ? 1 : 0); ph.visible = s > 0.01; ph.scale.setScalar(Math.max(s, 0.001)); ph.position.set(PHX[i], BOARD.y - 0.25 + 0.02 * Math.sin(t * 2 + i), BOARD.z + 0.12 + i * 0.01); ph.rotation.z = [-0.08, 0.05, -0.04][i] + 0.02 * Math.sin(t * 1.5 + i); });
  lampB.rotation.z = 0.06 * Math.sin(t * 1.4);
  if (!on) return;
  // el científico (naranja) muestra el tablero
  const x = BX - 0.6 + 0.55 * prog(t, c[11], c[11] + 0.7), point = win(t, estT - 0.2, c[11], 0.25);
  sci.root.visible = true;
  sci.pose(alive({ x, z: -0.3, face: lerp(0.5, 0.25, point), squash: breathe(t), blink: blinkAt(t, 0.3), look: t > c[11] ? V(BX + 1.6, 1.6, 2.6) : t > jorT ? V(x, 1.6, 9) : V(BOARD.x, BOARD.y, 2),
    handR: V(x + 0.55 + 0.1 * Math.sin(t * 2), 1.55 + 0.05 * Math.sin(t * 3), 0.0), wR: point, handL: t > c[11] ? V(x - 0.1, 1.85, -0.1) : talk(t, x, -0.3, -1), wL: t > c[11] ? win(t, c[11] + 0.1, discT + 0.8, 0.2) : 0.8,
    y: hop(t, jorT - 0.05, 0.14), ...moodAt(t, [[0, 'happy'], [v11, 'surprised'], [focasT, 'happy'], [c[11], 'worried'], [discT - 0.2, 'angry']]) }, t, 2));
  sci.head.getWorldPosition(T.sci); binos.visible = false;
  if (sci2.root.visible) {                                       // el colega (azul) no está de acuerdo
    const x2 = BX + 1.6, inn = prog(t, c[11] - 0.1, c[11] + 0.6);
    sci2.pose(alive({ x: lerp(BX + 4.5, x2, inn), z: -0.2, face: -0.5, walk: 1 - inn, phase: t * 2.2, squash: breathe(t, 1), blink: blinkAt(t, 1.2), look: V(T.sci.x, 1.6, 2.6),
      handR: talk(t, x2, -0.2, 1, 2), wR: win(t, hacenT, c[12], 0.2), handL: talk(t, x2, -0.2, -1, 1), wL: win(t, discT - 0.3, c[12], 0.2), y: hop(t, discT - 0.1, 0.12),
      ...moodAt(t, [[0, 'neutral'], [hacenT, 'sly'], [discT - 0.2, 'angry']]) }, t, 4));
    sci2.head.getWorldPosition(T.sci2);
  }
}

// --- C: la calle ---
function street(t) {
  const on = t >= c[13] - 0.05 && t < c[14]; thief.root.visible = neighbor.root.visible = sack.visible = on; if (!on) return;
  const runT = gritaT + 0.35;
  const tp = t < runT ? { x: CX - 0.95, z: -0.85, face: lerp(-0.3, 0.2, prog(t, c[13], c[13] + 0.4)), crouch: 0.35, squash: breathe(t), y: hop(t, gritaT + 0.05, 0.3),
      look: t > gritaT ? V(CX + 1.7, 1.6, 2.6) : V(CX - 1.7, 1.2, 9), ...moodAt(t, [[0, 'sly'], [gritaT, 'surprised']]) }
    : { ...goRun(t, runT, runT + 1.6, CX - 0.95, CX - 6.5), mood: 'worried', z: lerp(-0.85, 0.2, prog(t, runT, runT + 0.4)) };
  tp.handR = V(tp.x + 0.38, 1.0, (tp.z || 0) + 0.15); tp.wR = 1;
  thief.pose(alive({ blink: blinkAt(t, 0.7), ...tp }, t, 5)); thief.head.getWorldPosition(T.th);
  thief.hand(1, sack.position); sack.position.y -= 0.18; sack.rotation.z = 0.15 * Math.sin(t * 7);
  door.rotation.y = -0.9 * (1 - prog(t, runT, runT + 0.4)) - 0.05;
  const nx = CX + 1.3, yell = win(t, gritaT - 0.2, aunqT + 0.3, 0.15);
  neighbor.pose(alive({ x: nx, z: -0.3, face: lerp(-0.2, -0.6, yell), squash: breathe(t, 2) * settle(t, gritaT, 0.1), blink: blinkAt(t, 1.5), lean: -0.12 * yell,
    look: t < runT + 0.3 ? V(T.th.x, 1.5, 2.6) : V(nx + 0.4, 1.6, 9), handR: V(nx + 0.28, 1.95 + 0.07 * Math.sin(t * 15), 0.0), wR: yell,
    handL: t > aunqT ? V(nx + 0.6, 1.2, -0.6) : talk(t, nx, -0.3, -1), wL: t > aunqT ? win(t, aunqT, c[14], 0.2) : 0.6, y: hop(t, gritaT - 0.1, 0.14),
    ...moodAt(t, [[0, 'surprised'], [gritaT - 0.15, 'angry'], [aunqT + 0.2, 'happy']]) }, t, 6));
  neighbor.head.getWorldPosition(T.nb);
}
function goRun(t, t0, t1, x0, x1) { const x = lerp(x0, x1, lin(t, t0, t1)); return { x, phase: Math.abs(x - x0) / 1.44, walk: 1, stride: 0.72, face: x1 > x0 ? PI / 2 : -PI / 2, lean: 0.3, look: V(x + Math.sign(x1 - x0) * 1.5, 1.25, 3.2) }; }

// --- D: mar abierto ---
function openSea(t) {
  const on = t >= c[12] - 0.05 && t < c[15]; [MOM, CALF, W2].forEach(w => w.show(on)); ORD.forEach(o => { o.root.visible = on; }); lion.root.visible = on; if (!on) return;
  // mamá y cría (se defienden de las orcas); después la mamá también acude a echar a las orcas del lobo marino
  const momX = DX - 0.5 + 0.6 * prog(t, sinT, c[14] + 1), momY = -1.3 + 0.2 * Math.sin(t * 0.8);
  MOM.pose({ t, x: momX, y: momY, z: -1.0, yaw: -0.65, pitch: 0.08, swim: 0.4, mood: t < acudenT ? 'angry' : 'neutral', blink: blinkAt(t, 0.2), ph: 3 });
  const hide = prog(t, cazanT, criasT + 0.4);
  CALF.pose({ t, x: momX + lerp(0.9, 0.3, hide), y: momY + lerp(0.85, -0.75, hide), z: lerp(0.5, 0.4, hide), yaw: -0.4, pitch: 0.1 * Math.sin(t * 2), swim: 0.8, mood: t > cazanT ? 'scared' : 'happy', blink: blinkAt(t, 1.1), ph: 1 });
  MOM.headPos(T.mom); CALF.headPos(T.calf);
  // la jorobada que acude al oír (viene desde la izquierda, de lejos)
  const come = prog(t, oyenT, sinT + 0.5), w2x = lerp(DX - 7.5, DX + 0.9, come);
  const mob = win(t, c[14] - 0.2, c[15], 0.3);
  W2.pose({ t, x: w2x, y: -0.95 + 0.25 * Math.sin(t * 1.4) * mob, z: 0.2, yaw: 0, pitch: 0.06 + 0.15 * Math.sin(t * 3) * mob, swim: lerp(0.4, 1, come * (1 - mob)), flipUp: mob * (0.5 + 0.5 * Math.sin(t * 5)), mood: t > bondT - 0.2 ? 'neutral' : t > sinT ? 'surprised' : 'angry', blink: blinkAt(t, 0.8), ph: 5 });
  W2.headPos(T.w2);
  // orcas: primero contra la cría; después persiguen al lobo marino; al final se van
  ORD.forEach((o, i) => {
    let x, y, z, yaw = PI, pitch = 0, mood = 'angry';
    if (t < acudenT) { const u = prog(t, c[12] - 0.3, criasT + 0.5); x = lerp(DX + 4.5 + i * 0.6, DX + 1.4 + i * 0.55, u); y = -0.9 - i * 0.35 + 0.06 * Math.sin(t * 3 + i); z = 0.3 - i * 0.6; }
    else if (t < c[14] + 0.2) { const a = t * 1.4 + i * 2.1; x = DX + 3.0 + 0.7 * Math.cos(a); y = -0.5 + 0.3 * Math.sin(a); z = -0.6 + 0.5 * Math.sin(a * 0.7); yaw = Math.sin(a) > 0 ? PI : 0; }
    else { const u = prog(t, c[14] + 0.2, salvT + 1.2); x = lerp(DX + 3.0, DX + 8.5 + i, u); y = -0.6 - i * 0.3; z = -0.6 - i * 0.4; yaw = 0; mood = 'worried'; }
    o.pose({ t, x, y, z, yaw, pitch, swim: 0.8, ph: i * 1.7, mood });
    if (i === 0) o.headPos(T.o);
  });
  // lobo marino: perseguido; al final se escapa hacia la superficie
  const free = prog(t, salvT - 0.3, salvT + 1.0);
  const lx = lerp(DX + 3.0 + 0.4 * Math.sin(t * 2.6), DX + 2.0, free), ly = lerp(-0.4 + 0.25 * Math.sin(t * 3.1), float(lerp(DX + 3.0, DX + 2.0, free), t) - 0.06, free);
  lion.pose({ t, x: lx, y: ly, z: 0.5, yaw: lerp(0.6 * Math.sin(t * 2.6), 0.25, free), pitch: lerp(0.2 * Math.sin(t * 5), 0.3 * (1 - free), free), swim: 1 - free * 0.7, mood: t > salvT + 0.3 ? 'happy' : 'scared', ph: 2 });
  lion.headPos(T.lion);
  // ondas de sonido desde las orcas hacia la jorobada que escucha
  sound.forEach((m, i) => { const u = ((t - acudenT) * 0.9 + i / 6) % 1, son = t > acudenT - 0.2 && t < sinT + 0.6; m.visible = son && u > 0; if (!m.visible) return;
    m.position.set(DX + 2.8, -0.55, 0.2); m.scale.setScalar(0.4 + 3.4 * u); m.rotation.set(0, 0, PI); m.material.opacity = 0.75 * (1 - u); });
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const PX0 = F0.position.x;
k.shots([
  // A: el gancho — foca en el témpano, orcas que cargan, la jorobada que sube
  { t: 0, pos: [0.12, 0.75, 6.9], look: [0.12, -0.55, 0] },
  { t: pechoT - 0.15, pos: [0.35, -1.5, 4.9], look: [0.35, -1.9, 0] },
  { t: diezT - 0.2, pos: [2.0, 1.7, 9.6], look: [2.0, 0.0, -1.2] },
  { t: c[1] + 0.05, pos: [PX0 + 0.05, 0.9, 3.7], look: [PX0 + 0.05, 0.45, 0.4] },
  { t: especieT - 0.3, pos: [0.85, -0.6, 3.6], look: [0.85, -0.9, -0.2] },
  { t: c[2], pos: [1.3, 1.3, 8.6], look: [1.3, 0.1, -0.6] },
  { t: tirT - 0.05, pos: [PX0 - 0.1, 0.9, 5.0], look: [PX0 - 0.1, 0.25, 0.2] },
  { t: c[3] + 0.05, pos: [PX0 - 0.4, 0.8, 4.4], look: [PX0 - 0.4, 0.1, 0.2] },
  // el barco: viaje hasta el científico
  { t: barcoT, pos: [BOAT.x + 0.4, 1.9, 6.0], look: [BOAT.x + 0.4, 1.1, -0.6], glide: true },
  { t: esoT - 0.3, pos: [BOAT.x + 0.65, 1.75, 3.6], look: [BOAT.x + 0.65, 1.55, -0.4] },
  // panza arriba
  { t: c[4], pos: [-0.3, 1.2, 7.2], look: [-0.3, -0.2, 0] },
  { t: foca5T - 0.2, pos: [0.0, 1.3, 5.0], look: [0.0, 0.25, 0] },
  // orcas que se acercan y el pecho que sube
  { t: c[5], pos: [-0.3, 2.6, 9.4], look: [-0.3, 0.1, -0.6] },
  { t: levT - 0.15, pos: [-0.1, 1.3, 5.8], look: [-0.1, 0.7, 0] },
  { t: c[5] + 3.0, pos: [-0.1, 1.5, 4.8], look: [-0.1, 0.85, 0], glide: true },
  // resbala, aleta, se escapa
  { t: c[6] + 0.1, pos: [-0.6, 1.5, 4.2], look: [-0.6, 0.85, 0.1] },
  { t: arrT + 0.4, pos: [-1.1, 1.35, 3.7], look: [-1.1, 0.85, 0.1] },
  { t: c[7], pos: [-0.3, 1.5, 5.4], look: [-0.3, 0.5, 0] },
  { t: aletaT - 0.1, pos: [-0.4, 1.1, 4.0], look: [-0.4, 0.55, 0] },
  { t: c[8] + 0.05, pos: [-0.9, 1.6, 6.6], look: [-0.9, 0.3, 0] },
  { t: otroT + 0.6, pos: [-2.4, 1.0, 4.2], look: [-2.5, 0.45, 0.2], glide: true },
  // B: la cabina
  { t: c[9], pos: [BX + 0.3, 1.9, 7.6], look: [BX + 0.3, 1.8, 0], cut: true },
  { t: cientoT - 0.1, pos: [BOARD.x, 2.2, 4.4], look: [BOARD.x, 2.15, -1.5] },
  { t: encT + 0.5, pos: [BX - 0.05, 1.8, 6.2], look: [BX - 0.05, 1.8, -0.5] },
  { t: c[10] + 0.1, pos: [BOARD.x, 2.3, 4.6], look: [BOARD.x, 2.25, -1.5] },
  { t: nueveT - 0.15, pos: [BOARD.x - 0.4, 2.3, 7.0], look: [BOARD.x - 0.4, 2.15, -1] },
  { t: jorT - 0.15, pos: [BOARD.x - 0.3, 2.25, 6.3], look: [BOARD.x - 0.3, 2.1, -1] },
  { t: focasT - 0.15, pos: [PHX[0], BOARD.y - 0.1, 2.6], look: [PHX[0], BOARD.y - 0.2, -1.5] },
  { t: lobosT - 0.15, pos: [PHX[1], BOARD.y - 0.1, 2.6], look: [PHX[1], BOARD.y - 0.2, -1.5], glide: true },
  { t: marsT - 0.15, pos: [PHX[2], BOARD.y - 0.1, 2.6], look: [PHX[2], BOARD.y - 0.2, -1.5], glide: true },
  { t: c[11], pos: [BX + 0.75, 1.75, 7.6], look: [BX + 0.75, 1.6, -0.3] },
  { t: discT - 0.25, pos: [BX + 0.78, 1.7, 6.3], look: [BX + 0.78, 1.5, -0.3] },
  // D: orcas contra la cría
  { t: c[12], pos: [DX + 0.2, 0.3, 7.6], look: [DX + 0.2, -0.9, 0], cut: true },
  { t: criasT - 0.2, pos: [DX - 0.1, -0.3, 5.8], look: [DX - 0.1, -1.0, 0] },
  { t: acudenT - 0.1, pos: [DX - 2.0, 0.2, 8.4], look: [DX - 2.0, -0.9, 0] },
  { t: sinT - 0.1, pos: [DX + 1.6, 0.3, 7.0], look: [DX + 1.6, -0.6, 0], glide: true },
  // C: el vecino
  { t: c[13], pos: [CX + 0.15, 1.7, 8.4], look: [CX + 0.15, 1.3, 0], cut: true },
  { t: gritaT - 0.15, pos: [CX + 1.3, 1.6, 4.3], look: [CX + 1.3, 1.45, 0] },
  { t: aunqT - 0.1, pos: [CX + 0.4, 1.7, 8.4], look: [CX + 0.4, 1.3, 0] },
  // D: la echan; el lobo marino se salva
  { t: c[14], pos: [DX + 2.3, 0.6, 8.0], look: [DX + 2.3, -0.4, 0], cut: true },
  { t: salvT - 0.1, pos: [DX + 2.1, 0.7, 4.8], look: [DX + 2.1, 0.0, 0] },
  { t: bondT - 0.3, pos: [DX + 1.9, -0.4, 4.0], look: [DX + 1.9, -0.75, 0] },
  { t: nadieT + 0.5, pos: [DX + 1.6, 0.5, 6.6], look: [DX + 1.6, -0.3, 0], glide: true },
  // A: anclaje y remate (vuelve la primera imagen: la foca sobre la ballena)
  { t: c[15], pos: [-0.6, 1.9, 9.6], look: [-0.6, 0.2, -1], cut: true },
  { t: c[16], pos: [0.1, 1.1, 4.6], look: [0.1, 0.35, 0] },
  { t: temp17T - 0.15, pos: [0.0, 1.15, 3.6], look: [0.0, 0.45, 0] },
  { t: VOZ, pos: [-0.2, 1.5, 6.4], look: [-0.2, 0.55, 0], glide: true },
  { t: END + 0.5, pos: [-0.2, 1.6, 6.8], look: [-0.2, 0.5, 0], glide: true },
], { move: 0.18 });

// =====================================================================================
// CARTELES: 4 grandes (gancho, 89 %, anclaje, compartir); el resto, chicos con flecha
// =====================================================================================
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: '10 ORCAS\nCONTRA 1 FOCA', big: true, off: [540, 250], from: -0.5, to: c[1] - 0.05 }), 84);
multi(tag({ text: '89 %: NO ERAN\nJOROBADAS', big: true, off: [540, 300], from: nueveT - 0.05, to: focasT - 0.2 }), 80);
multi(tag({ text: 'ANTÁRTIDA · 2009', big: true, off: [540, 330], from: c[15] + 0.05, to: c[16] - 0.05 }), 78);
multi(tag({ text: 'MANDÁSELO A ALGUIEN\nQUE SIEMPRE DEFIENDE\nA LOS DEMÁS', big: true, off: [540, 330], from: VOZ + 0.05, to: END + 1 }), 66);
tag({ text: 'Jorobada', at: () => W.headPos(T.q2), off: [-200, -330], from: 0.6, to: pechoT - 0.2 });
tag({ text: 'Foca', at: () => T.s, off: [-200, -190], from: c[1] + 0.25, to: especieT - 0.35 });
tag({ text: 'Científico', at: () => T.sci, off: [-150, -300], from: cientT + 0.2, to: esoT - 0.35 });
// (sin cartel de aleta)
tag({ text: '115 encuentros', at: () => T.o.set(BOARD.x, BOARD.y + BH / 2 + 0.02, BOARD.z), off: [0, -200], from: cientoT + 0.3, to: c[10] - 0.1 });
tag({ text: 'Cría', at: () => T.calf, off: [220, -260], from: criasT - 0.1, to: acudenT - 0.2 });
tag({ text: 'Lobo marino', at: () => T.lion, off: [-60, -300], from: sinT - 0.1, to: c[13] - 0.1 });
tag({ text: 'Vecino', at: () => T.nb, off: [150, -290], from: vecT, to: gritaT - 0.2 });
tag({ text: 'Ladrón', at: () => T.th, off: [-150, -290], from: vecT + 0.3, to: gritaT });

// ---------- sonidos ----------
sfx(0, 'splash', 0.45); sfx(0.3, 'boom', 0.35);
sfx(olaT, 'riser', 0.4); sfx(tempT - 0.2, 'splash', 0.8);
sfx(esoT - 0.1, 'pop', 0.7);
sfx(ROLL0 + 0.2, 'splash', 0.6); sfx(foca5T, 'thud', 0.5);
sfx(LIFT0 + 0.2, 'splash', 0.6);
sfx(chorT, 'splash', 0.35);
sfx(PUSH0 + 0.4, 'thud', 0.55);
sfx(LEAVE0 + 0.5, 'splash', 0.5);
sfx(v11, 'riser_to', 1); sfx(v11, 'boom', 0.45);
sfx(gritaT, 'pop', 0.8); sfx(gritaT + 0.4, 'whoosh', 0.8);
sfx(salvT, 'splash', 0.6);
sfx(VOZ + 0.05, 'pop', 0.6);

// =====================================================================================
// CUADRO
// =====================================================================================
k.run(t => {
  for (const f of fronts) { const Wv = x => wave(x, t); f.tint(Wv, () => FLOOR - 0.6); f.hi(Wv, x => Wv(x) - 0.05); f.line(x => Wv(x) + 0.025, Wv); f.topTex.offset.set(t * 0.03, -t * 0.02); }
  snowA.forEach(s => { const y = 5 - ((t * s.sp + s.ph) % 4.8); s.m.position.set(s.x0 + 0.15 * Math.sin(t * 1.2 + s.ph), y, s.z); s.m.visible = y > WL; });
  kelpD.forEach(kp => kp.segs.forEach((g, i) => { g.rotation.z = (0.04 + 0.01 * i) * Math.sin(t * 1.1 + kp.ph + i * 0.45); }));
  fishD.forEach(s => { const span = 14, u = ((t * s.sp + s.off) % span), x = DX + (s.dir > 0 ? -7 + u : 7 - u); s.g.position.set(x, s.y + 0.1 * Math.sin(t * 1.4 + s.off), s.z); s.g.rotation.y = s.dir > 0 ? 0 : PI; s.tl.rotation.y = 0.5 * Math.sin(t * 9 + s.off); });
  boat.position.y = BOAT.y + wave(BOAT.x, t) * 0.5; boat.rotation.z = 0.25 * slope(BOAT.x, t);

  floesA(t); whaleA(t); sealA(t); orcasA(t); sci_(t); cabin(t); street(t); openSea(t);

  // signos
  k.glyphAt(bang, T.s, 0.32, 0.12, popIn(t, 0.2, c[1] - 0.1) + popIn(t, arrT, PUSH0 + 0.3), 0.1 * Math.sin(t * 8));
  k.glyphAt(qm, W.headPos(T.w), 0.55, 0.35, popIn(t, especieT - 0.2, c[2] - 0.05), 0.1 * Math.sin(t * 6));
  k.glyphAt(bang2, T.sci, 0.42, 0.12, popIn(t, esoT - 0.25, c[4] - 0.05), 0.1 * Math.sin(t * 9));
  k.glyphAt(qm2, T.sci2, 0.4, 0.15, popIn(t, hacenT, c[12] - 0.05), 0.1 * Math.sin(t * 6));
  k.glyphAt(qm3, T.sci, -0.4, 0.15, popIn(t, discT - 0.2, c[12] - 0.05), 0.1 * Math.sin(t * 6 + 1));
  if (t > c[13] && t < c[14]) k.glyphAt(bang2, T.th, 0.4, 0.12, popIn(t, gritaT, gritaT + 1.3), 0.1 * Math.sin(t * 9));
  if (t > c[12] && t < c[15]) k.glyphAt(qm, T.w2, 0.6, 0.35, popIn(t, sinT - 0.1, c[13] - 0.1) + popIn(t, bondT - 0.15, c[15] - 0.05), 0.1 * Math.sin(t * 6));
  if (t > c[13] && t < c[14]) k.glyphAt(bang, T.nb, 0.4, 0.15, popIn(t, gritaT - 0.15, aunqT + 0.2), 0.12 * Math.sin(t * 10));
  if (t > c[12] && t < c[13]) k.glyphAt(bang, T.calf, 0.3, 0.12, popIn(t, cazanT, acudenT), 0.1 * Math.sin(t * 8));
  hearts.forEach((m, i) => { const u = ((t * 0.5 + i / 3) % 1), on = (t > PUSH1 && t < LEAVE0) || t > c[16]; k.glyphAt(m, T.s, (i - 1) * 0.18, 0.25 + 0.5 * u, on ? Math.sin(PI * u) : 0, 0.2 * Math.sin(t * 3 + i)); });
  sparks.forEach((m, i) => { const on = t > c[14] && t < c[15] ? popIn(t, salvT, c[15]) : 0; k.glyphAt(m, T.lion, [-0.4, 0.4, -0.3, 0.45][i], [0.25, 0.35, -0.2, -0.1][i], on * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)), t * 1.5 + i); });
  // agua que chorrea del pecho al levantarse
  const pour = t > LIFT0 && t < bordeT + 0.4;
  drops.forEach((m, i) => { const u = ((t * 1.4 + i / 30) % 1), on = pour && t < c[8]; m.visible = on; if (!on) return; W.pt(lerp(-1.4, 1.3, (i * 0.37) % 1), -0.55, (i % 2 ? 0.5 : -0.2), T.q); m.position.set(T.q.x + 0.1 * u, T.q.y - 1.4 * u * u, T.q.z + 0.2); });
  // salpicones en el agua (orcas que saltan, la ballena que rueda, la foca que cae)
  const splashes = [[0.3, 1.0, 0.6], [tempT - 0.1, PX0 - 0.7, 0.4], [ROLL0 + 0.2, -0.3, 0.5], [LIFT0 + 0.2, 0.2, 0.6], [LEAVE0 + 0.5, -1.6, 0.4], [salvT, DX + 2.0, 0.5]];
  rings.forEach((m, i) => { const sp = splashes[i % 6], t0 = sp[0] + (i >= 6 ? 0.2 : 0), u = (t - t0) / 0.9; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(sp[1], WL + 0.02, sp[2]); m.scale.setScalar(0.3 + 1.1 * u); m.material.opacity = 0.9 * (1 - u); });
  // líneas de velocidad del ladrón
  const running = t > gritaT + 0.4 && t < gritaT + 2;
  speedL.forEach((m, i) => { m.visible = running; if (!running) return; m.position.set(T.th.x + 0.55 + 0.14 * ((i * 3) % 5) + 0.2 * Math.sin(t * 40 + i), 0.45 + i * 0.26, 0.3); m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); });
});
