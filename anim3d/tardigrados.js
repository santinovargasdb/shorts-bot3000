// Episodio (En 60 Segundos): el tardígrado que sobrevivió al espacio (FOTON-M3, 2007).
// Tres decorados lado a lado en x: ESPACIO (0), MUSGO GIGANTE (80), LABORATORIO (40).
// El tardígrado es un bicho de caricatura hecho por código (4 segmentos + cabeza con cara + 8 patitas). Se "seca" (d = 1)
// y queda en una bolita dormida (tun); con una gota se desdobla. Todo lo chico (gotas, chispas, cristales) usa tamaños ABSOLUTOS.
//
// LISTA DE TOMAS (tiempos de out/tardigrados/timing.json)
// ESPACIO  0.0  general: el tardígrado flotando tranquilo con la Tierra atrás, el astronauta mirándolo asombrado (cuadro 0, cartel grande)
//          1.1  zoom de un tirón a la carita del tardígrado
//          2.0  contrapicado desde abajo, panza y patitas
//          2.9  primer plano del astronauta con la boca abierta ("sin traje")
//          3.5  general: aparecen tres crías (pop)
//          4.5  primer plano del astronauta: ¡!
//          5.2  plano medio: signos ? sobre los dos, el astronauta se rasca la cabeza
//          6.2  primer plano de los ojos del bicho
// MUSGO    7.26 CORTE: general, el tardígrado camina entre el musgo gigante (cartel con flecha "0,5 mm")
//          8.25 contrapicado del bosque de musgo
//          9.3  primer plano de la cara (oso de agua)
//          10.85 general: el charquito se seca, el musgo se amarillea
//          11.75 primer plano preocupado, gotas de sudor
//          12.25 plano medio: se encoge
//          13.5 primer plano bajo de la bolita dormida (zzz)
//          14.18 general ancho: sol y luna cruzan el cielo (pasan los años)
//          15.2 primer plano de la bolita con zzz
//          16.0 plano medio: carteles "sin comer" y "sin agua" al lado
//          17.0 primer plano sonriendo dormido
//          18.03 general: la gota cuelga y cae
//          18.85 contrapicado: la gota baja
//          19.55 primer plano: splash y se desdobla
// LAB      20.25 CORTE: general, el científico frente al monitor (silencio del impacto)
//          20.75 el monitor: el bicho lleno de agua
//          21.5 primer plano del científico
//          22.1 primer plano del medidor que baja de 85
//          23.0 plano bajo del científico, contrapicado
//          23.9 primer plano de su cara de asombro
//          24.5 el medidor en 3
// ESPACIO  25.31 CORTE: general, la bolita seca flota (vacío)
//          26.4 primer plano de la bolita
//          27.6 radiación: rayos que rebotan
//          28.5 zoom al termómetro y la bolita; el astronauta se aleja flotando
//          29.5 primer plano de la bolita con cristales de hielo
//          30.3 el termómetro en el fondo (contrapicado)
//          31.0 general: aparecen más bolitas y el sol
//          32.0 primer plano del sol
//          33.2 plano medio del grupo bajo los rayos
//          34.0 las bolitas se apagan (X)
//          34.8 primer plano de la sobreviviente que guiña
//          35.42 general igual al cuadro 0 (cierra el bucle); 36.4 astronauta pensando; 37.4 bolita de cerca
//          38.07 el astronauta con la gota; 39.0 la gota llega; 39.6 se desdobla y sonríe
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture } from '/lib/decor.js';

const k = await setup('tardigrados', { sky: [[0, '#06091a'], [1, '#101a3c']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const SX = 0, LX = 40, MX = 80;
const T = { a: V(0, 0, 0), b: V(0, 0, 0), h: V(0, 0, 0), p: V(0, 0, 0), q: V(0, 0, 0) };
const easeIO = u => u * u * (3 - 2 * u);
const smooth = (t, a, b) => easeIO(clamp01((t - a) / (b - a)));
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
function ell(parent, color, sx, sy, sz, x, y, z, w = 0.02) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), flat(color)); m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  if (w > 0) outlined(m, w / Math.cbrt(sx * sy * sz)); parent.add(m); return m;
}
const cyl = (parent, r1, r2, h, color, x, y, z, w = 0.014) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 16), flat(color)), w); m.position.set(x, y, z); parent.add(m); return m; };
const cone = (parent, r, h, color, x, y, z, w = 0.016) => { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), flat(color)), w); m.position.set(x, y, z); parent.add(m); return m; };
const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();

// ---------- tiempos ----------
const sobreT = at('sobrevivio', 0), trajeT = at('traje', 0), criasT = at('crias', 0);
const logroT = at('logro', c[1]);
const tardiT = at('tardigrado', c[2]), musgoT = at('musgo', c[2]), osoT = at('oso', c[2]);
const encT = at('encoge', c[3]), apagaT = at('apaga', c[3]);
const anosT = at('anos', c[4]), comerT = at('comer', c[4]), tomarT = at('tomar', c[4]), nadaT = at('nada', c[4]);
const gotaT = at('gota', c[5]), reviveT = at('revive', c[5]);
const IMPACT = at('y', c[6]), ochT = at('ochenta', c[6]), tresT = at('tres', c[6]);
const vacioT = at('vacio', c[7]), radT = at('radiacion', c[7]), menosT = at('menos', c[7]), gradosT = at('grados', c[7]);
const indT = at('indestructible', c[8]), solT = at('sol', c[8]), filtroT = at('filtro', c[8]), casiT = at('casi', c[8]), murT = at('murieron', c[8]);
const bichoT = at('bicho', c[9]), volvT = at('volvio', c[9]), soloT = at('solo', c[9]), gota2T = at('gota', c[9]), agua2T = at('agua', c[9]);
const DROP0 = gotaT - 0.45, HIT = reviveT - 0.05;             // la gota cuelga y cae; toca justo antes de decir "revive"
const BALL0 = soloT - 0.1, BALLHIT = agua2T - 0.12;           // la gota del final llega con "agua"

