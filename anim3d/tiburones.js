// Episodio (En 60 Segundos): los tiburones existen desde antes que los árboles.
// Lugares lado a lado en x: MAR (0), TIERRA ANTIGUA (40), LÍNEA DE TIEMPO (80), BOSQUE (120), ORILLA (160).
// Los tiburones, peces y bichitos están armados por código. Partículas con tamaños ABSOLUTOS (geometría del tamaño real).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, blinkAt, breathe, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, tree, hills } from '/lib/decor.js';

const k = await setup('tiburones', { sky: [[0, '#6cc8f0'], [1, '#1a5f94']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const SEA = 0, LAND = 40, TL = 80, FOR = 120, SHO = 160;
const ease = u => u * u * (3 - 2 * u);
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const T = { a: V(0, 0, 0), b: V(0, 0, 0), d: V(0, 0, 0) };
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
const grad = stops => (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([p, col]) => gr.addColorStop(p, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
const backdrop = (x, stops, z = -12, w = 50, h = 30, y = 7) => picture(scene, w, h, x, y, z, grad(stops), 64);
const sphere = (parent, r, color, x, y, z, sx = 1, sy = 1, sz = 1, ow = 0.03) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), flat(color)), ow); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
const cone = (parent, r, h, color, x, y, z, rz = 0, sz = 1, seg = 3, ow = 0.03) => { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), flat(color)), ow); m.position.set(x, y, z); m.rotation.z = rz; m.scale.z = sz; parent.add(m); return m; };

// ---------- tiempos ----------
const T_arb = at('arboles', 0), T_nad = at('nadaban', 0), T_mares = at('mares', 0), T_bosq = at('bosque', 0);
const D = c[2] - 5.84;                                    // corrimiento de la escena de los fósiles
const T_ven = at('ventaja', c[1]), T_tard = at('tardaron', c[1]);
const T_450 = at('cuatrocientos', c[2]), T_apar = at('aparecen', c[2]), T_esc = at('escamas', c[2]), T_fos = at('fosiles', c[2]), T_par = at('parecidas', c[2]), T_tib = at('tiburon', c[2]);
const T_nada = at('nada', c[3]), T_alto = at('alto', c[3]), T_mus = at('musgos', c[3]), T_plan = at('plantitas', c[3]);
const T_dec = at('decenas', c[4]), T_sin = at('sin', c[4]), T_arbol = at('arbol', c[4]);
const T_rec = at('recien', c[4]), T_385 = at('trescientos', c[4]), T_brot = at('brotan', c[4]), T_bosques = at('bosques', c[4]);
const T_sea = c[5], T_ll = at('llevaban', c[5]), T_60 = at('sesenta', c[5]), T_nadando = at('nadando', c[5]);
const T_sob = at('sobrevivieron', c[6]), T_var = at('varias', c[6]), T_ext = at('extinciones', c[6]), T_mas = at('masivas', c[6]);
const T_vieron = at('vieron', c[7]), T_nacer = at('nacer', c[7]), T_bosq2 = at('bosque', c[7]), T_ya = at('ya', c[7] + 1), T_rato = at('rato', c[7]);

// =====================================================================================
// PIEZAS COMPARTIDAS
// =====================================================================================
/** Tiburón de caricatura: cuerpo apuntando a +x (cabeza), cola animada, mandíbula que abre, ojos con gesto. */
function makeShark({ color = 0x7d93a8, belly = 0xe9eff4, fin = 0x5f7a92 } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const torso = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), flat(color)), 0.05); torso.scale.set(1, 0.42, 0.42); body.add(torso);
  const bel = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), flat(belly)); bel.scale.set(0.9, 0.2, 0.43); bel.position.set(0.04, -0.2, 0); body.add(bel);
  cone(body, 0.3, 0.62, fin, 0.0, 0.5, 0, 0.35, 0.25);                               // aleta dorsal
  const pect = [-1, 1].map(s => cone(body, 0.17, 0.5, fin, 0.25, -0.3, 0.36 * s, PI - 0.6, 0.3));
  pect.forEach((p, i) => { p.rotation.x = (i ? -0.6 : 0.6); });
  const tailG = new THREE.Group(); tailG.position.set(-0.92, 0, 0); body.add(tailG);
  cone(tailG, 0.2, 0.8, fin, -0.12, 0.3, 0, 0.7, 0.25); cone(tailG, 0.14, 0.46, fin, -0.08, -0.2, 0, PI - 0.64, 0.25);
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(0.62, 0.1, 0.29 * s); body.add(g);
    const w = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), flat(0xffffff)), 0.014); w.scale.z = 0.6; g.add(w);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), INK); pu.position.set(0.045, -0.005, 0.05 * s); g.add(pu);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), basic(0xffffff)); hl.position.set(0.06, 0.02, 0.085 * s); g.add(hl);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.108, 12, 8), flat(color)); lid.position.z = 0.012 * s; g.add(lid);
    const bw = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 0.02), INK); bw.position.set(0.0, 0.13, 0.03 * s); g.add(bw);
    return { g, lid, bw, s };
  });
  const jaw = new THREE.Group(); jaw.position.set(0.42, -0.2, 0); body.add(jaw);
  const jb = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), flat(belly)), 0.06); jb.scale.set(0.5, 0.1, 0.27); jb.position.set(0.4, -0.04, 0); jaw.add(jb);
  const teeth = [];
  for (let i = 0; i < 4; i++) for (const z of [-0.12, 0.12]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 4), basic(0xffffff)); m.position.set(0.2 + i * 0.15, 0.04, z); jaw.add(m); teeth.push(m); }
  const cav = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), basic(0x4f1626)); cav.scale.set(0.45, 0.1, 0.24); cav.position.set(0.66, -0.25, 0); body.add(cav);
  const upT = []; for (let i = 0; i < 4; i++) for (const z of [-0.12, 0.12]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 4), basic(0xffffff)); m.rotation.z = PI; m.position.set(0.45 + i * 0.12, -0.3 + 0.01 * (i === 3 ? 3 : 0), z); body.add(m); upT.push(m); }
  return {
    root, body,
    pose({ x = 0, y = 0, z = 0, s = 1, face = 0, pitch = 0, ph = 0, tail = 0.45, open = 0, mood: mood0 = 'neutral', mood2 = null, mix = 1, blink = 0, roll = 0 }) {
      const mood = (mood2 && mix > 0.5) ? mood2 : mood0;
      root.visible = s > 0.004; if (!root.visible) return;
      root.position.set(x, y, z); root.rotation.set(roll, face, pitch); root.scale.setScalar(s);
      tailG.rotation.y = tail * Math.sin(ph); body.rotation.y = -0.09 * tail * Math.sin(ph - 1); pect.forEach((p, i) => { p.rotation.x = (i ? -1 : 1) * (0.6 + 0.2 * Math.sin(ph * 0.5)); });
      jaw.rotation.z = -open * 0.7; cav.visible = open > 0.05; upT.forEach(m => { m.visible = open > 0.05; }); teeth.forEach(m => { m.visible = open > 0.03; });
      const es = mood === 'surprised' ? 1.3 : 1;
      eyes.forEach(e => {
        e.g.scale.set(es, es, es);
        const lidK = Math.max(blink, mood === 'sly' ? 0.5 : mood === 'angry' ? 0.3 : 0);
        e.lid.visible = lidK > 0.02; e.lid.scale.set(1, Math.max(lidK, 0.001), 1); e.lid.position.y = 0.108 - 0.108 * lidK;
        e.bw.visible = mood === 'angry' || mood === 'worried'; e.bw.rotation.z = (mood === 'angry' ? -0.4 : 0.4);
      });
    },
  };
}
const sharkA = makeShark(), sharkAnc = makeShark({ color: 0x9a8f78, belly: 0xe8dfc4, fin: 0x7a6f5a }), sharkT = makeShark(), sharkS = makeShark();

