// inthistown — itt_ultimo (12-dic, LARGO, parte 14): "En este pueblo todos guardan su último huss en un frasco… menos yo." (ES y EN)
// A los diez años cada vecino guarda un huss en un frasco (una nubecita que brilla) para el momento más importante de su vida.
// Nadie lo abrió nunca. Lola los dice todos. La noche de la niebla el cartero se pierde en las lomas: abren los frascos y los husses
// guardados salen viejos y se deshacen; Lola está ronca. Les enseña: no se guarda, se dice. El pueblo lo dice junto (coro desafinado),
// el cartero vuelve siguiendo el sonido; los frascos pasan a ser macetas. Trío final: Lola salta la soga y salta todo el pueblo.
// Un plano por frase; los tríos son tres mini-planos cortados EN los ataques del huss fijo (golpesHuss). Todo sale de los tiempos de la voz.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { plaza, calle, cuadra, panaderia, despacho, bingo, afueras, fachadaVentanas, prepararRender, PROPS } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, hacia, posar, globo, sobre, globoPop, paloma, golpesHuss, inicioTrioHuss, saltitoHuss,
  nubes, textoMundo, veloRecuerdo, mesa, poseTapar } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = {
  es: { pan: 'PANADERÍA', alc: 'ALCALDESA', bingo: 'BINGO', kiosco: 'KIOSCO', ring: '¡rin!',
    et: { pana: 'PAN PERFECTO', alc: 'ALGO GRANDE', cart: 'LA CARTA', abu: 'BINGO', v0: 'MI BODA', v1: 'NO ABRIR', v2: 'ALGÚN DÍA', v3: 'URGENCIAS', v4: 'EL GRANDE', v5: 'POR LAS DUDAS', nene: 'MI VIDA' },
    cosa: ['PLAZA', 'PUENTE', 'BANCO'] },
  en: { pan: 'BAKERY', alc: 'MAYOR', bingo: 'BINGO', kiosco: 'KIOSK', ring: 'ring!',
    et: { pana: 'PERFECT BREAD', alc: 'SOMETHING BIG', cart: 'THE LETTER', abu: 'BINGO', v0: 'MY WEDDING', v1: 'DO NOT OPEN', v2: 'SOMEDAY', v3: 'EMERGENCY', v4: 'THE BIG ONE', v5: 'JUST IN CASE', nene: 'MY LIFE' },
    cosa: ['SQUARE', 'BRIDGE', 'BENCH'] } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.1;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const GS = i => golpesHuss(inicioTrioHuss(husses(i)));
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); };
const sin = Math.sin, cos = Math.cos;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _v = new THREE.Vector3();
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const exacta = (i, ps, n = 0) => { const ws = E.palabras(i).filter(w => ps.includes(nrm(w.text))); return ws[n] ? ws[n].start : E.palabra(i, ...ps); };
const W = (i, es, en, nes = 0, nen = nes) => (ES ? exacta(i, [es], nes) : exacta(i, [en], nen)) - 0.06;   // corte justo antes de esa palabra
const mitad = (i, f = 0.5) => F[i].start + f * (F[i].end - F[i].start);
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
const sacude = (t, gs, f = 40, d = 9) => gs.reduce((s, g) => (t >= g ? s + Math.exp(-d * (t - g)) * sin(f * (t - g)) : s), 0);
const hs = (i, q) => { const s = sin(i * 127.1 + q * 311.7) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------ escenarios ------------------------------------------------
const cal = E.set(calle(scene, { seed: 3 }));
const calN = E.set(calle(scene, { seed: 3, noche: true }));
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const plzN = E.set(plaza(scene, { cartel: TX.kiosco, noche: true }));
const cdr = E.set(cuadra(scene, { cartel: TX.pan }));
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const des = E.set(despacho(scene, { cartel: TX.alc }));
const bin = E.set(bingo(scene, { cartel: TX.bingo }));
const afu = E.set(afueras(scene, {}));
const FU = { x: 0, z: -3.6 }, RIM = 0.48, RR = 1.93;                       // fuente de la plaza: centro, alto y radio del borde

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const LOOK_ALC = { h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, gorro: 'sombrero', gorroColor: 0x3a2a55, seed: 3.3 };
const alc = E.actor(makeBlocky(LOOK_ALC));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const pana = E.actor(makeBlocky(LOOKS.panadero));
const cart = E.actor(makeBlocky(LOOKS.cartero));
// el cartero embarrado (55-58): pantalón marrón y manchas de barro
const cartB = E.actor(makeBlocky({ ...LOOKS.cartero, pants: 0x6b4a2e, shoes: 0x4a3322 }));
{ const D = cartB.dims, BARRO = 0x6b4a2e;
  for (const [x, y, w, h] of [[-0.3, 0.25, 0.5, 0.28], [0.25, 0.6, 0.35, 0.22], [0.05, 0.85, 0.3, 0.16]]) cartB.parts.torso.add(rbox(D.torW * w, D.tor * h, 0.012, BARRO, { x: D.torW * x, y: D.tor * y, z: D.dep / 2 + 0.006, r: 0.004, shadow: false }));
  cartB.parts.head.add(rbox(D.hW * 0.22, D.hH * 0.16, 0.01, BARRO, { x: D.hW * 0.22, y: D.hH * 0.3, z: D.hW / 2 + 0.004, r: 0.004, shadow: false })); }
const abu = E.actor(makeBlocky(LOOKS.abuela));
const vec = [1, 2, 3, 5, 6, 8].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
const nene = E.actor(makeBlocky(LOOKS.nene(2)));
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
const ESCALA = new Map([[lola, 1], [nene, 0.8]]);

// ------------------------------------------------ texturas ------------------------------------------------
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const RADIAL = lienzo(128, 128, (x) => { const r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); });
const NUBOSA = lienzo(256, 256, (x) => { for (let i = 0; i < 26; i++) { const cx = 40 + 176 * hs(i, 1), cy = 60 + 140 * hs(i, 2), rr = 30 + 50 * hs(i, 3);
  const r = x.createRadialGradient(cx, cy, 0, cx, cy, rr); r.addColorStop(0, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 256, 256); } });
/** Etiqueta de frasco (papel crema, texto a mano). */
const _et = new Map();
function texEtiqueta(txt) { if (_et.has(txt)) return _et.get(txt);
  const t = lienzo(256, 128, (x, w, h) => { x.fillStyle = '#fff4df'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 14); x.fill(); x.strokeStyle = '#c98a45'; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#3a2a55'; x.textAlign = 'center'; x.textBaseline = 'middle'; const ls = txt.split(' '); const lines = txt.length > 11 && ls.length > 1 ? [ls.slice(0, Math.ceil(ls.length / 2)).join(' '), ls.slice(Math.ceil(ls.length / 2)).join(' ')] : [txt];
    lines.forEach((l, j) => { let px = lines.length > 1 ? 44 : 54; x.font = `800 ${px}px Montserrat, sans-serif`; const ww = x.measureText(l).width; if (ww > 220) { px *= 220 / ww; x.font = `800 ${px}px Montserrat, sans-serif`; }
      x.fillText(l, 128, lines.length > 1 ? 44 + j * 42 : 66); }); });
  _et.set(txt, t); return t; }

// ------------------------------------------------ el frasco ------------------------------------------------
const VIDRIO = new THREE.MeshStandardMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
const NUBEC = new THREE.Color(0xfff2a8), NUBEV = new THREE.Color(0xb3aa98);
/** Frasco de vidrio con una nubecita que brilla adentro. origen = base. userData: tapa, nube, ponerNube(t, o), abrir(k) */
function frasco({ et = null, s = 1, vacio = false, flores = false } = {}) {
  const g = G(), R = 0.07 * s, H = 0.19 * s;
  const v = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.96, H, 22, 1, true), VIDRIO); v.position.y = H / 2; v.renderOrder = 3; g.add(v);
  const fo = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.96, R * 0.96, 0.01 * s, 22), VIDRIO); fo.position.y = 0.005 * s; g.add(fo);
  const cu = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.82, R, 0.03 * s, 22, 1, true), VIDRIO); cu.position.y = H + 0.012 * s; g.add(cu);
  const tapa = G(); tapa.position.y = H + 0.02 * s; g.add(tapa);
  const tm = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.9, R * 0.9, 0.035 * s, 22), toy(0xc9a14a, { emissive: 0x3a2a00, emissiveIntensity: 0.15, roughness: 0.4 })); tm.position.y = 0.0175 * s; tm.castShadow = true; tapa.add(tm);
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; tapa.add(rbox(0.008 * s, 0.03 * s, 0.006 * s, 0xa9822f, { x: cos(a) * R * 0.9, y: 0.0175 * s, z: sin(a) * R * 0.9, ry: -a, shadow: false })); }
  if (et) { const m = new THREE.Mesh(new THREE.PlaneGeometry(R * 1.7, R * 0.85), new THREE.MeshStandardMaterial({ map: texEtiqueta(et), roughness: 0.85 })); m.position.set(0, H * 0.32, R + 0.002); g.add(m); }
  const nube = G(); nube.position.y = H * 0.55; g.add(nube);
  const mats = [];
  for (let i = 0; i < 5; i++) { const mt = new THREE.MeshStandardMaterial({ color: NUBEC, emissive: NUBEC, emissiveIntensity: 0.95, transparent: true, opacity: 0.92, roughness: 0.6 }); mats.push(mt);
    const m = new THREE.Mesh(new THREE.SphereGeometry(R * (0.42 + 0.12 * hs(i, 4)), 14, 10), mt); m.position.set((hs(i, 1) - 0.5) * R * 0.8, (hs(i, 2) - 0.5) * R * 0.6, (hs(i, 3) - 0.5) * R * 0.8); nube.add(m); }
  const hal = new THREE.Sprite(new THREE.SpriteMaterial({ map: RADIAL, color: 0xffe9a0, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); hal.scale.setScalar(R * 5); nube.add(hal);
  nube.visible = !vacio;
  let flor = null;
  if (flores) { flor = G(); g.add(flor); nube.visible = false; tapa.visible = false;
    flor.add(rbox(R * 1.7, 0.04 * s, R * 1.7, 0x6b4428, { y: H * 0.55, r: 0.01, shadow: false }));
    for (let i = 0; i < 3; i++) { const x = (i - 1) * R * 0.55, h = H * (0.75 + 0.35 * hs(i + s * 7, 2)); flor.add(rbox(0.012, h, 0.012, 0x4fae4a, { x, y: H * 0.55 + h / 2, shadow: false }));
      flor.add(rbox(0.06 * s, 0.06 * s, 0.06 * s, [0xff5a7a, 0xffd23a, 0xb96bff, 0xffffff, 0xff8a1f][(i + Math.round(s * 10)) % 5], { x, y: H * 0.55 + h, r: 0.02 * s })); } }
  g.traverse(o => { if (o.isMesh || o.isSprite) o.frustumCulled = false; });
  /** Nubecita: vaivén y brillo. o.vieja (0..1) la pone gris y apagada; o.k = fase */
  g.userData = { tapa, nube, R, H, s,
    anim(t, o = {}) { const q = o.k ?? 0, vj = o.vieja ?? 0; nube.rotation.y = t * 0.9 + q; nube.children.forEach((m, i) => { if (m.isSprite) { m.material.opacity = (0.55 + 0.15 * sin(t * 3 + q)) * (1 - vj); return; }
        m.position.y = (hs(i, 2) - 0.5) * R * 0.6 + 0.012 * s * sin(t * 2.3 + i + q); m.scale.setScalar(1 + 0.08 * sin(t * 3.1 + i * 1.7 + q)); });
      for (const mt of mats) { mt.color.copy(NUBEC).lerp(NUBEV, vj); mt.emissive.copy(NUBEC).lerp(NUBEV, vj); mt.emissiveIntensity = lerp(0.95 + 0.15 * sin(t * 3 + q), 0.05, vj); } },
    abrir(kk) { tapa.position.y = H + 0.02 * s + 0.05 * s * kk; tapa.rotation.y = -kk * 4; tapa.position.x = kk > 0.7 ? (kk - 0.7) * 0.4 * s : 0; } };
  return g;
}
const sinNube = f => { f.userData.nube.visible = false; return f; };
// los frascos de cada vecino (uno por personaje) y sueltos
const ETQ = new Map([[pana, 'pana'], [alc, 'alc'], [cart, 'cart'], [cartB, 'cart'], [abu, 'abu'], [nene, 'nene']]); vec.forEach((c, j) => ETQ.set(c, 'v' + j));
const FR = new Map(); for (const c of [pana, alc, abu, nene, ...vec]) FR.set(c, E.prop(frasco({ et: TX.et[ETQ.get(c)], s: c === nene ? 1 : 1.3 })));
const frCart = E.prop(frasco({ et: TX.et.cart, s: 1.3 }));
const frEstante = E.prop(frasco({ et: TX.et.pana, s: 1.3 }));
const frVitrina = E.prop(frasco({ et: TX.et.alc, s: 1.3 }));
const frLola = E.prop(frasco({ s: 1, vacio: true }));
const frInserto = E.prop(frasco({ et: TX.et.v2, s: 1.3 }));
const frFlores = Array.from({ length: 12 }, (_, i) => E.prop(frasco({ s: 1.25 + 0.15 * hs(i, 9), flores: true })));
const todosFr = [...FR.values(), frCart, frEstante, frVitrina, frLola, frInserto];
const reiniciarFr = () => { for (const f of todosFr) { f.userData.abrir(0); f.userData.o = {}; f.userData.nube.visible = f !== frLola; f.userData.nube.position.set(0, f.userData.H * 0.55, 0); f.userData.nube.scale.setScalar(1); f.scale.setScalar(1); } };
/** Frasco en las dos manos, contra el pecho. */
function frascoPecho(f, c) { c.hand('L', _a); c.hand('R', _b); _a.lerp(_b, 0.5); const yaw = c.root.rotation.y; f.position.set(_a.x + sin(yaw) * 0.03, _a.y - f.userData.H * 0.45, _a.z + cos(yaw) * 0.03); f.rotation.set(0, yaw, 0); }
/** Frasco en una mano (lado), colgando del puño. */
function frascoMano(f, c, lado = 'L', { adelante = 0.04, baja = 0.55 } = {}) { c.hand(lado, _a); const yaw = c.root.rotation.y; f.position.set(_a.x + sin(yaw) * adelante, _a.y - f.userData.H * baja, _a.z + cos(yaw) * adelante); f.rotation.set(0, yaw, 0); }
const pecho = (k2 = 1) => ({ armL: [-1.05 * k2, 0, -0.32 * k2], armR: [-1.05 * k2, 0, 0.32 * k2] });

// ------------------------------------------------ utilería ------------------------------------------------
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const susurro = E.prop(globo('huss', { cola: -1, alto: 0.16, italica: true, color: '#6a6f80' }));
const huDebil = E.prop(globo(ES ? 'ju…' : 'hu…', { cola: 1, alto: 0.15, italica: true, color: '#8a8478' }));
const ringT = [0, 1].map(() => { const m = E.prop(textoMundo(TX.ring, { color: '#fff4c8', borde: '#3a4258', alto: 0.55 }));
 m.material.fog = false; m.renderOrder = 12; return m; });
const H = nubes(scene, 60, 0xd8d2c4);                                       // polvo de pisotones
const sepia = E.prop(veloRecuerdo({ sepia: 'rgba(255,170,90,0.24)', borde: 'rgba(90,46,14,0.8)' }));
// la soga (como itt_contados): un tubo entre las dos manos de Lola
const soga = G(); const sogaM = new THREE.Mesh(new THREE.BufferGeometry(), toy(0xff5a7a)); sogaM.castShadow = true; sogaM.frustumCulled = false; soga.add(sogaM);
const mangos = [0, 1].map(() => { const m = rbox(0.045, 0.12, 0.045, 0x3fa7d6, { r: 0.015 }); soga.add(m); return m; });
E.prop(soga);
const NP = 25, _pts = Array.from({ length: NP }, () => new THREE.Vector3());
function sogaEn(c, ph, colgada = 0) {
  c.hand('L', _a); c.hand('R', _b); const yaw = c.root.rotation.y, fx = sin(yaw), fz = cos(yaw), y0 = c.root.position.y;
  for (let s = 0; s < NP; s++) { const q = s / (NP - 1), w = Math.pow(sin(PI * q), 0.75), p = _pts[s].copy(_a).lerp(_b, q);
    const rd = Math.max(0.05, p.y - y0 - 0.015), r = lerp(rd, 1.0, (1 - cos(ph)) / 2);
    p.x += w * fx * sin(ph) * r * 0.9; p.y += -w * cos(ph) * r; p.z += w * fz * sin(ph) * r * 0.9;
    if (colgada > 0) { const h = _c.copy(_a).add(_v.copy(_b).sub(_a).multiplyScalar(0.12 * q)); h.y -= (h.y - y0 - 0.02) * Math.pow(sin(PI * q), 0.6); h.x += 0.12 * fx * sin(PI * q); h.z += 0.12 * fz * sin(PI * q); p.lerp(h, colgada); } }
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
const brazosSoga = (g = 1) => ({ armL: [-0.42 * g, 0, 0.34 * g], armR: [-0.42 * g, 0, -0.34 * g] });
const sogaCuelga = () => sogaEn(lola, 0, 1);
// torta, gorritos de cumpleaños, mesa del recuerdo
const torta = G(); { torta.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 24), toy(0xff8fb1))); torta.children[0].position.y = 0.07; torta.add(new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.03, 24), toy(0xffffff))); torta.children[1].position.y = 0.14;
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; torta.add(rbox(0.012, 0.06, 0.012, [0x3fa7d6, 0xffd23a, 0xff5a7a][i % 3], { x: cos(a) * 0.14, y: 0.185, z: sin(a) * 0.14, shadow: false }));
    torta.add(rbox(0.012, 0.02, 0.012, toy(0xffb02e, { emissive: 0xffb02e, emissiveIntensity: 1.2 }), { x: cos(a) * 0.14, y: 0.225, z: sin(a) * 0.14, shadow: false })); } }
