// Episodio (En 60 Segundos): el delfín que duerme con medio cerebro y un ojo abierto.
// Decorados lado a lado en x: MAR (0), SUPERFICIE (40), PIZARRON con el cerebro (80), PILETA (120), LAGUNA con el pato (160).
// El delfín es un animal de caricatura hecho por código (elipsoides con contorno, gorro de dormir, dos ojos: el
// "P" (cerca de cámara, a la izquierda) y el "N" (lejos)). Todo lo chico (burbujas, gotas, aros) usa tamaños ABSOLUTOS.
//
// LISTA DE TOMAS (tiempos de out/delfines/timing.json)
// MAR     0.0  general: delfín ENTERO y grande nadando con gorro, ojo izq. cerrado roncando (zzz), ojo der. abierto (cuadro 0)
//         0.9  zoom de un tirón a la cara: un ojo cerrado y otro bien abierto
//         1.7  contrapicado: pasa nadando, burbuja de ronquido
//         2.4  plano medio: se duerme del todo, se hunde
//         3.2  primer plano de la cara con los dos ojos cerrados, burbujas del espiráculo
//         3.95 general bajo: ¡se ahogaría! (signo !)
// SUPERF. 4.81 CORTE: general, saca la cabeza y lanza el chorro
//         5.75 primer plano del espiráculo con el chorro
//         6.55 general: se hunde despacio, ojos pesados ("no es automático")
//         7.49 primer plano de la cara: abre los ojos de golpe, signo !  ("acordarse")
//         8.4  contrapicado: sube nadando fuerte
//         9.2  general: rompe la superficie
//         9.5  salto grande contra el cielo ("siempre")
//         10.22 plano medio abajo: confundido, signos ?
//         11.2 primer plano de la cara: bosteza, se le cierran los ojos
//         11.85 general: se le cae el gorro, zzz
// PIZARRON 12.42 CORTE: general del cerebro (dos mitades con cara) ante el pizarrón
//         13.3 zoom al cerebro; 14.2 primer plano del centro (signo ?)
//         14.93 silencio; 15.4 la mitad izquierda se duerme (gorro, zzz)
//         15.9 zoom a la mitad dormida; 16.8 zoom a la mitad despierta; 17.5 contrapicado de las dos
//         18.3 primer plano de la mitad despierta con gorra de guardia
// MAR     19.33 CORTE: general, empieza a cerrar un ojo
//         20.2 primer plano del ojo que se cierra (zzz); 21.1 primer plano del ojo abierto
//         21.9 general: entra el tiburón al fondo; 22.6 plano medio: el ojo abierto lo sigue, signo !
//         23.3 contrapicado: el tiburón pasa; 23.67 plano medio: giro de campana, cambia de lado
//         24.7 primer plano: ahora el otro ojo está cerrado
// PILETA  25.65 CORTE: general, la investigadora y la delfín (sin gorro) en la pileta
//         26.7 primer plano de la investigadora; 27.5 primer plano de la delfín con aros de sonar
//         28.4 calendario (quince casilleros que se tachan); 29.2 general
//         29.8 la investigadora se duerme; 30.2 la delfín sigue alerta
// LAGUNA  30.61 CORTE: general, un pato flotando
//         31.6 primer plano de la cara del pato (un ojo abierto); 32.3 plano medio con zzz
// MAR     33.10 CORTE: general igual al cuadro 0 (cierra el bucle)
//         34.0 primer plano de la cara; 34.9 contrapicado; 35.8 primer plano del ojo abierto
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic } from '/lib/decor.js';

const k = await setup('delfines', { sky: [[0, '#58d2ee'], [0.6, '#38bfe6'], [1, '#8fe8f2']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const MX = 0, SX = 40, BX = 80, PLX = 120, DX = 160;
const T = { a: V(0, 0, 0), b: V(0, 0, 0), h: V(0, 0, 0), bh: V(0, 0, 0), eP: V(0, 0, 0), eN: V(0, 0, 0), hd: V(0, 0, 0), q: V(0, 0, 0) };
const easeIO = u => u * u * (3 - 2 * u);
const smooth = (t, a, b) => easeIO(clamp01((t - a) / (b - a)));
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function ell(parent, color, sx, sy, sz, x, y, z, w = 0.02) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), flat(color)); m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  if (w > 0) outlined(m, w / Math.cbrt(sx * sy * sz)); parent.add(m); return m;
}
const cyl = (parent, r1, r2, h, color, x, y, z, w = 0.014) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 16), flat(color)), w); m.position.set(x, y, z); parent.add(m); return m; };
const cone = (parent, r, h, color, x, y, z, w = 0.016) => { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), flat(color)), w); m.position.set(x, y, z); parent.add(m); return m; };

// ---------- tiempos ----------
const ahogaT = at('ahogar', c[1]), siempreT = at('siempre', c[3]);
const cabezaT = at('cabeza', c[5]);
const IMPACT = at('se', c[6]), mitadT = at('mitad', c[6]), otraT = at('otra', c[6]), guardiaT = at('guardia', c[6]);
const cierraT = at('cierra', c[7]), vigilaT = at('vigila', c[7]), peligroT = at('peligro', c[7]);
const cambianT = at('cambian', c[8]);
const expT = at('experimento', c[9]), quinceT = at('quince', c[9]), seguidosT = at('seguidos', c[9]), cansarT = at('cansarse', c[9]);
const avesT = at('aves', c[10]), lobosT = at('lobos', c[10]);
const nuncaT = at('nunca', c[11]);

// ---------- ojos (los usan el delfín, el pato, el tiburón y el cerebro) ----------
/** Ojo con párpado, arco de ojo cerrado y ceja. Mira hacia `normal`. */
function makeEye(parent, pos, normal, size, skin) {
  const g = new THREE.Group(); g.position.copy(pos); g.quaternion.setFromUnitVectors(V(0, 0, 1), normal.clone().normalize()); parent.add(g);
  const white = ell(g, 0xffffff, size, size * 1.15, size * 0.35, 0, 0, 0, 0.016);
  const pupil = ell(g, 0x15171c, size * 0.52, size * 0.62, size * 0.2, 0, 0, size * 0.3, 0);
  const hl = ell(g, 0xffffff, size * 0.17, size * 0.17, size * 0.08, size * 0.18, size * 0.22, size * 0.5, 0);
  const lidMat = flat(skin);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), lidMat); lid.scale.set(size * 1.1, size * 1.26, size * 0.42); lid.position.z = size * 0.05; g.add(lid);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(size * 0.78, size * 0.1, 6, 14, PI), INK); arc.rotation.z = PI; arc.position.set(0, size * 0.18, size * 0.48); g.add(arc);
  const brow = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.5, size * 0.22), INK); brow.position.set(0, size * 1.5, size * 0.3); g.add(brow);
  return { g, size, white, pupil, hl, lid, lidMat, arc, brow };
}
/** open: 0 cerrado .. 1 abierto. look: x,y en -1..1. alert: 0..1 (ceja levantada). */
function setEye(e, open, look = null, alert = 0) {
  const s = e.size, lidAmt = clamp01(1 - open);
  e.lid.visible = lidAmt > 0.02; e.lid.scale.y = Math.max(lidAmt, 0.0001) * s * 1.26; e.lid.position.y = (1 - lidAmt) * s * 1.26;
  e.arc.visible = open < 0.3;
  const lx = look ? look.x : 0, ly = look ? look.y : 0;
  e.pupil.position.x = lx * s * 0.3; e.pupil.position.y = ly * s * 0.3; e.hl.position.x = s * 0.18 + lx * s * 0.2;
  e.brow.visible = alert > 0.05; e.brow.position.y = s * (1.45 + 0.4 * alert); e.brow.rotation.z = 0.12 * alert;
}

