// inthistown #8 — "En este pueblo todos caminan hacia atrás… menos yo." (ES y EN: la misma escena) — v2 (guion definitivo, 10-dic)
// Arranca como un video normal del nicho: la plaza llena de vecinos caminando HACIA ATRÁS (uno choca con un poste, dos se chocan
// de espaldas) y Lola saltando la soga para adelante entre ellos; su huss. Apenas termina, todos se van (hacia atrás) a sus casas.
// Corte seco: Lola A CÁMARA, a los que miran ("y ustedes, al video que sigue"): el próximo huss se lo guarda hasta el final.
// El pueblo la apura (panadero, alcaldesa con el reloj gigante, Tito), un contador de espectadores baja, un dedo desliza,
// casi se le escapa ("Ju…", sin huss fijo), los vecinos lo dicen mal, estatua y pan gratis… y el huss final con todo el pueblo.
// REGLA: cuando Lola le habla a los que miran, mira al lente (cara(), plano frontal, sin vecinos en el medio);
// cuando habla de los vecinos, se ve el pueblo y ella los mira a ellos.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { calle, plaza, panaderia, prepararRender } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, paloma, posar, poseLlamar, sombreroDe, puestoEn, globo, sobre, globoPop,
  poseTapar, textoMundo, hud, relojMundo, enPantalla, dedoPantalla, golpesHuss, inicioTrioHuss, saltitoHuss } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const TX = { es: { pan: 'PANADERÍA', kiosco: 'KIOSCO', ya: '¡DILO YA!', gratis: 'GRATIS', sep: '.' },
             en: { pan: 'BAKERY', kiosco: 'KIOSK', ya: 'SAY IT!', gratis: 'FREE', sep: ',' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.25;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };
const sin = Math.sin, cos = Math.cos;
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
/** Inicio de la n-ésima palabra (0 = primera) de la frase i que coincide EXACTO con alguna de ps. */
const exacta = (i, ps, n = 0) => { const ws = E.palabras(i).filter(w => ps.includes(nrm(w.text))); return ws[n] ? ws[n].start : E.palabra(i, ...ps); };
const num = n => (n >= 1000 ? `${Math.floor(n / 1000)}${TX.sep}${String(n % 1000).padStart(3, '0')}` : String(n));

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const calleA = E.set(calle(scene, { seed: 3 }));
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const LZ = { x: -3.4, z: 2.4 };                       // el lugar de Lola en la plaza
const SZ = { x: 0.2, z: 0.35 };                       // Lola en la calle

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
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const gGris = [0, 1, 2, 3].map(i => { const g = globo('huss', { cola: i % 2 ? 1 : -1, alto: 0.2, fondo: '#d3d3d3', color: '#7d7d7d', borde: '#6a6a6a', italica: true }); return E.prop(g); });
const gYa = E.prop(globo(TX.ya, { cola: 1, alto: 0.24 }));
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
const seg = E.prop(hud('0:55', { alto: 0.11, aspecto: 2.4, color: '#ffd23a' }));
const cnt = E.prop(hud('1.240', { alto: 0.085, aspecto: 3.0, color: '#ffffff' }));
const cntR = E.prop(hud('1.240', { alto: 0.085, aspecto: 3.0, color: '#ff5a5a' }));
const ochenta = E.prop(hud('-80', { alto: 0.1, aspecto: 2.0, color: '#ff5a5a' }));
const excl = E.prop(textoMundo('!', { color: '#ffd23a', alto: 0.26 }));
const dedo = E.prop(dedoPantalla({ opacidad: 0.6 }));
// reloj gigante de la alcaldesa (plaza): poste + tablero
const RG = { x: LZ.x + 1.15, z: LZ.z - 1.0 };
const reloj = relojMundo('0:17', { w: 0.95 });
const relojG = G(); relojG.add(rbox(0.09, 2.0, 0.09, 0x3a2a55, { y: 1.0, r: 0.03 })); relojG.add(rbox(0.36, 0.08, 0.36, 0x2a2140, { y: 0.04, r: 0.03 }));
reloj.position.y = 2.2; relojG.add(reloj); E.prop(relojG);
const relojEn = (t, txt, yaw = 0.25, s = 1) => { reloj.texto(txt); relojG.position.set(RG.x, 0, RG.z); relojG.rotation.y = yaw; reloj.scale.setScalar(Math.max(0.001, s)); };
const transcurrido = t => `0:${String(Math.min(59, Math.floor(t))).padStart(2, '0')}`;
// estatua dorada de Lola (plaza), haciendo "huss"
const ORO = toy(0xf2b632, { roughness: 0.35, metalness: 0.5, emissive: 0x6a4a00, emissiveIntensity: 0.35 });
const EST = { x: LZ.x - 1.25, z: LZ.z - 1.1 };
const estatua = G(); { const s = makeBlocky(LOOKS.lola);
  s.root.traverse(m => { if (m.isMesh && !(m.material.transparent)) m.material = ORO; });
  s.setFace('grito'); s.pose({ ...poseLlamar(0, 1), y: 0 }); s.update(0);
  s.root.position.y = 0.78; s.root.scale.setScalar(1.3); estatua.add(s.root);
  estatua.add(rbox(1.0, 0.18, 1.0, 0xcfc7ba, { y: 0.09, r: 0.04 })); estatua.add(rbox(0.8, 0.5, 0.8, 0xe9e2d6, { y: 0.43, r: 0.04 })); estatua.add(rbox(0.9, 0.12, 0.9, 0xcfc7ba, { y: 0.72, r: 0.04 }));
  estatua.add(rbox(0.5, 0.2, 0.03, ORO, { y: 0.44, z: 0.41, r: 0.02 })); estatua.add(new THREE.Object3D()); }
E.prop(estatua);
// pan (hogaza) y montaña de panes gratis
const hogaza = () => { const g = G(); g.add(rbox(0.26, 0.11, 0.13, 0xc97f34, { r: 0.05 })); for (const x of [-0.07, 0, 0.07]) g.add(rbox(0.018, 0.016, 0.1, 0xf2d29a, { x, y: 0.055, ry: 0.5, r: 0.006, shadow: false })); return g; };
const panMano = E.prop(hogaza());
const montana = G(); { let n = 0; for (let fila = 0; fila < 4; fila++) for (let j = 0; j < 5 - fila; j++) { const h = hogaza(); h.position.set((j - (4 - fila) / 2) * 0.27, 0.06 + fila * 0.105, 0.02 * ((n++) % 2)); h.rotation.y = 0.08 * sin(n * 3); montana.add(h); } }
const cartelGratis = textoMundo(TX.gratis, { color: '#ffd23a', alto: 0.17 }); montana.add(cartelGratis); cartelGratis.position.set(0, 0.6, 0.12);
E.prop(montana);
// poste de luz de la plaza (con el que choca un vecino)
const POSTE = { x: LZ.x + 1.2, z: LZ.z - 0.55 };
const poste = G(); poste.add(rbox(0.09, 2.0, 0.09, 0x3a3f52, { y: 1.0, r: 0.03 })); poste.add(rbox(0.22, 0.08, 0.22, 0x2a2e3d, { y: 0.04, r: 0.02 }));
poste.add(rbox(0.26, 0.24, 0.26, 0xfff2c8, { y: 2.1, r: 0.06 })); poste.add(rbox(0.32, 0.05, 0.32, 0x3a3f52, { y: 2.24, r: 0.02 }));
poste.position.set(POSTE.x, 0, POSTE.z); E.prop(poste);
// la soga de saltar: un tubo que se rehace cada cuadro entre las dos manos de Lola
const soga = G(); const sogaM = new THREE.Mesh(new THREE.BufferGeometry(), toy(0xff5a7a)); sogaM.castShadow = true; sogaM.frustumCulled = false; soga.add(sogaM);
const mangos = [0, 1].map(() => { const m = rbox(0.045, 0.12, 0.045, 0x3fa7d6, { r: 0.015 }); soga.add(m); return m; });
E.prop(soga);
const NP = 25, _pts = Array.from({ length: NP }, () => new THREE.Vector3()), _c = new THREE.Vector3();
const W_SOGA = 2 * PI * 1.7;
const faseSoga = t => -W_SOGA * t;                 // 0 = abajo (en el piso), PI = arriba; va de atrás para adelante por arriba
/** colgada: 0 = girando (fase ph), 1 = colgando de la mano izquierda. */
function sogaEn(c, ph, colgada = 0) {
  c.hand('L', _a); c.hand('R', _b); const yaw = c.root.rotation.y, fx = sin(yaw), fz = cos(yaw);
  for (let s = 0; s < NP; s++) { const q = s / (NP - 1), w = Math.pow(sin(PI * q), 0.75), p = _pts[s].copy(_a).lerp(_b, q);
    const rd = Math.max(0.05, p.y - 0.015), r = lerp(rd, 1.0, (1 - cos(ph)) / 2);
    p.x += w * fx * sin(ph) * r * 0.9; p.y += -w * cos(ph) * r; p.z += w * fz * sin(ph) * r * 0.9;
    if (colgada > 0) { const h = _c.copy(_a).add(_b.clone().sub(_a).multiplyScalar(0.12 * q)); h.y -= (h.y - 0.02) * Math.pow(sin(PI * q), 0.6); h.x += 0.12 * fx * sin(PI * q); h.z += 0.12 * fz * sin(PI * q); p.lerp(h, colgada); } }
  sogaM.geometry.dispose(); sogaM.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(_pts.map(v => v.clone())), 56, 0.011, 6, false);
  mangos[0].position.copy(_pts[0]); mangos[1].position.copy(_pts[NP - 1]);
}
/** Pose de saltar la soga: salta cuando la soga pasa por el piso. ph: ángulo de la soga (por defecto el ritmo libre). */
function saltaSoga(t, extra = {}, ph = faseSoga(t)) {
  const up = Math.pow(Math.max(0, cos(ph)), 4), b = 0.1 * sin(ph);
  return { ...ANIM.idle(t), armL: [-0.42 + b, 0, 0.34 + 0.05 * cos(ph)], armR: [-0.42 + b, 0, -0.34 - 0.05 * cos(ph)], y: 0.085 * up, crouch: 0.1 * Math.pow(Math.max(0, -cos(ph)), 3),
    legL: [0, 0, 0.05], legR: [0, 0, -0.05], head: [0.12, 0, 0.02 * sin(t * 5)], ...extra };
}
// HUSS SINCRONIZADO (11-dic): en cada trío Lola da UN saltito de soga por huss. La soga pasa por el piso (vuelta entera) 0,06 s
// antes de cada golpe, con Lola arriba; los pies tocan el piso EN el golpe (golpesHuss). Después del 3.º la soga frena y queda colgando.
/** Vueltas de la soga en un trío (entero = abajo). previa(t): cómo venía antes de la primera pasada (si no, 1 vuelta por golpe). */
function vueltasTrio(t, gs, V0 = 0, previa = null) {
  const B = gs.map(g => g - 0.06), r = 1 / (B[2] - B[1]);
  if (t <= B[0]) return previa ? previa(t) : V0 - (B[0] - t) * r;
  if (t <= B[2]) { const j = t < B[1] ? 0 : 1; return V0 + j + (t - B[j]) / (B[j + 1] - B[j]); }
  const tau = 0.12; return V0 + 2 + r * tau * (1 - Math.exp(-(t - B[2]) / tau));
}
/** Pose del saltito: arriba entre golpes, aterriza (y se aplasta) en cada golpe; brazos girando la soga con el ángulo ph. */
function saltaTrio(t, gs, ph, extra = {}) {
  const s = saltitoHuss(t, gs, { alto: 0.09, sube: 0.12, cae: 0.1, aplaste: 0.2 }), a = s.y / 0.09, b = 0.1 * sin(ph);
  return { ...ANIM.idle(t), armL: [-0.42 + b, 0, 0.34 + 0.05 * cos(ph)], armR: [-0.42 + b, 0, -0.34 - 0.05 * cos(ph)], y: s.y, crouch: s.crouch,
    squash: 1 + 0.04 * a - 0.09 * (s.crouch / 0.2),                       // aplaste inmediato en el impacto (crouch va con resorte)
    legL: [0.25 * a, 0, 0.05], legR: [0.3 * a, 0, -0.05], head: [0.1 - 0.06 * a, 0, 0.02 * sin(t * 5)], ...extra };
}
const colgar = (t, gs) => sm(t, gs[2] + 0.08, gs[2] + 0.45);           // después del 3.er golpe la soga queda colgando de una mano

