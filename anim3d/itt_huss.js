// inthistown #5 — "En este pueblo todos dicen huss… menos yo." (ES y EN: la misma escena)
// Lola inventó el "huss" para saltar la soga; la alcaldesa lo usa en un discurso y lo copia el pueblo entero (y sesenta pueblos más).
// Sin Lola se gasta; vuelven todos a pedirle uno nuevo… y ella lo grita igual mientras todos lo anotan.
// Un plano por frase (los "huss huss huss" son tres mini-planos). Todo sale de los tiempos de la voz.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { calle, plaza, cuadra, bingo, despacho, panaderia, casaLola, prepararRender, atril, afueras } from '/lib/pueblo.js';
import { crearEpisodio, PI, V, clamp, lerp, sm, lin, bell, hacia, nubes, textoMundo, faseRitmo, faseGolpes, aire, poseSaltar, sogaDe,
  perro, paloma, posar, poseLlamar, sombreroDe, poseAmasar, golpes, puestoEn, masa, globo, sobre, globoPop, libretaDe, poseLibreta, poseTapar, hud, grisDe } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const TX = { es: { kiosco: 'KIOSCO', pan: 'PANADERÍA', alc: 'ALCALDESA', ruta: ['BIENVENIDOS AL', 'PUEBLO DEL HUSS'], mal: 'JUS?' },
             en: { kiosco: 'KIOSK', pan: 'BAKERY', alc: 'MAYOR', ruta: ['WELCOME TO', 'HUSS TOWN'], mal: 'HUSH?' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };
const sin = Math.sin, cos = Math.cos;
const NF = F.length;

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const calleD = E.set(calle(scene, { seed: 3 }));
const cua = E.set(cuadra(scene, { cartel: TX.pan }));
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const bin = E.set(bingo(scene, {}));
const des = E.set(despacho(scene, { cartel: TX.alc }));
const casa = E.set(casaLola(scene, {}));
const afu = E.set(afueras(scene, { cartel: TX.ruta, huss: 'HUSS' }));
const T0 = { x: -3.4, z: -8.6 };                      // la tarima del discurso, en la plaza
const atr = atril({}); atr.group.position.set(T0.x, 0, T0.z); E.prop(atr.group);
const OR = { x: T0.x + atr.anchors.orador.x, y: atr.anchors.orador.y, z: T0.z + atr.anchors.orador.z };
const LZ = { x: -3.4, z: 2.4 };                       // el rincón de Lola en la plaza (donde salta la soga)
const BQ = { x: -3.92, z: -1.11, ry: 2.12 };          // banco de la plaza

// pueblo gris (frases 25-27): copia de materiales por escenario, se prende en entrar() de cada plano
const GRIS = [[plz, grisDe(plz)], [calleD, grisDe(calleD)], [casa, grisDe(casa)], [afu, grisDe(afu)]];
const CIELO0 = new THREE.Color(0x9fd8fb), CIELOG = new THREE.Color(0xaab0b9);

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const somb = sombreroDe(alc, 0x3a2a55); alc.parts.head.add(somb); somb.position.y = alc.dims.hH * 0.945;
const pana = E.actor(makeBlocky(LOOKS.panadero));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const abu = E.actor(makeBlocky(LOOKS.abuela));
const vec = [1, 2, 3, 5, 6, 8, 9, 11, 12].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
const COLV = [0xff8fb1, 0x5fb0f0, 0xffd23a, 0xb96bff, 0xff8a1f];        // los de los otros pueblos (mismos colores que sus pueblitos)
const vis = COLV.map((c, i) => E.actor(makeBlocky({ ...LOOKS.vecino(21 + i * 4), shirt: c, gorro: 'gorra', gorroColor: c, mangas: 'cortas' })));

// ------------------------------------------------ utilería ------------------------------------------------
const sL = sogaDe(lola, { color: 0xff5a7a }); E.prop(sL.grupo);
const PERROS = [
  perro({ s: 1.35, color: 0xe0a64a, panza: 0xf6d9a0, orejas: 'caidas', collar: 0x3fa7d6, k: 0.3 }),
  perro({ s: 0.95, largo: 1.75, pata: 0.5, color: 0x8a4a22, hocico: 0xa8642f, orejas: 'caidas', collar: 0xffd23a, k: 1.1 }),
  perro({ s: 1.1, color: 0xfaf7f2, manchas: 0x2a2a33, orejas: 'paradas', collar: 0xe63946, k: 2.2 }),
];
PERROS.forEach(p => E.prop(p.g));
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
const PM = puestoEn(pana, pan.anchors.mostrador.y + 0.13);
const bollo = masa(pana.dims.torW / 0.42); E.prop(bollo);
const bolilla = E.prop(G()); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 12), toy(0xffffff)); bolilla.add(b); const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 20), toy(0xe63946)); bolilla.add(r); }
const timbre = E.prop(G()); timbre.add(rbox(0.12, 0.16, 0.03, 0xffffff, { r: 0.01 })); timbre.add(rbox(0.06, 0.06, 0.03, 0xe63946, { z: 0.02, r: 0.02, shadow: false }));
const H = nubes(scene, 60, 0xffffff);
// globos de texto
const GL = Array.from({ length: 12 }, (_, i) => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const gLola = E.prop(globo('HUSS!', { cola: -1, alto: 0.3 }));
const gLola2 = E.prop(globo('HUSS!', { cola: 1, alto: 0.3 }));
const gMal = E.prop(globo(TX.mal, { cola: 1, italica: true, alto: 0.3, color: '#6a4c93' }));
const gPerro = [0, 1, 2].map(i => E.prop(globo('huss', { alto: 0.17, cola: i === 2 ? 1 : -1 })));
const gTito = E.prop(globo('huss', { alto: 0.13, cola: 1 }));
const gGris = [0, 1, 2].map(i => E.prop(globo('huss…', { fondo: '#d4d7dc', color: '#6b707b', borde: '#6b707b', alto: 0.2, cola: i % 2 ? 1 : -1 })));
const pregs = [0, 1, 2, 3].map(() => E.prop(textoMundo('?', { color: '#ffffff', alto: 0.2 })));
const excl = E.prop(textoMundo('!', { color: '#ffd23a', alto: 0.24 }));
// libretas: una por vecino de la puerta + la de Lola (con 60 palitos)
const COLL = [0x3fa7d6, 0xe63946, 0x6fc35a, 0xb96bff, 0xff8a1f, 0x2ec4b6];
const LB = COLL.map(c => { const l = libretaDe({ color: c, s: 1.5 }); E.prop(l.grupo); return l; });
const lbLola = libretaDe({ color: 0xff8a1f, palitos: 60, s: 1.6 }); E.prop(lbLola.grupo);
// banderitas de los visitantes
const banderita = col => { const g = G(); g.add(rbox(0.016, 0.5, 0.016, 0xffffff, { y: 0.18, shadow: false }));
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.28, -0.08); sh.lineTo(0, -0.17); sh.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), toy(col, { side: THREE.DoubleSide })); m.position.y = 0.43; g.add(m); return E.prop(g); };
const BAND = COLV.map(banderita);
const cnt = E.prop(hud('1', { alto: 0.1 }));

