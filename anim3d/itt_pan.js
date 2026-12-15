// inthistown #1 — "En este pueblo todos compran el pan en la panadería… menos yo." (ES y EN: la misma escena)
// Un plano por frase (los "huss huss huss" son tres mini-planos, uno por golpe). Todo sale de los tiempos de la voz.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { panaderia, casaLola, calle, plaza, cancha, cuadra, bingo, despacho, cartel, prepararRender, PROPS } from '/lib/pueblo.js';
import { crearEpisodio, PI, V, clamp, lerp, sm, lin, bell, golpe, hacia, ritmo, golpes, puesto, puestoEn, poseAmasar, poseAmasarAbierto, masa, mesa, puestoAmasar, nubes, textoMundo } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const TX = { es: { pan: 'PANADERÍA', alc: 'ALCALDESA', multa: 'MULTA', receta: 'RECETA' }, en: { pan: 'BAKERY', alc: 'MAYOR', multa: 'FINE', receta: 'RECIPE' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, timing, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.55;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);   // golpes medidos en el audio (opcional)
/** Los tres golpes de la frase i (momento del impacto). */
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const glow = PROPS.glow, G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };

// ------------------------------------------------ escenarios ------------------------------------------------
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const cuarto = E.set(casaLola(scene, { noche: true }));
const cuaD = E.set(cuadra(scene, { cartel: TX.pan }));
const cuaN = E.set(cuadra(scene, { cartel: TX.pan, noche: true }));
const calleD = E.set(calle(scene, { seed: 1 }));
const plz = E.set(plaza(scene, { cartel: lang === 'en' ? 'KIOSK' : 'KIOSCO' }));
const can = E.set(cancha(scene, {}));
const bin = E.set(bingo(scene, {}));
const des = E.set(despacho(scene, { cartel: TX.alc }));

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const pana = E.actor(makeBlocky(LOOKS.panadero));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, gorro: 'sombrero', gorroColor: 0x3a2a55, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });        // banda y medalla de alcaldesa
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const abu = E.actor(makeBlocky(LOOKS.abuela));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const nen = [1, 2, 4].map(s => E.actor(makeBlocky(LOOKS.nene(s))));
const vec = [1, 2, 3, 5, 6, 8].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
// estatua dorada del panadero (plaza)
const ORO = toy(0xf2b632, { roughness: 0.35, metalness: 0.5, emissive: 0x6a4a00, emissiveIntensity: 0.35 });
const estatua = G(); { const s = makeBlocky({ ...LOOKS.panadero, anteojos: false });
  s.root.traverse(m => { if (m.isMesh && !(m.material.transparent)) m.material = ORO; });
  s.pose({ armR: [0, 0, -2.75], armL: [0.2, 0, 0.5], head: [-0.15, 0, 0], torso: [-0.06, 0, 0] }); s.update(0);
  const bag = rbox(0.09, 0.62, 0.09, ORO, { y: -0.3, r: 0.04 }); s.parts.handR.add(bag);
  s.root.position.y = 0.78; s.root.scale.setScalar(1.25); estatua.add(s.root);
  estatua.add(rbox(1.0, 0.18, 1.0, 0xcfc7ba, { y: 0.09, r: 0.04 })); estatua.add(rbox(0.8, 0.5, 0.8, 0xe9e2d6, { y: 0.43, r: 0.04 })); estatua.add(rbox(0.9, 0.12, 0.9, 0xcfc7ba, { y: 0.72, r: 0.04 }));
  estatua.add(rbox(0.5, 0.2, 0.03, ORO, { y: 0.44, z: 0.41, r: 0.02 })); }
E.prop(estatua);

// ------------------------------------------------ utilería ------------------------------------------------
const H = nubes(scene, 90);
const PANC = [0xd9a05b, 0xc98a45, 0xe3b877, 0xb87a3d];
const baguette = (c = 0xd9a05b, l = 0.5) => { const g = G(); g.add(rbox(0.075, l, 0.075, c, { r: 0.034 })); for (let i = -1; i <= 1; i++) g.add(rbox(0.05, 0.02, 0.08, 0xf6ddb0, { y: i * l * 0.25, rz: 0.5, shadow: false })); return g; };
const hogaza = (s = 1) => { const g = G(); g.add(rbox(0.3 * s, 0.16 * s, 0.2 * s, 0xc98a45, { y: 0.08 * s, r: 0.07 * s })); for (let i = -1; i <= 1; i++) g.add(rbox(0.025 * s, 0.02 * s, 0.14 * s, 0xf6ddb0, { x: i * 0.08 * s, y: 0.16 * s, ry: 0.5, shadow: false })); return g; };
const papel = (texto, color = '#e63946') => { const g = G(); g.add(rbox(0.26, 0.34, 0.012, 0xffffff, { r: 0.004 }));
  const c = cartel(texto, { w: 0.22, h: 0.085, fondo: 0xffffff, color, borde: 0xffffff }); c.children[0].visible = false; c.children[1].visible = false; c.position.set(0, 0.09, -0.036); g.add(c);
  for (let i = 0; i < 3; i++) g.add(rbox(0.18 - i * 0.03, 0.014, 0.004, 0x9aa3b5, { y: -0.01 - i * 0.05, z: 0.008, shadow: false })); return g; };

// --- cuarto de Lola: mesa de amasar, masa, harina, palo, hornito, reloj 05:00, puerta ---
const L0 = { x: 0.22, z: 0.25 }, LP = puesto(lola, 0.95), HM = LP.yMano - 0.115, ZM = L0.z + LP.z;
const rincon = E.prop(G());
{ const t = mesa({ w: 1.62, d: 0.52, h: HM, color: 0xc98f55, patas: 0xfff3df, harina: false }); t.position.set(0.66, 0, ZM + 0.02); rincon.add(t);
  const hz = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.006, 20), toy(0xffffff)); hz.position.set(L0.x, HM + 0.003, ZM); hz.scale.set(1.3, 1, 0.85); hz.receiveShadow = true; rincon.add(hz);
  const bolsa = G(); bolsa.position.set(-0.03, HM, ZM + 0.17); bolsa.add(rbox(0.2, 0.26, 0.14, 0xf4ead8, { y: 0.13, r: 0.05 })); bolsa.add(rbox(0.2, 0.05, 0.15, 0xe6d6b8, { y: 0.27, r: 0.02 })); bolsa.add(rbox(0.12, 0.09, 0.01, 0xd9a05b, { y: 0.13, z: 0.072, shadow: false })); rincon.add(bolsa);
  const palo = G(); palo.position.set(0.72, HM + 0.04, ZM + 0.1); palo.rotation.y = 0.5; const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.3, 14), toy(0xe3b877)); cy.rotation.z = PI / 2; cy.castShadow = true; palo.add(cy); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8), toy(0xb9783f)); h.rotation.z = PI / 2; h.position.x = s * 0.2; palo.add(h); } rincon.add(palo);
  // tabla gruesa a la derecha (ahí va a amasar el panadero al final) con dos pancitos crudos
  rincon.add(rbox(0.46, 0.1, 0.36, 0xb9783f, { x: 1.05, y: HM + 0.05, z: ZM + 0.02, r: 0.02 }));
  // hornito de juguete que brilla (lo que el panadero le grita que apague)
  const ho = G(); ho.position.set(-0.78, 0, -0.35); ho.rotation.y = 0.45; rincon.add(ho);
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
const signo = E.prop(textoMundo('!', { color: '#ffd23a', alto: 0.34 }));
const abrir = a => { puerta.userData.hoja.rotation.y = a; puerta.userData.luz.visible = a > 0.05; };

// --- puestos de amasar de los vecinos (mesa a la altura de cada uno + masa) ---
const stV = vec.map(c => { const s = puestoAmasar(c); E.prop(s.grupo); return s; });
const stAbu = puestoAmasar(abu); E.prop(stAbu.grupo);
const stAlc = puestoAmasar(alc); E.prop(stAlc.grupo);
const stCar = puestoAmasar(cart); E.prop(stCar.grupo);
const stNen = nen.map(c => { const s = puestoAmasar(c); E.prop(s.grupo); return s; });
function amasaEn(c, st, x, z, yaw, t, p, o = {}) { put(c, x, z, yaw); st.colocar(x, z, yaw); c.pose({ ...poseAmasarAbierto(c, p, t, { a0: st.a0, ...o }), ...(o.extra || {}) }); st.masa.aplastar(p); }
function lolaAmasa(t, p, o = {}) { put(lola, L0.x, L0.z, o.yaw ?? 0); lola.pose({ ...poseAmasarAbierto(lola, p, t, { a0: LP.a0, ...o }), ...(o.extra || {}) }); masaL.aplastar(p); }
const MASA_L = [L0.x, HM + 0.14, ZM];

// --- baguettes y bolsas para los vecinos (plano "nadie cocina") ---
const bags = vec.slice(0, 4).map((c, i) => { const D = c.dims, b = G(); b.position.set(i % 2 ? 0.05 : -0.05, D.tor * 0.42, D.dep / 2 + 0.085); b.rotation.x = 0.12;
  b.add(rbox(0.27, 0.34, 0.15, 0xe8c9a0, { r: 0.03 })); b.add(rbox(0.27, 0.05, 0.155, 0xd9b584, { y: 0.15, r: 0.02 }));
  for (let j = 0; j < 3; j++) { const q = baguette(PANC[(i + j) % 4], 0.5 - j * 0.05); q.position.set(-0.08 + j * 0.08, 0.3 - j * 0.02, 0.01 * (j % 2)); q.rotation.z = (j - 1) * 0.22 + 0.05; b.add(q); }
  c.parts.torso.add(b); b.visible = false; return b; });
