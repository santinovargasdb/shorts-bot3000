// Episodio: la locura de los tulipanes (Holanda, 1636-1637). Cinco decorados uno al lado del otro en x:
// CANAL (0: canal de Ámsterdam, casas de fachada escalonada, molinos, la balanza flor = casa y la casa vendida),
// CAMPO (40: campos de tulipanes, el comerciante otomano, el tulipán rayado con el virus, el cantero cortado con bulbos),
// TABERNA (80: comerciantes con pipas y contratos que pasan de mano en mano, el bulbo Semper Augustus),
// SUBASTA (120: Haarlem, sillas vacías, el martillero y la gráfica que se desploma) y ARCHIVO (160: el libro del mito
// y la historiadora Anne Goldgar). Tiempos de out/tulipanes/timing.json (python -m anim3d.narrar tulipanes).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting, windowPic, hills } from '/lib/decor.js';

const k = await setup('tulipanes');
const { scene, c, at, END, sfx, tag, BIG } = k;
const CX = 0, FX = 40, TX = 80, SX = 120, AX = 160;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const V2 = (x, y) => new THREE.Vector2(x, y);
const Yv = V(0, 1, 0);

// ---------- tiempos (palabras) ----------
const florT = at('flor', 0), casa0 = at('casa', 0);
const rayT = at('rayados', c[1]), llamT = at('llamas', c[1]);
const nad1T = at('nadie', c[2]), salT = at('salen', c[2]);
const otoT = at('otomano', c[3]), holT = at('holanda', c[3]), lujoT = at('lujo', c[3]), hoyT = at('hoy', c[3]), virT = at('virus', c[3]);
const vendT = at('venden', c[4]), bajoT = at('bajo', c[4]), papT = at('papel', c[4]);
const tabT = at('tabernas', c[5]), contT = at('contratos', c[5]), manoT = at('mano', c[5]);
const pasT = at('pero', c[6]), razT = at('raro', c[6]), c6 = at('un', c[6]) - 0.1;   // c6 = momento en que sube el Semper Augustus
const sempT = at('semper', c[6]), diezT = at('diez', c[6]);
const losT = at('los', c[9]);
const compT = at('compra', c[7]), casaT = at('casa', c[7]), canT = at('canal', c[7]);
const febT = at('febrero', c[8]), subT = at('subasta', c[8]), harT = at('haarlem', c[8]), nadT = at('nadie', c[8]), comprT = at('comprar', c[8]);
const despT = at('desploman', c[9]), cpdT = at('compradores', c[9]), pagT = at('pagan', c[9]);
const sigT = at('siglos', c[10]), ruinT = at('ruina', c[10]);
const goldT = at('goldgar', c[11]), archT = at('archivos', c[11]), quiT = at('quiebras', c[11]);
const locT = at('locura', c[12]), exaT = at('exageracion', c[12]);
const inA = t => t < c[1], inB = t => t >= c[1] && t < c[5], inC = t => t >= c[5] && t < c[7], inD = t => t >= c[7] && t < c[8];
const inE = t => t >= c[8] && t < c[10], inF = t => t >= c[10] && t < c[12], inG = t => t >= c[12];

// ---------- piezas propias ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function rod(parent, a, b, r, mat) {
  const d = b.clone().sub(a), L = d.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 6), mat);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yv, d.normalize()); parent.add(m); return m;
}
// pétalos blancos con llamas rojas (el tulipán "roto" por el virus, como el Semper Augustus)
const flameTex = cvTex(128, 128, (g, W, H) => {
  g.fillStyle = '#fff6ec'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) {
    const x0 = W * (i + 0.5) / 6; g.fillStyle = i % 2 ? '#d62a3a' : '#e8445a';
    g.beginPath(); g.moveTo(x0 - 7, H);
    for (let y = H; y >= 0; y -= 6) g.lineTo(x0 - 2 - 7 * (y / H) + 5 * Math.sin(y * 0.11 + i * 2), y);
    for (let y = 0; y <= H; y += 6) g.lineTo(x0 + 2 + 7 * (y / H) + 5 * Math.sin(y * 0.11 + i * 2), y);
    g.closePath(); g.fill();
  }
});
const glowTex = cvTex(128, 128, (g, W) => {
  const gr = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
  gr.addColorStop(0, 'rgba(255,244,170,0.95)'); gr.addColorStop(0.35, 'rgba(255,222,90,0.55)'); gr.addColorStop(1, 'rgba(255,222,90,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, W);
});
const glow = s => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false })); m.scale.set(s, s, 1); m.userData.k = s; scene.add(m); return m; };
const STEM = flat(0x4f9a3a), LEAF = flat(0x5aa844);
/** Tulipán: tallo, hojas y copa de seis pétalos (simple = copa de una pieza, para los campos). */
function makeTulip({ color = 0xd63c3c, flame = false, h = 0.5, simple = false } = {}) {
  const g = new THREE.Group();
  const stem = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, h, 6), STEM), 0.007); stem.position.y = h / 2; g.add(stem);
  for (const s of simple ? [1] : [-1, 1]) {
    const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), LEAF), 0.007); lf.scale.set(0.42, 2.4, 0.22); lf.position.set(s * 0.045, 0.12, 0.01); lf.rotation.z = -s * 0.32; g.add(lf);
  }
  const cup = new THREE.Group(); cup.position.y = h; g.add(cup);
  const mat = flame ? flat(0xffffff, { map: flameTex }) : flat(color);
  if (simple) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), mat), 0.008); b.scale.set(1, 1.3, 1); b.position.y = 0.05; cup.add(b); }
  else for (let i = 0; i < 6; i++) {
    const pg = new THREE.Group(); pg.rotation.y = i * PI / 3; cup.add(pg);
    const p = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), mat), 0.008); p.scale.set(0.8, 1.4, 0.42);
    p.position.set(0, 0.075, i % 2 ? 0.026 : 0.036); p.rotation.x = i % 2 ? 0.08 : 0.2; pg.add(p);
  }
  g.userData.cup = cup; return g;
}
const bulbTex = cvTex(128, 128, (g, W, H) => {
  g.fillStyle = '#d9a868'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 10; i++) { g.strokeStyle = i % 2 ? '#a8743c' : '#f2d29a'; g.lineWidth = i % 2 ? 4 : 3; const x = i * W / 10 + 6; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 8, H / 2, x, H); g.stroke(); }
});
/** Bulbo de tulipán (tipo cebolla, con punta, brote y raicitas). Origen en la base. */
function makeBulb(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); g.userData.s0 = s; scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), flat(0xffffff, { map: bulbTex })), 0.012); b.scale.set(1, 0.88, 1); b.position.y = 0.09; g.add(b);
  const tip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 14), flat(0xc0884a)), 0.01); tip.position.y = 0.21; g.add(tip);
  const sp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 8), flat(0x6fbf4a)), 0.006); sp.position.y = 0.3; g.add(sp);
  for (let i = 0; i < 6; i++) { const a = i * PI / 3, r = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.003, 0.07, 4), basic(0xf3e2bd)); r.position.set(0.03 * Math.cos(a), 0.0, 0.03 * Math.sin(a)); r.rotation.set(0.5 * Math.sin(a), 0, -0.5 * Math.cos(a)); g.add(r); }
  return g;
}
/** Molino holandés con aspas que giran. */
const mills = [];
function makeMill(x, z, s = 1, ph = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const tw = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.62, 2.4, 8), flat(0x8a6a4a)), 0.02); tw.position.y = 1.2; g.add(tw);
  const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.72, 0.5, 8), flat(0xb5523a)), 0.02); base.position.y = 0.25; g.add(base);
  const gal = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.05, 8), flat(0x5a3a22)), 0.012); gal.position.y = 0.95; g.add(gal);
  const cap = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.65, 8), flat(0x3f4a5a)), 0.02); cap.position.y = 2.72; g.add(cap);
  picture(g, 0.3, 0.45, 0, 0.26, 0.735, (c2, W, H) => { c2.fillStyle = '#5a3a22'; c2.fillRect(0, 0, W, H); c2.strokeStyle = '#1e1428'; c2.lineWidth = 12; c2.strokeRect(0, 0, W, H); c2.beginPath(); c2.moveTo(W / 2, 0); c2.lineTo(W / 2, H); c2.stroke(); });
  picture(g, 0.2, 0.26, 0, 1.6, 0.5, (c2, W, H) => { c2.fillStyle = '#ffe9a3'; c2.fillRect(0, 0, W, H); c2.strokeStyle = '#1e1428'; c2.lineWidth = 14; c2.strokeRect(0, 0, W, H); c2.beginPath(); c2.moveTo(W / 2, 0); c2.lineTo(W / 2, H); c2.moveTo(0, H / 2); c2.lineTo(W, H / 2); c2.stroke(); });
  const sails = new THREE.Group(); sails.position.set(0, 2.55, 0.6); g.add(sails);
  sails.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), flat(0x3a2a22)), 0.012));
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group(); arm.rotation.z = i * PI / 2; sails.add(arm);
    block(arm, 0x5a3a22, -0.03, 0.03, 0.05, 1.7, -0.02, 0.02, 0.01);
    picture(arm, 0.34, 1.35, 0.2, 1.0, 0.025, (c2, W, H) => {
      c2.fillStyle = '#f3ecd8'; c2.fillRect(0, 0, W, H); c2.strokeStyle = '#7a5233'; c2.lineWidth = 5;
      for (let j = 1; j < 8; j++) { c2.beginPath(); c2.moveTo(0, j * H / 8); c2.lineTo(W, j * H / 8); c2.stroke(); }
      c2.beginPath(); c2.moveTo(W / 2, 0); c2.lineTo(W / 2, H); c2.stroke(); c2.strokeStyle = '#1e1428'; c2.lineWidth = 10; c2.strokeRect(0, 0, W, H);
    });
  }
  mills.push({ sails, ph }); return g;
}
/** Casa de Ámsterdam: fachada angosta de ladrillo con ventanas altas, puerta, frontón escalonado y viga de polea. */
function makeHouse(parent, x, z, w, h, { wall = '#9a4a32', steps = 3, seed = 1, d = 1.0, door = '#2f5a3a', px = 256 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const wc = new THREE.Color(wall).getHex();
  block(g, wc, -w / 2, w / 2, 0, h, 0, -d, 0.02);
  picture(g, w, h, 0, h / 2, 0.012, (c2, W, H) => {
    c2.fillStyle = wall; c2.fillRect(0, 0, W, H);
    c2.strokeStyle = 'rgba(30,20,40,0.13)'; c2.lineWidth = 2;
    for (let y = 8; y < H; y += 14) { c2.beginPath(); c2.moveTo(0, y); c2.lineTo(W, y); c2.stroke(); }
    const floors = Math.max(2, Math.round(h / 0.78)), fh = H / floors, cols = Math.max(1, Math.round(w / 0.5)), cw = W / cols;
    for (let f = 0; f < floors; f++) for (let i = 0; i < cols; i++) {
      const ground = f === floors - 1;
      if (ground && i === Math.floor(cols / 2)) {
        const dw = cw * 0.52, dh = fh * 0.8, dx = i * cw + (cw - dw) / 2, dy = H - dh;
        c2.fillStyle = door; c2.beginPath(); c2.moveTo(dx, H); c2.lineTo(dx, dy + dw / 2); c2.arc(dx + dw / 2, dy + dw / 2, dw / 2, PI, 0); c2.lineTo(dx + dw, H); c2.closePath(); c2.fill();
        c2.strokeStyle = '#1e1428'; c2.lineWidth = 5; c2.stroke();
        c2.fillStyle = '#ffd23a'; c2.beginPath(); c2.arc(dx + dw * 0.76, dy + dh * 0.6, 4, 0, 7); c2.fill();
        continue;
      }
      const ww = cw * 0.5, wh = fh * (ground ? 0.55 : 0.64), wx = i * cw + (cw - ww) / 2, wy = f * fh + fh * 0.17;
      c2.fillStyle = '#f3ecd8'; c2.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
      c2.fillStyle = (i + f + seed) % 4 === 0 ? '#ffe9a3' : '#6f9cc8'; c2.fillRect(wx, wy, ww, wh);
      c2.strokeStyle = '#f3ecd8'; c2.lineWidth = 4; c2.beginPath(); c2.moveTo(wx + ww / 2, wy); c2.lineTo(wx + ww / 2, wy + wh); c2.moveTo(wx, wy + wh * 0.4); c2.lineTo(wx + ww, wy + wh * 0.4); c2.stroke();
      c2.strokeStyle = '#1e1428'; c2.lineWidth = 4; c2.strokeRect(wx - 5, wy - 5, ww + 10, wh + 10);
      if (f >= floors - 2) {
        c2.fillStyle = seed % 2 ? '#3f7f4f' : '#b5403a'; const sw = ww * 0.3;
        c2.fillRect(wx - 5 - sw, wy - 5, sw, wh + 10); c2.fillRect(wx + ww + 5, wy - 5, sw, wh + 10);
        c2.strokeRect(wx - 5 - sw, wy - 5, sw, wh + 10); c2.strokeRect(wx + ww + 5, wy - 5, sw, wh + 10);
      }
    }
    c2.fillStyle = '#f3ecd8'; c2.fillRect(0, 0, W, 10); c2.strokeStyle = '#1e1428'; c2.lineWidth = 8; c2.strokeRect(0, 0, W, H);
  }, px);
  const sh = Math.min(0.28, w * 0.2);
  for (let i = 0; i < steps; i++) {
    const sw = w * (1 - (i + 1) / (steps + 1.4));
    block(g, wc, -sw / 2, sw / 2, h + i * sh, h + (i + 1) * sh, 0, -0.16, 0.016);
    block(g, 0xf3ecd8, -sw / 2 - 0.025, sw / 2 + 0.025, h + (i + 1) * sh, h + (i + 1) * sh + sh * 0.16, 0.02, -0.18, 0.008);
  }
  const rh = steps * sh, shape = new THREE.Shape([V2(-w / 2 + 0.03, -rh / 3), V2(w / 2 - 0.03, -rh / 3), V2(0, rh * 2 / 3)]);
  const rg = new THREE.ExtrudeGeometry(shape, { depth: d - 0.2, bevelEnabled: false }); rg.translate(0, 0, -(d - 0.2) / 2);
  const roof = outlined(new THREE.Mesh(rg, flat(0x4a3f48)), 0.02); roof.position.set(0, h + rh / 3, -0.18 - (d - 0.2) / 2); g.add(roof);
  if (steps >= 2) picture(g, Math.min(0.24, w * 0.22), sh * 0.8, 0, h + sh * 0.55, 0.012, (c2, W, H) => { c2.fillStyle = '#f3ecd8'; c2.fillRect(0, 0, W, H); c2.fillStyle = '#6f9cc8'; c2.fillRect(W * 0.18, H * 0.15, W * 0.64, H * 0.7); c2.strokeStyle = '#1e1428'; c2.lineWidth = 8; c2.strokeRect(0, 0, W, H); });
  block(g, 0x3a2a22, -0.025, 0.025, h + rh - sh * 0.55, h + rh - sh * 0.35, 0.0, 0.2, 0.008);
  return g;
}
const waterMaps = [];
function waterTex(rx, ry) {
  const t = cvTex(256, 256, (g, W) => {
    g.fillStyle = '#3f86b8'; g.fillRect(0, 0, W, W); g.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const x = (i * 97) % W, y = (i * 53) % W; g.strokeStyle = i % 3 ? '#5aa0d0' : '#cfeaff'; g.lineWidth = i % 3 ? 7 : 4; for (const dx of [-W, 0, W]) { g.beginPath(); g.moveTo(x + dx - 18, y); g.lineTo(x + dx + 18, y); g.stroke(); } }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); waterMaps.push(t); return t;
}
/** Cartel partido en dos mitades (para romper el contrato). */
function halfSigns(text, w, h) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const g = cv.getContext('2d');
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#f6ecd0'; g.fillRect(12, 12, cv.width - 24, cv.height - 24);
  g.font = `800 ${cv.height * 0.36}px Montserrat`; g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cv.width / 2, cv.height * 0.4);
  g.fillStyle = '#9a8f80'; for (let i = 0; i < 3; i++) g.fillRect(50, cv.height * (0.62 + i * 0.1), cv.width - 100, 6);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return [0, 1].map(s => {
    const geo = new THREE.PlaneGeometry(w / 2, h), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.5 + s * 0.5);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); m.visible = false; scene.add(m); return m;
  });
}
const paperSign = (w = 0.3, h = 0.22) => {
  const m = picture(scene, w, h, 0, 0, 0, (g, W, H) => {
    g.fillStyle = '#f6ecd0'; g.fillRect(0, 0, W, H); g.fillStyle = '#9a8f80'; for (let i = 0; i < 4; i++) g.fillRect(W * 0.12, H * (0.25 + i * 0.16), W * (i === 3 ? 0.4 : 0.76), 5);
    g.fillStyle = '#c8302a'; g.beginPath(); g.arc(W * 0.78, H * 0.78, 10, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(0, 0, W, H);
  }, 128);
  m.material.side = THREE.DoubleSide; m.visible = false; return m;
};

// =====================================================================================
// CANAL (x = 0): muelle de adoquines, canal, casas de frontón escalonado, molinos, la balanza
// =====================================================================================
surface(scene, tex.cobble({ base: '#d8cfb6', line: '#a89c80' }, 12, 3), 30, 6, CX, 0.002, 1.4, true);
surface(scene, tex.cobble({ base: '#d8cfb6', line: '#a89c80' }, 12, 4), 30, 8, CX, 0.002, 8.4, true);   // piso extra para el plano general del arranque
block(scene, 0x9a8f80, CX - 15, CX + 15, -0.35, 0.03, -1.6, -1.78, 0.016);
surface(scene, waterTex(14, 2), 30, 3.6, CX, -0.16, -3.4, true);
block(scene, 0x9a8f80, CX - 15, CX + 15, -0.35, 0.03, -5.2, -5.36, 0.016);
surface(scene, tex.cobble({ base: '#d8cfb6', line: '#a89c80' }, 12, 1), 30, 1.0, CX, 0.002, -5.8, true);
{
  let x0 = -10.5, i = 0;
  while (x0 < 10.5) {
    const w = 1.0 + ((i * 37) % 7) / 10, h = 2.5 + ((i * 53) % 12) / 10, steps = 2 + (i * 5) % 3;
    makeHouse(scene, x0 + w / 2, -6.3, w, h, { wall: ['#9a4a32', '#b5643f', '#7a3f35', '#c9b08a', '#5f6a7a', '#a8573a', '#8a5a44', '#d8c8a8'][i % 8], steps, seed: i, door: i % 2 ? '#2f5a3a' : '#3a3f6a' });
    x0 += w + 0.02; i++;
  }
}
// la casa que se vende (sobre el canal, de este lado)
const SOLD = CX + 4.3;
makeHouse(scene, SOLD, -0.5, 1.5, 3.1, { wall: '#8a3f30', steps: 3, seed: 3, d: 1.0, door: '#2f5a3a', px: 384 });
block(scene, 0x9a8f80, SOLD - 0.35, SOLD + 0.35, 0, 0.08, -0.5, -0.25, 0.01);
for (const [x, s] of [[CX - 3.6, 1.5], [CX + 6.2, 1.3], [CX - 9.5, 1.4], [CX + 1.5, 1.2]]) makeMill(x, -10 - s, s, x);
hills(scene, CX, -16, [[-9, 7, 0x8fcf6a], [0, 9, 0x7bb574], [10, 7, 0x8fcf6a]]);
k.cloud(-3.5, 6.8, -18, 1.4); k.cloud(2.8, 8.2, -18, 1.1); k.cloud(-0.4, 9.7, -18, 0.9); k.cloud(6.5, 7.2, -18, 1.2); k.cloud(-7, 8.6, -18, 1);
k.birds([[CX, 4.6, 0], [CX, 5.3, 6], [CX + 3, 4.2, 10]], -7);
// barcaza con cajones de tulipanes
const barge = new THREE.Group(); scene.add(barge);
block(barge, 0x7a4b2a, -1.0, 1.0, -0.2, 0.12, -0.38, 0.38, 0.018); block(barge, 0xc9a35a, -0.9, 0.9, 0.08, 0.14, -0.33, 0.33, 0.01);
block(barge, 0xd9c7a3, -0.85, -0.25, 0.14, 0.55, -0.25, 0.25, 0.016); block(barge, 0x8a3a2a, -0.9, -0.2, 0.55, 0.62, -0.3, 0.3, 0.014);
for (const [x, col] of [[0.05, 0xd63c3c], [0.4, 0xffd23a], [0.72, 0xf47ab0]]) { block(barge, 0x9a6638, x - 0.15, x + 0.15, 0.14, 0.34, -0.18, 0.18, 0.012); for (const dx of [-0.08, 0, 0.08]) { const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), flat(col)), 0.008); f.position.set(x + dx, 0.38, 0.05); barge.add(f); } }
// balanza del gancho: una flor = una casa
const GOLD = flat(0xd9a441);
const bal = new THREE.Group(); bal.position.set(CX, 0, 0.45); scene.add(bal);
block(bal, 0x7a4b2a, -0.3, 0.3, 0, 0.12, -0.25, 0.25, 0.016);
{ const post = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.63, 12), GOLD), 0.012); post.position.y = 0.935; bal.add(post);
  const fin = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), GOLD), 0.012); fin.position.y = 1.86; bal.add(fin); }