function makeFish(color) {
  const g = new THREE.Group(); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), flat(color)), 0.02); b.scale.set(1, 0.62, 0.42); g.add(b);
  const tl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.13, 3), flat(color)), 0.015); tl.position.set(-0.17, 0, 0); tl.rotation.z = -PI / 2; tl.scale.z = 0.3; g.add(tl);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), basic(0xffffff)); e.position.set(0.07, 0.03, 0.05 * s); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), INK); p.position.set(0.085, 0.03, 0.065 * s); g.add(p); }
  return { g, tl };
}
/** Burbujas: tamaño real 0.04 (geometría chica) y se escalan 0.6..1.4. */
function makeBubbles(cx, n, spread, h0 = 0.2, h1 = 4.5, z0 = -2.2, z1 = 1.4) {
  const geo = new THREE.SphereGeometry(0.04, 10, 8), mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
  const list = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(geo, mat); scene.add(m); return { m, x: cx + (rnd(i) - 0.5) * spread, z: lerp(z0, z1, rnd(i + 50)), sp: 0.45 + rnd(i + 9) * 0.5, off: rnd(i + 77) * 9, s: 0.6 + rnd(i + 31) * 0.9 }; });
  return t => list.forEach(b => { const u = ((t * b.sp + b.off) % 4.3) / 4.3; b.m.position.set(b.x + 0.08 * Math.sin(t * 2.3 + b.off), lerp(h0, h1, u), b.z); b.m.scale.setScalar(b.s * (0.5 + 0.7 * Math.min(u * 4, 1))); });
}
/** Alga que se mece (pilas de esferas). */
function makeWeed(x, z, h, color, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const segs = []; const n = Math.round(h / 0.22);
  for (let i = 0; i < n; i++) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1 - i * 0.006, 12, 8), flat(color)), 0.02); m.scale.y = 1.5; g.add(m); segs.push(m); }
  return t => segs.forEach((m, i) => { const f = (i + 1) / segs.length; m.position.set(0.16 * f * Math.sin(t * 1.5 + x * 3 + i * 0.5) * (1 + f), 0.12 + i * 0.2, 0); });
}
const sparks = Array.from({ length: 20 }, () => k.glyph("✦", "#fff1a8", 0.3));
const qMark = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.5), bangC = k.glyph('!', '#ffd23a', 0.5), zzz = k.glyph('Z', '#ffffff', 0.4), zzz2 = k.glyph('Z', '#ffffff', 0.3);
const spark = (i, x, y, z, kk, dx = 0, dy = 0, spin = 0) => k.glyphAt(sparks[i], T.a.set(x, y, z), dx, dy, kk, spin);

/** Bichito de musgo con cara (esfera de radio 1: se escala con r). */
function makeBlob({ color = 0x59b05a } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  outlined(body.add(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), flat(color))) && body.children[0], 0.07);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + 0.3; const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), flat(i % 2 ? 0x6cc26a : 0x4a9a50)), 0.1); l.position.set(Math.cos(a) * 0.7, 0.55 + 0.25 * Math.sin(a * 2), Math.sin(a) * 0.25 + 0.15); body.add(l); }
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * 0.36, 0.1, 0.9); body.add(g);
    disc(g, 0.25, INK, 0, 0, 0); disc(g, 0.2, 0xffffff, 0, 0, 0.01);
    const pupil = disc(g, 0.1, INK, 0, 0, 0.02); disc(pupil, 0.3, 0xffffff, 0.3, 0.3, 0.01);
    const bw = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.09), INK); bw.position.set(0, 0.3, 0.02); g.add(bw);
    return { g, pupil, bw, s };
  });
  const mouth = new THREE.Group(); mouth.position.set(0, -0.35, 0.93); body.add(mouth);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 16, PI), INK); smile.rotation.z = PI; smile.position.y = 0.12; mouth.add(smile);
  const frown = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 6, 16, PI), INK); frown.position.y = -0.1; mouth.add(frown);
  const oh = new THREE.Group(); mouth.add(oh); disc(oh, 0.16, INK, 0, 0, 0, 0.2); disc(oh, 0.1, 0x4f1626, 0, -0.01, 0.01, 0.13);
  const open = new THREE.Group(); mouth.add(open); open.add(new THREE.Mesh(new THREE.CircleGeometry(0.26, 18, PI, PI), INK)); { const i = new THREE.Mesh(new THREE.CircleGeometry(0.19, 18, PI, PI), basic(0x4f1626)); i.position.z = 0.01; open.add(i); } open.position.y = 0.1;
  const cheeks = [-1, 1].map(s => disc(body, 0.11, new THREE.MeshBasicMaterial({ color: 0xff5a5a, transparent: true, opacity: 0.4 }), s * 0.6, -0.15, 0.8));
  return {
    root,
    pose({ x = 0, y = 0, z = 0, r = 0.3, squash = 1, mood: mood0 = 'neutral', mood2 = null, mix = 1, look = null, t = 0, kk = 0, rz = 0 }) {
      const mood = (mood2 && mix > 0.5) ? mood2 : mood0;
      root.visible = r > 0.004; if (!root.visible) return;
      root.position.set(x, y, z); root.rotation.z = rz; root.scale.setScalar(r);
      const sq = Math.max(squash, 0.4); body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      const bl = blinkAt(t, kk), es = mood === 'surprised' ? 1.2 : 1;
      eyes.forEach(e => {
        e.g.scale.set(es, es * Math.max(1 - 0.9 * bl, 0.1) * (mood === 'angry' ? 0.8 : 1), 1);
        e.bw.visible = mood === 'angry' || mood === 'worried'; e.bw.rotation.z = (mood === 'angry' ? -0.35 : 0.3) * e.s; e.bw.position.y = mood === 'angry' ? 0.27 : 0.34;
        if (look) { T.d.copy(look); root.worldToLocal(T.d); const n = Math.hypot(T.d.x, T.d.y) || 1; e.pupil.position.set(T.d.x / n * 0.07, T.d.y / n * 0.07, 0.02); } else e.pupil.position.set(0, 0, 0.02);
      });
      smile.visible = mood === 'neutral'; frown.visible = mood === 'worried' || mood === 'angry'; oh.visible = mood === 'surprised'; open.visible = mood === 'happy';
      cheeks.forEach(m => { m.visible = mood === 'happy'; });
    },
  };
}

// =====================================================================================
// MAR (x = 0)
// =====================================================================================
backdrop(SEA, [[0, '#7fd3f2'], [0.5, '#2a86c0'], [1, '#1a5f94']], -12);
surface(scene, tex.cobble({ base: '#e3cf9a', line: '#c9b27a' }, 14, 8), 40, 26, SEA, 0.001, 0, true);
for (const [x, z, r, col] of [[-3.4, -4.5, 2.2, 0x2f77a6], [3.6, -5.5, 2.6, 0x2b6d9c], [0.4, -8, 3.2, 0x2a6595], [-6.8, -7.5, 2.6, 0x2d70a0]]) sphere(scene, r, col, SEA + x, 0, z, 1, 0.55, 1, 0.05);
const rays = [-3, -1.2, 1.1, 3.0].map((x, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7 + 0.2 * i % 2, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false })); m.position.set(SEA + x, 4, -5.5); m.rotation.z = -0.3; scene.add(m); return m; });
for (const [x, z, r, col] of [[-2.2, 0.9, 0.22, 0x8d8f99], [2.0, 1.1, 0.28, 0x7d818c], [-1.2, 1.5, 0.15, 0x9a9ca5], [1.2, -1.2, 0.3, 0x8d8f99]]) sphere(scene, r, col, SEA + x, r * 0.5, z, 1, 0.7, 1, 0.025);
const coral = (x, z, col) => { const g = new THREE.Group(); g.position.set(SEA + x, 0, z); scene.add(g); for (const [dx, h, rz] of [[0, 0.7, 0], [-0.14, 0.5, 0.5], [0.15, 0.55, -0.5], [0.02, 0.36, 0.1]]) cone(g, 0.09, h, col, dx, h / 2, 0, rz, 1, 7, 0.02); return g; };
coral(-1.8, -0.8, 0xf36a8a); coral(2.5, -1.4, 0xff9a3c); coral(-3.2, -2.0, 0xf36a8a); coral(1.7, 0.7, 0xb184f0); coral(3.8, 0.4, 0xff9a3c);
const weeds = [[-2.5, -0.5, 1.5, 0x3fa05a], [-1.9, -1.4, 1.1, 0x4fbf6a], [-1.3, -0.9, 1.7, 0x3fa05a], [1.5, -0.8, 1.4, 0x4fbf6a], [2.2, -0.4, 1.8, 0x3fa05a], [2.7, -1.5, 1.2, 0x4fbf6a], [-3.2, -1.1, 1.5, 0x4fbf6a], [3.4, -0.9, 1.6, 0x3fa05a], [0.3, -2.4, 1.3, 0x3fa05a], [-0.6, -3.0, 1.6, 0x4fbf6a]].map(([x, z, h, col]) => makeWeed(SEA + x, z, h, col));
const fishes = [[0xff9a3c, -2, 2.5, 2.2, 0.5, 0.6, 0, -1.6, 1.0], [0xffd23a, 1.5, 1.2, 2.6, 0.4, 0.5, 2, -2.4, 1.0], [0xf36a8a, 0, 3.1, 3.0, 0.5, 0.45, 4, -1.2, 0.9], [0x3fbfa8, -1, 0.9, 2.0, 0.3, 0.7, 1, -3, 1.2], [0xb184f0, 2, 2.0, 2.4, 0.5, 0.55, 3, -2.0, 1.0], [0xff9a3c, 3, 3.5, 2.0, 0.3, 0.65, 5, -2.8, 1.0], [0xffd23a, -3, 1.8, 2.5, 0.4, 0.5, 6, -1.0, 0.9], [0x3fbfa8, 0.5, 2.4, 2.8, 0.45, 0.6, 7, -3.4, 1.2], [0xf36a8a, -2.2, 3.3, 2.0, 0.3, 0.5, 8, -2.2, 1.0], [0xff9a3c, 1.2, 1.6, 2.2, 0.35, 0.62, 9, 0.8, 0.9], [0x3fbfa8, -1.4, 2.0, 2.0, 0.4, 0.6, 10, 1.0, 0.9], [0xffd23a, 0.4, 0.7, 0.9, 0.15, 0.5, 11, 1.6, 1.0], [0xf36a8a, -0.8, 0.9, 0.8, 0.2, 0.6, 12, 1.9, 1.0], [0xb184f0, 0.6, 0.6, 1.0, 0.15, 0.45, 13, 1.4, 1.0]]
  .map(([col, cx, cy, ax, ay, sp, ph, z, s]) => ({ ...makeFish(col), cx: SEA + cx, cy, ax, ay, sp, ph, z, s }));