const bolsaPan = E.prop(G()); bolsaPan.userData.b = { visible: false };
const verPanes = on => { for (const b of bags) b.visible = on; };

// --- multa, receta, pan de Lola y el pedazo que prueba la alcaldesa ---
const multa = { visible: false };
const multaSuelta = E.prop(papel(TX.multa));
const receta = { visible: false }, recetaSuelta = E.prop(papel(TX.receta, '#6a4c93'));
const enMano = (pp, c, lado, dy = 0.1, esc = 1.25) => { const h = c.hand(lado); pp.position.set(h.x, h.y + dy, h.z); pp.quaternion.copy(camera.quaternion); pp.scale.setScalar(esc); };
const panLola = hogaza(0.75); panLola.position.set(0, -0.06, 0.1); panLola.rotation.x = -PI / 2; lola.parts.handR.add(panLola); panLola.visible = false;
const pedazo = E.prop(rbox(0.12, 0.09, 0.09, 0xe3b877, { r: 0.03 }));

// --- olor que baja de la ventana (cuadra de noche) ---
const olor = E.prop(G()); const olorP = [];
for (let i = 0; i < 16; i++) { const m = rbox(0.26, 0.26, 0.26, toy(0xffe9a8, { transparent: true, opacity: 0.8, emissive: 0xffd76a, emissiveIntensity: 0.7 }), { r: 0.08, shadow: false }); olor.add(m); olorP.push(m); }
const curva = new THREE.CatmullRomCurve3([V(3.7, 3.7, -1.2), V(3.3, 3.5, -0.5), V(2.2, 2.8, -0.2), V(0.9, 2.4, -0.45), V(0.0, 1.8, -0.3), V(-0.62, 1.3, -0.2)]);
const olorEn = (t, frente) => olorP.forEach((m, i) => { const s = frente - i * 0.055; m.visible = s > 0 && s < 1; if (!m.visible) return; const p = curva.getPoint(s);
  m.position.set(p.x + 0.07 * Math.sin(t * 3 + i), p.y + 0.09 * Math.sin(t * 4.1 + i * 1.7), p.z + 0.06 * Math.cos(t * 3.3 + i)); m.scale.setScalar(0.5 + 0.7 * Math.sin(PI * clamp(s * 1.1, 0, 1)) + 0.15 * Math.sin(t * 5 + i)); m.rotation.set(t + i, t * 0.7, i); m.material.opacity = 0.85 * (1 - i / 22); });

// --- postes de la fila (viernes: nadie) ---
const postes = E.prop(G());
{ const xs = [-0.6, 0.5, 1.6]; for (const z of [0.55, -0.15]) { xs.forEach(x => { postes.add(rbox(0.07, 0.8, 0.07, 0xffc145, { x, y: 0.4, z, r: 0.025 })); postes.add(rbox(0.2, 0.05, 0.2, 0xffc145, { x, y: 0.025, z, r: 0.02 })); postes.add(rbox(0.11, 0.09, 0.11, 0xffc145, { x, y: 0.83, z, r: 0.04 })); });
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < 5; j++) { const u = (j + 0.5) / 5; postes.add(rbox(0.23, 0.05, 0.04, 0xe63946, { x: lerp(xs[i], xs[i + 1], u), y: 0.76 - 0.16 * Math.sin(PI * u), z, rz: -0.45 * Math.cos(PI * u), r: 0.015 })); } } }
const bolsita = E.prop(G()); { bolsita.add(rbox(0.2, 0.26, 0.12, 0xe8c9a0, { r: 0.03 })); }

// --- bingo: masa de la abuela sobre la mesa; despacho: masa sobre el escritorio; papeles que vuelan ---
const PA = puestoEn(abu, bin.anchors.mesa.y + 0.13), PAL = puestoEn(alc, des.anchors.escritorio.y + 0.14);
const AB = { x: bin.anchors.mesa.x, z: bin.anchors.mesa.z - 0.36 - abu.dims.dep * 0.62 };
const masaAbu = E.prop(masa(1.1)); masaAbu.position.set(AB.x, bin.anchors.mesa.y, AB.z + PA.z);
const AL = { x: 0, z: des.anchors.escritorio.z - 0.43 - alc.dims.dep * 0.62 };
const masaAlc = E.prop(masa(1.15)); masaAlc.position.set(AL.x, des.anchors.escritorio.y, AL.z + PAL.z);
const hojas = E.prop(G()); const hojasP = []; for (let i = 0; i < 7; i++) { const m = rbox(0.2, 0.26, 0.006, 0xffffff, { r: 0.003 }); hojas.add(m); hojasP.push(m); }

// --- cancha: una mesa en el círculo central con tres masas ---
const CZ = can.anchors.centro.z, mesaCan = E.prop(G());
const KP = nen.map(c => puesto(c, 0.95)), HK = Math.min(...KP.map(p => p.yMano)) - 0.11;
{ const t = mesa({ w: 0.66, d: 0.66, h: HK, color: 0xff8a1f, patas: 0xffffff, harina: true }); mesaCan.add(t); mesaCan.position.set(0, 0, CZ); }
const KPOS = [[-1, 0, PI / 2], [1, 0, -PI / 2], [0, -1, 0]].map(([sx, sz, yaw], i) => ({ x: sx * (KP[i].z + 0.17), z: CZ + sz * (KP[i].z + 0.17), yaw, mx: sx * 0.17, mz: CZ + sz * 0.17 }));
const masaK = KPOS.map(p => { const m = masa(0.8); m.position.set(p.mx, HK, p.mz); mesaCan.add(m); return m; });
const pelota = E.prop(G()); { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), toy(0xff8a1f)); m.castShadow = true; pelota.add(m); const l = new THREE.Mesh(new THREE.TorusGeometry(0.162, 0.008, 5, 24), toy(0x3a2a2a)); m.add(l); const l2 = l.clone(); l2.rotation.y = PI / 2; m.add(l2); pelota.userData.m = m; }

// --- bici del cartero con bandeja y masa ---
const biciG = E.prop(G()); const rayos = [];
{ PROPS.bici(biciG, 0, 0, 0xe63946, PI / 2, 0); for (const s of [-1, 1]) { const r = G(); r.position.set(s * 0.48, 0.34, 0); for (let i = 0; i < 3; i++) r.add(rbox(0.02, 0.56, 0.02, 0xcfcfd6, { rx: 0, rz: i * PI / 3, shadow: false })); biciG.add(r); rayos.push(r); }
  biciG.add(rbox(0.36, 0.03, 0.5, 0xfff3df, { x: 0.6, y: 0.93, r: 0.01 })); }
const PC = puestoEn(cart, 0.93 + 0.13 - 0.3);                 // el cartero va parado sobre los pedales (0,30 del piso)
const masaCar = masa(1.0); masaCar.position.set(0.6, 0.945, 0); masaCar.rotation.y = PI / 2; biciG.add(masaCar);
const sobres = E.prop(G()); const sobresP = []; for (let i = 0; i < 4; i++) { const m = G(); m.add(rbox(0.2, 0.13, 0.008, 0xffffff, { r: 0.003 })); m.add(rbox(0.06, 0.05, 0.01, 0xe63946, { x: 0.05, y: 0.02, z: 0.002, shadow: false })); sobres.add(m); sobresP.push(m); }

// --- palomas que amasan (plaza) ---
const palomas = E.prop(G()); const palP = [];
for (let i = 0; i < 5; i++) { const g = G(), cuerpo = G(); g.add(cuerpo); const c = [0x9aa3b5, 0x8e98ad, 0xb4bccb, 0x7d8799, 0xa7afc0][i];
  cuerpo.add(rbox(0.15, 0.14, 0.24, c, { y: 0.14, r: 0.055 })); cuerpo.add(rbox(0.1, 0.05, 0.12, 0xdfe4ee, { y: 0.12, z: -0.16, r: 0.02, rx: 0.3 }));
  for (const s of [-1, 1]) { cuerpo.add(rbox(0.03, 0.1, 0.17, new THREE.Color(c).multiplyScalar(0.82).getHex(), { x: s * 0.085, y: 0.15, z: -0.02, r: 0.012 })); g.add(rbox(0.025, 0.07, 0.025, 0xff8a5a, { x: s * 0.04, y: 0.035, shadow: false })); g.add(rbox(0.05, 0.012, 0.06, 0xff8a5a, { x: s * 0.04, y: 0.006, z: 0.02, shadow: false })); }
  const hd = G(); hd.position.set(0, 0.22, 0.1); cuerpo.add(hd); hd.add(rbox(0.11, 0.12, 0.11, new THREE.Color(c).multiplyScalar(0.9).getHex(), { y: 0.05, r: 0.04 })); hd.add(rbox(0.04, 0.03, 0.06, 0xffb347, { y: 0.04, z: 0.075, r: 0.012 })); hd.add(rbox(0.1, 0.04, 0.1, 0x6fc3a8, { y: -0.02, r: 0.02 }));
  for (const s of [-1, 1]) hd.add(rbox(0.022, 0.03, 0.022, 0x1c1a20, { x: s * 0.052, y: 0.065, z: 0.03, shadow: false }));
  const m = masa(0.42); m.position.set(0, 0, 0.21); g.add(m); const tx = textoMundo('huss', { alto: 0.2 }); tx.visible = false; palomas.add(tx);
  g.position.set(-2.3 + i * 0.44, 0, 1.75 + 0.22 * Math.sin(i * 2.3)); g.rotation.y = 0.25 * Math.sin(i * 1.9) + 0.25; g.scale.setScalar(1.25); palomas.add(g); palP.push({ g, cuerpo, hd, m, tx, i }); }

