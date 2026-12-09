// Episodio: los barcos cebra (camuflaje "dazzle", 1917). Decorados uno al lado del otro en x:
// MAR (0: el barco en la mira del periscopio, el torpedo que pasa de largo, la flota; 30: el barco hundido),
// DIQUE (40: el barco en seco, el pintor que le va sumando rayas, colores y la ola falsa; el almirante que se burla),
// ESTUDIO (80: las maquetas, la plataforma que gira, el periscopio, el rey; al costado la balanza y la científica),
// SUBMARINO (120: el comandante y la carta donde calcula) y PELUQUERÍA (160: el palo que gira).
// Bandos: el pintor de mostaza con boina; la autoridad británica de azul marino; el submarino alemán de gris verdoso.
// #scope (en dazzle.html) es la vista por el periscopio: se prende en el cuadro 0, con el rey y en el remate.
// Tiempos de out/dazzle/timing.json (python -m anim3d.narrar dazzle).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting, windowPic } from '/lib/decor.js';

const k = await setup('dazzle', { sky: [[0, '#5fb0ea'], [0.6, '#bfe6f7'], [1, '#fdf3d6']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const MX = 0, VX = -30, DX = 40, EX = 80, SX = 120, PX = 160;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const smooth = u => u * u * (3 - 2 * u);
const cl = x => Math.min(1, Math.max(0, x));
const hide = (...ts) => ts.forEach(t => { t.root.visible = false; });
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk * 0.7), squash: breathe(t, kk), ...p }, t, kk)); };
const toCam = (v, d = 2.6) => V(v.x, v.y, v.z + d);
const fw = v => V(v.x, Math.max(v.y, 1.1), 2.0);              // mira hacia donde pinta sin darle la nuca a cámara
const inR = (t, a, b) => t >= a && t < b;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };

// ---------- tiempos ----------
const rayasT = at('rayas', 0), guerraT = at('guerra', 0), vieraT = at('viera', 0);
const hundT = at('hundian', c[1]), monT = at('montones', c[1]);
const rieT = at('rie', c[2]), vanT = at('van', c[2]), cebraT = at('cebra', c[2]);
const pintorT = at('pintor', c[3]), barcoT = at('barco', c[3]), escT = at('esconder', c[3]);
const contrT = at('contrario', c[4]), veaT = at('vea', c[4]), entiT = at('entienda', c[4]);
const blancT = at('blancas', c[5]), silT = at('silueta', c[5]), pedT = at('pedazos', c[5]);
const azuT = at('azules', c[6]), verT = at('verdes', c[6]), fucT = at('fucsias', c[6]);
const proaT = at('proa', c[7]), olaT = at('ola', c[7]), rapT = at('rapido', c[7]);
const probT = at('probarlo', c[8]), maqT = at('maquetas', c[8]), perisT = at('periscopio', c[8]);
const reyT = at('rey', c[9]), marT = at('marino', c[9]);
const impT = at('y', c[10]), adivT = at('adivina', c[10]), dondeT = at('donde', c[10]);
const apuntT = at('apunta', c[11]), estaT = at('esta', c[11]), estarT = at('estar', estaT + 0.3);
const rumT = at('rumbo', c[12]), velT = at('velocidad', c[12]), dispT = at('dispara', c[12]), delT = at('delante', c[12]);
const paloT = at('palo', c[13]), peluT = at('peluqueria', c[13]), giraT = at('gira', c[13]), subirT = at('subir', c[13]);
const mienT = at('mienten', c[14]), torpT = at('torpedo', c[14]), largoT = at('largo', c[14]);
const discT = at('discute', c[15]), estudT = at('estudios', c[15]), clarT = at('claros', c[15]);
const recT = at('reciente', c[16]), confT = at('confundia', c[16]), menosT = at('menos', c[16]);
const granT = at('gran', c[17]), cuatT = at('cuatro', c[17]);
const cebT = at('cebras', c[18]), difT = at('dificiles', c[18]), apuT = at('apuntar', c[18]);
const SCOPE2 = c[18] + 0.9;                                  // remate: vuelve la mira

// ---------- piezas propias ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function card(lines, w, h, { bg = '#fbf6e6', fg = '#1e1428', border = '#1e1428' } = {}) {
  const W = 512, H = Math.round(512 * h / w);
  const t = cvTex(W, H, (g) => {
    g.fillStyle = border; g.fillRect(0, 0, W, H); g.fillStyle = bg; g.fillRect(10, 10, W - 20, H - 20);
    let y = H * 0.12; const tot = lines.reduce((a, l) => a + l[1], 0);
    for (const [txt, sz, col] of lines) {
      let size = Math.min(H * 0.8 * sz / tot, (W - 50) / Math.max(txt.length * 0.62, 1));
      g.font = `800 ${size}px Montserrat`; const mw = g.measureText(txt).width; if (mw > W - 56) { size *= (W - 56) / mw; g.font = `800 ${size}px Montserrat`; }
      g.fillStyle = col || fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      y += H * 0.76 * sz / tot / 2; g.fillText(txt, W / 2, y); y += H * 0.76 * sz / tot / 2;
    }
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
}
function backdrop(x, stops, draw = null, { w = 80, h = 36, z = -30, y = 12 } = {}) {
  return picture(scene, w, h, x, y, z, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (draw) draw(g, W, H);
  }, 512);
}
const YUP = V(0, 1, 0), va = V(0, 0, 0);
function rodBetween(m, a, b) { va.copy(b).sub(a); const d = va.length() || 1e-4; m.position.copy(a).addScaledVector(va, 0.5); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(YUP, va.multiplyScalar(1 / d)); }
function addDress(tn, color, trim = 0xffffff) {
  const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.46, 0.8, 26), flat(color)), 0.02); d.position.y = 0.42; tn.root.add(d);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.455, 0.022, 6, 30), flat(trim)); hem.rotation.x = PI / 2; hem.position.y = 0.05; tn.root.add(hem);
}
function addBun(tn, color) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), flat(color)), 0.012); b.position.set(0, 0.2, -0.24); tn.head.add(b); }
function addBeret(tn, color) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 10), flat(color)), 0.014); b.scale.set(1.05, 0.34, 1.0); b.position.set(0.04, 0.24, -0.02); b.rotation.z = -0.18; tn.head.add(b);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.07, 6), INK); st.position.set(0.04, 0.33, -0.02); tn.head.add(st); }
function addCrown(tn) {
  const g = new THREE.Group(); g.position.y = 0.22; tn.head.add(g);
  const ring = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.19, 0.1, 20, 1, true), flat(0xf2c230, { side: THREE.DoubleSide })), 0.012); g.add(ring);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, s = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 8), flat(0xf2c230)), 0.008); s.position.set(0.19 * Math.sin(a), 0.1, 0.19 * Math.cos(a)); g.add(s); }
  const gem = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0xd63c3c)); gem.position.set(0, 0, 0.2); g.add(gem);
}
// pseudoazar con semilla
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// ---------- el barco: un costado pintado en un canvas que se va llenando de rayas, colores y la ola falsa ----------
const HULL = [[30, 205], [940, 193], [1004, 186], [968, 332], [80, 332], [34, 290]];
const HOUSES = [[140, 150, 130, 58], [420, 122, 240, 86], [455, 84, 170, 40]];
const FUNNEL = [[318, 40], [388, 40], [396, 205], [312, 205]];
const ZONE_ANG = [[0.75, -0.55, 1.15, -0.95], [-0.6, 0.95, -1.2, 0.45], [1.0, -0.8, 0.35, -1.25]];
function shipSkin(seed = 1) {
  const W = 1024, H = 384, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const r = rng(seed * 97 + 13), ang = ZONE_ANG[seed % 3], bw = [40, 52, 34, 46].map(b => b + Math.round(r() * 8));
  const blobs = Array.from({ length: 6 }, (_, j) => {
    const cx = 110 + ((j * 157 + seed * 61) % 800), cy = 130 + ((j * 71 + seed * 37) % 170), rr = 55 + r() * 55, n = 3 + (j % 2), a0 = r() * 6;
    return { col: ['#2f6fd6', '#2fa860', '#e0409a'][j % 3], grp: j % 3, pts: Array.from({ length: n }, (_, i) => [cx + rr * Math.cos(a0 + i * 2 * PI / n) * (1.2 + 0.4 * r()), cy + rr * 0.7 * Math.sin(a0 + i * 2 * PI / n)]) };
  });
  const path = new Path2D(); const addPoly = pts => { path.moveTo(...pts[0]); pts.slice(1).forEach(p => path.lineTo(...p)); path.closePath(); };
  addPoly(HULL); HOUSES.forEach(([x, y, w, h]) => path.rect(x, y, w, h)); addPoly(FUNNEL);
  let key = '';
  function draw(st) {
    const kk = [st.s, st.b, st.gr, st.f, st.w].map(v => Math.round(cl(v) * 40)).join(',');
    if (kk === key) return; key = kk;
    g.clearRect(0, 0, W, H);
    g.save(); g.clip(path);
    g.fillStyle = '#8d95a0'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#7c838d'; g.fillRect(0, 205, W, 12);                     // sombra de la borda
    for (let i = 0; i < 4; i++) {                                              // rayas por zona, cada una en otro ángulo
      const rv = cl(st.s * 4 - i); if (rv <= 0) continue;
      const x0 = i * 256, x1 = x0 + 256;
      g.save(); g.beginPath(); g.rect(x0, 0, 256 * rv, H); g.clip(); g.translate((x0 + x1) / 2, H / 2); g.rotate(ang[i]);
      for (let q = -24; q < 24; q++) { g.fillStyle = q % 2 ? '#1b1d24' : '#f4f1e8'; g.fillRect(q * bw[i], -700, bw[i], 1400); }
      g.restore();
    }
    for (const b of blobs) {                                                   // manchas de color
      const v = cl([st.b, st.gr, st.f][b.grp] * 2 - (b.grp ? 0 : 0)); if (v <= 0) continue;
      const cx = b.pts.reduce((a, p) => a + p[0], 0) / b.pts.length, cy = b.pts.reduce((a, p) => a + p[1], 0) / b.pts.length, sc = back(v);
      g.beginPath(); b.pts.forEach(([x, y], i) => { const px = cx + (x - cx) * sc, py = cy + (y - cy) * sc; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath();
      g.fillStyle = b.col; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1e1428'; g.stroke();
    }
    if (st.w > 0) {                                                            // ola falsa en la proa
      const L = 300 * cl(st.w), x1 = 985;
      g.beginPath(); g.moveTo(x1, 318); g.lineTo(x1 - 10, 248);
      for (let x = x1 - 10; x > x1 - L; x -= 34) { g.quadraticCurveTo(x - 10, 230 + (x1 - x) * 0.12, x - 30, 262 + (x1 - x) * 0.1); }
      g.lineTo(x1 - L, 318); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#4a8fd0'; g.stroke();
    }
    g.fillStyle = '#5a2a2a'; g.fillRect(0, 320, W, 20);                     // línea de flotación
    g.fillStyle = '#1b1d24'; g.fillRect(300, 40, 120, 22);                   // boca de la chimenea
    for (let x = 120; x < 900; x += 52) { g.beginPath(); g.arc(x, 232, 9, 0, 7); g.fillStyle = '#2a2d36'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#d9dde3'; g.stroke(); }
    for (const [x, y, w] of [[440, 132, 200], [470, 94, 140]]) for (let i = 0; i < 6; i++) { g.fillStyle = '#cfeaf7'; g.fillRect(x + 8 + i * w / 6, y + 8, w / 6 - 12, 18); }
    g.restore();
    g.lineWidth = 8; g.strokeStyle = '#1e1428'; g.lineJoin = 'round'; g.stroke(path);
    g.beginPath(); g.moveTo(30, 205); g.lineTo(1004, 186); g.lineWidth = 5; g.stroke();
    tx.needsUpdate = true;
  }
  draw({ s: 0, b: 0, gr: 0, f: 0, w: 0 });
  return { tx, draw };
}
const PXW = 8 / 1024, SHIP_Y = 1.128;                                         // 1 px del canvas = 8/1024 m; la línea de flotación queda en y≈0.05
const sx2w = px => (px - 512) * PXW, sy2w = py => SHIP_Y + (192 - py) * PXW;
function makeShip(seed, { s = 1, smoke = true } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(s); scene.add(g);
  const skin = shipSkin(seed);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 3), new THREE.MeshBasicMaterial({ map: skin.tx, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
  m.position.y = SHIP_Y; m.renderOrder = 1; g.add(m);
  block(g, 0x5d636b, -3.55, 3.5, 0.12, 0.92, -0.42, -0.05, 0.012);
  block(g, 0x8a6a4a, -3.5, 3.45, 0.92, 0.95, -0.4, -0.07, 0.008);
  for (const [px, h] of [[205, 2.5], [860, 2.7]]) {
    const x = sx2w(px), mm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, h, 6), INK); mm.position.set(x, 0.95 + h / 2, -0.2); g.add(mm);
    const yard = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.03), INK); yard.position.set(x, 0.95 + h * 0.78, -0.2); g.add(yard);
    for (const end of [sx2w(px < 512 ? 40 : 995), sx2w(512)]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 4), INK); rodBetween(st, V(x, 0.95 + h, -0.2), V(end, end > 0.1 || end < -0.1 ? 1.0 : 1.7, -0.2)); g.add(st); }
  }
  const puffs = smoke ? Array.from({ length: 6 }, () => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: 0xe6e8ee, transparent: true, depthWrite: false })); g.add(p); return p; }) : [];
  return { g, skin, m, puffs, seed };
}
function smokeShip(sh, t, dark = false) {
  sh.puffs.forEach((p, i) => { const u = ((t * 0.55 + i / sh.puffs.length) % 1); p.position.set(sx2w(353) - 1.3 * u, sy2w(40) + 0.15 + 1.1 * u, -0.25); p.scale.setScalar(0.6 + 1.6 * u); p.material.opacity = 0.85 * (1 - u); p.material.color.set(dark ? 0x4a4d55 : 0xe6e8ee); });
}
const FULL = { s: 1, b: 1, gr: 1, f: 1, w: 1 };

