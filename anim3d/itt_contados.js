// inthistown — itt_contados (REESCRITO 21-dic, ~41-44 s): "En este pueblo todos tienen un número arriba de la cabeza… menos yo." (ES y EN)
// Cada vecino tiene flotando cuántos husses le quedan en la vida. PROMESA (frase 2): "esta mañana me apareció un tres. Y Tito dejó de
// volar." Por costumbre lo alienta (trío) y le queda 2. Un huss arregla cualquier cosa y ella siempre los gastó sin que se acaben: alguien
// se los daba, y tiene que encontrarlo antes del cero. Deja de gastar (el pan se quema, la fuente se traba, la plaza entera la mira) y
// Tito ya ni come. Esa noche se hace la dormida: un número pasa de la cabeza de Tito a la suya, su último. PAGO: "Me los daba Tito. Así
// que se los devolví todos." + trío de tres soplidos: los números pasan a Tito y Tito vuela; Lola queda sin número (empalma con el cuadro 0).
// Un plano por frase (o por oración); los tríos son tres mini-planos o un plano con zoom-punch, siempre EN los ataques del huss fijo.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { plaza, calle, casaLola, panaderia, bingo, prepararRender } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, hacia, posar, globo, sobre, globoPop, poseTapar, nubes, puestoAmasar,
  paloma, enPantalla, veloRecuerdo, grisDe, golpesHuss, inicioTrioHuss, saltitoHuss, textoMundo } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { kiosco: 'KIOSCO', pan: 'PANADERÍA', bingo: 'BINGO' }, en: { kiosco: 'KIOSK', pan: 'BAKERY', bingo: 'BINGO' } }[lang];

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
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const cal = E.set(calle(scene, { seed: 3 }));
const bin = E.set(bingo(scene, { cartel: TX.bingo }));
const cuN = E.set(casaLola(scene, { noche: true }));
const cuD = E.set(casaLola(scene, {}));
const grisP = grisDe(plz);
for (const cu of [cuN, cuD]) cu.group.traverse(o => { if (o.isGroup && Math.abs(o.position.x + 0.75) < 1e-3 && Math.abs(o.position.y - 0.75) < 1e-3 && Math.abs(o.position.z - 0.45) < 1e-3) o.visible = false; });
const chorros = s => { const f = s.group.children.find(o => o.isGroup && Math.abs(o.position.z + 3.6) < 1e-3 && Math.abs(o.position.x) < 1e-3);
  const out = []; if (f) f.traverse(m => { if (m.isMesh && m.geometry && m.geometry.boundingSphere === null) m.geometry.computeBoundingSphere(); if (m.isMesh && m.geometry.boundingSphere.radius < 0.07) out.push(m); }); return out; };
const CH = new Map([[plz, chorros(plz)]]);
const FU = { x: 0, z: -3.6 };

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
const NVAL = new Map([[pana, 9], [cart, 6], [abu, 40], [alc, 12]]); vec.forEach((c, j) => NVAL.set(c, [7, 25, 14, 19, 8, 33][j]));
const NM = new Map(); for (const c of NVAL.keys()) NM.set(c, E.prop(numero(0.28)));
const numL = E.prop(numero(0.2)), numT = E.prop(numero(0.15)), numV = E.prop(numero(0.18));
let lolaAcostada = false;
function cabDe(c, out = _v) {
  if (c === tito || c.hd) { c.hd.getWorldPosition(out); out.y += c === tito ? 0.17 : 0.14; return out; }
  if (c === lola && lolaAcostada) { lola.parts.head.getWorldPosition(out); out.x += 0.06; out.y += 0.28; out.z += 0.11; return out; }
  c.headTop(out); out.y += 0.17; return out;
}
function ponerNum(m, p, { s = 1, op = 1, gira = 0 } = {}) {
  m.position.copy(p); m.quaternion.copy(camera.quaternion); if (gira) m.rotateY(gira); m.scale.setScalar(Math.max(0.001, s)); m.material.opacity = op; m.visible = s > 0.002 && op > 0.01; }
const _h = new THREE.Vector3(), _q = new THREE.Vector3();
function tapaLola(p) { if (!lola.root.visible || lolaAcostada) return false; lola.headTop(_h); const dh = _h.distanceTo(camera.position), dp = p.distanceTo(camera.position);
  if (dp < dh - 0.2) return false; _q.copy(p).project(camera); _h.project(camera); return Math.abs(_q.x - _h.x) < 0.55 && _q.y > _h.y - 0.15 && _q.y < _h.y + 0.75; }
/** Números de los vecinos: flotan con un vaivén chiquito cada uno. */
const nums = (t, cs, o = {}) => cs.forEach((c, j) => { const m = NM.get(c); m.userData.poner(NVAL.get(c)); const p = cabDe(c, _a); p.y += 0.025 * sin(t * 2.1 + j * 1.7);
  ponerNum(m, p, { s: (o.s ?? 1) * (o.sDe ? o.sDe(c) : 1), op: o.op ?? 1, gira: o.gira ? o.gira(c) : 0 }); if (tapaLola(m.position)) m.visible = false; });