// ------------------------------------------------ ayudantes ------------------------------------------------
/** v4: la cabeza es más alta; en los planos cercanos se abre un poco el fov y se deja aire arriba (coletas). Los de cara() ya vienen medidos. */
const abrir = c => { const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]); return d < 1.9 && c.fov ? { ...c, fov: c.fov * (1 + 0.14 * clamp((1.9 - d) / 0.6, 0.4, 1)) } : c; };
const aire = c => ({ ...c, pos: [c.pos[0], c.pos[1] + 0.11, c.pos[2]], look: [c.look[0], c.look[1] + 0.11, c.look[2]] });
const plano = d => { if (Array.isArray(d.cam)) d.cam = d.cam.map(c => (c && c.pos && c.look && !c.cara ? (d.zoom === 1 ? abrir(c) : aire(abrir(c))) : c)); return E.plano(d); };
/** Plano de Lola (de frente a +z rotado por yaw): la cara en el tercio de arriba (el subtítulo cae en el pecho) y las coletas adentro.
 *  Con lado ~0 y Lola con el mismo yaw: A CÁMARA (ojos al lente). Igual que en itt_npc. */
const LOLA_CARA = 1.1;
function cara(p, { d = 1.7, lado = 0.25, alto = 1.06, fov = 40, acerca = 0.16, yaw = 0, sube = 0 } = {}) {
  d = Math.max(d, 1.68); const hh = d * E.alejar * Math.tan(fov * PI / 360), mira = LOLA_CARA - 0.45 * hh + sube;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, alto, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, mira, p.z], fov, cara: true }, { pos: P(Math.max(1.68, d - acerca), lado * 0.85), look: [p.x, mira + 0.004, p.z], fov, cara: true }];
}
/** Lo mismo como función de e (0..1) entre dos distancias (acercamientos). */
const caraViaje = (p, o1, o2) => { const a = cara(p, o1)[0], b = cara(p, o2)[0]; return e => viaje(a, b, e); };
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
/** Tres mini-planos para un "huss huss huss". on(t, j, u, kk) / post(t, j). */
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
  const Gs = husses(i), gs = golpesHuss(inicioTrioHuss(Gs)), ini = gs;          // HUSS SINCRONIZADO: cada corte cae EN un ataque
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.3); });         // efectos: los mismos tiempos de antes (el audio no cambia)
  cams.forEach((cam, j) => plano({ ...base, t: ini[j], cam, golpes: [[gs[j], amp]],
    on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  return { Gs, gs, ini };
}
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
function camina(c, x0, z0, yaw, t, t0, dist, extra = {}, vel = 1.2) {
  const w = ANIM.walkStop(c, t, t0, dist, { vel }); put(c, x0 + sin(yaw) * w.dist, z0 + cos(yaw) * w.dist, yaw);
  c.pose(w.done ? { ...ANIM.idle(t, x0), ...ANIM.brake(t, t0 + w.T), ...extra } : { ...w.pose, ...extra }); return w;
}
function viaje(a, b, e) { return { pos: a.pos.map((v, i) => lerp(v, b.pos[i], e)), look: a.look.map((v, i) => lerp(v, b.look[i], e)), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll || 0, b.roll || 0, e) }; }
const habla = (c, t, k = 0, base = 'feliz') => c.setFace(Math.floor(t * 7 + k) % 2 ? 'hablando' : base);
// el pueblo (plaza): semicírculo detrás de Lola, mirando hacia ella
const ESP = [[-1.25, -1.5], [-0.42, -1.85], [0.42, -1.85], [1.25, -1.5], [-0.85, -2.65], [0.85, -2.65]];
const extra = [[pana, 1.95, -2.4], [cart, -1.95, -2.35], [alc, 0.0, -3.2]];
const TODOS = [...vec.slice(0, 6), pana, cart, alc];
const pueblo = (t, f, pose = () => ({}), dx0 = 0) => {
  ESP.forEach(([dx, dz], i) => { const c = vec[i]; put(c, LZ.x + dx + dx0, LZ.z + dz, -dx * 0.12); c.setFace(typeof f === 'function' ? f(i) : f); c.pose({ ...ANIM.idle(t, i * 1.3), head: [0.03, 0.06 * sin(t + i), 0], ...pose(i) }); });
  extra.forEach(([c, dx, dz], j) => { put(c, LZ.x + dx + dx0, LZ.z + dz, -dx * 0.15); c.setFace(typeof f === 'function' ? f(6 + j) : f); c.pose({ ...ANIM.idle(t, 7 + j), ...pose(6 + j) }); }); };
const oreja = (t, i) => ({ armR: [-0.35, 0, -2.45 + 0.05 * sin(t * 3 + i)], head: [0.08, 0.12 * sin(i), 0.12], lean: 0.08 + 0.02 * sin(t * 2 + i) });   // mano a la oreja, inclinados
const contador = (n, rojo = 0, py = 0.62, esc = 1) => { const h = rojo > 0.5 ? cntR : cnt, o = rojo > 0.5 ? cnt : cntR; h.texto(num(n)); h.poner(camera, 0, py, { escala: esc }); h.visible = true; o.visible = false; };

// ================================================ ARRANQUE NORMAL: la plaza al revés ================================================
// Todos caminan HACIA ATRÁS por carriles paralelos al eje z (van de espaldas a donde avanzan, miran por encima del hombro);
// Lola, en su carril (x = LZ.x), avanza para adelante saltando la soga y llega a su lugar justo antes del huss.
const G2 = husses(2), T_STOP = G2[0] - 0.32, VL = 0.5;
const g2 = golpesHuss(inicioTrioHuss(G2));                // los tres ataques del primer trío (cortes, saltos, globos)
// soga de Lola: hasta 1 s antes del trío, el ritmo de siempre (1,7 vueltas/s); después se acomoda para pasar por el piso
// 0,06 s antes de cada golpe del trío (un saltito por huss) y frena.
const T_A = g2[0] - 0.06 - 1.0, V0 = Math.round(1.7 * (g2[0] - 0.06));
const phLola = t => (t <= T_A ? faseSoga(t) : -2 * PI * vueltasTrio(t, g2, V0, tt => lerp(1.7 * T_A, V0, (tt - T_A) / (g2[0] - 0.06 - T_A))));
const lolaZ = t => LZ.z - VL * Math.max(0, T_STOP - t);
const T_MENOS = E.palabra(0, 'menos', 'except') - 0.03;
const T_ATR = Math.min(T_MENOS - 0.75, E.palabra(0, 'atras', 'backwards') - 0.12);
const T_POSTE = 1.2;                                   // el del poste choca en el primer segundo y pico
const T_ESP = Math.max(1.9, T_MENOS - 0.35);           // los dos que se chocan de espaldas
// carriles: [actor, dx, z0 (rel. LZ), f (+1 mira a +z / -1 a -z), v]; avanzan en -f (hacia atrás)
const CAR = [[vec[0], -0.65, 0.6, 1, 0.42], [vec[1], 0.6, -2.9, -1, 0.45], [vec[2], 1.2, 0, 1, 0.45], [vec[3], -1.3, -3.2, -1, 0.4],
  [vec[4], -1.95, 0.4, 1, 0.38], [vec[5], 0.6, 0, 1, 0.45], [vec[6], 1.9, -3.6, -1, 0.4], [vec[7], -2.6, -2.4, -1, 0.35], [vec[8], 2.6, 0.0, 1, 0.35],
  [pana, -3.2, -0.8, 1, 0.4], [cart, 3.3, -3.4, -1, 0.38], [alc, 0.0, -4.4, 1, 0.3]];
CAR[2][2] = (POSTE.z - LZ.z) + 0.24 + CAR[2][4] * T_POSTE;                                         // llega al poste (de espaldas) en T_POSTE
CAR[5][2] = CAR[1][2] + 0.42 + (CAR[1][4] + CAR[5][4]) * T_ESP;                                    // se encuentra de espaldas con vec[1] en T_ESP
const GENTE = CAR.map(w => w[0]);
const tope = j => (j === 2 ? T_POSTE : (j === 1 || j === 5) ? T_ESP : Infinity);
/** posición de un caminante (carriles) en t <= T_STOP */
const enCarril = (j, t) => { const [, dx, z0, f, v] = CAR[j], tc = Math.min(t, T_STOP, tope(j)); return { x: LZ.x + dx, z: LZ.z + z0 - f * v * tc, d: v * tc }; };
const T_IDA = F[3].start + 0.05;
function gente(t, { festejo = 0 } = {}) {
  CAR.forEach(([c, dx, z0, f, v], j) => {
    const p0 = enCarril(j, Math.min(t, T_STOP)), yaw0 = f > 0 ? 0 : PI, tc = tope(j), choco = t >= tc && t < T_STOP + 0.5;
    if (t < T_STOP) {                                                    // caminando de espaldas
      const rb = choco ? 0.07 * bell(t, tc, tc + 0.45) : 0;              // rebote al chocar
      put(c, p0.x, p0.z + f * rb, yaw0); c.setFace(choco ? 'sorprendida' : (j % 3 ? 'feliz' : 'neutral'));
      const mira = choco ? (j === 2 ? 0.9 : (j === 1 ? -0.9 : 0.9)) : 0.55 * sin(t * 1.3 + j * 1.7);   // por encima del hombro
      c.pose({ ...(choco ? ANIM.idle(t, j) : ANIM.step(c, -p0.d, { swing: 0.5 })), head: [0.04 + (choco ? 0.15 * bell(t, tc, tc + 0.3) : 0), mira, 0], lean: -0.05 - (choco ? 0.1 * bell(t, tc, tc + 0.35) : 0),
        ...(choco && j === 2 ? { armL: [-0.3, 0, 2.0 + 0.1 * sin(t * 6)] } : {}) });     // se agarra la cabeza
      return; }
    const haciaLola = Math.atan2(LZ.x - p0.x, LZ.z - p0.z);
    if (t < T_IDA) {                                                     // el huss: se dan vuelta hacia Lola y festejan
      const g = sm(t, T_STOP, T_STOP + 0.35), yaw = yaw0 + (((haciaLola - yaw0 + 3 * PI) % (2 * PI)) - PI) * g;
      put(c, p0.x, p0.z, yaw); c.setFace(t > g2[0] - 0.02 ? 'risa' : 'sorprendida');      // festejan al mismo pulso: un saltito por huss
      c.pose(t > g2[0] - 0.12 ? { ...ANIM.cheer(t, j * 1.3), ...saltitoHuss(t, g2, { alto: 0.05, aplaste: 0.12 }) } : { ...ANIM.idle(t, j), head: [0.05, 0, 0] }); return; }
    // se van: de espaldas a sus casas, mirando a Lola (alejándose de ella), saludando
    let ax = p0.x - LZ.x, az = p0.z - LZ.z; const n = Math.hypot(ax, az) || 1; ax /= n; az /= n;
    const u = t - T_IDA, d = 0.55 * u * u / (u + 0.35) * 2.6;
    put(c, p0.x + ax * d, p0.z + az * d, haciaLola); c.setFace('feliz');
    c.pose({ ...ANIM.step(c, -d, { swing: 0.55 }), ...(j % 2 ? ANIM.wave(t, j) : {}), head: [0.03, 0, 0] });
  });
}
const lolaSalta = (t, cara0 = 'picara') => { put(lola, LZ.x, lolaZ(t), 0); lola.setFace(cara0); lola.pose(saltaSoga(t, { eyes: [0.2, -0.35] }, phLola(t))); };
const sogaPost = t => sogaEn(lola, phLola(t), 0);
const verArr = [soga, poste];
// 0a · "En este pueblo todos caminan…"  (plano general: la plaza llena, todos de espaldas a donde van; uno choca con el poste)
plano({ t: 0, set: plz, cast: [lola, ...GENTE], ver: verArr,
  on(t) { gente(t); lolaSalta(t); }, post: sogaPost,
  cam: [{ pos: [LZ.x + 3.6, 2.4, LZ.z + 3.6], look: [LZ.x + 0.2, 0.6, LZ.z - 1.3], fov: 48 }, { pos: [LZ.x + 3.4, 2.3, LZ.z + 3.4], look: [LZ.x + 0.2, 0.6, LZ.z - 1.3], fov: 48 }] });
sfx(0.05, 'tap', 0.4); sfx(T_POSTE, 'clang', 0.4); sfx(T_POSTE + 0.03, 'thud', 0.3);
// 0a' · "…hacia atrás…"  (más cerca, de costado: dos vecinos van de espaldas uno contra el otro… y se chocan)
{ const zc = enCarril(1, T_ESP).z;
  plano({ t: T_ATR, set: plz, cast: [lola, ...GENTE], ver: verArr,
    on(t) { gente(t); lolaSalta(t); }, post: sogaPost,
    cam: [{ pos: [LZ.x + 2.3, 2.6, zc + 2.0], look: [LZ.x + 0.6, 0.7, zc], fov: 44 }, { pos: [LZ.x + 2.2, 2.5, zc + 1.9], look: [LZ.x + 0.6, 0.7, zc], fov: 44 }] });
  sfx(T_ESP, 'thud', 0.35); sfx(T_ESP + 0.02, 'pop', 0.25); }
// 0b · "…menos yo."  (Lola salta la soga PARA ADELANTE entre ellos; la cámara retrocede delante de ella, de tres cuartos)
const T_YO0 = E.palabra(0, 'yo', 'me');
plano({ t: T_MENOS, set: plz, cast: [lola, ...GENTE], ver: verArr,
  on(t) { gente(t); lolaSalta(t, t > T_YO0 ? 'picara' : 'feliz'); }, post: sogaPost,
  cam: t => { const z = lolaZ(t); return { pos: [LZ.x + 0.3, 0.95, z + 2.15], look: [LZ.x, 0.68, z - 0.1], fov: 42 }; } });
sfx(T_MENOS, 'whoosh', 0.4);
// 1 · "Yo salto la soga. Para adelante."  (bajo, de costado: los pies, la soga que pasa por el piso; atrás, los que van al revés)
{ const T_PA = E.palabra(1, 'para', 'forwards');
  plano({ t: F[1].start, set: plz, cast: [lola, ...GENTE], ver: verArr,
    on(t) { gente(t); lolaSalta(t, 'feliz'); }, post: sogaPost,
    cam: t => { const z = lolaZ(t); return { pos: [LZ.x + 1.35, 0.5, z + 1.9], look: [LZ.x, 0.62, z], fov: 46 }; } });
  plano({ t: T_PA - 0.05, set: plz, cast: [lola, ...GENTE], ver: verArr,
    on(t) { gente(t); lolaSalta(t, 'picara'); }, post: sogaPost,
    cam: t => { const z = lolaZ(t); return { pos: [LZ.x - 1.35, 1.3, z + 2.2], look: [LZ.x + 0.15, 0.7, z - 0.7], fov: 46 }; } });
  for (let n = 0; n < 8; n++) { const tt = F[1].start + n / 1.7; if (tt < T_STOP) sfx(tt, 'tap', 0.14); } }
// 2 · "¡Huss huss huss!"  (HUSS SINCRONIZADO, 11-dic: lo grita saltando la soga, UN saltito por huss: la soga pasa bajo los pies y
//     aterriza en cada ataque; cada mini-plano y cada globo arrancan en un ataque; atrás el pueblo se da vuelta y festeja al mismo pulso)
{ const Y2 = 0.15;
  const loc = (ox, y, oz) => [LZ.x + ox, y, LZ.z + oz];
  trioHuss(2, { set: plz, cast: [lola, ...GENTE], ver: [...verArr, ...gL] }, [
    cara(LZ, { d: 1.7, lado: 0.45, fov: 42, acerca: 0.12 }),
    [{ pos: loc(1.25, 1.0, 1.35), look: loc(0.05, 0.8, -0.3), fov: 48 }, { pos: loc(1.15, 1.0, 1.25), look: loc(0.05, 0.81, -0.3), fov: 48 }],
    cara(LZ, { d: 2.1, lado: 0.65, fov: 44, alto: 1.15, acerca: 0.2 }),
  ], (t, j) => { gente(t); put(lola, LZ.x, LZ.z, Y2); lola.setFace('grito'); lola.pose(saltaTrio(t, g2, phLola(t))); },
  (t, j) => { sogaEn(lola, phLola(t), colgar(t, g2)); gL.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(gL[j], lola, t, g2[j] - 0.03, Infinity, { sube: 0.1, lado: j === 1 ? -0.18 : 0.14, s: 0.8 + 0.06 * j }); }); }

// 3 · "Y ahí se van todos."  (desde arriba: se dan vuelta hacia ella y se alejan de espaldas, saludando; Lola en el medio)
plano({ t: F[3].start, set: plz, cast: [lola, ...GENTE], ver: verArr,
  on(t, u, kk) { gente(t); put(lola, LZ.x, LZ.z, 0); lola.setFace(kk > 0.4 ? 'aburrida' : 'sorprendida');
    lola.pose(lolaIdle(t, { head: [0.05, 0.35 * sin(t * 2.2) * sm(kk, 0.2, 0.6), 0], armL: [-0.25, 0, 0.12], armR: [-0.3, 0, -0.35 * (1 - sm(kk, 0.3, 0.7))] })); },
  post() { sogaEn(lola, 0, 1); },
  cam: [{ pos: [LZ.x + 0.4, 2.5, LZ.z + 3.1], look: [LZ.x, 0.55, LZ.z - 1.3], fov: 50 }, { pos: [LZ.x + 0.3, 2.8, LZ.z + 2.95], look: [LZ.x, 0.5, LZ.z - 1.5], fov: 50 }] });
sfx(F[3].start + 0.05, 'whoosh', 0.4); for (let n = 0; n < 4; n++) sfx(F[3].start + 0.2 + n * 0.25, 'step', 0.3);
// 4 · "Los vecinos, a sus casas."  (grúa: la plaza se vacía; ellos, de espaldas, cada vez más lejos; Lola sola, chiquita)
plano({ t: F[4].start, set: plz, cast: [lola, ...GENTE], ver: verArr,
  on(t, u, kk) { gente(t); put(lola, LZ.x, LZ.z, 0); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { armL: [-0.2, 0, 0.1], head: [0.1, 0.25 * sin(t * 1.5), 0] })); },
  post() { sogaEn(lola, 0, 1); },
  cam: [{ pos: [LZ.x + 0.6, 3.6, LZ.z + 3.6], look: [LZ.x + 0.2, 0.2, LZ.z - 1.6], fov: 56 }, { pos: [LZ.x + 0.6, 4.3, LZ.z + 4.1], look: [LZ.x + 0.2, 0.1, LZ.z - 1.8], fov: 56 }] });
