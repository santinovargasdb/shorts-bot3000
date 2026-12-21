// inthistown #6 — "En este pueblo todos hacen lo mismo… menos yo." (ES y EN: la misma escena)
// CORREGIDO 21-dic (parte 16): promesa "y hoy voy a averiguar quién lo decide" en la frase 2, Lola en el cuadro 0, "así que fui a preguntar".
// Lola nota el patrón (lunes pan, martes celular, miércoles perro), investiga: el panadero se traba, la alcaldesa se repite,
// todo dura un minuto con la misma canción; llega al borde del pueblo (cartón y vacío), descubre el subtítulo… y a los que miran.
// Un plano por frase (los "huss huss huss" son tres mini-planos). Todo sale de los tiempos de la voz.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { calle, plaza, panaderia, despacho, prepararRender, bordePueblo } from '/lib/pueblo.js';
import { crearEpisodio, PI, V, clamp, lerp, sm, lin, bell, hacia, faseRitmo, faseGolpes, aire, poseSaltar, sogaDe, celular, enManoCel, perro, correaDe,
  sombreroDe, puestoEn, globo, sobre, globoPop, libretaDe, poseLibreta, poseTapar, textoMundo, hud, notaMusical, relojMundo, enPantalla, dedoPantalla, velo } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const TX = { es: { pan: 'PANADERÍA', alc: 'ALCALDESA', kiosco: 'KIOSCO', dias: ['LUNES', 'MARTES', 'MIÉRCOLES'] },
             en: { pan: 'BAKERY', alc: 'MAYOR', kiosco: 'KIOSK', dias: ['MONDAY', 'TUESDAY', 'WEDNESDAY'] } }[lang];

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
const W = k.timing.words, FIN = W[W.length - 1].end;            // fin de la última palabra: ahí corta a negro

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const calleA = E.set(calle(scene, { seed: 3 }));
const calleB = E.set(calle(scene, { seed: 1 }));
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const des = E.set(despacho(scene, { cartel: TX.alc }));
const bor = E.set(bordePueblo(scene, {}));
const LZ = { x: -3.4, z: 2.4 };                       // el rincón de Lola en la plaza

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const somb = sombreroDe(alc, 0x3a2a55); alc.parts.head.add(somb); somb.position.y = alc.dims.hH * 0.945;
const pana = E.actor(makeBlocky(LOOKS.panadero));
const vec = [1, 2, 3, 5, 6, 8, 9, 11, 12].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));

// ------------------------------------------------ utilería ------------------------------------------------
const sL = sogaDe(lola, { color: 0xff5a7a }); E.prop(sL.grupo);
// lunes: bolsas con pan en el pecho de los vecinos (como en itt_pan)
const PANC = [0xd9a05b, 0xc98a45, 0xe3b877, 0xb87a3d];
const baguette = (c = 0xd9a05b, l = 0.5) => { const g = G(); g.add(rbox(0.075, l, 0.075, c, { r: 0.034 })); for (let i = -1; i <= 1; i++) g.add(rbox(0.05, 0.02, 0.08, 0xf6ddb0, { y: i * l * 0.25, rz: 0.5, shadow: false })); return g; };
const bags = vec.slice(0, 5).map((c, i) => { const D = c.dims, b = G(); b.position.set(i % 2 ? 0.05 : -0.05, D.tor * 0.42, D.dep / 2 + 0.085); b.rotation.x = 0.12;
  b.add(rbox(0.27, 0.34, 0.15, 0xe8c9a0, { r: 0.03 })); b.add(rbox(0.27, 0.05, 0.155, 0xd9b584, { y: 0.15, r: 0.02 }));
  for (let j = 0; j < 3; j++) { const q = baguette(PANC[(i + j) % 4], 0.5 - j * 0.05); q.position.set(-0.08 + j * 0.08, 0.3 - j * 0.02, 0.01 * (j % 2)); q.rotation.z = (j - 1) * 0.22 + 0.05; b.add(q); }
  c.parts.torso.add(b); b.visible = false; return b; });
const verPanes = on => { for (const b of bags) b.visible = on; };
// martes: celulares
const cels = Array.from({ length: 5 }, (_, i) => E.prop(celular({ pantalla: [0x9fd8ff, 0x7dffd8, 0xffd0e6, 0xd8ccff, 0xfff1a8][i], color: [0x2b2f3a, 0xf4f4f4, 0xff5a7a, 0x3a3f8f, 0x6fc35a][i] })));
// miércoles: perros con correa
const PERROS = [
  perro({ s: 1.5, color: 0xe0a64a, panza: 0xf6d9a0, orejas: 'caidas', collar: 0x3fa7d6, k: 0.3 }),
  perro({ s: 0.95, largo: 1.75, pata: 0.5, color: 0x8a4a22, hocico: 0xa8642f, orejas: 'caidas', collar: 0xffd23a, k: 1.1 }),
  perro({ s: 0.75, color: 0xf4f1ea, orejas: 'paradas', cola: 'corta', mono: 0x3fa7d6, collar: 0x3fa7d6, k: 3.7 }),
  perro({ s: 1.4, color: 0x34343e, hocico: 0x6b5a4a, orejas: 'paradas', collar: 0xffd23a, k: 4.4 }),
];
PERROS.forEach(p => E.prop(p.g));
const correas = [0x3fa7d6, 0xffd23a, 0x3fa7d6, 0xffd23a].map(c => { const o = correaDe(c); E.prop(o.grupo); return o; });
// globos, libretas, reloj, notas, signos, dedo, velo, cartel del día
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const lbLola = libretaDe({ color: 0xff8a1f, palitos: 13, s: 1.6 }); E.prop(lbLola.grupo);
const COLL = [0x3fa7d6, 0xe63946, 0x6fc35a];
const LB = COLL.map(c => { const l = libretaDe({ color: c, s: 1.5 }); E.prop(l.grupo); return l; });
const reloj = E.prop(relojMundo('0:60', { w: 0.62 }));
const NOTAS = [0xffd23a, 0xff5a7a, 0x5fb0f0, 0xb96bff, 0x6fc35a].map(c => E.prop(notaMusical({ color: c, s: 1.1 })));
const pregs = [0, 1, 2, 3, 4, 5].map(() => E.prop(textoMundo('?', { color: '#ffffff', alto: 0.22 })));
const dedo = E.prop(dedoPantalla({ opacidad: 0.6 }));
const vel = E.prop(velo());
const dia = E.prop(hud(TX.dias[0], { alto: 0.075, aspecto: 3.2 }));

// ------------------------------------------------ ayudantes ------------------------------------------------
/** v4: la cabeza es más alta; en los planos cercanos (cámara a menos de 1,9 m de lo que mira) se abre un poco el fov para no cortarla. */
const abrir = c => { const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]); return d < 1.9 && c.fov ? { ...c, fov: c.fov * (1 + 0.14 * clamp((1.9 - d) / 0.6, 0.4, 1)) } : c; };
const plano = d => { if (Array.isArray(d.cam)) d.cam = d.cam.map(c => (c && c.pos && c.look ? abrir(c) : c));
  const on = d.on, ent = d.entrar;
  d.entrar = () => { verPanes(!!d.panes); for (const f of bor.fachadas) f.rotation.x = 0; if (ent) ent(); };
  d.on = (t, u, kk, dd) => { if (on) on.call(d, t, u, kk, dd); };
  return E.plano(d); };
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
/** Tres mini-planos para un "huss huss huss". on(t, j, u, kk) / post(t, j). */
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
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
const grita = (t, t0, d = 0.32) => t >= t0 && t < t0 + d;
const diaEn = (j, py = 0.8) => () => { dia.texto(TX.dias[j]); dia.poner(camera, 0, py); };
const libretaLola = (t, escribe = 1, extra = {}) => lola.pose({ ...lolaIdle(t), ...poseLibreta(t, escribe, { mira: 0.38 }), ...extra });
/** Notas que flotan alrededor de un punto (orbitan, suben y bajan, de frente a cámara). */
const notasEn = (t, cx, cy, cz, { r = 0.55, desde = -Infinity, n = 5 } = {}) => NOTAS.forEach((m, i) => {
  if (i >= n) { m.visible = false; return; }
  const a = t * 0.9 + i * 2 * PI / n, s = EASE.back(lin(t, desde + i * 0.08, desde + 0.25 + i * 0.08));
  m.position.set(cx + r * cos(a), cy + 0.12 * sin(t * 2.3 + i * 1.7) + 0.08 * i - 0.12, cz + r * 0.3 * sin(a)); m.quaternion.copy(camera.quaternion); m.rotateZ(0.25 * sin(t * 3 + i));
  m.scale.setScalar(Math.max(0.001, s)); m.visible = s > 0.001; });