// --- plaza llena de harina: copos que caen y manchas en el piso ---
const nevada = E.prop(G()); const copos = [], manchas = [];
{ const mat = toy(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.35 }); const rr = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 110; i++) { const m = rbox(0.07, 0.07, 0.07, mat, { r: 0.028, shadow: false }); nevada.add(m); copos.push([m, rr(i + 1), rr(i + 51), rr(i + 101), rr(i + 151)]); }
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.012, 18), toy(0xffffff, { transparent: true, opacity: 0.85 })); m.position.set(-4.2 + rr(i + 7) * 8, 0.012 + i * 0.0006, -1.6 + rr(i + 77) * 4.6); m.userData.s = 0.35 + rr(i + 3) * 0.55; m.receiveShadow = true; nevada.add(m); manchas.push(m); } }
const nevar = (t, kk) => { for (const [m, a, b, c, d] of copos) { const y = 5.2 - ((t * (0.9 + d * 0.7) + c * 6) % 5.4); m.position.set(-5 + a * 10 + 0.25 * Math.sin(t * 1.3 + c * 9), y, -3.5 + b * 8 + 0.2 * Math.cos(t * 1.1 + a * 7)); m.rotation.set(t * 2 + a * 6, t * 1.4, b * 6); }
  for (const m of manchas) { const s = m.userData.s * (0.55 + 0.6 * kk); m.scale.set(s * 1.3, 1, s); } };

// --- panadería vacía: pila de pan sin vender ---
const pila = E.prop(G());
{ const base = pan.anchors.mostrador; let n = 0; for (let j = 0; j < 5; j++) for (let i = 0; i < 2 - (j === 4 ? 1 : 0); i++) { const hgz = hogaza(0.85); hgz.position.set(base.x + 0.9 + (i - (j === 4 ? 0 : 0.5)) * 0.27, base.y + 0.02 + j * 0.135, base.z - 0.12 + 0.03 * Math.sin(n * 3)); hgz.rotation.y = 0.3 * Math.sin(n++ * 1.7); pila.add(hgz); } }
const mosca = E.prop(rbox(0.035, 0.035, 0.035, 0x1c1a20, { r: 0.012, shadow: false }));

// ------------------------------------------------ planos ------------------------------------------------
const plano = d => { const on = d.on; d.on = (t, u, kk, dd) => { if (on) on(t, u, kk, dd); H.update(t); }; return E.plano(d); };
const idle = (c, t, kk = 0, extra = {}) => c.pose({ ...ANIM.idle(t, kk), ...extra });
/** Tres mini-planos para un "huss huss huss": cams[j] = [a, b]; on(t, p, j) posa con la presión p. */
function trioHuss(i, base, cams, on, { amp = 0.03, pos = MASA_L, pufN = 6, vol = 0.55 } = {}) {
  const Gs = husses(i), ini = [Gs[0] - 0.20, Gs[1] - 0.09, Gs[2] - 0.05];   // v4/huss fijo: mini-planos de ~9 y ~6 cuadros (truco de itt_huss)   // si la voz deja aire antes del primer huss, el plano anterior se estira
  Gs.forEach((g, j) => { const pp = typeof pos === 'function' ? pos(j) : pos; H.puf(g, pp, { n: pufN, r: 0.26, size: 0.085, hasta: j < 2 ? ini[j + 1] : Infinity }); sfx(g, 'thud', vol); sfx(g + 0.02, 'puff', 0.5); });
  cams.forEach((cam, j) => plano({ ...base, ...(base.porGolpe ? base.porGolpe(j) : {}), t: ini[j], cam, golpes: [[Gs[j], amp]], on: (t, u, kk) => on(t, golpes(t, Gs), j, u, kk) }));
  return Gs;
}
const fila5 = [[1.3, -0.02], [0.72, 0.5], [0.14, 1.0], [-0.44, 1.5], [-1.02, 2.0]];

// 0a · "En este pueblo todos compran el pan en la panadería…"  (panadería llena: la fila y el panadero despachando)
const T_MENOS = E.palabras(0).slice(-2)[0].start - 0.03;   // el corte cae SOBRE "menos"/"except"
plano({ t: 0, set: pan, cast: [pana, ...vec.slice(0, 5)], ver: [bolsaPan],
  entrar() { verPanes(false); },
  on(t) {
    const a = pan.anchors.panadero; put(pana, a.x, a.z, -0.2); pana.setFace('feliz'); pana.pose({ ...ANIM.talk(t), armL: [-1.1 + 0.2 * Math.sin(t * 5), 0, 0.1] });
    vec.slice(0, 5).forEach((c, i) => { const [x, z] = fila5[i]; put(c, x, z, PI - 0.85, 0);
      const mira = i === 3 ? 2.1 * bell(t, 0.5, 2.6) : i === 1 ? -0.5 * Math.sin(t * 1.4) : 0;
      c.setFace(i === 0 ? 'feliz' : i === 3 ? 'aburrida' : i === 2 ? 'neutral' : 'aburrida');
      c.pose(i === 0 ? { ...ANIM.idle(t, i), armR: [-1.25 + 0.1 * Math.sin(t * 6), 0, -0.05], armL: [-0.9, 0, 0.05], y: 0.02 * Math.abs(Math.sin(t * 6)) }
        : { ...ANIM.idle(t, i * 2), head: [0.03 * Math.sin(t * 2 + i), mira, 0.05 * Math.sin(t * 1.3 + i)], torso: [0, mira * 0.25, 0], y: i === 2 ? 0.035 * Math.abs(Math.sin(t * 5)) : 0, hips: [0, 0, 0.06 * Math.sin(t * 1.6 + i * 2)] }); });
  },
  zoom: 1, cam: [{ pos: [-0.5, 3.25, 8.0], look: [0.12, 0.6, 0.0], fov: 38 }, { pos: [-0.2, 3.0, 6.9], look: [0.17, 0.66, 0.0], fov: 38 }] });
sfx(0.05, 'tap', 0.5); sfx(0.9, 'clang', 0.4);

// 0b · "…menos yo."  (Lola sola en su cuarto, mira a cámara)
plano({ t: T_MENOS, set: cuarto, cast: [lola], ver: [rincon, reloj],
  on(t, u) { put(lola, L0.x, L0.z, 0.1); lola.setFace(u > 0.5 ? 'guino' : 'picara'); masaL.aplastar(0);
    lola.pose({ ...ANIM.hipHands(t), head: [0.04, -0.08, 0.16 * sm(u, -0.1, 0.25)], torso: [0.02, 0.1 * Math.sin(u * 3), 0.03], hips: [0, 0, 0.07], y: 0.025 * Math.abs(Math.sin(u * 9)) * (u < 0.35 ? 1 : 0), eyes: [0, 0] }); },
  cam: [{ pos: [0.55, 0.98, 2.35], look: [0.24, 0.84, 0.3], fov: 35 }, { pos: [0.42, 0.92, 1.75], look: [0.24, 0.86, 0.3], fov: 35 }] });
sfx(T_MENOS, 'whoosh', 0.45); sfx(T_MENOS + 0.1, 'pop', 0.5);

// 1 · "Huss. Huss. Huss."  (amasa: tres golpes, tres ángulos)
trioHuss(1, { set: cuarto, cast: [lola], ver: [rincon, reloj] }, [
  [{ pos: [0.22, 0.98, 2.65], look: [0.22, 0.62, 0.4], fov: 36 }, { pos: [0.22, 0.93, 2.35], look: [0.22, 0.62, 0.4], fov: 36 }],
  [{ pos: [1.45, 0.62, 1.15], look: [0.22, 0.56, 0.45], fov: 34 }, { pos: [1.25, 0.6, 1.0], look: [0.22, 0.56, 0.45], fov: 34 }],
  [{ pos: [-0.55, 1.95, 1.7], look: [0.22, 0.5, 0.42], fov: 36 }, { pos: [-0.42, 1.8, 1.5], look: [0.22, 0.5, 0.42], fov: 36 }],
], (t, p) => { lola.setFace(p > 0.5 ? 'risa' : 'picara'); lolaAmasa(t, p, { fuerza: 1.15 }); });

// 2a · "Mientras ellos hacen la fila,"  (la fila en la vereda de la panadería)
const T_YO = E.palabras(2).slice(-2)[0].start - 0.04;
plano({ t: F[2].start, set: cuaD, cast: vec, ver: [],
  entrar() { verPanes(false); },
  on(t) { vec.forEach((c, i) => { put(c, -1.55 - i * 0.72, 0.12 + 0.1 * Math.sin(i * 2.4), PI / 2 + 0.12 * Math.sin(i * 1.7));
    const boste = i === 1, mira = i === 2 ? 0.8 * Math.sin(t * 1.1) : i === 4 ? -0.6 : 0.15 * Math.sin(t * 0.9 + i);
    c.setFace(boste ? 'aburrida' : i % 3 === 0 ? 'aburrida' : i === 2 ? 'enojada' : 'neutral');
    c.pose({ ...ANIM.idle(t, i * 1.7), head: [i === 3 ? 0.35 : 0.05 * Math.sin(t * 1.7 + i), mira, 0.06 * Math.sin(t * 1.2 + i * 2)], hips: [0, 0, 0.07 * Math.sin(t * 1.5 + i * 2.2)],
      ...(i === 0 ? { armR: [-1.9, 0, 0.5] } : i === 2 ? ANIM.crossArms(t) : i === 5 ? { armL: [0.2, 0, 0.5], armR: [0.2, 0, -0.5] } : {}), y: i === 4 ? 0.03 * Math.abs(Math.sin(t * 6)) : 0, ...(boste ? { mouth: 'o' } : {}) }); }); },
  zoom: 1, cam: [{ pos: [1.0, 1.95, 1.6], look: [-3.2, 0.95, 0.0], fov: 40 }, { pos: [0.5, 1.75, 1.4], look: [-3.2, 0.95, 0.0], fov: 40 }] });