// --- Lola y Tito: el 3 de Lola (aparece a la mañana), lo que gasta, y los números que viajan entre las dos cabezas
const TR = [];                // { t0, t1, de: 'T' | 'L' }  (el que da pierde en t0; el que recibe suma en t1)
const GASTO = [];             // momentos en que Lola gasta un huss (−1)
let T_TRES = Infinity, T_TNUM = Infinity;
const lolaN = t => { if (t < T_TRES) return null; let v = 3; for (const g of GASTO) if (t >= g) v--; for (const r of TR) { if (r.de === 'T' && t >= r.t1) v++; if (r.de === 'L' && t >= r.t0) v--; } return v; };
const titoN = t => { if (t < T_TNUM) return null; let v = 1; for (const r of TR) { if (r.de === 'L' && t >= r.t1) v++; if (r.de === 'T' && t >= r.t0) v--; } return v; };
const cambiosL = () => [T_TRES, ...GASTO, ...TR.map(r => (r.de === 'T' ? r.t1 : r.t0))];
const cambiosT = () => [T_TNUM, ...TR.map(r => (r.de === 'L' ? r.t1 : r.t0))];
const salto = (t, ts) => 1 + ts.reduce((m, g) => Math.max(m, 0.45 * bell(t, g - 0.02, g + 0.3)), 0);   // el número late cuando cambia
/** Pone el número de Lola, el de Tito y el que vuela. o: { titila, sL, sT, L, T, V, arco, sV } */
function numsLT(t, o = {}) {
  const vl = lolaN(t); numL.visible = false; numT.visible = false; numV.visible = false;
  if (vl !== null && vl > 0 && o.L !== false) { numL.userData.poner(vl, vl === 1 ? '#ff6a5a' : '#ffffff'); const tt = o.titila ? (sin(t * 11) > -0.2 ? 1 : 0.35) : 1; const p = cabDe(lola, _a); p.y += 0.02 * sin(t * 2.3);
    ponerNum(numL, p, { s: (o.sL ?? 1) * salto(t, cambiosL()), op: tt }); }
  const vt = titoN(t);
  if (vt !== null && o.T !== false) { numT.userData.poner(vt, vt === 0 ? '#8a90a0' : '#ffffff'); const p = cabDe(tito, _b); ponerNum(numT, p, { s: (o.sT ?? 1) * salto(t, cambiosT()) }); }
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
// --- marco de espejo pegado a la pantalla (el "reflejo": la cámara está del otro lado del vidrio)
function marcoPantalla() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960; const x = c.getContext('2d');
  const B = 46, col = '#f4f1ea';
  x.fillStyle = col; x.fillRect(0, 0, 540, 960); x.clearRect(B, B, 540 - 2 * B, 960 - 2 * B);
  x.strokeStyle = '#1e1428'; x.lineWidth = 8; x.strokeRect(B, B, 540 - 2 * B, 960 - 2 * B); x.strokeRect(4, 4, 532, 952);
  x.fillStyle = 'rgba(220,240,255,0.10)'; x.fillRect(B, B, 540 - 2 * B, 960 - 2 * B);
  x.fillStyle = 'rgba(255,255,255,0.16)'; for (const [a, w] of [[120, 60], [230, 22], [600, 40]]) { x.beginPath(); x.moveTo(a, B); x.lineTo(a + w, B); x.lineTo(a + w - 300, 960 - B); x.lineTo(a - 300, 960 - B); x.closePath(); x.fill(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(9 / 16, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false }));
  m.renderOrder = 30; m.frustumCulled = false; m.poner = cam => { enPantalla(m, cam, 0, 0, { dist: 0.3, escala: 2.02 }); m.visible = true; }; return m;
}
const espejo = E.prop(marcoPantalla());
const sepia = E.prop(veloRecuerdo());
// cepillo de dientes (en la mano derecha de Lola)
const cepillo = G(); { cepillo.add(rbox(0.025, 0.2, 0.025, 0x3fa7d6, { y: 0.1, r: 0.01, shadow: false })); cepillo.add(rbox(0.03, 0.05, 0.035, 0xffffff, { y: 0.21, z: 0.015, r: 0.01, shadow: false })); }
lola.parts.handR.add(cepillo); cepillo.position.set(0, -0.06, 0.03); cepillo.rotation.x = -1.3; cepillo.visible = false;
// canilla que gotea (plaza)
const CN = { x: -5.5, z: 3.0 };
const canilla = G(); { canilla.add(rbox(0.16, 0.9, 0.16, 0xb9b2a4, { y: 0.45, r: 0.03 })); canilla.add(rbox(0.06, 0.06, 0.2, 0xc9a14a, { y: 0.78, z: 0.14, r: 0.02 })); canilla.add(rbox(0.05, 0.1, 0.05, 0xc9a14a, { y: 0.72, z: 0.24, r: 0.02 }));
  canilla.add(rbox(0.1, 0.04, 0.04, 0xe63946, { y: 0.88, z: 0.1, r: 0.015 })); const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.18, 16), toy(0x3fa7d6)); bal.position.set(0, 0.09, 0.26); bal.castShadow = true; canilla.add(bal);
  canilla.position.set(CN.x, 0, CN.z); }
E.prop(canilla);
const gotas = [0, 1, 2].map(() => { const m = rbox(0.035, 0.05, 0.035, toy(0x58c4f5, { emissive: 0x2a9fe0, emissiveIntensity: 0.3 }), { r: 0.015, shadow: false }); canilla.add(m); return m; });
const gotear = (t, hasta) => gotas.forEach((m, i) => { const u = ((t * 1.6 + i / 3) % 1); const t0 = t - u / 1.6; m.visible = t0 < hasta; m.position.set(0, 0.66 - 0.5 * u * u, 0.24); });
// techo del bingo: hueco con cielo y la placa que vuelve a su lugar
const hueco = E.prop(rbox(0.62, 0.01, 0.62, toy(0x6fbff5, { emissive: 0x6fbff5, emissiveIntensity: 0.6 }), { shadow: false })); hueco.position.set(0.3, 2.655, 0.4);
const placa = E.prop(rbox(0.5, 0.06, 0.34, 0xc8553d, { r: 0.012 }));
// el pan quemado en la panadería (mesa a la altura de Lola)
const LP = { x: 1.05, z: 0.85 }, LPY = -PI / 2;                    // Lola en la panadería (mira hacia -x)
const stL = puestoAmasar(lola); E.prop(stL.grupo); stL.colocar(LP.x, LP.z, LPY);
{ const negro = new THREE.Color(0x231c1c); stL.masa.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.copy(negro); } }); }
// el platito de migas de Tito (entero: no come) y la cuna (recuerdo)
const plato = G(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.02, 18), toy(0xffffff)); p.castShadow = true; plato.add(p); for (let i = 0; i < 7; i++) plato.add(rbox(0.018, 0.012, 0.018, 0xe3b877, { x: (hs(i, 1) - 0.5) * 0.1, y: 0.016, z: (hs(i, 2) - 0.5) * 0.1, shadow: false })); }
E.prop(plato);
const cuna = G(); { const c = 0xfff3df; cuna.add(rbox(1.0, 0.08, 0.6, c, { y: 0.45, r: 0.02 })); cuna.add(rbox(0.94, 0.1, 0.54, 0xffd9de, { y: 0.52, r: 0.04 }));
  for (const s of [-1, 1]) { cuna.add(rbox(1.0, 0.05, 0.05, c, { y: 0.85, z: s * 0.28, r: 0.015 })); cuna.add(rbox(0.05, 0.5, 0.6, c, { x: s * 0.5, y: 0.6, r: 0.015 })); for (let i = 0; i < 9; i++) cuna.add(rbox(0.025, 0.4, 0.025, c, { x: -0.44 + i * 0.11, y: 0.65, z: s * 0.28, shadow: false })); }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cuna.add(rbox(0.05, 0.45, 0.05, c, { x: sx * 0.48, y: 0.22, z: sz * 0.26 })); }
