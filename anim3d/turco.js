// Episodio: el Turco, la "máquina" que jugaba al ajedrez (1770). Cuatro decorados uno al lado del otro en x:
// PALACIO (0: salón de Schönbrunn, el autómata, la corte), CORTE (40: el gabinete en corte, grande, con el
// jugador escondido), FUEGO (80: el museo de Filadelfia en llamas) y MAPA (120: la gira por Europa y América).
// Tiempos de out/turco/timing.json (python -m anim3d.narrar turco).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting, windowPic } from '/lib/decor.js';

const k = await setup('turco');
const { scene, c, at, END, sfx, tag, BIG } = k;
const PX = 0, CX = 40, FX = 80, MX = 120;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const smooth = u => u * u * (3 - 2 * u);

// ---------- tiempos (palabras) ----------
const setT = at('setenta', 0), maqT = at('maquina', 0), ganaT = at('gana', 0), todosT = at('todos', 0), peroT = at('pero', 0), trucoT = at('truco', 0);
const kemT = at('kempelen', c[1]), palT = at('palacio', c[1]), empT = at('emperatriz', c[1]);
const munT = at('muneco', c[2]), vesT = at('vestido', c[2]), sentT = at('sentado', c[2]), gabT = at('gabinete', c[2]), engT = at('engranajes', c[2]);
const abrenT = at('abren', c[3]), puerT = at('puertas', c[3]), mosT = at('mostrar', c[3]), noT = at('no', c[3]), nadieT = at('nadie', c[3]);
const gana2T = at('gana', c[4]), trasT = at('tras', c[4]);
const eurT = at('europa', c[5]), ameT = at('america', c[5]), ochT = at('ochenta', c[5]), hastaT = at('hasta', c[5]), frankT = at('franklin', c[5]), desT = at('desafia', c[5]);
const nueveT = at('nueve', c[6]), napT = at('napoleon', c[6]), trampaT = at('trampa', c[6]), segunT = at('segun', c[6]), terT = at('tercera', c[6]), barreT = at('barre', c[6]);
const secT = at('secreto', c[7]), adenT = at('adentro', c[7]), escT = at('esconde', c[7]), maeT = at('maestro', c[7]);
const abren2T = at('abren', c[8]), deslT = at('desliza', c[8]), asiT = at('asiento', c[8]), otroT = at('otro', c[8]);
const luzT = at('luz', c[9]), velaT = at('vela', c[9]), sigueT = at('sigue', c[9]), imanT = at('imanes', c[9]), mueveT = at('mueve', c[9]), brazoT = at('brazo', c[9]);
const turcoFT = at('turco', c[10]), quemaT = at('quema', c[10]), incT = at('incendio', c[10]), filT = at('filadelfia', c[10]), recT = at('recien', c[10]), revT = at('revela', c[10]);
const intT = at('inteligente', c[11]), senT = at('senor', c[11]), aprT = at('apretado', c[11]);

// ---------- piezas propias ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const YUP = V(0, 1, 0), va = V(0, 0, 0);
/** Cilindro de alto 1 puesto entre dos puntos (varillas, palancas). */
function rodBetween(m, a, b) { va.copy(b).sub(a); const d = va.length() || 1e-4; m.position.copy(a).addScaledVector(va, 0.5); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(YUP, va.multiplyScalar(1 / d)); }
function gearGeo(r, n, depth = 0.03) {
  const sh = new THREE.Shape(), ri = r * 0.8, st = 2 * PI / n;
  for (let i = 0; i < n; i++) {
    const a = i * st, pts = [[ri, a], [r, a + 0.2 * st], [r, a + 0.5 * st], [ri, a + 0.7 * st]];
    pts.forEach(([rr, aa], j) => { const x = rr * Math.cos(aa), y = rr * Math.sin(aa); (i === 0 && j === 0) ? sh.moveTo(x, y) : sh.lineTo(x, y); });
  }
  sh.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0, r * 0.18, 0, 2 * PI, true); sh.holes.push(hole);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, h = new THREE.Path(); h.absarc(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.13, 0, 2 * PI, true); sh.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); return g;
}
const GOLD = 0xd9a441, BRASS = 0xe0b24a, COPPER = 0xc8743a, WOOD = 0xa8683a, WOOD_D = 0x7a4424, INSIDE = 0x4a2a18;
const PW = 0xf6efdc, PB = 0x3a2433;
/** Pieza de ajedrez (peón, torre, caballo, alfil, dama, rey). */
function makePiece(type, white) {
  const g = new THREE.Group(), m = flat(white ? PW : PB), w = 0.0032;
  const add = (geo, y) => { const o = outlined(new THREE.Mesh(geo, m), w); o.position.y = y; g.add(o); return o; };
  add(new THREE.CylinderGeometry(0.019, 0.024, 0.012, 14), 0.006);
  if (type === 'p') { add(new THREE.CylinderGeometry(0.009, 0.016, 0.03, 12), 0.027); add(new THREE.SphereGeometry(0.013, 12, 8), 0.048); }
  else if (type === 'r') { add(new THREE.CylinderGeometry(0.015, 0.018, 0.045, 12), 0.034); add(new THREE.CylinderGeometry(0.02, 0.017, 0.016, 12), 0.062); }
  else if (type === 'n') { add(new THREE.CylinderGeometry(0.012, 0.017, 0.03, 12), 0.027); const h = add(new THREE.BoxGeometry(0.018, 0.036, 0.03), 0.058); h.rotation.x = -0.35; const sn = add(new THREE.BoxGeometry(0.016, 0.015, 0.026), 0.066); sn.position.z = white ? 0.018 : -0.018; }
  else if (type === 'b') { add(new THREE.CylinderGeometry(0.01, 0.017, 0.04, 12), 0.032); const h = add(new THREE.SphereGeometry(0.015, 12, 10), 0.062); h.scale.y = 1.4; add(new THREE.SphereGeometry(0.005, 6, 6), 0.086); }
  else if (type === 'q') { add(new THREE.CylinderGeometry(0.011, 0.018, 0.058, 12), 0.04); add(new THREE.SphereGeometry(0.016, 12, 8), 0.075); add(new THREE.SphereGeometry(0.007, 8, 6), 0.094); }
  else { add(new THREE.CylinderGeometry(0.012, 0.019, 0.064, 12), 0.044); add(new THREE.CylinderGeometry(0.018, 0.013, 0.016, 12), 0.083); add(new THREE.BoxGeometry(0.006, 0.03, 0.006), 0.104); add(new THREE.BoxGeometry(0.02, 0.006, 0.006), 0.106); }
  return g;
}
const sq = (i, j, out = V(0, 0, 0)) => out.set(-0.238 + 0.068 * i, 0.802, -0.218 + 0.068 * j);

/** Turbante, barba y bigote del muñeco. */
function dressTurk(tn) {
  const tb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 16), flat(0xf6f0e0)), 0.018); tb.scale.set(1.05, 0.6, 1.05); tb.position.y = 0.3; tn.head.add(tb);
  const wrap = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.055, 10, 30), flat(0xe6d9b8)), 0.012); wrap.rotation.x = PI / 2 - 0.12; wrap.position.y = 0.25; tn.head.add(wrap);
  const gem = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), flat(0xd63c3c)), 0.01); gem.position.set(0, 0.28, 0.33); tn.head.add(gem);
  const plume = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.26, 10), flat(0x2f8f6a)), 0.01); plume.position.set(0, 0.46, 0.25); plume.rotation.x = 0.45; tn.head.add(plume);
  const beard = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), flat(0x1e1a1e)), 0.012); beard.scale.set(1.15, 1.25, 0.8); beard.position.set(0, -0.3, 0.12); tn.head.add(beard);
  // fajín dorado y caftán más ancho abajo
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 24), flat(GOLD)); sash.rotation.x = PI / 2; sash.position.y = 0.72; tn.root.children[0].add(sash);
}
/** Vestido largo (cono) para las damas: tapa las piernas. */
function addDress(tn, color, trim = 0xffffff) {
  const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.5, 0.86, 26), flat(color)), 0.02); d.position.y = 0.43; tn.root.add(d);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.025, 6, 30), flat(trim)); hem.rotation.x = PI / 2; hem.position.y = 0.05; tn.root.add(hem);
  for (const y of [0.3, 0.55]) { const r = new THREE.Mesh(new THREE.TorusGeometry(lerp(0.47, 0.24, y / 0.86), 0.015, 6, 30), flat(trim)); r.rotation.x = PI / 2; r.position.y = y; tn.root.add(r); }
  return d;
}
function addWigCurls(tn, color = 0xf2f2f2) { for (const s of [-1, 1]) for (const y of [0.0, -0.11]) { const cu = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), flat(color)), 0.01); cu.position.set(s * 0.28, y, -0.05); tn.head.add(cu); } }
function addCrown(tn) {
  const g = new THREE.Group(); g.position.y = 0.3; tn.head.add(g);
  g.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.08, 20), flat(GOLD)), 0.012));
  for (let i = 0; i < 6; i++) { const a = i * PI / 3, sp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 8), flat(GOLD)), 0.008); sp.position.set(0.13 * Math.sin(a), 0.08, 0.13 * Math.cos(a)); g.add(sp); }
  const gem = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), flat(0xd63c3c)); gem.position.set(0, 0.0, 0.14); g.add(gem);
}
function addGlasses(tn) { for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.009, 6, 20), INK); r.position.set(s * 0.118, 0.01, 0.295); tn.head.add(r); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.01), INK); br.position.set(0, 0.03, 0.305); tn.head.add(br); }
function addBicorne(tn) {
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 26, 12, 0, 2 * PI, 0, PI / 2), flat(0x1e1e26)), 0.014); b.scale.set(1.6, 0.8, 0.45); b.position.y = 0.2; tn.head.add(b);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.012, 6, 30, PI), flat(GOLD)); trim.scale.set(1.6, 0.8, 1); trim.position.set(0, 0.2, 0.14); tn.head.add(trim);
  const ck = [[0.05, 0x2f4a9a], [0.035, 0xffffff], [0.02, 0xd63c3c]].map(([r, col], i) => { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 16), basic(col)); d.position.set(0.3, 0.32, 0.15 + i * 0.002); tn.head.add(d); return d; });
}

// ---------- el autómata ----------
/** Gabinete con puertas que se abren, cajón, engranajes que giran, tablero con piezas y el muñeco turco.
 *  cut: vista en corte (sin frente, puertas fantasma) para mostrar al jugador escondido. */
