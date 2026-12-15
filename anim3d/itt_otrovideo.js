// inthistown — itt_otrovideo (11-dic): "En este pueblo todos salen disfrazados… menos yo." Lola sale como siempre (con su soga) y grita
// su huss. Hoy salieron todos disfrazados… y a la tarde no volvió nadie: el panadero dejó un cartel ("Me fui a un canal que paga"),
// la alcaldesa una nota ("Allá tengo dos estatuas"), hasta Tito se fue. El video hay que hacerlo igual: Lola hace TODOS los papeles con
// lo que dejaron (gorro de panadero, sombrero rosa de clienta, sombrero de alcaldesa, bigote de público, alas de Tito), plano/contraplano
// consigo misma. Va a espiar el otro video: la misma plaza con otros colores, y sus vecinos (disfrazados) aplaudiendo a MORA (la nena del
// otro pueblo, itt_vecina). Vuelve sola, grita su huss… nada. Después, pasos: Tito con una valija, el panadero y la alcaldesa. "Allá dicen
// pim. No es lo mismo." "Ya lo sé." + huss final con todo el pueblo festejando.
// Un plano por frase (los largos, partidos); tríos en mini-planos cortados EN los ataques (golpesHuss). Todo sale de los tiempos de la voz.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, rcyl, toy, LOOK4 } from '/lib/blocky.js';
import { plaza, panaderia, despacho, afueras, atril, cartelRuta, prepararRender } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, paloma, posar, globo, sobre, globoPop, sombreroDe, hud, poseLlamar,
  golpesHuss, inicioTrioHuss, saltitoHuss, crearMora } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { kiosco: 'KIOSCO', pan: 'PANADERÍA', alc: 'ALCALDESA', cartel: ['ME FUI A UN', 'CANAL QUE PAGA'], firma1: '— el panadero',
                   nota: ['Allá tengo', 'dos estatuas.'], firma2: '— la alcaldesa', chau: 'CHAU', ruta: ['OTRO VIDEO', '→'], pueblo: ['BIENVENIDOS AL', 'PUEBLO DEL HUSS'] },
             en: { kiosco: 'KIOSK', pan: 'BAKERY', alc: 'MAYOR', cartel: ['MOVED TO A', 'CHANNEL THAT PAYS'], firma1: '— the baker',
                   nota: ['Over there I get', 'two statues.'], firma2: '— the mayor', chau: 'BYE', ruta: ['OTHER VIDEO', '→'], pueblo: ['WELCOME TO', 'HUSS TOWN'] } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.2;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const GH = i => golpesHuss(inicioTrioHuss(HUSS[i]));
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
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const AT = { x: -4.2, z: 4.2 }, AT2 = { x: 0, z: 4.4 };                                         // tarima del discurso (mira hacia la fuente, -z)
const tarima = atril({ seed: 9, color: 0x6a4c93 }); tarima.group.position.set(AT.x, 0, AT.z); tarima.group.rotation.y = PI; plz.group.add(tarima.group);
const cajon = () => rbox(0.5, 0.18, 0.42, 0xb9783f, { y: 0.42 + 0.09, z: -0.2, r: 0.02 });   // cajón sobre la tarima (las nenas no llegan al atril)
tarima.group.add(cajon());
{ const u0 = plz.update; plz.update = t => { u0(t); tarima.update(t); }; }
// la casita de Tito (vacía, con un cartelito)
const casita = G();
{ casita.add(rbox(0.07, 1.25, 0.07, 0x8a5a3a, { y: 0.62, r: 0.02 })); casita.add(rbox(0.42, 0.36, 0.36, 0xfff3df, { y: 1.43, r: 0.03 }));
  for (const s of [-1, 1]) casita.add(rbox(0.3, 0.035, 0.46, 0xe0605a, { x: s * 0.13, y: 1.69, rz: -s * 0.62, r: 0.01 }));
  const hoyo = new THREE.Mesh(new THREE.CircleGeometry(0.075, 20), new THREE.MeshBasicMaterial({ color: 0x2a1f3a })); hoyo.position.set(0, 1.47, 0.181); casita.add(hoyo);
  casita.add(rbox(0.16, 0.025, 0.08, 0x8a5a3a, { y: 1.33, z: 0.2, r: 0.008 }));
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#fffdf4'; x.fillRect(0, 0, 256, 128); x.font = '900 78px Montserrat, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#2b2f6a'; x.fillText(TX.chau, 128, 70);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(0.05, 1.3, 0.21); m.rotation.z = -0.12; casita.add(m);
  const pluma = rbox(0.03, 0.006, 0.13, 0xb9c1cf, { x: -0.1, y: 1.255, z: 0.22, ry: 0.6, r: 0.003 }); casita.add(pluma); }
const CT = { x: -2.6, z: 1.2 }; casita.position.set(CT.x, 0, CT.z); casita.rotation.y = 0.35; plz.group.add(casita);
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
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const desp = E.set(despacho(scene, { cartel: TX.alc }));
const afu = E.set(afueras(scene, { cartel: TX.pueblo, huss: ' ' }));
{ const cr = cartelRuta(TX.ruta, { fondo: '#2f6fd6', w: 2.2, h: 1.05, alto: 0.95 }); cr.group.position.set(2.15, 0, 6.2); cr.group.rotation.y = PI + 0.25; afu.group.add(cr.group); }

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
// Lola en cada papel (mismo avatar + lo que dejaron)
const lolaChef = E.actor(makeBlocky({ ...LOOKS.lola, gorro: 'chef' }));
const lolaCli = E.actor(makeBlocky({ ...LOOKS.lola, gorro: 'sombrero', gorroColor: 0xff8fb1 }));
const lolaAlc = E.actor(makeBlocky({ ...LOOKS.lola, gorro: 'sombrero', gorroColor: 0x3a2a55 }));
const lolaPub = E.actor(makeBlocky({ ...LOOKS.lola, gorro: 'gorra', gorroColor: 0x3fa7d6, bigote: true, anteojos: true }));
const lolaTito = E.actor(makeBlocky({ ...LOOKS.lola }));
const mora = E.actor(crearMora(makeBlocky));
{ // flores en el sombrero de la clienta; banda de alcaldesa; alas y pico de Tito
  const D = lolaCli.dims; for (const [x, c] of [[-0.18, 0xffd23a], [0.0, 0xffffff], [0.17, 0xe63946]]) lolaCli.parts.head.add(rbox(D.hW * 0.13, D.hW * 0.13, D.hW * 0.13, c, { x: D.hW * x, y: D.hH * 1.1, z: D.hD * 0.36, r: D.hW * 0.04 }));
  const A = lolaAlc.dims; lolaAlc.parts.torso.add(rbox(A.torW * 1.18, A.tor * 0.16, 0.012, 0xe63946, { y: A.tor * 0.56, z: A.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  const T = lolaTito.dims, gris = 0xb9c1cf;
  for (const k2 of ['L', 'R']) { const sx = k2 === 'L' ? 1 : -1, arm = lolaTito.parts['arm' + k2];
    for (let i = 0; i < 3; i++) arm.add(rbox(0.018, T.arm * (0.95 - i * 0.18), 0.12 + i * 0.03, i === 2 ? 0x8f98aa : gris, { x: sx * (T.armW * 0.5 + 0.012), y: T.armW * 0.5 - T.arm * (0.95 - i * 0.18) / 2 - i * 0.02, z: -0.02 - i * 0.06, r: 0.006 })); }
  const fy = T.hH * 0.5, fs = T.hW * LOOK4.cara.tam;
  lolaTito.parts.head.add(rbox(T.hW * 0.24, T.hW * 0.12, T.hD * 0.3, 0xffb347, { y: fy - 0.1 * fs, z: T.hD / 2 + T.hD * 0.1, r: 0.01 }));
  lolaTito.parts.head.add(rbox(T.hW * 0.9, T.hH * 0.16, T.hD * 0.9, gris, { y: T.hH * 1.0, r: 0.02 })); }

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
const valija = E.prop(G());
{ valija.add(rbox(0.2, 0.15, 0.07, 0xb5523b, { y: 0.1, r: 0.012 })); valija.add(rbox(0.21, 0.02, 0.075, 0x6b2f24, { y: 0.11, r: 0.004 }));
  valija.add(rbox(0.07, 0.03, 0.02, 0x2a1f3a, { y: 0.19, r: 0.006 })); for (const s of [-1, 1]) valija.add(rbox(0.03, 0.03, 0.03, 0x2a1f3a, { x: s * 0.07, y: 0.015, r: 0.01 }));
  valija.add(rbox(0.06, 0.05, 0.005, 0xffd23a, { x: 0.04, y: 0.12, z: 0.038, r: 0.002, shadow: false })); }
const hogaza = () => { const g = G(); g.add(rbox(0.26, 0.11, 0.13, 0xc97f34, { r: 0.05 })); for (const x of [-0.07, 0, 0.07]) g.add(rbox(0.018, 0.016, 0.1, 0xf2d29a, { x, y: 0.055, ry: 0.5, r: 0.006, shadow: false })); return g; };
const panMano = E.prop(hogaza());
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
const panEn = (c, lado = 'R', dy = 0.05) => { c.hand(lado, _a); panMano.position.set(_a.x, _a.y + dy, _a.z); panMano.rotation.set(0, c.root.rotation.y + 0.2, 0.1); };
/** Papel con texto (cartel de la panadería, nota de la alcaldesa). */
function papel(lineas, firma, { w = 0.5, h = 0.34, fondo = '#fffdf4', tinta = '#2b2f6a', cinta = true } = {}) {
  const g = G(), c = document.createElement('canvas'); c.width = 768; c.height = Math.round(768 * h / w); const x = c.getContext('2d');
  x.fillStyle = fondo; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = 'rgba(80,140,220,.35)'; x.lineWidth = 3;
  for (let y = 70; y < c.height; y += 56) { x.beginPath(); x.moveTo(16, y); x.lineTo(c.width - 16, y); x.stroke(); }
  x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle';
  const n = lineas.length; lineas.forEach((l, i) => { let px = c.height * 0.24; x.font = `900 ${px}px Montserrat, sans-serif`; const tw = x.measureText(l).width; if (tw > c.width * 0.9) px *= c.width * 0.9 / tw;
    x.font = `900 ${px}px Montserrat, sans-serif`; x.fillText(l, c.width / 2, c.height * (0.3 + i * 0.3) - (n === 1 ? -0.1 * c.height : 0)); });
  if (firma) { x.font = `italic 700 ${c.height * 0.12}px Montserrat, sans-serif`; x.textAlign = 'right'; x.fillText(firma, c.width * 0.94, c.height * 0.86); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9, side: THREE.DoubleSide })); g.add(m);
  if (cinta) for (const s of [-1, 1]) g.add(rbox(0.1, 0.03, 0.004, toy(0xfff7c2, { transparent: true, opacity: 0.8 }), { x: s * w * 0.42, y: h * 0.47, z: 0.003, rz: s * 0.6, shadow: false }));
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); return g; }
// la panadería (escala 0,74): el mostrador queda en z ≈ -0,67, frente en z ≈ -0,33, tapa a 0,78
const cartelPan = papel(TX.cartel, TX.firma1, { w: 0.56, h: 0.36 }); cartelPan.position.set(0.25, 0.47, -0.305); cartelPan.rotation.z = -0.04; pan.group.add(cartelPan);
const gorroSuelto = G();
{ const w = 0.24, hh = 0.17; gorroSuelto.add(rcyl(0.6 * w, 0.26 * hh, 0xffffff, { rr: 0.03 * hh, seg: 14 })); gorroSuelto.add(rcyl(0.66 * w, 0.55 * hh, 0xffffff, { y: 0.22 * hh, rr: 0.15 * hh, seg: 14 }));
  gorroSuelto.position.set(1.45, 0.785, -0.62); gorroSuelto.rotation.z = 0.5; gorroSuelto.position.y += 0.03; pan.group.add(gorroSuelto); }