// =====================================================================================
// EL DELFIN (mira hacia +x en su marco local; el yaw lo gira hacia la cámara para que se vean los dos ojos)
// =====================================================================================
const BODY = 0x5b8fc7, BELLY = 0xeaf4fb, FIN = 0x3f6fa8;
function makeDolphin() {
  const root = new THREE.Group(); scene.add(root);
  const rig = new THREE.Group(); root.add(rig);
  ell(rig, BODY, 1.0, 0.44, 0.44, -0.1, 0, 0, 0.03);
  ell(rig, BELLY, 0.86, 0.3, 0.45, -0.02, -0.2, 0, 0);
  const headMark = new THREE.Object3D(); headMark.position.set(0.72, 0.1, 0); rig.add(headMark);
  ell(rig, BODY, 0.5, 0.46, 0.46, 0.72, 0.08, 0, 0.03);
  ell(rig, BODY, 0.34, 0.14, 0.16, 1.2, -0.06, 0, 0.025);
  ell(rig, BELLY, 0.3, 0.075, 0.13, 1.2, -0.17, 0, 0.012);
  const dorsal = cone(rig, 0.17, 0.46, FIN, -0.05, 0.58, 0, 0.02); dorsal.rotation.z = 0.5;
  const flip = [-1, 1].map(s => { const f = ell(rig, FIN, 0.24, 0.06, 0.13, 0.42, -0.3, s * 0.42, 0.014); f.rotation.z = -0.6; return f; });
  const tail = new THREE.Group(); tail.position.set(-1.0, 0, 0); rig.add(tail);
  ell(tail, BODY, 0.5, 0.2, 0.2, -0.4, 0, 0, 0.022);
  const tail2 = new THREE.Group(); tail2.position.set(-0.85, 0, 0); tail.add(tail2);
  ell(tail2, FIN, 0.16, 0.045, 0.4, -0.08, 0, 0, 0.016);
  const bhole = ell(rig, 0x1e2a44, 0.07, 0.025, 0.05, 0.88, 0.5, 0, 0);
  const bh = new THREE.Object3D(); bh.position.set(0.88, 0.55, 0); rig.add(bh);
  // gorro de dormir
  const cap = new THREE.Group(); cap.position.set(0.46, 0.4, 0); cap.rotation.z = 0.75; rig.add(cap);
  const cp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.72, 16), flat(0x7a5af5)), 0.02); cp.position.y = 0.3; cap.add(cp);
  const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.055, 8, 20), flat(0xffffff)), 0.012); rim.rotation.x = PI / 2; rim.position.y = -0.02; cap.add(rim);
  const pom = ell(cap, 0xffffff, 0.09, 0.09, 0.09, 0, 0.7, 0, 0.012);
  // ojos: P (z+ local, el cercano) y N (z- local)
  const C = V(0.72, 0.08, 0), uP = V(0.85, 0.3, 0.43).normalize(), uN = V(0.85, 0.3, -0.43).normalize();
  const place = u => V(C.x + 0.5 * u.x, C.y + 0.46 * u.y, 0.46 * u.z);
  const eyes = { P: makeEye(rig, place(uP), V(0.9, 0.35, 0.3), 0.12, BODY), N: makeEye(rig, place(uN), V(0.9, 0.35, -0.3), 0.12, BODY) };
  const bub = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.7 })); bub.visible = false; scene.add(bub);
  function pose(p) {
    root.position.set(p.x, p.y, p.z || 0); root.scale.setScalar(p.s || 1);
    rig.rotation.set(p.roll || 0, p.yaw === undefined ? -0.8 : p.yaw, p.pitch || 0, 'YZX');
    const ph = p.swim || 0, am = p.amp === undefined ? 1 : p.amp;
    tail.rotation.z = 0.22 * Math.sin(ph) * am; tail2.rotation.z = 0.4 * Math.sin(ph - 0.9) * am;
    flip.forEach((f, i) => { f.rotation.z = -0.6 + 0.18 * Math.sin(ph + i); });
    setEye(eyes.P, p.eP, p.lookP || p.look, p.alP || 0); setEye(eyes.N, p.eN, p.lookN || p.look, p.alN || 0);
    cap.visible = p.cap !== false; pom.position.x = 0.06 * Math.sin(ph * 0.5 + 1); pom.position.y = 0.7 - 0.02 * Math.abs(Math.sin(ph * 0.5 + 1));
    root.visible = p.vis !== false;
    root.updateMatrixWorld(true);
    eyes.P.g.getWorldPosition(T.eP); eyes.N.g.getWorldPosition(T.eN); headMark.getWorldPosition(T.hd); bh.getWorldPosition(T.bh);
  }
  return { root, rig, pose, eyes, bub, bh, headMark, cap };
}

// =====================================================================================
// EL PATO (mallard: cabeza verde, pico naranja)
// =====================================================================================
function makeDuck() {
  const root = new THREE.Group(); scene.add(root);
  const rig = new THREE.Group(); root.add(rig);
  ell(rig, 0xb9a98e, 0.62, 0.36, 0.36, 0, 0, 0, 0.025);
  ell(rig, 0x7a4a2a, 0.3, 0.3, 0.38, 0.4, 0.04, 0, 0);
  const tail = cone(rig, 0.14, 0.34, 0x4a4f5a, -0.62, 0.2, 0, 0.016); tail.rotation.z = 0.9;
  for (const s of [-1, 1]) { const w = ell(rig, 0x9a8a70, 0.34, 0.2, 0.08, -0.08, 0.06, s * 0.33, 0.014); w.rotation.z = 0.15; }
  const head = ell(rig, 0x2e8b57, 0.27, 0.27, 0.27, 0.68, 0.46, 0, 0.022);
  ell(rig, 0xffffff, 0.1, 0.045, 0.28, 0.6, 0.23, 0, 0);
  ell(rig, 0xff9f2e, 0.2, 0.06, 0.13, 0.98, 0.4, 0, 0.014);
  const u = (a, b, z) => V(a, b, z).normalize();
  const place = uu => V(0.68 + 0.27 * uu.x, 0.46 + 0.27 * uu.y, 0.27 * uu.z);
  const uP = u(0.85, 0.3, 0.45), uN = u(0.85, 0.3, -0.45);
  const eyes = { P: makeEye(rig, place(uP), V(0.9, 0.35, 0.3), 0.075, 0x2e8b57), N: makeEye(rig, place(uN), V(0.9, 0.35, -0.3), 0.075, 0x2e8b57) };
  const headMark = new THREE.Object3D(); headMark.position.set(0.68, 0.46, 0); rig.add(headMark);
  function pose(p) {
    root.position.set(p.x, p.y, p.z || 0); root.scale.setScalar(p.s || 1);
    rig.rotation.set(0, p.yaw === undefined ? -0.8 : p.yaw, p.roll || 0, 'YZX');
    head.rotation.z = 0;
    setEye(eyes.P, p.eP, p.look, 0); setEye(eyes.N, p.eN, p.look, p.alN || 0);
    root.updateMatrixWorld(true);
    eyes.P.g.getWorldPosition(T.eP); eyes.N.g.getWorldPosition(T.eN); headMark.getWorldPosition(T.hd);
  }
  return { root, pose, eyes, headMark };
}

// =====================================================================================
// EL TIBURON (caricatura)
// =====================================================================================
function makeShark() {
  const root = new THREE.Group(); scene.add(root);
  const rig = new THREE.Group(); root.add(rig);
  ell(rig, 0x7d8794, 1.2, 0.44, 0.4, 0, 0, 0, 0.03);
  ell(rig, 0xeef2f6, 1.0, 0.28, 0.43, 0.1, -0.2, 0, 0);
  const dors = cone(rig, 0.22, 0.6, 0x5f6a78, -0.1, 0.62, 0, 0.02); dors.rotation.z = 0.35;
  const tail = new THREE.Group(); tail.position.set(-1.1, 0, 0); rig.add(tail);
  const t1 = cone(tail, 0.2, 0.7, 0x6b7684, -0.3, 0.2, 0, 0.02); t1.rotation.z = 0.7;
  const t2 = cone(tail, 0.16, 0.5, 0x6b7684, -0.28, -0.2, 0, 0.02); t2.rotation.z = PI - 0.7;
  const eyes = [-1, 1].map(s => { const e = makeEye(rig, V(0.85, 0.2, s * 0.32), V(0.4, 0.2, s * 0.9), 0.1, 0x7d8794); setEye(e, 1, V(1, -0.2, 0), 1); e.brow.rotation.z = -0.3 * s; return e; });
  for (const s of [-1, 1]) {
    const m = ell(rig, 0x3a1f2a, 0.38, 0.06, 0.04, 1.0, -0.12, s * 0.3, 0);
    for (let i = 0; i < 5; i++) { const th = cone(rig, 0.035, 0.09, 0xffffff, 0.78 + i * 0.1, -0.08, s * 0.34, 0.006); th.rotation.z = PI; }
  }
  function pose(p) {
    root.position.set(p.x, p.y, p.z || 0); root.scale.setScalar(p.s || 1); rig.rotation.y = p.yaw || 0;
    tail.rotation.z = 0.3 * Math.sin(p.swim || 0); root.visible = p.vis !== false;
  }
  return { root, pose };
}