// =====================================================================================
// EL TARDÍGRADO
// =====================================================================================
const SKIN = new THREE.Color(0xf2b995), SKIN_DRY = new THREE.Color(0xa08467), SKIN_DEAD = new THREE.Color(0x8d919b);
const LEGC = new THREE.Color(0xeaa47c);
const SEG = [[-0.52, -0.02, 0, 0.38, 0.36, 0.36], [-0.12, 0.01, 0, 0.5, 0.48, 0.46], [0.3, 0.02, 0, 0.48, 0.47, 0.45]];
const TUN = [[-0.2, -0.02, -0.04], [0.0, 0.1, -0.04], [0.2, 0.0, 0.0]];
const LEGX = [-0.62, -0.25, 0.14, 0.5];
function makeTardi() {
  const root = new THREE.Group(); scene.add(root);
  const bodyG = new THREE.Group(); root.add(bodyG);
  const skinMats = [];
  const segs = SEG.map(([x, y, z, sx, sy, sz]) => { const m = ell(bodyG, 0xf2b995, sx, sy, sz, x, y, z, 0.03); skinMats.push(m.material); return { m, sx, sy, sz }; });
  // manchitas
  const dots = [[-0.3, 0.34], [0.2, 0.38], [-0.62, 0.22], [0.5, 0.3]].map(([x, y]) => disc(bodyG, 0.05, 0xd98b64, x, y, 0.4, 0.04));
  const headG = new THREE.Group(); bodyG.add(headG);
  const head = ell(headG, 0xf2b995, 0.5, 0.5, 0.47, 0, 0, 0, 0.03); skinMats.push(head.material);
  // cara
  const F = new THREE.Group(); F.position.z = 0.43; headG.add(F);
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * 0.19, 0.1, 0); F.add(g);
    const ring = disc(g, 0.17, INK, 0, 0, 0), white = disc(g, 0.145, 0xffffff, 0, 0, 0.004), pupil = disc(g, 0.075, INK, 0, 0, 0.008), hl = disc(g, 0.03, 0xffffff, 0.03, 0.04, 0.012);
    const lid = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.04), INK); lid.position.z = 0.01; lid.visible = false; g.add(lid);
    const x1 = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.045), INK), x2 = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.045), INK);
    x1.rotation.z = PI / 4; x2.rotation.z = -PI / 4; x1.position.z = x2.position.z = 0.012; x1.visible = x2.visible = false; g.add(x1, x2);
    const brow = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.045), INK); brow.position.set(0, 0.2, 0.01); brow.rotation.z = -s * 0.35; brow.visible = false; g.add(brow);
    return { ring, white, pupil, hl, lid, x1, x2, brow, s };
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.024, 6, 14, PI), INK); smile.rotation.z = PI; smile.position.set(0, -0.06, 0.01);
  const frown = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.024, 6, 14, PI), INK); frown.position.set(0, -0.15, 0.01);
  const flatM = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.04), INK); flatM.position.set(0, -0.1, 0.01);
  const oh = disc(F, 0.075, INK, 0, -0.11, 0.01, 0.095);
  const cheeks = [-1, 1].map(s => disc(F, 0.06, 0xff8f9a, s * 0.34, -0.05, 0.005, 0.04));
  F.add(smile, frown, flatM);
  // patitas
  const legs = [];
  for (let i = 0; i < 4; i++) for (const side of [1, -1]) {
    const g = new THREE.Group(); g.position.set(LEGX[i] + (side < 0 ? 0.14 : 0), -0.3, side * 0.27); bodyG.add(g);
    const l = cyl(g, 0.11, 0.13, 0.34, 0xeaa47c, 0, -0.17, 0, 0.022); skinMats.push(l.material);
    for (const a of [-0.45, 0, 0.45]) { const cl = cone(g, 0.025, 0.09, 0x3a2a22, Math.sin(a) * 0.1, -0.37, 0.07 * Math.cos(a), 0.006); cl.rotation.z = -a * 0.6; }
    legs.push({ g, i, side });
  }
  const frost = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * PI * 2; const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 5), flat(0xdff6ff)), 0.014); m.userData = { a }; m.visible = false; root.add(m); return m; });
  const tmpC = new THREE.Color();
  /** Pose: x,y,z, yaw, s, d (0 despierto … 1 bolita seca), mood: happy|oh|worry|sleep|dead|wink|amaze, look (-1..1), walk, dead (gris). */
  function pose({ x = 0, y = 0, z = 0, yaw = 0, s = 1, sq = 1, tilt = 0, d = 0, mood = 'happy', look = 0, walk = 0, t = 0, blink = 0, dead = 0, cold = 0 } = {}) {
    root.position.set(x, y, z); root.rotation.set(0, yaw, tilt);
    const sc = s * lerp(1, 0.62, d), q = 1 / Math.sqrt(sq); root.scale.set(sc * q, sc * sq, sc * q);
    bodyG.position.y = 0.025 * Math.sin(t * 3.1);
    segs.forEach((g, i) => {
      const [x0, y0, z0] = SEG[i], [x1, y1, z1] = TUN[i]; g.m.position.set(lerp(x0, x1, d), lerp(y0, y1, d), lerp(z0, z1, d));
      const br = 1 + 0.02 * Math.sin(t * 2.4 + i); g.m.scale.set(g.sx * lerp(1, 0.95, d) * br, g.sy * lerp(1, 0.92, d) * br, g.sz * lerp(1, 1.05, d));
    });
    headG.position.set(lerp(0.82, 0.2, d), lerp(0.05, -0.02, d), lerp(0.04, 0.2, d)); headG.scale.setScalar(lerp(1, 0.8, d));
    tmpC.copy(SKIN).lerp(SKIN_DRY, d).lerp(SKIN_DEAD, dead); skinMats.forEach(m => m.color.copy(tmpC));
    dots.forEach(m => { m.visible = d < 0.3; });
    legs.forEach(l => { const ph = t * 7 + l.i * PI / 2 + (l.side < 0 ? PI : 0); l.g.scale.setScalar(Math.max(0.001, 1 - d * 1.15)); l.g.rotation.z = 0.3 * walk * Math.sin(ph); l.g.position.y = -0.3 + 0.05 * walk * Math.max(0, Math.sin(ph + 1)); });
    // cara
    const sleepy = mood === 'sleep' || mood === 'wink', amaze = mood === 'amaze', isDead = mood === 'dead';
    eyes.forEach(e => {
      const closed = (mood === 'sleep') || (mood === 'wink' && e.s < 0) || blink > 0.5;
      e.ring.visible = e.white.visible = e.pupil.visible = e.hl.visible = !closed && !isDead;
      e.lid.visible = closed && !isDead; e.x1.visible = e.x2.visible = isDead; e.brow.visible = mood === 'worry';
      e.pupil.position.x = look * 0.04; e.hl.position.x = 0.03 + look * 0.03;
      const es = amaze ? 1.2 : 1; e.ring.scale.set(0.17 * es, 0.17 * es, 1); e.white.scale.set(0.145 * es, 0.145 * es, 1);
    });
    smile.visible = mood === 'happy' || mood === 'wink' || mood === 'sleep'; frown.visible = mood === 'worry'; flatM.visible = isDead; oh.visible = mood === 'oh' || amaze;
    smile.scale.setScalar(mood === 'sleep' ? 0.8 : 1);
    cheeks.forEach(m => { m.visible = !isDead; });
    // cristales de hielo sobre el cuerpo (cold 0..1)
    frost.forEach((m, i) => { m.visible = cold > 0.02; if (!m.visible) return; const a = m.userData.a, r = lerp(0.62, 0.55, d); m.position.set(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9 + 0.02, 0.15 * Math.cos(a * 2)); m.rotation.z = a - PI / 2; m.scale.setScalar(Math.max(cold, 0.001) * (0.85 + 0.3 * ((i * 5) % 3) / 2)); });
    root.updateMatrixWorld(true);
  }
  return { root, pose, headG };
}