E.prop(torta);
function gorritoDe(col = 0x3fa7d6) { const g = G(); const m = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 14), toy(col)); m.position.y = 0.1; m.castShadow = true; g.add(m);
  for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.06 - i * 0.022, 0.008, 6, 16), toy(0xffd23a)); b.rotation.x = PI / 2; b.position.y = 0.045 + i * 0.065; g.add(b); }
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), toy(0xffffff)); p.position.y = 0.205; g.add(p); return g; }
const gorL = E.prop(gorritoDe(0xff5a7a)), gorN = E.prop(gorritoDe(0x3fa7d6));
const mesaR = mesa({ w: 1.1, d: 0.6, h: 0.5, color: 0xffffff, patas: 0xf4d9a8, harina: false }); E.prop(mesaR.grupo || mesaR);
const MESA_G = mesaR.grupo || mesaR;
// cinta de inauguración y tijera
function cintaDe(w = 1.3) { const g = G(); for (const s of [-1, 1]) { g.add(rbox(0.06, 0.95, 0.06, 0xffd23a, { x: s * w / 2, y: 0.475, r: 0.02 })); g.add(rbox(0.14, 0.04, 0.14, 0x3a2a55, { x: s * w / 2, y: 0.02, r: 0.02 })); }
  const mitades = [-1, 1].map(s => { const p = G(); p.position.set(s * w / 2, 0.85, 0); g.add(p); p.add(rbox(w / 2, 0.08, 0.012, 0xe63946, { x: -s * w / 4, r: 0.004 })); return p; });
  const moño = G(); moño.position.set(0, 0.85, 0.02); g.add(moño); for (const s of [-1, 1]) moño.add(rbox(0.12, 0.1, 0.02, 0xe63946, { x: s * 0.07, rz: s * 0.4, r: 0.02 }));
  g.userData.cortar = kk => { mitades.forEach((p, j) => { p.rotation.z = (j ? -1 : 1) * 1.35 * EASE.out(kk); }); moño.visible = kk < 0.05; }; return g; }
const cintas = [0, 1, 2].map(() => E.prop(cintaDe()));
const tijera = G(); { for (const s of [-1, 1]) { tijera.add(rbox(0.018, 0.16, 0.006, 0xd4d8e0, { y: 0.08, rz: s * 0.12, r: 0.003, shadow: false })); const a = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 6, 12), toy(0xe63946)); a.position.set(s * 0.025, -0.02, 0); tijera.add(a); } }
E.prop(tijera);
// placa con lo que inaugura (plaza / puente / banco)
const placa = i => { const t = lienzo(256, 96, (x, w, h) => { x.fillStyle = '#ffc145'; x.beginPath(); x.roundRect(3, 3, w - 6, h - 6, 12); x.fill(); x.strokeStyle = '#3a2a55'; x.lineWidth = 6; x.stroke();
  x.fillStyle = '#3a2a55'; x.textAlign = 'center'; x.textBaseline = 'middle'; let px = 58; x.font = `800 ${px}px Montserrat, sans-serif`; const ww = x.measureText(TX.cosa[i]).width; if (ww > 220) { px *= 220 / ww; x.font = `800 ${px}px Montserrat, sans-serif`; } x.fillText(TX.cosa[i], 128, 52); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.225), new THREE.MeshBasicMaterial({ map: t, transparent: true })); return m; };
const placas = [0, 1, 2].map(i => { const p = placa(i); cintas[i].add(p); p.position.set(0, 1.12, 0); return p; });
// puente (afueras): arroyo y puente de madera
const PU = { x: -5.5, z: 6.0 };
const puente = G(); { puente.add(rbox(14, 0.03, 1.1, toy(0x58c4f5, { emissive: 0x2a9fe0, emissiveIntensity: 0.25, roughness: 0.2 }), { y: 0.0, shadow: false }));
  for (let i = 0; i < 11; i++) { const u = i / 10, x = 0, z = -0.95 + 1.9 * u, y = 0.05 + 0.32 * sin(PI * u); puente.add(rbox(1.2, 0.06, 0.18, 0xb9783f, { x, y, z, rx: -cos(PI * u) * 0.5, r: 0.015 })); }
  for (const s of [-1, 1]) for (let i = 0; i <= 4; i++) { const u = i / 4, z = -0.95 + 1.9 * u, y = 0.05 + 0.32 * sin(PI * u); puente.add(rbox(0.05, 0.5, 0.05, 0x8a5a33, { x: s * 0.58, y: y + 0.25, z, r: 0.015 })); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u0 = i / 4, u1 = (i + 1) / 4, z0 = -0.95 + 1.9 * u0, z1 = -0.95 + 1.9 * u1, y0 = 0.55 + 0.32 * sin(PI * u0), y1 = 0.55 + 0.32 * sin(PI * u1);
    puente.add(rbox(0.05, 0.05, Math.hypot(z1 - z0, y1 - y0) + 0.04, 0xb9783f, { x: s * 0.58, y: (y0 + y1) / 2, z: (z0 + z1) / 2, rx: -Math.atan2(y1 - y0, z1 - z0), r: 0.015 })); }
  puente.rotation.y = PI / 2; puente.position.set(PU.x, 0, PU.z); }
E.prop(puente);
// panadería: frasco en el estante alto, vajilla buena con polvo, telaraña; tira de panes
const EST = { x: 3.2, y: 1.9, z: -1.5 };                                    // estante alto propio, en la pared derecha de la panadería
const estante = G(); estante.add(rbox(0.36, 0.04, 1.3, 0xb9783f, { y: -0.02, r: 0.01 })); for (const dz of [-0.5, 0.5]) estante.add(rbox(0.04, 0.22, 0.04, 0x8a5a33, { x: 0.14, y: -0.13, z: dz, r: 0.01 }));
estante.position.set(EST.x + 0.02, EST.y, EST.z + 0.2); E.prop(estante);
const vajilla = G(); { for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.016, 24), toy(0xfdfbf6)); p.position.y = 0.008 + i * 0.019; p.castShadow = true; vajilla.add(p);
    const b = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.004, 4, 28), toy(0x3f6fd0)); b.rotation.x = PI / 2; b.position.y = 0.017 + i * 0.019; vajilla.add(b); }
  vajilla.add(rbox(0.2, 0.006, 0.2, toy(0xb8b0a0, { transparent: true, opacity: 0.75 }), { y: 0.12, r: 0.003, shadow: false }));
  for (let i = 0; i < 2; i++) { const tz = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.07, 16), toy(0xfdfbf6)); tz.position.set(0.2 + i * 0.12, 0.035, 0.02); vajilla.add(tz); } }
vajilla.position.set(EST.x + 0.02, EST.y, EST.z + 0.45); vajilla.rotation.y = -PI / 2; E.prop(vajilla);
const polvoEst = G(); for (let i = 0; i < 26; i++) polvoEst.add(rbox(0.012, 0.004, 0.012, toy(0xd8d0bf, { transparent: true, opacity: 0.8 }), { x: (hs(i, 1) - 0.5) * 0.9, y: 0.002, z: (hs(i, 2) - 0.5) * 0.25, shadow: false }));
polvoEst.position.set(EST.x, EST.y, EST.z + 0.2); polvoEst.rotation.y = PI / 2; E.prop(polvoEst);
const telar = G(); { const m = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }); const pts = [];
  for (let a = 0; a < 6; a++) { const an = a / 6 * PI / 2; pts.push(new THREE.Vector3(0, 0, 0), new THREE.Vector3(cos(an) * 0.22, -sin(an) * 0.22, 0)); }
  for (let r = 1; r <= 4; r++) for (let a = 0; a < 5; a++) { const a0 = a / 6 * PI / 2, a1 = (a + 1) / 6 * PI / 2, rr = r * 0.05; pts.push(new THREE.Vector3(cos(a0) * rr, -sin(a0) * rr, 0), new THREE.Vector3(cos(a1) * rr, -sin(a1) * rr, 0)); }
  telar.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), m)); telar.position.set(EST.x + 0.18, EST.y + 0.36, EST.z - 0.4); telar.rotation.y = -PI / 2; }
E.prop(telar);
const hogazaDe = (c = 0xc98a45, tuerta = 0) => { const g = G(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), toy(c)); m.scale.set(1.35, 0.62, 0.9); m.rotation.z = tuerta; m.castShadow = true; g.add(m);
  for (let i = -1; i <= 1; i++) g.add(rbox(0.018, 0.01, 0.15, 0xf6ddb0, { x: i * 0.075, y: 0.075 - Math.abs(tuerta) * 0.05 * i, ry: 0.4, shadow: false })); return g; };
const panes = [0, 1, 2, 3, 4].map(i => E.prop(hogazaDe([0xd9a05b, 0xc98a45, 0xe3b877, 0xb87a3d, 0xd09050][i])));
const panTuerto = E.prop(hogazaDe(0xb87a3d, 0.35));
const mordida = E.prop(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), toy(0xf6ddb0)));
const MOS = { x: 1.45, y: 0.79, z: -0.67 };                                   // tope del mostrador de la panadería
// despacho: vitrina con candado
const VT = { x: -1.3, z: -1.75 };
const vitrina = G(); { vitrina.add(rbox(0.5, 0.9, 0.5, 0x9a5f48, { y: 0.45, r: 0.02 })); vitrina.add(rbox(0.56, 0.05, 0.56, 0xb9783f, { y: 0.92, r: 0.015 }));
  vitrina.add(rbox(0.46, 0.46, 0.46, toy(0xdff6ff, { transparent: true, opacity: 0.22, roughness: 0.05 }), { y: 1.18, r: 0.01, shadow: false }));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) vitrina.add(rbox(0.025, 0.47, 0.025, 0xffc145, { x: sx * 0.23, y: 1.18, z: sz * 0.23, r: 0.006 }));
  vitrina.add(rbox(0.5, 0.03, 0.5, 0xffc145, { y: 1.42, r: 0.01 }));
  const can = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 14, PI), toy(0xcfcfd6)); can.position.set(0.0, 1.06, 0.255); vitrina.add(can); vitrina.add(rbox(0.07, 0.07, 0.03, 0xffc145, { y: 1.02, z: 0.26, r: 0.01 }));
  vitrina.position.set(VT.x, 0, VT.z); }
E.prop(vitrina);
// bici del cartero (rayos que giran), pañuelo para atar el frasco y faro
const biciG = E.prop(G()); const rayos = []; const biciK = G(); biciG.add(biciK);
{ PROPS.bici(biciK, 0, 0, 0xe63946, PI / 2, 0); for (const s of [-1, 1]) { const r = G(); r.position.set(s * 0.48, 0.34, 0); for (let i = 0; i < 3; i++) r.add(rbox(0.02, 0.56, 0.02, 0xcfcfd6, { rz: i * PI / 3, shadow: false })); biciK.add(r); rayos.push(r); } }
const MANU = new THREE.Vector3(0.54, 0.80, 0);                              // manubrio (local de la bici)
const faro = new THREE.Sprite(new THREE.SpriteMaterial({ map: RADIAL, color: 0xfff0b0, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
faro.scale.setScalar(0.9); faro.position.set(0.56, 0.72, 0); biciG.add(faro); faro.visible = false;
const pañuelo = G(); pañuelo.add(rbox(0.2, 0.05, 0.2, 0xe63946, { r: 0.02 })); pañuelo.add(rbox(0.06, 0.1, 0.03, 0xe63946, { x: 0.1, y: -0.05, z: 0.08, rz: 0.4, r: 0.01 }));
E.prop(pañuelo);
/** Frasco atado al manubrio (pañuelo en el cuello). */
const frascoManubrio = () => { biciG.updateMatrixWorld(true); _a.copy(MANU).applyMatrix4(biciG.matrixWorld); frCart.position.set(_a.x, _a.y + 0.08, _a.z); frCart.rotation.set(0, biciG.rotation.y + PI / 2, 0);
  pañuelo.position.set(_a.x, _a.y + 0.3, _a.z); pañuelo.rotation.set(0, biciG.rotation.y, 0); };
const ZB = 1.95;
function ciclista(x, t, { dir = 1, z = ZB, cara = 'neutral', frena = 0, c = cart } = {}) {
  biciG.position.set(x, 0, z); biciG.rotation.set(0, dir > 0 ? 0 : PI, frena * 0.06); rayos.forEach(r => { r.rotation.z = -dir * x / 0.3; });
  const ph = x / 0.9; put(c, x - 0.08 * dir, z, dir > 0 ? PI / 2 : -PI / 2, 0.3); c.setFace(cara);
  c.pose({ armR: [-1.25, 0, -0.05], armL: [-1.25, 0, 0.05], legL: [-0.6 + 0.45 * sin(ph * 2 * PI), 0, 0.05], legR: [-0.6 - 0.45 * sin(ph * 2 * PI), 0, -0.05], head: [0.05, 0.25 * dir, 0], lean: 0.12 - 0.15 * frena, snap: true }); }
// sobres (el cartero los revisa) y cartas sin repartir en el buzón
const sobreDe = (c = 0xfff4df) => { const g = G(); g.add(rbox(0.2, 0.13, 0.006, c, { r: 0.002 })); for (const s of [-1, 1]) g.add(rbox(0.12, 0.004, 0.002, 0xe2cfa8, { x: s * 0.05, y: 0.02, z: 0.004, rz: s * 0.5, shadow: false })); return g; };
const sobres = [0, 1, 2].map(i => E.prop(sobreDe([0xfff4df, 0xe8f3ff, 0xffe8ee][i])));
const BUZ = cal.group.children.filter(o => o.isGroup && Math.abs(o.scale.x - 0.8) < 1e-6 && Math.abs(o.position.z + 0.82) < 0.05).map(o => ({ x: o.position.x, z: o.position.z })).sort((a, b) => a.x - b.x);
const buzonCerca = x => BUZ.reduce((m, b) => (Math.abs(b.x - x) < Math.abs(m.x - x) ? b : m), BUZ[0] || { x, z: -0.82 });
const BZ = buzonCerca(-1.5);
const cartasBuz = G(); for (let i = 0; i < 6; i++) cartasBuz.add(rbox(0.18, 0.006, 0.12, [0xfff4df, 0xe8f3ff, 0xffe8ee][i % 3], { x: (hs(i, 1) - 0.5) * 0.12, y: 0.04 * i, z: 0.05 * hs(i, 2), rx: 0.5 + 0.3 * hs(i, 3), rz: (hs(i, 4) - 0.5) * 0.6, shadow: false }));
E.prop(cartasBuz);
const cartasPiso = G(); for (let i = 0; i < 5; i++) cartasPiso.add(rbox(0.18, 0.006, 0.12, [0xfff4df, 0xe8f3ff, 0xffe8ee][i % 3], { x: (hs(i, 5) - 0.5) * 0.7, y: 0.004, z: (hs(i, 6) - 0.5) * 0.5, ry: hs(i, 7) * 3, shadow: false }));
E.prop(cartasPiso);
// faroles de mano (la noche de la niebla)
const halo = (col = 0xffe2a0, s = 0.6, op = 0.8) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: RADIAL, color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.scale.setScalar(s); sp.frustumCulled = false; return sp; };
function farolito() { const g = G(); g.add(rbox(0.1, 0.02, 0.1, 0x3a3f52, { y: 0.16, r: 0.01 })); g.add(rbox(0.12, 0.02, 0.12, 0x3a3f52, { y: 0.0, r: 0.01 }));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(rbox(0.012, 0.16, 0.012, 0x3a3f52, { x: sx * 0.05, y: 0.08, z: sz * 0.05, shadow: false }));
  g.add(rbox(0.07, 0.11, 0.07, toy(0xffd27a, { emissive: 0xffc04a, emissiveIntensity: 1.4 }), { y: 0.08, r: 0.02, shadow: false }));
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.006, 5, 12, PI), toy(0x3a3f52)); asa.position.y = 0.17; g.add(asa); const h = halo(0xffc870, 0.55, 0.75); h.position.y = 0.08; g.add(h); return g; }
const farolitos = [0, 1, 2, 3].map(() => E.prop(farolito()));
const farolMano = (f, c, lado = 'R') => { c.hand(lado, _a); f.position.set(_a.x, _a.y - 0.19, _a.z); f.rotation.set(0, c.root.rotation.y, 0); };
// halos de los faroles de la plaza y de la calle (manchas de luz en la niebla)
const HALOS = G(); E.prop(HALOS);
const FARP = [[-7.2, 2.2], [7.2, 2.2], [8.6, -6.5], [0, -11.2], [-8.6, -6.5]].map(([x, z]) => { const ry = Math.atan2(-x, -3 - z); return [x + sin(ry) * 0.78, 3.42, z + cos(ry) * 0.78]; });
const FARC = [-18, -11.5, -5.2, 4.6, 14, 22].map(x => [x, 3.42, 1.73]);
const halosP = FARP.map(p => { const h = halo(0xffdc9a, 2.6, 0.7); h.position.set(...p); HALOS.add(h); return h; });
const halosC = FARC.map(p => { const h = halo(0xffdc9a, 2.6, 0.7); h.position.set(...p); HALOS.add(h); return h; });
// la niebla: color de fondo, Fog propia y bruma (manchas grandes que flotan)
const FOGC = 0x8f99ae, FOG = new THREE.Fog(FOGC, 2, 14), FOGBG = new THREE.Color(FOGC);
const BRUMA = G(); E.prop(BRUMA);
const brumas = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: NUBOSA, color: 0xc9d0de, transparent: true, opacity: 0.3, depthWrite: false }));
  m.renderOrder = 6; m.frustumCulled = false; BRUMA.add(m); return { m, a: hs(i, 11) * PI * 2, r: 1.2 + 7 * hs(i, 12), y: 0.4 + 2.4 * hs(i, 13), s: 2.4 + 2.6 * hs(i, 14), v: 0.3 + 0.35 * hs(i, 15) }; });