const bubSea = makeBubbles(SEA, 30, 7);

// asteroides (extinciones)
const METEORS = [[c[6] + 0.86, -0.9, -0.5, 0.4], [c[6] + 1.51, 0.95, -0.5, 0.3], [c[6] + 2.16, 0.0, -1.3, 0.5]];     // [t de impacto, x, z, tamaño]
const meteors = METEORS.map(([ti, x, z, s]) => {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  sphere(g, s, 0x8a6a55, 0, 0, 0, 1, 1, 1, 0.05); sphere(g, s * 0.3, 0x5f463a, s * 0.3, s * 0.25, s * 0.85, 1, 1, 0.6, 0.02);
  const fl = outlined(new THREE.Mesh(new THREE.ConeGeometry(s * 0.8, s * 3.2, 8), flat(0xff8a2a)), 0.03); fl.position.y = s * 1.9; g.add(fl);
  const fl2 = new THREE.Mesh(new THREE.ConeGeometry(s * 0.45, s * 2.1, 8), basic(0xffe27a)); fl2.position.set(0, s * 1.5, 0.02); g.add(fl2);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide })); ring.visible = false; scene.add(ring);
  return { g, ring, ti, x, z, s };
});
const puffSea = [k.puffs(4), k.puffs(4), k.puffs(4)];
const sweatSea = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });

// burbuja de pensamiento con árboles
const bub = new THREE.Group(); scene.add(bub);
{ disc(bub, 0.5, INK, 0, 0, 0); disc(bub, 0.45, 0xffffff, 0, 0, 0.01);
  for (const [x, hh, col] of [[-0.24, 1.5, 0x5fae4d], [0.02, 2.0, 0x4a9a62], [0.26, 1.3, 0x6dbb58]]) { const tg = tree(bub, x, 0, { h: hh, leaf: col }); tg.scale.setScalar(0.17); tg.position.set(x, -0.3, 0.1); }
  const dots = [[-0.58, -0.62, 0.1], [-0.8, -0.82, 0.06]].map(([x, y, r]) => { disc(bub, r + 0.02, INK, x, y, 0); disc(bub, r, 0xffffff, x, y, 0.01); }); }

// fósiles
const SCALES = Array.from({ length: 12 }, (_, i) => { const g = k.poly(scene, [[0, 0.055], [0.04, 0], [0, -0.055], [-0.04, 0]], 0xcfdbe6, 0.014); g.visible = false; return g; });
const sand = block(scene, 0xe9d49a, -1.9, 1.9, 0, 0.1, 1.2, 0.35, 0.012); sand.visible = false;
const slab = new THREE.Group(); scene.add(slab); slab.position.set(SEA + 0.55, 0, 0.9);
{ block(slab, 0x9a9488, -0.55, 0.55, 0, 0.62, 0.06, -0.06, 0.02);
  picture(slab, 0.98, 0.5, 0, 0.32, 0.07, (g, W, H) => {
    g.fillStyle = '#cdbf9e'; g.fillRect(0, 0, W, H);
    for (let r = 0; r < 6; r++) for (let q = 0; q < 9; q++) { const x = (q + (r % 2 ? 0.5 : 0)) * W / 8.4 + 14, y = r * H / 5.6 + 18, s = W / 22; g.fillStyle = '#6f6657'; g.beginPath(); g.moveTo(x, y - s * 1.2); g.lineTo(x + s, y); g.lineTo(x, y + s * 1.2); g.lineTo(x - s, y); g.closePath(); g.fill(); g.fillStyle = '#e8ddc0'; g.beginPath(); g.moveTo(x, y - s * 0.85); g.lineTo(x + s * 0.65, y); g.lineTo(x, y + s * 0.85); g.lineTo(x - s * 0.65, y); g.closePath(); g.fill(); }
  }, 512); }

// =====================================================================================
// TIERRA ANTIGUA (x = 40)
// =====================================================================================
const skyL = backdrop(LAND, [[0, '#5fb0ea'], [0.5, '#bfe6f7'], [1, '#fdf3d6']], -14, 56, 34, 8);
surface(scene, tex.cobble({ base: '#b3a58b', line: '#85785f', rows: 6, cols: 8 }, 12, 8), 36, 28, LAND, 0.001, 0, true);
{ const sea = new THREE.Mesh(new THREE.PlaneGeometry(10, 28), new THREE.MeshLambertMaterial({ color: 0x3f9fd0 })); sea.rotation.x = -PI / 2; sea.position.set(LAND - 7.4, 0.006, 0); scene.add(sea); sea.receiveShadow = true;
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 28), new THREE.MeshBasicMaterial({ color: 0xffffff })); foam.rotation.x = -PI / 2; foam.position.set(LAND - 2.4, 0.01, 0); scene.add(foam); }
const waves = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.rotation.x = -PI / 2; scene.add(m); return m; });
const volc = new THREE.Group(); volc.position.set(LAND + 1.6, 0, -3.4); scene.add(volc);
{ const v = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.9, 2.7, 6), flat(0x7a5a48)), 0.05); v.position.y = 1.35; volc.add(v);
  const cap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 0.2, 10), flat(0xff6a2a)), 0.03); cap.position.y = 2.6; volc.add(cap);
  for (const [x, y, r] of [[-0.8, 0.8, 0.22], [0.7, 0.5, 0.3], [0.1, 1.5, 0.18]]) sphere(volc, r, 0x5f463a, x, y, 1.0, 1, 0.7, 1, 0.03); }
const lava = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), basic(0xff7a2a)); m.visible = false; scene.add(m); return m; });
const smokeV = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0x6a6270, transparent: true })); scene.add(m); return m; });
const ERUPT = [c[1] + 0.6, c[1] + 2.2, c[1] + 3.6, c[3] + 1.15, c[3] + 3.35, c[4] + 0.87, c[4] + 2.07];
const mossSpots = [[-0.6, 0.2], [0.5, 0.5], [-1.4, -0.5], [1.2, -0.3], [0.1, -0.8], [-2.0, 0.7], [1.9, 0.6], [-0.9, -1.6], [0.9, -1.5], [2.4, -0.8], [-2.5, -0.3], [0.3, 1.0], [-1.7, 1.2], [1.5, 1.3]]
  .map(([x, z], i) => { const m = sphere(scene, 0.17 + 0.06 * rnd(i), i % 2 ? 0x6cc26a : 0x4a9a50, LAND + x, 0, z, 1.3, 0.42, 1.1, 0.03); m.userData.base = 0.17 + 0.06 * rnd(i); return m; });
