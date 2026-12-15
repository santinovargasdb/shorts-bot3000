// inthistown #4 — "En este pueblo todos se esconden cuando llueve… menos yo." (ES y EN: la misma escena)
// Lola sale con botas a saltar charcos: "huss" es el salpicón al caer. Un plano por frase (los "huss huss huss" son tres mini-planos).
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { calle, plaza, cuadra, prepararRender, clima, fachadaVentanas, persianaDe, arcoFutbol } from '/lib/pueblo.js';
import { crearEpisodio, PI, V, clamp, lerp, sm, lin, bell, hacia, textoMundo, perro, sombreroDe,
  lluvia, salpicon, charcoDe, botasDe, botitasDe, paraguasDe, arcoiris, correaDe } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const TX = { es: { pan: 'PANADERÍA', bingo: 'BINGO' }, en: { pan: 'BAKERY', bingo: 'BINGO' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.45;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };
const sin = Math.sin, cos = Math.cos;
const NF = F.length;
const fin = i => (i + 1 < NF ? F[i + 1].start : k.timing.duration);
const ASF = -0.09;                                     // altura del asfalto (la calle) en cuadra/calle

// ------------------------------------------------ escenarios (con día de lluvia) ------------------------------------------------
const cua = E.set(cuadra(scene, { cartel: TX.pan })), clCua = clima(cua);
const cal = E.set(calle(scene, { seed: 3 })), clCal = clima(cal);
const plz = E.set(plaza(scene, {})), clPlz = clima(plz);
const CLIMA = new Map([[cua, clCua], [cal, clCal], [plz, clPlz]]);
const pisoCalle = (x, z) => (z > 1.36 && z < 5.75 ? ASF + 0.004 : z > -1.0 && z < 8.1 ? 0.012 : null);
const pisoPlaza = () => 0.012;

// edificio de enfrente (cuadra): ventanas con vecinos, puerta con toldo
const fe = fachadaVentanas({ cols: 3, pisos: 2, pared: 0xffc6d9, puerta: 1, toldo: 0x3fa7d6, seed: 4, postigos: 0x5c6f9c });
fe.group.position.set(0.5, 0, 7.95); fe.group.rotation.y = PI; E.prop(fe.group);
const FE = (v, dz = 0) => ({ x: 0.5 - v.x, y: v.y, z: 7.95 - v.z + dz });     // local -> mundo (el edificio mira a -z)
// el bingo (calle)
const fb = fachadaVentanas({ cols: 2, pisos: 2, pared: 0xd9c9ff, puerta: 0, cartel: TX.bingo, seed: 8, postigos: 0xe0605a });
fb.group.position.set(-2.0, 0, -0.98); E.prop(fb.group);
const FB = v => ({ x: -2.0 + v.x, y: v.y, z: -0.98 + v.z });
// persiana de la panadería, timbre de Lola, manguera enrollada al lado de su casa
const per = persianaDe({ w: 2.9, h: 1.68 }); per.g.position.set(-3.45, 0.76, -1.3); E.prop(per.g);
const timbre = G(); timbre.add(rbox(0.1, 0.14, 0.04, 0xffffff, { r: 0.02 })); timbre.add(rbox(0.05, 0.05, 0.03, 0xffd23a, { z: 0.02, r: 0.015 })); timbre.position.set(3.02, 1.22, -1.42); E.prop(timbre);
const reel = G(); { const t = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 20), toy(0x3fae4a)); t.castShadow = true; reel.add(t);
  reel.add(rbox(0.06, 0.06, 0.12, 0x9aa3b5, { r: 0.02, z: -0.05 })); reel.add(rbox(0.12, 0.05, 0.05, 0xe63946, { y: 0.27, z: -0.02, r: 0.015 })); reel.add(rbox(0.04, 0.12, 0.04, 0x9aa3b5, { y: 0.2, z: -0.03 }));
  reel.position.set(1.05, 0.62, -1.33); }
E.prop(reel);
const manguera = correaDe(0x3fae4a, { rad: 0.02, n: 22 }); E.prop(manguera.grupo);
const pico = G(); pico.add(rbox(0.05, 0.05, 0.16, 0xffd23a, { r: 0.02 })); pico.add(rbox(0.06, 0.06, 0.04, 0xe63946, { z: -0.08, r: 0.015 })); E.prop(pico);
const arco = arcoFutbol({}); arco.position.set(0.2, 0, 12.6); arco.rotation.y = PI; E.prop(arco);
const pelota = G(); { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, flatShading: true })); m.castShadow = true; pelota.add(m);
  for (let i = 0; i < 6; i++) { const a = i * 1.05; pelota.add(rbox(0.05, 0.05, 0.02, 0x2a2a33, { x: 0.1 * cos(a) * 0.95, y: 0.1 * sin(a * 1.7) * 0.6, z: 0.1 * sin(a), r: 0.01, shadow: false })); } }
E.prop(pelota);
const sol = G(); { const m = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), new THREE.MeshBasicMaterial({ color: 0xfff1a8, fog: false })); sol.add(m);
  const h = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.35, fog: false, depthWrite: false })); h.position.z = -0.05; sol.add(h); }
E.prop(sol);
const arc = arcoiris({ R: 2.3, ancho: 0.11 }); E.prop(arc.g);
// canasta del panadero y cartón de bingo, cartas del cartero
const canasta = G(); canasta.add(rbox(0.5, 0.14, 0.34, 0xc98a45, { r: 0.04 })); canasta.add(rbox(0.52, 0.04, 0.36, 0xa8642f, { y: 0.07, r: 0.015 }));
[[-0.14, 0], [0.02, 0.05], [0.16, -0.03]].forEach(([x, z], i) => canasta.add(rbox(0.13, 0.1, 0.28, [0xd9a05b, 0xe3b877, 0xc98a45][i], { x, y: 0.12, z, r: 0.045, rx: 0.2 })));
E.prop(canasta);
const carton = G(); carton.add(rbox(0.2, 0.15, 0.01, 0xffffff, { r: 0.006 })); for (let i = 0; i < 6; i++) carton.add(rbox(0.035, 0.035, 0.006, [0xe63946, 0x3fa7d6][i % 2], { x: -0.06 + (i % 3) * 0.06, y: (i < 3 ? 0.03 : -0.03), z: 0.007, r: 0.01, shadow: false })); E.prop(carton);
const cartas = G(); for (let i = 0; i < 3; i++) { const m = G(); m.add(rbox(0.16, 0.11, 0.008, 0xffffff, { r: 0.003 })); m.add(rbox(0.04, 0.035, 0.01, 0xe63946, { x: 0.04, y: 0.02, z: 0.002, shadow: false })); m.position.set(0.01 * i, 0.012 * i, 0.008 * i); m.rotation.z = 0.08 * (i - 1); cartas.add(m); } E.prop(cartas);

// ------------------------------------------------ lluvia, salpicones, charcos ------------------------------------------------
const ll = lluvia(scene, {});
const sp = salpicon(scene, {});
const barroSp = salpicon(scene, { color: 0x8a5a36, max: 160, coronas: 3 });
const CH = [];
const charco = (set, x, z, o = {}, y = 0) => { const c = charcoDe(o); c.g.position.set(x, y, z); c.g.rotation.y = o.giro || 0; E.prop(c.g); c.set = set; CH.push(c); return c; };
const P1 = charco(cua, 2.0, 2.15, { r: 0.72, seed: 1.3, reflejo: true }, ASF);          // el charco de Lola (en la calle, junto al cordón)
const P1b = charco(cua, 2.0, 2.15, { r: 0.72, seed: 1.3 }, ASF);                         // el mismo, sin reflejo (planos lejanos)
const P0 = charco(cua, -0.2, 2.35, { r: 0.28, seed: 4.2 }, ASF);                          // el chiquito
const PV = [charco(cua, -2.2, 0.35, { r: 0.42, seed: 2.2 }), charco(cua, 3.6, 0.5, { r: 0.5, seed: 5.1 }), charco(cua, 2.7, 3.7, { r: 0.55, seed: 7.7 }, ASF), charco(cua, -0.9, 4.4, { r: 0.5, seed: 3.3 }, ASF)];
const PZ1 = charco(plz, -1.7, 1.9, { r: 0.6, seed: 2.7, reflejo: true }), PZ2 = charco(plz, -0.6, 1.6, { r: 0.5, seed: 6.1 });
const PZr = [[-3.6, 0.2, 0.6], [1.6, -0.4, 0.5], [-0.6, 3.4, 0.6], [-4.4, 2.6, 0.5], [2.6, 2.2, 0.45], [-2.6, -1.4, 0.5]].map(([x, z, r], i) => charco(plz, x, z, { r, seed: 10 + i }));
const BAR = [charco(plz, -0.7, 10.3, { r: 0.7, barro: true, seed: 3 }), charco(plz, 1.1, 11.2, { r: 0.6, barro: true, seed: 8 }), charco(plz, -2.0, 11.6, { r: 0.5, barro: true, seed: 5 })];
const CC = [charco(cal, -2.9, 0.15, { r: 0.45, seed: 9.1 }), charco(cal, 0.4, 0.3, { r: 0.45, seed: 9.7 }), charco(cal, 1.7, 0.25, { r: 0.42, seed: 2.9 }), charco(cal, 3.0, 0.35, { r: 0.45, seed: 6.6 }), charco(cal, 4.6, 0.2, { r: 0.5, seed: 1.9 })];
const PZd = charco(plz, 2.8, 4.3, { r: 0.7, seed: 12.5 });                               // el de los perros

