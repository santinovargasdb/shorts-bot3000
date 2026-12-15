// inthistown — itt_tralalero (12-dic, LARGO CON FEATURING, parte 11): "En este pueblo todos tienen un Tralalero de mascota… menos yo." (ES y EN)
// Todos pasean Tralaleros (tiburones en dos patas con zapatillas) que hacen todo corriendo; se ríen de Tito, que come migas.
// Un lunes aparece en la puerta de Lola un Tralalero flaco, sin dueño, con UNA zapatilla: lo echa tres veces y a la tercera está
// en su cama. Le pone Uno. Tito se pone celoso y la mañana de la Gran Carrera desaparece. Lola corre igual con Uno, que salta en un
// pie, último. En la primera curva Uno se frena: Tito baja del cielo con la otra zapatilla (la buscó toda la noche en las lomas).
// Con las dos, Uno pasa a todos… y se frena antes de la cinta para volver a buscar a Tito. Pierden. A Uno nunca le importó ganar.
// Un plano por frase (los ejemplos, de a uno por vecino en SU lugar); los tríos son tres mini-planos cortados EN los ataques del
// huss fijo (golpesHuss). Modelo del invitado: crearTralalero() de lib/itt.js tal cual (aprobado en lookdev; mejor en 3/4 o perfil).
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, rbox, toy } from '/lib/blocky.js';
import { plaza, calle, casaLola, cuadra, bingo, afueras, prepararRender, PROPS } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, hacia, posar, globo, sobre, globoPop, paloma, velo, correaDe, lluvia, salpicon,
  golpesHuss, inicioTrioHuss, saltitoHuss, textoMundo, crearTralalero, poseLlamar } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { carrera: ['GRAN CARRERA', 'DOMINGO'], pan: 'PANADERÍA', bingo: 'BINGO', kiosco: 'KIOSCO', ese: '¡ESE NO CORRE NI CON DOS!', risa: 'JAJA', donde: '¿Y TITO?' },
  en: { carrera: ['BIG RACE', 'SUNDAY'], pan: 'BAKERY', bingo: 'BINGO', kiosco: 'KIOSK', ese: "THAT ONE COULDN'T RUN WITH TWO!", risa: 'HAHA', donde: 'WHERE’S TITO?' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1;
const DUR = k.timing.duration;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const TVOZ = await fetch(`/episodes/${EP}/tralalero_voz.json`).then(r => r.ok ? r.json() : []).catch(() => []);   // voz original del meme: [t0, dur]
const hablaTr = t => TVOZ.some(([a, d]) => t >= a && t < a + d) ? 0.25 + 0.6 * Math.abs(Math.sin(t * 13)) : 0;
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).slice(0, 3).map(w => w.start + 0.05);
const GS = N => golpesHuss(inicioTrioHuss(husses(N - 1)));   // N = frase de la ficha (1..62)
const f = n => F[n - 1];                                   // frase N de la ficha (1..62)
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); };
const sin = Math.sin, cos = Math.cos;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _v = new THREE.Vector3();
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const exacta = (i, ps, n = 0) => { const ws = E.palabras(i).filter(w => ps.includes(nrm(w.text))); return ws[n] ? ws[n].start : E.palabra(i, ...ps); };
/** corte justo antes de la palabra (frase N de la ficha) */
const W = (N, es, en, n = 0, nen = n) => (ES ? exacta(N - 1, [es], n) : exacta(N - 1, [en], nen)) - 0.06;
const mitad = (N, q = 0.5) => f(N).start + q * (f(N).end - f(N).start);
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
const hs = (i, q) => { const s = sin(i * 127.1 + q * 311.7) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------ escenarios ------------------------------------------------
const cal = E.set(calle(scene, { seed: 3 }));
const cua = E.set(cuadra(scene, { cartel: TX.pan }));
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const bin = E.set(bingo(scene, { cartel: TX.bingo }));
const cuD = E.set(casaLola(scene, {}));
const cuN = E.set(casaLola(scene, { noche: true }));
const afu = E.set(afueras(scene, {}));
// EL TECHO de la casa de Lola (como itt_tito, solo de día): azotea armada arriba de la calle
const RY = 2.6, RZ = 2.2;
function techo() {
  const s = calle(scene, { seed: 3 }), g = new THREE.Group();
  s.group.children.forEach(o => { if (o.isMesh && o.geometry.type === 'TubeGeometry' && Math.abs((o.geometry.parameters.radius ?? 0) - 0.018) < 1e-4) o.visible = false; });
  s.group.add(g);
  g.add(rbox(6.4, RY, 3.8, 0xf2c7a5, { x: 0, y: RY / 2, z: RZ, r: 0.04 }));
  const tex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#c98a6a'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#a86b55'; x.lineWidth = 6; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(256, i * 64); x.stroke(); x.beginPath(); x.moveTo(i * 64 + (i % 2) * 32, 0); x.lineTo(i * 64 + (i % 2) * 32, 256); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 4); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const piso = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.06, 3.6), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })); piso.position.set(0, RY + 0.03, RZ); piso.receiveShadow = true; g.add(piso);
  for (const [w, d, x, z] of [[6.5, 0.16, 0, RZ - 1.88], [6.5, 0.16, 0, RZ + 1.88], [0.16, 3.9, -3.2, RZ], [0.16, 3.9, 3.2, RZ]]) g.add(rbox(w, 0.22, d, 0xfff3df, { x, y: RY + 0.11, z, r: 0.03 }));
  g.add(rbox(0.5, 0.9, 0.5, 0xc8553d, { x: 2.3, y: RY + 0.45, z: RZ + 1.1, r: 0.04 })); g.add(rbox(0.6, 0.1, 0.6, 0x8a3a2a, { x: 2.3, y: RY + 0.92, z: RZ + 1.1, r: 0.03 }));
  g.add(rbox(0.04, 1.4, 0.04, 0xcfcfd6, { x: 2.75, y: RY + 0.7, z: RZ - 1.4 })); for (let i = 0; i < 3; i++) g.add(rbox(0.7 - i * 0.15, 0.03, 0.03, 0xcfcfd6, { x: 2.75, y: RY + 1.1 + i * 0.12, z: RZ - 1.4, shadow: false }));
  for (const [x, z, c] of [[-2.8, RZ - 1.5, 0xe63946], [-2.5, RZ - 1.55, 0xffd23a], [2.85, RZ + 1.5, 0xb96bff]]) { g.add(rbox(0.24, 0.22, 0.24, 0xd9774a, { x, y: RY + 0.11, z, r: 0.04 })); g.add(rbox(0.26, 0.24, 0.26, 0x4fae4a, { x, y: RY + 0.33, z, r: 0.09 })); }
  // ropa colgada que flamea (el viento)
  const ropa = []; for (const x of [-3.0, 0.0]) g.add(rbox(0.05, 1.5, 0.05, 0x8a5a33, { x, y: RY + 0.75, z: RZ + 1.6 }));
  g.add(rbox(3.0, 0.012, 0.012, 0xffffff, { x: -1.5, y: RY + 1.45, z: RZ + 1.6, shadow: false }));
  [0xff8fb1, 0x7fd1ff, 0xffd23a, 0xb8f2a0].forEach((c, i) => { const p = G(); p.position.set(-2.6 + i * 0.7, RY + 1.45, RZ + 1.6); p.add(rbox(0.42, 0.5, 0.02, c, { y: -0.25, r: 0.01 })); g.add(p); ropa.push(p); });
  const up0 = s.update; s.update = t => { up0(t); ropa.forEach((p, i) => { p.rotation.x = -0.45 - 0.25 * sin(t * 6 + i * 1.3); p.rotation.z = 0.08 * sin(t * 4 + i); }); };
  return s;
}
const teD = E.set(techo());
const RT = RY + 0.06;
const azul = E.prop(velo(0x13205a)), gris = E.prop(velo(0x4a5872)), negro = E.prop(velo(0x000000));
// luna y estrellas por encima del velo azul (las afueras de noche)
const cielo = G(); { const luna = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false, depthTest: false, transparent: true }));
  luna.renderOrder = 41; cielo.add(luna); const halo = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), new THREE.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: 0.18, fog: false, depthTest: false, depthWrite: false }));
  halo.renderOrder = 41; halo.position.z = -0.01; cielo.add(halo); cielo.userData.luna = luna;
  const est = []; for (let i = 0; i < 40; i++) { const st = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.035), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, depthTest: false, transparent: true, opacity: 0.6 + 0.4 * hs(i, 3) }));
    st.renderOrder = 41; st.position.set((hs(i, 1) - 0.5) * 6, (hs(i, 2) - 0.2) * 4, 0); st.rotation.z = hs(i, 4); cielo.add(st); est.push(st); } cielo.userData.est = est; }
E.prop(cielo);
/** pone la luna fija en pantalla (px, py en -1..1) a distancia d de la cámara */
const lunaEn = (px = 0.45, py = 0.62) => { const d = 20, h = 2 * d * Math.tan(camera.fov * PI / 360), w = h * camera.aspect;
  _a.set(px * w / 2, py * h / 2, -d).applyQuaternion(camera.quaternion).add(camera.position); cielo.position.copy(_a); cielo.quaternion.copy(camera.quaternion); cielo.scale.setScalar(0.9); };

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const lolaPij = E.actor(makeBlocky({ ...LOOKS.lola, ropa: 'vestido', shirt: 0xfff0f6, pants: 0xfff0f6, shorts: false, mochila: null, curitas: false, shoes: 0xff8fb1 }));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, gorro: 'sombrero', gorroColor: 0x3a2a55, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const pana = E.actor(makeBlocky(LOOKS.panadero));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const sen = E.actor(makeBlocky({ h: 1.22, skin: 0xf5cfae, shirt: 0xff9ec0, pants: 0xff9ec0, shoes: 0xe63946, hair: 0xe0b04a, pelo: 'rodete', ropa: 'vestido', mangas: 'largas', anteojos: true, seed: 5.5 }));
const vec = [1, 2, 3, 5, 6, 8, 9, 4].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));

// TITO: la paloma de siempre
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
const titoAnim = (t, o = {}) => { tito.cuerpo.scale.setScalar(1); tito.hd.scale.setScalar(1); tito.anim(t, o); };
const titoHombro = (t, o = {}, c = lola, esc = 0.8) => { posar(tito, c, 'hombroL', { giro: 0.2 }); tito.g.scale.setScalar(esc); titoAnim(t, { mira: [0.1, 0], ...o }); };
const titoEn = (t, x, y, z, yaw, o = {}, esc = 0.9) => { tito.g.position.set(x, y, z); tito.g.rotation.set(0, yaw, 0); tito.g.scale.setScalar(esc); titoAnim(t, o); };
const titoCab = (out = _v) => { tito.hd.getWorldPosition(out); return out; };

// LOS TRALALEROS (crearTralalero tal cual): 4 de vecinos, el del panadero (canasta), el del cartero (sobres en la boca), el de la alcaldesa (dorado)
const ZAPAS = [0x1fa3ee, 0xff5a7a, 0x34d058, 0xff8a1f, 0xffd23a, 0xb96bff];
const T = ZAPAS.map((z, i) => crearTralalero({ zapas: z, lomo: [0x6b8fb3, 0x5f86ad, 0x7398bb, 0x6488b0, 0x6b8fb3, 0x5c84aa][i] }));
const oro = crearTralalero({ zapas: 0xffc83a, suela: 0xfff3c4 }); T.push(oro);          // T[6] = el de la alcaldesa
T.forEach(tr => E.prop(tr.g));
const UNO_LOOK = { flaco: 1, lomo: 0x8aa7bf, rota: true };
const uno0 = crearTralalero({ ...UNO_LOOK, una: 'L' });                       // antes de ponerle nombre
const uno = crearTralalero({ ...UNO_LOOK, una: 'L', etiqueta: 'UNO' });       // con "UNO" en la zapatilla
const uno2 = crearTralalero({ ...UNO_LOOK, etiqueta: 'UNO' });                // con las dos zapatillas
[uno0, uno, uno2].forEach(u => E.prop(u.g));
// la otra zapatilla (la que trae Tito): la de un Tralalero con una sola zapatilla, separada del modelo (no se cambia nada del modelo)
const zapSuelta = (() => { const q = crearTralalero({ ...UNO_LOOK, una: 'R' }); const z = q.zapa.R; z.parent.remove(z); const g = G(); g.add(z); z.position.set(0, 0, 0); z.rotation.set(0, 0, 0); g.scale.setScalar(1.15); return g; })();
E.prop(zapSuelta);
/** pone un Tralalero: x, z, yaw (0 = mira a +z), y, opciones de anim */
const trEn = (tr, t, x, z, yaw, o = {}, y = 0) => { tr.g.position.set(x, y, z); tr.g.rotation.set(0, yaw, 0); tr.g.scale.setScalar(o.s ?? 1); const hb = hablaTr(t); tr.anim(t, hb ? { ...o, boca: Math.max(o.boca ?? 0, hb) } : o); return tr; };
const trPaso = (tr, dist, swing = 0.5) => dist / Math.max(0.05, tr.paso(swing));
/** Tralalero acostado de costado-espalda (cama): la cabeza hacia -x */
const _eu = new THREE.Euler(0, 0, 0, 'YXZ');
const trAcostado = (tr, t, x, y, z, o = {}) => { tr.g.position.set(x, y, z); _eu.set(0, -PI / 2 + (o.yaw ?? 0), PI / 2 + (o.inc ?? 0)); tr.g.quaternion.setFromEuler(_eu); tr.g.scale.setScalar(1); tr.anim(t, { sonrisa: 0.15, cola: 0.15, ...o }); };
const trCab = (tr, out = _v) => tr.cuerpo.localToWorld(out.set(0, tr.dims.RM * 0.95, 0.12));
// canasta con panes (el del panadero) y fajo de sobres en la boca (el del cartero): agregados al modelo, sin cambiar su aspecto
const canasta = G(); { canasta.add(rbox(0.22, 0.1, 0.16, 0xc98a52, { y: 0.05, r: 0.02 })); canasta.add(rbox(0.24, 0.02, 0.18, 0xb9783f, { y: 0.1, r: 0.01 }));
  for (let i = 0; i < 3; i++) canasta.add(rbox(0.08, 0.06, 0.12, 0xd9a05b, { x: -0.06 + i * 0.06, y: 0.12, r: 0.03, rz: 0.2 * (i - 1) }));
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.01, 6, 14, PI), toy(0xb9783f)); asa.position.y = 0.1; canasta.add(asa); }
T[4].pecs[0][0].add(canasta); canasta.position.set(0.03, -0.17, 0.02); canasta.rotation.set(0, 0, 0.3);
const sobres = G(); for (let i = 0; i < 4; i++) sobres.add(rbox(0.13, 0.008, 0.09, i % 2 ? 0xfffdf4 : 0xf2ead8, { y: i * 0.009, x: (i - 1.5) * 0.008, ry: 0.08 * (i - 1.5), r: 0.002 }));
T[5].boca.add(sobres); sobres.position.set(0, 0.0, 0.07); sobres.rotation.set(0.1, 0, 0);
// correas (gancho y paseos)
const correas = [0xe63946, 0x3fa7d6, 0x34d058, 0xffd23a].map(c => { const co = correaDe(c); E.prop(co.grupo); return co; });