for (let n = 0; n < 5; n++) sfx(F[4].start + 0.1 + n * 0.27, 'step', 0.2);

// ================================================ A CÁMARA: a los que miran ================================================
// 5 · "Y ustedes, al video que sigue."  (CORTE SECO: Lola al lente; con el pulgar, "para arriba, al que sigue")
const FR = (o = {}) => cara(LZ, { d: 1.75, lado: 0.05, sube: 0.05, ...o });
{ const T_SIG = E.palabra(5, 'video', 'next');
  plano({ t: F[5].start, set: plz, cast: [lola], frontal: true,
    on(t) { put(lola, LZ.x, LZ.z, 0); lola.setFace(t > T_SIG ? 'picara' : 'neutral'); const g = sm(t, T_SIG - 0.15, T_SIG + 0.1);
      lola.pose(lolaIdle(t, { armR: [-0.4 * g, 0, -0.2 - 1.15 * g + 0.04 * sin(t * 9) * g], head: [0.02, 0, 0.06 * g] })); },
    cam: FR({ d: 1.8 }) });
  sfx(F[5].start, 'tap', 0.45); sfx(T_SIG, 'whoosh', 0.3); }
// 6 · "Sí, ustedes. Los que están mirando."  (se acerca al lente caminando; te señala)
{ const T_US = E.palabra(6, 'ustedes', 'you');
  plano({ t: F[6].start, set: plz, cast: [lola], frontal: true,
    on(t, u, kk) { const ap = T_US > t ? 0 : 1; camina(lola, LZ.x, LZ.z - 0.75, 0, t, F[6].start - 0.1, 0.75, { head: [0.02, 0, 0.05], ...(t > T_US ? { armR: [-1.45, 0, 0.1] } : {}) }, 1.0);
      lola.setFace(t > T_US + 0.3 ? 'picara' : 'neutral'); },
    cam: FR({ d: 1.75, acerca: 0.05 }) });
  sfx(T_US, 'tap', 0.35); for (let n = 0; n < 3; n++) sfx(F[6].start + 0.05 + n * 0.3, 'step', 0.25); }
