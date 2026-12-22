// inthistown — itt_otrovideo (REESCRITO 21-dic, ~36 s): "En este pueblo todos salen disfrazados… menos yo." (ES y EN: la misma escena)
// PROMESA (frase 2, ~2,6 s): "Pero hoy se fueron a otro video. Y tengo hasta el final de este para traerlos." Pero/así que: los llama con su
// huss -> ni eco -> así que va al otro video: igual pero en otros colores, y los suyos le aplauden a otra (Mora) -> allá los disfraces son
// mejores (al panadero, un bigote enorme) -> así que por primera vez se disfraza ella (la pila de sombreros) -> el panadero se hace el
// distraído -> al video le quedan diez segundos (reloj en pantalla) -> así que se saca todo y grita lo suyo (trío en el otro video) ->
// "acá dicen pim… no es lo mismo" -> PAGO: "Volvieron todos. En el último segundo." + trío final con todo el pueblo de vuelta.
// Un plano por frase u oración; tríos en mini-planos cortados EN los golpes (golpesHuss). Todo sale de los tiempos de la voz.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, rcyl, toy, LOOK4 } from '/lib/blocky.js';
import { plaza, afueras, atril, cartelRuta, prepararRender } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, paloma, posar, globo, sobre, globoPop, sombreroDe, hud, poseLlamar,
  golpesHuss, inicioTrioHuss, saltitoHuss, crearMora } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { kiosco: 'KIOSCO', ruta: ['OTRO VIDEO', '→'], pueblo: ['BIENVENIDOS AL', 'PUEBLO DEL HUSS'] },
             en: { kiosco: 'KIOSK', ruta: ['OTHER VIDEO', '→'], pueblo: ['WELCOME TO', 'HUSS TOWN'] } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.2;
// golpes de los tríos desde el timing (huss_fijo deja las 3 palabras en los golpes; la laptop no recibe huss.json y puede tener uno viejo)
const GH = i => golpesHuss(inicioTrioHuss(E.palabras(i).slice(0, 3).map(w => w.start + 0.05)));
const sin = Math.sin, cos = Math.cos;
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };
const W = (i, ...ps) => E.palabra(i, ...ps);
/** n-ésima palabra (0 = primera) de la frase i que empieza con alguno de los prefijos. */
const Wn = (i, n, ...ps) => { const nn = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
  const ws = E.palabras(i).filter(w => ps.some(p => nn(w.text).startsWith(nn(p)))); return ws.length ? ws[Math.min(n, ws.length - 1)].start : (F[i].start + F[i].end) / 2; };
const WS = k.timing.words;
const dice = t => WS.some(w => t >= w.start - 0.03 && t <= w.end + 0.02);
/** Boca: alterna "hablando" mientras suena la voz; si no, la cara base. */
const boca = (c, t, base = 'feliz', k0 = 0) => c.setFace(dice(t) && Math.floor(t * 8 + k0) % 2 ? 'hablando' : base);
const viaje = (a, b, e) => ({ pos: a.pos.map((v, i) => lerp(v, b.pos[i], e)), look: a.look.map((v, i) => lerp(v, b.look[i], e)), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll || 0, b.roll || 0, e) });
const cm = (pos, look, fov = 44, kk = 0.08) => [{ pos, look, fov }, { pos: pos.map((v, i) => v + (look[i] - v) * kk), look: look.map((v, i) => v + (i === 1 ? 0.004 : 0)), fov }];
/** Plano de frente (cara en el tercio de arriba, subtítulo en el pecho, coletas enteras). yaw: de qué lado está la cámara (0 = +z). */
function cara(p, { d = 1.7, lado = 0.25, alto = 1.06, fov = 40, acerca = 0.16, yaw = 0, sube = 0, y0 = 0 } = {}) {
  d = Math.max(d, 1.68); const hh = d * E.alejar * Math.tan(fov * PI / 360), mira = 1.1 - 0.45 * hh + sube + y0;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, alto + y0, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, mira, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, mira + 0.004, p.z], fov }];
}

// ---- golpes de los tríos ----
const prep = (t, gs, a = 0.13) => gs.reduce((m, g) => (t > g - a && t < g ? Math.max(m, sin(PI / 2 * (t - (g - a)) / a)) : m), 0);
const imp = (t, gs, d = 0.14) => gs.reduce((m, g) => (t >= g && t < g + d ? Math.max(m, 1 - (t - g) / d) : m), 0);
const cual = (t, gs, a = 0.13) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
/** Lola: salto firme que ATERRIZA en cada golpe (puños abajo y afuera en el impacto). */
function saltoHuss(t, gs) {
  const s = saltitoHuss(t, gs, { alto: 0.17, sube: 0.15, cae: 0.13, aplaste: 0.3 }), p = prep(t, gs, 0.15), m = imp(t, gs, 0.16);
  return { y: s.y, crouch: s.crouch, squash: 1 - 0.06 * m, armR: [-0.25 + 0.35 * p, 0, -0.35 - 0.75 * m - 0.2 * p], armL: [-0.25 + 0.35 * p, 0, 0.35 + 0.75 * m + 0.2 * p],
    head: [0.08 * m - 0.1 * p, 0, 0], torso: [0.08 * m, 0, 0], legL: [0, 0, 0.1 * p], legR: [0, 0, -0.1 * p], snap: true };
}
/** Mora: golpe de baile en cada pim (1: brazo der. arriba; 2: el izq.; 3: los dos en V + saltito). */
function pimPose(t, gs) {
  const j = cual(t, gs, 0.1), m = imp(t, gs, 0.18);
  const s = saltitoHuss(t, [gs[2]], { alto: 0.1, sube: 0.12, cae: 0.12, aplaste: 0.2 });
  const hip = (j === 0 ? 1 : j === 1 ? -1 : 0) * (0.14 + 0.06 * m);
  const armR = j === 1 ? [0.1, 0, -0.3] : [-0.37, 0, -2.45 - 0.15 * m];
  const armL = j === 0 ? [0.1, 0, 0.3] : [-0.37, 0, 2.45 + 0.15 * m];
  return { armR, armL, hips: [0, 0, hip], torso: [0, 0, -hip * 0.8], head: [0.05, 0, hip * 0.9], y: s.y, crouch: s.crouch + 0.1 * m, legL: [0, 0, j === 0 ? 0.25 : 0.05], legR: [0, 0, j === 1 ? -0.25 : -0.05], snap: true };
}
/** Aplauso (manos que se juntan adelante). */
const aplaude = (t, k0 = 0, f = 9) => { const ap = Math.abs(sin(t * f + k0)); return { armR: [-1.25, 0, 0.36 * ap - 0.05], armL: [-1.25, 0, -0.36 * ap + 0.05], head: [-0.06, 0, 0.04 * sin(t * 3 + k0)] }; };

