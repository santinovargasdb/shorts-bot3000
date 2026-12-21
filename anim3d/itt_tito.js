// inthistown — itt_tito (11-dic, LARGO, parte 10): "En este pueblo todos tienen una mascota que habla… menos yo." (ES y EN)
// Todas las mascotas del pueblo hablan (el gato del panadero avisa cuándo sacar el pan, el loro de la alcaldesa le escribe los
// discursos, el perro del cartero lee las direcciones y opina, el pez del bingo canta los números). Tito, la paloma de Lola, nunca
// habló. Tarjetas, micrófono, clases con el gato; el concurso de mascotas que hablan, donde se ríen de él (trío de pisotones para
// tapar las risas). Esa noche, en el techo, Lola le pide perdón: nunca dijo nada, pero nunca se fue. Se levanta para irse y, atrás,
// escucha "huss": la única palabra que Tito escuchó toda su vida. La de ella. Solo para ella.
// Un plano por frase; los tríos son tres mini-planos cortados EN los ataques del huss fijo (golpesHuss). Todo sale de los tiempos de la voz.
// Los dos "huss" de Tito (frases 53 y 55) y el de la cola son otro archivo (más agudo y bajito): tiempos en episodes/<ep>/tito.json.
// RECORTE 21-dic (REGLAS_INVESTIGADAS §3, promesa/pago): 62 → 46 frases. Promesa en la frase nueva 3 ("el sábado tiene que hablar en el
// concurso. Delante de todos."), pago en la última ("Delante de todos, nunca. Solo para mí." + trío). Los números de frase de abajo son los
// VIEJOS: la tabla NUEVO los traduce; tito.json usa los nuevos (38 y 40). Copia del guion y la escena previos en el scratchpad tito_wk.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { plaza, calle, casaLola, panaderia, despacho, bingo, atril, cartel, prepararRender, PROPS, concursoCanino } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, hacia, posar, globo, sobre, globoPop, paloma, perro, veloRecuerdo, velo,
  golpesHuss, inicioTrioHuss, saltitoHuss, textoMundo } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { kiosco: 'KIOSCO', pan: 'PANADERÍA', alc: 'ALCALDESA', bingo: 'BINGO', escenario: 'MASCOTAS QUE HABLAN', poster: ['CONCURSO DE', 'MASCOTAS', 'QUE HABLAN', 'SÁBADO'],
  gato0: '¿QUÉ TAL?', loro0: '¡BUEN DÍA!', perro0: '¡HOLA, HOLA!', pez0: '¡QUÉ CALOR!', ya: '¡YA!', sacalo: '¡SÁCALO!', yaSacalo: '¡YA, SÁCALO!', noSaluda: '¡ESTE NO SALUDA!',
  b33: '¡33!', psst: 'pobre…', receta: 'HARINA, TRES HUEVOS, SAL…', guia: 'CALLE 1, CALLE 2, CALLE 3…', discurso: '¡QUERIDO PUEBLO…!', pan: 'PAN', hola: 'HOLA', lola: 'LOLA',
  planilla: ['MICHI', 'PACO', 'FIRULAIS', 'BURBUJA'], tito: 'TITO', mascota: 'MASCOTA', blabla: 'BLA BLA BLA…', repite: 'QUERIDO PUEBLO…', paloma: '¡LA PALOMA!', zz: 'z z z' },
  en: { kiosco: 'KIOSK', pan: 'BAKERY', alc: 'MAYOR', bingo: 'BINGO', escenario: 'TALKING PET CONTEST', poster: ['TALKING', 'PET', 'CONTEST', 'SATURDAY'],
  gato0: "HOW'S IT GOING?", loro0: 'GOOD MORNING!', perro0: 'HI THERE!', pez0: 'SO HOT!', ya: 'NOW!', sacalo: 'TAKE IT OUT!', yaSacalo: 'NOW, TAKE IT OUT!', noSaluda: 'THIS ONE NEVER WAVES!',
  b33: '33!', psst: 'poor thing…', receta: 'FLOUR, THREE EGGS, SALT…', guia: '1ST ST, 2ND ST, 3RD ST…', discurso: 'DEAR TOWN…!', pan: 'BREAD', hola: 'HI', lola: 'LOLA',
  planilla: ['WHISKERS', 'POLLY', 'BUDDY', 'BUBBLES'], tito: 'TITO', mascota: 'PET', blabla: 'BLAH BLAH BLAH…', repite: 'DEAR TOWN…', paloma: 'THE PIGEON!', zz: 'z z z' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1;
const DUR = k.timing.duration;
// ---- RECORTE 21-dic (regla promesa/pago): el guion nuevo tiene 46 frases; la escena sigue escrita con los números VIEJOS (0-61).
// NUEVO[vieja] = frase nueva. Las viejas que ya no están quedan después del final (sus planos y efectos no entran en el video).
const NUEVO = { 0: 0, 2: 1, 3: 2, 20: 3, 4: 4, 5: 5, 6: 6, 11: 7, 12: 8, 13: 9, 14: 10, 15: 11, 16: 12, 17: 13, 19: 14, 23: 15, 24: 16, 25: 17, 26: 18,
  29: 19, 30: 20, 31: 21, 32: 22, 34: 23, 35: 24, 36: 25, 37: 26, 38: 27, 39: 28, 40: 29, 42: 30, 45: 31, 46: 32, 48: 33, 49: 34, 50: 35, 51: 36,
  52: 37, 53: 38, 54: 39, 55: 40, 56: 41, 58: 42, 59: 43, 60: 44, 61: 45 };
{ const FN = F.slice(); F.length = 0; for (let j = 0; j < 62; j++) { const n = NUEVO[j]; F.push(n !== undefined ? FN[n] : { start: DUR + 10 + j, end: DUR + 10 + j, text: '' }); } }
const sfx = (t, ...a) => { if (t < DUR) k.sfx(t, ...a); };
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const TITO = await fetch(`/episodes/${EP}/tito.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const husses = i => (HUSS && HUSS[NUEVO[i]]) || E.palabras(i).map(w => w.start + 0.05);
const GS = i => golpesHuss(inicioTrioHuss(husses(i)));
const T_T53 = (TITO && TITO['38']) ?? F[53].start + 0.25, T_T55 = (TITO && TITO['40']) ?? F[55].start + 0.25;
const T_COLA = (TITO && TITO.cola) ?? Math.min(DUR - 0.75, GS(61)[2] + 0.55);
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); };
const sin = Math.sin, cos = Math.cos;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _v = new THREE.Vector3();
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const exacta = (i, ps, n = 0) => { const ws = E.palabras(i).filter(w => ps.includes(nrm(w.text))); return ws[n] ? ws[n].start : E.palabra(i, ...ps); };
const W = (i, es, en, n = 0, nen = n) => (ES ? exacta(i, [es], n) : exacta(i, [en], nen)) - 0.06;   // corte justo antes de esa palabra
const mitad = (i, f = 0.5) => F[i].start + f * (F[i].end - F[i].start);
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
const sacude = (t, gs, f = 40, d = 9) => gs.reduce((s, g) => (t >= g ? s + Math.exp(-d * (t - g)) * sin(f * (t - g)) : s), 0);
const hs = (i, q) => { const s = sin(i * 127.1 + q * 311.7) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
// el banco de la plaza que queda justo delante de la tarima del concurso (taparía al público) se esconde solo en este episodio
plz.group.traverse(o => { if (o.isGroup && Math.abs(o.position.x + 3.797) < 0.02 && Math.abs(o.position.z + 6.197) < 0.02) o.visible = false; });
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const des = E.set(despacho(scene, { cartel: TX.alc }));
const cal = E.set(calle(scene, { seed: 3 }));
const bin = E.set(bingo(scene, { cartel: TX.bingo }));
const cuD = E.set(casaLola(scene, {}));
// EL TECHO de la casa de Lola: una azotea armada arriba de la calle (de noche y al atardecer), con la luna y estrellas
const RY = 2.6, RZ = 2.2;
function techo(noche) {
  const s = calle(scene, { noche, seed: 3 }), g = new THREE.Group();
  // los cables entre farolas pasan por arriba de la azotea: se esconden (solo en estos dos sets)
  s.group.children.forEach(o => { if (o.isMesh && o.geometry.type === 'TubeGeometry' && Math.abs((o.geometry.parameters.radius ?? 0) - 0.018) < 1e-4) o.visible = false; });
  s.group.add(g);
  const pared = noche ? 0x8f8fc0 : 0xf2c7a5, borde = noche ? 0xc9c3dd : 0xfff3df;
  g.add(rbox(6.4, RY, 3.8, pared, { x: 0, y: RY / 2, z: RZ, r: 0.04 }));
  const tex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = noche ? '#7a6a8a' : '#c98a6a'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = noche ? '#5f5272' : '#a86b55'; x.lineWidth = 6; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(256, i * 64); x.stroke(); x.beginPath(); x.moveTo(i * 64 + (i % 2) * 32, 0); x.lineTo(i * 64 + (i % 2) * 32, 256); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 4); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const piso = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.06, 3.6), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })); piso.position.set(0, RY + 0.03, RZ); piso.receiveShadow = true; g.add(piso);
  for (const [w, d, x, z] of [[6.5, 0.16, 0, RZ - 1.88], [6.5, 0.16, 0, RZ + 1.88], [0.16, 3.9, -3.2, RZ], [0.16, 3.9, 3.2, RZ]]) g.add(rbox(w, 0.22, d, borde, { x, y: RY + 0.11, z, r: 0.03 }));
  // chimenea, claraboya con luz cálida, antena, macetas y una tira de lucecitas en dos palos
  g.add(rbox(0.5, 0.9, 0.5, 0xc8553d, { x: 2.3, y: RY + 0.45, z: RZ + 1.1, r: 0.04 })); g.add(rbox(0.6, 0.1, 0.6, 0x8a3a2a, { x: 2.3, y: RY + 0.92, z: RZ + 1.1, r: 0.03 }));
  g.add(rbox(1.0, 0.25, 0.8, 0xfff3df, { x: -1.9, y: RY + 0.12, z: RZ + 0.9, r: 0.04 }));
  const vid = rbox(0.84, 0.03, 0.64, toy(0xffd98a, { emissive: 0xffc060, emissiveIntensity: noche ? 1.1 : 0.3 }), { x: -1.9, y: RY + 0.26, z: RZ + 0.9, r: 0.01, shadow: false }); g.add(vid);
  g.add(rbox(0.04, 1.4, 0.04, 0xcfcfd6, { x: 2.75, y: RY + 0.7, z: RZ - 1.4 })); for (let i = 0; i < 3; i++) g.add(rbox(0.7 - i * 0.15, 0.03, 0.03, 0xcfcfd6, { x: 2.75, y: RY + 1.1 + i * 0.12, z: RZ - 1.4, shadow: false }));
  for (const [x, z, c] of [[-2.8, RZ - 1.5, 0xe63946], [-2.5, RZ - 1.55, 0xffd23a], [2.85, RZ + 1.5, 0xb96bff]]) { g.add(rbox(0.24, 0.22, 0.24, 0xd9774a, { x, y: RY + 0.11, z, r: 0.04 })); g.add(rbox(0.26, 0.24, 0.26, 0x4fae4a, { x, y: RY + 0.33, z, r: 0.09 })); g.add(rbox(0.09, 0.09, 0.09, c, { x, y: RY + 0.48, z, r: 0.03, shadow: false })); }
  const luces = []; for (const x of [-3.0, 3.0]) g.add(rbox(0.05, 1.5, 0.05, 0x8a5a33, { x, y: RY + 0.75, z: RZ + 1.75 }));
  for (let i = 0; i <= 14; i++) { const u = i / 14, x = -3 + 6 * u, y = RY + 1.42 - 0.35 * sin(PI * u); const c = [0xffd23a, 0xff5a7a, 0x5fd0ff, 0xb96bff][i % 4];
    const m = rbox(0.07, 0.09, 0.07, toy(c, { emissive: c, emissiveIntensity: noche ? 1.3 : 0.4 }), { x, y, z: RZ + 1.75, r: 0.03, shadow: false }); g.add(m); luces.push(m); }
  // ventanas encendidas en la fachada de enfrente (la cámara a veces las ve) y luna + estrellas
  for (let i = 0; i < 4; i++) g.add(rbox(0.6, 0.7, 0.03, toy(noche ? 0xffd98a : 0xbfe3ff, { emissive: noche ? 0xffc060 : 0x000000, emissiveIntensity: noche ? 0.9 : 0 }), { x: -2.3 + i * 1.5, y: 1.4, z: RZ - 1.92, r: 0.02, shadow: false }));
  const cielo = new THREE.Group(); g.add(cielo);
  if (noche) {
    const luna = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })); luna.position.set(0.5, 6.0, -36); cielo.add(luna);
    const halo = new THREE.Mesh(new THREE.CircleGeometry(4.2, 40), new THREE.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: 0.18, fog: false, depthWrite: false })); halo.position.set(0.5, 6.0, -36.1); cielo.add(halo);
    for (let i = 0; i < 90; i++) { const st = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.5 + 0.5 * hs(i, 3) }));
      const a = hs(i, 1) * PI * 2, side = i % 2 ? -1 : 1; st.position.set((hs(i, 1) - 0.5) * 80, 6 + hs(i, 2) * 22, side * (36 + hs(i, 4) * 6)); st.rotation.y = side > 0 ? PI : 0; st.rotation.z = a; cielo.add(st); }
  }
  const up0 = s.update; s.update = t => { up0(t); luces.forEach((m, i) => { m.material.emissiveIntensity = (noche ? 1.1 : 0.35) + 0.4 * Math.max(0, sin(t * 2.1 + i * 1.3)); }); };
  s.anchors.techo = new THREE.Vector3(0, RY + 0.06, RZ);
  return s;
}
const teN = E.set(techo(true));
const teD = E.set(techo(false));
const RT = RY + 0.06;                                   // piso del techo
const atarde = E.prop(velo(0xff7a2a)), azul = E.prop(velo(0x1a2a6a)), negro = E.prop(velo(0x000000));
const sepia = E.prop(veloRecuerdo({ sepia: 'rgba(240,170,90,0.30)' }));
// la tarima del concurso, en la plaza (como en itt_perro)
const T0 = { x: -3.4, z: -8.6 };
const tar = concursoCanino({ cartel: TX.escenario }); tar.group.position.set(T0.x, 0, T0.z); E.prop(tar.group);
const HT = tar.dims.H, CEN = { x: T0.x, z: T0.z - 0.65 };           // centro del escenario (donde actúa cada mascota)
const MJ = { x: T0.x + 3.0, y: 0.775, z: T0.z + 0.5 };              // mesa del jurado
const atr = atril({ color: 0x6a4c93 }); E.prop(atr.group); const AT = { x: -3.0, z: 0.0 }; atr.group.position.set(AT.x, 0, AT.z); atr.group.rotation.y = 0.15;

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const lolaChica = E.actor(makeBlocky(LOOKS.lola)); lolaChica.root.scale.setScalar(0.8);
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, gorro: 'sombrero', gorroColor: 0x3a2a55, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const pana = E.actor(makeBlocky(LOOKS.panadero));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const abu = E.actor(makeBlocky(LOOKS.abuela));
const sen = E.actor(makeBlocky({ h: 1.22, skin: 0xf5cfae, shirt: 0xff9ec0, pants: 0xff9ec0, shoes: 0xe63946, hair: 0xe0b04a, pelo: 'rodete', ropa: 'vestido', mangas: 'largas', anteojos: true, seed: 5.5 }));
const pres = E.actor(makeBlocky({ ...LOOKS.vecino(7), h: 1.32, ropa: 'camisa', mangas: 'largas', shirt: 0xffffff, pants: 0x1e1428, seed: 7.7 }));
{ const D = pres.dims; pres.parts.torso.add(rbox(D.torW * 0.36, D.tor * 0.1, 0.03, 0xe63946, { y: D.tor * 0.9, z: D.dep / 2 + 0.02, r: 0.01, shadow: false })); }
const vec = [1, 2, 3, 5, 6, 8, 9, 4].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));

// ------------------------------------------------ las mascotas ------------------------------------------------
// TITO: la paloma de siempre + un pico de abajo que se abre (sus "huss")
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
const picoT = G(); { const s = 1.45; picoT.position.set(0, 0.024 * s, 0.05 * s); picoT.add(rbox(0.03 * s, 0.01 * s, 0.045 * s, 0xffb347, { z: 0.022 * s, r: 0.004 * s, shadow: false })); tito.hd.add(picoT); }
const abrePico = a => { picoT.rotation.x = 0.55 * a; };
const titoAnim = (t, o = {}) => { tito.cuerpo.scale.setScalar(1); tito.hd.scale.setScalar(1); abrePico(0); tito.anim(t, o); };
const titoHombro = (t, o = {}, esc = 0.8) => { posar(tito, lola, 'hombroL', { giro: 0.2 }); tito.g.scale.setScalar(esc); titoAnim(t, { mira: [0.1, 0], ...o }); };
const manos = (sube = 0) => ({ armL: [-1.05 - sube, 0, -0.32], armR: [-1.05 - sube, 0, 0.32] });
const titoEnManos = (t, o = {}) => { lola.hand('L', _a); lola.hand('R', _b); _a.lerp(_b, 0.5); tito.g.position.set(_a.x, _a.y + 0.02, _a.z); tito.g.rotation.set(0, lola.root.rotation.y + (o.gira ?? 0), 0); tito.g.scale.setScalar(o.esc ?? 0.72); titoAnim(t, { mira: o.mira ?? [0.4, 0], ...(o.an || {}) }); };
const titoEn = (t, x, y, z, yaw, o = {}, esc = 0.9) => { tito.g.position.set(x, y, z); tito.g.rotation.set(0, yaw, 0); tito.g.scale.setScalar(esc); titoAnim(t, o); };
const titoCab = (out = _v) => { tito.hd.getWorldPosition(out); return out; };
// GATO (del panadero): el gato de bloques de pueblo.js, con cabeza que habla y una pata que golpea
function mkGato(color = 0xf2a03d, esc = 1.5) {
  const g = G(), viv = []; const kk = PROPS.gato(g, viv, 0, 0, 0, color, 0); kk.scale.setScalar(esc);
  const hd = kk.children[1], tail = kk.children[2], pata = kk.children[3];
  const api = { g, hd, tail, pata,
    anim(t, { habla = 0, mira = [0, 0], golpea = 0, sentado = 1 } = {}) { viv.forEach(f => f(t)); hd.rotation.y = mira[1] + 0.15 * sin(t * 0.8); hd.rotation.x = -mira[0] + 0.12 * habla * Math.abs(sin(t * 15));
      pata.position.set(-0.08, 0.04 + 0.12 * golpea, 0.14 + 0.08 * golpea); kk.rotation.x = -0.12 * sentado; },
    cabeza: (out = new THREE.Vector3()) => hd.localToWorld(out.set(0, 0.12, 0)) };
  E.prop(g); return api;
}
const gato = mkGato(0xf2a03d, 1.05);
const gatoN = mkGato(0x5a5f78, 0.95);                    // el gato de la vecina (murmura)
// LORO (de la alcaldesa): una paloma verde con cara roja, pico curvo; pluma en el pico y anteojos de juez opcionales
function mkLoro(s = 1.3) {
  const q = paloma({ s, color: 0x2fb34a, cuello: 0xffd23a, ala: 0x2f6fd6, k: 1.7 }); E.prop(q.g);
  q.hd.add(rbox(0.1 * s, 0.045 * s, 0.1 * s, 0xe63946, { y: 0.075 * s, r: 0.02 * s }));
  q.hd.add(rbox(0.036 * s, 0.05 * s, 0.03 * s, 0x2a2a33, { y: 0.02 * s, z: 0.085 * s, rx: 0.5, r: 0.01 * s, shadow: false }));
  q.cola.add(rbox(0.06 * s, 0.02 * s, 0.16 * s, 0xe63946, { z: -0.12 * s, rx: 0.3, r: 0.01 * s }));
  const pluma = G(); pluma.add(rbox(0.012 * s, 0.012 * s, 0.22 * s, 0xffffff, { z: 0.08 * s, shadow: false })); pluma.add(rbox(0.04 * s, 0.006 * s, 0.12 * s, 0xfff6ea, { z: 0.14 * s, x: 0.02 * s, shadow: false }));
  pluma.position.set(0.02 * s, 0.03 * s, 0.06 * s); pluma.rotation.set(0.4, 0.5, 0); q.hd.add(pluma); pluma.visible = false;
  const lentes = G(); for (const sx of [-1, 1]) { lentes.add(rbox(0.035 * s, 0.03 * s, 0.006 * s, 0x1e1428, { x: sx * 0.028 * s, shadow: false })); lentes.add(rbox(0.026 * s, 0.021 * s, 0.007 * s, 0xbfe3ff, { x: sx * 0.028 * s, shadow: false })); }
  lentes.add(rbox(0.02 * s, 0.006 * s, 0.006 * s, 0x1e1428, { shadow: false })); lentes.position.set(0, 0.06 * s, 0.05 * s); q.hd.add(lentes); lentes.visible = false;
  q.pluma = pluma; q.lentes = lentes; q.cabeza = (out = new THREE.Vector3()) => { q.hd.getWorldPosition(out); out.y += 0.08 * s; return out; };
  return q;
}
const loro = mkLoro(1.5);
// PERRO del cartero (manchado, chico) y PEZ en su pecera
const per = perro({ s: 0.8, color: 0xfaf7f2, manchas: 0x8a4a22, orejas: 'caidas', collar: 0x3fa7d6, k: 0.9 }); E.prop(per.g);
const pecera = G(); let pez = null; {
  const vid = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false })); vid.position.y = 0.2; vid.scale.y = 0.95; pecera.add(vid);
  const agua = new THREE.Mesh(new THREE.SphereGeometry(0.185, 24, 16, 0, PI * 2, 0.55, PI - 0.55), new THREE.MeshStandardMaterial({ color: 0x58c4f5, transparent: true, opacity: 0.35, depthWrite: false })); agua.position.y = 0.2; pecera.add(agua);
  pecera.add(rbox(0.2, 0.04, 0.2, 0xe8d6a0, { y: 0.03, r: 0.02 }));
  pez = G(); pez.add(rbox(0.12, 0.08, 0.05, 0xff8a1f, { r: 0.025 })); const cola = rbox(0.05, 0.08, 0.02, 0xffb347, { x: -0.08, r: 0.01 }); pez.add(cola); pez.userData.cola = cola;
  for (const sz of [-1, 1]) pez.add(rbox(0.018, 0.018, 0.006, 0x1e1428, { x: 0.035, y: 0.015, z: sz * 0.026, shadow: false }));
  pez.position.set(0, 0.2, 0); pecera.add(pez); pecera.userData.anim = t => { pez.position.set(0.05 * sin(t * 1.3), 0.2 + 0.02 * sin(t * 2.1), 0.04 * cos(t * 1.3)); pez.rotation.y = -t * 1.3 + PI / 2 * 0; cola.rotation.y = 0.5 * sin(t * 12); };
  pecera.cabeza = (out = new THREE.Vector3()) => { pecera.getWorldPosition(out); out.y += 0.4 * pecera.scale.y; return out; };
}
E.prop(pecera);
// los vecinos también tienen mascotas (para el público): un perro, un gato, un loro chico
const per2 = perro({ s: 1.1, color: 0xe0a64a, panza: 0xf6d9a0, collar: 0xe63946, k: 2.3 }); E.prop(per2.g);
const loro2 = mkLoro(1.1);

// ------------------------------------------------ utilería ------------------------------------------------
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const gb = (txt, o = {}) => E.prop(globo(txt, { alto: 0.22, ...o }));
const B = { gato0: gb(TX.gato0), loro0: gb(TX.loro0, { cola: 1 }), perro0: gb(TX.perro0), pez0: gb(TX.pez0, { cola: 1 }), ya: [0, 1, 2].map(i => gb(TX.ya, { cola: i % 2 ? 1 : -1 })),
  sacalo: gb(TX.sacalo, { alto: 0.26 }), yaSacalo: gb(TX.yaSacalo), noSaluda: gb(TX.noSaluda, { alto: 0.24, color: '#e63946' }), b33: gb(TX.b33, { alto: 0.3, cola: 1 }),
  psst1: gb(TX.psst, { italica: true, alto: 0.16, color: '#6a6f80' }), psst2: gb(TX.psst, { italica: true, alto: 0.13, color: '#6a6f80', cola: 1 }),
  receta: gb(TX.receta, { alto: 0.2 }), guia: gb(TX.guia, { alto: 0.2 }), discurso: gb(TX.discurso, { alto: 0.22 }), blabla: gb(TX.blabla, { alto: 0.22 }), repite: gb(TX.repite, { alto: 0.2, italica: true }),
  paloma: gb(TX.paloma, { alto: 0.24, cola: 1 }), hussT: gb('huss', { italica: true, alto: 0.13, color: '#6a6f80', cola: 1 }), hussT2: gb('huss', { italica: true, alto: 0.17, color: '#6a6f80', cola: 1 }),
  hussC: gb('huss', { italica: true, alto: 0.15, color: '#6a6f80', cola: -1 }), risa: [0, 1, 2, 3].map(i => gb(ES ? 'JAJA' : 'HAHA', { alto: 0.2, cola: i % 2 ? 1 : -1 })) };
const zz = E.prop(textoMundo(TX.zz, { color: '#ffffff', alto: 0.12 }));
const brillo = E.prop(textoMundo('✦', { color: '#fff6b0', alto: 0.1 }));
const brillo2 = E.prop(textoMundo('✦', { color: '#fff6b0', alto: 0.08 }));
// tarjeta con dibujo + palabra (canvas)
function tarjeta(txt, dib) {
  const c = document.createElement('canvas'); c.width = 384; c.height = 288; const x = c.getContext('2d');
  x.fillStyle = '#fffdf4'; x.fillRect(0, 0, 384, 288); x.strokeStyle = '#3fa7d6'; x.lineWidth = 14; x.strokeRect(7, 7, 370, 274);
  dib(x); x.fillStyle = '#1e1428'; x.font = '800 62px Montserrat, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 192, 238);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const g = G(); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.255), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide })); g.add(m); g.add(rbox(0.35, 0.265, 0.006, 0xffffff, { z: -0.005, shadow: false })); return E.prop(g);
}
const tPan = tarjeta(TX.pan, x => { x.fillStyle = '#d9a05b'; x.beginPath(); x.ellipse(192, 110, 110, 62, 0, 0, 7); x.fill(); x.strokeStyle = '#f6ddb0'; x.lineWidth = 10; for (let j = -1; j <= 1; j++) { x.beginPath(); x.moveTo(192 + j * 45 - 14, 80); x.lineTo(192 + j * 45 + 14, 135); x.stroke(); } });
const tHola = tarjeta(TX.hola, x => { x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(192, 110, 70, 0, 7); x.fill(); x.fillStyle = '#1e1428'; x.beginPath(); x.arc(168, 95, 9, 0, 7); x.arc(216, 95, 9, 0, 7); x.fill(); x.lineWidth = 9; x.strokeStyle = '#1e1428'; x.beginPath(); x.arc(192, 115, 34, 0.2, PI - 0.2); x.stroke(); });
const tLola = tarjeta(TX.lola, x => { x.fillStyle = '#8b46e0'; x.fillRect(120, 50, 144, 40); x.fillRect(96, 60, 30, 70); x.fillRect(258, 60, 30, 70); x.fillStyle = '#f5cfae'; x.fillRect(132, 80, 120, 100); x.fillStyle = '#1e1428'; x.fillRect(160, 115, 14, 22); x.fillRect(210, 115, 14, 22); });
const tMordida = tarjeta(TX.pan, x => { x.fillStyle = '#d9a05b'; x.beginPath(); x.ellipse(192, 110, 110, 62, 0, 0, 7); x.fill(); });
{ // a la tarjeta comida le falta una esquina (un mordisco): un disco del color del fondo de la pieza
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0 })); tMordida.add(m); }
const pedazo = E.prop(rbox(0.09, 0.07, 0.006, 0xfffdf4, { r: 0.004 }));
// micrófono de juguete
const micro = G(); { micro.add(rbox(0.05, 0.26, 0.05, 0xff5a7a, { y: 0.13, r: 0.015 })); const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), toy(0xcfcfd6)); b.position.y = 0.3; b.castShadow = true; micro.add(b); micro.add(rbox(0.06, 0.03, 0.06, 0xffd23a, { y: 0.24, r: 0.01 })); }
E.prop(micro);
// puntero del gato y pala del pan
const puntero = E.prop(rbox(0.02, 0.02, 0.5, 0x8a5a33, { r: 0.006 }));
const pala = G(); { pala.add(rbox(0.04, 0.04, 0.9, 0xb9783f, { z: 0.45, r: 0.01 })); pala.add(rbox(0.32, 0.02, 0.32, 0xc9a26b, { z: 0.98, r: 0.01 })); pala.add(rbox(0.26, 0.1, 0.18, 0xe0a04a, { z: 0.98, y: 0.06, r: 0.05 })); }
E.prop(pala);
// la planilla de inscripción (en una mesita junto a la tarima): "TITO" se escribe letra por letra
const planilla = G(); let escribeTito = null; {
  const c = document.createElement('canvas'); c.width = 384; c.height = 512; const x = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const dib = n => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, 384, 512); x.fillStyle = '#e63946'; x.fillRect(0, 0, 384, 70); x.fillStyle = '#fff'; x.font = '800 44px Montserrat, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(TX.mascota, 192, 38);
    x.textAlign = 'left'; x.fillStyle = '#1e1428'; x.font = '600 44px Montserrat, sans-serif'; TX.planilla.forEach((s, i) => { x.fillText(`${i + 1}. ${s}`, 26, 122 + i * 72); });
    x.strokeStyle = '#9fb4e8'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(20, 152 + i * 72); x.lineTo(364, 152 + i * 72); x.stroke(); }
    x.fillStyle = '#8b46e0'; x.font = '800 52px Montserrat, sans-serif'; x.fillText('5. ' + TX.tito.slice(0, n), 26, 122 + 4 * 72); t.needsUpdate = true; };
  let ult = -1; escribeTito = p => { const n = Math.round(clamp(p, 0, 1) * 4); if (n !== ult) { ult = n; dib(n); } }; dib(0);
  planilla.add(rbox(0.9, 0.05, 0.55, 0xfff3df, { y: 0.72, r: 0.02 })); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) planilla.add(rbox(0.05, 0.72, 0.05, 0xb9783f, { x: sx * 0.4, y: 0.36, z: sz * 0.23 }));
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); hoja.rotation.set(-PI / 2, 0, PI); hoja.position.set(0, 0.752, 0.02); planilla.add(hoja); }
E.prop(planilla); const PL = { x: T0.x + 3.2, z: T0.z + 3.6 }; planilla.position.set(PL.x, 0, PL.z);
const lapiz = G(); lapiz.add(rbox(0.025, 0.16, 0.025, 0xffd23a, { y: 0.08, r: 0.008, shadow: false })); lapiz.add(rbox(0.02, 0.03, 0.02, 0x1e1428, { y: -0.005, shadow: false }));
lola.parts.handR.add(lapiz); lapiz.position.set(0, -0.06, 0.03); lapiz.rotation.x = -1.3; lapiz.visible = false;
// el póster del concurso en un poste (calle)
const poste = G(); {
  const c = document.createElement('canvas'); c.width = 384; c.height = 560; const x = c.getContext('2d');
  x.fillStyle = '#ffd23a'; x.fillRect(0, 0, 384, 560); x.fillStyle = '#e63946'; x.fillRect(16, 16, 352, 528); x.fillStyle = '#fffdf4'; x.fillRect(30, 30, 324, 500);
  x.fillStyle = '#1e1428'; x.textAlign = 'center'; x.textBaseline = 'middle'; TX.poster.slice(0, 3).forEach((s, i) => { x.font = `800 ${s.length > 9 ? 44 : 54}px Montserrat, sans-serif`; x.fillText(s, 192, 80 + i * 62); });
  // un loro y un gato dibujados con globos, y el día
  x.fillStyle = '#2fb34a'; x.beginPath(); x.ellipse(120, 330, 46, 60, 0, 0, 7); x.fill(); x.fillStyle = '#e63946'; x.beginPath(); x.arc(120, 270, 34, 0, 7); x.fill(); x.fillStyle = '#ffb347'; x.beginPath(); x.moveTo(150, 268); x.lineTo(176, 280); x.lineTo(150, 290); x.fill();
  x.fillStyle = '#f2a03d'; x.beginPath(); x.ellipse(268, 340, 54, 46, 0, 0, 7); x.fill(); x.beginPath(); x.arc(268, 282, 34, 0, 7); x.fill(); x.beginPath(); x.moveTo(240, 262); x.lineTo(248, 230); x.lineTo(262, 256); x.moveTo(296, 262); x.lineTo(288, 230); x.lineTo(274, 256); x.fill();
  x.fillStyle = '#e63946'; x.font = '800 52px Montserrat, sans-serif'; x.fillText(TX.poster[3], 192, 470);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  poste.add(rbox(0.12, 3.0, 0.12, 0x8a5a33, { y: 1.5, r: 0.03 })); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.96), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.position.set(0, 1.55, 0.07); poste.add(m);
  for (const sx of [-1, 1]) poste.add(rbox(0.04, 0.04, 0.02, 0xe63946, { x: sx * 0.28, y: 1.98, z: 0.085, shadow: false })); }
E.prop(poste); const PO = { x: 1.2, z: 0.55 }; poste.position.set(PO.x, 0, PO.z);
// vitrina de trofeos (despacho): copas con un loro dorado arriba
const vitrina = G(); {
  const oro = toy(0xffc145, { emissive: 0xffb020, emissiveIntensity: 0.3, metalness: 0.35, roughness: 0.32 });
  vitrina.add(rbox(1.3, 1.7, 0.04, 0x6b3f2e, { y: 0.85, z: -0.2, r: 0.01 })); for (const sx of [-1, 1]) vitrina.add(rbox(0.06, 1.7, 0.45, 0x8a5a33, { x: sx * 0.62, y: 0.85, r: 0.02 }));
  vitrina.add(rbox(1.3, 0.08, 0.45, 0x8a5a33, { y: 1.68, r: 0.02 })); vitrina.add(rbox(1.3, 0.12, 0.45, 0x8a5a33, { y: 0.06, r: 0.02 })); vitrina.add(rbox(1.18, 1.56, 0.02, toy(0xbfe3ff, { transparent: true, opacity: 0.25 }), { y: 0.88, z: 0.235, shadow: false }));
  for (const y of [0.55, 1.15]) vitrina.add(rbox(1.18, 0.04, 0.38, 0xfff3df, { y, z: 0.01 }));
  for (const [y, n] of [[0.57, 3], [1.17, 3]]) for (let i = 0; i < n; i++) { const c = G(); c.position.set(-0.38 + i * 0.38, y, 0.05); vitrina.add(c);
    c.add(rbox(0.14, 0.04, 0.14, 0x6b3f2e, { y: 0.02, r: 0.01 })); c.add(rbox(0.04, 0.1, 0.04, oro, { y: 0.09, shadow: false })); const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.04, 0.13, 14), oro); cp.position.y = 0.2; c.add(cp);
    const lr = G(); lr.position.y = 0.27; c.add(lr); lr.add(rbox(0.07, 0.08, 0.1, oro, { y: 0.04, r: 0.02 })); lr.add(rbox(0.06, 0.06, 0.06, oro, { y: 0.1, z: 0.03, r: 0.02 })); lr.add(rbox(0.02, 0.025, 0.03, oro, { y: 0.1, z: 0.07, rx: 0.5, shadow: false })); } }
E.prop(vitrina);
// horno de la panadería (para encuadrar al gato): punto delante de la boca del horno
const HO = { x: -3.5 * 0.74, z: (-3.2 + 0.7) * 0.74 }, HOY = 1.15 * 0.74, HOZ = HO.z + 0.68 * 0.74;
// bici del cartero con canasta adelante (el perro va adentro)
const biciG = E.prop(G()); const rayos = []; const biciK = G(); biciG.add(biciK);
{ PROPS.bici(biciK, 0, 0, 0xe63946, PI / 2, 0); for (const s of [-1, 1]) { const r = G(); r.position.set(s * 0.48, 0.34, 0); for (let i = 0; i < 3; i++) r.add(rbox(0.02, 0.56, 0.02, 0xcfcfd6, { rz: i * PI / 3, shadow: false })); biciK.add(r); rayos.push(r); }
  const can = G(); can.position.set(0.66, 0.74, 0); biciG.add(can); can.add(rbox(0.34, 0.04, 0.34, 0xb9783f, { r: 0.01 })); for (const [w, d, x, z] of [[0.34, 0.03, 0, 0.16], [0.34, 0.03, 0, -0.16], [0.03, 0.34, 0.16, 0], [0.03, 0.34, -0.16, 0]]) can.add(rbox(w, 0.18, d, 0xc98a52, { x, y: 0.09, z, r: 0.01 }));
  for (let i = 0; i < 4; i++) can.add(rbox(0.36, 0.015, 0.36, 0x8a5a33, { y: 0.03 + i * 0.05, shadow: false })); }
const sobreP = E.prop(rbox(0.16, 0.11, 0.01, 0xfffdf4, { r: 0.004 }));
const guia = G(); guia.add(rbox(0.4, 0.55, 0.08, 0xffd23a, { r: 0.015 })); guia.add(rbox(0.36, 0.5, 0.082, 0xfffdf4, { shadow: false })); E.prop(guia);
const papel = E.prop(rbox(0.18, 0.24, 0.005, 0xfffdf4, { r: 0.003 }));
const panuelo = E.prop(rbox(0.12, 0.12, 0.01, 0xffffff, { r: 0.01 }));
// foco de luz del escenario (cono) y aro en el piso
const foco = G(); { const c = new THREE.Mesh(new THREE.ConeGeometry(0.75, 3.2, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false })); c.position.y = 1.6; foco.add(c);
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.7, 28), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0.35, depthWrite: false })); d.rotation.x = -PI / 2; d.position.y = 0.01; foco.add(d); }
E.prop(foco); foco.position.set(CEN.x, HT, CEN.z);
// bicicleta tirada (recuerdo) y soga cortada
const biciCaida = G(); PROPS.bici(biciCaida, 0, 0, 0x14b8a6, PI / 2, 0); biciCaida.rotation.z = PI / 2 - 0.08; biciCaida.position.y = 0.12; E.prop(biciCaida);
const sogaRota = G(); { for (let i = 0; i < 7; i++) sogaRota.add(rbox(0.07, 0.022, 0.022, 0xff5a7a, { x: i * 0.065, y: 0.012 + 0.01 * sin(i), rz: 0.2 * sin(i * 1.7), r: 0.008, shadow: false })); sogaRota.add(rbox(0.045, 0.12, 0.045, 0x3fa7d6, { x: -0.05, y: 0.03, rz: PI / 2, r: 0.015 })); }
E.prop(sogaRota);
const banco = G(); PROPS.banco(banco, 0, 0, 0, 0x4f9d8f); E.prop(banco);
const caja = E.prop(rbox(0.4, 0.25, 0.4, 0xb9783f, { r: 0.03 }));

// --- la soga de Lola (como itt_contados)
const soga = G(); const sogaM = new THREE.Mesh(new THREE.BufferGeometry(), toy(0xff5a7a)); sogaM.castShadow = true; sogaM.frustumCulled = false; soga.add(sogaM);
const mangos = [0, 1].map(() => { const m = rbox(0.045, 0.12, 0.045, 0x3fa7d6, { r: 0.015 }); soga.add(m); return m; });
E.prop(soga);
const NP = 25, _pts = Array.from({ length: NP }, () => new THREE.Vector3());
function sogaEn(c, ph, colgada = 0) {
  c.hand('L', _a); c.hand('R', _b); const yaw = c.root.rotation.y, fx = sin(yaw), fz = cos(yaw), y0 = c.root.position.y;
  for (let s = 0; s < NP; s++) { const q = s / (NP - 1), w = Math.pow(sin(PI * q), 0.75), p = _pts[s].copy(_a).lerp(_b, q);
    const rd = Math.max(0.05, p.y - y0 - 0.015), r = lerp(rd, 1.0, (1 - cos(ph)) / 2);
    p.x += w * fx * sin(ph) * r * 0.9; p.y += -w * cos(ph) * r; p.z += w * fz * sin(ph) * r * 0.9;
    if (colgada > 0) { const h = _c.copy(_a).add(_v.copy(_b).sub(_a).multiplyScalar(0.12 * q)); h.y -= (h.y - y0 - 0.02) * Math.pow(sin(PI * q), 0.6); h.x += 0.12 * fx * sin(PI * q); h.z += 0.12 * fz * sin(PI * q); p.lerp(h, colgada); } }
  sogaM.geometry.dispose(); sogaM.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(_pts.map(v => v.clone())), 56, 0.011, 6, false);
  mangos[0].position.copy(_pts[0]); mangos[1].position.copy(_pts[NP - 1]);
}
function vueltasTrio(t, gs, V0 = 0) {
  const Bq = gs.map(g => g - 0.06), r = 1 / (Bq[2] - Bq[1]);
  if (t <= Bq[0]) return V0 - (Bq[0] - t) * r;
  if (t <= Bq[2]) { const j = t < Bq[1] ? 0 : 1; return V0 + j + (t - Bq[j]) / (Bq[j + 1] - Bq[j]); }
  const tau = 0.12; return V0 + 2 + r * tau * (1 - Math.exp(-(t - Bq[2]) / tau));
}
function saltaTrio(t, gs, ph, extra = {}) {
  const s = saltitoHuss(t, gs, { alto: 0.09, sube: 0.12, cae: 0.1, aplaste: 0.2 }), a = s.y / 0.09, b = 0.1 * sin(ph);
  return { ...ANIM.idle(t), armL: [-0.42 + b, 0, 0.34 + 0.05 * cos(ph)], armR: [-0.42 + b, 0, -0.34 - 0.05 * cos(ph)], y: s.y, crouch: s.crouch,
    squash: 1 + 0.04 * a - 0.09 * (s.crouch / 0.2), legL: [0.25 * a, 0, 0.05], legR: [0.3 * a, 0, -0.05], head: [0.1 - 0.06 * a, 0, 0.02 * sin(t * 5)], ...extra };
}
const colgar = (t, gs) => sm(t, gs[2] + 0.08, gs[2] + 0.45);

// ------------------------------------------------ planos: envoltorio ------------------------------------------------
/** d.velo: [velo, opacidad] o función t => [velo, op]; d.sepia: 1 */
const plano = d => {
  const on = d.on, post = d.post; if (typeof d.cam === 'function') d.camPost = true;
  const vs = d.velo ? (Array.isArray(d.velo) ? [d.velo[0]] : [atarde, azul, negro]) : [];
  d.ver = [...(d.ver || []), ...vs, ...(d.sepia ? [sepia] : []), ...(d.fin ? [negro] : [])];
  d.on = (t, u, kk, dd) => { lapiz.visible = false; if (on) on(t, u, kk, dd); };
  d.post = (t, u, kk, dd) => { if (post) post(t, u, kk, dd);
    if (d.velo) { const [v, op] = Array.isArray(d.velo) ? d.velo : d.velo(t); [atarde, azul, negro].forEach(x => { if (x !== v && vs.includes(x)) x.visible = false; }); v.poner(camera, op); }
    if (d.sepia) sepia.poner(camera, 1); if (d.fin) negro.poner(camera, d.fin(t)); if (d.set === teN || d.set === teD) d.set.update(t);
    if (d.ver.includes(pecera)) pecera.userData.anim(t); };
  return E.plano(d);
};
/** Cámara que encuadra una cara a la altura yC (la cara en el tercio de arriba, el subtítulo cae en el pecho). yaw = 0: cámara del lado +z. */
function enc(p, yC, { d = 1.8, yaw = 0, lado = 0, fov = 40, acerca = 0.14, dy = 0.05, arriba = 0.42 } = {}) {
  const hh = d * Math.tan(fov * PI / 360), look = yC - arriba * hh;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, yC + dy, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, look, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, look + 0.005, p.z], fov }];
}
const cam2 = (a, la, b, lb, fov = 44, fov2 = fov) => [{ pos: a, look: la, fov }, { pos: b, look: lb, fov: fov2 }];
/** Cámara que mira a un punto que se mueve (una cabeza, un objeto): offset desde el punto, se acerca un poco. */
const camA = (fn, { dx = 0, dy = 0.05, dz = 1.2, ly = 0, fov = 40, acerca = 0.1, lx = 0 } = {}) => (t, u, kk) => { const p = fn(_c); const e = 1 - acerca * kk;
  return { pos: [p.x + dx * e, p.y + dy, p.z + dz * e], look: [p.x + lx, p.y + ly, p.z], fov }; };
const YL = 0.92;
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
  const Gs = husses(i), gs = golpesHuss(inicioTrioHuss(Gs));
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.3); });
  cams.forEach((cam, j) => plano({ ...base, t: gs[j], cam, golpes: [[gs[j], amp]], on: (t, u, kk) => on(t, j, u, kk), post: post ? (t, u, kk) => post(t, j, u, kk) : undefined }));
  return gs;
}
const globos = (t, j, gs, c = lola, o = {}) => { gL.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(gL[j], c, t, gs[j] - 0.03, Infinity, { sube: 0.1, lado: j === 1 ? -0.18 : 0.14, s: 0.8 + 0.05 * j, ...o }); };

// ------------------------------------------------ la plaza: lugares ------------------------------------------------
const LZ = { x: -3.4, z: 2.4 };
const lolaPlaza = (t, cara0 = 'picara', extra = {}) => { put(lola, LZ.x, LZ.z, 0); lola.setFace(cara0); lola.pose(lolaIdle(t, extra)); };
// gancho: vecinos con sus mascotas que hablan, repartidos por la plaza (la cámara los recorre)
const VG = [{ c: vec[0], x: -4.05, z: 0.75, yaw: 0.5 }, { c: sen, x: -3.05, z: 0.2, yaw: -0.3 }, { c: vec[1], x: -3.75, z: -0.7, yaw: 0.3 }, { c: vec[2], x: -2.55, z: -0.9, yaw: -0.5 }, { c: abu, x: -3.25, z: -1.8, yaw: 0.1 }];
const vecGancho = (t, f = 'feliz') => VG.forEach((v, j) => { put(v.c, v.x, v.z, v.yaw); v.c.setFace(typeof f === 'function' ? f(j) : f); v.c.pose({ ...ANIM.idle(t, j * 1.3), head: [0.03, 0.06 * sin(t + j), 0] }); });
const mascotasGancho = t => {
  gato.g.position.set(-3.75, 0, 1.35); gato.g.rotation.y = 0.35; gato.g.scale.setScalar(1); gato.anim(t, { habla: 1 });
  posar(loro, sen, 'hombroR', { giro: -0.4 }); loro.g.scale.setScalar(0.62); loro.anim(t, { mira: [0.1, 0.3] });
  per.g.position.set(-2.7, 0, 0.75); per.g.rotation.y = -0.45; per.g.scale.setScalar(1); per.anim(t, { sit: 1, wag: 0.8, ladra: Math.abs(sin(t * 11)) * 0.8, mira: [0.2, 0] });
  caja.position.set(-2.55, 0.125, -0.3); pecera.position.set(-2.55, 0.25, -0.3); pecera.scale.setScalar(1.2); };
const globosGancho = (t, t0, s = 1.35) => { pop(B.gato0, gato, t, t0 + 0.0, Infinity, { sube: 0.05, s: 0.9 * s }); pop(B.loro0, loro, t, t0 + 0.25, Infinity, { sube: 0.04, s: 0.8 * s });
  pop(B.perro0, per, t, t0 + 0.45, Infinity, { sube: 0.05, s: 0.9 * s }); pop(B.pez0, pecera, t, t0 + 0.65, Infinity, { sube: 0.02, s: 0.85 * s }); };
const GANCHO_VER = [gato.g, loro.g, per.g, pecera, caja, B.gato0, B.loro0, B.perro0, B.pez0];

// ================================================ 0-2 · EL GANCHO ================================================
// INTRO (13-dic, FORMULA_PRIMEROS_4S.md): 3 cortes SECOS en 0-4 s, cada uno al empezar una palabra; cámara siempre empujando.
//   P1 0 → "tienen/has"−0,05: AÉREO 3/4 en picado de la plaza: cada vecino con su mascota que habla (los globos van saliendo);
//      dron hacia adelante: escala +40 % en 0,30 s (ease-out cúbico) y después +6 %/s; roll 0.
//   P2 → "menos/except"−0,05: de cerca, el gato hablando y el perro al costado; push 10 %/s, roll 5° (el único inclinado).
//   P3 → frase 1: Lola con Tito en el hombro, callado; A CÁMARA; push 10 %/s, roll 0.
//   1 "Yo tengo a Tito." igual que antes. Trío: UN plano (sin los 3 mini-planos), zoom-punch + temblor en cada huss (E.alDibujar).
const fovMag = (fov, m) => 2 * Math.atan(Math.tan(fov * PI / 360) / m) * 360 / PI;
const push = (c0, rate) => (t, u) => { const c = c0[0]; return { pos: c.pos, look: c.look, fov: fovMag(c.fov ?? 38, 1 + rate * Math.max(0, u)), roll: c.roll || 0 }; };
const T_MASC = W(0, 'tienen', 'has') - 0.05, T_MENOS = W(0, 'menos', 'except') - 0.05;
// P1 · aéreo
plano({ t: 0, set: plz, cast: VG.map(v => v.c), ver: GANCHO_VER, zoom: 1,
  on(t) { vecGancho(t); mascotasGancho(t); }, post(t) { globosGancho(t, 0.05); },
  cam: (t, u) => { const q = clamp(u / 0.3, 0, 1), m = 1 + 0.4 * (1 - (1 - q) ** 3) + 0.06 * Math.max(0, u - 0.3), a = 0.35 + 0.04 * u, R = 5.6 - 0.3 * u, h = 4.6 - 0.25 * u;
    const cx = -3.3, cz = -0.1; return { pos: [cx + sin(a) * R, h, cz + cos(a) * R], look: [cx, 0.4, cz], fov: fovMag(52, m), roll: 0 }; } });
[0.05, 0.3, 0.5, 0.7].forEach(t => sfx(t, 'pop', 0.25)); sfx(0.03, 'whoosh', 0.3);
// P2 · "…una mascota que habla…" (de cerca: el gato hablando, el perro al costado)
plano({ t: T_MASC, set: plz, cast: VG.map(v => v.c), ver: GANCHO_VER,
  on(t) { vecGancho(t); mascotasGancho(t); }, post(t) { globosGancho(t, -2, 1); },
  cam: (t, u) => ({ pos: [-3.45 - 0.05 * u, 0.8, 2.75 - 0.1 * u], look: [-3.7, 0.42, 1.2], fov: fovMag(42, 1 + 0.08 * Math.max(0, u)), roll: 0.087 }) });
// P3 · "…menos yo." (corte seco a Lola con Tito en el hombro, callado; A CÁMARA)
plano({ t: T_MENOS, set: plz, cast: [lola], ver: [tito.g],
  on(t, u) { lolaPlaza(t, u > 0.35 ? 'aburrida' : 'neutral', { head: [0.02, 0, 0.06] }); }, post(t) { titoHombro(t, { mira: [0.1, 0.2] }); },
  cam: push(enc(LZ, YL, { d: 1.9, lado: 0.12, fov: 42, arriba: 0.25 }), 0.10) });
// 1 · "Yo tengo a Tito." (Tito ladea la cabeza. Nada más.)
plano({ t: F[1].start, set: plz, cast: [lola], ver: [tito.g],
  on(t) { lolaPlaza(t, 'picara', { head: [0.05, 0.25, 0.05] }); }, post(t, u) { titoHombro(t, { mira: [0.05, 0] }); tito.hd.rotation.z = 0.45 * sm(u, 0.25, 0.55); },
  cam: camA(titoCab, { dx: 0.55, dy: 0.04, dz: 1.05, ly: -0.06, fov: 40 }) });
// 2 · trío: TRES SALTOS de soga; Tito rebota en el hombro en cada uno sin soltarse  (UN plano, punch en cada huss)
const g2 = GS(2), B2 = g2[0] - 0.06, V2 = 4;
const ph2 = t => -2 * PI * vueltasTrio(t, g2, V2);
const soga2 = t => sogaEn(lola, ph2(t), Math.max(1 - sm(t, B2 - 0.32, B2 - 0.12), colgar(t, g2)));
const rebota = (t, gs, h = 0.05) => gs.reduce((s, g) => s + h * bell(t, g + 0.02, g + 0.2), 0);
const cualG = (t, gs, a = 0.03) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
husses(2).forEach(g => { sfx(g, 'pop', 0.55); sfx(g + 0.03, 'puff', 0.3); });
plano({ t: g2[0], set: plz, cast: [lola], ver: [soga, tito.g, ...gL], zoom: 0.95,
  on(t) { put(lola, LZ.x, LZ.z, 0); lola.setFace('grito'); lola.pose(saltaTrio(t, g2, ph2(t))); },
  post(t) { soga2(t); titoHombro(t, { mira: [0.2, 0], vuela: 0.6 * g2.reduce((s, g) => s + bell(t, g - 0.02, g + 0.16), 0), aleteo: 10 }); tito.g.position.y += rebota(t, g2);
    const j = cualG(t, g2); globos(t, j, g2); gL[j].rotateZ(j % 2 ? -0.087 : 0.087); },
  cam: enc(LZ, YL, { d: 2.1, lado: 0.4, fov: 42, acerca: 0.1, arriba: 0.28 }) });
g2.forEach(g => sfx(g, 'thud', 0.4));
const T1_PLANO = g2[0];
/** Zoom-punch del huss (fórmula del nicho) y temblor (fracción del ancho). */
const punchHuss = (t, gs) => gs.reduce((m, g) => { const f = (t - g) * 30; if (f < 0) return m;
  const v = f < 4 ? 0.18 * (1 - (1 - f / 4) ** 3) : f < 10 ? 0.18 : f < 16 ? 0.18 - 0.10 * (f - 10) / 6 : 0.08; return Math.max(m, v); }, 0);
const temblor = (t, gs) => gs.reduce((s, g) => { const f = (t - g) * 30; return f >= 0 && f < 6 ? s + 0.015 * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : s; }, 0);
// el plano 1 deja a Lola con la soga lista antes del trío
{ const p1 = E.planos.find(p => p.t === F[1].start); p1.ver.push(soga); const post0 = p1.post; p1.post = (t, u, kk, dd) => { post0(t, u, kk, dd); soga2(t); }; }
{ const p0 = E.planos.find(p => p.t === T_MENOS); p0.ver.push(soga); const post0 = p0.post; p0.post = (t, u, kk, dd) => { post0(t, u, kk, dd); sogaEn(lola, 0, 1); }; }

// ================================================ 3 · LA APUESTA ================================================
// 3 · "Tito no habla. Nunca habló…" (primerísimo plano de Tito parpadeando)  "…hasta una noche en el techo." (flash del techo de noche)
// (21-dic) ahora es "Mi paloma Tito no dice ni pío.": solo el primerísimo plano de Tito; el flash del techo ya no va.
plano({ t: F[3].start, set: plz, cast: [lola], ver: [tito.g],
  on(t) { lolaPlaza(t, 'neutral', { head: [0.02, 0.2, 0] }); }, post(t, u) { titoHombro(t, { mira: [0, 0.1 * sin(t * 2)] }); tito.hd.scale.y = 1 - 0.5 * bell(u % 1.4, 0.6, 0.75); },
  cam: camA(titoCab, { dx: -0.45, dy: 0.04, dz: 0.7, ly: -0.14, fov: 38, acerca: 0.15 }) });
// techo de noche
const LT = { x: 0.3, z: RZ - 0.7 };                     // donde se sienta Lola en el techo (mira hacia -z: la luna)
const SENT = { legL: [-1.85, 0, 0.12], legR: [-1.85, 0, -0.12] };
const sentY = () => RT + lola.dims.dep * 0.5 - lola.dims.leg;
const lolaTecho = (t, cara0, extra = {}) => { put(lola, LT.x, LT.z, PI, sentY()); lola.setFace(cara0); lola.pose({ ...ANIM.idle(t), ...SENT, armL: [-1.25, 0, -0.42], armR: [-1.25, 0, 0.42], head: [0.12, 0, 0], lean: 0.12, ...extra }); };
const TT = { x: LT.x - 0.42, z: LT.z - 0.05 };          // Tito al lado (a la izquierda de ella, mirando lo mismo)
const titoTecho = (t, o = {}, esc = 0.95) => titoEn(t, TT.x, RT, TT.z, PI + 0.25, { mira: [0.2, 0], ...o }, esc);
const camTechoAtras = cam2([LT.x + 0.9, RT + 1.05, LT.z + 2.3], [LT.x - 0.4, RT + 0.6, LT.z - 2.0], [LT.x + 0.8, RT + 1.0, LT.z + 2.1], [LT.x - 0.4, RT + 0.62, LT.z - 2.0], 46);

// ================================================ 4-11 · LAS MASCOTAS QUE HABLAN ================================================
// 4 · panadería: "El gato del panadero le avisa cuándo sacar el pan." (el gato sentado frente al horno)
const GH = { x: HO.x + 0.15, z: HOZ + 0.55 };
const gatoHorno = (t, o = {}) => { gato.g.position.set(GH.x, 0, GH.z); gato.g.rotation.y = PI + 0.15; gato.g.scale.setScalar(1); gato.anim(t, o); };
const PNH = { x: GH.x + 0.95, z: GH.z - 0.3 };
const panaHorno = (t, cara0, extra = {}) => { put(pana, PNH.x, PNH.z, hacia(PNH, GH) + 0.2); pana.setFace(cara0); pana.pose({ ...ANIM.idle(t), ...extra }); };
plano({ t: F[4].start, set: pan, cast: [pana], ver: [gato.g],
  on(t) { panaHorno(t, 'feliz', { head: [0.25, 0, 0] }); }, post(t) { gatoHorno(t, { mira: [0.1, 0] }); },
  cam: cam2([GH.x + 0.9, 0.95, GH.z + 2.1], [GH.x + 0.25, 0.5, GH.z - 0.3], [GH.x + 0.85, 0.93, GH.z + 1.95], [GH.x + 0.25, 0.51, GH.z - 0.3], 44) });
sfx(F[4].start + 0.1, 'whoosh', 0.2);
// 5 · "Ya. Ya. Ya está." (golpea el vidrio con la pata; un globo por "ya")  "Sácalo." (gira hacia el panadero)
const YAS = E.palabras(5).filter(w => ['ya', 'now'].includes(nrm(w.text))).map(w => w.start), T_SACA = W(5, 'sacalo', 'take');
const golpeaPata = t => YAS.reduce((s, g) => s + bell(t, g - 0.12, g + 0.12), 0);
plano({ t: F[5].start, set: pan, cast: [pana], ver: [gato.g, ...B.ya],
  on(t) { panaHorno(t, 'sorprendida', { head: [0.2, 0, 0] }); }, post(t) { gatoHorno(t, { habla: 1, golpea: golpeaPata(t), mira: [0.15, 0] }); B.ya.forEach((b, n) => pop(b, gato, t, (YAS[n] ?? 99) - 0.03, Infinity, { sube: 0.04, lado: (n - 1) * 0.22, s: 0.8 })); },
  cam: (t, u) => ({ pos: [GH.x + 0.7, 0.75, GH.z + 1.25 - 0.08 * u], look: [GH.x, 0.42, GH.z - 0.2], fov: 42 }) });
YAS.forEach(g => sfx(g, 'tap', 0.4));
plano({ t: T_SACA, set: pan, cast: [pana], ver: [gato.g, B.sacalo],
  on(t) { panaHorno(t, 'sorprendida', { armL: [-0.6, 0, 0.3], armR: [-0.6, 0, -0.3] }); }, post(t) { gatoHorno(t, { habla: 1, mira: [0.2, -0.9] }); pop(B.sacalo, gato, t, T_SACA + 0.05, Infinity, { sube: 0.04, lado: 0.22, s: 0.8 }); },
  cam: (t, u) => ({ pos: [GH.x - 0.45, 0.65, GH.z + 1.2 - 0.06 * u], look: [GH.x + 0.2, 0.42, GH.z], fov: 40 }) });
sfx(T_SACA + 0.05, 'pop', 0.3);
// 6 · despacho: "El loro de la alcaldesa le escribe los discursos." (el loro con una pluma en el pico, escribiendo)
const ESC = des.anchors.escritorio, LR = { x: ESC.x + 0.15, y: ESC.y + 0.02, z: ESC.z - 0.18 };
const loroEsc = (t, o = {}) => { loro.g.position.set(LR.x, LR.y, LR.z); loro.g.rotation.y = 0.35; loro.g.scale.setScalar(0.7); loro.pluma.visible = true; loro.lentes.visible = false; loro.anim(t, { picotea: 0.5, mira: [-0.45, 0], ...o }); };
plano({ t: F[6].start, set: des, cast: [alc], ver: [loro.g, papel],
  on(t) { put(alc, ESC.x - 0.65, ESC.z - 0.45, 0.6); alc.setFace('feliz'); alc.pose({ ...ANIM.idle(t, 1), head: [0.25, 0.4, 0] }); },
  post(t) { loroEsc(t); papel.position.set(LR.x + 0.02, LR.y + 0.004, LR.z + 0.12); papel.rotation.set(-PI / 2, 0, 0.3); },
  cam: (t, u) => ({ pos: [LR.x + 0.9, LR.y + 0.75, LR.z + 0.75 - 0.06 * u], look: [LR.x, LR.y + 0.12, LR.z], fov: 42 }) });
sfx(F[6].start + 0.2, 'tap', 0.15); sfx(F[6].start + 0.5, 'tap', 0.15);
// 7 · plaza, atril: "Son mejores que los de ella." (la alcaldesa lee y el público le aplaude… al loro)
const ORA = { x: AT.x + atr.anchors.orador.x, z: AT.z + atr.anchors.orador.z + 0.05 }, HTA = atr.anchors.orador.y;
const alcAtril = (t, cara0, extra = {}) => { put(alc, ORA.x, ORA.z, 0.15, HTA); alc.setFace(cara0); alc.pose({ ...ANIM.idle(t, 1), armL: [-0.9, 0, 0.15], armR: [-0.9, 0, -0.15], ...extra }); };
const aplauden = (t, cs, cara0 = 'feliz', mira = null) => cs.forEach((c, j) => { const p = { x: ORA.x - 1.5 + j * 0.75, z: ORA.z + 1.9 + 0.35 * (j % 2) }; put(c, p.x, p.z, PI + 0.15 * (j - 1.5)); c.setFace(cara0);
  const b = Math.abs(sin(t * 9 + j)); c.pose({ ...ANIM.idle(t, j), armL: [-1.3, 0, -0.1 - 0.2 * b], armR: [-1.3, 0, 0.1 + 0.2 * b], head: [-0.15, mira ? mira(j) : 0, 0] }); });
const PUB7 = [vec[0], vec[1], vec[3], abu];
plano({ t: F[7].start, set: plz, cast: [alc, ...PUB7], ver: [atr.group, loro.g],
  on(t) { alcAtril(t, 'feliz'); aplauden(t, PUB7, 'feliz', j => 0.35); }, post(t) { posar(loro, alc, 'hombroR', { giro: 0 }); loro.g.scale.setScalar(0.62); loro.pluma.visible = false; loro.anim(t, { mira: [0.2, 0], vuela: 0.3 + 0.3 * Math.abs(sin(t * 5)), aleteo: 6 }); },
  cam: cam2([ORA.x + 0.9, 1.95, ORA.z + 3.4], [ORA.x, 1.3, ORA.z], [ORA.x + 0.85, 1.92, ORA.z + 3.2], [ORA.x, 1.31, ORA.z], 46) });
for (let n = 0; n < 6; n++) sfx(F[7].start + 0.1 + n * 0.17, 'tap', 0.18);
// 8 · calle: "El perro del cartero lee las direcciones." (en la canasta de la bici, sobre en la boca)  "En voz alta." (de cerca, ladra el sobre)
const ZB = 1.75;
function ciclista(x, t) { biciG.position.set(x, 0, ZB); biciG.rotation.set(0, 0, 0); rayos.forEach(r => { r.rotation.z = -x / 0.3; });
  const ph = x / 0.9; put(cart, x - 0.08, ZB, PI / 2, 0.3); cart.setFace('feliz');
  cart.pose({ armR: [-1.25, 0, -0.05], armL: [-1.25, 0, 0.05], legL: [-0.6 + 0.45 * sin(ph * 2 * PI), 0, 0.05], legR: [-0.6 - 0.45 * sin(ph * 2 * PI), 0, -0.05], head: [0.05, 0.25, 0], lean: 0.12, snap: true }); }
const perroCanasta = (t, o = {}) => { biciG.updateMatrixWorld(true); _a.set(0.66, 0.78, 0); biciG.localToWorld(_a); per.g.position.copy(_a); per.g.rotation.set(0, PI / 2, 0); per.g.scale.setScalar(0.8); per.anim(t, { sit: 1, wag: 0.6, ...o });
  per.jaw.getWorldPosition(_b); sobreP.position.copy(_b); sobreP.position.x += 0.06; sobreP.rotation.set(0, PI / 2, 0.15); };
const T_VOZ = W(8, 'en', 'out');
plano({ t: F[8].start, set: cal, cast: [cart], ver: [biciG, per.g, sobreP],
  on(t, u) { ciclista(-1.6 + 1.2 * u, t); }, post(t) { perroCanasta(t, { mira: [0.3, 0] }); },
  cam: (t, u) => ({ pos: [-0.6 + 1.2 * u, 1.3, ZB + 3.0], look: [-1.1 + 1.2 * u, 0.85, ZB], fov: 44 }) });
sfx(F[8].start + 0.1, 'roll', 0.3);
plano({ t: T_VOZ, set: cal, cast: [cart], ver: [biciG, per.g, sobreP],
  on(t, u) { ciclista(-0.4 + 0.5 * u, t); }, post(t) { perroCanasta(t, { ladra: Math.abs(sin(t * 12)), mira: [0.35, 0] }); },
  cam: (t, u) => { per.g.getWorldPosition(_a); return { pos: [_a.x + 0.75, _a.y + 0.2, _a.z + 0.75], look: [_a.x, _a.y + 0.15, _a.z], fov: 40 }; } });
// 9 · "Y opina de cada vecino." (frente a una casa: globo "¡ESTE NO SALUDA!"; el vecino de la casa, ofendido)
const CASA = cal.anchors.casas[3] || new THREE.Vector3(2.6, 0, -3.9);
plano({ t: F[9].start, set: cal, cast: [cart, vec[4]], ver: [biciG, per.g, B.noSaluda],
  on(t) { ciclista(CASA.x - 0.5, t); cart.pose({ ...ANIM.idle(t), armR: [-1.25, 0, -0.05], armL: [-1.25, 0, 0.05], legL: [-0.6, 0, 0.05], legR: [-0.6, 0, -0.05], head: [0.1, -0.5, 0], snap: true });
    put(vec[4], CASA.x + 0.4, ZB - 1.3, PI * 0.15); vec[4].setFace('enojada'); vec[4].pose({ ...ANIM.idle(t, 2), armR: [-0.4, 0, -0.2], head: [0, 0.3, 0] }); },
  post(t) { perroCanasta(t, { ladra: Math.abs(sin(t * 12)) * 0.8, mira: [0.1, -1.0] }); sobreP.visible = false; pop(B.noSaluda, per, t, F[9].start + 0.15, Infinity, { sube: 0.04, lado: -0.3, s: 0.8 }); },
  cam: cam2([CASA.x + 0.2, 1.2, ZB + 2.6], [CASA.x, 0.95, ZB - 0.4], [CASA.x + 0.15, 1.18, ZB + 2.4], [CASA.x, 0.96, ZB - 0.4], 50) });
sfx(F[9].start + 0.15, 'pop', 0.3);
// 10 · bingo: "Hasta el pez del bingo canta los números." (la pecera sobre la mesa, globo "¡33!")
const MB = bin.anchors.mesa;
const bingoGente = t => { put(abu, MB.x, MB.z - 0.65, 0); abu.setFace('feliz'); abu.pose({ ...ANIM.idle(t), armL: [-0.9, 0, 0.1], armR: [-0.9, 0, -0.1] });
  [[vec[5], MB.x - 1.0, MB.z + 0.5, 2.3], [vec[6], MB.x + 1.0, MB.z + 0.45, -2.3]].forEach(([c, x, z, y], j) => { put(c, x, z, y); c.setFace('sorprendida'); c.pose({ ...ANIM.idle(t, j), head: [0.1, 0, 0] }); }); };
plano({ t: F[10].start, set: bin, cast: [abu, vec[5], vec[6]], ver: [pecera, B.b33],
  on(t) { bingoGente(t); pecera.position.set(MB.x + 0.05, MB.y, MB.z + 0.05); pecera.scale.setScalar(1); }, post(t) { pop(B.b33, pecera, t, mitad(10, 0.45), Infinity, { sube: 0.02, lado: 0.12, s: 0.72 }); },
  cam: (t, u) => ({ pos: [MB.x + 0.35, MB.y + 0.5, MB.z + 1.55 - 0.12 * u], look: [MB.x + 0.05, MB.y + 0.25, MB.z], fov: 44 }) });
sfx(mitad(10, 0.45), 'pop', 0.35);
// 11 · "Y Tito… me mira." (Lola y Tito frente a frente en el cuarto, plano y contraplano; Tito parpadea)
const CB = { x: -0.75, y: 0.53, z: -0.95 };             // pie de la cama (Tito)
const LC = { x: 0.05, z: -0.95 };                       // Lola frente a él (mira hacia -x)
const titoCama = (t, o = {}, esc = 0.95) => titoEn(t, CB.x, CB.y, CB.z, PI / 2, { mira: [0.25, 0], ...o }, esc);
const lolaCuarto = (t, cara0, extra = {}) => { put(lola, LC.x, LC.z, -PI / 2); lola.setFace(cara0); lola.pose(lolaIdle(t, { head: [0.2, 0, 0], ...extra })); };
const T_MIRA = mitad(11, 0.5);
plano({ t: F[11].start, set: cuD, cast: [lola], ver: [tito.g],
  on(t) { lolaCuarto(t, 'neutral'); }, post(t) { titoCama(t); },
  cam: (t, u) => ({ pos: [CB.x - 0.55, 0.95, CB.z + 0.5 - 0.04 * u], look: [LC.x, 0.82, LC.z], fov: 40 }) });
plano({ t: T_MIRA, set: cuD, cast: [lola], ver: [tito.g],
  on(t) { lolaCuarto(t, 'aburrida'); }, post(t, u) { titoCama(t); tito.hd.scale.y = 1 - 0.6 * bell(u, 0.35, 0.5); },
  cam: (t, u) => ({ pos: [LC.x - 0.1, 0.92, LC.z + 0.45 - 0.04 * u], look: [CB.x, 0.72, CB.z], fov: 40 }) });

// ================================================ 12-17 · LAS CLASES ================================================
// 12 · "Le enseñé con tarjetas." + "Pan." "Hola." "Lola." (un plano por tarjeta)
const T12 = [W(12, 'pan', 'bread'), W(12, 'hola', 'hi'), W(12, 'lola', 'lola')];
const CARDS = [tPan, tHola, tLola];
const enMano = (o, d = 0.02, rx = 0) => { lola.hand('L', _a); lola.hand('R', _b); _a.lerp(_b, 0.5); o.position.copy(_a); o.position.x -= 0.03; o.position.y += 0.14; o.rotation.set(rx, -PI / 2, 0); };
plano({ t: F[12].start, set: cuD, cast: [lola], ver: [tito.g, tPan],
  on(t) { lolaCuarto(t, 'picara', { ...manos(0.25) }); }, post(t) { titoCama(t); enMano(tPan); },
  cam: cam2([LC.x - 0.3, 1.15, LC.z + 1.6], [CB.x * 0.5 + LC.x * 0.5, 0.75, LC.z], [LC.x - 0.32, 1.12, LC.z + 1.45], [CB.x * 0.5 + LC.x * 0.5, 0.76, LC.z], 44) });
sfx(F[12].start + 0.1, 'whoosh', 0.2);
CARDS.forEach((c, n) => plano({ t: T12[n], set: cuD, cast: [lola], ver: [tito.g, c],
  on(t) { lolaCuarto(t, n === 2 ? 'feliz' : 'hablando', { ...manos(0.25) }); }, post(t, u) { titoCama(t, { picotea: n === 0 ? 0.6 : 0, mira: [0.3, 0.15 * (n - 1)] }); enMano(c); },
  cam: (t, u) => { c.getWorldPosition(_a); return { pos: [_a.x - 0.62 + 0.04 * u, _a.y + 0.08, _a.z + 0.62 + 0.12 * (n - 1)], look: [_a.x - 0.05, _a.y - 0.03, _a.z - 0.05], fov: 42 }; } }));
T12.forEach(g => sfx(g, 'tap', 0.25));
// 13 · "Se comió la de pan." (Tito con un pedazo de tarjeta en el pico)
plano({ t: F[13].start, set: cuD, cast: [lola], ver: [tito.g, tMordida, pedazo],
  on(t) { lolaCuarto(t, 'aburrida', { ...manos(0.1) }); }, post(t, u) { titoCama(t, { mira: [-0.1, 0.2 * sin(t * 3)] }); enMano(tMordida); tMordida.position.y -= 0.12;
    tito.hd.updateMatrixWorld(true); _a.set(0, 0.035 * 1.45, 0.1 * 1.45); tito.hd.localToWorld(_a); pedazo.position.copy(_a); pedazo.rotation.set(0, PI / 2, 0.4 * sin(t * 7)); },
  cam: camA(titoCab, { dx: 0.15, dy: 0.06, dz: 0.55, ly: -0.04, fov: 40 }) });
sfx(F[13].start + 0.15, 'tap', 0.2);
// 14 · "Le puse un micrófono." (Lola sostiene el micrófono de juguete frente a Tito)
plano({ t: F[14].start, set: cuD, cast: [lola], ver: [tito.g, micro],
  on(t, u) { lolaCuarto(t, 'picara', { armR: [-1.5, 0, 0.15 + 0.1 * sm(u, 0, 0.4)], armL: [-0.2, 0, 0.1] }); },
  post(t) { titoCama(t, { mira: [0.1, 0.1] }); lola.hand('R', _a); micro.position.copy(_a); micro.rotation.set(0, 0, PI / 2 - 0.3); micro.position.y -= 0.02; },
  cam: (t, u) => ({ pos: [CB.x + 0.3, 0.95, CB.z + 0.95 - 0.06 * u], look: [CB.x + 0.3, 0.72, CB.z], fov: 42 }) });
// 15 · "Se sentó arriba." (Tito encima del micrófono acostado, como en un nido)
plano({ t: F[15].start, set: cuD, cast: [lola], ver: [tito.g, micro],
  on(t) { lolaCuarto(t, 'aburrida', { head: [0.3, 0, 0.1] }); }, post(t, u) { micro.position.set(CB.x + 0.05, CB.y + 0.03, CB.z); micro.rotation.set(0, 0, PI / 2); titoEn(t, CB.x + 0.08, CB.y + 0.06, CB.z, PI / 2, { mira: [-0.1, 0.4] }, 0.95); tito.g.position.y += 0.04 * (1 - sm(u, 0, 0.3)); },
  cam: (t, u) => ({ pos: [CB.x + 0.55, 0.78, CB.z + 0.6 - 0.05 * u], look: [CB.x + 0.05, 0.62, CB.z], fov: 40 }) });
sfx(F[15].start + 0.15, 'puff', 0.25);
// 16 · panadería: "Clases con el gato." (el gato con un puntero frente a Tito y Lola)
const LPN = { x: GH.x + 0.7, z: GH.z + 1.0 };
const titoPiso = (t, x, z, yaw, o = {}, y = 0) => titoEn(t, x, y, z, yaw, o, 0.95);
const punteroGato = (t, f = 0) => { gato.hd.getWorldPosition(_a); puntero.position.set(_a.x + 0.12, _a.y - 0.05 + 0.05 * sin(t * 6) * f, _a.z + 0.2); puntero.rotation.set(-0.5 + 0.2 * sin(t * 6) * f, 0.4, 0); };
plano({ t: F[16].start, set: pan, cast: [lola], ver: [gato.g, tito.g, puntero],
  on(t) { put(lola, LPN.x, LPN.z, hacia(LPN, GH)); lola.setFace('feliz'); lola.pose(lolaIdle(t, { head: [0.25, 0, 0] })); },
  post(t) { gato.g.position.set(GH.x, 0, GH.z); gato.g.rotation.y = 0.6; gato.g.scale.setScalar(1); gato.anim(t, { habla: 1, mira: [0.1, 0] }); punteroGato(t, 1); titoPiso(t, LPN.x - 0.35, LPN.z - 0.15, hacia({ x: LPN.x - 0.35, z: LPN.z - 0.15 }, GH), { mira: [0.1, 0] }); },
  cam: cam2([GH.x + 1.9, 0.9, GH.z + 0.1], [GH.x + 0.35, 0.48, GH.z + 0.55], [GH.x + 1.8, 0.88, GH.z + 0.15], [GH.x + 0.35, 0.49, GH.z + 0.55], 46) });
// 17 · "Aprendí yo." (el gato le habla a Lola; Lola saca el pan con la pala; Tito duerme atrás)
plano({ t: F[17].start, set: pan, cast: [lola], ver: [gato.g, tito.g, pala, B.yaSacalo, zz],
  on(t, u) { put(lola, GH.x + 0.45, GH.z + 0.25, -PI / 2 + 0.35); lola.setFace(u > 0.5 ? 'risa' : 'picara'); const e = sm(u, 0.2, 0.7); lola.pose(lolaIdle(t, { armL: [-1.1, 0, -0.2], armR: [-1.1, 0, 0.2], lean: 0.1 - 0.15 * e, head: [0.1, 0, 0] })); },
  post(t, u) { gato.g.position.set(GH.x - 0.35, 0, GH.z + 0.2); gato.g.rotation.y = 1.2; gato.g.scale.setScalar(1); gato.anim(t, { habla: 1, mira: [0.15, 0] });
    lola.hand('L', _a); lola.hand('R', _b); _a.lerp(_b, 0.5); pala.position.copy(_a); pala.rotation.set(0.15, lola.root.rotation.y, 0); const e = sm(u, 0.2, 0.7); pala.position.y += 0.02;
    pop(B.yaSacalo, gato, t, F[17].start + 0.05, Infinity, { sube: 0.04, s: 0.85 });
    titoPiso(t, GH.x - 0.6, GH.z + 1.05, 0.8, { mira: [-0.9, 0] }); tito.hd.position.z = 0.03; zz.position.set(GH.x - 0.55, 0.45 + 0.05 * sin(t * 2), GH.z + 1.05); zz.quaternion.copy(camera.quaternion); },
  cam: cam2([GH.x + 0.35, 0.95, GH.z + 2.0], [GH.x + 0.05, 0.6, GH.z + 0.25], [GH.x + 0.33, 0.93, GH.z + 1.85], [GH.x + 0.05, 0.61, GH.z + 0.25], 46) });
sfx(F[17].start + 0.5, 'whoosh', 0.2);

// ================================================ 18-22 · EL CONCURSO SE ANUNCIA ================================================
// 18 · "Los vecinos me tenían lástima." (le palmean la cabeza al pasar)
const PAS = [[vec[0], -1.2, 1], [vec[1], -0.2, -1], [abu, 0.8, 1]];
plano({ t: F[18].start, set: plz, cast: [lola, ...PAS.map(p => p[0])], ver: [tito.g],
  on(t, u) { lolaPlaza(t, 'triste', { head: [0.15, 0, 0] });
    PAS.forEach(([c, ph, dir], j) => { const d = (u - 0.6 + j * 0.55) * 0.75 * dir; put(c, LZ.x + d, LZ.z - 0.45 - 0.1 * j, dir > 0 ? PI / 2 : -PI / 2); c.setFace('triste');
      const cerca = Math.max(0, 1 - Math.abs(d) / 0.35); c.pose({ ...ANIM.step(c, Math.abs(d)), armR: [-2.3 * cerca, 0, (dir > 0 ? -0.6 : 0.6) * cerca], head: [0.15, 0.4 * dir, 0] }); }); },
  post(t) { titoHombro(t, { mira: [0.1, 0.3] }); },
  cam: enc(LZ, YL, { d: 2.2, lado: 0.1, fov: 46, arriba: 0.25 }) });
// 19 · "Pobre. Le tocó la que no habla." (dos señoras murmurando; sus mascotas también)
const SM = { x: LZ.x + 1.5, z: LZ.z - 1.3 };
plano({ t: F[19].start, set: plz, cast: [sen, abu], ver: [gatoN.g, per2.g, B.psst1, B.psst2],
  on(t) { put(sen, SM.x, SM.z, 0.9); put(abu, SM.x + 0.55, SM.z + 0.1, -1.1); [sen, abu].forEach((c, j) => { c.setFace('triste'); c.pose({ ...ANIM.talk(t, j * 2), armR: [-1.6, 0, 0.5], lean: 0.12, head: [0.1, 0, j ? 0.15 : -0.15] }); }); },
  post(t) { gatoN.g.position.set(SM.x - 0.05, 0, SM.z + 0.45); gatoN.g.rotation.y = 1.0; gatoN.anim(t, { habla: 0.6 }); per2.g.position.set(SM.x + 0.6, 0, SM.z + 0.55); per2.g.rotation.y = -1.2; per2.g.scale.setScalar(1); per2.anim(t, { sit: 1, ladra: 0.3 * Math.abs(sin(t * 9)), mira: [0, 0.3] });
    pop(B.psst1, sen, t, F[19].start + 0.1, Infinity, { sube: 0.02, lado: 0.2, s: 0.9 }); pop(B.psst2, gatoN, t, mitad(19, 0.5), Infinity, { sube: 0.02, s: 0.9 }); },
  cam: cam2([SM.x + 0.3, 1.15, SM.z + 1.9], [SM.x + 0.28, 0.85, SM.z], [SM.x + 0.28, 1.13, SM.z + 1.75], [SM.x + 0.28, 0.86, SM.z], 44) });
// 20 · "Y el sábado era el concurso." (cartel en un poste de la calle)
plano({ t: F[20].start, set: cal, cast: [], ver: [poste],
  cam: (t, u) => ({ pos: [PO.x + 0.35, 1.65, PO.z + 1.6 - 0.15 * u], look: [PO.x, 1.55, PO.z], fov: 44 }) });
sfx(F[20].start + 0.05, 'whoosh', 0.25);
// (21-dic) la promesa: "…Delante de todos." → Lola junto al póster, de frente, asustada, con Tito callado en el hombro
const T_DELANTE = W(20, 'delante', 'in'), LPO = { x: PO.x - 0.5, z: PO.z + 0.5 };
plano({ t: T_DELANTE, set: cal, cast: [lola], ver: [poste, tito.g],
  on(t, u) { put(lola, LPO.x, LPO.z, 0.25); lola.setFace(u > 0.3 ? 'sorprendida' : 'neutral'); lola.pose(lolaIdle(t, { head: [0.02, 0.15 * (1 - sm(u, 0.1, 0.4)), 0.05] })); },
  post(t) { titoHombro(t, { mira: [0.1, 0.3] }); },
  cam: push(enc(LPO, YL, { d: 1.15, lado: -0.2, fov: 42, arriba: 0.26 }), 0.08) });
sfx(T_DELANTE, 'thud', 0.25);
// 21 · "El de mascotas que hablan." (Lola lee el cartel con Tito)  "Lo gana siempre el loro." (vitrina con trofeos de loros)
const T_GANA = W(6, 'siempre', 'always');                 // (21-dic) "…Siempre gana." → la vitrina de copas del loro
plano({ t: F[21].start, set: cal, cast: [lola], ver: [poste, tito.g],
  on(t) { put(lola, PO.x - 0.35, PO.z + 0.7, PI - 0.4); lola.setFace('picara'); lola.pose(lolaIdle(t, { head: [-0.15, 0, 0] })); }, post(t) { titoHombro(t, { mira: [0.3, 0] }); },
  cam: (t, u) => ({ pos: [PO.x - 0.7, 1.2, PO.z + 2.1 - 0.1 * u], look: [PO.x - 0.15, 1.15, PO.z], fov: 44 }) });
const VT = { x: 1.55, z: -1.45 }; vitrina.position.set(VT.x, 0, VT.z); vitrina.rotation.y = -0.35;
plano({ t: T_GANA, set: des, cast: [], ver: [vitrina, brillo],
  post(t) { brillo.position.set(VT.x + 0.05, 1.5, VT.z + 0.4); brillo.quaternion.copy(camera.quaternion); brillo.scale.setScalar(0.7 + 0.5 * Math.abs(sin(t * 6))); },
  cam: (t, u) => ({ pos: [VT.x - 0.75, 1.2, VT.z + 2.2 - 0.12 * u], look: [VT.x, 1.05, VT.z], fov: 44 }) });
sfx(T_GANA + 0.1, 'clang', 0.2);
// 22 · "Lo anoté igual." (Lola escribe TITO en la planilla, letra por letra)
plano({ t: F[22].start, set: plz, cast: [lola], ver: [planilla, tito.g],
  on(t, u, kk) { put(lola, PL.x, PL.z + 0.5, PI); lola.setFace('enojada'); lapiz.visible = true; escribeTito(sm(kk, 0.15, 0.85)); const w = sin(t * 18) * 0.06;
    lola.pose(lolaIdle(t, { armR: [-1.0 + w, 0, 0.1 + w], armL: [-0.6, 0, -0.1], head: [0.45, 0, 0], lean: 0.18 })); },
  post(t) { titoHombro(t, { mira: [-0.5, 0] }); },
  cam: (t, u) => ({ pos: [PL.x + 0.35, 1.45, PL.z - 0.35 - 0.05 * u], look: [PL.x, 0.75, PL.z + 0.05], fov: 42 }) });
for (let n = 0; n < 4; n++) sfx(mitad(22, 0.2 + n * 0.17), 'tap', 0.15);

// ================================================ 23-25 · PRÁCTICA EN EL TECHO ================================================
const LP = { x: 0.2, z: RZ };                           // Lola parada en el techo (mira hacia +x)
const TP = { x: 0.95, y: RT + 0.25, z: RZ };            // Tito sobre una caja, frente a ella
const ensayo = (t, cara0, extra = {}) => { put(lola, LP.x, LP.z, PI / 2, RT); lola.setFace(cara0); lola.pose(lolaIdle(t, extra)); caja.position.set(TP.x, RT + 0.125, TP.z); };
const titoCaja = (t, o = {}) => titoEn(t, TP.x, TP.y, TP.z, -PI / 2, { mira: [0.3, 0], ...o }, 0.95);
plano({ t: F[23].start, set: teD, cast: [lola], ver: [tito.g, caja], velo: [atarde, 0.16],
  on(t) { ensayo(t, 'feliz', { ...ANIM.talk(t) }); }, post(t) { titoCaja(t); },
  cam: cam2([LP.x + 0.5, RT + 1.2, LP.z + 2.4], [LP.x + 0.45, RT + 0.7, LP.z], [LP.x + 0.48, RT + 1.15, LP.z + 2.2], [LP.x + 0.45, RT + 0.71, LP.z], 44) });
// 24 · trío: TRES PALMADAS de Lola (como un entrenador); Tito mueve la cabeza en cada una, pero no dice nada
const g24 = GS(24);
const palma = t => g24.reduce((s, g) => Math.max(s, 1 - Math.abs(t - g) / 0.1), 0);
const aplaude = t => { const c = clamp(palma(t), 0, 1); return { armL: [-1.35, 0, lerp(0.42, -0.1, c)], armR: [-1.35, 0, lerp(-0.42, 0.1, c)] }; };
trioHuss(24, { set: teD, cast: [lola], ver: [tito.g, caja, ...gL], velo: [atarde, 0.16] }, [
  enc(LP, RT + YL, { d: 1.8, yaw: PI / 2, lado: -0.25, fov: 42, acerca: 0.1, arriba: 0.3 }),
  cam2([TP.x - 0.6, RT + 0.75, TP.z + 0.7], [TP.x, RT + 0.45, TP.z], [TP.x - 0.56, RT + 0.74, TP.z + 0.65], [TP.x, RT + 0.46, TP.z], 42),
  enc(LP, RT + YL, { d: 2.3, yaw: PI / 2 + 0.7, lado: 0.2, fov: 44, acerca: 0.15, arriba: 0.3 }),
], (t, j) => { ensayo(t, 'grito', { ...aplaude(t), head: [0.05, 0, 0] }); },
(t, j) => { const b = g24.reduce((s, g) => s + bell(t, g - 0.02, g + 0.18), 0); titoCaja(t, { mira: [0.3 - 0.6 * b, 0] }); globos(t, j, g24); }, { amp: 0.02 });
g24.forEach(g => sfx(g, 'tap', 0.55));
// 25 · "Él miraba." (atardecer) "Yo hablaba." (de noche, otro día: la luz cambia)
const T_YO = W(25, 'yo', 'i');
plano({ t: F[25].start, set: teD, cast: [lola], ver: [tito.g, caja], velo: [atarde, 0.24],
  on(t) { ensayo(t, 'hablando', { ...ANIM.talk(t, 1) }); }, post(t) { titoCaja(t, { mira: [0.3, 0] }); },
  cam: (t, u) => ({ pos: [TP.x + 0.55, RT + 0.6, TP.z + 0.75 - 0.05 * u], look: [TP.x - 0.1, RT + 0.45, TP.z], fov: 42 }) });
plano({ t: T_YO, set: teN, cast: [lola], ver: [tito.g, caja],
  on(t) { ensayo(t, 'enojada', { ...ANIM.talk(t * 1.3, 2), armR: [-1.6 - 0.3 * sin(t * 6), 0, -0.3] }); }, post(t) { titoCaja(t, { mira: [0.3, 0] }); },
  cam: enc(LP, RT + YL, { d: 1.9, yaw: PI / 2 - 0.5, lado: 0.1, fov: 42 }) });

// ================================================ 26-38 · EL CONCURSO ================================================
const PUBLICO = [vec[0], vec[1], vec[2], vec[3], vec[5], vec[6], abu, sen];
const PUBPOS = PUBLICO.map((c, j) => ({ x: T0.x + [-1.25, -0.45, 0.45, 1.25][j % 4] + 0.08 * sin(j * 3.1), z: T0.z + 1.3 + Math.floor(j / 4) * 0.75 }));
const publico = (t, cara = 'feliz', pose = () => ({}), quien = PUBLICO) => PUBLICO.forEach((c, j) => { if (!quien.includes(c)) return; const p = PUBPOS[j]; put(c, p.x, p.z, hacia(p, CEN) + 0.15 * sin(j * 2.1));
  c.setFace(typeof cara === 'function' ? cara(j) : cara); c.pose({ ...ANIM.idle(t, j * 1.3), head: [-0.08, 0.05 * sin(t + j), 0], ...pose(j) }); });
const mascotasPublico = t => { per2.g.position.set(PUBPOS[1].x + 0.4, 0, PUBPOS[1].z + 0.1); per2.g.rotation.y = PI; per2.g.scale.setScalar(1); per2.anim(t, { sit: 1, wag: 0.5 });
  posar(loro2, sen, 'hombroL'); loro2.g.scale.setScalar(0.6); loro2.anim(t, {}); };
const enEsc = (x = CEN.x, z = CEN.z) => ({ x, z });
// 26 · "Llegó el sábado." (el escenario, banderines, público)
plano({ t: F[26].start, set: plz, cast: PUBLICO, ver: [tar.group, per2.g, loro2.g],
  on(t) { publico(t); }, post(t) { mascotasPublico(t); tar.update(t); },
  cam: cam2([T0.x + 1.2, 2.3, T0.z + 5.4], [T0.x, 0.9, T0.z - 0.6], [T0.x + 1.15, 2.25, T0.z + 5.1], [T0.x, 0.92, T0.z - 0.6], 50) });
sfx(F[26].start + 0.1, 'riser', 0.2);
// 27 · "El gato recitó una receta." (en el escenario, globo largo)  "Entera." (el público mira el reloj)
const T_ENTERA = W(27, 'entera', 'the', 0, 1);
const gatoEsc = (t, o = {}) => { gato.g.position.set(CEN.x, HT, CEN.z); gato.g.rotation.y = 0; gato.g.scale.setScalar(1.25); gato.anim(t, { habla: 1, ...o }); };
plano({ t: F[27].start, set: plz, cast: [], ver: [tar.group, gato.g, B.receta, foco],
  post(t) { gatoEsc(t); tar.update(t); pop(B.receta, gato, t, F[27].start + 0.1, Infinity, { sube: 0.04, s: 0.95 }); },
  cam: (t, u) => ({ pos: [CEN.x + 0.3, HT + 0.75, CEN.z + 1.9 - 0.12 * u], look: [CEN.x, HT + 0.55, CEN.z], fov: 42 }) });
plano({ t: T_ENTERA, set: plz, cast: PUBLICO.slice(0, 4), ver: [tar.group, per2.g],
  on(t) { publico(t, 'aburrida', j => (j === 1 ? { armL: [-1.4, 0, -0.5], head: [0.35, 0, 0] } : { head: [0.05, 0, 0.15 * sin(j)] }), PUBLICO.slice(0, 4)); }, post(t) { mascotasPublico(t); },
  cam: (t, u) => ({ pos: [T0.x - 0.3, HT + 1.0, T0.z - 0.9 + 0.1 * u], look: [T0.x - 0.6, 0.95, T0.z + 1.8], fov: 50 }) });
// 28 · "El perro leyó la guía del pueblo." (guía gigante; el público bosteza)
plano({ t: F[28].start, set: plz, cast: PUBLICO.slice(4), ver: [tar.group, per.g, guia, B.guia, foco],
  on(t) { publico(t, 'ojos_cerrados', j => ({ armR: [-2.4, 0, 0.3], head: [-0.2, 0, 0.1] }), PUBLICO.slice(4)); },
  post(t) { per.g.position.set(CEN.x, HT, CEN.z); per.g.rotation.set(0, 0, 0); per.g.scale.setScalar(1.3); per.anim(t, { sit: 1, ladra: Math.abs(sin(t * 10)) * 0.7, mira: [-0.2, 0] }); per.hd.getWorldPosition(_a); guia.position.set(_a.x, _a.y - 0.05, _a.z + 0.25); guia.rotation.set(-0.3, 0, 0);
    tar.update(t); pop(B.guia, per, t, F[28].start + 0.1, Infinity, { sube: 0.35, s: 0.9 }); },
  cam: cam2([T0.x - 2.7, 1.45, T0.z + 1.8], [T0.x - 0.3, 0.8, T0.z + 0.3], [T0.x - 2.6, 1.43, T0.z + 1.7], [T0.x - 0.3, 0.81, T0.z + 0.3], 48) });
for (let n = 0; n < 2; n++) sfx(F[28].start + 0.5 + n * 0.5, 'puff', 0.15);
// 29 · "El loro." (en el podio, discurso)  "La alcaldesa lloró." (primera fila, con pañuelo)
const T_LLORO = W(29, 'la', 'the', 0, 1);
const loroEsc2 = (t, o = {}) => { loro.g.position.set(CEN.x, HT, CEN.z); loro.g.rotation.y = 0; loro.g.scale.setScalar(1.25); loro.pluma.visible = false; loro.lentes.visible = false; loro.anim(t, { mira: [0.2, 0], vuela: 0.4 * Math.abs(sin(t * 3)), aleteo: 5, ...o }); };
const ALF = { x: T0.x + 0.6, z: T0.z + 2.2 };
plano({ t: F[29].start, set: plz, cast: [alc], ver: [tar.group, loro.g, B.discurso, foco],
  on(t) { put(alc, ALF.x, ALF.z, PI + 0.2); alc.setFace('triste'); alc.pose(ANIM.idle(t)); }, post(t) { loroEsc2(t); tar.update(t); pop(B.discurso, loro, t, F[29].start + 0.05, Infinity, { sube: 0.04, s: 0.95 }); },
  cam: (t, u) => ({ pos: [CEN.x - 0.3, HT + 0.55, CEN.z + 1.6 - 0.1 * u], look: [CEN.x, HT + 0.4, CEN.z], fov: 42 }) });
plano({ t: T_LLORO, set: plz, cast: [alc, vec[0], vec[1]], ver: [tar.group, panuelo],
  on(t) { put(alc, ALF.x, ALF.z, PI + 0.2); alc.setFace('triste'); const b = Math.abs(sin(t * 7)); alc.pose({ ...ANIM.idle(t), armR: [-2.3, 0, 0.35], y: 0.01 * b, head: [0.12 * b, 0, 0.05] });
    [[vec[0], -0.7], [vec[1], 0.75]].forEach(([c, dx], j) => { put(c, ALF.x + dx, ALF.z + 0.2, PI); c.setFace('sorprendida'); c.pose({ ...ANIM.idle(t, j), head: [0, -dx * 0.6, 0] }); }); },
  post(t) { alc.hand('R', _a); panuelo.position.copy(_a); panuelo.position.z -= 0.05; panuelo.rotation.set(0.2 * sin(t * 7), PI, 0.3); },
  cam: (t, u) => { alc.headTop(_a); return { pos: [_a.x - 0.25, _a.y - 0.05, _a.z - 1.4 + 0.1 * u], look: [_a.x, _a.y - 0.38, _a.z], fov: 42 }; } });
sfx(T_LLORO + 0.1, 'puff', 0.2);
// 30 · "Nos tocó." (el presentador señala a Lola; ella traga saliva)
const PRES = { x: T0.x + 1.6, z: T0.z - 0.3 };
const LE = { x: T0.x, z: T0.z + 0.85 };            // Lola abajo, al costado de la escalera, con Tito en brazos
plano({ t: F[30].start, set: plz, cast: [pres, lola], ver: [tar.group, tito.g],
  on(t, u) { put(pres, PRES.x, PRES.z, hacia(PRES, LE), HT); pres.setFace('feliz'); pres.pose({ ...ANIM.point(t), armR: [-1.6, 0, -0.2] });
    put(lola, LE.x, LE.z, PI - 0.3); lola.setFace(u > 0.4 ? 'sorprendida' : 'neutral'); lola.pose(lolaIdle(t, { ...manos(), head: [-0.05, 0, 0], y: -0.01 * bell(u, 0.45, 0.7) })); },
  post(t) { titoEnManos(t, { gira: 0 }); },
  cam: (t, u) => { lola.headTop(_a); return { pos: [_a.x - 0.3, _a.y - 0.15, _a.z - 1.4 + 0.1 * u], look: [_a.x + 0.1, _a.y - 0.25, _a.z], fov: 42 }; } });
sfx(F[30].start + 0.1, 'whoosh', 0.25);
// 31 · "Tito en el medio del escenario." (plano abierto: Tito chiquito en el centro, foco)  "Solo." (más abierto)
const T_SOLO = W(31, 'solo', 'alone');
const titoEsc = (t, o = {}) => titoEn(t, CEN.x, HT, CEN.z, 0, { mira: [0.1, 0], ...o }, 0.9);
plano({ t: F[31].start, set: plz, cast: [], ver: [tar.group, tito.g, foco],
  post(t) { titoEsc(t); tar.update(t); },
  cam: (t, u) => ({ pos: [CEN.x + 0.1, 1.35, T0.z + 3.6 + 0.3 * u], look: [CEN.x, 0.8, CEN.z], fov: 46 }) });
plano({ t: T_SOLO, set: plz, cast: [], ver: [tar.group, tito.g, foco],
  post(t) { titoEsc(t, { mira: [0.1, 0.3 * sin(t)] }); tar.update(t); },
  cam: (t, u) => ({ pos: [CEN.x - 0.4, 2.6, T0.z + 5.5 + 0.2 * u], look: [CEN.x, 0.6, CEN.z], fov: 50 }) });
// 32 · "Silencio." (primer plano de Tito; se oye un grillo)
plano({ t: F[32].start, set: plz, cast: [], ver: [tar.group, tito.g, foco],
  post(t, u) { titoEsc(t, { mira: [0.05, 0] }); tito.hd.scale.y = 1 - 0.6 * bell(u, 0.5, 0.65); },
  cam: camA(titoCab, { dx: 0.05, dy: 0.0, dz: 0.6, ly: -0.04, fov: 40 }) });
// 33 · "Más silencio." (el público se mira entre sí)
plano({ t: F[33].start, set: plz, cast: PUBLICO, ver: [tar.group, per2.g, loro2.g],
  on(t) { publico(t, 'neutral', j => ({ head: [0, 0.6 * sin(t * 1.5 + j * 1.7), 0] })); }, post(t) { mascotasPublico(t); },
  cam: (t, u) => ({ pos: [T0.x + 0.15, HT + 1.05, T0.z - 0.3 - 0.1 * u], look: [T0.x, 1.0, T0.z + 2.0], fov: 50 }) });
// 34 · "Alguien se rió." (el perro primero)  "Después todos." (risas en cadena, mascotas incluidas)
const T_TODOS = W(34, 'despues', 'then');
plano({ t: F[34].start, set: plz, cast: PUBLICO.slice(0, 4), ver: [tar.group, per2.g, B.risa[0]],
  on(t) { publico(t, 'neutral', () => ({}), PUBLICO.slice(0, 4)); }, post(t) { per2.g.position.set(PUBPOS[1].x + 0.4, 0, PUBPOS[1].z + 0.1); per2.g.rotation.y = PI; per2.g.scale.setScalar(1); per2.anim(t, { sit: 1, ladra: Math.abs(sin(t * 14)), mira: [0.4, 0] });
    pop(B.risa[0], per2, t, F[34].start + 0.15, Infinity, { sube: 0.04, s: 0.8 }); },
  cam: (t, u) => { per2.g.getWorldPosition(_a); return { pos: [_a.x - 0.2, 0.75, _a.z - 1.0 + 0.08 * u], look: [_a.x, 0.45, _a.z], fov: 42 }; } });
sfx(F[34].start + 0.15, 'pop', 0.25);
const riendo = (t, j) => { const b = Math.abs(sin(t * 11 + j)); return { armL: [-0.5, 0, 0.3], armR: [-1.3, 0, 0.3], lean: 0.15 * b, y: 0.02 * b, head: [-0.2 + 0.1 * b, 0, 0] }; };
plano({ t: T_TODOS, set: plz, cast: PUBLICO, ver: [tar.group, per2.g, loro2.g, ...B.risa],
  on(t) { publico(t, 'risa', j => riendo(t, j)); }, post(t) { mascotasPublico(t); per2.anim(t, { sit: 1, ladra: Math.abs(sin(t * 14)) });
    [PUBLICO[0], PUBLICO[3], PUBLICO[5], PUBLICO[7]].forEach((c, n) => pop(B.risa[n], c, t, T_TODOS + 0.1 + n * 0.12, Infinity, { sube: 0.05, s: 0.75 })); },
  cam: cam2([T0.x + 0.3, HT + 1.1, T0.z - 0.5], [T0.x, 0.95, T0.z + 2.0], [T0.x + 0.25, HT + 1.05, T0.z - 0.3], [T0.x, 0.96, T0.z + 2.0], 52) });
for (let n = 0; n < 4; n++) sfx(T_TODOS + 0.1 + n * 0.12, 'pop', 0.2);
// 35 · "Así que hice lo único que sé hacer." (Lola sube al escenario y se pone delante de Tito, tapándolo)
const LD = { x: CEN.x, z: CEN.z + 0.55 };
plano({ t: F[35].start, set: plz, cast: [lola], ver: [tar.group, tito.g, foco],
  on(t, u) { const e = EASE.inOut(lin(u, 0, 0.55)); put(lola, LD.x - 1.0 * (1 - e), LD.z + 0.2 * (1 - e), e > 0.98 ? 0 : PI / 2 - 0.3, HT); lola.setFace('enojada');
    lola.pose(e < 0.98 ? { ...ANIM.step(lola, e * 1.0), head: [0, -0.3, 0] } : lolaIdle(t, { ...ANIM.brake(t, F[35].start + 0.55 * (F[35].end - F[35].start)) })); },
  post(t) { titoEsc(t, { mira: [0.4, 0] }); tar.update(t); },
  cam: (t, u) => ({ pos: [CEN.x + 0.4, HT + 0.85, CEN.z + 2.6 - 0.15 * u], look: [CEN.x, HT + 0.65, CEN.z + 0.3], fov: 44 }) });
for (let n = 0; n < 3; n++) sfx(F[35].start + 0.15 + n * 0.22, 'step', 0.25);
// 36 · trío: TRES PISOTONES en las tablas (fuerte, para tapar las risas); las risas se cortan
const g36 = GS(36);
const pisa = (t, gs) => { const s = saltitoHuss(t, gs, { alto: 0.1, sube: 0.14, aplaste: 0.25 }); const j = gs.findIndex((g, n) => t < g + 0.1 && (n === 2 || t < gs[n + 1] - 0.1)); const pie = j % 2 ? 'legL' : 'legR';
  return { ...ANIM.idle(t), y: s.y, crouch: s.crouch, [pie]: [-0.6 * s.y / 0.1, 0, 0], armL: [-0.3, 0, 0.6], armR: [-0.3, 0, -0.6] }; };
trioHuss(36, { set: plz, cast: [lola, ...PUBLICO], ver: [tar.group, tito.g, foco, ...gL] }, [
  enc(LD, HT + YL, { d: 1.9, lado: 0.2, fov: 42, acerca: 0.1, arriba: 0.3 }),
  cam2([LD.x + 0.8, HT + 0.55, LD.z + 1.2], [LD.x, HT + 0.25, LD.z], [LD.x + 0.75, HT + 0.54, LD.z + 1.12], [LD.x, HT + 0.25, LD.z], 46),
  cam2([LD.x - 1.0, HT + 2.2, LD.z + 3.4], [LD.x + 0.1, HT + 0.6, LD.z - 0.4], [LD.x - 0.95, HT + 2.15, LD.z + 3.2], [LD.x + 0.1, HT + 0.61, LD.z - 0.4], 50),
], (t, j) => { put(lola, LD.x, LD.z, 0, HT); lola.setFace('grito'); lola.pose(pisa(t, g36)); const s = sacude(t, g36); publico(t, 'sorprendida', jj => ({ lean: -0.1, head: [-0.1, 0.06 * s, 0.05 * s] })); },
(t, j) => { titoEsc(t, { mira: [0.4, 0] }); globos(t, j, g36); });
g36.forEach(g => sfx(g, 'thud', 0.6));
// 37 · "Ella no compite", dijo el jurado. (el loro juez, con anteojos)  "La paloma." (señala a Tito con el ala)
const T_PAL = W(37, 'la', 'the', 0, 1);
const loroJuez = (t, o = {}) => { loro.g.position.set(MJ.x, MJ.y, MJ.z); loro.g.rotation.y = hacia(MJ, CEN); loro.g.scale.setScalar(1.25); loro.lentes.visible = true; loro.pluma.visible = false; loro.anim(t, { mira: [0.1, 0], ...o }); };
plano({ t: F[37].start, set: plz, cast: [], ver: [tar.group, loro.g],
  post(t) { loroJuez(t, { mira: [0.15 + 0.1 * Math.abs(sin(t * 9)), 0] }); tar.update(t); },
  cam: (t, u) => { loro.hd.getWorldPosition(_a); return { pos: [_a.x - 0.95 + 0.05 * u, _a.y + 0.08, _a.z + 0.55], look: [_a.x, _a.y - 0.06, _a.z], fov: 40 }; } });
plano({ t: T_PAL, set: plz, cast: [lola], ver: [tar.group, loro.g, tito.g, B.paloma, foco],
  on(t) { put(lola, LD.x, LD.z, 0, HT); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { head: [0, 0.6, 0] })); },
  post(t) { loroJuez(t, { vuela: 0.8, abre: 0.9, aleteo: 0 }); titoEsc(t, { mira: [0.4, 0] }); tar.update(t); pop(B.paloma, loro, t, T_PAL + 0.05, Infinity, { sube: 0.04, lado: -0.25, s: 0.8 }); },
  cam: cam2([MJ.x + 0.6, 1.4, MJ.z + 1.6], [CEN.x + 0.4, 0.75, CEN.z], [MJ.x + 0.55, 1.38, MJ.z + 1.5], [CEN.x + 0.4, 0.76, CEN.z], 46) });
sfx(T_PAL + 0.05, 'pop', 0.3);
// 38 · "Me lo llevé en brazos." (de espaldas, entre el público que se ríe bajito)
plano({ t: F[38].start, set: plz, cast: [lola, ...PUBLICO], ver: [tar.group, tito.g],
  on(t, u) { const d = 1.6 * u; put(lola, T0.x, T0.z + 1.0 + d, 0); lola.setFace('triste'); lola.pose({ ...ANIM.step(lola, d), ...manos(), head: [0.25, 0, 0] });
    publico(t, j => (j % 2 ? 'risa' : 'neutral'), j => ({ head: [0, 0.4 * (PUBPOS[j].x < T0.x ? 1 : -1), 0] })); },
  post(t) { titoEnManos(t, { mira: [0.5, 0] }); },
  cam: (t, u) => ({ pos: [T0.x + 0.05, 1.65, T0.z - 1.0 + 1.6 * u], look: [T0.x, 0.8, T0.z + 3.0 + 1.6 * u], fov: 46 }) });
for (let n = 0; n < 4; n++) sfx(F[38].start + 0.15 + n * 0.32, 'step', 0.18);

// ================================================ 39-51 · EL TECHO DE NOCHE ================================================
// 39 · "Esa noche subimos al techo." (techo, estrellas, Lola sentada abrazando las rodillas)
plano({ t: F[39].start, set: teN, cast: [lola], ver: [tito.g],
  on(t) { lolaTecho(t, 'triste'); }, post(t) { titoTecho(t); },
  cam: cam2([LT.x + 2.2, RT + 1.3, LT.z + 2.6], [LT.x - 0.3, RT + 0.7, LT.z - 1.0], [LT.x + 2.0, RT + 1.25, LT.z + 2.4], [LT.x - 0.3, RT + 0.72, LT.z - 1.0], 48) });
sfx(F[39].start + 0.05, 'whoosh', 0.2);
// 40 · "Le pedí perdón." (lo mira a Tito, a su lado)
const encT = (o = {}) => (t, u, kk) => { lola.headTop(_a); const y = o.yaw ?? PI, d = (o.d ?? 1.2) - (o.acerca ?? 0.08) * kk, l = o.lado ?? 0;
  return { pos: [_a.x + sin(y) * d + cos(y) * l, _a.y - 0.12 + (o.dy ?? 0), _a.z + cos(y) * d - sin(y) * l], look: [_a.x + (o.lx ?? 0), _a.y - 0.36 + (o.ly ?? 0), _a.z], fov: o.fov ?? 42 }; };
plano({ t: F[40].start, set: teN, cast: [lola], ver: [tito.g],
  on(t) { lolaTecho(t, 'triste', { head: [0.25, -0.55, 0.05] }); }, post(t) { titoTecho(t, { mira: [0.2, 0.4] }); },
  cam: encT({ yaw: PI - 0.5, d: 1.3, lado: 0.15, lx: -0.15 }) });
// 41 · "Por las tarjetas. Por el micrófono. Por el concurso." (tres insertos rápidos)
const T41 = [F[41].start, W(41, 'por', 'the', 1, 1), W(41, 'por', 'the', 2, 2)];
plano({ t: T41[0], set: cuD, cast: [], ver: [tMordida], post(t, u) { tMordida.position.set(CB.x + 0.1, CB.y + 0.02, CB.z); tMordida.rotation.set(-PI / 2, 0, 0.3); },
  cam: (t, u) => ({ pos: [CB.x + 0.15, CB.y + 0.45, CB.z + 0.25 - 0.04 * u], look: [CB.x + 0.1, CB.y, CB.z], fov: 40 }) });
plano({ t: T41[1], set: cuD, cast: [], ver: [micro], post(t, u) { micro.position.set(CB.x + 0.05, CB.y + 0.03, CB.z); micro.rotation.set(0, 0.3, PI / 2); },
  cam: (t, u) => ({ pos: [CB.x + 0.1, CB.y + 0.75, CB.z + 0.85 - 0.05 * u], look: [CB.x - 0.1, CB.y + 0.04, CB.z], fov: 40 }) });
plano({ t: T41[2], set: plz, cast: [], ver: [tar.group, foco], post(t) { tar.update(t); },
  cam: (t, u) => ({ pos: [CEN.x + 0.3, 1.0, CEN.z + 2.2 - 0.1 * u], look: [CEN.x, 0.6, CEN.z], fov: 44 }) });
T41.forEach(g => sfx(g, 'whoosh', 0.12));
// 42 · "Tú no tienes que hablar, Tito." (primer plano de Lola, voz más baja)
plano({ t: F[42].start, set: teN, cast: [lola], ver: [tito.g],
  on(t) { lolaTecho(t, 'triste', { head: [0.2, -0.35, 0.08] }); }, post(t) { titoTecho(t, { mira: [0.2, 0.5] }); },
  cam: encT({ yaw: PI - 0.25, d: 1.0, lado: 0.05 }) });
// 43 · recuerdo: "El gato habla." (habla encima del panadero)  "Pero no escucha." (el panadero intenta decir algo; nada)
const T43 = W(43, 'pero', 'but'), T44 = W(44, 'pero', 'but');
plano({ t: F[43].start, set: pan, cast: [pana], ver: [gato.g, B.blabla], sepia: 1,
  on(t) { panaHorno(t, 'hablando', { ...ANIM.talk(t) }); }, post(t) { gatoHorno(t, { habla: 1, mira: [0.15, -0.8] }); pop(B.blabla, gato, t, F[43].start + 0.05, Infinity, { sube: 0.04, s: 0.9 }); },
  cam: cam2([GH.x + 0.8, 1.0, GH.z + 2.0], [GH.x + 0.35, 0.65, GH.z + 0.1], [GH.x + 0.75, 0.98, GH.z + 1.85], [GH.x + 0.35, 0.66, GH.z + 0.1], 44) });
plano({ t: T43, set: pan, cast: [pana], ver: [gato.g, B.blabla], sepia: 1,
  on(t) { panaHorno(t, 'triste', { armR: [-1.2, 0, -0.2], head: [0.25, 0, 0] }); }, post(t) { gatoHorno(t, { habla: 1, mira: [0.15, -0.8] }); pop(B.blabla, gato, t, -1, Infinity, { sube: 0.04, s: 0.9 }); },
  cam: (t, u) => { pana.headTop(_a); return { pos: [_a.x + 0.45, _a.y - 0.05, _a.z + 1.6 - 0.06 * u], look: [_a.x, _a.y - 0.25, _a.z], fov: 42 }; } });
// 44 · recuerdo: "El loro habla." (lee un papel)  "Pero solo repite." (el mismo discurso, otra vez)
plano({ t: F[44].start, set: des, cast: [], ver: [loro.g, papel, B.repite], sepia: 1,
  post(t) { loroEsc(t, { picotea: 0, mira: [-0.3, 0] }); loro.pluma.visible = false; papel.position.set(LR.x + 0.02, LR.y + 0.004, LR.z + 0.12); papel.rotation.set(-PI / 2, 0, 0.3); pop(B.repite, loro, t, F[44].start + 0.05, Infinity, { sube: 0.04, s: 0.85 }); },
  cam: (t, u) => ({ pos: [LR.x - 0.85, LR.y + 0.75, LR.z + 0.75 - 0.06 * u], look: [LR.x, LR.y + 0.12, LR.z], fov: 42 }) });
plano({ t: T44, set: des, cast: [], ver: [loro.g, papel, B.repite], sepia: 1,
  post(t) { loroEsc(t, { picotea: 0, mira: [0.1, 0.3] }); loro.pluma.visible = false; papel.position.set(LR.x + 0.02, LR.y + 0.004, LR.z + 0.12); papel.rotation.set(-PI / 2, 0, 0.3); pop(B.repite, loro, t, T44 + 0.05, Infinity, { sube: 0.04, s: 0.85 }); },
  cam: (t, u) => { loro.hd.getWorldPosition(_a); return { pos: [_a.x + 0.4, _a.y + 0.3, _a.z + 0.7 - 0.05 * u], look: [_a.x, _a.y, _a.z], fov: 40 }; } });
// 45 · "Tú estuviste siempre." (Lola y Tito de espaldas, la luna enfrente)
plano({ t: F[45].start, set: teN, cast: [lola], ver: [tito.g],
  on(t) { lolaTecho(t, 'feliz', { head: [-0.1, -0.2, 0] }); }, post(t) { titoTecho(t, { mira: [0.3, 0.2] }); },
  cam: cam2([LT.x - 0.1, RT + 0.95, LT.z + 1.7], [LT.x - 0.3, RT + 1.1, LT.z - 4.0], [LT.x - 0.1, RT + 0.93, LT.z + 1.55], [LT.x - 0.3, RT + 1.15, LT.z - 4.0], 50) });
// 46-48 · recuerdos (cálidos, Lola chiquita)
const LB = { x: -0.4, z: 0.6 };
plano({ t: F[46].start, set: cal, cast: [lolaChica], ver: [tito.g, biciCaida], sepia: 1,
  on(t) { put(lolaChica, LB.x, LB.z, 0.4, lolaChica.dims.dep * 0.4 - lolaChica.dims.leg * 0.8); lolaChica.setFace('triste'); lolaChica.pose({ ...ANIM.idle(t), legL: [-1.5, 0, 0.2], legR: [-1.5, 0, -0.2], armL: [0.2, 0, 0.5], armR: [-0.4, 0, -0.3], head: [0.2, 0, 0.1] });
    biciCaida.position.set(LB.x + 0.9, 0.12, LB.z - 0.4); },
  post(t) { titoPiso(t, LB.x + 0.45, LB.z + 0.25, -1.4, { mira: [0.4, -0.2] }); },
  cam: cam2([LB.x + 0.6, 0.75, LB.z + 1.8], [LB.x + 0.3, 0.35, LB.z], [LB.x + 0.56, 0.74, LB.z + 1.65], [LB.x + 0.3, 0.36, LB.z], 44) });
sfx(F[46].start + 0.1, 'clang', 0.2);
const LS = { x: -1.6, z: 1.6 };
plano({ t: F[47].start, set: plz, cast: [lolaChica], ver: [tito.g, sogaRota], sepia: 1,
  on(t) { put(lolaChica, LS.x, LS.z, 0.3); lolaChica.setFace('triste'); lolaChica.pose(lolaIdle(t, { armR: [-0.9, 0, -0.1], head: [0.4, 0.2, 0] })); sogaRota.position.set(LS.x + 0.25, 0, LS.z + 0.45); sogaRota.rotation.y = 0.4; },
  post(t) { const p = sogaRota.children[6]; p.getWorldPosition(_a); titoPiso(t, _a.x + 0.08, _a.z - 0.1, -0.8, { mira: [-0.6, 0] }); },
  cam: (t, u) => ({ pos: [LS.x + 0.95, 0.95, LS.z + 1.7 - 0.06 * u], look: [LS.x + 0.3, 0.42, LS.z + 0.3], fov: 42 }) });
const BN = { x: -5.8, z: 1.2 };
plano({ t: F[48].start, set: plz, cast: [lolaChica], ver: [tito.g, banco], sepia: 1,
  on(t) { banco.position.set(BN.x, 0, BN.z); banco.rotation.y = 0; put(lolaChica, BN.x - 0.25, BN.z + 0.12, 0, 0.42 * 0.8 + 0.05); lolaChica.setFace('triste'); lolaChica.pose({ ...ANIM.idle(t), legL: [-1.5, 0, 0.04], legR: [-1.5, 0, -0.04], armL: [-0.6, 0, 0], armR: [-0.6, 0, 0], head: [0.3, 0, 0] }); },
  post(t) { titoEn(t, BN.x + 0.35, 0.47, BN.z + 0.05, 0.3, { mira: [0.1, -0.5] }, 0.9); },
  cam: cam2([BN.x + 0.6, 1.1, BN.z + 2.3], [BN.x, 0.55, BN.z], [BN.x + 0.56, 1.08, BN.z + 2.15], [BN.x, 0.56, BN.z], 46) });
// 49 · "Nunca dijiste nada." (primerísimo plano de Tito)  [COMPARTIBLE]
plano({ t: F[49].start, set: teN, cast: [lola], ver: [tito.g],
  on(t) { lolaTecho(t, 'triste', { head: [0.2, -0.5, 0.05] }); }, post(t) { titoTecho(t, { mira: [0.25, 0.5] }); },
  cam: camA(titoCab, { dx: -0.45, dy: 0.02, dz: -0.7, ly: -0.03, fov: 38, acerca: 0.12 }) });
// 50 · "Y nunca te fuiste." (Lola apoya la cabeza en las rodillas)
plano({ t: F[50].start, set: teN, cast: [lola], ver: [tito.g],
  on(t, u) { const e = sm(u, 0.1, 0.6); lolaTecho(t, 'ojos_cerrados', { head: [0.2 + 0.4 * e, -0.3, 0.25 * e], lean: 0.12 + 0.25 * e }); }, post(t) { titoTecho(t, { mira: [0.2, 0.6] }); },
  cam: encT({ yaw: PI + 0.55, d: 1.45, lado: -0.1, dy: 0.05 }) });
// 51 · "Me levanté para irme a dormir." (se para, de espaldas a Tito, camina hacia la claraboya)
const CLA = { x: -1.9, z: RZ + 0.9 };
const lolaCamina = (t, t0, x0, z0, x1, z1, extra = {}) => { const yaw = hacia({ x: x0, z: z0 }, { x: x1, z: z1 }), d = Math.hypot(x1 - x0, z1 - z0); const w = ANIM.walkStop(lola, t, t0, d);
  const k2 = w.dist / d; put(lola, lerp(x0, x1, k2), lerp(z0, z1, k2), yaw, RT); lola.pose(w.done ? { ...ANIM.idle(t), ...ANIM.brake(t, t0 + w.T), ...extra } : { ...w.pose, ...extra }); return w; };
const LW0 = { x: LT.x, z: LT.z + 0.1 }, LW1 = { x: LT.x - 0.75, z: LT.z + 1.15 };
plano({ t: F[51].start, set: teN, cast: [lola], ver: [tito.g],
  on(t, u, kk, d) { lola.setFace('triste'); if (u < 0.35) { const e = sm(u, 0, 0.35); put(lola, LT.x, LT.z, PI + 2.2 * e, lerp(sentY(), RT, e)); lola.pose({ ...ANIM.idle(t), legL: [-1.85 * (1 - e), 0, 0.12], legR: [-1.85 * (1 - e), 0, -0.12], crouch: 0.4 * (1 - e) }); }
    else lolaCamina(t, F[51].start + 0.35, LW0.x, LW0.z, LW1.x, LW1.z); },
  post(t) { titoTecho(t, { mira: [0.1, -0.4] }); },
  cam: cam2([LT.x + 1.4, RT + 1.0, LT.z - 0.9], [LT.x - 0.6, RT + 0.55, LT.z + 0.6], [LT.x + 1.3, RT + 0.98, LT.z - 0.8], [LT.x - 0.6, RT + 0.56, LT.z + 0.6], 46) });
// 52 · "Y atrás mío escuché algo." (se frena; cámara en la nuca)  "Bajito." (más cerca)
const T_BAJ = W(52, 'bajito', 'very');
const lolaFrena = (t, cara0 = 'neutral', extra = {}) => { put(lola, LW1.x, LW1.z, hacia(LW0, LW1), RT); lola.setFace(cara0); lola.pose(lolaIdle(t, extra)); };
plano({ t: F[52].start, set: teN, cast: [lola], ver: [tito.g],
  on(t) { lolaFrena(t, 'sorprendida', { ...ANIM.brake(t, F[52].start - 0.1) }); }, post(t) { titoTecho(t, { mira: [0.1, -0.4] }); },
  cam: (t, u) => { lola.headTop(_a); const y = hacia(LW0, LW1); return { pos: [_a.x - sin(y) * 1.6 + 0.2, _a.y + 0.05, _a.z - cos(y) * 1.6], look: [_a.x, _a.y - 0.2, _a.z], fov: 42 }; } });
plano({ t: T_BAJ, set: teN, cast: [lola], ver: [tito.g],
  on(t) { lolaFrena(t, 'sorprendida', { head: [0, 0.25, 0] }); }, post(t) { titoTecho(t, { mira: [0.1, -0.4] }); },
  cam: (t, u) => { lola.headTop(_a); const y = hacia(LW0, LW1); return { pos: [_a.x - sin(y) * 1.2 + 0.25, _a.y - 0.05, _a.z - cos(y) * 1.2], look: [_a.x, _a.y - 0.18, _a.z], fov: 40 }; } });

// ================================================ 53-61 · HUSS ================================================
// 53 · "Huss." — LA VOZ DE TITO: un huss chiquito; el pico apenas abierto; globito "huss"
const picoEn = (t, t0, d = 0.35) => bell(t, t0 - 0.03, t0 + d);
plano({ t: F[53].start, set: teN, cast: [lola], ver: [tito.g, B.hussT],
  on(t) { lolaFrena(t, 'sorprendida'); }, post(t) { titoTecho(t, { mira: [0.3, -0.4] }); abrePico(picoEn(t, T_T53)); pop(B.hussT, tito, t, T_T53, Infinity, { sube: 0.03, lado: 0.05, s: 0.85 }); },
  cam: camA(titoCab, { dx: -0.25, dy: 0.03, dz: -0.65, ly: -0.02, fov: 38, acerca: 0.1 }) });
// 54 · "Me di vuelta." (gira lento)  "¿Qué dijiste?" (ojos enormes)
const T_QUE = W(54, 'que', 'what');
plano({ t: F[54].start, set: teN, cast: [lola], ver: [tito.g],
  on(t, u, kk) { const e = sm(kk, 0.05, 0.95); put(lola, LW1.x, LW1.z, hacia(LW0, LW1) + PI * e, RT); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { head: [0, -0.4 * (1 - e), 0] })); }, post(t) { titoTecho(t, { mira: [0.3, -0.4] }); },
  cam: (t, u) => { lola.headTop(_a); return { pos: [_a.x - 0.75, _a.y - 0.1, _a.z - 0.75], look: [_a.x, _a.y - 0.22, _a.z], fov: 42 }; } });
plano({ t: T_QUE, set: teN, cast: [lola], ver: [tito.g],
  on(t) { put(lola, LW1.x, LW1.z, hacia(LW1, TT), RT); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { head: [0.1, 0, 0.05], armL: [-0.6, 0, 0.2], armR: [-0.6, 0, -0.2] })); }, post(t) { titoTecho(t, { mira: [0.3, -0.4] }); },
  cam: (t, u) => { lola.headTop(_a); const y = hacia(LW1, TT); return { pos: [_a.x + sin(y) * (0.95 - 0.06 * u), _a.y - 0.12, _a.z + cos(y) * (0.95 - 0.06 * u)], look: [_a.x, _a.y - 0.33, _a.z], fov: 40 }; } });
// 55 · "Huss." — Tito otra vez, ahora de frente, se infla el pecho
const titoFrente = (t, o = {}) => titoEn(t, TT.x, RT, TT.z, hacia(TT, LW1), { mira: [0.25, 0], ...o }, 0.95);
plano({ t: F[55].start, set: teN, cast: [lola], ver: [tito.g, B.hussT2],
  on(t) { put(lola, LW1.x, LW1.z, hacia(LW1, TT), RT); lola.setFace('sorprendida'); lola.pose(lolaIdle(t)); },
  post(t) { titoFrente(t); const inf = sm(t, T_T55 - 0.25, T_T55); tito.cuerpo.scale.set(1 + 0.12 * inf, 1 + 0.06 * inf, 1 + 0.12 * inf); abrePico(picoEn(t, T_T55));
    pop(B.hussT2, tito, t, T_T55, Infinity, { sube: 0.03, lado: 0.08, s: 0.85 }); },
  cam: (t, u) => { titoCab(_a); const y = hacia(TT, LW1); return { pos: [_a.x + sin(y) * (0.85 - 0.04 * u), _a.y + 0.02, _a.z + cos(y) * (0.85 - 0.04 * u)], look: [_a.x, _a.y - 0.03, _a.z], fov: 40 }; } });
// 56 · "Su primera palabra." (Lola se arrodilla frente a él)
const LK = { x: TT.x + 0.5, z: TT.z + 0.4 };
plano({ t: F[56].start, set: teN, cast: [lola], ver: [tito.g],
  on(t, u) { const e = sm(u, 0, 0.45); put(lola, LK.x, LK.z, hacia(LK, TT), RT - 0.3 * e); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { legL: [-1.4 * e, 0, 0.05], legR: [0.2 * e, 0, -0.05], crouch: 0.2 * e, ...manos(-0.3) })); },
  post(t) { titoEn(t, TT.x, RT, TT.z, hacia(TT, LK), { mira: [0.35, 0] }, 0.95); tito.cuerpo.scale.set(1.12, 1.06, 1.12); },
  cam: (t, u) => { const y = hacia(LK, TT), d = 0.8 - 0.05 * u; return { pos: [TT.x + sin(y) * d + cos(y) * 0.25, RT + 0.62, TT.z + cos(y) * d - sin(y) * 0.25], look: [LK.x, RT + 0.42, LK.z], fov: 42 }; } });
// 57 · "La única que escuchó toda su vida." (recuerdos rapidísimos de Lola diciendo huss con Tito siempre en cuadro)
const R57 = [F[57].start, mitad(57, 0.34), mitad(57, 0.67)];
plano({ t: R57[0], set: plz, cast: [lola], ver: [tito.g, soga, gL[0]], sepia: 1,
  on(t) { put(lola, LZ.x, LZ.z, 0); lola.setFace('grito'); lola.pose(saltaTrio(t, [t - 0.03, t + 5, t + 6], 0)); }, post(t) { sogaEn(lola, -PI * 0.3, 0); titoHombro(t, { mira: [0.3, 0] }); pop(gL[0], lola, t, -1, Infinity, { sube: 0.1, s: 0.8 }); },
  cam: enc(LZ, YL, { d: 2.0, lado: 0.3, fov: 44 }) });
plano({ t: R57[1], set: pan, cast: [lola], ver: [tito.g, gL[1]], sepia: 1,
  on(t) { put(lola, LPN.x, LPN.z, hacia(LPN, GH)); lola.setFace('grito'); lola.pose(lolaIdle(t, { armL: [0, 0, 2.6], armR: [0, 0, -2.6] })); }, post(t) { titoHombro(t, { mira: [0.4, 0] }); pop(gL[1], lola, t, -1, Infinity, { sube: 0.1, s: 0.8 }); },
  cam: enc(LPN, YL, { d: 1.9, yaw: hacia(LPN, GH) + 0.4, fov: 44 }) });
plano({ t: R57[2], set: teD, cast: [lola], ver: [tito.g, caja, gL[2]], sepia: 1,
  on(t) { ensayo(t, 'grito', { ...aplaude(g24[1]) }); }, post(t) { titoCaja(t, { mira: [0.4, 0] }); pop(gL[2], lola, t, -1, Infinity, { sube: 0.1, s: 0.8 }); },
  cam: enc(LP, RT + YL, { d: 1.9, yaw: PI / 2 + 0.3, fov: 44 }) });
R57.forEach(g => sfx(g, 'whoosh', 0.12));
// 58 · "La mía." (primerísimo plano de Lola, los ojos brillantes)
plano({ t: F[58].start, set: teN, cast: [lola], ver: [tito.g, brillo, brillo2],
  on(t) { put(lola, LK.x, LK.z, hacia(LK, TT), RT - 0.3); lola.setFace('feliz'); lola.pose(lolaIdle(t, { legL: [-1.4, 0, 0.05], legR: [0.2, 0, -0.05], crouch: 0.2, head: [0.12, 0, 0.08] })); },
  post(t) { titoEn(t, TT.x, RT, TT.z, hacia(TT, LK), { mira: [0.35, 0] }, 0.95); lola.parts.head.getWorldPosition(_a); const y = lola.root.rotation.y;
    [brillo, brillo2].forEach((b, n) => { b.position.set(_a.x + sin(y) * 0.14 + cos(y) * (n ? -0.07 : 0.07), _a.y + 0.06, _a.z + cos(y) * 0.14 - sin(y) * (n ? -0.07 : 0.07)); b.quaternion.copy(camera.quaternion); b.scale.setScalar(0.35 + 0.25 * Math.abs(sin(t * 5 + n))); }); },
  cam: (t, u) => { lola.headTop(_a); const y = lola.root.rotation.y; return { pos: [_a.x + sin(y) * (0.9 - 0.06 * u), _a.y - 0.1, _a.z + cos(y) * (0.9 - 0.06 * u)], look: [_a.x, _a.y - 0.31, _a.z], fov: 40 }; } });
// 59 · "No la volvió a decir." (escenario de día; Tito quieto, el público esperando)  "Ni en el concurso." (Lola se ríe bajito al costado)
const T_NI = W(59, 'nunca', 'never');                     // (21-dic) "Delante de todos, nunca."
plano({ t: F[59].start, set: plz, cast: PUBLICO, ver: [tar.group, tito.g, foco],
  on(t) { publico(t, 'neutral', j => ({ lean: 0.1, head: [-0.1, 0, 0.05 * sin(j)] })); }, post(t) { titoEsc(t, { mira: [0.1, 0.2 * sin(t)] }); tar.update(t); },
  cam: cam2([T0.x + 2.6, 1.3, T0.z + 1.0], [CEN.x, 0.55, CEN.z], [T0.x + 2.5, 1.28, T0.z + 0.9], [CEN.x, 0.56, CEN.z], 44) });
plano({ t: T_NI, set: plz, cast: [lola], ver: [tar.group, tito.g, foco],
  on(t) { put(lola, CEN.x + 1.6, CEN.z + 0.9, -0.25, HT); lola.setFace('picara'); lola.pose(lolaIdle(t, { head: [0, -0.2, 0.06] })); }, post(t) { titoEsc(t, { mira: [0.1, 0.5] }); tar.update(t); },
  cam: (t, u) => { lola.headTop(_a); return { pos: [_a.x + 0.1, _a.y - 0.1, _a.z + 1.2 - 0.06 * u], look: [_a.x - 0.02, _a.y - 0.24, _a.z], fov: 44 }; } });
// 60 · "Solo para mí." (Lola sonriendo A CÁMARA, Tito en el hombro; de noche en el techo)
const LF = { x: 0.6, z: RZ - 0.5 };
plano({ t: F[60].start, set: teN, cast: [lola], ver: [tito.g],
  on(t) { put(lola, LF.x, LF.z, 0, RT); lola.setFace('feliz'); lola.pose(lolaIdle(t, { head: [0.03, 0, 0.07] })); }, post(t) { titoHombro(t, { mira: [0.15, 0.4] }); },
  cam: enc({ x: LF.x, z: LF.z }, RT + YL, { d: 1.45, lado: 0.08, fov: 40, arriba: 0.3 }) });
// 61 · trío final: TRES SALTOS de Lola en el techo, bajo las estrellas; Tito aletea en cada uno. Cola: el huss chiquito de Tito y negro.
const g61 = GS(61);
const saltoFinal = t => { const s = saltitoHuss(t, g61, { alto: 0.16, sube: 0.14, cae: 0.12, aplaste: 0.22 }), a = s.y / 0.16, fin = t > g61[2] + 0.3;
  return { ...ANIM.idle(t), y: s.y, crouch: s.crouch, armL: [-0.2, 0, lerp(0.5, 2.6, a)], armR: [-0.2, 0, -lerp(0.5, 2.6, a)], legL: [0.25 * a, 0, 0.08 * a], legR: [-0.25 * a, 0, -0.08 * a], head: [-0.1 * a, 0, 0] }; };
const titoArriba = t => { lola.headTop(_a); const ab = g61.reduce((q, g) => q + bell(t, g - 0.09, g + 0.09), 0), s = saltitoHuss(t, g61, { alto: 0.12, sube: 0.12, cae: 0.12, aplaste: 0 });
  const cola = t > T_COLA - 0.3;
  tito.g.position.set(_a.x + 0.22, _a.y + 0.22 + s.y + 0.02 * sin(t * 9), _a.z + 0.05); tito.g.rotation.set(0, cola ? -0.5 : 0.2, 0); tito.g.scale.setScalar(0.8);
  titoAnim(t, { vuela: 1, abre: 0.25 + 1.05 * ab + (cola ? 0.4 + 0.5 * Math.abs(sin(t * 20)) : 0), aleteo: 0, mira: [0.2, 0] }); abrePico(picoEn(t, T_COLA, 0.3)); };
const negroFin = t => sm(t, DUR - 0.28, DUR - 0.05);
trioHuss(61, { set: teN, cast: [lola], ver: [tito.g, B.hussC, ...gL] }, [   // (21-dic) sin fundido a negro (R11)
  enc({ x: LF.x, z: LF.z }, RT + YL, { d: 1.75, lado: 0.12, fov: 44, acerca: 0.1, arriba: 0.34 }),
  cam2([LF.x - 0.9, RT + 0.4, LF.z + 1.5], [LF.x + 0.05, RT + 1.05, LF.z - 0.2], [LF.x - 0.85, RT + 0.4, LF.z + 1.4], [LF.x + 0.05, RT + 1.07, LF.z - 0.2], 52),
  enc({ x: LF.x, z: LF.z }, RT + YL, { d: 2.2, lado: -0.35, fov: 48, acerca: 0.25, arriba: 0.38 }),
], (t, j) => { put(lola, LF.x, LF.z, 0, RT); lola.setFace(t > g61[2] + 0.25 ? 'risa' : 'grito'); lola.pose(saltoFinal(t)); },
(t, j) => { titoArriba(t); globos(t, j, g61); if (j === 2) { if (t > T_COLA - 0.05) gL[2].visible = false; pop(B.hussC, tito, t, T_COLA, Infinity, { sube: 0.03, lado: -0.05, s: 0.85 }); } });
g61.forEach(g => sfx(g, 'thud', 0.35));

// ---- ningún plano de más de 2,4 s: los largos se parten en dos con otro encuadre (misma acción, mismo tiempo) ----
{ const vivos = E.planos.filter(p => p.t < DUR - 0.05); E.planos.length = 0; E.planos.push(...vivos); }   // (21-dic) fuera los de frases cortadas
{ const LIM = 2.4, P = E.planos; P.sort((a, b) => a.t - b.t);
  const dur = i => (i + 1 < P.length ? P[i + 1].t : k.timing.duration) - P[i].t;
  const nuevos = [];
  P.forEach((p, i) => { const D = dur(i); if (i === P.length - 1 || D <= LIM) return;
    const tm = p.t + D * 0.5, t0 = p.t;
    const base = (t) => { const u = t - t0, kk = clamp(u / D, 0, 1); if (typeof p.cam === 'function') return p.cam(t, u, kk, D);
      const [a, b] = p.cam; const e = kk; return { pos: a.pos.map((v, j) => lerp(v, b.pos[j], e)), look: a.look.map((v, j) => lerp(v, b.look[j], e)), fov: lerp(a.fov ?? 38, b.fov ?? a.fov ?? 38, e) }; };
    nuevos.push({ ...p, t: tm, zoom: 1,
      on: p.on ? (t) => p.on(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      post: p.post ? (t) => p.post(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      cam: (t) => { const c = base(t); const L = c.look, d = c.pos.map((v, j) => v - L[j]);
        const ang = 0.38, ca = cos(ang), sa = sin(ang), dx = d[0] * ca + d[2] * sa, dz = -d[0] * sa + d[2] * ca, ac = 0.82 + 0.04 * clamp((t - tm) / 1.2, 0, 1);
        return { pos: [L[0] + dx * ac, L[1] + d[1] * ac + 0.02, L[2] + dz * ac], look: [L[0], L[1] + 0.03, L[2]], fov: c.fov ?? 38, roll: c.roll || 0 }; } }); });
  nuevos.forEach(n => E.planos.push(n)); }

// zoom-punch + temblor del primer trío (sobre la cámara ya puesta; sin cortes) y push extra de 4 %/s en ese plano
E.alDibujar = q => { if (q < T1_PLANO || q >= F[3].start) return;
  const m = (1 + 0.04 * (q - T1_PLANO)) * (1 + punchHuss(q, g2)); camera.fov = fovMag(camera.fov, m); camera.updateProjectionMatrix();
  const o = temblor(q, g2); if (o) camera.translateX(o * 2 * 2.1 * Math.tan(camera.fov * PI / 360) * 9 / 16); camera.updateMatrixWorld(); };
E.iniciar();
