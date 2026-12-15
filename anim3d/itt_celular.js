// inthistown #2 — "En este pueblo todos miran el celular… menos yo." (ES y EN: la misma escena)
// Un plano por frase (los "huss huss huss" son tres mini-planos, uno por golpe de la soga contra el piso). Todo sale de los tiempos de la voz.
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
const cuaN = E.set(cuadra(scene, { cartel: lang === 'en' ? 'BAKERY' : 'PANADERÍA', noche: true }));
const can = E.set(cancha(scene, {}));
const bin = E.set(bingo(scene, {}));
const des = E.set(despacho(scene, { cartel: TX.alc }));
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
const cart = E.actor(makeBlocky(LOOKS.cartero));
const nen = [1, 2, 4].map(s => E.actor(makeBlocky(LOOKS.nene(s))));
const vec = [1, 2, 3, 5, 6, 8].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));

// ------------------------------------------------ utilería ------------------------------------------------
const H = nubes(scene, 90, 0xf6ecd8);
// sogas: la de Lola (rosa), la segunda de Lola (menta, sale de la mochila al final), una por vecino
const COLS = [0x3fa7d6, 0xffd23a, 0x6fc35a, 0xb96bff, 0xff8a1f, 0xe63946];
const sL = sogaDe(lola, { color: 0xff5a7a }); E.prop(sL.grupo);
const sL2 = sogaDe(lola, { color: 0x2ec4b6, mango: 0xff5a7a }); E.prop(sL2.grupo);
const sD = sogaDe(due, { color: 0xff5a7a }); E.prop(sD.grupo);
const sA = sogaDe(alc, { color: 0xb96bff, mango: 0xffc145 }); E.prop(sA.grupo);
const sAbu = sogaDe(abu, { color: 0xff8fb1, mango: 0xffffff }); E.prop(sAbu.grupo);
const sC = sogaDe(cart, { color: 0xffd23a, mango: 0x4f7fd9 }); E.prop(sC.grupo);
const sV = vec.map((c, i) => { const s = sogaDe(c, { color: COLS[i], mango: COLS[(i + 3) % 6] }); E.prop(s.grupo); return s; });
const sN0 = sogaDe(nen[0], { color: 0xffd23a, mango: 0x3fa7d6 }); E.prop(sN0.grupo);
const sK = sogaDe(nen[2], { color: 0xff5a7a, rad: 0.016, n: 56, lag: 0.22 }); E.prop(sK.grupo);   // soga larga de los chicos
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

// --- pila de celulares olvidados en el banco de la plaza (banco a (-3,92, -1,11), girado 2,12) ---
const BQ = { x: -3.92, z: -1.11, ry: 2.12 };
const pila = E.prop(G()); const pilaCels = [];
{ pila.position.set(BQ.x, 0, BQ.z); pila.rotation.y = BQ.ry;
  for (let i = 0; i < 11; i++) { const c = celular({ pantalla: [0x9fd8ff, 0x7dffd8, 0xffd0e6, 0xd8ccff, 0xfff1a8][i % 5], color: [0x2b2f3a, 0xf4f4f4, 0xff5a7a, 0x3a3f8f, 0x6fc35a][i % 5] });
    const x = -0.62 + (i % 6) * 0.25 + (i > 5 ? 0.11 : 0), z = -0.05 + (i > 5 ? 0.12 : -0.02) + 0.03 * sin(i * 3);
    c.position.set(x, 0.5 + (i > 5 ? 0.02 : 0.01), z); c.rotation.set(-PI / 2, 0, 0.6 * sin(i * 2.3)); c.scale.setScalar(1.5); pila.add(c); pilaCels.push([c, i, x, z]); }
  for (let i = 0; i < 4; i++) { const tx = textoMundo('!', { color: '#ff5a7a', alto: 0.16 }); tx.visible = false; pila.add(tx); pilaCels[i * 3] && (pilaCels[i * 3].tx = tx); } }
// --- soga enrollada que trae la alcaldesa ---
const rollo = E.prop(G()); { for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.1 - i * 0.008, 0.016, 8, 22), toy(0xb96bff)); m.position.set(0.01 * i, -0.02 * i, 0.012 * i); m.rotation.set(0.3, 0.2 * i, 0); m.castShadow = true; rollo.add(m); }
  for (const s of [-1, 1]) rollo.add(rbox(0.04, 0.11, 0.04, 0xffc145, { x: s * 0.06, y: -0.12, r: 0.015 })); }
// --- cargador en blíster (lo ofrece el dueño) ---
const carg = E.prop(G()); { carg.add(rbox(0.16, 0.24, 0.02, toy(0xffffff, { transparent: true, opacity: 0.85 }), { r: 0.01 }));
  const ca = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 16), toy(0x2b2f3a)); ca.position.set(0, -0.02, 0.015); carg.add(ca); carg.add(rbox(0.04, 0.06, 0.02, 0xffffff, { y: 0.06, z: 0.015 }));
  carg.add(rbox(0.12, 0.04, 0.005, 0xff5a7a, { y: 0.1, z: 0.012, shadow: false })); }
// --- estrellitas del golpe contra el poste, "huss" que vuela hacia el teléfono ---
const estrellas = E.prop(G()); const estP = []; for (let i = 0; i < 4; i++) { const m = rbox(0.07, 0.07, 0.03, glow(0xffd23a, 1.2), { r: 0.015, rz: PI / 4, shadow: false }); estrellas.add(m); estP.push(m); }
const hussV = E.prop(G()); const hussP = [0, 1, 2].map(() => { const m = textoMundo('huss', { alto: 0.32 }); hussV.add(m); return m; });
// --- palomas que saltan la soga con Lola ---
const palomas = E.prop(G()); const palP = [];
for (let i = 0; i < 4; i++) { const g = G(), cuerpo = G(); g.add(cuerpo); const c = [0x9aa3b5, 0x8e98ad, 0xb4bccb, 0x7d8799][i];
  cuerpo.add(rbox(0.13, 0.12, 0.2, c, { y: 0.12, r: 0.05 })); cuerpo.add(rbox(0.09, 0.045, 0.1, 0xdfe4ee, { y: 0.1, z: -0.13, r: 0.02, rx: 0.3 }));
  for (const s of [-1, 1]) { cuerpo.add(rbox(0.026, 0.085, 0.14, new THREE.Color(c).multiplyScalar(0.82).getHex(), { x: s * 0.075, y: 0.13, z: -0.02, r: 0.01 })); g.add(rbox(0.022, 0.06, 0.022, 0xff8a5a, { x: s * 0.035, y: 0.03, shadow: false })); }
  const hd = G(); hd.position.set(0, 0.19, 0.085); cuerpo.add(hd); hd.add(rbox(0.095, 0.1, 0.095, new THREE.Color(c).multiplyScalar(0.9).getHex(), { y: 0.04, r: 0.035 })); hd.add(rbox(0.035, 0.026, 0.05, 0xffb347, { y: 0.035, z: 0.065, r: 0.01 })); hd.add(rbox(0.085, 0.035, 0.085, 0x6fc3a8, { y: -0.015, r: 0.02 }));
  for (const s of [-1, 1]) hd.add(rbox(0.02, 0.026, 0.02, 0x1c1a20, { x: s * 0.045, y: 0.055, z: 0.026, shadow: false }));
  palomas.add(g); palP.push({ g, cuerpo, hd, i }); }
// --- sobres que se le escapan al cartero ---
const sobres = E.prop(G()); const sobresP = []; for (let i = 0; i < 5; i++) { const m = G(); m.add(rbox(0.2, 0.13, 0.008, 0xffffff, { r: 0.003 })); m.add(rbox(0.06, 0.05, 0.01, 0xe63946, { x: 0.05, y: 0.02, z: 0.002, shadow: false })); sobres.add(m); sobresP.push(m); }
const bolsaC = G(); { const D = cart.dims; bolsaC.position.set(D.torW * 0.42, D.tor * 0.2, 0.02); bolsaC.add(rbox(0.1, 0.26, 0.3, 0x8a5a3a, { r: 0.03 })); bolsaC.add(rbox(0.11, 0.08, 0.31, 0x6b4f3a, { y: 0.1, r: 0.02 })); for (let i = 0; i < 3; i++) bolsaC.add(rbox(0.02, 0.12, 0.18, 0xffffff, { x: 0.02, y: 0.15, z: -0.08 + i * 0.07, shadow: false })); cart.parts.torso.add(bolsaC); }
// --- hojas que vuelan en el despacho, cartones del bingo ---
const hojas = E.prop(G()); const hojasP = []; for (let i = 0; i < 7; i++) { const m = rbox(0.2, 0.26, 0.006, 0xffffff, { r: 0.003 }); hojas.add(m); hojasP.push(m); }
const cartones = E.prop(G()); const cartP = []; for (let i = 0; i < 6; i++) { const m = G(); m.add(rbox(0.24, 0.17, 0.006, 0xfff3c4, { r: 0.003 })); for (let j = 0; j < 4; j++) m.add(rbox(0.035, 0.035, 0.008, 0xe63946, { x: -0.08 + j * 0.055, y: 0.02 * (j % 2), z: 0.002, shadow: false })); cartones.add(m); cartP.push(m); }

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