// =====================================================================================
// MAR (x = 0) y SUPERFICIE (x = 40): arena, corales, algas, peces, rayos de luz
// =====================================================================================
function backdrop(cx, paint) { picture(scene, 46, 22, cx, 7, -10, paint, 512); }
backdrop(MX, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6fe0f4'); gr.addColorStop(0.6, '#42c6ec'); gr.addColorStop(1, '#2fb0de'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,0.10)'; for (let i = 0; i < 7; i++) { const x = i * W / 6; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 80, 0); g.lineTo(x - 110, H); g.lineTo(x - 190, H); g.fill(); }
});
backdrop(SX, (g, W, H) => {
  const wl = H * 0.727;                                   // la línea del agua cae en y = 2 del mundo
  const sk = g.createLinearGradient(0, 0, 0, wl); sk.addColorStop(0, '#5db8f5'); sk.addColorStop(1, '#d4f1ff'); g.fillStyle = sk; g.fillRect(0, 0, W, wl);
  const wt = g.createLinearGradient(0, wl, 0, H); wt.addColorStop(0, '#8aeaf3'); wt.addColorStop(0.5, '#42c6ec'); wt.addColorStop(1, '#2fb0de'); g.fillStyle = wt; g.fillRect(0, wl, W, H - wl);
  g.fillStyle = '#fff6b0'; g.beginPath(); g.arc(W * 0.78, wl * 0.3, 34, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 7; i++) { const x = i * W / 6; g.beginPath(); g.moveTo(x, wl); g.lineTo(x + 70, wl); g.lineTo(x - 100, H); g.lineTo(x - 170, H); g.fill(); }
});
const sandTex = { base: '#f4e2a8', blade: '#e6cd8c', light: '#fbefc6' };
surface(scene, tex.grass(sandTex, 14, 10), 46, 30, MX, 0.001, 0, true);
surface(scene, tex.grass(sandTex, 14, 10), 46, 30, SX, 0.001, 0, true);
const seaweeds = [];
function rock(cx, x, y, z, sx, sy, sz, col = 0x7488a0) { return ell(scene, col, sx, sy, sz, cx + x, y, z, 0.035); }
function coral(cx, x, z, col, h = 1.3, s = 1) {
  const g = new THREE.Group(); g.position.set(cx + x, 0, z); scene.add(g);
  cyl(g, 0.1 * s, 0.15 * s, h * 0.55, col, 0, h * 0.27, 0, 0.02);
  for (const [dx, a, len] of [[-0.12, 0.55, 0.8], [0.12, -0.55, 0.9], [0, 0.05, 1.0]]) {
    const L = h * 0.7 * len, b = cyl(g, 0.06 * s, 0.09 * s, L, col, dx * s, h * 0.5 + L * 0.42, 0, 0.016); b.rotation.z = a;
    ell(g, col, 0.11 * s, 0.11 * s, 0.11 * s, dx * s - Math.sin(a) * L * 0.5, h * 0.5 + L * 0.42 + Math.cos(a) * L * 0.5, 0, 0.016);
  }
}
function weed(cx, x, z, h = 1.6, col = 0x3fa86a) {
  const segs = []; for (let i = 0; i < 6; i++) segs.push(ell(scene, col, 0.11, h / 12, 0.07, cx + x, 0.12 + (i + 0.5) * h / 6, z, 0.014)); seaweeds.push({ x: cx + x, segs, h });
}
function reef(cx) {
  rock(cx, -3.4, 0.5, -2.4, 1.0, 0.55, 0.7); rock(cx, 3.2, 0.45, -2.6, 1.2, 0.5, 0.8, 0x6a7e96); rock(cx, -2.2, 0.3, -4.4, 0.9, 0.5, 0.6); rock(cx, 2.4, 0.7, -5.2, 1.6, 0.8, 1.0, 0x6a7e96); rock(cx, -4.6, 0.8, -4.6, 1.4, 0.8, 0.9);
  coral(cx, -2.6, -1.8, 0xff7aa8, 1.5); coral(cx, 2.8, -1.7, 0xffb13a, 1.7); coral(cx, -4.0, -3.0, 0xb07cff, 2.0, 1.2); coral(cx, 4.1, -3.4, 0xff7aa8, 2.0, 1.2); coral(cx, -0.9, -4.6, 0xffb13a, 1.8, 1.1); coral(cx, 1.8, -4.2, 0xff8a5a, 1.4);
  weed(cx, -1.8, -2.2, 1.8); weed(cx, -1.55, -2.4, 1.4); weed(cx, 2.0, -2.3, 1.9); weed(cx, 2.25, -2.5, 1.5); weed(cx, -3.2, -3.8, 2.2); weed(cx, 3.4, -4.0, 2.2); weed(cx, 0.2, -3.8, 1.6);
}
reef(MX); reef(SX);
const rays = [];
for (const cx of [MX, SX]) for (const x of [-4, -1.5, 1.8, 4.2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 15), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.09, depthWrite: false })); m.position.set(cx + x, 6, -7); m.rotation.z = 0.32; scene.add(m); m.userData = { cx, x0: x }; rays.push(m); }
function makeFish(col, fin, sc) {
  const g = new THREE.Group(); scene.add(g);
  ell(g, col, 0.26, 0.15, 0.09, 0, 0, 0, 0.014);
  const tail = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 3), flat(fin)), 0.012); tail.rotation.z = -PI / 2; tail.position.x = -0.3; g.add(tail);
  for (const s of [-1, 1]) { ell(g, 0xffffff, 0.045, 0.045, 0.02, 0.14, 0.03, s * 0.08, 0.008); ell(g, 0x15171c, 0.022, 0.022, 0.02, 0.15, 0.03, s * 0.1, 0); }
  g.userData = { tail }; g.scale.setScalar(sc); return g;
}
const fishes = [
  { g: makeFish(0xffd23a, 0xff8a3a, 1.0), y: 3.4, z: -3.0, sp: 0.5, off: 2, dir: 1, A: 0.35 },
  { g: makeFish(0x7cc4f0, 0x3b82c4, 0.8), y: 4.4, z: -4.0, sp: 0.7, off: 7, dir: -1, A: 0.3 },
  { g: makeFish(0xff7aa8, 0xb03a6a, 1.2), y: 0.9, z: -2.6, sp: 0.4, off: 5, dir: 1, A: 0.2 },
  { g: makeFish(0xb4f0a0, 0x3f8f6b, 0.9), y: 5.0, z: -3.4, sp: 0.6, off: 10, dir: -1, A: 0.3 },
];
function swimFish(t, cx, ymax = 99) {
  for (const f of fishes) {
    const span = 16, u = ((t * f.sp + f.off) % span + span) % span, x = cx + (f.dir > 0 ? -8 + u : 8 - u);
    f.g.position.set(x, Math.min(f.y, ymax) + f.A * Math.sin(t * 1.3 + f.off), f.z); f.g.rotation.y = f.dir > 0 ? 0 : PI; f.g.userData.tail.rotation.y = 0.5 * Math.sin(t * 9 + f.off);
  }
}
const bubbles = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + 0.02 * (i % 3), 10, 8), new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.6 })); scene.add(m); return m; });
function moveBubbles(t, cx, top = 6.5) { bubbles.forEach((m, i) => { const u = ((t * (0.35 + 0.05 * (i % 4)) + i * 0.173) % 1); m.position.set(cx + ((i * 37) % 70 - 35) * 0.075 + 0.1 * Math.sin(t * 2 + i), 0.3 + u * top, -0.6 - (i % 5) * 0.7); m.material.opacity = 0.6 * Math.min(1, u * 6) * (1 - prog(u, 0.85, 1)); }); }
// olas en la superficie (SUPERFICIE): espuma que sube y baja a lo largo de la línea del agua
const foam = Array.from({ length: 26 }, (_, i) => disc(scene, 0.34, 0xffffff, SX - 6.5 + i * 0.5, 2.0, -0.7, 0.07));
function moveFoam(t) { foam.forEach((m, i) => { m.position.y = 2.0 + 0.06 * Math.sin(t * 1.6 + i * 0.7); m.position.x = SX - 6.5 + i * 0.5 + 0.1 * Math.sin(t * 0.9 + i); }); }
k.cloud(SX - 3.5, 6.2, -9, 1.2); k.cloud(SX + 3.2, 7.4, -9, 1.0); k.cloud(SX - 0.2, 8.6, -9, 0.8); k.cloud(SX + 6, 5.6, -9, 0.9);
k.birds([[SX, 6.4, 0], [SX, 7.2, 6]], -8);

