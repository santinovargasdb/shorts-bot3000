// Episodio (misterios): el Vuelo 19 (5-dic-1945): cinco Avenger de la Marina se pierden sobre el mar, el hidroavión que sale a buscarlos también.
// Decorados lado a lado en x:
//   0 FORMACIÓN (cinco Avenger sobre el mar al atardecer)   40 CABINA (el líder y la brújula)   80 TORRE (radio, tablero, mapa)
//   120 HIDROAVIÓN (Mariner en el muelle)                    160 PETROLERO (marinero que ve las llamas)
// Lista de tomas (una cada 1,5-2 s) al pie, en k.shots.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { gradientTex } from '/lib/kit.js';
import { block } from '/lib/toon.js';
import { picture } from '/lib/decor.js';

const GOLD = [[0, '#4f4a98'], [0.36, '#ee7c5a'], [1, '#ffd48c']];
const DUSKS = [[0, '#161a4a'], [0.42, '#7d3563'], [1, '#ee6a3a']];
const k = await setup('vuelo19', { sky: GOLD, light: { ambient: 1.5, sun: 1.15 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xffd9a8);
const SKY_G = scene.background, SKY_D = gradientTex(DUSKS);
const SX = 0, CX = 40, TX = 80, MX = 120, BX = 160;

// ---------------- tiempos ----------------
const T = {
  mar: at('mar', 0), bruj: at('brujula', 0),
  desap: at('desaparecieron', c[1]), catorce: at('catorce', c[1]),
  seguro: at('seguro', c[2]),
  entren: at('entrenamiento', c[3]), radio: at('radio', c[3]), dice: at('dice', c[3]), dos: at('dos', c[3]), fallaron: at('fallaron', c[3]),
  cayos: at('cayos', c[4]), pero: at('pero', c[4] + 1), otras: at('otras', c[4]), abierto: at('abierto', c[4]),
  atard: at('atardece', c[5]), planea: at('planea', c[5]), agua: at('agua', c[5]), diez: at('diez', c[5]), galones: at('galones', c[5]),
  peor: at('peor', c[6]),
  hidro: at('hidroavion', c[7]), trece: at('trece', c[7]), tambien: at('tambien', c[7]), desap2: at('desaparece', c[7]),
  petro: at('petrolero', c[8]), llamas: at('llamas', c[8]), explo: at('exploto', c[8]), pleno: at('pleno', c[8]),
  resto: at('resto', c[9]), confirm: at('confirmado', c[9]),
  triang: at('triangulo', c[10]), bermu: at('bermudas', c[10]),
  acept: at('aceptada', c[11]), desor: at('desorientaron', c[11]), sin: at('sin', c[11]), combus: at('combustible', c[11]),
  fuentes: at('fuentes', c[12]), barcos: at('barcos', c[12]), transit: at('transitadas', c[12]),
  sigu: at('siguieron', c[13]), bruj2: at('brujula', c[13]), nunca: at('nunca', c[13]), lleg: at('llegaron', c[13]),
};
// cortes de decorado
const C1 = 2.6, C2 = 6.0, C3 = T.pero - 0.02, C4 = T.agua + 0.2, C5 = c[7], C6 = c[8], C7 = c[9], C8 = c[13];
const inR = (t, a, b) => t >= a && t < b;
const sceneOf = t => t < C1 ? 'C' : t < C2 ? 'S' : t < C3 ? 'C' : t < C4 ? 'S' : t < C5 ? 'C' : t < C6 ? 'M' : t < C7 ? 'B' : t < C8 ? 'T' : 'C';
const DUSK_FROM = T.atard;                                   // desde "atardece" todo es crepúsculo

// ---------------- utilidades ----------------
const hv = V(0, 0, 0), hv2 = V(0, 0, 0), tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { cv, t }; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const glowTex = cvTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }).t;
function glowMesh(color, size, op = 0.6) { return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); }
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
function rod(parent, a, b, r, color) {
  const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), flat(color));
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); parent.add(m); return m;
}
function headset(toon, color = 0x4a4636) {
  const g = new THREE.Group(); toon.head.add(g);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.026, 6, 26, PI), flat(color)); g.add(band);
  for (const s of [-1, 1]) { const cup = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), flat(color)), 0.012); cup.scale.set(0.6, 1, 1); cup.position.set(s * 0.325, -0.02, 0); g.add(cup); }
}
const G = (m, pos, dx, dy, kk, spin = 0) => { if (kk > 0.01) k.glyphAt(m, pos, dx, dy, kk, spin); };
const qM = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.42));
const bang = k.glyph('!', '#ffd23a', 0.5), bang2 = k.glyph('!', '#ffd23a', 0.5);
const ALLG = [...qM, bang, bang2];
const ease = u => u * u * (3 - 2 * u);
/** Chispitas chicas que salen hacia afuera cuando algo se esfuma (nada de bolas grandes). */
function makeBurst(n = 7) {
  const pool = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff3d0, transparent: true })); m.visible = false; scene.add(m); return m; });
  return (t, t0, x, y, z, on = true, sz = 1) => { const u = (t - t0) / 0.6;
    pool.forEach((m, i) => { m.visible = on && u > 0 && u < 1; if (!m.visible) return; const a = i * 2.4; m.position.set(x + Math.cos(a) * 0.45 * sz * u * (1 + (i % 2) * 0.4), y + Math.sin(a) * 0.45 * sz * u, z + 0.25); m.scale.setScalar(sz * (1 - u) + 0.01); m.material.opacity = 1 - u; }); };
}
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
function seaTex(pal, rep = [10, 8]) {
  const s = cvTex(512, 512, (g, W) => { g.fillStyle = pal[0]; g.fillRect(0, 0, W, W); for (let i = 0; i < 170; i++) { g.fillStyle = pal[1 + (i % (pal.length - 1))]; g.fillRect(rnd() * W, rnd() * W, 18 + rnd() * 40, 3 + rnd() * 3); } });
  s.t.wrapS = s.t.wrapT = THREE.RepeatWrapping; s.t.repeat.set(rep[0], rep[1]); return s.t;
}
const SEA_G = seaTex(['#1f5a86', '#2a6f9c', '#2a6f9c', '#f2a35a', '#ffd08a']);
const SEA_D = seaTex(['#10294f', '#1b3d6e', '#1b3d6e', '#b4503f', '#e8864a']);

// ---------------- los aviones (Avenger, miran a +x) ----------------
function makeAvenger(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g);
  const m = new THREE.Group(); m.scale.setScalar(s); g.add(m);
  const NAVY = 0x2f4f86, NAVY2 = 0x263f70, WH = 0xf0efe8;
  const fus = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 2.0, 6, 18), flat(NAVY)), 0.03); fus.rotation.z = PI / 2; m.add(fus);
  const band = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 1.06), flat(WH)); band.position.set(-0.1, -0.3, 0); m.add(band);
  const cowl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.55, 0.5, 18), flat(0x3a3f4d)), 0.025); cowl.rotation.z = PI / 2; cowl.position.x = 1.5; m.add(cowl);
  const spin = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), flat(0xe0b030)), 0.02); spin.position.x = 1.82; m.add(spin);
  const wing = outlined(new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 5.2), flat(NAVY2)), 0.03); wing.position.set(0.15, 0.02, 0); m.add(wing);
  for (const z of [-1, 1]) { const tip = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.125, 0.4), flat(WH)); tip.position.set(0.15, 0.02, z * 2.4); m.add(tip); }
  for (const z of [-1, 1]) { const r1 = new THREE.Mesh(new THREE.CircleGeometry(0.27, 18), basic(WH)); r1.position.set(-0.4, 0.05, z * 0.535); if (z < 0) r1.rotation.y = PI; m.add(r1);
    const r2 = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), basic(0x2447a0)); r2.position.set(-0.4, 0.05, z * 0.54); if (z < 0) r2.rotation.y = PI; m.add(r2); }
  const can = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 10), flat(0xa7dbf0)), 0.025); can.scale.set(1.5, 0.85, 0.95); can.position.set(0.15, 0.6, 0); m.add(can);
  const hump = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), flat(NAVY)), 0.025); hump.scale.set(1.4, 0.6, 0.9); hump.position.set(-0.75, 0.55, 0); m.add(hump);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), flat(0xf2c9a4)); head.position.set(0.3, 0.7, 0); m.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8, 0, PI * 2, 0, PI / 2), flat(0x6a4a2a)); cap.position.set(0.3, 0.72, 0); m.add(cap);
  const fin = outlined(new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-1.1, 0.3), new THREE.Vector2(-1.75, 0.3), new THREE.Vector2(-1.6, 1.25), new THREE.Vector2(-1.3, 1.25)]), { depth: 0.07, bevelEnabled: false }), flat(NAVY)), 0.03); fin.position.z = -0.035; m.add(fin);
  const stab = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.07, 2.1), flat(NAVY2)), 0.025); stab.position.set(-1.5, 0.28, 0); m.add(stab);
  const prop = new THREE.Group(); prop.position.x = 1.95; m.add(prop);
  const bl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.5, 0.12), flat(0x23262d)); prop.add(bl);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 })); disc.rotation.y = PI / 2; prop.add(disc);
  return { g, m, prop };
}
// formación en V (x, y, z); los dos de atrás más lejos. El de índice 0 es el líder.
const FORM = [[1.0, 3.5, 0.0], [-0.3, 3.8, -1.3], [-0.3, 3.15, 1.3], [-1.6, 4.1, -2.6], [-1.6, 2.85, 2.6]];
const planes = FORM.map(() => makeAvenger(scene, 0.36));
const VAN = [T.desap + 0.9, T.desap + 0.6, T.desap + 0.3, T.desap + 0.0, T.desap + 1.2];      // el líder se esfuma último... salvo el 4º, que va primero
VAN[0] = T.desap + 1.3;
const puffPl = FORM.map(() => makeBurst());