// ------------------------------------------------ utilería ------------------------------------------------
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const gb = (txt, o = {}) => E.prop(globo(txt, { alto: 0.22, ...o }));
const B = { ese: gb(TX.ese, { alto: 0.2, cola: 1 }), risa: [0, 1, 2, 3].map(i => gb(TX.risa, { alto: 0.2, cola: i % 2 ? 1 : -1 })), donde: gb(TX.donde, { alto: 0.2, cola: 1 }) };
// sombrero que sale volando (5)
const somb = G(); { const c = toy(0x3a2a55); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 20), c); somb.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.14, 20), c); b.position.y = 0.07; somb.add(b);
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.03, 20), toy(0xe63946)); d.position.y = 0.03; somb.add(d); somb.traverse(m => { if (m.isMesh) m.castShadow = true; }); }
E.prop(somb);
// diario del panadero, sobre babeado, gotas, miga
const diario = E.prop(rbox(0.36, 0.26, 0.01, 0xf4f1e8, { r: 0.004 }));
const sobreB = G(); sobreB.add(rbox(0.2, 0.13, 0.008, 0xfffdf4, { r: 0.004 })); sobreB.add(rbox(0.07, 0.05, 0.01, 0xa9d8f5, { x: 0.04, y: -0.02, r: 0.01, shadow: false })); E.prop(sobreB);
const sp = salpicon(scene); E.prop(sp.mesh);
const miga = E.prop(rbox(0.04, 0.025, 0.035, 0xd9a05b, { r: 0.01 }));
const migas = G(); for (let i = 0; i < 6; i++) migas.add(rbox(0.018, 0.012, 0.016, 0xd9a05b, { x: (hs(i, 1) - 0.5) * 0.3, z: (hs(i, 2) - 0.5) * 0.25, r: 0.004, shadow: false })); E.prop(migas);
// LA GRAN CARRERA: arco con cartel, cinta en dos mitades, banderines; tijera gigante; banderín de largada; línea de tiza; confeti; polvo
const FC = { x: 0, z: -3.6 }, RP = 3.5;                    // centro de la fuente y radio de la pista (el aro rosado de la plaza)
const pista = (th, r = RP) => ({ x: r * cos(th), z: FC.z + r * sin(th) });
const rumbo = th => Math.atan2(-sin(th), cos(th));           // yaw de un corredor en th (corren con th creciente)
const THL = PI / 2;                                         // la línea de largada/llegada (x = 0, z de -0.9 a 0.7)
const arco = G(); {
  for (const z of [-0.95, 0.75]) { arco.add(rbox(0.12, 2.4, 0.12, 0xffffff, { x: 0, y: 1.2, z, r: 0.03 })); arco.add(rbox(0.16, 0.12, 0.16, 0xe63946, { x: 0, y: 2.42, z, r: 0.03 })); }
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#ffd23a'; x.fillRect(0, 0, 1024, 256); x.fillStyle = '#e63946'; x.fillRect(14, 14, 996, 228); x.fillStyle = '#fffdf4'; x.fillRect(28, 28, 968, 200);
  x.fillStyle = '#1e1428'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 104px Montserrat, sans-serif'; x.fillText(TX.carrera[0], 512, 98);
  x.fillStyle = '#e63946'; x.font = '900 70px Montserrat, sans-serif'; x.fillText('— ' + TX.carrera[1] + ' —', 512, 186);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.425), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 })); m.position.set(s * 0.035, 2.12, -0.1); m.rotation.y = s * PI / 2; arco.add(m); }
  arco.add(rbox(0.06, 0.47, 1.76, 0xffd23a, { y: 2.12, z: -0.1, r: 0.01 }));
  // banderines entre el arco y la fuente
  for (let i = 0; i < 9; i++) { const u = i / 8; const b = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 3), toy([0xe63946, 0xffd23a, 0x3fa7d6, 0x34d058][i % 4])); b.rotation.set(PI, 0, 0); b.position.set(0, 2.36 - 0.25 * sin(PI * u), -0.95 - u * 2.0); arco.add(b); }
  arco.add(rbox(0.01, 0.01, 2.0, 0xffffff, { y: 2.38, z: -1.95, shadow: false }));
}
E.prop(arco);
const CINTA_Y = 0.62;
const cintaA = G(), cintaB = G(); cintaA.add(rbox(0.03, 0.06, 0.86, 0xe63946, { z: 0.43, r: 0.01 })); cintaB.add(rbox(0.03, 0.06, 0.86, 0xe63946, { z: -0.43, r: 0.01 }));
cintaA.position.set(0, CINTA_Y, -0.95); cintaB.position.set(0, CINTA_Y, 0.75); E.prop(cintaA); E.prop(cintaB);
/** corte de la cinta: k 0 = entera, 1 = las dos mitades colgando */
const cinta = kc => { cintaA.rotation.x = -1.35 * kc; cintaB.rotation.x = 1.35 * kc; };
const tijera = G(); { const m = toy(0xcfcfd6, { metalness: 0.4, roughness: 0.3 }), r = toy(0xe63946);
  const hojaA = G(), hojaB = G(); tijera.add(hojaA, hojaB);
  hojaA.add(rbox(0.05, 0.62, 0.02, m, { y: 0.31, r: 0.01 })); hojaA.add(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 6, 14), r)); hojaA.children[1].position.y = -0.1;
  hojaB.add(rbox(0.05, 0.62, 0.02, m, { y: 0.31, z: 0.02, r: 0.01 })); hojaB.add(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 6, 14), r)); hojaB.children[1].position.set(0, -0.1, 0.02);
  tijera.userData.abre = a => { hojaA.rotation.z = 0.25 * a; hojaB.rotation.z = -0.25 * a; }; }
E.prop(tijera);
const bandera = G(); { bandera.add(rbox(0.025, 0.7, 0.025, 0x8a5a33, { y: 0.35 })); const c = document.createElement('canvas'); c.width = 64; c.height = 48; const x = c.getContext('2d');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { x.fillStyle = (i + j) % 2 ? '#1e1428' : '#ffffff'; x.fillRect(i * 16, j * 16, 16, 16); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.magFilter = THREE.NearestFilter;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.24), new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide })); m.position.set(0.17, 0.58, 0); bandera.add(m); }
E.prop(bandera);
const tiza = G(); tiza.add(rbox(0.06, 0.006, 1.1, 0xffffff, { r: 0.002, shadow: false })); for (let i = 0; i < 5; i++) tiza.add(rbox(0.02, 0.007, 0.05, 0xffffff, { x: 0.05, z: -0.5 + i * 0.25, shadow: false })); E.prop(tiza);
const tizaM = E.prop(rbox(0.03, 0.03, 0.09, 0xffffff, { r: 0.01 }));
const marcador = G(); marcador.add(rbox(0.025, 0.12, 0.025, 0x1e1428, { y: 0.06, r: 0.008, shadow: false })); marcador.add(rbox(0.02, 0.03, 0.02, 0xe63946, { y: 0.13, r: 0.006, shadow: false }));
lola.parts.handR.add(marcador); marcador.position.set(0, -0.06, 0.03); marcador.rotation.x = -1.3; marcador.visible = false;
const plumas = G(); for (let i = 0; i < 2; i++) { const p = G(); p.add(rbox(0.006, 0.006, 0.12, 0xffffff, { shadow: false })); p.add(rbox(0.05, 0.004, 0.09, 0xd6dbe4, { x: 0.012, z: 0.01, shadow: false })); p.position.set(i * 0.12, 0, i * 0.05); p.rotation.y = 0.6 + i * 1.7; plumas.add(p); } E.prop(plumas);
const cordon = G(); E.prop(cordon); const cordonM = new THREE.Mesh(new THREE.BufferGeometry(), toy(0xffffff)); cordonM.frustumCulled = false; cordon.add(cordonM);
const tensarCordon = (a, b, sag = 0.03) => { _c.copy(a).lerp(b, 0.5); _c.y -= sag; cordonM.geometry.dispose(); cordonM.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a.clone(), _c.clone(), b.clone()), 10, 0.006, 5, false); };
const arbusto = G(); for (const [x, y, z, s] of [[0, 0.25, 0, 0.55], [0.3, 0.2, 0.1, 0.42], [-0.28, 0.18, 0.05, 0.4], [0.05, 0.45, -0.05, 0.38]]) arbusto.add(rbox(s, s * 0.8, s, 0x3f8f4f, { x, y, z, r: s * 0.3 })); E.prop(arbusto);
// confeti: cubitos de colores que caen (función pura del tiempo)
const CONF_N = 260, confeti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 0.005, 0.03), new THREE.MeshStandardMaterial({ roughness: 0.6 }), CONF_N);
confeti.frustumCulled = false; { const col = new THREE.Color(); for (let i = 0; i < CONF_N; i++) { col.set([0xe63946, 0xffd23a, 0x3fa7d6, 0x34d058, 0xff8fb1, 0xb96bff][i % 6]); confeti.setColorAt(i, col); } }
E.prop(confeti);
const _o = new THREE.Object3D();
function confetiEn(t, t0, cx, cz, R = 2.2) {
  for (let i = 0; i < CONF_N; i++) { const d = t - t0 - hs(i, 5) * 0.8, y0 = 2.6 + hs(i, 6) * 1.2, y = Math.max(0.005, y0 - 0.9 * Math.max(0, d)), enPiso = y <= 0.006;
    _o.position.set(cx + (hs(i, 1) - 0.5) * 2 * R + (enPiso ? 0 : 0.12 * sin(t * 3 + i)), y, cz + (hs(i, 2) - 0.5) * 2 * R);
    _o.rotation.set(enPiso ? 0 : t * 4 + i, i, enPiso ? 0 : t * 3 + i * 2); _o.updateMatrix(); confeti.setMatrixAt(i, _o.matrix); }
  confeti.instanceMatrix.needsUpdate = true; }
// polvo de la largada
const polvo = G(); const POLVO = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe8dcc6, transparent: true, opacity: 0.6, depthWrite: false })); polvo.add(m); POLVO.push(m); } E.prop(polvo);
function polvoEn(t, t0, x, z, dir = 1) { POLVO.forEach((m, i) => { const d = clamp(t - t0 - 0.03 * i, 0, 2); m.position.set(x + dir * (0.2 + 0.9 * d) * (0.4 + hs(i, 1)), 0.1 + 0.25 * hs(i, 2) + 0.2 * d, z + (hs(i, 3) - 0.5) * 1.6);
  m.scale.setScalar(0.5 + 1.6 * d); m.material.opacity = 0.55 * (1 - clamp(d / 1.6, 0, 1)) * (t > t0 ? 1 : 0); }); }
// la puerta de la casa de Lola (cuadra): una hoja que se abre y el hueco oscuro detrás
const PU = { x: 3.35 - 0.95, z: -1.45 };                    // centro de la puerta (frente de la casa)
const hueco = E.prop(rbox(0.9, 1.84, 0.02, 0x2a1f3a, { r: 0.005, shadow: false })); hueco.position.set(PU.x, 1.18, PU.z + 0.04);
const hoja = G(); { const h = G(); h.position.x = 0.45; hoja.add(h); h.add(rbox(0.9, 1.84, 0.06, 0x8b46e0, { y: 1.18, r: 0.02 })); h.add(rbox(0.26, 0.26, 0.07, 0xffd23a, { y: 1.62, rz: PI / 4, r: 0.04, shadow: false }));
  h.add(rbox(0.07, 0.07, 0.1, 0xffd23a, { x: 0.32, y: 1.12, z: 0.04, r: 0.02 })); }
E.prop(hoja); hoja.position.set(PU.x - 0.45, 0, PU.z + 0.12);
const puerta = a => { hoja.rotation.y = -1.45 * a; };       // a = 0 cerrada, 1 abierta (hacia la calle)
const ll = lluvia(scene, { n: 1300, opacidad: 0.45 }); E.prop(ll.mesh); E.prop(ll.anillos);

// --- la soga de Lola (como itt_tito)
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
/** d.velo: [velo, opacidad]; d.lluvia: densidad; d.noche: luna; d.fin: t => opacidad del negro */
const plano = d => {
  const on = d.on, post = d.post; if (typeof d.cam === 'function') d.camPost = true;
  d.ver = [...(d.ver || []), ...(d.velo ? [d.velo[0]] : []), ...(d.lluvia ? [ll.mesh, ll.anillos] : []), ...(d.luna ? [cielo] : []), ...(d.fin ? [negro] : [])];
  d.on = (t, u, kk, dd) => { marcador.visible = false; uno0.zapa.L.visible = true; if (on) on(t, u, kk, dd); };
  d.post = (t, u, kk, dd) => { if (post) post(t, u, kk, dd);
    if (d.velo) d.velo[0].poner(camera, d.velo[1]);
    if (d.lluvia) { camera.getWorldDirection(_b); ll.update(t, camera.position, _c.copy(camera.position).addScaledVector(_b, 3), d.lluvia, { piso: 0.012, radio: 3 }); }
    if (d.luna) lunaEn(...d.luna);
    if (d.fin) negro.poner(camera, d.fin(t));
    if (d.set === teD) d.set.update(t);
    if (d.ver.includes(sp.mesh)) sp.update(t); };
  return E.plano(d);
};
/** Cámara que encuadra una cara a la altura yC (la cara en el tercio de arriba, el subtítulo cae en el pecho). yaw = 0: cámara del lado +z. */
function enc(p, yC, { d = 1.8, yaw = 0, lado = 0, fov = 40, acerca = 0.14, dy = 0.05, arriba = 0.42 } = {}) {
  const hh = d * Math.tan(fov * PI / 360), look = yC - arriba * hh;
  const P = (dd, ll_) => [p.x + sin(yaw) * dd + cos(yaw) * ll_, yC + dy, p.z + cos(yaw) * dd - sin(yaw) * ll_];
  return [{ pos: P(d, lado), look: [p.x, look, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, look + 0.005, p.z], fov }];
}
const cam2 = (a, la, b, lb, fov = 44, fov2 = fov) => [{ pos: a, look: la, fov }, { pos: b, look: lb, fov: fov2 }];
/** Cámara que mira a un punto que se mueve: offset desde el punto, se acerca un poco. */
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
const sacude = (t, gs, f = 40, d = 9) => gs.reduce((s, g) => (t >= g ? s + Math.exp(-d * (t - g)) * sin(f * (t - g)) : s), 0);

// ------------------------------------------------ la calle: paseos con correa ------------------------------------------------
// los vecinos caminan hacia +x por la vereda con su Tralalero a la derecha (lado de la calle), de la mano R
const PASEOS = [{ c: vec[0], tr: T[0], co: correas[0], z: 0.15, x0: -2.4 }, { c: vec[1], tr: T[1], co: correas[1], z: -0.5, x0: -4.4 }, { c: sen, tr: T[2], co: correas[2], z: 0.3, x0: -6.6 }, { c: vec[3], tr: T[3], co: correas[3], z: -0.45, x0: 1.4 }];
const VEL = 0.8;
function paseo(t, j, x, o = {}) {
  const P = PASEOS[j], z = P.z + (o.dz ?? 0); put(P.c, x, z, PI / 2); P.c.setFace(o.cara ?? 'feliz');
  P.c.pose({ ...ANIM.step(P.c, x - P.x0 + 10), armR: [-0.55, 0, -0.32], head: [0.03, o.mira ?? 0.15, 0] });
  const tx = x + 0.42, tz = z + 0.48; trEn(P.tr, t, tx, tz, PI / 2 + 0.06 * sin(t * 2 + j), { walk: trPaso(P.tr, tx + 10), swing: 0.55, sonrisa: 0.35, k: j, ...(o.tr || {}) });
}
const correaPost = j => { const P = PASEOS[j]; P.c.hand('R', _a); P.co.tensar(_a.clone(), P.tr.collar(_b).clone(), 0.06); };
const xPaseo = (j, t) => PASEOS[j].x0 + VEL * t;
const VER_PASEO = n => PASEOS.slice(0, n).flatMap(P => [P.tr.g, P.co.grupo]);

// ================================================ 1-3 · EL GANCHO ================================================
// INTRO (13-dic, FORMULA_PRIMEROS_4S.md): 3 cortes SECOS en 0-4 s, cada uno al empezar una palabra; cámara siempre empujando.
//   P1 0 → "tienen/has"−0,05: AÉREO 3/4 en picado de la calle: los vecinos vienen con sus Tralaleros de correa;
//      dron hacia adelante: escala +40 % en 0,30 s (ease-out cúbico) y después +6 %/s; roll 0.
//   P2 → "menos/except"−0,05 (o antes, para que Lola dure 0,6 s antes de la voz del meme): de cerca, el primer Tralalero caminando
//      con sus zapatillas; push 8 %/s, roll 5° (el único inclinado).
//   P3 → voz del meme: Lola con Tito, A CÁMARA; push 10 %/s, roll 0.   1d (voz del meme) y 2 ("Yo tengo a Tito") igual que antes.
//   Trío: UN plano (sin los 3 mini-planos), zoom-punch + temblor en cada huss (E.alDibujar).
const fovMag = (fov, m) => 2 * Math.atan(Math.tan(fov * PI / 360) / m) * 360 / PI;
const push = (c0, rate) => (t, u) => { const c = c0[0]; return { pos: c.pos, look: c.look, fov: fovMag(c.fov ?? 38, 1 + rate * Math.max(0, u)), roll: c.roll || 0 }; };
const T_TRA = W(1, 'tienen', 'has') + 0.01, T_MENOS = Math.min(W(1, 'menos', 'except') + 0.01, f(2).start - 0.6, (TVOZ[0] ? TVOZ[0][0] : 99) - 0.6);
const LC = { x: 0.7, z: 0.35 };                                   // Lola en la vereda de la calle
const lolaCalle = (t, cara0 = 'picara', extra = {}) => { put(lola, LC.x, LC.z, 0); lola.setFace(cara0); lola.pose(lolaIdle(t, extra)); };
// P1 · aéreo de la calle: los vecinos vienen hacia la cámara con sus Tralaleros de correa
plano({ t: 0, set: cal, cast: PASEOS.slice(0, 3).map(P => P.c), ver: VER_PASEO(3), zoom: 1,
  on(t) { for (let j = 0; j < 3; j++) paseo(t, j, xPaseo(j, t) + 1.2); }, post() { for (let j = 0; j < 3; j++) correaPost(j); },
  cam: (t, u) => { const q = clamp(u / 0.3, 0, 1), m = 1 + 0.4 * (1 - (1 - q) ** 3) + 0.06 * Math.max(0, u - 0.3), a = 1.15 - 0.04 * u, R = 4.4 - 0.25 * u, h = 3.5 - 0.2 * u;
    const cx = -2.6 + 0.8 * t, cz = 0.5; return { pos: [cx + sin(a) * R, h, cz + cos(a) * R], look: [cx, 0.4, cz], fov: fovMag(54, m), roll: 0 }; } });
