// Episodio: la joroba del camello no guarda agua, guarda grasa (canal En 60 Segundos).
// Decorados uno al lado del otro en x: DESIERTO con dunas (0 a 12: la joroba en corte, el hambre que la tumba,
// los diez días y el espejismo), VASO SANGUÍNEO por dentro (80: glóbulos rojos ovalados) y OASIS (120: toma cien
// litros en diez minutos y el remate). El camello (dromedario) está armado acá con primitivas.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { picture, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('camellos', { sky: [[0, '#4fa6e6'], [0.55, '#bfe3f2'], [1, '#ffe2a6']] });
const { scene, c: cs, at, END, sfx, tag, BIG } = k;
// Orden de frases nuevo: 0 hook, 1 hambre/cae, 2 'no es su mayor truco', 3 grasa, 4 ¿y el agua?, 5 diez días, 6 glóbulos, 7 oasis, 8 cierre.
// `c` conserva los índices de la versión anterior (c[1] grasa, c[2] hambre, c[3] ¿y el agua?, c[4] días, c[5] glóbulos, c[6] oasis, c[7] cierre).
const c = [cs[0], cs[3], cs[1], cs[4], cs[5], cs[6], cs[7], cs[8]];
const DX = 0, VX = 80, OX = 120;
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const v3 = () => new THREE.Vector3();

// ---------- tiempos ----------
const noT = at('no'), aguaT = at('agua'), grasaT = at('grasa');
const reservaT = at('reserva', c[1]), kilosT = at('treinta', c[1]), quemaT = at('quema', c[1]), energiaT = at('energ', c[1]), comidaT = at('encuentra', c[1]);
const hambreT = at('hambre', c[2]), desinflaT = at('desinfla', c[2]), ablandaT = at('ablanda', c[2]), caeT = at('cae', c[2]);
const yaguaT = c[3], trucosT = at('increible', c[3]);
const diezT = at('diez', c[4]), diasT = at('dias', c[4]), calorT = at('calor', c[4]), terribleT = at('terrible', c[4]);
const globT = at('globulos', c[5]), ovalT = at('ovalados', c[5]), circT = at('circulando', c[5]), falteT = at('falte', c[5]), hinchanT = at('hinchan', c[5]), romperT = at('romperse', c[5]), tomar2T = at('tomar', c[5]);
const oasisT = at('oasis', c[6]), tomaT = at('toma', c[6]), cienT = at('cien', c[6]), litrosT = at('litros', c[6]), minT = at('diez', c[6]);
const oseaT = c[7], jorobaT = at('joroba', c[7]), despensaT = at('despensa', c[7]), tanqueT = at('tanque', c[7]), sangreT = at('sangre', c[7]);
const v1 = at('y', cs[1]), v7 = at('y', cs[7]);      // donde arranca la voz tras el silencio de cada impacto
const FLOP = caeT + 0.05;                 // la joroba termina de caerse
const DRINK0 = tomaT - 0.25;              // baja el cuello al agua

// ---------- piezas ----------
function ell(parent, color, a, b, cc, x, y, z, w = 0.018, geo = null) {
  const m = new THREE.Mesh(geo || new THREE.SphereGeometry(1, 26, 18), color.isMaterial ? color : flat(color));
  m.scale.set(a, b, cc); m.position.set(x, y, z); m.castShadow = true;
  if (w) { const h = new THREE.Mesh(m.geometry, HULL); h.scale.set((a + w) / a, (b + w) / b, (cc + w) / cc); m.add(h); }
  parent.add(m); return m;
}
const Yax = new THREE.Vector3(0, 1, 0);
function rod(parent, a, b, r, color, w = 0.016, r2 = r) {
  const d = v3().subVectors(b, a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, len, 14), color.isMaterial ? color : flat(color));
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.castShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r2 + w, r + w, len + w, 14), HULL));
  parent.add(m); return m;
}
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const sandTex = (rx, ry, seed = 3) => canvasTex(512, 512, (g, W, H) => {
  const r = rng(seed); g.fillStyle = '#efcb8a'; g.fillRect(0, 0, W, H);
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const y = r() * H, x = r() * W, L = 60 + r() * 120; g.strokeStyle = i % 2 ? '#e0b46e' : '#f7dca6'; g.lineWidth = 5;
    for (const dx of [-W, 0, W]) { g.beginPath(); g.moveTo(x + dx - L / 2, y); g.quadraticCurveTo(x + dx, y - 14, x + dx + L / 2, y); g.stroke(); } }
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? '#d9a95f' : '#fbe7bd'; g.fillRect(r() * W, r() * H, 3, 3); }
}, rx, ry);
/** Contador dibujado en canvas (cartel con título y número grande). */
function counter(title, color, w = 0.9, h = 0.7) {
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 250; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  let last = null;
  const draw = txt => { if (txt === last) return; last = txt; const g = cv.getContext('2d'); g.fillStyle = '#1e1428'; g.fillRect(0, 0, 320, 250); g.fillStyle = '#ffffff'; g.fillRect(12, 12, 296, 226); g.fillStyle = color; g.fillRect(12, 12, 296, 64);
    g.fillStyle = '#ffffff'; g.font = '800 42px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, 160, 46); g.fillStyle = '#1e1428'; g.font = '800 118px Montserrat'; g.fillText(txt, 160, 162); tx.needsUpdate = true; };
  draw('0');
  const grp = new THREE.Group(); scene.add(grp);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 250 / 250), new THREE.MeshBasicMaterial({ map: tx })); grp.add(m);
  return { grp, draw };
}

