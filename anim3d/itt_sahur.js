// inthistown — itt_sahur (12-dic, LARGO CON FEATURING, parte 12): "En este pueblo todos viven arriba de Tung Tung Tung Sahur… menos yo." (ES y EN)
// El pueblo entero vive sobre la cabeza de un Sahur GIGANTE (~55 m): cada cosa que hace es una catástrofe arriba (pasos = terremotos,
// mira abajo y la plaza se inclina, gira y el pueblo da la vuelta, el bate peina los techos, a las 3 de la mañana su tung despierta a
// todos). Arriba prueban de todo. Lola, desde abajo (vive en una carpa al lado de su pie), se da cuenta de que Sahur solo mira el piso:
// le pinta carteles de tránsito gigantes en el pasto (DESPACIO, PARE, SIGA, BATE ABAJO), apila las almohadas del pueblo donde golpea
// el bate y, cuando se quiere sentar, le pinta una silla en una loma: con la pendiente, la cabeza queda derecha. Al otro día: "GRACIAS".
// Escalas: abajo (campo) 1 = 1 m, Sahur escala 26; "arriba" se filma en los escenarios del pueblo (plaza, calle, panadería) y en el
// BORDE de la cabeza (set propio: el tronco cortado visto de cerca, con el campo 55 m más abajo). La maqueta (sah.cima) es para los
// planos generales. Audio: tung = sahur_tung3_original.wav (voz original del meme) pegado en la narración; golpes golpesTungOrig.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, rbox, toy, LOOK4, V4 } from '/lib/blocky.js';
import { plaza, calle, panaderia, casaLola, atril, prepararRender, CIELO, cartel } from '/lib/pueblo.js';
import { gradientTex, canvasTex } from '/lib/kit.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, hacia, globo, sobre, globoPop, velo,
  golpesHuss, inicioTrioHuss, saltitoHuss, crearSahur, golpeBate, golpesTungOrig, TUNG_ORIG_VOZ, TUNG_ORIG_BATE, conPunch, puebloDenso, paisajeEscala } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { despa: ['DES', 'PA', 'CIO'], pare: 'PARE', siga: 'SIGA', bate: 'BATE ABAJO', gracias: 'GRACIAS', cuidado: 'CUIDADO', despacio: 'DESPACIO', pan: 'PANADERÍA', kiosco: 'KIOSCO' },
  en: { despa: ['S', 'LO', 'W'], pare: 'STOP', siga: 'GO', bate: 'BAT DOWN', gracias: 'THANKS', cuidado: 'CAREFUL', despacio: 'SLOW', pan: 'BAKERY', kiosco: 'KIOSK' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1;
const DUR = k.timing.duration;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).slice(0, 3).map(w => w.start + 0.05);
// N = número de la ficha. Pedido del usuario (retención, 12-dic): después del primer trío entra una pregunta abierta (N = 3.5,
// índice 3) y sale la 9 de la ficha (la fuente sobre el cartero): las 4-8 corren un lugar, de la 10 en adelante quedan en N - 1.
const ix = N => N === 3.5 ? 3 : (N >= 4 && N <= 8 ? N : N - 1);
const GS = N => golpesHuss(inicioTrioHuss(husses(ix(N))));
const f = n => F[ix(n)];
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); };
const sin = Math.sin, cos = Math.cos;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _v = new THREE.Vector3();
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const exacta = (i, ps, n = 0) => { const ws = E.palabras(i).filter(w => ps.includes(nrm(w.text))); return ws[n] ? ws[n].start : E.palabra(i, ...ps); };
/** corte justo antes de la palabra (frase N de la ficha) */
const W = (N, es, en, n = 0, nen = n) => (ES ? exacta(ix(N), [es], n) : exacta(ix(N), [en], nen)) - 0.06;
const mitad = (N, q = 0.5) => f(N).start + q * (f(N).end - f(N).start);
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
const hs = (i, q) => { const s = sin(i * 127.1 + q * 311.7) * 43758.5453; return s - Math.floor(s); };
/** tung: el wav original pegado en la frase N; las palabras "tung" arrancan en t0 + TUNG_ORIG_VOZ (lo deja así tung_fijo.py) */
const T0TUNG = N => { const ws = E.palabras(ix(N)).filter(w => nrm(w.text) === 'tung'); return ws.length ? ws[0].start - TUNG_ORIG_VOZ[0] : f(N).start + 0.1; };
const GT = N => golpesTungOrig(T0TUNG(N));
const bocaTung = (t, N) => { const t0 = T0TUNG(N); return TUNG_ORIG_VOZ.reduce((s, v, i) => Math.max(s, bell(t, t0 + v - 0.02, t0 + v + 0.2)), 0); };

// ------------------------------------------------ texturas y sets propios ------------------------------------------------
const PASTO = V4 ? 0x4fae3c : 0x6cc04a;
const texPasto = (rep) => { const t = canvasTex(256, (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); for (let i = 0; i < 160; i++) { g.fillStyle = hs(i, 1) < 0.5 ? 'rgba(20,90,20,.10)' : 'rgba(255,255,160,.10)'; g.beginPath(); g.ellipse(hs(i, 2) * s, hs(i, 3) * s, 4 + hs(i, 4) * 10, 2 + hs(i, 5) * 5, hs(i, 6) * 3, 0, 7); g.fill(); } }, rep); return t; };
const texMadera = (rep = [3, 1]) => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#d9873f'; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 46; i++) { const px = hs(i, 7) * 512; x.strokeStyle = `rgba(110,52,16,${0.08 + 0.1 * hs(i, 8)})`; x.lineWidth = 2 + 5 * hs(i, 9); x.beginPath(); x.moveTo(px, 0);
    for (let y = 0; y <= 256; y += 32) x.lineTo(px + 6 * sin(y * 0.03 + i), y); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/** Luz propia para los sets gigantes (como luz() de pueblo.js, con sombra de radio ajustable). */
function luzGrande(g, { noche = false, R = 20, dir = [-6, 10, 7] } = {}) {
  const hemi = new THREE.HemisphereLight(noche ? 0xe6ecff : 0xdcefff, noche ? 0xb4b8d6 : 0xa9c48a, noche ? 1.72 : 1.75);
  const sun = new THREE.DirectionalLight(noche ? 0xeef2ff : 0xfff0d2, noche ? 1.5 : 1.75); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 5;
  if (V4) { hemi.intensity *= LOOK4.luz.hemi; hemi.groundColor.multiplyScalar(LOOK4.luz.suelo); sun.intensity *= LOOK4.luz.sol; }
  const d0 = new THREE.Vector3(...dir).normalize(); g.add(hemi, sun, sun.target);
  let RR = R;
  const sombra = r => { RR = r; Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: r * 8 + 60 }); sun.shadow.camera.updateProjectionMatrix(); };
  const follow = p => { const o = d0.clone().multiplyScalar(RR * 3 + 26); sun.target.position.set(p.x, p.y || 0, p.z); sun.position.set(p.x + o.x, (p.y || 0) + o.y, p.z + o.z); sun.target.updateMatrixWorld(); };
  sombra(R); follow(new THREE.Vector3());
  return { hemi, sun, follow, sombra };
}
function nubeG(g, x, y, z, s, noche) {
  const m = noche ? toy(0x56609c, { emissive: 0x56609c, emissiveIntensity: 0.5 }) : toy(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.55 }), kq = G(); kq.position.set(x, y, z); kq.scale.setScalar(s); g.add(kq);
  for (const [dx, dy, w, h] of [[0, 0, 3.2, 1.0], [-0.9, 0.5, 1.6, 1.0], [0.5, 0.65, 1.9, 1.2], [1.5, 0.2, 1.3, 0.8], [-1.7, 0.1, 1.1, 0.7]]) { const b = rbox(w, h, 1.2, m, { x: dx, y: dy, r: Math.min(w, h) * 0.45, shadow: false }); b.receiveShadow = false; kq.add(b); }
  return kq;
}
function cieloNoche(g) {
  const n = 420, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = hs(i, 11) * PI * 2, e = 0.08 + hs(i, 12) * 1.3, R = 1400; pos[i * 3] = cos(a) * cos(e) * R; pos[i * 3 + 1] = sin(e) * R; pos[i * 3 + 2] = sin(a) * cos(e) * R; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, fog: false })));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })); moon.position.set(-300, 520, -900); g.add(moon);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(62, 24, 16), new THREE.MeshBasicMaterial({ color: 0xbfd0ff, transparent: true, opacity: 0.16, fog: false })); halo.position.copy(moon.position); g.add(halo);
}
const VERDES = [0x4fae4a, 0x5fbf52, 0x3f9d4f, 0x78c850];
/** CAMPO: pasto hasta el horizonte (escala del gigante), colinas lejanas, camino de tierra, la LOMA (para sentarse), árboles sueltos. */
const LOMA = { x: 74, z: -46, R: 46, sy: 0.5 };                    // elipsoide: alto = R*sy = 23 m
const altoLoma = (x, z) => { const dx = x - LOMA.x, dz = z - LOMA.z, q = LOMA.R * LOMA.R - dx * dx - dz * dz; return q > 0 ? LOMA.sy * Math.sqrt(q) - 1 : 0; };
const normalLoma = (x, z, out = new THREE.Vector3()) => { const dx = x - LOMA.x, dz = z - LOMA.z, y = altoLoma(x, z) + 1; return out.set(dx / (LOMA.R ** 2), y / ((LOMA.sy * LOMA.R) ** 2), dz / (LOMA.R ** 2)).normalize(); };
function campo(scene, { noche = false } = {}) {
  const g = G(); scene.add(g);
  const bg = gradientTex(noche ? CIELO.noche : CIELO.dia), fog = new THREE.Fog(noche ? 0x2c3470 : 0xcfeeff, 260, 1300);
  const activar = () => { scene.background = bg; scene.fog = fog; };
  const tint = c => noche ? new THREE.Color(c).multiply(new THREE.Color(0.36, 0.42, 0.72)).getHex() : c;
  const L = luzGrande(g, { noche, R: 24, dir: noche ? [5, 9, 6] : [-6, 10, 7] });
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ color: tint(PASTO), map: texPasto(700), roughness: V4 ? 0.55 : 0.8 }));
  suelo.rotation.x = -PI / 2; suelo.receiveShadow = true; g.add(suelo);
  // camino de tierra (de la carpa hacia la loma)
  const cam = new THREE.Mesh(new THREE.PlaneGeometry(900, 7), new THREE.MeshStandardMaterial({ color: tint(0xc9a77a), roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1 }));
  cam.rotation.x = -PI / 2; cam.position.set(0, 0.01, 14); cam.receiveShadow = true; g.add(cam);
  // colinas lejanas (anillo)
  for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2 + hs(i, 1) * 0.1, R = 700 + hs(i, 2) * 200, rad = 110 + hs(i, 3) * 90;
    const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 22, 12), toy(tint([0x63b54a, 0x57a84a, 0x78c45a, 0x4e9f58][i % 4]))); m.scale.y = 0.4 + hs(i, 4) * 0.25; m.position.set(cos(a) * R, -8, sin(a) * R); g.add(m); }
  // la loma
  const lm = new THREE.Mesh(new THREE.SphereGeometry(LOMA.R, 48, 24), new THREE.MeshStandardMaterial({ color: tint(0x5fbf52), map: texPasto(18), roughness: 0.6 }));
  lm.scale.y = LOMA.sy; lm.position.set(LOMA.x, -1, LOMA.z); lm.receiveShadow = true; lm.castShadow = false; g.add(lm);
  // árboles sueltos (grandes: a escala del gigante se ven chiquitos) y arbustos cerca de la carpa
  const arbolito = (x, z, h = 6, c = 0) => { const kq = G(); kq.position.set(x, 0, z); g.add(kq); kq.add(rbox(0.6, h * 0.55, 0.6, tint(0x8a5a33), { y: h * 0.27, r: 0.12 }));
    kq.add(rbox(3.4, 2.8, 3.2, tint(VERDES[c % 4]), { y: h * 0.62, r: 1.0 })); kq.add(rbox(2.2, 2.0, 2.2, tint(VERDES[(c + 1) % 4]), { x: -1.1, y: h * 0.55, z: 0.4, r: 0.8 })); kq.add(rbox(2.0, 1.8, 2.0, tint(VERDES[(c + 2) % 4]), { y: h * 0.62 + 1.9, r: 0.7 })); return kq; };
  for (const [x, z, h, c] of [[-38, -40, 7, 0], [-55, 10, 6, 1], [30, -70, 8, 2], [-20, 60, 6, 3], [45, 30, 7, 0], [-90, -60, 9, 1], [110, 20, 8, 2], [-130, 40, 9, 3], [8, -110, 8, 0], [-70, -120, 10, 2]]) arbolito(x, z, h, c);
  for (let i = 0; i < 26; i++) { const x = (hs(i, 21) - 0.5) * 60, z = (hs(i, 22) - 0.5) * 50; if (Math.hypot(x - 6, z + 2) < 7) continue; const s = 0.3 + hs(i, 23) * 0.5;
    g.add(rbox(s * 1.3, s, s, tint(VERDES[i % 4]), { x, y: s * 0.45, z, r: s * 0.3 })); }
  for (let i = 0; i < 40; i++) { const x = (hs(i, 31) - 0.5) * 50, z = (hs(i, 32) - 0.5) * 40; g.add(rbox(0.12, 0.12, 0.12, [0xff5a7a, 0xffd23a, 0xffffff, 0xb96bff][i % 4], { x, y: 0.08, z, r: 0.04, shadow: false })); }
  if (!noche) for (let i = 0; i < 12; i++) nubeG(g, -500 + i * 90 + hs(i, 41) * 40, 150 + hs(i, 42) * 80, -400 - hs(i, 43) * 200 + (i % 3 === 0 ? 700 : 0), 9 + hs(i, 44) * 7, false);
  else cieloNoche(g);
  activar();
  return { group: g, anchors: {}, lights: L, update: () => {}, follow: L.follow, activar, sombra: L.sombra, noche };
}
/** Casita simple de bloques (maqueta y borde): devuelve el grupo con pivote en la base; ventanas = mallas propias (para prenderlas de noche). */
const PAREDES = [0xe0a868, 0x6f9fd8, 0xe27d6b, 0x8cc76a, 0xf2cf5b, 0xa88ad8, 0xcf6a4c, 0x63c2ae], TECHOS = [0xe0605a, 0x5c6f9c, 0x9a5f48, 0x4f9d8f, 0xc8553d, 0x7a5c9c];
function casita(i, { w = 1.3, h = 1.0, d = 1.2, noche = false } = {}) {
  const kq = G(), tint = c => noche ? new THREE.Color(c).multiply(new THREE.Color(0.4, 0.45, 0.72)).getHex() : c, vent = [];
  kq.add(rbox(w, h, d, tint(PAREDES[i % 8]), { y: h / 2, r: 0.04 * w }));
  const tc = new THREE.Mesh(new THREE.ConeGeometry(w * 0.82, h * 0.62, 4), toy(tint(TECHOS[i % 6]))); tc.rotation.y = PI / 4; tc.position.y = h + h * 0.31; tc.castShadow = true; kq.add(tc);
  kq.add(rbox(w * 0.2, h * 0.5, w * 0.2, tint(0xc86a55), { x: w * 0.25, y: h * 1.3, z: -d * 0.15, r: 0.02 }));      // chimenea
  kq.add(rbox(w * 0.22, h * 0.45, 0.02, tint(0xe63946), { x: -w * 0.2, y: h * 0.23, z: d / 2 + 0.01, r: 0.01, shadow: false }));
  for (const sx of [0.22]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w * 0.24, h * 0.24, 0.02), new THREE.MeshStandardMaterial({ color: 0xbfe9ff, emissive: 0xffd76a, emissiveIntensity: 0 }));
    m.position.set(sx * w, h * 0.6, d / 2 + 0.012); kq.add(m); vent.push(m); }
  const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, h * 0.24, d * 0.24), new THREE.MeshStandardMaterial({ color: 0xbfe9ff, emissive: 0xffd76a, emissiveIntensity: 0 })); m2.position.set(w / 2 + 0.012, h * 0.6, 0); kq.add(m2); vent.push(m2);
  kq.userData.vent = vent; return kq;
}
/** BORDE DE LA CABEZA: el tronco cortado de cerca (escala 1:1 de los vecinos): pasto arriba (y = 0), el borde en z = 0, la pared de madera
 *  bajando 55 m, el campo abajo (con la carpa chiquita y los carteles pintados: `abajo`). */
const ALTO = 55;
function borde(scene, { noche = false } = {}) {
  const g = G(); scene.add(g);
  const bg = gradientTex(noche ? CIELO.noche : CIELO.dia), fog = new THREE.Fog(noche ? 0x2c3470 : 0xcfeeff, 120, 900);
  const activar = () => { scene.background = bg; scene.fog = fog; };
  const tint = c => noche ? new THREE.Color(c).multiply(new THREE.Color(0.4, 0.45, 0.72)).getHex() : c;
  const L = luzGrande(g, { noche, R: 10, dir: noche ? [5, 9, 6] : [-6, 10, 7] });
  const RR = 60, cz = -RR;                                        // tronco gigante (radio 60 para que el borde se vea casi recto)
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(RR, RR, ALTO, 96, 1, true), new THREE.MeshStandardMaterial({ color: tint(0xffffff), map: texMadera([24, 3]), roughness: 0.6 }));
  tronco.position.set(0, -ALTO / 2 - 0.05, cz); tronco.receiveShadow = true; g.add(tronco);
  const tapa = new THREE.Mesh(new THREE.CylinderGeometry(RR + 0.25, RR + 0.25, 0.5, 96), toy(tint(0x9a5527))); tapa.position.set(0, -0.3, cz); tapa.receiveShadow = true; g.add(tapa);
  const pasto = new THREE.Mesh(new THREE.CylinderGeometry(RR - 0.4, RR - 0.4, 0.12, 96), new THREE.MeshStandardMaterial({ color: tint(PASTO), map: texPasto(60), roughness: 0.6 }));
  pasto.position.set(0, -0.06, cz); pasto.receiveShadow = true; g.add(pasto);
  // vereda, faroles y casas atrás (del pueblo de arriba)
  g.add(rbox(30, 0.06, 2.0, tint(0xc9c4b8), { y: 0.01, z: -3.2, r: 0.02 }));
  for (const x of [-6, 3.5]) { const fa = G(); fa.position.set(x, 0, -1.2); g.add(fa); fa.add(rbox(0.13, 3.5, 0.13, tint(0x3a3f52), { y: 1.75, r: 0.04 })); fa.add(rbox(0.3, 0.22, 0.3, noche ? toy(0xffe9a3, { emissive: 0xffe9a3, emissiveIntensity: 2 }) : toy(0xfff7d6), { y: 3.55, r: 0.06 })); }
  const casas = []; for (let i = 0; i < 9; i++) { const c = casita(i + 2, { w: 4.4, h: 3.4, d: 4, noche }); c.position.set(-18 + i * 4.8, 0, -7.5 - (i % 2) * 0.6); g.add(c); casas.push(c); }
  for (let i = 0; i < 6; i++) { const c = casita(i + 5, { w: 4.6, h: 4.2, d: 4, noche }); c.position.set(-15 + i * 6.3, 0, -15); g.add(c); casas.push(c); }
  // abajo: el campo con la carpa y lo pintado (se ve al mirar por el borde)
  const abajo = G(); abajo.position.set(0, -ALTO, 0); g.add(abajo);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ color: tint(PASTO), map: texPasto(500), roughness: 0.7 })); suelo.rotation.x = -PI / 2; suelo.receiveShadow = true; abajo.add(suelo);
  if (!noche) for (let i = 0; i < 8; i++) nubeG(g, -400 + i * 110, 60 + hs(i, 51) * 40, -300 - hs(i, 52) * 200, 8, false); else cieloNoche(g);
  activar();
  return { group: g, anchors: { abajo }, lights: L, update: () => {}, follow: L.follow, activar, sombra: L.sombra, casas, abajo };
}