sfx(0.03, 'whoosh', 0.3);
// P2 · "…tienen un Tralalero de mascota…": de cerca, en 3/4, el primero caminando con sus zapatillas
plano({ t: T_TRA, set: cal, cast: [PASEOS[0].c, PASEOS[1].c], ver: VER_PASEO(2),
  on(t) { for (let j = 0; j < 2; j++) paseo(t, j, xPaseo(j, t) + 1.2); }, post() { for (let j = 0; j < 2; j++) correaPost(j); },
  cam: (t, u) => { const tr = T[0].g.position; return { pos: [tr.x + 1.05, 0.62, tr.z + 0.95 - 0.05 * u], look: [tr.x - 0.05, 0.45, tr.z], fov: fovMag(42, 1 + 0.08 * Math.max(0, u)), roll: 0.087 }; } });
// P3 · "…menos yo." (corte seco a Lola con Tito en el hombro, A CÁMARA; un Tralalero pasa atrás)
plano({ t: T_MENOS, set: cal, cast: [lola, PASEOS[3].c], ver: [tito.g, ...VER_PASEO(4).slice(6)],
  on(t, u) { lolaCalle(t, u > 0.35 ? 'aburrida' : 'neutral', { head: [0.02, 0, 0.06] }); paseo(t, 3, -1.6 + VEL * (t - T_MENOS), { dz: -0.9 }); },
  post(t) { titoHombro(t, { mira: [0.1, 0.2] }); correaPost(3); },
  cam: push(enc(LC, YL, { d: 1.9, lado: 0.12, fov: 42, arriba: 0.25 }), 0.10) });
// 1d · (voz original del meme, en el hueco después de "…menos yo"): un Tralalero en 3/4 que pasa, se da vuelta y canta, boca abierta
if (TVOZ[0] && TVOZ[0][0] < f(2).start) plano({ t: TVOZ[0][0] - 0.04, set: cal, cast: [PASEOS[3].c], ver: VER_PASEO(4).slice(6),
  on(t) { const t0 = TVOZ[0][0]; put(PASEOS[3].c, LC.x - 1.1, LC.z - 0.1, PI / 2 + 0.4); PASEOS[3].c.setFace('feliz'); PASEOS[3].c.pose({ ...ANIM.idle(t), armR: [-0.55, 0, -0.32] }); },
  post(t) { const tr = T[3], e = sm(t, TVOZ[0][0] - 0.04, TVOZ[0][0] + 0.25); trEn(tr, t, LC.x - 0.45, LC.z + 0.35, PI / 2 - 0.55 * e, { mira: [0.25 + 0.15 * sin(t * 6), 0], sonrisa: 0.4, salto: 0.03 * Math.abs(sin(t * 7)) }); correaPost(3); },
  cam: (t, u) => { const p = T[3].g.position; return { pos: [p.x + 0.85, 0.66, p.z + 1.55 - 0.08 * u], look: [p.x, 0.5, p.z], fov: 44 }; } });// 2 · "Yo tengo a Tito." (tres Tralaleros lo miran de arriba abajo)
const MIR = [{ tr: T[0], x: LC.x + 0.62, z: LC.z + 0.55 }, { tr: T[1], x: LC.x - 0.6, z: LC.z + 0.5 }, { tr: T[3], x: LC.x + 1.05, z: LC.z + 0.15 }];
const miran = (t, u, risa = 0) => MIR.forEach((m, j) => trEn(m.tr, t, m.x, m.z, hacia(m, LC) + 0.1 * sin(j * 2), { mira: [lerp(0.55, -0.25, sm(u, 0.1, 0.8)) * (risa ? 0.3 : 1), 0.1 * sin(t + j)], risa, k: j, sonrisa: 0.3 }));
plano({ t: f(2).start, set: cal, cast: [lola], ver: [tito.g, ...MIR.map(m => m.tr.g)],
  on(t) { lolaCalle(t, 'picara', { head: [0.05, 0.25, 0.05] }); }, post(t, u) { titoHombro(t, { mira: [0.05, 0] }); miran(t, u); },
  cam: cam2([LC.x - 0.3, 0.7, LC.z + 3.0], [LC.x, 0.8, LC.z], [LC.x - 0.28, 0.7, LC.z + 2.85], [LC.x, 0.81, LC.z], 44) });
// 3 · trío: TITO DA TRES ALETEOS (uno por huss) y Lola marca con tres palmadas. Nadie se impresiona.
const g3 = GS(3);
const palma = (t, gs) => gs.reduce((s, g) => Math.max(s, 1 - Math.abs(t - g) / 0.1), 0);
const aplaude = (t, gs) => { const c = clamp(palma(t, gs), 0, 1); return { armL: [-1.35, 0, lerp(0.42, -0.1, c)], armR: [-1.35, 0, lerp(-0.42, 0.1, c)] }; };
const aleteo = (t, gs) => gs.reduce((s, g) => s + bell(t, g - 0.05, g + 0.16), 0);
const cualG = (t, gs, a = 0.03) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
husses(2).forEach(g => { sfx(g, 'pop', 0.55); sfx(g + 0.03, 'puff', 0.3); });
plano({ t: g3[0], set: cal, cast: [lola], ver: [tito.g, ...MIR.map(m => m.tr.g), ...gL], zoom: 0.95,
  on(t) { put(lola, LC.x, LC.z, 0); lola.setFace('grito'); lola.pose({ ...ANIM.idle(t), ...aplaude(t, g3) }); },
  post(t) { titoHombro(t, { vuela: Math.min(1, aleteo(t, g3)), aleteo: 11, mira: [0.3, 0] }); tito.g.position.y += 0.05 * aleteo(t, g3); miran(t, 1); MIR.forEach(m => m.tr.anim(t, { sonrisa: 0.15, mira: [-0.1, 0], cola: 0.1 }));
    const j = cualG(t, g3); globos(t, j, g3); gL[j].rotateZ(j % 2 ? -0.087 : 0.087); },
  cam: enc(LC, YL, { d: 1.9, lado: 0.25, fov: 42, acerca: 0.1, arriba: 0.3 }) });
const T1_PLANO = g3[0];
/** Zoom-punch del huss (fórmula del nicho) y temblor (fracción del ancho). */
const punchHuss = (t, gs) => gs.reduce((m, g) => { const f = (t - g) * 30; if (f < 0) return m;
  const v = f < 4 ? 0.18 * (1 - (1 - f / 4) ** 3) : f < 10 ? 0.18 : f < 16 ? 0.18 - 0.10 * (f - 10) / 6 : 0.08; return Math.max(m, v); }, 0);
const temblor = (t, gs) => gs.reduce((s, g) => { const f = (t - g) * 30; return f >= 0 && f < 6 ? s + 0.015 * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : s; }, 0);
g3.forEach(g => sfx(g, 'tap', 0.5));

// ================================================ 4-10 · LOS TRALALEROS DEL PUEBLO ================================================
// 4 · "Se rieron de él." (tiburones riéndose con todos los dientes, zapatillas pataleando)
plano({ t: f(4).start, set: cal, cast: [], ver: [...MIR.map(m => m.tr.g), ...B.risa.slice(0, 3)],
  post(t) { MIR.forEach((m, j) => { trEn(m.tr, t, m.x, m.z, hacia(m, LC), { risa: 1, k: j * 1.7, walk: t * 2.2 + j * 0.3, swing: 0.25, mira: [0.2, 0] }); });
    B.risa.slice(0, 3).forEach((b, n) => pop(b, MIR[n].tr, t, f(4).start + 0.05 + 0.18 * n, Infinity, { punto: trCab(MIR[n].tr, _a), sube: 0.22, s: 0.75 })); },
  cam: cam2([LC.x + 0.36, 0.6, LC.z + 2.9], [LC.x + 0.36, 0.5, LC.z + 0.4], [LC.x + 0.36, 0.6, LC.z + 2.75], [LC.x + 0.36, 0.51, LC.z + 0.4], 54) });
sfx(f(4).start + 0.05, 'pop', 0.25); sfx(f(4).start + 0.25, 'pop', 0.25);
// 5 · "Un Tralalero hace todo corriendo." (cruza el cuadro como una bala; el sombrero de un vecino gira en el aire)
const VS = { x: -0.4, z: 0.1 }, T5 = mitad(5, 0.42);
plano({ t: f(5).start, set: cal, cast: [vec[4]], ver: [T[3].g, somb],
  on(t) { put(vec[4], VS.x, VS.z, 0.2); vec[4].setFace(t > T5 + 0.05 ? 'sorprendida' : 'feliz'); vec[4].pose({ ...ANIM.idle(t), head: [-0.1 * bell(t, T5, T5 + 0.6), -0.5 * sm(t, T5, T5 + 0.3), 0], armL: [-0.3 * sm(t, T5, T5 + 0.3), 0, 0.5 * sm(t, T5, T5 + 0.3)] }); },
  post(t) { const x = lerp(-5, 5, (t - T5 + 0.22) / 0.45); trEn(T[3], t, x, VS.z + 0.65, PI / 2, { walk: t * 7, corre: 1, swing: 0.6 });
    vec[4].headTop(_a); const v = Math.max(0, t - T5); if (v <= 0) { somb.position.copy(_a); somb.position.y -= 0.02; somb.rotation.set(0, 0.2, 0); }
    else { somb.position.set(_a.x + 0.7 * v, _a.y - 0.02 + 2.2 * v - 3.2 * v * v, _a.z + 0.3 * v); somb.rotation.set(5 * v, 14 * v, 3 * v); } somb.scale.setScalar(1.1); },
  cam: cam2([VS.x + 0.15, 0.95, VS.z + 2.7], [VS.x, 0.75, VS.z], [VS.x + 0.12, 0.94, VS.z + 2.55], [VS.x, 0.76, VS.z], 46) });
sfx(T5 - 0.1, 'whoosh', 0.5);
// 6 · cuadra: "El del panadero reparte el pan." (sale disparado con la canasta)  "En tres segundos." (vuelve derrapando; el panadero ni levantó la vista)
const PD = { x: -0.25, z: -0.75 }, TP0 = { x: -1.3, z: -0.25 }, T_EN3 = W(6, 'en', 'in');
const panaDiario = t => { put(pana, PD.x, PD.z, 0.15); pana.setFace('neutral'); pana.pose({ ...ANIM.idle(t), armL: [-1.25, 0, -0.18], armR: [-1.25, 0, 0.18], head: [0.32, 0, 0] }); };
const diarioPost = () => { pana.hand('L', _a); pana.hand('R', _b); _a.lerp(_b, 0.5); diario.position.set(_a.x, _a.y + 0.08, _a.z + 0.04); diario.rotation.set(-0.35, 0.15, 0); };
plano({ t: f(6).start, set: cua, cast: [pana], ver: [T[4].g, diario],
  on(t) { panaDiario(t); }, post(t, u) { diarioPost(); const v = sm(u, 0.25, 0.75), x = TP0.x + 6 * Math.pow(Math.max(0, u - 0.25) / 0.75, 1.6);
    trEn(T[4], t, x, TP0.z, PI / 2, { walk: t * (u > 0.25 ? 6 : 1.2), corre: v, swing: 0.6, sonrisa: 0.35 }); },
  cam: cam2([-0.6, 0.9, 2.4], [-0.6, 0.75, -0.4], [-0.55, 0.89, 2.25], [-0.55, 0.76, -0.4], 46) });
plano({ t: T_EN3, set: cua, cast: [pana], ver: [T[4].g, diario, polvo],
  on(t) { panaDiario(t); }, post(t, u) { diarioPost(); const e = 1 - Math.pow(1 - clamp(u / 0.45, 0, 1), 2.4), x = lerp(3.6, TP0.x + 0.2, e);
    trEn(T[4], t, x, TP0.z, -PI / 2 + 0.5 * bell(u, 0.3, 0.7), { walk: u < 0.45 ? t * 6 : null, corre: 1 - e, swing: 0.6, sonrisa: 0.35, mira: [0.1 * bell(u, 0.4, 0.8), 0] }); T[4].g.rotation.z = 0.25 * bell(u, 0.3, 0.6);
    polvoEn(t, T_EN3 + 0.3 * (f(6).end - T_EN3), TP0.x + 0.3, TP0.z, 1); },
  cam: cam2([TP0.x + 0.9, 0.7, TP0.z + 1.9], [TP0.x + 0.1, 0.55, TP0.z], [TP0.x + 0.85, 0.7, TP0.z + 1.8], [TP0.x + 0.1, 0.56, TP0.z], 46) });
sfx(f(6).start + 0.25 * (T_EN3 - f(6).start), 'whoosh', 0.45); sfx(T_EN3 + 0.3 * (f(6).end - T_EN3), 'roll', 0.35);
// 7 · plaza: "El de la alcaldesa le abre paso." (Tralalero de zapatillas doradas apartando vecinos; ella detrás, frente en alto)
const P7 = { x: -2.6, z: 3.2 };
plano({ t: f(7).start, set: plz, cast: [alc, vec[2], vec[5]], ver: [oro.g],
  on(t, u) { const x = P7.x + 1.3 * u; put(alc, x - 0.65, P7.z, PI / 2 - 0.15); alc.setFace('picara'); alc.pose({ ...ANIM.step(alc, x + 10), head: [-0.18, 0.1, 0] });
    [[vec[2], 0.75, -1], [vec[5], 1.3, 1]].forEach(([c, dx, s], j) => { const d = x + 0.4 - (P7.x + dx), emp = sm(d, -0.15, 0.25); put(c, P7.x + dx, P7.z + s * (0.35 + 0.55 * emp), PI - s * 0.6 * emp); c.setFace(emp > 0.2 ? 'sorprendida' : 'feliz');
      c.pose({ ...ANIM.idle(t, j), lean: -0.15 * emp, armL: [-0.6 * emp, 0, 0.4 * emp], armR: [-0.6 * emp, 0, -0.4 * emp] }); }); },
  post(t, u) { const x = P7.x + 1.3 * u + 0.15; trEn(oro, t, x, P7.z, PI / 2, { walk: trPaso(oro, x + 10), swing: 0.5, sonrisa: 0.5 }); oro.pecs.forEach(([p, sx]) => { p.rotation.z = sx * (1.1 + 0.25 * sin(t * 8)); }); },
  cam: cam2([P7.x + 3.3, 1.5, P7.z + 1.0], [P7.x + 0.5, 0.6, P7.z], [P7.x + 3.2, 1.48, P7.z + 0.95], [P7.x + 0.7, 0.61, P7.z], 46) });
// 8 · calle: "El del cartero lleva las cartas en la boca." (de cerca, el fajo entre los dientes)
plano({ t: f(8).start, set: cal, cast: [cart], ver: [T[5].g],
  on(t) { const x = -0.4 + VEL * (t - f(8).start); put(cart, x, -0.3, PI / 2); cart.setFace('feliz'); cart.pose({ ...ANIM.step(cart, x + 10), head: [0.05, 0.3, 0] }); },
  post(t) { const x = -0.4 + VEL * (t - f(8).start) + 0.45; trEn(T[5], t, x, 0.25, PI / 2, { walk: trPaso(T[5], x + 10), swing: 0.5, boca: 0.35, sonrisa: 0.35 }); },
  cam: (t, u) => { const p = T[5].g.position; return { pos: [p.x + 0.8, 0.62, p.z + 0.62], look: [p.x + 0.05, 0.56, p.z], fov: 40 }; } });
// 9 · "Llegan un poco mojadas." (un vecino abre un sobre babeado; cara de asco; gotas)
const V9 = { x: 2.6, z: -0.45 };
plano({ t: f(9).start, set: cal, cast: [vec[5]], ver: [sobreB, sp.mesh],
  entrar() { }, on(t, u) { put(vec[5], V9.x, V9.z, 0.15); vec[5].setFace(u > 0.3 ? 'enojada' : 'neutral'); vec[5].pose({ ...ANIM.idle(t), armL: [-1.25, 0, -0.12], armR: [-1.25 + 0.2 * sm(u, 0.1, 0.4), 0, 0.12], lean: -0.1 * sm(u, 0.3, 0.6), head: [0.25 - 0.15 * sm(u, 0.3, 0.6), 0.1, 0] }); },
  post(t, u) { vec[5].hand('L', _a); vec[5].hand('R', _b); _a.lerp(_b, 0.5); sobreB.position.set(_a.x, _a.y + 0.06, _a.z + 0.05); sobreB.rotation.set(-0.3, 0.1, 0.1 * sin(t * 3)); },
  cam: (t, u) => { vec[5].headTop(_a); return { pos: [_a.x + 0.25, _a.y - 0.2, _a.z + 1.15 - 0.06 * u], look: [_a.x, _a.y - 0.42, _a.z], fov: 42 }; } });
