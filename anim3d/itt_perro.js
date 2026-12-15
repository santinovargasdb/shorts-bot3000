// inthistown #3 — "En este pueblo todos tienen perro… menos yo." (ES y EN: la misma escena)
// Lola tiene una paloma, Tito, y la llama con "huss". Un plano por frase (los "huss huss huss" son tres mini-planos).
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { calle, plaza, cancha, cuadra, bingo, despacho, prepararRender, concursoCanino } from '/lib/pueblo.js';
import { crearEpisodio, PI, V, clamp, lerp, sm, lin, bell, hacia, nubes, textoMundo, perro, correaDe, paloma, posar, poseLlamar, sombreroDe } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const TX = { es: { concurso: 'CONCURSO CANINO', alc: 'ALCALDESA', kiosco: 'KIOSCO', pan: 'PANADERÍA' },
             en: { concurso: 'DOG SHOW', alc: 'MAYOR', kiosco: 'KIOSK', pan: 'BAKERY' } }[lang];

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

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const calleD = E.set(calle(scene, { seed: 3 }));
const cua = E.set(cuadra(scene, { cartel: TX.pan }));
const can = E.set(cancha(scene, {}));
const bin = E.set(bingo(scene, {}));
const des = E.set(despacho(scene, { cartel: TX.alc }));
// la tarima del concurso canino, en la plaza, enfrente del rincón de Lola
const T0 = { x: -3.4, z: -8.6 };
const tar = concursoCanino({ cartel: TX.concurso }); tar.group.position.set(T0.x, 0, T0.z); E.prop(tar.group);
const tw = v => ({ x: T0.x + v.x, y: v.y, z: T0.z + v.z });
const SEN = tw(tar.anchors.senora), POD = tw(tar.anchors.podio), FRE = tw(tar.anchors.frente);
const LZ = { x: -3.4, z: 2.4 };                       // el rincón de Lola en la plaza

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const sen = E.actor(makeBlocky({ h: 1.34, skin: 0xf5cfae, shirt: 0xff9ec0, pants: 0xff9ec0, shoes: 0xe63946, hair: 0xe0b04a, pelo: 'rodete', ropa: 'vestido', mangas: 'largas', anteojos: true, seed: 5.5 }));
{ const D = sen.dims; for (let i = 0; i < 7; i++) { const a = (i - 3) / 3; sen.parts.torso.add(rbox(D.torW * 0.08, D.torW * 0.08, 0.02, 0xffffff, { x: a * D.torW * 0.26, y: D.tor * (0.9 - 0.08 * (1 - a * a)), z: D.dep / 2 + 0.01, r: 0.01, shadow: false })); } }
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const sombPuesto = sombreroDe(alc, 0x3a2a55); alc.parts.head.add(sombPuesto); sombPuesto.position.y = alc.dims.hH * 0.945;
const sombVuela = E.prop(sombreroDe(alc, 0x3a2a55));
const abu = E.actor(makeBlocky(LOOKS.abuela));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const nen = [1, 2, 4].map(s => E.actor(makeBlocky(LOOKS.nene(s))));
const vec = [1, 2, 3, 5, 6, 8, 9].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));

// ------------------------------------------------ perros, correas, palomas ------------------------------------------------
const PERROS = [
  perro({ s: 1.5, color: 0xe0a64a, panza: 0xf6d9a0, orejas: 'caidas', collar: 0x3fa7d6, k: 0.3 }),                               // 0 grandote dorado
  perro({ s: 0.95, largo: 1.75, pata: 0.5, color: 0x8a4a22, hocico: 0xa8642f, orejas: 'caidas', collar: 0xffd23a, k: 1.1 }),        // 1 salchicha
  perro({ s: 1.15, color: 0xfaf7f2, manchas: 0x2a2a33, orejas: 'caidas', collar: 0xe63946, k: 2.2 }),                               // 2 manchado
  perro({ s: 0.75, color: 0xf4f1ea, orejas: 'paradas', cola: 'corta', mono: 0x3fa7d6, collar: 0x3fa7d6, k: 3.7 }),                  // 3 chiquito con moño
  perro({ s: 1.4, color: 0x34343e, hocico: 0x6b5a4a, orejas: 'paradas', collar: 0xffd23a, k: 4.4 }),                                // 4 negro
  perro({ s: 1.0, color: 0xf1e2c8, manchas: 0xa8642f, orejas: 'caidas', collar: 0x6fc35a, k: 5.9 }),                                // 5 manchas marrones
];
PERROS.forEach(p => E.prop(p.g));
const can1 = perro({ s: 1.12, caniche: true, color: 0xfbe6ef, orejas: 'pompon', mono: 0xff5a7a, collar: 0xff5a7a, k: 0.9 }); E.prop(can1.g);   // el caniche campeón
const CORREA_C = [0x3fa7d6, 0xffd23a, 0xe63946, 0x3fa7d6, 0xffd23a, 0x6fc35a];
const correas = PERROS.map((p, i) => { const c = correaDe(CORREA_C[i]); E.prop(c.grupo); return c; });
const corCan = correaDe(0xff5a7a, { rad: 0.008 }); E.prop(corCan.grupo);
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
const palAlc = paloma({ s: 1.2, color: 0xb9a7d6, cuello: 0xffc145, bufanda: 0xb96bff, k: 1.7 }); E.prop(palAlc.g);
const palSen = paloma({ s: 1.3, color: 0xf6f4f8, cuello: 0xffb3c9, bufanda: 0xff5a7a, k: 2.9 }); E.prop(palSen.g);
const GRISES = [0x9aa3b5, 0x8e98ad, 0xb4bccb, 0x7d8799, 0xa7a0b8, 0xc2c7d2, 0x8f9aa0];
const pals = Array.from({ length: 16 }, (_, i) => { const q = paloma({ s: 1.1, color: GRISES[i % 7], cuello: [0x6fc3a8, 0x9d7fd6, 0x5fb0c6][i % 3], k: i * 1.37 }); E.prop(q.g); return q; });
const H = nubes(scene, 90, 0xffffff);
// textos del mundo
const nombre = E.prop(textoMundo('TITO', { color: '#ffd23a', alto: 0.22 }));
const preg = E.prop(G()); const pregP = [0, 1, 2, 3].map(() => { const m = textoMundo('?', { color: '#ffffff', alto: 0.2 }); preg.add(m); return m; });
// escarapela del 1.er puesto (la señora la ofrece a nadie)
const escar = E.prop(G()); { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 20), toy(0x3f6fb5)); a.rotation.x = PI / 2; escar.add(a);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16), toy(0xffc145)); b.rotation.x = PI / 2; escar.add(b);
  for (const s of [-1, 1]) escar.add(rbox(0.06, 0.18, 0.01, 0x3f6fb5, { x: s * 0.04, y: -0.15, rz: s * 0.25 })); }
// sobres para las palomas del cartero
const sobres = E.prop(G()); const sobresP = [0, 1, 2].map(() => { const m = G(); m.add(rbox(0.16, 0.11, 0.008, 0xffffff, { r: 0.003 })); m.add(rbox(0.05, 0.04, 0.01, 0xe63946, { x: 0.04, y: 0.02, z: 0.002, shadow: false })); sobres.add(m); return m; });
const bolsaC = G(); { const D = cart.dims; bolsaC.position.set(D.torW * 0.42, D.tor * 0.2, 0.02); bolsaC.add(rbox(0.1, 0.26, 0.3, 0x8a5a3a, { r: 0.03 })); bolsaC.add(rbox(0.11, 0.08, 0.31, 0x6b4f3a, { y: 0.1, r: 0.02 })); cart.parts.torso.add(bolsaC); }
// hojas que vuelan con el viento (el sombrero)
const hojas = E.prop(G()); const hojasP = Array.from({ length: 8 }, (_, i) => { const m = rbox(0.09, 0.06, 0.01, [0x6fc35a, 0xffc145, 0xe8744f][i % 3], { r: 0.01 }); hojas.add(m); return m; });

