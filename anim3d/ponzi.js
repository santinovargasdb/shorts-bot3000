// Episodio: Charles Ponzi (Boston, 1920). Cuatro decorados uno al lado del otro en x:
// CALLE (0: School Street con tranvía, autos de época, la oficina y la fila de gente), OFICINA (40: escritorio,
// mapa Italia-EE.UU., el cupón postal), PIRÁMIDE (80: la pirámide de gente por la que sube la plata, y el derrumbe)
// y REDACCIÓN (120: el Boston Post, la máquina de escribir y las dos pilas de cupones).
// Tiempos de out/ponzi/timing.json (python -m anim3d.narrar ponzi).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting, windowPic, lamp } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('ponzi');
const { scene, c, at, END, sfx, tag, BIG } = k;
const SX = 0, OX = 40, PX = 80, NX = 120;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const SW = 0.14;                                         // alto de la vereda

// ---------- tiempos (palabras) ----------
const milesT0 = at('miles', 0), filaT0 = at('fila', 0), plataT0 = at('plata', 0), hombreT = at('hombre', 0), tenT = at('tenia', 0), negT = at('negocio', 0);
const solo2T = at('solo', c[1]), juntaT = at('junta', c[1]), millT = at('millon', c[1]);
const llamaT = at('llama', c[2]), ponziT = at('ponzi', c[2]), trucoT = at('compra', c[2]), cupT = at('cupones', c[2]), correoT = at('correo', c[2]);
const baratT = at('baratos', c[2]), italT = at('italia', c[2]), canjT = at('canjea', c[2]), estamT = at('estampillas', c[2]), estT = canjT - 0.05, unidT = at('unidos', c[2]);
const WKT = baratT + 0.1;                                 // Ponzi camina del escritorio al mapa
const promT = at('promete', c[3]), cincT = at('cincuenta', c[3]), ganT = at('ganancia', c[3]), cuarT = at('cuarenta', c[3]), incT = promT + 0.2;
const eneT = at('enero', c[4]), dieT = at('dieciocho', c[4]), primT = at('primeros', c[4]), cobT = at('cobran', c[4]), corrT = at('corren', c[4]), vozT = at('voz', c[4]);
const llegT = at('llega', c[5]), julT = at('julio', c[5]), milesT = at('miles', c[5]), filT = at('fila', c[5]), millonT = at('millon', c[5]), soloT = at('solo', c[5]), dondeT = at('donde', c[5]);
const casiT = at('casi', c[6]), compT = at('compra', c[6]), prim2T = at('primeros', c[6]), plataT = at('plata', c[6]), nuevT = at('nuevos', c[6]), peroT7 = at('pero', c[6]);
const postT = at('post', c[7]), bost2T = at('boston', c[7]), invT = at('investigar', c[7]);
const descT = at('descubre', c[8]), cubT = at('cubrir', c[8]), cienT = at('ciento', c[8]), circT = at('circulacion', c[8]), veintiT = at('veintisiete', c[8]), yT9 = at('y', c[8]);
const agoT = at('agosto', c[9]), derrT = at('derrumba', c[9]), presoT = at('preso', c[9]), genteT = at('gente', c[9]), pierT = at('pierde', c[9]), veint2T = at('veinte', pierT);
const entT = at('entonces', c[10]), estafT = at('estafa', c[10]), nomT = at('nombre', c[10]), esqT = at('esquema', c[10]);

// ---------- piezas propias ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const texPlane = (map, w, h, parent = scene, double = true) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, side: double ? THREE.DoubleSide : THREE.FrontSide })); parent.add(m); return m; };

/** El cupón de respuesta postal internacional (el objeto estrella): papel con borde guilloché, perforado. */
function drawCoupon(g, W, H) {
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#f6edd2'; g.fillRect(14, 14, W - 28, H - 28);
  g.fillStyle = 'rgba(0,0,0,0)';
  for (let x = 14; x <= W - 14; x += 22) for (const y of [14, H - 14]) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.restore(); }
  for (let y = 14; y <= H - 14; y += 22) for (const x of [14, W - 14]) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.restore(); }
  g.strokeStyle = 'rgba(47,111,143,0.28)'; g.lineWidth = 2;
  for (let i = 0; i < 26; i++) { g.beginPath(); for (let x = 44; x <= W - 44; x += 6) { const y = 46 + i * (H - 92) / 26 + 7 * Math.sin(x * 0.045 + i * 0.8); x === 44 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = '#2f6f8f'; g.lineWidth = 12; g.strokeRect(34, 34, W - 68, H - 68);
  g.lineWidth = 3; g.strokeRect(52, 52, W - 104, H - 104);
  for (const [x, y] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]]) { g.fillStyle = '#2f6f8f'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.fillStyle = '#f6edd2'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#1e3f5a'; g.font = '800 34px Montserrat'; g.fillText('UNION POSTALE UNIVERSELLE', W / 2, 100);
  g.fillStyle = '#8f2433'; g.font = '800 52px Montserrat'; g.fillText('COUPON-RÉPONSE', W / 2, 160);
  g.fillStyle = '#1e3f5a'; g.font = '600 28px Montserrat'; g.fillText('INTERNATIONAL', W / 2, 196);
  // globo con meridianos y el corno postal
  const cx = W / 2, cy = H * 0.66, r = 70;
  g.fillStyle = '#9fd0ea'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.fillStyle = '#8fcf6a'; g.beginPath(); g.ellipse(cx - 22, cy - 12, 26, 34, 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + 30, cy + 14, 20, 26, -0.3, 0, 7); g.fill();
  g.strokeStyle = '#1e3f5a'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
  g.lineWidth = 2; for (const e of [0.35, 0.7]) { g.beginPath(); g.ellipse(cx, cy, r * e, r, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.stroke();
  // texto chico a la izquierda (renglones) y matasellos a la derecha
  g.fillStyle = 'rgba(30,63,90,0.55)'; for (let i = 0; i < 6; i++) g.fillRect(78, 236 + i * 26, 150 - (i % 3) * 22, 9);
  g.save(); g.translate(W * 0.8, cy); g.rotate(-0.25);
  g.strokeStyle = '#a8323e'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 48, 0, 7); g.stroke();
  g.fillStyle = '#a8323e'; g.font = '800 24px Montserrat'; g.fillText('ITALIA', 0, -6); g.font = '800 20px Montserrat'; g.fillText('1920', 0, 22);
  for (let i = 0; i < 4; i++) { g.beginPath(); for (let x = -150; x <= -70; x += 4) { const y = -30 + i * 20 + 5 * Math.sin(x * 0.15); x === -150 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  g.restore();
}
const couponTex = cvTex(768, 480, drawCoupon);
/** Cupón 3D: hoja con grosor, la misma cara de los dos lados. */
function makeCoupon(w = 0.5) {
  const g = new THREE.Group(); scene.add(g); const h = w * 0.625;
  const f = texPlane(couponTex, w, h, g, false); f.position.z = 0.004;
  const b = texPlane(couponTex, w, h, g, false); b.rotation.y = PI; b.position.z = -0.004;
  return g;
}
/** Estampilla de EE.UU. (2 centavos, la tarifa de una carta en 1920). */
const stampTex = cvTex(200, 240, (g, W, H) => {
  g.fillStyle = '#f6f0e0'; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'destination-out'; for (let x = 0; x <= W; x += 20) for (const y of [0, H]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } for (let y = 0; y <= H; y += 20) for (const x of [0, W]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } g.restore();
  g.fillStyle = '#c0392b'; g.fillRect(22, 22, W - 44, H - 44);
  g.fillStyle = '#f6f0e0'; g.beginPath(); g.ellipse(W / 2, H * 0.46, 50, 62, 0, 0, 7); g.fill();
  g.fillStyle = '#c0392b'; g.beginPath(); g.arc(W / 2, H * 0.4, 24, 0, 7); g.fill(); g.beginPath(); g.ellipse(W / 2, H * 0.62, 34, 20, 0, PI, 0); g.fill();
  g.fillStyle = '#f6f0e0'; g.textAlign = 'center'; g.font = '800 22px Montserrat'; g.fillText('U.S. POSTAGE', W / 2, 46); g.font = '800 40px Montserrat'; g.fillText('2¢', W / 2, H - 34);
});
/** Billete verde de dos caras. */
const billTex = cvTex(256, 120, (g, W, H) => {
  g.fillStyle = '#9fd49a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#2f6f3a'; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12);
  g.lineWidth = 3; g.strokeRect(18, 18, W - 36, H - 36);
  g.fillStyle = '#d8efd2'; g.beginPath(); g.ellipse(W / 2, H / 2, 34, 36, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2f6f3a'; g.font = '800 54px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', W / 2, H / 2 + 3);
  g.font = '800 26px Montserrat'; g.fillText('100', 48, 38); g.fillText('100', W - 48, H - 36);
});
const makeBill = (w = 0.3) => { const m = texPlane(billTex, w, w * 0.47); m.visible = false; return m; };

/** Bastón negro con mango curvo y puntera dorada (cuelga hacia abajo desde la mano). */
function makeCane() {
  const g = new THREE.Group(); scene.add(g);
  const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.84, 8), flat(0x2b2118)), 0.008); sh.position.y = -0.42; g.add(sh);
  const hd = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 16, PI), flat(0x2b2118)), 0.008); hd.position.set(0.07, 0, 0); g.add(hd);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.05, 8), flat(0xd9a441)); tip.position.y = -0.84; g.add(tip);
  return g;
}

// ---------- autos de época y tranvía ----------
function spokes(parent, x, y, z, r) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const tire = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.1, 22), flat(0x23262d)), 0.012); tire.rotation.x = PI / 2; g.add(tire);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r * 0.75, 0.11, 22), flat(0xe8d9b0)); rim.rotation.x = PI / 2; g.add(rim);
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.025, r * 1.45, 0.115), flat(0x6a4a2a)); s.rotation.z = i * PI / 6; g.add(s); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.13, 12), flat(0xd9a441)); hub.rotation.x = PI / 2; g.add(hub);
  return g;
}
const cars = [];
function makeCar(color, z, speed, off, dir = 1, hatC = 0x2b2f3a) {
  const g = new THREE.Group(); scene.add(g); g.rotation.y = dir > 0 ? 0 : PI;
  const body = new THREE.Group(); g.add(body); const R = 0.3, wheels = [];
  for (const x of [-0.72, 0.78]) for (const zz of [-0.5, 0.5]) wheels.push(spokes(g, x, R, zz, R));
  block(body, 0x23262d, -1.1, 1.15, 0.3, 0.42, -0.42, 0.42, 0.012);
  block(body, color, 0.42, 1.12, 0.42, 0.88, -0.36, 0.36, 0.018);                     // capó
  block(body, 0x23262d, 1.12, 1.2, 0.36, 0.98, -0.38, 0.38, 0.014);                   // radiador
  block(body, 0xd9a441, 1.2, 1.23, 0.4, 0.95, -0.3, 0.3, 0.008);
  block(body, color, -1.05, 0.42, 0.42, 1.0, -0.5, 0.5, 0.02);                        // carrocería
  block(body, 0x7a3f2a, -0.95, -0.35, 1.0, 1.2, -0.42, 0.42, 0.012);                  // asiento trasero
  for (const x of [-1.0, 0.36]) for (const zz of [-0.5, 0.5]) block(body, 0x23262d, x - 0.025, x + 0.025, 1.0, 1.72, zz - 0.025, zz + 0.025, 0.008);
  block(body, 0x23262d, -1.1, 0.42, 1.72, 1.8, -0.56, 0.56, 0.016);                   // capota
  for (const x of [-0.72, 0.78]) for (const zz of [-0.5, 0.5]) block(body, 0x23262d, x - 0.36, x + 0.36, 0.62, 0.67, zz - 0.07, zz + 0.07, 0.008);
  { const ws = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.5), new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.55, side: THREE.DoubleSide })); ws.rotation.y = PI / 2; ws.position.set(0.4, 1.3, 0); body.add(ws); }
  for (const zz of [-0.3, 0.3]) { const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), flat(0xd9a441)), 0.01); l.position.set(1.22, 0.95, zz); body.add(l); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.055, 12), basic(0xfff3c0)); gl.rotation.y = PI / 2; gl.position.set(1.305, 0.95, zz); body.add(gl); }
  // chofer
  const drv = new THREE.Group(); drv.position.set(0.0, 1.0, 0.15); body.add(drv);
  { const tor = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.18, 4, 10), flat(0x4a5a7a)), 0.012); tor.position.y = 0.2; drv.add(tor);
    const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), flat(0xf6d2ae)), 0.012); hd.position.y = 0.55; drv.add(hd);
    const cap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.1, 14), flat(hatC)), 0.01); cap.position.y = 0.7; drv.add(cap);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16), flat(hatC)); brim.position.y = 0.66; drv.add(brim);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.022, 10), INK); e.position.set(0.14, 0.58, s * 0.05); e.rotation.y = PI / 2; drv.add(e); } }
  const steer = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.014, 6, 18), flat(0x23262d)), 0.006); steer.rotation.y = PI / 2; steer.rotation.x = 0.4; steer.position.set(0.22, 1.18, 0.15); body.add(steer);
  cars.push({ g, body, wheels, z, speed, off, dir, R });
  return g;
}
function makeTram() {
  const g = new THREE.Group(); scene.add(g); const wheels = [];
  block(g, 0x2f5a3a, -2.6, 2.6, 0.38, 1.15, -0.66, 0.66, 0.022);
  block(g, 0xe9d9a8, -2.6, 2.6, 1.15, 2.15, -0.62, 0.62, 0.02);
  block(g, 0x8a3a2a, -2.75, 2.75, 2.15, 2.27, -0.74, 0.74, 0.02);
  block(g, 0x8a3a2a, -2.0, 2.0, 2.27, 2.45, -0.42, 0.42, 0.016);
  const winPaint = (q, W, H) => {
    q.fillStyle = '#e9d9a8'; q.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { const x = 18 + i * (W - 36) / 8; q.fillStyle = '#9fd0ea'; q.fillRect(x + 6, 14, (W - 36) / 8 - 12, H - 36); q.fillStyle = 'rgba(255,255,255,0.6)'; q.fillRect(x + 12, 20, 10, H - 50);
      q.strokeStyle = '#1e1428'; q.lineWidth = 5; q.strokeRect(x + 6, 14, (W - 36) / 8 - 12, H - 36);
      q.fillStyle = '#f6d2ae'; if (i % 3 !== 1) { q.beginPath(); q.arc(x + (W - 36) / 16, H * 0.62, 13, 0, 7); q.fill(); q.fillStyle = '#4a3222'; q.fillRect(x + (W - 36) / 16 - 15, H * 0.62 - 20, 30, 10); } }
  };
  for (const s of [-1, 1]) { const p = picture(g, 5.1, 0.95, 0, 1.64, s * 0.625, winPaint, 512); if (s < 0) p.rotation.y = PI; }
  for (const s of [-1, 1]) { const p = picture(g, 3.0, 0.32, 0, 0.78, s * 0.665, (q, W, H) => { q.fillStyle = '#2f5a3a'; q.fillRect(0, 0, W, H); q.fillStyle = '#ffd23a'; q.font = '800 44px Montserrat'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('BOSTON ELEVATED', W / 2, H / 2 + 2); }, 512); if (s < 0) p.rotation.y = PI; }
  for (const x of [-1.9, -1.3, 1.3, 1.9]) for (const z of [-0.5, 0.5]) wheels.push(spokes(g, x, 0.26, z, 0.24));
  block(g, 0x23262d, -2.2, 2.2, 0.22, 0.38, -0.5, 0.5, 0.012);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 6), INK); pole.position.set(-0.9, 3.3, 0); pole.rotation.z = -0.62; g.add(pole);
  block(g, 0xffd23a, 2.6, 2.66, 1.7, 2.05, -0.3, 0.3, 0.01);
  g.userData.wheels = wheels;
  return g;
}