function nieblaPost(t, n) {
  const c = n.centro || LC, dens = typeof n.dens === 'function' ? n.dens(t) : (n.dens ?? 1);
  for (const b of brumas) { const x = c.x + cos(b.a) * b.r + ((t * b.v + b.r * 3) % 6) - 3, z = c.z + sin(b.a) * b.r; b.m.position.set(x, b.y, z); b.m.quaternion.copy(camera.quaternion);
    b.m.scale.setScalar(b.s); const dcam = b.m.position.distanceTo(camera.position); b.m.material.opacity = 0.32 * dens * clamp((dcam - 0.8) / 1.6, 0, 1); }
  const hs2 = n.halos === 'calle' ? halosC : n.halos === 'plaza' ? halosP : []; HALOS.children.forEach(h => { h.visible = hs2.includes(h); });
  for (const h of hs2) { const d = h.position.distanceTo(camera.position); h.material.opacity = 0.75 * Math.exp(-d / 16) * (n.luz ?? 1); h.scale.setScalar(2.2 + d * 0.08); }
}
// anillos de sonido (coro): toros que se agrandan desde el centro de la plaza y abren la niebla
const ANI = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 6, 64), new THREE.MeshBasicMaterial({ color: 0xfff1c0, transparent: true, opacity: 0.8, depthWrite: false }));
  m.rotation.x = PI / 2; m.frustumCulled = false; E.prop(m); return m; });
const anillos = [];
const lanzarAnillo = (t0, p, o = {}) => anillos.push({ t0, p, dur: o.dur ?? 1.4, R: o.R ?? 7, y: o.y ?? 1.2, f: o.f ?? 1 });
function anillosUpdate(t) { let j = 0; for (const a of anillos) { const u = (t - a.t0) / a.dur; if (u <= 0 || u >= 1 || j >= ANI.length) continue; const m = ANI[j++]; m.visible = true;
    const r = 0.3 + a.R * EASE.out(u); m.scale.set(r, r, 1 + 2 * u); m.position.set(a.p.x, a.y + 0.4 * u, a.p.z); m.material.opacity = 0.75 * a.f * (1 - u) ** 1.3; }
  for (; j < ANI.length; j++) ANI[j].visible = false; }
// polvo que cae (los husses viejos se deshacen)
const NPV = 60; const polvoI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, 0.018, 0.018), toy(0xb3aa98, { transparent: true, opacity: 0.9 }), NPV); polvoI.frustumCulled = false; E.prop(polvoI);
const _o = new THREE.Object3D(); const polvos = [];
const lanzarPolvo = (t0, p, o = {}) => polvos.push({ t0, p: p.clone ? p.clone() : new THREE.Vector3(...p), n: o.n ?? 24, r: o.r ?? 0.1, dur: o.dur ?? 1.4 });
function polvoUpdate(t) { let j = 0; for (const q of polvos) { const s = t - q.t0; if (s <= 0 || s >= q.dur) continue;
    for (let i = 0; i < q.n && j < NPV; i++) { const a = hs(i, 21) * PI * 2, v = 0.15 + 0.25 * hs(i, 22); _o.position.set(q.p.x + cos(a) * q.r * hs(i, 23) + cos(a) * v * s * 0.3, q.p.y - (0.05 + 0.25 * hs(i, 24)) * s - 0.35 * s * s, q.p.z + sin(a) * q.r * hs(i, 23) + sin(a) * v * s * 0.3);
      _o.rotation.set(s * 3 + i, s * 2, 0); _o.scale.setScalar(Math.max(0.01, 1 - s / q.dur)); _o.updateMatrix(); polvoI.setMatrixAt(j++, _o.matrix); } }
  polvoI.count = j; polvoI.instanceMatrix.needsUpdate = true; }
// la pared de niebla que avanza (afueras) y la que traga la calle
const PARED = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: NUBOSA, color: 0xffffff, transparent: true, opacity: 1, depthWrite: false, fog: false })); m.frustumCulled = false; m.renderOrder = 5; E.prop(m); return m; });
function paredEn(t, z, { ancho = 70, alto = 14, x0 = 0, op = 1 } = {}) { PARED.forEach((m, i) => { const fila = i % 2; m.position.set(x0 + ((i >> 1) - 2) * ancho / 5 + 3 * sin(t * 0.3 + i), alto * (0.25 + 0.2 * fila), z + 1.5 * hs(i, 4) - fila); m.scale.set(ancho / 2.6, alto * 1.2, 1); m.quaternion.copy(camera.quaternion); m.material.opacity = op; }); }


// ------------------------------------------------ planos: envoltorio ------------------------------------------------
/** d.niebla: { near, far(t)|n, dens, centro, halos: 'plaza'|'calle', luz };  d.fr: [[frasco, fn(t, u)]] ; d.sepia */
const plano = d => {
  const on = d.on, post = d.post; if (typeof d.cam === 'function') d.camPost = true;
  d.ver = [...(d.ver || []), ...(d.niebla ? [BRUMA, HALOS] : []), ...(d.sepia ? [sepia] : [])];
  d.on = (t, u, kk, dd) => { for (const [c, s] of ESCALA) c.root.scale.setScalar(s); reiniciarFr(); faro.visible = false;
    if (d.niebla) { const n = d.niebla; scene.fog = FOG; scene.background = FOGBG; FOG.near = n.near ?? 2; FOG.far = typeof n.far === 'function' ? n.far(t) : (n.far ?? 14); }
    if (on) on(t, u, kk, dd); };
  d.post = (t, u, kk, dd) => { if (post) post(t, u, kk, dd); for (const f of todosFr) if (f.visible) f.userData.anim(t, f.userData.o || {});
    H.update(t); anillosUpdate(t); polvoUpdate(t); if (d.niebla) nieblaPost(t, d.niebla); if (d.sepia) sepia.poner(camera, 1); };
  return E.plano(d);
};
const V0 = new THREE.Vector3();
/** Cámara que encuadra una cara a la altura yC (la cara en el tercio de arriba, el subtítulo cae en el pecho). */
function enc(p, yC, { d = 1.8, yaw = 0, lado = 0, fov = 40, acerca = 0.14, dy = 0.05, arriba = 0.42 } = {}) {
  const hh = d * Math.tan(fov * PI / 360), look = yC - arriba * hh;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, yC + dy, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, look, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, look + 0.005, p.z], fov }];
}
const cam2 = (a, la, b, lb, fov = 44, fov2 = fov) => [{ pos: a, look: la, fov }, { pos: b, look: lb, fov: fov2 }];
const YL = 0.92, YA = 1.12;                                       // altura de la cara de Lola y de un adulto
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
  const Gs = husses(i), gs = golpesHuss(inicioTrioHuss(Gs));
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.3); });
  cams.forEach((cam, j) => plano({ ...base, t: gs[j], cam, golpes: [[gs[j], amp]], on: (t, u, kk) => on(t, j, u, kk), post: post ? (t, u, kk) => post(t, j, u, kk) : undefined }));
  return gs;
}
const globos = (t, j, gs, c = lola, o = {}) => { gL.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(gL[j], c, t, gs[j] - 0.03, Infinity, { sube: 0.1, lado: j === 1 ? -0.18 : 0.14, s: 0.8 + 0.05 * j, ...o }); };
/** Inserto: el objeto delante de la cámara, mirándola. */
function inserto(o, dist = 0.42, px = 0, py = 0, rz = 0) { camera.updateMatrixWorld(); _a.set(px, py, -dist).applyMatrix4(camera.matrixWorld); o.position.copy(_a); o.quaternion.copy(camera.quaternion); if (rz) o.rotateZ(rz); }

// ================================================ LUGARES ================================================
// calle (gancho): la fila de vecinos con su frasco contra el pecho, Lola adelante
const GL = [[abu, -1.5, -0.3, 0.25], [vec[0], -0.8, 0.1, 0.15], [pana, -0.05, -0.4, 0.05], [vec[1], 0.75, 0.12, -0.1], [alc, 1.5, -0.35, -0.2], [vec[2], 2.2, 0.05, -0.3]];

const GLC = GL.map(g => g[0]);
const filaG = (t, f = 'neutral', extra = () => ({}), yawExtra = () => 0) => GL.forEach(([c, x, z, yaw], j) => { put(c, x, z, yaw + yawExtra(j)); c.setFace(typeof f === 'function' ? f(j) : f);
  c.pose({ ...ANIM.idle(t, j * 1.3), ...pecho(), head: [0.12, 0.08 * sin(t * 0.7 + j), 0.03 * sin(t + j)], ...extra(j) }); });
const filaFr = () => GL.forEach(([c]) => frascoPecho(FR.get(c), c));
const GLF = GLC.map(c => FR.get(c));
const LCa = { x: 1.0, z: 0.75 };
// plaza de día: Lola y la fuente
const LZ = { x: -3.4, z: 2.4 };
const lolaPlaza = (t, cara0 = 'picara', extra = {}, p = LZ, yaw = 0) => { put(lola, p.x, p.z, yaw); lola.setFace(cara0); lola.pose(lolaIdle(t, extra)); };
// mesa del cumpleaños (recuerdo), en la plaza de día
const BT = { x: 2.3, z: 1.7 }, HM = 0.5;
const ponerMesa = (dx = 0.25) => { MESA_G.position.set(BT.x, 0, BT.z); MESA_G.rotation.set(0, 0, 0); torta.position.set(BT.x + dx, HM + 0.02, BT.z - 0.05); };
// la plaza de noche con niebla: el pueblo en ronda alrededor de Lola (centro LC); la fuente detrás
const LC = { x: 0, z: -0.15 };
const RONDA = [[pana, -1.25, -0.55], [alc, 1.25, -0.6], [abu, -1.65, 0.35], [vec[0], 1.7, 0.3], [vec[1], -0.65, -1.05], [vec[2], 0.7, -1.1], [vec[3], -2.25, -0.35], [vec[4], 2.3, -0.4], [vec[5], 0.02, -1.3]];
const RON = RONDA.map(r => r[0]);
const posR = c => { const r = RONDA.find(q => q[0] === c); return { x: LC.x + r[1], z: LC.z + r[2] }; };
const ronda = (t, f = 'neutral', pose = () => ({}), quien = RON, mira = LC) => RONDA.forEach(([c], j) => { if (!quien.includes(c)) return; const p = posR(c); put(c, p.x, p.z, hacia(p, mira) + 0.15 * sin(j * 2.1));
  c.setFace(typeof f === 'function' ? f(j) : f); c.pose({ ...ANIM.idle(t, j * 1.3), head: [0.05, 0.06 * sin(t + j), 0], ...pose(j) }); });
const FAROL_DE = [abu, vec[1], vec[4], pana];
const conFrascoR = (quien = RON) => RONDA.forEach(([c]) => { if (!quien.includes(c)) return; const f = FR.get(c); f.visible = true; frascoMano(f, c, 'L'); });
const farolesR = (quien = RON) => FAROL_DE.forEach((c, i) => { const f = farolitos[i]; f.visible = quien.includes(c); if (f.visible) farolMano(f, c, 'R'); });
const NIEB = { near: 2.6, far: 13, dens: 1, centro: LC, halos: 'plaza' };
const lolaC = (t, cara0, extra = {}, yaw = 0) => { put(lola, LC.x, LC.z, yaw); lola.setFace(cara0); lola.pose(lolaIdle(t, extra)); };
const tito_hombro = (t, o = {}) => { posar(tito, lola, 'hombroL', { giro: 0.2 }); tito.g.scale.setScalar(0.72); tito.anim(t, { mira: o.mira ?? [0.1, 0.3], ...(o.an || {}) }); };
const frRonda = RON.map(c => FR.get(c));
const verR = [...frRonda, ...farolitos, tito.g, soga];

// ================================================ 0-2 · EL GANCHO ================================================
// INTRO (13-dic, FORMULA_PRIMEROS_4S.md): cortes SECOS al empezar una palabra; cámara siempre empujando.
//   P1 0 → "guardan/keeps"−0,05: AÉREO 3/4 en picado de la calle: la fila de vecinos, cada uno con su frasco brillando; Lola adelante, sin frasco;
//      dron hacia adelante: escala +40 % en 0,30 s (ease-out cúbico) y después +6 %/s; roll 0.
//   P2 → "menos/except"−0,05: el frasco de la abuela de cerca; push, roll 5° (el único inclinado).
//   P3 → frase 1: Lola adelante de la fila, manos vacías, A CÁMARA; push 10 %/s, roll 0.
//   1 "Yo los digo todos." igual que antes (con push). Trío: UN plano (sin los 3 mini-planos), zoom-punch + temblor en cada huss (E.alDibujar).
const fovMag = (fov, m) => 2 * Math.atan(Math.tan(fov * PI / 360) / m) * 360 / PI;
const push = (c0, rate) => (t, u) => { const c = c0[0]; return { pos: c.pos, look: c.look, fov: fovMag(c.fov ?? 38, 1 + rate * Math.max(0, u)), roll: c.roll || 0 }; };
const T_FR0 = W(0, 'guardan', 'keeps') - 0.05, T_MENOS = W(0, 'menos', 'except') - 0.05;
// P1 · aéreo de la calle
plano({ t: 0, set: cal, cast: [lola, ...GLC], ver: GLF, zoom: 1,
  on(t) { filaG(t, j => (j % 2 ? 'feliz' : 'neutral')); put(lola, LCa.x, LCa.z, 0); lola.setFace('neutral'); lola.pose(lolaIdle(t, { head: [0.02, 0.3, 0] })); }, post() { filaFr(); },
  cam: (t, u) => { const q = clamp(u / 0.3, 0, 1), m = 1 + 0.4 * (1 - (1 - q) ** 3) + 0.06 * Math.max(0, u - 0.3), a = 0.15 + 0.04 * u, R = 4.3 - 0.25 * u, h = 3.5 - 0.2 * u;
    const cx = 0.4, cz = 0.2; return { pos: [cx + sin(a) * R, h, cz + cos(a) * R], look: [cx, 0.75, cz], fov: fovMag(54, m), roll: 0 }; } });
sfx(0.05, 'riser', 0.15); sfx(0.03, 'whoosh', 0.3); sfx(0.3, 'pop', 0.2);
// P2 · "…guardan su último huss en un frasco…": el de la abuela de cerca (etiqueta, la nubecita que se mueve)
plano({ t: T_FR0, set: cal, cast: [abu, vec[0]], ver: [FR.get(abu), FR.get(vec[0])],
  on(t) { filaG(t, 'feliz'); }, post() { filaFr(); },
  cam: (t, u) => { const f = FR.get(abu); f.updateMatrixWorld(); f.getWorldPosition(_a); return { pos: [_a.x + 0.12, _a.y + 0.22, _a.z + 0.62 - 0.06 * u], look: [_a.x, _a.y + 0.11, _a.z], fov: fovMag(40, 1 + 0.08 * Math.max(0, u)), roll: 0.087 }; } });
// P3 · "…menos yo." (Lola adelante de la fila, manos vacías, A CÁMARA)
plano({ t: T_MENOS, set: cal, cast: [lola, ...GLC], ver: GLF,
  on(t, u) { filaG(t, 'neutral'); put(lola, LCa.x, LCa.z, 0); lola.setFace(u > 0.3 ? 'picara' : 'neutral'); const e = EASE.back(lin(u, 0.05, 0.3));
    lola.pose(lolaIdle(t, { armL: [-0.5 * e, 0, 0.55 * e], armR: [-0.5 * e, 0, -0.55 * e], head: [0.02, 0, 0.06] })); }, post() { filaFr(); },
  cam: push(enc(LCa, YL, { d: 2.0, lado: 0.1, fov: 42, arriba: 0.28 }), 0.10) });
// 1 · "Yo los digo todos." (agarra la soga, sonrisa de costado)
plano({ t: F[1].start, set: cal, cast: [lola, ...GLC], ver: [...GLF, soga],
  on(t, u) { filaG(t, 'neutral'); put(lola, LCa.x, LCa.z, -0.2); lola.setFace('picara'); const e = EASE.back(lin(u, 0.05, 0.4));
    lola.pose(lolaIdle(t, { armL: [-0.9 * e, 0, 0.35 * e], armR: [-0.9 * e, 0, -0.35 * e], head: [0.05, -0.2, 0.08] })); },
  post() { filaFr(); sogaCuelga(); },
  cam: push([{ pos: [LCa.x - 1.1, 0.8, LCa.z + 1.6], look: [LCa.x, 0.75, LCa.z], fov: 46 }], 0.08) });
sfx(F[1].start + 0.15, 'whoosh', 0.3);
// 2 · trío: TRES SALTOS de soga; los vecinos aprietan el frasco contra el pecho en cada uno  (UN plano, punch en cada huss)
const g2 = GS(2), B2 = g2[0] - 0.06, V2 = 4;
const ph2 = t => -2 * PI * vueltasTrio(t, g2, V2);
const soga2 = t => sogaEn(lola, ph2(t), Math.max(1 - sm(t, B2 - 0.32, B2 - 0.12), colgar(t, g2)));
const aprieta = (t, gs) => gs.reduce((s, g) => Math.max(s, t >= g - 0.02 ? Math.exp(-7 * (t - g + 0.02)) : 0), 0);
const cualG = (t, gs, a = 0.03) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
husses(2).forEach(g => { sfx(g, 'pop', 0.55); sfx(g + 0.03, 'puff', 0.3); });
plano({ t: g2[0], set: cal, cast: [lola, ...GLC], ver: [...GLF, soga, ...gL], zoom: 0.95,
  on(t) { const a = aprieta(t, g2); filaG(t, 'triste', () => ({ armL: [-1.15 - 0.25 * a, 0, -0.42 - 0.12 * a], armR: [-1.15 - 0.25 * a, 0, 0.42 + 0.12 * a], crouch: 0.12 * a, lean: 0.1 * a, head: [0.25 * a, 0, 0] }));
    put(lola, LCa.x, LCa.z, 0); lola.setFace('grito'); lola.pose(saltaTrio(t, g2, ph2(t))); },
  post(t) { filaFr(); soga2(t); const j = cualG(t, g2); globos(t, j, g2); gL[j].rotateZ(j % 2 ? -0.087 : 0.087); },
  cam: enc(LCa, YL, { d: 2.2, lado: 0.35, fov: 44, acerca: 0.1, arriba: 0.25 }) });
g2.forEach(g => sfx(g, 'thud', 0.4));
const T1_PLANO = g2[0];
/** Zoom-punch del huss (fórmula del nicho) y temblor (fracción del ancho). */
const punchHuss = (t, gs) => gs.reduce((m, g) => { const f = (t - g) * 30; if (f < 0) return m;
  const v = f < 4 ? 0.18 * (1 - (1 - f / 4) ** 3) : f < 10 ? 0.18 : f < 16 ? 0.18 - 0.10 * (f - 10) / 6 : 0.08; return Math.max(m, v); }, 0);
const temblor = (t, gs) => gs.reduce((s, g) => { const f = (t - g) * 30; return f >= 0 && f < 6 ? s + 0.015 * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : s; }, 0);