function makeAutomaton(x, { s = 1, cut = false, pieces = null } = {}) {
  const A = new THREE.Group(); A.position.set(x, 0, 0); A.scale.setScalar(s); scene.add(A);
  const mats = [];
  // patas con bolas
  for (const [px, pz] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) { const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), flat(GOLD)), 0.01); f.position.set(px, 0.045, pz); A.add(f); }
  block(A, WOOD_D, -0.56, 0.56, 0.08, 0.2, -0.31, 0.29, 0.016);                     // base (cajonera)
  block(A, cut ? INSIDE : WOOD_D, -0.55, 0.55, 0.2, 0.76, -0.31, -0.27, 0.014);       // fondo
  block(A, WOOD, -0.56, -0.52, 0.2, 0.76, -0.31, 0.3, 0.014); block(A, WOOD, 0.52, 0.56, 0.2, 0.76, -0.31, 0.3, 0.014);
  block(A, WOOD, -0.58, 0.58, 0.76, 0.8, -0.33, 0.32, 0.016);                         // tapa
  block(A, INSIDE, -0.52, 0.52, 0.2, 0.215, -0.27, 0.29, 0.008);                       // piso interior
  if (!cut) { block(A, WOOD_D, -0.22, -0.18, 0.2, 0.76, 0.27, 0.3, 0.012); block(A, INSIDE, -0.215, -0.195, 0.215, 0.76, -0.27, 0.27, 0.008); }
  // filetes dorados en los costados y molduras
  for (const sd of [-1, 1]) {
    const p = picture(A, 0.5, 0.46, sd * 0.562, 0.48, 0, (g, W, H) => { g.strokeStyle = '#e8c25a'; g.lineWidth = 10; g.strokeRect(16, 16, W - 32, H - 32); g.lineWidth = 5; g.strokeRect(38, 38, W - 76, H - 76); g.fillStyle = '#e8c25a'; g.beginPath(); g.moveTo(W / 2, 60); g.lineTo(W - 70, H / 2); g.lineTo(W / 2, H - 60); g.lineTo(70, H / 2); g.closePath(); g.lineWidth = 6; g.stroke(); }, 256);
    p.rotation.y = sd * PI / 2;
  }
  block(A, GOLD, -0.59, 0.59, 0.745, 0.76, 0.3, 0.335, 0.006); block(A, GOLD, -0.57, 0.57, 0.195, 0.21, 0.29, 0.315, 0.006);
  // tablero
  const board = picture(A, 0.6, 0.6, 0, 0.802, 0.02, (g, W) => {
    g.fillStyle = '#5a2e18'; g.fillRect(0, 0, W, W); const m = W * 0.047, q = (W - 2 * m) / 8;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = (i + j) % 2 ? '#e9d3a3' : '#8a5a33'; g.fillRect(m + i * q, m + j * q, q + 0.5, q + 0.5); }
    g.strokeStyle = '#e8c25a'; g.lineWidth = 6; g.strokeRect(m - 4, m - 4, W - 2 * m + 8, W - 2 * m + 8); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, W - 8);
  }, 512);
  board.rotation.x = -PI / 2;
  // puertas
  const doors = [];
  function door(hx, w, dir) {
    const g = new THREE.Group(); g.position.set(hx, 0, 0.3); A.add(g);
    const x0 = Math.min(0, dir * w), x1 = Math.max(0, dir * w), y0 = 0.215, y1 = 0.745;
    if (!cut) {
      block(g, WOOD, x0, x1, y0, y1, 0, 0.022, 0.012);
      const ip = picture(g, w * 0.78, (y1 - y0) * 0.84, dir * w / 2, (y0 + y1) / 2, 0.0235, (c2, W, H) => {
        c2.strokeStyle = '#e8c25a'; c2.lineWidth = 9; c2.strokeRect(14, 14, W - 28, H - 28); c2.lineWidth = 4; c2.strokeRect(34, 34, W - 68, H - 68);
        c2.fillStyle = '#e8c25a'; c2.beginPath(); c2.arc(W / 2, H / 2, W * 0.12, 0, 7); c2.fill(); c2.strokeStyle = '#1e1428'; c2.lineWidth = 4; c2.stroke();
      }, 192);
      const kn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), flat(GOLD)), 0.006); kn.position.set(dir * (w - 0.04), (y0 + y1) / 2, 0.032); g.add(kn);
    } else {
      const geo = new THREE.BoxGeometry(w, y1 - y0, 0.02);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffe9a3, transparent: true, opacity: 0.16, depthWrite: false })); m.position.set(dir * w / 2, (y0 + y1) / 2, 0.011); g.add(m);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xfff1a8 })); e.position.copy(m.position); g.add(e);
    }
    g.userData.knob = V(dir * (w - 0.04), 0.48, 0.035); g.userData.dir = dir;
    g.open = a => { g.rotation.y = -dir * a; if (cut) g.visible = a > 0.08; };
    doors.push(g); return g;
  }
  const dL = door(-0.55, 0.34, 1), dR1 = door(-0.19, 0.37, 1), dR2 = door(0.55, 0.37, -1);
  // cajón
  const drawer = new THREE.Group(); A.add(drawer);
  if (!cut) {
    block(drawer, WOOD, -0.53, 0.53, 0.09, 0.19, 0.29, 0.315, 0.012);
    block(drawer, 0xc9925a, -0.5, 0.5, 0.1, 0.18, 0.03, 0.29, 0.01);
    const pull = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), flat(GOLD)), 0.006); pull.position.set(0, 0.14, 0.33); drawer.add(pull);
    const cush = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.16), flat(0x2f6a8f)), 0.008); cush.position.set(-0.2, 0.2, 0.17); drawer.add(cush);
  }
  // engranajes del compartimiento de la izquierda
  const gears = [];
  const gear = (r, n, gx, gy, gz, spd, col = BRASS) => { const m = outlined(new THREE.Mesh(gearGeo(r, n, 0.025), flat(col)), 0.008); m.position.set(gx, gy, gz); A.add(m); const hub = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, 0.06, 12), flat(0x3a3f4d)), 0.006); hub.rotation.x = PI / 2; m.add(hub); gears.push({ m, spd }); return m; };
  gear(0.1, 14, -0.37, 0.6, 0.12, 1.0); gear(0.07, 10, -0.29, 0.43, 0.15, -1.43, COPPER); gear(0.085, 12, -0.45, 0.36, 0.08, -1.18); gear(0.05, 8, -0.46, 0.68, 0.16, 2.0, COPPER);
  gear(0.06, 9, -0.3, 0.29, 0.06, 1.66); gear(0.045, 8, -0.27, 0.69, 0.06, -2.2);
  for (const [rx, ry] of [[-0.37, 0.6], [-0.29, 0.43], [-0.45, 0.36]]) { const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 8), flat(0x8a8f99)), 0.004); sh.rotation.x = PI / 2; sh.position.set(rx, ry, -0.08); A.add(sh); }
  const drum = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.24, 14), flat(BRASS)), 0.006); drum.rotation.z = PI / 2; drum.position.set(-0.37, 0.25, -0.1); A.add(drum);
  // compartimiento grande: unas piezas sueltas de bronce (de adorno)
  if (!cut) {
    gear(0.08, 12, 0.32, 0.58, -0.18, 0.8); gear(0.05, 8, 0.2, 0.45, -0.2, -1.3, COPPER);
    const q = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 6, 20, PI / 2), flat(BRASS)), 0.005); q.position.set(0.05, 0.3, -0.2); A.add(q);
    const pc = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.3), flat(0x8a2f3f)), 0.008); pc.position.set(0.2, 0.24, 0.0); A.add(pc);
  }
  // el asiento del muñeco (caja de atrás) y su almohadón
  block(A, WOOD_D, -0.32, 0.32, 0.08, 0.84, -0.8, -0.31, 0.016);
  block(A, 0x8a2f3f, -0.35, 0.35, 0.84, 0.9, -0.83, -0.31, 0.012);
  // el muñeco
  const TG = new THREE.Group(); TG.position.set(0, 0.1, -0.53); TG.scale.setScalar(1.2); A.add(TG);
  const turk = makeToon({ shirt: 0xc8442f, skin: 0xe2b083, hair: 0x1e1a1e, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: GOLD });
  TG.add(turk.root); dressTurk(turk);
  const pipe = new THREE.Group(); A.add(pipe);
  { const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.55, 8), flat(0x6b3a22)), 0.005); st.position.y = 0.27; pipe.add(st);
    const bowl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.05, 10), flat(GOLD)), 0.006); bowl.position.y = 0.56; pipe.add(bowl); }
  // piezas
  const set = (pieces || []).map(([type, white, i, j]) => { const m = makePiece(type, white); A.add(m); m.position.copy(sq(i, j)); if (type === 'n') m.rotation.y = 0; return { m, type, white, home: [i, j], ev: [] }; });
  A.traverse(o => { if (o.material && o.material.isMeshToonMaterial) mats.push([o.material, o.material.color.clone()]); });
  return { A, s, doors, dL, dR1, dR2, drawer, gears, TG, turk, pipe, set, board, mats, resets: [0] };
}
const LAYOUT = [
  ['r', 1, 0, 0], ['n', 1, 1, 0], ['b', 1, 2, 0], ['q', 1, 3, 0], ['k', 1, 4, 0], ['b', 1, 5, 0], ['n', 1, 6, 0], ['r', 1, 7, 0],
  ['p', 1, 0, 1], ['p', 1, 1, 1], ['p', 1, 2, 1], ['p', 1, 5, 1], ['p', 1, 6, 1], ['p', 1, 7, 1], ['p', 1, 3, 3], ['p', 1, 4, 3],
  ['r', 0, 0, 7], ['n', 0, 1, 7], ['b', 0, 2, 7], ['q', 0, 3, 7], ['k', 0, 4, 7], ['b', 0, 5, 7], ['n', 0, 6, 7], ['r', 0, 7, 7],
  ['p', 0, 0, 6], ['p', 0, 1, 6], ['p', 0, 2, 6], ['p', 0, 3, 6], ['p', 0, 5, 6], ['p', 0, 6, 6], ['p', 0, 7, 6], ['p', 0, 4, 4],
];
const findP = (au, i, j) => au.set.find(p => p.home[0] === i && p.home[1] === j);
/** ev: { t0, t1, kind: 'move'|'tip'|'fly', to: [i,j] | {x,z}, by: 'turk'|'opp' } */
function addEv(au, i, j, e) { findP(au, i, j).ev.push(e); }
const pa = V(0, 0, 0), pb = V(0, 0, 0);
function poseSet(au, t) {
  let r0 = 0; for (const r of au.resets) if (r <= t) r0 = r;
  au.set.forEach((p, idx) => {
    sq(p.home[0], p.home[1], pa); let rz = 0, rx = 0, y = 0;
    for (const e of p.ev) {
      if (e.t0 < r0 || t < e.t0) continue;
      const u = smooth(prog(t, e.t0, e.t1));
      if (e.kind === 'move') { sq(e.to[0], e.to[1], pb); pa.lerp(pb, u); y = 0.09 * Math.sin(PI * u); }
      else if (e.kind === 'tip') { rz = -PI / 2 * (u ** 1.6); y = 0.016 * u; }
      else if (e.kind === 'fly') { pb.set(e.to.x, 0.012, e.to.z); const y0 = pa.y; pa.lerp(pb, u); pa.y = lerp(y0, 0.016, u); y = (e.h || 0.4) * Math.sin(PI * u); rz = (PI / 2 + 4 * PI * (e.spin || 1)) * u; rx = 3 * u * (e.spin || 1); }
    }
    p.m.position.set(pa.x, pa.y + y, pa.z); p.m.rotation.set(rx, 0, rz);
    const pop = r0 > 0 ? back(lin(t, r0 + 0.012 * idx, r0 + 0.012 * idx + 0.25)) : 1;
    S(p.m, pop);
  });
}
/** Mano que lleva una pieza: posición del mundo de la pieza que mueve `by` en este momento (o null). */
function handFor(au, t, by) {
  let r0 = 0; for (const r of au.resets) if (r <= t) r0 = r;
  for (const p of au.set) for (const e of p.ev) {
    if (e.by !== by || e.t0 < r0) continue;
    if (t > e.t0 - 0.3 && t < e.t1 + 0.18) {
      const w = win(t, e.t0 - 0.3, e.t1 + 0.18, 0.2);
      return { pos: au.A.localToWorld(tmp3.copy(p.m.position).add(tmp2.set(0, 0.06, 0))).clone(), w };
    }
  }
  return null;
}
/** Posar al muñeco: mira, mano izquierda (la que juega), pipa en la derecha. */
function poseTurk(au, t, { look, handL = null, wL = 0, mood = { mood: 'neutral' }, lean = 0, kk = 0, tilt = 0, shake = 0 }) {
  const lk = look.clone(); if (shake) lk.x += shake;
  const rest = au.A.localToWorld(V(0.3, 0.98, -0.3));
  au.turk.pose(alive({ x: 0, z: 0, face: 0, look: lk, handL, wL, handR: rest, wR: 1, lean, tilt, blink: blinkAt(t, kk), squash: breathe(t, kk), ...mood }, t, kk));
  au.turk.hand(1, tmp); au.A.worldToLocal(tmp); au.pipe.position.copy(tmp); au.pipe.rotation.set(-0.5, 0, -0.35 + 0.04 * Math.sin(t * 1.5));
}

// =====================================================================================
// PALACIO (x = 0): salón de Schönbrunn
// =====================================================================================
surface(scene, tex.stripes({ a: '#f3e6c4', b: '#e8d49f', dot: '#d9b65f' }, 22, 6), 34, 9, PX, 4.5, -3.0);
surface(scene, tex.planks({ base: '#e8dcc4', line: '#bfae8a', n: 5 }, 22, 1), 34, 1.1, PX, 0.55, -2.99);
k.plane(scene, INK, 34, 0.06, PX, 1.12, -2.98); k.plane(scene, GOLD, 34, 0.08, PX, 1.08, -2.975);
k.plane(scene, GOLD, 34, 0.14, PX, 4.3, -2.97); k.plane(scene, INK, 34, 0.04, PX, 4.38, -2.965);
surface(scene, tex.tiles({ base: '#c79a62', line: '#8a5a33', n: 6, seed: 9 }, 16, 9), 34, 18, PX, 0.001, 3, true);
{ const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.8), new THREE.MeshLambertMaterial({ color: 0x8f2433 })); rug.rotation.x = -PI / 2; rug.position.set(PX, 0.004, 0.1); rug.receiveShadow = true; scene.add(rug);
  const rb = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.5), new THREE.MeshLambertMaterial({ color: 0xb5404f })); rb.rotation.x = -PI / 2; rb.position.set(PX, 0.006, 0.1); rb.receiveShadow = true; scene.add(rb);
  const rc = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshLambertMaterial({ color: 0x9a2f3f })); rc.rotation.x = -PI / 2; rc.position.set(PX, 0.008, 0.1); rc.receiveShadow = true; scene.add(rc); }
