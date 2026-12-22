// inthistown #2 — itt_celular (REESCRITO 21-dic, ~40 s): "En este pueblo todos caminan mirando el celular… menos yo." (ES y EN: la misma escena)
// PROMESA (frase 3, ~3,4 s): el de la tienda de celulares le da una semana para dejar de saltar frente a su vidriera. Pero/así que: la soga le
// corta las llamadas -> aprovecha la semana y salta el doble -> a la alcaldesa se le muere la batería justo enfrente -> levanta la vista (como tu
// papá cuando se corta el wifi) y salta con ella -> el jueves salta media plaza y nadie entra a la tienda -> el domingo él cruza la plaza: cero
// ventas -> Lola le vende una soga. PAGO: "Dejé de saltar frente a su vidriera. Ahora salta él." + trío (él salta, ella lo alienta).
// Un plano por frase u oración; los tríos son tres mini-planos (uno por golpe de la soga contra el piso). Todo sale de los tiempos de la voz.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { calle, plaza, cancha, cuadra, bingo, despacho, cartel, prepararRender, PROPS, localCelulares } from '/lib/pueblo.js';
import { crearEpisodio, PI, V, clamp, lerp, sm, lin, bell, hacia, nubes, textoMundo, faseRitmo, faseGolpes, aire, poseSaltar, celular, enManoCel, sogaDe } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const TX = { es: { cel: 'CELULARES', oferta: 'OFERTA', alc: 'ALCALDESA', ventas: 'VENTAS', kiosco: 'KIOSCO' },
             en: { cel: 'PHONES', oferta: 'SALE', alc: 'MAYOR', ventas: 'SALES', kiosco: 'KIOSK' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const G = () => new THREE.Group(), glow = PROPS.glow;
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };
const sin = Math.sin, cos = Math.cos;

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const calleD = E.set(calle(scene, { seed: 1 }));
// la tienda de celulares, enfrente de "mi" lugar en la plaza
const T0 = { x: -3.4, z: -8.6 };
const tienda = localCelulares({ cartel: TX.cel, oferta: TX.oferta }); tienda.group.position.set(T0.x, 0, T0.z); E.prop(tienda.group);
const TA = tienda.anchors, tw = v => ({ x: T0.x + v.x, z: T0.z + v.z });
const LZ = { x: -3.4, z: 2.4 };                       // donde salta Lola

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const due = E.actor(makeBlocky({ h: 1.34, skin: 0xc98a5c, shirt: 0x2b2f3a, pants: 0x3d6aa8, shoes: 0xffffff, hair: 0x241a2a, pelo: 'cresta', ropa: 'remera', mangas: 'cortas', gorro: 'auriculares', gorroColor: 0x2ec4b6, seed: 7.7 }));
{ const D = due.dims;                                   // credencial menta colgada del cuello
  due.parts.torso.add(rbox(D.torW * 0.24, D.tor * 0.2, 0.012, 0x2ec4b6, { x: -D.torW * 0.18, y: D.tor * 0.55, z: D.dep / 2 + 0.008, r: 0.004, shadow: false }));
  due.parts.torso.add(rbox(D.torW * 0.16, D.tor * 0.05, 0.014, 0xffffff, { x: -D.torW * 0.18, y: D.tor * 0.58, z: D.dep / 2 + 0.012, shadow: false })); }
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, gorro: 'sombrero', gorroColor: 0x3a2a55, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const abu = E.actor(makeBlocky(LOOKS.abuela));
const nen = [1].map(s => E.actor(makeBlocky(LOOKS.nene(s))));
const vec = [1, 2, 3, 5, 6, 8].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));