// ------------------------------------------------ ayudantes ------------------------------------------------
const plano = d => { const on = d.on, ent = d.entrar;
  d.entrar = () => { for (const [s, g] of GRIS) g(s === d.set ? (d.gris || 0) : 0);
    if (d.gris) scene.background = CIELO0.clone().lerp(CIELOG, Math.min(1, d.gris * 1.4));
    if (ent) ent(); };
  d.on = (t, u, kk, dd) => { if (on) on.call(d, t, u, kk, dd); H.update(t); atr.update(t); };
  return E.plano(d); };
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
/** v4: la cabeza es más alta; abre un poco el plano (fov) para que no se corte arriba. */
const cab = (cam, k = 1) => cam.map(c => ({ ...c, fov: c.fov * (1 + 0.15 * k) }));
/** Globo arriba de c que aparece en t0 (y se va en t1). Llamar en post. */
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
/** Tres mini-planos para un "huss huss huss". on(t, j, u, kk) / post(t, j). */
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55, pre = 0.3 } = {}) {
  const Gs = husses(i), ini = [Gs[0] - 0.2, Gs[1] - 0.09, Gs[2] - 0.05];  // huss fijo (0,59 s): mini-planos de 6 cuadros o más
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.3); });
  cams.forEach((cam, j) => plano({ ...base, t: ini[j], cam, golpes: [[Gs[j], amp]],
    on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  return { Gs, ini };
}
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
const lolaSalta = (t, f, o = {}) => { put(lola, o.x ?? LZ.x, o.z ?? LZ.z, o.yaw ?? 0); lola.pose({ ...poseSaltar(lola, f, t, o), ...(o.extra || {}) }); };
/** Camina dist en dirección yaw desde (x0, z0) arrancando en t0, y frena. */
function camina(c, x0, z0, yaw, t, t0, dist, extra = {}, vel = 1.2) {
  const w = ANIM.walkStop(c, t, t0, dist, { vel }); put(c, x0 + sin(yaw) * w.dist, z0 + cos(yaw) * w.dist, yaw);
  c.pose(w.done ? { ...ANIM.idle(t, x0), ...ANIM.brake(t, t0 + w.T), ...extra } : { ...w.pose, ...extra }); return w;
}
/** Sentado en el banco de la plaza (xl = lugar a lo largo del banco). */
const enBanco = (c, xl) => { const R = BQ.ry, x = BQ.x + cos(R) * xl, z = BQ.z - sin(R) * xl; put(c, x + sin(R) * 0.06, z + cos(R) * 0.06, R, 0.49 + c.dims.dep * 0.5 - c.dims.leg); };
const SENT = { legL: [-1.5, 0, 0.04], legR: [-1.5, 0, -0.04] };
const grita = (t, t0, d = 0.32) => t >= t0 && t < t0 + d;

// ================================================ PLANOS ================================================
// 0a · "En este pueblo todos…"  (la calle: los vecinos caminan)   0a2 · "…dicen huss…" (cada uno larga su globo)
const T_DICEN = E.palabra(0, 'dicen', 'says') - 0.06;
const T_MENOS = E.palabra(0, 'menos', 'except') - 0.02;
const W0 = [[vec[0], -1.2, 0.35, 0], [vec[1], -2.6, -0.15, 1], [vec[2], -4.0, 0.4, 2], [vec[3], -5.4, -0.1, 3], [vec[4], -0.1, -0.3, 4]];
const TH0 = W0.map((_, i) => T_DICEN + 0.12 + i * 0.17);
const calle0 = t => W0.forEach(([c, x0, z, i]) => { const x = x0 + (0.78 + 0.06 * i) * t; put(c, x, z, PI / 2 + 0.04 * sin(i * 2));
  c.setFace(grita(t, TH0[i]) ? 'grito' : t > TH0[i] ? 'feliz' : 'neutral'); c.pose({ ...ANIM.step(c, x - x0, { swing: 0.42 }), head: [0.04, 0.35 * sin(t * 0.7 + i) * (t < TH0[i] ? 1 : 0) + (t > TH0[i] ? 0.5 : 0), 0] }); });
const calle0p = t => W0.forEach(([c], i) => pop(GL[i], c, t, TH0[i], Infinity, { sube: 0.08 }));
plano({ t: 0, set: calleD, cast: W0.map(c => c[0]), ver: [],
  on(t) { calle0(t); },
  cam: [{ pos: [1.4, 1.5, 4.6], look: [-2.6, 0.9, 0.1], fov: 42 }, { pos: [1.6, 1.45, 4.2], look: [-1.9, 0.9, 0.1], fov: 42 }] });
plano({ t: T_DICEN, set: calleD, cast: W0.map(c => c[0]), ver: GL.slice(0, 5),
  on(t) { calle0(t); }, post(t) { calle0p(t); },
  cam: [{ pos: [0.9, 1.25, 3.3], look: [-1.0, 1.15, 0.1], fov: 44 }, { pos: [1.0, 1.22, 3.0], look: [-0.7, 1.15, 0.1], fov: 44 }] });
TH0.forEach((t, i) => sfx(t, 'pop', 0.3 + 0.05 * (i % 2)));
for (let n = 0; n < 5; n++) sfx(0.2 + n * 0.42, 'step', 0.28);

// 0b · "…menos yo."  (Lola en la plaza, brazos cruzados, boca cerrada; mira a cámara)
plano({ t: T_MENOS, set: plz, cast: [lola], ver: [],
  on(t, u) { put(lola, LZ.x, LZ.z, 0.1); lola.setFace(u > 0.45 ? 'picara' : 'neutral');
    lola.pose({ ...ANIM.crossArms(t), head: [0.04, -0.3 * (1 - sm(u, 0.1, 0.45)), 0.12 * sm(u, 0.3, 0.6)], hips: [0, 0, 0.05] }); },
  cam: cab([{ pos: [LZ.x + 0.3, 0.95, LZ.z + 2.5], look: [LZ.x, 0.8, LZ.z], fov: 34 }, { pos: [LZ.x + 0.22, 0.93, LZ.z + 2.2], look: [LZ.x, 0.82, LZ.z], fov: 34 }]) });
sfx(T_MENOS, 'whoosh', 0.45);

// 1 · "Y eso que lo inventé yo."  (manos en la cintura, mentón arriba: orgullosa)
plano({ t: F[1].start, set: plz, cast: [lola], ver: [],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, -0.15); lola.setFace(kk > 0.35 ? 'picara' : 'feliz');
    lola.pose({ ...ANIM.hipHands(t), head: [-0.16 * sm(kk, 0.2, 0.5), 0.1, 0.1 * sm(kk, 0.4, 0.7)], y: 0.02 * bell(kk, 0.3, 0.6) }); },
  cam: cab([{ pos: [LZ.x - 0.55, 0.5, LZ.z + 1.9], look: [LZ.x, 0.88, LZ.z], fov: 36 }, { pos: [LZ.x - 0.45, 0.52, LZ.z + 1.6], look: [LZ.x, 0.9, LZ.z], fov: 36 }]) });
sfx(F[1].start + 0.1, 'whoosh', 0.3); sfx(E.palabra(1, 'invent') + 0.05, 'tap', 0.35);

// 2 · "¡Huss huss huss!"  (salta la soga: la soga pega en el piso en cada huss; un globo por golpe)
{ const Gs = husses(2), fase = t => faseGolpes(t, Gs, 2.2);
  trioHuss(2, { set: plz, cast: [lola], ver: [sL.grupo, gLola] }, [
    [{ pos: [LZ.x + 0.3, 0.85, LZ.z + 3.0], look: [LZ.x, 0.88, LZ.z], fov: 40 }, { pos: [LZ.x + 0.25, 0.85, LZ.z + 2.7], look: [LZ.x, 0.9, LZ.z], fov: 40 }],
    [{ pos: [LZ.x - 2.2, 0.35, LZ.z + 1.0], look: [LZ.x, 0.95, LZ.z], fov: 44 }, { pos: [LZ.x - 2.0, 0.35, LZ.z + 0.8], look: [LZ.x, 0.97, LZ.z], fov: 44 }],
    [{ pos: [LZ.x - 1.4, 2.0, LZ.z + 2.4], look: [LZ.x, 0.6, LZ.z], fov: 40 }, { pos: [LZ.x - 1.25, 1.9, LZ.z + 2.15], look: [LZ.x, 0.62, LZ.z], fov: 40 }],
  ], (t, j) => { const f = fase(t); lola.setFace(aire(f) > 0.3 ? 'grito' : 'risa'); lolaSalta(t, f, { h: 0.15 }); },
  (t, j) => { sL.girar(fase(t), { vel: 2.2 }); pop(gLola, lola, t, Gs[j], Infinity, { sube: 0.12, lado: 0.12, s: 1 + 0.15 * j }); });
  Gs.forEach(g => sfx(g, 'thud', 0.4)); }

// 3 · "Era mío. Para saltar la soga."  (salta, feliz, la cámara la acompaña)
plano({ t: F[3].start, set: plz, cast: [lola], ver: [sL.grupo],
  on(t) { lola.setFace('risa'); lolaSalta(t, faseRitmo(t, 2.1), { h: 0.14 }); }, post(t) { sL.girar(faseRitmo(t, 2.1), { vel: 2.1 }); },
  cam: [{ pos: [LZ.x - 1.4, 1.0, LZ.z + 2.5], look: [LZ.x, 0.68, LZ.z], fov: 40 }, { pos: [LZ.x - 0.7, 0.92, LZ.z + 2.2], look: [LZ.x, 0.68, LZ.z], fov: 40 }] });
for (let n = 0; n < 4; n++) sfx(F[3].start + 0.24 + n / 2.1, 'thud', 0.22);

