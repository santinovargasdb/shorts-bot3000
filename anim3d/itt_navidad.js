// inthistown — itt_navidad (12/13-dic, CORTO ~60 s, parte 18): "En este pueblo todos pasan Navidad en familia… menos yo." (ES y EN)
// Nochebuena: a todos les llega familia; Lola vive sola con Tito en su carpa. A las doce cada familia dice huss junta, asomada a la
// ventana; la carpa no tiene ventana: Lola se dibuja una. A las 11:59 hasta la música se va a cenar. Tocan la carpa: Mora (la luz del
// puente), después el panadero (huye de la tía), la alcaldesa (por la chimenea) y el cartero con TODOS: mesa larga en la calle, la tía
// le pregunta a Lola "¿y el novio?" (= es de la familia) y a las doce el pueblo entero dice huss por la ventana dibujada.
// RECETA NUEVA: cuadro 0 con Lola + la rareza + cartel (el cartel lo pone run.py), huss de las familias a ~2 s con globo gigante y
// zoom-punch, open loop "Hoy pasó algo…" con la lucecita en el puente, cortes cada 1-2 s, el final vuelve al encuadre del cuadro 0.
// Audio propio (scratchpad itt_navidad_wk/navidad_audio.py): episodes/<ep>/navidad.json = tiempos de los coros, Tito, silencio.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { cuadra, panaderia, casaLola, fachadaVentanas, prepararRender, CIELO, cartel, PROPS } from '/lib/pueblo.js';
import { gradientTex, canvasTex } from '/lib/kit.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, paloma, posar, globo, sobre, globoPop, enPantalla,
  golpesHuss, golpesPim, inicioTrioHuss, saltitoHuss, crearMora, relojMundo } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { pan: 'PANADERÍA', tito: 'BIENVENIDO, TITO', fam: 'BIENVENIDAS, FAMILIAS' },
             en: { pan: 'BAKERY', tito: 'WELCOME, TITO', fam: 'WELCOME HOME, FAMILIES' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1;
const DUR = k.timing.duration;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const NAV = await fetch(`/episodes/${EP}/navidad.json`).then(r => r.ok ? r.json() : null).catch(() => null)
  || { coro: { f1: 2.1, f5: F[4].end - 0.3, f7: F[6].start + 1.0, f10: F[9].end - 0.3 }, coro_dur: 0.23, tito: DUR - 0.6, silencio: [F[14].end - 1, F[14].end], musica_off: [F[14].end - 1, F[17].start] };
const trioT0 = i => HUSS && HUSS[i] ? inicioTrioHuss(HUSS[i]) : F[i].start + 0.1;
const GH = i => golpesHuss(trioT0(i)), GP = i => golpesPim(trioT0(i));
const sin = Math.sin, cos = Math.cos;
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); };
const hs = (i, q) => { const s = sin(i * 127.1 + q * 311.7) * 43758.5453; return s - Math.floor(s); };
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion();
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
/** comienzo de la palabra (primera que empiece con alguno de los inicios) en la frase i, menos 0,05 s (corte justo antes) */
const W = (i, es, en) => E.palabra(i, ...(ES ? [es] : [en]).flat()) - 0.05;
const mitad = (i, q = 0.5) => F[i].start + q * (F[i].end - F[i].start);
const cm = (pos, look, fov = 40, kk = 0.07) => [{ pos, look, fov }, { pos: pos.map((v, j) => v + (look[j] - v) * kk), look: look.map((v, j) => v + (j === 1 ? 0.004 : 0)), fov }];
/** Plano de frente de un personaje (cara en el tercio de arriba, subtítulo en el pecho). yaw: de qué lado está la cámara (0 = +z). */
function cara(p, { d = 1.7, lado = 0.25, alto = 1.06, fov = 40, acerca = 0.16, yaw = 0, sube = 0, y0 = 0 } = {}) {
  d = Math.max(d, 1.2); const hh = d * Math.tan(fov * PI / 360), mira = 1.1 - 0.45 * hh + sube + y0;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, alto + y0, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, mira, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, mira + 0.004, p.z], fov }];
}
/** zoom-punch: el fov se cierra de golpe en t0 y vuelve */
const punch = (t, t0, a = 0.16) => t < t0 ? 0 : a * Math.exp(-7 * (t - t0)) * (1 - Math.exp(-40 * (t - t0)));
const conPunch = (cam, t0s, a = 0.16) => (t, u, kk) => { const [A, B] = cam, e = kk;
  const fov = lerp(A.fov ?? 38, B.fov ?? 38, e) * (1 - t0s.reduce((s, t0) => s + punch(t, t0, a), 0));
  return { pos: A.pos.map((v, j) => lerp(v, B.pos[j], e)), look: A.look.map((v, j) => lerp(v, B.look[j], e)), fov }; };

// ------------------------------------------------ nieve ------------------------------------------------
const SNOW = new THREE.Color(0xc6d3f4), SNOW_D = new THREE.Color(0x9eaed8);
const TINTE = [0.36, 0.42, 0.72];
const ROOFS = [0xe0605a, 0x5c6f9c, 0x9a5f48, 0x4f9d8f, 0xc8553d, 0x7a5c9c].map(h => new THREE.Color(h));
/** Cubre de nieve un escenario ya armado: pisos y pasto blancos, colinas blancas, techos y copas escarchados. */
function nevar(set, { noche = true } = {}) {
  const hechos = new Map(), box = new THREE.Box3(), sz = new THREE.Vector3();
  set.group.updateMatrixWorld(true);
  set.group.traverse(o => {
    if (!o.isMesh || !o.material || Array.isArray(o.material) || !o.material.isMeshStandardMaterial) return;
    const m = o.material; if (m.emissiveIntensity > 0 && m.emissive.getHex() !== 0) return;
    const c = m.color, orig = noche ? new THREE.Color(c.r / TINTE[0], c.g / TINTE[1], c.b / TINTE[2]) : c.clone();
    box.setFromObject(o); box.getSize(sz);
    let tipo = null;
    if (sz.y < 0.34 && Math.max(sz.x, sz.z) > 1.4 && box.max.y < 0.14) tipo = 'piso';
    else if (box.min.y < -0.9 && sz.x > 6) tipo = 'piso';
    else if (ROOFS.some(r => Math.abs(r.r - orig.r) + Math.abs(r.g - orig.g) + Math.abs(r.b - orig.b) < 0.09) && box.min.y > 1.8) tipo = 'techo';
    else if (orig.g > orig.r * 1.12 && orig.g > orig.b * 1.05 && orig.g > 0.35) tipo = 'verde';
    if (!tipo) return;
    const key = m.uuid + tipo;
    if (!hechos.has(key)) { const n = m.clone(); const lum = 0.3 * orig.r + 0.59 * orig.g + 0.11 * orig.b;
      if (tipo === 'piso') n.color.copy(lum < 0.35 ? SNOW_D : SNOW);
      else if (tipo === 'techo') n.color.lerp(SNOW, 0.72);
      else n.color.lerp(SNOW, 0.5);
      hechos.set(key, n); }
    o.material = hechos.get(key);
  });
}
const copoTex = canvasTex(64, (g, s) => { const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.clearRect(0, 0, s, s); g.fillStyle = gr; g.fillRect(0, 0, s, s); });
/** Copos cayendo alrededor de la cámara (deterministas en t). */
function nevada(n = 1600, { B = 12, H = 7, vel = 0.5, size = 0.05 } = {}) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: copoTex, transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.95, sizeAttenuation: true, fog: false }));
  pts.frustumCulled = false; pts.renderOrder = 5;
  const wrap = (v, c, L) => c + ((((v - c) % L) + L * 1.5) % L) - L / 2;
  pts.userData.update = (t, cp, y0 = 0) => { for (let i = 0; i < n; i++) {
    const bx = hs(i, 1) * B, bz = hs(i, 2) * B, v = vel * (0.7 + 0.6 * hs(i, 3));
    pos[i * 3] = wrap(bx + 0.25 * sin(t * 0.7 + i), cp.x, B); pos[i * 3 + 2] = wrap(bz + 0.2 * cos(t * 0.6 + i * 1.3), cp.z, B);
    pos[i * 3 + 1] = y0 - 0.2 + ((((hs(i, 4) * H - t * v) % H) + H) % H); }
    geo.attributes.position.needsUpdate = true; };
  return pts;
}
const copos = nevada(); scene.add(copos); copos.visible = false;
const conNieve = (set, y0 = 0) => { const u0 = set.update; set.update = t => { u0(t); copos.visible = true; copos.userData.update(t, camera.position, y0); }; return set; };
const sinNieve = set => { const u0 = set.update; set.update = t => { u0(t); copos.visible = false; }; return set; };

// ------------------------------------------------ escenarios ------------------------------------------------
const C = conNieve(E.set(cuadra(scene, { noche: true, cartel: TX.pan })));
nevar(C);
// el banco de la vereda queda donde va la carpa: se esconde (por posición; cuadra() no se toca)
C.group.children.forEach(o => { if (o.isGroup && Math.abs(o.position.x + 7.2) < 0.1 && Math.abs(o.position.z + 0.72) < 0.1) o.visible = false; });
const P = sinNieve(E.set(panaderia(scene, { noche: true, cartel: TX.pan })));
const M = sinNieve(E.set(casaLola(scene, { noche: true })));
const YA = -0.09;                 // alto del asfalto (los que caminan por la calle)

// ---- set del RÍO y el PUENTE (el otro pueblo, del otro lado) ----
function rio() {
  const g = G(); scene.add(g);
  const bg = gradientTex(CIELO.noche), fog = new THREE.Fog(0x2c3470, 30, 140);
  const activar = () => { scene.background = bg; scene.fog = fog; };
  const hemi = new THREE.HemisphereLight(0xe6ecff, 0xb4b8d6, 1.55), sun = new THREE.DirectionalLight(0xeef2ff, 1.3); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.5, far: 80 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035;
  g.add(hemi, sun, sun.target);
  const follow = p => { sun.target.position.set(p.x, 0, p.z); sun.position.set(p.x + 9, 18, p.z + 11); sun.target.updateMatrixWorld(); };
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), toy(0xc6d3f4)); suelo.rotation.x = -PI / 2; suelo.receiveShadow = true; g.add(suelo);
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(400, 7), toy(0x1f3f7a, { emissive: 0x1a3a80, emissiveIntensity: 0.35, roughness: 0.15 })); agua.rotation.x = -PI / 2; agua.position.set(0, -0.35, -8); g.add(agua);
  for (const s of [-1, 1]) { const b = rbox(400, 0.5, 0.6, 0xaebbe0, { y: -0.2, z: -8 + s * 3.6 }); g.add(b); }
  // puente: tablero en arco, barandas con postes, faroles
  const pu = G(); pu.position.set(0, 0, -8); g.add(pu);
  for (let i = 0; i < 16; i++) { const z = -4.2 + i * 0.56, y = 0.55 * Math.cos((z / 4.6) * PI / 2); pu.add(rbox(2.2, 0.16, 0.6, 0x8a5a33, { y, z, rx: -Math.atan(0.55 * PI / 9.2 * -Math.sin((z / 4.6) * PI / 2)) }));
    pu.add(rbox(2.25, 0.05, 0.58, 0xeef3ff, { y: y + 0.1, z, shadow: false }));
    for (const s of [-1, 1]) pu.add(rbox(0.1, 0.62, 0.1, 0x6b4f3a, { x: s * 1.08, y: y + 0.38, z })); }
  for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const z0 = -4.2 + i * 0.56, z1 = z0 + 0.56, y0 = 0.55 * Math.cos((z0 / 4.6) * PI / 2), y1 = 0.55 * Math.cos((z1 / 4.6) * PI / 2);
    const rr = rbox(0.12, 0.08, 0.6, 0x6b4f3a, { x: s * 1.08, y: (y0 + y1) / 2 + 0.7, z: (z0 + z1) / 2, rx: -Math.atan2(y1 - y0, 0.56) }); pu.add(rr);
    const nv = rbox(0.14, 0.05, 0.58, 0xf4f7ff, { x: s * 1.08, y: (y0 + y1) / 2 + 0.76, z: (z0 + z1) / 2, rx: -Math.atan2(y1 - y0, 0.56), shadow: false }); pu.add(nv); }
  for (const z of [-4.6, 4.6]) for (const s of [-1, 1]) PROPS.farola(pu, s * 1.35, z, true, { ry: s > 0 ? -PI / 2 : PI / 2 });
  // el otro pueblo (lejos, del otro lado) y el nuestro (de este lado): casas con ventanas prendidas
  const r = (i, q) => hs(i + 40, q);
  for (let i = 0; i < 9; i++) { const c = PROPS.casa(g, -26 + i * 6.4 + r(i, 1) * 1.5, -17 - r(i, 2) * 4, { seed: 60 + i, noche: true, simple: true }); }
  for (let i = 0; i < 6; i++) PROPS.arbol(g, [], -22 + i * 8.5, -13.5 - r(i, 3) * 2, { h: 3.4, r: () => r(i, 4) });
  for (let i = 0; i < 6; i++) PROPS.arbol(g, [], -20 + i * 8 + 3, 1.5 + r(i, 5) * 3, { h: 3.6, r: () => r(i, 6) });
  // estrellas y luna
  const n = 300, sp = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = hs(i, 11) * PI * 2, e = 0.08 + hs(i, 12) * 1.3, R = 160; sp[i * 3] = cos(a) * cos(e) * R; sp[i * 3 + 1] = sin(e) * R; sp[i * 3 + 2] = sin(a) * cos(e) * R; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, fog: false })));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })); moon.position.set(30, 60, -120); g.add(moon);
  const s = { group: g, activar, update: () => {}, follow };
  nevar(s, { noche: false });
  return s;
}
const R = conNieve(E.set(rio()));