// ------------------------------------------------ elenco ------------------------------------------------
const BOTAS = new Map();
const conBotas = (c, color, o) => { BOTAS.set(c, botasDe(c, color, o)); return c; };
const botas = (on, ...cs) => cs.forEach(c => (BOTAS.get(c) || []).forEach(b => { b.visible = on; }));
const lola = conBotas(E.actor(makeBlocky(LOOKS.lola)), 0xe63946, { suela: 0x8a2630 });
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const somb = sombreroDe(alc, 0x3a2a55); alc.parts.head.add(somb); somb.position.y = alc.dims.hH * 0.945;
conBotas(alc, 0xffd23a);
const pan = conBotas(E.actor(makeBlocky(LOOKS.panadero)), 0x3fa7d6);
const abu = conBotas(E.actor(makeBlocky(LOOKS.abuela)), 0xff8fb1);
const cart = conBotas(E.actor(makeBlocky(LOOKS.cartero)), 0x1d6fb8);
const bolsaC = G(); { const D = cart.dims; bolsaC.position.set(D.torW * 0.42, D.tor * 0.2, 0.02); bolsaC.add(rbox(0.1, 0.26, 0.3, 0x8a5a3a, { r: 0.03 })); bolsaC.add(rbox(0.11, 0.08, 0.31, 0x6b4f3a, { y: 0.1, r: 0.02 })); cart.parts.torso.add(bolsaC); }
const COLB = [0xff5a7a, 0x6fc35a, 0xffd23a, 0x3fa7d6, 0xff8a1f, 0xb96bff, 0xe63946, 0x4f9d8f];
const vec = [1, 2, 3, 5, 6, 8, 9, 11].map((s, i) => conBotas(E.actor(makeBlocky(LOOKS.vecino(s))), COLB[i]));
const pil = [12, 14].map((s, i) => conBotas(E.actor(makeBlocky({ ...LOOKS.vecino(s), shirt: 0xffd23a, mangas: 'largas', gorro: 'sombrero', gorroColor: 0xffd23a })), [0x3fa7d6, 0xe63946][i]));   // con piloto
const vecina = E.actor(makeBlocky({ h: 1.24, skin: 0xfbdcc0, shirt: 0x7fd0c0, pants: 0x7fd0c0, shoes: 0xffffff, hair: 0xb9b2c8, pelo: 'rulos', ropa: 'vestido', mangas: 'largas', anteojos: true, seed: 7.1 }));
const ruleros = G(); [[-0.3, 1.18, 0.2], [0.05, 1.22, 0.28], [0.35, 1.16, 0.15], [-0.15, 1.2, -0.15], [0.22, 1.21, -0.2]].forEach(([x, y, z], i) => ruleros.add(rbox(0.16, 0.13, 0.13, [0xff8fb1, 0x3fa7d6, 0xffd23a][i % 3], { x: x * vecina.dims.hW, y: y * vecina.dims.hH, z: z * vecina.dims.hD, r: 0.03 }))); vecina.parts.head.add(ruleros);
const nen = [1, 2, 4].map((s, i) => conBotas(E.actor(makeBlocky(LOOKS.nene(s))), [0x6fc35a, 0xff8a1f, 0xb96bff][i]));
const PERROS = [perro({ s: 1.2, color: 0xe0a64a, panza: 0xf6d9a0, orejas: 'caidas', collar: 0x3fa7d6, k: 0.3 }), perro({ s: 0.9, largo: 1.75, pata: 0.5, color: 0x8a4a22, hocico: 0xa8642f, orejas: 'caidas', collar: 0xffd23a, k: 1.1 }),
  perro({ s: 0.8, color: 0xf4f1ea, orejas: 'paradas', cola: 'corta', mono: 0xff5a7a, collar: 0xff5a7a, k: 3.7 })];
PERROS.forEach((p, i) => { botitasDe(p, [0xe63946, 0xffd23a, 0x3fa7d6][i]); E.prop(p.g); });
// paraguas
const paAlc = paraguasDe({ color: 0x6a4c93, color2: 0xffc145, r: 0.6, alto: 0.86 }); E.prop(paAlc.g);
const paLola = paraguasDe({ color: 0xff5a7a, color2: 0xffffff, r: 0.5, alto: 0.6 }); E.prop(paLola.g);
const PAS = [0x3fa7d6, 0xffd23a, 0x6fc35a, 0xe63946, 0xb96bff].map((c, i) => { const p = paraguasDe({ color: c, r: 0.58, alto: 0.84 }); E.prop(p.g); return p; });
const diario = G(); diario.add(rbox(0.42, 0.02, 0.3, 0xf3efe6, { r: 0.006 })); for (let i = 0; i < 4; i++) diario.add(rbox(0.3, 0.004, 0.03, 0x8a8f9c, { y: 0.012, z: -0.1 + i * 0.065, shadow: false })); E.prop(diario);
const gancho = G(); gancho.add(rbox(0.025, 1, 0.025, 0x5c6577, { y: 0.5, r: 0.008 })); E.prop(gancho);
const PREG = E.prop(textoMundo('!', { color: '#ffd23a', alto: 0.26 }));

// ------------------------------------------------ ayudantes ------------------------------------------------
const _d = new THREE.Vector3(), _m = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
/** v4: la cabeza es más alta; en planos cercanos abre el fov y sube la mira para que no se corte arriba. */
const abrir = c => { const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]); if (!(d < 2.4 && c.fov)) return c; const q = clamp((2.4 - d) / 0.9, 0.3, 1);
  return { ...c, fov: c.fov * (1 + 0.12 * q), look: [c.look[0], c.look[1] + 0.09 * q, c.look[2]] }; };
const plano = d => {
  if (Array.isArray(d.cam)) d.cam = d.cam.map(c => (c && c.pos && c.look ? abrir(c) : c));
  const on = d.on, ent = d.entrar, k0 = d.lluvia ?? 1;
  d.on = (t, u, kk, dd) => { if (on) on.call(d, t, u, kk, dd);
    camera.getWorldDirection(_d); _m.copy(camera.position).addScaledVector(_d, 3.5);
    ll.update(t, camera.position, _m, typeof k0 === 'function' ? k0(t, kk) : k0, { piso: d.set === plz ? pisoPlaza : pisoCalle }); };
  const post = d.post;
  d.post = (t, u, kk, dd) => { if (post) post.call(d, t, u, kk, dd); sp.update(t); barroSp.update(t); for (const c of CH) if (c.g.visible) c.update(t); };
  d.entrar = () => { CLIMA.get(d.set).mix(d.clima ?? 1); for (const c of CH) c.llueve = d.clima ?? 1; P1b.secar(d.seco ?? 1); P1.secar(1);
    botas(true, ...BOTAS.keys()); botas(false, ...(d.sinBotas || [])); if (ent) ent(); };
  d.ver = [...(d.ver || []), ...CH.filter(c => c.set === d.set && !(d.sin || []).includes(c) && (c !== P1 || d.reflejo) && (c !== P1b || !d.reflejo)).map(c => c.g)];
  if (d.set !== cua) d.ver = d.ver.filter(g => g !== P1.g && g !== P1b.g);
  return E.plano(d);
};
const idle = (t, k = 0, extra = {}) => ({ ...ANIM.idle(t, k), ...extra });
/** Salto que cae en tL: anticipación (pre), vuelo (air) y caída con rebote. null si todavía no empezó. */
function salto(t, tL, { H = 0.3, air = 0.42, pre = 0.16, brazos = 1 } = {}) {
  const s = t - (tL - air);
  if (s < -pre) return null;
  if (s < 0) { const e = EASE.inOut((s + pre) / pre); return { crouch: 0.85 * e, armL: [0.7 * e, 0, 0.25], armR: [0.7 * e, 0, -0.25], lean: 0.08 * e, head: [0.1 * e, 0, 0] }; }
  if (s < air) { const f = s / air, up = sin(PI * f); return { y: H * 4 * f * (1 - f), squash: 1 + 0.1 * (1 - f), armL: [-0.4, 0, 1.1 + 1.1 * up * brazos], armR: [-0.4, 0, -1.1 - 1.1 * up * brazos], legL: [-0.45 * up, 0, 0.12 * up], legR: [0.3 * up, 0, -0.12 * up], head: [-0.15 + 0.25 * f, 0, 0] }; }
  const g = s - air, e = Math.exp(-6.5 * g);
  return { crouch: 0.95 * e * Math.abs(cos(7 * g)), armL: [0.1 * e, 0, 0.3 + 0.8 * e], armR: [0.1 * e, 0, -0.3 - 0.8 * e], head: [0.15 * e, 0, 0] };
}
/** Saltos seguidos que caen en cada uno de `hits` (el vuelo se acorta para que entre entre dos golpes). */
function saltos(t, hits, o = {}) {
  let r = null;
  hits.forEach((h, i) => { const air = i ? Math.min(o.air ?? 0.42, h - hits[i - 1] - 0.12) : (o.air ?? 0.42), pre = i ? 0 : (o.pre ?? 0.16);
    if (t >= h - air - pre) r = salto(t, h, { ...o, air, pre }); });
  return r || {};
}
/** Salpicón + onda + sonido en cada golpe. */
function chapoteo(t0, x, y, z, { fuerza = 1, charcoC = null, hasta = Infinity, n = 46, vol = 0.6 } = {}) {
  sp.lanzar(t0, [x, y + 0.012, z], { fuerza, n, hasta, r: 0.14 });
  for (const c of charcoC === P1 || charcoC === P1b ? [P1, P1b] : charcoC ? [charcoC] : []) c.onda(t0, x, z, { fuerza });
  sfx(t0, 'splash', vol);
}
const caraA = (c, f) => c.setFace(f);
/** Tres mini-planos para un "huss huss huss". cams[j] = [a, b]; on(t, j, u, kk) / post(t, j). */
function trioHuss(i, base, cams, on, post, { amp = 0.03 } = {}) {
  const Gs = husses(i), ini = [Gs[0] - 0.20, Gs[1] - 0.09, Gs[2] - 0.05];   // huss fijo (0,59 s): mini-planos de ~9 y ~6 cuadros
  cams.forEach((cam, j) => plano({ ...base, ...(base.porGolpe ? base.porGolpe(j) : {}), t: ini[j], cam, golpes: [[Gs[j], amp]],
    on: (t, u, kk) => on(t, j, u, kk), post: post ? (t, u, kk) => post(t, j, u, kk) : undefined }));
  return { Gs, ini };
}
const hastaDe = (ini, j, i) => (j < 2 ? ini[j + 1] : fin(i));