// ------------------------------------------------ escenarios ------------------------------------------------

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const AT2 = { x: 0, z: 4.4 };
const cajon = () => rbox(0.5, 0.18, 0.42, 0xb9783f, { y: 0.42 + 0.09, z: -0.2, r: 0.02 });   // cajón sobre la tarima (las nenas no llegan al atril)
// el OTRO video: la misma plaza, otros colores (y su tarima, donde aplauden a Mora)
const plz2 = E.set(plaza(scene, { cartel: TX.kiosco }));
const tarima2 = atril({ seed: 9, color: 0x6a4c93 }); tarima2.group.position.set(AT2.x, 0, AT2.z); tarima2.group.rotation.y = PI; plz2.group.add(tarima2.group); tarima2.group.add(cajon());
{ const u0 = plz2.update; plz2.update = t => { u0(t); tarima2.update(t); }; }
/** Corre el tono de todo el decorado (copias de los materiales): otro video, otra paleta. */
function tonoDe(set, dh = 0.5, ds = 0.05, dl = -0.02) {
  const copias = new Map();
  set.group.traverse(o => { if (!o.isMesh) return; const conv = m => { if (!m || !m.color) return m; let c = copias.get(m); if (!c) { c = m.clone(); c.color.offsetHSL(dh, ds, dl); copias.set(m, c); } return c; };
    o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); });
}
tonoDe(plz2, 0.47, 0.06, -0.03);
const afu = E.set(afueras(scene, { cartel: TX.pueblo, huss: ' ' }));
{ const cr = cartelRuta(TX.ruta, { fondo: '#2f6fd6', w: 2.2, h: 1.05, alto: 0.95 }); cr.group.position.set(2.15, 0, 6.2); cr.group.rotation.y = PI + 0.25; afu.group.add(cr.group); }

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const mora = E.actor(crearMora(makeBlocky));

/** Disfraces del pueblo: piezas encima del avatar (cabeza: origen en la base, frente a +z; torso: origen en la cadera). */
function capa(c, color, borde = null) { const D = c.dims; c.parts.torso.add(rbox(D.torW * 1.05, D.tor * 1.22, 0.02, color, { y: D.tor * 0.4, z: -D.dep / 2 - 0.016, rx: 0.07, r: 0.006 }));
  if (borde) c.parts.torso.add(rbox(D.torW * 1.25, D.tor * 0.12, D.dep * 1.15, borde, { y: D.tor * 0.97, r: 0.02 })); }
function disfraz(c, tipo) {
  const D = c.dims, h = c.parts.head, w = D.hW, hh = D.hH, kz = D.hD / D.hW, fy = hh * 0.5, fs = w * LOOK4.cara.tam;
  if (tipo === 'bruja') { h.add(rcyl(0.95 * w, 0.05 * hh, 0x2a1f3a, { y: 0.92 * hh, sz: kz, rr: 0.02 * hh, seg: 14 }));
    const cono = new THREE.Mesh(new THREE.ConeGeometry(0.42 * w, 1.0 * hh, 14), toy(0x2a1f3a)); cono.position.set(0.04 * w, 1.45 * hh, 0); cono.rotation.z = -0.2; cono.castShadow = true; h.add(cono);
    h.add(rcyl(0.43 * w, 0.1 * hh, 0x9b5de5, { y: 0.96 * hh, sz: kz, rr: 0.02 * hh, seg: 14 })); capa(c, 0x6a3fa0); }
  if (tipo === 'conejo') { for (const sx of [-1, 1]) { const o = G(); o.position.set(sx * 0.22 * w, 0.95 * hh, 0); o.rotation.z = -sx * 0.14; h.add(o);
      o.add(rbox(0.17 * w, 0.75 * hh, 0.09 * D.hD, 0xffffff, { y: 0.37 * hh, r: 0.04 * w })); o.add(rbox(0.09 * w, 0.55 * hh, 0.02, 0xff8fb1, { y: 0.37 * hh, z: 0.05 * D.hD, r: 0.02 * w, shadow: false })); }
    h.add(rbox(0.12 * w, 0.08 * w, 0.03, 0xff8fb1, { y: fy - 0.1 * fs, z: D.hD / 2 + 0.01, r: 0.02 * w, shadow: false })); }
  if (tipo === 'vikingo') { h.add(rcyl(0.56 * w, 0.32 * hh, 0x9aa3b5, { y: 0.78 * hh, sz: kz, rr: 0.14 * hh, seg: 14 })); h.add(rcyl(0.575 * w, 0.07 * hh, 0xc9962e, { y: 0.8 * hh, sz: kz, rr: 0.02 * hh, seg: 14 }));
    for (const sx of [-1, 1]) { const cu = new THREE.Mesh(new THREE.ConeGeometry(0.09 * w, 0.5 * hh, 10), toy(0xfff3df)); cu.position.set(sx * 0.66 * w, 1.08 * hh, 0); cu.rotation.z = -sx * 0.75; cu.castShadow = true; h.add(cu); }
    capa(c, 0xb5523b); }
  if (tipo === 'heroe') { capa(c, 0xe63946); c.parts.torso.add(rbox(D.torW * 0.42, D.torW * 0.42, 0.012, 0xffd23a, { y: D.tor * 0.62, z: D.dep / 2 + 0.008, rz: PI / 4, r: 0.01, shadow: false }));
    h.add(rcyl(0.515 * w, 0.09 * hh, 0xe63946, { y: 0.86 * hh, sz: kz, rr: 0.02 * hh, seg: 14 })); }
  if (tipo === 'payaso') { const n = new THREE.Mesh(new THREE.SphereGeometry(0.09 * w, 16, 12), toy(0xe63946, { roughness: 0.3 })); n.position.set(0, fy - 0.1 * fs, D.hD / 2 + 0.035); h.add(n);
    for (const sx of [-1, 1]) for (const [dy, col] of [[0.62, 0xff8a1f], [0.92, 0x3fa7d6]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.2 * w, 14, 10), toy(col)); b.position.set(sx * 0.55 * w, dy * hh, -0.05 * D.hD); b.castShadow = true; h.add(b); }
    const gc = new THREE.Mesh(new THREE.ConeGeometry(0.2 * w, 0.5 * hh, 14), toy(0xffd23a)); gc.position.set(0, 1.2 * hh, 0); h.add(gc);
    c.parts.torso.add(rbox(D.torW * 1.3, D.tor * 0.14, D.dep * 1.3, 0xffffff, { y: D.tor * 0.97, r: 0.03 })); }
  if (tipo === 'pirata') { const s = G(); s.position.y = 0.95 * hh; h.add(s); s.add(rbox(1.5 * w, 0.32 * hh, 0.5 * D.hD, 0x1e1428, { y: 0.18 * hh, r: 0.05 * w }));
    s.add(rbox(0.9 * w, 0.2 * hh, 0.55 * D.hD, 0x1e1428, { y: 0.36 * hh, r: 0.05 * w })); s.add(rbox(0.16 * w, 0.16 * w, 0.02, 0xffffff, { y: 0.2 * hh, z: 0.26 * D.hD, r: 0.03 * w, shadow: false }));
    s.add(rbox(1.52 * w, 0.04 * hh, 0.52 * D.hD, 0xffc145, { y: 0.04 * hh, r: 0.01 })); capa(c, 0x8a1c2b); }
  if (tipo === 'corona') { const s = G(); s.position.y = 0.94 * hh; h.add(s); const oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.22, roughness: 0.35 });
    s.add(rcyl(0.5 * w, 0.16 * hh, oro, { sz: kz, rr: 0.02 * hh, seg: 14 })); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const p = new THREE.Mesh(new THREE.ConeGeometry(0.07 * w, 0.2 * hh, 4), oro); p.position.set(sin(a) * 0.46 * w, 0.24 * hh, cos(a) * 0.46 * w * kz); s.add(p); }
    s.add(rbox(0.1 * w, 0.1 * w, 0.03, 0xe63946, { y: 0.08 * hh, z: 0.5 * w * kz + 0.01, r: 0.02, shadow: false })); capa(c, 0xc4303c, 0xffffff); }
}
const bigoteGrande = (c) => { const D = c.dims, g = G(), fy = D.hH * 0.5, fs = D.hW * LOOK4.cara.tam; g.position.set(0, fy - 0.242 * fs + D.hH * 0.09, D.hD / 2 + 0.012);
  for (const sx of [-1, 1]) { g.add(rbox(D.hW * 0.36, D.hH * 0.12, 0.03, 0x4a3222, { x: sx * D.hW * 0.17, rz: sx * 0.18, r: 0.012 })); g.add(rbox(D.hW * 0.12, D.hH * 0.12, 0.03, 0x4a3222, { x: sx * D.hW * 0.37, y: D.hH * 0.05, rz: sx * 0.9, r: 0.012 })); }
  g.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); c.parts.head.add(g); return g; };