// ---------- fachadas de Boston ----------
function drawFacade(g, W, H, { wall = '#b5543c', trim = '#f1e6cc', glass = '#5b7fa8', seed = 1, floors = 4, cols = 4, shop = '#2f5a3a', door = false }) {
  const r = rng(seed);
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  // ladrillos
  const bh = 14; for (let j = 0; j * bh < H; j++) for (let i = -1; i * 40 < W; i++) { if (r() < 0.6) continue; g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.07)'; g.fillRect(i * 40 + (j % 2) * 20, j * bh, 36, bh - 3); }
  // cornisa
  g.fillStyle = trim; g.fillRect(0, 0, W, H * 0.05); g.fillStyle = '#1e1428'; g.fillRect(0, H * 0.05, W, 5);
  for (let i = 0; i < W / 30; i++) { g.fillStyle = trim; g.fillRect(i * 30 + 6, H * 0.05 + 5, 16, 14); }
  const shopH = H * 0.24, top = H * 0.09, fh = (H - shopH - top) / floors, cw = W / cols;
  for (let j = 0; j < floors; j++) for (let i = 0; i < cols; i++) {
    const cx = i * cw + cw / 2, y = top + j * fh + fh * 0.14, ww = cw * 0.46, wh = fh * 0.66;
    g.fillStyle = trim; g.fillRect(cx - ww / 2 - 8, y - 10, ww + 16, 12); g.fillRect(cx - ww / 2 - 6, y + wh, ww + 12, 10);
    g.fillStyle = r() < 0.25 ? '#ffe9a3' : glass; g.fillRect(cx - ww / 2, y, ww, wh);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(cx - ww / 2 + 6, y + 6, 8, wh - 12);
    g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.strokeRect(cx - ww / 2, y, ww, wh);
    g.beginPath(); g.moveTo(cx, y); g.lineTo(cx, y + wh); g.moveTo(cx - ww / 2, y + wh * 0.45); g.lineTo(cx + ww / 2, y + wh * 0.45); g.stroke();
  }
  const sy = H - shopH;
  g.fillStyle = door ? '#d9cfb8' : trim; g.fillRect(0, sy, W, shopH);
  g.fillStyle = '#1e1428'; g.fillRect(0, sy, W, 5);
  if (!door) {
    g.fillStyle = shop; g.fillRect(W * 0.06, sy + 12, W * 0.88, shopH * 0.18);
    for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#c8443a'; g.fillRect(W * 0.08 + i * W * 0.84 / 7, sy + shopH * 0.2, W * 0.84 / 7, shopH * 0.14); }
    g.fillStyle = '#3c4660'; g.fillRect(W * 0.1, sy + shopH * 0.4, W * 0.48, shopH * 0.6); g.fillStyle = 'rgba(255,233,163,0.5)'; g.fillRect(W * 0.13, sy + shopH * 0.45, W * 0.2, shopH * 0.3);
    g.fillStyle = '#6b3a22'; g.fillRect(W * 0.66, sy + shopH * 0.36, W * 0.2, shopH * 0.64);
    g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.strokeRect(W * 0.1, sy + shopH * 0.4, W * 0.48, shopH * 0.6); g.strokeRect(W * 0.66, sy + shopH * 0.36, W * 0.2, shopH * 0.64);
  } else {
    // planta baja de piedra con la puerta de la oficina (arco) y vidrieras
    for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(30,20,40,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, sy + i * shopH / 5); g.lineTo(W, sy + i * shopH / 5); g.stroke(); }
    const dw = W * 0.2, dx = W / 2 - dw / 2, dy = sy + shopH * 0.18;
    g.fillStyle = '#4a2a1a'; g.beginPath(); g.moveTo(dx, H); g.lineTo(dx, dy + dw / 2); g.arc(W / 2, dy + dw / 2, dw / 2, PI, 0); g.lineTo(dx + dw, H); g.fill();
    g.fillStyle = '#ffe9a3'; g.beginPath(); g.arc(W / 2, dy + dw / 2, dw / 2 - 12, PI, 0); g.fill();
    g.fillStyle = '#6b3a22'; g.fillRect(dx + 12, dy + dw / 2 + 6, dw / 2 - 16, H - dy - dw / 2 - 6); g.fillRect(W / 2 + 4, dy + dw / 2 + 6, dw / 2 - 16, H - dy - dw / 2 - 6);
    g.fillStyle = '#d9a441'; g.beginPath(); g.arc(W / 2 - 14, H - shopH * 0.3, 6, 0, 7); g.arc(W / 2 + 14, H - shopH * 0.3, 6, 0, 7); g.fill();
    g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.moveTo(dx, H); g.lineTo(dx, dy + dw / 2); g.arc(W / 2, dy + dw / 2, dw / 2, PI, 0); g.lineTo(dx + dw, H); g.stroke();
    for (const x0 of [W * 0.06, W * 0.66]) { g.fillStyle = '#3c4660'; g.fillRect(x0, sy + shopH * 0.3, W * 0.28, shopH * 0.5); g.fillStyle = '#ffe9a3'; g.font = '800 30px Montserrat'; g.textAlign = 'center'; g.fillText('$', x0 + W * 0.14, sy + shopH * 0.62); g.strokeRect(x0, sy + shopH * 0.3, W * 0.28, shopH * 0.5); }
  }
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H);
}
const facade = (x0, x1, h, z, o) => picture(scene, x1 - x0, h, (x0 + x1) / 2, h / 2, z, (g, W, H) => drawFacade(g, W, H, o), 512);

// =====================================================================================
// CALLE (x = 0): School Street, la oficina de Ponzi, la fila, tranvía y autos
// =====================================================================================
const FZ = -3.25;
facade(-2.2, 2.2, 6.0, FZ, { wall: '#d8c4a0', trim: '#f6eedb', seed: 2, floors: 4, cols: 4, door: true });
facade(-6.0, -2.2, 5.2, FZ - 0.05, { wall: '#b5543c', seed: 3, floors: 3, cols: 3, shop: '#2f4a8a' });
facade(-10.5, -6.0, 6.6, FZ - 0.05, { wall: '#9c4a3a', seed: 4, floors: 4, cols: 3, shop: '#7a2f3e' });
facade(2.2, 5.6, 5.0, FZ - 0.05, { wall: '#c98a5a', seed: 5, floors: 3, cols: 3, shop: '#2f5a3a' });
facade(5.6, 9.4, 6.3, FZ - 0.05, { wall: '#a8503a', seed: 6, floors: 4, cols: 3, shop: '#5a3a7a' });
facade(9.4, 13.4, 5.4, FZ - 0.05, { wall: '#d3b48a', seed: 7, floors: 3, cols: 4, shop: '#8a3a2a' });
facade(13.4, 17.0, 6.0, FZ - 0.05, { wall: '#b5543c', seed: 8, floors: 4, cols: 3, shop: '#2f4a8a' });
/** Cartel de dos renglones, angosto: entra entero en las tomas medias y queda fuera de los primeros planos. */
function sign2(lines, w, h, bg, fg) {
  const tx = cvTex(512, Math.round(512 * h / w), (g, W, H) => {
    g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = bg; g.fillRect(12, 12, W - 24, H - 24);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const size = Math.min(H * 0.34, Math.min(...lines.map(l => (W - 60) / (l.length * 0.66))));
    g.font = `800 ${size}px Montserrat`; lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 1.12 + size * 0.04));
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx }));
}
const officeSign = sign2(['SECURITIES', 'EXCHANGE CO.'], 1.7, 0.66, '#1e3f5a', '#ffd23a'); officeSign.position.set(0, 4.6, FZ + 0.06); scene.add(officeSign);
block(scene, 0x8f8a7e, -0.75, 0.75, 0, SW + 0.1, FZ, FZ + 0.4, 0.014);                    // escalón
// vereda y calle
block(scene, 0xcfc6b0, -12, 17, 0, SW, FZ, -1.6, 0.016);
surface(scene, tex.tiles({ base: '#ddd4bf', line: '#b5ac96', n: 2 }, 29, 1.6), 29, 1.62, 2.5, SW + 0.002, (FZ - 1.6) / 2 - 0.0, true);
block(scene, 0x9a9384, -12, 17, 0, SW + 0.01, -1.6, -1.48, 0.012);
surface(scene, tex.cobble({ base: '#c2b394', line: '#94876b' }, 16, 4), 29, 8, 2.5, 0.002, 2.5, true);
for (const z of [0.25, 0.95]) k.plane(scene, 0x5a5a62, 29, 0.06, 2.5, 0.006, z, true);
// cable del tranvía y postes contra las fachadas
{ const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 29, 6), INK); wire.rotation.z = PI / 2; wire.position.set(2.5, 4.35, 0.6); scene.add(wire);
  for (const x of [-4.4, 12.2]) { block(scene, 0x3a3f4d, x - 0.06, x + 0.06, 0, 4.6, FZ + 0.12, FZ + 0.24, 0.012);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3.9, 6), INK); arm.rotation.x = PI / 2; arm.position.set(x, 4.45, (FZ + 0.6) / 2 + 0.1); scene.add(arm); } }
lamp(scene, -5.6, -1.75); lamp(scene, 11.6, -1.75);
// macetas y cosas de vereda
for (const x of [-2.9, -1.85]) { block(scene, 0x8a5a33, x - 0.16, x + 0.16, SW, SW + 0.3, FZ + 0.05, FZ + 0.35, 0.012); const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), flat(0x4f9a4a)), 0.014); b.position.set(x, SW + 0.5, FZ + 0.2); scene.add(b); }
k.cloud(-3, 7.6, -14, 1.3); k.cloud(2.5, 8.6, -14, 1.0); k.cloud(7, 7.2, -14, 1.2); k.cloud(-7, 8.2, -14, 1.0); k.cloud(11, 8.0, -14, 1.1);
k.birds([[SX, 6.6, 0], [SX + 4, 7.2, 5], [SX - 2, 6.2, 9]], -9);
const tram = makeTram();
makeCar(0x23262d, 2.0, 3.2, 0, 1); makeCar(0x7a2f3e, 3.15, 2.8, 14, -1, 0x6b4a2a); makeCar(0x2f4a8a, 2.0, 3.2, 17, 1, 0x8a5a2a);

// =====================================================================================
// OFICINA (x = 40): empapelado, mapa del Atlántico, escritorio con plata, el cartel del 50 %
// =====================================================================================
surface(scene, tex.stripes({ a: '#cfe0c4', b: '#bcd3ae', dot: '#a3c294' }, 14, 4.5), 14, 8, OX, 4, -2.2);
surface(scene, tex.planks({ base: '#7a4a2a', line: '#4f2a14' }, 14, 1), 14, 0.95, OX, 0.475, -2.19); k.plane(scene, INK, 14, 0.06, OX, 0.96, -2.18);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527' }, 8, 6), 14, 10, OX, 0.001, 2.0, true);
{ const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshLambertMaterial({ color: 0x8f2433 })); rug.rotation.x = -PI / 2; rug.position.set(OX - 0.1, 0.004, 0.2); rug.receiveShadow = true; scene.add(rug);
  const rb = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshLambertMaterial({ color: 0xb5404f })); rb.rotation.x = -PI / 2; rb.position.set(OX - 0.1, 0.006, 0.2); rb.receiveShadow = true; scene.add(rb); }
