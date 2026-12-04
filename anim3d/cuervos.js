// Episodio (En 60 Segundos): los cuervos americanos reconocen caras y guardan rencor (experimento de la
// Universidad de Washington, desde 2006). Cinco decorados lado a lado en x:
//   CAMPUS A (0)   TRAMPA (40)   COMPARACIÓN (80)   RAMA (120)   CAMPUS B (160)
// Los cuervos y las máscaras son piezas hechas por código (huevos con contorno), igual de cuidados que los
// personajes. Todo lo chico usa tamaños ABSOLUTOS.
//
// LISTA DE TOMAS (tiempos de out/cuervos/timing.json)
// F1  CAMPUS A 0.0   general: el hombre con la máscara camina, 2 cuervos al lado y 2 volando (cuadro 0)
//              0.9   primer plano de la máscara con un cuervo que pasa volando
//              1.75  contrapicado: cuervos sobre su cabeza
//              2.6   primer plano de un cuervo furioso, "!" al costado
// F2           3.52  general lateral: corre y lo persiguen (cartel "Desde 2006")
//              4.35  medio: se agacha tapándose, los cuervos giran
//              5.1   contrapicado de los cuervos dando vueltas
// F3  TRAMPA   5.89  CORTE: el investigador agarra la máscara
//              6.9   primer plano: se la pone
//              7.7   general: dos cuervos aterrizan a comer
//              8.35  primer plano de la red cayendo (atrapan)
//              9.2   medio: agarra un cuervo, el otro escapa
//              10.0  primer plano de la pata: el anillo
//              10.9  general: lo suelta y sale volando
// F4           11.71 primer plano del cuervo en el poste, mirando furioso
//              12.55 medio: el cuervo (adelante) y el hombre con la máscara (atrás)
// F5  CAMPUS A 13.62 CORTE: general, años después, camina; cuervos en el banco
//              14.55 primer plano de un cuervo que lo reconoce
//              15.1  medio: el hombre se asusta
//              15.65 tres cuervos de frente graznando
//              16.45 contrapicado: corre y los cuervos lo persiguen
// F6  CAMPUS B 17.5  CORTE: general, el hombre le pasa la máscara a otra persona
//              18.3  primer plano: la máscara cambia de manos
//              19.0  medio: los cuervos atacan a la otra persona (al de antes lo ignoran)
//              19.9  contrapicado del ataque
//              20.5  primer plano de un cuervo gritando
// F7           20.98 general: persona con máscara neutral, cuervos picoteando
//              21.9  primer plano de un cuervo tranquilo
//              22.8  primer plano de la máscara neutral
//              23.6  contrapicado, todo tranquilo
// F8  COMPARAC. 24.09 CORTE: general de las dos máscaras lado a lado, el cuervo en el medio
//              25.0  primer plano de la máscara peligrosa
//              25.75 primer plano de la neutral
//              26.45 primer plano del cuervo mirando
// F9  CAMPUS B 27.29 CORTE: general, cuervos sin anillo gritan
//              28.1  primer plano de las patas sin anillo
//              28.85 primer plano de un cuervo gritando
//              29.5  general: lo persiguen
// F10 RAMA     30.04 CORTE: general, el adulto le cuenta a los jóvenes
//              31.0  primer plano del adulto con el globo de la máscara
//              31.9  primer plano de un joven escuchando
//              32.7  general: los jóvenes también gritan
// F11          33.51 primer plano del cuervo mirando fijo
//              34.55 medio: aparece la máscara en su cabeza
//              35.4  primer plano furioso
//              35.95 general: el aviso pasa de cuervo en cuervo
//              36.9  contrapicado: el hombre pasa por abajo y todos gritan
// F12 CAMPUS A 37.78 CORTE: igual que el cuadro 0 (cierra el bucle)
//              38.7  primer plano, 39.6 contrapicado, 40.5 general
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, lamp, hills } from '/lib/decor.js';

const k = await setup('cuervos');
const { scene, c, at, END, sfx, tag, BIG } = k;
const AX = 0, TX = 40, KX = 80, RX = 120, BX = 160;
const T = { a: V(0, 0, 0), b: V(0, 0, 0), h: V(0, 0, 0), leg: V(0, 0, 0), ring: V(0, 0, 0), p: V(0, 0, 0), n: V(0, 0, 0) };
const easeIO = u => u * u * (3 - 2 * u);
const sm = (t, a, b) => easeIO(clamp01((t - a) / (b - a)));

// ---------- piezas ----------
function ell(parent, color, sx, sy, sz, x, y, z, w = 0.02) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), flat(color)); m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  if (w > 0) outlined(m, w / Math.cbrt(sx * sy * sz)); parent.add(m); return m;
}
const cyl = (parent, r1, r2, h, color, x, y, z, w = 0.014) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 16), flat(color)), w); m.position.set(x, y, z); parent.add(m); return m; };
const disc = (parent, rx, ry, color, x, y, z, rot = 0) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), color.isMaterial ? color : basic(color)); m.scale.set(rx, ry, 1); m.position.set(x, y, z); m.rotation.z = rot; parent.add(m); return m; };

// ---------- máscaras (se calzan en toon.head) ----------
function buildMask(kind) {
  const g = new THREE.Group(), dang = kind === 'danger';
  ell(g, dang ? 0xc8392f : 0x9fd6e6, 0.31, 0.35, 0.17, 0, -0.02, 0.19, 0.018);
  const mz = (x, y) => 0.19 + 0.17 * Math.sqrt(Math.max(0.0001, 1 - (x / 0.31) ** 2 - ((y + 0.02) / 0.35) ** 2)) + 0.02;
  const on = (rx, ry, color, x, y, rot = 0, dz = 0) => disc(g, rx, ry, color, x, y, mz(x, y) + dz, rot);
  if (dang) {
    for (const s of [-1, 1]) {
      on(0.072, 0.056, 0x1e1428, s * 0.11, 0.07); on(0.058, 0.043, 0xffffff, s * 0.11, 0.07, 0, 0.004); on(0.022, 0.028, 0x1e1428, s * 0.1, 0.065, 0, 0.008);
      on(0.1, 0.024, 0x1e1428, s * 0.115, 0.15, s * 0.5, 0.006);
      const horn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 10), flat(0xf3ead2)), 0.012); horn.position.set(s * 0.17, 0.34, 0.16); horn.rotation.z = -s * 0.5; g.add(horn);
    }
    const nose = ell(g, 0x9b2a22, 0.06, 0.07, 0.05, 0, -0.03, mz(0, -0.03) + 0.0, 0.012);
    on(0.15, 0.065, 0x1e1428, 0, -0.17, 0, 0.004);
    for (const s of [-1, 1]) { const tk = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.11, 8), flat(0xffffff)), 0.01); tk.position.set(s * 0.085, -0.15, mz(s * 0.085, -0.15) + 0.01); g.add(tk); }
  } else {
    for (const s of [-1, 1]) { on(0.032, 0.045, 0x1e1428, s * 0.1, 0.06); on(0.045, 0.03, 0xf4a6b8, s * 0.17, -0.06); }
    const sm = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 16, PI), basic(0x1e1428)); sm.rotation.z = PI; sm.position.set(0, -0.08, mz(0, -0.14) + 0.002); g.add(sm);
  }
  return g;
}

// ---------- el cuervo ----------
function makeCrow() {
  const root = new THREE.Group(); root.rotation.order = 'YXZ'; scene.add(root);
  const BODY = 0x2b2f45, WING = 0x3a4160, BEAK = 0xf2b63c;
  ell(root, BODY, 0.30, 0.27, 0.36, 0, 0, 0, 0.024);
  const tail = ell(root, BODY, 0.15, 0.05, 0.3, 0, -0.12, -0.42, 0.016); tail.rotation.x = -0.25;
  const head = new THREE.Group(); head.position.set(0, 0.3, 0.08); root.add(head);
  ell(head, BODY, 0.21, 0.21, 0.21, 0, 0.08, 0.04, 0.02);
  const hz = (x, y) => 0.04 + Math.sqrt(Math.max(0.0004, 0.21 ** 2 - x * x - (y - 0.08) ** 2));
  const ug = new THREE.ConeGeometry(0.075, 0.27, 10); ug.rotateX(PI / 2); ug.translate(0, 0, 0.135);
  const upper = outlined(new THREE.Mesh(ug, flat(BEAK)), 0.014); upper.position.set(0, 0.07, 0.2); head.add(upper);
  const lg = new THREE.ConeGeometry(0.055, 0.2, 10); lg.rotateX(PI / 2); lg.translate(0, 0, 0.1);
  const lowerG = new THREE.Group(); lowerG.position.set(0, 0.03, 0.2); head.add(lowerG);
  lowerG.add(outlined(new THREE.Mesh(lg, flat(0xe49a2c)), 0.012));
  const pupils = [], brows = [];
  for (const s of [-1, 1]) {
    ell(head, 0xffffff, 0.07, 0.085, 0.03, s * 0.095, 0.15, hz(s * 0.095, 0.15) - 0.01, 0.012);
    pupils.push(ell(head, 0x1e1428, 0.036, 0.048, 0.02, s * 0.095, 0.145, hz(s * 0.095, 0.15) + 0.018, 0));
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.036), INK); b.position.set(s * 0.085, 0.25, hz(0.05, 0.25) + 0.03); b.rotation.z = s * 0.5; head.add(b); brows.push(b);
  }
  const wings = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * 0.27, 0.12, 0); root.add(g);
    ell(g, WING, 0.38, 0.07, 0.22, s * 0.36, 0, -0.02, 0.016); return g;
  });
  const legs = new THREE.Group(); root.add(legs);
  for (const s of [-1, 1]) { cyl(legs, 0.022, 0.022, 0.32, 0x6b6258, s * 0.1, -0.38, 0.05, 0.008); ell(legs, 0x3a3a3a, 0.07, 0.03, 0.1, s * 0.1, -0.55, 0.1, 0.01); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.017, 6, 16), basic(0xffd23a)); ring.rotation.x = PI / 2; ring.position.set(0.1, -0.43, 0.05); legs.add(ring);
  const o = { root, ring, legL: new THREE.Object3D(), pose };
  o.legL.position.set(-0.1, -0.45, 0.05); legs.add(o.legL);
  function pose(p = {}) {
    const { x = 0, y = 0, z = 0, cy, yaw = 0, s = 0.7, spread = 0, ph = 0, beak = 0, angry = false, look = 0, tilt = 0, pitch = 0, legsOn = true, ringOn = false, sq = 1, hide = false, hpitch = 0 } = p;
    root.visible = !hide; if (hide) return;
    root.position.set(x, (cy !== undefined ? cy : y + 0.55 * s * sq), z); root.rotation.set(pitch, yaw, 0);
    root.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
    const ang = lerp(-1.35, 0.1, spread) + 0.75 * spread * Math.sin(ph);
    wings[1].rotation.z = ang; wings[0].rotation.z = -ang;
    head.rotation.set(hpitch, 0, tilt); lowerG.rotation.x = beak * 0.6;
    pupils.forEach((m, i) => { m.position.x = (i ? 1 : -1) * 0.095 + look * 0.025; });
    brows.forEach(b => { b.visible = angry; });
    legs.visible = legsOn; ring.visible = ringOn;
    root.updateMatrixWorld(true);
  }
  return o;
}
const cw = Array.from({ length: 8 }, makeCrow);
const legPos = (o, out) => { o.legL.getWorldPosition(out); return out; };
const ringPos = (o, out) => { o.ring.getWorldPosition(out); return out; };