// 4 · "Un día lo dije en la plaza."  (Lola salta y lo dice; atrás pasa la alcaldesa)
const T_DIJE = E.palabra(4, 'dije', 'said');
const AW = { x: LZ.x - 3.0, z: LZ.z - 2.3 };
plano({ t: F[4].start, set: plz, cast: [lola, alc], ver: [sL.grupo, gLola, atr.group],
  on(t, u) { lola.setFace(grita(t, T_DIJE, 0.4) ? 'grito' : 'risa'); lolaSalta(t, faseRitmo(t, 2.1), { h: 0.14 });
    const x = AW.x + 0.75 * u; put(alc, x, AW.z, PI / 2 - 0.15); alc.setFace('neutral'); alc.pose({ ...ANIM.step(alc, x - AW.x, { swing: 0.4 }), armL: [-0.3, 0, 0.1] }); },
  post(t) { sL.girar(faseRitmo(t, 2.1), { vel: 2.1 }); pop(gLola, lola, t, T_DIJE, Infinity, { sube: 0.12, lado: 0.1 }); },
  cam: [{ pos: [LZ.x + 1.5, 1.25, LZ.z + 3.0], look: [LZ.x - 0.9, 0.85, LZ.z - 1.0], fov: 42 }, { pos: [LZ.x + 1.35, 1.2, LZ.z + 2.7], look: [LZ.x - 0.9, 0.85, LZ.z - 1.0], fov: 42 }] });
sfx(T_DIJE, 'pop', 0.4); for (let n = 0; n < 3; n++) sfx(F[4].start + 0.24 + n / 2.1, 'thud', 0.2);

// 5 · "La alcaldesa lo escuchó."  (se frena, gira la cabeza hacia Lola; "!" arriba)
const A5 = { x: AW.x + 0.75 * (F[5].start - F[4].start), z: AW.z };
plano({ t: F[5].start, set: plz, cast: [alc, lola], ver: [excl, sL.grupo],
  on(t, u, kk) { const w = camina(alc, A5.x, A5.z, PI / 2 - 0.15, t, F[5].start - 0.35, 0.5, { head: [0, -0.9 * sm(kk, 0.2, 0.45), 0], armL: [-0.3, 0, 0.1] });
    alc.setFace(kk < 0.25 ? 'neutral' : kk < 0.6 ? 'sorprendida' : 'picara'); lola.setFace('risa'); lolaSalta(t, faseRitmo(t, 2.1), { h: 0.14 }); },
  post(t, u, kk) { sL.girar(faseRitmo(t, 2.1), { vel: 2.1 }); alc.headTop(_a); excl.position.set(_a.x + 0.05, _a.y + 0.28 + 0.03 * sin(t * 9), _a.z); excl.quaternion.copy(camera.quaternion);
    const e = EASE.back(lin(kk, 0.28, 0.45)); excl.scale.setScalar(Math.max(0.001, e)); },
  cam: [{ pos: [A5.x + 1.9, 1.35, A5.z + 1.6], look: [A5.x + 0.5, 1.1, A5.z], fov: 38 }, { pos: [A5.x + 1.75, 1.33, A5.z + 1.45], look: [A5.x + 0.5, 1.12, A5.z], fov: 38 }] });
sfx(F[5].start + 0.35 * (F[5].end - F[5].start), 'pop', 0.4);

// 6 · "Y lo dijo en su discurso."  (tarima con atril; la gente adelante; ella habla con las manos)
const PUB = [[-1.75, 2.6], [-1.0, 3.2], [0.95, 2.9], [1.7, 3.3], [-1.45, 4.0], [1.35, 4.0]];
const publico = (t, cara = 'feliz', o = {}) => PUB.forEach(([dx, dz], i) => { const c = vec[i]; put(c, T0.x + dx, T0.z + dz, PI - dx * 0.12);
  c.setFace(typeof cara === 'function' ? cara(i) : cara); c.pose(o.pose ? o.pose(t, i) : { ...ANIM.listen(t, i * 1.7), head: [-0.12, 0, 0.05 * sin(t + i)] }); });
const alcAtril = (t, extra = {}) => { put(alc, OR.x, OR.z, 0, OR.y); alc.pose({ ...ANIM.talk(t, 1), ...extra }); };
plano({ t: F[6].start, set: plz, cast: [alc, ...vec.slice(0, 6)], ver: [atr.group],
  on(t) { alcAtril(t); alc.setFace('hablando'); publico(t); },
  cam: [{ pos: [T0.x + 0.5, 1.75, T0.z + 5.0], look: [T0.x, 1.3, T0.z], fov: 40 }, { pos: [T0.x + 0.4, 1.75, T0.z + 4.4], look: [T0.x, 1.35, T0.z], fov: 40 }] });
sfx(F[6].start, 'whoosh', 0.35); sfx(F[6].start + 0.4, 'tap', 0.3);

// 7 · "Mal dicho. Pero lo dijo."  (de cerca, en el atril: cara de esfuerzo, globo "JUS?"; después, orgullosa)
const T_PERO = E.palabra(7, 'pero', 'but');
plano({ t: F[7].start, set: plz, cast: [alc], ver: [atr.group, gMal],
  on(t) { const ok = t > T_PERO; alcAtril(t, ok ? { armR: [-0.2, 0, -2.4 + 0.15 * sin(t * 8)] } : { head: [0.05, 0, 0.08 * sin(t * 5)], armR: [-1.0, 0, -0.1], armL: [-1.0, 0, 0.1] });
    alc.setFace(ok ? 'feliz' : 'grito'); },
  post(t) { pop(gMal, alc, t, F[7].start + 0.12, Infinity, { sube: 0.04, lado: 0.02, s: 0.75 }); gMal.rotation.z += -0.12; },
  cam: [{ pos: [OR.x + 0.45, 1.7, OR.z + 2.1], look: [OR.x, 1.65, OR.z], fov: 38 }, { pos: [OR.x + 0.4, 1.68, OR.z + 1.9], look: [OR.x, 1.66, OR.z], fov: 38 }] });
sfx(F[7].start + 0.12, 'pop', 0.4); sfx(T_PERO, 'tap', 0.35);

// 8 · "Al otro día lo decía todo el pueblo."  (frente de la panadería: los vecinos charlan a puro huss)
const C8 = [[vec[0], -3.05, 0.65, 0.25], [vec[1], -1.95, 0.6, -0.3], [vec[2], -3.6, -0.15, 0.4], [vec[3], -2.5, -0.25, 0], [vec[4], -1.4, -0.1, -0.45]];
const TH8 = C8.map((_, i) => F[8].start + 0.15 + i * 0.32);
plano({ t: F[8].start, set: cua, cast: C8.map(c => c[0]), ver: GL.slice(0, 5),
  on(t) { C8.forEach(([c, x, z, yaw], i) => { put(c, x, z, yaw); c.setFace(grita(t, TH8[i]) ? 'grito' : 'feliz'); c.pose({ ...ANIM.talk(t, i * 2), head: [0.02, 0.15 * sin(t * 1.2 + i), 0.05 * sin(t * 2 + i)] }); }); },
  post(t) { C8.forEach(([c], i) => pop(GL[i], c, t, TH8[i], Infinity, { sube: 0.06, lado: i % 2 ? 0.1 : -0.1 })); },
  cam: [{ pos: [-2.2, 1.55, 4.3], look: [-2.5, 1.2, 0.1], fov: 44 }, { pos: [-2.35, 1.5, 3.7], look: [-2.5, 1.2, 0.1], fov: 44 }] });
TH8.forEach(t => sfx(t, 'pop', 0.3));

// 9 · "¡Huss huss huss!"  (todo el pueblo a coro; Lola en el medio, brazos cruzados y boca cerrada)
const CORO = [[-1.4, -1.0], [-0.7, -1.5], [0.1, -1.8], [0.9, -1.4], [1.5, -0.9], [-1.9, -2.2], [-0.3, -2.6], [1.3, -2.4], [0.6, -3.1]];
{ const Gs = husses(9);
  const coro = t => CORO.forEach(([dx, dz], i) => { const c = vec[i]; put(c, LZ.x + dx, LZ.z + dz, -dx * 0.15); c.setFace('grito'); c.pose({ ...ANIM.cheer(t, i * 1.3), mouth: 'open' }); });
  trioHuss(9, { set: plz, cast: [lola, ...vec], ver: GL.slice(0, 9) }, [
    [{ pos: [LZ.x + 0.4, 1.7, LZ.z + 4.4], look: [LZ.x, 1.05, LZ.z - 1.2], fov: 42 }, { pos: [LZ.x + 0.35, 1.65, LZ.z + 4.1], look: [LZ.x, 1.05, LZ.z - 1.2], fov: 42 }],
    [{ pos: [LZ.x + 2.6, 1.05, LZ.z + 0.6], look: [LZ.x - 0.3, 1.35, LZ.z - 1.6], fov: 42 }, { pos: [LZ.x + 2.45, 1.05, LZ.z + 0.5], look: [LZ.x - 0.3, 1.35, LZ.z - 1.6], fov: 42 }],
    cab([{ pos: [LZ.x + 0.15, 0.92, LZ.z + 1.75], look: [LZ.x, 0.95, LZ.z], fov: 38 }, { pos: [LZ.x + 0.12, 0.9, LZ.z + 1.55], look: [LZ.x, 0.95, LZ.z], fov: 38 }], 1.8),
  ], (t, j) => { coro(t); put(lola, LZ.x, LZ.z, 0); lola.setFace('enojada'); lola.pose({ ...ANIM.crossArms(t), head: [0.06, 0, -0.06] }); },
  (t, j) => { CORO.forEach((_, i) => pop(GL[i], vec[i], t, Gs[j] + (i % 3) * 0.02, Infinity, { sube: 0.05, s: 0.9 + 0.1 * j })); });
  Gs.forEach(g => sfx(g, 'boom', 0.18)); }