// 0a · "En este pueblo todos miran el celular…"  (la calle: todos caminan mirando la pantalla)
const T_MENOS = E.palabras(0).slice(-2)[0].start - 0.03;   // el corte cae SOBRE "menos"/"except"
const CAM0 = [[vec[0], -1.2, 0.55, 0], [vec[1], -2.6, -0.1, 1], [vec[2], -3.9, 0.45, 2], [vec[3], -5.3, -0.05, 3], [vec[4], -6.6, 0.5, 4]];
plano({ t: 0, set: calleD, cast: CAM0.map(c => c[0]), ver: cels.slice(0, 5),
  on(t) { CAM0.forEach(([c, x0, z, i]) => { const v = 0.82 + 0.07 * i, x = x0 + v * t; put(c, x, z, PI / 2 + 0.05 * sin(i * 2)); c.setFace(i === 2 ? 'aburrida' : i === 4 ? 'feliz' : 'neutral');
    c.pose(conCel(c, t, i, { walk: x / c.stride(0.4), swing: 0.4 })); }); },
  post() { CAM0.forEach(([c, , , i]) => enManoCel(cels[i], c, 'R')); },
  zoom: 1, cam: [{ pos: [2.2, 1.7, 4.4], look: [-2.8, 0.85, 0.2], fov: 40 }, { pos: [2.4, 1.6, 4.0], look: [-1.8, 0.85, 0.2], fov: 40 }] });
sfx(0.05, 'tap', 0.4); for (let n = 0; n < 5; n++) sfx(0.2 + n * 0.45, 'step', 0.35);

// 0b · "…menos yo."  (Lola en la plaza, la soga en la mano, mira a cámara)
plano({ t: T_MENOS, set: plz, cast: [lola], ver: [tienda.group, sL.grupo],
  on(t, u) { put(lola, LZ.x, LZ.z, 0.08); lola.setFace(u > 0.45 ? 'guino' : 'picara'); lola.pose(lolaQuieta(t, { head: [0.04, -0.06, 0.16 * sm(u, -0.1, 0.25)], hips: [0, 0, 0.07], y: 0.025 * Math.abs(sin(u * 9)) * (u < 0.35 ? 1 : 0) })); },
  post() { sL.girar(0.4, { vel: 0 }); },
  cam: [{ pos: [LZ.x + 0.35, 0.92, LZ.z + 2.0], look: [LZ.x, 0.78, LZ.z], fov: 32 }, { pos: [LZ.x + 0.25, 0.88, LZ.z + 1.6], look: [LZ.x, 0.8, LZ.z], fov: 32 }] });
sfx(T_MENOS, 'whoosh', 0.45); sfx(T_MENOS + 0.1, 'pop', 0.5);

// 1 · "Huss. Huss. Huss."  (salta: la soga pega tres veces en el piso)
trioHuss(1, { set: plz, cast: [lola], ver: [tienda.group, sL.grupo] }, [
  [{ pos: [LZ.x + 0.3, 0.62, LZ.z + 2.6], look: [LZ.x, 0.62, LZ.z], fov: 38 }, { pos: [LZ.x + 0.25, 0.6, LZ.z + 2.3], look: [LZ.x, 0.62, LZ.z], fov: 38 }],
  [{ pos: [LZ.x - 2.5, 0.42, LZ.z + 0.9], look: [LZ.x, 0.82, LZ.z], fov: 42 }, { pos: [LZ.x - 2.3, 0.42, LZ.z + 0.75], look: [LZ.x, 0.84, LZ.z], fov: 42 }],
  [{ pos: [LZ.x - 1.5, 2.3, LZ.z + 1.9], look: [LZ.x, 0.5, LZ.z], fov: 38 }, { pos: [LZ.x - 1.3, 2.15, LZ.z + 1.7], look: [LZ.x, 0.5, LZ.z], fov: 38 }],
], (t, f) => { lola.setFace(aire(f) > 0.3 ? 'risa' : 'picara'); lolaSalta(t, f, { h: 0.15 }); }, (t, f) => sL.girar(f, { vel: 2.2 }),
{ pos: [LZ.x, 0.03, LZ.z + 0.05], vol: 0.55 });

// 2a · "Mientras ellos miran pantallas,"  (tres vecinos sentados en el banco, cada uno en su pantalla)
const T_YO = E.palabra(2, 'yo', 'i') - 0.06;
const banco = (c, xl, kk) => { const R = BQ.ry, x = BQ.x + cos(R) * xl, z = BQ.z - sin(R) * xl; put(c, x + sin(R) * 0.06, z + cos(R) * 0.06, R, 0.49 + c.dims.dep * 0.5 - c.dims.leg); };
const SENT = { legL: [-1.5, 0, 0.04], legR: [-1.5, 0, -0.04] };
plano({ t: F[2].start, set: plz, cast: [vec[1], vec[3], vec[5]], ver: [cels[1], cels[3], cels[5], tienda.group],
  on(t) { [[vec[1], -0.55, 0], [vec[3], 0.02, 1], [vec[5], 0.58, 2]].forEach(([c, xl, i]) => { banco(c, xl, i); c.setFace(i === 1 ? 'feliz' : 'aburrida');
    c.pose({ ...conCel(c, t, i * 2), ...SENT, lean: -0.05, ...(i === 0 ? { armL: [-0.2, 0, 0.2] } : {}) }); }); },
  post() { enManoCel(cels[1], vec[1], 'R'); enManoCel(cels[3], vec[3], 'R'); enManoCel(cels[5], vec[5], 'R'); iluminar([cels[1], cels[3], cels[5]]); },
  zoom: 1, cam: [{ pos: [BQ.x + 3.4 * sin(BQ.ry) + 0.3, 1.1, BQ.z + 3.4 * cos(BQ.ry) - 0.5], look: [BQ.x, 0.85, BQ.z], fov: 40 }, { pos: [BQ.x + 3.0 * sin(BQ.ry) + 0.25, 1.05, BQ.z + 3.0 * cos(BQ.ry) - 0.45], look: [BQ.x, 0.87, BQ.z], fov: 40 }] });
sfx(F[2].start, 'whoosh', 0.35); sfx(F[2].start + 0.3, 'tap', 0.3); sfx(F[2].start + 0.7, 'tap', 0.3);

// 2b · "yo salto la soga."
plano({ t: T_YO, set: plz, cast: [lola], ver: [tienda.group, sL.grupo],
  on(t) { lola.setFace('feliz'); lolaSalta(t, faseRitmo(t, 2.1), { h: 0.14 }); }, post(t) { sL.girar(faseRitmo(t, 2.1), { vel: 2.1 }); },
  zoom: 1, cam: [{ pos: [LZ.x - 1.3, 1.0, LZ.z + 2.6], look: [LZ.x, 0.66, LZ.z], fov: 40 }, { pos: [LZ.x - 1.0, 0.95, LZ.z + 2.25], look: [LZ.x, 0.66, LZ.z], fov: 40 }] });
sfxSaltos(T_YO, F[3].start, 2.1);

// 3 · "Todo el día, en la plaza."  (grúa alta: la plaza entera, ella saltando, la gente pasa mirando el teléfono)
const PASAN = [[vec[0], -6.2, -0.4, 0], [vec[2], -0.4, 0.7, 2], [vec[4], -5.4, -2.4, 4]];
plano({ t: F[3].start, set: plz, cast: [lola, ...PASAN.map(p => p[0])], ver: [tienda.group, sL.grupo, cels[0], cels[2], cels[4]],
  on(t) { lola.setFace('feliz'); lolaSalta(t, faseRitmo(t, 2.1), { h: 0.14 });
    PASAN.forEach(([c, x0, z, i], j) => { const dir = j === 1 ? -1 : 1, x = x0 + dir * 0.8 * (t - F[3].start); put(c, x, z, dir * PI / 2); c.setFace('neutral'); c.pose(conCel(c, t, i, { walk: (x0 + 0.8 * (t - F[3].start)) / c.stride(0.4), swing: 0.4 })); }); },
  post(t) { sL.girar(faseRitmo(t, 2.1), { vel: 2.1 }); PASAN.forEach(([c, , , i]) => enManoCel(cels[i], c, 'R')); },
  zoom: 1, cam: [{ pos: [LZ.x + 2.0, 1.9, LZ.z + 3.9], look: [LZ.x - 0.3, 0.65, LZ.z - 1.6], fov: 44 }, { pos: [LZ.x + 1.6, 1.7, LZ.z + 3.4], look: [LZ.x - 0.3, 0.65, LZ.z - 1.6], fov: 44 }] });
sfx(F[3].start, 'whoosh', 0.35); sfxSaltos(F[3].start, F[4].start, 2.1, 0, 0.18);

