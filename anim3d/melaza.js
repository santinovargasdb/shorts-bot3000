// Episodio (historia): la Gran Inundación de Melaza de Boston, 15 de enero de 1919. Decorados lado a lado en x:
//   0   CALLE del North End (gancho: la ola ya suelta; y el cierre, en verano, con el barrio que todavía huele)
//   60  DESTILERÍA (la melaza se vuelve alcohol y el alcohol, explosivos)
//   100 TRIBUNAL (la bomba anarquista, los años de juicio, el fallo y los 628.000 dólares)
//   140 PUERTO (los bomberos limpian con agua de mar; el puerto queda marrón)
//   200 CALLE del North End otra vez (la historia en orden: el tanque, la pérdida, el día templado, la ola)
// Tiempos de out/melaza/timing.json (python -m anim3d.narrar melaza).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, lamp } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('melaza', { sky: [[0, '#6fa9d8'], [0.6, '#c4def0'], [1, '#f6eedc']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const AX = 0, DX = 60, JX = 100, HX = 140, SX = 200;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const MOL = 0x4f2409, MOL2 = 0x7a3c14, MOLHI = 0xb36a30;

// ---------------- tiempos ----------------
const T = {
  ola0: at('ola'), arrasa: at('arrasa'), boston: at('boston'), agua0: at('agua'), melaza0: at('melaza'),
  tanque: at('tanque', c[1]), quince: at('quince', c[1]), ruidos: at('ruidos', c[1]), llena: at('llenarse', c[1]),
  empresa: at('empresa', c[2]), ignora: at('ignora', c[2]), senales: at('senales', c[2]),
  ocho1: at('ocho', c[3]), litros: at('litros', c[3]), pierde: at('pierde', c[3]), primer: at('primer', c[3]), pintan: at('pintan', c[3]), marron3: at('marron', c[3]), disim: at('disimular', c[3]),
  enero: at('enero', c[4]), templ: at('templado', c[4]), medio: at('mediodia', c[4]), rev: at('revienta', c[4]),
  sale5: at('sale', c[5]), ola5: at('ola', c[5]), ocho5: at('ocho', c[5]), cincu: at('cincuenta', c[5]),
  tuerce: at('tuerce', c[6]), tren: at('tren', c[6]), arranca: at('arranca', c[6]), cimien: at('cimientos', c[6]),
  enfria: at('enfriarse', c[7]), espesa: at('espesa', c[7]), pega: at('pegamento', c[7]), atrapa: at('atrapa', c[7]), caball: at('caballos', c[7]),
  mueren: at('mueren', c[8]), veint: at('veintiuna', c[8]), ciento: at('ciento', c[8]), herid: at('heridas', c[8]),
  culpa: at('culpa', c[9]), bomba: at('bomba', c[9]), pero9: at('pero', c[9]), anos: at('anos', c[9]), juicio: at('juicio', c[9]), respon: at('responsable', c[9]), paga: at('paga', c[9]), seis: at('seiscientos', c[9]),
  bomber: at('bomberos', c[10]), mar: at('mar', c[10]), puerto10: at('puerto', c[10]), marron10: at('marron', c[10]), verano: at('verano', c[10]),
  decadas: at('decadas', c[11]), vecinos: at('vecinos', c[11]), calor: at('calor', c[11]), barrio: at('barrio', c[11]), huele: at('huele', c[11]), melaza11: at('melaza', c[11]),
};
const BURST_A = -0.3;                 // en el gancho el tanque revienta enseguida
const BURST_S = T.rev + 0.05;         // en la historia, cuando dice "revienta"

// ---------------- utilidades ----------------
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const flags = [];
function makeFlag(parent, w, h, x, y, z, pole = 2.4) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, pole, 10), flat(0xe8e2d0)), 0.012); p.position.y = pole / 2; g.add(p);
  const knob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), flat(0xffd23a)), 0.012); knob.position.y = pole + 0.04; g.add(knob);
  const geo = new THREE.PlaneGeometry(w, h, 14, 2); geo.translate(w / 2 + 0.03, 0, 0);
  const map = cvTex(256, Math.round(256 * h / w), (g2, W, H) => {
    for (let i = 0; i < 13; i++) { g2.fillStyle = i % 2 ? '#ffffff' : '#c8302a'; g2.fillRect(0, i * H / 13, W, H / 13 + 1); }
    g2.fillStyle = '#26408f'; g2.fillRect(0, 0, W * 0.42, H * 7 / 13);
    g2.fillStyle = '#ffffff'; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { g2.beginPath(); g2.arc(12 + i * W * 0.08, 12 + j * H * 0.12, 4, 0, 7); g2.fill(); }
    g2.strokeStyle = '#1e1428'; g2.lineWidth = 10; g2.strokeRect(0, 0, W, H);
  });
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide })); m.position.y = pole - h / 2 - 0.05; g.add(m);
  const pos = geo.attributes.position, x0 = Float32Array.from({ length: pos.count }, (_, i) => pos.getX(i)), ph = flags.length * 1.7;
  flags.push(t => { for (let i = 0; i < pos.count; i++) { const u = x0[i] / w; pos.setZ(i, 0.1 * w * u * Math.sin(u * 7 - t * 7 + ph)); } pos.needsUpdate = true; });
  return g;
}
const rivetTex = cvTex(512, 512, (g, W, H) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#d8d8d8'; for (let j = 0; j < 6; j++) g.fillRect(0, j * H / 6, W, 6);
  g.fillStyle = '#6a6a6a'; for (let j = 0; j < 6; j++) for (let i = 0; i < 24; i++) { g.beginPath(); g.arc(i * W / 24 + 10, j * H / 6 + 14, 4, 0, 7); g.fill(); }
  for (let i = 0; i < 8; i++) { g.fillStyle = '#c4c4c4'; g.fillRect(i * W / 8, 0, 4, H); }
});
rivetTex.repeat.set(1, 1);

// ---------------- personajes de apoyo ----------------
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const small = (tn, s) => { tn.root.scale.multiplyScalar(s); tn.root.updateMatrixWorld(true); };
function cap(tn, color = 0x3d4a5c) {               // gorra de obrero (de tela, con visera)
  const g = new THREE.Group(); g.position.y = 0.16; g.rotation.x = -0.12; tn.head.add(g);
  const top = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 22, 10, 0, 2 * PI, 0, PI / 2), flat(color)), 0.016); top.scale.set(1.05, 0.55, 1.05); g.add(top);
  const vis = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 20, 1, false, -0.9, 1.8), flat(color)), 0.01); vis.position.set(0, 0.0, 0.14); g.add(vis);
}
function glasses(tn) {
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.011, 6, 20), INK); r.position.set(s * 0.118, 0.012, 0.29); tn.head.add(r); }
  const br = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.012), INK); br.position.set(0, 0.03, 0.3); tn.head.add(br);
}
function makeHorse(color = 0x9a6a3c) {
  const g = new THREE.Group(); scene.add(g);
  const m = flat(color), dark = flat(0x3a2418);
  const capg = (r, l, mm) => outlined(new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), mm), 0.02);
  const body = capg(0.27, 0.66, m); body.rotation.z = PI / 2; body.position.y = 0.95; g.add(body);
  const harness = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.03, 6, 22), flat(0x8f2433)), 0.01); harness.rotation.y = PI / 2; harness.position.set(0.2, 0.95, 0); g.add(harness);
  const neck = capg(0.13, 0.36, m); neck.position.set(0.46, 1.22, 0); neck.rotation.z = -0.62; g.add(neck);
  const mane = capg(0.05, 0.36, dark); mane.position.set(0.39, 1.31, 0); mane.rotation.z = -0.62; g.add(mane);
  const headG = new THREE.Group(); headG.position.set(0.62, 1.45, 0); g.add(headG);
  const head = capg(0.12, 0.26, m); head.rotation.z = PI / 2 + 0.55; head.position.set(0.13, -0.06, 0); headG.add(head);
  const muz = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), flat(0xd9b48a)), 0.016); muz.position.set(0.27, -0.16, 0); headG.add(muz);
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(0.08, 0.02, s * 0.112); e.rotation.y = s > 0 ? 0 : PI; headG.add(e);
    e.add(new THREE.Mesh(new THREE.CircleGeometry(0.055, 16), INK));
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), basic(0xffffff)); w.position.z = 0.002; e.add(w);
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), INK); p.position.set(0.012, 0, 0.004); e.add(p);
    const brow = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.016), INK); brow.position.set(0.0, 0.075, 0.004); brow.rotation.z = -0.35; e.add(brow);
  }
  for (const z of [-0.055, 0.055]) { const e = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.037, 0.11, 8), m), 0.01); e.position.set(-0.02, 0.14, z); headG.add(e); }
  const tailG = new THREE.Group(); tailG.position.set(-0.56, 1.02, 0); g.add(tailG);
  const tail = capg(0.05, 0.36, dark); tail.position.set(-0.06, -0.18, 0); tail.rotation.z = -0.3; tailG.add(tail);
  const legs = [[0.36, 0.13], [0.36, -0.13], [-0.36, 0.13], [-0.36, -0.13]].map(([x, z]) => {
    const lg = new THREE.Group(); lg.position.set(x, 0.78, z); g.add(lg);
    const l = capg(0.05, 0.58, m); l.position.y = -0.38; lg.add(l);
    return lg;
  });
  return { g, headG, step(t, w = 1) {
    legs.forEach((l, i) => { l.rotation.z = 0.35 * w * Math.sin(t * 9 + [0, PI, PI, 0][i]); });
    headG.rotation.z = 0.25 * Math.sin(t * 4.2) * w + 0.05 * Math.sin(t * 1.7); tailG.rotation.z = 0.25 * Math.sin(t * 3.1);
  } };
}