const cpD = E.set(campo(scene, {})), cpN = E.set(campo(scene, { noche: true }));
const brD = E.set(borde(scene, {})), brN = E.set(borde(scene, { noche: true }));
const plz = E.set(plaza(scene, { cartel: TX.kiosco })), plzN = E.set(plaza(scene, { cartel: TX.kiosco, noche: true }));
const cal = E.set(calle(scene, { seed: 3 }));
const pan = E.set(panaderia(scene, { cartel: TX.pan })), panN = E.set(panaderia(scene, { cartel: TX.pan, noche: true }));
const cuN = E.set(casaLola(scene, { noche: true }));
const negro = E.prop(velo(0x000000));

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, gorro: 'sombrero', gorroColor: 0x3a2a55, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const pana = E.actor(makeBlocky(LOOKS.panadero));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const sen = E.actor(makeBlocky({ h: 1.22, skin: 0xf5cfae, shirt: 0xff9ec0, pants: 0xff9ec0, shoes: 0xe63946, hair: 0xe0b04a, pelo: 'rodete', ropa: 'vestido', mangas: 'largas', anteojos: true, seed: 5.5 }));
const vec = [1, 2, 3, 5, 6, 8, 9, 4].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
// piyamas (16): vecinos despeinados en piyama
const piy = [11, 12, 13].map((s, i) => E.actor(makeBlocky({ ...LOOKS.vecino(s), ropa: 'buzo', shirt: [0x9fd8ff, 0xffc6d9, 0xc9f2c7][i], pants: [0x9fd8ff, 0xffc6d9, 0xc9f2c7][i], gorro: null, anteojos: false })));

// ------------------------------------------------ TUNG TUNG TUNG SAHUR (gigante) ------------------------------------------------
const ESC = 26;
const sah = crearSahur({ escala: ESC }); E.prop(sah.g); sah.g.rotation.order = 'YXZ';      // rx / rz = inclinación en su propio marco
// CORRECCIÓN DE CARA (gigante): visto de abajo, la mueca de la versión normal se aplana y parece triste. Misma cara que la normal pero con
// la sonrisa más curva (comisuras más altas) para que de abajo y de lejos siga leyéndose "sonrisa" (no se toca lib/itt.js).
{ const R = sah.dims.R, m = sah.cara.children.find(o => o.isMesh && o.geometry && o.geometry.type === 'TubeGeometry');
  if (m) { const pts = []; for (let i = 0; i <= 18; i++) { const u = i / 18 * 2 - 1, x = u * 0.15, y = 0.662 + 0.085 * u * u + 0.012 * u, z = Math.sqrt(R * R - x * x) + 0.006; pts.push(new THREE.Vector3(x, y, z)); }
    m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.013, 6, false); } }
const SAH = { x: -16, z: -22, yaw: 0.22 };                          // donde está parado casi siempre (la carpa queda junto a su pie izquierdo)
const HCARA = (sah.dims.L + 0.94) * ESC;                           // altura de los ojos (~49 m)
const HCIMA = sah.dims.H * ESC;                                     // la tapa de la cabeza (~55 m)
/** pone a Sahur: o = opciones de anim + { x, z, yaw, y, rx, rz } */
function sahEn(t, o = {}) {
  const { x = SAH.x, z = SAH.z, yaw = SAH.yaw, y = 0, rx = 0, rz = 0, ...an } = o;
  sah.g.position.set(x, y, z); sah.g.rotation.set(rx, yaw, rz); sah.anim(t, { k: 0.3, ...an }); sah.g.updateMatrixWorld(true);
}
const sahCara = (out = _v) => { sah.tronco.localToWorld(out.set(0, 0.94, 0.22)); return out; };
const sahCima = (out = _v) => sah.cima.getWorldPosition(out);
// la MAQUETA del pueblo (en metros de mundo, sobre la tapa: radio ~5,7 m): casitas, panadería, fuente, torre con reloj, faroles, vecinitos
const maq = G(); sah.cima.add(maq);
const MQ = { casas: [], vent: [], vecinos: [], carteles: [], sogas: [] };
{ const RT = sah.dims.R * ESC * 0.97;
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(RT, RT, 0.1, 48), new THREE.MeshStandardMaterial({ color: PASTO, map: texPasto(6), roughness: 0.6 })); disco.position.y = 0.05; disco.receiveShadow = true; maq.add(disco);
  const plaza0 = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.04, 32), toy(0xdcd2bf)); plaza0.position.y = 0.11; maq.add(plaza0);
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + 0.25, c = casita(i, { w: 1.25, h: 0.95 + 0.25 * (i % 2), d: 1.1 }); c.position.set(cos(a) * 3.75, 0.1, sin(a) * 3.75); c.rotation.y = -a - PI / 2; maq.add(c); MQ.casas.push(c); MQ.vent.push(...c.userData.vent); }
  // fuente
  const fu = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.22, 20), toy(0xcfd8e3)); fu.position.y = 0.21; maq.add(fu);
  const ag = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.02, 20), toy(0x5fc8ff, { emissive: 0x2a9fe0, emissiveIntensity: 0.3 })); ag.position.y = 0.33; maq.add(ag);
  maq.add(rbox(0.1, 0.45, 0.1, 0xcfd8e3, { y: 0.5, r: 0.03 }));
  // torre con reloj
  const to = G(); to.position.set(-1.9, 0.1, -1.6); maq.add(to); to.add(rbox(0.55, 2.2, 0.55, 0xe9e2d6, { y: 1.1, r: 0.04 }));
  const tt = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.6, 4), toy(0xc8553d)); tt.rotation.y = PI / 4; tt.position.y = 2.5; to.add(tt);
  const rel = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), toy(0xffffff)); rel.position.set(0, 1.75, 0.28); to.add(rel);
  // faroles
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + 0.6; maq.add(rbox(0.05, 0.7, 0.05, 0x3a3f52, { x: cos(a) * 2.1, y: 0.45, z: sin(a) * 2.1 })); maq.add(rbox(0.12, 0.1, 0.12, 0xfff7d6, { x: cos(a) * 2.1, y: 0.82, z: sin(a) * 2.1, r: 0.03, shadow: false })); }
  // vecinitos (blocky a escala 0,4) en el borde
  [1, 2, 3, 5, 6, 8].forEach((s, i) => { const c = makeBlocky(LOOKS.vecino(s + 20)); c.root.scale.setScalar(0.42); const a = -PI / 2 + (i - 2.5) * 0.32; c.root.position.set(cos(a) * 4.95, 0.1, sin(a) * 4.95); c.root.rotation.y = -a + PI / 2;
    maq.add(c.root); MQ.vecinos.push({ c, a, i }); });
  // carteles clavados mirando al cielo (20-21)
  [TX.despacio, TX.cuidado, TX.despacio].forEach((tx_, i) => { const ct = cartel(tx_, { w: 1.4, h: 0.4, fondo: 0xffd23a, color: '#1e1428', borde: 0x1e1428 }); const a = i * 2.1 + 0.9;
    ct.position.set(cos(a) * 2.6, 0.75, sin(a) * 2.6); ct.rotation.set(-PI / 2 + 0.25, 0, a); ct.visible = false; maq.add(ct); MQ.carteles.push(ct); });
  // sogas entre las casas (22-23)
  for (let i = 0; i < 7; i++) { const s = rbox(0.03, 0.03, 1, 0xd9c79c, { shadow: false }); s.visible = false; maq.add(s); MQ.sogas.push(s); }
}
// (13-dic) PUEBLO DENSO del gancho (pedido del usuario, ref. "in this town everyone lives inside the backrooms"): cuadrícula de calles,
// ~70 casas de 1-2 pisos, plaza con fuente, puestos, gente, muro y torre, recortado en el círculo de la cabeza (puebloDenso en lib/itt.js).
// Se ve SOLO en P1-P3 (maqDensa(true)); el resto de los planos sigue con la maqueta aprobada (hamacas, sogas, carteles y ventanas
// dependen de MQ.casas). Los vecinitos de MQ quedan en el paseo libre del borde (r 4,95), como en P2.
const pDenso = puebloDenso(sah.dims.R * ESC * 0.93, { libre: 0.8, seed: 2 }); pDenso.position.y = 0.08; pDenso.visible = false; maq.add(pDenso);
const MQ_VIEJO = maq.children.filter(c => c !== pDenso && !MQ.vecinos.some(v => v.c.root === c) && !MQ.carteles.includes(c) && !MQ.sogas.includes(c));
const maqDensa = on => { pDenso.visible = on; MQ_VIEJO.forEach(c => { c.visible = !on; }); };
const maqVecinos = (t, modo = 'saluda') => MQ.vecinos.forEach(({ c, i }) => { c.setFace(modo === 'susto' ? 'sorprendida' : modo === 'sueño' ? 'aburrida' : 'feliz');
  c.pose(modo === 'saluda' ? ANIM.wave(t, i * 1.3) : modo === 'festeja' ? ANIM.cheer(t, i) : modo === 'mira' ? { ...ANIM.idle(t, i), lean: 0.3, head: [0.5, 0, 0] } : ANIM.idle(t, i)); c.update(t); });
const ventanas = k_ => MQ.vent.forEach((m, i) => { m.material.emissiveIntensity = (i / MQ.vent.length) < k_ ? 1.6 : 0; });
const hamaca = (t, a) => MQ.casas.forEach((c, i) => { c.rotation.z = a * sin(t * 3.2 + i * 0.9); c.rotation.x = 0.5 * a * sin(t * 2.7 + i); });
const sogas = (on) => MQ.sogas.forEach((s, i) => { s.visible = on; if (!on) return; const A = MQ.casas[i], B = MQ.casas[(i + 1) % 7]; _a.copy(A.position); _b.copy(B.position); _a.y = _b.y = 1.0;
  s.position.copy(_a).lerp(_b, 0.5); s.scale.set(1, 1, _a.distanceTo(_b)); s.rotation.set(0, Math.atan2(_b.x - _a.x, _b.z - _a.z), 0); });

// ------------------------------------------------ utilería ------------------------------------------------
const XS = new THREE.Vector3(cos(SAH.yaw), 0, -sin(SAH.yaw)), ZS = new THREE.Vector3(sin(SAH.yaw), 0, cos(SAH.yaw));
const enSah = (dx, dz, y = 0) => ({ x: SAH.x + dx * XS.x + dz * ZS.x, y, z: SAH.z + dx * XS.z + dz * ZS.z });
// la carpa naranja (frente hacia +z) y Lola en su puerta
const CARPA = { x: -8.6, z: -18.6 }, LC = { x: -7.3, z: -16.4 };
const carpa = G(); { const sh = new THREE.Shape(); sh.moveTo(-1.0, 0); sh.lineTo(1.0, 0); sh.lineTo(0, 1.45); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); geo.translate(0, 0, -1.1);
  const m = new THREE.Mesh(geo, toy(0xff8a1f)); m.castShadow = m.receiveShadow = true; carpa.add(m);
  const sh2 = new THREE.Shape(); sh2.moveTo(-0.5, 0); sh2.lineTo(0.5, 0); sh2.lineTo(0, 1.0); sh2.closePath();
  const pu = new THREE.Mesh(new THREE.ShapeGeometry(sh2), toy(0x3a1e10)); pu.position.set(0, 0.01, 1.14); carpa.add(pu);
  carpa.add(rbox(0.06, 1.7, 0.06, 0x8a5a33, { y: 0.85, z: 1.18 })); carpa.add(rbox(2.3, 0.06, 0.06, 0xffd23a, { y: 1.42, r: 0.02 }));
  for (const s of [-1, 1]) carpa.add(rbox(0.02, 0.02, 0.9, 0xffffff, { x: s * 1.25, y: 0.35, z: 1.4, rx: 0.6, shadow: false }));
  carpa.add(rbox(0.9, 0.04, 0.6, 0xff5a7a, { x: 0.3, y: 0.02, z: 1.7, r: 0.01 }));
  carpa.position.set(CARPA.x, 0, CARPA.z); carpa.rotation.y = 0.1; }
E.prop(carpa);
// balde de pintura blanca y escoba-brocha (en las manos de Lola)
const balde = G(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.2, 16), toy(0xcfd8e3)); b.position.y = -0.1; balde.add(b);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.01, 16), toy(0xffffff)); p.position.y = -0.02; balde.add(p);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 16, PI), toy(0x3a3f52)); balde.add(asa);
  for (let i = 0; i < 3; i++) balde.add(rbox(0.03, 0.06 + 0.03 * i, 0.012, 0xffffff, { x: -0.06 + 0.06 * i, y: -0.06 - 0.015 * i, z: 0.1, r: 0.01, shadow: false })); }
lola.parts.handL.add(balde); balde.position.set(0, -0.1, 0); balde.visible = false;
const escoba = G(); { escoba.add(rbox(0.03, 1.0, 0.03, 0xb9783f, { y: -0.3, r: 0.01 })); escoba.add(rbox(0.26, 0.18, 0.08, 0xe8c26a, { y: -0.86, r: 0.02 }));
  escoba.add(rbox(0.27, 0.07, 0.085, 0xffffff, { y: -0.93, r: 0.02 })); }
lola.parts.handR.add(escoba); escoba.position.set(0, -0.05, 0.02); escoba.rotation.x = -0.25; escoba.visible = false;
const lleva = (b = false, e = false) => { balde.visible = b; escoba.visible = e; };
// la soga de Lola (como itt_tito / itt_tralalero)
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
/** escobazo: el brazo derecho (escoba) barre de un lado al otro; la escoba toca el piso en cada g */
const escobazo = (t, gs) => { let p = -1; for (const g of gs) if (t > g - 0.2) p = clamp((t - (g - 0.2)) / 0.24, 0, 1) * 2 - 1;
  return { armR: [-0.85 - 0.25 * bell(p, -1, 1), 0, -0.25 + 0.9 * p], armL: [-0.4, 0, 0.3], torso: [0.12, -0.35 * p, 0], head: [0.25, -0.2 * p, 0], crouch: 0.15 }; };
/** pinta de corrido (fuera de los tríos): escobazos a ritmo f por segundo */
const pintando = (t, f_ = 1.6) => { const p = sin(t * f_ * PI * 2); return { armR: [-0.85, 0, -0.25 + 0.6 * p], armL: [-0.4, 0, 0.3], torso: [0.12, -0.25 * p, 0], head: [0.3, -0.15 * p, 0], crouch: 0.12 }; };