const MAPX = OX + 0.7, MAPY = 2.25, MAPW = 2.2, MAPH = 1.5;
picture(scene, MAPW, MAPH, MAPX, MAPY, -2.17, (g, W, H) => {
  g.fillStyle = '#8cc8ec'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#6fb3e0'; g.lineWidth = 3; for (let i = 0; i < 22; i++) { g.beginPath(); g.arc((i * 89) % W, (i * 131) % H, 12, 0.2 * PI, 0.8 * PI); g.stroke(); }
  // América del Norte (costa este) a la izquierda
  g.fillStyle = '#9ad17a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.3, 0); g.lineTo(W * 0.27, H * 0.12); g.lineTo(W * 0.31, H * 0.2); g.lineTo(W * 0.26, H * 0.3); g.lineTo(W * 0.22, H * 0.42); g.lineTo(W * 0.2, H * 0.55); g.lineTo(W * 0.13, H * 0.7); g.lineTo(W * 0.15, H * 0.85); g.lineTo(W * 0.08, H); g.lineTo(0, H); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.stroke();
  // Europa a la derecha, con la bota de Italia
  g.fillStyle = '#f1d38a'; g.beginPath(); g.moveTo(W, 0); g.lineTo(W * 0.72, 0); g.lineTo(W * 0.7, H * 0.14); g.lineTo(W * 0.74, H * 0.26); g.lineTo(W * 0.69, H * 0.36); g.lineTo(W * 0.72, H * 0.48);
  g.lineTo(W * 0.8, H * 0.44); g.lineTo(W * 0.83, H * 0.56); g.lineTo(W * 0.87, H * 0.68); g.lineTo(W * 0.92, H * 0.76); g.lineTo(W * 0.9, H * 0.82); g.lineTo(W * 0.95, H * 0.8); g.lineTo(W * 0.92, H * 0.66); g.lineTo(W * 0.88, H * 0.56); g.lineTo(W * 0.92, H * 0.48); g.lineTo(W, H * 0.5); g.fill(); g.stroke();
  g.fillStyle = '#7bb574'; g.beginPath(); g.moveTo(W * 0.8, H * 0.44); g.lineTo(W * 0.83, H * 0.56); g.lineTo(W * 0.87, H * 0.68); g.lineTo(W * 0.92, H * 0.76); g.lineTo(W * 0.9, H * 0.82); g.lineTo(W * 0.95, H * 0.8); g.lineTo(W * 0.92, H * 0.66); g.lineTo(W * 0.88, H * 0.56); g.lineTo(W * 0.9, H * 0.46); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#7bb574'; g.beginPath(); g.ellipse(W * 0.86, H * 0.88, 16, 9, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#1e1428'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.fillText('EE.UU.', W * 0.11, H * 0.4); g.fillText('ITALIA', W * 0.8, H * 0.95);
  g.fillStyle = '#d63c3c'; g.beginPath(); g.arc(W * 0.27, H * 0.2, 10, 0, 7); g.fill(); g.font = '800 22px Montserrat'; g.fillStyle = '#1e1428'; g.fillText('BOSTON', W * 0.19, H * 0.16);
  g.setLineDash([16, 12]); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.85, H * 0.62); g.quadraticCurveTo(W * 0.55, H * 0.15, W * 0.29, H * 0.22); g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#d9a441'; g.lineWidth = 20; g.strokeRect(10, 10, W - 20, H - 20); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); g.strokeRect(20, 20, W - 40, H - 40);
}, 640);
const mapPt = (u, v, out) => out.set(MAPX - MAPW / 2 + u * MAPW, MAPY + MAPH / 2 - v * MAPH, -2.12);
const poster = picture(scene, 1.05, 1.4, OX - 2.05, 2.1, -2.16, (g, W, H) => {
  g.fillStyle = '#fff3d6'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8302a'; g.fillRect(0, 0, W, H * 0.16);
  g.fillStyle = '#ffffff'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('INVIERTA', W / 2, H * 0.08);
  g.fillStyle = '#1e1428'; g.font = '800 128px Montserrat'; g.fillText('50%', W / 2, H * 0.38);
  g.font = '800 54px Montserrat'; g.fillText('EN 45', W / 2, H * 0.6); g.fillText('DÍAS', W / 2, H * 0.73);
  g.fillStyle = '#2f6f3a'; g.font = '800 70px Montserrat'; g.fillText('$ $ $', W / 2, H * 0.88);
  g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
}, 384);
windowPic(scene, 1.0, 1.4, OX + 2.75, 2.3, -2.17, { curtain: '#2f5a3a' });
painting(scene, 0.6, 0.5, OX - 3.0, 2.6, -2.17, 4);
const clockG = new THREE.Group(); clockG.position.set(OX - 0.75, 3.45, -2.15); scene.add(clockG);
{ clockG.add(outlined(new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), basic(0xfff8e8)), 0.02)); const rim = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.22, 24), basic(0x6b3a22)); rim.position.z = 0.002; clockG.add(rim); }
const hands2 = [0.13, 0.09].map(l => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.018, l), INK); m.geometry.translate(0, l / 2, 0); m.position.z = 0.005; clockG.add(m); return m; });
// escritorio con pilas de billetes, canasto que desborda y caja fuerte
block(scene, 0x6b3a22, OX - 2.05, OX - 0.85, 0, 0.74, -0.75, 0.05, 0.02); block(scene, 0x8a4f2e, OX - 2.1, OX - 0.8, 0.74, 0.8, -0.8, 0.1, 0.016);
picture(scene, 1.0, 0.5, OX - 1.45, 0.38, 0.055, (g, W, H) => { g.fillStyle = '#6b3a22'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 8; g.strokeRect(14, 14, W / 2 - 22, H - 28); g.strokeRect(W / 2 + 8, 14, W / 2 - 22, H - 28); g.fillStyle = '#d9a441'; g.fillRect(W / 4 - 12, H / 2 - 4, 24, 8); g.fillRect(3 * W / 4 - 12, H / 2 - 4, 24, 8); });
const stacks = [];
for (const [x, z, n] of [[-1.85, -0.45, 6], [-1.6, -0.2, 4], [-1.3, -0.5, 8], [-1.05, -0.25, 5]]) {
  const g = new THREE.Group(); g.position.set(OX + x, 0.8, z); scene.add(g);
  for (let i = 0; i < n; i++) { const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.13), flat(0x9fd49a)), 0.008); b.position.y = 0.02 + i * 0.037; b.rotation.y = 0.15 * Math.sin(i * 2.3 + x); g.add(b); const band = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.037, 0.135), flat(0xf3ecd8)); band.position.copy(b.position); band.rotation.y = b.rotation.y; g.add(band); }
  stacks.push(g);
}
{ const lampG = new THREE.Group(); lampG.position.set(OX - 1.95, 0.8, -0.65); scene.add(lampG);
  block(lampG, 0xd9a441, -0.08, 0.08, 0, 0.03, -0.06, 0.06, 0.008); block(lampG, 0xd9a441, -0.012, 0.012, 0.03, 0.38, -0.012, 0.012, 0.006);
  const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.12, 16, 1, true), flat(0x2f6f3a, { side: THREE.DoubleSide })), 0.01); sh.position.y = 0.4; lampG.add(sh); }
const basket = new THREE.Group(); basket.position.set(OX - 0.55, 0, -0.35); scene.add(basket);
{ basket.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 16, 1, true), flat(0x9a6638, { side: THREE.DoubleSide })), 0.012)); basket.children[0].position.y = 0.2;
  for (let i = 0; i < 6; i++) { const b = makeBill(0.24); b.visible = true; b.position.set(0.12 * Math.cos(i * 1.1), 0.4 + 0.04 * (i % 3), 0.12 * Math.sin(i * 1.1)); b.rotation.set(-0.9 + 0.3 * (i % 2), i, 0.3 * i); basket.add(b); } }
{ const safe = new THREE.Group(); safe.position.set(OX + 2.0, 0, -1.75); scene.add(safe);
  block(safe, 0x3a3f4d, -0.38, 0.38, 0, 0.95, -0.3, 0.3, 0.02);
  picture(safe, 0.62, 0.8, 0, 0.5, 0.305, (g, W, H) => { g.fillStyle = '#4a5060'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 6; g.strokeRect(16, 16, W - 32, H - 32); g.fillStyle = '#d9a441'; g.beginPath(); g.arc(W / 2, H * 0.45, 36, 0, 7); g.fill(); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, H * 0.45, 12, 0, 7); g.fill(); g.fillStyle = '#ffd23a'; g.font = '800 22px Montserrat'; g.textAlign = 'center'; g.fillText('S.E.C.', W / 2, H * 0.82); });
  block(safe, 0x23262d, -0.4, 0.4, 0.95, 1.0, -0.32, 0.32, 0.012); }
{ const rack = new THREE.Group(); rack.position.set(OX - 3.4, 0, -1.4); scene.add(rack);
  block(rack, 0x6b3a22, -0.03, 0.03, 0, 1.85, -0.03, 0.03, 0.01); block(rack, 0x6b3a22, -0.22, 0.22, 0, 0.04, -0.22, 0.22, 0.01);
  const hat = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.14, 18), flat(0x4a3222)), 0.012); hat.position.set(0.12, 1.78, 0); rack.add(hat);
  const coat = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.5, 4, 12), flat(0x6a5a8a)), 0.014); coat.position.set(-0.1, 1.3, 0.06); rack.add(coat); }

// =====================================================================================
// PIRÁMIDE (x = 80): escenario con la pirámide escalonada de gente
// =====================================================================================
surface(scene, tex.stripes({ a: '#3f6d6a', b: '#355e5b', dot: '#2c4f4c' }, 16, 6), 22, 12, PX, 6, -4.6);
surface(scene, tex.tiles({ base: '#e9dfc8', line: '#b9ab8f', n: 4 }, 10, 8), 22, 16, PX, 0.001, 1.0, true);
for (const s of [-1, 1]) {           // telones
  const cur = new THREE.Group(); cur.position.set(PX + s * 3.6, 0, -2.0); scene.add(cur);
  for (let i = 0; i < 4; i++) { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 7.5, 12), flat(i % 2 ? 0xa8283a : 0x8f1f30)), 0.014); m.position.set(s * i * 0.34, 3.75, 0); cur.add(m); }
}
const bulbs = [];
for (let i = 0; i < 22; i++) { const x = PX - 3.3 + i * 0.315, y = 6.9 - 0.35 * Math.sin(PI * i / 21); const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), basic(0xffe39a)); b.position.set(x, y, -2.4); scene.add(b); bulbs.push(b); }
{ const pts = bulbs.map(b => [b.position.x, b.position.y + 0.05]); const g = new THREE.Group(); g.position.z = -2.42; scene.add(g); k.stroke(g, pts.map(([x, y]) => [x, y]), 0.02, false, 0); }
const TH = 1.25;
const TIERS = [
  { hw: 1.2, front: 0.45, y: 0 }, { hw: 0.8, front: -0.25, y: TH }, { hw: 0.45, front: -0.95, y: 2 * TH },
];
const BACKZ = -3.0;
const tiers = TIERS.map((T, i) => {
  const g = new THREE.Group(); const zc = (T.front + BACKZ) / 2, d = T.front - BACKZ; g.position.set(PX, T.y, zc); scene.add(g);
  block(g, [0xd9a85a, 0xe2b867, 0xf0c870][i], -T.hw, T.hw, 0, TH, -d / 2, d / 2, 0.026);
  surface(g, tex.bricks({ base: ['#d9a85a', '#e2b867', '#f0c870'][i], mortar: '#a87a32', seed: 3 + i, rows: 4, cols: 3 }, T.hw * 1.2, 1), T.hw * 2 - 0.02, TH - 0.02, 0, TH / 2, d / 2 + 0.004);
  g.userData = { x0: PX, y0: T.y, z0: zc };
  return g;
});
// fila por fila: dónde para cada uno
const ROWS = [
  { y: 0, z: 1.05, xs: [-1.05, -0.35, 0.35, 1.05] },
  { y: TH, z: 0.15, xs: [-0.7, 0, 0.7] },
  { y: 2 * TH, z: -0.55, xs: [-0.35, 0.35] },
];
const TOP = { x: PX, y: 3 * TH, z: -1.25 };
// cartel final con lamparitas
const marquee = new THREE.Group(); marquee.position.set(PX, -2, -2.6); scene.add(marquee);
{ block(marquee, 0xa8283a, -1.85, 1.85, -0.55, 0.55, -0.1, 0.1, 0.03);
  const s = k.sign('ESQUEMA PONZI', 3.3, 0.78, { bg: '#ffd23a', fg: '#1e1428' }); s.position.z = 0.11; marquee.add(s);
  for (let i = 0; i < 24; i++) { const u = i / 24, p = u < 0.5 ? [-1.75 + 7 * u, 0.47] : [1.75 - 7 * (u - 0.5), -0.47]; const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), basic(0xfff3c0)); b.position.set(p[0], p[1], 0.12); marquee.add(b); bulbs.push(b); }
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 6, 6), INK); w.position.set(s * 1.4, 3.55, 0); marquee.add(w); } }   // cuelga de dos cables y baja desde arriba
// jaula del arresto
const cage = new THREE.Group(); scene.add(cage);
{ const bar = (x, z) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.15, 8), flat(0x3a3f4d)), 0.008); m.position.set(x, 1.075, z); cage.add(m); };
  for (let i = 0; i <= 6; i++) { const x = -0.5 + i / 6; bar(x, 0.45); bar(x, -0.45); }
  for (let i = 1; i < 5; i++) { const z = -0.45 + i * 0.18; bar(-0.5, z); bar(0.5, z); }
  block(cage, 0x3a3f4d, -0.55, 0.55, 2.12, 2.2, -0.5, 0.5, 0.014); block(cage, 0x3a3f4d, -0.55, 0.55, 0, 0.06, -0.5, 0.5, 0.012); }
const rubble = Array.from({ length: 7 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.18), flat(0xe2b867)), 0.012); m.visible = false; scene.add(m); return m; });
const paper = new THREE.Group(); scene.add(paper);           // el diario que llega volando a la pirámide
const paperTex = cvTex(400, 520, (g, W, H) => {
  g.fillStyle = '#f3ecd8'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428'; g.textAlign = 'center';
  g.font = '800 50px Montserrat'; g.fillText('BOSTON POST', W / 2, 62); g.fillRect(20, 76, W - 40, 5);
  g.font = '800 92px Montserrat'; g.fillText('PONZI', W / 2, 178); g.font = '800 40px Montserrat'; g.fillText('¿Y LOS CUPONES?', W / 2, 232);
  for (let i = 0; i < 9; i++) for (const x of [24, W / 2 + 8]) g.fillRect(x, 262 + i * 26, W / 2 - 34 - (i % 3) * 12, 9);
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
});
{ const f = texPlane(paperTex, 0.62, 0.8, paper, true); f.position.z = 0.002; }

