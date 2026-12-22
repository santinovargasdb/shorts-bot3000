// inthistown #1 — itt_pan (REESCRITO 21-dic, ~32 s): "En este pueblo todos duermen en la fila del pan… menos yo." (ES y EN: la misma escena)
// PROMESA (frase 2): "Yo amaso el mío. Y el panadero me dio hasta el viernes para apagar el horno." Trío: amasa (ni loca lo apaga).
// Pero el olor de su pan llega a la fila dormida, así que la fila entera se le viene a la puerta, sonámbula (trío: amasa en la puerta y el
// primero recibe un pan). Para el jueves la panadería está vacía, así que el viernes el panadero viene con un balde a apagarle el horno… pero
// tiene que hacer SU fila: tres horas, se duerme parado (vuelve el juego del gancho). Cuando por fin llega, no le apaga el horno.
// PAGO: "Me pidió que le enseñara." + trío: amasan los dos.
// Un plano por frase (o por oración); los tríos son tres mini-planos EN los ataques del huss fijo.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { panaderia, casaLola, cuadra, cartel, prepararRender, PROPS } from '/lib/pueblo.js';
import { crearEpisodio, PI, V, clamp, lerp, sm, lin, bell, golpes, hacia, ritmo, puesto, puestoEn, poseAmasarAbierto, masa, mesa, puestoAmasar, nubes, textoMundo } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { pan: 'PANADERÍA', viernes: 'VIERNES' }, en: { pan: 'BAKERY', viernes: 'FRIDAY' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.55;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);   // golpes medidos en el audio
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const glow = PROPS.glow, G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };
const sin = Math.sin, cos = Math.cos;
const NF = F.length;
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const exacta = (i, ps, n = 0) => { const ws = E.palabras(i).filter(w => ps.includes(nrm(w.text))); return ws[n] ? ws[n].start : E.palabra(i, ...ps); };
const W = (i, es, en, n = 0, m = n) => (ES ? exacta(i, [es], n) : exacta(i, [en], m)) - 0.06;   // corte justo antes de esa palabra

// ------------------------------------------------ escenarios ------------------------------------------------
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const cuarto = E.set(casaLola(scene, { noche: true }));
const cuaD = E.set(cuadra(scene, { cartel: TX.pan }));
const cuaN = E.set(cuadra(scene, { cartel: TX.pan, noche: true }));
const AN = cuaN.anchors, FP = AN.frentePan, LX = AN.lola.x, LZ = AN.lola.z;

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const pana = E.actor(makeBlocky(LOOKS.panadero));
const abu = E.actor(makeBlocky(LOOKS.abuela));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const vec = [1, 2, 3, 5, 6, 8, 9, 4].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
const FILA = [vec[0], vec[1], abu, vec[2], vec[3], cart, vec[4], vec[5], vec[6], vec[7]];      // la fila (10)
const almohada = rbox(0.3, 0.2, 0.12, 0xf4f1ff, { r: 0.06 }); { const D = abu.dims; almohada.position.set(D.torW * 0.5 + 0.08, D.tor * 0.35, 0.02); almohada.rotation.z = 0.25; abu.parts.torso.add(almohada); }

// ------------------------------------------------ utilería ------------------------------------------------
const H = nubes(scene, 90);
const hogaza = (s = 1) => { const g = G(); g.add(rbox(0.3 * s, 0.16 * s, 0.2 * s, 0xc98a45, { y: 0.08 * s, r: 0.07 * s })); for (let i = -1; i <= 1; i++) g.add(rbox(0.025 * s, 0.02 * s, 0.14 * s, 0xf6ddb0, { x: i * 0.08 * s, y: 0.16 * s, ry: 0.5, shadow: false })); return g; };
const papel = (texto, color = '#e63946') => { const g = G(); g.add(rbox(0.34, 0.24, 0.012, 0xffffff, { r: 0.004 }));
  const c = cartel(texto, { w: 0.3, h: 0.1, fondo: 0xffffff, color, borde: 0xffffff }); c.children[0].visible = false; c.children[1].visible = false; c.position.set(0, 0.02, -0.036); g.add(c); return g; };
const enMano = (pp, c, lado, dy = 0.1, esc = 1.25) => { const h = c.hand(lado); pp.position.set(h.x, h.y + dy, h.z); pp.quaternion.copy(camera.quaternion); pp.scale.setScalar(esc); };