const beam = new THREE.Group(); beam.position.y = 1.75; bal.add(beam);
beam.add(outlined(new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.05, 0.06), GOLD), 0.012));
const pans = [-1, 1].map(() => {
  const p = new THREE.Group(); bal.add(p);
  p.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.05, 22), GOLD), 0.012));
  for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3 + PI / 2; rod(p, V(0, 1.2, 0), V(0.28 * Math.cos(a), 0.02, 0.28 * Math.sin(a)), 0.007, INK); }
  return p;
});
{ const mh = makeHouse(pans[0], 0, 0.12, 0.3, 0.3, { wall: '#8a3f30', steps: 3, seed: 3, d: 0.24 }); mh.position.y = 0.025; mh.scale.setScalar(1.5); }
const panPot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.12, 14), flat(0xc0603a)), 0.01); panPot.position.y = 0.085; pans[1].add(panPot);
const panTulip = makeTulip({ flame: true, h: 0.3 }); panTulip.position.y = 0.14; panTulip.userData.s0 = 1.6; pans[1].add(panTulip);
const panGlow = glow(0.55);

// =====================================================================================
// CAMPO (x = 40): pasto, hileras de tulipanes, franjas de colores, molinos, el cantero cortado
// =====================================================================================
surface(scene, tex.grass({}, 12, 8), 40, 26, FX, 0.002, -5, true);
const ROWC = [0xd63c3c, 0xffd23a, 0xf47ab0, 0xffffff, 0x9a5ad0, 0xff8a2a];
const fieldTulips = [];
ROWC.forEach((col, r) => {
  const z = -1.45 - r * 0.52; block(scene, 0x7a4b2a, FX - 5.3, FX + 5.3, 0, 0.06, z + 0.17, z - 0.17, 0.008);
  for (let x = -5.0; x <= 5.0; x += 0.34) {
    const tl = makeTulip({ color: col, simple: true, h: 0.36 + 0.06 * Math.sin(x * 7 + r) }); tl.position.set(FX + x + 0.05 * Math.sin(r * 3 + x), 0.06, z + 0.04 * Math.cos(x * 5)); scene.add(tl);
    fieldTulips.push({ g: tl, x, r });
  }
});
const strips = [];
for (let i = 0; i < 9; i++) {
  const col = ['#e23b48', '#ffd23a', '#f47ab0', '#ffffff', '#a463d8', '#ff8a2a'][i % 6];
  const t = cvTex(256, 64, (g, W, H) => { g.fillStyle = '#4f8f3a'; g.fillRect(0, 0, W, H); for (let j = 0; j < 90; j++) { const x = (j * 37) % W, y = 8 + (j * 23) % (H - 16); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 1);
  strips.push(surface(scene, t, 40, 1.15, FX, 0.004, -5.0 - i * 1.3, true));
}
makeMill(FX + 3.6, -6.6, 1.1, 1); makeMill(FX - 4.6, -11.5, 1.3, 2); makeMill(FX + 8.5, -14, 1.4, 3);
makeHouse(scene, FX - 6.4, -5.6, 1.4, 1.6, { wall: '#b5643f', steps: 3, seed: 2 });
hills(scene, FX, -22, [[-9, 8, 0x8fcf6a], [1, 10, 0x7bb574], [11, 7, 0x8fcf6a]]);
for (const [x, z, h] of [[-3.2, -4.75, 2.3], [5.8, -4.8, 2.6], [-7.4, -4.7, 2.2]]) k.tree(FX + x, z, { h, leaf: 0x5fae4d });
k.cloud(FX - 2.6, 6.4, -14, 1.2); k.cloud(FX + 2.8, 7.6, -14, 1.0); k.cloud(FX + 0.2, 9, -14, 0.8); k.cloud(FX - 6, 7.8, -14, 1.1);
k.birds([[FX, 5.2, 2], [FX, 6, 8]], -9);
// mesita con el tulipán estrella
block(scene, 0x8a5a33, FX - 0.02, FX + 0.42, 0.55, 0.6, -0.42, 0.02, 0.014);
for (const [dx, dz] of [[0.03, -0.37], [0.37, -0.37], [0.03, -0.03], [0.37, -0.03]]) block(scene, 0x6b4426, FX + dx - 0.02, FX + dx + 0.02, 0, 0.55, dz - 0.02, dz + 0.02, 0.008);
{ const pot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.16, 16), flat(0xc0603a)), 0.012); pot.position.set(FX + 0.2, 0.68, -0.2); scene.add(pot);
  const rim = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 16), flat(0xd8784a)), 0.01); rim.position.set(FX + 0.2, 0.76, -0.2); scene.add(rim); }
const hero = makeTulip({ flame: true, h: 0.5 }); hero.position.set(FX + 0.2, 0.76, -0.2); hero.userData.s0 = 1.4; scene.add(hero);
const heroGlow = glow(0.9);
// el virus (simpático) que raya los pétalos
const virus = new THREE.Group(); scene.add(virus);
{ const body = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14), flat(0x8fd04a)), 0.012); virus.add(body);
  const spikes = new THREE.Group(); virus.add(spikes); virus.userData.spikes = spikes;
  for (let i = 0; i < 10; i++) { const a = i * 2.4, b = Math.acos(1 - 2 * (i + 0.5) / 10), dir = V(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a));
    const kn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), flat(0xd6f07a)), 0.006); kn.position.copy(dir).multiplyScalar(0.125); spikes.add(kn);
    rod(spikes, dir.clone().multiplyScalar(0.08), dir.clone().multiplyScalar(0.115), 0.008, INK); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.024, 14), basic(0xffffff)); e.position.set(s * 0.03, 0.015, 0.084); virus.add(e); const pu = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), INK); pu.position.set(s * 0.03 + 0.003, 0.012, 0.087); virus.add(pu); }
  const sm = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 12, PI), INK); sm.rotation.z = PI; sm.position.set(0, -0.022, 0.083); virus.add(sm); }