// =====================================================================================
// REDACCIÓN (x = 120): el Boston Post, la máquina de escribir, las dos pilas de cupones
// =====================================================================================
surface(scene, tex.bricks({ base: '#c98a6a', mortar: '#a86b4f', seed: 9 }, 10, 6), 14, 8.5, NX, 4.25, -2.2);
surface(scene, tex.planks({ base: '#5a3a2a', line: '#3a2418' }, 14, 1), 14, 1.0, NX, 0.5, -2.19); k.plane(scene, INK, 14, 0.06, NX, 1.01, -2.18);
surface(scene, tex.planks({ base: '#a86b3f', line: '#7a4a27', seed: 3 }, 8, 6), 14, 10, NX, 0.001, 2.0, true);
{ const s = sign2(['BOSTON', 'POST'], 1.3, 0.66, '#1e1428', '#f3ecd8'); s.position.set(NX + 3.0, 3.6, -2.16); scene.add(s); }
windowPic(scene, 1.0, 1.4, NX + 3.0, 2.2, -2.17, { curtain: '#7a2f3e' });
for (const [x, y] of [[NX - 1.5, 2.5], [NX - 2.3, 2.1]]) picture(scene, 0.55, 0.7, x, y, -2.17, (g, W, H) => { g.fillStyle = '#f3ecd8'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428'; g.font = '800 28px Montserrat'; g.textAlign = 'center'; g.fillText('POST', W / 2, 40); g.fillRect(10, 50, W - 20, 4); for (let i = 0; i < 8; i++) g.fillRect(14, 70 + i * 22, W - 28 - (i % 2) * 30, 8); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); });
const lampN = new THREE.Group(); lampN.position.set(NX + 0.9, 4.6, 0.1); scene.add(lampN);
{ const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 6), INK); rod.position.y = -0.7; lampN.add(rod);
  const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.22, 18, 1, true), flat(0x2f6f3a, { side: THREE.DoubleSide })), 0.012); sh.position.y = -1.45; lampN.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), basic(0xfff3c0)); bulb.position.y = -1.55; lampN.add(bulb); }
// escritorio
block(scene, 0x6b3a22, NX - 0.55, NX + 0.45, 0, 0.74, 0.0, 0.72, 0.02); block(scene, 0x8a4f2e, NX - 0.6, NX + 0.5, 0.74, 0.8, -0.05, 0.77, 0.016);
{ const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 12), flat(0xf3ecd8)), 0.01); cup.position.set(NX + 0.36, 0.85, 0.55); scene.add(cup);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.4), flat(0xf3ecd8)); p.position.set(NX - 0.42, 0.81 + i * 0.013, 0.4); p.rotation.y = 0.2 * i; scene.add(p); } }
// máquina de escribir (el teclado mira al periodista, que está detrás)
const tw = new THREE.Group(); tw.position.set(NX - 0.05, 0.8, 0.4); tw.rotation.y = PI; scene.add(tw);
block(tw, 0x23262d, -0.22, 0.22, 0, 0.09, -0.16, 0.16, 0.012);
{ const sh = new THREE.Shape([[-0.16, 0.09], [0.16, 0.09], [0.16, 0.2], [-0.16, 0.13]].map(p => new THREE.Vector2(p[1] * 0 + p[0], p[1])));
  block(tw, 0x2b2f3a, -0.2, 0.2, 0.09, 0.2, -0.16, -0.02, 0.012); block(tw, 0x2b2f3a, -0.2, 0.2, 0.09, 0.13, -0.02, 0.15, 0.01); }
for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const kk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), flat(0xf3ecd8)), 0.005); kk.position.set(-0.16 + i * 0.053 + (r % 2) * 0.02, 0.14 + r * 0.02, 0.12 - r * 0.045); tw.add(kk); }
const carriage = new THREE.Group(); carriage.position.set(0, 0.24, -0.1); tw.add(carriage);
{ const roller = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 14), flat(0x23262d)), 0.008); roller.rotation.z = PI / 2; carriage.add(roller);
  for (const s of [-1, 1]) { const kn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 12), flat(0xd9a441)), 0.006); kn.rotation.z = PI / 2; kn.position.x = s * 0.27; carriage.add(kn); }
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.015, 0.015), flat(0xd9a441)); lever.position.set(-0.3, 0.05, 0.02); carriage.add(lever); }
const sheetTex = cvTex(256, 320, () => {}); const sheetCanvas = sheetTex.image;
const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.36), new THREE.MeshBasicMaterial({ map: sheetTex, side: THREE.DoubleSide })); sheet.position.set(0, 0.1, -0.03); sheet.rotation.set(0.12, PI, 0); sheet.scale.setScalar(0.62); carriage.add(sheet);
const SHEET_LINES = ['PONZI:', '¿CUÁNTOS', 'CUPONES', 'HAY?', '...'];
let sheetDrawn = -1;
function drawSheet(n) {
  if (n === sheetDrawn) return; sheetDrawn = n; const g = sheetCanvas.getContext('2d'), W = sheetCanvas.width, H = sheetCanvas.height;
  g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
  g.fillStyle = '#1e1428'; g.font = '800 34px Montserrat'; g.textAlign = 'left';
  let left = n; SHEET_LINES.forEach((ln, i) => { if (left <= 0) return; const s = ln.slice(0, left); left -= ln.length; g.fillText(s, 20, 52 + i * 46); });
  sheetTex.needsUpdate = true;
}
// pilas de cupones: la que haría falta (crece hasta el techo) y la que existía (chiquita)
const stackTex = cvTex(64, 64, (g, W, H) => { g.fillStyle = '#f6edd2'; g.fillRect(0, 0, W, H); g.fillStyle = '#c9b88a'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 8, W, 2); g.fillStyle = '#2f6f8f'; g.fillRect(0, 0, 4, H); g.fillRect(W - 4, 0, 4, H); });
stackTex.wrapS = stackTex.wrapT = THREE.RepeatWrapping;
const tallMap = stackTex.clone(); tallMap.needsUpdate = true;
const tall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 0.32), [new THREE.MeshLambertMaterial({ map: tallMap }), new THREE.MeshLambertMaterial({ map: tallMap }), new THREE.MeshLambertMaterial({ map: couponTex }), new THREE.MeshLambertMaterial({ color: 0xf6edd2 }), new THREE.MeshLambertMaterial({ map: tallMap }), new THREE.MeshLambertMaterial({ map: tallMap })]);
outlined(tall, 0.012); tall.position.set(NX - 1.5, 0, 0.3); scene.add(tall);
const tallTop = makeCoupon(0.5); tallTop.rotation.x = -PI / 2;
const tiny = new THREE.Group(); tiny.position.set(NX - 0.9, 0, 0.5); scene.add(tiny);
for (let i = 0; i < 3; i++) { const cp = makeCoupon(0.34); scene.remove(cp); cp.rotation.x = -PI / 2; cp.rotation.z = 0.2 * (i - 1); cp.position.y = 0.01 + i * 0.012; tiny.add(cp); }

// ---------- personajes ----------
const ponzi = makeToon({ shirt: 0x2e3b5e, skin: 0xf2c9a0, hair: 0x2b2118, hat: { type: 'boater', color: 0xf0d68a, band: 0x1e1428 }, detail: ['collar', 'tie', 'buttons'] }); scene.add(ponzi.root);
{ const pocket = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.05), basic(0xffffff)); pocket.position.set(-0.1, 0.98, 0.19); pocket.rotation.y = -0.4; ponzi.root.children[0].add(pocket);
  const flower = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0xd63c3c)), 0.006); flower.position.set(0.11, 1.0, 0.18); ponzi.root.children[0].add(flower); }
const cane = makeCane();
const coupon = makeCoupon(0.5);
const COLORS = [0x6a8f3a, 0x8f4a3a, 0x3f6ea8, 0x7a5a9a, 0xc98a3a, 0x3f8f7a, 0xa83246, 0x5a6a7a, 0x8a6a4a, 0x2f7a5a, 0xb5862f, 0x6a4a8a, 0x4a7a9a, 0x9a5a3a, 0x3a5a8a, 0x8a3a6a];
const HATS = [{ type: 'bowler', color: 0x4a3222 }, { type: 'fedora', color: 0x5a5a62 }, { type: 'fedora', color: 0x7a2f3e }, null, { type: 'fedora', color: 0x6b4a2a }, { type: 'bowler', color: 0x23262d }];
const HAIR = [0x2b2118, 0x6b4a2a, 0xc98a3a, 0x23262d, 0x8a5a2a, 0xd8d8d8];
const crowd = COLORS.map((col, i) => { const tn = makeToon({ shirt: col, hair: HAIR[i % 6], hat: HATS[i % 6], mustache: i % 4 === 1, detail: i % 3 === 0 ? ['collar', 'tie'] : i % 3 === 1 ? ['buttons'] : ['collar', 'buttons'], skin: [0xf6d2ae, 0xeec39a, 0xf2c9a0, 0xd9a77e][i % 4] }); scene.add(tn.root); return tn; });
const cop = makeToon({ shirt: 0x1b2a55, hair: 0x2b2118, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['buttons', 'belt', 'badge'] }); scene.add(cop.root);
const club = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.45, 8), flat(0x6b3a22)), 0.008); scene.add(club);
const reporter = makeToon({ shirt: 0xf3ecd8, hair: 0x6b4a2a, hat: { type: 'fedora', color: 0x5a5a62, band: 0x1e1428 }, detail: ['tie', 'buttons'] }); scene.add(reporter.root);
{ const card = k.sign('PRESS', 0.16, 0.08, { bg: '#ffffff' }); card.position.set(0.12, 0.25, 0.2); card.rotation.y = 0.5; reporter.head.add(card);
  for (const s of [-1, 1]) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 6, 14), flat(0x3a3f4d)); band.rotation.x = PI / 2; band.position.set(s * 0.25, 0.92, 0); band.scale.set(0.7, 0.7, 0.7); } }
const editor = makeToon({ shirt: 0x7a2f3e, hair: 0xd8d8d8, hat: null, mustache: true, detail: ['collar', 'tie', 'buttons'] }); scene.add(editor.root);
const glasses = new THREE.Group(); editor.head.add(glasses);
{ for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.01, 6, 18), INK); r.position.set(s * 0.118, 0.01, 0.29); glasses.add(r); } const br = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.012), INK); br.position.set(0, 0.03, 0.3); glasses.add(br); }
const editorPaper = new THREE.Group(); scene.add(editorPaper); { const f = texPlane(paperTex, 0.36, 0.46, editorPaper, true); f.rotation.y = 0; }
const bgWalker = k.walker({ toon: { shirt: 0xe9e2cf, hair: 0x2b2118, hat: { type: 'fedora', color: 0x4a3222 }, detail: ['tie'] }, cx: NX, z: -1.55, speed: 0.55, off: 2, dir: 1, span: 6 });
const cuffs = [0, 1].map(() => { const m = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 14), flat(0xb9bec8)), 0.006); m.visible = false; scene.add(m); return m; });

// ---------- partículas ----------
const bills = Array.from({ length: 16 }, () => makeBill(0.28));
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.28));
const coinsG = [0, 1, 2, 3, 4].map(() => k.glyph('$', '#59c36a', 0.26));
const bangs = [0, 1, 2].map(() => k.glyph('!', '#ffd23a', 0.45));
const qMark = k.glyph('?', '#ffd23a', 0.5), lossG = [0, 1, 2, 3, 4].map(() => k.glyph('-$', '#ff5a4a', 0.32));
const letters = ['P', 'O', 'N', 'Z', 'I', '?'].map(s => k.glyph(s, '#ffffff', 0.18));
const dizzy = [0, 1, 2].map(() => k.glyph('✦', '#ffd23a', 0.2));
const stamps = Array.from({ length: 5 }, () => { const m = texPlane(stampTex, 0.16, 0.19); m.visible = false; return m; });
const fleet = Array.from({ length: 6 }, () => { const m = texPlane(couponTex, 0.3, 0.19); m.visible = false; return m; });
const miniCoupon = (() => { const m = texPlane(couponTex, 0.34, 0.21); m.visible = false; return m; })();
const sweat = [0, 1].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const dust1 = k.puffs(5), dust2 = k.puffs(5), dust3 = k.puffs(5), dust4 = k.puffs(4), dust5 = k.puffs(4), dustP = k.puffs(5), dustC = k.puffs(5);
const speedL = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });

// ---------- posar ----------
const H = { pz: V(0, 0, 0), rep: V(0, 0, 0), ed: V(0, 0, 0), cop: V(0, 0, 0) };
const crowdHead = crowd.map(() => V(0, 0, 0));
const TV = V(0, 0, 0), above = (v, d = 0.4) => () => TV.copy(v).setY(v.y + d), toCam = v => V(v.x, v.y, v.z + 3);
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.root.rotation.x = 0; tn.root.rotation.z = 0; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const QX = i => 0.95 + i * 0.66, QZ = -2.35;
const inStreet = t => t < c[2] || (t >= c[4] && t < c[6]);
const inOffice = t => t >= c[2] && t < c[4];
const inPyr = t => (t >= c[6] && t < c[7]) || t >= c[9];
const inNews = t => t >= c[7] && t < c[9];
let billsUsed = 0;
const billAt = (pos, rx, ry, rz, s = 1) => { const b = bills[billsUsed++]; if (!b) return; b.visible = true; b.position.copy(pos); b.rotation.set(rx, ry, rz); b.scale.setScalar(s); };

/** El bastón: cuelga de la mano izquierda (o se agita si está en alto). */
function caneAt(tn, t, wave = 0) {
  tn.hand(0, tmp); cane.visible = true; cane.position.copy(tmp); cane.rotation.set(0.1, 0, -0.08 + wave * (2.6 + 0.35 * Math.sin(t * 12)));
}