// =====================================================================================
// CALLE del North End (se arma dos veces: x = 0 para el gancho y el cierre, x = 200 para la historia)
// =====================================================================================
const BRICKS = ['#b5563e', '#c06a4a', '#a54a3a', '#c98a5a', '#b9604a'];
function buildStreet(X, seed) {
  const st = { X, TX: X - 5, TZ: -4.2, R: 2.2, H: 6.4 };
  surface(scene, tex.cobble({ base: '#cfc6b0', line: '#a89d84', seed }, 14, 6), 34, 14, X, 0, -1, true);
  block(scene, 0xc9c0aa, X - 17, X + 17, 0, 0.1, -5.8, -6.8, 0.016);
  // fachadas de ladrillo
  const xs = [-16, -12.4, -9.2, -5.8, -2.6, 0.8, 4.2, 7.6, 11, 14.4, 17];
  for (let i = 0; i < xs.length - 1; i++) facade(scene, X + xs[i], X + xs[i + 1], [5.2, 4.6, 5.6, 4.8, 5.0][i % 5], -6.85, { wall: BRICKS[i % 5], roof: '#5d6478', shutter: ['#3f7f5a', '#2f4f7a', '#6b3a22'][i % 3], awning: ['#3f7f5a', '#c8443a', '#d9a441'][i % 3], seed: seed + i });
  // nieve de enero en el cordón y los techos
  st.snow = [];
  for (const [x0, x1] of [[-15, -9], [-3, 2], [6, 13]]) { const s = block(scene, 0xffffff, X + x0, X + x1, 0.1, 0.18, -5.85, -6.6, 0.01); st.snow.push(s); }
  // el tanque: 10 chapas que se abren al reventar, techo cónico y la columna de melaza adentro
  const tank = new THREE.Group(); tank.position.set(st.TX, 0, st.TZ); scene.add(tank); st.tank = tank;
  st.steel = flat(0xa9a59a, { map: rivetTex, side: THREE.DoubleSide });
  st.panels = [];
  const N = 10;
  for (let i = 0; i < N; i++) {
    const piv = new THREE.Group(); piv.rotation.y = i * 2 * PI / N; tank.add(piv);
    const hinge = new THREE.Group(); hinge.position.z = st.R; piv.add(hinge);
    const geo = new THREE.CylinderGeometry(st.R, st.R, st.H, 6, 1, true, -PI / N, 2 * PI / N); geo.translate(0, st.H / 2, -st.R);
    const m = new THREE.Mesh(geo, st.steel); m.castShadow = m.receiveShadow = true; hinge.add(m);
    // costura de tinta en un borde de la chapa
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.05, st.H, 0.05), INK); seam.position.set(st.R * Math.sin(-PI / N), st.H / 2, st.R * Math.cos(-PI / N) - st.R); hinge.add(seam);
    st.panels.push({ hinge, a: i * 2 * PI / N, r: rng(seed * 31 + i)() });
  }
  const core = outlined(new THREE.Mesh(new THREE.CylinderGeometry(st.R * 0.96, st.R * 0.96, st.H, 28), flat(MOL)), 0.02); core.geometry.translate(0, st.H / 2, 0); tank.add(core); st.core = core;
  const roof = new THREE.Group(); roof.position.y = st.H; tank.add(roof); st.roof = roof;
  { const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(st.R * 1.04, 0.8, 30), st.steel), 0.03); cone.position.y = 0.4; roof.add(cone);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(st.R * 1.02, 0.05, 6, 40), INK); rim.rotation.x = PI / 2; roof.add(rim);
    const vent = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.25, 12), flat(0x7d7a70)), 0.012); vent.position.y = 0.85; roof.add(vent); }
  { const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(st.R * 1.08, st.R * 1.1, 0.25, 30), flat(0x9a9488)), 0.02); base.position.set(st.TX, 0.125, st.TZ); scene.add(base); }
  // escalera de la pared del tanque (se va con su chapa)
  { const lad = new THREE.Group(); st.panels[0].hinge.add(lad); lad.position.set(0.35, 0, 0.04);
    for (const dx of [-0.16, 0.16]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.035, st.H - 0.2, 0.035), INK); r.position.set(dx, st.H / 2, 0); lad.add(r); }
    for (let y = 0.3; y < st.H - 0.2; y += 0.35) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.03), INK); r.position.set(0, y, 0); lad.add(r); } }
  // manchas de la pérdida (se tapan al pintarlo de marrón)
  st.streaks = [];
  // chorreadura dibujada: hilo ondulado que se ensancha abajo en una gota, con contorno
  const dripTex = cvTex(128, 512, (g, W, H) => {
    g.lineCap = 'round';
    const path = () => { g.beginPath(); g.moveTo(W / 2, 4); for (let y = 4; y <= H - 70; y += 8) g.lineTo(W / 2 + 8 * Math.sin(y / 40), y); };
    g.strokeStyle = '#1e1428'; g.lineWidth = 30; path(); g.stroke(); g.strokeStyle = '#7a3c14'; g.lineWidth = 18; path(); g.stroke();
    const bx = W / 2 + 8 * Math.sin((H - 70) / 40);
    g.fillStyle = '#1e1428'; g.beginPath(); g.ellipse(bx, H - 40, 32, 36, 0, 0, 7); g.fill(); g.fillStyle = '#7a3c14'; g.beginPath(); g.ellipse(bx, H - 40, 24, 28, 0, 0, 7); g.fill();
    g.fillStyle = '#b36a30'; g.beginPath(); g.ellipse(bx - 7, H - 50, 6, 9, 0, 0, 7); g.fill();
  });
  for (const [a, h] of [[0.12, 2.4], [0.4, 3.2], [0.62, 2.0], [-0.05, 1.6], [0.28, 1.4]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, h), new THREE.MeshBasicMaterial({ map: dripTex, transparent: true }));
    m.position.set(st.TX + (st.R + 0.02) * Math.sin(a), h / 2 + 0.2, st.TZ + (st.R + 0.02) * Math.cos(a)); m.rotation.y = a; scene.add(m); st.streaks.push(m);
  }
  st.drips = [0, 1, 2, 3].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), flat(MOL2)), 0.008); m.scale.y = 1.4; scene.add(m); return m; });
  st.puddle = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), basic(MOL2)); st.puddle.rotation.x = -PI / 2; st.puddle.position.set(st.TX + 1.2, 0.012, st.TZ + st.R + 0.55); st.puddle.scale.set(1.5, 0.75, 1); scene.add(st.puddle);
  { const sg = k.sign('PURITY DISTILLING CO.', 2.6, 0.4, { bg: '#f6ecd2', fg: '#7a2f3e' }); sg.position.set(st.TX - 0.2, 3.9, st.TZ + st.R + 0.04); scene.add(sg); st.tankSign = sg; }
  // el tren elevado: columnas, viga y vías, en tramos (uno se tuerce). Empieza al lado del tanque.
  st.el = [];
  const EZ = -1.3, EY = 3.0;
  for (let x = -1.4; x <= 16; x += 3) {
    for (const dz of [-0.45, 0.45]) block(scene, 0x3f6a4f, X + x - 0.1, X + x + 0.1, 0, EY, EZ + dz + 0.1, EZ + dz - 0.1, 0.014);
    block(scene, 0x3f6a4f, X + x - 0.12, X + x + 0.12, EY - 0.35, EY, EZ + 0.6, EZ - 0.6, 0.014);
  }
  block(scene, 0x3f6a4f, X - 2.55, X - 2.35, 0, EY + 0.7, EZ + 0.6, EZ - 0.6, 0.016);   // fin de la vía (paragolpes)
  for (let x = -2.4; x < 16.5; x += 3) {
    const g = new THREE.Group(); g.position.set(X + x + 1.5, EY, EZ); scene.add(g);
    block(g, 0x4f7a5c, -1.5, 1.5, 0, 0.28, 0.55, -0.55, 0.016);
    for (let i = 0; i < 5; i++) block(g, 0x6b4a2a, -1.45 + i * 0.6, -1.25 + i * 0.6, 0.28, 0.34, 0.5, -0.5, 0.008);
    for (const dz of [-0.28, 0.28]) block(g, 0x8a8f99, -1.5, 1.5, 0.34, 0.4, dz + 0.03, dz - 0.03, 0.008);
    // reja de los costados
    for (let i = 0; i <= 6; i++) block(g, 0x2f4f3a, -1.5 + i * 0.5 - 0.02, -1.5 + i * 0.5 + 0.02, 0.28, 0.62, 0.57, 0.53, 0.006);
    block(g, 0x2f4f3a, -1.5, 1.5, 0.6, 0.64, 0.57, 0.53, 0.006);
    g.userData.x0 = g.position.x; st.el.push(g);
  }
  st.bend = st.el.reduce((b, g) => Math.abs(g.position.x - (X + 2.1)) < Math.abs(b.position.x - (X + 2.1)) ? g : b);
  // el vagón del tren sobre el tramo que se tuerce
  const car = new THREE.Group(); st.bend.add(car); car.position.set(0, 0.4, 0); st.car = car;
  block(car, 0xc8443a, -1.3, 1.3, 0.1, 1.05, 0.42, -0.42, 0.018);
  block(car, 0x6b2a22, -1.38, 1.38, 1.05, 1.18, 0.48, -0.48, 0.016);
  picture(car, 2.3, 0.45, 0, 0.72, 0.43, (g, W, H) => { g.fillStyle = '#c8443a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { g.fillStyle = '#ffe9a3'; g.fillRect(14 + i * W / 6, 10, W / 6 - 28, H - 20); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.strokeRect(14 + i * W / 6, 10, W / 6 - 28, H - 20); } }, 512);
  for (const x of [-0.85, 0.85]) k.wheel(car, x, 0.1, 0.44, 0.13);
  // la casa de madera que la ola arranca (queda el cimiento)
  st.HXp = X + 7.0;
  block(scene, 0x8f8a80, st.HXp - 1.25, st.HXp + 1.25, 0, 0.3, -2.6, -4.2, 0.016);
  const house = new THREE.Group(); house.position.set(st.HXp, 0.3, -3.4); scene.add(house); st.house = house;
  block(house, 0xd9c08a, -1.15, 1.15, 0, 2.3, 0.75, -0.75, 0.02);
  picture(house, 2.25, 2.25, 0, 1.15, 0.76, (g, W, H) => {
    for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#e2cb98' : '#d6bd85'; g.fillRect(0, i * H / 14, W, H / 14); g.strokeStyle = '#a8864f'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, i * H / 14); g.lineTo(W, i * H / 14); g.stroke(); }
    for (const [x, y] of [[0.18, 0.15], [0.62, 0.15], [0.18, 0.55]]) { g.fillStyle = '#5b7fa8'; g.fillRect(x * W, y * H, W * 0.22, H * 0.26); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(x * W, y * H, W * 0.22, H * 0.26); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.strokeRect(x * W - 4, y * H - 4, W * 0.22 + 8, H * 0.26 + 8); }
    g.fillStyle = '#7a4b2a'; g.fillRect(W * 0.62, H * 0.52, W * 0.22, H * 0.48); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(W * 0.62, H * 0.52, W * 0.22, H * 0.48); g.strokeRect(3, 3, W - 6, H - 6);
  }, 384);
  { const tri = new THREE.Shape([new THREE.Vector2(-1.35, 0), new THREE.Vector2(1.35, 0), new THREE.Vector2(0, 0.9)]);
    const rg = new THREE.ExtrudeGeometry(tri, { depth: 1.7, bevelEnabled: false }); rg.translate(0, 0, -0.85);
    const rf = outlined(new THREE.Mesh(rg, flat(0x6d5a4a)), 0.022); rf.position.set(0, 2.3, 0); house.add(rf); }
  { const ch = block(house, 0x8a4a3a, 0.5, 0.8, 2.6, 3.4, 0.1, -0.2, 0.014); }
  // farol, reloj de calle y cartel del almacén
  lamp(scene, X - 1.9, -2.5); lamp(scene, X + 4.3, -2.4);
  const clk = new THREE.Group(); clk.position.set(X + 3.0, 0, -2.7); scene.add(clk); st.clock = clk;
  block(clk, 0x2b2f3a, -0.05, 0.05, 0, 2.3, 0.05, -0.05, 0.012);
  { const face = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 28), flat(0xfff7e0)), 0.02); face.rotation.x = PI / 2; face.position.y = 2.45; clk.add(face);
    for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(i % 3 ? 0.018 : 0.03, 8), INK); d.position.set(0.27 * Math.sin(i * PI / 6), 2.45 + 0.27 * Math.cos(i * PI / 6), 0.045); clk.add(d); } }
  st.hands = [0.17, 0.26].map((l, i) => { const g = new THREE.Group(); g.position.set(0, 2.45, 0.05 + i * 0.004); clk.add(g); const m = new THREE.Mesh(new THREE.PlaneGeometry(i ? 0.03 : 0.045, l), INK); m.position.y = l / 2; g.add(m); return g; });
  // termómetro colgado del mismo poste
  st.thermo = new THREE.Group(); st.thermo.position.set(X + 3.0, 1.3, -2.62); scene.add(st.thermo);
  picture(st.thermo, 0.42, 1.3, 0, 0, 0, (g, W, H) => { g.fillStyle = '#f6ecd2'; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 30); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#ffffff'; g.fillRect(W / 2 - 12, 30, 24, H - 110); g.strokeRect(W / 2 - 12, 30, 24, H - 110); g.fillStyle = '#d63c3c'; g.beginPath(); g.arc(W / 2, H - 60, 30, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#1e1428'; for (let i = 0; i < 8; i++) g.fillRect(W / 2 + 18, 40 + i * (H - 130) / 8, 22, 5); }, 256);
  st.mercury = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 1), basic(0xd63c3c)); st.mercury.geometry.translate(0, 0.5, 0); st.mercury.position.set(0, -0.42, 0.01); st.thermo.add(st.mercury);
  makeFlag(scene, 0.75, 0.45, X + 0.3, 0.1, -5.6, 3.4);
  // la melaza: piso que cubre la calle y la ola con rulo
  st.floor = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), flat(MOL)); st.floor.receiveShadow = true; scene.add(st.floor);
  st.floorHi = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: MOLHI, transparent: true, opacity: 0.55 })); st.floorHi.rotation.x = -PI / 2; scene.add(st.floorHi);
  const prof = [[-5, 0], [-5, 0.55], [-3.4, 0.85], [-2.2, 1.45], [-1.3, 2.25], [-0.6, 2.9], [0.1, 3.2], [0.75, 3.12], [1.15, 2.8], [1.12, 2.45], [0.85, 2.28], [0.6, 2.48], [0.38, 2.25], [0.45, 1.5], [0.85, 0.6], [1.3, 0]];
  const shape = new THREE.Shape(prof.map(p => new THREE.Vector2(p[0], p[1])));
  const wgeo = new THREE.ExtrudeGeometry(shape, { depth: 8.2, bevelEnabled: false, curveSegments: 6 }); wgeo.translate(0, 0, -5.8);
  const wave = new THREE.Group(); scene.add(wave); st.wave = wave;
  const wm = outlined(new THREE.Mesh(wgeo, flat(0x66320f)), 0.05); wave.add(wm);
  // brillos dibujados sobre la cara del frente (la que ve la cámara)
  // banda clara que sigue la cresta (como el brillo de un líquido espeso) y una línea de brillo encima
  const top = prof.slice(2, 8), band = (off0, off1, col, z) => {
    const pts = [...top.map(p => [p[0], p[1] - off0]), ...top.slice().reverse().map(p => [p[0], p[1] - off1])];
    const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])))), basic(col)); m.position.z = z; wave.add(m); return m;
  };
  band(0.05, 0.5, MOLHI, 2.415); band(0.1, 0.19, 0xe9b06a, 2.425);
  st.blobs = Array.from({ length: 3 }, (_, i) => { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07 + 0.02 * i, 12, 10), flat(i % 2 ? MOL : MOL2)), 0.01); wave.add(b); return b; });
  // gotas que salpica la ola (tamaño real, sin escalar al animar)
  st.spl = Array.from({ length: 6 }, (_, i) => { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05 + 0.02 * (i % 3), 10, 8), flat(MOL2)), 0.008); scene.add(b); return b; });
  // escombros: chapas caídas, barriles y un carro
  st.debris = [];
  for (const [dx, dz, ry, w] of [[-3.0, 1.6, 0.4, 1.2], [3.0, 1.7, -0.7, 0.9], [-2.6, -0.3, 1.1, 1.0]]) { const b = block(scene, 0x8a8478, -w / 2, w / 2, 0, 0.06, 0.35, -0.35, 0.01); b.position.set(X + dx, 0, dz); b.rotation.y = ry; st.debris.push(b); }
  for (const [dx, dz] of [[2.4, 0.5], [-3.7, 0.6]]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.55, 14), flat(0x8a5a33)), 0.014); b.rotation.z = PI / 2; b.position.set(X + dx, 0.22, dz); scene.add(b); st.debris.push(b); }
  return st;
}
const SA = buildStreet(AX, 3), SS = buildStreet(SX, 9);
SA.keys = [[BURST_A + 0.15, -3.6], [c[1], 5.6]];
SS.decay = true;
SS.keys = [[BURST_S + 0.15, -3.6], [c[5], -2.6], [T.ocho5, -0.7], [T.cincu, 0.5], [T.tuerce, 1.7], [T.arranca, 5.7], [c[7], 15.6]];
k.cloud(AX - 3, 7.4, -14, 1.3); k.cloud(AX + 3.2, 8.6, -14, 1.0); k.cloud(AX + 0.4, 10.2, -14, 0.9);
k.cloud(SX - 3, 7.6, -14, 1.2); k.cloud(SX + 2.6, 8.8, -14, 1.0); k.cloud(SX - 0.3, 10.4, -14, 0.9); k.cloud(SX + 6, 7.4, -14, 1.1);
k.birds([[AX, 6.2, 0], [AX, 7.0, 6]], -8); k.birds([[SX, 6.4, 2], [SX, 7.2, 8], [SX, 5.8, 11]], -8);