// ================================================ PLANOS ================================================
// 0a · "En este pueblo todos hacen lo mismo…"  (la calle: cinco vecinos caminan al mismo paso y saludan a la vez, como copiados)
const T_MENOS = E.palabra(0, 'menos', 'except') - 0.02;
const T_SYNC = Math.min(1.35, T_MENOS - 1.0);
const W0 = [[vec[0], -1.0, 0.35], [vec[1], -2.0, -0.2], [vec[2], -3.0, 0.4], [vec[3], -4.0, -0.15], [vec[4], -0.05, -0.35]];
// 21-dic: cuadro 0 = Lola adelante, aburrida y de brazos cruzados, mientras atrás los cinco pasan copiados
const L0 = { x: 0.05, z: 2.15 };
// corte seco en "todos": misma acción, otra cámara (fórmula de los primeros 4 s: cortes en palabras)
const T_TODOS = E.palabra(0, 'todos', 'everybody') - 0.03;
const on0 = t => { put(lola, L0.x, L0.z, 0.59); lola.setFace(t > T_SYNC ? 'picara' : 'aburrida');
    lola.pose({ ...ANIM.crossArms(t), head: [0.06, -0.55 * sm(t, 0.3, 0.9) + 0.55 * sm(t, T_SYNC, T_SYNC + 0.3), 0.1], eyes: [t > T_SYNC ? 0 : -0.8, 0] });
    const w = 1.35 * t; W0.forEach(([c, x0, z]) => { put(c, x0 + w * c.stride(0.42), z, PI / 2);
    const s = sm(t, T_SYNC, T_SYNC + 0.25); c.setFace(t > T_SYNC ? 'feliz' : 'neutral');
    c.pose({ walk: w, swing: 0.42, head: [0.04, -0.75 * s, 0], ...(t > T_SYNC ? { armR: ANIM.wave(t, 0).armR } : {}) }); }); };
plano({ t: 0, set: calleA, cast: [lola, ...W0.map(c => c[0])], on: on0,
  cam: [{ pos: [1.3, 1.55, 4.0], look: [-1.9, 0.9, 0.0], fov: 42 }, { pos: [1.55, 1.52, 3.85], look: [-1.4, 0.9, 0.0], fov: 42 }] });
plano({ t: T_TODOS, set: calleA, cast: [lola, ...W0.map(c => c[0])], on: on0,
  cam: [{ pos: [4.6, 1.3, 1.7], look: [-1.5, 0.95, 0.0], fov: 40 }, { pos: [4.3, 1.28, 1.55], look: [-1.5, 0.95, 0.0], fov: 40 }] });
sfx(0.05, 'tap', 0.4); for (let n = 0; n < 6; n++) sfx(0.15 + n / 2.7, 'step', 0.3); sfx(T_SYNC, 'pop', 0.35);

// 0b · "…menos yo."  (Lola en la plaza, brazos cruzados, cara de pícara: mira a cámara)
plano({ t: T_MENOS, set: plz, cast: [lola],
  on(t, u) { put(lola, LZ.x, LZ.z, 0.1); lola.setFace(u > 0.35 ? 'picara' : 'neutral');
    lola.pose({ ...ANIM.crossArms(t), head: [0.04, -0.3 * (1 - sm(u, 0.05, 0.35)), 0.12 * sm(u, 0.25, 0.55)], hips: [0, 0, 0.05] }); },
  cam: [{ pos: [LZ.x + 0.3, 0.98, LZ.z + 2.35], look: [LZ.x, 0.72, LZ.z], fov: 36 }, { pos: [LZ.x + 0.22, 0.95, LZ.z + 2.05], look: [LZ.x, 0.73, LZ.z], fov: 36 }] });
sfx(T_MENOS, 'whoosh', 0.45);

// 1 · "Siempre. Todos los días."  (Lola, aburrida, encoge los hombros; atrás pasan tres vecinos al mismo paso)
const pasanSync = (t, t0, idx = [5, 6, 7], z = LZ.z - 2.6, x0 = LZ.x - 2.4) => idx.forEach((n, i) => { const c = vec[n], w = 1.3 * (t - t0 + 1.2); put(c, x0 - i * 0.95 + w * 0.5, z - 0.15 * i, PI / 2);
  c.setFace('neutral'); c.pose({ walk: w, swing: 0.4, head: [0.03, 0, 0] }); });
plano({ t: F[3].start, set: plz, cast: [lola, vec[5], vec[6], vec[7]],
  on(t, u, kk) { put(lola, LZ.x + 0.1, LZ.z, -0.1); lola.setFace(kk > 0.4 ? 'aburrida' : 'neutral');
    lola.pose({ ...ANIM.idle(t), ...(kk > 0.35 ? ANIM.shrug() : {}), head: [0.05, 0, 0.14 * sm(kk, 0.35, 0.6)] }); pasanSync(t, F[3].start); },
  cam: [{ pos: [LZ.x + 0.45, 1.05, LZ.z + 2.5], look: [LZ.x, 0.8, LZ.z - 0.6], fov: 42 }, { pos: [LZ.x + 0.35, 1.03, LZ.z + 2.2], look: [LZ.x, 0.8, LZ.z - 0.6], fov: 42 }] });
sfx(F[3].start + 0.05, 'whoosh', 0.3); sfx(F[3].start + 0.45 * (F[3].end - F[3].start), 'puff', 0.25);

// 2 · "El lunes, todos compraban pan…"  (la panadería de itt_pan: fila con bolsas de pan; cartel LUNES)
const fila5 = [[1.3, -0.02], [0.72, 0.5], [0.14, 1.0], [-0.44, 1.5], [-1.02, 2.0]];
plano({ t: F[4].start, set: pan, cast: [pana, ...vec.slice(0, 5)], ver: [dia], panes: true,
  on(t) { const a = pan.anchors.panadero; put(pana, a.x, a.z, -0.2); pana.setFace('feliz'); pana.pose({ ...ANIM.talk(t), armL: [-1.1 + 0.2 * sin(t * 5), 0, 0.1] });
    vec.slice(0, 5).forEach((c, i) => { const [x, z] = fila5[i]; put(c, x, z, PI - 0.85); c.setFace(i % 2 ? 'feliz' : 'neutral');
      c.pose({ ...ANIM.idle(t, i * 2), head: [0.03 * sin(t * 2 + i), 0, 0.05 * sin(t * 1.3 + i)], hips: [0, 0, 0.06 * sin(t * 1.6 + i * 2)] }); }); },
  post: diaEn(0, 0.42),
  zoom: 1, cam: [{ pos: [-0.4, 2.9, 7.0], look: [0.12, 0.75, 0.0], fov: 38 }, { pos: [-0.15, 2.7, 6.1], look: [0.17, 0.8, 0.0], fov: 38 }] });