// =====================================================================================
// EL CAMELLO (dromedario): mira hacia +x. Joroba en dos mitades (la de adelante se levanta como una tapa
// y deja ver el corte con las bolitas de grasa), pestañas largas, labios caídos, patas largas con rodilla.
// =====================================================================================
const TAN = 0xdca463, TAN_D = 0xbf8546, TAN_L = 0xf1cf98, LIP = 0xe9bc8c;
const fatTex = canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#c8644a'; g.fillRect(0, 0, W, H);                                // piel (borde del corte)
  g.fillStyle = '#ffe9a8'; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.46, H * 0.46, 0, 0, 7); g.fill();
  const r = rng(9);
  for (let i = 0; i < 70; i++) { const a = r() * PI * 2, d = Math.sqrt(r()) * 0.4, x = W / 2 + Math.cos(a) * d * W, y = H / 2 + Math.sin(a) * d * H, rr = 16 + r() * 22;
    g.fillStyle = r() < 0.5 ? '#ffd96a' : '#ffe48a'; g.strokeStyle = '#d9a640'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(x - rr * 0.3, y - rr * 0.3, rr * 0.25, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.488, H * 0.488, 0, 0, 7); g.stroke();
});
function makeCamel({ s = 1, packs = false, face = true } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const bod = new THREE.Group(); root.add(bod);
  ell(bod, TAN, 0.8, 0.42, 0.4, 0, 1.52, 0, 0.026);                                  // torso
  ell(bod, TAN_L, 0.26, 0.2, 0.26, 0.52, 1.45, 0.1, 0);                             // pecho claro
  // joroba
  const humpG = new THREE.Group(); humpG.position.set(-0.08, 1.84, 0); bod.add(humpG);
  const humpS = new THREE.Group(); humpG.add(humpS);
  const HB = [0.46, 0.5, 0.33];
  const backH = ell(humpS, flat(TAN, { side: THREE.DoubleSide }), ...HB, 0, 0, 0, 0.026, new THREE.SphereGeometry(1, 28, 18, PI, PI));
  const lid = new THREE.Group(); humpS.add(lid);
  const lidM = ell(lid, flat(TAN, { side: THREE.DoubleSide }), ...HB, 0, 0, 0, 0.026, new THREE.SphereGeometry(1, 28, 18, 0, PI));
  ell(lid, TAN_D, 0.16, 0.06, 0.1, -0.05, 0.47, 0.1, 0.012);                         // pelito de arriba
  const cutFace = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ map: fatTex })); cutFace.scale.set(HB[0], HB[1], 1); cutFace.position.z = 0.002; humpS.add(cutFace);
  const fatBalls = [];
  { const r = rng(4); for (let i = 0; i < 13; i++) { const a = 0.15 + r() * (PI - 0.3), d = 0.18 + r() * 0.62, rr = 0.045 + r() * 0.035;
    const b = ell(humpS, i % 3 ? 0xffd75e : 0xffe896, rr, rr, rr * 0.7, Math.cos(a) * d * HB[0] * 0.85, Math.sin(a) * d * HB[1] * 0.85 + 0.03, 0.02, 0.01);
    b.userData.p0 = b.position.clone(); b.userData.r = rr; fatBalls.push(b); } }
  // cuello y cabeza
  const neckG = new THREE.Group(); neckG.position.set(0.6, 1.62, 0); bod.add(neckG);
  [[0.06, 0.08, 0.17], [0.17, 0.3, 0.155], [0.26, 0.52, 0.14], [0.31, 0.74, 0.13], [0.33, 0.9, 0.125]].forEach(([x, y, r]) => ell(neckG, TAN, r * 1.05, r * 1.25, r, x, y, 0, 0.022));
  const gulps = [0, 1].map(() => { const m = ell(neckG, TAN, 0.09, 0.09, 0.09, 0, 0, 0.07, 0.014); m.visible = false; return m; });
  const headG = new THREE.Group(); headG.position.set(0.36, 1.02, 0); neckG.add(headG);
  ell(headG, TAN, 0.2, 0.17, 0.165, 0, 0, 0, 0.022);                                // cráneo
  ell(headG, TAN, 0.2, 0.125, 0.135, 0.2, -0.07, 0, 0.02);                          // hocico
  const lipU = ell(headG, LIP, 0.075, 0.06, 0.12, 0.36, -0.09, 0, 0.016);           // labio de arriba (partido)
  k.plane(lipU, INK, 0.05, 0.9, 0.95, 0, 0).rotation.y = PI / 2;
  const lipL = ell(headG, LIP, 0.12, 0.055, 0.1, 0.31, -0.18, 0, 0.016);            // labio de abajo, caído
  for (const sd of [-1, 1]) { const n = ell(headG, 0x5a3a2a, 0.012, 0.03, 0.02, 0.38, -0.01, sd * 0.055, 0); n.rotation.y = sd * 0.5; }
  const ears = [-1, 1].map(sd => { const e = ell(headG, TAN_D, 0.035, 0.08, 0.03, -0.13, 0.16, sd * 0.1, 0.012); e.rotation.x = sd * 0.5; return e; });
  ell(headG, TAN_D, 0.1, 0.06, 0.09, -0.04, 0.16, 0, 0.012);                         // mechón
  { const halter = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.018, 8, 26), flat(0xc8443a)); halter.rotation.y = PI / 2; halter.scale.set(1, 0.95, 1.05); halter.position.set(0.16, -0.06, 0); headG.add(halter);
    for (const sd of [-1, 1]) { const st = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.016, 8, 24, PI), flat(0xc8443a)); st.rotation.set(0, sd * 0.25 + PI / 2, 0); st.position.set(-0.02, 0.0, 0); headG.add(st); }
    for (const sd of [-1, 1]) ell(headG, 0xffd23a, 0.03, 0.03, 0.03, 0.16, -0.06, sd * 0.15, 0.01); }
  // ojos con párpado caído y pestañas largas
  const eyes = [-1, 1].map(sd => {
    const dir = V(0.66, 0.3, sd * 0.69).normalize();
    const g = new THREE.Group(); g.position.set(dir.x * 0.17, 0.045 + dir.y * 0.08, dir.z * 0.155); g.quaternion.setFromUnitVectors(V(0, 0, 1), dir); headG.add(g);
    const round = new THREE.Group(); g.add(round);
    disc(round, 0.058, INK, 0, 0, 0, 0.066); disc(round, 0.047, 0xffffff, 0, 0, 0.001, 0.055);
    const pupil = disc(round, 0.026, INK, 0.004, -0.004, 0.002, 0.03); const sh = disc(round, 0.009, 0xffffff, 0.014, 0.012, 0.003);
    // párpado: medio disco que cuelga desde arriba del ojo (se escala en y), con su línea y las pestañas
    const lidP = new THREE.Group(); lidP.position.set(0, 0.066, 0.004); round.add(lidP);
    const lidD = new THREE.Mesh(new THREE.CircleGeometry(0.066, 20, PI, PI), basic(TAN_D)); lidP.add(lidD);
    const lidLine = new THREE.Mesh(new THREE.PlaneGeometry(0.135, 0.016), INK); lidLine.position.z = 0.001; lidP.add(lidLine);
    const lashes = new THREE.Group(); lidP.add(lashes); lashes.position.z = 0.002;
    for (let i = 0; i < 4; i++) { const xx = (-0.045 + i * 0.03) * sd; const l = new THREE.Mesh(new THREE.PlaneGeometry(0.011, 0.07), INK); l.geometry.translate(0, 0.035, 0); l.position.set(xx, 0, 0); l.rotation.z = -xx * 9 - sd * 0.25; lashes.add(l); }
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.011, 6, 16, PI), INK); g.add(arc); arc.position.y = -0.01;
    const lashA = lashes.clone(); arc.add(lashA); lashA.position.set(0, 0.03, 0);
    const dash = disc(g, 0.05, INK, 0, 0, 0, 0.014);
    return { g, round, pupil, lidP, lidD, lidLine, lashes, arc, dash, sd };
  });
  // boca (al frente del hocico, entre los labios)
  const mouth = new THREE.Group(); mouth.position.set(0.415, -0.14, 0); mouth.rotation.y = PI / 2; headG.add(mouth);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 6, 16, PI), INK); smile.rotation.z = PI; smile.position.y = 0.02; mouth.add(smile);
  const frown = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.011, 6, 16, PI), INK); frown.position.y = -0.02; mouth.add(frown);
  const oh = new THREE.Group(); mouth.add(oh); disc(oh, 0.035, INK, 0, 0, 0, 0.042); disc(oh, 0.025, 0x4f1626, 0, -0.002, 0.001, 0.031);
  const cheeks = [-1, 1].map(sd => { const ch = disc(headG, 0.035, new THREE.MeshBasicMaterial({ color: 0xff7a6a, transparent: true, opacity: 0.45 }), 0.2, -0.05, sd * 0.14, 0.024); ch.rotation.y = sd * 1.0; return ch; });
  // patas: dos segmentos, rodilla y pata ancha
  const legs = [[0.5, 1], [0.5, -1], [-0.52, 1], [-0.52, -1]].map(([x, sd], i) => {
    const g = new THREE.Group(); g.position.set(x, 1.34, sd * 0.2); bod.add(g);
    ell(g, TAN, 0.11, 0.33, 0.1, 0, -0.26, 0, 0.018);
    const knee = new THREE.Group(); knee.position.y = -0.58; g.add(knee);
    ell(knee, TAN_D, 0.06, 0.06, 0.06, 0, 0, 0, 0.012);
    rod(knee, V(0, 0, 0), V(0, -0.66, 0), 0.045, TAN, 0.014, 0.04);
    const foot = ell(knee, TAN_D, 0.11, 0.045, 0.1, 0.03, -0.69, 0, 0.014);
    return { g, knee, front: x > 0, sd };
  });
  const tail = new THREE.Group(); tail.position.set(-0.78, 1.62, 0); bod.add(tail);
  rod(tail, V(0, 0, 0), V(-0.06, -0.5, 0), 0.022, TAN, 0.01); ell(tail, 0x6b4a2a, 0.04, 0.09, 0.04, -0.07, -0.56, 0, 0.01);
  // carga de caravana: manta y bolsas a los costados de la joroba
  if (packs) { const r = rng(packs | 0);
    const col = [0xc8443a, 0x3b82c4, 0x3f8f6b, 0xe0a030][(packs | 0) % 4];
    ell(humpS, col, 0.5, 0.2, 0.36, 0, 0.05, 0, 0.018);
    for (const sd of [-1, 1]) block(bod, [0x9a6638, 0xb07a44][sd > 0 ? 0 : 1], -0.35, 0.15, 1.42, 1.78, sd * 0.42, sd * 0.56, 0.018); }
  const VEIN = new THREE.Group(); bod.add(VEIN); VEIN.visible = false;               // venas del remate (por delante del torso)
  { const vm = new THREE.MeshBasicMaterial({ color: 0xe0302a }); const pts = [[0.55, 1.62], [0.25, 1.5], [-0.1, 1.55], [-0.45, 1.45], [-0.6, 1.55]];
    for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1]; const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(dx, dy) + 0.04, 0.045), vm); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.405); m.rotation.z = Math.atan2(dy, dx); VEIN.add(m); }
    for (const [x0, y0, x1, y1] of [[0.25, 1.5, 0.35, 1.3], [-0.1, 1.55, -0.2, 1.35], [-0.45, 1.45, -0.4, 1.28], [0.25, 1.5, 0.15, 1.72]]) { const dx = x1 - x0, dy = y1 - y0; const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(dx, dy), 0.03), vm); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0.39); m.rotation.z = Math.atan2(dy, dx); VEIN.add(m); }
    VEIN.userData.dots = Array.from({ length: 7 }, () => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.028, 12), basic(0x6fd0ff)); d.position.z = 0.41; VEIN.add(d); return d; });
    VEIN.userData.pts = pts; }
  const T0 = v3();
  const C = {
    root, bod, humpG, humpS, headG, neckG, VEIN, s,
    humpTop: (out = v3()) => humpS.localToWorld(out.set(0, 0.45, 0.1)),
    head: (out = v3()) => headG.localToWorld(out.set(0.1, 0.05, 0)),
    mouthPos: (out = v3()) => headG.localToWorld(out.set(0.38, -0.16, 0)),
    pose({ t = 0, x = 0, y = 0, z = 0, ry = 0, sc = 1, walk = 0, phase = 0, squash = 1, hump = 1, flop = 0, wob = 0, cut = 0, neck = 0, yaw = 0, pitch = 0, tiltH = 0,
           mood = 'neutral', blink = 0, chew = 0, gulp = -1, belly = 1, veins = 0, bow = 0 }) {
      root.visible = sc > 0.01; root.position.set(x, y, z); root.rotation.y = ry;
      const sq = Math.max(0.5, squash); root.scale.set(s * sc / Math.sqrt(sq), s * sc * sq, s * sc / Math.sqrt(sq));
      const ph = phase * PI * 2;
      bod.position.y = 0.03 * Math.abs(Math.sin(ph)) * walk - 0.12 * bow; bod.rotation.z = 0.025 * Math.sin(ph) * walk - 0.14 * bow; bod.rotation.x = 0.03 * Math.sin(ph) * walk;   // el paso del camello: se hamaca de costado
      bod.children[0].scale.set(0.8, 0.42 * belly, 0.4 * belly);
      // joroba: llena / desinflada / blanda / caída para el costado
      const hk = Math.max(hump, 0.25), w = wob * Math.sin(t * 16);
      humpS.scale.set(1 + 0.12 * w + 0.1 * (1 - hk), hk * (1 - 0.1 * w), 1 + 0.15 * (1 - hk));
      humpG.rotation.set(-1.2 * flop, 0, -0.15 * flop); humpG.position.set(-0.08, 1.84 - 0.14 * flop, -0.1 * flop);
      // corte: la tapa sube y se achica; se ven el corte y las bolitas
      const cu = clamp01(cut); lid.visible = cu < 0.98; lid.position.set(0.15 * cu, 0.9 * cu, 0.25 * cu); lid.rotation.set(-0.5 * cu, 0, -0.6 * cu); lid.scale.setScalar(Math.max(1 - cu, 0.001));
      cutFace.visible = fatBalls[0].visible = cu > 0.02; fatBalls.forEach((b, i) => { b.visible = cu > 0.02; b.scale.setScalar(b.userData.r * back(clamp01(cu * 1.4 - i * 0.03)) * (1 + 0.08 * Math.sin(t * 6 + i))); b.scale.z *= 0.7; });
      // cuello y cabeza
      neckG.rotation.z = neck + 0.03 * Math.sin(ph * 2) * walk; neckG.rotation.y = yaw * 0.35;
      headG.rotation.set(tiltH, yaw * 0.65, pitch - neck * 0.55 + 0.04 * Math.sin(t * 2.3));
      ears.forEach((e, i) => { e.rotation.z = 0.25 * Math.sin(t * 3 + i * 2) + (mood === 'worried' ? 0.5 : 0); });
      lipL.position.y = -0.18 - 0.025 * chew * (0.5 + 0.5 * Math.sin(t * 18)); lipL.position.x = 0.31 + 0.015 * chew * Math.sin(t * 9);
      const es = mood === 'surprised' ? 1.22 : 1, bl = clamp01(blink);
      eyes.forEach(e => {
        e.round.visible = mood !== 'happy' && mood !== 'effort'; e.arc.visible = mood === 'happy'; e.dash.visible = mood === 'effort';
        e.g.scale.set(es, es * (e.round.visible ? Math.max(1 - 0.9 * bl, 0.1) : 1), 1);
        const lidK = mood === 'surprised' ? 0.02 : mood === 'worried' ? 0.6 : mood === 'sly' ? 0.85 : 0.42;
        e.lidD.scale.y = lidK + 0.001; e.lidLine.position.y = -0.066 * lidK; e.lashes.position.y = e.lidLine.position.y;
        e.lidP.rotation.z = mood === 'worried' ? e.sd * 0.3 : 0;
      });
      smile.visible = mood === 'neutral' || mood === 'happy' || mood === 'sly'; frown.visible = mood === 'worried' || mood === 'effort'; oh.visible = mood === 'surprised';
      smile.scale.setScalar(mood === 'happy' ? 1.3 : 1);
      // patas: paso de "ambladura" (las dos del mismo lado juntas), como los camellos de verdad
      legs.forEach(L => { const p = ph + (L.sd > 0 ? 0 : PI); L.g.rotation.z = 0.42 * Math.sin(p) * walk + 0.14 * bow + (L.front ? -0.12 : 0.05) * bow; L.knee.rotation.z = (L.front ? 1 : -1) * 0.55 * Math.max(0, Math.sin(p + 1.2)) * walk * (L.front ? -1 : 1); });
      tail.rotation.z = 0.25 * Math.sin(t * 3.1) + 0.1; tail.rotation.x = 0.2 * Math.sin(t * 2.2);
      // tragos que suben por el cuello
      gulps.forEach((g, i) => { const u = gulp < 0 ? -1 : ((gulp + i * 0.5) % 1); g.visible = u >= 0; if (!g.visible) return; const yy = lerp(0.95, 0.05, u); g.position.set(lerp(0.33, 0.06, u), yy, 0.05); g.scale.setScalar(0.12 + 0.02 * Math.sin(PI * u)); });
      VEIN.visible = veins > 0.01;
      if (VEIN.visible) { VEIN.children.forEach(m => { if (m.material.color && m.geometry.type === 'PlaneGeometry') m.scale.set(Math.max(veins, 0.001), 1, 1); });
        const pts = VEIN.userData.pts; VEIN.userData.dots.forEach((d, i) => { const u = ((t * 0.5 + i / 7) % 1) * (pts.length - 1), j = Math.floor(u), f = u - j; d.position.set(lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f), 0.415); d.scale.setScalar(Math.max(veins, 0.001)); }); }
      root.updateMatrixWorld(true);
    },
  };
  return C;
}