// 10 · "El panadero lo dice para amasar."  (detrás del mostrador; cada empujón, un huss)
const MO = pan.anchors.mostrador, PX = MO.x + 0.2, PZ = MO.z - PM.z;
{ const ts = [0.2, 0.62, 1.04, 1.46].map(d => F[10].start + d);
  plano({ t: F[10].start, set: pan, cast: [pana], ver: [bollo, GL[0], GL[1]],
    on(t) { const p = golpes(t, ts); put(pana, PX, PZ, 0); pana.setFace(p > 0.4 ? 'grito' : 'feliz'); pana.pose(poseAmasar(pana, p, t, { a0: PM.a0 })); bollo.position.set(PX, MO.y, MO.z); bollo.aplastar(p); },
    post(t) { const j = ts.filter(x => t >= x).length - 1; [GL[0], GL[1]].forEach((b, n) => { const tj = ts[j] ?? Infinity; pop(b, pana, t, (j % 2 === n) ? tj : Infinity, Infinity, { sube: 0.1, lado: n ? 0.15 : -0.15, s: 0.75 }); if (j % 2 !== n) b.visible = false; }); },
    cam: [{ pos: [PX + 1.25, 1.5, PZ + 0.95], look: [PX, 1.12, PZ + 0.2], fov: 42 }, { pos: [PX + 1.15, 1.48, PZ + 0.85], look: [PX, 1.12, PZ + 0.2], fov: 42 }] });
  ts.forEach(t => { sfx(t, 'thud', 0.4); sfx(t + 0.02, 'pop', 0.25); H.puf(t, [PX, MO.y + 0.12, MO.z], { n: 6, r: 0.25, size: 0.05, sube: 0.12 }); }); }

// 11 · "El cartero, para tocar el timbre."  (aprieta el timbre de la casa de Lola: en vez de "ring", huss)
const PL = cua.anchors.lola, LF = { x: PL.x, z: PL.z + 0.15 };
const TB = { x: PL.x + 0.72, y: 1.02, z: PL.z - 0.32 };
{ const tT = E.palabra(11, 'timbre', 'doorbell') - 0.05;
  plano({ t: F[11].start, set: cua, cast: [cart], ver: [timbre, GL[2]],
    on(t, u, kk) { const yaw = -2.07; put(cart, TB.x + 0.55, TB.z + 0.3, yaw); const pr = sm(t, tT - 0.35, tT);
      cart.setFace(grita(t, tT, 0.4) ? 'grito' : 'feliz'); cart.pose({ ...ANIM.idle(t), armR: [-1.45 * pr - 0.1, 0, 0.25 * pr], armL: [-0.5, 0, 0.1], head: [0.02, 0.6 * (1 - pr) * sm(kk, 0, 0.2), 0] }); },
    post(t) { timbre.position.set(TB.x, TB.y, TB.z); pop(GL[2], cart, t, tT, Infinity, { sube: 0.1, lado: -0.12 }); },
    cam: [{ pos: [TB.x - 0.3, 1.35, TB.z + 0.95], look: [TB.x + 0.45, 1.12, TB.z + 0.25], fov: 50 }, { pos: [TB.x - 0.25, 1.34, TB.z + 0.88], look: [TB.x + 0.45, 1.12, TB.z + 0.25], fov: 50 }] });
  sfx(tT, 'clang', 0.5); sfx(tT + 0.02, 'pop', 0.35); }

// 12 · "La señora del bingo ya no canta bingo."  (levanta la bolilla y canta huss; los jugadores, felices)
const ABU = { x: 1.55, z: 0.2 }, BV = bin.anchors.vecinos;
{ const tB = F[12].start + 0.45;
  plano({ t: F[12].start, set: bin, cast: [abu, vec[5], vec[6]], ver: [bolilla, GL[3], GL[4]],
    on(t) { put(abu, ABU.x, ABU.z, -0.35); const up = sm(t, tB - 0.35, tB); abu.setFace(t > tB ? 'grito' : 'feliz'); abu.pose({ ...ANIM.idle(t), armR: [-0.2 * up, 0, -2.7 * up - 0.05], armL: [-0.9 + 0.2 * sin(t * 4), 0, 0.2], head: [-0.15 * up, 0, 0.08 * sin(t * 3)] });
      [[vec[5], BV[0]], [vec[6], BV[2]]].forEach(([c, a], i) => { put(c, a.x, a.z, hacia(a, ABU)); c.setFace(t > tB + 0.25 + i * 0.2 ? 'grito' : 'feliz'); c.pose({ ...ANIM.idle(t, i * 3), ...(t > tB + 0.25 + i * 0.2 ? { armR: [-0.3, 0, -2.5] } : { armR: [-1.2, 0, 0.1] }) }); }); },
    post(t) { abu.hand('R', _a); bolilla.position.set(_a.x, _a.y + 0.07, _a.z); pop(GL[3], abu, t, tB, Infinity, { sube: 0.1, lado: -0.2 }); pop(GL[4], vec[5], t, tB + 0.25, Infinity, { sube: 0.06, s: 0.8 }); },
    cam: [{ pos: [ABU.x - 1.05, 1.05, ABU.z + 2.3], look: [ABU.x - 0.3, 0.95, ABU.z], fov: 44 }, { pos: [ABU.x - 0.9, 1.02, ABU.z + 2.05], look: [ABU.x - 0.3, 0.96, ABU.z], fov: 44 }] });
  sfx(tB, 'pop', 0.4); sfx(tB + 0.25, 'pop', 0.3); sfx(F[12].start + 0.1, 'roll', 0.3); }

// 13 · "Los perros ya no ladran."  (tres perros sentados en la vereda: cada uno un "huss")
{ const PP = [[-0.45, 0.35, 0.25], [0.02, 0.5, 0], [0.45, 0.3, -0.25]], th = PP.map((_, i) => F[13].start + 0.2 + i * 0.28);
  plano({ t: F[13].start, set: calleD, cast: [], ver: [...PERROS.map(p => p.g), ...gPerro],
    on(t) { PERROS.forEach((p, i) => { const [x, z, yaw] = PP[i]; p.g.position.set(x, 0, z); p.g.rotation.y = yaw; p.anim(t, { sit: 1, wag: 0.4, mira: [0.15, 0], ladra: grita(t, th[i], 0.25) ? 1 : 0 }); }); },
    post(t) { PERROS.forEach((p, i) => pop(gPerro[i], p, t, th[i], Infinity, { sube: 0.12 })); },
    cam: [{ pos: [0.1, 0.6, 3.3], look: [0, 0.5, 0.3], fov: 48 }, { pos: [0.08, 0.58, 3.0], look: [0, 0.5, 0.3], fov: 48 }] });
  th.forEach(t => sfx(t, 'pop', 0.35)); }