sp.goteo(f(9).start, f(9).end, [V9.x, 0.82, V9.z + 0.3], [0.08, 0.02, 0.03], { n: 26, hasta: f(10).start, piso: 0.01, s: 0.012 });
// 10 · "Tito no corre. Come migas." (picoteando en la vereda, tranquilísimo)
const TM = { x: 0.6, z: 0.6 };
plano({ t: f(10).start, set: cal, cast: [], ver: [tito.g, migas],
  post(t, u) { titoEn(t, TM.x, 0, TM.z, -0.6, { picotea: u > 0.45 ? 0.9 : 0, mira: [u > 0.45 ? 0 : 0.1, 0] }, 0.95); migas.position.set(TM.x - 0.06, 0.006, TM.z + 0.16); },
  cam: (t, u) => ({ pos: [TM.x - 0.45 + 0.06 * u, 0.2, TM.z + 0.65], look: [TM.x - 0.05, 0.13, TM.z + 0.05], fov: 40 }) });
sfx(mitad(10, 0.6), 'tap', 0.15); sfx(mitad(10, 0.8), 'tap', 0.15);

// ================================================ 11-13 · LA GRAN CARRERA SE ANUNCIA ================================================
const VER_CARR = [arco, cintaA, cintaB];
const carreraOn = () => { arco.position.set(0, 0, 0); cinta(0); };
// 11 · "El domingo era la Gran Carrera." (el arco con el cartel, banderines, la cinta)
plano({ t: f(11).start, set: plz, cast: [], ver: VER_CARR, on() { carreraOn(); },
  cam: (t, u) => ({ pos: [3.3, 1.5, 0.9 - 0.2 * u], look: [0, 1.75, -0.2], fov: 46 }) });
sfx(f(11).start + 0.05, 'whoosh', 0.25);
// 12 · "El que gana corta la cinta." (la alcaldesa muestra la tijera gigante)
const AL = { x: -0.15, z: -1.3 };                                  // la alcaldesa, adentro de la pista, junto al poste
const tijEnMano = (c, a = 0, rx = 0) => { c.hand('R', _a); tijera.position.copy(_a); tijera.rotation.set(rx, c.root.rotation.y, 0.25); tijera.userData.abre(a); };
plano({ t: f(12).start, set: plz, cast: [alc], ver: [...VER_CARR, tijera],
  on(t, u) { carreraOn(); put(alc, AL.x + 0.5, AL.z + 0.2, 0.9); alc.setFace('feliz'); alc.pose({ ...ANIM.idle(t), armR: [-0.4 - 2.0 * sm(u, 0.05, 0.4), 0, -0.15] }); },
  post(t, u) { tijEnMano(alc, 0.5 + 0.5 * sin(t * 9) * sm(u, 0.4, 0.6), 0); },
  cam: (t, u) => { alc.headTop(_a); return { pos: [_a.x + 1.75, _a.y - 0.15, _a.z + 1.2 - 0.06 * u], look: [_a.x, _a.y - 0.3, _a.z], fov: 46 }; } });
sfx(mitad(12, 0.5), 'clang', 0.3);
// 13 · "Y ese domingo, casi pierdo a Tito para siempre." flash: puntito gris volando lejos sobre las lomas (de noche) · Lola gritando en la plaza vacía · Lola seria, A CÁMARA
const T13b = mitad(13, 0.3), T13c = mitad(13, 0.56);
plano({ t: f(13).start, set: afu, cast: [], ver: [tito.g], velo: [azul, 0.55], luna: [0.5, 0.55],
  post(t, u) { titoEn(t, 1.2 + 1.5 * u, 4.2 + 0.2 * sin(t * 3), 16, 0.3, { vuela: 1, aleteo: 9 }, 1.2); },
  cam: (t, u) => ({ pos: [-0.5, 1.6, 3.5], look: [1.0 + 0.6 * u, 3.2, 16], fov: 44 }) });
sfx(f(13).start, 'whoosh', 0.35);
plano({ t: T13b, set: plz, cast: [lola], ver: [...VER_CARR],
  on(t) { carreraOn(); put(lola, 1.6, 1.3, -0.4); lola.setFace('grito'); lola.pose({ ...ANIM.idle(t), ...poseLlamar(t, 1), head: [-0.35, 0, 0] }); },
  cam: (t, u) => ({ pos: [1.6 + 1.6, 2.6, 1.3 + 2.4], look: [1.4, 0.6, 1.0], fov: 48 }) });
plano({ t: T13c, set: plz, cast: [lola], ver: [],
  on(t) { put(lola, 1.6, 1.3, 0); lola.setFace('triste'); lola.pose(lolaIdle(t, { head: [0.03, 0, 0.04] })); },
  cam: enc({ x: 1.6, z: 1.3 }, YL, { d: 1.5, lado: 0.05, fov: 40, arriba: 0.3 }) });

// ================================================ 14-21 · UNO ================================================
// la puerta de la casa de Lola, con lluvia (cuadra)
const UD = { x: PU.x + 0.05, y: 0.14, z: -0.85 };                // Uno sentado en el escalón de abajo
const LD = { x: PU.x, y: 0.27, z: PU.z + 0.18 };                 // Lola en el umbral
const unoPuerta = (u, t, o = {}) => trEn(u, t, UD.x, UD.z, o.yaw ?? 0, { sentado: 1, mira: [0.25, 0], sonrisa: 0.12, cola: 0.15, ...o }, UD.y);
const VER_PUERTA = [hoja, hueco];
// 14 · "El lunes, en mi puerta, había uno." (un Tralalero flaco, sentado, mojado)
plano({ t: f(14).start, set: cua, cast: [], ver: [uno0.g, ...VER_PUERTA], velo: [gris, 0.3], lluvia: 1,
  on() { puerta(0); }, post(t) { unoPuerta(uno0, t, { mira: [0.35, 0.15 * sin(t * 0.8)] }); },
  cam: cam2([PU.x + 1.4, 1.0, 1.9], [PU.x, 0.75, -0.9], [PU.x + 1.3, 0.97, 1.75], [PU.x, 0.76, -0.9], 44) });
sfx(f(14).start + 0.1, 'hiss', 0.3);
// 15 · "Sin dueño. Una zapatilla sola." (los pies: la zapatilla rota y el pie descalzo)
plano({ t: f(15).start, set: cua, cast: [], ver: [uno0.g, ...VER_PUERTA], velo: [gris, 0.3], lluvia: 0.8,
  on() { puerta(0); }, post(t) { unoPuerta(uno0, t, { mira: [0.3, 0] }); },
  cam: (t, u) => { uno0.zapa.L.getWorldPosition(_a); return { pos: [_a.x + 0.3 - 0.04 * u, _a.y + 0.14, _a.z + 0.5], look: [_a.x - 0.05, _a.y + 0.02, _a.z], fov: 40 }; } });
// 16 · "Le dije que no. Ya tengo mascota." (Lola le cierra la puerta despacio, con culpa)
plano({ t: f(16).start, set: cua, cast: [lola], ver: [uno0.g, tito.g, ...VER_PUERTA], velo: [gris, 0.25], lluvia: 0.8,
  on(t, u) { puerta(1 - 0.85 * sm(u, 0.35, 1)); put(lola, LD.x, LD.z, 0, LD.y); lola.setFace(u > 0.4 ? 'triste' : 'neutral'); lola.pose(lolaIdle(t, { armR: [-0.9, 0, -0.35], head: [0.25, 0, 0.05] })); lola.root.visible = hoja.rotation.y < -0.25; },
  post(t) { unoPuerta(uno0, t, { mira: [0.5, 0], yaw: PI + 0.2 }); titoHombro(t, { mira: [0.3, 0.3] }); tito.g.visible = lola.root.visible; },
  cam: cam2([PU.x + 1.2, 0.95, 1.3], [PU.x - 0.1, 0.8, PU.z], [PU.x + 1.15, 0.94, 1.25], [PU.x - 0.1, 0.8, PU.z], 48) });
sfx(f(16).end - 0.15, 'thud', 0.3);
// 17 · "Lo dejé en la plaza." (Lola se va; Uno sentado junto al banco)  "Volvió." (abre la puerta y ahí está)  "En el bingo." "Volvió."
const T17 = [f(17).start, W(17, 'volvio', 'he', 0, 0), W(17, 'en', 'the', 1, 1), W(17, 'volvio', 'back', 1, 0)];
const PB = { x: -3.3, z: -0.5 };                                   // junto al banco de la plaza
plano({ t: T17[0], set: plz, cast: [lola], ver: [uno0.g],
  on(t, u) { const x = PB.x + 0.6 + 1.4 * u; put(lola, x, PB.z + 0.6, PI / 2 + 0.3); lola.setFace('aburrida'); lola.pose({ ...ANIM.step(lola, x + 10), head: [0, -0.5, 0] }); },
  post(t) { trEn(uno0, t, PB.x, PB.z, 0.6, { sentado: 1, mira: [0.2, 0.5], sonrisa: 0.1 }); },
  cam: cam2([PB.x + 3.0, 0.95, PB.z + 1.6], [PB.x + 0.9, 0.6, PB.z + 0.3], [PB.x + 3.1, 0.93, PB.z + 1.5], [PB.x + 1.1, 0.61, PB.z + 0.3], 46) });
const puertaAbre = (n) => plano({ t: T17[n], set: cua, cast: [lola], ver: [uno0.g, ...VER_PUERTA], velo: [gris, 0.25], lluvia: 0.8,
  on(t, u) { puerta(sm(u, 0, 0.35)); put(lola, LD.x, LD.z, 0, LD.y); lola.setFace(u > 0.3 ? (n === 3 ? 'aburrida' : 'sorprendida') : 'neutral'); lola.pose(lolaIdle(t, { armR: [-0.9, 0, -0.35], head: [0.3, 0, 0] })); lola.root.visible = hoja.rotation.y < -0.25; },
  post(t) { unoPuerta(uno0, t, { mira: [0.5, 0], yaw: PI - 0.15 * (n - 2) }); },
  cam: n === 1 ? cam2([PU.x + 0.75, 0.55, 0.35], [PU.x, 0.95, PU.z], [PU.x + 0.7, 0.55, 0.3], [PU.x, 0.95, PU.z], 46)
    : cam2([PU.x + 0.4, 1.0, 1.0], [PU.x, 0.75, PU.z], [PU.x + 0.38, 0.98, 0.95], [PU.x, 0.76, PU.z], 46) });
puertaAbre(1);
const MB = bin.anchors.mesa;
plano({ t: T17[2], set: bin, cast: [lola, sen, vec[6]], ver: [uno0.g],
  on(t, u) { const x = MB.x + 0.9 + 1.0 * u; put(lola, x, MB.z + 1.0, PI / 2 + 0.2); lola.setFace('aburrida'); lola.pose({ ...ANIM.step(lola, x + 10), head: [0, -0.4, 0] });
    put(sen, MB.x - 0.4, MB.z - 0.65, 0); sen.setFace('sorprendida'); sen.pose(ANIM.idle(t)); put(vec[6], MB.x + 0.7, MB.z - 0.6, -0.3); vec[6].setFace('feliz'); vec[6].pose(ANIM.idle(t, 1)); },
  post(t) { trEn(uno0, t, MB.x + 0.3, MB.z + 0.75, PI + 0.3, { sentado: 1, mira: [0.15, 0.4], sonrisa: 0.1 }); },
  cam: cam2([MB.x + 2.4, 1.2, MB.z + 3.0], [MB.x + 0.9, 0.55, MB.z + 0.8], [MB.x + 2.45, 1.18, MB.z + 2.9], [MB.x + 1.0, 0.56, MB.z + 0.8], 50) });
puertaAbre(3);
T17.slice(1).forEach(g => sfx(g, 'whoosh', 0.2));
// 18 · cuarto: "A la tercera, estaba en mi cama." (acostado con la cabeza en la almohada; la zapatilla en la mesa de luz)
const ALM = { x: -1.95, y: 0.6, z: -1.0 };                        // la almohada
const UA = { x: -1.4, y: 0.65, z: ALM.z + 0.55 };                // Uno acostado (origen en los pies)
const ML = { x: -0.25, y: 0.41, z: -1.66 };                       // la mesa de luz
plano({ t: f(18).start, set: cuD, cast: [], ver: [uno0.g, zapSuelta],
  post(t, u) { trAcostado(uno0, t, UA.x, UA.y, UA.z, { mira: [0, 0] }); uno0.zapa.L.visible = false; zapSuelta.position.set(ML.x + 0.05, ML.y + 0.02, ML.z + 0.05); zapSuelta.rotation.set(0, 0.6, 0); zapSuelta.scale.setScalar(1.15); },
  cam: cam2([0.55, 1.4, 1.05], [-1.15, 0.58, -1.0], [0.5, 1.37, 1.0], [-1.2, 0.58, -1.0], 48) });
// 19 · "Le puse Uno." (Lola le escribe UNO en la zapatilla con un marcador)  "Por la zapatilla." (la zapatilla con UNO, de cerca)
const T_POR = W(19, 'por', 'because');
const LZ = { x: 1.05, z: -0.2 };                                 // Lola en cuclillas junto a Uno (sentado en el piso)
const UZ = { x: 0.55, z: -0.15 };
plano({ t: f(19).start, set: cuD, cast: [lola], ver: [uno0.g],
  on(t, u) { put(lola, LZ.x, LZ.z, -PI / 2 - 0.2, -0.12); lola.setFace('picara'); marcador.visible = true; const w = sin(t * 16) * 0.05;
    lola.pose(lolaIdle(t, { legL: [-1.3, 0, 0.05], legR: [0.15, 0, -0.05], crouch: 0.2, armR: [-1.1 + w, 0, 0.1 + w], armL: [-0.4, 0, 0.1], head: [0.4, 0, 0], lean: 0.2 })); },
  post(t) { trEn(uno0, t, UZ.x, UZ.z, PI / 2, { sentado: 1, mira: [-0.2, -0.4], sonrisa: 0.4 }); },
  cam: cam2([UZ.x - 0.6, 0.85, LZ.z + 1.5], [LZ.x - 0.25, 0.42, LZ.z - 0.05], [UZ.x - 0.55, 0.83, LZ.z + 1.42], [LZ.x - 0.25, 0.43, LZ.z - 0.05], 46) });
plano({ t: T_POR, set: cuD, cast: [], ver: [uno.g],
  post(t) { trEn(uno, t, UZ.x, UZ.z, 0.3, { mira: [-0.3, 0], sonrisa: 0.5 }); },
  cam: (t, u) => { uno.zapa.L.getWorldPosition(_a); return { pos: [_a.x + 0.5 - 0.04 * u, _a.y + 0.16, _a.z + 0.25], look: [_a.x, _a.y + 0.02, _a.z], fov: 40 }; } });
sfx(f(19).start + 0.2, 'tap', 0.15); sfx(f(19).start + 0.45, 'tap', 0.15);
// 20 · "Tito no dijo nada." (de espaldas en el marco de la ventana, las plumas infladas)  "Se mudó a la ventana."
const VEN = { x: 0.67, y: 0.95, z: -1.8 };                       // el alféizar de la ventana del cuarto
const titoVentana = (t, o = {}, inf = 1) => { titoEn(t, VEN.x, VEN.y, VEN.z, o.yaw ?? PI, { mira: [0.15, 0], ...o }, 0.95); tito.cuerpo.scale.set(1 + 0.18 * inf, 1 + 0.1 * inf, 1 + 0.12 * inf); };
const T_SEMUDO = W(20, 'se', 'he');
plano({ t: f(20).start, set: cuD, cast: [], ver: [tito.g],
  post(t, u) { titoVentana(t, {}, sm(u, 0.1, 0.5)); },
  cam: (t, u) => ({ pos: [VEN.x + 0.35, VEN.y + 0.3, VEN.z + 0.95 - 0.06 * u], look: [VEN.x, VEN.y + 0.15, VEN.z], fov: 40 }) });
plano({ t: T_SEMUDO, set: cuD, cast: [lola], ver: [tito.g, uno.g],
  on(t) { put(lola, -0.6, -0.2, 0.6); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [0, 0.45, 0] })); },
  post(t) { titoVentana(t, { yaw: PI - 0.4 }); trEn(uno, t, -0.95, -0.85, 0.5, { mira: [0.2, 0.3], sonrisa: 0.4 }); },
  cam: cam2([1.6, 1.25, 1.5], [0.1, 0.9, -1.4], [1.5, 1.22, 1.4], [0.15, 0.9, -1.4], 46) });
// 21 · "Como tu hermano cuando llegó el bebé." (Uno le pasa la aleta por la cabeza; Tito se corre un paso, ofendido) [COMPARTIBLE]
plano({ t: f(21).start, set: cuD, cast: [], ver: [tito.g, uno.g],
  post(t, u) { const e = sm(u, 0.45, 0.7); titoEn(t, VEN.x - 0.12 - 0.22 * e, VEN.y, VEN.z + 0.02, PI / 2 + 0.3 - 0.9 * e, { mira: [0.1 - 0.25 * e, 0.2], camina: e > 0 && e < 1 ? u * 4 : null }, 0.95); tito.cuerpo.scale.set(1.15, 1.08, 1.1);
    trEn(uno, t, VEN.x - 0.62, VEN.z + 0.42, PI * 0.75, { mira: [-0.35, 0], sonrisa: 0.5 }); const pc = uno.pecs.find(([p, sx]) => sx < 0)[0]; pc.rotation.z = -(0.45 + 1.15 * bell(u, 0.05, 0.55)); pc.rotation.x = 0.1 - 0.5 * bell(u, 0.05, 0.55); },
  cam: (t, u) => ({ pos: [VEN.x + 0.75, VEN.y + 0.1, VEN.z + 1.6 - 0.06 * u], look: [VEN.x - 0.3, VEN.y - 0.08, VEN.z + 0.2], fov: 44 }) });

