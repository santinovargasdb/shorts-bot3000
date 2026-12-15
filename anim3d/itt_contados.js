// inthistown — itt_contados (11-dic, LARGO, parte 8): "En este pueblo todos tienen un número arriba de la cabeza… menos yo." (ES y EN)
// Cada vecino tiene flotando cuántos husses le quedan en la vida; un huss arregla cualquier cosa, así que nadie los gasta (panadero 3,
// guardados para su boda; alcaldesa 12, uno por Año Nuevo; cartero 1, en una caja fuerte). Lola no tiene número y los gasta ayudando:
// pan quemado (tres amasadas), fuente trabada (tres pisotones), rueda, techo del bingo. Una noche, en el espejo: un 3 chiquito. Deja de
// gastar; el pueblo se queda raro y Tito más. Tito también tiene número: 1. Ella se hace la dormida y lo ve: cada noche, desde que nació,
// Tito le pasaba uno. Le devuelve todos (tres soplidos), se lo pasan ida y vuelta hasta el amanecer… y los números se borran.
// Un plano por frase; los tríos son tres mini-planos cortados EN los ataques del huss fijo (golpesHuss). Todo sale de los tiempos de la voz.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { plaza, calle, casaLola, panaderia, despacho, bingo, atril, cartel, prepararRender, PROPS } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, hacia, posar, globo, sobre, globoPop, poseTapar, nubes, puestoAmasar,
  poseAmasarAbierto, golpes, paloma, enPantalla, veloRecuerdo, grisDe, golpesHuss, inicioTrioHuss, saltitoHuss, textoMundo } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { kiosco: 'KIOSCO', pan: 'PANADERÍA', alc: 'ALCALDESA', alma: 'AÑOS', bingo: 'BINGO' },
             en: { kiosco: 'KIOSK', pan: 'BAKERY', alc: 'MAYOR', alma: 'YEARS', bingo: 'BINGO' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.15;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const GS = i => golpesHuss(inicioTrioHuss(husses(i)));
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); };
const sin = Math.sin, cos = Math.cos;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _v = new THREE.Vector3();
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const exacta = (i, ps, n = 0) => { const ws = E.palabras(i).filter(w => ps.includes(nrm(w.text))); return ws[n] ? ws[n].start : E.palabra(i, ...ps); };
const W = (i, es, en, n = 0) => (ES ? exacta(i, [es], n) : exacta(i, [en], n)) - 0.06;   // corte justo antes de esa palabra
const mitad = (i, f = 0.5) => F[i].start + f * (F[i].end - F[i].start);
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
const sacude = (t, gs, f = 40, d = 9) => gs.reduce((s, g) => (t >= g ? s + Math.exp(-d * (t - g)) * sin(f * (t - g)) : s), 0);
const hs = (i, q) => { const s = sin(i * 127.1 + q * 311.7) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const plzN = E.set(plaza(scene, { cartel: TX.kiosco, noche: true }));
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const des = E.set(despacho(scene, { cartel: TX.alc }));
const cal = E.set(calle(scene, { seed: 3 }));
const bin = E.set(bingo(scene, { cartel: TX.bingo }));
const cuN = E.set(casaLola(scene, { noche: true }));
const cuD = E.set(casaLola(scene, {}));
const grisP = grisDe(plz);
for (const cu of [cuN, cuD]) cu.group.traverse(o => { if (o.isGroup && Math.abs(o.position.x + 0.75) < 1e-3 && Math.abs(o.position.y - 0.75) < 1e-3 && Math.abs(o.position.z - 0.45) < 1e-3) o.visible = false; });
// la fuente de cada plaza: los chorros (cubitos de agua) se pueden apagar
const chorros = s => { const f = s.group.children.find(o => o.isGroup && Math.abs(o.position.z + 3.6) < 1e-3 && Math.abs(o.position.x) < 1e-3);
  const out = []; if (f) f.traverse(m => { if (m.isMesh && m.geometry && m.geometry.boundingSphere === null) m.geometry.computeBoundingSphere(); if (m.isMesh && m.geometry.boundingSphere.radius < 0.07) out.push(m); }); return out; };
const CH = new Map([[plz, chorros(plz)], [plzN, chorros(plzN)]]);
const FU = { x: 0, z: -3.6 }, RIM = 0.48;

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, gorro: 'sombrero', gorroColor: 0x3a2a55, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const pana = E.actor(makeBlocky(LOOKS.panadero));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const abu = E.actor(makeBlocky(LOOKS.abuela));
const vec = [1, 2, 3, 5, 6, 8].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
const PALC = [0x9aa3b5, 0x8d96a8, 0xa9b1c0, 0x7f889a, 0xb4b9c6, 0x949db0];
const pals = PALC.map((c, i) => { const q = paloma({ s: 1.15, color: c, cuello: [0x6fc3a8, 0x9d7fd6, 0x5fb0c6][i % 3], k: i * 1.37 }); E.prop(q.g); return q; });

// ------------------------------------------------ números arriba de la cabeza ------------------------------------------------
function numero(alto = 0.22) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(alto, alto), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
  m.renderOrder = 7; m.frustumCulled = false; let ult = null;
  m.userData.poner = (n, color = '#ffffff', glow = 0) => { const key = `${n}|${color}|${glow}`; if (key === ult) return; ult = key;
    x.clearRect(0, 0, 256, 256); const s = String(n), px = s.length > 1 ? 150 : 190;
    x.font = `800 ${px}px Montserrat, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    if (glow) { x.shadowColor = color; x.shadowBlur = 46; x.fillStyle = color; x.fillText(s, 128, 138); x.shadowBlur = 0; }
    x.lineWidth = 26; x.strokeStyle = '#1e1428'; x.strokeText(s, 128, 138); x.fillStyle = color; x.fillText(s, 128, 138); tex.needsUpdate = true; };
  return m;
}
const NVAL = new Map([[pana, 3], [cart, 1], [abu, 40], [alc, 12]]); vec.forEach((c, j) => NVAL.set(c, [7, 25, 2, 19, 8, 33][j]));
const NM = new Map(); for (const c of NVAL.keys()) NM.set(c, E.prop(numero(0.28)));
const numL = E.prop(numero(0.2)), numT = E.prop(numero(0.15)), numV = E.prop(numero(0.18));
const numP = pals.map(() => E.prop(numero(0.13)));
let T_11 = Infinity;                                             // la alcaldesa pasa de 12 a 11 (Año Nuevo)
const valDe = (c, t) => (c === alc ? (t < T_11 ? 12 : 11) : NVAL.get(c));
let lolaAcostada = false;
function cabDe(c, out = _v) {
  if (c === tito || c.hd) { c.hd.getWorldPosition(out); out.y += c === tito ? 0.17 : 0.14; return out; }
  if (c === lola && lolaAcostada) { lola.parts.head.getWorldPosition(out); out.x += 0.06; out.y += 0.28; out.z += 0.11; return out; }
  c.headTop(out); out.y += 0.17; return out;
}
function ponerNum(m, p, { s = 1, op = 1, gira = 0 } = {}) {
  m.position.copy(p); m.quaternion.copy(camera.quaternion); if (gira) m.rotateY(gira); m.scale.setScalar(Math.max(0.001, s)); m.material.opacity = op; m.visible = s > 0.002 && op > 0.01; }
const NMs = (...cs) => cs.map(c => NM.get(c));
const _h = new THREE.Vector3(), _q = new THREE.Vector3();
function tapaLola(p) { if (!lola.root.visible || lolaAcostada) return false; lola.headTop(_h); const dh = _h.distanceTo(camera.position), dp = p.distanceTo(camera.position);
  if (dp < dh - 0.2) return false; _q.copy(p).project(camera); _h.project(camera); return Math.abs(_q.x - _h.x) < 0.55 && _q.y > _h.y - 0.15 && _q.y < _h.y + 0.75; }
/** Números de los vecinos: flotan con un vaivén chiquito cada uno. */
const nums = (t, cs, o = {}) => cs.forEach((c, j) => { const m = NM.get(c); m.userData.poner(valDe(c, t)); const p = cabDe(c, _a); p.y += 0.025 * sin(t * 2.1 + j * 1.7);
  ponerNum(m, p, { s: (o.s ?? 1) * (o.sDe ? o.sDe(c) : 1), op: o.op ?? 1, gira: o.gira ? o.gira(c) : 0 }); if (tapaLola(m.position)) m.visible = false; });
// --- Lola y Tito: números que viajan de una cabeza a la otra (TR se llena más abajo, con los tiempos de la voz)
const TR = [];                // { t0, t1, de: 'T' | 'L' }  (el que da pierde en t0; el que recibe suma en t1)
let T_TRES = Infinity, T_TNUM = Infinity, T_GONE = Infinity, T_BLANCO = Infinity;
const lolaN = t => { if (t < T_TRES || t >= T_GONE) return null; let v = 3; for (const r of TR) { if (r.de === 'T' && t >= r.t1) v++; if (r.de === 'L' && t >= r.t0) v--; } return v; };
const titoN = t => { if (t < T_TNUM || t >= T_GONE) return null; let v = 1; for (const r of TR) { if (r.de === 'L' && t >= r.t1) v++; if (r.de === 'T' && t >= r.t0) v--; } return v; };
/** Pone el número de Lola, el de Tito y el que vuela. o: { titila, sL, sT, conT } */
function numsLT(t, o = {}) {
  const vl = lolaN(t); numL.visible = false; numT.visible = false; numV.visible = false;
  if (vl !== null && vl > 0 && o.L !== false) { numL.userData.poner(vl); const tt = o.titila ? (sin(t * 11) > -0.2 ? 1 : 0.35) : 1; const p = cabDe(lola, _a); p.y += 0.02 * sin(t * 2.3);
    ponerNum(numL, p, { s: o.sL ?? 1, op: tt }); }
  const vt = titoN(t);
  if (vt !== null && vt > 0 && o.T !== false) { numT.userData.poner(vt, t < T_BLANCO ? '#aab3c2' : '#ffffff'); const p = cabDe(tito, _b); ponerNum(numT, p, { s: o.sT ?? 1 }); }
  const r = TR.find(r => t >= r.t0 && t < r.t1);
  if (r && o.V !== false) { const u = EASE.inOut((t - r.t0) / (r.t1 - r.t0)); const A = r.de === 'T' ? cabDe(tito, _b).clone() : cabDe(lola, _a).clone(), B = r.de === 'T' ? cabDe(lola, _a).clone() : cabDe(tito, _b).clone();
    numV.userData.poner(1, '#ffe46b', 1); A.lerp(B, u); A.y += (o.arco ?? 0.22) * sin(PI * u); ponerNum(numV, A, { s: (o.sV ?? 1) * (0.8 + 0.4 * sin(PI * u)) }); }
}
const verLT = [numL, numT, numV];

// ------------------------------------------------ utilería ------------------------------------------------
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const susurro = E.prop(globo('huss', { cola: -1, alto: 0.16, italica: true, color: '#6a6f80' }));
const H = nubes(scene, 70, 0x2f2a2a);                           // humo negro
const AG = nubes(scene, 60, 0x58c4f5);                          // agua
// --- la soga (como itt_comentarios): un tubo entre las dos manos de Lola
const soga = G(); const sogaM = new THREE.Mesh(new THREE.BufferGeometry(), toy(0xff5a7a)); sogaM.castShadow = true; sogaM.frustumCulled = false; soga.add(sogaM);
const mangos = [0, 1].map(() => { const m = rbox(0.045, 0.12, 0.045, 0x3fa7d6, { r: 0.015 }); soga.add(m); return m; });
E.prop(soga);
const NP = 25, _pts = Array.from({ length: NP }, () => new THREE.Vector3());
function sogaEn(c, ph, colgada = 0) {
  c.hand('L', _a); c.hand('R', _b); const yaw = c.root.rotation.y, fx = sin(yaw), fz = cos(yaw);
  for (let s = 0; s < NP; s++) { const q = s / (NP - 1), w = Math.pow(sin(PI * q), 0.75), p = _pts[s].copy(_a).lerp(_b, q);
    const rd = Math.max(0.05, p.y - 0.015), r = lerp(rd, 1.0, (1 - cos(ph)) / 2);
    p.x += w * fx * sin(ph) * r * 0.9; p.y += -w * cos(ph) * r; p.z += w * fz * sin(ph) * r * 0.9;
    if (colgada > 0) { const h = _c.copy(_a).add(_v.copy(_b).sub(_a).multiplyScalar(0.12 * q)); h.y -= (h.y - 0.02) * Math.pow(sin(PI * q), 0.6); h.x += 0.12 * fx * sin(PI * q); h.z += 0.12 * fz * sin(PI * q); p.lerp(h, colgada); } }
  sogaM.geometry.dispose(); sogaM.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(_pts.map(v => v.clone())), 56, 0.011, 6, false);
  mangos[0].position.copy(_pts[0]); mangos[1].position.copy(_pts[NP - 1]);
}
function vueltasTrio(t, gs, V0 = 0) {
  const B = gs.map(g => g - 0.06), r = 1 / (B[2] - B[1]);
  if (t <= B[0]) return V0 - (B[0] - t) * r;
  if (t <= B[2]) { const j = t < B[1] ? 0 : 1; return V0 + j + (t - B[j]) / (B[j + 1] - B[j]); }
  const tau = 0.12; return V0 + 2 + r * tau * (1 - Math.exp(-(t - B[2]) / tau));
}
function saltaTrio(t, gs, ph, extra = {}) {
  const s = saltitoHuss(t, gs, { alto: 0.09, sube: 0.12, cae: 0.1, aplaste: 0.2 }), a = s.y / 0.09, b = 0.1 * sin(ph);
  return { ...ANIM.idle(t), armL: [-0.42 + b, 0, 0.34 + 0.05 * cos(ph)], armR: [-0.42 + b, 0, -0.34 - 0.05 * cos(ph)], y: s.y, crouch: s.crouch,
    squash: 1 + 0.04 * a - 0.09 * (s.crouch / 0.2), legL: [0.25 * a, 0, 0.05], legR: [0.3 * a, 0, -0.05], head: [0.1 - 0.06 * a, 0, 0.02 * sin(t * 5)], ...extra };
}
const colgar = (t, gs) => sm(t, gs[2] + 0.08, gs[2] + 0.45);
const W_SOGA = 2 * PI * 1.7;
function saltaSoga(t, extra = {}) { const ph = -W_SOGA * t, up = Math.pow(Math.max(0, cos(ph)), 4), b = 0.1 * sin(ph);
  return { ...ANIM.idle(t), armL: [-0.42 + b, 0, 0.34 + 0.05 * cos(ph)], armR: [-0.42 + b, 0, -0.34 - 0.05 * cos(ph)], y: 0.085 * up, crouch: 0.1 * Math.pow(Math.max(0, -cos(ph)), 3), legL: [0, 0, 0.05], legR: [0, 0, -0.05], head: [0.12, 0, 0.02 * sin(t * 5)], ...extra }; }
const brazosSoga = (g = 1) => ({ armL: [-0.42 * g, 0, 0.34 * g], armR: [-0.42 * g, 0, -0.34 * g] });

// --- marco de espejo / vidriera pegado a la pantalla (el "reflejo": la cámara está del otro lado del vidrio)
function marcoPantalla(tipo) {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960; const x = c.getContext('2d');
  const B = tipo === 'espejo' ? 46 : 38, col = tipo === 'espejo' ? '#f4f1ea' : '#8a5a33';
  x.fillStyle = col; x.fillRect(0, 0, 540, 960); x.clearRect(B, B, 540 - 2 * B, 960 - 2 * B);
  x.strokeStyle = '#1e1428'; x.lineWidth = 8; x.strokeRect(B, B, 540 - 2 * B, 960 - 2 * B); x.strokeRect(4, 4, 532, 952);
  x.fillStyle = 'rgba(220,240,255,0.10)'; x.fillRect(B, B, 540 - 2 * B, 960 - 2 * B);
  x.fillStyle = 'rgba(255,255,255,0.16)'; for (const [a, w] of [[120, 60], [230, 22], [600, 40]]) { x.beginPath(); x.moveTo(a, B); x.lineTo(a + w, B); x.lineTo(a + w - 300, 960 - B); x.lineTo(a - 300, 960 - B); x.closePath(); x.fill(); }
  if (tipo === 'vidriera') { for (let i = 0; i < 4; i++) { const cx = 95 + i * 120, cy = 905; x.fillStyle = ['#c98a45', '#d9a05b', '#e3b877', '#b87a3d'][i]; x.beginPath(); x.ellipse(cx, cy, 52, 30, 0, 0, 7); x.fill(); x.strokeStyle = '#1e1428'; x.lineWidth = 5; x.stroke();
      x.strokeStyle = '#f6ddb0'; x.lineWidth = 6; for (let j = -1; j <= 1; j++) { x.beginPath(); x.moveTo(cx + j * 20 - 6, cy - 14); x.lineTo(cx + j * 20 + 6, cy - 2); x.stroke(); } }
    x.fillStyle = '#8a5a33'; x.fillRect(0, 935, 540, 25); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(9 / 16, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false }));
  m.renderOrder = 30; m.frustumCulled = false; m.poner = cam => { enPantalla(m, cam, 0, 0, { dist: 0.3, escala: 2.02 }); m.visible = true; }; return m;
}
const espejo = E.prop(marcoPantalla('espejo'));
const vidriera = E.prop(marcoPantalla('vidriera'));
const sepia = E.prop(veloRecuerdo());
// cepillo de dientes (en la mano derecha de Lola)
const cepillo = G(); { cepillo.add(rbox(0.025, 0.2, 0.025, 0x3fa7d6, { y: 0.1, r: 0.01, shadow: false })); cepillo.add(rbox(0.03, 0.05, 0.035, 0xffffff, { y: 0.21, z: 0.015, r: 0.01, shadow: false })); }
lola.parts.handR.add(cepillo); cepillo.position.set(0, -0.06, 0.03); cepillo.rotation.x = -1.3; cepillo.visible = false;
// marco de foto vacío (el panadero lo lustra)
const marco = G(); { const m = toy(0xc9a14a, { emissive: 0x6a4a00, emissiveIntensity: 0.15 }); marco.add(rbox(0.32, 0.04, 0.03, m, { y: 0.2, r: 0.01 })); marco.add(rbox(0.32, 0.04, 0.03, m, { y: -0.2, r: 0.01 }));
  marco.add(rbox(0.04, 0.44, 0.03, m, { x: -0.15, r: 0.01 })); marco.add(rbox(0.04, 0.44, 0.03, m, { x: 0.15, r: 0.01 })); marco.add(rbox(0.27, 0.37, 0.01, 0xfff6ea, { z: -0.008, shadow: false })); }
E.prop(marco);
const trapo = E.prop(rbox(0.1, 0.03, 0.08, 0xff8fb1, { r: 0.012 }));
const brillo = E.prop(textoMundo('✦', { color: '#fff6b0', alto: 0.16 }));
// almanaque gigante de pie (despacho): años, la alcaldesa tacha el último
const alma = G(); let almaTacha = null; {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const x = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const dib = p => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, 512, 640); x.fillStyle = '#e63946'; x.fillRect(0, 0, 512, 120); x.fillStyle = '#fff'; x.font = '800 78px Montserrat, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(TX.alma, 256, 64);
    x.font = '800 62px Montserrat, sans-serif'; for (let i = 0; i < 12; i++) { const cx = 90 + (i % 3) * 166, cy = 185 + Math.floor(i / 3) * 122; x.fillStyle = '#1e1428'; x.fillText(String(2015 + i), cx, cy);
      const q = i < 11 ? 1 : p; if (q > 0) { x.strokeStyle = '#e63946'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - 62, cy - 40); x.lineTo(cx - 62 + 124 * Math.min(1, q * 2), cy - 40 + 80 * Math.min(1, q * 2)); x.stroke();
        if (q > 0.5) { x.beginPath(); x.moveTo(cx + 62, cy - 40); x.lineTo(cx + 62 - 124 * (q - 0.5) * 2, cy - 40 + 80 * (q - 0.5) * 2); x.stroke(); } } }
    tex.needsUpdate = true; };
  let ult = -1; almaTacha = p => { p = Math.round(p * 20) / 20; if (p !== ult) { ult = p; dib(p); } }; dib(0);
  alma.add(rbox(1.0, 1.25, 0.05, 0x3a2a55, { y: 1.3, r: 0.02 })); const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.15), new THREE.MeshBasicMaterial({ map: tex })); pl.position.set(0, 1.3, 0.03); alma.add(pl);
  for (const s of [-1, 1]) alma.add(rbox(0.05, 1.4, 0.05, 0x8a5a33, { x: s * 0.4, y: 0.7, z: -0.1, r: 0.015, rx: 0.12 })); alma.add(rbox(0.05, 1.4, 0.05, 0x8a5a33, { y: 0.7, z: -0.35, r: 0.015, rx: -0.3 })); }
E.prop(alma);
const fibron = G(); fibron.add(rbox(0.035, 0.16, 0.035, 0xe63946, { y: 0.08, r: 0.012, shadow: false })); fibron.add(rbox(0.036, 0.04, 0.036, 0xffffff, { y: 0.17, r: 0.01, shadow: false }));
alc.parts.handR.add(fibron); fibron.position.set(0, -0.05, 0.04); fibron.rotation.x = -1.4; fibron.visible = false;
// atril para la plaza de noche + fuegos artificiales chiquitos
const atr = atril({ color: 0x6a4c93 }); E.prop(atr.group); const AT = { x: -3.0, z: 0.4 }; atr.group.position.set(AT.x, 0, AT.z); atr.group.rotation.y = 0.15;
const chispas = G(); const CHC = [0xffd23a, 0xff5a7a, 0x5fd0ff, 0xffffff]; const chis = [];
for (let i = 0; i < 18; i++) { const m = rbox(0.05, 0.05, 0.05, toy(CHC[i % 4], { emissive: CHC[i % 4], emissiveIntensity: 1.2 }), { r: 0.02, shadow: false }); chispas.add(m); chis.push([m, i / 18 * PI * 2, 0.6 + 0.4 * hs(i, 2)]); }
E.prop(chispas);
const fuego = (t, t0, p) => { const u = (t - t0) / 0.9; chispas.visible = u > 0 && u < 1; for (const [m, a, v] of chis) { const e = EASE.out(clamp(u, 0, 1)); m.position.set(p[0] + cos(a) * 0.45 * v * e, p[1] + sin(a) * 0.45 * v * e - 0.25 * u * u, p[2]); m.scale.setScalar(Math.max(0.01, 1 - u)); } };
// canilla que gotea (plaza)
const CN = { x: -5.5, z: 3.0 };
const canilla = G(); { canilla.add(rbox(0.16, 0.9, 0.16, 0xb9b2a4, { y: 0.45, r: 0.03 })); canilla.add(rbox(0.06, 0.06, 0.2, 0xc9a14a, { y: 0.78, z: 0.14, r: 0.02 })); canilla.add(rbox(0.05, 0.1, 0.05, 0xc9a14a, { y: 0.72, z: 0.24, r: 0.02 }));
  canilla.add(rbox(0.1, 0.04, 0.04, 0xe63946, { y: 0.88, z: 0.1, r: 0.015 })); const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.18, 16), toy(0x3fa7d6)); bal.position.set(0, 0.09, 0.26); bal.castShadow = true; canilla.add(bal);
  canilla.position.set(CN.x, 0, CN.z); }
E.prop(canilla);
const gotas = [0, 1, 2].map(() => { const m = rbox(0.035, 0.05, 0.035, toy(0x58c4f5, { emissive: 0x2a9fe0, emissiveIntensity: 0.3 }), { r: 0.015, shadow: false }); canilla.add(m); return m; });
const gotear = (t, hasta) => gotas.forEach((m, i) => { const u = ((t * 1.6 + i / 3) % 1); const t0 = t - u / 1.6; m.visible = t0 < hasta; m.position.set(0, 0.66 - 0.5 * u * u, 0.24); });
// bici del cartero (rayos que giran) + caja fuerte con candado en el portaequipaje
const biciG = E.prop(G()); const rayos = []; const biciK = G(); biciG.add(biciK); let ruedaT = null;
{ PROPS.bici(biciK, 0, 0, 0xe63946, PI / 2, 0); for (const s of [-1, 1]) { const r = G(); r.position.set(s * 0.48, 0.34, 0); for (let i = 0; i < 3; i++) r.add(rbox(0.02, 0.56, 0.02, 0xcfcfd6, { rz: i * PI / 3, shadow: false })); biciK.add(r); rayos.push(r); }
  biciK.updateMatrixWorld(true); biciK.traverse(m => { if (m.isMesh && m.geometry.type === 'TorusGeometry') { m.getWorldPosition(_a); if (_a.x < -0.2) ruedaT = m; } }); }
const caja = G(); { caja.add(rbox(0.3, 0.28, 0.28, 0x5a5f6e, { y: 0.14, r: 0.03 })); caja.add(rbox(0.012, 0.2, 0.2, 0x3a3f4c, { x: 0.152, y: 0.14, r: 0.01, shadow: false }));
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 18), toy(0xc9cfd8)); d.rotation.z = PI / 2; d.position.set(0.165, 0.16, 0.03); caja.add(d);
  caja.add(rbox(0.02, 0.025, 0.08, 0x2b2f3a, { x: 0.18, y: 0.16, z: 0.03, shadow: false }));
  const can = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 14, PI), toy(0xcfcfd6)); can.position.set(0.17, 0.08, -0.07); can.rotation.y = PI / 2; caja.add(can); caja.add(rbox(0.04, 0.06, 0.07, 0xffc145, { x: 0.17, y: 0.04, z: -0.07, r: 0.01 }));
  caja.add(rbox(0.34, 0.015, 0.02, 0x2b2f3a, { y: 0.29, z: 0.06, shadow: false })); caja.add(rbox(0.34, 0.015, 0.02, 0x2b2f3a, { y: 0.29, z: -0.06, shadow: false }));
  caja.position.set(-0.55, 0.66, 0); biciG.add(caja); }
// techo del bingo: hueco con cielo y la placa que vuelve a su lugar
const hueco = E.prop(rbox(0.62, 0.01, 0.62, toy(0x6fbff5, { emissive: 0x6fbff5, emissiveIntensity: 0.6 }), { shadow: false })); hueco.position.set(0.3, 2.655, 0.4);
const placa = E.prop(rbox(0.5, 0.06, 0.34, 0xc8553d, { r: 0.012 }));
// el pan de Lola en la panadería (mesa a su altura) — la masa cambia de color: quemada -> dorada
const LP = { x: 1.05, z: 0.85 }, LPY = -PI / 2;                    // Lola en la panadería (mira hacia -x)
const stL = puestoAmasar(lola); E.prop(stL.grupo); stL.colocar(LP.x, LP.z, LPY);
const PANC = [new THREE.Color(0x231c1c), new THREE.Color(0x5a3a22), new THREE.Color(0xa0662e), new THREE.Color(0xe0a04a)];
const colorPan = p => { const i = Math.min(2, Math.floor(p)), f = clamp(p - i, 0, 1), col = PANC[i].clone().lerp(PANC[i + 1], f); stL.masa.traverse(m => { if (m.isMesh) { if (!m.userData.mio) { m.material = m.material.clone(); m.userData.mio = true; } m.material.color.copy(col);
  m.material.emissive && m.material.emissive.setHex(p >= 2.9 ? 0x4a2a00 : 0x000000); } }); };
// el platito de migas de Tito y la cuna (montaje)
const plato = G(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.02, 18), toy(0xffffff)); p.castShadow = true; plato.add(p); for (let i = 0; i < 7; i++) plato.add(rbox(0.018, 0.012, 0.018, 0xe3b877, { x: (hs(i, 1) - 0.5) * 0.1, y: 0.016, z: (hs(i, 2) - 0.5) * 0.1, shadow: false })); }
E.prop(plato);
const cuna = G(); { const c = 0xfff3df; cuna.add(rbox(1.0, 0.08, 0.6, c, { y: 0.45, r: 0.02 })); cuna.add(rbox(0.94, 0.1, 0.54, 0xffd9de, { y: 0.52, r: 0.04 }));
  for (const s of [-1, 1]) { cuna.add(rbox(1.0, 0.05, 0.05, c, { y: 0.85, z: s * 0.28, r: 0.015 })); cuna.add(rbox(0.05, 0.5, 0.6, c, { x: s * 0.5, y: 0.6, r: 0.015 })); for (let i = 0; i < 9; i++) cuna.add(rbox(0.025, 0.4, 0.025, c, { x: -0.44 + i * 0.11, y: 0.65, z: s * 0.28, shadow: false })); }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cuna.add(rbox(0.05, 0.45, 0.05, c, { x: sx * 0.48, y: 0.22, z: sz * 0.26 })); }
E.prop(cuna);
const manta = E.prop(rbox(0.7, 0.07, 0.6, 0xff8a1f, { r: 0.03 }));   // acolchado sobre las piernas de Lola acostada

// ------------------------------------------------ planos: envoltorio ------------------------------------------------
/** d.nums: vecinos con número; d.lt: opciones de numsLT (Lola/Tito); d.fuente: 1/0 o t => 0/1; d.gris; d.marco: 'espejo'|'vidriera'; d.sepia */
const plano = d => {
  const on = d.on, post = d.post, ns = d.nums || []; if (typeof d.cam === 'function') d.camPost = true;
  d.ver = [...(d.ver || []), ...ns.map(c => NM.get(c)), ...(d.lt ? verLT : []), ...(d.marco ? [d.marco === 'espejo' ? espejo : vidriera] : []), ...(d.sepia ? [sepia] : [])];
  d.on = (t, u, kk, dd) => { lolaAcostada = false; lola.root.scale.setScalar(1); cepillo.visible = false; fibron.visible = false; if (on) on(t, u, kk, dd); };
  d.post = (t, u, kk, dd) => { if (ns.length) nums(t, ns, d.numO || {}); if (d.lt) numsLT(t, d.lt);
    if (post) post(t, u, kk, dd); H.update(t); AG.update(t);
    if (CH.has(d.set)) { const v = typeof d.fuente === 'function' ? d.fuente(t) : (d.fuente ?? 1); for (const m of CH.get(d.set)) m.visible = !!v; }
    if (d.marco) (d.marco === 'espejo' ? espejo : vidriera).poner(camera); if (d.sepia) sepia.poner(camera, 1); };
  const ent = d.entrar; d.entrar = () => { grisP(d.set === plz ? (d.gris || 0) : 0); if (ent) ent(); };
  return E.plano(d);
};
/** Cámara que encuadra una cara a la altura yC (la cara en el tercio de arriba, el subtítulo cae en el pecho). */
function enc(p, yC, { d = 1.8, yaw = 0, lado = 0, fov = 40, acerca = 0.14, dy = 0.05, arriba = 0.42 } = {}) {
  const hh = d * Math.tan(fov * PI / 360), look = yC - arriba * hh;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, yC + dy, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, look, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, look + 0.005, p.z], fov }];
}
const cam2 = (a, la, b, lb, fov = 44, fov2 = fov) => [{ pos: a, look: la, fov }, { pos: b, look: lb, fov: fov2 }];
const YL = 0.92;                                                  // altura de la cara de Lola parada
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
  const Gs = husses(i), gs = golpesHuss(inicioTrioHuss(Gs));
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.3); });
  cams.forEach((cam, j) => plano({ ...base, t: gs[j], cam, golpes: [[gs[j], amp]], on: (t, u, kk) => on(t, j, u, kk), post: post ? (t, u, kk) => post(t, j, u, kk) : undefined }));
  return gs;
}
const globos = (t, j, gs, c = lola, o = {}) => { gL.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(gL[j], c, t, gs[j] - 0.03, Infinity, { sube: 0.1, lado: j === 1 ? -0.18 : 0.14, s: 0.8 + 0.05 * j, ...o }); };

// ------------------------------------------------ la plaza: lugares ------------------------------------------------
const LZ = { x: -3.4, z: 2.4 };
const ESP = [[-1.25, -1.5], [-0.42, -1.85], [0.42, -1.85], [1.25, -1.5], [-0.85, -2.65], [0.85, -2.65]];
const EXT = [[pana, 1.95, -2.4], [abu, -1.95, -2.35], [alc, 0.9, -3.1], [cart, -0.9, -3.3]];
const TODOS = [...vec, pana, abu, alc, cart];
const posDe = j => j < 6 ? { x: LZ.x + ESP[j][0], z: LZ.z + ESP[j][1] } : { x: LZ.x + EXT[j - 6][1], z: LZ.z + EXT[j - 6][2] };
const pueblo = (t, f, pose = () => ({}), quien = TODOS, mira = LZ) => TODOS.forEach((c, j) => { if (!quien.includes(c)) return; const p = posDe(j); put(c, p.x, p.z, hacia(p, mira) + 0.25 * sin(j * 2.1));
  c.setFace(typeof f === 'function' ? f(j) : f); c.pose({ ...ANIM.idle(t, j * 1.3), head: [0.03, 0.06 * sin(t + j), 0], ...pose(j) }); });
// paseantes (gancho): cruzan la plaza en distintas direcciones, cada uno con su número
const PAS = [[vec[0], -6.2, 0.6, 1, 0.42], [abu, -1.0, -0.4, -1, 0.33], [vec[1], -5.0, -0.9, 1, 0.38], [pana, -2.2, 1.0, -1, 0.36], [vec[3], -7.0, 1.9, 1, 0.45], [alc, -1.6, -1.6, -1, 0.3], [cart, -4.4, -2.2, 1, 0.4]];
const pasean = (t, f = 'neutral', extra = () => ({}), t0 = -3) => PAS.forEach(([c, x0, z, dir, v], j) => { const d = v * (t - t0); put(c, x0 + dir * d, z, dir > 0 ? PI / 2 : -PI / 2); c.setFace(typeof f === 'function' ? f(j) : f);
  c.pose({ ...ANIM.step(c, d), head: [0.04, 0.25 * sin(t * 0.7 + j), 0], ...extra(j) }); });
const PASC = PAS.map(p => p[0]);
const lolaPlaza = (t, cara0 = 'picara', extra = {}) => { put(lola, LZ.x, LZ.z, 0); lola.setFace(cara0); lola.pose(lolaIdle(t, extra)); };

// ================================================ 0-2 · EL GANCHO ================================================
// INTRO (13-dic, FORMULA_PRIMEROS_4S.md): cortes SECOS al empezar una palabra; cámara siempre empujando.
//   P1 0 → "tienen/has"−0,05: AÉREO 3/4 en picado de la plaza: los vecinos cruzan, cada uno con su número arriba; Lola sin número;
//      dron hacia adelante: escala +40 % en 0,30 s (ease-out cúbico) y después +6 %/s; roll 0.
//   P2 → "menos/except"−0,05: de cerca, las cabezas con su número (el 3 del panadero, el 40 de la abuela); push, roll 5° (el único inclinado).
//   P3 → frase 1: Lola A CÁMARA, cabeza limpia; push 10 %/s, roll 0.
//   P4 frase 1 → frase 3: un solo plano ("Yo tengo esto. ¡Huss huss huss!"): zoom-punch + temblor en cada huss (E.alDibujar).
const fovMag = (fov, m) => 2 * Math.atan(Math.tan(fov * PI / 360) / m) * 360 / PI;
const push = (c0, rate) => (t, u) => { const c = c0[0]; return { pos: c.pos, look: c.look, fov: fovMag(c.fov ?? 38, 1 + rate * Math.max(0, u)), roll: c.roll || 0 }; };
const T_NUM0 = W(0, 'tienen', 'has') - 0.05, T_MENOS = W(0, 'menos', 'except') - 0.05;
// P1 · aéreo
plano({ t: 0, set: plz, cast: [lola, ...PASC], nums: PASC, ver: [soga], zoom: 1,
  on(t) { pasean(t); lolaPlaza(t, 'neutral', { head: [0.05, 0.4, 0] }); }, post() { sogaEn(lola, 0, 1); },
  cam: (t, u) => { const q = clamp(u / 0.3, 0, 1), m = 1 + 0.4 * (1 - (1 - q) ** 3) + 0.06 * Math.max(0, u - 0.3), a = -0.25 + 0.04 * u, R = 7.2 - 0.4 * u, h = 5.9 - 0.3 * u;
    const cx = -3.5, cz = 0.4; return { pos: [cx + sin(a) * R, h, cz + cos(a) * R], look: [cx, 0.6, cz], fov: fovMag(54, m), roll: 0 }; } });
sfx(0.03, 'whoosh', 0.3); sfx(0.25, 'pop', 0.25); sfx(0.45, 'pop', 0.22);
// P2 · "…un número arriba de la cabeza…" (de cerca: las cabezas con su número)
plano({ t: T_NUM0, set: plz, cast: [pana, abu, alc], nums: [pana, abu, alc], zoom: 1,
  on(t) { pasean(t); },
  cam: (t, u) => { pana.headTop(_a); return { pos: [_a.x - 0.25, _a.y + 0.35, _a.z + 1.5 - 0.1 * u], look: [_a.x - 0.05, _a.y + 0.05, _a.z], fov: fovMag(44, 1 + 0.08 * Math.max(0, u)), roll: 0.087 }; } });
// P3 · "…menos yo." (Lola A CÁMARA, cabeza limpia: aire arriba)
plano({ t: T_MENOS, set: plz, cast: [lola, ...PASC], nums: PASC, ver: [soga],
  on(t, u) { pasean(t); lolaPlaza(t, u > 0.35 ? 'picara' : 'neutral', { head: [0.02, 0, 0.06] }); }, post() { sogaEn(lola, 0, 1); },
  cam: push(enc(LZ, YL, { d: 2.0, lado: 0.12, fov: 42, arriba: 0.25 }), 0.10) });
// P4 · "Yo tengo esto. ¡Huss huss huss!" (un plano: saca la soga y la muestra; TRES SALTOS de soga, aterriza en cada huss)
const g2 = GS(2), B2 = g2[0] - 0.06, V2 = 4;
const ph2 = t => -2 * PI * vueltasTrio(t, g2, V2);
const soga2 = t => sogaEn(lola, ph2(t), Math.max(1 - sm(t, B2 - 0.32, B2 - 0.12), colgar(t, g2)));
const cualG = (t, gs, a = 0.03) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
const T1_PLANO = F[1].start;
plano({ t: F[1].start, set: plz, cast: [lola, ...PASC], nums: PASC, ver: [soga, ...gL],
  on(t, u) { if (t > B2 - 0.32) { pasean(t, 'sorprendida', jj => { const s = sacude(t, g2); return { lean: -0.05 - 0.03 * s, head: [-0.05, 0.08 * s, 0.06 * s] }; });
      put(lola, LZ.x, LZ.z, 0); lola.setFace('grito'); lola.pose(saltaTrio(t, g2, ph2(t))); }
    else { pasean(t); const e = EASE.back(lin(t, F[1].start + 0.1, F[1].start + 0.45)); lolaPlaza(t, 'picara', { armL: [-0.9 * e, 0, 0.35 * e], armR: [-0.9 * e, 0, -0.35 * e], head: [0.05, 0, 0.05] }); } },
  post(t) { if (t > B2 - 0.32) soga2(t); else sogaEn(lola, 0, 1);
    if (t >= g2[0] - 0.03) { const j = cualG(t, g2); globos(t, j, g2); gL[j].rotateZ(j % 2 ? -0.087 : 0.087); } else gL.forEach(b => { b.visible = false; }); },
  cam: enc(LZ, YL, { d: 2.2, lado: -0.5, fov: 42, acerca: 0.12, arriba: 0.28 }) });
sfx(F[1].start + 0.15, 'whoosh', 0.3);
husses(2).forEach(g => { sfx(g, 'pop', 0.55); sfx(g + 0.03, 'puff', 0.3); });
g2.forEach(g => sfx(g, 'thud', 0.4));
/** Zoom-punch del huss (fórmula del nicho) y temblor (fracción del ancho). */
const punchHuss = (t, gs) => gs.reduce((m, g) => { const f = (t - g) * 30; if (f < 0) return m;
  const v = f < 4 ? 0.18 * (1 - (1 - f / 4) ** 3) : f < 10 ? 0.18 : f < 16 ? 0.18 - 0.10 * (f - 10) / 6 : 0.08; return Math.max(m, v); }, 0);
const temblor = (t, gs) => gs.reduce((s, g) => { const f = (t - g) * 30; return f >= 0 && f < 6 ? s + 0.015 * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : s; }, 0);

// ================================================ 3-5 · LA REGLA ================================================
// 3 · "Es cuántos husses te quedan." (el 3 del panadero, girando despacio)  "En toda la vida." (el 40 de la abuela, desde abajo)
const T_TODA = W(3, 'en', 'ever');
plano({ t: F[3].start, set: plz, cast: [pana, abu, vec[2]], nums: [pana], numO: { s: 1.5 },
  on(t) { pueblo(t, 'neutral', j => ({ head: [-0.05, 0.1 * sin(t * 0.6 + j), 0] }), [pana, abu, vec[2]], { x: LZ.x, z: LZ.z + 2 }); },
  post(t, u) { const m = NM.get(pana); m.rotateY(0.7 * sin(u * 1.6)); },
  cam: (t, u) => { pana.headTop(_a); const e = EASE.inOut(clamp(u / 1.6, 0, 1)); return { pos: [_a.x + 0.5 - 0.3 * e, _a.y + 0.12, _a.z + 1.5 - 0.15 * e], look: [_a.x, _a.y + 0.12, _a.z], fov: 40 }; } });
sfx(F[3].start + 0.1, 'whoosh', 0.25);
plano({ t: T_TODA, set: plz, cast: [abu, vec[4], vec[5]], nums: [abu, vec[4], vec[5]], numO: { sDe: c => (c === abu ? 1.4 : 1) },
  on(t) { pueblo(t, 'neutral', () => ({}), [abu, vec[4], vec[5]], { x: LZ.x, z: LZ.z + 2 }); },
  cam: (t, u) => { abu.headTop(_a); return { pos: [_a.x + 0.6, _a.y - 0.75 + 0.05 * u, _a.z + 1.9 - 0.1 * u], look: [_a.x, _a.y + 0.05, _a.z], fov: 46 }; } });
// 4 · "Y un huss arregla cualquier cosa." (una canilla gotea; un vecino le dice huss bajito y deja de gotear)
const T_SUS = mitad(4, 0.3), T_SECA = T_SUS + 0.35;
const VC = { x: CN.x - 0.5, z: CN.z + 0.4 };
plano({ t: F[4].start, set: plz, cast: [vec[2]], nums: [vec[2]], ver: [canilla, susurro],
  on(t, u) { put(vec[2], VC.x, VC.z, hacia(VC, CN)); const b = bell(t, T_SUS - 0.25, T_SUS + 0.6); vec[2].setFace(t > T_SECA ? 'feliz' : 'neutral');
    vec[2].pose({ ...ANIM.idle(t, 2), lean: 0.25 * b, crouch: 0.25 * b, armR: [-1.4 * b, 0, 0.3 * b], head: [0.15 * b, 0, 0] }); },
  post(t) { gotear(t, T_SECA); pop(susurro, vec[2], t, T_SUS, T_SUS + 0.75, { sube: 0.02, lado: -0.25, s: 0.9 }); },
  cam: cam2([CN.x + 1.05, 1.1, CN.z + 1.85], [CN.x - 0.2, 0.75, CN.z + 0.15], [CN.x + 0.97, 1.08, CN.z + 1.72], [CN.x - 0.2, 0.76, CN.z + 0.15], 46) });
sfx(T_SUS, 'puff', 0.2); sfx(T_SECA, 'tap', 0.3); for (let n = 0; n < 3; n++) sfx(F[4].start + 0.05 + n * 0.62, 'tap', 0.12);
// 5 · "Por eso nadie los gasta." (pasan tapándose la boca, cara de ahorro)
plano({ t: F[5].start, set: plz, cast: [...PASC], nums: PASC,
  on(t) { pasean(t, 'neutral', j => ({ ...poseTapar(t, 1, j), head: [0.1, 0.3 * sin(t * 0.7 + j), 0] }), F[5].start - 1.6); },
  cam: cam2([-3.8, 1.25, 3.1], [-3.0, 1.0, -0.6], [-3.75, 1.22, 2.85], [-3.0, 1.02, -0.6], 50) });
sfx(F[5].start + 0.1, 'whoosh', 0.2);

// ================================================ 6-11 · LOS EJEMPLOS ================================================
// panadería: el panadero detrás del mostrador
const PAN = { x: 1.3, z: -1.45 };
const panaMostrador = (t, cara0, extra = {}) => { put(pana, PAN.x, PAN.z, 0); pana.setFace(cara0); pana.pose({ ...ANIM.idle(t), ...extra }); };
const lustra = (t, f = 1) => ({ armL: [-1.25, 0, -0.18], armR: [-1.35 + 0.15 * sin(t * 9) * f, 0, 0.32 + 0.12 * cos(t * 9) * f], head: [0.25, 0, 0.05] });
const marcoEnMano = (k2 = 0) => { pana.hand('L', _a); pana.hand('R', _b); marco.position.copy(_a).lerp(_b, 0.3); marco.position.z += 0.04; marco.position.y += 0.08; marco.rotation.set(-0.3, 0, 0.1 * k2);
  trapo.position.copy(_b); trapo.position.z += 0.06; };
const T_BODA = W(6, 'los', 'hes');
plano({ t: F[6].start, set: pan, cast: [pana], nums: [pana], ver: [marco, trapo],
  on(t) { panaMostrador(t, 'feliz', lustra(t)); }, post() { marcoEnMano(); },
  cam: enc(PAN, 1.2, { d: 2.4, lado: -0.35, fov: 42 }) });
sfx(F[6].start + 0.1, 'whoosh', 0.25);
plano({ t: T_BODA, set: pan, cast: [pana], nums: [pana], ver: [marco, trapo, brillo],
  on(t) { panaMostrador(t, 'feliz', lustra(t, 1.3)); }, post(t) { marcoEnMano(); brillo.position.copy(marco.position).add(_a.set(0.1, 0.15, 0.05)); brillo.quaternion.copy(camera.quaternion); brillo.scale.setScalar(0.6 + 0.4 * Math.abs(sin(t * 6))); },
  cam: (t, u) => { pana.hand('L', _a); return { pos: [_a.x + 0.25, _a.y + 0.25, _a.z + 1.1 - 0.1 * u], look: [_a.x + 0.05, _a.y + 0.2, _a.z], fov: 40 }; } });
sfx(T_BODA + 0.3, 'tap', 0.2);
// 7 · "No tiene novia." (se encoge de hombros con el marco)  "Por si acaso." (de cerca: su 3 brilla un poco)
const T_ACASO = W(7, 'por', 'just');
plano({ t: F[7].start, set: pan, cast: [pana], nums: [pana], ver: [marco],
  on(t, u) { const e = bell(u, 0.1, 0.9); panaMostrador(t, 'neutral', { armL: [-1.25, 0, -0.18], armR: [-1.25, 0, 0.18], torso: [0, 0, 0], y: 0.03 * e, head: [0.02, 0, 0.18 * e] }); },
  post() { pana.hand('L', _a); pana.hand('R', _b); marco.position.copy(_a).lerp(_b, 0.5); marco.position.z += 0.05; marco.position.y += 0.08; marco.rotation.set(-0.2, 0, 0); },
  cam: enc(PAN, 1.2, { d: 2.0, lado: 0.3, fov: 40 }) });
plano({ t: T_ACASO, set: pan, cast: [pana], nums: [pana], numO: { s: 1.2 }, ver: [marco],
  on(t) { panaMostrador(t, 'picara', { armL: [-1.25, 0, -0.18], armR: [-1.25, 0, 0.18], head: [-0.15, 0, 0.05] }); },
  post(t, u) { pana.hand('L', _a); pana.hand('R', _b); marco.position.copy(_a).lerp(_b, 0.5); marco.position.z += 0.05; marco.position.y += 0.08; const m = NM.get(pana); m.userData.poner(3, '#fff2a0', 1); m.scale.multiplyScalar(1 + 0.15 * bell(u, 0.1, 0.8)); },
  cam: (t, u) => { pana.headTop(_a); return { pos: [_a.x - 0.2, _a.y + 0.05, _a.z + 1.25 - 0.12 * u], look: [_a.x, _a.y - 0.05, _a.z], fov: 40 }; } });
sfx(T_ACASO + 0.2, 'pop', 0.2);
// 8 · despacho: "La alcaldesa tiene doce." (junto al almanaque gigante)  "Usa uno por año." (tacha un año)
const ALM = { x: 1.55, z: -1.0 }, ALP = { x: 0.98, z: -0.72 };
alma.position.set(ALM.x, 0, ALM.z); alma.rotation.y = -0.35;
const T_USA = W(8, 'usa', 'she');
plano({ t: F[8].start, set: des, cast: [alc], nums: [alc], ver: [alma],
  on(t) { almaTacha(0); put(alc, ALP.x, ALP.z, 0.2); alc.setFace('feliz'); alc.pose({ ...ANIM.idle(t, 1), armR: [-0.2, 0, -0.4], head: [0, -0.2, 0] }); },
  cam: cam2([0.55, 1.35, 1.9], [1.2, 1.15, -0.8], [0.57, 1.33, 1.75], [1.2, 1.16, -0.8], 46) });
sfx(F[8].start + 0.1, 'whoosh', 0.25);
plano({ t: T_USA, set: des, cast: [alc], nums: [alc], ver: [alma],
  on(t, u, kk) { almaTacha(sm(kk, 0.25, 0.85)); put(alc, ALP.x + 0.1, ALP.z + 0.05, -0.9); alc.setFace('neutral'); fibron.visible = true; const p = sm(kk, 0.25, 0.85);
    alc.pose({ ...ANIM.idle(t, 1), armR: [-1.95 + 0.25 * p, 0, -0.1 + 0.25 * sin(p * PI * 2)], head: [-0.1, 0, 0] }); },
  cam: cam2([ALM.x - 0.9, 1.5, ALM.z + 1.35], [ALM.x - 0.05, 1.35, ALM.z], [ALM.x - 0.85, 1.5, ALM.z + 1.25], [ALM.x - 0.05, 1.36, ALM.z], 44) });
sfx(T_USA + 0.4, 'tap', 0.3);
// 9 · plaza de noche: "En Año Nuevo." (atril, susurra un huss; fuego artificial chiquito)  "Bajito." (de cerca: su 12 pasa a 11)
const T_BAJ = W(9, 'bajito', 'very');
T_11 = Math.min(T_BAJ + 0.35, F[9].end - 0.25);
const ORA = { x: AT.x + atr.anchors.orador.x, z: AT.z + atr.anchors.orador.z + 0.05 }, HTA = atr.anchors.orador.y;
const alcAtril = (t, cara0, extra = {}) => { put(alc, ORA.x, ORA.z, 0.15, HTA); alc.setFace(cara0); alc.pose({ ...ANIM.idle(t, 1), armL: [-0.9, 0, 0.15], armR: [-0.9, 0, -0.15], ...extra }); };
plano({ t: F[9].start, set: plzN, cast: [alc, vec[0], vec[1], vec[3]], nums: [alc, vec[0], vec[1], vec[3]], ver: [atr.group, susurro, chispas],
  on(t) { alcAtril(t, 'feliz'); [vec[0], vec[1], vec[3]].forEach((c, j) => { const p = { x: ORA.x - 1.6 + j * 0.8, z: ORA.z + 2.0 + 0.3 * (j % 2) }; put(c, p.x, p.z, PI + 0.2 * (j - 1)); c.setFace('feliz'); c.pose({ ...ANIM.idle(t, j), head: [-0.3, 0, 0] }); }); },
  post(t) { pop(susurro, alc, t, F[9].start + 0.25, Infinity, { sube: 0.03, lado: -0.2, s: 0.8 }); fuego(t, F[9].start + 0.45, [ORA.x + 0.6, 2.9, ORA.z - 0.6]); },
  cam: cam2([ORA.x + 1.25, 1.65, ORA.z + 2.5], [ORA.x - 0.1, 1.55, ORA.z], [ORA.x + 1.18, 1.63, ORA.z + 2.35], [ORA.x - 0.1, 1.56, ORA.z], 46) });
sfx(F[9].start + 0.25, 'puff', 0.18); sfx(F[9].start + 0.45, 'pop', 0.3);
plano({ t: T_BAJ, set: plzN, cast: [alc], nums: [alc], ver: [atr.group, susurro],
  on(t) { alcAtril(t, t > T_11 ? 'sorprendida' : 'ojos_cerrados', { head: [-0.1, 0, 0] }); },
  post(t) { pop(susurro, alc, t, -1, T_BAJ + 0.5, { sube: 0.03, lado: -0.2, s: 0.8 }); const m = NM.get(alc); const f = bell(t, T_11 - 0.12, T_11 + 0.12); m.scale.set(m.scale.x, m.scale.y * (1 - 0.9 * f), 1); },
  cam: (t, u) => { alc.headTop(_a); return { pos: [_a.x + 0.25, _a.y - 0.05, _a.z + 1.45 - 0.1 * u], look: [_a.x, _a.y - 0.08, _a.z], fov: 40 }; } });
sfx(T_11, 'clang', 0.35);
// 10 · calle: "El cartero tiene uno solo." (en la bici, un 1 tembloroso)  11 · "Lo lleva en una caja fuerte." (detalle)
const ZB = 1.75;
function ciclista(x, t) { biciG.position.set(x, 0, ZB); biciG.rotation.set(0, 0, 0); rayos.forEach(r => { r.rotation.z = -x / 0.3; }); if (ruedaT) { ruedaT.scale.set(1, 1, 1); }
  const ph = x / 0.9; put(cart, x - 0.08, ZB, PI / 2, 0.3); cart.setFace('neutral');
  cart.pose({ armR: [-1.25, 0, -0.05], armL: [-1.25, 0, 0.05], legL: [-0.6 + 0.45 * sin(ph * 2 * PI), 0, 0.05], legR: [-0.6 - 0.45 * sin(ph * 2 * PI), 0, -0.05], head: [0.05, 0.25, 0], lean: 0.12, snap: true }); }
const tiembla = { gira: () => 0.15 * sin(k.timing.duration) };
plano({ t: F[10].start, set: cal, cast: [cart], nums: [cart], ver: [biciG],
  on(t, u) { ciclista(-1.6 + 1.4 * u, t); }, post(t) { const m = NM.get(cart); m.position.x += 0.012 * sin(t * 47); m.rotation.z += 0.08 * sin(t * 31); },
  cam: (t, u) => ({ pos: [-1.0 + 1.4 * u, 1.35, ZB + 2.7], look: [-1.4 + 1.4 * u, 1.15, ZB], fov: 44 }) });
sfx(F[10].start + 0.1, 'roll', 0.3);
plano({ t: F[11].start, set: cal, cast: [cart], nums: [cart], ver: [biciG],
  on(t, u) { ciclista(-0.2 + 1.3 * u, t); },
  cam: (t, u) => { const x = -0.2 + 1.3 * u; return { pos: [x - 1.25, 0.95, ZB + 1.05], look: [x - 0.5, 0.78, ZB], fov: 42 }; } });
sfx(F[11].start + 0.2, 'clang', 0.3);

// ================================================ 12-19 · LOLA LOS GASTA ================================================
// 12 · "Yo no tengo número." (calle: se mira en la vidriera; arriba no hay nada; al final A CÁMARA)
const LV = { x: 0.6, z: 0.35 };
plano({ t: F[12].start, set: cal, cast: [lola], marco: 'vidriera',
  on(t, u, kk) { put(lola, LV.x, LV.z, PI); lola.setFace(kk > 0.7 ? 'picara' : 'neutral'); const g = sm(kk, 0.1, 0.35) * (1 - sm(kk, 0.65, 0.8));
    lola.pose(lolaIdle(t, { head: [-0.45 * g, 0.1, 0.05], eyes: [0, 0.7 * g], armR: [-2.6 * bell(kk, 0.2, 0.6), 0, 0.3] })); },
  cam: (t, u, kk) => ({ pos: [LV.x + 0.05, 1.0, LV.z - 1.45 + 0.08 * kk], look: [LV.x, 0.98, LV.z], fov: 46 }) });
sfx(F[12].start + 0.4, 'whoosh', 0.2);
// 13 · "Así que los gasto." (sonríe de costado y sale corriendo)
plano({ t: F[13].start, set: cal, cast: [lola],
  on(t, u) { const d = Math.max(0, u - 0.35) * 3.2; put(lola, LV.x + d, LV.z, u > 0.35 ? PI / 2 : PI * 0.85); lola.setFace('guino');
    lola.pose(u > 0.35 ? { ...ANIM.step(lola, d, { run: true, swing: 0.9 }), head: [0, -0.4, 0] } : lolaIdle(t, { head: [0, -0.3, 0.1] })); },
  cam: cam2([LV.x - 0.3, 1.05, LV.z + 2.3], [LV.x + 0.5, 0.85, LV.z], [LV.x - 0.2, 1.05, LV.z + 2.15], [LV.x + 0.8, 0.86, LV.z], 46) });
for (let n = 0; n < 4; n++) sfx(F[13].start + 0.45 + n * 0.22, 'step', 0.2);
// 14 · panadería: "Al panadero se le quemó el pan." (humo negro, el pan carbonizado en la mesa; se tapa la cara)
const T_ND29_ = W(29, 'no', 'i');
const PJ = { x: LP.x - 0.6, z: LP.z - 0.72 };                       // el panadero del otro lado de la mesa, un poco al fondo
const MZ = stL.grupo.position;
const humo = (t0, t1, n = 3) => { for (let s = t0; s < t1; s += 0.3) H.puf(s, [MZ.x - 0.05, stL.h + 0.12, MZ.z - 0.05], { n, r: 0.12, size: 0.1, sube: 0.9, dur: 1.1 }); };
humo(F[14].start - 0.6, F[15].start - 0.1); humo(F[29].start - 0.6, T_ND29_ - 0.1);
const HB = nubes(scene, 40, 0xfff3df);
const panaMesa = (t, cara0, extra = {}) => { put(pana, PJ.x, PJ.z, 0.35); pana.setFace(cara0); pana.pose({ ...ANIM.idle(t), ...extra }); };
plano({ t: F[14].start, set: pan, cast: [pana], nums: [pana], ver: [stL.grupo],
  on(t) { colorPan(0); masaVuelve(); stL.masa.aplastar(0); panaMesa(t, 'triste', poseTapar(t, 1)); },
  cam: cam2([MZ.x + 0.15, 1.3, MZ.z + 1.9], [MZ.x - 0.3, 0.9, MZ.z - 0.4], [MZ.x + 0.13, 1.28, MZ.z + 1.75], [MZ.x - 0.3, 0.91, MZ.z - 0.4], 46) });
sfx(F[14].start + 0.1, 'hiss', 0.35);
// 15 · trío: TRES AMASADAS; con cada huss la masa pasa de negra a dorada
const g15 = GS(15);
const lolaAmasa = (t, p) => { put(lola, LP.x, LP.z, LPY); lola.pose({ ...poseAmasarAbierto(lola, p, t, { a0: stL.a0, fuerza: 1.15 }) }); stL.masa.aplastar(p); };
const colorTrio = t => colorPan(g15.reduce((s, g) => s + (t >= g ? 1 : 0), 0));
g15.forEach(g => HB.puf(g, [MZ.x, stL.h + 0.1, MZ.z], { n: 6, r: 0.2, size: 0.06, sube: 0.15, dur: 0.45 }));
trioHuss(15, { set: pan, cast: [lola, pana], nums: [pana], ver: [stL.grupo, ...gL] }, [
  enc(LP, YL, { d: 2.0, yaw: LPY + 0.35, lado: 0.15, fov: 42, acerca: 0.1, arriba: 0.3 }),
  cam2([MZ.x - 0.5, stL.h + 0.7, MZ.z + 0.35], [MZ.x + 0.05, stL.h + 0.05, MZ.z], [MZ.x - 0.46, stL.h + 0.67, MZ.z + 0.32], [MZ.x + 0.05, stL.h + 0.05, MZ.z], 46),
  enc(LP, YL, { d: 2.3, yaw: LPY + 0.9, lado: -0.15, fov: 44, acerca: 0.15, arriba: 0.3 }),
], (t, j) => { masaVuelve(); colorTrio(t); lola.setFace('grito'); lolaAmasa(t, golpes(t, g15)); const s = sacude(t, g15); panaMesa(t, 'sorprendida', { lean: -0.05, head: [-0.05, 0.08 * s, 0.06 * s] }); },
(t, j) => { globos(t, j, g15); HB.update(t); });
g15.forEach(g => sfx(g, 'thud', 0.4));
// 16 · "Pan nuevo." (el panadero levanta la hogaza dorada)  "Dorado." (de cerca, brilla)
const T_DOR = W(16, 'dorado', 'golden');
const panArriba = (t, u) => { panaMesa(t, 'risa', { armL: [-2.4 * EASE.back(lin(u, 0.05, 0.4)), 0, -0.25], armR: [-2.4 * EASE.back(lin(u, 0.05, 0.4)), 0, 0.25], y: 0.03 * Math.abs(sin(t * 7)) });
  pana.hand('L', _a); pana.hand('R', _b); stL.masa.position.copy(_a).lerp(_b, 0.5); stL.grupo.worldToLocal(stL.masa.position); stL.masa.position.y += 0.02; };
const masaVuelve = () => stL.masa.position.set(0, stL.h, 0);
plano({ t: F[16].start, set: pan, cast: [lola, pana], nums: [pana], ver: [stL.grupo],
  on(t, u) { colorPan(3); stL.masa.aplastar(0); put(lola, LP.x, LP.z, LPY - 0.4); lola.setFace('picara'); lola.pose(lolaIdle(t)); }, post(t, u) { panArriba(t, u); },
  cam: cam2([PJ.x - 0.35, 1.35, PJ.z + 2.3], [PJ.x + 0.3, 1.2, PJ.z], [PJ.x - 0.32, 1.35, PJ.z + 2.15], [PJ.x + 0.3, 1.22, PJ.z], 46) });
plano({ t: T_DOR, set: pan, cast: [pana], nums: [pana], ver: [stL.grupo, brillo],
  on(t) { colorPan(3); }, post(t, u) { panArriba(t, u + 1); stL.masa.getWorldPosition(_a); brillo.position.copy(_a).add(_b.set(0.12, 0.2, 0.1)); brillo.quaternion.copy(camera.quaternion); brillo.scale.setScalar(0.7 + 0.5 * Math.abs(sin(t * 7))); },
  cam: (t, u) => { pana.headTop(_a); return { pos: [_a.x + 0.55, _a.y + 0.05, _a.z + 1.15 - 0.1 * u], look: [_a.x + 0.05, _a.y - 0.08, _a.z], fov: 42 }; } });
sfx(T_DOR + 0.05, 'pop', 0.3);
// 17 · "A la fuente se le trabó el agua." (plaza: la fuente seca; la alcaldesa le pega con el puño)
const AF = { x: 1.25, z: -1.55 }, LF = { x: 0, z: FU.z + 1.86 };
const alcFuente = (t, cara0, golpea = 1, extra = {}) => { put(alc, AF.x, AF.z, hacia(AF, FU) - 0.25); alc.setFace(cara0); const b = golpea ? Math.max(0, sin(t * 7)) ** 3 : 0;
  alc.pose({ ...ANIM.idle(t, 1), armR: [-1.6 + 1.0 * b, 0, -0.1], lean: 0.12 * b, ...extra }); };
plano({ t: F[17].start, set: plz, cast: [alc], nums: [alc], fuente: 0,
  on(t) { alcFuente(t, 'enojada'); },
  cam: cam2([FU.x + 2.4, 1.3, FU.z + 4.3], [FU.x + 0.6, 0.9, FU.z + 1.2], [FU.x + 2.3, 1.28, FU.z + 4.05], [FU.x + 0.6, 0.91, FU.z + 1.2], 46) });
for (let n = 0; n < 3; n++) sfx(F[17].start + 0.2 + n * 0.45, 'clang', 0.25);
// 18 · trío: TRES PISOTONES de Lola sobre el borde; al tercero sale el chorro y moja a la alcaldesa
const g18 = GS(18);
const pisa = (t, gs) => { const s = saltitoHuss(t, gs, { alto: 0.1, sube: 0.14, aplaste: 0.25 }); const j = gs.findIndex((g, n) => t < g + 0.1 && (n === 2 || t < gs[n + 1] - 0.1)); const pie = j % 2 ? 'legL' : 'legR';
  return { ...ANIM.idle(t), y: s.y, crouch: s.crouch, [pie]: [-0.6 * s.y / 0.1, 0, 0], armL: [-0.3, 0, 0.6], armR: [-0.3, 0, -0.6] }; };
AG.puf(g18[2], [AF.x - 0.3, 1.6, AF.z - 0.25], { n: 14, r: 0.5, size: 0.08, sube: -0.6, dur: 0.9 }); AG.puf(g18[2] + 0.1, [FU.x, 2.2, FU.z + 0.5], { n: 12, r: 0.9, size: 0.07, sube: 0.8, dur: 0.8 });
trioHuss(18, { set: plz, cast: [lola, alc], nums: [alc], ver: [...gL], fuente: t => t >= g18[2] - 0.02 }, [
  enc(LF, YL + RIM, { d: 2.0, lado: 0.3, fov: 42, acerca: 0.1 }),
  cam2([LF.x + 0.9, RIM + 0.35, LF.z + 1.2], [LF.x, RIM + 0.1, LF.z], [LF.x + 0.85, RIM + 0.35, LF.z + 1.1], [LF.x, RIM + 0.1, LF.z], 46),
  cam2([LF.x - 1.3, 1.6, LF.z + 3.0], [LF.x + 0.5, 1.2, LF.z - 0.6], [LF.x - 1.2, 1.6, LF.z + 2.8], [LF.x + 0.5, 1.22, LF.z - 0.6], 50),
], (t, j) => { put(lola, LF.x, LF.z, 0, RIM); lola.setFace('grito'); lola.pose(pisa(t, g18)); alcFuente(t, t > g18[2] ? 'sorprendida' : 'neutral', 0, { lean: t > g18[2] ? -0.15 : 0, armL: t > g18[2] ? [-0.3, 0, 1.2] : [0, 0, 0.05] }); },
(t, j) => { globos(t, j, g18); });
g18.forEach(g => sfx(g, 'thud', 0.45)); sfx(g18[2] + 0.05, 'splash', 0.5);
// 19 · "Y la rueda del cartero." (la rueda pinchada se infla sola)  "Y el techo del bingo." (la placa vuelve a su lugar)
const T_TECHO = W(19, 'y', 'and', 1);
const BP = { x: -0.6, z: 0.5 };
plano({ t: F[19].start, set: cal, cast: [lola], ver: [biciG],
  on(t, u, kk) { biciG.position.set(BP.x, 0, BP.z); biciG.rotation.set(0, 0.3, 0); const f = 1 - EASE.back(lin(u, 0.25, 0.65)); if (ruedaT) { ruedaT.scale.set(1, 1 - 0.35 * f, 1); ruedaT.position.y = 0.34 - 0.1 * f; }
    put(lola, BP.x - 0.2, BP.z + 0.75, 2.9); lola.setFace(u > 0.6 ? 'risa' : 'picara'); lola.pose(lolaIdle(t, { crouch: 0.5, armR: [-1.3, 0, -0.1] })); },
  cam: cam2([BP.x - 1.5, 1.05, BP.z + 2.1], [BP.x - 0.3, 0.55, BP.z + 0.3], [BP.x - 1.4, 1.03, BP.z + 1.95], [BP.x - 0.3, 0.56, BP.z + 0.3], 46) });
sfx(F[19].start + 0.3, 'hiss', 0.35);
const BL = { x: 0.3, z: 1.65 };
plano({ t: T_TECHO, set: bin, cast: [lola, abu, vec[4]], nums: [abu, vec[4]], ver: [hueco, placa],
  entrar() { if (ruedaT) { ruedaT.scale.set(1, 1, 1); ruedaT.position.y = 0.34; } },
  on(t, u, kk) { const e = EASE.inOut(lin(kk, 0.1, 0.95)); placa.position.set(0.3, lerp(0.9, 2.6, e), 0.9); placa.rotation.set(0.8 * (1 - e) + 0.2, 1.2 * (1 - e), 0.3 * sin(t * 3));
    put(lola, BL.x, BL.z, PI * 0.95); lola.setFace('risa'); lola.pose(lolaIdle(t, { armL: [0, 0, 2.6], armR: [0, 0, -2.6], head: [-0.4, 0, 0] }));
    [[abu, -0.85, 1.3], [vec[4], 1.35, 1.25]].forEach(([c, x, z], j) => { put(c, x, z, PI); c.setFace(u > 0.6 ? 'sorprendida' : 'neutral'); c.pose({ ...ANIM.idle(t, j), head: [-0.5, 0, 0] }); }); },
  cam: cam2([0.6, 0.85, 3.6], [0.3, 1.5, 0.9], [0.58, 0.85, 3.45], [0.3, 1.55, 0.9], 52) });
sfx(T_TECHO + 0.3, 'whoosh', 0.3); sfx(T_TECHO + 0.55, 'thud', 0.35);

// ================================================ 20-22 · EL PUEBLO LA MIRA ================================================
plano({ t: F[20].start, set: plz, cast: [lola, ...TODOS], nums: TODOS, ver: [soga],
  on(t) { pueblo(t, j => (j % 3 ? 'enojada' : 'sorprendida'), j => ({ lean: -0.05, head: [0.05, 0.05 * sin(t + j), 0.05 * (j % 2 ? 1 : -1)] })); lolaPlaza(t, 'feliz', { head: [0, PI * 0.0, 0] }); },
  post() { sogaEn(lola, 0, 1); },
  cam: cam2([LZ.x - 0.6, 1.0, LZ.z + 1.6], [LZ.x + 0.2, 1.05, LZ.z - 2.2], [LZ.x - 0.55, 1.0, LZ.z + 1.45], [LZ.x + 0.2, 1.06, LZ.z - 2.2], 50) });
sfx(F[20].start + 0.1, 'whoosh', 0.2);
// 21 · "¿No te da miedo quedarte sin?" (la abuela se le acerca, preocupada)
const AB = { x: LZ.x + 0.75, z: LZ.z - 0.55 };
plano({ t: F[21].start, set: plz, cast: [lola, abu], nums: [abu], ver: [soga],
  on(t, u) { const d = Math.max(0, 0.5 - u) * 0.7; put(abu, AB.x + d * 0.6, AB.z - d, hacia(AB, LZ)); abu.setFace('triste'); abu.pose(u < 0.45 ? { ...ANIM.step(abu, -d), head: [0.1, 0, 0] } : { ...ANIM.talk(t, 1), head: [0.12, 0, 0.1] });
    put(lola, LZ.x, LZ.z, 0.6); lola.setFace('neutral'); lola.pose(lolaIdle(t, { head: [-0.1, 0.2, 0] })); },
  post() { sogaEn(lola, 0, 1); },
  cam: (() => { const y = hacia(AB, LZ); return enc(AB, 1.08, { d: 2.0, yaw: y + 0.75, lado: 0.2, fov: 44 }); })() });
// 22 · "¿Sin qué?" (se encoge de hombros)  "Si no tengo número." (señala el aire vacío sobre su cabeza, cara de obvio)
const T_SINO = W(22, 'si', 'i');
plano({ t: F[22].start, set: plz, cast: [lola, abu], nums: [abu], ver: [soga],
  on(t) { put(abu, AB.x, AB.z, hacia(AB, LZ)); abu.setFace('triste'); abu.pose(ANIM.idle(t, 1)); put(lola, LZ.x, LZ.z, 0.35); lola.setFace('aburrida'); lola.pose({ ...lolaIdle(t), ...ANIM.shrug() }); },
  post() { sogaEn(lola, 0, 1); },
  cam: enc(LZ, YL, { d: 1.9, yaw: 0.35, lado: -0.2, fov: 42 }) });
plano({ t: T_SINO, set: plz, cast: [lola], ver: [soga],
  on(t, u) { put(lola, LZ.x, LZ.z, 0); lola.setFace('aburrida'); const e = EASE.back(lin(u, 0, 0.3)); lola.pose(lolaIdle(t, { armR: [0, 0, -2.75 * e + 0.12 * sin(t * 8) * e], head: [-0.15, 0, 0.1], eyes: [0, 0.6] })); },
  post() { sogaEn(lola, 0, 1); },
  cam: enc(LZ, YL, { d: 2.2, lado: 0.1, fov: 44, arriba: 0.2 }) });
sfx(T_SINO + 0.1, 'whoosh', 0.25);

// ================================================ 23-27 · EL TRES ================================================
// cuarto de noche: Lola frente al espejo (la cámara está "en" el espejo, del lado de la pared)
const CN0 = { x: 1.1, z: 0.55 };
const cepilla = (t, f = 1) => ({ armR: [-2.25 + 0.05 * sin(t * 18) * f, 0.0, 0.55 + 0.08 * sin(t * 18) * f], armL: [-0.1, 0, 0.1] });
const camEsp = (h = 0.95, d = 0.85, fov = 46) => cam2([CN0.x + d, h + 0.05, CN0.z + 0.04], [CN0.x, h - 0.05, CN0.z], [CN0.x + d - 0.06, h + 0.05, CN0.z + 0.03], [CN0.x, h - 0.045, CN0.z], fov);
T_TRES = W(24, 'tres', 'three') + 0.25;
plano({ t: F[23].start, set: cuN, cast: [lola], marco: 'espejo',
  on(t) { put(lola, CN0.x, CN0.z, PI / 2); lola.setFace('aburrida'); cepillo.visible = true; lola.pose(lolaIdle(t, cepilla(t))); },
  cam: camEsp(0.95, 1.05) });
for (let n = 0; n < 4; n++) sfx(F[23].start + 0.2 + n * 0.3, 'tap', 0.1);
plano({ t: F[24].start, set: cuN, cast: [lola], marco: 'espejo', lt: { sL: 0.7, titila: true },
  on(t) { put(lola, CN0.x, CN0.z, PI / 2); const q = t > T_TRES; lola.setFace(q ? 'sorprendida' : 'aburrida'); cepillo.visible = true; lola.pose(lolaIdle(t, cepilla(t, q ? 0 : 1))); },
  cam: camEsp(1.0, 1.25, 48) });
sfx(T_TRES, 'pop', 0.3);
// 25 · "Chiquito. Titilando." (primerísimo plano del 3)
plano({ t: F[25].start, set: cuN, cast: [lola], marco: 'espejo', lt: { sL: 0.7, titila: true },
  on(t) { put(lola, CN0.x, CN0.z, PI / 2); lola.setFace('sorprendida'); cepillo.visible = true; lola.pose(lolaIdle(t, { ...cepilla(t, 0), head: [-0.1, 0, 0] })); },
  cam: (t, u) => { cabDe(lola, _a); return { pos: [_a.x + 0.65 - 0.06 * u, _a.y - 0.1, _a.z + 0.03], look: [_a.x, _a.y - 0.07, _a.z], fov: 40 }; } });
for (let n = 0; n < 4; n++) sfx(F[25].start + 0.4 + n * 0.25, 'clang', 0.1);
// 26 · "Nunca había tenido número." (se toca la cabeza, manotea el aire: la mano pasa a través)
plano({ t: F[26].start, set: cuN, cast: [lola], marco: 'espejo', lt: { sL: 0.7, titila: true },
  on(t, u) { put(lola, CN0.x, CN0.z, PI / 2); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { armR: [0, 0, -2.7 + 0.35 * sin(t * 11)], armL: [0, 0, 2.5 - 0.3 * sin(t * 11 + 1)], head: [-0.2, 0, 0] })); },
  cam: camEsp(0.95, 1.28, 50) });
sfx(F[26].start + 0.2, 'whoosh', 0.25); sfx(F[26].start + 0.6, 'whoosh', 0.2);
// 27 · "Y me quedaban tres." (sentada en el borde de la cama, la soga en el piso; A CÁMARA)
const CA = cuN.anchors.cama, CAMA = { x: CA.x + 0.35, z: CA.z + 0.55 }, SENT = { legL: [-1.5, 0, 0.04], legR: [-1.5, 0, -0.04] };
const sentada = () => 0.52 + lola.dims.dep * 0.5 - lola.dims.leg;
const YS = 0.73;                                                  // altura de la cara de Lola sentada
plano({ t: F[27].start, set: cuN, cast: [lola], lt: { sL: 0.75 }, ver: [soga],
  on(t) { put(lola, CAMA.x, CAMA.z, 0.15, sentada()); lola.setFace('triste'); lola.pose({ ...ANIM.idle(t), ...SENT, armL: [-0.4, 0, 0.1], armR: [-0.4, 0, -0.1], head: [0.05, 0, 0.06], lean: 0.08 }); },
  post() { soga.visible = true; const s = sogaM; lola.hand('L', _a); /* soga tirada en el piso */ for (let i = 0; i < NP; i++) { const q = i / (NP - 1); _pts[i].set(CAMA.x - 0.35 + 0.7 * q, 0.02, CAMA.z + 0.55 + 0.12 * sin(q * 9)); }
    s.geometry.dispose(); s.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(_pts.map(v => v.clone())), 40, 0.011, 6, false); mangos[0].position.copy(_pts[0]); mangos[1].position.copy(_pts[NP - 1]); },
  cam: enc(CAMA, YS + sentada(), { d: 2.3, yaw: 0.15, lado: 0.1, fov: 42, arriba: 0.18, dy: 0.2 }) });

// ================================================ 28-31 · NO DICE NINGUNO ================================================
plano({ t: F[28].start, set: plz, cast: [lola, ...TODOS.slice(0, 4)], nums: TODOS.slice(0, 4), lt: {}, ver: [soga],
  on(t) { pueblo(t, 'neutral', () => ({}), TODOS.slice(0, 4)); lolaPlaza(t, 'neutral', { head: [0.04, 0.05 * sin(t * 2), 0] }); },
  post() { sogaEn(lola, 0, 1); },
  cam: enc(LZ, YL, { d: 1.8, lado: 0.2, fov: 40 }) });
// 29 · "El pan se quemó." (el panadero la mira, esperando, con el humo)  "No dije nada." (Lola mira para otro lado)
const T_ND29 = T_ND29_;
plano({ t: F[29].start, set: pan, cast: [lola, pana], nums: [pana], ver: [stL.grupo], lt: {},
  on(t) { colorPan(0); masaVuelve(); stL.masa.aplastar(0); panaMesa(t, 'triste', { head: [0.1, 0.3, 0], armR: [-1.0, 0, 0.2] }); put(lola, LP.x, LP.z, LPY); lola.setFace('neutral'); lola.pose(lolaIdle(t)); },
  cam: cam2([MZ.x + 0.2, 1.35, MZ.z + 2.0], [MZ.x + 0.05, 0.95, MZ.z - 0.3], [MZ.x + 0.18, 1.33, MZ.z + 1.85], [MZ.x + 0.05, 0.96, MZ.z - 0.3], 46) });
plano({ t: T_ND29, set: pan, cast: [lola, pana], ver: [stL.grupo], lt: {},
  on(t, u) { panaMesa(t, 'triste'); put(lola, LP.x, LP.z, LPY); lola.setFace('aburrida'); const e = sm(u, 0, 0.3); lola.pose(lolaIdle(t, { head: [0.05, -0.9 * e, -0.08 * e], eyes: [-0.6 * e, 0] })); },
  cam: enc(LP, YL, { d: 1.9, yaw: LPY + 0.25, lado: 0.15, fov: 40 }) });
// 30 · "La fuente tosió." (escupe un chorrito y se seca)  "No dije nada." (Lola mira para otro lado; la alcaldesa espera)
const T_ND30 = W(30, 'no', 'i'), T_TOS = mitad(30, 0.15);
AG.puf(T_TOS, [FU.x, 2.1, FU.z], { n: 10, r: 0.6, size: 0.07, sube: 0.4, dur: 0.6 });
plano({ t: F[30].start, set: plz, cast: [alc], nums: [alc], fuente: t => t > T_TOS && t < T_TOS + 0.35,
  on(t) { alcFuente(t, 'neutral', 0, { head: [-0.3, 0, 0] }); },
  cam: cam2([FU.x - 1.0, 1.1, FU.z + 4.0], [FU.x, 1.35, FU.z], [FU.x - 0.95, 1.1, FU.z + 3.8], [FU.x, 1.36, FU.z], 46) });
sfx(T_TOS, 'puff', 0.4); sfx(T_TOS + 0.25, 'splash', 0.2);
plano({ t: T_ND30, set: plz, cast: [lola, alc], nums: [alc], lt: {}, fuente: 0,
  on(t, u) { alcFuente(t, 'triste', 0, { head: [0.05, 0.3, 0] }); const e = sm(u, 0, 0.3); put(lola, LF.x - 0.5, LF.z + 1.0, 0.4); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [0.05, -0.9 * e, -0.06], eyes: [-0.6 * e, 0] })); },
  cam: enc({ x: LF.x - 0.5, z: LF.z + 1.0 }, YL, { d: 1.9, yaw: 0.4, lado: 0.35, fov: 44 }) });
// 31 · "El pueblo estaba raro sin el ruido." (general: la plaza gris y quieta)
plano({ t: F[31].start, set: plz, cast: [lola, ...TODOS], nums: TODOS, lt: {}, gris: 0.85, fuente: 0, ver: [soga],
  on(t) { pueblo(t, 'aburrida', j => ({ head: [0.25, 0.1 * sin(t * 0.4 + j), 0.08], lean: 0.05 })); lolaPlaza(t, 'aburrida', { head: [0.2, 0, 0] }); },
  post() { sogaEn(lola, 0, 1); },
  cam: cam2([LZ.x + 2.6, 3.0, LZ.z + 3.2], [LZ.x + 0.4, 0.6, LZ.z - 1.4], [LZ.x + 2.5, 2.9, LZ.z + 3.0], [LZ.x + 0.4, 0.6, LZ.z - 1.4], 50) });

// ================================================ 32-37 · TITO ================================================
const VW = cuD.anchors.ventana, TV = { x: VW.x - 0.15, y: 0.955, z: -1.8 };   // Tito en el marco de la ventana (adentro)
const titoVentana = (t, o = {}) => { tito.g.position.set(TV.x, TV.y, TV.z); tito.g.rotation.set(0, 0.25, 0); tito.g.scale.setScalar(o.inflado ?? 0.92); tito.anim(t, { mira: [0.25, 0], ...o }); };
plato.position.set(TV.x + 0.28, TV.y + 0.01, TV.z + 0.02);
plano({ t: F[32].start, set: cuD, cast: [lola], ver: [tito.g, plato], lt: {},
  on(t) { titoVentana(t); put(lola, TV.x + 0.35, TV.z + 1.4, PI - 0.2); lola.setFace('triste'); lola.pose(lolaIdle(t, { head: [0.1, 0, 0] })); },
  cam: cam2([TV.x - 0.5, 1.25, TV.z + 1.25], [TV.x, 0.98, TV.z], [TV.x - 0.45, 1.23, TV.z + 1.12], [TV.x, 0.985, TV.z], 42) });
const T_NOVOL = W(33, 'no', 'he', 1);
plano({ t: F[33].start, set: cuD, cast: [], ver: [tito.g, plato],
  on(t) { titoVentana(t); },
  cam: cam2([TV.x + 0.45, TV.y + 0.3, TV.z + 0.6], [TV.x + 0.25, TV.y + 0.02, TV.z], [TV.x + 0.4, TV.y + 0.27, TV.z + 0.52], [TV.x + 0.25, TV.y + 0.03, TV.z], 40) });
plano({ t: T_NOVOL, set: cuD, cast: [], ver: [tito.g, plato],
  on(t) { titoVentana(t, { mira: [0.4, 0.1] }); },
  cam: cam2([TV.x - 0.35, TV.y + 0.12, TV.z + 0.65], [TV.x, TV.y + 0.12, TV.z], [TV.x - 0.31, TV.y + 0.12, TV.z + 0.58], [TV.x, TV.y + 0.12, TV.z], 40) });
// 34 · "Me agaché a mirarlo de cerca." (se agacha; cámara a la altura de Tito, por detrás de él)
const LT = { x: TV.x + 0.05, z: TV.z + 0.65 };
plano({ t: F[34].start, set: cuD, cast: [lola], ver: [tito.g, plato],
  on(t, u) { titoVentana(t); put(lola, LT.x, LT.z, PI); const e = sm(u, 0.1, 0.6); lola.setFace('triste'); lola.pose(lolaIdle(t, { crouch: 0.55 * e, lean: 0.25 * e, head: [0.1, 0, 0] })); },
  cam: cam2([TV.x - 0.22, TV.y + 0.2, TV.z + 0.03], [LT.x, 0.8, LT.z], [TV.x - 0.2, TV.y + 0.19, TV.z + 0.06], [LT.x, 0.78, LT.z], 44) });
// 35 · "Y vi algo que nadie mira nunca." (la cámara sube despacio desde la cabeza de Tito)
plano({ t: F[35].start, set: cuD, cast: [lola], ver: [tito.g, plato],
  on(t) { titoVentana(t); put(lola, LT.x, LT.z, PI); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { crouch: 0.55, lean: 0.25, head: [-0.1, 0, 0] })); },
  cam: (t, u, kk) => { const e = EASE.inOut(kk); return { pos: [TV.x - 0.1, TV.y + 0.15 + 0.25 * e, TV.z + 0.6], look: [TV.x, TV.y + 0.15 + 0.32 * e, TV.z], fov: 40 }; } });
sfx(F[35].start + 0.1, 'riser', 0.2);
// 36 · "Arriba de las palomas…" (sobre Tito aparece un número chiquito)  "…también hay números." (las palomas de la plaza, todas con número)
T_TNUM = F[36].start + 0.25;
const T_PALS = W(36, 'tambien', 'have');
plano({ t: F[36].start, set: cuD, cast: [], ver: [tito.g, plato], lt: { sT: 0.75 },
  on(t) { titoVentana(t); },
  cam: cam2([TV.x - 0.05, TV.y + 0.42, TV.z + 0.7], [TV.x, TV.y + 0.3, TV.z], [TV.x - 0.05, TV.y + 0.41, TV.z + 0.62], [TV.x, TV.y + 0.3, TV.z], 40) });
sfx(T_TNUM, 'pop', 0.25);
const PALP = pals.map((q, i) => ({ x: -1.6 + i * 0.55 + 0.15 * sin(i * 3), z: -0.6 + 0.35 * cos(i * 2.1) }));
const PNV = [5, 2, 9, 4, 6, 3];
plano({ t: T_PALS, set: plz, cast: [], ver: [...pals.map(q => q.g), ...numP],
  on(t) { pals.forEach((q, i) => { q.g.position.set(PALP[i].x, 0, PALP[i].z); q.g.rotation.set(0, 0.8 * sin(i * 1.9) + 0.2, 0); q.anim(t, { picotea: i % 2 ? 0.6 : 0 }); }); },
  post(t) { pals.forEach((q, i) => { numP[i].userData.poner(PNV[i]); const p = cabDe(q, _a); p.y += 0.02 * sin(t * 2 + i); ponerNum(numP[i], p, {}); }); },
  cam: (t, u) => ({ pos: [-1.9 + 0.9 * u, 0.55, 1.2], look: [-0.5 + 0.6 * u, 0.3, -0.6], fov: 46 }) });
pals.forEach((q, i) => sfx(T_PALS + 0.05 + i * 0.08, 'pop', 0.14));
// 37 · "El de Tito decía uno." (primerísimo plano: un 1 apagado)
plano({ t: F[37].start, set: cuD, cast: [], ver: [tito.g, plato], lt: { sT: 1.0 },
  on(t) { titoVentana(t, { mira: [0.1, 0.2] }); },
  cam: (t, u) => { cabDe(tito, _a); return { pos: [_a.x - 0.08, _a.y - 0.02, _a.z + 0.6 - 0.05 * u], look: [_a.x, _a.y - 0.1, _a.z], fov: 40 }; } });

// ================================================ 38-47 · LA NOCHE ================================================
// Lola acostada boca arriba (cabeza hacia la cabecera, -x); Tito se sube a su cabeza
const CAMAW = { x: -1.2, y: 0.6, z: -1.0 };
function acostar(t, cara0, extra = {}, esc = 1) {
  lola.root.scale.setScalar(esc); lolaAcostada = true; lola.root.position.set(CAMAW.x - (1 - esc) * 0.9, CAMAW.y - (1 - esc) * 0.08, CAMAW.z); lola.root.rotation.set(-PI / 2, 0, PI / 2);
  lola.setFace(cara0); lola.pose({ ...ANIM.idle(t), armL: [0, 0, 0.12], armR: [0, 0, -0.12], legL: [0, 0, 0.02], legR: [0, 0, -0.02], ...extra });
  manta.position.set(CAMAW.x - 0.25 * esc, CAMAW.y + 0.05, CAMAW.z); manta.scale.set(esc, 1, 1); }
const cabezaAcostada = (out) => { lola.parts.head.getWorldPosition(out); return out; };
const titoCabeza = (t, o = {}) => { cabezaAcostada(_c); tito.g.position.set(_c.x - 0.27, _c.y + 0.02, _c.z); tito.g.rotation.set(0, PI / 2, 0); tito.g.scale.setScalar(o.esc ?? 0.8); tito.anim(t, { mira: [0.1, 0], ...o }); };
const vistaCama = (d = 1.6, h = 1.35, lado = 0.4, fov = 44) => (t, u) => { cabezaAcostada(_a); return { pos: [_a.x + 1.4 + 0.3 * (d - 1.3) - 0.06 * u, _a.y + 0.95 + 0.2 * (h - 1.35), _a.z + 0.45 * lado], look: [_a.x - 0.1, _a.y + 0.02, _a.z], fov: fov + 2 }; };
// 38 · "Esa noche me hice la dormida." (ojos entreabiertos)
plano({ t: F[38].start, set: cuN, cast: [lola], ver: [manta], lt: { sL: 0.7 },
  on(t) { acostar(t, 'aburrida', { head: [0, 0.05 * sin(t), 0] }); },
  cam: vistaCama(1.55, 1.5, 0.5, 44) });
// 39 · "Tito se subió a mi cabeza." (camina por la almohada)  "Como siempre." (se acomoda)
const T_COMO = W(39, 'como', 'like');
plano({ t: F[39].start, set: cuN, cast: [lola], ver: [manta, tito.g], lt: { sL: 0.7 },
  on(t, u, kk) { acostar(t, 'aburrida'); cabezaAcostada(_c); const e = EASE.inOut(clamp(u / 1.0, 0, 1)); tito.g.position.set(_c.x - 0.2, _c.y + 0.05, _c.z + 0.45 - 0.45 * e); tito.g.rotation.set(0, PI, 0); tito.g.scale.setScalar(0.8); tito.anim(t, { camina: u * 2 }); },
  cam: vistaCama(1.3, 1.25, -0.1, 44) });
for (let n = 0; n < 4; n++) sfx(F[39].start + 0.1 + n * 0.22, 'tap', 0.08);
plano({ t: T_COMO, set: cuN, cast: [lola], ver: [manta, tito.g], lt: { sL: 0.7 },
  on(t) { acostar(t, 'aburrida'); titoCabeza(t); },
  cam: vistaCama(1.0, 1.15, 0.25, 42) });
// 40 · "Yo creía que era por el calor." (quieta, mira para arriba sin mover la cabeza)
plano({ t: F[40].start, set: cuN, cast: [lola], ver: [manta, tito.g], lt: { sL: 0.7 },
  on(t) { acostar(t, 'neutral', { eyes: [0, 0.8], head: [0, 0, 0] }); titoCabeza(t, { mira: [0.3, 0] }); },
  cam: (t, u) => { cabezaAcostada(_a); return { pos: [_a.x + 1.15 - 0.04 * u, _a.y + 0.8, _a.z + 0.3], look: [_a.x - 0.1, _a.y + 0.04, _a.z], fov: 42 }; } });
// 41 · "Y un número pasó de su cabeza a la mía." (un 1 luminoso flota de Tito a Lola y se apaga sobre ella)
const T41 = mitad(41, 0.22); TR.push({ t0: T41, t1: T41 + 0.9, de: 'T' });
T_BLANCO = Infinity;
plano({ t: F[41].start, set: cuN, cast: [lola], ver: [manta, tito.g], lt: { sL: 0.75, sV: 1.1, arco: 0.15 },
  on(t) { acostar(t, t > T41 + 0.9 ? 'sorprendida' : 'neutral', { eyes: [0, 0.8] }); titoCabeza(t, { mira: [-0.2, 0] }); },
  cam: (t, u) => { cabezaAcostada(_a); return { pos: [_a.x + 1.35 - 0.06 * u, _a.y + 0.95, _a.z - 0.4], look: [_a.x - 0.12, _a.y + 0.12, _a.z], fov: 44 }; } });
sfx(T41, 'riser', 0.15); sfx(T41 + 0.9, 'pop', 0.2);
// 42 · "Uno por noche." (cuna)  "Desde que nací." (cama chica / cama de ahora) — recuerdo en sepia, siempre Tito arriba
const T_DESDE = W(42, 'desde', 'since');
const CU = { x: 0.5, z: 0.2 };
cuna.position.set(CU.x, 0, CU.z);
const halo = (t, t0) => { const u = (t - t0) / 0.7; numV.visible = u > 0 && u < 1; if (!numV.visible) return; cabDe(tito, _a); numV.userData.poner(1, '#ffe46b', 1); _a.y += 0.05 - 0.2 * u; ponerNum(numV, _a, { s: 1 - 0.4 * u, op: 1 - u * u }); };
plano({ t: F[42].start, set: cuN, cast: [lola], ver: [cuna, tito.g, numV], sepia: true,
  on(t) { lola.root.scale.setScalar(0.5); lolaAcostada = true; lola.root.position.set(CU.x + 0.25, 0.62, CU.z); lola.root.rotation.set(-PI / 2, 0, PI / 2); lola.setFace('ojos_cerrados'); lola.pose({ ...ANIM.idle(t), armL: [0, 0, 0.3], armR: [0, 0, -0.3] });
    cabezaAcostada(_c); tito.g.position.set(_c.x - 0.16, _c.y + 0.02, _c.z); tito.g.rotation.set(0, PI / 2, 0); tito.g.scale.setScalar(0.8); tito.anim(t, {}); },
  post(t) { halo(t, F[42].start + 0.15); },
  cam: cam2([CU.x + 0.2, 1.4, CU.z + 1.1], [CU.x, 0.6, CU.z], [CU.x + 0.18, 1.36, CU.z + 1.0], [CU.x, 0.6, CU.z], 44) });
const T_DESDE2 = T_DESDE + (F[42].end - T_DESDE) * 0.5;
plano({ t: T_DESDE, set: cuN, cast: [lola], ver: [manta, tito.g, numV], sepia: true,
  on(t) { acostar(t, 'ojos_cerrados', {}, 0.78); titoCabeza(t); }, post(t) { halo(t, T_DESDE + 0.05); },
  cam: vistaCama(1.25, 1.35, 0.15, 44) });
plano({ t: T_DESDE2, set: cuN, cast: [lola], ver: [manta, tito.g, numV], sepia: true,
  on(t) { acostar(t, 'ojos_cerrados'); titoCabeza(t); }, post(t) { halo(t, T_DESDE2 + 0.05); },
  cam: vistaCama(1.45, 1.45, -0.2, 44) });
sfx(F[42].start + 0.15, 'pop', 0.15); sfx(T_DESDE + 0.05, 'pop', 0.15); sfx(T_DESDE2 + 0.05, 'pop', 0.15);
// 43 · "Por eso yo no tenía número." (se sienta de golpe; Tito resbala a sus manos)  "Él me lo llenaba." (lo mira)
const T_LLENA = W(43, 'el', 'he');
const SEN = { x: CAMA.x, z: CAMA.z };
const manos = (t, sube = 0) => ({ armL: [-1.05 - sube, 0, -0.32], armR: [-1.05 - sube, 0, 0.32] });
const titoEnManos = (t, o = {}) => { lola.hand('L', _a); lola.hand('R', _b); _a.lerp(_b, 0.5); tito.g.position.set(_a.x, _a.y + 0.02, _a.z + 0.04); tito.g.rotation.set(0, lola.root.rotation.y + PI + (o.gira ?? 0), 0); tito.g.scale.setScalar(o.esc ?? 0.72); tito.anim(t, { mira: o.mira ?? [0.4, 0], ...(o.an || {}) }); };
const lolaSentada = (t, cara0, extra = {}) => { put(lola, SEN.x, SEN.z, 0.1, sentada()); lola.setFace(cara0); lola.pose({ ...ANIM.idle(t), ...SENT, ...manos(t), head: [0.3, 0, 0], lean: 0.1, ...extra }); };
const encS = (o = {}) => enc(SEN, YS + sentada(), { ...o, d: (o.d ?? 1.8) + 0.45, arriba: 0.18, dy: 0.2 });
plano({ t: F[43].start, set: cuN, cast: [lola], ver: [tito.g], lt: {},
  on(t, u) { lolaSentada(t, 'sorprendida', { ...ANIM.brake(t, F[43].start), head: [0.2, 0, 0] }); }, post(t, u) { titoEnManos(t); tito.g.position.y += 0.35 * Math.max(0, 1 - u / 0.35) ** 2; },
  cam: encS({ d: 1.85, yaw: 0.35, lado: 0.2, fov: 44 }) });
sfx(F[43].start + 0.03, 'whoosh', 0.35); sfx(F[43].start + 0.3, 'puff', 0.2);
plano({ t: T_LLENA, set: cuN, cast: [lola], ver: [tito.g], lt: {},
  on(t) { lolaSentada(t, 'triste'); }, post(t) { titoEnManos(t, { mira: [0.5, 0] }); },
  cam: (t, u) => { lola.headTop(_a); return { pos: [_a.x + 0.55, _a.y - 0.15, _a.z + 0.95 - 0.06 * u], look: [_a.x + 0.05, _a.y - 0.35, _a.z], fov: 42 }; } });
// 44 · "Y me estaba dando el último." (sobre Tito no hay nada; sobre Lola, un 4)
plano({ t: F[44].start, set: cuN, cast: [lola], ver: [tito.g], lt: { sL: 1.1 },
  on(t) { lolaSentada(t, 'triste', { head: [0.35, 0, 0.05] }); }, post(t) { titoEnManos(t, { mira: [0.6, 0] }); },
  cam: encS({ d: 1.6, yaw: -0.25, lado: -0.15, fov: 44, arriba: 0.3 }) });
// 45 · "No, Tito." (de cerca, con la voz quebrada)  "Ese era tuyo."
const T_TUYO = W(45, 'ese', 'that');
plano({ t: F[45].start, set: cuN, cast: [lola], ver: [tito.g], lt: {},
  on(t) { lolaSentada(t, 'triste', { head: [0.3, 0.05 * sin(t * 3), 0.06] }); }, post(t) { titoEnManos(t, { mira: [0.7, 0] }); },
  cam: encS({ d: 1.7, yaw: 0.2, lado: 0.1, fov: 40 }) });
plano({ t: T_TUYO, set: cuN, cast: [lola], ver: [tito.g], lt: {},
  on(t) { lolaSentada(t, 'triste', { head: [0.32, 0, -0.06] }); }, post(t) { titoEnManos(t, { mira: [0.7, 0] }); },
  cam: (t, u) => { lola.headTop(_a); return { pos: [_a.x - 0.35, _a.y - 0.2, _a.z + 0.85 - 0.05 * u], look: [_a.x, _a.y - 0.28, _a.z], fov: 40 }; } });
// 46 · "Lo agarré con las dos manos." (primer plano: las manos alrededor de Tito)
plano({ t: F[46].start, set: cuN, cast: [lola], ver: [tito.g],
  on(t, u) { const e = sm(u, 0, 0.4); lolaSentada(t, 'triste', { armL: [-1.05, 0, -0.32 - 0.12 * e], armR: [-1.05, 0, 0.32 + 0.12 * e] }); }, post(t) { titoEnManos(t, { mira: [0.8, 0] }); },
  cam: (t, u) => { lola.hand('L', _a); lola.hand('R', _b); _a.lerp(_b, 0.5); return { pos: [_a.x + 0.25, _a.y + 0.3, _a.z + 0.7 - 0.05 * u], look: [_a.x, _a.y + 0.08, _a.z], fov: 40 }; } });
// 47 · "Le devolví todos." (lo levanta a la altura de su cara)
const levanta = 0.25;
plano({ t: F[47].start, set: cuN, cast: [lola], ver: [tito.g], lt: {},
  on(t, u) { const e = EASE.inOut(lin(u, 0.05, 0.6)); lolaSentada(t, 'feliz', { ...manos(t, levanta * e), head: [0.05, 0, 0] }); }, post(t) { titoEnManos(t, { mira: [-0.1, 0] }); },
  cam: encS({ d: 1.6, yaw: 0.55, lado: 0.15, fov: 42 }) });
// 48 · trío: TRES SOPLIDOS sobre la cabeza de Tito; con cada huss un número pasa de Lola a Tito (4→1 / 0→3) y Tito se infla un poco
const g48 = GS(48); T_BLANCO = g48[0];
g48.forEach(g => TR.push({ t0: g - 0.02, t1: g + 0.15, de: 'L' }));
const infla = t => 0.72 * (1 + 0.05 * g48.reduce((s, g) => s + (t >= g + 0.1 ? 1 : 0), 0) + 0.06 * g48.reduce((s, g) => s + bell(t, g, g + 0.2), 0));
trioHuss(48, { set: cuN, cast: [lola], ver: [tito.g], lt: { sV: 1.1, arco: 0.1 } }, [
  encS({ d: 1.5, yaw: 0.3, lado: 0.1, fov: 42, acerca: 0.08 }),
  encS({ d: 1.25, yaw: -0.45, lado: -0.05, fov: 40, acerca: 0.06 }),
  encS({ d: 1.8, yaw: 0.05, lado: 0.05, fov: 44, acerca: 0.1 }),
], (t, j) => { const b = g48.reduce((s, g) => s + bell(t, g - 0.05, g + 0.15), 0); lolaSentada(t, b > 0.2 ? 'grito' : 'feliz', { ...manos(t, levanta), head: [0.12 * b, 0, 0], lean: 0.1 + 0.06 * b }); },
(t, j) => { titoEnManos(t, { mira: [-0.1, 0], esc: infla(t) }); }, { amp: 0.012, vol: 0.3 });

// ================================================ 49-56 · IDA Y VUELTA ================================================
// 49 · "Me quedé con uno. Tito, con tres." (los dos números en el mismo cuadro)
plano({ t: F[49].start, set: cuN, cast: [lola], ver: [tito.g], lt: {},
  on(t) { lolaSentada(t, 'feliz', { ...manos(t, levanta), head: [0.05, 0, 0] }); }, post(t) { titoEnManos(t, { mira: [-0.1, 0], esc: infla(t) }); },
  cam: encS({ d: 1.75, yaw: -0.2, lado: 0, fov: 44, arriba: 0.25 }) });
// 50 · "Tito me miró." (primerísimo plano de Tito, cabeza ladeada)
plano({ t: F[50].start, set: cuN, cast: [lola], ver: [tito.g], lt: { L: false },
  on(t) { lolaSentada(t, 'feliz', { ...manos(t, levanta) }); }, post(t, u) { titoEnManos(t, { mira: [-0.15, 0.1], esc: infla(t) }); tito.hd.rotation.z = 0.35 * sm(u, 0.1, 0.5); },
  cam: (t, u) => { tito.hd.getWorldPosition(_a); return { pos: [_a.x + 0.55 - 0.03 * u, _a.y + 0.06, _a.z + 0.05], look: [_a.x, _a.y - 0.02, _a.z], fov: 40 }; } });
// 51-53: ida y vuelta (cada vez más rápido)
const T51 = mitad(51, 0.25), T52 = mitad(52, 0.2);
TR.push({ t0: T51, t1: T51 + 0.55, de: 'T' }); TR.push({ t0: T52, t1: T52 + 0.45, de: 'L' });
{ const a = F[53].start + 0.1, d = Math.max(0.24, (F[53].end - a) / 3.2); TR.push({ t0: a, t1: a + d * 0.85, de: 'T' }); TR.push({ t0: a + d, t1: a + d * 1.85, de: 'L' }); TR.push({ t0: a + 2 * d, t1: a + 2 * d + d * 0.85, de: 'T' }); }
{ const a = F[54].start + 0.05, d = 0.3; let de = 'L'; for (let s = a; s + d < F[55].start - 0.1; s += d) { TR.push({ t0: s, t1: s + d * 0.85, de }); de = de === 'L' ? 'T' : 'L'; } }
const dos = { d: 1.65, lado: 0, fov: 44, arriba: 0.22 };
plano({ t: F[51].start, set: cuN, cast: [lola], ver: [tito.g], lt: { arco: 0.18 },
  on(t) { lolaSentada(t, 'sorprendida', { ...manos(t, levanta) }); }, post(t) { titoEnManos(t, { mira: [-0.1, 0], esc: infla(t) }); },
  cam: encS({ ...dos, yaw: 0.45 }) });
sfx(T51, 'whoosh', 0.15); sfx(T51 + 0.55, 'pop', 0.15);
plano({ t: F[52].start, set: cuN, cast: [lola], ver: [tito.g], lt: { arco: 0.18 },
  on(t) { lolaSentada(t, 'feliz', { ...manos(t, levanta) }); }, post(t) { titoEnManos(t, { mira: [-0.1, 0], esc: infla(t) }); },
  cam: encS({ ...dos, yaw: -0.4, d: 1.45 }) });
sfx(T52, 'whoosh', 0.15); sfx(T52 + 0.45, 'pop', 0.15);
plano({ t: F[53].start, set: cuN, cast: [lola], ver: [tito.g], lt: { arco: 0.12 },
  on(t) { lolaSentada(t, 'risa', { ...manos(t, levanta), y: 0.01 * Math.abs(sin(t * 8)) }); }, post(t) { titoEnManos(t, { mira: [-0.1, 0], esc: infla(t), an: { vuela: 0.3, aleteo: 6 } }); },
  cam: encS({ ...dos, yaw: 0.1, d: 1.3 }) });
TR.filter(r => r.t0 >= F[53].start && r.t0 < F[54].start).forEach(r => sfx(r.t1, 'pop', 0.12));
// 54 · "Así hasta que salió el sol." (desde la ventana: amanece, los dos en la cama pasándose una lucecita)
plano({ t: F[54].start, set: cuD, cast: [lola], ver: [tito.g], lt: { arco: 0.15, sL: 0.8, sT: 0.8 },
  on(t) { lolaSentada(t, 'risa', { ...manos(t, levanta) }); }, post(t) { titoEnManos(t, { mira: [-0.1, 0], esc: infla(t) }); },
  cam: cam2([VW.x - 0.2, 1.45, VW.z + 0.35], [SEN.x, 0.85, SEN.z], [VW.x - 0.3, 1.42, VW.z + 0.5], [SEN.x, 0.86, SEN.z], 48) });
sfx(F[54].start + 0.05, 'riser', 0.15);
// 55 · "A la mañana, no había números." (espejo: ni sobre Lola ni sobre Tito, que está en su hombro)
T_GONE = F[55].start;
const titoHombro = (t, o = {}) => { posar(tito, lola, 'hombroL', { giro: 0.2 }); tito.g.scale.setScalar(0.8); tito.anim(t, { mira: [0.1, 0], ...o }); };
const vacio = E.prop(textoMundo('?', { color: '#ffd23a', alto: 0.18 }));
plano({ t: F[55].start, set: cuD, cast: [lola], ver: [tito.g], marco: 'espejo',
  on(t, u) { put(lola, CN0.x, CN0.z, PI / 2); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { armR: [0, 0, -2.6 * bell(u, 0.2, 1.1)], head: [-0.2, 0, 0], eyes: [0, 0.6] })); }, post(t) { titoHombro(t, { mira: [0.3, 0] }); },
  cam: camEsp(0.95, 1.28, 50) });
// 56 · "Ni el mío ni el de él." (se miran en el espejo)
plano({ t: F[56].start, set: cuD, cast: [lola], ver: [tito.g], marco: 'espejo',
  on(t, u) { put(lola, CN0.x, CN0.z, PI / 2); lola.setFace('feliz'); lola.pose(lolaIdle(t, { head: [0.05, 0.6 * sm(u, 0.2, 0.6), 0.05] })); }, post(t, u) { titoHombro(t, { mira: [0, -0.7 * sm(u, 0.2, 0.6)] }); },
  cam: camEsp(0.98, 1.0, 44) });

// ================================================ 57-61 · EL FINAL ================================================
const LM = { x: 0.2, z: 0.45 };
plano({ t: F[57].start, set: cuD, cast: [lola], ver: [tito.g],
  on(t) { put(lola, LM.x, LM.z, 0); lola.setFace('feliz'); lola.pose(lolaIdle(t, { head: [0.03, 0, 0.06] })); }, post(t) { titoHombro(t); },
  cam: enc(LM, YL, { d: 1.85, lado: 0.15, fov: 42 }) });
plano({ t: F[58].start, set: cuD, cast: [lola], ver: [tito.g],
  on(t) { put(lola, LM.x, LM.z, 0); lola.setFace('picara'); lola.pose(lolaIdle(t, { head: [0.03, 0, -0.06] })); }, post(t) { titoHombro(t); },
  cam: enc(LM, YL, { d: 1.68, lado: -0.05, fov: 38, acerca: 0.1 }) });
// 59 · "Así que los sigo gastando." (plaza a pleno sol: sale corriendo con la soga)
plano({ t: F[59].start, set: plz, cast: [lola, ...TODOS.slice(0, 6)], nums: TODOS.slice(0, 6), ver: [soga, tito.g],
  on(t, u) { pueblo(t, 'feliz', () => ({}), TODOS.slice(0, 6)); const d = u * 2.6; put(lola, LZ.x - 1.6 + d, LZ.z + 0.3, PI / 2 - 0.3); lola.setFace('risa'); lola.pose({ ...ANIM.step(lola, d, { run: true, swing: 0.9 }), armL: [-0.6, 0, 0.3], armR: [-0.6, 0, -0.3] }); },
  post(t) { sogaEn(lola, 0, 1); titoHombro(t); },
  cam: (t, u) => ({ pos: [LZ.x - 1.4 + 2.6 * u, 1.05, LZ.z + 2.4], look: [LZ.x - 1.4 + 2.6 * u, 0.8, LZ.z], fov: 46 }) });
for (let n = 0; n < 5; n++) sfx(F[59].start + 0.1 + n * 0.24, 'step', 0.2);
// 60 · "Pero ahora sé de dónde salen." (acaricia a Tito con un dedo; A CÁMARA)
plano({ t: F[60].start, set: plz, cast: [lola, ...TODOS.slice(0, 4)], nums: TODOS.slice(0, 4), ver: [soga, tito.g],
  on(t, u) { pueblo(t, 'feliz', () => ({}), TODOS.slice(0, 4)); put(lola, LZ.x, LZ.z, 0); lola.setFace('feliz'); const e = sm(u, 0.05, 0.4) * (1 - sm(u, 1.0, 1.3));
    lola.pose(lolaIdle(t, { armR: [-2.35 * e, 0, 0.9 * e + 0.08 * sin(t * 6) * e], head: [0.05, -0.25 * e, 0.12 * e] })); },
  post(t) { sogaEn(lola, 0, 1); titoHombro(t, { mira: [0.2, 0.3] }); },
  cam: enc(LZ, YL, { d: 1.75, lado: 0.12, fov: 40 }) });
// 61 · trío final: Lola grande, tres saltos de soga + tres aleteos de Tito arriba de su cabeza; atrás los vecinos con sus números
const g61 = GS(61), B61 = g61[0] - 0.06, V61 = 9;
const ph61 = t => -2 * PI * vueltasTrio(t, g61, V61);
const soga61 = t => sogaEn(lola, ph61(t), Math.max(1 - sm(t, B61 - 0.32, B61 - 0.12), colgar(t, g61)));
const titoVuela = t => { lola.headTop(_a); const s = saltitoHuss(t, g61, { alto: 0.12, sube: 0.12, cae: 0.12, aplaste: 0 });
  const ab = g61.reduce((q, g) => q + bell(t, g - 0.09, g + 0.09), 0);
  tito.g.position.set(_a.x + 0.05, _a.y + 0.3 + s.y + 0.02 * sin(t * 9), _a.z + 0.02); tito.g.rotation.set(0, 0.3, 0); tito.g.scale.setScalar(0.8); tito.anim(t, { vuela: 1, abre: 0.25 + 1.05 * ab, aleteo: 0 }); };
const panPiensa = j => (TODOS[j] === pana ? { armR: [-2.4, 0, 0.3], head: [0.05, 0.15, -0.14] } : {});
trioHuss(61, { set: plz, cast: [lola, ...TODOS], nums: TODOS, ver: [soga, tito.g, ...gL] }, [
  enc(LZ, YL, { d: 1.85, lado: 0.15, fov: 44, acerca: 0.1, arriba: 0.32 }),
  cam2([LZ.x - 1.4, 1.1, LZ.z + 2.4], [LZ.x + 0.3, 1.05, LZ.z - 1.3], [LZ.x - 1.3, 1.12, LZ.z + 2.25], [LZ.x + 0.3, 1.07, LZ.z - 1.3], 52),
  enc(LZ, YL, { d: 2.4, lado: -0.45, fov: 48, acerca: 0.2, arriba: 0.3 }),
], (t, j) => { pueblo(t, jj => (TODOS[jj] === pana ? 'neutral' : 'feliz'), jj => panPiensa(jj)); put(lola, LZ.x, LZ.z, 0); lola.setFace(t > g61[2] + 0.25 ? 'risa' : 'grito'); lola.pose(saltaTrio(t, g61, ph61(t))); },
(t, j) => { soga61(t); titoVuela(t); globos(t, j, g61); });
g61.forEach(g => sfx(g, 'thud', 0.35));
// antes del trío final: Lola agarra la soga (60 la deja lista)
{ const p60 = E.planos.find(p => p.t === F[60].start); if (p60) { const post0 = p60.post; p60.post = (t, u, kk, dd) => { post0(t, u, kk, dd); if (t > B61 - 0.4) soga61(t); }; } }

// ---- ningún plano de más de 2,4 s: los largos se parten en dos con otro encuadre (misma acción, mismo tiempo) ----
{ const LIM = 2.4, P = E.planos; P.sort((a, b) => a.t - b.t);
  const dur = i => (i + 1 < P.length ? P[i + 1].t : k.timing.duration) - P[i].t;
  const nuevos = [];
  P.forEach((p, i) => { const D = dur(i); if (i === P.length - 1 || D <= LIM) return;
    const tm = p.t + D * 0.5, t0 = p.t;
    const base = (t) => { const u = t - t0, kk = clamp(u / D, 0, 1); if (typeof p.cam === 'function') return p.cam(t, u, kk, D);
      const [a, b] = p.cam; const e = kk; return { pos: a.pos.map((v, j) => lerp(v, b.pos[j], e)), look: a.look.map((v, j) => lerp(v, b.look[j], e)), fov: lerp(a.fov ?? 38, b.fov ?? a.fov ?? 38, e) }; };
    nuevos.push({ ...p, t: tm, zoom: 1,
      on: p.on ? (t) => p.on(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      post: p.post ? (t) => p.post(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      cam: (t) => { const c = base(t); const L = c.look, d = c.pos.map((v, j) => v - L[j]);
        const ang = 0.38, ca = cos(ang), sa = sin(ang), dx = d[0] * ca + d[2] * sa, dz = -d[0] * sa + d[2] * ca, ac = 0.82 + 0.04 * clamp((t - tm) / 1.2, 0, 1);
        return { pos: [L[0] + dx * ac, L[1] + d[1] * ac + 0.02, L[2] + dz * ac], look: [L[0], L[1] + 0.03, L[2]], fov: c.fov ?? 38, roll: c.roll || 0 }; } }); });
  nuevos.forEach(n => E.planos.push(n)); }

// zoom-punch + temblor del primer trío (sobre la cámara ya puesta; sin cortes) y push extra de 4 %/s en ese plano
E.alDibujar = q => { if (q < T1_PLANO || q >= F[3].start) return;
  const m = (1 + 0.04 * (q - T1_PLANO)) * (1 + punchHuss(q, g2)); camera.fov = fovMag(camera.fov, m); camera.updateProjectionMatrix();
  const o = temblor(q, g2); if (o) camera.translateX(o * 2 * 2.1 * Math.tan(camera.fov * PI / 360) * 9 / 16); camera.updateMatrixWorld(); };
E.iniciar();