// ================================================ 3-13 · LA REGLA Y LOS FRASCOS ================================================
// 3 · recuerdo (cálido): "Cuando cumples diez…" un nene con gorrito ante la torta  "…guardas uno. El último." dice huss en el frasco y lo tapa
const T_GUAR = W(3, 'guardas', 'you', 0, 1);
const NN = { x: BT.x - 0.2, z: BT.z + 0.55 };
const neneMesa = (t, cara0, extra = {}) => { put(nene, NN.x, NN.z, PI); nene.setFace(cara0); nene.pose({ ...ANIM.idle(t), ...extra }); };
plano({ t: F[3].start, set: plz, cast: [nene, abu, vec[3]], ver: [MESA_G, torta, gorN, FR.get(nene)], sepia: true,
  on(t, u) { ponerMesa(); neneMesa(t, 'feliz', { head: [0.15, 0, 0] }); put(abu, BT.x + 0.8, BT.z - 0.4, -2.2); abu.setFace('feliz'); abu.pose({ ...ANIM.idle(t, 1), armL: [-0.3, 0, 0.3 + 0.2 * sin(t * 8)] });
    put(vec[3], BT.x - 0.9, BT.z - 0.5, 2.3); vec[3].setFace('risa'); vec[3].pose({ ...ANIM.cheer(t, 1) }); },
  post() { posar(gorN, nene, 'cabeza'); const f = FR.get(nene); f.position.set(BT.x - 0.2, HM + 0.02, BT.z + 0.05); f.rotation.set(0, PI, 0); f.userData.nube.visible = false; },
  cam: cam2([NN.x + 0.2, 1.0, NN.z - 1.45], [NN.x, 0.72, NN.z], [NN.x + 0.19, 0.99, NN.z - 1.35], [NN.x, 0.72, NN.z], 44), zoom: 1 });
sfx(F[3].start + 0.05, 'pop', 0.2);
const T_DICE = T_GUAR + 0.25, T_TAPA = T_GUAR + 0.65;
plano({ t: T_GUAR, set: plz, cast: [nene], ver: [MESA_G, torta, gorN, FR.get(nene), susurro], sepia: true,
  on(t, u) { ponerMesa(); const b = bell(t, T_DICE - 0.3, T_TAPA); neneMesa(t, t > T_TAPA ? 'feliz' : 'neutral', { lean: 0.35 * b, crouch: 0.25 * b, armL: [-1.1, 0, -0.2], armR: [-1.1 - 0.5 * bell(t, T_TAPA - 0.2, T_TAPA + 0.3), 0, 0.2], head: [0.3 * b, 0, 0] }); },
  post(t) { posar(gorN, nene, 'cabeza'); const f = FR.get(nene); f.position.set(BT.x - 0.2, HM + 0.02, BT.z + 0.05); f.rotation.set(0, PI, 0);
    const n = f.userData.nube; n.visible = t > T_DICE; n.scale.setScalar(Math.max(0.01, EASE.back(lin(t, T_DICE, T_DICE + 0.3)))); f.userData.abrir(t < T_TAPA ? 1 : 1 - EASE.out(lin(t, T_TAPA, T_TAPA + 0.25)));
    pop(susurro, nene, t, T_DICE, T_DICE + 0.45, { sube: -0.05, lado: 0.12, s: 0.8 }); },
  cam: (t, u) => { _a.set(BT.x - 0.2, HM + 0.12, BT.z + 0.05); return { pos: [_a.x + 0.55, _a.y + 0.35, _a.z + 0.75 - 0.05 * u], look: [_a.x, _a.y + 0.08, _a.z], fov: 40 }; } });
sfx(T_DICE, 'puff', 0.25); sfx(T_TAPA, 'clang', 0.3);
// 4 · "Para el momento más importante de tu vida." (primer plano: la nubecita brilla dentro del frasco)
plano({ t: F[4].start, set: plz, cast: [], ver: [frInserto], sepia: false,
  post(t, u) { inserto(frInserto, 0.95 - 0.08 * u, 0, -0.2, 0.03 * sin(t)); frInserto.userData.o = { k: 1 }; },
  cam: cam2([-1.0, 1.3, 3.2], [-0.6, 1.1, 0], [-0.98, 1.3, 3.1], [-0.6, 1.1, 0], 40) });
sfx(F[4].start + 0.05, 'riser', 0.2);
// 5 · panadería: "El del panadero dice: 'Para el pan perfecto.'" (el frasco en el estante alto, etiqueta, polvo)
const PAN = { x: 1.3, z: -1.45 };
const panaMostrador = (t, cara0, extra = {}, yaw = 0) => { put(pana, PAN.x, PAN.z, yaw); pana.setFace(cara0); pana.pose({ ...ANIM.idle(t), ...extra }); };
const ponerEstante = () => { frEstante.position.set(EST.x, EST.y, EST.z); frEstante.rotation.set(0, -PI / 2, 0); };
const P6 = { x: 2.5, z: -1.1 };
const pana6 = (t, cara0, extra = {}) => { put(pana, P6.x, P6.z, PI / 2 + 0.2); pana.setFace(cara0); pana.pose({ ...ANIM.idle(t), ...extra }); };
const VER_EST = [frEstante, vajilla, polvoEst, telar, estante];
plano({ t: F[5].start, set: pan, cast: [pana], ver: VER_EST,
  on(t) { pana6(t, 'neutral', { head: [-0.5, 0, 0] }); }, post() { ponerEstante(); },
  cam: (t, u) => ({ pos: [EST.x - 1.45 + 0.22 * u, EST.y - 0.3 + 0.06 * u, EST.z + 0.7 - 0.22 * u], look: [EST.x, EST.y + 0.1, EST.z + 0.08], fov: 42 }), zoom: 1 });
sfx(F[5].start + 0.1, 'whoosh', 0.2);
// 6 · "Lo guarda hace cuarenta años." (mira un pan, mira el frasco, niega)  "Como la vajilla buena." [COMPARTIBLE] (los platos finos con polvo)
const T_COMO = W(6, 'como', 'like');
plano({ t: F[6].start, set: pan, cast: [pana], ver: [...VER_EST, panes[0]],
  on(t, u) { const mira = sm(u, 0.35, 0.6); put(pana, P6.x, P6.z, 0.35); pana.setFace(u > 0.7 ? 'triste' : 'neutral'); pana.pose({ ...ANIM.idle(t), armL: [-1.5, 0, -0.25], armR: [-1.5, 0, 0.25], head: [0.15 - 0.65 * mira,
 0.9 * mira + 0.35 * sin(t * 7) * bell(u, 0.75, 1.2), 0] }); },
  post() { ponerEstante(); pana.hand('L', _a); pana.hand('R', _b); _a.lerp(_b, 0.5); panes[0].position.set(_a.x, _a.y + 0.02, _a.z + 0.06); panes[0].rotation.set(0, 0, 0); },
  cam: cam2([P6.x - 0.7, 1.3, P6.z + 1.9], [P6.x + 0.35, 1.45, P6.z - 0.25], [P6.x - 0.65, 1.3, P6.z + 1.75], [P6.x + 0.35, 1.47, P6.z - 0.25], 50), zoom: 1 });
plano({ t: T_COMO, set: pan, cast: [], ver: VER_EST,
  post() { ponerEstante(); },
  cam: (t, u) => ({ pos: [EST.x - 0.7 + 0.15 * u, EST.y + 0.5 - 0.1 * u, EST.z + 0.75 - 0.25 * u], look: [EST.x, EST.y + 0.06, EST.z + 0.42], fov: 40 }), zoom: 1 });

sfx(T_COMO + 0.1, 'clang', 0.15);
// 7 · "Ningún pan le pareció tan perfecto." (tira de panes hermosos en el mostrador; los descarta uno por uno)
const D7 = () => F[7].end - F[7].start;
plano({ t: F[7].start, set: pan, cast: [pana], ver: panes,
  on(t, u) { const j = Math.min(4, Math.floor(u * 5)); panaMostrador(t, 'aburrida', { armR: [-1.2 - 0.6 * ((u * 5) % 1 < 0.4 ? 1 : 0), 0, 0.2], armL: [-0.3, 0, -0.1], head: [0.35, 0.3 - j * 0.15, 0] }); },
  post(t, u) { panes.forEach((p, i) => { const t0 = F[7].start + (i + 0.35) * D7() / 5, s = t - t0; const x = MOS.x - 0.45 + i * 0.2;
    if (s < 0) { p.position.set(x, MOS.y + 0.04, MOS.z - 0.05); p.rotation.set(0, 0.3, 0); } else { p.position.set(x - 0.3 * s, MOS.y + 0.04 + 1.3 * s - 4.9 * s * s, MOS.z - 0.05 - 1.2 * s); p.rotation.set(s * 6, 0.3, s * 3); } p.visible = s < 0.5; }); },
  cam: cam2([MOS.x - 0.1, 1.25, MOS.z + 1.6], [MOS.x - 0.1, 1.0, MOS.z - 0.5], [MOS.x - 0.1, 1.23, MOS.z + 1.5], [MOS.x - 0.1, 1.0, MOS.z - 0.5], 46) });
for (let i = 0; i < 5; i++) sfx(F[7].start + (i + 0.35) * (F[7].end - F[7].start) / 5, 'whoosh', 0.18);
// 8 · despacho: "El de la alcaldesa: 'Para inaugurar algo grande.'" (vitrina con candado)
const ALC = { x: 0, z: -0.59 };
const ponerVitrina = () => { frVitrina.position.set(VT.x, 0.96, VT.z); frVitrina.rotation.set(0, 0.2, 0); };
plano({ t: F[8].start, set: des, cast: [alc], ver: [vitrina, frVitrina],
  on(t, u) { put(alc, VT.x + 0.75, VT.z + 0.55, -2.2); alc.setFace('picara'); alc.pose({ ...ANIM.idle(t), armR: [-0.9, 0, 0.3], head: [0.05, 0.2, 0] }); }, post() { ponerVitrina(); },
  cam: cam2([VT.x + 0.1, 1.35, VT.z + 2.1], [VT.x + 0.4, 1.12, VT.z + 0.2], [VT.x + 0.1, 1.33, VT.z + 1.95], [VT.x + 0.4, 1.12, VT.z + 0.2], 44), zoom: 1 });
sfx(F[8].start + 0.1, 'clang', 0.2);
// 9 · "Inauguró una plaza. Un puente. Un banco." (tres planos rápidos cortando cintas; el frasco bajo el brazo, cerrado)
const T_PUE = W(9, 'un', 'a', 0, 1), T_BAN = W(9, 'un', 'a', 1, 2);
const cortaCinta = (t, t0, t1, ci, cint, p, yaw) => { const tc = lerp(t0, t1, 0.55); put(alc, p.x, p.z, yaw); alc.setFace(t > tc ? 'feliz' : 'neutral');
  alc.pose({ ...ANIM.idle(t), armR: [-1.4 + 0.15 * sin(t * 30) * bell(t, tc - 0.2, tc + 0.05), 0, 0.15], armL: [-0.35, 0, -0.05], head: [0.15, 0, 0] });
  cint.userData.cortar(lin(t, tc, tc + 0.25)); };
const enManoTij = (t) => { alc.hand('R', _a); const yaw = alc.root.rotation.y; tijera.position.set(_a.x + sin(yaw) * 0.08, _a.y + 0.02, _a.z + cos(yaw) * 0.08); tijera.rotation.set(-1.2, yaw, 0.2 * sin(t * 30)); };
const frBrazo = () => { alc.hand('L', _a); const f = FR.get(alc); f.position.set(_a.x, _a.y - 0.12, _a.z); f.rotation.set(0, alc.root.rotation.y, 0.1); };
const CP1 = { x: -1.8, z: 2.0 };
plano({ t: F[9].start, set: plz, cast: [alc, vec[0], vec[1]], ver: [cintas[0], tijera, FR.get(alc)],
  on(t) { cortaCinta(t, F[9].start, T_PUE, 0, cintas[0], { x: CP1.x, z: CP1.z + 0.35 }, PI); put(vec[0], CP1.x - 1.0, CP1.z + 0.9, 2.4); vec[0].setFace('feliz'); vec[0].pose(ANIM.cheer(t)); put(vec[1], CP1.x + 1.0, CP1.z + 0.8, -2.4); vec[1].setFace('feliz'); vec[1].pose(ANIM.cheer(t, 1)); },
  post(t) { cintas[0].position.set(CP1.x, 0, CP1.z); cintas[0].rotation.set(0, 0, 0); enManoTij(t); frBrazo(); },
  cam: cam2([CP1.x + 0.3, 1.0, CP1.z - 1.9], [CP1.x, 0.95, CP1.z + 0.2], [CP1.x + 0.28, 1.0, CP1.z - 1.75], [CP1.x, 0.95, CP1.z + 0.2], 48) });
plano({ t: T_PUE, set: afu, cast: [alc], ver: [puente, cintas[1], tijera, FR.get(alc)],
  on(t) { cortaCinta(t, T_PUE, T_BAN, 1, cintas[1], { x: PU.x + 1.25, z: PU.z + 0.35 }, -PI / 2 - 0.4); },
  post(t) { cintas[1].position.set(PU.x + 0.9, 0, PU.z); cintas[1].rotation.set(0, PI / 2, 0); enManoTij(t); frBrazo(); },
  cam: cam2([PU.x + 2.6, 1.1, PU.z + 1.6], [PU.x + 0.6, 0.85, PU.z], [PU.x + 2.45, 1.08, PU.z + 1.5], [PU.x + 0.6, 0.85, PU.z], 48) });
const BAN = { x: -5.6, z: -0.72 };
plano({ t: T_BAN, set: cal, cast: [alc], ver: [cintas[2], tijera, FR.get(alc)],
  on(t) { cortaCinta(t, T_BAN, F[9].end, 2, cintas[2], { x: BAN.x + 0.25, z: BAN.z + 1.05 }, PI + 0.3); },
  post(t) { cintas[2].position.set(BAN.x, 0, BAN.z + 0.6); cintas[2].rotation.set(0, 0, 0); enManoTij(t); frBrazo(); },
  cam: cam2([BAN.x - 0.9, 1.05, BAN.z + 2.9], [BAN.x, 0.7, BAN.z + 0.4], [BAN.x - 0.85, 1.03, BAN.z + 2.75], [BAN.x, 0.7, BAN.z + 0.4], 46) });
[F[9].start, T_PUE, T_BAN].forEach((t0, i) => { sfx(t0 + 0.05, 'whoosh', 0.2); sfx(t0 + 0.3, 'tap', 0.3); });
// 10 · "Nada fue tan grande." (la alcaldesa con la tijera, cara de "todavía no"; se abraza el frasco)
plano({ t: F[10].start, set: plz, cast: [alc], ver: [tijera, FR.get(alc)],
  on(t, u) { put(alc, CP1.x, CP1.z + 0.35, 0.2); alc.setFace(u > 0.3 ? 'aburrida' : 'neutral'); alc.pose({ ...ANIM.idle(t), armR: [-1.0, 0, 0.2], armL: [-1.1, 0, -0.25], head: [0.05, 0.5 * sin(t * 6) * bell(u, 0.35, 0.85), 0.05] }); },
  post(t) { enManoTij(t); alc.hand('L', _a); const f = FR.get(alc); f.position.set(_a.x + 0.05, _a.y - 0.1, _a.z + 0.05); f.rotation.set(0, alc.root.rotation.y, 0); },
  cam: enc({ x: CP1.x, z: CP1.z + 0.35 }, YA + 0.03, { d: 1.6, yaw: 0.2, lado: 0.1, fov: 40, arriba: 0.34 }) });
// 11 · "El del cartero: 'Para la carta más importante.'" (el frasco atado al manubrio con un pañuelo)
plano({ t: F[11].start, set: cal, cast: [cart], ver: [biciG, frCart, pañuelo],
  on(t, u) { ciclista(-3.0 + 0.9 * u, t, { cara: 'feliz', z: ZB }); }, post() { frascoManubrio(); },
  cam: (t, u) => { biciG.updateMatrixWorld(); _a.copy(MANU).applyMatrix4(biciG.matrixWorld); return { pos: [_a.x + 0.55, _a.y + 0.18, _a.z + 0.95], look: [_a.x - 0.05, _a.y - 0.05, _a.z], fov: 42 }; } });
sfx(F[11].start + 0.05, 'roll', 0.3);
// 12 · "Todavía la está esperando." (revisa los sobres uno por uno y los deja)
const CR = { x: BZ.x + 0.6, z: 0.05 };
plano({ t: F[12].start, set: cal, cast: [cart], ver: [biciG, frCart, pañuelo, ...sobres],
  on(t, u) { put(cart, CR.x, CR.z, -0.3); cart.setFace(u > 0.6 ? 'triste' : 'neutral'); cart.pose({ ...ANIM.idle(t), armL: [-1.3, 0, -0.25], armR: [-1.3 + 0.4 * ((u * 3) % 1 > 0.6 ? 1 : 0), 0, 0.3], head: [0.35, 0, 0] });
    biciG.position.set(CR.x - 0.9, 0, CR.z + 0.4); biciG.rotation.set(0, 0.2, 0); },
  post(t, u) { frascoManubrio(); cart.hand('L', _a); cart.hand('R', _b); sobres.forEach((s, i) => { const k2 = clamp(u * 3 - i, 0, 1); const p = _v.copy(_a).lerp(_b, EASE.inOut(k2)); s.position.set(p.x, p.y + 0.06 + 0.006 * i, p.z + 0.08); s.rotation.set(-0.6, cart.root.rotation.y, 0.1 * i); }); },
  cam: enc(CR, YA, { d: 1.65, yaw: -0.25, lado: -0.1, fov: 42, arriba: 0.36 }) });