sfx(F[4].start, 'whoosh', 0.35); sfx(F[4].start + 0.3, 'clang', 0.35);

// 3 · "El martes, todos miraban el celular."  (la calle de itt_celular: caminan mirando la pantalla; cartel MARTES)
const MIRA = [-1.3, 0, 0.24];
function conCel(c, t, kk = 0, o = {}) {
  const comp = sin(o.walk * 2 * PI - 0.4) * 0.42 * 0.85;
  return { walk: o.walk, swing: 0.42, armR: [MIRA[0] + comp + 0.03 * sin(t * 2 + kk), 0, MIRA[2]], armL: [0, 0, 0.05],
    head: [0.5 + 0.04 * sin(t * 1.7 + kk), 0.06 * sin(t * 0.6 + kk), 0.04 * sin(t * 0.9 + kk)], torso: [0.06, 0.03 * sin(t * 0.8 + kk), 0] };
}
const CAM3 = [[vec[0], -1.2, 0.55, 0], [vec[1], -2.6, -0.1, 1], [vec[2], -3.9, 0.45, 2], [vec[3], -5.3, -0.05, 3], [vec[4], -6.6, 0.5, 4]];
plano({ t: F[5].start, set: calleB, cast: CAM3.map(c => c[0]), ver: [...cels, dia],
  on(t, u) { CAM3.forEach(([c, x0, z, i]) => { const v = 0.82 + 0.07 * i, x = x0 + v * (u + 0.6); put(c, x, z, PI / 2 + 0.05 * sin(i * 2)); c.setFace(i === 2 ? 'aburrida' : i === 4 ? 'feliz' : 'neutral');
    c.pose(conCel(c, t, i, { walk: (x - x0) / c.stride(0.42) })); }); },
  post() { CAM3.forEach(([c, , , i]) => enManoCel(cels[i], c, 'R')); diaEn(1)(); },
  cam: [{ pos: [1.0, 1.4, 2.7], look: [-2.6, 0.95, 0.2], fov: 42 }, { pos: [1.3, 1.35, 2.5], look: [-1.7, 0.95, 0.2], fov: 42 }] });
sfx(F[5].start, 'whoosh', 0.35); sfx(F[5].start + 0.35, 'tap', 0.35);

// 4 · "El miércoles, todos tenían un perro."  (la calle de itt_perro: todos pasean perro; cartel MIÉRCOLES)
function pasea(c, p, x, z, yaw, dist, t, { lado = 0.5, adelante = 0.55, kk = 0, cara = 'feliz' } = {}) {
  const fx = sin(yaw), fz = cos(yaw), lx = cos(yaw), lz = -sin(yaw);
  put(c, x + fx * dist, z + fz * dist, yaw); c.setFace(cara);
  c.pose({ ...ANIM.step(c, dist, { swing: 0.42 }), armL: [-0.55, 0, 0.12], head: [0.12, 0.25 * sin(t * 0.7 + kk), 0] });
  p.g.position.set(x + fx * (dist + adelante) - lx * lado, 0, z + fz * (dist + adelante) - lz * lado); p.g.rotation.y = yaw; p.anim(t, { walk: dist / p.stride(0.5), wag: 0.8 });
}
const CAM4 = [[vec[5], -1.0, 0.25, 0], [vec[6], -2.6, -0.2, 1], [vec[7], -4.1, 0.3, 2], [vec[8], -5.6, -0.15, 3]];
plano({ t: F[6].start, set: calleA, cast: CAM4.map(c => c[0]), ver: [...PERROS.map(p => p.g), ...correas.map(c => c.grupo), dia],
  on(t, u) { CAM4.forEach(([c, x0, z, i]) => pasea(c, PERROS[i], x0, z, PI / 2 + 0.04 * sin(i * 2), (0.8 + 0.06 * i) * (u + 0.6), t, { kk: i, cara: i === 2 ? 'picara' : 'feliz', lado: -0.45 })); },
  post() { CAM4.forEach(([c, , , , ], i) => correas[i].tensar(c.hand('L', _a).clone(), PERROS[i].collar(_b).clone(), 0.1)); diaEn(2)(); },
  cam: [{ pos: [2.4, 1.0, 4.3], look: [-0.3, 0.45, 0.0], fov: 44 }, { pos: [2.9, 0.95, 4.1], look: [0.7, 0.45, 0.0], fov: 44 }] });
sfx(F[6].start, 'whoosh', 0.35); sfx(F[6].start + 0.3, 'pop', 0.3);

// 5 · "Yo hago otra cosa."  (Lola salta la soga en la plaza)
// 5b · PROMESA (21-dic): "Y hoy voy a averiguar quién lo decide."  (deja la soga, A CÁMARA, pícara; atrás pasan los copiados y los mira de reojo)
const T_HOY = E.palabra(1, 'hoy', 'today') - 0.12, T_DEC = E.palabra(1, 'decide', 'decides');
plano({ t: F[1].start, set: plz, cast: [lola], ver: [sL.grupo],
  on(t) { lola.setFace('risa'); lolaSalta(t, faseRitmo(t, 2.1), { h: 0.14 }); }, post(t) { sL.girar(faseRitmo(t, 2.1), { vel: 2.1 }); },
  cam: [{ pos: [LZ.x - 1.4, 1.05, LZ.z + 2.6], look: [LZ.x, 0.7, LZ.z], fov: 40 }, { pos: [LZ.x - 0.7, 0.98, LZ.z + 2.3], look: [LZ.x, 0.7, LZ.z], fov: 40 }] });
sfx(F[1].start, 'whoosh', 0.3); for (let n = 0; n < 2; n++) sfx(F[1].start + 0.24 + n / 2.1, 'thud', 0.22);
plano({ t: T_HOY, set: plz, cast: [lola, vec[5], vec[6], vec[7]],
  on(t) { put(lola, LZ.x, LZ.z, 0); const r = sm(t, T_DEC - 0.15, T_DEC + 0.15); lola.setFace('picara');
    lola.pose({ ...ANIM.crossArms(t), head: [0.06, 0.45 * r, 0.12 * (1 - r)], eyes: [0.9 * r, 0] }); pasanSync(t, T_HOY, [5, 6, 7], LZ.z - 2.4, LZ.x - 2.2); },
  cam: [{ pos: [LZ.x + 0.12, 1.02, LZ.z + 2.3], look: [LZ.x, 0.86, LZ.z - 0.4], fov: 40 }, { pos: [LZ.x + 0.08, 1.0, LZ.z + 1.95], look: [LZ.x, 0.88, LZ.z - 0.4], fov: 40 }] });
sfx(T_HOY, 'whoosh', 0.3); sfx(T_DEC, 'tap', 0.35);

// 6 · "¡Huss huss huss!"  (salta la soga: la soga pega en el piso en cada huss; un globo por golpe)
{ const Gs = husses(2), fase = t => faseGolpes(t, Gs, 2.2);
  trioHuss(2, { set: plz, cast: [lola], ver: [sL.grupo, gL[0]] }, [
    [{ pos: [LZ.x + 0.3, 0.9, LZ.z + 3.0], look: [LZ.x, 0.85, LZ.z], fov: 40 }, { pos: [LZ.x + 0.25, 0.9, LZ.z + 2.7], look: [LZ.x, 0.87, LZ.z], fov: 40 }],
    [{ pos: [LZ.x - 2.2, 0.35, LZ.z + 1.0], look: [LZ.x, 0.95, LZ.z], fov: 44 }, { pos: [LZ.x - 2.0, 0.35, LZ.z + 0.8], look: [LZ.x, 0.97, LZ.z], fov: 44 }],
    [{ pos: [LZ.x - 1.4, 2.0, LZ.z + 2.4], look: [LZ.x, 0.6, LZ.z], fov: 40 }, { pos: [LZ.x - 1.25, 1.9, LZ.z + 2.15], look: [LZ.x, 0.62, LZ.z], fov: 40 }],
  ], (t, j) => { const f = fase(t); lola.setFace(aire(f) > 0.3 ? 'grito' : 'risa'); lolaSalta(t, f, { h: 0.15 }); },
  (t, j) => { sL.girar(fase(t), { vel: 2.2 }); pop(gL[0], lola, t, Gs[j], Infinity, { sube: 0.1, lado: j === 1 ? -0.2 : 0.05, s: 1 + 0.1 * j }); });
  Gs.forEach(g => sfx(g, 'thud', 0.4)); }