// 4 · "Acá nadie levanta la vista."  (travelling por tres caras iluminadas por la pantalla)
const FILA = [[vec[2], -0.9, 2], [vec[0], 0.0, 0], [vec[5], 0.95, 5]];
plano({ t: F[4].start, set: calleD, cast: FILA.map(f => f[0]), ver: [cels[0], cels[2], cels[5], luzCel],
  on(t) { FILA.forEach(([c, x, i], j) => { put(c, x, 0.1 + 0.15 * (j % 2), 0.1 * (1 - j)); c.setFace(j === 1 ? 'aburrida' : 'neutral'); c.pose(conCel(c, t, i * 3, { extra: { head: [0.55 + 0.03 * sin(t * 2 + j), 0.04 * sin(t + j), 0] } })); }); },
  post() { FILA.forEach(([c, , i]) => enManoCel(cels[i], c, 'R')); iluminar(FILA.map(f => cels[f[2]])); },
  zoom: 1, cam: [{ pos: [-1.5, 1.0, 3.1], look: [-0.6, 1.05, 0.1], fov: 36 }, { pos: [0.1, 1.0, 3.1], look: [0.8, 1.05, 0.1], fov: 36 }] });
sfx(F[4].start, 'whoosh', 0.3); sfx(F[4].start + 0.4, 'tap', 0.25); sfx(F[4].start + 0.8, 'tap', 0.25);

// 5a · "Se chocan con postes."  (calle: uno camina mirando el teléfono y se da contra la farola)
const T_Y = E.palabra(5, 'y', 'and') - 0.05, POSTE = 4.6, T_BONK = lerp(F[5].start, T_Y, 0.55);
plano({ t: F[5].start, set: calleD, cast: [vec[3]], ver: [cels[3], estrellas],
  on(t) { const c = vec[3], s = t - T_BONK, xs = POSTE - 0.065 - c.dims.dep * 0.5 - 0.05, v = 1.0;
    const x = s < 0 ? xs + v * s : xs - 0.22 * EASE.out(lin(s, 0, 0.35)); put(c, x, 0.95, PI / 2);
    c.setFace(s < 0 ? 'neutral' : 'sorprendida');
    c.pose(s < 0 ? conCel(c, t, 3, { walk: x / c.stride(0.4), swing: 0.4 }) : { ...ANIM.idle(t), armR: [-0.5, 0, -0.5], armL: [-0.3, 0, 0.6], head: [-0.25 + 0.1 * sin(s * 30) * Math.exp(-6 * s), 0, 0.12 * sin(s * 14)], lean: -0.25 * Math.exp(-4 * s), y: 0.03 * bell(s, 0, 0.25) });
    estP.forEach((m, i) => { m.visible = s > 0 && s < 1.5; const a = t * 5 + i * PI / 2; m.position.set(x + 0.05 + 0.2 * cos(a), 1.5 + 0.04 * sin(a * 2), 0.95 + 0.2 * sin(a)); m.rotation.z = t * 6; }); },
  post(t) { if (t < T_BONK) enManoCel(cels[3], vec[3], 'R'); else { const s = t - T_BONK; cels[3].position.set(POSTE - 0.45 - 0.3 * s, Math.max(0.03, 0.9 + 1.6 * s - 4.9 * s * s), 1.15 + 0.4 * s); cels[3].rotation.set(s * 12, s * 7, 0); } },
  zoom: 1, cam: [{ pos: [POSTE + 0.05, 1.05, 3.9], look: [POSTE - 0.3, 1.0, 0.95], fov: 40 }, { pos: [POSTE + 0.0, 1.05, 3.6], look: [POSTE - 0.3, 1.02, 0.95], fov: 40 }], golpes: [[T_BONK, 0.03]] });
sfx(T_BONK, 'clang', 0.7); sfx(T_BONK + 0.02, 'boom', 0.3); sfx(T_BONK + 0.3, 'pop', 0.4);

// 5b · "Y entre ellos."  (dos se chocan de frente)
const T_CH = T_Y + 0.35;
plano({ t: T_Y, set: calleD, cast: [vec[1], vec[4]], ver: [cels[1], cels[4], estrellas],
  on(t) { const s = t - T_CH; [[vec[1], -1, 1], [vec[4], 1, 4]].forEach(([c, d, i]) => { const xs = -0.5 + d * (c.dims.dep * 0.5 + 0.02), x = s < 0 ? xs + d * (-0.9 * s) : xs + d * 0.3 * EASE.out(lin(s, 0, 0.3));
      put(c, x, 0.15, d < 0 ? PI / 2 : -PI / 2); c.setFace(s < 0 ? 'neutral' : 'sorprendida');
      c.pose(s < 0 ? conCel(c, t, i, { walk: Math.abs(x) / c.stride(0.4), swing: 0.4 }) : { ...ANIM.idle(t, i), armR: [-0.4, 0, -0.6], armL: [-0.4, 0, 0.6], head: [-0.2, 0, d * 0.1 * Math.exp(-3 * s)], lean: -0.3 * Math.exp(-4 * s), y: 0.05 * bell(s, 0, 0.3) }); });
    estP.forEach((m, i) => { m.visible = s > 0.05; const a = t * 5 + i * PI / 2; m.position.set(-0.5 + 0.25 * cos(a), 1.55, 0.15 + 0.25 * sin(a)); m.rotation.z = t * 6; }); },
  post(t) { const s = t - T_CH; [[vec[1], cels[1], -1], [vec[4], cels[4], 1]].forEach(([c, cel, d]) => { if (s < 0) enManoCel(cel, c, 'R'); else { cel.position.set(-0.5 + d * 0.15 * s, Math.max(0.03, 1.05 + 1.8 * s - 4.9 * s * s), 0.4 + 0.3 * s * (d + 2)); cel.rotation.set(s * 10 * d, s * 8, 0); } }); },
  zoom: 1, cam: [{ pos: [-0.5, 1.25, 3.8], look: [-0.5, 0.95, 0.15], fov: 40 }, { pos: [-0.47, 1.22, 3.45], look: [-0.5, 0.97, 0.15], fov: 40 }], golpes: [[T_CH, 0.03]] });
sfx(T_CH, 'thud', 0.8); sfx(T_CH + 0.05, 'pop', 0.5);

// 6 · "El de la tienda de celulares manda acá."  (el dueño en la puerta, la fila entra mirando el teléfono; contrapicado)
const PD = tw(TA.puerta);
const FILAT = [[vec[0], 0.5, 1.2, 0], [vec[2], 0.9, 2.1, 2], [vec[5], 0.6, 3.0, 5]];
plano({ t: F[6].start, set: plz, cast: [due, ...FILAT.map(f => f[0])], ver: [tienda.group, cels[0], cels[2], cels[5]],
  on(t, u) { put(due, PD.x - 0.55, PD.z + 0.25, 0.25); due.setFace('picara'); due.pose({ ...ANIM.hipHands(t), head: [-0.12, 0.15 * sin(t * 0.8), 0.05], torso: [-0.1, 0.05 * sin(t), 0], y: 0.02 * Math.abs(sin(t * 3)) });
    FILAT.forEach(([c, dx, dz, i], j) => { const x = PD.x + dx, z = PD.z + dz - 0.25 * u; put(c, x, z, PI + 0.1); c.setFace('neutral'); c.pose(conCel(c, t, i, { walk: (dz - 0.25 * u) / c.stride(0.3), swing: 0.3 })); }); },
  post() { FILAT.forEach(([c, , , i]) => enManoCel(cels[i], c, 'R')); },
  zoom: 1, cam: [{ pos: [PD.x - 2.5, 0.4, PD.z + 2.7], look: [PD.x - 0.2, 1.45, PD.z - 0.2], fov: 44 }, { pos: [PD.x - 2.2, 0.5, PD.z + 2.4], look: [PD.x - 0.2, 1.5, PD.z - 0.2], fov: 44 }] });
sfx(F[6].start, 'whoosh', 0.4); sfx(F[6].start + 0.15, 'riser', 0.3);

// 7 · "Y su vidriera da a mi plaza."  (desde adentro, entre los celulares de la vidriera, hasta Lola saltando enfrente)
plano({ t: F[7].start, set: plz, cast: [lola], ver: [tienda.group, sL.grupo],
  on(t) { lola.setFace('feliz'); lolaSalta(t, faseRitmo(t, 2.1), { h: 0.14 }); }, post(t) { sL.girar(faseRitmo(t, 2.1), { vel: 2.1 }); },
  cam: (t, u, kk) => ({ pos: [T0.x - 1.2, 1.55, T0.z - 1.5 + 0.3 * kk], look: [lerp(T0.x - 1.3, LZ.x, sm(kk, 0, 0.55)), lerp(1.0, 0.6, kk), lerp(T0.z - 0.3, LZ.z, sm(kk, 0, 0.55))], fov: lerp(46, 10, sm(kk, 0.2, 1)) }), zoom: 1 });
sfx(F[7].start, 'whoosh', 0.35); sfx(F[7].start + 0.6, 'riser', 0.25);