// ================================================ PLANOS ================================================
const LZ = { x: 2.0, z: 2.15 };                     // el charco de Lola
const T_SE = E.palabra(0, 'se', 'hides');
const T_MENOS = E.palabra(0, 'menos', 'except') - 0.02;

// 0a · "En este pueblo todos…"  (la cuadra bajo la lluvia: tres vecinos corren a taparse bajo el toldo)
const CORRE = [[vec[0], 0.2, -0.75, 0.0, -3.9], [vec[1], 1.6, -0.2, 0.1, -3.05], [pil[0], 3.0, 0.3, 0.2, -2.2]];
plano({ t: 0, set: cua, cast: CORRE.map(c => c[0]), ver: [fe.group, diario, PAS[0].g], sinBotas: CORRE.map(c => c[0]),
  on(t) { CORRE.forEach(([c, x0, z, d, xt], i) => { const tt = t + d, dd = Math.min(2.3 * tt, x0 - xt), x = x0 - dd, para = 2.3 * tt >= x0 - xt; put(c, x, z, -PI / 2 + (para ? 0.6 : 0)); caraA(c, i === 1 ? 'sorprendida' : 'enojada');
    c.pose({ ...(para ? { ...ANIM.idle(t, i), ...ANIM.brake(t, (x0 - xt) / 2.3 - d) } : ANIM.step(c, dd, { swing: 0.75, run: true })), ...(i === 0 ? { armL: [-2.75, 0, 0.35], armR: [-2.75, 0, -0.35] } : i === 1 ? { armR: [-0.9, 0, 0.2], armL: [-0.4, 0, 0.1] } : { armL: [-2.75, 0, 0.35], armR: [-2.75, 0, -0.35] }), head: [0.15, 0, 0] }); }); },
  post(t) { const c = CORRE[0][0]; c.headTop(_a); diario.position.set(_a.x, _a.y + 0.03, _a.z); diario.rotation.set(0, PI / 2, 0.1 * sin(t * 9));
    PAS[0].abrir(1).enMano(CORRE[1][0], 'R', { inclina: [0.15, 0] }); },
  cam: [{ pos: [-0.4, 1.3, 4.8], look: [-0.6, 1.0, -0.4], fov: 44 }, { pos: [-0.7, 1.27, 4.4], look: [-1.2, 1.0, -0.4], fov: 44 }], zoom: 1 });
for (let n = 0; n < 5; n++) sfx(0.15 + n * 0.28, 'step', 0.3);

// 0b · "…se esconden cuando llueve…"  (debajo del toldo de la panadería, apretados, mirando la lluvia)
const TOL = [[vec[0], -3.9, -0.75, 0.25, 'aburrida'], [vec[1], -3.05, -0.6, -0.05, 'triste'], [pil[0], -2.2, -0.78, -0.25, 'aburrida'], [vec[2], -1.35, -0.62, -0.35, 'sorprendida']];
plano({ t: T_SE, set: cua, cast: TOL.map(c => c[0]), ver: [PAS[0].g], sinBotas: TOL.map(c => c[0]),
  on(t) { TOL.forEach(([c, x, z, yaw, f], i) => { put(c, x, z, yaw); caraA(c, f); c.pose(idle(t, i * 1.7, { head: [-0.35 + 0.05 * sin(t * 1.3 + i), 0.15 * sin(t * 0.6 + i), 0], armL: [-0.15, 0, 0.12], ...(i === 1 ? { armR: [-0.55, 0, 0.05] } : {}) })); }); },
  post(t) { PAS[0].abrir(0).enMano(TOL[1][0], 'R', { inclina: [0.35, 0] }); },
  cam: [{ pos: [-2.1, 1.05, 2.3], look: [-2.75, 1.35, -0.7], fov: 42 }, { pos: [-2.2, 1.02, 2.0], look: [-2.75, 1.38, -0.7], fov: 42 }] });
sp.goteo(T_SE - 0.4, T_MENOS, [-2.5, 2.25, -0.2], [2.6, 0.02, 0.02], { n: 70, piso: 0, hasta: T_MENOS, s: 0.016 });
sfx(T_SE, 'whoosh', 0.35);

// 0c · "…menos yo."  (Lola sola en medio de la calle, al lado de su charco, cara a la lluvia; guiño)
const TR1 = Math.max(F[1].start, husses(1)[0] - 0.3);
plano({ t: T_MENOS, set: cua, cast: [lola], reflejo: true,
  on(t, u) { put(lola, LZ.x + 0.3, LZ.z + 0.25, 0.2, ASF); caraA(lola, u > 0.45 ? 'guino' : 'feliz');
    lola.pose(idle(t, 0, { head: [-0.35 * (1 - sm(u, 0.25, 0.55)), 0, 0.12 * sm(u, 0.35, 0.6)], armL: [-0.1, 0, 0.5], armR: [-0.1, 0, -0.5] })); },
  cam: [{ pos: [LZ.x + 0.6, 0.66, LZ.z + 2.2], look: [LZ.x + 0.3, 0.82, LZ.z + 0.2], fov: 36 }, { pos: [LZ.x + 0.5, 0.7, LZ.z + 1.8], look: [LZ.x + 0.3, 0.84, LZ.z + 0.25], fov: 36 }], zoom: 1.75 });
sfx(T_MENOS, 'whoosh', 0.45);

// 1 · "Huss. Huss. Huss."  (salta en su charco: tres chapuzones)
{ const Gs = husses(1);
  const { ini } = trioHuss(1, { set: cua, cast: [lola], reflejo: true }, [
    [{ pos: [LZ.x + 1.35, 0.3, LZ.z + 1.35], look: [LZ.x, 0.62, LZ.z], fov: 44 }, { pos: [LZ.x + 1.2, 0.32, LZ.z + 1.2], look: [LZ.x, 0.64, LZ.z], fov: 44 }],
    [{ pos: [LZ.x - 0.1, 0.7, LZ.z + 2.0], look: [LZ.x, 0.6, LZ.z], fov: 40 }, { pos: [LZ.x - 0.08, 0.68, LZ.z + 1.8], look: [LZ.x, 0.6, LZ.z], fov: 40 }],
    [{ pos: [LZ.x - 1.9, 1.15, LZ.z + 3.4], look: [LZ.x, 0.55, LZ.z - 0.1], fov: 40 }, { pos: [LZ.x - 1.75, 1.1, LZ.z + 3.1], look: [LZ.x, 0.55, LZ.z - 0.1], fov: 40 }],
  ], (t, j) => { put(lola, LZ.x, LZ.z, 0.15, ASF); caraA(lola, j < 2 ? 'risa' : 'feliz'); lola.pose({ ...idle(t), ...saltos(t, Gs, { H: 0.28 }) }); });
  Gs.forEach((g, j) => chapoteo(g, LZ.x, ASF, LZ.z, { fuerza: 1 + 0.2 * j, charcoC: j === 1 ? P1b : P1, hasta: hastaDe(ini, j, 1) }));
 }

// 2 · "Me pongo las botas y salgo a saltar charcos."  (sale de su casa pisando fuerte: la cámara arranca en las botas)
const LD = { x: 2.4, z: -1.05 };
plano({ t: F[2].start, set: cua, cast: [lola],
  on(t, u) { const w = ANIM.walkStop(lola, t, F[2].start + 0.05, 1.45, { vel: 1.0, swing: 0.6, freno: 0.4 }); put(lola, LD.x, LD.z + w.dist, 0.05); caraA(lola, 'picara');
    lola.pose(w.done ? { ...idle(t), ...ANIM.brake(t, F[2].start + 0.05 + w.T), ...ANIM.hipHands(t) } : { ...w.pose, armL: [0.3 * sin(t * 8), 0, 0.15], armR: [-0.3 * sin(t * 8), 0, -0.15], head: [0.1, 0, 0] }); },
  cam: [{ pos: [LD.x + 0.55, 0.2, LD.z + 2.3], look: [LD.x + 0.05, 0.15, LD.z + 0.3], fov: 40 }, { pos: [LD.x + 0.6, 0.62, LD.z + 2.9], look: [LD.x + 0.05, 0.72, LD.z + 1.3], fov: 40, ease: true }] });
for (let n = 0; n < 4; n++) sfx(F[2].start + 0.3 + n * 0.36, 'step', 0.4);

// 3 · "Botas rojas, y nada de paraguas."  (zapatea en un charquito; tira el paraguas cerrado por arriba del hombro)
const T_PAR = E.palabra(3, 'paraguas', 'umbrella'), L3 = { x: 3.6, z: 0.5 };
plano({ t: F[3].start, set: cua, cast: [lola], ver: [paLola.g],
  on(t, u) { put(lola, L3.x - 0.1, L3.z, -0.25); const s = t - T_PAR, tira = sm(s, -0.25, 0.05);
    caraA(lola, s > 0.1 ? 'risa' : 'picara'); const zap = Math.max(0, sin((t - F[3].start) * 9)) * (1 - sm(s, -0.5, -0.2));
    lola.pose(idle(t, 0, { legR: [-0.5 * zap, 0, 0], y: 0.02 * zap, armR: s < -0.25 ? [-0.5, 0, -0.1] : [lerp(-0.5, -2.9, tira), 0, -0.2], head: [0.1, 0, 0] })); },
  post(t) { const s = t - T_PAR; if (s < 0.05) { paLola.abrir(0).enMano(lola, 'R', { inclina: [-0.3 - 1.8 * sm(s, -0.25, 0.05), 0] }); }
    else { const f = s; lola.hand('R', _a); paLola.g.position.set(_a.x - 0.9 * f, _a.y + 2.2 * f - 4.9 * f * f, _a.z - 1.6 * f); paLola.g.rotation.set(-2 - 9 * f, 0.4, 3 * f); } },
  cam: [{ pos: [L3.x + 0.2, 0.32, L3.z + 1.5], look: [L3.x - 0.1, 0.3, L3.z], fov: 40 }, { pos: [L3.x + 0.15, 0.72, L3.z + 1.9], look: [L3.x - 0.1, 0.72, L3.z], fov: 40 }] });