// 7 · "Ya escucharon lo que venían a escuchar."  (se encoge de hombros, palmas arriba)
plano({ t: F[7].start, set: plz, cast: [lola], frontal: true,
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace(kk > 0.5 ? 'aburrida' : 'neutral'); const s = sm(kk, 0.35, 0.6);
    lola.pose(lolaIdle(t, { armL: [-0.55 * s, 0, 0.12 + 0.45 * s], armR: [-0.55 * s, 0, -0.12 - 0.45 * s], head: [0.02, 0, 0.1 * s], y: 0.012 * s })); },
  cam: FR({ d: 2.0, lado: -0.12 }) });
sfx(F[7].start + 0.05, 'whoosh', 0.25);
// 8 · "Así que el próximo me lo guardo."  (dedo en los labios, pícara)
plano({ t: F[8].start, set: plz, cast: [lola], frontal: true,
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace('picara'); const f = sm(kk, 0.2, 0.45);
    lola.pose(lolaIdle(t, { armR: [-2.05 * f, 0, 0.55 * f], head: [0.04, 0, 0.05 * f] })); },
  cam: FR({ d: 1.75, lado: 0.1 }) });
sfx(F[8].start + 0.3 * (F[8].end - F[8].start), 'puff', 0.3);
// 9 · "Hasta el final."  (más cerca: guiño)
plano({ t: F[9].start, set: plz, cast: [lola], frontal: true,
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace(kk > 0.45 ? 'guino' : 'picara'); lola.pose(lolaIdle(t, { head: [0.03, 0, 0.08] })); },
  cam: FR({ d: 1.68, lado: -0.04, acerca: 0.02 }) });
sfx(F[9].start + 0.5 * (F[9].end - F[9].start), 'pop', 0.3);

// ================================================ EL PUEBLO LA APURA ================================================
// 10 · "Los del pueblo vinieron a apurarme."  (calle: el panadero y dos vecinos llegan corriendo… DE ESPALDAS; Lola los ve venir)
const T10 = F[10].start;
plano({ t: T10, set: calleA, cast: [lola, pana, vec[0], vec[3]], ver: [panMano],
  on(t, u, kk) { put(lola, SZ.x, SZ.z, 1.2); lola.setFace(kk > 0.5 ? 'aburrida' : 'sorprendida'); lola.pose(lolaIdle(t, { head: [0.02, 0.2, 0] }));
    const e = EASE.out(clamp((t - T10 + 0.2) / (F[10].end - T10), 0, 1));
    [[pana, 3.4, -0.15, 2.6], [vec[0], 4.3, -0.55, 2.9], [vec[3], 4.9, 0.1, 3.1]].forEach(([c, x0, dz, L], i) => { const d = L * e;
      put(c, SZ.x + x0 - d, SZ.z + dz, PI / 2); c.setFace(i ? 'feliz' : 'sorprendida');
      c.pose({ ...ANIM.step(c, -(d + 0.2), { swing: 0.9, run: true }), head: [0.05, -0.9, 0], ...(i ? {} : { armR: [-1.3, 0, -0.1] }) }); }); },
  post() { pana.hand('R', _a); panMano.position.set(_a.x - 0.04, _a.y + 0.04, _a.z + 0.03); panMano.rotation.set(0, 0.3, 0); },
  cam: [{ pos: [SZ.x - 0.25, 1.1, SZ.z + 2.9], look: [SZ.x + 0.55, 0.85, SZ.z], fov: 50 }, { pos: [SZ.x - 0.2, 1.08, SZ.z + 2.7], look: [SZ.x + 0.45, 0.85, SZ.z], fov: 50 }] });