// =====================================================================================
// PIZARRON (x = 80): el cerebro de delfín, dos mitades con cara
// =====================================================================================
k.plane(scene, 0xe8dcc0, 46, 14, BX, 7, -2.4);
surface(scene, tex.planks({ base: '#c9955e', line: '#9a6b3a', seed: 4 }, 10, 7), 46, 30, BX, 0.001, 0, true);
block(scene, 0x8a5a33, BX - 3.6, BX + 3.6, 0.55, 4.1, -2.2, -2.3, 0.02);
block(scene, 0x2f5d50, BX - 3.4, BX + 3.4, 0.75, 3.9, -2.15, -2.2, 0.01);
block(scene, 0x8a5a33, BX - 3.6, BX + 3.6, 0.5, 0.62, -1.9, -2.2, 0.02);
for (const [x, col] of [[-1.6, 0xffffff], [-1.35, 0xffd23a], [2.4, 0xffffff]]) block(scene, col, BX + x - 0.09, BX + x + 0.09, 0.62, 0.7, -1.95, -2.05, 0.006);
block(scene, 0xd9a441, BX + 1.8, BX + 2.2, 0.62, 0.76, -1.95, -2.1, 0.008);
windowPic(scene, 1.4, 1.7, BX - 5.2, 3.0, -2.35, { sky: '#7fd0e8', curtain: '#3b82c4' });
for (const [x, y, w] of [[-2.7, 1.1, 0.9], [2.9, 1.3, 0.8], [2.6, 3.2, 0.7]]) { const m = disc(scene, w, 0xffffff, BX + x, y, -2.13, w * 0.35); m.material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1 }); }
const SLEEP_C = new THREE.Color(0x9fa8f0), AWAKE_C = new THREE.Color(0xff9fbd);
function makeHalf(side) {
  const g = new THREE.Group(); g.position.set(BX + side * 0.58, 1.85, 0); scene.add(g);
  const m = ell(g, 0xff9fbd, 0.62, 0.75, 0.4, 0, 0, 0, 0.03);
  const zS = (x, y) => 0.4 * Math.sqrt(Math.max(0.0001, 1 - (x / 0.62) ** 2 - (y / 0.75) ** 2));
  for (const [x, y] of [[0.3 * side, 0.5], [-0.05, 0.56], [0.33 * side, -0.38], [-0.05, -0.42], [0.42 * side, 0.05]]) {
    const pts = [[x - 0.12, y], [x - 0.04, y + 0.07], [x + 0.04, y - 0.05], [x + 0.12, y + 0.03]];
    k.stroke(g, pts, 0.03, false, zS(x, y) + 0.012);
  }
  const eyes = [-1, 1].map(s => { const x = s * 0.2, y = 0.1; return makeEye(g, V(x, y, zS(x, y) - 0.02), V(s * 0.15, 0.05, 1), 0.13, 0xff9fbd); });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 14, PI), INK); smile.rotation.z = PI; smile.position.set(0, -0.14, zS(0, -0.14) + 0.012); g.add(smile);
  const oh = disc(g, 0.05, INK, 0, -0.16, zS(0, -0.16) + 0.012, 0.065);
  const nc = new THREE.Group(); nc.position.set(0.0, 0.62, 0.08); nc.rotation.z = -0.5 * side; g.add(nc);
  const ncp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 14), flat(0x7a5af5)), 0.02); ncp.position.y = 0.22; nc.add(ncp);
  const ncr = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 8, 18), flat(0xffffff)), 0.01); ncr.rotation.x = PI / 2; nc.add(ncr);
  const ncb = ell(nc, 0xffffff, 0.07, 0.07, 0.07, 0, 0.54, 0, 0.01);
  const gc = new THREE.Group(); gc.position.set(0, 0.66, 0.08); g.add(gc);
  cyl(gc, 0.3, 0.32, 0.14, 0x2b4a8f, 0, 0.04, 0, 0.016); ell(gc, 0x2b4a8f, 0.26, 0.06, 0.26, 0, 0.12, 0, 0.012);
  ell(gc, 0x15171c, 0.3, 0.035, 0.18, 0, -0.01, 0.26, 0.01); disc(gc, 0.07, 0xffd23a, 0, 0.06, 0.33).rotation.x = 0;
  return { g, m, eyes, smile, oh, nc, gc, side };
}
const halves = [makeHalf(-1), makeHalf(1)];
function poseHalf(h, sleep, hat, t, look) {
  h.m.material.color.copy(AWAKE_C).lerp(SLEEP_C, sleep);
  h.eyes.forEach(e => { e.lidMat.color.copy(h.m.material.color); setEye(e, 1 - sleep, look, sleep < 0.5 ? 0.9 * (hat) : 0); });
  h.smile.visible = sleep > 0.5; h.oh.visible = sleep < 0.5 && hat > 0.5 && false;
  h.g.rotation.z = h.side * -0.12 * sleep + 0.015 * Math.sin(t * 2 + h.side);
  h.g.position.y = 1.85 - 0.07 * sleep + (sleep < 0.5 ? 0.025 * Math.sin(t * 5 + h.side) : 0);
}
const brainZ = [0, 1, 2].map(() => k.glyph('Z', '#e8f4ff', 0.42));
const brainQ = k.glyph('?', '#ffd23a', 0.55), brainQ2 = k.glyph('?', '#ffd23a', 0.5), brainBang = k.glyph('!', '#ffd23a', 0.6);

// =====================================================================================
// PILETA (x = 120): corte lateral de la pileta, cubierta, investigadora, calendario
// =====================================================================================
k.plane(scene, 0xd6f1f8, 46, 14, PLX, 7, -2.4);
k.plane(scene, 0x9fb6c2, 46, 0.35, PLX, 0.175, -2.38);
surface(scene, tex.tiles({ base: '#d9d2c0', line: '#bfb7a2', n: 3 }, 14, 10), 46, 30, PLX, 0.001, 0, true);
k.plane(scene, 0x52d0ec, 6.2, 2.0, PLX - 1.9, 1.0, -0.9);
k.plane(scene, 0x7fe3f2, 6.2, 0.7, PLX - 1.9, 1.65, -0.89);
block(scene, 0xd9d2c0, PLX + 1.2, PLX + 7, 0, 2.0, 0.9, -1.9, 0.02);
block(scene, 0xb8b09a, PLX + 1.2, PLX + 7, 1.9, 2.0, 0.92, -1.92, 0.012);
block(scene, 0xcfd6e4, PLX - 5.2, PLX - 5.1, 0, 2.15, 0.5, -1.0, 0.012);
const buoys = Array.from({ length: 10 }, (_, i) => ell(scene, i % 2 ? 0xffffff : 0xe8443a, 0.1, 0.1, 0.1, PLX - 5 + i * 0.6, 2.0, -0.85, 0.01));
const poolRays = [-4.2, -2.4, -0.6].map(x => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 2.4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false })); m.position.set(PLX + x, 1.0, -0.8); m.rotation.z = 0.3; scene.add(m); m.userData.x0 = x; return m; });
// calendario de quince casilleros
const CAL = V(PLX + 0.2, 3.5, -2.3);
const calG = new THREE.Group(); calG.position.copy(CAL); scene.add(calG);
block(calG, 0xffffff, -1.0, 1.0, -0.7, 0.7, 0.02, -0.06, 0.025);
block(calG, 0xe8443a, -1.0, 1.0, 0.42, 0.7, 0.04, 0.0, 0.02);
const cells = [];
for (let i = 0; i < 15; i++) {
  const col = i % 5, row = Math.floor(i / 5), cx = -0.72 + col * 0.36, cy = 0.18 - row * 0.34;
  block(calG, 0xe6eef2, cx - 0.14, cx + 0.14, cy - 0.14, cy + 0.14, 0.05, 0.02, 0.01);
  const x = new THREE.Group(); x.position.set(cx, cy, 0.1); calG.add(x);
  for (const a of [PI / 4, -PI / 4]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.06), basic(0xe8443a)); s.rotation.z = a; x.add(s); }
  x.scale.setScalar(0.0001); cells.push(x);
}
const sonar = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 6, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); m.visible = false; scene.add(m); return m; });
const bio = makeToon({ shirt: 0xf4f1e8, hair: 0x3a2418, detail: ['collar', 'buttons'], trim: 0x3b82c4 }); scene.add(bio.root);
const board = new THREE.Group(); scene.add(board); block(board, 0x8a5a33, -0.16, 0.16, -0.22, 0.22, 0.03, -0.03, 0.012); block(board, 0xffffff, -0.13, 0.13, -0.18, 0.18, 0.05, 0.03, 0.006);
const bioZ = [0, 1, 2].map(() => k.glyph('Z', '#e8f4ff', 0.42));