for (let n = 0; n < 3; n++) { const tt = F[3].start + (n * 2 * PI + PI / 2) / 9; chapoteo(tt, L3.x - 0.1 - 0.06, 0, L3.z, { fuerza: 0.45, n: 18, charcoC: PV[1], hasta: fin(3), vol: 0.3 }); }
sfx(T_PAR, 'whoosh', 0.5);

// 4 · "Cuanto más grande el charco, mejor."  (deja el charquito, toma carrera y se tira al grande)
const T_ME = E.palabra(4, 'mejor', 'better'), T4 = Math.max(T_ME + 0.15, F[4].start + 1.25);
plano({ t: F[4].start, set: cua, cast: [lola],
  on(t, u) { const s = t - F[4].start, corre = sm(t, F[4].start + 0.35, T4 - 0.4);
    const x = lerp(P0.g.position.x, LZ.x - 0.35, corre) + 0.35 * lin(t, T4 - 0.42, T4); put(lola, x, LZ.z + 0.05 * corre, PI / 2 * sm(t, F[4].start + 0.2, F[4].start + 0.45), ASF);
    caraA(lola, s < 0.35 ? 'aburrida' : 'risa');
    const sa = salto(t, T4, { H: 0.45, air: 0.42, pre: 0.1 });
    lola.pose(sa || (corre > 0 && corre < 1 ? { ...ANIM.step(lola, x * 1.0, { swing: 0.75, run: true }), armL: [0.5 * sin(t * 12), 0, 0.2], armR: [-0.5 * sin(t * 12), 0, -0.2] } : idle(t, 0, { head: [0.25, 0, 0] }))); },
  cam: [{ pos: [1.1, 0.85, 6.3], look: [0.9, 0.5, 2.2], fov: 40 }, { pos: [1.5, 0.8, 5.8], look: [1.3, 0.5, 2.2], fov: 40 }], zoom: 1.1 });
chapoteo(T4, LZ.x, ASF, LZ.z, { fuerza: 2.2, n: 90, charcoC: P1b, hasta: fin(4), vol: 0.8 });
sfx(F[4].start + 0.4, 'whoosh', 0.35);

// --- vecinos en las ventanas del edificio de enfrente ---
const VW = fe.anchors.ventanas, VENT = [[vec[3], VW[0][0]], [vec[4], VW[0][2]], [vec[5], VW[1][0]], [vecina, VW[1][1]], [vec[6], VW[1][2]]];
const asomados = (t, cara, extra = () => ({})) => VENT.forEach(([c, a], i) => { const w = FE(a); put(c, w.x, w.z, PI, w.y); caraA(c, typeof cara === 'function' ? cara(i) : cara);
  c.pose(idle(t, i * 1.3, { lean: 0.1, armL: [-0.95, 0, 0.1], armR: [-0.95, 0, -0.1], head: [0.18, 0.1 * sin(t * 0.7 + i), 0], ...extra(i) })); });

// 5 · "Los vecinos me miran desde las ventanas."
plano({ t: F[5].start, set: cua, cast: VENT.map(v => v[0]), ver: [fe.group],
  on(t) { asomados(t, i => ['aburrida', 'sorprendida', 'neutral', 'aburrida', 'sorprendida'][i]); },
  cam: [{ pos: [2.15, 1.75, 3.1], look: [2.0, 2.4, 7.9], fov: 44 }, { pos: [2.05, 1.78, 3.4], look: [1.95, 2.42, 7.9], fov: 44 }], zoom: 1 });
sfx(F[5].start, 'whoosh', 0.35);

// 6 · "El panadero bajó la persiana."  (con el gancho, de un tirón; mira a Lola de reojo)
const PNX = { x: -5.25, z: -0.62 };
plano({ t: F[6].start, set: cua, cast: [pan], ver: [per.g, gancho],
  on(t, u, kk) { const k2 = sm(kk, 0.12, 0.8); per.bajar(k2); put(pan, PNX.x, PNX.z, 1.75); caraA(pan, 'enojada');
    pan.pose(idle(t, 0, { armR: [-2.35 + 1.35 * k2, 0, -0.55], armL: [-0.2, 0, 0.15], head: [0.05 - 0.25 * (1 - k2), -0.45, 0], torso: [0, -0.2, 0] })); },
  post() { pan.hand('R', _a); const B = V(-3.45 - 1.05, 0.76 + per.y - 0.02, -1.24); const d = B.clone().sub(_a); gancho.position.copy(_a); gancho.scale.set(1, d.length(), 1); gancho.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); },
  cam: [{ pos: [-2.7, 1.15, 1.9], look: [-4.75, 1.3, -0.75], fov: 44 }, { pos: [-2.8, 1.13, 1.7], look: [-4.75, 1.28, -0.75], fov: 44 }], zoom: 1.2, sinBotas: [pan] });
sfx(F[6].start + 0.25, 'roll', 0.5); sfx(F[6].start + (F[7].start - F[6].start) * 0.8, 'clang', 0.5);

// 7 · "La vecina me gritó que me iba a resfriar."  (asomada en la ventana de arriba, con ruleros, a los gritos)
const VV = FE(VW[1][1]);
plano({ t: F[7].start, set: cua, cast: [vecina, vec[5]], ver: [fe.group],
  on(t) { put(vecina, VV.x, VV.z - 0.15, PI, VV.y); caraA(vecina, 'grito');
    vecina.pose({ ...idle(t), lean: 0.2, armR: [-1.65 + 0.15 * sin(t * 15), 0, -0.1], armL: [-0.9, 0, 0.1], head: [0.32, 0, 0.07 * sin(t * 9)], hablar: 1, torso: [0.04 * sin(t * 15), 0, 0] });
    const a = FE(VW[1][0]); put(vec[5], a.x, a.z, PI, a.y); caraA(vec[5], 'sorprendida'); vec[5].pose(idle(t, 2, { lean: 0.1, head: [0.2, -0.4, 0] })); },
  cam: [{ pos: [VV.x - 0.5, 2.8, VV.z - 2.3], look: [VV.x, 3.22, VV.z], fov: 40 }, { pos: [VV.x - 0.42, 2.85, VV.z - 2.0], look: [VV.x, 3.22, VV.z], fov: 40 }], zoom: 1 });
sfx(F[7].start + 0.1, 'pop', 0.4);

// 8 · "Así que salté más fuerte."  (de frente: se enoja, se agacha, toma impulso)
plano({ t: F[8].start, set: cua, cast: [lola], reflejo: true,
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0.05, ASF); caraA(lola, 'enojada'); const a = sm(kk, 0.3, 1);
    lola.pose(idle(t, 0, { crouch: 0.75 * a, armL: [0.75 * a, 0, 0.3], armR: [0.75 * a, 0, -0.3], lean: 0.1 * a, head: [-0.1 * a, 0, 0] })); },
  cam: [{ pos: [LZ.x + 0.1, 0.55, LZ.z + 1.9], look: [LZ.x, 0.6, LZ.z], fov: 36 }, { pos: [LZ.x + 0.08, 0.5, LZ.z + 1.35], look: [LZ.x, 0.58, LZ.z], fov: 36 }] });
sfx(F[8].start + 0.1, 'riser', 0.45);

// 9 · "Huss. Huss. Huss."  (más fuerte: salpicones enormes; desde la ventana se ve la ola)
{ const Gs = husses(9);
  const { ini } = trioHuss(9, { set: cua, porGolpe: j => ({ cast: [lola], reflejo: j === 0, zoom: j === 0 ? 1.85 : undefined }) }, [
    [{ pos: [LZ.x + 1.1, 0.2, LZ.z + 1.1], look: [LZ.x, 0.45, LZ.z], fov: 44 }, { pos: [LZ.x + 1.0, 0.22, LZ.z + 1.0], look: [LZ.x, 0.47, LZ.z], fov: 44 }],
    [{ pos: [LZ.x - 0.9, 0.95, LZ.z + 2.2], look: [LZ.x, 0.6, LZ.z], fov: 42 }, { pos: [LZ.x - 0.85, 0.92, LZ.z + 2.05], look: [LZ.x, 0.6, LZ.z], fov: 42 }],
    [{ pos: [LZ.x - 0.3, 0.75, LZ.z + 2.6], look: [LZ.x, 0.7, LZ.z], fov: 42 }, { pos: [LZ.x - 0.32, 0.78, LZ.z + 2.8], look: [LZ.x, 0.72, LZ.z], fov: 42 }],
  ], (t, j) => { put(lola, LZ.x, LZ.z, 0.1, ASF); caraA(lola, 'grito'); lola.pose({ ...idle(t), ...saltos(t, Gs, { H: 0.42, pre: 0.1 }) });
 },
    null, { amp: 0.05 });
  Gs.forEach((g, j) => chapoteo(g, LZ.x, ASF, LZ.z, { fuerza: 1.5 + 0.5 * j, n: 70 + 15 * j, charcoC: j === 0 ? P1 : P1b, hasta: hastaDe(ini, j, 9), vol: 0.7 + 0.1 * j }));
 }