// ------------------------------------------------ ayudantes ------------------------------------------------
/** v4: la cabeza es más alta; en los planos cercanos (cámara a menos de 1,9 m de lo que mira) se abre un poco el fov para no cortarla. */
const abrir = c => { const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]); return d < 1.9 && c.fov ? { ...c, fov: c.fov * (1 + 0.14 * clamp((1.9 - d) / 0.6, 0.4, 1)) } : c; };
const plano = d => { if (Array.isArray(d.cam)) d.cam = d.cam.map(c => (c && c.pos && c.look ? abrir(c) : c)); const on = d.on; d.on = (t, u, kk, dd) => { if (on) on.call(d, t, u, kk, dd); H.update(t); tar.update(t); }; return E.plano(d); };
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
/** Vuelo de una paloma de A a B entre t0 y t1 (arco hacia arriba); antes queda en A (o sigue `antes`), después en B. Devuelve u. */
function vuelo(q, t, t0, t1, A, B, { alto = 0.5, aterriza = true, k = 0 } = {}) {
  const u = clamp((t - t0) / (t1 - t0), 0, 1), e = EASE.inOut(u);
  q.g.position.set(lerp(A[0], B[0], e), lerp(A[1], B[1], e) + alto * sin(PI * e), lerp(A[2], B[2], e));
  q.g.rotation.set(0, Math.atan2(B[0] - A[0], B[2] - A[2]), 0);
  if (u <= 0 || u >= 1) q.anim(t, {});
  else q.anim(t, { vuela: 1, aleteo: aterriza && u > 0.8 ? 5 : 8.5, abre: aterriza && u > 0.85 ? 1.25 - 1.2 * (u - 0.85) / 0.15 : null });
  return u;
}
/** Paseador con perro: c camina en dirección yaw recorriendo `dist`; el perro va adelante y al costado. */
function pasea(c, p, x, z, yaw, dist, t, { lado = 0.5, adelante = 0.55, kk = 0, cara = 'feliz', vel = 1 } = {}) {
  const fx = sin(yaw), fz = cos(yaw), lx = cos(yaw), lz = -sin(yaw);
  put(c, x + fx * dist, z + fz * dist, yaw); c.setFace(cara);
  c.pose({ ...ANIM.step(c, dist, { swing: 0.42 }), armL: [-0.55, 0, 0.12], head: [0.12, 0.25 * sin(t * 0.7 + kk), 0] });
  const px = x + fx * (dist + adelante) - lx * lado, pz = z + fz * (dist + adelante) - lz * lado;
  p.g.position.set(px, 0, pz); p.g.rotation.y = yaw; p.anim(t, { walk: dist / p.stride(0.5), wag: 0.8 });
}
const tensa = (co, c, p, sag = 0.1) => co.tensar(c.hand('L', _a).clone(), p.collar(_b).clone(), sag);
/** Tres mini-planos para un "huss huss huss". on(t, j, u, kk) / post(t, j). */
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
  const Gs = husses(i), ini = [Gs[0] - 0.2, Gs[1] - 0.09, Gs[2] - 0.05];  // huss fijo (0,59 s): mini-planos de 6 cuadros o más
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.35); });
  cams.forEach((cam, j) => plano({ ...base, ...(base.porGolpe ? base.porGolpe(j) : {}), t: ini[j], cam, golpes: [[Gs[j], amp]],
    on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  return { Gs, ini };
}
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
const BRAZO = [-1.25, 0, -0.5];                      // Lola con el antebrazo adelante (Tito parado en la punta)
const titoQuieto = (t, o = {}) => tito.anim(t, { mira: [0.1, 0], ...o });

// ================================================ PLANOS ================================================
// 0a · "En este pueblo todos tienen perro…"  (la calle: todos pasean perro)
const T_MENOS = E.palabra(0, 'menos', 'except') - 0.02;
const CAM0 = [[vec[0], PERROS[0], -1.0, 0.25, 0], [vec[1], PERROS[1], -2.6, -0.2, 1], [vec[2], PERROS[3], -4.1, 0.3, 2], [vec[3], PERROS[4], -5.6, -0.15, 3]];
plano({ t: 0, set: calleD, cast: CAM0.map(c => c[0]), ver: [...CAM0.map(c => c[1].g), ...CAM0.map(c => correas[PERROS.indexOf(c[1])].grupo)],
  on(t) { CAM0.forEach(([c, p, x0, z, i]) => pasea(c, p, x0, z, PI / 2 + 0.04 * sin(i * 2), (0.8 + 0.06 * i) * t, t, { kk: i, cara: i === 2 ? 'picara' : 'feliz', lado: -0.45 })); },
  post() { CAM0.forEach(([c, p]) => tensa(correas[PERROS.indexOf(p)], c, p, 0.1)); },
  cam: [{ pos: [1.1, 0.78, 2.7], look: [-2.4, 0.45, 0.1], fov: 40 }, { pos: [1.4, 0.74, 2.45], look: [-1.6, 0.45, 0.1], fov: 40 }] });
sfx(0.05, 'pop', 0.35); for (let n = 0; n < 5; n++) sfx(0.2 + n * 0.42, 'step', 0.3);

// 0b · "…menos yo."  (Lola sola en la plaza, sin perro; encoge los hombros y guiña)
const TR1 = Math.max(F[1].start, husses(1)[0] - 0.3);
plano({ t: T_MENOS, set: plz, cast: [lola], ver: [tar.group],
  on(t, u) { put(lola, LZ.x, LZ.z, 0.1); lola.setFace(u > 0.5 ? 'guino' : 'picara'); lola.pose({ ...lolaIdle(t), ...(u < 0.5 ? ANIM.shrug() : {}), head: [0.04, -0.06, 0.14 * sm(u, 0.3, 0.6)], hips: [0, 0, 0.06] }); },
  cam: [{ pos: [LZ.x + 0.3, 0.92, LZ.z + 2.0], look: [LZ.x, 0.78, LZ.z], fov: 32 }, { pos: [LZ.x + 0.22, 0.88, LZ.z + 1.6], look: [LZ.x, 0.8, LZ.z], fov: 32 }] });
sfx(T_MENOS, 'whoosh', 0.45);

// 1 · "Huss. Huss. Huss."  (llama con la mano en la boca; Tito llega volando; aterriza en su brazo)
{ const { Gs } = trioHuss(1, { set: plz, cast: [lola], ver: [tar.group, tito.g] }, [
    [{ pos: [LZ.x + 0.15, 0.75, LZ.z + 1.5], look: [LZ.x, 0.85, LZ.z], fov: 34 }, { pos: [LZ.x + 0.1, 0.72, LZ.z + 1.3], look: [LZ.x, 0.86, LZ.z], fov: 34 }],
    [{ pos: [LZ.x - 0.6, 1.0, LZ.z + 1.6], look: [LZ.x + 1.3, 1.75, LZ.z - 2.8], fov: 40 }, { pos: [LZ.x - 0.58, 0.98, LZ.z + 1.55], look: [LZ.x + 0.9, 1.6, LZ.z - 1.8], fov: 40 }],
    [{ pos: [LZ.x - 0.45, 0.95, LZ.z + 2.0], look: [LZ.x - 0.25, 0.8, LZ.z], fov: 38 }, { pos: [LZ.x - 0.4, 0.92, LZ.z + 1.7], look: [LZ.x - 0.25, 0.82, LZ.z], fov: 38 }],
  ], (t, j, u) => { put(lola, LZ.x, LZ.z, 0.1);
      if (j < 2) { lola.setFace('picara'); lola.pose(poseLlamar(t, 1)); } else { lola.setFace(u > 0.15 ? 'risa' : 'feliz'); lola.pose({ ...lolaIdle(t), armR: BRAZO, head: [0.15, -0.35, 0.05] }); } },
  (t, j) => { const A = [LZ.x + 2.2, 2.6, LZ.z - 5.0];
      if (j === 0) { tito.g.position.set(...A); tito.anim(t, { vuela: 1 }); tito.g.visible = false; return; }
      tito.g.visible = true;
      if (j === 1) { const B = [LZ.x - 0.2, 1.2, LZ.z + 0.4]; vuelo(tito, t, Gs[1] - 0.45, Gs[2] + 0.1, A, B, { alto: 0.3, aterriza: false }); }
      else { lola.hand('R', _a); const B = [_a.x, _a.y + lola.dims.armW * 0.5, _a.z]; const u = vuelo(tito, t, Gs[2] - 0.12, Gs[2] + 0.14, [B[0] + 0.5, B[1] + 0.5, B[2] - 0.6], B, { alto: 0.05 });
        if (u >= 1) { posar(tito, lola, 'manoR', { giro: -0.5 }); titoQuieto(t); } } }); }

// 2 · "Yo tengo una paloma. Se llama Tito."  (Tito en su brazo, cabecea; aparece el nombre)
const T_TITO = E.palabra(2, 'tito');
plano({ t: F[2].start, set: plz, cast: [lola], ver: [tar.group, tito.g, nombre],
  on(t, u) { put(lola, LZ.x, LZ.z, 0.25); lola.setFace(t > T_TITO ? 'picara' : 'feliz'); lola.pose({ ...lolaIdle(t), armR: BRAZO, head: [0.12, t > T_TITO ? 0 : -0.4, 0.05] }); },
  post(t) { posar(tito, lola, 'manoR', { giro: -0.4 }); titoQuieto(t, { mira: [0, 0.4] }); const q = lin(t, T_TITO - 0.05, T_TITO + 0.15);
    nombre.visible = q > 0; nombre.position.copy(tito.g.position).add(V(0.12, 0.45 + 0.03 * sin(t * 5), 0.2)); nombre.scale.setScalar(Math.max(0.001, EASE.back(q))); nombre.quaternion.copy(camera.quaternion); },
  cam: [{ pos: [LZ.x - 0.75, 1.0, LZ.z + 1.6], look: [LZ.x - 0.15, 0.95, LZ.z + 0.1], fov: 40 }, { pos: [LZ.x - 0.6, 0.97, LZ.z + 1.5], look: [LZ.x - 0.15, 0.97, LZ.z + 0.1], fov: 40 }] });
sfx(F[2].start, 'whoosh', 0.3); sfx(T_TITO, 'pop', 0.5);

// 3 · "Le hago así, y viene volando."  (Tito en la fuente; ella lo llama y vuela hasta su brazo)
const T_ASI = E.palabra(3, 'así', 'asi', 'like'), FU = [-3.92, 0.55, -1.11];
plano({ t: F[3].start, set: plz, cast: [lola], ver: [tar.group, tito.g],
  on(t) { put(lola, LZ.x, LZ.z, 0.45); const ll = sm(t, T_ASI - 0.15, T_ASI + 0.1) * (1 - sm(t, T_ASI + 0.55, T_ASI + 0.8));
    lola.setFace(ll > 0.3 ? 'picara' : 'feliz'); lola.pose(ll > 0.02 ? ANIM.mix(lolaIdle(t), poseLlamar(t, 1), ll) : { ...lolaIdle(t), armR: BRAZO, head: [0.1, 0.3, 0] });
    if (t > T_ASI + 0.6) lola.pose({ ...lolaIdle(t), armR: BRAZO, head: [0.05, -0.2, 0] }); },
  post(t) { lola.hand('R', _a); const B = [_a.x, _a.y + lola.dims.armW * 0.5, _a.z]; const u = vuelo(tito, t, T_ASI + 0.25, F[4].start - 0.12, FU, B, { alto: 0.9 }); if (u >= 1) { posar(tito, lola, 'manoR', { giro: -0.5 }); titoQuieto(t); } },
  cam: [{ pos: [LZ.x + 0.55, 1.15, LZ.z + 3.1], look: [LZ.x + 0.1, 0.8, LZ.z - 1.5], fov: 42 }, { pos: [LZ.x + 0.5, 1.1, LZ.z + 2.7], look: [LZ.x + 0.05, 0.82, LZ.z - 1.2], fov: 42 }] });
sfx(T_ASI, 'pop', 0.4); sfx(T_ASI + 0.3, 'puff', 0.4); sfx(T_ASI + 0.6, 'puff', 0.3); sfx(F[4].start - 0.12, 'tap', 0.4);

// 4 · "A la mañana, todos pasean perros."  (la vereda entera: paseadores de frente, en diagonal)
const PAS = [[vec[4], PERROS[2], 1.6, 0.0], [vec[5], PERROS[5], -0.2, 0.55], [vec[6], PERROS[0], -2.0, -0.1], [vec[0], PERROS[1], -3.9, 0.45], [vec[2], PERROS[3], -5.7, 0.0]];
plano({ t: F[4].start, set: calleD, cast: PAS.map(p => p[0]), ver: [...PAS.map(p => p[1].g), ...PAS.map(p => correas[PERROS.indexOf(p[1])].grupo)],
  on(t) { PAS.forEach(([c, p, x0, z], i) => pasea(c, p, x0, z, PI / 2, (0.85 + 0.05 * i) * (t - F[4].start) + 0.4 * i, t, { kk: i * 1.7, cara: ['feliz', 'picara', 'feliz', 'neutral', 'feliz'][i], lado: -0.42 })); },
  post() { PAS.forEach(([c, p]) => tensa(correas[PERROS.indexOf(p)], c, p, 0.1)); },
  cam: [{ pos: [4.9, 2.4, 3.6], look: [-1.5, 0.45, 0.1], fov: 42 }, { pos: [4.5, 2.1, 3.3], look: [-1.2, 0.45, 0.1], fov: 42 }] });
sfx(F[4].start, 'whoosh', 0.35); for (let n = 0; n < 4; n++) sfx(F[4].start + 0.2 + n * 0.45, 'step', 0.3);

// 5 · "Grandes, chiquitos, con correa y moño."  (a la altura de los perros: el grandote, el salchicha, el del moño)
const FIL5 = [[PERROS[0], -0.45, -0.35, vec[6]], [PERROS[1], 0.1, 0.25, vec[0]], [PERROS[3], 0.45, 0.65, vec[2]]];
plano({ t: F[5].start, set: calleD, cast: [], ver: [...FIL5.map(f => f[0].g), ...FIL5.map(f => correas[PERROS.indexOf(f[0])].grupo)],
  on(t, u) { FIL5.forEach(([p, x, z, c], i) => { p.g.position.set(x, 0, z + 0.25); p.g.rotation.y = 0.15 * (1 - i); p.anim(t, { sit: i === 1 ? 0 : 1, wag: 1, mira: [0.15, 0], tilt: 0.25 * sin(t * 2 + i) });
  }); },
  post(t) { FIL5.forEach(([p, x, z], i) => correas[PERROS.indexOf(p)].tensar(V(x - 0.25 + 0.02 * sin(t * 1.3 + i), 2.2, z - 0.9), p.collar(_b).clone(), 0.04)); },
  cam: [{ pos: [0.45, 0.5, 2.7], look: [0.0, 0.42, 0.2], fov: 40 }, { pos: [0.3, 0.46, 2.35], look: [0.0, 0.4, 0.2], fov: 40 }] });
sfx(F[5].start, 'whoosh', 0.3); sfx(E.palabra(5, 'chiqu', 'tiny'), 'pop', 0.35); sfx(E.palabra(5, 'moño', 'bows'), 'pop', 0.45);

// 6 · "La señora del concurso canino manda acá."  (en la tarima, su caniche en el podio; contrapicado)
const SENP = { x: SEN.x, z: SEN.z }, CANP = { x: POD.x, y: POD.y, z: POD.z };
const senTarima = (t, extra = {}) => { put(sen, SENP.x, SENP.z, -0.25, 0.32); sen.pose({ ...ANIM.idle(t, 2), ...extra }); };
const canPodio = (t, o = {}) => { can1.g.position.set(CANP.x, CANP.y, CANP.z + 0.05); can1.g.rotation.y = 0.15; can1.anim(t, { sit: 1, wag: 0.3, mira: [0.35, 0], ...o }); };
plano({ t: F[6].start, set: plz, cast: [sen], ver: [tar.group, can1.g],
  on(t) { senTarima(t, { ...ANIM.hipHands(t), head: [-0.18, 0.1 * sin(t * 0.8), 0.05] }); sen.setFace('picara'); canPodio(t); },
  cam: [{ pos: [FRE.x + 1.45, 0.4, FRE.z + 1.5], look: [SENP.x - 0.45, 1.3, SENP.z], fov: 44 }, { pos: [FRE.x + 1.3, 0.45, FRE.z + 1.2], look: [SENP.x - 0.45, 1.35, SENP.z], fov: 44 }] });
sfx(F[6].start, 'whoosh', 0.4); sfx(F[6].start + 0.15, 'riser', 0.3);

// 7 · "Su caniche ganó once copas."  (el caniche orgulloso, y atrás las once copas)
plano({ t: F[7].start, set: plz, cast: [], ver: [tar.group, can1.g],
  on(t) { canPodio(t, { mira: [0.5, 0.2 * sin(t * 1.3)] }); },
  cam: (t, u, kk) => ({ pos: [CANP.x + lerp(-1.0, 0.25, kk), CANP.y + 0.45, CANP.z + 1.7 - 0.2 * kk], look: [CANP.x + lerp(-1.0, 0.05, sm(kk, 0, 0.8)), CANP.y + 0.5, CANP.z - 0.6], fov: 40 }) });
sfx(F[7].start, 'whoosh', 0.3); for (let n = 0; n < 4; n++) sfx(F[7].start + 0.25 + n * 0.25, 'clang', 0.25);

// 8 · "Un día, Tito aterrizó en su caniche."  (Tito baja y se para arriba del pompón; el caniche bizquea hacia arriba)
const T_ATE = E.palabra(8, 'aterr', 'landed') + 0.2;
plano({ t: F[8].start, set: plz, cast: [sen], ver: [tar.group, can1.g, tito.g],
  on(t) { const s = t - T_ATE; senTarima(t, s < 0 ? { ...ANIM.hipHands(t) } : { armL: [-0.4, 0, 0.6], armR: [-0.4, 0, -0.6], head: [-0.05, -0.3, 0] }); sen.setFace(s < 0.1 ? 'picara' : 'sorprendida');
    canPodio(t, { mira: s < 0 ? [0.35, 0] : [0.9, 0], wag: s < 0 ? 0.3 : 0 }); },
  post(t) { can1.cabeza(_a); const B = [_a.x, _a.y, _a.z]; const u = vuelo(tito, t, T_ATE - 0.75, T_ATE, [B[0] + 1.6, B[1] + 1.5, B[2] + 1.6], B, { alto: 0.2 }); if (u >= 1) { tito.g.rotation.y = 0.6; titoQuieto(t, { mira: [-0.2, 0] }); } },
  cam: [{ pos: [CANP.x - 0.9, CANP.y + 0.6, CANP.z + 2.2], look: [CANP.x + 0.15, CANP.y + 0.6, CANP.z], fov: 42 }, { pos: [CANP.x - 0.78, CANP.y + 0.58, CANP.z + 1.9], look: [CANP.x + 0.15, CANP.y + 0.62, CANP.z], fov: 42 }], golpes: [[T_ATE, 0.025]] });
sfx(T_ATE - 0.6, 'puff', 0.35); sfx(T_ATE, 'tap', 0.5); sfx(T_ATE + 0.05, 'pop', 0.4);
const titoEnCan = t => { can1.cabeza(_a); tito.g.position.copy(_a); tito.g.rotation.y = 0.6; titoQuieto(t, { mira: [-0.2, 0] }); };

// 9 · "Me gritó que eso no es una mascota."  (a los gritos, señalando a Lola; Lola de espaldas en primer plano)
plano({ t: F[9].start, set: plz, cast: [sen, lola], ver: [tar.group, can1.g, tito.g],
  on(t) { senTarima(t, { armR: [-1.6 + 0.12 * sin(t * 16), 0, 0.15], armL: [0.3, 0, 0.5], head: [0.05, 0.1, 0.06 * sin(t * 9)], hablar: 1, torso: [0.05 * sin(t * 16), 0, 0], y: 0.32 + 0.02 * Math.abs(sin(t * 8)) });
    sen.root.rotation.y = hacia(SENP, LZ); sen.setFace('grito'); canPodio(t, { mira: [0.9, 0] });
    put(lola, LZ.x + 0.6, FRE.z + 2.2, PI + 0.25); lola.setFace('aburrida'); lola.pose({ ...lolaIdle(t), head: [-0.25, 0, 0] }); },
  post(t) { titoEnCan(t); },
  cam: [{ pos: [LZ.x + 1.1, 1.0, FRE.z + 3.3], look: [SENP.x - 0.3, 1.25, SENP.z], fov: 32 }, { pos: [LZ.x + 1.0, 1.0, FRE.z + 3.0], look: [SENP.x - 0.3, 1.3, SENP.z], fov: 30 }] });
sfx(F[9].start, 'boom', 0.3); sfx(F[9].start + 0.3, 'pop', 0.3);

// 10 · "Así que lo llamé más fuerte."  (de frente: se enoja, toma aire)
plano({ t: F[10].start, set: plz, cast: [lola], ver: [tar.group],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0.1); lola.setFace('enojada'); const a = sm(kk, 0.35, 1);
    lola.pose({ ...lolaIdle(t), head: [0.05 - 0.15 * a, 0, 0], torso: [-0.12 * a, 0, 0], lean: -0.06 * a, squash: 1 + 0.04 * a, armL: [0.3 * a, 0, 0.3 * a], armR: [0.3 * a, 0, -0.3 * a] }); },
  cam: [{ pos: [LZ.x + 0.15, 0.85, LZ.z + 1.9], look: [LZ.x, 0.88, LZ.z], fov: 34 }, { pos: [LZ.x + 0.12, 0.83, LZ.z + 1.35], look: [LZ.x, 0.9, LZ.z], fov: 34 }] });