// 7 · "Así que fui a preguntar." (21-dic)  (Lola mira de reojo a los copiados y sale caminando, decidida, a la derecha)
const T7W = F[7].start + 0.5 * (F[7].end - F[7].start);
plano({ t: F[7].start, set: plz, cast: [lola, vec[5], vec[6], vec[7]],
  on(t, u, kk) { lola.setFace(kk > 0.25 ? 'picara' : 'neutral');
    if (t < T7W) { put(lola, LZ.x, LZ.z, 0); lola.pose(lolaIdle(t, { head: [0.04, -0.35 * sm(kk, 0.1, 0.35), -0.12 * sm(kk, 0.1, 0.4)], eyes: [-0.8, 0], armL: [0, 0, 0.1], armR: [0, 0, -0.1] })); }
    else camina(lola, LZ.x, LZ.z, PI / 2, t, T7W, 0.45, {}, 1.0);
    pasanSync(t, F[7].start, [5, 6, 7], LZ.z - 2.4, LZ.x - 3.0); },
  cam: [{ pos: [LZ.x + 0.15, 0.98, LZ.z + 2.2], look: [LZ.x, 0.78, LZ.z - 0.3], fov: 40 }, { pos: [LZ.x + 0.55, 0.96, LZ.z + 2.0], look: [LZ.x + 0.45, 0.79, LZ.z - 0.3], fov: 40 }] });
sfx(F[7].start + 0.05, 'whoosh', 0.3); sfx(F[7].start + 0.5, 'tap', 0.25); for (let n = 0; n < 2; n++) sfx(T7W + 0.1 + n * 0.3, 'step', 0.3);

// 8 · "Le pregunté al panadero."  (Lola llega al mostrador; el panadero sonríe)
const MO = pan.anchors.mostrador, PM = puestoEn(pana, MO.y + 0.13), PX = MO.x + 0.2, PZ = MO.z - PM.z, LP = { x: PX + 0.1, z: MO.z + 0.62 };
const panaQuieto = (t, extra = {}) => { put(pana, PX, PZ, 0); pana.pose({ ...ANIM.idle(t), armL: [-0.6, 0, 0.1], armR: [-0.6, 0, -0.1], ...extra }); };
plano({ t: F[8].start, set: pan, cast: [pana, lola],
  on(t) { panaQuieto(t, { head: [0.1, 0, 0] }); pana.setFace('feliz'); camina(lola, LP.x + 1.2, LP.z, -PI / 2 - 0.0, t, F[8].start - 0.2, 1.2, {}, 1.3); lola.setFace('picara');
    if (lola.root.position.x <= LP.x + 0.01) lola.root.rotation.y = lerp(-PI / 2, PI, sm(t, F[8].end - 0.45, F[8].end - 0.1)); },
  cam: [{ pos: [PX - 0.9, 1.15, MO.z + 1.7], look: [PX + 0.5, 0.92, MO.z + 0.3], fov: 46 }, { pos: [PX - 0.8, 1.13, MO.z + 1.55], look: [PX + 0.45, 0.92, MO.z + 0.3], fov: 46 }] });
sfx(F[8].start, 'whoosh', 0.3); for (let n = 0; n < 3; n++) sfx(F[8].start + 0.1 + n * 0.3, 'step', 0.35);

// 9 · "¿Por qué hacen todos lo mismo?"  (Lola pregunta con las manos; por encima del hombro del panadero)
plano({ t: F[9].start, set: pan, cast: [pana, lola],
  on(t) { panaQuieto(t, { head: [0.25, 0, 0] }); pana.setFace('feliz'); put(lola, LP.x, LP.z, PI); lola.setFace(Math.floor(t * 7) % 2 ? 'hablando' : 'sorprendida');
    lola.pose(lolaIdle(t, { ...ANIM.talk(t, 1), head: [-0.15, 0, 0.08 * sin(t * 4)] })); },
  cam: [{ pos: [PX + 0.45, 1.62, PZ - 0.45], look: [LP.x, 0.8, LP.z], fov: 44 }, { pos: [PX + 0.4, 1.6, PZ - 0.32], look: [LP.x, 0.8, LP.z], fov: 44 }] });
sfx(F[9].start + 0.05, 'tap', 0.3);

// 10a · "Se quedó duro."  (el panadero se congela a mitad de gesto y tiembla: dos poses alternadas cada 2 cuadros)
// 10b · "Como trabado."   (sigue trabado; Lola le pasa la mano por delante de la cara)
const T_COMO = E.palabra(10, 'como', 'like') - 0.03;
const PA = { ...ANIM.talk(F[10].start), armR: [-1.65, 0, -0.35], armL: [-0.7, 0, 0.25], head: [-0.05, 0.25, 0.1] };
const PB = { ...PA, armR: [-1.52, 0, -0.42], armL: [-0.62, 0, 0.32], head: [0.03, 0.18, 0.16], lean: 0.04 };
const trabado = t => { const n = Math.round(t * 30), b = Math.floor(n / 2) % 2; put(pana, PX + (b ? 0.018 : -0.012), PZ, 0); pana.setFace(b ? 'feliz' : 'hablando'); pana.pose({ ...(b ? PB : PA), snap: true }); };
plano({ t: F[10].start, set: pan, cast: [pana],
  on(t) { trabado(t); },
  cam: [{ pos: [PX + 0.35, 1.4, MO.z + 1.25], look: [PX, 1.18, PZ], fov: 40 }, { pos: [PX + 0.3, 1.38, MO.z + 1.05], look: [PX, 1.19, PZ], fov: 40 }] });
for (let n = 0; n < 7; n++) sfx(F[10].start + 0.05 + n * 0.07, 'clang', 0.18);
plano({ t: T_COMO, set: pan, cast: [pana, lola],
  on(t) { trabado(t); put(lola, LP.x, LP.z, PI - 0.2); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { ...ANIM.wave(t, 0), head: [-0.12, 0, 0] })); },
  cam: [{ pos: [LP.x + 1.15, 1.2, LP.z + 1.15], look: [PX, 1.0, (PZ + LP.z) / 2], fov: 48 }, { pos: [LP.x + 1.05, 1.18, LP.z + 1.0], look: [PX, 1.0, (PZ + LP.z) / 2], fov: 48 }] });
for (let n = 0; n < 5; n++) sfx(T_COMO + 0.05 + n * 0.09, 'clang', 0.14);