// =====================================================================================
// ESPACIO (x = 0)
// =====================================================================================
picture(scene, 90, 70, SX, 8, -24, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#04061a'); gr.addColorStop(0.55, '#0c1236'); gr.addColorStop(1, '#1a1a4a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 520; i++) { const x = rnd() * W, y = rnd() * H, r = 0.7 + rnd() * 1.8, a = 0.4 + rnd() * 0.6; g.fillStyle = `rgba(255,255,${220 + Math.floor(rnd() * 35)},${a})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(150,130,255,0.07)'; g.beginPath(); g.ellipse(W * 0.3, H * 0.3, W * 0.28, H * 0.09, -0.5, 0, 7); g.fill();
}, 1024);
// La Tierra (textura dibujada: océano, continentes, nubes) y su halo
const earthTex = (() => {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d');
  g.fillStyle = '#2a78d0'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 26; i++) { const x = rnd() * 1024, y = 90 + rnd() * 330, rx = 30 + rnd() * 90, ry = 20 + rnd() * 55; g.fillStyle = rnd() > 0.35 ? '#4fa84a' : '#c9b66a'; g.beginPath(); g.ellipse(x, y, rx, ry, rnd() * 3, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + rx * 0.6, y + ry * 0.4, rx * 0.5, ry * 0.5, rnd() * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 512, 30 + rnd() * 80, 8 + rnd() * 16, rnd() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#eef6ff'; g.fillRect(0, 0, 1024, 36); g.fillRect(0, 476, 1024, 36);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const earth = new THREE.Mesh(new THREE.SphereGeometry(7, 48, 32), new THREE.MeshBasicMaterial({ map: earthTex })); earth.position.set(1.8, -6.0, -9); scene.add(earth);
const halo = new THREE.Mesh(new THREE.SphereGeometry(7.25, 48, 32), new THREE.MeshBasicMaterial({ color: 0x7ec8ff, transparent: true, opacity: 0.35, side: THREE.BackSide, depthWrite: false })); halo.position.copy(earth.position); scene.add(halo);
// estrellitas que pasan (nada queda quieto)
const stars = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02 + 0.015 * (i % 3), 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); m.userData = { x0: rnd() * 14 - 7, y: 0.2 + rnd() * 5.6, z: -5 + rnd() * 5.5, sp: 0.06 + rnd() * 0.12 }; scene.add(m); return m; });
// termómetro
const thermo = new THREE.Group(); thermo.position.set(-1.05, 0.9, 0.1); scene.add(thermo);
cyl(thermo, 0.14, 0.14, 2.3, 0xeaf6fc, 0, 1.25, 0, 0.025); ell(thermo, 0xeaf6fc, 0.3, 0.3, 0.22, 0, 0, 0, 0.025);
const mercBulb = ell(thermo, 0xd9283a, 0.2, 0.2, 0.15, 0, 0, 0.1, 0);
const mercMat = new THREE.MeshBasicMaterial({ color: 0xd9283a }); const merc = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1), mercMat); merc.position.z = 0.16; thermo.add(merc);
for (let i = 0; i < 7; i++) { const tk = new THREE.Mesh(new THREE.PlaneGeometry(i % 2 ? 0.1 : 0.17, 0.03), INK); tk.position.set(0.22, 0.4 + i * 0.3, 0.16); thermo.add(tk); }
// sol
const sun = new THREE.Group(); sun.position.set(-1.8, 3.0, -3.0); scene.add(sun); const sunRays = new THREE.Group(); sun.add(sunRays);
{ const body = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffd23a })), 0.03); sun.add(body);
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, r = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 4), flat(0xffb02e)), 0.02); r.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0); r.rotation.z = a - PI / 2; sunRays.add(r); }
  const e1 = disc(sun, 0.1, INK, -0.25, 0.1, 0.82), e2 = disc(sun, 0.1, INK, 0.25, 0.1, 0.82), sm = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 14, PI), INK); sm.rotation.z = PI; sm.position.set(0, -0.12, 0.82); sun.add(sm); }
sun.visible = false;
// rayos (radiación / sol): rayitas amarillas de tamaño absoluto
const rayMat = new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true });
const rays = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.04), rayMat.clone()); m.visible = false; scene.add(m); return m; });
function shootRay(m, i, t, t0, from, to, hitR, speed = 1.3) {
  const u = ((t - t0) * speed + i / rays.length) % 1, dir = T.a.copy(to).sub(from), dist = dir.length(); dir.normalize();
  const ap = Math.max(0.001, dist - hitR);
  if (u < 0.7) { const f = u / 0.7; m.position.copy(from).addScaledVector(dir, ap * f); m.material.opacity = 1; m.rotation.z = Math.atan2(dir.y, dir.x); }
  else { const f = (u - 0.7) / 0.3; T.b.copy(from).addScaledVector(dir, ap); const sg = (i % 2 ? 1 : -1); m.position.copy(T.b).add(T.q.set(-dir.y * sg * 0.5 * f - dir.x * 0.5 * f, dir.x * sg * 0.5 * f - dir.y * 0.5 * f, 0)); m.material.opacity = 1 - f; m.rotation.z = Math.atan2(-dir.y * 0.6 * sg - dir.x, dir.x * 0.6 * sg - dir.y); }
  m.position.z = 1.0; m.visible = true;
}

// =====================================================================================
// MUSGO GIGANTE (x = 80)
// =====================================================================================
picture(scene, 50, 26, MX, 8, -11, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#bfe8a0'); gr.addColorStop(0.6, '#7fc468'); gr.addColorStop(1, '#4d9440'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 7; i++) { const x = i * W / 6; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 70, 0); g.lineTo(x - 120, H); g.lineTo(x - 200, H); g.fill(); }
}, 512);
const dryBg = picture(scene, 50, 26, MX, 8, -10.9, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f6e6a0'); gr.addColorStop(0.6, '#e2c070'); gr.addColorStop(1, '#b98f4a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, 256);
dryBg.material.transparent = true; dryBg.material.opacity = 0;
const nightBg = new THREE.Mesh(new THREE.PlaneGeometry(50, 26), new THREE.MeshBasicMaterial({ color: 0x1b2a55, transparent: true, opacity: 0, depthWrite: false })); nightBg.position.set(MX, 8, -10.8); scene.add(nightBg);
surface(scene, tex.grass({ base: '#5a9a3c', blade: '#477f2e', light: '#7cbc52' }, 14, 10), 50, 30, MX, 0.001, 0, true);
const mossMats = [flat(0x4fa84a), flat(0x6cc25a), flat(0x3f9a4a)], MOSS_G = [new THREE.Color(0x4fa84a), new THREE.Color(0x6cc25a), new THREE.Color(0x3f9a4a)], MOSS_D = [new THREE.Color(0xb59f52), new THREE.Color(0xcdb865), new THREE.Color(0xa38c48)];
const stemMat = flat(0x7d6a3a);
const plants = [];
function mossPlant(x, z, h, lean, ph) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const N = 7; let px = 0, py = 0;
  for (let i = 0; i < N; i++) {
    const L = h / N, ang = lean * (i / N) + 0.04 * Math.sin(i + ph);
    const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, L * 1.05, 8), stemMat), 0.02); st.position.set(px + Math.sin(ang) * L * 0.5, py + Math.cos(ang) * L * 0.5, 0); st.rotation.z = -ang; g.add(st);
    px += Math.sin(ang) * L; py += Math.cos(ang) * L;
    if (i >= 1) for (const s of [-1, 1]) { const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3 + 0.03 * (i % 2), 10, 8), mossMats[(i + (s > 0 ? 1 : 0)) % 3]), 0.02); lf.scale.set(1, 0.24, 0.45); lf.position.set(px + s * 0.28, py, 0); lf.rotation.z = s * 0.5 + (s > 0 ? 0.1 : -0.1); g.add(lf); }
  }
  const tip = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mossMats[1]), 0.02); tip.position.set(px, py + 0.1, 0); g.add(tip);
  plants.push({ g, ph }); return g;
}
[[-5.5, -3.2, 4.6, 0.25], [-3.9, -2.2, 3.4, -0.2], [-2.6, -4.2, 5.6, 0.15], [-1.4, -2.0, 3.0, 0.3], [-0.2, -4.8, 6.2, -0.1], [1.2, -2.4, 3.6, -0.25], [2.4, -4.0, 5.2, 0.2], [3.6, -2.1, 3.2, 0.25], [4.8, -3.6, 5.0, -0.2], [6.0, -2.4, 3.8, 0.1], [-6.8, -2.2, 3.6, -0.2], [7.4, -4.4, 5.8, 0.15], [0.9, -6.0, 6.5, 0.1], [-3.2, -6.0, 6.0, -0.15]].forEach(([dx, z, h, lean], i) => mossPlant(MX + dx, z, h, lean, i * 1.7));
// charquito donde vive (se seca)
const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), new THREE.MeshBasicMaterial({ color: 0x8fd6f2, transparent: true, opacity: 0.85 })); puddle.rotation.x = -PI / 2; puddle.position.set(MX + 0.2, 0.012, 0.1); puddle.scale.y = 0.55; scene.add(puddle);
// piedritas de fondo
for (const [dx, z, s] of [[-2.2, -1.2, 0.35], [2.3, -1.0, 0.3], [-3.6, -0.9, 0.25], [3.7, -1.6, 0.4]]) ell(scene, 0x8a93a0, s, s * 0.6, s * 0.8, MX + dx, s * 0.5, z, 0.03);
// sol y luna que cruzan
const sun2 = new THREE.Group(); scene.add(sun2);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.8, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffd23a })), 0.03); sun2.add(b);
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, r = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.38, 4), flat(0xffb02e)), 0.02); r.position.set(Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0); r.rotation.z = a - PI / 2; sun2.add(r); } }
const moon = new THREE.Group(); scene.add(moon);
{ moon.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 14), new THREE.MeshBasicMaterial({ color: 0xe6ebf5 })), 0.03)); disc(moon, 0.12, 0xc3cbdc, -0.2, 0.15, 0.6); disc(moon, 0.08, 0xc3cbdc, 0.2, -0.15, 0.6); disc(moon, 0.06, 0xc3cbdc, 0.15, 0.25, 0.6); }
// la gota
const drop = new THREE.Group(); scene.add(drop);
{ drop.add(ell(drop, 0x5cc3f0, 0.34, 0.34, 0.3, 0, 0, 0, 0.03)); const tp = cone(drop, 0.22, 0.5, 0x5cc3f0, 0, 0.42, 0, 0.025); drop.add(disc(drop, 0.07, 0xffffff, -0.1, 0.08, 0.31, 0.11)); }
drop.visible = false;
const splash = Array.from({ length: 12 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06 + 0.02 * (i % 2), 8, 6), flat(0x5cc3f0)), 0.012); m.visible = false; scene.add(m); return m; });
const signFood = k.sign('SIN COMER', 1.5, 0.5, { bg: '#ffb3b3' }), signWater = k.sign('SIN AGUA', 1.5, 0.5, { bg: '#ffb3b3' }); scene.add(signFood, signWater); signFood.visible = signWater.visible = false;
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(0x7cc4f0)), 0.01); m.visible = false; scene.add(m); return m; });
const zz = [0, 1, 2].map(() => k.glyph('Z', '#e8f4ff', 0.4));