for (const x of [-5.6, -2.0, 2.0, 5.6]) { block(scene, 0xe8c25a, PX + x - 0.17, PX + x + 0.17, 0, 4.3, -2.75, -2.97, 0.016); block(scene, 0xc99a3a, PX + x - 0.24, PX + x + 0.24, 0, 0.3, -2.7, -2.98, 0.014); block(scene, 0xc99a3a, PX + x - 0.24, PX + x + 0.24, 4.0, 4.3, -2.7, -2.98, 0.014); }
for (const x of [-3.8, 3.8]) windowPic(scene, 1.3, 2.4, PX + x, 2.4, -2.96, { curtain: '#8f2433', sky: '#a9d6ee' });
painting(scene, 0.95, 1.2, PX - 0.95, 2.55, -2.96, 1); painting(scene, 0.95, 1.2, PX + 0.95, 2.55, -2.96, 2);
picture(scene, 1.3, 1.0, PX, 3.25, -2.955, (g, W, H) => {          // escudo de los Habsburgo arriba del autómata
  g.fillStyle = '#e8c25a'; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.46, H * 0.44, 0, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#d63c3c'; g.beginPath(); g.moveTo(W * 0.32, H * 0.25); g.lineTo(W * 0.68, H * 0.25); g.lineTo(W * 0.68, H * 0.55); g.quadraticCurveTo(W / 2, H * 0.85, W * 0.32, H * 0.55); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(W * 0.32, H * 0.38, W * 0.36, H * 0.09);
});
// trono sobre una tarima
const DAIS = { x: PX - 3.15, z: -0.75, y: 0.22 };
block(scene, 0x8f2433, DAIS.x - 0.9, DAIS.x + 0.9, 0, 0.11, DAIS.z - 1.0, DAIS.z + 0.75, 0.016); block(scene, 0x8f2433, DAIS.x - 0.75, DAIS.x + 0.75, 0.11, 0.22, DAIS.z - 1.0, DAIS.z + 0.55, 0.016);
block(scene, GOLD, DAIS.x - 0.42, DAIS.x + 0.42, 0.22, 1.85, DAIS.z - 0.75, DAIS.z - 0.6, 0.016);
block(scene, 0xb5404f, DAIS.x - 0.32, DAIS.x + 0.32, 0.4, 1.7, DAIS.z - 0.6, DAIS.z - 0.56, 0.01);
{ const top = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 10, 0, PI * 2, 0, PI / 2), flat(GOLD)), 0.016); top.scale.set(1, 0.5, 0.2); top.position.set(DAIS.x, 1.85, DAIS.z - 0.67); scene.add(top); }
// candelabros que se mecen
const chands = [-2.6, 0, 2.6].map(x => {
  const ch = new THREE.Group(); ch.position.set(PX + x, 4.6, -1.0); scene.add(ch);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 6), INK); rod.position.y = -0.4; ch.add(rod);
  const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.03, 8, 24), flat(GOLD)), 0.012); ring.rotation.x = PI / 2; ring.position.y = -0.85; ch.add(ring);
  const bob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), flat(GOLD)), 0.01); bob.position.y = -0.95; ch.add(bob);
  const flames = [];
  for (let i = 0; i < 8; i++) { const a = i * PI / 4, cdl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 6), flat(0xfaf6ee)); cdl.position.set(0.36 * Math.cos(a), -0.8, 0.36 * Math.sin(a)); ch.add(cdl);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), basic(0xffd23a)); fl.scale.y = 1.6; fl.position.set(0.36 * Math.cos(a), -0.72, 0.36 * Math.sin(a)); ch.add(fl); flames.push(fl); }
  for (let i = 0; i < 6; i++) { const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.03), basic(0xdff4ff)); cr.position.set(0.3 * Math.cos(i), -1.0 - 0.06 * (i % 2), 0.3 * Math.sin(i)); ch.add(cr); }
  return { ch, flames };
});
// candelabros de pie a los costados
for (const x of [-1.55, 1.55]) {
  block(scene, GOLD, PX + x - 0.04, PX + x + 0.04, 0, 1.5, -2.2, -2.28, 0.012); block(scene, GOLD, PX + x - 0.15, PX + x + 0.15, 0, 0.06, -2.1, -2.38, 0.012);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), basic(0xffd23a)); fl.scale.y = 1.6; fl.position.set(PX + x, 1.62, -2.24); scene.add(fl); chands.push({ ch: new THREE.Group(), flames: [fl] });
}

const pal = makeAutomaton(PX, { pieces: LAYOUT });
const P_ = (au, i, j) => findP(au, i, j);
// ---- partidas en el palacio ----
const R_GAME1 = c[1], R_GAME2 = trasT - 0.55, R_FRANK = hastaT - 0.2, R_NAP = nueveT - 0.2;
pal.resets = [0, R_GAME1, R_GAME2, R_FRANK, R_NAP];
addEv(pal, 3, 0, { t0: maqT + 0.05, t1: maqT + 0.45, kind: 'move', to: [4, 6], by: 'turk' });
addEv(pal, 4, 7, { t0: ganaT + 0.1, t1: ganaT + 0.45, kind: 'tip' });
addEv(pal, 3, 0, { t0: c[4] + 0.12, t1: c[4] + 0.5, kind: 'move', to: [7, 4], by: 'turk' });
addEv(pal, 4, 7, { t0: gana2T, t1: gana2T + 0.3, kind: 'tip' });
addEv(pal, 3, 0, { t0: R_GAME2 + 0.3, t1: R_GAME2 + 0.62, kind: 'move', to: [5, 6], by: 'turk' });
addEv(pal, 4, 7, { t0: R_GAME2 + 0.68, t1: R_GAME2 + 0.95, kind: 'tip' });
addEv(pal, 6, 6, { t0: frankT - 0.2, t1: frankT + 0.2, kind: 'move', to: [6, 4], by: 'opp' });
addEv(pal, 6, 0, { t0: desT - 0.05, t1: desT + 0.35, kind: 'move', to: [5, 2], by: 'turk' });
const ILL1 = trampaT - 0.1, RET1 = ILL1 + 1.05, ILL2 = segunT + 0.15, REM2 = ILL2 + 0.75, ILL3 = terT, SWEEP = barreT - 0.12;
addEv(pal, 6, 7, { t0: ILL1, t1: ILL1 + 0.45, kind: 'move', to: [6, 4], by: 'opp' });
addEv(pal, 6, 7, { t0: RET1, t1: RET1 + 0.45, kind: 'move', to: [6, 7], by: 'turk' });
addEv(pal, 5, 7, { t0: ILL2, t1: ILL2 + 0.42, kind: 'move', to: [5, 5], by: 'opp' });
addEv(pal, 5, 7, { t0: REM2, t1: REM2 + 0.6, kind: 'fly', to: { x: -0.9, z: 0.75 }, by: 'turk', h: 0.35 });
addEv(pal, 7, 7, { t0: ILL3, t1: ILL3 + 0.45, kind: 'move', to: [5, 4], by: 'opp' });
{ let n = 0; for (const p of pal.set) { if (p.home[0] === 5 && p.home[1] === 7) continue;
  const end = p.ev.filter(e => e.t0 >= R_NAP && e.kind === 'move').pop(), hx = end ? sq(end.to[0], end.to[1]).x : sq(p.home[0], p.home[1]).x;
  const r1 = ((n * 37) % 11) / 11, r2 = ((n * 53) % 13) / 13; n++;
  p.ev.push({ t0: SWEEP + 0.42 * (hx + 0.3) / 0.6, t1: SWEEP + 0.42 * (hx + 0.3) / 0.6 + 0.6, kind: 'fly', to: { x: hx * 1.8 - 0.1 + 0.9 * r1, z: 0.65 + 1.0 * r2 }, h: 0.3 + 0.35 * r2, spin: r1 > 0.5 ? 1 : -1 }); } }

// ---- personajes del palacio ----
const kemp = makeToon({ shirt: 0x2f6a4f, hair: 0xf2f2f2, detail: ['collar', 'buttons', 'belt'], trim: 0xfaf6ee }); scene.add(kemp.root); addWigCurls(kemp);
const teresa = makeToon({ shirt: 0xe7a6c4, skin: 0xf6d8bc, hair: 0xd9b06a, detail: ['collar'], trim: 0xffffff }); scene.add(teresa.root); addDress(teresa, 0xe7a6c4); addCrown(teresa);
const noble = makeToon({ shirt: 0x8a2f5a, hair: 0xf2f2f2, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(noble.root); addWigCurls(noble);
const chal2 = makeToon({ shirt: 0x3b6fb0, hair: 0x6b4a2a, mustache: true, detail: ['collar', 'buttons'], trim: GOLD }); scene.add(chal2.root);
const frank = makeToon({ shirt: 0x7a5a3a, hair: 0xd8d8d8, detail: ['collar', 'buttons'], trim: 0xfaf6ee }); scene.add(frank.root); addGlasses(frank);
const napo = makeToon({ shirt: 0x23408f, hair: 0x3a2a1e, detail: ['collar', 'buttons', 'belt'], trim: 0xffffff }); scene.add(napo.root); addBicorne(napo);
const COURT = [
  { o: { shirt: 0x7a4fa0, hair: 0xf2f2f2, detail: ['collar', 'buttons'] }, x: -1.75, z: 1.05, face: 0.5, wig: 1 },
  { o: { shirt: 0x5aa070, skin: 0xf6d8bc, hair: 0x8a5a2a, detail: ['collar'] }, x: -2.35, z: 0.25, face: 0.7, dress: 0x9fd0ea },
  { o: { shirt: 0xd9a441, hair: 0xf2f2f2, mustache: true, detail: ['collar', 'buttons'], trim: 0xffffff }, x: 1.95, z: 1.15, face: -0.5, wig: 1 },
  { o: { shirt: 0xf3c9a0, skin: 0xf6d8bc, hair: 0x2b2118, detail: ['collar'] }, x: 2.45, z: -0.45, face: -0.7, dress: 0xf3a0a0 },
  { o: { shirt: 0x3f7fbf, hair: 0x6b4a2a, detail: ['collar', 'buttons'] }, x: 1.55, z: -1.45, face: -0.4 },
  { o: { shirt: 0xc8642a, hair: 0xf2f2f2, detail: ['collar', 'buttons'], trim: GOLD }, x: -1.5, z: -1.5, face: 0.4, wig: 1 },
];
COURT.forEach(cp => { cp.t = makeToon(cp.o); scene.add(cp.t.root); if (cp.dress) addDress(cp.t, cp.dress); if (cp.wig) addWigCurls(cp.t); cp.head = V(0, 0, 0); });
const servant = k.walker({ toon: { shirt: 0x2b2f3a, hair: 0xf2f2f2, detail: ['apron', 'buttons'], trim: 0xfaf6ee }, cx: PX, z: -2.35, speed: 0.45, off: 2, dir: 1, span: 9 });
const tray = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 18), flat(0xd8dde6)), 0.008); scene.add(tray);
const cups = [0, 1].map(i => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.06, 10), flat(0xffffff)), 0.006); scene.add(m); return m; });
const candle = new THREE.Group(); scene.add(candle);
{ const holder = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.02, 12), flat(GOLD)), 0.006); candle.add(holder);
  const cw = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 10), flat(0xfaf6ee)), 0.005); cw.position.y = 0.07; candle.add(cw);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), basic(0xffd23a)); fl.scale.y = 1.7; fl.position.y = 0.16; candle.add(fl); candle.userData.fl = fl; }

// =====================================================================================
// CORTE (x = 40): el gabinete grande, abierto como un dibujo técnico
// =====================================================================================
const CS = 2.3;
surface(scene, tex.stripes({ a: '#6b2a3a', b: '#5c2232', dot: '#8a4050' }, 16, 6), 26, 10, CX, 5, -2.6);
surface(scene, tex.planks({ base: '#4a2a1e', line: '#2e1a12', n: 5 }, 16, 1), 26, 1.1, CX, 0.55, -2.59); k.plane(scene, GOLD, 26, 0.08, CX, 1.12, -2.58);
surface(scene, tex.tiles({ base: '#c79a62', line: '#8a5a33', n: 6, seed: 4 }, 12, 7), 26, 14, CX, 0.001, 2.5, true);
for (const sd of [-1, 1]) {           // telones rojos a los costados, como un escenario
  picture(scene, 1.6, 7, CX + sd * 2.6, 3.5, -1.2, (g, W, H) => { g.fillStyle = '#a3202f'; g.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#8a1626' : '#b8303f'; g.fillRect(i * W / 6, 0, W / 6, H); } g.fillStyle = '#e8c25a'; g.fillRect(0, H - 40, W, 40); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); });
}
picture(scene, 6.8, 0.7, CX, 5.6, -1.19, (g, W, H) => { g.fillStyle = '#a3202f'; g.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { g.fillStyle = '#8a1626'; g.beginPath(); g.arc(i * W / 13, H, W / 28, PI, 0); g.fill(); } g.fillStyle = '#e8c25a'; g.fillRect(0, 0, W, 18); });
const spot = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshBasicMaterial({ color: 0xfff1c0, transparent: true, opacity: 0.18 })); spot.rotation.x = -PI / 2; spot.position.set(CX, 0.01, 0.3); scene.add(spot);
const CUTSET = [['k', 1, 4, 0], ['q', 1, 3, 0], ['r', 1, 0, 0], ['r', 1, 7, 0], ['p', 1, 2, 1], ['p', 1, 5, 1], ['k', 0, 4, 7], ['q', 0, 3, 7], ['n', 0, 6, 7], ['r', 0, 0, 7], ['p', 0, 1, 6], ['p', 0, 6, 6]];
const cut = makeAutomaton(CX, { s: CS, cut: true, pieces: CUTSET });
addEv(cut, 1, 6, { t0: sigueT + 0.05, t1: sigueT + 0.5, kind: 'move', to: [1, 4], by: 'opp' });
addEv(cut, 3, 0, { t0: mueveT + 0.15, t1: mueveT + 0.75, kind: 'move', to: [3, 4], by: 'turk' });
// imanes colgando bajo el tablero (uno por pieza)
const magnets = cut.set.map(p => {
  const g = new THREE.Group(); cut.A.add(g);
  const th = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.03, 4), INK); th.position.y = -0.015; g.add(th);
  const mg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 12), flat(0x9aa0aa)), 0.004); mg.position.y = -0.034; g.add(mg);
  const rd = new THREE.Mesh(new THREE.CylinderGeometry(0.0165, 0.0165, 0.004, 12), flat(0xd63c3c)); rd.position.y = -0.04; g.add(rd);
  return { g, p };
});
// asiento corredizo con ruedas, tablerito de clavijas, vela, palanca
const seat = new THREE.Group(); scene.add(seat);
block(seat, 0x8a5a33, -0.32, 0.32, 0.045, 0.1, -0.3, 0.2, 0.014);
const wheels = [[-0.24, 0.24], [0.24, 0.24], [-0.24, -0.34], [0.24, -0.34]].map(([x, z]) => k.wheel(seat, x, 0.055, z, 0.05));
const pegs = new THREE.Group(); scene.add(pegs);
block(pegs, 0xc9925a, -0.2, 0.2, -0.01, 0.01, -0.13, 0.13, 0.01);
for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) if ((i + j) % 3 === 0) { const pg = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.035, 6), flat(i % 2 ? PW : PB)); pg.position.set(-0.17 + i * 0.048, 0.02, -0.1 + j * 0.04); pegs.add(pg); }
pegs.position.set(CX + 0.62, 0.95, 0.42); pegs.rotation.x = 0.5;
block(scene, 0x7a4424, CX + 0.9, CX + 1.2, 0.86, 0.9, 0.0, 0.42, 0.01);
const cutCandle = new THREE.Group(); cutCandle.position.set(CX + 1.04, 0.9, 0.22); scene.add(cutCandle);
{ const cw = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 10), flat(0xfaf6ee)), 0.006); cw.position.y = 0.08; cutCandle.add(cw); }
const cutFlame = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), basic(0xffd23a)); cutFlame.position.set(CX + 1.04, 1.07, 0.22); scene.add(cutFlame);
const glow = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.25, depthWrite: false })); glow.position.set(CX + 1.04, 1.07, 0.3); scene.add(glow);
const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 8), flat(BRASS)); scene.add(lever);
const lever2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), flat(BRASS)); scene.add(lever2);
const pivot = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(GOLD)), 0.008); scene.add(pivot);
const oper = makeToon({ shirt: 0x8a8f99, hair: 0x6b4a2a, mustache: true, detail: ['buttons', 'belt'], trim: 0xffffff }); scene.add(oper.root);