sfx(F[10].start + 0.1, 'riser', 0.45);

// 11 · "Huss. Huss. Huss."  (más fuerte: grita; Tito despega del caniche; aterriza en su brazo con la señora atrás)
{ const { Gs } = trioHuss(11, { set: plz, porGolpe: j => ({ cast: j === 1 ? [sen] : [lola, sen], ver: [tar.group, can1.g, tito.g] }) }, [
    [{ pos: [LZ.x + 0.3, 0.45, LZ.z + 1.45], look: [LZ.x, 0.92, LZ.z], fov: 40 }, { pos: [LZ.x + 0.25, 0.47, LZ.z + 1.25], look: [LZ.x, 0.93, LZ.z], fov: 40 }],
    [{ pos: [CANP.x + 0.9, CANP.y + 0.5, CANP.z + 1.6], look: [CANP.x + 0.2, CANP.y + 0.6, CANP.z], fov: 42 }, { pos: [CANP.x + 0.8, CANP.y + 0.55, CANP.z + 1.4], look: [CANP.x + 0.2, CANP.y + 0.7, CANP.z], fov: 42 }],
    [{ pos: [LZ.x + 0.55, 1.0, LZ.z + 2.3], look: [LZ.x - 0.1, 0.95, LZ.z - 4], fov: 40 }, { pos: [LZ.x + 0.5, 0.97, LZ.z + 2.0], look: [LZ.x - 0.1, 0.95, LZ.z - 4], fov: 40 }],
  ], (t, j, u) => { put(lola, LZ.x, LZ.z, 0.1);
      if (j < 2) { lola.setFace('grito'); lola.pose(poseLlamar(t, 1.15)); } else { lola.setFace('risa'); lola.pose({ ...lolaIdle(t), armR: BRAZO, head: [0.1, -0.3, 0] }); }
      senTarima(t, { armL: [-0.5, 0, 1.0], armR: [-0.5, 0, -1.0], head: [-0.2, 0.1 * sin(t * 11), 0], lean: -0.15 }); sen.setFace('sorprendida');
      canPodio(t, { mira: [0.9, 0], tilt: j > 0 ? 0.2 * sin(t * 12) : 0 }); },
  (t, j) => { if (j === 0) { titoEnCan(t); return; }
      can1.cabeza(_a); const A = [_a.x, _a.y, _a.z];
      if (j === 1) { const u = vuelo(tito, t, Gs[1] - 0.02, Gs[1] + 0.9, A, [A[0] + 0.6, A[1] + 1.6, A[2] + 2.2], { alto: 0.1, aterriza: false }); if (u <= 0) titoEnCan(t); }
      else { lola.hand('R', _b); const B = [_b.x, _b.y + lola.dims.armW * 0.5, _b.z]; const u = vuelo(tito, t, Gs[2] - 0.25, Gs[2] + 0.12, [B[0] + 0.3, B[1] + 0.9, B[2] - 1.0], B, { alto: 0.05 }); if (u >= 1) { posar(tito, lola, 'manoR', { giro: -0.4 }); titoQuieto(t); } } },
  { amp: 0.05, vol: 0.7 });
  H.puf(Gs[1], [CANP.x, CANP.y + 0.55, CANP.z + 0.05], { n: 7, r: 0.25, size: 0.06, sube: 0.15, dur: 0.6 });
  for (const g of Gs) sfx(g, 'boom', 0.2); }