// =====================================================================================
// LABORATORIO (x = 40)
// =====================================================================================
surface(scene, tex.tiles({ base: '#e6f1f6', line: '#c3d6e0', n: 6 }, 14, 4), 50, 14, LX, 7, -2.2);
surface(scene, tex.tiles({ base: '#a9b7c6', line: '#8896a7', n: 3 }, 14, 10), 50, 30, LX, 0.001, 0, true);
k.plane(scene, 0x4f86b8, 50, 0.95, LX, 0.475, -2.19); k.plane(scene, INK, 50, 0.06, LX, 0.96, -2.18);
block(scene, 0xe2dcf2, LX - 3.2, LX + 3.0, 0, 0.9, -1.0, -2.0, 0.018); block(scene, 0x8a6a9a, LX - 3.28, LX + 3.08, 0.9, 0.97, -0.94, -2.06, 0.016);
// monitor grande con el medidor de agua
const MON = V(LX + 0.2, 2.75, -1.5);
block(scene, 0x2b3142, MON.x - 1.1, MON.x + 1.1, MON.y - 1.15, MON.y + 1.15, -1.45, -1.6, 0.02);
block(scene, 0x2b3142, MON.x - 0.12, MON.x + 0.12, 0.97, MON.y - 1.15, -1.5, -1.58, 0.014);
const scr = document.createElement('canvas'); scr.width = 512; scr.height = 560; const sg = scr.getContext('2d');
const scrTex = new THREE.CanvasTexture(scr); scrTex.colorSpace = THREE.SRGBColorSpace;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 2.13), new THREE.MeshBasicMaterial({ map: scrTex })); screen.position.set(MON.x, MON.y, -1.43); scene.add(screen);
function drawScreen(f, t) {
  sg.fillStyle = '#10224a'; sg.fillRect(0, 0, 512, 560);
  sg.fillStyle = '#1b3570'; for (let i = 0; i < 8; i++) sg.fillRect(0, i * 70, 512, 2);
  // el bicho (silueta) lleno de agua hasta f
  sg.save(); sg.beginPath(); sg.ellipse(210, 290, 150, 170, 0, 0, 7); sg.clip();
  sg.fillStyle = '#143a66'; sg.fillRect(0, 0, 512, 560);
  const yl = 460 - f * 340; sg.fillStyle = '#4fb3ff'; sg.beginPath(); sg.moveTo(0, 560); sg.lineTo(0, yl);
  for (let x = 0; x <= 512; x += 16) sg.lineTo(x, yl + 6 * Math.sin(x * 0.04 + t * 4)); sg.lineTo(512, 560); sg.fill(); sg.restore();
  sg.lineWidth = 12; sg.strokeStyle = '#e9f4ff'; sg.beginPath(); sg.ellipse(210, 290, 150, 170, 0, 0, 7); sg.stroke();
  sg.fillStyle = '#e9f4ff'; for (const [x, y] of [[100, 440], [180, 460], [250, 460], [320, 440]]) { sg.beginPath(); sg.arc(x, y, 26, 0, 7); sg.fill(); }
  sg.fillStyle = '#10224a'; if (f > 0.25) { sg.beginPath(); sg.arc(160, 230, 17, 0, 7); sg.arc(260, 230, 17, 0, 7); sg.fill(); sg.lineWidth = 8; sg.strokeStyle = '#10224a'; sg.beginPath(); sg.arc(210, 270, 36, 0.2, PI - 0.2); sg.stroke(); }
  else { sg.fillRect(135, 226, 50, 8); sg.fillRect(235, 226, 50, 8); }
  // barra de nivel
  sg.lineWidth = 8; sg.strokeStyle = '#e9f4ff'; sg.strokeRect(410, 60, 70, 440); sg.fillStyle = '#4fb3ff'; sg.fillRect(414, 496 - f * 432, 62, f * 432);
  sg.fillStyle = '#e9f4ff'; for (let i = 0; i <= 10; i++) sg.fillRect(380, 60 + i * 44, i % 5 === 0 ? 30 : 16, 4);
  sg.font = '800 54px Montserrat'; sg.textAlign = 'center'; sg.fillStyle = '#4fb3ff'; sg.fillText('AGUA', 256, 530);
  scrTex.needsUpdate = true;
}
// microscopio
{ const m = new THREE.Group(); m.position.set(LX - 2.6, 0.97, -1.5); scene.add(m);
  block(m, 0x4f6f86, -0.4, 0.4, 0, 0.1, 0.3, -0.3, 0.016); cyl(m, 0.08, 0.08, 1.0, 0x6d86a0, 0.2, 0.55, -0.1); const tb = cyl(m, 0.1, 0.1, 0.7, 0x23262d, -0.1, 0.95, 0, 0.016); tb.rotation.z = 0.35; cyl(m, 0.2, 0.2, 0.05, 0xcfd6e4, 0, 0.35, 0.05, 0.012); }
// estantes con frascos
block(scene, 0x8a6a4a, LX - 3.6, LX - 1.9, 3.65, 3.75, -1.7, -2.15, 0.014);
[[-3.4, 0xe0a030], [-3.05, 0x3f8f6b], [-2.7, 0xc8443a], [-2.35, 0x3b82c4]].forEach(([x, col]) => { block(scene, col, LX + x - 0.1, LX + x + 0.1, 3.75, 4.05, -1.85, -2.1, 0.012); });
const sci = makeToon({ shirt: 0xf4f1e8, hair: 0x3a2418, detail: ['collar', 'buttons'], trim: 0x3b82c4 }); scene.add(sci.root);

// ---------- personajes del espacio ----------
const astro = makeToon({ shirt: 0xf4f1e8, hair: 0x3a2418, detail: ['belt', 'badge', 'buttons'], trim: 0xe0653a }); scene.add(astro.root);
block(astro.root, 0xcfd6e4, -0.17, 0.17, 0.62, 1.12, -0.2, -0.36, 0.014);
const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.47, 24, 16), new THREE.MeshBasicMaterial({ color: 0xcdeaff, transparent: true, opacity: 0.14, depthWrite: false })); scene.add(helmet);
const helmetRim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 8, 20), flat(0xcfd6e4)), 0.014); helmetRim.rotation.x = PI / 2; scene.add(helmetRim);
const tardi = makeTardi();
const minis = Array.from({ length: 5 }, () => makeTardi());
const labQ = k.glyph('?', '#ffd23a', 0.55), labB1 = k.glyph('!', '#ffd23a', 0.6), labB2 = k.glyph('!', '#ffd23a', 0.55);
const qMark = k.glyph('?', '#ffd23a', 0.55), qMark2 = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.6), bang2 = k.glyph('!', '#ffd23a', 0.55);
const flakes = Array.from({ length: 4 }, () => k.glyph('✦', '#bfe8ff', 0.3));
const ball = new THREE.Group(); scene.add(ball);
{ ball.add(ell(ball, 0x5cc3f0, 0.16, 0.16, 0.15, 0, 0, 0, 0.02)); ball.add(disc(ball, 0.04, 0xffffff, -0.05, 0.05, 0.16, 0.055)); }
ball.visible = false;