// 11 · "Después le pregunté a la alcaldesa."  (Lola entra al despacho; la alcaldesa detrás del escritorio)
const ES = des.anchors.escritorio, AD = { x: 0, z: ES.z - 0.75 }, LD = { x: 0.05, z: ES.z + 0.72 };
const alcDesk = (t, extra = {}) => { put(alc, AD.x, AD.z, 0); alc.pose({ ...ANIM.idle(t), ...extra }); };
plano({ t: F[11].start, set: des, cast: [alc, lola],
  on(t) { alcDesk(t, { head: [0.15, 0, 0] }); alc.setFace('neutral'); camina(lola, LD.x, LD.z + 1.5, PI, t, F[11].start - 0.25, 1.5, { armL: [-0.1, 0, 0.12], armR: [0.1, 0, -0.12] }, 1.35); lola.setFace('picara'); },
  cam: [{ pos: [0.4, 1.5, AD.z - 0.15], look: [0, 0.8, LD.z + 0.9], fov: 46 }, { pos: [0.38, 1.48, AD.z - 0.05], look: [0, 0.8, LD.z + 0.8], fov: 46 }] });
sfx(F[11].start, 'whoosh', 0.3); for (let n = 0; n < 3; n++) sfx(F[11].start + 0.15 + n * 0.32, 'step', 0.4);

// 12 · "'Siempre fue así', dijo."   13 · "Lo dijo dos veces. Igualito."  (el MISMO gesto, dos veces: bucle evidente, cámara incluida)
const D13 = F[13].end - F[13].start, LG = Math.min(0.9, D13 / 2);
const gesto = s => { const q = clamp(s / LG, 0, 1);
  alcDesk(s, { armR: [-2.75 * sm(q, 0, 0.3), 0, 0.28 * sm(q, 0.1, 0.4) - 0.1 * sm(q, 0.4, 0.7)], armL: [-0.2, 0, 0.1], head: [0.1 - 0.12 * bell(q, 0.3, 0.9), 0.3 * sm(q, 0.15, 0.5), -0.14 * sm(q, 0.45, 0.8)], torso: [0, 0.12 * sm(q, 0.2, 0.6), 0], snap: true });
  alc.setFace(q < 0.12 ? 'neutral' : Math.floor(q * 7) % 2 ? 'hablando' : 'picara'); };
const camGesto = s => { const e = s / LG; return { pos: [LD.x + 0.78 - 0.06 * e, 1.62, LD.z + 1.15 - 0.12 * e], look: [AD.x, 1.2, AD.z], fov: 40 }; };
const lolaEspalda = t => { put(lola, LD.x, LD.z, PI); lola.setFace('neutral'); lola.pose(lolaIdle(t)); };
plano({ t: F[12].start, set: des, cast: [alc, lola],
  on(t, u) { gesto(u); lolaEspalda(t); }, cam: (t, u) => camGesto(u) });
sfx(F[12].start + 0.05, 'tap', 0.3);
plano({ t: F[13].start, set: des, cast: [alc, lola],
  on(t, u) { gesto(u % (D13 / 2)); lolaEspalda(t); }, cam: (t, u) => camGesto(u % (D13 / 2)) });
sfx(F[13].start + 0.05, 'tap', 0.3); sfx(F[13].start + D13 / 2 + 0.05, 'tap', 0.3);

// 14 · "Así que empecé a anotar todo."  (Lola en la plaza, libreta y lápiz)
const LN = { x: LZ.x, z: LZ.z };
plano({ t: F[14].start, set: plz, cast: [lola], ver: [lbLola.grupo],
  on(t) { put(lola, LN.x, LN.z, 0.25); lola.setFace('picara'); libretaLola(t, 1); },
  post() { lbLola.poner(lola); },
  cam: [{ pos: [LN.x - 0.6, 1.1, LN.z + 2.05], look: [LN.x, 0.76, LN.z], fov: 40 }, { pos: [LN.x - 0.5, 1.08, LN.z + 1.85], look: [LN.x, 0.77, LN.z], fov: 40 }] });
sfx(F[14].start, 'whoosh', 0.3); for (let n = 0; n < 4; n++) sfx(F[14].start + 0.2 + n * 0.28, 'tap', 0.2);

// 15 · "Siempre dura un minuto."  (levanta la vista: un reloj "0:60" aparece en el aire)
const RJ = [LN.x + 0.05, 1.47, LN.z + 0.05];
plano({ t: F[15].start, set: plz, cast: [lola], ver: [lbLola.grupo, reloj],
  on(t, u, kk) { put(lola, LN.x, LN.z, 0.1); lola.setFace(kk > 0.35 ? 'sorprendida' : 'picara'); libretaLola(t, kk < 0.3 ? 1 : 0, { head: [0.38 - 0.75 * sm(kk, 0.2, 0.45), 0.35 * sm(kk, 0.2, 0.45), 0] }); },
  post(t, u, kk) { lbLola.poner(lola); reloj.texto('0:60'); reloj.position.set(...RJ); reloj.quaternion.copy(camera.quaternion); reloj.scale.setScalar(Math.max(0.001, EASE.back(lin(kk, 0.15, 0.32)))); },
  cam: [{ pos: [LN.x + 0.25, 1.02, LN.z + 2.3], look: [LN.x + 0.15, 0.85, LN.z], fov: 40 }, { pos: [LN.x + 0.22, 1.0, LN.z + 2.05], look: [LN.x + 0.15, 0.86, LN.z], fov: 40 }] });
sfx(F[15].start + 0.15 * (F[15].end - F[15].start), 'pop', 0.4);

// 16 · "Siempre suena la misma canción."  (busca de dónde sale la música; notas flotando alrededor)
plano({ t: F[16].start, set: plz, cast: [lola], ver: [lbLola.grupo, ...NOTAS],
  on(t, u, kk) { put(lola, LN.x, LN.z, 0); lola.setFace('sorprendida'); libretaLola(t, 0, { head: [-0.3, 0.55 * sin(u * 3.2), 0.1 * sin(u * 2)] }); },
  post(t) { lbLola.poner(lola); notasEn(t, LN.x, 1.4, LN.z, { desde: F[16].start }); },
  cam: [{ pos: [LN.x + 0.35, 0.95, LN.z + 2.1], look: [LN.x, 0.85, LN.z], fov: 42 }, { pos: [LN.x + 0.15, 0.93, LN.z + 1.9], look: [LN.x, 0.86, LN.z], fov: 42 }] });
NOTAS.forEach((_, i) => sfx(F[16].start + i * 0.08, 'pop', 0.15));

// 17 · "¿La escuchan? Yo también."  (mano a la oreja; en "yo/me" mira a cámara)
const T_YO = E.palabra(17, 'yo', 'me') - 0.05;
plano({ t: F[17].start, set: plz, cast: [lola], ver: [...NOTAS],
  on(t) { put(lola, LN.x, LN.z, 0); const m = t > T_YO; lola.setFace(m ? 'picara' : 'sorprendida');
    lola.pose(lolaIdle(t, { armR: [-0.3, 0, -2.45 + 0.05 * sin(t * 5)], armL: [0, 0, 0.1], head: m ? [0.05, 0, 0.12] : [-0.05, 0.45, -0.18] })); },
  post(t) { notasEn(t, LN.x, 1.38, LN.z, { r: 0.45 }); },
  cam: [{ pos: [LN.x + 0.12, 0.94, LN.z + 1.55], look: [LN.x, 0.76, LN.z], fov: 40 }, { pos: [LN.x + 0.1, 0.93, LN.z + 1.38], look: [LN.x, 0.77, LN.z], fov: 40 }] });
sfx(T_YO + 0.05, 'tap', 0.35);