// carteles PINTADOS en el pasto (texto blanco con borde de brocha; se leen desde el lado de Sahur): partes que se pintan con un barrido
function texPintura(texto, { w = 2048, h = 512, color = '#ffffff', rayado = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.clearRect(0, 0, w, h);
  let px = h * 0.78; x.font = `900 ${px}px Montserrat, sans-serif`; const tw = x.measureText(texto).width; if (tw > w * 0.94) px *= w * 0.94 / tw;
  x.font = `900 ${px}px Montserrat, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (rayado) { x.strokeStyle = color; x.lineCap = 'round'; x.lineJoin = 'round';
    for (let p = 0; p < 3; p++) { x.save(); x.translate(10 * sin(p * 2.1), 8 * cos(p * 1.7)); x.rotate(0.012 * (p - 1)); x.lineWidth = 16 - p * 4; x.globalAlpha = 0.9 - p * 0.15; x.strokeText(texto, w / 2, h * 0.53); x.restore(); }
  } else {
    x.fillStyle = color; x.fillText(texto, w / 2, h * 0.53);
    x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(0,0,0,${0.15 + 0.4 * hs(i, 61)})`; x.fillRect(hs(i, 62) * w, hs(i, 63) * h, 30 + 90 * hs(i, 64), 3 + 4 * hs(i, 65)); }
    x.globalCompositeOperation = 'source-over';
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return { t, c, px, x };
}
const matPintura = (t, o = 0.95) => new THREE.MeshStandardMaterial({ map: t, transparent: true, opacity: o, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
/** Cartel del piso: `partes` (sílabas) que se pintan por separado; ancho total wm (m). Horizontal; se lee desde -z local (el lado de Sahur). */
function cartelPiso(partes, wm, { color = '#ffffff', rayado = false } = {}) {
  const texto = partes.join(''), { t, c, px, x } = texPintura(texto, { color, rayado }), g = G();
  x.font = `900 ${px}px Montserrat, sans-serif`; const tw = x.measureText(texto).width, x0 = (c.width - tw) / 2;
  let acc = x0; const cortes = [0]; for (let i = 0; i < partes.length; i++) { acc += x.measureText(partes[i]).width; cortes.push(i === partes.length - 1 ? c.width : acc + 6); }
  const hm = wm * c.height / c.width, trozos = [];
  for (let i = 0; i < partes.length; i++) { const u0 = cortes[i] / c.width, u1 = cortes[i + 1] / c.width, tex = t.clone(); tex.needsUpdate = true; tex.repeat.set(u1 - u0, 1); tex.offset.set(u0, 0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, hm), matPintura(tex)); m.rotation.set(-PI / 2, 0, PI); m.renderOrder = 3; g.add(m); trozos.push({ m, tex, u0, u1 }); }
  // ps: avance de cada parte 0..1 (barrido en el sentido de lectura)
  g.userData.pintar = (...ps) => trozos.forEach((q, i) => { const p = clamp(ps[i] ?? ps[ps.length - 1] ?? 1, 0, 1), ancho = wm * (q.u1 - q.u0);
    q.m.visible = p > 0.001; q.m.scale.x = Math.max(0.001, p * ancho); q.tex.repeat.x = (q.u1 - q.u0) * Math.max(0.001, p);
    q.m.position.set(-(-wm / 2 + wm * q.u0 + p * ancho / 2), 0.03 + 0.002 * i, 0); });
  g.userData.pintar(1); return g;
}
const enPiso = (g, p, yaw = SAH.yaw) => { g.position.set(p.x, p.y ?? 0, p.z); g.rotation.set(0, yaw, 0); };
const P_DESP = enSah(0, 19), P_PARE = enSah(-7, 31), P_SIGA = enSah(9, 31), P_BATE = enSah(2, 43);
// anchos pensados para que entren ENTEROS en el plano vertical visto desde la cabeza de Sahur (su punto de vista)
const cDesp = E.prop(cartelPiso(TX.despa, 20)); enPiso(cDesp, P_DESP);
const cPare = E.prop(cartelPiso([TX.pare], 12)); enPiso(cPare, P_PARE);
const cSiga = E.prop(cartelPiso([TX.siga], ES ? 12 : 7)); enPiso(cSiga, P_SIGA);
const cBate = E.prop(cartelPiso([TX.bate], ES ? 22 : 18)); enPiso(cBate, P_BATE);
/** POV de Sahur: cámara arriba del borde delantero de su cabeza (asoma el pueblito abajo del cuadro) mirando el cartel en P */
const camPOV = (P, { dx = 0, atras = 12, y = 46, baja = 3, fov = 50 } = {}) => (t, u) => ({ pos: [P.x - atras * ZS.x + dx * XS.x, y - baja * u, P.z - atras * ZS.z + dx * XS.z], look: [P.x, 0, P.z], fov });
const cGracias = E.prop(cartelPiso([TX.gracias], 16, { color: '#5a2e12', rayado: true }));
const G_POS = { x: LC.x + 6, z: LC.z + 9 }; enPiso(cGracias, G_POS, Math.atan2(6, 9));       // se lee desde la carpa (Lola)
// la silla pintada en la loma (respaldo, asiento, patas) + la flecha en el camino
const SILLA = (() => { const d = new THREE.Vector3(-0.86, 0, 0.51).normalize(), r = 30, x = LOMA.x + d.x * r, z = LOMA.z + d.z * r; return { x, z, y: altoLoma(x, z), d }; })();
// (13-dic) La silla pasa a dibujarse DE FRENTE (respaldo arriba = loma arriba, asiento, dos patas loma abajo) y más grande (×1,5), para
// que Sahur, sentado de frente a la cámara con la cola en el asiento, quede con la espalda contra el respaldo (antes: silla de perfil
// de 22 m y Sahur sentado en el aire 13 m arriba de la ladera). La malla sigue la curva de la loma (sin quedar flotando en las puntas).
// Las 3 partes siguen siendo respaldo / asiento / patas (los 3 escobazos del trío 55).
const SILLA_K = 1.5, SILLA_M = 22 * SILLA_K, ASIENTO_V = 317;                 // ASIENTO_V: centro del asiento en la textura (px de 512)
function texSilla(parte) { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.strokeStyle = '#ffffff'; x.lineWidth = 30; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); if (parte === 0) { x.moveTo(150, 300); x.lineTo(150, 70); x.lineTo(362, 70); x.lineTo(362, 300); x.moveTo(150, 175); x.lineTo(362, 175); }
  else if (parte === 1) { x.moveTo(118, 300); x.lineTo(394, 300); x.lineTo(394, 334); x.lineTo(118, 334); x.closePath(); }
  else { x.moveTo(146, 334); x.lineTo(146, 476); x.moveTo(366, 334); x.lineTo(366, 476); } x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const sillaGeo = new THREE.PlaneGeometry(SILLA_M, SILLA_M, 24, 24);
const silla = G(); const sillaP = [0, 1, 2].map(i => { const m = new THREE.Mesh(sillaGeo, matPintura(texSilla(i))); m.renderOrder = 3; silla.add(m); return m; });
{ const nq = normalLoma(SILLA.x, SILLA.z); silla.position.set(SILLA.x, SILLA.y + 0.15, SILLA.z); silla.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nq);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(silla.quaternion), want = new THREE.Vector3(0, 1, 0).sub(nq.clone().multiplyScalar(nq.y)).normalize();
  const ang = Math.atan2(new THREE.Vector3().crossVectors(up, want).dot(nq), up.dot(want)); silla.rotateZ(ang); silla.updateMatrixWorld(true);
  // pegar la pintura a la loma: cada vértice baja (en la normal local) hasta 0,15 m sobre el pasto
  const pa = sillaGeo.attributes.position, w = new THREE.Vector3();
  for (let i = 0; i < pa.count; i++) { w.set(pa.getX(i), pa.getY(i), 0); silla.localToWorld(w); pa.setZ(i, (altoLoma(w.x, w.z) + 0.15 - w.y) / Math.max(0.3, nq.y)); }
  pa.needsUpdate = true; sillaGeo.computeVertexNormals(); sillaGeo.computeBoundingSphere(); }
E.prop(silla);
const EASE_B = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
const sillaPintar = (a, b, c_) => { [a, b, c_].forEach((p, i) => { sillaP[i].visible = p > 0.001; sillaP[i].scale.setScalar(Math.max(0.001, EASE_B(p))); }); };
const flecha = G(); { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff';
  x.beginPath(); x.moveTo(20, 100); x.lineTo(340, 100); x.lineTo(340, 30); x.lineTo(500, 128); x.lineTo(340, 226); x.lineTo(340, 156); x.lineTo(20, 156); x.closePath(); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), matPintura(t)); m.rotation.x = -PI / 2; m.position.set(8, 0.03, 0); m.renderOrder = 3; flecha.add(m); }
const FLECHA = { x: 20, z: 4 }; flecha.position.set(FLECHA.x, 0, FLECHA.z); flecha.rotation.y = Math.atan2(-(SILLA.z - FLECHA.z), SILLA.x - FLECHA.x); E.prop(flecha);
const flechaPintar = p => { flecha.scale.set(Math.max(0.001, p), 1, 1); flecha.visible = p > 0.001; };
// (13-dic) PAISAJE DE ESCALA (pedido del usuario: que el fondo no quede vacío y se lea lo GIGANTE que es Sahur): grupos de arbolitos a la
// altura de su tobillo, granjas lejanas, cerros bajos que en cuadro le llegan a la cintura/pecho, una ruta con alambrado y un río.
// paisajeEscala (lib/itt.js). Queda despejado: los carteles pintados, la carpa, el camino, la flecha, la loma de la silla, por donde camina.
// En los planos con Lola (cast) se apaga: su fondo sigue siendo la planicie despejada (ver `plano`).
{ const ev = [{ x: SAH.x, z: SAH.z, r: 18 }, ...[-30, -15, 0, 15, 28].map(d => ({ x: SAH.x + d * ZS.x, z: SAH.z + d * ZS.z, r: 16 })),
    ...[P_DESP, P_PARE, P_SIGA, P_BATE].map(p => ({ x: p.x, z: p.z, r: 18 })), { x: CARPA.x, z: CARPA.z, r: 28 }, { x: G_POS.x, z: G_POS.z, r: 14 },
    { banda: [6, 22] }, { x: FLECHA.x + 6, z: FLECHA.z - 6, r: 18 }, { x: LOMA.x, z: LOMA.z, r: LOMA.R + 10 }, { x: 57, z: -1, r: 20 },
    { x: 110, z: -200, r: 40 }];
  for (const s of [cpD, cpN]) { s.paisaje = paisajeEscala({ centro: [SAH.x, SAH.z], evitar: ev, noche: s.noche, seed: 3,
      ruta: { desde: [-62, -78], hacia: [-330, -1450], ancho: 9 }, rio: { puntos: [[150, -95], [205, -250], [168, -420], [262, -600], [232, -800], [345, -1060], [300, -1350]], ancho: 14 } });
    s.group.add(s.paisaje); } }
// polvo del bate / pasos (esferas que se abren)
const polvo = G(); const POLVO = []; for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe8dcc6, transparent: true, opacity: 0.6, depthWrite: false })); polvo.add(m); POLVO.push(m); } E.prop(polvo);
function polvoEn(t, ts, x, z, s = 1) { let t0 = -1e9; for (const g of ts) if (t >= g) t0 = g;
  POLVO.forEach((m, i) => { const d = clamp(t - t0 - 0.01 * i, 0, 2), a = i / 18 * PI * 2; m.position.set(x + cos(a) * (0.5 + 3 * d) * s, (0.3 + 1.2 * d * hs(i, 2)) * s, z + sin(a) * (0.5 + 3 * d) * s);
    m.scale.setScalar(s * (0.4 + 1.6 * d)); m.material.opacity = 0.5 * (1 - clamp(d / 1.4, 0, 1)) * (t >= t0 ? 1 : 0); }); }
// almohadas (lluvia y montaña) y plumas
const ALM_N = 160;
const almohadas = new THREE.InstancedMesh(rbox(0.7, 0.22, 0.48, 0xffffff, { r: 0.1 }).geometry, toy(0xffffff), ALM_N); almohadas.frustumCulled = false; almohadas.castShadow = true;
{ const col = new THREE.Color(); for (let i = 0; i < ALM_N; i++) { col.set([0xffffff, 0xffe0ec, 0xdff1ff, 0xfff3c4, 0xe9ffe0][i % 5]); almohadas.setColorAt(i, col); } }
E.prop(almohadas);
const _o = new THREE.Object3D();
/** lluvia de almohadas desde t0 (o montaña quieta): centro cx, cz; alto h; radio R */
function almohadasEn(t, t0, cx, cz, { dur = 2.2, h = 3.2, R = 4.2, cielo = 30, quieta = false, s = 1.6 } = {}) {
  for (let i = 0; i < ALM_N; i++) { const q = i / ALM_N, rr = R * Math.sqrt(1 - q) * (0.8 + 0.4 * hs(i, 3)), a = hs(i, 4) * PI * 2, yf = h * q * 0.95 + 0.11;
    const ti = t0 + q * dur * 0.8, u = quieta ? 1 : clamp((t - ti) / 0.9, 0, 1), y = lerp(cielo + 6 * hs(i, 6), yf, 1 - Math.pow(1 - u, 1.4));
    _o.position.set(cx + cos(a) * rr + (1 - u) * 3 * sin(i), y, cz + sin(a) * rr); _o.rotation.set((1 - u) * (t * 2 + i), a, (1 - u) * (t * 1.5 + i * 2) + 0.15 * sin(i));
    _o.scale.setScalar(s); _o.updateMatrix(); almohadas.setMatrixAt(i, _o.matrix); }
  almohadas.instanceMatrix.needsUpdate = true;
}
const PLU_N = 300, plumas = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.14, 0.05), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.8 }), PLU_N); plumas.frustumCulled = false; E.prop(plumas);
/** plumas: ráfagas en cada t de ts desde (x, y, z) que después caen; nieve = caen parejo en un radio R */
function plumasEn(t, ts, x, y, z, { R = 6, nieve = 0, s = 2.5 } = {}) {
  for (let i = 0; i < PLU_N; i++) { const j = i % ts.length, t0 = ts[j] + 0.02 * hs(i, 1), d = t - t0, a = hs(i, 2) * PI * 2, v = 3 + 6 * hs(i, 3);
    let px, py, pz, sc = s;
    if (nieve) { px = x + (hs(i, 5) - 0.5) * 2 * R; pz = z + (hs(i, 6) - 0.5) * 2 * R; py = 0.03 + (((y - t * 0.5 - hs(i, 7) * y) % y) + y) % y; px += 0.3 * sin(t * 1.5 + i); }
    else if (d < 0) { px = x; py = -50; pz = z; sc = 0.0001; }
    else { const sube = Math.min(d, 0.5); px = x + cos(a) * v * sube * 1.2 + 0.4 * sin(t * 2 + i); pz = z + sin(a) * v * sube * 1.2 + 0.4 * cos(t * 1.7 + i);
      py = Math.max(0.03, y + 4 * sube * hs(i, 4) - 0.9 * Math.max(0, d - 0.5)); }
    _o.position.set(px, py, pz); _o.rotation.set(t * 2 + i, t * 1.3 + i * 2, t + i); _o.scale.setScalar(sc); _o.updateMatrix(); plumas.setMatrixAt(i, _o.matrix); }
  plumas.instanceMatrix.needsUpdate = true;
}
// torre con reloj (plaza de noche)
function texReloj(h = 3, m = 0) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff8e0'; x.beginPath(); x.arc(128, 128, 122, 0, 7); x.fill();
  x.strokeStyle = '#1e1428'; x.lineWidth = 10; x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; x.lineWidth = i % 3 ? 5 : 10; x.beginPath(); x.moveTo(128 + sin(a) * 100, 128 - cos(a) * 100); x.lineTo(128 + sin(a) * 114, 128 - cos(a) * 114); x.stroke(); }
  x.lineCap = 'round'; const ah = (h % 12 + m / 60) / 12 * PI * 2, am = m / 60 * PI * 2; x.lineWidth = 14; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + sin(ah) * 60, 128 - cos(ah) * 60); x.stroke();
  x.lineWidth = 9; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + sin(am) * 92, 128 - cos(am) * 92); x.stroke(); x.fillStyle = '#e63946'; x.beginPath(); x.arc(128, 128, 12, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const TORRE = { x: 0, z: -10.5 };
const torre = G(); { torre.add(rbox(2.2, 8, 2.2, 0x8f93b8, { y: 4, r: 0.06 })); torre.add(rbox(2.5, 0.3, 2.5, 0xa9add0, { y: 8.1, r: 0.05 }));
  const tt = new THREE.Mesh(new THREE.ConeGeometry(2.0, 2.4, 4), toy(0x6a3a4a)); tt.rotation.y = PI / 4; tt.position.y = 9.4; tt.castShadow = true; torre.add(tt);
  const tr = texReloj(3, 0); const r = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), new THREE.MeshStandardMaterial({ map: tr, emissive: 0xffffff, emissiveIntensity: 0.6, emissiveMap: tr })); r.position.set(0, 6.4, 1.115); torre.add(r);
  torre.add(rbox(0.6, 1.1, 0.05, 0x3a2a2a, { y: 0.55, z: 1.11, r: 0.02 })); torre.position.set(TORRE.x, 0, TORRE.z); }
E.prop(torre);
// la torta de bodas de tres pisos y la mesita con tazas
const torta = G(); const PISOS = [[0.32, 0.18, 0xfff3f6], [0.24, 0.16, 0xffe0ec], [0.16, 0.14, 0xfff3f6]].map(([r, h, c]) => { const p = G(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), toy(c)); m.position.y = h / 2; m.castShadow = true; p.add(m);
  const b = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 6, 24), toy(0xff8fb1)); b.rotation.x = PI / 2; b.position.y = h; p.add(b); torta.add(p); return { p, h }; });
{ const c = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), toy(0xe63946)); c.position.y = 0.17; PISOS[2].p.add(c); }
const tortaArmar = () => { let y = 0; PISOS.forEach(q => { q.p.position.set(0, y, 0); q.p.rotation.set(0, 0, 0); y += q.h; }); };
/** la torta se desarma en cámara lenta: d = segundos desde que empieza; piso = altura del piso relativa a la base */
const tortaCae = (d, piso = -0.78) => { tortaArmar(); PISOS.forEach((q, i) => { const u = clamp(d - 0.15 * i, 0, 3); const sx = [0.5, -0.6, 0.3][i];
  q.p.position.x += sx * u * 0.3; q.p.position.y = Math.max(piso + 0.02 * i, q.p.position.y + 0.3 * u - 0.75 * u * u); q.p.rotation.z = -sx * Math.min(u, 1.2) * 1.2; q.p.rotation.x = 0.4 * Math.min(u, 1.2) * (i - 1); }); };
E.prop(torta);
const mesita = G(); mesita.add(rbox(0.7, 0.05, 0.5, 0xfff3df, { y: 0.55, r: 0.02 })); for (const [x, z] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]]) mesita.add(rbox(0.04, 0.55, 0.04, 0xb9783f, { x, y: 0.275, z }));
const tazas = [0, 1, 2].map(i => { const tq = G(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.08, 14), toy([0xe63946, 0x3fa7d6, 0xffd23a][i])); m.position.y = 0.045; m.castShadow = true; tq.add(m);
  tq.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.01, 16), toy(0xffffff))); tq.position.set(-0.2 + 0.2 * i, 0.58, 0.02 * i); mesita.add(tq); return tq; });
E.prop(mesita);
/** tazas: saltan en cada g de ts ('salto') o la del medio tambalea desde tb y se queda ('tambalea') */
const tazasEn = (t, ts, modo = 'salto', tb = 0) => tazas.forEach((tq, i) => { let y = 0, rz = 0;
  if (modo === 'salto') for (const g of ts) { const d = t - g - 0.03 * i; if (d > 0 && d < 0.5) y = Math.max(y, 0.22 * sin(PI * d / 0.5)); rz += d > 0 ? 0.6 * Math.exp(-6 * d) * sin(20 * d) : 0; }
  else if (i === 1) { const d = t - tb; rz = d > 0 ? 0.4 * Math.exp(-2.0 * d) * sin(9 * d) : 0; }
  tq.position.y = 0.58 + y; tq.rotation.set(0, i, rz); });
// la ola de la fuente (9) y la bolsa del cartero
const ola = G(); { const m = toy(0x58c4f5, { emissive: 0x2a9fe0, emissiveIntensity: 0.3, roughness: 0.2, transparent: true, opacity: 0.85 });
  ola.add(rbox(3.2, 0.5, 3.0, m, { y: 0.25, r: 0.22 })); ola.add(rbox(0.9, 0.95, 3.0, m, { x: 1.4, y: 0.47, r: 0.4 }));
  for (let i = 0; i < 8; i++) ola.add(rbox(0.2, 0.2, 0.2, toy(0xffffff), { x: 1.7, y: 0.9 + 0.2 * hs(i, 1), z: -1.3 + i * 0.37, r: 0.08, shadow: false })); }