// =====================================================================================
// DESIERTO (x = 0 .. 12): arena con ondas, dunas en capas, sol, arbustos secos, piedras, caravana al fondo
// =====================================================================================
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(70, 40), new THREE.MeshLambertMaterial({ map: sandTex(14, 8) })); g.rotation.x = -PI / 2; g.position.set(DX + 6, 0.001, -4); g.receiveShadow = true; scene.add(g); }
hills(scene, DX + 6, -26, [[-16, 9, 0xf2d49a], [-4, 11, 0xf6dcab], [9, 10, 0xf2d49a], [22, 9, 0xf6dcab]]);
hills(scene, DX + 6, -18, [[-12, 6, 0xe8bf7a], [0, 7.5, 0xedc887], [13, 6.5, 0xe8bf7a], [24, 6, 0xedc887]]);
const dunes = [], duneList = [];
/** Altura de la arena (las dunas son medias elipses) en (x, z). */
const duneY = (x, z, list = duneList) => list.reduce((m, [dx, dz, a, b, cc]) => Math.max(m, b * Math.sqrt(Math.max(0, 1 - ((x - dx) / a) ** 2 - ((z - dz) / cc) ** 2))), 0);
for (const [x, z, a, b, col] of [[-6, -9, 5, 2.2, 0xe3b26a], [3, -10, 6, 2.6, 0xe8bb76], [13, -9.5, 5.5, 2.3, 0xe3b26a], [21, -10, 5, 2.0, 0xe8bb76], [-3, -5.5, 2.6, 0.8, 0xeec58a], [9, -6, 3.2, 1.0, 0xeec58a], [17, -5.2, 2.4, 0.7, 0xeec58a]]) {
  const d = ell(scene, col, a, b, 2.2, DX + x, 0, z, 0.04); d.receiveShadow = true; dunes.push(d); duneList.push([DX + x, z, a, b, 2.2]);
}
// ondas de viento sobre las dunas de atrás
for (const [x, y, z, w] of [[-5.5, 1.6, -7.2, 2.5], [3.5, 2.0, -8.0, 3], [12.8, 1.7, -7.6, 2.6]]) for (let i = 0; i < 3; i++) k.plane(scene, 0xd9a55a, w - i * 0.6, 0.05, DX + x + i * 0.2, y - i * 0.45, z + 0.3 + i * 0.3);
const sunG = new THREE.Group(); scene.add(sunG);
{ const s = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), basic(0xffd23a)); sunG.add(s); const o = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), INK); o.position.z = -0.01; sunG.add(o);
  const face = new THREE.Group(); sunG.add(face); face.position.z = 0.02;
  sunG.userData.rays = Array.from({ length: 12 }, (_, i) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.6), basic(i % 2 ? 0xffb52a : 0xffd23a)); r.geometry.translate(0, 1.6, 0); r.rotation.z = i * PI / 6; sunG.add(r); return r; });
  const glow = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.35, depthWrite: false })); glow.position.z = -0.05; sunG.add(glow); sunG.userData.glow = glow; }
sunG.position.set(DX + 5.4, 9, -20);
for (const [x, y, s] of [[-4, 8.4, 1.1], [7.5, 9.6, 0.9], [13, 8.2, 1.2], [1, 10.8, 0.7]]) k.cloud(DX + x, y, -19, s);
k.birds([[DX + 2, 6.5, 0], [DX + 2.6, 7.1, 1.3], [DX + 9, 6.8, 7]], -12);
const shrubs = [];
function shrub(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  for (let i = 0; i < 7; i++) { const a = -1.1 + i * 0.36, l = 0.35 + (i % 3) * 0.12; const tip = V(Math.sin(a) * l, Math.cos(a) * l * 0.9 + 0.02, (i % 2 ? 0.05 : -0.05)); rod(g, V(0, 0, 0), tip, 0.018, 0x8a5a33, 0.01, 0.01);
    rod(g, tip.clone().multiplyScalar(0.6), tip.clone().multiplyScalar(0.6).add(V(Math.sin(a + 0.6) * 0.14, 0.12, 0)), 0.01, 0x8a5a33, 0.008, 0.006); }
  ell(g, 0xb08a60, 0.12, 0.05, 0.12, 0, 0.02, 0, 0.012);
  shrubs.push(g); return g;
}
shrub(DX - 2.6, -1.4, 1.1); shrub(DX + 5.8, -2.2, 1.2); shrub(DX + 9.5, -1.0, 0.9); shrub(DX - 4.5, 0.6, 0.8);
const bush = shrub(DX + 2.35, 0.3, 1.35);                       // el arbusto seco que olfatea
{ const r = rng(6); for (let i = 0; i < 18; i++) { const s = 0.08 + r() * 0.16; const x = DX - 6 + r() * 18, z = -2.8 + r() * 4.2; if (Math.abs(x - DX) < 1.2 && z > -0.8) continue; ell(scene, [0xb9896a, 0xa67a5c, 0xc9a07a][i % 3], s * 1.4, s * 0.8, s, x, s * 0.3, z, 0.016).receiveShadow = true; } }
// huesito de pescado no: calavera de vaca no (no aporta). Cartel de ruta con flechas para darle escala
{ const g = new THREE.Group(); g.position.set(DX - 3.6, 0, -1.6); scene.add(g); block(g, 0x8a5a33, -0.05, 0.05, 0, 1.5, 0.05, -0.05, 0.014);
  const s1 = k.sign('OASIS →', 0.9, 0.26, { bg: '#f7e3b0' }); s1.position.set(0.25, 1.3, 0.06); s1.rotation.z = -0.06; g.add(s1);
  const s2 = k.sign('← AGUA ???', 0.95, 0.24, { bg: '#f7e3b0' }); s2.position.set(-0.2, 1.0, 0.06); s2.rotation.z = 0.08; g.add(s2); }