// ---------- globo con la máscara (lo que "recuerda" el cuervo) ----------
const bubbleMat = (() => {
  const m = picture(scene, 1.5, 1.35, 0, -50, 0, (g, W, H) => {
    g.fillStyle = '#1e1428'; g.beginPath(); g.ellipse(W / 2, H * 0.42, W * 0.48, H * 0.4, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(W * 0.28, H * 0.74); g.lineTo(W * 0.2, H * 0.98); g.lineTo(W * 0.48, H * 0.8); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(W / 2, H * 0.42, W * 0.44, H * 0.36, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(W * 0.3, H * 0.72); g.lineTo(W * 0.23, H * 0.93); g.lineTo(W * 0.46, H * 0.76); g.fill();
    // la máscara
    const cx = W / 2, cy = H * 0.44;
    g.fillStyle = '#f3ead2'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * W * 0.14, cy - H * 0.2); g.lineTo(cx + s * W * 0.26, cy - H * 0.36); g.lineTo(cx + s * W * 0.2, cy - H * 0.14); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.stroke(); }
    g.fillStyle = '#c8392f'; g.beginPath(); g.ellipse(cx, cy, W * 0.2, H * 0.27, 0, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.stroke();
    g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * W * 0.08, cy - H * 0.04, W * 0.05, H * 0.05, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(cx + s * W * 0.075, cy - H * 0.035, W * 0.018, 0, 7); g.fill(); g.fillStyle = '#fff'; }
    g.fillStyle = '#1e1428'; for (const s of [-1, 1]) { g.save(); g.translate(cx + s * W * 0.085, cy - H * 0.11); g.rotate(s * 0.5); g.fillRect(-W * 0.07, -5, W * 0.14, 10); g.restore(); }
    g.beginPath(); g.ellipse(cx, cy + H * 0.12, W * 0.1, H * 0.05, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * W * 0.06 - 8, cy + H * 0.1); g.lineTo(cx + s * W * 0.06 + 8, cy + H * 0.1); g.lineTo(cx + s * W * 0.06, cy + H * 0.02); g.fill(); }
  }, 384);
  return m.material;
})();
const bubbles = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.35), bubbleMat); m.visible = false; m.renderOrder = 5; scene.add(m); return m; });
function bubbleAt(i, pos, dx, dy, kk, sc = 1) { const m = bubbles[i]; m.visible = kk > 0.01; if (!m.visible) return; m.position.set(pos.x + dx, pos.y + dy, pos.z + 0.35); m.scale.setScalar(Math.max(kk, 0.001) * sc); }

// =====================================================================================
// CAMPUS A (x = 0): fachada de ladrillo con torre, caminos, árboles, bancos
// =====================================================================================
picture(scene, 22, 9, AX, 4.5, -9.5, (g, W, H) => {
  const brick = '#b5654a', top = H * 0.38;
  g.fillStyle = brick; g.fillRect(0, top, W, H - top); g.fillRect(W * 0.42, 0, W * 0.16, H);
  g.fillStyle = 'rgba(70,25,15,0.25)'; for (let j = 0; j < 22; j++) for (let i = 0; i < 40; i++) g.fillRect(i * W / 40 + (j % 2 ? 6 : 0), top + j * (H - top) / 22, W / 40 - 5, 4);
  g.fillStyle = '#5a6577'; g.beginPath(); g.moveTo(W * 0.4, H * 0.2); g.lineTo(W * 0.5, 0); g.lineTo(W * 0.6, H * 0.2); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#6d7890'; g.fillRect(0, top - 14, W, 18);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 14; i++) { if (i > 5 && i < 8) continue; const x = W * 0.035 + i * W * 0.068, y = top + 40 + j * (H - top) * 0.36; g.fillStyle = '#ffffff'; g.fillRect(x - 6, y - 6, W * 0.04 + 12, 78); g.fillStyle = '#6fa0c8'; g.fillRect(x, y, W * 0.04, 66); g.fillStyle = '#1e1428'; g.fillRect(x + W * 0.02 - 2, y, 4, 66); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W * 0.5, H * 0.3, 58, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = '#1e1428'; g.fillRect(W * 0.5 - 3, H * 0.3 - 40, 6, 42); g.fillRect(W * 0.5 - 3, H * 0.3 - 3, 30, 6);
  g.fillStyle = '#7a4b2a'; g.fillRect(W * 0.46, H * 0.8, W * 0.08, H * 0.2); g.strokeStyle = '#1e1428'; g.strokeRect(W * 0.46, H * 0.8, W * 0.08, H * 0.2);
}, 1024);
hills(scene, AX, -13, [[-8, 5, 0x9fd09a], [6, 6, 0x8bc487], [16, 5, 0x9fd09a]]);
surface(scene, tex.grass({}, 16, 10), 60, 40, AX, 0.001, 0, true);
surface(scene, tex.cobble({ base: '#e6dcc2', line: '#c4b898', rows: 2, cols: 14 }, 20, 1), 60, 2.4, AX, 0.004, 0.4, true);
for (const [x, z, h, leaf] of [[-3.6, -3.6, 3.4, 0x5fae4d], [3.4, -3.8, 3.2, 0x6dbb58], [-1.9, -6, 3.8, 0x4f9a46], [2.2, -6.4, 3.6, 0x5fae4d], [-6, -4.5, 3.4, 0x6dbb58], [6.2, -4.8, 3.6, 0x4f9a46], [-9, -6, 3.8, 0x5fae4d], [9, -6, 3.6, 0x6dbb58]]) k.tree(x, z, { h, leaf });
lamp(scene, -2.3, -1.2); lamp(scene, 2.4, -1.4);
function bench(x, z) { block(scene, 0x8a5a33, x - 0.8, x + 0.8, 0.38, 0.46, z + 0.22, z - 0.22, 0.014); block(scene, 0x8a5a33, x - 0.8, x + 0.8, 0.62, 0.95, z - 0.2, z - 0.26, 0.014); for (const s of [-1, 1]) block(scene, 0x2b2f3a, x + s * 0.7 - 0.04, x + s * 0.7 + 0.04, 0, 0.38, z + 0.2, z - 0.2, 0.012); }
bench(AX + 1.3, -1.2);
k.cloud(AX - 3, 6.4, -11, 1.1); k.cloud(AX + 3.4, 7.2, -11, 0.9); k.cloud(AX + 8, 6.0, -11, 1);
k.walker({ toon: { shirt: 0xb5654a, hair: 0x23262d, detail: ['collar'] }, cx: AX, z: -3.0, speed: 0.55, off: 3, dir: 1 });
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0xc98a3a, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['buttons'] }, cx: AX, z: -2.6, speed: 0.45, off: 9, dir: -1 });