E.prop(ola);
const bolsa = G(); bolsa.add(rbox(0.9, 0.16, 0.42, 0x8a5a33, { y: 0.08, r: 0.06 })); bolsa.add(rbox(0.5, 0.05, 0.3, 0xfffdf4, { y: 0.18, r: 0.01, shadow: false })); E.prop(bolsa);
// el bate gigante pasando sobre los techos (12), la antena que sale volando y una chimenea que se dobla
const bateG = G(); { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.6, 22, 24), toy(0x9b5527)); m.rotation.z = PI / 2; m.castShadow = true; bateG.add(m); } E.prop(bateG);
const antena = G(); { antena.add(rbox(0.05, 1.3, 0.05, 0xcfcfd6, { y: 0.65 })); for (let i = 0; i < 3; i++) antena.add(rbox(0.7 - i * 0.15, 0.04, 0.04, 0xcfcfd6, { y: 0.9 + i * 0.16, shadow: false })); } E.prop(antena);
const chim = G(); { const p = G(); chim.add(p); p.add(rbox(0.5, 1.1, 0.5, 0xc86a55, { y: 0.55, r: 0.04 })); p.add(rbox(0.6, 0.14, 0.6, 0xe9e2d6, { y: 1.12, r: 0.04 })); chim.userData.p = p; } E.prop(chim);
// almohada de la señora y la escalera de soga
const almS = E.prop(rbox(0.5, 0.16, 0.34, 0xffe0ec, { r: 0.07 }));
const escalera = G(); { for (const s of [-1, 1]) escalera.add(rbox(0.05, 20, 0.05, 0xd9c79c, { x: s * 0.3, y: -10 })); for (let i = 0; i < 40; i++) escalera.add(rbox(0.6, 0.05, 0.05, 0xb9783f, { y: -0.3 - i * 0.5, r: 0.02 })); } E.prop(escalera);
// globos
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const gb = (txt, o = {}) => E.prop(globo(txt, { alto: 0.22, ...o }));
const B = { zzz: gb('ZZZ', { alto: 0.24, cola: 1 }) };

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// ------------------------------------------------ planos: envoltorio ------------------------------------------------
const CAMPO = new Set([cpD, cpN, brD, brN]);
/** d.near (cámara), d.sombra (radio de sombra de los sets gigantes), d.fin: t => opacidad del negro */
const plano = d => {
  const on = d.on, post = d.post; if (typeof d.cam === 'function') d.camPost = true;
  const near = d.near ?? (CAMPO.has(d.set) ? 0.3 : 0.1);
  d.ver = [...(d.ver || []), ...(d.fin ? [negro] : [])];
  d.on = (t, u, kk, dd) => {
    if (camera.near !== near) { camera.near = near; camera.far = near > 0.2 ? 4000 : 600; camera.updateProjectionMatrix(); }
    if (d.set.sombra) d.set.sombra(d.sombra ?? 14);
    lleva(false, false); MQ.carteles.forEach(c => { c.visible = false; }); sogas(false); hamaca(0, 0); ventanas(d.set === cpN ? 0.25 : 0); maq.rotation.set(0, 0, 0);
    maqDensa(false); if (d.set.paisaje) d.set.paisaje.visible = !(d.cast || []).includes(lola);       // (13-dic) planos de Lola: planicie despejada
    cDesp.userData.pintar(1); cPare.userData.pintar(1); cSiga.userData.pintar(1); cBate.userData.pintar(1); flechaPintar(1); sillaPintar(1, 1, 1);
    [cDesp, cPare, cSiga, cBate].forEach(g => g.children.forEach(m => { m.material.opacity = d.set === cpN ? 0.16 : 0.95; }));
    if (on) on(t, u, kk, dd); };
  d.post = (t, u, kk, dd) => { if (post) post(t, u, kk, dd); if (d.fin) negro.poner(camera, d.fin(t)); };
  return E.plano(d);
};
/** Cámara que encuadra una cara a la altura yC (la cara en el tercio de arriba, el subtítulo cae en el pecho). yaw = 0: cámara del lado +z. */
function enc(p, yC, { d = 1.8, yaw = 0, lado = 0, fov = 40, acerca = 0.14, dy = 0.05, arriba = 0.42 } = {}) {
  const hh = d * Math.tan(fov * PI / 360), look = yC - arriba * hh;
  const P = (dd, ll_) => [p.x + sin(yaw) * dd + cos(yaw) * ll_, yC + dy, p.z + cos(yaw) * dd - sin(yaw) * ll_];
  return [{ pos: P(d, lado), look: [p.x, look, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, look + 0.005, p.z], fov }];
}
const cam2 = (a, la, b, lb, fov = 44, fov2 = fov) => [{ pos: a, look: la, fov }, { pos: b, look: lb, fov: fov2 }];
/** cámara relativa a Sahur (en su marco: x = su izquierda, z = adelante), mirando a un punto de su marco */
const camSah = (dx, y, dz, lx, ly, lz, { fov = 46, dx2 = dx, y2 = y, dz2 = dz, roll = 0 } = {}) => (t, u, kk) => {
  const e = kk, px = lerp(dx, dx2, e), py = lerp(y, y2, e), pz = lerp(dz, dz2, e); const o = sah.g.position;
  return { pos: [o.x + px * XS.x + pz * ZS.x, py, o.z + px * XS.z + pz * ZS.z], look: [o.x + lx * XS.x + lz * ZS.x, ly, o.z + lx * XS.z + lz * ZS.z], fov, roll }; };
const YL = 1.0;
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
  const Gs = husses(i), gs = golpesHuss(inicioTrioHuss(Gs));
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.3); });
  cams.forEach((cam, j) => plano({ ...base, t: gs[j], cam, golpes: [[gs[j], amp]], on: (t, u, kk) => on(t, j, u, kk), post: post ? (t, u, kk) => post(t, j, u, kk) : undefined }));
  return gs;
}
const globos = (t, j, gs, c = lola, o = {}) => { gL.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(gL[j], c, t, gs[j] - 0.03, Infinity, { sube: 0.1, lado: j === 1 ? -0.18 : 0.14, s: 0.8 + 0.05 * j, ...o }); };
const VLC = Math.atan2(5.9, 4.9);                                   // Lola mirando a cámara con el pie y la carpa atrás
const lolaC = (t, cara = 'picara', extra = {}, p = LC, yaw = VLC) => { put(lola, p.x, p.z, yaw); lola.setFace(cara); lola.pose(lolaIdle(t, extra)); };
const sahQ = (t, o = {}) => sahEn(t, { mira: [0.35, 0], ...o });
/** caminata del gigante: avanza `vel` m/s hacia adelante desde d0; devuelve también los instantes en que apoya cada pie */
const sahCamina = (t, t0, { vel = 5, d0 = 0, swing = 0.3, extra = {}, base = SAH } = {}) => { const d = d0 + vel * (t - t0), w = d / sah.paso(swing);
  sahEn(t, { x: base.x + d * ZS.x, z: base.z + d * ZS.z, walk: w, swing, mira: [0.35, 0], ...extra }); };
const pisadas = (t0, t1, { vel = 5, d0 = 0, swing = 0.3 } = {}) => { const P = sah.paso(swing), out = []; for (let kq = 0; kq < 40; kq++) { const w = 0.25 + 0.5 * kq, tt = t0 + (w * P - d0) / vel; if (tt > t1) break; if (tt >= t0) out.push(tt); } return out; };
/** vecino sentado (banco de la plaza): y = -leg*0.45 */
const SENT = { legL: [-1.5, 0, 0.12], legR: [-1.5, 0, -0.12] };
/** pone al personaje "colgando" de costado cuando la cámara está rolada (r): gira el cuerpo alrededor del eje de la cámara */
const _fw = new THREE.Vector3();
const colgado = (c, r) => { camera.getWorldDirection(_fw); c.root.rotateOnWorldAxis(_fw, -r); };

// ================================================ 1-3 · EL GANCHO ================================================
// (13-dic) Aplicada anim3d/inthistown/FORMULA_PRIMEROS_4S.md (manda sobre el pedido de latigazos/duplicar cortes): 3 cortes SECOS en
// 0-4 s, cada uno 0,05 s antes del inicio de una palabra con información nueva; cámara siempre empujando; roll 0 en la apertura y en
// Lola (4-6° solo en el plano de la gente); sin negro, sin fundido, sin latigazos; whoosh solo en el arranque; zoom-punch en el 1.er huss.
//   P1  0 → "viven"            AÉREO 3/4 de frente en picado (~40°): el pueblo en la cabeza y los OJOS de Sahur debajo (cuadro 0
//                              reconocible). Dron: escala +40 % en 0,30 s con freno (ease-out cúbico) y después +6 %/s
//   P2  "viven arriba de"       los vecinitos saludando arriba de la cabeza (roll 5°, push ~10 %/s)
//   P3  "Tung Tung Tung Sahur"  la cara de frente (los tungs en su cara), push ~9 %/s
//   P4  "menos yo. Yo vivo en una carpa."  Lola de frente con la carpa atrás, push ~10 %/s, hasta el trío
const T_VIVEN = W(1, 'viven', 'lives') + 0.01, T_TUNG = W(1, 'tung', 'tung') + 0.01, T_MENOS = W(1, 'menos', 'except') + 0.01;
const W1 = { vel: 5.5, d0: -26 };
const P1 = pisadas(0, T_MENOS, W1); P1.forEach(tt => sfx(tt, 'thud', 0.5));
sfx(0, 'whoosh', 0.25);
const sahW1 = (t, mira = 0.35) => { sahCamina(t, 0, { ...W1, extra: { hombro: 1, mira: [mira, 0] } }); maqVecinos(t, 'saluda'); };
/** cámara en órbita alrededor de la cima (a = 0: de frente, lado +z de Sahur; a = PI: de atrás), mirando a cima + ly */
const orbitaCima = (a, R, y, ly, fov, roll = 0) => { sahCima(_a); const fx = sin(a), fz = cos(a);
  return { pos: [_a.x + R * (fx * XS.x + fz * ZS.x), _a.y + y, _a.z + R * (fx * XS.z + fz * ZS.z)], look: [_a.x, _a.y + ly, _a.z], fov, roll }; };
/** escala del dron de la fórmula: +40 % en 0,30 s (ease-out cúbico) y después +6 %/s */
const escDron = u => u < 0.3 ? 1 + 0.4 * (1 - (1 - u / 0.3) ** 3) : 1.4 * (1 + 0.06 * (u - 0.3));
const AER = { D: 21, el: 46, ly: -2.2, a: 0.12, fov: 50 };              // aéreo P1 (13-dic): distancia inicial, picado, punto de mira bajo la tapa
// P1 · AÉREO 3/4 de frente en picado: el pueblo en la tapa de la cabeza y la cara (ojos grandes) debajo; ly = +1: la cara queda
// debajo del subtítulo (y ~65 %), no detrás
// (13-dic) pedido del usuario: el pueblo DENSO (puebloDenso) y la cámara 3/4 mucho más cerca (antes D = 46 m: una maqueta chiquita con
// un fondo verde enorme). D0 = 21 m, picado 46°: en el cuadro 0 el borde redondo entra justo de lado a lado, el pueblo ocupa ~19-62 %
// del alto y abajo asoman las cejas y los ojos (se reconoce la cabeza de Sahur); con el +40 % del dron el pueblo pasa a llenar la mitad
// de arriba. Mira 2,2 m por debajo de la tapa.
plano({ t: 0, set: cpD, cast: [], ver: [sah.g], sombra: 70, golpes: P1.map(tt => [tt, 0.25]),
  on() { maqDensa(true); }, post(t) { sahW1(t); pDenso.update(t); },
  cam: (t, u) => { const s = escDron(u), D = AER.D / s, el = AER.el * PI / 180, ly = AER.ly; return orbitaCima(AER.a, D * cos(el), ly + D * sin(el), ly, AER.fov, 0); } });
// P2 · los vecinitos (miran hacia atrás de Sahur) saludando en el borde de la cabeza, la plaza detrás
plano({ t: T_VIVEN, set: cpD, cast: [], ver: [sah.g], sombra: 30, golpes: P1.filter(tt => tt > T_VIVEN).map(tt => [tt, 0.06]),
  on() { maqDensa(true); }, post(t) { sahW1(t); pDenso.update(t); },
  cam: (t, u, kk) => orbitaCima(lerp(PI - 0.14, PI - 0.32, kk), lerp(9.6, 8.6, kk), lerp(2.6, 2.35, kk), 0.5, 46, -0.085) });
// P3 · "Tung Tung Tung Sahur": de frente, la cara (ojos grandes) y la maqueta arriba
plano({ t: T_TUNG, set: cpD, cast: [], ver: [sah.g], sombra: 70, golpes: P1.filter(tt => tt > T_TUNG).map(tt => [tt, 0.25]),
  on() { maqDensa(true); }, post(t) { sahW1(t, 0.15); pDenso.update(t); },
  cam: camSah(10, HCARA + 1, 46, 0, HCARA - 7, 0, { fov: 44, dx2: 7, dz2: 39 }) });
// P4 · "…menos yo. Yo vivo en una carpa." Lola de frente con la carpa y el pie de Sahur atrás. A CÁMARA (hasta el trío)
plano({ t: T_MENOS, set: cpD, cast: [lola], ver: [sah.g, carpa, soga], sombra: 12, foco: V3(LC.x, 0, LC.z),
  on(t, u) { lolaC(t, t < f(2).start + 0.1 ? 'aburrida' : 'picara', t < f(2).start + 0.1 ? { head: [0.02, 0, 0.06] } : { armL: [-0.35, 0, 0.2], armR: [-0.35, 0, -0.2], head: [-0.04, 0.12, 0] }); },
  post(t) { sahQ(t, { hombro: 1 }); sogaEn(lola, 0, 1); },
  cam: enc(LC, YL, { d: 2.1, yaw: VLC, lado: 0.15, fov: 42, arriba: 0.25, acerca: 0.3 }) });
// 3 · trío: TRES SALTOS DE SOGA (los pies tocan el pasto en cada huss). A CÁMARA
const g3 = GS(3);
trioHuss(2, { set: cpD, cast: [lola], ver: [sah.g, carpa, soga, ...gL], sombra: 12, foco: V3(LC.x, 0, LC.z) }, [
  conPunch(enc(LC, YL, { d: 1.8, yaw: VLC, lado: 0.2, fov: 42, acerca: 0.1, arriba: 0.3 }), g3[0], { ancla: [0.4, 1.6] }),     // zoom-punch + temblor en el 1.er huss (FORMULA_PRIMEROS_4S)
  cam2([LC.x + 1.3, 0.25, LC.z + 1.4], [LC.x, 0.25, LC.z], [LC.x + 1.25, 0.25, LC.z + 1.35], [LC.x, 0.26, LC.z], 46),
  cam2([LC.x + 4.2, 1.0, LC.z + 3.4], [LC.x - 1.4, 2.2, LC.z - 1.6], [LC.x + 4.0, 1.0, LC.z + 3.2], [LC.x - 1.4, 2.3, LC.z - 1.6], 50),
], (t) => { put(lola, LC.x, LC.z, VLC); lola.setFace('grito'); lola.pose(saltaTrio(t, g3, vueltasTrio(t, g3) * PI * 2)); },
(t, j) => { sahQ(t); sogaEn(lola, vueltasTrio(t, g3) * PI * 2); globos(t, j, g3); });
g3.forEach(g => sfx(g, 'tap', 0.4)); sfx(g3[0], 'boom', 0.3);      // golpe grave en el 1.er huss (fórmula)
// 3.5 · (pedido de retención) "Hasta que un día, Sahur hizo algo que nunca había hecho." Lola A CÁMARA, cómplice · los ojos gigantes
// de Sahur mirando a los costados (buscando algo: se paga en la 51-52, cuando se quiere sentar, y en el "GRACIAS")
const T35q = mitad(3.5, 0.5);
plano({ t: f(3.5).start, set: cpD, cast: [lola], ver: [sah.g, carpa, soga], sombra: 12, foco: V3(LC.x, 0, LC.z),
  on(t, u) { lolaC(t, 'picara', { lean: 0.08 * sm(u, 0, 0.6), head: [0.06, 0, 0.12], armR: [-0.35, 0, -0.2], armL: [-0.35, 0, 0.2] }); }, post(t) { sahQ(t); sogaEn(lola, 0, 1); },
  cam: enc(LC, YL, { d: 1.6, yaw: VLC, lado: -0.1, fov: 40, acerca: 0.25, arriba: 0.3 }) });
plano({ t: T35q, set: cpD, cast: [], ver: [sah.g], sombra: 40,
  post(t, u) { sahQ(t, { mira: [0.5, sin(u * PI * 2.2) * 0.9], giro: 0.12 * sin(u * PI * 2.2) }); },
  cam: camSah(0, HCARA, 34, 0, HCARA + 0.5, 0, { fov: 40, dz2: 29 }) });
sfx(T35q, 'riser', 0.25);

// ================================================ 4-13 · COSAS DE SAHUR ================================================
// 4 · plaza (arriba): tranquila… un segundo
const PZ = { x: -1.5, z: 1.4 };
plano({ t: f(4).start, set: plz, cast: [vec[0], vec[1], vec[2]], ver: [],
  on(t) { put(vec[0], -3.4, -0.6, 0.6); put(vec[1], 1.0, 0.3, -0.5); put(vec[2], 1.9, 0.6, -0.9); vec.slice(0, 3).forEach((c, i) => { c.setFace('feliz'); c.pose(i === 1 ? ANIM.talk(t, i) : ANIM.idle(t, i)); }); },
  cam: cam2([-2.2, 1.4, 6.2], [-0.6, 1.2, -1.5], [-2.0, 1.38, 5.7], [-0.6, 1.2, -1.5], 46) });
// 5 · "Sahur hace cosas de Sahur." (desde abajo, enorme, cara de nada)
plano({ t: f(5).start, set: cpD, cast: [], ver: [sah.g, carpa], sombra: 60,
  post(t) { sahQ(t, { mira: [0.7, 0.05 * sin(t)] }); },
  cam: camSah(14, 2.0, 50, 0, HCARA - 4, 0, { fov: 54, dx2: 2, y2: 7, dz2: 40 }) });