// =====================================================================================
// FUEGO (x = 80): el museo de Filadelfia en llamas
// =====================================================================================
surface(scene, tex.bricks({ base: '#c98a6a', mortar: '#9a6a52', seed: 6 }, 10, 5), 26, 9, FX, 4.5, -3.0);
surface(scene, tex.planks({ base: '#9a6638', line: '#6b4424', n: 6 }, 14, 9), 26, 16, FX, 0.001, 3, true);
for (const x of [-2.6, 2.6]) block(scene, 0x7a4424, FX + x - 0.15, FX + x + 0.15, 0, 5, -2.6, -2.9, 0.016);
const museumSign = picture(scene, 2.6, 0.55, FX + 1.35, 3.2, -2.97, (g, W, H) => { g.fillStyle = '#2b3a55'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e8c25a'; g.lineWidth = 10; g.strokeRect(10, 10, W - 20, H - 20); g.font = '800 54px Montserrat'; g.fillStyle = '#f3e2bd'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MUSEO · FILADELFIA', W / 2, H / 2 + 3); }, 768);
painting(scene, 0.9, 1.1, FX - 1.4, 2.4, -2.97, 3); painting(scene, 0.8, 0.9, FX - 3.6, 2.6, -2.97, 4);
// vitrinas y postes con soga
for (const x of [-1.6, 1.6]) { block(scene, GOLD, FX + x - 0.03, FX + x + 0.03, 0, 0.9, 0.95, 1.01, 0.008); const kb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(GOLD)), 0.008); kb.position.set(FX + x, 0.94, 0.98); scene.add(kb); }
{ const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(V(FX - 1.6 + 3.2 * u, 0.88 - 0.18 * Math.sin(PI * u), 0.98)); }
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.02, 6), flat(0xb5303f))); }
block(scene, 0x7a4424, FX - 3.4, FX - 2.4, 0, 0.9, -2.0, -2.6, 0.014); block(scene, 0xbfe3f2, FX - 3.35, FX - 2.45, 0.9, 1.5, -2.05, -2.55, 0.012);
const fire = makeAutomaton(FX, {});
const flames = Array.from({ length: 16 }, (_, i) => {
  const g = new THREE.Group(); scene.add(g);
  const o = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.95, 10), basic(i % 3 ? 0xff7a2a : 0xff5a2a)), 0.012); o.position.y = 0.47; g.add(o);
  const y = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.55, 10), basic(0xffd23a)); y.position.set(0, 0.3, 0.12); g.add(y);
  const a = i * 2.4, r = i < 10 ? 0.55 + 0.1 * (i % 3) : 0.2;
  g.userData = { x: FX + Math.cos(a) * r * (i < 10 ? 1.1 : 1), z: Math.sin(a) * r * 0.7, y0: i < 10 ? 0 : 0.8 + 0.4 * (i % 2), s: 0.8 + 0.5 * ((i * 7) % 5) / 5, off: i * 1.3 };
  return g;
});
const wallFlames = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.4, 10), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff7a2a : 0xffa030, transparent: true, opacity: 0.85 })); m.userData = { x: FX - 2.2 + i * 0.95, off: i * 0.9 }; scene.add(m); return m; });
const smoke = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), new THREE.MeshBasicMaterial({ color: 0x5a5560, transparent: true })); scene.add(m); return m; });
const fireman = makeToon({ shirt: 0x2b2f3a, hair: 0x2b2118, mustache: true, hat: { type: 'kepi', color: 0xc8302a }, detail: ['buttons', 'belt'], trim: 0xffd23a }); scene.add(fireman.root);
const bucket = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.14, 12), flat(0x8a8f99)), 0.008); scene.add(bucket);
const water = k.puffs(6), fireDust = k.puffs(5);
const mitchell = makeToon({ shirt: 0x3f4a5a, hair: 0x6b4a2a, mustache: true, detail: ['collar', 'tie'], trim: 0xffffff }); scene.add(mitchell.root);
const magTex = cvTex(360, 480, (g, W, H) => {
  g.fillStyle = '#f3ecd8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
  g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.font = '800 40px Montserrat'; g.fillText('THE CHESS', W / 2, 70); g.fillText('MONTHLY', W / 2, 115);
  g.font = '600 28px Montserrat'; g.fillText('1857', W / 2, 155);
  g.fillStyle = '#c8442f'; g.fillRect(W * 0.3, 220, W * 0.4, 150); g.fillStyle = '#f6f0e0'; g.beginPath(); g.ellipse(W / 2, 215, 60, 34, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#e2b083'; g.beginPath(); g.arc(W / 2, 250, 30, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
  g.fillStyle = '#8a5a33'; g.fillRect(W * 0.18, 360, W * 0.64, 80); g.strokeRect(W * 0.18, 360, W * 0.64, 80);
  g.fillStyle = '#e2b083'; g.beginPath(); g.arc(W / 2, 405, 20, 0, 7); g.fill(); g.stroke();
  g.font = '800 26px Montserrat'; g.fillStyle = '#c8302a'; g.fillText('¡EL SECRETO!', W / 2, 470 - 6);
});
const magazine = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.48), new THREE.MeshBasicMaterial({ map: magTex })); scene.add(magazine);

// =====================================================================================
// MAPA (x = 120): Europa, el Atlántico y América, vistos desde arriba
// =====================================================================================
const MW = 9, MH = 6.5, mpx = (x, z, W, H) => [(x / MW + 0.5) * W, (z / MH + 0.5) * H];
const CITIES = { viena: [2.4, 0.15], paris: [1.15, 0.2], londres: [0.95, -0.45], amsterdam: [1.55, -0.55], leipzig: [2.05, -0.35], nuevayork: [-1.45, -0.15], boston: [-1.15, -0.55], filadelfia: [-1.65, 0.2], habana: [-2.4, 1.6] };
const EUROPE = [[0.6, -2.8], [3.9, -2.8], [3.9, 1.6], [3.0, 1.2], [2.6, 1.7], [2.2, 0.9], [1.7, 1.4], [1.3, 1.2], [0.75, 1.45], [0.6, 0.85], [0.85, 0.5], [0.65, 0.1], [0.8, -0.2], [0.55, -0.6], [0.75, -1.1], [0.6, -1.6]];
const UK = [[0.55, -0.25], [0.95, -0.3], [1.0, -0.75], [0.85, -1.4], [0.6, -1.3], [0.62, -0.8], [0.45, -0.55]];
const AMER = [[-4.5, -2.8], [-0.9, -2.8], [-1.0, -1.6], [-0.85, -0.9], [-1.05, -0.5], [-1.35, -0.1], [-1.55, 0.35], [-1.85, 0.75], [-2.0, 1.3], [-1.9, 1.75], [-2.15, 1.8], [-2.35, 1.2], [-2.9, 1.0], [-3.6, 1.15], [-3.9, 1.7], [-4.5, 1.9]];
const CUBA = [[-2.0, 1.45], [-2.3, 1.5], [-2.85, 1.7], [-2.7, 1.8], [-2.25, 1.66]];
const mapTex = cvTex(1440, 1040, (g, W, H) => {
  g.fillStyle = '#5fb0e0'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#86c8ee'; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 60; i++) { const x = (i * 211) % W, y = (i * 137) % H; g.beginPath(); g.arc(x, y, 18, 0.2 * PI, 0.8 * PI); g.stroke(); }
  const land = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, z], i) => { const [px, py] = mpx(x, z, W, H); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke(); };
  land(EUROPE, '#9ad17a'); land(UK, '#8fcf6a'); land(AMER, '#f0d08a'); land(CUBA, '#f0d08a');
  g.strokeStyle = '#d9a441'; g.lineWidth = 20; g.strokeRect(10, 10, W - 20, H - 20); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(2, 2, W - 4, H - 4);
  // rosa de los vientos
  g.save(); g.translate(W * 0.5, H * 0.78); g.fillStyle = '#f3ecd8'; g.strokeStyle = '#1e1428'; g.lineWidth = 4;
  for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.beginPath(); g.moveTo(0, -70); g.lineTo(16, 0); g.lineTo(-16, 0); g.closePath(); g.fill(); g.stroke(); } g.restore();
});
surface(scene, mapTex, MW, MH, MX, 0.01, 0, true);
const cityPins = Object.entries(CITIES).map(([name, [x, z]]) => {
  const g = new THREE.Group(); g.position.set(MX + x, 0.02, z); g.userData.s0 = 1.6; scene.add(g);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.25, 6), INK); st.position.y = 0.125; g.add(st);
  const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), flat(0xd63c3c)), 0.01); hd.position.y = 0.27; g.add(hd);
  return { name, g };
});
const ROUTE = ['viena', 'paris', 'londres', 'amsterdam', 'leipzig', 'nuevayork', 'boston', 'filadelfia', 'habana'].map(n => V(MX + CITIES[n][0], 0.04, CITIES[n][1]));
const ROUTE_T = [c[5] + 0.05, eurT - 0.1, eurT + 0.1, eurT + 0.25, eurT + 0.4, ameT + 0.15, ameT + 0.45, ameT + 0.75, ochT + 0.6];
const dots = [];
for (let s = 0; s < ROUTE.length - 1; s++) {
  const a = ROUTE[s], b = ROUTE[s + 1], n = Math.max(2, Math.round(a.distanceTo(b) / 0.16));
  for (let i = 1; i <= n; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), basic(0xc8302a)); m.rotation.x = -PI / 2; m.position.lerpVectors(a, b, i / n); m.position.y = 0.025; scene.add(m); dots.push({ m, t: lerp(ROUTE_T[s], ROUTE_T[s + 1], i / n) }); }
}
const cart = new THREE.Group(); cart.scale.setScalar(1.7); scene.add(cart);
block(cart, WOOD, -0.22, 0.22, 0.08, 0.3, -0.14, 0.14, 0.012); block(cart, GOLD, -0.23, 0.23, 0.29, 0.31, -0.15, 0.15, 0.006);
const cartWheels = [-0.15, 0.15].map(x => k.wheel(cart, x, 0.08, 0.15, 0.08));
const miniTurkG = new THREE.Group(); miniTurkG.position.set(0, 0.12, -0.04); miniTurkG.scale.setScalar(0.3); cart.add(miniTurkG);
const miniTurk = makeToon({ shirt: 0xc8442f, skin: 0xe2b083, hair: 0x1e1a1e, mustache: true, detail: ['collar'], trim: GOLD }); miniTurkG.add(miniTurk.root); dressTurk(miniTurk);
const boat = new THREE.Group(); boat.scale.setScalar(1.7); scene.add(boat);
{ const sh = new THREE.Shape([[-0.42, 0.12], [-0.3, 0], [0.3, 0], [0.46, 0.14]].map(p => new THREE.Vector2(...p)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }); geo.translate(0, -0.02, -0.15); boat.add(outlined(new THREE.Mesh(geo, flat(0x7a4424)), 0.014));
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 6), INK); mast.position.set(0.12, 0.45, -0.1); boat.add(mast);
  const sail = k.poly(boat, [[0, 0], [0.32, 0], [0, 0.5]], 0xf6f0e0, 0.012); sail.position.set(0.13, 0.2, -0.1); }
const waveP = k.puffs(4);

// ---------- partículas ----------
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.22));
const qMark = k.glyph('?', '#ffd23a', 0.5), bangs = [0, 1, 2, 3].map(() => k.glyph('!', '#ffd23a', 0.38));
const ticks = [0, 1, 2].map(() => k.glyph('✓', '#59c36a', 0.3));
const crosses = [0, 1, 2].map(() => k.glyph('✗', '#ff5a4a', 0.3));
const nope = k.glyph('✗', '#ff5a4a', 0.42);
const embers = Array.from({ length: 8 }, () => k.glyph('✦', '#ffb347', 0.16));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const speed = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.022), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });
const runDust = k.puffs(4), popDust = k.puffs(5), seatDust = k.puffs(4);