E.prop(cuna);
const manta = E.prop(rbox(0.7, 0.07, 0.6, 0xff8a1f, { r: 0.03 }));   // acolchado sobre las piernas de Lola acostada

// ------------------------------------------------ planos: envoltorio ------------------------------------------------
/** d.nums: vecinos con número; d.lt: opciones de numsLT (Lola/Tito); d.fuente: 1/0 o t => 0/1; d.gris; d.espejo; d.sepia */
const plano = d => {
  const on = d.on, post = d.post, ns = d.nums || []; if (typeof d.cam === 'function') d.camPost = true;
  d.ver = [...(d.ver || []), ...ns.map(c => NM.get(c)), ...(d.lt ? verLT : []), ...(d.espejo ? [espejo] : []), ...(d.sepia ? [sepia] : [])];
  d.on = (t, u, kk, dd) => { lolaAcostada = false; lola.root.scale.setScalar(1); cepillo.visible = false; if (on) on(t, u, kk, dd); };
  d.post = (t, u, kk, dd) => { if (ns.length) nums(t, ns, d.numO || {}); if (d.lt) numsLT(t, d.lt);
    if (post) post(t, u, kk, dd); H.update(t); AG.update(t);
    if (CH.has(d.set)) { const v = typeof d.fuente === 'function' ? d.fuente(t) : (d.fuente ?? 1); for (const m of CH.get(d.set)) m.visible = !!v; }
    if (d.espejo) espejo.poner(camera); if (d.sepia) sepia.poner(camera, 1); };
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
const cualG = (t, gs, a = 0.03) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
const fovMag = (fov, m) => 2 * Math.atan(Math.tan(fov * PI / 360) / m) * 360 / PI;
const push = (c0, rate) => (t, u) => { const c = c0[0]; return { pos: c.pos, look: c.look, fov: fovMag(c.fov ?? 38, 1 + rate * Math.max(0, u)), roll: c.roll || 0 }; };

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
// la casa de día: Tito en el marco de la ventana (adentro), con su platito de migas sin tocar
const VW = cuD.anchors.ventana, TV = { x: VW.x - 0.15, y: 0.955, z: -1.8 };
const titoVentana = (t, o = {}) => { tito.g.position.set(TV.x, TV.y, TV.z); tito.g.rotation.set(0, 0.25, 0); tito.g.scale.setScalar(o.inflado ?? 0.92); tito.anim(t, { mira: [0.25, 0], ...o }); };
plato.position.set(TV.x + 0.28, TV.y + 0.01, TV.z + 0.02);
const CN0 = { x: 1.1, z: 0.55 };                                 // Lola frente al espejo
const camEsp = (h = 0.95, d = 0.85, fov = 46) => cam2([CN0.x + d, h + 0.05, CN0.z + 0.04], [CN0.x, h - 0.05, CN0.z], [CN0.x + d - 0.06, h + 0.05, CN0.z + 0.03], [CN0.x, h - 0.045, CN0.z], fov);
const cepilla = (t, f = 1) => ({ armR: [-2.25 + 0.05 * sin(t * 18) * f, 0.0, 0.55 + 0.08 * sin(t * 18) * f], armL: [-0.1, 0, 0.1] });

// ================================================ 0 · EL GANCHO ================================================
// INTRO (FORMULA_PRIMEROS_4S.md): cortes SECOS al empezar una palabra; cámara siempre empujando.
//   P1 0 → "tienen/has"−0,05: AÉREO 3/4 de la plaza, cerca: los vecinos cruzan con su número arriba y LOLA, en el medio, mira para arriba
//      sin número (Lola en el cuadro 0); dron: +40 % en 0,30 s (ease-out cúbico) y después +6 %/s; roll 0.
//   P2 → "menos/except"−0,05: de cerca, las cabezas con su número (el 3 del panadero, el 40 de la abuela); push, roll 5°.
//   P3 → frase 1: Lola A CÁMARA, cabeza limpia; push 10 %/s, roll 0.
const T_NUM0 = W(0, 'tienen', 'has') - 0.05, T_MENOS = W(0, 'menos', 'except') - 0.05;
plano({ t: 0, set: plz, cast: [lola, ...PASC], nums: PASC, zoom: 1,
  on(t) { pasean(t); lolaPlaza(t, 'picara', { head: [-0.35, 0.15, 0.05] }); },
  cam: (t, u) => { const q = clamp(u / 0.3, 0, 1), m = 1 + 0.4 * (1 - (1 - q) ** 3) + 0.06 * Math.max(0, u - 0.3), a = -0.2 + 0.04 * u, R = 4.7 - 0.3 * u, h = 4.1 - 0.25 * u;
    const cx = -3.4, cz = 1.5; return { pos: [cx + sin(a) * R, h, cz + cos(a) * R], look: [cx, 0.5, cz], fov: fovMag(54, m), roll: 0 }; } });
sfx(0.03, 'whoosh', 0.3); sfx(0.25, 'pop', 0.25); sfx(0.45, 'pop', 0.22);
plano({ t: T_NUM0, set: plz, cast: [pana, abu, alc], nums: [pana, abu, alc], zoom: 1,
  on(t) { pasean(t); },
  cam: (t, u) => { pana.headTop(_a); return { pos: [_a.x - 0.25, _a.y + 0.35, _a.z + 1.5 - 0.1 * u], look: [_a.x - 0.05, _a.y + 0.05, _a.z], fov: fovMag(44, 1 + 0.08 * Math.max(0, u)), roll: 0.087 }; } });
plano({ t: T_MENOS, set: plz, cast: [lola, ...PASC], nums: PASC,
  on(t, u) { pasean(t); lolaPlaza(t, u > 0.35 ? 'picara' : 'neutral', { head: [0.02, 0, 0.06] }); },
  cam: push(enc(LZ, YL, { d: 2.0, lado: 0.12, fov: 42, arriba: 0.25 }), 0.10) });

// ================================================ 1 · LA PROMESA ================================================
// "Pero esta mañana me apareció un tres." (espejo, de día: se cepilla; en "tres" le aparece un 3 arriba)  "Y Tito dejó de volar." (Tito en la ventana: intenta, no puede)
T_TRES = W(1, 'tres', 'three') + 0.12;
const T_TITO1 = W(1, 'y', 'and');
plano({ t: F[1].start, set: cuD, cast: [lola], espejo: true, lt: { sL: 0.7 },
  on(t) { put(lola, CN0.x, CN0.z, PI / 2); const q = t > T_TRES; lola.setFace(q ? 'sorprendida' : 'aburrida'); cepillo.visible = true; lola.pose(lolaIdle(t, { ...cepilla(t, q ? 0 : 1), head: [q ? -0.15 : 0, 0, 0] })); },
  cam: camEsp(1.0, 1.25, 48) });
sfx(T_TRES, 'pop', 0.35); for (let n = 0; n < 3; n++) sfx(F[1].start + 0.15 + n * 0.3, 'tap', 0.1);
const T_INT = T_TITO1 + 0.55;
plano({ t: T_TITO1, set: cuD, cast: [], ver: [tito.g, plato],
  on(t) { const b = bell(t, T_INT, T_INT + 0.55); titoVentana(t, { vuela: 0.9 * b, aleteo: 10, mira: [b > 0.1 ? 0.3 : -0.25, 0] }); tito.g.position.y += 0.06 * b; },
  cam: cam2([TV.x + 0.32, TV.y + 0.28, TV.z + 0.95], [TV.x + 0.06, TV.y + 0.1, TV.z], [TV.x + 0.28, TV.y + 0.25, TV.z + 0.82], [TV.x + 0.06, TV.y + 0.11, TV.z], 42) });
sfx(T_INT, 'whoosh', 0.18); sfx(T_INT + 0.55, 'thud', 0.2);

// ================================================ 2 · TRÍO: LO ALIENTA POR COSTUMBRE (3 -> 2) ================================================
// Un solo plano: Lola de frente, Tito atrás en la ventana; tres saltos con los brazos arriba, aterriza en cada huss; zoom-punch en cada uno.
// Tito se sacude en cada golpe pero no levanta vuelo. Al terminar, el 3 pasa a 2.
const g2 = GS(2); GASTO.push(g2[2] + 0.14);
const LW = { x: TV.x + 0.3, z: TV.z + 1.05 };
const alienta = (t, gs) => { const s = saltitoHuss(t, gs, { alto: 0.1, sube: 0.13, cae: 0.11, aplaste: 0.22 }), a = s.y / 0.1;
  return { ...ANIM.idle(t), y: s.y, crouch: s.crouch, armL: [-0.2, 0, 2.3 + 0.4 * a], armR: [-0.2, 0, -2.3 - 0.4 * a], legL: [0.25 * a, 0, 0.05], legR: [0.3 * a, 0, -0.05], head: [-0.05 * a, 0, 0] }; };
const T_TRIO1 = F[2].start;
plano({ t: F[2].start, set: cuD, cast: [lola], ver: [tito.g, plato, ...gL], lt: {},
  on(t) { put(lola, LW.x, LW.z, -0.15); lola.setFace(t > g2[2] + 0.2 ? 'sorprendida' : 'grito'); lola.pose(t > g2[0] - 0.25 ? alienta(t, g2) : lolaIdle(t));
    const s = sacude(t, g2); titoVentana(t, { vuela: 0.5 * g2.reduce((q, g) => q + bell(t, g - 0.05, g + 0.2), 0), aleteo: 12, mira: [0.1, 0.3] }); tito.g.position.y += 0.02 * s; },
  post(t) { if (t >= g2[0] - 0.03) { const j = cualG(t, g2); globos(t, j, g2); gL[j].rotateZ(j % 2 ? -0.087 : 0.087); } else gL.forEach(b => { b.visible = false; }); },
  cam: cam2([LW.x + 0.3, 1.05, LW.z + 1.55], [LW.x - 0.2, 0.95, LW.z - 0.4], [LW.x + 0.28, 1.05, LW.z + 1.45], [LW.x - 0.2, 0.96, LW.z - 0.4], 46) });
g2.forEach(g => sfx(g, 'thud', 0.4)); sfx(g2[2] + 0.14, 'clang', 0.3);
/** Zoom-punch del huss (fórmula del nicho) y temblor (fracción del ancho). */
const punchHuss = (t, gs) => gs.reduce((m, g) => { const f = (t - g) * 30; if (f < 0) return m;
  const v = f < 4 ? 0.18 * (1 - (1 - f / 4) ** 3) : f < 10 ? 0.18 : f < 16 ? 0.18 - 0.10 * (f - 10) / 6 : 0.08; return Math.max(m, v); }, 0);
const temblor = (t, gs) => gs.reduce((s, g) => { const f = (t - g) * 30; return f >= 0 && f < 6 ? s + 0.015 * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : s; }, 0);

// ================================================ 3-5 · LA REGLA Y LA TAREA ================================================
// 3 · "Ups." (se tapa la boca: el 2 late arriba)  "Es cuántos husses te quedan… en la vida." (el 3 del panadero; el 40 de la abuela desde abajo)
const T_ES = W(3, 'es', 'its'), T_VIDA = W(3, 'en', 'for');
plano({ t: F[3].start, set: cuD, cast: [lola], ver: [tito.g, plato], lt: {},
  on(t, u) { put(lola, LW.x, LW.z, -0.15); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { ...poseTapar(t, sm(u, 0, 0.2)), head: [-0.15, 0, 0.04] })); titoVentana(t, { mira: [-0.2, 0.3] }); },
  cam: push(enc(LW, YL, { d: 1.15, lado: 0.12, fov: 42, arriba: 0.1 }), 0.1) });