// 8 · "Un día, mi soga le cortó una llamada."  (adentro: videollamada; por la puerta se ve a Lola; el "huss" entra y corta)
const T_CORTE = E.palabra(8, 'cort', 'ruin') + 0.15, PDU = tw(TA.duenio);
plano({ t: F[8].start, set: plz, cast: [due, lola], ver: [tienda.group, sL.grupo, celD, hussV],
  entrar() { pantallaD('llamada'); },
  on(t) { const s = t - T_CORTE; put(due, PDU.x - 0.15, PDU.z + 0.05, 0); due.setFace(s < 0 ? 'feliz' : 'sorprendida');
    due.pose({ ...ANIM.idle(t), armR: [-1.75, 0, 0.12], armL: [-0.15, 0, 0.1], head: [0.12, 0, 0], ...(s < 0 ? { hablar: 1 } : { y: 0.03 * bell(s, 0, 0.3), mouth: 'o' }) });
    lola.setFace('feliz'); lolaSalta(t, faseRitmo(t, 2.1), { h: 0.14 });
    hussP.forEach((m, i) => { const q = lin(t, T_CORTE - 0.9 + i * 0.12, T_CORTE + i * 0.04); m.visible = q > 0 && q < 1; if (!m.visible) return;
      const a = V(LZ.x, 1.3, LZ.z - 0.3), b = V(PDU.x - 0.3, 1.5, PDU.z + 0.6); m.position.lerpVectors(a, b, q); m.position.y += 0.3 * sin(PI * q) + 0.1 * i; m.scale.setScalar(0.7 + 0.2 * q); m.quaternion.copy(camera.quaternion); }); },
  post(t) { sL.girar(faseRitmo(t, 2.1), { vel: 2.1 }); pantallaD(t < T_CORTE ? 'llamada' : 'rota'); enManoCel(celD, due, 'R', { adelante: 0.02, sube: 0.06 }); celD.position.x += 0.004 * sin(t * 50) * (t > T_CORTE ? 1 : 0); },
  zoom: 1, cam: [{ pos: [PDU.x - 0.78, 1.62, PDU.z - 0.32], look: [PDU.x - 0.45, 1.0, PDU.z + 0.95], fov: 44 }, { pos: [PDU.x - 0.76, 1.6, PDU.z - 0.25], look: [PDU.x - 0.45, 1.0, PDU.z + 0.95], fov: 44 }], golpes: [[T_CORTE, 0.02]] });
sfx(F[8].start + 0.2, 'tap', 0.35); sfx(T_CORTE - 0.5, 'whoosh', 0.4); sfx(T_CORTE, 'pop', 0.7); sfx(T_CORTE + 0.03, 'hiss', 0.4);

// 9 · "Salió a gritarme."  (sale por la puerta a los gritos, señalando)
plano({ t: F[9].start, set: plz, cast: [due], ver: [tienda.group],
  on(t, u) { const w = ANIM.walkStop(due, t, F[9].start - 0.3, 1.6, { vel: 1.7, swing: 0.6, freno: 0.3 }); put(due, PD.x, PD.z - 0.6 + w.dist, 0); due.setFace('grito');
    due.pose(w.done ? { ...ANIM.brake(t, F[9].start - 0.3 + w.T), armR: [-1.6 + 0.12 * sin(t * 18), 0, 0.05], armL: [0.3, 0, 0.5], head: [-0.15, 0, 0.06 * sin(t * 9)], hablar: 1, torso: [0.05 * sin(t * 18), 0, 0] } : { ...w.pose, armR: [-1.6 + 0.12 * sin(t * 18), 0, 0.05], head: [-0.1, 0, 0], hablar: 1 }); },
  zoom: 1, cam: [{ pos: [PD.x + 0.4, 0.95, PD.z + 3.2], look: [PD.x, 1.15, PD.z], fov: 40 }, { pos: [PD.x + 0.35, 0.95, PD.z + 2.8], look: [PD.x, 1.15, PD.z + 0.3], fov: 40 }], golpes: [[F[9].start + 0.15, 0.02]] });
sfx(F[9].start, 'boom', 0.35); sfx(F[9].start + 0.1, 'step', 0.6); sfx(F[9].start + 0.45, 'step', 0.6);

// 10 · "Así que salté más rápido."  (cara de enojo, la soga se acelera; el dueño grita atrás)
const DG = { x: LZ.x - 1.7, z: LZ.z - 2.5 };
plano({ t: F[10].start, set: plz, cast: [lola, due], ver: [tienda.group, sL.grupo],
  on(t, u, kk) { lola.setFace(kk < 0.4 ? 'enojada' : 'picara');
    const f = F[10].start * 1.8 + 1.8 * u + 0.8 * u * u; this._ff = f; lolaSalta(t, f, { h: 0.16, extra: { head: [0.12, 0, 0.1 * sin(t * 3)] } });
    put(due, DG.x, DG.z, hacia(DG, LZ)); due.setFace('grito'); due.pose({ armR: [-1.6 + 0.12 * sin(t * 18), 0, 0.05], armL: [0.3, 0, 0.5], head: [-0.1, 0, 0.06 * sin(t * 9)], hablar: 1, y: 0.03 * Math.abs(sin(t * 8)) }); },
  post(t, u) { sL.girar(this._ff, { vel: 1.8 + 1.6 * u }); },
  zoom: 1, cam: [{ pos: [LZ.x + 0.7, 0.85, LZ.z + 2.3], look: [LZ.x - 0.3, 0.8, LZ.z - 0.6], fov: 44 }, { pos: [LZ.x + 0.62, 0.82, LZ.z + 1.95], look: [LZ.x - 0.3, 0.82, LZ.z - 0.6], fov: 44 }] });
sfx(F[10].start + 0.1, 'riser', 0.45); sfxSaltos(F[10].start, F[11].start - 0.2, 2.6, 0, 0.3);

// 11 · "Huss. Huss. Huss."  (más rápido: polvo, el pelo del dueño se vuela, la estela de la soga)
trioHuss(11, { set: plz, cast: [lola, due], ver: [tienda.group, sL.grupo] }, [
  [{ pos: [LZ.x + 0.3, 0.3, LZ.z + 2.0], look: [LZ.x, 0.7, LZ.z], fov: 42 }, { pos: [LZ.x + 0.25, 0.32, LZ.z + 1.75], look: [LZ.x, 0.72, LZ.z], fov: 42 }],
  [{ pos: [DG.x + 0.15, 1.35, DG.z + 1.35], look: [DG.x, 1.12, DG.z], fov: 36 }, { pos: [DG.x + 0.13, 1.33, DG.z + 1.2], look: [DG.x, 1.12, DG.z], fov: 36 }],
  [{ pos: [LZ.x - 2.4, 1.5, LZ.z + 2.6], look: [LZ.x + 0.2, 0.75, LZ.z - 1.0], fov: 40 }, { pos: [LZ.x - 2.1, 1.4, LZ.z + 2.3], look: [LZ.x + 0.2, 0.75, LZ.z - 1.0], fov: 40 }],
], (t, f, j) => { lola.setFace(aire(f) > 0.3 ? 'grito' : 'enojada'); lolaSalta(t, f, { h: 0.18, fuerza: 1.2 });
  put(due, DG.x, DG.z, hacia(DG, LZ)); const vi = Math.max(0, sin(t * 7)); due.setFace(j === 0 ? 'grito' : 'sorprendida');
  due.pose({ armL: [-0.5, 0, 1.0 + 0.2 * vi], armR: [-0.5, 0, -1.0 - 0.2 * vi], head: [-0.25, 0.1 * sin(t * 13), 0.1 * sin(t * 11)], lean: -0.18, torso: [-0.1, 0, 0.04 * sin(t * 15)], y: 0.01 * sin(t * 30) }); },
(t, f) => sL.girar(f, { vel: 3.4 }), { amp: 0.06, pos: [LZ.x, 0.03, LZ.z + 0.05], vol: 0.8, vel: 3.2, pufN: 9 });
for (const g of husses(11)) sfx(g, 'boom', 0.25);

// 12 · "La alcaldesa se quedó sin batería."  (camina mirando el teléfono: 1 %… negro)
const AZ = { x: -2.7, z: -0.5 }, T_BAT = E.palabra(12, 'bat', 'died', 'die') + 0.1;
plano({ t: F[12].start, set: plz, cast: [alc], ver: [tienda.group, celA, luzCel],
  entrar() { pantallaA(0.05); },
  on(t, u) { const s = t - T_BAT, x = AZ.x, z = AZ.z - 0.6 * (1 - Math.min(1, u / Math.max(0.01, T_BAT - F[12].start))); put(alc, x, z, hacia(AZ, LZ));
    alc.setFace(s < 0 ? 'neutral' : 'sorprendida'); alc.pose(s < 0 ? conCel(alc, t, 1, { walk: z / alc.stride(0.35), swing: 0.35 }) : conCel(alc, t, 1, { extra: { y: 0.02 * bell(s, 0, 0.25) } })); },
  post(t) { const s = t - T_BAT; pantallaA(s < 0 ? 0.05 : -1); enManoCel(celA, alc, 'R'); iluminar(s < 0 ? [celA] : [], 0.35); },   // v4: con 1,2 la luz blanqueaba la cara de la alcaldesa
  zoom: 1, cam: (t, u, kk) => { const z = AZ.z - 0.6 * (1 - Math.min(1, u / Math.max(0.01, T_BAT - F[12].start))); return { pos: [AZ.x + 0.6, 0.95, z + 1.6], look: [AZ.x - 0.2, 0.95, z + 0.25], fov: lerp(44, 40, kk) }; } });