// ================================================ 22-27 · EL ENTRENAMIENTO ================================================
// en la vereda frente a la casa de Lola (cuadra): la línea de tiza; Tito mira desde la ventana del cuarto, arriba
const VL = cua.anchors.ventanaLola;                               // ventana del cuarto (frente)
const LT = { x: 3.0, z: 0.25 }, UT = { x: 3.65, z: 0.3 };         // Lola y Uno en la largada (miran a -x)
const tizaEn = () => { tiza.position.set(LT.x - 0.35, 0.002, 0.3); tiza.rotation.set(0, 0, 0); };
const titoArriba = (t, o = {}) => titoEn(t, VL.x - 0.35, VL.y - 0.62, VL.z + 0.22, -0.3, { mira: [-0.35, -0.4], ...o }, 1.0);
// 22 · "Uno no sabía correr con una zapatilla." (intenta arrancar y se tambalea)  "Igual entrenamos." (Lola en la línea con la soga)
const T_IGUAL = W(22, 'igual', 'we');
plano({ t: f(22).start, set: cua, cast: [], ver: [uno.g, tiza],
  on() { tizaEn(); }, post(t, u) { const w = sin(t * 9); trEn(uno, t, UT.x - 0.25 * u, UT.z, -PI / 2, { walk: t * 1.4, swing: 0.35, mira: [0, 0], sonrisa: 0.25 }); uno.g.rotation.z = 0.28 * w; uno.g.position.y = 0.02 * Math.abs(w); },
  cam: cam2([UT.x - 1.2, 0.55, UT.z + 1.15], [UT.x, 0.42, UT.z], [UT.x - 1.15, 0.55, UT.z + 1.05], [UT.x - 0.1, 0.43, UT.z], 44) });
plano({ t: T_IGUAL, set: cua, cast: [lola], ver: [uno.g, tiza, soga],
  on(t) { tizaEn(); put(lola, LT.x, LT.z, -PI / 2); lola.setFace('picara'); lola.pose(lolaIdle(t, { armL: [-0.3, 0, 0.3], armR: [-0.3, 0, -0.3] })); },
  post(t) { sogaEn(lola, 0, 1); trEn(uno, t, UT.x, UT.z, -PI / 2, { mira: [0.1, 0.3], sonrisa: 0.4 }); },
  cam: cam2([LT.x - 1.6, 0.95, LT.z + 1.7], [LT.x + 0.3, 0.6, LT.z], [LT.x - 1.5, 0.93, LT.z + 1.6], [LT.x + 0.3, 0.61, LT.z], 46) });
// 23 · trío: TRES SALTOS DE SOGA de Lola; al lado, Uno los copia con tres saltitos torcidos en un pie. Tito mira desde la ventana, de reojo.
const g23 = GS(23), V23 = 4;
const ph23 = t => -2 * PI * vueltasTrio(t, g23, V23);
const saltoUno = (t, gs) => saltitoHuss(t, gs, { alto: 0.1, sube: 0.12, cae: 0.1, aplaste: 0 });
trioHuss(22, { set: cua, cast: [lola], ver: [uno.g, tiza, soga, tito.g, ...gL] }, [
  cam2([LT.x - 1.4, 0.7, LT.z + 1.5], [LT.x + 0.3, 0.6, LT.z], [LT.x - 1.35, 0.7, LT.z + 1.42], [LT.x + 0.3, 0.6, LT.z], 46),
  cam2([UT.x - 0.75, 0.32, UT.z + 0.85], [UT.x, 0.32, UT.z], [UT.x - 0.72, 0.32, UT.z + 0.8], [UT.x, 0.33, UT.z], 42),
  cam2([LT.x + 0.3, 0.8, LT.z + 3.6], [LT.x + 0.4, 1.7, LT.z - 1.0], [LT.x + 0.3, 0.8, LT.z + 3.45], [LT.x + 0.4, 1.72, LT.z - 1.0], 54),
], (t, j) => { tizaEn(); put(lola, LT.x, LT.z, -PI / 2); lola.setFace('grito'); lola.pose(saltaTrio(t, g23, ph23(t))); },
(t, j) => { sogaEn(lola, ph23(t), colgar(t, g23)); const s = saltoUno(t, g23);
  trEn(uno, t, UT.x, UT.z, -PI / 2 + 0.25 * sin(t * 7), { mira: [0.1, 0], sonrisa: 0.6, salto: s.y }); uno.g.rotation.z = 0.25 + 0.12 * sin(t * 11); uno.patas.R.cad.rotation.x = -0.8;
  titoArriba(t, { mira: [-0.45, j === 2 ? -0.7 : -0.2] }); globos(t, j, g23); });
g23.forEach(g => sfx(g, 'thud', 0.4));
// 24 · "Primer intento: dio vueltas en círculo." (pivotea sobre la zapatilla y gira como trompo)
plano({ t: f(24).start, set: cua, cast: [lola], ver: [uno.g, tiza],
  on(t) { tizaEn(); put(lola, LT.x + 0.15, LT.z - 0.1, -PI / 2 + 0.5); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { head: [0.1, 0.4 * sin(t * 6), 0] })); },
  post(t, u) { trEn(uno, t, LT.x - 0.5, LT.z + 0.2, -PI / 2 + 14 * u * u + 3 * u, { walk: t * 4, swing: 0.4, sonrisa: 0.6 }); uno.g.rotation.z = 0.15 * sin(t * 20); },
  cam: cam2([LT.x - 0.1, 1.5, LT.z + 3.1], [LT.x - 0.2, 0.45, LT.z], [LT.x - 0.1, 1.47, LT.z + 3.0], [LT.x - 0.2, 0.46, LT.z], 46) });
for (let n = 0; n < 4; n++) sfx(mitad(24, 0.2 + n * 0.18), 'whoosh', 0.12);
// 25 · plaza: "Segundo: de cabeza a la fuente." (splash; Uno sale feliz del agua; Lola empapada)
const FU = { x: -1.3, z: -3.6 + 1.55 };                         // borde de la fuente, del lado de la cámara
const T25 = mitad(25, 0.32);
plano({ t: f(25).start, set: plz, cast: [lola], ver: [uno.g, sp.mesh],
  on(t, u) { put(lola, FU.x + 0.7, FU.z + 0.75, -0.6); lola.setFace(t > T25 + 0.1 ? 'enojada' : 'sorprendida'); lola.pose(lolaIdle(t, { armL: [-0.2, 0, 0.5 * sm(t, T25, T25 + 0.2)], armR: [-0.2, 0, -0.5 * sm(t, T25, T25 + 0.2)], head: [0.1, 0, 0] })); },
  post(t, u) { const a = clamp((t - (T25 - 0.35)) / 0.35, 0, 1);
    if (t < T25) trEn(uno, t, lerp(FU.x + 0.3, FU.x, a), FU.z - 0.25 * a, PI + 0.3, { corre: 1, walk: t * 5, salto: 0.5 * sin(PI * a) }, 0.0), uno.g.rotation.x = 1.2 * a;
    else { trEn(uno, t, FU.x + 0.2, FU.z - 0.7, 0.5, { sonrisa: 0.9, risa: 0.4, mira: [0.3, 0] }, 0.0); } },
  cam: cam2([FU.x + 2.2, 1.25, FU.z + 2.4], [FU.x + 0.35, 0.6, FU.z - 0.1], [FU.x + 2.1, 1.22, FU.z + 2.3], [FU.x + 0.35, 0.61, FU.z - 0.1], 48) });
sp.lanzar(T25, [FU.x + 0.2, 0.48, FU.z - 0.7], { n: 60, fuerza: 1.4, r: 0.25, hasta: f(26).start });
sp.goteo(T25 + 0.25, f(25).end, [FU.x + 0.7, 0.75, FU.z + 0.75], [0.15, 0.25, 0.08], { n: 30, hasta: f(26).start, piso: 0.01 });
sfx(T25, 'splash', 0.7);
// 26 · cuadra: "Tercero, mejor no cuento." (Uno estampado contra la vidriera de la panadería; el panadero detrás, en la puerta)
const VI = cua.anchors.vidriera;                                 // centro de la vidriera
plano({ t: f(26).start, set: cua, cast: [pana], ver: [uno.g],
  on(t) { put(pana, VI.x + 1.25, -0.95, -0.5); pana.setFace('sorprendida'); pana.pose(lolaIdle(t, { head: [0, -0.4, 0] })); },
  post(t, u) { trEn(uno, t, VI.x + 0.1, VI.z + 0.2, 0, { mira: [0.2, 0], sonrisa: 0.2 }, 0.42); uno.g.scale.set(1.12, 1.0, 0.55); uno.g.position.y = 0.62 - 0.05 * u; },
  cam: (t, u) => ({ pos: [VI.x + 0.25, 1.15, VI.z + 1.5 - 0.1 * u], look: [VI.x - 0.05, 1.05, VI.z], fov: 42 }) });
sfx(f(26).start + 0.02, 'thud', 0.5);
// 27 · plaza: "Ese no corre ni con dos," (la alcaldesa pasa con su Tralalero de zapatillas doradas)  "dijo la alcaldesa." (los vecinos se ríen)
const T_DIJO = W(27, 'dijo', 'said');
const P27 = { x: 1.2, z: 2.6 };
plano({ t: f(27).start, set: plz, cast: [alc], ver: [oro.g, B.ese],
  on(t, u) { const x = P27.x - 0.9 * u; put(alc, x, P27.z, -PI / 2 + 0.25); alc.setFace('picara'); alc.pose({ ...ANIM.step(alc, 10 - x), armR: [-1.3, 0, -0.2], head: [-0.1, 0.4, 0] }); },
  post(t, u) { const x = P27.x - 0.9 * u - 0.55; trEn(oro, t, x, P27.z + 0.35, -PI / 2, { walk: trPaso(oro, 10 - x), swing: 0.5, sonrisa: 0.5 }); pop(B.ese, alc, t, f(27).start + 0.05, Infinity, { sube: 0.02, s: ES ? 0.62 : 0.47, lado: ES ? 0.25 : 0.12 }); },
  cam: (t, u) => { alc.headTop(_a); return { pos: [_a.x - 1.1, _a.y - 0.25, _a.z + 1.75], look: [_a.x - 0.2, _a.y - 0.25, _a.z], fov: 46 }; } });
const RIEN = [vec[0], vec[1], pana, sen];
const rien = (t, cs, x0, z0, yaw = 0) => cs.forEach((c, j) => { put(c, x0 + (j - 1.5) * 0.62, z0 + 0.25 * (j % 2), yaw + 0.25 * (1.5 - j)); c.setFace('risa'); const b = Math.abs(sin(t * 9 + j));
  c.pose({ ...ANIM.idle(t, j), armR: [-0.5 - 0.4 * b, 0, 0.4], armL: [-0.3, 0, -0.2], lean: 0.12 * b, head: [0.1 * b, 0, 0.06 * sin(t * 4 + j)] }); });
plano({ t: T_DIJO, set: plz, cast: RIEN, ver: B.risa,
  on(t) { rien(t, RIEN, -1.2, 1.3, 0); }, post(t) { B.risa.forEach((b, n) => pop(b, RIEN[n], t, T_DIJO + 0.08 + 0.12 * n, Infinity, { sube: 0.08, s: 0.75 })); },
  cam: cam2([-1.1, 1.25, 3.7], [-1.2, 0.95, 1.3], [-1.1, 1.23, 3.5], [-1.2, 0.96, 1.3], 46) });
for (let n = 0; n < 3; n++) sfx(T_DIJO + 0.08 + 0.12 * n, 'pop', 0.18);

// ================================================ 28-33 · LA NOCHE ANTES Y EL DOMINGO VACÍO ================================================
const LS = { x: -0.72, y: 0.52, z: -0.5 };                      // Lola sentada en el borde de la cama (mira a +z)
const SENT = { legL: [-1.5, 0, 0.12], legR: [-1.5, 0, -0.12] };
const sentadaCama = (c, t, cara0, extra = {}, p = LS, yaw = 0) => { put(c, p.x, p.z, yaw, p.y - c.dims.leg * 0.92); c.setFace(cara0); c.pose({ ...ANIM.idle(t), ...SENT, armL: [-0.3, 0, 0.25], armR: [-0.3, 0, -0.25], ...extra }); };
// 28 · "La noche antes, Uno se durmió en mi almohada." (Uno ocupa toda la almohada; Lola lo deja)
plano({ t: f(28).start, set: cuN, cast: [lolaPij], ver: [uno.g],
  on(t) { sentadaCama(lolaPij, t, 'feliz', { head: [0.15, -0.6, 0.05] }); }, post(t) { trAcostado(uno, t, UA.x, UA.y, UA.z, {}); },
  cam: cam2([UA.x + 1.2, 1.45, UA.z + 2.1], [UA.x + 0.05, 0.62, UA.z + 0.0], [UA.x + 1.15, 1.42, UA.z + 2.0], [UA.x + 0.05, 0.63, UA.z + 0.0], 50) });
// 29 · "Donde duerme Tito." (Tito llega desde la ventana, ve el lugar ocupado y se queda quieto)
const CAB = { x: -2.3, y: 0.86, z: -1.0 };                      // el respaldo de la cama
plano({ t: f(29).start, set: cuN, cast: [], ver: [uno.g, tito.g],
  post(t, u) { trAcostado(uno, t, UA.x, UA.y, UA.z, {}); const e = sm(u, 0, 0.4); titoEn(t, lerp(CAB.x + 0.9, CAB.x, e), CAB.y + 0.35 * (1 - e) * (1 - e) + 0.02, lerp(CAB.z - 0.6, CAB.z, e), PI / 2, { vuela: 1 - e, aleteo: 9, mira: [0.35 * sm(u, 0.4, 0.6), 0] }, 0.95); },
  cam: (t, u) => ({ pos: [-0.55, 1.4, 0.55 - 0.05 * u], look: [CAB.x + 0.4, 0.75, CAB.z], fov: 44 }) });
sfx(f(29).start + 0.05, 'whoosh', 0.2);
// 30 · "A la mañana, la ventana estaba vacía." (dos plumas en el marco)
plano({ t: f(30).start, set: cuD, cast: [], ver: [plumas],
  post() { plumas.position.set(VEN.x - 0.1, VEN.y + 0.005, VEN.z + 0.02); },
  cam: (t, u) => ({ pos: [VEN.x + 0.15, VEN.y + 0.35, VEN.z + 1.0 - 0.1 * u], look: [VEN.x, VEN.y + 0.2, VEN.z], fov: 40 }) });
// 31 · "Tito se había ido." (Lola en camisón, mirando el cielo por la ventana)
plano({ t: f(31).start, set: cuD, cast: [lolaPij], ver: [plumas],
  on(t) { put(lolaPij, VEN.x + 0.05, VEN.z + 0.85, PI); lolaPij.setFace('triste'); lolaPij.pose(lolaIdle(t, { head: [-0.3, 0, 0], armL: [-0.9, 0, 0.1], armR: [-0.9, 0, -0.1] })); },
  post() { plumas.position.set(VEN.x - 0.1, VEN.y + 0.005, VEN.z + 0.02); },
  cam: (t, u) => { lolaPij.headTop(_a); return { pos: [VEN.x - 0.6, _a.y - 0.22, VEN.z + 0.2 + 0.03 * u], look: [_a.x, _a.y - 0.32, _a.z], fov: 46 }; } });
// 32 · "Lo busqué por todo el pueblo." (tres planos rápidos, cada vez más despeinada)
const R32 = [f(32).start, mitad(32, 0.34), mitad(32, 0.67)];
const busca = (c, t, n) => { c.setFace(['sorprendida', 'triste', 'grito'][n]); c.pose({ ...ANIM.idle(t, n), ...poseLlamar(t, 1), head: [-0.3, 0.3 * sin(t * 3 + n), 0.1 * n] }); };
plano({ t: R32[0], set: cal, cast: [lola], ver: [], on(t, u) { put(lola, -0.6 + 0.5 * u, 0.3, PI / 2 + 0.6); busca(lola, t, 0); },
  cam: cam2([1.6, 0.95, 0.9], [-0.3, 0.75, 0.1], [1.55, 0.93, 0.88], [-0.25, 0.75, 0.1], 46) });