const sunG = new THREE.Group(); scene.add(sunG); { disc(sunG, 0.62, INK, 0, 0, 0); disc(sunG, 0.56, 0xffd23a, 0, 0, 0.01); }
const moonG = new THREE.Group(); scene.add(moonG); { disc(moonG, 0.46, INK, 0, 0, 0); disc(moonG, 0.41, 0xe9eaf5, 0, 0, 0.01); disc(moonG, 0.08, 0xc2c4d6, -0.1, 0.1, 0.02); disc(moonG, 0.06, 0xc2c4d6, 0.1, -0.12, 0.02); }
k.cloud(LAND - 3, 5.5, -12, 1.2); k.cloud(LAND + 3, 6.8, -12, 1.0); k.cloud(LAND + 0.5, 4.6, -12, 0.8);
const moss = makeBlob({ color: 0x59b05a });
const noSign = new THREE.Group(); scene.add(noSign);
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.09, 8, 36), basic(0xd63c3c)); noSign.add(ring);
  disc(noSign, 0.6, 0xffffff, 0, 0, -0.02); const tg = new THREE.Group(); noSign.add(tg);
  block(tg, 0x8a5a33, -0.05, 0.05, -0.35, 0.0, 0.01, -0.01, 0.012); [[0, 0.22, 0.28], [-0.2, 0.08, 0.2], [0.2, 0.08, 0.2]].forEach(([x, y, r]) => disc(tg, r, 0x5fae4d, x, y, 0.02));
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.02), basic(0xd63c3c)); bar.rotation.z = PI / 4; bar.position.z = 0.05; noSign.add(bar); }

// =====================================================================================
// BOSQUE (x = 120)
// =====================================================================================
backdrop(FOR, [[0, '#5fb0ea'], [0.5, '#bfe6f7'], [1, '#fdf3d6']], -14, 56, 34, 8);
surface(scene, tex.grass({}, 14, 10), 36, 28, FOR, 0.001, 0, true);
hills(scene, FOR, -11, [[-4, 4.2, 0xa9d3a2], [3, 5.0, 0x97c88f], [8, 3.6, 0xa9d3a2]]); k.cloud(FOR - 2.8, 5.8, -12, 1.2); k.cloud(FOR + 3.2, 7.0, -12, 1.0);
const FT = [[0.0, 0.2, 2.6, 0x5fae4d], [-2.6, -2.0, 2.8, 0x4a9a62], [-1.7, -1.0, 2.4, 0x6dbb58], [1.5, -1.5, 3.0, 0x5fae4d], [2.4, -2.2, 2.6, 0x4a9a62], [-0.9, -3.0, 3.2, 0x6dbb58], [0.9, -3.4, 2.4, 0x5fae4d], [-2.2, -4.0, 3.4, 0x4a9a62], [2.0, -3.8, 2.9, 0x6dbb58], [0.3, -2.2, 3.4, 0x5fae4d], [3.4, -1.0, 2.7, 0x4a9a62], [-3.4, -1.2, 3.0, 0x6dbb58]]
  .map(([x, z, h, leaf]) => { const g = k.tree(FOR + x, z, { h, leaf }); block(g, 0x8a5a33, -0.08, 0.08, 0, h * 0.8, 0.08, -0.08, 0.016); g.scale.setScalar(0.001); return { g, x: FOR + x, z, h }; });
const seed = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), flat(0x8a5a33)), 0.015); seed.scale.set(1, 1.4, 1); scene.add(seed);
const mossF = makeBlob({ color: 0x59b05a });
const flowersF = Array.from({ length: 8 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), flat([0xffd23a, 0xf36a8a, 0xffffff][i % 3])), 0.012); m.position.set(FOR + (rnd(i + 3) - 0.5) * 6, 0.07, rnd(i + 20) * 2 - 0.5); scene.add(m); m.scale.setScalar(0.001); return m; });

// =====================================================================================
// LÍNEA DE TIEMPO (x = 80)
// =====================================================================================
backdrop(TL, [[0, '#2e4b86'], [1, '#1b2a55']], -6, 40, 24, 4);
picture(scene, 12, 12, TL, 2.3, -5.9, (g, W, H) => { g.fillStyle = 'rgba(255,255,255,0.10)'; for (let i = 0; i < 60; i++) { const r = Math.abs(Math.sin(i * 91.7) * 43758.5) % 1, q = Math.abs(Math.sin(i * 12.3 + 5) * 9871.3) % 1; g.beginPath(); g.arc(r * W, q * H, 2 + (i % 3), 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 2; for (let i = 0; i < 13; i++) { g.beginPath(); g.moveTo(0, i * H / 12); g.lineTo(W, i * H / 12); g.stroke(); } }, 512);
const LXL = TL - 0.3;                                                   // x de la línea
k.plane(scene, INK, 0.2, 1.7, LXL, 2.05, 0.0); k.plane(scene, 0xffffff, 0.12, 1.7, LXL, 2.05, 0.01);
const ticks = Array.from({ length: 6 }, (_, i) => k.plane(scene, INK, 0.4, 0.05, LXL, 1.4 + i * 0.28, 0.02));
disc(scene, 0.72, INK, LXL, 0.8, 0.0); disc(scene, 0.67, 0x3fa4dc, LXL, 0.8, 0.01); disc(scene, 0.5, 0x6cc8f0, LXL, 0.8, 0.012, 0.44);
disc(scene, 0.72, INK, LXL, 3.3, 0.0); disc(scene, 0.67, 0x8fd06a, LXL, 3.3, 0.01);
const tlTree = tree(scene, LXL, 0.05, { h: 2.4, leaf: 0x4a9a62 }); tlTree.scale.setScalar(0.001); tlTree.position.y = 3.2;
const orb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), flat(0xffd23a)), 0.02); scene.add(orb);
const bracket = new THREE.Group(); bracket.position.set(LXL + 0.28, 0.8, 0.02); scene.add(bracket);
{ k.poly(bracket, [[0, 0], [0.22, 0], [0.22, 2.5], [0, 2.5], [0, 2.35], [0.1, 2.35], [0.1, 0.15], [0, 0.15]], 0xffd23a, 0.035); }
const bubTL = makeBubbles(LXL, 9, 0.9, 0.4, 1.4, 0.0, 0.1);
const clockHand = new THREE.Group(); scene.add(clockHand);
{ disc(clockHand, 0.3, INK, 0, 0, 0); disc(clockHand, 0.26, 0xffffff, 0, 0, 0.01); const h1 = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.2), INK); h1.position.set(0, 0.08, 0.02); clockHand.add(h1); clockHand.userData.h = h1; }

// =====================================================================================
// ORILLA (x = 160)
// =====================================================================================
picture(scene, 16, 10, SHO, 1.25, -3.0, (g, W, H) => {
  const sy = H * 0.42; const sk = g.createLinearGradient(0, 0, 0, sy); sk.addColorStop(0, '#5fb0ea'); sk.addColorStop(1, '#cfeefa'); g.fillStyle = sk; g.fillRect(0, 0, W, sy);
  const sw = g.createLinearGradient(0, sy, 0, H); sw.addColorStop(0, '#46b4e6'); sw.addColorStop(1, '#1a5f94'); g.fillStyle = sw; g.fillRect(0, sy, W, H - sy);
  g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= W; x += 8) { const y = sy + 5 * Math.sin(x / 16); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
}, 512);
block(scene, 0x8a6a45, SHO + 0.4, SHO + 7, -2.5, 1.9, 0.5, -2.8, 0.03);
block(scene, 0x6dbb58, SHO + 0.4, SHO + 7, 1.9, 2.0, 0.52, -2.82, 0.03);
for (const [x, y] of [[0.9, 1.4], [1.6, 0.7], [2.3, 1.2], [3.0, 0.3], [0.8, 0.2]]) sphere(scene, 0.12, 0x6e5238, SHO + x, y, 0.5, 1.4, 0.8, 0.2, 0.02);
const shoreTrees = [[0.75, -0.5, 1.5, 0x5fae4d], [1.35, -1.3, 2.0, 0x4a9a62], [1.95, -0.7, 1.7, 0x6dbb58], [2.4, -1.6, 2.2, 0x5fae4d]].map(([x, z, h, leaf]) => { const g = k.tree(SHO + x, z, { h, leaf }); block(g, 0x8a5a33, -0.08, 0.08, 0, h * 0.8, 0.08, -0.08, 0.016); g.position.y = 2.0; g.scale.setScalar(0.001); return { g, x: SHO + x, z, h }; });
const bubSho = makeBubbles(SHO, 14, 3.0, 0.1, 1.85, -1.5, 0.6);
const fishSho = [[0xff9a3c, -0.6, 0.5, 0], [0xffd23a, -0.2, 0.9, 2], [0x3fbfa8, -1.0, 1.4, 4]].map(([col, cx, cy, ph]) => ({ ...makeFish(col), cx: SHO + cx, cy, ph }));