// ---------- ayudas de pose ----------
const head = { turk: V(0, 0, 0), kemp: V(0, 0, 0), ter: V(0, 0, 0), opp: V(0, 0, 0), nap: V(0, 0, 0), fr: V(0, 0, 0), op: V(0, 0, 0), cturk: V(0, 0, 0), fturk: V(0, 0, 0), mit: V(0, 0, 0), fm: V(0, 0, 0) };
const TV = V(0, 0, 0), above = (v, h = 0.45) => () => TV.copy(v).setY(v.y + h), toCam = v => V(v.x, v.y, 2.6);
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const OPP = { x: PX + 0.8, z: 0.38 }, OPP_FACE = -PI / 2 + 0.85, OPP_LOOK = V(PX + 0.2, 1.3, 1.6);
const inPal = t => t < c[5] || (t >= hastaT - 0.25 && t < c[7]);
const BOARD_C = V(PX, 0.82, 0.05);

function poseOpp(tn, t, kk, { from = -1, until = 99, inT = null, outT = null, mood, look = null, extra = {} }) {
  if (t < from || t >= until) { hide(tn); return; }
  let p;
  if (inT && t < inT[1] + 0.1) p = { ...go(t, inT[0], inT[1], OPP.x + 2.2, OPP.x, 0.5), z: OPP.z };
  else if (outT && t > outT[0]) p = { ...go(t, outT[0], outT[1], OPP.x, OPP.x + 2.4, 0.55), z: OPP.z + 0.25 * prog(t, outT[0], outT[1]) };
  else p = { x: OPP.x, z: OPP.z, face: inT ? lerp(-PI / 2, OPP_FACE, prog(t, inT[1], inT[1] + 0.3)) : OPP_FACE, squash: (inT ? settle(t, inT[1]) : 1) * breathe(t, kk), look: look || OPP_LOOK, ...mood };
  if (p.walk === undefined || p.walk < 0.5) Object.assign(p, extra);
  if (!p.mood) Object.assign(p, mood);
  const h = handFor(pal, t, 'opp'); if (h && !(p.walk > 0.5)) { p.handL = h.pos; p.wL = h.w; p.lean = (p.lean || 0) + 0.25 * h.w; if (h.w > 0.5) p.look = h.pos.clone().add(V(0.2, 0.45, 1.3)); }
  P(tn, p, t, kk); return p;
}

function posePalacio(t) {
  const on = inPal(t);
  pal.A.visible = on;
  if (!on) { [kemp, teresa, noble, chal2, frank, napo, servant].forEach(x => { x.root.visible = false; }); COURT.forEach(cp => { cp.t.root.visible = false; }); candle.visible = tray.visible = false; cups.forEach(m => { m.visible = false; }); return; }
  servant.root.visible = true;
  servant.hand(1, tmp); tray.visible = true; tray.position.set(tmp.x, tmp.y + 0.03, tmp.z + 0.05); cups.forEach((m, i) => { m.visible = true; m.position.set(tmp.x - 0.05 + 0.1 * i, tmp.y + 0.07, tmp.z + 0.05); });
  chands.forEach((ch, i) => { ch.ch.rotation.z = 0.04 * Math.sin(t * 1.2 + i); ch.flames.forEach((f, j) => { f.scale.set(1, 1.6 + 0.4 * Math.sin(t * 13 + j * 2.1 + i), 1); }); });
  // puertas y cajón (frases 3 y 4)
  const openL = t < c[5] ? win(t, engT - 0.3, c[4] - 0.15, 0.35) : 0;
  const openR = t < c[5] ? win(t, abrenT + 0.1, c[4] - 0.15, 0.35) : 0;
  const drawerO = t < c[5] ? win(t, puerT, c[4] - 0.15, 0.3) : 0;
  pal.dL.open(1.95 * back(openL)); pal.dR1.open(1.9 * back(openR)); pal.dR2.open(1.9 * back(lin(openR, 0.15, 1)));
  pal.drawer.position.z = 0.26 * drawerO;
  pal.gears.forEach((g, i) => { g.m.rotation.z = t * g.spd * 2.2; });
  poseSet(pal, t);
  // ---- el Turco ----
  {
    const h = handFor(pal, t, 'turk');
    let look = toCam(V(0, 1.7, 0)), lean = 0, handL = null, wL = 0, shake = 0;
    let mood = moodAt(t, [[0, 'neutral'], [ganaT, 'happy'], [trucoT - 0.2, 'sly'], [c[1], 'neutral'], [gana2T, 'happy'], [trasT, 'happy'], [hastaT, 'neutral'], [ILL1 + 0.3, 'surprised'], [RET1 - 0.5, 'angry'], [ILL2 + 0.3, 'angry'], [ILL3 + 0.3, 'angry'], [SWEEP + 0.5, 'sly']]);
    if (t < maqT) look = V(OPP.x, 1.4, OPP.z);
    else if (t < ganaT + 0.6) look = BOARD_C.clone();
    else if (t < peroT) look = V(OPP.x, 1.4, OPP.z);
    else if (t < c[1]) look = V(0.3, 1.75, 2.6);
    else if (t < c[2]) look = head.kemp.clone();
    else if (t < c[4]) look = V(0, 1.7, 2.6);
    else if (t >= hastaT - 0.3 && t < c[6] + 0.5) look = t < desT - 0.3 ? head.fr.clone() : BOARD_C.clone();
    else if (t >= c[6] + 0.5) look = t < napT ? V(OPP.x + 1, 1.4, OPP.z) : head.nap.clone();
    else look = BOARD_C.clone();
    if (h) { handL = h.pos; wL = h.w; lean = 0.32 * h.w; look = h.pos.clone().add(V(0, 0.55, 1.4)); }
    if (t > RET1 - 0.55 && t < RET1 - 0.02) shake = 1.2 * Math.sin((t - RET1) * 22);         // "no, no"
    if (t > REM2 - 0.45 && t < REM2) shake = 1.0 * Math.sin((t - REM2) * 22);
    if (shake) look = head.nap.clone();
    const sw = win(t, SWEEP - 0.25, SWEEP + 0.65, 0.18);
    if (sw > 0.01) { const u = prog(t, SWEEP - 0.05, SWEEP + 0.45); handL = pal.A.localToWorld(V(lerp(-0.42, 0.45, u), 0.86, 0.02 + 0.1 * u)); wL = sw; lean = 0.38 * sw; look = V(PX + 0.6, 1.3, 1.5); }
    if (t >= c[2] && t < c[3]) { look = toCam(V(0.2, 1.75, 0)); if (t > vesT && t < sentT) look.x += 0.6 * Math.sin(t * 4); }
    poseTurk(pal, t, { look, handL, wL, mood, lean, kk: 1, shake, tilt: t > trucoT && t < c[1] ? 0.15 : 0 });
    pal.turk.head.getWorldPosition(head.turk);
  }
  // ---- Kempelen: presenta, abre las puertas, alumbra con la vela ----
  candle.visible = false;
  if (t < c[5]) {
    let p; const KX0 = PX - 1.05, KZ0 = 0.55, KX1 = PX + 1.05;
    const walk1 = [c[3] + 0.05, abrenT - 0.05], walk2 = [c[4] - 0.25, c[4] + 0.6];
    if (t >= walk1[0] && t < walk1[1] + 0.1) p = { ...go(t, walk1[0], walk1[1], KX0, KX1, 0.5), z: KZ0 + 0.45 * Math.sin(PI * prog(t, walk1[0], walk1[1])) };
    else if (t >= walk2[0] && t < walk2[1] + 0.1) p = { ...go(t, walk2[0], walk2[1], KX1, KX1 + 0.6, 0.45), z: lerp(KZ0, -0.75, prog(t, walk2[0], walk2[1])) };
    else {
      const x = t < walk1[0] ? KX0 : t < walk2[0] ? KX1 : KX1 + 0.6, z = t < walk2[0] ? KZ0 : -0.75;
      p = { x, z, face: t < walk1[0] ? 0.55 : t < walk2[0] ? -0.6 : -0.45, squash: settle(t, walk1[1]) * breathe(t), look: toCam(V(x, 1.4, 0)),
        ...moodAt(t, [[0, 'happy'], [peroT, 'sly'], [c[1], 'happy'], [empT - 0.2, 'happy'], [c[2], 'neutral'], [munT, 'happy'], [c[3], 'neutral'], [mosT, 'sly'], [nadieT, 'happy'], [gana2T, 'happy']]) };
      if (t < c[1]) { p.handL = V(x - 0.1, 0.9, z + 0.28); p.handR = V(x + 0.32, 0.95, z + 0.1); p.wL = p.wR = 0.8; p.look = t < ganaT ? BOARD_C : toCam(V(x, 1.4, 0)); p.y = hop(t, ganaT + 0.4, 0.12); }
      else if (t < c[2]) {
        const bow = win(t, empT - 0.15, empT + 0.9, 0.25);
        p.handR = V(x + 0.5, 1.25 + 0.04 * Math.sin(t * 5), z + 0.1); p.wR = win(t, kemT - 0.2, palT + 0.3, 0.2);
        p.handL = talk(t, x, z, -1); p.wL = 0.6; p.lean = 0.35 * bow; p.face = lerp(0.55, -0.35, bow); p.look = bow > 0.3 ? head.ter : p.look;
        if (bow > 0.3) { p.handL = V(x - 0.35, 0.95, z + 0.1); p.wL = bow; }
      } else if (t < c[3]) {
        p.handR = V(PX + 0.0, 1.75, -0.3); p.wR = win(t, munT - 0.15, sentT - 0.2, 0.2); p.handL = talk(t, x, z, -1); p.wL = 0.6;
        if (t > engT - 0.6) { pal.dL.localToWorld(tmp.copy(pal.dL.userData.knob)); p.handR = tmp.clone(); p.wR = win(t, engT - 0.6, engT + 0.15, 0.2); p.look = V(PX - 0.37, 0.5, 0.2); }
      } else if (t < c[4]) {
        p.look = V(PX + 0.1, 0.5, 0.2);
        if (t < puerT) { pal.dR2.localToWorld(tmp.copy(pal.dR2.userData.knob)); p.handL = tmp.clone(); p.wL = win(t, abrenT - 0.2, puerT, 0.2); }
        const cand = win(t, mosT - 0.4, c[4] - 0.25, 0.25); candle.visible = cand > 0.01;
        if (cand > 0.01) { p.handR = V(x - 0.48, 0.62 + 0.03 * Math.sin(t * 3), z + 0.05); p.wR = cand; p.lean = 0.25 * cand; p.crouch = 0.35 * cand; }
        if (t > nadieT - 0.1) { p.handL = V(x - 0.15, 1.6, z + 0.25); p.wL = win(t, nadieT - 0.1, c[4] - 0.3, 0.15); p.look = toCam(V(x, 1.4, 0)); p.y = hop(t, nadieT, 0.14); }
      } else { p.look = BOARD_C; p.handL = V(x - 0.1, 0.9, z + 0.28); p.handR = V(x + 0.25, 0.9, z + 0.25); p.wL = p.wR = 0.7; p.y = hop(t, gana2T + 0.2, 0.1) + hop(t, R_GAME2 + 0.75, 0.1); }
    }
    P(kemp, p, t, 3); kemp.head.getWorldPosition(head.kemp);
    if (candle.visible) { kemp.hand(1, tmp); candle.position.copy(tmp).add(tmp2.set(0, 0.02, 0.0)); candle.scale.setScalar(back(win(t, mosT - 0.4, c[4] - 0.25, 0.25))); candle.userData.fl.scale.set(1, 1.7 + 0.3 * Math.sin(t * 17), 1); }
    if (t >= c[4] || t < c[3]) candle.visible = false;
  } else { hide(kemp); candle.visible = false; }
  // ---- María Teresa en el trono ----
  if (t < c[5]) {
    const clap = Math.max(win(t, ganaT + 0.2, todosT + 1.0, 0.15), win(t, gana2T + 0.1, gana2T + 1.0, 0.15), win(t, nadieT, nadieT + 0.9, 0.15));
    const cl = 0.06 * Math.abs(Math.sin(t * 16));
    const p = { x: DAIS.x, y: DAIS.y, z: DAIS.z, face: 0.55, squash: breathe(t, 4), look: t >= empT - 0.2 && t < c[2] ? toCam(V(DAIS.x, 1.6, 0)) : BOARD_C,
      ...moodAt(t, [[0, 'surprised'], [todosT, 'happy'], [c[1], 'neutral'], [empT, 'happy'], [c[3], 'neutral'], [nadieT - 0.3, 'surprised'], [c[4] + 0.4, 'happy']]),
      handL: V(DAIS.x - 0.06 - cl, 1.12, DAIS.z + 0.32), handR: V(DAIS.x + 0.06 + cl, 1.12, DAIS.z + 0.34), wL: clap, wR: clap, y: DAIS.y + hop(t, empT + 0.1, 0.1) };
    if (t >= empT - 0.2 && t < c[2]) { p.handR = V(DAIS.x + 0.35, 1.35 + 0.08 * Math.sin(t * 9), DAIS.z + 0.2); p.wR = win(t, empT, c[2], 0.2); }
    P(teresa, p, t, 4); teresa.head.getWorldPosition(head.ter);
  } else hide(teresa);
  // ---- contrincantes ----
  poseOpp(noble, t, 5, { from: 0, until: c[1], mood: moodAt(t, [[0, 'sly'], [maqT + 0.3, 'worried'], [ganaT + 0.2, 'surprised'], [todosT + 0.3, 'worried']]), extra: { y: hop(t, ganaT + 0.3, 0.16), look: t > ganaT + 0.6 ? toCam(V(OPP.x, 1.4, 0)) : OPP_LOOK } });
  if (t >= c[4] && t < c[5]) poseOpp(noble, t, 5, { from: c[4], until: R_GAME2 + 0.2, outT: [gana2T + 0.5, R_GAME2 + 0.15], mood: moodAt(t, [[0, 'neutral'], [gana2T + 0.1, 'surprised'], [gana2T + 0.45, 'worried']]), extra: { y: hop(t, gana2T + 0.1, 0.14) } });
  poseOpp(chal2, t, 6, { from: R_GAME2 - 0.55, until: c[5], inT: [R_GAME2 - 0.5, R_GAME2 + 0.1], mood: moodAt(t, [[0, 'happy'], [R_GAME2 + 0.7, 'surprised'], [R_GAME2 + 1.0, 'angry']]), extra: { y: hop(t, R_GAME2 + 0.75, 0.16), look: t > R_GAME2 + 0.8 ? toCam(V(OPP.x, 1.4, 0)) : OPP_LOOK } });
  const fp = poseOpp(frank, t, 7, { from: hastaT - 0.25, until: c[6] + 0.9, outT: [c[6] + 0.05, c[6] + 0.85], mood: moodAt(t, [[0, 'neutral'], [frankT - 0.3, 'happy'], [desT + 0.3, 'surprised']]),
    extra: { look: t < frankT - 0.25 ? toCam(V(OPP.x, 1.4, 0)) : OPP_LOOK, handR: V(OPP.x + 0.08, 1.62, OPP.z + 0.25), wR: win(t, desT + 0.3, c[6], 0.2) } });
  if (frank.root.visible) frank.head.getWorldPosition(head.fr);
  const NAP_IN = [c[6] + 0.55, nueveT + 0.15];
  const xs = [ILL1, ILL2, ILL3];
  poseOpp(napo, t, 8, { from: NAP_IN[0] - 0.05, until: c[7], inT: NAP_IN,
    mood: moodAt(t, [[0, 'neutral'], [napT, 'sly'], [ILL1 + 0.5, 'sly'], [RET1 + 0.1, 'surprised'], [ILL2, 'sly'], [REM2 + 0.1, 'surprised'], [ILL3, 'sly'], [SWEEP + 0.15, 'surprised'], [SWEEP + 0.8, 'angry']]),
    look: t > napT - 0.2 && t < ILL1 - 0.3 ? toCam(V(OPP.x, 1.4, 0)) : t > SWEEP + 0.5 ? toCam(V(OPP.x, 1.4, 0)) : OPP_LOOK,
    extra: { handR: V(OPP.x - 0.06, 0.98, OPP.z + 0.2), wR: 0.85 * (1 - win(t, SWEEP + 0.1, END, 0.2)), y: hop(t, SWEEP + 0.15, 0.2) + hop(t, RET1 + 0.15, 0.08) + hop(t, REM2 + 0.15, 0.08) } });
  if (napo.root.visible) napo.head.getWorldPosition(head.nap);
  if (t > SWEEP + 0.4 && t < c[7]) { const p2 = { x: OPP.x, z: OPP.z, face: OPP_FACE + 0.2, look: toCam(V(OPP.x, 1.4, 0)), ...moodAt(t, [[0, 'surprised'], [SWEEP + 0.9, 'angry']]),
    handL: V(OPP.x - 0.3, 1.25 + 0.1 * Math.abs(Math.sin(t * 9)), OPP.z + 0.25), handR: V(OPP.x + 0.3, 1.25 + 0.1 * Math.abs(Math.sin(t * 9 + 1)), OPP.z + 0.2), wL: 1, wR: 1, y: hop(t, SWEEP + 0.15, 0.2) + hop(t, SWEEP + 0.9, 0.1) };
    P(napo, p2, t, 8); napo.head.getWorldPosition(head.nap); }
  if (noble.root.visible || chal2.root.visible) (noble.root.visible ? noble : chal2).head.getWorldPosition(head.opp);
  // ---- la corte ----
  COURT.forEach((cp, i) => {
    const lady = !!cp.dress;
    const peek = t >= mosT - 0.3 && t < c[4] ? win(t, mosT - 0.3, c[4] - 0.2, 0.3) : 0;
    const wow = [ganaT, nadieT, gana2T, R_GAME2 + 0.7, frankT + 1.2, SWEEP + 0.2];
    const p = { x: PX + cp.x, z: cp.z, face: cp.face, squash: breathe(t, i), look: peek > 0.3 ? V(PX + 0.15, 0.5, 0.2) : BOARD_C,
      y: wow.reduce((a, w) => a + hop(t, w + 0.05 * i, 0.12), 0), lean: 0.2 * peek,
      ...moodAt(t, [[0, 'neutral'], [ganaT, 'surprised'], [todosT + 0.5, 'happy'], [c[1], 'neutral'], [mosT, 'worried'], [nadieT, 'surprised'], [c[4], 'neutral'], [gana2T, 'surprised'], [trasT, 'happy'], [c[6], 'neutral'], [ILL1 + 0.2, 'worried'], [SWEEP + 0.2, 'surprised']]) };
    const point = i % 2 === 0 ? win(t, munT, gabT, 0.2) : 0;
    if (point > 0.01) { p.handR = V(PX + cp.x + (cp.x < 0 ? 0.4 : -0.4), 1.3, cp.z + 0.1); p.wR = point; }
    else if (!lady) { p.handL = talk(t, PX + cp.x, cp.z, -1, i); p.wL = 0.35 + 0.3 * Math.sin(t * 0.7 + i); }
    else { p.handL = V(PX + cp.x - 0.12, 1.05, cp.z + 0.3); p.handR = V(PX + cp.x + 0.12, 1.05, cp.z + 0.3); p.wL = p.wR = 0.7; }
    if (t > SWEEP + 0.2 && t < c[7]) { p.handL = V(PX + cp.x - 0.22, 1.62, cp.z + 0.25); p.handR = V(PX + cp.x + 0.22, 1.62, cp.z + 0.25); p.wL = p.wR = 1; }
    P(cp.t, p, t, 10 + i); cp.t.head.getWorldPosition(cp.head);
  });
}

