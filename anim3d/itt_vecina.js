// inthistown — itt_vecina (11-dic): "En este pueblo todos—" … y aparece OTRA narradora: Mora, la nena del otro pueblo (pelo verde,
// subtítulo verde arriba del blanco, su sonido es "¡Pim pim pim!"). Las dos voces se pisan y discuten de quién es el video: Mora hace
// bailar al pueblo, se queda con el panadero, le cambia el nombre a Tito ("Pepe"), recibe la llave del pueblo. Lola arma un plan:
// en el pueblo de Mora no quedó nadie narrando → su video se cae (vecinos congelados, el dedo que pasa, el contador a cero) → Mora se va
// bailando hacia las lomas ("¡Pim pim pim!" cada vez más bajo). A Lola se le escapa medio "pim", se tapa la boca y cierra con su huss.
// DOS narraciones mezcladas (scratchpad itt_vecina_wk/mezcla.py): timing.words trae "voz" (L/M) y huss.json los 4 tríos (5, 38 = huss;
// 6, 36 = pim). Pantalla partida en 14-16 (Mora arriba, Lola abajo). Un plano por frase (los largos, partidos); tríos en mini-planos
// cortados EN los ataques (golpesHuss / golpesPim). Todo sale de los tiempos de la voz.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { plaza, afueras, cartelRuta, prepararRender } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, paloma, posar, globo, sobre, globoPop, enPantalla, dedoPantalla, sombreroDe,
  golpesHuss, golpesPim, inicioTrioHuss, saltitoHuss, crearMora, moñoDe, VERDE_MORA, poseTapar, poseLlamar } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { kiosco: 'KIOSCO', pueblo: ['BIENVENIDOS AL', 'PUEBLO DEL HUSS'], pim: ['BIENVENIDOS A', 'PUEBLO PIM'] },
             en: { kiosco: 'KIOSK', pueblo: ['WELCOME TO', 'HUSS TOWN'], pim: ['WELCOME TO', 'PIM TOWN'] } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.2;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const GH = i => golpesHuss(inicioTrioHuss(HUSS[i])), GP = i => golpesPim(inicioTrioHuss(HUSS[i]));
const sin = Math.sin, cos = Math.cos;
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };
const W = (i, ...ps) => E.palabra(i, ...ps);
const WS = k.timing.words;
/** ¿Está hablando la voz v (L = Lola, M = Mora) en t? */
const dice = (v, t) => WS.some(w => w.voz === v && t >= w.start - 0.03 && t <= w.end + 0.02);
/** Boca: alterna "hablando" mientras su voz suena; si no, la cara base. */
const boca = (c, v, t, base = 'feliz') => c.setFace(dice(v, t) && Math.floor(t * 8) % 2 ? 'hablando' : base);
const viaje = (a, b, e) => ({ pos: a.pos.map((v, i) => lerp(v, b.pos[i], e)), look: a.look.map((v, i) => lerp(v, b.look[i], e)), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll || 0, b.roll || 0, e) });
const cm = (pos, look, fov = 44, kk = 0.08) => [{ pos, look, fov }, { pos: pos.map((v, i) => v + (look[i] - v) * kk), look: look.map((v, i) => v + (i === 1 ? 0.004 : 0)), fov }];
/** Plano de frente (cara en el tercio de arriba, subtítulo en el pecho, coletas enteras). yaw: de qué lado está la cámara (0 = +z). */
function cara(p, { d = 1.7, lado = 0.25, alto = 1.06, fov = 40, acerca = 0.16, yaw = 0, sube = 0 } = {}) {
  d = Math.max(d, 1.68); const hh = d * E.alejar * Math.tan(fov * PI / 360), mira = 1.1 - 0.45 * hh + sube;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, alto, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, mira, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, mira + 0.004, p.z], fov }];
}
const medio = (a, b, f = 0.5) => ({ x: lerp(a.x, b.x, f), z: lerp(a.z, b.z, f) });

// ---- golpes de los tríos ----
const prep = (t, gs, a = 0.13) => gs.reduce((m, g) => (t > g - a && t < g ? Math.max(m, sin(PI / 2 * (t - (g - a)) / a)) : m), 0);
const imp = (t, gs, d = 0.14) => gs.reduce((m, g) => (t >= g && t < g + d ? Math.max(m, 1 - (t - g) / d) : m), 0);
const cual = (t, gs, a = 0.13) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
/** Lola: salto firme que ATERRIZA en cada golpe (puños abajo y afuera en el impacto; brazos nunca delante de la cara). */
function saltoHuss(t, gs) {
  const s = saltitoHuss(t, gs, { alto: 0.17, sube: 0.15, cae: 0.13, aplaste: 0.3 }), p = prep(t, gs, 0.15), m = imp(t, gs, 0.16);
  return { y: s.y, crouch: s.crouch, squash: 1 - 0.06 * m, armR: [-0.25 + 0.35 * p, 0, -0.35 - 0.75 * m - 0.2 * p], armL: [-0.25 + 0.35 * p, 0, 0.35 + 0.75 * m + 0.2 * p],
    head: [0.08 * m - 0.1 * p, 0, 0], torso: [0.08 * m, 0, 0], legL: [0, 0, 0.1 * p], legR: [0, 0, -0.1 * p], snap: true };
}
/** Mora: golpe de baile en cada pim (1: brazo der. arriba, cadera a un lado; 2: el izq., al otro; 3: los dos en V + saltito). */
function pimPose(t, gs, { brazos = 1 } = {}) {
  const j = cual(t, gs, 0.1), m = imp(t, gs, 0.18);
  const s = saltitoHuss(t, [gs[2]], { alto: 0.1, sube: 0.12, cae: 0.12, aplaste: 0.2 });
  const hip = (j === 0 ? 1 : j === 1 ? -1 : 0) * (0.14 + 0.06 * m);
  const armR = j === 1 ? [0.1, 0, -0.3] : [-0.37 * brazos, 0, -(2.45 * brazos) - 0.15 * m];
  const armL = j === 0 ? [0.1, 0, 0.3] : [-0.37 * brazos, 0, 2.45 * brazos + 0.15 * m];
  return { armR, armL, hips: [0, 0, hip], torso: [0, 0, -hip * 0.8], head: [0.05, 0, hip * 0.9], y: s.y, crouch: s.crouch + 0.1 * m, legL: [0, 0, j === 0 ? 0.25 : 0.05], legR: [0, 0, j === 1 ? -0.25 : -0.05], snap: true };
}

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const afu = E.set(afueras(scene, { cartel: TX.pueblo, huss: ' ' }));
// el pueblo de Mora: delante de la segunda loma (casas arriba), cartel verde de entrada y la pantalla del contador
const PZ = { x: 7.3, z: 14.0 };
{ const cr = cartelRuta(TX.pim, { fondo: '#1fa64a', w: 2.4, h: 1.15, alto: 0.9 }); cr.group.position.set(PZ.x + 1.75, 0, PZ.z + 0.3); cr.group.rotation.y = PI - 0.35; afu.group.add(cr.group); }
const NUM0 = 12480;
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ES ? '.' : ',');
const pantalla = G(); const PW = 1.6, PHh = 0.95;
let pantNum = null;
{ for (const s of [-1, 1]) pantalla.add(rbox(0.09, 1.3, 0.09, 0x6b4f3a, { x: s * PW * 0.42, y: 0.65, r: 0.02 }));
  pantalla.add(rbox(PW + 0.14, PHh + 0.14, 0.09, 0x1e1428, { y: 1.3 + PHh / 2, r: 0.04 }));
  const c = document.createElement('canvas'); c.width = 640; c.height = 380; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PHh), new THREE.MeshBasicMaterial({ map: tex, fog: false })); m.position.set(0, 1.3 + PHh / 2, 0.05); pantalla.add(m);
  let actual = null;
  pantNum = n => { n = Math.max(0, Math.round(n)); if (n === actual) return; actual = n; const cero = n === 0;
    x.fillStyle = cero ? '#3a1218' : '#123a22'; x.fillRect(0, 0, 640, 380);
    x.save(); x.translate(320, 112); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(0, 0, 100, 56, 0, 0, PI * 2); x.fill();
    x.fillStyle = cero ? '#e63946' : '#34d058'; x.beginPath(); x.arc(0, 0, 42, 0, PI * 2); x.fill(); x.fillStyle = '#1e1428'; x.beginPath(); x.arc(0, 0, 19, 0, PI * 2); x.fill();
    if (cero) { x.strokeStyle = '#e63946'; x.lineWidth = 18; x.lineCap = 'round'; x.beginPath(); x.moveTo(-110, 62); x.lineTo(110, -62); x.stroke(); }
    x.restore();
    x.font = '900 150px Montserrat, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.lineWidth = 16; x.strokeStyle = '#1e1428'; x.strokeText(fmt(n), 320, 282); x.fillStyle = cero ? '#ff5a5a' : '#ffffff'; x.fillText(fmt(n), 320, 282); tex.needsUpdate = true; };
  pantNum(NUM0);
  pantalla.position.set(PZ.x - 1.55, 0, PZ.z + 0.5); pantalla.rotation.y = PI + 0.3; afu.group.add(pantalla);
  pantalla.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); }

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const mora = E.actor(crearMora(makeBlocky));
const vec = [1, 2, 3, 5, 6, 8].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
const pana = E.actor(makeBlocky(LOOKS.panadero));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false }));
  const somb = sombreroDe(alc, 0x3a2a55); alc.parts.head.add(somb); somb.position.y = alc.dims.hH * 0.945; }