for (let n = 0; n < 5; n++) sfx(T10 + 0.05 + n * 0.22, 'step', 0.3); sfx(T10, 'whoosh', 0.35);

// 11 · "El panadero: 'Dilo ya, que se enfría el pan.'"  (el panadero, encima, le muestra la hogaza; globo DILO YA)
const PZ9 = { x: SZ.x + 0.75, z: SZ.z - 0.15 };
plano({ t: F[11].start, set: calleA, cast: [pana, lola], ver: [panMano, gYa],
  on(t, u, kk) { put(pana, PZ9.x, PZ9.z, -PI / 2 + 0.25); habla(pana, t, 0, 'enojada'); pana.pose({ ...ANIM.idle(t, 2), armR: [-1.35 + 0.12 * sin(t * 11), 0, -0.05], armL: [-0.4, 0, 0.3 + 0.2 * sin(t * 6)], lean: 0.06, head: [0.06, 0.1, 0.05 * sin(t * 9)] });
    put(lola, SZ.x, SZ.z, PI / 2 - 0.25); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [0.02, -0.15, 0] })); },
  post(t) { pana.hand('R', _a); panMano.position.set(_a.x - 0.05, _a.y + 0.04, _a.z + 0.02); panMano.rotation.set(0, 0.2, 0.1 * sin(t * 11)); pop(gYa, pana, t, E.palabra(11, 'dilo', 'say') + 0.05, Infinity, { sube: 0.08, lado: 0.05, s: 0.9 }); },
  cam: [{ pos: [SZ.x - 0.35, 1.2, SZ.z + 1.6], look: [PZ9.x - 0.05, 1.0, PZ9.z], fov: 42 }, { pos: [SZ.x - 0.25, 1.18, SZ.z + 1.45], look: [PZ9.x - 0.05, 1.0, PZ9.z], fov: 42 }] });
sfx(E.palabra(11, 'dilo', 'say') + 0.05, 'pop', 0.35);

// 12 · "No."  (Lola, cara de nada, gira la cabeza hacia el otro lado; acercamiento seco)
{ const cv = caraViaje(SZ, { d: 2.2, lado: 0.12, yaw: 0.2 }, { d: 1.72, lado: 0.1, yaw: 0.2 });
  plano({ t: F[12].start, set: calleA, cast: [lola],
    on(t, u, kk) { put(lola, SZ.x, SZ.z, 0.2); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [0.04, -0.5 * EASE.out(lin(kk, 0.05, 0.3)), 0.05], eyes: [-0.6, 0] })); },
    cam: (t, u) => cv(EASE.out(clamp(u / 0.3, 0, 1))) }); }
sfx(F[12].start + 0.03, 'tap', 0.45);

// 13 · "La alcaldesa trajo un reloj gigante."  (el reloj aparece en su poste; la alcaldesa lo presenta; Lola mira arriba)
const AL = { x: RG.x + 0.75, z: RG.z + 0.35 };
plano({ t: F[13].start, set: plz, cast: [alc, lola], ver: [relojG],
  on(t, u, kk) { put(alc, AL.x, AL.z, -0.5); alc.setFace('feliz'); alc.pose({ ...ANIM.idle(t, 1), armL: [-0.3, 0, 1.6 * sm(kk, 0.15, 0.4)], armR: [-0.3, 0, -0.5], head: [-0.1, -0.3, 0] });
    put(lola, LZ.x, LZ.z, 0.5); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { head: [-0.45 * sm(kk, 0.2, 0.5), 0.3, 0], eyes: [0.3, 0.7] })); },
  post(t, u, kk) { relojEn(t, transcurrido(t), 0.35, EASE.back(lin(kk, 0.08, 0.3))); },
  cam: [{ pos: [LZ.x + 0.2, 0.75, LZ.z + 3.3], look: [RG.x - 0.3, 1.35, RG.z], fov: 48 }, { pos: [LZ.x + 0.3, 0.72, LZ.z + 3.0], look: [RG.x - 0.3, 1.38, RG.z], fov: 48 }] });
sfx(F[13].start + 0.08 * (F[13].end - F[13].start), 'boom', 0.18); sfx(F[13].start + 0.1 * (F[13].end - F[13].start), 'pop', 0.4);

// 14 · "'Te quedan cuarenta segundos.'"  (la alcaldesa señala el reloj, que corre; contrapicado)
plano({ t: F[14].start, set: plz, cast: [alc], ver: [relojG],
  on(t) { put(alc, AL.x, AL.z, -0.3); habla(alc, t, 1); alc.pose({ ...ANIM.idle(t, 1), armL: [-0.4, 0, 2.5 + 0.05 * sin(t * 4)], armR: [-0.6, 0, -0.2], head: [-0.05, 0.1, 0.05 * sin(t * 6)] }); },
  post(t) { relojEn(t, transcurrido(t), 0.0); },
  cam: [{ pos: [AL.x + 0.25, 0.85, AL.z + 2.1], look: [AL.x - 0.35, 1.45, AL.z - 0.6], fov: 50 }, { pos: [AL.x + 0.2, 0.83, AL.z + 1.9], look: [AL.x - 0.35, 1.48, AL.z - 0.6], fov: 50 }] });
[0.3, 0.8, 1.3].forEach(s => s < F[14].end - F[14].start && sfx(F[14].start + s, 'clang', 0.18));

// 15 · "Ya sé. Yo también los cuento."  (le contesta a la alcaldesa, mirándola a ella —fuera de cuadro, a la derecha—; cuenta con los dedos)
const T_YO15 = exacta(15, ['yo', 'im'], 0);
plano({ t: F[15].start, set: plz, cast: [lola], ver: [relojG],
  on(t) { put(lola, LZ.x, LZ.z, 0.95); const c = t > T_YO15; lola.setFace(c ? 'picara' : 'aburrida');
    lola.pose(lolaIdle(t, c ? { armR: [-1.2, 0, -0.35 + 0.15 * Math.round(sin(t * 6))], armL: [-0.8, 0, 0.45], head: [0.05, 0, 0.08] } : { armL: [-1.25, 0, -0.3], armR: [-1.0, 0, 0.45], head: [0.25, 0.15, 0] })); },
  post(t) { relojEn(t, transcurrido(t), 0.4); },
  cam: cara(LZ, { d: 1.9, lado: 0.15, yaw: 0.2 }) });
for (let n = 0; n < 4; n++) sfx(T_YO15 + 0.2 + n * 0.22, 'clang', 0.12);

// 16 · "Tito me miró fijo."  (Tito en la mano, la mira sin parpadear; la cámara se acerca a Tito)
const titoMano = (t, o = {}) => { posar(tito, lola, 'manoR', { giro: -0.6 }); tito.anim(t, { mira: [0.1, 0.4], ...o }); };
plano({ t: F[16].start, set: plz, cast: [lola], ver: [tito.g],
  on(t) { put(lola, LZ.x, LZ.z, 0.3); lola.setFace('neutral'); lola.pose(lolaIdle(t, { armR: [-1.35, 0, -0.08], head: [0.08, -0.4, 0] })); },
  post(t) { titoMano(t, { mira: [0.05, 0.55] }); tito.hd.rotation.z = 0; },
  cam: (t, u, kk) => viaje({ pos: [LZ.x + 0.35, 1.1, LZ.z + 1.7], look: [LZ.x - 0.1, 0.9, LZ.z + 0.25], fov: 42 }, { pos: [LZ.x + 0.15, 1.02, LZ.z + 1.25], look: [LZ.x - 0.15, 0.9, LZ.z + 0.3], fov: 42 }, EASE.inOut(kk)) });
sfx(F[16].start + 0.1, 'whoosh', 0.22);
// 17 · "Tú no opines, Tito."  (lo señala con la otra mano, enojada; Tito inclina la cabeza)
plano({ t: F[17].start, set: plz, cast: [lola], ver: [tito.g],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0.3); lola.setFace('enojada'); const d = EASE.out(lin(kk, 0, 0.25));
    lola.pose(lolaIdle(t, { armR: [-1.35, 0, -0.08], armL: [-1.2 * d, 0, -0.35 * d + 0.04 * sin(t * 12)], head: [0.12, -0.45, 0.06] })); },
  post(t, u, kk) { titoMano(t, { mira: [0.1, 0.4] }); tito.hd.rotation.z = -0.5 * sm(kk, 0.35, 0.6); },
  cam: [{ pos: [LZ.x - 0.95, 1.2, LZ.z + 1.5], look: [LZ.x - 0.05, 0.84, LZ.z + 0.15], fov: 44 }, { pos: [LZ.x - 0.85, 1.18, LZ.z + 1.38], look: [LZ.x - 0.05, 0.85, LZ.z + 0.15], fov: 44 }] });