// =====================================================================================
// TRAMPA (x = 40): campo con cerco, arbustos, red y cebo
// =====================================================================================
hills(scene, TX, -12, [[-6, 5, 0x9ad17a], [4, 5.5, 0x86c56c], [12, 5, 0x9ad17a]]);
surface(scene, tex.grass({ base: '#8cc65a', blade: '#6aab3d', light: '#a8de78' }, 16, 10), 60, 40, TX, 0.001, 0, true);
for (let i = -7; i <= 7; i++) { ell(scene, i % 2 ? 0x3f8f5a : 0x4a9a62, 0.9, 0.7, 0.7, TX + i * 1.3, 0.55, -3.4 - 0.2 * (i % 3), 0.03); }
for (const [x, z, h, leaf] of [[-4.5, -5.2, 3.4, 0x4f9a46], [3.8, -5.4, 3.6, 0x5fae4d], [-1.0, -6.5, 3.8, 0x6dbb58], [7, -5, 3.2, 0x4f9a46], [-8, -5.5, 3.4, 0x5fae4d]]) k.tree(TX + x, z, { h, leaf });
for (let i = -6; i <= 6; i++) block(scene, 0x8a5a33, TX + i * 1.5 - 0.06, TX + i * 1.5 + 0.06, 0, 1.05, -1.7, -1.8, 0.014);
block(scene, 0x9a6638, TX - 10, TX + 10, 0.65, 0.73, -1.72, -1.78, 0.012); block(scene, 0x9a6638, TX - 10, TX + 10, 0.9, 0.98, -1.72, -1.78, 0.012);
const POSTX = TX + 0.65, POSTZ = 1.3; const postG = new THREE.Group(); scene.add(postG); block(postG, 0x8a5a33, POSTX - 0.14, POSTX + 0.14, 0, 1.15, POSTZ + 0.14, POSTZ - 0.14, 0.016);
block(scene, 0xc9a56a, TX + 2.4, TX + 3.2, 0, 0.5, 0.3, -0.4, 0.016); block(scene, 0xe4c88a, TX + 2.38, TX + 3.22, 0.5, 0.56, 0.32, -0.42, 0.014);
k.cloud(TX - 2, 6.2, -11, 1); k.cloud(TX + 5, 7, -11, 0.9);
const bread = ell(scene, 0xe9c27a, 0.14, 0.05, 0.1, TX + 0.7, 0.05, 0.6, 0.012);
const netG = new THREE.Group(); scene.add(netG);
picture(netG, 2.1, 1.5, 0, 0, 0, (g, W, H) => {
  g.strokeStyle = 'rgba(245,248,252,0.95)'; g.lineWidth = 3; for (let i = 0; i <= 14; i++) { g.beginPath(); g.moveTo(i * W / 14, 0); g.lineTo(i * W / 14, H); g.stroke(); } for (let j = 0; j <= 10; j++) { g.beginPath(); g.moveTo(0, j * H / 10); g.lineTo(W, j * H / 10); g.stroke(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 9; g.strokeRect(4, 4, W - 8, H - 8);
}, 512);

// =====================================================================================
// COMPARACIÓN (x = 80): pared de azulejos, piso de madera y focos
// =====================================================================================
surface(scene, tex.tiles({ base: '#bfe0dc', line: '#9cc4c0', n: 6 }, 12, 4), 40, 14, KX, 7, -3.0);
surface(scene, tex.planks({ base: '#c08a54', line: '#8f5f33', seed: 9 }, 10, 7), 40, 30, KX, 0.001, 0, true);
k.plane(scene, 0x3f6e78, 40, 0.9, KX, 0.45, -2.99); k.plane(scene, INK, 40, 0.06, KX, 0.92, -2.98);
for (const s of [-1, 1]) {
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 6.5), new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.2, depthWrite: false })); sp.position.set(KX + s * 0.9, 3.0, -2.2); sp.rotation.z = -s * 0.16; scene.add(sp);
  const lampH = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 10), flat(0x2b2f3a)), 0.014); lampH.position.set(KX + s * 1.5, 5.6, -2.5); lampH.rotation.z = s * 0.25; scene.add(lampH);
}
picture(scene, 1.5, 1.1, KX - 3.4, 3.2, -2.9, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f8fb'; g.fillRect(10, 10, W - 20, H - 20); g.fillStyle = '#2b2f45'; g.beginPath(); g.ellipse(W * 0.5, H * 0.55, W * 0.22, H * 0.2, 0, 0, 7); g.fill(); g.beginPath(); g.arc(W * 0.66, H * 0.34, W * 0.1, 0, 7); g.fill(); g.fillStyle = '#f2b63c'; g.beginPath(); g.moveTo(W * 0.74, H * 0.32); g.lineTo(W * 0.86, H * 0.37); g.lineTo(W * 0.74, H * 0.4); g.fill(); }, 256);
picture(scene, 1.0, 1.0, KX + 3.4, 3.3, -2.9, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffd23a'; g.fillRect(10, 10, W - 20, H - 20); g.fillStyle = '#1e1428'; g.font = '800 90px Montserrat'; g.textAlign = 'center'; g.fillText('?', W / 2, H * 0.72); }, 256);

// =====================================================================================
// RAMA (x = 120): árbol grande con una rama gruesa
// =====================================================================================
hills(scene, RX, -13, [[-6, 5, 0x9fd09a], [5, 6, 0x8bc487], [14, 5, 0x9fd09a]]);
surface(scene, tex.grass({}, 16, 10), 60, 40, RX, 0.001, 0, true);
surface(scene, tex.cobble({ base: '#e6dcc2', line: '#c4b898', rows: 2, cols: 14 }, 20, 1), 60, 2.4, RX, 0.004, 1.6, true);
block(scene, 0x7a4b2a, RX - 4.2, RX - 3.2, 0, 5.4, 0.5, -0.7, 0.024);
const branch = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 7.6, 16), flat(0x7a4b2a)), 0.02); branch.rotation.z = PI / 2; branch.position.set(RX - 0.4, 2.0, 0); scene.add(branch);
for (const [x, y, z, r, col] of [[-3.6, 6.4, -1.4, 1.3, 0x4f9a46], [-2.2, 6.6, -1.9, 1.0, 0x5fae4d], [-0.4, 6.8, -2.2, 1.2, 0x6dbb58], [1.6, 6.6, -1.9, 1.0, 0x5fae4d], [3.2, 6.4, -1.9, 1.1, 0x4f9a46], [-3.0, 7.4, -1.9, 1.4, 0x6dbb58], [0.8, 7.6, -2.8, 1.6, 0x5fae4d], [-1.4, 7.8, -2.8, 1.5, 0x4f9a46], [2.8, 7.4, -2.8, 1.4, 0x6dbb58], [-4.4, 5.6, -1.2, 0.9, 0x5fae4d]])
  ell(scene, col, r, r * 0.85, r * 0.8, RX + x, y, z, 0.03);
const twig = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.6, 10), flat(0x7a4b2a)), 0.014); twig.position.set(RX + 2.9, 2.7, 0); twig.rotation.z = -0.7; scene.add(twig);
k.cloud(RX - 2, 6.6, -11, 1); k.cloud(RX + 5, 7.4, -11, 0.9);
for (const [x, z, h, leaf] of [[4.6, -4, 3.6, 0x5fae4d], [7.4, -5.5, 3.8, 0x4f9a46], [-8, -4.5, 3.4, 0x6dbb58]]) k.tree(RX + x, z, { h, leaf });

// =====================================================================================
// CAMPUS B (x = 160): plaza con fuente, árboles de otoño, edificio claro
// =====================================================================================
picture(scene, 24, 8, BX, 4, -9.5, (g, W, H) => {
  const top = H * 0.3; g.fillStyle = '#e8dcc0'; g.fillRect(0, top, W, H - top); g.fillStyle = '#7f8aa0'; g.fillRect(0, top - 12, W, 16);
  g.fillStyle = '#c9bb98'; for (let i = 0; i < 9; i++) g.fillRect(i * W / 9 + W / 18 - 12, top, 24, H - top);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) { const x = i * W / 9 + W / 18 - 34, y = top + 36 + j * (H - top) * 0.45; g.fillStyle = '#1e1428'; g.beginPath(); g.moveTo(x - 4, y + 96); g.lineTo(x - 4, y + 22); g.arc(x + 34, y + 22, 38, PI, 0); g.lineTo(x + 72, y + 96); g.fill(); g.fillStyle = '#7fb0d4'; g.beginPath(); g.moveTo(x + 2, y + 92); g.lineTo(x + 2, y + 22); g.arc(x + 34, y + 22, 32, PI, 0); g.lineTo(x + 66, y + 92); g.fill(); }
  g.fillStyle = '#7a4b2a'; g.fillRect(W * 0.47, H * 0.74, W * 0.06, H * 0.26);
}, 1024);
hills(scene, BX, -13, [[-8, 5, 0xb5c88a], [6, 6, 0xa3bb7a], [16, 5, 0xb5c88a]]);
surface(scene, tex.grass({ base: '#9bc455', blade: '#7aa638', light: '#b4d870' }, 16, 10), 60, 40, BX, 0.001, 0, true);
surface(scene, tex.cobble({ base: '#e0d8c6', line: '#bfb6a0', rows: 3, cols: 16 }, 20, 1), 60, 3.2, BX, 0.004, 0.5, true);
for (const [x, z, h, leaf] of [[-3.6, -3.6, 3.2, 0xe08a3a], [3.6, -3.8, 3.4, 0xd9a43a], [-1.5, -6, 3.8, 0xc8553d], [2.4, -6.4, 3.6, 0xe08a3a], [-6, -4.5, 3.4, 0xd9a43a], [6.3, -4.8, 3.6, 0xc8553d], [-9, -6, 3.8, 0xe08a3a]]) k.tree(BX + x, z, { h, leaf });
lamp(scene, BX - 2.7, -1.6); lamp(scene, BX + 2.8, -1.7); bench(BX - 1.5, -1.6);
{ // fuente
  const f = new THREE.Group(); f.position.set(BX + 1.6, 0, -2.5); scene.add(f);
  cyl(f, 1.0, 1.1, 0.4, 0xcfd6e4, 0, 0.2, 0, 0.02); disc(f, 0.85, 0.85, 0x7fc4e8, 0, 0.41, 0, 0).rotation.x = -PI / 2; cyl(f, 0.16, 0.2, 0.9, 0xcfd6e4, 0, 0.7, 0, 0.016);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), basic(0xdff6ff)); m.userData.i = i; f.add(m); (f.userData.drops = f.userData.drops || []).push(m); }
  var fountain = f;
}
k.cloud(BX - 2, 6.2, -11, 1); k.cloud(BX + 5, 7, -11, 0.9);
k.walker({ toon: { shirt: 0x3f8f6b, hair: 0x23262d, detail: ['collar'] }, cx: BX, z: -3.4, speed: 0.5, off: 5, dir: -1 });