// --- cuarto de Lola: mesa de amasar, masa, harina, palo, hornito que brilla, reloj, puerta ---
const L0 = { x: 0.22, z: 0.25 }, LP = puesto(lola, 0.95), HM = LP.yMano - 0.115, ZM = L0.z + LP.z;
const rincon = E.prop(G());
const HO = { x: -0.78, z: -0.35 };
{ const t = mesa({ w: 1.62, d: 0.52, h: HM, color: 0xc98f55, patas: 0xfff3df, harina: false }); t.position.set(0.66, 0, ZM + 0.02); rincon.add(t);
  const hz = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.006, 20), toy(0xffffff)); hz.position.set(L0.x, HM + 0.003, ZM); hz.scale.set(1.3, 1, 0.85); hz.receiveShadow = true; rincon.add(hz);
  const bolsa = G(); bolsa.position.set(-0.03, HM, ZM + 0.17); bolsa.add(rbox(0.2, 0.26, 0.14, 0xf4ead8, { y: 0.13, r: 0.05 })); bolsa.add(rbox(0.2, 0.05, 0.15, 0xe6d6b8, { y: 0.27, r: 0.02 })); bolsa.add(rbox(0.12, 0.09, 0.01, 0xd9a05b, { y: 0.13, z: 0.072, shadow: false })); rincon.add(bolsa);
  const palo = G(); palo.position.set(0.72, HM + 0.04, ZM + 0.1); palo.rotation.y = 0.5; const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.3, 14), toy(0xe3b877)); cy.rotation.z = PI / 2; cy.castShadow = true; palo.add(cy); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8), toy(0xb9783f)); h.rotation.z = PI / 2; h.position.x = s * 0.2; palo.add(h); } rincon.add(palo);
  rincon.add(rbox(0.46, 0.1, 0.36, 0xb9783f, { x: 1.05, y: HM + 0.05, z: ZM + 0.02, r: 0.02 }));
  const ho = G(); ho.position.set(HO.x, 0, HO.z); ho.rotation.y = 0.45; rincon.add(ho);
  ho.add(rbox(0.5, 0.52, 0.4, 0xff8fb1, { y: 0.3, r: 0.05 })); ho.add(rbox(0.54, 0.05, 0.44, 0xfff3df, { y: 0.585, r: 0.02 })); ho.add(rbox(0.36, 0.26, 0.03, 0x3a2a2a, { y: 0.3, z: 0.2, r: 0.04 }));
  const fu = rbox(0.3, 0.2, 0.02, glow(0xff9a2f, 1.8), { y: 0.3, z: 0.218, r: 0.03, shadow: false }); ho.add(fu); for (let i = 0; i < 3; i++) ho.add(rbox(0.05, 0.05, 0.03, 0xffd23a, { x: -0.13 + i * 0.13, y: 0.5, z: 0.205, r: 0.02 }));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ho.add(rbox(0.05, 0.06, 0.05, 0xfff3df, { x: sx * 0.2, y: 0.03, z: sz * 0.15 }));
  const pn = hogaza(0.8); pn.position.set(0, 0.61, 0); ho.add(pn);
  rincon.userData.fuego = fu;
}
const masaL = masa(1.0); masaL.position.set(L0.x, HM, ZM); rincon.add(masaL);
const masaB = masa(1.22); masaB.position.set(1.05, HM + 0.1, ZM + 0.02); const masaBProp = E.prop(G()); masaBProp.add(masaB);
const reloj = E.prop(G());
{ reloj.position.set(-0.62, 0, 0.95); reloj.rotation.y = 0.5; reloj.add(rbox(0.3, 0.5, 0.3, 0x3fa7d6, { y: 0.25, r: 0.04 })); reloj.add(rbox(0.34, 0.04, 0.34, 0xfff3df, { y: 0.52, r: 0.015 }));
  const c = G(); c.position.y = 0.54; reloj.add(c); c.add(rbox(0.4, 0.24, 0.16, 0xe63946, { y: 0.14, r: 0.05 })); for (const s of [-1, 1]) c.add(rbox(0.1, 0.07, 0.1, 0xffd23a, { x: s * 0.13, y: 0.29, r: 0.03 }));
  const d = cartel('05:00', { w: 0.32, h: 0.15, fondo: 0x1c1a20, color: '#7dffb0', borde: 0x1c1a20 }); d.scale.z = 0.3; d.position.set(0, 0.14, 0.07); c.add(d); reloj.userData.c = c; }
const puerta = E.prop(G());
{ puerta.position.set(-2.5, 0, 1.5); puerta.add(rbox(0.07, 1.86, 1.0, 0xdfe6f5, { y: 0.93, r: 0.02 }));
  const luz = rbox(0.05, 1.74, 0.86, glow(0xffe2a8, 1.0), { x: 0.02, y: 0.87, r: 0.01, shadow: false }); puerta.add(luz);
  const hoja = G(); hoja.position.set(0.06, 0, -0.43); puerta.add(hoja); hoja.add(rbox(0.05, 1.74, 0.86, 0xb79be8, { y: 0.87, z: 0.43, r: 0.015 })); hoja.add(rbox(0.03, 0.6, 0.6, 0xa286dc, { x: 0.03, y: 1.25, z: 0.43, r: 0.02, shadow: false })); hoja.add(rbox(0.03, 0.5, 0.6, 0xa286dc, { x: 0.03, y: 0.45, z: 0.43, r: 0.02, shadow: false }));
  hoja.add(rbox(0.08, 0.08, 0.08, 0xffd23a, { x: 0.06, y: 0.85, z: 0.76, r: 0.03 })); puerta.userData.hoja = hoja; puerta.userData.luz = luz;
  puerta.add(rbox(0.04, 0.3, 0.5, 0xffd23a, { x: 0.03, y: 1.5, z: -1.05, r: 0.01 })); }
const abrir = a => { puerta.userData.hoja.rotation.y = a; puerta.userData.luz.visible = a > 0.05; };
function lolaAmasa(t, p, o = {}) { put(lola, L0.x, L0.z, o.yaw ?? 0); lola.pose({ ...poseAmasarAbierto(lola, p, t, { a0: LP.a0, ...o }), ...(o.extra || {}) }); masaL.aplastar(p); }
const MASA_L = [L0.x, HM + 0.14, ZM];

// --- pan en la mano de Lola, el pan que recibe el primero de la fila, el papel "VIERNES", el balde del panadero ---
const panLola = hogaza(0.75); panLola.position.set(0, -0.06, 0.1); panLola.rotation.x = -PI / 2; lola.parts.handR.add(panLola); panLola.visible = false;
const panFila = hogaza(0.7); panFila.position.set(0, -0.05, 0.12); panFila.rotation.x = -PI / 2; vec[0].parts.handR.add(panFila); panFila.visible = false;
const papelV = E.prop(papel(TX.viernes));
const balde = (lleno = true) => { const g = G(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 18), toy(0x9fb3c8, { metalness: 0.3, roughness: 0.45 })); m.position.y = 0.12; m.castShadow = true; g.add(m);
  if (lleno) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.01, 18), toy(0x3fa7ff, { emissive: 0x1f6fd6, emissiveIntensity: 0.35 })); a.position.y = 0.22; g.add(a); }
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.008, 6, 20, PI), toy(0x5a6472)); asa.position.y = 0.24; g.add(asa); return g; };
const baldeMano = balde(); baldeMano.position.set(0, -0.36, 0.0); pana.parts.handR.add(baldeMano); baldeMano.visible = false;
const baldePiso = E.prop(balde());
const gotas = E.prop(G()); const gotasP = Array.from({ length: 5 }, () => { const m = rbox(0.025, 0.04, 0.025, toy(0x3fa7ff, { emissive: 0x1f6fd6, emissiveIntensity: 0.4 }), { r: 0.01, shadow: false }); gotas.add(m); return m; });