// cajón de bulbos que trae el comerciante otomano
const crate = new THREE.Group(); scene.add(crate);
block(crate, 0x9a6638, -0.2, 0.2, 0, 0.22, -0.14, 0.14, 0.014); block(crate, 0x7a4b2a, -0.21, 0.21, 0.08, 0.12, 0.14, 0.15, 0.006);
for (const [dx, dz] of [[-0.1, -0.05], [0.0, 0.05], [0.1, -0.04], [-0.04, 0.06]]) { const b = makeBulb(0.55); scene.remove(b); b.position.set(dx, 0.16, dz); crate.add(b); }
// tulipanes lisos que le salen al jardinero
const plain = [makeTulip({ color: 0xd63c3c, h: 0.32 }), makeTulip({ color: 0xffd23a, h: 0.28 })];
plain.forEach((p, i) => { p.position.set(FX - 0.52 + i * 0.22, 0, 1.0 - i * 0.12); p.userData.s0 = 1.2; scene.add(p); });
// cantero cortado: los bulbos todavía bajo tierra
const BED = FX + 2.65;
block(scene, 0x6b4426, BED - 0.5, BED + 0.5, 0, 0.5, 0.55, -0.05, 0.016);
picture(scene, 1.0, 0.5, BED, 0.25, 0.556, (g, W, H) => {
  g.fillStyle = '#7a4b2a'; g.fillRect(0, 0, W, H); g.fillStyle = '#5f3a1f'; for (let i = 0; i < 60; i++) g.fillRect((i * 53) % W, 30 + (i * 31) % (H - 30), 8, 5);
  g.fillStyle = '#4f8f3a'; g.fillRect(0, 0, W, H * 0.12); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, H * 0.12); g.lineTo(W, H * 0.12); g.stroke(); g.lineWidth = 10; g.strokeRect(0, 0, W, H);
}, 256);
const bedBulbs = [-0.3, 0, 0.3].map(dx => { const b = makeBulb(0.85); b.position.set(BED + dx, 0.1, 0.5); return b; });
for (const dx of [-0.3, 0, 0.3]) { const sp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 8), flat(0x6fbf4a)), 0.008); sp.position.set(BED + dx, 0.56, 0.25); scene.add(sp); }

// =====================================================================================
// TABERNA (x = 80): ladrillo, vigas, barriles, estantes, el cuadro del Semper Augustus, la mesa larga
// =====================================================================================
surface(scene, tex.planks({ base: '#9a6a3f', line: '#6b4424' }, 10, 6), 16, 10, TX, 0.002, 1.5, true);
surface(scene, tex.bricks({ base: '#b5704f', mortar: '#8a5038', rows: 10, cols: 5 }, 8, 2.5), 16, 5, TX, 2.5, -2.4);
surface(scene, tex.planks({ base: '#6b3f22', line: '#4a2814' }, 12, 1), 16, 1.1, TX, 0.55, -2.39); k.plane(scene, INK, 16, 0.06, TX, 1.1, -2.38);
for (const x of [-3.2, -1.1, 1.1, 3.2]) block(scene, 0x5a3a22, TX + x - 0.12, TX + x + 0.12, 3.3, 3.55, -2.4, 1.5, 0.016);
windowPic(scene, 0.9, 1.2, TX - 2.0, 2.2, -2.37, { curtain: '#8a2f3e', sky: '#f3c98a' });
windowPic(scene, 0.9, 1.2, TX + 3.2, 2.2, -2.37, { curtain: '#8a2f3e', sky: '#f3c98a' });
picture(scene, 0.7, 0.92, TX + 0.4, 2.4, -2.37, (g, W, H) => {        // retrato del Semper Augustus
  g.fillStyle = '#2b2a3a'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#4f9a3a'; g.lineWidth = 9; g.beginPath(); g.moveTo(W / 2, H * 0.92); g.lineTo(W / 2, H * 0.42); g.stroke();
  g.fillStyle = '#5aa844'; g.beginPath(); g.ellipse(W * 0.38, H * 0.75, 14, 50, -0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(W * 0.62, H * 0.78, 14, 46, 0.4, 0, 7); g.fill();
  for (const [dx, rot] of [[-30, -0.25], [30, 0.25], [0, 0]]) { g.save(); g.translate(W / 2 + dx, H * 0.3); g.rotate(rot); g.fillStyle = '#fff6ec'; g.beginPath(); g.ellipse(0, 0, 30, 62, 0, 0, 7); g.fill();
    g.fillStyle = '#d62a3a'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 11 - 4, 55); g.quadraticCurveTo(i * 11 + 8, 0, i * 11, -52); g.quadraticCurveTo(i * 11 + 2, 0, i * 11 + 5, 55); g.fill(); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 30, 62, 0, 0, 7); g.stroke(); g.restore(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 26; g.strokeRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 16; g.strokeRect(4, 4, W - 8, H - 8);
}, 256);
painting(scene, 0.6, 0.45, TX - 0.85, 2.55, -2.37, 3);
block(scene, 0x6b3f22, TX + 1.45, TX + 2.65, 1.55, 1.61, -2.38, -2.1, 0.012); block(scene, 0x6b3f22, TX + 1.45, TX + 2.65, 2.15, 2.21, -2.38, -2.1, 0.012);
for (let i = 0; i < 5; i++) {
  const mg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.16, 12), flat([0xc9c3b4, 0x8a6a4a, 0xd9a441][i % 3])), 0.01); mg.position.set(TX + 1.6 + i * 0.24, 1.69, -2.24); scene.add(mg);
  const bt = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.26, 10), flat([0x3f7f4f, 0x7a2f3e, 0x3f5a8a][i % 3])), 0.01); bt.position.set(TX + 1.6 + i * 0.24, 2.34, -2.24); scene.add(bt);
}
for (const [x, z] of [[TX - 2.75, -1.75], [TX - 2.25, -2.0], [TX + 2.95, -1.7]]) {
  const br = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 18), flat(0x9a6638)), 0.016); br.position.set(x, 0.4, z); scene.add(br);
  for (const y of [0.12, 0.68]) { const hp = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.018, 6, 22), INK); hp.rotation.x = PI / 2; hp.position.set(x, y, z); scene.add(hp); }
}
const chandT = new THREE.Group(); chandT.position.set(TX, 3.3, -0.5); scene.add(chandT);
{ const rd = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), INK); rd.position.y = -0.25; chandT.add(rd);
  const rg = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 8, 24), flat(0x5a3a22)), 0.012); rg.rotation.x = PI / 2; rg.position.y = -0.52; chandT.add(rg);
  for (let i = 0; i < 6; i++) { const a = i * PI / 3, cdl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), basic(0xffe9a3)); cdl.position.set(0.34 * Math.cos(a), -0.44, 0.34 * Math.sin(a)); chandT.add(cdl); } }
// mesa larga con jarras, vela y papeles
block(scene, 0x7a4b2a, TX - 1.15, TX + 1.15, 0.72, 0.8, -0.55, 0.05, 0.016);
for (const [dx, dz] of [[-1.05, -0.48], [1.05, -0.48], [-1.05, -0.02], [1.05, -0.02]]) block(scene, 0x5a3a22, TX + dx - 0.04, TX + dx + 0.04, 0, 0.72, dz - 0.04, dz + 0.04, 0.01);
for (const [dx, dz] of [[-0.95, -0.1], [-0.4, -0.25], [0.45, -0.12], [0.95, -0.28]]) {
  const mg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.13, 12), flat(0xc9c3b4)), 0.01); mg.position.set(TX + dx, 0.865, dz); scene.add(mg);
  const fo = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 6), flat(0xfff8e8)); fo.scale.y = 0.4; fo.position.set(TX + dx, 0.93, dz); scene.add(fo);
}
const flameT = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.07, 8), basic(0xffc23a)); flameT.position.set(TX + 0.05, 1.0, -0.15); scene.add(flameT);
{ const cd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 10), flat(0xf6f0e0)), 0.008); cd.position.set(TX + 0.05, 0.87, -0.15); scene.add(cd); }
for (const [dx, dz, r] of [[-0.65, -0.05, 0.3], [0.2, -0.38, -0.2], [0.7, 0.0, 0.5]]) { const pp = paperSign(0.26, 0.19); pp.visible = true; pp.position.set(TX + dx, 0.805, dz); pp.rotation.set(-PI / 2, 0, r); }

// =====================================================================================
// SUBASTA (x = 120): Haarlem. Sillas vacías, el estrado, el tulipán en venta y la gráfica de precios
// =====================================================================================
surface(scene, tex.tiles({ base: '#efe7d6', line: '#b9ab8f', n: 4 }, 12, 8), 16, 10, SX, 0.002, 1.5, true);
surface(scene, tex.stripes({ a: '#c9d3dc', b: '#b8c4cf', dot: '#9aa8b8' }, 12, 4), 16, 5, SX, 2.5, -3.0);
surface(scene, tex.planks({ base: '#6b3f22', line: '#4a2814' }, 12, 1), 16, 1.0, SX, 0.5, -2.99); k.plane(scene, INK, 16, 0.06, SX, 1.0, -2.98);
windowPic(scene, 0.9, 1.5, SX - 1.3, 2.4, -2.97, { curtain: '#2f4a8a' }); windowPic(scene, 0.9, 1.5, SX + 0.6, 2.4, -2.97, { curtain: '#2f4a8a' });
picture(scene, 0.9, 1.8, SX - 2.65, 0.9, -2.97, (g, W, H) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3a2412'; g.lineWidth = 6; g.strokeRect(W * 0.12, H * 0.08, W * 0.76, H * 0.38); g.strokeRect(W * 0.12, H * 0.54, W * 0.76, H * 0.38); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(W * 0.8, H * 0.52, 7, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); });
k.plane(scene, 0x8a2f3e, 0.9, 0.3, SX - 2.65, 1.95, -2.96);
// estrado del martillero
block(scene, 0x6b3a22, SX - 0.45, SX + 0.45, 0, 1.0, -1.25, -1.65, 0.018); block(scene, 0x8a4f2e, SX - 0.5, SX + 0.5, 1.0, 1.06, -1.2, -1.7, 0.014);
{ const sg = k.sign('SUBASTA', 0.7, 0.24, { bg: '#d9a441', fg: '#1e1428' }); sg.position.set(SX, 0.86, -1.245); scene.add(sg); }
block(scene, 0x6b3a22, SX + 0.8, SX + 1.2, 0, 0.85, -1.3, -1.7, 0.016);
{ const pot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 14), flat(0xc0603a)), 0.01); pot.position.set(SX + 1.0, 0.92, -1.5); scene.add(pot); }
const auTulip = makeTulip({ flame: true, h: 0.4 }); auTulip.position.set(SX + 1.0, 0.99, -1.5); auTulip.userData.s0 = 1.2; auTulip.scale.setScalar(1.2); scene.add(auTulip);
const chairs = [];
for (const z of [-0.4, 0.3, 1.0]) for (let i = 0; i < 5; i++) {
  const x = SX - 1.4 + i * 0.7, g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  block(g, 0x8a4f2e, -0.2, 0.2, 0.42, 0.47, -0.2, 0.2, 0.012);
  for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) block(g, 0x5a3a22, dx - 0.02, dx + 0.02, 0, 0.42, dz - 0.02, dz + 0.02, 0.008);
  block(g, 0x8a4f2e, -0.2, 0.2, 0.47, 0.95, 0.16, 0.2, 0.012); block(g, 0x9a2f3f, -0.17, 0.17, 0.6, 0.85, 0.2, 0.21, 0.006);
  chairs.push(g);
}
const chandS = new THREE.Group(); chandS.position.set(SX, 3.9, -0.8); scene.add(chandS);
{ const rd = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.6, 6), INK); rd.position.y = -0.3; chandS.add(rd);
  const rg = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 8, 24), GOLD), 0.012); rg.rotation.x = PI / 2; rg.position.y = -0.62; chandS.add(rg);
  for (let i = 0; i < 6; i++) { const a = i * PI / 3, cdl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), basic(0xffe9a3)); cdl.position.set(0.32 * Math.cos(a), -0.53, 0.32 * Math.sin(a)); chandS.add(cdl); } }