// ------------------------------------------------ utilería ------------------------------------------------
const glow = (c, k2 = 1.2) => toy(c, { emissive: c, emissiveIntensity: k2 });
// ---- la carpa naranja con nieve, cartelito y la VENTANA DIBUJADA (lado +x) ----
const TC = { x: -9.4, z: 0.0 }, ESC_C = 0.85;
const carpa = G(); const lona = toy(0xff8a1f); let ventanaTex, ventanaDib, bulto;
{ const sh = new THREE.Shape(); sh.moveTo(-1.0, 0); sh.lineTo(1.0, 0); sh.lineTo(0, 1.45); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); geo.translate(0, 0, -1.1);
  const m = new THREE.Mesh(geo, lona); m.castShadow = m.receiveShadow = true; carpa.add(m);
  const sh2 = new THREE.Shape(); sh2.moveTo(-0.5, 0); sh2.lineTo(0.5, 0); sh2.lineTo(0, 1.0); sh2.closePath();
  const pu = new THREE.Mesh(new THREE.ShapeGeometry(sh2), toy(0x3a1e10)); pu.position.set(0, 0.01, 1.14); carpa.add(pu);
  carpa.add(rbox(0.06, 1.7, 0.06, 0x8a5a33, { y: 0.85, z: 1.18 }));
  carpa.add(rbox(0.3, 0.07, 2.3, 0xf4f7ff, { y: 1.45, r: 0.03 }));                                   // nieve en la cumbrera
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) carpa.add(rbox(0.36, 0.05, 0.4 + hs(i, s + 3) * 0.3, 0xf4f7ff, { x: s * (0.12 + 0.13 * i), y: 1.36 - 0.19 * i, z: -0.8 + i * 0.5, rz: -s * 0.97, shadow: false }));
  for (const s of [-1, 1]) carpa.add(rbox(0.02, 0.02, 0.9, 0xffffff, { x: s * 1.25, y: 0.35, z: 1.4, rx: 0.6, shadow: false }));
  carpa.add(rbox(0.9, 0.04, 0.6, 0xff5a7a, { x: 0.3, y: 0.02, z: 1.7, r: 0.01 }));
  const ct = cartel(TX.tito, { w: 0.95, h: 0.2, fondo: 0xffffff, color: '#e63946', borde: 0x2a9d8f }); ct.position.set(0.48, 0.52, 1.18); ct.rotation.y = 0; carpa.add(ct);
  // ventana dibujada con marcador: lienzo sobre el lado +x de la lona
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  ventanaTex = new THREE.CanvasTexture(c); ventanaTex.colorSpace = THREE.SRGBColorSpace; ventanaTex.anisotropy = 8;
  ventanaDib = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), new THREE.MeshBasicMaterial({ map: ventanaTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  const u = 0.47, nrmv = new THREE.Vector3(1.45, 1.0, 0).normalize(); ventanaDib.position.set(1 - u + nrmv.x * 0.035, 1.45 * u + nrmv.y * 0.035, 0.15);
  ventanaDib.lookAt(ventanaDib.position.clone().add(nrmv)); ventanaDib.rotateZ(0); carpa.add(ventanaDib);
  let k0 = -1;
  ventanaDib.userData.dibujar = (kk) => { kk = Math.round(clamp(kk, 0, 1) * 60) / 60; if (kk === k0) return; k0 = kk;
    x.clearRect(0, 0, 512, 512); x.lineCap = 'round'; x.lineJoin = 'round';
    const pts = [[92, 110], [420, 96], [432, 418], [80, 430], [92, 110]];             // cuadrado torcido
    const f1 = clamp(kk / 0.55, 0, 1), f2 = clamp((kk - 0.55) / 0.2, 0, 1), f3 = clamp((kk - 0.75) / 0.25, 0, 1);
    if (f3 > 0) { x.save(); x.globalAlpha = 0.92 * f3; x.fillStyle = '#ffd84a'; x.beginPath(); x.moveTo(92, 110); x.lineTo(420, 96); x.lineTo(432, 418); x.lineTo(80, 430); x.closePath(); x.fill();
      x.globalAlpha = 0.5 * f3; x.fillStyle = '#fff6c2'; x.fillRect(130, 140, 110, 110); x.restore(); }
    x.strokeStyle = '#1e1428'; x.lineWidth = 26; x.beginPath(); let L = 0; const tot = 4; x.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) { const seg = clamp(f1 * tot - (i - 1), 0, 1); if (seg <= 0) break; const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; x.lineTo(ax + (bx - ax) * seg, ay + (by - ay) * seg); }
    x.stroke();
    if (f2 > 0) { x.beginPath(); x.moveTo(256, 104); x.lineTo(256, 104 + (424 - 104) * clamp(f2 * 2, 0, 1)); x.stroke();
      if (f2 > 0.5) { x.beginPath(); x.moveTo(86, 268); x.lineTo(86 + (428 - 86) * clamp(f2 * 2 - 1, 0, 1), 262); x.stroke(); } }
    ventanaTex.needsUpdate = true; };
  ventanaDib.userData.dibujar(0);
  // el "bulto" de la lona cuando tocan desde atrás (frase 18): disco más oscuro que crece y se va
  bulto = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), new THREE.MeshBasicMaterial({ color: 0x7a3a08, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  bulto.position.copy(ventanaDib.position).add(new THREE.Vector3(0, -0.12, -0.55)); bulto.lookAt(bulto.position.clone().add(nrmv)); carpa.add(bulto);
  carpa.scale.setScalar(ESC_C); carpa.position.set(TC.x, 0, TC.z); }
C.group.add(carpa);
// arbolito de una sola rama con 3 bolitas que se prenden en los ataques del trío 4
const AR = { x: -7.85, z: 0.5 };
const arbolito = G(); const bolitas = [];
{ arbolito.add(rbox(0.04, 0.62, 0.04, 0x7a4a22, { y: 0.31 })); arbolito.add(rbox(0.34, 0.03, 0.03, 0x7a4a22, { x: 0.15, y: 0.5, rz: 0.25 }));
  arbolito.add(rbox(0.14, 0.05, 0.12, 0x3f9d4f, { x: 0.27, y: 0.55, rz: 0.25 })); arbolito.add(rbox(0.1, 0.05, 0.1, 0x3f9d4f, { x: 0.0, y: 0.64 }));
  arbolito.add(rbox(0.22, 0.1, 0.22, 0xb9783f, { y: 0.05 })); arbolito.add(rbox(0.24, 0.04, 0.24, 0xf4f7ff, { y: 0.11, shadow: false }));
  [[0.08, 0.47], [0.18, 0.49], [0.28, 0.52]].forEach(([bx, by], i) => { const col = [0xff3b5c, 0xffd23a, 0x3fa7ff][i];
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), toy(col, { emissive: col, emissiveIntensity: 0 })); b.position.set(bx, by - 0.05, 0.02); arbolito.add(b);
    arbolito.add(rbox(0.004, 0.05, 0.004, 0xdddddd, { x: bx, y: by - 0.012, shadow: false })); bolitas.push(b); });
  arbolito.position.set(AR.x, 0, AR.z); arbolito.scale.setScalar(1.5); }
C.group.add(arbolito);
const bolitasOn = (n, kk = 1) => bolitas.forEach((b, i) => { b.visible = i < n || kk < 0; b.material.emissiveIntensity = i < n ? 1.6 : 0; });
// mesita para dos + platos + migas
const MS = { x: -8.05, z: 1.05 };
const mesita = G(); const migas = [], platoLola = G();
{ mesita.add(rbox(0.6, 0.04, 0.45, 0xe63946, { y: 0.42, r: 0.01 })); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesita.add(rbox(0.04, 0.4, 0.04, 0x8a5a33, { x: sx * 0.25, y: 0.2, z: sz * 0.18 }));
  for (const sx of [-1, 1]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.02, 20), toy(0xffffff)); pl.position.set(sx * 0.15, 0.45, 0); mesita.add(pl); }
  for (let i = 0; i < 9; i++) { const m = rbox(0.018, 0.012, 0.018, 0xd9a05b, { x: 0.15 + (hs(i, 1) - 0.5) * 0.1, y: 0.465, z: (hs(i, 2) - 0.5) * 0.1, shadow: false }); mesita.add(m); migas.push(m); }
  platoLola.add(rbox(0.09, 0.03, 0.06, 0xc97f34, { y: 0.475, r: 0.01 })); platoLola.add(rbox(0.05, 0.03, 0.05, 0x6fc35a, { x: 0.04, y: 0.47, z: 0.03, r: 0.01 })); platoLola.position.x = -0.15; mesita.add(platoLola);
  mesita.add(rbox(0.66, 0.03, 0.5, 0xf4f7ff, { y: 0.0, shadow: false }));
  mesita.position.set(MS.x, 0, MS.z); }
E.prop(mesita, C.group);
// tenedor en la mano de Lola y marcador
const tenedor = G(); tenedor.add(rbox(0.012, 0.16, 0.012, 0xcfd6e0, { y: -0.06 })); for (let i = -1; i <= 1; i++) tenedor.add(rbox(0.004, 0.04, 0.004, 0xcfd6e0, { x: i * 0.008, y: -0.16 }));
const marcador = G(); marcador.add(rbox(0.022, 0.12, 0.022, 0x1e1428, { y: -0.05 })); marcador.add(rbox(0.024, 0.03, 0.024, 0xffffff, { y: 0.02 }));
// pasacalle "BIENVENIDAS, FAMILIAS" de lado a lado de la calle (se lee desde -x)
const pasacalle = G();
{ const X0 = -4.3; for (const z of [1.2, 6.4]) pasacalle.add(rbox(0.08, 3.0, 0.08, 0x3a3f52, { x: X0, y: 1.5, z }));
  for (const s of [-1, 1]) { const ct = cartel(TX.fam, { w: 4.6, h: 0.5, fondo: 0xe63946, color: '#ffffff', borde: 0xffd23a }); ct.position.set(X0 + s * 0.03, 2.75, 3.8); ct.rotation.y = s < 0 ? -PI / 2 : PI / 2; pasacalle.add(ct); } }
C.group.add(pasacalle);
// guirnaldas de luces: alero de la panadería, porche de la casa amarilla, entre los faroles
const bombitas = [];
function tira(a, b, { n = 18, sag = 0.25, cols = [0xff3b5c, 0xffd23a, 0x3fa7ff, 0x6fe36a, 0xff8a1f] } = {}) {
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = a.clone().lerp(b, u); p.y -= sag * 4 * u * (1 - u);
    const col = cols[i % cols.length], m = rbox(0.07, 0.09, 0.07, glow(col, 2.0), { x: p.x, y: p.y, z: p.z, r: 0.03, shadow: false }); C.group.add(m); bombitas.push([m, i]); } }
tira(new THREE.Vector3(-5.2, 3.72, -1.25), new THREE.Vector3(0.2, 3.72, -1.25), { n: 22, sag: 0.18 });
tira(new THREE.Vector3(1.45, 2.55, -1.3), new THREE.Vector3(5.25, 2.55, -1.3), { n: 16, sag: 0.12 });
for (const [x0, x1] of [[-12.4, -5.9], [-5.9, 0.9], [0.9, 7.6], [7.6, 14.2]]) tira(new THREE.Vector3(x0, 3.45, 0.95), new THREE.Vector3(x1, 3.45, 0.95), { n: 20, sag: 0.4 });
{ const u0 = C.update; C.update = t => { u0(t); for (const [m, i] of bombitas) m.material.emissiveIntensity = 1.6 + 0.7 * sin(t * 3.1 + i * 1.7); }; }
// valijas
function valija(color, w = 0.32, h = 0.42, d = 0.16) { const g = G(); g.add(rbox(w, h, d, color, { y: h / 2, r: 0.03 })); g.add(rbox(w * 0.4, 0.04, 0.04, 0x2a2a33, { y: h + 0.03, r: 0.01 }));
  for (const s of [-1, 1]) g.add(rbox(0.03, 0.06, 0.03, 0x2a2a33, { x: s * w * 0.2, y: h + 0.01 })); g.add(rbox(w + 0.01, 0.04, d + 0.01, new THREE.Color(color).multiplyScalar(0.7).getHex(), { y: h * 0.5, shadow: false })); return g; }
const VCOL = [0xe63946, 0x3fa7d6, 0xffd23a, 0x6a4c93, 0x2a9d8f, 0xff8a1f, 0xf7a9c8];
// auto con el baúl abierto (llegan parientes)
const auto = G();
{ auto.add(rbox(2.4, 0.55, 1.15, 0x3f7fd9, { y: 0.45, r: 0.12 })); auto.add(rbox(1.3, 0.48, 1.05, 0x3f7fd9, { x: -0.15, y: 0.95, r: 0.12 }));
  auto.add(rbox(1.2, 0.36, 1.08, glow(0xbfe9ff, 0.4), { x: -0.15, y: 0.98, r: 0.06, shadow: false }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 18), toy(0x2a2a33)); w.rotation.x = PI / 2; w.position.set(sx * 0.78, 0.22, sz * 0.55); auto.add(w); }
  const tapa = G(); tapa.position.set(1.18, 0.74, 0); tapa.rotation.z = 1.2; tapa.add(rbox(0.6, 0.06, 1.1, 0x3f7fd9, { x: -0.3, r: 0.03 })); auto.add(tapa);
  for (const sx of [-1, 1]) auto.add(rbox(0.06, 0.12, 0.2, glow(0xfff3c4, 1.5), { x: -1.2, y: 0.55, z: sx * 0.4, shadow: false }));
  auto.add(rbox(2.3, 0.08, 1.1, 0xf4f7ff, { y: 1.2, r: 0.04, shadow: false }));
  [0, 1, 2].forEach(i => { const v = valija(VCOL[i + 2], 0.3, 0.36, 0.5); v.position.set(1.4 + i * 0.05, 0.7 + i * 0.34, (i - 1) * 0.2); v.rotation.z = 0.4; auto.add(v); }); }