plano({ t: T_ES, set: plz, cast: [pana, abu, vec[2]], nums: [pana], numO: { s: 1.5 },
  on(t) { pueblo(t, 'neutral', j => ({ head: [-0.05, 0.1 * sin(t * 0.6 + j), 0] }), [pana, abu, vec[2]], { x: LZ.x, z: LZ.z + 2 }); },
  post(t, u) { const m = NM.get(pana); m.rotateY(0.7 * sin(u * 1.6)); },
  cam: (t, u) => { pana.headTop(_a); const e = EASE.inOut(clamp(u / 1.6, 0, 1)); return { pos: [_a.x + 0.5 - 0.3 * e, _a.y + 0.2, _a.z + 1.95 - 0.15 * e], look: [_a.x, _a.y + 0.15, _a.z], fov: 40 }; } });
sfx(T_ES + 0.05, 'whoosh', 0.22);
plano({ t: T_VIDA, set: plz, cast: [abu, vec[4], vec[5]], nums: [abu, vec[4], vec[5]], numO: { sDe: c => (c === abu ? 1.4 : 1) },
  on(t) { pueblo(t, 'neutral', () => ({}), [abu, vec[4], vec[5]], { x: LZ.x, z: LZ.z + 2 }); },
  cam: (t, u) => { abu.headTop(_a); return { pos: [_a.x + 0.6, _a.y - 0.75 + 0.05 * u, _a.z + 1.9 - 0.1 * u], look: [_a.x, _a.y + 0.05, _a.z], fov: 46 }; } });