// ------------------------------------------------ utilería ------------------------------------------------
const H = nubes(scene, 90, 0xf6ecd8);
// sogas: la de Lola (rosa), la segunda de Lola (menta, sale de la mochila al final), una por vecino
const COLS = [0x3fa7d6, 0xffd23a, 0x6fc35a, 0xb96bff, 0xff8a1f, 0xe63946];
const sL = sogaDe(lola, { color: 0xff5a7a }); E.prop(sL.grupo);
const sD = sogaDe(due, { color: 0xff5a7a }); E.prop(sD.grupo);
const sA = sogaDe(alc, { color: 0xb96bff, mango: 0xffc145 }); E.prop(sA.grupo);
const sAbu = sogaDe(abu, { color: 0xff8fb1, mango: 0xffffff }); E.prop(sAbu.grupo);
const sV = vec.map((c, i) => { const s = sogaDe(c, { color: COLS[i], mango: COLS[(i + 3) % 6] }); E.prop(s.grupo); return s; });
const sN0 = sogaDe(nen[0], { color: 0xffd23a, mango: 0x3fa7d6 }); E.prop(sN0.grupo);
// celulares (uno por mano); el de la alcaldesa y el del dueño tienen pantalla dibujada
const cels = Array.from({ length: 6 }, (_, i) => E.prop(celular({ pantalla: [0x9fd8ff, 0x7dffd8, 0xffd0e6, 0xd8ccff, 0xfff1a8, 0xbfe9ff][i], color: [0x2b2f3a, 0xf4f4f4, 0xff5a7a, 0x3a3f8f, 0x2b2f3a, 0x6fc35a][i] })));
const pinta = {
  llamada(x, w, h, rota) { x.fillStyle = rota ? '#1d2233' : '#7dd3f0'; x.fillRect(0, 0, w, h);
    if (!rota) { x.fillStyle = '#ffd9a8'; x.fillRect(w * 0.22, h * 0.2, w * 0.56, h * 0.3); x.fillStyle = '#4a3222'; x.fillRect(w * 0.22, h * 0.16, w * 0.56, h * 0.08);
      x.fillStyle = '#1d2233'; x.fillRect(w * 0.34, h * 0.3, 18, 22); x.fillRect(w * 0.6, h * 0.3, 18, 22); x.fillRect(w * 0.4, h * 0.42, w * 0.2, 8); x.fillStyle = '#4f8fe0'; x.fillRect(w * 0.15, h * 0.5, w * 0.7, h * 0.3); }
    else { x.strokeStyle = '#ff5a7a'; x.lineWidth = 26; x.beginPath(); x.moveTo(w * 0.25, h * 0.32); x.lineTo(w * 0.75, h * 0.56); x.moveTo(w * 0.75, h * 0.32); x.lineTo(w * 0.25, h * 0.56); x.stroke();
      for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${0.1 + (i % 3) * 0.1})`; x.fillRect((i * 53) % w, (i * 97) % h, 30, 4); } }
    x.fillStyle = '#ff3b4f'; x.beginPath(); x.arc(w / 2, h * 0.9, 30, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(w / 2 - 16, h * 0.9 - 5, 32, 10); },
  bateria(x, w, h, nivel) { x.fillStyle = nivel < 0 ? '#050608' : '#1d2233'; x.fillRect(0, 0, w, h); if (nivel < 0) return;
    x.strokeStyle = '#ffffff'; x.lineWidth = 12; x.strokeRect(w * 0.22, h * 0.36, w * 0.5, h * 0.2); x.fillStyle = '#ffffff'; x.fillRect(w * 0.72, h * 0.42, 20, h * 0.08);
    x.fillStyle = '#ff3b4f'; x.fillRect(w * 0.22 + 14, h * 0.36 + 14, (w * 0.5 - 28) * Math.max(0.06, nivel), h * 0.2 - 28);
    x.fillStyle = '#ff3b4f'; x.font = '800 64px Montserrat, sans-serif'; x.textAlign = 'center'; x.fillText(Math.max(1, Math.round(nivel * 100)) + '%', w / 2, h * 0.72); },
  ventas(x, w, h) { x.fillStyle = '#1d2233'; x.fillRect(0, 0, w, h); x.fillStyle = '#7dffd8'; x.fillRect(0, 0, w, h * 0.12);
    x.textAlign = 'center'; x.fillStyle = '#ff5a7a'; x.font = '800 190px Montserrat, sans-serif'; x.fillText('0', w / 2, h * 0.52);
    x.fillStyle = '#ffffff'; let px = 56; x.font = `800 ${px}px Montserrat, sans-serif`; const tw2 = x.measureText(TX.ventas).width; if (tw2 > w * 0.86) { px *= w * 0.86 / tw2; x.font = `800 ${px}px Montserrat, sans-serif`; } x.fillText(TX.ventas, w / 2, h * 0.66);
    x.strokeStyle = '#ff5a7a'; x.lineWidth = 10; x.beginPath(); x.moveTo(w * 0.15, h * 0.78); x.lineTo(w * 0.4, h * 0.82); x.lineTo(w * 0.6, h * 0.86); x.lineTo(w * 0.85, h * 0.94); x.stroke(); },
};
const celD = E.prop(celular({ dibujo: (x, w, h) => pinta.llamada(x, w, h, false), s: 1.6 }));
const celA = E.prop(celular({ dibujo: (x, w, h) => pinta.bateria(x, w, h, 0.05), color: 0xffc145, s: 1.25 }));
let estA = null, estD = null;
const pantallaA = n => { const s = n < 0 ? -1 : n > 0.03 ? 0.05 : 0.01; if (s !== estA) { estA = s; celA.redibujar((x, w, h) => pinta.bateria(x, w, h, s)); } };
const pantallaD = s => { if (s !== estD) { estD = s; celD.redibujar((x, w, h) => s === 'ventas' ? pinta.ventas(x, w, h) : pinta.llamada(x, w, h, s === 'rota')); } };
// luz de pantalla sobre las caras (solo en planos cercanos)
const luzCel = E.prop(G()); const luces = [0, 1, 2].map(() => { const l = new THREE.PointLight(0x9fd8ff, 0, 0.9, 1.6); luzCel.add(l); return l; });
const iluminar = (lista, k = 1) => luces.forEach((l, i) => { const c = lista[i]; l.intensity = c ? 0.9 * k : 0; if (c) l.position.copy(c.position).add(V(0, 0.04, 0)).addScaledVector(V(0, 0, 1).applyQuaternion(c.quaternion), 0.1); });

// pose de mirar el celular (parado o caminando: el brazo del celular no se balancea)
const MIRA = [-1.3, 0, 0.24];
function conCel(c, t, kk = 0, o = {}) {
  const w = o.walk !== undefined ? { walk: o.walk, swing: o.swing ?? 0.42 } : {};
  const comp = o.walk !== undefined ? sin(o.walk * 2 * PI - 0.4) * (o.swing ?? 0.42) * 0.85 : 0;
  return { ...(o.walk !== undefined ? {} : ANIM.idle(t, kk)), ...w, armR: [MIRA[0] + comp + 0.03 * sin(t * 2 + kk), 0, MIRA[2]], armL: o.walk !== undefined ? [0, 0, 0.05] : [-0.12 + 0.04 * sin(t * 1.3 + kk), 0, 0.06],
    head: [0.5 + 0.04 * sin(t * 1.7 + kk), 0.06 * sin(t * 0.6 + kk), 0.04 * sin(t * 0.9 + kk)], torso: [0.06, 0.03 * sin(t * 0.8 + kk), 0], ...(o.extra || {}) };
}
// saltadores: [c, soga, x, z, yaw, vueltas/s, desfase, opciones]
function saltan(lista) { const fs = new Map();
  return { on(t) { for (const [c, s, x, z, yaw, v, ph, o = {}] of lista) { const f = faseRitmo(t, v, ph); fs.set(c, f); put(c, x, z, yaw); if (o.cara) c.setFace(typeof o.cara === 'function' ? o.cara(t, f) : o.cara); c.pose({ ...poseSaltar(c, f, t, { k: ph * 7, ...o }), ...(o.extra || {}) }); } },
           post() { for (const [c, s, , , , v] of lista) s.girar(fs.get(c), { vel: v }); } }; }
/** Golpes de soga contra el piso (sonido) para un saltador a v vueltas/s entre t0 y t1. */
const sfxSaltos = (t0, t1, v, ph = 0, vol = 0.28, nombre = 'tap') => { for (let n = Math.ceil(t0 * v + ph - 0.5); (n + 0.5 - ph) / v < t1; n++) { const tt = (n + 0.5 - ph) / v; if (tt >= t0) sfx(tt, nombre, vol); } };

// --- estrellitas del golpe contra el poste, "huss" que vuela hacia el teléfono ---
const estrellas = E.prop(G()); const estP = []; for (let i = 0; i < 4; i++) { const m = rbox(0.07, 0.07, 0.03, glow(0xffd23a, 1.2), { r: 0.015, rz: PI / 4, shadow: false }); estrellas.add(m); estP.push(m); }
const hussV = E.prop(G()); const hussP = [0, 1, 2].map(() => { const m = textoMundo('huss', { alto: 0.32 }); hussV.add(m); return m; });
// ------------------------------------------------ planos ------------------------------------------------
/** v4: la cabeza es más alta; en planos cercanos abre el fov para que no se corte arriba (como itt_perro). */
const abrir = c => { const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]); if (!(d < 2.2 && c.fov)) return c; const q = clamp((2.2 - d) / 0.8, 0.3, 1);
  return { ...c, fov: c.fov * (1 + 0.16 * q), look: [c.look[0], c.look[1] + 0.07 * q, c.look[2]] }; };
const plano = d => { if (Array.isArray(d.cam)) d.cam = d.cam.map(c => (c && c.pos && c.look ? abrir(c) : c)); const on = d.on, post = d.post; d.on = (t, u, kk, dd) => { if (on) on.call(d, t, u, kk, dd); H.update(t); tienda.update(t); };
  d.post = (t, u, kk, dd) => { luces.forEach(l => l.intensity = 0); if (post) post.call(d, t, u, kk, dd); }; return E.plano(d); };
/** Tres mini-planos para un "huss huss huss" (golpe = la soga pega en el piso). on(t, f, j, u, kk) posa con la fase f; post(t, f, j). */
function trioHuss(i, base, cams, on, post, { amp = 0.03, pos = null, vol = 0.6, vel = 2.2, pufN = 6 } = {}) {
  const Gs = husses(i), ini = [Gs[0] - 0.20, Gs[1] - 0.09, Gs[2] - 0.05];   // huss fijo (0,59 s): mini-planos de ~9 y ~6 cuadros
  Gs.forEach((g, j) => { const pp = typeof pos === 'function' ? pos(j) : pos; if (pp) H.puf(g, pp, { n: pufN, r: 0.34, size: 0.07, sube: 0.08, dur: 0.5, hasta: j < 2 ? ini[j + 1] : Infinity }); sfx(g, 'thud', vol); sfx(g - 0.12, 'whoosh', 0.3); });
  const fase = t => faseGolpes(t, Gs, vel);
  cams.forEach((cam, j) => plano({ ...base, ...(base.porGolpe ? base.porGolpe(j) : {}), t: ini[j], cam, golpes: [[Gs[j], amp]],
    on: (t, u, kk) => on(t, fase(t), j, u, kk), post: t => post(t, fase(t), j) }));
  return Gs;
}
const LO = 'lola';
const lolaSalta = (t, f, o = {}) => { put(lola, o.x ?? LZ.x, o.z ?? LZ.z, o.yaw ?? 0); lola.pose({ ...poseSaltar(lola, f, t, o), ...(o.extra || {}) }); };
/** Lola parada con los mangos en la mano, la soga quieta en el piso delante de los pies. */
const lolaQuieta = (t, extra = {}) => ({ ...ANIM.idle(t), armL: [-0.15, 0, 0.32], armR: [-0.15, 0, -0.32], ...extra });



// ================================================ 0 · EL GANCHO ================================================
// INTRO (FORMULA_PRIMEROS_4S): cortes SECOS al empezar una palabra; cámara siempre moviéndose.
//   P1 0 → "mirando/staring": la calle, todos caminan mirando el celular y LOLA salta la soga adelante (Lola en el cuadro 0).
//   P2 → "menos/except": uno se da contra la farola mirando el teléfono (la rareza, de cerca).
//   P3 → promesa: Lola en la plaza, la soga en la mano, a cámara.
const T_MIR = E.palabra(0, 'mirando', 'staring') - 0.05;
const T_MENOS = E.palabra(0, 'menos', 'except') - 0.05;
const CAM0 = [[vec[0], -1.2, 0.55, 0], [vec[1], -2.6, -0.1, 1], [vec[2], -3.9, 0.45, 2], [vec[3], -5.3, -0.05, 3], [vec[4], -6.6, 0.5, 4]];
const LS = { x: 0.3, z: 2.3 };
plano({ t: 0, set: calleD, cast: [lola, ...CAM0.map(c => c[0])], ver: [...cels.slice(0, 5), sL.grupo],
  on(t) { CAM0.forEach(([c, x0, z, i]) => { const v = 0.82 + 0.07 * i, x = x0 + v * t; put(c, x, z, PI / 2 + 0.05 * sin(i * 2)); c.setFace(i === 2 ? 'aburrida' : i === 4 ? 'feliz' : 'neutral');
    c.pose(conCel(c, t, i, { walk: x / c.stride(0.4), swing: 0.4 })); });
    const f = faseRitmo(t, 2.1, 0.3); this._f = f; lola.setFace(aire(f) > 0.3 ? 'risa' : 'picara'); lolaSalta(t, f, { h: 0.14, x: LS.x, z: LS.z, yaw: hacia(LS, { x: 2.3, z: 4.2 }) }); },
  post() { CAM0.forEach(([c, , , i]) => enManoCel(cels[i], c, 'R')); sL.girar(this._f, { vel: 2.1 }); },
  zoom: 1, cam: [{ pos: [2.2, 1.7, 4.4], look: [-1.6, 0.85, 0.9], fov: 40 }, { pos: [2.2, 1.55, 3.9], look: [-1.2, 0.85, 0.9], fov: 40 }] });
sfx(0.05, 'tap', 0.4); for (let n = 0; n < 3; n++) sfx(0.2 + n * 0.45, 'step', 0.35); sfxSaltos(0, T_MIR, 2.1, 0.3, 0.25);

// P2 · "…mirando el celular…"  (de cerca: uno se da contra la farola mirando el teléfono)
const POSTE = 4.6, T_BONK = T_MIR + 0.32;
plano({ t: T_MIR, set: calleD, cast: [vec[3]], ver: [cels[3], estrellas],
  on(t) { const c = vec[3], s = t - T_BONK, xs = POSTE - 0.065 - c.dims.dep * 0.5 - 0.05, v = 1.0;
    const x = s < 0 ? xs + v * s : xs - 0.22 * EASE.out(lin(s, 0, 0.35)); put(c, x, 0.95, PI / 2);
    c.setFace(s < 0 ? 'neutral' : 'sorprendida');
    c.pose(s < 0 ? conCel(c, t, 3, { walk: x / c.stride(0.4), swing: 0.4 }) : { ...ANIM.idle(t), armR: [-0.5, 0, -0.5], armL: [-0.3, 0, 0.6], head: [-0.25 + 0.1 * sin(s * 30) * Math.exp(-6 * s), 0, 0.12 * sin(s * 14)], lean: -0.25 * Math.exp(-4 * s), y: 0.03 * bell(s, 0, 0.25) });
    estP.forEach((m, i) => { m.visible = s > 0 && s < 1.5; const a = t * 5 + i * PI / 2; m.position.set(x + 0.05 + 0.2 * cos(a), 1.5 + 0.04 * sin(a * 2), 0.95 + 0.2 * sin(a)); m.rotation.z = t * 6; }); },
  post(t) { if (t < T_BONK) enManoCel(cels[3], vec[3], 'R'); else { const s = t - T_BONK; cels[3].position.set(POSTE - 0.45 - 0.3 * s, Math.max(0.03, 0.9 + 1.6 * s - 4.9 * s * s), 1.15 + 0.4 * s); cels[3].rotation.set(s * 12, s * 7, 0); } },
  zoom: 1, cam: [{ pos: [POSTE + 0.05, 1.05, 3.9], look: [POSTE - 0.3, 1.0, 0.95], fov: 40 }, { pos: [POSTE + 0.0, 1.05, 3.4], look: [POSTE - 0.3, 1.02, 0.95], fov: 40 }], golpes: [[T_BONK, 0.03]] });
sfx(T_BONK, 'clang', 0.7); sfx(T_BONK + 0.02, 'boom', 0.3);

// P3 · "…menos yo."  (Lola en la plaza, la soga en la mano, a cámara)
plano({ t: T_MENOS, set: plz, cast: [lola], ver: [tienda.group, sL.grupo],
  on(t, u) { put(lola, LZ.x, LZ.z, 0.08); lola.setFace(u > 0.45 ? 'guino' : 'picara'); lola.pose(lolaQuieta(t, { head: [0.04, -0.06, 0.16 * sm(u, -0.1, 0.25)], hips: [0, 0, 0.07], y: 0.025 * Math.abs(sin(u * 9)) * (u < 0.35 ? 1 : 0) })); },
  post() { sL.girar(0.4, { vel: 0 }); },
  cam: [{ pos: [LZ.x + 0.35, 0.92, LZ.z + 2.0], look: [LZ.x, 0.78, LZ.z], fov: 32 }, { pos: [LZ.x + 0.25, 0.88, LZ.z + 1.6], look: [LZ.x, 0.8, LZ.z], fov: 32 }] });
sfx(T_MENOS, 'whoosh', 0.45); sfx(T_MENOS + 0.1, 'pop', 0.5);

// 2 · trío (después de la promesa): salta igual; la soga pega tres veces en el piso
trioHuss(2, { set: plz, cast: [lola], ver: [tienda.group, sL.grupo] }, [
  [{ pos: [LZ.x + 0.3, 0.62, LZ.z + 2.6], look: [LZ.x, 0.62, LZ.z], fov: 38 }, { pos: [LZ.x + 0.25, 0.6, LZ.z + 2.3], look: [LZ.x, 0.62, LZ.z], fov: 38 }],
  [{ pos: [LZ.x - 2.5, 0.42, LZ.z + 0.9], look: [LZ.x, 0.82, LZ.z], fov: 42 }, { pos: [LZ.x - 2.3, 0.42, LZ.z + 0.75], look: [LZ.x, 0.84, LZ.z], fov: 42 }],
  [{ pos: [LZ.x - 1.5, 2.3, LZ.z + 1.9], look: [LZ.x, 0.5, LZ.z], fov: 38 }, { pos: [LZ.x - 1.3, 2.15, LZ.z + 1.7], look: [LZ.x, 0.5, LZ.z], fov: 38 }],
], (t, f) => { lola.setFace(aire(f) > 0.3 ? 'risa' : 'picara'); lolaSalta(t, f, { h: 0.15 }); }, (t, f) => sL.girar(f, { vel: 2.2 }),
{ pos: [LZ.x, 0.03, LZ.z + 0.05], vol: 0.55 });

// ================================================ 1 · LA PROMESA (frase 2, antes del primer trío) ================================================
// "Pero el de los celulares"  (contrapicado: el dueño en la puerta, brazos en jarra, la fila entra mirando el teléfono)
// "me dio una semana"  (sale a los gritos, señalando)   "para dejar de saltar frente a su vidriera."  (desde adentro de la vidriera hasta Lola)
const PD = tw(TA.puerta), PDU = tw(TA.duenio);
const T_UNA = E.palabra(1, 'una', 'one') - 0.05, T_SALTAR = E.palabra(1, 'saltar', 'jumping') - 0.05;
const FILAT = [[vec[0], 0.5, 1.2, 0], [vec[2], 0.9, 2.1, 2], [vec[5], 0.6, 3.0, 5]];
plano({ t: F[1].start, set: plz, cast: [due, ...FILAT.map(f => f[0])], ver: [tienda.group, cels[0], cels[2], cels[5]],
  on(t, u) { put(due, PD.x - 0.55, PD.z + 0.25, 0.25); due.setFace('enojada'); due.pose({ ...ANIM.hipHands(t), head: [-0.12, 0.15 * sin(t * 0.8), 0.05], torso: [-0.1, 0.05 * sin(t), 0], y: 0.02 * Math.abs(sin(t * 3)) });
    FILAT.forEach(([c, dx, dz, i]) => { const x = PD.x + dx, z = PD.z + dz - 0.25 * u; put(c, x, z, PI + 0.1); c.setFace('neutral'); c.pose(conCel(c, t, i, { walk: (dz - 0.25 * u) / c.stride(0.3), swing: 0.3 })); }); },
  post() { FILAT.forEach(([c, , , i]) => enManoCel(cels[i], c, 'R')); },
  zoom: 1, cam: [{ pos: [PD.x - 2.5, 0.4, PD.z + 2.7], look: [PD.x - 0.2, 1.45, PD.z - 0.2], fov: 44 }, { pos: [PD.x - 2.2, 0.5, PD.z + 2.4], look: [PD.x - 0.2, 1.5, PD.z - 0.2], fov: 44 }] });
sfx(F[1].start, 'whoosh', 0.4); sfx(F[1].start + 0.15, 'riser', 0.3);

plano({ t: T_UNA, set: plz, cast: [due], ver: [tienda.group],
  on(t) { const w = ANIM.walkStop(due, t, T_UNA - 0.3, 1.6, { vel: 1.7, swing: 0.6, freno: 0.3 }); put(due, PD.x, PD.z - 0.6 + w.dist, 0); due.setFace('grito');
    due.pose(w.done ? { ...ANIM.brake(t, T_UNA - 0.3 + w.T), armR: [-1.6 + 0.12 * sin(t * 18), 0, 0.05], armL: [0.3, 0, 0.5], head: [-0.15, 0, 0.06 * sin(t * 9)], hablar: 1, torso: [0.05 * sin(t * 18), 0, 0] } : { ...w.pose, armR: [-1.6 + 0.12 * sin(t * 18), 0, 0.05], head: [-0.1, 0, 0], hablar: 1 }); },
  zoom: 1, cam: [{ pos: [PD.x + 0.4, 0.95, PD.z + 3.2], look: [PD.x, 1.15, PD.z], fov: 40 }, { pos: [PD.x + 0.35, 0.95, PD.z + 2.8], look: [PD.x, 1.15, PD.z + 0.3], fov: 40 }], golpes: [[T_UNA + 0.15, 0.02]] });
sfx(T_UNA, 'boom', 0.35); sfx(T_UNA + 0.1, 'step', 0.6); sfx(T_UNA + 0.45, 'step', 0.6);

plano({ t: T_SALTAR, set: plz, cast: [lola], ver: [tienda.group, sL.grupo],
  on(t) { lola.setFace('feliz'); lolaSalta(t, faseRitmo(t, 2.1), { h: 0.14 }); }, post(t) { sL.girar(faseRitmo(t, 2.1), { vel: 2.1 }); },
  zoom: 1, cam: [{ pos: [LZ.x + 0.45, 0.55, LZ.z + 2.4], look: [LZ.x - 0.05, 0.95, LZ.z - 3.0], fov: 40 }, { pos: [LZ.x + 0.35, 0.58, LZ.z + 2.0], look: [LZ.x - 0.05, 0.95, LZ.z - 3.0], fov: 40 }] });   // contrapicado: Lola salta con la vidriera atrás
sfx(T_SALTAR, 'whoosh', 0.35); sfxSaltos(T_SALTAR, F[2].start, 2.1, 0, 0.16);

// 3 · "Dice que mi soga le corta las llamadas."  (adentro: videollamada; por la puerta se ve a Lola; el "huss" entra y corta)
const T_CORTE = E.palabra(3, 'cort', 'drops') + 0.15;
plano({ t: F[3].start, set: plz, cast: [due, lola], ver: [tienda.group, sL.grupo, celD, hussV],
  entrar() { pantallaD('llamada'); },
  on(t) { const s = t - T_CORTE; put(due, PDU.x - 0.15, PDU.z + 0.05, 0); due.setFace(s < 0 ? 'feliz' : 'sorprendida');
    due.pose({ ...ANIM.idle(t), armR: [-1.75, 0, 0.12], armL: [-0.15, 0, 0.1], head: [0.12, 0, 0], ...(s < 0 ? { hablar: 1 } : { y: 0.03 * bell(s, 0, 0.3), mouth: 'o' }) });
    lola.setFace('feliz'); lolaSalta(t, faseRitmo(t, 2.1), { h: 0.14 });
    hussP.forEach((m, i) => { const q = lin(t, T_CORTE - 0.9 + i * 0.12, T_CORTE + i * 0.04); m.visible = q > 0 && q < 1; if (!m.visible) return;
      const a = V(LZ.x, 1.3, LZ.z - 0.3), b = V(PDU.x - 0.3, 1.5, PDU.z + 0.6); m.position.lerpVectors(a, b, q); m.position.y += 0.3 * sin(PI * q) + 0.1 * i; m.scale.setScalar(0.7 + 0.2 * q); m.quaternion.copy(camera.quaternion); }); },
  post(t) { sL.girar(faseRitmo(t, 2.1), { vel: 2.1 }); pantallaD(t < T_CORTE ? 'llamada' : 'rota'); enManoCel(celD, due, 'R', { adelante: 0.02, sube: 0.06 }); celD.position.x += 0.004 * sin(t * 50) * (t > T_CORTE ? 1 : 0); },
  zoom: 1, cam: [{ pos: [PDU.x - 0.78, 1.62, PDU.z - 0.32], look: [PDU.x - 0.45, 1.0, PDU.z + 0.95], fov: 44 }, { pos: [PDU.x - 0.76, 1.6, PDU.z - 0.25], look: [PDU.x - 0.45, 1.0, PDU.z + 0.95], fov: 44 }], golpes: [[T_CORTE, 0.02]] });
sfx(F[3].start + 0.2, 'tap', 0.35); sfx(T_CORTE - 0.5, 'whoosh', 0.4); sfx(T_CORTE, 'pop', 0.7); sfx(T_CORTE + 0.03, 'hiss', 0.4);

// 4 · "Así que aproveché la semana: salté el doble."  (pícara, la soga se acelera; el dueño grita atrás)
const DG = { x: LZ.x - 1.7, z: LZ.z - 2.5 };
plano({ t: F[4].start, set: plz, cast: [lola, due], ver: [tienda.group, sL.grupo],
  on(t, u, kk) { lola.setFace(kk < 0.4 ? 'picara' : 'risa');
    const f = F[4].start * 1.8 + 1.8 * u + 0.8 * u * u; this._ff = f; lolaSalta(t, f, { h: 0.16, extra: { head: [0.12, 0, 0.1 * sin(t * 3)] } });
    put(due, DG.x, DG.z, hacia(DG, LZ)); due.setFace('grito'); due.pose({ armR: [-1.6 + 0.12 * sin(t * 18), 0, 0.05], armL: [0.3, 0, 0.5], head: [-0.1, 0, 0.06 * sin(t * 9)], hablar: 1, y: 0.03 * Math.abs(sin(t * 8)) }); },
  post(t, u) { sL.girar(this._ff, { vel: 1.8 + 1.6 * u }); },
  zoom: 1, cam: [{ pos: [LZ.x + 0.7, 0.85, LZ.z + 2.3], look: [LZ.x - 0.3, 0.8, LZ.z - 0.6], fov: 44 }, { pos: [LZ.x + 0.62, 0.82, LZ.z + 1.95], look: [LZ.x - 0.3, 0.82, LZ.z - 0.6], fov: 44 }] });
sfx(F[4].start + 0.1, 'riser', 0.45); sfxSaltos(F[4].start, F[5].start - 0.2, 2.6, 0, 0.3);

// 5 · trío 2 (más rápido: polvo, el dueño se tapa los oídos)
trioHuss(5, { set: plz, cast: [lola, due], ver: [tienda.group, sL.grupo] }, [
  [{ pos: [LZ.x + 0.3, 0.3, LZ.z + 2.0], look: [LZ.x, 0.7, LZ.z], fov: 42 }, { pos: [LZ.x + 0.25, 0.32, LZ.z + 1.75], look: [LZ.x, 0.72, LZ.z], fov: 42 }],
  [{ pos: [DG.x + 0.15, 1.35, DG.z + 1.35], look: [DG.x, 1.12, DG.z], fov: 36 }, { pos: [DG.x + 0.13, 1.33, DG.z + 1.2], look: [DG.x, 1.12, DG.z], fov: 36 }],
  [{ pos: [LZ.x - 2.4, 1.5, LZ.z + 2.6], look: [LZ.x + 0.2, 0.75, LZ.z - 1.0], fov: 40 }, { pos: [LZ.x - 2.1, 1.4, LZ.z + 2.3], look: [LZ.x + 0.2, 0.75, LZ.z - 1.0], fov: 40 }],
], (t, f, j) => { lola.setFace(aire(f) > 0.3 ? 'grito' : 'risa'); lolaSalta(t, f, { h: 0.18, fuerza: 1.2 });
  put(due, DG.x, DG.z, hacia(DG, LZ)); const vi = Math.max(0, sin(t * 7)); due.setFace(j === 0 ? 'grito' : 'sorprendida');
  due.pose({ armL: [-0.5, 0, 1.0 + 0.2 * vi], armR: [-0.5, 0, -1.0 - 0.2 * vi], head: [-0.25, 0.1 * sin(t * 13), 0.1 * sin(t * 11)], lean: -0.18, torso: [-0.1, 0, 0.04 * sin(t * 15)], y: 0.01 * sin(t * 30) }); },
(t, f) => sL.girar(f, { vel: 3.4 }), { amp: 0.06, pos: [LZ.x, 0.03, LZ.z + 0.05], vol: 0.8, vel: 3.2, pufN: 9 });
for (const g of husses(5)) sfx(g, 'boom', 0.25);

// ================================================ 6-9 · LA ALCALDESA ================================================
// 6 · "Pero el martes, la alcaldesa se quedó sin batería."  (camina mirando el teléfono: 1 %… negro)   "Justo enfrente." (sobre su hombro: Lola salta delante)
const AZ = { x: -2.7, z: -0.5 }, T_BAT = E.palabra(6, 'bat', 'died', 'die') + 0.1, T_JUS = E.palabra(6, 'justo', 'right') - 0.05;
plano({ t: F[6].start, set: plz, cast: [alc], ver: [tienda.group, celA, luzCel],
  entrar() { pantallaA(0.05); },
  on(t, u) { const s = t - T_BAT, x = AZ.x, z = AZ.z - 0.6 * (1 - Math.min(1, u / Math.max(0.01, T_BAT - F[6].start))); put(alc, x, z, hacia(AZ, LZ));
    alc.setFace(s < 0 ? 'neutral' : 'sorprendida'); alc.pose(s < 0 ? conCel(alc, t, 1, { walk: z / alc.stride(0.35), swing: 0.35 }) : conCel(alc, t, 1, { extra: { y: 0.02 * bell(s, 0, 0.25) } })); },
  post(t) { const s = t - T_BAT; pantallaA(s < 0 ? 0.05 : -1); enManoCel(celA, alc, 'R'); iluminar(s < 0 ? [celA] : [], 0.35); },
  zoom: 1, cam: (t, u, kk) => { const z = AZ.z - 0.6 * (1 - Math.min(1, u / Math.max(0.01, T_BAT - F[6].start))); return { pos: [AZ.x + 0.6, 0.95, z + 1.6], look: [AZ.x - 0.2, 0.95, z + 0.25], fov: lerp(44, 40, kk) }; } });
sfx(F[6].start + 0.2, 'tap', 0.4); sfx(T_BAT, 'pop', 0.5); sfx(T_BAT + 0.05, 'hiss', 0.25);

plano({ t: T_JUS, set: plz, cast: [alc, lola], ver: [tienda.group, celA, sL.grupo],
  entrar() { pantallaA(-1); },
  on(t) { put(alc, AZ.x, AZ.z, hacia(AZ, LZ)); alc.setFace('neutral'); alc.pose(conCel(alc, t, 1));
    lola.setFace('picara'); lolaSalta(t, faseRitmo(t, 2.0), { h: 0.14, yaw: hacia(LZ, AZ) }); },
  post(t) { sL.girar(faseRitmo(t, 2.0), { vel: 2.0 }); enManoCel(celA, alc, 'R'); },
  zoom: 1, cam: [{ pos: [AZ.x + 0.9, 1.45, AZ.z - 0.6], look: [LZ.x, 0.7, LZ.z], fov: 40 }, { pos: [AZ.x + 0.85, 1.43, AZ.z - 0.5], look: [LZ.x, 0.72, LZ.z], fov: 38 }] });
sfxSaltos(T_JUS, F[7].start, 2.0, 0, 0.25);

// 7 · "Levantó la vista por primera vez en años."  (de frente: la cabeza sube despacio, parpadea)
plano({ t: F[7].start, set: plz, cast: [alc], ver: [tienda.group, celA],
  entrar() { pantallaA(-1); },
  on(t, u, kk) { put(alc, AZ.x, AZ.z, hacia(AZ, LZ)); const a = sm(kk, 0.05, 0.75); alc.setFace(kk < 0.5 ? 'neutral' : 'sorprendida');
    alc.pose({ ...ANIM.idle(t, 1), armR: [-1.3 + 0.6 * a, 0, 0.24 - 0.1 * a], head: [0.5 - 0.62 * a, 0, 0.04 * sin(t * 2)], torso: [0.06 - 0.1 * a, 0, 0], eyes: kk > 0.75 ? [0, 0.4] : null, y: 0.01 * a }); },
  post() { enManoCel(celA, alc, 'R'); },
  zoom: 1, cam: (t, u, kk) => { const yaw = hacia(AZ, LZ), fx = sin(yaw), fz = cos(yaw); return { pos: [AZ.x + fx * 1.05 + fz * 0.1, 0.95 - 0.05 * kk, AZ.z + fz * 1.05 - fx * 0.1], look: [AZ.x, 1.2, AZ.z], fov: 38 }; } });
sfx(F[7].start + 0.2, 'riser', 0.3);

// 8 · "Como tu papá cuando se corta el wifi."  [COMPARTIBLE]  (tres caras iluminadas por la pantalla; al del medio se le apaga y levanta la cabeza, perdido)
const FILA = [[vec[2], -0.9, 2], [vec[0], 0.0, 0], [vec[5], 0.95, 5]], T_WIFI = E.palabra(8, 'wifi', 'wifi') - 0.05;
plano({ t: F[8].start, set: calleD, cast: FILA.map(f => f[0]), ver: [cels[0], cels[2], cels[5], luzCel],
  on(t) { const s = t - T_WIFI; FILA.forEach(([c, x, i], j) => { put(c, x, 0.1 + 0.15 * (j % 2), 0.1 * (1 - j));
    if (j === 1 && s > 0) { const a = sm(s, 0, 0.35); c.setFace(s > 0.25 ? 'sorprendida' : 'neutral'); c.pose(conCel(c, t, i * 3, { extra: { head: [0.55 - 0.75 * a, 0.35 * sin(s * 5) * a, 0], armR: [-1.3 + 0.3 * a, 0, 0.24], y: 0.015 * bell(s, 0, 0.3) } })); return; }
    c.setFace(j === 1 ? 'aburrida' : 'neutral'); c.pose(conCel(c, t, i * 3, { extra: { head: [0.55 + 0.03 * sin(t * 2 + j), 0.04 * sin(t + j), 0] } })); }); },
  post(t) { FILA.forEach(([c, , i]) => enManoCel(cels[i], c, 'R')); iluminar(t < T_WIFI ? FILA.map(f => cels[f[2]]) : [cels[2], cels[5]]); },
  zoom: 1, cam: [{ pos: [-0.6, 1.0, 3.0], look: [-0.2, 1.05, 0.1], fov: 34 }, { pos: [-0.1, 1.0, 2.6], look: [0.0, 1.08, 0.1], fov: 34 }] });
sfx(F[8].start, 'whoosh', 0.3); sfx(T_WIFI, 'pop', 0.45); sfx(T_WIFI + 0.05, 'hiss', 0.2);

// 9 · "Y se puso a saltar conmigo."  (las dos, lado a lado en la plaza, cada una con su soga)
const AL2 = { x: LZ.x + 1.25, z: LZ.z + 0.15 };
const dos = saltan([[lola, sL, LZ.x, LZ.z, 0.12, 2.1, 0, { h: 0.14, cara: (t, f) => aire(f) > 0.3 ? 'risa' : 'feliz' }],
                    [alc, sA, AL2.x, AL2.z, -0.12, 2.1, 0.5, { h: 0.12, cara: (t, f) => aire(f) > 0.3 ? 'risa' : 'sorprendida' }]]);
plano({ t: F[9].start, set: plz, cast: [lola, alc], ver: [tienda.group, sL.grupo, sA.grupo],
  on: dos.on, post: dos.post,
  zoom: 1, cam: [{ pos: [LZ.x + 0.62, 1.05, LZ.z + 4.7], look: [LZ.x + 0.62, 0.68, LZ.z], fov: 40 }, { pos: [LZ.x + 0.62, 1.0, LZ.z + 4.1], look: [LZ.x + 0.62, 0.68, LZ.z], fov: 40 }] });
sfx(F[9].start, 'whoosh', 0.35); sfxSaltos(F[9].start, F[10].start, 2.1, 0, 0.25); sfxSaltos(F[9].start, F[10].start, 2.1, 0.5, 0.2);

// ================================================ 10-12 · LA SEMANA SE VENCE ================================================
// 10 · "Así que el jueves saltaba media plaza."  (la plaza saltando; la tienda atrás)   "Y nadie entraba a la tienda." (adentro: nadie; él en el mostrador)
const T_NADIE = E.palabra(10, 'nadie', 'nobody') - 0.05;
const PZ = [[lola, sL, LZ.x, LZ.z, 2.1, 0], [vec[0], sV[0], -5.4, 0.6, 2.0, 0.3], [vec[1], sV[1], -1.6, 0.9, 2.3, 0.6], [abu, sAbu, -4.9, -2.6, 1.9, 0.15], [vec[2], sV[2], -1.6, -1.2, 2.2, 0.8], [vec[3], sV[3], -6.3, 3.0, 2.0, 0.45], [nen[0], sN0, -2.0, 3.6, 2.5, 0.7], [alc, sA, -4.6, -0.6, 2.1, 0.25]];
const pzS = saltan(PZ.map(([c, s, x, z, v, ph]) => [c, s, x, z, hacia({ x, z }, { x: -1, z: 9 }) * 0.5, v, ph, { h: 0.14, cara: (t, f) => aire(f) > 0.3 ? 'risa' : 'feliz' }]));
plano({ t: F[10].start, set: plz, cast: PZ.map(p => p[0]), ver: [tienda.group, ...PZ.map(p => p[1].grupo)],
  on: pzS.on, post: pzS.post,
  zoom: 1, cam: [{ pos: [-0.6, 3.6, 8.6], look: [-3.6, 0.6, -1.0], fov: 44 }, { pos: [-1.0, 3.1, 7.6], look: [-3.6, 0.6, -1.2], fov: 44 }] });
sfx(F[10].start, 'whoosh', 0.45); sfx(F[10].start + 0.1, 'riser', 0.25); PZ.slice(0, 3).forEach(([, , , , v, ph]) => sfxSaltos(F[10].start, T_NADIE, v, ph, 0.14));

plano({ t: T_NADIE, set: plz, cast: [due], ver: [tienda.group],
  on(t) { put(due, PDU.x, PDU.z, 0); due.setFace('aburrida'); due.pose({ ...ANIM.idle(t), armL: [-1.5, 0, 0.12], armR: [-1.5, 0, -0.12], lean: 0.22, head: [0.05, 0.3 * sin(t * 0.7), 0.15], crouch: 0.1 }); },
  zoom: 1, cam: [{ pos: [T0.x + 0.1, 1.35, T0.z + 1.6], look: [PDU.x, 0.95, PDU.z], fov: 42 }, { pos: [T0.x + 0.15, 1.3, T0.z + 0.8], look: [PDU.x, 0.97, PDU.z], fov: 42 }] });
sfx(T_NADIE, 'whoosh', 0.35); sfx(T_NADIE + 0.4, 'clang', 0.25);

// 11 · "El domingo cruzó la plaza."  (general: él camina por la plaza hacia Lola)   "Celular en mano." (de cerca: la mano con el teléfono)
const LF = { x: LZ.x, z: LZ.z }, DF = { x: LZ.x, z: LZ.z - 1.35 }, T_CEL = E.palabra(11, 'celular', 'phone') - 0.05;
plano({ t: F[11].start, set: plz, cast: [due, lola], ver: [tienda.group, celD, sL.grupo],
  entrar() { pantallaD('ventas'); },
  on(t, u, kk) { const z = lerp(DF.z - 3.6, DF.z - 1.9, kk); put(due, DF.x + 0.4, z, -0.15); due.setFace('enojada'); due.pose({ ...ANIM.step(due, z - (DF.z - 3.6), { swing: 0.42 }), armR: [-0.3, 0, -0.08] });
    put(lola, LF.x, LF.z, PI); lola.setFace('neutral'); lola.pose(lolaQuieta(t)); },
  post() { sL.girar(0.4, { vel: 0 }); enManoCel(celD, due, 'R', { mira: due.hand('R').add(V(0, -0.2, 0.3)) }); },
  zoom: 1, cam: [{ pos: [LF.x + 2.4, 1.05, LF.z + 1.9], look: [DF.x + 0.1, 0.85, DF.z - 2.2], fov: 40 }, { pos: [LF.x + 2.2, 1.0, LF.z + 1.7], look: [DF.x + 0.1, 0.85, DF.z - 1.9], fov: 40 }] });
sfx(F[11].start, 'whoosh', 0.35); for (let n = 0; n < 3; n++) sfx(F[11].start + 0.2 + n * 0.4, 'step', 0.5);

plano({ t: T_CEL, set: plz, cast: [due], ver: [tienda.group, celD],
  on(t, u, kk) { const z = lerp(DF.z - 1.9, DF.z - 1.2, kk); put(due, DF.x + 0.2, z, 0); due.setFace('triste'); due.pose(conCel(due, t, 2, { walk: (z - (DF.z - 3.6)) / due.stride(0.36), swing: 0.36 })); },
  post() { pantallaD('ventas'); celD.scale.setScalar(1); enManoCel(celD, due, 'R'); iluminar([celD]); },
  zoom: 1, cam: (t, u, kk) => { const z = lerp(DF.z - 1.9, DF.z - 1.2, kk); return { pos: [DF.x + 0.2 - 0.85, 1.12, z + 1.55], look: [DF.x + 0.2 - 0.2, 1.0, z + 0.25], fov: 36 }; } });
sfx(T_CEL, 'step', 0.6); sfx(T_CEL + 0.4, 'step', 0.6);

// 12 · "Cero ventas."  (sobre su hombro: 0 VENTAS)
plano({ t: F[12].start, set: plz, cast: [due], ver: [tienda.group, celD, luzCel],
  on(t) { put(due, DF.x, DF.z, 0); due.setFace('triste'); due.pose({ ...ANIM.idle(t), armR: [-1.25, 0, 0.25], head: [0.55, 0, 0.05], torso: [0.06, 0, 0] }); },
  post() { pantallaD('ventas'); celD.scale.setScalar(1); enManoCel(celD, due, 'R', { adelante: 0.085, sube: 0.03 }); iluminar([celD]); },
  zoom: 1, camPost: true, cam: (t, u, kk) => { const c = celD.position, h = due.parts.head.localToWorld(V(due.dims.hW * 0.9, due.dims.hH * 1.1, due.dims.hD * 0.6));
    return { pos: [lerp(h.x, c.x, 0.28 + 0.06 * kk), lerp(h.y, c.y, 0.28 + 0.06 * kk), lerp(h.z, c.z, 0.28 + 0.06 * kk)], look: [c.x, c.y - (lang === 'en' ? 0.07 : 0.04), c.z], fov: 44 }; } });
sfx(F[12].start + 0.1, 'pop', 0.35);

// ================================================ 13-15 · EL PAGO ================================================
// 13 · "Así que le vendí lo único que se vende ahora."  (le da los mangos de su soga; él los agarra)
plano({ t: F[13].start, set: plz, cast: [due, lola], ver: [tienda.group, sL.grupo],
  on(t, u, kk) { put(due, DF.x, DF.z, 0); due.setFace(kk > 0.6 ? 'sorprendida' : 'triste'); due.pose({ ...ANIM.idle(t), armR: [-1.35 * sm(kk, 0.25, 0.55), 0, 0.12], armL: [-1.35 * sm(kk, 0.3, 0.6), 0, -0.12], head: [0.3, 0, 0] });
    put(lola, LF.x, LF.z, PI - 0.35 * sm(kk, 0.55, 0.85)); lola.setFace(kk > 0.55 ? 'guino' : 'picara'); const a = sm(kk, 0.0, 0.45);
    lola.pose({ armL: [-0.15 - 1.25 * a, 0, 0.32 - 0.25 * a], armR: [-0.15 - 1.25 * a, 0, -0.32 + 0.25 * a], head: [-0.15, 0, 0.12 * sm(kk, 0.55, 0.8)], hips: [0, 0, 0.05] }); },
  post() { sL.girar(0.5, { vel: 0 }); },
  zoom: 1, cam: [{ pos: [LF.x + 1.55, 1.1, LF.z - 2.35], look: [LF.x + 0.15, 0.78, LF.z - 0.45], fov: 40 }, { pos: [LF.x + 1.45, 1.08, LF.z - 2.2], look: [LF.x + 0.15, 0.8, LF.z - 0.45], fov: 38 }] });
sfx(F[13].start + 0.05, 'whoosh', 0.3); sfx(F[13].start + 0.6, 'pop', 0.5);

// 14 · "Dejé de saltar frente a su vidriera."  (Lola A CÁMARA, manos vacías; atrás él con la soga en la mano)
//      "Ahora salta él."  (general desde la plaza, la tienda atrás: él arranca a saltar en el lugar de Lola; ella al costado)
const T_AHORA = E.palabra(14, 'ahora', 'now') - 0.05;
const DFIN = { x: LZ.x + 0.1, z: LZ.z - 0.1 }, LFIN = { x: LZ.x - 1.05, z: LZ.z + 0.15 };
plano({ t: F[14].start, set: plz, cast: [lola, due], ver: [tienda.group, sD.grupo],
  on(t, u, kk) { put(lola, LF.x - 0.15, LF.z + 0.35, 0.05); lola.setFace(kk > 0.5 ? 'guino' : 'picara');
    lola.pose({ ...ANIM.idle(t), armL: [-0.3, 0, 0.55 * sm(kk, 0, 0.3)], armR: [-0.3, 0, -0.55 * sm(kk, 0, 0.3)], head: [0.02, -0.05, 0.1 * sm(kk, 0.4, 0.7)], hips: [0, 0, 0.06] });
    put(due, DF.x + 0.55, DF.z - 0.2, 0.1); due.setFace('sorprendida'); due.pose({ ...ANIM.idle(t), armL: [-0.5, 0, 0.3], armR: [-0.5, 0, -0.3], head: [0.35, 0.15 * sin(t * 1.5), 0] }); },
  post() { sD.girar(0.4, { vel: 0 }); },
  zoom: 1, cam: [{ pos: [LF.x + 0.05, 0.9, LF.z + 2.1], look: [LF.x - 0.05, 0.8, LF.z], fov: 34 }, { pos: [LF.x + 0.02, 0.88, LF.z + 1.75], look: [LF.x - 0.08, 0.82, LF.z], fov: 34 }] });
sfx(F[14].start, 'whoosh', 0.3);

const lolaHurra = (t, j = 0) => ({ ...ANIM.idle(t), armL: [-0.25, 0, 2.45 + 0.25 * sin(t * 14)], armR: [-0.25, 0, -2.45 - 0.25 * sin(t * 14 + 1)], head: [-0.08, 0.2, 0.05 * sin(t * 7)], y: 0.03 * Math.abs(sin(t * 7)) });
plano({ t: T_AHORA, set: plz, cast: [due, lola], ver: [tienda.group, sD.grupo],
  on(t, u, kk) { const f = faseRitmo(Math.max(0, u - 0.2), 1.6) + 0.5; this._f = u < 0.2 ? 0.5 : f; put(due, DFIN.x, DFIN.z, 0); due.setFace('sorprendida');
    due.pose(u < 0.2 ? { ...ANIM.idle(t), armL: [-0.38, 0, 0.5], armR: [-0.38, 0, -0.5] } : poseSaltar(due, this._f, t, { h: 0.12 }));
    put(lola, LFIN.x, LFIN.z, 0.35); lola.setFace('picara'); lola.pose(lolaQuieta(t, { armL: [-0.1, 0, 0.1], armR: [-0.1, 0, -0.1], head: [0, 0.45, 0] })); },
  post() { sD.girar(this._f, { vel: 1.6 }); },
  zoom: 1, cam: [{ pos: [DFIN.x - 0.3, 1.05, DFIN.z + 4.0], look: [DFIN.x - 0.55, 0.85, DFIN.z], fov: 40 }, { pos: [DFIN.x - 0.3, 1.0, DFIN.z + 3.5], look: [DFIN.x - 0.5, 0.85, DFIN.z], fov: 40 }] });
sfx(T_AHORA, 'whoosh', 0.3);

// 15 · trío final: él salta en el lugar de Lola, frente a la vidriera; ella lo alienta con los brazos arriba
{ const Gs = husses(15), v2 = 2.2;
  trioHuss(15, { set: plz, porGolpe: j => ({ cast: j === 0 ? [due] : [due, lola], ver: [tienda.group, sD.grupo] }) }, [
    [{ pos: [DFIN.x + 0.2, 0.75, DFIN.z + 2.3], look: [DFIN.x, 0.8, DFIN.z], fov: 40 }, { pos: [DFIN.x + 0.18, 0.75, DFIN.z + 2.05], look: [DFIN.x, 0.8, DFIN.z], fov: 40 }],
    [{ pos: [LFIN.x - 1.5, 0.85, LFIN.z + 2.5], look: [LFIN.x + 0.65, 0.75, LFIN.z], fov: 42 }, { pos: [LFIN.x - 1.35, 0.83, LFIN.z + 2.25], look: [LFIN.x + 0.65, 0.75, LFIN.z], fov: 42 }],
    [{ pos: [LZ.x - 0.5, 0.95, LZ.z + 3.9], look: [LZ.x - 0.5, 0.72, LZ.z - 0.1], fov: 44 }, { pos: [LZ.x - 0.5, 1.6, LZ.z + 6.3], look: [LZ.x - 0.5, 0.85, LZ.z - 0.5], fov: 44, ease: true }],
  ], (t, f) => { put(due, DFIN.x, DFIN.z, 0); const a = aire(f); due.setFace(t > Gs[1] ? 'risa' : a > 0.3 ? 'sorprendida' : 'neutral'); due.pose(poseSaltar(due, f, t, { h: 0.14 }));
      put(lola, LFIN.x, LFIN.z, 0.35); lola.setFace('risa'); lola.pose(lolaHurra(t)); },
    (t, f) => sD.girar(f, { vel: v2 }),
    { amp: 0.05, pos: [DFIN.x, 0.03, DFIN.z], vol: 0.75, vel: v2, pufN: 10 }); }

// ---- ningún plano de más de 2,4 s: los largos se parten en dos con otro encuadre (misma acción, mismo tiempo) ----
{ const LIM = 2.4, P = E.planos; P.sort((a, b) => a.t - b.t);
  const dur = i => (i + 1 < P.length ? P[i + 1].t : k.timing.duration) - P[i].t;
  const nuevos = [];
  P.forEach((p, i) => { const D = dur(i); if (i === P.length - 1 || D <= LIM) return;
    const tm = p.t + D * 0.5, t0 = p.t;
    const base = (t) => { const u = t - t0, kk = clamp(u / D, 0, 1); if (typeof p.cam === 'function') return p.cam(t, u, kk, D);
      const [a, b] = p.cam; const e = kk; return { pos: a.pos.map((v, j) => lerp(v, b.pos[j], e)), look: a.look.map((v, j) => lerp(v, b.look[j], e)), fov: lerp(a.fov ?? 38, b.fov ?? a.fov ?? 38, e) }; };
    nuevos.push({ ...p, t: tm, zoom: 1, entrar: undefined,
      on: p.on ? function (t) { return p.on.call(p, t, t - t0, clamp((t - t0) / D, 0, 1), D); } : undefined,
      post: p.post ? function (t) { return p.post.call(p, t, t - t0, clamp((t - t0) / D, 0, 1), D); } : undefined,
      cam: (t) => { const c = base(t); const L = c.look, d = c.pos.map((v, j) => v - L[j]);
        const ang = 0.38, ca = cos(ang), sa = sin(ang), dx = d[0] * ca + d[2] * sa, dz = -d[0] * sa + d[2] * ca, ac = 0.82 + 0.04 * clamp((t - tm) / 1.2, 0, 1);
        return { pos: [L[0] + dx * ac, L[1] + d[1] * ac + 0.02, L[2] + dz * ac], look: [L[0], L[1] + 0.03, L[2]], fov: c.fov ?? 38, roll: c.roll || 0 }; } }); });
  nuevos.forEach(n => E.planos.push(n)); }

E.iniciar();
