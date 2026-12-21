// inthistown #7 — "En este pueblo todos tienen la voz de siempre… menos yo." (ES y EN: la misma escena)
// CORREGIDO 21-dic (parte 19): promesa "Y tengo que encontrar la mía" en la frase 2 (plano 1b), Lola en el cuadro 0 con las ondas raras,
// corte en "todos", "Así que salí a preguntar". Audio empalmado sobre la narración vieja (scratchpad voz_wk/empalme.py).
// Lola se despierta con otra voz; nadie en el pueblo lo nota (panadero, cartero, alcaldesa, Tito). Pega carteles "se busca voz",
// discute con el subtítulo (que la corrige) y descubre a los culpables: los que miran. Flash de un segundo con la voz VIEJA real.
// Un plano por frase (los "huss huss huss" son tres mini-planos). Todo sale de los tiempos de la voz (+ flash.json).
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { calle, plaza, panaderia, despacho, casaLola, bingo, prepararRender } from '/lib/pueblo.js';
import { crearEpisodio, PI, V, clamp, lerp, sm, lin, bell, hacia, ritmo, poseAmasar, puestoAmasar, celular, enManoCel, paloma, posar, poseLlamar,
  sombreroDe, puestoEn, globo, sobre, globoPop, poseTapar, textoMundo, hud, enPantalla, ondasSonido, bocaDe, cartelSeBusca, veloRecuerdo } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const TX = { es: { pan: 'PANADERÍA', alc: 'ALCALDESA', kiosco: 'KIOSCO', ayer: 'AYER', busca: ['SE BUSCA', 'VOZ'], letra: ['Suena a nena.', 'Un poco argentina.'],
                   hola: ['¡HOLA!', '¿QUÉ TAL?', '¡BUEN DÍA!'], com: ['¡CAMBIEN LA VOZ!', 'OTRA VOZ YA', '¡VOZ NUEVA!'] },
             en: { pan: 'BAKERY', alc: 'MAYOR', kiosco: 'KIOSK', ayer: 'YESTERDAY', busca: ['MISSING:', 'VOICE'], letra: ['Sounds like a kid.', 'A bit Argentinian.'],
                   hola: ['HI!', 'HOW ARE YOU?', 'MORNING!'], com: ['CHANGE HER VOICE!', 'NEW VOICE PLS', 'OTHER VOICE!'] } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.25;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const FL = await fetch(`/episodes/${EP}/flash.json`).then(r => r.ok ? r.json() : null).catch(() => null)
  || { ini: (F[6].start + F[7].start) / 2, fin: F[7].start - 0.15 };
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };
const sin = Math.sin, cos = Math.cos;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const calleA = E.set(calle(scene, { seed: 3 }));
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const des = E.set(despacho(scene, { cartel: TX.alc }));
const casa = E.set(casaLola(scene, {}));
const bin = E.set(bingo(scene, {}));
const LZ = { x: -3.4, z: 2.4 };                       // el rincón de Lola en la plaza

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const somb = sombreroDe(alc, 0x3a2a55); alc.parts.head.add(somb); somb.position.y = alc.dims.hH * 0.945;
const pana = E.actor(makeBlocky(LOOKS.panadero));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const vec = [1, 2, 3, 5, 6, 8, 9, 11, 12].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));

// ------------------------------------------------ utilería ------------------------------------------------
const ondas = E.prop(ondasSonido({}));
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const gH = TX.hola.map((s, i) => E.prop(globo(s, { cola: i % 2 ? 1 : -1, alto: 0.2 })));
const gC = TX.com.map((s, i) => E.prop(globo(s, { cola: i === 1 ? 1 : -1, alto: 0.3, fondo: '#fffdf4' })));
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
const cel = E.prop(celular({ pantalla: 0x9fd8ff, color: 0xff5a7a }));
const amasar = puestoAmasar(lola); E.prop(amasar.grupo);
const ayer = E.prop(hud(TX.ayer, { alto: 0.075, aspecto: 3.6, color: '#ffe7b0' }));
const recuerdo = E.prop(veloRecuerdo());
const excl = E.prop(textoMundo('!', { color: '#ffd23a', alto: 0.26 }));
const papel = E.prop(rbox(0.3, 0.006, 0.22, 0xfffdf4, { r: 0.002 }));
// postes con carteles "se busca voz" (calle)
const POSTES = [[0.9, -0.55, 0.04], [-1.7, -0.75, -0.05], [3.3, -0.65, 0.03]];
const postes = POSTES.map(([x, z, rz]) => { const g = G();
  g.add(rbox(0.09, 2.7, 0.09, 0x7a5a3a, { y: 1.35, r: 0.03 })); g.add(rbox(0.12, 0.08, 0.12, 0x5d442c, { y: 0.04, r: 0.02 }));
  const c = cartelSeBusca({ titulo: TX.busca, letra: TX.letra, w: 0.44 }); c.position.set(0, 1.08, 0.052); c.rotation.z = -rz * 0.6; g.add(c);
  g.position.set(x, 0, z); g.rotation.z = rz * 0.15; g.userData.cartel = c; return E.prop(g); });

// ------------------------------------------------ ayudantes ------------------------------------------------
/** v4: la cabeza es más alta; en los planos cercanos (cámara a menos de 1,9 m de lo que mira) se abre un poco el fov para no cortarla. */
const abrir = c => { const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]); return d < 1.9 && c.fov ? { ...c, fov: c.fov * (1 + 0.14 * clamp((1.9 - d) / 0.6, 0.4, 1)) } : c; };
const aire = c => ({ ...c, pos: [c.pos[0], c.pos[1] + 0.07, c.pos[2]], look: [c.look[0], c.look[1] + 0.07, c.look[2]] });   // aire arriba (coletas)
const plano = d => { if (Array.isArray(d.cam)) d.cam = d.cam.map(c => (c && c.pos && c.look ? (d.zoom === 1 ? abrir(c) : aire(abrir(c))) : c)); return E.plano(d); };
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
function camina(c, x0, z0, yaw, t, t0, dist, extra = {}, vel = 1.2) {
  const w = ANIM.walkStop(c, t, t0, dist, { vel }); put(c, x0 + sin(yaw) * w.dist, z0 + cos(yaw) * w.dist, yaw);
  c.pose(w.done ? { ...ANIM.idle(t, x0), ...ANIM.brake(t, t0 + w.T), ...extra } : { ...w.pose, ...extra }); return w;
}
function vuelo(q, t, t0, t1, A, B, { alto = 0.5 } = {}) {
  const u = clamp((t - t0) / (t1 - t0), 0, 1), e = EASE.inOut(u);
  q.g.position.set(lerp(A[0], B[0], e), lerp(A[1], B[1], e) + alto * sin(PI * e), lerp(A[2], B[2], e));
  q.g.rotation.set(0, Math.atan2(B[0] - A[0], B[2] - A[2]), 0);
  if (u <= 0 || u >= 1) q.anim(t, {}); else q.anim(t, { vuela: 1, aleteo: u > 0.8 ? 5 : 8.5, abre: u > 0.85 ? 1.25 - 1.2 * (u - 0.85) / 0.15 : null });
  return u;
}
const garganta = (f = 1, t = 0) => ({ armR: [-1.95 * f, 0, 0.56 * f + 0.02 * sin(t * 3)] });           // mano en el cuello
const orejas = (t, k = 0) => ({ armL: [-0.32, 0, 2.5 + 0.05 * sin(t * 11 + k)], armR: [-0.32, 0, -2.5 - 0.05 * sin(t * 11 + k)], head: [0.12, 0.1 * sin(t * 7 + k), 0.06 * sin(t * 9 + k)], lean: -0.04 });
/** Ondas saliendo de la boca de Lola (dir en pantalla). */
const ondasLola = (t, o = {}) => ondas.anim(t, bocaDe(lola, _c), camera, { dir: 0.15, ...o });