// ---------------- FORMACIÓN (x = 0) ----------------
{
  const sun = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), basic(0xfff0b8)); sun.position.set(SX - 5, 4.2, -42); scene.add(sun); scene.userData.sun = sun;
  const sg = glowMesh(0xffc070, 12, 0.32); sg.position.set(SX - 5, 4.2, -41.9); scene.add(sg); scene.userData.sg = sg;
  for (const [x, y, z, s] of [[-12, 8, -30, 2.2], [9, 11, -34, 2.6], [-3, 14, -36, 2], [16, 6, -30, 1.8]]) k.cloud(SX + x, y, z, s);
}
const seaS = new THREE.Mesh(new THREE.PlaneGeometry(90, 150), new THREE.MeshBasicMaterial({ map: SEA_G })); seaS.rotation.x = -PI / 2; seaS.position.set(SX, 0, -50); scene.add(seaS);
const glitter = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4 - i * 0.07, 0.14 + i * 0.014), new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0.5 })); m.rotation.x = -PI / 2; m.position.set(SX - 5 + (i % 2 ? 0.7 : -0.6) * (i * 0.08), 0.02, -41 + i * 2.9); scene.add(m); return m; });
function makeIsland(x, z, s) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const sand = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), basic(0xf0dca0)); sand.rotation.x = -PI / 2; sand.scale.y = 0.5; sand.position.y = 0.03; g.add(sand);
  const hill = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI / 2), flat(0x4a9a58)), 0.025); hill.scale.set(1.8, 0.55, 0.9); g.add(hill);
  for (const [px, pz, h] of [[-0.8, 0.1, 1.2], [0.3, -0.2, 1.5], [1.0, 0.2, 1.1]]) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, h, 6), flat(0x7a5a3a)); tr.position.set(px, 0.3 + h / 2, pz); tr.rotation.z = 0.12; g.add(tr);
    for (let i = 0; i < 4; i++) { const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), flat(0x2f7a4a)), 0.012); lf.scale.set(1.6, 0.3, 0.6); lf.position.set(px + Math.cos(i * 1.57) * 0.22, 0.3 + h + 0.02, pz + Math.sin(i * 1.57) * 0.22); lf.rotation.y = -i * 1.57; g.add(lf); }
  }
  return g;
}
const islands = [[0, -5.2, 1], [5.5, -8, 1.2], [10, -5, 0.9], [15.5, -9, 1.1]].map(([dx, z, s]) => { const g = makeIsland(0, z, s); g.userData.dx = dx; return g; });

// ---------------- CABINA (x = 40) ----------------
function skyTex(dusk) {
  return cvTex(1024, 1024, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H * 0.66);
    if (dusk) { gr.addColorStop(0, '#161a4a'); gr.addColorStop(0.55, '#7d3563'); gr.addColorStop(1, '#ee6a3a'); } else { gr.addColorStop(0, '#4f4a98'); gr.addColorStop(0.5, '#ee7c5a'); gr.addColorStop(1, '#ffd48c'); }
    g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.66);
    g.fillStyle = dusk ? '#10294f' : '#1f5a86'; g.fillRect(0, H * 0.66, W, H * 0.34);
    for (let i = 0; i < 110; i++) { g.fillStyle = i % 3 ? (dusk ? '#1b3d6e' : '#2a6f9c') : (dusk ? '#e8864a' : '#ffd08a'); g.fillRect(rnd() * W, H * 0.67 + rnd() * H * 0.32, 20 + rnd() * 50, 3 + rnd() * 3); }
    g.fillStyle = dusk ? '#ee8a4a' : '#fff0b8'; g.beginPath(); g.arc(W * (dusk ? 0.3 : 0.3), H * (dusk ? 0.64 : 0.57), dusk ? 62 : 54, 0, 7); g.fill();
    if (!dusk) { g.fillStyle = '#3f8a52'; for (const [x, w] of [[0.62, 70], [0.72, 46], [0.78, 90]]) { g.beginPath(); g.ellipse(W * x, H * 0.663, w, 10, 0, PI, 0); g.fill(); } }
  }).t;
}
const WSKY_G = skyTex(false), WSKY_D = skyTex(true);
const skyG = new THREE.Group(); skyG.position.set(CX, 4.2, -6); scene.add(skyG);
const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), new THREE.MeshBasicMaterial({ map: WSKY_G })); skyG.add(wMesh);
const cabDark = 0x2a2d36, cabMid = 0x3a3f4d;
block(scene, cabDark, CX - 3.7, CX - 3.15, 0, 6, -1.0, -1.4, 0.02); block(scene, cabDark, CX + 3.15, CX + 3.7, 0, 6, -1.0, -1.4, 0.02);
block(scene, cabDark, CX - 3.7, CX + 3.7, 4.3, 5.0, -0.9, -1.4, 0.02); block(scene, 0x1b1d26, CX - 9, CX - 3.7, 0, 9, 0.5, -1.4, 0.02); block(scene, 0x1b1d26, CX + 3.7, CX + 9, 0, 9, 0.5, -1.4, 0.02);
block(scene, 0x181b24, CX - 9, CX + 9, 0, 0.05, 6, -5, 0.01);
block(scene, cabMid, CX - 3.7, CX + 3.7, 0, 0.72, 1.0, -0.9, 0.025); block(scene, 0x1b1d26, CX - 3.7, CX + 3.7, 0.72, 0.8, 1.0, 0.2, 0.02);
picture(scene, 5.2, 0.62, CX, 0.36, 1.02, (g, W, H) => {
  g.fillStyle = '#2c3240'; g.fillRect(0, 0, W, H);
  [[0.1, 0.5, 0.17], [0.24, 0.5, 0.14], [0.76, 0.5, 0.14], [0.9, 0.5, 0.17]].forEach(([x, y, r]) => { g.fillStyle = '#0d0f16'; g.beginPath(); g.arc(W * x, H * y, H * r * 1.6, 0, 7); g.fill(); g.strokeStyle = '#aab8d8'; g.lineWidth = 6; g.stroke();
    g.strokeStyle = '#e9eef8'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = PI * 0.8 + i * (PI * 1.4 / 8); g.beginPath(); g.moveTo(W * x + Math.cos(a) * H * r * 1.2, H * y + Math.sin(a) * H * r * 1.2); g.lineTo(W * x + Math.cos(a) * H * r * 1.5, H * y + Math.sin(a) * H * r * 1.5); g.stroke(); } });
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(2, 2, W - 4, H - 4); }, 1024);
// brújula grande al centro, medidor de combustible a la izquierda (cada uno con su caja delante del tablero)
function gauge(x, y, r, paintFace, needleColor) {
  const g = new THREE.Group(); g.position.set(x, y, 1.04); scene.add(g);
  const face = new THREE.Mesh(new THREE.CircleGeometry(r, 36), new THREE.MeshBasicMaterial({ map: cvTex(256, 256, paintFace).t })); g.add(face);
  const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.12, 8, 36), flat(0xb48a3a)), 0.02); ring.position.z = 0.01; g.add(ring);
  const nd = new THREE.Group(); nd.position.z = 0.03; g.add(nd);
  const a = new THREE.Mesh(new THREE.BoxGeometry(r * 0.1, r * 0.8, 0.01), basic(needleColor)); a.position.y = r * 0.4; nd.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(r * 0.1, r * 0.6, 0.01), basic(0xf4f1e8)); b.position.y = -r * 0.3; nd.add(b);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(r * 0.1, 12), basic(0x15171c)); hub.position.z = 0.012; nd.add(hub);
  return { g, nd };
}
const compass = gauge(CX, 0.6, 0.38, (g, W) => {
  g.fillStyle = '#f3ecd2'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 4; for (let i = 0; i < 36; i++) { const a = i * PI / 18, r1 = i % 9 === 0 ? 92 : 108; g.beginPath(); g.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1); g.lineTo(128 + Math.cos(a) * 120, 128 + Math.sin(a) * 120); g.stroke(); }
  g.fillStyle = '#1e1428'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', 128, 48); g.fillText('S', 128, 208); g.fillText('E', 208, 128); g.fillText('O', 48, 128);
}, 0xd23c3c);
const fuelG = gauge(CX - 1.3, 0.58, 0.3, (g) => {
  g.fillStyle = '#f3ecd2'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.strokeStyle = '#d23c3c'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 96, PI * 0.05, PI * 0.3); g.stroke();
  g.fillStyle = '#1e1428'; g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('F', 128, 40); g.fillText('E', 128, 214); g.font = '800 26px Montserrat'; g.fillText('COMB.', 128, 100);
}, 0xd23c3c);
const mic = new THREE.Group(); scene.add(mic); block(mic, 0x15171c, -0.04, 0.04, -0.09, 0.09, 0.03, -0.03, 0.01); block(mic, 0x6a6e76, -0.03, 0.03, 0.09, 0.13, 0.025, -0.025, 0.008);
const radio = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 32), new THREE.MeshBasicMaterial({ color: 0xffe9c0, transparent: true, opacity: 0.6, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
// los otros cuatro aviones por el parabrisas (miran a -z)
const CPL = [[CX - 1.3, 2.3, -3.4, 0.3], [CX + 1.3, 2.55, -3.7, 0.28], [CX - 2.5, 3.3, -5.2, 0.3], [CX + 2.5, 3.0, -5.6, 0.3]].map(([x, y, z, s]) => { const a = makeAvenger(scene, s); a.g.rotation.y = PI / 2 + 0.12; a.g.position.set(x, y, z); a.g.userData = { x, y, z, s }; return a; });
const CPV = [T.nunca - 0.2, T.nunca + 0.05, T.nunca + 0.3, T.nunca + 0.55];
const puffCP = CPL.map(() => makeBurst());
const camera0 = k.camera.position;

// ---------------- TORRE (x = 80) ----------------
const TZ = -2.4;
picture(scene, 24, 8.4, TX, 4.2, TZ, (g, W, H) => { g.fillStyle = '#6d7260'; g.fillRect(0, 0, W, H); g.fillStyle = '#5c6152'; for (let x = 0; x < W; x += 160) g.fillRect(x, 0, 6, H); g.fillStyle = '#3d4234'; g.fillRect(0, H * 0.78, W, H * 0.22); }, 1500);
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.MeshBasicMaterial({ color: 0x4a4636 })); fl.rotation.x = -PI / 2; fl.position.set(TX, 0.004, 3); scene.add(fl); }
// tablero "VUELO 19" con los cinco avioncitos tachados
picture(scene, 2.5, 1.9, TX - 2.75, 2.95, TZ + 0.05, (g, W, H) => {
  g.fillStyle = '#2b3a2e'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f1e8'; g.font = '800 46px Montserrat'; g.textAlign = 'center'; g.fillText('VUELO 19', W / 2, 62);
  for (let i = 0; i < 5; i++) { const x = W * (0.14 + i * 0.18), y = H * 0.62; g.fillStyle = '#9fc3ea'; g.beginPath(); g.moveTo(x - 24, y + 14); g.lineTo(x + 24, y + 14); g.lineTo(x, y - 26); g.fill();
    g.strokeStyle = '#ff4a4a'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 24, y - 28); g.lineTo(x + 24, y + 28); g.moveTo(x + 24, y - 28); g.lineTo(x - 24, y + 28); g.stroke(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); }, 420);
