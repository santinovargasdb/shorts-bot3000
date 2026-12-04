// Episodio: la Guerra de los Emúes (Australia Occidental, 1932). Dos decorados: CAMPO (x = 0..30: trigal, granja,
// dique) y DESPACHO del ministro (x = 60). Los emúes están armados por código (cuello largo, ojo grande con
// párpado y ceja para la cara de canchero). Tiempos de out/emues/timing.json (python -m anim3d.narrar emues).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting, windowPic, hills } from '/lib/decor.js';

const k = await setup('emues', { sky: [[0, '#4fa6e6'], [0.5, '#a9dcf2'], [1, '#fde6b0']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const OX = 60;                                         // el despacho queda lejos del campo
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };

// ---------- tiempos (palabras) ----------
const warT = at('guerra', 0), pajT = at('pajaros', 0), ganT = pajT + 0.4;
const impT1 = at('pero', c[5]), rarT = at('raro', c[5]), impT2 = at('el', c[8]);
const veinteT = at('veinte', c[1]), cultT = at('cultivos', c[1]), vetT = at('frenarlos', c[1]) - 0.4;
const ayudaT = at('ayuda', c[2]), minT = at('ministro', c[2]), mandaT = at('manda', c[2]), ametT = at('ametralladoras', c[2]);
const mayT = at('mayor', c[3]), lewT = at('lewis', c[3]), diezT = at('diez', c[3]), balT = at('balas', c[3]);
const novT = at('noviembre', c[4]), gruT = at('grupos', c[4]), corT = at('corren', c[4]);
const embT = at('emboscada', c[5]), diqT = at('dique', c[5]), trabT = at('traba', c[5]), bandT = at('bandada', c[5]), escT = at('escapa', c[5]);
const preT = at('prensa', c[6]), retT = at('retira', c[6]);
const plagT = at('plaga', c[7]), nuevoT = at('nuevo', c[7]);
const dicT = at('diez', c[8]), infT = at('informe', c[8]), novecT = at('novecientos', c[8]), balaT = at('balas', c[8]);
const niT = at('ni', c[9]), sigT = at('siguen', c[9]);
const recT = at('recompensas', c[10]), cerT = at('cercas', c[10]);
const quienT = at('quien', c[11]), pajaT = at('pajaros', c[11]);

// ---------- piezas propias ----------
const cvTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** Sombrero australiano de ala ancha (se le pone a un toon o a un emú). */
function slouch(color = 0x8a7a45, band = 0x4a3a22) {
  const g = new THREE.Group(); g.position.y = 0.2; g.rotation.x = -0.1;
  const brim = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 28), flat(color)), 0.02); brim.rotation.z = 0.1; g.add(brim);
  const crown = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.235, 0.22, 24), flat(color)), 0.02); crown.position.y = 0.12; g.add(crown);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 24), flat(band)), 0.006); b.position.y = 0.05; g.add(b);
  return g;
}
function wheelS(parent, x, y, z, r) { return k.wheel(parent, x, y, z, r); }

// ---------- el emú ----------
const EM = { neck: 0x9db0ba, beak: 0xc7ad74, leg: 0xb8a584 };
const lidCache = new Map();
/** Párpado: la parte del ojo (radio 0.06) que queda por encima de una cuerda; k = 0 abierto, 1 cerrado. */
function lidGeo(kk) {
  const q = Math.round(Math.max(0.02, Math.min(1, kk)) * 20) / 20; if (lidCache.has(q)) return lidCache.get(q);
  const R = 0.062, yb = R * (1 - 2 * q), sh = new THREE.Shape();
  if (yb <= -R + 1e-4) sh.absarc(0, 0, R, 0, PI * 2, false);
  else { const a0 = Math.asin(Math.max(-1, Math.min(1, yb / R))); sh.absarc(0, 0, R, a0, PI - a0, false); sh.closePath(); }
  const g = new THREE.ShapeGeometry(sh, 16); lidCache.set(q, g); return g;
}
function makeEmu(body0 = 0x8a6e54, hero = false) {
  const root = new THREE.Group(); scene.add(root);
  const turn = new THREE.Group(); turn.rotation.y = -PI / 2; root.add(turn);           // el modelo mira a +x; face 0 = a cámara
  const m = new THREE.Group(); m.position.y = 0.6; turn.add(m);
  const dark = new THREE.Color(body0).multiplyScalar(0.72).getHex(), light = new THREE.Color(body0).multiplyScalar(1.25).getHex();
  const body = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), flat(body0)), 0.022); body.scale.set(1.3, 1.0, 0.95); body.position.y = 0.22; m.add(body);
  for (const [x, y, z, r, col] of [[-0.1, 0.5, 0.15, 0.1, dark], [0.12, 0.47, 0.18, 0.08, light], [-0.25, 0.32, 0.22, 0.09, dark], [0.0, 0.2, 0.3, 0.08, light], [-0.32, 0.45, 0.1, 0.08, light]]) {
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), flat(col)); f.scale.set(1.3, 0.8, 0.45); f.position.set(x, y, s * z); m.add(f); }
  }
  const tail = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), flat(dark)), 0.018); tail.scale.set(1.0, 0.9, 0.9); tail.position.set(-0.42, 0.3, 0); m.add(tail);
  const neckG = new THREE.Group(); neckG.position.set(0.3, 0.38, 0); m.add(neckG);
  neckG.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), flat(EM.neck)), 0.012));
  const neck = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.09, 0.56, 12), flat(EM.neck)), 0.014); neck.position.y = 0.3; neckG.add(neck);
  const headG = new THREE.Group(); headG.position.y = 0.58; neckG.add(headG);
  const hcol = 0x8aa3b0;
  const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), flat(hcol)), 0.014); hd.scale.set(1.15, 1, 1); headG.add(hd);
  const beak = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 10), flat(EM.beak)), 0.01); beak.rotation.z = -PI / 2; beak.position.set(0.19, -0.03, 0); headG.add(beak);
  const Zf = V(0, 0, 1), seat = (obj, dir, r) => { const p = dir.clone().normalize(); obj.quaternion.setFromUnitVectors(Zf, p); obj.position.copy(p).multiplyScalar(r); obj.position.x *= 1.15; headG.add(obj); return obj; };
  const eyes = [-1, 1].map(s => {
    const e = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.CircleGeometry(0.056, 20), INK); e.add(ring);
    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.046, 20), basic(0xf0a82a)); iris.position.z = 0.002; e.add(iris);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.024, 14), INK); pu.position.set(0.006, -0.002, 0.004); e.add(pu);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.009, 8), basic(0xffffff)); sh.position.set(0.016, 0.014, 0.006); e.add(sh);
    const lid = new THREE.Mesh(lidGeo(0.5), basic(hcol)); lid.position.z = 0.008; e.add(lid); const lidRim = lid;
    const brow = lid;
    seat(e, V(0.55, 0.28, s * 0.78), 0.108);
    return { e, lid, lidRim, brow, s };
  });
  const legs = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(0.0, 0.05, s * 0.13); m.add(g);
    const th = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.3, 12), flat(body0)), 0.014); th.position.y = -0.1; g.add(th);
    const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.4, 8), flat(EM.leg)), 0.01); sh.position.y = -0.38; g.add(sh);
    const ft = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.1), flat(EM.leg)), 0.008); ft.position.set(0.07, -0.62, 0); g.add(ft);
    return g;
  });
  const wings = [-1, 1].map(s => { const w = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), flat(dark)), 0.01); w.scale.set(1.2, 0.6, 0.35); w.position.set(0.0, 0.3, s * 0.3); m.add(w); return w; });
  // medalla de campeón (la prende el final) y sombrero robado
  const medal = new THREE.Group(); medal.position.set(0.37, 0.18, 0); medal.rotation.y = PI / 2; m.add(medal);
  { const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 20), flat(0xffd23a)), 0.01); d.rotation.x = PI / 2; medal.add(d);
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.2), basic(s > 0 ? 0xd63c3c : 0x3b5fc4)); r.position.set(s * 0.03, 0.14, 0); r.rotation.z = -s * 0.35; medal.add(r); } }
  medal.visible = false;
  const hat = slouch(0x8a7a45, 0x4a3a22); hat.scale.setScalar(0.4); hat.position.set(0, 0.1, 0); hat.visible = false; headG.add(hat);
  const MOODS = { neutral: [0, 0, 0], smug: [0.5, 0.18, 0.04], scared: [0, -0.35, 0.18], angry: [0.3, 0.45, -0.12], cheer: [0.12, -0.15, 0.1], happy: [0.55, 0.1, 0.0] };
  return {
    root, head: headG, medal, hat,
    pose({ x = 0, y = 0, z = 0, face = 0, run = 0, phase = 0, a = 0.25, peck = 0, mood = 'neutral', blink = 0, t = 0, sc = 1, squash = 1, look = 0 }) {
      root.position.set(x, y, z); root.rotation.y = face; root.scale.set(sc / Math.sqrt(squash), sc * squash, sc / Math.sqrt(squash));
      const bob = Math.abs(Math.sin(phase * 2 * PI)) * 0.07 * run;
      m.position.y = 0.6 + bob; m.rotation.z = -0.1 * run - 0.6 * peck;
      const an = lerp(a, 0.75, peck);
      neckG.rotation.z = -an + 0.06 * Math.sin(t * 3 + x) * (1 - peck) + 0.12 * Math.sin(phase * 2 * PI * 2) * run;
      headG.rotation.z = an - 0.3 - 0.9 * peck;
      headG.rotation.y = look;
      legs.forEach((g, i) => { g.rotation.z = Math.sin(phase * 2 * PI + i * PI) * 0.95 * run; });
      wings.forEach((w, i) => { w.rotation.z = 0.3 * Math.sin(t * 14 + i) * run; });
      const md = MOODS[mood] || MOODS.neutral;
      eyes.forEach(o => {
        const lidK = Math.min(1, md[0] + blink);
        o.lid.visible = lidK > 0.04; if (o.lid.visible) { o.lid.geometry = lidGeo(lidK); o.lid.rotation.z = o.s * md[1]; }
        o.e.scale.setScalar(mood === 'scared' ? 1.2 : 1);
      });
      root.updateMatrixWorld(true);
    },
  };
}