// 4 · "Un huss arregla cualquier cosa." (una canilla gotea; un vecino le dice huss bajito y deja de gotear)
//     "Yo siempre los gasté, y nunca se acabaron." (recuerdo en sepia: el techo del bingo vuelve a su lugar; Lola sin número)
const T_YO4 = W(4, 'yo', 'i');
const T_SUS = F[4].start + 0.45, T_SECA = T_SUS + 0.35;
const VC = { x: CN.x - 0.5, z: CN.z + 0.4 };
plano({ t: F[4].start, set: plz, cast: [vec[2]], nums: [vec[2]], ver: [canilla, susurro],
  on(t) { put(vec[2], VC.x, VC.z, hacia(VC, CN)); const b = bell(t, T_SUS - 0.25, T_SUS + 0.6); vec[2].setFace(t > T_SECA ? 'feliz' : 'neutral');
    vec[2].pose({ ...ANIM.idle(t, 2), lean: 0.25 * b, crouch: 0.25 * b, armR: [-1.4 * b, 0, 0.3 * b], head: [0.15 * b, 0, 0] }); },
  post(t) { gotear(t, T_SECA); pop(susurro, vec[2], t, T_SUS, T_SUS + 0.75, { sube: 0.02, lado: -0.25, s: 0.9 }); },
  cam: cam2([CN.x + 1.05, 1.1, CN.z + 1.85], [CN.x - 0.2, 0.75, CN.z + 0.15], [CN.x + 0.97, 1.08, CN.z + 1.72], [CN.x - 0.2, 0.76, CN.z + 0.15], 46) });
sfx(T_SUS, 'puff', 0.2); sfx(T_SECA, 'tap', 0.3); for (let n = 0; n < 2; n++) sfx(F[4].start + 0.05 + n * 0.3, 'tap', 0.12);
const BL = { x: 0.3, z: 1.65 };
plano({ t: T_YO4, set: bin, cast: [lola, abu, vec[4]], nums: [abu, vec[4]], ver: [hueco, placa], sepia: true,
  on(t, u, kk) { const e = EASE.inOut(lin(kk, 0.1, 0.8)); placa.position.set(0.3, lerp(0.9, 2.6, e), 0.9); placa.rotation.set(0.8 * (1 - e) + 0.2, 1.2 * (1 - e), 0.3 * sin(t * 3) * (1 - e));
    put(lola, BL.x, BL.z, PI * 0.95); lola.setFace('risa'); lola.pose(lolaIdle(t, { armL: [0, 0, 2.6], armR: [0, 0, -2.6], head: [-0.4, 0, 0] }));
    [[abu, -0.85, 1.3], [vec[4], 1.35, 1.25]].forEach(([c, x, z], j) => { put(c, x, z, PI); c.setFace(kk > 0.6 ? 'sorprendida' : 'neutral'); c.pose({ ...ANIM.idle(t, j), head: [-0.5, 0, 0] }); }); },
  cam: cam2([0.6, 0.85, 3.6], [0.3, 1.5, 0.9], [0.58, 0.85, 3.45], [0.3, 1.55, 0.9], 52) });
sfx(T_YO4 + 0.2, 'whoosh', 0.3); sfx(T_YO4 + 0.25 + 0.7 * (F[5].start - T_YO4), 'thud', 0.35);
// 5 · "Así que alguien me los daba." (plaza: Lola de frente, mira de reojo a los vecinos con sus números)  "Y tenía que encontrarlo antes del cero." (su 2 titila; A CÁMARA)
const T_Y5 = W(5, 'y', 'and');
plano({ t: F[5].start, set: plz, cast: [lola, ...TODOS], nums: TODOS, lt: {},
  on(t, u) { pueblo(t, 'neutral', j => ({ head: [0.05, 0.3 * sin(t * 0.8 + j), 0] })); const s = sin(u * 3.2); lolaPlaza(t, 'picara', { head: [0.02, 0.45 * s, 0.04], eyes: [0.7 * s, 0] }); },
  cam: cam2([LZ.x + 0.4, 1.15, LZ.z + 2.4], [LZ.x - 0.1, 0.95, LZ.z - 1.5], [LZ.x + 0.32, 1.13, LZ.z + 2.2], [LZ.x - 0.1, 0.96, LZ.z - 1.5], 48) });
sfx(F[5].start + 0.1, 'whoosh', 0.2);
plano({ t: T_Y5, set: plz, cast: [lola, ...PASC], nums: PASC, lt: { titila: true },
  on(t) { pasean(t); lolaPlaza(t, 'enojada', { head: [0.02, 0, -0.05] }); },
  cam: push(enc(LZ, YL, { d: 1.75, lado: -0.1, fov: 40, arriba: 0.12 }), 0.12) });
sfx(T_Y5 + 0.3, 'riser', 0.15);

// ================================================ 6-9 · NO GASTA: LO QUE CUESTA ================================================
// 6 · "Así que no dije ni uno más." (calle: camina con las dos manos tapándose la boca, el 2 arriba)
const LV = { x: -0.6, z: 0.35 };
plano({ t: F[6].start, set: cal, cast: [lola], lt: {},
  on(t, u) { const d = 0.55 * u; put(lola, LV.x + d, LV.z, PI / 2 - 0.5); lola.setFace('enojada'); lola.pose({ ...ANIM.step(lola, d, { swing: 0.5 }), ...poseTapar(t, 1) }); },
  cam: (t, u) => { const x = LV.x + 0.55 * u; return { pos: [x + 1.0, 1.05, LV.z + 1.75 - 0.06 * u], look: [x + 0.05, 0.92, LV.z], fov: 44 }; } });
