// inthistown #3 — itt_perro (REESCRITO 21-dic, ~38 s): "En este pueblo hasta los perros tienen perro… menos yo." (ES y EN: la misma escena)
// PROMESA (frase 2): "Yo tengo a Tito. Y la jueza canina me dio hasta el viernes para cambiarlo por un perro." Lola lo llama (trío) y lo
// entrena para que pase por perro (collar, correa, paseo). Pero a la alcaldesa se le vuela el sombrero y Tito se olvida de que es perro: se
// lo trae volando. Así que la alcaldesa se compra una paloma, y todo el pueblo quiere una (trío de tres vecinos), y el concurso canino queda
// vacío. El viernes la jueza viene a su casa con cara de "tenemos que hablar"… PAGO: "Venía a cambiar su perro por una paloma." + trío: la
// jueza llama, baja su paloma, y la correa del caniche queda en la mano de Lola (ahora Lola también tiene perro).
// Un plano por frase (o por oración); los tríos son tres mini-planos EN los ataques del huss fijo.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { calle, plaza, cuadra, prepararRender, concursoCanino } from '/lib/pueblo.js';
import { crearEpisodio, PI, V, clamp, lerp, sm, lin, bell, hacia, nubes, textoMundo, perro, correaDe, paloma, posar, poseLlamar, sombreroDe } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { concurso: 'CONCURSO CANINO', kiosco: 'KIOSCO', pan: 'PANADERÍA' },
             en: { concurso: 'DOG SHOW', kiosco: 'KIOSK', pan: 'BAKERY' } }[lang];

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
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const exacta = (i, ps, n = 0) => { const ws = E.palabras(i).filter(w => ps.includes(nrm(w.text))); return ws[n] ? ws[n].start : E.palabra(i, ...ps); };
const W = (i, es, en, n = 0) => (ES ? exacta(i, [es], n) : exacta(i, [en], n)) - 0.06;   // corte justo antes de esa palabra

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const calleD = E.set(calle(scene, { seed: 3 }));
const cua = E.set(cuadra(scene, { cartel: TX.pan }));
// la tarima del concurso canino, en la plaza, enfrente del rincón de Lola
const T0 = { x: -3.4, z: -8.6 };
const tar = concursoCanino({ cartel: TX.concurso }); tar.group.position.set(T0.x, 0, T0.z); E.prop(tar.group);
const tw = v => ({ x: T0.x + v.x, y: v.y, z: T0.z + v.z });
const SEN = tw(tar.anchors.senora), POD = tw(tar.anchors.podio), FRE = tw(tar.anchors.frente);
const LZ = { x: -3.4, z: 2.4 };                       // el rincón de Lola en la plaza

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const sen = E.actor(makeBlocky({ h: 1.34, skin: 0xf5cfae, shirt: 0xff9ec0, pants: 0xff9ec0, shoes: 0xe63946, hair: 0xe0b04a, pelo: 'rodete', ropa: 'vestido', mangas: 'largas', anteojos: true, seed: 5.5 }));
{ const D = sen.dims; for (let i = 0; i < 7; i++) { const a = (i - 3) / 3; sen.parts.torso.add(rbox(D.torW * 0.08, D.torW * 0.08, 0.02, 0xffffff, { x: a * D.torW * 0.26, y: D.tor * (0.9 - 0.08 * (1 - a * a)), z: D.dep / 2 + 0.01, r: 0.01, shadow: false })); } }
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const sombPuesto = sombreroDe(alc, 0x3a2a55); alc.parts.head.add(sombPuesto); sombPuesto.position.y = alc.dims.hH * 0.945;
const sombVuela = E.prop(sombreroDe(alc, 0x3a2a55));
const vec = [1, 2, 3, 5, 6, 8, 9].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));

// ------------------------------------------------ perros, correas, palomas ------------------------------------------------
const PERROS = [
  perro({ s: 1.5, color: 0xe0a64a, panza: 0xf6d9a0, orejas: 'caidas', collar: 0x3fa7d6, k: 0.3 }),                               // 0 grandote dorado
  perro({ s: 0.95, largo: 1.75, pata: 0.5, color: 0x8a4a22, hocico: 0xa8642f, orejas: 'caidas', collar: 0xffd23a, k: 1.1 }),        // 1 salchicha
  perro({ s: 1.15, color: 0xfaf7f2, manchas: 0x2a2a33, orejas: 'caidas', collar: 0xe63946, k: 2.2 }),                               // 2 manchado
  perro({ s: 0.75, color: 0xf4f1ea, orejas: 'paradas', cola: 'corta', mono: 0x3fa7d6, collar: 0x3fa7d6, k: 3.7 }),                  // 3 chiquito con moño
  perro({ s: 1.4, color: 0x34343e, hocico: 0x6b5a4a, orejas: 'paradas', collar: 0xffd23a, k: 4.4 }),                                // 4 negro
  perro({ s: 1.0, color: 0xf1e2c8, manchas: 0xa8642f, orejas: 'caidas', collar: 0x6fc35a, k: 5.9 }),                                // 5 manchas marrones
];
PERROS.forEach(p => E.prop(p.g));
const can1 = perro({ s: 1.12, caniche: true, color: 0xfbe6ef, orejas: 'pompon', mono: 0xff5a7a, collar: 0xff5a7a, k: 0.9 }); E.prop(can1.g);   // el caniche campeón
const CORREA_C = [0x3fa7d6, 0xffd23a, 0xe63946, 0x3fa7d6, 0xffd23a, 0x6fc35a];
const correas = PERROS.map((p, i) => { const c = correaDe(CORREA_C[i]); E.prop(c.grupo); return c; });
const corCan = correaDe(0xff5a7a, { rad: 0.008 }); E.prop(corCan.grupo);
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
// el disfraz de perro de Tito: collar rojo con chapita y correa roja (de la mano de Lola al collar)
const collarT = G(); { const s = 1.45; collarT.add(rbox(0.105 * s, 0.028 * s, 0.105 * s, 0xe63946, { y: -0.03 * s, r: 0.012 })); collarT.add(rbox(0.026 * s, 0.026 * s, 0.008 * s, 0xffc145, { y: -0.048 * s, z: 0.056 * s, rz: PI / 4, r: 0.006, shadow: false })); }
tito.hd.add(collarT); collarT.visible = false;
const corT = correaDe(0xe63946, { rad: 0.007 }); E.prop(corT.grupo);
const cuelloT = (out = new THREE.Vector3()) => tito.hd.localToWorld(out.set(0, -0.03 * 1.45, -0.02));
const palAlc = paloma({ s: 1.2, color: 0xb9a7d6, cuello: 0xffc145, bufanda: 0xb96bff, k: 1.7 }); E.prop(palAlc.g);
const palSen = paloma({ s: 1.3, color: 0xf6f4f8, cuello: 0xffb3c9, bufanda: 0xff5a7a, k: 2.9 }); E.prop(palSen.g);
const GRISES = [0x9aa3b5, 0x8e98ad, 0xb4bccb, 0x7d8799, 0xa7a0b8, 0xc2c7d2, 0x8f9aa0];
const pals = Array.from({ length: 16 }, (_, i) => { const q = paloma({ s: 1.1, color: GRISES[i % 7], cuello: [0x6fc3a8, 0x9d7fd6, 0x5fb0c6][i % 3], k: i * 1.37 }); E.prop(q.g); return q; });
const H = nubes(scene, 90, 0xffffff);
const nombre = E.prop(textoMundo('TITO', { color: '#ffd23a', alto: 0.22 }));
// hojas que vuelan con el viento (el sombrero)
const hojas = E.prop(G()); const hojasP = Array.from({ length: 8 }, (_, i) => { const m = rbox(0.09, 0.06, 0.01, [0x6fc35a, 0xffc145, 0xe8744f][i % 3], { r: 0.01 }); hojas.add(m); return m; });