// --- la "Z" de los que duermen ---
const ZS = Array.from({ length: 6 }, () => E.prop(textoMundo('Z', { color: '#bfe3ff', alto: 0.22 })));
/** Zetas que suben y se apagan sobre las cabezas de `quienes` (una por persona, en loop). */
const zetas = (t, quienes, esc = 1) => ZS.forEach((z, i) => { const c = quienes[i]; z.visible = !!c; if (!c) return; const s = ((t * 0.7 + i * 0.37) % 1);
  const h = c.headTop(); z.position.set(h.x + 0.12 + 0.12 * s, h.y + 0.12 + 0.35 * s, h.z); z.scale.setScalar(esc * (0.55 + 0.6 * s) * (1 - lin(s, 0.75, 1))); z.quaternion.copy(camera.quaternion); z.rotateZ(0.25); });

// --- olor que baja de la ventana de Lola hasta la fila ---
const olor = E.prop(G()); const olorP = [];
for (let i = 0; i < 16; i++) { const m = rbox(0.26, 0.26, 0.26, toy(0xffe9a8, { transparent: true, opacity: 0.8, emissive: 0xffd76a, emissiveIntensity: 0.7 }), { r: 0.08, shadow: false }); olor.add(m); olorP.push(m); }
const QN = i => ({ x: FP.x - 0.95 - 0.62 * i, z: 0.32 + 0.07 * sin(i * 2.3) });                  // la fila dormida (frente a la panadería)
const curva = new THREE.CatmullRomCurve3([V(3.7, 3.7, -1.2), V(3.0, 3.4, -0.4), V(1.3, 2.8, 0.0), V(-0.6, 2.3, 0.2), V(-2.3, 1.85, 0.35), V(QN(0).x + 0.12, 1.45, QN(0).z + 0.12)]);
const olorEn = (t, frente) => olorP.forEach((m, i) => { const s = frente - i * 0.055; m.visible = s > 0 && s < 1; if (!m.visible) return; const p = curva.getPoint(s);
  m.position.set(p.x + 0.07 * sin(t * 3 + i), p.y + 0.09 * sin(t * 4.1 + i * 1.7), p.z + 0.06 * cos(t * 3.3 + i)); m.scale.setScalar(0.5 + 0.7 * sin(PI * clamp(s * 1.1, 0, 1)) + 0.15 * sin(t * 5 + i)); m.rotation.set(t + i, t * 0.7, i); m.material.opacity = 0.85 * (1 - i / 22); });

// --- panadería vacía: pila de pan sin vender ---
const pila = E.prop(G());
{ const base = pan.anchors.mostrador; let n = 0; for (let j = 0; j < 5; j++) for (let i = 0; i < 2 - (j === 4 ? 1 : 0); i++) { const hgz = hogaza(0.85); hgz.position.set(base.x + 0.9 + (i - (j === 4 ? 0 : 0.5)) * 0.27, base.y + 0.02 + j * 0.135, base.z - 0.12 + 0.03 * sin(n * 3)); hgz.rotation.y = 0.3 * sin(n++ * 1.7); pila.add(hgz); } }
const mosca = E.prop(rbox(0.035, 0.035, 0.035, 0x1c1a20, { r: 0.012, shadow: false }));

// ------------------------------------------------ ayudantes ------------------------------------------------
const plano = d => { const on = d.on; d.on = (t, u, kk, dd) => { if (on) on.call(d, t, u, kk, dd); H.update(t); };
  const en = d.entrar; d.entrar = () => { panLola.visible = !!d.pan; baldeMano.visible = !!d.balde; panFila.visible = false; almohada.visible = true; if (en) en.call(d); }; return E.plano(d); };
const idle = (c, t, kk = 0, extra = {}) => c.pose({ ...ANIM.idle(t, kk), ...extra });
/** Dormido parado: ojos cerrados, cabeza colgando, se balancea. */
const dormir = (c, t, i, extra = {}) => { c.setFace('ojos_cerrados'); const n = 0.5 + 0.5 * sin(t * 1.2 + i * 1.7);
  c.pose({ ...ANIM.idle(t, i), head: [0.3 + 0.12 * n, 0.08 * sin(i * 3), (i % 2 ? 0.24 : -0.24) + 0.05 * sin(t * 0.9 + i)], torso: [0.07, 0, 0.04 * sin(t * 0.8 + i)], armL: [0.08, 0, 0.1], armR: [0.08, 0, -0.1], y: -0.012 * n, ...extra }); };
/** Sonámbulo: camina con los brazos estirados y los ojos cerrados. */
const zombi = (c, d, t, i) => { c.setFace('ojos_cerrados'); c.pose({ ...ANIM.step(c, d, { swing: 0.3 }), armL: [-1.5, 0, 0.06], armR: [-1.5 + 0.06 * sin(t * 3 + i), 0, -0.06], head: [-0.12, 0, 0.1 * sin(t * 2 + i)] }); };
/** Tres mini-planos para un "huss huss huss": cams[j] = [a, b]; on(t, p, j) posa con la presión p. */
function trioHuss(i, base, cams, on, { amp = 0.03, pos = MASA_L, pufN = 6, vol = 0.55 } = {}) {
  const Gs = husses(i), ini = [Gs[0] - 0.20, Gs[1] - 0.09, Gs[2] - 0.05];
  Gs.forEach((g, j) => { const pp = typeof pos === 'function' ? pos(j) : pos; H.puf(g, pp, { n: pufN, r: 0.26, size: 0.085, hasta: j < 2 ? ini[j + 1] : Infinity }); sfx(g, 'thud', vol); sfx(g + 0.02, 'puff', 0.5); });
  cams.forEach((cam, j) => plano({ ...base, t: ini[j], cam, golpes: [[Gs[j], amp]], on: (t, u, kk) => on(t, golpes(t, Gs), j, u, kk) }));
  return Gs;
}