// 6 · "Camina." (paso: terremoto) · "Y cada paso es un terremoto." (arriba: tazas saltando, un vecino rebota en el banco)
const T6b = W(6, 'y', 'every');
const W6 = { vel: 6, d0: -10 }, P6 = pisadas(f(6).start, f(7).start, W6).map(tt => tt);
P6.forEach(tt => { sfx(tt, 'thud', 0.6); sfx(tt + 0.02, 'clang', 0.15); });
plano({ t: f(6).start, set: cpD, cast: [], ver: [sah.g], sombra: 70, golpes: P6.map(tt => [tt, 0.5]),
  post(t) { sahCamina(t, f(6).start, { ...W6, extra: { cuelga: 0.3 } }); maqVecinos(t, 'susto'); },
  cam: camSah(-70, 12, 50, 0, 22, 10, { fov: 50, dz2: 56 }) });
const MS = { x: -2.9, z: 0.9 };
const sillita = G(); sillita.add(rbox(0.42, 0.05, 0.4, 0xe8744f, { y: 0.42, r: 0.02 })); sillita.add(rbox(0.42, 0.45, 0.05, 0xe8744f, { y: 0.66, z: -0.18, r: 0.02 }));
for (const [x, z] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) sillita.add(rbox(0.04, 0.42, 0.04, 0x3a3f52, { x, y: 0.21, z }));
E.prop(sillita);
plano({ t: T6b, set: plz, cast: [vec[3]], ver: [mesita, sillita], golpes: P6.filter(tt => tt > T6b).map(tt => [tt, 0.08]).concat([[T6b + 0.05, 0.08]]),
  on(t) { mesita.position.set(MS.x, 0, MS.z); mesita.rotation.y = 0.3; const ts = [T6b + 0.05, ...P6.filter(tt => tt > T6b)]; tazasEn(t, ts);
    const sal = ts.reduce((s, g) => Math.max(s, t > g ? 0.18 * Math.exp(-5 * (t - g)) * Math.abs(sin(14 * (t - g))) : 0), 0);
    sillita.position.set(MS.x + 0.78, sal * 0.4, MS.z - 0.12); sillita.rotation.set(0, -0.9, 0.3 * sal);
    put(vec[3], MS.x + 0.75, MS.z - 0.1, -0.9, 0.45 - vec[3].dims.leg * 0.92 + sal); vec[3].setFace('sorprendida'); vec[3].pose({ ...ANIM.idle(t), ...SENT, armL: [-0.6, 0, 0.5], armR: [-0.6, 0, -0.5] }); },
  cam: cam2([MS.x + 0.5, 1.0, MS.z + 2.4], [MS.x + 0.35, 0.65, MS.z], [MS.x + 0.48, 0.98, MS.z + 2.2], [MS.x + 0.35, 0.66, MS.z], 44) });
// la silla del vecino (6): un banco de la plaza ya está; se suma una sillita
// 7 · panadería: "Al panadero se le cae la torta." (en cámara lenta) · "Todos los días." (ni grita)
const PAN = pan.anchors, MOS = PAN.mostrador, T7b = W(7, 'todos', 'every');
const panaTras = (t, cara = 'aburrida', extra = {}) => { put(pana, PAN.panadero.x, PAN.panadero.z + 0.2, 0.15); pana.setFace(cara); pana.pose(lolaIdle(t, extra)); };
plano({ t: f(7).start, set: pan, cast: [pana], ver: [torta], golpes: [[f(7).start + 0.25, 0.06]],
  on(t, u) { panaTras(t, 'neutral', { armL: [-0.9, 0, 0.2], armR: [-0.9, 0, -0.2] }); torta.position.set(MOS.x, MOS.y, MOS.z + 0.1); tortaCae(Math.max(0, u - 0.2) * 0.55); },
  cam: cam2([MOS.x + 0.2, MOS.y + 0.35, MOS.z + 2.0], [MOS.x, MOS.y + 0.1, MOS.z], [MOS.x + 0.18, MOS.y + 0.32, MOS.z + 1.8], [MOS.x, MOS.y + 0.08, MOS.z], 42) });
sfx(f(7).start + 0.25, 'thud', 0.3);
plano({ t: T7b, set: pan, cast: [pana], ver: [torta],
  on(t) { panaTras(t, 'aburrida', { head: [0.15, 0, 0] }); torta.position.set(MOS.x, MOS.y, MOS.z + 0.1); tortaCae(3); },
  cam: (t, u) => { pana.headTop(_a); return { pos: [_a.x + 0.3, _a.y - 0.2, _a.z + 1.3 - 0.06 * u], look: [_a.x, _a.y - 0.35, _a.z], fov: 40 }; } });
sfx(T7b + 0.1, 'splash', 0.15);
// 8 · "Mira abajo:" (la cabeza baja) · "se inclina la plaza." (rampa: vecinos resbalando, agarrados de los bancos)
const T8b = Math.max(f(8).start + 0.5, W(8, 'se', 'the'));
plano({ t: f(8).start, set: cpD, cast: [], ver: [sah.g], sombra: 60,
  post(t, u) { sahQ(t, { mira: [lerp(0.2, 1.2, sm(u, 0.1, 0.8)), 0] }); maqVecinos(t, 'susto'); },
  cam: camSah(-46, HCARA - 2, 26, 0, HCARA - 2, 0, { fov: 44, dz2: 24 }) });
const ROLL8 = 0.32;
plano({ t: T8b, set: plz, cast: [vec[4], vec[5], vec[6]], ver: [],
  on(t, u) { const s = sm(u, 0, 0.6); [[vec[4], -3.6, 1.6], [vec[5], -2.4, 2.4], [vec[6], -1.2, 1.9]].forEach(([c, x, z], i) => { const dx = 0.5 * s * (1 + 0.3 * i);
    put(c, x - dx, z, 0.2 + 0.3 * i); c.setFace(i === 1 ? 'grito' : 'sorprendida'); c.pose({ ...ANIM.idle(t, i), lean: 0.25, armL: [-1.4, 0, 0.6], armR: [-1.6, 0, -0.3], head: [0.1, 0.3, 0.2] }); colgado(c, -ROLL8 * 0.8); }); },
  cam: (t, u) => ({ pos: [-2.3, 1.3, 6.0], look: [-2.3, 1.0, 1.0], fov: 48, roll: -ROLL8 * sm(u, 0, 0.3) }) });
sfx(T8b, 'roll', 0.35);
// 10 · "Gira la cabeza." · "Y el pueblo da la vuelta." (cenital: el pueblo girando como un plato)
const T10b = W(10, 'y', 'the');
plano({ t: f(10).start, set: cpD, cast: [], ver: [sah.g], sombra: 60,
  post(t, u) { sahQ(t, { giro: 1.1 * sm(u, 0.15, 0.9), mira: [0.3, 0] }); maqVecinos(t, 'susto'); },
  cam: camSah(14, HCARA + 6, 44, 0, HCARA, 0, { fov: 44, dz2: 40 }) });
plano({ t: T10b, set: cpD, cast: [], ver: [sah.g], sombra: 30,
  post(t, u) { sahQ(t, { giro: 1.1 + 2.2 * u, mira: [0.3, 0] }); maqVecinos(t, 'susto'); },
  cam: (t, u) => { sahCima(_a); return { pos: [_a.x + 2.5, _a.y + 15, _a.z + 3.5], look: [_a.x, _a.y, _a.z], fov: 46 }; } });
sfx(T10b, 'whoosh', 0.4);
// 11 · atril: "La alcaldesa empieza de frente." · "Termina de espaldas." (la cámara = el pueblo gira; ella sigue hablando)
const AT = atril({}); AT.group.position.set(-1.8, 0, 0.6); E.prop(AT.group);
const ATp = { x: -1.8, z: 0.6 + AT.anchors.orador.z };
plano({ t: f(11).start, set: plz, cast: [alc, vec[0], vec[1]], ver: [AT.group],
  on(t) { AT.update(t); put(alc, ATp.x, ATp.z, 0, AT.anchors.orador.y); alc.setFace('hablando'); alc.pose(ANIM.talk(t)); put(vec[0], -2.8, 2.6, PI - 0.3); put(vec[1], -0.9, 2.8, PI + 0.3); vec.slice(0, 2).forEach((c, i) => { c.setFace('feliz'); c.pose(ANIM.listen(t, i)); }); },
  cam: (t, u) => { const a = PI * lin(t, f(11).start, f(12).start); return { pos: [ATp.x + sin(a) * 3.2, 1.6, ATp.z + cos(a) * 3.2], look: [ATp.x, 1.2, ATp.z], fov: 44 }; } });
// 12 · "El bate al hombro peina los techos." (el bate pasa rozando: chimenea que se dobla, antena que sale volando)
const T12 = mitad(12, 0.35);
plano({ t: f(12).start, set: cal, cast: [], ver: [bateG, antena, chim], golpes: [[T12 + 0.1, 0.05]],
  on(t) { const x = lerp(-16, 16, (t - T12 + 0.35) / 0.9); bateG.position.set(x, 7.6, -4.6); bateG.rotation.set(0, 0, -0.06);
    const d = t - (T12 + 0.05); antena.position.set(0.8 + (d > 0 ? 6 * d : 0), 6.1 + (d > 0 ? 5 * d - 5 * d * d : 0), -5.2); antena.rotation.set(0, 0.4, d > 0 ? -3 * d : 0);
    chim.position.set(-2.4, 5.6, -5.6); chim.userData.p.rotation.z = -1.0 * sm(t, T12 - 0.25, T12 - 0.05); },
  cam: (t, u) => ({ pos: [-0.9 + 1.2 * u, 1.4, 3.6 - 0.5 * u], look: [-0.9 + 0.9 * u, 5.6, -4.8], fov: 52 }) });
sfx(T12 - 0.3, 'whoosh', 0.55); sfx(T12 + 0.05, 'clang', 0.4);
// 13 · flash: "Y si un día se sienta…" (la plaza de costado, vecinos colgando de los faroles) · "…se da vuelta todo." Lola seria, A CÁMARA
const T13b = mitad(13, 0.5);
const FAR = [[-7.2, 2.2], [7.2, 2.2]];
function plazaDeCostado(t, u, roll = 1.2) {
  [[vec[4], -7.45, 2.75, 0.3], [vec[5], -6.95, 3.0, -0.2], [vec[6], -7.7, 2.2, -0.4], [vec[7], -6.5, 2.55, 0.2]].forEach(([c, x, z, yaw], i) => {
    put(c, x, z, yaw, 1.45 + 0.08 * sin(t * 5 + i) - 0.25 * (i % 2)); c.setFace(i % 2 ? 'grito' : 'sorprendida');
    c.pose({ armL: [0, 0, 2.9 + 0.1 * sin(t * 6 + i)], armR: [0, 0, -2.9 - 0.1 * sin(t * 6 + i)], legL: [0.3 * sin(t * 8 + i), 0, 0.1], legR: [-0.3 * sin(t * 8 + i), 0, -0.1] }); colgado(c, roll); }); }
plano({ t: f(13).start, set: plz, cast: vec.slice(4, 8), ver: [],
  on(t, u) { plazaDeCostado(t, u, 1.2); },
  cam: (t, u) => ({ pos: [-4.6, 2.5, 7.6 - 0.3 * u], look: [-7.1, 2.4, 2.4], fov: 54, roll: 1.2 }) });
sfx(f(13).start, 'boom', 0.35);
plano({ t: T13b, set: cpD, cast: [lola], ver: [sah.g, carpa], sombra: 12, foco: V3(LC.x, 0, LC.z),
  on(t) { lolaC(t, 'neutral', { head: [0.03, 0, 0] }); }, post(t) { sahQ(t); },
  cam: enc(LC, YL, { d: 1.45, yaw: VLC, lado: 0.04, fov: 40, arriba: 0.3 }) });

// ================================================ 14-18 · LAS TRES DE LA MAÑANA ================================================
// 14 · torre con reloj: 3:00
const relojCam = (u, d = 7) => ({ pos: [TORRE.x + 0.6, 2.0 + 2.4 * u, TORRE.z + 1.1 + d], look: [TORRE.x, 6.0, TORRE.z + 1.1], fov: 40 });
plano({ t: f(14).start, set: plzN, cast: [], ver: [torre], cam: (t, u) => relojCam(u) });
sfx(f(14).start + 0.2, 'clang', 0.35);
// 15 · TUNG: tres golpes del bate contra el piso; arriba se prenden las ventanas; un vecino se cae de la cama
const gt15 = GT(15), BAT0 = (() => { sahEn(0, { golpe: 1 }); sah.puntaBate(_a); return { x: _a.x, z: _a.z }; })();
const sahTung = (t, N, gs, extra = {}) => sahQ(t, { golpe: golpeBate(t, gs, TUNG_ORIG_BATE), boca: bocaTung(t, N), dormido: 0.6, mira: [0.6, 0], ...extra });
gt15.forEach(g => { sfx(g, 'thud', 0.55); sfx(g, 'boom', 0.25); });
plano({ t: gt15[0], set: cpN, cast: [], ver: [sah.g, polvo], sombra: 60, golpes: [[gt15[0], 0.6]],
  post(t) { sahTung(t, 15, gt15); polvoEn(t, gt15, BAT0.x, BAT0.z, 1.2); },
  cam: camSah(36, 8, 70, 4, 24, 8, { fov: 52, dz2: 66 }) });
plano({ t: gt15[1], set: cpN, cast: [], ver: [sah.g], sombra: 30, golpes: [[gt15[1], 0.25]],
  post(t) { sahTung(t, 15, gt15); ventanas(t < gt15[1] + 0.08 ? 0.4 : 0.75); maqVecinos(t, 'susto'); },
  cam: (t, u) => { sahCima(_a); return { pos: [_a.x + 7 * ZS.x + 5 * XS.x, _a.y + 6, _a.z + 7 * ZS.z + 5 * XS.z], look: [_a.x, _a.y + 0.6, _a.z], fov: 46 }; } });
const CAMA = cuN.anchors.cama;
plano({ t: gt15[2], set: cuN, cast: [vec[2]], ver: [], golpes: [[gt15[2], 0.08]],
  on(t, u) { const d = Math.max(0, t - gt15[2]), cae = Math.min(1, d / 0.35); put(vec[2], CAMA.x + 0.25 + 0.6 * cae, CAMA.z + 0.25, PI / 2, lerp(CAMA.y + 0.32, 0.12, cae));
    vec[2].root.rotation.z = lerp(-PI / 2, -PI / 2 - 0.6, cae); vec[2].setFace(d > 0.05 ? 'sorprendida' : 'neutral'); vec[2].pose({ ...ANIM.idle(t), armL: [-0.5 * cae, 0, 1.2 * cae], armR: [-0.5 * cae, 0, -1.2 * cae] }); },
  cam: cam2([CAMA.x + 2.6, 1.3, CAMA.z + 2.0], [CAMA.x + 0.6, 0.35, CAMA.z + 0.2], [CAMA.x + 2.5, 1.28, CAMA.z + 1.9], [CAMA.x + 0.6, 0.36, CAMA.z + 0.2], 50) });
// 16 · "Es su despertador. Todas las noches." (vecinos en piyama, despeinados)
plano({ t: f(16).start, set: plzN, cast: piy, ver: [],
  on(t) { piy.forEach((c, i) => { put(c, -2.6 + 1.0 * i, 1.2 + 0.25 * (i % 2), -0.1 + 0.15 * i); c.setFace('aburrida'); c.pose({ ...ANIM.idle(t, i), lean: 0.1, head: [0.2, 0.1 * sin(t + i), 0.15 * (i - 1)], armL: [0.1, 0, 0.05], armR: [0.1, 0, -0.05] }); }); },
  cam: cam2([-1.6, 1.1, 5.4], [-1.6, 0.85, 1.3], [-1.6, 1.08, 5.1], [-1.6, 0.86, 1.3], 46) });
// 17 · "Se despiertan todos." (arriba todo prendido) · "Menos él." (Sahur roncando parado)
const T17b = W(17, 'menos', 'except');
plano({ t: f(17).start, set: cpN, cast: [], ver: [sah.g], sombra: 30,
  post(t) { sahQ(t, { dormido: 1 }); ventanas(1); maqVecinos(t, 'susto'); },
  cam: (t, u) => { sahCima(_a); return { pos: [_a.x + 9 * ZS.x - 4 * XS.x, _a.y + 4.5 + u, _a.z + 9 * ZS.z - 4 * XS.z], look: [_a.x, _a.y + 0.5, _a.z], fov: 46 }; } });
plano({ t: T17b, set: cpN, cast: [], ver: [sah.g, B.zzz], sombra: 40,
  post(t) { sahQ(t, { dormido: 1, mira: [0.2, 0] }); sah.tronco.scale.y *= 1 + 0.012 * sin(t * 3); sahCara(_a); B.zzz.position.set(_a.x + 5 * XS.x, _a.y + 7, _a.z + 5 * XS.z); B.zzz.quaternion.copy(camera.quaternion); B.zzz.scale.setScalar(14 * (1 + 0.08 * sin(t * 3))); B.zzz.visible = true; },
  cam: camSah(6, HCARA + 1, 36, 0, HCARA - 1.5, 0, { fov: 44, dz2: 33 }) });
sfx(T17b + 0.1, 'hiss', 0.25);
// 18 · "Como tu hermano con la alarma:" · "la pone él, la escuchan todos." (la señora del bingo con la almohada apretada en la cabeza)
plano({ t: f(18).start, set: cuN, cast: [sen], ver: [almS],
  on(t) { put(sen, 0.3, 0.3, 0.2); sen.setFace('enojada'); sen.pose({ ...ANIM.idle(t), armL: [-2.6, 0, 0.55], armR: [-2.6, 0, -0.55], head: [0.08, 0.15 * sin(t * 1.3), 0] }); },
  post(t) { sen.headTop(_a); almS.position.set(_a.x, _a.y - 0.02, _a.z); almS.rotation.set(0.1, 0.2, 0); almS.scale.set(1.15, 1.6, 1.15); },
  cam: (t, u) => { sen.headTop(_a); return { pos: [_a.x + 0.25, _a.y - 0.15, _a.z + 1.45 - 0.08 * u], look: [_a.x, _a.y - 0.35, _a.z], fov: 42 }; } });