// ---------- signos y partículas ----------
const qK = k.glyph('?', '#ffd23a', 0.5), qA = k.glyph('?', '#ffd23a', 0.5), bangP = k.glyph('!', '#ffd23a', 0.55), bangA = k.glyph('!', '#ffd23a', 0.55), qC = k.glyph('?', '#ffd23a', 0.55);
const ups = [0, 1, 2].map(() => k.glyph('↑', '#ffd23a', 0.42));
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.3));
const splat = [0, 1, 2, 3, 4].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), flat(0x1b1d24)), 0.008); m.visible = false; scene.add(m); return m; });
const dustA = k.puffs(5), dustB = k.puffs(4);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });

// =====================================================================================
// MAR (x = 0 y x = 30)
// =====================================================================================
backdrop(MX + 15, [[0, '#4f9fdf'], [0.55, '#b9dff2'], [0.8, '#f3e6c8'], [1, '#f3e6c8']], (g, W, H) => {
  g.fillStyle = 'rgba(255,255,255,0.85)'; for (const [x, y, r] of [[0.15, 0.25, 30], [0.2, 0.27, 22], [0.62, 0.18, 26], [0.67, 0.2, 20], [0.85, 0.3, 24]]) { g.beginPath(); g.ellipse(x * W, y * H, r * 2.2, r, 0, 0, 7); g.fill(); }
}, { w: 160, h: 40, z: -70, y: 14 });
const sea = new THREE.Mesh(new THREE.PlaneGeometry(100, 140), new THREE.MeshLambertMaterial({ color: 0x2f6aa0 })); sea.rotation.x = -PI / 2; sea.position.set(MX - 22, 0, -40); sea.receiveShadow = true; scene.add(sea);
const waves = Array.from({ length: 70 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8 + (i % 3) * 0.4, 0.05), basic(0x9fd0ea)); m.rotation.x = -PI / 2; m.userData = { x0: ((i * 53) % 60) - 20, z: 14 - ((i * 37) % 44), sp: 0.25 + (i % 4) * 0.08 }; scene.add(m); return m; });
const mainShip = makeShip(1);
const victim = makeShip(2); victim.g.position.set(VX + 1.2, 0, -10);
const fleet = [[-8.5, -13, 4], [7.5, -19, 5], [-2.5, -30, 6], [11, -9, 7]].map(([x, z, s]) => { const sh = makeShip(s); sh.g.position.set(MX + x, 0, z); sh.g.rotation.y = s % 2 ? 0.25 : -0.2; sh.skin.draw(FULL); return sh; });
// el periscopio que asoma del agua (x = 30)
const peri = new THREE.Group(); peri.position.set(VX - 3.4, 0, 2.6); scene.add(peri);
{ const tube = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.4, 12), flat(0x4f5866)), 0.012); tube.position.y = 0.6; peri.add(tube);
  const head = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.16), flat(0x4f5866)), 0.012); head.position.set(0.05, 1.35, 0); peri.add(head);
  const lensP = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), basic(0x9fd0ea)); lensP.position.set(0.05, 1.35, -0.085); lensP.rotation.y = PI; peri.add(lensP); }
const periFoam = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(m); return m; });
const column = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), new THREE.MeshBasicMaterial({ color: 0xdff1fb, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
// el torpedo y su estela (escena del "pasa de largo")
const TS = V(MX - 7.0, 0.03, 6), TE = V(MX - 1.8, 0.03, -9);
const torp = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.9, 6, 12), flat(0x3a3f48)), 0.012); torp.rotation.z = PI / 2; scene.add(torp);
const trail = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.2 + 0.05 * (i % 3), 12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.rotation.x = -PI / 2; m.visible = false; scene.add(m); return m; });
k.birds([[MX, 6.2, 0], [MX, 7.0, 7], [VX, 5.8, 3]], -14);

// =====================================================================================
// DIQUE (x = 40): el barco en seco
// =====================================================================================
backdrop(DX, [[0, '#5fa8e2'], [0.6, '#c7e6f5'], [1, '#f6ecd2']], (g, W, H) => {
  g.fillStyle = '#9aa7b8'; for (let i = 0; i < 9; i++) { const x = i * W / 9, h = 60 + (i * 37) % 70; g.fillRect(x + 10, H - h - 120, W / 9 - 20, h + 120); }
  g.fillStyle = '#7d8aa0'; for (let i = 0; i < 5; i++) { const x = 40 + i * 105; g.fillRect(x, H - 330, 10, 210); g.fillRect(x - 40, H - 330, 90, 10); }
}, { w: 46, h: 30, z: -16, y: 13 });
surface(scene, tex.tiles({ base: '#bdb8ae', line: '#9a958b', n: 4 }, 16, 10), 44, 24, DX, 0.001, 2, true);
k.plane(scene, 0x8a8478, 44, 0.6, DX, 0.002, -3.2, true);
for (const [x, y, s] of [[-4, 7.2, 1.0], [3.5, 8.0, 0.8], [0.5, 9.0, 0.7]]) k.cloud(DX + x, y, -13, s);
k.birds([[DX, 6.4, 1], [DX, 7.2, 8]], -9);
const DSH = makeShip(3, { s: 1.6, smoke: false }); DSH.g.position.set(DX, 0.3, -1.8);
for (let x = -5; x <= 5; x += 1.25) block(scene, 0x7a4b2a, DX + x - 0.22, DX + x + 0.22, 0, 0.36, -2.3, -1.4, 0.012);
{ // grúa al fondo a la derecha
  const cr = new THREE.Group(); cr.position.set(DX + 7.2, 0, -5.5); scene.add(cr);
  block(cr, 0xd9a441, -0.15, 0.15, 0, 6.2, -0.15, 0.15, 0.014); block(cr, 0xd9a441, -3.2, 1.0, 6.0, 6.3, -0.12, 0.12, 0.014);
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.2, 4), INK); cab.position.set(-2.8, 4.9, 0); cr.add(cab);
  block(cr, 0x5d636b, -3.0, -2.6, 3.6, 3.85, -0.15, 0.15, 0.01); }
{ // galpón a la izquierda
  const sh = new THREE.Group(); sh.position.set(DX - 8.2, 0, -4.6); scene.add(sh);
  block(sh, 0xc8553d, -1.8, 1.8, 0, 2.6, -1, 1, 0.016); block(sh, 0x6d7890, -2.0, 2.0, 2.6, 2.85, -1.1, 1.1, 0.014);
  k.plane(sh, 0x5a3a22, 1.2, 1.7, 0, 0.85, 1.01); }