plano({ t: R32[1], set: bin, cast: [lola], ver: [], on(t) { put(lola, MB.x + 1.2, MB.z + 1.1, -0.5); busca(lola, t, 1); },
  cam: cam2([MB.x + 0.4, 1.1, MB.z + 2.6], [MB.x + 1.1, 0.8, MB.z + 1.0], [MB.x + 0.45, 1.08, MB.z + 2.5], [MB.x + 1.1, 0.81, MB.z + 1.0], 46) });
plano({ t: R32[2], set: cua, cast: [lola], ver: [], on(t) { put(lola, -1.6, 0.25, 0.3); busca(lola, t, 2); },
  cam: enc({ x: -1.6, z: 0.25 }, YL, { d: 1.6, yaw: 0.3, lado: 0.1, fov: 42, arriba: 0.3 }) });
// 33 · "Nada." (Lola sola en el techo, el viento)
const LTE = { x: 0.4, z: RZ + 0.2 };
plano({ t: f(33).start, set: teD, cast: [lola], ver: [],
  on(t) { put(lola, LTE.x, LTE.z, 0.35, RT); lola.setFace('triste'); lola.pose(lolaIdle(t, { head: [-0.15, 0, 0.04 * sin(t * 3)] })); },
  cam: (t, u) => ({ pos: [LTE.x + 2.6 - 0.3 * u, RT + 1.3, LTE.z + 3.0], look: [LTE.x, RT + 0.6, LTE.z], fov: 48 }) });
sfx(f(33).start, 'hiss', 0.25);

// ================================================ 34-40 · LA CARRERA ================================================
// el público: afuera de la pista, frente a la línea; cada uno con su Tralalero hasta la largada
const PUB = [vec[0], vec[1], sen, pana, vec[3], vec[5], cart, vec[6]];
const PUBP = PUB.map((c, j) => { const th = THL - 0.62 + j * 0.18, r = 5.3 + 0.45 * (j % 2); return { ...pista(th, r), th }; });
const publico = (t, cara = 'feliz', pose = () => ({}), quien = PUB) => PUB.forEach((c, j) => { if (!quien.includes(c)) return; const p = PUBP[j]; put(c, p.x, p.z, hacia(p, pista(THL, RP)) + 0.12 * sin(j * 2.1));
  c.setFace(typeof cara === 'function' ? cara(j) : cara); c.pose({ ...ANIM.idle(t, j * 1.3), ...pose(j) }); });
// corredores: en la grilla de largada (th apenas antes de la línea), cada uno en su carril
const CORR = [T[0], T[1], T[2], T[3], T[4], T[5], oro];
const RC = j => 3.0 + 0.16 * j;
const grilla = (t, estira = 0) => CORR.forEach((tr, j) => { const p = pista(THL - 0.14 - 0.05 * (j % 2), RC(j)); trEn(tr, t, p.x, p.z, rumbo(THL), { k: j, sonrisa: 0.4, salto: estira * 0.04 * Math.max(0, sin(t * 8 + j * 1.7)), mira: [0.1 * sin(t + j), 0] });
  if (estira) { const pt = tr.patas[(j % 2) ? 'L' : 'R']; pt.cad.rotation.x = -0.9 * Math.max(0, sin(t * 3 + j)); } });
const VER_RACE = [...VER_CARR, ...CORR.map(tr => tr.g)];
// 34 · "Y era domingo." (plaza llena; banderines; Tralaleros estirando las patas)
plano({ t: f(34).start, set: plz, cast: PUB, ver: VER_RACE,
  on(t) { carreraOn(); publico(t); }, post(t) { grilla(t, 1); },
  cam: cam2([-1.6, 2.3, -2.3], [0.6, 0.5, 0.3], [-1.55, 2.25, -2.2], [0.6, 0.52, 0.3], 52) });
sfx(f(34).start + 0.05, 'riser', 0.2);
// 35 · "Fui igual. Con Uno." (Lola y Uno llegan a la largada; Uno con la zapatilla sola)
const LLX = pista(THL - 0.3, 4.25), UNX = pista(THL - 0.22, 3.9);
plano({ t: f(35).start, set: plz, cast: [lola], ver: [...VER_RACE, uno.g],
  on(t, u) { carreraOn(); const x = LLX.x + 1.0 * (1 - u); put(lola, x, LLX.z + 0.2, -PI / 2 + 0.2); lola.setFace('picara'); lola.pose({ ...ANIM.step(lola, 10 - x), head: [0, 0.2, 0] }); },
  post(t, u) { grilla(t, 1); const x = UNX.x + 1.0 * (1 - u); trEn(uno, t, x, UNX.z, -PI / 2 + 0.2, { walk: trPaso(uno, 10 - x), swing: 0.4, sonrisa: 0.4 }); uno.g.rotation.z = 0.12 * sin(t * 9); },
  cam: (t, u) => ({ pos: [LLX.x - 1.7, 0.95, LLX.z + 1.6], look: [LLX.x - 0.1, 0.6, LLX.z - 0.1], fov: 44 }) });
// 36 · "Preguntaron por Tito." (la señora del bingo pregunta)  "Dije que estaba en casa." (Lola sonríe forzado)
const T_DIJE = W(36, 'dije', 'i');
const SB = { x: LLX.x + 0.55, z: LLX.z + 0.75 };
plano({ t: f(36).start, set: plz, cast: [lola, sen], ver: [B.donde, uno.g, ...VER_CARR],
  on(t) { carreraOn(); put(lola, LLX.x, LLX.z + 0.2, hacia(LLX, SB)); lola.setFace('neutral'); lola.pose(lolaIdle(t, { head: [-0.1, 0, 0] })); put(sen, SB.x, SB.z, hacia(SB, LLX)); sen.setFace('feliz'); sen.pose({ ...ANIM.talk(t), lean: 0.12 }); },
  post(t) { trEn(uno, t, UNX.x, UNX.z, -PI / 2 + 0.2, { sonrisa: 0.3 }); pop(B.donde, sen, t, f(36).start + 0.08, Infinity, { sube: 0.05, s: 0.8 }); },
  cam: (t, u) => { sen.headTop(_a); const dx = LLX.x - SB.x, dz = LLX.z + 0.2 - SB.z, L = Math.hypot(dx, dz); return { pos: [LLX.x + dx / L * 0.9 + dz / L * 0.75, _a.y - 0.15, LLX.z + 0.2 + dz / L * 0.9 - dx / L * 0.75], look: [_a.x, _a.y - 0.35, _a.z], fov: 44 }; } });
plano({ t: T_DIJE, set: plz, cast: [lola], ver: [...VER_CARR],
  on(t) { carreraOn(); put(lola, LLX.x, LLX.z + 0.2, hacia(LLX, SB)); lola.setFace('feliz'); lola.pose(lolaIdle(t, { head: [0.05, 0, 0.12], armL: [0.1, 0, 0.2], armR: [0.1, 0, -0.2], y: 0.004 * sin(t * 30) })); },
  cam: (t, u) => { lola.headTop(_a); const y = lola.root.rotation.y; return { pos: [_a.x + sin(y) * 1.2, _a.y - 0.12, _a.z + cos(y) * 1.2], look: [_a.x, _a.y - 0.36, _a.z], fov: 40 }; } });
// 37 · "Mentira." (Lola mira el cielo vacío; A CÁMARA)
plano({ t: f(37).start, set: plz, cast: [lola], ver: [...VER_CARR],
  on(t, u) { carreraOn(); put(lola, LLX.x, LLX.z + 0.2, 0.6); lola.setFace('triste'); lola.pose(lolaIdle(t, { head: [-0.3 * (1 - sm(u, 0.35, 0.7)), 0, 0.04] })); },
  cam: (t, u) => { lola.headTop(_a); const y = 0.6; return { pos: [_a.x + sin(y) * 1.15, _a.y - 0.4, _a.z + cos(y) * 1.15], look: [_a.x, _a.y - 0.2, _a.z], fov: 44 }; } });
// 38 · "Largaron." (la alcaldesa baja el banderín; Tralaleros disparados, polvo, chirridos)
const T38 = mitad(38, 0.25);
const largada = (t, t0, quien = CORR) => quien.forEach((tr, j) => { const d = Math.max(0, t - t0), v = 3.6 + 0.25 * (j % 3), th = THL - 0.14 - 0.05 * (j % 2) + (v * d * Math.min(1, d / 0.3 + 0.2)) / RC(j);
  const p = pista(th, RC(j)); trEn(tr, t, p.x, p.z, rumbo(th), { walk: d > 0 ? t * 6 + j : null, corre: d > 0 ? 1 : 0, swing: 0.6, sonrisa: 0.45, k: j }); });
plano({ t: f(38).start, set: plz, cast: [alc], ver: [...VER_RACE, bandera, polvo],
  on(t) { carreraOn(); put(alc, AL.x, AL.z, PI / 2); alc.setFace('grito'); alc.pose({ ...ANIM.idle(t), armR: [0, 0, -2.6 + 1.9 * sm(t, T38 - 0.12, T38)] }); },
  post(t) { largada(t, T38); alc.hand('R', _a); bandera.position.copy(_a); bandera.rotation.set(0, PI / 2, 0); bandera.rotation.z = -1.0 * sm(t, T38 - 0.12, T38); polvoEn(t, T38, 0.3, -0.1, 1); },
  cam: cam2([1.9, 0.95, 1.9], [-0.5, 0.6, -0.8], [1.8, 0.93, 1.85], [-0.5, 0.61, -0.8], 56) });
sfx(T38, 'whoosh', 0.55); sfx(T38 + 0.05, 'boom', 0.25);
// 38b · (voz original del meme): de cerca, un Tralalero que corre y canta con la boca abierta
if (TVOZ[1] && TVOZ[1][0] > f(38).start && TVOZ[1][0] < f(39).start) plano({ t: TVOZ[1][0] - 0.04, set: plz, cast: [], ver: [...VER_RACE, polvo],
  on() { carreraOn(); }, post(t) { largada(t, T38); polvoEn(t, T38, 0.3, -0.1, 1); },
  cam: (t, u) => { const p = T[1].g.position, y = T[1].g.rotation.y; return { pos: [p.x + sin(y + 0.9) * 2.1, 0.85, p.z + cos(y + 0.9) * 2.1], look: [p.x, 0.5, p.z], fov: 46 }; } });// 39 · "Uno saltaba en un pie." (a los saltitos)  "Último." (los demás ya doblan la curva)
const T_ULT = W(39, 'ultimo', 'dead');
const saltitos = (t, f0 = 3.2) => { const ph = (t * f0) % 1; return 0.07 * sin(PI * ph); };
const unoSaltando = (t, x, z, yaw, u = uno) => { trEn(u, t, x, z, yaw, { salto: saltitos(t), mira: [0.1, 0], sonrisa: 0.55 }); u.g.rotation.z = 0.18 + 0.06 * sin(t * 6.4); u.patas.R.cad.rotation.x = -0.7; };
plano({ t: f(39).start, set: plz, cast: [], ver: [...VER_CARR, uno.g],
  post(t, u) { carreraOn(); const th = THL - 0.22 + 0.12 * u, p = pista(th, 3.9); unoSaltando(t, p.x, p.z, rumbo(th)); },
  cam: (t, u) => { const p = uno.g.position; return { pos: [p.x + 1.1, 0.5, p.z + 0.9], look: [p.x, 0.42, p.z], fov: 42 }; } });
plano({ t: T_ULT, set: plz, cast: [], ver: [...VER_RACE, uno.g],
  post(t, u) { carreraOn(); largada(t, T38); const th = THL - 0.1 + 0.12 * u, p = pista(th, 3.9); unoSaltando(t, p.x, p.z, rumbo(th)); },
  cam: (t, u) => { const p = uno.g.position; return { pos: [p.x + 1.3, 0.85, p.z + 1.6], look: [p.x - 2.5, 0.45, p.z - 2.0], fov: 46 }; } });
// 40 · "Todos se reían." (público señalando; el panadero llora de risa)
plano({ t: f(40).start, set: plz, cast: PUB.slice(0, 5), ver: B.risa,
  on(t) { publico(t, 'risa', j => { const b = Math.abs(sin(t * 9 + j)); return j === 3 ? { lean: 0.25 * b, armL: [-2.2, 0, -0.4], armR: [-2.2, 0, 0.4], head: [0.2 * b, 0, 0] } : { ...ANIM.point(t), lean: 0.1 * b }; }, PUB.slice(0, 5)); },
  post(t) { B.risa.forEach((b, n) => pop(b, PUB[n], t, f(40).start + 0.05 + 0.12 * n, Infinity, { sube: 0.08, s: 0.75 })); },
  cam: (t, u) => { const p = PUBP[2]; return { pos: [p.x - 0.4, 1.35, p.z - 3.0], look: [p.x + 0.3, 0.95, p.z], fov: 50 }; } });
sp.goteo(f(40).start + 0.2, f(40).end, [PUBP[3].x, 1.2, PUBP[3].z - 0.1], [0.06, 0.02, 0.03], { n: 10, hasta: f(41).start, piso: 0.01 });

// ================================================ 41-48 · TITO VUELVE ================================================
const THC = THL + 0.62;                                        // la primera curva
const UC = pista(THC, 3.9);
// 41 · "Y en la primera curva, Uno se frenó." (clava el pie y se queda quieto)
plano({ t: f(41).start, set: plz, cast: [], ver: [uno.g, polvo],
  post(t, u) { const th = THC - 0.25 * (1 - sm(u, 0, 0.55)), p = pista(th, 3.9); if (u < 0.55) unoSaltando(t, p.x, p.z, rumbo(th)); else { trEn(uno, t, UC.x, UC.z, rumbo(THC), { mira: [0.2, 0], sonrisa: 0.2 }); uno.g.rotation.z = 0.1 * Math.exp(-8 * (u - 0.55)); }
    polvoEn(t, mitad(41, 0.55), UC.x, UC.z, -0.3); },
  cam: (t, u) => ({ pos: [UC.x + 1.4, 0.55, UC.z + 1.0], look: [UC.x + 0.1, 0.45, UC.z], fov: 44 }) });
// 42 · "Miraba para arriba." (la cabeza alzada, la aleta señalando el cielo)
const unoMira = (t, u = uno, extra = {}) => { trEn(u, t, UC.x, UC.z, rumbo(THC) + 0.6, { mira: [0.9, 0], sonrisa: 0.15, ...extra }); const pc = u.pecs.find(([p, sx]) => sx > 0)[0]; pc.rotation.set(-1.2, 0, 1.6); };
plano({ t: f(42).start, set: plz, cast: [], ver: [uno.g],
  post(t) { unoMira(t); }, cam: (t, u) => ({ pos: [UC.x + 0.6, 0.25, UC.z + 0.9 - 0.06 * u], look: [UC.x, 0.75, UC.z], fov: 44 }) });
// 43 · "Algo bajaba del cielo. Chiquito." (un punto gris en el cielo con algo blanco colgando)
const titoZapa = (t, x, y, z, yaw, esc = 0.9, cansado = 1) => { titoEn(t, x, y, z, yaw, { vuela: 1, aleteo: lerp(9, 5, cansado), mira: [0.25, 0] }, esc);
  tito.g.updateMatrixWorld(true); _a.set(0, -0.02, 0.02); tito.g.localToWorld(_a); zapSuelta.position.set(_a.x, _a.y - 0.13 * esc, _a.z); zapSuelta.rotation.set(0.3 + 0.15 * sin(t * 3), yaw + 0.4, 0.2 * sin(t * 2.3)); zapSuelta.scale.setScalar(1.15 * esc); };
plano({ t: f(43).start, set: plz, cast: [], ver: [tito.g, zapSuelta],
  post(t, u) { titoZapa(t, UC.x - 1.0, 6.5 - 1.2 * u, UC.z - 4.0, 0.4, 1.4); },
  cam: (t, u) => ({ pos: [UC.x + 0.5, 0.4, UC.z + 0.7], look: [UC.x - 0.9, 6.2 - 1.0 * u, UC.z - 4.0], fov: 40 }) });
// 44 · "Era Tito." (Lola se lleva las manos a la boca)
const LE = pista(THC - 0.1, 4.55);
plano({ t: f(44).start, set: plz, cast: [lola], ver: [],
  on(t, u) { put(lola, LE.x, LE.z, rumbo(THC) + 0.9); lola.setFace('sorprendida'); const e = sm(u, 0, 0.35); lola.pose(lolaIdle(t, { armL: [-2.5 * e, 0, -0.35 * e], armR: [-2.5 * e, 0, 0.35 * e], head: [-0.35, 0, 0] })); },
  cam: (t, u) => { lola.headTop(_a); const y = lola.root.rotation.y; return { pos: [_a.x + sin(y) * 1.9, _a.y - 0.35, _a.z + cos(y) * 1.9], look: [_a.x, _a.y - 0.42, _a.z], fov: 46 }; } });