// estado de cada calle en el instante t. El frente de la ola avanza por puntos [tiempo, x relativo a la calle].
function frontX(st, t) {
  const ks = st.keys; if (t <= ks[0][0]) return st.X + ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return st.X + lerp(ks[i - 1][1], ks[i][1], (t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]));
  return st.X + ks[ks.length - 1][1];
}
function timeAt(st, xr) {
  const ks = st.keys;
  for (let i = 1; i < ks.length; i++) if (xr <= ks[i][1]) return lerp(ks[i - 1][0], ks[i][0], (xr - ks[i - 1][1]) / (ks[i][1] - ks[i - 1][1]));
  return 9e9;
}
function poseStreet(st, t, { tb, paint, molOn, cleanTank, summer }) {
  const b = t >= tb;
  // chapas que se abren como una flor; techo que salta y cae
  st.panels.forEach((p, i) => {
    const u = b ? back(lin(t, tb, tb + 0.5)) : 0;
    const shake = b ? 0 : 0.006 * Math.sin(t * 47 + i * 2) * win(t, tb - 0.8, tb, 0.1);
    p.hinge.rotation.x = (0.2 + 0.16 * p.r) * u + shake; p.hinge.position.z = st.R + 0.9 * u * (0.5 + p.r);
    p.hinge.parent.visible = !cleanTank;
  });
  st.roof.visible = !cleanTank;
  const ru = b ? lin(t, tb, tb + 1.0) : 0;
  st.roof.position.set(-1.6 * ru, st.H + 2.2 * Math.sin(PI * ru) - (st.H - 0.5) * ru * ru, -0.8 * ru); st.roof.rotation.set(0, 0, 1.2 * ru);
  st.core.visible = !cleanTank; st.core.scale.y = b ? Math.max(0.08, 1 - prog(t, tb + 0.05, tb + 1.2) * 0.92) : 1;
  // pintura: de acero gris a marrón
  const pk = paint(t);
  st.steel.color.setHex(0xa9a59a).lerp(new THREE.Color(0x6e4122), pk);
  st.streaks.forEach(m => { m.visible = !b && !cleanTank; m.material.opacity = 1 - 0.85 * pk; });
  st.tankSign.visible = !b;
  st.drips.forEach((m, i) => { const u = (t * 0.7 + i * 0.29) % 1, s = st.streaks[i]; m.visible = !b && !cleanTank; if (!m.visible) return; m.position.set(s.position.x + 0.05 * Math.sin(s.rotation.y), s.position.y - s.geometry.parameters.height / 2 + 0.05 - 1.0 * u * u, s.position.z + 0.08); });
  st.puddle.visible = !b && !cleanTank;
  st.snow.forEach(s => { s.visible = !summer; });
  // la ola
  const fx = frontX(st, t), wOn = b && molOn(t) && fx < st.X + 15.5;
  st.wave.visible = wOn;
  if (wOn) {
    const hk = Math.max(back(lin(t, tb + 0.05, tb + 0.6)) * (st.decay ? lerp(1, 0.6, prog(t, tb + 3, tb + 7)) : 1), 0.01);
    st.wave.position.set(fx, 0, 0); st.wave.scale.set(1, hk, 1);
    st.blobs.forEach((m, i) => { const u = ((t * 1.3 + i / 9) % 1); m.position.set(0.95 - 0.7 * u, 3.1 - 1.2 * u * u + 0.08 * Math.sin(t * 5 + i), 2.2 - (i % 3) * 0.25); m.scale.set(1, 1 / hk, 1); });
  }
  st.spl.forEach((m, i) => { const u = ((t * 1.6 + i / 10) % 1); m.visible = wOn; if (!wOn) return; m.position.set(fx + 1.0 + 1.1 * u, 0.4 + 2.8 * st.wave.scale.y * u * (1.2 - u), -1.2 + (i * 0.77) % 3.4); });
  // piso de melaza detrás del frente
  const on = b && molOn(t);
  st.floor.visible = st.floorHi.visible = on;
  if (on) {
    const x0 = st.TX - 3, x1 = Math.min(fx + 0.3, st.X + 17), lv = 0.48 + 0.04 * Math.sin(t * 1.5);
    st.floor.scale.set(Math.max(x1 - x0, 0.01), lv, 8.6); st.floor.position.set((x0 + x1) / 2, lv / 2, -1.5);
    st.floorHi.scale.set(Math.max(x1 - x0 - 0.5, 0.01), 0.5, 1); st.floorHi.position.set((x0 + x1) / 2, lv + 0.005, 2.3 + 0.08 * Math.sin(t * 2));
  }
  st.debris.forEach((d, i) => { d.visible = on && frontX(st, t) > d.position.x + 0.5; if (d.visible) d.position.y = (d.geometry.type === 'CylinderGeometry' ? 0.2 : 0) + 0.44 + 0.03 * Math.sin(t * 2 + i); });
  // el tren elevado se tuerce cuando pasa la ola
  const bendT = timeAt(st, st.bend.userData.x0 - st.X - 0.4), bk = b && !summer ? back(lin(t, bendT, bendT + 0.5)) : 0;
  st.bend.rotation.set(0.1 * bk, 0, -0.14 * bk); st.bend.position.y = 3.0 - 0.32 * bk;
  st.car.position.set(0.35 * bk, 0.4 + 0.05 * bk, 0.2 * bk); st.car.rotation.set(0.18 * bk, 0, -0.14 * bk);
  // la casa: se va de su cimiento, flotando
  const ht = timeAt(st, st.HXp - st.X - 1.3), hu = b ? prog(t, ht, ht + 1.6) : 0;
  st.house.position.set(st.HXp + 2.2 * hu, 0.3 + 0.5 * Math.sin(PI * Math.min(hu * 1.3, 1)) + 0.2 * hu, -3.4 + 0.3 * hu); st.house.rotation.set(0.04 * hu, 0.12 * hu, -0.2 * hu + 0.03 * Math.sin(t * 3) * hu);
  if (summer) { st.house.position.set(st.HXp, 0.3, -3.4); st.house.rotation.set(0, 0, 0); }
  // reloj y termómetro
  const ck = prog(t, T.enero, T.medio + 0.1);
  st.hands[0].rotation.z = -(PI / 6) * (10 + 2 * ck); st.hands[1].rotation.z = -2 * PI * (0.25 + 0.75 * ck);
  if (summer) { st.hands[0].rotation.z = -PI / 6 * 4; st.hands[1].rotation.z = -PI; }
  st.mercury.scale.y = summer ? 0.85 : 0.12 + 0.45 * prog(t, T.templ - 0.3, T.templ + 0.7);
}

// =====================================================================================
// DESTILERÍA (x = 60)
// =====================================================================================
surface(scene, tex.bricks({ base: '#b5664a', mortar: '#8a4a36', seed: 4, rows: 10, cols: 5 }, 8, 3), 24, 8, DX, 4, -2.6);
surface(scene, tex.planks({ base: '#9a6a40', line: '#6b4426', n: 8 }, 10, 6), 24, 12, DX, 0.001, 1, true);
{ const sg = k.sign('PURITY DISTILLING CO.', 3.0, 0.5, { bg: '#f6ecd2', fg: '#7a2f3e' }); sg.position.set(DX + 0.2, 3.35, -2.55); scene.add(sg); }
for (const x of [-3.4, 3.6]) picture(scene, 1.0, 1.4, DX + x, 2.4, -2.58, (g, W, H) => { g.fillStyle = '#9fc4e0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); });
// barriles de melaza
const barrel = (x, z, label, col = 0x8a5a33) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.9, 20), flat(col)), 0.018); b.position.y = 0.45; g.add(b);
  for (const y of [0.15, 0.75]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.025, 6, 24), INK); r.rotation.x = PI / 2; r.position.y = y; g.add(r); }
  if (label) { const s = k.sign(label, 0.6, 0.2, { bg: '#f6ecd2', fg: '#1e1428' }); s.position.set(0, 0.48, 0.35); g.add(s); }
  return g;
};
barrel(DX - 2.7, -1.6, 'MELAZA'); barrel(DX - 2.0, -1.9, 'MELAZA'); barrel(DX - 2.4, -0.9, 'MELAZA');
// el alambique de cobre con su serpentín
const still = new THREE.Group(); still.position.set(DX - 0.3, 0, -1.5); scene.add(still);
{ const pot = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.75, 26, 18), flat(0xd08a4a)), 0.03); pot.scale.y = 0.85; pot.position.y = 0.95; still.add(pot);
  const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.45, 22), flat(0x5a5f6d)), 0.02); base.position.y = 0.22; still.add(base);
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.18), basic(0xffa040)); fire.position.set(0, 0.22, 0.71); still.add(fire); still.userData.fire = fire;
  const neck = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.6, 18), flat(0xd08a4a)), 0.02); neck.position.y = 1.85; still.add(neck);
  const helm = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), flat(0xd08a4a)), 0.016); helm.position.y = 2.2; still.add(helm);
  const arm = new THREE.CatmullRomCurve3([V(0, 2.25, 0), V(0.6, 2.35, 0.05), V(1.3, 2.0, 0.1), V(1.6, 1.6, 0.1)]);
  still.add(outlined(new THREE.Mesh(new THREE.TubeGeometry(arm, 20, 0.06, 8), flat(0xd08a4a)), 0.012));
  const cond = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.1, 18), flat(0x8a9aa8)), 0.018); cond.position.set(1.7, 1.05, 0.1); still.add(cond);
  for (const y of [0.7, 1.0, 1.3]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.02, 6, 22), INK); r.rotation.x = PI / 2; r.position.set(1.7, y, 0.1); still.add(r); }
  const tap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 8), flat(0xd08a4a)), 0.01); tap.rotation.z = PI / 2; tap.position.set(2.0, 0.6, 0.15); still.add(tap);
  for (const [dx, dy] of [[-0.25, 1.05], [0.28, 0.85]]) { const rv = new THREE.Mesh(new THREE.CircleGeometry(0.03, 8), INK); rv.position.set(dx, dy, 0.73); still.add(rv); }
}
const alcBarrel = barrel(DX + 1.95, -1.0, 'ALCOHOL', 0xa8743f);
const dropA = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(0xcdeefa)), 0.01); dropA.scale.y = 1.3; scene.add(dropA);
// cajón de explosivos con obuses
const crate = new THREE.Group(); crate.position.set(DX + 3.3, 0, -1.2); scene.add(crate);
block(crate, 0x8a6a3a, -0.6, 0.6, 0, 0.55, 0.45, -0.45, 0.02);
for (const y of [0.18, 0.38]) block(crate, 0x6b4f2a, -0.62, 0.62, y, y + 0.05, 0.47, 0.45, 0.008);
{ const s = k.sign('EXPLOSIVOS', 1.0, 0.26, { bg: '#d63c3c', fg: '#ffffff' }); s.position.set(0, 0.3, 0.48); crate.add(s); }
const shells = [-0.38, -0.13, 0.12, 0.37].map((x, i) => {
  const g = new THREE.Group(); crate.add(g); g.position.set(x, 0.5, -0.05 + (i % 2) * 0.1); g.userData.s0 = 1;
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 14), flat(0xd9a441)), 0.012); b.position.y = 0.25; g.add(b);
  const tip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 14), flat(0x5a5f6d)), 0.012); tip.position.y = 0.61; g.add(tip);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.104, 0.05, 14), flat(0xb5523e)); band.position.y = 0.08; g.add(band);
  return g;
});
const steam = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(m); return m; });
const bucket = new THREE.Group(); scene.add(bucket);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 16), flat(0x9aa0b0)), 0.012); bucket.add(b); const m = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), basic(MOL)); m.rotation.x = -PI / 2; m.position.y = 0.11; bucket.add(m); }
const pour = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1, 8), flat(MOL)); pour.geometry.translate(0, -0.5, 0); scene.add(pour);