sfx(F[12].start + 0.2, 'tap', 0.4); sfx(T_BAT, 'pop', 0.5); sfx(T_BAT + 0.05, 'hiss', 0.25);

// 13 · "Levantó la vista por primera vez."  (de frente: la cabeza sube despacio, parpadea, la luz le pega en la cara)
plano({ t: F[13].start, set: plz, cast: [alc], ver: [tienda.group, celA],
  entrar() { pantallaA(-1); },
  on(t, u, kk) { put(alc, AZ.x, AZ.z, hacia(AZ, LZ)); const a = sm(kk, 0.05, 0.75); alc.setFace(kk < 0.5 ? 'neutral' : kk < 0.8 ? 'sorprendida' : 'sorprendida');
    alc.pose({ ...ANIM.idle(t, 1), armR: [-1.3 + 0.6 * a, 0, 0.24 - 0.1 * a], head: [0.5 - 0.62 * a, 0, 0.04 * sin(t * 2)], torso: [0.06 - 0.1 * a, 0, 0], eyes: kk > 0.75 ? [0, 0.4] : null, y: 0.01 * a }); },
  post() { enManoCel(celA, alc, 'R'); },
  zoom: 1, cam: (t, u, kk) => { const yaw = hacia(AZ, LZ), fx = sin(yaw), fz = cos(yaw); return { pos: [AZ.x + fx * 1.05 + fz * 0.1, 0.95 - 0.05 * kk, AZ.z + fz * 1.05 - fx * 0.1], look: [AZ.x, 1.2, AZ.z], fov: 38 }; } });   // v4: sombrero entero
sfx(F[13].start + 0.2, 'riser', 0.3);

// 14 · "Y se quedó mirándome."  (sobre su hombro: Lola saltando delante; boca abierta)
plano({ t: F[14].start, set: plz, cast: [alc, lola], ver: [tienda.group, celA, sL.grupo],
  on(t, u, kk) { put(alc, AZ.x, AZ.z, hacia(AZ, LZ)); alc.setFace('sorprendida'); alc.pose({ ...ANIM.idle(t, 1), armR: [-0.4 - 0.2 * sm(kk, 0.5, 0.9), 0, 0.1], head: [-0.12, 0.05 * sin(t * 4) * bell(kk, 0, 1), 0], mouth: 'o', lean: -0.04 });
    lola.setFace('picara'); lolaSalta(t, faseRitmo(t, 2.0), { h: 0.14, yaw: PI + hacia(LZ, AZ) - PI }); },
  post(t) { sL.girar(faseRitmo(t, 2.0), { vel: 2.0 }); pantallaA(-1); enManoCel(celA, alc, 'R'); },
  zoom: 1, cam: [{ pos: [AZ.x + 0.9, 1.45, AZ.z - 0.6], look: [LZ.x, 0.7, LZ.z], fov: 40 }, { pos: [AZ.x + 0.85, 1.43, AZ.z - 0.5], look: [LZ.x, 0.72, LZ.z], fov: 38 }] });
sfxSaltos(F[14].start, F[15].start, 2.0, 0, 0.25);

// 15 · "Al otro día, trajo una soga."  (llega con su soga enrollada en alto; Lola la mira de reojo)
const AL2 = { x: LZ.x + 1.25, z: LZ.z + 0.15 };
plano({ t: F[15].start, set: plz, cast: [alc, lola], ver: [tienda.group, sL.grupo, rollo],
  on(t, u) { const w = ANIM.walkStop(alc, t, F[15].start - 0.45, 1.0, { vel: 1.4, swing: 0.5, freno: 0.35 }); put(alc, AL2.x + 1.0 - w.dist, AL2.z, -PI / 2 + 0.6 * sm(u, 0.3, 0.7)); alc.setFace('feliz');
    alc.pose(w.done ? { ...ANIM.idle(t), ...ANIM.brake(t, F[15].start - 0.45 + w.T), armR: [-0.2, 0, -2.6 + 0.1 * sin(t * 5)], head: [-0.1, 0, -0.08] } : { ...w.pose, armR: [-0.2, 0, -2.6 + 0.1 * sin(t * 5)] });
    put(lola, LZ.x, LZ.z, 0.5); lola.setFace(u > 0.6 ? 'picara' : 'sorprendida'); lola.pose(lolaQuieta(t, { head: [0, 0.55 * sm(u, 0.1, 0.5), 0.06], eyes: [0.8, 0.2] })); },
  post() { sL.girar(0.4, { vel: 0 }); const h = alc.hand('R'); rollo.position.set(h.x, h.y + 0.08, h.z); rollo.quaternion.copy(camera.quaternion); },
  zoom: 1, cam: [{ pos: [LZ.x + 0.65, 0.95, LZ.z + 3.3], look: [LZ.x + 0.65, 0.85, LZ.z], fov: 40 }, { pos: [LZ.x + 0.65, 0.92, LZ.z + 2.9], look: [LZ.x + 0.65, 0.87, LZ.z], fov: 40 }] });
sfx(F[15].start, 'whoosh', 0.35); sfx(F[15].start + 0.5, 'pop', 0.5);

// 16 · "Esa noche, saltó toda la cuadra."  (en la vereda, uno al lado del otro, cada uno con su soga y a su ritmo)
const CU = [[vec[0], sV[0], -4.8, 2.0, 0.1], [vec[1], sV[1], -3.5, 2.25, 0.45], [lola, sL, -2.2, 2.1, 0.0], [alc, sA, -0.9, 2.15, 0.7]];
const cuadraS = saltan(CU.map(([c, s, x, v, ph]) => [c, s, x, 0.15, 0, v, ph, { h: 0.14, cara: (t, f) => aire(f) > 0.3 ? 'risa' : 'feliz' }]));
plano({ t: F[16].start, set: cuaN, cast: CU.map(c => c[0]), ver: CU.map(c => c[1].grupo),
  on: cuadraS.on, post: cuadraS.post,
  zoom: 1, cam: [{ pos: [1.2, 1.8, 4.3], look: [-2.8, 0.7, 0.1], fov: 42 }, { pos: [0.8, 1.65, 3.9], look: [-3.0, 0.7, 0.1], fov: 42 }] });
sfx(F[16].start, 'whoosh', 0.4); CU.forEach(([, , , v, ph]) => sfxSaltos(F[16].start, F[17].start - 0.3, v, ph, 0.16));

// 17 · "Huss. Huss. Huss."  (tres de la cuadra, uno por golpe)
{ const quien = [CU[3], CU[1], CU[2]];
  trioHuss(17, { set: cuaN, porGolpe: j => ({ cast: [quien[j][0]], ver: [quien[j][1].grupo] }) },
    quien.map(([c, s, x], j) => { const sd = j === 1 ? -1 : 1, Hc = c.dims.leg + c.dims.tor + c.dims.hH; return [{ pos: [x + sd * 1.0, Hc * 0.75, 2.6], look: [x, Hc * 0.6, 0.15], fov: 44 }, { pos: [x + sd * 0.88, Hc * 0.73, 2.35], look: [x, Hc * 0.6, 0.15], fov: 44 }]; }),
    (t, f, j) => { const [c, , x] = quien[j]; put(c, x, 0.15, 0); c.setFace(aire(f) > 0.3 ? 'risa' : 'picara'); c.pose(poseSaltar(c, f, t, { h: 0.17, fuerza: 1.15 })); },
    (t, f, j) => quien[j][1].girar(f, { vel: 2.4 }),
    { amp: 0.045, pos: j => [quien[j][2], 0.03, 0.2], vol: 0.7 }); }

// 18 · "Los celulares quedaron en los bancos."  (el banco lleno de teléfonos que vibran solos; atrás, piernas que saltan)
const ATR = [[vec[2], sV[2], -5.6, 0.6, 2.2, 0.2], [vec[4], sV[4], -4.6, 1.6, 2.0, 0.6]];
const atrS = saltan(ATR.map(([c, s, x, z, v, ph]) => [c, s, x, z, hacia({ x, z }, BQ), v, ph, { h: 0.14, cara: 'risa' }]));
plano({ t: F[18].start, set: plz, cast: ATR.map(a => a[0]), ver: [pila, tienda.group, ...ATR.map(a => a[1].grupo)],
  on(t) { atrS.on(t); pilaCels.forEach(([c, i, x, z]) => { const z0 = sin(t * 23 + i) * (sin(t * 1.7 + i * 2) > 0.55 ? 0.006 : 0); c.position.x = x + z0; if (c.tx) { const on = sin(t * 2.1 + i) > 0.3; c.tx.visible = on; c.tx.position.set(x, 0.62 + 0.04 * sin(t * 6 + i), z); c.tx.quaternion.copy(camera.quaternion); c.tx.scale.setScalar(on ? 1 : 0.001); } }); },
  post: atrS.post,
  zoom: 1, cam: (t, u, kk) => { const R = BQ.ry, fx = sin(R), fz = cos(R), lx = cos(R), lz = -sin(R); const d = lerp(1.05, 0.85, kk), side = lerp(-0.45, -0.25, kk);
    return { pos: [BQ.x + fx * d + lx * side, 0.95, BQ.z + fz * d + lz * side], look: [BQ.x - fx * 0.05 + lx * 0.05, 0.52, BQ.z - fz * 0.05 + lz * 0.05], fov: 40 }; } });