// ------------------------------------------------ ayudantes ------------------------------------------------
/** v4: la cabeza es más alta; en los planos cercanos (cámara a menos de 1,9 m de lo que mira) se abre un poco el fov para no cortarla. */
const abrir = c => { const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]); return d < 1.9 && c.fov ? { ...c, fov: c.fov * (1 + 0.14 * clamp((1.9 - d) / 0.6, 0.4, 1)) } : c; };
const plano = d => { if (Array.isArray(d.cam)) d.cam = d.cam.map(c => (c && c.pos && c.look ? abrir(c) : c));
  const on = d.on; d.on = (t, u, kk, dd) => { if (on) on.call(d, t, u, kk, dd); H.update(t); tar.update(t); };
  const en = d.entrar; d.entrar = () => { collarT.visible = !!d.collar; if (en) en.call(d); }; return E.plano(d); };
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
/** Vuelo de una paloma de A a B entre t0 y t1 (arco hacia arriba); antes queda en A (o sigue `antes`), después en B. Devuelve u. */
function vuelo(q, t, t0, t1, A, B, { alto = 0.5, aterriza = true, k = 0 } = {}) {
  const u = clamp((t - t0) / (t1 - t0), 0, 1), e = EASE.inOut(u);
  q.g.position.set(lerp(A[0], B[0], e), lerp(A[1], B[1], e) + alto * sin(PI * e), lerp(A[2], B[2], e));
  q.g.rotation.set(0, Math.atan2(B[0] - A[0], B[2] - A[2]), 0);
  if (u <= 0 || u >= 1) q.anim(t, {});
  else q.anim(t, { vuela: 1, aleteo: aterriza && u > 0.8 ? 5 : 8.5, abre: aterriza && u > 0.85 ? 1.25 - 1.2 * (u - 0.85) / 0.15 : null });
  return u;
}
/** Paseador con perro: c camina en dirección yaw recorriendo `dist`; el perro va adelante y al costado. */
function pasea(c, p, x, z, yaw, dist, t, { lado = 0.5, adelante = 0.55, kk = 0, cara = 'feliz' } = {}) {
  const fx = sin(yaw), fz = cos(yaw), lx = cos(yaw), lz = -sin(yaw);
  put(c, x + fx * dist, z + fz * dist, yaw); c.setFace(cara);
  c.pose({ ...ANIM.step(c, dist, { swing: 0.42 }), armL: [-0.55, 0, 0.12], head: [0.12, 0.25 * sin(t * 0.7 + kk), 0] });
  const px = x + fx * (dist + adelante) - lx * lado, pz = z + fz * (dist + adelante) - lz * lado;
  p.g.position.set(px, 0, pz); p.g.rotation.y = yaw; p.anim(t, { walk: dist / p.stride(0.5), wag: 0.8 });
}
const tensa = (co, c, p, sag = 0.1) => co.tensar(c.hand('L', _a).clone(), p.collar(_b).clone(), sag);
/** Tres mini-planos para un "huss huss huss". on(t, j, u, kk) / post(t, j). */
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
  const Gs = husses(i), ini = [Gs[0] - 0.2, Gs[1] - 0.09, Gs[2] - 0.05];  // huss fijo (0,59 s): mini-planos de 6 cuadros o más
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.35); });
  cams.forEach((cam, j) => plano({ ...base, ...(base.porGolpe ? base.porGolpe(j) : {}), t: ini[j], cam, golpes: [[Gs[j], amp]],
    on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  return { Gs, ini };
}
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
const BRAZO = [-1.25, 0, -0.5];                      // Lola con el antebrazo adelante (Tito parado en la punta)
const titoQuieto = (t, o = {}) => tito.anim(t, { mira: [0.1, 0], ...o });
/** Tito con correa en el piso: parado en (x, z) mirando yaw; la correa va de la mano derecha de Lola al collar. */
const titoPiso = (t, x, z, yaw, o = {}) => { tito.g.position.set(x, 0, z); tito.g.rotation.set(0, yaw, 0); tito.anim(t, o); };
const correaLola = (sag = 0.12, mano = 'R') => corT.tensar(lola.hand(mano, _a).clone(), cuelloT(_b).clone(), sag);

// ================================================ PLANOS ================================================
// 0a · "En este pueblo…"  (la vereda: un perro grandote pasea a un perrito con la correa en la boca; vecinos con perro; Lola sola, sin perro)
const T_HASTA = W(0, 'hasta', 'even'), T_MENOS = W(0, 'menos', 'except');
const L0 = { x: -0.35, z: -0.55 };
const dX = t => -1.7 + 0.62 * t;                      // el perro grandote (x en el tiempo t)
const perroPerro = t => { const x = dX(t), p = PERROS[0], q = PERROS[3];
  p.g.position.set(x, 0, 0.35); p.g.rotation.y = PI / 2; p.anim(t, { walk: x / p.stride(0.4), swing: 0.4, wag: 1, mira: [0.1, 0] });
  const xq = x + 0.95; q.g.position.set(xq, 0, 0.42); q.g.rotation.y = PI / 2; q.anim(t, { walk: xq / q.stride(0.5), wag: 1.2, mira: [0.15, 0] }); };
const perroPerroCorrea = () => { const p = PERROS[0]; p.jaw.localToWorld(_a.set(0, 0.01, 0.09 * p.dims.s)); correas[0].tensar(_a.clone(), PERROS[3].collar(_b).clone(), 0.05); };
const PAS0 = [[vec[1], PERROS[1], -3.6, -0.45, 0], [vec[3], PERROS[4], -5.4, -0.3, 1]];
plano({ t: 0, set: calleD, cast: [lola, ...PAS0.map(c => c[0])], ver: [PERROS[0].g, PERROS[3].g, correas[0].grupo, ...PAS0.map(c => c[1].g), ...PAS0.map(c => correas[PERROS.indexOf(c[1])].grupo)],
  on(t) { perroPerro(t); PAS0.forEach(([c, p, x0, z, i]) => pasea(c, p, x0, z, PI / 2, (0.8 + 0.06 * i) * t, t, { kk: i, lado: -0.45 }));
    put(lola, L0.x, L0.z, 0.45); lola.setFace('triste'); lola.pose({ ...lolaIdle(t), ...ANIM.crossArms(t), head: [0.12, -0.35, 0.05] }); },
  post() { perroPerroCorrea(); PAS0.forEach(([c, p]) => tensa(correas[PERROS.indexOf(p)], c, p, 0.1)); },
  cam: [{ pos: [1.5, 1.4, 3.4], look: [-0.75, 0.55, 0.0], fov: 42 }, { pos: [1.3, 1.3, 3.05], look: [-0.55, 0.52, 0.0], fov: 42 }] });
sfx(0.05, 'pop', 0.35); for (let n = 0; n < 5; n++) sfx(0.2 + n * 0.42, 'step', 0.3);

// 0b · "…hasta los perros tienen perro…"  (a ras del piso, siguiendo al grandote que lleva al perrito)
plano({ t: T_HASTA, set: calleD, cast: [], ver: [PERROS[0].g, PERROS[3].g, correas[0].grupo],
  on(t) { perroPerro(t); }, post() { perroPerroCorrea(); },
  cam: (t, u) => { const x = dX(t); return { pos: [x + 2.7 - 0.15 * u, 0.62, 1.05], look: [x + 0.5, 0.33, 0.4], fov: 40 }; } });
sfx(T_HASTA, 'whoosh', 0.35); sfx(E.palabra(0, 'tienen', 'have') + 0.05, 'pop', 0.4);

// 0c · "…menos yo."  (Lola sola en la vereda, sin perro; encoge los hombros y guiña)
plano({ t: T_MENOS, set: calleD, cast: [lola], ver: [],
  on(t, u) { put(lola, L0.x, L0.z, 0.1); lola.setFace(u > 0.5 ? 'guino' : 'picara'); lola.pose({ ...lolaIdle(t), ...(u < 0.5 ? ANIM.shrug() : {}), head: [0.04, -0.06, 0.14 * sm(u, 0.3, 0.6)], hips: [0, 0, 0.06] }); },
  cam: [{ pos: [L0.x + 0.3, 0.92, L0.z + 2.0], look: [L0.x, 0.78, L0.z], fov: 32 }, { pos: [L0.x + 0.22, 0.88, L0.z + 1.6], look: [L0.x, 0.8, L0.z], fov: 32 }] });
sfx(T_MENOS, 'whoosh', 0.45);

// 1a · "Yo tengo a Tito."  (Tito en el borde de la fuente; aparece su nombre)
const FU = [-3.92, 0.55, -1.11], T_TITO = E.palabra(1, 'tito');
const T_Y = W(1, 'y', 'and');
plano({ t: F[1].start, set: plz, cast: [], ver: [tar.group, tito.g, nombre],
  post(t) { tito.g.position.set(...FU); tito.g.rotation.y = 0.5; titoQuieto(t, { mira: [0.05, 0.35 * sin(t * 1.4)] }); const q = lin(t, T_TITO - 0.05, T_TITO + 0.15);
    nombre.visible = q > 0; nombre.position.copy(tito.g.position).add(V(0, 0.48 + 0.03 * sin(t * 5), 0.05)); nombre.scale.setScalar(Math.max(0.001, EASE.back(q))); nombre.quaternion.copy(camera.quaternion); },
  cam: [{ pos: [FU[0] + 0.65, 0.85, FU[2] + 1.25], look: [FU[0], 0.78, FU[2]], fov: 40 }, { pos: [FU[0] + 0.5, 0.82, FU[2] + 1.0], look: [FU[0], 0.8, FU[2]], fov: 40 }] });
sfx(F[1].start, 'whoosh', 0.3); sfx(T_TITO, 'pop', 0.5);

// 1b · "Y la jueza canina me dio hasta el viernes para cambiarlo por un perro."  (en la tarima la señala; Lola de espaldas en primer plano)
const SENP = { x: SEN.x, z: SEN.z }, CANP = { x: POD.x, y: POD.y, z: POD.z };
const senTarima = (t, extra = {}) => { put(sen, SENP.x, SENP.z, -0.25, 0.32); sen.pose({ ...ANIM.idle(t, 2), ...extra }); };
const canPodio = (t, o = {}) => { can1.g.position.set(CANP.x, CANP.y, CANP.z + 0.05); can1.g.rotation.y = 0.15; can1.anim(t, { sit: 1, wag: 0.3, mira: [0.35, 0], ...o }); };
const T_VIER = E.palabra(1, 'viernes', 'friday');
plano({ t: T_Y, set: plz, cast: [sen, lola], ver: [tar.group, can1.g],
  on(t) { const s = t - T_VIER; senTarima(t, { armR: [-1.55 + (s > 0 ? 0.25 * bell(s, 0, 0.35) : 0), 0, 0.15], armL: [0.3, 0, 0.5], head: [0.05, 0.1, 0.04 * sin(t * 7)], hablar: 1 });
    sen.root.rotation.y = hacia(SENP, LZ); sen.setFace(s > 0 ? 'grito' : 'enojada'); canPodio(t, { mira: [0.5, 0] });
    put(lola, LZ.x + 0.6, FRE.z + 2.2, PI + 0.25); lola.setFace('sorprendida'); lola.pose({ ...lolaIdle(t), head: [-0.25, 0, 0] }); },
  cam: [{ pos: [LZ.x + 1.1, 1.0, FRE.z + 3.3], look: [SENP.x - 0.3, 1.25, SENP.z], fov: 32 }, { pos: [LZ.x + 1.0, 1.0, FRE.z + 2.9], look: [SENP.x - 0.3, 1.3, SENP.z], fov: 30 }] });
sfx(T_Y, 'whoosh', 0.35); sfx(T_VIER, 'boom', 0.3); sfx(E.palabra(1, 'perro', 'dog'), 'pop', 0.35);

// 2 · "Huss. Huss. Huss."  (ni loca: lo llama con la mano en la boca; Tito llega volando y aterriza en su brazo)
{ const { Gs } = trioHuss(2, { set: plz, cast: [lola], ver: [tar.group, tito.g] }, [
    [{ pos: [LZ.x + 0.15, 0.75, LZ.z + 1.5], look: [LZ.x, 0.85, LZ.z], fov: 34 }, { pos: [LZ.x + 0.1, 0.72, LZ.z + 1.3], look: [LZ.x, 0.86, LZ.z], fov: 34 }],
    [{ pos: [LZ.x - 0.6, 1.0, LZ.z + 1.6], look: [LZ.x + 1.3, 1.75, LZ.z - 2.8], fov: 40 }, { pos: [LZ.x - 0.58, 0.98, LZ.z + 1.55], look: [LZ.x + 0.9, 1.6, LZ.z - 1.8], fov: 40 }],
    [{ pos: [LZ.x - 0.45, 0.95, LZ.z + 2.0], look: [LZ.x - 0.25, 0.8, LZ.z], fov: 38 }, { pos: [LZ.x - 0.4, 0.92, LZ.z + 1.7], look: [LZ.x - 0.25, 0.82, LZ.z], fov: 38 }],
  ], (t, j, u) => { put(lola, LZ.x, LZ.z, 0.1);
      if (j < 2) { lola.setFace('picara'); lola.pose(poseLlamar(t, 1)); } else { lola.setFace(u > 0.15 ? 'risa' : 'feliz'); lola.pose({ ...lolaIdle(t), armR: BRAZO, head: [0.15, -0.35, 0.05] }); } },
  (t, j) => { const A = [LZ.x + 2.2, 2.6, LZ.z - 5.0];
      if (j === 0) { tito.g.position.set(...A); tito.anim(t, { vuela: 1 }); tito.g.visible = false; return; }
      tito.g.visible = true;
      if (j === 1) { const B = [LZ.x - 0.2, 1.2, LZ.z + 0.4]; vuelo(tito, t, Gs[1] - 0.45, Gs[2] + 0.1, A, B, { alto: 0.3, aterriza: false }); }
      else { lola.hand('R', _a); const B = [_a.x, _a.y + lola.dims.armW * 0.5, _a.z]; const u = vuelo(tito, t, Gs[2] - 0.12, Gs[2] + 0.14, [B[0] + 0.5, B[1] + 0.5, B[2] - 0.6], B, { alto: 0.05 });
        if (u >= 1) { posar(tito, lola, 'manoR', { giro: -0.5 }); titoQuieto(t); } } }); }

// 3 · "Así que lo entrené para que pasara por perro."  (Tito en el piso con collar y correa; Lola le marca "sentado" y él se infla)
const P3 = { x: LZ.x + 0.1, z: LZ.z + 0.6 }, T_PERRO3 = E.palabra(3, 'perro', 'dog');
plano({ t: F[3].start, set: plz, cast: [lola], ver: [tar.group, tito.g, corT.grupo], collar: true,
  on(t, u) { put(lola, LZ.x - 0.15, LZ.z, 0.2); lola.setFace(t > T_PERRO3 ? 'guino' : 'picara');
    lola.pose({ ...lolaIdle(t), armR: [-0.55, 0, -0.08], armL: [-1.35 + 0.25 * sin(t * 9) * sm(u, 0.15, 0.3) * (1 - sm(t, T_PERRO3 - 0.1, T_PERRO3)), 0, 0.25], head: [0.35, 0.15, 0.05] }); },
  post(t) { const s = t - T_PERRO3; titoPiso(t, P3.x, P3.z, PI - 0.15, { mira: [0.55, 0], vuela: s > 0 && s < 0.35 ? 1 : 0, abre: s > 0 && s < 0.35 ? 0.9 : null });
    if (s > 0) tito.g.position.y = 0.12 * bell(s, 0, 0.35); correaLola(0.1); },
  cam: [{ pos: [LZ.x + 0.75, 0.6, LZ.z + 2.3], look: [LZ.x + 0.0, 0.5, LZ.z + 0.3], fov: 40 }, { pos: [LZ.x + 0.62, 0.55, LZ.z + 2.0], look: [LZ.x + 0.0, 0.48, LZ.z + 0.3], fov: 40 }], golpes: [[T_PERRO3, 0.02]] });
sfx(F[3].start, 'whoosh', 0.3); sfx(T_PERRO3, 'pop', 0.45);

// 4 · "Correa, collar, y a pasear."  (por la vereda: Lola pasea a Tito con correa; un perro que viene de frente se lo queda mirando)
const X4 = -0.9, x4 = t => X4 + 0.75 * (t - F[4].start);
plano({ t: F[4].start, set: calleD, cast: [lola, vec[4]], ver: [tito.g, corT.grupo, PERROS[2].g, correas[2].grupo], collar: true,
  on(t) { const x = x4(t), d = x - X4; put(lola, x, 0.15, PI / 2); lola.setFace('picara'); lola.pose({ ...ANIM.step(lola, d, { swing: 0.42 }), armR: [-0.6, 0, -0.1], head: [0.12, 0.2, 0] });
    pasea(vec[4], PERROS[2], 3.6, -0.45, -PI / 2, 0.8 * (t - F[4].start), t, { lado: 0.45, cara: 'sorprendida' });
    PERROS[2].anim(t, { walk: (0.8 * (t - F[4].start)) / PERROS[2].stride(0.5), wag: 0.2, mira: [0.1, -0.9 * sm(t, F[4].start + 0.3, F[4].start + 0.8)] }); },
  post(t) { const x = x4(t), d = x - X4; titoPiso(t, x + 0.62, 0.38, PI / 2, { camina: d / 0.12, mira: [0.05, 0] }); correaLola(0.06); tensa(correas[2], vec[4], PERROS[2], 0.1); },
  cam: (t, u) => { const x = x4(t); return { pos: [x + 1.6, 1.05, 3.3 - 0.2 * u], look: [x + 0.3, 0.68, 0.2], fov: 42 }; } });
sfx(F[4].start, 'whoosh', 0.35); for (let n = 0; n < 4; n++) sfx(F[4].start + 0.2 + n * 0.4, 'step', 0.3);

// 5 · "Pero a la alcaldesa se le voló el sombrero."  (camina por la plaza; una ráfaga le saca el sombrero)
const AZ = { x: -1.6, z: 0.4 }, T_VOLO = E.palabra(5, 'vol', 'blew') + 0.05;
const AZ2 = { x: AZ.x, z: AZ.z + 0.5 * (T_VOLO - F[5].start) };
const vientoHojas = (t, t0, cx, cz) => hojasP.forEach((m, i) => { const s = t - t0 + 0.4 + i * 0.05; m.visible = s > 0; m.position.set(cx - 2 + 3.2 * s + 0.2 * sin(i * 3), 0.3 + 0.25 * i * s + 0.15 * sin(t * 6 + i), cz + 0.4 * sin(i * 2.1) + 0.3 * s); m.rotation.set(t * 7 + i, t * 5, i); });
const sombVolando = (t, s) => { alc.parts.head.localToWorld(_a.set(0, alc.dims.hH * 0.945, 0)); sombVuela.position.set(_a.x + 1.6 * s, _a.y + 1.3 * s - 0.3 * s * s, _a.z - 0.5 * s); sombVuela.rotation.set(2.5 * s, 4 * s, 1.8 * s); };
plano({ t: F[5].start, set: plz, cast: [alc], ver: [tar.group, sombVuela, hojas],
  entrar() { sombPuesto.visible = true; },
  on(t, u) { const s = t - T_VOLO, z = AZ.z + 0.5 * Math.min(u, T_VOLO - F[5].start); put(alc, AZ.x, z, 0.12); alc.setFace(s < 0 ? 'feliz' : 'sorprendida');
    alc.pose(s < 0 ? { ...ANIM.step(alc, z - AZ.z, { swing: 0.4 }) } : { ...ANIM.idle(t), armL: [-2.6 * sm(s, 0, 0.25), 0, 0.3], armR: [-2.6 * sm(s, 0, 0.25), 0, -0.3], head: [-0.3 * sm(s, 0, 0.3), 0, 0], y: 0.02 * bell(s, 0, 0.3) });
    vientoHojas(t, T_VOLO, AZ.x, AZ.z); },
  post(t) { const s = t - T_VOLO; sombPuesto.visible = s < 0; sombVuela.visible = s >= 0; if (s >= 0) sombVolando(t, s); },
  cam: [{ pos: [AZ.x + 0.7, 0.85, AZ.z + 2.6], look: [AZ.x + 0.15, 1.3, AZ.z], fov: 40 }, { pos: [AZ.x + 0.6, 0.85, AZ.z + 2.3], look: [AZ.x + 0.12, 1.35, AZ.z], fov: 40 }], golpes: [[T_VOLO, 0.02]] });
sfx(T_VOLO - 0.15, 'whoosh', 0.6); sfx(T_VOLO, 'pop', 0.4);

// 6a · "Y Tito se olvidó de que era perro."  (Tito con correa mira para arriba el sombrero que vuela… y abre las alas)
const T_FUE = (ES ? exacta(6, ['fue']) : exacta(6, ['he'], 1)) - 0.06, P6 = { x: AZ2.x - 1.1, z: AZ2.z + 1.1 };
plano({ t: F[6].start, set: plz, cast: [lola], ver: [tar.group, tito.g, corT.grupo, sombVuela], collar: true,
  entrar() { sombPuesto.visible = false; },
  on(t, u, kk) { put(lola, P6.x - 0.55, P6.z - 0.15, 0.6); lola.setFace(kk > 0.55 ? 'sorprendida' : 'picara'); lola.pose({ ...lolaIdle(t), armR: [-0.6, 0, -0.1], head: [-0.3 * sm(kk, 0.2, 0.5), 0.2, 0] }); },
  post(t, u, kk) { const a = sm(kk, 0.62, 0.95); titoPiso(t, P6.x, P6.z, 0.9, { mira: [0.5 * sm(kk, 0.05, 0.3), 0], vuela: a > 0.05 ? 1 : 0, abre: a > 0.05 ? 0.2 + 1.1 * a : null }); correaLola(0.08);
    const s = t - T_VOLO + 0.2; sombVuela.visible = true; sombVuela.position.set(P6.x + 0.8 + 0.9 * kk, 2.2 + 0.4 * kk, P6.z - 1.6); sombVuela.rotation.set(2.5 * s, 4 * s, 1.8 * s); },
  cam: [{ pos: [P6.x + 0.95, 0.5, P6.z + 2.1], look: [P6.x - 0.25, 0.75, P6.z - 0.2], fov: 46 }, { pos: [P6.x + 0.85, 0.45, P6.z + 1.85], look: [P6.x - 0.2, 0.85, P6.z - 0.2], fov: 46 }] });
sfx(F[6].start + 0.3, 'riser_to', 0.35); sfx(T_FUE - 0.05, 'puff', 0.45);

// 6b · "Fue volando a buscarlo."  (Tito vuela con la correa colgando, trae el sombrero y se lo pone a la alcaldesa)
plano({ t: T_FUE, set: plz, cast: [alc], ver: [tar.group, tito.g, sombVuela, corT.grupo], collar: true,
  entrar() { sombPuesto.visible = false; },
  on(t) { put(alc, AZ2.x, AZ2.z, 0.12); alc.setFace('sorprendida'); alc.pose({ ...ANIM.idle(t), armL: [-0.4, 0, 0.6], armR: [-0.4, 0, -0.6], head: [-0.35, 0, 0] }); },
  post(t, u, kk, d) { alc.parts.head.localToWorld(_a.set(0, alc.dims.hH * 0.945, 0)); const B = [_a.x, _a.y + 0.12, _a.z]; const t1 = T_FUE + d * 0.72;
    const q = vuelo(tito, t, T_FUE - 0.3, t1, [B[0] + 1.4, B[1] + 0.7, B[2] + 1.8], B, { alto: 0.15 });
    if (q < 1) { sombVuela.visible = true; sombPuesto.visible = false; sombVuela.position.copy(tito.g.position).add(V(0, -0.2, 0.05)); sombVuela.rotation.set(0.25 * sin(t * 9), tito.g.rotation.y, 0.2 * sin(t * 7)); }
    else { sombVuela.visible = false; sombPuesto.visible = true; tito.g.position.set(_a.x, _a.y + sombPuesto.userData.alto, _a.z); tito.g.rotation.y = alc.root.rotation.y; titoQuieto(t); }
    cuelloT(_a); corT.tensar(_a.clone(), V(_a.x - 0.05, _a.y - 0.42, _a.z + 0.08), 0.03); },
  cam: [{ pos: [AZ.x - 0.3, 1.3, AZ.z + 1.3], look: [AZ.x + 0.8, 1.7, AZ.z + 2.6], fov: 44 }, { pos: [AZ.x - 0.45, 1.25, AZ2.z + 1.7], look: [AZ2.x, 1.4, AZ2.z], fov: 44, ease: true }] });
sfx(T_FUE, 'puff', 0.4); sfx(T_FUE + 0.3, 'puff', 0.35); sfx(T_FUE + (F[7].start - T_FUE) * 0.72, 'pop', 0.5);

// 7 · "Así que la alcaldesa se compró una paloma."  (pasa orgullosa con su paloma violeta en el hombro; Lola la mira de reojo)
plano({ t: F[7].start, set: plz, cast: [alc, lola], ver: [tar.group, palAlc.g, tito.g],
  entrar() { sombPuesto.visible = true; },
  on(t, u) { const w = ANIM.walkStop(alc, t, F[7].start - 0.45, 1.1, { vel: 1.2, swing: 0.45, freno: 0.35 }); put(alc, LZ.x + 0.55, LZ.z - 2.3 + w.dist, 0.25 * sm(u, 0.35, 0.7)); alc.setFace('feliz');
    alc.pose(w.done ? { ...ANIM.idle(t), ...ANIM.brake(t, F[7].start - 0.45 + w.T), head: [-0.15, 0, -0.08], torso: [-0.08, 0, 0] } : { ...w.pose, head: [-0.15, 0, 0], torso: [-0.08, 0, 0] });
    put(lola, LZ.x - 0.3, LZ.z + 0.3, 0.2); lola.setFace(u > 0.55 ? 'picara' : 'sorprendida'); lola.pose({ ...lolaIdle(t), armR: BRAZO, head: [0, 0.6 * sm(u, 0.1, 0.5), 0.06] }); },
  post(t) { posar(palAlc, alc, 'hombroL'); palAlc.anim(t, { mira: [-0.1, 0] }); posar(tito, lola, 'manoR', { giro: 0.4 }); titoQuieto(t, { mira: [0, 0.6] }); },
  cam: [{ pos: [LZ.x + 0.25, 1.05, LZ.z + 2.9], look: [LZ.x + 0.2, 0.95, LZ.z - 0.8], fov: 42 }, { pos: [LZ.x + 0.22, 1.02, LZ.z + 2.6], look: [LZ.x + 0.2, 0.97, LZ.z - 0.8], fov: 42 }] });
sfx(F[7].start, 'whoosh', 0.35); sfx(F[7].start + 0.5, 'pop', 0.45);

// 8 · "Y si la alcaldesa tiene paloma, todo el pueblo quiere una."  (la plaza: una bandada da vueltas; vecinos con los brazos arriba)
const VOLA = pals.slice(0, 14);
const bandada = (t, cx, cz, R = 3, y0 = 2.2) => VOLA.forEach((q, i) => { const a = t * (0.9 + 0.1 * (i % 3)) + i * 0.45, r = R * (0.6 + 0.4 * ((i * 7) % 5) / 4);
  q.g.visible = true; q.g.position.set(cx + r * cos(a), y0 + 0.6 * sin(a * 1.3 + i) + 0.3 * (i % 4), cz + r * sin(a)); q.g.rotation.set(0, -a, 0.35); q.anim(t, { vuela: 1, aleteo: 7 + (i % 3) }); });
const PL8 = [[vec[1], -1.4, 0.3], [vec[3], -5.3, 0.9], [vec[5], -2.5, -1.6]];
plano({ t: F[8].start, set: plz, cast: [lola, ...PL8.map(p => p[0])], ver: [tar.group, tito.g, ...VOLA.map(q => q.g)],
  on(t) { put(lola, LZ.x, LZ.z, 0.3); lola.setFace('risa'); lola.pose({ ...ANIM.cheer(t) });
    PL8.forEach(([c, x, z], i) => { put(c, x, z, hacia({ x, z }, { x: -3, z: 9 }) * 0.6); c.setFace(i === 1 ? 'sorprendida' : 'risa'); c.pose(ANIM.cheer(t, i * 1.3)); }); bandada(t, -3.2, 0.2, 3.2, 2.6); },
  post(t) { posar(tito, lola, 'cabeza'); titoQuieto(t); },
  cam: [{ pos: [-1.2, 3.4, 8.4], look: [-3.3, 1.3, -0.5], fov: 46 }, { pos: [-1.5, 3.0, 7.5], look: [-3.3, 1.35, -0.5], fov: 46 }] });
sfx(F[8].start, 'whoosh', 0.45); for (let n = 0; n < 6; n++) sfx(F[8].start + 0.1 + n * 0.25, 'puff', 0.28);

// 9 · "Huss. Huss. Huss."  (tres vecinos llaman a su paloma; cada una aterriza en un brazo)
{ const quien = [[vec[1], pals[14], -1.4, 0.3], [vec[3], pals[15], -5.3, 0.9], [vec[5], pals[0], -2.5, -1.6]];
  const { Gs } = trioHuss(9, { set: plz, porGolpe: j => ({ cast: [quien[j][0]], ver: [tar.group, quien[j][1].g] }) },
    quien.map(([c, , x, z], j) => { const yaw = 0.3 * (j - 1), Hc = c.dims.leg + c.dims.tor + c.dims.hH; return [{ pos: [x + sin(yaw) * 1.9 + 0.5, Hc * 0.82, z + cos(yaw) * 1.9], look: [x + 0.1, Hc * 0.72, z], fov: 40 }, { pos: [x + sin(yaw) * 1.7 + 0.45, Hc * 0.8, z + cos(yaw) * 1.7], look: [x + 0.1, Hc * 0.72, z], fov: 40 }]; }),
    (t, j) => { const [c, , x, z] = quien[j]; put(c, x, z, 0.3 * (j - 1)); c.setFace('picara'); c.pose({ ...poseLlamar(t, 1, { k: j, mano: 'L' }), armR: [-1.45, 0, 0.1] }); },
    (t, j) => { const [c, q] = quien[j]; c.hand('R', _a); const B = [_a.x, _a.y + c.dims.armW * 0.5, _a.z]; const u = vuelo(q, t, Gs[j] - 0.3, Gs[j] + 0.08, [B[0] - 0.9, B[1] + 0.7, B[2] - 0.8], B, { alto: 0.1 }); if (u >= 1) { posar(q, c, 'manoR', { giro: -0.4 }); q.anim(t, {}); } },
    { amp: 0.04, vol: 0.6 }); }

// 10 · "Así que el concurso canino quedó vacío."  (la tarima sola; la jueza y su caniche, nadie más; una paloma cruza la alfombra)
plano({ t: F[10].start, set: plz, cast: [sen], ver: [tar.group, can1.g, pals[12].g],
  on(t, u) { senTarima(t, { head: [0.2, 0.3 * sin(t * 0.7), 0.1], armL: [0.05, 0, 0.05], armR: [-0.05, 0, -0.05] }); sen.root.rotation.y = 0.1; sen.setFace('aburrida'); canPodio(t, { mira: [-0.1, 0], wag: 0 });
    const q = pals[12]; q.g.position.set(FRE.x - 0.9 + 1.8 * u, 0, FRE.z + 0.6); q.g.rotation.y = PI / 2; q.anim(t, { camina: u * 10 }); },
  cam: [{ pos: [FRE.x + 0.1, 1.3, FRE.z + 3.0], look: [(FRE.x + SENP.x) / 2, 1.0, FRE.z - 1.4], fov: 44 }, { pos: [FRE.x + 0.1, 1.45, FRE.z + 3.8], look: [(FRE.x + SENP.x) / 2, 1.0, FRE.z - 1.4], fov: 44 }] });
sfx(F[10].start, 'whoosh', 0.3); sfx(F[10].start + 0.4, 'clang', 0.2);

// --- el final, en la puerta de la casa de Lola ---
const PL = cua.anchors.lola, LF = { x: PL.x, z: PL.z + 0.15 }, SF = { x: PL.x + 0.3, z: PL.z + 1.3 }, CF = { x: PL.x + 1.0, z: PL.z + 1.15 };
const lolaPuerta = (t, extra = {}) => { put(lola, LF.x, LF.z, 0); lola.pose({ ...lolaIdle(t), ...extra }); };
const titoHombro = t => { posar(tito, lola, 'hombroL'); titoQuieto(t); };
const senF = (t, extra = {}) => { put(sen, SF.x, SF.z, hacia(SF, LF)); sen.pose({ ...ANIM.idle(t, 2), ...extra }); };
const canF = (t, o = {}) => { can1.g.position.set(CF.x, 0, CF.z); can1.g.rotation.y = hacia(CF, LF); can1.anim(t, { sit: 1, wag: 0.2, ...o }); };
// la correa del caniche: de la mano de la jueza… y desde T_ENT, de la mano de Lola
const T_PERRO13 = E.palabra(13, 'perro', 'dog'), T_PAL13 = E.palabra(13, 'palom', 'pigeon'), T_ENT = T_PERRO13 + 0.05;
const corF = t => { const kq = EASE.inOut(lin(t, T_ENT, T_ENT + 0.35)); sen.hand('L', _a); if (kq > 0) { lola.hand('R', _b); _a.lerp(_b, kq); } corCan.tensar(_a.clone(), can1.collar(_b).clone(), 0.12 - 0.05 * kq); };

// 11a · "El viernes, la jueza vino a mi casa."  (llega por la vereda con el caniche; Lola en la puerta, con Tito en el hombro)
const T_CON = W(11, 'con', 'with');
plano({ t: F[11].start, set: cua, cast: [sen, lola], ver: [can1.g, corCan.grupo, tito.g],
  on(t, u, kk) { const x = lerp(SF.x + 2.6, SF.x + 1.0, kk); put(sen, x, SF.z, -PI / 2); sen.setFace('neutral'); sen.pose({ ...ANIM.step(sen, x, { swing: 0.4 }), armL: [-0.4, 0, 0.1] });
    can1.g.position.set(x - 0.6, 0, SF.z + 0.35); can1.g.rotation.y = -PI / 2; can1.anim(t, { walk: x / can1.stride(0.45), swing: 0.45, wag: 0.4, mira: [0.3, 0] });
    lolaPuerta(t, { head: [0, 0.5, 0] }); lola.setFace('sorprendida'); },
  post(t) { corF(t); titoHombro(t); },
  cam: [{ pos: [PL.x - 1.3, 1.15, PL.z + 2.0], look: [PL.x + 2.2, 0.85, PL.z + 1.0], fov: 42 }, { pos: [PL.x - 1.15, 1.12, PL.z + 1.9], look: [PL.x + 2.0, 0.85, PL.z + 1.0], fov: 42 }] });
sfx(F[11].start, 'whoosh', 0.35); for (let n = 0; n < 3; n++) sfx(F[11].start + 0.1 + n * 0.35, 'step', 0.45);

// 11b · "Con cara de «tenemos que hablar»."  (desde el costado de Lola: la jueza la mira desde arriba, seria, mano en la cintura)
plano({ t: T_CON, set: cua, cast: [sen, lola], ver: [can1.g, corCan.grupo, tito.g],
  on(t, u) { senF(t, { head: [0.35, 0, 0.08], armL: [-0.4, 0, 0.1], armR: [0.2, 0, -0.5] }); sen.setFace('neutral'); canF(t); lolaPuerta(t, { head: [-0.35, 0, 0] }); lola.setFace('sorprendida'); },
  post(t) { corF(t); titoHombro(t); },
  cam: [{ pos: [LF.x + 0.7, 0.55, LF.z - 0.3], look: [SF.x - 0.15, 1.15, SF.z], fov: 46 }, { pos: [LF.x + 0.66, 0.55, LF.z - 0.2], look: [SF.x - 0.15, 1.18, SF.z], fov: 44 }] });
sfx(T_CON, 'tap', 0.35); sfx(T_CON + 0.1, 'riser', 0.25);

// 12 · "Pero no venía por Tito."  (por encima del hombro de la jueza: Lola abraza a Tito; Tito ladea la cabeza)
plano({ t: F[12].start, set: cua, cast: [sen, lola], ver: [tito.g],
  on(t) { senF(t, { head: [0.45, 0.15, 0], armL: [-0.4, 0, 0.1] }); sen.setFace('neutral'); lolaPuerta(t, { head: [-0.3, 0, 0.06], armR: [-1.6, 0, 0.6] }); lola.setFace('sorprendida'); },
  post(t) { posar(tito, lola, 'hombroL'); tito.anim(t, { mira: [-0.3, 0.2], picotea: 0 }); tito.hd.rotation.z = 0.45 * sin(PI * clamp((t - F[12].start) / 0.6, 0, 1)); },
  cam: [{ pos: [SF.x + 0.5, 1.7, SF.z + 0.55], look: [LF.x + 0.05, 0.85, LF.z], fov: 38 }, { pos: [SF.x + 0.48, 1.66, SF.z + 0.48], look: [LF.x + 0.05, 0.85, LF.z], fov: 36 }] });
sfx(F[12].start + 0.2, 'pop', 0.35);

// 13 · "Venía a cambiar su perro por una paloma."  (le da la correa del caniche a Lola en "perro" y estira el brazo en "paloma")
plano({ t: F[13].start, set: cua, cast: [sen, lola], ver: [can1.g, corCan.grupo, tito.g],
  on(t) { const da = EASE.back(lin(t, T_PERRO13 - 0.2, T_PERRO13 + 0.1)) * (1 - sm(t, T_ENT + 0.35, T_ENT + 0.6)), e = EASE.back(lin(t, T_PAL13 - 0.05, T_PAL13 + 0.3));
    senF(t, { armR: [-1.45 * e, 0, 0.12 * e], armL: [-0.4 - 0.9 * da, 0, 0.1], head: [0.25, 0, -0.06], lean: 0.04 * Math.max(e, da) }); sen.setFace(e > 0.5 ? 'picara' : 'neutral'); canF(t, { mira: [0.4, 0] });
    const tm = sm(t, T_PERRO13 - 0.1, T_ENT + 0.2); lolaPuerta(t, { head: [-0.15, 0, 0], eyes: [0, -0.5], armR: [-0.3 - 0.8 * tm, 0, -0.05] }); lola.setFace(t > T_PAL13 ? 'risa' : 'sorprendida'); },
  post(t) { corF(t); titoHombro(t); },
  cam: [{ pos: [PL.x - 1.5, 1.35, PL.z + 2.9], look: [PL.x + 0.15, 0.85, PL.z + 0.7], fov: 44 }, { pos: [PL.x - 1.35, 1.3, PL.z + 2.65], look: [PL.x + 0.15, 0.86, PL.z + 0.7], fov: 44 }] });
sfx(F[13].start + 0.05, 'whoosh', 0.3); sfx(T_ENT, 'tap', 0.4); sfx(T_PAL13, 'pop', 0.45);

// 14 · "Huss. Huss. Huss."  (el remate: la jueza llama; su paloma blanca baja y se le posa en el brazo, otra en la cabeza del caniche; Lola con la correa)
{ const { Gs } = trioHuss(NF - 1, { set: cua, cast: [sen, lola], ver: [can1.g, corCan.grupo, tito.g, palSen.g, pals[13].g] }, [
    [{ pos: [SF.x + 0.6, 1.25, SF.z - 0.95], look: [SF.x, 1.18, SF.z], fov: 36 }, { pos: [SF.x + 0.55, 1.23, SF.z - 0.82], look: [SF.x, 1.19, SF.z], fov: 36 }],
    [{ pos: [SF.x + 0.65, 1.0, SF.z - 1.2], look: [SF.x + 0.9, 1.6, SF.z + 0.8], fov: 42 }, { pos: [SF.x + 0.64, 1.0, SF.z - 1.15], look: [SF.x + 0.75, 1.5, SF.z + 0.6], fov: 42 }],
    [{ pos: [LF.x + 0.5, 1.05, LF.z + 4.7], look: [LF.x + 0.45, 0.98, SF.z], fov: 46 }, { pos: [LF.x + 0.5, 1.35, LF.z + 5.8], look: [LF.x + 0.45, 1.0, SF.z], fov: 46, ease: true }],
  ], (t, j, u) => { const g2 = t > Gs[2];
      senF(t, j < 2 ? { ...poseLlamar(t, 1, { k: 2, mano: 'L' }), armR: [-1.45, 0, 0.12] } : { ...ANIM.idle(t, 2), armR: [-0.75, 0, -1.05], armL: [-0.4, 0, 0.1], head: [0.1, -0.25, 0] }); if (j === 2) { sen.root.position.x = SF.x + 0.3; sen.root.rotation.y = 0.35; } sen.setFace(g2 ? 'risa' : 'picara');
      canF(t, { wag: g2 ? 1 : 0.3, mira: [0.3, 0] }); if (j === 2) { can1.g.position.set(SF.x + 0.75, 0, SF.z + 0.45); can1.g.rotation.y = -0.3; }
      lolaPuerta(t, g2 ? { ...ANIM.cheer(t), armR: [-0.9, 0, -0.1] } : { head: [-0.25, 0, 0], armR: [-1.0, 0, -0.05] }); if (j === 2) { lola.root.position.set(LF.x - 0.32, 0, SF.z + 0.1); lola.root.rotation.y = 0.15; } lola.setFace(g2 ? 'risa' : 'feliz'); },
  (t, j) => { corF(t); titoHombro(t);
      sen.hand('R', _a); const B = [_a.x, _a.y + sen.dims.armW * 0.5, _a.z], A = [SF.x + 2.2, 2.8, SF.z + 3.5];
      const u = vuelo(palSen, t, Gs[0] + 0.05, Gs[2] + 0.02, A, B, { alto: 0.2 }); palSen.g.visible = j > 0; if (u >= 1) { posar(palSen, sen, 'manoR', { giro: -0.6 }); palSen.anim(t, {}); }
      can1.cabeza(_b); const C = [_b.x, _b.y, _b.z]; const q = pals[13]; const u2 = vuelo(q, t, Gs[2] - 0.2, Gs[2] + 0.35, [C[0] + 0.6, C[1] + 1.2, C[2] + 0.9], C, { alto: 0.05 }); q.g.visible = j === 2; if (u2 >= 1) { q.g.position.copy(_b); q.anim(t, { mira: [-0.2, 0] }); } },
  { amp: 0.045, vol: 0.7 }); }

E.iniciar();