sfx(F[2].start, 'whoosh', 0.35);

// 2b · "yo amaso."
plano({ t: T_YO, set: cuarto, cast: [lola], ver: [rincon, reloj],
  on(t) { lola.setFace('feliz'); lolaAmasa(t, ritmo(t, 2.4), { fuerza: 0.9 }); },
  zoom: 1, cam: [{ pos: [2.3, 1.1, 2.9], look: [0.3, 0.62, 0.38], fov: 36 }, { pos: [2.0, 1.0, 2.5], look: [0.3, 0.62, 0.38], fov: 36 }] });
for (let n = 0; n < 3; n++) { const tt = T_YO + (0.25 + n) / 2.4; if (tt < F[3].start) sfx(tt, 'puff', 0.35); }

// 3 · "Todas las noches, hasta las cinco."  (el reloj en primer plano, ella sigue)
plano({ t: F[3].start, set: cuarto, cast: [lola], ver: [rincon, reloj],
  on(t, u) { lola.setFace('picara'); lolaAmasa(t, ritmo(t, 2.4), { fuerza: 0.9 }); const c = reloj.userData.c; c.rotation.z = 0.12 * Math.sin(t * 38) * bell(u, 0.5, 1.6); c.position.y = 0.54 + 0.03 * bell(u, 0.5, 1.6) * Math.abs(Math.sin(t * 19)); },
  cam: [{ pos: [-1.05, 0.9, 2.3], look: [-0.02, 0.72, 0.5], fov: 34 }, { pos: [-0.8, 0.88, 2.0], look: [0.05, 0.72, 0.45], fov: 34 }] });
sfx(F[3].start + 0.5, 'clang', 0.5); sfx(F[3].start + 0.8, 'clang', 0.5); sfx(F[3].start + 1.1, 'clang', 0.5);

// 4 · "Acá nadie cocina nada."  (por la calle, todos con su pan comprado)
plano({ t: F[4].start, set: calleD, cast: vec.slice(0, 4), ver: [bolsaPan],
  entrar() { verPanes(true); bolsaPan.userData.b.visible = true; },
  on(t, u) { vec.slice(0, 4).forEach((c, i) => { const d = 1.25 * (u + 2) + i * 0.37, x = -3.6 + i * 1.25 + 1.25 * u; put(c, x, 0.25 + (i % 2 ? -0.42 : 0.2), PI / 2);
    c.setFace(i % 2 ? 'feliz' : 'neutral'); c.pose({ ...ANIM.step(c, d, { swing: 0.5 }), armR: [-0.95, 0, 0.32], armL: [-0.95, 0, -0.32], swing: 0.5, head: [0, i === 1 ? 0.5 : i === 2 ? -0.3 : 0, 0] }); }); },
  zoom: 1, cam: [{ pos: [1.3, 1.3, 4.3], look: [-1.5, 0.92, 0.0], fov: 42 }, { pos: [1.7, 1.22, 3.9], look: [-0.7, 0.92, 0.0], fov: 42 }] });
for (let n = 0; n < 4; n++) sfx(F[4].start + n * 0.26, 'step', 0.5);

// 5 · "El panadero es el hombre más importante del pueblo."  (plaza: su estatua de oro, él posando, lo vitorean)
const EST = { x: -1.3, z: 0.1 };
const P5 = { set: plz, cast: [pana, vec[0], vec[1], vec[4]], ver: [estatua],
  entrar() { verPanes(false); estatua.position.set(EST.x, 0, EST.z); estatua.rotation.y = 0.2; },
  on(t, u) { put(pana, EST.x + 1.0, EST.z + 0.9, 0.05); pana.setFace(u > 1.2 ? 'ojos_cerrados' : 'feliz'); pana.pose({ ...ANIM.hipHands(t), head: [-0.12, 0.1 * Math.sin(t * 1.5), 0.06], torso: [-0.1, 0, 0], y: 0.02 * Math.abs(Math.sin(t * 4)) });
    [[vec[0], -0.5, 2.5, 1], [vec[1], 1.75, 2.8, -0.9], [vec[4], 2.7, 0.5, 0.3]].forEach(([c, dx, dz, kk], i) => { put(c, EST.x + dx, EST.z + dz, hacia({ x: EST.x + dx, z: EST.z + dz }, { x: EST.x + 0.6, z: EST.z + 0.6 })); c.setFace('feliz'); c.pose(i === 2 ? ANIM.wave(t, 1) : ANIM.cheer(t * (0.9 + i * 0.13), kk)); }); },
};
plano({ ...P5, t: F[5].start, cam: [{ pos: [-0.2, 0.5, 5.2], look: [-0.95, 1.4, 0.5], fov: 42 }, { pos: [-0.55, 0.62, 4.5], look: [-0.95, 1.55, 0.4], fov: 42 }] });
// 5b · desde "hombre más importante…": contrapicado más cerca del panadero con la estatua detrás (el plano entero pasaba de 2,5 s)
plano({ ...P5, cast: [pana], t: E.palabras(5)[4].start - 0.03, cam: [{ pos: [0.7, 0.5, 3.0], look: [-0.55, 1.4, 0.5], fov: 44 }, { pos: [0.5, 0.56, 2.65], look: [-0.6, 1.48, 0.5], fov: 44 }] });
sfx(F[5].start, 'whoosh', 0.35); sfx(F[5].start + 0.15, 'riser', 0.3);

// 6 · "Y mi ventana da a su vereda."  (de la ventana encendida de Lola baja a la panadería)
plano({ t: F[6].start, set: cuaN, cast: [pana], ver: [],
  on(t) { const a = cuaN.anchors.puertaPan; put(pana, a.x + 0.1, a.z + 0.55, 0.35); pana.setFace('neutral'); pana.pose({ ...ANIM.hipHands(t), head: [0, 0.5 * Math.sin(t * 1.2), 0] }); },
  zoom: 1, cam: [{ pos: [-0.8, 2.4, 7.5], look: [3.6, 3.75, -1.4], fov: 40 }, { pos: [-1.6, 1.9, 7.2], look: [-0.9, 1.9, -1.4], fov: 40, ease: true }] });
sfx(F[6].start, 'whoosh', 0.4);

// 7 · "Una noche, el olor llegó a la calle."  (el olor baja de la ventana hasta la nariz del panadero)
plano({ t: F[7].start, set: cuaN, cast: [pana], ver: [olor],
  on(t, u, kk) { const a = cuaN.anchors.puertaPan; put(pana, a.x + 0.1, a.z + 0.55, 1.15); const llega = sm(kk, 0.62, 0.8); pana.setFace(llega > 0.5 ? 'sorprendida' : 'neutral');
    pana.pose({ ...ANIM.idle(t), head: [-0.3 * llega - 0.08 * llega * Math.sin(t * 16), 0.5 * (1 - llega) * Math.sin(t * 1.2) + 0.25 * llega, 0], y: 0.04 * bell(kk, 0.62, 0.9), armL: [0, 0, 0.3 * llega], armR: [0, 0, -0.3 * llega] }); olorEn(t, 0.1 + 1.12 * kk); },
  cam: (t, u, kk) => { const p = curva.getPoint(clamp(0.1 + 0.9 * kk, 0, 1)); return { pos: [lerp(6.6, 2.1, kk), lerp(3.5, 1.5, kk), 0.32], look: [p.x - 0.7, p.y - 0.12, Math.min(p.z * 0.6, 0.1)], fov: 40 }; }, zoom: 1 });
sfx(F[7].start + 0.1, 'hiss', 0.5); sfx(F[7].end - 0.45, 'pop', 0.5);

// 8 · "El panadero me gritó que apagara el horno."  (desde la ventana: él abajo, gritando)
plano({ t: F[8].start, set: cuaN, cast: [pana], ver: [],
  on(t) { const p = { x: 3.9, z: 1.1 }, w = cuaN.anchors.ventanaLola; put(pana, p.x, p.z, hacia(p, w)); pana.setFace('grito');
    pana.pose({ armR: [-0.4, 0, -2.5 + 0.35 * Math.sin(t * 17)], armL: [0.3, 0, 0.55], head: [-0.62, 0, 0.06 * Math.sin(t * 9)], torso: [-0.2, 0, 0.05 * Math.sin(t * 17)], y: 0.06 * Math.abs(Math.sin(t * 8.5)), squash: 1 + 0.05 * Math.sin(t * 17), hablar: 1 }); },
  zoom: 1, cam: [{ pos: [3.6, 3.7, -1.0], look: [3.9, 0.9, 1.1], fov: 40 }, { pos: [3.65, 3.4, -0.8], look: [3.9, 0.95, 1.1], fov: 36 }], golpes: [[F[8].start + 0.2, 0.02], [F[8].start + 0.75, 0.02]] });