// mapa del Atlántico: Florida, Bermudas, Puerto Rico, triángulo y dos zonas más de mucho tráfico con la misma cantidad de puntos
picture(scene, 2.5, 2.0, TX + 2.8, 2.75, TZ + 0.05, (g, W, H) => {
  g.fillStyle = '#3f78a8'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#7ab07a'; g.beginPath(); g.moveTo(0, H * 0.3); g.lineTo(W * 0.18, H * 0.34); g.lineTo(W * 0.24, H * 0.56); g.lineTo(W * 0.15, H * 0.78); g.lineTo(0, H * 0.7); g.fill();
  g.fillStyle = '#7ab07a'; g.beginPath(); g.arc(W * 0.8, H * 0.82, 14, 0, 7); g.fill();
  g.strokeStyle = '#ffd23a'; g.lineWidth = 7; g.setLineDash([16, 10]); g.beginPath(); g.moveTo(W * 0.24, H * 0.52); g.lineTo(W * 0.56, H * 0.14); g.lineTo(W * 0.8, H * 0.8); g.closePath(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.arc(W * 0.72, H * 0.3, 40, 0, 7); g.stroke(); g.beginPath(); g.arc(W * 0.38, H * 0.84, 40, 0, 7); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#d63c3c'; for (const [x, y] of [[0.42, 0.45], [0.5, 0.5], [0.6, 0.6], [0.7, 0.26], [0.74, 0.34], [0.69, 0.35], [0.34, 0.8], [0.4, 0.86], [0.43, 0.8]]) { g.beginPath(); g.arc(W * x, H * y, 8, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); }, 480);
// cartel del combustible en "E"
picture(scene, 1.05, 1.05, TX + 0.45, 2.9, TZ + 0.05, (g, W, H) => {
  g.fillStyle = '#f3ecd2'; g.fillRect(0, 0, W, H); g.fillStyle = '#d23c3c'; g.beginPath(); g.arc(W / 2, H * 0.55, W * 0.34, PI * 0.78, PI * 1.0); g.lineTo(W / 2, H * 0.55); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.arc(W / 2, H * 0.55, W * 0.34, PI, PI * 2); g.stroke();
  g.fillStyle = '#1e1428'; g.font = '800 54px Montserrat'; g.textAlign = 'center'; g.fillText('F', W * 0.78, H * 0.5); g.fillText('E', W * 0.2, H * 0.5); g.font = '800 30px Montserrat'; g.fillText('COMBUSTIBLE', W / 2, H * 0.9);
  g.lineWidth = 12; g.beginPath(); g.moveTo(W / 2, H * 0.55); g.lineTo(W * 0.24, H * 0.46); g.stroke(); g.strokeStyle = '#1e1428'; g.lineWidth = 16; g.strokeRect(0, 0, W, H); }, 300);
block(scene, 0x5a4a38, TX - 2.0, TX + 0.45, 0, 0.82, 1.0, -0.6, 0.02); block(scene, 0x7a6248, TX - 2.1, TX + 0.55, 0.82, 0.9, 1.1, -0.7, 0.02);
block(scene, 0x30343f, TX - 1.7, TX - 0.7, 0.9, 1.25, 0.2, -0.3, 0.02); block(scene, 0x3a4150, TX - 1.6, TX - 0.8, 1.25, 1.4, 0.15, -0.25, 0.015);
[-1.5, -1.2, -0.9].forEach((x, i) => { const kn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), flat(i % 2 ? 0xffd23a : 0xe9eef8)), 0.01); kn.rotation.x = PI / 2; kn.position.set(TX + x, 1.08, 0.22); scene.add(kn); });
const tmic = new THREE.Group(); tmic.position.set(TX - 0.05, 0.9, 0.55); scene.add(tmic); block(tmic, 0x15171c, -0.05, 0.05, 0, 0.22, 0.05, -0.05, 0.012); { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), flat(0x23262d)), 0.01); b.position.y = 0.26; tmic.add(b); }
{ const lg = new THREE.Group(); lg.position.set(TX + 0.25, 0.9, -0.2); scene.add(lg); rod(lg, V(0, 0, 0), V(0.1, 0.5, 0), 0.02, 0x23262d); const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.2, 12, 1, true), flat(0x2f6b4f, { side: THREE.DoubleSide })), 0.012); cone.position.set(0.1, 0.6, 0); lg.add(cone); const gl = glowMesh(0xffd48a, 1.4, 0.45); gl.position.set(0.1, 0.45, 0.2); lg.add(gl); }
const opA = mk({ shirt: 0x6f8f6a, hair: 0x23262d, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 }); headset(opA, 0x23262d);
const opB = mk({ shirt: 0x2f4a8a, hair: 0x1b2440, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['collar', 'buttons', 'badge', 'belt'], trim: 0xf4f1e8 });