// 12 · "A la alcaldesa se le voló el sombrero."  (camina por la plaza; una ráfaga le saca el sombrero)
const AZ = { x: -1.6, z: 0.4 }, T_VOLO = E.palabra(12, 'vol', 'blew') + 0.05;
const AZ2 = { x: AZ.x, z: AZ.z + 0.5 * (T_VOLO - F[12].start) };
const vientoHojas = (t, t0, cx, cz) => hojasP.forEach((m, i) => { const s = t - t0 + 0.4 + i * 0.05; m.visible = s > 0; m.position.set(cx - 2 + 3.2 * s + 0.2 * sin(i * 3), 0.3 + 0.25 * i * s + 0.15 * sin(t * 6 + i), cz + 0.4 * sin(i * 2.1) + 0.3 * s); m.rotation.set(t * 7 + i, t * 5, i); });
plano({ t: F[12].start, set: plz, cast: [alc], ver: [tar.group, sombVuela, hojas],
  entrar() { sombPuesto.visible = true; },
  on(t, u) { const s = t - T_VOLO, z = AZ.z + 0.5 * Math.min(u, T_VOLO - F[12].start); put(alc, AZ.x, z, 0.12); alc.setFace(s < 0 ? 'feliz' : 'sorprendida');
    alc.pose(s < 0 ? { ...ANIM.step(alc, z - AZ.z, { swing: 0.4 }) } : { ...ANIM.idle(t), armL: [-2.6 * sm(s, 0, 0.25), 0, 0.3], armR: [-2.6 * sm(s, 0, 0.25), 0, -0.3], head: [-0.3 * sm(s, 0, 0.3), 0, 0], y: 0.02 * bell(s, 0, 0.3) });
    vientoHojas(t, T_VOLO, AZ.x, AZ.z); },
  post(t) { const s = t - T_VOLO; sombPuesto.visible = s < 0;  sombVuela.visible = s >= 0;
    if (s >= 0) { alc.parts.head.localToWorld(_a.set(0, alc.dims.hH * 0.945, 0)); sombVuela.position.set(_a.x + 1.6 * s, _a.y + 1.3 * s - 0.3 * s * s, _a.z - 0.5 * s); sombVuela.rotation.set(2.5 * s, 4 * s, 1.8 * s); } },
  cam: [{ pos: [AZ.x + 0.7, 0.85, AZ.z + 2.6], look: [AZ.x + 0.15, 1.3, AZ.z], fov: 40 }, { pos: [AZ.x + 0.6, 0.85, AZ.z + 2.3], look: [AZ.x + 0.12, 1.35, AZ.z], fov: 40 }], golpes: [[T_VOLO, 0.02]] });
sfx(T_VOLO - 0.15, 'whoosh', 0.6); sfx(T_VOLO, 'pop', 0.4);