// 14a · "Hasta mi paloma."  (Tito en el brazo de Lola también dice huss)   14b · "Tito, tú no."  (lo reta; Tito baja la cabeza)
const T_TITO = E.palabra(14, 'tito') - 0.04;
const BRAZO = [-1.25, 0, -0.5];
{ const tH = F[14].start + 0.25;
  plano({ t: F[14].start, set: plz, cast: [lola], ver: [tito.g, gTito],
    on(t) { put(lola, LZ.x, LZ.z, 0.35); lola.setFace(t > tH + 0.15 ? 'sorprendida' : 'feliz'); lola.pose(lolaIdle(t, { armR: BRAZO, head: [0.12, -0.35, 0] })); },
    post(t) { posar(tito, lola, 'manoR'); tito.anim(t, { mira: [0.2, 0.3], abre: grita(t, tH, 0.3) ? 0.4 : null }); pop(gTito, tito, t, tH, Infinity, { sube: 0.1, punto: tito.hd.getWorldPosition(_b) }); },
    cam: [{ pos: [LZ.x - 0.55, 1.0, LZ.z + 1.9], look: [LZ.x - 0.2, 0.82, LZ.z + 0.25], fov: 40 }, { pos: [LZ.x - 0.5, 0.98, LZ.z + 1.75], look: [LZ.x - 0.2, 0.83, LZ.z + 0.25], fov: 40 }] });
  sfx(tH, 'pop', 0.3);
  plano({ t: T_TITO, set: plz, cast: [lola], ver: [tito.g],
    on(t, u) { put(lola, LZ.x, LZ.z, 0.35); lola.setFace('enojada'); lola.pose(lolaIdle(t, { armR: BRAZO, armL: [-1.35, 0, -0.55 + 0.08 * sin(t * 10)], head: [0.12, -0.3, 0.06] })); },
    post(t, u) { posar(tito, lola, 'manoR'); tito.anim(t, { mira: [-0.55 * sm(u, 0.15, 0.45), 0.3] }); },
    cam: [{ pos: [LZ.x + 0.2, 1.0, LZ.z + 1.9], look: [LZ.x - 0.2, 0.82, LZ.z + 0.25], fov: 40 }, { pos: [LZ.x + 0.18, 0.99, LZ.z + 1.75], look: [LZ.x - 0.2, 0.83, LZ.z + 0.25], fov: 40 }] });
  sfx(T_TITO, 'tap', 0.35); }

// 15 · "Pusieron un cartel en la entrada."  (la alcaldesa y dos vecinos lo inauguran)
const CR = afu.anchors.cartel, AV = afu.anchors.vecinos;
plano({ t: F[15].start, set: afu, cast: [alc, vec[0], vec[1]], ver: [],
  on(t, u) { put(alc, CR.x - 0.9, CR.z + 1.5, 0.25); alc.setFace('feliz'); alc.pose({ ...ANIM.idle(t), armL: [-0.2, 0, 2.2 + 0.1 * sin(t * 6)], head: [-0.1, 0.4, 0] });
    [[vec[0], CR.x + 1.0, CR.z + 1.6, -0.3], [vec[1], CR.x + 0.15, CR.z + 2.3, 0.05]].forEach(([c, x, z, yaw], i) => { put(c, x, z, yaw); c.setFace('risa'); c.pose(ANIM.cheer(t, i * 2)); }); },
  cam: [{ pos: [CR.x - 1.0, 1.6, CR.z + 9.4], look: [CR.x - 0.1, 1.55, CR.z], fov: 40 }, { pos: [CR.x - 0.95, 1.6, CR.z + 8.7], look: [CR.x - 0.1, 1.58, CR.z], fov: 40 }] });
sfx(F[15].start, 'whoosh', 0.35); sfx(F[15].start + 0.3, 'tap', 0.3); sfx(F[15].start + 0.55, 'tap', 0.3);

// 16 · "Bienvenidos al pueblo del huss."  (el cartel, de abajo: arriba del subtítulo)
plano({ t: F[16].start, set: afu, cast: [], ver: [],
  cam: [{ pos: [CR.x - 1.6, 1.15, CR.z + 8.8], look: [CR.x - 0.15, 1.3, CR.z + 0.5], fov: 40 }, { pos: [CR.x - 1.5, 1.15, CR.z + 8.2], look: [CR.x - 0.15, 1.32, CR.z + 0.5], fov: 40 }] });
sfx(F[16].start, 'whoosh', 0.35);

// 17 · "Y vinieron de otros pueblos a copiarlo."  (bajan de las lomas por la ruta; contador arriba)
const T60 = E.palabra(18, 'pueblos', 'towns');
const t17 = F[17].start + 0.15;
const cuenta = t => Math.max(1, Math.min(60, Math.round(1 + 59 * Math.pow(clamp((t - t17) / (T60 - t17), 0, 1), 2.2))));
const contador = t => { cnt.texto(String(cuenta(t))); cnt.poner(camera, 0, 0.66, { escala: 1 + 0.3 * bell(t, T60 - 0.05, T60 + 0.3) }); };
const VZ = [[-0.75, 13.5], [0.35, 12.4], [1.05, 14.6], [-0.25, 15.8], [0.75, 17.2]];
const visCamina = (t, t0) => VZ.forEach(([x, z0], i) => { const c = vis[i], d = 0.95 * (t - t0 + 3) + 0.2 * i; put(c, x, z0 - d, PI); c.setFace(i % 2 ? 'feliz' : 'risa'); c.pose({ ...ANIM.step(c, d, { swing: 0.45 }), armR: [-0.4, 0, -0.5 - 0.15 * sin(t * 6 + i)] }); });
const visBand = t => vis.forEach((c, i) => { c.hand('R', _a); BAND[i].position.copy(_a); BAND[i].rotation.set(0, c.root.rotation.y + PI / 2 + 0.3 * sin(t * 6 + i), 0.15 * sin(t * 4 + i)); });
plano({ t: F[17].start, set: afu, cast: vis, ver: [...BAND, cnt],
  on(t) { visCamina(t, F[17].start); }, post(t) { visBand(t); contador(t); },
  cam: [{ pos: [-0.4, 2.2, 6.2], look: [0.3, 2.0, 30], fov: 46 }, { pos: [-0.3, 2.3, 6.8], look: [0.3, 2.2, 30], fov: 46 }] });
for (let n = 0; n < 9; n++) sfx(t17 + (T60 - t17) * Math.pow((n + 1) / 10, 1 / 2.2), 'clang', 0.25);

// 18a · "Sesenta pueblos."  (las lomas enteras: un pueblito de cada color, cada uno con su cartel)   18b · "Los conté."
const T_CONTE = E.palabra(18, 'los', 'i') - 0.05;
plano({ t: F[18].start, set: afu, cast: vis, ver: [...BAND, cnt],
  on(t) { visCamina(t, F[17].start); }, post(t) { visBand(t); contador(t); },
  cam: [{ pos: [0.6, 5.2, 4.0], look: [0, 3.2, 40], fov: 48 }, { pos: [0.4, 5.6, 5.0], look: [0, 3.6, 40], fov: 48 }] });
sfx(T60, 'pop', 0.5); sfx(T60 + 0.02, 'clang', 0.4);
plano({ t: T_CONTE, set: afu, cast: [lola], ver: [lbLola.grupo, cnt],
  on(t, u) { const L = afu.anchors.lola; put(lola, L.x, L.z, 0.1); lola.setFace(u > 0.35 ? 'picara' : 'aburrida');
    lola.pose(lolaIdle(t, { armL: [-1.25, 0, 0.45], armR: [-0.2, 0, -0.15], head: [0.05, 0, 0.1 * sm(u, 0.3, 0.6)] })); },
  post(t) { lbLola.poner(lola, { mira: camera.position, lapiz: false, adelante: 0.05 }); cnt.texto('60'); cnt.poner(camera, 0, 0.84, { escala: 0.8 }); },
  cam: cab([{ pos: [-0.9, 0.95, 4.9], look: [-1.1, 0.78, 2.6], fov: 38 }, { pos: [-0.92, 0.93, 4.6], look: [-1.1, 0.79, 2.6], fov: 38 }], 0.7) });
sfx(T_CONTE + 0.1, 'tap', 0.35);

// 19 · "Nadie se acordaba de quién lo dijo primero."  (los vecinos se encogen de hombros; Lola levanta la mano, nadie la ve)
const N19 = [[-1.1, -1.4], [-0.25, -1.9], [0.7, -1.6], [1.4, -1.1]];
plano({ t: F[19].start, set: plz, cast: [lola, ...vec.slice(0, 4)], ver: pregs,
  on(t, u) { N19.forEach(([dx, dz], i) => { const c = vec[i]; put(c, LZ.x + dx, LZ.z + dz, -dx * 0.2); c.setFace(i % 2 ? 'neutral' : 'sorprendida'); c.pose({ ...ANIM.shrug(), head: [0, 0.2 * sin(t + i), 0.16 * (i % 2 ? 1 : -1)] }); });
    put(lola, LZ.x - 0.15, LZ.z + 0.2, 0.15); lola.setFace(u > 0.6 ? 'enojada' : 'feliz'); lola.pose({ ...lolaIdle(t), armR: [-0.15, 0, -2.75 + 0.12 * sin(t * 9)], y: 0.04 * Math.abs(sin(t * 7)) }); },
  post(t, u) { N19.forEach((_, i) => { vec[i].headTop(_a); pregs[i].position.set(_a.x, _a.y + 0.22 + 0.03 * sin(t * 3 + i), _a.z); pregs[i].quaternion.copy(camera.quaternion); pregs[i].scale.setScalar(Math.max(0.001, EASE.back(lin(u, 0.1 + i * 0.12, 0.3 + i * 0.12)))); }); },
  cam: [{ pos: [LZ.x + 0.35, 1.15, LZ.z + 2.9], look: [LZ.x, 1.0, LZ.z - 0.8], fov: 42 }, { pos: [LZ.x + 0.3, 1.12, LZ.z + 2.6], look: [LZ.x, 1.0, LZ.z - 0.8], fov: 42 }] });