// =====================================================================================
// LAGUNA (x = 160): el pato flotando
// =====================================================================================
picture(scene, 46, 22, DX, 7, -10, (g, W, H) => {
  const wl = H * 0.73; const sk = g.createLinearGradient(0, 0, 0, wl); sk.addColorStop(0, '#5db8f5'); sk.addColorStop(1, '#d9f3ff'); g.fillStyle = sk; g.fillRect(0, 0, W, wl);
  g.fillStyle = '#9ad17a'; g.beginPath(); g.moveTo(0, wl); for (let i = 0; i <= 8; i++) g.lineTo(i * W / 8, wl - 36 - 24 * Math.sin(i * 1.7)); g.lineTo(W, wl); g.fill();
  g.fillStyle = '#7fc46a'; g.beginPath(); g.moveTo(0, wl); for (let i = 0; i <= 6; i++) g.lineTo(i * W / 6, wl - 16 - 14 * Math.sin(i * 2.3 + 1)); g.lineTo(W, wl); g.fill();
  const wt = g.createLinearGradient(0, wl, 0, H); wt.addColorStop(0, '#8aeaf3'); wt.addColorStop(1, '#42c6ec'); g.fillStyle = wt; g.fillRect(0, wl, W, H - wl);
}, 512);
k.plane(scene, 0x4fc3e0, 30, 2.0, DX, -0.15, 0.8).material = new THREE.MeshBasicMaterial({ color: 0x4fc3e0, transparent: true, opacity: 0.93 });
k.plane(scene, 0x9ff0fa, 30, 0.3, DX, 0.75, 0.81).material = new THREE.MeshBasicMaterial({ color: 0xbff7fc, transparent: true, opacity: 0.8 });
const ripples = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.02, 6, 36), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); m.rotation.x = -PI / 2 + 0.25; m.scale.y = 0.8; scene.add(m); return m; });
for (const [x, z, h] of [[-3.6, -1.2, 2.2], [-3.3, -1.0, 1.8], [3.7, -1.4, 2.4], [3.4, -1.1, 1.9], [-4.4, -2.2, 2.4]]) { cyl(scene, 0.04, 0.05, h, 0x4f8f4f, DX + x, h / 2 - 0.2, z, 0.012); const tp = ell(scene, 0x7a4a2a, 0.07, 0.2, 0.07, DX + x, h - 0.1, z, 0.012); }
for (const [x, z] of [[-2.2, 1.6], [2.3, 1.9], [-0.8, 2.6], [1.1, 3.2]]) { const lp = disc(scene, 0.4, 0x3fa86a, DX + x, 0.88, z, 0.4); lp.rotation.x = -PI / 2; }
const duck = makeDuck();
const duckZ = [0, 1, 2].map(() => k.glyph('Z', '#e8f4ff', 0.42));
k.cloud(DX - 3, 6.4, -9, 1.1); k.cloud(DX + 3.4, 7.6, -9, 0.9); k.birds([[DX, 6.2, 3]], -8);

// ---------- personajes ----------
const D = makeDolphin(), shark = makeShark();
const dZ = [0, 1, 2].map(() => k.glyph('Z', '#e8f4ff', 0.42));
const qM = [0, 1, 2].map(() => k.glyph('?', '#ffd23a', 0.5)), bang = k.glyph('!', '#ffd23a', 0.6), bang2 = k.glyph('!', '#ffd23a', 0.55);
const drops = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true })); m.visible = false; scene.add(m); return m; });
const bblow = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.7 })); m.visible = false; scene.add(m); return m; });
function spout(t, t0, dur = 0.9) {
  drops.forEach((m, i) => { const s = t - t0 - i * 0.03, on = s > 0 && s < dur; m.visible = on; if (!on) return;
    m.position.set(T.bh.x + (i - 5.5) * 0.045 * (1 + 2 * s), T.bh.y + 3.6 * s - 4.5 * s * s, T.bh.z + 0.05 * (i % 3)); m.material.opacity = 1 - prog(s, dur * 0.6, dur); });
}
function noSpout() { drops.forEach(m => { m.visible = false; }); }
function bubblesOut(t, t0, t1) {
  bblow.forEach((m, i) => { const u = ((t - t0) * 0.9 + i / bblow.length) % 1, on = t >= t0 && t < t1; m.visible = on; if (!on) return;
    m.position.set(T.bh.x + 0.12 * Math.sin(t * 5 + i * 2), T.bh.y + 0.1 + u * 2.0, T.bh.z + 0.05 * (i % 3)); m.scale.setScalar(0.7 + 0.8 * (i % 3) * 0.5); m.material.opacity = 0.75 * (1 - prog(u, 0.8, 1)); });
}
function noBub() { bblow.forEach(m => { m.visible = false; }); }
function zFor(pool, eyePos, side, on, t) {
  pool.forEach((m, i) => { const u = ((t * 0.8 + i / 3) % 1); k.glyphAt(m, eyePos, side * (0.35 + 0.3 * u), 0.25 + 0.32 * u, on * Math.sin(PI * u) * (0.7 + 0.15 * i), 0.2 * i); });
}