sfx(mitad(12, 0.3), 'tap', 0.2); sfx(mitad(12, 0.65), 'tap', 0.2);
// 13 · recuerdo: "Y yo cumplí diez…" (Lola chiquita con gorrito, un frasco vacío enfrente, todos la miran)
const LN = { x: BT.x + 0.1, z: BT.z + 0.55 };
const ALRED = [[alc, BT.x + 1.0, BT.z - 0.35], [pana, BT.x - 0.95, BT.z - 0.4], [abu, BT.x - 0.95, BT.z - 1.15], [vec[0], BT.x - 1.25, BT.z + 0.45]];
const alrededor = (t, f = 'neutral', pose = () => ({})) => ALRED.forEach(([c, x, z], j) => { put(c, x, z, hacia({ x, z }, LN)); c.setFace(typeof f === 'function' ? f(j) : f); c.pose({ ...ANIM.idle(t, j), head: [0.2, 0, 0], ...pose(j) }); });
const frLolaMesa = () => { frLola.position.set(LN.x, HM + 0.02, BT.z + 0.05); frLola.rotation.set(0, 0, 0); };
plano({ t: F[13].start, set: plz, cast: [lola, ...ALRED.map(a => a[0])], ver: [MESA_G, torta, gorL, frLola], sepia: true,
  on(t) { ponerMesa(-0.38); lola.root.scale.setScalar(0.8); put(lola, LN.x, LN.z, PI); lola.setFace('neutral'); lola.pose(lolaIdle(t, { head: [0.25, 0, 0] })); alrededor(t, 'neutral'); },
  post() { posar(gorL, lola, 'cabeza'); frLolaMesa(); },
  cam: cam2([BT.x + 0.3, 1.6, BT.z - 2.5], [LN.x, 0.62, LN.z], [BT.x + 0.28, 1.57, BT.z - 2.3], [LN.x, 0.62, LN.z], 46), zoom: 1 });
sfx(F[13].start + 0.1, 'pop', 0.15);
// 14 · "…y no guardé ninguno." (Lola salta y deja el frasco vacío; la alcaldesa se tapa la cara)
const T14S = mitad(14, 0.3);
plano({ t: F[14].start, set: plz, cast: [lola, ...ALRED.map(a => a[0])], ver: [MESA_G, torta, gorL, frLola], sepia: true,
  on(t, u) { ponerMesa(-0.38); lola.root.scale.setScalar(0.8); const s = saltitoHuss(t, [T14S], { alto: 0.12, sube: 0.14, cae: 0.12, aplaste: 0.15 });
    put(lola, LN.x + 0.6 * sm(t, T14S - 0.15, T14S + 0.3), LN.z + 0.1, 0.7); lola.setFace('risa'); lola.pose({ ...ANIM.idle(t), y: s.y, crouch: s.crouch, armL: [-0.2, 0, 2.4], armR: [-0.2, 0, -2.4] });
    alrededor(t, j => (j === 0 ? 'triste' : 'sorprendida'), j => (j === 0 ? { armL: [-2.5, 0, -0.45], armR: [-2.5, 0, 0.45], head: [0.3, 0, 0] } : {})); },
  post() { posar(gorL, lola, 'cabeza'); frLolaMesa(); },
  cam: cam2([BT.x + 1.6, 1.1, BT.z + 1.6], [BT.x + 0.4, 0.75, BT.z], [BT.x + 1.5, 1.09, BT.z + 1.5], [BT.x + 0.4, 0.75, BT.z], 50) });
sfx(T14S, 'pop', 0.3);

// ================================================ 15-24 · LOS DIGO TODOS / LA AMENAZA ================================================
// 15 · "Y un jueves, eso casi nos cuesta al cartero." (flash: la niebla de las lomas y el faro de la bici perdido)  (Lola, seria, A CÁMARA)
const T15B = Math.min(F[15].start + 1.0, mitad(15, 0.45));
const LOM = { x: 0, z: 0 };                                                    // afueras: la cámara en la ruta mirando a las lomas (+z)
plano({ t: F[15].start, set: afu, cast: [], ver: [biciG], niebla: { near: 0.5, far: 9, dens: 1.2, centro: { x: 0, z: 6 }, halos: 'ninguno', luz: 0 },
  on(t, u) { biciG.position.set(0.6 * sin(t * 1.3), 0, 8 - 0.5 * u); biciG.rotation.set(0, -PI / 2 + 0.4 * sin(t * 0.9), 0); }, post() { faro.visible = true; faro.scale.setScalar(1.6); },
  cam: cam2([0.6, 1.4, 0.6], [-0.3, 0.8, 9], [0.0, 1.25, 1.8], [0.3, 0.8, 9], 46) });
sfx(F[15].start, 'hiss', 0.3);
plano({ t: T15B, set: cal, cast: [lola], ver: [soga],
  on(t, u) { put(lola, LCa.x, LCa.z, 0); lola.setFace('neutral'); lola.pose(lolaIdle(t, { head: [0.05, 0, 0], ...brazosSoga(0.6) })); }, post() { sogaCuelga(); },
  cam: enc(LCa, YL, { d: 1.45, lado: 0.02, fov: 38, acerca: 0.12, arriba: 0.36 }) });
sfx(T15B, 'boom', 0.15);
// 16 · "Los digo por un buen salto." (aterriza un salto perfecto: plaza)
const T16 = mitad(16, 0.55);
plano({ t: F[16].start, set: plz, cast: [lola], ver: [soga],
  on(t) { const s = saltitoHuss(t, [T16], { alto: 0.32, sube: 0.32, cae: 0.24, aplaste: 0.25 }); put(lola, LZ.x - 0.6 + 0.9 * sm(t, T16 - 0.5, T16), LZ.z, PI / 2); lola.setFace(t > T16 ? 'risa' : 'picara');
    lola.pose({ ...ANIM.idle(t), y: s.y, crouch: s.crouch, armL: [-0.4, 0, 1.6 * (s.y / 0.32)], armR: [-0.4, 0, -1.6 * (s.y / 0.32)], legL: [0.5 * s.y / 0.32, 0, 0.1], legR: [0.6 * s.y / 0.32, 0, -0.1] }); },
  post() { sogaCuelga(); },
  cam: cam2([LZ.x - 0.2, 0.75, LZ.z + 2.9], [LZ.x - 0.15, 0.85, LZ.z], [LZ.x - 0.15, 0.76, LZ.z + 2.75], [LZ.x - 0.1, 0.85, LZ.z], 48) });
sfx(T16, 'thud', 0.45); H.puf && H.puf(T16, [LZ.x + 0.3, 0.02, LZ.z], { n: 6, r: 0.25, size: 0.07, sube: 0.05 });
// 17 · "Por un martes con sol." (la cara al sol, ojos cerrados)
plano({ t: F[17].start, set: plz, cast: [lola], ver: [soga],
  on(t) { lolaPlaza(t, 'ojos_cerrados', { head: [-0.45, 0, 0.05], armL: [-0.2, 0, 0.5], armR: [-0.2, 0, -0.5] }, LZ, 0.5); }, post() { sogaCuelga(); },
  cam: (t, u) => { lola.headTop(_a); return { pos: [_a.x + 0.55, _a.y - 0.5, _a.z + 1.3 - 0.06 * u], look: [_a.x, _a.y - 0.3, _a.z], fov: 42 }; } });
// 18 · "Por el pan, aunque no sea perfecto." (vereda de la panadería: muerde un pan torcido, feliz)
const PFR = { x: -2.5, z: 0.35 };
plano({ t: F[18].start, set: cdr, cast: [lola], ver: [panTuerto, mordida],
  on(t, u) { put(lola, PFR.x, PFR.z, 0.15); const b = sm(u, 0.1, 0.35); lola.setFace(u > 0.5 ? 'risa' : 'feliz'); lola.pose(lolaIdle(t, { armR: [-1.9 * b, 0, 0.25], armL: [-0.2, 0, 0.1], head: [0.02, 0, 0.06 * sin(t * 3)] })); },
  post(t, u) { lola.hand('R', _a); panTuerto.position.set(_a.x - 0.02, _a.y + 0.05, _a.z + 0.06); panTuerto.rotation.set(0.3, 0.6, 0.35); panTuerto.scale.setScalar(0.85); mordida.visible = u > 0.5; mordida.position.set(_a.x + 0.08, _a.y + 0.08, _a.z + 0.1); },
  cam: enc(PFR, YL, { d: 1.5, yaw: 0.25, lado: 0.05, fov: 40, arriba: 0.34 }) });
sfx(mitad(18, 0.45), 'tap', 0.4);
// 19 · "Porque sí." (de pie en el borde de la fuente)
const rimP = a => ({ x: FU.x + cos(a) * RR, z: FU.z + sin(a) * RR });
const A0 = PI / 2 + 0.55, AP = -0.26;                                          // ángulos sobre el borde: arranca a la izquierda y salta hacia la derecha
plano({ t: F[19].start, set: plz, cast: [lola], ver: [soga],
  on(t, u) { const p = rimP(A0); put(lola, p.x, p.z, A0 - PI / 2 + 0.25, RIM); lola.setFace('picara'); lola.pose(lolaIdle(t, { ...brazosSoga(0.9), head: [0.02, -0.15, 0.06] })); }, post() { sogaEn(lola, 0, 1); },
  cam: (t, u) => { const p = rimP(A0); return { pos: [p.x + 0.25, 1.0, p.z + 1.75 - 0.1 * u], look: [p.x, 0.95, p.z], fov: 44 }; } });
// 20 · trío: tres saltos sobre el borde de la fuente, de punta a punta; los vecinos se tapan los oídos
const g20 = GS(20), B20 = g20[0] - 0.06, V20 = 3;
const ph20 = t => -2 * PI * vueltasTrio(t, g20, V20);
const angRim = t => A0 + AP * (sm(t, g20[0] - 0.12, g20[0]) + sm(t, g20[1] - 0.12, g20[1]) + sm(t, g20[2] - 0.12, g20[2]));
const OIDOS = [[vec[3], -2.3, -0.4], [abu, 1.9, -0.2], [vec[4], -1.2, 0.9]];
const oidos = (t, gs) => OIDOS.forEach(([c, dx, dz], j) => { const p = { x: FU.x + dx, z: FU.z + RR + 0.9 + dz }; put(c, p.x, p.z, hacia(p, rimP(A0)) + 0.2); const a = aprieta(t, gs);
  c.setFace('enojada'); c.pose({ ...ANIM.idle(t, j), armL: [-2.6, 0, -0.75], armR: [-2.6, 0, 0.75], head: [0.1 + 0.15 * a, 0.2 * a * sin(j + 1), 0], crouch: 0.08 * a }); });
trioHuss(20, { set: plz, cast: [lola, ...OIDOS.map(o => o[0])], ver: [soga, ...gL] }, [
  (t) => { const p = rimP(angRim(t)); return { pos: [p.x + 0.3, 0.95, p.z + 2.0], look: [p.x, 1.05, p.z], fov: 44 }; },
  (t) => { const p = rimP(angRim(t)); return { pos: [p.x - 0.9, 0.35, p.z + 1.2], look: [p.x + 0.1, 0.85, p.z], fov: 50 }; },
  (t) => { const p = rimP(angRim(t)); return { pos: [p.x + 1.3, 1.25, p.z + 2.6], look: [p.x, 0.9, p.z - 0.2], fov: 48 }; },
], (t, j) => { oidos(t, g20); const a = angRim(t), p = rimP(a); put(lola, p.x, p.z, a - PI / 2 + 0.25, RIM); lola.setFace('grito'); lola.pose(saltaTrio(t, g20, ph20(t))); },
(t, j) => { sogaEn(lola, ph20(t), Math.max(1 - sm(t, B20 - 0.32, B20 - 0.12), colgar(t, g20))); globos(t, j, g20); });
g20.forEach(g => sfx(g, 'thud', 0.4));
// 21 · "La alcaldesa me paró en la plaza." (le corta el paso con el frasco en la mano)
const AZ = { x: LZ.x + 0.8, z: LZ.z - 0.5 };
plano({ t: F[21].start, set: plz, cast: [lola, alc], ver: [soga, FR.get(alc)],
  on(t, u) { const e = EASE.out(lin(u, 0, 0.4)); put(alc, AZ.x + 0.8 * (1 - e), AZ.z - 0.4 * (1 - e), -2.3); alc.setFace('enojada'); alc.pose({ ...(e < 1 ? ANIM.step(alc, 0.9 * e) : ANIM.idle(t)), armL: [-0.9, 0, -0.2], armR: [-1.4 * e, 0, 0.6 * e] });
    put(lola, LZ.x - 0.1, LZ.z + 0.25 - 0.3 * (1 - e), 0.9); lola.setFace('sorprendida'); lola.pose({ ...(e < 1 ? ANIM.step(lola, 0.5 * e) : ANIM.idle(t)), ...brazosSoga(0.7), head: [-0.05, 0, 0] }); },
  post() { sogaCuelga(); alc.hand('L', _a); const f = FR.get(alc); f.position.set(_a.x, _a.y - 0.13, _a.z); f.rotation.set(0, alc.root.rotation.y, 0); },
  cam: cam2([LZ.x + 0.2, 1.1, LZ.z + 2.4], [LZ.x + 0.35, 0.9, LZ.z - 0.1], [LZ.x + 0.2, 1.08, LZ.z + 2.25], [LZ.x + 0.35, 0.9, LZ.z - 0.1], 46) });
sfx(F[21].start + 0.1, 'step', 0.3);
// 22 · "'Algún día lo vas a necesitar.'" (primer plano de la alcaldesa, dedo levantado)
plano({ t: F[22].start, set: plz, cast: [alc], ver: [FR.get(alc)],
  on(t) { put(alc, AZ.x, AZ.z, -2.3); alc.setFace('enojada'); alc.pose({ ...ANIM.idle(t), armL: [-0.9, 0, -0.2], armR: [-2.6 + 0.12 * sin(t * 9), 0, 0.15], head: [0.18, 0, 0.04 * sin(t * 5)] }); },
  post() { alc.hand('L', _a); const f = FR.get(alc); f.position.set(_a.x, _a.y - 0.13, _a.z); f.rotation.set(0, alc.root.rotation.y, 0); },
  cam: (t, u) => { alc.headTop(_a); _v.set(sin(alc.root.rotation.y), 0, cos(alc.root.rotation.y)); return { pos: [_a.x + _v.x * 1.65 + 0.2, _a.y - 0.25, _a.z + _v.z * 1.65 - 0.05 * u], look: [_a.x, _a.y - 0.47, _a.z], fov: 42 }; } });
// 23 · "'Y no vas a tener.'" (se va; Lola le hace burla a la espalda)
plano({ t: F[23].start, set: plz, cast: [lola, alc], ver: [soga, FR.get(alc)],
  on(t, u) { const d = 1.2 * u; put(alc, AZ.x + 0.3 + d * 0.6, AZ.z - 0.4 - d * 0.8, 2.5); alc.setFace('neutral'); alc.pose({ ...ANIM.step(alc, d), armL: [-0.9, 0, -0.2] });
    put(lola, LZ.x - 0.1, LZ.z + 0.25, 0.7); const b = sm(u, 0.25, 0.45); lola.setFace(u > 0.3 ? 'guino' : 'neutral'); lola.pose(lolaIdle(t, { armL: [-0.3 * b, 0, -2.6 * b], armR: [-0.3 * b, 0, 2.6 * b], head: [0.0, 0.12 * sin(t * 10) * b, 0.1 * sin(t * 10) * b] })); },
  post() { sogaEn(lola, 0, 1); alc.hand('L', _a); const f = FR.get(alc); f.position.set(_a.x, _a.y - 0.13, _a.z); f.rotation.set(0, alc.root.rotation.y, 0); },
  cam: cam2([LZ.x - 0.6, 1.0, LZ.z + 1.8], [LZ.x + 0.3, 0.9, LZ.z - 0.4], [LZ.x - 0.55, 0.99, LZ.z + 1.65], [LZ.x + 0.3, 0.9, LZ.z - 0.4], 46) });
sfx(mitad(23, 0.35), 'pop', 0.2);

// ================================================ 24-29 · LA NIEBLA ================================================
// 24 · "Ese día llegó un jueves." (afueras: el pueblo atrás; sobre las lomas una pared blanca que avanza)
plano({ t: F[24].start, set: afu, cast: [vec[0]], ver: PARED,
  on(t, u) { put(vec[0], 2.2, 3.4, -0.2); vec[0].setFace('sorprendida'); vec[0].pose({ ...ANIM.idle(t), head: [-0.1, 0, 0] }); },
  post(t, u) { paredEn(t, 34 - 10 * u, { ancho: 80, alto: 16 }); },
  cam: cam2([1.6, 1.5, -3.4], [1.0, 2.0, 12], [0.6, 1.7, -2.4], [1.8, 2.0, 12], 52) });
sfx(F[24].start, 'riser', 0.25); sfx(F[24].start + 0.2, 'hiss', 0.25);
// 25 · "La niebla más grande que vio el pueblo." (de noche: la niebla traga la calle; los faroles quedan como manchas)
plano({ t: F[25].start, set: calN, cast: [], ver: [], niebla: { near: 1.5, far: t => lerp(40, 9, sm(t, F[25].start, F[25].end)), dens: t => sm(t, F[25].start, F[25].end), centro: { x: 0, z: 1.5 }, halos: 'calle' },
  cam: cam2([-2.2, 1.7, 6.2], [2.0, 1.4, 0.5], [-0.8, 1.5, 5.4], [2.6, 1.3, 0.5], 50) });
sfx(F[25].start, 'hiss', 0.35);
// 26 · "No se veía ni la fuente." (plaza: apenas la silueta de la fuente)
plano({ t: F[26].start, set: plzN, cast: [], ver: [], niebla: { near: 1.0, far: 10, dens: 0.6, centro: FU, halos: 'plaza' },
  cam: cam2([1.3, 1.6, 2.8], [0, 1.2, FU.z], [-0.4, 1.4, 2.2], [0, 1.2, FU.z], 46) });
// 27 · "Y el cartero no había vuelto de las lomas." (el buzón de la esquina con cartas sin repartir; nadie)
plano({ t: F[27].start, set: calN, cast: [], ver: [cartasBuz, cartasPiso], niebla: { near: 1.2, far: 9, dens: 1, centro: { x: BZ.x, z: 0 }, halos: 'calle' },
  post() { cartasBuz.position.set(BZ.x, 0.72, BZ.z + 0.2); cartasPiso.position.set(BZ.x + 0.2, 0, BZ.z + 0.7); },
  cam: cam2([BZ.x + 1.2, 1.25, BZ.z + 2.0], [BZ.x, 0.8, BZ.z], [BZ.x + 0.5, 1.05, BZ.z + 1.5], [BZ.x, 0.8, BZ.z], 44) });