auto.position.set(4.9, YA, 3.1); C.group.add(auto);
// trineo con regalos
const trineo = G();
{ for (const s of [-1, 1]) trineo.add(rbox(1.3, 0.05, 0.06, 0xe63946, { y: 0.05, z: s * 0.3, r: 0.02 })); trineo.add(rbox(1.1, 0.12, 0.7, 0x8a5a33, { y: 0.25 }));
  [0, 1, 2].forEach(i => trineo.add(rbox(0.3, 0.3, 0.3, VCOL[i], { x: -0.35 + i * 0.35, y: 0.47, r: 0.02 }))); }
trineo.position.set(3.4, YA, 2.4); trineo.rotation.y = 0.3; C.group.add(trineo);
// árbol grande de la "plaza" (en la vereda de enfrente): luces en TRES tramos + estrella
const TR = { x: 2.2, z: 7.0 };
const arbolG = G(); const tramos = [[], [], []]; let estrella;
{ arbolG.add(rbox(0.35, 0.8, 0.35, 0x7a4a22, { y: 0.4 }));
  [[2.6, 1.2, 0.9], [2.0, 1.1, 1.9], [1.4, 1.0, 2.85], [0.8, 0.9, 3.7]].forEach(([w, h, y], i) => { arbolG.add(rbox(w, h, w, [0x2f8f4a, 0x3f9d4f, 0x2f8f4a, 0x3f9d4f][i], { y, r: 0.1, ry: i * 0.4 }));
    arbolG.add(rbox(w * 0.9, 0.08, w * 0.9, 0xf4f7ff, { y: y + h / 2 - 0.02, ry: i * 0.4, shadow: false })); });
  const nivel = y => y < 1.6 ? 0 : y < 2.9 ? 1 : 2;
  for (let i = 0; i < 70; i++) { const y = 0.6 + (i / 70) * 3.4, a = i * 2.4, w = (y < 1.5 ? 1.3 : y < 2.45 ? 1.0 : y < 3.35 ? 0.7 : 0.4) + 0.07; const col = [0xff3b5c, 0xffd23a, 0x3fa7ff, 0xffffff][i % 4];
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), toy(col, { emissive: col, emissiveIntensity: 0 })); m.position.set(cos(a) * w, y, sin(a) * w); arbolG.add(m); tramos[nivel(y)].push(m); }
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.14 : 0.32, a = PI / 2 + i * PI / 5; i ? st.lineTo(cos(a) * r, sin(a) * r) : st.moveTo(cos(a) * r, sin(a) * r); }
  estrella = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: 0.08, bevelEnabled: false }), toy(0xffd23a, { emissive: 0xffd23a, emissiveIntensity: 0 })); estrella.position.set(0, 4.45, -0.04); arbolG.add(estrella); tramos[2].push(estrella);
  arbolG.position.set(TR.x, 0, TR.z); arbolG.scale.setScalar(1.15); }
C.group.add(arbolG);
const arbolLuces = (n, t = 0) => tramos.forEach((tr, i) => tr.forEach((m, j) => { m.material.emissiveIntensity = i < n ? 2.6 + 0.6 * sin(t * 4 + j) : 0.0; }));
// mesa larga de la carpa a la panadería (sobre la calle), mantel rojo, platos, vasos, pan dulce; sillas
const mesaL = G(); const MX0 = -8.6, MX1 = 0.6, MZ = 3.15;
{ const L = MX1 - MX0, cx = (MX0 + MX1) / 2;
  mesaL.add(rbox(L, 0.05, 0.9, 0xc81e3a, { x: cx, y: 0.72, r: 0.01 })); mesaL.add(rbox(L + 0.02, 0.25, 0.92, 0xb0182f, { x: cx, y: 0.6, shadow: false }));
  for (let x = MX0 + 0.2; x <= MX1 - 0.1; x += 1.25) for (const s of [-1, 1]) mesaL.add(rbox(0.06, 0.7, 0.06, 0x6b4f3a, { x, y: 0.35, z: s * 0.38 }));
  for (let x = MX0 + 0.35, i = 0; x <= MX1 - 0.2; x += 0.62, i++) for (const s of [-1, 1]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.02, 18), toy(0xffffff)); pl.position.set(x, 0.755, s * 0.25); mesaL.add(pl);
    const vs = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.11, 12), toy(0xdff3ff, { transparent: true, opacity: 0.7 })); vs.position.set(x + 0.14, 0.8, s * 0.3); mesaL.add(vs);
    if (i % 2 === 0 && s > 0) { mesaL.add(rbox(0.2, 0.16, 0.2, 0xd9a05b, { x: x + 0.3, y: 0.82, z: 0, r: 0.06 })); mesaL.add(rbox(0.06, 0.03, 0.06, 0xe63946, { x: x + 0.3, y: 0.91, z: 0.03, r: 0.01, shadow: false })); } }
  for (let x = MX0 + 0.35; x <= MX1 - 0.2; x += 0.62) for (const s of [-1, 1]) { mesaL.add(rbox(0.36, 0.05, 0.36, 0x8a5a33, { x, y: 0.42, z: s * 0.68 })); mesaL.add(rbox(0.36, 0.42, 0.05, 0x8a5a33, { x, y: 0.64, z: s * 0.86 })); }
  mesaL.position.set(0, YA, MZ); }
E.prop(mesaL, C.group);
// sillita de Tito (en la punta de la mesa, del lado de la carpa)
// torre con reloj (detrás de la panadería)
const TW = { x: -1.6, z: -11.5 };
const torre = G(); let relojTex; let horaActual = null;
{ torre.add(rbox(2.0, 9.5, 2.0, 0xd8cbb4, { y: 4.75, r: 0.05 })); torre.add(rbox(2.3, 0.3, 2.3, 0xffffff, { y: 9.6, r: 0.05 }));
  const tc = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.0, 4), toy(0x5c6f9c)); tc.position.y = 10.75; tc.rotation.y = PI / 4; torre.add(tc);
  torre.add(rbox(1.2, 0.12, 1.2, 0xf4f7ff, { y: 9.85, shadow: false }));
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  relojTex = new THREE.CanvasTexture(c); relojTex.colorSpace = THREE.SRGBColorSpace; relojTex.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.78, 40), new THREE.MeshBasicMaterial({ map: relojTex, fog: false })); face.position.set(0, 8.2, 1.02); torre.add(face);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.07, 10, 40), toy(0xffc145)); aro.position.set(0, 8.2, 1.03); torre.add(aro);
  torre.userData.hora = (h, m) => { const key = h * 60 + m; if (key === horaActual) return; horaActual = key;
    x.fillStyle = '#fff8e6'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#1e1428';
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; x.save(); x.translate(256, 256); x.rotate(a); x.fillRect(-9, -236, 18, i % 3 ? 34 : 56); x.restore(); }
    const mano = (a, L, w, col) => { x.save(); x.translate(256, 256); x.rotate(a); x.fillStyle = col; x.beginPath(); x.roundRect(-w / 2, -L, w, L + 26, w / 2); x.fill(); x.restore(); };
    mano(((h % 12) + m / 60) * PI / 6, 130, 26, '#1e1428'); mano(m * PI / 30, 200, 16, '#e63946');
    x.beginPath(); x.arc(256, 256, 20, 0, 7); x.fillStyle = '#1e1428'; x.fill(); relojTex.needsUpdate = true; };
  torre.userData.hora(11, 0);
  torre.position.set(TW.x, 0, TW.z); }
C.group.add(torre);
const RELOJ = new THREE.Vector3(TW.x, 8.2, TW.z + 1.05);
// fachada con ventanas (enfrente): las familias se asoman a las doce
const fach = fachadaVentanas({ cols: 4, pisos: 2, pared: 0xe0a868, interior: 0xffe0b0, postigos: 0x2a9d8f, seed: 5 });
fach.group.position.set(7.6, 0, 9.6); fach.group.rotation.y = PI; C.group.add(fach.group);
const FW = (piso, col) => { const v = fach.anchors.ventanas[piso][col]; return { x: 7.6 - v.x, y: v.y, z: 9.6 - v.z }; };
// buzones con parientes durmiendo adentro (piernas afuera)
const buzones = [];
[[7.7, 0xe63946], [9.1, 0x3fa7d6], [10.5, 0x6fc35a]].forEach(([x, col], i) => { const b = G(); b.add(rbox(0.1, 0.62, 0.1, 0x8a5a33, { y: 0.31 }));
  b.add(rbox(0.5, 0.42, 0.8, col, { y: 0.84, r: 0.12 })); b.add(rbox(0.46, 0.06, 0.6, 0xf4f7ff, { y: 1.07, shadow: false }));
  const piernas = G(); piernas.position.set(0, 0.8, 0.4); b.add(piernas);
  const pc = [0x2f3e5c, 0x6b4f3a, 0x7a8a5a][i], zc = [0xffffff, 0xd94a4a, 0x2a2a33][i];
  for (const s of [-1, 1]) { const p = G(); p.position.x = s * 0.07; piernas.add(p); p.add(rbox(0.1, 0.1, 0.42, pc, { z: 0.21, r: 0.02 })); p.add(rbox(0.11, 0.14, 0.09, zc, { z: 0.45, y: 0.02, r: 0.02 })); }
  b.position.set(x, 0, 0.55); C.group.add(b); buzones.push(piernas); });
const roncan = t => buzones.forEach((p, i) => { p.children.forEach((q, s) => { q.rotation.x = 0.12 * sin(t * 2.2 + i + s * 1.7); q.rotation.y = 0.05 * sin(t * 1.3 + i * 2); }); });
// chimenea de la alcaldesa: cuadra() la tiene en la casa amarilla; se suma nieve en el techo de esa casa (los techos ya se escarcharon)
const CHIM = { x: 2.34, y: 7.0, z: -4.21 };
// farol de Mora
const farol = G(); let farolLuz;
{ farol.add(rbox(0.02, 0.12, 0.02, 0x2a2a33, { y: 0.06 })); farol.add(rbox(0.1, 0.02, 0.1, 0x2a2a33, { y: -0.01 }));
  farol.add(rbox(0.11, 0.14, 0.11, glow(0xffd76a, 2.4), { y: -0.09, r: 0.02, shadow: false })); farol.add(rbox(0.12, 0.02, 0.12, 0x2a2a33, { y: -0.17 }));
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: copoTex, color: 0xffc860, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  halo.position.y = -0.09; halo.renderOrder = 6; farol.add(halo); farolLuz = halo; }
// sillones de la casa de Mora (flash)
function sillon(color) { const g = G(); g.add(rbox(0.8, 0.4, 0.7, color, { y: 0.2, r: 0.06 })); g.add(rbox(0.8, 0.55, 0.18, color, { y: 0.55, z: -0.3, r: 0.06 }));
  for (const s of [-1, 1]) g.add(rbox(0.14, 0.5, 0.7, new THREE.Color(color).multiplyScalar(0.85).getHex(), { x: s * 0.4, y: 0.3, r: 0.05 })); return g; }
const salaMora = G(); const SM = M.anchors.lola.clone();
{ [[-0.95, 0x6a4c93], [0, 0x2a9d8f], [0.95, 0xe0605a]].forEach(([dx, col]) => { const s = sillon(col); s.position.set(SM.x + dx, 0, SM.z - 0.35); salaMora.add(s); });
  const rel = relojMundo('10:00', { w: 0.7 }); rel.position.set(SM.x + 0.1, 1.85, SM.z - 1.05); salaMora.add(rel); }
E.prop(salaMora, M.group);
// globos
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const gM = [0, 1, 2].map(i => E.prop(globo('PIM!', { cola: i % 2 ? -1 : 1, alto: 0.3, color: '#1e7a3a', borde: '#1e7a3a' })));
const gC = E.prop(globo('HUSS!', { alto: 1, cola: 0, color: '#e63946' }));           // el de las familias: gigante, pegado a la pantalla
const gCut = E.prop(globo(ES ? '¡HUS—' : 'HUS—', { alto: 1, cola: 0, color: '#e63946' }));
const gNovia = E.prop(globo(ES ? '¿Y LA NOVIA?' : 'ANY GIRLFRIEND?', { alto: 0.26, cola: -1 }));
const gNovio = E.prop(globo(ES ? '¿Y EL NOVIO?' : 'ANY BOYFRIEND?', { alto: 0.26, cola: -1 }));
const gZ = E.prop(globo('Z Z Z', { alto: 0.22, cola: 1, color: '#3a3f52' }));
const gTito = E.prop(globo('huss', { alto: 0.16, cola: 1, color: '#6a6f80' }));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const globos = (arr, t, j, gs, c, o = {}) => { arr.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(arr[j], c, t, gs[j] - 0.03, Infinity, { sube: 0.04, lado: j === 1 ? -0.14 : j === 2 ? -0.02 : 0.08, s: 0.8 + 0.05 * j, ...o }); };
/** globo gigante pegado a la pantalla (≥ 8 % del alto): px, py en -1..1; s = alto del globo en fracción de la pantalla */
const grande = (b, t, t0, t1, px = 0, py = 0.1, s = 0.3, rz = -0.06) => { const kq = globoPop(b, t, t0, t1, 1); enPantalla(b, camera, px, py, { dist: 1, escala: s * 2, rz }); b.scale.multiplyScalar(kq); };
// vasos en las manos (brindis)
const vasos = []; const vasoEn = (c, lado = 'R', alto = 0) => { let v = c.root.userData.vaso; if (!v) { v = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.1, 12), toy(0xfff2c0, { transparent: true, opacity: 0.85 })); scene.add(v); c.root.userData.vaso = v; vasos.push(v); v.visible = false; }
  c.hand(lado, _a); v.position.set(_a.x, _a.y + 0.05 + alto, _a.z); v.visible = true; };