// espejismo: un oasis azul que tiembla en el horizonte
const mirage = new THREE.Group(); mirage.position.set(DX + 4.6, 0.02, -3.6); scene.add(mirage);
{ const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0x7fd0f0, transparent: true, opacity: 0.75, depthWrite: false })); pool.scale.set(1.8, 0.35, 1); pool.position.y = 0.3; mirage.add(pool); mirage.userData.pool = pool;
  for (const sx of [-0.9, 0.7]) { const p = new THREE.Group(); p.position.set(sx, 0.3, -0.05); mirage.add(p); const trunk = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 1.6), new THREE.MeshBasicMaterial({ color: 0x8a6a4a, transparent: true, opacity: 0.6 })); trunk.position.y = 0.8; p.add(trunk);
    for (let i = 0; i < 5; i++) { const lf = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), new THREE.MeshBasicMaterial({ color: 0x4f9a45, transparent: true, opacity: 0.6 })); lf.scale.set(1, 0.22, 1); lf.position.set(Math.cos(i * 1.26) * 0.35, 1.6 + 0.08 * Math.sin(i * 2), 0); lf.rotation.z = i * 1.26; p.add(lf); } }
  mirage.userData.lines = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.04), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); m.position.set(0, 0.15 + i * 0.32, 0.05); mirage.add(m); return m; }); }
// ondas de calor y arena que vuela
const heat = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })); m.renderOrder = 4; scene.add(m); return m; });
const grains = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.018 + (i % 3) * 0.008, 6), basic(0xf9e2b0)); scene.add(m); return m; });
// caravana al fondo, sobre la duna
const caravan = [0, 1, 2, 3].map(i => makeCamel({ s: 0.36, packs: i + 1, face: true }));
// el protagonista
const cam = makeCamel({ s: 1 });
// vaso de agua tachado, sobre la joroba
const glass = new THREE.Group(); scene.add(glass);
{ const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.56, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); glass.add(cup);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.19, 0.4, 24), new THREE.MeshBasicMaterial({ color: 0x4fb0e6 })); water.position.y = -0.07; glass.add(water);
  k.stroke(glass, [[-0.25, 0.28], [-0.19, -0.28], [0.19, -0.28], [0.25, 0.28]], 0.035, false, 0.25);
  const top = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 6, 28), INK); top.rotation.x = PI / 2; top.position.y = 0.28; glass.add(top);
  disc(glass, 0.03, 0xffffff, -0.1, 0.05, 0.23); }
const xMark = k.glyph('X', '#e0302a', 1.0);
const qMark = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.5), q2 = k.glyph('?', '#ffd23a', 0.42);
const sparks = Array.from({ length: 8 }, () => k.glyph('✦', '#ffe14a', 0.24));
const fatSparks = Array.from({ length: 10 }, () => k.glyph('✦', '#ffd23a', 0.2));
const sweat = [0, 1, 2].map(() => { const m = ell(scene, 0x7cc4f0, 0.03, 0.045, 0.03, 0, 0, 0, 0.01); m.visible = false; return m; });
const growl = [0, 1, 2].map(() => k.glyph('~', '#ffffff', 0.3));
const puffA = k.puffs(5), puffB = k.puffs(4), puffC = k.puffs(4);
// tres tarjetas de "trucos"
const cards = [0, 1, 2].map(i => {
  const g = new THREE.Group(); scene.add(g);
  picture(g, 0.62, 0.62, 0, 0, 0, (cx, W, H) => {
    cx.fillStyle = '#1e1428'; cx.beginPath(); cx.roundRect(0, 0, W, H, 34); cx.fill(); cx.fillStyle = ['#fff1c4', '#ffd9d2', '#d6f0ff'][i]; cx.beginPath(); cx.roundRect(12, 12, W - 24, H - 24, 26); cx.fill();
    cx.lineWidth = 10; cx.strokeStyle = '#1e1428';
    if (i === 0) { cx.fillStyle = '#ffffff'; cx.fillRect(58, 70, 140, 130); cx.strokeRect(58, 70, 140, 130); cx.fillStyle = '#e0302a'; cx.fillRect(58, 70, 140, 38); cx.strokeRect(58, 70, 140, 38); cx.fillStyle = '#1e1428'; cx.font = '800 76px Montserrat'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('10', 128, 160); }
    if (i === 1) { cx.fillStyle = '#e0302a'; cx.beginPath(); cx.ellipse(128, 128, 82, 52, -0.3, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#ff7a6a'; cx.beginPath(); cx.ellipse(128, 128, 42, 22, -0.3, 0, 7); cx.fill(); }
    if (i === 2) { cx.fillStyle = '#4fb0e6'; cx.beginPath(); cx.moveTo(128, 46); cx.bezierCurveTo(170, 110, 196, 140, 190, 170); cx.bezierCurveTo(182, 220, 74, 220, 66, 170); cx.bezierCurveTo(60, 140, 86, 110, 128, 46); cx.fill(); cx.stroke(); cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(104, 160, 12, 0, 7); cx.fill(); }
  }, 256);
  return g;
});
// calendario de días
const cal = counter('DÍA', '#e0302a', 0.62, 0.48);

// =====================================================================================
// VASO SANGUÍNEO (x = 80): túnel rojo, glóbulos ovalados que pasan, gotas de agua que llegan
// =====================================================================================
const vesselBack = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshBasicMaterial({ map: canvasTex(512, 256, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6a1424'); gr.addColorStop(0.5, '#a3243a'); gr.addColorStop(1, '#6a1424'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const r = rng(2); g.strokeStyle = 'rgba(255,140,150,0.35)'; g.lineWidth = 4; for (let i = 0; i < 18; i++) { const y = r() * H, x = r() * W; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y - 20, x + 80, y + 20, x + 130, y - 5); g.stroke(); }
  g.fillStyle = 'rgba(255,200,200,0.18)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * W, r() * H, 3 + r() * 6, 0, 7); g.fill(); }
}, 3, 1) }));
vesselBack.position.set(VX, 2, -3); scene.add(vesselBack);
const wallMat = flat(0xc8384a), wallMatD = flat(0x9a2436);
const walls = [1, -1].map(sd => { const g = new THREE.Group(); scene.add(g);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 30, 32), wallMat); m.rotation.z = PI / 2; outlined(m, 0.03); g.add(m);
  for (let i = 0; i < 16; i++) { const b = ell(g, 0xe06070, 0.25, 0.08, 0.05, -14 + i * 1.9, -sd * 0.72, 0.62, 0); b.rotation.z = 0.2 * (i % 2 ? 1 : -1); }
  return g; });
const plasma = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8 + (i % 3) * 0.4, 0.03), new THREE.MeshBasicMaterial({ color: 0xffc0c8, transparent: true, opacity: 0.5, depthWrite: false })); scene.add(m); return m; });
function makeCell(face = false) {
  const g = new THREE.Group(); scene.add(g);
  const body = ell(g, 0xe0302a, 0.36, 0.22, 0.1, 0, 0, 0, 0.02);
  const dent = new THREE.Mesh(new THREE.CircleGeometry(1, 28), basic(0xb81f28)); dent.scale.set(0.2, 0.1, 1); dent.position.z = 0.101; g.add(dent);
  const shine = new THREE.Mesh(new THREE.CircleGeometry(1, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })); shine.scale.set(0.07, 0.03, 1); shine.position.set(-0.18, 0.1, 0.098); shine.rotation.z = 0.4; g.add(shine);
  let F = null;
  if (face) { F = new THREE.Group(); F.position.z = 0.104; g.add(F);
    const eyes = [-1, 1].map(sd => { const e = new THREE.Group(); e.position.set(sd * 0.085, 0.03, 0); F.add(e); disc(e, 0.045, INK, 0, 0, 0, 0.052); disc(e, 0.036, 0xffffff, 0, 0, 0.001, 0.043); disc(e, 0.019, INK, 0.004, -0.004, 0.002, 0.022); disc(e, 0.007, 0xffffff, 0.012, 0.01, 0.003); const arc = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.01, 6, 14, PI), INK); e.add(arc); return { e, arc }; });
    const sm = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 14, PI), INK); sm.rotation.z = PI; sm.position.y = -0.04; F.add(sm);
    const oh = disc(F, 0.024, INK, 0, -0.055, 0, 0.03);
    F.userData = { eyes, sm, oh }; }
  return { g, body, F };
}
const cells = Array.from({ length: 16 }, (_, i) => ({ ...makeCell(false), lane: [-0.95, -0.35, 0.3, 0.9][i % 4], z: -1.6 + (i % 3) * 0.5, off: i * 1.37, sp: 0.75 + (i % 4) * 0.12, rot: i * 0.7 }));
const hero = makeCell(true), hero2 = makeCell(true);
const drops = Array.from({ length: 12 }, (_, i) => { const g = new THREE.Group(); scene.add(g); const m = ell(g, 0x6fd0ff, 0.06, 0.085, 0.06, 0, 0, 0, 0.012); const tip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.09, 12), flat(0x6fd0ff)), 0.012); tip.position.y = 0.08; g.add(tip); disc(g, 0.015, 0xffffff, -0.02, 0.01, 0.065); return g; });
const okMark = k.glyph('✓', '#59c36a', 0.55), okMark2 = k.glyph('✓', '#59c36a', 0.45);
const cellSparks = Array.from({ length: 5 }, () => k.glyph('✦', '#fff1a8', 0.22));