sfx(F[17].start + 0.1, 'tap', 0.35);

// ---- el número de espectadores (18-21) ----
const N0 = 1240;
const T_80 = E.palabra(21, 'ochenta', 'eighty') - 0.02;
const B20 = [0, 1, 2].map(j => exacta(20, ['baja', 'down'], j));
const nAt = t => { if (t < F[19].start) return N0;
  if (t < F[20].start) return N0 - Math.floor(4 * lin(t, F[19].start, F[20].start));
  let n = N0 - 4; B20.forEach(b => { if (t >= b) n -= 13; }); if (t < F[21].start) return n;
  return t >= T_80 ? n - 80 : n; };
const rojoAt = t => B20.some(b => t >= b && t < b + 0.22) || (t >= T_80 && t < T_80 + 0.5) ? 1 : 0;
// 18 · "Arriba apareció un número."  (mira para arriba; aparece el número)
plano({ t: F[18].start, set: plz, cast: [lola], ver: [cnt, cntR],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, -0.2); const g = sm(kk, 0.25, 0.55); lola.setFace(g > 0.5 ? 'sorprendida' : 'neutral'); lola.pose(lolaIdle(t, { head: [-0.6 * g, 0.1, 0], eyes: [0, 0.8 * g] })); },
  post(t, u, kk) { contador(nAt(t), 0, 0.6, Math.max(0.001, EASE.back(lin(kk, 0.3, 0.48)))); },
  cam: [{ pos: [LZ.x + 0.2, 0.55, LZ.z + 1.9], look: [LZ.x, 1.15, LZ.z], fov: 48 }, { pos: [LZ.x + 0.15, 0.55, LZ.z + 1.7], look: [LZ.x, 1.18, LZ.z], fov: 48 }] });
sfx(F[18].start + 0.35 * (F[18].end - F[18].start), 'pop', 0.45);
// 19 · "Esos son ustedes. Los que siguen mirando."  (A CÁMARA: señala el número de arriba… y después el lente)
{ const T_MIR = E.palabra(19, 'los', 'the'), T_US = E.palabra(19, 'ustedes', 'you');
  const on19 = t => { put(lola, LZ.x, LZ.z, 0); const c = t > T_US - 0.08; lola.setFace(t > T_MIR ? 'picara' : 'neutral');
    lola.pose(lolaIdle(t, c ? { armR: [-1.45, 0, 0.1], head: [0.02, 0, 0.06] } : { armR: [-0.4, 0, -2.45 * sm(t, F[19].start - 0.05, F[19].start + 0.2)], head: [0.02, 0, 0] })); };
  plano({ t: F[19].start, set: plz, cast: [lola], ver: [cnt, cntR], frontal: true, on: on19, post(t) { contador(nAt(t), 0, 0.62); }, cam: FR({ d: 2.15, lado: 0.08 }) });
  plano({ t: T_MIR - 0.04, set: plz, cast: [lola], ver: [cnt, cntR], frontal: true, on: on19, post(t) { contador(nAt(t), 0, 0.62); }, cam: FR({ d: 1.72, lado: -0.05, acerca: 0.04 }) });
  sfx(T_US, 'tap', 0.3); sfx(T_MIR, 'whoosh', 0.25); }
// 20 · "Baja. Baja. Baja."  (tres golpes: el número baja y se pone rojo; Lola mira el número, cada vez más preocupada)
{ const C20 = [cara(LZ, { d: 1.8, lado: 0.12, yaw: 0, sube: 0.04 }),
    cara(LZ, { d: 1.9, lado: 0.1, yaw: 0.55, alto: 0.8, sube: 0.08 }),
    cara(LZ, { d: 1.75, lado: 0.1, yaw: -0.6 })];
  B20.forEach((b, j) => plano({ t: j === 0 ? F[20].start : b - 0.08, set: plz, cast: [lola], ver: [cnt, cntR], golpes: [[b, 0.025]],
    on(t) { put(lola, LZ.x, LZ.z, [0, -0.4, -0.6][j]); lola.setFace(j < 2 ? 'sorprendida' : 'triste');
      lola.pose(lolaIdle(t, { head: [-0.35, 0, 0.06 * sin(t * 5)], eyes: [0, 0.7], armL: [-0.3 - 0.4 * j, 0, 0.3 + 0.2 * j], armR: [-0.3 - 0.4 * j, 0, -0.3 - 0.2 * j] })); },
    post(t) { contador(nAt(t), rojoAt(t), 0.6, 1 + 0.25 * bell(t, b - 0.02, b + 0.25)); },
    cam: C20[j] }));
  B20.forEach(b => { sfx(b, 'thud', 0.3); sfx(b + 0.02, 'tap', 0.2); }); }
// 21 · "Se fueron ochenta. Con el dedo."  (A CÁMARA: -80 de golpe; en "dedo" pasa un dedo gigante semitransparente deslizando hacia arriba)
{ const T_DEDO = E.palabra(21, 'dedo', 'swipe') - 0.12;
  plano({ t: F[21].start, set: plz, cast: [lola], ver: [cnt, cntR, ochenta, excl, dedo], frontal: true,
    on(t) { put(lola, LZ.x, LZ.z, 0); const g = t > T_80, d = t > T_DEDO + 0.2; lola.setFace(d ? 'enojada' : g ? 'sorprendida' : 'triste');
      lola.pose(lolaIdle(t, d ? { armR: [-1.35, 0, 0.12 - 0.3 * sin(PI * clamp((t - T_DEDO - 0.2) / 0.4, 0, 1))], head: [0.05, 0, 0.06] }
        : g ? { armL: [-0.35, 0, 2.55], armR: [-0.35, 0, -2.55], head: [-0.05, 0.12 * sin(t * 14), 0], y: 0.02 * bell(t, T_80, T_80 + 0.3) } : { head: [0.02, 0, 0] })); },
    post(t) { contador(nAt(t), rojoAt(t), 0.62, 1 + 0.3 * bell(t, T_80 - 0.02, T_80 + 0.3));
      ochenta.visible = t > T_80; if (t > T_80) ochenta.poner(camera, 0.42, 0.46, { escala: Math.max(0.001, EASE.back(lin(t, T_80, T_80 + 0.18))) });
      lola.headTop(_a); excl.visible = t > T_80 && t < T_DEDO; excl.position.set(_a.x + 0.18, _a.y + 0.1, _a.z); excl.quaternion.copy(camera.quaternion); excl.scale.setScalar(Math.max(0.001, EASE.back(lin(t, T_80 + 0.05, T_80 + 0.25))));
      const e = EASE.inOut(lin(t, T_DEDO, T_DEDO + 0.5)); dedo.visible = t > T_DEDO && e < 1;
      enPantalla(dedo, camera, 0.35 - 0.15 * e, -2.1 + 4.4 * e, { dist: 0.5, escala: 0.72, rz: 0.12 }); },
    cam: FR({ d: 1.85, lado: 0.04 }) });
  sfx(T_80, 'boom', 0.22); sfx(T_80 + 0.03, 'pop', 0.4); sfx(T_DEDO + 0.1, 'whoosh', 0.5); }

// 22 · "Tú no. Tú sigues aquí."  (A CÁMARA, primerísimo: te señala; la cámara entra hasta su cara)
const T_SIG22 = E.palabra(22, 'sigues', 'youre', 'you');
{ const cv = caraViaje(LZ, { d: 2.5, lado: 0.04 }, { d: 1.68, lado: 0.02 });
  plano({ t: F[22].start, set: plz, cast: [lola], frontal: true,
    on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace(t > T_SIG22 ? 'feliz' : 'picara'); const d = EASE.back(lin(kk, 0, 0.25));
      lola.pose(lolaIdle(t, { armR: [-1.55 * d, 0, 0.16 * d + 0.03 * sin(t * 10)], head: [0.0, 0.0, 0.08 * sm(t, T_SIG22, T_SIG22 + 0.2)], lean: 0.04 * d })); },
    cam: (t, u) => cv(EASE.out(clamp(u / 0.45, 0, 1))) }); }
sfx(F[22].start + 0.02, 'whoosh', 0.4);
// 23 · "Te estoy viendo."  (A CÁMARA, lo más cerca posible sin cortar las coletas: ojos entrecerrados)
plano({ t: F[23].start, set: plz, cast: [lola], frontal: true,
  on(t, u) { put(lola, LZ.x, LZ.z, 0); lola.setFace('picara'); lola.pose(lolaIdle(t, { head: [0.04, 0.03 * sin(t * 2), 0.1 * sm(u, 0.1, 0.5)] })); },
  cam: FR({ d: 1.68, lado: 0.0, fov: 38, acerca: 0.01, sube: 0.02 }) });