// ================================================ PLANOS ================================================
// 0a · "En este pueblo todos…"  (de noche: la fila del pan, todos dormidos parados con zetas; Lola despierta adelante, con su pan)
const T_DUER = W(0, 'duermen', 'sleeps'), T_MENOS = W(0, 'menos', 'except');
const L0a = { x: -1.55, z: 1.15 };
const filaDormida = (t, n = FILA.length) => FILA.slice(0, n).forEach((c, i) => { const q = QN(i); put(c, q.x, q.z, PI / 2 + 0.1 * sin(i * 1.9)); dormir(c, t, i); });
plano({ t: 0, set: cuaN, cast: [lola, ...FILA], ver: [...ZS], pan: true,
  on(t) { filaDormida(t); put(lola, L0a.x, L0a.z, 0.55); lola.setFace('picara');
    lola.pose({ ...ANIM.idle(t), armR: [-1.15, 0, -0.2], head: [0.05, -0.25, 0.06], hips: [0, 0, 0.05] }); },
  post(t) { zetas(t, [FILA[0], FILA[2], FILA[4], FILA[6], FILA[8]], 1.3); },
  zoom: 1, cam: [{ pos: [0.45, 1.4, 3.75], look: [-2.7, 1.0, 0.4], fov: 42 }, { pos: [0.25, 1.35, 3.4], look: [-2.7, 1.0, 0.4], fov: 42 }] });
sfx(0.05, 'pop', 0.35);

// 0b · "…duermen en la fila del pan…"  (a la altura de las caras, la cámara recorre la fila dormida)
plano({ t: T_DUER, set: cuaN, cast: FILA, ver: [...ZS],
  on(t) { filaDormida(t); },
  post(t) { zetas(t, [FILA[0], FILA[1], FILA[2], FILA[3], FILA[4], FILA[5]], 0.9); },
  zoom: 1, cam: (t, u) => { const x = FP.x - 1.2 - 0.9 * u; return { pos: [x + 0.4, 1.35, 1.75], look: [x - 1.4, 1.15, 0.3], fov: 40 }; } });
sfx(T_DUER, 'whoosh', 0.35);

// 0c · "…menos yo."  (Lola en su cuarto, con la masa y el hornito encendido; guiño a cámara)
plano({ t: T_MENOS, set: cuarto, cast: [lola], ver: [rincon, reloj],
  on(t, u) { put(lola, L0.x, L0.z, 0.1); lola.setFace(u > 0.5 ? 'guino' : 'picara'); masaL.aplastar(0);
    lola.pose({ ...ANIM.hipHands(t), head: [0.04, -0.08, 0.16 * sm(u, -0.1, 0.25)], torso: [0.02, 0.1 * sin(u * 3), 0.03], hips: [0, 0, 0.07], y: 0.025 * Math.abs(sin(u * 9)) * (u < 0.35 ? 1 : 0) }); },
  cam: [{ pos: [0.55, 0.98, 2.35], look: [0.24, 0.84, 0.3], fov: 35 }, { pos: [0.42, 0.92, 1.75], look: [0.24, 0.86, 0.3], fov: 35 }] });
sfx(T_MENOS, 'whoosh', 0.45); sfx(T_MENOS + 0.1, 'pop', 0.5);

// 1a · "Yo amaso el mío."  (amasa tranquila; atrás el hornito brilla)
const T_Y1 = W(1, 'y', 'and'), T_PARA = W(1, 'para', 'to'), T_VIER = E.palabra(1, 'viernes', 'friday');
plano({ t: F[1].start, set: cuarto, cast: [lola], ver: [rincon, reloj],
  on(t) { lola.setFace('feliz'); lolaAmasa(t, ritmo(t, 2.4), { fuerza: 0.9 }); },
  zoom: 1, cam: [{ pos: [2.3, 1.1, 2.9], look: [0.0, 0.62, 0.2], fov: 38 }, { pos: [2.0, 1.0, 2.5], look: [0.0, 0.62, 0.2], fov: 38 }] });
for (let n = 0; n < 3; n++) { const tt = F[1].start + (0.25 + n) / 2.4; if (tt < T_Y1) sfx(tt, 'puff', 0.35); }

// 1b · "Y el panadero me dio hasta el viernes…"  (desde la ventana: él abajo, gritando, con el papel VIERNES en alto)
const P1 = { x: 3.9, z: 1.1 };
plano({ t: T_Y1, set: cuaN, cast: [pana], ver: [papelV],
  on(t) { const w = AN.ventanaLola; put(pana, P1.x, P1.z, hacia(P1, w)); pana.setFace('grito'); const s = t - T_VIER, e = EASE.back(lin(s, -0.15, 0.15));
    pana.pose({ armR: [-0.4, 0, -2.5 + 0.35 * sin(t * 17)], armL: [-1.2 - 1.3 * e, 0, 0.25], head: [-0.62, 0, 0.06 * sin(t * 9)], torso: [-0.2, 0, 0.05 * sin(t * 17)], y: 0.06 * Math.abs(sin(t * 8.5)), squash: 1 + 0.05 * sin(t * 17), hablar: 1 }); },
  post(t) { enMano(papelV, pana, 'L', 0.12, 1.5); papelV.rotateZ(0.08 * sin(t * 11)); },
  zoom: 1, cam: [{ pos: [3.5, 3.9, -1.3], look: [3.75, 0.95, 1.1], fov: 46 }, { pos: [3.55, 3.6, -1.1], look: [3.75, 1.0, 1.1], fov: 42 }] });
sfx(T_Y1 + 0.05, 'boom', 0.35); sfx(T_VIER, 'pop', 0.5);