// ---------- estado del delfin ----------
function dState(t) {
  const S = { x: MX, y: 1.45, z: 0, yaw: -0.8, pitch: 0.12, roll: 0, eP: 0, eN: 1, cap: true, swim: t * 5, look: V(0.3, 0, 0), alN: 0, alP: 0, vis: true, amp: 1, s: 1 };
  const bob = 0.06 * Math.sin(t * 2.2);
  if (t < c[2]) {                                       // MAR 1: duerme nadando con un ojo abierto; se duerme del todo y se hunde
    const both = smooth(t, 2.55, 3.1), sink = smooth(t, 3.0, 4.6);
    S.y = 1.45 + bob - 0.85 * sink; S.pitch = lerp(0.12 + 0.05 * Math.sin(t * 2.2 + 1), -0.55, sink);
    S.eP = 0; S.eN = 1 - both; S.swim = t < 3.0 ? t * 5 : 15 + (t - 3.0) * 1.5; S.amp = 1 - 0.6 * sink;
    S.alN = 0.5 * (1 - both);
  } else if (t < c[5]) {                                // SUPERFICIE
    S.x = SX; S.eP = 1; S.eN = 1; S.look = V(0.2, 0.1, 0);
    if (t < 6.0) { S.y = 2.12 + 0.05 * Math.sin(t * 3); S.pitch = 0.22; S.look = V(0.4, 0.3, 0); }
    else if (t < siempreT - 2.0) {                      // 7.49: se hunde despacio
      const u = smooth(t, 6.0, 7.45); S.y = lerp(2.12, 1.15, u); S.pitch = lerp(0.22, -0.25, u); S.eP = S.eN = 1 - 0.78 * u; S.swim = 30 + t * 1.2; S.amp = 0.5;
    } else if (t < 8.3) {                               // 7.49: abre los ojos de golpe
      S.y = 1.12 + 0.03 * Math.sin(t * 9) + hop(t, c[3] + 0.05, 0.18, 0.35); S.pitch = -0.1; S.eP = S.eN = 1; S.alP = S.alN = 0.8; S.swim = t * 9;
    } else if (t < 9.35) {                              // sube nadando fuerte
      const u = smooth(t, 8.3, 9.35); S.y = lerp(1.12, 2.0, u); S.pitch = lerp(-0.1, 0.75, u); S.x = SX + 0.1 * u; S.swim = t * 14; S.amp = 1.4;
    } else if (t < 10.25) {                             // salto
      const u = (t - 9.35) / 0.9; S.y = 2.0 + 1.85 * 4 * u * (1 - u); S.pitch = lerp(0.85, -0.85, u); S.x = SX + 0.1 + 0.6 * u; S.swim = t * 12;
    } else {
      const u = smooth(t, 10.25, 11.0); S.y = lerp(2.0, 1.05, u) + 0.04 * Math.sin(t * 2.4); S.x = SX + 0.7 - 0.5 * u; S.pitch = lerp(-0.7, 0.05, u); S.swim = t * 6;
      S.alP = 0.4; const sl = smooth(t, 11.7, 12.3); S.eP = S.eN = 1 - 0.85 * sl; S.look = V(-0.3, 0.2, 0);
    }
  } else if (t < c[7]) { S.vis = false;
  } else if (t < c[9]) {                                // MAR 2: un ojo se cierra, el otro vigila; vuelta de campana y cambia de lado
    const cl = smooth(t, cierraT - 0.1, cierraT + 0.25), sw = smooth(t, cambianT + 0.25, cambianT + 0.45);
    S.y = 1.5 + bob + hop(t, peligroT - 0.05, 0.2, 0.4); S.pitch = 0.1;
    S.eP = (1 - cl) * (1 - sw) + sw * (cl > 0 ? 1 : 1); S.eN = sw ? (1 - sw) + 0 : 1;
    S.eP = lerp(1 - cl, 1, sw); S.eN = lerp(1, 0, sw);
    S.alN = smooth(t, vigilaT - 0.1, vigilaT + 0.3) * (1 - sw); S.alP = sw * 0.6;
    S.look = V(t < peligroT + 0.1 ? 0.8 : -0.2, 0.1, 0); if (t > vigilaT) S.look = V(lerp(0.9, -0.9, smooth(t, peligroT - 0.4, cambianT)), 0.2, 0);
    S.roll = 2 * PI * easeIO(clamp01((t - cambianT + 0.05) / 0.85)); S.x = MX;
    S.swim = t * 5 + (t > cambianT ? 10 * smooth(t, cambianT, cambianT + 0.6) : 0);
  } else if (t < c[10]) {                               // PILETA: despierta, sin gorro, sonar
    S.x = PLX - 0.1 + 0.2 * Math.sin(t * 0.8); S.s = 0.8; S.y = 1.0 + 0.1 * Math.sin(t * 1.9); S.cap = false; S.eP = S.eN = 1; S.alP = S.alN = 0.3; S.yaw = -0.9; S.pitch = 0.06 + 0.05 * Math.cos(t * 0.8);
    S.look = V(0.7, 0.1, 0); S.swim = t * 4;
  } else if (t < c[11]) { S.vis = false;
  } else {                                              // MAR 3: igual al cuadro 0
    const tt = t - c[11]; S.y = 1.45 + 0.06 * Math.sin(tt * 2.2); S.pitch = 0.12 + 0.05 * Math.sin(tt * 2.2 + 1); S.eP = 0; S.eN = 1; S.swim = tt * 5; S.alN = 0.5;
  }
  return S;
}

function poseDolphin(t) {
  const S = dState(t);
  D.pose({ x: S.x, y: S.y, z: S.z, yaw: S.yaw, pitch: S.pitch, roll: S.roll, eP: S.eP, eN: S.eN, cap: S.cap, swim: S.swim, look: S.look, alP: S.alP, alN: S.alN, vis: S.vis, amp: S.amp, s: S.s });
  noSpout(); noBub(); D.bub.visible = false;
  const vis = S.vis;
  // zzz del ojo cerrado
  const closedP = vis && S.eP < 0.3 && S.eN > 0.5 && !(t > c[1] && t < c[2]), closedN = vis && S.eN < 0.3 && S.eP > 0.5;
  const sleepAll = vis && S.eP < 0.3 && S.eN < 0.3;
  const zOn = (closedP || closedN || (sleepAll && t > 11.9 && t < c[5])) ? popIn(t, 0, 999) : 0;
  const eyeZ = closedN || (sleepAll && false) ? T.eN : T.eP;
  zFor(dZ, eyeZ, closedN ? 1 : -1, ((t >= c[7] && t < cierraT + 0.2) ? 0 : (t >= c[11] ? 1 : zOn) * (t >= c[7] && t < c[9] ? smooth(t, cierraT + 0.1, cierraT + 0.5) : 1)) * (1 - win(t, 21.7, cambianT + 0.3, 0.25)), t);
  if (!vis) { zFor(dZ, T.eP, -1, 0, t); }
  // burbuja de ronquido (inicio)
  if (vis && ((t < 2.4) || t >= c[11])) { const tt = t >= c[11] ? t - c[11] : t, u = (tt * 0.7) % 1; D.rig.updateMatrixWorld(true); T.a.set(1.52, -0.02, 0); D.rig.localToWorld(T.a); D.bub.position.copy(T.a); D.bub.scale.setScalar(0.03 + 0.07 * Math.sin(PI * u) ** 0.8); D.bub.visible = true; }
  if (t < c[2]) { bubblesOut(t, 3.2, 4.9); k.glyphAt(bang, T.hd, -0.95, 0.75, popIn(t, ahogaT - 0.5, c[2] - 0.05) * (1 + 0.1 * Math.sin(t * 14)), 0.12 * Math.sin(t * 9)); }
  else k.glyphAt(bang, T.hd, -0.95, 0.75, 0, 0);
  // SUPERFICIE: chorros, signos
  if (t >= c[2] && t < c[5]) {
    spout(t, 5.0, 0.9); spout(t, 9.9 - 0.2, 0.0);
    if (t >= 9.2 && t < 9.5) spout(t, 9.2, 0.9);
    if (t >= 10.0 && t < 10.6) spout(t, 10.0, 0.9);
    k.glyphAt(bang2, T.hd, -0.95, 0.75, popIn(t, c[3] + 0.05, 8.35), 0.1 * Math.sin(t * 10));
    qM.forEach((m, i) => k.glyphAt(m, T.hd, [-0.85, 0.9, -0.7][i], [0.5, 0.35, 0.0][i], popIn(t, 10.45 + 0.28 * i, c[5] - 0.1), 0.15 * Math.sin(t * 6 + i)));
  } else { k.glyphAt(bang2, T.hd, 0, 0, 0, 0); qM.forEach(m => k.glyphAt(m, T.hd, 0, 0, 0, 0)); }
  // MAR 2: signo ! al ver el peligro
  if (t >= c[7] && t < c[9]) bangMar(t);
  else if (t >= c[2] && t < c[5]) { /* ya manejado */ }
  // PILETA: aros de sonar desde el pico
  sonar.forEach((m, i) => {
    const inPool = vis && t >= c[9] && t < c[10] && t >= 26.9; const u = ((t - 26.9) * 0.9 + i / 3) % 1; m.visible = inPool;
    if (!inPool) return;
    D.rig.updateMatrixWorld(true); T.a.set(1.75, -0.05, 0); D.rig.localToWorld(T.a); m.position.copy(T.a); m.position.z += 0.1; m.scale.setScalar(0.4 + 2.2 * u); m.material.opacity = 0.6 * (1 - u);
  });
}
function bangMar(t) {
  // el signo ! al costado de la cabeza cuando el ojo abierto ve al tiburón
  k.glyphAt(bang, T.hd, 0.85, 0.15, popIn(t, vigilaT + 0.6, cambianT - 0.8) * (1 + 0.1 * Math.sin(t * 14)), -0.1 * Math.sin(t * 9));
}