function poseStreet(t) {
  const on = inStreet(t);
  tram.visible = false;                                  // el tranvía ya no cruza al arranque: el cuadro 0 es la fila y la lluvia de plata
  if (tram.visible) { const x = lerp(-3.2, 13, lin(t, 0, 2.2)); tram.position.set(x, 0, 0.6); tram.userData.wheels.forEach(w => { w.rotation.z = -x / 0.24; }); }
  const carsOn = false;          // al principio pasaba un auto por delante de todo
  for (const cr of cars) {
    cr.g.visible = carsOn; if (!carsOn) continue;
    const u = ((t * cr.speed + cr.off) % 32 + 32) % 32, x = cr.dir > 0 ? -14 + u : 18 - u;
    cr.g.position.set(x, 0.01 * Math.abs(Math.sin(t * 9 + cr.off)), cr.z); cr.body.position.y = 0.012 * Math.sin(t * 13 + cr.off); cr.body.rotation.x = 0.01 * Math.sin(t * 7);
    cr.wheels.forEach(w => { w.rotation.z = -u / cr.R; });
  }
  if (!on) return;
  // ---- Ponzi en la puerta ----
  const PZX = 0, PZZ = -2.25;
  let p;
  if (t < c[2]) {                                            // ARRANQUE: la fila, la lluvia de plata y Ponzi festejando (cuadro 0 ya en acción)
    const chin = win(t, tenT - 0.1, juntaT, 0.2);            // "no tenía ningún negocio": mano al mentón
    p = { x: PZX, y: SW + hop(t, millT, 0.2) + hop(t, negT + 0.1, 0.08) + 0.03 * Math.abs(Math.sin(t * 4)), z: PZZ, face: 0.3, squash: breathe(t), look: V(PZX + 0.3, 1.7, 2.5),
      ...moodAt(t, [[0, 'happy'], [tenT - 0.1, 'sly'], [juntaT - 0.1, 'surprised'], [millT, 'happy']]) };
    p.handR = V(PZX + 0.36, 1.9 + 0.1 * Math.sin(t * 9), PZZ + 0.25); p.wR = 1;
    p.handL = V(PZX - 0.3, 0.86 + SW, PZZ + 0.15); p.wL = 1;
    if (chin > 0.05) { p.handR = V(PZX + 0.2, 1.62 + SW, PZZ + 0.32); p.tilt = 0.12; }
  } else if (t < c[5]) {
    const JX = 0.6;                                          // en enero está al costado de la puerta (la puerta queda libre)
    p = { x: JX, y: SW + hop(t, cobT, 0.1), z: PZZ, face: -0.2, squash: breathe(t), look: t < primT ? V(JX - 0.2, 1.6, 2.5) : (t < corrT ? toCam(crowdHead[14]) : V(JX - 2, 1.5, 1)),
      ...moodAt(t, [[0, 'happy'], [eneT, 'neutral'], [dieT, 'happy'], [corrT, 'sly']]) };
    p.handR = talk(t, JX, PZZ, 1); p.wR = 0.7; p.handL = V(JX - 0.3, 0.86 + SW, PZZ + 0.15); p.wL = 1;
    if (t >= dieT && t < primT) { p.handL = V(JX - 0.5, 1.2 + SW, PZZ + 0.25); p.wL = 1; }                   // señala la puerta
  } else {
    const rain = win(t, llegT - 0.2, c[6] + 1, 0.25);
    p = { x: PZX, y: SW + hop(t, millonT, 0.2) + hop(t, soloT + 0.2, 0.12), z: PZZ, face: 0.3, squash: settle(t, millonT + 0.4, 0.14) * breathe(t), look: V(PZX + 0.3, 1.7, 2.5),
      ...moodAt(t, [[0, 'happy'], [llegT, 'sly'], [milesT, 'happy'], [millonT, 'surprised'], [millonT + 0.6, 'happy'], [dondeT, 'sly']]) };
    p.handR = rain > 0.05 ? V(PZX + 0.36, 1.9 + 0.1 * Math.sin(t * 9), PZZ + 0.25) : talk(t, PZX, PZZ, 1); p.wR = rain > 0.05 ? rain : 0.6;
    p.handL = V(PZX - 0.36, 1.85 + SW, PZZ + 0.2); p.wL = 0;            // festeja con la derecha; el bastón queda colgando
    if (p.wL < 0.05) { p.handL = V(PZX - 0.3, 0.86 + SW, PZZ + 0.15); p.wL = 1; }
  }
  P(ponzi, p, t, 0); ponzi.head.getWorldPosition(H.pz);
  caneAt(ponzi, t, 0);
  // ---- la fila ----
  const hookM = t < c[2], big = hookM || t >= c[5], mil = hookM ? millT : millonT, fil0 = hookM ? -0.5 : filT, endJ = hookM ? c[2] + 1 : c[6] + 1;
  const nQ = big ? 14 : 3;
  crowd.forEach((tn, i) => {
    if (i >= 12 && t >= c[4] && t < c[5]) return;          // en enero, 12-15 hacen otra cosa
    if (i >= nQ) { tn.root.visible = false; return; }
    const x = QX(i) + (t >= c[4] && t < c[5] ? 0.5 : 0.65), ph = i * 1.7;
    const q = { x, y: SW, z: QZ + 0.06 * Math.sin(i * 2.1), face: -PI / 2 + 0.9 + 0.25 * Math.sin(t * 0.7 + ph), squash: breathe(t, ph),
      look: i % 3 === 0 ? V(x + 0.5, 1.5, 3) : V(x - 2, 1.5 + 0.1 * Math.sin(t + ph), 0.5), mood: i % 4 === 2 ? 'happy' : 'neutral' };
    if (i % 4 === 1) { q.handL = V(x - 0.1, 1.15, QZ + 0.3); q.wL = 0.9; q.look = V(x, 1.0, QZ + 0.6); }          // mira el reloj
    if (i % 4 === 3) { q.handR = talk(t, x, QZ, 1, ph); q.wR = 0.5; }
    if (big) {                                               // arranque y julio: la fila se impacienta y festeja el millón
      q.y = SW + hop(t, mil + 0.05 * i, 0.12) + 0.03 * Math.abs(Math.sin(t * 3 + ph));
      if (t >= mil) Object.assign(q, moodAt(t, [[0, 'surprised'], [mil + 0.3 + 0.05 * i, 'happy']]));
      if (i % 2 === 0) { q.handR = V(x + 0.15, 1.7 + 0.08 * Math.sin(t * 7 + ph), QZ + 0.2); q.wR = win(t, fil0 + 0.1 * i, endJ, 0.2); }
    }
    P(tn, q, t, ph); tn.head.getWorldPosition(crowdHead[i]);
  });
  // ---- enero: los primeros salen con su plata y corren la voz ----
  if (t >= c[4] && t < c[5]) {
    [[14, -2.85], [15, -2.15]].forEach(([i, ex], j) => {
      // salen por la puerta (Ponzi está al costado, a la derecha) y caminan a la izquierda con su plata
      const tn = crowd[i], t0 = primT - 0.6 + j * 0.7, t1 = t0 + 1.1, EZ = -1.75;
      let q;
      if (t < t0) { tn.root.visible = false; return; }
      if (t < t1 + 0.1) { q = { ...go(t, t0, t1, 0, ex, 0.5), y: SW, z: lerp(FZ + 0.4, EZ, prog(t, t0, t1)), mood: 'happy' }; q.face = -PI / 2 + 0.45; }
      else q = { x: ex, y: SW + hop(t, cobT + 0.15 * j, 0.16) + hop(t, corrT + 0.2, 0.08), z: EZ, face: lerp(-PI / 2 + 0.5, -0.7, prog(t, t1, t1 + 0.3)), squash: settle(t, t1) * breathe(t, i),
        look: toCam(crowdHead[12 + j]), ...moodAt(t, [[0, 'happy'], [corrT, 'sly']]) };
      q.handR = V(q.x + 0.25, 1.55 + 0.06 * Math.sin(t * 8 + j), q.z + 0.25); q.wR = prog(t, t0, t0 + 0.3);
      if (t > corrT) { q.handL = V(q.x - 0.3, 1.5, q.z + 0.2); q.wL = win(t, corrT, c[5] + 1, 0.2); }      // mano en la boca: cuenta el secreto
      P(tn, q, t, i); tn.head.getWorldPosition(crowdHead[i]);
      tn.hand(1, tmp); tmp.y += 0.1; billAt(tmp, 0.2, 0.3, 0.2 * Math.sin(t * 8 + j), back(lin(t, t0, t0 + 0.3)));
    });
    [[12, -3.6], [13, -4.3]].forEach(([i, x0], j) => {
      const tn = crowd[i], run = corrT + 0.9 + j * 0.15; let q;
      if (t < run) q = { x: x0, y: SW, z: -2.1, face: 0.7, squash: breathe(t, i), look: t < corrT ? V(x0 + 1, 1.4, 1) : crowdHead[14 + j],
        ...moodAt(t, [[0, 'neutral'], [vozT - 0.1, 'surprised']]), y: SW + hop(t, vozT, 0.18) };
      else q = { ...go(t, run, run + 1.4, x0, x0 - 9, 0.75), y: SW, z: -2.1, mood: 'happy' };      // salen corriendo a contarle a otros
      P(tn, q, t, i); tn.head.getWorldPosition(crowdHead[i]);
      k.glyphAt(bangs[j], crowdHead[i], 0, 0.55, popIn(t, vozT, run + 0.4), 0.1 * Math.sin(t * 8));
      if (t > run && t < run + 0.6) dust1(t, run, x0 + 0.2, -2.1, 1, SW + 0.05);
    });
  }
  // ---- la lluvia de billetes ----
  const rainK = t < c[2] ? win(t, -1, c[2] + 0.5, 0.25) : t >= c[5] ? win(t, llegT - 0.2, c[6] + 1, 0.25) : 0;
  if (rainK > 0.01) for (let i = 0; i < 12; i++) {
    const u = ((t * 0.55 + i / 12) % 1), sx = Math.sin(i * 2.7), x = PZX + (sx >= 0 ? 1 : -1) * (0.5 + 1.3 * Math.abs(sx) * (0.4 + 0.6 * ((i * 7) % 5) / 4)), z = PZZ + 0.4 + 0.5 * Math.cos(i * 1.9);   // nunca delante de la cara
    billAt(tmp.set(x + 0.15 * Math.sin(t * 3 + i), 3.6 - 3.4 * u, z), 0.6 * Math.sin(t * 4 + i), t * 2 + i, 0.8 * Math.sin(t * 3 + i * 2), rainK);
  }
  coinsG.forEach((m, i) => { const u = (t * 0.9 + i / 5) % 1; k.glyphAt(m, H.pz, (i - 2) * 0.32, 0.3 + 0.2 * u, 0, 0.3 * Math.sin(t * 5 + i)); });
  sparks.forEach((m, i) => { const s = t < c[2] ? popIn(t, juntaT - 0.1, c[2] + 0.3) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)) : 0; k.glyphAt(m, H.pz, [-0.4, 0.42, -0.35, 0.38][i], [0.28, 0.3, -0.2, -0.15][i], s, t * 1.5 + i); });
}