// ---------- ametralladora Lewis ----------
function makeLewis() {
  const g = new THREE.Group(); scene.add(g);
  const cyl = (r, len, z, y, col) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 12), flat(col)), 0.012); m.rotation.x = PI / 2; m.position.set(0, y, z); g.add(m); return m; };
  cyl(0.05, 0.6, 0.1, 0, 0x2b2f3a); cyl(0.075, 0.55, 0.55, 0, 0x4d5563);
  const pan = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 20), flat(0x5f6675)), 0.012); pan.position.set(0, 0.13, 0.05); g.add(pan);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 10), flat(0x2b2f3a)); hub.position.set(0, 0.13, 0.05); g.add(hub);
  block(g, 0x8a5a33, -0.035, 0.035, -0.07, 0.03, -0.35, -0.12, 0.012);
  for (const s of [-1, 1]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), flat(0x2b2f3a)), 0.006); l.position.set(s * 0.12, -0.2, 0.75); l.rotation.z = s * 0.4; g.add(l); }
  g.userData.tip = new THREE.Object3D(); g.userData.tip.position.set(0, 0, 0.86); g.add(g.userData.tip);
  g.aim = (a, b) => { g.position.copy(a); g.lookAt(b); };
  return g;
}
const lewis = [makeLewis(), makeLewis(), makeLewis()];

// ---------- camión ----------
function makeTruck() {
  const g = new THREE.Group(); scene.add(g);
  block(g, 0x6a7a3a, -1.55, 0.25, 0.4, 0.5, 0.55, -0.55, 0.014);               // piso de la caja
  for (const z of [0.55, -0.55]) block(g, 0x6a7a3a, -1.55, 0.25, 0.4, 0.92, z, z - Math.sign(z) * 0.06, 0.014);
  block(g, 0x6a7a3a, -1.58, -1.52, 0.4, 0.92, 0.55, -0.55, 0.014);
  block(g, 0x5a6a30, 0.25, 1.05, 0.4, 1.35, 0.55, -0.55, 0.016);              // cabina
  block(g, 0x5a6a30, 1.05, 1.6, 0.4, 0.9, 0.5, -0.5, 0.016);                   // capot
  k.plane(g, 0xcfeaf7, 0.5, 0.4, 0.62, 1.0, 0.565); k.plane(g, 0xcfeaf7, 0.5, 0.4, 0.62, 1.0, -0.565);
  block(g, 0x23262d, 1.58, 1.66, 0.45, 0.8, 0.4, -0.4, 0.01);
  k.plane(g, 0xffd23a, 0.1, 0.1, 1.62, 0.7, 0.42);
  const ws = [-1.1, -0.1, 0.55, 1.25].flatMap(x => [wheelS(g, x, 0.3, 0.56, 0.3), wheelS(g, x, 0.3, -0.56, 0.3)]);
  g.userData.ws = ws; return g;
}
const truck = makeTruck();

// =====================================================================================
// CAMPO
// =====================================================================================
surface(scene, tex.grass({ base: '#d8c274', blade: '#c0a24f', light: '#ecd993', seed: 21 }, 30, 8), 90, 40, 8, 0, -4, true);
surface(scene, tex.grass({ base: '#c9a45a', blade: '#a8843d', light: '#dcbd75', seed: 5 }, 8, 2), 14, 3.2, -1.5, 0.004, -1.6, true);       // tierra del trigal
hills(scene, 6, -26, [[-16, 5, 0xc9a35e], [-4, 7, 0xb89150], [10, 5, 0xd2b06c], [22, 6, 0xc29a58], [34, 5, 0xb89150]]);
k.cloud(-2, 9, -22, 1.3); k.cloud(8, 10.4, -22, 1.0); k.cloud(18, 9.2, -22, 1.2); k.cloud(2, 11.2, -22, 0.8);
k.birds([[2, 6.5, 0], [10, 7.4, 6], [20, 6.2, 11]], -12);
const sunG = new THREE.Group(); scene.add(sunG); sunG.position.set(-2, 9, -24);
{ const s = outlined(new THREE.Mesh(new THREE.SphereGeometry(1.2, 20, 14), basic(0xffd23a)), 0.05); sunG.add(s);
  for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.7), basic(0xffd23a)); r.position.set(Math.cos(i * PI / 5) * 1.8, Math.sin(i * PI / 5) * 1.8, 0); r.rotation.z = i * PI / 5 - PI / 2; sunG.add(r); } }
// árboles secos y arbustos
for (const [x, z, h] of [[-9, -5, 2.6], [-7, -6.5, 2.2], [14, -6, 3.0], [24, -5, 2.5], [19, -7, 2.2], [5, -9, 2.8]]) k.tree(x, z, { h, leaf: 0x9aa34a });
const bush = (x, z, r, col = 0x7d8a3c) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  for (const [dx, dy, rr] of [[0, r * 0.7, r], [-r * 0.8, r * 0.5, r * 0.7], [r * 0.8, r * 0.5, r * 0.75]]) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(rr, 14, 10), flat(col)), 0.018); b.position.set(dx, dy, 0); g.add(b); } return g; };
// granero con silo
block(scene, 0xb5483a, -12.2, -9.2, 0, 2.2, -4.6, -7.2, 0.025);
k.poly(scene, [[-12.5, 2.2], [-10.7, 3.5], [-8.9, 2.2]], 0x8a3a2a, 0.05).position.z = -4.58;
picture(scene, 1.3, 1.5, -10.7, 0.75, -4.57, (g, W, H) => { g.fillStyle = '#f3ecd8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); g.beginPath(); g.moveTo(5, 5); g.lineTo(W - 5, H - 5); g.moveTo(W - 5, 5); g.lineTo(5, H - 5); g.stroke(); }, 192);
{ const silo = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 3.2, 20), flat(0xc9ccd4)), 0.025); silo.position.set(-8.3, 1.6, -5.6); scene.add(silo);
  const top = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.8, 20, 10, 0, PI * 2, 0, PI / 2), flat(0x8f96a3)), 0.02); top.position.set(-8.3, 3.2, -5.6); scene.add(top); }
// molino de viento: aspas que giran
const mill = new THREE.Group(); mill.position.set(6.8, 0, -4.2); scene.add(mill);
{ for (const [sx, rz] of [[-0.35, 0.12], [0.35, -0.12]]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 3.0, 6), flat(0x6a5a46)), 0.012); l.position.set(sx, 1.5, 0); l.rotation.z = rz; mill.add(l); }
  const hub = new THREE.Group(); hub.position.set(0, 3.1, 0.1); mill.add(hub); mill.userData.hub = hub;
  for (let i = 0; i < 8; i++) { const bl = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.75, 0.02), flat(0xe8e2d0)), 0.01); bl.position.set(0, 0.45, 0); const pv = new THREE.Group(); pv.rotation.z = i * PI / 4; pv.add(bl); hub.add(pv); }
  const hb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), flat(0x6a5a46)), 0.01); hub.add(hb); }
// cartel de la zona
{ const post = block(scene, 0x7a4b2a, -6.1, -6.0, 0, 1.4, -2.7, -2.8, 0.012); const sg = k.sign('AUSTRALIA OCCIDENTAL', 1.6, 0.4, { bg: '#f3e2bd', fg: '#7a2f3e' }); sg.position.set(-6.05, 1.35, -2.68); scene.add(sg); }
// dique (agua) con juncos
const DAMX = 13.8, DAMZ = -1.9;
{ const bank = new THREE.Mesh(new THREE.CircleGeometry(2.9, 40), new THREE.MeshLambertMaterial({ color: 0x9a7a45 })); bank.rotation.x = -PI / 2; bank.scale.y = 0.5; bank.position.set(DAMX, 0.006, DAMZ); bank.receiveShadow = true; scene.add(bank);
  const water = new THREE.Mesh(new THREE.CircleGeometry(2.5, 40), new THREE.MeshBasicMaterial({ color: 0x4fa3d8 })); water.rotation.x = -PI / 2; water.scale.y = 0.5; water.position.set(DAMX, 0.012, DAMZ); scene.add(water);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16), new THREE.MeshBasicMaterial({ color: 0xe9f6ff, transparent: true, opacity: 0.8 })); sh.rotation.x = -PI / 2; sh.scale.y = 0.4; sh.position.set(DAMX - 0.8, 0.016, DAMZ + 0.1); scene.add(sh); scene.userData.shine = sh; }
for (const [x, z] of [[-2.2, -0.9], [-1.4, -1.5], [2.0, -1.4], [2.4, -0.6], [0.2, -1.9]]) { for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.9 + 0.2 * i, 5), flat(0x5f8a3a)); r.position.set(DAMX + x + 0.07 * i, 0.45, DAMZ + z); scene.add(r); } }
const bushes = [bush(9.2, 1.8, 0.42), bush(10.8, 1.9, 0.38, 0x6f7e36), bush(12.4, 1.7, 0.4), bush(8.0, -1.5, 0.5), bush(17.8, 0.4, 0.55, 0x6f7e36)];
// trigal: matas de trigo (la ola de comida las va aplastando)
const tufts = [];
for (let x = -7.6; x <= 5.2; x += 0.36) for (let z = -2.9; z <= 0.1; z += 0.42) {
  const g = new THREE.Group(); const jx = Math.sin(x * 12.9 + z * 7.1) * 0.12, jz = Math.cos(x * 5.3 + z * 11.7) * 0.12; g.position.set(x + jx, 0, z + jz); scene.add(g);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.62, 5), basic(0xcaa23f)); st.position.y = 0.31; g.add(st);
  const hdm = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), basic(0xf0cd5c)); hdm.scale.set(0.8, 2.6, 0.8); hdm.position.y = 0.66; g.add(hdm);
  g.userData = { x: x + jx, ph: x * 3 + z * 5 }; tufts.push(g);
}
// cerca nueva (aparece en la frase 11) y cartel de recompensa
const FENCE_X = [-3.9, -2.9, -1.9, -0.9, 0.1, 1.1, 2.1, 3.1, 4.1];
const fence = new THREE.Group(); scene.add(fence);
const fencePosts = FENCE_X.map(x => { const g = new THREE.Group(); g.position.set(x, 0, 0.35); fence.add(g); block(g, 0x8a5a33, -0.06, 0.06, 0, 1.2, 0.05, -0.05, 0.014); g.userData.s0 = 1; return g; });
const rails = [0.45, 0.85].map(y => { const r = outlined(new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.07, 0.05), flat(0xb88a56)), 0.01); r.position.set(0.1, y, 0.35); fence.add(r); return r; });
const reward = new THREE.Group(); reward.position.set(1.5, 0, 0.7); scene.add(reward);
{ block(reward, 0x7a4b2a, -0.05, 0.05, 0, 1.6, 0.04, -0.04, 0.014); const sg = k.sign('SE PAGA', 0.9, 0.5, { bg: '#f3e2bd', fg: '#7a2f3e' }); sg.position.set(0, 1.55, 0.06); reward.add(sg); const s2 = k.sign('POR EMÚ', 0.9, 0.34, { bg: '#f3e2bd', fg: '#7a2f3e' }); s2.position.set(0, 1.2, 0.06); reward.add(s2); }
// cajas de munición
const crates = [];
{ const pts = [[0, 0, 0], [0.5, 0, 0], [1.0, 0, 0], [0.25, 0.28, 0], [0.75, 0.28, 0], [0.5, 0.56, 0], [0, 0, 0.45], [0.5, 0, 0.45], [1.0, 0, 0.45], [0.25, 0.28, 0.45], [0.75, 0.28, 0.45], [0.5, 0.56, 0.45]];
  pts.forEach(([x, y, z], i) => { const g = new THREE.Group(); g.userData.p = [x, y, z]; scene.add(g);
    block(g, 0x5a6a34, -0.22, 0.22, 0, 0.26, 0.2, -0.2, 0.014); block(g, 0xffd23a, -0.22, 0.22, 0.1, 0.15, 0.205, 0.19, 0.004); crates.push(g); }); }