sfx(F[18].start, 'whoosh', 0.35); for (let n = 0; n < 4; n++) sfx(F[18].start + 0.2 + n * 0.32, 'tap', 0.3);

// 19 · "Para el viernes, nadie miraba la pantalla."  (la plaza entera saltando; la tienda atrás)
const PZ = [[lola, sL, LZ.x, LZ.z, 2.1, 0], [vec[0], sV[0], -5.4, 0.6, 2.0, 0.3], [vec[1], sV[1], -1.6, 0.9, 2.3, 0.6], [abu, sAbu, -4.9, -2.6, 1.9, 0.15], [vec[2], sV[2], -1.6, -1.2, 2.2, 0.8], [vec[3], sV[3], -6.3, 3.0, 2.0, 0.45], [nen[0], sN0, -2.0, 3.6, 2.5, 0.7]];
const pzS = saltan(PZ.map(([c, s, x, z, v, ph]) => [c, s, x, z, hacia({ x, z }, { x: -1, z: 9 }) * 0.5, v, ph, { h: 0.14, cara: (t, f) => aire(f) > 0.3 ? 'risa' : 'feliz' }]));
plano({ t: F[19].start, set: plz, cast: PZ.map(p => p[0]), ver: [tienda.group, ...PZ.map(p => p[1].grupo)],
  on: pzS.on, post: pzS.post,
  zoom: 1, cam: [{ pos: [-0.6, 3.6, 8.6], look: [-3.6, 0.6, -1.0], fov: 44 }, { pos: [-1.0, 3.1, 7.6], look: [-3.6, 0.6, -1.2], fov: 44 }] });
sfx(F[19].start, 'whoosh', 0.45); sfx(F[19].start + 0.1, 'riser', 0.25); PZ.slice(0, 3).forEach(([, , , , v, ph]) => sfxSaltos(F[19].start, F[20].start, v, ph, 0.14));

// 20 · "Mi abuela saltaba en el bingo."  (entre las mesas; los cartones vuelan, los vecinos no lo pueden creer)
const ABU = { x: 1.55, z: 0.2 }, BV = bin.anchors.vecinos;
plano({ t: F[20].start, set: bin, cast: [abu, vec[4], vec[5]], ver: [sAbu.grupo, cartones],
  on(t, u) { const f = faseRitmo(t, 2.0); put(abu, ABU.x, ABU.z, -0.35); abu.setFace(aire(f) > 0.3 ? 'risa' : 'feliz'); abu.pose(poseSaltar(abu, f, t, { h: 0.12 })); this._f = f;
    [[vec[4], BV[0]], [vec[5], BV[2]]].forEach(([c, a], i) => { put(c, a.x, a.z, hacia(a, ABU)); c.setFace('sorprendida'); c.pose({ ...ANIM.idle(t, i * 3), armL: [-0.3, 0, 0.9], armR: [-0.3, 0, -0.9], head: [-0.05, 0, 0.08 * sin(t * 3 + i)], mouth: 'o' }); });
    cartP.forEach((m, i) => { const s = ((u * 0.9 + i / 6) % 1 + 1) % 1; m.position.set(ABU.x - 0.6 + i * 0.22, 0.8 + 1.0 * sin(PI * s), ABU.z + 0.3 + 0.4 * cos(i * 2) * s); m.rotation.set(s * 6 + i, s * 4, i); }); },
  post() { sAbu.girar(this._f, { vel: 2.0 }); },
  zoom: 1, cam: [{ pos: [ABU.x - 1.2, 1.0, ABU.z + 2.6], look: [ABU.x - 0.2, 0.7, ABU.z], fov: 42 }, { pos: [ABU.x - 1.0, 0.98, ABU.z + 2.3], look: [ABU.x - 0.2, 0.72, ABU.z], fov: 42 }] });
sfx(F[20].start, 'whoosh', 0.35); sfxSaltos(F[20].start, F[21].start, 2.0, 0, 0.3);

// 21 · "El cartero, entre carta y carta."  (salta con la bolsa al hombro; las cartas se escapan en cada salto)
const CX = { x: 0.6, z: 0.25 };
plano({ t: F[21].start, set: calleD, cast: [cart], ver: [sC.grupo, sobres],
  on(t, u) { const f = faseRitmo(t, 2.2), x = CX.x + 0.35 * u; this._f = f; put(cart, x, CX.z, 0.25); cart.setFace(aire(f) > 0.3 ? 'risa' : 'feliz'); cart.pose(poseSaltar(cart, f, t, { h: 0.13 }));
    sobresP.forEach((m, i) => { const s = ((u * 1.1 + i * 0.21) % 1); m.position.set(x + 0.35 + 0.3 * s, 0.9 + 0.9 * sin(PI * s * 0.8), CX.z - 0.1 + 0.3 * sin(i * 2 + s * 4)); m.rotation.set(s * 7 + i, s * 5, s * 3); m.visible = s > 0.04; }); },
  post() { sC.girar(this._f, { vel: 2.2 }); },
  zoom: 1, cam: [{ pos: [CX.x + 1.5, 1.05, CX.z + 2.7], look: [CX.x + 0.2, 0.75, CX.z], fov: 40 }, { pos: [CX.x + 1.4, 1.0, CX.z + 2.35], look: [CX.x + 0.35, 0.76, CX.z], fov: 40 }] });
sfx(F[21].start, 'whoosh', 0.35); sfxSaltos(F[21].start, F[22].start, 2.2, 0, 0.3);

// 22 · "Los chicos, en plena cancha."  (dos dan vuelta una soga larga, el tercero salta en el medio)
const CZ = can.anchors.centro ? can.anchors.centro.z : 0;
plano({ t: F[22].start, set: can, cast: nen, ver: [sK.grupo],
  on(t) { const f = faseRitmo(t, 1.8), th = (f % 1) * 2 * PI; this._f = f;
    put(nen[0], -1.35, CZ, PI / 2); put(nen[1], 1.35, CZ, -PI / 2);
    [nen[0], nen[1]].forEach((c, i) => { c.setFace('risa'); const sg = i ? -1 : 1; c.pose({ ...ANIM.idle(t, i), armR: [-0.85 + 0.42 * sin(th) * sg, 0, -0.1 + 0.3 * cos(th)], armL: [-0.1, 0, 0.12], torso: [0, 0.1 * sin(th), 0], y: 0.015 * Math.abs(sin(th)) }); });
    put(nen[2], 0, CZ + 0.3, 0); nen[2].setFace(aire(f) > 0.3 ? 'risa' : 'feliz'); nen[2].pose(poseSaltar(nen[2], f, t, { h: 0.16, brazos: [-0.2, 0.9] })); },
  post() { sK.girar(this._f, { vel: 1.8, manos: [nen[0], nen[1]], adelante: V(0, 0, 1), side: 0.62 }); },
  zoom: 1, cam: [{ pos: [4.4, 1.6, CZ + 2.3], look: [-0.3, 0.6, CZ + 0.3], fov: 42 }, { pos: [4.1, 1.55, CZ + 2.15], look: [-0.3, 0.6, CZ + 0.3], fov: 42 }] });
sfx(F[22].start, 'whoosh', 0.35); sfxSaltos(F[22].start, F[23].start, 1.8, 0, 0.35);

// 23 · "La alcaldesa, en su despacho."  (salta delante del escritorio; las visitas con la boca abierta; papeles al aire)
const AD = { x: 0, z: des.anchors.escritorio.z + 0.95 }, DV = des.anchors.visitas;
plano({ t: F[23].start, set: des, cast: [alc, vec[0], vec[2]], ver: [sA.grupo, hojas],
  on(t, u) { const f = faseRitmo(t, 2.2); this._f = f; put(alc, AD.x, AD.z, 0); alc.setFace(aire(f) > 0.3 ? 'risa' : 'feliz'); alc.pose(poseSaltar(alc, f, t, { h: 0.13 }));
    [[vec[0], DV[0]], [vec[2], DV[1]]].forEach(([c, a], i) => { const q = i ? { x: 1.5, z: AD.z + 0.6 } : { x: -1.5, z: AD.z + 0.5 }; put(c, q.x, q.z, hacia(q, AD)); c.setFace('sorprendida'); c.pose({ ...ANIM.idle(t, i * 3), armL: [-0.2, 0, 0.7], armR: [-0.2, 0, -0.7], mouth: 'o' }); });
    hojasP.forEach((m, i) => { const s = ((u * 0.8 + i / 7) % 1 + 1) % 1; m.position.set((i % 2 ? 1 : -1) * (0.3 + 0.7 * s), des.anchors.escritorio.y + 0.1 + 1.1 * sin(PI * s * 0.9), des.anchors.escritorio.z + 0.1 + cos(i * 1.7) * 0.4 * s); m.rotation.set(s * 6 + i, s * 4, i + s * 3); }); },
  post() { sA.girar(this._f, { vel: 2.2 }); },
  zoom: 1, cam: [{ pos: [0.45, 1.25, AD.z + 2.7], look: [0, 0.75, AD.z - 0.3], fov: 44 }, { pos: [0.35, 1.2, AD.z + 2.35], look: [0, 0.77, AD.z - 0.3], fov: 44 }] });