// ---------- estados ----------
const AX = -0.75, AY = 0.75, TX0 = 0.35, TY0 = 2.25, TZ0 = 0.5, SS = 0.68, HXS = 0.8;
const astroX = t => t < 27.2 ? AX : t < 27.85 ? lerp(AX, -3.6, smooth(t, 27.2, 27.85)) : t < 34.8 ? -3.6 : t < 35.4 ? lerp(-3.6, AX, smooth(t, 34.8, 35.4)) : AX;
const babyPos = [[0.95, 1.0, 0.9], [0.15, 0.85, 1.0], [0.55, 0.45, 1.15]];
const grp = [[-0.45, 2.85, 0.2], [0.6, 2.95, 0.2], [0.9, 2.0, 0.2], [-0.4, 1.85, 0.3]];   // minis del grupo (el sobreviviente es el principal)
const MP = V(0, 0, 0);

function tardiState(t) {
  const S = { vis: true, x: 0, y: 0, z: 0, yaw: 0, s: SS, d: 0, mood: 'happy', walk: 0, look: 0, sq: 1, tilt: 0, cold: 0 };
  const bl = blinkAt(t, 0.4) * 0.95;
  if (t < c[2]) {                                                   // ESPACIO: flota tranquilo
    S.x = TX0 + 0.05 * Math.sin(t * 1.1); S.y = TY0 + 0.1 * Math.sin(t * 1.7); S.z = TZ0; S.yaw = -0.2 + 0.05 * Math.sin(t); S.tilt = 0.05 * Math.sin(t * 1.3); S.walk = 0.4;
    S.look = t < 3.4 ? -0.8 : 0; S.mood = t > criasT - 0.3 && t < criasT + 0.6 ? 'amaze' : 'happy'; S.sq = 1 + 0.02 * Math.sin(t * 3);
    S.y += 0.12 * hop(t, criasT - 0.1, 1, 0.5);
  } else if (t < c[6]) {                                            // MUSGO
    S.z = 0.2; S.look = 0; S.walk = 0;
    const dry = smooth(t, encT - 0.05, encT + 0.85), wake = smooth(t, HIT + 0.02, HIT + 0.55);
    S.d = t < HIT ? dry : 1 - wake;
    S.s = lerp(1.0, 1.45, S.d); S.y = lerp(0.68, 0.52, S.d);
    if (t < c[3] + 0.9) {
      S.x = MX - 0.1 + 0.35 * Math.sin(0.9 * (t - c[2])); S.walk = t < c[3] ? 1 : 0; S.yaw = 0.35 * Math.sign(Math.cos(0.9 * (t - c[2]))); S.mood = t < c[3] ? 'happy' : 'worry';
      if (t >= c[3]) { S.x = lerp(S.x, MX + 0.1, prog(t, c[3], c[3] + 0.6)); S.yaw = lerp(S.yaw, 0.2, prog(t, c[3], c[3] + 0.5)); }
      S.y += 0.14 * hop(t, osoT - 0.1, 1, 0.4) + 0.1 * hop(t, tardiT - 0.1, 1, 0.4);
    } else {
      S.x = MX + 0.1; S.yaw = 0.2; S.mood = t < encT + 0.9 ? 'worry' : 'sleep'; S.sq = 1 + 0.02 * Math.sin(t * 2.4);
    }
    if (t >= HIT) { S.x = MX + 0.1; S.mood = t < HIT + 0.5 ? 'amaze' : 'happy'; S.y += 0.3 * hop(t, HIT + 0.45, 1, 0.5); S.yaw = 0.1; S.look = 0; S.sq = settle(t, HIT + 0.6, 0.12); }
    if (t < c[3]) S.look = 0.5;
  } else if (t < c[7]) { S.vis = false; }                            // LAB: el bicho está en la pantalla
  else {                                                             // ESPACIO: bolita seca
    S.x = TX0 + 0.04 * Math.sin(t * 0.9); S.y = TY0 + 0.1 * Math.sin(t * 1.5 + 1); S.z = TZ0; S.yaw = 0.15 + 0.5 * Math.sin(t * 0.5); S.tilt = 0.15 * Math.sin(t * 0.8);
    S.d = 1; S.mood = 'sleep'; S.sq = 1 + 0.02 * Math.sin(t * 2.4);
    S.cold = smooth(t, menosT - 0.05, menosT + 1.1) * (1 - smooth(t, c[8] - 0.1, c[8] + 0.5));
    if (t >= casiT + 0.7 && t < c[9] - 0.3) S.mood = 'wink';
    if (t >= c[9] - 0.2) { S.y += 0.0; S.yaw = 0.1 + 0.2 * Math.sin(t * 0.5); }
    if (t >= BALLHIT) { const wake = smooth(t, BALLHIT, BALLHIT + 0.45); S.d = 1 - wake; S.mood = wake > 0.5 ? 'happy' : 'sleep'; S.yaw = lerp(S.yaw, 0.1, wake); S.tilt *= (1 - wake); S.y += 0.18 * hop(t, BALLHIT + 0.4, 1, 0.5); S.look = 0; }
  }
  return S;
}

function poseSpaceStuff(t) {
  const sp = t < c[2] || t >= c[7];
  earth.visible = halo.visible = sp; astro.root.visible = sp; helmet.visible = helmetRim.visible = sp;
  earth.rotation.y = t * 0.03; earth.position.x = 1.8 + 0.03 * t * 0 ; halo.position.copy(earth.position);
  stars.forEach((m, i) => { const d = m.userData; m.position.set(SX + ((d.x0 - t * d.sp * 3) % 14 + 21) % 14 - 7, d.y, d.z); m.material.opacity = 0.55 + 0.35 * Math.sin(t * 2 + i); });
  // el astronauta
  if (sp) {
    const x = astroX(t), y = AY + 0.09 * Math.sin(t * 1.3), nearTo = t >= c[9] && t < c[9] + 5;
    let mood = 'surprised', hR = V(x + 0.6, y + 1.2, 0.35), wR = 1, wL = 0, hL = V(x - 0.4, y + 0.9, 0.1), face = 0.45, look = V(TX0, TY0, 3), tilt = 0;
    if (t < 2.8) { mood = 'surprised'; }
    else if (t < 4.4) { mood = 'happy'; hR = V(x + 0.55, y + 1.45, 0.35); }
    else if (t < c[2]) { mood = t < c[1] ? 'surprised' : 'worried'; if (t >= c[1] - 0.1) { hR = V(x + 0.2, y + 1.62, 0.3); tilt = 0.2; look = V(TX0, TY0, 3); } }
    else if (t < 28.3) { mood = t < IMPACT + 5.2 ? 'happy' : 'surprised'; if (t >= vacioT - 0.3 && t < vacioT + 1.8) mood = 'surprised'; hR = V(x + 0.6, y + 1.3, 0.35); }
    else if (t < 35.4) { mood = 'surprised'; }
    else if (t < BALL0) { mood = 'worried'; hR = V(x + 0.2, y + 1.62, 0.3); tilt = 0.18; wR = 1; }
    else { mood = 'happy'; hR = V(x + 0.55, y + 1.0, 0.55); wR = back(lin(t, BALL0 - 0.05, BALL0 + 0.3)); look = V(TX0, TY0, 3); }
    if (t >= 35.4 && t < BALL0) { mood = t < 36.4 ? 'happy' : 'worried'; }
    if (t >= 28.3 && t < 35.4) { mood = 'surprised'; }
    astro.root.visible = sp && x > -3.4; helmet.visible = helmetRim.visible = astro.root.visible;
    if (astro.root.visible) astro.pose(alive({ x, y, z: 0, face, look, handR: hR, wR, handL: hL, wL, mood, tilt, squash: breathe(t), blink: blinkAt(t, 0.2), lean: 0.05 * Math.sin(t * 1.1), crouch: 0 }, t, 0));
    astro.head.getWorldPosition(T.p); helmet.position.copy(T.p); helmetRim.position.copy(T.p).add(T.q.set(0, -0.34, 0));
  }
}