// 1c · "…para apagar el horno."  (Lola abraza el hornito encendido: ni loca)
plano({ t: T_PARA, set: cuarto, cast: [lola], ver: [rincon, reloj],
  on(t, u, kk) { put(lola, HO.x + 0.5, HO.z + 0.45, 0.4); lola.setFace(kk < 0.5 ? 'enojada' : 'picara'); const e = EASE.back(lin(kk, 0, 0.3));
    lola.pose({ ...ANIM.idle(t), armR: [-0.6 * e, 0, -1.25 * e], armL: [-0.5 * e, 0, 0.3], head: [0.05, 0.35 * sin(t * 9) * bell(kk, 0.3, 0.9), 0.08], torso: [0, 0.2 * e, -0.1 * e], lean: 0.04 * e }); },
  zoom: 1, cam: [{ pos: [HO.x + 1.7, 1.15, HO.z + 2.7], look: [HO.x + 0.3, 0.68, HO.z + 0.2], fov: 40 }, { pos: [HO.x + 1.55, 1.1, HO.z + 2.45], look: [HO.x + 0.3, 0.68, HO.z + 0.2], fov: 40 }] });
sfx(T_PARA, 'whoosh', 0.3); sfx(T_PARA + 0.15, 'hiss', 0.35);

// 2 · "Huss. Huss. Huss."  (amasa: tres golpes, tres ángulos)
trioHuss(2, { set: cuarto, cast: [lola], ver: [rincon, reloj] }, [
  [{ pos: [0.22, 0.98, 2.65], look: [0.22, 0.62, 0.4], fov: 36 }, { pos: [0.22, 0.93, 2.35], look: [0.22, 0.62, 0.4], fov: 36 }],
  [{ pos: [1.45, 0.62, 1.15], look: [0.22, 0.56, 0.45], fov: 34 }, { pos: [1.25, 0.6, 1.0], look: [0.22, 0.56, 0.45], fov: 34 }],
  [{ pos: [-0.55, 1.95, 1.7], look: [0.22, 0.5, 0.42], fov: 36 }, { pos: [-0.42, 1.8, 1.5], look: [0.22, 0.5, 0.42], fov: 36 }],
], (t, p) => { lola.setFace(p > 0.5 ? 'risa' : 'picara'); lolaAmasa(t, p, { fuerza: 1.15 }); });

// 3a · "Pero esa noche, el olor de mi pan…"  (el olor sale de la ventana y baja por la cuadra hacia la fila dormida)
const T_LLEGO = W(3, 'llego', 'reached');
plano({ t: F[3].start, set: cuaN, cast: FILA, ver: [olor, ...ZS],
  on(t, u, kk) { filaDormida(t); olorEn(t, 0.08 + 0.95 * kk); },
  post(t) { zetas(t, [FILA[0], FILA[2], FILA[3]], 1.1); },
  zoom: 1, cam: (t, u, kk) => { const p = curva.getPoint(clamp(0.05 + 0.8 * kk, 0, 1)); return { pos: [p.x + 2.6, p.y + 0.35, 3.6], look: [p.x - 0.6, p.y - 0.25, 0.1], fov: 42 }; } });
sfx(F[3].start + 0.1, 'hiss', 0.5);

// 3b · "…llegó a la fila."  (el primero de la fila lo huele dormido: levanta la nariz y sonríe)
plano({ t: T_LLEGO, set: cuaN, cast: FILA.slice(0, 4), ver: [olor, ...ZS],
  on(t, u, kk) { filaDormida(t, 4); olorEn(t, 0.86 + 0.25 * kk); const c = FILA[0], s = sm(kk, 0.1, 0.45);
    c.pose({ ...ANIM.idle(t, 0), head: [0.35 - 0.75 * s, 0.1 * sin(t * 14) * s, -0.24 * (1 - s)], torso: [0.07 - 0.12 * s, 0, 0], y: 0.03 * s, armL: [0.08, 0, 0.1], armR: [0.08, 0, -0.1] }); },
  post(t) { zetas(t, [FILA[1], FILA[2], FILA[3]], 0.9); },
  zoom: 1, golpes: [[T_LLEGO + 0.3, 0.02]], cam: [{ pos: [QN(0).x + 1.0, 1.5, QN(0).z + 1.5], look: [QN(0).x - 0.2, 1.3, QN(0).z], fov: 40 }, { pos: [QN(0).x + 0.85, 1.48, QN(0).z + 1.28], look: [QN(0).x - 0.2, 1.32, QN(0).z], fov: 40 }] });
sfx(T_LLEGO + 0.25, 'pop', 0.45);

// 4a · "Así que la fila entera se vino a mi puerta."  (sonámbulos: brazos estirados, caminan por la vereda hacia la casa de Lola)
const T_SON = W(4, 'sonambula', 'sleepwalking');
const xZ = (i, t) => FP.x - 0.4 - 0.62 * i + 0.8 * (t - F[4].start);
plano({ t: F[4].start, set: cuaN, cast: FILA, ver: [...ZS],
  on(t) { FILA.forEach((c, i) => { const x = xZ(i, t); put(c, x, 0.35 + 0.06 * sin(i * 2.3), PI / 2); zombi(c, x + 9, t, i); }); },
  post(t) { zetas(t, [FILA[0], FILA[2], FILA[4], FILA[6]], 1.0); },
  zoom: 1, cam: (t, u) => { const x = xZ(0, t); return { pos: [x + 1.0, 1.6, 4.3], look: [x - 1.6, 0.95, 0.2], fov: 42 }; } });
sfx(F[4].start, 'whoosh', 0.35); for (let n = 0; n < 6; n++) sfx(F[4].start + n * 0.36, 'step', 0.35);