// =====================================================================================
// TRIBUNAL (x = 100)
// =====================================================================================
surface(scene, tex.planks({ base: '#8a5a33', line: '#5f3a1e', n: 10 }, 12, 3), 26, 9, JX, 4.5, -3.0);
surface(scene, tex.tiles({ base: '#d9c9a8', line: '#a8946f', n: 4, seed: 6 }, 10, 6), 26, 12, JX, 0.001, 1, true);
k.plane(scene, INK, 26, 0.06, JX, 1.22, -2.98);
block(scene, 0x6b3a22, JX - 1.7, JX + 1.7, 0, 1.45, -1.7, -2.5); block(scene, 0x8a4f2e, JX - 1.8, JX + 1.8, 1.45, 1.55, -1.65, -2.55);
picture(scene, 3.2, 1.2, JX, 0.72, -1.69, (g, W, H) => { g.fillStyle = '#6b3a22'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 8; for (const x of [0.06, 0.38, 0.7]) g.strokeRect(W * x, 16, W * 0.24, H - 32); });
{ const seal = picture(scene, 1.0, 1.0, JX, 3.2, -2.95, (g, W, H) => { g.fillStyle = '#d9a441'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 6, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#26408f'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 34, 0, 7); g.fill(); g.font = '800 70px Montserrat'; g.fillStyle = '#ffd23a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⚖', W / 2, H / 2 + 4); g.font = '800 44px Montserrat'; g.fillText('MASS.', W / 2, H / 2 + 6); }); seal.userData.s0 = 1; }
makeFlag(scene, 0.75, 0.45, JX + 2.6, 0, -2.6, 2.8);
// atril del empresario
block(scene, 0x7a4a2a, JX - 2.65, JX - 1.95, 0, 1.05, 0.15, -0.35); block(scene, 0x8a5a33, JX - 2.75, JX - 1.85, 1.05, 1.12, 0.2, -0.4);
// la pila de papeles del juicio y el calendario
const papers = Array.from({ length: 16 }, (_, i) => { const m = block(scene, i % 2 ? 0xfaf6ea : 0xeee6d2, -0.3, 0.3, 0, 0.05, 0.22, -0.22, 0.006); m.position.set(JX + 1.15 + 0.03 * Math.sin(i * 2.3), 1.55 + i * 0.055, -2.0); m.rotation.y = 0.15 * Math.sin(i * 1.7); return m; });
const calendar = new THREE.Group(); calendar.position.set(JX - 1.0, 3.0, -2.9); scene.add(calendar);
const calPages = [1919, 1920, 1921, 1922, 1923, 1924, 1925].map((y, i) => { const s = k.sign(String(y), 0.9, 0.55, { bg: '#ffffff', fg: i === 6 ? '#c8302a' : '#1e1428' }); s.position.z = 0.002 * i; calendar.add(s); return s; });
{ const top = block(calendar, 0xc8302a, -0.45, 0.45, 0.27, 0.4, 0.03, -0.03, 0.01); }
const gavel = new THREE.Group(); scene.add(gavel);
{ const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.3, 14), flat(0x6b3a22)), 0.012); hd.rotation.z = PI / 2; hd.position.y = 0.32; gavel.add(hd); const hn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8), flat(0x8a5a33)), 0.008); hn.position.y = 0.14; gavel.add(hn); }
const stampR = k.sign('RESPONSABLE', 1.2, 0.3, { bg: '#d63c3c', fg: '#ffffff' }); stampR.position.set(JX + 0.7, 2.85, -1.55); stampR.rotation.z = 0.12; scene.add(stampR);
// bolsas de dinero
const bags = [[-0.55, 0], [0.0, 0.1], [0.55, 0], [-0.28, 0.42], [0.28, 0.42]].map(([x, y], i) => {
  const g = new THREE.Group(); g.position.set(JX + 1.0 + x, 1.55 + y * 0.55, -1.9 + (i < 3 ? 0.15 : -0.05)); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), flat(0xd9c08a)), 0.016); b.scale.set(1, 0.95, 0.9); b.position.y = 0.2; g.add(b);
  const nk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.12, 10), flat(0xd9c08a)), 0.01); nk.position.y = 0.43; g.add(nk);
  const s = k.sign('$', 0.18, 0.18, { bg: '#d9c08a', fg: '#2f6b3a' }); s.position.set(0, 0.2, 0.2); g.add(s);
  return g;
});
// globo de pensamiento con la bomba anarquista
const bubble = new THREE.Group(); scene.add(bubble);
{ const bg = new THREE.Mesh(new THREE.CircleGeometry(0.62, 30), basic(0xffffff)); bg.scale.y = 0.8; bubble.add(bg); const ol = new THREE.Mesh(new THREE.CircleGeometry(0.66, 30), INK); ol.scale.y = 0.8; ol.position.z = -0.005; bubble.add(ol);
  for (const [x, y, r] of [[-0.55, -0.62, 0.1], [-0.75, -0.85, 0.06]]) { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 16), basic(0xffffff)); d.position.set(x, y, 0); bubble.add(d); const o = new THREE.Mesh(new THREE.CircleGeometry(r + 0.03, 16), INK); o.position.set(x, y, -0.005); bubble.add(o); }
  const bomb = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), basic(0x2b2f3a)); bomb.position.set(-0.05, -0.05, 0.01); bubble.add(bomb);
  const shine = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), basic(0x8a8f99)); shine.position.set(-0.13, 0.04, 0.02); bubble.add(shine);
  const nz = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.12), basic(0x5a5f6d)); nz.position.set(0.12, 0.2, 0.015); nz.rotation.z = -0.6; bubble.add(nz);
  const fuse = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.03), INK); fuse.position.set(0.25, 0.32, 0.02); fuse.rotation.z = 0.5; bubble.add(fuse); }
bubble.userData.s0 = 0.62;

// =====================================================================================
// PUERTO (x = 140): muelle con melaza, agua marrón, barco de bomberos que tira agua de mar
// =====================================================================================
const harborTex = cvTex(256, 256, (g, W) => { g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, W, W); g.lineCap = 'round'; for (let i = 0; i < 14; i++) { const x = (i * 97) % W, y = (i * 61) % W; g.strokeStyle = i % 3 ? '#94704a' : '#b8946a'; g.lineWidth = 6; for (const dx of [-W, 0, W]) { g.beginPath(); g.arc(x + dx, y, 16, 0.15 * PI, 0.85 * PI); g.stroke(); } } });
harborTex.wrapS = harborTex.wrapT = THREE.RepeatWrapping; harborTex.repeat.set(10, 6);
surface(scene, harborTex, 40, 30, HX, -0.35, -12, true);
surface(scene, tex.planks({ base: '#a8743f', line: '#7a4f2a', n: 8 }, 3, 8), 30, 4, HX, 0.0, 2.0, true);
block(scene, 0x6b4a2a, HX - 15, HX + 15, -0.6, 0.0, 0.0, -0.2, 0.016);
for (let x = -14; x <= 14; x += 1.6) block(scene, 0x5a3a20, HX + x - 0.1, HX + x + 0.1, -0.8, 0.25, 0.1, -0.1, 0.012);
const pierMol = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic(MOL2)); pierMol.rotation.x = -PI / 2; pierMol.position.set(HX + 0.3, 0.01, 1.7); scene.add(pierMol);
// edificios del muelle al fondo y la otra orilla
for (let i = 0; i < 6; i++) facade(scene, HX - 16 + i * 5.4, HX - 11 + i * 5.4, 3.5 + (i % 3) * 0.6, -24, { wall: BRICKS[i % 5], roof: '#5d6478', seed: 40 + i });
k.cloud(HX - 2, 8, -26, 1.6); k.cloud(HX + 4, 9.5, -26, 1.3); k.birds([[HX, 5.6, 3], [HX, 6.4, 9]], -9);
const boat = new THREE.Group(); boat.position.set(HX - 1.2, -0.35, -3.2); scene.add(boat);
{ block(boat, 0xc8302a, -2.0, 2.0, 0, 0.7, 0.7, -0.7, 0.024); block(boat, 0x1e1428, -2.05, 2.05, 0, 0.14, 0.72, -0.72, 0.01);
  const bow = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.7, 3, 1, false, 0, PI), flat(0xc8302a)), 0.024); bow.rotation.set(0, 0, 0); bow.scale.set(1, 1, 1); bow.position.set(2.0, 0.35, 0); bow.rotation.y = 0; boat.add(bow);
  block(boat, 0xf6f2e4, -1.3, 0.4, 0.7, 1.6, 0.5, -0.5, 0.02); block(boat, 0x2b2f3a, -1.4, 0.5, 1.6, 1.7, 0.55, -0.55, 0.014);
  picture(boat, 1.5, 0.4, -0.45, 1.25, 0.51, (g, W, H) => { for (let i = 0; i < 4; i++) { g.fillStyle = '#9fd0ea'; g.fillRect(10 + i * W / 4, 8, W / 4 - 20, H - 16); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.strokeRect(10 + i * W / 4, 8, W / 4 - 20, H - 16); } }, 384);
  const stack = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.7, 14), flat(0x2b2f3a)), 0.014); stack.position.set(-0.9, 2.05, 0); boat.add(stack);
  const s = k.sign('ENGINE 31', 1.3, 0.28, { bg: '#ffffff', fg: '#c8302a' }); s.position.set(-0.45, 0.4, 0.71); boat.add(s); }
const cannon = new THREE.Group(); cannon.position.set(0.9, 1.0, 0); boat.add(cannon);
{ block(cannon, 0x5a5f6d, -0.12, 0.12, -0.3, 0, 0.12, -0.12, 0.01); const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.6, 10), flat(0xd9a441)), 0.01); b.rotation.z = -PI / 2 + 0.6; b.position.set(0.22, 0.12, 0); cannon.add(b); }
const jets = Array.from({ length: 56 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045 + 0.02 * (i % 3), 8, 6), new THREE.MeshBasicMaterial({ color: i % 4 ? 0xbfe8ff : 0xffffff, transparent: true, opacity: 0.9 })); scene.add(m); return m; });
const nozzle = new THREE.Group(); scene.add(nozzle); { const n = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.3, 10), flat(0xd9a441)), 0.008); n.position.y = 0.12; nozzle.add(n); }
const smokeB = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0xdcdcdc, transparent: true })); scene.add(m); return m; });
const gulls = [];