// 18 · "Siempre hay alguien importante mirándome."  (la alcaldesa, al fondo, la mira con las manos de binoculares)
const AF = { x: LN.x - 0.85, z: LN.z - 1.0 };
plano({ t: F[18].start, set: plz, cast: [lola, alc], ver: [lbLola.grupo],
  on(t, u, kk) { put(lola, LN.x + 0.35, LN.z + 0.2, 0.2); const g = sm(kk, 0.45, 0.7); lola.setFace(g > 0.5 ? 'sorprendida' : 'picara');
    libretaLola(t, 1 - g, { head: [0.38 * (1 - g), -1.0 * g, 0] });
    put(alc, AF.x, AF.z, hacia(AF, { x: LN.x, z: LN.z })); alc.setFace('picara'); alc.pose({ ...ANIM.idle(t), armR: [-2.55, 0, 0.35], armL: [-2.55, 0, -0.35], head: [0.08, 0.05 * sin(t * 2), 0] }); },
  post() { lbLola.poner(lola); },
  cam: [{ pos: [LN.x + 0.75, 1.2, LN.z + 2.3], look: [LN.x - 0.35, 0.92, LN.z - 0.8], fov: 44 }, { pos: [LN.x + 0.65, 1.18, LN.z + 2.1], look: [LN.x - 0.4, 0.92, LN.z - 0.8], fov: 44 }] });
sfx(F[18].start + 0.1, 'whoosh', 0.3); sfx(F[18].start + 0.5 * (F[18].end - F[18].start), 'tap', 0.35);

// 19 · "Y siempre terminan copiándome."  (tres vecinos detrás de Lola anotan igual que ella; cuando ella se da vuelta, ellos también)
const CP = [[vec[2], -0.5, -0.75], [vec[3], -1.25, -1.05], [vec[4], 0.05, -1.75]];
plano({ t: F[19].start, set: plz, cast: [lola, ...CP.map(c => c[0])], ver: [lbLola.grupo, ...LB.map(l => l.grupo)],
  on(t, u, kk) { const g = sm(kk, 0.5, 0.68); put(lola, LN.x + 0.3, LN.z, 0); lola.setFace(g > 0.5 ? 'enojada' : 'picara'); libretaLola(t, 1 - g, { head: [0.38 * (1 - g), 0.9 * g, 0] });
    CP.forEach(([c, dx, dz], i) => { put(c, LN.x + dx, LN.z + dz, 0); c.setFace(g > 0.5 ? 'sorprendida' : 'picara'); c.pose({ ...ANIM.idle(t), ...poseLibreta(t, 1 - g, { mira: 0.38 * (1 - g), gira: 0.9 * g }) }); }); },
  post() { lbLola.poner(lola); CP.forEach(([c], i) => LB[i].poner(c)); },
  cam: [{ pos: [LN.x + 0.15, 1.35, LN.z + 2.8], look: [LN.x - 0.3, 0.9, LN.z - 0.8], fov: 46 }, { pos: [LN.x + 0.1, 1.32, LN.z + 2.55], look: [LN.x - 0.3, 0.9, LN.z - 0.8], fov: 46 }] });
sfx(F[19].start + 0.55 * (F[19].end - F[19].start), 'whoosh', 0.3);

// 20 · "Caminé hasta el borde del pueblo."  (camina por el pasto hacia el corte; adelante, el vacío)
const BL = bor.anchors.lola;
plano({ t: F[20].start, set: bor, cast: [lola],
  on(t) { camina(lola, BL.x, BL.z - 1.9, 0, t, F[20].start - 0.3, 1.9, {}, 1.25); lola.setFace('picara'); },
  cam: [{ pos: [1.4, 1.2, 1.3], look: [-0.15, 0.7, -1.6], fov: 46 }, { pos: [1.3, 1.18, 1.1], look: [-0.15, 0.7, -1.4], fov: 46 }] });
sfx(F[20].start, 'whoosh', 0.3); for (let n = 0; n < 4; n++) sfx(F[20].start + 0.1 + n * 0.3, 'step', 0.35);

// 21 · "Ahí no hay nada."  (en el borde: se asoma; abajo y adelante, grilla celeste y nada más)
plano({ t: F[21].start, set: bor, cast: [lola],
  on(t, u, kk) { put(lola, BL.x, BL.z, 0); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { head: [0.35 * sm(kk, 0, 0.4), -0.5, 0], lean: 0.08 * sm(kk, 0, 0.4), armL: [0, 0, 0.35], armR: [0, 0, -0.35] })); },
  cam: [{ pos: [-1.7, 1.05, -0.45], look: [0.15, 0.62, -0.62], fov: 46 }, { pos: [-1.55, 1.02, -0.5], look: [0.15, 0.62, -0.62], fov: 46 }] });
sfx(F[21].start + 0.1, 'puff', 0.3);

// 22 · "Las casas son de cartón."  (las casas vistas de atrás: tablas planas con puntales; Lola golpea una y se bambolea)
const FX = bor.anchors.fachadas[3], fach = bor.fachadas[3], LC2 = { x: FX.x - 0.55, z: FX.z + 0.75 };
const T_CART = E.palabra(22, 'cart', 'card');
plano({ t: F[22].start, set: bor, cast: [lola],
  on(t, u, kk) { put(lola, LC2.x, LC2.z, PI * 0.85); lola.setFace(t > T_CART ? 'sorprendida' : 'picara');
    lola.pose(lolaIdle(t, { armR: [-1.45 + 0.35 * bell(t, T_CART - 0.12, T_CART + 0.1), 0, -0.15], head: [-0.05, -0.7 * sm(t, T_CART + 0.05, T_CART + 0.3), 0] })); },
  post(t) { fach.rotation.x = -0.06 * Math.exp(-4 * Math.max(0, t - T_CART)) * sin(Math.max(0, t - T_CART) * 16); },
  cam: [{ pos: [0.45, 1.05, -0.9], look: [-0.38, 0.9, -3.0], fov: 50 }, { pos: [0.4, 1.03, -1.1], look: [-0.36, 0.9, -3.0], fov: 50 }] });
sfx(T_CART, 'thud', 0.45); sfx(T_CART + 0.12, 'clang', 0.25);

// 23 · "Entonces miré para abajo."  (por encima del hombro: Lola baja la cabeza hacia el centro de la pantalla)
plano({ t: F[23].start, set: bor, cast: [lola],
  on(t, u, kk) { put(lola, BL.x, BL.z, 0); lola.setFace('neutral'); lola.pose(lolaIdle(t, { head: [0.55 * sm(kk, 0.1, 0.5), 0, 0], eyes: [0, -0.8] })); },
  cam: [{ pos: [0.42, 1.42, BL.z - 1.05], look: [0.05, 0.4, BL.z + 1.1], fov: 46 }, { pos: [0.38, 1.4, BL.z - 0.95], look: [0.05, 0.38, BL.z + 1.15], fov: 46 }] });
sfx(F[23].start + 0.1, 'whoosh', 0.25);

// 24-26 · de frente: Lola mira hacia abajo y adelante, al subtítulo (al centro de la pantalla)
const frente = (kk, d = 1.6, y = 1.08) => [{ pos: [BL.x + 0.06, y, BL.z + d + 0.35], look: [BL.x, 0.84, BL.z], fov: 40 }, { pos: [BL.x + 0.04, y - 0.01, BL.z + d + 0.21], look: [BL.x, 0.85, BL.z], fov: 40 }];
const miraSub = (t, extra = {}) => lola.pose(lolaIdle(t, { head: [0.55, 0, 0.05 * sin(t * 1.3)], eyes: [0, -0.85], armL: [0, 0, 0.1], armR: [0, 0, -0.1], ...extra }));
// 24 · "Hay una palabra flotando."
plano({ t: F[24].start, set: bor, cast: [lola],
  on(t) { put(lola, BL.x, BL.z, 0); lola.setFace('sorprendida'); miraSub(t); }, cam: frente(0, 1.75) });