// 13 · "Tito se lo trajo de vuelta."  (Tito vuela con el sombrero colgando del pico y se lo pone)
plano({ t: F[13].start, set: plz, cast: [alc], ver: [tar.group, tito.g, sombVuela],
  entrar() { sombPuesto.visible = false; },
  on(t, u) { put(alc, AZ.x, AZ.z + 0.5 * (T_VOLO - F[12].start), 0.12); alc.setFace('sorprendida'); alc.pose({ ...ANIM.idle(t), armL: [-0.4, 0, 0.6], armR: [-0.4, 0, -0.6], head: [-0.35, 0, 0] }); },
  post(t, u, kk, d) { alc.parts.head.localToWorld(_a.set(0, alc.dims.hH * 0.945, 0)); const B = [_a.x, _a.y + 0.12, _a.z]; const t1 = F[13].start + d * 0.7;
    const q = vuelo(tito, t, F[13].start - 0.3, t1, [B[0] + 1.4, B[1] + 0.7, B[2] + 1.8], B, { alto: 0.15 });
    if (q < 1) { sombVuela.visible = true; sombPuesto.visible = false; sombVuela.position.copy(tito.g.position).add(V(0, -0.2, 0.05)); sombVuela.rotation.set(0.25 * sin(t * 9), tito.g.rotation.y, 0.2 * sin(t * 7)); }
    else { sombVuela.visible = false; sombPuesto.visible = true; tito.g.position.set(_a.x, _a.y + sombPuesto.userData.alto, _a.z); tito.g.rotation.y = alc.root.rotation.y; titoQuieto(t); } },
  cam: [{ pos: [AZ.x - 0.3, 1.3, AZ.z + 1.3], look: [AZ.x + 0.8, 1.7, AZ.z + 2.6], fov: 44 }, { pos: [AZ.x - 0.45, 1.25, AZ2.z + 1.7], look: [AZ2.x, 1.4, AZ2.z], fov: 44, ease: true }] });
sfx(F[13].start, 'puff', 0.4); sfx(F[13].start + 0.3, 'puff', 0.35); sfx(F[13].start + (F[14].start - F[13].start) * 0.7, 'pop', 0.5);

// 14 · "Y ella se quedó mirándolo."  (Tito en su mano; ella lo mira con la boca abierta; Lola atrás, pícara)
plano({ t: F[14].start, set: plz, cast: [alc, lola], ver: [tar.group, tito.g],
  entrar() { sombPuesto.visible = true; },
  on(t) { put(alc, AZ2.x, AZ2.z, 0.12); alc.setFace('sorprendida'); alc.pose({ ...ANIM.idle(t), armR: [-1.0, 0, -0.45], head: [0.2, -0.45, 0.04 * sin(t * 3)], mouth: 'o' });
    put(lola, AZ2.x + 1.3, AZ2.z - 1.5, 0.3); lola.setFace('picara'); lola.pose({ ...lolaIdle(t), ...ANIM.hipHands(t) }); },
  post(t) { posar(tito, alc, 'manoR', { giro: PI - 0.3 }); titoQuieto(t, { mira: [-0.15, 0.3 * sin(t * 2)] }); },
  cam: [{ pos: [AZ2.x - 0.55, 1.3, AZ2.z + 1.7], look: [AZ2.x + 0.2, 1.0, AZ2.z - 0.3], fov: 42 }, { pos: [AZ2.x - 0.5, 1.28, AZ2.z + 1.5], look: [AZ2.x + 0.2, 1.02, AZ2.z - 0.3], fov: 42 }] });
sfx(F[14].start + 0.2, 'riser', 0.3);

// 15 · "Al otro día, se compró una paloma."  (pasa orgullosa con su paloma violeta en el hombro; Lola la mira de reojo)
plano({ t: F[15].start, set: plz, cast: [alc, lola], ver: [tar.group, palAlc.g, tito.g],
  entrar() { sombPuesto.visible = true; },
  on(t, u) { const w = ANIM.walkStop(alc, t, F[15].start - 0.45, 1.1, { vel: 1.2, swing: 0.45, freno: 0.35 }); put(alc, LZ.x + 0.55, LZ.z - 2.3 + w.dist, 0.25 * sm(u, 0.35, 0.7)); alc.setFace('feliz');
    alc.pose(w.done ? { ...ANIM.idle(t), ...ANIM.brake(t, F[15].start - 0.45 + w.T), head: [-0.15, 0, -0.08], torso: [-0.08, 0, 0] } : { ...w.pose, head: [-0.15, 0, 0], torso: [-0.08, 0, 0] });
    put(lola, LZ.x - 0.3, LZ.z + 0.3, 0.2); lola.setFace(u > 0.55 ? 'picara' : 'sorprendida'); lola.pose({ ...lolaIdle(t), armR: BRAZO, head: [0, 0.6 * sm(u, 0.1, 0.5), 0.06] }); },
  post(t) { posar(palAlc, alc, 'hombroL'); palAlc.anim(t, { mira: [-0.1, 0] }); posar(tito, lola, 'manoR', { giro: 0.4 }); titoQuieto(t, { mira: [0, 0.6] }); },
  cam: [{ pos: [LZ.x + 0.25, 1.05, LZ.z + 2.9], look: [LZ.x + 0.2, 0.95, LZ.z - 0.8], fov: 42 }, { pos: [LZ.x + 0.22, 1.02, LZ.z + 2.6], look: [LZ.x + 0.2, 0.97, LZ.z - 0.8], fov: 42 }] });
sfx(F[15].start, 'whoosh', 0.35); sfx(F[15].start + 0.5, 'pop', 0.45);

// 16 · "Esa tarde, la plaza se llenó de alas."  (la plaza desde arriba: una bandada da vueltas; vecinos con los brazos arriba)
const VOLA = pals.slice(0, 14);
const bandada = (t, cx, cz, R = 3, y0 = 2.2) => VOLA.forEach((q, i) => { const a = t * (0.9 + 0.1 * (i % 3)) + i * 0.45, r = R * (0.6 + 0.4 * ((i * 7) % 5) / 4);
  q.g.visible = true; q.g.position.set(cx + r * cos(a), y0 + 0.6 * sin(a * 1.3 + i) + 0.3 * (i % 4), cz + r * sin(a)); q.g.rotation.set(0, -a, 0.35); q.anim(t, { vuela: 1, aleteo: 7 + (i % 3) }); });
const PL16 = [[vec[1], -1.4, 0.3], [vec[3], -5.3, 0.9], [vec[5], -2.5, -1.6]];
plano({ t: F[16].start, set: plz, cast: [lola, ...PL16.map(p => p[0])], ver: [tar.group, tito.g, ...VOLA.map(q => q.g)],
  on(t) { put(lola, LZ.x, LZ.z, 0.3); lola.setFace('risa'); lola.pose({ ...ANIM.cheer(t) });
    PL16.forEach(([c, x, z], i) => { put(c, x, z, hacia({ x, z }, { x: -3, z: 9 }) * 0.6); c.setFace(i === 1 ? 'sorprendida' : 'risa'); c.pose(ANIM.cheer(t, i * 1.3)); }); bandada(t, -3.2, 0.2, 3.2, 2.6); },
  post(t) { posar(tito, lola, 'cabeza'); titoQuieto(t); },
  cam: [{ pos: [-1.2, 3.4, 8.4], look: [-3.3, 1.3, -0.5], fov: 46 }, { pos: [-1.5, 3.0, 7.5], look: [-3.3, 1.35, -0.5], fov: 46 }] });
sfx(F[16].start, 'whoosh', 0.45); for (let n = 0; n < 6; n++) sfx(F[16].start + 0.1 + n * 0.25, 'puff', 0.28);

// 17 · "Huss. Huss. Huss."  (tres vecinos llaman a su paloma; cada una aterriza en un brazo)
{ const quien = [[vec[1], pals[14], -1.4, 0.3], [vec[3], pals[15], -5.3, 0.9], [vec[5], pals[0], -2.5, -1.6]];
  const { Gs } = trioHuss(17, { set: plz, porGolpe: j => ({ cast: [quien[j][0]], ver: [tar.group, quien[j][1].g] }) },
    quien.map(([c, , x, z], j) => { const yaw = 0.3 * (j - 1), Hc = c.dims.leg + c.dims.tor + c.dims.hH; return [{ pos: [x + sin(yaw) * 1.9 + 0.5, Hc * 0.82, z + cos(yaw) * 1.9], look: [x + 0.1, Hc * 0.72, z], fov: 40 }, { pos: [x + sin(yaw) * 1.7 + 0.45, Hc * 0.8, z + cos(yaw) * 1.7], look: [x + 0.1, Hc * 0.72, z], fov: 40 }]; }),
    (t, j) => { const [c, , x, z] = quien[j]; put(c, x, z, 0.3 * (j - 1)); c.setFace('picara'); c.pose({ ...poseLlamar(t, 1, { k: j, mano: 'L' }), armR: [-1.45, 0, 0.1] }); },
    (t, j) => { const [c, q] = quien[j]; c.hand('R', _a); const B = [_a.x, _a.y + c.dims.armW * 0.5, _a.z]; const u = vuelo(q, t, Gs[j] - 0.3, Gs[j] + 0.08, [B[0] - 0.9, B[1] + 0.7, B[2] - 0.8], B, { alto: 0.1 }); if (u >= 1) { posar(q, c, 'manoR', { giro: -0.4 }); q.anim(t, {}); } },
    { amp: 0.04, vol: 0.6 }); }