// ---------- corte ----------
const OPX_R = CX + 0.42, OPX_L = CX - 0.82, OPZ = -0.12;
function opX(t) {
  if (t < c[8]) return OPX_R;
  if (t < c[9]) { const a = smooth(prog(t, deslT - 0.05, deslT + 0.6)), b = smooth(prog(t, otroT - 0.25, otroT + 0.4)); return lerp(lerp(OPX_R, OPX_L, a), OPX_R, b); }
  return OPX_R;
}
function poseCorte(t) {
  const on = (t >= c[7] && t < c[10]) || t >= c[11];
  cut.A.visible = on; [seat, pegs, cutCandle, lever, lever2, pivot].forEach(o => { o.visible = on; });
  magnets.forEach(m => { m.g.visible = on; });
  if (!on) { hide(oper); cutFlame.visible = glow.visible = false; return; }
  cut.gears.forEach(g => { g.m.rotation.z = t * g.spd * 1.6; });
  // puertas fantasma: primero la doble de la derecha, después la de la izquierda
  const oR = win(t, abren2T - 0.05, otroT - 0.55, 0.3), oL = win(t, otroT - 0.45, c[9] + 0.2, 0.3);
  cut.dR1.open(1.7 * back(oR)); cut.dR2.open(1.7 * back(oR)); cut.dL.open(1.8 * back(oL));
  poseSet(cut, t);
  magnets.forEach(({ g, p }) => { g.position.set(p.m.position.x, 0.758, p.m.position.z); const mv = Math.abs(p.m.position.y - 0.802) > 0.005; g.rotation.z = 0.25 * Math.sin(t * 9) * (mv ? 1 : 0.15); g.rotation.x = 0.15 * Math.sin(t * 7 + p.home[0]) * (mv ? 1 : 0.15); });
  const ox = opX(t), sliding = Math.abs(ox - opX(t - 0.05)) > 0.002;
  seat.position.set(ox, 0.46, OPZ); seat.rotation.z = 0.04 * Math.sin(t * 20) * (sliding ? 1 : 0);
  wheels.forEach(w => { w.rotation.z = -ox * 9; });
  if (sliding) seatDust(t, deslT, ox + 0.3, OPZ + 0.3, 1, 0.5);
  // vela que se prende
  const lit = t >= c[11] || (t >= luzT - 0.1);
  const fs = t >= c[11] ? 1 : back(lin(t, luzT - 0.1, luzT + 0.2));
  cutFlame.visible = glow.visible = lit && t < c[10] + 99; cutFlame.scale.set(fs, fs * (1.7 + 0.3 * Math.sin(t * 15)), fs); glow.scale.setScalar(fs * (1 + 0.08 * Math.sin(t * 11))); glow.material.opacity = 0.22 + 0.05 * Math.sin(t * 13);
  // el jugador escondido
  const fin = t >= c[11];
  const onLever = t >= c[9] && t < c[10] ? win(t, sigueT - 0.2, c[10], 0.25) : 0;
  const leverPull = onLever * (prog(t, mueveT + 0.1, mueveT + 0.7) - 0.5);
  const handle = V(ox + 0.3 + 0.12 * leverPull, 1.05 + 0.1 * leverPull, OPZ + 0.42);
  const P0 = V(CX + 0.05, 1.7, -0.45);
  const p = { x: ox, y: 0.56, z: OPZ, face: sliding ? (ox < opX(t - 0.05) ? -0.8 : 0.8) : 0.15, crouch: 1, squash: 0.8 * (fin ? settle(t, aprT, 0.12) * (1 + 0.03 * Math.sin(t * 8)) : breathe(t * 2)),
    look: t < escT ? V(ox, 1.4, 2.6) : t < c[8] ? V(ox + 0.2, 1.3, 2.6) : t < c[9] ? (sliding ? V(ox + (ox < OPX_R - 0.1 ? 1 : -1), 1.0, 1.5) : V(ox, 1.2, 2.6)) : t < sigueT - 0.2 ? V(CX + 1.04, 1.07, 0.22) : t < mueveT ? V(CX - 0.4, 1.75, 0.3) : t < c[10] ? V(ox, 1.3, 2.6) : V(ox, 1.3, 2.6),
    ...moodAt(t, [[0, 'worried'], [escT, 'sly'], [maeT, 'happy'], [c[8], 'worried'], [deslT, 'effort'], [asiT + 0.3, 'sly'], [otroT, 'effort'], [c[9], 'neutral'], [velaT, 'happy'], [sigueT, 'neutral'], [imanT, 'sly'], [mueveT, 'effort'], [brazoT + 0.2, 'happy'], [c[11], 'worried'], [senT, 'effort'], [aprT + 0.15, 'happy']]),
    tilt: 0.12 };
  if (t < c[8]) { const sh = win(t, escT - 0.1, maeT + 0.2, 0.2); p.handR = V(ox + 0.05, 1.45 * 0.84 + 0.38, OPZ + 0.35); p.wR = sh; if (t > maeT) { p.handL = talk(t, ox, OPZ, -1); p.handL.y = 1.0; p.wL = 0.6; } }
  if (onLever > 0.01) { p.handR = handle; p.wR = onLever; p.handL = V(ox + 0.18, 1.05, OPZ + 0.42); p.wL = onLever * 0.9; }
  if (fin) { p.handL = V(ox - 0.35, 1.3 + 0.08 * Math.sin(t * 10), OPZ + 0.3); p.wL = win(t, aprT, END + 1, 0.2); }
  if (sliding) { p.handL = V(ox - 0.3, 0.9, OPZ + 0.2); p.handR = V(ox + 0.3, 0.9, OPZ + 0.2); p.wL = p.wR = 0.8; }
  P(oper, p, t, 12); oper.head.getWorldPosition(head.op);
  // palanca: de la mano al pivote, y de ahí sube al brazo del muñeco
  const showLever = t >= c[9] && t < c[10];
  lever.visible = lever2.visible = pivot.visible = showLever;
  if (showLever) { oper.hand(1, tmp); rodBetween(lever, tmp, P0); pivot.position.copy(P0); rodBetween(lever2, P0, tmp2.set(CX + 0.05, 1.86, -0.6)); }
  pegs.visible = t >= c[9] && t < c[10];
  // el muñeco de arriba
  const h = handFor(cut, t, 'turk');
  const lookT = fin ? (t < senT ? V(CX, 3.6, 4) : head.op.clone()) : h ? h.pos.clone() : V(CX + 0.2, 3.4, 4);
  poseTurk(cut, t, { look: lookT, handL: h ? h.pos : null, wL: h ? h.w : 0, lean: h ? 0.3 * h.w : 0, kk: 2,
    mood: moodAt(t, [[0, 'neutral'], [c[11], 'happy'], [intT, 'sly'], [senT, 'surprised']]), tilt: fin && t > senT ? 0.25 : 0 });
  cut.turk.head.getWorldPosition(head.cturk);
  // sudor del apretado
  sweat.forEach((m, i) => {
    const on2 = (t > deslT && t < c[9]) || t > senT - 0.3, u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on2; if (!on2) return;
    m.position.set(head.op.x + s * (0.28 + 0.2 * u), head.op.y + 0.12 + 0.25 * u - 0.5 * u * u, head.op.z + 0.32); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u);
  });
}