// gráfica de precios en la pared
const CHX = SX + 2.45, CHY = 2.0, CHW = 1.4, CHH = 1.6;
block(scene, 0x5a3a22, CHX - CHW / 2 - 0.06, CHX + CHW / 2 + 0.06, CHY - CHH / 2 - 0.06, CHY + CHH / 2 + 0.06, -2.99, -2.94, 0.014);
picture(scene, CHW, CHH, CHX, CHY, -2.935, (g, W, H) => {
  g.fillStyle = '#f6f0e0'; g.fillRect(0, 0, W, H);
  g.font = '800 34px Montserrat'; g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.fillText('PRECIO DEL BULBO', W / 2, 52);
  g.strokeStyle = '#d8cfb6'; g.lineWidth = 3; for (let i = 1; i < 6; i++) { const y = H * (0.15 + i * 0.12); g.beginPath(); g.moveTo(W * 0.1, y); g.lineTo(W * 0.95, y); g.stroke(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.beginPath(); g.moveTo(W * 0.1, H * 0.16); g.lineTo(W * 0.1, H * 0.86); g.lineTo(W * 0.95, H * 0.86); g.stroke();
  g.font = '600 26px Montserrat'; g.fillText('nov 1636', W * 0.22, H * 0.92); g.fillText('feb 1637', W * 0.66, H * 0.92); g.fillText('may', W * 0.9, H * 0.92);
}, 512);
const CPTS = [[0.12, 0.12], [0.24, 0.15], [0.36, 0.21], [0.46, 0.3], [0.55, 0.45], [0.61, 0.62], [0.66, 0.8], [0.7, 0.38], [0.76, 0.12], [0.92, 0.07]].map(([u, v]) => V(CHX - CHW / 2 + u * CHW, CHY - CHH / 2 + (0.14 + v * 0.7) * CHH, -2.92));
const RISE = 6;
const chartSegs = [];
for (let i = 0; i < CPTS.length - 1; i++) {
  const a = CPTS[i], b = CPTS[i + 1], L = a.distanceTo(b), ang = Math.atan2(b.y - a.y, b.x - a.x);
  const mk = (w, col, dz) => { const geo = new THREE.PlaneGeometry(1, w); geo.translate(0.5, 0, 0); const m = new THREE.Mesh(geo, basic(col)); m.position.set(a.x, a.y, a.z + dz); m.rotation.z = ang; scene.add(m); return m; };
  chartSegs.push({ L, ink: mk(0.075, 0x1e1428, 0), red: mk(0.045, i < RISE ? 0x3f9a4a : 0xd63c3c, 0.004), a, b });
}
const chartTip = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), flat(0xffd23a)), 0.01); scene.add(chartTip);
// bollo de papel que rueda por la sala vacía y ondas del eco
const ball = outlined(new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshToonMaterial({ color: 0xf6ecd0, flatShading: true })), 0.012); scene.add(ball);
const rings = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, 6, 36), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const gavel = new THREE.Group(); scene.add(gavel);
block(gavel, 0x7a4b2a, -0.015, 0.015, -0.2, 0.02, -0.015, 0.015, 0.008);
{ const hd0 = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 12), flat(0x5a3a22)), 0.01); hd0.rotation.z = PI / 2; hd0.position.y = -0.2; gavel.add(hd0); }

// =====================================================================================
// ARCHIVO (x = 160): biblioteca, el libro del mito con nube de lluvia, el escritorio de la historiadora
// =====================================================================================
surface(scene, tex.planks({ base: '#8a5a33', line: '#5f3a1f' }, 10, 6), 16, 10, AX, 0.002, 1.5, true);
surface(scene, tex.stripes({ a: '#d9e2c8', b: '#cbd6b6', dot: '#aebf94' }, 12, 4), 16, 5, AX, 2.5, -2.4);
picture(scene, 5.2, 3.0, AX - 0.2, 1.6, -2.3, (g, W, H) => {
  g.fillStyle = '#6b3f22'; g.fillRect(0, 0, W, H); const rows = 5, rh = H / rows; let s = 7;
  for (let r = 0; r < rows; r++) { let x = 16; while (x < W - 16) { s = (s * 9301 + 49297) % 233280; const bw = 14 + (s % 22), bh = rh * (0.6 + (s % 30) / 100); g.fillStyle = ['#8a2f3e', '#2f4a8a', '#3f7f4f', '#d9a441', '#6a3f8a', '#b5643f', '#1e3a5a'][s % 7]; g.fillRect(x, r * rh + rh - 10 - bh, bw, bh); g.strokeStyle = '#1e1428'; g.lineWidth = 3; g.strokeRect(x, r * rh + rh - 10 - bh, bw, bh); x += bw + 2; }
    g.fillStyle = '#4a2814'; g.fillRect(0, r * rh + rh - 12, W, 12); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H);
}, 1024);
block(scene, 0x5a3a22, AX - 2.86, AX - 2.74, 0, 3.15, -2.0, -2.32, 0.014); block(scene, 0x5a3a22, AX + 2.34, AX + 2.46, 0, 3.15, -2.0, -2.32, 0.014); block(scene, 0x5a3a22, AX - 2.86, AX + 2.46, 3.1, 3.2, -2.0, -2.32, 0.014);
// atril con el libro
block(scene, 0x6b3a22, AX - 1.16, AX - 1.04, 0, 0.95, -0.06, 0.06, 0.012); block(scene, 0x5a3a22, AX - 1.35, AX - 0.85, 0, 0.06, -0.2, 0.2, 0.012);
const book = new THREE.Group(); book.position.set(AX - 1.1, 1.02, 0.02); book.rotation.x = 0.85; scene.add(book);
block(book, 0x7a2f3e, -0.4, 0.4, -0.03, 0.0, -0.28, 0.28, 0.012);
const pageL = picture(book, 0.37, 0.5, -0.195, 0.004, 0, (g, W, H) => {
  g.fillStyle = '#f6ecd0'; g.fillRect(0, 0, W, H); g.font = '800 34px Montserrat'; g.fillStyle = '#7a2f3e'; g.textAlign = 'center'; g.fillText('1841', W / 2, 46);
  for (const [cx, cy] of [[W * 0.3, H * 0.5], [W * 0.7, H * 0.55]]) { g.fillStyle = '#f6d2ae'; g.beginPath(); g.arc(cx, cy, 26, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.arc(cx, cy + 16, 9, PI * 1.15, PI * 1.85); g.stroke(); g.fillStyle = '#6fb9ee'; g.beginPath(); g.arc(cx - 10, cy + 6, 4, 0, 7); g.fill(); g.beginPath(); g.arc(cx + 10, cy + 8, 4, 0, 7); g.fill();
    g.fillStyle = '#2b2a33'; g.fillRect(cx - 22, cy + 28, 44, 60); g.fillStyle = '#ffffff'; g.fillRect(cx - 30, cy + 70, 12, 14); g.fillRect(cx + 18, cy + 70, 12, 14); }
  g.strokeStyle = '#c9b88f'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(20, H * 0.82 + i * 12); g.lineTo(W - 20, H * 0.82 + i * 12); g.stroke(); }
}, 256);
pageL.rotation.x = -PI / 2;
const pageR = picture(book, 0.37, 0.5, 0.195, 0.004, 0, (g, W, H) => {
  g.fillStyle = '#f6ecd0'; g.fillRect(0, 0, W, H); g.font = '800 40px Montserrat'; g.fillStyle = '#c8302a'; g.textAlign = 'center'; g.fillText('¡RUINA!', W / 2, 60);
  g.strokeStyle = '#9a8f80'; g.lineWidth = 4; for (let i = 0; i < 11; i++) { g.beginPath(); g.moveTo(22, 100 + i * 26); g.lineTo(W - (i % 3 === 2 ? 70 : 22), 100 + i * 26); g.stroke(); }
}, 256);
pageR.rotation.x = -PI / 2;
const flipper = new THREE.Group(); book.add(flipper);
{ const pf = picture(flipper, 0.37, 0.5, 0.195, 0.008, 0, (g, W, H) => { g.fillStyle = '#efe3c4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#9a8f80'; g.lineWidth = 4; for (let i = 0; i < 13; i++) { g.beginPath(); g.moveTo(22, 40 + i * 26); g.lineTo(W - 22, 40 + i * 26); g.stroke(); } }, 256);
  pf.rotation.x = -PI / 2; pf.material.side = THREE.DoubleSide; }
// nube de lluvia sobre el libro
const rain = new THREE.Group(); rain.position.set(AX - 1.1, 2.2, 0.15); scene.add(rain);
for (const [dx, dy, r] of [[-0.3, 0, 0.2], [-0.05, 0.1, 0.26], [0.22, 0.03, 0.22], [0.42, -0.04, 0.15], [0.05, -0.08, 0.2]]) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(0x8a8f9a)), 0.014); m.position.set(dx, dy, 0); rain.add(m); }
const drops = Array.from({ length: 8 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), flat(0x6fb9ee)), 0.006); m.scale.y = 1.8; scene.add(m); return m; });
// escritorio de la historiadora
block(scene, 0x7a4b2a, AX + 0.2, AX + 1.4, 0.72, 0.78, -0.15, 0.45, 0.016); block(scene, 0x6b3a22, AX + 0.22, AX + 1.38, 0.1, 0.72, 0.4, 0.44, 0.012);
for (const [x0, x1, h] of [[AX + 0.27, AX + 0.53, 0.2], [AX + 1.1, AX + 1.35, 0.3]]) { block(scene, 0xf3ecd8, x0, x1, 0.78, 0.78 + h, 0.0, 0.3, 0.012); for (let y = 0.82; y < 0.78 + h; y += 0.04) k.plane(scene, 0xc9b88f, x1 - x0, 0.008, (x0 + x1) / 2, y, 0.305); }
{ const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.04, 12), GOLD), 0.01); base.position.set(AX + 0.9, 0.8, -0.05); scene.add(base);
  rod(scene, V(AX + 0.9, 0.8, -0.05), V(AX + 0.9, 1.12, -0.05), 0.012, INK);
  const shade = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.13, 0.12, 16, 1, true), flat(0x3f7f4f, { side: THREE.DoubleSide })), 0.01); shade.position.set(AX + 0.9, 1.16, -0.05); scene.add(shade); }
const lampGlow = glow(0.5); lampGlow.position.set(AX + 0.9, 1.08, -0.02);
const magn = new THREE.Group(); scene.add(magn);
{ const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 24), flat(0x2b2f3a)), 0.008); r.position.y = 0.11; magn.add(r);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.072, 20), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.45 })); gl.position.y = 0.11; magn.add(gl);
  block(magn, 0x7a4b2a, -0.012, 0.012, -0.05, 0.035, -0.012, 0.012, 0.006); }

// ---------- personajes ----------
const DUTCH = (shirt, hat, extra = {}) => ({ shirt, hair: 0x6b4a2a, hat, detail: ['collar', 'buttons'], trim: 0xffffff, ...extra });
const M = makeToon(DUTCH(0x2b2a33, { type: 'top', color: 0x1e1428, band: 0xd9a441 }, { mustache: true, hair: 0x8a5a2a }));
const H = makeToon(DUTCH(0x7a3f8a, { type: 'fedora', color: 0x4a3222, band: 0x15171c }, { hair: 0xc98a3a }));
const GD = makeToon({ shirt: 0x4f8f4a, hair: 0x8a5a2a, hat: { type: 'boater', color: 0xe8c56a, band: 0x7a4b2a }, detail: ['apron', 'buttons'], trim: 0xe8dcc0 });
const TR = makeToon({ shirt: 0x2f8a8a, skin: 0xe0b58a, hair: null, mustache: true, detail: ['belt', 'buttons'], trim: 0xd9a441 });
const m1 = makeToon(DUTCH(0x3f5a8a, { type: 'fedora', color: 0x2b2a33, band: 0x8a2f3e }, { hair: 0x2b2118 }));
const m2 = makeToon(DUTCH(0x8a2f3e, { type: 'bowler', color: 0x2b2a33 }, { hair: 0xc8642a, mustache: true }));
const m3 = makeToon(DUTCH(0x5a6a3a, { type: 'fedora', color: 0x5a3a22 }, { hair: 0x2b2118, mustache: true }));
const m4 = makeToon(DUTCH(0x6a4a2a, { type: 'top', color: 0x2b2a33 }, { hair: 0xd8d8d8, mustache: true }));
const U = makeToon(DUTCH(0x1b2a55, { type: 'top', color: 0x1e1428, band: 0x8a2f3e }, { hair: 0xd8d8d8, mustache: true }));
const Q = makeToon({ shirt: 0x8a3a5a, hair: 0x7a4a2a, detail: ['collar', 'buttons'], trim: 0xffffff });
const CAST = [M, H, GD, TR, m1, m2, m3, m4, U, Q];
CAST.forEach(tn => scene.add(tn.root));
{ // turbante del comerciante otomano
  const tb = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.085, 10, 24), flat(0xf6f0e0)), 0.014); tb.rotation.x = PI / 2; tb.position.y = 0.2; TR.head.add(tb);
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), flat(0xc8302a)), 0.014); dome.scale.y = 0.62; dome.position.y = 0.27; TR.head.add(dome);
  const gem = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x3fb0d0)), 0.008); gem.position.set(0, 0.24, 0.29); TR.head.add(gem);
}
{ // la historiadora: anteojos y rodete
  for (const s of [-1, 1]) { const rg = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 6, 22), INK); rg.position.set(s * 0.118, 0.01, 0.3); Q.head.add(rg); }
  const br = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.014), INK); br.position.set(0, 0.03, 0.305); Q.head.add(br);
  const bun = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), flat(0x7a4a2a)), 0.014); bun.position.set(0, 0.2, -0.24); Q.head.add(bun);
  for (const s of [-1, 1]) { const lk = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), flat(0x7a4a2a)), 0.012); lk.scale.set(0.6, 1.4, 0.8); lk.position.set(s * 0.27, -0.02, -0.05); Q.head.add(lk); }
}
// pipas: m1 y m4
const pipes = [m1, m4].map(tn => {
  const g = new THREE.Group(); g.position.set(0.1, -0.17, 0.27); tn.head.add(g);
  rod(g, V(-0.04, 0.0, 0.0), V(0.1, -0.02, 0.06), 0.009, flat(0x3a2a22));
  const bowl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.024, 0.06, 10), flat(0x7a4b2a)), 0.008); bowl.position.set(0.11, 0.01, 0.06); g.add(bowl);
  const tip = new THREE.Object3D(); tip.position.set(0.11, 0.05, 0.06); g.add(tip);
  const smoke = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshBasicMaterial({ color: 0xeeeef4, transparent: true })); m.visible = false; scene.add(m); return m; });
  return { tip, smoke, tn };
});
// gente de fondo
k.walker({ toon: { shirt: 0x3f5a8a, hair: 0x6b4a2a, hat: { type: 'fedora', color: 0x2b2a33 }, detail: ['collar'], trim: 0xffffff }, cx: CX, z: -5.85, speed: 0.55, off: 2, dir: 1, span: 16 });
k.walker({ toon: { shirt: 0x8a2f3e, hair: 0xc98a3a, hat: { type: 'boater', color: 0xe8c56a }, detail: ['apron'], trim: 0xf3ecd8 }, cx: CX, z: -5.75, speed: 0.45, off: 9, dir: -1, span: 16 });
k.walker({ toon: { shirt: 0x5a6a3a, hair: 0x2b2118, hat: { type: 'fedora', color: 0x5a3a22 }, detail: ['collar'] }, cx: CX - 7, z: -1.2, speed: 0.5, off: 1, dir: 1, span: 6 });
k.walker({ toon: { shirt: 0xf3ecd8, hair: 0x2b2118, detail: ['apron'], trim: 0x8a2f3e }, cx: TX, z: -1.75, speed: 0.45, off: 1, dir: 1, span: 3.4 });
k.walker({ toon: { shirt: 0x4f8f4a, hair: 0x8a5a2a, hat: { type: 'boater', color: 0xe8c56a } }, cx: FX, z: -4.6, speed: 0.5, off: 4, dir: -1, span: 10 });