const sinVasos = () => vasos.forEach(v => { v.visible = false; });
const cartera = G(); cartera.add(rbox(0.26, 0.2, 0.1, 0x7a2a5a, { y: -0.12, r: 0.03 })); cartera.add(rbox(0.16, 0.03, 0.03, 0x3a1a2a, { y: 0.0 }));
const hogaza = () => { const g = G(); g.add(rbox(0.32, 0.13, 0.15, 0xc97f34, { r: 0.06 })); for (const x of [-0.08, 0, 0.08]) g.add(rbox(0.02, 0.018, 0.12, 0xf2d29a, { x, y: 0.065, ry: 0.5, r: 0.006, shadow: false })); return g; };
const panMano = hogaza(); scene.add(panMano); panMano.visible = false;
const panDulce = G(); panDulce.add(rbox(0.16, 0.13, 0.16, 0xd9a05b, { r: 0.05 })); panDulce.add(rbox(0.05, 0.03, 0.05, 0xe63946, { y: 0.07, r: 0.01, shadow: false })); scene.add(panDulce); panDulce.visible = false;
const sinObjs = () => { tenedor.visible = marcador.visible = cartera.visible = false; panMano.visible = false; panDulce.visible = false; farol.visible = false; sinVasos(); };
scene.add(tenedor, marcador, cartera, farol);
const enMano = (o, c, lado = 'R', { rx = 0, rz = 0, sube = 0 } = {}) => { c.hand(lado, _a); c.parts['arm' + lado].getWorldQuaternion(_q); o.position.copy(_a); o.quaternion.copy(_q); o.rotateX(PI + rx); o.rotateZ(rz); o.translateY(-0.02 + sube); o.visible = true; };

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const mora = E.actor(crearMora(makeBlocky));
mora.parts.torso.add(rbox(mora.dims.torW * 1.05, mora.dims.tor * 0.16, mora.dims.dep * 1.1, 0xe63946, { y: mora.dims.tor * 0.92, r: 0.01 }));   // bufanda
const pana = E.actor(makeBlocky(LOOKS.panadero));
const tia = E.actor(makeBlocky({ h: 1.2, skin: 0xf1c7a0, shirt: 0xb03a7a, pants: 0x6a2a4a, shoes: 0x3a2a33, hair: 0xb8b8c8, pelo: 'rodete', ropa: 'vestido', mangas: 'largas', anteojos: true, seed: 8.8 }));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
{ const D = alc.dims; alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false })); }
const sueg = E.actor(makeBlocky({ ...LOOKS.abuela, shirt: 0x3f9d4f, pants: 0x2f6b3a, seed: 5.5 }));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const gorroN = (i) => ({ gorro: 'lana', gorroColor: [0xe63946, 0x2a9d8f, 0xffd23a][i % 3] });
const fam = [2, 3, 5, 6, 8, 9, 11, 12, 14, 15, 17, 18].map((s, i) => E.actor(makeBlocky({ ...LOOKS.vecino(s), ...(i % 2 ? gorroN(i) : {}) })));
const nenes = [1, 2, 3, 4, 5, 6].map((s, i) => E.actor(makeBlocky({ ...LOOKS.nene(s), ...gorroN(i) })));
const primos = [21, 22, 23, 24, 25, 26, 27, 28].map((s, i) => E.actor(makeBlocky({ ...(i % 3 === 2 ? LOOKS.nene(s) : LOOKS.vecino(s)), gorro: 'lana', gorroColor: 0xfff3df })));
const durm = [31, 32, 33].map((s, i) => E.actor(makeBlocky({ ...LOOKS.vecino(s), gorro: 'fiesta', gorroColor: [0xff5a7a, 0x3fa7d6, 0xffd23a][i] })));
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, bufanda: 0xe63946, k: 0.4 }); E.prop(tito.g);
const TODOS = [...fam, ...nenes];
// harina en los gorros de los primos
primos.forEach(c => { c.parts.torso.add(rbox(c.dims.torW * 0.6, 0.02, 0.02, 0xffffff, { y: c.dims.tor * 0.5, z: c.dims.dep / 2 + 0.01, shadow: false })); });

// ---- poses ----
const lolaEn = (p, yaw, pose, face = 'feliz', y = 0) => { put(lola, p.x, p.z, yaw, y); lola.setFace(face); lola.pose(pose); };
const titoHombro = (t, o = {}) => { posar(tito, lola, 'hombroL', { giro: 0.2 }); tito.anim(t, o); };
const habla = (c, t, base = 'feliz', on = true) => c.setFace(on && Math.floor(t * 8) % 2 ? 'grito' : base);
const abrazo = (t, k0 = 0) => ({ armL: [-1.25, 0, 0.55 - 0.25 * sin(t * 3 + k0)], armR: [-1.25, 0, -0.55 + 0.25 * sin(t * 3 + k0)], torso: [0.08, 0, 0.04 * sin(t * 4 + k0)], head: [0.05, 0, 0.08 * sin(t * 3 + k0)] });
const festeja = (t, k0 = 0) => ({ ...ANIM.cheer(t, k0) });
const sentado = (t, k0 = 0, extra = {}) => ({ ...ANIM.idle(t, k0), legL: [-1.45, 0, 0.06], legR: [-1.45, 0, -0.06], ...extra });
const SENT_Y = -0.65;
const coroPose = (t, t0, k0 = 0) => { const s = saltitoHuss(t + k0 * 0.01, [t0 + 0.04], { alto: 0.08 }); return { ...ANIM.cheer(t, k0), y: s.y, crouch: s.crouch * 2 }; };
/** pone una lista de personajes en lugares {x, z, yaw, y} con una pose */
const ubicar = (lista, spots, t, poseF, face = 'feliz') => lista.forEach((c, i) => { const s = spots[i % spots.length]; put(c, s.x, s.z, s.yaw ?? 0, s.y ?? 0); c.setFace(typeof face === 'function' ? face(i) : face); c.pose(poseF(t, i)); });

// ------------------------------------------------ lugares ------------------------------------------------
const L0 = { x: -8.3, z: 0.85 };                 // Lola en el cuadro 0 (delante de su carpa, Tito al hombro)
const PUERTA = { x: 2.4, z: -0.25 };              // puerta de la casa amarilla (familia que recibe)
const CAM0 = [{ pos: [-6.7, 1.0, 2.75], look: [-8.5, 0.86, 0.6], fov: 40 }, { pos: [-6.82, 0.99, 2.62], look: [-8.5, 0.87, 0.6], fov: 40 }];
const YL0 = Math.atan2(-6.7 - -8.3, 2.75 - 0.85);
// familias en la calle (cuadro 0 y planos de la cuadra)
const SP_LLEGAN = [{ x: 1.6, z: 0.15, yaw: 0.9 }, { x: 2.15, z: 0.55, yaw: PI - 0.5 }, { x: 2.85, z: 0.35, yaw: -1.0 }, { x: 3.3, z: 0.75, yaw: PI + 0.6 },
  { x: -0.2, z: 0.4, yaw: -1.2 }, { x: 0.35, z: 0.7, yaw: -1.4 }, { x: -1.1, z: 2.4, yaw: 1.4, y: YA }, { x: 4.4, z: 0.4, yaw: -0.6 }];
const valijasCalle = G(); [[0.0, 0.85], [0.2, 0.95], [-1.3, 2.7], [1.8, 0.75], [3.0, 1.0], [4.7, 0.7], [-0.5, 0.95]].forEach(([x, z], i) => { const v = valija(VCOL[i % 7]); v.position.set(x, z > 1.3 ? YA : 0, z); v.rotation.y = i; valijasCalle.add(v); });
E.prop(valijasCalle, C.group);
function familiasCuadra(t, hussT = -9) {
  fam.slice(0, 8).forEach((c, i) => { const s = SP_LLEGAN[i]; put(c, s.x, s.z, s.yaw, s.y ?? 0); c.setFace(t > hussT - 0.02 && t < hussT + 0.5 ? 'grito' : 'risa');
    c.pose(t > hussT - 0.05 && t < hussT + 0.6 ? coroPose(t, hussT, i) : i < 4 ? abrazo(t, i) : i === 6 ? { ...ANIM.walk(t + i, 0.6), armR: [-0.3, 0, -0.2] } : ANIM.wave(t, i)); });
  nenes.slice(0, 3).forEach((c, i) => { put(c, 1.0 + i * 0.7, 1.0 + 0.1 * i, 0.4 - i * 0.3); c.setFace('risa'); c.pose(t > hussT - 0.05 && t < hussT + 0.6 ? coroPose(t, hussT, i + 9) : ANIM.dance(t, i * 1.3)); });
}
const CAST_CUADRA = [...fam.slice(0, 8), ...nenes.slice(0, 3)];

// ================================================ PLANOS ================================================
const tC0 = NAV.coro.f1, tMenos = W(0, 'menos', 'except') + 0.0, tVerbo = W(0, 'pasan', 'has');
// ARRANQUE según FORMULA_PRIMEROS_4S.md: P1 aéreo 3/4 (picado ~40°) del pueblo nevado con las familias llegando, dron que entra
// +40 % en 0,30 s (ease-out cúbico) y después +6 %/s, roll 0 → corte SECO en el verbo ("pasan"/"has") → P2 familias en plano medio
// (único plano con roll, ~5°, push 10 %/s) con el HUSS! de familias: zoom-punch +18 % en 4 cuadros + temblor → corte SECO en "menos"
// → P3 Lola sola con Tito, plano medio-corto frontal con push 10 %/s. Sin latigazos, sin negro, sin fundido.
const escalaDron = t => 1 + 0.4 * (1 - (1 - Math.min(1, t / 0.3)) ** 3) + 0.06 * Math.max(0, t - 0.3);
const tanF = f => Math.tan(f * PI / 360), fovDe = (f0, k) => 360 / PI * Math.atan(tanF(f0) / k);
/** punch de la fórmula: +18 % en 4 cuadros, se mantiene 6, vuelve a +8 % en 6 */
const punchF = (t, t0) => { const u = (t - t0) * 30; if (u < 0) return 1; if (u < 4) return 1 + 0.18 * (1 - (1 - u / 4) ** 3); if (u < 10) return 1.18; if (u < 16) return 1.18 - 0.10 * ((u - 10) / 6); return 1.08; };
const tiembla = (t, t0) => { const u = (t - t0) * 30; return u >= 0 && u < 6 ? 0.015 * Math.sin(u * 2.4) * (1 - u / 6) : 0; };
// P1 · aéreo (0 → verbo)
E.plano({ t: 0, set: C, cast: [lola, ...CAST_CUADRA, ...primos], ver: [tito.g, valijasCalle],
  on(t) { familiasCuadra(t, tC0); lolaEn(L0, 0.55, ANIM.idle(t), 'triste'); primos.forEach((c, i) => { const x = -6 + i * 1.6 + 0.9 * t * (i % 2 ? 1 : -1); put(c, x, 2.2 + (i % 3) * 1.2, i % 2 ? PI / 2 : -PI / 2, YA); c.setFace('risa'); c.pose({ ...ANIM.walk(t + i, 0.9), armR: [-0.3, 0, -0.2] }); }); },
  post(t) { titoHombro(t); },
  cam: (t) => ({ pos: [8.5 - 0.6 * t, 12.6 - 0.5 * t, 9.8 - 0.5 * t], look: [-2.0, 0.4, 0.4], fov: fovDe(48, escalaDron(t)), roll: 0 }) });
sfx(0.0, 'whoosh', 0.3);
// P2 · familias llegando y abrazándose en la casa amarilla (plano medio, roll ~5°, push 10 %/s) + HUSS! de familias con punch
{ const P0 = { x: 2.3, z: 0.4 };
  E.plano({ t: tVerbo, set: C, cast: [...CAST_CUADRA], ver: [valijasCalle, gC],
    on(t) { familiasCuadra(t, tC0); },
    post(t) { grande(gC, t, tC0, tMenos - 0.02, 0.1, 0.16, 0.1, -0.087); },
    cam: (t) => { const u = t - tVerbo, k = (1 + 0.10 * u) * punchF(t, tC0), sh = tiembla(t, tC0);
      return { pos: [P0.x - 0.9 + sh * 6, 1.2, P0.z + 3.3], look: [P0.x + 0.1 + sh * 6, 0.95, P0.z - 0.2], fov: fovDe(46, k), roll: 0.085 }; } });
  sfx(tC0, 'pop', 0.5); sfx(tC0, 'boom', 0.35); }
// P3 · "…menos yo.": corte SECO al empezar "menos" a Lola sola con Tito frente a su carpa (frontal, push 10 %/s)
E.plano({ t: tMenos, set: C, cast: [lola, ...CAST_CUADRA], ver: [tito.g, valijasCalle],
  on(t) { familiasCuadra(t, tC0); lolaEn(L0, YL0, { ...ANIM.idle(t), head: [0.04, 0, 0.06] }, 'triste'); },
  post(t) { titoHombro(t, { mira: [0, 0.3] }); },
  cam: (t) => { const u = t - tMenos, [A] = CAM0; return { pos: A.pos, look: A.look, fov: fovDe(A.fov, 1 + 0.10 * u) }; } });