// 18 · "Los perros no entendían nada."  (sentados en fila, mirando para arriba, con la cabeza ladeada)
const FIL18 = [PERROS[0], PERROS[2], PERROS[3], PERROS[5]];
plano({ t: F[18].start, set: plz, cast: [], ver: [tar.group, preg, ...FIL18.map(p => p.g), ...pals.slice(0, 6).map(q => q.g)],
  on(t, u) { FIL18.forEach((p, i) => { p.g.position.set(-3.75 + 0.28 * i + 0.25 * (i % 2), 0, -0.3 + 0.62 * i); p.g.rotation.y = 0.35; p.anim(t, { sit: 1, wag: 0, mira: [0.4, 0.15 * sin(t + i)], tilt: 0.35 * sin(t * 1.6 + i * 1.9) });
    const m = pregP[i]; p.cabeza(_a); m.visible = sin(t * 2.4 + i * 1.7) > -0.3; m.position.set(_a.x, _a.y + 0.22 + 0.04 * sin(t * 4 + i), _a.z); m.quaternion.copy(camera.quaternion); });
    pals.slice(0, 6).forEach((q, i) => { const a = t * 1.1 + i; q.g.visible = true; q.g.position.set(-3.5 + 2.2 * cos(a), 2.0 + 0.3 * sin(a * 2), 0.2 + 1.2 * sin(a)); q.g.rotation.set(0, -a, 0.3); q.anim(t, { vuela: 1, aleteo: 8 }); }); },
  cam: [{ pos: [-2.2, 0.62, 3.7], look: [-3.4, 0.45, 0.6], fov: 42 }, { pos: [-2.3, 0.58, 3.35], look: [-3.4, 0.47, 0.6], fov: 42 }] });
sfx(F[18].start, 'whoosh', 0.3); sfx(F[18].start + 0.4, 'pop', 0.3); sfx(F[18].start + 0.8, 'pop', 0.3);

// 19 · "Para el viernes, todos tenían paloma."  (la plaza: cada vecino con su paloma; Lola adelante con Tito)
const PZ = [[vec[0], -5.4, 0.6, 'hombroL'], [vec[1], -1.6, 0.9, 'cabeza'], [abu, -4.8, -2.5, 'hombroR'], [vec[2], -1.7, -1.3, 'manoR'], [vec[3], -6.4, 2.6, 'cabeza'], [nen[0], -2.1, 3.4, 'hombroL'], [vec[6], -3.6, -0.6, 'hombroR']];
plano({ t: F[19].start, set: plz, cast: [lola, ...PZ.map(p => p[0])], ver: [tar.group, tito.g, ...pals.slice(0, 7).map(q => q.g)],
  on(t) { put(lola, LZ.x, LZ.z, 0.2); lola.setFace('feliz'); lola.pose({ ...lolaIdle(t), armR: BRAZO });
    PZ.forEach(([c, x, z, d], i) => { put(c, x, z, hacia({ x, z }, { x: -1, z: 9 }) * 0.5 + 0.3 * sin(i)); c.setFace(i % 2 ? 'feliz' : 'risa'); c.pose({ ...ANIM.idle(t, i * 1.9), ...(d === 'manoR' ? { armR: [-1.45, 0, 0.1] } : {}) }); }); },
  post(t) { posar(tito, lola, 'manoR', { giro: -0.4 }); titoQuieto(t); PZ.forEach(([c, , , d], i) => { posar(pals[i], c, d); pals[i].anim(t, { picotea: i === 3 ? 0.5 : 0 }); }); },
  cam: [{ pos: [-1.6, 2.6, 7.6], look: [-3.6, 0.8, -0.4], fov: 44 }, { pos: [-1.9, 2.3, 6.8], look: [-3.6, 0.85, -0.4], fov: 44 }] });
sfx(F[19].start, 'whoosh', 0.45); sfx(F[19].start + 0.1, 'riser', 0.25);

// 20 · "Mi abuela, en el bingo."  (la abuela con la paloma en la cabeza; la paloma picotea el cartón)
const ABU = { x: 1.55, z: 0.2 }, BV = bin.anchors.vecinos;
plano({ t: F[20].start, set: bin, cast: [abu, vec[4], vec[5]], ver: [pals[0].g, pals[1].g, pals[2].g],
  on(t) { put(abu, ABU.x, ABU.z, -0.35); abu.setFace('risa'); abu.pose({ ...ANIM.idle(t), armR: [-1.45, 0, 0.1], armL: [-0.9 + 0.3 * sin(t * 4), 0, 0.2], head: [0.05, 0, 0.1 * sin(t * 3)] });
    [[vec[4], BV[0]], [vec[5], BV[2]]].forEach(([c, a], i) => { put(c, a.x, a.z, hacia(a, ABU)); c.setFace('feliz'); c.pose({ ...ANIM.idle(t, i * 3), armR: [-1.45, 0, 0.1] }); }); },
  post(t) { posar(pals[0], abu, 'cabeza'); pals[0].anim(t, { mira: [-0.2, 0] }); posar(pals[1], abu, 'manoR', { giro: -0.6 }); pals[1].anim(t, { picotea: 1 }); posar(pals[2], vec[4], 'manoR'); pals[2].anim(t, {}); },
  cam: [{ pos: [ABU.x - 1.05, 1.0, ABU.z + 2.2], look: [ABU.x - 0.2, 0.85, ABU.z], fov: 42 }, { pos: [ABU.x - 0.9, 0.98, ABU.z + 1.95], look: [ABU.x - 0.2, 0.86, ABU.z], fov: 42 }] });
sfx(F[20].start, 'whoosh', 0.35); for (let n = 0; n < 3; n++) sfx(F[20].start + 0.2 + n * 0.3, 'tap', 0.3);

// 21 · "El cartero mandaba las cartas volando."  (suelta tres palomas, cada una con un sobre en el pico)
const CX = { x: 0.6, z: 0.25 };
plano({ t: F[21].start, set: calleD, cast: [cart], ver: [sobres, pals[3].g, pals[4].g, pals[5].g],
  on(t, u) { put(cart, CX.x, CX.z, 0.35); cart.setFace('feliz'); cart.pose({ ...ANIM.idle(t), armR: [-2.4 + 0.8 * sm(u, 0.1, 0.4), 0, -0.2], armL: [-0.3, 0, 0.1], head: [-0.25, 0, 0] }); },
  post(t, u) { [3, 4, 5].forEach((n, i) => { const q = pals[n], t0 = F[21].start + 0.1 + i * 0.35; cart.hand('R', _a);
    vuelo(q, t, t0, t0 + 1.6, [_a.x, _a.y + 0.05, _a.z], [_a.x + 2.2 - i * 1.4, _a.y + 2.3, _a.z - 3], { alto: 0.3, aterriza: false });
    if (t < t0) { q.g.position.set(_a.x, _a.y + 0.05, _a.z); q.anim(t, {}); }
    const s = sobresP[i]; s.position.copy(q.g.position).add(V(0, 0.08, 0.12 * 1.1)); s.rotation.set(0.3, q.g.rotation.y, 0.1 * sin(t * 9)); }); },
  cam: [{ pos: [CX.x + 1.4, 0.85, CX.z + 2.5], look: [CX.x + 0.2, 1.2, CX.z - 0.3], fov: 42 }, { pos: [CX.x + 1.25, 0.8, CX.z + 2.2], look: [CX.x + 0.2, 1.45, CX.z - 0.6], fov: 42 }] });
sfx(F[21].start, 'whoosh', 0.35); [0, 1, 2].forEach(i => sfx(F[21].start + 0.1 + i * 0.35, 'puff', 0.4));

// 22 · "Los chicos, en la cancha."  (festejan con palomas en la cabeza; una sobre el aro)
const CZ = can.anchors.centro ? can.anchors.centro.z : 0;
plano({ t: F[22].start, set: can, cast: nen, ver: [pals[6].g, pals[7].g, pals[8].g],
  on(t) { nen.forEach((c, i) => { put(c, -0.9 + i * 0.9, CZ + 0.4 + 0.25 * (i % 2), 0.15 * (1 - i)); c.setFace('risa'); c.pose(ANIM.cheer(t, i * 1.4)); }); },
  post(t) { nen.forEach((c, i) => { posar(pals[6 + i], c, 'cabeza'); pals[6 + i].anim(t, i === 1 ? { vuela: 1, abre: 0.6 + 0.4 * sin(t * 10) } : {}); }); },
  cam: [{ pos: [0.9, 0.95, CZ + 3.0], look: [0, 0.95, CZ + 0.4], fov: 42 }, { pos: [0.8, 0.95, CZ + 2.6], look: [0, 0.97, CZ + 0.4], fov: 42 }] });
sfx(F[22].start, 'whoosh', 0.35); sfx(F[22].start + 0.3, 'puff', 0.3);

// 23 · "La alcaldesa, en su despacho."  (sella papeles con la paloma arriba del sombrero; otra en el escritorio)
const AD = { x: 0, z: des.anchors.escritorio.z - 0.75 };
plano({ t: F[23].start, set: des, cast: [alc], ver: [palAlc.g, pals[9].g],
  entrar() { sombPuesto.visible = true; },
  on(t) { put(alc, AD.x, AD.z, 0); alc.setFace('feliz'); const st = Math.max(0, sin(t * 7)); alc.pose({ ...ANIM.idle(t), armR: [-1.1 + 0.35 * st, 0, 0.1], head: [0.2, 0, 0] }); },
  post(t) { alc.parts.head.localToWorld(_a.set(0, alc.dims.hH * 0.945 + sombPuesto.userData.alto, 0)); palAlc.g.position.copy(_a); palAlc.g.rotation.y = 0; palAlc.anim(t, {});
    const e = des.anchors.escritorio; pals[9].g.position.set(e.x + 0.45, e.y, e.z + 0.1); pals[9].g.rotation.y = -0.6; pals[9].anim(t, { picotea: 1 }); },
  cam: [{ pos: [0.12, 1.25, AD.z + 2.6], look: [0, 1.05, AD.z], fov: 42 }, { pos: [0.08, 1.22, AD.z + 2.3], look: [0, 1.07, AD.z], fov: 42 }] });