sfx(F[8].start + 0.05, 'boom', 0.35);

// 9 · "Así que amasé más fuerte."  (levanta los brazos: viene el golpe)
plano({ t: F[9].start, set: cuarto, cast: [lola], ver: [rincon, reloj],
  on(t, u, kk) { put(lola, L0.x, L0.z, 0); lola.setFace(kk < 0.45 ? 'enojada' : 'picara'); masaL.aplastar(0); const a = EASE.back(lin(kk, 0.15, 0.85));
    lola.pose({ armL: [-0.95 - 1.75 * a, 0, -0.1 + 0.3 * a], armR: [-0.95 - 1.75 * a, 0, 0.1 - 0.3 * a], lean: 0.1 - 0.22 * a, y: 0.05 * a, squash: 1 + 0.07 * a, head: [0.25 - 0.3 * a, 0, 0], torso: [0, 0, 0.02 * Math.sin(t * 20) * a] }); },
  cam: [{ pos: [0.5, 0.42, 1.75], look: [0.22, 0.82, 0.3], fov: 40 }, { pos: [0.4, 0.5, 1.5], look: [0.22, 0.9, 0.3], fov: 40 }] });
sfx(F[9].start + 0.2, 'riser', 0.4);

// 10 · "Huss. Huss. Huss."  (más fuerte: la mesa salta, tiembla el cuarto)
trioHuss(10, { set: cuarto, cast: [lola], ver: [rincon, reloj] }, [
  [{ pos: [0.6, 0.55, 1.7], look: [0.22, 0.66, 0.38], fov: 38 }, { pos: [0.5, 0.58, 1.5], look: [0.22, 0.66, 0.38], fov: 38 }],
  [{ pos: [0.22, 2.35, 2.2], look: [0.22, 0.5, 0.45], fov: 34 }, { pos: [0.22, 2.15, 2.0], look: [0.22, 0.5, 0.45], fov: 34 }],
  [{ pos: [-1.5, 1.3, 3.5], look: [0.25, 0.75, 0.1], fov: 40 }, { pos: [-1.25, 1.22, 3.1], look: [0.25, 0.75, 0.1], fov: 40 }],
], (t, p, j) => { lola.setFace(p > 0.35 ? 'grito' : 'enojada'); lolaAmasa(t, p, { fuerza: 1.7, extra: p > 0.5 ? { mouth: 'grin' } : {} });
  const q = Math.max(0, p); rincon.position.y = 0.035 * q * Math.abs(Math.sin(t * 30)); reloj.userData.c.position.y = 0.54 + 0.09 * q; reloj.userData.c.rotation.z = 0.2 * q * Math.sin(t * 30); },
{ amp: 0.07, pufN: 10, vol: 0.85 });
for (const g of husses(10)) sfx(g, 'boom', 0.3);

// 11 · "A la mañana, la alcaldesa golpeó mi puerta."
const PL = cuaD.anchors.puertaLola;
plano({ t: F[11].start, set: cuaD, cast: [alc], ver: [],
  entrar() { rincon.position.y = 0; multa.visible = false; },
  on(t, u) { put(alc, PL.x, PL.z + 0.22, PI); alc.setFace('enojada'); const kn = Math.max(0, Math.sin(t * 24)) * bell(u, 0.35, 1.5);
    alc.pose({ armR: [-1.45 + 0.45 * kn, 0, -0.05], armL: [0.15, 0, 0.45], torso: [0.04 * kn, 0, 0], head: [0.02, 0, 0], hips: [0, 0, 0.03] }); },
  cam: [{ pos: [4.9, 1.45, 2.1], look: [2.45, 1.0, -0.9], fov: 40 }, { pos: [4.3, 1.32, 1.45], look: [2.45, 1.02, -0.9], fov: 40 }] });
sfx(F[11].start, 'whoosh', 0.35); for (let n = 0; n < 4; n++) sfx(F[11].start + 0.5 + n * 0.26, 'thud', 0.5);

// 12 · "Venía a ponerme una multa."  (la multa en la cara)
plano({ t: F[12].start, set: cuaD, cast: [alc], ver: [multaSuelta],
  entrar() { multaSuelta.visible = true; multaSuelta.rotation.set(0, 0, 0); },
  on(t, u) { enMano(multaSuelta, alc, 'R', 0.0, 1.1); multaSuelta.position.z -= 0.05; multaSuelta.position.x -= 0.2; multaSuelta.position.y -= 0.1; multaSuelta.rotateZ(0.12 * Math.sin(t * 9)); put(alc, PL.x, PL.z + 0.5, PI); alc.setFace('enojada'); const e = EASE.back(lin(u, -0.1, 0.3));
    alc.pose({ armR: [-1.42 * e, 0, 0.6 * e], armL: [0.2, 0, 0.5], lean: 0.14 * e, head: [0.06, 0, -0.06], hablar: 1, torso: [0, -0.12 * e, 0], y: 0.02 * Math.abs(Math.sin(t * 7)) }); },
  zoom: 1, cam: [{ pos: [2.1, 1.2, -1.25], look: [2.42, 0.92, -0.05], fov: 58 }, { pos: [2.22, 1.15, -1.15], look: [2.42, 0.94, -0.05], fov: 58 }] });
sfx(F[12].start + 0.08, 'pop', 0.55);

// 13 · "Pero probó un pedazo."  (Lola le convida; el pedazo vuela a la boca)
const LD = { x: PL.x - 0.05, z: PL.z - 0.66, y: 0.27 };
plano({ t: F[13].start, set: cuaD, cast: [alc], ver: [pedazo, multaSuelta], zoom: 1,
  entrar() { multa.visible = true; panLola.visible = true; receta.visible = false; },
  on(t, u, kk) { enMano(multaSuelta, alc, 'L', -0.05, 1.0);
    const come = sm(kk, 0.5, 0.62); put(alc, PL.x, PL.z + 0.5, PI); alc.setFace(come > 0.5 ? 'sorprendida' : 'enojada');
    alc.pose({ armR: [-0.5 * (1 - come), 0, -0.08], armL: [-0.5, 0, 0.9], lean: 0.2 * bell(kk, 0.3, 0.75), head: [0.1, 0, 0], ...(come > 0.5 ? { hablar: 1 } : kk > 0.3 ? { mouth: 'open' } : {}) });
    const a = V(1.95, 0.72, -0.9), b = alc.headTop(); b.y -= 0.31; b.z -= 0.14; const f = lin(kk, 0.12, 0.52); pedazo.visible = f < 1; pedazo.position.lerpVectors(a, b, f); pedazo.position.y += 0.3 * Math.sin(PI * f); pedazo.rotation.set(f * 9, f * 6, 0); },
  cam: [{ pos: [2.74, 1.0, -1.34], look: [2.36, 0.98, -0.05], fov: 64 }, { pos: [2.68, 1.03, -1.27], look: [2.36, 1.0, -0.05], fov: 64 }] });
sfx(F[13].start + (F[13].end - F[13].start) * 0.25, 'whoosh', 0.3); sfx(F[13].start + (F[13].end - F[13].start) * 0.52, 'pop', 0.6);

// 14 · "Se quedó muda. Y sonrió."  (primer plano: ojos enormes… y sonríe; la multa se le cae)
const T_SON = E.palabra(14, 'y', 'then') - 0.03;
const P14 = { set: cuaD, cast: [alc], ver: [multaSuelta],
  entrar() { multa.visible = false; },
  on(t, u) { const s = t - T_SON; put(alc, PL.x, PL.z + 0.5, PI); alc.setFace(s < 0 ? 'sorprendida' : s < 0.5 ? 'feliz' : 'risa');
    alc.pose({ ...ANIM.idle(t), head: [s < 0 ? -0.05 : 0.05, 0, s < 0 ? 0 : 0.14], ...(s < 0 ? { mouth: Math.floor(t * 6) % 2 ? 'line' : 'talk2', y: 0.004 * Math.sin(t * 40) } : { y: 0.05 * Math.abs(Math.sin(s * 9)) * Math.exp(-2.5 * s), armL: [-0.3, 0, 1.2], armR: [-0.3, 0, -1.2] }) });
    const f = clamp(u / 0.9, 0, 1); multaSuelta.visible = f < 1; multaSuelta.position.set(PL.x - 0.42 - 0.2 * f + 0.1 * Math.sin(f * 9), 0.85 - 0.8 * f * f, PL.z + 0.2 + 0.1 * Math.sin(f * 7)); multaSuelta.rotation.set(1.2 + f * 3, f * 4, Math.sin(f * 8)); },
};
plano({ ...P14, t: F[14].start, cam: [{ pos: [2.32, 1.3, -0.85], look: [2.43, 1.23, 0.0], fov: 39 }, { pos: [2.36, 1.28, -0.72], look: [2.43, 1.24, 0.0], fov: 39 }] });
// 14b · "Y sonrió": corte a la sonrisa, más cerca y desde el otro lado (en EN el plano entero pasaba de 2,5 s)
plano({ ...P14, t: T_SON, ver: [], on(t) { P14.on(t, 1); }, cam: [{ pos: [2.6, 1.29, -0.66], look: [2.42, 1.24, 0.0], fov: 40 }, { pos: [2.55, 1.28, -0.56], look: [2.42, 1.25, 0.0], fov: 40 }] });
sfx(T_SON, 'pop', 0.6); sfx(T_SON + 0.05, 'clang', 0.4);