// estatua de Lola (dorada) y los vecinos del pueblo de Mora (congelados: sin narradora no se mueve nadie)
const ORO = 0xe8b84a, ORO2 = 0xc9962e;
const estatua = E.actor(makeBlocky({ ...LOOKS.lola, skin: ORO, shirt: ORO, pants: ORO2, shoes: ORO2, hair: ORO2, gomitas: ORO, mochila: ORO2, medias: ORO, curitas: false, seed: 4.4 }));
const pimV = [21, 23, 27].map((s, i) => E.actor(makeBlocky({ ...LOOKS.vecino(s), shirt: [0x9ad94a, 0x34d058, 0x7ad9b0][i] })));
const T_FRIO = 3.21;
for (const c of pimV) { const u0 = c.update; c.update = () => u0(T_FRIO); }   // congelados: siempre el mismo instante

// ------------------------------------------------ utilería ------------------------------------------------
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const gM = [0, 1, 2].map(i => E.prop(globo('PIM!', { cola: i % 2 ? -1 : 1, alto: 0.3, color: '#1e7a3a', borde: '#1e7a3a' })));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const globos = (arr, t, j, gs, c, o = {}) => { arr.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(arr[j], c, t, gs[j] - 0.03, Infinity, { sube: 0.03, lado: j === 1 ? -0.14 : j === 2 ? -0.02 : 0.08, s: 0.8 + 0.05 * j, ...o }); };
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
const moñoTito = moñoDe(VERDE_MORA, 0.11); moñoTito.position.set(0, 0.11, -0.01); tito.hd.add(moñoTito);
const hogaza = () => { const g = G(); g.add(rbox(0.26, 0.11, 0.13, 0xc97f34, { r: 0.05 })); for (const x of [-0.07, 0, 0.07]) g.add(rbox(0.018, 0.016, 0.1, 0xf2d29a, { x, y: 0.055, ry: 0.5, r: 0.006, shadow: false })); return g; };
const panMano = E.prop(hogaza());
const panEnMano = () => { pana.hand('R', _a); panMano.position.set(_a.x, _a.y + 0.05, _a.z + 0.03); panMano.rotation.set(0, pana.root.rotation.y + 0.2, 0.1); };
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion();
// pedestal de la estatua
const pedestal = E.prop(G()); pedestal.add(rbox(0.62, 0.42, 0.62, 0xe9e2d6, { y: 0.21, r: 0.03 })); pedestal.add(rbox(0.7, 0.06, 0.7, 0xcfc6b4, { y: 0.44, r: 0.02 }));
// la llave gigante del pueblo (para Mora)
const llave = E.prop(G());
{ const oroM = toy(0xffc145, { emissive: 0xffa500, emissiveIntensity: 0.18, roughness: 0.35 });
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 10, 24), oroM); aro.position.y = 0.52; llave.add(aro);
  llave.add(rbox(0.05, 0.42, 0.05, oroM, { y: 0.24, r: 0.012 }));
  llave.add(rbox(0.12, 0.05, 0.05, oroM, { x: 0.05, y: 0.08, r: 0.01 })); llave.add(rbox(0.09, 0.045, 0.05, oroM, { x: 0.04, y: 0.15, r: 0.01 }));
  llave.add(rbox(0.06, 0.06, 0.06, 0xff4f9a, { y: 0.4, r: 0.02 }));
  llave.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); }
const llaveEn = (c, lado = 'R') => { c.hand(lado, _a); c.parts['arm' + lado].getWorldQuaternion(_q); llave.position.copy(_a); llave.quaternion.copy(_q); llave.rotateX(PI); llave.translateY(-0.22); };
// micrófono que baja del cielo ("narramos por el mismo lado")
const micro = E.prop(G());
{ micro.add(rbox(0.025, 3.0, 0.025, 0x2a2a33, { y: 1.55, shadow: false })); micro.add(rbox(0.06, 0.16, 0.06, 0x3a3a46, { y: 0.0, r: 0.02 }));
  const reja = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), toy(0xa9b0bf, { roughness: 0.4 })); reja.position.y = -0.1; micro.add(reja);
  micro.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); }
const dedo = E.prop(dedoPantalla({ opacidad: 0.55 }));

// ------------------------------------------------ PANTALLA PARTIDA (14-16) ------------------------------------------------
// Mientras un plano pone PARTIDA = { pos, look, fov }, el cuadro se dibuja en dos: abajo la cámara del plano (Lola) y arriba
// PARTIDA (Mora), con una línea oscura al medio. Se apaga sola en cada cuadro (renderFrame la vuelve a null).
const cam2 = new THREE.PerspectiveCamera(36, 1080 / 960, 0.05, 600);
let PARTIDA = null;
{ const _render = renderer.render.bind(renderer), sz = new THREE.Vector2(), cc = new THREE.Color();
  renderer.render = (sc, cam) => {
    if (!PARTIDA || cam !== camera) return _render(sc, cam);
    renderer.getSize(sz); const Wd = sz.x, H = sz.y, h2 = Math.round(H / 2), lw = 8;
    const a0 = camera.aspect; renderer.setScissorTest(true);
    camera.aspect = Wd / h2; camera.updateProjectionMatrix();
    renderer.setViewport(0, 0, Wd, h2); renderer.setScissor(0, 0, Wd, h2); _render(sc, camera);
    cam2.position.set(...PARTIDA.pos); cam2.fov = PARTIDA.fov; cam2.aspect = Wd / (H - h2); cam2.updateProjectionMatrix();
    cam2.lookAt(...PARTIDA.look); cam2.rotation.z += 0.004 * sin(PARTIDA.t * 1.1); cam2.updateMatrixWorld();
    renderer.setViewport(0, h2, Wd, H - h2); renderer.setScissor(0, h2, Wd, H - h2); _render(sc, cam2);
    renderer.getClearColor(cc); const ca = renderer.getClearAlpha();
    renderer.setScissor(0, h2 - lw / 2, Wd, lw); renderer.setClearColor(0x1e1428, 1); renderer.clear(true, false, false); renderer.setClearColor(cc, ca);
    renderer.setScissorTest(false); renderer.setViewport(0, 0, Wd, H);
    camera.aspect = a0; camera.updateProjectionMatrix(); };
}

// ================================================ LA PLAZA ================================================
const LP = { x: -0.8, z: 2.1 }, MP = { x: 0.85, z: 2.1 };
const VH = [[-3.0, -0.9], [2.8, -0.7], [-4.3, 0.8], [4.2, 0.6], [-1.6, -2.0], [1.4, -2.1]];
function caminan(t) { vec.forEach((c, i) => { const [hx, hz] = VH[i], dir = i % 2 ? 1 : -1; put(c, hx + dir * 0.75 * t, hz, dir * PI / 2); c.setFace('feliz'); c.pose(ANIM.walk(t + i * 0.31, 0.9)); }); }
function bailan(t, k0 = 0) { vec.forEach((c, i) => { const [hx, hz] = VH[i]; put(c, hx, hz, -0.25 * Math.sign(hx) + 0.15 * sin(t * 1.3 + i)); c.setFace(Math.floor(t * 2 + i) % 3 ? 'risa' : 'feliz'); c.pose(ANIM.dance(t + k0, i * 1.37)); }); }
function festejan(t, gs) { vec.forEach((c, i) => { const [hx, hz] = VH[i]; const s = saltitoHuss(t + i * 0.012, gs, { alto: 0.07 }); put(c, hx, hz, -0.25 * Math.sign(hx)); c.setFace('risa');
  c.pose({ ...ANIM.cheer(t, i), y: s.y, crouch: s.crouch * 2.5 }); }); }