// baldes de pintura
const BUCKETS = [['#1b1d24', -3.7], ['#f4f1e8', -3.2], ['#2f6fd6', 1.2], ['#2fa860', 1.7], ['#e0409a', 2.2]].map(([col, x], i) => {
  const b = new THREE.Group(); b.position.set(DX + x, 0, -0.15); scene.add(b); b.userData.s0 = 1;
  const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.3, 16), flat(0xb9bec8)), 0.012); body.position.y = 0.15; b.add(body);
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), basic(new THREE.Color(col))); top.rotation.x = -PI / 2; top.position.y = 0.301; b.add(top);
  const drip = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.14), basic(new THREE.Color(col))); drip.position.set(0.05, 0.24, 0.16); b.add(drip);
  return b;
});
// pizarra de barcos hundidos (frase 2): se llena de barcos tachados
const board = new THREE.Group(); board.position.set(DX - 0.9, 0, -0.6); scene.add(board);
for (const x of [-0.5, 0.5]) block(board, 0x7a4b2a, x - 0.03, x + 0.03, 0, 1.1, -0.03, 0.03, 0.008);
block(board, 0x5a3a22, -0.66, 0.66, 1.0, 2.1, -0.05, 0, 0.014);
picture(board, 1.24, 1.02, 0, 1.55, 0.005, (g, W, H) => { g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, W, H); g.font = '800 64px Montserrat'; g.fillStyle = '#f4f1e8'; g.textAlign = 'center'; g.fillText('HUNDIDOS', W / 2, 78); g.fillRect(60, 98, W - 120, 5); }, 512);
const boardIcons = Array.from({ length: 12 }, (_, i) => {
  const cx = -0.42 + (i % 4) * 0.28, cy = 1.68 - Math.floor(i / 4) * 0.2;
  const ship = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-0.11, -0.03], [0.09, -0.03], [0.12, 0.01], [0.03, 0.01], [0.03, 0.05], [-0.04, 0.05], [-0.04, 0.01], [-0.11, 0.01]].map(p => new THREE.Vector2(...p)))), basic(0xc9ccd4));
  ship.position.set(cx, cy, 0.012); board.add(ship); ship.userData.s0 = 1;
  const x = card([['X', 1, '#e8504a']], 0.13, 0.13, { bg: '#2f4a3a', border: '#2f4a3a' }); x.position.set(cx, cy, 0.016); board.add(x); x.userData.s0 = 1; x.material.transparent = true; x.material.opacity = 0.95;
  return { ship, x };
});
// pincel de mango largo del pintor y el del ayudante
function makeBrush() {
  const g = { pole: new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), flat(0x9a6638)), head: outlined(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.07), flat(0x1b1d24)), 0.01) };
  scene.add(g.pole); scene.add(g.head); return g;
}
const brushP = makeBrush(), brushH = makeBrush();
function poseBrush(br, hand, tipPt, col, on = true) {
  br.pole.visible = br.head.visible = on; if (!on) return;
  rodBetween(br.pole, hand, tipPt); br.head.position.copy(tipPt); br.head.lookAt(hand); br.head.material.color.set(col);
}

// =====================================================================================
// ESTUDIO (x = 80): maquetas, plataforma que gira y periscopio; al costado, la balanza y la científica
// =====================================================================================
surface(scene, tex.stripes({ a: '#e8dcc0', b: '#dccda9', dot: '#c9b58a', n: 6 }, 22, 5), 30, 10, EX + 4, 5, -2.4);
surface(scene, tex.planks({ base: '#b07a44', line: '#7a5028', n: 6 }, 12, 8), 30, 16, EX + 4, 0.001, 2, true);
k.plane(scene, INK, 30, 0.06, EX + 4, 0.03, -2.39);
painting(scene, 0.9, 0.7, EX - 3.6, 2.5, -2.38, 2); painting(scene, 0.7, 0.9, EX + 2.6, 2.6, -2.38, 4); painting(scene, 0.8, 0.6, EX + 8.4, 2.5, -2.38, 1);
windowPic(scene, 1.0, 1.4, EX - 1.6, 2.6, -2.38, { curtain: '#3f6e4f' }); windowPic(scene, 1.0, 1.4, EX + 3.9, 2.6, -2.38, { curtain: '#3f6e4f' });

// la mesa de las pintoras, con maquetas
block(scene, 0x7a4b2a, EX - 3.5, EX - 1.7, 0.8, 0.88, -0.35, 0.45, 0.016);
for (const x of [EX - 3.42, EX - 1.84]) for (const z of [-0.28, 0.32]) block(scene, 0x5f3a20, x, x + 0.06, 0, 0.8, z, z + 0.06, 0.01);
const tableModels = [5, 6].map((s, i) => { const sh = makeShip(s, { s: 0.085, smoke: false }); sh.g.position.set(EX - 3.05 + i * 0.95, 0.88, 0.12); sh.g.rotation.y = [0.25, -0.2][i]; return sh; });
// la plataforma que gira, el fondo pintado y la maqueta
backdrop(EX - 0.25, [[0, '#7fb8e6'], [0.62, '#d4ecf6'], [0.63, '#3f7fb0'], [1, '#2f6aa0']], null, { w: 2.6, h: 1.5, z: -1.05, y: 1.45 });
const turn = new THREE.Group(); turn.position.set(EX - 0.25, 0, -0.3); scene.add(turn);
{ const ped = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.9, 14), flat(0x5f3a20)), 0.012); ped.position.y = 0.45; turn.add(ped); }
const disc = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 32), flat(0x9a6638)), 0.012); disc.position.y = 0.93; turn.add(disc);
const model = makeShip(8, { s: 0.15, smoke: false }); turn.add(model.g); model.g.position.set(0, 0.965, 0); model.skin.draw(FULL);
tableModels.forEach(m => m.skin.draw({ s: 1, b: 1, gr: 1, f: 0.6, w: 0 }));
// el periscopio de prueba
const stand = new THREE.Group(); stand.position.set(EX + 1.05, 0, -0.15); scene.add(stand);
{ const tube = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.75, 12), flat(0x4f5866)), 0.012); tube.position.y = 0.95; stand.add(tube);
  const ft = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.08, 18), flat(0x353c47)), 0.012); ft.position.y = 0.04; stand.add(ft);
  const top = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 12), flat(0x4f5866)), 0.012); top.rotation.z = PI / 2; top.position.set(-0.17, 1.82, 0); stand.add(top);
  block(stand, 0x353c47, -0.42, -0.34, 1.74, 1.9, -0.08, 0.08, 0.01);
  block(stand, 0x353c47, 0.04, 0.2, 1.38, 1.52, -0.08, 0.08, 0.01); }
const EYE = V(EX + 1.25, 1.45, -0.15);
// la balanza de los estudios (x = EX+6) y el escritorio moderno (x = EX+9.6)
block(scene, 0x7a4b2a, EX + 5.0, EX + 7.0, 0.8, 0.88, -0.5, 0.35, 0.016);
for (const x of [EX + 5.08, EX + 6.86]) for (const z of [-0.42, 0.22]) block(scene, 0x5f3a20, x, x + 0.06, 0, 0.8, z, z + 0.06, 0.01);
const scale = new THREE.Group(); scale.position.set(EX + 6.0, 0.88, -0.05); scene.add(scale);
block(scale, 0xc9a440, -0.25, 0.25, 0, 0.05, -0.15, 0.15, 0.01); block(scale, 0xc9a440, -0.03, 0.03, 0.05, 0.55, -0.03, 0.03, 0.008);
const beam = new THREE.Group(); beam.position.y = 0.55; scale.add(beam);
block(beam, 0xc9a440, -0.6, 0.6, -0.025, 0.025, -0.025, 0.025, 0.008);
const pans = [-1, 1].map(s => { const p = new THREE.Group(); scene.add(p);
  const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.05, 18), flat(0xc9a440)), 0.01); p.add(d);
  for (let i = 0; i < 3; i++) { const sh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.22), flat(0xf4f1e8)); sh.position.y = 0.04 + i * 0.03; sh.rotation.y = i * 0.3; p.add(sh); }
  const lab = card([[s < 0 ? 'SÍ' : 'NO', 1, s < 0 ? '#2f8a4a' : '#c8443a']], 0.26, 0.2, { bg: '#ffffff' }); lab.position.set(0, 0.24, 0.02); p.add(lab);
  const strs = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 4), INK); scene.add(m); return m; });
  return { p, s, strs }; });
block(scene, 0xe9e4d6, EX + 8.8, EX + 10.4, 0.76, 0.82, -0.6, 0.2, 0.014);
for (const x of [EX + 8.88, EX + 10.26]) block(scene, 0x9aa0a8, x, x + 0.05, 0, 0.76, -0.25, -0.2, 0.008);
const monitor = new THREE.Group(); monitor.position.set(EX + 9.6, 0.82, -0.35); scene.add(monitor);
block(monitor, 0x23262d, -0.04, 0.04, 0, 0.25, -0.04, 0.04, 0.006); block(monitor, 0x23262d, -0.5, 0.5, 0.25, 0.9, -0.04, 0.02, 0.01);
const screenSkin = shipSkin(9); screenSkin.draw(FULL);
const screen = picture(monitor, 0.92, 0.58, 0, 0.575, 0.03, (g, W, H) => { g.fillStyle = '#123a5a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#2f6aa0'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * W / 12, 0); g.lineTo(i * W / 12, H); g.stroke(); } }, 512);
const scrShip = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.23), new THREE.MeshBasicMaterial({ map: screenSkin.tx, transparent: true, alphaTest: 0.5 })); scrShip.position.set(-0.08, 0.6, 0.04); monitor.add(scrShip);
const arrTrue = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.035), basic(0x59c36a)), arrSeen = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.035), basic(0xffd23a));
arrTrue.position.set(0.25, 0.4, 0.045); arrSeen.position.set(0.25, 0.4, 0.046); monitor.add(arrTrue); monitor.add(arrSeen);

// =====================================================================================
// SUBMARINO (x = 120)
// =====================================================================================
surface(scene, tex.bricks({ base: '#6f8a86', mortar: '#4f6663', rows: 6, cols: 3 }, 10, 3), 24, 8, SX, 4, -2.0);
surface(scene, tex.tiles({ base: '#5a6064', line: '#3a3f44', n: 6 }, 10, 6), 24, 12, SX, 0.001, 2, true);
k.plane(scene, INK, 24, 0.06, SX, 0.03, -1.99);
const pipes = [[2.9, 0.09, 0xb5654a], [2.6, 0.06, 0x9aa0a8], [0.5, 0.07, 0x9aa0a8]].map(([y, r, col]) => { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 24, 10), flat(col)), 0.01); p.rotation.z = PI / 2; p.position.set(SX, y, -1.85); scene.add(p); return p; });
for (const x of [-3.2, 2.6]) { const w = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 18), flat(0xc8443a)), 0.008); w.position.set(SX + x, 1.4, -1.85); scene.add(w); }
const redLamp = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), new THREE.MeshBasicMaterial({ color: 0xff6a4a, transparent: true, opacity: 0.22 })); redLamp.position.set(SX + 1.6, 2.4, -1.95); scene.add(redLamp);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), flat(0xff6a4a)), 0.01); b.position.set(SX + 1.6, 2.4, -1.85); scene.add(b); }
const scol = new THREE.Group(); scol.position.set(SX + 0.4, 0, -0.2); scene.add(scol);
{ const tube = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 3.6, 16), flat(0x7d848f)), 0.014); tube.position.y = 1.8; scol.add(tube);
  block(scol, 0x353c47, 0.1, 0.36, 1.42, 1.66, -0.12, 0.12, 0.012);
  for (const s of [-1, 1]) block(scol, 0x23262d, 0.16, 0.3, 1.2, 1.26, s * 0.12, s * 0.32, 0.008); }