// 4b · "Sonámbula."  (desde la puerta de Lola: los sonámbulos vienen hacia cámara con los brazos estirados)
plano({ t: T_SON, set: cuaN, cast: FILA.slice(0, 4), ver: [...ZS],
  on(t, u) { FILA.slice(0, 4).forEach((c, i) => { const x = LX - 1.7 - 0.62 * i + 0.55 * u, z = 0.3 + 0.12 * (i % 2); put(c, x, z, PI / 2 - 0.15); zombi(c, x + 9, t, i); }); },
  post(t) { zetas(t, FILA.slice(0, 3), 0.9); },
  zoom: 1, cam: [{ pos: [LX - 0.15, 1.2, 0.95], look: [LX - 2.3, 1.15, 0.3], fov: 44 }, { pos: [LX - 0.25, 1.18, 0.85], look: [LX - 2.3, 1.15, 0.3], fov: 44 }] });
sfx(T_SON, 'riser', 0.3);

// 5 · "Huss. Huss. Huss."  (amasa en la puerta de su casa, con la fila dormida enfrente; al tercero, el primero recibe un pan)
const stL = puestoAmasar(lola); E.prop(stL.grupo);
const LD = { x: LX, z: LZ + 0.05 };
const QP = i => ({ x: LD.x - 0.95 - 0.62 * i, z: LD.z + stL.dz + 0.55 });
{ const Gs = husses(5);
  trioHuss(5, { set: cuaN, cast: [lola, ...FILA.slice(0, 6)], ver: [stL.grupo, ...ZS] }, [
    [{ pos: [LD.x + 0.15, 1.05, LD.z + 2.0], look: [LD.x, 0.82, LD.z], fov: 38 }, { pos: [LD.x + 0.12, 1.0, LD.z + 1.8], look: [LD.x, 0.84, LD.z], fov: 38 }],
    [{ pos: [LD.x + 1.4, 0.8, LD.z + 1.3], look: [LD.x - 1.4, 0.95, LD.z + 0.5], fov: 40 }, { pos: [LD.x + 1.3, 0.78, LD.z + 1.2], look: [LD.x - 1.4, 0.95, LD.z + 0.5], fov: 40 }],
    [{ pos: [LD.x - 0.4, 1.55, LD.z + 4.0], look: [LD.x - 1.2, 0.9, LD.z + 0.4], fov: 42 }, { pos: [LD.x - 0.45, 1.5, LD.z + 3.7], look: [LD.x - 1.2, 0.9, LD.z + 0.4], fov: 42 }],
  ], (t, p, j) => { put(lola, LD.x, LD.z, 0); stL.colocar(LD.x, LD.z, 0); lola.setFace(p > 0.5 ? 'risa' : 'picara'); lola.pose(poseAmasarAbierto(lola, p, t, { a0: stL.a0, fuerza: 1.2 })); stL.masa.aplastar(p);
      FILA.slice(0, 6).forEach((c, i) => { const q = QP(i); put(c, q.x, q.z, PI / 2); dormir(c, t, i, i === 0 ? { armL: [-1.5, 0, 0.06], armR: [-1.5, 0, -0.06], head: [0.0, 0, 0.1] } : {}); });
      panFila.visible = j === 2 && t > Gs[2] - 0.02; },
  { amp: 0.04, vol: 0.65, pos: () => [LD.x, stL.h + 0.14, LD.z + stL.dz] }); }

// 6 · "Para el jueves, la panadería estaba vacía."  (la pila de pan sin vender; el panadero de cara larga; una mosca)
const PB0 = pan.anchors.panadero;
plano({ t: F[6].start, set: pan, cast: [pana], ver: [pila, mosca],
  on(t) { put(pana, 1.2, PB0.z, 0); pana.setFace('triste'); pana.pose({ ...ANIM.idle(t), lean: 0.22, head: [0.3, 0.3 * sin(t * 0.9), 0.1], armL: [-0.5, 0, 0.3], armR: [-0.5, 0, -0.3] });
    mosca.position.set(1.0 + 0.5 * sin(t * 3.1), 1.55 + 0.2 * sin(t * 5.3), -0.3 + 0.4 * cos(t * 2.3)); },
  zoom: 1, cam: [{ pos: [-0.9, 1.55, 3.6], look: [0.95, 1.0, -0.7], fov: 42 }, { pos: [-0.6, 1.45, 3.1], look: [0.95, 1.0, -0.7], fov: 42 }] });
sfx(F[6].start, 'whoosh', 0.35); sfx(F[6].start + 0.6, 'tap', 0.3);

// --- de día: la fila (despierta) va de la puerta de Lola hasta la panadería ---
const QD = i => ({ x: LX - 0.75 - 0.62 * i, z: 0.42 + 0.06 * sin(i * 2.1) });
const NQ = FILA.length, XFIN = QD(NQ - 1).x - 0.7;
const filaDia = t => FILA.forEach((c, i) => { const q = QD(i); put(c, q.x, q.z, PI / 2 + 0.12 * sin(i * 1.3)); c.setFace(i % 3 === 0 ? 'feliz' : i % 3 === 1 ? 'neutral' : 'aburrida');
  c.pose({ ...ANIM.idle(t, i * 1.7), head: [0.04 * sin(t * 1.7 + i), 0.3 * sin(t * 0.6 + i * 2), 0.05 * sin(t * 1.2 + i)], hips: [0, 0, 0.06 * sin(t * 1.5 + i * 2.2)] }); });

// 7a · "Así que el viernes,"  (de día: la fila ahora llega hasta la puerta de Lola)
const T_EL7 = W(7, 'el', 'the', 1, 0);
plano({ t: F[7].start, set: cuaD, cast: FILA, ver: [],
  on(t) { filaDia(t); },
  zoom: 1, cam: [{ pos: [LX + 1.3, 2.2, 4.6], look: [LX - 2.6, 0.9, 0.0], fov: 44 }, { pos: [LX + 1.0, 2.0, 4.2], look: [LX - 2.6, 0.9, 0.0], fov: 44 }] });
sfx(F[7].start, 'whoosh', 0.35);