sfx(f(44).start + 0.05, 'whoosh', 0.2);
// 45 · "Traía una zapatilla. La otra." (baja agotado con una zapatilla rota en las patas, igual a la de Uno)
plano({ t: f(45).start, set: plz, cast: [], ver: [tito.g, zapSuelta, uno.g],
  post(t, u) { titoZapa(t, UC.x + 0.15, 1.9 - 0.75 * u, UC.z + 0.25, rumbo(THC) + PI * 0.6, 1.0, 1); unoMira(t, uno, { mira: [0.55, 0] }); },
  cam: (t, u) => ({ pos: [UC.x + 1.5, 1.3, UC.z + 1.8], look: [UC.x + 0.1, 1.45 - 0.6 * u, UC.z + 0.2], fov: 52 }) });
// 46 · "La había buscado toda la noche. En las lomas." (inserto, el flash de la 13 entero: de noche, bajo la luna, tirando de un cordón enganchado en un arbusto)
const AR = { x: -1.0, z: 3.2 };
const T_LOMAS = W(46, 'en', 'in', 0, 0);
const tironeo = t => Math.max(0, sin(t * 7));
const loma46 = (t) => { arbusto.position.set(AR.x, 0, AR.z); arbusto.rotation.y = 0.4; const tz = tironeo(t);
  titoEn(t, AR.x + 0.55 + 0.04 * tz, 0, AR.z + 0.35, -PI / 2 - 0.5, { picotea: 0, mira: [-0.35 + 0.25 * tz, 0], vuela: 0.25 * tz, aleteo: 7 }, 1.0); tito.cuerpo.rotation.x = -0.25 * tz;
  zapSuelta.position.set(AR.x + 0.32, 0.0, AR.z + 0.32); zapSuelta.rotation.set(0, 0.5, 0.15); zapSuelta.scale.setScalar(1.15);
  tito.hd.updateMatrixWorld(true); _a.set(0, 0.03, 0.1); tito.hd.localToWorld(_a); tensarCordon(_b.set(AR.x + 0.36, 0.08, AR.z + 0.34), _a.clone(), 0.02 * (1 - tz)); };
plano({ t: f(46).start, set: afu, cast: [], ver: [tito.g, zapSuelta, arbusto, cordon], velo: [azul, 0.38], luna: [0.35, 0.6],
  post(t) { loma46(t); }, cam: (t, u) => ({ pos: [AR.x + 0.55, 0.42, AR.z + 1.45 - 0.08 * u], look: [AR.x + 0.45, 0.22, AR.z + 0.3], fov: 44 }) });
plano({ t: T_LOMAS, set: afu, cast: [], ver: [tito.g, zapSuelta, arbusto, cordon], velo: [azul, 0.5], luna: [-0.3, 0.55],
  post(t) { loma46(t); }, cam: (t, u) => ({ pos: [AR.x + 0.4, 0.75, AR.z - 1.9], look: [AR.x + 0.2, 0.9, AR.z + 6], fov: 46 }) });
sfx(f(46).start + 0.1, 'whoosh', 0.2);
// 47 · "La soltó en mi mano." (la zapatilla cae en la mano de Lola)  "Y se durmió." (aterriza en el hombro y se duerme de una)
const T_YSE = W(47, 'y', 'and', 0, 0);
plano({ t: f(47).start, set: plz, cast: [lola], ver: [tito.g, zapSuelta],
  on(t) { put(lola, LE.x, LE.z, rumbo(THC) + 0.9); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { armR: [-1.3, 0, -0.1], armL: [-0.3, 0, 0.1], head: [0.1, 0, 0] })); },
  post(t, u) { lola.hand('R', _b); const e = sm(u, 0, 0.6); titoEn(t, _b.x + 0.05, _b.y + 0.55 - 0.25 * e, _b.z + 0.05, lola.root.rotation.y + PI, { vuela: 1, aleteo: 6, mira: [0.3, 0] }, 0.85);
    zapSuelta.position.set(_b.x, _b.y + 0.42 * (1 - e) + 0.03, _b.z); zapSuelta.rotation.set(0, lola.root.rotation.y, 0); zapSuelta.scale.setScalar(1.0); },
  cam: (t, u) => { lola.hand('R', _a); const y = lola.root.rotation.y; return { pos: [_a.x + sin(y) * 1.8 + 0.2, _a.y + 0.35, _a.z + cos(y) * 1.8], look: [_a.x, _a.y + 0.22, _a.z], fov: 46 }; } });
plano({ t: T_YSE, set: plz, cast: [lola], ver: [tito.g, zapSuelta],
  on(t) { put(lola, LE.x, LE.z, rumbo(THC) + 0.9); lola.setFace('feliz'); lola.pose(lolaIdle(t, { armR: [-1.0, 0, -0.1], head: [0.1, 0.35, 0.1] })); },
  post(t, u) { titoHombro(t, { mira: [-0.5, 0] }); tito.hd.scale.y = 1; tito.cuerpo.scale.set(1.08, 0.95, 1.05); lola.hand('R', _b); zapSuelta.position.set(_b.x, _b.y + 0.03, _b.z); zapSuelta.rotation.set(0, lola.root.rotation.y, 0); zapSuelta.scale.setScalar(1.0); },
  cam: (t, u) => { titoCab(_a); const y = lola.root.rotation.y + 0.5; return { pos: [_a.x + sin(y) * 0.75, _a.y + 0.05, _a.z + cos(y) * 0.75], look: [_a.x, _a.y - 0.12, _a.z], fov: 40 }; } });
// 48 · "Se la até a Uno." (Lola de rodillas frente al pie descalzo de Uno)
const LK = pista(THC - 0.05, 4.35);
const lolaRodillas = (t, cara0, extra = {}) => { put(lola, LK.x, LK.z, hacia(LK, UC), -0.14); lola.setFace(cara0); lola.pose(lolaIdle(t, { legL: [-1.4, 0, 0.05], legR: [0.2, 0, -0.05], crouch: 0.2, armL: [-1.1, 0, -0.15], armR: [-1.1, 0, 0.15], head: [0.4, 0, 0], lean: 0.2, ...extra })); };
const camAtar = (d = 1.6, h = 0.75, ly = 0.4) => { const m = { x: (UC.x + LK.x) / 2, z: (UC.z + LK.z) / 2 }, tx = -sin(THC), tz = cos(THC); return { pos: [m.x - tx * d, h, m.z - tz * d], look: [m.x, ly, m.z], fov: 46 }; };
const unoDePie = (t, u = uno, extra = {}) => trEn(u, t, UC.x, UC.z, hacia(UC, LK), { mira: [-0.3, 0], sonrisa: 0.4, ...extra });
plano({ t: f(48).start, set: plz, cast: [lola], ver: [uno.g, tito.g],
  on(t) { lolaRodillas(t, 'feliz'); }, post(t) { unoDePie(t); titoHombro(t, { mira: [-0.5, 0] }); tito.cuerpo.scale.set(1.08, 0.95, 1.05); },
  cam: (t, u) => camAtar(1.7 - 0.1 * u) });
// 49 · trío: Lola tira del cordón tres veces (nudo, nudo, moño); en el 3.º, Uno ya tiene las dos
const g49 = GS(49);
const tiron = (t, gs) => gs.reduce((s, g) => s + bell(t, g - 0.06, g + 0.1), 0);
trioHuss(48, { set: plz, cast: [lola], ver: [uno.g, uno2.g, tito.g, ...gL] }, [
  (t) => { uno.zapa.R.getWorldPosition(_a); return { pos: [_a.x + 0.35, _a.y + 0.3, _a.z + 0.35], look: [_a.x, _a.y + 0.05, _a.z], fov: 42 }; },
  (t) => camAtar(1.5, 0.6, 0.45),
  (t) => camAtar(-1.6, 0.8, 0.4),
], (t, j) => { const tr = tiron(t, g49); lolaRodillas(t, 'grito', { armL: [-1.0 - 0.6 * tr, 0, -0.15], armR: [-1.0 - 0.6 * tr, 0, 0.15], lean: 0.2 - 0.12 * tr, head: [0.3, 0, 0] }); },
(t, j) => { const dos = t >= g49[2] - 0.02; uno.g.visible = !dos; uno2.g.visible = dos; unoDePie(t, dos ? uno2 : uno, { sonrisa: dos ? 0.8 : 0.4 }); titoHombro(t, { mira: [-0.5, 0] }); tito.cuerpo.scale.set(1.08, 0.95, 1.05); globos(t, j, g49); });
g49.forEach(g => sfx(g, 'tap', 0.55));

// ================================================ 50-58 · UNO CORRE (Y SE FRENA) ================================================
// 50 · "Y Uno corrió." (sale disparado con las dos zapatillas: chirrido doble)
const corre = (t, u2, th, r = 3.9, extra = {}) => { const p = pista(th, r); trEn(u2, t, p.x, p.z, rumbo(th), { walk: t * 6.5, corre: 1, swing: 0.62, sonrisa: 0.85, ...extra }); };
plano({ t: f(50).start, set: plz, cast: [lola], ver: [uno2.g, tito.g],
  on(t) { lolaRodillas(t, 'sorprendida', { armL: [-0.4, 0, 0.3], armR: [-0.4, 0, -0.3], head: [0.0, 0.5, 0] }); },
  post(t, u) { corre(t, uno2, THC + 1.4 * Math.pow(u, 1.5)); titoHombro(t, { mira: [-0.5, 0] }); },
  cam: (t, u) => { const p = pista(THC + 0.9, 5.4); return { pos: [p.x, 0.8, p.z], look: [uno2.g.position.x, 0.45, uno2.g.position.z], fov: 48 }; } });
sfx(f(50).start + 0.05, 'whoosh', 0.55);
// 50b · (voz original del meme): Uno corre con las dos zapatillas y canta, de cerca en 3/4
if (TVOZ[2] && TVOZ[2][0] > f(50).start && TVOZ[2][0] < f(51).start) plano({ t: TVOZ[2][0] - 0.04, set: plz, cast: [], ver: [uno2.g],
  post(t, u) { corre(t, uno2, THC + 1.0 + 0.9 * u); },
  cam: (t, u) => { const p = uno2.g.position, y = uno2.g.rotation.y; return { pos: [p.x + sin(y - 0.75) * 1.6, 0.85, p.z + cos(y - 0.75) * 1.6], look: [p.x, 0.5, p.z], fov: 46 }; } });// 51 · "Pasó a todos." "Al del panadero." "Al de la alcaldesa." (uno, dos, cinco; las doradas quedan atrás)
const T51 = [f(51).start, W(51, 'al', 'the', 0, 0), W(51, 'al', 'the', 1, 1)];
const peloton = (t, th0, quien, dv = 0.35) => quien.forEach((tr, j) => { corre(t, tr, th0 + 0.09 * j, RC(j % 4), { sonrisa: 0.3, k: j }); });
plano({ t: T51[0], set: plz, cast: [], ver: [uno2.g, T[0].g, T[1].g, T[2].g],
  post(t, u) { const th0 = PI * 1.5; peloton(t, th0, [T[0], T[1], T[2]]); corre(t, uno2, th0 - 0.25 + 0.6 * u, 3.55); polvoEn(t, T51[0] - 0.4, pista(th0, 3.6).x, pista(th0, 3.6).z, 1); },
  cam: (t, u) => { const p = pista(PI * 1.5 + 0.1, 5.6); return { pos: [p.x, 0.7, p.z], look: [pista(PI * 1.5 + 0.15 * u, 3.5).x, 0.45, pista(PI * 1.5, 3.5).z], fov: 50 }; } });
plano({ t: T51[1], set: plz, cast: [], ver: [uno2.g, T[4].g, T[3].g],
  post(t, u) { const th0 = PI * 1.75; corre(t, T[4], th0, 3.3, { sonrisa: 0.1 }); corre(t, T[3], th0 + 0.15, 3.5); corre(t, uno2, th0 - 0.2 + 0.5 * u, 3.85); T[4].g.rotation.y += 0.4 * sm(u, 0.4, 0.7); },
  cam: (t, u) => { const p = uno2.g.position; return { pos: [p.x + 0.4, 0.62, p.z - 1.1], look: [p.x - 0.6, 0.48, p.z + 0.3], fov: 46 }; } });
plano({ t: T51[2], set: plz, cast: [], ver: [uno2.g, oro.g],
  post(t, u) { const th0 = PI * 2.15; corre(t, oro, th0, 3.4, { sonrisa: 0.0, mira: [0, 0.4 * sm(u, 0.3, 0.6)] }); corre(t, uno2, th0 - 0.18 + 0.4 * u, 3.85); },
  cam: (t, u) => { const p = oro.g.position; return { pos: [p.x + 0.2, 0.25, p.z - 1.0], look: [p.x - 0.2, 0.18, p.z + 0.6], fov: 44 }; } });
T51.forEach(g => sfx(g, 'whoosh', 0.3));
// 52 · "Llegó a la cinta…" (la cinta a un metro; la alcaldesa con la tijera, boquiabierta)
plano({ t: f(52).start, set: plz, cast: [alc], ver: [...VER_CARR, uno2.g, tijera],
  on(t) { carreraOn(); put(alc, AL.x + 0.35, AL.z - 0.1, 0.75); alc.setFace('sorprendida'); alc.pose({ ...ANIM.idle(t), armR: [-1.4, 0, -0.15] }); },
  post(t, u) { tijEnMano(alc, 0.8, -0.4); corre(t, uno2, THL + 2 * PI - 0.32 + 0.16 * u, 3.85); },
  cam: (t, u) => ({ pos: [-1.5, 0.8, 1.1], look: [0.7, 0.55, -0.3], fov: 54 }) });
// 53 · "…y se frenó." (clava los frenos a centímetros; los demás pasan de largo y cortan la cinta)
const T53 = mitad(53, 0.5);
const frenado = pista(THL - 0.07, 3.85);
plano({ t: f(53).start, set: plz, cast: [], ver: [...VER_CARR, uno2.g, T[0].g, T[1].g, oro.g, polvo, confeti],
  on(t) { cinta(sm(t, T53, T53 + 0.15)); },
  post(t, u) { trEn(uno2, t, frenado.x, frenado.z, rumbo(THL - 0.07), { mira: [0.1, 0], sonrisa: 0.4 }); uno2.g.rotation.z = -0.15 * Math.exp(-6 * u); uno2.cuerpo.rotation.x += 0.35 * Math.exp(-6 * u);
    [T[0], T[1], oro].forEach((tr, j) => { const th = THL - 0.5 + (t - T53) * 1.4 + 0.12 * j; corre(t, tr, th, 3.25 + 0.2 * j); }); polvoEn(t, f(53).start, frenado.x, frenado.z, 1); confetiEn(t, T53, 0, -0.1, 2.0); },
  cam: (t, u) => ({ pos: [-1.6, 0.42, 1.4], look: [0.4, 0.45, -0.2], fov: 48 }) });
sfx(f(53).start + 0.02, 'roll', 0.4); sfx(T53, 'pop', 0.4);
// 54 · "Se dio vuelta y volvió." (desanda la pista contra la corriente)  "Hasta nosotros." (llega frente a Lola)
const T_HASTA = W(54, 'hasta', 'to');
plano({ t: f(54).start, set: plz, cast: [], ver: [...VER_CARR, uno2.g, T[2].g, T[3].g, T[4].g, confeti],
  on() { cinta(1); },
  post(t, u) { const th = THL - 0.07 - 0.9 * sm(u, 0.15, 1); const p = pista(th, 3.85); trEn(uno2, t, p.x, p.z, rumbo(th) + PI * sm(u, 0, 0.2), { walk: u > 0.15 ? t * 6 : null, corre: 1, swing: 0.6, sonrisa: 0.7 });
    [T[2], T[3], T[4]].forEach((tr, j) => corre(t, tr, THL - 1.0 + (u * 0.9) + 0.15 * j, 3.3 + 0.18 * j)); confetiEn(t, T53, 0, -0.1, 2.0); },
  cam: (t, u) => ({ pos: [3.2, 0.9, 1.3], look: [1.2, 0.5, -0.8], fov: 48 }) });
const LF = pista(THL - 0.75, 4.3), UF = pista(THL - 0.72, 3.65);    // Lola espera en la primera parte de la pista (lado +x)
plano({ t: T_HASTA, set: plz, cast: [lola], ver: [uno2.g, tito.g, confeti],
  on(t, u) { put(lola, LF.x, LF.z, hacia(LF, UF)); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { head: [0.15, 0, 0] })); },
  post(t, u) { const e = sm(u, 0, 0.7); trEn(uno2, t, lerp(UF.x - 0.8, UF.x, e), lerp(UF.z - 1.2, UF.z, e), hacia(UF, LF) * e + (1 - e) * (hacia(UF, LF) + 0.4), { walk: e < 1 ? t * 5 : null, corre: 1 - e, swing: 0.5, sonrisa: 0.7 });
    titoHombro(t, { mira: [-0.5, 0] }); tito.cuerpo.scale.set(1.08, 0.95, 1.05); confetiEn(t, T53, 0, -0.1, 2.0); },
  cam: (t, u) => { const m = { x: (LF.x + UF.x) / 2, z: (LF.z + UF.z) / 2 }, y = hacia(LF, UF) + PI / 2; return { pos: [m.x + sin(y) * 2.3, 0.9, m.z + cos(y) * 2.3], look: [m.x, 0.55, m.z], fov: 48 }; } });