for (let n = 0; n < 4; n++) sfx(F[6].start + 0.2 + n * 0.35, 'step', 0.15);
// 7 · "Pero al panadero se le quemó el pan." (humo negro; el pan carbonizado)  "Y me miró." (la mira, esperando; Lola con la boca tapada mira para otro lado)
const T_MIRO7 = W(7, 'y', 'and');
const PJ = { x: LP.x - 0.6, z: LP.z - 0.72 };
const MZ = stL.grupo.position;
const humo = (t0, t1, n = 3) => { for (let s = t0; s < t1; s += 0.3) H.puf(s, [MZ.x - 0.05, stL.h + 0.12, MZ.z - 0.05], { n, r: 0.12, size: 0.1, sube: 0.9, dur: 1.1 }); };
humo(F[7].start - 0.6, F[8].start - 0.1);
const panaMesa = (t, cara0, extra = {}) => { put(pana, PJ.x, PJ.z, 0.35); pana.setFace(cara0); pana.pose({ ...ANIM.idle(t), ...extra }); };
plano({ t: F[7].start, set: pan, cast: [pana], nums: [pana], ver: [stL.grupo],
  on(t) { stL.masa.aplastar(0); panaMesa(t, 'triste', poseTapar(t, 1)); },
  cam: cam2([MZ.x + 0.15, 1.3, MZ.z + 1.9], [MZ.x - 0.3, 0.9, MZ.z - 0.4], [MZ.x + 0.13, 1.28, MZ.z + 1.75], [MZ.x - 0.3, 0.91, MZ.z - 0.4], 46) });
sfx(F[7].start + 0.1, 'hiss', 0.35);
plano({ t: T_MIRO7, set: pan, cast: [lola, pana], nums: [pana], ver: [stL.grupo], lt: {},
  on(t, u) { stL.masa.aplastar(0); const e = sm(u, 0, 0.35); panaMesa(t, 'triste', { head: [0.1, 0.5 * e, 0], armR: [-1.0 * e, 0, 0.2] });
    put(lola, LP.x, LP.z, LPY); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { ...poseTapar(t, 1), head: [0.05, 0.9 * e, 0.06 * e], eyes: [0.6 * e, 0] })); },
  cam: cam2([MZ.x + 0.2, 1.35, MZ.z + 2.0], [MZ.x + 0.05, 0.95, MZ.z - 0.3], [MZ.x + 0.18, 1.33, MZ.z + 1.85], [MZ.x + 0.05, 0.96, MZ.z - 0.3], 46) });
// 8 · "Se trabó la fuente." (la fuente seca; la alcaldesa le pega con el puño)  "Y me miró la plaza entera." (todos la miran; ella, boca tapada)
const T_MIRO8 = W(8, 'y', 'and');
const AF = { x: 1.25, z: -1.55 };
const alcFuente = (t, cara0, golpea = 1, extra = {}) => { put(alc, AF.x, AF.z, hacia(AF, FU) - 0.25); alc.setFace(cara0); const b = golpea ? Math.max(0, sin(t * 7)) ** 3 : 0;
  alc.pose({ ...ANIM.idle(t, 1), armR: [-1.6 + 1.0 * b, 0, -0.1], lean: 0.12 * b, ...extra }); };
plano({ t: F[8].start, set: plz, cast: [alc], nums: [alc], fuente: 0,
  on(t) { alcFuente(t, 'enojada'); },
  cam: cam2([FU.x + 2.4, 1.3, FU.z + 4.3], [FU.x + 0.6, 0.9, FU.z + 1.2], [FU.x + 2.3, 1.28, FU.z + 4.05], [FU.x + 0.6, 0.91, FU.z + 1.2], 46) });
for (let n = 0; n < 3; n++) sfx(F[8].start + 0.2 + n * 0.45, 'clang', 0.25);
plano({ t: T_MIRO8, set: plz, cast: [lola, ...TODOS], nums: TODOS, lt: {}, fuente: 0,
  on(t, u) { const e = sm(u, 0, 0.4); pueblo(t, j => (j % 3 ? 'enojada' : 'sorprendida'), j => ({ lean: -0.05, head: [0.05, 0.05 * sin(t + j), 0.05 * (j % 2 ? 1 : -1)] }));
    put(lola, LZ.x, LZ.z, 0.2 * e); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { ...poseTapar(t, 1) })); },
  cam: cam2([LZ.x - 0.6, 1.0, LZ.z + 1.6], [LZ.x + 0.2, 1.05, LZ.z - 2.2], [LZ.x - 0.55, 1.0, LZ.z + 1.45], [LZ.x + 0.2, 1.06, LZ.z - 2.2], 50) });
sfx(T_MIRO8 + 0.05, 'whoosh', 0.25);
// 9 · "Y Tito, peor:" (Lola se agacha frente a la ventana; cámara a la altura de Tito)  "ya ni comía." (Tito y el platito lleno)
const T_COMIA = W(9, 'ya', 'he');
const LT = { x: TV.x + 0.05, z: TV.z + 0.65 };
plano({ t: F[9].start, set: cuD, cast: [lola], ver: [tito.g, plato], lt: {},
  on(t, u) { titoVentana(t, { mira: [-0.35, 0] }); put(lola, LT.x, LT.z, PI); const e = sm(u, 0.05, 0.5); lola.setFace('triste'); lola.pose(lolaIdle(t, { crouch: 0.55 * e, lean: 0.25 * e, head: [0.1, 0, 0] })); },
  cam: cam2([TV.x + 0.95, 1.15, TV.z + 1.4], [TV.x + 0.02, 0.85, TV.z + 0.35], [TV.x + 0.88, 1.13, TV.z + 1.3], [TV.x + 0.02, 0.86, TV.z + 0.35], 46) });
plano({ t: T_COMIA, set: cuD, cast: [], ver: [tito.g, plato],
  on(t) { titoVentana(t, { mira: [-0.45, -0.3], inflado: 0.86 }); },
  cam: cam2([TV.x + 0.42, TV.y + 0.3, TV.z + 0.85], [TV.x + 0.14, TV.y + 0.06, TV.z], [TV.x + 0.37, TV.y + 0.27, TV.z + 0.74], [TV.x + 0.14, TV.y + 0.07, TV.z], 42) });

// ================================================ 10-13 · LA NOCHE ================================================
// Lola acostada boca arriba (cabeza hacia la cabecera, -x); Tito se sube a su cabeza
const CAMAW = { x: -1.2, y: 0.6, z: -1.0 };
function acostar(t, cara0, extra = {}, esc = 1) {
  lola.root.scale.setScalar(esc); lolaAcostada = true; lola.root.position.set(CAMAW.x - (1 - esc) * 0.9, CAMAW.y - (1 - esc) * 0.08, CAMAW.z); lola.root.rotation.set(-PI / 2, 0, PI / 2);
  lola.setFace(cara0); lola.pose({ ...ANIM.idle(t), armL: [0, 0, 0.12], armR: [0, 0, -0.12], legL: [0, 0, 0.02], legR: [0, 0, -0.02], ...extra });
  manta.position.set(CAMAW.x - 0.25 * esc, CAMAW.y + 0.05, CAMAW.z); manta.scale.set(esc, 1, 1); }