// ---------------- HIDROAVIÓN (x = 120) ----------------
const seaM = new THREE.Mesh(new THREE.PlaneGeometry(90, 150), new THREE.MeshBasicMaterial({ map: SEA_D })); seaM.rotation.x = -PI / 2; seaM.position.set(MX, 0, -50); scene.add(seaM);
{ const sun = new THREE.Mesh(new THREE.CircleGeometry(3.0, 36), basic(0xf08a4a)); sun.position.set(MX - 6, 1.0, -42); scene.add(sun); const sg = glowMesh(0xff9a5a, 10, 0.3); sg.position.set(MX - 6, 1.2, -41.9); scene.add(sg); }
k.cloud(MX + 7, 9, -34, 2.4); k.cloud(MX - 10, 11, -34, 2.2);
block(scene, 0x7a5a3a, MX - 4.2, MX - 0.3, 0, 0.45, 2.2, 0.4, 0.02); block(scene, 0x5a4026, MX - 4.2, MX - 0.3, 0.45, 0.5, 2.25, 0.35, 0.012);
for (const x of [-4.0, -2.2, -0.5]) block(scene, 0x3a2a18, MX + x, MX + x + 0.12, 0.5, 1.0, 2.15, 2.0, 0.01);
function makeMariner(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g);
  const m = new THREE.Group(); m.scale.setScalar(s); g.add(m);
  const GREY = 0xd5d9df, DK = 0x6b7a90, WH = 0xf0efe8;
  const hull = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 4.2, 6, 20), flat(GREY)), 0.03); hull.rotation.z = PI / 2; m.add(hull);
  const keel = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, 1.4), flat(DK)); keel.position.y = -0.7; m.add(keel);
  const pyl = outlined(new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.8), flat(GREY)), 0.025); pyl.position.set(0.2, 1.0, 0); m.add(pyl);
  const wing = outlined(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 9.2), flat(GREY)), 0.03); wing.position.set(0.2, 1.65, 0); m.add(wing);
  for (const z of [-1, 1]) { const tip = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.165, 0.5), flat(DK)); tip.position.set(0.2, 1.65, z * 4.35); m.add(tip);
    const fl = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.6, 4, 8), flat(WH)), 0.02); fl.rotation.z = PI / 2; fl.position.set(0.3, 1.25, z * 4.4); m.add(fl);
    const en = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.0, 12), flat(0x4a4f5c)), 0.025); en.rotation.z = PI / 2; en.position.set(0.9, 1.5, z * 2.2); m.add(en);
    const pr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.5, 0.12), flat(0x23262d)); pr.position.set(1.5, 1.5, z * 2.2); m.add(pr);
    const r1 = new THREE.Mesh(new THREE.CircleGeometry(0.34, 16), basic(WH)); r1.position.set(-0.8, 0.2, z * 0.86); if (z < 0) r1.rotation.y = PI; m.add(r1);
    const r2 = new THREE.Mesh(new THREE.CircleGeometry(0.19, 14), basic(0x2447a0)); r2.position.set(-0.8, 0.2, z * 0.865); if (z < 0) r2.rotation.y = PI; m.add(r2);
    const fin = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.3, 0.09), flat(DK)), 0.025); fin.position.set(-2.7, 1.0, z * 1.3); m.add(fin); }
  const stab = outlined(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 3.0), flat(GREY)), 0.025); stab.position.set(-2.6, 0.45, 0); m.add(stab);
  for (let i = 0; i < 5; i++) for (const z of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.13, 10), basic(0x1b2a4a)); w.position.set(-0.4 + i * 0.5, 0.35, z * 0.86); if (z < 0) w.rotation.y = PI; m.add(w); }
  const tur = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), flat(0xa7dbf0)), 0.025); tur.scale.set(1, 0.8, 0.9); tur.position.set(2.3, 0.45, 0); m.add(tur);
  const props = [];
  for (const z of [-1, 1]) { const p = new THREE.Group(); p.position.set(1.5, 1.5, z * 2.2); m.add(p); const bl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.5, 0.12), flat(0x23262d)); p.add(bl); props.push(p); }
  return { g, m, props };
}
const mariner = makeMariner(scene, 0.55);
const wakeM = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })); m.rotation.x = -PI / 2; m.visible = false; scene.add(m); return m; });
const puffM = makeBurst(9);
const crew = [
  mk({ shirt: 0x8a8a5a, hair: 0x3a2a1e, detail: ['collar', 'belt'], trim: 0xf4f1e8 }), mk({ shirt: 0x7a8a5a, hair: 0xc9a03a, detail: ['collar', 'buttons'] }),
  mk({ shirt: 0x8a7a5a, hair: 0x23262d, mustache: true, detail: ['collar', 'belt'] }), mk({ shirt: 0x6a7a5a, hair: 0x7a4a2a, detail: ['collar', 'buttons'], trim: 0xf4f1e8 }),
];
const ground = [
  mk({ shirt: 0x2f4a8a, hair: 0x23262d, hat: { type: 'boater', color: 0xf0e8d0, band: 0x2f4a8a }, detail: ['collar', 'stripes'], trim: 0x2f4a8a }),
  mk({ shirt: 0xe0a030, hair: 0x6b4a2a, detail: ['belt', 'buttons'] }),
];

// ---------------- PETROLERO (x = 160) ----------------
const seaB = new THREE.Mesh(new THREE.PlaneGeometry(90, 150), new THREE.MeshBasicMaterial({ map: SEA_D })); seaB.rotation.x = -PI / 2; seaB.position.set(BX, 0, -50); scene.add(seaB);
{ const sun = new THREE.Mesh(new THREE.CircleGeometry(3.0, 36), basic(0xe0603a)); sun.position.set(BX - 9, 0.6, -42); scene.add(sun); const sg = glowMesh(0xff7a4a, 9, 0.28); sg.position.set(BX - 9, 0.8, -41.9); scene.add(sg); }
for (const [x, y, s] of [[-7, 9, 2.2], [6, 11, 2.4]]) k.cloud(BX + x, y, -34, s);
const ship = new THREE.Group(); ship.position.set(BX, 0, 0.3); scene.add(ship);
{ block(ship, 0x2b2f3a, -4.8, 4.8, 0, 0.95, 1.15, -1.15, 0.03); block(ship, 0xb83c34, -4.8, 4.8, 0, 0.3, 1.17, -1.17, 0.012); block(ship, 0x4a4f5c, -4.9, 4.9, 0.95, 1.03, 1.2, -1.2, 0.02);
  block(ship, 0xeceae0, -4.5, -2.4, 1.03, 2.5, 0.9, -0.9, 0.03); block(ship, 0xeceae0, -4.2, -2.7, 2.5, 3.1, 0.7, -0.7, 0.025); for (const x of [-4.0, -3.3, -2.8]) block(ship, 0x1b2a4a, x - 0.18, x + 0.18, 1.7, 2.1, 0.92, 0.9, 0.01);
  block(ship, 0xdddad0, -4.1, -2.8, 2.5, 2.62, 0.74, -0.74, 0.01);
  const fn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.3, 12), flat(0xb83c34)), 0.025); fn.position.set(-3.2, 3.15, 0); ship.add(fn);
  const ftop = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.25, 12), flat(0x15171c)); ftop.position.set(-3.2, 3.85, 0); ship.add(ftop);
  for (const x of [-1.4, -0.2, 1.0, 2.2, 3.4]) { const tk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.32, 14), flat(0x8a929c)), 0.02); tk.position.set(x, 1.2, -0.3); ship.add(tk); }
  for (let x = -2.1; x < 4.8; x += 0.5) block(ship, 0xdfe3ea, x - 0.02, x + 0.02, 1.03, 1.5, 1.08, 1.04, 0.008); block(ship, 0xdfe3ea, -2.1, 4.8, 1.46, 1.5, 1.08, 1.04, 0.008);
}
const flameG = new THREE.Group(); flameG.position.set(BX + 5.9, 0.1, -8); scene.add(flameG);
const flames = [[0xe8541a, 0.5, 1.1, -0.35], [0xffb43a, 0.4, 0.9, 0.25], [0xe8541a, 0.35, 0.8, 0.7], [0xfff0a0, 0.22, 0.6, 0.0]].map(([col, r, h, x]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), basic(col)); m.position.set(x, h / 2, 0); m.userData = { h, x }; flameG.add(m); return m; });
{ const fg = glowMesh(0xff8a3a, 3.2, 0.45); fg.position.set(0, 0.6, 0.3); flameG.add(fg); flameG.userData.glow = fg; }
const smokeB = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3a3238, transparent: true })); flameG.add(m); return m; });
const sailA = mk({ shirt: 0xe9eef5, hair: 0x7a4a2a, hat: { type: 'boater', color: 0x2f4a8a, band: 0xffd23a }, detail: ['collar', 'stripes'], trim: 0x2f4a8a });
const sailB = mk({ shirt: 0x3a4a6a, hair: 0x9aa0a8, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xf4f1e8 });
const binoc = new THREE.Group(); scene.add(binoc);
for (const s of [-1, 1]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.16, 10), flat(0x23262d)), 0.01); b.rotation.x = PI / 2; b.position.x = s * 0.05; binoc.add(b); }