sfx(F[23].start + 0.05, 'riser', 0.12);
// 24 · "Casi se me escapa. Ju…"  (toma aire para gritarlo… y en "Ju" se tapa la boca con las dos manos; SIN huss)
const T_JU = E.palabra(24, 'ju', 'hu');
plano({ t: F[24].start, set: plz, cast: [lola], ver: [excl],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, -0.15); const tapa = sm(t, T_JU + 0.08, T_JU + 0.2);
    lola.setFace(t < T_JU ? 'picara' : tapa < 0.5 ? 'grito' : 'sorprendida');
    lola.pose(tapa > 0 ? { ...lolaIdle(t), ...poseTapar(t, tapa), eyes: [0.4 * tapa, 0] } : { ...lolaIdle(t), ...poseLlamar(t, sm(t, F[24].start, T_JU)) }); },
  post(t) { lola.headTop(_a); excl.visible = t > T_JU + 0.15; excl.position.set(_a.x + 0.2, _a.y + 0.1, _a.z); excl.quaternion.copy(camera.quaternion); excl.scale.setScalar(Math.max(0.001, EASE.back(lin(t, T_JU + 0.15, T_JU + 0.32)))); },
  cam: cara(LZ, { d: 1.9, lado: 0.3, yaw: -0.15 }) });
sfx(F[24].start + 0.1, 'puff', 0.22); sfx(T_JU + 0.15, 'thud', 0.4);
// 25 · "No. Todavía no."  (dedo índice arriba, niega; desde abajo y de costado)
plano({ t: F[25].start, set: plz, cast: [lola],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0.35); lola.setFace('picara'); const d = EASE.back(lin(kk, 0, 0.25));
    lola.pose(lolaIdle(t, { armR: [-0.5 * d, 0, -2.55 * d + 0.18 * sin(t * 13) * d], head: [0.02, 0.18 * sin(t * 8), 0.08] })); },
  cam: [{ pos: [LZ.x - 1.15, 0.7, LZ.z + 1.9], look: [LZ.x + 0.1, 0.88, LZ.z], fov: 46 }, { pos: [LZ.x - 1.05, 0.7, LZ.z + 1.75], look: [LZ.x + 0.1, 0.9, LZ.z], fov: 46 }] });
for (let n = 0; n < 3; n++) sfx(F[25].start + 0.1 + n * 0.18, 'tap', 0.15);

// 26 · "Los vecinos empezaron a decirlo ellos."  (el pueblo lo dice, flojito: globos "huss" grises y torcidos)
const globoGris = (g, c, t, t0, rz, o = {}) => { sobre(g, c, camera, { sube: 0.06, ...o }); globoPop(g, t, t0, Infinity, o.s ?? 0.8); g.rotateZ(rz + 0.04 * sin(t * 3 + rz * 5)); };
plano({ t: F[26].start, set: plz, cast: [lola, ...vec.slice(0, 6)], ver: gGris,
  on(t) { put(lola, LZ.x, LZ.z, 0); lola.setFace('aburrida'); lola.pose({ ...ANIM.crossArms(t), head: [0.05, 0.15, 0.08] });
    ESP.forEach(([dx, dz], i) => { const c = vec[i]; put(c, LZ.x + dx, LZ.z + dz, -dx * 0.12); c.setFace(Math.floor(t * 3 + i) % 2 ? 'aburrida' : 'hablando'); c.pose({ ...ANIM.idle(t, i * 1.3), lean: 0.05, armL: [0, 0, 0.05], armR: [0, 0, -0.05], head: [0.15, 0.1 * sin(t + i), 0.1] }); }); },
  post(t, u, kk) { [0, 1, 2, 3].forEach(j => globoGris(gGris[j], vec[[0, 2, 3, 5][j]], t, F[26].start + 0.15 + j * 0.3, [-0.3, 0.25, -0.2, 0.35][j], { s: 0.75 })); },
  cam: [{ pos: [LZ.x + 0.25, 1.4, LZ.z + 2.4], look: [LZ.x, 0.95, LZ.z - 1.3], fov: 48 }, { pos: [LZ.x + 0.2, 1.42, LZ.z + 2.2], look: [LZ.x, 0.95, LZ.z - 1.3], fov: 48 }] });
[0.15, 0.45, 0.75, 1.05].forEach(s => s < F[26].end - F[26].start && sfx(F[26].start + s, 'pop', 0.16));
// 27 · "Mal." (un vecino, desganado)  "Sin ganas." (otro bosteza)  "No cuenta." (Lola niega, brazos cruzados)
{ const T_SIN = E.palabra(27, 'sin', 'zero'), T_NOC = exacta(27, ['no', 'doesnt'], 0) - 0.05;
  const V1 = { x: LZ.x + ESP[2][0], z: LZ.z + ESP[2][1] }, V2 = { x: LZ.x + ESP[3][0], z: LZ.z + ESP[3][1] };
  plano({ t: F[27].start, set: plz, cast: [vec[2], vec[1]], ver: [gGris[0]],
    on(t) { [[vec[2], V1], [vec[1], { x: LZ.x + ESP[1][0], z: LZ.z + ESP[1][1] }]].forEach(([c, p], i) => { put(c, p.x, p.z, -0.1); c.setFace(i ? 'neutral' : 'aburrida'); c.pose({ ...ANIM.idle(t, i * 2), lean: 0.06, head: [0.2, 0, 0.12] }); }); },
    post(t) { globoGris(gGris[0], vec[2], t, F[27].start + 0.05, -0.35, { s: 0.65 }); },
    cam: [{ pos: [V1.x + 0.15, 1.15, V1.z + 1.6], look: [V1.x, 1.02, V1.z], fov: 42 }, { pos: [V1.x + 0.12, 1.13, V1.z + 1.45], look: [V1.x, 1.03, V1.z], fov: 42 }] });
  plano({ t: T_SIN - 0.05, set: plz, cast: [vec[3]], ver: [gGris[1]],
    on(t, u, kk) { put(vec[3], V2.x, V2.z, -0.3); vec[3].setFace(kk < 0.6 ? 'ojos_cerrados' : 'aburrida'); const b = bell(kk, 0.05, 0.6);
      vec[3].pose({ ...ANIM.idle(t, 3), armR: [-2.0 * b, 0, 0.55 * b], armL: [-2.6 * b, 0, -0.4 * b], head: [-0.25 * b + 0.2 * (1 - b), 0, 0.1], lean: 0.08 * (1 - b) }); },
    post(t) { globoGris(gGris[1], vec[3], t, T_SIN + 0.05, 0.3, { s: 0.6, lado: 0.05 }); },
    cam: [{ pos: [V2.x - 0.6, 1.0, V2.z + 1.5], look: [V2.x, 1.05, V2.z], fov: 42 }, { pos: [V2.x - 0.52, 0.99, V2.z + 1.35], look: [V2.x, 1.06, V2.z], fov: 42 }] });
  plano({ t: T_NOC, set: plz, cast: [lola],
    on(t) { put(lola, LZ.x, LZ.z, -0.25); lola.setFace('aburrida'); lola.pose({ ...ANIM.crossArms(t), head: [0.05, 0.25 * sin(t * 8), 0.05] }); },
    cam: cara(LZ, { d: 1.8, lado: 0.2, yaw: 0.2 }) });
  sfx(F[27].start + 0.05, 'pop', 0.15); sfx(T_SIN + 0.05, 'puff', 0.25); sfx(T_NOC + 0.05, 'tap', 0.35); }

// 28 · "La alcaldesa me ofreció una estatua."  (la estatua dorada de Lola haciendo huss; la alcaldesa la presenta)
const AE = { x: EST.x + 0.95, z: EST.z + 0.35 };
plano({ t: F[28].start, set: plz, cast: [alc, lola], ver: [estatua],
  entrar() { estatua.position.set(EST.x, 0, EST.z); estatua.rotation.y = 0.35; },
  on(t, u, kk) { put(alc, AE.x, AE.z, -0.6); habla(alc, t, 2); alc.pose({ ...ANIM.idle(t, 1), armL: [-0.4, 0, 1.7 + 0.08 * sin(t * 3)], armR: [-0.4, 0, -1.2], head: [0, -0.2, 0] });
    put(lola, EST.x - 0.15, EST.z + 1.05, 0.6); lola.setFace(kk > 0.4 ? 'sorprendida' : 'neutral'); lola.pose(lolaIdle(t, { head: [-0.35, 0.55, 0], eyes: [0.4, 0.5] })); },
  cam: (t, u, kk) => viaje({ pos: [EST.x + 0.5, 0.8, EST.z + 4.4], look: [EST.x + 0.35, 1.45, EST.z], fov: 50 }, { pos: [EST.x + 0.45, 0.82, EST.z + 4.0], look: [EST.x + 0.35, 1.48, EST.z], fov: 50 }, EASE.inOut(kk)) });