sfx(F[23].start, 'whoosh', 0.35); for (let n = 0; n < 3; n++) sfx(F[23].start + 0.2 + n * 0.45, 'tap', 0.35);

// 24 · "Hasta los perros paseaban palomas."  (el grandote lleva la correa en la boca y la paloma camina adelante; otro lleva una en el lomo)
const corBoca = correas[0];
plano({ t: F[24].start, set: calleD, cast: [], ver: [PERROS[0].g, PERROS[5].g, corBoca.grupo, pals[10].g, pals[11].g],
  on(t, u) { const d = 0.55 * (t - F[24].start), p = PERROS[0]; p.g.position.set(-0.6 + d, 0, 0.35); p.g.rotation.y = PI / 2; p.anim(t, { walk: d / p.stride(0.4), swing: 0.4, wag: 1, mira: [0.05, 0] });
    const q = pals[10]; q.g.position.set(0.55 + d, 0, 0.4); q.g.rotation.y = PI / 2; q.anim(t, { camina: d / 0.12 });
    const p2 = PERROS[5], d2 = 0.5 * (t - F[24].start); p2.g.position.set(-2.0 + d2, 0, -0.35); p2.g.rotation.y = PI / 2; p2.anim(t, { walk: d2 / p2.stride(0.4), swing: 0.4, wag: 0.6 }); },
  post(t) { const p = PERROS[0]; p.jaw.localToWorld(_a.set(0, 0.01, 0.09 * p.dims.s)); const q = pals[10]; q.cuerpo.localToWorld(_b.set(0, 0.15 * 1.1, 0.07 * 1.1)); corBoca.tensar(_a.clone(), _b.clone(), 0.08);
    const p2 = PERROS[5]; p2.lomo(_a); pals[11].g.position.copy(_a); pals[11].g.rotation.y = PI / 2; pals[11].anim(t, { abre: 0.3 + 0.1 * sin(t * 6), vuela: 1 }); },
  cam: (t, u, kk) => ({ pos: [1.9 + 0.55 * u, 0.55, 1.75], look: [-0.25 + 0.55 * u, 0.3, 0.3], fov: 40 }) });
sfx(F[24].start, 'whoosh', 0.3); for (let n = 0; n < 4; n++) sfx(F[24].start + 0.15 + n * 0.4, 'step', 0.25);

// 25 · "El concurso canino quedó vacío."  (la tarima sola; la señora y su caniche, nadie más; una paloma cruza la alfombra)
plano({ t: F[25].start, set: plz, cast: [sen], ver: [tar.group, can1.g, pals[12].g],
  on(t, u) { senTarima(t, { head: [0.2, 0.3 * sin(t * 0.7), 0.1], armL: [0.05, 0, 0.05], armR: [-0.05, 0, -0.05] }); sen.root.rotation.y = 0.1; sen.setFace('aburrida'); canPodio(t, { mira: [-0.1, 0], wag: 0 });
    const q = pals[12]; q.g.position.set(FRE.x - 0.9 + 1.8 * u, 0, FRE.z + 0.6); q.g.rotation.y = PI / 2; q.anim(t, { camina: u * 10 }); },
  cam: [{ pos: [FRE.x - 0.3, 1.3, FRE.z + 3.0], look: [FRE.x, 0.9, FRE.z - 1.6], fov: 44 }, { pos: [FRE.x - 0.3, 1.45, FRE.z + 3.8], look: [FRE.x, 0.9, FRE.z - 1.6], fov: 44 }] });
sfx(F[25].start, 'whoosh', 0.3); sfx(F[25].start + 0.4, 'clang', 0.2);

// 26 · "Nadie llevó ni un perro."  (ofrece la escarapela del primer puesto… a nadie)
plano({ t: F[26].start, set: plz, cast: [sen], ver: [tar.group, can1.g, escar],
  on(t, u, kk) { const e = EASE.back(lin(u, -0.1, 0.35)), baja = sm(kk, 0.55, 0.9); senTarima(t, { armR: [-1.8 * e + 1.1 * baja, 0, 0.1], head: [0.05 + 0.25 * baja, 0, 0.08] }); sen.root.rotation.y = 0.2; sen.setFace(kk > 0.55 ? 'triste' : 'feliz'); canPodio(t, { wag: 0 }); },
  post() { const h = sen.hand('R'); escar.position.set(h.x, h.y + 0.12, h.z + 0.04); escar.quaternion.copy(camera.quaternion); },
  cam: [{ pos: [SENP.x - 0.4, 1.35, SENP.z + 2.0], look: [SENP.x - 0.05, 1.2, SENP.z], fov: 38 }, { pos: [SENP.x - 0.36, 1.32, SENP.z + 1.75], look: [SENP.x - 0.05, 1.2, SENP.z], fov: 38 }] });
sfx(F[26].start + 0.15, 'pop', 0.45); sfx(F[26].end - 0.3, 'tap', 0.3);

// --- el final, en la puerta de la casa de Lola ---
const PL = cua.anchors.lola, LF = { x: PL.x, z: PL.z + 0.15 }, SF = { x: PL.x + 0.3, z: PL.z + 1.3 }, CF = { x: PL.x + 1.0, z: PL.z + 1.15 };
const lolaPuerta = (t, extra = {}) => { put(lola, LF.x, LF.z, 0); lola.pose({ ...lolaIdle(t), ...extra }); };
const titoHombro = t => { posar(tito, lola, 'hombroL'); titoQuieto(t); };
const senF = (t, extra = {}) => { put(sen, SF.x, SF.z, hacia(SF, LF)); sen.pose({ ...ANIM.idle(t, 2), ...extra }); };
const canF = (t, o = {}) => { can1.g.position.set(CF.x, 0, CF.z); can1.g.rotation.y = hacia(CF, LF); can1.anim(t, { sit: 1, wag: 0.2, ...o }); };
const corF = () => corCan.tensar(sen.hand('L', _a).clone(), can1.collar(_b).clone(), 0.12);

// 27 · "La señora vino a mi casa."  (llega por la vereda con el caniche; Lola en la puerta)
plano({ t: F[27].start, set: cua, cast: [sen, lola], ver: [can1.g, corCan.grupo, tito.g],
  on(t, u, kk, d) { const x = lerp(SF.x + 2.6, SF.x + 1.0, kk); put(sen, x, SF.z, -PI / 2); sen.setFace('neutral'); sen.pose({ ...ANIM.step(sen, x, { swing: 0.4 }), armL: [-0.4, 0, 0.1] });
    can1.g.position.set(x - 0.6, 0, SF.z + 0.35); can1.g.rotation.y = -PI / 2; can1.anim(t, { walk: x / can1.stride(0.45), swing: 0.45, wag: 0.4, mira: [0.3, 0] });
    lolaPuerta(t, { head: [0, 0.5, 0] }); lola.setFace('neutral'); },
  post(t) { corF(); titoHombro(t); },
  cam: [{ pos: [PL.x - 1.3, 1.15, PL.z + 2.0], look: [PL.x + 2.2, 0.85, PL.z + 1.0], fov: 42 }, { pos: [PL.x - 1.15, 1.12, PL.z + 1.9], look: [PL.x + 2.0, 0.85, PL.z + 1.0], fov: 42 }] });
sfx(F[27].start, 'whoosh', 0.35); for (let n = 0; n < 3; n++) sfx(F[27].start + 0.1 + n * 0.35, 'step', 0.45);

// 28 · "Con su caniche."  (a ras del piso: el caniche camina con estilo y se sienta)
plano({ t: F[28].start, set: cua, cast: [], ver: [can1.g, corCan.grupo],
  on(t, u, kk) { const w = Math.min(1, kk / 0.65), x = lerp(CF.x + 0.8, CF.x, EASE.out(w)); can1.g.position.set(x, 0, CF.z); can1.g.rotation.y = lerp(-PI / 2, hacia(CF, LF), sm(kk, 0.55, 0.85));
    can1.anim(t, { walk: kk < 0.65 ? x / can1.stride(0.55) : null, swing: 0.55, sit: sm(kk, 0.65, 0.9), wag: 0.5, mira: [0.35, 0] });
  },
  post(t, u, kk) { corCan.tensar(V(can1.g.position.x + 0.45, 1.9, CF.z - 0.5), can1.collar(_b).clone(), 0.05); },
  cam: [{ pos: [CF.x - 0.1, 0.34, CF.z + 1.9], look: [CF.x + 0.45, 0.35, CF.z], fov: 40 }, { pos: [CF.x - 0.2, 0.34, CF.z + 1.7], look: [CF.x + 0.15, 0.36, CF.z], fov: 40 }] });
sfx(F[28].start + 0.1, 'step', 0.3); sfx(F[28].start + 0.4, 'step', 0.3); sfx(F[28].end - 0.3, 'pop', 0.3);