// 1 · PROMESA (21-dic): "A las doce, cada familia dice huss junta." → las ventanas de enfrente, cada familia asomada; en "huss"
// hacen el gesto del coro (sin audio: el coro suena recién en la frase 10) · "¿Y yo con quién?" → corte a Lola sola con Tito, a cámara
const P1W = E.palabras(1), tJus1 = P1W[ES ? 6 : 5].start, tYo1 = P1W[ES ? 8 : 7].start - 0.05, tCada1 = P1W[ES ? 3 : 2].start - 0.05;
// "A las doce," → el reloj de la torre en 12:00 con campanada
E.plano({ t: F[1].start, set: C, cast: [],
  on() { torre.userData.hora(12, 0); },
  cam: cm([RELOJ.x + 0.5, RELOJ.y - 0.4, RELOJ.z + 3.0], [RELOJ.x, RELOJ.y, RELOJ.z], 38, 0.12) });
sfx(F[1].start + 0.05, 'clang', 0.4); sfx(F[1].start + 0.06, 'boom', 0.2);
// "cada familia dice huss junta." → las ventanas de enfrente, cerca; en "huss" todas hacen el gesto del coro a la vez
E.plano({ t: tCada1, set: C, cast: [...fam, ...nenes.slice(0, 4)], ver: [],
  on(t) { torre.userData.hora(12, 0); ventanas(t, tJus1); },
  cam: conPunch(cm([7.6 - 0.9, 2.3, 9.6 - 5.2], [7.6 - 0.5, 2.25, 9.6], 50, 0.07), [tJus1], 0.12) });   // FACH_C (se define más abajo)
sfx(tJus1, 'pop', 0.35);
E.plano({ t: tYo1, set: C, cast: [lola, ...CAST_CUADRA], ver: [tito.g, valijasCalle],
  on(t) { familiasCuadra(t); lolaEn(L0, 0.5, { ...ANIM.idle(t), head: [0.08, 0, 0.1] }, 'triste'); },
  post(t) { titoHombro(t, { mira: [0.1, 0.4] }); },
  cam: cara(L0, { d: 1.3, lado: -0.1, yaw: 0.5, acerca: 0.14, alto: 1.0, sube: 0.03 }) });
// 2 · "Yo la paso con Tito."  plano corto con el arbolito de una rama; Tito parpadea
const L2 = { x: -7.55, z: 0.05 };
E.plano({ t: F[2].start, set: C, cast: [lola], ver: [tito.g],
  on(t) { bolitasOn(0); lolaEn(L2, -0.45, { ...ANIM.idle(t), head: [0.1, -0.25, 0.05] }, 'feliz'); },
  post(t) { titoHombro(t, { mira: [0.2, 0.5 * sin(t * 2)] }); },
  cam: cm([-6.8, 1.0, 2.2], [-7.65, 0.75, 0.2], 40, 0.08) });