const cabezaAcostada = (out) => { lola.parts.head.getWorldPosition(out); return out; };
const titoCabeza = (t, o = {}) => { cabezaAcostada(_c); tito.g.position.set(_c.x - 0.27, _c.y + 0.02, _c.z); tito.g.rotation.set(0, PI / 2, 0); tito.g.scale.setScalar(o.esc ?? 0.8); tito.anim(t, { mira: [0.1, 0], ...o }); };
const vistaCama = (d = 1.6, h = 1.35, lado = 0.4, fov = 44) => (t, u) => { cabezaAcostada(_a); return { pos: [_a.x + 1.4 + 0.3 * (d - 1.3) - 0.06 * u, _a.y + 0.95 + 0.2 * (h - 1.35), _a.z + 0.45 * lado], look: [_a.x - 0.1, _a.y + 0.02, _a.z], fov: fov + 2 }; };
// 10 · "Así que esa noche me hice la dormida." (ojos entreabiertos, el 2 arriba)
plano({ t: F[10].start, set: cuN, cast: [lola], ver: [manta], lt: { sL: 0.7 },
  on(t) { acostar(t, 'aburrida', { head: [0, 0.05 * sin(t), 0] }); },
  cam: vistaCama(1.55, 1.5, 0.5, 44) });
// 11 · "Tito se subió a mi cabeza." (camina por la almohada)  "Como siempre." (se acomoda)
const T_COMO = W(11, 'como', 'like');
plano({ t: F[11].start, set: cuN, cast: [lola], ver: [manta, tito.g], lt: { sL: 0.7 },
  on(t, u) { acostar(t, 'aburrida'); cabezaAcostada(_c); const e = EASE.inOut(clamp(u / 1.0, 0, 1)); tito.g.position.set(_c.x - 0.2, _c.y + 0.05, _c.z + 0.45 - 0.45 * e); tito.g.rotation.set(0, PI, 0); tito.g.scale.setScalar(0.8); tito.anim(t, { camina: u * 2 }); },
  cam: vistaCama(1.3, 1.25, -0.1, 44) });
for (let n = 0; n < 4; n++) sfx(F[11].start + 0.1 + n * 0.22, 'tap', 0.08);
plano({ t: T_COMO, set: cuN, cast: [lola], ver: [manta, tito.g], lt: { sL: 0.7 },
  on(t) { acostar(t, 'aburrida'); titoCabeza(t); },
  cam: vistaCama(1.0, 1.15, 0.25, 42) });
// 12 · "Y un número pasó de su cabeza a la mía." (aparece el 1 de Tito; flota a Lola: 2 -> 3, Tito queda en 0 gris)
T_TNUM = F[12].start + 0.12;
const T12 = mitad(12, 0.3); TR.push({ t0: T12, t1: T12 + 0.85, de: 'T' });
plano({ t: F[12].start, set: cuN, cast: [lola], ver: [manta, tito.g], lt: { sL: 0.75, sT: 0.9, sV: 1.1, arco: 0.15 },
  on(t) { acostar(t, t > T12 + 0.85 ? 'sorprendida' : 'neutral', { eyes: [0, 0.8] }); titoCabeza(t, { mira: [-0.2, 0] }); },
  cam: (t, u) => { cabezaAcostada(_a); return { pos: [_a.x + 1.35 - 0.06 * u, _a.y + 0.95, _a.z - 0.4], look: [_a.x - 0.12, _a.y + 0.12, _a.z], fov: 44 }; } });
sfx(T_TNUM, 'pop', 0.2); sfx(T12, 'riser', 0.15); sfx(T12 + 0.85, 'pop', 0.25);
// 13 · "Su último." (primerísimo plano de Tito con un 0 gris)  "Como tu mamá cuando dice que no tiene hambre." (recuerdo: la cuna; Tito siempre arriba)
const T_COMO13 = W(13, 'como', 'like');
plano({ t: F[13].start, set: cuN, cast: [lola], ver: [manta, tito.g], lt: { L: false, sT: 1.0 },
  on(t) { acostar(t, 'sorprendida'); titoCabeza(t, { mira: [-0.35, 0], esc: 0.78 }); },
  cam: (t, u) => { cabDe(tito, _a); return { pos: [_a.x + 0.55 - 0.05 * u, _a.y - 0.05, _a.z + 0.3], look: [_a.x, _a.y - 0.12, _a.z], fov: 40 }; } });
const CU = { x: 0.5, z: 0.2 };
cuna.position.set(CU.x, 0, CU.z);
const halo = (t, t0) => { const u = (t - t0) / 0.7; numV.visible = u > 0 && u < 1; if (!numV.visible) return; cabDe(tito, _a); numV.userData.poner(1, '#ffe46b', 1); _a.y += 0.05 - 0.2 * u; ponerNum(numV, _a, { s: 1 - 0.4 * u, op: 1 - u * u }); };
plano({ t: T_COMO13, set: cuN, cast: [lola], ver: [cuna, tito.g, numV], sepia: true,
  on(t) { lola.root.scale.setScalar(0.5); lolaAcostada = true; lola.root.position.set(CU.x + 0.25, 0.62, CU.z); lola.root.rotation.set(-PI / 2, 0, PI / 2); lola.setFace('ojos_cerrados'); lola.pose({ ...ANIM.idle(t), armL: [0, 0, 0.3], armR: [0, 0, -0.3] });
    cabezaAcostada(_c); tito.g.position.set(_c.x - 0.16, _c.y + 0.02, _c.z); tito.g.rotation.set(0, PI / 2, 0); tito.g.scale.setScalar(0.8); tito.anim(t, {}); },
  post(t) { halo(t, T_COMO13 + 0.2); },
  cam: cam2([CU.x + 0.3, 1.75, CU.z + 0.95], [CU.x + 0.05, 0.55, CU.z], [CU.x + 0.27, 1.7, CU.z + 0.85], [CU.x + 0.05, 0.55, CU.z], 44) });
sfx(T_COMO13 + 0.2, 'pop', 0.15);