const SEYE = V(SX + 0.76, 1.54, -0.2);
// la carta donde calcula
const chart = new THREE.Group(); chart.position.set(SX - 1.55, 1.85, -1.8); scene.add(chart);
block(chart, 0x5a3a22, -0.95, 0.95, -0.7, 0.7, -0.05, 0, 0.014);
picture(chart, 1.8, 1.3, 0, 0, 0.01, (g, W, H) => { g.fillStyle = '#e6eef2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#9fb8c8'; g.lineWidth = 3; for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(i * W / 10, 0); g.lineTo(i * W / 10, H); g.stroke(); g.beginPath(); g.moveTo(0, i * H / 10); g.lineTo(W, i * H / 10); g.stroke(); } }, 512);
const CH = (u, v, out = V(0, 0, 0)) => out.set(-0.85 + 1.7 * u, -0.6 + 1.2 * v, 0.03);          // coordenadas en la carta
const chShip = new THREE.Group(); chart.add(chShip);
{ const hull = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-0.16, -0.04], [0.12, -0.04], [0.18, 0], [0.12, 0.04], [-0.16, 0.04]].map(p => new THREE.Vector2(...p)))), basic(0x5d636b)); chShip.add(hull); }
const chSub = new THREE.Group(); chart.add(chSub);
{ const b = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), basic(0x3f4a3a)); chSub.add(b); }
const dash = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.02), basic(0x1e1428)); chart.add(m); return m; });
const markX = card([['X', 1, '#c8443a']], 0.16, 0.16, { bg: '#e6eef2', border: '#e6eef2' }); chart.add(markX); markX.userData.s0 = 1;
const torpLine = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.025), basic(0xc8443a)); chart.add(torpLine);
const velDial = new THREE.Group(); velDial.position.set(SX - 2.95, 1.0, -1.85); scene.add(velDial);
{ const f = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24), flat(0xf4f1e8)), 0.012); f.rotation.x = PI / 2; velDial.add(f); }
const needle = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.18), basic(0xc8443a)); needle.geometry.translate(0, 0.08, 0); needle.position.z = 0.03; velDial.add(needle);

// =====================================================================================
// PELUQUERÍA (x = 160)
// =====================================================================================
surface(scene, tex.tiles({ base: '#f3ead2', line: '#c9b58a', n: 5 }, 14, 4), 24, 8, PX, 4, -2.0);
surface(scene, tex.tiles({ base: '#2b2f3a', line: '#f4f1e8', n: 4 }, 12, 8), 24, 12, PX, 0.001, 2, true);
k.plane(scene, INK, 24, 0.06, PX, 0.03, -1.99);
picture(scene, 1.3, 1.1, PX - 0.7, 1.9, -1.98, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#d9eef7'); gr.addColorStop(1, '#9fc4d8'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.moveTo(W * 0.2, 0); g.lineTo(W * 0.35, 0); g.lineTo(W * 0.1, H); g.lineTo(0, H); g.fill(); g.strokeStyle = '#c9a440'; g.lineWidth = 22; g.strokeRect(0, 0, W, H); });
{ const ch = new THREE.Group(); ch.position.set(PX - 0.7, 0, -0.9); scene.add(ch);
  block(ch, 0x9aa0a8, -0.1, 0.1, 0, 0.45, -0.1, 0.1, 0.01); block(ch, 0xb5323a, -0.35, 0.35, 0.45, 0.62, -0.3, 0.3, 0.014); block(ch, 0xb5323a, -0.35, 0.35, 0.62, 1.35, -0.34, -0.2, 0.014); }
const poleTex = cvTex(256, 512, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); const band = 64;
  for (let i = -12; i < 12; i++) { g.fillStyle = i % 2 ? '#d63c3c' : '#2f5fb8'; g.beginPath(); const y = i * band * 2; g.moveTo(0, y); g.lineTo(W, y + W * 0.9); g.lineTo(W, y + W * 0.9 + band * 0.8); g.lineTo(0, y + band * 0.8); g.fill(); } });
poleTex.wrapS = poleTex.wrapT = THREE.RepeatWrapping; poleTex.repeat.set(1, 1.6);
const pole = new THREE.Group(); pole.position.set(PX + 0.75, 0, -0.5); scene.add(pole);
const poleCyl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.7, 28), new THREE.MeshBasicMaterial({ map: poleTex })), 0.014); poleCyl.position.y = 1.25; pole.add(poleCyl);
for (const y of [0.35, 2.15]) { const cap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.18, 24), flat(0xc9a440)), 0.012); cap.position.y = y; pole.add(cap); }
{ const knob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), flat(0xc9a440)), 0.012); knob.position.y = 2.36; pole.add(knob);
  block(pole, 0xc9a440, -0.04, 0.04, 0, 0.3, -0.04, 0.04, 0.008); }


// =====================================================================================
// PERSONAJES
// =====================================================================================
const PAINTER = 0xe0a030, NAVY = 0x1f3a7a, NAVY_D = 0x14213f, GREYG = 0x6f7a66, GREYG_D = 0x3f4a3a;
const painter = makeToon({ shirt: PAINTER, hair: 0x3a2a20, mustache: true, detail: ['apron', 'collar'], trim: 0xf4f1e8 }); scene.add(painter.root); addBeret(painter, 0x8f2433);
const admiral = makeToon({ shirt: NAVY, hair: 0xd0d0d0, mustache: true, hat: { type: 'kepi', color: NAVY_D }, detail: ['buttons', 'badge', 'belt'] }); scene.add(admiral.root);
const helper = makeToon({ shirt: 0xf4f1e8, hair: 0xc98a3a, detail: ['apron', 'buttons'], trim: 0x3b82c4 }); scene.add(helper.root); addBeret(helper, 0x2f5fb8);
const king = makeToon({ shirt: 0x2a3f8a, hair: 0x6b4a2a, mustache: true, detail: ['buttons', 'belt', 'badge'] }); scene.add(king.root); addCrown(king);
const girls = [[0x6fbf8f, 0x6b3a22], [0xb48fd0, 0x2b2118]].map(([col, hair]) => { const g = makeToon({ shirt: col, hair, detail: ['collar'], trim: 0xffffff }); scene.add(g.root); addDress(g, col); addBun(g, hair); return g; });
const cmdr = makeToon({ shirt: GREYG, hair: 0x3a2a20, hat: { type: 'kepi', color: GREYG_D }, detail: ['collar', 'buttons'] }); scene.add(cmdr.root);
const barber = makeToon({ shirt: 0xf4f1e8, hair: 0x23262d, mustache: true, detail: ['collar', 'buttons'], trim: 0x3b82c4 }); scene.add(barber.root);
const offs = [makeToon({ shirt: NAVY, hair: 0x9aa0a8, mustache: true, hat: { type: 'kepi', color: NAVY_D }, detail: ['buttons', 'badge'] }), makeToon({ shirt: 0x8a6b4f, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x2b2f3a }, detail: ['collar', 'tie'] })];
offs.forEach(o => scene.add(o.root));
const sci = makeToon({ shirt: 0xf4f8ff, hair: 0x6b3a22, detail: ['collar', 'buttons'], trim: 0x9fc4d8 }); scene.add(sci.root); addDress(sci, 0xf4f8ff, 0x9fc4d8); addBun(sci, 0x6b3a22);
const head = { p: V(0, 0, 0), a: V(0, 0, 0), h: V(0, 0, 0), k: V(0, 0, 0), g0: V(0, 0, 0), c: V(0, 0, 0), b: V(0, 0, 0), o0: V(0, 0, 0), o1: V(0, 0, 0), s: V(0, 0, 0) };

// ---------- estado del barco del dique ----------
const SR0 = 0.12;                                        // la primera raya (gancho) llega hasta acá
function dockState(t) {
  const pu = smooth(lin(t, blancT - 0.25, pedT + 0.4)), ppx = 512 + (lerp(DX - 5.4, DX + 5.2, pu) - DX) / (DSc * PXW);
  const s = t < c[5] ? SR0 * smooth(lin(t, rayasT + 0.1, vieraT)) : t > pedT + 0.4 ? 1 : Math.max(SR0, cl((ppx + 70) / 1024));
  return { s, b: lin(t, azuT - 0.1, azuT + 0.4), gr: lin(t, verT - 0.1, verT + 0.4), f: lin(t, fucT - 0.1, fucT + 0.4), w: lin(t, olaT - 0.2, rapT + 0.2) };
}
// punto del casco (en px del canvas) a mundo, para el barco del dique
const DSc = 1.6, DZ = -1.8 + 0.02;
const dockPt = (px, py, out = V(0, 0, 0)) => out.set(DX + sx2w(px) * DSc, 0.3 + sy2w(py) * DSc, DZ + 0.06);