// ---------- incendio ----------
function poseFuego(t) {
  const on = t >= c[10] && t < c[11];
  fire.A.visible = on; museumSign.visible = on;
  [...flames, ...wallFlames, ...smoke].forEach(m => { m.visible = on; });
  if (!on) { hide(fireman, mitchell); bucket.visible = magazine.visible = false; embers.forEach(m => { m.visible = false; }); return; }
  const I = Math.max(0.25, prog(t, c[10], quemaT + 0.4)) * (1 - 0.75 * prog(t, recT - 0.3, revT + 0.2));
  const char = prog(t, turcoFT, recT);
  fire.mats.forEach(([m, c0]) => { m.color.copy(c0).multiplyScalar(1 - 0.72 * char); });
  fire.gears.forEach(g => { g.m.rotation.z = t * g.spd * (1 - char); });
  fire.TG.rotation.z = -0.35 * smooth(prog(t, recT - 0.6, recT + 0.4)); fire.TG.position.y = 0.1 - 0.12 * smooth(prog(t, recT - 0.6, recT + 0.4));
  poseTurk(fire, t, { look: t < quemaT ? V(FX, 1.7, 3) : V(FX + Math.sin(t * 9) * 0.8, 2.4, 3), kk: 3, mood: moodAt(t, [[0, 'neutral'], [turcoFT, 'surprised'], [quemaT + 0.2, 'worried']]), tilt: 0.1 * Math.sin(t * 8) * char });
  fire.turk.head.getWorldPosition(head.fturk);
  flames.forEach((g, i) => { const d = g.userData, f = I * d.s * (0.8 + 0.25 * Math.sin(t * 11 + d.off)); g.position.set(d.x + 0.03 * Math.sin(t * 7 + d.off), d.y0, d.z); g.scale.set(f * (0.9 + 0.1 * Math.sin(t * 9 + d.off)), f * (1 + 0.3 * Math.sin(t * 13 + d.off)), f); g.rotation.z = 0.12 * Math.sin(t * 5 + d.off); });
  wallFlames.forEach((m, i) => { const d = m.userData, f = I * (0.8 + 0.3 * Math.sin(t * 9 + d.off)); m.position.set(d.x, 0.7 * f, -2.8); m.scale.set(f, f * (1 + 0.25 * Math.sin(t * 12 + d.off)), 1); });
  smoke.forEach((m, i) => { const u = (t * 0.45 + i / smoke.length) % 1; m.position.set(FX - 0.6 + 1.2 * ((i * 37) % 10) / 10 + 0.4 * u, 1.0 + 3.2 * u, -0.5 - 0.4 * u); m.scale.setScalar((0.6 + 1.8 * u) * (0.4 + 0.6 * I)); m.material.opacity = 0.75 * (1 - u) * Math.min(1, I * 1.5); });
  embers.forEach((m, i) => { const u = (t * 0.8 + i / embers.length) % 1; k.glyphAt(m, tmp.set(FX - 0.7 + 1.4 * ((i * 53) % 10) / 10, 0.6, 0.2), 0.2 * Math.sin(t * 3 + i), 2.2 * u, I > 0.3 ? (1 - u) : 0, t * 3 + i); });
  // bombero: llega corriendo y tira un balde
  const fmIn = [incT - 0.6, incT + 0.4], THROW = filT - 0.1;
  let fp;
  if (t < fmIn[1] + 0.1) fp = { ...go(t, fmIn[0], fmIn[1], FX - 3.2, FX - 1.25, 0.72), z: 0.75, mood: 'worried' };
  else fp = { x: FX - 1.25, z: 0.75, face: 0.9, squash: settle(t, fmIn[1]) * breathe(t, 3), look: t < recT ? V(FX, 0.8, 0) : toCam(V(FX - 1.25, 1.4, 0)), ...moodAt(t, [[0, 'effort'], [THROW + 0.3, 'surprised'], [recT, 'worried']]) };
  const thr = prog(t, THROW - 0.25, THROW + 0.15);
  fp.handL = V(fp.x + 0.25 + 0.25 * thr, 0.85 + 0.45 * thr, 0.95); fp.handR = V(fp.x + 0.35 + 0.25 * thr, 0.8 + 0.45 * thr, 0.85); fp.wL = fp.wR = t < fmIn[0] ? 0 : 1; fp.lean = 0.2 * thr;
  if (t < fmIn[0]) hide(fireman); else { P(fireman, fp, t, 13); fireman.head.getWorldPosition(head.fm); }
  bucket.visible = t >= fmIn[0]; if (bucket.visible) { fireman.hand(1, tmp); bucket.position.copy(tmp).add(tmp2.set(-0.04, -0.03, 0.05)); bucket.rotation.z = -1.6 * thr; }
  water(t, THROW + 0.05, FX - 0.75, 0.6, 1, 0.9); fireDust(t, THROW + 0.25, FX - 0.45, 0.5, 1, 0.5);
  if (t < THROW) runDust(t, fmIn[0], FX - 3.0, 0.75, -1);
  // Silas Mitchell: llega y muestra la revista con el secreto
  if (t >= recT - 0.2) {
    const mIn = [recT - 0.2, revT - 0.15]; let mp;
    if (t < mIn[1] + 0.1) mp = { ...go(t, mIn[0], mIn[1], FX - 3.0, FX - 0.15, 0.5), z: 1.35 };
    else { const up = back(lin(t, revT - 0.1, revT + 0.2)); mp = { x: FX - 0.15, z: 1.35, face: 0.2, squash: settle(t, mIn[1]) * breathe(t, 5), look: toCam(V(FX - 0.15, 1.4, 0)), y: hop(t, revT, 0.12),
      ...moodAt(t, [[0, 'neutral'], [revT, 'happy'], [at('secreto', revT) + 0.1, 'sly']]), handR: V(FX + 0.45, 1.0 + 0.3 * up, 1.6), handL: V(FX + 0.2, 0.95 + 0.25 * up, 1.62), wL: up, wR: up }; }
    P(mitchell, mp, t, 14); mitchell.head.getWorldPosition(head.mit);
    magazine.visible = t > revT - 0.1;
    if (magazine.visible) { mitchell.hand(0, tmp); mitchell.hand(1, tmp2); magazine.position.copy(tmp).lerp(tmp2, 0.5).add(tmp3.set(0, 0.24, 0.03)); magazine.scale.setScalar(back(lin(t, revT - 0.1, revT + 0.2))); magazine.rotation.z = 0.06 * Math.sin(t * 3); }
  } else { hide(mitchell); magazine.visible = false; }
}

// ---------- mapa ----------
const routeAt = (t, out) => {
  let s = 0; while (s < ROUTE_T.length - 2 && t > ROUTE_T[s + 1]) s++;
  const u = smooth(prog(t, ROUTE_T[s], ROUTE_T[s + 1])); out.lerpVectors(ROUTE[s], ROUTE[s + 1], u); return s;
};
function poseMapa(t) {
  const on = t >= c[5] && t < hastaT - 0.25;
  cart.visible = boat.visible = on; cityPins.forEach(p => { p.g.visible = on; }); dots.forEach(d => { d.m.visible = on && t >= d.t; if (d.m.visible) d.m.scale.setScalar(back(lin(t, d.t, d.t + 0.15))); });
  if (!on) return;
  const seg = routeAt(t, tmp); const sea = seg === 4;
  const nx = routeAt(t + 0.05, tmp2); const dir = tmp2.x - tmp.x;
  cart.position.set(tmp.x, (sea ? 0.12 : 0.02) + 0.02 * Math.abs(Math.sin(t * 12)), tmp.z); cart.rotation.y = dir < 0 ? PI : 0; cart.rotation.y += 0; cart.rotation.z = sea ? 0.06 * Math.sin(t * 4) : 0;
  cartWheels.forEach(w => { w.rotation.z = -t * 9; w.visible = !sea; });
  boat.visible = sea; boat.position.set(tmp.x, 0.0, tmp.z); boat.rotation.y = dir < 0 ? PI : 0; boat.rotation.z = 0.06 * Math.sin(t * 4);
  if (sea) waveP(t, ROUTE_T[4] + 0.1, tmp.x + 0.3, tmp.z + 0.2, 1, 0.05);
  miniTurk.pose(alive({ x: 0, z: 0, face: 0, crouch: 0.6, look: V(cart.position.x, 2, 3), mood: 'happy', handL: V(cart.position.x - 0.15, 0.6, cart.position.z + 0.1), wL: 0.5 + 0.5 * Math.sin(t * 8), blink: blinkAt(t, 3) }, t, 3));
  cityPins.forEach((p, i) => { const ti = ROUTE_T[ROUTE.findIndex(v => Math.abs(v.x - p.g.position.x) < 1e-4 && Math.abs(v.z - p.g.position.z) < 1e-4)] ?? 0; S(p.g, back(lin(t, ti - 0.2, ti + 0.05))); });
}

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [0.3, 1.95, 6.6], look: [0.2, 1.15, -0.3] },
  { t: maqT - 0.2, pos: [0.5, 1.45, 2.7], look: [0.3, 1.05, 0.0] },
  { t: ganaT + 0.05, pos: [1.05, 1.3, 2.5], look: [0.5, 1.0, 0.15] },
  { t: todosT + 0.2, pos: [-0.2, 1.8, 5.6], look: [-0.2, 1.2, 0] },
  { t: peroT - 0.1, pos: [0.15, 1.85, 2.6], look: [0.05, 1.6, -0.5] },
  { t: c[1], pos: [-0.85, 1.5, 3.1], look: [-1.0, 1.35, 0.5] },
  { t: palT - 0.1, pos: [-0.8, 2.4, 8.6], look: [-0.8, 1.7, -1] },
  { t: empT - 0.2, pos: [-2.85, 1.75, 2.2], look: [-3.1, 1.55, -0.7] },
  { t: c[2], pos: [0.15, 1.85, 2.6], look: [0.05, 1.6, -0.5] },
  { t: vesT + 0.3, pos: [-0.5, 1.95, 2.4], look: [0, 1.7, -0.5], glide: true },
  { t: sentT - 0.1, pos: [0.3, 1.35, 3.5], look: [0, 0.95, 0] },
  { t: engT - 0.25, pos: [-0.3, 0.62, 1.35], look: [-0.37, 0.5, 0.1] },
  { t: c[3], pos: [0.2, 1.45, 4.4], look: [0.1, 0.85, 0] },
  { t: abrenT, pos: [0.55, 1.15, 3.3], look: [0.25, 0.65, 0.2] },
  { t: mosT - 0.1, pos: [0.25, 0.72, 1.55], look: [0.12, 0.48, 0.0] },
  { t: noT - 0.1, pos: [0.0, 1.75, 5.4], look: [0, 1.1, 0] },
  { t: c[4], pos: [0.55, 1.4, 2.45], look: [0.3, 1.0, 0.0] },
  { t: gana2T + 0.35, pos: [1.1, 1.6, 4.6], look: [1.1, 1.1, 0.2] },
  { t: R_GAME2 + 0.25, pos: [0.65, 1.28, 2.0], look: [0.4, 0.97, 0.1] },
  { t: c[5], pos: [MX + 1.5, 9.5, 4.2], look: [MX + 1.5, 0, -0.3], cut: true },
  { t: ameT + 0.3, pos: [MX - 0.9, 10.5, 4.8], look: [MX - 0.9, 0, 0.1], glide: true },
  { t: ochT - 0.1, pos: [MX, 15.5, 5.5], look: [MX, 0, 0.0] },
  { t: hastaT - 0.25, pos: [0.95, 1.5, 2.7], look: [0.75, 1.3, 0.35], cut: true },
  { t: desT - 0.15, pos: [0.3, 1.4, 2.1], look: [0.1, 1.0, -0.1] },
  { t: c[6], pos: [1.0, 1.7, 5.2], look: [1.0, 1.2, 0] },
  { t: napT - 0.1, pos: [0.78, 1.5, 2.35], look: [0.78, 1.35, 0.38] },
  { t: ILL1 - 0.15, pos: [0.45, 1.2, 1.55], look: [0.25, 0.85, 0.15] },
  { t: RET1 - 0.6, pos: [0.15, 1.8, 2.5], look: [0.05, 1.55, -0.5] },
  { t: RET1 + 0.1, pos: [0.4, 1.35, 2.5], look: [0.2, 1.0, 0] },
  { t: REM2 - 0.1, pos: [-0.35, 1.25, 2.3], look: [-0.3, 0.65, 0.3] },
  { t: ILL3 - 0.1, pos: [0.6, 1.4, 2.05], look: [0.4, 1.05, 0.2] },
  { t: SWEEP - 0.15, pos: [0.25, 1.5, 3.7], look: [0.25, 0.9, 0.2] },
  { t: SWEEP + 0.75, pos: [0.9, 1.45, 2.05], look: [0.8, 1.35, 0.38] },
  { t: c[7], pos: [CX, 2.4, 9.2], look: [CX, 2.0, 0], cut: true },
  { t: adenT - 0.1, pos: [CX + 0.2, 1.3, 4.8], look: [CX + 0.2, 1.1, 0] },
  { t: escT - 0.1, pos: [CX + 0.45, 1.35, 2.6], look: [CX + 0.42, 1.2, -0.1] },
  { t: maeT + 0.3, pos: [CX - 0.3, 1.5, 3.1], look: [CX + 0.35, 1.15, -0.1] },
  { t: c[8], pos: [CX - 0.1, 1.4, 6.4], look: [CX - 0.1, 1.0, 0] },
  { t: deslT - 0.1, pos: [CX + 0.1, 1.15, 4.2], look: [CX + 0.1, 0.95, 0] },
  { t: otroT - 0.3, pos: [CX - 0.6, 1.15, 4.0], look: [CX - 0.6, 0.95, 0], glide: true },
  { t: c[9] + 0.05, pos: [CX + 0.85, 1.25, 3.1], look: [CX + 0.75, 1.0, 0.0] },
  { t: sigueT - 0.05, pos: [CX - 0.15, 1.2, 2.5], look: [CX - 0.2, 1.65, -0.1] },
  { t: imanT - 0.1, pos: [CX - 0.25, 1.5, 1.9], look: [CX - 0.3, 1.72, -0.1] },
  { t: mueveT - 0.05, pos: [CX + 0.2, 2.25, 6.6], look: [CX + 0.1, 2.25, -0.3] },
  { t: c[10] - 0.05, pos: [CX + 0.1, 2.9, 5.3], look: [CX, 2.95, -0.6], glide: true },
  { t: c[10], pos: [FX, 1.6, 5.6], look: [FX, 1.1, 0], cut: true },
  { t: turcoFT - 0.1, pos: [FX + 0.1, 1.8, 2.3], look: [FX, 1.6, -0.4] },
  { t: incT - 0.1, pos: [FX - 0.6, 2.0, 6.4], look: [FX - 0.6, 1.3, 0] },
  { t: filT - 0.1, pos: [FX - 0.2, 2.2, 5.6], look: [FX - 0.1, 1.7, -0.5] },
  { t: recT - 0.1, pos: [FX - 0.6, 1.6, 5.0], look: [FX - 0.6, 1.25, 0.6] },
  { t: revT - 0.1, pos: [FX + 0.1, 1.6, 3.6], look: [FX + 0.1, 1.45, 1.4] },
  { t: c[11], pos: [CX, 3.0, 8.0], look: [CX, 2.7, -0.3], cut: true },
  { t: intT - 0.1, pos: [CX, 3.55, 5.2], look: [CX, 3.35, -1.0] },
  { t: senT - 0.15, pos: [CX + 0.45, 1.35, 3.0], look: [CX + 0.42, 1.15, -0.1] },
  { t: aprT - 0.05, pos: [CX + 0.45, 1.25, 2.15], look: [CX + 0.42, 1.12, -0.1] },
]);