sfx(F[28].start + 0.1, 'riser', 0.2); sfx(F[28].start + 0.5, 'pop', 0.3);
// 29 · "El panadero, pan gratis de por vida."  (en la panadería: una montaña de panes y el cartel GRATIS)
const MO = pan.anchors.mostrador, PM = puestoEn(pana, MO.y + 0.13), PX = MO.x + 0.2, PZ = MO.z - PM.z;
plano({ t: F[29].start, set: pan, cast: [pana, lola], ver: [montana],
  entrar() { montana.position.set(MO.x - 0.05, MO.y + 0.01, MO.z + 0.12); montana.rotation.y = 0; montana.scale.setScalar(1.35); },
  on(t, u, kk) { put(pana, PX + 0.6, PZ, -0.3); habla(pana, t, 0); pana.pose({ ...ANIM.idle(t), armL: [-0.5, 0, 1.4 + 0.1 * sin(t * 4)], armR: [-0.5, 0, -1.4 - 0.1 * sin(t * 4)], head: [0.02, 0.1, 0] });
    put(lola, MO.x - 0.62, MO.z + 0.62, 0.45); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { head: [-0.05, 0.35, 0.08], eyes: [0.7, 0.2] })); },
  post(t) { cartelGratis.quaternion.copy(montana.quaternion).invert().multiply(camera.quaternion); cartelGratis.scale.setScalar(1 + 0.08 * sin(t * 6)); },
  cam: [{ pos: [MO.x - 0.15, 1.65, MO.z + 2.7], look: [MO.x, 1.1, MO.z - 0.1], fov: 50 }, { pos: [MO.x - 0.12, 1.62, MO.z + 2.45], look: [MO.x, 1.1, MO.z - 0.1], fov: 50 }] });
sfx(F[29].start + 0.1, 'whoosh', 0.3); sfx(F[29].start + 0.4, 'pop', 0.3);
// 30 · "Lo pensé."  (mano en la barbilla, ojos arriba, de tres cuartos)
plano({ t: F[30].start, set: plz, cast: [lola],
  on(t) { put(lola, LZ.x, LZ.z, 0.2); lola.setFace('neutral');
    lola.pose(lolaIdle(t, { armR: [-1.75, 0, 0.42], armL: [-0.9, 0, -0.55], head: [-0.2, 0.2, 0.1], eyes: [0.5, 0.7] })); },
  cam: cara(LZ, { d: 1.85, lado: 0.15, yaw: 0.65 }) });
sfx(F[30].start + 0.1, 'tap', 0.3);

// ================================================ EL FINAL: a los que se quedaron ================================================
// 31 · "Faltan cinco segundos."  (A CÁMARA: arriba, 0:55; muestra cinco dedos)
plano({ t: F[31].start, set: plz, cast: [lola], ver: [seg], frontal: true,
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace('picara'); const d = EASE.back(lin(kk, 0.05, 0.3));
    lola.pose(lolaIdle(t, { armR: [-1.25 * d, 0, -0.3 * d], head: [0.02, 0, 0.05] })); },
  post(t, u, kk) { seg.texto('0:55'); seg.poner(camera, 0, 0.6, { escala: Math.max(0.001, EASE.back(lin(kk, 0.0, 0.18))) * (1 + 0.12 * bell(kk, 0.05, 0.3)) }); },
  cam: FR({ d: 1.85, lado: 0.06 }) });
sfx(F[31].start + 0.05, 'clang', 0.45);
// 32 · "Si llegaste hasta aquí, es tuyo."  (A CÁMARA, cálida: te señala)
plano({ t: F[32].start, set: plz, cast: [lola], frontal: true,
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace('feliz'); const d = EASE.back(lin(kk, 0.3, 0.55));
    lola.pose(lolaIdle(t, { armR: [-1.5 * d, 0, 0.15 * d], head: [0.03, 0, 0.1 * sin(t * 2)] })); },
  cam: FR({ d: 1.75, lado: -0.08 }) });
sfx(F[32].start + 0.1, 'whoosh', 0.25);
// 33 · "Te lo ganaste."  (A CÁMARA: guiño y pulgar arriba)
plano({ t: F[33].start, set: plz, cast: [lola], frontal: true,
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace(kk > 0.3 ? 'guino' : 'feliz'); const d = EASE.back(lin(kk, 0, 0.3));
    lola.pose(lolaIdle(t, { armR: [-1.1 * d, 0, -0.45 * d], head: [-0.03, 0, -0.08] })); },
  cam: FR({ d: 1.95, lado: 0.12 }) });
sfx(F[33].start + 0.1, 'pop', 0.3);
// 34 · "Los que pasaron el video, no."  (A CÁMARA: dedo que niega)
plano({ t: F[34].start, set: plz, cast: [lola], frontal: true,
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace('picara'); const d = EASE.back(lin(kk, 0.1, 0.35));
    lola.pose(lolaIdle(t, { armR: [-0.6 * d, 0, -2.3 * d + 0.18 * sin(t * 13) * d], head: [0.02, 0.15 * sin(t * 8), 0.06] })); },
  cam: FR({ d: 1.8, lado: 0.02 }) });
sfx(F[34].start + 0.1, 'whoosh', 0.25);

// 35 · "¡Huss huss huss!" (remate)  (el más grande: todo el pueblo festeja detrás; Lola GRANDE en cuadro en los tres mini-planos)
{ const Gs = husses(35), gs = golpesHuss(inicioTrioHuss(Gs));
  // HUSS SINCRONIZADO (11-dic): Lola salta la soga, un saltito por huss (aterriza en cada ataque); el pueblo festeja al mismo pulso
  // (un saltito por huss) y recién después del tercero salta suelto; cortes y globos en los ataques.
  const phFin = t => -2 * PI * vueltasTrio(t, gs);
  trioHuss(35, { set: plz, cast: [lola, ...TODOS], ver: [...gL, estatua, soga], entrar() { estatua.position.set(EST.x, 0, EST.z); estatua.rotation.y = 0.35; } }, [
    cara(LZ, { d: 1.7, lado: 0.45, fov: 42, acerca: 0.12 }),
    [{ pos: [LZ.x + 0.95, 0.55, LZ.z + 1.75], look: [LZ.x - 0.05, 1.0, LZ.z - 0.6], fov: 52 }, { pos: [LZ.x + 0.88, 0.55, LZ.z + 1.62], look: [LZ.x - 0.05, 1.02, LZ.z - 0.6], fov: 52 }],
    cara(LZ, { d: 1.8, lado: 0.5, fov: 46, alto: 1.12, acerca: 0.15 }),
  ], (t, j) => { put(lola, LZ.x, LZ.z, 0.15); lola.setFace(t > gs[2] + 0.35 ? 'risa' : 'grito'); lola.pose(saltaTrio(t, gs, phFin(t)));
      const pulso = t < gs[2] + 0.12;
      pueblo(t, t > gs[0] - 0.02 ? 'risa' : 'sorprendida', i => (t > gs[0] - 0.12 ? { ...ANIM.cheer(t, i * 1.3), ...(pulso ? saltitoHuss(t, gs, { alto: 0.06, aplaste: 0.12 }) : { y: 0.06 * Math.abs(sin(t * 6.5 + i * 1.3)) * sm(t, gs[2] + 0.12, gs[2] + 0.45) }) } : oreja(t, i))); },
  (t, j) => { sogaEn(lola, phFin(t), colgar(t, gs)); gL.forEach((b, n) => { if (n > j) { b.visible = false; return; } pop(b, lola, t, gs[n] - 0.03, Infinity, { sube: [0.12, 0.12, 0.3][n], lado: [-0.24, 0.24, 0.0][n], s: [0.6, 0.6, 0.68][n] }); }); },
  { amp: 0.045, vol: 0.6 });
  // si después del último huss queda mucho (cola), un plano más: Lola riéndose, grande, con el pueblo saltando detrás
  const resto = k.timing.duration - (Gs[2] - 0.05);
  if (resto > 2.2) plano({ t: Gs[2] - 0.05 + resto / 2, set: plz, cast: [lola, ...TODOS], ver: [estatua], frontal: true, entrar() { estatua.position.set(EST.x, 0, EST.z); estatua.rotation.y = 0.35; },
    on(t) { put(lola, LZ.x, LZ.z, 0); lola.setFace('risa'); lola.pose({ ...ANIM.cheer(t, 0.5), head: [-0.05, 0, 0.06 * sin(t * 6.5)] });
      pueblo(t, 'risa', i => ({ ...ANIM.cheer(t, i * 1.3), y: 0.06 * Math.abs(sin(t * 6.5 + i * 1.3)) })); },
    cam: cara(LZ, { d: 2.3, lado: 0.05, fov: 48, alto: 1.12, acerca: 0.2 }) });
  sfx(Gs[2] + 0.2, 'thud', 0.35); sfx(Gs[0] + 0.1, 'boom', 0.2); }

// ---- ningún plano de más de 2,4 s: los largos se parten en dos con otro encuadre (misma acción, mismo tiempo) ----
// Los A CÁMARA (frontal) se parten sin girar: un paso atrás, para que siga mirando al lente. Los cercanos no se acercan más (coletas).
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
