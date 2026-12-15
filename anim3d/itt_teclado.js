// inthistown — itt_teclado: "En este pueblo todos hablan por celular al mismo tiempo… menos yo." (ES y EN: la misma escena)
// Carril rápido de tendencia ("escribí 'en esta ciudad' y toqué la sugerencia del medio"). Arranca normal para el nicho: la plaza
// llena de vecinos con el celular en la oreja, todos hablando a la vez (globos encimados); Lola sin celular, salta la soga (su huss).
// Hoy encuentra un celular GIGANTE tirado en la plaza: escribe saltando sobre las teclas y "toca" la sugerencia del medio
// aterrizando encima. Cada palabra elegida se hace realidad en el plano siguiente: a todos les aparece un perro; los perros hablan;
// los perros rodean a la alcaldesa; "de la ciudad de la ciudad…" y el pueblo se copia a sí mismo (plazas y casas apiladas).
// Quiere borrar: el teclado solo sugiere "huss". Tres saltos en la del medio (trío fijo sincronizado) y el pueblo vuelve a la
// normalidad en tres pasos. Cierre A CÁMARA: "ahora ustedes… lo que salga, lo hacemos" (pide comentarios).
// Sugerencias: tres cajitas propias (Montserrat, sin interfaz de ningún sistema real ni logos); se ilumina la del medio.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { plaza, prepararRender } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, paloma, posar, sombreroDe, globo, sobre, globoPop, nubes, perro, correaDe,
  textoMundo, enPantalla, dedoPantalla, golpesHuss, inicioTrioHuss, saltitoHuss } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const TX = {
  es: { kiosco: 'KIOSCO', base: 'En este pueblo todos',
    habla: ['¿HOLA?', '¡SÍ, SÍ!', 'BLA BLA', '¿ME OYES?', 'JA JA JA', '¡NO, CUELGA TÚ!', '¿ALÓ?', '¡NO ME DIGAS!', '¿QUÉ?'],
    perros: ['¡HOLA!', '¿CÓMO ESTÁS?', 'BLA BLA', '¡SÍ, SEÑOR!', '¿Y MI HUESO?', '¿ME OYES?', 'JA JA', '¡OIGA!'],
    rodea: ['¡ALCALDESA!', '¡UNA PREGUNTA!', '¡OIGA!', '¿Y LOS HUESOS?', '¡AQUÍ!', '¡YO PRIMERO!'],
    huss: 'huss', ayuda: ['?', '?', '?'] },
  en: { kiosco: 'KIOSK', base: 'In this town everybody',
    habla: ['HELLO?', 'YES, YES!', 'BLAH BLAH', 'CAN YOU HEAR ME?', 'HA HA HA', 'NO, YOU HANG UP!', 'HELLO??', 'NO WAY!', 'WHAT?'],
    perros: ['HI!', 'HOW ARE YOU?', 'BLAH BLAH', 'YES, SIR!', "WHERE'S MY BONE?", 'CAN YOU HEAR ME?', 'HA HA', 'HEY!'],
    rodea: ['MADAM MAYOR!', 'ONE QUESTION!', 'HEY!', 'WHAT ABOUT BONES?', 'OVER HERE!', 'ME FIRST!'],
    huss: 'huss', ayuda: ['?', '?', '?'] },
}[lang];
// las sugerencias de cada toque (la del medio es la palabra que se dice); misma cantidad en los dos idiomas
const CADENAS = {
  es: [[['son', 'tienen', 'van'], ['dos', 'un', 'mucho'], ['gato', 'perro', 'auto']],
       [['y', 'que', 'muy'], ['ladra', 'habla', 'come']],
       [['en', 'con', 'de'], ['el', 'la', 'mi'], ['plaza', 'alcaldesa', 'casa']],
       [['en', 'de', 'y'], ['el', 'la', 'mi'], ['plaza', 'ciudad', 'casa'], ['en', 'de', 'y'], ['el', 'la', 'mi'], ['plaza', 'ciudad', 'casa']]],
  en: [[['are', 'has', 'says'], ['two', 'a', 'the'], ['cat', 'dog', 'car']],
       [['and', 'that', 'so'], ['barks', 'talks', 'eats']],
       [['at', 'with', 'in'], ['my', 'the', 'a'], ['square', 'mayor', 'house']],
       [['in', 'of', 'and'], ['my', 'the', 'a'], ['city', 'town', 'house'], ['in', 'of', 'and'], ['my', 'the', 'a'], ['city', 'town', 'house']]],
}[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.25;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };
const sin = Math.sin, cos = Math.cos;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion();
const W_ = i => E.palabras(i);
const limpio = s => s.toLowerCase().replace(/[.,;:!?¡¿"«»…—]/g, '');

// ------------------------------------------------ escenario ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const LZ0 = { x: -0.4, z: 3.6 };                     // Lola en el arranque (salta la soga)
const PH = { x: -2.0, z: 1.2 }, PW = 1.6, PL = 3.0;  // el celular gigante, acostado en el piso (pantalla arriba; la parte de arriba hacia -z)
const PY = 0.13;                                     // alto de la pantalla
const ZT = PH.z + 0.55, ZK = PH.z + 1.08;            // fila de sugerencias (cajitas) y fila de teclas donde salta
const TY = PY + 0.045;                               // arriba de una cajita
const LP = { x: PH.x + 0.15, z: PH.z + PL / 2 + 0.42 };   // Lola parada frente al celular

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const somb = sombreroDe(alc, 0x3a2a55); alc.parts.head.add(somb); somb.position.y = alc.dims.hH * 0.945;
const pana = E.actor(makeBlocky(LOOKS.panadero));
const pana2 = E.actor(makeBlocky(LOOKS.panadero));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const vec = [1, 2, 3, 5, 6, 8, 9, 11, 12].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
// el pueblo: [actor, x, z, yaw]
const GENTE = [[vec[0], 3.0, 4.1, -0.5], [vec[1], -3.7, 0.0, 0.7], [vec[2], -0.3, 1.8, 0.25], [vec[3], 1.4, 2.9, -0.25], [vec[4], 0.6, 3.0, -0.1],
  [vec[5], 0.3, 0.4, 0.1], [vec[6], 3.9, 0.5, -0.8], [vec[7], 3.4, 1.6, -0.7], [vec[8], -0.8, -0.3, 0.35], [pana, 3.7, 3.5, -0.75], [cart, 0.6, -1.0, 0.1], [alc, 2.2, 0.2, -0.3]];
const TODOS = GENTE.map(g => g[0]);
const IP = { pana: 9, cart: 10, alc: 11 };
const MA = { x: 2.2, z: 0.2 };                       // la alcaldesa

// ------------------------------------------------ utilería ------------------------------------------------
// celulares en la oreja (uno por vecino)
const COLS = [0x2b2f3a, 0xf4f4f4, 0xff5a7a, 0x3a3f8f, 0x6fc35a, 0xffc145];
const cels = TODOS.map((_, i) => { const g = G(); g.add(rbox(0.09, 0.18, 0.02, COLS[i % 6], { r: 0.01, shadow: false }));
  g.add(rbox(0.078, 0.16, 0.004, toy(0x9fd8ff, { emissive: 0x9fd8ff, emissiveIntensity: 0.6 }), { z: 0.009, r: 0.004, shadow: false })); return E.prop(g); });
/** Celular pegado a la oreja (lado de la mano derecha), pantalla hacia afuera; el brazo sube a sostenerlo. */
function celOreja(cel, c) {
  const D = c.dims, hd = c.parts.head; c.hand('R', _a); hd.worldToLocal(_b.copy(_a)); const sx = _b.x >= 0 ? 1 : -1;
  hd.localToWorld(cel.position.set(sx * (D.hW * 0.5 + 0.02), D.hH * 0.45, D.hD * 0.05));
  hd.getWorldQuaternion(_q); cel.quaternion.copy(_q); cel.rotateY(sx * PI / 2); cel.rotateZ(sx * 0.35);
}
const OREJA_V = [[-2.55, 0, 0.22], [-2.4, 0, 0.32], [-2.7, 0, 0.12]];
const OREJA = (t, i) => ({ armR: [OREJA_V[i % 3][0], OREJA_V[i % 3][1], OREJA_V[i % 3][2] + 0.04 * sin(t * 3 + i)], head: [0.04, 0.1 * sin(t * 0.9 + i), -0.12 + 0.05 * sin(t * 1.3 + i)] });
const habla = (c, t, k = 0, base = 'feliz') => c.setFace(Math.floor(t * 7 + k) % 2 ? 'hablando' : base);
// globos de charla (vecinos) y de los perros
const gH = TX.habla.map((s, i) => E.prop(globo(s, { cola: i % 2 ? 1 : -1, alto: 0.2 })));
const gP = TX.perros.map((s, i) => E.prop(globo(s, { cola: i % 2 ? -1 : 1, alto: 0.17, fondo: '#fff6d6' })));
const gR = TX.rodea.map((s, i) => E.prop(globo(s, { cola: i % 2 ? -1 : 1, alto: 0.19, fondo: '#fff6d6' })));
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
// perros: uno por vecino (mismo índice) + el de Tito
const PERROS = [
  { s: 1.0, color: 0xe0a64a, panza: 0xf6d9a0, orejas: 'caidas', collar: 0x3fa7d6 }, { s: 0.9, largo: 1.7, pata: 0.5, color: 0x8a4a22, hocico: 0xa8642f, collar: 0xffd23a },
  { s: 0.95, color: 0xfaf7f2, manchas: 0x2a2a33, collar: 0xe63946 }, { s: 0.75, color: 0xf4f1ea, orejas: 'paradas', cola: 'corta', mono: 0x3fa7d6, collar: 0x3fa7d6 },
  { s: 1.1, color: 0x34343e, hocico: 0x6b5a4a, orejas: 'paradas', collar: 0xffd23a }, { s: 0.9, color: 0xf1e2c8, manchas: 0xa8642f, collar: 0x6fc35a },
  { s: 0.85, caniche: true, color: 0xfbe6ef, orejas: 'pompon', mono: 0xff5a7a, collar: 0xff5a7a }, { s: 1.0, color: 0xc98a52, orejas: 'paradas', collar: 0xb96bff },
  { s: 0.8, color: 0xd9d4cc, manchas: 0x6b5a4a, orejas: 'caidas', collar: 0xff8a1f }, { s: 1.05, color: 0xf2d29a, panza: 0xffffff, collar: 0xe63946 },
  { s: 0.95, color: 0x6b4a32, orejas: 'paradas', collar: 0x3fa7d6 }, { s: 0.7, caniche: true, color: 0xffffff, orejas: 'pompon', mono: 0x8b46e0, collar: 0x8b46e0 },
].map((o, i) => perro({ ...o, k: i * 1.37 }));
PERROS.forEach(p => E.prop(p.g));
const perroTito = perro({ s: 1.25, color: 0xe0a64a, panza: 0xf6d9a0, orejas: 'caidas', collar: 0xe63946, k: 9.1 }); E.prop(perroTito.g);
const correa = correaDe(0xe63946); E.prop(correa.grupo);
// los "cuarenta": copias quietas de los perros (anillo de afuera de la alcaldesa)
const anillo2 = G(); const ANI2 = [];
for (let j = 0; j < 18; j++) { const p = PERROS[j % PERROS.length]; p.anim(0.3 * j, { sit: 0, wag: 0.5, ladra: 0.6 }); p.g.updateMatrixWorld(true);
  const c = p.g.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); const h = G(); h.add(c); anillo2.add(h); ANI2.push(h); }
E.prop(anillo2);
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
const TT = { x: -0.15, z: 3.0 };                     // Tito y su perro
const nube = nubes(scene, 160);

// ---- la soga de Lola (igual que itt_espera) ----
const soga = G(); const sogaM = new THREE.Mesh(new THREE.BufferGeometry(), toy(0xff5a7a)); sogaM.castShadow = true; sogaM.frustumCulled = false; soga.add(sogaM);
const mangos = [0, 1].map(() => { const m = rbox(0.045, 0.12, 0.045, 0x3fa7d6, { r: 0.015 }); soga.add(m); return m; });
E.prop(soga);
const NP = 25, _pts = Array.from({ length: NP }, () => new THREE.Vector3()), _c = new THREE.Vector3();
const W_SOGA = 2 * PI * 1.7;
const faseSoga = t => -W_SOGA * t;
function sogaEn(c, ph, colgada = 0) {
  c.hand('L', _a); c.hand('R', _b); const yaw = c.root.rotation.y, fx = sin(yaw), fz = cos(yaw), y0 = c.root.position.y;
  for (let s = 0; s < NP; s++) { const q = s / (NP - 1), w = Math.pow(sin(PI * q), 0.75), p = _pts[s].copy(_a).lerp(_b, q);
    const rd = Math.max(0.05, p.y - y0 - 0.015), r = lerp(rd, 1.0, (1 - cos(ph)) / 2);
    p.x += w * fx * sin(ph) * r * 0.9; p.y += -w * cos(ph) * r; p.z += w * fz * sin(ph) * r * 0.9;
    if (colgada > 0) { const h = _c.copy(_a).add(_b.clone().sub(_a).multiplyScalar(0.12 * q)); h.y -= (h.y - y0 - 0.02) * Math.pow(sin(PI * q), 0.6); h.x += 0.12 * fx * sin(PI * q); h.z += 0.12 * fz * sin(PI * q); p.lerp(h, colgada); } }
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

// ================================================ EL CELULAR GIGANTE ================================================
const FONT = 'Montserrat, sans-serif';
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, x, t }; }
function ajustar(x, s, px, maxW, peso = 900) { x.font = `${peso} ${px}px ${FONT}`; const w = x.measureText(s).width; if (w > maxW) { px *= maxW / w; x.font = `${peso} ${px}px ${FONT}`; } return px; }
/** Frase escrita: si no entra en `lineas` renglones, se muestra el final con "…" adelante. */
function renglones(x, s, maxW, lineas) {
  const ws = s.split(' '); const out = []; let cur = '';
  for (const w of ws) { const p = cur ? cur + ' ' + w : w; if (x.measureText(p).width > maxW && cur) { out.push(cur); cur = w; } else cur = p; }
  if (cur) out.push(cur);
  if (out.length > lineas) { const r = out.slice(-lineas); r[0] = '…' + r[0]; return r; }
  return out;
}
const tel = G();
const cuerpoTel = rbox(PW + 0.12, 0.12, PL + 0.12, 0x23232e, { y: 0.06, r: 0.05 }); tel.add(cuerpoTel);
tel.add(rbox(PW + 0.13, 0.02, PL + 0.13, 0x8b46e0, { y: 0.035, r: 0.01, shadow: false }));     // filo de color
const PANT = lienzo(512, Math.round(512 * PL / PW));
const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(PW, PL), new THREE.MeshBasicMaterial({ map: PANT.t }));
pantalla.rotation.x = -PI / 2; pantalla.position.y = PY + 0.002; tel.add(pantalla);
// teclas dibujadas (zona de abajo) y frase (arriba); las tres cajitas son piezas aparte
const zPix = zl => (zl / PL + 0.5) * PANT.c.height;        // z local -> y del lienzo
let pantKey = null;
function dibujarPantalla(frase, borrar = 0) {
  const key = frase + '|' + borrar.toFixed(1); if (key === pantKey) return; pantKey = key;
  const { x, c } = PANT, w = c.width, h = c.height;
  const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#bfe6ff'); gr.addColorStop(0.55, '#e9dcff'); gr.addColorStop(1, '#d8d2ee');
  x.fillStyle = gr; x.fillRect(0, 0, w, h);
  // cuadro de texto (arriba)
  x.fillStyle = '#ffffff'; x.strokeStyle = '#1e1428'; x.lineWidth = 8; x.beginPath(); x.roundRect(26, 40, w - 52, h * 0.36, 36); x.fill(); x.stroke();
  let px = 64; x.font = `900 ${px}px ${FONT}`; const ls = renglones(x, frase, w - 110, 4);
  x.fillStyle = borrar > 0.5 ? '#e63946' : '#1e1428'; x.textAlign = 'left'; x.textBaseline = 'top';
  ls.forEach((l, i) => x.fillText(l, 55, 70 + i * 82));
  // cursor
  const ult = ls[ls.length - 1] || ''; const cx = 55 + x.measureText(ult).width + 8; x.fillStyle = '#8b46e0'; x.fillRect(cx, 70 + (ls.length - 1) * 82, 9, 66);
  // teclado: tres filas de teclas redondeadas (letras propias) + barra espaciadora y la de borrar
  const y0 = zPix(ZK - PH.z - 0.28), y1 = zPix(PL / 2 - 0.06);
  x.fillStyle = 'rgba(30,20,40,0.10)'; x.beginPath(); x.roundRect(14, y0 - 16, w - 28, y1 - y0 + 26, 26); x.fill();
  const filas = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], kh = (y1 - y0 - 30) / 4;
  filas.forEach((f, r) => { const kw = (w - 40) / 10, off = (w - f.length * kw) / 2 - (r === 2 ? kw * 0.5 : 0);
    for (let i = 0; i < f.length; i++) { const kx = off + i * kw + 3, ky = y0 + r * (kh + 8);
      x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(kx, ky, kw - 6, kh, 10); x.fill(); x.fillStyle = '#3a2a55'; x.font = `800 ${kh * 0.55}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(f[i], kx + (kw - 6) / 2, ky + kh / 2 + 2); } });
  // borrar (flecha dibujada) a la derecha de la tercera fila
  { const kw = (w - 40) / 10, bx = w - 20 - kw * 1.5, by = y0 + 2 * (kh + 8);
    x.fillStyle = borrar > 0 ? '#ff5a7a' : '#c9c1e0'; x.beginPath(); x.roundRect(bx, by, kw * 1.4, kh, 10); x.fill();
    x.fillStyle = '#1e1428'; x.beginPath(); x.moveTo(bx + kw * 0.25, by + kh / 2); x.lineTo(bx + kw * 0.6, by + kh * 0.22); x.lineTo(bx + kw * 1.15, by + kh * 0.22); x.lineTo(bx + kw * 1.15, by + kh * 0.78); x.lineTo(bx + kw * 0.6, by + kh * 0.78); x.closePath(); x.fill(); }
  { const ky = y0 + 3 * (kh + 8); x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(w * 0.25, ky, w * 0.5, kh * 0.9, 10); x.fill(); }
  PANT.t.needsUpdate = true;
}
// la tecla de borrar, en coordenadas del mundo (donde salta Lola en "intenté borrar")
const XB = PH.x + PW / 2 - 0.25, ZB = (() => { const h = PANT.c.height, y0 = zPix(ZK - PH.z - 0.28), y1 = zPix(PL / 2 - 0.06), kh = (y1 - y0 - 30) / 4; return PH.z + ((y0 + 2 * (kh + 8) + kh / 2) / h - 0.5) * PL; })();
// las tres cajitas (sugerencias) paradas sobre la pantalla
const CAJ = [-1, 0, 1].map(j => { const g = G(); const L = lienzo(256, 150);
  const base = rbox(0.46, 0.045, 0.27, 0xffffff, { y: 0.0225, r: 0.02 }); g.add(base);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.25), new THREE.MeshBasicMaterial({ map: L.t })); top.rotation.x = -PI / 2; top.position.y = 0.0465; g.add(top);
  g.position.set(PH.x + j * 0.5, PY, ZT); tel.add(g); g.position.x -= PH.x; g.position.z -= PH.z;
  return { g, L, base, key: null }; });
function dibujarCaja(cj, palabra, lit) {
  const key = palabra + '|' + lit.toFixed(2); if (key === cj.key) return; cj.key = key;
  const { x, c, t } = cj.L; x.clearRect(0, 0, c.width, c.height);
  x.fillStyle = lit > 0.5 ? '#ffd23a' : '#f4f0ff'; x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = '#1e1428'; x.lineWidth = 10; x.strokeRect(5, 5, c.width - 10, c.height - 10);
  ajustar(x, palabra, 70, c.width - 40); x.fillStyle = '#1e1428'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(palabra, c.width / 2, c.height / 2 + 4);
  t.needsUpdate = true;
  cj.base.material.emissive = cj.base.material.emissive || new THREE.Color(0); cj.base.material.emissive.setHex(lit > 0.5 ? 0xffb300 : 0x000000); cj.base.material.emissiveIntensity = 0.6;
}
tel.position.set(PH.x, 0, PH.z); E.prop(tel);
// celular chiquito (cuando vuelve a la normalidad) y el de la mano para el final
const telChico = G(); telChico.add(rbox(0.09, 0.016, 0.17, 0x23232e, { y: 0.008, r: 0.012 })); telChico.add(rbox(0.078, 0.004, 0.152, toy(0xbfe6ff, { emissive: 0xbfe6ff, emissiveIntensity: 0.5 }), { y: 0.017, r: 0.004, shadow: false }));
E.prop(telChico);

// ---- barra de sugerencias en pantalla (para leer la palabra: la frase escrita arriba + tres cajitas; se ilumina la del medio) ----
function barraSugs() {
  const L = lienzo(1024, 430), ASP = 1024 / 430;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ASP, 1), new THREE.MeshBasicMaterial({ map: L.t, transparent: true, depthWrite: false, depthTest: false, fog: false }));
  m.renderOrder = 22; m.frustumCulled = false; let key = null;
  m.dibujar = (frase, sugs, lit = 1, pulso = 0, rojo = 0) => {
    const kk = JSON.stringify([frase, sugs, lit, Math.round(pulso * 8), Math.round(rojo)]); if (kk === key) return m; key = kk;
    const { x, c } = L; x.clearRect(0, 0, c.width, c.height);
    // frase
    x.fillStyle = 'rgba(255,255,255,0.94)'; x.strokeStyle = '#1e1428'; x.lineWidth = 9; x.beginPath(); x.roundRect(14, 12, c.width - 28, 160, 40); x.fill(); x.stroke();
    x.font = `900 66px ${FONT}`; let s = frase; while (x.measureText(s).width > c.width - 110 && s.length > 4) s = s.slice(s.indexOf(' ') + 1 || 1);
    if (s !== frase) s = '…' + s;
    x.fillStyle = rojo ? '#e63946' : '#1e1428'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(s, 48, 94);
    const cw = x.measureText(s).width; x.fillStyle = '#8b46e0'; x.fillRect(Math.min(c.width - 40, 52 + cw), 62, 9, 66);
    // cajitas
    const bw = 316, bh = 190, gap = 22, y = 210, x0 = (c.width - 3 * bw - 2 * gap) / 2;
    sugs.forEach((w, j) => { const on = j === lit, sc = on ? 1 + 0.08 * pulso : 1, cx = x0 + j * (bw + gap) + bw / 2, cy = y + bh / 2;
      x.save(); x.translate(cx, cy); x.scale(sc, sc);
      x.fillStyle = on ? '#ffd23a' : 'rgba(244,240,255,0.95)'; x.strokeStyle = '#1e1428'; x.lineWidth = 10; x.beginPath(); x.roundRect(-bw / 2, -bh / 2, bw, bh, 34); x.fill(); x.stroke();
      ajustar(x, w, 78, bw - 40); x.fillStyle = '#1e1428'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(w, 0, 6); x.restore(); });
    L.t.needsUpdate = true; return m; };
  m.poner = (cam, py = 0.6, alto = 0.2) => { const hh = Math.tan(cam.fov * PI / 360); cam.getWorldDirection(_a); m.position.copy(cam.position).addScaledVector(_a, 1);
    m.quaternion.copy(cam.quaternion); _b.set(0, py * hh, 0).applyQuaternion(cam.quaternion); m.position.add(_b); m.scale.setScalar(alto * 2 * hh); return m; };
  return m;
}
const barra = E.prop(barraSugs());
const dedo = E.prop(dedoPantalla({ opacidad: 0.6 }));
// palabra elegida que sube flotando desde la cajita del medio
const flot = E.prop(textoMundo('', { color: '#ffd23a', alto: 0.32 }));
const flotTex = {};
function palabraFlota(w, t, t0) {
  if (!flotTex[w]) { const m = textoMundo(w, { color: '#ffd23a', alto: 0.32 }); flotTex[w] = m.material.map; }
  flot.material.map = flotTex[w]; flot.material.needsUpdate = true;
  const u = (t - t0) / 0.7; flot.visible = u > 0 && u < 1;
  flot.position.set(PH.x + 0.42, TY + 1.3 + 0.35 * EASE.out(u), ZT + 0.05); flot.quaternion.copy(camera.quaternion);
  flot.scale.setScalar(Math.max(0.001, EASE.back(clamp(u * 3, 0, 1)) * (1 - 0.3 * clamp((u - 0.6) / 0.4, 0, 1))));
  flot.material.opacity = 1 - clamp((u - 0.75) / 0.25, 0, 1);
}

// ================================================ TIEMPOS DEL ESTADO DEL PUEBLO ================================================
// cadenas de palabras sueltas: frases 5, 9, 13 y 16; cada palabra = un aterrizaje en la cajita del medio
const CF = [5, 9, 13, 16];
const TOQUES = [];                    // { t, cad, n, palabra, sugs }
CF.forEach((fi, cad) => W_(fi).forEach((w, n) => TOQUES.push({ t: w.start, end: w.end, cad, n, palabra: limpio(w.text), sugs: CADENAS[cad][n] || CADENAS[cad][CADENAS[cad].length - 1] })));
const finCadena = cad => { const ts = TOQUES.filter(q => q.cad === cad); return ts[ts.length - 1].end; };
const T_MEDIO4 = E.palabra(4, 'medio', 'middle');
const T_MEDIO12 = E.palabra(12, 'medio', 'middle');
const T_BORRAR = E.palabra(20, 'borrar', 'delete');
const G21 = husses(21), g21 = golpesHuss(inicioTrioHuss(G21));
const G2 = husses(2), g2 = golpesHuss(inicioTrioHuss(G2));
const T_TEL = F[3].start;                                   // aparece el celular gigante
const T_PERRO = finCadena(0) + 0.1, T_HABLA = finCadena(1) + 0.1, T_RODEA = finCadena(2) + 0.1, T_COPIA = finCadena(3) + 0.1;
const T_HUSSUG = T_BORRAR + 0.35;                           // las sugerencias pasan a "huss"
/** Frase escrita en el celular a tiempo t. */
function fraseEn(t) {
  let s = TX.base;
  // mientras escribe (frase 4) aparece palabra por palabra al ritmo de la voz
  if (t < F[5].start - 0.3) { const ws = W_(4), q = ws.findIndex(w => /^["“]/.test(w.text)); if (q >= 0) { const n = TX.base.split(' ').length; let m = 0; for (let j = 0; j < n; j++) if (ws[q + j] && t >= ws[q + j].start) m = j + 1; return TX.base.split(' ').slice(0, m).join(' '); } }
  for (const q of TOQUES) if (t >= q.t) s += ' ' + q.palabra;
  if (t >= T_COPIA + 0.6 && t < g21[2]) s += lang === 'es' ? ' de la ciudad de la ciudad de la ciudad' : ' of the town of the town of the town';
  if (t >= g21[2]) s = TX.base;
  return s;
}
/** Las tres sugerencias y cuál está iluminada a tiempo t. */
function sugsEn(t) {
  if (t >= T_HUSSUG) return { sugs: [TX.huss, TX.huss, TX.huss], lit: t >= T_HUSSUG + 0.25 ? 1 : -1 };
  const nx = TOQUES.find(q => t < q.t + 0.3) || TOQUES[TOQUES.length - 1];
  const lit = [T_MEDIO4, T_MEDIO12, ...TOQUES.map(q => q.t)].some(x => t >= x - 0.05 && t < x + 0.3) ? 1 : -1;
  return { sugs: nx.sugs, lit };
}
function pantallaEn(t) {
  dibujarPantalla(fraseEn(t), t >= T_BORRAR - 0.02 && t < T_BORRAR + 0.4 ? 1 : 0);
  const s = sugsEn(t); CAJ.forEach((cj, j) => dibujarCaja(cj, s.sugs[j], j === s.lit ? 1 : 0));
  // la cajita del medio se hunde un poco en cada aterrizaje
  const ul = ultimoAterrizaje(t); CAJ[1].g.position.y = PY - 0.02 * Math.exp(-14 * Math.max(0, t - ul)) * (t >= ul ? 1 : 0);
}
// estado del pueblo (acumulativo): copia del pueblo, perros, perros alrededor de la alcaldesa, tamaño del celular
const perrosVis = t => t >= T_PERRO && t < g21[1];
const copiasVis = t => t >= T_COPIA && t < g21[0];
const telEscala = t => (t < g21[2] ? 1 : Math.max(0.001, 1 - EASE.out(clamp((t - g21[2]) / 0.12, 0, 1))));

// ---- Lola sobre el celular: aterrizajes ----
const CAJA = { x: PH.x, z: ZT, y: TY };
const TECLAS = (() => { const ws = W_(4), q = Math.max(0, ws.findIndex(w => /^["“]/.test(w.text))), n = TX.base.split(' ').length;
  return Array.from({ length: n }, (_, j) => ({ t: (ws[q + j] || ws[ws.length - 1]).start, x: PH.x - 0.48 + j * (0.96 / (n - 1)), z: ZK, y: PY })); })();
const ATERR = [{ t: F[4].start + 0.05, x: PH.x - 0.6, z: ZK + 0.05, y: PY }, ...TECLAS, { t: T_MEDIO4, ...CAJA },
  ...TOQUES.filter(q => q.cad < 3 || true).map(q => ({ t: q.t, ...CAJA })), { t: T_MEDIO12, ...CAJA },
  { t: T_BORRAR, x: XB, z: ZB, y: PY }, { t: E.palabra(20, 'teclado', 'keyboard'), ...CAJA }].sort((a, b) => a.t - b.t);
function ultimoAterrizaje(t) { let u = -9; for (const a of ATERR) if (a.t <= t) u = a.t; for (const g of g21) if (g <= t) u = Math.max(u, g); return u; }
/** Posición de Lola sobre el celular (con el saltito entre aterrizajes). */
function lolaTel(t) {
  const SUBE = 0.24; let prev = { x: LP.x, z: LP.z, y: 0 }, i = 0;
  for (; i < ATERR.length && ATERR[i].t <= t; i++) prev = ATERR[i];
  const nx = ATERR[i]; let x = prev.x, z = prev.z, y = prev.y, aire = 0;
  if (nx && t > nx.t - SUBE) { const u = (t - (nx.t - SUBE)) / SUBE, e = EASE.inOut(u); x = lerp(prev.x, nx.x, e); z = lerp(prev.z, nx.z, e); y = lerp(prev.y, nx.y, u); aire = sin(PI * u) ** 0.8 * (nx.t - prev.t < 0.3 ? 0.08 : 0.15); }
  const cae = prev.t !== undefined ? Math.max(0, 1 - (t - prev.t) / 0.12) : 0;
  return { x, z, y: y + aire, aire, crouch: 0.22 * sin(PI * 0.5 * cae) * (prev.t !== undefined ? 1 : 0), cae };
}
function poseSalto(t, st, extra = {}) {
  const a = clamp(st.aire / 0.15, 0, 1);
  return { ...ANIM.idle(t), armL: [-0.3 - 0.5 * a, 0, 0.35 + 0.9 * a], armR: [-0.3 - 0.5 * a, 0, -0.35 - 0.9 * a], crouch: st.crouch, squash: 1 - 0.08 * st.cae + 0.04 * a,
    legL: [0.3 * a, 0, 0.05], legR: [0.35 * a, 0, -0.05], head: [0.12 - 0.08 * a, 0, 0.03 * sin(t * 4)], ...extra };
}
const lolaEnTel = (t, cara = 'picara', extra = {}) => { const st = lolaTel(t); put(lola, st.x, st.z, 0, st.y); lola.setFace(cara); lola.pose(poseSalto(t, st, extra)); return st; };

// ================================================ AYUDANTES DE PLANO (de itt_espera) ================================================
const abrir = c => { const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]); return d < 1.9 && c.fov ? { ...c, fov: c.fov * (1 + 0.14 * clamp((1.9 - d) / 0.6, 0.4, 1)) } : c; };
const aire = c => ({ ...c, pos: [c.pos[0], c.pos[1] + 0.11, c.pos[2]], look: [c.look[0], c.look[1] + 0.11, c.look[2]] });
const plano = d => { if (Array.isArray(d.cam)) d.cam = d.cam.map(c => (c && c.pos && c.look && !c.cara ? (d.zoom === 1 ? abrir(c) : aire(abrir(c))) : c));
  const on0 = d.on, post0 = d.post;
  d.on = (t, u, kk, dd) => { mundo(t, d); if (on0) on0(t, u, kk, dd); };
  d.post = (t, u, kk, dd) => { if (post0) post0(t, u, kk, dd); nube.update(t); };
  return E.plano(d); };
const LOLA_CARA = 1.1;
function cara(p, { d = 1.7, lado = 0.25, alto = 1.06, fov = 40, acerca = 0.16, yaw = 0, sube = 0, y0 = 0 } = {}) {
  d = Math.max(d, 1.68); const hh = d * E.alejar * Math.tan(fov * PI / 360), mira = LOLA_CARA - 0.45 * hh + sube + y0;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, alto + y0, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, mira, p.z], fov, cara: true }, { pos: P(Math.max(1.68, d - acerca), lado * 0.85), look: [p.x, mira + 0.004, p.z], fov, cara: true }];
}
function viaje(a, b, e) { return { pos: a.pos.map((v, i) => lerp(v, b.pos[i], e)), look: a.look.map((v, i) => lerp(v, b.look[i], e)), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll || 0, b.roll || 0, e) }; }
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });

// ================================================ EL PUEBLO (estado según t) ================================================
/** Vecinos en su lugar con el celular en la oreja, hablando. quietos: índices que no se tocan (los posa el plano). */
function pueblo(t, { quietos = [], mira = null } = {}) {
  GENTE.forEach(([c, x, z, yaw], i) => { if (quietos.includes(i)) return;
    put(c, x, z, mira ? Math.atan2(mira.x - x, mira.z - z) : yaw); habla(c, t, i * 1.7, ['feliz', 'neutral', 'sorprendida'][i % 3]);
    c.pose({ ...ANIM.idle(t, i * 1.3), ...OREJA(t, i), lean: 0.03 * sin(t * 1.1 + i) }); });
}
const celsPost = (idx = null) => GENTE.forEach(([c], i) => { if (idx && !idx.includes(i)) return; celOreja(cels[i], c); });
/** Dónde está el perro i a tiempo t (al lado del dueño; desde T_RODEA corre a rodear a la alcaldesa). */
function perroEn(i, t) {
  const [, x, z, yaw] = GENTE[i];
  const lado = { x: x + 0.42 * cos(yaw), z: z - 0.42 * sin(yaw) + 0.18 };
  if (i === IP.alc) return { x: MA.x + 0.55, z: MA.z + 0.45, yaw: -0.4, walk: null };
  if (t < T_RODEA) return { ...lado, yaw: yaw + 0.3 * sin(i), walk: null };
  const n = i < IP.alc ? i : i - 1, a = n / 11 * 2 * PI + 0.3, R = 0.8, dst = { x: MA.x + R * sin(a), z: MA.z + R * cos(a) };
  const u = clamp((t - T_RODEA - 0.04 * n) / 0.9, 0, 1), e = EASE.inOut(u);
  const px = lerp(lado.x, dst.x, e), pz = lerp(lado.z, dst.z, e), d = Math.hypot(dst.x - lado.x, dst.z - lado.z) * e;
  const yaw2 = u < 1 ? Math.atan2(dst.x - lado.x, dst.z - lado.z) : Math.atan2(MA.x - dst.x, MA.z - dst.z);
  return { x: px, z: pz, yaw: yaw2, walk: u > 0 && u < 1 ? d / PERROS[i].stride(0.7) : null };
}
const T_POOF = i => T_PERRO + 0.06 * i;
function perros(t) {
  const vis = perrosVis(t);
  PERROS.forEach((p, i) => { const q = perroEn(i, t), on = vis && t >= T_POOF(i); p.g.position.set(q.x, 0, q.z); p.g.rotation.y = q.yaw; p.g.scale.setScalar(on ? Math.max(0.001, EASE.back(clamp((t - T_POOF(i)) / 0.25, 0, 1))) : 0.001);
    p.anim(t, { walk: q.walk, swing: 0.7, wag: 0.8, ladra: t >= T_HABLA ? 0.6 + 0.4 * sin(t * 3 + i) : 0, mira: [t >= T_RODEA ? 0.15 : 0.05, 0] }); });
  ANI2.forEach((h, j) => { const a = j / ANI2.length * 2 * PI + 0.1, R = 1.35; h.position.set(MA.x + R * sin(a), 0.012 * Math.abs(sin(t * 9 + j)), MA.z + R * cos(a)); h.rotation.y = Math.atan2(-sin(a), -cos(a)); });
}
// la copia del pueblo (plazas y casas apiladas): dos copias del decorado sin luces ni piso grande
const COPIAS = [];
{ const H = 3.55, pura = plz.group.clone(true), sacar = [];
  pura.traverse(o => { if (o.isLight) sacar.push(o); else if (o.isMesh) { o.geometry.computeBoundingSphere(); const s = o.getWorldScale(_a); if (o.geometry.boundingSphere.radius * Math.max(s.x, s.y, s.z) > 5) sacar.push(o); } });
  sacar.forEach(o => o.parent && o.parent.remove(o));
  [1, 2].forEach(n => { const c = n === 1 ? pura : pura.clone(true);
    c.visible = false; c.position.set(0.25 * n, H * n, -0.2 * n); c.rotation.y = 0.04 * n; c.userData.y = H * n;
    plz.group.add(c); COPIAS.push(c); }); }
const T_COP = [T_COPIA + 0.05, T_COPIA + 0.45];
function mundo(t, d = {}) {
  pantallaEn(t); const ver = d.ver || [];
  tel.visible = ver.includes(tel) && t >= T_TEL; tel.scale.setScalar(telEscala(t));
  telChico.visible = ver.includes(telChico) && t >= g21[2]; telChico.position.set(PH.x + 0.12, 0, ZT + 0.1); telChico.rotation.y = 0.3;
  COPIAS.forEach((c, n) => { const t0 = T_COP[n]; c.visible = copiasVis(t) && t >= t0; const u = clamp((t - t0) / 0.35, 0, 1); c.position.y = c.userData.y + 3.5 * (1 - EASE.out(u)) * (1 - u * 0) ; });
}
/** Llamar en on() de cada plano del pueblo con perros: los muestra/posa (deben estar en `ver`). */
const VER_P = [...PERROS.map(p => p.g)];

// ================================================ PLANOS ================================================
// 0 · "En este pueblo todos hablan por celular al mismo tiempo…"  (la plaza llena: todos con el celular en la oreja, hablando a la vez;
//     globos encimados; Lola, sin celular, salta la soga en medio)
const T_A = g2[0] - 0.06 - 1.0, V0 = Math.round(1.7 * (g2[0] - 0.06));
const phLola = t => (t <= T_A ? faseSoga(t) : -2 * PI * vueltasTrio(t, g2, V0, tt => lerp(1.7 * T_A, V0, (tt - T_A) / (g2[0] - 0.06 - T_A))));
const lolaSalta = (t, c = 'picara') => { put(lola, LZ0.x, LZ0.z, 0.15); lola.setFace(c); lola.pose(saltaSoga(t, { eyes: [0.2, -0.35] }, phLola(t))); };
const sogaPost = t => sogaEn(lola, phLola(t), 0);
const GLH = [[1, 0.0], [3, 0.12], [4, 0.25], [0, 0.35], [7, 0.5], [2, 0.6], [9, 0.72], [6, 0.85], [8, 0.95]];   // [vecino, cuándo aparece]
const globosCharla = (t, t0, idx = null, s = 0.85) => GLH.forEach(([v, d], j) => { if (idx && !idx.includes(v)) { gH[j].visible = false; return; }
  pop(gH[j], TODOS[v], t, t0 + d, Infinity, { sube: 0.08, lado: (j % 2 ? -0.12 : 0.12), s }); gH[j].rotateZ(0.06 * sin(t * 3 + j)); });
const T_MENOS = E.palabra(0, 'menos', 'except') - 0.03;
const T_MT = E.palabra(0, 'mismo', 'same') - 0.1;
plano({ t: 0, set: plz, cast: [lola, ...TODOS], ver: [soga, ...cels, ...gH],
  on(t) { pueblo(t); lolaSalta(t); }, post(t) { sogaPost(t); celsPost(); globosCharla(t, 0.02); },
  cam: [{ pos: [1.0, 2.3, 8.4], look: [1.2, 0.95, 2.0], fov: 50 }, { pos: [0.9, 2.2, 8.0], look: [1.2, 0.95, 2.0], fov: 50 }] });
sfx(0.05, 'pop', 0.3); [0.12, 0.25, 0.35, 0.5, 0.6].forEach(d => sfx(d + 0.02, 'pop', 0.16));
// 0' · "…al mismo tiempo…"  (más cerca: tres vecinos que hablan uno encima del otro)
plano({ t: T_MT, set: plz, cast: [lola, ...TODOS], ver: [soga, ...cels, ...gH],
  on(t) { pueblo(t); lolaSalta(t); }, post(t) { sogaPost(t); celsPost(); globosCharla(t, T_MT - 1, [4, 3, 2, 9, 7], 0.75); },
  cam: [{ pos: [0.9, 1.5, 6.4], look: [0.9, 1.1, 2.2], fov: 42 }, { pos: [0.9, 1.5, 6.2], look: [0.9, 1.1, 2.2], fov: 42 }] });
// 0b · "…menos yo."  (Lola, sin celular, salta la soga; detrás todos hablan)
plano({ t: T_MENOS, set: plz, cast: [lola, ...TODOS], ver: [soga, ...cels],
  on(t) { pueblo(t); lolaSalta(t, t > T_MENOS + 0.3 ? 'picara' : 'feliz'); }, post(t) { sogaPost(t); celsPost(); },
  cam: t => ({ pos: [LZ0.x + 0.5, 1.0, LZ0.z + 2.5], look: [LZ0.x, 0.7, LZ0.z - 0.1], fov: 42 }) });
sfx(T_MENOS, 'whoosh', 0.4);
// 1 · "Yo hago esto."  (bajo y de costado: los pies y la soga; atrás, el pueblo al teléfono)
plano({ t: F[1].start, set: plz, cast: [lola, ...TODOS], ver: [soga, ...cels],
  on(t) { pueblo(t); lolaSalta(t, 'feliz'); }, post(t) { sogaPost(t); celsPost(); },
  cam: [{ pos: [LZ0.x + 1.4, 0.5, LZ0.z + 1.8], look: [LZ0.x, 0.62, LZ0.z], fov: 46 }, { pos: [LZ0.x + 1.3, 0.52, LZ0.z + 1.7], look: [LZ0.x, 0.63, LZ0.z], fov: 46 }] });
for (let n = 0; n < 6; n++) { const tt = F[1].start + n / 1.7; if (tt < g2[0] - 0.3) sfx(tt, 'tap', 0.14); }
// 2 · "¡Huss huss huss!"  (HUSS SINCRONIZADO: un salto de soga por huss; cortes y globos EN los ataques; el pueblo se da vuelta y la mira)
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
  const Gs = husses(i), gs = golpesHuss(inicioTrioHuss(Gs));
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.3); });
  cams.forEach((cam, j) => plano({ ...base, t: gs[j], cam, golpes: [[gs[j], amp]], on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  return { Gs, gs };
}
{ const loc = (ox, y, oz) => [LZ0.x + ox, y, LZ0.z + oz];
  trioHuss(2, { set: plz, cast: [lola, ...TODOS], ver: [soga, ...cels, ...gL] }, [
    cara(LZ0, { d: 1.7, lado: 0.45, fov: 42, acerca: 0.12, yaw: 0.15 }),
    [{ pos: loc(1.25, 1.0, 1.35), look: loc(0.05, 0.8, -0.3), fov: 48 }, { pos: loc(1.15, 1.0, 1.25), look: loc(0.05, 0.81, -0.3), fov: 48 }],
    cara(LZ0, { d: 2.1, lado: 0.65, fov: 44, alto: 1.15, acerca: 0.2, yaw: 0.15 }),
  ], (t, j) => { pueblo(t, { mira: t > g2[0] ? LZ0 : null }); put(lola, LZ0.x, LZ0.z, 0.15); lola.setFace('grito'); lola.pose(saltaTrio(t, g2, phLola(t))); },
  (t, j) => { sogaEn(lola, phLola(t), colgar(t, g2)); celsPost(); gL.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(gL[j], lola, t, g2[j] - 0.03, Infinity, { sube: 0.1, lado: j === 1 ? -0.18 : 0.14, s: 0.8 + 0.06 * j }); }); }

// 3 · "Hoy encontré un celular gigante en la plaza."  (camina hasta él; grúa: Lola chiquita al lado de un celular enorme, tirado en el piso)
const T3 = F[3].start, T_GIG = E.palabra(3, 'gigante', 'giant');
const caminaA = (t, t0, de, a, extra = {}) => { const dx = a.x - de.x, dz = a.z - de.z, L = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz);
  const w = ANIM.walkStop(lola, t, t0, L, { vel: 1.3 }); const e = L > 0 ? w.dist / L : 1; put(lola, de.x + dx * e, de.z + dz * e, w.done ? 0 : yaw);
  lola.pose(w.done ? { ...lolaIdle(t), ...ANIM.brake(t, t0 + w.T), ...extra } : { ...w.pose, ...extra }); return w; };
plano({ t: T3, set: plz, cast: [lola, ...TODOS], ver: [tel, soga, ...cels],
  on(t, u, kk) { pueblo(t); const w = caminaA(t, T3 - 0.1, LZ0, LP, { head: [0.25, 0.3, 0] }); lola.setFace(t > T_GIG ? 'sorprendida' : 'neutral'); },
  post(t) { sogaEn(lola, 0, 1); celsPost(); },
  cam: [{ pos: [PH.x + 1.6, 3.4, PH.z + 5.0], look: [PH.x + 0.4, 0.2, PH.z + 0.6], fov: 50 }, { pos: [PH.x + 1.0, 4.2, PH.z + 4.6], look: [PH.x + 0.2, 0.1, PH.z + 0.4], fov: 52 }] });
for (let n = 0; n < 4; n++) sfx(T3 + 0.1 + n * 0.3, 'step', 0.25); sfx(T_GIG, 'boom', 0.2);

// 4 · "Escribí 'En este pueblo todos' y toqué la del medio."  (salta de tecla en tecla; la frase aparece en la pantalla; aterriza en la del medio)
const T_ESC = TECLAS[0].t;
plano({ t: F[4].start, set: plz, cast: [lola, ...TODOS], ver: [tel, ...cels],
  on(t) { pueblo(t); lolaEnTel(t, 'picara', { eyes: [0, -0.4] }); }, post() { celsPost(); },
  cam: [{ pos: [PH.x + 0.3, 3.9, PH.z + 3.2], look: [PH.x, 0.1, PH.z + 0.35], fov: 52 }, { pos: [PH.x + 0.25, 3.7, PH.z + 3.0], look: [PH.x, 0.1, PH.z + 0.35], fov: 52 }] });
TECLAS.forEach(q => sfx(q.t, 'tap', 0.35));
const T_MED_CORTE = T_MEDIO4 - 0.4;
plano({ t: T_MED_CORTE, set: plz, cast: [lola], ver: [tel, barra],
  on(t) { lolaEnTel(t, 'picara'); },
  post(t) { const s = sugsEn(t); barra.dibujar(fraseEn(t), s.sugs, s.lit, bell(t, T_MEDIO4 - 0.02, T_MEDIO4 + 0.25)).poner(camera, 0.6, 0.19); },
  cam: [{ pos: [PH.x - 0.6, 0.8, ZT + 2.4], look: [PH.x, 0.85, ZT], fov: 46 }, { pos: [PH.x - 0.55, 0.8, ZT + 2.25], look: [PH.x, 0.86, ZT], fov: 46 }] });
sfx(T_MEDIO4, 'thud', 0.35); sfx(T_MEDIO4 + 0.01, 'pop', 0.3);

// ---- las cadenas: un mini-plano por palabra, cortado EN el aterrizaje; la palabra sube y la barra la muestra ----
const CAM_CAD = [
  t => ({ pos: [PH.x + 0.6, 0.75, ZT + 2.4], look: [PH.x, 0.85, ZT], fov: 46 }),                     // bajo, de frente
  t => ({ pos: [PH.x - 1.9, 1.5, ZT + 1.9], look: [PH.x, 0.85, ZT - 0.1], fov: 46 }),              // de costado, alto
  t => ({ pos: [PH.x + 0.2, 3.5, ZT + 2.2], look: [PH.x, 0.1, ZT - 0.6], fov: 50 }),                // desde arriba: la frase en la pantalla
  t => ({ pos: [PH.x + 1.8, 1.0, ZT + 1.6], look: [PH.x, 0.85, ZT], fov: 44 }),                   // de tres cuartos
];
const caraCad = ['sorprendida', 'picara', 'feliz', 'picara', 'sorprendida', 'enojada'];
TOQUES.forEach((q, n) => {
  const cam = CAM_CAD[(n + q.cad) % CAM_CAD.length];
  plano({ t: q.t - 0.02, set: plz, cast: [lola], ver: [tel, barra, flot],
    on(t) { lolaEnTel(t, q.cad === 3 && q.n > 2 ? 'sorprendida' : caraCad[(q.n + q.cad) % caraCad.length]); },
    post(t) { const s = sugsEn(t); barra.dibujar(fraseEn(t), s.sugs, s.lit, bell(t, q.t - 0.02, q.t + 0.25)).poner(camera, 0.6, 0.19); palabraFlota(q.palabra, t, q.t); },
    cam: [cam(q.t), { ...cam(q.t), pos: cam(q.t).pos.map((v, i) => v + (cam(q.t).look[i] - v) * 0.06) }] });
  sfx(q.t, 'thud', 0.3); sfx(q.t + 0.01, 'pop', 0.35);
});

// ---- 6 · "Y a todos les apareció un perro."  (¡puf! un perro al lado de cada vecino) ----
const PUF = (t0, i) => { const q = perroEn(i, t0); nube.puf(t0, [q.x, 0.2, q.z], { n: 7, r: 0.3, size: 0.12, sube: 0.25 }); };
PERROS.forEach((p, i) => PUF(T_POOF(i), i)); PERROS.forEach((p, i) => i % 3 === 0 && sfx(T_POOF(i), 'puff', 0.3));
plano({ t: T_PERRO - 0.02, set: plz, cast: TODOS, ver: [...cels, ...VER_P],
  on(t) { pueblo(t); perros(t); }, post() { celsPost(); },
  cam: [{ pos: [1.4, 2.4, 7.6], look: [1.5, 0.6, 1.6], fov: 50 }, { pos: [1.2, 2.3, 7.1], look: [1.5, 0.6, 1.6], fov: 50 }] });
plano({ t: F[6].start + 0.6 * (F[6].end - F[6].start), set: plz, cast: TODOS, ver: [...cels, ...VER_P],
  on(t) { pueblo(t, { quietos: [3, 4] }); perros(t);
    [[3, vec[3]], [4, vec[4]]].forEach(([i, c]) => { const [, x, z, yaw] = GENTE[i]; put(c, x, z, yaw + 0.6); c.setFace('sorprendida'); c.pose({ ...ANIM.idle(t, i), ...OREJA(t, i), head: [0.35, 0.5, 0] }); }); },
  post() { celsPost(); },
  cam: [{ pos: [1.2, 1.0, 5.0], look: [1.1, 0.55, 2.9], fov: 46 }, { pos: [1.15, 0.98, 4.8], look: [1.1, 0.56, 2.9], fov: 46 }] });
// 7 · "Al panadero, a la alcaldesa, al cartero."  (cada uno con su perro; tres planos en las tres palabras)
{ const P7 = [E.palabra(7, 'panadero', 'baker'), E.palabra(7, 'alcaldesa', 'mayor'), E.palabra(7, 'cartero', 'mailman')];
  [[IP.pana, 0.6], [IP.alc, -0.5], [IP.cart, 0.5]].forEach(([i, lado], n) => { const [c, x, z, yaw] = GENTE[i], q = perroEn(i, P7[n]);
    plano({ t: n === 0 ? F[7].start : P7[n] - 0.08, set: plz, cast: TODOS, ver: [...cels, ...VER_P],
      on(t) { pueblo(t, { quietos: [i] }); perros(t); put(c, x, z, yaw + 0.25); c.setFace(n === 1 ? 'sorprendida' : 'feliz'); c.pose({ ...ANIM.idle(t, i), ...OREJA(t, i), head: [0.3, -0.4 * Math.sign(lado), 0] }); },
      post() { celsPost(); },
      cam: [{ pos: [(x + q.x) / 2 + lado * 1.2, 0.95, (z + q.z) / 2 + 1.9], look: [(x + q.x) / 2, 0.62, (z + q.z) / 2], fov: 44 }, { pos: [(x + q.x) / 2 + lado * 1.1, 0.93, (z + q.z) / 2 + 1.75], look: [(x + q.x) / 2, 0.63, (z + q.z) / 2], fov: 44 }] });
    sfx(P7[n] + 0.02, 'pop', 0.22); }); }
// 8 · "Hasta Tito tenía uno. Más grande que él."  (Tito con correa en el pico; el perro es enorme al lado de una paloma)
{ const T_MAS = E.palabra(8, 'más', 'bigger') - 0.06;
  const titoP = t => { tito.g.position.set(TT.x, 0, TT.z); tito.g.rotation.y = -0.5; tito.anim(t, { mira: [0.25, 0.3], picotea: 0 });
    perroTito.g.position.set(TT.x + 0.42, 0, TT.z - 0.12); perroTito.g.rotation.y = -0.9; perroTito.g.scale.setScalar(1);
    perroTito.anim(t, { sit: 0.8, wag: 1, mira: [0.3, 0.5], tilt: 0.15 * sin(t * 2) }); };
  const corr = () => { tito.hd.localToWorld(_a.set(0, 0.035 * 1.45, 0.08 * 1.45)); perroTito.collar(_b); correa.tensar(_a.clone(), _b.clone(), 0.06); };
  plano({ t: F[8].start, set: plz, cast: [], ver: [tito.g, perroTito.g, correa.grupo],
    on(t) { titoP(t); }, post: corr,
    cam: [{ pos: [TT.x + 0.15, 0.55, TT.z + 1.55], look: [TT.x + 0.2, 0.3, TT.z - 0.05], fov: 44 }, { pos: [TT.x + 0.12, 0.53, TT.z + 1.4], look: [TT.x + 0.2, 0.3, TT.z - 0.05], fov: 44 }] });
  plano({ t: T_MAS, set: plz, cast: [], ver: [tito.g, perroTito.g, correa.grupo],
    on(t) { titoP(t); perroTito.anim(t, { sit: 0.8, wag: 1, mira: [-0.2, 0.9], ladra: bell(t, T_MAS + 0.3, T_MAS + 0.9) }); },
    post: corr,
    cam: [{ pos: [TT.x - 0.35, 0.12, TT.z + 0.75], look: [TT.x + 0.25, 0.45, TT.z - 0.05], fov: 50 }, { pos: [TT.x - 0.3, 0.12, TT.z + 0.68], look: [TT.x + 0.25, 0.48, TT.z - 0.05], fov: 50 }] });
  sfx(F[8].start + 0.1, 'whoosh', 0.22); sfx(T_MAS + 0.35, 'pop', 0.3); }

// 10 · "Y los perros empezaron a hablar."  (un perro habla: globo; su dueña lo mira con el celular en la oreja)
const globosPerros = (t, t0, idx, s = 0.8) => idx.forEach((i, j) => { const b = gP[j % gP.length]; pop(b, PERROS[i], t, t0 + 0.12 * j, Infinity, { sube: 0.03, lado: j % 2 ? -0.06 : 0.06, s }); b.rotateZ(0.05 * sin(t * 4 + j)); });
plano({ t: T_HABLA - 0.02, set: plz, cast: TODOS, ver: [...cels, ...VER_P, ...gP],
  on(t) { pueblo(t, { quietos: [3] }); perros(t); const [c, x, z, yaw] = GENTE[3]; put(c, x, z, yaw + 0.7); c.setFace(t > T_HABLA + 0.4 ? 'sorprendida' : 'hablando'); c.pose({ ...ANIM.idle(t, 3), ...OREJA(t, 3), head: [0.4, 0.2, 0] }); },
  post(t) { celsPost(); globosPerros(t, T_HABLA + 0.15, [3], 0.9); gP.forEach((b, j) => { if (j) b.visible = false; }); },
  cam: (t, u, kk) => { const q = perroEn(3, t); return viaje({ pos: [q.x + 0.25, 0.45, q.z + 1.2], look: [q.x - 0.1, 0.5, q.z - 0.1], fov: 46 }, { pos: [q.x + 0.15, 0.48, q.z + 1.05], look: [q.x - 0.1, 0.52, q.z - 0.1], fov: 46 }, kk); } });
sfx(T_HABLA + 0.15, 'pop', 0.4);
// 11 · "Todos a la vez. Igual que sus dueños."  (plano general: todos los perros y todos los dueños hablando, globos por todos lados)
plano({ t: F[11].start, set: plz, cast: TODOS, ver: [...cels, ...VER_P, ...gP, ...gH],
  on(t) { pueblo(t); perros(t); },
  post(t) { celsPost(); globosPerros(t, F[11].start - 0.6, [0, 1, 2, 3, 4, 7, 9, 10], 0.7); globosCharla(t, F[11].start - 0.9, [1, 3, 4, 7, 9, 0], 0.7); },
  cam: [{ pos: [1.6, 1.9, 7.0], look: [1.6, 0.75, 1.9], fov: 48 }, { pos: [1.45, 1.8, 6.6], look: [1.6, 0.75, 1.9], fov: 48 }] });
[0, 0.15, 0.3, 0.45].forEach(d => sfx(F[11].start + d, 'pop', 0.18));
// 12 · "Toqué la del medio otra vez."  (vuelve al celular, salta en la del medio; desde arriba)
plano({ t: F[12].start, set: plz, cast: [lola, ...TODOS], ver: [tel, ...cels, ...VER_P, barra],
  on(t) { pueblo(t); perros(t); lolaEnTel(t, 'picara'); },
  post(t) { celsPost(); const s = sugsEn(t); barra.dibujar(fraseEn(t), s.sugs, s.lit, bell(t, T_MEDIO12, T_MEDIO12 + 0.25)).poner(camera, 0.6, 0.19); },
  cam: [{ pos: [PH.x + 1.9, 2.0, ZT + 2.4], look: [PH.x + 0.2, 0.5, ZT - 0.2], fov: 48 }, { pos: [PH.x + 1.75, 1.95, ZT + 2.2], look: [PH.x + 0.2, 0.5, ZT - 0.2], fov: 48 }] });
sfx(T_MEDIO12, 'thud', 0.3);

// 14 · "Y todos los perros rodearon a la alcaldesa."  (corren hacia ella desde todos lados)
const VER_R = [...cels.filter((_, i) => i !== 3), ...VER_P, ...gR], SIN3 = TODOS.filter(c => c !== vec[3]);
const globosRodea = (t, t0, s = 0.72) => gR.forEach((b, j) => { const i = [0, 2, 4, 6, 8, 10][j]; pop(b, PERROS[i], t, t0 + 0.13 * j, Infinity, { sube: 0.04, lado: 0, s }); b.rotateZ(0.06 * sin(t * 4 + j)); });
plano({ t: T_RODEA - 0.02, set: plz, cast: SIN3, ver: VER_R,
  on(t) { pueblo(t, { quietos: [IP.alc] }); perros(t); put(alc, MA.x, MA.z, -0.2); alc.setFace(t > T_RODEA + 0.5 ? 'sorprendida' : 'hablando'); alc.pose({ ...ANIM.idle(t, 2), ...OREJA(t, 2), head: [0.2, 0.3 * sin(t * 3), 0] }); },
  post(t) { celsPost(); gR.forEach(b => (b.visible = false)); },
  cam: [{ pos: [MA.x - 0.4, 2.6, MA.z + 4.2], look: [MA.x - 0.2, 0.4, MA.z + 0.6], fov: 52 }, { pos: [MA.x - 0.3, 2.9, MA.z + 3.8], look: [MA.x, 0.4, MA.z + 0.2], fov: 52 }] });
for (let n = 0; n < 6; n++) sfx(T_RODEA + n * 0.14, 'step', 0.25);
// 15 · "Cuarenta perros hablándole al mismo tiempo."  (desde arriba: la alcaldesa en el medio de dos rondas de perros que le hablan)
plano({ t: F[15].start, set: plz, cast: SIN3, ver: [...VER_R, anillo2],
  on(t) { pueblo(t, { quietos: [IP.alc] }); perros(t); put(alc, MA.x, MA.z, -0.2); alc.setFace('sorprendida'); alc.pose({ ...ANIM.idle(t, 2), armL: [-0.3, 0, 2.4 + 0.1 * sin(t * 8)], armR: [-0.3, 0, -2.4 - 0.1 * sin(t * 8)], head: [-0.25, 0.25 * sin(t * 5), 0] }); },
  post(t) { celsPost(); globosRodea(t, F[15].start - 0.2); },
  cam: [{ pos: [MA.x - 0.6, 4.2, MA.z + 2.4], look: [MA.x, 0.3, MA.z], fov: 50 }, { pos: [MA.x - 0.55, 3.8, MA.z + 2.15], look: [MA.x, 0.3, MA.z], fov: 50 }] });
[0, 0.13, 0.26, 0.39, 0.52, 0.65].forEach(d => sfx(F[15].start - 0.2 + d, 'pop', 0.16));

// 17 · "Y el pueblo se copió a sí mismo."  (desde lejos: la plaza entera cae encima de la plaza, dos veces)
T_COP.forEach(t0 => { sfx(t0, 'whoosh', 0.35); sfx(t0 + 0.33, 'boom', 0.25); });
plano({ t: T_COPIA - 0.02, set: plz, cast: TODOS, ver: [tel, ...cels, ...VER_P, anillo2], zoom: 1,
  on(t) { pueblo(t, { quietos: [IP.alc] }); perros(t); put(alc, MA.x, MA.z, -0.2); alc.setFace('sorprendida'); alc.pose({ ...ANIM.idle(t, 2), head: [-0.5, 0, 0] }); },
  post() { celsPost(); },
  cam: [{ pos: [2.0, 1.8, 12.4], look: [0.2, 4.0, -4.0], fov: 62 }, { pos: [1.9, 1.9, 11.8], look: [0.2, 4.3, -4.0], fov: 62 }] });
// 18 · "Casas arriba de casas." (las casas del fondo, apiladas)  "Plazas arriba de plazas." (mirando para arriba desde el medio)
{ const T_PLZ = E.palabra(18, 'plazas', 'squares') - 0.06;
  plano({ t: F[18].start, set: plz, cast: [lola], ver: [tel],
    on(t) { lolaEnTel(t, 'sorprendida', { head: [-0.4, 0, 0] }); },
    cam: [{ pos: [-2.0, 1.6, 3.5], look: [-5.0, 4.5, -16.0], fov: 52 }, { pos: [-2.0, 1.6, 3.2], look: [-4.6, 4.8, -16.0], fov: 52 }] });
  plano({ t: T_PLZ, set: plz, cast: [lola, ...TODOS], ver: [tel, ...cels, ...VER_P],
    on(t) { pueblo(t, { quietos: [IP.alc] }); perros(t); put(alc, MA.x, MA.z, -0.2); alc.pose(lolaIdle(t)); lolaEnTel(t, 'sorprendida', { head: [-0.6, 0, 0] }); },
    post() { celsPost(); },
    cam: [{ pos: [PH.x + 0.6, 0.35, ZT + 1.3], look: [PH.x - 0.4, 2.6, ZT - 2.0], fov: 60 }, { pos: [PH.x + 0.55, 0.35, ZT + 1.25], look: [PH.x - 0.4, 2.8, ZT - 2.0], fov: 60 }] });
  sfx(T_PLZ, 'whoosh', 0.25); }
// 19 · "El panadero se encontró con otro panadero."  (se señalan uno al otro)
{ const PP = { x: GENTE[IP.pana][1], z: GENTE[IP.pana][2] }, P2 = { x: PP.x - 0.85, z: PP.z + 0.1 };
  plano({ t: F[19].start, set: plz, cast: [pana, pana2, vec[1], vec[4]], ver: [cels[1], cels[4]],
    on(t, u, kk) { const yaw = Math.atan2(P2.x - PP.x, P2.z - PP.z); put(pana, PP.x, PP.z, yaw + 0.55); put(pana2, P2.x, P2.z, yaw + PI - 0.55);
      const d = EASE.back(lin(kk, 0.25, 0.45));
      [pana, pana2].forEach((c, n) => { c.setFace(kk > 0.25 ? 'sorprendida' : 'neutral'); c.pose({ ...ANIM.idle(t, n * 3), armR: [-1.5 * d, 0, -0.1], head: [0.05, 0.08 * sin(t * 5 + n), 0], lean: -0.05 * d }); });
      pueblo(t, { quietos: [0, 2, 3, 5, 6, 7, 8, 9, 10, 11] }); },
    post() { celOreja(cels[1], vec[1]); celOreja(cels[4], vec[4]); },
    cam: [{ pos: [(PP.x + P2.x) / 2 + 0.1, 1.15, PP.z + 3.2], look: [(PP.x + P2.x) / 2, 0.95, PP.z], fov: 44 }, { pos: [(PP.x + P2.x) / 2 + 0.08, 1.13, PP.z + 2.95], look: [(PP.x + P2.x) / 2, 0.95, PP.z], fov: 44 }] });
  sfx(F[19].start + 0.35 * (F[19].end - F[19].start), 'pop', 0.3); }
// 20 · "Intenté borrar." (salta en la de borrar: la frase se pone roja, no se borra)  "El teclado solo me sugería una palabra." (huss huss huss)
{ const T_TEC = E.palabra(20, 'el', 'the') - 0.05;
  plano({ t: F[20].start, set: plz, cast: [lola], ver: [tel, barra],
    on(t) { lolaEnTel(t, t > T_BORRAR + 0.1 ? 'enojada' : 'picara'); },
    post(t) { const s = sugsEn(t); barra.dibujar(fraseEn(t), s.sugs, -1, 0, t >= T_BORRAR - 0.02 && t < T_BORRAR + 0.4 ? 1 : 0).poner(camera, 0.6, 0.19); },
    cam: [{ pos: [XB + 1.3, 1.5, ZB + 2.3], look: [XB - 0.2, 0.8, ZB - 0.3], fov: 48 }, { pos: [XB + 1.2, 1.48, ZB + 2.15], look: [XB - 0.2, 0.81, ZB - 0.3], fov: 48 }] });
  sfx(T_BORRAR, 'thud', 0.35); sfx(T_BORRAR + 0.02, 'clang', 0.4);
  plano({ t: T_TEC, set: plz, cast: [lola], ver: [tel, barra],
    on(t) { lolaEnTel(t, 'sorprendida', { head: [0.35, 0, 0] }); },
    post(t) { const s = sugsEn(t); barra.dibujar(fraseEn(t), s.sugs, s.lit, 0).poner(camera, 0.6, 0.19); },
    cam: [{ pos: [PH.x + 0.3, 1.25, ZT + 1.9], look: [PH.x, 0.75, ZT - 0.2], fov: 48 }, { pos: [PH.x + 0.27, 1.23, ZT + 1.75], look: [PH.x, 0.76, ZT - 0.2], fov: 48 }] }); }

// 21 · "¡Huss huss huss!"  (HUSS SINCRONIZADO: tres saltos en la del medio, aterriza EN cada ataque; con cada uno el pueblo vuelve un paso:
//      1 se van las copias, 2 se van los perros, 3 el celular vuelve a su tamaño)
g21.forEach((g, n) => { if (n === 0) COPIAS.forEach(c => { const p = c.position; nube.puf(g, [0.2, c.userData.y, -3], { n: 10, r: 2.5, size: 0.6, sube: 0.8, dur: 0.7 }); });
  if (n === 1) PERROS.forEach((p, i) => { const q = perroEn(i, g); nube.puf(g, [q.x, 0.25, q.z], { n: 5, r: 0.25, size: 0.12, sube: 0.2 }); });
  if (n === 2) nube.puf(g, [PH.x, 0.2, PH.z], { n: 12, r: 1.2, size: 0.22, sube: 0.4 }); });
trioHuss(21, { set: plz, cast: [lola, ...TODOS], ver: [tel, telChico, ...cels, ...VER_P, anillo2, ...gL] }, [
  [{ pos: [PH.x + 0.9, 0.55, ZT + 2.6], look: [PH.x + 0.6, 2.2, ZT - 2.5], fov: 58 }, { pos: [PH.x + 0.85, 0.55, ZT + 2.5], look: [PH.x + 0.6, 2.25, ZT - 2.5], fov: 58 }],
  [{ pos: [PH.x - 1.2, 1.5, ZT + 2.6], look: [-0.2, 0.5, 0.8], fov: 56 }, { pos: [PH.x - 1.1, 1.48, ZT + 2.5], look: [-0.2, 0.51, 0.8], fov: 56 }],
  cara({ x: PH.x, z: ZT }, { d: 1.75, lado: 0.4, fov: 44, acerca: 0.12, y0: TY }),
], (t, j) => { pueblo(t, { quietos: t < g21[1] ? [IP.alc] : [] }); if (t < g21[1]) { put(alc, MA.x, MA.z, -0.2); alc.setFace('sorprendida'); alc.pose(lolaIdle(t)); } perros(t);
    const s = saltitoHuss(t, g21, { alto: 0.1, sube: 0.13, cae: 0.1, aplaste: 0.22 }), a = s.y / 0.1, base = t >= g21[2] ? lerp(TY, 0, clamp((t - g21[2]) / 0.08, 0, 1)) : TY;
    put(lola, CAJA.x, CAJA.z, 0, base + s.y); lola.setFace('grito');
    lola.pose({ ...ANIM.idle(t), armL: [-0.3, 0, 2.3 + 0.3 * a], armR: [-0.3, 0, -2.3 - 0.3 * a], crouch: s.crouch, squash: 1 + 0.04 * a - 0.09 * (s.crouch / 0.22), legL: [0.25 * a, 0, 0.05], legR: [0.3 * a, 0, -0.05], head: [0.05, 0, 0] }); },
(t, j) => { celsPost(); gL.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(gL[j], lola, t, g21[j] - 0.03, Infinity, { sube: 0.1, lado: [0.14, 0.1, -0.12][j], s: 0.8 + 0.06 * j }); }, { amp: 0.04, vol: 0.6 });
sfx(g21[2] + 0.02, 'whoosh', 0.35);
// 21' · después del trío: todo como siempre (todos al teléfono); Lola mira el celular chiquito a sus pies
plano({ t: g21[2] + 0.42, set: plz, cast: [lola, ...TODOS], ver: [telChico, ...cels, ...gH],
  on(t) { pueblo(t); put(lola, PH.x, ZT, 0.2); lola.setFace('picara'); lola.pose(lolaIdle(t, { head: [0.35, 0.2, 0] })); },
  post(t) { celsPost(); globosCharla(t, g21[2] + 0.45, [1, 3, 4, 7, 9], 0.75); },
  cam: [{ pos: [PH.x + 1.8, 2.0, ZT + 3.6], look: [PH.x + 0.7, 0.6, ZT - 0.8], fov: 52 }, { pos: [PH.x + 1.7, 2.1, ZT + 3.4], look: [PH.x + 0.7, 0.6, ZT - 0.8], fov: 52 }] });

// ================================================ A CÁMARA: ahora ustedes ================================================
const LF = { x: PH.x, z: ZT };
const FR = (o = {}) => cara(LF, { d: 1.75, lado: 0.05, sube: 0.05, ...o });
// 22 · "Ahora ustedes. Escriban 'En este pueblo todos' y toquen la del medio."  (te señala; arriba, la barra con tres "?" y un dedo que toca la del medio)
{ const T_TOQ = E.palabra(22, 'medio', 'middle'), T_ESC2 = E.palabra(22, 'escriban', 'type') - 0.05;
  plano({ t: F[22].start, set: plz, cast: [lola], frontal: true,
    on(t, u, kk) { put(lola, LF.x, LF.z, 0); lola.setFace('picara'); const d = EASE.back(lin(kk, 0, 0.3)); lola.pose(lolaIdle(t, { armR: [-1.5 * d, 0, 0.14 * d + 0.03 * sin(t * 10)], head: [0.02, 0, 0.06] })); },
    cam: FR({ d: 1.85 }) });
  plano({ t: T_ESC2, set: plz, cast: [lola], ver: [barra, dedo], frontal: true,
    on(t, u, kk) { put(lola, LF.x, LF.z, 0); lola.setFace(t > T_TOQ ? 'feliz' : 'picara'); lola.pose(lolaIdle(t, { armR: [-0.5, 0, -2.3 + 0.06 * sin(t * 6)], head: [-0.12, 0, 0.05] })); },
    post(t) { barra.dibujar(TX.base, TX.ayuda, t >= T_TOQ ? 1 : -1, bell(t, T_TOQ, T_TOQ + 0.3)).poner(camera, 0.6, 0.19);
      const e = EASE.inOut(lin(t, T_TOQ - 0.45, T_TOQ)), r = t > T_TOQ ? EASE.inOut(lin(t, T_TOQ + 0.15, T_TOQ + 0.6)) : 0;
      dedo.visible = t > T_TOQ - 0.45 && r < 1; enPantalla(dedo, camera, lerp(1.3, 0.02, e) + 1.4 * r, lerp(0.15, 0.47, e) - 0.3 * r, { dist: 0.5, escala: 0.42, rz: 1.15 }); },
    cam: FR({ d: 1.95, lado: -0.04, acerca: 0.1 }) });
  sfx(F[22].start + 0.03, 'whoosh', 0.35); sfx(T_TOQ, 'tap', 0.5); sfx(T_TOQ + 0.02, 'pop', 0.35); }
// 23 · "Lo que salga…" (A CÁMARA, pulgar arriba)  "…lo hacemos." (corte más cerca: guiño y señala abajo, a los comentarios)
{ const T_HAC = E.palabra(23, 'hacemos', 'make'), T_LO = Math.min(T_HAC - 0.12, F[23].start + 1.3);
  plano({ t: F[23].start, set: plz, cast: [lola], frontal: true,
    on(t, u, kk) { put(lola, LF.x, LF.z, 0); lola.setFace('picara'); const d = EASE.back(lin(kk, 0, 0.3));
      lola.pose(lolaIdle(t, { armR: [-1.1 * d, 0, -0.45 * d], head: [0, 0, 0.05 * sin(t * 2)] })); },
    cam: FR({ d: 2.1, lado: 0.08 }) });
  plano({ t: T_LO, set: plz, cast: [lola], frontal: true,
    on(t, u, kk) { put(lola, LF.x, LF.z, 0); lola.setFace(t > T_HAC ? 'guino' : 'picara'); const d = EASE.back(lin(t, T_HAC - 0.1, T_HAC + 0.15));
      lola.pose(lolaIdle(t, { armR: [-0.9 * d, 0, 0.35 * d], head: [0.12 * d, 0, -0.06] })); },
    cam: FR({ d: 1.75, lado: -0.03, acerca: 0.06 }) });
  sfx(F[23].start + 0.05, 'pop', 0.3); sfx(T_HAC, 'tap', 0.4); }

// ---- ningún plano de más de 2,4 s (como itt_espera) ----
{ const LIM = 2.4, P = E.planos; P.sort((a, b) => a.t - b.t);
  const dur = i => (i + 1 < P.length ? P[i + 1].t : k.timing.duration) - P[i].t;
  const nuevos = [];
  P.forEach((p, i) => { const D = dur(i); if (i === P.length - 1 || D <= LIM) return;
    const tm = p.t + D * 0.5, t0 = p.t;
    const base = (t) => { const u = t - t0, kk = clamp(u / D, 0, 1); if (typeof p.cam === 'function') return p.cam(t, u, kk, D);
      const [a, b] = p.cam; return viaje({ fov: 38, ...a }, { fov: a.fov ?? 38, ...b }, kk); };
    const z0 = p.zoom ?? E.alejar;
    nuevos.push({ ...p, t: tm, zoom: 1, entrar: p.entrar,
      on: p.on ? (t) => p.on(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      post: p.post ? (t) => p.post(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      cam: (t) => { const c = base(t); const L = c.look, d = c.pos.map((v, j) => (v - L[j]) * z0), dist = Math.hypot(...d);
        if (p.frontal) return { pos: [L[0] + d[0] * 1.14, L[1] + d[1] * 1.14 - 0.03, L[2] + d[2] * 1.14], look: [L[0], L[1] - 0.03, L[2]], fov: c.fov ?? 38, roll: 0 };
        const ang = 0.38, ca = cos(ang), sa = sin(ang), dx = d[0] * ca + d[2] * sa, dz = -d[0] * sa + d[2] * ca, ac = dist > 2.5 ? 0.78 + 0.04 * clamp((t - tm) / 1.2, 0, 1) : 1.08;
        return { pos: [L[0] + dx * ac, L[1] + d[1] * ac + 0.02, L[2] + dz * ac], look: L, fov: c.fov ?? 38, roll: c.roll || 0 }; } }); });
  nuevos.forEach(n => E.planos.push(n)); }

E.iniciar();