// ---------- poses ----------
function poseMar(t) {
  const vic = false, main = t < rayasT || inR(t, c[14], c[15]) || t >= c[17], fl = t >= c[17];
  mainShip.g.visible = main; victim.g.visible = vic; peri.visible = vic; fleet.forEach(f => { f.g.visible = fl; });
  periFoam.forEach(m => { m.visible = vic; }); column.forEach(m => { m.visible = false; });
  torp.visible = false; trail.forEach(m => { m.visible = false; });
  waves.forEach((m, i) => { const d = m.userData, base = i < 35 ? MX : VX; m.position.set(base + ((d.x0 + t * d.sp + 30) % 60) - 30, 0.01, d.z); });
  if (main) {
    const dz = t >= c[14];
    mainShip.skin.draw(dz ? FULL : { s: 0, b: 0, gr: 0, f: 0, w: 0 });
    const x = t < rayasT ? MX - 1.2 + 0.32 * t : t < c[15] ? MX - 1.4 + 0.5 * (t - c[14]) : MX - 0.6 + 0.3 * (t - c[17]);
    mainShip.g.position.set(x, 0.02 * Math.sin(t * 1.4), 0); mainShip.g.rotation.z = 0.012 * Math.sin(t * 1.1);
    smokeShip(mainShip, t);
    if (inR(t, c[14], c[15])) {                       // el torpedo pasa por detrás de la popa
      const u = lin(t, mienT - 0.2, largoT + 0.9);
      torp.visible = u > 0 && u < 1; torp.position.copy(TS).lerp(TE, u); torp.position.y = 0.0; torp.rotation.set(0, Math.atan2(-(TE.z - TS.z), TE.x - TS.x), PI / 2);
      trail.forEach((m, i) => { const ui = u - (i + 1) * 0.028; m.visible = ui > 0 && ui < 1; if (!m.visible) return; m.position.copy(TS).lerp(TE, ui); m.position.y = 0.012; m.material.opacity = 0.9 * (1 - i / trail.length); m.scale.setScalar(1 + i * 0.05); });
    }
    fleet.forEach((f, i) => { if (!fl) return; f.g.position.x += 0; f.g.position.y = 0.02 * Math.sin(t * 1.3 + i); smokeShip(f, t + i * 0.3); f.g.position.x = [MX - 8.5, MX + 7.5, MX - 2.5, MX + 11][i] + 0.35 * (t - c[17]); });
  }
  if (vic) {
    const hit = hundT + 0.25, u = lin(t, hit + 0.3, c[2]);
    victim.g.position.set(VX + 1.2 + 0.4 * (t - c[1]), -0.5 * smooth(u), -10); victim.g.rotation.z = -0.16 * smooth(u); victim.g.rotation.x = 0.04 * smooth(u);
    smokeShip(victim, t, t > hit);
    column.forEach((m, i) => { const v = (t - hit - i * 0.05) / 1.1; m.visible = v > 0 && v < 1; if (!m.visible) return; m.position.set(VX + 2.2 + 0.4 * (t - c[1]) + 0.25 * Math.sin(i * 2.3), 0.2 + 2.4 * v * (0.6 + i * 0.07), -9.4); m.scale.setScalar(0.9 + 1.6 * v); m.material.opacity = 1 - v * v; });
    peri.position.x = VX - 3.4 + 0.25 * (t - c[1]); peri.rotation.y = 0.2 * Math.sin(t * 0.8);
    periFoam.forEach((m, i) => { const v = (t * 1.2 + i / 6) % 1; m.position.set(peri.position.x - 0.15 - 0.8 * v, 0.03, peri.position.z + 0.15 * Math.sin(i * 2)); m.scale.setScalar(0.5 + 1.2 * v); m.material.opacity = 0.85 * (1 - v); });
  }
}

function poseDique(t) {
  const on = inR(t, rayasT, c[8]);
  DSH.g.visible = on; BUCKETS.forEach(b => { b.visible = on; });
  if (!on) { hide(painter, admiral, helper); poseBrush(brushP, tmp, tmp, 0, false); poseBrush(brushH, tmp, tmp, 0, false); return; }
  const st = dockState(t); DSH.skin.draw(st);
  // baldes: negro y blanco en la idea, los de color con las manchas
  BUCKETS.forEach((b, i) => S(b, i < 2 ? 1 : back(lin(t, [azuT, verT, fucT][i - 2] - 0.3, [azuT, verT, fucT][i - 2]))));
  // ---- el pintor ----
  let pp, tip = null, col = '#1b1d24';
  const strokeY = (ph) => 260 + 55 * Math.sin(ph);
  if (t < c[2]) {                                            // gancho: pinta la primera raya y saluda
    const x = DX - 4.3, paint = t < vieraT - 0.1, ph = t * 7;
    if (paint) tip = dockPt(80 + 210 * lin(t, rayasT, vieraT), strokeY(ph));
    pp = { x, z: -0.7, face: paint ? -0.35 : 0.15, look: paint ? fw(tip) : toCam(V(x, 1.4, -0.7), 4), y: hop(t, vieraT, 0.14), squash: settle(t, vieraT + 0.4, 0.12) * breathe(t),
      ...moodAt(t, [[0, 'effort'], [vieraT - 0.1, 'happy']]) };
    if (!paint) { pp.handR = V(x + 0.35, 1.75 + 0.06 * Math.sin(t * 12), -0.4); pp.wR = 1; tip = V(x + 0.55, 2.6, -0.5); }
  } else if (t < c[5]) {                                     // escucha la burla, insiste, tiene la idea
    const x = DX - 4.3, idea = t > contrT - 0.1;
    pp = { x, z: -0.7, face: t < c[3] ? 0.75 : 0.25, look: t < c[3] ? head.a : toCam(V(x, 1.4, -0.7), 4), y: hop(t, contrT, 0.16) + hop(t, c[3] + 0.1, 0.08), squash: settle(t, contrT + 0.4, 0.12) * breathe(t),
      handL: t >= c[3] ? talk(t, x, -0.7, -1) : null, wL: t >= c[3] ? 0.85 : 0,
      ...moodAt(t, [[0, 'worried'], [c[3], 'angry'], [barcoT, 'neutral'], [contrT - 0.1, 'happy'], [entiT, 'sly']]) };
    if (idea && t < veaT) { pp.handR = V(x + 0.25, 1.95, -0.45); pp.wR = back(lin(t, contrT - 0.1, contrT + 0.2)); tip = null; }
    else { pp.handR = V(x + 0.4, 1.1, -0.35); pp.wR = 0.6; tip = V(x + 0.75, 0.25, -0.05); }
    if (t > entiT) { tip = V(DX - 3.7, 0.3, -0.15); pp.handR = V(x + 0.45, 1.05, -0.3); pp.wR = 1; pp.lean = 0.2; }        // moja el pincel en el balde negro
  } else if (t < c[7]) {                                     // corre pintando rayas; después manchas
    if (t < c[6]) {
      const u = smooth(lin(t, blancT - 0.25, pedT + 0.4)), x = lerp(DX - 5.4, DX + 5.2, u), ph = t * 8;
      const px = 512 + (x - DX) / (DSc * PXW); tip = dockPt(px + 40, strokeY(ph));
      pp = { ...(u > 0 && u < 1 ? go(t, blancT - 0.25, pedT + 0.4, DX - 5.4, DX + 5.2, 0.6) : { x, face: -0.5 }), z: -0.7, ...moodAt(t, [[0, 'effort'], [pedT, 'happy']]) };
      pp.face = u > 0 && u < 1 ? 0.9 : -0.5; pp.look = fw(tip); col = (Math.floor(t * 3) % 2) ? '#f4f1e8' : '#1b1d24';
      if (t > pedT + 0.4) { pp.face = 0.2; pp.look = toCam(V(x, 1.4, -0.7), 4); tip = null; }
    } else {
      const x = DX - 0.3, ph = t * 7, cur = t < verT ? 0 : t < fucT ? 1 : 2;
      tip = dockPt([330, 520, 700][cur] + 30 * Math.sin(ph * 0.7), 200 + 70 * Math.sin(ph)); col = ['#2f6fd6', '#2fa860', '#e0409a'][cur];
      pp = { x: x + 0.4 * cur, z: -0.7, face: -0.3, look: fw(tip), y: hop(t, [azuT, verT, fucT][cur], 0.08), ...moodAt(t, [[0, 'effort'], [fucT + 0.3, 'happy']]) };
    }
  } else {                                                   // la ola falsa en la proa
    const x = DX + 4.0, ph = t * 7, u = lin(t, olaT - 0.2, rapT + 0.2);
    tip = dockPt(985 - 290 * u, 270 + 30 * Math.sin(ph)); col = '#ffffff';
    pp = { x: lerp(DX + 4.3, DX + 3.4, u), z: -0.45, face: -0.3, look: fw(tip), ...moodAt(t, [[0, 'effort'], [rapT + 0.1, 'happy']]) };
    if (t > rapT + 0.35) { pp.face = 0.3; pp.look = toCam(V(pp.x, 1.4, -0.65), 4); }
  }
  if (tip && !pp.handR) { tmp3.set(pp.x + 0.32, 1.12, (pp.z || 0) + 0.12).lerp(tip, 0.2); pp.handR = tmp3.clone(); pp.wR = 1; pp.handL = tmp3.clone().add(V(-0.12, -0.12, 0.05)); pp.wL = 0.9; }
  if (!pp.handL && !pp.walk) { pp.handL = talk(t, pp.x, pp.z || 0, -1, 1); pp.wL = 0.5; }
  P(painter, pp, t, 1); painter.head.getWorldPosition(head.p);
  if (tip) { painter.hand(1, tmp); poseBrush(brushP, tmp, tip, col); } else poseBrush(brushP, tmp, tmp, 0, false);
  splat.forEach((m, i) => { const u = ((t * 2.2 + i / 5) % 1); const on2 = tip && inR(t, blancT, pedT + 0.4); m.visible = !!on2; if (!on2) return; m.position.set(tip.x + 0.1 * Math.sin(i * 3), tip.y - 0.9 * u * u, tip.z + 0.05 + 0.2 * u); m.material.color.set(i % 2 ? 0xf4f1e8 : 0x1b1d24); });
  // ---- el almirante ----
  if (t < c[2]) hide(admiral);
  else if (t < c[5]) {
    const x = DX - 2.6, laugh = win(t, rieT - 0.1, vanT + 0.3, 0.2);
    P(admiral, { x, z: 0.25, face: t < c[2] ? -0.3 : -0.45, look: t < vanT ? (t < c[2] ? V(DX - 4.5, 1.3, -1.6) : head.p) : toCam(V(x, 1.4, 0.25)), y: hop(t, rieT, 0.12) + hop(t, rieT + 0.35, 0.08), lean: -0.14 * laugh,
      squash: settle(t, rieT + 0.4, 0.12) * breathe(t, 3), handR: inR(t, vanT - 0.1, c[3] + 0.3) ? V(x - 0.55, 1.45, 0.35) : null, wR: win(t, vanT - 0.1, c[3] + 0.3, 0.2),
      handL: V(x + 0.15, 0.85 + 0.05 * Math.sin(t * 18), 0.5), wL: laugh,
      ...moodAt(t, [[0, 'neutral'], [rieT - 0.1, 'happy'], [vanT, 'sly'], [c[3] + 0.3, 'neutral'], [escT, 'angry'], [contrT + 0.3, 'surprised']]) }, t, 3);
  } else if (t < c[7]) hide(admiral);
  else if (t < c[8]) {
    const arr = c[6] - 0.2, x = t < arr ? null : DX + 1.9;
    const ap = t < arr ? { ...go(t, c[5] + 0.4, arr, DX - 2.3, DX + 1.9, 0.5), z: 0.4 } : { x, z: 0.4, face: t < rapT ? -0.25 : 0.1, look: t < rapT ? dockPt(800, 260) : toCam(V(x, 1.4, 0.4)), y: hop(t, rapT + 0.05, 0.2), squash: settle(t, rapT + 0.45, 0.14) * breathe(t, 3),
      handL: t > rapT ? V(x - 0.3, 1.75, 0.6) : null, wL: back(lin(t, rapT, rapT + 0.25)), handR: t > rapT ? V(x + 0.3, 1.75, 0.6) : null, wR: back(lin(t, rapT, rapT + 0.25)),
      ...moodAt(t, [[0, 'neutral'], [azuT, 'worried'], [rapT, 'surprised']]) };
    P(admiral, ap, t, 3);
  }
  admiral.head.getWorldPosition(head.a);
  board.visible = on && inR(t, c[1] - 0.6, c[2] + 0.3);
  boardIcons.forEach((ic, i) => { const t0 = c[1] + 0.15 + i * 0.2; S(ic.ship, board.visible ? back(lin(t, t0, t0 + 0.25)) : 0); S(ic.x, board.visible ? back(lin(t, t0 + 0.12, t0 + 0.35)) : 0); });
  // ---- el ayudante: en la pizarra de hundidos y después con las manchas de color ----
  if (inR(t, c[1] - 0.6, c[2] + 0.3)) {
    const x = DX + 0.05;
    P(helper, { x, z: 0.1, face: -0.45, look: t < hundT ? V(DX - 0.9, 1.6, -0.5) : toCam(V(x, 1.4, 0.1), 4), y: hop(t, hundT, 0.14), squash: settle(t, hundT + 0.4, 0.12) * breathe(t, 7),
      handR: V(x - 0.48, 1.5, 0.0), wR: back(lin(t, c[1], c[1] + 0.3)), handL: talk(t, x, 0.1, -1, 2), wL: 0.6, ...moodAt(t, [[0, 'neutral'], [hundT, 'worried']]) }, t, 7);
    helper.head.getWorldPosition(head.h); poseBrush(brushH, tmp, tmp, 0, false);
  } else if (inR(t, c[6] - 0.3, c[8])) {
    const x = DX + 0.8, ph = t * 6.3, cur = t < verT ? 0 : t < fucT ? 1 : 2;
    const tp = dockPt([560, 760, 880][cur] + 20 * Math.sin(ph * 0.6), 210 + 60 * Math.sin(ph + 1)); const hc = ['#2f6fd6', '#2fa860', '#e0409a'][cur];
    const painting = t < c[7] + 0.4;
    P(helper, { x: x + 0.35 * cur, z: -0.75, face: painting ? -0.35 : 0.3, look: painting ? fw(tp) : toCam(V(x + 1, 1.4, -0.75), 4), ...moodAt(t, [[0, 'neutral'], [verT, 'happy']]),
      handR: painting ? tmp2.set(x + 0.35 * cur + 0.3, 1.1, -0.6).lerp(tp, 0.2).clone() : talk(t, x + 1, -0.75, 1), wR: 1 }, t, 7);
    helper.hand(1, tmp); poseBrush(brushH, tmp, painting ? tp : tmp.clone().add(V(0.3, 0.8, 0.1)), hc);
  } else { hide(helper); poseBrush(brushH, tmp, tmp, 0, false); }
}