// ---------- tiburon: cruza por detrás de derecha a izquierda ----------
function poseShark(t) {
  const on = t >= c[7] && t < c[9], u = (t - 21.35) / 3.2;
  shark.pose({ x: lerp(MX + 5.2, MX - 5.0, clamp01(u)), y: 2.55 - 0.15 * Math.sin(PI * clamp01(u)), z: -2.2, s: 1.0, yaw: PI, swim: t * 3.5, vis: on && u > -0.05 && u < 1.0 });
}

// ---------- cerebro ----------
function poseBrain(t) {
  const on = t >= c[5] && t < c[7];
  halves.forEach(h => { h.g.visible = on; }); brainZ.forEach(m => { m.visible = false; });
  brainQ.visible = false; brainQ2.visible = false; brainBang.visible = false;
  if (!on) return;
  const sl = smooth(t, IMPACT + 0.05, IMPACT + 0.5);
  halves[0].nc.visible = t >= mitadT - 0.15; halves[0].nc.scale.setScalar(Math.max(popIn(t, mitadT - 0.15, 99), 0.001));
  halves[1].gc.visible = t >= otraT - 0.15; halves[1].gc.scale.setScalar(Math.max(popIn(t, otraT - 0.15, 99), 0.001));
  halves[0].gc.visible = false; halves[1].nc.visible = false;
  poseHalf(halves[0], sl, 0.0, t, V(0.1, 0.4, 0));
  poseHalf(halves[1], 0, t >= otraT - 0.2 || t < 15 ? 1 : 0.3, t, V(Math.sin(t * 1.6) * 0.8, 0.1, 0));
  // signos ? sobre los costados mientras duda; zzz y ! después
  const dq = win(t, c[5] + 0.5, IMPACT - 0.25, 0.3);
  k.glyphAt(brainQ, T.a.set(BX - 1.55, 2.3, 0), 0, 0, dq, 0.15 * Math.sin(t * 6)); k.glyphAt(brainQ2, T.b.set(BX + 1.5, 2.1, 0), 0, 0, dq, 0.15 * Math.sin(t * 6 + 1));
  brainZ.forEach((m, i) => { const u = ((t * 0.8 + i / 3) % 1); k.glyphAt(m, T.q.set(BX - 1.3, 1.5, 0.3), -0.1 * i - 0.2 * u, 0.2 + 0.5 * u, sl * Math.sin(PI * u) * (0.7 + 0.15 * i), 0.2 * i); });
  k.glyphAt(brainBang, T.h.set(BX + 1.5, 2.4, 0.2), 0, 0, popIn(t, otraT + 0.1, c[7] - 0.2) * (1 + 0.1 * Math.sin(t * 14)), 0.1 * Math.sin(t * 9));
}

// ---------- pileta ----------
function posePool(t) {
  const on = t >= c[9] && t < c[10];
  bio.root.visible = on; board.visible = on; bioZ.forEach(m => { m.visible = false; });
  calG.scale.setScalar(on ? Math.max(0.0001, popIn(t, quinceT - 0.45, 999, 0.3)) : 0.0001);
  cells.forEach((x, i) => { x.scale.setScalar(on ? Math.max(0.0001, popIn(t, quinceT - 0.1 + i * 0.085, 999, 0.12)) : 0.0001); });
  poolRays.forEach((m, i) => { m.position.x = PLX + m.userData.x0 + 0.4 * Math.sin(t * 0.4 + i * 2); });
  if (!on) return;
  const bx = PLX + 2.1, sleep = smooth(t, seguidosT + 0.3, cansarT + 0.2), yawn = win(t, seguidosT - 0.2, seguidosT + 0.9, 0.3);
  const write = t < seguidosT - 0.3 ? 1 : 0;
  const hand = V(bx - 0.36, 1.12 + 0.05 * Math.sin(t * 9) * write + 2.0 - 0.3 * sleep, 0.34);
  bio.pose(alive({ x: bx, y: 2.0, z: -0.1, face: -0.6 + 0.2 * sleep, squash: breathe(t), look: sleep > 0.5 ? V(bx - 0.3, 2.6, 2.8) : V(PLX - 0.2, 3.0, 2.6),
    handR: V(bx - 0.4, 3.0, 0.32), wR: 1, handL: V(bx + 0.2, 2.95, 0.15), wL: 0.5,
    blink: sleep > 0.5 ? 1 : blinkAt(t, 0.4), tilt: 0.12 * Math.sin(t * 1.6) * (1 - sleep) + 0.45 * sleep, lean: 0.25 * sleep + 0.05 * yawn,
    ...moodAt(t, [[0, 'happy'], [seguidosT - 0.2, 'surprised'], [seguidosT + 0.5, 'worried'], [cansarT - 0.2, 'neutral']]) }, t, 0.6));
  bio.hand(1, T.h); board.position.copy(T.h).add(V(-0.12, 0.05, 0.08)); board.rotation.z = 0.2;
  bio.head.getWorldPosition(T.q);
  zFor(bioZ, T.q, 0.4, sleep > 0.7 ? 1 : 0, t);
}

// ---------- pato ----------
function poseDuck(t) {
  const on = t >= c[10] && t < c[11]; duck.root.visible = on; duckZ.forEach(m => { m.visible = false; }); ripples.forEach(m => { m.visible = on; });
  if (!on) return;
  const y = 1.02 + 0.045 * Math.sin(t * 1.7);
  duck.pose({ x: DX - 0.1, y, z: 0, yaw: -1.1, roll: 0.03 * Math.sin(t * 1.3), s: 1.15, eP: 0, eN: 1, look: V(-0.2, 0.1, 0), alN: 0.4 });
  const zp = smooth(t, 31.5, 31.9);
  zFor(duckZ, T.eN, 0.5, zp, t);
  ripples.forEach((m, i) => { const u = ((t * 0.5 + i * 0.5) % 1); m.position.set(DX - 0.1, 0.87, 0.85); m.scale.set(1 + 2.2 * u, 1 + 2.2 * u, 1); m.material.opacity = 0.7 * (1 - u); });
}