// =====================================================================================
// DESPACHO DEL MINISTRO
// =====================================================================================
surface(scene, tex.stripes({ a: '#c9d6b8', b: '#bccaa8', dot: '#a9b892' }, 20, 5.5), 24, 12, OX, 6, -2.2);
surface(scene, tex.planks({ base: '#8f5c33', line: '#5f3b1f' }, 24, 1), 24, 1.05, OX, 0.525, -2.19); k.plane(scene, INK, 24, 0.07, OX, 1.07, -2.18);
surface(scene, tex.planks({ base: '#c08a54', line: '#8f5f33', seed: 9 }, 8, 6), 24, 20, OX, 0.001, 2, true);
{ const rug = new THREE.Mesh(new THREE.CircleGeometry(2.0, 40), new THREE.MeshLambertMaterial({ color: 0x9a2f3f })); rug.rotation.x = -PI / 2; rug.scale.y = 0.5; rug.position.set(OX, 0.004, 0.6); rug.receiveShadow = true; scene.add(rug); }
const drawAUS = (g, W, H) => {
  g.fillStyle = '#1f3f8f'; g.fillRect(0, 0, W, H);
  const cw = W / 2, ch = H / 2; g.fillStyle = '#1f3f8f'; g.fillRect(0, 0, cw, ch);
  g.strokeStyle = '#ffffff'; g.lineWidth = ch * 0.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(cw, ch); g.moveTo(cw, 0); g.lineTo(0, ch); g.stroke();
  g.strokeStyle = '#c8202f'; g.lineWidth = ch * 0.07; g.beginPath(); g.moveTo(0, 0); g.lineTo(cw, ch); g.moveTo(cw, 0); g.lineTo(0, ch); g.stroke();
  g.fillStyle = '#fff'; g.fillRect(cw / 2 - ch * 0.17, 0, ch * 0.34, ch); g.fillRect(0, ch / 2 - ch * 0.17, cw, ch * 0.34);
  g.fillStyle = '#c8202f'; g.fillRect(cw / 2 - ch * 0.1, 0, ch * 0.2, ch); g.fillRect(0, ch / 2 - ch * 0.1, cw, ch * 0.2);
  g.fillStyle = '#fff'; for (const [x, y, r] of [[0.75, 0.2, 0.05], [0.65, 0.5, 0.05], [0.85, 0.5, 0.05], [0.75, 0.8, 0.05], [0.18, 0.75, 0.07]]) { g.beginPath(); g.arc(W * x, H * y, H * r, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H);
};
{ const pole = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 8), flat(0xe8e2d0)), 0.012); pole.position.set(OX - 2.6, 1.4, -1.6); scene.add(pole);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7, 12, 2), new THREE.MeshBasicMaterial({ map: cvTex(256, 160, drawAUS), side: THREE.DoubleSide })); fl.position.set(OX - 2.04, 2.35, -1.55); scene.add(fl);
  const pos = fl.geometry.attributes.position, x0 = Float32Array.from({ length: pos.count }, (_, i) => pos.getX(i)); scene.userData.flag = t => { for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.08 * (x0[i] + 0.55) * Math.sin((x0[i] + 0.55) * 6 - t * 6)); pos.needsUpdate = true; }; }
windowPic(scene, 1.1, 1.5, OX + 2.9, 2.6, -2.16, { sky: '#a9dcf2', curtain: '#8a6a3a' }); painting(scene, 0.9, 0.7, OX - 0.4, 2.8, -2.16, 3);
picture(scene, 1.0, 1.2, OX + 1.2, 2.6, -2.16, (g, W, H) => {            // mapa simplificado de Australia
  g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#e0b66a'; g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath();
  [[0.1, 0.4], [0.18, 0.28], [0.4, 0.2], [0.52, 0.08], [0.58, 0.28], [0.76, 0.34], [0.9, 0.5], [0.86, 0.72], [0.66, 0.9], [0.5, 0.78], [0.3, 0.84], [0.12, 0.66]].forEach(([x, y], i) => { i ? g.lineTo(W * x, H * y) : g.moveTo(W * x, H * y); }); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d63c3c'; g.beginPath(); g.arc(W * 0.2, H * 0.66, 12, 0, 7); g.fill(); g.strokeStyle = '#d9a441'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16); }, 256);
const clock = new THREE.Group(); clock.position.set(OX - 1.3, 3.4, -2.1); scene.add(clock);
{ const face = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 24), flat(0xf8f4e6)), 0.014); face.rotation.x = PI / 2; clock.add(face);
  const hand = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.26), INK); hand.geometry.translate(0, 0.12, 0); hand.position.z = 0.04; clock.add(hand); clock.userData.hand = hand;
  const pend = new THREE.Group(); pend.position.set(0, -0.35, 0.0); clock.add(pend); clock.userData.pend = pend;
  const rod = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.5), INK); rod.geometry.translate(0, -0.25, 0); pend.add(rod);
  const bob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), flat(0xd9a441)), 0.01); bob.position.y = -0.5; pend.add(bob); }
// escritorio, silla y papeles
block(scene, 0x6b3a22, OX - 1.0, OX + 1.0, 0, 0.78, 0.0, -0.8); block(scene, 0x8a4f2e, OX - 1.08, OX + 1.08, 0.78, 0.86, 0.06, -0.86);
picture(scene, 1.0, 0.5, OX, 0.4, 0.007, (g, W, H) => { g.fillStyle = '#6b3a22'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 8; g.strokeRect(14, 14, W / 2 - 22, H - 28); g.strokeRect(W / 2 + 8, 14, W / 2 - 22, H - 28); });
{ const pot = new THREE.Group(); pot.position.set(OX + 3.0, 0, -1.2); scene.add(pot); block(pot, 0xb5654a, -0.2, 0.2, 0, 0.4, 0.2, -0.2, 0.016);
  for (const [dx, dy, r] of [[0, 0.85, 0.34], [-0.22, 0.62, 0.24], [0.22, 0.65, 0.24]]) { const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(0x4f9a5a)), 0.02); lf.position.set(dx, dy, 0); pot.add(lf); } }
const news = k.sign('CRÍTICAS', 0.62, 0.4); news.position.set(OX + 0.0, 1.2, 0.65); scene.add(news);
const papers = k.sign('AYUDA', 0.5, 0.36); scene.add(papers);
const medalGlow = null;

// ---------- personajes ----------
const skinD = 0xf0c9a0;
const farmer = makeToon({ shirt: 0x9a8a4a, skin: skinD, hair: 0x6b4a2a, detail: ['collar', 'buttons'], trim: 0xe8dfc0 }); scene.add(farmer.root);
const minister = makeToon({ shirt: 0x2f3440, skin: 0xf6d2ae, hair: 0xd8d8d8, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(minister.root);
const meredith = makeToon({ shirt: 0x6f7a48, skin: skinD, hair: 0x4a3222, mustache: true, detail: ['buttons', 'belt', 'badge'] }); scene.add(meredith.root);
const gun1 = makeToon({ shirt: 0x6f7a48, skin: skinD, hair: 0x2b2118, detail: ['buttons', 'belt'] }); scene.add(gun1.root);
const gun2 = makeToon({ shirt: 0x667040, skin: 0xe6b88a, hair: 0xc98a3a, detail: ['buttons', 'belt'] }); scene.add(gun2.root);
const hatF = slouch(0x9a8450, 0x4a3a22), hatM = slouch(0x8a7a45, 0x2b2118), hat1 = slouch(0x8a7a45, 0x4a3a22), hat2 = slouch(0x7d7040, 0x4a3a22);
farmer.head.add(hatF); meredith.head.add(hatM); gun1.head.add(hat1); gun2.head.add(hat2);
const toons = [farmer, minister, meredith, gun1, gun2];

// ---------- emús ----------
const BODIES = [0x8a6e54, 0x7e6650, 0x97785a, 0x846a52];
const N = 14, emus = Array.from({ length: N }, (_, i) => makeEmu(BODIES[i % 4], i === 0));
const hero = emus[0];

// ---------- partículas ----------
const sparks = [0, 1, 2, 3, 4, 5].map(() => k.glyph('✦', '#fff1a8', 0.3));
const bang = k.glyph('!', '#ffd23a', 0.5), qm = k.glyph('?', '#ffd23a', 0.5), nope = k.glyph('✗', '#ff5a4a', 0.7), okm = k.glyph('✓', '#59c36a', 0.55);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const coins = [0, 1, 2, 3, 4].map(() => k.glyph('$', '#59c36a', 0.3));
const gunSmoke = k.puffs(5), dustA = k.puffs(5), dustB = k.puffs(5), dustC = k.puffs(5), jamSmoke = k.puffs(5), truckDust = k.puffs(5), feather = k.puffs(4);
const tracers = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.03), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true })); m.visible = false; scene.add(m); return m; });
const flashes = lewis.map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.15, 10), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, depthTest: false })); m.renderOrder = 9; m.visible = false; scene.add(m); return m; });
const speed = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });

// ---------- utilidades de pose ----------
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const head = { f: V(0, 0, 0), m: V(0, 0, 0), g1: V(0, 0, 0), g2: V(0, 0, 0), min: V(0, 0, 0), hero: V(0, 0, 0), e1: V(0, 0, 0) };
const toCam = v => V(v.x, v.y, 2.6);
const officeNow = t => (t >= c[2] && t < c[3]) || (t >= c[6] && t < retT - 0.15);
const eblink = i => Math.max(0, Math.sin(((((performance.now ? 0 : 0) + 0) % 1)))) * 0;
const eb = (t, i) => { const u = (((t + i * 0.73) % 2.9) + 2.9) % 2.9 / 0.15; return u < 1 ? Math.sin(PI * u) : 0; };