// =====================================================================================
// OASIS (x = 120): laguna con palmeras, pasto, piedras, dunas atrás y la caravana que llega
// =====================================================================================
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshLambertMaterial({ map: sandTex(10, 7, 8) })); g.rotation.x = -PI / 2; g.position.set(OX, 0.001, -4); g.receiveShadow = true; scene.add(g); }
hills(scene, OX, -22, [[-12, 8, 0xf2d49a], [0, 10, 0xf6dcab], [12, 8, 0xf2d49a]]);
const oDunes = [];
for (const [x, z, a, b, col] of [[-7, -9, 5, 2.2, 0xe3b26a], [5, -10, 6, 2.6, 0xe8bb76], [-2, -6.5, 2.6, 0.8, 0xeec58a]]) { ell(scene, col, a, b, 2.2, OX + x, 0, z, 0.04).receiveShadow = true; oDunes.push([OX + x, z, a, b, 2.2]); }
for (const [x, y, s] of [[-4, 8.2, 1.1], [4, 9.2, 0.9], [9, 8, 1.0]]) k.cloud(OX + x, y, -18, s);
k.birds([[OX, 6.2, 1], [OX + 1, 6.8, 5]], -10);
const POND = V(OX + 1.25, 0, 0.55);
{ const grassRing = disc(scene, 1, 0x7fc24f, POND.x, 0.004, POND.z, 1); grassRing.scale.set(2.5, 1.55, 1); grassRing.rotation.x = -PI / 2;
  const bed = disc(scene, 1, 0x2f7fb0, POND.x, 0.008, POND.z); bed.scale.set(1.75, 1.05, 1); bed.rotation.x = -PI / 2;
  const r = rng(11); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, s = 0.1 + r() * 0.08; ell(scene, [0x9f9a8a, 0x8d8a9e, 0xb3ab98][i % 3], s * 1.3, s, s, POND.x + Math.cos(a) * 1.8, 0.06, POND.z + Math.sin(a) * 1.1, 0.014); }
  for (let i = 0; i < 16; i++) { const g = new THREE.Group(); const a = r() * PI * 2; g.position.set(POND.x + Math.cos(a) * (2.0 + r() * 0.5), 0, POND.z + Math.sin(a) * (1.25 + r() * 0.3)); scene.add(g); for (let j = 0; j < 3; j++) { const b = ell(g, [0x4f9a45, 0x63ad4e][j % 2], 0.025, 0.14 + r() * 0.06, 0.02, (j - 1) * 0.04, 0.12, 0, 0.01); b.rotation.z = (j - 1) * 0.35; } } }
const pondW = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0x7fd0f0, transparent: true, opacity: 0.72, depthWrite: false }));
pondW.rotation.x = -PI / 2; pondW.scale.set(1.75, 1.05, 1); pondW.position.set(POND.x, 0.05, POND.z); pondW.renderOrder = 3; scene.add(pondW);
const pondShine = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); m.rotation.x = -PI / 2; m.renderOrder = 4; scene.add(m); return m; });
const ripples = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.renderOrder = 4; scene.add(m); return m; });
const palms = [];
function palm(x, z, h = 3.0, lean = 0.15) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const pts = []; for (let i = 0; i <= 7; i++) { const u = i / 7; pts.push(V(lean * h * u * u, u * h, 0)); }
  for (let i = 0; i < 7; i++) { const seg = rod(g, pts[i], pts[i + 1], 0.12 - i * 0.008, i % 2 ? 0x9a6a3a : 0x8a5a33, 0.016, 0.11 - i * 0.008); }
  const top = new THREE.Group(); top.position.copy(pts[7]); g.add(top);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; const lf = new THREE.Group(); lf.rotation.y = a; top.add(lf);
    const leaf = ell(lf, i % 2 ? 0x3f8f45 : 0x4fa24e, 0.75, 0.07, 0.2, 0.62, -0.18, 0, 0.016); leaf.rotation.z = -0.45; }
  for (let i = 0; i < 4; i++) ell(top, 0x7a4b2a, 0.08, 0.1, 0.08, Math.cos(i * 1.6) * 0.12, -0.12, Math.sin(i * 1.6) * 0.12, 0.012);
  palms.push({ g, top }); return g;
}
palm(OX + 3.1, -0.6, 3.2, 0.12); palm(OX + 2.4, -1.4, 2.6, -0.18); palm(OX - 1.9, -1.6, 3.0, -0.15); palm(OX + 4.2, 0.7, 2.4, 0.2); palm(OX - 3.0, -0.4, 2.2, 0.1);
for (const [x, z] of [[-1.2, 1.2], [3.2, 1.8], [-2.4, 0.8], [0.4, -1.4]]) { const g = new THREE.Group(); g.position.set(OX + x, 0, z); scene.add(g); for (let j = 0; j < 5; j++) { const b = ell(g, [0x5fae4d, 0x6dbb58][j % 2], 0.03, 0.18, 0.025, (j - 2) * 0.05, 0.15, 0, 0.01); b.rotation.z = (j - 2) * 0.3; } }
const cam2 = makeCamel({ s: 1 });
const caravan2 = [0, 1, 2].map(i => makeCamel({ s: 0.4, packs: i + 2 }));
const liters = counter('LITROS', '#3b82c4', 0.95, 0.74);
const minutes = counter('MINUTOS', '#e0a030', 0.8, 0.62);
const splashDrops = Array.from({ length: 8 }, () => { const m = ell(scene, 0x9fe3ff, 0.035, 0.05, 0.035, 0, 0, 0, 0.01); m.visible = false; return m; });
const happySparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.26));
const heart = k.glyph('♥', '#e0302a', 0.4);

// =====================================================================================
// posar todo en el instante t
// =====================================================================================
const T = { a: v3(), b: v3(), h: v3(), hump: v3(), m: v3(), tmp: v3(), tmp2: v3() };
const HUMP0 = V(DX - 0.08, 2.1, 0.2);