const lolaEn = (t, p, yaw, pose, base = 'feliz') => { put(lola, p.x, p.z, yaw); boca(lola, 'L', t, base); lola.pose(pose); };
const moraEn = (t, p, yaw, pose, base = 'picara') => { put(mora, p.x, p.z, yaw); boca(mora, 'M', t, base); mora.pose(pose); };
const VEC = [...vec];

// INTRO (13-dic, FORMULA_PRIMEROS_4S.md, variante cuarta pared): 3 cortes SECOS en 0-4 s, cada uno al empezar una palabra; cámara siempre empujando.
//   P1 0 → "bailan/dances"−0,05: UN SOLO PLANO (sin corte en la interrupción): Lola arranca el gancho a cámara con empuje rápido
//      (+30 % en 0,30 s, ease-out cúbico, y después +6 %/s) y Mora entra empujando la cámara.
//   P2 → "menos/except"−0,05: plano general, TODO el pueblo baila; push 10 %/s, roll 5° (el único inclinado).
//   P3 → frase 4: dos en cuadro: Mora a cámara con los brazos cruzados ("menos yo"), Lola al costado busca la voz ("¿Quién habla?"),
//      Mora saluda ("La narradora. Hola."); push 10 %/s, roll 0.
//   Tríos de Lola (huss) y de Mora (pim): un plano cada uno (sin los 3 mini-planos), zoom-punch + temblor en cada golpe (E.alDibujar).
const fovMag = (fov, m) => 2 * Math.atan(Math.tan(fov * PI / 360) / m) * 360 / PI;
const push = (c0, rate) => (t, u) => { const c = c0[0]; return { pos: c.pos, look: c.look, fov: fovMag(c.fov ?? 38, 1 + rate * Math.max(0, u)), roll: c.roll || 0 }; };
const viajeC = (a, b2, e) => ({ pos: a.pos.map((v, i) => lerp(v, b2.pos[i], e)), look: a.look.map((v, i) => lerp(v, b2.look[i], e)) });
const mP1 = t => { const q = clamp(t / 0.3, 0, 1); return 1 + 0.3 * (1 - (1 - q) ** 3) + 0.06 * Math.max(0, t - 0.3); };
const C0 = cara({ x: LP.x + 0.25, z: LP.z }, { d: 2.5, lado: 0.35, fov: 42, acerca: 0.25 });
// P1a · "En este pueblo todos—"  (plaza normal: los vecinos pasan caminando; Lola arranca su gancho a cámara)
E.plano({ t: 0, set: plz, cast: [lola, ...VEC],
  on(t) { caminan(t); lolaEn(t, LP, 0.12, { ...ANIM.talk(t), head: [0.02, 0.05, 0.04] }, 'feliz'); },
  cam: (t, u, kk) => { const c = viajeC(C0[0], C0[1], kk); return { ...c, fov: fovMag(42, mP1(t)), roll: 0 }; } });
sfx(0.05, 'whoosh', 0.3);
// P1b · Mora entra por el borde EMPUJANDO la cámara ("En este pueblo…")  (sigue la misma cámara: no se ve corte)
const T1 = F[1].start, T_BAIL = W(1, 'bailan', 'dances') - 0.05, T_MENOS = ES ? W(1, 'menos', 'except') - 0.05 : Math.max(W(1, 'except', 'except') - 0.05, T_BAIL + 0.6);   // EN: 'dances'→'except' son 0,3 s: el plano del baile dura al menos 0,6 s
{ const c0 = C0[1];
  const MA = { x: LP.x + 0.95, z: LP.z + 0.75 };
  E.plano({ t: T1, set: plz, cast: [lola, mora, ...VEC],
    on(t, u) { caminan(t); const e = EASE.out(lin(u, 0, 0.32));
      put(mora, MA.x + 1.1 * (1 - e), MA.z + 0.4 * (1 - e), -0.35 - 0.5 * (1 - e)); boca(mora, 'M', t, 'picara');
      const emp = bell(u, 0.12, 0.42);
      mora.pose({ ...ANIM.talk(t), armL: [-1.4 * emp - 0.2, 0, 0.3 + 0.4 * emp], lean: 0.12 * emp, ...(u < 0.32 ? ANIM.walk(t, 1.4) : {}) });
      put(lola, LP.x - 0.25 * e, LP.z, 0.12 + 0.7 * e); lola.setFace(u > 0.25 ? 'sorprendida' : 'hablando'); lola.pose({ ...ANIM.idle(t), lean: -0.08 * e, head: [0.04, 0.4 * e, 0] }); },
    cam(t, u) { const e = EASE.inOut(lin(u, 0.1, 0.5)), g = 0.12 * Math.exp(-7 * Math.max(0, u - 0.18)) * sin(26 * Math.max(0, u - 0.18)) * (u > 0.18 ? 1 : 0);
      const fin = { pos: [MA.x + 0.55, 1.0, MA.z + 1.85], look: [MA.x - 0.15, 0.82, MA.z] };
      return { pos: c0.pos.map((v, i) => lerp(v, fin.pos[i], e) + (i === 0 ? -0.35 * bell(u, 0.15, 0.55) + g : 0)), look: c0.look.map((v, i) => lerp(v, fin.look[i], e)), fov: fovMag(42, mP1(t)), roll: 0.03 * bell(u, 0.15, 0.6) + g * 0.3 }; } });
  sfx(T1 + 0.15, 'thud', 0.35); }
// P2 · "…bailan…"  (plano general: TODO el pueblo se pone a bailar; Lola, sola, sin entender)
E.plano({ t: T_BAIL, set: plz, cast: [lola, mora, ...VEC],
  on(t, u) { bailan(t); lolaEn(t, LP, 0.5, { ...ANIM.idle(t), head: [-0.05, 0.4 * sin(t * 3), 0] }, 'sorprendida'); moraEn(t, { x: LP.x + 0.95, z: LP.z + 0.75 }, -0.2, ANIM.dance(t, 0.5), 'risa'); },
  cam: push([{ pos: [0.1, 1.75, 5.6], look: [-0.3, 0.9, 0.2], fov: 50, roll: 0.087 }], 0.10) });
sfx(T_BAIL + 0.02, 'pop', 0.4); for (let n = 0; n < 4; n++) sfx(T_BAIL + 0.15 + n * 0.22, 'tap', 0.18);
// P3 · "…menos yo. ¿Quién habla? La narradora. Hola."  (dos en cuadro: Mora a cámara; Lola al costado, donde arranca el plano 4)
const M1 = { x: LP.x + 0.95, z: LP.z + 0.75 };
const L4 = { x: M1.x - 0.45, z: M1.z + 0.1 };
const L3 = { x: L4.x - 0.4, z: L4.z };
const T_HOLA = W(3, 'hola', 'hi');
E.plano({ t: T_MENOS, set: plz, cast: [lola, mora, ...VEC],
  on(t) { bailan(t); const w = sm(t, T_HOLA - 0.15, T_HOLA + 0.05);
    if (t < F[2].start) moraEn(t, M1, 0, { ...ANIM.crossArms(t), head: [0.03, 0.18 * sin(t * 8) * lin(t, T_MENOS + 0.3, T_MENOS + 0.45), -0.06] }, 'picara');
    else moraEn(t, M1, 0, { ...ANIM.idle(t), ...(w > 0 ? ANIM.wave(t) : {}), head: [0.02, 0, -0.08 * w] }, w > 0 ? 'feliz' : 'picara');
    const b = sm(t, F[2].start - 0.1, F[2].start + 0.15), uu = t - F[2].start;
    lolaEn(t, L3, 0.25 + 0.35 * b, { ...ANIM.idle(t), head: [-0.25 * b * sm(uu, 0.1, 0.4), 0.45 * b * sin(uu * 5), 0.05], armR: [-0.3 * b, 0, -0.45 * b], armL: [-0.3 * b, 0, 0.45 * b] }, t < F[2].start ? 'neutral' : 'sorprendida'); },
  zoom: 1.0, cam: push(cara(medio(L3, M1, 0.5), { d: 2.2, lado: 0.1, fov: 42, sube: -0.03 }), 0.10) });