// Ola de comida: dónde está el frente del trigal comido
const wave = t => -4.5 + 1.4 * Math.max(0, t - c[1]);

// ---------- camión: estados ----------
// 0: parado (x -4.2) | chase c4 | oculto en c5 | sale en retT | vuelve en nuevoT
const TRX = -2.8, TRZ = -0.7;
function truckState(t) {
  if (t < c[3]) return null;
  if (t < c[4]) return { x: TRX, z: TRZ, dir: 1, moving: 0, aboard: false };
  if (t < c[5]) { const u = t - c[4]; return { x: -4.5 + 2.3 * u, z: 1.15, dir: 1, moving: 1, aboard: true }; }
  if (t < retT - 0.15) return null;
  if (t < c[7] + 0.3) { const u = lin(t, retT - 0.15, c[7] + 0.3); return { x: lerp(3.6, -9.0, u * u * (3 - 2 * u)), z: 1.0, dir: -1, moving: 1, aboard: true }; }
  if (t < c[8]) { const u = lin(t, c[7] + 0.3, c[8]); return { x: lerp(-11, TRX, 1 - (1 - u) ** 2), z: lerp(1.0, TRZ, prog(u, 0.6, 1)), dir: 1, moving: 1 - u * 0.8, aboard: u < 0.85 }; }
  if (t < c[9]) return { x: TRX, z: TRZ, dir: 1, moving: 0, aboard: false };
  return null;
}

// ---------- emús: dónde está cada uno ----------
function poseEmus(t) {
  const off = officeNow(t) || (t >= c[11] && false);
  for (let i = 0; i < N; i++) {
    const e = emus[i]; e.root.visible = !off; if (off) continue;
    let p;
    const col = i % 4, row = Math.floor(i / 4);
    if (t < c[1]) {                                                       // gancho: manada corriendo al fondo
      if (i === 0) {
        p = { x: 0.8, z: 1.25, face: -0.45 + 0.1 * Math.sin(t * 1.3), mood: t < ganT - 0.2 ? 'smug' : 'happy', y: hop(t, ganT, 0.28) + hop(t, ganT + 0.45, 0.14), squash: settle(t, ganT + 0.35, 0.16), a: 0.3, run: 0, phase: 0, look: 0.2 * Math.sin(t * 1.2) };
      } else {
        const sp = 2.4 + 0.15 * (i % 4), u = (((t * sp + i * 1.7) % 16) + 16) % 16, x = -8 + u, z = -0.9 - (i % 4) * 0.55 - (i > 6 ? 0.9 : 0);
        p = { x, z, face: PI / 2, run: 1, phase: u / 1.05, mood: 'neutral', a: 0.3 };
      }
    } else if (t < c[2]) {                                                // comen el trigal detrás del frente de la ola
      const wx = wave(t) - 0.5 - 1.1 * col, z = -0.1 - 1.15 * row + (col % 2 ? 0.3 : 0);
      const peck = Math.max(0, Math.min(1, 0.5 + 0.7 * Math.sin(t * 4.2 + i * 1.9)));
      p = { x: wx, z, face: i % 3 === 0 ? 0.15 + 0.1 * Math.sin(t) : 0.95, run: 0.35, phase: t * 1.5 + i * 0.3, peck, mood: 'smug', a: 0.3, y: 0, look: i % 3 === 0 ? 0 : 0.3 };
      if (i % 3 === 0) { p.peck = peck * 0.6; p.face = -0.2; }
    } else if (t < c[3]) {                                                // (despacho: ocultos)
      p = { x: 0, z: -5 };
    } else if (t < c[4]) {                                                // miran de lejos al camión y a los soldados
      p = { x: 1.6 + 1.1 * (i % 5) + 0.5 * Math.floor(i / 5), z: -1.2 - 1.1 * Math.floor(i / 5) - 0.3 * (i % 2), face: -1.0 + 0.1 * Math.sin(t + i), run: 0, a: 0.15 + 0.1 * Math.sin(t * 1.3 + i), mood: 'neutral', y: hop(t, balT + 0.1 * (i % 5), 0.12), look: 0.3 * Math.sin(t * 1.7 + i) };
    } else if (t < c[5]) {                                                // persecución: los emús se dividen
      const g = i % 3, x0 = -2.5 + 0.25 * i, z0 = -0.9 - (i % 3) * 0.55, tt = t - c[4], k2 = Math.max(0, t - gruT);
      let x, z = z0, face = PI / 2, vx = 3.6;
      x = x0 + 2.9 * Math.min(tt, gruT - c[4]);
      if (t >= gruT) { vx = g === 0 ? 3.6 : g === 1 ? -3.4 : 2.0; x += vx * k2; face = vx > 0 ? PI / 2 : -PI / 2; if (g === 2) z = Math.min(z0 + 0.6 * k2, 0.1); }
      p = { x, z, face, run: 1, phase: (x - x0) / 1.05 * (face > 0 ? 1 : 1) + i * 0.17, mood: 'smug', a: 0.28 };
    } else if (t < c[6]) {                                                // dique: llegan a tomar agua, la ametralladora se traba, escapan
      const tz = [-0.4, -1.1, -1.8][i % 3] - (i > 8 ? 0.9 : 0), tx = DAMX - 0.2 + 0.65 * (i % 5) + (i > 8 ? 0.35 : 0);
      const arr = lin(t, c[5] + 0.05, diqT + 0.9), flee = Math.max(0, t - (escT - 0.6));
      const sx = lerp(tx + 9 + 0.4 * i, tx, 1 - (1 - arr) ** 2);
      if (flee <= 0) {
        const walking = arr < 1;
        const drinkK = walking ? 0 : Math.max(0, Math.min(1, 0.5 + 0.6 * Math.sin(t * 3.5 + i * 1.7)));
        p = { x: sx, z: tz, face: walking ? -PI / 2 : -0.9 - 0.1 * (i % 2), run: walking ? 0.9 : 0, phase: (sx) / 1.05 + i * 0.2, peck: walking ? 0 : drinkK * 0.75, mood: t > trabT - 0.1 ? 'smug' : 'neutral', a: 0.3,
          look: 0.25 * Math.sin(t * 2 + i) };
      } else {
        const dirs = [[2.6, 0.2], [-2.4, 0.6], [1.8, -1.0], [-1.6, -0.9]][i % 4];
        const fl = Math.min(flee, 3);
        p = { x: tx + dirs[0] * fl, z: Math.max(-3.4, Math.min(0.2, tz + dirs[1] * fl)), face: dirs[0] > 0 ? PI / 2 : -PI / 2, run: 1, phase: fl * 3.2 + i * 0.2, mood: 'smug', a: 0.28 };
      }
    } else if (t < retT - 0.15) {
      p = { x: 0, z: -5 };
    } else if (t < c[8]) {                                                // se quedan mirando cómo se va el camión
      const sx = 0.4 + 1.1 * (i % 5) + 0.5 * Math.floor(i / 5), sz = -1.2 - 1.1 * Math.floor(i / 5);
      p = { x: sx, z: sz, face: -1.05, run: 0, a: 0.15 + 0.08 * Math.sin(t * 1.4 + i), mood: 'smug', look: 0.25 * Math.sin(t * 1.5 + i), y: hop(t, c[7] + 0.15 * (i % 4), 0.1), peck: 0 };
    } else if (t < c[9]) {                                                // detrás del mayor, parados y canchero
      p = { x: -2.2 + 1.1 * (i % 5) + 0.5 * Math.floor(i / 5), z: -1.8 - 1.1 * Math.floor(i / 5) - 0.25 * (i % 2), face: -0.15 + 0.15 * Math.sin(i), run: 0, a: 0.15 + 0.08 * Math.sin(t * 1.4 + i), mood: 'smug', look: 0.2 * Math.sin(t * 1.5 + i) };
    } else if (t < c[10]) {                                               // siguen ahí
      if (i === 0) p = { x: 2.35, z: 1.15, face: -0.55, run: 0, a: 0.2, mood: 'smug', y: hop(t, sigT - 0.4, 0.18), squash: settle(t, sigT - 0.4 + 0.4, 0.14) };
      else p = { x: -3.0 + 1.1 * ((i - 1) % 5) + 0.5 * Math.floor((i - 1) / 5), z: -1.0 - 1.1 * Math.floor((i - 1) / 5), face: -0.25 + 0.1 * Math.sin(i * 2), run: 0, a: 0.2, mood: 'smug', peck: 0.2 + 0.2 * Math.max(0, Math.sin(t * 3 + i)), look: 0.2 * Math.sin(t * 1.5 + i) };
    } else if (t < c[11]) {                                               // detrás de la cerca nueva, mirándola
      p = { x: -3.4 + 1.05 * (i % 7) + 0.5 * Math.floor(i / 7), z: -0.9 - 1.1 * Math.floor(i / 7) - 0.2 * (i % 2), face: i % 2 ? 0.2 : -0.2, run: 0, a: 0.2 + 0.1 * Math.sin(t * 2 + i), mood: t > cerT ? 'smug' : 'neutral', y: hop(t, cerT + 0.1 * (i % 4), 0.14), look: 0.25 * Math.sin(t * 1.4 + i) };
    } else {                                                              // final: festejan, el campeón al frente con la medalla
      if (i === 0) p = { x: 0.4, z: 1.4, face: 0.05 * Math.sin(t * 2), run: 0, a: 0.2, mood: 'smug', sc: 1.25, y: hop(t, quienT + 0.2, 0.2) + hop(t, pajaT, 0.3, 0.5), squash: settle(t, pajaT + 0.5, 0.14) };
      else p = { x: -3.2 + 1.1 * ((i - 1) % 5) + 0.5 * Math.floor((i - 1) / 5), z: -0.6 - 1.1 * Math.floor((i - 1) / 5), face: 0.1 * Math.sin(i), run: 0, a: 0.2, mood: 'cheer', y: Math.abs(Math.sin(t * 5 + i * 1.3)) * 0.22 * win(t, quienT + 0.3, END + 1, 0.2), look: 0.3 * Math.sin(t * 2 + i) };
    }
    if (p.z === -5 && p.x === 0) { e.root.visible = false; continue; }
    e.medal.visible = (i === 0) && t >= c[11];
    if (i === 0 && t >= c[11]) e.medal.scale.setScalar(Math.max(0.001, back(lin(t, c[11], c[11] + 0.3))));
    e.hat.visible = (i === 0) && t >= sigT - 0.25 && t < c[10];
    e.pose({ t, blink: eb(t, i), ...p });
  }
  hero.head.getWorldPosition(head.hero); emus[1].head.getWorldPosition(head.e1);
}