// ================================================ PLANOS ================================================
// 0a · "En este pueblo todos tienen la voz de siempre…"  (la plaza: los vecinos charlan en parejas, globos de saludo)
// 21-dic: CUADRO 0 = Lola adelante, mano en el cuello y ondas de colores raras saliéndole de la boca, mientras atrás charlan normal.
// Corte seco en "todos" (fórmula de los primeros 4 s): misma acción, cámara abierta.
const T_MENOS = E.palabra(0, 'menos', 'except') - 0.02;
const T_TODOS = E.palabra(0, 'todos', 'everybody') - 0.03;
const L0 = { x: -0.25, z: 1.75 };                      // Lola en la plaza, adelante de los que charlan
const CH = [[vec[0], 0.25, 0.45, -1.2], [vec[1], 1.05, 0.25, 1.35], [vec[2], -1.55, -0.35, 1.0], [vec[3], -0.85, -0.65, -2.2], [vec[4], 2.1, -0.9, -0.9]];
const on0 = (t, kk) => { CH.forEach(([c, x, z, yaw], i) => { put(c, x, z, yaw); const habla = Math.floor(t * 1.6 + i * 0.7) % 2 === 0;
    c.setFace(habla ? (Math.floor(t * 7 + i) % 2 ? 'hablando' : 'feliz') : 'feliz'); c.pose({ ...ANIM.idle(t, i * 1.7), ...(habla ? ANIM.talk(t, i) : {}), head: [0.03, 0.08 * sin(t * 1.4 + i), 0.05 * sin(t + i)] }); });
  put(lola, L0.x, L0.z, -0.12); lola.setFace('sorprendida');
  lola.pose({ ...lolaIdle(t), ...garganta(1, t), head: [0.06, -0.3 + 0.12 * sin(t * 2.2), 0.08], eyes: [-0.7, 0.1] }); };
const post0 = t => { ondasLola(t, { on: 0.85, dir: 0.35, vel: 1.2 }); [0, 2, 4].forEach((n, j) => pop(gH[j], CH[n][0], t, 0.08 + j * 0.5, Infinity, { sube: 0.12, s: 0.9 })); };
plano({ t: 0, set: plz, cast: [lola, ...CH.map(c => c[0])], ver: [ondas, ...gH], on: (t, u, kk) => on0(t, kk), post: post0,
  cam: [{ pos: [L0.x + 0.75, 1.55, L0.z + 2.0], look: [L0.x + 0.05, 0.72, L0.z - 1.0], fov: 44 }, { pos: [L0.x + 0.65, 1.5, L0.z + 1.8], look: [L0.x + 0.05, 0.73, L0.z - 1.0], fov: 44 }] });
plano({ t: T_TODOS, set: plz, cast: [lola, ...CH.map(c => c[0])], ver: [ondas, ...gH], on: (t, u, kk) => on0(t, kk), post: post0,
  cam: [{ pos: [1.3, 1.45, 4.2], look: [-1.0, 0.9, -0.3], fov: 44 }, { pos: [1.15, 1.42, 3.95], look: [-1.0, 0.9, -0.3], fov: 44 }] });
sfx(0.05, 'tap', 0.4); sfx(T_TODOS, 'whoosh', 0.3); [0.08, 0.58, 1.08].forEach(s => sfx(s, 'pop', 0.25));

// 0b · "…menos yo."  (Lola, mano en el cuello, cara de "¿qué me pasa?"; ondas de colores raras le salen de la boca)
const T_YO0 = E.palabra(0, 'yo', 'me');
plano({ t: T_MENOS, set: plz, cast: [lola, ...CH.map(c => c[0])], ver: [ondas],
  on(t, u, kk) { on0(t, kk); lola.setFace(t > T_YO0 ? 'enojada' : 'sorprendida');
    lola.pose({ ...lolaIdle(t), ...garganta(1, t), head: [0.02, -0.25 * (1 - sm(kk, 0.1, 0.4)), 0.1 * sm(kk, 0.3, 0.6)] }); },
  post(t) { ondasLola(t, { on: 0.5 + 0.5 * sm(t, T_YO0 - 0.1, T_YO0 + 0.1) }); },
  cam: [{ pos: [L0.x + 0.3, 1.0, L0.z + 2.3], look: [L0.x, 0.74, L0.z], fov: 36 }, { pos: [L0.x + 0.22, 0.97, L0.z + 2.0], look: [L0.x, 0.75, L0.z], fov: 36 }] });
sfx(T_MENOS, 'whoosh', 0.45); sfx(T_YO0, 'pop', 0.3);

// 1a · "Hoy me desperté con esta voz."  (en la cama: se sienta, mano en el cuello)
// 1b · PROMESA (21-dic): "Y tengo que encontrar la mía."  (salta de la cama, contrapicado, puño arriba: va a buscarla)
const CA = casa.anchors.cama, CAMA = { x: CA.x + 0.35, z: CA.z + 0.55 }, SENT = { legL: [-1.5, 0, 0.04], legR: [-1.5, 0, -0.04] };
const sentada = () => 0.52 + lola.dims.dep * 0.5 - lola.dims.leg;
const T_PROM = E.palabra(1, 'y', 'and') - 0.06, T_MIA = E.palabra(1, 'mia', 'mine');
plano({ t: F[1].start, set: casa, cast: [lola], ver: [ondas],
  on(t, u, kk) { put(lola, CAMA.x, CAMA.z, 0.2, sentada()); lola.setFace(kk > 0.45 ? 'sorprendida' : 'ojos_cerrados');
    lola.pose({ ...ANIM.idle(t), ...SENT, ...garganta(sm(kk, 0.35, 0.6), t), armL: [-0.2, 0, 0.25], head: [0.05 - 0.12 * sm(kk, 0.4, 0.6), 0.15, -0.25 * (1 - sm(kk, 0, 0.45))], lean: 0.1 - 0.1 * sm(kk, 0, 0.45) }); },
  post(t, u, kk) { ondasLola(t, { on: 0.8 * sm(kk, 0.55, 0.75) }); },
  cam: [{ pos: [CAMA.x + 0.65, 1.1, CAMA.z + 2.4], look: [CAMA.x, 0.8, CAMA.z], fov: 42 }, { pos: [CAMA.x + 0.55, 1.07, CAMA.z + 2.15], look: [CAMA.x, 0.81, CAMA.z], fov: 42 }] });
sfx(F[1].start, 'whoosh', 0.3); sfx(F[1].start + 0.4, 'puff', 0.25);
const LB1 = { x: CAMA.x + 0.55, z: CAMA.z + 0.45 };
plano({ t: T_PROM, set: casa, cast: [lola],
  on(t, u, kk) { put(lola, LB1.x, LB1.z, -0.25); const p = sm(t, T_PROM + 0.05, T_PROM + 0.3), m = sm(t, T_MIA - 0.1, T_MIA + 0.1);
    lola.setFace(m > 0.5 ? 'picara' : 'enojada');
    lola.pose(lolaIdle(t, { armR: [-0.35 * p, 0, -2.65 * p + 0.06 * sin(t * 7)], armL: [-1.95 * m, 0, -0.56 * m], head: [-0.12, 0.05, 0.06 * sin(t * 3)],
      lean: 0.06 * p, y: 0.09 * bell(t, T_PROM, T_PROM + 0.28) })); },
  cam: [{ pos: [LB1.x - 0.75, 0.5, LB1.z + 1.75], look: [LB1.x, 0.98, LB1.z], fov: 44 }, { pos: [LB1.x - 0.6, 0.52, LB1.z + 1.5], look: [LB1.x, 0.98, LB1.z], fov: 44 }] });
sfx(T_PROM, 'whoosh', 0.35); sfx(T_PROM + 0.22, 'thud', 0.3); sfx(T_MIA, 'tap', 0.3);

// 2 · "Probé con lo mío."  (parada en el cuarto: toma aire, manos a la boca)
const RL = { x: casa.anchors.lola.x, z: casa.anchors.lola.z };
plano({ t: F[2].start, set: casa, cast: [lola],
  on(t, u, kk) { put(lola, RL.x, RL.z, 0); lola.setFace('picara'); lola.pose({ ...lolaIdle(t), ...poseLlamar(t, sm(kk, 0.1, 0.8)), y: 0.02 * sm(kk, 0.2, 0.8) }); },
  cam: [{ pos: [RL.x + 0.5, 1.08, RL.z + 2.2], look: [RL.x, 0.8, RL.z], fov: 42 }, { pos: [RL.x + 0.4, 1.05, RL.z + 1.95], look: [RL.x, 0.82, RL.z], fov: 42 }] });
sfx(F[2].start + 0.1, 'puff', 0.3);