for (let i = 0; i < 4; i++) sfx(F[19].start + 0.3 + i * 0.25, 'pop', 0.22);

// 20 · "Fui al despacho a quejarme."  (Lola entra marchando; la alcaldesa, detrás del escritorio)
const ES = des.anchors.escritorio, AD = { x: 0, z: ES.z - 0.75 }, LD = { x: 0.05, z: ES.z + 0.72 };
const alcDesk = (t, extra = {}) => { put(alc, AD.x, AD.z, 0); alc.pose({ ...ANIM.idle(t), ...extra }); };
plano({ t: F[20].start, set: des, cast: [alc, lola], ver: [],
  on(t) { alcDesk(t, { head: [0.15, 0, 0] }); alc.setFace('neutral'); const w = camina(lola, LD.x, LD.z + 1.5, PI, t, F[20].start - 0.25, 1.5, { armL: [-0.1, 0, 0.12], armR: [0.1, 0, -0.12] }, 1.35); lola.setFace('enojada'); },
  cam: [{ pos: [0.4, 1.5, AD.z - 0.15], look: [0, 0.8, LD.z + 0.9], fov: 46 }, { pos: [0.38, 1.48, AD.z - 0.05], look: [0, 0.8, LD.z + 0.8], fov: 46 }] });
sfx(F[20].start, 'whoosh', 0.3); for (let n = 0; n < 3; n++) sfx(F[20].start + 0.15 + n * 0.32, 'step', 0.4);

// 21 · "'Es mío', le dije."  (Lola habla: se señala, enojada; de frente, por encima del hombro de la alcaldesa)
plano({ t: F[21].start, set: des, cast: [alc, lola], ver: [],
  on(t) { alcDesk(t, { head: [0.1, 0, 0] }); alc.setFace('neutral'); put(lola, LD.x, LD.z, PI); lola.setFace(Math.floor(t * 7) % 2 ? 'grito' : 'enojada');
    lola.pose(lolaIdle(t, { armR: [-1.3, 0, 0.85], armL: [-0.2, 0, 0.3], head: [-0.12, 0, 0.05 * sin(t * 9)], y: 0.015 * Math.abs(sin(t * 8)) })); },
  cam: cab([{ pos: [AD.x + 0.5, 1.28, AD.z + 0.05], look: [LD.x, 0.85, LD.z], fov: 36 }, { pos: [AD.x + 0.45, 1.26, AD.z + 0.15], look: [LD.x, 0.86, LD.z], fov: 36 }]) });
sfx(F[21].start + 0.1, 'thud', 0.3);

// 22 · "'¿Tienes pruebas?'"  (la alcaldesa habla: ceja levantada, dedo arriba; Lola de espaldas en el borde)
plano({ t: F[22].start, set: des, cast: [alc, lola], ver: [],
  on(t) { alcDesk(t, { armR: [-1.6, 0, -0.15 + 0.06 * sin(t * 8)], head: [0.12, 0, -0.1] }); alc.setFace(Math.floor(t * 6) % 2 ? 'hablando' : 'picara');
    put(lola, LD.x, LD.z, PI); lola.setFace('enojada'); lola.pose(lolaIdle(t)); },
  cam: [{ pos: [LD.x + 0.6, 1.38, LD.z + 0.6], look: [AD.x, 1.15, AD.z], fov: 38 }, { pos: [LD.x + 0.55, 1.37, LD.z + 0.5], look: [AD.x, 1.16, AD.z], fov: 38 }] });
sfx(F[22].start + 0.05, 'tap', 0.3);

// 23 · "No tenía."  (Lola se desinfla)
plano({ t: F[23].start, set: des, cast: [lola, alc], ver: [],
  on(t, u) { put(lola, LD.x, LD.z, PI); const d = sm(u, 0.1, 0.6); lola.setFace(d > 0.4 ? 'triste' : 'sorprendida');
    lola.pose(lolaIdle(t, { head: [0.35 * d, 0, 0], armL: [0, 0, 0.05], armR: [0, 0, -0.05], crouch: 0.15 * d, lean: 0.05 * d })); alcDesk(t); alc.setFace('picara'); },
  cam: [{ pos: [LD.x + 0.25, 1.2, AD.z + 0.15], look: [LD.x, 0.85, LD.z], fov: 64 }, { pos: [LD.x + 0.22, 1.2, AD.z + 0.3], look: [LD.x, 0.85, LD.z], fov: 64 }] });
sfx(F[23].start + 0.25, 'puff', 0.3);

// 24 · "Así que dejé de decirlo."  (en la plaza: se cierra la boca con un cierre imaginario)
plano({ t: F[24].start, set: plz, cast: [lola], ver: [],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, -0.1); const z = sm(kk, 0.25, 0.6); lola.setFace(kk > 0.6 ? 'neutral' : 'aburrida');
    lola.pose(lolaIdle(t, { armR: [-2.15, 0, 0.75 - 1.0 * z], head: [0.02, 0, 0.05] })); },
  cam: cab([{ pos: [LZ.x - 0.25, 0.92, LZ.z + 1.55], look: [LZ.x, 0.84, LZ.z], fov: 34 }, { pos: [LZ.x - 0.2, 0.9, LZ.z + 1.35], look: [LZ.x, 0.85, LZ.z], fov: 34 }], 1.6) });
sfx(F[24].start + 0.3 * (F[24].end - F[24].start), 'whoosh', 0.35);

// 25 · "Un día. / Dos. / Una semana."  (el pueblo cada vez más gris y callado; Lola en su casa, aburrida)
const T_DOS = E.palabra(25, 'dos', 'two') - 0.05, T_SEM = E.palabra(25, 'una', 'a') - 0.05;
plano({ t: F[25].start, set: plz, cast: [vec[1], vec[3], vec[5]], ver: [], gris: 0.45,
  on(t) { [[vec[1], -0.55, 0], [vec[3], 0.02, 1], [vec[5], 0.58, 2]].forEach(([c, xl, i]) => { enBanco(c, xl); c.setFace('aburrida'); c.pose({ ...ANIM.idle(t, i * 2), ...SENT, lean: -0.05, head: [0.2, 0.1 * sin(t * 0.5 + i), 0.1] }); }); },
  cam: [{ pos: [BQ.x + 4.4 * sin(BQ.ry) + 0.3, 1.5, BQ.z + 4.4 * cos(BQ.ry) - 0.5], look: [BQ.x, 1.15, BQ.z], fov: 40 }, { pos: [BQ.x + 4.1 * sin(BQ.ry) + 0.25, 1.48, BQ.z + 4.1 * cos(BQ.ry) - 0.45], look: [BQ.x, 1.16, BQ.z], fov: 40 }] });
plano({ t: T_DOS, set: calleD, cast: [vec[7]], ver: [], gris: 0.7,
  on(t, u) { const x = -1.6 + 0.4 * u; put(vec[7], x, 0.3, PI / 2); vec[7].setFace('aburrida'); vec[7].pose({ ...ANIM.step(vec[7], x + 1.6, { swing: 0.25 }), head: [0.3, 0, 0], lean: 0.08 }); },
  cam: [{ pos: [0.8, 1.7, 5.0], look: [-1.0, 1.0, 0.2], fov: 44 }, { pos: [0.9, 1.65, 4.6], look: [-0.9, 1.0, 0.2], fov: 44 }] });
const CA = casa.anchors.cama, CAMA = { x: CA.x + 0.35, z: CA.z + 0.55 };
plano({ t: T_SEM, set: casa, cast: [lola], ver: [], gris: 0.5,
  on(t, u) { put(lola, CAMA.x, CAMA.z, 0.2, 0.52 + lola.dims.dep * 0.5 - lola.dims.leg); lola.setFace('aburrida');
    lola.pose({ ...ANIM.idle(t), ...SENT, armR: [-2.3, 0, 0.55], armL: [-0.3, 0, 0.25], head: [0.12, 0.1, -0.3], lean: 0.12 + 0.03 * sin(t * 0.8) }); },
  cam: cab([{ pos: [CAMA.x + 0.6, 1.05, CAMA.z + 2.2], look: [CAMA.x, 0.82, CAMA.z], fov: 38 }, { pos: [CAMA.x + 0.55, 1.03, CAMA.z + 2.0], look: [CAMA.x, 0.83, CAMA.z], fov: 38 }]) });