// 55 · "Se agachó." "Y Tito se subió a su cabeza." (despierto, salta del hombro de Lola a la cabeza de Uno)
const T_YTITO = W(55, 'y', 'and', 0, 0);
const unoAgachado = (t, a = 1) => { trEn(uno2, t, UF.x, UF.z, hacia(UF, LF), { mira: [-0.35 * a, 0], sonrisa: 0.6, sentado: 0.45 * a }); };
plano({ t: f(55).start, set: plz, cast: [lola], ver: [uno2.g, tito.g],
  on(t) { put(lola, LF.x, LF.z, hacia(LF, UF)); lola.setFace('feliz'); lola.pose(lolaIdle(t, { head: [0.25, 0, 0] })); },
  post(t, u) { unoAgachado(t, sm(u, 0, 0.6)); titoHombro(t, { mira: [-0.2, 0] }); },
  cam: (t, u) => { const m = { x: (LF.x + UF.x) / 2, z: (LF.z + UF.z) / 2 }, y = hacia(LF, UF) - PI / 2; return { pos: [m.x + sin(y) * 1.4, 0.6, m.z + cos(y) * 1.4], look: [m.x, 0.6, m.z], fov: 44 }; } });
const titoEnUno = (t, u2 = uno2, o = {}) => { trCab(u2, _a); tito.g.position.copy(_a); tito.g.rotation.set(0, u2.g.rotation.y + (o.giro ?? 0), 0); tito.g.scale.setScalar(o.esc ?? 0.75); titoAnim(t, { mira: [0.1, 0], ...o.an }); };
plano({ t: T_YTITO, set: plz, cast: [lola], ver: [uno2.g, tito.g],
  on(t) { put(lola, LF.x, LF.z, hacia(LF, UF)); lola.setFace('risa'); lola.pose(lolaIdle(t, { head: [0.2, 0, 0] })); },
  post(t, u) { unoAgachado(t, 1); const e = sm(u, 0.05, 0.55); posar(tito, lola, 'hombroL'); _b.copy(tito.g.position); trCab(uno2, _a);
    if (e < 1) { tito.g.position.lerpVectors(_b, _a, e); tito.g.position.y += 0.35 * sin(PI * e); tito.g.rotation.set(0, hacia(_b, _a), 0); tito.g.scale.setScalar(0.78); titoAnim(t, { vuela: bell(e, 0, 1) > 0.2 ? 1 : 0, aleteo: 10 }); }
    else titoEnUno(t, uno2, { an: { mira: [0.1, 0] } }); },
  cam: (t, u) => { trCab(uno2, _a); const y = hacia(UF, LF) + 1.2; return { pos: [_a.x + sin(y) * 0.95, _a.y + 0.15, _a.z + cos(y) * 0.95], look: [_a.x, _a.y + 0.02, _a.z], fov: 42 }; } });
sfx(T_YTITO + 0.1, 'whoosh', 0.2);
// 56 · "Perdimos. Últimos." (los tres cruzan la línea caminando, entre el confeti que ya cae al piso)
const camino = (t, u, xs) => { const th = THL - 0.35 + 0.5 * u; const p = pista(th, 4.0), q = pista(th - 0.06, 3.6);
  put(lola, p.x, p.z, rumbo(th)); lola.setFace('feliz'); lola.pose({ ...ANIM.step(lola, th * 4 * 2), head: [0, -0.3, 0] });
  trEn(uno2, t, q.x, q.z, rumbo(th - 0.06), { walk: trPaso(uno2, th * 3.6 * 2), swing: 0.45, sonrisa: 0.7 }); };
plano({ t: f(56).start, set: plz, cast: [lola], ver: [...VER_CARR, uno2.g, tito.g, confeti],
  on(t, u) { cinta(1); camino(t, u); }, post(t) { titoEnUno(t); confetiEn(t, T53 - 30, 0, -0.1, 2.4); },
  cam: (t, u) => ({ pos: [-1.9, 0.95, 1.6], look: [0.3, 0.55, -0.1], fov: 46 }) });
// 57 · "La alcaldesa no entendía." (con la tijera, mirándolos pasar)
plano({ t: f(57).start, set: plz, cast: [alc], ver: [tijera, ...VER_CARR, confeti],
  on(t, u) { cinta(1); put(alc, AL.x + 0.35, AL.z - 0.1, 0.9 + 0.5 * u); alc.setFace('sorprendida'); alc.pose({ ...ANIM.idle(t), armR: [-0.7, 0, -0.15], head: [0, 0, 0.18] }); },
  post(t) { tijEnMano(alc, 0.3, -0.8); confetiEn(t, T53 - 30, 0, -0.1, 2.4); },
  cam: (t, u) => { alc.headTop(_a); return { pos: [_a.x + 1.0, _a.y - 0.25, _a.z + 0.75], look: [_a.x, _a.y - 0.3, _a.z], fov: 42 }; } });
// 58 · "Uno no quería llegar primero." "Quería llegar con Tito." (primer plano: Uno y Tito, Tito acomodado en la aleta)
const T_QUERIA = W(58, 'queria', 'he', 1, 0);
const UP = pista(THL + 0.25, 3.9);
const unoTito = (t, aleta = 0) => { trEn(uno2, t, UP.x, UP.z, rumbo(THL + 0.25) + 0.9, { mira: [0.1, 0], sonrisa: 0.6 });
  if (aleta) { const pc = uno2.pecs.find(([p, sx]) => sx > 0)[0]; pc.rotation.set(-0.9, 0.3, 1.25); pc.updateMatrixWorld(true); pc.localToWorld(_a.set(0.04, -0.1, 0.03)); tito.g.position.copy(_a); tito.g.rotation.set(0, uno2.g.rotation.y + 0.6, 0); tito.g.scale.setScalar(0.7); titoAnim(t, { mira: [0.1, 0.3] }); }
  else titoEnUno(t); };
plano({ t: f(58).start, set: plz, cast: [], ver: [uno2.g, tito.g, confeti],
  post(t) { unoTito(t, 0); confetiEn(t, T53 - 30, 0, -0.1, 2.4); },
  cam: (t, u) => { trCab(uno2, _a); const y = uno2.g.rotation.y + 0.55; return { pos: [_a.x + sin(y) * 1.05, _a.y - 0.05, _a.z + cos(y) * 1.05 - 0.04 * u], look: [_a.x, _a.y - 0.12, _a.z], fov: 42 }; } });
plano({ t: T_QUERIA, set: plz, cast: [], ver: [uno2.g, tito.g, confeti],
  post(t) { unoTito(t, 1); confetiEn(t, T53 - 30, 0, -0.1, 2.4); },
  cam: (t, u) => { trCab(uno2, _a); const y = uno2.g.rotation.y - 0.35; return { pos: [_a.x + sin(y) * 1.25, _a.y - 0.1, _a.z + cos(y) * 1.25 - 0.03 * u], look: [_a.x, _a.y - 0.2, _a.z], fov: 42 }; } });

// ================================================ 59-62 · AHORA ================================================
// el cuarto de noche: Lola sentada contra la almohada (mira a +x, hacia los pies de la cama); Uno sentado a los pies con las dos zapatillas
const LP = { x: ALM.x + 0.38, y: 0.53, z: ALM.z + 0.12 };
const lolaCama = (t, cara0, extra = {}) => { put(lolaPij, LP.x, LP.z, PI / 2, LP.y - lolaPij.dims.leg * 0.92); lolaPij.setFace(cara0); lolaPij.pose({ ...ANIM.idle(t), ...SENT, armL: [-0.35, 0, 0.2], armR: [-0.35, 0, -0.2], lean: -0.12, ...extra }); };
const UP2 = { x: -0.85, y: 0.53, z: ALM.z - 0.38 };
const unoPies = (t, extra = {}) => trEn(uno2, t, UP2.x, UP2.z, -PI / 2 - 0.55, { sentado: 1, mira: [0.15, 0], sonrisa: 0.45, cola: 0.2, ...extra }, UP2.y);
const TA = { x: ALM.x - 0.02, y: 0.68, z: ALM.z - 0.25 };      // Tito en la almohada
// 59 · "Ahora Tito duerme en la almohada."
plano({ t: f(59).start, set: cuN, cast: [], ver: [tito.g],
  post(t, u) { titoEn(t, TA.x, TA.y, TA.z, PI / 2 + 0.4, { mira: [-0.45, 0] }, 0.95); tito.cuerpo.scale.set(1.08, 0.95 + 0.02 * sin(t * 2), 1.05); },
  cam: (t, u) => ({ pos: [TA.x + 0.95, TA.y + 0.45, TA.z + 0.95 - 0.05 * u], look: [TA.x, TA.y + 0.05, TA.z], fov: 42 }) });
// 60 · "Y Uno, a los pies." "Con las dos zapatillas." (plano general de la cama; Lola desde la almohada, A CÁMARA)
const T_CON = W(60, 'con', 'both');
plano({ t: f(60).start, set: cuN, cast: [lolaPij], ver: [tito.g, uno2.g],
  on(t) { lolaCama(t, 'feliz', { head: [0.05, 0.25, 0.05] }); }, post(t) { titoEn(t, TA.x, TA.y, TA.z, PI / 2 + 0.4, { mira: [-0.45, 0] }, 0.95); tito.cuerpo.scale.set(1.08, 0.95, 1.05); unoPies(t); },
  cam: cam2([0.45, 1.45, ALM.z + 0.45], [ALM.x + 0.75, 0.62, ALM.z - 0.15], [0.4, 1.42, ALM.z + 0.42], [ALM.x + 0.75, 0.63, ALM.z - 0.15], 52) });
plano({ t: T_CON, set: cuN, cast: [lolaPij], ver: [tito.g, uno2.g],
  on(t) { lolaCama(t, 'feliz', { head: [0.02, 0, 0.06] }); }, post(t) { titoEn(t, TA.x, TA.y, TA.z, PI / 2 + 0.4, { mira: [-0.45, 0] }, 0.95); tito.cuerpo.scale.set(1.08, 0.95, 1.05); unoPies(t, { mira: [0.2, 0.3] }); },
  cam: enc({ x: LP.x, z: LP.z }, 0.53 + 0.62, { d: 1.55, yaw: PI / 2, lado: 0.12, fov: 44, arriba: 0.3 }) });
// 61 · "Bueno." "Casi siempre Tito termina arriba de Uno." (Tito se pasa en puntas de pata y se acurruca sobre la cabeza de Uno)
plano({ t: f(61).start, set: cuN, cast: [lolaPij], ver: [tito.g, uno2.g],
  on(t) { lolaCama(t, 'picara', { head: [0.1, -0.4, 0.05] }); },
  post(t, u) { unoPies(t, { mira: [0.35, 0.2] }); const e = sm(u, 0.1, 0.8); trCab(uno2, _a); _b.set(TA.x, TA.y, TA.z);
    if (e < 1) { tito.g.position.lerpVectors(_b, _a, e); tito.g.position.y += 0.08 * sin(PI * e) - 0.12 * sin(PI * e) * (1 - e) ; tito.g.rotation.set(0, hacia(_b, _a), 0); tito.g.scale.setScalar(lerp(0.95, 0.75, e)); titoAnim(t, { camina: u * 3, mira: [0.2, 0] }); }
    else { titoEnUno(t, uno2, { an: { mira: [-0.3, 0] } }); tito.cuerpo.scale.set(1.1, 0.92, 1.08); } },
  cam: cam2([UP2.x + 0.9, 1.25, UP2.z + 0.9], [UP2.x - 0.45, 0.72, UP2.z + 0.05], [UP2.x + 0.85, 1.22, UP2.z + 0.85], [UP2.x - 0.45, 0.73, UP2.z + 0.05], 46) });
// 62 · trío final: TRES GOLPES A LA VEZ: Lola salta en la cama, Tito aletea y Uno pisa con las dos zapatillas (un chirrido por huss). A CÁMARA.
const g62 = GS(62);
const LJ = { x: LP.x + 0.25, z: LP.z + 0.05 }, YCAMA = 0.53;
const saltoFinal = t => { const s = saltitoHuss(t, g62, { alto: 0.16, sube: 0.14, cae: 0.12, aplaste: 0.22 }), a = s.y / 0.16;
  return { ...ANIM.idle(t), y: s.y, crouch: s.crouch, armL: [-0.2, 0, lerp(0.5, 2.6, a)], armR: [-0.2, 0, -lerp(0.5, 2.6, a)], legL: [0.25 * a, 0, 0.08 * a], legR: [-0.25 * a, 0, -0.08 * a], head: [-0.1 * a, 0, 0] }; };
const pisa = (t, gs) => gs.reduce((s, g) => Math.max(s, bell(t, g - 0.16, g)), 0);
const negroFin = t => sm(t, DUR - 0.28, DUR - 0.05);
trioHuss(61, { set: cuN, cast: [lolaPij], ver: [tito.g, uno2.g, ...gL], fin: negroFin }, [
  enc({ x: LJ.x, z: LJ.z }, YCAMA + YL, { d: 1.75, yaw: PI / 2, lado: 0.15, fov: 44, acerca: 0.1, arriba: 0.34 }),
  (t) => { trCab(uno2, _a); return { pos: [_a.x + 0.75, _a.y + 0.05, _a.z + 0.55], look: [_a.x - 0.05, _a.y - 0.2, _a.z], fov: 46 }; },
  enc({ x: LJ.x, z: LJ.z }, YCAMA + YL, { d: 2.25, yaw: PI / 2 + 0.25, lado: -0.2, fov: 50, acerca: 0.25, arriba: 0.38 }),
], (t, j) => { put(lolaPij, LJ.x, LJ.z, PI / 2, YCAMA); lolaPij.setFace(t > g62[2] + 0.25 ? 'risa' : 'grito'); lolaPij.pose(saltoFinal(t)); },
(t, j) => { const p = pisa(t, g62); trEn(uno2, t, UP2.x, UP2.z, -PI / 2 - 0.4, { mira: [0.2, 0], sonrisa: 0.9 }, UP2.y);
  uno2.patas.L.cad.rotation.x = -0.6 * p; uno2.patas.R.cad.rotation.x = -0.6 * p; uno2.g.position.y = UP2.y + 0.03 * p;
  const ab = g62.reduce((q, g) => q + bell(t, g - 0.09, g + 0.09), 0); titoEnUno(t, uno2, { an: { vuela: 1, abre: 0.25 + 1.05 * ab, aleteo: 0, mira: [0.2, 0] } }); globos(t, j, g62, lolaPij); });
g62.forEach(g => sfx(g, 'thud', 0.35));

// ---- ningún plano de más de 2,4 s: los largos se parten en dos con otro encuadre (misma acción, mismo tiempo) ----
{ const LIM = 2.4, P = E.planos; P.sort((a, b) => a.t - b.t);
  const dur = i => (i + 1 < P.length ? P[i + 1].t : k.timing.duration) - P[i].t;
  const nuevos = [];
  P.forEach((p, i) => { const D = dur(i); if (i === P.length - 1 || D <= LIM) return;
    const tm = p.t + D * 0.5, t0 = p.t;
    const base = (t) => { const u = t - t0, kk = clamp(u / D, 0, 1); if (typeof p.cam === 'function') return p.cam(t, u, kk, D);
      const [a, b] = p.cam; const e = kk; return { pos: a.pos.map((v, j) => lerp(v, b.pos[j], e)), look: a.look.map((v, j) => lerp(v, b.look[j], e)), fov: lerp(a.fov ?? 38, b.fov ?? a.fov ?? 38, e) }; };
    nuevos.push({ ...p, t: tm, zoom: 1, camPost: true,
      on: p.on ? (t) => p.on(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      post: p.post ? (t) => p.post(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      cam: (t) => { const c = base(t); const L = c.look, d = c.pos.map((v, j) => v - L[j]);
        const ang = 0.38, ca = cos(ang), sa = sin(ang), dx = d[0] * ca + d[2] * sa, dz = -d[0] * sa + d[2] * ca, ac = 0.82 + 0.04 * clamp((t - tm) / 1.2, 0, 1);
        return { pos: [L[0] + dx * ac, L[1] + d[1] * ac + 0.02, L[2] + dz * ac], look: [L[0], L[1] + 0.03, L[2]], fov: c.fov ?? 38, roll: c.roll || 0 }; } }); });
  nuevos.forEach(n => E.planos.push(n)); }

// zoom-punch + temblor del primer trío (sobre la cámara ya puesta; sin cortes) y push extra de 4 %/s en ese plano
E.alDibujar = q => { if (q < T1_PLANO || q >= f(4).start) return;
  const m = (1 + 0.04 * (q - T1_PLANO)) * (1 + punchHuss(q, g3)); camera.fov = fovMag(camera.fov, m); camera.updateProjectionMatrix();
  const o = temblor(q, g3); if (o) camera.translateX(o * 2 * 2.1 * Math.tan(camera.fov * PI / 360) * 9 / 16); camera.updateMatrixWorld(); };
E.iniciar();