// 3 · TRÍO: cuelga una bolita por huss; se prende en el ataque (tres mini-planos)
const g3 = GH(3);
function trio(gs, base, cams, on, post, { amp = 0.03, sonido = 'thud', vol = 0.4 } = {}) {
  cams.forEach((cam, j) => E.plano({ ...base, t: gs[j] - 0.03, cam, golpes: [[gs[j], amp]], on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  gs.forEach(g => { sfx(g, sonido, vol); sfx(g + 0.02, 'pop', 0.3); });
}
const prep = (t, gs, a = 0.13) => gs.reduce((m, g) => (t > g - a && t < g ? Math.max(m, sin(PI / 2 * (t - (g - a)) / a)) : m), 0);
const imp = (t, gs, d = 0.14) => gs.reduce((m, g) => (t >= g && t < g + d ? Math.max(m, 1 - (t - g) / d) : m), 0);
const cual = (t, gs, a = 0.13) => { let j = -1; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
trio(g3, { set: C, cast: [lola], ver: [tito.g, ...gL] }, [
  cm([-7.0, 1.2, 1.95], [-7.7, 0.95, 0.25], 42, 0.05),
  cm([-7.5, 1.05, 1.6], [-7.75, 0.97, 0.25], 42, 0.04),
  cm([-7.0, 1.25, 2.2], [-7.7, 0.75, 0.3], 44, 0.06),
], (t, j) => { const n = t >= g3[2] ? 3 : t >= g3[1] ? 2 : t >= g3[0] ? 1 : 0; bolitasOn(n); const p = prep(t, g3, 0.16), m = imp(t, g3, 0.16);
  lolaEn(L2, -0.55, { ...ANIM.idle(t), armL: [-1.2 - 0.3 * p + 0.2 * m, 0, 0.1], head: [0.25, -0.1, 0], y: saltitoHuss(t, g3, { alto: 0.04 }).y }, 'grito'); },
(t, j) => { titoHombro(t, { mira: [0.2, 0.4], vuela: 0.5 * imp(t, g3, 0.2), aleteo: 10 }); globos(gL, t, j, g3, lola); });

// 4 · "Al panadero le llegaron catorce primos."  panadería repleta; HUSS de familia (más grande)
const PA = P.anchors, PZ0 = PA.lola.clone();
const SP_PRIMOS = Array.from({ length: 8 }, (_, i) => ({ x: PZ0.x - 1.3 + (i % 4) * 0.62 + (i > 3 ? 0.3 : 0), z: PZ0.z - 0.1 - (i > 3 ? 0.55 : 0), yaw: (i % 4 - 1.5) * -0.15 }));
const tC5 = NAV.coro.f5;
const primosEn = (t, hussT = -9, face = 'risa') => ubicar(primos, SP_PRIMOS, t, (tt, i) => tt > hussT - 0.05 && tt < hussT + 0.6 ? coroPose(tt, hussT, i) : { ...ANIM.dance(tt, i * 1.1), y: 0 }, i => (t > hussT - 0.02 && t < hussT + 0.5 ? 'grito' : face));
const panaEnP = (t, pose, face = 'sorprendida') => { put(pana, PZ0.x + 0.15, PZ0.z - 1.05, 0); pana.setFace(face); pana.pose(pose); };
E.plano({ t: F[4].start, set: P, cast: [pana, ...primos],
  on(t) { primosEn(t, tC5); panaEnP(t, { ...ANIM.idle(t), armR: [-0.6, 0, -0.5], armL: [-0.6, 0, 0.5] }); },
  cam: cm([PZ0.x + 0.2, 1.35, PZ0.z + 2.6], [PZ0.x, 0.85, PZ0.z - 0.6], 46, 0.08) });
E.plano({ t: tC5 - 0.1, set: P, cast: [pana, ...primos], ver: [gC],
  on(t) { primosEn(t, tC5); panaEnP(t, { ...ANIM.idle(t), armR: [-0.3, 0, -0.9], armL: [-0.3, 0, 0.9] }, 'sorprendida'); },
  post(t) { grande(gC, t, tC5, F[5].start, -0.05, 0.38, 0.1, 0.087); },
  cam: conPunch(cm([PZ0.x - 0.3, 1.05, PZ0.z + 1.7], [PZ0.x, 0.9, PZ0.z - 0.4], 48, 0.05), [tC5], 0.22) });
sfx(tC5, 'pop', 0.55); sfx(tC5 - 0.1, 'whoosh', 0.3);
// 5 · "Y la tía de siempre: '¿Y la novia?'"  la tía le pellizca el cachete; él se esconde detrás de una hogaza
const tNovia = W(5, ['y', 'la'], ['so', 'any']) ; const tNovia2 = ES ? E.palabras(5).filter(w => nrm(w.text) === 'y').slice(-1)[0]?.start - 0.05 || mitad(5, 0.55) : W(5, 'so', 'so');
const TIA_P = { x: PZ0.x - 0.35, z: PZ0.z - 0.55 };
E.plano({ t: F[5].start, set: P, cast: [tia, pana, ...primos.slice(4)], ver: [cartera],
  on(t, u) { primosEn(t); put(tia, TIA_P.x - 0.5 * (1 - EASE.out(lin(u, 0, 0.5))), TIA_P.z, 0.9); tia.setFace('feliz'); tia.pose({ ...ANIM.walk(t, 0.7 * (1 - lin(u, 0, 0.5))), armR: [-0.2, 0, -0.15] });
    put(pana, TIA_P.x + 0.55, TIA_P.z + 0.05, -1.3); pana.setFace('sorprendida'); pana.pose(ANIM.idle(t)); },
  post() { enMano(cartera, tia, 'L', { rx: 0 }); cartera.position.y -= 0.1; },
  cam: cm([TIA_P.x + 0.2, 1.15, TIA_P.z + 2.1], [TIA_P.x + 0.25, 0.95, TIA_P.z], 42, 0.08) });
E.plano({ t: tNovia2, set: P, cast: [tia, pana], ver: [cartera, gNovia],
  on(t, u) { put(tia, TIA_P.x, TIA_P.z, 0.9); habla(tia, t, 'feliz'); tia.pose({ ...ANIM.idle(t), armR: [-1.45, 0, -0.1 + 0.05 * sin(t * 18)], torso: [0.1, 0.2, 0], lean: 0.1 });
    put(pana, TIA_P.x + 0.55, TIA_P.z + 0.05, -1.3); pana.setFace('enojada'); pana.pose({ ...ANIM.idle(t), armR: [-1.6, 0, 0.35], armL: [-1.6, 0, -0.35], head: [0.15, 0.15 * sin(t * 20), 0] }); },
  post(t) { enMano(cartera, tia, 'L'); cartera.position.y -= 0.1; enMano(panMano, pana, 'R', { rx: -PI / 2, rz: 0 }); pana.headTop(_a); panMano.position.set(_a.x + 0.02, _a.y - 0.1, _a.z + 0.22); panMano.rotation.set(0, -1.3, 0); panMano.scale.setScalar(1.6);
    pop(gNovia, tia, t, tNovia2 + 0.05, Infinity, { sube: 0.06, lado: -0.05, s: 1 }); },
  cam: cm([TIA_P.x + 0.75, 1.15, TIA_P.z + 1.9], [TIA_P.x + 0.3, 0.95, TIA_P.z], 40, 0.06) });
sfx(tNovia2 + 0.05, 'pop', 0.3);

// 6 · "A la alcaldesa, la suegra. Por un mes."  la puerta de la casa amarilla; HUS— cortado al ver las valijas
const tC7 = NAV.coro.f7;
const valijasSuegra = G(); [0, 1, 2, 3, 4].forEach(i => { const v = valija(VCOL[(i + 3) % 7], 0.42 - i * 0.03, 0.3, 0.3); v.position.set(0, i * 0.31, 0); v.rotation.y = (i - 2) * 0.12; valijasSuegra.add(v); });
valijasSuegra.position.set(PUERTA.x - 0.75, 0, PUERTA.z + 1.0); E.prop(valijasSuegra, C.group);
const AL = { x: PUERTA.x, z: PUERTA.z + 0.05 }, SU = { x: PUERTA.x + 0.05, z: PUERTA.z + 0.9 };
E.plano({ t: F[6].start, set: C, cast: [alc, sueg], ver: [valijasSuegra],
  on(t, u) { put(alc, AL.x, AL.z, 0.1); alc.setFace(t < tC7 ? 'risa' : 'sorprendida'); alc.pose(t < tC7 ? { ...ANIM.idle(t), armL: [0, 0, 1.0], armR: [0, 0, -1.0] } : { ...ANIM.idle(t), armL: [-0.3, 0, 0.3], armR: [-0.3, 0, -0.3], head: [0.25, -0.3, 0] });
    put(sueg, SU.x - 0.35, SU.z, PI - 0.2); sueg.setFace('feliz'); sueg.pose({ ...ANIM.wave(t), head: [0, 0, 0] }); },
  cam: cm([AL.x + 1.5, 1.3, AL.z + 2.6], [AL.x - 0.1, 0.95, AL.z + 0.5], 46, 0.06) });
E.plano({ t: tC7 - 0.08, set: C, cast: [alc, sueg], ver: [valijasSuegra, gCut],
  on(t, u) { put(alc, AL.x, AL.z, 0.25); alc.setFace(t < tC7 + 0.12 ? 'grito' : 'sorprendida'); alc.pose(t < tC7 + 0.12 ? coroPose(t, tC7) : { ...ANIM.idle(t), armL: [-0.5, 0, 0.6], armR: [-0.5, 0, -0.6], head: [0.3, -0.4, 0], lean: -0.1 });
    put(sueg, SU.x - 0.35, SU.z, PI - 0.2); sueg.setFace('feliz'); sueg.pose(ANIM.idle(t)); },
  post(t) { grande(gCut, t, tC7, tC7 + 0.16, -0.1, 0.38, 0.1, -0.087); },
  cam: (t, u, kk) => { const e = EASE.out(lin(t, tC7 + 0.1, tC7 + 0.5)); return { pos: [lerp(AL.x + 0.15, SU.x + 1.2, e), lerp(1.2, 1.4, e), lerp(AL.z + 1.9, SU.z + 2.4, e)], look: [lerp(AL.x, SU.x + 0.4, e), lerp(1.05, 0.85, e), lerp(AL.z, SU.z, e)], fov: 42 * (1 - punch(t, tC7, 0.18)) }; } });
sfx(tC7, 'pop', 0.45); sfx(tC7 + 0.14, 'thud', 0.35);
// 7 · "Al cartero… perdí la cuenta."  en cada buzón duerme un pariente, con las piernas afuera
E.plano({ t: F[7].start, set: C, cast: [cart], ver: [gZ],
  on(t, u) { roncan(t); put(cart, 12.1, 1.0, -1.3); cart.setFace('aburrida'); cart.pose({ ...ANIM.idle(t), armR: [-0.4, 0, -0.3], head: [0.1, 0.4 * sin(t * 1.6), 0] }); },
  post(t) { gZ.position.set(9.1, 1.35 + 0.05 * sin(t * 3), 0.9); gZ.quaternion.copy(camera.quaternion); globoPop(gZ, t, F[7].start + 0.25); },
  cam: cm([12.6, 1.35, 3.3], [9.3, 0.85, 0.5], 42, 0.1) });
for (let n = 0; n < 2; n++) sfx(F[7].start + 0.3 + n * 0.6, 'puff', 0.15);
// 8 · "Y lo peor era a las doce."  zoom rápido al reloj de la torre: 11:00 + campana
E.plano({ t: F[8].start, set: C, cast: [],
  on() { torre.userData.hora(11, 0); },
  cam: (t, u, kk) => { const e = EASE.out(kk); return { pos: [RELOJ.x + 1.2 - 1.0 * e, RELOJ.y - 2.6 + 2.2 * e, RELOJ.z + 9 - 6.3 * e], look: [RELOJ.x, RELOJ.y - 0.2 * (1 - e), RELOJ.z], fov: 40 - 8 * e + 6 * punch(t, F[8].start + 0.35, 0.1) }; } });
sfx(F[8].start + 0.35, 'clang', 0.5); sfx(F[8].start + 0.36, 'boom', 0.25);
// 9 · "A las doce, cada familia dice huss junta."  flash-adelanto: las ventanas de enfrente se abren a la vez → HUSS coral
const tC10 = NAV.coro.f10;
const SP_VENT = []; for (let f = 0; f < 2; f++) for (let c = 0; c < 4; c++) { const w = FW(f, c); SP_VENT.push({ x: w.x - 0.18, z: w.z - 0.25, y: w.y, yaw: PI }, { x: w.x + 0.2, z: w.z - 0.2, y: w.y, yaw: PI }); }
const ventanas = (t, hussT = -9, lista = [...fam, ...nenes.slice(0, 4)]) => ubicar(lista, SP_VENT, t, (tt, i) => tt > hussT - 0.05 && tt < hussT + 0.7 ? coroPose(tt, hussT, i) : { ...ANIM.wave(tt, i), y: 0 }, i => (t > hussT - 0.02 && t < hussT + 0.5 ? 'grito' : 'risa'));
const FACH_C = { x: 7.6, z: 9.6 };
E.plano({ t: F[9].start, set: C, cast: [...fam, ...nenes.slice(0, 4)], ver: [],
  on(t) { torre.userData.hora(12, 0); ventanas(t, tC10); },
  cam: cm([FACH_C.x + 0.3, 2.1, FACH_C.z - 8.0], [FACH_C.x, 2.0, FACH_C.z], 44, 0.05) });
E.plano({ t: tC10 - 0.1, set: C, cast: [...fam, ...nenes.slice(0, 4)], ver: [gC],
  on(t) { ventanas(t, tC10); },
  post(t) { grande(gC, t, tC10, F[10].start, 0.05, 0.38, 0.1, 0.087); },
  cam: conPunch(cm([FACH_C.x - 0.6, 2.2, FACH_C.z - 4.6], [FACH_C.x - 0.6, 2.6, FACH_C.z], 42, 0.05), [tC10], 0.22) });
sfx(tC10, 'pop', 0.55); sfx(tC10 + 0.02, 'thud', 0.3);
// 11 · "Mi carpa no tiene ventana."  Lola rodea la carpa: lona lisa; mira la lona, mira a Tito
const LADO = { x: TC.x + 1.25, z: TC.z - 0.1 };
E.plano({ t: F[10].start, set: C, cast: [lola], ver: [tito.g],
  on(t, u, kk) { ventanaDib.userData.dibujar(0); const e = EASE.inOut(lin(kk, 0, 0.6)); lolaEn({ x: LADO.x + 0.15, z: lerp(TC.z + 1.2, LADO.z, e) }, lerp(PI, -PI / 2 - 0.3, e), { ...(kk < 0.6 ? ANIM.walk(t, 0.8) : ANIM.idle(t)), head: [0.1, kk > 0.7 ? 0.6 : 0, 0] }, kk > 0.7 ? 'aburrida' : 'neutral'); },
  post(t) { titoHombro(t, { mira: [0, -0.3] }); },
  cam: cm([TC.x + 2.9, 1.05, TC.z + 1.6], [TC.x + 0.6, 0.7, TC.z - 0.1], 42, 0.06) });
// 12 · "Le dibujé una."  con un marcador: cuadrado torcido, cruz, luz amarilla
E.plano({ t: F[11].start, set: C, cast: [lola], ver: [tito.g, marcador],
  on(t, u, kk) { ventanaDib.userData.dibujar(lin(u, 0.05, Math.max(0.5, (F[12].start - F[11].start) - 0.05)));
    const d = lin(u, 0.05, 0.7); lolaEn({ x: LADO.x + 0.12, z: LADO.z }, -PI / 2 - 0.15, { ...ANIM.idle(t), armR: [-1.75 + 0.18 * sin(t * 13), 0, 0.15 + 0.15 * cos(t * 11)], head: [0.05, 0, 0] }, 'picara'); },
  post(t) { titoHombro(t, { mira: [0.1, 0.5] }); enMano(marcador, lola, 'R'); },
  cam: cm([TC.x + 1.7, 1.0, TC.z + 1.35], [TC.x + 0.45, 0.68, TC.z + 0.05], 40, 0.06) });
sfx(F[11].start + 0.1, 'hiss', 0.15);
// 13 · "Puse dos platos. Uno para Tito."  mesita chiquita en la nieve
const tUno = W(12, 'uno', 'one');
const LM = { x: MS.x - 0.45, z: MS.z + 0.05 };
const titoMesa = (t, o = {}) => { tito.g.position.set(MS.x + 0.16, 0.45, MS.z + 0.02); tito.g.rotation.set(0, -0.6, 0); tito.anim(t, o); };
E.plano({ t: F[12].start, set: C, cast: [lola], ver: [mesita, tito.g],
  on(t) { ventanaDib.userData.dibujar(1); migas.forEach(m => { m.visible = true; }); platoLola.visible = true; lolaEn(LM, 1.2, { ...ANIM.idle(t), armL: [-0.9, 0, 0.1], head: [0.3, 0.2, 0] }, 'feliz'); },
  post(t) { titoMesa(t, { mira: [0.2, 0] }); },
  cam: cm([MS.x + 0.7, 0.95, MS.z + 1.9], [MS.x, 0.5, MS.z], 42, 0.07) });
E.plano({ t: tUno, set: C, cast: [lola], ver: [mesita, tito.g],
  on(t) { lolaEn(LM, 1.0, { ...ANIM.idle(t), armL: [-1.2, 0, -0.2], head: [0.2, 0.4, 0] }, 'feliz'); },
  post(t) { titoMesa(t, { mira: [0.3, 0.5] }); },
  cam: cm([MS.x + 0.25, 0.75, MS.z + 0.9], [MS.x + 0.12, 0.5, MS.z], 36, 0.05) });
// 14 · "Tito se comió lo del mío."  Tito picotea el plato de Lola; ella con el tenedor en el aire
E.plano({ t: F[13].start, set: C, cast: [lola], ver: [mesita, tito.g, tenedor],
  on(t, u) { migas.forEach(m => { m.visible = false; }); platoLola.visible = u < 0.6; lolaEn(LM, 1.15, { ...ANIM.idle(t), armR: [-1.35, 0, -0.1], head: [0.15, 0.2, 0] }, 'sorprendida'); },
  post(t) { tito.g.position.set(MS.x - 0.1, 0.45, MS.z); tito.g.rotation.set(0, -1.9, 0); tito.anim(t, { picotea: 1 }); enMano(tenedor, lola, 'R'); },
  cam: cm([MS.x - 0.1, 1.0, MS.z + 1.75], [MS.x - 0.2, 0.62, MS.z], 40, 0.07) });
for (let n = 0; n < 4; n++) sfx(F[13].start + 0.2 + n * 0.22, 'tap', 0.12);
// 15 · "Hasta la música se fue a cenar."  reloj 11:59 → la música se corta en "cenar"; 1 s de silencio: viento, nieve, ventanas lejos
const [mOff] = NAV.musica_off, [s0, s1] = NAV.silencio;
E.plano({ t: F[14].start, set: C, cast: [],
  on(t) { torre.userData.hora(11, 59); },
  cam: cm([RELOJ.x - 0.6, RELOJ.y - 0.3, RELOJ.z + 3.4], [RELOJ.x, RELOJ.y, RELOJ.z], 36, 0.12) });
E.plano({ t: mOff + 0.02, set: C, cast: [lola], ver: [mesita, tito.g, mesaL].slice(0, 2),
  on(t) { put(lola, MS.x - 0.45, MS.z + 0.05, 0.6); lola.setFace('triste'); lola.pose(ANIM.idle(t)); },
  post(t) { titoMesa(t, { mira: [0, 0] }); },
  cam: cm([-6.0, 2.4, 6.6], [-8.6, 1.0, 0.3], 46, 0.04) });
// 16 · "Quedamos tú, Tito y yo."  A CÁMARA; Tito se le acurruca en el cuello
E.plano({ t: F[15].start, set: C, cast: [lola], ver: [tito.g],
  on(t) { lolaEn(L0, 0.5, { ...ANIM.idle(t), head: [0.05, 0, 0.12] }, 'feliz'); },
  post(t) { titoHombro(t, { mira: [-0.1, 0.9] }); tito.g.position.y -= 0.02; },
  cam: cara(L0, { d: 1.3, lado: 0.05, yaw: 0.5, acerca: 0.12, alto: 1.0, sube: 0.03 }) });
// 17 · "Y ahí alguien tocó la carpa."  la lona se hunde tres veces (sin sonido); Lola se da vuelta
const t18 = F[16].start, dT = F[17].start - t18;
const toques = [0.35, 0.55, 0.75].map(q => t18 + q * dT);
E.plano({ t: t18, set: C, cast: [lola], ver: [tito.g],
  on(t, u, kk) { const b = toques.reduce((s, g) => Math.max(s, bell(t, g - 0.02, g + 0.16)), 0); bulto.material.opacity = 0.75 * b; bulto.scale.setScalar(0.6 + 0.8 * b);
    carpa.scale.set(ESC_C * (1 - 0.012 * b), ESC_C, ESC_C);
    const vuelta = sm(t, toques[1], toques[2] + 0.1); lolaEn({ x: LADO.x + 0.85, z: LADO.z + 0.7 }, 0.3 + 2.4 * vuelta, { ...ANIM.idle(t), head: [0, -0.4 * (1 - vuelta), 0] }, vuelta > 0.3 ? 'sorprendida' : 'feliz'); },
  post(t) { titoHombro(t, { mira: [0, 0.8] }); },
  cam: cm([TC.x + 2.85, 1.0, TC.z + 1.6], [TC.x + 0.7, 0.62, TC.z - 0.15], 40, 0.06) });
// 18 · ¡PIM pim pim!: tres golpes del farol de Mora contra el palo de la carpa (la música vuelve de golpe)
const g19 = GP(17), MO = { x: TC.x + 0.5, z: TC.z + 1.75 };
trio(g19, { set: C, cast: [mora, lola], ver: [farol, tito.g, ...gM] }, [
  cm([MO.x - 1.5, 1.0, MO.z + 1.0], [MO.x - 0.2, 0.85, MO.z - 0.3], 40, 0.05),
  cm([TC.x + 0.4, 0.95, TC.z + 2.9], [TC.x, 1.0, TC.z + 1.0], 34, 0.04),
  cara(MO, { d: 1.5, lado: 0.2, yaw: -1.4, acerca: 0.1, alto: 1.0 }),
], (t, j) => { carpa.scale.setScalar(ESC_C); bulto.material.opacity = 0; const m = imp(t, g19, 0.14), p = prep(t, g19, 0.12);
  put(mora, MO.x, MO.z, -2.55); mora.setFace('risa'); mora.pose({ ...ANIM.idle(t), armR: [-1.6 + 0.6 * p - 0.3 * m, 0, 0.5], head: [0.05, 0.2, 0], y: saltitoHuss(t, g19, { alto: 0.03 }).y });
  put(lola, LADO.x + 0.85, LADO.z + 0.7, 2.7); lola.setFace('sorprendida'); lola.pose(ANIM.idle(t)); },
(t, j) => { enMano(farol, mora, 'R', { rx: -PI }); farolLuz.scale.setScalar(1.0 + 0.6 * imp(t, g19, 0.2)); titoHombro(t, { mira: [0, 0.4] }); globos(gM, t, j, g19, mora, { s: 0.9 }); },
{ sonido: 'tap', vol: 0.5 });
// 19 · "Era Mora. Cruzó el puente nevado."  Mora con nieve hasta las rodillas; después, el puente con sus huellas
const tCruzo = W(18, 'cruzo', 'she');
const nieveRod = G(); nieveRod.add(rbox(0.7, 0.22, 0.55, 0xeef3ff, { y: 0.11, r: 0.1 })); nieveRod.position.set(MO.x, 0, MO.z); E.prop(nieveRod, C.group);
E.plano({ t: F[18].start, set: C, cast: [mora], ver: [farol, nieveRod],
  on(t) { put(mora, MO.x, MO.z, -0.2, -0.12); mora.setFace('risa'); mora.pose({ ...ANIM.wave(t), head: [0.03, 0, -0.08] }); },
  post() { enMano(farol, mora, 'L', { rx: -PI }); },
  cam: cara(MO, { d: 1.6, lado: -0.2, yaw: -0.2, acerca: 0.14, alto: 0.95 }) });
const huellas = G(); for (let i = 0; i < 16; i++) huellas.add(rbox(0.1, 0.012, 0.16, 0x9eaed8, { x: (i % 2 ? 0.12 : -0.12), y: 0.62 * Math.cos((((-4.2 + i * 0.5)) / 4.6) * PI / 2) + 0.14, z: -12.2 + i * 0.5, shadow: false })); E.prop(huellas, R.group);
E.plano({ t: tCruzo, set: R, cast: [mora], ver: [farol, huellas],
  on(t, u) { const z = -5.0 + 1.2 * u; put(mora, 0, z, PI, Math.max(0, 0.55 * Math.cos(((z + 8) / 4.6) * PI / 2)) + 0.08); mora.setFace('feliz'); mora.pose(ANIM.walk(t, 0.9)); },
  post(t) { enMano(farol, mora, 'R', { rx: -PI }); farolLuz.scale.setScalar(0.8); },
  cam: (t, u) => ({ pos: [1.6, 1.25, -2.0 + 1.2 * u], look: [0, 0.85, -6.0 + 1.2 * u], fov: 44 }) });
sfx(tCruzo + 0.1, 'step', 0.2); sfx(tCruzo + 0.5, 'step', 0.2);
// 20 · "En mi casa se durmieron a las diez."  flash del otro pueblo: la familia de Mora roncando con gorritos, reloj 10:00
E.plano({ t: F[19].start, set: M, cast: durm, ver: [salaMora, gZ],
  on(t) { durm.forEach((c, i) => { put(c, SM.x - 0.95 + i * 0.95, SM.z - 0.3, 0, SENT_Y + 0.69); c.setFace('ojos_cerrados'); c.pose(sentado(t, i, { head: [0.35 + 0.05 * sin(t * 2 + i), 0.3 * (i - 1), 0.25 * (i - 1)], torso: [-0.1, 0, 0], armL: [0.1, 0, 0.25], armR: [0.1, 0, -0.25] })); }); },
  post(t) { gZ.position.set(SM.x + 0.2, 1.5 + 0.04 * sin(t * 3), SM.z - 0.1); gZ.quaternion.copy(camera.quaternion); globoPop(gZ, t, F[19].start + 0.15); },
  cam: cm([SM.x + 0.3, 1.25, SM.z + 2.4], [SM.x, 0.8, SM.z - 0.4], 46, 0.08) });
for (let n = 0; n < 3; n++) sfx(F[19].start + 0.2 + n * 0.55, 'puff', 0.12);
// 21 · "Después, el panadero."  llega corriendo por la nieve con una hogaza
E.plano({ t: F[20].start, set: C, cast: [pana],
  on(t, u) { const x = -1.6 - 2.6 * Math.min(1, u / 1.2); put(pana, x, 1.6, -PI / 2, YA * 0); pana.setFace('sorprendida'); pana.pose({ ...ANIM.run(t, 1.1), armR: [-1.2, 0, -0.1] }); },
  post() { enMano(panMano, pana, 'R', { rx: -PI / 2 }); panMano.scale.setScalar(1); },
  cam: (t, u) => { const x = -1.6 - 2.6 * Math.min(1, u / 1.2); return { pos: [x - 1.6, 1.0, 3.6], look: [x - 0.2, 0.85, 1.6], fov: 44 }; } });
for (let n = 0; n < 4; n++) sfx(F[20].start + 0.1 + n * 0.25, 'step', 0.2);
// 22 · "No aguanto otro '¿y la novia?'"  detrás, en la puerta de la panadería, la tía lo busca con la mirada
const PPAN = { x: -0.88, z: -0.55 };
E.plano({ t: F[21].start, set: C, cast: [pana, tia], ver: [cartera, gNovia],
  on(t) { put(pana, -3.2, 1.55, 0.3); habla(pana, t, 'enojada'); pana.pose({ ...ANIM.talk(t), armR: [-1.2, 0, -0.1] });
    put(tia, PPAN.x, PPAN.z, -0.6 + 0.6 * sin(t * 1.4)); tia.setFace('picara'); tia.pose({ ...ANIM.idle(t), head: [0, 0.3 * sin(t * 2.2), 0] }); },
  post(t) { enMano(panMano, pana, 'R', { rx: -PI / 2 }); enMano(cartera, tia, 'L'); cartera.position.y -= 0.1; gNovia.visible = false; },
  cam: cm([-4.0, 1.15, 3.6], [-2.4, 1.0, 0.2], 42, 0.06) });
// 23 · "Después, la alcaldesa. Por la chimenea."  sale por la chimenea y se tira por el techo nevado; la suegra asoma
const tChim = W(22, 'por', 'down');
E.plano({ t: F[22].start, set: C, cast: [alc],
  on(t, u) { const e = EASE.out(lin(u, 0, 0.5)); put(alc, CHIM.x, CHIM.z, 0.6, CHIM.y - 1.05 + 0.75 * e); alc.setFace('picara'); alc.pose({ ...ANIM.idle(t), armL: [0, 0, 2.2 * e], armR: [0, 0, -2.2 * e] }); },
  cam: cm([CHIM.x + 3.0, CHIM.y - 0.6, CHIM.z + 6.5], [CHIM.x, CHIM.y - 0.2, CHIM.z], 36, 0.06) });
const ALERO = { x: 1.15, y: 5.15, z: -1.2 };
E.plano({ t: tChim, set: C, cast: [alc, sueg],
  on(t, u, kk) { const e = EASE.inOut(lin(kk, 0, 0.85)); put(alc, lerp(CHIM.x, ALERO.x, e), lerp(CHIM.z + 0.4, ALERO.z, e), -1.9, lerp(CHIM.y - 0.35, ALERO.y + 0.1, e)); alc.setFace('risa');
    alc.pose({ ...ANIM.idle(t), legL: [-1.4, 0, 0.1], legR: [-1.4, 0, -0.1], armL: [0, 0, 2.4], armR: [0, 0, -2.4], torso: [-0.4, 0, 0.3], y: -0.3 });
    put(sueg, 3.7, -1.25, 0, 3.15); sueg.setFace('enojada'); sueg.pose({ ...ANIM.idle(t), armR: [-1.3, 0, -0.1], head: [-0.2, -0.5, 0] }); },
  cam: cm([4.6, 4.3, 4.4], [2.1, 5.4, -2.4], 46, 0.05) });
sfx(tChim, 'whoosh', 0.4);
// 24 · "Y el cartero. Con todos."  en la bici… y detrás aparece el pueblo ENTERO
const tConTodos = W(23, 'con', 'with');
const bici = G(); PROPS.bici(bici, 0, 0, 0x3fa7d6, 0, 0); E.prop(bici, C.group);
const ciclista = (x, z, t) => { bici.position.set(x, YA, z); bici.rotation.set(0, PI / 2, 0); put(cart, x - 0.06, z, PI / 2, YA + 0.42); cart.setFace('risa');
  cart.pose({ ...ANIM.idle(t), armR: [-1.25, 0, -0.05], armL: [-1.25, 0, 0.05], legL: [-0.6 + 0.4 * sin(t * 8), 0, 0.05], legR: [-0.6 - 0.4 * sin(t * 8), 0, -0.05], snap: true }); };
const SP_PUEBLO = Array.from({ length: 22 }, (_, i) => ({ x: -9.5 - (i % 6) * 0.75 - Math.floor(i / 6) * 0.35, z: 1.8 + Math.floor(i / 6) * 0.75 + (i % 2) * 0.2, yaw: PI / 2 + (hs(i, 3) - 0.5) * 0.5, y: YA }));
const pueblo = [...fam, ...nenes, ...primos.slice(0, 4)];
const caminanPueblo = (t, dx = 0) => pueblo.forEach((c, i) => { const s = SP_PUEBLO[i]; put(c, s.x + dx, s.z, s.yaw, YA); c.setFace(i % 3 ? 'risa' : 'feliz'); c.pose({ ...ANIM.walk(t + i * 0.3, 0.8), ...(i % 4 === 0 ? { armR: [0, 0, -2.6] } : {}) }); });
E.plano({ t: F[23].start, set: C, cast: [cart], ver: [bici],
  on(t, u) { ciclista(-12.0 + 1.8 * u, 2.6, t); },
  cam: (t, u) => ({ pos: [-12.0 + 1.8 * u + 1.9, 1.0, 4.6], look: [-12.0 + 1.8 * u, 0.75, 2.6], fov: 44 }) });
E.plano({ t: tConTodos, set: C, cast: [cart, ...pueblo], ver: [bici],
  on(t, u) { const dx = 1.6 * u; ciclista(-8.4 + dx, 2.6, t); caminanPueblo(t, dx); },
  cam: (t, u) => ({ pos: [-5.4 + 1.2 * u, 1.9, 6.2], look: [-10.5 + 1.4 * u, 0.9, 2.4], fov: 46 * (1 - punch(t, tConTodos + 0.05, 0.08)) }) });
sfx(tConTodos + 0.05, 'whoosh', 0.4); for (let n = 0; n < 6; n++) sfx(tConTodos + 0.2 + n * 0.17, 'step', 0.18);
// 25 · "No entrábamos." cenital de la carpa con veinte alrededor; "Sacamos las mesas a la plaza."  vecinos cargando mesas
const tSac = W(24, 'sacamos', 'so');
const SP_RONDA = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * PI * 2; return { x: TC.x + cos(a) * 1.25, z: TC.z + sin(a) * 1.45, yaw: -a - PI / 2 + PI }; });
const ronda = [mora, pana, alc, tia, cart, ...fam.slice(0, 10), ...nenes.slice(0, 5)];
E.plano({ t: F[24].start, set: C, cast: [lola, ...ronda], ver: [tito.g],
  on(t) { ubicar(ronda, SP_RONDA, t, (tt, i) => ({ ...ANIM.idle(tt, i), lean: 0.12, head: [0.2, 0, 0] }), 'sorprendida'); lolaEn({ x: TC.x, z: TC.z + 1.05 }, 0, ANIM.idle(t), 'risa'); },
  post(t) { titoHombro(t); },
  cam: (t, u) => ({ pos: [TC.x + 0.2, 6.2 - 0.4 * u, TC.z + 1.6], look: [TC.x, 0, TC.z + 0.1], fov: 46 }) });
const mesaChica = () => { const g = G(); g.add(rbox(1.2, 0.05, 0.6, 0xc81e3a, { y: 0.72 })); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(rbox(0.05, 0.7, 0.05, 0x6b4f3a, { x: sx * 0.52, y: 0.35, z: sz * 0.24 })); return g; };
const mesasC = [mesaChica(), mesaChica()]; mesasC.forEach(m => E.prop(m, C.group));
E.plano({ t: tSac, set: C, cast: [pana, cart, fam[0], fam[1]], ver: mesasC,
  on(t, u) { [[pana, fam[0]], [cart, fam[1]]].forEach(([a, b], j) => { const x = -3.5 + 1.3 * u - j * 2.4, z = 1.75 + j * 0.9; mesasC[j].position.set(x, YA + 0.55, z); mesasC[j].rotation.set(0, 0, 0);
    put(a, x - 0.75, z, PI / 2, YA); put(b, x + 0.75, z, PI / 2, YA); for (const c of [a, b]) { c.setFace('risa'); c.pose({ ...ANIM.walk(t + j, 0.5), armL: [-1.4, 0, 0.1], armR: [-1.4, 0, -0.1] }); } }); },
  cam: (t, u) => ({ pos: [-2.4 + 1.3 * u, 1.3, 5.6], look: [-4.6 + 1.3 * u, 0.85, 2.0], fov: 46 }) });
// 26 · "Una mesa. De mi carpa a la panadería."  travelling por la mesa larga; Tito en su sillita
const SP_MESA = []; for (let x = MX0 + 0.35; x <= MX1 - 0.2; x += 0.62) for (const s of [-1, 1]) SP_MESA.push({ x, z: MZ + s * 0.62, yaw: s > 0 ? PI : 0, y: YA + SENT_Y + 0.6 });
const mesaGente = [mora, pana, alc, tia, cart, sueg, ...fam, ...nenes.slice(0, 4)];
const LOLA_M = 3;                                           // Lola: lugar 3 de la mesa (del lado de la cámara)
const sentadosMesa = (t, extra = (tt, i) => ({}), face = 'risa') => ubicar(mesaGente, SP_MESA.filter((_, i) => i !== LOLA_M && i !== 0), t, (tt, i) => ({ ...sentado(tt, i), ...ANIM.talk(tt, i * 1.3), legL: [-1.45, 0, 0.06], legR: [-1.45, 0, -0.06], ...extra(tt, i) }), face);
const titoSilla = t => { const s = SP_MESA[0]; tito.g.position.set(s.x, YA + 0.47, s.z); tito.g.rotation.set(0, PI, 0); tito.anim(t, { mira: [0.1, 0.3 * sin(t)] }); };
E.plano({ t: F[25].start, set: C, cast: [lola, ...mesaGente], ver: [mesaL, tito.g],
  on(t) { arbolLuces(0); sentadosMesa(t); const s = SP_MESA[LOLA_M]; put(lola, s.x, s.z, s.yaw, YA + SENT_Y + 0.6); lola.setFace('risa'); lola.pose(sentado(t)); },
  post(t) { titoSilla(t); },
  cam: (t, u, kk) => ({ pos: [lerp(MX0 - 0.4, MX1 - 1.6, kk), 2.3, MZ + 2.6], look: [lerp(MX0 + 1.0, MX1 + 0.2, kk), 0.6, MZ], fov: 44 }) });
// 27 · "La tía me miró: '¿Y el novio?'"  ahora le pellizca el cachete a Lola
const tNovio = ES ? (E.palabras(26).filter(w => nrm(w.text) === 'y').slice(-1)[0]?.start ?? mitad(26, 0.6)) - 0.05 : W(26, 'so', 'so');
const LS = SP_MESA[LOLA_M];
const tiaJunto = (t, pellizca) => { put(tia, LS.x + 0.45, LS.z + 0.25, PI + 0.9, YA); tia.setFace(pellizca ? 'picara' : 'feliz'); tia.pose({ ...ANIM.idle(t), armR: pellizca ? [-1.4, 0, 0.25 + 0.05 * sin(t * 18)] : [-0.2, 0, -0.2], lean: 0.12 }); };
E.plano({ t: F[26].start, set: C, cast: [lola, tia], ver: [mesaL],
  on(t) { const s = LS; put(lola, s.x, s.z, s.yaw, YA + SENT_Y + 0.6); lola.setFace('feliz'); lola.pose({ ...sentado(t), head: [0, -0.5, 0] }); tiaJunto(t, false); },
  cam: cm([LS.x - 0.6, 1.25, LS.z - 1.55], [LS.x, 0.75, LS.z], 42, 0.07) });
E.plano({ t: tNovio, set: C, cast: [lola, tia], ver: [mesaL, gNovio],
  on(t) { put(lola, LS.x, LS.z, LS.yaw, YA + SENT_Y + 0.6); lola.setFace('sorprendida'); lola.pose({ ...sentado(t), head: [0, -0.35, -0.2] }); tiaJunto(t, true); },
  post(t) { pop(gNovio, tia, t, tNovio + 0.05, Infinity, { sube: 0.06, s: 1 }); },
  cam: cm([LS.x - 0.2, 1.15, LS.z - 1.3], [LS.x + 0.1, 0.8, LS.z], 38, 0.05) });
sfx(tNovio + 0.05, 'pop', 0.3);
// 28 · "Ahí supe que era de la familia."  Lola sonríe con el cachete rojo; la tía le sirve pan dulce
const cachete = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), new THREE.MeshBasicMaterial({ color: 0xff5a7a, transparent: true, opacity: 0.8 })); lola.parts.head.add(cachete);
cachete.position.set(-lola.dims.hW * 0.32, lola.dims.hH * 0.38, lola.dims.hD * 0.52 + 0.004); cachete.visible = false;
E.plano({ t: F[27].start, set: C, cast: [lola, tia, mora, pana], ver: [mesaL],
  entrar() { cachete.visible = true; },
  on(t) { put(lola, LS.x, LS.z, LS.yaw, YA + SENT_Y + 0.6); lola.setFace('risa'); lola.pose({ ...sentado(t), head: [0.05, -0.15, 0.08] }); tiaJunto(t, false);
    const a = SP_MESA[LOLA_M - 2], b = SP_MESA[LOLA_M + 2]; put(mora, a.x, a.z, a.yaw, a.y); mora.setFace('risa'); mora.pose(sentado(t, 1)); put(pana, b.x, b.z, b.yaw, b.y); pana.setFace('feliz'); pana.pose(sentado(t, 2)); },
  post(t) { enMano(panDulce, tia, 'R', { rx: -PI / 2 }); },
  cam: cm([LS.x + 0.15, 1.1, LS.z - 1.2], [LS.x, 0.78, LS.z], 36, 0.05) });