// 3 · "¡Huss huss huss!"  (lo grita en el cuarto: globos y ondas de colores que no son las suyas)
{ const Gs = husses(3);
  trioHuss(3, { set: casa, cast: [lola], ver: [ondas, gL[0]] }, [
    [{ pos: [RL.x + 0.2, 1.05, RL.z + 2.6], look: [RL.x, 0.88, RL.z], fov: 42 }, { pos: [RL.x + 0.15, 1.04, RL.z + 2.35], look: [RL.x, 0.9, RL.z], fov: 42 }],
    [{ pos: [RL.x - 1.9, 0.45, RL.z + 1.2], look: [RL.x, 0.98, RL.z], fov: 46 }, { pos: [RL.x - 1.75, 0.45, RL.z + 1.05], look: [RL.x, 1.0, RL.z], fov: 46 }],
    [{ pos: [RL.x + 1.4, 1.9, RL.z + 2.3], look: [RL.x, 0.7, RL.z], fov: 44 }, { pos: [RL.x + 1.25, 1.82, RL.z + 2.1], look: [RL.x, 0.72, RL.z], fov: 44 }],
  ], (t, j) => { put(lola, RL.x, RL.z, 0); lola.setFace('grito'); lola.pose({ ...lolaIdle(t), ...poseLlamar(t, 1), y: 0.03 * Math.abs(sin(t * 9)) }); },
  (t, j) => { ondasLola(t, { vel: 2.4, alcance: 0.55, lados: 2 }); pop(gL[0], lola, t, Gs[j] - 0.07, Infinity, { sube: 0.12, lado: j === 1 ? -0.18 : 0.12, s: 0.85 + 0.08 * j }); }); }

// 4 · "Más agudo. Ese no era el mío."  (mira de reojo sus propias ondas, que siguen saliendo: desconfianza)
const T_ESE = E.palabra(4, 'ese', 'that');
plano({ t: F[4].start, set: casa, cast: [lola], ver: [ondas],
  on(t, u, kk) { put(lola, RL.x, RL.z, -0.15); const d = t > T_ESE; lola.setFace(d ? 'enojada' : 'sorprendida');
    lola.pose(lolaIdle(t, { head: [0.08, -0.55 * sm(kk, 0.05, 0.3), d ? 0.1 : -0.06], eyes: [-0.9, 0.1], armL: [0, 0, 0.12], armR: [0, 0, -0.12], lean: d ? -0.05 : 0 })); },
  post(t) { ondasLola(t, { dir: 0.25, vel: 1.1, alcance: 0.5, on: 0.95 }); },
  cam: [{ pos: [RL.x - 0.15, 1.02, RL.z + 1.75], look: [RL.x + 0.15, 0.84, RL.z], fov: 40 }, { pos: [RL.x - 0.12, 1.0, RL.z + 1.55], look: [RL.x + 0.15, 0.85, RL.z], fov: 40 }] });
sfx(F[4].start + 0.05, 'whoosh', 0.25); sfx(T_ESE, 'tap', 0.3);

// 5 · "¿Lo notan? Yo sí."  (a cámara; en "yo" se señala)
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]/g, '');
const exacta = (i, ...ps) => { const w = E.palabras(i).find(w => ps.includes(nrm(w.text))); return w ? w.start : E.palabra(i, ...ps); };
const T_YO5 = exacta(5, 'yo', 'i');
plano({ t: F[5].start, set: casa, cast: [lola],
  on(t, u, kk) { put(lola, RL.x, RL.z, 0); const m = t > T_YO5; lola.setFace(m ? 'picara' : 'sorprendida');
    lola.pose(lolaIdle(t, { head: m ? [0.04, 0, 0.12] : [-0.05, 0, -0.12 * sin(t * 3)], ...(m ? { armR: [-1.15, 0, 0.62] } : { armR: [-0.4, 0, -0.5], armL: [-0.4, 0, 0.5] }) })); },
  cam: [{ pos: [RL.x + 0.08, 1.02, RL.z + 1.75], look: [RL.x, 0.82, RL.z], fov: 40 }, { pos: [RL.x + 0.06, 1.0, RL.z + 1.55], look: [RL.x, 0.83, RL.z], fov: 40 }] });
sfx(T_YO5, 'tap', 0.35);

// 6 · "Ayer sonaba distinto."  (junto a la ventana, mira para afuera y se acuerda)
const VN = casa.anchors.ventana, LV = { x: VN.x + 0.15, z: VN.z + 0.75 };
plano({ t: F[6].start, set: casa, cast: [lola],
  on(t, u, kk) { put(lola, LV.x, LV.z, 0.45); lola.setFace('triste');
    lola.pose(lolaIdle(t, { head: [-0.18, -0.75 * sm(kk, 0.1, 0.6), 0.08], eyes: [-0.6, 0.3], armR: [-0.5, 0, -0.2], armL: [-0.15, 0, 0.12] })); },
  cam: [{ pos: [LV.x + 0.55, 1.1, LV.z + 1.75], look: [LV.x, 0.88, LV.z], fov: 40 }, { pos: [LV.x + 0.45, 1.08, LV.z + 1.55], look: [LV.x, 0.9, LV.z], fov: 40 }] });
sfx(F[6].start + 0.1, 'whoosh', 0.22);

// FLASH · la voz vieja ("En este pueblo todos compran el pan…"): recuerdo en sepia, Lola amasando en la plaza, cartel AYER
const T_FL = FL.ini - 0.06;
plano({ t: T_FL, set: plz, cast: [lola, vec[5], vec[6]], ver: [amasar.grupo, ayer, recuerdo],
  entrar() { amasar.colocar(LZ.x, LZ.z, 0); },
  on(t, u) { put(lola, LZ.x, LZ.z, 0); lola.setFace('risa'); const p = ritmo(t, 2.1); amasar.masa.aplastar(p); lola.pose({ ...ANIM.idle(t), ...poseAmasar(lola, p, t) });
    [[vec[5], LZ.x - 1.4, LZ.z - 1.6], [vec[6], LZ.x + 1.2, LZ.z - 1.9]].forEach(([c, x, z], i) => { put(c, x + 0.5 * u * (i ? -1 : 1), z, i ? -PI / 2 : PI / 2);
      c.setFace('feliz'); c.pose({ ...ANIM.step(c, 0.5 * u + 0.3, { swing: 0.4 }), head: [0.03, i ? 0.6 : -0.6, 0] }); }); },
  post(t) { ayer.poner(camera, 0, 0.66); recuerdo.poner(camera, 1); },
  cam: [{ pos: [LZ.x + 0.9, 1.3, LZ.z + 2.5], look: [LZ.x, 0.72, LZ.z], fov: 42 }, { pos: [LZ.x + 0.6, 1.25, LZ.z + 2.2], look: [LZ.x, 0.73, LZ.z], fov: 42 }] });
sfx(T_FL, 'riser', 0.18);

// 7 · "Salí a preguntar."  (la calle: Lola sale decidida)
plano({ t: F[7].start, set: calleA, cast: [lola],
  on(t) { camina(lola, -1.5, 0.35, PI / 2 + 0.25, t, F[7].start - 0.35, 1.6, {}, 1.35); lola.setFace('picara'); },
  cam: [{ pos: [-0.2, 1.05, 3.0], look: [-1.1, 0.75, 0.35], fov: 44 }, { pos: [0.1, 1.03, 2.7], look: [-0.15, 0.75, 0.15], fov: 44 }] });
sfx(F[7].start, 'whoosh', 0.35); for (let n = 0; n < 3; n++) sfx(F[7].start + 0.1 + n * 0.3, 'step', 0.35);