const VLOOK = [[1, 'bruja'], [2, 'conejo'], [3, 'vikingo'], [5, 'heroe'], [6, 'payaso']];
const vec = VLOOK.map(([s, d]) => { const c = E.actor(makeBlocky({ ...LOOKS.vecino(s), gorro: null })); disfraz(c, d); return c; });
const pana = E.actor(makeBlocky({ ...LOOKS.panadero, gorro: null })); disfraz(pana, 'pirata');
const bigotazo = bigoteGrande(pana); bigotazo.visible = false;
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
disfraz(alc, 'corona');
const TODOS = [...vec, pana, alc];

// ------------------------------------------------ utilería ------------------------------------------------
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const gM = [0, 1, 2].map(i => E.prop(globo('PIM!', { cola: i % 2 ? -1 : 1, alto: 0.3, color: '#1e7a3a', borde: '#1e7a3a' })));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const globos = (arr, t, j, gs, c, o = {}) => { arr.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(arr[j], c, t, gs[j] - 0.03, Infinity, { sube: 0.03, lado: j === 1 ? -0.14 : j === 2 ? -0.02 : 0.08, s: 0.8 + 0.05 * j, ...o }); };
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
{ const cono = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 12), toy(0xff4f9a)); cono.position.set(0.01, 0.13, 0.0); cono.rotation.z = -0.25; tito.hd.add(cono);
  const bo = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), toy(0xffffff)); bo.position.set(0.024, 0.18, 0); tito.hd.add(bo); }
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
// gorro de panadero suelto (plantilla para la pila y para lo tirado)
const gorroSuelto = G();
{ const w = 0.24, hh = 0.17; gorroSuelto.add(rcyl(0.6 * w, 0.26 * hh, 0xffffff, { rr: 0.03 * hh, seg: 14 })); gorroSuelto.add(rcyl(0.66 * w, 0.55 * hh, 0xffffff, { y: 0.22 * hh, rr: 0.15 * hh, seg: 14 })); }
// el disfraz de Lola: TODOS los sombreros apilados + bigote (la primera vez que se disfraza)
const pila = G();
{ const D = lola.dims; const a = sombreroDe(lola, 0x3a2a55); a.position.y = 0; pila.add(a); const b = sombreroDe(lola, 0xff8fb1); b.position.set(0.01, a.userData.alto * 0.92, 0); b.rotation.z = 0.08; pila.add(b);
  const ch = gorroSuelto.clone(); ch.scale.setScalar(D.hW / 0.24 * 0.95); ch.rotation.set(0, 0, -0.05); ch.position.set(-0.005, a.userData.alto * 1.84, 0); pila.add(ch);
  pila.position.y = D.hH * 0.97; lola.parts.head.add(pila); E.prop(pila, lola.parts.head); }
const bigoteLola = E.prop(bigoteGrande(lola), lola.parts.head);
// lo que se saca: sombreros y gorro tirados en el piso
const tirados = E.prop(G());
{ const s1 = sombreroDe(lola, 0xff8fb1); s1.position.set(0.45, 0, 0.3); s1.rotation.set(0.1, 0.5, 0.25); tirados.add(s1);
  const s2 = sombreroDe(lola, 0x3a2a55); s2.position.set(-0.5, 0, 0.15); s2.rotation.set(-0.15, -0.3, 0); tirados.add(s2);
  const ch = gorroSuelto.clone(); ch.scale.setScalar(lola.dims.hW / 0.24 * 0.95); ch.position.set(0.15, 0.02, -0.4); ch.rotation.set(0, 0.3, 1.45); tirados.add(ch); }
// reloj del video (cuenta los segundos que quedan), pegado a la pantalla
const reloj = E.prop(hud('0:10', { alto: 0.075, color: '#ffd23a' }));

const titoHombro = t => { posar(tito, pana, 'hombroL', { giro: 0.2 }); tito.anim(t, { mira: [0.05, 0.3 * sin(t * 1.4)] }); };

// ---- soga de Lola (como itt_espera): tubo entre las dos manos; un saltito por huss en el trío ----
const soga = G(); const sogaM = new THREE.Mesh(new THREE.BufferGeometry(), toy(0xff5a7a)); sogaM.castShadow = true; sogaM.frustumCulled = false; soga.add(sogaM);
const mangos = [0, 1].map(() => { const m = rbox(0.045, 0.12, 0.045, 0x3fa7d6, { r: 0.015 }); soga.add(m); return m; });
E.prop(soga);
const NP = 25, _pts = Array.from({ length: NP }, () => new THREE.Vector3()), _c = new THREE.Vector3();
const W_SOGA = 2 * PI * 1.7;
const faseSoga = t => -W_SOGA * t;
function sogaEn(c, ph, colgada = 0) {
  c.hand('L', _a); c.hand('R', _b); const yaw = c.root.rotation.y, fx = sin(yaw), fz = cos(yaw);
  for (let s = 0; s < NP; s++) { const q = s / (NP - 1), w = Math.pow(sin(PI * q), 0.75), p = _pts[s].copy(_a).lerp(_b, q);
    const rd = Math.max(0.05, p.y - 0.015), r = lerp(rd, 1.0, (1 - cos(ph)) / 2);
    p.x += w * fx * sin(ph) * r * 0.9; p.y += -w * cos(ph) * r; p.z += w * fz * sin(ph) * r * 0.9;
    if (colgada > 0) { const h = _c.copy(_a).add(_b.clone().sub(_a).multiplyScalar(0.12 * q)); h.y -= (h.y - 0.02) * Math.pow(sin(PI * q), 0.6); h.x += 0.12 * fx * sin(PI * q); h.z += 0.12 * fz * sin(PI * q); p.lerp(h, colgada); } }
  sogaM.geometry.dispose(); sogaM.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(_pts.map(v => v.clone())), 56, 0.011, 6, false);
  mangos[0].position.copy(_pts[0]); mangos[1].position.copy(_pts[NP - 1]);
}
function saltaSoga(t, extra = {}, ph = faseSoga(t)) {
  const up = Math.pow(Math.max(0, cos(ph)), 4), b = 0.1 * sin(ph);
  return { ...ANIM.idle(t), armL: [-0.42 + b, 0, 0.34 + 0.05 * cos(ph)], armR: [-0.42 + b, 0, -0.34 - 0.05 * cos(ph)], y: 0.085 * up, crouch: 0.1 * Math.pow(Math.max(0, -cos(ph)), 3),
    legL: [0, 0, 0.05], legR: [0, 0, -0.05], head: [0.12, 0, 0.02 * sin(t * 5)], ...extra };
}
function vueltasTrio(t, gs, V0 = 0, previa = null) {
  const B = gs.map(g => g - 0.06), r = 1 / (B[2] - B[1]);
  if (t <= B[0]) return previa ? previa(t) : V0 - (B[0] - t) * r;
  if (t <= B[2]) { const j = t < B[1] ? 0 : 1; return V0 + j + (t - B[j]) / (B[j + 1] - B[j]); }
  const tau = 0.12; return V0 + 2 + r * tau * (1 - Math.exp(-(t - B[2]) / tau));
}
function saltaTrio(t, gs, ph, extra = {}) {
  const s = saltitoHuss(t, gs, { alto: 0.09, sube: 0.12, cae: 0.1, aplaste: 0.2 }), a = s.y / 0.09, b = 0.1 * sin(ph);
  return { ...ANIM.idle(t), armL: [-0.42 + b, 0, 0.34 + 0.05 * cos(ph)], armR: [-0.42 + b, 0, -0.34 - 0.05 * cos(ph)], y: s.y, crouch: s.crouch,
    squash: 1 + 0.04 * a - 0.09 * (s.crouch / 0.2), legL: [0.25 * a, 0, 0.05], legR: [0.3 * a, 0, -0.05], head: [0.1 - 0.06 * a, 0, 0.02 * sin(t * 5)], ...extra };
}
const colgar = (t, gs) => sm(t, gs[2] + 0.08, gs[2] + 0.45);
const g2 = GH(2);
const T_A = g2[0] - 0.06 - 1.0, V0 = Math.round(1.7 * (g2[0] - 0.06));
const T_SOGA = F[1].start - 0.05;                                       // empieza a saltar en "Yo salgo así"
const phLola = t => (t <= T_A ? faseSoga(t) : -2 * PI * vueltasTrio(t, g2, V0, tt => lerp(1.7 * T_A, V0, (tt - T_A) / (g2[0] - 0.06 - T_A))));
const sogaPost = t => (t < T_SOGA ? sogaEn(lola, 0, 1) : sogaEn(lola, phLola(t), 0));
const sogaColgada = () => sogaEn(lola, 0, 1);
const lolaQuieta = (t, p, yaw, extra = {}, base = 'picara') => { put(lola, p.x, p.z, yaw); lola.setFace(base); lola.pose({ ...ANIM.idle(t), armL: [-0.25, 0, 0.12], armR: [-0.3, 0, -0.2], ...extra }); };
const verSoga = [soga, tito.g];