// 29 · "A las doce, el pueblo entero lo dijo."  reloj 12:00; todos de pie, vasos en alto
const tEntero = W(28, 'el', 'the');
E.plano({ t: F[28].start, set: C, cast: [],
  on() { torre.userData.hora(12, 0); },
  cam: cm([RELOJ.x + 0.5, RELOJ.y - 0.4, RELOJ.z + 3.0], [RELOJ.x, RELOJ.y, RELOJ.z], 36, 0.14) });
sfx(F[28].start + 0.1, 'clang', 0.5); sfx(F[28].start + 0.12, 'boom', 0.2);
const SP_PIE = SP_MESA.map(s => ({ ...s, y: YA, z: s.z + (s.z > MZ ? 0.2 : -0.2) }));
const dePie = (t, lista = mesaGente) => ubicar(lista, SP_PIE.filter((_, i) => i !== LOLA_M && i !== 0), t, (tt, i) => ({ ...ANIM.idle(tt, i), armR: [-2.5, 0, -0.2] }), 'risa');
E.plano({ t: tEntero, set: C, cast: [lola, ...mesaGente], ver: [mesaL, tito.g],
  entrar() { cachete.visible = false; },
  on(t) { dePie(t); const s = SP_PIE[LOLA_M]; put(lola, s.x, s.z, s.yaw, YA); lola.setFace('risa'); lola.pose({ ...ANIM.idle(t), armR: [-2.5, 0, -0.2] }); },
  post(t) { titoSilla(t); [lola, ...mesaGente].forEach(c => vasoEn(c, 'R')); },
  cam: cm([MX0 - 2.4, 3.0, MZ + 0.4], [MX0 + 3.2, 0.9, MZ], 46, 0.06) });