function poseEstudio(t) {
  const on = inR(t, c[8], c[11]) || inR(t, c[15], c[17]);
  // la plataforma gira (de ida y vuelta, así la maqueta nunca queda de canto)
  turn.rotation.y = 0.55 * Math.sin(t * 0.9);
  tableModels.forEach((m, i) => { m.g.rotation.y = [0.25, -0.2][i] + 0.1 * Math.sin(t * 1.3 + i); });
  if (!inR(t, c[8], c[11])) { hide(...girls, king); }
  else {
    girls.forEach((g, i) => { const x = EX - 3.05 + i * 0.95, mt = tableModels[i].g.position;
      P(g, { x, z: -0.55, face: [0.25, -0.2][i], look: t < perisT ? V(mt.x, 1.15, 1.2) : toCam(V(x, 1.4, -0.55), 4), lean: 0.15, handR: V(mt.x + 0.12 + 0.05 * Math.sin(t * 9 + i), 1.0 + 0.03 * Math.sin(t * 11 + i), mt.z), wR: t < perisT + 0.3 ? 1 : 0,
        y: hop(t, maqT + 0.1 * i, 0.08), ...moodAt(t, [[0, 'neutral'], [maqT, 'happy']]) }, t, 10 + i); g.head.getWorldPosition(i ? head.g0 : head.g0); });
    // el pintor mira por el periscopio y después le cede el lugar al rey
    const leave = c[9] + 0.5;
    if (t < leave + 0.9) {
      const looking = t > perisT - 0.2 && t < leave, mv = lin(t, leave, leave + 0.8), x = lerp(EX + 1.62, EX + 3.3, mv);
      P(painter, { x, z: lerp(-0.15, 0.4, mv), face: looking ? -0.55 : -0.4, look: looking ? V(EX + 1.25, 1.5, 2.2) : t < perisT ? V(EX - 0.25, 1.0, -0.3) : head.k, lean: looking ? 0.12 : 0, ...moodAt(t, [[0, 'neutral'], [perisT, 'effort'], [reyT, 'happy']]),
        handL: looking ? V(EX + 1.32, 1.45, 0.05) : talk(t, x, -0.15, -1), wL: 0.8 }, t, 1);
    } else {
      const x = EX + 3.3;
      P(painter, { x, z: 0.4, face: -0.6, look: head.k, ...moodAt(t, [[0, 'happy'], [adivT, 'sly']]), handL: talk(t, x, 0.4, -1), wL: 0.6, y: hop(t, dondeT, 0.1) }, t, 1);
    }
    painter.head.getWorldPosition(head.p);
    // el rey: entra, mira, no adivina
    if (t >= c[9] - 0.2) {
      const arr = c[9] + 1.2, look = t > arr + 0.4;
      const kp = t < arr ? { ...go(t, c[9] - 0.2, arr, EX + 3.6, EX + 1.52, 0.46), z: -0.15 }
        : { x: EX + 1.52, z: -0.15, face: look && t < c[10] + 0.6 ? -0.55 : -0.2, look: look && t < c[10] + 0.6 ? V(EX + 1.25, 1.5, 2.2) : toCam(V(EX + 1.52, 1.4, -0.15), 4), lean: look && t < c[10] + 0.6 ? 0.12 : 0,
          y: hop(t, adivT, 0.14), squash: settle(t, adivT + 0.4, 0.12) * breathe(t, 4), handR: t > c[10] + 0.6 ? V(EX + 1.95, 1.7, 0.05) : V(EX + 1.32, 1.45, 0.05), wR: t > arr ? 0.8 : 0,
          ...moodAt(t, [[0, 'neutral'], [marT, 'happy'], [c[10] + 0.6, 'surprised'], [dondeT + 0.2, 'worried']]) };
      P(king, kp, t, 4);
    } else hide(king);
    king.head.getWorldPosition(head.k);
  }
  // balanza y científica
  const onB = inR(t, c[15], c[17]);
  scale.visible = onB; pans.forEach(p => { p.p.visible = onB; p.strs.forEach(s => { s.visible = onB; }); });
  const tilt = t < c[16] ? 0.16 * Math.sin((t - c[15]) * 3.2) * (t < clarT ? 1 : 0.6) : lerp(0.05 * Math.sin(t * 3), -0.1, smooth(lin(t, confT, menosT))) + (t > menosT ? 0.04 * Math.sin((t - menosT) * 5) : 0);
  beam.rotation.z = tilt;
  pans.forEach(pn => { const ex = pn.s * 0.58, pt = tmp.set(ex * Math.cos(tilt), ex * Math.sin(tilt), 0).add(V(EX + 6.0, 0.88 + 0.55, -0.05));
    pn.p.position.set(pt.x, pt.y - 0.3, pt.z); pn.strs.forEach((s, j) => rodBetween(s, pt, tmp2.set(pt.x + (j ? 0.16 : -0.16), pt.y - 0.3, pt.z))); });
  if (onB) {
    const x0 = EX + 4.8, x1 = EX + 7.2;
    P(offs[0], { x: x0, z: -0.75, face: 0.35, look: t < estudT ? head.o1 : V(EX + 6.0, 1.3, -0.05), handR: V(x0 + 0.35, 1.6, -0.4), wR: win(t, c[15] + 0.2, clarT + 0.6, 0.2), ...moodAt(t, [[0, 'happy'], [clarT, 'worried']]), y: hop(t, discT, 0.1) }, t, 12);
    P(offs[1], { x: x1, z: -0.75, face: -0.35, look: t < estudT ? head.o0 : V(EX + 6.0, 1.3, -0.05), handL: talk(t, x1, -0.75, -1, 2), wL: 0.9, ...moodAt(t, [[0, 'angry'], [clarT, 'worried']]), y: hop(t, estudT, 0.1) }, t, 13);
    offs[0].head.getWorldPosition(head.o0); offs[1].head.getWorldPosition(head.o1);
    const xs = EX + 8.95;
    P(sci, { x: xs, z: 0.35, face: 0.45, look: t < confT ? V(EX + 9.6, 1.4, 1.6) : toCam(V(xs, 1.4, 0.35), 4), handR: t > menosT ? V(xs + 0.35, 1.45, 0.75) : V(xs + 0.45, 1.1, 0.2), wR: t > recT ? 0.9 : 0,
      handL: talk(t, xs, 0.35, -1, 3), wL: t > confT ? 0.7 : 0, y: hop(t, menosT, 0.1), ...moodAt(t, [[0, 'neutral'], [confT, 'happy'], [menosT, 'sly']]) }, t, 14);
    sci.head.getWorldPosition(head.s);
    arrSeen.rotation.z = t > confT ? lerp(0, 0.35, smooth(lin(t, confT, confT + 0.6))) : 0; arrSeen.position.x = 0.25; arrSeen.visible = t > confT - 0.2;
  } else hide(...offs, sci);
}