// ---------------- personajes ----------------
const fleer = makeToon({ shirt: 0x3d5a80, hair: 0x4a3222, detail: ['buttons', 'belt'] }); cap(fleer, 0x5a4a3a); scene.add(fleer.root);
const obrero = makeToon({ shirt: 0x5a7fa8, hair: 0x23262d, mustache: true, detail: ['apron'], trim: 0x8a6a4a }); cap(obrero, 0x3d4a5c); scene.add(obrero.root);
const mujer = makeToon({ shirt: 0xb84a5a, hair: 0x6b3a22, detail: ['apron', 'collar'], trim: 0xf3ecd8 }); scene.add(mujer.root);
const kid1 = makeToon({ shirt: 0xd9a441, hair: 0x4a3222, detail: ['stripes'] }), kid2 = makeToon({ shirt: 0x3f8f5a, hair: 0x23262d, detail: ['buttons'] }); cap(kid2, 0x8a3a3a); scene.add(kid1.root, kid2.root);
const painter = makeToon({ shirt: 0xf1ede0, hair: 0x6b4a2a, detail: ['apron'], trim: 0x9aa0b0, hat: { type: 'boater', color: 0xf1ede0, band: 0x6e4122 } }); scene.add(painter.root);
const stuck = makeToon({ shirt: 0x8a5a33, hair: 0x2b2118, mustache: true, hat: { type: 'bowler', color: 0x2b2f3a }, detail: ['collar', 'buttons'] }); scene.add(stuck.root);
const fire1 = makeToon({ shirt: 0x26324a, hair: 0x23262d, hat: { type: 'kepi', color: 0x26324a }, detail: ['buttons', 'belt', 'badge'] }), fire2 = makeToon({ shirt: 0x26324a, hair: 0x6b4a2a, mustache: true, hat: { type: 'kepi', color: 0x26324a }, detail: ['buttons', 'belt', 'badge'] });
scene.add(fire1.root, fire2.root);
const destil = makeToon({ shirt: 0xe3d6a6, hair: 0x4a3222, mustache: true, detail: ['apron', 'collar'], trim: 0x6b4a2a }); cap(destil, 0x6b4a2a); scene.add(destil.root);
const boss = makeToon({ shirt: 0x2b2f3a, hair: 0x9a9aa8, mustache: true, hat: { type: 'top', color: 0x1e1e26, band: 0x8f2433 }, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(boss.root);
const judge = makeToon({ shirt: 0x1e1e26, hair: 0xd8d8e0, detail: ['collar'], trim: 0xffffff }); glasses(judge); scene.add(judge.root);
const vecino = makeToon({ shirt: 0xf3e3c2, hair: 0x9a9aa8, mustache: true, hat: { type: 'boater', color: 0xe8c56a, band: 0x8f2433 }, detail: ['collar', 'tie'] }); scene.add(vecino.root);
const vecina = makeToon({ shirt: 0x6fa0c8, hair: 0xd8d8e0, detail: ['apron', 'collar'], trim: 0xffffff }); scene.add(vecina.root);
const horse = makeHorse(0x9a6a3c);
const cupK = [kid1, kid2].map(() => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.12, 12), flat(0x9aa0b0)), 0.008); scene.add(m); return m; });
const roller = new THREE.Group(); scene.add(roller);
{ const r = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.32, 12), flat(0x6e4122)), 0.01); r.rotation.z = PI / 2; r.position.y = 0.5; roller.add(r); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 6), INK); h.position.y = 0.25; roller.add(h); }
const ladder = new THREE.Group(); scene.add(ladder);
for (const dx of [-0.22, 0.22]) { const r = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.0, 0.06), flat(0x9a6a40)), 0.008); r.position.set(dx, 1.5, 0); ladder.add(r); }
for (let y = 0.3; y < 3.0; y += 0.38) { const r = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.05), flat(0x9a6a40)), 0.006); r.position.set(0, y, 0); ladder.add(r); }
const paintBand = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic(0x6e4122)); paintBand.geometry.translate(0, -0.5, 0); scene.add(paintBand);
const walkersS = [
  k.walker({ toon: { shirt: 0x8a3a5a, hair: 0x23262d, detail: ['apron'], trim: 0xf3ecd8 }, cx: SX + 1.2, z: -3.3, speed: 0.6, off: 2, dir: 1, span: 8 }),
  k.walker({ toon: { shirt: 0x2b2f3a, hair: 0x4a3222, hat: { type: 'bowler', color: 0x2b2f3a }, mustache: true, detail: ['collar', 'tie'] }, cx: SX + 1.2, z: -3.3, speed: 0.55, off: 9.5, dir: -1, span: 8 }),
  k.walker({ toon: { shirt: 0x3f8f5a, hair: 0x6b3a22, hat: { type: 'fedora', color: 0x5a4a3a } }, cx: SX + 1.2, z: -3.3, speed: 0.6, off: 5.8, dir: 1, span: 8 }),
];
const walkersA = [
  k.walker({ toon: { shirt: 0xd9a441, hair: 0x23262d, hat: { type: 'boater', color: 0xf1ede0, band: 0x26408f } }, cx: AX + 1.2, z: -3.3, speed: 0.55, off: 3, dir: 1, span: 8 }),
  k.walker({ toon: { shirt: 0xb84a5a, hair: 0x6b3a22, detail: ['apron'], trim: 0xffffff }, cx: AX + 1.2, z: -3.3, speed: 0.5, off: 11, dir: -1, span: 8 }),
];

// ---------------- partículas ----------------
const sparks = Array.from({ length: 8 }, () => k.glyph('✦', '#fff1a8', 0.3));
const bang = k.glyph('!', '#ffd23a', 0.5), bang2 = k.glyph('!', '#ffd23a', 0.5), qm = k.glyph('?', '#ffd23a', 0.55);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const dustA = k.puffs(5), dustB = k.puffs(5), dustC = k.puffs(4), stampP = k.puffs(5);
const speed = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });
// sol de verano y líneas de olor
const sun = new THREE.Group(); scene.add(sun);
{ sun.add(new THREE.Mesh(new THREE.CircleGeometry(0.85, 30), basic(0xffd23a))); const ol = new THREE.Mesh(new THREE.CircleGeometry(0.93, 30), INK); ol.position.z = -0.01; sun.add(ol);
  for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.42), basic(0xffb83a)); r.position.set(1.25 * Math.sin(i * PI / 6), 1.25 * Math.cos(i * PI / 6), 0); r.rotation.z = -i * PI / 6; sun.add(r); } }
const aroma = Array.from({ length: 6 }, (_, i) => {
  const pts = Array.from({ length: 9 }, (_, j) => V(0.09 * Math.sin(j * 1.2 + i), j * 0.12, 0));
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.045, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? MOL2 : MOLHI, transparent: true })); scene.add(m); return m;
});
const flowers = new THREE.Group(); flowers.position.set(SX + 0.9, 0.5, 1.2); scene.add(flowers);
for (let i = 0; i < 5; i++) { const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), flat([0xffffff, 0xf4a3b6, 0xffd23a][i % 3])), 0.01); f.position.set(-0.2 + i * 0.1, 0.18 + 0.05 * (i % 2), 0); flowers.add(f); const st2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 4), basic(0x3f7f3a)); st2.position.set(-0.2 + i * 0.1, 0.08, 0); flowers.add(st2); }