// =====================================================================================
// POSES
// =====================================================================================
function poseSea(t) {
  rays.forEach((m, i) => { m.material.opacity = 0.07 + 0.05 * Math.sin(t * 0.8 + i * 1.7); m.position.x = SEA + [-3, -1.2, 1.1, 3.0][i] + 0.3 * Math.sin(t * 0.3 + i); });
  weeds.forEach(f => f(t)); bubSea(t); bubTL(t); bubSho(t);
  const flee = (t >= METEORS[0][0] + 0.7 && t < c[7]) ? prog(t, METEORS[0][0] + 0.7, METEORS[0][0] + 1.2) * (1 - prog(t, c[6] + 2.36, c[6] + 2.86)) : 0;
  fishes.forEach((f, i) => {
    const a = t * f.sp + f.ph, dx = Math.cos(a) * f.ax * f.sp, side = dx >= 0 ? 1 : -1;
    const x = f.cx + Math.sin(a) * f.ax + side * 0 + (i % 2 ? 1 : -1) * 7 * flee, y = f.cy + Math.sin(a * 1.4) * 0.35;
    f.g.position.set(x, y, f.z); f.g.rotation.y = side > 0 ? 0 : PI; f.g.scale.setScalar(f.s); f.tl.rotation.y = 0.7 * Math.sin(t * 12 + i);
  });
  fishSho.forEach((f, i) => { const a = t * 0.7 + f.ph; f.g.position.set(f.cx + 0.7 * Math.sin(a), f.cy + 0.15 * Math.sin(a * 1.7), -0.9); f.g.rotation.y = Math.cos(a) > 0 ? 0 : PI; f.g.scale.setScalar(0.9); f.tl.rotation.y = 0.7 * Math.sin(t * 12 + i); });
}

function poseSharkA(t) {
  let p = null;
  if (t < c[1] + 0.2) {                                                  // gancho: llega, mira cámara, nada hacia la derecha y sale
    const arrive = ease(clamp01(t / 1.5)), swim = ease(clamp01((t - 2.55) / 2.75)), exit = ease(clamp01((t - 5.3) / 0.9));
    const x = lerp(-1.15, 0.0, arrive) + 1.15 * swim + 2.3 * exit;
    const face = lerp(-0.1, -0.85, ease(clamp01((t - 0.6) / 0.9))) + 0.7 * ease(clamp01((t - 2.5) / 0.7));
    p = { x, y: 1.45 + 0.05 * Math.sin(t * 2.1), z: 0, s: 0.72, face, ph: t * (t < 1.5 || t > 2.5 ? 7 : 3.2), tail: t < 1.5 || t > 2.5 ? 0.5 : 0.25, pitch: 0.06 * Math.sin(t * 2.2),
      open: t > T_arb && t < T_arb + 0.8 ? 0.35 : 0, blink: blinkAt(t, 0.2), ...moodAt(t, [[0, 'neutral'], [T_arb, 'surprised'], [T_nad - 0.1, 'happy'], [T_nad + 1.5, 'neutral']]) };
    if (t > T_arb + 0.8) p.open = 0.08 * (1 + Math.sin(t * 3));
  } else if (t >= 9.95 + D && t < c[3]) {                                    // entra el tiburón de hoy
    const e = ease(clamp01((t - 9.95 - D) / 0.95));
    p = { x: lerp(-2.5, 0.0, e), y: 1.5 + 0.04 * Math.sin(t * 2), z: 0, s: 0.72, face: lerp(-0.1, -0.8, ease(clamp01((t - 10.4 - D) / 0.5))), ph: t * (e < 1 ? 7 : 3), tail: e < 1 ? 0.5 : 0.25, blink: blinkAt(t, 0.2), open: t > T_tib ? 0.25 : 0, mood: t > T_tib - 0.1 ? 'happy' : 'neutral' };
  } else if (t >= c[6] && t < c[7]) {                                    // extinciones
    const hit = METEORS.reduce((a, m) => a + hop(t, m[0] - 0.05, 0.18, 0.45), 0);
    const dodge = METEORS.reduce((a, m) => a + 0.1 * Math.sin((t - m[0]) * 25) * win(t, m[0], m[0] + 0.5, 0.15), 0);
    p = { x: 0.1 + dodge, y: 1.45 + hit + 0.04 * Math.sin(t * 2.2), z: 0, s: 0.72, face: -0.85, ph: t * 3.5, tail: 0.3 + 0.3 * Math.min(hit * 3, 1), pitch: 0.04 * Math.sin(t * 2.2), blink: blinkAt(t, 0.2),
      open: t > c[6] + 2.41 ? 0.3 : 0, ...moodAt(t, [[c[6], 'neutral'], [T_sob + 0.1, 'surprised'], [METEORS[0][0] + 0.6, 'angry'], [c[6] + 2.36, 'happy']]) };
  }
  if (!p) { sharkA.pose({ s: 0 }); bub.visible = false; k.glyphAt(bang, T.a.set(0, 0, 0), 0, 0, 0, 0); return; }
  sharkA.pose(p);
  // burbuja de pensamiento (gancho)
  const bk = popIn(t, T_arb + 0.1, c[1] - 0.05, 0.3) * (t < c[1] ? 1 : 0);
  bub.visible = bk > 0.01; if (bub.visible) { const big = 1 + 0.45 * win(t, T_bosq - 0.05, T_bosq + 0.6, 0.15); bub.position.set(p.x + 0.1, p.y + 0.95 + 0.04 * Math.sin(t * 3), 0.6); bub.scale.setScalar(Math.max(bk * big * 0.9, 0.001)); bub.rotation.z = 0.05 * Math.sin(t * 2); }
  // signo de exclamación y gotas en las extinciones
  const ex = t >= c[6] && t < c[7] ? popIn(t, T_sob + 0.1, T_sob + 1.0) : 0;
  k.glyphAt(bang, T.a.set(p.x, p.y, 0.5), 0.22, 0.65, ex, 0.12 * Math.sin(t * 9));
}
bub.visible = false;

function poseAncient(t) {
  const on = t >= c[2] - 0.1 && t < 9.4 + D; const e = lin(t, 5.84 + D, 8.9 + D);
  const x = lerp(-2.6, 2.7, e);
  sharkAnc.pose({ x, y: 1.0 + 0.07 * Math.sin(t * 3), z: 0.55, s: on ? 0.42 : 0, face: -0.12, ph: t * 8, tail: 0.5, pitch: 0.05 * Math.sin(t * 3), blink: blinkAt(t, 0.7), mood: 'neutral', open: 0.1 });
  SCALES.forEach((g, i) => {
    const xs = -1.4 + i * 0.23, ts = 5.84 + D + (xs + 2.6) / 5.3 * 3.06, u = (t - ts) / 0.85;
    g.visible = t >= ts && t < c[3];
    if (!g.visible) return;
    const fall = clamp01(u);
    g.position.set(SEA + xs - 0.1 + 0.08 * Math.sin(t * 5 + i) * (1 - fall), lerp(0.95, 0.04, fall * fall), 0.55 + 0.08 * ((i * 5) % 4) - 0.1);
    g.rotation.z = u * 5 + i; g.rotation.x = fall < 1 ? 0 : -1.4; g.rotation.y = 0;
  });
  const sd = prog(t, 8.7 + D, 9.3 + D); sand.visible = sd > 0.01 && t < 10.4 + D; sand.scale.y = Math.max(sd, 0.001); sand.position.y = 0.05 * sd;
  const sandOut = prog(t, 9.9 + D, 10.4 + D);
  sand.visible = sd > 0.01 && sandOut < 1; sand.position.y = 0.05 * sd - 0.12 * sandOut;
  const sp = popIn(t, T_fos - 0.05, END + 5, 0.4);
  slab.visible = t >= T_fos - 0.05 && t < c[3]; slab.scale.setScalar(Math.max(sp, 0.001)); slab.rotation.z = 0.04 * Math.sin(t * 10) * win(t, T_fos, T_fos + 0.7, 0.2);
  [0, 1, 2].forEach(i => spark(i, SEA + 0.55 + (i - 1) * 0.5, 0.65 + 0.1 * i, 1.0, popIn(t, T_fos + 0.05 * i, T_fos + 0.9 + 0.05 * i), 0, 0, t * 2 + i));
}