// 8 · "El panadero dijo que sueno igual que siempre."  (acomoda el pan sin mirarla, se encoge de hombros, sonrisa)
const MO = pan.anchors.mostrador, PM = puestoEn(pana, MO.y + 0.13), PX = MO.x + 0.2, PZ = MO.z - PM.z, LP = { x: PX + 0.1, z: MO.z + 0.62 };
const T_IGUAL = E.palabra(8, 'igual', 'same');
plano({ t: F[8].start, set: pan, cast: [pana],
  on(t, u, kk) { put(pana, PX, PZ, 0); const s = t > T_IGUAL; pana.setFace(Math.floor(t * 6) % 3 === 0 && !s ? 'hablando' : 'feliz');
    pana.pose({ ...ANIM.idle(t), ...(s ? ANIM.shrug() : { armL: [-0.8 + 0.15 * sin(t * 5), 0, 0.12], armR: [-0.8 - 0.15 * sin(t * 5), 0, -0.12] }), head: [s ? 0.05 : 0.42, 0.08 * sin(t * 2), s ? 0.14 : 0] });
    put(lola, LP.x, LP.z, PI); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [-0.12, 0, 0] })); },
  cam: [{ pos: [LP.x - 1.05, 1.32, LP.z + 0.75], look: [PX + 0.05, 1.08, PZ], fov: 44 }, { pos: [LP.x - 0.98, 1.3, LP.z + 0.62], look: [PX + 0.05, 1.08, PZ], fov: 44 }] });
sfx(F[8].start, 'whoosh', 0.3); sfx(T_IGUAL, 'puff', 0.25);

// 9 · "El cartero, que siempre hablé así."  (pasa caminando, habla sin frenar y sin mirarla; ella lo sigue con la cabeza)
plano({ t: F[9].start, set: calleA, cast: [cart, lola],
  on(t, u, kk) { const x = -1.7 + 1.15 * u; put(cart, x, 0.75, PI / 2); cart.setFace(Math.floor(t * 7) % 2 ? 'hablando' : 'feliz');
    cart.pose({ ...ANIM.step(cart, x + 1.9, { swing: 0.42 }), ...(kk > 0.35 ? { armR: [0, 0, -0.9 - 0.4 * sin(t * 8)] } : {}), head: [0.05, 0, 0] });
    put(lola, 0.55, 0.15, hacia({ x: 0.55, z: 0.15 }, { x, z: 0.75 })); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { armL: [-0.6, 0, 0.3], armR: [-0.6, 0, -0.3] })); },
  cam: [{ pos: [-0.3, 1.25, 3.7], look: [-0.45, 0.95, 0.45], fov: 46 }, { pos: [-0.15, 1.23, 3.45], look: [-0.25, 0.95, 0.45], fov: 46 }] });
sfx(F[9].start, 'whoosh', 0.3); for (let n = 0; n < 4; n++) sfx(F[9].start + 0.15 + n * 0.36, 'step', 0.3);

// 10 · "La alcaldesa ni levantó la vista del papel."  (sella papeles con la cabeza gacha; Lola le habla con las manos)
const ES = des.anchors.escritorio, AD = { x: 0, z: ES.z - 0.75 }, LD = { x: 0.05, z: ES.z + 0.72 };
const sellos = [0.35, 0.75, 1.15, 1.55, 1.95].map(s => F[10].start + s).filter(s => s < F[10].end - 0.1);
plano({ t: F[10].start, set: des, cast: [alc, lola], ver: [papel],
  on(t) { put(alc, AD.x, AD.z, 0); alc.setFace('aburrida'); const sl = sellos.reduce((a, s) => Math.max(a, bell(t, s - 0.2, s + 0.12)), 0);
    alc.pose({ ...ANIM.idle(t), armR: [-0.7 - 0.9 * sl, 0, -0.05], armL: [-0.55, 0, 0.1], head: [0.5, 0.05 * sin(t * 1.5), 0] });
    put(lola, LD.x + 0.25, LD.z, PI - 0.2); lola.setFace(Math.floor(t * 7) % 2 ? 'hablando' : 'enojada'); lola.pose(lolaIdle(t, ANIM.talk(t, 1))); },
  post() { papel.position.set(ES.x + 0.05, ES.y + 0.006, ES.z - 0.12); },
  cam: [{ pos: [-0.85, 1.35, ES.z + 0.95], look: [0.05, 0.92, AD.z + 0.2], fov: 44 }, { pos: [-0.75, 1.33, ES.z + 0.8], look: [0.05, 0.92, AD.z + 0.2], fov: 44 }] });
sfx(F[10].start, 'whoosh', 0.3); sellos.forEach(s => sfx(s, 'thud', 0.3));

// 11a · "Tito, mi paloma,…"  (Tito en la mano de Lola la mira raro: inclina la cabeza)
const T_NO = E.palabra(11, 'no', 'didn');
const PT = { x: LZ.x, z: LZ.z };
const titoMano = (t, o = {}) => { posar(tito, lola, 'manoR', { giro: -0.6 }); tito.anim(t, { mira: [0.1, 0.4], ...o }); };
plano({ t: F[11].start, set: plz, cast: [lola], ver: [tito.g],
  on(t) { put(lola, PT.x, PT.z, 0.3); lola.setFace('feliz'); lola.pose(lolaIdle(t, { armR: [-1.35, 0, -0.08], head: [0.08, -0.4, 0] })); },
  post(t, u, kk) { titoMano(t); tito.hd.rotation.z = 0.55 * sm(kk, 0.3, 0.6); },
  cam: [{ pos: [PT.x + 0.15, 1.08, PT.z + 1.55], look: [PT.x - 0.15, 0.85, PT.z + 0.2], fov: 42 }, { pos: [PT.x + 0.12, 1.06, PT.z + 1.38], look: [PT.x - 0.15, 0.86, PT.z + 0.2], fov: 42 }] });
sfx(F[11].start + 0.1, 'whoosh', 0.25);
// 11b · "…no me reconoció."  (se va volando al hombro de otro vecino; Lola, triste)
const VT = { x: PT.x - 1.05, z: PT.z - 0.55 };
plano({ t: T_NO - 0.05, set: plz, cast: [lola, vec[7]], ver: [tito.g],
  on(t, u, kk) { put(lola, PT.x, PT.z, 0.3); lola.setFace(kk > 0.5 ? 'triste' : 'sorprendida'); lola.pose(lolaIdle(t, { armR: [-1.35 * (1 - sm(kk, 0.4, 0.8)), 0, -0.08], head: [0.05, -0.6 * sm(kk, 0.2, 0.6), 0] }));
    put(vec[7], VT.x, VT.z, 0.5); vec[7].setFace('feliz'); vec[7].pose({ ...ANIM.idle(t, 3), head: [0.05, 0.3, 0] }); },
  post(t, u, kk) { lola.hand('R', _a); vec[7].parts.torso.localToWorld(_b.set(vec[7].dims.torW * 0.3, vec[7].dims.tor + 0.005, 0));
    const t0 = T_NO + 0.05, t1 = Math.min(t0 + 0.65, F[11].end - 0.2);
    if (t < t1) vuelo(tito, t, t0, t1, [_a.x, _a.y + lola.dims.armW * 0.5, _a.z], [_b.x, _b.y, _b.z], { alto: 0.35 });
    else { posar(tito, vec[7], 'hombroL'); tito.anim(t, { mira: [0.1, -0.3] }); } },
  cam: [{ pos: [PT.x + 0.55, 1.2, PT.z + 2.1], look: [PT.x - 0.55, 0.95, PT.z - 0.2], fov: 44 }, { pos: [PT.x + 0.45, 1.18, PT.z + 1.9], look: [PT.x - 0.6, 0.97, PT.z - 0.25], fov: 44 }] });
sfx(T_NO + 0.05, 'whoosh', 0.35); sfx(T_NO + 0.1, 'puff', 0.25);

// 12 · "Busqué mi voz vieja por todo el pueblo."  (camina por la calle con la mano de visera, mirando a todos lados)
plano({ t: F[12].start, set: calleA, cast: [lola, vec[8]],
  on(t, u) { const x = -2.0 + 0.95 * u; put(lola, x, 0.3, PI / 2 - 0.35); lola.setFace('picara');
    lola.pose({ ...ANIM.step(lola, x + 2.0, { swing: 0.35 }), armR: [-2.45, 0, 0.5], head: [-0.05, 0.6 * sin(u * 2.8), 0] });
    put(vec[8], 2.2, -1.2, -0.4); vec[8].setFace('neutral'); vec[8].pose({ ...ANIM.idle(t, 5), head: [0.05, 0.2 * sin(t), 0] }); },
  cam: [{ pos: [0.4, 1.1, 2.9], look: [-1.0, 0.8, 0.3], fov: 44 }, { pos: [0.6, 1.08, 2.6], look: [-0.6, 0.8, 0.3], fov: 44 }] });