// 10 · "Justo pasaba la alcaldesa con su paraguas."  (por la vereda, muy digna; Lola la ve venir desde el charco)
const AX = { x: 2.85, z: 0.7 }, T_ALC = F[11].start + 0.55;
const alcCamina = (t, t0, x0, x1) => { const w = ANIM.walkStop(alc, t, t0, x1 - x0, { vel: 0.75, swing: 0.4, freno: 0.35 }); return { x: x0 + w.dist, w }; };
plano({ t: F[10].start, set: cua, cast: [alc, lola], ver: [paAlc.g], sinBotas: [alc],
  on(t) { const { x, w } = alcCamina(t, F[10].start - 0.6, AX.x - 1.9, AX.x); put(alc, x, AX.z, PI / 2 - 0.55); caraA(alc, 'feliz');
    alc.pose(w.done ? idle(t, 0, { armR: [-0.95, 0, -0.1], head: [-0.12, 0, 0] }) : { ...w.pose, armR: [-0.95, 0, -0.1], armL: [0.25 * sin(t * 6), 0, 0.1], head: [-0.12, 0, 0] });
    put(lola, LZ.x - 0.15, LZ.z + 0.2, 0.35, ASF); caraA(lola, 'picara'); lola.pose(idle(t, 0, { head: [0, 0.55, 0], ...ANIM.hipHands(t) })); },
  post() { paAlc.abrir(1).enMano(alc, 'R', { inclina: [0.12, 0] }); },
  cam: [{ pos: [1.85, 1.05, 5.1], look: [2.15, 0.9, 1.3], fov: 42 }, { pos: [1.93, 1.02, 4.85], look: [2.23, 0.9, 1.3], fov: 42 }], zoom: 1 });
for (let n = 0; n < 4; n++) sfx(F[10].start + 0.1 + n * 0.45, 'step', 0.3);

// 11 · "La empapé de pies a cabeza."  (salta, la ola sube y la moja entera: el paraguas no sirve de nada)
plano({ t: F[11].start, set: cua, cast: [alc, lola], ver: [paAlc.g], sinBotas: [alc],
  on(t) { const s = t - T_ALC; put(alc, AX.x, AX.z, s < 0.05 ? PI / 2 - 0.55 : -0.25); caraA(alc, s < 0.05 ? 'feliz' : 'sorprendida');
    alc.pose(s < 0.05 ? idle(t, 0, { armR: [-0.95, 0, -0.1], head: [-0.12, 0, 0] }) : idle(t, 0, { armR: [-0.95 + 0.3 * sm(s, 0.1, 0.5), 0, -0.1], armL: [-0.5, 0, 0.75], head: [0.15, 0, 0], y: 0.04 * bell(s, 0, 0.3), mouth: 'o' }));
    put(lola, LZ.x - 0.1, LZ.z, 0.25, ASF); caraA(lola, s < 0.2 ? 'grito' : 'risa'); lola.pose({ ...idle(t), ...salto(t, T_ALC, { H: 0.45, air: 0.42, pre: 0.12 }) || {} }); },
  post(t) { paAlc.abrir(1).enMano(alc, 'R', { inclina: [0.12, 0] }); },
  cam: [{ pos: [1.95, 0.8, 4.7], look: [2.3, 0.8, 1.3], fov: 42 }, { pos: [2.0, 0.78, 4.5], look: [2.32, 0.82, 1.3], fov: 42 }], zoom: 1 });
chapoteo(T_ALC, LZ.x - 0.1, ASF, LZ.z, { fuerza: 2.0, n: 70, charcoC: P1b, hasta: fin(11), vol: 0.9 });
sp.chorro(T_ALC, T_ALC + 0.14, [LZ.x + 0.05, ASF + 0.05, LZ.z - 0.3], [0.4, 1.15, -0.75], { rate: 420, vel: 4.3, abre: 0.28, dur: 1.0, hasta: fin(11), piso: 0, s: 0.03 });
sp.goteo(T_ALC + 0.4, fin(11), [AX.x, 0.85, AX.z], [0.22, 0.4, 0.12], { n: 40, hasta: fin(11) });
sfx(T_ALC + 0.3, 'splash', 0.6);

// 12 · "Todos se quedaron mudos."  (las ventanas: bocas abiertas, nadie se mueve)
plano({ t: F[12].start, set: cua, cast: VENT.map(v => v[0]), ver: [fe.group],
  on(t) { asomados(t, 'sorprendida', i => ({ mouth: 'o', head: [0.3, 0, 0], armL: [-1.3, 0, 0.1], armR: [-1.3, 0, -0.1] })); },
  cam: [{ pos: [-1.0, 1.9, 3.9], look: [-1.05, 2.5, 7.9], fov: 41 }, { pos: [-0.95, 1.92, 4.1], look: [-1.0, 2.52, 7.9], fov: 41 }], zoom: 1 });

// 13 · "Ella me miró… y se rió."  (empapada, chorreando, el paraguas caído; mira a cámara y estalla de risa)
const T_RIO = E.palabra(13, 'rió', 'rio', 'laughed') - 0.1;
plano({ t: F[13].start, set: cua, cast: [alc], ver: [paAlc.g], sinBotas: [alc],
  on(t) { const s = t - T_RIO; put(alc, AX.x, AX.z, 0.3); caraA(alc, s < 0 ? 'neutral' : 'risa');
    alc.pose(s < 0 ? idle(t, 0, { armR: [-0.3, 0, -0.1], head: [0.05, 0, 0] }) : { ...idle(t), torso: [0.08 * Math.abs(sin(t * 14)), 0, 0], head: [-0.2, 0, 0.08 * sin(t * 7)], armL: [-0.6, 0, 0.5], armR: [-0.3, 0, -0.1], y: 0.015 * Math.abs(sin(t * 14)) }); },
  post(t) { alc.hand('R', _a); paAlc.abrir(1); paAlc.g.position.set(_a.x, _a.y - 0.02, _a.z); paAlc.g.rotation.set(0, alc.root.rotation.y, 1.2); },
  cam: [{ pos: [AX.x + 0.55, 1.12, AX.z + 1.7], look: [AX.x, 1.1, AX.z], fov: 36 }, { pos: [AX.x + 0.45, 1.12, AX.z + 1.35], look: [AX.x, 1.12, AX.z], fov: 36 }] });
sp.goteo(F[13].start, fin(13), [AX.x, 0.95, AX.z], [0.2, 0.45, 0.12], { n: 34, hasta: fin(13) });
sfx(T_RIO, 'pop', 0.4);

// 14 · "Al otro día, tocó el timbre de mi casa."  (en la puerta de Lola: aprieta el timbre)
const T_TIM = E.palabra(14, 'timbre', 'doorbell', 'rang'), AP = { x: 3.02, z: -0.98 };
plano({ t: F[14].start, set: cua, cast: [alc], ver: [timbre],
  on(t) { const s = t - T_TIM; const w = { done: true }; put(alc, AP.x, AP.z, -PI / 2 + 0.45); caraA(alc, 'picara');
    const pr = bell(s, -0.15, 0.45);
    alc.pose(w.done ? idle(t, 0, { armR: [-0.35 * pr, 0, -0.15 - 2.0 * pr], head: [0, -0.5 * pr, 0] }) : { ...w.pose, head: [0, 0, 0] }); },
  cam: [{ pos: [1.45, 1.1, 0.75], look: [3.05, 1.1, -0.95], fov: 42 }, { pos: [1.55, 1.1, 0.62], look: [3.05, 1.1, -0.95], fov: 42 }], zoom: 1 });
sfx(T_TIM + 0.05, 'clang', 0.55); sfx(T_TIM + 0.35, 'clang', 0.45);

// 15 · "Tenía botas amarillas."  (abajo: las botas amarillas golpean los talones; la cámara sube hasta su sonrisa)
plano({ t: F[15].start, set: cua, cast: [alc, lola],
  on(t, u, kk) { put(alc, AP.x - 0.1, AP.z + 0.45, 0.1); caraA(alc, 'risa'); const tap = Math.max(0, sin(t * 10));
    alc.pose(idle(t, 0, { legL: [0, 0, 0.18 * tap], legR: [0, 0, -0.18 * tap], y: 0.04 * tap, ...ANIM.hipHands(t) }));
    put(lola, LD.x, LD.z + 0.15, 0.5); caraA(lola, 'sorprendida'); lola.pose(idle(t, 0, { head: [0.1, 0.3, 0] })); },
  cam: [{ pos: [AP.x + 0.1, 0.18, AP.z + 1.5], look: [AP.x - 0.1, 0.18, AP.z + 0.2], fov: 40 }, { pos: [AP.x + 0.2, 0.95, AP.z + 2.3], look: [AP.x - 0.2, 0.9, AP.z + 0.1], fov: 42, ease: true }] });
for (let n = 0; n < 3; n++) sfx(F[15].start + 0.12 + n * 0.63, 'tap', 0.45);

// 16 · "Y saltamos juntas toda la tarde."  (en la plaza, de la mano de los charcos: saltan a la vez)
const ZL = { x: PZ1.g.position.x, z: PZ1.g.position.z }, ZA = { x: PZ2.g.position.x, z: PZ2.g.position.z };
const T16 = [F[16].start + 0.55, F[16].start + 1.2];
plano({ t: F[16].start, set: plz, cast: [lola, alc], reflejo: true,
  on(t) { put(lola, ZL.x, ZL.z, 0.35); caraA(lola, 'risa'); lola.pose({ ...idle(t), ...saltos(t, T16, { H: 0.3 }) });
    put(alc, ZA.x, ZA.z, -0.3); caraA(alc, 'risa'); alc.pose({ ...idle(t, 2), ...saltos(t, T16.map(x => x + 0.06), { H: 0.25 }) }); },
  cam: [{ pos: [-1.15, 1.0, 5.1], look: [-1.15, 0.7, 1.7], fov: 42 }, { pos: [-1.1, 0.95, 4.7], look: [-1.15, 0.7, 1.7], fov: 42 }], zoom: 1.1 });