function poseLand(t) {
  const f1 = t >= c[1] && t < c[2], f4 = t >= c[4] && t < T_rec - 0.05, on = f1 || (t >= c[3] && t < T_rec - 0.05), tlOn = f1 || f4;
  // sol y luna (el tiempo pasa)
  const ang = t < c[2] ? 1.95 + (t - c[1]) * PI * 0.95 : t < c[4] ? 1.95 + 0.12 * (t - c[3]) : 1.95 + 0.12 * (c[4] - c[3]) + (t - c[4]) * PI * 0.95;
  const cx = LAND + 3.4 * Math.cos(ang), cy = 3.0 + 4.6 * Math.sin(ang);
  sunG.position.set(cx, cy, -13.4); moonG.position.set(LAND - 3.4 * Math.cos(ang), 3.0 - 4.6 * Math.sin(ang), -13.4); sunG.rotation.z = t * 0.5;
  const night = clamp01(-Math.sin(ang) * 1.6 + 0.2) * (tlOn ? 1 : 0);
  skyL.material.color.setRGB(lerp(1, 0.32, night), lerp(1, 0.36, night), lerp(1, 0.62, night));
  // olas
  waves.forEach((m, i) => { const u = ((t * 0.4 + i / 6) % 1); m.position.set(LAND - 7 + 4.4 * u, 0.012, -9 + i * 3.2); m.material.opacity = Math.sin(u * PI) * 0.9; m.scale.x = 0.6 + 1.2 * u; });
  // volcán: erupciones y humo
  const e = ERUPT.filter(x => x <= t).pop();
  lava.forEach((m, i) => { const u = e === undefined ? -1 : t - e - i * 0.03; m.visible = on && u > 0 && u < 1.7; if (!m.visible) return; const a = (i / 12) * PI * 2, vx = Math.cos(a) * 0.9 + (i % 2 ? 0.3 : -0.3), vy = 3.2 + 1.2 * ((i * 7) % 5) / 5;
    m.position.set(LAND + 1.6 + vx * u * 0.7, 2.7 + vy * u - 2.4 * u * u * 1.1, -3.3 + Math.sin(a) * 0.6 * u); m.scale.setScalar(0.8 + 0.5 * ((i * 3) % 4) / 4); });
  smokeV.forEach((m, i) => { const u = ((t * 0.35 + i / 6) % 1); m.position.set(LAND + 1.6 + 0.5 * u + 0.1 * Math.sin(t + i), 2.8 + 2.2 * u, -3.3); m.scale.setScalar(0.5 + 1.5 * u); m.material.opacity = 0.7 * (1 - u); });
  volc.scale.y = 1 + 0.03 * Math.sin(t * 20) * (e !== undefined && t - e < 0.5 ? 1 : 0);
  // musgo (plantas)
  mossSpots.forEach((m, i) => { const t0 = i < 5 ? c[1] + 0.3 + 0.35 * i : i < 9 ? T_plan - 0.3 + 0.2 * (i - 5) : c[4] + 0.3 * (i - 9); const g = on ? popIn(t, t0, END + 9, 0.3) : 0; m.scale.set(1.3 * Math.max(g, 0.001), 0.42 * Math.max(g, 0.001), 1.1 * Math.max(g, 0.001)); m.visible = g > 0.01; });
  // el musguito
  const cr = 0.34, stretch = 1 + 0.35 * win(t, T_alto - 0.1, T_alto + 1.0, 0.2) + 0.45 * win(t, T_sin - 0.4, T_sin + 0.7, 0.2);
  const tired = t >= T_dec + 1.3;
  const sq = (stretch + 0.04 * Math.sin(t * 3)) * (tired ? 1 - 0.1 * win(t, T_dec + 1.3, T_sin - 0.4, 0.4) : 1) * settle(t, c[1] + 0.35, 0.12);
  moss.pose({ x: LAND - 0.2, y: cr * sq + hop(t, T_mus, 0.12, 0.35), z: 0.35, r: on ? cr * popIn(t, c[1] + 0.05, END + 9, 0.35) : 0, squash: sq, t, kk: 0.4, look: t < T_alto + 1 ? V(LAND, 3.2, 3) : V(LAND + 0.5, 1.2, 4),
    ...moodAt(t, [[c[1], 'neutral'], [T_tard, 'worried'], [c[3], 'neutral'], [T_nada, 'worried'], [T_mus - 0.2, 'neutral'], [T_dec, 'surprised'], [T_dec + 1.3, 'worried'], [T_sin, 'surprised']]) });
  // signos
  k.glyphAt(qMark, T.a.set(LAND - 0.2, 1.05, 0.5), 0.1, 0.35, on ? popIn(t, T_nada + 0.1, T_alto + 1.3) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(bangC, T.a.set(LAND - 0.2, 1.0, 0.5), 0.2, 0.4, on ? popIn(t, T_dec, T_dec + 1.0) : 0, 0.1 * Math.sin(t * 9));
  // prohibido árbol
  const ns = on ? Math.max(popIn(t, T_tard - 0.1, c[2] - 0.1, 0.3) * (f1 ? 1 : 0), popIn(t, T_sin + 0.05, T_rec - 0.05, 0.3) * (f4 ? 1 : 0)) : 0; noSign.visible = ns > 0.01; noSign.position.set(LAND + 0.3, 1.35, 0.9); noSign.scale.setScalar(Math.max(ns, 0.001) * 0.7); noSign.rotation.z = 0.12 * Math.sin(t * 6) * win(t, T_arbol, T_arbol + 0.8, 0.2);
}

function poseForest(t) {
  const on = t >= T_rec - 0.05 && t < c[5];
  // semilla que cae y brota
  const sd = lin(t, T_rec, T_385 - 0.1), planted = t >= T_385 - 0.05;
  seed.visible = on && !planted; seed.position.set(FOR + 0.1, lerp(5, 0.08, sd * sd), 0.25); seed.rotation.z = sd * 7;
  const FIRST = T_385;                                           // el primer arbolito
  FT.forEach((o, i) => {
    let sc = 0;
    if (i === 0) sc = on ? back(lin(t, FIRST, FIRST + 1.1)) * (t < T_brot ? 0.38 : 1) + (t >= T_brot ? (1 - 0.38) * 0 : 0) : 0;
    if (i === 0 && t >= T_brot) sc = lerp(0.38, 1, back(lin(t, T_brot, T_brot + 0.5)));
    if (i > 0) sc = on ? back(lin(t, T_brot + 0.12 * (i - 1) + 0.05, T_brot + 0.12 * (i - 1) + 0.55)) : 0;
    o.g.scale.setScalar(Math.max(sc, 0.001)); o.g.visible = sc > 0.004;
  });
  flowersF.forEach((m, i) => { const g = on ? popIn(t, T_bosques - 0.3 + 0.1 * i, END + 9, 0.3) : 0; m.scale.setScalar(Math.max(g, 0.001) * 1.0); });
  // destellos en los brotes
  [0, 1, 2, 3, 4, 5].forEach(i => { const o = FT[i], t0 = i === 0 ? FIRST + 0.3 : T_brot + 0.12 * (i - 1) + 0.1; spark(6 + i, o.x, 0.5, o.z + 0.4, on ? popIn(t, t0, t0 + 0.8) : 0, 0.35 * (i % 2 ? 1 : -1), 0.4, t * 2 + i); });
  const cr = 0.34;
  mossF.pose({ x: FOR - 0.5, y: cr + hop(t, T_385 + 0.5, 0.2, 0.4) + hop(t, T_brot, 0.22, 0.45), z: 0.4, r: on ? cr * popIn(t, T_rec + 0.05, END + 9, 0.3) : 0, squash: settle(t, T_385 + 0.5, 0.12) * (1 + 0.04 * Math.sin(t * 3)), t, kk: 1.1, look: V(FOR, 1.2, 3.2),
    ...moodAt(t, [[T_rec, 'neutral'], [FIRST - 0.2, 'surprised'], [T_brot + 0.3, 'happy']]) });
}

function poseTimeline(t) {
  const on = t >= c[5] && t < c[6];
  // tiburón en la pocita: nada en círculos
  const a = t * 1.7, px = LXL + 0.2 * Math.cos(a), py = 0.8 + 0.07 * Math.sin(a);
  sharkT.pose({ x: px, y: py, z: 0.15, s: on ? 0.3 * popIn(t, c[5], END + 9, 0.3) : 0, face: Math.sin(a) < 0 ? -0.1 : PI - 0.1, ph: t * 8, tail: 0.5, blink: blinkAt(t, 0.3), mood: 'neutral', open: 0.15 + 0.1 * win(t, T_nadando, T_nadando + 1.0, 0.2) });
  tlTree.visible = on; tlTree.scale.setScalar(on ? 0.34 * Math.max(back(lin(t, c[5] + 0.05, c[5] + 0.5)), 0.001) : 0.001); tlTree.position.y = 2.95;
  const tb = on ? 1 : 0;
  // orbe de "tiempo" que sube por la línea
  const u = ((t - c[5]) * 0.9) % 1; orb.visible = on; orb.position.set(LXL, lerp(1.4, 2.7, u), 0.05); orb.scale.setScalar(0.9 + 0.2 * Math.sin(t * 12));
  // llave: de 450 a 385 (se ve crecer)
  const bk = on ? prog(t, T_60 - 0.3, T_60 + 0.9) : 0; bracket.visible = bk > 0.01; bracket.scale.y = Math.max(bk, 0.001);
  clockHand.visible = false;
  [12, 13, 14].forEach((j, i) => spark(j, LXL, 3.3, 0.4, on ? popIn(t, c[5] + 0.1 + 0.1 * i, c[5] + 1.0 + 0.1 * i) : 0, [-0.45, 0.4, 0.05][i], [0.1, 0.35, 0.65][i], t * 2 + i));
}

function poseShore(t) {
  const on = t >= c[7];
  const sw = 0.1 * Math.sin(t * 1.3);
  const face = lerp(-0.85, -0.55, prog(t, T_ya - 0.2, T_ya + 0.4));
  sharkS.pose({ x: SHO - 0.45 + sw, y: 0.95 + 0.05 * Math.sin(t * 1.8), z: 0.1, s: on ? 0.62 * popIn(t, c[7], END + 9, 0.3) : 0, face, ph: t * 3.2, tail: 0.28, pitch: 0.04 * Math.sin(t * 1.8), blink: blinkAt(t, 0.9),
    open: t > T_ya ? 0.25 * win(t, T_ya, END + 2, 0.3) : 0, ...moodAt(t, [[c[7], 'neutral'], [T_vieron, 'surprised'], [T_nacer + 0.5, 'neutral'], [T_ya - 0.1, 'sly'], [T_rato - 0.3, 'happy']]) });
  shoreTrees.forEach((o, i) => { const t0 = T_nacer + 0.1 + 0.3 * i, g = on ? back(lin(t, t0, t0 + 0.7)) : 0; o.g.scale.setScalar(Math.max(g * (i === 0 && t < T_bosq2 ? 0.5 : 1), 0.001)); o.g.visible = g > 0.004; if (i === 0 && t >= T_bosq2) o.g.scale.setScalar(lerp(0.5, 1, back(lin(t, T_bosq2, T_bosq2 + 0.5)))); });
  shoreTrees.forEach((o, i) => { const t0 = T_nacer + 0.1 + 0.3 * i; spark(15 + i, o.x, 2.2, 0.6, on ? popIn(t, t0 + 0.15, t0 + 0.9) : 0, 0.3, 0.2, t * 2 + i); });
  k.glyphAt(zzz, T.a.set(SHO - 0.2, 1.5, 0.5), 0.0, 0.0, on ? popIn(t, T_ya + 0.1, END + 9) * (0.8 + 0.2 * Math.sin(t * 3)) : 0, 0.15 * Math.sin(t * 2));
  k.glyphAt(zzz2, T.a.set(SHO + 0.1, 1.75, 0.5), 0.0, 0.0, on ? popIn(t, T_ya + 0.45, END + 9) * (0.8 + 0.2 * Math.sin(t * 3 + 1)) : 0, 0.15 * Math.sin(t * 2 + 1));
}

function poseMeteors(t) {
  meteors.forEach((m, j) => {
    const dur = 0.8, ts = m.ti - dur, u = (t - ts) / dur, on = u >= 0 && u < 1;
    const sx = m.x + 2.6, sy = 6.2, ex = m.x, ey = 0.35;
    m.g.visible = on; if (on) { m.g.position.set(lerp(sx, ex, u * u), lerp(sy, ey, u * u), m.z); const dx = sx - ex, dy = sy - ey; m.g.rotation.z = Math.atan2(-dx, dy); m.g.rotation.x = 0; m.g.children[0].rotation.z = t * 8; }
    // impacto
    const q = (t - m.ti) / 0.9, hit = q >= 0 && q < 1;
    m.ring.visible = hit; if (hit) { m.ring.position.set(m.x, 0.5 + 0.8 * q * 0.3, m.z + 0.05); m.ring.scale.setScalar(1 + 7 * q); m.ring.material.opacity = 1 - q; }
    puffSea[j](t, m.ti, m.x, m.z, 1, 0.25); puffSea[j](t, m.ti + 0.03, m.x, m.z, -1, 0.25);
    spark(3 + j, m.x, 0.7, m.z + 0.3, hit ? popIn(t, m.ti, m.ti + 0.8) : 0, 0, 0.5, t * 3);
  });
}

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [0, 1.55, 8.6], look: [0, 1.45, 0] },
  { t: 1.4, pos: [0.0, 1.6, 5.2], look: [0, 1.5, 0] },
  { t: T_nad - 0.1, pos: [0.25, 1.65, 4.9], look: [0.25, 1.6, 0] },
  { t: 3.55, pos: [0.4, 1.5, 8.6], look: [0.4, 1.45, 0] },
  { t: T_bosq - 0.4, pos: [0.7, 1.7, 6.8], look: [0.7, 1.75, 0] },
  { t: c[1], pos: [LAND + 0.1, 1.5, 7.0], look: [LAND + 0.1, 1.9, 0], cut: true },
  { t: T_ven - 0.1, pos: [LAND - 0.15, 0.95, 4.8], look: [LAND - 0.15, 0.85, 0] },
  { t: T_tard - 0.25, pos: [LAND + 0.5, 1.6, 8.4], look: [LAND + 0.5, 1.9, 0] },
  { t: c[2], pos: [0, 1.3, 7.6], look: [0, 1.0, 0], cut: true },
  { t: 6.55 + D, pos: [-1.35, 1.1, 6.2], look: [-1.35, 1.0, 0] },
  { t: 8.1 + D, pos: [1.2, 1.0, 6.2], look: [1.2, 0.9, 0], glide: true },
  { t: 8.6 + D, pos: [0.3, 0.95, 4.6], look: [0.3, 0.5, 0] },
  { t: T_fos - 0.05, pos: [0.5, 1.0, 6.0], look: [0.52, 0.5, 0] },
  { t: 9.9 + D, pos: [0.1, 1.4, 8.4], look: [0.1, 1.3, 0] },
  { t: T_tib - 0.2, pos: [-0.05, 1.55, 4.8], look: [-0.05, 1.55, 0] },
  { t: c[3], pos: [LAND, 1.5, 8.8], look: [LAND, 1.2, 0], cut: true },
  { t: T_nada - 0.3, pos: [LAND - 0.15, 0.95, 5.0], look: [LAND - 0.15, 0.85, 0] },
  { t: T_alto + 0.4, pos: [LAND - 0.2, 0.9, 4.6], look: [LAND - 0.2, 0.8, 0] },
  { t: T_plan - 0.1, pos: [LAND + 0.2, 1.0, 6.2], look: [LAND + 0.2, 0.9, 0] },
  { t: c[4], pos: [LAND + 0.1, 1.5, 7.0], look: [LAND + 0.1, 1.9, 0] },
  { t: T_dec + 1.0, pos: [LAND - 0.1, 0.95, 4.6], look: [LAND - 0.1, 0.8, 0] },
  { t: T_sin - 0.15, pos: [LAND + 0.15, 1.3, 5.8], look: [LAND + 0.15, 1.25, 0] },
  { t: T_rec - 0.05, pos: [FOR, 1.3, 6.8], look: [FOR, 0.9, 0], cut: true },
  { t: T_385 + 0.3, pos: [FOR + 0.1, 0.95, 4.4], look: [FOR + 0.1, 0.8, 0] },
  { t: T_385 + 1.1, pos: [FOR - 0.2, 0.95, 4.8], look: [FOR - 0.2, 0.85, 0] },
  { t: T_brot - 0.12, pos: [FOR, 2.2, 11.0], look: [FOR, 1.7, 0] },
  { t: T_bosques + 0.1, pos: [FOR + 0.3, 1.9, 8.4], look: [FOR + 0.3, 1.7, 0] },
  { t: c[5], pos: [LXL + 0.3, 2.1, 8.7], look: [LXL + 0.3, 2.0, 0], cut: true },
  { t: T_ll - 0.1, pos: [LXL + 0.2, 1.0, 4.9], look: [LXL + 0.2, 0.9, 0] },
  { t: T_60 - 0.1, pos: [LXL + 0.3, 2.1, 8.7], look: [LXL + 0.3, 2.0, 0] },
  { t: T_nadando - 0.2, pos: [LXL + 0.15, 0.95, 4.6], look: [LXL + 0.15, 0.9, 0] },
  { t: c[6], pos: [0, 1.55, 8.8], look: [0, 1.45, 0], cut: true },
  { t: T_sob - 0.1, pos: [0, 1.5, 6.4], look: [0, 1.55, 0] },
  { t: METEORS[0][0] + 0.45, pos: [0.25, 1.5, 5.2], look: [0.25, 1.5, 0] },
  { t: METEORS[2][0] - 0.3, pos: [0, 1.4, 7.6], look: [0, 1.4, 0] },
  { t: c[6] + 2.41, pos: [0.15, 1.5, 5.2], look: [0.15, 1.5, 0] },
  { t: c[7], pos: [SHO - 0.1, 1.2, 7.4], look: [SHO - 0.1, 1.2, 0], cut: true },
  { t: T_vieron + 0.1, pos: [SHO + 0.9, 2.5, 4.4], look: [SHO + 0.9, 2.45, 0] },
  { t: T_bosq2 - 0.15, pos: [SHO + 0.5, 2.1, 8.4], look: [SHO + 0.5, 2.0, 0] },
  { t: T_ya - 0.1, pos: [SHO - 0.4, 1.0, 4.4], look: [SHO - 0.4, 1.0, 0] },
  { t: T_rato - 0.1, pos: [SHO - 0.2, 1.0, 5.2], look: [SHO - 0.2, 1.05, 0] },
], { move: 0.16 });