// ================================================ 19-24 · ARRIBA PROBARON DE TODO ================================================
// 19 · reunión de madrugada en la plaza, con ojeras
plano({ t: f(19).start, set: plzN, cast: [alc, pana, cart, sen, vec[0]], ver: [],
  on(t) { [[alc, 0, 0.6], [pana, 1.0, 0.1], [cart, -1.0, 0.1], [sen, 0.6, -0.8], [vec[0], -0.6, -0.8]].forEach(([c, x, z], i) => { const p = { x: -1.2 + x, z: 0.6 + z };
    put(c, p.x, p.z, hacia(p, { x: -1.2, z: 0.4 })); c.setFace(i === 0 ? 'hablando' : 'aburrida'); c.pose(i === 0 ? ANIM.talk(t) : { ...ANIM.idle(t, i), head: [0.18, 0, 0.1 * sin(t + i)] }); }); },
  cam: cam2([1.6, 2.2, 4.0], [-1.2, 0.7, 0.3], [1.5, 2.15, 3.7], [-1.2, 0.72, 0.3], 46) });
// 20 · "La alcaldesa puso carteles." (los clava, orgullosa)
const cartelPalo = (txt) => { const g = G(); g.add(rbox(0.08, 1.6, 0.08, 0x8a5a33, { y: 0.8 })); const c = cartel(txt, { w: 1.3, h: 0.42, fondo: 0xffd23a, color: '#1e1428', borde: 0x1e1428 }); c.position.y = 1.45; g.add(c); return g; };
const cp1 = E.prop(cartelPalo(TX.despacio)), cp2 = E.prop(cartelPalo(TX.cuidado));
const martillo = G(); martillo.add(rbox(0.03, 0.3, 0.03, 0x8a5a33, { y: -0.12 })); martillo.add(rbox(0.12, 0.06, 0.06, 0x5a5f78, { y: -0.27, r: 0.01 })); alc.parts.handR.add(martillo); martillo.visible = false;
const martillazo = t => Math.abs(sin(t * 7));
plano({ t: f(20).start, set: plz, cast: [alc], ver: [cp1, cp2], golpes: [[f(20).start + 0.4, 0.02]],
  on(t) { martillo.visible = true; cp1.position.set(-2.1, 0, 1.6); cp1.rotation.y = 0.2; cp2.position.set(0.6, 0, -0.4); cp2.rotation.y = -0.3;
    put(alc, -1.45, 1.75, -0.9); alc.setFace('picara'); alc.pose({ ...ANIM.idle(t), armR: [-1.4 - 0.9 * martillazo(t), 0, -0.1], armL: [-0.9, 0, 0.3] }); },
  post() { },
  cam: cam2([-0.2, 1.3, 4.6], [-1.8, 1.1, 1.4], [-0.25, 1.28, 4.3], [-1.8, 1.12, 1.4], 44) });
[0.15, 0.6].forEach(q => sfx(mitad(20, q), 'clang', 0.25));
// 21 · "Arriba de su cabeza." · "Donde no ve." (los carteles miran al cielo; Sahur mira el piso, camina tranquilo)
const T21b = W(21, 'donde', 'where');
const W21 = { vel: 4, d0: 0 };
plano({ t: f(21).start, set: cpD, cast: [], ver: [sah.g], sombra: 30,
  on() { MQ.carteles.forEach(c => { c.visible = true; }); }, post(t) { sahCamina(t, f(21).start, { ...W21, extra: { mira: [0.9, 0] } }); maqVecinos(t, 'idle'); },
  cam: (t, u) => { sahCima(_a); return { pos: [_a.x - 6 * ZS.x + 2 * XS.x, _a.y + 11, _a.z - 6 * ZS.z + 2 * XS.z], look: [_a.x + 1 * ZS.x, _a.y, _a.z + 1 * ZS.z], fov: 44 }; } });
plano({ t: T21b, set: cpD, cast: [], ver: [sah.g], sombra: 60,
  on() { MQ.carteles.forEach(c => { c.visible = true; }); }, post(t) { sahCamina(t, f(21).start, { ...W21, extra: { mira: [0.9, 0] } }); },
  cam: camSah(18, HCARA + 3, 30, 0, HCARA - 3, 0, { fov: 46, dz2: 27 }) });
// 22 · "El panadero ató las casas." (de casa en casa, orgulloso)
const sogaP = G(); const sogaPM = new THREE.Mesh(new THREE.BufferGeometry(), toy(0xd9c79c)); sogaPM.frustumCulled = false; sogaP.add(sogaPM); E.prop(sogaP);
const tensarSoga = (a, b, sag = 0.3) => { _c.copy(a).lerp(b, 0.5); _c.y -= sag; sogaPM.geometry.dispose(); sogaPM.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a.clone(), _c.clone(), b.clone()), 16, 0.02, 5, false); };
plano({ t: f(22).start, set: cal, cast: [pana], ver: [sogaP],
  on(t, u) { put(pana, 0.4 + 0.6 * u, -0.2, -0.4); pana.setFace('picara'); pana.pose({ ...ANIM.idle(t), armR: [-1.2 + 0.3 * sin(t * 9), 0, -0.3], armL: [-1.2 - 0.3 * sin(t * 9), 0, 0.3], head: [-0.1, 0.2, 0] }); },
  post() { pana.hand('R', _a); tensarSoga(new THREE.Vector3(-5.2, 3.6, 0.95), _a, 0.5); },
  cam: cam2([2.4, 1.4, 2.8], [0.2, 1.2, -0.3], [2.3, 1.38, 2.65], [0.3, 1.2, -0.3], 52) });
// 23 · "Al primer paso, eran hamacas." (las casas colgando de las sogas, balanceándose)
const W23 = { vel: 5, d0: 4 }, P23 = pisadas(f(23).start, f(24).start, W23); P23.forEach(tt => sfx(tt, 'thud', 0.45));
plano({ t: f(23).start, set: cpD, cast: [], ver: [sah.g], sombra: 30, golpes: P23.map(tt => [tt, 0.3]),
  on() { sogas(true); }, post(t, u) { sahCamina(t, f(23).start, W23); hamaca(t, 0.35 * sm(u, 0, 0.3)); maqVecinos(t, 'susto'); },
  cam: (t, u) => { sahCima(_a); return { pos: [_a.x + 8 * ZS.x + 3 * XS.x, _a.y + 5, _a.z + 8 * ZS.z + 3 * XS.z], look: [_a.x, _a.y + 0.9, _a.z], fov: 48 }; } });
// 24 · "El cartero rezó." (de rodillas, manos juntas, la bici al lado)
plano({ t: f(24).start, set: cal, cast: [cart], ver: [],
  on(t) { put(cart, 6.2, -0.6, -0.4, -0.18); cart.setFace('triste'); cart.pose({ ...ANIM.idle(t), crouch: 0.35, armL: [-2.0, 0, -0.35], armR: [-2.0, 0, 0.35], head: [-0.35, 0, 0] }); },
  cam: cam2([5.2, 0.7, 1.4], [6.3, 0.6, -0.7], [5.25, 0.69, 1.3], [6.3, 0.61, -0.7], 44) });

// ================================================ 25-38 · LOS CARTELES DE LOLA ================================================
const sentadaSuelo = (t, cara, extra = {}, p = LC, yaw = VLC) => { put(lola, p.x, p.z, yaw, -lola.dims.leg * 0.88); lola.setFace(cara); lola.pose({ ...ANIM.idle(t), ...SENT, ...extra }); };
// 25 · "Yo, desde abajo, lo miraba." (sentada en la puerta de la carpa, mentón en la mano)
plano({ t: f(25).start, set: cpD, cast: [lola], ver: [sah.g, carpa], sombra: 14, foco: V3(LC.x, 0, LC.z),
  on(t) { sentadaSuelo(t, 'aburrida', { armR: [-2.6, 0, 0.35], armL: [-0.6, 0, 0.2], head: [-0.55, -0.2, 0.1], lean: 0.12 }, LC, VLC + 0.4); }, post(t) { sahQ(t); },
  cam: cam2([LC.x + 2.6, 0.5, LC.z + 1.8], [LC.x - 0.8, 1.6, LC.z - 1.2], [LC.x + 2.45, 0.5, LC.z + 1.7], [LC.x - 0.8, 1.7, LC.z - 1.2], 50) });
// 26 · "Y me di cuenta." (se le iluminan los ojos)
plano({ t: f(26).start, set: cpD, cast: [lola], ver: [sah.g, carpa], sombra: 10, foco: V3(LC.x, 0, LC.z),
  on(t, u) { sentadaSuelo(t, u > 0.3 ? 'sorprendida' : 'aburrida', { armR: [-2.6 * (1 - sm(u, 0.25, 0.5)), 0, 0.35], armL: [-0.6, 0, 0.2], head: [-0.3, 0, 0], lean: 0.08 }, LC, VLC + 0.4); },
  post(t) { sahQ(t); },
  cam: (t, u) => { lola.headTop(_a); const y = VLC + 0.4; return { pos: [_a.x + sin(y) * 0.9, _a.y - 0.12, _a.z + cos(y) * 0.9 - 0.04 * u], look: [_a.x, _a.y - 0.2, _a.z], fov: 40 }; } });
sfx(mitad(26, 0.35), 'pop', 0.3);
// 27 · "Sahur nunca mira para arriba." (sus ojos gigantes, siempre apuntando al pasto)
plano({ t: f(27).start, set: cpD, cast: [], ver: [sah.g], sombra: 40,
  post(t) { sahQ(t, { mira: [1.1, 0.05 * sin(t * 0.7)] }); },
  cam: camSah(4, HCARA - 3, 46, 0, HCARA - 1, 0, { fov: 42, dz2: 42 }) });
// 28 · "Mira el piso." · "Donde vivo yo." (contraplano desde sus ojos: el pasto, la carpa, Lola, que mira arriba: A CÁMARA)
plano({ t: f(28).start, set: cpD, cast: [lola], ver: [carpa, sah.g], sombra: 14, foco: V3(LC.x, 0, LC.z),
  on(t, u) { put(lola, LC.x, LC.z, hacia(LC, SAH)); lola.setFace(u > 0.4 ? 'picara' : 'feliz'); lola.pose({ ...ANIM.idle(t), head: [-0.45, 0, 0], ...(u > 0.5 ? ANIM.wave(t) : {}) }); },
  post(t) { sahQ(t); },
  cam: (t, u) => { const d = 5.5 - 1.2 * u; return { pos: [LC.x + (SAH.x - LC.x) * 0.3, d, LC.z + (SAH.z - LC.z) * 0.3], look: [LC.x, 0.6, LC.z], fov: 40 }; } });
// 29 · "Así que agarré pintura." (sale de la carpa con el balde y la escoba)
plano({ t: f(29).start, set: cpD, cast: [lola], ver: [sah.g, carpa], sombra: 12, foco: V3(LC.x, 0, LC.z),
  on(t, u) { lleva(true, true); const d = 1.4 * sm(u, 0, 0.75); put(lola, CARPA.x + 0.2 + 0.4 * d, CARPA.z + 1.4 + d, 0.3); lola.setFace('picara');
    lola.pose({ ...(u < 0.75 ? ANIM.step(lola, d * 2) : ANIM.idle(t)), armL: [-0.1, 0, 0.18], armR: [-0.5, 0, -0.1] }); },
  post(t) { sahQ(t); },
  cam: cam2([LC.x + 2.2, 0.85, LC.z + 3.0], [CARPA.x + 0.6, 0.7, CARPA.z + 1.6], [LC.x + 2.0, 0.84, LC.z + 2.8], [CARPA.x + 0.7, 0.7, CARPA.z + 1.8], 46) });
// 30 · trío: TRES ESCOBAZOS GIGANTES: DES · PA · CIO (EN S · LO · W)
const g30 = GS(30);
const LD = enSah(1, 23.8);                                        // Lola al borde del cartel (del lado de la cámara)
const pintaTrio = (t, gs) => gs.map(g => sm(t, g - 0.14, g + 0.08));
trioHuss(29, { set: cpD, cast: [lola], ver: [sah.g, cDesp, ...gL], sombra: 22, foco: V3(LD.x, 0, LD.z) }, [
  enc(LD, YL, { d: 1.9, yaw: SAH.yaw + PI - 0.5, lado: 0.2, fov: 44, acerca: 0.1, arriba: 0.3 }),
  camPOV(P_DESP, { atras: 10, y: 38, baja: 1.5 }),
  enc(LD, YL, { d: 3.0, yaw: SAH.yaw + PI + 0.6, lado: -0.3, fov: 50, acerca: 0.3, arriba: 0.15 }),
], (t) => { lleva(true, true); put(lola, LD.x, LD.z, SAH.yaw + PI); lola.setFace('grito'); lola.pose({ ...ANIM.idle(t), ...escobazo(t, g30) }); cDesp.userData.pintar(...pintaTrio(t, g30)); },
(t, j) => { sahQ(t); globos(t, j, g30); });
g30.forEach(g => sfx(g, 'whoosh', 0.35));
// 31 · "Un cartel gigante. En el piso." (cenital: DESPACIO del tamaño de una cancha; el pie de Sahur en el aire)
plano({ t: f(31).start, set: cpD, cast: [lola], ver: [sah.g, cDesp], sombra: 40, foco: V3(P_DESP.x, 0, P_DESP.z),
  on(t) { lleva(true, true); put(lola, LD.x, LD.z, SAH.yaw + PI); lola.setFace('feliz'); lola.pose({ ...ANIM.wave(t), head: [-0.6, 0, 0] }); },
  post(t, u) { sahQ(t, { unPie: 0.55, mira: [1.1, 0] }); maqVecinos(t, 'mira'); },
  cam: camPOV(P_DESP, { atras: 10, y: 40, baja: 4 }) });
// 32 · "Lo leyó." (mirada al piso) · "Y siguió en puntitas." (brazos de bailarina)
const T32b = W(32, 'y', 'and');
plano({ t: f(32).start, set: cpD, cast: [], ver: [sah.g, cDesp], sombra: 40,
  post(t) { sahQ(t, { unPie: 0.55, mira: [1.15, 0.15 * sin(t * 4)] }); },
  cam: camSah(-6, HCARA - 3, 46, 0, HCARA - 1.5, 0, { fov: 42, dz2: 42 }) });
const W32 = { vel: 2.5, d0: 0, swing: 0.24 };
plano({ t: T32b, set: cpD, cast: [], ver: [sah.g], sombra: 70,
  post(t) { sahCamina(t, T32b, { ...W32, extra: { puntas: 1, bailarina: 1, mira: [0.9, 0] } }); },
  cam: camSah(70, 14, 70, 0, 28, 8, { fov: 50, dz2: 66 }) });
// 33 · "Arriba, la torta sobrevivió." (el panadero abraza la torta entera, llorando)
plano({ t: f(33).start, set: pan, cast: [pana], ver: [torta],
  on(t) { panaTras(t, 'triste', { armL: [-1.3, 0, -0.35], armR: [-1.3, 0, 0.35], head: [0.2, 0, 0.1 * sin(t * 6)], lean: 0.15 }); tortaArmar(); torta.position.set(MOS.x, MOS.y, MOS.z + 0.1); },
  cam: (t, u) => { pana.headTop(_a); return { pos: [_a.x + 0.45, _a.y - 0.4, _a.z + 2.0 - 0.08 * u], look: [_a.x, _a.y - 0.75, _a.z], fov: 44 }; } });
// 34 · "Pinté PARE." (en el camino)
const LPa = enSah(-7, 34.5);
plano({ t: f(34).start, set: cpD, cast: [lola], ver: [sah.g, cPare], sombra: 22, foco: V3(LPa.x, 0, LPa.z),
  on(t, u) { lleva(true, true); put(lola, LPa.x, LPa.z, SAH.yaw + PI + 0.4); lola.setFace('picara'); lola.pose({ ...ANIM.idle(t), ...pintando(t, 1.8) }); cPare.userData.pintar(sm(u, 0.0, 0.55)); },
  post(t) { sahQ(t, { unPie: 0.55, mira: [1.1, 0] }); maqVecinos(t, 'mira'); },
  cam: camPOV({ x: lerp(P_PARE.x, LPa.x, 0.25), z: lerp(P_PARE.z, LPa.z, 0.25) }, { atras: 10, y: 34, baja: 3 }) });
// 35 · "Y se paró." (congelado en un pie) · "En un pie. Una hora." (Lola mira el reloj)
const T35b = W(35, 'en', 'on');
plano({ t: f(35).start, set: cpD, cast: [], ver: [sah.g], sombra: 70,
  post(t) { sahQ(t, { unPie: 1, bailarina: 0.3, mira: [1.0, 0] }); maqVecinos(t, 'idle'); },
  cam: camSah(56, 10, 62, 0, 26, 6, { fov: 50, dz2: 58 }) });
plano({ t: T35b, set: cpD, cast: [lola], ver: [sah.g, cPare], sombra: 18, foco: V3(LPa.x, 0, LPa.z),
  on(t) { lleva(true, false); put(lola, LPa.x, LPa.z, SAH.yaw + PI + 0.9); lola.setFace('aburrida'); lola.pose({ ...ANIM.idle(t), armR: [-1.45, 0, 0.55], head: [0.35, 0.25, 0], legL: [0.12 * Math.max(0, sin(t * 9)), 0, 0] }); },
  post(t) { sahQ(t, { unPie: 1, bailarina: 0.3, mira: [1.0, 0] }); },
  cam: (t, u) => { lola.headTop(_a); const y = SAH.yaw + PI + 0.9 + 0.25 * u, d = 2.3 - 0.6 * u; return { pos: [_a.x + sin(y) * d + 0.6, 0.55, _a.z + cos(y) * d], look: [_a.x, 1.3, _a.z], fov: 50 }; } });
sfx(T35b + 0.3, 'tap', 0.2); sfx(T35b + 0.6, 'tap', 0.2);
// 36 · "Tuve que pintar SIGA." (apurada; Sahur apoya el pie, aliviado)
const LSi = enSah(9, 34.5), T36b = mitad(36, 0.5);
// 36a · POV: SIGA pintado de apuro al lado de PARE (se lee entero)
plano({ t: f(36).start, set: cpD, cast: [lola], ver: [sah.g, cPare, cSiga], sombra: 40, foco: V3(LSi.x, 0, LSi.z),
  on(t, u) { lleva(true, true); put(lola, LSi.x, LSi.z, SAH.yaw + PI - 0.4); lola.setFace('grito'); lola.pose({ ...ANIM.idle(t), ...pintando(t, 3.2) }); cSiga.userData.pintar(sm(u, 0.0, 0.6)); },
  post(t, u) { sahQ(t, { unPie: 1, bailarina: 0.3, mira: [1.0, 0] }); maqVecinos(t, 'mira'); },
  cam: camPOV({ x: lerp(P_PARE.x, P_SIGA.x, 0.5), z: lerp(P_PARE.z, P_SIGA.z, 0.5) }, { atras: 12, y: 54, baja: 3 }) });