// 15 · "Al otro día, me pidió la receta."  (le ruega; Lola con la receta en alto)
plano({ t: F[15].start, set: cuaD, cast: [alc, lola], ver: [recetaSuelta],
  entrar() { multa.visible = false; panLola.visible = false; receta.visible = true; },
  on(t, u) { enMano(recetaSuelta, lola, 'R', 0.14, 1.3); put(lola, LD.x + 0.35, LD.z, 0.2, LD.y); lola.setFace('picara'); lola.pose({ armR: [-0.3, 0, -2.6 + 0.12 * Math.sin(t * 5)], armL: [0.2, 0, 0.5], head: [0.12, -0.25, 0.1], hips: [0, 0, 0.06], torso: [0, 0, 0.04 * Math.sin(t * 2.5)] });
    put(alc, PL.x - 0.5, PL.z + 0.75, PI - 0.5); alc.setFace('triste'); const b = Math.abs(Math.sin(t * 7.5));
    alc.pose({ armL: [-1.9, 0, 0.35 + 0.1 * Math.sin(t * 15)], armR: [-1.9, 0, -0.35 - 0.1 * Math.sin(t * 15)], y: 0.07 * b, squash: 1 + 0.06 * (b - 0.5), head: [-0.35, 0, 0], hablar: 1 }); },
  zoom: 1, cam: [{ pos: [2.6, 1.55, 3.9], look: [2.38, 1.05, -0.9], fov: 40 }, { pos: [2.5, 1.4, 3.3], look: [2.38, 1.08, -0.9], fov: 40 }] });
sfx(F[15].start, 'whoosh', 0.3); sfx(F[15].start + 0.3, 'pop', 0.4);

// 16 · "Esa noche, amasó toda la cuadra."  (vecinos amasando en la vereda, uno al lado del otro)
const CU = [[vec[0], stV[0], -4.6], [vec[1], stV[1], -3.5], [alc, stAlc, -2.4], [vec[2], stV[2], -1.3], [abu, stAbu, -0.2], [vec[3], stV[3], 0.9]];
plano({ t: F[16].start, set: cuaN, cast: CU.map(c => c[0]), ver: CU.map(c => c[1].grupo),
  entrar() { receta.visible = false; multa.visible = false; verPanes(false); },
  on(t) { CU.forEach(([c, st, x], i) => { c.setFace(i % 2 ? 'feliz' : 'risa'); amasaEn(c, st, x, 0.05, 0, t, ritmo(t, 2.1 + 0.17 * (i % 3), i * 0.37), { k: i * 2 }); }); },
  zoom: 1, cam: [{ pos: [0.6, 1.65, 3.0], look: [-2.8, 0.85, 0.1], fov: 42 }, { pos: [0.0, 1.5, 2.7], look: [-3.0, 0.85, 0.1], fov: 42 }] });
sfx(F[16].start, 'whoosh', 0.4); for (let n = 0; n < 5; n++) sfx(F[16].start + 0.2 + n * 0.33, 'puff', 0.3);

// 17 · "Huss. Huss. Huss."  (tres vecinos, un golpe cada uno)
{ const quien = [CU[2], CU[4], CU[1]];
  trioHuss(17, { set: cuaN, porGolpe: j => ({ cast: [quien[j][0]], ver: [quien[j][1].grupo] }) },
    quien.map(([c, st, x], j) => { const s = j === 1 ? -1 : 1, y = c.dims.leg + c.dims.tor * 0.6; return [{ pos: [x + s * 0.75, y + 0.15, 2.1], look: [x, y - 0.12, 0.25], fov: 36 }, { pos: [x + s * 0.6, y + 0.1, 1.8], look: [x, y - 0.12, 0.25], fov: 36 }]; }),
    (t, p, j) => { const [c, st, x] = quien[j]; c.setFace(p > 0.4 ? 'risa' : 'picara'); amasaEn(c, st, x, 0.05, 0, t, p, { fuerza: 1.3 }); },
    { amp: 0.045, pufN: 8, pos: j => [quien[j][2], quien[j][1].h + 0.16, 0.05 + quien[j][1].dz], vol: 0.7 }); }

// 18 · "El pueblo entero se llenó de harina."  (la plaza nevada de harina, todos amasando)
const PZ = [[vec[0], stV[0], -3.3, 0.5], [vec[1], stV[1], -1.7, 1.7], [abu, stAbu, 0.1, 0.7], [vec[2], stV[2], 1.7, 1.9], [vec[3], stV[3], -0.4, 2.9], [vec[4], stV[4], -3.4, 2.7], [nen[0], stNen[0], 1.2, 3.3], [cart, stCar, 2.9, 0.6]];
plano({ t: F[18].start, set: plz, cast: PZ.map(c => c[0]), ver: [nevada, ...PZ.map(c => c[1].grupo)],
  on(t, u, kk) { const cam = { x: -4.2, z: 8 }; PZ.forEach(([c, st, x, z], i) => { c.setFace(i % 3 ? 'feliz' : 'risa'); amasaEn(c, st, x, z, hacia({ x, z }, cam) * 0.6, t, ritmo(t, 2.0 + 0.19 * (i % 4), i * 0.29), { k: i * 2 }); }); nevar(t, kk); },
  cam: [{ pos: [-4.6, 4.4, 9.0], look: [-0.3, 0.9, 0.6], fov: 44 }, { pos: [-3.9, 3.7, 7.7], look: [-0.3, 0.9, 0.8], fov: 44 }], zoom: 0.78 });
sfx(F[18].start, 'whoosh', 0.45); sfx(F[18].start + 0.1, 'hiss', 0.4);

// 19 · "Para el viernes, nadie hacía la fila."  (la panadería sin nadie; el panadero se asoma)
plano({ t: F[19].start, set: cuaD, cast: [pana], ver: [postes, bolsita],
  entrar() { postes.position.set(-0.9, 0, 0); },
  on(t, u, kk) { const a = cuaD.anchors.puertaPan; put(pana, a.x, a.z + 0.3, 0.1); pana.setFace(kk > 0.55 ? 'triste' : 'sorprendida');
    pana.pose({ ...ANIM.idle(t), head: [0, 0.95 * Math.sin(u * 4.2), 0], torso: [0, 0.3 * Math.sin(u * 4.2), 0], ...(kk > 0.55 ? ANIM.shrug() : {}) });
    bolsita.position.set(2.6 - 2.3 * u, 0.14 + 0.1 * Math.abs(Math.sin(u * 7)), 0.9); bolsita.rotation.set(u * 5, u * 2, u * 6); },
  cam: [{ pos: [-0.2, 1.5, 6.6], look: [-2.1, 1.75, -1.2], fov: 40 }, { pos: [-0.7, 1.4, 5.6], look: [-2.0, 1.7, -1.2], fov: 40 }], zoom: 1.3 });
sfx(F[19].start, 'whoosh', 0.35); sfx(F[19].start + 0.5, 'roll', 0.4);

// 20 · "Mi abuela amasaba en el bingo."
const BV = bin.anchors.vecinos;
plano({ t: F[20].start, set: bin, cast: [abu, vec[4], vec[5]], ver: [masaAbu],
  on(t) { put(abu, AB.x, AB.z, 0); abu.setFace('risa'); const p = ritmo(t, 2.6); abu.pose(poseAmasar(abu, p, t, { a0: PA.a0, fuerza: 1.1 })); masaAbu.aplastar(p);
    [[vec[4], BV[0]], [vec[5], BV[1]]].forEach(([c, a], i) => { const q = i ? { x: 1.85, z: 0.35 } : { x: -1.4, z: 0.3 }; put(c, q.x, q.z, hacia(q, { x: AB.x, z: AB.z + 0.3 })); c.setFace('sorprendida'); c.pose({ ...ANIM.idle(t, i * 3), armL: [-0.3, 0, 0.9], armR: [-0.3, 0, -0.9], head: [-0.05, 0, 0.08 * Math.sin(t * 3 + i)], y: 0.02 * Math.abs(Math.sin(t * 5 + i)) }); }); },
  cam: [{ pos: [1.25, 0.95, 3.5], look: [0.25, 1.0, 0.2], fov: 44 }, { pos: [0.95, 0.95, 3.0], look: [0.25, 1.02, 0.2], fov: 44 }], zoom: 1.12 });
sfx(F[20].start, 'whoosh', 0.35); for (let n = 0; n < 3; n++) sfx(F[20].start + (0.25 + n) / 2.6, 'thud', 0.4);

// 21 · "El cartero, arriba de la bici."  (pedalea solo: las manos están ocupadas)
plano({ t: F[21].start, set: calleD, cast: [cart], ver: [biciG, sobres],
  on(t, u) { const x = -2.4 + 2.3 * u, z = 2.5; biciG.position.set(x, 0, z + 0.02 * Math.sin(t * 5)); for (const r of rayos) r.rotation.z = -(x / 0.3);
    put(cart, x + 0.6 - PC.z, z, PI / 2, 0.3); cart.setFace('risa'); const p = ritmo(t, 2.8); masaCar.aplastar(p);
    cart.pose({ ...poseAmasar(cart, p, t, { a0: PC.a0, fuerza: 0.8 }), legL: [0.25 * Math.sin(t * 9), 0, 0.2], legR: [-0.25 * Math.sin(t * 9), 0, -0.2] });
    sobresP.forEach((m, i) => { const s = ((u * 1.3 + i * 0.27) % 1); m.position.set(x - 0.5 - s * 1.6, 1.0 + 0.5 * Math.sin(PI * s) - 0.5 * s, z + 0.3 * Math.sin(i * 2 + s * 5)); m.rotation.set(s * 7 + i, s * 5, s * 3); m.visible = s > 0.03; }); },
  cam: (t, u) => { const x = -2.4 + 2.3 * u; return { pos: [x + 2.9 - 0.25 * u, 1.15, 5.4 - 0.3 * u], look: [x + 0.35, 0.98, 2.5], fov: 40 }; } });