sfx(F[12].start, 'whoosh', 0.3); for (let n = 0; n < 4; n++) sfx(F[12].start + 0.1 + n * 0.42, 'step', 0.3);

// 13 · "En la panadería. En el bingo. En la plaza."  (tres mini-planos: busca detrás del mostrador, en el bolillero, en la plaza)
const T_BIN = E.palabra(13, 'bingo') - 0.12, T_PLZ = E.palabra(13, 'plaza', 'square') - 0.12;
plano({ t: F[13].start, set: pan, cast: [pana, lola],
  on(t, u, kk) { put(pana, PX, PZ, 0); pana.setFace('feliz'); pana.pose({ ...ANIM.idle(t), armL: [-0.8, 0, 0.1], armR: [-0.8, 0, -0.1], head: [0.4, 0, 0] });
    put(lola, LP.x - 0.35, LP.z + 0.1, -0.9); lola.setFace('picara'); lola.pose(lolaIdle(t, { lean: 0.12 * sm(kk, 0, 0.4), head: [0.3, 0.7 + 0.25 * sin(t * 4), 0], armL: [-0.7, 0, 0.1], armR: [-0.7, 0, -0.1] })); },
  cam: [{ pos: [LP.x - 1.35, 1.2, LP.z + 1.1], look: [LP.x - 0.2, 0.9, LP.z - 0.25], fov: 44 }, { pos: [LP.x - 1.2, 1.18, LP.z + 0.98], look: [LP.x - 0.2, 0.9, LP.z - 0.25], fov: 44 }] });
const BO = bin.anchors.bolillero, LB = { x: BO.x + 0.55, z: BO.z + 0.45 };
plano({ t: T_BIN, set: bin, cast: [lola],
  on(t, u, kk) { put(lola, LB.x, LB.z, 0.59); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { head: [-0.15 + 0.3 * sm(kk, 0.1, 0.5), -0.45, 0.1], eyes: [-0.9, 0.3], armR: [-0.2, 0, -0.1] })); },
  cam: [{ pos: [LB.x + 1.0, 1.25, LB.z + 1.5], look: [(LB.x + BO.x) / 2, 0.95, (LB.z + BO.z) / 2], fov: 44 }, { pos: [LB.x + 0.9, 1.23, LB.z + 1.35], look: [(LB.x + BO.x) / 2, 0.95, (LB.z + BO.z) / 2], fov: 44 }] });
plano({ t: T_PLZ, set: plz, cast: [lola],
  on(t, u, kk) { put(lola, LZ.x + 0.4, LZ.z - 0.4, 0.6 - 1.4 * sm(kk, 0.1, 0.8)); lola.setFace('enojada'); lola.pose(lolaIdle(t, { armR: [-2.45, 0, 0.5], head: [-0.05, 0, 0] })); },
  cam: [{ pos: [LZ.x + 0.9, 1.05, LZ.z + 1.7], look: [LZ.x + 0.3, 0.82, LZ.z - 0.4], fov: 44 }, { pos: [LZ.x + 0.8, 1.03, LZ.z + 1.5], look: [LZ.x + 0.3, 0.83, LZ.z - 0.4], fov: 44 }] });
sfx(F[13].start, 'whoosh', 0.3); sfx(T_BIN, 'whoosh', 0.3); sfx(T_PLZ, 'whoosh', 0.3);

// 14 · "Pegué carteles. 'Se busca voz'."  (pega el cartel en el poste de un manotazo; atrás, más postes empapelados)
const P0 = { x: POSTES[0][0], z: POSTES[0][1] }, LPo = { x: P0.x - 0.42, z: P0.z + 0.32 };
const T_PEGA = F[14].start + 0.25;
plano({ t: F[14].start, set: calleA, cast: [lola], ver: postes,
  on(t, u, kk) { put(lola, P0.x - 0.4, P0.z + 0.22, 0.45); lola.setFace(t > T_PEGA ? 'picara' : 'enojada'); const s = EASE.out(lin(t, F[14].start - 0.1, T_PEGA));
    lola.pose(lolaIdle(t, { armL: [-0.9 * s, 0, 1.0 * s], armR: [0, 0, -0.12], head: [0.02, -0.25, 0.05], torso: [0, 0.15 * s, 0] })); },
  post(t) { const c = postes[0].userData.cartel; c.scale.setScalar(1 + 0.05 * bell(t, T_PEGA - 0.02, T_PEGA + 0.12)); },
  cam: [{ pos: [P0.x + 0.1, 1.2, P0.z + 2.1], look: [P0.x - 0.2, 1.0, P0.z], fov: 44 }, { pos: [P0.x + 0.08, 1.18, P0.z + 1.85], look: [P0.x - 0.18, 1.0, P0.z], fov: 44 }] });
sfx(T_PEGA, 'thud', 0.45); sfx(T_PEGA + 0.05, 'tap', 0.3);

// 15 · "'Suena a nena. Un poco argentina'."  (primer plano de la letra chica del cartel; Lola asoma al costado, orgullosa)
plano({ t: F[15].start, set: calleA, cast: [lola], ver: postes,
  on(t) { put(lola, LPo.x - 0.05, LPo.z + 0.1, PI / 2 + 0.95); lola.setFace('picara'); lola.pose(lolaIdle(t, { head: [0.05, 0.25, 0.1] })); },
  zoom: 1, cam: [{ pos: [P0.x + 0.06, 1.0, P0.z + 1.0], look: [P0.x, 0.93, P0.z], fov: 38 }, { pos: [P0.x + 0.03, 0.99, P0.z + 0.88], look: [P0.x, 0.93, P0.z], fov: 38 }] });
sfx(F[15].start + 0.05, 'whoosh', 0.22);

// 16 · "Nadie llamó. Ni uno."  (sentada en la cama mirando el celular, que no suena; en "ni uno" lo sacude)
const T_NI = E.palabra(16, 'ni', 'not');
plano({ t: F[16].start, set: casa, cast: [lola], ver: [cel],
  on(t, u, kk) { put(lola, CAMA.x, CAMA.z, 0.2, sentada()); lola.setFace(t > T_NI ? 'enojada' : 'aburrida'); const sh = t > T_NI ? 0.12 * sin(t * 30) * (1 - sm(t, T_NI + 0.3, T_NI + 0.6)) : 0;
    lola.pose({ ...ANIM.idle(t), ...SENT, armR: [-1.65 + sh, 0, -0.3], armL: [-0.2, 0, 0.25], head: [0.3, 0, 0.05 * sin(t * 1.2)], lean: 0.04 }); },
  post() { enManoCel(cel, lola, 'R', { mira: lola.parts.head.getWorldPosition(_a) }); },
  cam: [{ pos: [CAMA.x + 0.5, 1.1, CAMA.z + 1.85], look: [CAMA.x, 0.82, CAMA.z], fov: 42 }, { pos: [CAMA.x + 0.42, 1.08, CAMA.z + 1.65], look: [CAMA.x, 0.83, CAMA.z], fov: 42 }] });
sfx(F[16].start, 'whoosh', 0.25); sfx(T_NI, 'clang', 0.3);

// ---- el subtítulo: calle (17-25), cenital y plaza (26-30). Ningún par de planos seguidos con el mismo encuadre y fondo ----
const SZ = { x: 0.2, z: 0.35 };                         // Lola en la calle
const VR = { x: 1.75, z: -0.45 };                         // vecino que la mira raro
const vecRaro = (t, kk = 0) => { put(vec[8], VR.x, VR.z, hacia(VR, SZ)); vec[8].setFace(kk > 0.4 ? 'sorprendida' : 'neutral');
  vec[8].pose({ ...ANIM.idle(t, 5), head: [0.05, 0, 0.18 * sm(kk, 0.2, 0.6)], lean: -0.04 * sm(kk, 0.2, 0.6) }); };