function poseSub(t) {
  const on = t < rayasT || inR(t, c[11], c[13]) || t >= SCOPE2;
  if (!on) { hide(cmdr); return; }
  const x = SX + 0.98, turnT = apuntT + 0.2, looking = t < rayasT || t >= SCOPE2 || t < turnT;
  if (looking) P(cmdr, { x, z: -0.2, face: -0.55, look: V(SX + 0.5, 1.5, 2.2), lean: 0.12, tilt: -0.1, handL: V(SX + 0.68, 1.24, 0.2), handR: V(SX + 0.68, 1.24, -0.42), wL: 1, wR: 1,
    y: t >= SCOPE2 ? hop(t, SCOPE2 + 0.25, 0.12) : 0, ...(t >= SCOPE2 ? moodAt(t, [[0, 'neutral'], [SCOPE2 + 0.2, 'surprised'], [apuT, 'worried']]) : t < rayasT ? { mood: 'sly' } : moodAt(t, [[0, 'sly'], [apuntT, 'neutral']])) }, t, 8);
  else P(cmdr, { x, z: -0.2, face: t < c[12] ? -0.35 : -0.6, look: t < c[12] ? V(SX - 1.55, 1.9, -1.8) : toCam(V(x, 1.4, -0.2), 4),
    handL: looking ? V(SX + 0.65, 1.25, 0.05) : t < c[12] ? V(SX - 0.4, 1.9, -1.2) : V(SX + 0.65, 1.25, 0.05), wL: 1,
    handR: looking ? V(SX + 0.65, 1.25, -0.45) : t >= dispT ? V(x + 0.3, 1.15 - 0.08 * win(t, dispT, dispT + 0.3, 0.1), 0.25) : talk(t, x, -0.2, 1), wR: 1,
    y: hop(t, dispT, 0.1), ...moodAt(t, [[0, 'sly'], [turnT, 'neutral'], [c[12], 'effort'], [dispT, 'angry']]) }, t, 8);
  cmdr.head.getWorldPosition(head.c);
  // la carta: barco, flecha de rumbo, X adelante y la línea del torpedo
  const shipU = lerp(0.18, 0.32, lin(t, c[11], c[13])), A = CH(shipU, 0.72);
  chShip.position.copy(A); chShip.scale.setScalar(back(lin(t, c[11] + 0.2, c[11] + 0.5)) || 0.001);
  chSub.position.copy(CH(0.55, 0.1)); chSub.scale.setScalar(back(lin(t, c[11] + 0.5, c[11] + 0.8)) || 0.001);
  const dk = lin(t, estarT - 0.3, estarT + 0.5);
  dash.forEach((m, i) => { const u = (i + 0.5) / dash.length; m.visible = dk > u; m.position.copy(A).lerp(CH(0.78, 0.72), u).add(V(0.12, 0, 0.002)); });
  S(markX, back(lin(t, estarT + 0.3, estarT + 0.6))); markX.position.copy(CH(0.8, 0.72)).setZ(0.035);
  const tl = lin(t, dispT, delT + 0.5), s0 = CH(0.55, 0.1), s1 = CH(0.8, 0.72);
  torpLine.visible = tl > 0; if (tl > 0) { const e = s0.clone().lerp(s1, tl); torpLine.position.copy(s0).lerp(e, 0.5).setZ(0.036); torpLine.scale.set(s0.distanceTo(e), 1, 1); torpLine.rotation.z = Math.atan2(s1.y - s0.y, s1.x - s0.x); }
  needle.rotation.z = lerp(1.2, -0.9, smooth(lin(t, velT - 0.2, velT + 0.6))) + 0.05 * Math.sin(t * 9);
  scol.rotation.y = 0.15 * Math.sin(t * 0.7);
}

function posePelu(t) {
  const on = inR(t, c[13], c[14]);
  poleTex.offset.y = -t * 0.55;                                   // gira: las rayas "suben"
  if (!on) { hide(barber); return; }
  const x = PX + 0.15;
  P(barber, { x, z: 0.0, face: 0.35, look: t < giraT ? toCam(V(x, 1.4, 0), 4) : V(PX + 0.75, 1.5, -0.5), handR: V(x + 0.6, 1.45 + 0.3 * win(t, subirT - 0.2, c[14], 0.2), 0.1), wR: back(lin(t, peluT, peluT + 0.3)),
    handL: talk(t, x, 0, -1), wL: 0.7, y: hop(t, giraT, 0.1), ...moodAt(t, [[0, 'happy'], [giraT, 'sly'], [subirT, 'surprised']]) }, t, 9);
  barber.head.getWorldPosition(head.b);
}

// ---------- cámara ----------
const runX = t => lerp(DX - 5.4, DX + 5.2, smooth(lin(t, blancT - 0.25, pedT + 0.4)));
const runShots = () => Array.from({ length: 8 }, (_, i) => { const tt = lerp(blancT - 0.25, pedT + 0.4, i / 7), x = runX(tt) + 0.4; return { t: tt, pos: [x, 1.9, 6.4], look: [x, 1.5, -1.2], glide: true }; });
const shipCam = (t0, x) => ({ t: t0, pos: [x, 1.35, 24], look: [x, 1.0, 0] });
k.shots([
  // SUBMARINO: cuadro 0, el comandante pegado al periscopio (la vista va en el recuadro)
  { t: 0, pos: [SX + 0.85, 1.75, 3.5], look: [SX + 0.85, 1.75, -0.2] },
  // DIQUE: la primera raya
  { t: rayasT - 0.05, pos: [DX - 4.8, 1.7, 5.4], look: [DX - 4.8, 1.4, -0.8], cut: true },
  { t: guerraT, pos: [DX - 4.6, 1.6, 4.3], look: [DX - 4.6, 1.35, -0.6] },
  { t: vieraT - 0.1, pos: [DX - 4.35, 1.55, 3.4], look: [DX - 4.35, 1.45, -0.6] },
  // la pizarra de hundidos
  { t: c[1], pos: [DX - 0.55, 1.65, 5.4], look: [DX - 0.55, 1.45, -0.5] },
  { t: hundT - 0.05, pos: [DX - 0.55, 1.6, 4.7], look: [DX - 0.55, 1.5, -0.6] },
  { t: monT, pos: [DX - 0.5, 1.6, 5.0], look: [DX - 0.5, 1.45, -0.5], glide: true },
  // DIQUE: la burla
  { t: c[2], pos: [DX - 3.45, 1.7, 7.3], look: [DX - 3.45, 1.3, -0.3] },
  { t: vanT - 0.1, pos: [DX - 2.4, 1.55, 4.0], look: [DX - 2.4, 1.4, 0.1] },
  { t: cebraT - 0.05, pos: [DX - 3.0, 1.9, 5.6], look: [DX - 3.6, 1.4, -1.0] },
  // el pintor insiste
  { t: c[3], pos: [DX - 4.2, 1.5, 3.0], look: [DX - 4.2, 1.4, -0.6] },
  { t: barcoT - 0.05, pos: [DX - 3.45, 2.1, 8.0], look: [DX - 3.45, 1.7, -1.6] },
  { t: escT, pos: [DX - 3.45, 2.0, 7.2], look: [DX - 3.45, 1.7, -1.6], glide: true },
  // la idea
  { t: c[4], pos: [DX - 4.1, 1.6, 3.1], look: [DX - 4.1, 1.5, -0.6] },
  { t: veaT - 0.1, pos: [DX - 3.6, 1.4, 3.9], look: [DX - 3.6, 1.0, -0.4] },
  { t: entiT, pos: [DX - 3.9, 1.6, 3.2], look: [DX - 3.9, 1.3, -0.6] },
  // rayas: sigue al pintor que corre
  { t: c[5], pos: [DX - 5.0, 1.9, 6.4], look: [DX - 5.0, 1.5, -1.2] },
  ...runShots(),
  // manchas de color
  { t: c[6], pos: [DX + 0.5, 1.9, 6.6], look: [DX + 0.5, 1.6, -1.4] },
  { t: verT - 0.1, pos: [DX + 0.35, 1.8, 5.2], look: [DX + 0.35, 1.5, -1.4] },
  { t: fucT - 0.1, pos: [DX + 0.6, 2.0, 6.4], look: [DX + 0.6, 1.6, -1.4] },
  // la ola falsa
  { t: c[7], pos: [DX + 4.4, 1.5, 5.0], look: [DX + 4.4, 1.2, -1.2] },
  { t: olaT - 0.05, pos: [DX + 4.3, 1.4, 4.4], look: [DX + 4.3, 1.1, -1.2] },
  { t: rapT - 0.1, pos: [DX + 2.4, 1.5, 3.8], look: [DX + 2.4, 1.35, 0.2] },
  // ESTUDIO: maquetas y periscopio
  { t: c[8], pos: [EX - 2.55, 1.7, 3.6], look: [EX - 2.55, 1.15, -0.3], cut: true },
  { t: maqT - 0.1, pos: [EX - 2.6, 1.55, 3.0], look: [EX - 2.6, 1.15, -0.2] },
  { t: perisT - 0.15, pos: [EX + 1.0, 1.6, 5.2], look: [EX + 1.0, 1.25, -0.3] },
  // el rey
  { t: c[9] + 0.2, pos: [EX + 1.9, 1.6, 4.2], look: [EX + 1.9, 1.35, -0.2] },
  { t: marT - 0.1, pos: [EX + 1.55, 1.55, 3.0], look: [EX + 1.55, 1.5, -0.15] },
  { t: c[10], pos: [EX + 1.5, 1.6, 3.6], look: [EX + 1.5, 1.45, -0.15] },
  // la vista por el periscopio de prueba va en el recuadro: la cámara se queda con el rey
  { t: adivT - 0.1, pos: [EX + 1.55, 1.75, 3.9], look: [EX + 1.55, 1.75, -0.15] },
  // SUBMARINO
  { t: c[11], pos: [SX + 0.8, 1.6, 4.2], look: [SX + 0.8, 1.35, -0.3], cut: true },
  { t: estaT - 0.1, pos: [SX - 1.5, 1.85, 3.4], look: [SX - 1.5, 1.85, -1.8] },
  { t: c[12], pos: [SX + 0.9, 1.55, 3.2], look: [SX + 0.9, 1.4, -0.2] },
  { t: velT - 0.1, pos: [SX - 2.3, 1.5, 3.0], look: [SX - 2.3, 1.35, -1.8] },
  { t: dispT - 0.1, pos: [SX - 1.55, 1.8, 3.3], look: [SX - 1.55, 1.8, -1.8] },
  // PELUQUERÍA
  { t: c[13], pos: [PX + 0.25, 1.6, 4.2], look: [PX + 0.25, 1.35, -0.3], cut: true },
  { t: giraT - 0.1, pos: [PX + 0.35, 1.45, 4.5], look: [PX + 0.35, 1.3, -0.4] },
  // MAR: el torpedo pasa de largo
  { t: c[14], pos: [MX - 2.6, 3.4, 15], look: [MX - 2.6, 0.6, 0], cut: true },
  { t: torpT - 0.1, pos: [MX - 4.6, 1.9, 6.2], look: [MX - 4.6, 0.4, -1.0] },
  { t: largoT, pos: [MX - 4.2, 2.4, 7.8], look: [MX - 3.6, 0.5, -3.0], glide: true },
  // ESTUDIO: la balanza y la científica
  { t: c[15], pos: [EX + 6.0, 1.8, 8.4], look: [EX + 6.0, 1.35, -0.4], cut: true },
  { t: estudT - 0.1, pos: [EX + 6.0, 1.55, 4.2], look: [EX + 6.0, 1.3, -0.3] },
  { t: clarT - 0.1, pos: [EX + 6.0, 1.75, 8.0], look: [EX + 6.0, 1.4, -0.5] },
  { t: c[16], pos: [EX + 8.9, 1.6, 3.8], look: [EX + 8.9, 1.3, -0.1], glide: true },
  { t: confT - 0.1, pos: [EX + 9.35, 1.5, 4.2], look: [EX + 9.35, 1.35, -0.1] },
  { t: menosT - 0.05, pos: [EX + 9.25, 1.55, 3.9], look: [EX + 9.25, 1.4, 0.1] },
  // MAR: la flota
  { t: c[17], pos: [MX + 0.5, 5.0, 26], look: [MX + 0.5, 0.6, -10], cut: true },
  { t: cuatT - 0.1, pos: [MX + 0.3, 3.4, 20], look: [MX + 0.3, 0.6, -6], glide: true },
  // remate: de nuevo el comandante en el periscopio (vuelve al cuadro 0)
  { t: SCOPE2, pos: [SX + 0.85, 1.75, 3.5], look: [SX + 0.85, 1.75, -0.2], cut: true },
]);