function poseDesert(t) {
  const on = t < c[5] + 0.1;
  cam.root.visible = on; glass.visible = false; caravan.forEach(cv => { cv.root.visible = on; }); cards.forEach(g => { g.visible = false; }); cal.grp.visible = false;
  heat.forEach(m => { m.visible = on; }); grains.forEach(m => { m.visible = on; }); sweat.forEach(m => { m.visible = false; });
  if (!on) return;
  // recorrido: entra caminando un paso, se queda, camina hacia el arbusto (hambre), se queda sniffeando y más tarde sigue viaje
  let p;
  if (t < 0.9) p = { x: lerp(DX - 0.35, DX, prog(t, -0.2, 0.9)), walk: 1 - lin(t, 0.6, 0.9), phase: t * 0.95 };
  else if (t < cs[1] + 0.05) p = { x: DX, walk: 0, phase: 0 };
  else if (t < hambreT - 0.05) p = { x: lerp(DX, DX + 0.75, prog(t, cs[1] + 0.05, hambreT - 0.1)), walk: win(t, cs[1], hambreT, 0.15), phase: (t - cs[1]) * 0.9 };
  else if (t < c[3] + 1.3) p = { x: DX + 0.75, walk: 0, phase: 0 };
  else p = { x: lerp(DX + 0.75, DX + 3.6, lin(t, c[3] + 1.3, c[5] - 0.3)), walk: win(t, c[3] + 1.2, c[5] + 0.3, 0.2), phase: (t - c[3]) * 0.85 };
  const cutK = back(lin(t, -0.4, 0.25)) * (1 - prog(t, cs[1] + 0.2, cs[1] + 0.55));   // la joroba arranca abierta (cuadro 0)
  // joroba: llena -> se desinfla -> blanda -> cae; después se queda caída y flaca
  const hump = 1 - 0.55 * prog(t, desinflaT - 0.2, ablandaT);
  const wob = win(t, ablandaT - 0.1, caeT + 0.2, 0.1) + 0.3 * Math.exp(-4 * Math.max(t - FLOP, 0)) * (t > FLOP ? 1 : 0);
  const flop = t < caeT ? 0 : back(lin(t, caeT, FLOP + 0.25)) * 0.95;
  const sniff = win(t, hambreT - 0.2, ablandaT - 0.2, 0.25);
  const lookCam = win(t, c[3] - 0.1, c[4] + 0.1, 0.25);
  const yaw = -0.6 - 0.45 * lookCam - 0.25 * win(t, grasaT, cs[1] + 0.3, 0.2);
  const mood = moodAt(t, [[0, 'neutral'], [noT, 'surprised'], [grasaT + 0.2, 'happy'], [cs[1] + 0.2, 'neutral'], [hambreT, 'worried'], [caeT, 'surprised'], [FLOP + 0.5, 'worried'], [cs[2], 'sly'], [quemaT, 'neutral'], [comidaT, 'worried'], [yaguaT + 0.2, 'surprised'], [trucosT, 'sly'], [c[4], 'neutral'], [calorT, 'effort']]);
  cam.pose({ t, x: p.x, z: 0, walk: p.walk, phase: p.phase, squash: settle(t, 1.05, 0.06) * settle(t, FLOP, 0.08) * breathe(t), hump, flop, wob, cut: cutK,
    neck: -1.85 * sniff + 0.08 * hop(t, noT, 1) - 0.25 * win(t, calorT, c[5], 0.3), yaw: yaw + 0.3 * sniff, pitch: -0.2 * sniff + 0.15 * win(t, yaguaT, trucosT, 0.2),
    tiltH: 0.12 * Math.sin(t * 1.7) * lookCam, mood: mood.mix > 0.5 ? mood.mood2 : mood.mood, blink: blinkAt(t, 0.4), chew: sniff * 0.6 + 0.4 * win(t, 3.3, 5.0, 0.2) });
  cam.humpTop(T.hump); cam.head(T.h);
  // vaso de agua tachado sobre la joroba
  const gl = popIn(t, aguaT - 0.25, grasaT + 0.25);
  glass.visible = gl > 0.01; glass.scale.setScalar(Math.max(gl, 0.001)); glass.position.set(T.hump.x + 0.05, T.hump.y + 0.75 + 0.04 * Math.sin(t * 4), T.hump.z + 0.3); glass.rotation.z = 0.12 * Math.sin(t * 3);
  k.glyphAt(xMark, T.tmp.set(T.hump.x + 0.05, T.hump.y + 0.6, T.hump.z + 0.2), 0, 0, popIn(t, noT + 0.05, grasaT + 0.25), 0.08 * Math.sin(t * 8));
  // bolitas que salen como energía hacia las patas
  fatSparks.forEach((m, i) => { const u = ((t - quemaT) * 1.2 + i / 10) % 1; const onS = t > quemaT - 0.1 && t < comidaT + 0.2;
    cam.humpS.localToWorld(T.a.set(Math.cos(i * 1.9) * 0.2, 0.15, 0.1)); const leg = cam.bod.localToWorld(T.b.set(i % 2 ? 0.5 : -0.52, 0.45, 0.3));
    k.glyphAt(m, T.tmp.lerpVectors(T.a, leg, u), 0, 0.25 * Math.sin(PI * u), onS ? Math.sin(PI * u) : 0, t * 3 + i); });
  sparks.forEach((m, i) => { const kk = popIn(t, grasaT + 0.05, cs[1] + 0.3) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); k.glyphAt(m, T.hump, [-0.75, 0.8, -0.6, 0.7, -0.15, 0.25, -0.9, 0.95][i], [0.25, 0.3, 0.6, 0.55, 0.85, 0.85, -0.05, 0.0][i], Math.max(kk, 0), t * 1.5 + i); });
  k.glyphAt(qMark, T.h, 0.05, 0.55, popIn(t, hambreT + 0.05, ablandaT) + popIn(t, yaguaT, trucosT), 0.15 * Math.sin(t * 6));
  k.glyphAt(bang, T.h, 0.05, 0.55, popIn(t, caeT, cs[2] + 0.3), 0.12 * Math.sin(t * 7));
  growl.forEach((m, i) => { const u = (t * 1.2 + i / 3) % 1; cam.bod.localToWorld(T.a.set(0.1, 1.15, 0.45)); k.glyphAt(m, T.a, (i - 1) * 0.25, -0.1 - 0.3 * u, win(t, hambreT - 0.2, desinflaT + 0.2, 0.15) * Math.sin(PI * u), 0); });
  // sudor al final (calor terrible) y en el susto
  sweat.forEach((m, i) => { const onS = win(t, caeT, cs[2], 0.1) + win(t, calorT - 0.2, c[5], 0.1) > 0.5, u = (t * 1.5 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = onS; if (!onS) return; m.position.set(T.h.x + s * (0.2 + 0.1 * u), T.h.y + 0.2 - 0.4 * u * u, T.h.z + 0.25); m.scale.set(0.03 * (1 - u * 0.6), 0.045 * (1 - u * 0.6), 0.03); });
  // tres tarjetas de trucos
  cards.forEach((g, i) => { const s = popIn(t, trucosT + i * 0.12, c[4] + 0.3); g.visible = s > 0.01; g.scale.setScalar(Math.max(s, 0.001)); g.position.set(T.h.x - 0.62 + i * 0.62, T.h.y + 0.62 + 0.05 * Math.sin(t * 3 + i), T.h.z + 0.3); g.rotation.z = 0.08 * Math.sin(t * 2 + i * 2); });
  // calendario
  const csc = popIn(t, diezT - 0.4, c[5]); cal.grp.visible = csc > 0.01; cal.grp.scale.setScalar(Math.max(csc, 0.001));
  cal.grp.position.set(T.h.x + 0.85, T.h.y + 0.35 + 0.04 * Math.sin(t * 2.5), 0.5); cal.grp.rotation.z = 0.06 * Math.sin(t * 3);
  cal.draw(String(Math.max(1, Math.min(10, Math.round(1 + 9 * prog(t, diezT - 0.3, diasT + 0.5))))));
  // sol: cruza el cielo rápido mientras pasan los días; en "calor terrible" crece y se pone naranja
  const days = prog(t, diezT - 0.3, diasT + 0.5), hot = win(t, calorT - 0.2, c[5] + 0.2, 0.3);
  sunG.position.set(DX + 5.4 + 6 * Math.sin(PI * 2 * days * 3) * (days > 0 && days < 1 ? 1 : 0), 9 + 1.2 * Math.cos(PI * 2 * days * 3) * (days > 0 && days < 1 ? 1 : 0), -20);
  sunG.scale.setScalar(1 + 0.5 * hot + 0.04 * Math.sin(t * 5)); sunG.rotation.z = t * 0.3; sunG.userData.glow.material.opacity = 0.3 + 0.3 * hot;
  sunG.children[0].material.color.set(hot > 0.5 ? 0xffa42a : 0xffd23a);
  // espejismo
  const mi = win(t, at('incluso', c[4]) - 0.3, c[5] + 0.2, 0.3);
  mirage.visible = mi > 0.01; mirage.scale.set(1 + 0.04 * Math.sin(t * 9), Math.max(mi, 0.001) * (1 + 0.06 * Math.sin(t * 7)), 1);
  mirage.userData.lines.forEach((m, i) => { m.position.x = 0.25 * Math.sin(t * 4 + i); m.material.opacity = 0.35 + 0.3 * Math.sin(t * 6 + i); });
  // calor y arena
  heat.forEach((m, i) => { const u = (t * 0.45 + i / 9) % 1; m.position.set(p.x - 3 + (i * 0.71 % 1) * 7 + 0.15 * Math.sin(t * 5 + i), 0.15 + 2.4 * u, -1.5 + (i % 3) * 0.8); m.material.opacity = (0.25 + 0.35 * hot) * Math.sin(PI * u); m.scale.x = 1 + 0.4 * Math.sin(t * 6 + i); });
  grains.forEach((m, i) => { const u = (t * (0.35 + (i % 4) * 0.07) + i / 26) % 1; m.position.set(p.x - 5 + 10 * u, 0.06 + ((i * 0.37) % 1) * 0.9 + 0.08 * Math.sin(t * 4 + i), -1.6 + ((i * 0.61) % 1) * 3.2); });
  // caravana sobre la duna de atrás
  caravan.forEach((cv, i) => { const xx = DX - 3.5 + 0.4 * t - i * 1.0; cv.pose({ t, x: xx, y: duneY(xx, -9.0) - 0.04, z: -9.0, walk: 1, phase: t * 0.9 + i * 0.3, yaw: -0.2, mood: 'neutral', blink: blinkAt(t, i) }); });
  puffA(t, 0.9, p.x + 0.5, 0.2, 1, 0.08); puffB(t, FLOP, T.hump.x, 0.5, 1, 0.9); puffC(t, c[3] + 1.3, p.x - 0.5, 0.2, -1, 0.08);
  bush.rotation.z = 0.06 * Math.sin(t * 2.4) + 0.15 * win(t, comidaT, comidaT + 0.6, 0.1) * Math.sin(t * 20);
  shrubs.forEach((g, i) => { if (g !== bush) g.rotation.z = 0.05 * Math.sin(t * 1.8 + i); });
}