// ---------- carteles ----------
tag({ text: '¿Quién llegó antes?', big: true, off: BIG, from: 0.2, to: T_arb + 0.6 });
tag({ text: 'Tiburón', at: () => T.a.set(sharkA.root.position.x, 1.6, 0.3), off: [-170, -110], from: 0.5, to: 1.6 });
tag({ text: 'Árboles', at: () => T.b.set(bub.position.x - 0.1, bub.position.y, 0.7), off: [-150, -200], from: T_arb + 0.2, to: c[1] - 0.1 });
tag({ text: '450 millones de años', big: true, off: BIG, from: T_450 - 0.1, to: T_apar + 0.7 });
tag({ text: 'Escamas fósiles', at: () => T.b.set(SEA + 0.55, 0.62, 1.0), off: [-60, -260], from: T_esc + 0.1, to: 10.0 + D });
tag({ text: 'Enorme ventaja', big: true, off: BIG, from: c[1] + 0.15, to: T_tard - 0.15 });
tag({ text: 'Tardaron mucho', big: true, off: BIG, from: T_tard - 0.1, to: c[2] - 0.1 });
tag({ text: 'Tierra: sin árboles', big: true, off: BIG, from: c[3] + 0.15, to: T_mus - 0.2 });
tag({ text: 'Solo musgo', at: () => T.b.set(LAND - 0.2, 0.8, 0.5), off: [150, -260], from: T_mus - 0.1, to: c[4] - 0.15 });
tag({ text: 'Decenas de millones', big: true, off: BIG, from: T_dec - 0.1, to: T_sin - 0.15 });
tag({ text: 'Ni un solo árbol', big: true, off: BIG, from: T_sin - 0.05, to: T_rec - 0.1 });
tag({ text: 'Hace 385 millones', big: true, off: BIG, from: T_385 - 0.2, to: T_brot - 0.15 });
tag({ text: '¡Bosques!', big: true, off: BIG, from: T_brot, to: c[5] - 0.1 });
tag({ text: 'Árbol: 385', at: () => T.b.set(LXL, 3.3, 0.3), off: [190, -150], from: c[5] + 0.2, to: c[6] - 0.2 });
tag({ text: 'Tiburón: 450', at: () => T.b.set(LXL, 0.8, 0.3), off: [190, 170], from: c[5] + 0.3, to: c[6] - 0.2 });
tag({ text: '≈ 60 millones', big: true, off: [540, 190], from: T_60 - 0.1, to: c[6] - 0.05 });
tag({ text: 'Extinciones masivas', big: true, off: BIG, from: T_ext - 0.1, to: c[7] - 0.05 });
tag({ text: 'Primer bosque', at: () => T.b.set(SHO + 1.7, 3.2, -1.0), off: [-80, -170], from: T_bosq2 - 0.2, to: T_ya - 0.2 });
tag({ text: 'Ya estaban ahí', big: true, off: BIG, from: T_ya - 0.1, to: END + 1 });