sfx(F[24].start + 0.1, 'pop', 0.3);
// 25 · "Dice lo que yo digo."  (habla y mira cómo cambia)
plano({ t: F[25].start, set: bor, cast: [lola],
  on(t) { put(lola, BL.x, BL.z, 0); lola.setFace(Math.floor(t * 7) % 2 ? 'hablando' : 'picara'); miraSub(t, { head: [0.4, 0, 0.16] }); }, cam: frente(0, 1.6) });
// 26 · "Hola."  (estira el dedo al centro de la pantalla: la imagen se sacude 2-3 cuadros)
const T_HOLA = F[26].start + 0.14;
plano({ t: F[26].start, set: bor, cast: [lola],
  on(t) { put(lola, BL.x, BL.z, 0); lola.setFace(t > T_HOLA ? 'sorprendida' : 'picara'); const d = EASE.out(lin(t, F[26].start - 0.05, T_HOLA));
    miraSub(t, { armR: [-1.38 * d, 0, 0.12 * d], head: [0.3, 0, 0], lean: 0.05 * d, y: 0 }); },
  cam: (t, u, kk) => { const a = { pos: [BL.x - 1.2, 1.02, BL.z + 1.3], look: [BL.x - 0.12, 0.8, BL.z + 0.35] }, b = { pos: [BL.x - 1.1, 1.0, BL.z + 1.2], look: [BL.x - 0.12, 0.8, BL.z + 0.37] }, s = t >= T_HOLA && t < T_HOLA + 0.1 ? (Math.round(t * 30) % 2 ? 1 : -1) : 0;
    return { pos: a.pos.map((v, i) => lerp(v, b.pos[i], kk) + (i === 0 ? 0.035 * s : i === 1 ? -0.025 * s : 0)), look: a.look.map((v, i) => lerp(v, b.look[i], kk) + (i === 0 ? 0.03 * s : 0)), fov: 40, roll: 0.03 * s }; } });
sfx(T_HOLA, 'thud', 0.45); sfx(T_HOLA + 0.02, 'tap', 0.4);

// 27-30 · primer plano a cámara, limpio (la cara arriba del subtítulo)
const cerca = (d = 1.5) => [{ pos: [BL.x + 0.05, 1.05, BL.z + d + 0.5], look: [BL.x, 0.88, BL.z], fov: 38 }, { pos: [BL.x + 0.04, 1.04, BL.z + d + 0.38], look: [BL.x, 0.89, BL.z], fov: 38 }];
// 27 · "Y ahí los vi a ustedes."  (levanta la vista del subtítulo a la cámara)
plano({ t: F[27].start, set: bor, cast: [lola],
  on(t, u, kk) { put(lola, BL.x, BL.z, 0); const g = sm(kk, 0.15, 0.45); lola.setFace(g > 0.5 ? 'sorprendida' : 'neutral');
    lola.pose(lolaIdle(t, { head: [0.42 * (1 - g) + 0.03, 0, 0], eyes: [0, -0.85 * (1 - g)], y: 0.02 * bell(kk, 0.4, 0.6) })); },
  cam: cerca(1.3) });
sfx(F[27].start + 0.3 * (F[27].end - F[27].start), 'boom', 0.18);
// 28 · "Mirando. Con el dedo listo."  (entra un dedo gigante semitransparente por abajo, como para deslizar)
const T_DEDO = E.palabra(28, 'con', 'finger') - 0.1;
plano({ t: F[28].start, set: bor, cast: [lola], ver: [dedo],
  on(t) { put(lola, BL.x, BL.z, 0); const g = sm(t, T_DEDO + 0.1, T_DEDO + 0.4); lola.setFace(g > 0.5 ? 'enojada' : 'picara');
    lola.pose(lolaIdle(t, { head: [0.04 + 0.18 * g, 0.12 * g, 0], eyes: [0.5 * g, -0.6 * g] })); },
  post(t) { const e = EASE.out(lin(t, T_DEDO, T_DEDO + 0.45)), w = 0.04 * sin(t * 6);
    enPantalla(dedo, camera, 1.2 - 0.9 * e + w * 0.3, -2.0 + 1.6 * e + w, { dist: 0.5, escala: 0.72, rz: 0.55 }); },
  cam: cerca(1.2) });
sfx(T_DEDO, 'whoosh', 0.4);
// 29 · "No pasen el video."  (las dos manos adelante: "¡quieto!")
plano({ t: F[29].start, set: bor, cast: [lola],
  on(t, u, kk) { put(lola, BL.x, BL.z, 0); lola.setFace('enojada'); const d = EASE.back(lin(kk, 0, 0.25));
    lola.pose(lolaIdle(t, { armR: [-1.5 * d, 0, 0.3 * d], armL: [-1.5 * d, 0, -0.3 * d], head: [0.02, 0.12 * sin(t * 9) * (1 - kk), 0] })); },
  cam: cerca(1.4) });
sfx(F[29].start + 0.05, 'thud', 0.3);
// 30 · "Si lo pasan, me apago."  (en "apago" la imagen baja de brillo un instante y ella cierra los ojos)
const T_APAGO = E.palabra(30, 'apago', 'shut');
plano({ t: F[30].start, set: bor, cast: [lola], ver: [vel],
  on(t, u, kk) { put(lola, BL.x, BL.z, 0); const o = bell(t, T_APAGO - 0.02, T_APAGO + 0.4); lola.setFace(o > 0.3 ? 'ojos_cerrados' : 'triste');
    lola.pose(lolaIdle(t, { head: [0.08 + 0.2 * o, 0, 0.1 * o], lean: 0.04 * o })); },
  post(t) { vel.poner(camera, 0.72 * bell(t, T_APAGO - 0.02, T_APAGO + 0.4)); },
  cam: cerca(1.15) });
sfx(T_APAGO, 'hiss', 0.3);

// 31 · "Así que volví a la plaza."  (Lola entra caminando; al fondo, todos esperan)
const ESP = [[-1.25, -1.5], [-0.42, -1.85], [0.42, -1.85], [1.25, -1.5], [-0.85, -2.65], [0.85, -2.65]];
const esperan = (t, f = 'feliz', extra = () => ({})) => ESP.forEach(([dx, dz], i) => { const c = vec[i]; put(c, LZ.x + dx, LZ.z + dz, -dx * 0.12); c.setFace(f); c.pose({ ...ANIM.idle(t, 0), head: [0.03, 0, 0], ...extra(i) }); });
plano({ t: F[31].start, set: plz, cast: [lola, ...vec.slice(0, 6)],
  on(t) { camina(lola, LZ.x + 1.7, LZ.z, -PI / 2, t, F[31].start - 0.3, 1.7, {}, 1.25); lola.setFace('neutral'); esperan(t); },
  cam: [{ pos: [LZ.x - 1.0, 1.05, LZ.z + 1.6], look: [LZ.x + 0.55, 0.8, LZ.z - 0.4], fov: 46 }, { pos: [LZ.x - 0.9, 1.03, LZ.z + 1.45], look: [LZ.x + 0.45, 0.8, LZ.z - 0.4], fov: 46 }] });
sfx(F[31].start, 'whoosh', 0.3); for (let n = 0; n < 4; n++) sfx(F[31].start + 0.1 + n * 0.3, 'step', 0.35);

// 32 · "Todos me esperaban. Como siempre."  (todos iguales, misma pose, parpadean a la vez)
const T_COMO2 = E.palabra(32, 'como', 'as') - 0.03;
plano({ t: F[32].start, set: plz, cast: [lola, ...vec.slice(0, 6)],
  on(t) { put(lola, LZ.x, LZ.z, PI + 0.15); lola.setFace('neutral'); lola.pose(lolaIdle(t)); const p = (t * 1.3) % 1 < 0.1; esperan(t, p || grita(t, T_COMO2, 0.12) ? 'ojos_cerrados' : 'feliz'); },
  cam: [{ pos: [LZ.x + 0.95, 1.1, LZ.z + 1.25], look: [LZ.x - 0.05, 1.0, LZ.z - 1.9], fov: 46 }, { pos: [LZ.x + 0.88, 1.08, LZ.z + 1.05], look: [LZ.x - 0.05, 1.0, LZ.z - 1.9], fov: 46 }] });