const miraSub = (t, extra = {}) => lola.pose(lolaIdle(t, { head: [0.5, 0, 0.05 * sin(t * 1.3)], eyes: [0, -0.85], armL: [0, 0, 0.1], armR: [0, 0, -0.1], ...extra }));
const viaje = (a, b, e) => ({ pos: a.pos.map((v, i) => lerp(v, b.pos[i], e)), look: a.look.map((v, i) => lerp(v, b.look[i], e)), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll || 0, b.roll || 0, e) });
// 17 · "Entonces miré para abajo."  (por encima del hombro, desde arriba: baja la cabeza hacia el centro de la pantalla)
plano({ t: F[17].start, set: calleA, cast: [lola],
  on(t, u, kk) { put(lola, SZ.x, SZ.z, 0); lola.setFace('neutral'); lola.pose(lolaIdle(t, { head: [0.55 * sm(kk, 0.1, 0.5), 0, 0], eyes: [0, -0.8] })); },
  cam: [{ pos: [SZ.x + 0.3, 1.5, SZ.z - 1.0], look: [SZ.x - 0.05, 0.35, SZ.z + 1.1], fov: 46 }, { pos: [SZ.x + 0.27, 1.45, SZ.z - 0.9], look: [SZ.x - 0.05, 0.33, SZ.z + 1.15], fov: 46 }] });
sfx(F[17].start + 0.1, 'whoosh', 0.25);
// 18 · "A la palabrita blanca que flota."  (contrapicado desde la altura del subtítulo: la cámara ES la palabra; ella mira a cámara desde arriba)
plano({ t: F[18].start, set: calleA, cast: [lola], zoom: 1,
  on(t) { put(lola, SZ.x, SZ.z, 0); lola.setFace('sorprendida'); miraSub(t, { head: [0.42, 0.06 * sin(t * 2), 0.08] }); },
  cam: [{ pos: [SZ.x + 0.05, 0.42, SZ.z + 1.25], look: [SZ.x, 0.98, SZ.z], fov: 46 }, { pos: [SZ.x + 0.12, 0.44, SZ.z + 1.05], look: [SZ.x, 0.98, SZ.z], fov: 46, roll: 0.06 }] });
sfx(F[18].start + 0.1, 'pop', 0.3);
// 19 · "Ella sabe todo lo que digo."  (plano general: chiquita, hablándole a la nada; un vecino la mira raro)
plano({ t: F[19].start, set: calleA, cast: [lola, vec[8]],
  on(t, u, kk) { put(lola, SZ.x, SZ.z, 0.15); lola.setFace(Math.floor(t * 7) % 2 ? 'hablando' : 'picara'); miraSub(t, { head: [0.4, 0.15 * sin(t * 2), 0.16], ...ANIM.talk(t, 2) }); vecRaro(t, kk); },
  cam: [{ pos: [-1.6, 1.9, 5.2], look: [0.6, 0.8, 0.0], fov: 44 }, { pos: [-1.3, 1.8, 4.8], look: [0.7, 0.8, 0.0], fov: 44 }] });
// 20 · "¿Quién me cambió la voz?"  (por encima del hombro, de costado: ella a la izquierda, el centro de la pantalla despejado)
plano({ t: F[20].start, set: calleA, cast: [lola],
  on(t, u, kk) { put(lola, SZ.x, SZ.z, 0); lola.setFace(Math.floor(t * 7) % 2 ? 'hablando' : 'enojada'); const d = sm(kk, 0, 0.3);
    miraSub(t, { head: [0.45, 0.1, 0], armR: [-0.85 * d, 0, -0.35 * d], armL: [-0.85 * d, 0, 0.35 * d], lean: 0.08 * d }); },
  cam: [{ pos: [SZ.x - 0.55, 1.35, SZ.z - 0.75], look: [SZ.x + 0.35, 0.5, SZ.z + 1.0], fov: 48 }, { pos: [SZ.x - 0.6, 1.32, SZ.z - 0.62], look: [SZ.x + 0.3, 0.48, SZ.z + 1.0], fov: 48 }] });
sfx(F[20].start + 0.05, 'tap', 0.3);
// 21a · "No contestó."  (primerísimo plano: los ojos, mirando abajo, esperando)
const T_COP = Math.min(E.palabra(21, 'solo', 'just'), F[21].end - 0.6) - 0.08;
plano({ t: F[21].start, set: calleA, cast: [lola], zoom: 1,
  on(t, u) { put(lola, SZ.x, SZ.z, 0); lola.setFace('aburrida'); miraSub(t, { head: [0.32, 0, 0.14 * sm(u, 0.2, 0.7)] }); },
  cam: [{ pos: [SZ.x + 0.03, 1.02, SZ.z + 0.95], look: [SZ.x, 0.97, SZ.z], fov: 30 }, { pos: [SZ.x + 0.02, 1.01, SZ.z + 0.8], look: [SZ.x, 0.97, SZ.z], fov: 30 }] });
// 21b · "Solo me copió…"  (tres cuartos en picado: lo señala abajo, fastidiada)
plano({ t: T_COP, set: calleA, cast: [lola],
  on(t, u, kk) { put(lola, SZ.x, SZ.z, 0.35); lola.setFace(Math.floor(t * 7) % 2 ? 'hablando' : 'enojada'); const d = sm(kk, 0, 0.25);
    miraSub(t, { armR: [-1.0 * d + 0.12 * sin(t * 12) * d, 0, 0.15], head: [0.45, 0.1, 0.1 * sin(t * 6)] }); },
  cam: [{ pos: [SZ.x + 1.2, 1.75, SZ.z + 1.3], look: [SZ.x + 0.1, 0.65, SZ.z + 0.1], fov: 44 }, { pos: [SZ.x + 1.0, 1.7, SZ.z + 1.2], look: [SZ.x + 0.1, 0.66, SZ.z + 0.1], fov: 44 }] });
sfx(T_COP, 'whoosh', 0.25);
// 22a · "Dije algo mal a propósito."  (secreto a cámara: frota las manos, cámara ladeada que se acerca)
const T_MUR = E.palabra(22, 'murci', 'spag', 'pasg') - 0.06;
plano({ t: F[22].start, set: calleA, cast: [lola, vec[8]],
  on(t, u, kk) { put(lola, SZ.x, SZ.z, -0.25); lola.setFace('picara'); vecRaro(t, 0.2);
    lola.pose(lolaIdle(t, { armR: [-1.05, 0, 0.42 + 0.08 * sin(t * 16)], armL: [-1.05, 0, -0.42 - 0.08 * sin(t * 16)], head: [0.12, 0.25, 0.1], eyes: [0.8, 0] })); },
  cam: [{ pos: [SZ.x - 0.7, 1.05, SZ.z + 1.9], look: [SZ.x + 0.1, 0.82, SZ.z], fov: 42, roll: -0.12 }, { pos: [SZ.x - 0.55, 1.03, SZ.z + 1.55], look: [SZ.x + 0.1, 0.83, SZ.z], fov: 42, roll: -0.1 }] });
for (let n = 0; n < 4; n++) sfx(F[22].start + 0.15 + n * 0.2, 'tap', 0.12);
// 22b · "Murciégalo."  (de frente, acercamiento rápido; guiño mirando el subtítulo)
plano({ t: T_MUR, set: calleA, cast: [lola], zoom: 1,
  on(t) { put(lola, SZ.x, SZ.z, 0); lola.setFace('guino'); miraSub(t, { head: [0.38, 0, -0.18] }); },
  cam: (t, u) => viaje({ pos: [SZ.x + 0.05, 1.12, SZ.z + 2.3], look: [SZ.x, 0.8, SZ.z], fov: 40 }, { pos: [SZ.x + 0.04, 1.08, SZ.z + 1.55], look: [SZ.x, 0.84, SZ.z], fov: 40 }, EASE.out(clamp(u / 0.45, 0, 1))) });
sfx(T_MUR + 0.05, 'pop', 0.3);
// 23 · "Me corrigió."  (perfil: el dedo estirado al centro de la pantalla; la imagen se sacude)
const T_COR = F[23].start + 0.12;
plano({ t: F[23].start, set: calleA, cast: [lola], zoom: 1,
  on(t) { put(lola, SZ.x, SZ.z, PI / 2); lola.setFace('enojada'); const d = EASE.out(lin(t, F[23].start - 0.05, T_COR));
    lola.pose(lolaIdle(t, { armR: [-1.45 * d, 0, 0.05 * d], head: [0.22, 0, 0], lean: 0.05 * d })); },
  cam: (t, u, kk) => { const s = t >= T_COR && t < T_COR + 0.1 ? (Math.round(t * 30) % 2 ? 1 : -1) : 0;
    const c = viaje({ pos: [SZ.x + 0.2, 0.97, SZ.z + 2.1], look: [SZ.x + 0.2, 0.84, SZ.z], fov: 42 }, { pos: [SZ.x + 0.19, 0.96, SZ.z + 1.92], look: [SZ.x + 0.19, 0.85, SZ.z], fov: 42 }, kk);
    c.pos[0] += 0.035 * s; c.pos[1] -= 0.025 * s; c.look[0] += 0.03 * s; c.roll = 0.03 * s; return c; } });