// ---------- sonidos ----------
sfx(T_arb, 'pop', 0.5); sfx(T_bosq, 'pop', 0.5);
sfx(T_apar + 0.5, 'puff', 0.4); sfx(T_fos, 'clang', 0.6); sfx(T_fos, 'boom', 0.5);
ERUPT.forEach(e => { sfx(e, 'thud', 0.5); sfx(e, 'hiss', 0.3); });
sfx(T_dec - 0.1, 'riser_to', 0.6);
sfx(T_sin + 0.05, 'thud', 0.6);
sfx(T_385, 'tap', 0.5); sfx(T_brot - 0.3, 'riser_to', 0.8); sfx(T_brot, 'boom', 0.7);
for (let i = 1; i < 5; i++) sfx(T_brot + 0.15 * i + 0.05, 'pop', 0.3);
sfx(c[5] + 0.49, 'riser_to', 0.6); sfx(T_60 - 0.3, 'riser_to', 0.5); sfx(T_60, 'boom', 0.4);
METEORS.forEach(m => { sfx(m[0] - 0.4, 'whoosh', 0.5); sfx(m[0], 'thud', 0.8); sfx(m[0] + 0.02, 'boom', 0.5); });
sfx(T_ya - 0.05, 'pop', 0.4); sfx(T_nacer + 0.1, 'pop', 0.4); sfx(T_bosq2, 'riser_to', 0.4);

k.follow(t => t < c[1] ? V(SEA, 1.3, 0) : t < c[2] ? V(LAND, 1.2, 0) : t < c[3] ? V(SEA, 1.3, 0) : t < T_rec - 0.05 ? V(LAND, 1.2, 0) : t < c[5] ? V(FOR, 1.2, 0) : t < c[6] ? V(LXL, 2, 0) : t < c[7] ? V(SEA, 1.3, 0) : V(SHO, 1.2, 0));
k.run(t => {
  poseSea(t); poseSharkA(t); poseAncient(t); poseMeteors(t); poseLand(t); poseForest(t); poseTimeline(t); poseShore(t);
});