sfx(F[27].start, 'hiss', 0.2);
// 28 · "Se escuchaba su timbre." (lomas en la niebla)  "Lejos." (un ring apagado a un lado)  "Perdido." (al otro)
const T_LEJ = W(28, 'lejos', 'far'), T_PER = W(28, 'perdido', 'lost');
const NLOM = { near: 0.5, far: 10, dens: 1.2, centro: { x: 0, z: 6 }, halos: 'ninguno', luz: 0 };
const ringPop = (t, b, t0, x, y, z) => { b.position.set(x, y, z); b.quaternion.copy(camera.quaternion); const e = EASE.back(lin(t, t0, t0 + 0.25)); b.scale.setScalar(Math.max(0.001, e * (1 - 0.3 * lin(t, t0 + 0.4, t0 + 1.0)))); b.material.opacity = 1 - 0.6 * lin(t, t0 + 0.3, t0 + 1.0); b.visible = t > t0; };
plano({ t: F[28].start, set: afu, cast: [], ver: [ringT[0]], niebla: NLOM,
  post(t) { ringPop(t, ringT[0], F[28].start + 0.15, 0.6, 1.6, 7); }, cam: cam2([-0.3, 1.3, 0.6], [0.3, 1.2, 9], [0.3, 1.25, 1.5], [0.6, 1.2, 9], 46) });
plano({ t: T_LEJ, set: afu, cast: [], ver: [ringT[1]], niebla: NLOM,
  post(t) { ringPop(t, ringT[1], T_LEJ + 0.05, -2.2, 1.4, 6); }, cam: cam2([0.8, 1.2, 1.2], [-1.5, 1.2, 8], [0.4, 1.25, 2.0], [-1.9, 1.2, 8], 46) });
plano({ t: T_PER, set: afu, cast: [], ver: [ringT[0]], niebla: NLOM,
  post(t) { ringPop(t, ringT[0], T_PER + 0.05, 2.5, 1.3, 6.5); }, cam: cam2([-0.8, 1.25, 1.2], [1.8, 1.1, 8], [-0.4, 1.3, 2.0], [2.2, 1.1, 8], 46) });
[F[28].start + 0.15, T_LEJ + 0.05, T_PER + 0.05].forEach(tt => sfx(tt, 'clang', 0.12));
// 29 · "Hacía falta un sonido que se oyera desde las lomas." (el pueblo reunido en la plaza con faroles; la alcaldesa los mira, seria)
plano({ t: F[29].start, set: plzN, cast: RON, ver: [...frRonda, ...farolitos], niebla: NIEB,
  on(t) { ronda(t, j => (RON[j] === alc ? 'triste' : 'neutral'), j => (RON[j] === alc ? { head: [0.1, 0.5 * sin(t * 0.9), 0] } : {}), RON, { x: LC.x, z: LC.z + 1.5 }); },
  post() { conFrascoR(); farolesR(); },
  cam: cam2([LC.x - 0.8, 1.6, LC.z + 3.2], [LC.x, 1.0, LC.z - 0.6], [LC.x - 0.7, 1.55, LC.z + 2.95], [LC.x, 1.0, LC.z - 0.6], 50) });
sfx(F[29].start, 'hiss', 0.2);

// ================================================ 30-37 · LOS FRASCOS ================================================
// 30 · "Y todos pensaron lo mismo." (los vecinos miran su frasco a la vez)
const T30 = mitad(30, 0.35);
plano({ t: F[30].start, set: plzN, cast: RON, ver: [...frRonda, ...farolitos], niebla: NIEB,
  on(t) { const m = sm(t, T30 - 0.1, T30 + 0.15); ronda(t, m > 0.5 ? 'sorprendida' : 'neutral', () => ({ head: [0.5 * m, 0.25 * m, 0], armL: [-0.1 - 0.9 * m, 0, -0.1] }), RON, { x: LC.x, z: LC.z + 1.5 }); },
  post() { conFrascoR(); farolesR(); },
  cam: cam2([LC.x + 1.3, 1.45, LC.z + 2.6], [LC.x - 0.2, 1.0, LC.z - 0.5], [LC.x + 1.2, 1.43, LC.z + 2.45], [LC.x - 0.2, 1.0, LC.z - 0.5], 48) });
sfx(T30, 'whoosh', 0.25);
// 31 · "Los frascos." (primer plano: los frascos se levantan al mismo tiempo)
const FILA31 = [vec[1], vec[5], vec[2], pana, alc];
const L31 = { x: LC.x, z: LC.z - 0.6 };
plano({ t: F[31].start, set: plzN, cast: FILA31, ver: FILA31.map(c => FR.get(c)), niebla: { ...NIEB, near: 1.5 },
  on(t, u) { const e = EASE.back(lin(u, 0.05, 0.45)); FILA31.forEach((c, j) => { put(c, L31.x - 1.0 + j * 0.5, L31.z - 0.15 * Math.abs(j - 2), 0); c.setFace('neutral'); c.pose({ ...ANIM.idle(t, j), armL: [-0.2 - 1.2 * e, 0, -0.1], head: [0.3, 0, 0] }); }); },
  post() { FILA31.forEach(c => frascoMano(FR.get(c), c, 'L', { adelante: 0.06 })); },
  cam: cam2([L31.x, 1.05, L31.z + 1.5], [L31.x, 1.05, L31.z], [L31.x, 1.07, L31.z + 1.4], [L31.x, 1.07, L31.z], 50) });
sfx(F[31].start + 0.1, 'whoosh', 0.3); sfx(F[31].start + 0.3, 'clang', 0.15);
// 32 · "El panadero abrió el suyo." (desenrosca la tapa, solemne)
const PP = posR(pana);
const frPanAbre = (kk) => { pana.hand('L', _a); const f = FR.get(pana); f.position.set(_a.x, _a.y - f.userData.H * 0.5, _a.z); f.rotation.set(0, pana.root.rotation.y, 0); f.userData.abrir(kk); };
plano({ t: F[32].start, set: plzN, cast: [pana, lola], ver: [FR.get(pana), soga], niebla: NIEB,
  on(t, u) { put(pana, PP.x, PP.z, 0.6); pana.setFace('neutral'); pana.pose({ ...ANIM.idle(t), armL: [-1.2, 0, -0.1], armR: [-1.6 + 0.12 * sin(t * 14), 0, 0.42], head: [0.35, 0, 0] }); lolaC(t, 'neutral', { head: [0.05, -0.5, 0], ...brazosSoga(0.6) }, -0.4); },
  post(t, u) { frPanAbre(EASE.inOut(lin(u, 0.2, 0.95)) * 0.65); sogaCuelga(); },
  cam: (t, u) => { const f = FR.get(pana); f.getWorldPosition(_a); return { pos: [_a.x + 0.45, _a.y + 0.35, _a.z + 0.85 - 0.06 * u], look: [_a.x, _a.y + 0.12, _a.z], fov: 42 }; } });
sfx(mitad(32, 0.4), 'tap', 0.2); sfx(mitad(32, 0.7), 'tap', 0.2);
// 33 · "'Ju…'" (sale la nubecita vieja, tose y se deshace a dos pasos)
const T33 = F[33].start, T_JU = mitad(33, 0.47);                               // la voz dice el "Ju…" en el medio de un silencio largo
const nubeSale = (f, t, t0, { sube = 0.6, adel = 0.5, tos = true } = {}) => { const n = f.userData.nube, s = t - t0; f.userData.abrir(1); f.userData.o = { vieja: 1 };
  const e = EASE.out(clamp(s / 0.9, 0, 1)); n.position.set(0.15 * e, f.userData.H * 0.55 + sube * e, adel * e); const tos2 = tos ? 1 + 0.25 * Math.max(0, sin(s * 22)) * bell(s, 0.3, 0.8) : 1;
  n.scale.setScalar(Math.max(0.01, (1.3 - 1.3 * clamp((s - 0.75) / 0.35, 0, 1)) * tos2)); n.visible = s < 1.1; };
plano({ t: T33, set: plzN, cast: [pana], ver: [FR.get(pana), huDebil], niebla: NIEB,
  on(t) { put(pana, PP.x, PP.z, 0.6); pana.setFace('sorprendida'); pana.pose({ ...ANIM.idle(t), armL: [-1.2, 0, -0.1], armR: [-1.4, 0, 0.42], head: [0.1, 0, 0] }); },
  post(t) { frPanAbre(1); const f = FR.get(pana); nubeSale(f, t, T_JU - 0.1); pop(huDebil, pana, t, T_JU, T_JU + 0.8, { sube: -0.1, lado: 0.18, s: 0.7 }); },
  cam: cam2([PP.x + 1.1, 1.3, PP.z + 1.3], [PP.x + 0.2, 0.95, PP.z + 0.2], [PP.x + 1.0, 1.29, PP.z + 1.15], [PP.x + 0.2, 0.95, PP.z + 0.2], 44) });
sfx(T_JU - 0.05, 'puff', 0.3);
{ const f = FR.get(pana); }
// 34 · "Cuarenta años en un frasco." (la nubecita se cae como polvo)  "Se había olvidado de sonar." (el panadero mira el frasco vacío)
const T_SE = W(34, 'se', 'it');
plano({ t: F[34].start, set: plzN, cast: [pana], ver: [FR.get(pana), polvoI], niebla: NIEB,
  on(t) { put(pana, PP.x, PP.z, 0.6); pana.setFace('triste'); pana.pose({ ...ANIM.idle(t), armL: [-1.2, 0, -0.1], armR: [-1.0, 0, 0.42], head: [0.45, 0, 0] }); },
  post() { frPanAbre(1); FR.get(pana).userData.nube.visible = false; },
  cam: (t, u) => { const f = FR.get(pana); f.getWorldPosition(_a); return { pos: [_a.x - 0.35, _a.y + 0.55, _a.z + 0.85 - 0.05 * u], look: [_a.x + 0.05, _a.y - 0.05, _a.z], fov: 46 }; } });
plano({ t: T_SE, set: plzN, cast: [pana], ver: [FR.get(pana)], niebla: NIEB,
  on(t) { put(pana, PP.x, PP.z, 0.6); pana.setFace('triste'); pana.pose({ ...ANIM.idle(t), armL: [-1.35, 0, -0.1], armR: [-0.3, 0, 0.1], head: [0.4, 0, 0.08] }); },
  post() { frPanAbre(1); FR.get(pana).userData.nube.visible = false; },
  cam: enc(PP, YA, { d: 1.6, yaw: 0.9, lado: 0.1, fov: 40, arriba: 0.34 }) });
// el polvo de la nubecita del panadero, en el mundo
{ const f0 = () => { const p = posR(pana); return [p.x + 0.35, 1.45, p.z + 0.55]; }; lanzarPolvo(F[34].start + 0.05, f0(), { n: 30, r: 0.12, dur: 1.8 }); }
// 35 · "El de la alcaldesa, igual." (abre el suyo: un "hu" mínimo, una pelusa)
const PA = posR(alc);
plano({ t: F[35].start, set: plzN, cast: [alc], ver: [FR.get(alc), huDebil], niebla: NIEB,
  on(t) { put(alc, PA.x, PA.z, -0.7); alc.setFace('triste'); alc.pose({ ...ANIM.idle(t), armL: [-1.25, 0, -0.1], armR: [-1.5, 0, 0.35], head: [0.3, 0, 0] }); },
  post(t) { alc.hand('L', _a); const f = FR.get(alc); f.position.set(_a.x, _a.y - f.userData.H * 0.5, _a.z); f.rotation.set(0, alc.root.rotation.y, 0); nubeSale(f, t, F[35].start + 0.25, { sube: 0.25, adel: 0.2 });
    f.userData.nube.scale.multiplyScalar(0.5); pop(huDebil, alc, t, F[35].start + 0.3, F[35].start + 0.8, { sube: -0.1, lado: -0.2, s: 0.5 }); },
  cam: enc(PA, YA, { d: 1.55, yaw: -0.5, lado: -0.1, fov: 40, arriba: 0.34 }) });
sfx(F[35].start + 0.25, 'puff', 0.15);
// 36 · "Y el de la señora del bingo." (la abuela abre el suyo: humito)  "Y todos." (montaje: frascos que se abren y sueltan humito, sin ruido)
const T_YT = W(36, 'y', 'and', 1, 1);
const PB = posR(abu);
plano({ t: F[36].start, set: plzN, cast: [abu], ver: [FR.get(abu)], niebla: NIEB,
  on(t) { put(abu, PB.x, PB.z, 0.9); abu.setFace('triste'); abu.pose({ ...ANIM.idle(t), armL: [-1.25, 0, -0.1], armR: [-1.5, 0, 0.35], head: [0.3, 0, 0] }); },
  post(t) { abu.hand('L', _a); const f = FR.get(abu); f.position.set(_a.x, _a.y - f.userData.H * 0.5, _a.z); f.rotation.set(0, abu.root.rotation.y, 0); nubeSale(f, t, F[36].start + 0.15, { sube: 0.3, adel: 0.25, tos: false }); },
  cam: (t, u) => { const f = FR.get(abu); f.getWorldPosition(_a); return { pos: [_a.x + 0.4, _a.y + 0.4, _a.z + 0.75 - 0.05 * u], look: [_a.x, _a.y + 0.15, _a.z], fov: 44 }; } });
const ABREN = [vec[0], vec[2], vec[3], vec[4], vec[5]];
plano({ t: T_YT, set: plzN, cast: RON, ver: [...frRonda, ...farolitos], niebla: NIEB,
  on(t) { ronda(t, 'triste', j => ({ armL: [-1.25, 0, -0.1], armR: [-1.3, 0, 0.3], head: [0.35, 0, 0] })); },
  post(t) { conFrascoR(); RONDA.forEach(([c], j) => { const f = FR.get(c); if (c === pana || c === alc || c === abu) { f.userData.abrir(1); f.userData.nube.visible = false; return; } nubeSale(f, t, T_YT + 0.08 * j, { sube: 0.3, adel: 0.2, tos: false }); }); farolesR([]); },
  cam: cam2([LC.x, 2.4, LC.z + 2.6], [LC.x, 0.9, LC.z - 0.5], [LC.x, 2.3, LC.z + 2.4], [LC.x, 0.9, LC.z - 0.5], 52) });
sfx(T_YT + 0.1, 'puff', 0.12);
// 37 · "Me miraron a mí." (todos giran la cabeza hacia Lola)
const T37s = Math.max(F[37].start, T_YT + 0.6), T37 = T37s + 0.25 * (F[37].end - T37s);
plano({ t: T37s,
 set: plzN, cast: [lola, ...RON], ver: [...frRonda, soga], niebla: NIEB,
  on(t) { const g = sm(t, T37, T37 + 0.25); ronda(t, 'neutral', j => ({ armL: [-0.3, 0, -0.1], head: [0.1 * (1 - g), 0, 0] }), RON, LC); lolaC(t, 'sorprendida', { ...brazosSoga(0.6), head: [0, 0.3 * sin(t * 2), 0] }); },
  post() { conFrascoR(); RONDA.forEach(([c]) => { const f = FR.get(c); f.userData.abrir(1); f.userData.nube.visible = false; }); sogaCuelga(); },
  cam: cam2([LC.x + 0.3, 1.75, LC.z + 2.7], [LC.x, 0.85, LC.z - 0.5], [LC.x + 0.28, 1.72, LC.z + 2.55], [LC.x, 0.85, LC.z - 0.5], 50), zoom: 1 });
sfx(T37, 'whoosh', 0.35);

// ================================================ 38-47 · LOLA SIN VOZ ================================================
const frAbiertos = () => { conFrascoR(); RONDA.forEach(([c]) => { const f = FR.get(c); f.userData.abrir(1); f.userData.nube.visible = false; }); };
// 38 · "Yo no tenía frasco." (las manos vacías, en el centro)
plano({ t: F[38].start, set: plzN, cast: [lola, ...RON], ver: [...frRonda], niebla: NIEB,
  on(t, u) { ronda(t, 'neutral'); const e = EASE.back(lin(u, 0.05, 0.35)); lolaC(t, 'triste', { armL: [-0.5 * e, 0, 0.55 * e], armR: [-0.5 * e, 0, -0.55 * e], head: [0.2, 0, 0] }); },
  post() { frAbiertos(); },
  cam: enc(LC, YL, { d: 2.4, lado: 0.15, fov: 44, arriba: 0.22 }) });
// 39 · "Y estaba ronca." (se toca la garganta)  "Los había dicho todos." (Tito en su hombro la mira)
const T_LOS = W(39, 'los', 'id', 0, 0);
plano({ t: F[39].start, set: plzN, cast: [lola], ver: [tito.g], niebla: NIEB,
  on(t) { lolaC(t, 'triste', { armR: [-2.25, 0, 0.5], head: [-0.15, 0, 0.05] }); }, post(t) { tito_hombro(t, { mira: [0.4, -0.5] }); },
  cam: enc(LC, YL, { d: 1.35, yaw: -0.2, lado: -0.04, fov: 38, acerca: 0.1, arriba: 0.38 }) });
plano({ t: T_LOS, set: plzN, cast: [lola], ver: [tito.g], niebla: NIEB,
  on(t) { lolaC(t, 'triste', { armR: [-1.6, 0, 0.35], head: [0.25, 0.3, 0] }); }, post(t) { tito_hombro(t, { mira: [0.5, -0.6], an: {} }); tito.hd && (tito.hd.rotation.z += 0.35); },
  cam: (t, u) => { tito.g.getWorldPosition(_a); return { pos: [_a.x + 0.6, _a.y + 0.12, _a.z + 0.55 - 0.04 * u], look: [_a.x - 0.12, _a.y + 0.06, _a.z], fov: 40 }; } });
// 40 · "Lo intenté igual." (toma aire, mira a la niebla)
plano({ t: F[40].start, set: plzN, cast: [lola], ver: [tito.g], niebla: NIEB,
  on(t, u) { const b = sm(u, 0.1, 0.7); lolaC(t, 'neutral', { lean: -0.12 * b, head: [-0.2 * b, 0, 0], armL: [-0.2, 0, 0.3 * b], armR: [-0.2, 0, -0.3 * b], y: 0.01 * b }, PI - 0.2); },
  post(t) { tito_hombro(t, { mira: [0.1, 0.4] }); },
  cam: (t, u) => { lola.headTop(_a); return { pos: [_a.x - 0.55, _a.y - 0.25, _a.z - 0.9 + 0.08 * u], look: [_a.x + 0.5, _a.y - 0.2, _a.z + 2], fov: 42 }; } });