// ---------- camara ----------
const GEN = [MX + 0.3, 2.2, 9.4], GL = [MX + 0.3, 2.1, 0];
k.shots([
  // MAR 1
  { t: 0, pos: GEN, look: GL },
  { t: 0.9, pos: [MX + 0.4, 2.2, 6.4], look: [MX + 0.4, 2.1, 0.6] },
  { t: 1.7, pos: [MX + 0.3, 0.8, 8.0], look: [MX + 0.2, 2.6, 0] },
  { t: c[1], pos: [MX + 0.2, 1.6, 7.0], look: [MX + 0.2, 1.5, 0] },
  { t: 3.1, pos: [MX + 0.3, 2.3, 7.0], look: [MX + 0.3, 2.2, 0.6] },
  { t: 3.95, pos: [MX, 1.0, 7.9], look: [MX, 1.1, 0] },
  // SUPERFICIE
  { t: c[2], pos: [SX, 2.3, 8.0], look: [SX, 2.15, 0], cut: true },
  { t: 5.75, pos: [SX + 0.5, 3.0, 5.3], look: [SX + 0.5, 2.9, 0.5] },
  { t: 6.55, pos: [SX, 1.6, 7.4], look: [SX, 1.6, 0] },
  { t: c[3], pos: [SX + 0.5, 1.55, 5.3], look: [SX + 0.5, 1.45, 0.5] },
  { t: 8.4, pos: [SX, 0.4, 6.6], look: [SX, 2.3, 0] },
  { t: 9.2, pos: [SX, 2.3, 8.4], look: [SX, 2.3, 0] },
  { t: siempreT, pos: [SX + 0.3, 4.2, 9.4], look: [SX + 0.3, 4.1, 0] },
  { t: c[4], pos: [SX + 0.4, 1.75, 6.8], look: [SX + 0.4, 1.7, 0] },
  { t: 11.2, pos: [SX + 0.4, 1.75, 5.8], look: [SX + 0.4, 1.65, 0.5] },
  { t: 11.85, pos: [SX + 0.2, 1.5, 7.2], look: [SX + 0.2, 1.4, 0] },
  // PIZARRON
  { t: c[5], pos: [BX, 1.95, 8.2], look: [BX, 1.85, 0], cut: true },
  { t: 13.3, pos: [BX, 1.85, 5.6], look: [BX, 1.8, 0] },
  { t: 14.2, pos: [BX - 0.58, 1.95, 4.4], look: [BX - 0.58, 1.9, 0] },
  { t: c[6], pos: [BX, 1.9, 7.6], look: [BX, 1.85, 0] },
  { t: 15.9, pos: [BX - 0.7, 2.2, 4.8], look: [BX - 0.7, 2.15, 0] },
  { t: 16.8, pos: [BX + 0.7, 2.2, 4.8], look: [BX + 0.7, 2.15, 0] },
  { t: otraT, pos: [BX, 0.9, 6.8], look: [BX, 1.95, 0] },
  { t: 18.3, pos: [BX + 0.75, 2.15, 4.6], look: [BX + 0.75, 2.1, 0] },
  // MAR 2
  { t: c[7], pos: [MX + 0.3, 2.2, 9.4], look: [MX + 0.3, 2.1, 0], cut: true },
  { t: 20.2, pos: [MX + 0.4, 2.3, 6.6], look: [MX + 0.4, 2.2, 0.8] },
  { t: 21.1, pos: [MX + 0.4, 2.3, 6.6], look: [MX + 0.4, 2.2, 0.5] },
  { t: 21.9, pos: [MX + 0.3, 2.1, 9.4], look: [MX + 0.3, 2.1, 0] },
  { t: 22.6, pos: [MX + 0.3, 2.1, 8.0], look: [MX + 0.3, 2.1, 0] },
  { t: 23.3, pos: [MX + 0.3, 0.8, 8.2], look: [MX + 0.2, 2.6, 0] },
  { t: c[8], pos: [MX + 0.2, 2.1, 8.2], look: [MX + 0.2, 2.0, 0] },
  { t: 24.7, pos: [MX + 0.4, 2.2, 6.6], look: [MX + 0.4, 2.1, 0.6] },
  // PILETA
  { t: c[9], pos: [PLX + 0.8, 2.6, 9.0], look: [PLX + 0.8, 2.5, 0], cut: true },
  { t: 26.6, pos: [PLX + 2.1, 3.3, 4.8], look: [PLX + 2.1, 3.2, 0] },
  { t: 27.45, pos: [PLX + 0.0, 1.55, 5.0], look: [PLX + 0.0, 1.45, 0.5] },
  { t: quinceT - 0.1, pos: [PLX + 0.3, 3.7, 6.5], look: [PLX + 0.3, 4.2, -2] },
  { t: 29.2, pos: [PLX + 0.8, 2.5, 9.0], look: [PLX + 0.8, 2.4, 0] },
  { t: cansarT - 0.1, pos: [PLX + 2.1, 3.3, 4.8], look: [PLX + 2.1, 3.2, 0] },
  { t: 30.2, pos: [PLX + 0.0, 1.55, 5.0], look: [PLX + 0.0, 1.45, 0.5] },
  // LAGUNA
  { t: c[10], pos: [DX + 0.1, 2.0, 7.2], look: [DX + 0.1, 1.8, 0], cut: true },
  { t: 31.6, pos: [DX + 0.3, 1.95, 5.5], look: [DX + 0.3, 1.85, 0.4] },
  { t: 32.3, pos: [DX + 0.1, 2.0, 7.0], look: [DX + 0.1, 1.85, 0] },
  // MAR 3
  { t: c[11], pos: GEN, look: GL, cut: true },
  { t: 34.0, pos: [MX + 0.4, 2.2, 6.6], look: [MX + 0.4, 2.1, 0.6] },
  { t: 34.9, pos: [MX + 0.3, 0.8, 8.0], look: [MX + 0.2, 2.6, 0] },
  { t: 35.8, pos: [MX + 0.4, 2.3, 6.4], look: [MX + 0.4, 2.2, 0.5] },
]);

// ---------- carteles ----------
const tg = o => { const r = tag(o); r.el.style.fontSize = Math.min(76, Math.floor(1000 / (o.text.length * 0.72))) + 'px'; return r; };
tg({ text: 'Duerme nadando', big: true, off: BIG, from: -0.4, to: 2.3 });
tg({ text: '¿Y si se duerme?', big: true, off: BIG, from: c[1] + 0.1, to: 3.95 });
tg({ text: '¡Se ahogaría!', big: true, off: BIG, from: 3.98, to: c[2] - 0.05 });
tg({ text: 'Respirar: voluntario', big: true, off: BIG, from: c[2] + 0.1, to: c[3] - 0.3 });
tg({ text: 'Sube a respirar', big: true, off: BIG, from: c[3] - 0.25, to: siempreT - 0.05 });
tg({ text: '¡Siempre!', big: true, off: BIG, from: siempreT - 0.05, to: c[4] - 0.05 });
tg({ text: '¿Cómo duerme?', big: true, off: BIG, from: c[4] + 0.1, to: c[5] - 0.05 });
tg({ text: 'En su cabeza', big: true, off: BIG, from: c[5] + 0.1, to: IMPACT - 0.45 });
tg({ text: 'Medio cerebro dormido', big: true, off: BIG, from: IMPACT - 0.02, to: otraT - 0.1 });
tg({ text: 'Otra mitad: despierta', big: true, off: BIG, from: otraT - 0.05, to: c[7] - 0.05 });
tg({ text: 'Ojo cerrado', big: true, off: BIG, from: c[7] + 0.05, to: vigilaT - 0.1 });
tg({ text: 'El otro vigila', big: true, off: BIG, from: vigilaT - 0.1, to: c[8] - 0.05 });
tg({ text: 'Cambian de lado', big: true, off: BIG, from: c[8] + 0.05, to: c[9] - 0.05 });
tg({ text: 'Experimento', big: true, off: BIG, from: c[9] + 0.05, to: quinceT - 0.15 });
tg({ text: '15 días seguidos', big: true, off: BIG, from: quinceT - 0.1, to: c[10] - 0.05 });
tg({ text: 'Aves y lobos marinos', big: true, off: BIG, from: c[10] + 0.05, to: c[11] - 0.05 });
tg({ text: 'Nunca del todo dormido', big: true, off: BIG, from: c[11] + 0.05, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.45);
sfx(ahogaT, 'thud', 0.5); sfx(5.0, 'puff', 0.5); sfx(c[3] + 0.02, 'tap', 0.5);
sfx(9.35, 'splash', 0.5); sfx(10.3, 'splash', 0.5); sfx(c[4] + 0.2, 'pop', 0.4);
sfx(IMPACT, 'riser_to', 1); sfx(IMPACT, 'boom', 0.6);
sfx(mitadT, 'tap', 0.5); sfx(otraT, 'pop', 0.5);
sfx(cierraT, 'pop', 0.45); sfx(peligroT, 'thud', 0.55); sfx(cambianT, 'whoosh', 0.5);
for (const tt of [27.0, 27.9, 28.8, 29.7]) sfx(tt, 'tap', 0.4);
sfx(cansarT + 0.15, 'puff', 0.4); sfx(c[11] + 0.02, 'boom', 0.4);

k.follow(t => t < c[2] ? V(MX, 1.4, 0) : t < c[5] ? V(SX, 1.8, 0) : t < c[7] ? V(BX, 1.8, 0) : t < c[9] ? V(MX, 1.5, 0) : t < c[10] ? V(PLX, 2.0, 0) : t < c[11] ? V(DX, 1.5, 0) : V(MX, 1.4, 0));
k.run(t => {
  seaweeds.forEach((w, wi) => w.segs.forEach((m, i) => { m.position.x = w.x + 0.05 * (i + 1) * Math.sin(t * 1.3 + wi + i * 0.4); }));
  rays.forEach((m, i) => { m.position.x = m.userData.cx + m.userData.x0 + 0.5 * Math.sin(t * 0.25 + i * 1.7); });
  const inS = t >= c[2] && t < c[5];
  swimFish(t, inS ? SX : MX, inS ? 1.6 : 99); moveBubbles(t, inS ? SX : MX, inS ? 1.6 : 6.5); moveFoam(t);
  poseDolphin(t); poseShark(t); poseBrain(t); posePool(t); poseDuck(t);
});