// 36b · abajo: Sahur apoya el pie, aliviado
plano({ t: T36b, set: cpD, cast: [lola], ver: [sah.g, cPare, cSiga], sombra: 60, foco: V3(LSi.x, 0, LSi.z),
  on(t, u) { lleva(true, true); put(lola, LSi.x, LSi.z, SAH.yaw + PI - 0.4); lola.setFace('feliz'); lola.pose({ ...ANIM.idle(t), head: [-0.5, 0, 0] }); },
  post(t, u) { sahQ(t, { unPie: 1 - sm(u, 0.2, 0.8), bailarina: 0.3 * (1 - sm(u, 0.2, 0.8)), mira: [1.0, 0] }); },
  cam: (t, u) => ({ pos: [LSi.x + 1.8 * XS.x + 3.2 * ZS.x, 1.0, LSi.z + 1.8 * XS.z + 3.2 * ZS.z], look: [LSi.x - 3 * ZS.x, 1.6 + 1.2 * u, LSi.z - 3 * ZS.z], fov: 62 }) });
sfx(mitad(36, 0.85), 'thud', 0.4);
// 37 · "BATE ABAJO." (el cartel en el pasto) · "Lo bajó." (lo lleva colgando, como un paraguas cerrado)
const T37b = W(37, 'lo', 'he');
plano({ t: f(37).start, set: cpD, cast: [], ver: [sah.g, cBate], sombra: 60,
  post(t) { sahQ(t, { hombro: 1, mira: [1.1, 0] }); },
  cam: camPOV(P_BATE, { atras: 12, y: 56, baja: 3 }) });
plano({ t: T37b, set: cpD, cast: [], ver: [sah.g], sombra: 70,
  post(t, u) { const e = sm(u, 0.05, 0.6); sahQ(t, { hombro: 1 - e, cuelga: e, mira: [1.0, 0] }); },
  cam: camSah(-40, 20, 60, 0, 26, 0, { fov: 52, dz2: 56 }) });
sfx(T37b + 0.2, 'whoosh', 0.3);
// 38 · "Arriba se asomaban a leerlos." (fila de vecinos asomados al borde, por primera vez)
const cAbajo = cartelPiso([TX.despacio], 20); brD.abajo.add(cAbajo); cAbajo.position.set(0, 0, 26); cAbajo.rotation.y = 0;
const asomados = (t, cs, cara = 'sorprendida') => cs.forEach((c, i) => { put(c, -2.4 + 1.1 * i, -0.35, 0.1 * (i - 2)); c.setFace(cara); c.pose({ ...ANIM.idle(t, i), lean: 0.42, head: [0.6, 0, 0.05 * sin(t + i)], armL: [-0.7, 0, 0.3], armR: [-0.7, 0, -0.3] }); });
const T38b = mitad(38, 0.55);
plano({ t: f(38).start, set: brD, cast: [vec[0], vec[1], alc, pana, vec[3]], ver: [],
  on(t) { asomados(t, [vec[0], vec[1], alc, pana, vec[3]]); },
  cam: cam2([0.4, -1.4, 4.4], [-0.2, 0.9, -0.3], [0.35, -1.3, 4.1], [-0.2, 0.92, -0.3], 50) });
plano({ t: T38b, set: brD, cast: [vec[0], vec[1], alc, pana, vec[3]], ver: [],
  on(t) { asomados(t, [vec[0], vec[1], alc, pana, vec[3]]); },
  cam: (t, u) => ({ pos: [-0.3 + 0.5 * u, 1.6, 0.8 + 0.2 * u], look: [0.3 * u, -ALTO, 24], fov: 46 - 4 * u }) });

// ================================================ 39-49 · LAS ALMOHADAS ================================================
// 39 · "Pero de noche no se ven." (el pasto a oscuras; el cartel casi invisible)
plano({ t: f(39).start, set: cpN, cast: [], ver: [sah.g, cDesp], sombra: 60,
  post(t) { sahQ(t, { dormido: 1, cuelga: 1 }); },
  cam: camSah(26, 10, 60, 0, 22, 12, { fov: 52, dx2: 18, y2: 9, dz2: 52 }) });
// 40 · "Para las tres necesitaba otra cosa." (Lola, de noche, mirando el bate apoyado en el pasto)
const PB = { x: BAT0.x, z: BAT0.z };
const LB = { x: PB.x + 3.2, z: PB.z + 3.4 };
plano({ t: f(40).start, set: cpN, cast: [lola], ver: [sah.g], sombra: 18, foco: V3(LB.x, 0, LB.z),
  on(t) { put(lola, LB.x, LB.z, hacia(LB, PB)); lola.setFace('neutral'); lola.pose({ ...ANIM.think(t), head: [-0.15, 0, -0.1] }); },
  post(t) { sahQ(t, { dormido: 1, golpe: null, apoyo: 1 }); },
  cam: cam2([LB.x + 3.4, 0.6, LB.z + 2.8], [lerp(LB.x, PB.x, 0.45), 2.4, lerp(LB.z, PB.z, 0.45)], [LB.x + 2.6, 0.8, LB.z + 2.1], [lerp(LB.x, PB.x, 0.45), 2.9, lerp(LB.z, PB.z, 0.45)], 62) });
// 41 · "Pedí todas las almohadas." (grita hacia arriba con las manos en la boca)
plano({ t: f(41).start, set: cpN, cast: [lola], ver: [sah.g], sombra: 14, foco: V3(LB.x, 0, LB.z),
  on(t) { put(lola, LB.x, LB.z, hacia(LB, PB) + 0.6); lola.setFace('grito'); lola.pose({ ...ANIM.idle(t), armL: [-2.3, 0, -0.55], armR: [-2.3, 0, 0.55], head: [-0.6, 0, 0], lean: -0.05, y: 0.01 * Math.abs(sin(t * 9)) }); },
  post(t) { sahQ(t, { dormido: 1 }); },
  cam: (t, u) => { lola.headTop(_a); const y = hacia(LB, PB) + 0.6; return { pos: [_a.x + sin(y) * 1.7, 0.35, _a.z + cos(y) * 1.7 - 0.05 * u], look: [_a.x, 1.0, _a.z], fov: 46 }; } });
// 42 · "¿Y con qué nos tapamos las orejas?" (la señora del bingo asomada, abrazando su almohada)
plano({ t: f(42).start, set: brN, cast: [sen], ver: [almS],
  on(t) { put(sen, 0, -0.35, 0); sen.setFace('enojada'); sen.pose({ ...ANIM.idle(t), lean: 0.35, head: [0.45, 0, 0.1], armL: [-1.2, 0, -0.35], armR: [-1.2, 0, 0.35] }); },
  post(t) { sen.hand('L', _a); sen.hand('R', _b); _a.lerp(_b, 0.5); almS.position.set(_a.x, _a.y + 0.06, _a.z + 0.05); almS.rotation.set(0.3, 0, 0); almS.scale.set(1.1, 1.3, 1.1); },
  cam: (t, u) => { sen.headTop(_a); return { pos: [_a.x + 0.4 - 0.3 * u, _a.y - 0.9, _a.z + 2.1 - 0.45 * u], look: [_a.x, _a.y - 0.35, _a.z], fov: 46 }; } });
// 43 · "Confíen." (A CÁMARA, segura)
plano({ t: f(43).start, set: cpN, cast: [lola], ver: [sah.g], sombra: 10, foco: V3(LB.x, 0, LB.z),
  on(t) { put(lola, LB.x, LB.z, 0.4); lola.setFace('picara'); lola.pose({ ...ANIM.idle(t), armL: [0.15, 0, 0.75], armR: [0.15, 0, -0.75], head: [0.04, 0, 0.1] }); },
  post(t) { sahQ(t, { dormido: 1 }); },
  cam: enc(LB, YL, { d: 1.5, yaw: 0.4, lado: 0.05, fov: 40, arriba: 0.3 }) });
// 44 · "Llovieron almohadas." (cientos, cayendo del pueblo, en cámara lenta)
const T44 = f(44).start;
plano({ t: T44, set: cpN, cast: [lola], ver: [sah.g, almohadas], sombra: 18, foco: V3(PB.x, 0, PB.z),
  on(t) { put(lola, LB.x, LB.z, hacia(LB, PB)); lola.setFace('sorprendida'); lola.pose({ ...ANIM.idle(t), head: [-0.6, 0, 0], armL: [0, 0, 0.8], armR: [0, 0, -0.8] }); },
  post(t) { sahQ(t, { dormido: 1 }); almohadasEn(t, T44 - 0.2, PB.x, PB.z, { dur: 3.4, cielo: 28 }); },
  cam: cam2([LB.x + 3.5, 0.6, LB.z + 4.0], [PB.x, 10, PB.z], [LB.x + 3.4, 0.6, LB.z + 3.8], [PB.x, 8, PB.z], 62) });
sfx(T44 + 0.1, 'puff', 0.3); sfx(T44 + 0.6, 'puff', 0.3); sfx(T44 + 1.1, 'puff', 0.3);
// 45 · "Las apilé donde golpea el bate." (montaña de almohadas al lado del pie; Lola acomoda la última arriba de todo)
const HP = 3.2;
plano({ t: f(45).start, set: cpN, cast: [lola], ver: [sah.g, almohadas, almS], sombra: 14, foco: V3(PB.x, 0, PB.z),
  on(t, u) { put(lola, PB.x + 0.3, PB.z + 0.6, 0.5, HP * 0.86); lola.setFace('feliz'); const b = sm(u, 0.2, 0.7); lola.pose({ ...ANIM.idle(t), armL: [-1.3 + 0.5 * b, 0, -0.25], armR: [-1.3 + 0.5 * b, 0, 0.25], crouch: 0.25 * b }); },
  post(t, u) { sahQ(t, { dormido: 1 }); almohadasEn(t, 0, PB.x, PB.z, { quieta: true, h: HP }); lola.hand('L', _a); lola.hand('R', _b); _a.lerp(_b, 0.5); almS.position.set(_a.x, _a.y + 0.05, _a.z + 0.12); almS.rotation.set(0, 0.5, 0); almS.scale.setScalar(1.6); },
  cam: cam2([PB.x + 5.5, 2.2, PB.z + 6.0], [PB.x, 2.6, PB.z], [PB.x + 5.2, 2.2, PB.z + 5.6], [PB.x, 2.7, PB.z], 50) });
// 46 · "Las tres de la mañana." (el reloj: 3:00, silencio)
plano({ t: f(46).start, set: plzN, cast: [], ver: [torre], cam: (t, u) => relojCam(u * 0.6, 4.5) });
// 47 · tung "puf": tres golpes del bate sobre la montaña de almohadas; nubes de plumas, ni temblor ni ventanas
const gt47 = GT(47);
gt47.forEach(g => sfx(g, 'puff', 0.5));
const plu47 = t => plumasEn(t, gt47, PB.x, HP, PB.z);
plano({ t: gt47[0], set: cpN, cast: [], ver: [sah.g, almohadas, plumas], sombra: 40,
  post(t) { sahTung(t, 47, gt47); almohadasEn(t, 0, PB.x, PB.z, { quieta: true, h: HP }); plu47(t); },
  cam: cam2([PB.x + 16, 6, PB.z + 18], [PB.x - 2, 10, PB.z - 3], [PB.x + 15.5, 6, PB.z + 17.5], [PB.x - 2, 10, PB.z - 3], 54) });
plano({ t: gt47[1], set: cpN, cast: [], ver: [sah.g, almohadas, plumas], sombra: 14,
  post(t) { sahTung(t, 47, gt47); almohadasEn(t, 0, PB.x, PB.z, { quieta: true, h: HP }); plu47(t); },
  cam: cam2([PB.x + 5, 2.5, PB.z + 6], [PB.x, 3, PB.z], [PB.x + 4.8, 2.5, PB.z + 5.8], [PB.x, 3.1, PB.z], 50) });
plano({ t: gt47[2], set: cpN, cast: [], ver: [sah.g, almohadas, plumas], sombra: 50,
  post(t) { sahTung(t, 47, gt47); almohadasEn(t, 0, PB.x, PB.z, { quieta: true, h: HP }); plu47(t); ventanas(0); },
  cam: camSah(30, 30, 46, 0, 30, 4, { fov: 50, dz2: 44 }) });
// 48 · "Plumas. Ni un ruido." (caen sobre la carpa, como nieve)
plano({ t: f(48).start, set: cpN, cast: [lola], ver: [carpa, plumas], sombra: 10, foco: V3(CARPA.x, 0, CARPA.z),
  on(t) { put(lola, CARPA.x + 0.15, CARPA.z + 1.25, 0.1); lola.setFace('feliz'); lola.pose({ ...ANIM.idle(t), head: [-0.35, 0.2 * sin(t * 0.8), 0], crouch: 0.2 }); },
  post(t) { plumasEn(t, [0], CARPA.x, 6, CARPA.z + 1, { nieve: 1, R: 3.5, s: 1.3 }); },
  cam: cam2([CARPA.x + 1.4, 1.0, CARPA.z + 4.6], [CARPA.x, 1.0, CARPA.z + 0.5], [CARPA.x + 1.3, 1.0, CARPA.z + 4.3], [CARPA.x, 1.0, CARPA.z + 0.5], 46) });
// 49 · "Por primera vez, el pueblo durmió." (el panadero ronca abrazado a la torta)
const PNA = panN.anchors, MOSN = PNA.mostrador;
plano({ t: f(49).start, set: panN, cast: [pana], ver: [torta, B.zzz],
  on(t) { put(pana, MOSN.x + 0.05, MOSN.z - 0.45, 0.1); pana.setFace('neutral'); pana.pose({ ...ANIM.idle(t), lean: 0.55, armL: [-1.6, 0, -0.35], armR: [-1.6, 0, 0.35], head: [0.4, 0, 0.3] }); tortaArmar(); torta.position.set(MOSN.x - 0.42, MOSN.y, MOSN.z + 0.05); },
  post(t) { pana.headTop(_a); B.zzz.position.set(_a.x + 0.25, _a.y + 0.25, _a.z); B.zzz.quaternion.copy(camera.quaternion); B.zzz.scale.setScalar(0.7 * (1 + 0.1 * sin(t * 3))); B.zzz.visible = true; },
  cam: (t, u) => ({ pos: [MOSN.x + 0.6, MOSN.y + 0.5, MOSN.z + 1.7 - 0.08 * u], look: [MOSN.x, MOSN.y + 0.1, MOSN.z], fov: 44 }) });
sfx(f(49).start + 0.2, 'hiss', 0.2);

// ================================================ 50-58 · SE QUISO SENTAR ================================================
// 50 · "Quedaba lo peor." (amanecer: Sahur bosteza enorme)
plano({ t: f(50).start, set: cpD, cast: [], ver: [sah.g], sombra: 40,
  post(t, u) { sahQ(t, { boca: bell(u, 0.05, 1.0) * 1.0, bailarina: 0.5 * bell(u, 0.1, 1.0), mira: [0.1, 0] }); },
  cam: camSah(8, HCARA - 1, 32, 0, HCARA - 1, 0, { fov: 44, dz2: 29 }) });
// 51 · "El viernes, Sahur se quiso sentar." (mira alrededor buscando dónde)
plano({ t: f(51).start, set: cpD, cast: [], ver: [sah.g], sombra: 70,
  post(t, u) { sahQ(t, { mira: [0.5, sin(u * PI * 2) * 1.0], giro: 0.25 * sin(u * PI * 2), cuelga: 1 }); maqVecinos(t, 'susto'); },
  cam: camSah(50, 16, 64, 0, 28, 0, { fov: 50, dz2: 60 }) });
// 52 · "Dobló las rodillas." (se empieza a sentar en el llano: todo se ladea) · "Y la plaza quedó de costado."
const T52b = W(52, 'y', 'the');
plano({ t: f(52).start, set: cpD, cast: [], ver: [sah.g], sombra: 70, golpes: [[mitad(52, 0.2), 0.3]],
  post(t, u) { const e = sm(u, 0.05, 0.9); sahQ(t, { sentar: 0.45 * e, inclina: 0.3 * e, rz: 0.55 * e, cuelga: 1, mira: [0.4, 0] }); maqVecinos(t, 'susto'); },
  cam: camSah(0, 18, 74, 0, 28, 0, { fov: 52, dz2: 70 }) });
plano({ t: T52b, set: plz, cast: vec.slice(4, 8), ver: [],
  on(t, u) { plazaDeCostado(t, u, 1.25); },
  cam: (t, u) => ({ pos: [-4.6, 2.5, 7.6 - 0.4 * u], look: [-7.1, 2.4, 2.4], fov: 54, roll: 1.25 }) });
sfx(T52b, 'boom', 0.35); sfx(T52b + 0.2, 'whoosh', 0.3);
// 53 · "Corrí con la pintura hasta la loma." (corriendo con el balde por el camino; la loma al fondo)
const C53 = { x: 0, z: 9 };
plano({ t: f(53).start, set: cpD, cast: [lola], ver: [flecha], sombra: 14,
  on(t, u, kk, d) { lleva(true, true); flechaPintar(0); const x = C53.x + 3.2 * u; put(lola, x, C53.z, PI / 2 - 0.25); lola.setFace('grito'); lola.pose({ ...ANIM.run(t, 1.1), armL: [-0.6, 0, 0.2] }); },
  foco: V3(C53.x + 3, 0, C53.z),
  cam: (t, u) => { const x = C53.x + 3.2 * u; return { pos: [x - 2.6, 0.7, C53.z + 2.6], look: [x + 6, 1.2, C53.z - 3], fov: 50 }; } });
// 54 · "Una flecha." (la pinta en el camino, señalando la loma) · "Y una silla." (Lola en la ladera, escoba en mano)
const T54b = W(54, 'y', 'and');
plano({ t: f(54).start, set: cpD, cast: [lola], ver: [flecha], sombra: 22, foco: V3(FLECHA.x + 6, 0, FLECHA.z),
  on(t, u) { lleva(true, true); flechaPintar(sm(u, 0, 0.85)); const p = { x: FLECHA.x + 1.5 + 13 * sm(u, 0, 0.85) * cos(flecha.rotation.y), z: FLECHA.z + 2.5 - 13 * sm(u, 0, 0.85) * sin(flecha.rotation.y) };
    put(lola, p.x, p.z, 0.4); lola.setFace('picara'); lola.pose({ ...ANIM.idle(t), ...pintando(t, 3) }); },
  cam: (t, u) => { const p = lola.root.position; return { pos: [p.x - 2.5, 4.5, p.z + 4.5], look: [p.x + 2.5, 0.2, p.z - 1.5], fov: 54 }; } });