sfx(F[21].start, 'whoosh', 0.35); sfx(F[21].start + 0.1, 'roll', 0.5); sfx(F[21].start + 0.35, 'clang', 0.5); sfx(F[21].start + 0.6, 'clang', 0.5);

// 22 · "Los chicos, en plena cancha."
plano({ t: F[22].start, set: can, cast: nen, ver: [mesaCan, pelota],
  on(t, u) { nen.forEach((c, i) => { const q = KPOS[i]; put(c, q.x, q.z, q.yaw); c.setFace(i === 1 ? 'risa' : 'feliz'); const p = ritmo(t, 2.5 + i * 0.2, i * 0.33); c.pose(poseAmasar(c, p, t, { a0: 0.95, k: i * 2 })); masaK[i].aplastar(p); });
    const bx = 0.7 + 1.1 * u; pelota.position.set(bx, 0.16 + 0.25 * Math.abs(Math.sin(u * 5.5)) * Math.exp(-1.2 * Math.max(u, 0)), CZ + 1.3); pelota.userData.m.rotation.z = -bx / 0.16; },
  cam: [{ pos: [1.9, 1.6, 1.4], look: [0, 0.62, CZ], fov: 40 }, { pos: [1.5, 1.4, 0.85], look: [0, 0.62, CZ], fov: 40 }], zoom: 1.12 });
sfx(F[22].start, 'whoosh', 0.35); sfx(F[22].start + 0.25, 'thud', 0.35); sfx(F[22].start + 0.8, 'thud', 0.3);

// 23 · "La alcaldesa, en su despacho."  (sobre los papeles, en plena reunión)
const DV = des.anchors.visitas;
plano({ t: F[23].start, set: des, cast: [alc, vec[0], vec[2]], ver: [masaAlc, hojas],
  on(t, u) { put(alc, AL.x, AL.z, 0); alc.setFace('risa'); const p = ritmo(t, 2.7); alc.pose(poseAmasar(alc, p, t, { a0: PAL.a0, fuerza: 1.1 })); masaAlc.aplastar(p);
    [[vec[0], DV[0]], [vec[2], DV[1]]].forEach(([c, a], i) => { const q = i ? { x: 1.6, z: 0.3 } : { x: -1.6, z: 0.2 }; put(c, q.x, q.z, hacia(q, { x: 0, z: -0.3 })); c.setFace('sorprendida'); c.pose({ ...ANIM.idle(t, i * 3), armL: [-0.2, 0, 0.7], armR: [-0.2, 0, -0.7], head: [-0.04, 0, 0.06 * Math.sin(t * 3 + i)] }); });
    hojasP.forEach((m, i) => { const s = ((u * 0.8 + i / 7) % 1 + 1) % 1; m.position.set((i % 2 ? 1 : -1) * (0.45 + 0.8 * s), des.anchors.escritorio.y + 0.1 + 1.25 * Math.sin(PI * s * 0.9), masaAlc.position.z + 0.1 + Math.cos(i * 1.7) * 0.5 * s); m.rotation.set(s * 6 + i, s * 4, i + s * 3); }); },
  zoom: 1.15, cam: [{ pos: [0.55, 1.75, 3.2], look: [0, 0.9, -0.2], fov: 44 }, { pos: [0.35, 1.65, 2.7], look: [0, 0.92, -0.2], fov: 44 }] });
sfx(F[23].start, 'whoosh', 0.35); for (let n = 0; n < 3; n++) sfx(F[23].start + (0.25 + n) / 2.7, 'thud', 0.4);

// 24 · "Hasta las palomas de la plaza hacían huss."
const T_PH = E.palabra(24, 'huss') + 0.07;
plano({ t: F[24].start, set: plz, cast: [], ver: [palomas],
  on(t, u) { for (const q of palP) { const f = t < T_PH - 0.25 ? ritmo(t, 3.2, q.i * 0.31) : golpes(t, [T_PH], { cae: 3.5 }), up = Math.max(0, -f), dn = Math.max(0, f);
    q.cuerpo.rotation.x = 0.55 * dn - 0.3 * up; q.cuerpo.position.y = 0.05 * up; q.hd.rotation.x = 0.5 * dn; q.m.aplastar(dn); q.g.position.y = 0;
    const s = t - T_PH; q.tx.visible = s > 0 && s < 1.2; if (q.tx.visible) { const e = EASE.back(lin(s, 0, 0.18)) * (1 - lin(s, 0.9, 1.2)); q.tx.position.set(q.g.position.x + 0.05 * Math.sin(q.i * 3), 0.5 + 0.12 * (q.i % 2) + 0.12 * s, q.g.position.z + 0.1); q.tx.scale.setScalar(Math.max(0.001, e * (0.8 + 0.25 * (q.i % 3)))); q.tx.quaternion.copy(camera.quaternion); q.tx.rotateZ(0.2 * Math.sin(q.i * 2.1)); } } },
  cam: [{ pos: [-2.6, 0.3, 4.1], look: [-1.45, 0.28, 1.8], fov: 38 }, { pos: [-2.1, 0.34, 3.55], look: [-1.4, 0.3, 1.8], fov: 38 }], zoom: 1.6, golpes: [[T_PH, 0.02]] });
sfx(F[24].start, 'whoosh', 0.35); sfx(T_PH, 'thud', 0.5); sfx(T_PH, 'pop', 0.6); H.puf(T_PH, [-1.45, 0.08, 2.05], { n: 10, r: 1.0, size: 0.06, sube: 0.1 });

// 25 · "La panadería quedó vacía."
const PB0 = pan.anchors.panadero;
plano({ t: F[25].start, set: pan, cast: [pana], ver: [pila, mosca],
  on(t) { put(pana, 1.2, PB0.z, 0); pana.setFace('triste'); pana.pose({ ...ANIM.idle(t), lean: 0.22, head: [0.3, 0.3 * Math.sin(t * 0.9), 0.1], armL: [-0.5, 0, 0.3], armR: [-0.5, 0, -0.3] });
    mosca.position.set(1.0 + 0.5 * Math.sin(t * 3.1), 1.55 + 0.2 * Math.sin(t * 5.3), -0.3 + 0.4 * Math.cos(t * 2.3)); },
  cam: [{ pos: [-1.2, 1.6, 5.2], look: [0.75, 0.95, -0.7], fov: 42 }, { pos: [-0.8, 1.45, 4.3], look: [0.75, 0.95, -0.7], fov: 42 }] });
sfx(F[25].start, 'whoosh', 0.35);

// 26 · "El panadero no vendió ni una miga."  (cara larga al lado de la pila de pan)
plano({ t: F[26].start, set: pan, cast: [pana], ver: [pila, mosca],
  on(t, u, kk) { put(pana, 1.2, PB0.z, 0); pana.setFace('triste'); const m = sm(kk, 0.3, 0.6);
    pana.pose({ ...ANIM.idle(t), lean: 0.12, head: [0.22 - 0.1 * m, -0.55 * m, 0.12], armL: [-0.3, 0, 0.2], armR: [-0.3, 0, -0.2], eyes: [-0.8 * m, 0], y: -0.012 * Math.abs(Math.sin(t * 2)) });
    mosca.position.set(1.25 + 0.2 * Math.sin(t * 4.1), 1.5 + 0.1 * Math.sin(t * 6.3), -0.75 + 0.15 * Math.cos(t * 3.3)); },
  cam: [{ pos: [1.0, 1.22, 0.95], look: [1.38, 1.08, -1.3], fov: 34 }, { pos: [1.1, 1.2, 0.55], look: [1.38, 1.08, -1.3], fov: 34 }] });
sfx(F[26].start + 0.3, 'tap', 0.4);

// 27 · "Una noche, golpearon mi puerta."  (Lola amasa; tres golpes; gira la cabeza)
const T_TOC = F[27].start + (F[27].end - F[27].start) * 0.42;
plano({ t: F[27].start, set: cuarto, cast: [lola], ver: [rincon, reloj, signo],
  entrar() { abrir(0); rincon.position.y = 0; reloj.userData.c.position.y = 0.54; reloj.userData.c.rotation.z = 0; },
  on(t) { const s = t - T_TOC, oye = sm(s, 0, 0.16); lola.setFace(s > 0.05 ? 'sorprendida' : 'feliz'); const p = s < 0 ? ritmo(t, 2.4) : 0.2 * Math.exp(-6 * s);
    lolaAmasa(t, p, { fuerza: 0.9, extra: s > 0 ? { head: [0.0, -1.15 * oye, 0], torso: [0, -0.3 * oye, 0], y: 0.05 * bell(s, 0, 0.3), eyes: [-0.9 * oye, 0] } : {} });
    signo.visible = s > 0.42; if (s > 0.42) { const e = EASE.back(lin(s, 0.42, 0.6)); signo.position.set(L0.x - 0.02, 1.42 + 0.03 * Math.sin(t * 9), L0.z + 0.1); signo.scale.setScalar(Math.max(0.001, e)); signo.quaternion.copy(camera.quaternion); } },
  zoom: 1.2, golpes: [0, 0.2, 0.4].map(d => [T_TOC + d, 0.03]), cam: [{ pos: [0.95, 1.0, 2.6], look: [0.12, 0.8, 0.3], fov: 38 }, { pos: [0.8, 0.98, 2.3], look: [0.12, 0.8, 0.3], fov: 38 }] });