// ---------- gancho de las armas ----------
function aimGun(idx, tn, gx, gz, dir, t, on, kneel = 1) {
  const g = lewis[idx]; g.visible = on; if (!on) return null;
  g.position.set(gx, 0.5, gz); g.lookAt(gx + dir[0] * 5, 0.5 + dir[1], gz + dir[2]);
  g.userData.tip.getWorldPosition(tmp3); return tmp3;
}
function fire(idx, t, t0, t1, dirX, y = 0.5) {
  const g = lewis[idx], fl = flashes[idx];
  const on = g.visible && t >= t0 && t < t1;
  fl.visible = on;
  if (on) { g.userData.tip.getWorldPosition(tmp3); fl.position.copy(tmp3); fl.scale.setScalar(0.7 + 0.8 * Math.abs(Math.sin(t * 60))); fl.material.opacity = 0.6 + 0.4 * Math.abs(Math.sin(t * 47)); g.position.x -= dirX * 0.02 * Math.abs(Math.sin(t * 40)); }
  return on;
}

// ---------- personajes: poses ----------
const MX0 = 0.6;
function poseCast(t) {
  hide(...toons);
  lewis.forEach(g => { g.visible = false; });
  flashes.forEach(f => { f.visible = false; });
  tracers.forEach(m => { m.visible = false; });
  const ts = truckState(t);

  // ===== c0: un soldado le dispara a la manada (gancho) =====
  if (t < c[1]) {
    const gx = -1.7, dir = [1, 0, -0.35];
    const g = lewis[0]; g.visible = true; g.position.set(gx + 0.55, 0.5, 1.25); g.lookAt(gx + 5.5, 0.9, 0.25);
    const on = fire(0, t, 0.02, c[1] - 0.3, 1);
    P(gun1, { x: gx, z: 1.35, face: 0.6, crouch: 0.35, look: toCam(V(gx, 1, 0)), squash: breathe(t), handR: V(gx + 0.45, 0.62, 1.35), handL: V(gx + 0.85, 0.55, 1.3), wR: 1, wL: 1,
      ...moodAt(t, [[0, 'neutral'], [ganT - 0.2, 'surprised'], [ganT + 0.3, 'worried']]) }, t, 1);
    gun1.head.getWorldPosition(head.g1);
    if (on) { for (let i = 0; i < tracers.length; i++) { const u = (((t + 0.4) * 9 + i / tracers.length) % 1); const m = tracers[i]; m.visible = true; m.position.set(gx + 0.9 + u * 7, 0.55 + 0.4 * u, 1.2 - 1.5 * u); m.rotation.z = 0.12; m.material.opacity = 1 - u * 0.5; } }
    P(meredith, { x: -3.3, z: 0.9, face: 0.5, squash: breathe(t, 2), look: toCam(V(-3.3, 1, 0)), handL: talk(t, -3.3, 0.9, -1), wL: 0.8, handR: V(-2.9, 1.3, 1.0), wR: win(t, 0.2, ganT, 0.3), ...moodAt(t, [[0, 'neutral'], [ganT, 'surprised']]) }, t, 3);
  }
  // ===== c1: el granjero ve cómo arrasan el trigal =====
  if (t >= c[1] && t < c[2]) {
    const fx = -4.6 + 0.45 * Math.sin(t * 1.1), enter = t < c[1] + 0.9 ? 1 : 0;
    P(farmer, { x: -4.55, z: 1.35, face: 0.55, squash: settle(t, c[1] + 0.2, 0.12) * breathe(t), y: hop(t, veinteT, 0.14) + hop(t, cultT, 0.12), look: toCam(V(-4.55, 1.2, 0)),
      handR: V(-4.0, 1.35 + 0.15 * Math.abs(Math.sin(t * 7)), 1.5), wR: win(t, cultT - 0.1, vetT, 0.2), handL: V(-5.0, 1.75, 1.3), wL: win(t, c[1] + 0.4, veinteT + 0.8, 0.2) * 0.9,
      ...moodAt(t, [[0, 'surprised'], [veinteT, 'worried'], [cultT, 'angry']]) }, t, 4);
    farmer.head.getWorldPosition(head.f);
    // el trigal pisado alrededor del granjero: su sombrero vuela de la bronca
  }
  // ===== c2: despacho del ministro =====
  if (t >= c[2] && t < c[3]) {
    const mz = -1.25;
    P(minister, { x: OX + 0.1, z: mz, face: 0.1, squash: breathe(t, 1), look: t < minT ? V(OX - 1.2, 1.4, 2.6) : toCam(V(OX, 1.4, 0)), y: hop(t, minT, 0.1) + hop(t, mandaT, 0.12),
      handR: V(OX + 0.55, 1.55, mz + 0.2), wR: win(t, mandaT, ametT + 0.4, 0.2), handL: talk(t, OX + 0.1, mz, -1), wL: 0.6, ...moodAt(t, [[0, 'neutral'], [minT - 0.2, 'sly'], [mandaT, 'happy']]) }, t, 5);
    minister.head.getWorldPosition(head.min);
    const fe = go(t, c[2], c[2] + 0.9, OX - 3.4, OX - 1.55, 0.5);
    P(farmer, { ...fe, z: 0.9, face: t < c[2] + 1.0 ? PI / 2 : 0.7, look: t < c[2] + 1.0 ? fe.look : V(OX + 0.1, 1.4, 2.6),
      ...(t >= c[2] + 1.0 ? { handR: V(OX - 1.0, 1.45 + 0.1 * Math.sin(t * 8), 1.1), wR: win(t, ayudaT - 0.1, minT, 0.2), handL: talk(t, OX - 1.55, 0.9, -1), wL: 0.7, ...moodAt(t, [[0, 'worried'], [ayudaT, 'angry'], [minT, 'neutral']]) } : { mood: 'worried' }) }, t, 4);
    farmer.head.getWorldPosition(head.f);
    // soldados entran a pasos marcados
    const sx = [OX + 3.9, OX + 4.6];
    [gun1, gun2].forEach((tn, i) => {
      const t0 = mandaT + 0.1 + i * 0.25, t1 = mandaT + 1.4 + i * 0.25, ex = [OX + 1.35, OX + 2.1][i];
      let p;
      if (t < t0) { tn.root.visible = false; return; }
      if (t < t1 + 0.1) p = { ...go(t, t0, t1, sx[i], ex, 0.5), z: 0.3, mood: 'neutral' };
      else p = { x: ex, z: 0.3, face: -0.5, squash: settle(t, t1) * breathe(t, i), look: toCam(V(ex, 1.4, 0)), ...moodAt(t, [[0, 'neutral'], [ametT, 'happy']]), handR: V(ex + 0.5, 1.75, 0.3), wR: i === 0 ? win(t, t1 + 0.1, c[3], 0.2) : 0, y: hop(t, ametT, 0.12) };
      P(tn, p, t, 6 + i);
    });
    // papel de pedido sobre el escritorio
    papers.visible = t >= ayudaT - 0.1; papers.position.set(OX - 0.4, 0.9, 0.0); papers.rotation.x = -PI / 2 + 0.3; papers.rotation.z = 0.1; papers.scale.setScalar(Math.max(0.001, back(lin(t, ayudaT - 0.1, ayudaT + 0.25))));
  } else papers.visible = false;
  // ===== c3: el mayor, las ametralladoras y las balas =====
  if (t >= c[3] && t < c[4]) {
    const t1 = c[3] + 0.9;
    const mx = MX0, gx = -1.2, hx = 2.3;
    P(meredith, { x: mx, z: 1.25, face: 0.15, squash: breathe(t), look: toCam(V(mx, 1.3, 0)), y: hop(t, mayT, 0.1) + hop(t, diezT, 0.14), handR: V(mx + 0.5, 1.75, 1.2), wR: win(t, mayT - 0.1, lewT - 0.2, 0.2), handL: talk(t, mx, 1.25, -1), wL: 0.6,
      ...moodAt(t, [[0, 'neutral'], [mayT, 'happy'], [diezT, 'sly']]) }, t, 3);
    meredith.head.getWorldPosition(head.m);
    // arma en el piso con un artillero atrás, y el otro sosteniendo la segunda
    const g0 = lewis[0]; g0.visible = true; g0.position.set(gx + 0.55, 0.5, 1.15); g0.lookAt(gx + 5, 0.5, 0.3);
    P(gun1, { x: gx - 0.2, z: 1.45, face: 0.5, crouch: 0.3, look: toCam(V(gx, 1.2, 0)), squash: breathe(t, 1), handR: V(gx + 0.28, 0.65, 1.3), handL: V(gx + 0.7, 0.55, 1.25), wR: 1, wL: 1, ...moodAt(t, [[0, 'neutral'], [lewT, 'happy']]), y: hop(t, lewT + 0.05, 0.12) }, t, 1);
    gun1.head.getWorldPosition(head.g1);
    const g1 = lewis[1]; g1.visible = true; g1.position.set(hx + 0.2, 0.5, 1.15); g1.lookAt(hx + 5, 0.5, 0.1);
    P(gun2, { x: hx - 0.15, z: 1.4, face: -0.4, crouch: 0.3, look: toCam(V(hx, 1.2, 0)), squash: breathe(t, 2), handR: V(hx - 0.05, 0.62, 1.25), handL: V(hx + 0.35, 0.55, 1.2), wR: 1, wL: 1, ...moodAt(t, [[0, 'neutral'], [lewT + 0.3, 'happy']]) }, t, 2);
    gun2.head.getWorldPosition(head.g2);
  }
  // ===== c4: persecución en camión =====
  if (t >= c[4] && t < c[5]) {
    const tr = ts, rx = tr.x;
    const g0 = lewis[0]; g0.visible = true; g0.position.set(rx - 0.55, 1.3 + 0.03 * Math.sin(t * 25), tr.z); g0.lookAt(rx + 6, 1.1, -1.0);
    const on = t > novT + 0.9 && t < gruT + 1.2; fire(0, t, novT + 0.9, gruT + 1.2, 1);
    P(gun1, { x: rx - 1.05, y: 0.5 + 0.02 * Math.sin(t * 22), z: tr.z, face: 0.35, crouch: 0.2, look: toCam(V(rx, 1.2, 0)), handR: V(rx - 0.8, 1.3, tr.z + 0.1), handL: V(rx - 0.3, 1.25, tr.z + 0.1), wR: 1, wL: 1, ...moodAt(t, [[0, 'neutral'], [gruT, 'worried'], [corT + 0.5, 'angry']]) }, t, 1);
    gun1.head.getWorldPosition(head.g1);
    P(gun2, { x: rx - 0.1, y: 0.5, z: tr.z + 0.05, face: 0.25, look: toCam(V(rx, 1.4, 0)), squash: breathe(t, 2), handL: V(rx - 0.4, 1.7, tr.z + 0.3), wL: 1, ...moodAt(t, [[0, 'neutral'], [gruT, 'surprised'], [corT + 0.5, 'worried']]), tilt: 0.1 * Math.sin(t * 6) }, t, 2);
    P(meredith, { x: rx + 0.65, y: 0.38, z: tr.z + 0.05, face: 0.3, look: toCam(V(rx, 1.5, 0)), squash: breathe(t, 3), handR: V(rx + 1.0, 1.4 + 0.05 * Math.sin(t * 9), tr.z + 0.2), wR: win(t, gruT, c[5], 0.3), ...moodAt(t, [[0, 'angry'], [gruT, 'surprised'], [corT, 'angry']]) }, t, 3);
    meredith.head.getWorldPosition(head.m);
    if (on) for (let i = 0; i < tracers.length; i++) { const u = (((t - novT) * 9 + i / tracers.length) % 1); const m = tracers[i]; m.visible = true; m.position.set(rx + 0.2 + u * 6.5, 1.2 - 0.2 * u, tr.z - 1.6 * u); m.rotation.z = -0.05; m.material.opacity = 1 - u * 0.5; }
  }
  // ===== c5: emboscada en el dique =====
  if (t >= c[5] && t < c[6]) {
    const gx = 10.4, jam = t >= trabT, jamK = win(t, trabT, escT + 0.6, 0.2);
    const g0 = lewis[0]; g0.visible = true; g0.position.set(gx + 0.5, 0.78, 0.95); g0.lookAt(gx + 6, 0.8, -0.6);
    const shooting = t > diqT + 0.9 && t < trabT;
    fire(0, t, diqT + 0.9, trabT, 1);
    const shake = jam ? 0.04 * Math.sin(t * 50) * win(t, trabT, trabT + 0.9, 0.1) : 0;
    g0.position.y += shake;
    P(gun1, { x: gx - 0.15, z: 1.2, face: 0.5, crouch: 0.15, look: toCam(V(gx, 1.2, 0)), squash: breathe(t), handR: V(gx + 0.3, 0.9, 1.05), handL: V(gx + 0.75, 0.82, 1.0), wR: 1, wL: 1, tilt: shake * 3,
      ...moodAt(t, [[0, 'neutral'], [embT, 'sly'], [diqT + 0.9, 'neutral'], [trabT, 'surprised'], [trabT + 0.5, 'worried'], [bandT, 'angry']]) }, t, 1);
    gun1.head.getWorldPosition(head.g1);
    P(meredith, { x: gx + 1.6, z: 1.3, face: -0.3, squash: breathe(t, 2), look: t < trabT ? V(gx + 4, 1.0, -0.5) : toCam(V(gx + 1.7, 1.3, 0)), y: hop(t, trabT + 0.1, 0.16), handR: V(gx + 1.35, 1.65, 1.2), wR: win(t, trabT + 0.2, bandT, 0.2),
      ...moodAt(t, [[0, 'neutral'], [diqT, 'sly'], [trabT, 'surprised'], [trabT + 0.4, 'angry']]) }, t, 3);
    meredith.head.getWorldPosition(head.m);
    P(gun2, { x: gx - 1.4, z: 1.1, face: 0.6, crouch: 0.35, look: V(gx + 4, 0.9, -0.5), squash: breathe(t, 2), handR: V(gx - 1.1, 0.6, 1.1), handL: V(gx - 0.8, 0.55, 1.0), wR: 0.8, wL: 0.8, ...moodAt(t, [[0, 'neutral'], [trabT, 'surprised']]) }, t, 2);
    gun2.head.getWorldPosition(head.g2);
    if (shooting) for (let i = 0; i < tracers.length; i++) { const u = (((t - diqT) * 9 + i / tracers.length) % 1); const m = tracers[i]; m.visible = true; m.position.set(gx + 1.0 + u * 7, 0.85 - 0.3 * u, 0.9 - 1.4 * u); m.rotation.z = -0.04; m.material.opacity = 1 - u * 0.5; }
  }
  // ===== c6: despacho (prensa) y después se retiran en el camión =====
  if (t >= c[6] && t < retT - 0.15) {
    const mz = -1.25, bad = popIn(t, preT - 0.1, retT);
    P(minister, { x: OX + 0.1, z: mz, face: 0.05, squash: breathe(t, 1), look: toCam(V(OX, 1.5, 0)), y: hop(t, preT, 0.1), handL: V(OX - 0.45, 1.05, mz + 0.5), wL: 0.9, handR: V(OX + 0.45, 1.05, mz + 0.5), wR: 0.9, ...moodAt(t, [[0, 'neutral'], [preT - 0.1, 'worried'], [preT + 0.9, 'angry']]) }, t, 5);
    minister.head.getWorldPosition(head.min);
    news.visible = bad > 0.01; news.position.set(OX, 1.12 + 0.1 * bad, 0.62); news.rotation.z = 0.06 * Math.sin(t * 5); news.scale.setScalar(Math.max(bad, 0.001));
    news.rotation.x = -0.1;
  } else { news.visible = false; }
  // ===== retirada, regreso y cuartel =====
  if (ts && (t >= retT - 0.15)) {
    if (t < retT + 0.0 && false) { }
    const dir = ts.dir;
    truckPose(ts, t);
    const bedY = 0.45, wob = 0.012 * Math.sin(t * 26) * ts.moving;
    const going = t < c[7], coming = t >= c[7] && t < c[8];
    const mood = going ? [[0, 'worried'], [retT + 0.6, 'sly']] : [[0, 'angry']];
    const fac = dir > 0 ? 0.4 : -0.4;
    if (t < c[8]) {
      P(gun1, { x: ts.x - 0.95 * dir, y: bedY + wob, z: ts.z, face: fac, squash: breathe(t, 1), look: toCam(V(ts.x, 1.3, 0)), handR: V(ts.x - 0.6 * dir, 0.95, ts.z + 0.3), wR: 0.8, ...moodAt(t, mood), tilt: 0.06 * Math.sin(t * 5) }, t, 1);
      P(gun2, { x: ts.x - 0.35 * dir, y: bedY + wob, z: ts.z + 0.05, face: fac, squash: breathe(t, 2), look: toCam(V(ts.x, 1.3, 0)), handL: V(ts.x - 0.1 * dir, 1.7, ts.z + 0.3), wL: coming ? 1 : 0.5, ...moodAt(t, mood) }, t, 2);
      P(meredith, { x: ts.x + 0.65 * dir, y: 0.4, z: ts.z + 0.05, face: fac, squash: breathe(t, 3), look: toCam(V(ts.x, 1.5, 0)), handR: V(ts.x + 0.95 * dir, 1.35, ts.z + 0.2), wR: coming ? win(t, nuevoT - 0.2, c[8], 0.2) : 0, ...moodAt(t, mood) }, t, 3);
      meredith.head.getWorldPosition(head.m); gun1.head.getWorldPosition(head.g1);
    }
  }
  // ===== c8: el informe del mayor =====
  if (t >= c[8] && t < c[9]) {
    const mx = 0.9, t1 = c[8] + 0.3;
    P(meredith, { x: mx, z: 1.3, face: 0.15, squash: settle(t, c[8] + 0.2, 0.1) * breathe(t), look: toCam(V(mx, 1.3, 0)), y: hop(t, dicT, 0.1) + hop(t, novecT, 0.14), handL: V(mx - 0.28, 1.0, 1.55), wL: back(lin(t, infT - 0.3, infT + 0.1)), handR: talk(t, mx, 1.3, 1), wR: 0.7,
      ...moodAt(t, [[0, 'neutral'], [infT, 'happy'], [novecT, 'surprised'], [balaT, 'worried']]) }, t, 3);
    meredith.head.getWorldPosition(head.m);
    P(gun1, { x: -1.0, z: 1.2, face: 0.45, squash: breathe(t, 1), look: toCam(V(-1, 1.3, 0)), handL: talk(t, -1, 1.2, -1), wL: 0.5, ...moodAt(t, [[0, 'neutral'], [novecT, 'surprised']]), y: hop(t, novecT + 0.1, 0.1) }, t, 1);
    P(gun2, { x: 2.8, z: 1.1, face: -0.5, squash: breathe(t, 2), look: toCam(V(2.8, 1.3, 0)), handL: talk(t, 2.8, 1.1, -1), wL: 0.4, ...moodAt(t, [[0, 'neutral'], [balaT, 'worried']]) }, t, 2);
    gun1.head.getWorldPosition(head.g1);
  }
  // ===== c9: ni una baja =====
  if (t >= c[9] && t < c[10]) {
    const up = win(t, niT - 0.3, sigT - 0.1, 0.2), stolen = t >= sigT - 0.25;
    P(gun1, { x: -1.55, z: 1.2, face: 0.35, squash: breathe(t, 1), y: hop(t, niT, 0.18), look: toCam(V(-1.55, 1.3, 0)), handL: V(-1.8, 1.85, 1.3), handR: V(-1.3, 1.85, 1.3), wL: up, wR: up, ...moodAt(t, [[0, 'worried'], [niT - 0.3, 'happy']]) }, t, 1);
    P(meredith, { x: 0.2, z: 1.25, face: lerp(0.2, 0.8, prog(t, sigT - 0.2, sigT + 0.2)), squash: breathe(t, 3), y: hop(t, niT + 0.1, 0.18) + hop(t, sigT + 0.1, 0.12), look: stolen ? head.hero : toCam(V(0.2, 1.3, 0)), handL: V(-0.05, 1.85, 1.3), handR: V(0.45, 1.85, 1.3), wL: up, wR: up, tilt: stolen ? 0.15 : 0, ...moodAt(t, [[0, 'worried'], [niT - 0.3, 'happy'], [sigT - 0.2, 'surprised']]) }, t, 3);
    P(gun2, { x: 1.2, z: 1.0, face: -0.1, squash: breathe(t, 2), y: hop(t, niT + 0.2, 0.18), look: toCam(V(1.2, 1.3, 0)), handL: V(0.95, 1.85, 1.2), handR: V(1.45, 1.85, 1.2), wL: up, wR: up, ...moodAt(t, [[0, 'worried'], [niT - 0.3, 'happy'], [sigT, 'surprised']]) }, t, 2);
    meredith.head.getWorldPosition(head.m); gun1.head.getWorldPosition(head.g1);
    hatM.visible = !stolen;
  } else hatM.visible = true;
  // ===== c10: cerca y recompensa =====
  if (t >= c[10] && t < c[11]) {
    const hit = Math.abs(Math.sin((t - c[10]) * 5.5));
    P(farmer, { x: -0.5, z: 1.2, face: 0.3, squash: breathe(t), look: toCam(V(-0.5, 1.2, 0)), y: hop(t, recT, 0.14), handR: V(-0.05, 1.2 + 0.7 * hit, 1.1), wR: 1, handL: V(-0.85, 1.0, 1.0), wL: 0.8,
      ...moodAt(t, [[0, 'worried'], [recT - 0.1, 'happy'], [cerT, 'sly']]) }, t, 4);
    farmer.head.getWorldPosition(head.f);
  }
  // ===== c11: final: los demás miran al campeón =====
  if (t >= c[11]) {
    P(farmer, { x: -3.4, z: 1.2, face: 0.5, squash: breathe(t), look: head.hero, y: hop(t, quienT, 0.1), handL: V(-3.7, 1.8, 1.1), wL: win(t, quienT, END + 1, 0.2), ...moodAt(t, [[0, 'surprised'], [pajaT, 'worried']]) }, t, 4);
    P(meredith, { x: 3.7, z: 1.0, face: -0.5, squash: breathe(t, 3), look: head.hero, tilt: 0.1, handR: V(4.0, 1.5, 1.0), wR: win(t, quienT, END + 1, 0.2), ...moodAt(t, [[0, 'surprised'], [pajaT, 'worried']]) }, t, 3);
    farmer.head.getWorldPosition(head.f);
  }
  // sombreros
  hatF.visible = true; hat1.visible = true; hat2.visible = true;
}