const LS = (() => { const x = SILLA.x - 6 * SILLA.d.x + 1, z = SILLA.z - 6 * SILLA.d.z + 4; return { x, z, y: altoLoma(x, z) }; })();
const yawLadera = Math.atan2(SILLA.x - LS.x, SILLA.z - LS.z);
plano({ t: T54b, set: cpD, cast: [lola], ver: [silla], sombra: 14, foco: V3(LS.x, LS.y, LS.z),
  on(t) { lleva(true, true); sillaPintar(0, 0, 0); put(lola, LS.x, LS.z, yawLadera + 0.5, LS.y); lola.setFace('picara'); lola.pose({ ...ANIM.idle(t), armR: [-0.7, 0, -0.2] }); },
  cam: (t, u) => { lola.headTop(_a); return { pos: [_a.x + 2.4 * sin(yawLadera + 0.5), _a.y + 0.1, _a.z + 2.4 * cos(yawLadera + 0.5) - 0.05 * u], look: [_a.x, _a.y - 0.45, _a.z], fov: 44 }; } });
// 55 · trío: tres escobazos en la ladera: respaldo, asiento, patas
const g55 = GS(55);
const sillaTrio = (t, gs) => gs.map(g => sm(t, g - 0.12, g + 0.1));
trioHuss(54, { set: cpD, cast: [lola], ver: [silla, ...gL], sombra: 30, foco: V3(LS.x, LS.y, LS.z) }, [
  (t, u) => { lola.headTop(_a); return { pos: [_a.x + 2.0 * sin(yawLadera + 0.45), _a.y + 0.1, _a.z + 2.0 * cos(yawLadera + 0.45)], look: [_a.x, _a.y - 0.4, _a.z], fov: 44 }; },
  (t, u) => { const n = normalLoma(SILLA.x, SILLA.z); return { pos: [SILLA.x + n.x * 62, SILLA.y + n.y * 62, SILLA.z + n.z * 62], look: [SILLA.x, SILLA.y, SILLA.z], fov: 46 }; },
  (t, u) => { lola.headTop(_a); const y = yawLadera - 0.6 + 0.3 * u; return { pos: [_a.x + 3.0 * sin(y), _a.y - 0.2, _a.z + 3.0 * cos(y)], look: [_a.x, _a.y - 0.55, _a.z], fov: 50 }; },
], (t) => { lleva(true, true); put(lola, LS.x, LS.z, yawLadera, LS.y); lola.setFace('grito'); lola.pose({ ...ANIM.idle(t), ...escobazo(t, g55) }); sillaPintar(...sillaTrio(t, g55)); },
(t, j) => { globos(t, j, g55); });
g55.forEach(g => sfx(g, 'whoosh', 0.35));
// 56 · "Sahur la vio. Y se sentó." (gira y se sienta en la pendiente, despacio)
const T56b = W(56, 'y', 'and');
// (13-dic) "Se sienta como en el aire": antes la pose `sentar` (asiento a 13 m) se inclinaba con la loma y la cola quedaba flotando sobre
// la ladera, al costado del dibujo. Ahora: SS = centro del ASIENTO pintado; la cola (base del tronco) se apoya ahí sobre el pasto, el tronco
// queda derecho (la cabeza derecha) con la espalda contra el respaldo, que sube por la loma detrás; rodillas arriba y pies apoyados en la
// loma más abajo (IK de 2 tramos contra altoLoma). Se ajusta después de sah.anim (pelvis y piernas), sin tocar lib/itt.js.
const yawS = Math.atan2(SILLA.d.x, SILLA.d.z), FS = { x: sin(yawS), z: cos(yawS) };
const SS = (() => { silla.updateMatrixWorld(true); const p = silla.localToWorld(V3(0, (256 - ASIENTO_V) / 512 * SILLA_M, 0)); return { x: p.x, z: p.z }; })();
const PELV = sah.tronco.parent, MUS_ = 0.44, PIER_ = 0.44, PIE_ = 0.05, PEL_Y = 0.07, MUSLO = -1.72;
const sueloS = zl => (altoLoma(SS.x + FS.x * zl * ESC, SS.z + FS.z * zl * ESC) - altoLoma(SS.x, SS.z)) / ESC;   // piso en unidades de Sahur (z = adelante)
const dirP = b => [-Math.sin(b), -Math.cos(b)];                                                                    // [z, y] de un tramo con rotación x = b
const PIERNA_S = (() => { const hy = PEL_Y + 0.02, [kz, ky] = dirP(MUSLO).map((v, i) => v * MUS_ + (i ? hy : 0));
  const tob = b => { const [dz, dy] = dirP(b); return [kz + dz * PIER_, ky + dy * PIER_]; };
  let lo = -1.6, hi = 0; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, [az, ay] = tob(m); if (ay - PIE_ - sueloS(az + 0.05) > 0) lo = m; else hi = m; }
  const b2 = (lo + hi) / 2, [az] = tob(b2), pend = Math.atan((sueloS(az - 0.05) - sueloS(az + 0.15)) / 0.2);
  return { rod: b2 - MUSLO, tob: pend - b2, pieZ: az + 0.05 }; })();
const SF = { x: SS.x + FS.x * PIERNA_S.pieZ * ESC, z: SS.z + FS.z * PIERNA_S.pieZ * ESC };                      // donde quedan los pies
const sahSentado = (t, e, o = {}) => { const x = lerp(SF.x, SS.x, e), z = lerp(SF.z, SS.z, e);
  sahEn(t, { x, z, y: altoLoma(x, z), yaw: yawS, sentar: e, cuelga: 1, mira: [0.3, 0], ...o });
  PELV.position.y = lerp(sah.dims.L, PEL_Y, e);
  for (const lado of ['L', 'R']) { const p = sah.piernas[lado]; p.cad.rotation.x = MUSLO * e; p.rod.rotation.x = PIERNA_S.rod * e; p.tob.rotation.x = PIERNA_S.tob * e; }
  sah.g.updateMatrixWorld(true); };
plano({ t: f(56).start, set: cpD, cast: [], ver: [sah.g, silla], sombra: 80,
  post(t, u) { const x = SF.x + 30 * cos(yawS) * (1 - u), z = SF.z - 30 * sin(yawS) * (1 - u); sahEn(t, { x, z, y: altoLoma(x, z), yaw: yawS, mira: [0.9, 0.2], cuelga: 1 }); },
  cam: (t, u) => ({ pos: [SS.x + 90 * sin(yawS) + 40, 26, SS.z + 90 * cos(yawS) + 20], look: [SS.x, 22, SS.z], fov: 50 }) });
plano({ t: T56b, set: cpD, cast: [], ver: [sah.g, silla], sombra: 80, golpes: [[mitad(56, 0.9), 0.25]],
  post(t, u) { sahSentado(t, sm(u, 0.05, 0.9)); maqVecinos(t, 'idle'); },
  cam: (t, u) => ({ pos: [SS.x + 85 * sin(yawS) + 30, 28, SS.z + 85 * cos(yawS) + 18], look: [SS.x, 22, SS.z], fov: 50 }) });
sfx(mitad(56, 0.9), 'thud', 0.45);
// 57 · "Con la loma en bajada, la cabeza quedó derecha." (de costado: el "diagrama": cuerpo inclinado, cabeza horizontal)
const T57b = mitad(57, 0.55);
plano({ t: f(57).start, set: cpD, cast: [], ver: [sah.g, silla], sombra: 80,
  post(t) { sahSentado(t, 1); maqVecinos(t, 'festeja'); },
  cam: (t, u) => { const a = yawS + 0.3 * u; return { pos: [SS.x + 110 * cos(a), 24 + 4 * u, SS.z - 110 * sin(a)], look: [SS.x, 24, SS.z], fov: 46 }; } });
plano({ t: T57b, set: cpD, cast: [], ver: [sah.g, silla], sombra: 30,
  post(t) { sahSentado(t, 1); maqVecinos(t, 'festeja'); },
  cam: (t, u) => { sahCima(_a); const a = yawS + 0.5 * u; return { pos: [_a.x + 9 * sin(a) + 3, _a.y + 3.5, _a.z + 9 * cos(a)], look: [_a.x, _a.y + 0.6, _a.z], fov: 46 }; } });
// 58 · "Arriba no se cayó ni una taza." (una taza tambalea… y se queda; los vecinos festejan)
const T58 = f(58).start + 0.15;
plano({ t: f(58).start, set: plz, cast: [vec[0], vec[1], vec[3]], ver: [mesita],
  on(t, u) { mesita.position.set(MS.x, 0, MS.z); mesita.rotation.y = 0.3; tazasEn(t, [], 'tambalea', T58); const fest = t > T58 + 0.9;
    [[vec[0], MS.x - 0.9, MS.z - 0.7], [vec[1], MS.x + 0.9, MS.z - 0.8], [vec[3], MS.x + 0.2, MS.z - 1.3]].forEach(([c, x, z], i) => { put(c, x, z, hacia({ x, z }, MS)); c.setFace(fest ? 'risa' : 'sorprendida'); c.pose(fest ? ANIM.cheer(t, i) : { ...ANIM.idle(t, i), lean: 0.15, head: [0.3, 0, 0] }); }); },
  cam: (t, u) => u < 0.5 ? { pos: [MS.x + 0.35, 0.78, MS.z + 0.75], look: [MS.x, 0.6, MS.z], fov: 40 } : { pos: [MS.x + 0.6, 1.4, MS.z + 3.2], look: [MS.x, 0.9, MS.z - 0.6], fov: 46 } });
sfx(T58 + 0.9, 'pop', 0.3);

// ================================================ 59-62 · GRACIAS ================================================
// 59 · "Al otro día, junto a mi carpa, había un cartel." (sale de la carpa y se frena)
plano({ t: f(59).start, set: cpD, cast: [lola], ver: [carpa, cGracias], sombra: 14, foco: V3(LC.x, 0, LC.z),
  on(t, u) { const d = 1.2 * sm(u, 0, 0.5); put(lola, CARPA.x + 0.2, CARPA.z + 1.3 + d, 0.3); lola.setFace(u > 0.55 ? 'sorprendida' : 'feliz'); lola.pose({ ...(u < 0.5 ? ANIM.step(lola, d * 2) : ANIM.brake(t, mitad(59, 0.5))), ...ANIM.idle(t), head: [0.35 * sm(u, 0.5, 0.7), 0, 0] }); },
  cam: cam2([LC.x + 2.4, 0.8, LC.z + 3.4], [CARPA.x + 0.5, 0.75, CARPA.z + 1.8], [LC.x + 2.2, 0.8, LC.z + 3.2], [CARPA.x + 0.5, 0.75, CARPA.z + 1.9], 46) });
// 60 · "Rayado con el bate: GRACIAS." (letras torcidas y enormes; a lo lejos, Sahur en puntas de pie con el bate colgando)
const T60b = mitad(60, 0.5);
const W60 = { vel: 2.2, d0: -60, swing: 0.24 };
const sahLejos = (t, t0) => sahCamina(t, t0, { ...W60, base: { x: 120, z: -160 }, extra: { puntas: 1, cuelga: 1, mira: [0.5, 0] } });
plano({ t: f(60).start, set: cpD, cast: [lola], ver: [cGracias, carpa, sah.g], sombra: 30, foco: V3(G_POS.x, 0, G_POS.z),
  on(t) { put(lola, LC.x + 0.4, LC.z + 0.6, 0.6); lola.setFace('sorprendida'); lola.pose({ ...ANIM.idle(t), head: [0.5, 0, 0] }); }, post(t) { sahLejos(t, f(60).start); },
  cam: (t, u) => ({ pos: [G_POS.x - 15 + 2 * u, 26 - 4 * u, G_POS.z - 20 + 3 * u], look: [G_POS.x, 0, G_POS.z], fov: 50 }) });
plano({ t: T60b, set: cpD, cast: [lola], ver: [cGracias, carpa, sah.g], sombra: 30, foco: V3(LC.x, 0, LC.z),
  on(t) { put(lola, LC.x + 0.4, LC.z + 0.6, 2.2); lola.setFace('feliz'); lola.pose({ ...ANIM.idle(t), head: [-0.15, 0, 0.05] }); }, post(t) { sahLejos(t, f(60).start); },
  cam: (t, u) => { const p = sah.g.position; return { pos: [LC.x - 3.0 + 0.6 * u, 1.2 + 0.3 * u, LC.z - 2.2 - 0.6 * u], look: [lerp(LC.x, p.x, 0.25), 6, lerp(LC.z, p.z, 0.25)], fov: 40 }; } });
// 61 · "Ahora me piden que suba." (arriba le tiran una escalera de soga) · "Pero alguien tiene que pintar los carteles." (A CÁMARA)
const T61b = W(61, 'pero', 'but');
plano({ t: f(61).start, set: brD, cast: [vec[0], alc, pana, sen], ver: [escalera],
  on(t, u) { const cs = [vec[0], alc, pana, sen]; cs.forEach((c, i) => { put(c, -1.8 + 1.2 * i, -0.4, 0.1 * (i - 1.5)); c.setFace('feliz'); c.pose(i === 1 ? { ...ANIM.idle(t), lean: 0.35, head: [0.5, 0, 0], armL: [-1.4, 0, 0.1], armR: [-1.4, 0, -0.1] } : { ...ANIM.wave(t, i), lean: 0.3 }); });
    const e = sm(u, 0.1, 0.7); escalera.position.set(-0.6, 0.05, 0.25); escalera.scale.set(1, lerp(0.05, 1, e), 1); escalera.rotation.set(0.15 * (1 - e) * sin(t * 5), 0, 0); },
  cam: cam2([0.6, -2.4, 5.0], [-0.3, 0.2, -0.3], [0.55, -2.2, 4.7], [-0.3, 0.25, -0.3], 52) });
sfx(mitad(61, 0.15), 'whoosh', 0.35);
const LF = { x: LC.x + 0.6, z: LC.z + 0.9 };
plano({ t: T61b, set: cpD, cast: [lola], ver: [carpa, escalera, cGracias], sombra: 10, foco: V3(LF.x, 0, LF.z),
  on(t) { lleva(true, true); put(lola, LF.x, LF.z, VLC); lola.setFace('picara'); lola.pose({ ...ANIM.idle(t), armR: [-2.9, 0, 0.2], armL: [-0.1, 0, 0.15], head: [0.03, 0, 0.08] });
    escalera.position.set(LF.x - 1.6, 20.5, LF.z - 1.8); escalera.scale.set(1, 1, 1); escalera.rotation.set(0, 0, 0.03 * sin(t * 1.3)); },
  cam: enc(LF, YL, { d: 1.9, yaw: VLC, lado: 0.12, fov: 42, arriba: 0.32 }) });
// 62 · trío compartido: tres saltos de soga de Lola y tres pasos en puntas de pie de Sahur en los mismos tres tiempos. A CÁMARA.
const g62 = GS(62);
const negroFin = t => sm(t, DUR - 0.28, DUR - 0.05);
const pasos62 = t => vueltasTrio(t, g62) * 0.5 + 0.25;              // cada golpe = un pie que apoya
const sahPuntas = (t, base = { x: LC.x - 26, z: LC.z - 30 }) => { const w = pasos62(t), d = w * sah.paso(0.24); sahEn(t, { x: base.x + d * sin(0.9), z: base.z + d * cos(0.9), yaw: 0.9, walk: w, swing: 0.24, puntas: 1, cuelga: 1, mira: [0.4, 0] }); };
trioHuss(61, { set: cpD, cast: [lola], ver: [sah.g, carpa, soga, ...gL], sombra: 12, foco: V3(LF.x, 0, LF.z), fin: negroFin }, [
  enc(LF, YL, { d: 1.8, yaw: VLC, lado: 0.18, fov: 42, acerca: 0.1, arriba: 0.3 }),
  (t, u) => { const p = sah.g.position; return { pos: [p.x + 14, 3.0, p.z + 16], look: [p.x + 2, 4, p.z], fov: 50 }; },
  enc(LF, YL, { d: 3.4, yaw: VLC - 0.35, lado: -0.6, fov: 54, acerca: 0.25, arriba: 0.05 }),
], (t) => { put(lola, LF.x, LF.z, VLC); lola.setFace(t > g62[2] + 0.25 ? 'risa' : 'grito'); lola.pose(saltaTrio(t, g62, vueltasTrio(t, g62) * PI * 2)); },
(t, j) => { sahPuntas(t); sogaEn(lola, vueltasTrio(t, g62) * PI * 2); globos(t, j, g62); });
g62.forEach(g => sfx(g, 'tap', 0.35));

// ---- ningún plano de más de 2,4 s: los largos se parten en dos con otro encuadre (misma acción, mismo tiempo) ----
{ const LIM = 2.4, P = E.planos; P.sort((a, b) => a.t - b.t);
  const dur = i => (i + 1 < P.length ? P[i + 1].t : k.timing.duration) - P[i].t;
  const nuevos = [];
  P.forEach((p, i) => { const D = dur(i); if (i === P.length - 1 || D <= LIM) return;
    const tm = p.t + D * 0.5, t0 = p.t;
    const base = (t) => { const u = t - t0, kk = clamp(u / D, 0, 1); if (typeof p.cam === 'function') return p.cam(t, u, kk, D);
      const [a, b] = p.cam; const e = kk; return { pos: a.pos.map((v, j) => lerp(v, b.pos[j], e)), look: a.look.map((v, j) => lerp(v, b.look[j], e)), fov: lerp(a.fov ?? 38, b.fov ?? a.fov ?? 38, e), roll: a.roll || 0 }; };
    nuevos.push({ ...p, t: tm, zoom: 1, camPost: true,
      on: p.on ? (t) => p.on(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      post: p.post ? (t) => p.post(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      cam: (t) => { const c = base(t); const L = c.look, d = c.pos.map((v, j) => v - L[j]);
        const ang = 0.38, ca = cos(ang), sa = sin(ang), dx = d[0] * ca + d[2] * sa, dz = -d[0] * sa + d[2] * ca, ac = 0.82 + 0.04 * clamp((t - tm) / 1.2, 0, 1);
        return { pos: [L[0] + dx * ac, L[1] + d[1] * ac, L[2] + dz * ac], look: L, fov: c.fov, roll: c.roll || 0 }; } });
  });
  nuevos.forEach(n => E.plano(n));
}
E.iniciar();