T16.forEach(g => { chapoteo(g, ZL.x, 0, ZL.z, { fuerza: 1.1, charcoC: PZ1, hasta: fin(16), n: 36, vol: 0.45 }); chapoteo(g + 0.06, ZA.x, 0, ZA.z, { fuerza: 1.1, charcoC: PZ2, hasta: fin(16), n: 36, vol: 0.4 }); });

// 17 · "Huss. Huss. Huss."  (Lola, la alcaldesa, las dos)
{ const Gs = husses(17);
  const { ini } = trioHuss(17, { set: plz, cast: [lola, alc], reflejo: true, porGolpe: j => ({ zoom: j === 0 ? 1.8 : undefined }) }, [
    [{ pos: [ZL.x + 0.15, 0.55, ZL.z + 1.7], look: [ZL.x, 0.6, ZL.z], fov: 40 }, { pos: [ZL.x + 0.12, 0.55, ZL.z + 1.55], look: [ZL.x, 0.6, ZL.z], fov: 40 }],
    [{ pos: [ZA.x + 0.6, 0.75, ZA.z + 1.9], look: [ZA.x, 0.85, ZA.z], fov: 40 }, { pos: [ZA.x + 0.55, 0.75, ZA.z + 1.75], look: [ZA.x, 0.86, ZA.z], fov: 40 }],
    [{ pos: [-1.15, 1.25, 5.0], look: [-1.15, 0.65, 1.7], fov: 42 }, { pos: [-1.15, 1.35, 5.4], look: [-1.15, 0.65, 1.7], fov: 42 }],
  ], (t, j) => { put(lola, ZL.x, ZL.z, 0.35); caraA(lola, 'risa'); lola.pose({ ...idle(t), ...saltos(t, Gs, { H: 0.3 }) });
      put(alc, ZA.x, ZA.z, -0.3); caraA(alc, 'risa'); alc.pose({ ...idle(t, 2), ...saltos(t, Gs, { H: 0.26 }) }); });
  Gs.forEach((g, j) => { chapoteo(g, ZL.x, 0, ZL.z, { fuerza: 1.2, charcoC: PZ1, hasta: hastaDe(ini, j, 17), n: 40, vol: 0.55 }); chapoteo(g, ZA.x, 0, ZA.z, { fuerza: 1.2, charcoC: PZ2, hasta: hastaDe(ini, j, 17), n: 40, vol: 0.4 }); }); }

// 18 · "Los vecinos salieron a mirar."  (del edificio de enfrente, bajo el toldo, con paraguas)
const PU = FE(fe.anchors.puerta), SAL = [[vec[3], PU.x, 0.0, PU.z - 0.2], [vec[4], PU.x - 1.35, 0.25, 7.62], [pil[1], PU.x + 1.3, 0.45, 7.62], [vec[6], PU.x + 0.55, 0.7, 7.55]];
plano({ t: F[18].start, set: cua, cast: SAL.map(s => s[0]), ver: [fe.group, PAS[1].g, PAS[2].g], sinBotas: SAL.map(s => s[0]),
  on(t) { SAL.forEach(([c, x, d, z0], i) => { const w = ANIM.walkStop(c, t, F[18].start - 0.3 + d, i ? 0.6 : 1.3, { vel: 0.8, swing: 0.4, freno: 0.35 }); put(c, x, z0 - w.dist, PI + 0.15 * (i - 1.5));
    caraA(c, ['sorprendida', 'picara', 'sorprendida', 'feliz'][i]);
    const br = i === 1 || i === 2 ? { armR: [-0.9, 0, -0.1] } : {};
    c.pose(w.done ? idle(t, i, { head: [0.1, 0.2 * sin(t + i), 0], ...br }) : { ...w.pose, ...br, head: [0.1, 0, 0] }); }); },
  post() { PAS[1].abrir(1).enMano(SAL[1][0], 'R', { inclina: [0.12, 0] }); PAS[2].abrir(1).enMano(SAL[2][0], 'R', { inclina: [0.12, 0] }); },
  cam: [{ pos: [0.35, 1.5, 2.5], look: [0.4, 1.05, 7.2], fov: 46 }, { pos: [0.4, 1.5, 2.8], look: [0.4, 1.05, 7.2], fov: 46 }], zoom: 1 });
for (let n = 0; n < 4; n++) sfx(F[18].start + 0.1 + n * 0.35, 'step', 0.3);

// 19 · "Para el viernes, nadie se escondía."  (la plaza llena de gente con botas saltando bajo la lluvia)
const MUL = [[vec[0], PZr[0]], [vec[1], PZr[1]], [vec[2], PZr[2]], [pil[0], PZr[3]], [vec[7], PZr[4]], [nen[0], PZr[5]], [alc, PZ2]];
plano({ t: F[19].start, set: plz, cast: [lola, ...MUL.map(m => m[0])], ver: [PAS[3].g], entrar() { botas(true, ...MUL.map(m => m[0])); },
  on(t) { put(lola, ZL.x, ZL.z, 0.3); caraA(lola, 'risa'); lola.pose({ ...idle(t), ...saltos(t, [F[19].start + 0.5, F[19].start + 1.15], { H: 0.3 }) });
    MUL.forEach(([c, ch], i) => { const x = ch.g.position.x, z = ch.g.position.z; put(c, x, z, hacia({ x, z }, { x: -1, z: 9 }) * 0.6); caraA(c, i % 2 ? 'risa' : 'feliz');
      const h0 = F[19].start + 0.2 + 0.17 * i; c.pose({ ...idle(t, i), ...saltos(t, [h0, h0 + 0.62, h0 + 1.24], { H: 0.22 }) }); }); },
  post(t) { PAS[3].abrir(0.4).enMano(vec[7], 'L', { inclina: [0, 0.8] }); },
  cam: [{ pos: [-1.0, 2.4, 7.4], look: [-1.3, 0.75, 0.6], fov: 46 }, { pos: [-1.2, 2.1, 6.6], look: [-1.3, 0.75, 0.6], fov: 46 }] });
MUL.forEach(([c, ch], i) => { const h0 = F[19].start + 0.2 + 0.17 * i; [h0, h0 + 0.62, h0 + 1.24].forEach(g => chapoteo(g, ch.g.position.x, 0, ch.g.position.z, { fuerza: 0.8, n: 14, charcoC: ch, hasta: fin(19), vol: 0.12 })); });
[F[19].start + 0.5, F[19].start + 1.15].forEach(g => chapoteo(g, ZL.x, 0, ZL.z, { fuerza: 1, charcoC: PZ1, hasta: fin(19), n: 30, vol: 0.35 }));

// 20 · "El panadero repartía el pan con botas."  (la canasta en la cabeza, salta de charco en charco por la calle)
const T20 = [F[20].start + 0.55, F[20].start + 1.25, F[20].start + 1.95];
plano({ t: F[20].start, set: cal, cast: [pan], ver: [canasta], entrar() { botas(true, pan); },
  on(t) { const x = lerp(CC[1].g.position.x, CC[3].g.position.x, lin(t, T20[0], T20[2])); put(pan, x, 0.3, PI / 2 * 0.65); caraA(pan, 'risa');
    pan.pose({ ...idle(t), ...saltos(t, T20, { H: 0.25, brazos: 0 }), armL: [-2.9, 0, 0.32], armR: [-2.9, 0, -0.32] }); },
  post() { pan.headTop(_a); canasta.position.set(_a.x, _a.y + 0.04, _a.z); canasta.rotation.set(0, pan.root.rotation.y, 0); },
  cam: [{ pos: [1.6, 0.5, 3.6], look: [1.6, 0.9, 0.0], fov: 46 }, { pos: [2.2, 0.55, 3.5], look: [2.2, 0.9, 0.0], fov: 46 }] });
T20.forEach((g, i) => chapoteo(g, lerp(CC[1].g.position.x, CC[3].g.position.x, i / 2), 0, 0.3, { fuerza: 1, charcoC: CC[1 + i], hasta: fin(20), n: 30, vol: 0.45 }));

// 21 · "Mi abuela salió del bingo a saltar."  (sale por la puerta del bingo con el cartón y cae en el charco)
const BP = FB(fb.anchors.puerta), T21 = F[21].start + 1.15;
plano({ t: F[21].start, set: cal, cast: [abu], ver: [fb.group, carton], entrar() { botas(true, abu); },
  on(t) { const s = t - F[21].start, z = lerp(BP.z, CC[0].g.position.z - 0.05, sm(t, F[21].start + 0.05, T21 - 0.45)); put(abu, lerp(BP.x, CC[0].g.position.x, sm(t, F[21].start + 0.05, T21 - 0.45)), z, 0.25); caraA(abu, 'risa');
    const sa = salto(t, T21, { H: 0.28, air: 0.4, pre: 0.12 });
    abu.pose(sa ? { ...sa, armR: [-2.6, 0, -0.3] } : { ...ANIM.step(abu, z * 1.0, { swing: 0.5 }), armR: [-2.4, 0, -0.3], head: [0.05, 0, 0] }); },
  post() { abu.hand('R', _a); carton.position.set(_a.x, _a.y + 0.1, _a.z); carton.rotation.set(0, 0.25, 0.1); },
  cam: [{ pos: [-1.4, 1.05, 3.4], look: [-2.75, 1.05, -0.8], fov: 44 }, { pos: [-1.55, 1.0, 3.1], look: [-2.8, 0.95, -0.6], fov: 44 }] });
chapoteo(T21, CC[0].g.position.x, 0, CC[0].g.position.z, { fuerza: 1.4, charcoC: CC[0], hasta: fin(21), n: 50, vol: 0.6 });
sfx(F[21].start + 0.2, 'whoosh', 0.3);