// ---------- camión: dibujo ----------
function truckPose(ts, t) {
  truck.visible = !!ts; if (!ts) return;
  truck.position.set(ts.x, 0.012 * Math.sin(t * 28) * ts.moving, ts.z); truck.scale.x = ts.dir;
  truck.userData.ws.forEach(w => { w.rotation.z = -ts.x / 0.3 * ts.dir; });
  const v = ts.moving > 0.3;
  truckDust(t, 0, ts.x - ts.dir * 1.8, ts.z - 0.1, -ts.dir, 0.15);
}

// ---------- cámara ----------
const ZC = 8.0;
k.shots([
  // c0: gancho (general con cartel -> primer plano del artillero -> contrapicado del emú)
  { t: 0, pos: [-0.7, 2.6, 9.8], look: [-0.7, 1.6, 0.8] },
  { t: 0.85, pos: [-1.5, 1.9, 4.8], look: [-1.4, 1.65, 1.3] },
  { t: pajT - 0.25, pos: [0.9, 0.7, 4.4], look: [0.8, 1.85, 1.2] },
  // c1: trigal comido
  { t: c[1], pos: [-4.2, 2.6, 8.8], look: [-4.0, 1.5, 0.3] },
  { t: veinteT - 0.2, pos: [-2.8, 3.4, 10.0], look: [-2.6, 1.2, -0.3], glide: true },
  { t: cultT - 0.2, pos: [-3.9, 2.2, 5.6], look: [-4.4, 1.9, 1.3] },
  { t: vetT - 0.1, pos: [-3.8, 2.5, 7.4], look: [-3.9, 1.8, 1.0] },
  // c2: despacho
  { t: c[2], pos: [OX - 1.8, 2.3, 8.6], look: [OX - 1.8, 1.8, 0.2], cut: true },
  { t: ayudaT - 0.2, pos: [OX - 1.4, 2.0, 4.8], look: [OX - 1.4, 1.95, 0.9] },
  { t: minT - 0.1, pos: [OX + 0.1, 2.05, 4.8], look: [OX + 0.1, 2.0, -1.2] },
  { t: mandaT - 0.2, pos: [OX - 0.2, 2.4, 9.6], look: [OX - 0.2, 1.7, 0.2] },
  { t: ametT - 0.3, pos: [OX + 1.7, 2.0, 5.2], look: [OX + 1.7, 1.9, 0.3] },
  // c3: preparativos
  { t: c[3], pos: [0.6, 2.2, 8.0], look: [0.6, 1.65, 1.2], cut: true },
  { t: lewT - 0.3, pos: [-0.9, 1.8, 4.4], look: [-0.8, 1.55, 1.3] },
  { t: diezT - 0.4, pos: [2.6, 2.3, 7.2], look: [2.6, 1.3, 0.8] },
  { t: balT - 0.2, pos: [2.5, 2.0, 5.8], look: [2.5, 1.5, 1.0] },
  // c4: persecución en camión
  { t: c[4], pos: [-2.9, 2.4, 11.0], look: [-2.9, 1.5, 0.0], cut: true },
  { t: novT + 0.5, pos: [0.9, 2.5, 11.0], look: [0.9, 1.4, 0.0], glide: true },
  { t: gruT - 0.2, pos: [3.9, 2.8, 11.5], look: [3.9, 1.3, 0.0], glide: true },
  { t: corT - 0.1, pos: [6.5, 2.8, 11.5], look: [6.5, 1.3, 0.0], glide: true },
  { t: c[5] - 0.4, pos: [9.4, 2.6, 10.5], look: [9.4, 1.3, 0.0], glide: true },
  // c5: dique
  { t: c[5], pos: [11.9, 2.3, 10.5], look: [12.3, 1.2, 0.0], cut: true },
  { t: embT - 1.3, pos: [11.0, 1.9, 5.6], look: [10.6, 1.5, 1.2] },
  { t: embT + 0.6, pos: [12.6, 2.6, 11.5], look: [13.0, 1.0, -0.5] },
  { t: diqT + 0.5, pos: [11.2, 1.9, 5.2], look: [10.9, 1.7, 1.0] },
  { t: trabT - 0.5, pos: [10.6, 2.0, 5.4], look: [10.4, 1.7, 1.0] },
  { t: trabT, pos: [10.6, 2.0, 5.0], look: [10.3, 1.7, 1.0] },
  { t: trabT + 0.8, pos: [13.4, 2.6, 10.5], look: [13.9, 1.2, -0.5] },
  { t: bandT, pos: [15.0, 3.0, 11.0], look: [15.5, 1.0, -1.2] },
  // c6: despacho y retirada
  { t: c[6], pos: [OX + 0.1, 2.3, 5.6], look: [OX + 0.1, 1.9, -0.2], cut: true },
  { t: preT - 0.1, pos: [OX + 0.05, 2.2, 4.8], look: [OX + 0.05, 1.9, 0.0] },
  { t: retT - 0.15, pos: [2.2, 2.4, 10.0], look: [2.0, 1.5, 0.4], cut: true },
  // c7: vuelven
  { t: c[7], pos: [-7.8, 2.3, 10.0], look: [-7.8, 1.5, 0.6], cut: true },
  { t: nuevoT - 0.4, pos: [-2.8, 2.3, 9.0], look: [-2.8, 1.6, 0.8], glide: true },
  { t: nuevoT + 0.3, pos: [-2.6, 2.2, 7.4], look: [-2.7, 1.8, 0.8] },
  // c8: informe
  { t: c[8], pos: [0.9, 2.2, 6.8], look: [0.9, 1.8, 1.3], cut: true },
  { t: dicT + 0.8, pos: [-1.0, 1.9, 4.8], look: [-1.0, 1.7, 1.2] },
  { t: infT - 0.3, pos: [0.9, 1.95, 4.6], look: [0.9, 1.8, 1.3] },
  { t: novecT - 0.1, pos: [0.8, 2.3, 7.4], look: [0.8, 1.7, 0.6] },
  { t: novecT + 1.0, pos: [2.8, 2.0, 5.2], look: [2.8, 1.7, 1.1], glide: true },
  { t: balaT - 0.2, pos: [-0.6, 1.9, 5.4], look: [-0.3, 1.7, 1.2] },
  // c9: ni una baja
  { t: c[9], pos: [-0.2, 2.3, 10.0], look: [-0.2, 1.7, 1.1], cut: true },
  { t: niT, pos: [-0.2, 2.3, 9.4], look: [-0.2, 1.7, 1.1] },
  { t: sigT - 0.5, pos: [1.2, 2.3, 8.8], look: [1.2, 1.8, 1.0] },
  { t: sigT + 0.4, pos: [1.3, 2.2, 7.8], look: [1.3, 1.8, 1.1] },
  // c10: cerca y recompensas
  { t: c[10], pos: [-0.5, 2.3, 6.2], look: [-0.5, 1.7, 0.9], cut: true },
  { t: recT - 0.2, pos: [0.45, 2.5, 9.4], look: [0.45, 1.6, 0.4] },
  { t: recT + 0.9, pos: [-0.3, 1.5, 4.6], look: [-0.4, 1.7, 1.0] },
  { t: cerT - 0.1, pos: [1.2, 2.4, 7.5], look: [1.2, 1.6, 0.5], glide: true },
  { t: c[11] - 1.0, pos: [0.4, 2.4, 9.0], look: [0.4, 1.4, 0.2], glide: true },
  // c11: final
  { t: c[11], pos: [0.4, 2.3, 7.4], look: [0.4, 1.8, 1.2], cut: true },
  { t: quienT, pos: [0.4, 2.1, 5.4], look: [0.4, 1.95, 1.4] },
  { t: pajaT - 0.2, pos: [0.4, 2.0, 4.4], look: [0.4, 1.95, 1.4] },
  { t: pajaT + 0.8, pos: [0.2, 2.6, 10.4], look: [0.3, 1.4, 0.5] },
]);