if (F[29].start - tEntero > 1.6) E.plano({ t: (tEntero + F[29].start) / 2, set: C, cast: [lola, ...mesaGente], ver: [mesaL, tito.g],
  on(t) { dePie(t); const s = SP_PIE[LOLA_M]; put(lola, s.x, s.z, s.yaw, YA); lola.setFace('risa'); lola.pose({ ...ANIM.idle(t), armR: [-2.5, 0, -0.2] }); },
  post(t) { titoSilla(t); [lola, ...mesaGente].forEach(c => vasoEn(c, 'R')); },
  cam: cm([-3.0, 3.3, MZ - 3.2], [-3.0, 0.9, MZ], 46, 0.06) });
// 30 · "Por mi ventana. La dibujada."  todos apretados frente a la carpa, "asomados" a la ventana dibujada; Mora y el panadero adelante
const VD = { x: TC.x + 0.55, z: TC.z + 0.12 };
const SP_ASOM = [{ x: VD.x + 0.35, z: VD.z + 0.35, yaw: 2.0 }, { x: VD.x + 0.45, z: VD.z - 0.25, yaw: 1.2 }, ...Array.from({ length: 10 }, (_, i) => ({ x: VD.x + 0.9 + (i % 5) * 0.32, z: VD.z - 0.75 + Math.floor(i / 5) * 0.62 + (i % 5) * 0.12, yaw: PI / 2 + 0.4 - (i % 5) * 0.15 }))];
const asomados = [mora, pana, alc, tia, cart, ...fam.slice(0, 7)];
E.plano({ t: F[29].start, set: C, cast: [lola, ...asomados], ver: [tito.g],
  on(t) { ventanaDib.userData.dibujar(1); ubicar(asomados, SP_ASOM, t, (tt, i) => ({ ...ANIM.idle(tt, i), lean: 0.18, head: [0.15, 0, 0.05 * sin(tt * 2 + i)] }), i => i < 2 ? 'risa' : 'feliz');
    lolaEn({ x: VD.x + 0.5, z: VD.z + 1.0 }, -2.4 + PI, ANIM.idle(t), 'risa'); },
  post(t) { titoHombro(t); },
  cam: cm([TC.x + 2.3, 2.2, TC.z + 2.7], [TC.x + 0.6, 0.65, TC.z + 0.05], 44, 0.07) });
// 31 · TRÍO (brindis de las doce): tres chinchines de TODA la mesa; con cada uno se prende un tramo del árbol (abajo, medio, estrella)
const g32 = GH(30);
const brindis = (t) => { const m = imp(t, g32, 0.12), p = prep(t, g32, 0.14); return (tt, i) => ({ ...ANIM.idle(tt, i), armR: [-2.0 + 0.5 * p - 0.3 * m, 0, -0.1 - 0.25 * m] }); };
trio(g32, { set: C, cast: [lola, ...mesaGente], ver: [mesaL, tito.g, ...gL] }, [
  cm([2.0, 1.3, -0.2], [TR.x, 2.25, TR.z], 60, 0.04),
  cm([MX1 + 1.7, 2.3, MZ + 0.2], [MX0 + 3.5, 0.9, MZ], 46, 0.04),
  cara(SP_PIE[LOLA_M], { d: 1.45, lado: 0.2, yaw: PI, acerca: 0.1, alto: 1.0 + YA, y0: 0 }),
], (t, j) => { const n = t >= g32[2] ? 3 : t >= g32[1] ? 2 : t >= g32[0] ? 1 : 0; arbolLuces(n, t);
  ubicar(mesaGente, SP_PIE.filter((_, i) => i !== LOLA_M && i !== 0), t, brindis(t), 'risa'); const s = SP_PIE[LOLA_M]; put(lola, s.x, s.z, s.yaw, YA); lola.setFace('grito'); lola.pose(brindis(t)(t, 0)); },
(t, j) => { titoSilla(t); [lola, ...mesaGente].forEach(c => vasoEn(c, 'R')); globos(gL, t, j, g32, lola); },
{ sonido: 'tap', vol: 0.55 });
g32.forEach(g => sfx(g + 0.01, 'clang', 0.3));
// 32 · "Yo también." (21-dic: recortada)  Lola en el encuadre del cuadro 0, con la familia del pueblo detrás
const tTamb = F[31].start;
const fondoFamilia = (t) => { ubicar(mesaGente.slice(0, 14), Array.from({ length: 14 }, (_, i) => ({ x: L0.x - 1.1 - (i % 7) * 0.55, z: 1.55 + Math.floor(i / 7) * 0.6 + (i % 2) * 0.15, y: YA, yaw: 0.9 + (hs(i, 7) - 0.5) * 0.5 })), t, (tt, i) => i % 3 === 0 ? ANIM.wave(tt, i) : ANIM.talk(tt, i), 'risa'); };
E.plano({ t: tTamb, set: C, cast: [lola, ...mesaGente.slice(0, 14)], ver: [tito.g, mesaL],
  on(t, u) { arbolLuces(3, t); fondoFamilia(t); lolaEn(L0, YL0, { ...ANIM.idle(t), head: [0.04, 0.1, 0.04] }, 'risa'); },
  post(t) { titoHombro(t, { mira: [0.1, 0.6] }); },
  cam: CAM0 });
// 33 · "¿Y tú? ¿Alguna vez la pasaste solo?"  Lola al lente, sin vecinos en el medio
E.plano({ t: F[32].start, set: C, cast: [lola, ...mesaGente.slice(0, 14)], ver: [tito.g, mesaL],
  on(t) { arbolLuces(3, t); fondoFamilia(t); lolaEn(L0, 0.5, { ...ANIM.idle(t), head: [0.06, 0, 0.1] }, 'feliz'); },
  post(t) { titoHombro(t, { mira: [0, 0.4] }); },
  cam: cara(L0, { d: 1.35, lado: 0.0, yaw: 0.5, acerca: 0.1, alto: 1.0, sube: 0.03 }) });
// 34 · (Tito) huss.  Tito abre el pico; Lola lo mira sorprendida; mismo encuadre del cuadro 0 → empalma con el principio
const tT = NAV.tito;
E.plano({ t: F[33].start, set: C, cast: [lola, ...mesaGente.slice(0, 14)], ver: [tito.g, mesaL, gTito],
  on(t) { arbolLuces(3, t); fondoFamilia(t); const v = sm(t, tT - 0.05, tT + 0.2); lolaEn(L0, YL0, { ...ANIM.idle(t), head: [0.05, 0.6 * v, 0.05] }, v > 0.3 ? 'sorprendida' : 'feliz'); },
  post(t) { titoHombro(t, { mira: [-0.25 * bell(t, tT - 0.05, tT + 0.3), 0.5] }); tito.hd.rotation.x -= 0.35 * bell(t, tT - 0.03, tT + 0.25); pop(gTito, tito.g, t, tT, tT + 0.55, { punto: tito.g.position.clone().add(new THREE.Vector3(0, 0.3, 0)), s: 1 }); },
  cam: CAM0 });

// ---- ningún plano de más de 2,4 s: los largos se parten en dos con otro encuadre (misma acción, mismo tiempo) ----
{ const LIM = 2.4, PL = E.planos; PL.sort((a, b) => a.t - b.t);
  const dur = i => (i + 1 < PL.length ? PL[i + 1].t : DUR) - PL[i].t;
  const nuevos = [];
  PL.forEach((p, i) => { const D = dur(i); if (i === PL.length - 1 || D <= LIM || p.noPartir) return;
    const tm = p.t + D * 0.5, t0 = p.t;
    const base = (t) => { const u = t - t0, kk = clamp(u / D, 0, 1); if (typeof p.cam === 'function') return p.cam(t, u, kk, D);
      const [a, b] = p.cam; const e = kk; return { pos: a.pos.map((v, j) => lerp(v, b.pos[j], e)), look: a.look.map((v, j) => lerp(v, b.look[j], e)), fov: lerp(a.fov ?? 38, b.fov ?? a.fov ?? 38, e) }; };
    nuevos.push({ ...p, t: tm, zoom: 1, entrar: undefined,
      on: p.on ? (t) => p.on(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      post: p.post ? (t) => p.post(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      cam: (t) => { const c = base(t); const L = c.look, d = c.pos.map((v, j) => v - L[j]);
        const ang = 0.38, ca = cos(ang), sa = sin(ang), dx = d[0] * ca + d[2] * sa, dz = -d[0] * sa + d[2] * ca, ac = 0.82 + 0.04 * clamp((t - tm) / 1.2, 0, 1);
        return { pos: [L[0] + dx * ac, L[1] + d[1] * ac + 0.02, L[2] + dz * ac], look: [L[0], L[1] + 0.03, L[2]], fov: c.fov ?? 38, roll: c.roll || 0 }; } }); });
  nuevos.forEach(n => E.planos.push(n)); }
// objetos que dependen del plano: se apagan al entrar a cada plano y cada plano prende lo suyo
E.planos.forEach(p => { const e0 = p.entrar; p.entrar = () => { sinObjs(); gC.visible = gCut.visible = false; panMano.scale.setScalar(1); if (e0) e0(); }; });

E.iniciar();