// ---------- objetos que pasan de mano ----------
const star = makeBulb(0.9);                 // el Semper Augustus
const starGlow = glow(0.75);
const key = new THREE.Group(); scene.add(key);
{ const rg = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 18), GOLD), 0.008); rg.position.y = 0.06; key.add(rg);
  block(key, 0xd9a441, -0.012, 0.012, -0.12, 0.015, -0.01, 0.01, 0.006); block(key, 0xd9a441, 0.0, 0.045, -0.12, -0.095, -0.01, 0.01, 0.006); block(key, 0xd9a441, 0.0, 0.035, -0.075, -0.055, -0.01, 0.01, 0.006); }
const fieldPaper = paperSign(0.3, 0.22);
const tavPapers = [0, 1, 2].map(() => paperSign(0.26, 0.19));
const coins = Array.from({ length: 16 }, () => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.014, 16), GOLD), 0.008); m.visible = false; scene.add(m); return m; });
const torn = [halfSigns('CONTRATO', 0.32, 0.22), halfSigns('CONTRATO', 0.32, 0.22)];
const docs = [0, 1, 2, 3].map(() => paperSign(0.26, 0.2));

// ---------- partículas ----------
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.26));
const qMark = k.glyph('?', '#ffd23a', 0.55), qMark2 = k.glyph('?', '#ffd23a', 0.5), nope = k.glyph('✗', '#ff5a4a', 0.45), nope2 = k.glyph('✗', '#ff5a4a', 0.45);
const oks = [0, 1, 2, 3].map(() => k.glyph('✓', '#59c36a', 0.3));
const bang = k.glyph('!', '#ffd23a', 0.5);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const dust = k.puffs(5), dust2 = k.puffs(4), poof = k.puffs(6), poof2 = k.puffs(5);

// ---------- posar ----------
const hd = { M: V(0, 0, 0), H: V(0, 0, 0), G: V(0, 0, 0), T: V(0, 0, 0), U: V(0, 0, 0), Q: V(0, 0, 0), m1: V(0, 0, 0), m2: V(0, 0, 0), pt: V(0, 0, 0), ht: V(0, 0, 0), star: V(0, 0, 0), vir: V(0, 0, 0) };
const cam = x => V(x, 1.45, 4);
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const handPos = (tn, side, out) => tn.hand(side, out);
const sparkle = (pos, s, t, r = 0.35) => sparks.forEach((m, i) => { const a = t * 1.8 + i * PI / 2; k.glyphAt(m, pos, r * Math.cos(a), 0.05 + r * 0.8 * Math.sin(a), s * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 1.5 + i); });
const arc = (out, a, b, u, h) => out.lerpVectors(a, b, u).setY(lerp(a.y, b.y, u) + h * Math.sin(PI * u));

function poseCanal(t) {
  // balanza: la casa pesa más, llega la flor y quedan parejas
  // desde el cuadro 0 el tulipán ya está en el plato y la balanza se mueve: la casa pesa más, la flor la iguala
  let a = 0.28 + 0.05 * Math.sin(t * 11);
  if (t >= florT + 0.2) a = 0.28 * (1 - back(lin(t, florT + 0.25, casa0))) + 0.05 * Math.sin(t * 11) * (1 - lin(t, florT + 0.2, florT + 0.7));
  if (t >= casa0) a += 0.05 * Math.exp(-4 * (t - casa0)) * Math.sin(16 * (t - casa0));
  if (t >= c[1]) a = 0;
  beam.rotation.z = a;
  pans.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * 0.82 * Math.cos(a), 1.75 + s * 0.82 * Math.sin(a) - 1.2, 0); });
  const ts = 1 + 0.22 * Math.exp(-6 * Math.max(0, t - florT)) * (t >= florT ? 1 : 0) + 0.05 * Math.sin(t * 9);
  S(panTulip, ts); panTulip.rotation.z = 0.06 * Math.sin(t * 2.5);
  panTulip.userData.cup.getWorldPosition(hd.pt);
  panGlow.visible = ts > 0.3; panGlow.position.copy(hd.pt).add(tmp.set(0, 0.06, -0.08)); panGlow.scale.setScalar(panGlow.userData.k * ts * (1 + 0.08 * Math.sin(t * 6)));
  barge.position.set(CX - 8 + ((t * 0.32) % 16), -0.14 + 0.02 * Math.sin(t * 1.8), -3.5); barge.rotation.z = 0.015 * Math.sin(t * 1.4);
  if (inA(t)) {
    const up = win(t, casa0, c[1] + 1, 0.15);
    const mx = CX - 1.5, hx = CX + 1.5;
    P(M, { x: mx, z: 0.95, face: 0.45, squash: breathe(t), y: hop(t, casa0 + 0.05, 0.16),
      look: t < florT - 0.1 ? cam(mx) : t < casa0 - 0.1 ? hd.pt : cam(mx + 0.3),
      ...moodAt(t, [[0, 'surprised'], [florT, 'surprised'], [casa0 - 0.1, 'happy']]),
      handR: up > 0.01 ? V(mx + 0.2, 1.62, 1.1) : V(mx + 0.2, 1.0, 0.85), wR: Math.max(win(t, 0.3, casa0 - 0.2, 0.2), up),
      handL: up > 0.01 ? V(mx - 0.22, 1.62, 1.1) : talk(t, mx, 0.95, -1), wL: up > 0.01 ? up : 0.6 }, t, 0);
    P(H, { x: hx, z: 0.95, face: -0.45, squash: breathe(t, 2), y: hop(t, casa0 + 0.12, 0.16),
      look: t < florT - 0.2 ? cam(hx) : t < casa0 - 0.1 ? hd.pt : cam(hx - 0.3),
      ...moodAt(t, [[0, 'surprised'], [florT + 0.1, 'surprised'], [casa0, 'surprised']]),
      handL: up > 0.01 ? V(hx - 0.2, 1.62, 1.1) : V(hx - 0.2, 1.05, 0.85), wL: Math.max(win(t, florT + 0.15, casa0, 0.2), up),
      handR: up > 0.01 ? V(hx + 0.22, 1.62, 1.1) : talk(t, hx, 0.95, 1), wR: up > 0.01 ? up : 0.5 }, t, 2);
    M.head.getWorldPosition(hd.M); H.head.getWorldPosition(hd.H);
    sparkle(hd.pt, popIn(t, florT + 0.1, c[1]), t, 0.28);
  }
  if (inD(t)) {
    const hx = SOLD - 0.75, mx = SOLD + 0.75, z = 0.35, sw = prog(t, compT, compT + 0.4);
    const outH = V(hx + 0.42, 1.05, z + 0.32), outM = V(mx - 0.42, 1.05, z + 0.32);
    const hRaise = prog(t, compT + 0.45, compT + 0.8), mRaise = prog(t, compT + 0.5, compT + 0.85);
    P(H, { x: hx, z, face: 0.5, squash: breathe(t, 2), y: hop(t, compT + 0.5, 0.12),
      look: t < compT + 0.5 ? hd.star : t < canT ? hd.star : cam(hx),
      ...moodAt(t, [[0, 'sly'], [compT + 0.3, 'surprised'], [casaT, 'happy']]),
      handR: outH.clone().lerp(V(hx + 0.22, 1.32, z + 0.4), hRaise), wR: 1, handL: talk(t, hx, z, -1), wL: 0.5 }, t, 2);
    P(M, { x: mx, z, face: -0.5, squash: breathe(t, 4) * settle(t, casaT + 0.4), y: hop(t, casaT + 0.1, 0.18),
      look: t < compT + 0.5 ? hd.H : t < canT ? cam(mx) : V(SOLD, 2.6, -0.5),
      ...moodAt(t, [[0, 'neutral'], [compT, 'happy'], [casaT, 'happy'], [canT, 'surprised']]),
      handL: outM.clone().lerp(V(mx - 0.2, 1.75, z + 0.3), mRaise), wL: 1, handR: talk(t, mx, z, 1), wR: 0.5 }, t, 4);
    H.head.getWorldPosition(hd.H); M.head.getWorldPosition(hd.M);
    H.hand(1, tmp); M.hand(0, tmp2);
    if (sw <= 0) { star.position.copy(tmp2).add(tmp3.set(0, -0.06, 0.05)); key.position.copy(tmp).add(tmp3.set(0, 0.0, 0.05)); }
    else if (sw < 1) { arc(star.position, tmp3.copy(tmp2).add(V(0, -0.06, 0.05)), V(tmp.x, tmp.y - 0.06, tmp.z + 0.05), sw, 0.25); arc(key.position, tmp3.copy(tmp).add(V(0, 0, 0.05)), V(tmp2.x, tmp2.y, tmp2.z + 0.05), sw, -0.08); }
    else { star.position.copy(tmp).add(tmp3.set(0, -0.06, 0.06)); key.position.copy(tmp2).add(tmp3.set(0, 0.05, 0.05)); }
    star.visible = true; S(star, 1); key.visible = true; key.rotation.set(0, 0, 0.3 * Math.sin(t * 5) + (sw >= 1 ? 0.6 : 0));
    star.rotation.y = t * 1.2;
    star.getWorldPosition(hd.star); hd.star.y += 0.1; starGlow.position.copy(hd.star); starGlow.scale.setScalar(0.6 + 0.05 * Math.sin(t * 6));
    sparkle(hd.star, sw >= 1 ? popIn(t, canT - 0.2, c[8]) : 0, t, 0.3);
  }
}