sfx(F[32].start + 0.05, 'tap', 0.3);

// 33 · "'¿Qué hacemos hoy?', preguntaron."  (preguntan todos a la vez, con el mismo gesto; un "?" sobre cada uno)
plano({ t: F[33].start, set: plz, cast: [lola, ...vec.slice(0, 6)], ver: pregs,
  on(t) { put(lola, LZ.x, LZ.z, PI + 0.15); lola.setFace('aburrida'); lola.pose(lolaIdle(t)); esperan(t, Math.floor(t * 7) % 2 ? 'hablando' : 'feliz', () => ({ ...ANIM.talk(t, 0), head: [-0.05, 0, 0.1] })); },
  post(t, u) { ESP.forEach((_, i) => { vec[i].headTop(_a); pregs[i].position.set(_a.x, _a.y + 0.22 + 0.03 * sin(t * 3), _a.z); pregs[i].quaternion.copy(camera.quaternion); pregs[i].scale.setScalar(Math.max(0.001, EASE.back(lin(u, 0.15, 0.32)))); }); },
  cam: [{ pos: [LZ.x + 0.25, 1.45, LZ.z + 0.9], look: [LZ.x, 1.05, LZ.z - 2.0], fov: 46 }, { pos: [LZ.x + 0.22, 1.42, LZ.z + 0.7], look: [LZ.x, 1.05, LZ.z - 2.0], fov: 46 }] });
sfx(F[33].start + 0.15, 'pop', 0.35);

// 34 · "Faltan tres segundos."  (Lola se da vuelta a cámara; arriba, el contador pasa de 0:57 a 0:58)
const RJ2 = [LZ.x + 0.02, 1.38, LZ.z + 0.15];
const lolaCam = (d = 1.9, y = 0.96) => [{ pos: [LZ.x + 0.06, y, LZ.z + d], look: [LZ.x, 0.84, LZ.z], fov: 40 }, { pos: [LZ.x + 0.04, y - 0.01, LZ.z + d - 0.14], look: [LZ.x, 0.85, LZ.z], fov: 40 }];
plano({ t: F[34].start, set: plz, cast: [lola, ...vec.slice(0, 6)], ver: [reloj],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace('picara'); lola.pose(lolaIdle(t, { head: [-0.28 + 0.3 * sm(kk, 0.55, 0.8), 0, 0.06], eyes: [0, 0.6 * (1 - sm(kk, 0.55, 0.8))] })); esperan(t); },
  post(t, u, kk) { reloj.texto(kk < 0.5 ? '0:57' : '0:58'); reloj.position.set(...RJ2); reloj.quaternion.copy(camera.quaternion); reloj.scale.setScalar(0.85 * (1 + 0.15 * bell(kk, 0.48, 0.62))); },
  cam: lolaCam(2.05) });
sfx(F[34].start + 0.05, 'clang', 0.35); sfx(F[34].start + 0.5 * (F[34].end - F[34].start), 'clang', 0.4);

// 35 · "Y no lo voy a decir."  (se tapa la boca y niega; atrás, los vecinos se inclinan)
plano({ t: F[35].start, set: plz, cast: [lola, ...vec.slice(0, 6)],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace('picara'); const f = sm(kk, 0, 0.3); lola.pose({ ...lolaIdle(t), ...poseTapar(t, f), head: [0.05, 0.22 * sin(t * 11) * f, 0.03], eyes: [0.6, 0] });
    esperan(t, 'sorprendida', () => ({ lean: 0.12 * sm(kk, 0, 0.6) })); },
  cam: lolaCam(1.65) });
sfx(F[35].start + 0.05, 'puff', 0.3);

// 36 · "¡Huss huss huss!"  (se le escapa: lo grita, los vecinos festejan, y se tapa la boca TARDE)
{ const Gs = husses(36);
  trioHuss(36, { set: plz, cast: [lola, ...vec.slice(0, 6)], ver: gL }, [
    [{ pos: [LZ.x + 0.06, 1.12, LZ.z + 2.35], look: [LZ.x, 0.98, LZ.z], fov: 40 }, { pos: [LZ.x + 0.04, 1.11, LZ.z + 2.2], look: [LZ.x, 0.99, LZ.z], fov: 40 }],
    [{ pos: [LZ.x - 0.9, 1.5, LZ.z + 2.6], look: [LZ.x + 0.1, 0.95, LZ.z - 1.2], fov: 48 }, { pos: [LZ.x - 0.8, 1.55, LZ.z + 2.4], look: [LZ.x + 0.1, 0.95, LZ.z - 1.2], fov: 48 }],
    [{ pos: [LZ.x + 0.06, 1.12, LZ.z + 2.25], look: [LZ.x, 0.98, LZ.z], fov: 40 }, { pos: [LZ.x + 0.04, 1.11, LZ.z + 2.1], look: [LZ.x, 0.99, LZ.z], fov: 40 }],
  ], (t, j) => { put(lola, LZ.x, LZ.z, 0); const tarde = sm(t, Gs[2] + 0.12, Gs[2] + 0.26);
      lola.setFace(tarde > 0.5 ? 'sorprendida' : 'grito');
      lola.pose(tarde > 0 ? { ...lolaIdle(t), ...poseTapar(t, tarde), eyes: [0, 0] } : { ...lolaIdle(t), armR: [-0.4, 0, -0.5], armL: [-0.4, 0, 0.5], mouth: 'open', y: 0.03 * Math.abs(sin(t * 9)) });
      esperan(t, t > Gs[0] + 0.1 ? 'risa' : 'sorprendida', i => (t > Gs[0] + 0.1 ? ANIM.cheer(t, i * 1.3) : {})); },
  (t, j) => { gL.forEach((b, n) => pop(b, lola, t, Gs[n], Infinity, { sube: [0.02, 0.02, 0.3][n], lado: [-0.22, 0.22, 0.0][n], s: [0.7, 0.7, 0.72][n] })); if (j === 1) gL.forEach(b => b.visible = false); });
  sfx(Gs[2] + 0.2, 'thud', 0.35); }

// 37 · "¿Quién me hace decir eso?"  (cara de espanto a cámara… y corte a negro seco)
plano({ t: F[37].start, set: plz, cast: [lola],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace('sorprendida'); const f = 1 - sm(kk, 0, 0.3);
    lola.pose({ ...lolaIdle(t), ...poseTapar(t, 0.55 + 0.45 * f), head: [-0.04, 0.08 * sin(t * 13) * (1 - f), 0], eyes: [0.5 * sin(t * 2.2), 0] }); },
  cam: [{ pos: [LZ.x + 0.04, 0.95, LZ.z + 1.5], look: [LZ.x, 0.83, LZ.z], fov: 40 }, { pos: [LZ.x + 0.03, 0.94, LZ.z + 1.28], look: [LZ.x, 0.84, LZ.z], fov: 40 }] });
plano({ t: Math.max(FIN + 0.03, k.timing.duration - 1.0), set: plz, cast: [], ver: [vel], post() { vel.poner(camera, 1); },
  cam: [{ pos: [LZ.x, 0.95, LZ.z + 1.0], look: [LZ.x, 0.84, LZ.z], fov: 40 }, { pos: [LZ.x, 0.95, LZ.z + 0.95], look: [LZ.x, 0.84, LZ.z], fov: 40 }] });
sfx(F[37].start + 0.05, 'boom', 0.25);

E.iniciar();