sfx(T_COR, 'thud', 0.45); sfx(T_COR + 0.02, 'tap', 0.4);
// 24 · "Qué pesada."  (burla, desde abajo y de costado; atrás el vecino no entiende nada)
plano({ t: F[24].start, set: calleA, cast: [lola, vec[8]],
  on(t, u, kk) { put(lola, SZ.x, SZ.z, -0.35); lola.setFace('guino'); const d = sm(kk, 0, 0.25); vecRaro(t, 1);
    lola.pose(lolaIdle(t, { armL: [-0.25 * d, 0, 2.45 * d + 0.12 * sin(t * 14)], armR: [-0.25 * d, 0, -2.45 * d - 0.12 * sin(t * 14)], head: [0.3, 0, 0.22 * sin(t * 9)], eyes: [0, -0.6] })); },
  cam: [{ pos: [SZ.x - 1.05, 0.55, SZ.z + 1.6], look: [SZ.x + 0.4, 0.95, SZ.z - 0.3], fov: 50 }, { pos: [SZ.x - 0.95, 0.55, SZ.z + 1.45], look: [SZ.x + 0.4, 0.97, SZ.z - 0.3], fov: 50 }] });
sfx(F[24].start + 0.05, 'puff', 0.3);
// 25 · "Ahí entendí."  (zoom rápido a la cara; "!" sobre la cabeza)
plano({ t: F[25].start, set: calleA, cast: [lola], ver: [excl], zoom: 1,
  on(t, u, kk) { put(lola, SZ.x, SZ.z, 0.5); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { head: [-0.08, -0.3, 0], y: 0.03 * bell(kk, 0.1, 0.35) })); },
  post(t, u, kk) { lola.headTop(_a); excl.position.set(_a.x, _a.y + 0.22, _a.z); excl.quaternion.copy(camera.quaternion); excl.scale.setScalar(Math.max(0.001, EASE.back(lin(kk, 0.1, 0.3)))); },
  cam: (t, u) => viaje({ pos: [SZ.x + 1.4, 1.25, SZ.z + 2.2], look: [SZ.x, 0.95, SZ.z], fov: 44 }, { pos: [SZ.x + 0.85, 1.12, SZ.z + 1.3], look: [SZ.x, 0.97, SZ.z], fov: 44 }, EASE.out(clamp(u / 0.3, 0, 1)) * 0.9 + 0.1 * clamp(u, 0, 1)) });
sfx(F[25].start + 0.05, 'whoosh', 0.35); sfx(F[25].start + 0.1 * (F[25].end - F[25].start), 'pop', 0.45);
// 26 · "Alguien de afuera lo decidió por mí."  (cenital, en la plaza: mira para arriba, afuera del cuadro; la cámara gira)
plano({ t: F[26].start, set: plz, cast: [lola], zoom: 1,
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0.4 * kk); const g = sm(kk, 0.1, 0.5); lola.setFace(g > 0.5 ? 'picara' : 'neutral');
    lola.pose(lolaIdle(t, { head: [-0.75 * g, 0.4 * g, 0], eyes: [0.5 * g, 0.85 * g] })); },
  cam: (t, u, kk) => ({ pos: [LZ.x + 0.25 * cos(kk * 0.8), 3.3 - 0.4 * kk, LZ.z + 0.25 * sin(kk * 0.8) + 0.05], look: [LZ.x, 0.5, LZ.z], fov: 40, roll: 0.5 * kk }) });
sfx(F[26].start + 0.3, 'boom', 0.16);
// 27 · "A alguien no le gustaba cómo sonaba."  (plaza, plano medio de costado: brazos cruzados, ofendida)
plano({ t: F[27].start, set: plz, cast: [lola],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0.75); lola.setFace('enojada'); lola.pose({ ...ANIM.crossArms(t), head: [0.04, -0.6 + 0.25 * sm(kk, 0.4, 0.8), -0.1], eyes: [-0.5, 0] }); },
  cam: [{ pos: [LZ.x + 1.9, 1.15, LZ.z + 0.6], look: [LZ.x, 0.85, LZ.z], fov: 38 }, { pos: [LZ.x + 1.75, 1.12, LZ.z + 0.85], look: [LZ.x, 0.86, LZ.z], fov: 38 }] });
sfx(F[27].start + 0.05, 'whoosh', 0.22);
// 28 · "Fueron ustedes."  (push-in rápido a primer plano, dedo acusador a cámara)
plano({ t: F[28].start, set: plz, cast: [lola], zoom: 1,
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace('enojada'); const d = EASE.back(lin(kk, 0, 0.3));
    lola.pose(lolaIdle(t, { armR: [-1.55 * d, 0, 0.18 * d + 0.03 * sin(t * 10)], head: [0.0, 0.08, 0], lean: 0.04 * d })); },
  cam: (t, u) => viaje({ pos: [LZ.x + 0.05, 1.2, LZ.z + 3.4], look: [LZ.x, 0.82, LZ.z], fov: 40 }, { pos: [LZ.x + 0.04, 1.1, LZ.z + 1.65], look: [LZ.x, 0.86, LZ.z], fov: 40 }, EASE.out(clamp(u / 0.35, 0, 1))) });
sfx(F[28].start + 0.02, 'whoosh', 0.4); sfx(F[28].start + 0.15, 'thud', 0.4);
// 29 · "Lo pusieron en los comentarios."  (picado: señala para abajo; abajo aparecen los comentarios)
plano({ t: F[29].start, set: plz, cast: [lola], ver: gC,
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace(kk > 0.5 ? 'picara' : 'enojada'); const d = EASE.out(lin(kk, 0, 0.25));
    lola.pose(lolaIdle(t, { armR: [-0.55 * d, 0, 0.32 * d + 0.03 * sin(t * 8)], head: [-0.25, 0.05, 0], eyes: [0, 0.3] })); },
  post(t, u, kk) { const P = [[-0.42, -0.6], [0.4, -0.72], [-0.2, -0.86]];
    gC.forEach((g, i) => { const a = EASE.back(lin(kk, 0.15 + i * 0.16, 0.3 + i * 0.16)); enPantalla(g, camera, P[i][0], P[i][1] + 0.02 * sin(t * 3 + i), { dist: 1, escala: 0.62 * Math.max(0.001, a) }); g.visible = a > 0.01; }); },
  cam: [{ pos: [LZ.x + 0.1, 2.25, LZ.z + 1.6], look: [LZ.x, 0.6, LZ.z + 0.1], fov: 46 }, { pos: [LZ.x + 0.08, 2.15, LZ.z + 1.45], look: [LZ.x, 0.6, LZ.z + 0.1], fov: 46 }] });
[0.15, 0.31, 0.47].forEach(s => sfx(F[29].start + s * (F[29].end - F[29].start) + 0.05, 'pop', 0.3));

// 30 · "Bueno. Esta me gusta más."  (de costado y desde abajo, con el kiosco atrás: se encoge de hombros… y se toca el cuello, contenta)
const T_ESTA = E.palabra(30, 'esta', 'i');
plano({ t: F[30].start, set: plz, cast: [lola], ver: [ondas],
  on(t) { put(lola, LZ.x, LZ.z, -0.5); const g = t > T_ESTA; lola.setFace(g ? 'risa' : 'aburrida');
    lola.pose(lolaIdle(t, g ? { ...garganta(sm(t, T_ESTA, T_ESTA + 0.25), t), head: [0.02, 0, -0.12] } : ANIM.shrug())); },
  post(t) { ondasLola(t, { on: 0.9 * sm(t, T_ESTA + 0.1, T_ESTA + 0.35), vel: 1.3, dir: PI - 0.2 }); },
  cam: [{ pos: [LZ.x - 1.25, 0.7, LZ.z + 1.6], look: [LZ.x, 0.92, LZ.z], fov: 42 }, { pos: [LZ.x - 1.1, 0.7, LZ.z + 1.4], look: [LZ.x, 0.93, LZ.z], fov: 42 }] });