sfx(F[25].start, 'whoosh', 0.25); sfx(T_DOS, 'whoosh', 0.22); sfx(T_SEM, 'puff', 0.3);

// 26 · "Y sin mí, se gastó."  (el cartel de la entrada, gris, se ladea y pierde un tornillo)
plano({ t: F[26].start, set: afu, cast: [], ver: [], gris: 0.75,
  entrar() { },
  on(t, u, kk) { const e = EASE.out(lin(u, 0.35, 0.75)); afu.cartel.tabla.rotation.z = -0.2 * e + 0.03 * e * sin(u * 14) * Math.exp(-3 * Math.max(0, u - 0.5)); },
  cam: [{ pos: [CR.x - 1.6, 1.15, CR.z + 8.6], look: [CR.x - 0.15, 1.3, CR.z + 0.5], fov: 40 }, { pos: [CR.x - 1.5, 1.15, CR.z + 8.1], look: [CR.x - 0.15, 1.32, CR.z + 0.5], fov: 40 }] });
sfx(F[26].start + 0.35 * (F[26].end - F[26].start), 'clang', 0.4); sfx(F[26].start + 0.4 * (F[26].end - F[26].start), 'thud', 0.3);

// 27 · "Ya nadie se reía."  (la alcaldesa en el atril larga un huss gris; el público, ni una mueca)
plano({ t: F[27].start, set: plz, cast: [alc, ...vec.slice(0, 6)], ver: [atr.group, gGris[0]], gris: 0.75,
  entrar() { afu.cartel.tabla.rotation.z = 0; },
  on(t, u) { alcAtril(t, { armR: [-1.0, 0, -0.2], armL: [-1.0, 0, 0.2], head: [0.1, 0, 0] }); alc.setFace('aburrida'); publico(t, i => i % 2 ? 'aburrida' : 'neutral', { pose: (t, i) => ({ ...ANIM.idle(t, i), head: [0.1, 0, 0.05 * (i - 2)] }) }); },
  post(t) { pop(gGris[0], alc, t, F[27].start + 0.2, Infinity, { sube: 0.1, lado: -0.15 }); },
  cam: [{ pos: [T0.x + 1.0, 1.55, T0.z + 5.0], look: [T0.x, 1.35, T0.z], fov: 40 }, { pos: [T0.x + 0.9, 1.55, T0.z + 4.6], look: [T0.x, 1.38, T0.z], fov: 40 }] });
sfx(F[27].start + 0.2, 'pop', 0.15);

// ----- la puerta de Lola (28-37) -----
// izquierda y derecha de la puerta, mirando a Lola; el medio queda libre para la cámara
const PU = [[-0.74, 0.5], [-1.25, 0.95], [-0.75, 1.4], [0.74, 0.45], [1.25, 0.9], [0.75, 1.4]];
const PUA = [[alc, -2.2, 1.9], [pana, 2.2, 1.9], [cart, -1.5, 2.4], [abu, 1.6, 2.5]];
const puesto = i => ({ x: LF.x + PU[i][0], z: LF.z + PU[i][1] });
const lolaPuerta = (t, extra = {}, yaw = 0) => { put(lola, LF.x, LF.z, yaw); lola.pose(lolaIdle(t, extra)); };
const vecPuerta = (t, f) => PU.forEach((_, i) => { const c = vec[i], p = puesto(i); put(c, p.x, p.z, hacia(p, LF)); f(c, i, p); });
const atrasPuerta = (t, cara = 'triste') => PUA.forEach(([c, dx, dz], i) => { const p = { x: LF.x + dx, z: LF.z + dz }; put(c, p.x, p.z, hacia(p, LF)); c.setFace(cara); c.pose({ ...ANIM.idle(t, i * 2), armR: [-1.0, 0, 0.3], armL: [-1.0, 0, -0.3] }); });

// 28 · "Vinieron todos a mi puerta."  (llegan caminando; Lola sale a la puerta)
plano({ t: F[28].start, set: cua, cast: [lola, ...vec.slice(0, 6), alc, pana, cart, abu], ver: [],
  on(t, u) { vecPuerta(t, (c, i, p) => { const d0 = 1.6 + 0.2 * i, a = hacia(p, LF), w = ANIM.walkStop(c, t, F[28].start - 0.5 - 0.1 * i, d0, { vel: 1.3 });
      c.root.position.set(p.x - sin(a) * (w.total - w.dist), 0, p.z - cos(a) * (w.total - w.dist)); c.setFace('triste'); c.pose(w.done ? ANIM.idle(t, i) : w.pose); });
    PUA.forEach(([c, dx, dz], i) => { const p = { x: LF.x + dx, z: LF.z + dz }, a = hacia(p, LF), w = ANIM.walkStop(c, t, F[28].start - 0.3 - 0.12 * i, 1.8, { vel: 1.3 });
      put(c, p.x - sin(a) * (w.total - w.dist), p.z - cos(a) * (w.total - w.dist), a); c.setFace('triste'); c.pose(w.done ? ANIM.idle(t, i) : w.pose); });
    lolaPuerta(t, { head: [0.05, 0.3 * sin(t * 1.5), 0] }); lola.setFace('sorprendida'); },
  cam: [{ pos: [LF.x + 0.4, 2.8, LF.z + 7.6], look: [LF.x, 0.9, LF.z + 0.9], fov: 42 }, { pos: [LF.x + 0.35, 2.7, LF.z + 7.0], look: [LF.x, 0.9, LF.z + 0.9], fov: 42 }] });
for (let n = 0; n < 4; n++) sfx(F[28].start + 0.1 + n * 0.3, 'step', 0.4);

// 29 · "Hasta los de los otros pueblos."  (los visitantes de colores llegan por la calle con sus banderitas)
plano({ t: F[29].start, set: cua, cast: vis, ver: BAND,
  on(t, u) { vis.forEach((c, i) => { const x = LF.x + 3.4 - 0.7 * i - 0.9 * u, z = LF.z + 2.3 + 0.35 * (i % 2); put(c, x, z, -PI / 2 + 0.6); c.setFace('triste');
    c.pose({ ...ANIM.step(c, 0.9 * u + i, { swing: 0.4 }), armR: [-0.4, 0, -0.5 - 0.15 * sin(t * 6 + i)] }); }); },
  post(t) { visBand(t); },
  cam: [{ pos: [LF.x + 1.4, 1.5, LF.z + 7.0], look: [LF.x + 1.4, 1.0, LF.z + 2.3], fov: 44 }, { pos: [LF.x + 1.1, 1.48, LF.z + 6.6], look: [LF.x + 1.0, 1.0, LF.z + 2.3], fov: 44 }] });
for (let n = 0; n < 4; n++) sfx(F[29].start + 0.1 + n * 0.33, 'step', 0.35);

// 30 · "'Di algo nuevo', me pidieron."  (desde la puerta: todos le ruegan con las manos juntas)
plano({ t: F[30].start, set: cua, cast: [...vec.slice(0, 6), alc, pana, cart, abu], ver: [],
  on(t) { const P30 = [[-0.42, 1.15], [0.45, 1.2], [-0.95, 1.75], [0.05, 1.85], [0.95, 1.7], [-0.45, 2.5], [0.55, 2.55], [-1.3, 2.6], [1.35, 2.5], [0.05, 3.1]];
    [...vec.slice(0, 6), alc, pana, cart, abu].forEach((c, i) => { const p = { x: LF.x + P30[i][0], z: LF.z + P30[i][1] }; put(c, p.x, p.z, hacia(p, LF));
      c.setFace(Math.floor(t * 6 + i) % 2 ? 'hablando' : 'triste'); c.pose({ ...ANIM.idle(t, i), armR: [-1.1, 0, 0.32], armL: [-1.1, 0, -0.32], head: [-0.15, 0, 0.06 * sin(t * 3 + i)], y: 0.012 * Math.abs(sin(t * 6 + i)) }); }); },
  cam: [{ pos: [LF.x + 0.05, 1.0, LF.z - 0.05], look: [LF.x, 1.05, LF.z + 2.0], fov: 56 }, { pos: [LF.x + 0.05, 1.0, LF.z + 0.05], look: [LF.x, 1.07, LF.z + 2.0], fov: 56 }] });
sfx(F[30].start + 0.1, 'whoosh', 0.3);