// 22 · "El cartero iba de charco en charco."  (con la bolsa y las cartas en alto)
const T22 = [F[22].start + 0.42, F[22].start + 0.98, F[22].start + 1.54];
const CX = [CC[2], CC[3], CC[4]].map(c => c.g.position.x);
plano({ t: F[22].start, set: cal, cast: [cart], ver: [cartas], entrar() { botas(true, cart); },
  on(t) { let x = CX[0] - 0.6 * (1 - lin(t, F[22].start, T22[0]));
    for (let i = 1; i < 3; i++) x = t > T22[i - 1] ? lerp(CX[i - 1], CX[i], lin(t, T22[i - 1] + 0.12, T22[i])) : x;
    put(cart, x, 0.3, PI / 2 * 0.7); caraA(cart, 'feliz'); cart.pose({ ...idle(t), ...saltos(t, T22, { H: 0.22, air: 0.38 }), armR: [-2.7, 0, -0.25] }); },
  post() { cart.hand('R', _a); cartas.position.set(_a.x, _a.y + 0.09, _a.z); cartas.rotation.set(0, PI / 2 * 0.7, 0); },
  cam: [{ pos: [CX[0] + 0.1, 0.75, 3.0], look: [CX[0] + 0.1, 0.75, 0.2], fov: 46 }, { pos: [CX[2] - 0.5, 0.75, 3.0], look: [CX[2] - 0.5, 0.75, 0.2], fov: 46 }], zoom: 1.1 });
T22.forEach((g, i) => chapoteo(g, CX[i], 0, 0.3, { fuerza: 0.9, charcoC: [CC[2], CC[3], CC[4]][i], hasta: fin(22), n: 26, vol: 0.4 }));

// 23 · "Los chicos jugaban al fútbol en el barro."  (picadito en el pasto de la plaza: patada, barro y pelota al arco)
const T_PAT = F[23].start + 0.7;
plano({ t: F[23].start, set: plz, cast: nen, ver: [arco, pelota], entrar() { botas(true, ...nen); },
  on(t) { const s = t - T_PAT;
    const P = [[-0.9, 10.0, 0.2], [0.8, 10.6, -0.5], [-0.1, 11.6, PI]];
    nen.forEach((c, i) => { const [x, z, y] = P[i]; caraA(c, i === 2 ? 'sorprendida' : 'risa');
      if (i === 0) { put(c, x + 0.4 * lin(t, F[23].start, T_PAT), z + 0.5 * lin(t, F[23].start, T_PAT), 0.6); c.pose(s < 0 ? { ...ANIM.step(c, 0.65 * (t - F[23].start), { swing: 0.7, run: true }) } : idle(t, 0, { legR: [-1.2 * bell(s, -0.05, 0.3), 0, 0], armL: [-0.6, 0, 0.5], armR: [0.4, 0, -0.4] })); }
      else if (i === 1) { put(c, x, z, -0.4); c.pose({ ...idle(t, 2), ...ANIM.cheer(t, 1) }); }
      else { put(c, x - 0.6 * sm(s, 0.05, 0.4), z, y); c.pose(idle(t, 3, { armL: [0, 0, 1.6 * sm(s, 0, 0.3)], armR: [0, 0, -1.6 * sm(s, 0, 0.3)], y: 0.05 * bell(s, 0.1, 0.5) })); } }); },
  post(t) { const s = t - T_PAT, c = nen[0]; c.parts.footR.getWorldPosition(_a);
    if (s < 0) pelota.position.set(_a.x + 0.12, 0.11, _a.z + 0.15 + 0.05); else { const q = Math.min(s, 0.7); pelota.position.set(_a.x + 0.12 + 0.6 * q, 0.11 + 1.8 * q - 2.2 * q * q, _a.z + 0.2 + 2.0 * q); }
    pelota.rotation.set(t * 9, t * 4, 0); },
  cam: [{ pos: [1.6, 0.95, 7.6], look: [-0.1, 0.55, 10.8], fov: 44 }, { pos: [1.4, 0.9, 7.95], look: [-0.1, 0.55, 10.9], fov: 44 }] });
barroSp.lanzar(T_PAT, [-0.5, 0.01, 10.5], { fuerza: 1.4, n: 60, hasta: fin(23), r: 0.2 }); BAR[0].onda(T_PAT, -0.5, 10.4);
sfx(T_PAT, 'thud', 0.5); sfx(T_PAT + 0.02, 'splash', 0.5);

// 24 · "Hasta los perros tenían botitas."  (tres perros con botitas saltan al charco y mueven la cola)
const DX = { x: PZd.g.position.x, z: PZd.g.position.z }, T24 = [F[24].start + 0.55, F[24].start + 0.75, F[24].start + 0.95];
plano({ t: F[24].start, set: plz, cast: [],
  ver: PERROS.map(p => p.g), sin: [],
  on(t) { PERROS.forEach((p, i) => { const x = DX.x - 0.55 + 0.55 * i, z = DX.z + 0.15 * (i % 2); p.g.position.set(x, 0, z); p.g.rotation.y = 0.2 - 0.2 * i;
    const s = t - T24[i], h = s < -0.35 || s > 0 ? 0 : 0.25 * 4 * ((s + 0.35) / 0.35) * (1 - (s + 0.35) / 0.35); p.anim(t, { wag: 1, salto: h, mira: [0.25, 0], ladra: s > 0 && s < 0.4 ? 1 : 0 }); }); },
  cam: [{ pos: [DX.x + 0.2, 0.5, DX.z + 2.4], look: [DX.x, 0.28, DX.z], fov: 44 }, { pos: [DX.x + 0.15, 0.48, DX.z + 2.2], look: [DX.x, 0.28, DX.z], fov: 44 }] });
T24.forEach((g, i) => chapoteo(g, DX.x - 0.55 + 0.55 * i, 0, DX.z + 0.15 * (i % 2), { fuerza: 0.6, charcoC: PZd, hasta: fin(24), n: 18, vol: 0.3 }));

// 25 · "Un domingo, dejó de llover."  (Lola en su charco; la lluvia afloja hasta parar; mira el cielo con la palma arriba)
plano({ t: F[25].start, set: cua, cast: [lola], reflejo: true, lluvia: (t, kk) => 1 - sm(kk, 0.15, 0.75),
  on(t, u, kk) { clCua.mix(1 - sm(kk, 0.35, 1)); P1.llueve = 1 - sm(kk, 0.15, 0.75); put(lola, LZ.x, LZ.z, 0.1, ASF); caraA(lola, kk < 0.4 ? 'feliz' : 'sorprendida');
    lola.pose(idle(t, 0, { armR: [-1.2 * sm(kk, 0.3, 0.6), 0, -0.3], head: [-0.35 * sm(kk, 0.3, 0.7), 0, 0] })); },
  cam: [{ pos: [LZ.x + 0.2, 0.5, LZ.z + 1.95], look: [LZ.x, 0.78, LZ.z], fov: 38 }, { pos: [LZ.x + 0.18, 0.42, LZ.z + 1.7], look: [LZ.x, 0.9, LZ.z], fov: 38 }] });

// 26 · "Salió el sol."  (sol fuerte: el charco se seca y Lola se queda mirando, triste)
plano({ t: F[26].start, set: cua, cast: [lola], clima: 0, lluvia: 0, seco: 0.45, ver: [sol],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0.1, ASF); caraA(lola, 'triste'); lola.pose(idle(t, 0, { head: [0.25, 0, 0], armL: [0.05, 0, 0.05], armR: [-0.05, 0, -0.05] })); P1b.secar(1 - 0.55 * kk); },
  post() { camera.updateMatrixWorld(); const e = camera.matrixWorld.elements; camera.getWorldDirection(_d); sol.position.copy(camera.position).addScaledVector(_d, 16).add(_b.set(e[0], e[1], e[2]).multiplyScalar(2.2)).add(_a.set(e[4], e[5], e[6]).multiplyScalar(4.6)); sol.lookAt(camera.position); },
  cam: [{ pos: [LZ.x + 0.75, 0.3, LZ.z + 1.5], look: [LZ.x - 0.05, 1.05, LZ.z - 0.6], fov: 46 }, { pos: [LZ.x + 0.68, 0.28, LZ.z + 1.38], look: [LZ.x - 0.05, 1.1, LZ.z - 0.6], fov: 46 }], zoom: 1.15 });
sfx(F[26].start, 'riser', 0.3);

// --- el final: en la puerta de Lola, con sol ---
const LP = { x: 2.4, z: -0.72 };
const GENTE = [[alc, 1.15, 0.45], [pan, 1.9, 0.6], [abu, 3.05, 0.5], [cart, 3.8, 0.4], [nen[0], 1.55, 1.0], [nen[1], 3.3, 1.0], [vec[1], 4.15, 1.1], [pil[0], 4.6, 0.6]];
const MIRA_L = { x: LP.x, z: LP.z };
const gente = (t, f, { cara = 'neutral', head = [0, 0, 0], camina = null } = {}) => GENTE.forEach(([c, x, z], i) => {
  let px = x, w = null; if (camina) { const dir = x < LP.x ? -1 : 1, d0 = 1.6 + 0.3 * i; w = ANIM.walkStop(c, t, camina + 0.08 * i, d0, { vel: 1.3, swing: 0.5, freno: 0.35 }); px = x + dir * (d0 - w.dist); }
  put(c, px, z, hacia({ x: px, z }, MIRA_L)); caraA(c, typeof cara === 'function' ? cara(i) : cara);
  c.pose(w && !w.done ? { ...w.pose, head: [0.1, 0, 0] } : idle(t, i * 1.1, { head: typeof head === 'function' ? head(i) : head, ...(f ? f(i) : {}) })); });
const PERF = (t, o = {}) => PERROS.forEach((p, i) => { const x = 0.85 + 1.55 * i, z = 1.12; p.g.position.set(x, 0, z); p.g.rotation.y = hacia({ x, z }, MIRA_L); p.anim(t, { sit: 1, wag: 0.5, ...o }); });
const lolaPuerta = (t, extra = {}) => { put(lola, LP.x, LP.z, 0.05); lola.pose(idle(t, 0, extra)); };