// ---------- la mira del periscopio (capa HTML) ----------
const scopeEl = document.getElementById('scope'), xh = scopeEl.querySelectorAll('.hx, .vx, .tk');
// el recuadro: después de la imagen principal se dibuja la escena otra vez, en ese cuadrado, con otra cámara
const R = k.renderer, baseRender = R.render.bind(R), insetCam = new THREE.PerspectiveCamera(22, 1, 0.1, 600);
let insetOn = false;
R.render = (s, cm) => { baseRender(s, cm); if (!insetOn) return;
  R.setScissorTest(true); R.setScissor(270, 1920 - 250 - 540, 540, 540); R.setViewport(270, 1920 - 250 - 540, 540, 540);
  baseRender(s, insetCam); R.setScissorTest(false); R.setViewport(0, 0, 1080, 1920); };
const scopeOn = t => t < rayasT || inR(t, adivT - 0.1, c[11]) || t >= SCOPE2;
function poseScope(t) {
  const on = scopeOn(t); scopeEl.style.opacity = on ? 1 : 0; insetOn = on;
  if (!on) return;
  if (inR(t, adivT - 0.1, c[11])) { insetCam.position.set(EX - 0.25, 1.12, 3.3); insetCam.lookAt(EX - 0.25, 1.1, -0.3); }
  else { const x = mainShip.g.position.x; insetCam.position.set(x + 0.2, 1.25, 20); insetCam.lookAt(x + 0.2, 1.0, 0); }
  insetCam.updateMatrixWorld();
  const conf = t >= SCOPE2 ? 1 : inR(t, adivT - 0.1, c[11]) ? 0.7 : 0.25;
  const dx = conf * 26 * Math.sin(t * 1.7) + 5 * Math.sin(t * 5.1), dy = conf * 12 * Math.sin(t * 1.3 + 1);
  xh.forEach(e => { e.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`; });
}

// ---------- carteles (4 grandes) ----------
const above = (v, dy = 0.42) => V(v.x, v.y + dy, v.z);
tag({ text: 'Barcos cebra', big: true, off: [540, 95], from: -0.4, to: rayasT - 0.1 }); tag({ text: '1917', big: true, off: [540, 180], from: -0.4, to: rayasT - 0.1 });
tag({ text: '¿Para dónde va?', big: true, off: [540, 140], from: dondeT - 0.15, to: c[11] - 0.05 });
tag({ text: 'Se discute', big: true, off: [540, 360], from: discT - 0.1, to: c[16] - 0.1 });
tag({ text: '+4.000 barcos', big: true, off: [540, 300], from: cuatT - 0.15, to: SCOPE2 - 0.05 }); tag({ text: 'Gran Bretaña', big: true, off: [540, 400], from: granT - 0.1, to: SCOPE2 - 0.05 }); tag({ text: '1917-1918', big: true, off: [540, 500], from: granT - 0.1, to: SCOPE2 - 0.05 });
tag({ text: 'Ola falsa', at: () => dockPt(860, 270, tmp3), off: [-120, 230], from: olaT + 0.3, to: rapT - 0.15 });
tag({ text: 'Maquetas', at: () => tableModels[1].g.position, off: [170, -330], from: maqT, to: perisT - 0.2 });
tag({ text: 'Periscopio', at: () => V(EX + 0.65, 1.82, -0.15), off: [-60, -260], from: perisT, to: c[9] });
tag({ text: 'Rey Jorge V', at: () => above(head.k, 0.55), off: [210, -170], from: reyT, to: c[10] });
tag({ text: 'Submarino alemán', at: () => above(head.c), off: [-120, -280], from: c[11] + 0.3, to: estaT - 0.15 });
tag({ text: 'Rumbo', at: () => chShip.getWorldPosition(tmp3), off: [-150, -170], from: rumT, to: c[13] });
tag({ text: 'Velocidad', at: () => velDial.position, off: [160, -230], from: velT, to: dispT - 0.15 });
tag({ text: 'Estudios de 1918', at: () => V(EX + 6.0, 1.2, -0.05), off: [0, 300], from: estudT, to: c[16] - 0.1 });
tag({ text: 'Estudio de 2024', at: () => V(EX + 9.6, 1.75, -0.35), off: [0, -200], from: confT - 0.1, to: c[17] - 0.1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.4); sfx(0.2, 'splash', 0.35);
sfx(rayasT + 0.1, 'puff', 0.5); sfx(vieraT, 'pop', 0.5);
sfx(hundT + 0.25, 'boom', 0.6); sfx(hundT + 0.35, 'splash', 0.6);
sfx(rieT, 'pop', 0.6);
sfx(contrT, 'pop', 0.7);
sfx(veaT, 'thud', 0.4); sfx(veaT + 0.15, 'thud', 0.4);
sfx(blancT, 'roll', 0.5);
for (const tt of [azuT, verT, fucT]) sfx(tt, 'tap', 0.6);
sfx(olaT, 'splash', 0.5); sfx(rapT + 0.05, 'pop', 0.7);
sfx(maqT, 'tap', 0.5);
sfx(impT, 'riser_to', 1); sfx(impT, 'boom', 0.45);
sfx(estarT + 0.3, 'tap', 0.7);
sfx(dispT, 'clang', 0.6); sfx(dispT + 0.1, 'hiss', 0.5);
sfx(giraT, 'roll', 0.35);
sfx(torpT, 'hiss', 0.5); sfx(largoT + 0.2, 'whoosh', 0.7);
sfx(discT, 'thud', 0.35); sfx(confT, 'tap', 0.5);
sfx(cuatT - 0.15, 'riser_to', 0.8); sfx(cuatT - 0.15, 'boom', 0.35);
sfx(apuT, 'pop', 0.5);

// ---------- cuadro ----------
k.follow(t => t < rayasT || t >= SCOPE2 ? head.c : t < c[8] ? head.p : t < c[11] ? (head.k.x ? head.k : head.p) : t < c[13] ? head.c : t < c[14] ? head.b : t < c[15] ? mainShip.g.position : t < c[17] ? head.o0 : mainShip.g.position);
k.run(t => {
  poseMar(t); poseDique(t); poseEstudio(t); poseSub(t); posePelu(t); poseScope(t);
  if (inR(t, c[2], c[5])) poseDique(t);                   // segunda pasada: se miran entre sí
  // signos
  k.glyphAt(qA, head.a, 0.34, 0.25, inR(t, vanT, c[3] + 0.3) ? popIn(t, vanT + 0.25, c[3] + 0.3) : 0, 0.15 * Math.sin(t * 5));
  k.glyphAt(bangP, head.p, 0.4, 0.28, inR(t, contrT - 0.1, veaT + 0.3) ? popIn(t, contrT, veaT + 0.3) : 0, 0.1 * Math.sin(t * 7));
  k.glyphAt(bangA, head.a, 0.42, 0.3, inR(t, rapT, c[8]) ? popIn(t, rapT + 0.05, c[8]) : 0, 0.1 * Math.sin(t * 7));
  k.glyphAt(qK, head.k, 0.42, 0.28, inR(t, dondeT + 0.6, c[11]) ? popIn(t, dondeT + 0.6, c[11]) : 0, 0.15 * Math.sin(t * 5));
  k.glyphAt(qC, head.c, 0.34, 0.3, t >= SCOPE2 ? popIn(t, SCOPE2 + 0.3, END + 1) : 0, 0.15 * Math.sin(t * 5));
  ups.forEach((m, i) => { const on = inR(t, giraT, c[14]); const u = ((t * 0.9 + i / 3) % 1); k.glyphAt(m, tmp.set(PX + 0.75, 0.6 + 1.5 * u, -0.2), 0, 0, on ? Math.sin(PI * u) * popIn(t, giraT, c[14]) : 0, 0); });
  const spOn = inR(t, pedT + 0.3, c[6]) ? popIn(t, pedT + 0.3, c[6]) : inR(t, rapT + 0.2, c[8]) ? popIn(t, rapT + 0.2, c[8]) : 0;
  sparks.forEach((m, i) => k.glyphAt(m, dockPt(t < c[7] ? 512 : 860, 200, tmp), [-1.8, 1.8, -1.0, 1.2][i], [0.9, 1.1, -0.3, -0.2][i], spOn * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.7)), t * 1.5 + i));
  sweat.forEach((m, i) => { const on = inR(t, escT, c[4]), u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(head.a.x + s * (0.3 + 0.2 * u), head.a.y + 0.15 + 0.25 * u - 0.5 * u * u, head.a.z + 0.3); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  if (inR(t, blancT, pedT + 0.4)) dustA(t, blancT, DX - 4.3, -0.7, -1);
  if (inR(t, c[9] - 0.2, c[9] + 1.4)) dustB(t, c[9] + 1.2, EX + 1.62, -0.15, 1);
});