// ---------------- personajes de la cabina ----------------
const pilot = mk({ shirt: 0x8a6a42, hair: 0x3a2a1e, detail: ['collar', 'buttons'], trim: 0xe9e0c8 }); headset(pilot);
const head = { p: V(0, 0, 0), a: V(0, 0, 0), b: V(0, 0, 0), sa: V(0, 0, 0), sb: V(0, 0, 0), g1: V(0, 0, 0), g2: V(0, 0, 0) };
const ALLT = [pilot, opA, opB, ...crew, ...ground, sailA, sailB];

// ---------------- cuadro ----------------
const cabFuel = t => t < T.diez - 0.3 ? 0.9 - 0.02 * Math.sin(t) : t < T.galones + 0.5 ? lerp(0.9, 0.08, ease(prog(t, T.diez - 0.3, T.galones + 0.4))) : 0.08;

function frame(t) {
  ALLT.forEach(a => { a.root.visible = false; }); ALLG.forEach(m => { m.visible = false; }); binoc.visible = false;
  const sc = sceneOf(t), dusk = t >= DUSK_FROM && t < C8;
  scene.background = dusk ? SKY_D : SKY_G;

  // ---------------- FORMACIÓN ----------------
  SEA_G.offset.set(t * 0.03, t * 0.012); SEA_D.offset.set(t * 0.03, t * 0.012);
  seaS.material.map = dusk ? SEA_D : SEA_G;
  glitter.forEach((m, i) => { m.material.opacity = 0.35 + 0.25 * Math.sin(t * 2.1 + i * 1.3); m.material.color.set(dusk ? 0xe8864a : 0xffd08a); });
  { const sun = scene.userData.sun, sg = scene.userData.sg, d = prog(t, 14, 22); sun.position.y = lerp(4.4, 1.2, d); sg.position.y = sun.position.y; sun.material.color.set(dusk ? 0xf08a4a : 0xfff0b8); }
  islands.forEach(g => { g.position.x = SX + 3 + g.userData.dx * 0.55 - 1.9 * (t - T.pero); g.visible = t >= C3 - 0.3 && t < T.abierto - 0.3; });
  const showFormation = sc === 'S';
  FORM.forEach(([x, y, z], i) => {
    const p = planes[i]; const alive_ = t >= c[2] - 0.5 || t < VAN[i];
    const sink = 1.7 * ease(prog(t, T.planea, T.agua + 0.1));
    const vis = showFormation && alive_ && (t < VAN[i] || t >= C3 - 0.5);
    p.g.visible = vis; if (!vis) return;
    const sc_ = t < VAN[i] + 0.2 ? 1 - prog(t, VAN[i], VAN[i] + 0.18) : 1;
    p.g.position.set(SX + x + 0.12 * Math.sin(t * 1.1 + i), y - sink + 0.1 * Math.sin(t * 1.7 + i * 1.3), z);
    p.g.rotation.set(0.04 * Math.sin(t * 1.3 + i) + (t > T.planea ? -0.1 * ease(prog(t, T.planea, T.planea + 0.6)) : 0), 0.38, 0.05 * Math.sin(t * 1.9 + i) - 0.07 * ease(prog(t, T.planea, T.planea + 0.6)));
    p.g.scale.setScalar(Math.max(sc_, 0.001)); p.prop.rotation.x = t * 40 + i;
  });
  FORM.forEach(([x, y, z], i) => { puffPl[i](t, VAN[i], SX + x, y, z, showFormation, 1.2); });

  // ---------------- CABINA ----------------
  const inC = sc === 'C';
  wMesh.material.map = (t >= DUSK_FROM && t < C8) ? WSKY_D : WSKY_G;
  const cabPlanesOn = (t < C2 && t < T.desap + 1.3 && t >= 0) || t >= c[2];
  CPL.forEach((a, i) => {
    const vis = inC && ((t < C1 && true) || (t >= c[2] && t < C5) || t >= C8) && !(t >= CPV[i] + 0.2) && !(t >= DUSK_FROM && t < C8 && false);
    const u = a.g.userData;
    puffCP[i](t, CPV[i], u.x, u.y, u.z + 0.3, inC, 0.7);
    a.g.visible = vis; if (!vis) return;
    const van = prog(t, CPV[i], CPV[i] + 0.18);
    a.g.position.set(u.x, u.y + 0.06 * Math.sin(t * 1.4 + i * 1.9), u.z + 0.12 * Math.sin(t * 0.9 + i));
    a.g.rotation.set(0.03 * Math.sin(t * 1.3 + i), PI / 2 + 0.12, 0.05 * Math.sin(t * 1.7 + i));
    a.g.scale.setScalar(Math.max(1 - van, 0.001)); a.prop.rotation.x = t * 40 + i;
  });
  compass.g.visible = fuelG.g.visible = inC;
  compass.nd.rotation.z = (t < 0.0 ? 0 : t * 7.5 + 2.2 * Math.sin(t * 3.1) + 1.1 * Math.sin(t * 8.7));
  fuelG.nd.rotation.z = lerp(-PI * 0.85, -0.12, cabFuel(t));
  if (inC) {
    let mood = [[0, 'neutral']], look = V(CX, 0.65, 1.3), ex = {};
    let micUp = false;
    const worry = 0.06 * Math.sin(t * 29);
    if (t < C1) { mood = [[0, 'worried']]; look = V(CX, 0.65, 1.3); ex = { lean: worry }; }
    else if (t < c[2]) { mood = [[0, 'worried']]; look = V(CX + 0.4, 1.5, 3.2); }
    else if (t < c[3]) { mood = [[0, 'happy']]; look = V(CX - 0.3, 1.5, 3.2); ex = { y: 0.14 + hop(t, T.seguro, 0.1) }; }
    else if (t < T.radio - 0.2) { mood = [[0, 'neutral']]; look = V(CX - 2.2, 2.0, 1.6); }
    else if (t < c[4]) { micUp = t < T.fallaron + 0.5; mood = [[0, 'neutral'], [T.dos, 'worried']]; look = t < T.dos - 0.3 ? V(CX + 0.3, 1.5, 3.2) : V(CX, 0.65, 1.3); }
    else if (t < C3) { mood = [[0, 'happy']]; look = V(CX - 0.5, 1.45, 3.2); ex = { y: 0.14 + hop(t, T.cayos, 0.1) }; }
    else if (t < c[6]) { mood = [[0, 'neutral'], [T.diez, 'worried']]; look = t < T.diez - 0.2 ? V(CX - 1.3, 0.62, 1.3) : V(CX - 0.4, 1.4, 3.2); ex = { lean: 0.04 * Math.sin(t * 25) * win(t, T.diez, c[6], 0.2) }; }
    else if (t < C5) { mood = [[0, 'surprised']]; look = V(CX, 3.2, 2.0); }
    else { mood = [[0, 'worried'], [T.nunca, 'surprised']]; look = t < T.nunca - 0.2 ? V(CX, 0.65, 1.3) : V(CX, 2.2, 2.0); ex = { lean: worry * (t < T.nunca ? 1 : 0.4) }; }
    pilot.head.getWorldPosition(hv);
    const mouth = V(hv.x + 0.3, hv.y - 0.12, hv.z + 0.3);
    show(pilot, { x: CX, z: 0.25, face: 0.0, y: 0.14, squash: breathe(t), ...ex, look, handL: V(CX - 0.7, 0.85, 0.55), wL: 1, handR: micUp ? mouth : V(CX + 0.7, 0.85, 0.55), wR: 1, ...moodAt(t, mood) }, t, 1);
    pilot.head.getWorldPosition(head.p);
    mic.visible = true; pilot.hand(1, hv2); mic.position.copy(hv2).add(tmp.set(0.0, 0.08, 0.04)); mic.rotation.z = micUp ? 0.3 : 0;
    radio.forEach((m, i) => { const u = ((t * 0.9 + i / 3) % 1); m.visible = micUp; if (!m.visible) return; m.position.set(CX + 0.9 + 0.2 * u, 1.35, 0.5); m.scale.setScalar(0.1 + 0.55 * u); m.material.opacity = 0.55 * (1 - u); m.lookAt(camera0); });
    const sw = (t >= T.diez && t < c[6]) || t >= C8 + 1.0;
    sweat.forEach((m, i) => { m.visible = sw; if (!sw) return; const u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.position.set(head.p.x + s * (0.28 + 0.12 * u), head.p.y + 0.15 + 0.2 * u - 0.45 * u * u, 0.4); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
    if (t >= T.cayos - 0.1 && t < T.pero) { }
    if (t >= T.peor && t < C5) G(bang, head.p, -0.5, 0.5, popIn(t, T.peor, C5) * 0.85, 0.1 * Math.sin(t * 7));
  } else { mic.visible = false; radio.forEach(m => { m.visible = false; }); sweat.forEach(m => { m.visible = false; }); }

  // ---------------- TORRE ----------------
  if (sc === 'T') {
    const dRes = prog(t, T.resto - 0.1, T.resto + 0.3);
    show(opA, { x: TX - 0.8, z: -0.1, face: 0.25, y: hop(t, C7, 0.08), look: t < T.resto ? V(TX - 0.8, 1.5, 3.2) : V(TX - 0.5, 1.5, 3.2),
      handL: dRes > 0.1 && t < c[10] ? V(TX - 1.15, 1.75, 0.35) : V(TX - 1.25, 1.1, 0.6), wL: 1, handR: dRes > 0.1 && t < c[10] ? V(TX - 0.45, 1.75, 0.35) : talk(t, TX - 0.8, -0.1, 1, 2), wR: dRes > 0.1 && t < c[10] ? 1 : 0.6,
      squash: breathe(t), ...moodAt(t, [[0, 'worried'], [c[10] + 0.2, 'neutral'], [T.desor, 'worried']]) }, t, 2);
    opA.head.getWorldPosition(head.a);
    const pointMap = (t >= c[10] && t < T.acept) || (t >= T.fuentes - 0.2);
    const pointPoster = t >= T.sin - 0.4 && t < c[12];
    show(opB, { x: TX + 1.7, z: 0.1, face: -0.5, y: hop(t, c[10] + 0.1, 0.1) + hop(t, T.acept, 0.08) + hop(t, T.fuentes, 0.08), look: t < c[10] ? V(TX - 0.5, 1.5, 3.2) : V(TX + 0.9, 1.5, 3.2),
      handR: pointMap ? V(TX + 2.45, 2.3 + 0.08 * Math.sin(t * 3), 0.45) : pointPoster ? V(TX + 0.55, 2.4, 0.45) : talk(t, TX + 1.7, 0.1, 1, 3), wR: pointMap || pointPoster ? 1 : (t >= c[10] ? 0.8 : 0.3),
      handL: talk(t, TX + 1.7, 0.1, -1, 5), wL: t >= T.acept && t < c[12] ? 0.9 : 0.3, squash: breathe(t, 1),
      ...moodAt(t, [[0, 'neutral'], [T.triang, 'sly'], [c[11], 'neutral'], [T.fuentes, 'happy']]) }, t, 3);
    opB.head.getWorldPosition(head.b);
    if (t >= T.resto - 0.1 && t < c[10]) G(bang, head.a, 0.5, 0.55, popIn(t, T.resto - 0.1, c[10]) * 0.8, 0.1 * Math.sin(t * 7));
    if (t >= T.desor - 0.1 && t < T.sin) qM.forEach((m, i) => G(m, head.b, [-0.36, 0.36, 0][i], [0.45, 0.45, 0.7][i] + 0.04 * Math.sin(t * 5 + i), popIn(t, T.desor - 0.1, T.sin) * 0.65, 0.12 * Math.sin(t * 4 + i)));
  }

  // ---------------- HIDROAVIÓN ----------------
  mariner.g.visible = sc === 'M'; wakeM.forEach(m => { m.visible = false; });
  if (sc === 'M') {
    const tk = prog(t, T.trece + 0.4, T.desap2 + 0.3), van = prog(t, T.desap2 + 0.25, T.desap2 + 0.45);
    const e = ease(tk);
    const pz = lerp(0.1, -24, e * e), py = 0.12 + 0.04 * Math.sin(t * 1.6) * (1 - tk) + 4.2 * e * e, px = MX + 1.0 + 1.0 * e;
    mariner.g.position.set(px, py, pz);
    mariner.g.rotation.set(-0.1 * e, lerp(0.4, PI / 2, ease(prog(t, T.trece + 0.4, T.tambien + 0.2))), 0.02 * Math.sin(t * 1.3));
    mariner.g.scale.setScalar(Math.max(1 - van, 0.001)); mariner.props.forEach(p => { p.rotation.x = t * 40; });
    if (tk > 0.02 && tk < 0.6) wakeM.forEach((m, i) => { m.visible = true; const u = ((t * 0.9 + i / 6) % 1); m.position.set(px - 1.3 - 1.2 * u, 0.02, pz + 0.2 + (i % 2 ? 0.5 : -0.4) * (0.3 + u)); m.scale.set(0.5 + u, 1, 1); m.material.opacity = 0.75 * (1 - u); });
    puffM(t, T.desap2 + 0.25, px, py, pz, true, 3.0);
    crew.forEach((cr, i) => {
      const t0 = c[7] + 0.05 + 0.4 * i, t1 = t0 + 1.9, x0 = MX - 3.9 + 0.7 * i;
      if (t >= t1) return;
      show(cr, { ...go(t, t0, t1, x0, MX - 0.55, 0.42), y: 0.5, z: 0.9 + 0.12 * (i % 2), look: V(MX - 0.5, 1.4, 3.2), mood: 'happy' }, t, 10 + i);
    });
    const worried = t >= T.desap2 + 0.1;
    ground.forEach((gd, i) => {
      const gx = MX - 2.3 + i * 0.95;
      show(gd, { x: gx, y: 0.5, z: 1.7, face: 0.5 - i * 0.25, look: worried ? V(MX + 3, 3.2, 3.0) : V(MX - 1, 1.5, 3.2), handR: worried ? V(gx + 0.38, 1.55, 1.5) : V(gx + 0.4, 1.7 + 0.15 * Math.sin(t * 7 + i), 1.5), wR: 1,
        handL: V(gx - 0.3, 1.0, 1.8), wL: 0.4, squash: breathe(t, i), ...moodAt(t, [[0, 'happy'], [T.desap2 + 0.1, 'surprised']]) }, t, 20 + i);
      gd.head.getWorldPosition(i ? head.g2 : head.g1);
    });
    if (worried) { G(bang, head.g1, 0.0, 0.55, popIn(t, T.desap2 + 0.2, c[8]) * 0.8, 0.1 * Math.sin(t * 7)); G(bang2, head.g2, 0.0, 0.55, popIn(t, T.desap2 + 0.35, c[8]) * 0.8, -0.1 * Math.sin(t * 7)); }
  }

  // ---------------- PETROLERO ----------------
  ship.visible = sc === 'B'; flameG.visible = sc === 'B';
  if (sc === 'B') {
    SEA_D.offset.set(t * 0.03, t * 0.012);
    ship.position.set(BX, 0.04 * Math.sin(t * 1.5), 0.3); ship.rotation.set(0.015 * Math.sin(t * 1.2), 0, 0.02 * Math.sin(t * 1.4));
    const on = prog(t, T.llamas - 0.15, T.llamas + 0.2);
    flameG.scale.setScalar(Math.max(on, 0.001) * 0.9);
    flames.forEach((m, i) => { const f = 1 + 0.3 * Math.sin(t * 13 + i * 2); m.scale.set(1, f, 1); m.position.y = m.userData.h * f / 2; });
    flameG.userData.glow.material.opacity = 0.38 + 0.12 * Math.sin(t * 9);
    smokeB.forEach((m, i) => { const u = (t * 0.7 + i / 4) % 1; m.position.set(0.1 * Math.sin(t + i) + 0.3 * u, 0.9 + 2.2 * u, 0); m.scale.setScalar(0.5 + 1.1 * u); m.material.opacity = 0.6 * (1 - u); });
    const surprise = t >= T.llamas;
    show(sailA, { x: BX + 2.55, y: 0.95, z: 0.4, face: 0.1, look: surprise ? V(BX + 5.5, 1.5, -6) : V(BX + 5, 1.5, -4), handL: V(BX + 2.5, 1.78, 1.0), wL: 1, handR: V(BX + 2.72, 1.78, 1.0), wR: 1, squash: breathe(t), ...moodAt(t, [[0, 'neutral'], [T.llamas, 'surprised']]) }, t, 30);
    sailA.head.getWorldPosition(head.sa); sailA.hand(0, hv); sailA.hand(1, hv2); binoc.visible = t < T.pleno; binoc.position.copy(hv).add(hv2).multiplyScalar(0.5); binoc.rotation.set(0, 0, 0);
    show(sailB, { x: BX + 3.75, y: 0.95, z: 0.4, face: -0.3, look: V(BX + 5.5, 1.6, -6), handR: t >= T.llamas ? V(BX + 4.2, 1.85, -0.1) : talk(t, BX + 3.75, 0.4, 1, 4), wR: t >= T.llamas ? 1 : 0.5, handL: V(BX + 3.45, 1.1, 0.9), wL: 0.4, squash: breathe(t, 1),
      ...moodAt(t, [[0, 'neutral'], [T.llamas + 0.1, 'worried'], [T.explo, 'surprised']]) }, t, 31);
    sailB.head.getWorldPosition(head.sb);
    if (t >= T.llamas) { G(bang, head.sa, 0.0, 0.5, popIn(t, T.llamas, C7) * 0.8, 0.1 * Math.sin(t * 7)); G(bang2, head.sb, 0.0, 0.5, popIn(t, T.explo, C7) * 0.8, -0.1 * Math.sin(t * 7)); }
  }
  // dónde mira la cámara de seguimiento (para el recorte de la cara)
}
k.follow(() => { const t = window.__t || 0; return head.p; });

// ---------------- lista de tomas ----------------
// C = cabina, S = formación, T = torre, M = hidroavión, B = petrolero. Una toma cada 1,5-2 s; `cut: true` solo al cambiar de lugar.
const CK = (dx = 0, y = 1.65, z = 3.2) => ({ pos: [CX + dx, y, z], look: [CX + dx, y + 0.18, 0] });       // cara del líder
k.shots([
  // CABINA 0-2,6 (gancho: el líder mira la brújula que gira, los otros aviones por el parabrisas)
  { t: 0, pos: [CX, 1.45, 3.9], look: [CX, 1.3, 0] },
  { t: 1.2, pos: [CX, 1.5, 3.9], look: [CX, 1.35, 1.0] },                                                      // la brújula de cerca, girando
  // FORMACIÓN 2,6-6
  { t: C1, pos: [SX - 0.5, 3.6, 11], look: [SX - 0.5, 3.5, 0], cut: true },                                 // los cinco en V sobre el mar
  { t: 3.35, pos: [SX + 4.6, 3.2, 9], look: [SX - 0.3, 3.5, 0] },                                           // contrapicado al líder
  { t: 4.25, pos: [SX + 2.6, 4.0, 9], look: [SX - 0.4, 3.5, 0] },                                            // se pierden uno a uno
  { t: 5.05, pos: [SX + 2.2, 3.9, 6.4], look: [SX + 0.4, 3.5, 0] },                                           // el líder, último
  // CABINA 6-17,3
  { t: C2, pos: [CX - 0.1, 1.75, 3.2], look: [CX - 0.1, 1.9, 0], cut: true },                                 // vacío por la ventanilla: cara seria
  { t: c[2], pos: [CX + 0.3, 2.0, 6.4], look: [CX + 0.1, 1.9, 0] },                                           // vuelven los aviones: seguro
  { t: T.seguro - 0.2, ...CK(0, 1.7, 3.0) },
  { t: T.seguro + 0.9, pos: [CX + 1.2, 2.3, 5.2], look: [CX + 0.6, 2.4, -3] },                                // los aviones por la ventanilla
  { t: c[3], pos: [CX + 0.4, 1.95, 5.4], look: [CX, 1.8, 0] },                                                // vuelo de entrenamiento
  { t: T.entren + 0.8, ...CK(-0.2, 1.75, 3.1) },
  { t: T.radio - 0.1, pos: [CX + 0.9, 1.8, 3.6], look: [CX + 0.3, 1.9, 0] },                                  // toma el micrófono
  { t: T.dice, pos: [CX - 0.6, 1.7, 4.4], look: [CX - 0.1, 1.9, 0] },                                          // habla
  { t: T.dos - 0.2, pos: [CX, 1.5, 3.9], look: [CX, 1.35, 1.0] },                                              // brújula: no sirve
  { t: c[4], pos: [CX + 0.7, 2.5, 6.4], look: [CX + 0.7, 2.6, -3] },                                           // el parabrisas con los cayos a lo lejos
  { t: c[4] + 1.2, ...CK(-0.3, 1.75, 3.1) },
  { t: T.cayos + 0.2, pos: [CX + 0.2, 1.9, 5.0], look: [CX, 1.8, 0] },
  // FORMACIÓN 17,3-23
  { t: C3, pos: [SX - 1.0, 3.1, 10.5], look: [SX - 0.5, 3.2, 0], cut: true },                                   // otras islas
  { t: T.otras + 0.9, pos: [SX + 1.2, 1.3, 5.6], look: [SX - 0.3, 3.3, 0] },                                  // contrapicado con islas abajo
  { t: T.abierto - 0.35, pos: [SX - 7.0, 3.6, 5.0], look: [SX + 0.3, 3.4, -3] },                              // detrás: mar abierto
  { t: c[5], pos: [SX + 2.4, 3.0, 8.5], look: [SX - 1.5, 3.0, -2] },                                          // atardece: el sol
  { t: T.planea - 0.3, pos: [SX + 1.0, 2.6, 8.5], look: [SX - 0.4, 3.0, 0] },                                 // bajan juntos
  { t: T.agua - 0.35, pos: [SX - 0.2, 0.9, 7.4], look: [SX - 0.3, 2.2, 0] },                                         // casi a ras del agua
  // CABINA 23-26,8
  { t: C4, pos: [CX - 1.3, 0.78, 3.0], look: [CX - 1.3, 0.6, 1.0], cut: true },                              // el medidor de combustible baja
  { t: T.diez + 0.1, pos: [CX - 0.4, 1.65, 3.1], look: [CX - 0.4, 1.85, 0] },                                  // sudor
  { t: c[6], pos: [CX, 2.1, 6.0], look: [CX, 2.4, -2] },                                                       // lo peor viene después: mira arriba
  // HIDROAVIÓN 26,8-32
  { t: C5, pos: [MX - 1.0, 1.9, 12.5], look: [MX - 1.0, 1.4, 0], cut: true },                                 // muelle: la tripulación sube al hidroavión
  { t: c[7] + 1.2, pos: [MX - 2.2, 1.5, 5.4], look: [MX - 2.2, 1.2, 0.9] },                                   // la tripulación, grande
  { t: T.hidro + 0.4, pos: [MX + 0.6, 1.0, 7.6], look: [MX + 1.0, 1.6, 0] },                                   // el hidroavión, desde abajo
  { t: T.trece - 0.15, pos: [MX - 0.2, 2.0, 13], look: [MX - 0.2, 1.5, 0] },                                  // trece hombres
  { t: T.tambien - 0.3, pos: [MX - 0.5, 2.6, 12.5], look: [MX + 0.3, 2.0, -8] },                               // despega y se aleja
  { t: T.desap2 + 0.35, pos: [MX - 1.8, 2.0, 7.8], look: [MX - 1.8, 1.7, 1.0] },                             // los de tierra se quedan mirando
  // PETROLERO 32-36,2
  { t: C6, pos: [BX + 3.1, 2.0, 7.6], look: [BX + 3.1, 1.5, 0] },                                              // el petrolero, el marinero con binoculares
  { t: T.llamas - 0.3, pos: [BX + 2.6, 1.8, 4.8], look: [BX + 2.6, 2.25, 0.4] },                               // cara del marinero
  { t: T.llamas + 0.5, pos: [BX + 3.4, 2.2, 7.0], look: [BX + 3.9, 1.3, -2.5] },                              // llamas al fondo
  { t: T.explo - 0.15, pos: [BX + 3.8, 1.8, 4.8], look: [BX + 3.8, 2.3, 0.4] },                               // el capitán
  { t: T.pleno + 0.1, pos: [BX + 3.7, 1.4, 9.0], look: [BX + 3.9, 1.5, -3] },
  // TORRE 36,2-52,2
  { t: C7, pos: [TX - 0.6, 1.6, 5.2], look: [TX - 0.6, 1.55, 0], cut: true },                                 // el radiotelegrafista
  { t: T.resto - 0.1, pos: [TX - 2.7, 2.9, 5.8], look: [TX - 2.7, 2.9, 0] },                                  // tablero: cinco cruces
  { t: T.confirm - 0.2, pos: [TX - 0.7, 1.55, 3.4], look: [TX - 0.7, 1.55, 0] },                              // se agarra la cabeza
  { t: c[10], pos: [TX + 0.5, 1.9, 8.0], look: [TX + 0.7, 1.7, 0] },                                          // el oficial y el mapa
  { t: T.triang - 0.2, pos: [TX + 2.8, 2.7, 5.6], look: [TX + 2.8, 2.7, 0] },                                 // el triángulo del mapa
  { t: T.bermu + 0.3, pos: [TX + 1.7, 1.7, 3.3], look: [TX + 1.7, 1.65, 0] },                                 // el oficial, cara
  { t: c[11], pos: [TX + 1.3, 1.9, 5.8], look: [TX + 1.3, 1.7, 0] },                                          // explicación simple
  { t: T.desor - 0.2, pos: [TX + 1.7, 1.7, 3.3], look: [TX + 1.7, 1.65, 0] },                                 // desorientados
  { t: T.sin - 0.3, pos: [TX + 0.5, 2.8, 5.4], look: [TX + 0.5, 2.8, 0] },                                    // medidor en E
  { t: T.combus + 0.6, pos: [TX + 0.4, 1.8, 8.4], look: [TX + 0.6, 1.6, 0] },
  { t: c[12], pos: [TX + 1.7, 1.7, 3.3], look: [TX + 1.7, 1.65, 0] },                                         // según las fuentes
  { t: T.barcos - 0.2, pos: [TX + 2.8, 2.7, 5.4], look: [TX + 2.8, 2.7, 0] },                                 // el mapa: zonas con los mismos puntos
  { t: T.transit - 0.2, pos: [TX + 0.8, 1.8, 8.2], look: [TX + 0.8, 1.7, 0] },
  { t: 48.2, pos: [TX + 1.7, 1.7, 3.3], look: [TX + 1.7, 1.65, 0] },
  { t: 51.0, pos: [TX - 0.7, 1.6, 3.6], look: [TX - 0.7, 1.55, 0] },
  // CABINA 52,2-fin (loop: la última toma es la del cuadro 0)
  { t: C8, pos: [CX, 1.4, 5.4], look: [CX, 1.3, 0], cut: true },
  { t: C8 + 1.3, pos: [CX, 1.5, 3.9], look: [CX, 1.35, 1.0] },
  { t: T.sigu + 0.7, pos: [CX + 0.1, 1.75, 3.1], look: [CX + 0.1, 1.9, 0] },
  { t: T.nunca - 0.45, pos: [CX, 1.8, 8.0], look: [CX, 2.2, 0] },
  { t: T.lleg - 0.1, pos: [CX, 1.45, 3.9], look: [CX, 1.3, 0] },
], { sway: 0.02, push: 0.06, move: 0.3 });

// ---------------- carteles (fecha y lugar en el cartel, no en la voz) ----------------
tag({ text: 'Florida, 1945', big: true, off: BIG, from: -0.4, to: C1 - 0.05 });
tag({ text: '5 aviones', big: true, off: BIG, from: C1 + 0.05, to: T.desap - 0.2 });
tag({ text: '¡Desaparecen!', big: true, off: BIG, from: T.desap - 0.15, to: C2 - 0.05 });
tag({ text: '14 hombres', big: true, off: BIG, from: T.catorce - 0.1, to: c[2] - 0.05 });
tag({ text: 'Estaba seguro', big: true, off: BIG, from: T.seguro - 0.2, to: c[3] - 0.1 });
tag({ text: 'Vuelo de práctica', big: true, off: BIG, from: T.entren - 0.15, to: T.radio - 0.25 });
tag({ text: 'Sin brújula', big: true, off: BIG, from: T.dos - 0.15, to: c[4] - 0.05 });
tag({ text: '¿Los Cayos?', big: true, off: BIG, from: T.cayos - 0.15, to: T.pero - 0.05 });
tag({ text: 'Otras islas', big: true, off: BIG, from: T.otras - 0.1, to: T.abierto - 0.45 });
tag({ text: 'Mar abierto', big: true, off: BIG, from: T.abierto - 0.4, to: c[5] - 0.05 });
tag({ text: 'Atardece', big: true, off: BIG, from: c[5] + 0.05, to: T.planea - 0.1 });
tag({ text: 'Bajar juntos', big: true, off: BIG, from: T.planea - 0.05, to: T.agua + 0.15 });
tag({ text: '10 galones', big: true, off: BIG, from: T.diez - 0.15, to: c[6] - 0.05 });
tag({ text: 'Hidroavión', big: true, off: BIG, from: c[7] + 0.7, to: T.trece - 0.2 });
tag({ text: '13 hombres', big: true, off: BIG, from: T.trece - 0.15, to: T.tambien - 0.2 });
tag({ text: '¡También desaparece!', big: true, off: BIG, from: T.tambien - 0.15, to: c[8] - 0.05 });
tag({ text: '¡Llamas!', big: true, off: BIG, from: T.llamas - 0.1, to: T.explo - 0.2 });
tag({ text: 'Explosión', big: true, off: BIG, from: T.explo - 0.15, to: c[9] - 0.05 });
tag({ text: 'Sin restos', big: true, off: BIG, from: T.resto - 0.2, to: c[10] - 0.05 });
tag({ text: 'Triángulo', big: true, off: BIG, from: T.triang - 0.2, to: c[11] - 0.05 });
tag({ text: 'de las Bermudas', big: true, off: [540, 505], from: T.triang + 0.0, to: c[11] - 0.05 });
tag({ text: 'Desorientados', big: true, off: BIG, from: T.desor - 0.15, to: T.sin - 0.15 });
tag({ text: 'Sin combustible', big: true, off: BIG, from: T.sin - 0.1, to: c[12] - 0.05 });
tag({ text: 'Igual que en', big: true, off: BIG, from: T.barcos - 0.2, to: c[13] - 0.05 });
tag({ text: 'otras zonas', big: true, off: [540, 505], from: T.barcos - 0.2, to: c[13] - 0.05 });
tag({ text: 'Nunca llegaron', big: true, off: BIG, from: T.nunca - 0.1, to: END + 1 });

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
VAN.forEach(v => sfx(v, 'puff', 0.5)); sfx(T.desap - 0.4, 'riser', 0.3);
for (let t_ = 0.4; t_ < C1; t_ += 0.9) sfx(t_, 'tap', 0.3);
sfx(T.radio, 'tap', 0.5); sfx(T.fallaron, 'hiss', 0.4);
sfx(T.diez, 'tap', 0.5); sfx(c[6] - 0.1, 'riser', 0.3);
sfx(c[7] + 0.45, 'riser_to', 1);                                  // el silencio del impacto: el riser termina cuando arranca la voz
sfx(c[7] + 0.52, 'boom', 0.55);
sfx(T.desap2 + 0.28, 'puff', 0.6); sfx(T.tambien, 'whoosh', 0.5);
sfx(T.llamas, 'hiss', 0.5); sfx(T.explo, 'boom', 0.4);
sfx(T.resto, 'thud', 0.5);
sfx(c[10], 'riser', 0.3);
sfx(T.desor, 'tap', 0.4); sfx(T.sin, 'tap', 0.4);
CPV.forEach(v => sfx(v, 'puff', 0.5)); sfx(T.nunca, 'boom', 0.5);

k.run(frame);