// ---------- carteles ----------
tag({ text: '1770', big: true, off: BIG, from: 0.15, to: ganaT });
tag({ text: 'El Turco', at: above(head.turk, 0.75), off: [-160, -260], from: setT + 0.2, to: ganaT - 0.1 });
tag({ text: '¡Jaque mate!', big: true, off: BIG, from: ganaT + 0.15, to: peroT - 0.1 });
tag({ text: '¿Truco?', big: true, off: BIG, from: trucoT, to: c[1] });
tag({ text: 'Wolfgang von Kempelen', at: above(head.kemp), off: [120, -330], from: kemT - 0.1, to: palT - 0.15 });
tag({ text: 'Palacio de Schönbrunn', big: true, off: [540, 330], from: palT, to: empT - 0.25 });
tag({ text: 'Viena', big: true, off: [540, 425], from: palT + 0.4, to: empT - 0.25 });
tag({ text: 'Emperatriz María Teresa', at: above(head.ter, 0.6), off: [140, -300], from: empT, to: c[2] });
tag({ text: 'El muñeco', at: above(head.turk, 0.75), off: [180, -240], from: munT, to: sentT - 0.15 });
tag({ text: 'Gabinete', at: () => tmp3.set(PX + 0.4, 0.5, 0.3), off: [180, -220], from: gabT - 0.1, to: engT - 0.3 });
tag({ text: 'Engranajes', big: true, off: BIG, from: engT, to: c[3] });
tag({ text: '¡No hay nadie!', big: true, off: BIG, from: noT, to: c[4] });
tag({ text: '¡Gana!', big: true, off: BIG, from: gana2T + 0.05, to: R_GAME2 });
tag({ text: '¡Otra vez!', big: true, off: BIG, from: R_GAME2 + 0.7, to: c[5] });
tag({ text: 'Europa', at: () => tmp3.set(MX + 2.2, 0.1, -1.4), off: [0, -120], from: eurT, to: ameT + 0.5 });
tag({ text: 'América', at: () => tmp3.set(MX - 2.3, 0.1, -0.9), off: [0, -120], from: ameT, to: hastaT - 0.25 });
tag({ text: '84 años', big: true, off: BIG, from: ochT, to: hastaT - 0.25 });
tag({ text: 'Benjamin Franklin', at: above(head.fr), off: [-160, -300], from: frankT - 0.25, to: c[6] });
tag({ text: '1809', big: true, off: BIG, from: c[6] + 0.1, to: napT - 0.1 });
tag({ text: 'Napoleón Bonaparte', at: above(head.nap), off: [-180, -300], from: napT, to: ILL1 - 0.1 });
tag({ text: 'Trampa 1', big: true, off: BIG, from: ILL1 + 0.1, to: RET1 + 0.4 });
tag({ text: 'Trampa 2', big: true, off: BIG, from: ILL2 + 0.1, to: ILL3 - 0.05 });
tag({ text: 'Trampa 3', big: true, off: BIG, from: ILL3 + 0.1, to: SWEEP });
tag({ text: '¡Barre todo!', big: true, off: BIG, from: SWEEP + 0.1, to: c[7] });
tag({ text: 'El secreto', big: true, off: BIG, from: secT - 0.05, to: escT - 0.1 });
tag({ text: 'Vista en corte', at: () => tmp3.set(CX - 1.1, 1.75, 0.6), off: [140, -380], from: c[7] + 0.2, to: escT - 0.1 });
tag({ text: 'Maestro de ajedrez', big: true, off: BIG, from: maeT - 0.1, to: c[8] });
tag({ text: 'Asiento corredizo', at: () => tmp3.set(seat.position.x, 0.6, OPZ + 0.3), off: [0, 260], from: asiT - 0.1, to: otroT - 0.3 });
tag({ text: '¡Al otro lado!', big: true, off: BIG, from: otroT - 0.1, to: c[9] });
tag({ text: 'Vela', at: () => tmp3.set(CX + 1.04, 1.12, 0.22), off: [-60, -250], from: velaT - 0.1, to: sigueT - 0.1 });
tag({ text: 'Imanes', big: true, off: BIG, from: imanT, to: mueveT - 0.1 });
tag({ text: 'Palanca', at: () => tmp3.set(CX + 0.25, 1.35, -0.1), off: [-220, 150], from: mueveT + 0.1, to: c[10] });
tag({ text: '1854', big: true, off: BIG, from: c[10] + 0.1, to: turcoFT - 0.1 });
tag({ text: '¡Se quema!', big: true, off: BIG, from: quemaT, to: filT - 0.15 });
tag({ text: 'Filadelfia', big: true, off: BIG, from: filT, to: recT - 0.1 });
tag({ text: 'Silas Mitchell, hijo del dueño', at: above(head.mit), off: [60, -300], from: recT + 0.3, to: revT });
tag({ text: '1857', big: true, off: BIG, from: revT, to: c[11] });
tag({ text: 'La máquina', big: true, off: [540, 330], from: c[11] + 0.1, to: senT - 0.15 });
tag({ text: 'más inteligente', big: true, off: [540, 425], from: intT, to: senT - 0.15 });
tag({ text: 'Un señor', big: true, off: [540, 330], from: senT - 0.05, to: END + 1 });
tag({ text: 'muy apretado', big: true, off: [540, 425], from: aprT - 0.05, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
sfx(maqT + 0.45, 'tap', 0.7); sfx(ganaT + 0.45, 'thud', 0.6);
sfx(trucoT, 'riser_to', 1); sfx(trucoT, 'boom', 0.45);
sfx(engT - 0.15, 'clang', 0.35);
sfx(nadieT, 'riser_to', 1); sfx(nadieT, 'boom', 0.45);
sfx(c[4] + 0.5, 'tap', 0.6); sfx(gana2T + 0.3, 'thud', 0.6); sfx(R_GAME2 + 0.62, 'tap', 0.6); sfx(R_GAME2 + 0.95, 'thud', 0.6);
sfx(ROUTE_T[4] + 0.15, 'splash', 0.4);
sfx(desT + 0.35, 'tap', 0.6);
sfx(ILL1 + 0.45, 'tap', 0.6); sfx(RET1 + 0.45, 'tap', 0.6); sfx(REM2 + 0.6, 'thud', 0.5); sfx(ILL3 + 0.45, 'tap', 0.6);
sfx(SWEEP + 0.1, 'boom', 0.6); sfx(SWEEP + 0.7, 'roll', 0.5);
sfx(secT, 'riser_to', 1); sfx(secT, 'boom', 0.45);
sfx(deslT, 'roll', 0.6); sfx(otroT - 0.25, 'roll', 0.5);
sfx(luzT - 0.1, 'puff', 0.5); sfx(imanT, 'tap', 0.5); sfx(mueveT + 0.75, 'tap', 0.6);
sfx(c[10] + 0.05, 'hiss', 0.5); sfx(filT + 0.0, 'splash', 0.6);
sfx(revT, 'riser_to', 1); sfx(revT, 'boom', 0.45);
sfx(aprT, 'puff', 0.6);

// ---------- cuadro ----------
k.follow(t => t < c[5] ? (t < c[1] ? head.turk : t < c[2] ? head.kemp : head.turk) : t < hastaT - 0.25 ? cart.position : t < c[7] ? (t < c[6] ? head.fr : head.nap) : t < c[10] ? head.op : t < c[11] ? head.fturk : head.op);
k.run(t => {
  posePalacio(t); poseCorte(t); poseFuego(t); poseMapa(t);
  if (inPal(t)) posePalacio(t);                         // segunda pasada: ya se conocen las cabezas para mirarse
  // signos
  const inP = inPal(t);
  k.glyphAt(qMark, head.turk, 0.35, 0.55, inP && t < c[1] ? popIn(t, trucoT, c[1]) : 0, 0.15 * Math.sin(t * 5));
  [ganaT, gana2T, R_GAME2 + 0.7].forEach((g0, i) => k.glyphAt(ticks[i], head.turk, -0.5 + 0.3 * i, 0.75, inP && t >= g0 + 0.2 && t < (i === 0 ? c[1] : c[5]) ? popIn(t, g0 + 0.2, i === 0 ? c[1] : c[5]) : 0, 0));
  [ILL1, ILL2, ILL3].forEach((x0, i) => k.glyphAt(crosses[i], head.nap, -0.3 + 0.3 * i, 0.55, inP && t >= x0 + 0.3 && t < c[7] ? popIn(t, x0 + 0.3, c[7]) : 0, 0.1 * Math.sin(t * 6 + i)));
  k.glyphAt(nope, head.turk, 0.45, 0.3, inP && t > RET1 - 0.55 && t < RET1 + 0.3 ? popIn(t, RET1 - 0.55, RET1 + 0.3) : 0, 0);
  bangs.forEach((m, i) => { const cp = COURT[[0, 2, 3, 5][i]]; const s = inP ? Math.max(t < c[1] ? popIn(t, ganaT + 0.1 + 0.08 * i, peroT) : 0, t < c[4] ? popIn(t, nadieT + 0.05 * i, c[4]) : 0, t < c[7] ? popIn(t, SWEEP + 0.25 + 0.06 * i, c[7]) : 0) : 0; k.glyphAt(m, cp.head, 0.05, 0.55, s, 0.12 * Math.sin(t * 8 + i)); });
  const spOn = inP && t >= vesT - 0.1 && t < sentT ? popIn(t, vesT - 0.1, sentT) : t >= intT - 0.1 && t < senT ? popIn(t, intT - 0.1, senT) : 0;
  const spAt = t < c[5] ? head.turk : head.cturk, spR = t < c[5] ? 0.45 : 1.0;
  sparks.forEach((m, i) => k.glyphAt(m, spAt, [-1, 1, -0.8, 0.9][i] * spR, [0.4, 0.5, -0.1, 0.05][i] * spR, spOn * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.7)), t * 1.5 + i));
  // líneas de velocidad del que se desliza y del bombero
  const sl = t > deslT - 0.05 && t < deslT + 0.6 || t > otroT - 0.25 && t < otroT + 0.4;
  speed.forEach((m, i) => { m.visible = sl && t >= c[8] && t < c[9]; if (!m.visible) return; const d = t < otroT - 0.3 ? 1 : -1; m.position.set(seat.position.x + d * (0.55 + 0.12 * ((i * 3) % 5)) + 0.15 * Math.sin(t * 40 + i), 0.6 + i * 0.25, 0.4); m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); });
  if (inP && t > SWEEP && t < SWEEP + 1.2) popDust(t, SWEEP + 0.65, PX + 0.6, 1.0, 1, 0.05);
});