function poseOffice(t) {
  const on = inOffice(t);
  hands2[0].rotation.z = -t * 0.6; hands2[1].rotation.z = -t * 0.05;
  stacks.forEach((g, i) => { g.rotation.y = 0.02 * Math.sin(t * 2 + i); });
  S(poster, on ? back(lin(t, promT - 0.2, promT + 0.15)) : 0);
  if (!on) { fleet.forEach(m => { m.visible = false; }); miniCoupon.visible = false; stamps.forEach(m => { m.visible = false; }); return; }
  // ---- Ponzi ----
  const AX = OX - 0.05, AZ = 0.1, BX = OX - 0.8, BZ = -1.25, WF = -PI / 2 + 0.55;
  let p;
  if (t < WKT) {
    p = { x: AX, z: AZ, face: lerp(-0.6, 0.15, prog(t, c[2], c[2] + 0.5)), squash: settle(t, llamaT, 0.1) * breathe(t), y: hop(t, ponziT, 0.14),
      look: t < cupT ? V(AX, 1.6, 3) : V(AX + 0.5, 1.6, 0.6), ...moodAt(t, [[0, 'neutral'], [llamaT, 'happy'], [trucoT, 'sly'], [cupT + 0.2, 'happy']]) };
    const lift = back(lin(t, trucoT - 0.3, trucoT + 0.1));
    p.handR = V(AX + 0.6, lerp(0.9, 1.5, lift), AZ + 0.3); p.wR = lift > 0.02 ? 1 : 0;
    if (t < trucoT - 0.3) { p.handR = talk(t, AX, AZ, 1); p.wR = 0.6; }
    p.handL = V(AX - 0.3, 0.86, AZ + 0.15); p.wL = 1;
    if (t >= ponziT - 0.1 && t < trucoT - 0.3) { p.handL = V(AX - 0.08, 1.88, AZ + 0.2); p.wL = win(t, ponziT - 0.1, trucoT - 0.3, 0.15); }   // se toca el sombrero
  } else {
    const walkT = WKT, arr = walkT + 0.85;
    if (t < arr + 0.1) { const g2 = go(t, walkT, arr, AX, BX, 0.46); p = { ...g2, z: lerp(AZ, BZ, lin(t, walkT, arr)), face: WF, look: V(g2.x - 1, 1.6, 3), mood: 'happy' }; }
    else if (t < c[3]) {
      const point = win(t, arr, estamT + 0.4, 0.2), pt = t < estT - 0.1 ? 0.85 : 0.27;
      p = { x: BX, z: BZ, face: lerp(WF, 0.7, prog(t, arr, arr + 0.3)), squash: settle(t, arr) * breathe(t), look: t < estamT ? mapPt(pt, 0.5, V(0, 0, 0)) : V(BX + 0.3, 1.6, 2.5),
        y: hop(t, estamT + 0.1, 0.12), ...moodAt(t, [[0, 'happy'], [baratT, 'sly'], [canjT, 'happy']]) };
      p.handR = mapPt(lerp(0.85, 0.28, prog(t, estT - 0.15, estamT - 0.1)), 0.55, V(0, 0, 0)).add(tmp3.set(0, 0, 0.3)); p.wR = point;
      p.handL = V(BX - 0.3, 0.86, BZ + 0.15); p.wL = 1;
    } else {
      p = { x: BX, z: BZ, face: lerp(0.7, -0.35, prog(t, c[3], c[3] + 0.35)), squash: settle(t, cincT, 0.14) * breathe(t), y: hop(t, cincT, 0.2) + hop(t, cuarT + 0.1, 0.12),
        look: t < cincT - 0.3 ? V(BX - 0.9, 1.7, 2.2) : V(BX, 1.65, 2), ...moodAt(t, [[0, 'neutral'], [promT, 'sly'], [incT, 'surprised'], [cincT, 'happy']]) };
      const arms = win(t, cincT - 0.1, c[4] + 0.5, 0.2);
      p.handL = V(BX - 0.55, 1.35, BZ + 0.1); p.wL = win(t, promT - 0.1, cincT, 0.2);
      if (arms > 0.05) { p.handL = V(BX - 0.45, 1.85, BZ + 0.25); p.handR = V(BX + 0.45, 1.85, BZ + 0.25); p.wL = p.wR = arms; }
      else { p.handR = talk(t, BX, BZ, 1); p.wR = 0.6; }
    }
  }
  P(ponzi, p, t, 0); ponzi.head.getWorldPosition(H.pz);
  if (t < c[3] - 0.2 || t > c[4]) { caneAt(ponzi, t, 0); }
  else caneAt(ponzi, t, 0);
  // el cupón en la mano (crece para el primer plano) y después queda en el escritorio
  if (t < WKT) {
    const s = back(lin(t, trucoT - 0.3, trucoT + 0.1)) * (1 + 0.3 * prog(t, cupT - 0.2, cupT + 0.4));
    ponzi.hand(1, tmp); coupon.visible = s > 0.01; coupon.position.copy(tmp).add(tmp2.set(0.16 * s, 0.14 * s, 0.05)); coupon.scale.setScalar(Math.max(s, 0.001));
    coupon.rotation.set(0.05 * Math.sin(t * 2), -0.25 + 0.18 * Math.sin(t * 1.7), 0.08 * Math.sin(t * 2.3));
  } else { coupon.visible = true; coupon.scale.setScalar(1); coupon.position.set(OX - 1.45, 0.815, -0.05); coupon.rotation.set(-PI / 2, 0, 0.35); }
  sparks.forEach((m, i) => { const s = t < WKT ? popIn(t, cupT, WKT) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)) : 0; k.glyphAt(m, coupon.position, [-0.42, 0.45, -0.36, 0.4][i] * 0.8, [0.25, 0.22, -0.22, -0.2][i], s, t * 1.5 + i); });
  // en el mapa: el cupón viaja de Italia a EE.UU. y se convierte en estampillas
  const trip = prog(t, italT + 0.2, canjT + 0.1), mcVis = t >= baratT - 0.2 && t < c[3] + 0.3;
  miniCoupon.visible = mcVis;
  if (mcVis) {
    const u = trip, bx = lerp(lerp(0.85, 0.55, u), lerp(0.55, 0.29, u), u), by = lerp(lerp(0.62, 0.15, u), lerp(0.15, 0.22, u), u);
    mapPt(bx, by, miniCoupon.position); miniCoupon.position.z += 0.02 + 0.05 * Math.sin(PI * u);
    const s = back(lin(t, baratT - 0.2, baratT + 0.1)) * (1 - prog(t, estamT, estamT + 0.25));
    miniCoupon.scale.setScalar(Math.max(s, 0.001)); miniCoupon.visible = s > 0.01; miniCoupon.rotation.set(0, 0.3 * Math.sin(t * 6) * (u > 0 && u < 1 ? 1 : 0.2), 0.1 * Math.sin(t * 3));
  }
  fleet.forEach((m, i) => {
    const u0 = (t - WKT - 0.1) * 0.42 + i / fleet.length, u = u0 - Math.floor(u0), vis = t > WKT + 0.1 && t < c[3] - 0.3;
    m.visible = vis; if (!vis) return;
    const bx = lerp(lerp(0.85, 0.55, u), lerp(0.55, 0.29, u), u), by = lerp(lerp(0.62, 0.15, u), lerp(0.15, 0.22, u), u) + 0.03 * Math.sin(i * 2.1);
    mapPt(bx, by, m.position); m.position.z += 0.05 + 0.06 * Math.sin(PI * u); m.scale.setScalar(Math.min(1, 5 * u, 5 * (1 - u)) * 0.9 + 0.001);
    m.rotation.set(0, 0.3 * Math.sin(t * 5 + i), 0.15 * Math.sin(t * 3 + i * 2) - 0.2);
  });
  stamps.forEach((m, i) => {
    const s = back(lin(t, estamT + i * 0.1, estamT + 0.25 + i * 0.1)) * (1 - prog(t, c[3] + 0.4, c[3] + 0.6));
    m.visible = s > 0.01; if (!m.visible) return;
    const a = -0.4 + i * 0.4; mapPt(0.29 + 0.13 * Math.sin(a + 0.4), 0.3 + 0.07 * i - 0.08, m.position); m.position.x += 0.12 * (i - 2); m.position.z += 0.04 + i * 0.002;
    m.scale.setScalar(s); m.rotation.z = 0.25 * Math.sin(i * 1.7) + 0.05 * Math.sin(t * 4 + i);
  });
  coinsG.forEach((m, i) => { const u = lin(t, cincT + i * 0.12, cincT + 0.9 + i * 0.12); k.glyphAt(m, H.pz, (i - 2) * 0.25, 0.35 + 0.6 * u, u > 0 && u < 1 ? back(u * 3) * (1 - prog(u, 0.7, 1)) : 0, 0.3 * Math.sin(t * 5 + i)); });
}

function posePyramid(t) {
  const on = inPyr(t);
  bulbs.forEach((b, i) => { b.material.color.setHex(Math.sin(t * 6 + i * 1.3) > 0 ? 0xfff3c0 : 0xd9a441); });
  if (!on) { cage.visible = false; marquee.visible = false; paper.visible = false; return; }
  const late = t >= c[9];
  // ---- el derrumbe: los escalones se caen ----
  const D = derrT - 0.1;
  const fall = i => prog(t, D + 0.15 * (2 - i), D + 0.6 + 0.15 * (2 - i));
  const shake = late && t > agoT + 0.6 && t < D + 0.9 ? 0.04 * Math.sin(t * 40) * prog(t, agoT + 0.6, D) : 0;
  tiers.forEach((g, i) => {
    const u = late ? fall(i) : 0, ud = g.userData;
    const end = [[0, -0.85, 0, 0.0, 0.06], [-1.15, -1.25 + 0.4, -0.2, 0.32, 0], [1.25, -2.5 + 0.5, -0.4, -0.55, 0]][i];
    g.position.set(ud.x0 + end[0] * u + shake * (i + 1), ud.y0 + end[1] * u + 0.25 * Math.sin(PI * u) * (i ? 1 : 0), ud.z0 + end[2] * u);
    g.rotation.set(end[4] * u, 0, end[3] * u + shake * 0.3);
  });
  rubble.forEach((m, i) => {
    const t0 = D + 0.3 + i * 0.05, u = lin(t, t0, t0 + 0.7); m.visible = late && t > t0;
    if (!m.visible) return; const dx = (i - 3) * 0.55, dz = 0.4 + (i % 3) * 0.35;
    m.position.set(PX + dx * u, 2.0 * (1 - u) + 1.4 * Math.sin(PI * u) * 0.6 + 0.08, -0.6 + dz * u); m.rotation.set(u * 4 + i, u * 2, u * 3 + i);
  });
  if (late) { dust2(t, D + 0.5, PX - 1.0, 0.6, -1); dust3(t, D + 0.55, PX + 1.0, 0.6, 1); dust4(t, D + 0.75, PX - 0.2, 0.9, -1); dust5(t, D + 0.8, PX + 0.3, 0.9, 1); }
  // ---- la gente de la pirámide ----
  const FALLEN = [[-2.1, 1.3], [-1.5, 1.9], [-0.95, 2.1], [2.2, 1.9], [2.8, 1.3]];
  let idx = 0;
  ROWS.forEach((R, r) => R.xs.forEach((dx, j) => {
    const i = idx++, tn = crowd[i], x = PX + dx, ph = i * 1.3;
    let q;
    if (!late) {
      // fila 0 = los nuevos: llegan al empezar "a los primeros les paga"
      if (r === 0) {
        const t0 = c[6] + 0.3 + j * 0.15, t1 = t0 + 1.0, sx = x + (dx < 0 ? -3.2 : 3.2);
        if (t < t1 + 0.1) q = { ...go(t, t0, t1, sx, x, 0.5), z: R.z, mood: 'happy' };
        else q = { x, z: R.z, face: dx < 0 ? 0.3 : -0.3, squash: settle(t, t1) * breathe(t, ph), look: V(x * 0.6 + PX * 0.4, 2.6, 4), mood: 'happy' };
        const up = win(t, t1, c[7] + 1, 0.2);
        q.handR = V(x + 0.12, 2.0 + 0.1 * Math.sin(t * 6 + ph), R.z - 0.05); q.wR = up; q.handL = V(x - 0.12, 1.95 + 0.1 * Math.sin(t * 6 + ph + 1.5), R.z - 0.05); q.wL = up;
      } else {
        q = { x, y: R.y, z: R.z, face: 0.15 * Math.sin(t * 0.8 + ph), squash: breathe(t, ph), look: r === 2 ? V(x, R.y + 1.5, 3) : V(x, R.y - 0.6, 2.5),
          ...moodAt(t, [[0, 'neutral'], [plataT + 0.1 * j, r === 2 ? 'happy' : 'sly']]) };
        const grab = win(t, prim2T, c[7] + 1, 0.2);
        q.handR = V(x + 0.15, R.y + 1.6 + 0.08 * Math.sin(t * 7 + ph), R.z + 0.1); q.wR = grab * (r === 1 ? 1 : 0.9);
        q.handL = V(x - 0.15, R.y + (r === 1 ? 0.4 : 1.55), R.z + 0.35); q.wL = grab * 0.8;
        q.y = R.y + hop(t, plataT + 0.2 * j + r * 0.3, 0.1) - 1.6 * (1 - back(lin(t, prim2T - 0.35 + 0.1 * (j + r), prim2T + 0.05 + 0.1 * (j + r))));   // "los primeros" suben desde atrás del escalón
      }
    } else {
      if (r === 0) {                                      // agosto: leen el diario y se escapan
        const run = agoT + 1.0 + j * 0.12, sx = x + (dx < 0 ? -3.4 : 3.4);
        if (t < run) q = { x, z: R.z, face: 0, look: paper.position, squash: breathe(t, ph), y: hop(t, agoT + 0.6, 0.2), ...moodAt(t, [[0, 'neutral'], [agoT + 0.6, 'surprised']]) };
        else q = { ...go(t, run, run + 1.0, x, sx, 0.75), z: R.z, mood: 'worried' };
        if (t > run + 1.2) { tn.root.visible = false; return; }
      } else {
        const [fx, fz] = FALLEN[i - 4], td = D + 0.15 * (2 - r) + 0.05 * j, u = prog(t, td, td + 0.6);
        const sitting = t > td + 0.6;
        q = { x: lerp(x, PX + fx, u), y: lerp(R.y, 0, u) + 0.8 * Math.sin(PI * u), z: lerp(R.z, fz, u), face: lerp(0, fx > 1 ? -0.3 : 0.3, u), squash: sitting ? settle(t, td + 0.6, 0.2) * breathe(t, ph) : 1,
          crouch: sitting ? 0.75 : 0, look: sitting ? (t < genteT ? V(PX + 0.5, 1.2, 1.6) : V(PX + fx, 0.9, 4.5)) : V(x, 2, 3),
          ...moodAt(t, [[0, 'neutral'], [agoT + 0.6, 'worried'], [td, 'surprised'], [td + 0.7, 'worried']]) };
        if (sitting && t > pierT) { q.handL = V(PX + fx - 0.25, 0.85, fz + 0.25); q.handR = V(PX + fx + 0.25, 0.85, fz + 0.25); q.wL = q.wR = win(t, pierT, END + 1, 0.2); }   // bolsillos vacíos
        if (sitting && t > c[10]) { q.look = V(PX, 4.2, -2.6); }
        P(tn, q, t, ph);
        if (!sitting && u > 0) { tn.root.rotation.z = 2 * PI * u * (fx < 1 ? 1 : -1); tn.root.updateMatrixWorld(true); }
        tn.head.getWorldPosition(crowdHead[i]);
        return;
      }
    }
    P(tn, q, t, ph); tn.head.getWorldPosition(crowdHead[i]);
  }));
  for (let i = idx; i < crowd.length; i++) crowd[i].root.visible = false;
  // ---- Ponzi arriba de todo, después cae y queda preso ----
  const LX = PX + 0.5, LZ = 1.6;
  let p;
  if (!late) {
    p = { x: TOP.x, y: TOP.y + hop(t, nuevT, 0.14), z: TOP.z, face: 0.1 * Math.sin(t * 0.9), squash: breathe(t), look: t < prim2T ? V(TOP.x, 5.0, 3) : V(TOP.x, 2.5, 3),
      ...moodAt(t, [[0, 'sly'], [compT, 'neutral'], [casiT + 0.9, 'sly'], [plataT, 'happy']]) };
    const shrug = win(t, casiT, prim2T, 0.2);
    p.handR = V(TOP.x + 0.4, TOP.y + 1.25 + 0.15 * shrug, TOP.z + 0.3); p.wR = 1;
    p.handL = V(TOP.x - 0.4, TOP.y + 1.2 + 0.15 * shrug, TOP.z + 0.3); p.wL = shrug;
    if (t >= prim2T) { p.handR = V(TOP.x + 0.2, TOP.y + 1.0, TOP.z + 0.45); p.handL = V(TOP.x - 0.2, TOP.y + 1.0, TOP.z + 0.45); p.wL = p.wR = 1; }   // abraza la plata
  } else {
    const td = D, u = prog(t, td, td + 0.75), land = td + 0.75;
    if (t < land) {
      p = { x: lerp(TOP.x, LX, u), y: lerp(TOP.y, 0, u) + 0.4 * Math.sin(PI * u), z: lerp(TOP.z, LZ, u), face: 0, look: V(LX, 2, 4), ...moodAt(t, [[0, 'sly'], [agoT + 0.6, 'worried'], [td, 'surprised']]),
        handL: V(TOP.x - 0.4, 3 * TH + 1.9, TOP.z), handR: V(TOP.x + 0.4, 3 * TH + 1.9, TOP.z), wL: u > 0 ? 1 : 0, wR: u > 0 ? 1 : 0 };
      if (t < td) { p.y = TOP.y + hop(t, agoT + 0.6, 0.15); p.look = paper.position; p.wL = p.wR = 0; }
    } else {
      const cuff = t > presoT - 0.2;
      p = { x: LX, z: LZ, face: lerp(0.3, -0.25, prog(t, presoT, presoT + 0.4)), squash: settle(t, land, 0.25) * breathe(t), crouch: cuff ? 0 : 0.6 * (1 - prog(t, land + 0.5, presoT - 0.2)),
        look: t < presoT ? V(LX - 0.2, 1.4, 4) : t < c[10] ? H.cop : V(LX, 1.6, 4.6), tilt: t < presoT ? 0.15 * Math.sin(t * 5) : 0,
        ...moodAt(t, [[0, 'surprised'], [land + 0.2, 'worried'], [presoT, 'angry'], [esqT - 0.2, 'sly']]) };
      if (cuff) { p.handL = V(LX - 0.06, 0.95, LZ + 0.3); p.handR = V(LX + 0.06, 0.95, LZ + 0.3); p.wL = p.wR = prog(t, presoT - 0.2, presoT + 0.1); }
      if (t > esqT) { p.handR = V(LX + 0.12, 1.65, LZ + 0.32); p.handL = V(LX - 0.1, 0.95, LZ + 0.3); p.wR = win(t, esqT, END + 1, 0.25); p.wL = 1; p.y = hop(t, esqT + 0.3, 0.1); }   // se acomoda el sombrero
    }
  }
  P(ponzi, p, t, 0); ponzi.head.getWorldPosition(H.pz);
  cane.visible = false;
  if (!late) { ponzi.hand(0, tmp); cane.visible = true; cane.position.copy(tmp); cane.rotation.set(0, 0, 0.2); }
  // el cupón que tira: "casi no compra cupones"
  if (!late) {
    const toss = prog(t, casiT + 0.25, casiT + 1.6), held = t < casiT + 0.25;
    if (held) { ponzi.hand(1, tmp); coupon.position.copy(tmp).add(tmp2.set(0.12, 0.12, 0.05)); coupon.rotation.set(0, -0.2, 0.1 * Math.sin(t * 3)); coupon.scale.setScalar(back(lin(t, c[6], c[6] + 0.3))); coupon.visible = true; }
    else { ponzi.hand(1, tmp); coupon.visible = toss < 1; coupon.position.set(TOP.x + 0.5 + 0.9 * toss, TOP.y + 1.5 + 0.5 * Math.sin(PI * toss * 0.7) - 3.5 * toss * toss, TOP.z + 0.6 + 0.8 * toss); coupon.rotation.set(t * 3, t * 2, Math.sin(t * 6)); coupon.scale.setScalar(1); }
  } else coupon.visible = false;
  // ---- la plata que sube: de los nuevos a los primeros, y a Ponzi ----
  if (!late && t > prim2T - 0.3) for (let i = 0; i < 12; i++) {
    const cyc = 1.25, u = ((t - prim2T + i * cyc / 12) % cyc) / cyc;
    if (t - prim2T + i * cyc / 12 < 0) continue;
    const from = crowd[i % 4]; from.hand(i % 2, tmp);
    const toPonzi = i % 3 === 0, to = toPonzi ? H.pz : crowdHead[7 + (i % 2)];
    tmp2.copy(to); if (toPonzi) tmp2.set(TOP.x, TOP.y + 1.1, TOP.z + 0.45); else tmp2.y -= 0.25;
    const x = lerp(tmp.x, tmp2.x, u), y = lerp(tmp.y, tmp2.y, u) + 0.4 * Math.sin(PI * u), z = lerp(tmp.z, tmp2.z, u) + 0.3 * Math.sin(PI * u);
    billAt(tmp3.set(x, y, z), 0.4 * Math.sin(t * 5 + i), t * 3 + i, 0.3 * Math.sin(t * 4 + i), win(t, prim2T - 0.3, c[7] + 0.5, 0.2) * Math.min(1, 6 * u, 6 * (1 - u)));
  }
  // ---- el diario que llega volando ----
  const fly = prog(t, agoT - 0.2, agoT + 0.6);
  paper.visible = late && t < D + 0.3;
  if (paper.visible) { paper.position.set(lerp(PX - 3.6, PX - 1.1, fly), lerp(5.0, 3.7, fly) + 0.05 * Math.sin(t * 4), lerp(1.2, 0.6, fly)); paper.rotation.set(0, lerp(4 * PI, 0, fly), 0.3 * (1 - fly)); paper.scale.setScalar(0.75 * (1 + 0.15 * prog(t, agoT + 0.6, D))); }
  // ---- el policía y la jaula ----
  if (late && t > derrT + 0.3) {
    const t0 = derrT + 0.3, t1 = t0 + 1.3, CX = PX + 1.45, CZ = 1.45; let q;
    if (t < t1 + 0.1) q = { ...go(t, t0, t1, PX + 4.5, CX, 0.6), z: CZ, mood: 'angry' };
    else q = { x: CX, z: CZ, face: -0.3, squash: settle(t, t1) * breathe(t, 5), look: t < genteT ? H.pz : V(CX - 0.4, 1.6, 4.5), y: hop(t, presoT, 0.12),
      ...moodAt(t, [[0, 'angry'], [c[10] + 0.3, 'happy']]) };
    q.handR = V(CX + 0.25, 0.9, CZ + 0.15); q.wR = 1;
    if (t > t1 && t < presoT + 0.6) { q.handL = V(CX - 0.42, 1.35, CZ + 0.25); q.wL = win(t, t1, presoT + 0.6, 0.15); }
    P(cop, q, t, 5); cop.head.getWorldPosition(H.cop);
    cop.hand(1, tmp); club.visible = true; club.position.copy(tmp).add(tmp2.set(0, 0.18, 0.02)); club.rotation.set(0, 0, -0.2 + 0.25 * Math.sin(t * 3));
  } else { hide(cop); club.visible = false; }
  const cg = prog(t, presoT - 0.1, presoT + 0.25) ;
  cage.visible = late && t > presoT - 0.1; if (cage.visible) { cage.position.set(LX, 3.2 * (1 - cg) + 0.02, LZ); cage.scale.set(1, settle(t, presoT + 0.25, 0.15), 1); }
  cuffs.forEach((m, i) => { m.visible = late && t > presoT - 0.1; if (!m.visible) return; ponzi.hand(i, m.position); m.rotation.set(PI / 2, 0, 0); m.scale.setScalar(back(lin(t, presoT - 0.1, presoT + 0.1))); });
  if (late) dustP(t, D + 0.75, LX, LZ, 1); if (late) dustC(t, presoT + 0.25, LX - 0.4, LZ, -1);
  dizzy.forEach((m, i) => { const a = t * 5 + i * 2.1; k.glyphAt(m, H.pz, 0.3 * Math.cos(a), 0.4 + 0.06 * Math.sin(a), late && t > D + 0.8 && t < presoT - 0.2 ? 1 : 0, a); });
  // ---- cartel final ----
  const rise = prog(t, esqT - 0.55, esqT + 0.05);
  marquee.visible = late && t >= esqT - 0.6; if (marquee.visible) { marquee.position.set(PX + 0.6, lerp(8.5, 3.2, back(rise)) + 0.04 * Math.sin(t * 3), -2.6); marquee.scale.setScalar(0.55 * (1 + 0.12 * hop(t, esqT + 0.05, 1, 0.5))); marquee.rotation.z = 0.03 * Math.sin(t * 2); }
  // pérdidas: "-$" sobre las cabezas de los caídos
  lossG.forEach((m, i) => { const u = (t * 0.8 + i / 5) % 1, h = crowdHead[4 + i]; k.glyphAt(m, h, 0.15 * Math.sin(i * 2), 0.4 + 0.5 * u, late ? win(t, pierT, c[10] + 0.4, 0.2) * (1 - u) : 0, 0.2 * Math.sin(t * 4 + i)); });
  bangs.forEach((m, i) => { k.glyphAt(m, crowdHead[i], 0, 0.55, late ? popIn(t, agoT + 0.6, agoT + 1.6) : 0, 0.1 * Math.sin(t * 8)); });
  k.glyphAt(qMark, H.pz, -0.5, 0.3, !late ? popIn(t, casiT, casiT + 1.2) : 0, 0.15 * Math.sin(t * 5));
}