// ---------- carteles ----------
const aboveH = () => tmp2.set(head.hero.x, head.hero.y + 0.5, head.hero.z);
const t0tag = tag({ text: 'Australia, 1932', big: true, off: BIG, from: 0, to: pajT - 0.2 }); t0tag.from = -0.4;       // visible desde el cuadro 0
tag({ text: '¡Guerra a pájaros!', big: true, off: BIG, from: pajT - 0.1, to: c[1] - 0.05 });
tag({ text: '20.000 emúes', big: true, off: BIG, from: veinteT, to: cultT - 0.1 });
tag({ text: '¡Mis cultivos!', big: true, off: BIG, from: cultT, to: vetT - 0.1 });
tag({ text: 'Granjero veterano', at: () => tmp2.set(head.f.x, head.f.y + 0.5, head.f.z), off: [180, -330], from: vetT, to: c[2] });
tag({ text: 'Ministro de Defensa', at: () => tmp2.set(head.min.x, head.min.y + 0.5, head.min.z), off: [-120, -330], from: minT, to: mandaT });
tag({ text: '¡Soldados!', big: true, off: BIG, from: mandaT + 0.2, to: ametT - 0.1 });
tag({ text: 'Ametralladoras', big: true, off: BIG, from: ametT, to: c[3] });
tag({ text: 'Mayor Meredith', at: () => tmp2.set(head.m.x, head.m.y + 0.5, head.m.z), off: [-150, -330], from: mayT, to: lewT - 0.2 });
tag({ text: '2 Lewis', big: true, off: BIG, from: lewT, to: diezT - 0.1 });
tag({ text: '10.000 balas', big: true, off: BIG, from: diezT, to: c[4] });
tag({ text: 'Noviembre 1932', big: true, off: BIG, from: novT, to: gruT - 0.1 });
tag({ text: '¡Corren más!', big: true, off: BIG, from: corT, to: c[5] });
tag({ text: '¡Lo más raro!', big: true, off: BIG, from: impT1 + 0.05, to: embT - 0.1 });
tag({ text: 'Emboscada', big: true, off: BIG, from: embT, to: diqT - 0.1 });
tag({ text: 'Dique', at: () => tmp2.set(DAMX, 0.5, DAMZ), off: [0, -330], from: diqT, to: trabT - 0.5 });
tag({ text: '¡Se traba!', big: true, off: BIG, from: trabT, to: bandT - 0.1 });
tag({ text: '¡Se escapan!', big: true, off: BIG, from: bandT, to: c[6] });
tag({ text: 'Críticas', big: true, off: BIG, from: preT, to: retT - 0.3 });
tag({ text: 'Retirada', big: true, off: BIG, from: retT, to: c[7] });
tag({ text: '¡Otra vez!', big: true, off: BIG, from: nuevoT, to: c[8] });
tag({ text: '10 de diciembre', big: true, off: BIG, from: dicT, to: infT - 0.1 });
tag({ text: 'Informe oficial', at: () => tmp2.set(head.m.x, head.m.y + 0.5, head.m.z), off: [-140, -330], from: infT, to: novecT - 0.1 });
tag({ text: '986 emúes', big: true, off: BIG, from: novecT, to: balaT - 0.1 });
tag({ text: 'Casi 10.000 balas', big: true, off: BIG, from: balaT, to: c[9] });
tag({ text: 'Bajas: 0', big: true, off: BIG, from: niT, to: sigT - 0.2 });
tag({ text: '¡Mi sombrero!', big: true, off: BIG, from: sigT - 0.1, to: c[10] });
tag({ text: 'Recompensas', big: true, off: BIG, from: recT, to: cerT - 0.1 });
tag({ text: 'Cercas', big: true, off: BIG, from: cerT, to: c[11] });
tag({ text: '¿Quién ganó?', big: true, off: BIG, from: quienT, to: pajaT - 0.1 });
tag({ text: '¡Los pájaros!', big: true, off: BIG, from: pajaT, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(0.6, 'thud', 0.5); sfx(impT1, 'riser_to', 1); sfx(impT1, 'boom', 0.5); sfx(impT2, 'riser_to', 1);
sfx(veinteT, 'pop', 0.7); sfx(mandaT + 0.2, 'thud', 0.5);
sfx(ametT, 'boom', 0.5); sfx(diezT, 'tap', 0.7);
sfx(gruT, 'whoosh', 0.8); sfx(trabT, 'clang', 0.8); sfx(bandT, 'whoosh', 0.8);
sfx(preT, 'pop', 0.8); sfx(retT, 'whoosh', 0.6); sfx(nuevoT, 'whoosh', 0.7);
sfx(novecT, 'boom', 0.5); sfx(sigT - 0.1, 'pop', 0.8); sfx(cerT, 'thud', 0.6); sfx(recT, 'tap', 0.6);
sfx(pajaT, 'riser_to', 1); sfx(pajaT, 'boom', 0.6);

// ---------- cuadro ----------
k.follow(t => t < c[1] ? head.g1 : t < c[2] ? head.f : t < c[3] ? head.min : t < c[8] ? head.m : head.hero);
k.run(t => {
  poseEmus(t); poseCast(t);
  poseEmus(t);                                                   // segunda pasada: ya se conocen las cabezas
  const ts = truckState(t); if (!(t >= retT - 0.15)) truckPose(ts, t);
  // trigal: ondea y se aplasta al pasar la manada
  const w = wave(t);
  for (const g of tufts) { const eaten = t >= c[1] ? lin(w - g.userData.x, 0, 0.8) : 0; g.scale.y = 1 - 0.8 * eaten; g.rotation.z = 0.05 * Math.sin(t * 1.8 + g.userData.ph) * (1 - eaten) + 0.5 * eaten * (g.userData.ph % 2 > 1 ? 1 : -1); }
  mill.userData.hub.rotation.z = -t * 0.9;
  sunG.rotation.z = t * 0.15;
  if (scene.userData.flag) scene.userData.flag(t);
  clock.userData.pend.rotation.z = 0.4 * Math.sin(t * 3.2); clock.userData.hand.rotation.z = -t * 0.5;
  // cajas de munición apiladas en c3 (caen con rebote)
  crates.forEach((g, i) => { const base = c[3] + 0.3, s = (t >= base && t < c[4]) ? back(lin(t, diezT - 0.4 + 0.07 * i, diezT - 0.1 + 0.07 * i)) : 0; g.visible = s > 0.01; const p = g.userData.p; g.position.set(2.9 + p[0], p[1] + (1 - s) * 2.5, 0.3 + p[2]); g.scale.setScalar(Math.max(0.001, s)); });
  // cerca nueva
  fence.visible = t >= c[10];
  fencePosts.forEach((g, i) => { const s = back(lin(t, c[10] + 0.4 + i * 0.28, c[10] + 0.7 + i * 0.28)); g.scale.setScalar(Math.max(0.001, s)); g.visible = s > 0.01; });
  rails.forEach((r, i) => { r.scale.x = Math.max(0.001, prog(t, c[10] + 0.8, c[10] + 3.0)); r.position.x = -4.0 + 4.1 * r.scale.x; });
  reward.visible = t >= recT - 0.2 && t < c[11] + 0.2; reward.scale.setScalar(Math.max(0.001, back(lin(t, recT - 0.2, recT + 0.2))));
  // monedas que llueven
  coins.forEach((m, i) => { const u = lin(t, recT + 0.1 + i * 0.18, recT + 1.1 + i * 0.18); k.glyphAt(m, tmp.set(-2.1 + (i - 2) * 0.4, 1.2, 1.2), 0, 1.0 * u, u > 0 && u < 1 && t < c[11] ? back(u * 3) * (1 - prog(u, 0.7, 1)) : 0, 0); });
  // destellos y signos
  sparks.forEach((m, i) => {
    const kk = (t < c[1] ? popIn(t, ganT + 0.1, c[1]) : t >= c[11] ? popIn(t, quienT + 0.2, END + 2) : 0) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6));
    k.glyphAt(m, head.hero, [-0.5, 0.5, -0.4, 0.45, -0.7, 0.7][i], [0.35, 0.4, -0.3, -0.35, 0.05, 0.0][i], Math.max(kk, 0), t * 1.5 + i);
  });
  k.glyphAt(nope, head.g1, 0.5, 0.35, (t >= trabT && t < bandT + 0.4) ? popIn(t, trabT, bandT + 0.4) : 0, 0.15 * Math.sin(t * 9));
  k.glyphAt(bang, head.f, 0, 0.62, (t >= c[1] && t < c[2]) ? popIn(t, c[1] + 0.2, veinteT + 0.6) : 0, 0.1 * Math.sin(t * 9));
  k.glyphAt(qm, head.m, 0, 0.62, (t >= sigT && t < c[10]) ? popIn(t, sigT + 0.1, c[10]) : 0, 0.12 * Math.sin(t * 7));
  if (t >= trabT && t < bandT + 0.8) jamSmoke(t, trabT, 10.9, 1.1, 1, 0.9);
  if (t >= trabT + 0.4 && t < bandT + 0.8) jamSmoke(t, trabT + 0.4, 10.8, 1.1, -1, 0.9);
  if (t >= bandT - 0.6 && t < c[6]) { dustA(t, escT - 0.6, DAMX + 2.2, -0.6, 1, 0.1); dustB(t, escT - 0.5, DAMX + 3.0, -1.3, -1, 0.1); dustC(t, escT - 0.4, DAMX + 2.6, -1.9, 1, 0.1); }
  if (t >= gruT && t < gruT + 1.5) { dustA(t, gruT, 5.2, -1.0, 1, 0.1); dustB(t, gruT + 0.1, 5.4, -1.5, -1, 0.1); dustC(t, gruT + 0.15, 5.0, -0.8, 1, 0.1); }
  // sudor del granjero y del mayor cuando pasa algo malo
  sweat.forEach((m, i) => {
    const on = (t > trabT + 0.3 && t < bandT + 0.5) || (t > c[1] + 0.4 && t < veinteT + 1.8), who = (t > c[1] && t < c[2]) ? head.f : head.m, u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1;
    m.visible = on; if (!on) return; m.position.set(who.x + s * (0.3 + 0.25 * u), who.y + 0.22 + 0.3 * u - 0.6 * u * u, who.z + 0.25); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u);
  });
  // líneas de velocidad en la persecución
  const chase = t > c[4] + 0.2 && t < c[5] - 0.2;
  speed.forEach((m, i) => { m.visible = chase; if (!chase) return; const rx = ts ? ts.x : 0; m.position.set(rx - 1.9 - 0.2 * i - 0.3 * Math.abs(Math.sin(t * 40 + i)), 0.25 + i * 0.25, (ts ? ts.z : 0) + 0.6); m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); });
  tracers.forEach(m => { if (m.visible) m.material.needsUpdate = false; });
  // plumas que vuelan cuando el emú se asusta
  if (t >= escT - 0.6 && t < escT + 0.5) feather(t, escT - 0.6, DAMX + 1.9, -0.4, 1, 0.9);
});