function poseTardis(t) {
  const S = tardiState(t);
  tardi.root.visible = S.vis;
  if (S.vis) tardi.pose({ ...S, t, blink: blinkAt(t, 0.4) });
  // crías (3 en 3.95..) y grupo del sol (31..35.4)
  minis.forEach((m, i) => {
    let on = false, o = null;
    if (i < 3 && t >= criasT - 0.4 && t < c[1] + 0.5) {
      const k0 = criasT - 0.4 + 0.18 * i, kk = back(lin(t, k0, k0 + 0.4)), [bx, by, bz] = babyPos[i];
      on = kk > 0.01; o = { x: bx + 0.05 * Math.sin(t * 1.6 + i), y: by + 0.08 * Math.sin(t * 2.1 + i * 2), z: bz, yaw: 0.2 - i * 0.2, s: 0.27 * Math.max(kk, 0.001), d: 0, mood: 'happy', walk: 1, t: t + i, look: -0.3 };
    } else if (i < 4 && t >= c[8] + 0.1 && t < c[9] + 0.2) {
      const k0 = c[8] + 0.1 + 0.1 * i, kk = back(lin(t, k0, k0 + 0.4)) * (1 - prog(t, c[9] - 0.1, c[9] + 0.2)), [gx, gy, gz] = grp[i];
      const die = smooth(t, casiT + 0.1 + 0.18 * i, casiT + 0.45 + 0.18 * i);
      on = kk > 0.01; o = { x: gx + 0.05 * Math.sin(t * 0.9 + i), y: gy + 0.1 * Math.sin(t * 1.4 + i * 2), z: gz, yaw: 0.3 * Math.sin(t * 0.6 + i), s: 0.8 * Math.max(kk, 0.001), d: 1, dead: die, mood: die > 0.5 ? 'dead' : 'sleep', t: t + i, tilt: 0.2 * Math.sin(t * 0.7 + i) };
    }
    m.root.visible = on; if (on) m.pose(o);
  });
  // la Z de la bolita dormida y el sudor
  const camp = t >= encT + 0.9 && t < HIT;
  zz.forEach((m, i) => { const u = (t * 0.7 + i / 3) % 1; k.glyphAt(m, T.a.set(MX - 0.1, 0.95, 0.3), 0.25 * i + 0.1 * u, 0.15 + 0.25 * u, camp ? Math.sin(PI * u) * (0.55 + 0.15 * i) : 0, 0.2 * i); });
  sweat.forEach((m, i) => { const on = t >= c[3] + 0.05 && t < encT + 0.5, u = (t * 1.4 + i / 3) % 1; m.visible = on; if (on) m.position.set(MX + 0.9 + (i - 1) * 0.35 + 0.15 * u, 1.5 + 0.4 * (1 - u) - 0.5 * u * u + 0.2, 0.9); });
}

// =====================================================================================
// POSES: musgo, laboratorio, sol y frío
// =====================================================================================
function poseMoss(t) {
  const mus = t >= c[2] && t < c[6];
  plants.forEach(p => { p.g.visible = true; p.g.rotation.z = 0.025 * Math.sin(t * 1.3 + p.ph); });
  const dry = smooth(t, c[3] - 0.3, c[3] + 2.2) * (t < HIT + 0.3 ? 1 : 1 - smooth(t, HIT + 0.2, HIT + 0.8));
  mossMats.forEach((m, i) => m.color.copy(MOSS_G[i]).lerp(MOSS_D[i], dry));
  dryBg.material.opacity = dry * 0.85;
  const sunA = t < c[4] ? 2.15 : t < c[5] + 0.3 ? 2.15 + 1.9 * (t - c[4]) : 2.15 + 1.9 * (c[5] + 0.3 - c[4]);
  const R = 4.0, cx = MX, cy = -0.5;
  sun2.position.set(cx + R * Math.cos(sunA), cy + R * Math.sin(sunA), -7); moon.position.set(cx + R * Math.cos(sunA + PI), cy + R * Math.sin(sunA + PI), -7);
  sun2.visible = mus && sun2.position.y > 0.2; moon.visible = mus && moon.position.y > 0.2;
  sun2.scale.setScalar(1 + 0.35 * smooth(t, c[3] - 0.3, c[3] + 1.5)); sun2.rotation.z = t * 0.5;
  nightBg.material.opacity = mus && t >= c[4] && t < c[5] + 0.3 ? 0.32 * win(t, c[4], c[5] + 0.3, 0.5) * (0.5 + 0.5 * Math.sin((sunA - 2.15) * 1 + PI / 2 * 0)) : 0;
  puddle.visible = mus && t < c[3] + 1.8; puddle.scale.set(1 - 0.95 * smooth(t, c[3] + 0.1, c[3] + 1.7), 0.55 * (1 - 0.95 * smooth(t, c[3] + 0.1, c[3] + 1.7)), 1); puddle.material.opacity = 0.85;
  // carteles de "sin comer / sin agua"
  const f1 = popIn(t, comerT - 0.15, tomarT + 0.9, 0.28), f2 = popIn(t, tomarT - 0.15, nadaT + 0.4, 0.28);
  signFood.visible = f1 > 0.01; signFood.position.set(MX - 0.2, 1.95, 0.9); signFood.scale.setScalar(Math.max(f1, 0.001) * 0.72); signFood.rotation.z = 0.06;
  signWater.visible = f2 > 0.01; signWater.position.set(MX + 0.85, 1.7, 0.9); signWater.scale.setScalar(Math.max(f2, 0.001) * 0.72); signWater.rotation.z = -0.06;
  // la gota
  const dur = HIT - DROP0, u = lin(t, DROP0, HIT), showD = t >= DROP0 - 0.35 && t < HIT + 0.02;
  drop.visible = showD; if (showD) { const gr = t < DROP0 ? 0 : u * u; drop.position.set(MX + 0.2, lerp(5.4, 1.05, gr), 0.5); drop.scale.set(1 - 0.12 * gr, 1 + 0.2 * gr, 1); drop.scale.multiplyScalar(back(lin(t, DROP0 - 0.35, DROP0 - 0.05))); drop.visible = drop.scale.x > 0.01; }
  splash.forEach((m, i) => { const uu = (t - HIT - 0.02) / 0.6, on = uu > 0 && uu < 1; m.visible = on; if (!on) return; const a = (i / 12) * PI * 2 + 0.3, sp = 0.6 + 0.35 * (i % 3); m.position.set(MX + 0.2 + Math.cos(a) * sp * uu * 2.4, 0.2 + 1.1 * Math.abs(Math.sin(a)) * uu - 2.4 * uu * uu * Math.abs(Math.sin(a)), 0.95); m.scale.setScalar(1 - uu * 0.7); });
}