// 31a · "Y ustedes también."  (Lola gira hacia la cámara y señala)   31b · "Sí, ustedes."  (da un paso, más cerca)
const T_SI = E.palabra(31, 'sí', 'yes') - 0.04;
const libretasVecinos = (t, escribe = 0, mira = 0.2) => vecPuerta(t, (c, i) => { c.setFace('picara'); c.pose({ ...poseLibreta(t, escribe, { k: i * 1.7, mira }), lean: 0.06 }); });
const postLibretas = () => PU.forEach((_, i) => LB[i].poner(vec[i], { mira: camera.position }));  // la hoja de frente a cámara
plano({ t: F[31].start, set: cua, cast: [lola, ...vec.slice(0, 6)], ver: [],
  on(t, u, kk) { vecPuerta(t, (c, i) => { c.setFace('triste'); c.pose(ANIM.idle(t, i)); }); const g = sm(kk, 0.0, 0.35);
    lolaPuerta(t, { ...ANIM.point(t), head: [0.02, 0.6 * (1 - g), 0.06] }, -0.9 * (1 - g)); lola.setFace(g > 0.6 ? 'picara' : 'neutral'); },
  cam: cab([{ pos: [LF.x + 0.1, 0.98, LF.z + 2.5], look: [LF.x, 0.85, LF.z], fov: 38 }, { pos: [LF.x + 0.08, 0.96, LF.z + 2.25], look: [LF.x, 0.86, LF.z], fov: 38 }], 0.7) });
sfx(F[31].start + 0.05, 'whoosh', 0.4);
plano({ t: T_SI, set: cua, cast: [lola], ver: [],
  on(t, u) { const w = ANIM.walkStop(lola, t, T_SI - 0.15, 0.3, { vel: 0.9 }); put(lola, LF.x, LF.z + w.dist, 0); lola.setFace('picara');
    lola.pose({ ...(w.done ? ANIM.idle(t) : w.pose), ...ANIM.point(t), head: [0.05, 0, 0.1] }); },
  cam: cab([{ pos: [LF.x + 0.06, 0.95, LF.z + 1.75], look: [LF.x, 0.84, LF.z + 0.3], fov: 36 }, { pos: [LF.x + 0.05, 0.94, LF.z + 1.6], look: [LF.x, 0.85, LF.z + 0.3], fov: 36 }]) });
sfx(T_SI + 0.05, 'tap', 0.4);

// 32 · "Los leo en los comentarios."  (primer plano: mira a cámara y señala ABAJO, donde están los comentarios)
const LC = { x: LF.x, z: LF.z + 0.3 };
plano({ t: F[32].start, set: cua, cast: [lola], ver: [],
  on(t, u, kk) { put(lola, LC.x, LC.z, 0); const d = sm(kk, 0.05, 0.3); lola.setFace(kk > 0.45 ? 'picara' : 'neutral');
    lola.pose(lolaIdle(t, { armR: [-0.45 * d - 0.05, 0, -0.08 - 0.55 * d + 0.04 * sin(t * 7)], armL: [0, 0, 0.08], head: [0.05 + 0.15 * bell(kk, 0.1, 0.55), 0, 0.08 * sm(kk, 0.5, 0.8)], eyes: [0, -0.7 * bell(kk, 0.1, 0.55)] })); },
  cam: [{ pos: [LC.x - 0.08, 0.86, LC.z + 1.5], look: [LC.x - 0.15, 0.62, LC.z], fov: 52 }, { pos: [LC.x - 0.08, 0.86, LC.z + 1.38], look: [LC.x - 0.15, 0.63, LC.z], fov: 52 }] });
sfx(F[32].start + 0.1, 'pop', 0.3);

// 33 · "Tengo uno nuevo."  (dedo arriba, cara de pícara)
plano({ t: F[33].start, set: cua, cast: [lola], ver: [],
  on(t, u, kk) { put(lola, LC.x, LC.z, -0.12); const d = EASE.back(lin(kk, 0, 0.3)); lola.setFace('picara');
    lola.pose(lolaIdle(t, { armR: [-2.85 * d, 0, -0.3 * d], armL: [0, 0, 0.1], head: [-0.06, 0.08, 0.14], y: 0.03 * bell(kk, 0.05, 0.3) })); },
  cam: cab([{ pos: [LC.x - 0.25, 0.85, LC.z + 1.6], look: [LC.x, 0.95, LC.z], fov: 42 }, { pos: [LC.x - 0.22, 0.85, LC.z + 1.48], look: [LC.x, 0.96, LC.z], fov: 42 }]) });
sfx(F[33].start + 0.08, 'tap', 0.4);

// 34 · "No se los voy a decir."  (se tapa la boca y mira de reojo: los vecinos ya sacaron las libretas)
plano({ t: F[34].start, set: cua, cast: [lola, ...vec.slice(0, 6)], ver: LB.map(l => l.grupo),
  on(t, u, kk) { put(lola, LC.x, LC.z, 0); lola.setFace('picara'); lola.pose({ ...lolaIdle(t), ...poseTapar(t, sm(kk, 0, 0.25)), eyes: [0.85 * sm(kk, 0.3, 0.5), 0] });
    libretasVecinos(t, 0, 0.05); },
  post() { postLibretas(); },
  cam: [{ pos: [LC.x + 0.05, 1.1, LC.z + 2.7], look: [LC.x, 0.9, LC.z + 0.2], fov: 50 }, { pos: [LC.x + 0.05, 1.08, LC.z + 2.5], look: [LC.x, 0.9, LC.z + 0.2], fov: 50 }] });
sfx(F[34].start + 0.1, 'puff', 0.3);

// 35 · "Me lo roban."  (los vecinos, lápiz listo, se inclinan hacia ella)
plano({ t: F[35].start, set: cua, cast: [lola, ...vec.slice(0, 6)], ver: LB.map(l => l.grupo),
  on(t, u, kk) { put(lola, LC.x, LC.z, 0); lola.setFace('picara'); lola.pose({ ...lolaIdle(t), ...poseTapar(t, 1), eyes: [0.85, 0] });
    vecPuerta(t, (c, i) => { c.setFace('picara'); c.pose({ ...poseLibreta(t, 0.15, { k: i * 1.7, mira: 0 }), lean: 0.14 * sm(kk, 0, 0.5) }); }); },
  post() { postLibretas(); },
  cam: [{ pos: [LC.x - 0.2, 1.6, LC.z - 0.1], look: [LC.x + 0.8, 0.95, LC.z + 0.9], fov: 50 }, { pos: [LC.x - 0.19, 1.6, LC.z - 0.05], look: [LC.x + 0.8, 0.95, LC.z + 0.9], fov: 50 }] });
sfx(F[35].start, 'whoosh', 0.3);

// 36 · "¡Huss huss huss!"  (lo grita igual; todos lo anotan a la vez)
{ const Gs = husses(NF - 1);
  trioHuss(NF - 1, { set: cua, cast: [lola, ...vec.slice(0, 6), alc, pana, cart, abu], ver: [...LB.map(l => l.grupo), gLola, gLola2, GL[0]] }, [
    cab([{ pos: [LC.x + 0.05, 0.85, LC.z + 1.15], look: [LC.x, 0.82, LC.z], fov: 40 }, { pos: [LC.x + 0.04, 0.84, LC.z + 1.05], look: [LC.x, 0.83, LC.z], fov: 40 }], 1.8),
    [{ pos: [LC.x - 0.2, 1.6, LC.z - 0.1], look: [LC.x + 0.8, 0.95, LC.z + 0.9], fov: 50 }, { pos: [LC.x - 0.19, 1.6, LC.z - 0.05], look: [LC.x + 0.8, 0.95, LC.z + 0.9], fov: 50 }],
    [{ pos: [LC.x + 0.1, 1.7, LC.z + 5.0], look: [LC.x, 0.95, LC.z + 0.6], fov: 48 }, { pos: [LC.x + 0.1, 1.95, LC.z + 5.8], look: [LC.x, 1.0, LC.z + 0.6], fov: 48, ease: true }],
  ], (t, j) => { put(lola, LC.x, LC.z, 0); lola.setFace('grito'); lola.pose({ ...poseLlamar(t, 1), mouth: 'open', y: 0.03 * Math.abs(sin(t * 9)) });
      libretasVecinos(t, t > Gs[0] ? 1 : 0, 0.38); atrasPuerta(t, 'sorprendida'); },
  (t, j) => { postLibretas(); pop(gLola, lola, t, Gs[0], Infinity, { sube: 0.1, lado: -0.25, s: 1.5 }); pop(gLola2, lola, t, Gs[1], Infinity, { sube: 0.62, lado: 0.25, s: 1.7 }); pop(GL[0], lola, t, Gs[2], Infinity, { sube: 1.2, lado: -0.05, s: 2.0 }); if (j === 1) gLola.visible = gLola2.visible = GL[0].visible = false; });
  Gs.forEach(g => { for (let n = 0; n < 3; n++) sfx(g + 0.08 + n * 0.05, 'tap', 0.18); });
  sfx(Gs[2] + 0.25, 'pop', 0.3); }

E.iniciar();