// 7b · "…el panadero vino a apagarme el horno."  (marcha decidido por la calle con un balde lleno)
const xPan = t => XFIN - 2.6 + 1.1 * (t - T_EL7);
plano({ t: T_EL7, set: cuaD, cast: [pana], ver: [], balde: true,
  on(t) { const x = xPan(t); put(pana, x, 2.2, PI / 2); pana.setFace('enojada'); pana.pose({ ...ANIM.step(pana, x + 9, { swing: 0.5 }), armR: [-0.15, 0, -0.12], head: [0.05, 0, 0], torso: [0.08, 0, 0] }); },
  zoom: 1, cam: (t, u) => { const x = xPan(t); return { pos: [x + 1.6, 1.1, 4.7 - 0.1 * u], look: [x - 0.05, 0.95, 2.2], fov: 36 }; } });
for (let n = 0; n < 5; n++) sfx(T_EL7 + 0.1 + n * 0.38, 'step', 0.5);

// 8a · "Pero para llegar a mi puerta,"  (frena al final de la fila: de espaldas, la fila larguísima hasta la casa de Lola)
const T_TUVO = W(8, 'tuvo', 'he');
plano({ t: F[8].start, set: cuaD, cast: [pana, ...FILA], ver: [], balde: true,
  on(t) { filaDia(t); const w = ANIM.walkStop(pana, t, F[8].start - 0.5, 0.95, { vel: 1.1, swing: 0.45, freno: 0.35 }); put(pana, XFIN - 0.95 + w.dist, 0.45, PI / 2); pana.setFace('sorprendida');
    pana.pose(w.done ? { ...ANIM.idle(t), ...ANIM.brake(t, F[8].start - 0.5 + w.T), armR: [-0.15, 0, -0.12], head: [-0.05, 0, 0] } : { ...w.pose, armR: [-0.15, 0, -0.12] }); },
  zoom: 1, cam: [{ pos: [XFIN - 1.7, 1.75, 1.3], look: [XFIN + 1.6, 1.05, 0.4], fov: 42 }, { pos: [XFIN - 1.5, 1.7, 1.2], look: [XFIN + 1.6, 1.05, 0.4], fov: 42 }] });
sfx(F[8].start + 0.3, 'tap', 0.4);

// 8b · "…tuvo que hacer la fila."  (de frente: se resigna, hombros abajo, se pone último)
plano({ t: T_TUVO, set: cuaD, cast: [pana, ...FILA.slice(NQ - 3)], ver: [], balde: true,
  on(t, u, kk) { filaDia(t); put(pana, XFIN, 0.45, PI / 2); pana.setFace(kk < 0.4 ? 'enojada' : 'triste');
    pana.pose({ ...ANIM.idle(t), armR: [-0.12, 0, -0.12], armL: [0.1, 0, 0.12 + 0.3 * bell(kk, 0.35, 0.8)], head: [0.25 * sm(kk, 0.3, 0.7), 0, 0], lean: 0.06 * sm(kk, 0.3, 0.7), y: -0.03 * sm(kk, 0.3, 0.7) }); },
  zoom: 1, cam: [{ pos: [XFIN + 1.3, 1.25, 1.75], look: [XFIN - 0.05, 1.05, 0.45], fov: 40 }, { pos: [XFIN + 1.15, 1.22, 1.55], look: [XFIN - 0.05, 1.07, 0.45], fov: 40 }] });
sfx(T_TUVO + 0.35, 'clang', 0.25);

// 9a · "Tres horas."  (ya es de noche: la fila entera duerme parada, él también cabecea)
const T_SE = W(9, 'se', 'he');
const filaNoche = t => FILA.forEach((c, i) => { const q = QD(i); put(c, q.x, q.z, PI / 2 + 0.12 * sin(i * 1.3)); dormir(c, t, i); });
plano({ t: F[9].start, set: cuaN, cast: [pana, ...FILA], ver: [...ZS], balde: true,
  on(t, u, kk) { filaNoche(t); put(pana, XFIN, 0.45, PI / 2); const s = sm(kk, 0.2, 0.9); pana.setFace(kk < 0.5 ? 'aburrida' : 'ojos_cerrados');
    pana.pose({ ...ANIM.idle(t), armR: [-0.1, 0, -0.12], head: [0.4 * s + 0.1 * sin(t * 5) * bell(kk, 0.3, 0.8), 0, 0.1 * s], ...(kk < 0.45 ? { mouth: 'o' } : {}) }); },
  post(t) { zetas(t, [FILA[NQ - 1], FILA[NQ - 3], FILA[NQ - 5], FILA[NQ - 7]], 1.1); },
  zoom: 1, cam: [{ pos: [XFIN - 1.2, 2.3, 4.3], look: [XFIN + 2.2, 0.9, 0.2], fov: 44 }, { pos: [XFIN - 1.0, 2.1, 3.9], look: [XFIN + 2.2, 0.9, 0.2], fov: 44 }] });
sfx(F[9].start, 'whoosh', 0.35);

// 9b · "Se durmió parado."  (primer plano: dormido con el balde, cabecea, las zetas; gotea el balde)
plano({ t: T_SE, set: cuaN, cast: [pana, FILA[NQ - 1]], ver: [ZS[0], gotas], balde: true,
  on(t) { filaNoche(t); put(pana, XFIN, 0.45, PI / 2); pana.setFace('ojos_cerrados'); const n = 0.5 + 0.5 * sin(t * 2.2);
    pana.pose({ ...ANIM.idle(t), armR: [-0.05, 0, -0.1], head: [0.22 + 0.12 * n, 0, 0.18], torso: [0.08, 0, 0.05 * sin(t * 1.1)], y: -0.015 * n }); },
  post(t) { zetas(t, [pana], 1.4); const b = baldeMano.getWorldPosition(new THREE.Vector3());
    gotasP.forEach((m, i) => { const s = ((t * 1.6 + i * 0.2) % 1); m.position.set(b.x + 0.1, b.y + 0.02 - 0.75 * s * s, b.z + 0.05); m.visible = s < 0.95; }); },
  zoom: 1, cam: [{ pos: [XFIN + 1.1, 1.3, 1.85], look: [XFIN, 1.05, 0.45], fov: 40 }, { pos: [XFIN + 1.0, 1.28, 1.7], look: [XFIN, 1.07, 0.45], fov: 40 }] });