// el despacho (escala 0,74): escritorio en z ≈ 0,07, tapa a 0,61; la nota y el sombrero quedan arriba
const nota = E.prop(papel(TX.nota, TX.firma2, { w: 0.3, h: 0.22, fondo: '#fff6e8', tinta: '#3a2a55', cinta: false }));
const sombreroMesa = sombreroDe(alc, 0x3a2a55); sombreroMesa.position.set(-0.45, 0.615, 0.02); sombreroMesa.rotation.y = 0.4; desp.group.add(sombreroMesa);
// los "papeles" tirados (segundo treinta): gorro, sombreros y alas en el piso de la plaza
const tirados = E.prop(G());
{ const s1 = sombreroDe(lolaCli, 0xff8fb1); s1.position.set(0.45, 0, 0.3); s1.rotation.set(0.1, 0.5, 0.25); tirados.add(s1);
  const s2 = sombreroDe(lolaAlc, 0x3a2a55); s2.position.set(-0.5, 0, 0.15); s2.rotation.set(-0.15, -0.3, 0); tirados.add(s2);
  const ch = gorroSuelto.clone(); ch.position.set(0.15, 0.02, -0.4); ch.rotation.set(0, 0.3, 1.45); tirados.add(ch);
  for (const s of [-1, 1]) tirados.add(rbox(0.02, 0.32, 0.14, 0xb9c1cf, { x: -0.25 + s * 0.08, y: 0.01, z: 0.55, rx: PI / 2, rz: s * 0.3, r: 0.006 })); }
// reloj del video (segundo treinta), pegado a la pantalla
const reloj = E.prop(hud('0:28', { alto: 0.07, color: '#ffd23a' }));

// ================================================ LA PLAZA (arranque normal) ================================================
const C0 = { x: 0, z: -3.6 }, RD = 3.05;                              // ronda del desfile alrededor de la fuente
const LP = { x: -0.8, z: 2.1 };
const T_SALEN = F[3].start + 0.15;                                     // se van (frase 3)
const loopP = (i, t) => { const a = 1.35 + i * (2 * PI / TODOS.length) + 0.21 * t; return { x: C0.x + RD * cos(a), z: C0.z + RD * sin(a), yaw: -a + PI }; };
/** El desfile: dan vueltas a la fuente (cada uno con su pasito); desde T_SALEN se van de la plaza hacia -z, de espaldas a la cámara. */
function desfile(t, { cara0 = null } = {}) {
  bigotazo.visible = false;
  TODOS.forEach((c, i) => {
    if (t < T_SALEN) { const p = loopP(i, t); put(c, p.x, p.z, p.yaw); c.setFace(cara0 ?? (Math.floor(t * 1.5 + i) % 3 ? 'feliz' : 'risa'));
      const extra = i % 3 === 0 ? { armR: [0, 0, -2.5 + 0.35 * sin(t * 8 + i)] } : i % 3 === 1 ? { head: [0, 0.2 * sin(t * 2 + i), 0.08 * sin(t * 4 + i)] } : {};
      c.pose({ ...ANIM.walk(t + i * 0.37, 0.75), ...extra }); return; }
    const p0 = loopP(i, T_SALEN), u = t - T_SALEN, d = 0.7 * u;
    put(c, p0.x + 0.15 * (i - 3) * u, p0.z - d, PI + 0.05 * (i - 3)); c.setFace('feliz');
    c.pose({ ...ANIM.walk(t + i * 0.37, 0.85), ...(i % 2 ? { armR: [0, 0, -2.5 + 0.35 * sin(t * 8 + i)] } : {}) });
  });
}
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