function poseNews(t) {
  const on = inNews(t);
  lampN.rotation.z = 0.04 * Math.sin(t * 1.4);
  bgWalker.root.visible = false;          // pasaba por detrás de los personajes y quedaba encimado
  if (!on) { hide(reporter, editor); editorPaper.visible = false; tall.visible = tallTop.visible = false; tiny.visible = false; letters.forEach(m => { m.visible = false; }); sweat.forEach(m => { m.visible = false; }); return; }
  // ---- el periodista teclea ----
  const RX = NX - 0.05, RZ = -0.3;
  const typing = t < cienT - 0.2 || (t > veintiT + 1.2);
  const tk = t * 11;
  let p = { x: RX, y: 0.1, z: RZ, face: 0, squash: breathe(t), lean: 0.06, look: typing ? V(RX, 1.3, 1.6) : V(RX - 1.2, 2.5, 1.5),
    ...moodAt(t, [[0, 'effort'], [bost2T, 'neutral'], [invT, 'angry'], [cienT, 'surprised'], [circT + 0.2, 'neutral'], [veintiT + 0.2, 'surprised'], [veintiT + 1.2, 'sly']]) };
  if (typing) { p.handL = V(RX - 0.12, 0.98 + 0.04 * Math.max(0, Math.sin(tk)), 0.28); p.handR = V(RX + 0.12, 0.98 + 0.04 * Math.max(0, Math.sin(tk + 1.7)), 0.28); p.wL = p.wR = 1; }
  else { p.handL = V(RX - 0.28, 1.7, RZ + 0.25); p.handR = V(RX + 0.28, 1.7, RZ + 0.25); p.wL = p.wR = win(t, cienT - 0.2, veintiT + 1.2, 0.2); p.y = 0.1 + hop(t, veintiT + 0.15, 0.14); p.lean = 0; }
  if (t > invT - 0.15 && t < c[8] + 0.2) { p.look = V(RX, 1.8, 4); p.lean = 0; }          // "¡a investigar!": mira a cámara
  if (t > veintiT + 0.1 && t < veintiT + 1.2) { p.handL = V(RX - 0.22, 1.65, RZ + 0.3); p.handR = V(RX + 0.22, 1.65, RZ + 0.3); p.look = V(RX, 1.5, 4); }
  P(reporter, p, t, 3); reporter.head.getWorldPosition(H.rep);
  // carro de la máquina que corre y la hoja que se va escribiendo
  carriage.position.x = 0.12 - 0.24 * (((t - c[7]) * 0.45) % 1);
  drawSheet(Math.floor(Math.max(0, (t - c[7]) * 6)));
  letters.forEach((m, i) => { const u = ((t * 1.3 + i / 6) % 1); tmp.set(NX - 0.5 + 0.1 * Math.sin(i * 2), 1.0, 0.45); k.glyphAt(m, tmp, -0.3 * (0.6 + 0.4 * Math.sin(i * 2.3)) * u, 0.1 + 0.6 * u, typing ? (1 - u) * win(t, c[7], cienT, 0.2) : 0, 0.4 * Math.sin(t * 4 + i)); });
  // ---- el editor ----
  const EX = NX + 0.95, EZ = 0.2;
  const e = { x: EX, z: EZ, face: lerp(-0.8, -0.35, prog(t, c[8], c[8] + 0.4)), squash: breathe(t, 2), y: hop(t, postT + 0.1, 0.1) + hop(t, veintiT + 0.2, 0.12),
    look: t < descT ? H.rep : t < veintiT ? V(NX - 0.5, 2.6, 3.6) : V(EX, 1.6, 4), ...moodAt(t, [[0, 'neutral'], [postT, 'happy'], [invT, 'sly'], [cienT + 0.2, 'surprised'], [veintiT + 0.3, 'happy']]) };
  e.handL = talk(t, EX, EZ, -1, 2); e.wL = 0.6;
  e.handR = V(EX + 0.3, 1.35, EZ + 0.25); e.wR = 1;
  if (t >= cubT - 0.3 && t < circT) { e.handL = V(EX - 0.32, 1.8, EZ + 0.2); e.wL = win(t, cubT - 0.3, circT, 0.2); }
  P(editor, e, t, 2); editor.head.getWorldPosition(H.ed);
  editor.hand(1, tmp); editorPaper.visible = true; editorPaper.position.copy(tmp).add(tmp2.set(0.1, 0.12, 0.05)); editorPaper.rotation.set(0, -0.4, 0.1 * Math.sin(t * 2));
  // ---- las dos pilas ----
  const grow = prog(t, cienT - 0.1, circT - 0.2) ** 0.85, h = 0.05 + 7.5 * grow;
  tall.visible = t >= cubT - 0.2; tall.scale.set(1, Math.max(h, 0.001), 1); tall.position.y = h / 2; tallMap.repeat.set(1, h * 12);
  tallTop.visible = tall.visible; tallTop.position.set(NX - 1.5, h + 0.008, 0.3);
  tall.rotation.y = 0.04 * Math.sin(t * 3) * grow; tallTop.rotation.z = tall.rotation.y;
  S(tiny, back(lin(t, circT + 0.1, circT + 0.4)));
  tiny.position.y = 0; tiny.rotation.y = 0.1 * Math.sin(t * 2);
  sweat.forEach((m, i) => { const on2 = t > veintiT + 0.2 && t < c[9], u = (t * 1.7 + i / 2) % 1, s = i ? 1 : -1; m.visible = on2; if (!on2) return; m.position.set(H.rep.x + s * (0.3 + 0.2 * u), H.rep.y + 0.2 + 0.3 * u - 0.6 * u * u, H.rep.z + 0.25); });
  k.glyphAt(bangs[0], H.rep, 0.5, 0.3, popIn(t, veintiT + 0.1, c[9]), 0.1 * Math.sin(t * 9));
}