sfx(F[27].start, 'whoosh', 0.3); for (const d of [0, 0.2, 0.4]) sfx(T_TOC + d, 'thud', 0.75);

// 28 · "Era él."  (la puerta abierta, el panadero a contraluz)
const PD0 = { x: -2.05, z: 1.5 };
plano({ t: F[28].start, set: cuarto, cast: [pana], ver: [puerta, rincon],
  entrar() { puerta.position.x = -2.5; },
  on(t, u) { abrir(1.9 * EASE.out(lin(u, -0.25, 0.12))); put(pana, PD0.x, PD0.z, PI / 2); pana.setFace('triste'); pana.pose({ ...ANIM.idle(t), head: [0.2, 0, 0], armL: [-0.2, 0, 0.1], armR: [-0.2, 0, -0.1] }); },
  cam: [{ pos: [0.5, 0.95, 1.2], look: [-2.2, 0.95, 1.5], fov: 40 }, { pos: [0.0, 0.98, 1.3], look: [-2.2, 1.0, 1.5], fov: 40 }], golpes: [[F[28].start, 0.02]] });
sfx(F[28].start, 'boom', 0.45);

// 29 · "Entró despacio."
plano({ t: F[29].start, set: cuarto, cast: [pana], ver: [puerta, rincon],
  entrar() { abrir(1.9); },
  on(t, u) { const d = 0.75 * (u + 1); put(pana, PD0.x + 0.05 + 0.75 * u, PD0.z - 0.12 * u, PI / 2 + 0.15); pana.setFace('triste'); pana.pose({ ...ANIM.step(pana, d, { swing: 0.42 }), head: [0.18, 0.2, 0], lean: 0.05 }); },
  cam: (t, u) => ({ pos: [-1.2 + 0.6 * u, 0.8, 4.3 - 0.3 * u], look: [PD0.x + 0.35 + 0.75 * u, 0.85, 1.4], fov: 40 }) });
sfx(F[29].start + 0.1, 'step', 0.7); sfx(F[29].start + 0.5, 'step', 0.7);

// 30 · "Miró la masa."  (desde la mesa: la masa adelante, él mirándola desde arriba)
plano({ t: F[30].start, set: cuarto, cast: [pana], ver: [rincon],
  on(t, u, kk) { put(pana, L0.x + 0.05, ZM + 0.62, PI); masaL.aplastar(0); pana.setFace(kk > 0.5 ? 'sorprendida' : 'triste'); pana.pose({ ...ANIM.idle(t), lean: 0.2 + 0.1 * kk, head: [0.45, 0, 0], eyes: [0, -0.9], armL: [0, 0, 0.12], armR: [0, 0, -0.12] }); },
  cam: [{ pos: [0.12, 0.52, 0.1], look: [0.25, 0.98, 1.1], fov: 54 }, { pos: [0.16, 0.5, 0.2], look: [0.25, 1.03, 1.1], fov: 54 }] });
sfx(F[30].start, 'pop', 0.35);

// 31 · "Nadie dijo nada."  (frente a frente, la mesa en el medio)
plano({ t: F[31].start, set: cuarto, cast: [pana, lola], ver: [rincon], zoom: 1,
  on(t) { put(pana, L0.x + 0.05, ZM + 0.62, PI); masaL.aplastar(0); pana.setFace('neutral'); pana.pose({ ...ANIM.idle(t), head: [0.3, 0, 0], eyes: [0, -0.6] });
    put(lola, L0.x, L0.z, 0); lola.setFace('aburrida'); lola.pose({ ...ANIM.hipHands(t), head: [-0.38, 0, 0.1], eyes: [0, 0.8] }); },
  cam: [{ pos: [-3.6, 0.9, 0.75], look: [0.22, 0.8, 0.62], fov: 44 }, { pos: [-3.2, 0.9, 0.7], look: [0.22, 0.82, 0.62], fov: 44 }] });

// 32 · "Se acercó a la mesa."  (se pone al lado de Lola)
const PBF = puestoEn(pana, HM + 0.1 + 0.16), BX = 1.05, BZ = ZM + 0.02 - PBF.z;
plano({ t: F[32].start, set: cuarto, cast: [pana, lola], ver: [rincon],
  on(t, u, kk, d) { const w = ANIM.walkStop(pana, t, F[32].start - 0.35, 0.9, { vel: 1.3, swing: 0.42, freno: 0.35 }); put(pana, BX + (w.total - w.dist), BZ, w.done ? lerp(-PI / 2, 0, sm(t, F[32].start - 0.35 + w.T, F[32].start - 0.35 + w.T + 0.25)) : -PI / 2);
    pana.setFace('neutral'); pana.pose(w.done ? { ...ANIM.idle(t), ...ANIM.brake(t, F[32].start - 0.35 + w.T) } : { ...w.pose });
    put(lola, L0.x, L0.z, 0); lola.setFace('picara'); masaL.aplastar(0); lola.pose({ ...ANIM.hipHands(t), head: [-0.2, 0.7, 0.08], eyes: [0.8, 0.3], torso: [0, 0.15, 0] }); },
  cam: [{ pos: [0.75, 1.05, 3.3], look: [0.62, 0.78, 0.3], fov: 40 }, { pos: [0.7, 1.0, 2.95], look: [0.62, 0.8, 0.3], fov: 40 }] });
sfx(F[32].start + 0.05, 'step', 0.7); sfx(F[32].start + 0.4, 'step', 0.7);

// 33 · "Me pidió una sola cosa."  (cara de pedir por favor)
plano({ t: F[33].start, set: cuarto, cast: [pana], ver: [rincon],
  on(t, u) { put(pana, BX, BZ, -0.55); pana.setFace('triste'); const e = EASE.back(lin(u, -0.1, 0.35));
    pana.pose({ armL: [-1.5 * e, 0, -0.3 * e], armR: [-1.5 * e, 0, 0.3 * e], head: [0.22, -0.2, -0.16], eyes: [-0.6, 0.5], torso: [0.08, 0, 0], y: -0.01 * Math.sin(t * 5), crouch: 0.2 * e, hablar: u > 0.2 && u < 0.8 ? 1 : 0 }); },
  cam: [{ pos: [0.35, 1.24, 1.85], look: [1.02, 1.17, 0.3], fov: 38 }, { pos: [0.45, 1.22, 1.6], look: [1.02, 1.17, 0.3], fov: 38 }] });

// 34 · "Así que le enseñé."  (Lola, guiño)
plano({ t: F[34].start, set: cuarto, cast: [lola], ver: [rincon],
  on(t, u, kk) { put(lola, L0.x, L0.z, 0.12); masaL.aplastar(0); lola.setFace(kk > 0.45 ? 'guino' : 'picara'); const a = sm(kk, 0.4, 0.95);
    lola.pose({ armL: [-0.95 * a, 0, 0.5 * (1 - a) - 0.1 * a], armR: [-0.95 * a, 0, -0.5 * (1 - a) + 0.1 * a], head: [0.02, 0.1, 0.16], hips: [0, 0, 0.05], y: 0.02 * Math.abs(Math.sin(u * 9)) }); },
  cam: [{ pos: [0.0, 0.92, 1.5], look: [0.24, 0.9, 0.3], fov: 36 }, { pos: [0.08, 0.9, 1.3], look: [0.24, 0.9, 0.3], fov: 36 }] });

// 35 · "Huss. Huss. Huss."  (los dos, lado a lado: el remate)
{ const Gs = trioHuss(35, { set: cuarto, cast: [lola, pana], ver: [rincon, masaBProp, reloj] }, [
    [{ pos: [0.64, 1.0, 3.0], look: [0.64, 0.74, 0.35], fov: 40 }, { pos: [0.64, 0.96, 2.75], look: [0.64, 0.74, 0.35], fov: 40 }],
    [{ pos: [1.75, 1.0, 1.75], look: [1.0, 0.92, 0.35], fov: 36 }, { pos: [1.6, 0.98, 1.55], look: [1.0, 0.92, 0.35], fov: 36 }],
    [{ pos: [0.5, 1.0, 2.5], look: [0.64, 0.72, 0.35], fov: 40 }, { pos: [0.42, 1.12, 3.2], look: [0.64, 0.74, 0.3], fov: 40, ease: true }],
  ], (t, p, j) => { const fin = t - Gs[2], pp = fin > 0.3 ? Math.max(p, ritmo(t - Gs[2] - 0.3, 2.6, 0)) : p;
    lola.setFace(pp > 0.4 ? 'risa' : 'picara'); lolaAmasa(t, pp, { fuerza: 1.25 });
    put(pana, BX, BZ, 0); pana.setFace(t > Gs[1] + 0.02 ? 'risa' : t > Gs[0] ? 'sorprendida' : 'neutral'); pana.pose(poseAmasarAbierto(pana, pp, t, { a0: PBF.a0, fuerza: 1.2, k: 2 })); masaB.aplastar(pp); },
  { amp: 0.05, pufN: 8, vol: 0.8 });
  Gs.forEach((g, j) => H.puf(g, [1.05, HM + 0.3, ZM + 0.02], { n: 8, r: 0.28, size: 0.09 })); }

E.iniciar();