function poseLab(t) {
  const on = t >= c[6] && t < c[7];
  sci.root.visible = on; screen.visible = on;
  if (!on) { labQ.visible = labB1.visible = labB2.visible = false; return; }
  // medidor: lleno hasta el 85% y baja a 3% con la voz
  const f = t < ochT ? 0.85 : lerp(0.85, 0.03, smooth(t, ochT + 0.05, tresT + 0.1));
  const fShow = t < IMPACT ? 0.85 + 0.03 * Math.sin(t * 6) : f;
  drawScreen(fShow, t);
  const x = LX + 2.1, wow = t >= IMPACT - 0.2;
  const hy = hop(t, IMPACT - 0.05, 0.14, 0.35) + hop(t, ochT - 0.1, 0.1, 0.3) + hop(t, tresT - 0.05, 0.14, 0.35);
  let mood = 'neutral', hand = V(x - 0.55, 1.5, 0.35), face = -0.5;
  if (t < IMPACT) mood = 'surprised'; else mood = t < tresT ? 'surprised' : 'happy';
  hand = V(x - 0.5, 1.35 + 0.25 * smooth(t, IMPACT, IMPACT + 0.5) + 0.04 * Math.sin(t * 6), 0.3);
  sci.pose(alive({ x, z: 0.2, y: hy, face, look: V(MON.x - 0.2, MON.y, 2.8), squash: breathe(t), handR: hand, wR: 1, handL: V(x + 0.4, 0.95, 0.15), wL: 0.5, mood, blink: blinkAt(t, 0.4) }, t, 0.6));
  sci.head.getWorldPosition(T.h);
  k.glyphAt(labQ, T.h, 0.55, 0.65, popIn(t, c[6] + 0.1, IMPACT - 0.1), 0.15 * Math.sin(t * 6));
  k.glyphAt(labB1, T.h, -0.55, 0.7, popIn(t, IMPACT + 0.2, ochT + 0.5), 0.1 * Math.sin(t * 7));
  k.glyphAt(labB2, T.h, 0.55, 0.65, popIn(t, tresT, c[7] - 0.1), 0.1 * Math.sin(t * 7 + 1));
}

function poseSpaceFx(t) {
  const sp = t >= c[7] || t < c[2];
  // termómetro: aparece con el frío y baja
  const th = sp && t >= menosT - 0.9 && t < c[8] + 0.2, thk = th ? popIn(t, menosT - 0.9, c[8] - 0.2, 0.35) : 0;
  thermo.visible = thk > 0.01; thermo.scale.setScalar(Math.max(thk, 0.001) * 0.8); thermo.position.set(-1.05, 0.8, 0.15);
  const lvl = lerp(1.9, 0.08, smooth(t, menosT - 0.3, menosT + 1.4));
  merc.scale.y = Math.max(lvl, 0.01); merc.position.y = lvl / 2; mercMat.color.set(0xd9283a).lerp(new THREE.Color(0x2f8cff), smooth(t, menosT - 0.3, menosT + 1.2)); mercBulb.material.color.copy(mercMat.color);
  flakes.forEach((m, i) => { const kk = t >= menosT && t < c[8] ? Math.max(0, Math.sin(t * 4 + i * 1.7)) * win(t, menosT, c[8] - 0.2, 0.3) : 0; k.glyphAt(m, T.a.set(TX0 + [-0.6, 0.7, -0.4, 0.8][i], TY0 + [0.55, 0.45, -0.5, -0.5][i], 0.9), 0, 0, kk, t * 1.5 + i); });
  // radiación contra la bolita (27.6 → 28.6)
  rays.forEach((m, i) => { m.visible = false; });
  const radOn = t >= radT - 0.3 && t < menosT + 0.15;
  if (radOn) rays.forEach((m, i) => { if (i < 10) { shootRay(m, i, t, radT - 0.3, T.p.set(TX0 - 3.2, TY0 + 1.5 + 0.35 * (i % 5), 0), T.h.set(TX0, TY0, 0), 0.55); } });
  // sol y rayos del sol sobre el grupo
  const sunOn = t >= c[8] + 0.1 && t < c[9] + 0.1;
  sun.visible = sunOn; sun.scale.setScalar(Math.max(0.001, (0.5 + 0.4 * smooth(t, c[8] + 0.1, filtroT + 0.6)) * popIn(t, c[8] + 0.1, c[9] + 0.1, 0.4))); sunRays.rotation.z = t * 0.5;
  if (sunOn && t >= solT - 0.3 && t < casiT + 0.4) {
    const tg = [[TX0, TY0], ...grp.map(g => [g[0], g[1]])];
    rays.forEach((m, i) => { const [gx, gy] = tg[i % tg.length]; shootRay(m, i, t, solT - 0.3, T.p.set(-1.3, 3.1, 0.8), T.h.set(gx, gy, 0), 0.5, 1.5); });
  }
}

function poseBall(t) {
  const on = t >= BALL0 && t < BALLHIT + 0.02; ball.visible = on; if (!on) return;
  astro.hand(1, T.a);
  const u = smooth(t, BALL0 + 0.35, BALLHIT);
  const pop = back(lin(t, BALL0, BALL0 + 0.3)) * (1 - prog(t, BALLHIT - 0.05, BALLHIT + 0.02));
  ball.position.set(lerp(T.a.x + 0.1, TX0 - 0.3, u), lerp(T.a.y + 0.05, TY0 + 0.2, u) + 0.15 * Math.sin(PI * u), lerp(T.a.z + 0.2, TZ0 + 0.5, u));
  ball.scale.setScalar(Math.max(pop, 0.001) * (1 + 0.06 * Math.sin(t * 9)));
}

// ---------- cámara ----------
const GEN = [0, 2.0, 7.7], GL = [0, 2.0, 0];
k.shots([
  // ESPACIO 1
  { t: 0, pos: GEN, look: GL },
  { t: 1.1, pos: [HXS, 2.3, 4.2], look: [HXS, 2.25, 0.5] },
  { t: 2.0, pos: [0.2, 0.4, 6.2], look: [0.6, 2.5, 0.5] },
  { t: 2.9, pos: [AX - 0.2, 2.15, 3.8], look: [AX - 0.2, 2.05, 0] },
  { t: 3.5, pos: [-0.02, 1.9, 8.0], look: [-0.02, 1.9, 0.3] },
  { t: 4.5, pos: [0.55, 0.65, 3.9], look: [0.55, 0.65, 0.9] },
  { t: c[1], pos: [-0.02, 2.2, 8.0], look: [-0.02, 2.2, 0] },
  { t: 6.2, pos: [HXS, 2.3, 3.8], look: [HXS, 2.3, 0.5] },
  // MUSGO 1
  { t: c[2], pos: [MX + 0.3, 1.7, 8.6], look: [MX + 0.3, 1.5, 0], cut: true },
  { t: 8.25, pos: [MX + 0.35, 0.4, 8.4], look: [MX + 0.35, 1.9, 0] },
  { t: 9.3, pos: [MX + 0.5, 1.15, 4.6], look: [MX + 0.5, 1.05, 0] },
  { t: c[3], pos: [MX + 0.3, 1.8, 8.2], look: [MX + 0.3, 1.5, 0] },
  { t: 11.75, pos: [MX + 0.7, 1.2, 4.6], look: [MX + 0.7, 1.1, 0] },
  { t: 12.3, pos: [MX + 0.4, 1.0, 5.8], look: [MX + 0.4, 0.8, 0] },
  { t: 13.5, pos: [MX + 0.15, 0.8, 4.2], look: [MX + 0.15, 0.7, 0] },
  { t: c[4], pos: [MX, 2.0, 7.4], look: [MX, 1.8, -1] },
  { t: 15.2, pos: [MX + 0.2, 0.9, 4.4], look: [MX + 0.2, 0.8, 0] },
  { t: 16.0, pos: [MX + 0.2, 1.3, 7.2], look: [MX + 0.2, 1.2, 0] },
  { t: 17.0, pos: [MX + 0.1, 0.9, 4.2], look: [MX + 0.1, 0.8, 0] },
  { t: c[5], pos: [MX, 2.3, 8.2], look: [MX, 2.2, 0] },
  { t: 18.85, pos: [MX + 0.2, 0.7, 4.8], look: [MX + 0.2, 1.8, 0] },
  { t: 19.55, pos: [MX + 0.2, 1.0, 4.6], look: [MX + 0.2, 0.9, 0] },
  // LAB
  { t: c[6], pos: [LX + 0.9, 2.0, 8.4], look: [LX + 0.9, 2.0, 0], cut: true },
  { t: 20.75, pos: [MON.x, 2.6, 6.4], look: [MON.x, 2.6, 0] },
  { t: 21.5, pos: [LX + 2.1, 1.5, 3.8], look: [LX + 2.1, 1.5, 0] },
  { t: 22.1, pos: [MON.x, 2.6, 6.0], look: [MON.x, 2.6, 0] },
  { t: 23.0, pos: [LX + 1.4, 1.0, 6.2], look: [LX + 1.2, 2.3, 0] },
  { t: 23.9, pos: [LX + 2.1, 1.5, 3.4], look: [LX + 2.1, 1.5, 0] },
  { t: 24.5, pos: [MON.x + 0.1, 2.5, 6.2], look: [MON.x + 0.1, 2.5, 0] },
  // ESPACIO 2
  { t: c[7], pos: GEN, look: GL, cut: true },
  { t: 26.4, pos: [TX0, 2.3, 4.2], look: [TX0, 2.25, 0.5] },
  { t: 27.6, pos: [0.4, 2.3, 6.2], look: [0.4, 2.3, 0] },
  { t: 28.5, pos: [0.0, 2.0, 5.4], look: [0.0, 2.0, 0] },
  { t: 29.5, pos: [TX0, 2.3, 4.0], look: [TX0, 2.25, 0.5] },
  { t: 30.3, pos: [-0.2, 1.4, 5.6], look: [-0.3, 1.9, 0] },
  { t: c[8], pos: [0, 2.5, 7.9], look: [0, 2.4, 0] },
  { t: 32.0, pos: [-0.5, 2.7, 6.2], look: [-0.7, 2.8, -1.0] },
  { t: 33.2, pos: [0.2, 2.5, 6.4], look: [0.2, 2.5, 0] },
  { t: 34.0, pos: [0.2, 2.3, 6.0], look: [0.2, 2.3, 0] },
  { t: 34.8, pos: [TX0, 2.0, 3.4], look: [TX0, 2.0, 0.5] },
  { t: c[9], pos: GEN, look: GL },
  { t: 36.4, pos: [AX, 2.0, 3.8], look: [AX, 2.0, 0] },
  { t: 37.4, pos: [TX0, 2.3, 4.2], look: [TX0, 2.25, 0.5] },
  { t: BALL0 - 0.05, pos: [-0.2, 2.0, 6.0], look: [-0.2, 2.0, 0] },
  { t: 39.0, pos: [0.3, 2.3, 4.0], look: [0.3, 2.25, 0.5] },
  { t: BALLHIT + 0.1, pos: [TX0 + 0.2, 2.3, 4.8], look: [TX0 + 0.2, 2.25, 0.5] },
]);