sfx(T_HOLA, 'pop', 0.25);
// 4 · "La narradora soy yo."  (Lola entra al cuadro y la corre de un empujón; se señala)
E.plano({ t: F[4].start, set: plz, cast: [lola, mora, ...VEC],
  on(t, u) { bailan(t); const e = EASE.out(lin(u, 0, 0.3));
    put(lola, L4.x - 0.7 * (1 - e), L4.z, 0.25); boca(lola, 'L', t, 'enojada'); lola.pose({ ...ANIM.talk(t), armR: [-1.0 * e, 0, 0.45 * e], armL: [-0.2, 0, 0.3], lean: 0.08 * e });
    put(mora, M1.x + 0.35 * sm(u, 0.15, 0.4), M1.z - 0.05, -0.3); mora.setFace(u > 0.2 ? 'sorprendida' : 'picara'); mora.pose({ ...ANIM.idle(t), lean: -0.1 * bell(u, 0.15, 0.6) }); },
  cam: cara(medio(L4, M1, 0.4), { d: 2.3, lado: 0.1, fov: 42 }) });
sfx(F[4].start + 0.18, 'thud', 0.3);

// 5 · trío de Lola: TRES SALTOS que aterrizan en cada huss (UN plano, punch en cada golpe)
const g5 = GH(5);
const cualG = (t, gs, a = 0.03) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
function trioUno(gs, base, cam, on, post, { sonido = 'thud', vol = 0.45 } = {}) {
  E.plano({ ...base, t: gs[0], cam, on: (t, u, kk) => on(t, cualG(t, gs), u, kk), post: post ? t => post(t, cualG(t, gs)) : undefined });
  gs.forEach(g => { sfx(g, sonido, vol); sfx(g + 0.02, 'pop', 0.3); });
}
function trio(gs, base, cams, on, post, { amp = 0.03, sonido = 'thud', vol = 0.45 } = {}) {
  cams.forEach((cam, j) => E.plano({ ...base, t: gs[j], cam, golpes: [[gs[j], amp]], on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  gs.forEach(g => { sfx(g, sonido, vol); sfx(g + 0.02, 'pop', 0.3); });
}
const L5 = L4;
trioUno(g5, { set: plz, cast: [lola, ...VEC], ver: [...gL], zoom: 0.95 }, cara(L5, { d: 1.9, lado: -0.35, fov: 42, acerca: 0.12 }),
  (t, j) => { bailan(t); put(lola, L5.x, L5.z, 0.15); lola.setFace('grito'); lola.pose(saltoHuss(t, g5)); },
  (t, j) => { globos(gL, t, j, g5, lola); gL[j].rotateZ(j % 2 ? -0.087 : 0.087); });
// 6 · trío de Mora: TRES GOLPES DE BAILE en cada pim (le pisa el huss) (UN plano, punch en cada golpe)
const g6 = GP(6), M6 = { x: M1.x + 0.35, z: M1.z - 0.05 };
trioUno(g6, { set: plz, cast: [mora, ...VEC], ver: [...gM], zoom: 0.95 }, cara(M6, { d: 1.9, lado: 0.38, fov: 42, acerca: 0.12, sube: -0.04 }),
  (t, j) => { bailan(t); put(mora, M6.x, M6.z, -0.15); mora.setFace('risa'); mora.pose(pimPose(t, g6)); },
  (t, j) => { globos(gM, t, j, g6, mora); gM[j].rotateZ(j % 2 ? 0.087 : -0.087); }, { sonido: 'tap', vol: 0.4 });
/** Zoom-punch del huss (fórmula del nicho) y temblor (fracción del ancho). */
const punchHuss = (t, gs) => gs.reduce((m, g) => { const f = (t - g) * 30; if (f < 0) return m;
  const v = f < 4 ? 0.18 * (1 - (1 - f / 4) ** 3) : f < 10 ? 0.18 : f < 16 ? 0.18 - 0.10 * (f - 10) / 6 : 0.08; return Math.max(m, v); }, 0);
const temblor = (t, gs) => gs.reduce((s, g) => { const f = (t - g) * 30; return f >= 0 && f < 6 ? s + 0.015 * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : s; }, 0);

// 7 · "¿Qué fue eso?"  (Lola, por encima del hombro de Mora)
E.plano({ t: F[7].start, set: plz, cast: [lola, mora, ...VEC],
  on(t) { bailan(t); put(mora, M6.x, M6.z, -0.9); mora.setFace('picara'); mora.pose({ ...ANIM.idle(t), armL: [0.1, 0, 2.3], armR: [0.1, 0, -2.3] });
    lolaEn(t, L5, 1.1, { ...ANIM.idle(t), head: [0.06, 0.1, 0.12], armR: [-0.25, 0, -0.5], armL: [-0.25, 0, 0.5] }, 'sorprendida'); },
  cam: [{ pos: [M6.x + 0.35, 1.08, M6.z + 1.35], look: [L5.x - 0.1, 0.86, L5.z], fov: 40 }, { pos: [M6.x + 0.3, 1.07, M6.z + 1.25], look: [L5.x - 0.1, 0.87, L5.z], fov: 40 }] });
// 8a · "Lo mío."  (Mora se señala, pícara)  8b · "Yo no camino. Yo bailo."  (cruza la plaza bailando)
const T8b = W(8, 'yo', 'i');
E.plano({ t: F[8].start, set: plz, cast: [mora, ...VEC],
  on(t) { bailan(t); moraEn(t, M6, 0.1, { ...ANIM.idle(t), armR: [-1.25, 0, 0.55], armL: [-0.1, 0, 0.25], head: [0.04, 0, -0.1] }, 'picara'); },
  cam: cara(M6, { d: 1.7, lado: -0.2, sube: -0.04 }) });
{ const A = { x: M6.x - 0.2, z: M6.z + 0.3 }, B = { x: M6.x + 1.7, z: M6.z - 0.2 };
  E.plano({ t: T8b, set: plz, cast: [mora, ...VEC],
    on(t, u, kk) { bailan(t); const p = medio(A, B, kk); moraEn(t, p, 1.2 + 0.6 * sin(t * 5.6), { ...ANIM.dance(t, 0.2), y: 0.03 * Math.abs(sin(t * 5.6)) }, 'risa'); },
    cam: (t, u, kk) => { const p = medio(A, B, kk); return { pos: [p.x - 0.35, 1.2, p.z + 2.6], look: [p.x, 0.62, p.z], fov: 44 }; } });
  for (let n = 0; n < 4; n++) sfx(T8b + 0.1 + n * 0.28, 'step', 0.25); }
const M8 = { x: M6.x + 1.7, z: M6.z - 0.2 };
// 9 · "Este es mi video."  (Lola A CÁMARA, enojada; se señala el pecho y después a la cámara)
const T9b = W(9, 'video');
E.plano({ t: F[9].start, set: plz, cast: [lola, ...VEC],
  on(t) { bailan(t); const f = sm(t, T9b - 0.2, T9b); lolaEn(t, LP, 0, { ...ANIM.idle(t), armR: [-1.0 - 0.35 * f, 0, 0.5 - 0.55 * f], armL: [-0.15, 0, 0.3], head: [0.05, 0, 0.06], lean: 0.05 * f }, 'enojada'); },
  cam: cara(LP, { d: 1.7, lado: 0.05, acerca: 0.22 }) });
sfx(T9b, 'tap', 0.3);
// 10a · "Dice 'pueblo'."  (Mora señala el subtítulo, abajo)  10b · "Es mi pueblo."  (brazos abiertos frente a la plaza que baila)
const T10b = W(10, 'es', 'its');
E.plano({ t: F[10].start, set: plz, cast: [mora, ...VEC],
  on(t) { bailan(t); moraEn(t, M8, -0.15, { ...ANIM.idle(t), armR: [-0.75, 0, 0.35], head: [0.32, 0.1, 0.05] }, 'picara'); },
  cam: cara(M8, { d: 1.75, lado: 0.3, sube: -0.04 }) });
E.plano({ t: T10b, set: plz, cast: [mora, lola, ...VEC],
  on(t, u) { bailan(t); const e = EASE.out(lin(u, 0, 0.3)); moraEn(t, M8, 0, { ...ANIM.idle(t), armL: [0, 0, 0.4 + 1.6 * e], armR: [0, 0, -0.4 - 1.6 * e], head: [-0.08, 0, 0] }, 'risa');
    lolaEn(t, { x: LP.x - 0.4, z: LP.z - 0.3 }, 0.5, ANIM.idle(t), 'enojada'); },
  cam: [{ pos: [M8.x + 0.2, 0.35, M8.z + 2.6], look: [M8.x - 0.3, 1.0, M8.z - 2], fov: 50 }, { pos: [M8.x + 0.2, 0.36, M8.z + 2.3], look: [M8.x - 0.3, 1.02, M8.z - 2], fov: 50 }] });
sfx(T10b, 'whoosh', 0.3);
// 11a · "Es MI pueblo."  (Lola pisa fuerte)  11b · "Ese es mi panadero."  (el panadero en la plaza, con su pan, todavía quieto)
const T11b = W(11, 'ese', 'thats'), PB = { x: 3.3, z: 1.6 };
const T11mi = ES ? W(11, 'mi') : W(11, 'my');
E.plano({ t: F[11].start, set: plz, cast: [lola, ...VEC],
  on(t) { bailan(t); const s = saltitoHuss(t, [T11mi + 0.02], { alto: 0.05, aplaste: 0.25 }); lolaEn(t, LP, 0.05, { ...ANIM.idle(t), y: s.y, crouch: s.crouch, armR: [-0.2, 0, -0.55], armL: [-0.2, 0, 0.55], head: [0.08, 0, 0] }, 'enojada'); },
  cam: cara(LP, { d: 1.75, lado: -0.3, acerca: 0.2 }) });
sfx(T11mi + 0.02, 'thud', 0.4);
const panaQuieto = (t) => { put(pana, PB.x, PB.z, -0.35); pana.setFace('feliz'); pana.pose({ ...ANIM.idle(t, 2), armR: [-1.2, 0, -0.12], armL: [-0.2, 0, 0.6 + 0.3 * sin(t * 6)] }); };
const panaBaila = (t) => { put(pana, PB.x, PB.z, -0.35 + 0.2 * sin(t * 2)); pana.setFace(Math.floor(t * 2.5) % 2 ? 'risa' : 'feliz'); pana.pose({ ...ANIM.dance(t, 0.4), armR: [-1.6 - 0.35 * sin(t * 5.6), 0, -0.25] }); };
E.plano({ t: T11b, set: plz, cast: [pana, ...VEC], ver: [panMano],
  on(t) { bailan(t); panaQuieto(t); }, post: panEnMano,
  cam: cara(PB, { d: 2.1, lado: 0.3, alto: 1.3, fov: 42, yaw: -0.35 }) });
// 12a · "Ahora es mío."  (Mora señala al panadero)  12b · "Mira cómo baila."  (y el panadero baila con la hogaza)
const T12b = W(12, 'mira', 'watch');
E.plano({ t: F[12].start, set: plz, cast: [mora, pana, ...VEC], ver: [panMano],
  on(t) { bailan(t); panaQuieto(t); moraEn(t, { x: 1.9, z: 2.6 }, 0.75, { ...ANIM.point(t), armR: [-1.45, 0, 0.1] }, 'picara'); }, post: panEnMano,
  cam: [{ pos: [0.6, 1.05, 4.3], look: [2.4, 0.95, 1.8], fov: 44 }, { pos: [0.7, 1.05, 4.15], look: [2.4, 0.96, 1.8], fov: 44 }] });
E.plano({ t: T12b, set: plz, cast: [pana, ...VEC], ver: [panMano],
  on(t) { bailan(t); panaBaila(t); }, post: panEnMano,
  cam: [{ pos: [PB.x - 0.6, 0.9, PB.z + 2.4], look: [PB.x, 0.95, PB.z], fov: 46 }, { pos: [PB.x - 0.45, 0.92, PB.z + 2.1], look: [PB.x, 0.96, PB.z], fov: 46 }] });
for (let n = 0; n < 3; n++) sfx(T12b + 0.15 + n * 0.3, 'tap', 0.2);
// 13 · "Panadero, no bailes."  (Lola le habla; él sigue bailando atrás)
const L13 = { x: 1.6, z: 3.4 };
E.plano({ t: F[13].start, set: plz, cast: [lola, pana, ...VEC], ver: [panMano],
  on(t) { bailan(t); panaBaila(t); lolaEn(t, L13, 2.4, { ...ANIM.talk(t), armL: [-1.3, 0, -0.1] }, 'enojada'); }, post: panEnMano,
  cam: [{ pos: [0.3, 1.05, 5.4], look: [2.4, 0.9, 2.0], fov: 42 }, { pos: [0.4, 1.05, 5.2], look: [2.4, 0.91, 2.0], fov: 42 }] });

// 14-16 · PANTALLA PARTIDA: abajo Lola con su estatua, arriba Mora con la llave y la alcaldesa
const LK = { x: -2.4, z: 3.5 }, SK = { x: -3.05, z: 3.05 }, MK = { x: 2.7, z: 3.2 }, AK = { x: 3.45, z: 2.75 };
const camAbajo = [{ pos: [-2.65, 1.0, 6.25], look: [-2.65, 0.98, 3.3], fov: 36 }, { pos: [-2.6, 1.0, 6.0], look: [-2.6, 0.99, 3.3], fov: 36 }];
const camArriba = [{ pos: [3.0, 1.08, 6.1], look: [3.0, 0.96, 3.0], fov: 36 }, { pos: [2.95, 1.08, 5.85], look: [2.95, 0.97, 3.0], fov: 36 }];
const estatuaEn = () => { pedestal.position.set(SK.x, 0, SK.z); put(estatua, SK.x, SK.z, 0.3, 0.47); estatua.setFace('picara');
  estatua.pose({ armR: [0, 0, -2.75], armL: [-0.2, 0, 0.25], head: [-0.05, 0, 0.05], snap: true }); };
const T15 = F[15].start, T16 = F[16].start, T17 = F[17].start;
function partida(t, u, kk, fase) {
  bailan(t); estatuaEn();
  // abajo: Lola orgullosa (14), mira para ARRIBA a la otra mitad (15), refunfuña (16)
  const arriba = fase === 15 ? 1 : fase === 16 ? 0.5 : 0;
  lolaEn(t, LK, 0.25 - 0.2 * arriba, { ...(fase === 14 ? { ...ANIM.talk(t), armR: [-0.4, 0, -1.3] } : { ...ANIM.idle(t), armR: [-0.3 - 0.9 * arriba, 0, -0.5], armL: [-0.3 - 0.9 * arriba, 0, 0.5] }),
    head: [-0.38 * arriba, 0, 0.04], lean: -0.05 * arriba }, fase === 14 ? 'feliz' : 'enojada');
  // arriba: Mora con la llave en alto y la alcaldesa aplaudiendo; mira para ABAJO a Lola en 15-16
  const abajo = fase === 16 ? 1 : fase === 15 ? 0.6 : 0;
  moraEn(t, MK, -0.2, { ...ANIM.idle(t), armR: [0, 0, -2.55 + 0.4 * abajo], armL: fase === 16 ? [-0.9, 0, 0.6] : [-0.1, 0, 0.25], head: [0.34 * abajo, 0, -0.05] }, fase === 15 ? 'risa' : 'picara');
  put(alc, AK.x, AK.z, -0.6); alc.setFace('risa'); const ap = Math.abs(sin(t * 9)); alc.pose({ ...ANIM.idle(t, 3), armR: [-1.2, 0, 0.35 * ap], armL: [-1.2, 0, -0.35 * ap] });
  PARTIDA = { ...viaje(camArriba[0], camArriba[1], kk), t };
}
const partidaPost = () => { llaveEn(mora, 'R'); };
const ft = (i, a, b) => ({ t: a, set: plz, cast: [lola, mora, alc, estatua, ...VEC], ver: [pedestal, llave], zoom: 1, cam: camAbajo, post: partidaPost, on: (t, u, kk) => partida(t, u, kk, i) });
E.plano(ft(14, F[14].start)); E.plano(ft(15, T15)); E.plano(ft(16, T16));
sfx(F[14].start, 'whoosh', 0.45); sfx(F[14].start + 0.05, 'clang', 0.3);
for (let n = 0; n < 5; n++) sfx(F[14].start + 0.4 + n * 0.11, 'tap', 0.12);

// 17 · "La palabra blanca es mía."  (Lola a la izquierda señala SU subtítulo, en el medio)
const L17 = { x: -1.0, z: 2.4 };
E.plano({ t: T17, set: plz, cast: [lola, ...VEC],
  on(t, u) { bailan(t); const f = sm(u, 0.05, 0.3); lolaEn(t, L17, 0.3, { ...ANIM.idle(t), armL: [-0.75 * f, 0, 0.25 + 0.55 * f], head: [0.3 * f, 0.35 * f, 0] }, 'enojada'); },
  cam: [{ pos: [L17.x + 0.32, 1.0, L17.z + 2.05], look: [L17.x + 0.25, 0.74, L17.z], fov: 40 }, { pos: [L17.x + 0.3, 1.0, L17.z + 1.92], look: [L17.x + 0.25, 0.745, L17.z], fov: 40 }] });
// 18 · "Ahora hay dos. La mía es verde."  (las dos, una a cada lado, miran los DOS subtítulos al medio)
const T18b = W(18, 'la', 'mine'), L18 = { x: -0.42, z: 2.5 }, M18 = { x: 0.42, z: 2.5 };
const dos18 = (t, u, cerca) => { bailan(t); const f = sm(u, 0.05, 0.3);
  lolaEn(t, L18, 0.35, { ...ANIM.idle(t), head: [0.32, 0.3 * f, 0] }, cerca ? 'aburrida' : 'sorprendida');
  moraEn(t, M18, -0.35, { ...ANIM.idle(t), armR: [-0.7 * f, 0, -0.25 - 0.5 * f], head: [0.3 * f, -0.3 * f, 0] }, 'picara'); };
E.plano({ t: F[18].start, set: plz, cast: [lola, mora, ...VEC], on: (t, u) => dos18(t, u, false),
  cam: [{ pos: [0, 1.05, 5.0], look: [0, 0.72, 2.5], fov: 40 }, { pos: [0, 1.05, 4.85], look: [0, 0.725, 2.5], fov: 40 }] });
E.plano({ t: T18b, set: plz, cast: [lola, mora, ...VEC], on: (t, u) => dos18(t, u + 1, true),
  cam: [{ pos: [0.05, 0.95, 4.55], look: [0, 0.74, 2.5], fov: 38 }, { pos: [0.05, 0.95, 4.45], look: [0, 0.745, 2.5], fov: 38 }] });
// 19 · "Tito. Tito, ven."  (Lola lo llama; Tito llega volando y se le posa en la mano)
const L19 = { x: -0.7, z: 2.3 };
E.plano({ t: F[19].start, set: plz, cast: [lola, ...VEC], ver: [tito.g],
  on(t, u, kk) { bailan(t); const f = kk; lolaEn(t, L19, 0.2, { ...poseLlamar(t, 1 - sm(kk, 0.55, 0.75), { mano: 'R' }), ...(kk > 0.6 ? { armL: [-1.25, 0, 0.35] } : {}) }, 'feliz'); moñoTito.visible = false; },
  post(t, u, kk) { const k2 = clamp(u / Math.max(0.3, (F[20].start - F[19].start) * 0.75), 0, 1);
    lola.hand('L', _a); const desde = new THREE.Vector3(L19.x + 2.2, 2.3, L19.z - 1.6), e = EASE.out(k2);
    tito.g.position.lerpVectors(desde, _a.clone().add(new THREE.Vector3(0, 0.06, 0)), e); tito.g.rotation.set(0, -2.3 + 2.3 * e, 0); tito.anim(t, { vuela: 1 - sm(k2, 0.85, 1) }); },
  cam: cara(L19, { d: 1.9, lado: 0.35, fov: 42, acerca: 0.2 }) });
sfx(F[19].start + 0.6, 'puff', 0.25);
// 20 · "Ahora se llama Pepe."  (Tito en la mano de Mora, con un moñito VERDE)
const M20 = { x: 0.7, z: 2.3 };
E.plano({ t: F[20].start, set: plz, cast: [mora, lola, ...VEC], ver: [tito.g],
  on(t) { bailan(t); moraEn(t, M20, -0.25, { ...ANIM.idle(t), armL: [-1.25, 0, 0.2], head: [0.08, 0.2, -0.05] }, 'picara'); lolaEn(t, { x: -0.9, z: 1.7 }, 0.6, ANIM.idle(t), 'enojada'); moñoTito.visible = true; },
  post(t) { mora.hand('L', _a); tito.g.position.copy(_a).add(new THREE.Vector3(0, 0.06, 0)); tito.g.rotation.set(0, 0.3, 0); tito.anim(t, { mira: [0.1, 0.3] }); },
  cam: [{ pos: [M20.x + 0.15, 1.0, M20.z + 1.75], look: [M20.x + 0.05, 0.8, M20.z], fov: 40 }, { pos: [M20.x + 0.15, 1.0, M20.z + 1.6], look: [M20.x + 0.05, 0.805, M20.z], fov: 40 }] });
sfx(F[20].start + 0.1, 'pop', 0.3);
// 21 · "Ustedes. ¿A quién vinieron a ver?"  (Lola A CÁMARA: primero señala al que mira, después pregunta de cerca)
const T21b = W(21, 'quien', 'whod');
E.plano({ t: F[21].start, set: plz, cast: [lola, ...VEC],
  on(t, u) { bailan(t); const f = sm(u, 0, 0.2); lolaEn(t, LP, 0, { ...ANIM.idle(t), armR: [-1.2 * f, 0, -0.35 * f], head: [0.04, 0, 0] }, 'picara'); },
  cam: cara(LP, { d: 1.9, lado: 0.2, acerca: 0.25 }) });
E.plano({ t: T21b, set: plz, cast: [lola, ...VEC],
  on(t) { bailan(t); lolaEn(t, LP, 0, { ...ANIM.idle(t), armR: [-0.1, 0, -0.1], head: [0.05, 0, 0.1] }, 'picara'); },
  cam: cara(LP, { d: 1.68, lado: -0.08, acerca: 0.1 }) });
// 22 · "A mí. Soy la nueva."  (Mora la corre del cuadro y se queda A CÁMARA)
const T22b = W(22, 'soy', 'im');
E.plano({ t: F[22].start, set: plz, cast: [lola, mora, ...VEC],
  on(t, u) { bailan(t); const e = EASE.out(lin(u, 0, 0.3));
    put(lola, LP.x - 0.9 * e, LP.z - 0.1, 0.3 + 0.8 * e); lola.setFace('sorprendida'); lola.pose({ ...ANIM.idle(t), lean: -0.2 * bell(u, 0, 0.6) });
    moraEn(t, { x: LP.x + 0.5 - 0.5 * e, z: LP.z + 0.15 }, -0.2 * (1 - e), { ...ANIM.idle(t), armR: [-1.1 * bell(u, 0, 0.45), 0, -0.6] }, 'picara'); },
  cam: cara({ x: LP.x, z: LP.z + 0.15 }, { d: 1.9, lado: 0.1 }) });
E.plano({ t: T22b, set: plz, cast: [mora, ...VEC],
  on(t) { bailan(t); moraEn(t, { x: LP.x, z: LP.z + 0.15 }, 0, { ...ANIM.hipHands(t), head: [0.02, 0, -0.08] }, 'picara'); },
  cam: cara({ x: LP.x, z: LP.z + 0.15 }, { d: 1.7, lado: -0.2, sube: -0.04 }) });
sfx(F[22].start + 0.1, 'thud', 0.3);
// 23 · "Eso es verdad. Lo nuevo gana."  (Lola, seca; en "gana" se le prende la idea)
const T23b = W(23, 'lo', 'new');
E.plano({ t: F[23].start, set: plz, cast: [lola, ...VEC],
  on(t) { bailan(t); lolaEn(t, LP, 0, { ...ANIM.idle(t), head: [0.08 + 0.05 * sin(t * 5), 0, 0.05] }, 'aburrida'); },
  cam: cara(LP, { d: 1.75, lado: 0.3 }) });
E.plano({ t: T23b, set: plz, cast: [lola, ...VEC],
  on(t, u) { bailan(t); lolaEn(t, LP, -0.5, { ...ANIM.think(t), armR: [-2.2, 0, 0.32] }, u > 0.5 ? 'picara' : 'aburrida'); },
  cam: [{ pos: [LP.x - 0.9, 1.0, LP.z + 1.5], look: [LP.x, 0.86, LP.z], fov: 38 }, { pos: [LP.x - 0.8, 1.0, LP.z + 1.4], look: [LP.x, 0.865, LP.z], fov: 38 }] });
// 24 · "Tengo un plan. Que no escuche."  (Lola pegada a la cámara, en secreto; Mora lejos, atrás)
const L24 = { x: -0.4, z: 3.2 };
E.plano({ t: F[24].start, set: plz, cast: [lola, mora, ...VEC],
  on(t) { bailan(t); lolaEn(t, L24, 0, { ...ANIM.idle(t), armL: [-2.25, 0, 0.66], head: [0.06, -0.1, -0.08], lean: 0.1 }, 'picara');
    moraEn(t, { x: 1.4, z: 0.2 }, -0.3, ANIM.dance(t, 0.2), 'risa'); },
  cam: [{ pos: [L24.x - 0.06, 0.98, L24.z + 1.3], look: [L24.x + 0.1, 0.82, L24.z], fov: 36 }, { pos: [L24.x - 0.06, 0.98, L24.z + 1.22], look: [L24.x + 0.1, 0.822, L24.z], fov: 36 }] });
// 25a · "Te escucho."  (Mora aparece al lado de su oreja)  25b · "Narramos por el mismo lado."  (baja un micrófono entre las dos)
const T25b = W(25, 'narramos', 'we');
const M25 = { x: L24.x + 0.52, z: L24.z + 0.05 };
E.plano({ t: F[25].start, set: plz, cast: [lola, mora, ...VEC],
  on(t, u) { bailan(t); const e = EASE.out(lin(u, 0, 0.18)); put(mora, M25.x + 0.5 * (1 - e), M25.z, -0.4); boca(mora, 'M', t, 'picara'); mora.pose({ ...ANIM.idle(t), lean: 0.12, head: [0, -0.3, 0.12] });
    put(lola, L24.x, L24.z, 0.2); lola.setFace('sorprendida'); lola.pose({ ...ANIM.idle(t), lean: -0.12 * e, head: [0, 0.45 * e, -0.1] }); },
  cam: [{ pos: [medio(L24, M25).x, 0.98, L24.z + 1.75], look: [medio(L24, M25).x, 0.8, L24.z], fov: 38 }, { pos: [medio(L24, M25).x, 0.98, L24.z + 1.66], look: [medio(L24, M25).x, 0.802, L24.z], fov: 38 }] });
sfx(F[25].start + 0.04, 'pop', 0.35);
E.plano({ t: T25b, set: plz, cast: [lola, mora, ...VEC], ver: [micro],
  on(t, u) { bailan(t); put(lola, L24.x, L24.z, 0.25); lola.setFace('aburrida'); lola.pose({ ...ANIM.idle(t), head: [-0.3, 0.2, 0] });
    moraEn(t, M25, -0.35, { ...ANIM.idle(t), armR: [-2.4, 0, -0.4], head: [-0.2, -0.15, 0] }, 'picara');
    micro.position.set(medio(L24, M25).x, 1.55 - 0.35 * EASE.out(lin(u, 0, 0.4)) + 0.012 * sin(t * 3), L24.z + 0.15); micro.rotation.z = 0.05 * sin(t * 2.1); },
  cam: [{ pos: [medio(L24, M25).x + 0.1, 1.08, L24.z + 2.2], look: [medio(L24, M25).x, 0.95, L24.z], fov: 40 }, { pos: [medio(L24, M25).x + 0.1, 1.08, L24.z + 2.05], look: [medio(L24, M25).x, 0.955, L24.z], fov: 40 }] });
sfx(T25b + 0.05, 'whoosh', 0.25);
// 26 · "Entonces lo digo fuerte."  (Lola se planta, manos en la cintura; Mora la mira)
E.plano({ t: F[26].start, set: plz, cast: [lola, mora, ...VEC],
  on(t) { bailan(t); lolaEn(t, L24, 0.5, { ...ANIM.hipHands(t), head: [-0.04, 0.1, 0] }, 'picara'); moraEn(t, M25, -0.6, ANIM.idle(t), 'neutral'); },
  cam: [{ pos: [L24.x - 0.35, 1.0, L24.z + 1.9], look: [L24.x + 0.2, 0.8, L24.z], fov: 42 }, { pos: [L24.x - 0.3, 1.0, L24.z + 1.78], look: [L24.x + 0.2, 0.805, L24.z], fov: 42 }] });

// ================================================ LAS AFUERAS: el pueblo de Mora ================================================
const AL = { x: -0.7, z: 3.6 }, AM = { x: 0.7, z: 3.6 };
const frios = (t) => { const P = [[PZ.x - 0.6, PZ.z - 0.4, 0.2], [PZ.x + 0.35, PZ.z - 0.9, -0.15], [PZ.x + 1.0, PZ.z + 0.05, -0.4]];
  const poses = [{ ...ANIM.dance(0.31, 0), snap: true }, { ...ANIM.dance(0.11, 1.3), snap: true }, { ...ANIM.dance(0.52, 2.1), snap: true }];
  pimV.forEach((c, i) => { put(c, P[i][0], P[i][1], PI + P[i][2]); c.setFace('neutral'); c.pose(poses[i]); }); };
const camPueblo = (kk0 = 0) => [{ pos: [PZ.x + 0.3, 1.6, PZ.z - 8.6], look: [PZ.x + 0.3, 1.2, PZ.z], fov: 55 }, { pos: [PZ.x + 0.32, 1.57, PZ.z - 8.1], look: [PZ.x + 0.3, 1.21, PZ.z], fov: 55 }];
// 27a · "En tu pueblo…"  (de espaldas, a la salida del pueblo: Lola señala las lomas)
const T27b = W(27, 'quien', 'whos');
E.plano({ t: F[27].start, set: afu, cast: [lola, mora],
  on(t, u) { const f = sm(u, 0.05, 0.3); lolaEn(t, AL, 0.35, { ...ANIM.idle(t), armL: [-1.55 * f, 0, 0.15] }, 'picara'); moraEn(t, AM, 0.2, ANIM.idle(t), 'neutral'); },
  cam: [{ pos: [-0.9, 1.45, 0.9], look: [2.5, 1.0, 13], fov: 46 }, { pos: [-0.85, 1.42, 1.2], look: [2.5, 1.0, 13], fov: 46 }] });
sfx(F[27].start, 'whoosh', 0.4);
// 27b · "¿quién quedó narrando?"  (el pueblo de Mora: vecinos congelados, nadie se mueve)
E.plano({ t: T27b, set: afu, cast: [...pimV], on(t) { frios(t); pantNum(NUM0); }, cam: camPueblo() });
// 28 · "Nadie."  (Mora cae en la cuenta)
E.plano({ t: F[28].start, set: afu, cast: [mora, lola],
  on(t, u) { moraEn(t, AM, -0.15, { ...ANIM.idle(t), head: [0.05, 0, 0] }, u > 0.3 ? 'sorprendida' : 'neutral'); lolaEn(t, AL, 0.5, ANIM.idle(t), 'picara'); },
  cam: cara(AM, { d: 1.72, lado: 0.25, sube: -0.04 }) });
// 29 · "¿Y tu video de hoy?"  (Lola, pícara)
E.plano({ t: F[29].start, set: afu, cast: [lola, mora],
  on(t) { lolaEn(t, AL, 0.35, { ...ANIM.idle(t), head: [0.04, 0.15, 0.08] }, 'picara'); moraEn(t, AM, -0.4, ANIM.idle(t), 'sorprendida'); },
  cam: cara(AL, { d: 1.72, lado: -0.25 }) });
// 30 · "Ay."  (Mora se tapa la boca)
E.plano({ t: F[30].start, set: afu, cast: [mora],
  on(t, u) { moraEn(t, AM, 0, { ...ANIM.idle(t), ...poseTapar(t, sm(u, 0.15, 0.4) * 0.8) }, 'sorprendida'); },
  cam: cara(AM, { d: 1.68, lado: -0.1, acerca: 0.2, sube: -0.04 }) });
// 31a · "Un video sin narradora."  (el pueblo de Mora, quieto)  31b · "Lo pasan en un segundo."  (el dedo del que mira lo pasa)
const T31b = W(31, 'lo', 'they');
E.plano({ t: F[31].start, set: afu, cast: [...pimV], on(t) { frios(t); pantNum(NUM0); },
  cam: [{ pos: [PZ.x + 1.4, 2.2, PZ.z - 6.2], look: [PZ.x - 0.2, 0.9, PZ.z], fov: 46 }, { pos: [PZ.x + 1.3, 2.15, PZ.z - 5.9], look: [PZ.x - 0.2, 0.9, PZ.z], fov: 46 }] });
E.plano({ t: T31b, set: afu, cast: [...pimV], ver: [dedo],
  on(t) { frios(t); pantNum(NUM0); },
  post(t, u, kk) { const s = EASE.inOut(lin(u, 0.15, 0.7)); enPantalla(dedo, camera, 0.18, -1.15 + 1.9 * s, { dist: 0.5, escala: 1.05 }); dedo.visible = u > 0.1 && u < 0.85; },
  camPost: true,
  cam: (t, u) => { const s = EASE.inOut(lin(u, 0.3, 0.75)); const c = camPueblo()[0]; return { pos: [c.pos[0], c.pos[1] + 1.6 * s, c.pos[2]], look: [c.look[0], c.look[1] + 2.4 * s, c.look[2]], fov: 44 }; } });
sfx(T31b + 0.3, 'whoosh', 0.5);
// 32 · "¿Cuántos se fueron?"  (Mora, desesperada, manos a la cabeza)
E.plano({ t: F[32].start, set: afu, cast: [mora, lola],
  on(t) { moraEn(t, AM, -0.3, { ...ANIM.idle(t), armR: [0, 0, -2.3], armL: [0, 0, 2.3], head: [0, 0.12 * sin(t * 7), 0] }, 'triste'); lolaEn(t, AL, 0.5, ANIM.idle(t), 'neutral'); },
  cam: cara(AM, { d: 1.9, lado: 0.3, sube: -0.04 }) });
// 33a · "Todos."  (Lola, seca)  33b · "Mira el número."  (la pantalla del pueblo de Mora cae a cero)
const T33b = W(33, 'mira', 'look');
E.plano({ t: F[33].start, set: afu, cast: [lola],
  on(t) { lolaEn(t, AL, 0, { ...ANIM.idle(t), head: [0.06, 0, 0] }, 'aburrida'); },
  cam: cara(AL, { d: 1.7, lado: 0.15 }) });
{ const P0 = pantalla.position, yaw = pantalla.rotation.y, fx = sin(yaw), fz = cos(yaw);
  const C = [P0.x + fx * 2.6, 1.8, P0.z + fz * 2.6], L = [P0.x, 1.72, P0.z];
  E.plano({ t: T33b, set: afu, cast: [...pimV],
    on(t, u, kk) { frios(t); const q = EASE.in(lin(u, 0.15, 0.95)); pantNum(NUM0 * (1 - q)); },
    cam: [{ pos: C, look: L, fov: 40 }, { pos: [lerp(C[0], L[0], 0.22), 1.78, lerp(C[2], L[2], 0.22)], look: L, fov: 40 }] });
  for (let n = 0; n < 8; n++) sfx(T33b + 0.25 + n * 0.11, 'clang', 0.12); }
// 34a · "Me voy."  (Mora se da vuelta, decidida)  34b · "Pero vuelvo."  (la señala por encima del hombro)
const T34b = W(34, 'pero', 'but');
E.plano({ t: F[34].start, set: afu, cast: [mora, lola],
  on(t, u) { moraEn(t, AM, -0.2 + 1.2 * sm(u, 0.1, 0.5), { ...ANIM.idle(t), head: [0, -0.3 * sm(u, 0.1, 0.5), 0] }, 'enojada'); lolaEn(t, AL, 0.4, ANIM.idle(t), 'neutral'); },
  cam: cara(medio(AL, AM, 0.7), { d: 2.3, lado: 0.2, fov: 42 }) });
E.plano({ t: T34b, set: afu, cast: [mora],
  on(t) { moraEn(t, AM, 1.0, { ...ANIM.idle(t), armR: [-1.45, 0, 0.55], head: [0, -0.95, 0], torso: [0, -0.3, 0] }, 'picara'); },
  cam: cara(AM, { d: 1.8, lado: -0.4, sube: -0.04 }) });
// 35 · "Trae pan."  (Lola, sin cambiar la cara)
E.plano({ t: F[35].start, set: afu, cast: [lola],
  on(t) { lolaEn(t, AL, 0.1, { ...ANIM.idle(t), armR: [0, 0, -0.4 - 0.25 * Math.max(0, sin(t * 10))] }, 'aburrida'); },
  cam: cara(AL, { d: 1.72, lado: -0.2, acerca: 0.12 }) });
// 36 · "¡Pim pim pim!" (se aleja): Mora se va bailando por la ruta hacia las lomas; un golpe de baile por pim, cada plano más lejos
const g36 = GP(36);
const ruta = t => { const u = Math.max(0, t - g36[0] + 0.25); return { x: 0.55 + 0.15 * sin(u * 3), z: AM.z + 0.6 + 1.25 * u }; };
const camsAleja = [
  (t) => { const p = ruta(t); return { pos: [p.x + 0.3, 1.0, p.z - 2.0], look: [p.x, 0.75, p.z], fov: 42 }; },
  (t) => { const p = ruta(t); return { pos: [p.x + 1.5, 0.85, p.z - 1.6], look: [p.x, 0.75, p.z], fov: 44 }; },
  (t) => { const p = ruta(t); return { pos: [1.7, 1.25, AL.z - 1.5], look: [p.x - 0.2, 0.85, p.z + 1.5], fov: 44 }; },
];
g36.forEach((g, j) => E.plano({ t: g, set: afu, cast: j === 2 ? [mora, lola] : [mora], ver: [gM[j]], golpes: [[g, 0.02]],
  on(t) { const p = ruta(t); put(mora, p.x, p.z, j === 2 ? 0.05 : PI - 0.1 + 0.2 * sin(t * 4)); mora.setFace('risa'); mora.pose(pimPose(t, g36));
    if (j === 2) lolaEn(t, AL, 0.15, ANIM.idle(t), 'neutral'); },
  post(t) { globos(gM, t, j, g36, mora, { s: 0.75 - 0.15 * j }); },
  cam: (t) => camsAleja[j](t) }));
g36.forEach((g, j) => sfx(g, 'tap', 0.32 - 0.08 * j));
// 37a · "Qué pegadizo."  (Lola la mira irse)  37b · "Pim… No. No."  (se le escapa medio pim con un pasito y se tapa la boca)
const T37b = W(37, 'pim');
E.plano({ t: F[37].start, set: afu, cast: [lola],
  on(t) { lolaEn(t, AL, 0, { ...ANIM.idle(t), head: [0.04, 0.12 * sin(t * 2), 0.08] }, 'feliz'); },
  cam: cara(AL, { d: 1.75, lado: 0.3 }) });
E.plano({ t: T37b - 0.05, set: afu, cast: [lola],
  on(t, u) { const hit = bell(u, 0, 0.35), tap = sm(u, 0.3, 0.5);
    const base = { ...ANIM.idle(t), armR: [0.1, 0, -1.9 * hit], hips: [0, 0, 0.16 * hit], torso: [0, 0, -0.12 * hit], head: [0.05, 0.3 * sin(t * 9) * sm(u, 0.6, 0.8), 0.08 * hit] };
    lola.setFace(u < 0.3 ? 'risa' : 'sorprendida'); put(lola, AL.x, AL.z, 0);
    lola.pose(tap > 0 ? { ...base, ...poseTapar(t, 0.72 * tap), head: [0.12 * tap, base.head[1], 0] } : base); },
  cam: cara(AL, { d: 1.72, lado: -0.15, acerca: 0.2 }) });
sfx(T37b, 'pop', 0.25);

// 38 · trío final en la plaza: Lola GRANDE, tres saltos; el pueblo, otra vez el suyo, festeja con un saltito por huss
const g38 = GH(38), L38 = LP;
trio(g38, { set: plz, cast: [lola, ...VEC], ver: [...gL] }, [
  [{ pos: [L38.x + 0.4, 1.5, L38.z + 3.6], look: [L38.x + 0.2, 0.9, L38.z - 1.2], fov: 46 }, { pos: [L38.x + 0.38, 1.45, L38.z + 3.4], look: [L38.x + 0.2, 0.9, L38.z - 1.2], fov: 46 }],
  [{ pos: [L38.x - 0.7, 0.38, L38.z + 1.6], look: [L38.x, 0.65, L38.z], fov: 50 }, { pos: [L38.x - 0.65, 0.37, L38.z + 1.5], look: [L38.x, 0.66, L38.z], fov: 50 }],
  cara(L38, { d: 1.7, lado: 0.12, fov: 40, acerca: 0.22 }),
], (t, j) => { festejan(t, g38); put(lola, L38.x, L38.z, 0); lola.setFace(t > g38[2] + 0.35 ? 'risa' : 'grito'); lola.pose(saltoHuss(t, g38)); },
(t, j) => globos(gL, t, j, g38, lola));

// zoom-punch + temblor de los tríos de Lola y Mora (un plano cada uno) y push extra de 4 %/s
E.alDibujar = q => { const gs = q >= g5[0] && q < g6[0] ? g5 : q >= g6[0] && q < F[7].start ? g6 : null; if (!gs) return;
  const m = (1 + 0.04 * (q - gs[0])) * (1 + punchHuss(q, gs)); camera.fov = fovMag(camera.fov, m); camera.updateProjectionMatrix();
  const o = temblor(q, gs); if (o) camera.translateX(o * 2 * 2.1 * Math.tan(camera.fov * PI / 360) * 9 / 16); camera.updateMatrixWorld(); };
E.iniciar();
{ const rf0 = window.renderFrame; window.renderFrame = t => { PARTIDA = null; rf0(t); }; window.renderFrame(0); }