// 29 · "Me miró."  (desde el costado de Lola: la señora la mira desde arriba)
plano({ t: F[29].start, set: cua, cast: [sen, lola], ver: [can1.g, corCan.grupo, tito.g],
  on(t) { senF(t, { head: [0.35, 0, 0], armL: [-0.4, 0, 0.1] }); sen.setFace('neutral'); canF(t); lolaPuerta(t, { head: [-0.35, 0, 0] }); lola.setFace('neutral'); },
  post(t) { corF(); titoHombro(t); },
  cam: [{ pos: [LF.x + 0.7, 0.55, LF.z - 0.3], look: [SF.x - 0.15, 1.15, SF.z], fov: 46 }, { pos: [LF.x + 0.68, 0.55, LF.z - 0.22], look: [SF.x - 0.15, 1.17, SF.z], fov: 46 }] });
sfx(F[29].start, 'tap', 0.3);

// 30 · "Miró a Tito."  (por encima del hombro de la señora: Lola y Tito, que ladea la cabeza)
plano({ t: F[30].start, set: cua, cast: [sen, lola], ver: [tito.g],
  on(t) { senF(t, { head: [0.45, 0.15, 0], armL: [-0.4, 0, 0.1] }); sen.setFace('neutral'); lolaPuerta(t, { head: [-0.3, 0, 0] }); lola.setFace('picara'); },
  post(t) { posar(tito, lola, 'hombroL'); tito.anim(t, { mira: [-0.3, 0.2], picotea: 0 }); tito.hd.rotation.z = 0.45 * sin(PI * clamp((t - F[30].start) / 0.6, 0, 1)); },
  cam: [{ pos: [SF.x + 0.5, 1.7, SF.z + 0.55], look: [LF.x + 0.05, 0.85, LF.z], fov: 38 }, { pos: [SF.x + 0.48, 1.66, SF.z + 0.48], look: [LF.x + 0.05, 0.85, LF.z], fov: 36 }] });
sfx(F[30].start + 0.2, 'pop', 0.35);

// 31 · "Nadie dijo nada."  (de costado: los cuatro quietos; el caniche y Tito se miran)
plano({ t: F[31].start, set: cua, cast: [sen, lola], ver: [can1.g, corCan.grupo, tito.g, hojas],
  on(t, u) { senF(t, { head: [0.3, 0, 0], armL: [-0.4, 0, 0.1] }); sen.setFace('neutral'); canF(t, { mira: [0.5, -0.3] }); lolaPuerta(t, { head: [-0.3, 0, 0.05] }); lola.setFace('aburrida');
    hojasP.forEach((m, i) => { m.visible = i === 0; if (!i) { m.position.set(LF.x - 1.5 + 2.4 * u / 1.3, 0.8 - 0.4 * u + 0.08 * sin(t * 5), (LF.z + SF.z) / 2 + 0.3); m.rotation.set(t * 3, t * 2, t); } }); },
  post(t) { corF(); titoHombro(t); tito.hd.rotation.y = -0.6; },
  cam: [{ pos: [LF.x - 2.0, 1.1, SF.z + 2.3], look: [LF.x + 0.4, 0.75, (LF.z + SF.z) / 2], fov: 40 }, { pos: [LF.x - 1.85, 1.08, SF.z + 2.1], look: [LF.x + 0.4, 0.76, (LF.z + SF.z) / 2], fov: 40 }] });

// 32 · "Estiró el brazo."  (estira el brazo como para que se pose una paloma; Lola sorprendida)
plano({ t: F[32].start, set: cua, cast: [sen, lola], ver: [can1.g, corCan.grupo, tito.g],
  on(t, u) { const e = EASE.back(lin(u, -0.05, 0.4)); senF(t, { armR: [-1.45 * e, 0, 0.12 * e], armL: [-0.4, 0, 0.1], head: [0.25, 0, -0.06], lean: 0.04 * e }); sen.setFace('neutral'); canF(t, { mira: [0.4, 0] });
    lolaPuerta(t, { head: [-0.15, 0, 0], eyes: [0, -0.5] }); lola.setFace('sorprendida'); },
  post(t) { corF(); titoHombro(t); },
  cam: [{ pos: [LF.x - 1.4, 0.8, LF.z + 0.4], look: [SF.x + 0.15, 0.95, SF.z], fov: 40 }, { pos: [LF.x - 1.3, 0.8, LF.z + 0.5], look: [SF.x + 0.15, 0.96, SF.z], fov: 40 }] });
sfx(F[32].start + 0.05, 'whoosh', 0.3);

// 33 · "Así que le enseñé el truco."  (Lola le muestra cómo llamar; ella copia; guiño a cámara)
plano({ t: F[33].start, set: cua, cast: [sen, lola], ver: [can1.g, corCan.grupo, tito.g],
  on(t, u, kk) { const a = sm(kk, 0.0, 0.3); put(lola, LF.x, LF.z, -0.45 * sm(kk, 0.55, 0.85)); lola.setFace(kk > 0.6 ? 'guino' : 'picara');
    lola.pose(kk < 0.55 ? ANIM.mix(lolaIdle(t), poseLlamar(t, 1), a) : { ...lolaIdle(t), armL: [-0.3, 0, 0.3], head: [0, 0, 0.12] });
    senF(t, kk > 0.3 ? { ...poseLlamar(t, sm(kk, 0.3, 0.6), { k: 1 }), armL: [-0.4, 0, 0.1] } : { armR: [-1.45, 0, 0.12], armL: [-0.4, 0, 0.1], head: [0.25, 0, 0] }); sen.setFace(kk > 0.3 ? 'picara' : 'neutral'); canF(t); },
  post(t) { corF(); titoHombro(t); },
  cam: [{ pos: [LF.x - 1.9, 1.2, LF.z + 3.8], look: [LF.x + 0.3, 0.85, LF.z + 0.5], fov: 40 }, { pos: [LF.x - 1.75, 1.18, LF.z + 3.5], look: [LF.x + 0.3, 0.86, LF.z + 0.5], fov: 38 }] });
sfx(F[33].start + 0.3, 'pop', 0.45);

// 34 · "Huss. Huss. Huss."  (el remate: la señora llama; una paloma blanca baja y se le posa en el brazo, y otra en la cabeza del caniche)
{ const { Gs } = trioHuss(NF - 1, { set: cua, cast: [sen, lola], ver: [can1.g, corCan.grupo, tito.g, palSen.g, pals[13].g] }, [
    [{ pos: [SF.x + 0.6, 1.25, SF.z - 0.95], look: [SF.x, 1.18, SF.z], fov: 36 }, { pos: [SF.x + 0.55, 1.23, SF.z - 0.82], look: [SF.x, 1.19, SF.z], fov: 36 }],
    [{ pos: [SF.x + 0.65, 1.0, SF.z - 1.2], look: [SF.x + 0.9, 1.6, SF.z + 0.8], fov: 42 }, { pos: [SF.x + 0.64, 1.0, SF.z - 1.15], look: [SF.x + 0.75, 1.5, SF.z + 0.6], fov: 42 }],
    [{ pos: [LF.x + 0.5, 1.05, LF.z + 4.7], look: [LF.x + 0.45, 0.98, SF.z], fov: 46 }, { pos: [LF.x + 0.5, 1.35, LF.z + 5.8], look: [LF.x + 0.45, 1.0, SF.z], fov: 46, ease: true }],
  ], (t, j, u) => { const g2 = t > Gs[2];
      senF(t, j < 2 ? { ...poseLlamar(t, 1, { k: 2, mano: 'L' }), armR: [-1.45, 0, 0.12] } : { ...ANIM.idle(t, 2), armR: [-0.75, 0, -1.05], armL: [-0.4, 0, 0.1], head: [0.1, -0.25, 0] }); if (j === 2) { sen.root.position.x = SF.x + 0.3; sen.root.rotation.y = 0.35; } sen.setFace(g2 ? 'risa' : 'picara');
      canF(t, { wag: g2 ? 1 : 0.3, mira: [0.3, 0] }); if (j === 2) { can1.g.position.set(SF.x + 0.75, 0, SF.z + 0.45); can1.g.rotation.y = -0.3; }
      lolaPuerta(t, g2 ? ANIM.cheer(t) : { head: [-0.25, 0, 0] }); if (j === 2) { lola.root.position.set(LF.x - 0.32, 0, SF.z + 0.1); lola.root.rotation.y = 0.15; } lola.setFace(g2 ? 'risa' : 'feliz'); },
  (t, j) => { corF(); titoHombro(t);
      sen.hand('R', _a); const B = [_a.x, _a.y + sen.dims.armW * 0.5, _a.z], A = [SF.x + 2.2, 2.8, SF.z + 3.5];
      const u = vuelo(palSen, t, Gs[0] + 0.05, Gs[2] + 0.02, A, B, { alto: 0.2 }); palSen.g.visible = j > 0; if (u >= 1) { posar(palSen, sen, 'manoR', { giro: -0.6 }); palSen.anim(t, {}); }
      can1.cabeza(_b); const C = [_b.x, _b.y, _b.z]; const q = pals[13]; const u2 = vuelo(q, t, Gs[2] - 0.2, Gs[2] + 0.35, [C[0] + 0.6, C[1] + 1.2, C[2] + 0.9], C, { alto: 0.05 }); q.g.visible = j === 2; if (u2 >= 1) { q.g.position.copy(_b); q.anim(t, { mira: [-0.2, 0] }); } },
  { amp: 0.045, vol: 0.7 }); }

E.iniciar();