// ---------- carteles ----------
const sm = (o, px) => { const r = tag(o); if (px) r.el.style.fontSize = px + 'px'; return r; };
tag({ text: 'Espacio, 2007', big: true, off: BIG, from: -0.4, to: 2.15 });
tag({ text: 'Sin traje', at: () => T.q.set(TX0 + 0.5, TY0 - 0.8, 0.9), off: [-190, 250], from: trajeT - 0.7, to: trajeT + 0.7 });
sm({ text: '¡Y tuvo crías!', big: true, off: BIG, from: criasT - 1.1, to: c[1] - 0.05 }, 70);
tag({ text: '¿Cómo?', big: true, off: BIG, from: c[1] + 0.05, to: c[2] - 0.05 });
tag({ text: 'Tardígrado: 0,5 mm', at: () => tardi.headG.getWorldPosition(T.q), off: [-110, -300], from: tardiT - 0.1, to: musgoT + 0.9 });
sm({ text: 'Vive en el musgo', big: true, off: BIG, from: musgoT + 0.95, to: osoT - 0.1 }, 66);
tag({ text: 'Oso de agua', big: true, off: BIG, from: osoT - 0.05, to: c[3] - 0.05 });
tag({ text: 'Sin agua', big: true, off: BIG, from: c[3] + 0.05, to: encT - 0.1 });
tag({ text: 'Se encoge', big: true, off: BIG, from: encT - 0.05, to: c[4] - 0.05 });
sm({ text: 'Hasta 10 años', big: true, off: BIG, from: anosT - 0.4, to: c[5] - 0.05 }, 70);
sm({ text: 'Una gota… ¡revive!', big: true, off: BIG, from: c[5] + 0.05, to: c[6] - 0.02 }, 62);
tag({ text: 'El truco', big: true, off: BIG, from: c[6] + 0.1, to: IMPACT + 0.9 });
sm({ text: '85 % de agua', big: true, off: BIG, from: ochT - 0.3, to: tresT - 0.25 }, 66);
tag({ text: 'Solo 3 %', big: true, off: BIG, from: tresT - 0.2, to: c[7] - 0.05 });
tag({ text: 'Vacío', big: true, off: BIG, from: c[7] + 0.4, to: radT - 0.35 });
tag({ text: 'Radiación', big: true, off: BIG, from: radT - 0.3, to: menosT - 0.1 });
tag({ text: '-272 °C', big: true, off: BIG, from: menosT - 0.05, to: c[8] - 0.05 });
sm({ text: 'No es invencible', big: true, off: BIG, from: c[8] + 0.05, to: solT - 0.1 }, 68);
tag({ text: 'Sol sin filtro', big: true, off: BIG, from: solT - 0.05, to: casiT - 0.05 });
sm({ text: 'Casi todos murieron', big: true, off: BIG, from: casiT - 0.05, to: c[9] - 0.05 }, 58);
sm({ text: 'Volvió del espacio', big: true, off: BIG, from: c[9] + 0.1, to: soloT - 0.15 }, 62);
sm({ text: 'Una gota de agua', big: true, off: BIG, from: soloT - 0.1, to: END + 1 }, 66);

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
sfx(criasT - 0.3, 'pop', 0.5); sfx(criasT + 0.1, 'pop', 0.4); sfx(criasT + 0.4, 'pop', 0.4);
sfx(encT, 'puff', 0.5); sfx(apagaT, 'thud', 0.4);
sfx(HIT - 0.12, 'riser', 0.5); sfx(HIT, 'splash', 0.8); sfx(HIT + 0.05, 'thud', 0.5);
sfx(IMPACT, 'riser_to', 1); sfx(IMPACT, 'boom', 0.6);
sfx(ochT, 'tap', 0.5); sfx(tresT, 'thud', 0.6);
sfx(radT, 'clang', 0.4); sfx(radT + 0.35, 'clang', 0.3);
sfx(menosT, 'hiss', 0.5);
sfx(solT, 'riser', 0.4); sfx(casiT + 0.1, 'thud', 0.5); sfx(casiT + 0.45, 'thud', 0.4);
sfx(BALL0, 'pop', 0.5); sfx(BALLHIT, 'splash', 0.7); sfx(BALLHIT + 0.3, 'pop', 0.6);

k.follow(t => t < c[2] ? V(TX0, TY0, 0) : t < c[6] ? V(MX, 1.0, 0) : t < c[7] ? V(LX, 1.8, 0) : V(TX0, TY0, 0));
k.run(t => {
  poseTardis(t); poseSpaceStuff(t); poseMoss(t); poseLab(t); poseSpaceFx(t); poseBall(t);
  // signos de pregunta y asombro en el espacio
  tardi.headG.getWorldPosition(T.q);
  const sp = t < c[2];
  k.glyphAt(qMark, T.q, 0.0, 0.8, sp ? popIn(t, c[1] + 0.25, 6.15) : 0, 0.12 * Math.sin(t * 6));
  if (sp) { astro.head.getWorldPosition(T.p); k.glyphAt(qMark2, T.p, 0.0, 0.8, popIn(t, c[1] + 0.5, 6.15), -0.12 * Math.sin(t * 6)); k.glyphAt(bang, T.p, 0.6, 0.35, popIn(t, 2.9, 4.4), 0.1 * Math.sin(t * 7)); }
});