// ---------- personajes ----------
const M = makeToon({ shirt: 0x3b82c4, hair: 0x4a3222, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(M.root);
const P = makeToon({ shirt: 0x8a4bbf, hair: 0xe0b050, detail: ['stripes'] }); scene.add(P.root);
const N = makeToon({ shirt: 0xe0a030, hair: 0x23262d, detail: ['belt', 'buttons'] }); scene.add(N.root);
const maskM = buildMask('danger'), maskP = buildMask('danger'), maskN = buildMask('neutral'), loose = buildMask('danger');
M.head.add(maskM); P.head.add(maskP); N.head.add(maskN); scene.add(loose);
const qMark = k.glyph('!', '#ffd23a', 0.55), sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), flat(0x7cc4f0)), 0.01); m.visible = false; scene.add(m); return m; });
const pf = k.puffs(5), pf2 = k.puffs(5);
const feathers = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), basic(0x2b2f45)); m.scale.set(1, 0.4, 0.4); m.visible = false; scene.add(m); return m; });
const peck = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), basic(0xe9c27a)); m.visible = false; scene.add(m); return m; });

// ---------- movimiento de crows ----------
/** Cuervo volando en órbita alrededor de (cx, cz): mira hacia donde va. */
function orbit(o, t, i, n, cx, cz, rx, rz, cy, w, s, extra = {}) {
  const th = t * w + i * 2 * PI / n, x = cx + rx * Math.cos(th), z = cz + rz * Math.sin(th), vx = -rx * Math.sin(th) * w, vz = rz * Math.cos(th) * w;
  o.pose({ x, z, cy: cy + 0.22 * Math.sin(t * 3.1 + i * 1.3), yaw: Math.atan2(vx, vz), s, spread: 1, ph: t * 15 + i * 1.7, beak: 0.5 + 0.5 * Math.sin(t * 9 + i), angry: true, legsOn: false, pitch: 0.12, ...extra });
}
const scold = (t, i) => 0.55 + 0.45 * Math.sin(t * 10 + i * 2.1);
let focus = V(0, 1.4, 0);

// =====================================================================================
// CAMPUS A: cuadro 0 / persecución (F1, F2, F12)
// =====================================================================================
function chaseA(t, tt, end, run = false) {            // tt = segundos desde el inicio del tramo
  let mx, p;
  if (!run) {                            // F1 / F12: camina asustado con cuervos alrededor
    mx = lerp(-0.3, 0.45, lin(tt, 0, end));
    const g = go(tt, 0, end, -0.3, 0.45, 0.52);
    p = { ...g, face: 0.85, look: V(mx + 0.3, 1.55, 3), handR: V(mx + 0.4, 1.95 + 0.06 * Math.sin(t * 12), 0.35), wR: back(lin(tt, 1.5, 1.85)) * 0.9, handL: V(mx - 0.4, 1.0, 0.3), wL: 0.5, y: hop(tt, 1.7, 0.12, 0.35), ...moodAt(tt, [[0, 'neutral'], [1.7, 'surprised']]) };
    const x0 = mx;
    orbit(cw[2], t, 0, 1, x0 - 1.0 + 0.1 * Math.sin(t * 2), -0.5, 0.3, 0.35, 1.95, 1.6, 0.52, { yaw: 0.5, ringOn: true });
    cw[2].pose({ x: x0 - lerp(0.65, 0.42, sm(tt, 0.7, 1.4)) * 1, z: lerp(-0.3, 0.3, sm(tt, 1.0, 1.6)), cy: lerp(1.95, 1.6, sm(tt, 0.7, 1.4)) + 0.08 * Math.sin(t * 7), yaw: 0.9, s: 0.55, spread: 1, ph: t * 15, beak: scold(t, 0), angry: true, legsOn: false, pitch: 0.1, ringOn: true });
    cw[3].pose({ x: x0 + lerp(0.8, -1.0, sm(tt, 1.9, 2.6)) + 0.1 * Math.sin(t * 2.3), cy: 2.0 + 0.08 * Math.sin(t * 6), z: -0.4, yaw: -0.7, s: 0.5, spread: 1, ph: t * 15 + 2, beak: scold(t, 1), angry: true, legsOn: false, pitch: 0.1 });
    cw[0].pose({ x: x0 - 0.55, y: 0.1 * Math.abs(Math.sin(t * 5)), z: 0.1, yaw: 0.95, s: 0.6, spread: 0.3, ph: t * 12, beak: scold(t, 2), angry: true, hpitch: -0.1, ringOn: true });
    cw[1].pose({ x: x0 + 0.6, y: 0.1 * Math.abs(Math.sin(t * 5 + 1.5)), z: 0.1, yaw: -0.95, s: 0.6, spread: 0.3, ph: t * 12 + 1, beak: scold(t, 3), angry: true, hpitch: -0.1 });
    cw[4].pose({ x: x0 + lerp(1.9, 1.35, sm(tt, 1.6, 2.6)), cy: lerp(2.6, 1.5, sm(tt, 1.6, 2.6)), z: lerp(-1.5, 0.5, sm(tt, 1.6, 2.6)), yaw: -1.0, s: 0.7, spread: 1, ph: t * 15 + 3, beak: scold(t, 4), angry: true, legsOn: false, pitch: 0.3 });
  } else {                               // F2: corre y lo persiguen en círculos
    const run0 = 0, run1 = 0.8;
    if (tt < run1 + 0.05) { const g = go(tt, run0, run1, -0.9, 0.9, 0.72); mx = g.x; p = { ...g, face: 1.1, look: V(g.x + 0.5, 1.5, 3), handR: V(g.x + 0.45, 1.9, 0.3), wR: 1, ...moodAt(tt, [[0, 'surprised']]) }; }
    else { mx = 0.9; const cr = sm(tt, run1, run1 + 0.35); p = { x: mx, face: 0.3, crouch: 0.55 * cr, lean: 0.25 * cr, squash: settle(tt, run1, 0.1), look: V(mx, 1.0, 3), handL: V(mx - 0.2, 1.6 - 0.3 * cr, 0.3), wL: cr, handR: V(mx + 0.2, 1.6 - 0.3 * cr, 0.3), wR: cr, ...moodAt(tt, [[0, 'surprised']]) }; p.x = mx + 0.015 * Math.sin(t * 40) * cr; }
    const cxo = tt < run1 ? lerp(-0.9, 0.9, lin(tt, run0, run1)) : 0.9;
    for (let i = 0; i < 5; i++) orbit(cw[i], t, i, 5, cxo, -0.7, 1.05, 0.8, 1.9 + 0.12 * i, 3.2, 0.5, { ringOn: i === 0 });
    cw[1].pose({ ...{}, x: cxo - 1.2 + 0.2 * Math.sin(t * 4), cy: 1.7, z: -0.3, yaw: 0.9, s: 0.5, spread: 1, ph: t * 15, beak: scold(t, 1), angry: true, legsOn: false });
  }
  M.root.visible = true; maskM.visible = true; M.pose(alive({ blink: blinkAt(t, 0.2), ...p }, t, 0));
  M.head.getWorldPosition(T.h); focus = T.h;
  if (tt >= 1.7 && tt < end) { k.glyphAt(qMark, T.h, 0.5, 0.15, popIn(tt, 1.7, end, 0.2), 0.12 * Math.sin(t * 8)); }
}