sfx(F[40].start + 0.1, 'whoosh', 0.12);
// 41 · "No salió nada." (primer plano: boca abierta, sin sonido; sin música)
plano({ t: F[41].start, set: plzN, cast: [lola], ver: [], niebla: NIEB,
  on(t, u) { lolaC(t, 'grito', { lean: 0.08, head: [0.08, 0, 0.02 * sin(t * 30)], armL: [-0.1, 0, 0.25], armR: [-0.1, 0, -0.25], crouch: 0.05 }, -0.1); },
  cam: (t, u) => { lola.headTop(_a); return { pos: [_a.x - 0.05, _a.y - 0.28, _a.z + 1.3 - 0.1 * u], look: [_a.x, _a.y - 0.36, _a.z], fov: 40 }; } });
// 42 · "La alcaldesa no dijo 'te avisé'." (baja la mirada; abraza el frasco vacío)
plano({ t: F[42].start, set: plzN, cast: [alc], ver: [FR.get(alc)], niebla: NIEB,
  on(t) { put(alc, PA.x, PA.z, -0.7); alc.setFace('triste'); alc.pose({ ...ANIM.idle(t), ...pecho(1.1), head: [0.4, 0, 0.05] }); },
  post() { const f = FR.get(alc); frascoPecho(f, alc); f.userData.abrir(1); f.userData.nube.visible = false; },
  cam: enc(PA, YA, { d: 1.55, yaw: -0.2, lado: 0.05, fov: 40, arriba: 0.35 }) });
// 43 · "Bajó el frasco." (lo deja en el borde de la fuente)  "Y me preguntó cómo se hace." (se agacha a la altura de Lola)
const T_PREG = W(43, 'y', 'and', 0, 0);
const RIMF = { x: LC.x + 0.85, z: FU.z + RR - 0.02 };
plano({ t: F[43].start, set: plzN, cast: [alc], ver: [FR.get(alc)], niebla: NIEB,
  on(t, u) { const e = sm(u, 0.15, 0.75); put(alc, RIMF.x + 0.05, RIMF.z + 0.62, PI); alc.setFace('triste'); alc.pose({ ...ANIM.idle(t), armL: [-1.1 - 0.2 * e, 0, -0.3], armR: [-1.1 - 0.2 * e, 0, 0.3], lean: 0.35 * e, crouch: 0.12 * e, head: [0.35, 0, 0] }); },
  post(t, u) { const f = FR.get(alc); f.userData.abrir(1); f.userData.nube.visible = false; const e = sm(u, 0.15, 0.75); frascoPecho(f, alc); _a.copy(f.position); f.position.lerp(_b.set(RIMF.x, RIM, RIMF.z), e); f.rotation.set(0, PI, 0); },
  cam: cam2([RIMF.x + 0.6, 1.3, RIMF.z - 0.9], [RIMF.x, 0.9, RIMF.z + 0.45], [RIMF.x + 0.55, 1.28, RIMF.z - 0.82], [RIMF.x, 0.9, RIMF.z + 0.45], 50), zoom: 1 });

const AGA = { x: LC.x + 0.55, z: LC.z - 0.25 };
plano({ t: T_PREG, set: plzN, cast: [alc, lola], ver: [FR.get(alc), tito.g], niebla: NIEB,
  on(t, u) { const e = sm(u, 0.0, 0.4); put(alc, AGA.x, AGA.z, -PI / 2 - 0.35); alc.setFace('triste'); alc.pose({ ...ANIM.idle(t), crouch: 0.45 * e, lean: 0.15 * e, armL: [-0.6, 0, -0.1], armR: [-0.6, 0, 0.1], head: [0.1, 0, 0.06] });
    lolaC(t, 'sorprendida', { head: [0, 0.2, 0] }, PI / 2 - 0.35); },
  post(t) { const f = FR.get(alc); f.position.set(RIMF.x, RIM, RIMF.z); f.userData.abrir(1); f.userData.nube.visible = false; tito_hombro(t); },
  cam: cam2([LC.x - 0.5, 0.95, LC.z + 1.5], [LC.x + 0.35, 0.8, LC.z - 0.15], [LC.x - 0.45, 0.94, LC.z + 1.38], [LC.x + 0.35, 0.8, LC.z - 0.15], 44) });
// 44 · "Les dije, sin voz: no se guarda." (mueve los labios sin sonido; el pueblo la mira)
plano({ t: F[44].start, set: plzN, cast: [lola, ...RON], ver: [...frRonda, tito.g], niebla: NIEB,
  on(t) { ronda(t, 'neutral', () => ({ lean: 0.08, head: [0.15, 0, 0] })); lolaC(t, 'hablando', { ...ANIM.talk(t), head: [0.0, 0.3 * sin(t * 0.8), 0] }); },
  post(t) { frAbiertos(); tito_hombro(t); },
  cam: enc(LC, YL, { d: 1.9, yaw: 0.35, lado: 0.1, fov: 42, arriba: 0.3 }) });
// 45 · "Se dice." (primer plano, decidida; A CÁMARA)
plano({ t: F[45].start, set: plzN, cast: [lola], ver: [tito.g], niebla: NIEB,
  on(t) { lolaC(t, 'enojada', { head: [0.02, 0, -0.05], armL: [-0.15, 0, 0.15], armR: [-0.15, 0, -0.15] }); }, post(t) { tito_hombro(t, { mira: [0.0, 0.5] }); },
  cam: enc(LC, YL, { d: 1.25, lado: -0.03, fov: 38, acerca: 0.1, arriba: 0.38 }) });
sfx(F[45].start, 'boom', 0.12);
// 46 · "Yo marco." (levanta la soga)  "Ustedes lo dicen." (señala al pueblo)
const T_UST = W(46, 'ustedes', 'you');
plano({ t: F[46].start, set: plzN, cast: [lola], ver: [soga, tito.g], niebla: NIEB,
  on(t, u) { const e = EASE.back(lin(u, 0.05, 0.4)); lolaC(t, 'picara', { armL: [-0.4 - 1.8 * e, 0, 0.3], armR: [-0.4 - 1.8 * e, 0, -0.3], head: [-0.1, 0, 0] }); }, post(t) { sogaEn(lola, 0, 1); tito_hombro(t); },
  cam: cam2([LC.x + 0.5, 0.45, LC.z + 1.6], [LC.x, 1.0, LC.z], [LC.x + 0.45, 0.46, LC.z + 1.5], [LC.x, 1.0, LC.z], 48) });
plano({ t: T_UST, set: plzN, cast: [lola, ...RON], ver: [...frRonda, soga, tito.g], niebla: NIEB,
  on(t, u) { ronda(t, 'sorprendida'); const e = EASE.back(lin(u, 0.05, 0.4)); lolaC(t, 'picara', { armR: [-1.5 * e, 0, -0.2], armL: [-0.4, 0, 0.3], head: [0, 0.4 * sin(t * 2.5), 0] }, 0.3); },
  post(t) { frAbiertos(); sogaCuelga(); tito_hombro(t); },
  cam: cam2([LC.x - 0.5, 1.2, LC.z + 2.3], [LC.x + 0.3, 0.95, LC.z - 0.8], [LC.x - 0.45, 1.18, LC.z + 2.15], [LC.x + 0.3, 0.95, LC.z - 0.8], 50) });
// 47 · "Juntos. Aunque salga mal." (se miran y se toman de las manos de a dos)
const T_AUN = W(47, 'aunque', 'even');
const PARES = [[pana, abu], [alc, vec[0]], [vec[1], vec[5]], [vec[2], vec[4]]];
const manos = (t, e) => PARES.forEach(([a, b], j) => { for (const [c, o, s] of [[a, b, 1], [b, a, -1]]) { const p = posR(c), q = posR(o); put(c, p.x + (q.x - p.x) * 0.18 * e, p.z + (q.z - p.z) * 0.18 * e, hacia(p, q) * e + hacia(p, LC) * (1 - e));
  c.setFace(e > 0.5 ? 'feliz' : 'neutral'); c.pose({ ...ANIM.idle(t, j), armL: [-0.55 * e, 0, s > 0 ? 0.2 : -0.2], armR: [-0.55 * e, 0, s > 0 ? 0.2 : -0.2], head: [0.1, 0, 0] }); } });
plano({ t: F[47].start, set: plzN, cast: RON, ver: [], niebla: NIEB,
  on(t, u) { ronda(t, 'neutral', j => ({ head: [0.1, 0.5 * sin(t * 2 + j), 0] })); },
  cam: cam2([LC.x + 1.8, 1.35, LC.z + 1.5], [LC.x - 0.3, 1.0, LC.z - 0.7], [LC.x + 1.7, 1.33, LC.z + 1.4], [LC.x - 0.3, 1.0, LC.z - 0.7], 48) });
plano({ t: T_AUN, set: plzN, cast: RON, ver: [], niebla: NIEB,
  on(t, u) { const e = EASE.inOut(lin(u, 0.05, 0.5)); manos(t, e); vec[3].root.visible = true; put(vec[3], posR(vec[3]).x, posR(vec[3]).z, hacia(posR(vec[3]), LC)); vec[3].setFace('feliz'); vec[3].pose(ANIM.idle(t, 3)); },
  cam: cam2([LC.x - 1.2, 1.25, LC.z + 2.0], [LC.x + 0.2, 0.95, LC.z - 0.8], [LC.x - 1.1, 1.24, LC.z + 1.85], [LC.x + 0.2, 0.95, LC.z - 0.8], 48) });

// ================================================ 48-51 · EL CORO ================================================
// Lola, muda, marca el ritmo: la soga pega en el piso EN cada ataque; el pueblo canta (archivo del coro, mismos ataques)
const sogaPiso = (gs, V0) => t => -2 * PI * vueltasTrio(t, gs.map(g => g + 0.06), V0);
const marca = (t, gs, ph, extra = {}) => { const s = aprieta(t, gs), b = 0.1 * sin(ph);
  return { ...ANIM.idle(t), armL: [-0.42 + b, 0, 0.34 + 0.05 * cos(ph)], armR: [-0.42 + b, 0, -0.34 - 0.05 * cos(ph)], crouch: 0.12 * s, lean: 0.06 * s, head: [0.12 * s, 0, 0], ...extra }; };
const canta = (t, gs, j, junto) => { const s = saltitoHuss(t, gs.map(g => g + (junto ? 0 : 0.04 * ((j * 7) % 3 - 1))), { alto: 0.03, sube: 0.08, cae: 0.08, aplaste: 0.08 });
  return { ...ANIM.idle(t, j), armL: [-0.55, 0, -0.15], armR: [-0.55, 0, 0.15], y: s.y, crouch: s.crouch, head: [-0.2, 0.06 * sin(j), 0] }; };
const pares = (t, gs, junto) => PARES.forEach(([a, b], j) => { for (const [c, o, s2] of [[a, b, 1], [b, a, -1]]) { const p = posR(c), q = posR(o); put(c, p.x + (q.x - p.x) * 0.18, p.z + (q.z - p.z) * 0.18, hacia(p, LC) * 0.6 + hacia(p, q) * 0.4);
  c.setFace(t > gs[0] - 0.05 && t < gs[2] + 0.3 ? 'grito' : (junto ? 'feliz' : 'neutral')); c.pose({ ...canta(t, gs, j * 2 + (s2 > 0 ? 0 : 1), junto), armL: [-0.5, 0, s2 > 0 ? 0.25 : -0.25], armR: [-0.5, 0, s2 > 0 ? 0.25 : -0.25] }); } });
const v3c = (t, gs, junto) => { const p = posR(vec[3]); put(vec[3], p.x, p.z, hacia(p, LC)); vec[3].setFace('grito'); vec[3].pose(canta(t, gs, 3, junto)); };
const golpePiso = (gs) => gs.forEach(g => { H.puf(g, [LC.x + 0.05, 0.02, LC.z + 0.35], { n: 5, r: 0.2, size: 0.06, sube: 0.06, dur: 0.4 }); sfx(g, 'thud', 0.3); });
// 48 · coro 1: desparejo y desafinado; la niebla se abre un poquito con cada huss
const g48 = GS(48), ph48 = sogaPiso(g48, 6);
const abreNiebla = (gs, base, paso) => t => base + paso * gs.reduce((s, g) => s + sm(t, g, g + 0.25), 0);
const N48 = { ...NIEB, far: abreNiebla(g48, 13, 1.5), dens: t => 1 - 0.1 * g48.reduce((s, g) => s + sm(t, g, g + 0.25), 0) };
trioHuss(48, { set: plzN, cast: [lola, ...RON], ver: [soga, tito.g], niebla: N48 }, [
  enc(LC, YL, { d: 2.2, lado: 0.3, fov: 46, acerca: 0.1, arriba: 0.2 }),
  (t) => { const p = posR(pana); return { pos: [LC.x - 0.2, 1.35, LC.z + 0.7], look: [p.x, 1.15, p.z], fov: 46 }; },
  cam2([LC.x, 2.6, LC.z + 3.6], [LC.x, 0.7, LC.z - 0.6], [LC.x, 2.5, LC.z + 3.4], [LC.x, 0.7, LC.z - 0.6], 54),
], (t, j) => { pares(t, g48, false); v3c(t, g48, false); lolaC(t, 'enojada', marca(t, g48, ph48(t)), 0); },
(t, j) => { sogaEn(lola, ph48(t), 0); tito_hombro(t); }, { amp: 0.02, vol: 0.3 });
golpePiso(g48);
// 49 · "Salió horrible." (el panadero desafinado, la alcaldesa a destiempo: caras de vergüenza)
plano({ t: F[49].start, set: plzN, cast: [pana, abu, alc, vec[0]], ver: [], niebla: { ...NIEB, far: 17.5 },
  on(t, u) { pares(t, [F[49].start - 1, F[49].start - 0.8, F[49].start - 0.6], false); for (const c of [pana, abu, alc, vec[0]]) c.setFace('triste'); pana.pose({ ...ANIM.idle(t), armL: [-0.5, 0, 0.25], armR: [-2.5, 0, 0.5], head: [0.3, 0, 0] }); },
  cam: (t, u) => { const p = posR(pana); return { pos: [LC.x + 0.35, 1.5, LC.z + 0.95 - 0.06 * u], look: [p.x, 1.2, p.z], fov: 44 }; } });
// 50 · "Otra vez." (Lola levanta la soga de nuevo)
plano({ t: F[50].start, set: plzN, cast: [lola], ver: [soga, tito.g], niebla: { ...NIEB, far: 17.5 },
  on(t, u) { const e = EASE.back(lin(u, 0.05, 0.45)); lolaC(t, 'enojada', { armL: [-0.42 - 1.6 * e, 0, 0.34], armR: [-0.42 - 1.6 * e, 0, -0.34], head: [-0.05, 0, 0.05] }, -0.2); }, post(t) { sogaEn(lola, 0, 1 - 0.6 * sm(t, F[50].start, F[50].end)); tito_hombro(t); },
  cam: enc(LC, YL, { d: 1.6, yaw: -0.4, lado: -0.05, fov: 40, arriba: 0.3 }) });
// 51 · coro 2: más junto y más fuerte; el sonido viaja en anillos por la niebla
const g51 = GS(51), ph51 = sogaPiso(g51, 9);
const N51 = { ...NIEB, far: abreNiebla(g51, 17.5, 2.5), dens: t => 0.7 - 0.12 * g51.reduce((s, g) => s + sm(t, g, g + 0.25), 0) };
trioHuss(51, { set: plzN, cast: [lola, ...RON], ver: [soga, tito.g, ...ANI], niebla: N51 }, [
  cam2([LC.x - 0.4, 0.6, LC.z + 2.0], [LC.x, 0.95, LC.z - 0.5], [LC.x - 0.35, 0.6, LC.z + 1.85], [LC.x, 0.95, LC.z - 0.5], 50),
  enc(LC, YL, { d: 2.4, yaw: 0.5, lado: 0.2, fov: 46, acerca: 0.15, arriba: 0.22 }),
  cam2([LC.x + 2.5, 3.5, LC.z + 4.5], [LC.x, 0.6, LC.z - 1.0], [LC.x + 2.6, 3.8, LC.z + 4.8], [LC.x, 0.6, LC.z - 1.0], 58),
], (t, j) => { pares(t, g51, true); v3c(t, g51, true); lolaC(t, 'grito', marca(t, g51, ph51(t)), 0); },
(t, j) => { sogaEn(lola, ph51(t), 0); tito_hombro(t); }, { amp: 0.035, vol: 0.35 });
golpePiso(g51); g51.forEach(g => lanzarAnillo(g, LC, { dur: 1.5, R: 9, y: 1.3 }));

// ================================================ 52-58 · EL CARTERO VUELVE ================================================
// 52 · "Y desde las lomas, un timbre." (niebla en las lomas; un ring más cerca, de un solo lado)
plano({ t: F[52].start, set: afu, cast: [], ver: [ringT[1]], niebla: { ...NLOM, far: 14, dens: 0.9 },
  post(t) { ringPop(t, ringT[1], mitad(52, 0.45), 1.0, 1.3, 4.5); ringT[1].scale.multiplyScalar(1.4); },
  cam: cam2([-0.3, 1.3, 0.5], [0.6, 1.1, 8], [0.4, 1.25, 1.6], [0.9, 1.1, 8], 46) });
sfx(mitad(52, 0.45), 'clang', 0.3);
// 53 · "Más cerca." (plaza: un faro de bicicleta aparece en la niebla)
const ENT = { x: -1.2, z: 5.5 };
plano({ t: F[53].start, set: plzN, cast: [], ver: [biciG, frCart, pañuelo], niebla: { ...NIEB, near: 1.5, far: 11, dens: 0.8, centro: ENT },
  on(t, u) { biciG.position.set(ENT.x, 0, ENT.z + 2.5 - 1.2 * u); biciG.rotation.set(0, -PI / 2 + 0.25, 0); rayos.forEach(r => { r.rotation.z = t * 3; }); },
  post() { frascoManubrio(); faro.visible = true; faro.scale.setScalar(1.3); },
  cam: cam2([LC.x + 0.6, 1.1, LC.z + 0.6], [ENT.x, 0.75, ENT.z + 2], [LC.x + 0.1, 1.0, LC.z + 1.4], [ENT.x, 0.75, ENT.z + 2], 42) });