// ================================================ 14-15 · EL PAGO ================================================
// 14 · "Me los daba Tito." (se sienta de golpe; Tito resbala a sus manos)  "Así que se los devolví todos." (lo levanta a la altura de su cara)
const CA = cuN.anchors.cama, CAMA = { x: CA.x + 0.35, z: CA.z + 0.55 }, SENT = { legL: [-1.5, 0, 0.04], legR: [-1.5, 0, -0.04] };
const sentada = () => 0.52 + lola.dims.dep * 0.5 - lola.dims.leg;
const YS = 0.73;                                                  // altura de la cara de Lola sentada
const SEN = { x: CAMA.x, z: CAMA.z };
const manos = (t, sube = 0) => ({ armL: [-1.05 - sube, 0, -0.32], armR: [-1.05 - sube, 0, 0.32] });
const titoEnManos = (t, o = {}) => { lola.hand('L', _a); lola.hand('R', _b); _a.lerp(_b, 0.5); tito.g.position.set(_a.x, _a.y + 0.02, _a.z + 0.04); tito.g.rotation.set(0, lola.root.rotation.y + PI + (o.gira ?? 0), 0); tito.g.scale.setScalar(o.esc ?? 0.72); tito.anim(t, { mira: o.mira ?? [0.4, 0], ...(o.an || {}) }); };
const lolaSentada = (t, cara0, extra = {}) => { put(lola, SEN.x, SEN.z, 0.1, sentada()); lola.setFace(cara0); lola.pose({ ...ANIM.idle(t), ...SENT, ...manos(t), head: [0.3, 0, 0], lean: 0.1, ...extra }); };
const encS = (o = {}) => enc(SEN, YS + sentada(), { ...o, d: (o.d ?? 1.8) + 0.45, arriba: o.arriba ?? 0.18, dy: 0.2 });
const T_ASI14 = W(14, 'asi', 'so');
plano({ t: F[14].start, set: cuN, cast: [lola], ver: [tito.g], lt: { sT: 0.9 },
  on(t, u) { lolaSentada(t, u > 0.5 ? 'triste' : 'sorprendida', { ...ANIM.brake(t, F[14].start), head: [0.2, 0, 0] }); }, post(t, u) { titoEnManos(t, { mira: [0.5, 0] }); tito.g.position.y += 0.35 * Math.max(0, 1 - u / 0.35) ** 2; },
  cam: encS({ d: 1.85, yaw: 0.35, lado: 0.2, fov: 44, arriba: 0.1 }) });
sfx(F[14].start + 0.03, 'whoosh', 0.35); sfx(F[14].start + 0.3, 'puff', 0.2);
const levanta = 0.25;
plano({ t: T_ASI14, set: cuN, cast: [lola], ver: [tito.g], lt: { sT: 0.9 },
  on(t, u) { const e = EASE.inOut(lin(u, 0.05, 0.6)); lolaSentada(t, 'feliz', { ...manos(t, levanta * e), head: [0.05, 0, 0] }); }, post(t) { titoEnManos(t, { mira: [-0.1, 0] }); },
  cam: encS({ d: 1.6, yaw: 0.55, lado: 0.15, fov: 42, arriba: 0.1 }) });
// 15 · trío final: TRES SOPLIDOS; con cada huss un número pasa de Lola a Tito (3 -> 0 / 0 -> 3). En el 3.º Tito levanta vuelo y
//      da vueltas arriba de ella; Lola queda sin número (como en el cuadro 0).
const g15 = GS(15);
g15.forEach(g => TR.push({ t0: g - 0.02, t1: g + 0.15, de: 'L' }));
const T_VUELA = g15[2] + 0.12;
const infla = t => 0.72 * (1 + 0.05 * g15.reduce((s, g) => s + (t >= g + 0.1 ? 1 : 0), 0) + 0.06 * g15.reduce((s, g) => s + bell(t, g, g + 0.2), 0));
const titoFinal = t => { if (t < T_VUELA) { titoEnManos(t, { mira: [-0.1, 0], esc: infla(t) }); return; }
  const u = t - T_VUELA, e = EASE.out(clamp(u / 0.6, 0, 1)); lola.hand('L', _a); lola.hand('R', _b); _a.lerp(_b, 0.5); lola.headTop(_b);
  const ang = 2.4 * Math.max(0, u - 0.4);
  tito.g.position.set(lerp(_a.x, _b.x + 0.32 * sin(ang), e), lerp(_a.y + 0.02, _b.y + 0.42 + 0.04 * sin(t * 5), e), lerp(_a.z + 0.04, _b.z + 0.2 * cos(ang), e));
  tito.g.rotation.set(0, lola.root.rotation.y + PI + ang + PI / 2 * e, 0); tito.g.scale.setScalar(infla(t)); tito.anim(t, { vuela: 1, aleteo: 9 }); };
trioHuss(15, { set: cuN, cast: [lola], ver: [tito.g, ...gL], lt: { sV: 1.1, arco: 0.1 } }, [
  encS({ d: 1.5, yaw: 0.3, lado: 0.1, fov: 42, acerca: 0.08, arriba: 0.1 }),
  encS({ d: 1.25, yaw: -0.45, lado: -0.05, fov: 40, acerca: 0.06, arriba: 0.1 }),
  encS({ d: 2.3, yaw: 0.05, lado: 0.05, fov: 46, acerca: 0.2, arriba: -0.15 }),
], (t, j) => { const b = g15.reduce((s, g) => s + bell(t, g - 0.05, g + 0.15), 0), v = sm(t, T_VUELA, T_VUELA + 0.5);
  lolaSentada(t, t > T_VUELA + 0.25 ? 'risa' : b > 0.2 ? 'grito' : 'feliz', { ...manos(t, levanta * (1 - v)), ...(v > 0 ? { armL: [-1.3 + -1.0 * v, 0, -0.32 - 0.5 * v], armR: [-1.3 - 1.0 * v, 0, 0.32 + 0.5 * v] } : {}), head: [0.12 * b - 0.35 * v, 0, 0], lean: 0.1 + 0.06 * b - 0.08 * v }); },
(t, j) => { titoFinal(t); if (t >= g15[0] - 0.03) { const n = cualG(t, g15); globos(t, n, g15); } }, { amp: 0.012, vol: 0.3 });
g15.forEach(g => sfx(g, 'puff', 0.3)); sfx(T_VUELA, 'whoosh', 0.35);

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
E.alDibujar = q => { if (q < T_TRIO1 || q >= F[3].start) return;
  const m = (1 + 0.04 * (q - T_TRIO1)) * (1 + punchHuss(q, g2)); camera.fov = fovMag(camera.fov, m); camera.updateProjectionMatrix();
  const o = temblor(q, g2); if (o) camera.translateX(o * 2 * 2.1 * Math.tan(camera.fov * PI / 360) * 9 / 16); camera.updateMatrixWorld(); };
E.iniciar();