// INTRO (13-dic, FORMULA_PRIMEROS_4S.md): 3 cortes SECOS en 0-4 s, cada uno al empezar una palabra; cámara siempre empujando.
//   P1 0 → "salen/dresses"−0,05: AÉREO 3/4 en picado: el desfile de disfraces alrededor de la fuente y Lola, normal, adelante;
//      dron hacia adelante: escala +40 % en 0,30 s (ease-out cúbico) y después +6 %/s; roll 0.
//   P2 → "menos/except"−0,05: los disfraces pasan delante de la cámara; push 10 %/s, roll 5° (el único inclinado).
//   P3 → frase 1: Lola A CÁMARA, push 10 %/s, roll 0.
//   P4 frase 1 → frase 3: un solo plano ("Yo salgo así. ¡Huss huss huss!"): zoom-punch + temblor en cada huss (E.alDibujar).
const fovMag = (fov, m) => 2 * Math.atan(Math.tan(fov * PI / 360) / m) * 360 / PI;
const push = (c0, rate) => (t, u) => { const c = c0[0]; return { pos: c.pos, look: c.look, fov: fovMag(c.fov ?? 38, 1 + rate * Math.max(0, u)), roll: c.roll || 0 }; };
const T_DIS = W(0, 'salen', 'dresses') - 0.05, T_MENOS = W(0, 'menos', 'except') - 0.05, T_YO0 = W(0, 'yo', 'me');
// P1 · aéreo
E.plano({ t: 0, set: plz, cast: [lola, ...TODOS], ver: verSoga, zoom: 1,
  on(t) { desfile(t); lolaQuieta(t, LP, 0.5, { head: [0.02, 0.4, 0] }, 'feliz'); }, post(t) { sogaColgada(); titoHombro(t); },
  cam: (t, u) => { const q = clamp(u / 0.3, 0, 1), m = 1 + 0.4 * (1 - (1 - q) ** 3) + 0.06 * Math.max(0, u - 0.3), a = 0.3 + 0.04 * u, R = 9.0 - 0.5 * u, h = 7.4 - 0.35 * u;
    const cx = -0.3, cz = -1.9; return { pos: [cx + sin(a) * R, h, cz + cos(a) * R], look: [cx, 0.4, cz], fov: fovMag(56, m), roll: 0 }; } });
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
// P4 · "Yo salgo así. ¡Huss huss huss!"  (un plano: Lola salta la soga; UN SALTITO POR HUSS; los disfrazados se dan vuelta y festejan)
function trio(gs, base, cams, on, post, { amp = 0.03, sonido = 'thud', vol = 0.45 } = {}) {
  cams.forEach((cam, j) => E.plano({ ...base, t: gs[j], cam, golpes: [[gs[j], amp]], on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  gs.forEach(g => { sfx(g, sonido, vol); sfx(g + 0.02, 'pop', 0.3); });
}
const festejaDesfile = (t, gs) => (bigotazo.visible = false, TODOS).forEach((c, i) => { const p = loopP(i, Math.min(t, gs[0] - 0.3)); const hacia = Math.atan2(LP.x - p.x, LP.z - p.z);
  put(c, p.x, p.z, hacia); c.setFace('risa'); const s = saltitoHuss(t + i * 0.012, gs, { alto: 0.06 }); c.pose({ ...ANIM.cheer(t, i), y: s.y, crouch: s.crouch * 2.5 }); });
const cualG = (t, gs, a = 0.03) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
const T1_PLANO = F[1].start;
E.plano({ t: F[1].start, set: plz, cast: [lola, ...TODOS], ver: [...verSoga, ...gL],
  on(t) { if (t > g2[0] - 0.3) { festejaDesfile(t, g2); } else desfile(t);
    put(lola, LP.x, LP.z, 0.15); if (t > g2[0] - 0.16) { lola.setFace('grito'); lola.pose(saltaTrio(t, g2, phLola(t))); }
    else { lola.setFace('feliz'); lola.pose(t < T_SOGA ? ANIM.idle(t) : saltaSoga(t, {}, phLola(t))); } },
  post(t) { titoHombro(t); if (t > g2[0] - 0.16) { sogaEn(lola, phLola(t), colgar(t, g2)); const j = cualG(t, g2); globos(gL, t, j, g2, lola, { sube: 0.1, lado: j === 1 ? -0.18 : 0.14 }); gL[j].rotateZ(j % 2 ? -0.087 : 0.087); }
    else { sogaPost(t); gL.forEach(b => { b.visible = false; }); } },
  cam: cara(LP, { d: 2.0, lado: -0.5, fov: 42, acerca: 0.12 }) });
for (let n = 0; n < 3; n++) sfx(F[1].start + n / 1.7 + 0.1, 'tap', 0.14);
g2.forEach(g => { sfx(g, 'thud', 0.45); sfx(g + 0.02, 'pop', 0.3); });
/** Zoom-punch del huss (fórmula del nicho) y temblor (fracción del ancho). */
const punchHuss = (t, gs) => gs.reduce((m, g) => { const f = (t - g) * 30; if (f < 0) return m;
  const v = f < 4 ? 0.18 * (1 - (1 - f / 4) ** 3) : f < 10 ? 0.18 : f < 16 ? 0.18 - 0.10 * (f - 10) / 6 : 0.08; return Math.max(m, v); }, 0);
const temblor = (t, gs) => gs.reduce((s, g) => { const f = (t - g) * 30; return f >= 0 && f < 6 ? s + 0.015 * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : s; }, 0);

// 3a · "Hoy salieron todos disfrazados…"  (de atrás de Lola: se van de la plaza saludando; ella les dice chau con la soga)
const T3b = W(3, 'y', 'and');
E.plano({ t: F[3].start, set: plz, cast: [lola, ...TODOS], ver: verSoga,
  on(t) { desfile(t); put(lola, LP.x + 0.2, LP.z - 0.6, PI); lola.setFace('feliz'); lola.pose({ ...ANIM.wave(t), armL: [-0.25, 0, 0.12] }); },
  post(t) { sogaColgada(); titoHombro(t); },
  cam: [{ pos: [LP.x + 0.9, 1.35, LP.z + 1.6], look: [0.2, 0.8, -4.5], fov: 46 }, { pos: [LP.x + 0.8, 1.45, LP.z + 1.75], look: [0.2, 0.75, -4.8], fov: 46 }] });
sfx(F[3].start + 0.05, 'whoosh', 0.35); for (let n = 0; n < 5; n++) sfx(F[3].start + 0.2 + n * 0.28, 'step', 0.2);
// 3b · "…y a la tarde no volvió nadie."  (la plaza vacía; Lola sola, sentada en el borde de la fuente… de pie, esperando, la soga colgando)
const L3 = { x: 1.2, z: -1.15 };
E.plano({ t: T3b, set: plz, cast: [lola], ver: [soga],
  on(t, u) { put(lola, L3.x, L3.z, 0.35); lola.setFace(u > 0.6 ? 'aburrida' : 'neutral'); lola.pose({ ...ANIM.idle(t), armL: [-0.25, 0, 0.12], armR: [-0.3, 0, -0.2], head: [0.05, 0.35 * sin(u * 2.4), 0] }); },
  post: sogaColgada,
  cam: [{ pos: [L3.x + 2.6, 2.6, L3.z + 5.0], look: [L3.x - 0.2, 0.6, L3.z - 0.4], fov: 46 }, { pos: [L3.x + 2.3, 2.75, L3.z + 4.8], look: [L3.x - 0.2, 0.55, L3.z - 0.4], fov: 46 }] });
// 4 · "Ni eco hay."  (Lola grita con las manos de bocina hacia donde se fueron… nada)
const L4 = { x: 0.3, z: 1.4 };
E.plano({ t: F[4].start, set: plz, cast: [lola], ver: [soga],
  on(t, u) { put(lola, L4.x, L4.z, PI - 0.15); lola.setFace(u < 0.55 ? 'grito' : 'aburrida'); lola.pose(u < 0.55 ? poseLlamar(t, 1, { mano: 'R' }) : { ...ANIM.idle(t), armL: [-0.2, 0, 0.12], head: [0.08, 0, 0] }); },
  post: sogaColgada,
  cam: [{ pos: [L4.x + 0.35, 1.0, L4.z - 1.75], look: [L4.x, 0.88, L4.z], fov: 42 }, { pos: [L4.x + 0.3, 1.0, L4.z - 1.62], look: [L4.x, 0.885, L4.z], fov: 42 }] });

// ================================================ PANADERÍA y DESPACHO ================================================
// 5 · "En la panadería, un cartel."  (la panadería vacía: el gorro del panadero sobre el mostrador; Lola entra)
const L5 = { x: 0.55, z: 0.95 };
E.plano({ t: F[5].start, set: pan, cast: [lola],
  on(t, u) { const e = EASE.out(lin(u, 0, 0.55)); put(lola, L5.x + 0.35 * (1 - e), L5.z + 0.9 * (1 - e), PI - 0.2);
    lola.setFace(u > 0.5 ? 'sorprendida' : 'neutral'); lola.pose(u < 0.55 ? ANIM.walk(t, 1.0) : { ...ANIM.idle(t), ...ANIM.brake(t, F[5].start + 0.55 * (F[6].start - F[5].start)), head: [0.18, 0, 0] }); },
  cam: [{ pos: [-0.75, 1.25, 2.7], look: [0.5, 0.72, -0.2], fov: 48 }, { pos: [-0.65, 1.22, 2.5], look: [0.5, 0.72, -0.2], fov: 48 }] });
sfx(F[5].start + 0.05, 'whoosh', 0.3); for (let n = 0; n < 3; n++) sfx(F[5].start + 0.1 + n * 0.25, 'step', 0.2);
// 6 · "'Me fui a un canal que paga.'"  (el cartel, de cerca; Lola lo lee de costado)
E.plano({ t: F[6].start, set: pan, cast: [lola],
  on(t) { put(lola, 0.82, 0.08, PI + 0.55); lola.setFace('aburrida'); lola.pose({ ...ANIM.idle(t), head: [0.25, 0, 0.06] }); },
  cam: [{ pos: [0.12, 0.62, 0.62], look: [0.26, 0.48, -0.31], fov: 46 }, { pos: [0.15, 0.6, 0.52], look: [0.26, 0.48, -0.31], fov: 46 }] });
sfx(F[6].start + 0.05, 'pop', 0.25);
// 7 · "La alcaldesa dejó una nota."  (despacho vacío: el sombrero y la nota sobre el escritorio; Lola la levanta)
const L7 = { x: 0.15, z: -0.72 };
const notaMesa = () => { nota.position.set(0.0, 0.622, 0.2); nota.rotation.set(-PI / 2, 0, -0.15); };
E.plano({ t: F[7].start, set: desp, cast: [lola], ver: [nota],
  on(t, u) { put(lola, L7.x, L7.z, 0); lola.setFace(u > 0.5 ? 'sorprendida' : 'neutral'); lola.pose({ ...ANIM.idle(t), head: [0.38 - 0.3 * sm(u, 0.55, 0.85), 0, 0], armR: [-0.7 * sm(u, 0.35, 0.7), 0, 0.1] }); },
  post: notaMesa,
  cam: [{ pos: [0.45, 1.25, 1.9], look: [0.05, 0.68, -0.2], fov: 46 }, { pos: [0.4, 1.22, 1.75], look: [0.05, 0.68, -0.2], fov: 46 }] });
sfx(F[7].start + 0.05, 'whoosh', 0.3);
// 8 · "'Allá tengo dos estatuas.'"  (la nota en las manos de Lola, de frente; ella, cara de nada)
const L8 = { x: 0.2, z: 1.3 };
E.plano({ t: F[8].start, set: desp, cast: [lola], ver: [nota],
  on(t) { put(lola, L8.x, L8.z, 0); lola.setFace('aburrida'); lola.pose({ ...ANIM.idle(t), armL: [-1.15, 0, -0.22], armR: [-1.15, 0, 0.22], head: [0.12, 0, 0.05] }); },
  post() { lola.hand('L', _a); lola.hand('R', _b); nota.position.copy(_a).add(_b).multiplyScalar(0.5); nota.position.y += 0.1; nota.position.z += 0.03; nota.rotation.set(-0.12, 0, 0.04); },
  cam: [{ pos: [L8.x + 0.12, 0.95, L8.z + 1.55], look: [L8.x, 0.76, L8.z], fov: 40 }, { pos: [L8.x + 0.1, 0.94, L8.z + 1.42], look: [L8.x, 0.762, L8.z], fov: 40 }] });
sfx(F[8].start + 0.02, 'pop', 0.22);

// 9a · "Hasta Tito."  (la casita de Tito, vacía, con su cartelito)   9b · "Tito, traidor."  (Lola A CÁMARA, enojada)
const T9b = Wn(9, 1, 'tito');
{ const p = casita.position, fz = cos(casita.rotation.y), fx = sin(casita.rotation.y);
  E.plano({ t: F[9].start, set: plz, cast: [], ver: [],
    cam: [{ pos: [p.x + fx * 1.0 + 0.1, 1.45, p.z + fz * 1.0], look: [p.x, 1.4, p.z], fov: 40 }, { pos: [p.x + fx * 0.85 + 0.08, 1.44, p.z + fz * 0.85], look: [p.x, 1.4, p.z], fov: 40 }] }); }
E.plano({ t: T9b, set: plz, cast: [lola], ver: [soga],
  on(t, u) { put(lola, CT.x + 0.55, CT.z + 0.9, 0); lola.setFace('enojada'); lola.pose({ ...ANIM.idle(t), armR: [-1.25 * sm(u, 0.05, 0.25), 0, -0.3], head: [0.05, 0, 0.06] }); },
  post: sogaColgada, cam: cara({ x: CT.x + 0.55, z: CT.z + 0.9 }, { d: 1.72, lado: -0.15, acerca: 0.2 }) });
sfx(T9b, 'thud', 0.25);
// 10 · "Pero el video hay que hacerlo."  (Lola se planta, manos en la cintura; la cámara se le acerca)
E.plano({ t: F[10].start, set: plz, cast: [lola], ver: [soga],
  on(t) { put(lola, LP.x, LP.z, 0); lola.setFace('picara'); lola.pose({ ...ANIM.hipHands(t), head: [0.04, 0.08 * sin(t * 2), 0] }); },
  post: sogaColgada, cam: cara(LP, { d: 2.4, lado: 0.3, acerca: 0.6, fov: 40 }) });
// 11 · "Así que hoy hago todo yo."  (Lola con TODOS los sombreros apilados en la cabeza; A CÁMARA)
const pila = G();
{ const D = lola.dims; const a = sombreroDe(lola, 0x3a2a55); a.position.y = 0; pila.add(a); const b = sombreroDe(lola, 0xff8fb1); b.position.set(0.01, a.userData.alto * 0.92, 0); b.rotation.z = 0.08; pila.add(b);
  const ch = gorroSuelto.clone(); ch.scale.setScalar(D.hW / 0.24 * 0.95); ch.rotation.set(0, 0, -0.05); ch.position.set(-0.005, a.userData.alto * 1.84, 0); pila.add(ch);
  pila.position.y = D.hH * 0.97; lola.parts.head.add(pila); E.prop(pila, lola.parts.head); }
E.plano({ t: F[11].start, set: plz, cast: [lola], ver: [pila],
  on(t, u) { put(lola, LP.x, LP.z, 0); lola.setFace('picara'); pila.rotation.z = 0.06 * sin(t * 3.1); pila.rotation.x = 0.04 * sin(t * 2.3);
    lola.pose({ ...ANIM.idle(t), armR: [-1.0 * sm(u, 0.4, 0.6), 0, 0.5 * sm(u, 0.4, 0.6)], armL: [-0.2, 0, 0.3], head: [0.02, 0, 0.05 * sin(t * 3.1)] }); },
  cam: cara(LP, { d: 2.0, lado: -0.25, acerca: 0.2, fov: 42, sube: 0.06 }) });
sfx(F[11].start + 0.05, 'pop', 0.3);

// ---- 12-15 · PLANO / CONTRAPLANO consigo misma en la panadería ----
const PCH = { x: 1.28, z: -1.25 }, PCL = { x: 1.28, z: 0.3 };         // Lola panadera (detrás del mostrador) / Lola clienta (delante)
const camChef = (dx = 0) => [{ pos: [PCH.x + 0.22 + dx, 1.08, PCL.z + 1.05], look: [PCH.x, 0.95, PCH.z], fov: 40 }, { pos: [PCH.x + 0.2 + dx, 1.07, PCL.z + 0.92], look: [PCH.x, 0.955, PCH.z], fov: 40 }];
const camCli = (dx = 0) => [{ pos: [PCL.x - 0.2 + dx, 1.15, PCH.z], look: [PCL.x, 0.95, PCL.z], fov: 44 }, { pos: [PCL.x - 0.18 + dx, 1.14, PCH.z + 0.1], look: [PCL.x, 0.955, PCL.z], fov: 44 }];
const chef = (t, base, extra = {}) => { put(lolaChef, PCH.x, PCH.z, 0); boca(lolaChef, t, base); lolaChef.pose({ ...ANIM.idle(t), ...extra }); };
const cli = (t, base, extra = {}) => { put(lolaCli, PCL.x, PCL.z, PI); boca(lolaCli, t, base, 1); lolaCli.pose({ ...ANIM.idle(t), ...extra }); };
// 12a · "Soy el panadero."  (con el gorro, detrás del mostrador, orgullosa)   12b · "'Pan fresco.'"  (le ofrece la hogaza a la cámara)
const T12b = Wn(12, 1, 'pan', 'fresh');
E.plano({ t: F[12].start, set: pan, cast: [lolaChef],
  on(t) { chef(t, 'picara', { armR: [-0.3, 0, -0.5], armL: [-0.3, 0, 0.5], head: [0.02, 0, -0.06] }); }, cam: camChef(0.15) });
E.plano({ t: T12b, set: pan, cast: [lolaChef], ver: [panMano],
  on(t, u) { const e = sm(u, 0, 0.3); chef(t, 'feliz', { armR: [-1.35 * e, 0, -0.05], head: [0.0, 0, 0.05] }); }, post() { panEn(lolaChef); }, cam: camChef(-0.1) });
sfx(F[12].start + 0.03, 'whoosh', 0.3);
// 13a · "Soy la clienta."  (contraplano: Lola con sombrero rosa del otro lado)   13b · "'Uno, por favor.'"  (señala, tímida)
const T13b = W(13, 'uno', 'one');
E.plano({ t: F[13].start, set: pan, cast: [lolaCli],
  on(t) { cli(t, 'feliz', { armL: [-0.2, 0, 0.2], head: [0.03, 0, 0.08] }); }, cam: camCli(0.12) });
E.plano({ t: T13b, set: pan, cast: [lolaCli],
  on(t, u) { const e = sm(u, 0, 0.3); cli(t, 'feliz', { armR: [-1.4 * e, 0, -0.1], head: [0.1, 0, -0.12] }); }, cam: camCli(-0.12) });
sfx(F[13].start + 0.03, 'whoosh', 0.3);
// 14a · "Soy el panadero."  (otra vez del lado de adentro)   14b · "'No me queda.'"  (esconde la hogaza atrás y niega con la cabeza)
const T14b = W(14, 'no', 'all');
E.plano({ t: F[14].start, set: pan, cast: [lolaChef], ver: [panMano],
  on(t) { chef(t, 'picara', { armR: [-0.2, 0, -0.3] }); }, post() { panEn(lolaChef); }, cam: camChef(-0.05) });
E.plano({ t: T14b, set: pan, cast: [lolaChef],
  on(t, u) { chef(t, 'aburrida', { armR: [0.55, 0, -0.25], armL: [0.55, 0, 0.25], head: [0.02, 0.25 * sin(t * 10) * bell(u, 0.05, 0.8), 0] }); }, cam: camChef(0.2) });
sfx(F[14].start + 0.03, 'whoosh', 0.3);
// 15a · "Me peleé…"  (panadera furiosa, puño)  15a' · "…conmigo."  (clienta furiosa, puño)   15b · "Gané."  (la clienta con la hogaza en alto)
const T15c = W(15, 'conmigo', 'myself'), T15b = W(15, 'gane', 'won') - 0.05;
E.plano({ t: F[15].start, set: pan, cast: [lolaChef],
  on(t) { chef(t, 'enojada', { armR: [-1.6 + 0.25 * sin(t * 14), 0, -0.2], lean: 0.12 }); }, golpes: [[F[15].start + 0.1, 0.02]],
  cam: [{ pos: [PCH.x + 0.1, 1.0, PCL.z + 0.55], look: [PCH.x, 0.98, PCH.z], fov: 38 }, { pos: [PCH.x + 0.08, 1.0, PCL.z + 0.45], look: [PCH.x, 0.98, PCH.z], fov: 38 }] });
E.plano({ t: T15c, set: pan, cast: [lolaCli],
  on(t) { cli(t, 'enojada', { armL: [-1.6 + 0.25 * sin(t * 14 + 1), 0, 0.2], lean: 0.12 }); }, golpes: [[T15c + 0.05, 0.02]],
  cam: [{ pos: [PCL.x - 0.1, 1.08, PCH.z + 0.25], look: [PCL.x, 0.97, PCL.z], fov: 40 }, { pos: [PCL.x - 0.08, 1.08, PCH.z + 0.35], look: [PCL.x, 0.97, PCL.z], fov: 40 }] });
E.plano({ t: T15b, set: pan, cast: [lolaCli], ver: [panMano],
  on(t, u) { const e = EASE.out(lin(u, 0, 0.25)); put(lolaCli, PCL.x, PCL.z + 0.35, 0.1); lolaCli.setFace('risa'); lolaCli.pose({ ...ANIM.idle(t), armR: [0, 0, -2.6 * e], armL: [0, 0, 0.6 * e], y: 0.05 * bell(u, 0, 0.3) }); },
  post() { lolaCli.hand('R', _a); panMano.position.set(_a.x, _a.y + 0.08, _a.z); panMano.rotation.set(0, 0.3, 0.3); },
  cam: cara({ x: PCL.x, z: PCL.z + 0.35 }, { d: 1.9, lado: -0.2, acerca: 0.15, fov: 44, sube: 0.08 }) });
sfx(T15b + 0.05, 'pop', 0.4); sfx(F[15].start + 0.1, 'thud', 0.3); sfx(T15c + 0.05, 'thud', 0.3);

// ---- 16-19 · el resto de los papeles, en la plaza vacía ----
const OR = { x: AT.x, z: AT.z + 0.2, y: 0.6 };                       // la oradora, sobre la tarima, mirando a la fuente (-z)
// 16a · "Soy la alcaldesa."  (con sombrero y banda en el atril; de frente, desde abajo)   16b · "Doy un discurso."  (de atrás: la plaza vacía)
const T16b = Wn(16, 1, 'doy', 'i');
const alcLola = (t, u, base) => { put(lolaAlc, OR.x, OR.z, PI, OR.y); boca(lolaAlc, t, base); lolaAlc.pose({ ...ANIM.talk(t), armL: [-0.3 - 1.6 * bell(u, 0.1, 0.9), 0, 0.4 + 0.5 * bell(u, 0.1, 0.9)] }); };
E.plano({ t: F[16].start, set: plz, cast: [lolaAlc],
  on(t, u) { alcLola(t, u, 'feliz'); },
  cam: [{ pos: [OR.x + 0.85, 1.6, OR.z - 2.0], look: [OR.x, 1.42, OR.z], fov: 42 }, { pos: [OR.x + 0.78, 1.6, OR.z - 1.85], look: [OR.x, 1.425, OR.z], fov: 42 }] });
E.plano({ t: T16b, set: plz, cast: [lolaAlc],
  on(t, u) { alcLola(t, u, 'feliz'); },
  cam: [{ pos: [OR.x + 0.75, 1.95, OR.z + 1.3], look: [OR.x - 0.3, 0.7, OR.z - 5.0], fov: 50 }, { pos: [OR.x + 0.7, 2.05, OR.z + 1.4], look: [OR.x - 0.3, 0.65, OR.z - 5.2], fov: 50 }] });
sfx(F[16].start + 0.03, 'whoosh', 0.3); sfx(T16b + 0.1, 'tap', 0.2);
// 17a · "Soy el público."  (gorra, bigote y anteojos, abajo de la tarima; desde el atril)   17b · "No aplaudo."  (brazos cruzados, A CÁMARA)
const PU = { x: AT.x + 2.7, z: AT.z - 2.3 }, T17b = Wn(17, 1, 'no', 'i');
E.plano({ t: F[17].start, set: plz, cast: [lolaPub],
  on(t) { put(lolaPub, PU.x, PU.z, 0.35); lolaPub.setFace('neutral'); lolaPub.pose({ ...ANIM.idle(t), head: [-0.25, 0, 0] }); },
  cam: [{ pos: [PU.x - 0.7, 1.75, PU.z + 2.1], look: [PU.x, 0.75, PU.z], fov: 42 }, { pos: [PU.x - 0.65, 1.7, PU.z + 1.95], look: [PU.x, 0.76, PU.z], fov: 42 }] });
E.plano({ t: T17b, set: plz, cast: [lolaPub],
  on(t) { put(lolaPub, PU.x, PU.z, 0); lolaPub.setFace('aburrida'); lolaPub.pose({ ...ANIM.crossArms(t), head: [0.04, 0.1 * sin(t * 1.5), 0.05] }); },
  cam: cara(PU, { d: 1.72, lado: -0.2, acerca: 0.12 }) });
sfx(F[17].start + 0.03, 'whoosh', 0.3);
// 18a · "Soy Tito."  (alas de cartón y pico; aletea A CÁMARA)   18b · "No me sale volar."  (salta aleteando… y cae)
const TT = { x: -1.5, z: 1.2 }, T18b = Wn(18, 1, 'no', 'i');
const aleteo = (t, f = 1) => { const a = sin(t * 18); return { armL: [0, 0, (0.35 + 0.9 * (0.5 + 0.5 * a)) * f], armR: [0, 0, -(0.35 + 0.9 * (0.5 + 0.5 * a)) * f] }; };
E.plano({ t: F[18].start, set: plz, cast: [lolaTito],
  on(t) { put(lolaTito, TT.x, TT.z, 0); lolaTito.setFace('picara'); lolaTito.pose({ ...ANIM.idle(t), ...aleteo(t), head: [0.03, 0, 0.08 * sin(t * 6)] }); },
  cam: cara(TT, { d: 1.85, lado: 0.3, acerca: 0.15, fov: 44, sube: 0.02 }) });
E.plano({ t: T18b, set: plz, cast: [lolaTito],
  on(t, u, kk, d) { const tt = u / Math.max(0.6, d), sube = bell(tt, 0.05, 0.6), cae = imp(u, [0.62 * Math.max(0.6, d)], 0.25);
    put(lolaTito, TT.x, TT.z, 0.25, 0.22 * sube); lolaTito.setFace(tt > 0.6 ? 'triste' : 'grito');
    lolaTito.pose({ ...ANIM.idle(t), ...aleteo(t, tt < 0.6 ? 1.1 : 0.3), crouch: 0.4 * cae, squash: 1 - 0.08 * cae, head: [0.15 * cae, 0, 0] }); },
  cam: [{ pos: [TT.x + 1.6, 0.45, TT.z + 1.9], look: [TT.x, 0.75, TT.z], fov: 48 }, { pos: [TT.x + 1.5, 0.45, TT.z + 1.75], look: [TT.x, 0.76, TT.z], fov: 48 }] });
sfx(F[18].start + 0.1, 'puff', 0.3); sfx(T18b + 0.6, 'thud', 0.45);
// 19 · "Me cansé en el segundo treinta."  (Lola agotada, los papeles tirados alrededor; arriba, el reloj del video marca 0:30)
const L19 = { x: -0.4, z: 1.6 };
E.plano({ t: F[19].start, set: plz, cast: [lola], ver: [tirados, reloj, soga],
  on(t, u) { put(lola, L19.x, L19.z, 0.1); lola.setFace('aburrida'); const r = 0.5 + 0.5 * sin(t * 4);
    lola.pose({ ...ANIM.idle(t), armL: [0.05, 0, 0.05], armR: [0.05, 0, -0.05], head: [0.22 + 0.04 * r, 0, 0.1], lean: 0.12 + 0.03 * r, crouch: 0.15 }); },
  post(t, u) { sogaEn(lola, 0, 1); tirados.position.set(L19.x, 0, L19.z); const s = 28 + Math.min(2, Math.floor(u / Math.max(0.3, (F[20].start - F[19].start) * 0.55) * 2)); reloj.texto('0:' + s); reloj.poner(camera, 0, 0.72); },
  camPost: false,
  cam: [{ pos: [L19.x + 0.6, 1.55, L19.z + 2.1], look: [L19.x, 0.55, L19.z], fov: 46 }, { pos: [L19.x + 0.55, 1.45, L19.z + 1.9], look: [L19.x, 0.56, L19.z], fov: 46 }] });
sfx(F[19].start + 0.1, 'clang', 0.25);

// ================================================ EL OTRO VIDEO ================================================
// 20 · "Fui a espiar el otro video."  (las afueras: Lola camina por la ruta hacia el cartel "OTRO VIDEO →")
E.plano({ t: F[20].start, set: afu, cast: [lola], ver: [soga],
  on(t, u) { const z = 1.6 + 0.75 * u; put(lola, 0.55, z, 0.05); lola.setFace('picara'); lola.pose({ ...ANIM.walk(t, 0.95), head: [0, 0.25, 0] }); },
  post: sogaColgada,
  cam: (t, u) => { const z = 1.6 + 0.75 * u; return { pos: [-0.35, 1.25, z - 2.3], look: [1.2, 0.95, z + 3.5], fov: 46 }; } });
for (let n = 0; n < 4; n++) sfx(F[20].start + 0.1 + n * 0.3, 'step', 0.2);
// la plaza del otro video: los vecinos de Lola (disfrazados) aplauden a Mora sobre la tarima
const MO = { x: AT2.x, z: AT2.z + 0.2, y: 0.6 };
const PUB2 = [[-1.4, 2.4], [-0.5, 2.15], [0.4, 2.2], [1.3, 2.45], [-0.95, 1.5], [0.9, 2.95], [0.1, 1.45]];   // 5 vecinos + panadero + alcaldesa
const T_PIM0 = F[23].start;
const gsPim = i => { const t0 = F[23].start + 0.08 + 0.75 * i; return [t0, t0 + 0.146, t0 + 0.336]; };
function aplauden(t, { mira = null } = {}) {
  bigotazo.visible = t >= F[24].start - 0.02;
  TODOS.forEach((c, i) => { const [x, z] = PUB2[i]; const hacia = Math.atan2(MO.x - x, MO.z - z); put(c, x, z, hacia + 0.05 * sin(t + i));
    if (c === pana && mira !== null) return; c.setFace(Math.floor(t * 2 + i) % 3 ? 'risa' : 'feliz');
    c.pose({ ...ANIM.idle(t, i), ...aplaude(t, i * 1.3, 8.5 + i * 0.4), y: 0.03 * Math.abs(sin(t * 6 + i)) }); });
}
const moraBaila = (t) => { put(mora, MO.x, MO.z, PI, MO.y); mora.setFace('risa'); const j = Math.floor((t - T_PIM0) / 0.75); const gs = gsPim(clamp(j, 0, 3));
  mora.pose(t > T_PIM0 ? pimPose(t, gs) : ANIM.dance(t, 0.3)); };
const LS = { x: -3.3, z: 0.9 };                                          // Lola espiando desde un costado
// 21a · "Es igual a este."  (por encima del hombro de Lola: la otra plaza, el público y Mora)   21b · "Igualito."  (Lola, boquiabierta)
const T21b = W(21, 'igualito', 'exactly');
E.plano({ t: F[21].start, set: plz2, cast: [lola, mora, ...TODOS], ver: [soga],
  on(t) { aplauden(t); moraBaila(t); put(lola, LS.x, LS.z, 0.95); lola.setFace('sorprendida'); lola.pose({ ...ANIM.idle(t), crouch: 0.25, lean: 0.1 }); },
  post: sogaColgada,
  cam: [{ pos: [LS.x - 0.8, 1.95, LS.z - 0.7], look: [0.1, 1.05, 3.4], fov: 44 }, { pos: [LS.x - 0.7, 1.9, LS.z - 0.6], look: [0.1, 1.07, 3.4], fov: 44 }] });
E.plano({ t: T21b, set: plz2, cast: [lola, ...TODOS], ver: [soga],
  on(t) { aplauden(t); put(lola, LS.x, LS.z, 0.95); lola.setFace('sorprendida'); lola.pose({ ...ANIM.idle(t), crouch: 0.2, head: [0, -0.35, 0.05] }); },
  post: sogaColgada, cam: cara(LS, { d: 1.72, lado: 0.05, yaw: 0.6, acerca: 0.14 }) });
sfx(F[21].start, 'whoosh', 0.4);
// 22a · "Misma plaza."  (la otra plaza desde arriba: fuente, kiosco, todo igual… en otros colores)   22b · "Otros colores."  (Lola, a todo color, contra el decorado cambiado)
const T22b = W(22, 'otros', 'different');
E.plano({ t: F[22].start, set: plz2, cast: [mora, ...TODOS],
  on(t) { aplauden(t); moraBaila(t); },
  cam: [{ pos: [-5.5, 4.2, 5.2], look: [0, 0.5, -2.0], fov: 50 }, { pos: [-5.2, 4.0, 4.9], look: [0, 0.5, -2.0], fov: 50 }] });
E.plano({ t: T22b, set: plz2, cast: [lola, ...TODOS], ver: [soga],
  on(t, u) { aplauden(t); put(lola, LS.x + 0.3, LS.z + 0.4, 0.4); lola.setFace('aburrida'); lola.pose({ ...ANIM.idle(t), armR: [-0.9, 0, 0.15], armL: [-0.9, 0, -0.15], head: [0.35 * sm(u, 0.1, 0.45) - 0.1, 0, 0] }); },
  post: sogaColgada,
  cam: [{ pos: [LS.x + 0.9, 1.0, LS.z + 2.0], look: [LS.x + 0.1, 0.78, LS.z + 0.1], fov: 44 }, { pos: [LS.x + 0.85, 1.0, LS.z + 1.85], look: [LS.x + 0.1, 0.782, LS.z + 0.1], fov: 44 }] });
// 23a · "Los míos aplaudían…"  (sus vecinos disfrazados, de frente, aplaudiendo)   23b · "…a otra."  (MORA en la tarima: pim, pim, pim)
const T23b = W(23, 'otra', 'someone');
E.plano({ t: F[23].start, set: plz2, cast: [mora, ...TODOS], ver: [tito.g],
  on(t) { aplauden(t); moraBaila(t); }, post(t) { titoHombro(t); },
  cam: [{ pos: [0.9, 1.45, 4.0], look: [-0.1, 0.95, 1.6], fov: 46 }, { pos: [0.75, 1.42, 3.85], look: [-0.1, 0.96, 1.6], fov: 46 }] });
E.plano({ t: T23b, set: plz2, cast: [mora, ...TODOS], ver: [...gM],
  on(t) { aplauden(t); moraBaila(t); },
  post(t) { const j = clamp(Math.floor((t - T_PIM0) / 0.75), 0, 3); const gs = gsPim(j); globos(gM, t, cual(t, gs, 0.1), gs, mora, { s: 0.75 }); },
  cam: [{ pos: [MO.x + 0.85, 1.6, MO.z - 2.0], look: [MO.x, 1.38, MO.z], fov: 42 }, { pos: [MO.x + 0.78, 1.6, MO.z - 1.85], look: [MO.x, 1.385, MO.z], fov: 42 }] });
for (let n = 0; n < 4; n++) { const gs = gsPim(n); gs.forEach(g => { if (g >= F[23].start && g < F[24].start) sfx(g, 'tap', 0.25); }); }
// 24 · "Al panadero le dieron un bigote más grande."  (el panadero pirata, con un bigotazo, se lo acaricia orgulloso)
const T24b = W(24, 'bigote', 'bigger');
const P24 = { x: PUB2[5][0], z: PUB2[5][1] };
const panaBigote = (t, u, base = 'feliz', extra = {}) => { put(pana, P24.x, P24.z, Math.atan2(MO.x - P24.x, MO.z - P24.z)); pana.setFace(base);
  pana.pose({ ...ANIM.idle(t, 2), armR: [-2.0 + 0.12 * sin(t * 7), 0, 0.42], head: [-0.08, 0, 0.06 * sin(t * 3)], ...extra }); };
E.plano({ t: F[24].start, set: plz2, cast: [mora, ...TODOS], entrar() { bigotazo.visible = true; },
  on(t, u) { aplauden(t, { mira: 1 }); moraBaila(t); panaBigote(t, u, 'risa'); },
  cam: [{ pos: [P24.x - 0.25, 1.45, P24.z + 1.85], look: [P24.x, 1.25, P24.z], fov: 42 }, { pos: [P24.x - 0.22, 1.44, P24.z + 1.7], look: [P24.x, 1.255, P24.z], fov: 42 }] });
E.plano({ t: T24b, set: plz2, cast: [...TODOS], entrar() { bigotazo.visible = true; },
  on(t, u) { aplauden(t, { mira: 1 }); panaBigote(t, u, 'picara'); },
  cam: [{ pos: [P24.x + 0.2, 1.55, P24.z + 1.25], look: [P24.x, 1.42, P24.z], fov: 38 }, { pos: [P24.x + 0.18, 1.55, P24.z + 1.12], look: [P24.x, 1.425, P24.z], fov: 38 }] });
sfx(T24b, 'pop', 0.3);
// 25a · "Me vio."  (el panadero gira la cabeza hacia Lola: la ve)   25b · "Se hizo el distraído."  (mira para arriba, silba, manos atrás)
const T25b = W(25, 'se', 'pretended');
const hLola = Math.atan2(LS.x - P24.x, LS.z - P24.z);
E.plano({ t: F[25].start, set: plz2, cast: [...TODOS], entrar() { bigotazo.visible = true; },
  on(t, u) { aplauden(t, { mira: 1 }); const e = sm(u, 0.05, 0.3), base = Math.atan2(MO.x - P24.x, MO.z - P24.z);
    put(pana, P24.x, P24.z, base + (((hLola - base + 3 * PI) % (2 * PI)) - PI) * 0.75 * e); pana.setFace(e > 0.5 ? 'sorprendida' : 'feliz'); pana.pose({ ...ANIM.idle(t, 2), head: [0, 0, 0] }); },
  cam: [{ pos: [P24.x - 1.1, 1.75, P24.z - 0.4], look: [P24.x, 1.3, P24.z], fov: 38 }, { pos: [P24.x - 1.0, 1.73, P24.z - 0.35], look: [P24.x, 1.305, P24.z], fov: 38 }] });
E.plano({ t: T25b, set: plz2, cast: [...TODOS], entrar() { bigotazo.visible = true; },
  on(t, u) { aplauden(t, { mira: 1 }); const base = Math.atan2(MO.x - P24.x, MO.z - P24.z); put(pana, P24.x, P24.z, base + 0.35);
    pana.setFace(Math.floor(t * 3) % 2 ? 'sorprendida' : 'neutral'); pana.pose({ ...ANIM.idle(t, 2), armR: [0.5, 0, -0.2], armL: [0.5, 0, 0.2], head: [-0.32, 0.15 * sin(t * 2), 0.06] }); },
  cam: [{ pos: [P24.x + 0.9, 1.55, P24.z + 1.4], look: [P24.x, 1.32, P24.z], fov: 40 }, { pos: [P24.x + 0.82, 1.55, P24.z + 1.3], look: [P24.x, 1.325, P24.z], fov: 40 }] });
sfx(F[25].start + 0.05, 'pop', 0.25); sfx(T25b + 0.15, 'puff', 0.2);

// ================================================ VUELTA ================================================
// 26 · "Volví sola."  (las afueras: Lola vuelve por la ruta hacia su pueblo, cabizbaja, de espaldas)
E.plano({ t: F[26].start, set: afu, cast: [lola], ver: [soga],
  on(t, u) { const z = 3.6 - 0.65 * u; put(lola, 0.4, z, PI); lola.setFace('triste'); lola.pose({ ...ANIM.walk(t, 0.75), head: [0.25, 0, 0] }); },
  post: sogaColgada,
  cam: (t, u) => { const z = 3.6 - 0.65 * u; return { pos: [-0.6, 1.5, z + 2.6], look: [0.3, 0.6, z - 2.0], fov: 46 }; } });
for (let n = 0; n < 3; n++) sfx(F[26].start + 0.05 + n * 0.25, 'step', 0.18);
// 27a · "Grité lo mío."  (en su plaza, manos de bocina)   27b · "Para que se oyera hasta allá."  (toma aire: se agacha, junta fuerza)
const L27 = { x: 0.2, z: 1.8 }, T27b = W(27, 'para', 'loud');
E.plano({ t: F[27].start, set: plz, cast: [lola], ver: [soga],
  on(t) { put(lola, L27.x, L27.z, 0); lola.setFace('grito'); lola.pose(poseLlamar(t, 1, { mano: 'R' })); }, post: sogaColgada,
  cam: cara(L27, { d: 1.8, lado: 0.35, acerca: 0.16 }) });
E.plano({ t: T27b, set: plz, cast: [lola], ver: [soga],
  on(t, u, kk) { put(lola, L27.x, L27.z, 0); lola.setFace(kk < 0.5 ? 'picara' : 'enojada'); const e = sm(kk, 0, 0.8);
    lola.pose({ ...ANIM.idle(t), crouch: 0.45 * e, lean: -0.1 * e, armL: [0.3 * e, 0, 0.5 * e], armR: [0.3 * e, 0, -0.5 * e], head: [-0.15 * e, 0, 0], squash: 1 + 0.04 * e }); },
  post: sogaColgada,
  cam: [{ pos: [L27.x - 0.9, 0.35, L27.z + 1.8], look: [L27.x, 0.85, L27.z], fov: 44 }, { pos: [L27.x - 0.8, 0.35, L27.z + 1.6], look: [L27.x, 0.86, L27.z], fov: 44 }] });
// 28 · trío: TRES SALTOS gritados (aterriza en cada huss), sola en la plaza vacía
const g28 = GH(28);
trio(g28, { set: plz, cast: [lola], ver: [soga, ...gL] }, [
  cara(L27, { d: 1.72, lado: -0.4, fov: 42, acerca: 0.12 }),
  [{ pos: [L27.x + 0.75, 0.38, L27.z + 1.6], look: [L27.x, 0.65, L27.z], fov: 50 }, { pos: [L27.x + 0.7, 0.37, L27.z + 1.5], look: [L27.x, 0.66, L27.z], fov: 50 }],
  [{ pos: [L27.x - 0.5, 2.0, L27.z + 3.4], look: [L27.x, 0.7, L27.z - 0.5], fov: 46 }, { pos: [L27.x - 0.45, 2.2, L27.z + 3.6], look: [L27.x, 0.7, L27.z - 0.5], fov: 46 }],
], (t, j) => { put(lola, L27.x, L27.z, 0); lola.setFace('grito'); lola.pose(saltoHuss(t, g28)); },
(t, j) => { sogaColgada(); globos(gL, t, j, g28, lola); });
// 29 · "Nada."  (grúa alta: la plaza vacía, Lola chiquita en el medio)
E.plano({ t: F[29].start, set: plz, cast: [lola], ver: [soga],
  on(t) { put(lola, L27.x, L27.z, 0); lola.setFace('aburrida'); lola.pose({ ...ANIM.idle(t), head: [0.1, 0, 0] }); }, post: sogaColgada,
  cam: [{ pos: [L27.x + 1.0, 6.5, L27.z + 4.5], look: [L27.x, 0, L27.z - 0.5], fov: 50 }, { pos: [L27.x + 1.0, 7.0, L27.z + 4.6], look: [L27.x, 0, L27.z - 0.5], fov: 50 }] });
// 30 · "Después, pasos."  (al ras del piso: pasitos que se acercan; Lola se da vuelta)
E.plano({ t: F[30].start, set: plz, cast: [lola], ver: [soga],
  on(t, u, kk) { put(lola, L27.x, L27.z, sm(kk, 0.35, 0.8) * PI * 0.85); lola.setFace(kk > 0.5 ? 'sorprendida' : 'aburrida'); lola.pose({ ...ANIM.idle(t), head: [0.05, 0.5 * sm(kk, 0.1, 0.4) * (1 - sm(kk, 0.5, 0.8)), 0] }); },
  post: sogaColgada,
  cam: [{ pos: [L27.x + 0.55, 0.14, L27.z - 1.4], look: [L27.x, 0.45, L27.z + 0.5], fov: 48 }, { pos: [L27.x + 0.5, 0.14, L27.z - 1.25], look: [L27.x, 0.46, L27.z + 0.5], fov: 48 }] });
for (let n = 0; n < 5; n++) sfx(F[30].start + 0.15 + n * 0.28, 'step', 0.16 + 0.04 * n);
// 31a · "Tito."  (al ras: Tito llega caminando con su gorrito de fiesta… y una valija)   31b · "Con una valija."  (de cerca)
const TV = t => ({ x: L27.x + 0.25, z: L27.z - 1.7 + Math.min(0.9, 0.3 * Math.max(0, t - F[31].start)) });
const titoCamina = (t, mira = [0.1, 0]) => { const p = TV(t); tito.g.position.set(p.x, 0, p.z); tito.g.rotation.set(0, 0, 0); tito.anim(t, { camina: (p.z - (L27.z - 1.7)) / 0.12, mira });
  valija.position.set(p.x + 0.17, 0, p.z + 0.02); valija.rotation.set(0, 0.1, 0.04 * sin(t * 9)); };
const T31b = W(31, 'con', 'with');
E.plano({ t: F[31].start, set: plz, cast: [], ver: [tito.g, valija],
  on(t) { titoCamina(t); },
  cam: (t) => { const p = TV(t); return { pos: [p.x - 0.55, 0.22, p.z + 1.25], look: [p.x + 0.05, 0.18, p.z], fov: 44 }; } });
E.plano({ t: T31b, set: plz, cast: [], ver: [tito.g, valija],
  on(t) { titoCamina(t, [0.25, 0.25]); },
  cam: (t) => { const p = TV(t); return { pos: [p.x + 0.42, 0.24, p.z + 0.72], look: [p.x + 0.07, 0.2, p.z], fov: 40 }; } });
sfx(F[31].start + 0.05, 'pop', 0.25); sfx(T31b + 0.1, 'roll', 0.2);
// 32 · "'Allá no me dejan picotear.'"  (Tito ofendido, picotea el piso; Lola lo mira desde arriba)
E.plano({ t: F[32].start, set: plz, cast: [lola], ver: [tito.g, valija, soga],
  on(t) { const p = TV(t); tito.g.position.set(p.x, 0, p.z); tito.g.rotation.set(0, 0, 0); tito.anim(t, { picotea: dice(t) ? 0.0 : 0.9, mira: [0.5, 0] });
    valija.position.set(p.x + 0.17, 0, p.z); valija.rotation.set(0, 0.1, 0); put(lola, L27.x, L27.z, PI); lola.setFace('neutral'); lola.pose({ ...ANIM.idle(t), head: [0.45, 0, 0], lean: 0.08 }); },
  post: sogaColgada,
  cam: (t) => { const p = TV(t); return { pos: [p.x + 0.5, 0.62, p.z + 0.78], look: [p.x - 0.02, 0.24, p.z], fov: 50 }; } });
// 33a · "Detrás, el panadero."  (llega el panadero pirata, con el bigotazo, avergonzado)   33b · "La alcaldesa."  (corona y capa, mirando el piso)
const T33b = Wn(33, 1, 'la', 'the');
const llega = (c, x0, z0, t, t0, base = 'triste') => { const u = Math.max(0, t - t0), d = Math.min(1.0, 0.65 * u); put(c, x0, z0 + d, 0); c.setFace(base);
  c.pose(d < 1.0 ? { ...ANIM.walk(t, 0.75), head: [0.25, 0, 0] } : { ...ANIM.idle(t, 2), head: [0.25, 0, 0] }); };
const PL = { x: L27.x - 0.6, z: L27.z - 3.0 }, AL = { x: L27.x + 0.8, z: L27.z - 3.4 };
E.plano({ t: F[33].start, set: plz, cast: [pana], entrar() { bigotazo.visible = true; },
  on(t) { llega(pana, PL.x, PL.z, t, F[33].start - 0.4); },
  cam: (t) => { const z = PL.z + Math.min(1.0, 0.65 * Math.max(0, t - F[33].start + 0.4)); return { pos: [PL.x + 0.35, 1.25, z + 2.2], look: [PL.x, 1.1, z], fov: 42 }; } });
E.plano({ t: T33b, set: plz, cast: [alc, pana], entrar() { bigotazo.visible = true; },
  on(t) { llega(alc, AL.x, AL.z, t, T33b - 0.5); llega(pana, PL.x, PL.z, t, F[33].start - 0.4); },
  cam: (t) => { const z = AL.z + Math.min(1.0, 0.65 * Math.max(0, t - T33b + 0.5)); return { pos: [AL.x - 0.3, 1.4, z + 2.4], look: [AL.x, 1.15, z], fov: 42 }; } });
for (let n = 0; n < 4; n++) sfx(F[33].start + 0.05 + n * 0.32, 'step', 0.2);
// 34a · "'Allá dicen pim.'"  (el panadero, con asco, imita el pim con un bailecito desganado)   34b · "'No es lo mismo.'"  (la alcaldesa niega con la cabeza)
const T34b = W(34, 'no', 'its');
const PLf = { x: PL.x, z: PL.z + 1.0 }, ALf = { x: AL.x, z: AL.z + 1.0 };
E.plano({ t: F[34].start, set: plz, cast: [pana, alc], entrar() { bigotazo.visible = true; },
  on(t, u) { put(pana, PLf.x, PLf.z, 0.15); boca(pana, t, 'aburrida'); pana.pose({ ...ANIM.idle(t, 2), armR: [-0.2, 0, -2.3 - 0.15 * sin(t * 9)], hips: [0, 0, 0.1 * sin(t * 6)], head: [0.04, 0, 0.1] });
    put(alc, ALf.x, ALf.z, -0.2); alc.setFace('triste'); alc.pose({ ...ANIM.idle(t, 3), head: [0.2, 0, 0] }); },
  cam: [{ pos: [PLf.x + 0.45, 1.5, PLf.z + 1.85], look: [PLf.x, 1.3, PLf.z], fov: 42 }, { pos: [PLf.x + 0.42, 1.5, PLf.z + 1.72], look: [PLf.x, 1.305, PLf.z], fov: 42 }] });
E.plano({ t: T34b, set: plz, cast: [alc, pana], entrar() { bigotazo.visible = true; },
  on(t, u) { put(alc, ALf.x, ALf.z, -0.1); boca(alc, t, 'triste'); alc.pose({ ...ANIM.idle(t, 3), head: [0.08, 0.35 * sin(t * 9) * bell(u, 0, 0.9), 0] });
    put(pana, PLf.x, PLf.z, 0.3); pana.setFace('triste'); pana.pose({ ...ANIM.idle(t, 2), head: [0.2, 0, 0] }); },
  cam: [{ pos: [ALf.x - 0.3, 1.55, ALf.z + 1.85], look: [ALf.x, 1.38, ALf.z], fov: 42 }, { pos: [ALf.x - 0.28, 1.55, ALf.z + 1.72], look: [ALf.x, 1.385, ALf.z], fov: 42 }] });
// 35 · "Ya lo sé."  (Lola A CÁMARA, pícara, manos en la cintura)
E.plano({ t: F[35].start, set: plz, cast: [lola], ver: [soga],
  on(t) { put(lola, L27.x, L27.z, 0); lola.setFace('picara'); lola.pose({ ...ANIM.hipHands(t), head: [0.03, 0, -0.07] }); }, post: sogaColgada,
  cam: cara(L27, { d: 1.72, lado: 0.1, acerca: 0.14 }) });
// 36 · trío final: Lola GRANDE, tres saltos; todos de vuelta (disfrazados), festejan con un saltito por huss; Tito vuela
const g36 = GH(36);
const FIN = [[-1.3, -0.4], [-0.5, -0.85], [0.6, -0.9], [1.45, -0.45], [-2.1, 0.2], [2.2, 0.15], [0.05, -1.5]];
const festejan = (t, gs) => TODOS.forEach((c, i) => { const [dx, dz] = FIN[i]; put(c, L27.x + dx, L27.z + dz, -dx * 0.15); c.setFace('risa');
  const s = saltitoHuss(t + i * 0.012, gs, { alto: 0.07 }); c.pose({ ...ANIM.cheer(t, i), y: s.y, crouch: s.crouch * 2.5 }); });
trio(g36, { set: plz, cast: [lola, ...TODOS], ver: [soga, tito.g, ...gL], entrar() { bigotazo.visible = true; } }, [
  [{ pos: [L27.x + 0.4, 1.5, L27.z + 3.6], look: [L27.x + 0.2, 0.9, L27.z - 1.2], fov: 46 }, { pos: [L27.x + 0.38, 1.45, L27.z + 3.4], look: [L27.x + 0.2, 0.9, L27.z - 1.2], fov: 46 }],
  [{ pos: [L27.x - 0.7, 0.38, L27.z + 1.6], look: [L27.x, 0.65, L27.z], fov: 50 }, { pos: [L27.x - 0.65, 0.37, L27.z + 1.5], look: [L27.x, 0.66, L27.z], fov: 50 }],
  cara(L27, { d: 1.7, lado: 0.12, fov: 40, acerca: 0.22 }),
], (t, j) => { festejan(t, g36); put(lola, L27.x, L27.z, 0); lola.setFace(t > g36[2] + 0.35 ? 'risa' : 'grito'); lola.pose(saltoHuss(t, g36)); },
(t, j) => { sogaColgada(); globos(gL, t, j, g36, lola); const a = t * 1.3; tito.g.position.set(L27.x + 1.1 * cos(a), 1.9 + 0.1 * sin(t * 3), L27.z - 0.8 + 0.5 * sin(a)); tito.g.rotation.set(0, -a, 0); tito.anim(t, { vuela: 1 }); });

// zoom-punch + temblor del primer trío (sobre la cámara ya puesta; sin cortes) y push extra de 4 %/s en ese plano
E.alDibujar = q => { if (q < T1_PLANO || q >= F[3].start) return;
  const m = (1 + 0.04 * (q - T1_PLANO)) * (1 + punchHuss(q, g2)); camera.fov = fovMag(camera.fov, m); camera.updateProjectionMatrix();
  const o = temblor(q, g2); if (o) camera.translateX(o * 2 * 2.1 * Math.tan(camera.fov * PI / 360) * 9 / 16); camera.updateMatrixWorld(); };
E.iniciar();