// ---------- cámara ----------
const OPEN = { pos: [-1.4, 1.5, 4.5], look: [0.6, 1.4, -2.3] }, MID = { pos: [0.4, 2.0, 5.5], look: [0.4, 1.6, -2.3] };
k.shots([
  // ARRANQUE (calle): general con la fila y la lluvia de plata -> a lo largo de la fila -> primer plano -> contrapicado -> detalle -> primer plano -> general -> primer plano
  { t: 0, ...OPEN },
  { t: milesT0 + 1.0, pos: [-4.0, 2.2, 1.0], look: [4.5, 1.3, -2.8] },
  { t: plataT0 - 0.2, pos: [0, 1.75, 1.65], look: [0, 1.55, -2.25] },
  { t: hombreT - 0.15, pos: [0.5, 0.4, 1.4], look: [0, 1.9, -2.3] },
  { t: tenT - 0.35, pos: [1.5, 1.5, 0.7], look: [1.6, 1.4, -2.3] },
  { t: negT - 0.1, pos: [0.1, 1.7, 0.55], look: [0, 1.6, -2.25] },
  { t: c[1], ...MID },
  { t: millT - 0.1, pos: [0.1, 1.65, 0.75], look: [0.05, 1.55, -2.25] },
  // OFICINA
  { t: c[2], pos: [OX - 0.15, 1.7, 4.4], look: [OX - 0.15, 1.35, 0.1], cut: true },
  { t: ponziT - 0.1, pos: [OX + 0.25, 1.7, 4.4], look: [OX + 0.25, 1.55, 0.1] },
  { t: trucoT - 0.2, pos: [OX + 0.78, 1.72, 2.25], look: [OX + 0.78, 1.7, 0.25] },
  { t: baratT - 0.1, pos: [OX + 0.1, 2.0, 6.8], look: [OX + 0.1, 1.9, -2.2] },
  { t: canjT - 0.15, pos: [OX + 0.2, 2.25, 0.4], look: [OX + 0.15, 2.2, -2.2] },
  { t: estamT - 0.1, pos: [OX + 0.75, 2.0, 2.4], look: [OX + 0.75, 1.95, -2.2] },
  { t: unidT - 0.1, pos: [OX - 0.85, 1.75, 3.0], look: [OX - 0.85, 1.65, -1.25] },
  { t: c[3], pos: [OX - 1.4, 1.8, 5.0], look: [OX - 1.4, 1.6, -1.3] },
  { t: cincT - 0.15, pos: [OX - 0.85, 1.75, 1.6], look: [OX - 0.85, 1.65, -1.25] },
  { t: cuarT - 0.1, pos: [OX - 2.25, 2.2, 2.6], look: [OX - 2.25, 2.15, -2.1] },
  // ENERO y JULIO (calle)
  { t: c[4], pos: [1.1, 2.6, 9.6], look: [1.1, 2.4, -2.3], cut: true },
  { t: primT - 0.2, pos: [-3.4, 2.0, 8.6], look: [-3.4, 1.4, -2.05] },
  { t: corrT - 0.2, pos: [-3.7, 1.8, 6.6], look: [-3.7, 1.35, -2.05] },
  { t: c[5], pos: [1.6, 2.6, 11.5], look: [1.6, 1.5, -2.4], cut: true },
  { t: milesT - 0.1, pos: [-4.0, 2.2, 1.0], look: [4.5, 1.3, -2.8] },
  { t: filT, pos: [-5.6, 3.6, 1.4], look: [4.5, 1.15, -2.8], glide: true },
  { t: millonT - 0.35, pos: [0.1, 1.65, 0.75], look: [0.05, 1.55, -2.25] },
  { t: soloT + 0.1, pos: [-0.5, 2.3, 5.0], look: [0.5, 1.6, -2.3] },
  { t: dondeT - 0.1, pos: [0, 1.7, 1.3], look: [0, 1.6, -2.25] },
  // PIRÁMIDE
  { t: c[6], pos: [PX + 0.25, 5.0, 2.15], look: [PX + 0.25, 5.0, -1.25], cut: true },
  { t: casiT + 0.2, pos: [PX + 1.4, 4.4, 5.5], look: [PX + 0.3, 4.0, -1.0] },
  { t: prim2T - 0.15, pos: [PX, 3.0, 9.6], look: [PX, 2.6, -0.8] },
  { t: nuevT - 0.1, pos: [PX - 1.6, 2.2, 10.5], look: [PX, 2.9, -0.8] },
  // REDACCIÓN
  { t: c[7], pos: [NX + 1.6, 2.3, 12.0], look: [NX + 1.6, 2.2, -1.0], cut: true },
  { t: invT - 0.1, pos: [NX - 0.05, 1.9, 2.2], look: [NX - 0.05, 1.85, -0.3] },
  { t: c[8], pos: [NX - 0.55, 2.0, 5.6], look: [NX - 0.55, 1.75, 0.0] },
  { t: cubT - 0.3, pos: [NX + 1.1, 1.9, 5.2], look: [NX + 1.1, 1.75, 0.2] },
  { t: cienT - 0.1, pos: [NX - 0.9, 3.0, 9.0], look: [NX - 0.9, 3.0, 0.2] },
  { t: cienT + 1.1, pos: [NX - 1.5, 5.4, 6.6], look: [NX - 1.5, 5.2, 0.3] },
  { t: circT - 0.15, pos: [NX - 0.3, 1.4, 4.8], look: [NX - 0.3, 1.2, 0.3] },
  { t: veintiT - 0.2, pos: [NX - 0.9, 0.8, 2.6], look: [NX - 0.9, 0.3, 0.5] },
  { t: veintiT + 0.4, pos: [NX - 0.05, 1.8, 2.2], look: [NX - 0.05, 1.75, -0.3] },
  // DERRUMBE
  { t: c[9], pos: [PX, 3.0, 9.6], look: [PX, 2.6, -0.8], cut: true },
  { t: derrT - 0.15, pos: [PX + 0.35, 2.7, 16.6], look: [PX + 0.35, 1.8, 0.2] },
  { t: presoT - 0.3, pos: [PX + 0.4, 1.55, 4.9], look: [PX + 0.4, 1.25, 1.6] },
  { t: genteT - 0.1, pos: [PX - 1.62, 1.55, 8.4], look: [PX - 1.62, 0.95, 1.6] },
  { t: veint2T - 0.1, pos: [PX + 1.5, 1.9, 11.8], look: [PX + 1.5, 1.1, 1.6] },
  { t: c[10], pos: [PX + 0.4, 2.8, 17.4], look: [PX + 0.4, 2.4, 0.5] },
  { t: estafT - 0.15, pos: [PX - 1.62, 1.55, 8.4], look: [PX - 1.62, 0.95, 1.6] },
  { t: nomT - 0.1, pos: [PX + 0.4, 2.8, 17.4], look: [PX + 0.4, 2.4, 0.5] },
  { t: esqT - 0.15, pos: [PX + 0.6, 2.0, 7.8], look: [PX + 0.6, 1.9, 1.6] },
]);

// ---------- carteles ----------
{ const t0 = tag({ text: 'Boston, 1920', big: true, off: BIG, from: -0.6, to: milesT0 + 2.2 }); Object.assign(t0.el.style, { background: '#1e1428', padding: '8px 30px 10px', borderRadius: '16px' }); }          // ya visible en el cuadro 0
tag({ text: 'Un solo hombre', big: true, off: [540, 640], from: hombreT - 0.2, to: tenT - 0.1 });
tag({ text: '¿El negocio?', big: true, off: [540, 330], from: tenT, to: c[1] });
tag({ text: 'Ninguno', big: true, off: [540, 430], from: negT - 0.05, to: c[1] });
tag({ text: 'en un solo día', big: true, off: [540, 430], from: solo2T - 0.05, to: c[2] });
tag({ text: '$1.000.000', big: true, off: [540, 330], from: juntaT, to: c[2] });
tag({ text: 'Charles Ponzi', at: above(H.pz), off: [-160, -330], from: llamaT, to: trucoT - 0.2 });
tag({ text: 'Cupón de correo', at: () => coupon.position, off: [-80, -330], from: cupT, to: baratT - 0.1 });
tag({ text: 'Barato en Italia', at: () => mapPt(0.85, 0.62, tmp3), off: [-200, -300], from: baratT, to: canjT - 0.1 });
tag({ text: 'En EE.UU.: más estampillas', big: false, at: () => mapPt(0.3, 0.3, tmp3), off: [150, -330], from: canjT, to: c[3] });
tag({ text: '+50 %', big: true, off: BIG, from: cincT, to: cuarT - 0.1 });
tag({ text: 'en 45 días', big: true, off: BIG, from: cuarT, to: c[4] });
tag({ text: 'Enero de 1920', big: true, off: BIG, from: eneT, to: dieT - 0.1 });
tag({ text: '18 inversores', big: true, off: BIG, from: dieT, to: primT - 0.1 });
tag({ text: '¡Cobran!', big: true, off: BIG, from: cobT, to: corrT - 0.1 });
tag({ text: 'Corren la voz', big: true, off: BIG, from: corrT, to: c[5] });
tag({ text: 'Julio de 1920', big: true, off: BIG, from: llegT, to: milesT - 0.1 });
tag({ text: 'Miles en la fila', big: true, off: BIG, from: milesT, to: millonT - 0.05 });
tag({ text: '$1.000.000', big: true, off: [540, 330], from: millonT, to: dondeT - 0.2 });
tag({ text: 'en un solo día', big: true, off: [540, 430], from: soloT - 0.1, to: dondeT - 0.2 });
tag({ text: '¿De dónde sale?', big: true, off: BIG, from: dondeT, to: c[6] + 0.3 });
tag({ text: '¿Cupones?', big: true, off: [540, 250], from: casiT + 0.2, to: prim2T - 0.1 });
tag({ text: 'Casi ninguno', big: true, off: [540, 340], from: casiT + 0.5, to: prim2T - 0.1 });
tag({ text: 'Los primeros', at: () => TV.copy(crowdHead[7]).setY(crowdHead[7].y + 0.36), off: [-190, -110], from: prim2T, to: c[7] });
tag({ text: 'Los nuevos', at: () => TV.copy(crowdHead[0]).setY(crowdHead[0].y - 0.6), off: [-40, 230], from: nuevT - 0.4, to: c[7] });
tag({ text: 'La plata sube', big: true, off: BIG, from: plataT, to: nuevT - 0.4 });
tag({ text: 'Boston Post', big: true, off: BIG, from: bost2T, to: invT - 0.1 });
tag({ text: '¡A investigar!', big: true, off: BIG, from: invT, to: c[8] });
tag({ text: 'Harían falta', big: true, off: [540, 330], from: cubT, to: circT - 0.1 });
tag({ text: '160.000.000', big: true, off: [540, 430], from: cienT + 0.2, to: circT - 0.1 });
tag({ text: 'En circulación', big: true, off: [540, 330], from: circT, to: c[9] });
tag({ text: '27.000', big: true, off: [540, 430], from: veintiT, to: c[9] });
tag({ text: 'Agosto de 1920', big: true, off: [540, 170], from: agoT, to: derrT });
tag({ text: '¡Se derrumba!', big: true, off: BIG, from: derrT + 0.6, to: presoT - 0.2 });
tag({ text: '¡Preso!', big: true, off: BIG, from: presoT, to: genteT - 0.1 });
tag({ text: '-$20 millones', big: true, off: BIG, from: veint2T - 0.1, to: c[10] });
tag({ text: 'Desde entonces...', big: true, off: BIG, from: entT, to: esqT - 0.55 });
// el remate lo dice el cartel de lamparitas (ESQUEMA PONZI), sin repetirlo encima

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(0.05, 'roll', 0.5);
sfx(negT, 'riser_to', 0.9); sfx(negT, 'boom', 0.5);
sfx(millT, 'riser_to', 0.8);
sfx(cupT, 'pop', 0.6);
sfx(estamT, 'tap', 0.6); sfx(estamT + 0.2, 'tap', 0.5);
sfx(cincT, 'riser_to', 1); sfx(cincT, 'boom', 0.5);
sfx(cobT, 'tap', 0.6);
sfx(millonT, 'riser_to', 0.9); sfx(millonT, 'boom', 0.5);
sfx(peroT7, 'riser_to', 1); sfx(peroT7, 'boom', 0.55);           // impacto: la revelación (el riser termina justo cuando arranca la voz)
sfx(casiT + 1.2, 'thud', 0.4);
sfx(c[7] + 0.2, 'tap', 0.5); sfx(c[7] + 1.0, 'tap', 0.5); sfx(c[7] + 1.9, 'tap', 0.5);
sfx(yT9, 'riser_to', 1); sfx(cienT + 0.2, 'boom', 0.5);            // impacto: los 160 millones contra 27.000
sfx(veintiT, 'thud', 0.6);
sfx(agoT + 0.6, 'puff', 0.5);
sfx(derrT + 0.4, 'boom', 0.8); sfx(derrT + 0.6, 'thud', 0.8); sfx(derrT + 0.95, 'thud', 0.6);
sfx(presoT + 0.25, 'clang', 0.8);
sfx(esqT, 'riser_to', 1); sfx(esqT, 'boom', 0.5);

// ---------- cuadro ----------
k.follow(t => inNews(t) ? H.rep : H.pz);
k.run(t => {
  const clear = () => { billsUsed = 0; bills.forEach(b => { b.visible = false; });
    [...sparks, ...coinsG, ...bangs, qMark, ...lossG, ...letters, ...dizzy, ...sweat, ...stamps, miniCoupon, ...cuffs, ...rubble, ...speedL].forEach(m => { m.visible = false; }); };
  officeSign.visible = t < c[4];                           // desde enero el cartel de la oficina chocaba con los carteles grandes
  clear(); cane.visible = false; coupon.visible = false;
  hide(ponzi, cop, reporter, editor, ...crowd); club.visible = false;
  poseStreet(t); poseOffice(t); posePyramid(t); poseNews(t);
  // segunda pasada del lugar activo: ya se conocen las cabezas para mirarse
  if (inStreet(t)) { clear(); poseStreet(t); }
  if (inPyr(t)) { clear(); posePyramid(t); }
});