// =====================================================================================
// TRAMPA (F3, F4)
// =====================================================================================
const HOLD = V(TX - 0.15, 1.05, 0.55);
const atrapT = at('atrapan', c[2]), anilloT = at('anillo', c[2]), sueltaT = at('sueltan', c[2]);
function sceneT(t) {
  const mx0 = TX - 0.95;
  M.root.visible = true; maskM.visible = false; postG.visible = t >= sueltaT - 0.3;
  let p;
  const maskOn = prog(t, 6.55, 7.0);
  if (t < 7.1) p = { x: mx0, face: 0.55, look: V(TX + 0.5, 1.4, 3), handR: V(mx0 + 0.32, lerp(1.1, 1.6, maskOn), lerp(0.35, 0.42, maskOn)), wR: 1, handL: V(mx0 - 0.25, 1.0, 0.2), wL: 0.5, mood: 'happy', y: hop(t, 6.9, 0.1, 0.3) };
  else if (t < atrapT + 0.3) { const cr = sm(t, 7.3, 7.6); p = { x: mx0, face: 0.7, crouch: 0.4 * cr, lean: 0.12 * cr, look: V(TX + 0.7, 0.5, 3), handR: V(mx0 + 0.45, 0.9, 0.5), wR: 1, handL: V(mx0 - 0.1, 1.0, 0.3), wL: 0.5, mood: 'neutral' }; }
  else if (t < 9.0) { const w = lin(t, atrapT + 0.3, 9.0); p = { ...go(t, atrapT + 0.35, 9.0, mx0, TX - 0.5, 0.5), face: 0.5, look: V(TX + 0.5, 1.0, 3), mood: 'surprised' }; }
  else if (t < sueltaT + 0.4) p = { x: TX - 0.5, face: 0.4, look: V(TX, 1.1, 3), handR: V(HOLD.x + 0.12, HOLD.y - 0.1, 0.5), wR: 1, handL: V(HOLD.x - 0.28, HOLD.y - 0.15, 0.5), wL: 1, mood: 'neutral', squash: breathe(t) };
  else if (t < c[3]) p = { x: TX - 0.5, face: 0.5, look: V(TX + 2.5, 3.0, 3), handR: V(TX - 0.1 + 0.1 * Math.sin(t * 9), 1.9, 0.3), wR: back(lin(t, sueltaT + 0.5, sueltaT + 0.8)), handL: V(TX - 0.8, 1.0, 0.2), wL: 0.4, mood: 'happy' };
  else { const m = go(t, c[3], c[3] + 0.9, TX - 0.5, TX - 0.85, 0.4); p = { ...m, face: 0.5, look: V(POSTX, 1.9, 3), mood: 'worried', ...(t > c[3] + 1.0 ? { walk: 0 } : {}) }; }
  M.pose(alive({ blink: blinkAt(t, 0.2), ...p }, t, 0));
  maskM.visible = t >= 7.0;
  // máscara suelta que va de la mano a la cara
  loose.visible = t >= 6.0 && t < 7.0;
  if (loose.visible) { M.hand(1, T.a); M.head.getWorldPosition(T.b); loose.position.copy(T.a).lerp(T.b, maskOn); loose.position.z += 0.1; loose.rotation.y = 0.5; loose.scale.setScalar(lerp(1.15, 1.0, maskOn)); }
  M.head.getWorldPosition(T.h); focus = T.h;
  // red
  const fall = sm(t, atrapT - 0.15, atrapT + 0.3), lift = sm(t, 9.0, 9.4);
  netG.visible = t >= atrapT - 0.2 && t < 9.5; netG.position.set(TX + 0.65, lerp(3.6, 0.75, fall * fall) + 3.4 * lift, 1.05);
  bread.visible = t < atrapT + 1.0;
  if (t === 0) { }
  // cuervos
  const landT = 7.0, wob = t > atrapT + 0.3 && t < 9.0;
  const eat = (o, x, i, t0) => {
    const u = sm(t, t0 - 0.9, t0), fl = t < t0 ? 1 : 0;
    if (wob) { const hit = Math.sin(t * 22 + i * 2); o.pose({ x, y: 0.05 + 0.08 * Math.abs(hit), z: 0.55, yaw: 0.2 + 0.4 * hit, s: 0.62, spread: 0.7, ph: t * 24 + i, beak: 0.7, angry: false, look: hit, sq: 1 + 0.06 * hit, ringOn: false }); return; }
    if (t < t0) o.pose({ x: lerp(x + 3.2, x, u), cy: lerp(3.0, 0.45, u * u) + 0.1 * Math.sin(t * 8), z: lerp(-0.6, 0.55, u), yaw: -1.2 + 1.2 * u, s: 0.62, spread: 1, ph: t * 15 + i * 2, legsOn: false, pitch: 0.2 * (1 - u) });
    else { const pk = Math.max(0, Math.sin(t * 6 + i * 2)); o.pose({ x, y: 0.0, z: 0.55, yaw: -0.2 - 0.3 * i, s: 0.62, spread: 0, pitch: 0.55 * pk, hpitch: 0.3 * pk, look: 0.4 }); }
  };
  if (t < 9.0) {
    eat(cw[5], TX + 0.45, 0, 7.5); eat(cw[6], TX + 0.95, 1, 7.85);
  }
  // el que escapa y el que queda en la mano
  if (t >= 9.0 && t < sueltaT) {
    cw[5].pose({ x: HOLD.x, y: HOLD.y - 0.35, z: 0.55, yaw: 0.25, s: 0.45, spread: 0.45 + 0.1 * Math.sin(t * 18), ph: t * 20, beak: 0.5, angry: false, legsOn: true, look: 0.3, ringOn: t >= anilloT + 0.25, sq: 1 + 0.04 * Math.sin(t * 16) });
  } else if (t >= sueltaT && t < c[3] + 0.0) {
    const u = lin(t, sueltaT, c[3] - 0.05);
    cw[5].pose({ x: lerp(HOLD.x, POSTX, easeIO(u)), cy: lerp(HOLD.y, 1.6, easeIO(u)) + 1.0 * Math.sin(PI * u), z: lerp(0.55, POSTZ, u), yaw: 0.2 + 0.4 * Math.sin(PI * u), s: lerp(0.45, 0.9, u), spread: 1 - 0.7 * u, ph: t * 18, legsOn: u > 0.8, ringOn: true });
  } else if (t >= c[3]) {
    const land = settle(t, c[3] + 0.02, 0.1);
    cw[5].pose({ x: POSTX, y: 1.15, z: POSTZ, yaw: lerp(-0.2, -0.6, sm(t, c[3] + 0.3, c[3] + 0.8)), s: 0.95, spread: 0.0, ph: 0, beak: t > c[3] + 0.6 ? 0.25 * Math.sin(t * 10) ** 2 : 0, angry: t > c[3] + 0.25, ringOn: true, sq: land, tilt: 0.08 * Math.sin(t * 3), look: -0.6 });
  }
  if (t >= atrapT + 0.3 && t < 9.9) {            // el otro escapa por el costado de la red
    const u = lin(t, 9.0, 9.9);
    if (t >= 9.0) cw[6].pose({ x: TX + 0.95 + 3.5 * u, cy: 0.6 + 2.6 * u, z: 0.55 - 0.8 * u, yaw: 1.3, s: 0.62, spread: 1, ph: t * 18, legsOn: false });
  }
  // polvo/plumas
  feathers.forEach((m, i) => { const u = (t - (atrapT + 0.35) - i * 0.04) / 0.9, on = u > 0 && u < 1 && t < 9.5; m.visible = on; if (on) { m.position.set(TX + 0.7 + (i - 2.5) * 0.18, 0.9 + 0.5 * u - 0.6 * u * u + 0.1 * i * u, 0.7); m.rotation.z = u * 6 + i; m.scale.set(1, 0.4, 0.4).multiplyScalar(1 - u * 0.4); } });
  pf(t, atrapT + 0.25, TX + 0.7, 0.9, 1, 0.1);
  // anillo: destello al ponerlo
  cw[5].ring.scale.setScalar(1.5 + 0.8 * win(t, anilloT + 0.2, anilloT + 0.6, 0.15));
  // sudor del investigador al final
  sweat.forEach(m => { m.visible = false; });
}

// =====================================================================================
// CAMPUS A años después (F5)
// =====================================================================================
const notice = at('apenas', c[4]), scoldT = at('regañan', c[4]), chaseT = at('persiguen', c[4]);
function sceneA2(t) {
  let p, mx;
  if (t < 15.15) { mx = lerp(-0.95, 0.1, lin(t, c[4], 15.15)); p = { ...go(t, c[4], 15.15, -0.95, 0.1, 0.4), face: 0.8, look: V(mx + 0.4, 1.4, 3), mood: 'happy' }; }
  else if (t < chaseT - 0.35) { mx = 0.1; const st = sm(t, 15.15, 15.4); p = { x: mx, face: 0.2, lean: -0.15 * st, squash: settle(t, 15.2, 0.14), y: hop(t, 15.2, 0.18, 0.35), look: V(mx - 0.3, 2.0, 3), handL: V(mx - 0.4, 1.9, 0.3), wL: st, handR: V(mx + 0.4, 1.9, 0.3), wR: st, mood: 'surprised' }; p.x += 0.02 * Math.sin(t * 40) * st; }
  else { const g = go(t, chaseT - 0.35, chaseT + 1.1, 0.1, -1.8, 0.72); mx = g.x; p = { ...g, face: -1.2, look: V(g.x - 0.6, 1.5, 3), handR: V(g.x + 0.3, 1.9, 0.3), wR: 1, mood: 'surprised' }; }
  M.root.visible = true; maskM.visible = true; M.pose(alive({ blink: blinkAt(t, 0.2), ...p }, t, 0)); M.head.getWorldPosition(T.h); focus = T.h;
  // los del banco reconocen la cara y se tiran
  const bx = AX + 1.3, bench0 = [[bx - 0.55, 0.95, -1.18], [bx, 0.95, -1.2], [bx + 0.55, 0.95, -1.18]];
  for (let i = 0; i < 3; i++) {
    const [x, y, z] = bench0[i], look = sm(t, notice - 0.4 + 0.1 * i, notice + 0.2 + 0.1 * i);
    const air = sm(t, scoldT - 0.8 + 0.12 * i, scoldT - 0.2 + 0.12 * i);
    if (air < 0.01) cw[i].pose({ x, y, z, yaw: lerp(0.3, -0.1 + 0.1 * (i - 1), look), s: 0.62, spread: 0, angry: look > 0.5, tilt: 0.15 * look * Math.sin(t * 14 + i) , look: -0.4 * look, hpitch: -0.1 * look, ringOn: i === 1, sq: settle(t, notice + 0.15 + 0.1 * i, 0.1) });
    else if (t < chaseT - 0.4) {
      const near = air, gx = mx + (i - 1) * 0.48, yw = i === 1 ? 0 : (i === 0 ? 0.55 : -0.55);
      cw[i].pose({ x: lerp(x, gx, near), cy: lerp(y + 0.34, 0.5, near) + (1 - near) * near * 1.0 + 0.04 * Math.abs(Math.sin(t * 8 + i)) * near, z: lerp(z, 1.2, near), yaw: lerp(-0.2, yw, near), s: lerp(0.62, 0.78, near), spread: near > 0.85 ? 0.3 : 1, ph: t * 14 + i, beak: scold(t, i), angry: true, legsOn: near > 0.85, ringOn: i === 1, hpitch: -0.15 * near, tilt: 0.05 * Math.sin(t * 11 + i) });
    } else orbit(cw[i], t, i, 3, mx - 0.2, -0.6, 0.9, 0.7, 1.7 + 0.15 * i, -3.0, 0.52, { ringOn: i === 1 });
  }
  cw[3].pose({ x: mx + 1.2, cy: 2.0, z: -0.5, yaw: -0.8, s: 0.5, spread: 1, ph: t * 15, beak: scold(t, 3), angry: true, legsOn: false, hide: t < scoldT - 0.3 });
  sweat.forEach((m, i) => { const on = t > 15.2 && t < chaseT; m.visible = on; if (!on) return; const u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.position.set(T.h.x + s * (0.28 + 0.22 * u), T.h.y + 0.25 + 0.3 * u - 0.55 * u * u, 0.3); });
  k.glyphAt(qMark, T.h, 0.52, 0.3, popIn(t, 15.2, chaseT - 0.3, 0.2), 0.12 * Math.sin(t * 8));
}