sfx(T_SE + 0.2, 'pop', 0.3);

// 10a · "Cuando por fin llegó,"  (se abre la puerta del cuarto: el panadero a contraluz, con el balde)
const T_NO = W(10, 'no', 'he', 0, 1);
const PD0 = { x: -2.05, z: 1.5 };
plano({ t: F[10].start, set: cuarto, cast: [pana], ver: [puerta, rincon], balde: true,
  entrar() { puerta.position.x = -2.5; },
  on(t, u) { abrir(1.9 * EASE.out(lin(u, -0.2, 0.25))); put(pana, PD0.x, PD0.z, PI / 2); pana.setFace('enojada'); pana.pose({ ...ANIM.idle(t), head: [0.05, 0, 0], armR: [-0.6, 0, -0.1], armL: [-0.2, 0, 0.1] }); },
  cam: [{ pos: [0.5, 0.95, 1.2], look: [-2.2, 0.95, 1.5], fov: 40 }, { pos: [0.0, 0.98, 1.3], look: [-2.2, 1.0, 1.5], fov: 40 }], golpes: [[F[10].start + 0.05, 0.02]] });
sfx(F[10].start, 'boom', 0.45);

// 10b · "…no me apagó el horno."  (levanta el balde frente al hornito… lo huele, y lo baja)
const PH = { x: HO.x - 0.72, z: HO.z + 0.4 };
plano({ t: T_NO, set: cuarto, cast: [pana], ver: [rincon], balde: true,
  on(t, u, kk) { put(pana, PH.x, PH.z, hacia(PH, HO)); const sube = EASE.back(lin(kk, 0, 0.22)), baja = sm(kk, 0.5, 0.85), hue = bell(kk, 0.25, 0.7);
    pana.setFace(kk < 0.25 ? 'enojada' : kk < 0.6 ? 'sorprendida' : 'feliz');
    pana.pose({ ...ANIM.idle(t), armR: [(-1.9 * sube) * (1 - baja) - 0.15, 0, -0.15], armL: [-1.2 * sube * (1 - baja), 0, 0.2], head: [-0.35 * hue, 0.12 * sin(t * 16) * hue, 0], lean: 0.08 * hue, y: 0.02 * hue }); },
  zoom: 1, cam: [{ pos: [HO.x + 0.05, 1.3, HO.z + 3.4], look: [HO.x - 0.45, 0.9, HO.z + 0.2], fov: 42 }, { pos: [HO.x + 0.02, 1.27, HO.z + 3.1], look: [HO.x - 0.45, 0.9, HO.z + 0.2], fov: 42 }] });
sfx(T_NO + 0.1, 'whoosh', 0.3); sfx(T_NO + (F[11].start - T_NO) * 0.6, 'pop', 0.4);

// 11 · "Me pidió que le enseñara."  (al lado de la mesa, cara de por favor; el balde en el piso)
const PBF = puestoEn(pana, HM + 0.1 + 0.16), BX = 1.05, BZ = ZM + 0.02 - PBF.z;
baldePiso.position.set(BX + 0.45, 0, BZ + 0.15);
plano({ t: F[11].start, set: cuarto, cast: [pana], ver: [rincon, baldePiso],
  on(t, u) { put(pana, BX, BZ, -0.55); pana.setFace('triste'); const e = EASE.back(lin(u, -0.1, 0.35));
    pana.pose({ armL: [-1.5 * e, 0, -0.3 * e], armR: [-1.5 * e, 0, 0.3 * e], head: [0.22, -0.2, -0.16], eyes: [-0.6, 0.5], torso: [0.08, 0, 0], y: -0.01 * sin(t * 5), crouch: 0.2 * e, hablar: u > 0.2 && u < 0.8 ? 1 : 0 }); },
  cam: [{ pos: [0.35, 1.24, 1.85], look: [1.02, 1.17, 0.3], fov: 38 }, { pos: [0.45, 1.22, 1.6], look: [1.02, 1.17, 0.3], fov: 38 }] });
sfx(F[11].start + 0.1, 'tap', 0.35);

// 12 · "Huss. Huss. Huss."  (los dos, lado a lado: el remate)
{ const Gs = trioHuss(NF - 1, { set: cuarto, cast: [lola, pana], ver: [rincon, masaBProp, reloj, baldePiso] }, [
    [{ pos: [0.64, 1.0, 3.0], look: [0.64, 0.74, 0.35], fov: 40 }, { pos: [0.64, 0.96, 2.75], look: [0.64, 0.74, 0.35], fov: 40 }],
    [{ pos: [1.75, 1.0, 1.75], look: [1.0, 0.92, 0.35], fov: 36 }, { pos: [1.6, 0.98, 1.55], look: [1.0, 0.92, 0.35], fov: 36 }],
    [{ pos: [0.5, 1.0, 2.5], look: [0.64, 0.72, 0.35], fov: 40 }, { pos: [0.42, 1.12, 3.2], look: [0.64, 0.74, 0.3], fov: 40, ease: true }],
  ], (t, p, j) => { const fin = t - Gs[2], pp = fin > 0.3 ? Math.max(p, ritmo(t - Gs[2] - 0.3, 2.6, 0)) : p;
    lola.setFace(pp > 0.4 ? 'risa' : 'picara'); lolaAmasa(t, pp, { fuerza: 1.25 });
    put(pana, BX, BZ, 0); pana.setFace(t > Gs[1] + 0.02 ? 'risa' : t > Gs[0] ? 'sorprendida' : 'neutral'); pana.pose(poseAmasarAbierto(pana, pp, t, { a0: PBF.a0, fuerza: 1.2, k: 2 })); masaB.aplastar(pp); },
  { amp: 0.05, pufN: 8, vol: 0.8 });
  Gs.forEach(g => H.puf(g, [1.05, HM + 0.3, ZM + 0.02], { n: 8, r: 0.28, size: 0.09 })); }

E.iniciar();