function poseCampo(t) {
  const on = inB(t) || inG(t);
  fieldPaper.visible = false;
  crate.visible = inG(t) || (t >= c[3] - 0.05 && t < c[5]);
  if (inG(t)) crate.position.set(FX - 1.45, 0, 0.95);
  for (const f of fieldTulips) { const d = c[1] + 0.05 + (f.x + 5) / 10 * 0.7 + f.r * 0.07; S(f.g, t >= c[12] ? 1 : t < c[1] ? 0 : back(lin(t, d, d + 0.3))); f.g.rotation.z = 0.08 * Math.sin(t * 2 + f.x * 1.7 + f.r); }
  strips.forEach(m => { m.visible = t >= c[1] + 0.6; });
  // tulipán estrella: aparece con los pétalos rayados (frase 1); en el final se infla y se desinfla
  let hs = t < c[1] - 0.05 ? 0 : back(lin(t, c[1] - 0.05, c[1] + 0.3));
  if (inG(t)) { const g1 = back(lin(t, locT, locT + 1.4)), def = prog(t, exaT - 0.05, exaT + 0.15); hs = (1 + 1.9 * g1 * (1 - def) + 0.06 * Math.sin(t * 7) * g1 * (1 - def)) * settle(t, exaT + 0.15, 0.18); }
  S(hero, hs); hero.rotation.z = 0.05 * Math.sin(t * 2);
  hero.userData.cup.getWorldPosition(hd.ht);
  heroGlow.visible = hs > 0.2 && on; heroGlow.position.copy(hd.ht).add(tmp.set(0, 0.1 * hs, -0.12)); heroGlow.scale.setScalar(heroGlow.userData.k * Math.max(hs, 0.01) * (1 + 0.08 * Math.sin(t * 5)));
  // virus
  const vs = inB(t) ? back(lin(t, virT - 0.15, virT + 0.15)) * (1 - prog(t, c[4] - 0.2, c[4])) : 0;
  S(virus, vs); virus.position.set(FX + 0.5, 1.32 + 0.04 * Math.sin(t * 4), -0.08); virus.rotation.y = -0.35 + 0.25 * Math.sin(t * 2); virus.userData.spikes.rotation.z = t * 1.4; virus.getWorldPosition(hd.vir);
  plain.forEach((p, i) => S(p, inB(t) ? back(lin(t, salT - 0.35 + i * 0.12, salT - 0.05 + i * 0.12)) : 0));
  if (!inB(t)) {
    if (!inG(t)) return;
    // ---- final: todos frente al tulipán que se infla ----
    const gx = FX - 0.95, mx = FX + 1.35, qx = FX - 2.15;
    const lookUp = t >= locT && t < exaT + 0.2;
    const tip = V(hd.ht.x, hd.ht.y + 0.1, hd.ht.z);
    P(GD, { x: gx, z: 0.5, face: 0.3, squash: breathe(t, 1) * settle(t, exaT + 0.2), y: hop(t, exaT + 0.15, 0.18), look: lookUp ? tip : cam(gx),
      ...moodAt(t, [[0, 'happy'], [locT + 0.3, 'surprised'], [exaT + 0.1, 'happy']]), handL: V(gx - 0.3, 1.55, 0.75), wL: win(t, locT + 0.4, exaT, 0.2), handR: talk(t, gx, 0.5, 1), wR: 0.5 }, t, 1);
    P(M, { x: mx, z: 0.5, face: -0.35, squash: breathe(t, 4) * settle(t, exaT + 0.25), y: hop(t, exaT + 0.2, 0.18), look: lookUp ? tip : cam(mx),
      ...moodAt(t, [[0, 'happy'], [locT + 0.2, 'surprised'], [exaT + 0.1, 'happy']]), handR: V(mx + 0.25, 1.62, 0.75), handL: V(mx - 0.25, 1.62, 0.75), wL: win(t, locT + 0.5, exaT, 0.2), wR: win(t, locT + 0.5, exaT, 0.2) }, t, 4);
    P(Q, { x: qx, z: 0.5, face: 0.4, squash: breathe(t, 7), y: hop(t, exaT + 0.1, 0.12), look: t < locT ? cam(qx) : t < exaT + 0.2 ? tip : cam(qx + 0.3),
      ...moodAt(t, [[0, 'happy'], [locT, 'sly'], [exaT, 'happy']]), handR: V(qx + 0.45, 1.3, 0.6), wR: win(t, locT + 0.3, exaT + 0.6, 0.2), handL: talk(t, qx, 0.5, -1), wL: 0.5 }, t, 7);
    GD.head.getWorldPosition(hd.G); M.head.getWorldPosition(hd.M); Q.head.getWorldPosition(hd.Q);
    poof(t, exaT, hd.ht.x - 0.1, hd.ht.z + 0.2, -1, hd.ht.y); poof2(t, exaT, hd.ht.x + 0.1, hd.ht.z + 0.2, 1, hd.ht.y);
    sparkle(hd.ht, popIn(t, exaT + 0.15, END + 1) + popIn(t, c[12] + 0.1, locT + 0.4), t, 0.32);
    k.glyphAt(bang, hd.M, 0, 0.62, popIn(t, locT + 0.4, exaT), 0.1 * Math.sin(t * 9));
    return;
  }
  // ---- frase 3: el comerciante otomano trae el cajón ----
  const arr = c[3] + 1.3, exS = lujoT + 0.5, exE = exS + 1.5;
  if (t >= c[3] - 0.05 && t < exE) {
    let p;
    if (t < arr + 0.1) p = { ...go(t, c[3], arr, FX - 4.3, FX - 1.95, 0.46), z: 0.5 };
    else if (t < exS) p = { x: FX - 1.95, z: 0.5, face: lerp(PI / 2, 0.35, prog(t, arr, arr + 0.3)), squash: settle(t, arr) * breathe(t, 3), look: t < holT ? cam(FX - 1.95) : hd.G, ...moodAt(t, [[0, 'happy'], [holT, 'sly'], [lujoT, 'happy']]) };
    else p = { ...go(t, exS, exE, FX - 1.95, FX - 4.6, 0.46), z: 0.5, mood: 'happy' };
    const down = prog(t, arr + 0.15, arr + 0.5), carry = 1 - prog(t, arr + 0.5, arr + 0.7);
    if (t < arr + 0.1) crate.position.set(p.x + 0.33, 0.7, 0.5);
    else crate.position.set(lerp(FX - 1.62, FX - 1.45, down), lerp(0.7, 0, down * down), lerp(0.5, 0.95, down));
    crate.rotation.y = 0;
    if (carry > 0.01) { p.handL = V(crate.position.x - 0.05, crate.position.y + 0.2, crate.position.z - 0.15); p.handR = V(crate.position.x - 0.05, crate.position.y + 0.2, crate.position.z + 0.15); p.wL = p.wR = carry; }
    else if (t < exS) { p.handR = talk(t, FX - 1.95, 0.5, 1); p.wR = 0.7; p.handL = V(FX - 1.6, 0.85, 0.95); p.wL = win(t, otoT - 0.1, holT + 0.6, 0.2); }
    P(TR, p, t, 3); TR.head.getWorldPosition(hd.T);
    if (t > arr + 0.45 && t < arr + 1.2) dust(t, arr + 0.5, FX - 1.45, 0.95, 1, 0.05);
  } else if (t >= c[3]) crate.position.set(FX - 1.45, 0, 0.95);
  // ---- el jardinero ----
  {
    const gx0 = FX - 0.9, walkS = c[4], walkE = c[4] + 0.95, BL = FX + 1.85;
    let p;
    if (t < walkS) {
      const plant = win(t, c[2] + 0.1, salT - 0.1, 0.2);
      p = { x: gx0, z: 0.5, face: t < c[2] ? 0.25 : t < c[3] ? 0.25 : -0.3, squash: breathe(t, 1), crouch: 0.9 * plant, y: hop(t, c[1] + 0.15, 0.12) + hop(t, lujoT + 0.1, 0.1),
        look: t < c[2] ? hd.ht : t < salT ? V(FX - 0.45, 0.2, 1.0) : t < c[3] ? cam(gx0) : t < hoyT ? hd.T : hd.vir,
        ...moodAt(t, [[0, 'neutral'], [rayT, 'surprised'], [nad1T, 'worried'], [otoT + 0.3, 'happy'], [hoyT, 'neutral'], [virT + 0.1, 'surprised']]) };
      if (plant > 0.05) { p.handR = V(gx0 + 0.36, 0.28 + 0.05 * Math.sin(t * 10), 0.95); p.wR = plant; }
      else if (t >= salT + 0.05 && t < c[3]) { const shr = win(t, salT + 0.05, c[3], 0.15); p.handL = V(gx0 - 0.4, 1.25, 0.7); p.handR = V(gx0 + 0.4, 1.25, 0.7); p.wL = p.wR = shr; }
      else { p.handL = talk(t, gx0, 0.5, -1); p.wL = 0.5; }
    } else if (t < walkE + 0.1) p = { ...go(t, walkS, walkE, gx0, BL, 0.5), z: 0.5 };
    else {
      const give = win(t, papT - 0.4, papT + 0.15, 0.15);
      p = { x: BL, z: 0.5, face: lerp(PI / 2, 0.5, prog(t, walkE, walkE + 0.3)), squash: settle(t, walkE) * breathe(t, 1),
        look: t < bajoT + 0.5 ? V(BED, 0.3, 0.6) : t < papT + 0.3 ? hd.M : cam(BL),
        ...moodAt(t, [[0, 'neutral'], [vendT, 'sly'], [papT + 0.4, 'happy']]), y: hop(t, papT + 0.8, 0.12) };
      p.handR = give > 0.01 ? V(BL + 0.45, 1.05, 0.65) : V(BL + 0.22, 1.08, 0.72); p.wR = t < papT + 0.15 ? 1 : 0.9;
      p.handL = talk(t, BL, 0.5, -1); p.wL = 0.5;
    }
    P(GD, p, t, 1); GD.head.getWorldPosition(hd.G);
    if (t >= walkS && t < walkS + 0.4) dust2(t, walkS + 0.05, gx0, 0.5, -1);
  }
  // ---- el rico comprador (el mismo comerciante de toda la historia) ----
  {
    const mx0 = FX + 1.15, mx1 = FX + 3.45;
    let p;
    if (t < c[4]) {
      const admire = win(t, c[1] + 0.35, c[2], 0.2), shrug = win(t, salT + 0.05, c[3], 0.15);
      p = { x: mx0, z: 0.5, face: -0.35, squash: breathe(t, 4), y: hop(t, c[1] + 0.2, 0.16) + hop(t, rayT, 0.1) + hop(t, lujoT, 0.1),
        look: t < c[1] + 0.2 ? cam(mx0) : t < c[2] ? hd.ht : t < c[3] ? cam(mx0) : t < hoyT ? hd.T : hd.vir,
        ...moodAt(t, [[0, 'neutral'], [c[1] + 0.1, 'happy'], [llamT, 'surprised'], [nad1T, 'worried'], [lujoT, 'happy'], [hoyT, 'neutral'], [virT, 'surprised'], [c[4] - 0.2, 'neutral']]) };
      if (admire > 0.01) { p.handL = V(mx0 - 0.45, 1.3, 0.35); p.wL = admire; }
      if (shrug > 0.01) { p.handL = V(mx0 - 0.4, 1.25, 0.7); p.handR = V(mx0 + 0.4, 1.25, 0.7); p.wL = p.wR = shrug; }
    } else if (t < c[4] + 0.95) p = { ...go(t, c[4] + 0.05, c[4] + 0.9, mx0, mx1, 0.46), z: 0.5 };
    else {
      const ex = win(t, papT - 0.25, papT + 0.35, 0.15), hold = prog(t, papT + 0.35, papT + 0.65);
      p = { x: mx1, z: 0.5, face: lerp(-PI / 2, -0.5, prog(t, c[4] + 0.9, c[4] + 1.2)), squash: settle(t, c[4] + 0.9) * breathe(t, 4),
        look: t < bajoT + 0.5 ? V(BED, 0.3, 0.6) : t < papT + 0.3 ? hd.G : cam(mx1),
        ...moodAt(t, [[0, 'neutral'], [bajoT, 'surprised'], [papT, 'happy']]), y: hop(t, papT + 0.4, 0.12) };
      p.handL = ex > 0.01 && hold < 0.01 ? V(mx1 - 0.45, 1.05, 0.65) : hold > 0 ? V(mx1 - 0.3, 1.38, 0.72) : talk(t, mx1, 0.5, -1); p.wL = Math.max(ex, hold, 0.5);
      p.handR = talk(t, mx1, 0.5, 1); p.wR = 0.5;
    }
    P(M, p, t, 4); M.head.getWorldPosition(hd.M);
  }
  // contrato y monedas del cantero
  if (t >= c[4] + 0.95) {
    fieldPaper.visible = true; GD.hand(1, tmp); M.hand(0, tmp2);
    const u = prog(t, papT - 0.05, papT + 0.3);
    if (u <= 0) fieldPaper.position.copy(tmp).add(tmp3.set(0.04, 0.12, 0.05)); else if (u < 1) arc(fieldPaper.position, tmp3.copy(tmp).add(V(0.04, 0.12, 0.05)), V(tmp2.x, tmp2.y + 0.12, tmp2.z + 0.05), u, 0.2); else fieldPaper.position.copy(tmp2).add(tmp3.set(-0.02, 0.13, 0.05));
    fieldPaper.rotation.set(0, 0, 0.12 * Math.sin(t * 4)); fieldPaper.scale.setScalar(back(lin(t, c[4] + 0.95, c[4] + 1.2)));
    for (let i = 0; i < 3; i++) { const cu = lin(t, papT + 0.35 + i * 0.14, papT + 0.8 + i * 0.14), m = coins[i]; m.visible = cu > 0 && cu < 1; if (!m.visible) continue; arc(m.position, V(hd.M.x - 0.25, 1.15, 0.75), V(tmp.x, tmp.y + 0.05, tmp.z + 0.05), cu, 0.3); m.rotation.set(PI / 2, t * 8 + i, 0); }
  } else fieldPaper.visible = false;
  // signos
  sparkle(hd.ht, t < c[3] ? popIn(t, c[1] + 0.1, rayT - 0.25) + popIn(t, c[2] + 0.1, c[3]) : 0, t, 0.3);
  k.glyphAt(qMark, hd.G, 0.05, 0.5, popIn(t, nad1T, c[3]), 0.12 * Math.sin(t * 5));
  k.glyphAt(nope, tmp3.set(FX - 0.42, 0.5, 1.0), 0, 0.15, popIn(t, salT + 0.1, c[3]), 0.1 * Math.sin(t * 6));
  k.glyphAt(bang, hd.M, 0, 0.62, popIn(t, virT + 0.05, c[3]), 0.1 * Math.sin(t * 9));
}