// =====================================================================================
// CAMPUS B: pasamos la máscara (F6), neutral (F7), sin anillo (F9)
// =====================================================================================
const otraT = at('otra', c[5]), lleveT = at('lleve', c[5]), regT = at('regañan', c[5]);
function sceneB1(t) {            // F6
  const mx = BX - 0.6, px = BX + 0.6, off = 17.85, give = sm(t, 17.8, 18.4);
  M.root.visible = true; maskM.visible = false; P.root.visible = true; maskP.visible = false;
  // M le pasa la máscara a P
  const mp = { x: mx, face: 0.65, look: V(px, 1.6, 3), handR: V(mx + 0.42, lerp(1.2, 1.35, give), lerp(0.4, 0.6, give)), wR: 1, handL: V(mx - 0.3, 1.0, 0.2), wL: 0.4, ...moodAt(t, [[0, 'happy'], [regT, 'neutral'], [20.2, 'sly']]), squash: breathe(t) };
  if (t > regT + 0.6) { mp.lean = -0.05; mp.handL = V(mx - 0.45, 1.15, 0.3); mp.wL = 0.9; mp.handR = V(mx + 0.45, 1.15, 0.3); mp.wR = 0.9; }
  M.pose(alive({ blink: blinkAt(t, 0.2), ...mp }, t, 0));
  const worn = t >= 18.45;
  loose.visible = !worn && t >= c[5];
  M.hand(1, T.a); P.head.getWorldPosition(T.b);
  if (loose.visible) { loose.position.copy(T.a).lerp(T.b, give); loose.position.y += 0.05; loose.position.z += 0.12; loose.rotation.y = lerp(0.6, -0.4, give); loose.scale.setScalar(1.15); }
  maskP.visible = worn;
  // P
  const ambush = sm(t, regT + 0.4, regT + 0.9), cow = sm(t, regT + 0.7, regT + 1.1);
  let pp;
  if (t < 18.45) pp = { x: px, face: -0.65, look: V(mx + 0.4, 1.5, 3), handL: V(px - 0.42, 1.28, 0.55), wL: sm(t, 17.9, 18.2), handR: V(px + 0.3, 1.0, 0.2), wR: 0.4, mood: 'happy', squash: breathe(t, 1) };
  else if (t < regT + 0.4) pp = { x: px, face: -0.2, look: V(px, 1.5, 3), handL: V(px - 0.1, 1.6, 0.45), wL: 1 - sm(t, 18.8, 19.1), mood: 'happy', y: hop(t, 18.5, 0.1, 0.3), squash: breathe(t, 1) };
  else { pp = { x: px + 0.02 * Math.sin(t * 40) * cow, face: -0.2, crouch: 0.5 * cow, lean: 0.25 * cow, squash: settle(t, regT + 0.5, 0.1), look: V(px, 1.0, 3), handL: V(px - 0.22, 1.7 - 0.3 * cow, 0.3), wL: 1, handR: V(px + 0.22, 1.7 - 0.3 * cow, 0.3), wR: 1, mood: 'surprised' }; }
  P.pose(alive({ blink: blinkAt(t, 0.6), ...pp }, t, 1.7));
  P.head.getWorldPosition(T.p); M.head.getWorldPosition(T.h); focus = t < regT ? T.h : T.p;
  // cuervos: llegan desde arriba y atacan a P; a M lo ignoran
  const appear = regT - 0.5;
  for (let i = 0; i < 4; i++) {
    const u = sm(t, appear + 0.1 * i, appear + 0.8 + 0.1 * i), sd = i % 2 ? 1 : -1;
    if (t < appear + 0.02) { cw[i].pose({ hide: true }); continue; }
    if (u < 1 && t < regT + 0.7) cw[i].pose({ x: lerp(BX + sd * 4.5, px + sd * 0.8, u), cy: lerp(3.0, 1.55, u) + 0.1 * Math.sin(t * 8), z: lerp(-1.5, 0.2 + 0.2 * i, u), yaw: -sd * (1.1 - 0.9 * u), s: 0.55, spread: 1, ph: t * 15 + i * 2, beak: scold(t, i), angry: true, legsOn: false, pitch: 0.25 });
    else orbit(cw[i], t, i, 4, px, -0.2, 0.95, 0.75, 1.35 + 0.12 * (i % 2), 3.4, 0.52, { ringOn: i === 0 });
  }
  // los dos de los costados que ignoran a M: picotean
  cw[4].pose({ x: mx - 1.0, y: 0, z: 0.6, yaw: 0.8, s: 0.55, spread: 0, pitch: 0.5 * Math.max(0, Math.sin(t * 4)), hpitch: 0.25 * Math.max(0, Math.sin(t * 4)), look: 0.3, hide: t < 17.5 });
  sweat.forEach((m, i) => { const on = t > regT + 0.9 && t < c[6]; m.visible = on; if (!on) return; const u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.position.set(T.p.x + s * (0.28 + 0.22 * u), T.p.y + 0.15 + 0.3 * u - 0.55 * u * u, 0.3); });
  k.glyphAt(qMark, T.p, 0.55, 0.25, popIn(t, regT + 0.55, c[6] - 0.1, 0.2), 0.12 * Math.sin(t * 8));
  pf(t, regT + 0.5, px, 0.1, 1, 0.05);
}
function sceneB2(t) {            // F7: máscara neutral, todo tranquilo
  const nx = lerp(BX - 1.0, BX + 1.0, lin(t, c[6], c[7]));
  N.root.visible = true; maskN.visible = true;
  const g = go(t, c[6], c[7], BX - 1.0, BX + 1.0, 0.36);
  N.pose(alive({ blink: blinkAt(t, 0.4), ...g, face: 0.95, z: -0.5, look: V(g.x + 0.5, 1.5, 3), handL: undefined, mood: 'happy' }, t, 2.2));
  N.head.getWorldPosition(T.n); focus = T.n;
  const xs = [BX - 0.8, BX + 0.1, BX + 0.95];
  for (let i = 0; i < 3; i++) {
    const pk = Math.max(0, Math.sin(t * 3.1 + i * 2.0)), glance = win(t, 22.2 + 0.2 * i, 22.9 + 0.2 * i, 0.15) * (i === 1 ? 1 : 0.6);
    cw[i].pose({ x: xs[i], y: 0, z: 0.75 + 0.1 * (i % 2), yaw: lerp(0.6 - 0.6 * i, 0.9 * (i === 2 ? -1 : 1) * 0.5, glance), s: 0.62, spread: 0, pitch: 0.5 * pk * (1 - glance), hpitch: 0.3 * pk * (1 - glance), look: lerp(0.3, -0.6, glance), tilt: 0.2 * glance, ringOn: i === 1 });
  }
  peck.forEach((m, i) => { const u = (t * 1.5 + i / 3) % 1, on = true; m.visible = on; m.position.set(xs[i] + 0.2, 0.04 + 0.12 * Math.sin(PI * u) * (u < 0.5 ? 1 : 0), 0.95); m.visible = u < 0.5; });
}
function sceneB3(t) {            // F9: los que nunca fueron atrapados
  const g = go(t, c[8], c[9], BX - 0.9, BX - 0.2, 0.45);
  M.root.visible = true; maskM.visible = true;
  M.pose(alive({ blink: blinkAt(t, 0.2), ...g, face: 0.9, z: -0.3, look: V(g.x + 0.5, 1.5, 3), handR: V(g.x + 0.4, 1.9, 0.2), wR: 1, mood: 'surprised' }, t, 0));
  M.head.getWorldPosition(T.h); focus = T.h;
  const a = scold;
  // sin anillo (1 y 2 y 3), con anillo (0)
  cw[0].pose({ x: BX - 0.35, y: 0.1 * Math.abs(Math.sin(t * 5)), z: 1.25, yaw: 0.65, s: 0.8, spread: 0.3, ph: t * 12, beak: a(t, 0), angry: true, hpitch: -0.1, ringOn: true, hide: true });
  cw[1].pose({ x: BX + 0.85, y: 0.1 * Math.abs(Math.sin(t * 5 + 1.4)), z: 1.2, yaw: -0.7, s: 0.75, spread: 0.3, ph: t * 12 + 1, beak: a(t, 1), angry: true, hpitch: -0.1 });
  const air = sm(t, 29.4, 29.8);
  for (const [i, sd] of [[2, -1], [3, 1], [4, 1]]) {
    const near = air;
    if (t < 29.4) cw[i].pose({ x: g.x + sd * (0.9 + 0.2 * i) + 0.1 * Math.sin(t * 2), cy: 1.9 + 0.1 * i + 0.1 * Math.sin(t * 7 + i), z: -0.3 + 0.2 * i, yaw: -sd * 0.8, s: 0.55, spread: 1, ph: t * 15 + i, beak: a(t, i), angry: true, legsOn: false, pitch: 0.15 });
    else orbit(cw[i], t, i, 3, g.x, -0.6, 0.95, 0.75, 1.7 + 0.1 * i, 3.4, 0.52);
  }
}