// ================================================ LA PLAZA (arranque normal) ================================================
const g13 = GH(13), g16 = GH(16);
const C0 = { x: 0, z: -3.6 }, RD = 3.05;                              // ronda del desfile alrededor de la fuente
const LP = { x: -0.8, z: 2.1 };
const T_SALEN = F[1].start + 0.1;                                      // se van (promesa)
const loopP = (i, t) => { const a = 1.35 + i * (2 * PI / TODOS.length) + 0.21 * t; return { x: C0.x + RD * cos(a), z: C0.z + RD * sin(a), yaw: -a + PI }; };
/** El desfile: dan vueltas a la fuente (cada uno con su pasito); desde T_SALEN se van de la plaza hacia -z, de espaldas a la cámara. */
function desfile(t, { cara0 = null } = {}) {
  bigotazo.visible = false;
  TODOS.forEach((c, i) => {
    if (t < T_SALEN) { const p = loopP(i, t); put(c, p.x, p.z, p.yaw); c.setFace(cara0 ?? (Math.floor(t * 1.5 + i) % 3 ? 'feliz' : 'risa'));
      const extra = i % 3 === 0 ? { armR: [0, 0, -2.5 + 0.35 * sin(t * 8 + i)] } : i % 3 === 1 ? { head: [0, 0.2 * sin(t * 2 + i), 0.08 * sin(t * 4 + i)] } : {};
      c.pose({ ...ANIM.walk(t + i * 0.37, 0.75), ...extra }); return; }
    const p0 = loopP(i, T_SALEN), u = t - T_SALEN, d = 0.9 * u;
    put(c, p0.x + 0.15 * (i - 3) * u, p0.z - d, PI + 0.05 * (i - 3)); c.setFace('feliz');
    c.pose({ ...ANIM.walk(t + i * 0.37, 0.95), ...(i % 2 ? { armR: [0, 0, -2.5 + 0.35 * sin(t * 8 + i)] } : {}) });
  });
}
function trio(gs, base, cams, on, post, { amp = 0.03, sonido = 'thud', vol = 0.45 } = {}) {
  cams.forEach((cam, j) => E.plano({ ...base, t: gs[j], cam, golpes: [[gs[j], amp]], on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  gs.forEach(g => { sfx(g, sonido, vol); sfx(g + 0.02, 'pop', 0.3); });
}
const fovMag = (fov, m) => 2 * Math.atan(Math.tan(fov * PI / 360) / m) * 360 / PI;
const push = (c0, rate) => (t, u) => { const c = c0[0]; return { pos: c.pos, look: c.look, fov: fovMag(c.fov ?? 38, 1 + rate * Math.max(0, u)), roll: c.roll || 0 }; };

// ================================================ 0 · EL GANCHO (frase 1 gritada) ================================================
// INTRO (FORMULA_PRIMEROS_4S): 3 cortes SECOS, cada uno al empezar una palabra; cámara siempre empujando.
//   P1 0 → "disfrazados/costume": LOLA en primer plano, normal, con cara de "otra vez", y atrás el desfile de disfraces dando vueltas a la fuente.
//   P2 → "menos/except": los disfraces pasan delante de la cámara (roll 5°).
//   P3 → promesa: Lola A CÁMARA, se encoge de hombros.
const T_DIS = W(0, 'disfraz', 'costume') - 0.05, T_MENOS = W(0, 'menos', 'except') - 0.05, T_YO0 = W(0, 'yo', 'me');
E.plano({ t: 0, set: plz, cast: [lola, ...TODOS], ver: verSoga, zoom: 1,
  on(t) { desfile(t); put(lola, LP.x, LP.z, 0.35); lola.setFace(t < 0.5 ? 'aburrida' : 'picara');
    lola.pose({ ...ANIM.idle(t), armL: [-0.25, 0, 0.12], armR: [-0.3, 0, -0.2], head: [0.03, 0.35 * sm(t, 0.1, 0.5) - 0.2, 0.05] }); },
  post(t) { sogaColgada(); titoHombro(t); },
  cam: (t, u) => { const q = clamp(u / 0.3, 0, 1), m = 1 + 0.12 * (1 - (1 - q) ** 3) + 0.06 * Math.max(0, u - 0.3);
    return { pos: [LP.x + 0.55 - 0.06 * u, 0.95 + 0.03 * u, LP.z + 1.45 - 0.1 * u], look: [LP.x - 0.25, 0.9, LP.z - 3.0], fov: fovMag(50, m), roll: 0 }; } });
sfx(0.05, 'whoosh', 0.3); sfx(0.3, 'pop', 0.25); sfx(0.9, 'pop', 0.22);
// P2 · "…disfrazados…"  (de cerca: los disfraces pasan delante de la cámara, uno por uno)
E.plano({ t: T_DIS, set: plz, cast: [lola, ...TODOS], ver: verSoga,
  on(t) { desfile(t); lolaQuieta(t, LP, 0.5, { head: [0.02, 0.4, 0] }, 'feliz'); }, post(t) { sogaColgada(); titoHombro(t); },
  cam: push([{ pos: [0.9, 1.05, 1.55], look: [-0.4, 0.95, -0.9], fov: 46, roll: 0.087 }], 0.10) });
for (let n = 0; n < 4; n++) sfx(T_DIS + 0.15 + n * 0.3, 'step', 0.2);
// P3 · "…menos yo."  (Lola A CÁMARA, normal, con la soga colgando; atrás pasa el desfile)
E.plano({ t: T_MENOS, set: plz, cast: [lola, ...TODOS], ver: verSoga,
  on(t) { desfile(t); put(lola, LP.x, LP.z, 0); lola.setFace(t > T_YO0 ? 'picara' : 'feliz');
    lola.pose({ ...ANIM.idle(t), armL: [-0.25, 0, 0.12], armR: [-0.3, 0, -0.2], head: [0.03, 0.22 * sin(t * 9) * sm(t, T_YO0 - 0.05, T_YO0 + 0.1), 0.04] }); },
  post(t) { sogaColgada(); titoHombro(t); }, cam: push(cara(LP, { d: 1.75, lado: 0.12, acerca: 0.18 }), 0.10) });
sfx(T_MENOS, 'whoosh', 0.45); sfx(T_MENOS + 0.1, 'pop', 0.4);

// ================================================ 1 · LA PROMESA ================================================
// 1a · "Pero hoy se fueron a otro video."  (de atrás de Lola: el desfile se va de la plaza, de espaldas; ella se queda con la soga)
const T1b = W(1, 'y', 'and') - 0.05;
E.plano({ t: F[1].start, set: plz, cast: [lola, ...TODOS], ver: verSoga,
  on(t, u) { desfile(t); put(lola, LP.x + 0.2, LP.z - 0.6, PI); lola.setFace('sorprendida'); lola.pose({ ...ANIM.idle(t), armR: [-1.3 * sm(u, 0.1, 0.4), 0, -0.25], armL: [-0.25, 0, 0.12] }); },
  post(t) { sogaColgada(); titoHombro(t); },
  cam: [{ pos: [LP.x + 0.9, 1.35, LP.z + 1.6], look: [0.2, 0.8, -4.5], fov: 46 }, { pos: [LP.x + 0.8, 1.45, LP.z + 1.75], look: [0.2, 0.75, -4.8], fov: 46 }] });
sfx(F[1].start + 0.05, 'whoosh', 0.35); for (let n = 0; n < 5; n++) sfx(F[1].start + 0.2 + n * 0.28, 'step', 0.2);
// 1b · "Y tengo hasta el final de este para traerlos."  (la plaza vacía; Lola A CÁMARA, decidida, se arremanga y señala al que mira)
E.plano({ t: T1b, set: plz, cast: [lola], ver: [soga],
  on(t, u) { put(lola, LP.x, LP.z, 0); lola.setFace(u < 0.5 ? 'enojada' : 'picara'); const e = sm(u, 0.45, 0.65);
    lola.pose({ ...ANIM.hipHands(t), armR: [-1.45 * e, 0, -0.1 - 0.2 * (1 - e)], head: [0.03, 0.08 * sin(t * 2), -0.05] }); },
  post: sogaColgada, cam: push(cara(LP, { d: 2.1, lado: 0.25, acerca: 0.3, fov: 40 }), 0.08) });
sfx(T1b, 'riser', 0.3);

// 2 · trío 1: los LLAMA (tres saltos gritados, sola en la plaza vacía)
const LH = { x: 0.2, z: 1.8 };
trio(g2, { set: plz, cast: [lola], ver: [soga, ...gL] }, [
  cara(LH, { d: 1.72, lado: -0.4, fov: 42, acerca: 0.12 }),
  [{ pos: [LH.x + 0.75, 0.38, LH.z + 1.6], look: [LH.x, 0.65, LH.z], fov: 50 }, { pos: [LH.x + 0.7, 0.37, LH.z + 1.5], look: [LH.x, 0.66, LH.z], fov: 50 }],
  [{ pos: [LH.x - 0.5, 2.0, LH.z + 3.4], look: [LH.x, 0.7, LH.z - 0.5], fov: 46 }, { pos: [LH.x - 0.45, 2.2, LH.z + 3.6], look: [LH.x, 0.7, LH.z - 0.5], fov: 46 }],
], (t, j) => { put(lola, LH.x, LH.z, PI * 0.06); lola.setFace('grito'); lola.pose(saltoHuss(t, g2)); },
(t, j) => { sogaColgada(); globos(gL, t, j, g2, lola); });
// 3 · "Ni eco."  (grúa alta: la plaza vacía, Lola chiquita en el medio)
E.plano({ t: F[3].start, set: plz, cast: [lola], ver: [soga],
  on(t) { put(lola, LH.x, LH.z, 0); lola.setFace('aburrida'); lola.pose({ ...ANIM.idle(t), head: [0.1, 0, 0] }); }, post: sogaColgada,
  cam: [{ pos: [LH.x + 1.0, 6.5, LH.z + 4.5], look: [LH.x, 0, LH.z - 0.5], fov: 50 }, { pos: [LH.x + 1.0, 7.2, LH.z + 4.6], look: [LH.x, 0, LH.z - 0.5], fov: 50 }] });
sfx(F[3].start + 0.1, 'whoosh', 0.2);

// ================================================ EL OTRO VIDEO ================================================
// 4 · "Así que fui a buscarlos al otro video."  (las afueras: Lola camina decidida por la ruta hacia el cartel "OTRO VIDEO →")
E.plano({ t: F[4].start, set: afu, cast: [lola], ver: [soga],
  on(t, u) { const z = 1.6 + 0.85 * u; put(lola, 0.55, z, 0.05); lola.setFace('enojada'); lola.pose({ ...ANIM.walk(t, 1.1), head: [0, 0.25, 0] }); },
  post: sogaColgada,
  cam: (t, u) => { const z = 1.6 + 0.85 * u; return { pos: [-0.35, 1.25, z - 2.3], look: [1.2, 0.95, z + 3.5], fov: 46 }; } });
sfx(F[4].start, 'whoosh', 0.35); for (let n = 0; n < 5; n++) sfx(F[4].start + 0.1 + n * 0.3, 'step', 0.2);
// la plaza del otro video: los vecinos de Lola (disfrazados) aplauden a Mora sobre la tarima
const MO = { x: AT2.x, z: AT2.z + 0.2, y: 0.6 };
const PUB2 = [[-1.4, 2.4], [-0.5, 2.15], [0.4, 2.2], [1.3, 2.45], [-0.95, 1.5], [0.9, 2.95], [0.1, 1.45]];   // 5 vecinos + panadero + alcaldesa
const T_PIM0 = W(6, 'otra', 'someone') - 0.05;
const gsPim = i => { const t0 = T_PIM0 + 0.08 + 0.75 * i; return [t0, t0 + 0.146, t0 + 0.336]; };
const LS = { x: -3.3, z: 0.9 };                                          // Lola en el otro video, a un costado del público
const T_GIRO = g13[0] - 0.12;                                            // con el trío 2 el público se da vuelta hacia Lola
function aplauden(t, { mira = null } = {}) {
  bigotazo.visible = true;
  TODOS.forEach((c, i) => { const [x, z] = PUB2[i]; const hacia = Math.atan2(MO.x - x, MO.z - z), aL = Math.atan2(LS.x - x, LS.z - z);
    const g = sm(t, T_GIRO + 0.04 * i, T_GIRO + 0.25 + 0.04 * i);
    put(c, x, z, lerp(hacia + 0.05 * sin(t + i), hacia + (((aL - hacia + 3 * PI) % (2 * PI)) - PI), g));
    if (c === pana && mira !== null) return;
    if (g > 0) { c.setFace('sorprendida'); c.pose({ ...ANIM.idle(t, i), head: [-0.05, 0, 0] }); return; }
    c.setFace(Math.floor(t * 2 + i) % 3 ? 'risa' : 'feliz');
    c.pose({ ...ANIM.idle(t, i), ...aplaude(t, i * 1.3, 8.5 + i * 0.4), y: 0.03 * Math.abs(sin(t * 6 + i)) }); });
}
const moraBaila = (t) => { put(mora, MO.x, MO.z, PI, MO.y); const j = Math.floor((t - T_PIM0) / 0.75); const gs = gsPim(clamp(j, 0, 3));
  if (t > T_GIRO) { mora.setFace('sorprendida'); mora.pose({ ...ANIM.idle(t), head: [0, -0.4 * sm(t, T_GIRO, T_GIRO + 0.3), 0] }); return; }
  mora.setFace('risa'); mora.pose(t > T_PIM0 ? pimPose(t, gs) : ANIM.dance(t, 0.3)); };
// 5a · "Es igual a este."  (por encima del hombro de Lola: la otra plaza, el público y Mora)   5b · "Pero en otros colores."  (la otra plaza desde arriba)
const T5b = W(5, 'pero', 'but') - 0.05;
E.plano({ t: F[5].start, set: plz2, cast: [lola, mora, ...TODOS], ver: [soga],
  on(t) { aplauden(t); moraBaila(t); put(lola, LS.x, LS.z, 0.95); lola.setFace('sorprendida'); lola.pose({ ...ANIM.idle(t), crouch: 0.25, lean: 0.1 }); },
  post: sogaColgada,
  cam: [{ pos: [LS.x - 0.8, 1.95, LS.z - 0.7], look: [0.1, 1.05, 3.4], fov: 44 }, { pos: [LS.x - 0.7, 1.9, LS.z - 0.6], look: [0.1, 1.07, 3.4], fov: 44 }] });
E.plano({ t: T5b, set: plz2, cast: [mora, ...TODOS],
  on(t) { aplauden(t); moraBaila(t); },
  cam: [{ pos: [-5.5, 4.2, 5.2], look: [0, 0.5, -2.0], fov: 50 }, { pos: [-5.2, 4.0, 4.9], look: [0, 0.5, -2.0], fov: 50 }] });
sfx(F[5].start, 'whoosh', 0.4); sfx(T5b, 'whoosh', 0.25);
// 6a · "Y los míos le aplauden…"  (sus vecinos disfrazados, de frente, aplaudiendo; Tito en el hombro del panadero)   6b · "…a otra."  (MORA: pim, pim, pim)
E.plano({ t: F[6].start, set: plz2, cast: [mora, ...TODOS], ver: [tito.g],
  on(t) { aplauden(t); moraBaila(t); }, post(t) { titoHombro(t); },
  cam: [{ pos: [0.9, 1.45, 4.0], look: [-0.1, 0.95, 1.6], fov: 46 }, { pos: [0.75, 1.42, 3.85], look: [-0.1, 0.96, 1.6], fov: 46 }] });
E.plano({ t: T_PIM0, set: plz2, cast: [mora, ...TODOS], ver: [...gM],
  on(t) { aplauden(t); moraBaila(t); },
  post(t) { const j = clamp(Math.floor((t - T_PIM0) / 0.75), 0, 3); const gs = gsPim(j); globos(gM, t, cual(t, gs, 0.1), gs, mora, { s: 0.75 }); },
  cam: [{ pos: [MO.x + 0.85, 1.6, MO.z - 2.0], look: [MO.x, 1.38, MO.z], fov: 42 }, { pos: [MO.x + 0.78, 1.6, MO.z - 1.85], look: [MO.x, 1.385, MO.z], fov: 42 }] });
for (let n = 0; n < 4; n++) { const gs = gsPim(n); gs.forEach(g => { if (g < F[7].start + 0.2) sfx(g, 'tap', 0.25); }); }
// 7 · "Como tu amiga cuando se va con otro grupo."  (Lola, a todo color contra el decorado cambiado, cara de traicionada; atrás aplauden)
E.plano({ t: F[7].start, set: plz2, cast: [lola, ...TODOS], ver: [soga],
  on(t, u) { aplauden(t); put(lola, LS.x + 0.3, LS.z + 0.4, 0.4); lola.setFace(u < 0.5 ? 'aburrida' : 'enojada'); lola.pose({ ...ANIM.crossArms(t), head: [0.05, -0.25 * sm(u, 0.2, 0.5), 0.06] }); },
  post: sogaColgada,
  cam: [{ pos: [LS.x + 0.9, 1.0, LS.z + 2.0], look: [LS.x + 0.1, 0.78, LS.z + 0.1], fov: 44 }, { pos: [LS.x + 0.8, 1.0, LS.z + 1.8], look: [LS.x + 0.1, 0.782, LS.z + 0.1], fov: 44 }] });
// 8a · "Allá los disfraces son mejores:"  (al ras: el público disfrazado aplaude, de costado)   8b · "al panadero le dieron…"   8c · "…un bigote enorme."
const T8b = W(8, 'panadero', 'baker') - 0.05, T8c = W(8, 'bigote', 'mustache') - 0.05;
const P24 = { x: PUB2[5][0], z: PUB2[5][1] };
const panaBigote = (t, u, base = 'feliz', extra = {}) => { put(pana, P24.x, P24.z, Math.atan2(MO.x - P24.x, MO.z - P24.z)); pana.setFace(base);
  pana.pose({ ...ANIM.idle(t, 2), armR: [-2.0 + 0.12 * sin(t * 7), 0, 0.42], head: [-0.08, 0, 0.06 * sin(t * 3)], ...extra }); };
E.plano({ t: F[8].start, set: plz2, cast: [mora, ...TODOS],
  on(t) { aplauden(t); moraBaila(t); },
  cam: [{ pos: [2.5, 1.6, 0.4], look: [-0.2, 1.05, 2.4], fov: 44 }, { pos: [2.3, 1.55, 0.55], look: [-0.2, 1.05, 2.4], fov: 44 }] });
E.plano({ t: T8b, set: plz2, cast: [mora, ...TODOS],
  on(t, u) { aplauden(t, { mira: 1 }); moraBaila(t); panaBigote(t, u, 'risa'); },
  cam: [{ pos: [P24.x - 0.25, 1.45, P24.z + 1.85], look: [P24.x, 1.25, P24.z], fov: 42 }, { pos: [P24.x - 0.22, 1.44, P24.z + 1.7], look: [P24.x, 1.255, P24.z], fov: 42 }] });
E.plano({ t: T8c, set: plz2, cast: [...TODOS],
  on(t, u) { aplauden(t, { mira: 1 }); panaBigote(t, u, 'picara'); },
  cam: [{ pos: [P24.x + 0.2, 1.55, P24.z + 1.25], look: [P24.x, 1.42, P24.z], fov: 38 }, { pos: [P24.x + 0.18, 1.55, P24.z + 1.12], look: [P24.x, 1.425, P24.z], fov: 38 }] });
sfx(F[8].start, 'whoosh', 0.25); sfx(T8c + 0.05, 'pop', 0.35);
// 9a · "Así que por primera vez,"  (Lola, decidida, se agacha a juntar sombreros)   9b · "me disfracé yo."  (POP: con TODO puesto, A CÁMARA)
const T9b = W(9, 'me', 'i') - 0.05;
const LD = { x: LS.x, z: LS.z };
E.plano({ t: F[9].start, set: plz2, cast: [lola, ...TODOS], ver: [soga],
  on(t, u) { aplauden(t); put(lola, LD.x, LD.z, 0.5); lola.setFace('picara'); const e = sm(u, 0.1, 0.6);
    lola.pose({ ...ANIM.idle(t), crouch: 0.35 * e, lean: 0.25 * e, armR: [-0.9 * e, 0, -0.2], armL: [-0.9 * e, 0, 0.2], head: [0.3 * e, 0, 0] }); },
  post: sogaColgada,
  cam: [{ pos: [LD.x + 1.4, 1.2, LD.z + 1.6], look: [LD.x, 0.6, LD.z], fov: 44 }, { pos: [LD.x + 1.25, 1.15, LD.z + 1.45], look: [LD.x, 0.6, LD.z], fov: 44 }] });
E.plano({ t: T9b, set: plz2, cast: [lola], ver: [pila, bigoteLola], golpes: [[T9b + 0.05, 0.03]],
  on(t, u) { put(lola, LD.x, LD.z, 0); lola.setFace('picara'); pila.rotation.z = 0.06 * sin(t * 3.1); pila.rotation.x = 0.04 * sin(t * 2.3);
    lola.pose({ ...ANIM.hipHands(t), y: 0.05 * bell(u, 0, 0.25), head: [0.02, 0, 0.05 * sin(t * 3.1)] }); },
  cam: cara(LD, { d: 2.0, lado: -0.25, acerca: 0.2, fov: 42, sube: 0.08 }) });
sfx(T9b + 0.05, 'pop', 0.45); sfx(T9b + 0.08, 'puff', 0.3);
// 10a · "El panadero me vio."  (gira la cabeza hacia Lola: la ve)   10b · "Y se hizo el distraído."  (mira para arriba, manos atrás)
const T10b = W(10, 'y', 'and') - 0.05;
const hLola = Math.atan2(LS.x - P24.x, LS.z - P24.z);
E.plano({ t: F[10].start, set: plz2, cast: [...TODOS],
  on(t, u) { aplauden(t, { mira: 1 }); const e = sm(u, 0.05, 0.3), base = Math.atan2(MO.x - P24.x, MO.z - P24.z);
    put(pana, P24.x, P24.z, base + (((hLola - base + 3 * PI) % (2 * PI)) - PI) * 0.75 * e); pana.setFace(e > 0.5 ? 'sorprendida' : 'feliz'); pana.pose({ ...ANIM.idle(t, 2), head: [0, 0, 0] }); },
  cam: [{ pos: [P24.x - 1.1, 1.75, P24.z - 0.4], look: [P24.x, 1.3, P24.z], fov: 38 }, { pos: [P24.x - 1.0, 1.73, P24.z - 0.35], look: [P24.x, 1.305, P24.z], fov: 38 }] });
E.plano({ t: T10b, set: plz2, cast: [...TODOS],
  on(t) { aplauden(t, { mira: 1 }); const base = Math.atan2(MO.x - P24.x, MO.z - P24.z); put(pana, P24.x, P24.z, base + 0.35);
    pana.setFace(Math.floor(t * 3) % 2 ? 'sorprendida' : 'neutral'); pana.pose({ ...ANIM.idle(t, 2), armR: [0.5, 0, -0.2], armL: [0.5, 0, 0.2], head: [-0.32, 0.15 * sin(t * 2), 0.06] }); },
  cam: [{ pos: [P24.x + 0.9, 1.55, P24.z + 1.4], look: [P24.x, 1.32, P24.z], fov: 40 }, { pos: [P24.x + 0.82, 1.55, P24.z + 1.3], look: [P24.x, 1.325, P24.z], fov: 40 }] });
sfx(F[10].start + 0.05, 'pop', 0.25); sfx(T10b + 0.15, 'puff', 0.2);
// 11 · "Y al video le quedaban diez segundos."  (Lola disfrazada, de golpe asustada; arriba, el reloj del video: 0:10, 0:09…)
E.plano({ t: F[11].start, set: plz2, cast: [lola], ver: [pila, bigoteLola, reloj],
  on(t, u) { put(lola, LD.x, LD.z, 0.15); lola.setFace('sorprendida'); pila.rotation.z = 0.05 * sin(t * 7);
    lola.pose({ ...ANIM.idle(t), head: [-0.35 * sm(u, 0.1, 0.4), 0, 0], armR: [-0.3, 0, -0.5], armL: [-0.3, 0, 0.5], y: 0.03 * bell(u, 0.05, 0.3) }); },
  post(t) { const s = Math.max(0, Math.round(k.timing.duration - t - 1)); reloj.texto('0:' + String(Math.min(10, s)).padStart(2, '0')); reloj.poner(camera, 0, 0.6); },
  camPost: false,
  cam: [{ pos: [LD.x + 0.25, 0.55, LD.z + 1.7], look: [LD.x, 1.05, LD.z], fov: 44 }, { pos: [LD.x + 0.22, 0.56, LD.z + 1.5], look: [LD.x, 1.07, LD.z], fov: 44 }] });
sfx(F[11].start + 0.05, 'clang', 0.3); for (let n = 1; n < 3; n++) sfx(F[11].start + n * 0.5, 'tap', 0.3);
// 12a · "Así que me saqué todo"  (se arranca los sombreros: quedan tirados a sus pies)   12b · "y grité lo mío."  (toma aire: se agacha, junta fuerza)
const T12b = W(12, 'grit', 'yelled') - 0.05;
E.plano({ t: F[12].start, set: plz2, cast: [lola], ver: [soga, tirados],
  on(t, u) { put(lola, LD.x, LD.z, 0); lola.setFace('enojada'); const e = EASE.out(lin(u, 0, 0.3));
    lola.pose({ ...ANIM.idle(t), armR: [0, 0, -1.9 * e], armL: [0, 0, 1.9 * e], head: [0.05, 0.3 * sin(t * 10) * (1 - e), 0] }); },
  post(t) { sogaColgada(); tirados.position.set(LD.x, 0, LD.z + 0.1); },
  cam: cara(LD, { d: 2.1, lado: 0.35, acerca: 0.2, fov: 44 }) });
E.plano({ t: T12b, set: plz2, cast: [lola], ver: [soga, tirados],
  on(t, u, kk) { put(lola, LD.x, LD.z, 0); lola.setFace(kk < 0.4 ? 'picara' : 'enojada'); const e = sm(kk, 0, 0.8);
    lola.pose({ ...ANIM.idle(t), crouch: 0.45 * e, lean: -0.1 * e, armL: [0.3 * e, 0, 0.5 * e], armR: [0.3 * e, 0, -0.5 * e], head: [-0.15 * e, 0, 0], squash: 1 + 0.04 * e }); },
  post(t) { sogaColgada(); tirados.position.set(LD.x, 0, LD.z + 0.1); },
  cam: [{ pos: [LD.x - 0.9, 0.35, LD.z + 1.8], look: [LD.x, 0.85, LD.z], fov: 44 }, { pos: [LD.x - 0.8, 0.35, LD.z + 1.6], look: [LD.x, 0.86, LD.z], fov: 44 }] });
sfx(F[12].start + 0.1, 'whoosh', 0.35); sfx(F[12].start + 0.2, 'puff', 0.3);
// 13 · trío 2: en el OTRO video, sin disfraz; el público y Mora se dan vuelta
trio(g13, { set: plz2, cast: [lola, mora, ...TODOS], ver: [soga, tirados, ...gL] }, [
  cara(LD, { d: 1.72, lado: 0.3, fov: 42, acerca: 0.12 }),
  [{ pos: [LD.x + 0.75, 0.38, LD.z + 1.6], look: [LD.x, 0.65, LD.z], fov: 50 }, { pos: [LD.x + 0.7, 0.37, LD.z + 1.5], look: [LD.x, 0.66, LD.z], fov: 50 }],
  [{ pos: [LD.x - 1.6, 1.7, LD.z - 1.3], look: [0.2, 0.9, 2.4], fov: 46 }, { pos: [LD.x - 1.7, 1.8, LD.z - 1.4], look: [0.2, 0.9, 2.4], fov: 46 }],
], (t, j) => { aplauden(t); moraBaila(t); put(lola, LD.x, LD.z, j === 2 ? 0.95 : 0); lola.setFace('grito'); lola.pose(saltoHuss(t, g13)); },
(t, j) => { sogaColgada(); tirados.position.set(LD.x, 0, LD.z + 0.1); globos(gL, t, j, g13, lola); });
// 14a · "'Acá dicen pim', suspiró el panadero."  (el panadero, de vuelta hacia Lola, imita el pim con un bailecito desganado)
// 14b · "'No es lo mismo.'"  (la alcaldesa niega con la cabeza)
const T14b = W(14, 'no', 'it') - 0.05;
const AL2 = { x: PUB2[6][0], z: PUB2[6][1] };
E.plano({ t: F[14].start, set: plz2, cast: [...TODOS],
  on(t) { aplauden(t, { mira: 1 }); put(pana, P24.x, P24.z, hLola + 0.2); boca(pana, t, 'aburrida'); pana.pose({ ...ANIM.idle(t, 2), armR: [-0.2, 0, -2.3 - 0.15 * sin(t * 9)], hips: [0, 0, 0.1 * sin(t * 6)], head: [0.04, 0, 0.1] }); },
  cam: (t, u) => { const yaw = hLola + 0.2, d = 1.9 - 0.12 * u; return { pos: [P24.x + sin(yaw) * d + 0.3, 1.5, P24.z + cos(yaw) * d], look: [P24.x, 1.3, P24.z], fov: 42 }; } });
E.plano({ t: T14b, set: plz2, cast: [...TODOS],
  on(t, u) { aplauden(t); const ya = Math.atan2(LS.x - AL2.x, LS.z - AL2.z); put(alc, AL2.x, AL2.z, ya); boca(alc, t, 'triste'); alc.pose({ ...ANIM.idle(t, 3), head: [0.08, 0.35 * sin(t * 9) * bell(u, 0, 0.9), 0] }); },
  cam: [{ pos: [AL2.x - 0.95, 1.7, AL2.z - 0.95], look: [AL2.x, 1.3, AL2.z], fov: 42 }, { pos: [AL2.x - 0.85, 1.68, AL2.z - 0.85], look: [AL2.x, 1.305, AL2.z], fov: 42 }] });
sfx(F[14].start + 0.05, 'whoosh', 0.25);

// ================================================ VUELTA (el pago) ================================================
// 15a · "Volvieron todos."  (su plaza: llegan todos, disfrazados, caminando hacia Lola)   15b · "En el último segundo."  (Lola A CÁMARA; el reloj: 0:01)
const LF = { x: 0.2, z: 1.8 }, T15b = W(15, 'en', 'with') - 0.05;
const FIN = [[-1.3, -0.4], [-0.5, -0.85], [0.6, -0.9], [1.45, -0.45], [-2.1, 0.2], [2.2, 0.15], [0.05, -1.5]];
const llegan = t => TODOS.forEach((c, i) => { const [dx, dz] = FIN[i], u = Math.max(0, t - F[15].start + 0.6), d = Math.max(0, 1.4 - 1.1 * u);
  put(c, LF.x + dx, LF.z + dz - d, 0); c.setFace(d > 0 ? 'feliz' : 'risa'); c.pose(d > 0 ? ANIM.walk(t + i * 0.3, 1.0) : { ...ANIM.idle(t, i), ...ANIM.wave(t + i) }); });
E.plano({ t: F[15].start, set: plz, cast: [lola, ...TODOS], ver: [soga, tito.g], entrar() { bigotazo.visible = true; },
  on(t) { llegan(t); put(lola, LF.x, LF.z, PI); lola.setFace('sorprendida'); lola.pose({ ...ANIM.idle(t), head: [0.05, 0, 0] }); },
  post(t) { sogaColgada(); titoHombro(t); },
  cam: [{ pos: [LF.x + 0.6, 1.3, LF.z + 1.7], look: [LF.x - 0.1, 0.9, LF.z - 2.5], fov: 46 }, { pos: [LF.x + 0.5, 1.35, LF.z + 1.55], look: [LF.x - 0.1, 0.9, LF.z - 2.5], fov: 46 }] });
for (let n = 0; n < 5; n++) sfx(F[15].start + 0.05 + n * 0.25, 'step', 0.22);
E.plano({ t: T15b, set: plz, cast: [lola, ...TODOS], ver: [soga, tito.g, reloj], entrar() { bigotazo.visible = true; },
  on(t) { llegan(t); put(lola, LF.x, LF.z, 0); lola.setFace('picara'); lola.pose({ ...ANIM.hipHands(t), head: [0.03, 0, -0.07] }); },
  post(t) { sogaColgada(); titoHombro(t); reloj.texto('0:01'); reloj.poner(camera, 0, 0.6); },
  camPost: false, cam: cara(LF, { d: 1.8, lado: 0.1, acerca: 0.14 }) });
sfx(T15b + 0.05, 'clang', 0.3);
// 16 · trío final: Lola GRANDE, tres saltos; todos de vuelta (disfrazados), festejan con un saltito por huss; Tito vuela
const festejan = (t, gs) => TODOS.forEach((c, i) => { const [dx, dz] = FIN[i]; put(c, LF.x + dx, LF.z + dz, -dx * 0.15); c.setFace('risa');
  const s = saltitoHuss(t + i * 0.012, gs, { alto: 0.07 }); c.pose({ ...ANIM.cheer(t, i), y: s.y, crouch: s.crouch * 2.5 }); });
trio(g16, { set: plz, cast: [lola, ...TODOS], ver: [soga, tito.g, ...gL], entrar() { bigotazo.visible = true; } }, [
  [{ pos: [LF.x + 0.4, 1.5, LF.z + 3.6], look: [LF.x + 0.2, 0.9, LF.z - 1.2], fov: 46 }, { pos: [LF.x + 0.38, 1.45, LF.z + 3.4], look: [LF.x + 0.2, 0.9, LF.z - 1.2], fov: 46 }],
  [{ pos: [LF.x - 0.7, 0.38, LF.z + 1.6], look: [LF.x, 0.65, LF.z], fov: 50 }, { pos: [LF.x - 0.65, 0.37, LF.z + 1.5], look: [LF.x, 0.66, LF.z], fov: 50 }],
  cara(LF, { d: 1.7, lado: 0.12, fov: 40, acerca: 0.22 }),
], (t, j) => { festejan(t, g16); put(lola, LF.x, LF.z, 0); lola.setFace(t > g16[2] + 0.35 ? 'risa' : 'grito'); lola.pose(saltoHuss(t, g16)); },
(t, j) => { sogaColgada(); globos(gL, t, j, g16, lola); const a = t * 1.3; tito.g.position.set(LF.x + 1.1 * cos(a), 1.9 + 0.1 * sin(t * 3), LF.z - 0.8 + 0.5 * sin(a)); tito.g.rotation.set(0, -a, 0); tito.anim(t, { vuela: 1 }); });

// zoom-punch + temblor en el primer trío (sobre la cámara ya puesta)
const punchHuss = (t, gs) => gs.reduce((m, g) => { const f = (t - g) * 30; if (f < 0) return m;
  const v = f < 4 ? 0.18 * (1 - (1 - f / 4) ** 3) : f < 10 ? 0.18 : f < 16 ? 0.18 - 0.10 * (f - 10) / 6 : 0.08; return Math.max(m, v); }, 0);
const temblor = (t, gs) => gs.reduce((s, g) => { const f = (t - g) * 30; return f >= 0 && f < 6 ? s + 0.015 * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : s; }, 0);
E.alDibujar = q => { if (q < g2[0] - 0.05 || q >= F[3].start) return;
  const m = 1 + punchHuss(q, g2); camera.fov = fovMag(camera.fov, m); camera.updateProjectionMatrix();
  const o = temblor(q, g2); if (o) camera.translateX(o * 2 * 2.1 * Math.tan(camera.fov * PI / 360) * 9 / 16); camera.updateMatrixWorld(); };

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