const TAV = () => [{ tn: m3, x: TX - 1.65, z: -0.15, face: 0.9 }, { tn: m1, x: TX - 0.8, z: -0.9, face: 0.15 }, { tn: M, x: TX, z: -0.9, face: 0 }, { tn: m2, x: TX + 0.8, z: -0.9, face: -0.15 }, { tn: m4, x: TX + 1.65, z: -0.15, face: -0.9 }];
const tav = TAV();
const HPo = tav.map(o => V(o.x + 0.3, 1.0, o.z + 0.42)), HPi = tav.map(o => V(o.x - 0.3, 1.0, o.z + 0.42));
function poseTaberna(t) {
  chandT.rotation.z = 0.04 * Math.sin(t * 1.3); flameT.scale.set(1 + 0.15 * Math.sin(t * 17), 1 + 0.25 * Math.sin(t * 13), 1);
  pipes.forEach(pp => pp.smoke.forEach(m => { m.visible = false; }));
  if (!inC(t)) { tavPapers.forEach(p => { p.visible = false; }); if (!inD(t)) { star.visible = false; key.visible = false; } starGlow.visible = inD(t); return; }
  // papeles que pasan de mano en mano
  const PASS = 0.5, p0 = c[5] + 0.45, outW = [0, 0, 0, 0, 0], inW = [0, 0, 0, 0, 0];
  tavPapers.forEach((pp, j) => {
    const ph = (t - p0) / PASS + j * 1.7, cyc = ((ph % 5) + 5) % 5, seg = Math.floor(cyc), u = cyc - seg;
    if (t < p0 || t > c6 + 0.1 || seg > 3) { pp.visible = false; return; }
    pp.visible = true; arc(pp.position, HPo[seg], HPi[seg + 1], u, 0.3); pp.rotation.set(0, 0.3 * Math.sin(u * 3), 0.5 * Math.sin(u * PI * 2)); pp.scale.setScalar(1);
    outW[seg] = Math.max(outW[seg], 1 - u); inW[seg + 1] = Math.max(inW[seg + 1], u);
  });
  const raise = back(lin(t, c6 - 0.1, c6 + 0.3));
  star.getWorldPosition(hd.star); hd.star.y += 0.12;
  tav.forEach((o, i) => {
    const isM = o.tn === M, kk = i * 1.7;
    const p = { x: o.x, z: o.z, face: o.face, squash: breathe(t, kk) * settle(t, diezT + 0.1 + i * 0.05, 0.1), y: hop(t, diezT + 0.05 + i * 0.07, 0.14),
      look: t < c6 ? (inW[i] > 0.3 ? HPi[i] : outW[i] > 0.3 ? HPi[Math.min(i + 1, 4)] : cam(o.x)) : (isM ? (t < diezT ? hd.star : cam(o.x)) : hd.star),
      ...moodAt(t, [[0, i % 2 ? 'happy' : 'sly'], [contT, i % 2 ? 'sly' : 'happy'], [c6, isM ? 'sly' : 'surprised'], [sempT, isM ? 'happy' : 'surprised'], [diezT + 0.1, 'happy']]) };
    p.handR = HPo[i]; p.wR = t < c6 ? 0.25 + 0.75 * outW[i] : 0; p.handL = HPi[i]; p.wL = t < c6 ? 0.25 + 0.75 * inW[i] : 0;
    if (t < c6 && outW[i] < 0.1 && inW[i] < 0.1) { p.handL = talk(t, o.x, o.z, -1, kk); p.wL = 0.5; }
    if (t >= c6) {
      if (isM) { p.handR = V(TX + 0.14, 1.92, -0.72); p.wR = raise; p.handL = talk(t, o.x, o.z, -1); p.wL = 0.5; }
      else { const up = win(t, diezT, c[7] + 1, 0.15); p.handL = V(o.x - 0.25, 1.55, o.z + 0.3); p.handR = V(o.x + 0.25, 1.55, o.z + 0.3); p.wL = p.wR = up; }
    }
    P(o.tn, p, t, kk);
    if (o.tn === m1) m1.head.getWorldPosition(hd.m1); if (o.tn === m2) m2.head.getWorldPosition(hd.m2); if (isM) M.head.getWorldPosition(hd.M);
  });
  // humo de pipa
  pipes.forEach((pp, j) => { pp.tip.getWorldPosition(tmp); pp.smoke.forEach((m, i) => { const u = (t * 0.6 + i / 4 + j * 0.3) % 1; m.visible = true; m.position.set(tmp.x + 0.1 * u + 0.03 * Math.sin(t * 3 + i), tmp.y + 0.55 * u, tmp.z); m.scale.setScalar(0.4 + 1.4 * u); m.material.opacity = 0.8 * (1 - u); }); });
  // el Semper Augustus en alto
  const sv = t >= c6 - 0.1;
  star.visible = sv; starGlow.visible = sv; key.visible = false;
  if (sv) { M.hand(1, tmp); star.position.copy(tmp).add(tmp3.set(0, 0.03, 0.03)); S(star, back(lin(t, c6 - 0.1, c6 + 0.2))); star.rotation.y = t * 1.5;
    starGlow.position.copy(hd.star); starGlow.scale.setScalar(starGlow.userData.k * (1 + 0.1 * Math.sin(t * 6)) * (1 + 0.5 * popIn(t, sempT, diezT + 0.3))); }
  sparkle(hd.star, sv ? popIn(t, sempT - 0.1, c[7]) : 0, t, 0.32);
  // lluvia de monedas
  coins.forEach((m, i) => {
    const t0 = diezT + 0.05 * i, u = lin(t, t0, t0 + 0.55);
    m.visible = t >= t0; if (!m.visible) return;
    const tx = TX - 0.9 + ((i * 0.37) % 1.8), tz = -0.45 + ((i * 0.23) % 0.45), ty = 0.815 + 0.014 * (i % 3);
    m.position.set(tx, lerp(3.2, ty, u * u) + (u >= 1 ? hop(t, t0 + 0.55, 0.05, 0.2) : 0), tz);
    m.rotation.set(u < 1 ? (1 - u) * 9 + i : 0, i, 0);
  });
}