// =====================================================================================
// COMPARACIÓN (F8)
// =====================================================================================
const impT = at('para', c[7]);
function sceneK(t) {
  P.root.visible = N.root.visible = true; maskP.visible = maskN.visible = true;
  const px = KX - 0.85, nx = KX + 0.85;
  P.pose(alive({ blink: blinkAt(t, 0.6), x: px, face: 0.3, look: V(KX, 1.6, 3), squash: breathe(t), handL: V(px - 0.3, 1.0, 0.1), wL: 0.3, handR: V(px + 0.3, 1.0, 0.1), wR: 0.3 }, t, 1.7));
  N.pose(alive({ blink: blinkAt(t, 0.1), x: nx, face: -0.3, look: V(KX, 1.6, 3), squash: breathe(t, 2), handL: V(nx - 0.3, 1.0, 0.1), wL: 0.3, handR: V(nx + 0.3, 1.0, 0.1), wR: 0.3 }, t, 0.7));
  P.head.getWorldPosition(T.p); N.head.getWorldPosition(T.n); focus = t < 26.4 ? T.p : V(KX, 0.8, 0.8);
  // el cuervo mira a una y a otra
  const toP = sm(t, impT + 0.4, impT + 0.9), toN = sm(t, 25.5, 25.9) * (1 - sm(t, 26.2, 26.5));
  const yaw = -0.55 * (1 - toP) + 0.5 * toP - 0.5 * toN * toP;
  const ang = t > impT + 0.4 && !(t > 25.5 && t < 26.3);
  cw[0].pose({ x: KX + 0.15, y: 0.08 * Math.abs(Math.sin(t * 8)) * (ang ? 1 : 0), z: 0.1, yaw: (t < 25.5 ? 0.55 * toP - 0.55 * (1 - toP) : t < 26.3 ? -0.55 : 0.55), s: 0.9, spread: ang ? 0.3 : 0, ph: t * 12, beak: ang ? scold(t, 0) : 0, angry: ang, ringOn: true, hpitch: ang ? -0.1 : 0, tilt: ang ? 0 : 0.12 * Math.sin(t * 3), sq: settle(t, impT + 0.4, 0.08) });
}

// =====================================================================================
// RAMA (F10, F11)
// =====================================================================================
const BY = 2.2;
const ensT = at('enseñaron', c[9]), otrosT = at('otros', c[9]), padresT = at('padres', c[9]);
const caraT = at('cara', c[10]), amenT = at('amenazó', c[10]), transT = at('transmite', c[10]), demasT = at('demás', c[10]);
function sceneR(t) {
  const ax = RX - 0.95;
  if (t < c[10]) {            // F10
    const speak = win(t, ensT - 0.3, 31.6, 0.1), speak2 = win(t, 31.9, 33.4, 0.1);
    cw[0].pose({ x: ax, y: BY, z: 0, yaw: 0.55 - 0.3 * sm(t, 32.5, 33.0), s: 0.98, spread: 0.1 * speak, ph: t * 10, beak: Math.max(speak, speak2 * 0.6) * (0.5 + 0.5 * Math.sin(t * 11)), angry: false, ringOn: true, tilt: 0.1 * Math.sin(t * 2.3), sq: settle(t, ensT - 0.2, 0.06) });
    const listen = [0, 1].map(i => 1 - sm(t, 32.45 + 0.15 * i, 32.85 + 0.15 * i));
    for (let i = 0; i < 2; i++) {
      const x = RX + 0.55 + 0.75 * i, ang = 1 - listen[i];
      cw[1 + i].pose({ x, y: BY, z: 0.05, yaw: lerp(-0.7, -0.15, ang), s: 0.6, spread: 0.2 * ang, ph: t * 12, beak: ang * scold(t, i), angry: ang > 0.5, tilt: listen[i] * 0.3 * Math.sin(t * 1.9 + i * 2), look: lerp(-0.5, 0.2, ang), ringOn: false, sq: settle(t, 32.5 + 0.15 * i, 0.1) });
    }
    cw[0].headRoot = null;
    cw[0].root.updateMatrixWorld(true); T.p.set(ax, BY + 0.75, 0.05);
    bubbleAt(0, T.p, 0.45, 0.8, popIn(t, 31.0, 33.4, 0.3), 0.62);
    const mm = go(t, c[9], c[10], RX - 0.9, RX + 1.3, 0.42);
    M.root.visible = true; maskM.visible = true; M.pose(alive({ blink: blinkAt(t, 0.2), ...mm, face: 0.9, z: 1.1, look: V(mm.x + 0.5, 1.5, 3), mood: 'neutral' }, t, 0));
    focus = V(RX, 2.5, 0);
  } else {                    // F11
    const glare = sm(t, c[10], c[10] + 0.3);
    const xs = [RX - 1.2, RX - 0.6, RX, RX + 0.6, RX + 1.2];
    const chain = i => sm(t, transT - 0.1 + 0.33 * i, transT + 0.2 + 0.33 * i);
    const mArr = sm(t, 37.0, 37.5), showAll = t >= transT - 0.5;
    for (let i = 0; i < 5; i++) {
      const first = i === 0, big = first && t < 34.5;
      if (!first && !showAll) { cw[i].pose({ hide: true }); continue; }
      const ch = first ? sm(t, amenT - 0.3, amenT + 0.1) : chain(i - 1), ang = Math.max(ch, mArr, first ? 1 : 0);
      cw[i].pose({ x: xs[i], y: BY, z: 0.05 * (i % 2), yaw: big ? 0 : -0.35, s: big ? 0.98 : 0.72 + 0.1 * (i % 2), spread: 0.15 * ang, ph: t * 12, beak: ((first && t >= amenT - 0.3) || (!first && ch > 0.3) || mArr > 0.3) ? scold(t, i) : 0, angry: first || ang > 0.4, ringOn: i % 2 === 0, tilt: 0.05 * Math.sin(t * 5 + i) * ang, sq: settle(t, transT + 0.33 * (i - 1) + 0.15, 0.1), hpitch: mArr * 0.3 });
    }
    T.p.set(RX - 1.2, BY + 0.75, 0.05);
    bubbleAt(0, T.p, 0.0, 0.75, t < transT - 0.3 ? popIn(t, caraT - 0.1, transT - 0.1, 0.3) : 0, 0.55);
    for (let i = 1; i < 5; i++) { T.a.set(xs[i], BY + 0.75, 0.05); bubbleAt(i, T.a, 0.0, 0.55, t >= transT + 0.33 * (i - 1) ? popIn(t, transT + 0.33 * (i - 1), 37.4, 0.25) : 0, 0.38); }
    // el hombre pasa por abajo
    const mm = go(t, 36.1, c[11], RX - 1.2, RX + 1.2, 0.5);
    M.root.visible = t >= 36.0; maskM.visible = true;
    if (M.root.visible) { M.pose(alive({ blink: blinkAt(t, 0.2), ...mm, face: 0.6, z: 0.9, look: V(mm.x + 0.4, 1.6, 3), mood: 'neutral' }, t, 0)); M.head.getWorldPosition(T.h); }
    focus = t < 36.0 ? V(RX - 1.2, 2.6, 0) : T.h;
  }
}