// ---------------- posar ----------------
const head = { fleer: V(0, 0, 0), obrero: V(0, 0, 0), mujer: V(0, 0, 0), kid1: V(0, 0, 0), painter: V(0, 0, 0), stuck: V(0, 0, 0), fire1: V(0, 0, 0), fire2: V(0, 0, 0), destil: V(0, 0, 0), boss: V(0, 0, 0), judge: V(0, 0, 0), vecino: V(0, 0, 0), vecina: V(0, 0, 0), horse: V(0, 0, 0), tankTop: V(0, 0, 0) };
const toCam = (v, y = 1.45) => V(v.x, y, 6);
const sweatAt = (on, hp, t) => sweat.forEach((m, i) => { const u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(hp.x + s * (0.3 + 0.25 * u), hp.y + 0.22 + 0.3 * u - 0.6 * u * u, hp.z + 0.3); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
const inHook = t => t < c[1], inSum = t => t >= c[11];
const inStreetS = t => t >= c[1] && t < c[9];

function poseHook(t) {
  poseStreet(SA, t, { tb: inSum(t) ? -99 : BURST_A, paint: () => 1, molOn: tt => tt < c[1], cleanTank: inSum(t), summer: inSum(t) });
  walkersA.forEach(w => { w.root.visible = false; });
  if (inHook(t)) {
    // el que huye delante de la ola, en diagonal hacia la cámara
    const fx = frontX(SA, t), x = Math.max(AX - 1.2, fx + 2.2), z = lerp(0.3, 1.8, lin(t, 0.6, c[1]));
    const run = prog(t, 0.55, 0.75);
    const p = { x, z, face: lerp(-0.4, PI / 2 - 0.8, run), walk: run, phase: (x - AX + 1.2) / 1.7, stride: 0.85, lean: 0.22 * run, look: run > 0.5 ? V(x + 0.8, 1.5, 6) : V(SA.TX, 3.5, SA.TZ + 2),
      ...moodAt(t, [[0, 'neutral'], [0.3, 'surprised'], [T.agua0, 'worried'], [T.melaza0, 'surprised']]), y: hop(t, 0.3, 0.16) };
    p.handL = V(x - 0.25, 1.75, z + 0.2); p.handR = V(x + 0.25, 1.75, z + 0.2); p.wL = p.wR = prog(t, 0.3, 0.5);
    P(fleer, p, t, 0); fleer.head.getWorldPosition(head.fleer);
    dustA(t, 0.62, AX - 1.2, 0.2, -1);
  } else hide(fleer);
  // cierre: verano, el barrio que todavía huele
  if (inSum(t)) {
    const vx = AX + 0.6, vz = 0.9; let p;
    if (t < T.vecinos + 0.1) p = { ...go(t, c[11] - 0.1, T.vecinos + 0.1, AX + 3.2, vx, 0.46), z: vz, mood: 'happy' };
    else p = { x: vx, z: vz, face: -0.35, squash: settle(t, T.vecinos + 0.1) * breathe(t), look: t < T.huele ? V(AX - 0.1, 1.0, 2.8) : V(vx, 1.5, 6),
      ...moodAt(t, [[0, 'happy'], [T.calor, 'neutral'], [T.barrio, 'sly'], [T.huele, 'surprised'], [T.melaza11 + 0.2, 'happy']]), y: hop(t, T.huele, 0.14), lean: t > T.calor && t < T.huele ? 0.06 : 0 };
    if (t >= T.calor && t < T.huele + 0.2) { p.handR = V(vx + 0.12 + 0.02 * Math.sin(t * 9), 1.55, vz + 0.34); p.wR = win(t, T.calor, T.huele + 0.2, 0.15); }
    if (t >= T.huele + 0.2) { p.handL = V(vx - 0.28, 1.25, vz + 0.3); p.handR = V(vx + 0.3, 1.25, vz + 0.3); p.wL = p.wR = prog(t, T.huele + 0.2, T.huele + 0.45); }
    P(vecino, p, t, 1); vecino.head.getWorldPosition(head.vecino);
    const wx = AX - 0.7, wz = 0.55;
    const q = { x: wx, z: wz, face: 0.45, squash: breathe(t, 2), look: t < T.barrio ? toCam(head.vecino) : V(wx, 1.45, 6), ...moodAt(t, [[0, 'neutral'], [T.decadas, 'happy'], [T.huele, 'happy']]), y: hop(t, T.huele + 0.1, 0.1) };
    q.handL = talk(t, wx, wz, -1, 1); q.wL = win(t, T.decadas, T.calor, 0.2); q.handR = V(wx + 0.12, 1.55, wz + 0.34); q.wR = win(t, T.huele + 0.1, END + 1, 0.2);
    P(vecina, q, t, 2); vecina.head.getWorldPosition(head.vecina);
  } else hide(vecino, vecina);
  // líneas de olor que suben del empedrado (entre los dos vecinos y alrededor)
  aroma.forEach((m, i) => { const u = ((t * 0.5 + i / 6) % 1), on = inSum(t) && t > T.calor - 0.2; m.visible = on; if (!on) return; m.position.set(AX - 2.1 + i * 0.85 + (i > 2 ? 0.6 : 0), 0.05 + 0.6 * u, -0.2 + (i % 2) * 0.3); m.material.opacity = Math.sin(PI * u) * 0.85; m.rotation.y = 0.3 * Math.sin(t + i); });
  sun.visible = inSum(t); sun.position.set(AX + 2.4, 7.0, -9); sun.rotation.z = t * 0.3;
}

function poseStory(t) {
  poseStreet(SS, t, { tb: BURST_S, paint: tt => prog(tt, T.pintan, T.disim + 0.4), molOn: () => true, cleanTank: false, summer: false });
  head.tankTop.set(SS.TX, SS.H + 0.6, SS.TZ);
  walkersS.forEach(w => { w.root.visible = (t >= T.quince - 0.1 && t < c[2]) || (t >= T.disim - 0.1 && t < c[4]) || (t >= T.rev - 0.3 && t < BURST_S - 0.05); });
  // ---- f2-f3 (frases 1 y 2): el obrero oye los ruidos del tanque; el jefe (poseCourt) no le hace caso ----
  { const lis = win(t, T.ruidos - 0.1, c[2] - 0.05, 0.12);
    SS.tank.rotation.z = t < BURST_S ? 0.014 * Math.sin(t * 38) * lis : 0; SS.tank.position.x = SS.TX + (t < BURST_S ? 0.03 * Math.sin(t * 31) * lis : 0); }
  if (t >= c[1] - 0.1 && t < c[3] + 0.1) {
    const x = SX - 2.6, z = 1.0, toB = prog(t, c[2] - 0.1, c[2] + 0.25);
    const p = { x, z, face: lerp(-0.3, 0.3, toB), squash: breathe(t), look: t < T.ruidos - 0.1 ? V(x - 1.5, 3.4, 3.6) : t < c[2] ? V(x, 1.5, 6) : V(SX - 0.9, 1.5, 3.4),
      ...moodAt(t, [[0, 'neutral'], [T.quince, 'surprised'], [T.ruidos, 'worried'], [T.empresa, 'worried']]), y: hop(t, T.quince, 0.12) };
    p.handR = t < T.ruidos - 0.1 ? V(x - 0.45, 1.9, z - 0.1) : V(x + 0.25, 1.6, z + 0.25); p.wR = win(t, T.tanque - 0.1, c[2] - 0.05, 0.15);
    p.handL = talk(t, x, z, -1); p.wL = win(t, T.quince, c[2], 0.2) * 0.7;
    P(obrero, p, t, 3); obrero.head.getWorldPosition(head.obrero);
  }
  // ---- f4: la pérdida, los chicos juntando melaza y el pintor ----
  if (t >= c[3] - 0.1 && t < c[4]) {
    const kz = 0.0;
    [[kid1, SS.TX + 0.7, 0.45, 4], [kid2, SS.TX + 1.75, -0.4, 5]].forEach(([tn, x, f, kk], i) => {
      const p = { x, z: kz + i * 0.15, face: t < T.pintan + 0.2 ? f : f * 0.5, crouch: t < T.pintan + 0.2 ? 0.45 + 0.12 * Math.sin(t * 3 + i) : 0.1, look: t < T.pintan + 0.2 ? V(SS.puddle.position.x, 0.1, SS.puddle.position.z) : V(x, 1.2, 6),
        ...moodAt(t, [[0, 'happy'], [T.pintan + 0.2, 'surprised'], [T.disim, 'happy']]), y: hop(t, T.pintan + 0.2 + i * 0.1, 0.1) };
      p.handR = V(x + 0.15 * (i ? -1 : 1), 0.45 + 0.12 * Math.max(0, Math.sin(t * 4 + i)), kz + i * 0.15 + 0.32); p.wR = 1;
      P(tn, p, t, kk); small(tn, 0.72); tn.hand(1, tmp); cupK[i].visible = true; cupK[i].position.set(tmp.x, tmp.y + 0.05, tmp.z);
      if (i === 0) tn.head.getWorldPosition(head.kid1);
    });
    // el pintor, parado delante del tanque y de 3/4 a cámara, pinta con un rodillo de palo largo
    const px = SS.TX - 1.05, pz = -1.1, rx = SS.TX - 1.95, rzS = SS.TZ + Math.sqrt(SS.R * SS.R - 1.95 * 1.95) + 0.12;
    const sw = Math.sin((t - T.pintan) * 3.4), ry = 2.0 + 0.9 * sw;
    const pp = { x: px, z: pz, face: 0.25, squash: breathe(t, 3), look: t < T.disim ? V(rx, ry, rzS) : V(px, 1.5, 6),
      ...moodAt(t, [[0, 'neutral'], [T.pintan, 'happy'], [T.disim, 'sly']]), y: hop(t, T.disim, 0.1) };
    const hold = prog(t, T.pierde, T.pintan - 0.2);
    pp.handL = V(px - 0.36, 1.1 + 0.22 * sw, pz + 0.2); pp.wL = hold; pp.handR = talk(t, px, pz, 1, 4); pp.wR = 0.35 * win(t, T.disim, END, 0.2);
    P(painter, pp, t, 6); painter.head.getWorldPosition(head.painter);
    // palo del rodillo: de la mano izquierda (lado de afuera) al tanque
    painter.hand(0, tmp); const tip = tmp2.set(rx, lerp(1.0, ry, hold), rzS);
    ladder.visible = false; roller.visible = hold > 0.05;
    roller.position.copy(tmp); roller.lookAt(tip); roller.rotateX(PI / 2);
    { const d = tmp.distanceTo(tip); roller.children[0].position.y = d; roller.children[1].scale.y = d / 0.5; roller.children[1].position.y = d / 2; }
    paintBand.visible = false;
  } else { hide(kid1, kid2, painter); ladder.visible = roller.visible = paintBand.visible = false; cupK.forEach(m => { m.visible = false; }); }
  // ---- f5-f6: el día templado, el tanque revienta y la gente huye delante de la ola ----
  if (t >= c[4] && t < c[7]) {
    const runT = BURST_S + 0.4;
    [[obrero, SX - 1.3, 0.95, 3, 0, 2.6], [mujer, SX - 0.15, 0.35, 7, 0.2, 3.8]].forEach(([tn, x0, z0, kk, dl, gap], j) => {
      let p;
      if (t < runT + dl) {
        p = { x: x0, z: z0, face: j ? -0.4 : 0.35, squash: breathe(t, j), look: t < T.medio ? V(x0, 1.5, 6) : V(SS.TX, 3.2, SS.TZ + 2),
          ...moodAt(t, [[0, 'happy'], [T.rev - 0.3, 'worried'], [BURST_S, 'surprised']]), y: hop(t, BURST_S + 0.05 + 0.1 * j, 0.22) };
        if (j === 0 && t < T.rev - 0.3) { p.handL = talk(t, x0, z0, -1, 2); p.wL = 0.7; p.look = t < T.templ ? V(x0, 1.5, 6) : V(SX + 3.0, 1.4, -2.6); }
        if (j === 1 && t < T.rev - 0.3) { p.handL = V(x0 - 0.18, 0.95, z0 + 0.3); p.wL = 1; p.look = toCam(head.obrero); }
        if (t >= BURST_S) { p.handL = V(x0 - 0.25, 1.75, z0 + 0.2); p.handR = V(x0 + 0.25, 1.75, z0 + 0.2); p.wL = p.wR = prog(t, BURST_S, BURST_S + 0.15); }
      } else {
        const x = Math.max(x0 + 1.4 * (t - runT - dl), frontX(SS, t) + gap), z = z0 + 0.12 * (t - runT - dl);
        p = { x, z, face: PI / 2 - 0.75, walk: 1, phase: (x - x0) / 1.7, stride: 0.85, lean: 0.22, look: V(x + 0.8, 1.5, 6), mood: 'surprised', handL: V(x - 0.25, 1.75, z + 0.2), handR: V(x + 0.25, 1.75, z + 0.2), wL: 1, wR: 1 };
        if (x > SX + 14) { hide(tn); return; }
      }
      P(tn, p, t, kk); tn.head.getWorldPosition(head[j ? 'mujer' : 'obrero']);
    });
    dustB(t, runT, SX - 1.3, 0.95, -1); dustC(t, runT + 0.2, SX - 0.15, 0.35, -1);
  } else if (!(t >= c[1] - 0.1 && t < c[3] + 0.1)) hide(obrero, mujer);
  if (!(t >= c[4] && t < c[7])) hide(mujer);
  // ---- f8-f9: atrapados en la melaza espesa; los bomberos llegan ----
  if (t >= c[7] - 0.05 && t < c[9]) {
    const sx = SX + 0.6, sz = 0.95, lv = SS.floor.visible ? SS.floor.scale.y : 0.48;
    const tug = Math.sin(t * 5);
    const p = { x: sx, y: lv - 0.6 + 0.03 * tug, z: sz, face: -0.3, squash: breathe(t), look: t < T.atrapa ? V(sx, 0.3, sz + 0.9) : t < c[8] + 0.6 ? V(sx, 1.5, 6) : toCam(head.fire1),
      ...moodAt(t, [[0, 'surprised'], [T.espesa, 'effort'], [T.pega + 0.2, 'worried'], [T.atrapa + 0.3, 'effort'], [c[8], 'worried']]), lean: 0.1 * tug * win(t, T.espesa, c[8], 0.2) };
    p.handL = V(sx - 0.3, lv + 0.45 + 0.1 * tug, sz + 0.25); p.handR = V(sx + 0.3, lv + 0.45 - 0.1 * tug, sz + 0.25); p.wL = p.wR = win(t, T.espesa, c[8] + 0.8, 0.2);
    if (t >= c[8] + 0.8) { p.handR = V(sx + 0.42, 1.25, sz + 0.2); p.wR = prog(t, c[8] + 0.8, c[8] + 1.1); }
    P(stuck, p, t, 8); stuck.head.getWorldPosition(head.stuck);
    horse.g.visible = true; horse.g.position.set(SX - 1.3, lv - 0.62, 0.15); horse.g.rotation.y = -0.3; horse.step(t, 0.5);
    horse.headG.getWorldPosition(head.horse);
    // el bombero que llega vadeando por la derecha y le da la mano
    if (t >= c[8] - 0.1) {
      const t0 = c[8] - 0.1, ex = SX + 1.5, ez = 1.35, x = lerp(SX + 4.4, ex, prog(t, t0, t0 + 1.5)), arr = prog(t, t0 + 1.3, t0 + 1.6);
      const q = { x, y: lv - 0.42, z: ez, face: lerp(-PI / 2 + 0.5, -0.35, arr), walk: 1 - arr, phase: (t - t0) * 1.3, stride: 0.4, look: t > c[8] + 2.2 ? V(x - 0.2, 1.5, 6) : head.stuck.clone(), ...moodAt(t, [[0, 'worried']]) };
      if (t > t0 + 1.3) { q.handL = V(sx + 0.48, 1.25, sz + 0.25); q.wL = arr; }
      P(fire1, q, t, 9); fire1.head.getWorldPosition(head.fire1);
      hide(fire2);
    } else hide(fire1, fire2);
  } else { hide(stuck); horse.g.visible = false; if (!(t >= c[10] - 0.1 && t < c[11] + 0.1)) hide(fire1, fire2); }
  flowers.visible = false;
}

function poseDistillery(t) {
  const on = false;
  still.userData.fire.scale.y = 1 + 0.3 * Math.sin(t * 13);
  steam.forEach((m, i) => { const u = (t * 0.6 + i / 5) % 1; m.visible = on; m.position.set(DX - 0.3 + 0.1 * Math.sin(i * 2 + t), 2.4 + 1.4 * u, -1.5 + 0.1 * i); m.scale.setScalar(0.5 + 1.2 * u); m.material.opacity = 0.75 * (1 - u); });
  const du = (t * 1.5) % 1; dropA.visible = on; dropA.position.set(DX + 1.95, 0.6 - 0.0 * du, -0.85); dropA.position.set(DX - 0.3 + 2.3 - 0.02, 0.58 - 0.05 * du, -1.35); dropA.position.y = 0.58 - 0.0; dropA.position.set(DX + 2.03, 0.62 - 0.55 * du * du + 0.0, -1.35 + 0.0); dropA.position.x = DX - 0.3 + 2.15; dropA.position.y = 0.6 - 0.12 * du; dropA.position.z = -1.35;
  dropA.position.set(DX - 0.3 + 2.15, 0.6 - 0.12 * du, -1.35 + 0.15);
  shells.forEach((s, i) => S(s, on ? back(lin(t, T.explos - 0.05 + i * 0.1, T.explos + 0.25 + i * 0.1)) : 0));
  if (on) {
    const x = DX + 0.95, z = -0.2;
    const p = { x, z, face: -0.3, squash: breathe(t), look: t < T.alcohol ? V(DX - 0.3, 1.6, -1.2) : t < T.explos ? V(DX + 1.9, 0.9, -1.0) : V(x, 1.5, 6),
      ...moodAt(t, [[0, 'neutral'], [T.alcohol, 'happy'], [T.explos, 'surprised']]), y: hop(t, T.explos + 0.1, 0.16) };
    const pourK = win(t, c[2] + 0.1, T.alcohol - 0.05, 0.2);
    p.handR = V(x - 0.5, 1.6, z - 0.4); p.handL = V(x - 0.4, 1.45, z - 0.25); p.wR = p.wL = pourK;
    if (t > T.explos) { p.handL = V(x - 0.25, 1.75, z + 0.2); p.handR = V(x + 0.25, 1.75, z + 0.2); p.wL = p.wR = prog(t, T.explos, T.explos + 0.2); }
    P(destil, p, t, 11); destil.head.getWorldPosition(head.destil);
    bucket.visible = pourK > 0.05; destil.hand(1, tmp); bucket.position.set(tmp.x + 0.05, tmp.y - 0.05, tmp.z); bucket.rotation.set(0, 0, 0.9 * pourK);
    pour.visible = pourK > 0.6; pour.position.set(tmp.x - 0.12, tmp.y - 0.05, tmp.z); pour.scale.set(1, Math.max(0.01, tmp.y - 1.75), 1);
    if (!(tmp.y - 1.75 > 0.05)) pour.visible = false;
  } else { hide(destil); bucket.visible = pour.visible = false; }
}

function poseCourt(t) {
  const on = t >= c[9] - 0.1 && t < c[10] + 0.1;
  // el empresario
  const bx = JX - 2.3, bz = 0.45;
  if (on) {
    const p = { x: bx, z: bz, face: 0.35, squash: breathe(t), look: t < T.pero9 ? V(bx, 1.5, 6) : t < T.respon ? V(JX, 2.1, -1.8) : V(bx, 1.5, 6),
      ...moodAt(t, [[0, 'sly'], [T.bomba, 'angry'], [T.pero9, 'neutral'], [T.anos, 'worried'], [T.respon, 'surprised'], [T.paga + 0.2, 'worried']]), y: hop(t, T.respon + 0.05, 0.18) };
    if (t < T.pero9) { p.handR = V(bx + 0.45, 1.55 + 0.05 * Math.sin(t * 9), bz + 0.2); p.wR = win(t, T.culpa - 0.1, T.pero9, 0.2); p.handL = talk(t, bx, bz, -1, 3); p.wL = 0.6; }
    else if (t >= T.respon) { p.handL = V(bx - 0.24, 1.6, bz + 0.18); p.handR = V(bx + 0.24, 1.6, bz + 0.18); p.wL = p.wR = prog(t, T.respon, T.respon + 0.2); }
    P(boss, p, t, 12); boss.head.getWorldPosition(head.boss);
    // el auditor (juez) detrás del estrado
    const jx = JX - 0.3, jz = -2.1;
    const q = { x: jx, y: 0.72, z: jz, face: 0.05, squash: breathe(t, 2), look: t < T.pero9 ? toCam(head.boss) : t < T.respon ? V(JX + 1.15, 2.1, -1.6) : V(jx, 1.9, 6),
      ...moodAt(t, [[0, 'neutral'], [T.bomba + 0.2, 'sly'], [T.respon - 0.2, 'angry'], [T.paga, 'neutral']]) };
    const hit = T.respon - 0.08, gk = Math.max(0, Math.sin(PI * lin(t, hit - 0.35, hit + 0.12)));
    q.handR = V(jx + 0.5, 1.95 + 0.35 * gk, jz + 0.3); q.wR = win(t, T.juicio, T.paga, 0.2);
    if (t >= T.anos && t < T.respon - 0.4) { q.handL = V(jx + 0.6, 1.75 + 0.1 * Math.sin(t * 8), jz + 0.25); q.wL = 1; }
    P(judge, q, t, 13); judge.head.getWorldPosition(head.judge);
    judge.hand(1, tmp); gavel.visible = q.wR > 0.3; gavel.position.set(tmp.x, tmp.y - 0.12, tmp.z); gavel.rotation.set(0, 0, -1.2 * (1 - gk));
  } else if (t >= c[2] - 0.1 && t < c[3] + 0.1) {
    const sx = SX - 0.8, sz = 0.9;
    const p = { x: sx, z: sz, face: -0.35, squash: breathe(t), look: t < T.ignora ? V(SX - 2.2, 1.5, 3.0) : toCam(V(sx, 0, 0)), ...moodAt(t, [[0, 'sly'], [T.ignora, 'angry'], [T.senales + 0.2, 'sly']]) };
    p.handR = V(sx + 0.5, 1.4 + 0.12 * Math.sin(t * 11), sz + 0.3); p.wR = win(t, T.ignora - 0.2, c[3], 0.15); p.handL = talk(t, sx, sz, -1, 3); p.wL = 0.6;
    P(boss, p, t, 12); boss.head.getWorldPosition(head.boss); hide(judge); gavel.visible = false;
  } else { hide(boss, judge); gavel.visible = false; }
  // globo con la bomba
  bubble.position.set(bx + 0.78, 2.5 + 0.04 * Math.sin(t * 3), bz + 0.2); S(bubble, on ? popIn(t, T.bomba - 0.1, T.pero9 + 0.1) : 0);
  // papeles que se apilan y el calendario que pasa los años
  const np = on ? 2 + 14 * prog(t, T.anos - 0.2, T.respon - 0.2) : 0;
  papers.forEach((m, i) => { m.visible = on && i < np; });
  const yi = on ? Math.min(6, Math.floor(7 * lin(t, T.anos - 0.25, T.respon - 0.15))) : 0;
  calPages.forEach((s, i) => { s.visible = i === yi; }); calendar.visible = t < T.paga - 0.05;
  S(stampR, on ? back(lin(t, T.respon - 0.05, T.respon + 0.2)) * (1 - prog(t, T.paga - 0.25, T.paga)) : 0);
  bags.forEach((g, i) => S(g, on ? back(lin(t, T.seis - 0.3 + i * 0.12, T.seis - 0.05 + i * 0.12)) : 0));
}

function poseHarbor(t) {
  const on = t >= c[10] - 0.1 && t < c[11] + 0.1;
  boat.position.y = -0.35 + 0.05 * Math.sin(t * 2); boat.rotation.z = 0.02 * Math.sin(t * 1.6);
  cannon.rotation.y = 0.25 * Math.sin(t * 1.3);
  const src = cannon.getWorldPosition(tmp3).clone().add(V(0.35, 0.3, 0));
  // el bombero del muelle con la manguera
  const fx = HX + 1.1, fz = 2.5;
  if (on) {
    const p = { x: fx, z: fz, face: -0.15, squash: breathe(t), look: t < T.mar - 0.1 ? V(HX - 0.4, 0.6, 3.4) : V(fx - 0.2, 1.5, 6.5),
      ...moodAt(t, [[0, 'effort'], [T.mar, 'happy'], [T.marron10, 'worried'], [T.verano, 'surprised']]), y: hop(t, T.verano, 0.12) };
    p.handR = V(fx - 0.38, 1.0 + 0.04 * Math.sin(t * 7), fz + 0.2); p.handL = V(fx - 0.15, 0.92, fz + 0.3); p.wR = p.wL = 1;
    if (t >= T.marron10) { p.handL = V(fx - 0.05, 1.55, fz + 0.3); p.wL = prog(t, T.marron10, T.marron10 + 0.2); }
    P(fire2, p, t, 10); fire2.head.getWorldPosition(head.fire2);
  }
  fire2.hand(1, tmp2); const hsrc = tmp2.clone();
  nozzle.visible = on; nozzle.position.copy(hsrc); nozzle.rotation.set(0, 0, 1.2);
  jets.forEach((m, i) => {
    const lane = i % 2, u = ((t * (lane ? 1.4 : 0.9) + i / jets.length) % 1);
    m.visible = on; if (!on) return;
    if (lane === 0) {          // cañón del barco
      const tx = HX + 0.4 + 0.5 * Math.sin(t * 1.3), tz = 1.4;
      m.position.set(lerp(src.x, tx, u), lerp(src.y, 0.1, u) + 2.6 * 4 * u * (1 - u), lerp(src.z, tz, u));
    } else {                   // manguera del bombero
      const tx = HX - 0.6 + 0.3 * Math.sin(t * 2), tz = 2.0;
      m.position.set(lerp(hsrc.x, tx, u), lerp(hsrc.y, 0.05, u) + 0.5 * 4 * u * (1 - u), lerp(hsrc.z, tz, u));
    }
    m.material.opacity = 0.9 * (1 - prog(u, 0.85, 1));
  });
  smokeB.forEach((m, i) => { const u = (t * 0.5 + i / 4) % 1; m.visible = on; m.position.set(HX - 1.2 - 0.9 - 0.6 * u, 2.4 + 1.3 * u, -3.2); m.scale.setScalar(0.6 + 1.2 * u); m.material.opacity = 0.7 * (1 - u); });
  pierMol.scale.set(lerp(5, 1.6, prog(t, T.mar, T.verano)), 1.6, 1); pierMol.visible = on;
  harborTex.offset.set(t * 0.03, t * 0.015);
}

// ---------------- cámara ----------------
const ST = SX, TXs = SS.TX;
const HC = t => frontX(SA, t) + 1.45;               // centro entre la cresta de la ola y el que huye
const SC = t => frontX(SS, t) + 2.0;
k.shots([
  // gancho (calle x = 0): el tanque revienta y la ola persigue al hombre
  { t: 0, pos: [AX + 0.2, 1.7, 12.5], look: [AX - 1.4, 2.6, -1.5] },
  { t: T.arrasa + 0.1, pos: [HC(T.arrasa + 0.1) + 0.9, 2.0, 9.0], look: [HC(T.arrasa + 0.1) + 0.6, 1.6, -0.5] },
  { t: 1.35, glide: true, pos: [HC(1.35) + 0.9, 2.0, 9.0], look: [HC(1.35) + 0.6, 1.6, -0.5] },
  { t: T.boston - 0.05, pos: [HC(T.boston - 0.05) + 0.6, 1.7, 5.8], look: [HC(T.boston - 0.05) + 0.7, 1.5, 0.3] },
  { t: 2.2, glide: true, pos: [HC(2.2) + 0.6, 1.7, 5.8], look: [HC(2.2) + 0.7, 1.5, 0.3] },
  { t: 2.75, glide: true, pos: [HC(2.75) + 0.6, 1.7, 5.8], look: [HC(2.75) + 0.7, 1.5, 0.3] },
  { t: T.agua0 - 0.1, pos: [HC(T.agua0 - 0.1) + 1.2, 4.2, 12], look: [HC(T.agua0 - 0.1) + 0.8, 1.2, -0.5] },
  { t: 3.4, glide: true, pos: [HC(3.4) + 1.2, 4.2, 12], look: [HC(3.4) + 0.8, 1.2, -0.5] },
  { t: T.melaza0 - 0.1, pos: [frontX(SA, T.melaza0 - 0.1) + 3.6, 1.2, 9.0], look: [frontX(SA, T.melaza0 - 0.1) + 2.4, 2.2, 0.5] },
  { t: c[1] - 0.15, glide: true, pos: [frontX(SA, c[1]) + 3.6, 1.2, 9.0], look: [frontX(SA, c[1]) + 2.4, 2.2, 0.5] },
  // el tanque (calle x = 200): ruidos raros, la empresa no hace caso
  { t: c[1], pos: [ST - 3.2, 3.2, 14.0], look: [ST - 4.0, 3.2, -3], cut: true },
  { t: T.quince - 0.15, pos: [ST - 3.6, 1.0, 5.5], look: [ST - 4.6, 3.6, -2.5] },
  { t: T.ruidos - 0.15, pos: [ST - 2.5, 1.5, 4.2], look: [ST - 2.6, 1.6, 1.0] },
  { t: c[2], pos: [ST - 1.7, 1.7, 8.2], look: [ST - 1.7, 1.5, 0.8] },
  { t: T.ignora - 0.1, pos: [ST - 0.8, 1.6, 4.2], look: [ST - 0.8, 1.55, 0.9] },
  // la pérdida y la pintura
  { t: c[3], pos: [TXs + 0.4, 3.0, 13.5], look: [TXs - 0.2, 3.3, -3] },
  { t: T.litros - 0.15, pos: [TXs - 0.6, 0.9, 6.5], look: [TXs - 0.8, 3.8, -2.5] },
  { t: T.pierde - 0.1, pos: [TXs + 1.25, 1.3, 7.2], look: [TXs + 1.2, 1.15, -1.8] },
  { t: T.primer + 0.1, pos: [TXs + 1.22, 1.0, 4.9], look: [TXs + 1.22, 0.7, -0.4] },
  { t: T.pintan - 0.1, pos: [TXs - 1.2, 1.9, 4.2], look: [TXs - 1.5, 1.8, -1.6] },
  { t: T.disim - 0.1, pos: [TXs + 0.6, 3.0, 13], look: [TXs + 0.2, 3.2, -2.5] },
  // el día templado y el reventón
  { t: c[4], pos: [ST - 0.7, 1.7, 7.4], look: [ST - 0.7, 1.45, -0.5], cut: true },
  { t: T.templ - 0.1, pos: [ST + 3.0, 1.4, 0.6], look: [ST + 3.0, 1.4, -2.6] },
  { t: T.medio - 0.15, pos: [ST + 3.0, 2.35, 0.8], look: [ST + 3.0, 2.4, -2.7] },
  { t: T.rev - 0.3, pos: [ST - 3.0, 3.0, 13.5], look: [ST - 4.2, 3.0, -2.5] },
  // la ola
  { t: c[5] - 0.05, pos: [SC(c[5]), 2.2, 12.5], look: [SC(c[5]), 1.9, -1] },
  { t: T.ocho5 - 0.1, pos: [frontX(SS, (T.ocho5 + T.cincu) / 2) + 3.0, 1.5, 8.0], look: [frontX(SS, (T.ocho5 + T.cincu) / 2) + 2.2, 1.8, 0.0] },
  { t: T.cincu - 0.1, pos: [SC(T.cincu), 2.0, 11], look: [SC(T.cincu), 1.8, -0.5] },
  { t: c[6] - 0.3, pos: [SC(c[6]), 2.0, 11], look: [SC(c[6]), 1.8, -0.5], glide: true },
  // el tren elevado y la casa
  { t: c[6] - 0.05, pos: [ST + 2.6, 2.4, 12.5], look: [ST + 2.2, 2.6, -1.3] },
  { t: T.arranca - 0.15, pos: [ST + 8.0, 2.6, 12.5], look: [ST + 7.8, 2.3, -3] },
  // atrapados en la melaza
  { t: c[7] - 0.05, pos: [ST + 0.0, 2.3, 8.4], look: [ST - 0.05, 1.0, -0.3] },
  { t: T.pega - 0.1, pos: [ST + 0.6, 1.5, 3.8], look: [ST + 0.6, 1.2, 0.5] },
  { t: T.atrapa - 0.1, pos: [ST - 0.75, 1.4, 3.6], look: [ST - 0.85, 1.0, 0.2] },
  // las víctimas
  { t: c[8], pos: [ST + 0.0, 2.3, 9.6], look: [ST + 0.0, 1.0, -0.3] },
  { t: T.ciento - 0.1, pos: [ST + 0.95, 1.55, 6.0], look: [ST + 0.95, 1.2, 0.8] },
  // tribunal
  { t: c[9], pos: [JX - 1.9, 1.75, 4.4], look: [JX - 1.9, 1.5, -0.5], cut: true },
  { t: T.bomba - 0.1, pos: [JX - 1.9, 1.95, 4.8], look: [JX - 1.9, 1.85, 0.0] },
  { t: T.pero9 - 0.05, pos: [JX, 2.3, 7.0], look: [JX, 1.8, -1.5] },
  { t: T.juicio, pos: [JX - 0.1, 2.3, 5.0], look: [JX - 0.1, 2.2, -2] },
  { t: T.respon - 0.25, pos: [JX + 0.0, 2.2, 5.4], look: [JX + 0.0, 2.1, -1.6] },
  { t: T.paga - 0.05, pos: [JX + 0.45, 1.75, 4.6], look: [JX + 0.45, 1.6, -1.6] },
  // puerto
  { t: c[10], pos: [HX + 0.45, 2.4, 9.5], look: [HX + 0.4, 1.3, -1], cut: true },
  { t: T.mar - 0.05, pos: [HX + 0.9, 1.6, 6.0], look: [HX + 0.8, 1.35, 1.6] },
  { t: T.marron10 - 0.1, pos: [HX + 0.2, 3.8, 11], look: [HX + 0.0, 0.6, -5] },
  // cierre: el barrio en verano
  { t: c[11], pos: [AX - 0.2, 1.9, 7.6], look: [AX - 0.2, 1.5, -1], cut: true },
  { t: T.calor - 0.1, pos: [AX - 0.05, 1.4, 6.4], look: [AX - 0.05, 1.1, 0.5] },
  { t: T.huele - 0.15, pos: [AX + 0.5, 1.7, 3.6], look: [AX + 0.45, 1.6, 0.6] },
  { t: T.melaza11 + 0.15, pos: [AX - 0.1, 3.2, 12.5], look: [AX - 0.3, 2.5, -2] },
]);

// ---------------- carteles ----------------
const TOPV = () => tmp3.copy(head.tankTop);
tag({ text: 'Boston, 1919', big: true, off: BIG, from: -0.3, to: T.agua0 - 0.1 });
tag({ text: '¿Agua?', big: true, off: BIG, from: T.agua0, to: T.melaza0 - 0.05 });
tag({ text: '¡MELAZA!', big: true, off: BIG, from: T.melaza0, to: c[1] });
tag({ text: 'Puerto de Boston', big: true, off: BIG, from: c[1] + 0.15, to: T.quince - 0.05 });
tag({ text: '15 metros', big: true, off: BIG, from: T.quince, to: T.ruidos - 0.1 });
tag({ text: '¡Ruidos raros!', big: true, off: BIG, from: T.ruidos, to: c[2] - 0.05 });
tag({ text: 'Ni caso', big: true, off: BIG, from: T.empresa, to: c[3] - 0.05 });
tag({ text: '8,7 millones', big: true, off: [540, 330], from: T.ocho1, to: T.pierde - 0.1 });
tag({ text: 'de litros', big: true, off: [540, 425], from: T.litros - 0.1, to: T.pierde - 0.1 });
tag({ text: 'Pierde melaza', big: true, off: BIG, from: T.pierde, to: T.pintan - 0.15 });
tag({ text: 'Pintado de marrón', big: true, off: BIG, from: T.pintan, to: c[4] });
tag({ text: '¡Día templado!', big: true, off: BIG, from: c[4] + 0.1, to: T.enero - 0.05 });
tag({ text: '15 de enero', big: true, off: BIG, from: T.enero, to: T.medio - 0.15 });
tag({ text: 'Mediodía', big: true, off: BIG, from: T.medio, to: T.rev - 0.25 });
tag({ text: '¡CRACK!', big: true, off: BIG, from: T.rev, to: c[5] - 0.05 });
tag({ text: 'Ola de ~8 metros', big: true, off: BIG, from: T.ocho5 - 0.05, to: T.cincu - 0.1 });
tag({ text: '56 km/h', big: true, off: BIG, from: T.cincu, to: c[6] - 0.05 });
tag({ text: 'Tren elevado', at: () => tmp.set(SX + 2.1, 3.3, -1.3), off: [-120, -300], from: T.tren - 0.1, to: T.arranca - 0.15 });
tag({ text: '¡Fuera de sus', big: true, off: [540, 330], from: T.arranca, to: c[7] - 0.05 });
tag({ text: 'cimientos!', big: true, off: [540, 425], from: T.cimien - 0.1, to: c[7] - 0.05 });
tag({ text: 'Espesa como', big: true, off: [540, 330], from: T.espesa, to: T.atrapa - 0.1 });
tag({ text: 'pegamento', big: true, off: [540, 425], from: T.pega - 0.1, to: T.atrapa - 0.1 });
tag({ text: 'Atrapados', big: true, off: BIG, from: T.atrapa, to: c[8] });
tag({ text: '21 muertos', big: true, off: BIG, from: T.veint - 0.05, to: c[9] });
tag({ text: '~150 heridos', big: true, off: [540, 515], from: T.ciento - 0.05, to: c[9] });
tag({ text: '¿Una bomba?', big: true, off: BIG, from: T.bomba, to: T.pero9 - 0.05 });
tag({ text: 'Años de juicio', big: true, off: BIG, from: T.anos - 0.05, to: T.respon - 0.25 });
tag({ text: '$628.000', big: true, off: BIG, from: T.seis, to: c[10] });
tag({ text: 'Agua de mar', big: true, off: BIG, from: T.mar - 0.1, to: T.marron10 - 0.15 });
tag({ text: 'Marrón hasta', big: true, off: [540, 330], from: T.marron10, to: c[11] });
tag({ text: 'el verano', big: true, off: [540, 425], from: T.verano - 0.15, to: c[11] });
tag({ text: 'Durante décadas...', big: true, off: BIG, from: c[11] + 0.15, to: T.calor - 0.1 });
tag({ text: 'Días de calor', big: true, off: BIG, from: T.calor, to: T.huele - 0.15 });
tag({ text: '¡Huele a melaza!', big: true, off: BIG, from: T.huele, to: END + 1 });

// ---------------- sonidos ----------------
sfx(BURST_A, 'boom', 0.55); sfx(BURST_A + 0.1, 'clang', 0.5);
sfx(T.melaza0 - 0.05, 'riser_to', 1); sfx(T.melaza0, 'splash', 0.6);
sfx(T.quince, 'boom', 0.4); sfx(T.ruidos, 'clang', 0.35);
sfx(T.pierde + 0.2, 'tap', 0.6);
sfx(BURST_S, 'boom', 0.6); sfx(T.sale5, 'riser_to', 1); sfx(BURST_S + 0.05, 'clang', 0.6);
sfx(T.ola5, 'splash', 0.6);
sfx(T.tuerce, 'clang', 0.55); sfx(T.arranca + 0.1, 'thud', 0.6);
sfx(T.mueren, 'riser_to', 1); sfx(T.veint, 'thud', 0.45);
sfx(T.respon - 0.08, 'thud', 0.8);
sfx(T.seis, 'riser_to', 1); sfx(T.seis, 'boom', 0.4);
sfx(T.mar - 0.1, 'splash', 0.5);
sfx(T.huele, 'riser_to', 1); sfx(T.huele, 'boom', 0.45);

// ---------------- cuadro ----------------
k.follow(t => t < c[1] ? head.fleer : t < c[3] ? head.obrero : t < c[4] ? head.painter : t < c[7] ? head.obrero : t < c[9] ? head.stuck : t < c[10] ? head.boss : t < c[11] ? head.fire2 : head.vecino);
k.run(t => {
  poseHook(t); poseStory(t); poseDistillery(t); poseCourt(t); poseHarbor(t);
  // signos
  k.glyphAt(bang, t < c[3] ? head.obrero : head.obrero, 0, 0.62, popIn(t, T.ruidos, c[2]) + popIn(t, BURST_S + 0.05, BURST_S + 0.9), 0.1 * Math.sin(t * 9));
  k.glyphAt(bang2, t < c[9] ? head.stuck : head.boss, 0, 0.62, popIn(t, T.respon + 0.05, T.seis), 0.1 * Math.sin(t * 9));
  k.glyphAt(qm, head.vecino, 0.05, 0.62, popIn(t, T.barrio, T.huele), 0.15 * Math.sin(t * 5));
  sweatAt((t > T.atrapa && t < c[9]) || (t > T.respon + 0.2 && t < c[10]), t < c[9] ? head.stuck : head.boss, t);
  // chispas: remaches que saltan al reventar y el golpe del martillo
  sparks.forEach((m, i) => {
    let s = 0; const p = tmp2;
    const tb = t < c[1] ? BURST_A : BURST_S, st = t < c[1] ? SA : SS;
    if (t >= tb - 0.6 && t < tb + 0.7 && (t < c[1] || (t > c[4] && t < c[6]))) { const a = i * 0.8 - 1.6, u = prog(t, tb - 0.6 + i * 0.05, tb + 0.6); p.set(st.TX + (st.R + 0.3) * Math.sin(a) + 1.2 * u * Math.sin(a), 1.2 + i * 0.6 + 0.6 * u, st.TZ + (st.R + 0.3) * Math.cos(a) + 1.2 * u * Math.cos(a)); s = 0.55 * (1 - prog(t, tb + 0.4, tb + 0.7)) * (0.6 + 0.4 * Math.sin(t * 20 + i)); }
    else if (t >= T.respon - 0.08 && t < T.respon + 0.5) { gavel.getWorldPosition(p); const a = i * 0.8; p.x += 0.35 * Math.cos(a) * prog(t, T.respon - 0.08, T.respon + 0.4); p.y += 0.25 * Math.sin(a) * prog(t, T.respon - 0.08, T.respon + 0.4) - 0.2; s = 0.5 * (1 - prog(t, T.respon + 0.2, T.respon + 0.5)); }
    else if (t >= T.bomba && t < T.pero9) { p.set(JX - 2.3 + 0.78 + 0.24, 2.5 + 0.24, 0.72); p.x += 0.06 * Math.cos(t * 20 + i); p.y += 0.06 * Math.sin(t * 17 + i * 2); s = i < 3 ? 0.22 * (0.6 + 0.4 * Math.sin(t * 25 + i)) : 0; }
    else if (t >= T.seis && t < c[10]) { p.set(JX + 0.4 + (i % 4) * 0.4, 1.9 + 0.5 * ((i * 0.37) % 1) + 0.1 * Math.sin(t * 3 + i), -1.5); s = 0.4 + 0.3 * Math.sin(t * 9 + i * 1.6); }
    k.glyphAt(m, p, 0, 0, s, t * 1.5 + i);
  });
  stampP(t, T.respon - 0.05, JX + 0.2, -1.4, 1, 1.6);
  // líneas de velocidad de la ola
  const st = t < c[1] ? SA : SS, tb = t < c[1] ? BURST_A : BURST_S, fast = st.wave.visible;
  speed.forEach((m, i) => { m.visible = fast; if (!fast) return; m.position.set(st.wave.position.x + 1.6 + 0.4 * ((i * 3) % 5) + 0.3 * Math.sin(t * 40 + i), 0.6 + i * 0.6, 2.7); m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); });
  for (const f of flags) f(t);
});