function poseVessel(t) {
  const on = t >= c[5] - 0.1 && t < c[6] + 0.1;
  vesselBack.visible = on; walls.forEach(w => { w.visible = on; }); plasma.forEach(m => { m.visible = on; }); cells.forEach(cl => { cl.g.visible = on; }); hero.g.visible = hero2.g.visible = on; drops.forEach(d => { d.visible = false; });
  if (!on) return;
  // poca agua: las paredes se acercan; al tomar, se abren y llegan las gotas
  const dry = win(t, circT - 0.3, hinchanT - 0.1, 0.4), swell = back(lin(t, hinchanT - 0.15, hinchanT + 0.4)) * (1 - prog(t, c[6] - 0.25, c[6]) * 0);
  const half = 1.95 - 0.65 * dry + 0.25 * swell;
  walls.forEach((w, i) => { const sd = i ? -1 : 1; w.position.set(VX, 1.7 + sd * (half + 0.9), -0.6); w.children[0].rotation.x = t * 0.2; });
  const flow = 1 - 0.35 * dry;
  plasma.forEach((m, i) => { const u = ((t * (0.6 + (i % 3) * 0.15) * flow + i * 0.37) % 1); m.position.set(VX - 6 + 12 * u, 1.7 + (((i * 0.53) % 1) - 0.5) * 2 * (half - 0.2), -1.2 + (i % 3) * 0.6); m.material.opacity = 0.45 * Math.sin(PI * u); });
  const sw = 1 + 0.45 * swell;
  cells.forEach((cl, i) => { const u = ((t * cl.sp * flow * 0.9 + cl.off) % 13); const x = VX - 6.5 + u; const lane = cl.lane * (half - 0.35) / 1.6;
    cl.g.position.set(x, 1.7 + lane + 0.08 * Math.sin(t * 2 + i), cl.z); cl.g.rotation.set(0.3 * Math.sin(t * 1.3 + i), 0.5 * Math.sin(t * 0.9 + cl.rot), 0.35 * Math.sin(t * 1.1 + cl.rot) + (dry > 0.5 ? 0 : 0));
    const sq = 1 - 0.12 * dry; cl.g.scale.set(sw * (1 + 0.05 * dry), sw * sq, sw * (1 + 0.3 * swell)); });
  // los dos glóbulos con cara (los de adelante)
  [[hero, 0, 0.4], [hero2, 1, -0.55]].forEach(([h, i, yy]) => {
    const x = VX - 1.2 + i * 1.9 + 0.35 * Math.sin(t * 0.8 + i) + (t - c[5]) * 0.12;
    h.g.position.set(x, 1.7 + yy * (half / 1.95) + 0.06 * Math.sin(t * 2.4 + i), 0.6);
    h.g.rotation.set(0.08 * Math.sin(t * 2), 0.15 * Math.sin(t * 1.3 + i), 0.12 * Math.sin(t * 1.6 + i));
    const wob = swell > 0.05 ? 1 + 0.06 * Math.sin(t * 14 + i) * (1 - prog(t, romperT, romperT + 0.8)) : 1;
    const s = (1 + 0.5 * swell) * popIn(t, c[5] - 0.2 + i * 0.15, END + 5);
    h.g.scale.set(s * wob * (1 + 0.05 * dry), s * (1 - 0.12 * dry) / wob, s * (1 + 0.4 * swell));
    const F = h.F.userData, happy = t > romperT;
    F.eyes.forEach(e => { e.e.children.forEach((m, j) => { if (j < 4) m.visible = !happy; }); e.arc.visible = happy; e.e.scale.setScalar(t > hinchanT - 0.1 && !happy ? 1.2 : 1); });
    F.sm.visible = !(t > hinchanT - 0.1 && !happy) && !(dry > 0.4 && !happy); F.oh.visible = !F.sm.visible;
    k.glyphAt([okMark, okMark2][i], h.g.position, 0.05, 0.42 * s, popIn(t, romperT + 0.05 + i * 0.12, c[6] + 0.3), 0.1 * Math.sin(t * 6));
  });
  // gotas de agua que llegan desde arriba y se meten en los glóbulos
  drops.forEach((d, i) => { const t0 = tomar2T - 0.85 + (i % 6) * 0.12 + Math.floor(i / 6) * 0.35, u = lin(t, t0, t0 + 0.7); if (u <= 0 || u >= 1) return; d.visible = true;
    const tgt = i % 2 ? hero.g.position : hero2.g.position; d.position.set(lerp(tgt.x + (i % 3 - 1) * 0.5, tgt.x, u), lerp(1.7 + half + 0.5, tgt.y, u * u), 0.7); d.scale.setScalar(1 - 0.5 * u); });
  cellSparks.forEach((m, i) => { const kk = popIn(t, romperT, c[6] + 0.2) * (0.5 + 0.5 * Math.sin(t * 9 + i * 1.7)); k.glyphAt(m, hero.g.position, [-0.6, 0.65, -0.3, 0.45, 0.0][i], [0.25, 0.3, -0.35, -0.3, 0.5][i], Math.max(kk, 0), t * 2 + i); });
}

function poseOasis(t) {
  const on = t >= c[6] - 0.1;
  cam2.root.visible = on; caravan2.forEach(cv => { cv.root.visible = on; }); liters.grp.visible = minutes.grp.visible = false; splashDrops.forEach(m => { m.visible = false; });
  pondShine.forEach(m => { m.visible = on; }); ripples.forEach(m => { m.visible = on; });
  if (!on) return;
  const arrive = oasisT + 0.35;
  const x = lerp(OX - 2.2, OX - 0.55, prog(t, c[6] - 0.2, arrive)), walk = win(t, c[6] - 0.3, arrive + 0.1, 0.15);
  const drink = back(lin(t, DRINK0, DRINK0 + 0.45)) * (1 - prog(t, oseaT - 0.1, oseaT + 0.35));
  const refill = back(lin(t, jorobaT - 0.1, jorobaT + 0.35));
  const veins = back(lin(t, tanqueT - 0.15, tanqueT + 0.3));
  const mood = moodAt(t, [[0, 'worried'], [oasisT - 0.1, 'surprised'], [arrive, 'happy'], [DRINK0 + 0.2, 'effort'], [oseaT + 0.1, 'happy'], [despensaT + 0.3, 'sly'], [tanqueT, 'happy']]);
  cam2.pose({ t, x, z: 0.1, walk, phase: (t - c[6]) * 1.0, squash: settle(t, arrive, 0.07) * settle(t, jorobaT + 0.3, 0.07) * breathe(t, 1), hump: lerp(0.45, 1, refill), flop: 0.95 * (1 - refill), wob: 0.4 * Math.exp(-3 * Math.max(t - jorobaT - 0.3, 0)) * (t > jorobaT ? 1 : 0),
    neck: -2.25 * drink + 0.1 * hop(t, oseaT + 0.1, 1), bow: drink, yaw: -0.85 * (1 - drink) + 0.1 * Math.sin(t * 1.4), pitch: -0.3 * drink, mood: mood.mix > 0.5 ? mood.mood2 : mood.mood, blink: blinkAt(t, 1.1),
    chew: 0, gulp: t > tomaT && t < oseaT - 0.1 ? (t * 2.6) % 1 : -1, belly: 1 + 0.07 * prog(t, tomaT, oseaT), veins });
  cam2.head(T.h); cam2.humpTop(T.hump); cam2.mouthPos(T.m);
  // laguna: brillos, ondas donde toma, el agua que baja un poquito
  pondW.position.y = 0.05 - 0.02 * prog(t, tomaT, oseaT); pondW.scale.set(1.75 - 0.08 * prog(t, tomaT, oseaT), 1.05 - 0.05 * prog(t, tomaT, oseaT), 1);
  pondShine.forEach((m, i) => { const u = ((t * 0.3 + i * 0.15) % 1); m.position.set(POND.x - 1.2 + ((i * 0.37) % 1) * 2.4, 0.06, POND.z - 0.6 + ((i * 0.61) % 1) * 1.2); m.material.opacity = 0.8 * Math.sin(PI * u); m.scale.x = 0.6 + u; });
  ripples.forEach((m, i) => { const u = ((t * (drink > 0.5 ? 1.4 : 0.6)) + i / 3) % 1; m.position.set(drink > 0.5 ? T.m.x : POND.x, 0.06, drink > 0.5 ? T.m.z : POND.z); m.scale.setScalar((drink > 0.5 ? 0.12 : 0.3) + 0.6 * u); m.material.opacity = 0.7 * (1 - u); });
  splashDrops.forEach((m, i) => { const u = (t * 1.6 + i / 8) % 1; const onS = drink > 0.6 && t < oseaT; m.visible = onS; if (!onS) return; m.position.set(T.m.x + Math.cos(i * 0.8) * 0.35 * u, 0.1 + 0.5 * u - 0.7 * u * u, T.m.z + Math.sin(i * 0.8) * 0.2 * u); });
  // contadores
  const ls = popIn(t, tomaT - 0.1, oseaT + 0.2);
  liters.grp.visible = ls > 0.01; liters.grp.scale.setScalar(Math.max(ls, 0.001) * (1 + 0.06 * settle(t, cienT + 0.6, 1) - 0.06)); liters.grp.position.set(OX + 0.9, 2.55 + 0.04 * Math.sin(t * 3), 0.5); liters.grp.rotation.z = 0.05 * Math.sin(t * 2.5);
  liters.draw(String(Math.round(100 * prog(t, tomaT - 0.05, minT + 0.1) ** 1.1)));
  const ms = popIn(t, litrosT, oseaT + 0.2);
  minutes.grp.visible = ms > 0.01; minutes.grp.scale.setScalar(Math.max(ms, 0.001)); minutes.grp.position.set(OX + 2.05, 1.9 + 0.04 * Math.sin(t * 3 + 1), 0.5); minutes.grp.rotation.z = -0.05 * Math.sin(t * 2.2);
  minutes.draw(String(Math.round(10 * prog(t, litrosT + 0.1, minT + 0.25))));
  happySparks.forEach((m, i) => { const kk = (popIn(t, oseaT + 0.1, jorobaT) + popIn(t, jorobaT + 0.2, END + 2)) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); k.glyphAt(m, T.hump, [-0.75, 0.8, -0.6, 0.7, -0.15, 0.25][i], [0.2, 0.25, 0.55, 0.5, 0.8, 0.8][i], Math.max(kk, 0), t * 1.5 + i); });
  k.glyphAt(heart, T.h, 0.1, 0.55, popIn(t, oseaT, jorobaT - 0.1), 0.12 * Math.sin(t * 6));
  k.glyphAt(q2, T.h, 0.05, 0.55, popIn(t, c[6] + 0.05, oasisT - 0.1), 0.12 * Math.sin(t * 6));
  caravan2.forEach((cv, i) => { const xx = OX - 3.2 + 0.4 * (t - c[6]) - i * 1.1; cv.pose({ t, x: xx, y: duneY(xx, -9.2, oDunes) - 0.04, z: -9.2, walk: 1, phase: t * 0.9 + i * 0.3, yaw: -0.2, blink: blinkAt(t, i) }); });
  palms.forEach((p, i) => { p.top.rotation.z = 0.05 * Math.sin(t * 1.6 + i); p.top.rotation.x = 0.04 * Math.sin(t * 1.2 + i * 2); });
}