sfx(F[23].start, 'whoosh', 0.35); sfxSaltos(F[23].start, F[24].start, 2.2, 0, 0.3);

// 24 · "Hasta las palomas esquivaban la soga."  (a ras del piso: dos palomas saltan adentro de la soga de Lola)
const PAL = [[-0.36, 0.06, 0], [0.36, 0.06, 1], [-0.9, 0.5, 2], [0.85, -0.4, 3]];
plano({ t: F[24].start, set: plz, cast: [lola], ver: [sL.grupo, palomas, tienda.group],
  on(t) { const f = faseRitmo(t, 1.9); this._f = f; lola.setFace('risa'); lolaSalta(t, f, { h: 0.15 });
    for (const q of palP) { const [dx, dz] = PAL[q.i], a = q.i < 2 ? aire(f, 0.27) : Math.max(0, sin(t * 7 + q.i)) ** 3 * 0.6; q.g.position.set(LZ.x + dx, 0.22 * a, LZ.z + dz); q.g.rotation.y = q.i < 2 ? 0 : 0.8 * q.i; q.g.scale.setScalar(1.3); q.g.visible = true;
      q.cuerpo.rotation.x = -0.25 * a + 0.1 * sin(t * 5 + q.i); q.hd.rotation.x = 0.2 * sin(t * 9 + q.i); } },
  post() { sL.girar(this._f, { vel: 1.9 }); },
  zoom: 1, cam: [{ pos: [LZ.x + 0.35, 0.3, LZ.z + 2.5], look: [LZ.x, 0.5, LZ.z], fov: 40 }, { pos: [LZ.x + 0.3, 0.3, LZ.z + 2.2], look: [LZ.x, 0.5, LZ.z], fov: 40 }] });
sfx(F[24].start, 'whoosh', 0.35); sfxSaltos(F[24].start, F[25].start, 1.9, 0, 0.35);

// 25 · "La tienda quedó vacía."  (entramos por la puerta: nadie; el dueño apoyado en el mostrador, cara larga)
plano({ t: F[25].start, set: plz, cast: [due], ver: [tienda.group],
  on(t) { put(due, PDU.x, PDU.z, 0); due.setFace('aburrida'); due.pose({ ...ANIM.idle(t), armL: [-1.5, 0, 0.12], armR: [-1.5, 0, -0.12], lean: 0.22, head: [0.05, 0.3 * sin(t * 0.7), 0.15], crouch: 0.1 }); },
  zoom: 1, cam: [{ pos: [T0.x + 0.1, 1.35, T0.z + 1.6], look: [PDU.x, 0.95, PDU.z], fov: 42 }, { pos: [T0.x + 0.15, 1.3, T0.z + 0.6], look: [PDU.x, 0.97, PDU.z], fov: 42 }] });
sfx(F[25].start, 'whoosh', 0.35); sfx(F[25].start + 0.4, 'clang', 0.25);

// 26 · "Nadie compró ni un cargador."  (ofrece un cargador a la nada)
plano({ t: F[26].start, set: plz, cast: [due], ver: [tienda.group, carg],
  on(t, u, kk) { put(due, PDU.x, PDU.z, 0); due.setFace(kk > 0.55 ? 'triste' : 'feliz'); const e = EASE.back(lin(u, -0.1, 0.3)), baja = sm(kk, 0.55, 0.85);
    due.pose({ ...ANIM.idle(t), armR: [-1.85 * e + 1.0 * baja, 0, 0.1], armL: [-0.1, 0, 0.1], head: [0.05 + 0.25 * baja, 0, 0.08], hablar: kk < 0.5 ? 1 : 0 }); },
  post() { const h = due.hand('R'); carg.position.set(h.x, h.y + 0.14, h.z + 0.05); carg.quaternion.copy(camera.quaternion); carg.scale.setScalar(1.2); },
  zoom: 1, cam: [{ pos: [PDU.x - 0.75, 1.3, PDU.z + 2.1], look: [PDU.x - 0.2, 1.08, PDU.z], fov: 38 }, { pos: [PDU.x - 0.68, 1.27, PDU.z + 1.85], look: [PDU.x - 0.2, 1.08, PDU.z], fov: 38 }] });
sfx(F[26].start + 0.15, 'pop', 0.45); sfx(F[26].end - 0.3, 'tap', 0.3);

// --- el final: Lola de espaldas a la cámara mira hacia la tienda; él cruza la plaza hasta quedar enfrente ---
const LF = { x: LZ.x, z: LZ.z }, DF = { x: LZ.x, z: LZ.z - 1.35 };
// 27 · "El dueño cruzó la plaza."  (plano general: él camina, chiquito, por la plaza)
plano({ t: F[27].start, set: plz, cast: [due, lola], ver: [tienda.group, celD, sL.grupo],
  entrar() { pantallaD('ventas'); },
  on(t, u, kk, d) { const z = lerp(DF.z - 3.6, DF.z - 1.9, kk); put(due, DF.x + 0.4, z, -0.15); due.setFace('triste'); due.pose({ ...ANIM.step(due, z - (DF.z - 3.6), { swing: 0.42 }), armR: [-0.3, 0, -0.08] });
    put(lola, LF.x, LF.z, PI); lola.setFace('neutral'); lola.pose(lolaQuieta(t)); },
  post() { sL.girar(0.4, { vel: 0 }); enManoCel(celD, due, 'R', { mira: due.hand('R').add(V(0, -0.2, 0.3)) }); },
  zoom: 1, cam: [{ pos: [LF.x + 2.4, 1.05, LF.z + 1.9], look: [DF.x + 0.1, 0.85, DF.z - 2.2], fov: 40 }, { pos: [LF.x + 2.2, 1.0, LF.z + 1.7], look: [DF.x + 0.1, 0.85, DF.z - 1.9], fov: 40 }] });
sfx(F[27].start, 'whoosh', 0.35); for (let n = 0; n < 3; n++) sfx(F[27].start + 0.2 + n * 0.4, 'step', 0.5);

// 28 · "Celular en mano."  (de cerca: la mano con el teléfono, caminando)
plano({ t: F[28].start, set: plz, cast: [due], ver: [tienda.group, celD],
  on(t, u, kk) { const z = lerp(DF.z - 1.9, DF.z - 1.2, kk); put(due, DF.x + 0.2, z, 0); due.setFace('triste'); due.pose(conCel(due, t, 2, { walk: (z - (DF.z - 3.6)) / due.stride(0.36), swing: 0.36 })); },
  post() { pantallaD('ventas'); celD.scale.setScalar(1); enManoCel(celD, due, 'R'); iluminar([celD]); },
  zoom: 1, cam: (t, u, kk) => { const z = lerp(DF.z - 1.9, DF.z - 1.2, kk); return { pos: [DF.x + 0.2 - 0.85, 1.12, z + 1.55], look: [DF.x + 0.2 - 0.2, 1.0, z + 0.25], fov: 36 }; } });
sfx(F[28].start, 'step', 0.6); sfx(F[28].start + 0.4, 'step', 0.6);

// 29 · "Me miró."  (desde atrás de Lola: él frena y la mira desde arriba)
plano({ t: F[29].start, set: plz, cast: [due, lola], ver: [tienda.group, celD, sL.grupo],
  on(t, u) { put(due, DF.x, DF.z, 0); due.setFace('neutral'); due.pose({ ...ANIM.idle(t), ...ANIM.brake(t, F[29].start - 0.2), armR: [-0.75, 0, -0.05], head: [0.25, 0, 0] });
    put(lola, LF.x, LF.z, PI); lola.setFace('neutral'); lola.pose(lolaQuieta(t, { head: [-0.3, 0, 0] })); },
  post() { pantallaD('ventas'); celD.scale.setScalar(1); sL.girar(0.4, { vel: 0 }); enManoCel(celD, due, 'R', { adelante: 0.01, sube: 0.04 }); },
  zoom: 1, cam: [{ pos: [LF.x - 0.35, 0.8, LF.z + 0.85], look: [DF.x, 1.15, DF.z], fov: 36 }, { pos: [LF.x - 0.32, 0.8, LF.z + 0.7], look: [DF.x, 1.17, DF.z], fov: 36 }] });
sfx(F[29].start, 'tap', 0.3);