sfx(F[53].start + 0.1, 'clang', 0.35); sfx(F[53].start + 0.2, 'roll', 0.25);
// 54 · "Llegó el cartero." (entra a la plaza empujando la bici)  "Lleno de barro." (de cerca: embarrado, el frasco todavía atado)
const T_LLE = W(54, 'lleno', 'covered');
const empuja = (t, x, z, yaw, d, cara0 = 'triste') => { biciG.position.set(x + sin(yaw + PI / 2) * 0.0, 0, z); biciG.rotation.set(0, yaw - PI / 2, 0); rayos.forEach(r => { r.rotation.z = -d / 0.3; });
  const lx = x + cos(yaw) * 0.45, lz = z - sin(yaw) * 0.45; put(cartB, lx - sin(yaw) * 0.2, lz - cos(yaw) * 0.2, yaw); cartB.setFace(cara0); cartB.pose({ ...ANIM.step(cartB, d), armL: [-1.0, 0, -0.05], armR: [-1.0, 0, 0.05], lean: 0.12 }); };
const CEN = { x: LC.x - 0.9, z: LC.z + 1.9 };
plano({ t: F[54].start, set: plzN, cast: [cartB, lola, ...RON], ver: [biciG, frCart, pañuelo, tito.g, soga], niebla: { ...NIEB, far: 22, dens: 0.5 },
  on(t, u) { const d = 1.4 * u; empuja(t, CEN.x - 0.4, CEN.z + 1.5 - d, PI, d); ronda(t, 'sorprendida', () => ({}), RON, CEN); lolaC(t, 'sorprendida', { head: [0, 0, 0] }, 0.6); },
  post(t) { frascoManubrio(); tito_hombro(t); sogaCuelga(); faro.visible = true; faro.scale.setScalar(0.6); },
  cam: cam2([LC.x + 0.3, 1.4, LC.z + 4.4], [CEN.x - 1.0, 0.95, CEN.z], [LC.x + 0.28, 1.38, LC.z + 4.2], [CEN.x - 1.0, 0.95, CEN.z], 50), zoom: 1 });
plano({ t: T_LLE, set: plzN, cast: [cartB], ver: [biciG, frCart, pañuelo], niebla: { ...NIEB, far: 22, dens: 0.5 },
  on(t, u) { empuja(t, CEN.x - 0.4, CEN.z + 0.1 - 0.3 * u, PI, 1.4 + 0.3 * u, 'triste'); },
  post() { frascoManubrio(); faro.visible = true; faro.scale.setScalar(0.6); },
  cam: (t, u) => { cartB.headTop(_a); return { pos: [_a.x - 0.75, _a.y - 0.35, _a.z - 1.1 + 0.08 * u], look: [_a.x + 0.1, _a.y - 0.45, _a.z], fov: 46 }; } });
sfx(F[54].start + 0.1, 'step', 0.25); sfx(T_LLE + 0.1, 'step', 0.25);
// 55 · "'Los seguí a ustedes', dijo." (abraza a la alcaldesa y al panadero)
const ABZ = { x: LC.x + 0.1, z: LC.z + 0.9 };
plano({ t: F[55].start, set: plzN, cast: [cartB, alc, pana], ver: [], niebla: { ...NIEB, far: 22, dens: 0.4 },
  on(t, u) { const e = sm(u, 0.1, 0.4); put(cartB, ABZ.x, ABZ.z, PI - 0.7); cartB.setFace('feliz'); cartB.pose({ ...ANIM.idle(t), armL: [-1.4 * e, 0, -0.6 * e], armR: [-1.4 * e, 0, 0.6 * e], lean: 0.1 * e });
    put(alc, ABZ.x - 0.33, ABZ.z - 0.42, 0.3); alc.setFace('risa'); alc.pose({ ...ANIM.idle(t), armR: [-1.3 * e, 0, 0.5 * e], armL: [-0.3, 0, -0.1] });
    put(pana, ABZ.x - 0.48, ABZ.z + 0.08, PI / 2); pana.setFace('risa'); pana.pose({ ...ANIM.idle(t, 2), armL: [-1.3 * e, 0, -0.5 * e], armR: [-0.3, 0, 0.1] }); },
  cam: cam2([ABZ.x + 1.75, 1.45, ABZ.z - 0.2], [ABZ.x - 0.1, 1.1, ABZ.z - 0.2], [ABZ.x + 1.65, 1.44, ABZ.z - 0.2], [ABZ.x - 0.1, 1.1, ABZ.z - 0.2], 46) });
// 56 · "'Nunca los había escuchado.'" (mira a cada vecino; ellos se miran entre sí, sorprendidos)
plano({ t: F[56].start, set: plzN, cast: [cartB, ...RON], ver: [], niebla: { ...NIEB, far: 22, dens: 0.4 },
  on(t, u) { put(cartB, ABZ.x, ABZ.z, hacia(ABZ, { x: ABZ.x + 1.9, z: ABZ.z + 0.5 }) - 0.4 + 0.5 * sin(t * 1.6)); cartB.setFace('feliz'); cartB.pose({ ...ANIM.talk(t) });
    ronda(t, 'sorprendida', j => ({ head: [0, 0.6 * sin(j * 1.7 + 1), 0] }), RON, ABZ); },
  cam: cam2([ABZ.x + 1.9, 1.5, ABZ.z + 0.5], [ABZ.x - 0.3, 1.05, ABZ.z - 0.6], [ABZ.x + 1.8, 1.48, ABZ.z + 0.45], [ABZ.x - 0.3, 1.05, ABZ.z - 0.6], 50) });
// 57 · "Su frasco seguía cerrado." (desata el frasco del manubrio)  "Ya no le hacía falta." (lo deja en el borde de la fuente, sin abrir)
const T_YA = W(57, 'ya', 'he');
const BIC = { x: LC.x - 1.2, z: LC.z + 1.0 };
plano({ t: F[57].start, set: plzN, cast: [cartB], ver: [biciG, frCart, pañuelo], niebla: { ...NIEB, far: 22, dens: 0.35 },
  on(t, u) { biciG.position.set(BIC.x, 0, BIC.z); biciG.rotation.set(0, PI / 2 - 0.3, 0); put(cartB, BIC.x - 0.2, BIC.z + 0.55, PI - 0.1); cartB.setFace('neutral'); cartB.pose({ ...ANIM.idle(t), armL: [-1.4, 0, -0.1], armR: [-1.4 + 0.2 * sin(t * 12) * (u < 0.6 ? 1 : 0), 0, 0.2], head: [0.45, 0, 0] }); },
  post(t, u) { frascoManubrio(); if (u > 0.6) { cartB.hand('L', _a); frCart.position.set(_a.x, _a.y - 0.12, _a.z); } pañuelo.visible = u < 0.65; },
  cam: (t, u) => { biciG.updateMatrixWorld(); _a.copy(MANU).applyMatrix4(biciG.matrixWorld); frCart.getWorldPosition(_b); _a.lerp(_b, 0.5); return { pos: [_a.x + 1.0, _a.y + 0.25, _a.z + 0.15 - 0.05 * u], look: [_a.x, _a.y + 0.05, _a.z + 0.15], fov: 44 }; } });
const RIMC = { x: LC.x - 0.55, z: FU.z + RR - 0.02 };
plano({ t: T_YA, set: plzN, cast: [cartB], ver: [frCart, FR.get(alc)], niebla: { ...NIEB, far: 22, dens: 0.35 },
  on(t, u) { const e = sm(u, 0.1, 0.6); put(cartB, RIMC.x, RIMC.z + 0.6, hacia({ x: RIMC.x, z: RIMC.z + 0.6 }, { x: RIMC.x + 1.5, z: RIMC.z + 0.55 }) - 0.9);
 cartB.setFace(u > 0.6 ? 'feliz' : 'neutral'); cartB.pose({ ...ANIM.idle(t), armL: [-1.1 - 0.15 * e, 0, -0.1], lean: 0.1 * e, crouch: 0.06 * e, head: [0.25, -0.3, 0] }); },
  post(t, u) { const e = sm(u, 0.1, 0.6); cartB.hand('L', _a); _a.y -= 0.12; frCart.position.copy(_a).lerp(_b.set(RIMC.x, RIM, RIMC.z), e); frCart.rotation.set(0, PI, 0);
    const f = FR.get(alc); f.position.set(RIMF.x, RIM, RIMF.z); f.rotation.set(0, PI, 0); f.userData.abrir(1); f.userData.nube.visible = false; },
  cam: cam2([RIMC.x + 2.5, 1.3, RIMC.z + 1.1], [RIMC.x + 0.1, 0.72, RIMC.z + 0.3], [RIMC.x + 2.4, 1.28, RIMC.z + 1.08], [RIMC.x + 0.1, 0.72, RIMC.z + 0.3], 46) });




sfx(T_YA + 0.4, 'clang', 0.2);

// ================================================ 58-62 · AL OTRO DÍA (desenlace + respuesta al gancho) ================================================
// 58 · "Al otro día, los frascos eran macetas." (ventanas al sol: frascos con flores)
const FAC = [fachadaVentanas({ cols: 3, pisos: 2, pared: 0xf2cf5b, postigos: 0x1d6fb8, seed: 5 }), fachadaVentanas({ cols: 3, pisos: 2, pared: 0x8cc76a, postigos: 0xe63946, seed: 2 })];
const FACX = [-22, -27.6]; FAC.forEach((f, i) => { f.group.position.set(FACX[i], 0, -0.55); E.prop(f.group); });
const ponerFlores = () => { let n = 0; FAC.forEach((f, i) => f.anchors.ventanas.forEach((row, fl) => row.forEach(v => { if (n >= frFlores.length) return; const m = frFlores[n++]; m.position.set(FACX[i] + v.x, fl * f.dims.FH + f.dims.sill + 0.02, -0.55 + 0.08); m.rotation.set(0, 0, 0); m.visible = true; }))); };
plano({ t: F[58].start, set: cal, cast: [], ver: [...FAC.map(f => f.group), ...frFlores],
  post() { ponerFlores(); },
  cam: cam2([-20.9, 1.25, 3.6], [-21.4, 0.85, -0.6], [-23.1, 1.25, 3.6], [-23.0, 0.85, -0.6], 52), zoom: 1 });


sfx(F[58].start + 0.1, 'pop', 0.25); sfx(F[58].start + 0.4, 'pop', 0.2);
// 59 · "Y nadie guarda el último." (plaza de mañana: los vecinos salen y cruzan la plaza, contentos)
const PAS = [[vec[0], -6.2, 0.6, 1, 0.42], [abu, -1.0, -0.4, -1, 0.33], [vec[1], -5.0, -0.9, 1, 0.38], [pana, -2.2, 1.0, -1, 0.36], [vec[3], -7.0, 1.9, 1, 0.45], [alc, -1.6, -1.6, -1, 0.3], [cart, -4.4, -2.2, 1, 0.4]];
const pasean = (t, f = 'feliz', t0 = -3) => PAS.forEach(([c, x0, z, dir, v], j) => { const d = v * (t - t0); put(c, x0 + dir * d, z, dir > 0 ? PI / 2 : -PI / 2); c.setFace(typeof f === 'function' ? f(j) : f);
  c.pose({ ...ANIM.step(c, d), head: [0.04, 0.25 * sin(t * 0.7 + j), 0], ...(j % 3 === 0 ? { armR: [0, 0, -2.4 + 0.3 * sin(t * 9 + j)] } : {}) }); });
const PASC = PAS.map(p => p[0]);
plano({ t: F[59].start, set: plz, cast: PASC, ver: [],
  on(t) { pasean(t, j => (j % 2 ? 'feliz' : 'risa'), F[59].start - 6); },
  cam: cam2([-3.4, 1.3, 3.6], [-3.0, 1.0, -0.6], [-3.3, 1.28, 3.35], [-3.0, 1.0, -0.6], 50) });
// 60 · "Se dice el primero." (Lola, con la voz de vuelta, en el medio de la plaza; A CÁMARA)  "Todas las mañanas." (más cerca)
const T_TOD = W(60, 'todas', 'every');
const LP = { x: -3.0, z: 2.2 };
plano({ t: F[60].start, set: plz, cast: [lola, ...PASC], ver: [soga, tito.g],
  on(t) { pasean(t, 'feliz', F[59].start - 6); put(lola, LP.x, LP.z, 0); lola.setFace('feliz'); lola.pose(lolaIdle(t, { ...brazosSoga(0.8), head: [0.02, 0, 0.06] })); },
  post(t) { sogaCuelga(); tito_hombro(t, { mira: [0.0, 0.3] }); },
  cam: enc(LP, YL, { d: 2.1, lado: 0.15, fov: 42, arriba: 0.26 }) });
plano({ t: T_TOD, set: plz, cast: [lola], ver: [soga, tito.g],
  on(t) { put(lola, LP.x, LP.z, 0); lola.setFace('picara'); lola.pose(lolaIdle(t, { ...brazosSoga(0.8), head: [0.02, 0, -0.07] })); },
  post(t) { sogaCuelga(); tito_hombro(t, { mira: [0.05, 0.4] }); },
  cam: enc(LP, YL, { d: 1.35, lado: -0.04, fov: 38, acerca: 0.1, arriba: 0.38 }) });
// 61 · "Bueno." (Lola pone los ojos en blanco)  "Algunos todavía desafinan." (el panadero, al fondo, haciendo fuerza con la cara)
const T_ALG = W(61, 'algunos', 'some');
const PF = { x: LP.x + 1.1, z: LP.z - 3.0 };
plano({ t: F[61].start, set: plz, cast: [lola], ver: [soga, tito.g],
  on(t) { put(lola, LP.x, LP.z, 0.2); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { ...brazosSoga(0.8), head: [-0.2, 0.0, 0.12], eyes: [0, 0.8] })); },
  post(t) { sogaCuelga(); tito_hombro(t); },
  cam: enc(LP, YL, { d: 1.6, yaw: 0.35, lado: 0.05, fov: 40, arriba: 0.34 }) });
plano({ t: T_ALG, set: plz, cast: [lola, pana], ver: [soga, tito.g],
  on(t) { put(lola, LP.x, LP.z, 0.35); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { ...brazosSoga(0.8), head: [0, 0.5, 0] }));
    put(pana, PF.x, PF.z, -0.4); pana.setFace('grito'); pana.pose({ ...ANIM.idle(t), crouch: 0.12 + 0.05 * sin(t * 20), lean: 0.12, armL: [-0.4, 0, -0.5], armR: [-0.4, 0, 0.5], head: [-0.15, 0, 0.06 * sin(t * 25)] }); },
  post(t) { sogaCuelga(); tito_hombro(t); },
  cam: cam2([LP.x - 0.45, 1.1, LP.z + 1.7], [PF.x - 0.55, 1.0, PF.z], [LP.x - 0.42, 1.09, LP.z + 1.6], [PF.x - 0.55, 1.0, PF.z], 40) });

sfx(T_ALG + 0.3, 'puff', 0.15);
// 62 · trío final: tres saltos de soga de Lola; todo el pueblo salta con ella en los mismos tres tiempos
const g62 = GS(62), B62 = g62[0] - 0.06, V62 = 5;
const ph62 = t => -2 * PI * vueltasTrio(t, g62, V62);
const SALTAN = [[pana, 1.4, -1.6], [alc, -1.3, -1.4], [abu, 2.1, -0.6], [vec[0], -2.0, -0.5], [vec[1], 0.3, -2.4], [vec[2], -0.9, -2.6], [vec[3], 1.2, -2.9], [cart, 2.6, -1.9], [vec[5], -2.6, -1.7]];
const saltan = (t, gs) => SALTAN.forEach(([c, dx, dz], j) => { const p = { x: LP.x + dx, z: LP.z + dz }; put(c, p.x, p.z, hacia(p, { x: LP.x, z: LP.z + 3 }) * 0.6); const s = saltitoHuss(t, gs, { alto: 0.12, sube: 0.13, cae: 0.11, aplaste: 0.15 }), a = s.y / 0.12;
  c.setFace(c === pana && t < gs[2] ? 'grito' : 'risa'); c.pose({ ...ANIM.idle(t, j), y: s.y, crouch: s.crouch, armL: [-0.2, 0, 0.6 + 1.6 * a], armR: [-0.2, 0, -0.6 - 1.6 * a], legL: [0.2 * a, 0, 0.05], legR: [0.25 * a, 0, -0.05] }); });
trioHuss(62, { set: plz, cast: [lola, ...SALTAN.map(s => s[0])], ver: [soga, tito.g, ...gL] }, [
  enc(LP, YL, { d: 2.3, lado: 0.35, fov: 46, acerca: 0.1, arriba: 0.22 }),
  cam2([LP.x - 1.2, 0.45, LP.z + 1.7], [LP.x + 0.2, 0.9, LP.z - 1.2], [LP.x - 1.1, 0.45, LP.z + 1.6], [LP.x + 0.2, 0.9, LP.z - 1.2], 52),
  cam2([LP.x + 0.3, 2.0, LP.z + 4.2], [LP.x + 0.1, 0.8, LP.z - 1.2], [LP.x + 0.3, 1.9, LP.z + 3.9], [LP.x + 0.1, 0.8, LP.z - 1.2], 50),
], (t, j) => { saltan(t, g62); put(lola, LP.x, LP.z, 0); lola.setFace(t > g62[2] + 0.25 ? 'risa' : 'grito'); lola.pose(saltaTrio(t, g62, ph62(t))); },
(t, j) => { sogaEn(lola, ph62(t), Math.max(1 - sm(t, B62 - 0.32, B62 - 0.12), colgar(t, g62))); const s2 = saltitoHuss(t, g62, { alto: 0.09 }); tito_hombro(t); tito.g.position.y += 0.05 * (s2.y / 0.09); tito.anim(t, { vuela: s2.y > 0.02 ? 0.8 : 0, aleteo: 7 });
  globos(t, j, g62); });
g62.forEach(g => sfx(g, 'thud', 0.45));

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