// ---------- cámara ----------
k.shots([
  // Ritmo: general / cara / contrapicado / joroba / picado / caravana / de atrás, un cambio cada ~1,2 s
  { t: 0, pos: [0.2, 2.2, 8.8], look: [0.0, 2.0, 0] },
  { t: 0.9, pos: [1.0, 3.0, 3.4], look: [0.9, 3.0, 0] },
  { t: 1.7, pos: [0.9, 0.45, 6.4], look: [0.4, 2.7, 0] },
  { t: 2.3, pos: [-0.1, 2.5, 4.4], look: [-0.1, 2.3, 0] },
  { t: cs[1], pos: [-3.7, 2.3, -3.5], look: [-3.7, 2.2, -12] },
  { t: 4.3, pos: [2.2, 1.0, 3.4], look: [2.2, 0.8, 0] },
  { t: 5.1, pos: [0.7, 2.6, 4.8], look: [0.7, 2.1, 0] },
  { t: 5.95, pos: [1.8, 0.4, 6.4], look: [1.3, 2.2, 0] },
  { t: 6.55, pos: [1.4, 5.0, 6.2], look: [0.9, 1.8, 0] },
  { t: 7.3, pos: [-2.4, 2.0, 6.0], look: [0.9, 2.0, 0] },
  { t: cs[2], pos: [1.9, 3.0, 3.6], look: [1.9, 3.0, 0] },
  { t: 9.0, pos: [-1.3, 2.3, -3.5], look: [-1.3, 2.2, -12] },
  { t: cs[3], pos: [0.8, 2.5, 4.6], look: [0.8, 2.2, 0] },
  { t: reservaT + 0.05, pos: [1.6, 0.5, 5.8], look: [1.0, 2.3, 0] },
  { t: kilosT - 0.15, pos: [1.9, 2.4, 8.8], look: [1.1, 2.0, 0] },
  { t: quemaT - 0.3, pos: [1.1, 0.7, 4.2], look: [1.1, 0.9, 0] },
  { t: 13.0, pos: [-2.4, 2.0, 6.0], look: [1.0, 2.0, 0] },
  { t: 13.9, pos: [1.9, 4.6, 6.0], look: [1.2, 1.2, 0] },
  { t: 14.5, pos: [1.4, 2.7, 9.4], look: [1.2, 2.4, 0] },
  { t: cs[4] - 0.1, pos: [1.9, 3.0, 3.6], look: [1.9, 3.0, 0] },
  { t: 15.8, pos: [2.4, 0.5, 5.6], look: [1.7, 2.8, 0] },
  { t: 16.35, pos: [1.2, 2.3, -3.5], look: [1.2, 2.2, -12] },
  { t: trucosT - 0.1, pos: [2.0, 2.8, 9.0], look: [1.9, 2.8, 0] },
  { t: c[4] + 0.1, pos: [2.6, 3.0, 3.8], look: [2.6, 3.0, 0] },
  { t: 18.4, pos: [3.0, 0.5, 6.0], look: [2.2, 2.4, 0] },
  { t: 19.0, pos: [2.6, 2.3, -3.5], look: [2.6, 2.2, -12] },
  { t: 19.7, pos: [3.4, 2.4, 8.8], look: [3.2, 2.2, 0] },
  { t: 20.3, pos: [4.6, 3.0, 4.4], look: [4.6, 3.0, 0] },
  { t: c[5], pos: [VX, 1.7, 7.4], look: [VX, 1.7, 0], cut: true },
  { t: ovalT - 0.1, pos: [VX - 0.95, 2.1, 3.9], look: [VX - 0.95, 2.1, 0] },
  { t: circT - 0.1, pos: [VX + 0.2, 1.7, 6.6], look: [VX + 0.2, 1.7, 0] },
  { t: hinchanT - 0.15, pos: [VX + 0.3, 1.6, 4.3], look: [VX + 0.3, 1.5, 0] },
  { t: romperT + 0.3, pos: [VX - 0.25, 2.0, 4.6], look: [VX - 0.25, 2.0, 0] },
  { t: c[6], pos: [OX + 0.4, 2.4, 9.4], look: [OX + 0.4, 1.6, 0], cut: true },
  { t: oasisT, pos: [OX - 0.4, 2.1, 8.0], look: [OX - 0.4, 1.7, 0] },
  { t: tomaT - 0.1, pos: [OX + 0.8, 1.8, 6.2], look: [OX + 0.8, 1.5, 0] },
  { t: cienT - 0.05, pos: [OX + 0.9, 2.2, 4.4], look: [OX + 0.9, 2.1, 0] },
  { t: minT - 0.1, pos: [OX + 1.3, 1.7, 5.4], look: [OX + 1.3, 1.5, 0] },
  { t: oseaT + 0.05, pos: [OX - 0.1, 2.1, 6.2], look: [OX - 0.1, 1.85, 0] },
  { t: jorobaT - 0.1, pos: [OX - 0.3, 2.3, 5.6], look: [OX - 0.3, 2.1, 0] },
  { t: tanqueT - 0.2, pos: [OX - 0.1, 1.9, 6.6], look: [OX - 0.1, 1.7, 0] },
  { t: sangreT + 0.4, pos: [OX + 0.1, 2.0, 7.2], look: [OX + 0.1, 1.7, 0] },
]);

// ---------- carteles ----------
tag({ text: '¿Agua?', big: true, off: [540, 230], from: -0.3, to: grasaT - 0.1 });
tag({ text: '¡GRASA!', big: true, off: BIG, from: grasaT, to: cs[1] + 0.3 });
tag({ text: 'Grasa', at: () => T.hump, off: [-200, -60], from: reservaT, to: quemaT - 0.1 });
tag({ text: 'Hasta 36 kg', big: true, off: [540, 280], from: kilosT, to: quemaT });
tag({ text: 'Energía', big: true, off: [540, 250], from: energiaT - 0.1, to: comidaT });
tag({ text: 'Sin comida', at: () => bush.position, off: [60, -230], from: comidaT + 0.1, to: hambreT });
tag({ text: 'Hambre', big: true, off: BIG, from: hambreT - 0.1, to: desinflaT - 0.05 });
tag({ text: 'Se desinfla…', big: true, off: BIG, from: desinflaT - 0.05, to: caeT - 0.1 });

tag({ text: '¡Se cae!', big: true, off: BIG, from: caeT, to: cs[2] });
tag({ text: '¡Hay más!', big: true, off: BIG, from: cs[2] + 0.05, to: cs[3] - 0.05 });
tag({ text: '¿Y el agua?', big: true, off: BIG, from: yaguaT, to: trucosT - 0.1 });
tag({ text: 'Sus TRUCOS', big: true, off: [540, 250], from: trucosT - 0.3, to: c[4] + 0.5 });
tag({ text: '10 días', big: true, off: BIG, from: diezT, to: calorT - 0.1 });
tag({ text: 'Sin tomar', at: () => cal.grp.position, off: [0, 150], from: diasT, to: calorT - 0.1 });
tag({ text: 'Calor terrible', big: true, off: BIG, from: calorT - 0.05, to: c[5] });
tag({ text: 'Espejismo', at: () => mirage.position, off: [0, -260], from: at('incluso', c[4]) + 0.2, to: c[5] - 0.5 });
tag({ text: 'Glóbulos rojos', big: true, off: BIG, from: globT - 0.05, to: ovalT });
tag({ text: 'OVALADOS', big: true, off: BIG, from: ovalT, to: circT });
tag({ text: 'Poca agua', at: () => V(VX - 1.6, 3.2, 0.5), off: [0, -60], from: falteT - 0.3, to: hinchanT - 0.1 });
tag({ text: 'Siguen pasando', big: true, off: BIG, from: circT, to: hinchanT - 0.1 });
tag({ text: 'Se hinchan…', big: true, off: BIG, from: hinchanT - 0.05, to: romperT });
tag({ text: '¡Sin romperse!', big: true, off: BIG, from: romperT, to: c[6] });
tag({ text: 'Oasis', big: true, off: BIG, from: oasisT - 0.1, to: tomaT - 0.1 });
tag({ text: '100 litros', big: true, off: [540, 170], from: cienT, to: minT - 0.1 });
tag({ text: 'En 10 minutos', big: true, off: [540, 170], from: minT - 0.05, to: oseaT + 0.2 });
tag({ text: 'Despensa', at: () => T.hump, off: [-210, -120], from: despensaT - 0.1, to: END + 1 });
tag({ text: 'Tanque de agua: la SANGRE', big: false, at: () => cam2.bod.localToWorld(T.tmp2.set(0.1, 1.45, 0.4)), off: [60, 260], from: tanqueT, to: END + 1 });
tag({ text: 'Grasa, no agua', big: true, off: BIG, from: jorobaT, to: END + 1 });

// ---------- sonidos ----------
sfx(noT, 'pop', 0.6); sfx(v1 - 0.0, 'riser_to', 0.9); sfx(v1, 'boom', 0.45); sfx(grasaT - 0.1, 'riser_to', 1); sfx(grasaT, 'boom', 0.5); sfx(grasaT + 0.05, 'puff', 0.5);
sfx(quemaT, 'tap', 0.6);
sfx(caeT, 'riser_to', 0.8); sfx(FLOP, 'thud', 0.9);
sfx(trucosT, 'pop', 0.6); sfx(trucosT + 0.12, 'pop', 0.5); sfx(trucosT + 0.24, 'pop', 0.5);
for (let i = 0; i < 5; i++) sfx(diezT - 0.2 + i * 0.16, 'tap', 0.4);
sfx(calorT, 'hiss', 0.4);
sfx(hinchanT - 0.1, 'riser_to', 0.8); sfx(romperT, 'pop', 0.7);
sfx(v7, 'riser_to', 0.9); sfx(v7, 'boom', 0.4); sfx(tomaT, 'splash', 0.6);
sfx(minT, 'riser_to', 0.9); sfx(minT + 0.05, 'boom', 0.45);
sfx(jorobaT, 'pop', 0.8); sfx(tanqueT, 'tap', 0.6);

k.follow(t => t < c[5] ? T.hump : t < c[6] ? V(VX, 1.7, 0) : T.hump);
k.run(t => { poseDesert(t); poseVessel(t); poseOasis(t); });