function poseSubasta(t) {
  chandS.rotation.z = 0.04 * Math.sin(t * 1.1);
  // gráfica: sube toda la temporada y se desploma en febrero
  const rise = prog(t, febT, despT - 0.02), fall = prog(t, despT, despT + 0.45), N = chartSegs.length;
  let tipP = CPTS[0];
  chartSegs.forEach((s, i) => {
    const f = i < RISE ? Math.min(1, Math.max(0, rise * RISE - i)) : Math.min(1, Math.max(0, fall * (N - RISE) - (i - RISE)));
    const show = f > 0.001 && t >= c[8]; s.ink.visible = s.red.visible = show;
    if (show) { s.ink.scale.x = s.L * f + 0.03; s.red.scale.x = s.L * f; tipP = tmp2.lerpVectors(s.a, s.b, f).clone(); }
  });
  chartTip.visible = t >= febT && inE(t); chartTip.position.copy(tipP).setZ(-2.9); chartTip.scale.setScalar(1 + 0.3 * popIn(t, despT, despT + 0.8));
  // bollo de papel que rueda
  const bu = lin(t, nadT - 0.1, c[9] + 0.3); ball.visible = inE(t) && bu > 0 && bu < 1;
  if (ball.visible) { const x = lerp(SX + 2.3, SX - 2.6, bu); ball.position.set(x, 0.11 + 0.05 * Math.abs(Math.sin(bu * 14)), 1.55); ball.rotation.z = (SX + 2.3 - x) / 0.11; }
  rings.forEach(m => { m.visible = false; });
  if (!inE(t)) { gavel.visible = false; chartTip.visible = false; torn.flat().forEach(m => { m.visible = false; }); return; }
  // martillero
  const ux = SX, uz = -1.95;
  const strike = t0 => win(t, t0 - 0.14, t0 + 0.06, 0.08), g = Math.max(strike(subT), strike(harT + 0.05));
  const around = t >= nadT - 0.1 && t < c[9];
  const p = { x: ux, z: uz, face: 0, squash: breathe(t, 5) * settle(t, subT + 0.06, 0.08), y: hop(t, comprT, 0.1),
    look: t < c[9] ? (around ? V(ux + 2.6 * Math.sin((t - nadT) * 2.6), 1.3, 3) : cam(ux)) : t < cpdT ? V(CHX, CHY, -2.9) : V(SX - 2.5, 1.3, 0.5),
    ...moodAt(t, [[0, 'happy'], [nadT, 'surprised'], [comprT, 'worried'], [despT, 'surprised'], [despT + 0.5, 'worried'], [cpdT, 'angry']]) };
  p.handR = V(ux + 0.62, 1.24 + 0.3 * (1 - g), uz + 0.45); p.wR = 1;
  p.handL = talk(t, ux, uz, -1); p.wL = 0.6;
  if (t >= despT && t < cpdT + 0.3) { p.handL = V(ux - 0.22, 1.62, uz + 0.25); p.handR = V(ux + 0.22, 1.62, uz + 0.25); p.wL = p.wR = win(t, despT, cpdT + 0.3, 0.15); }
  P(U, p, t, 6); U.head.getWorldPosition(hd.U);
  gavel.visible = true; U.hand(1, tmp); gavel.position.copy(tmp).add(tmp3.set(0, 0.05, 0.02)); gavel.rotation.set(0, 0, 0.25 * (1 - g));
  [subT + 0.06, harT + 0.1, nadT + 0.3, comprT + 0.1].forEach((e, i) => { const u = (t - e) / 1.1, m = rings[i]; if (u > 0 && u < 1 && t < c[9]) { m.visible = true; m.position.set(hd.U.x, hd.U.y, hd.U.z + 0.35); m.scale.setScalar(0.4 + 2.6 * u); m.material.opacity = 0.5 * (1 - u); } });
  k.glyphAt(qMark2, hd.U, 0.05, 0.62, popIn(t, nadT + 0.1, c[9]), 0.12 * Math.sin(t * 5));
  sweat.forEach((m, i) => { const on2 = t > comprT && t < cpdT, u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on2; if (!on2) return; m.position.set(hd.U.x + s * (0.3 + 0.25 * u), hd.U.y + 0.22 + 0.3 * u - 0.6 * u * u, hd.U.z + 0.35); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  // los compradores que no pagan
  if (t >= c[9]) {
    [[m1, SX - 2.95, 0.3, 0], [m2, SX - 2.15, -0.3, 1]].forEach(([tn, bx, f, i]) => {
      const run0 = pagT + 0.35; let q;
      if (t < run0) q = { x: bx, z: 0.5, face: f, squash: breathe(t, i * 2), look: t < cpdT - 0.2 ? V(CHX, CHY, -2.9) : t < pagT ? (i ? hd.m1 : hd.m2) : cam(bx),
        ...moodAt(t, [[0, 'surprised'], [despT + 0.3, 'worried'], [cpdT, 'sly'], [pagT, 'angry']]), y: hop(t, pagT + 0.05, 0.12) };
      else q = { ...go(t, run0 + i * 0.1, run0 + 1.2 + i * 0.1, bx, bx - 3.4, 0.7), z: 0.5, mood: 'sly' };
      const hold = t < pagT ? 1 : 1 - prog(t, pagT + 0.2, pagT + 0.35), spread = prog(t, pagT, pagT + 0.18);
      if (hold > 0.01) { q.handL = V(bx - 0.08 - 0.25 * spread, 1.1, 0.88); q.handR = V(bx + 0.08 + 0.25 * spread, 1.1, 0.88); q.wL = q.wR = hold; }
      P(tn, q, t, 8 + i); tn.head.getWorldPosition(i ? hd.m2 : hd.m1);
      // el contrato: entero, después partido en dos que caen
      torn[i].forEach((m, s) => {
        m.visible = true; const sg = s ? 1 : -1, fallU = prog(t, pagT + 0.18, pagT + 1.1);
        m.position.set(bx + sg * (0.08 + 0.25 * spread + 0.15 * fallU), 1.12 - 1.0 * fallU * fallU, 0.9 + 0.05 * s);
        m.rotation.set(0, 0, sg * (0.6 * spread + 2.2 * fallU));
      });
    });
    k.glyphAt(nope2, tmp3.set(SX - 2.55, 1.6, 0.6), 0, 0.25, popIn(t, pagT + 0.1, c[10]), 0.1 * Math.sin(t * 6));
  } else torn.flat().forEach(m => { m.visible = false; });
}

function poseArchivo(t) {
  // libro: la hoja que se da vuelta, la nube y la lluvia
  flipper.rotation.z = PI * Math.min(1, back(lin(t, c[10] + 0.35, c[10] + 0.85))) * 0.98; flipper.visible = t < c[10] + 0.8;
  const rs = inF(t) ? back(lin(t, sigT, sigT + 0.3)) * (1 - prog(t, quiT, quiT + 0.25)) : 0;
  S(rain, rs); rain.position.x = AX - 1.1 + 0.05 * Math.sin(t * 1.5);
  drops.forEach((m, i) => { const u = (t * 1.4 + i / 8) % 1; m.visible = rs > 0.5; m.position.set(AX - 1.45 + (i * 0.11) % 0.75, 2.05 - 1.0 * u, 0.15 + 0.05 * (i % 3)); });
  lampGlow.visible = true; lampGlow.scale.setScalar(0.5 + 0.03 * Math.sin(t * 7));
  docs.forEach(d => { d.visible = false; }); magn.visible = false;
  if (!inF(t)) return;
  if (t > quiT - 0.05 && t < quiT + 0.8) poof(t, quiT, AX - 1.1, 0.15, -1, 2.1);
  if (t < c[11]) return;
  // la historiadora
  const qx = AX + 0.8, qz = -0.5, arr = c[11] + 1.1;
  let p;
  if (t < arr + 0.1) p = { ...go(t, c[11], arr, AX + 2.9, qx, 0.46), z: qz };
  else {
    const lens = win(t, archT - 0.2, quiT - 0.1, 0.2);
    p = { x: qx, z: qz, face: lerp(-PI / 2, -0.1, prog(t, arr, arr + 0.3)), squash: settle(t, arr) * breathe(t, 7) * settle(t, quiT + 0.1, 0.1), y: hop(t, quiT + 0.05, 0.16),
      look: t < archT ? cam(qx) : t < quiT ? V(AX + 0.4, 1.0, 0.2) : cam(qx),
      ...moodAt(t, [[0, 'neutral'], [goldT, 'happy'], [archT, 'sly'], [quiT, 'surprised'], [quiT + 0.35, 'happy']]) };
    p.handR = lens > 0.01 ? V(qx - 0.25, 1.15, qz + 0.55) : talk(t, qx, qz, 1); p.wR = lens > 0.01 ? lens : 0.6;
    p.handL = talk(t, qx, qz, -1); p.wL = 0.5;
    if (t >= quiT + 0.2) { p.handL = V(qx - 0.25, 1.65, qz + 0.3); p.wL = win(t, quiT + 0.2, END + 1, 0.15); }
  }
  P(Q, p, t, 7); Q.head.getWorldPosition(hd.Q);
  magn.visible = true; Q.hand(1, tmp); magn.position.copy(tmp).add(tmp3.set(0, 0.02, 0.03)); magn.rotation.set(0, 0, 0.5 + 0.1 * Math.sin(t * 3));
  // documentos que revisa y salen sin quiebra
  docs.forEach((d, i) => {
    const t0 = archT - 0.1 + i * 0.32, u = prog(t, t0, t0 + 0.55);
    d.visible = t >= t0; if (!d.visible) return;
    const tx = AX - 0.45 + i * 0.22, ty = 1.35 + 0.18 * (i % 2);
    d.position.set(lerp(AX + 0.4, tx, u), lerp(0.98, ty, u) + 0.25 * Math.sin(PI * u) + 0.03 * Math.sin(t * 3 + i), lerp(0.15, 0.25, u));
    d.rotation.set(0, 0, (1 - u) * 3 + 0.12 * Math.sin(t * 2 + i)); d.scale.setScalar(1);
    k.glyphAt(oks[i], d.position, 0.08, 0.02, popIn(t, quiT + 0.05 + i * 0.12, c[12]), 0);
  });
}

// ---------- cámara ----------
k.shots([
  // 0-10 s: cada ~1-2 s una imagen nueva. f0 (canal): balanza con la flor y la casa; f1: el tulipán rayado; f2: nadie sabe; f3: el otomano
  { t: 0, pos: [CX + 0.05, 0.9, 6.6], look: [CX, 1.55, 0.45] },
  { t: florT + 0.55, pos: [CX + 0.35, 1.3, 3.6], look: [CX + 0.8, 1.25, 0.45] },
  { t: casa0 - 0.25, pos: [CX, 1.1, 10.8], look: [CX, 1.5, 0.45] },
  { t: c[1], pos: [FX + 0.2, 1.6, 9.2], look: [FX + 0.2, 1.2, -0.1], cut: true },
  { t: c[1] + 1.0, pos: [FX + 0.2, 1.55, 3.0], look: [FX + 0.2, 1.4, -0.2] },
  { t: rayT - 0.15, pos: [FX + 0.2, 1.5, 1.45], look: [FX + 0.2, 1.5, -0.2] },
  { t: c[2], pos: [FX - 0.8, 1.35, 4.7], look: [FX - 0.75, 1.2, 0.55] },
  { t: salT - 0.2, pos: [FX - 0.45, 1.55, 5.4], look: [FX - 0.4, 1.0, 0.5] },
  { t: c[3], pos: [FX - 2.6, 1.9, 8.0], look: [FX - 2.4, 1.1, -0.8] },
  { t: otoT - 0.25, pos: [FX - 1.95, 1.55, 3.5], look: [FX - 1.95, 1.4, 0.5] },
  { t: holT - 0.1, pos: [FX - 0.3, 2.8, 9.8], look: [FX - 0.3, 0.7, -2.5] },
  { t: lujoT - 0.15, pos: [FX + 0.7, 1.5, 4.6], look: [FX + 0.7, 1.35, 0.0] },
  { t: hoyT - 0.15, pos: [FX + 0.15, 1.5, 2.6], look: [FX + 0.12, 1.42, -0.15] },
  { t: virT - 0.3, pos: [FX + 0.2, 1.5, 2.9], look: [FX + 0.2, 1.4, -0.2] },
  { t: c[4] + 0.05, pos: [FX + 0.9, 1.8, 6.6], look: [FX + 0.9, 1.0, 0.2] },
  { t: c[4] + 1.15, pos: [FX + 2.65, 1.6, 5.2], look: [FX + 2.65, 0.95, 0.3], glide: true },
  { t: bajoT - 0.15, pos: [FX + 2.65, 0.55, 2.0], look: [FX + 2.65, 0.3, 0.55] },
  { t: papT - 0.55, pos: [FX + 2.65, 1.5, 4.4], look: [FX + 2.65, 1.1, 0.4] },
  { t: c[5], pos: [TX, 2.0, 7.4], look: [TX, 1.35, -0.8], cut: true },
  { t: tabT - 0.1, pos: [TX - 1.2, 1.6, 3.9], look: [TX - 1.1, 1.35, -0.4] },
  { t: contT - 0.1, pos: [TX + 0.9, 1.65, 4.1], look: [TX + 0.8, 1.3, -0.4] },
  { t: manoT - 0.1, pos: [TX, 1.75, 5.4], look: [TX, 1.3, -0.5] },
  { t: c[6], pos: [TX, 1.8, 3.6], look: [TX, 1.75, -0.8] },
  { t: razT - 0.1, pos: [TX, 2.2, 6.4], look: [TX, 1.35, -0.5] },
  { t: sempT - 0.1, pos: [TX + 0.15, 2.0, 1.6], look: [TX + 0.15, 2.0, -0.75] },
  { t: diezT - 0.15, pos: [TX, 2.1, 6.6], look: [TX, 1.35, -0.5] },
  { t: c[7], pos: [SOLD, 2.2, 8.4], look: [SOLD, 1.8, -0.8], cut: true },
  { t: compT - 0.2, pos: [SOLD, 1.5, 3.7], look: [SOLD, 1.25, 0.35] },
  { t: casaT + 0.1, pos: [SOLD + 0.6, 1.6, 2.9], look: [SOLD + 0.65, 1.55, 0.35] },
  { t: canT - 0.2, pos: [SOLD - 1.1, 2.5, 8.0], look: [SOLD - 0.7, 2.0, -1.5] },
  { t: c[8], pos: [SX, 2.3, 8.6], look: [SX, 1.4, -1.6], cut: true },
  { t: subT - 0.15, pos: [SX, 1.75, 2.3], look: [SX, 1.55, -1.7] },
  { t: nadT - 0.1, pos: [SX - 0.2, 1.25, 5.6], look: [SX - 0.2, 0.6, -0.5] },
  { t: comprT - 0.05, pos: [SX, 1.65, 2.0], look: [SX, 1.6, -1.8] },
  { t: c[9], pos: [CHX, 2.0, 1.4], look: [CHX, 2.0, -2.9] },
  { t: despT + 0.45, pos: [CHX, 1.85, 0.6], look: [CHX, 1.7, -2.9] },
  { t: cpdT - 0.2, pos: [SX - 2.5, 1.55, 3.8], look: [SX - 2.5, 1.35, 0.4] },
  { t: pagT + 0.3, pos: [SX - 2.6, 1.9, 6.2], look: [SX - 3.0, 1.2, -0.5] },
  { t: c[10], pos: [AX - 1.1, 1.85, 4.6], look: [AX - 1.1, 1.4, -0.2], cut: true },
  { t: ruinT - 0.6, pos: [AX - 1.1, 1.55, 2.4], look: [AX - 1.1, 1.2, 0.05] },
  { t: c[11], pos: [AX + 0.4, 1.9, 6.6], look: [AX + 0.5, 1.3, -0.5] },
  { t: goldT - 0.1, pos: [AX + 0.8, 1.6, 2.9], look: [AX + 0.8, 1.45, -0.5] },
  { t: archT - 0.1, pos: [AX + 0.4, 1.4, 2.6], look: [AX + 0.4, 1.25, -0.2] },
  { t: quiT - 0.3, pos: [AX - 0.2, 1.85, 6.2], look: [AX - 0.2, 1.4, -0.4] },
  { t: c[12], pos: [FX - 0.5, 1.8, 6.6], look: [FX - 0.5, 1.4, -0.3], cut: true },
  { t: locT + 0.5, pos: [FX - 0.3, 2.4, 9.6], look: [FX - 0.3, 2.0, -0.3] },
  { t: exaT - 0.1, pos: [FX - 0.35, 1.55, 5.6], look: [FX - 0.35, 1.35, 0.0] },
]);

// ---------- carteles ----------
const above = v => () => tmp3.copy(v).setY(v.y + 0.4);
tag({ text: 'Holanda, 1637', big: true, off: [540, 250], from: -1, to: casa0 - 0.1 });
tag({ text: '1 flor', at: () => hd.pt, off: [150, -300], from: florT + 0.15, to: c[1] });
tag({ text: '1 casa', at: () => tmp2.set(CX - 0.82, 1.0, 0.45), off: [-120, -320], from: florT + 0.55, to: c[1] });
tag({ text: '¡Lo mismo!', big: true, off: BIG, from: casa0, to: c[1] + 0.55 });
tag({ text: 'Comerciante otomano', at: above(hd.T), off: [160, -300], from: otoT - 0.2, to: holT });
tag({ text: 'Un lujo', big: true, off: BIG, from: lujoT, to: hoyT - 0.1 });
tag({ text: 'Pétalos rayados', big: true, off: BIG, from: rayT - 0.5, to: c[2] - 0.05 });
tag({ text: 'Un virus', at: () => hd.vir, off: [-160, -250], from: virT, to: c[4] });
tag({ text: '¿Por qué?', big: true, off: [540, 230], from: nad1T + 0.1, to: c[3] - 0.1 });
tag({ text: 'Bajo tierra', big: true, off: BIG, from: bajoT, to: papT - 0.2 });
tag({ text: 'Contrato', at: () => fieldPaper.position, off: [-160, -260], from: papT - 0.1, to: c[5] });
tag({ text: 'Tabernas', big: true, off: BIG, from: tabT, to: contT - 0.1 });
tag({ text: 'De mano en mano', big: true, off: BIG, from: manoT - 0.3, to: c6 });
tag({ text: 'Semper Augustus', at: () => hd.star, off: [-200, -260], from: sempT, to: diezT });
tag({ text: '10.000 florines', big: true, off: BIG, from: diezT, to: c[7] });
tag({ text: 'Una casa', big: true, off: [540, 330], from: casaT - 0.1, to: c[8] });
tag({ text: 'sobre un canal', big: true, off: [540, 430], from: canT - 0.1, to: c[8] });
tag({ text: 'Febrero de 1637', big: true, off: BIG, from: febT, to: subT - 0.1 });
tag({ text: 'Subasta en Haarlem', big: true, off: BIG, from: subT, to: nadT - 0.1 });
tag({ text: 'Nadie compra', big: true, off: BIG, from: nadT, to: c[9] });
tag({ text: '¡Se desploman!', big: true, off: [540, 330], from: despT + 0.1, to: cpdT - 0.2 });
tag({ text: 'Compradores', at: () => tmp2.set(SX - 2.55, 2.0, 0.5), off: [0, -200], from: cpdT - 0.1, to: pagT });
tag({ text: 'No pagan', big: true, off: BIG, from: pagT, to: c[10] });
tag({ text: 'Durante siglos', big: true, off: BIG, from: sigT, to: ruinT - 0.2 });
tag({ text: 'Charles Mackay, 1841', at: () => tmp2.set(AX - 1.1, 1.1, 0.1), off: [0, 330], from: sigT + 0.3, to: c[11] });
tag({ text: '¿Ruina total?', big: true, off: BIG, from: ruinT - 0.1, to: c[11] });
tag({ text: 'Anne Goldgar, historiadora', at: above(hd.Q), off: [-150, -300], from: goldT - 0.1, to: archT + 0.4 });
tag({ text: '¿Quiebras?', big: true, off: [540, 330], from: quiT - 0.1, to: c[12] });
tag({ text: 'Casi ninguna', big: true, off: [540, 430], from: quiT + 0.3, to: c[12] });
tag({ text: 'La gran locura', big: true, off: BIG, from: locT, to: exaT - 0.1 });
tag({ text: 'Una gran', big: true, off: [540, 330], from: exaT - 0.05, to: END + 1 });
tag({ text: 'exageración', big: true, off: [540, 430], from: exaT + 0.15, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
sfx(casa0, 'riser_to', 1); sfx(casa0, 'boom', 0.45); sfx(casa0 + 0.05, 'clang', 0.4);
sfx(c[3] + 1.8, 'thud', 0.5);
sfx(virT, 'pop', 0.6);
sfx(papT, 'tap', 0.6); sfx(papT + 0.4, 'clang', 0.35);
sfx(pasT, 'riser_to', 1); sfx(diezT, 'boom', 0.5);          // impacto: el riser termina justo cuando arranca la voz
sfx(losT, 'riser_to', 1);                                    // impacto: "Los precios se desploman"
sfx(diezT + 0.5, 'clang', 0.6);
sfx(compT + 0.4, 'tap', 0.6);
sfx(subT, 'thud', 0.8); sfx(harT + 0.05, 'thud', 0.6);
sfx(nadT, 'roll', 0.5);
sfx(despT, 'boom', 0.75); sfx(despT + 0.42, 'thud', 0.6);
sfx(pagT + 0.05, 'hiss', 0.4);
sfx(c[10] + 0.4, 'puff', 0.4);
sfx(quiT, 'riser_to', 1); sfx(quiT, 'boom', 0.45);
sfx(exaT, 'puff', 0.8);

// ---------- cuadro ----------
k.follow(t => inA(t) ? hd.pt : inB(t) ? (t < c[3] ? hd.ht : t < virT - 0.3 ? hd.T : t < c[4] ? hd.ht : hd.G) : inC(t) ? hd.M : inD(t) ? hd.star : inE(t) ? (t < c[9] ? hd.U : hd.m1) : inF(t) ? (t < c[11] ? tmp3.set(AX - 1.1, 1.3, 0) : hd.Q) : hd.ht);
k.run(t => {
  CAST.forEach(tn => { tn.root.visible = false; });
  coins.forEach(m => { m.visible = false; });
  poseTaberna(t); poseCanal(t); poseCampo(t); poseSubasta(t); poseArchivo(t);
  if (inC(t)) poseTaberna(t);
  if (inD(t)) poseCanal(t);
  for (const m of mills) m.sails.rotation.z = -t * 1.1 + m.ph;
  waterMaps.forEach((m, i) => { m.offset.set(t * 0.02 * (i + 1), t * 0.03); });
});