sfx(T_ESTA, 'pop', 0.3);

// 31 · "Grita mejor."  (toma aire; atrás, los vecinos se dan vuelta preocupados)
const ESP = [[-1.25, -1.5], [-0.42, -1.85], [0.42, -1.85], [1.25, -1.5], [-0.85, -2.65], [0.85, -2.65]];
const extra = [[pana, 1.95, -2.4], [cart, -1.95, -2.35], [alc, 0.0, -3.2]];
const pueblo = (t, f, pose = () => ({})) => { ESP.forEach(([dx, dz], i) => { const c = vec[i]; put(c, LZ.x + dx, LZ.z + dz, -dx * 0.12); c.setFace(typeof f === 'function' ? f(i) : f); c.pose({ ...ANIM.idle(t, i * 1.3), head: [0.03, 0.06 * sin(t + i), 0], ...pose(i) }); });
  extra.forEach(([c, dx, dz], j) => { put(c, LZ.x + dx, LZ.z + dz, -dx * 0.15); c.setFace(typeof f === 'function' ? f(6 + j) : f); c.pose({ ...ANIM.idle(t, 7 + j), ...pose(6 + j) }); }); };
const TODOS = [...vec.slice(0, 6), pana, cart, alc];
plano({ t: F[31].start, set: plz, cast: [lola, ...TODOS],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace('picara'); lola.pose({ ...lolaIdle(t), ...poseLlamar(t, sm(kk, 0.2, 0.9)) });
    pueblo(t, kk > 0.4 ? 'sorprendida' : 'neutral', i => ({ lean: -0.06 * sm(kk, 0.3, 0.8) })); },
  cam: [{ pos: [LZ.x + 0.15, 1.15, LZ.z + 2.4], look: [LZ.x, 0.95, LZ.z - 0.8], fov: 44 }, { pos: [LZ.x + 0.12, 1.13, LZ.z + 2.2], look: [LZ.x, 0.95, LZ.z - 0.8], fov: 44 }] });
sfx(F[31].start + 0.1, 'puff', 0.3);

// 32 · "¡Huss huss huss!"  (lo grita con todo: ondas enormes; el pueblo se echa para atrás)
{ const Gs = husses(32);
  trioHuss(32, { set: plz, cast: [lola, ...TODOS], ver: [ondas, gL[1]] }, [
    [{ pos: [LZ.x + 0.08, 1.12, LZ.z + 2.4], look: [LZ.x, 0.98, LZ.z], fov: 42 }, { pos: [LZ.x + 0.06, 1.11, LZ.z + 2.25], look: [LZ.x, 0.99, LZ.z], fov: 42 }],
    [{ pos: [LZ.x - 1.0, 1.5, LZ.z + 2.7], look: [LZ.x + 0.1, 0.95, LZ.z - 1.2], fov: 50 }, { pos: [LZ.x - 0.9, 1.55, LZ.z + 2.5], look: [LZ.x + 0.1, 0.95, LZ.z - 1.2], fov: 50 }],
    [{ pos: [LZ.x + 1.2, 0.55, LZ.z + 1.6], look: [LZ.x, 1.0, LZ.z], fov: 46 }, { pos: [LZ.x + 1.1, 0.55, LZ.z + 1.45], look: [LZ.x, 1.02, LZ.z], fov: 46 }],
  ], (t, j) => { put(lola, LZ.x, LZ.z, 0); lola.setFace('grito'); lola.pose({ ...lolaIdle(t), ...poseLlamar(t, 1), y: 0.03 * Math.abs(sin(t * 9)) });
      pueblo(t, 'sorprendida', i => ({ lean: -0.1, head: [-0.1, 0, 0.05 * sin(t * 20 + i)] })); },
  (t, j) => { ondasLola(t, { vel: 2.6, alcance: 0.7, lados: 2 }); pop(gL[1], lola, t, Gs[j] - 0.07, Infinity, { sube: 0.12, lado: j === 2 ? -0.15 : 0.12, s: 0.85 }); }); }

// 33 · "Pero si mañana sueno distinto…"  (dedo índice arriba: advertencia)
plano({ t: F[33].start, set: plz, cast: [lola],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace('picara'); const d = EASE.back(lin(kk, 0, 0.3));
    lola.pose(lolaIdle(t, { armR: [-0.5 * d, 0, -2.55 * d + 0.06 * sin(t * 6)], head: [0.02, 0, 0.1], eyes: [0, 0] })); },
  cam: [{ pos: [LZ.x + 0.2, 1.05, LZ.z + 2.0], look: [LZ.x, 0.82, LZ.z], fov: 40 }, { pos: [LZ.x + 0.16, 1.03, LZ.z + 1.75], look: [LZ.x, 0.83, LZ.z], fov: 40 }] });
sfx(F[33].start + 0.08, 'tap', 0.3);
// 34 · "Ya saben de quién es la culpa."  (los señala a ustedes, con guiño)
plano({ t: F[34].start, set: plz, cast: [lola],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace(kk > 0.4 ? 'guino' : 'picara'); const d = EASE.back(lin(kk, 0, 0.3));
    lola.pose(lolaIdle(t, { armR: [-1.55 * d, 0, 0.16 * d], head: [0.02, 0, 0.1 * sm(kk, 0.4, 0.7)] })); },
  cam: [{ pos: [LZ.x + 0.06, 1.08, LZ.z + 1.95], look: [LZ.x, 0.76, LZ.z], fov: 38 }, { pos: [LZ.x + 0.05, 1.07, LZ.z + 1.8], look: [LZ.x, 0.77, LZ.z], fov: 38 }] });
sfx(F[34].start + 0.1, 'whoosh', 0.3);

// 35 · "¡Huss huss huss!" (remate)  (todo el pueblo se tapa los oídos; Lola grita feliz; termina en el huss, sin negro)
{ const Gs = husses(35);
  trioHuss(35, { set: plz, cast: [lola, ...TODOS], ver: [ondas, ...gL] }, [
    [{ pos: [LZ.x + 0.06, 1.12, LZ.z + 2.3], look: [LZ.x, 0.98, LZ.z], fov: 42 }, { pos: [LZ.x + 0.04, 1.11, LZ.z + 2.15], look: [LZ.x, 0.99, LZ.z], fov: 42 }],
    [{ pos: [LZ.x + 1.5, 1.35, LZ.z - 0.4], look: [LZ.x - 0.1, 1.0, LZ.z - 2.0], fov: 48 }, { pos: [LZ.x + 1.4, 1.35, LZ.z - 0.5], look: [LZ.x - 0.1, 1.0, LZ.z - 2.0], fov: 48 }],
    [{ pos: [LZ.x + 0.1, 1.3, LZ.z + 1.45], look: [LZ.x, 1.02, LZ.z - 1.6], fov: 56 }, { pos: [LZ.x + 0.08, 1.28, LZ.z + 1.25], look: [LZ.x, 1.02, LZ.z - 1.6], fov: 56 }],
  ], (t, j) => { put(lola, LZ.x, LZ.z, 0); lola.setFace(t > Gs[2] + 0.35 ? 'risa' : 'grito'); lola.pose({ ...lolaIdle(t), ...poseLlamar(t, 1 - 0.6 * sm(t, Gs[2] + 0.35, Gs[2] + 0.7)), y: 0.03 * Math.abs(sin(t * 9)) });
      pueblo(t, i => (i % 3 === 1 ? 'ojos_cerrados' : 'enojada'), i => orejas(t, i * 1.7)); },
  (t, j) => { ondasLola(t, { vel: 2.6, alcance: 0.8, lados: 2, on: 1 - 0.7 * sm(t, Gs[2] + 0.5, Gs[2] + 1.0) });
    gL.forEach((b, n) => pop(b, lola, t, Gs[n] - 0.07, Infinity, { sube: [0.0, 0.0, 0.3][n], lado: [-0.26, 0.26, 0.0][n], s: [0.6, 0.6, 0.64][n] })); if (j === 1) gL.forEach(b => b.visible = false); });
  sfx(Gs[2] + 0.2, 'thud', 0.35); }

E.iniciar();