// ---------- cámara ----------
const GA = [0, 1.5, 7.6], LA = [0, 1.35, 0];
k.shots([
  // F1
  { t: 0, pos: GA, look: LA },
  { t: 0.9, pos: [-0.1, 1.6, 4.6], look: [-0.1, 1.5, 0] },
  { t: 1.75, pos: [0.1, 0.4, 5.6], look: [0.1, 1.9, 0] },
  { t: 2.6, pos: [1.75, 1.6, 3.7], look: [1.75, 1.75, 0.5] },
  // F2
  { t: c[1], pos: [-0.2, 1.9, 8.6], look: [0, 1.5, 0], glide: false },
  { t: 4.35, pos: [0.9, 1.3, 5.2], look: [0.9, 1.3, 0] },
  { t: 5.1, pos: [0.9, 0.3, 6.4], look: [0.9, 1.9, 0] },
  // F3 TRAMPA
  { t: c[2], pos: [TX - 0.3, 1.5, 7.6], look: [TX - 0.3, 1.1, 0], cut: true },
  { t: 6.55, pos: [TX - 0.95, 1.55, 3.2], look: [TX - 1.0, 1.5, 0.3] },
  { t: 7.45, pos: [TX - 0.1, 1.5, 7.2], look: [TX - 0.1, 1.0, 0.4] },
  { t: atrapT - 0.1, pos: [TX + 0.7, 1.0, 4.0], look: [TX + 0.7, 1.0, 0.8] },
  { t: 9.05, pos: [TX - 0.4, 1.3, 4.6], look: [TX - 0.4, 1.0, 0.3] },
  { t: anilloT - 0.1, pos: [TX - 0.3, 1.4, 3.9], look: [TX - 0.3, 1.35, 0.5] },
  { t: sueltaT - 0.15, pos: [TX + 0.1, 1.8, 7.4], look: [TX + 0.1, 1.9, 0] },
  // F4
  { t: c[3], pos: [POSTX - 0.1, 1.85, 4.6], look: [POSTX, 1.85, 1.3] },
  { t: 12.5, pos: [TX - 0.1, 1.6, 7.2], look: [TX - 0.1, 1.5, 0.4] },
  // F5 CAMPUS A
  { t: c[4], pos: [0, 1.8, 8.0], look: [0, 1.4, 0], cut: true },
  { t: 14.5, pos: [AX + 1.3, 1.15, 3.3], look: [AX + 1.3, 1.15, -1.2] },
  { t: 15.1, pos: [0.1, 1.5, 3.8], look: [0.1, 1.45, 0] },
  { t: 15.62, pos: [0.1, 0.8, 5.6], look: [0.1, 1.2, 1.0] },
  { t: 16.45, pos: [-0.4, 0.5, 5.8], look: [-0.7, 1.4, 0] },
  // F6 CAMPUS B
  { t: c[5], pos: [BX, 1.55, 6.8], look: [BX, 1.4, 0], cut: true },
  { t: 18.3, pos: [BX + 0.0, 1.5, 5.6], look: [BX + 0.0, 1.35, 0.3] },
  { t: 19.0, pos: [BX, 1.5, 7.0], look: [BX, 1.4, 0] },
  { t: 19.9, pos: [BX, 1.3, 6.8], look: [BX, 1.4, 0] },
  { t: 20.45, pos: [BX + 0.6, 1.6, 3.0], look: [BX + 0.6, 2.0, 0] },
  // F7
  { t: c[6], pos: [BX, 1.3, 7.2], look: [BX, 1.2, 0] },
  { t: 21.65, pos: [BX - 0.1, 0.5, 5.8], look: [BX - 0.1, 1.3, 0] },
  { t: 22.75, pos: [BX + 0.1, 0.8, 3.0], look: [BX + 0.1, 0.8, 0.75] },
  { t: 23.45, pos: [BX + 0.65, 1.5, 3.4], look: [BX + 0.65, 1.95, -0.3] },
  // F8 COMPARACIÓN
  { t: c[7], pos: [KX, 1.6, 7.0], look: [KX, 1.45, 0], cut: true },
  { t: 25.0, pos: [KX - 0.85, 1.5, 2.8], look: [KX - 0.85, 1.62, 0] },
  { t: 25.75, pos: [KX + 0.85, 1.5, 2.8], look: [KX + 0.85, 1.62, 0] },
  { t: 26.45, pos: [KX + 0.1, 0.7, 2.2], look: [KX + 0.1, 0.65, 0.1] },
  // F9 CAMPUS B
  { t: c[8], pos: [BX + 0.05, 1.6, 7.0], look: [BX + 0.05, 1.3, 0], cut: true },
  { t: 28.0, pos: [BX + 0.3, 1.3, 5.8], look: [BX + 0.3, 1.2, 0.3] },
  { t: 28.9, pos: [BX + 0.25, 1.0, 6.6], look: [BX + 0.25, 0.9, 0.5] },
  { t: 29.5, pos: [BX + 0.1, 1.8, 8.0], look: [BX + 0.1, 1.4, 0] },
  // F10 RAMA
  { t: c[9], pos: [RX - 0.1, 2.3, 8.0], look: [RX - 0.1, 2.3, 0], cut: true },
  { t: 31.0, pos: [RX - 0.5, 2.9, 5.4], look: [RX - 0.5, 2.9, 0] },
  { t: 31.9, pos: [RX + 0.7, 2.6, 5.4], look: [RX + 0.7, 2.6, 0] },
  { t: 32.65, pos: [RX, 2.2, 8.4], look: [RX, 2.2, 0] },
  // F11
  { t: c[10], pos: [RX - 1.0, 2.95, 4.4], look: [RX - 1.0, 2.95, 0] },
  { t: 34.55, pos: [RX - 0.8, 3.1, 5.6], look: [RX - 0.8, 3.1, 0] },
  { t: 35.4, pos: [RX - 0.9, 2.8, 4.4], look: [RX - 0.9, 2.8, 0] },
  { t: transT - 0.1, pos: [RX, 2.6, 8.4], look: [RX, 2.6, 0] },
  { t: 36.9, pos: [RX, 1.1, 7.2], look: [RX + 0.1, 2.0, 0] },
  // F12 CAMPUS A (cierra el bucle con el cuadro 0)
  { t: c[11], pos: GA, look: LA, cut: true },
  { t: 38.7, pos: [-0.1, 1.6, 4.6], look: [-0.1, 1.5, 0] },
  { t: 39.6, pos: [0.1, 0.4, 5.6], look: [0.1, 1.9, 0] },
  { t: 40.45, pos: [0.1, 1.5, 7.2], look: [0.1, 1.4, 0] },
]);

// ---------- carteles ----------
tag({ text: '¡Lo persiguen!', big: true, off: BIG, from: -0.6, to: c[1] - 0.1 });
tag({ text: 'Desde 2006', big: true, off: BIG, from: c[1] + 0.15, to: c[2] - 0.1 });
tag({ text: 'Con la máscara', big: true, off: BIG, from: c[2] + 0.15, to: 7.6 });
tag({ text: '¡Los atrapan!', big: true, off: BIG, from: atrapT, to: 9.8 });
tag({ text: 'Anillo en la pata', big: true, off: BIG, from: anilloT - 0.15, to: sueltaT - 0.1 });
tag({ text: 'Los sueltan', big: true, off: BIG, from: sueltaT, to: c[3] - 0.05 });
tag({ text: 'No olvidan la cara', big: true, off: BIG, from: c[3] + 0.1, to: c[4] - 0.05 });
tag({ text: 'Años después', big: true, off: BIG, from: c[4] + 0.1, to: 14.6 });
tag({ text: '¡La regañan!', big: true, off: BIG, from: scoldT - 0.2, to: c[5] - 0.05 });
tag({ text: '¡Otra persona!', big: true, off: BIG, from: c[5] + 0.15, to: 20.45 });
tag({ text: 'Máscara neutral', big: true, off: BIG, from: c[6] + 0.55, to: 22.75 });
tag({ text: 'Dos máscaras', big: true, off: BIG, from: c[7] - 0.4, to: impT - 0.05 });
tag({ text: 'SOLO LA CARA', big: true, off: BIG, from: impT + 0.05, to: c[8] - 0.05 });
tag({ text: '¡Nunca atrapados!', big: true, off: BIG, from: at('nunca', c[8]) - 0.15, to: 28.9 });
tag({ text: 'Sin anillo', at: () => legPos(cw[1], T.leg), off: [-190, 60], from: 28.95, to: 29.5 });
tag({ text: 'Aprenden de otros', big: true, off: BIG, from: c[9] + 0.1, to: 30.95 });
tag({ text: 'No lo olvidan', big: true, off: BIG, from: c[10] + 0.1, to: 34.5 });
tag({ text: 'Se lo transmiten', big: true, off: BIG, from: transT - 0.1, to: c[11] - 0.05 });
tag({ text: 'Recuerdan la cara', big: true, off: BIG, from: c[11] + 0.1, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
sfx(c[2] - 0.05, 'whoosh', 0.5);
sfx(6.9, 'pop', 0.5); sfx(atrapT + 0.3, 'thud', 0.8); sfx(anilloT + 0.2, 'tap', 0.7); sfx(sueltaT, 'whoosh', 0.7); sfx(c[3] + 0.05, 'puff', 0.5);
sfx(15.2, 'pop', 0.6); sfx(scoldT, 'whoosh', 0.5); sfx(18.35, 'pop', 0.6); sfx(regT, 'whoosh', 0.6);
sfx(impT, 'riser_to', 1); sfx(impT, 'boom', 0.6);
sfx(ensT - 0.1, 'pop', 0.5); sfx(caraT - 0.1, 'pop', 0.5);
for (let i = 1; i < 5; i++) sfx(transT + 0.33 * (i - 1), 'pop', 0.35);
sfx(36.95, 'whoosh', 0.6);

k.follow(() => focus);
k.run(t => {
  cw.forEach(o => { o.root.visible = false; }); M.root.visible = P.root.visible = N.root.visible = false;
  loose.visible = false; bubbles.forEach(b => { b.visible = false; }); qMark.visible = false; sweat.forEach(m => { m.visible = false; }); feathers.forEach(m => { m.visible = false; }); peck.forEach(m => { m.visible = false; });
  netG.visible = false; bread.visible = false; postG.visible = false;
  fountain.userData.drops.forEach((m, i) => { const u = (t * 0.9 + i / 6) % 1; m.position.set(0.18 * Math.sin(i * 1.7 + 1) * u, 0.9 + 0.9 * Math.sin(PI * u), 0.18 * Math.cos(i * 2.1) * u); });
  const lt = t;
  if (t < c[1]) chaseA(t, t, c[1]);
  else if (t < c[2]) chaseA(t, t - c[1], 0, true);
  else if (t < c[4]) sceneT(t);
  else if (t < c[5]) sceneA2(t);
  else if (t < c[6]) sceneB1(t);
  else if (t < c[7]) sceneB2(t);
  else if (t < c[8]) sceneK(t);
  else if (t < c[9]) sceneB3(t);
  else if (t < c[11]) sceneR(t);
  else chaseA(t, t - c[11], END - c[11]);
});