// 27 · "Todos vinieron a mi casa."
plano({ t: F[27].start, set: cua, cast: [lola, ...GENTE.map(g => g[0])], clima: 0, lluvia: 0, seco: 0.45, ver: PERROS.map(p => p.g), entrar() { botas(true, ...GENTE.map(g => g[0])); },
  on(t) { gente(t, null, { cara: 'neutral', camina: F[27].start - 0.5 }); PERF(t); lolaPuerta(t, { head: [0.15, 0, 0] }); caraA(lola, 'triste'); },
  cam: [{ pos: [2.5, 1.55, 5.0], look: [2.5, 0.75, 0.2], fov: 44 }, { pos: [2.5, 1.48, 4.6], look: [2.5, 0.75, 0.2], fov: 44 }], zoom: 1.05 });
for (let n = 0; n < 6; n++) sfx(F[27].start + 0.05 + n * 0.2, 'step', 0.35);

// 28 · "Con las botas puestas."  (a ras del piso: fila de botas de colores, y las botitas de los perros)
plano({ t: F[28].start, set: cua, cast: [...GENTE.map(g => g[0])], clima: 0, lluvia: 0, seco: 0.45, ver: PERROS.map(p => p.g),
  on(t) { gente(t, i => ({ legL: [0, 0, 0.06 * Math.max(0, sin(t * 7 + i))] })); PERF(t); },
  cam: [{ pos: [1.95, 0.2, 3.5], look: [1.95, 0.24, 0.6], fov: 48 }, { pos: [2.85, 0.2, 3.5], look: [2.85, 0.24, 0.6], fov: 48 }], zoom: 1 });
for (let n = 0; n < 3; n++) sfx(F[28].start + 0.1 + n * 0.3, 'tap', 0.35);

// 29 · "Miraron el cielo."  (desde arriba: todas las caras para arriba)
plano({ t: F[29].start, set: cua, cast: [lola, ...GENTE.map(g => g[0])], clima: 0, lluvia: 0, seco: 0.45, ver: PERROS.map(p => p.g),
  on(t) { gente(t, null, { cara: 'aburrida', head: i => [-0.55, 0.05 * sin(t + i), 0] }); PERF(t, { mira: [0.6, 0] }); lolaPuerta(t, { head: [-0.5, 0, 0] }); caraA(lola, 'aburrida'); },
  cam: [{ pos: [2.6, 4.2, 2.6], look: [2.5, 0.6, 0.6], fov: 46 }, { pos: [2.6, 4.0, 2.35], look: [2.5, 0.6, 0.6], fov: 46 }] });

// 30 · "Me miraron a mí."  (todos giran la cabeza hacia Lola, en la puerta)
plano({ t: F[30].start, set: cua, cast: [lola, ...GENTE.map(g => g[0])], clima: 0, lluvia: 0, seco: 0.45, ver: PERROS.map(p => p.g),
  on(t, u) { gente(t, null, { cara: 'neutral', head: [0.1, 0, 0] }); PERF(t, { mira: [0.2, 0] }); lolaPuerta(t, { head: [0.05, 0, 0] }); caraA(lola, u > 0.3 ? 'sorprendida' : 'neutral'); },
  cam: [{ pos: [LP.x + 0.08, 1.45, LP.z + 2.6], look: [LP.x, 0.8, LP.z], fov: 38 }, { pos: [LP.x + 0.06, 1.38, LP.z + 2.25], look: [LP.x, 0.82, LP.z], fov: 38 }], zoom: 1 });
sfx(F[30].start, 'whoosh', 0.3);

// 31 · "Nadie dijo nada."  (de costado: todos quietos; un perro ladea la cabeza)
plano({ t: F[31].start, set: cua, cast: [lola, ...GENTE.map(g => g[0])], clima: 0, lluvia: 0, seco: 0.45, ver: PERROS.map(p => p.g),
  on(t) { gente(t, null, { cara: 'neutral' }); PERF(t, { tilt: 0.3 * sin(t * 2) }); lolaPuerta(t); caraA(lola, 'aburrida'); },
  cam: [{ pos: [4.3, 3.1, 3.6], look: [2.35, 0.55, -0.2], fov: 44 }, { pos: [4.2, 3.05, 3.45], look: [2.35, 0.55, -0.2], fov: 44 }], zoom: 1 });

// 32 · "Así que abrí la manguera."  (agarra la manguera de al lado de la puerta y le guiña a cámara)
const T_MAN = E.palabra(32, 'manguera', 'hose');
const LH = { x: 2.4, z: -0.55 };
plano({ t: F[32].start, set: cua, cast: [lola], clima: 0, lluvia: 0, seco: 0.45, ver: [reel, manguera.grupo, pico],
  on(t, u, kk) { put(lola, LH.x, LH.z, 0.45); caraA(lola, kk > 0.45 ? 'guino' : 'picara'); const a = sm(kk, 0.05, 0.4);
    lola.pose(idle(t, 0, { armR: [-1.25 * a - 0.2, 0, -0.15], head: [0, 0, 0.1 * sm(kk, 0.45, 0.7)] })); },
  post(t) { lola.hand('R', _a); pico.position.copy(_a); pico.rotation.set(-0.6, lola.root.rotation.y, 0); manguera.tensar(V(1.05, 0.5, -1.26), _a.clone(), 0.18); },
  cam: [{ pos: [3.55, 0.95, 0.4], look: [2.4, 0.82, -0.55], fov: 38 }, { pos: [3.45, 0.94, 0.3], look: [2.4, 0.84, -0.55], fov: 38 }], zoom: 1.05 });
sp.chorro(T_MAN, T_MAN + 0.12, [LH.x + 0.2, 0.75, LH.z + 0.3], [0.6, 0.5, 0.7], { rate: 60, vel: 2, abre: 0.06, dur: 0.6, hasta: fin(32), piso: 0 });
sfx(T_MAN, 'hiss', 0.5);

// 33 · "Huss. Huss. Huss."  (el remate: chorro para arriba, llueve sobre todos y saltan al charco; arcoíris)
{ const Gs = husses(NF - 1), j0 = Math.max(F[NF - 1].start, Gs[0] - 0.3), abre = x => x + (x < 2.4 ? -0.45 : 0.45);
  const ARR = [LH.x + 0.4, 2.2, 1.2];                                       // donde cae la "lluvia" de la manguera
  const { ini } = trioHuss(NF - 1, { set: cua, clima: 0, seco: 0.45, porGolpe: j => ({ zoom: j === 1 ? undefined : 1 }), lluvia: (t) => 0.55 * sm(t, Gs[0] + 0.25, Gs[0] + 0.7), cast: [lola, ...GENTE.map(g => g[0])], ver: [reel, manguera.grupo, pico, arc.g, ...PERROS.map(p => p.g)] }, [
    [{ pos: [3.05, 0.5, 0.85], look: [2.3, 1.15, -0.55], fov: 46 }, { pos: [3.02, 0.48, 0.8], look: [2.3, 1.25, -0.55], fov: 46 }],
    [{ pos: [2.45, 1.7, 4.6], look: [2.4, 1.0, 0.4], fov: 42 }, { pos: [2.45, 1.65, 4.35], look: [2.4, 1.0, 0.4], fov: 42 }],
    [{ pos: [2.4, 1.0, 4.1], look: [2.4, 1.1, -0.45], fov: 44 }, { pos: [2.4, 1.15, 4.6], look: [2.4, 1.12, -0.45], fov: 44, ease: true }],   // remate: Lola más grande (antes quedaba chica)
  ], (t, j) => { put(lola, LH.x, LH.z, 0.15); caraA(lola, t > Gs[1] ? 'risa' : 'picara'); lola.pose(idle(t, 0, { armR: [-2.5, 0, -0.2], head: [-0.2, 0, 0] }));
      GENTE.forEach(([c, x0, z], i) => { const x = abre(x0); put(c, x, z + 0.3, hacia({ x, z }, { x: 2.4, z: 6 }) * 0.5); caraA(c, t > Gs[1] ? 'risa' : 'sorprendida');
        const h = Gs.map((g, q) => g + 0.04 * ((i * 3 + q) % 4)); c.pose({ ...idle(t, i), ...(t > Gs[0] ? saltos(t, h.slice(1), { H: 0.25 }) : { head: [-0.35, 0, 0] }), ...(t > Gs[2] + 0.4 ? ANIM.cheer(t, i) : {}) }); });
      PERF(t, { sit: 0, wag: 1, salto: Math.max(0, 0.15 * sin((t - Gs[1]) * 9)) * (t > Gs[1] ? 1 : 0) }); },
  (t, j) => { lola.hand('R', _a); pico.position.copy(_a); pico.rotation.set(-1.6, 0, 0); manguera.tensar(V(1.05, 0.5, -1.26), _a.clone(), 0.2); arc.g.position.set(2.4, 0.15, -0.9); arc.mostrar(sm(t, Gs[2] - 0.1, Gs[2] + 0.5)); },
  { amp: 0.04 });
  sp.chorro(Gs[0] - 0.05, fin(NF - 1), [LH.x - 0.1, 1.0, LH.z + 0.15], [0.0, 1, 0.3], { rate: 90, vel: 5.4, abre: 0.22, dur: 1.8, hasta: fin(NF - 1), piso: 0, s: 0.022 });
  Gs.forEach((g, j) => { sfx(g, 'splash', 0.6 + 0.1 * j); if (j) GENTE.forEach(([c, x0, z], i) => { const x = abre(x0); if (i % 2 === j % 2) sp.lanzar(g + 0.04 * ((i * 3 + j) % 4), [x, 0.01, z + 0.3], { fuerza: 0.7, n: 10, hasta: hastaDe(ini, j, NF - 1), corona: false }); }); });
 }

E.iniciar();