// 30 · "Miró la pantalla."  (sobre su hombro: 0 ventas)
plano({ t: F[30].start, set: plz, cast: [due], ver: [tienda.group, celD, luzCel],
  on(t, u, kk) { put(due, DF.x, DF.z, 0); due.setFace('triste'); due.pose({ ...ANIM.idle(t), armR: [-1.25, 0, 0.25], head: [0.55, 0, 0.05], torso: [0.06, 0, 0] }); },
  post() { pantallaD('ventas'); celD.scale.setScalar(1); enManoCel(celD, due, 'R', { adelante: 0.085, sube: 0.03 }); iluminar([celD]); },
  zoom: 1, camPost: true, cam: (t, u, kk) => { const c = celD.position, h = due.parts.head.localToWorld(V(due.dims.hW * 0.9, due.dims.hH * 1.1, due.dims.hD * 0.6));
    return { pos: [lerp(h.x, c.x, 0.28 + 0.06 * kk), lerp(h.y, c.y, 0.28 + 0.06 * kk), lerp(h.z, c.z, 0.28 + 0.06 * kk)], look: [c.x, c.y - (lang === 'en' ? 0.07 : 0.04), c.z], fov: 44 }; } });   // la pantalla sube en el cuadro: el subtítulo ya no pisa "0 VENTAS/0 SALES"
sfx(F[30].start + 0.1, 'pop', 0.35);

// 31 · "Nadie dijo nada."  (de perfil, los dos quietos; una paloma cruza entre ellos)
plano({ t: F[31].start, set: plz, cast: [due, lola], ver: [tienda.group, celD, sL.grupo, palomas],
  on(t, u) { put(due, DF.x, DF.z, 0); due.setFace('neutral'); due.pose({ ...ANIM.idle(t), armR: [-1.0, 0, 0.15], head: [0.18, 0, 0] });
    put(lola, LF.x, LF.z, PI); lola.setFace('aburrida'); lola.pose(lolaQuieta(t, { head: [-0.32, 0, 0.06] }));
    palP.forEach(q => { const on = q.i === 0; q.g.visible = on; if (!on) return; const x = LF.x + 1.4 - 2.6 * u / 1.2; q.g.position.set(x, 0.02 * Math.abs(sin(t * 12)), (LF.z + DF.z) / 2 + 0.05); q.g.rotation.y = -PI / 2; q.g.scale.setScalar(1.15); q.hd.rotation.x = 0.4 * Math.max(0, sin(t * 10)); q.cuerpo.rotation.x = 0; }); },
  post() { pantallaD('ventas'); celD.scale.setScalar(1); sL.girar(0.4, { vel: 0 }); enManoCel(celD, due, 'R', { adelante: 0.01, sube: 0.04 }); },
  zoom: 1, cam: [{ pos: [LF.x + 2.0, 1.05, DF.z - 2.2], look: [LF.x - 0.15, 0.75, LF.z - 0.3], fov: 40 }, { pos: [LF.x + 1.85, 1.02, DF.z - 2.0], look: [LF.x - 0.15, 0.76, LF.z - 0.3], fov: 40 }] });

// 32 · "Guardó el teléfono."  (lo baja y lo mete en el bolsillo)
plano({ t: F[32].start, set: plz, cast: [due], ver: [tienda.group, celD],
  on(t, u, kk) { put(due, DF.x, DF.z, 0); due.setFace('neutral'); const a = sm(kk, 0.1, 0.7); due.pose({ ...ANIM.idle(t), armR: [-1.0 + 1.05 * a, 0, 0.15 - 0.2 * a], head: [0.18 + 0.15 * a, 0, 0] }); this._a = a; },
  post(t, u, kk) { enManoCel(celD, due, 'R', { adelante: 0.01, sube: 0.04 }); const a = this._a; celD.visible = a < 0.95; celD.scale.setScalar(Math.max(0.001, 1 - sm(a, 0.75, 0.95))); },
  zoom: 1, cam: [{ pos: [DF.x + 0.9, 1.12, DF.z + 1.25], look: [DF.x, 0.93, DF.z], fov: 38 }, { pos: [DF.x + 0.8, 1.1, DF.z + 1.1], look: [DF.x, 0.94, DF.z], fov: 38 }] });
sfx(F[32].start + 0.35, 'tap', 0.5);

// 33 · "Estiró la mano."  (le tiende la mano; Lola la mira)
plano({ t: F[33].start, set: plz, cast: [due, lola], ver: [tienda.group, sL.grupo],
  entrar() { celD.scale.setScalar(1); },
  on(t, u) { put(due, DF.x, DF.z, 0); due.setFace('triste'); const e = EASE.back(lin(u, -0.05, 0.4)); due.pose({ ...ANIM.idle(t), armR: [-1.35 * e, 0, 0.12 * e], head: [0.3, 0, -0.08], lean: 0.06 * e });
    put(lola, LF.x, LF.z, PI); lola.setFace('sorprendida'); lola.pose(lolaQuieta(t, { head: [-0.05, 0, 0], eyes: [0, -0.5] })); },
  post() { sL.girar(0.4, { vel: 0 }); },
  zoom: 1, cam: [{ pos: [LF.x - 1.5, 0.75, LF.z + 1.0], look: [DF.x + 0.1, 0.82, DF.z + 0.3], fov: 40 }, { pos: [LF.x - 1.38, 0.75, LF.z + 0.88], look: [DF.x + 0.1, 0.83, DF.z + 0.3], fov: 40 }] });
sfx(F[33].start + 0.05, 'whoosh', 0.3);

// 34 · "Así que le pasé la soga."  (le da los mangos y le guiña a cámara)
plano({ t: F[34].start, set: plz, cast: [due, lola], ver: [tienda.group, sL.grupo],
  on(t, u, kk) { put(due, DF.x, DF.z, 0); due.setFace(kk > 0.6 ? 'sorprendida' : 'triste'); due.pose({ ...ANIM.idle(t), armR: [-1.35, 0, 0.12], armL: [-1.35 * sm(kk, 0.3, 0.6), 0, -0.12], head: [0.3, 0, 0] });
    put(lola, LF.x, LF.z, PI - 0.35 * sm(kk, 0.55, 0.85)); lola.setFace(kk > 0.55 ? 'guino' : 'picara'); const a = sm(kk, 0.0, 0.45);
    lola.pose({ armL: [-0.15 - 1.25 * a, 0, 0.32 - 0.25 * a], armR: [-0.15 - 1.25 * a, 0, -0.32 + 0.25 * a], head: [-0.15, 0, 0.12 * sm(kk, 0.55, 0.8)], hips: [0, 0, 0.05] }); },
  post() { sL.girar(0.5, { vel: 0 }); },
  zoom: 1, cam: [{ pos: [LF.x + 1.55, 1.1, LF.z - 2.35], look: [LF.x + 0.15, 0.78, LF.z - 0.45], fov: 40 }, { pos: [LF.x + 1.45, 1.08, LF.z - 2.2], look: [LF.x + 0.15, 0.8, LF.z - 0.45], fov: 38 }] });
sfx(F[34].start + 0.3, 'pop', 0.5);

// 35 · "Huss. Huss. Huss."  (el remate: él salta con la soga de Lola; ella saca otra de la mochila y saltan juntos)
const DFIN = { x: LZ.x - 0.1, z: LZ.z - 0.1 }, LFIN = { x: LZ.x - 1.6, z: LZ.z - 0.1 };
{ const Gs = husses(35), v2 = 2.2;
  trioHuss(35, { set: plz, porGolpe: j => ({ cast: j === 0 ? [due] : [due, lola], ver: j === 0 ? [tienda.group, sD.grupo] : [tienda.group, sD.grupo, sL2.grupo] }) }, [
    [{ pos: [DFIN.x + 0.2, 0.75, DFIN.z + 2.3], look: [DFIN.x, 0.8, DFIN.z], fov: 40 }, { pos: [DFIN.x + 0.18, 0.75, DFIN.z + 2.05], look: [DFIN.x, 0.8, DFIN.z], fov: 40 }],
    [{ pos: [LFIN.x - 1.7, 0.85, LFIN.z + 2.7], look: [LFIN.x + 0.75, 0.72, LFIN.z], fov: 42 }, { pos: [LFIN.x - 1.55, 0.83, LFIN.z + 2.45], look: [LFIN.x + 0.75, 0.72, LFIN.z], fov: 42 }],
    [{ pos: [LZ.x - 0.85, 0.95, LZ.z + 3.9], look: [LZ.x - 0.85, 0.72, LZ.z - 0.1], fov: 44 }, { pos: [LZ.x - 0.85, 1.6, LZ.z + 6.3], look: [LZ.x - 0.85, 0.85, LZ.z - 0.5], fov: 44, ease: true }],
  ], (t, f, j) => { put(due, DFIN.x, DFIN.z, 0); const a = aire(f); due.setFace(t > Gs[1] ? 'risa' : a > 0.3 ? 'sorprendida' : 'neutral'); due.pose(poseSaltar(due, f, t, { h: 0.14 }));
      put(lola, LFIN.x, LFIN.z, 0); const f2 = f + 0.08; lola.setFace(aire(f2) > 0.3 ? 'risa' : 'picara'); lola.pose(poseSaltar(lola, f2, t, { h: 0.15 })); },
    (t, f, j) => { sD.girar(f, { vel: v2 }); if (j > 0) sL2.girar(f + 0.08, { vel: v2 }); },
    { amp: 0.05, pos: [DFIN.x, 0.03, DFIN.z], vol: 0.75, vel: v2, pufN: 10 }); }


E.iniciar();
