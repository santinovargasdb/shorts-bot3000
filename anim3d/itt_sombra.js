// inthistown — itt_sombra (14-dic, CORTO 55-62 s, parte 24; guion v2 APROBADO por el usuario):
// "En este pueblo todos tienen sombra… menos yo." (ES y EN). Las sombras del pueblo hacen de todo (siluetas planas animadas, separadas
// del dueño); Lola no tiene: la busca (cama, panadería, carteles "SE BUSCA SOMBRA"), Tito le presta la suya (chica) y una noche de luna
// [21-dic, corrección: promesa "Y hoy la voy a encontrar" en la 3; pistas encadenadas: la sombra del panadero señala la panadería,
// ahí la del cartero señala la luna (10-11); la figura queda en 13 y 18.]
// enorme la encuentra en un paredón: salta con ella… casi (en la 22 salta una fracción TARDE). Cierre feliz en la plaza: un arbusto del
// fondo se mueve apenas. LA FIGURA (crearFigura de lib/itt.js, aprobada) nunca se nombra: siempre quieta, al fondo de 11, 13 y 18, cada
// vez más cerca y nunca en el centro; la 21 es SU punto de vista (desde los arbustos). Los glitches (cara de la figura sobre negro) van
// en post (run.py): ~1 s en la frase 1 y 1-2 cuadros en la 8. Lola NO proyecta sombra hasta la 19 (castShadow apagado solo en ella).
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { plaza, cuadra, panaderia, despacho, casaLola, clima, prepararRender, CIELO } from '/lib/pueblo.js';
import { gradientTex, canvasTex } from '/lib/kit.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, globo, sobre, globoPop, paloma, masa, celular,
  golpesHuss, inicioTrioHuss, saltitoHuss, puebloDenso, crearFigura } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { pan: 'PANADERÍA', alc: 'ALCALDESA', busca: ['SE BUSCA', 'SOMBRA'], letra: ['Como yo,', 'pero oscura.'], zzz: 'Z Z Z' },
             en: { pan: 'BAKERY', alc: 'MAYOR', busca: ['MISSING', 'SHADOW'], letra: ['Like me,', 'but dark.'], zzz: 'Z Z Z' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1;
const DUR = k.timing.duration;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const trioT0 = i => HUSS && HUSS[String(i)] ? inicioTrioHuss(HUSS[String(i)]) : F[i].start + 0.25;
const GH = i => golpesHuss(trioT0(i));
const sin = Math.sin, cos = Math.cos;
const G = () => new THREE.Group();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); };
const hs = (i, q) => { const s = sin(i * 127.1 + q * 311.7) * 43758.5453; return s - Math.floor(s); };
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const W = (i, es, en) => E.palabra(i, ...(ES ? [es] : [en]).flat()) - 0.05;
const mitad = (i, q = 0.5) => F[i].start + q * (F[i].end - F[i].start);
const WE = (i, es, en, n = 0) => { const ws = E.palabras(i).filter(w => nrm(w.text) === (ES ? es : en)); const w = n < 0 ? ws[ws.length + n] : ws[n]; return (w ? w.start : mitad(i)) - 0.05; };
const cm = (pos, look, fov = 40, kk = 0.07) => [{ pos, look, fov }, { pos: pos.map((v, j) => v + (look[j] - v) * kk), look: look.map((v, j) => v + (j === 1 ? 0.004 : 0)), fov }];
const tanF = f => Math.tan(f * PI / 360), fovDe = (f0, kz) => 360 / PI * Math.atan(tanF(f0) / kz);
/** cámara que empuja con fov (push %/s) sin moverse; roll fijo */
const push = (pos, look, fov, t0, rate = 0.1, roll = 0) => (t) => ({ pos, look, fov: fovDe(fov, 1 + rate * Math.max(0, t - t0)), roll });
function cara(p, { d = 1.7, lado = 0.25, alto = 1.0, fov = 40, acerca = 0.16, yaw = 0, sube = 0 } = {}) {
  d = Math.max(d, 1.0); const hh = d * Math.tan(fov * PI / 360), mira = 0.98 - 0.42 * hh + sube;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, alto, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, mira, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, mira + 0.004, p.z], fov }];
}
/** dónde va LA FIGURA al fondo de un plano: a `dist` m de la cámara, corrida `sx` (fracción del medio ancho) del centro, en el piso */
function alFondo(cam, dist, sx, fov) { const a = cam[0], c = V(...a.pos), l = V(...a.look), f = l.clone().sub(c); f.y = 0; f.normalize();
  const half = Math.atan(Math.tan(fov * PI / 360) * 9 / 16), ang = -sx * half, d = f.clone().applyAxisAngle(V(0, 1, 0), ang);
  return c.clone().addScaledVector(d, dist).setY(0); }

// ------------------------------------------------ sol bajo (sombras largas) ------------------------------------------------
const conSol = (s, dir, R = 16) => { const L = s.lights; s.dir = V(...dir).normalize();
  Object.assign(L.sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 0.5, far: 90 }); L.sun.shadow.camera.updateProjectionMatrix();
  s.follow = p => { L.sun.target.position.set(p.x, 0, p.z); L.sun.position.set(p.x + s.dir.x * 40, s.dir.y * 40, p.z + s.dir.z * 40); L.sun.target.updateMatrixWorld(); L.sun.updateMatrixWorld(); };
  return s; };
const SOL_TARDE = [-0.62, 0.3, -0.72];               // sol bajo atrás a la izquierda: las sombras vienen hacia cámara y a la derecha
const SOMBRA_DIR = (() => { const d = V(-SOL_TARDE[0], 0, -SOL_TARDE[2]).normalize(); return d; })();
const LARGO = 0.3 > 0 ? Math.hypot(SOL_TARDE[0], SOL_TARDE[2]) / SOL_TARDE[1] : 1;   // largo de la sombra / alto (≈3,1)
const atardecer = s => { s.cl = clima(s, { cielo: [[0, '#3c2c66'], [0.5, '#d9755e'], [1, '#ffcf8f']], niebla: 0xe39a78, cerca: 25, lejos: 95, tinte: [1.0, 0.8, 0.66], sol: 1.25, amb: 0.7, nube: 0xf3a98a });
  s.cl.mix(1); s.lights.sun.color.set(0xffa25a); return conSol(s, SOL_TARDE); };

// ------------------------------------------------ escenarios ------------------------------------------------
// aéreo: pueblo denso al atardecer con sombras largas
const AER = (() => {
  const g = G(); scene.add(g);
  const pd = puebloDenso(7, { gente: 130, puestos: 8, seed: 5, libre: 0.6 }); g.add(pd);
  pd.traverse(o => { if (o.isMesh || o.isInstancedMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(80, 48), toy(0x7aa64a)); suelo.rotation.x = -PI / 2; suelo.position.y = -0.02; suelo.receiveShadow = true; g.add(suelo);
  for (let i = 0; i < 46; i++) { const a = i / 46 * PI * 2 + hs(i, 1) * 0.1, r = 7.6 + hs(i, 2) * 3.2, h = 0.5 + hs(i, 3) * 0.5;
    const tr = rbox(0.42 + 0.3 * hs(i, 4), h, 0.42 + 0.3 * hs(i, 5), [0x3f8f3a, 0x4fa04a, 0x2f7f3f][i % 3], { r: 0.12 }); tr.position.set(cos(a) * r, h / 2, sin(a) * r); g.add(tr); }
  const hemi = new THREE.HemisphereLight(0xffd8c0, 0x6a4f7a, 1.25), sun = new THREE.DirectionalLight(0xffa25a, 2.4); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; g.add(hemi, sun, sun.target);
  const cielo = gradientTex([[0, '#3c2c66'], [0.5, '#d9755e'], [1, '#ffcf8f']]), niebla = new THREE.Fog(0xe39a78, 22, 60);
  const s = { group: g, anchors: {}, lights: { hemi, sun }, update: t => pd.update(t), follow: () => {}, activar: () => { scene.background = cielo; scene.fog = niebla; }, pd };
  return conSol(s, SOL_TARDE, 9);
})();
E.set(AER);
const PZ = E.set(atardecer(plaza(scene, { seed: 2 })));
const CU = E.set(atardecer(cuadra(scene, { cartel: TX.pan })));
const PN = E.set(panaderia(scene, { cartel: TX.pan }));
const DS = E.set(despacho(scene, { cartel: TX.alc }));
const CL = E.set(casaLola(scene, {}));
const PZN = E.set(plaza(scene, { noche: true, seed: 2 }));
// mediodía (frase 8): misma plaza sin el atardecer y con el sol arriba
const mediodia = on => { if (on) { PZ.cl.mix(0); PZ.dir.set(0.12, 1, 0.18).normalize(); PZ.lights.sun.color.set(0xfff0d2); } else { PZ.cl.mix(1); PZ.dir.set(...SOL_TARDE).normalize(); PZ.lights.sun.color.set(0xffa25a); } };

// ---- noche: luna enorme, paredón, arbustos ----
const LUNA = new THREE.Mesh(new THREE.SphereGeometry(11, 40, 28), new THREE.MeshBasicMaterial({ color: 0xfff4d6, fog: false })); LUNA.position.set(-12, 20, -75); PZN.group.add(LUNA);
{ const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,244,214,.5)'); gr.addColorStop(0.4, 'rgba(255,244,214,.12)'); gr.addColorStop(1, 'rgba(255,244,214,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const hl = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); hl.scale.setScalar(70); hl.position.copy(LUNA.position); PZN.group.add(hl);
  for (const m of [0, 1, 2]) { const cr = new THREE.Mesh(new THREE.CircleGeometry([2.2, 1.4, 1.0][m], 20), new THREE.MeshBasicMaterial({ color: 0xeadfbf, fog: false })); cr.position.set(LUNA.position.x + [-3, 4, 1][m], LUNA.position.y + [2, -3, 5][m], LUNA.position.z + 11.2); PZN.group.add(cr); } }
conSol(PZN, [0.3, 0.55, 0.78], 12); PZN.lights.sun.intensity *= 1.15; PZN.lights.sun.color.set(0xcfd8ff);
const PAR = { x: -4.0, z: -10.0, w: 4.6, h: 2.3 };                      // paredón (cara en z = PAR.z + 0.16)
{ const p = rbox(PAR.w, PAR.h, 0.3, 0xcfc6dc, { r: 0.03 }); p.position.set(PAR.x, PAR.h / 2, PAR.z); PZN.group.add(p);
  const tope = rbox(PAR.w + 0.12, 0.1, 0.4, 0xb2a8c4, { r: 0.02 }); tope.position.set(PAR.x, PAR.h + 0.04, PAR.z); PZN.group.add(tope);
  for (let i = 0; i < 9; i++) { const l = rbox(0.5 + 0.4 * hs(i, 7), 0.04, 0.02, 0xbcb2cb, { shadow: false }); l.position.set(PAR.x - 2 + hs(i, 8) * 4, 0.3 + hs(i, 9) * 1.8, PAR.z + 0.155); PZN.group.add(l); } }
const PAR_Z = PAR.z + 0.165;
const verdes = [0x1d3b3c, 0x234640, 0x1a3338, 0x284d45];
const mata = (padre, x, z, h, w, c, i) => { const b = rbox(w, h, w * 0.9, c, { r: 0.12 }); b.position.set(x, h / 2, z); b.rotation.y = hs(i, 3) * 2; padre.add(b);
  const t = rbox(w * 0.7, w * 0.5, w * 0.7, verdes[(verdes.indexOf(c) + 1) % 4], { r: 0.1 }); t.position.set(x + (hs(i, 4) - 0.5) * 0.3, h + w * 0.12, z); t.rotation.y = hs(i, 5) * 2; padre.add(t); return b; };
const ARB_N = G(); PZN.group.add(ARB_N);
for (let i = 0; i < 16; i++) mata(ARB_N, 0.8 + hs(i, 1) * 4.4, -11.0 - hs(i, 2) * 1.4, 1.5 + hs(i, 6) * 0.7, 0.6 + hs(i, 7) * 0.5, verdes[i % 4], i);
for (let i = 0; i < 12; i++) mata(ARB_N, -7.4 + hs(i, 11) * 1.6, -11.2 + hs(i, 12) * 2.4, 1.3 + hs(i, 13) * 0.6, 0.6 + hs(i, 14) * 0.4, verdes[(i + 1) % 4], i + 30);
// arbustos del punto de vista (21): la cámara mira desde adentro de esta mata
const POV = { x: 0.2, z: -5.4 };
for (let i = 0; i < 0; i++) mata(ARB_N, POV.x - 1.0 + hs(i, 21) * 2.2, POV.z + 1.0 + hs(i, 22) * 1.0, 0.9 + hs(i, 23) * 0.4, 0.55 + hs(i, 24) * 0.3, verdes[(i + 2) % 4], i + 60);
// hojas en primer término para la toma subjetiva (pegadas a la cámara; se mecen con la respiración)
const HOJAS = G(); scene.add(HOJAS); HOJAS.visible = false;
{ const hm = [0x0f2522, 0x163a32, 0x112d2a]; for (let i = 0; i < 9; i++) { const lado = i % 2 ? 1 : -1, h = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), toy(hm[i % 3], { roughness: 1 }));
  h.scale.set(0.05 + 0.03 * hs(i, 31), 0.02, 0.09 + 0.03 * hs(i, 32)); h.position.set(lado * (0.17 + 0.07 * hs(i, 33)), -0.3 + 0.55 * hs(i, 34), -0.42 - 0.08 * hs(i, 35)); h.rotation.set(0.6 * hs(i, 36), lado * 0.6, lado * (0.4 + 0.6 * hs(i, 37))); HOJAS.add(h); } }
// arbusto del último plano (se mueve apenas)
const ARB_F = G(); PZ.group.add(ARB_F);
const ARB_FP = { x: 2.6, z: -9.6 };
{ for (let i = 0; i < 5; i++) mata(ARB_F, (hs(i, 41) - 0.5) * 1.2, (hs(i, 42) - 0.5) * 0.6, 0.9 + hs(i, 43) * 0.4, 0.6 + hs(i, 44) * 0.3, [0x3f8f3a, 0x4fa04a, 0x2f7f3f, 0x3a8a44][i % 4], i + 90); ARB_F.position.set(ARB_FP.x, 0, ARB_FP.z); }
// pared lisa propia para las sombras de los interiores (panadería, despacho)
const pared = (s, x, z, w, h, color) => { const p = rbox(w, h, 0.08, color, { r: 0.01 }); p.position.set(x, h / 2, z); s.group.add(p); p.receiveShadow = true; return z + 0.045; };
const PN_Z = pared(PN, -0.4, 1.4, 3.8, 2.6, 0xffe6c4);
const DS_Z = pared(DS, 0.3, 1.8, 4.0, 2.6, 0xd6ece4);
/** banquito / silla simple para sentar a alguien (asiento a la altura h) */
const banquito = (s, x, z, h = 0.45, color = 0xb9783f, ry = 0) => { const g = G(); g.add(rbox(0.42, 0.06, 0.4, color, { y: h - 0.03, r: 0.02 }));
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(rbox(0.05, h - 0.06, 0.05, color, { x: a * 0.16, y: (h - 0.06) / 2, z: b * 0.15 })); g.position.set(x, 0, z); g.rotation.y = ry; s.group.add(g); return g; };
const SENT_Y = h => h - 0.33;

// ------------------------------------------------ siluetas planas (las sombras que hacen de todo) ------------------------------------------------
const NEGRO = new THREE.MeshBasicMaterial({ color: 0x1c1526 }), NEGRO_P = new THREE.MeshBasicMaterial({ color: 0x24192e });
const ennegrecer = (o, m = NEGRO) => o.traverse(q => { if (q.isMesh) { q.material = m; q.castShadow = false; q.receiveShadow = false; } });
/** silueta sobre una PARED (plano xy de la pared, mirando +z): holder.position = punto de la pared donde van los pies */
function siluetaPared(look, { esc = 1.15, padre = scene } = {}) {
  const c = makeBlocky(look); ennegrecer(c.root); const h = G(), s = G(); h.add(s); s.add(c.root); s.scale.set(esc, esc, 0.012); padre.add(h); E.actor(c); h.userData.c = c; return { c, h, s };
}
/** silueta en el PISO, estirada en la dirección de la luz (dir xz), con los pies en holder.position */
function siluetaPiso(look, { largo = LARGO, ancho = 1, dir = SOMBRA_DIR, padre = scene, m = NEGRO_P } = {}) {
  const c = makeBlocky(look); ennegrecer(c.root, m); const h = G(), s = G(); h.add(s); s.add(c.root);
  h.rotation.order = 'YXZ'; h.rotation.set(-PI / 2, Math.atan2(-dir.x, -dir.z), 0); s.scale.set(ancho, largo, 0.012); padre.add(h); E.actor(c); return { c, h, s };
}
const sinSombra = (c, on = false) => c.root.traverse(q => { if (q.isMesh) q.castShadow = on; });

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola)); sinSombra(lola, false);
const lolaSombra = on => sinSombra(lola, on);
const pana = E.actor(makeBlocky(LOOKS.panadero));
const ALC_LOOK = { h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 };
const alc = E.actor(makeBlocky(ALC_LOOK));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const abu = E.actor(makeBlocky(LOOKS.abuela));
const vec = [2, 3, 5, 6, 8, 9, 11, 12, 14, 15, 17, 18].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); scene.add(tito.g); tito.g.visible = false;
tito.g.traverse(q => { if (q.isMesh) q.castShadow = false; });
// sombras planas
const sPan = siluetaPared(LOOKS.panadero, { esc: 1.12, padre: PN.group });
const sAlc = siluetaPared(ALC_LOOK, { esc: 1.18, padre: DS.group });
const sCart = siluetaPiso(LOOKS.cartero, { largo: 1.5, ancho: 1.3, padre: CU.group });
const sBaila = [siluetaPiso(LOOKS.vecino(5), { padre: PZ.group }), siluetaPiso(LOOKS.vecino(8), { padre: PZ.group })];
const sLola = siluetaPared(LOOKS.lola, { esc: 1.32, padre: PZN.group });
// la sombrita de Tito (paloma aplastada en el piso)
const sTito = paloma({ s: 1.45, tito: true, k: 0.4 }); ennegrecer(sTito.g, NEGRO_P); const sTitoH = G(); sTitoH.add(sTito.g); sTitoH.scale.set(1.25, 0.012, 1.6); scene.add(sTitoH); sTitoH.visible = false;
// sombras planas de la utilería: masa en la pared, atril en la pared
const masaS = rbox(0.34, 0.12, 0.01, NEGRO, { r: 0.04, shadow: false }); PN.group.add(masaS);
const mesaS = G(); { const a = rbox(0.95, 0.06, 0.01, NEGRO, { shadow: false }); a.position.y = 0.6; mesaS.add(a); for (const sx of [-1, 1]) { const p = rbox(0.06, 0.6, 0.01, NEGRO, { shadow: false }); p.position.set(sx * 0.4, 0.3, 0); mesaS.add(p); } PN.group.add(mesaS); }
const atrilS = G(); { const a = rbox(0.5, 0.9, 0.01, NEGRO, { shadow: false }); a.position.y = 0.45; atrilS.add(a); const b = rbox(0.66, 0.08, 0.01, NEGRO, { shadow: false }); b.position.y = 0.92; atrilS.add(b); DS.group.add(atrilS); }
const cartasS = [0, 1].map(() => { const m = rbox(0.12, 0.012, 0.08, NEGRO_P, { shadow: false }); CU.group.add(m); return m; });
// LA FIGURA (aprobada: flaco 0,8 · brazos 1,1 · cara 'final'), siempre quieta
const fig = crearFigura({ flaco: 0.8, brazos: 1.1 }); scene.add(fig.g); E.prop(fig.g);
const figuraEn = (p, s) => { fig.g.position.set(p.x, 0, p.z); fig.pose('quieta'); fig.g.rotation.set(0, Math.atan2(camera.position.x - p.x, camera.position.z - p.z), 0); fig.g.updateMatrixWorld(true); fig.mira(camera.position.clone()); };
// utilería
const camaLupa = null;
const cel = celular({}); scene.add(cel); E.prop(cel);
const busca = (() => { const c = document.createElement('canvas'); c.width = 600; c.height = 840; const x = c.getContext('2d');
  x.fillStyle = '#fbf3dc'; x.fillRect(0, 0, 600, 840); x.strokeStyle = '#e2d3aa'; x.lineWidth = 6; x.strokeRect(10, 10, 580, 820);
  x.fillStyle = '#d6263a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  TX.busca.forEach((s, i) => { let px = 112; x.font = `900 ${px}px Montserrat, sans-serif`; const tw = x.measureText(s).width; if (tw > 540) { px *= 540 / tw; x.font = `900 ${px}px Montserrat, sans-serif`; } x.fillText(s, 300, 88 + i * 108); });
  // silueta de Lola de bloques (coletas incluidas)
  x.fillStyle = '#1c1526'; const cx = 300, y0 = 270; x.fillRect(cx - 52, y0, 104, 96); x.fillRect(cx - 98, y0 - 16, 40, 40); x.fillRect(cx + 58, y0 - 16, 40, 40);
  x.fillRect(cx - 62, y0 + 104, 124, 120); x.fillRect(cx - 104, y0 + 108, 38, 112); x.fillRect(cx + 66, y0 + 108, 38, 112); x.fillRect(cx - 58, y0 + 228, 52, 104); x.fillRect(cx + 6, y0 + 228, 52, 104);
  x.fillStyle = '#2a1f3a'; x.font = '700 50px Montserrat, sans-serif'; TX.letra.forEach((s, i) => x.fillText(s, 300, 660 + i * 60));
  x.fillStyle = 'rgba(255,255,255,0.75)'; for (const X of [40, 560]) { x.save(); x.translate(X, 24); x.rotate(X < 300 ? -0.5 : 0.5); x.fillRect(-46, -16, 92, 32); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide })); m.receiveShadow = true; return m; })();
const carteles = [0, 1, 2].map(i => { const m = i ? busca.clone() : busca; CU.group.add(m); m.visible = false; return m; });
// globos
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const gZ = E.prop(globo(TX.zzz, { alto: 0.22, cola: 1, color: '#3a3f52' }));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const globos = (arr, t, j, gs, c, o = {}) => { arr.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(arr[j], c, t, gs[j] - 0.03, Infinity, { sube: 0.05, lado: j === 1 ? -0.14 : j === 2 ? -0.02 : 0.08, s: 0.85 + 0.05 * j, ...o }); };

// ---- poses ----
const lolaEn = (p, yaw, pose, face = 'feliz', y = 0) => { put(lola, p.x, p.z, yaw, y); lola.setFace(face); lola.pose(pose); };
const habla = (c, t, base = 'feliz', on = true) => c.setFace(on && Math.floor(t * 8) % 2 ? 'hablando' : base);
const sentado = (t, k0 = 0, extra = {}) => ({ ...ANIM.idle(t, k0), legL: [-1.45, 0, 0.06], legR: [-1.45, 0, -0.06], ...extra });
const ubicar = (lista, spots, t, poseF, face = 'feliz') => lista.forEach((c, i) => { const s = spots[i % spots.length]; put(c, s.x, s.z, s.yaw ?? 0, s.y ?? 0); c.setFace(typeof face === 'function' ? face(i) : face); c.pose(poseF(t, i)); });
const hacia = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const prep = (t, gs, a = 0.13) => gs.reduce((m, g) => (t > g - a && t < g ? Math.max(m, sin(PI / 2 * (t - (g - a)) / a)) : m), 0);
const imp = (t, gs, d = 0.14) => gs.reduce((m, g) => (t >= g && t < g + d ? Math.max(m, 1 - (t - g) / d) : m), 0);
/** salto alto de Lola que aterriza en cada golpe (para los tríos) */
const saltoLola = (t, gs, alto = 0.16) => { const s = saltitoHuss(t, gs, { alto, sube: 0.13, cae: 0.11 }); return { y: s.y, crouch: s.crouch, arms: s.y > 0.02 ? 1 : 0 }; };
const poseSalto = (t, gs, alto) => { const s = saltoLola(t, gs, alto); return { ...ANIM.idle(t), y: s.y, crouch: s.crouch, armL: [-0.2, 0, 2.4 * s.arms + 0.1], armR: [-0.2, 0, -2.4 * s.arms - 0.1] }; };

// lugares de la plaza
const L0 = { x: -1.2, z: 1.2 };                                    // Lola al sol, frente a la fuente
const SPV = [{ x: -2.6, z: 0.6 }, { x: 0.4, z: 0.2 }, { x: -3.6, z: -0.6 }, { x: 1.5, z: -0.9 }, { x: -0.6, z: -1.3 }, { x: 2.4, z: 0.9 }, { x: -4.6, z: 1.4 }];
const vecinosPlaza = (t, lista = vec.slice(0, 6), face = 'feliz', mira = null) => lista.forEach((c, i) => { const s = SPV[i % SPV.length]; put(c, s.x, s.z, mira ? hacia(s, mira) : 0.4 + 0.6 * hs(i, 3) - 0.3);
  c.setFace(face); c.pose(i % 3 === 1 ? ANIM.talk(t, i) : i % 3 === 2 ? ANIM.listen(t, i) : ANIM.idle(t, i)); });

// ================================================ PLANOS ================================================
const escalaDron = t => 1 + 0.4 * (1 - (1 - Math.min(1, t / 0.3)) ** 3) + 0.06 * Math.max(0, t - 0.3);
const tSombra1 = W(0, 'sombra', 'shadow'), tMenos1 = W(0, 'menos', 'except');
// P1 · aéreo 3/4 del pueblo denso al atardecer: sombras larguísimas de casas y gente (dron que entra +40 % y frena)
E.plano({ t: 0, set: AER, cast: [],
  post(t) { AER.pd.update(t); },
  cam: (t) => ({ pos: [6.4 - 0.35 * t, 8.6 - 0.4 * t, 9.2 - 0.35 * t], look: [0.3, 0, -0.2], fov: fovDe(50, escalaDron(t)), roll: 0 }) });
sfx(0.0, 'whoosh', 0.28);
// P2 · corte en "sombra": vecino que saluda y su sombra larga en el piso saluda con él (luz de costado, roll suave)
const VS = { x: 0.4, z: 0.2 };
E.plano({ t: tSombra1, set: PZ, cast: [vec[1], vec[0], vec[2], vec[3]],
  on(t) { put(vec[1], VS.x, VS.z, -0.55); vec[1].setFace('feliz'); vec[1].pose(ANIM.wave(t)); vecinosPlaza(t, [vec[0], vec[2], vec[3]].map(c => c), 'feliz'); put(vec[0], -2.6, -1.8, 0.3); put(vec[2], 3.0, -2.6, -0.4); put(vec[3], -0.6, -3.0, 0.2); },
  cam: (t, u) => ({ pos: [VS.x - 1.7 + 0.1 * u, 1.3, VS.z + 2.5 - 0.25 * u], look: [VS.x + 0.15, 0.62, VS.z + 0.25], fov: 50, roll: 0.075 }) });
// P3 · corte en "menos": Lola al sol, SIN sombra, entre vecinos con sombras largas (frontal, push 10 %/s)
const CAM_L0 = [L0.x + 0.25, 1.2, L0.z + 3.1], LOOK_L0 = [L0.x, 0.62, L0.z - 0.2];
E.plano({ t: tMenos1, set: PZ, cast: [lola, vec[0], vec[1], vec[2]],
  on(t) { lolaEn(L0, 0.08, { ...ANIM.idle(t), head: [0.04, 0, 0.06], armL: [0, 0, 0.25], armR: [0, 0, -0.25] }, 'aburrida');
    put(vec[0], L0.x - 1.25, L0.z - 0.4, 0.5); put(vec[1], L0.x + 1.3, L0.z - 0.5, -0.4); put(vec[2], L0.x - 2.0, L0.z - 2.3, 0.6);
    [vec[0], vec[1], vec[2]].forEach((c, i) => { c.setFace('feliz'); c.pose(i === 1 ? ANIM.talk(t, i) : ANIM.idle(t, i + 1)); }); },
  cam: push(CAM_L0, LOOK_L0, 44, tMenos1, 0.1) });
sfx(tMenos1, 'thud', 0.25);
// 2 · TRÍO: Lola salta tres veces y no aparece ninguna sombra (las de los vecinos sí)
const g2 = GH(1);
function trio(gs, base, cams, on, post, { amp = 0.03, sonido = 'thud', vol = 0.35 } = {}) {
  cams.forEach((cam, j) => E.plano({ ...base, t: gs[j] - 0.03, cam, golpes: [[gs[j], amp]], noPartir: true, on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  gs.forEach(g => { sfx(g, sonido, vol); }); }
trio(g2, { set: PZ, cast: [lola, vec[0], vec[1], vec[2]], ver: [...gL] }, [
  cm([L0.x + 0.2, 1.05, L0.z + 2.6], [L0.x, 0.6, L0.z - 0.1], 46, 0.08),
  cm([L0.x + 1.9, 0.45, L0.z + 1.7], [L0.x - 0.1, 0.35, L0.z - 0.3], 50, 0.06),
  cm([L0.x - 0.4, 1.0, L0.z + 2.0], [L0.x, 0.62, L0.z - 0.1], 44, 0.08),
], (t, j) => { lolaEn(L0, 0.08 + (j === 1 ? 0.5 : 0), poseSalto(t, g2, 0.18), 'grito');
  put(vec[0], L0.x - 1.25, L0.z - 0.4, 0.5); put(vec[1], L0.x + 1.3, L0.z - 0.5, -0.4); put(vec[2], L0.x - 2.0, L0.z - 2.3, 0.6);
  [vec[0], vec[1], vec[2]].forEach((c, i) => { c.setFace('feliz'); c.pose(ANIM.idle(t, i + 1)); }); },
(t, j) => globos(gL, t, j, g2, lola));
// 3 · PROMESA "Y hoy la voy a encontrar.": contrapicado a Lola decidida (puño arriba, a cámara), sin sombra a sus pies; los vecinos con las suyas
E.plano({ t: F[2].start, set: PZ, cast: [lola, vec[0], vec[1], vec[2]],
  on(t) { const s = sm(t, F[2].start + 0.08, F[2].start + 0.34), b = imp(t, [F[2].start + 0.34], 0.2);
    lolaEn(L0, 0.08, { ...ANIM.idle(t), head: [-0.06, 0, 0], armL: [0, 0, 0.25], armR: [-0.1, 0, -0.3 - 2.55 * s], lean: 0.05 * s, crouch: 0.06 * b }, 'picara');
    put(vec[0], L0.x - 1.25, L0.z - 0.4, 0.5); put(vec[1], L0.x + 1.3, L0.z - 0.5, -0.4); put(vec[2], L0.x - 2.0, L0.z - 2.3, 0.6);
    [vec[0], vec[1], vec[2]].forEach((c, i) => { c.setFace('feliz'); c.pose(ANIM.idle(t, i + 1)); }); },
  cam: push([L0.x + 0.35, 0.6, L0.z + 2.7], [L0.x, 0.72, L0.z], 50, F[2].start, 0.1) });
// 4 · "Aquí las sombras hacen de todo.": dos vecinos quietos charlando y sus sombras en el piso BAILAN (separadas del dueño)
const VB = [{ x: -0.9, z: 0.2 }, { x: 0.5, z: -0.3 }];
const dueBaila = [vec[2], vec[4]];
E.plano({ t: F[3].start, set: PZ, cast: [...dueBaila, ...sBaila.map(s => s.c)],
  entrar() { dueBaila.forEach(c => sinSombra(c, false)); },
  on(t) { dueBaila.forEach((c, i) => { put(c, VB[i].x, VB[i].z, i ? -1.0 : 1.0); c.setFace(i ? 'aburrida' : 'feliz'); c.pose(i ? ANIM.listen(t, 1) : ANIM.talk(t, 0)); });
    sBaila.forEach((s, i) => { s.h.position.set(VB[i].x, 0.012, VB[i].z); put(s.c, 0, 0, 0); s.c.pose(ANIM.dance(t, i * 1.7)); }); },
  cam: cm([-1.3, 2.1, 6.3], [0.3, 0.45, 0.5], 46, 0.06) });
// 5 · "La del panadero amasa mientras él duerme.": el panadero dormido en un banquito; en la pared, su sombra amasa
const PNP = { x: 0.65, z: 2.15 }; banquito(PN, PNP.x, PNP.z - 0.05, 0.45, 0xb9783f, 0.25);
E.plano({ t: F[4].start, set: PN, cast: [pana, sPan.c], ver: [gZ],
  entrar() { sinSombra(pana, false); },
  on(t) { put(pana, PNP.x, PNP.z, 0.25, SENT_Y(0.45)); pana.setFace('ojos_cerrados'); pana.pose(sentado(t, 1, { head: [0.38 + 0.03 * sin(t * 2), 0, 0.12], torso: [0.12, 0, 0], armL: [0.15, 0, 0.12], armR: [0.15, 0, -0.12] }));
    const p = 0.5 + 0.5 * sin(t * 7.5), q = Math.max(0, sin(t * 7.5));
    sPan.h.position.set(PNP.x - 1.35, 0, PN_Z); put(sPan.c, 0, 0, 0.9); sPan.c.pose({ ...ANIM.idle(t), armL: [-1.0 + 0.35 * q, 0, -0.1], armR: [-1.0 + 0.35 * q, 0, 0.1], lean: 0.12 + 0.18 * q, crouch: 0.15 * q });
    masaS.position.set(PNP.x - 1.35 + 0.42 * 1.12, 0.73 * 1.12 - 0.03 * q, PN_Z + 0.004); masaS.scale.set(1 + 0.2 * q, 1 - 0.25 * q, 1); mesaS.position.set(PNP.x - 1.35 + 0.48 * 1.12, 0, PN_Z + 0.003); mesaS.scale.setScalar(1.12); },
  post(t) { gZ.position.set(PNP.x + 0.35, 1.25 + 0.04 * sin(t * 3), PNP.z + 0.1); gZ.quaternion.copy(camera.quaternion); globoPop(gZ, t, F[4].start + 0.25); },
  cam: cm([PNP.x + 0.2, 1.2, PNP.z + 3.0], [PNP.x - 0.75, 0.95, PNP.z - 0.6], 50, 0.07) });
// 6 · "La de la alcaldesa da los discursos.": la alcaldesa sentada tomando té; en la pared, su sombra en un atril da un discurso
const DSP = { x: 1.2, z: 2.55 }; banquito(DS, DSP.x, DSP.z - 0.05, 0.45, 0x9a5f48, -0.5);
E.plano({ t: F[5].start, set: DS, cast: [alc, sAlc.c, vec[6], vec[7]],
  entrar() { sinSombra(alc, false); [vec[6], vec[7]].forEach(c => sinSombra(c, false)); },
  on(t) { put(alc, DSP.x, DSP.z, -0.5, SENT_Y(0.45)); alc.setFace('aburrida'); alc.pose(sentado(t, 2, { head: [0.05, 0.3, 0.05], armR: [-0.9, 0, -0.1] }));
    sAlc.h.position.set(-0.4, 0, DS_Z); put(sAlc.c, 0, 0, 0); sAlc.c.pose({ ...ANIM.talk(t * 1.2, 0), armL: [0, 0, 1.6 + 0.9 * sin(t * 6.5)], armR: [-1.4 - 0.5 * sin(t * 5.2), 0, -0.3], torso: [0.08 * sin(t * 4), 0.25 * sin(t * 2.2), 0], head: [0.1 * sin(t * 5), 0.2 * sin(t * 2.2), 0] });
    atrilS.position.set(-0.4, 0, DS_Z + 0.006); atrilS.scale.setScalar(1.18);
    put(vec[6], -1.5, 3.5, PI - 0.15); put(vec[7], -0.4, 3.75, PI + 0.2); [vec[6], vec[7]].forEach((c, i) => { c.setFace('feliz'); c.pose(ANIM.listen(t, i)); }); },
  cam: (t, u, kk) => ({ pos: [1.9 - 1.1 * kk, 1.35 + 0.1 * kk, 6.6 - 0.9 * kk], look: [-0.45 + 0.2 * kk, 1.05, 2.0], fov: 52 }) });
// 7 · "La del cartero reparte en la acera de enfrente.": el cartero sentado en el banco; su sombra camina por la acera de enfrente
const BCO = { x: -7.6, z: 0.25 }, CA0 = -8.1; banquito(CU, BCO.x, BCO.z + 0.05, 0.45, 0x6b6f7a);
{ const v = rbox(30, 0.04, 1.7, 0xe8e1d1, { shadow: false }); v.position.set(-6, 0.0, 6.75); v.receiveShadow = true; CU.group.add(v); }
const BUZ = G(); { BUZ.add(rbox(0.32, 0.4, 0.26, 0x3fa7d6, { y: 0.95, r: 0.04 })); BUZ.add(rbox(0.06, 0.8, 0.06, 0x6b6f7a, { y: 0.4 })); BUZ.position.set(-6.4, 0, 7.2); CU.group.add(BUZ); }
E.plano({ t: F[6].start, set: CU, cast: [cart, sCart.c],
  entrar() { sinSombra(cart, false); },
  on(t, u) { put(cart, BCO.x, BCO.z + 0.1, 0.15, SENT_Y(0.45)); cart.setFace('feliz'); cart.pose(sentado(t, 3, { armR: [-1.2, 0, -0.2], head: [0.1, 0.2, 0] }));
    const x = CA0 + 0.4 * u; sCart.h.position.set(x, 0.035, 6.2); sCart.h.rotation.set(-PI / 2, PI, 0); put(sCart.c, 0, 0, PI / 2); sCart.c.pose({ ...ANIM.walk(t, 1.1), armR: [-0.8 + 0.4 * bell(t, F[6].start + 0.6, F[6].start + 1.1), 0, -0.2] });
    cartasS.forEach((m, i) => { m.visible = true; m.position.set(-6.5 + 0.1 * i, 0.036, 6.7 + 0.4 * (1 - i)); }); },
  cam: cm([-6.9, 5.6, 10.4], [-7.0, 0.2, 3.7], 50, 0.07) });
// 8 · "Y yo… nada. Ni al mediodía.": mediodía; los vecinos con su sombrita debajo, Lola sin nada (picado alto) → "Ni al mediodía": Lola de frente
const tNi = WE(7, 'ni', 'not');
const L8 = { x: -0.6, z: 0.6 };
E.plano({ t: F[7].start, set: PZ, cast: [lola, vec[0], vec[1], vec[3], vec[5]],
  entrar() { mediodia(true); },
  on(t) { lolaEn(L8, 0.2, { ...ANIM.idle(t), head: [0.5, 0, 0] }, 'aburrida'); [vec[0], vec[1], vec[3], vec[5]].forEach((c, i) => { put(c, L8.x + [-1.2, 1.1, -0.5, 1.4][i], L8.z + [0.2, -0.3, -1.3, 0.9][i], hs(i, 9) * 3); c.setFace('feliz'); c.pose(ANIM.idle(t, i)); }); },
  cam: (t, u) => ({ pos: [L8.x + 0.4, 5.2 - 0.25 * u, L8.z + 2.0], look: [L8.x, 0, L8.z - 0.1], fov: 46 }) });
E.plano({ t: tNi, set: PZ, cast: [lola, vec[0], vec[1]],
  entrar() { mediodia(true); },
  on(t) { lolaEn(L8, 0.2, { ...ANIM.idle(t), armL: [-0.15, 0, 0.75], armR: [-0.15, 0, -0.75], head: [0, 0, 0.16] }, 'aburrida'); [vec[0], vec[1]].forEach((c, i) => { put(c, L8.x + [-1.2, 1.1][i], L8.z + [0.2, -0.3][i], 0.2); c.setFace('feliz'); c.pose(ANIM.idle(t, i)); }); },
  cam: cara(L8, { d: 1.9, lado: 0.2, yaw: 0.2, acerca: 0.16, alto: 0.95 }) });
// 9 · "Así que salí a buscarla.": Lola sale de su casa decidida, caminando hacia cámara
const PL = CU.anchors.puertaLola;
E.plano({ t: F[8].start, set: CU, cast: [lola],
  on(t, u) { const z = PL.z + 0.2 + 0.85 * u; lolaEn({ x: PL.x, z }, 0.15, ANIM.walk(t, 1.15), 'enojada'); },
  cam: (t, u) => ({ pos: [PL.x + 0.9, 0.95, PL.z + 3.6 - 0.2 * u], look: [PL.x, 0.75, PL.z + 0.6 + 0.85 * u], fov: 46 }) });
sfx(F[8].start + 0.1, 'tap', 0.25);
// 10 · "La sombra del panadero me señaló la panadería.": en la fachada de la casa de Lola, la sombra SOLA del panadero (de perfil) le
//       señala la calle → corte en "panadería": la panadería y Lola que llega caminando
const ZW = -1.45 + 0.03;                                              // frente de las fachadas de la cuadra (casa de Lola y panadería)
const sPanC = siluetaPiso(LOOKS.panadero, { padre: CU.group, dir: V(0, 0, -1), largo: 1.15, ancho: 1.15 });
const sCartC = siluetaPared(LOOKS.cartero, { esc: 1.12, padre: CU.group });
const SP10 = { x: 3.75, z: 0.95 }, L10 = { x: 2.65, z: 0.3 }, tPan10 = W(9, ['panaderia'], ['bakery']);
E.plano({ t: F[9].start, set: CU, cast: [lola, sPanC.c],
  on(t) { const s = sm(t, F[9].start + 0.1, F[9].start + 0.4), g = sm(t, F[9].start + 0.55, F[9].start + 0.85);
    sPanC.h.position.set(SP10.x, 0.03, SP10.z); put(sPanC.c, 0, 0, 0);
    sPanC.c.pose({ ...ANIM.idle(t), armR: [0, 0, -0.1 - (1.45 + 0.06 * sin(t * 9)) * s], armL: [0, 0, 0.1], lean: 0 });
    lolaEn(L10, 0.9 * (1 - g) - 1.35 * g, { ...ANIM.idle(t), head: [0.5 * (1 - g), 0, 0] }, g > 0.5 ? 'picara' : 'sorprendida'); },
  cam: (t, u) => ({ pos: [3.45 - 0.3 * u, 3.5 - 0.15 * u, 3.2 - 0.2 * u], look: [3.25 - 0.4 * u, 0.1, -0.25], fov: 52 }) });
E.plano({ t: tPan10, set: CU, cast: [lola],
  on(t, u) { const x = -0.95 - 0.6 * u; lolaEn({ x, z: -0.15 }, -PI / 2 + 0.25, ANIM.walk(t, 1.1), 'picara'); },
  cam: (t, u) => ({ pos: [-1.2 + 0.15 * u, 1.55, 5.6 - 0.3 * u], look: [-2.1, 1.85, -1.45], fov: 50 }) });
// 11 · "Ahí, la del cartero señaló para arriba." en la pared de la panadería, la sombra del cartero (sola) levanta el brazo y señala
//       arriba · corte en "A la luna.": contra el cielo de la tarde, una luna pálida de día; Lola de espaldas mirándola
const SC11 = { x: -1.78, z: -1.45 + 0.16 }, L11 = { x: -0.8, z: -0.35 }, tLuna = WE(10, 'a', 'at', -1), tCart11 = WE(10, 'la', 'the');
const LUNA_D = new THREE.Mesh(new THREE.SphereGeometry(2.6, 32, 20), new THREE.MeshBasicMaterial({ color: 0xfff6ec, fog: false, transparent: true, opacity: 0.9 }));
LUNA_D.position.set(-3.6, 13, 34); CU.group.add(LUNA_D);
E.plano({ t: tCart11, set: CU, cast: [lola, sCartC.c],
  on(t) { const s = sm(t, tCart11 + 0.1, tCart11 + 0.4), m = sm(t, tCart11 + 0.45, tCart11 + 0.7);
    sCartC.h.position.set(SC11.x, 0, SC11.z); put(sCartC.c, 0, 0, 0);
    sCartC.c.pose({ ...ANIM.idle(t), armR: [0, 0, -0.15 - 2.95 * s], armL: [0, 0, 0.15], head: [-0.25 * s, 0, 0] });
    lolaEn(L11, PI - 0.5, { ...ANIM.idle(t), head: [-0.15 - 0.45 * m, 0, 0] }, m > 0.5 ? 'sorprendida' : 'feliz'); },
  cam: (t, u) => ({ pos: [-1.2 - 0.05 * u, 1.2, 2.9 - 0.2 * u], look: [-1.45, 1.35 + 0.15 * u, -1.3], fov: 52 }) });
E.plano({ t: tLuna, set: CU, cast: [],
  cam: (t, u) => ({ pos: [-1.1, 1.4 + 0.05 * u, -1.3 + 0.1 * u], look: [-2.9, 8.2 + 0.5 * u, 34], fov: 46 }) });
// 12 · "Disculpe, ¿no vio una sombra suelta?" Lola le pregunta a la abuela (con su sombra larga) en la plaza
const AB = { x: 1.6, z: -0.2 }, L12 = { x: 0.75, z: 0.45 };
E.plano({ t: F[11].start, set: PZ, cast: [lola, abu],
  on(t) { lolaEn(L12, hacia(L12, AB), { ...ANIM.talk(t), head: [-0.15, 0, 0] }, 'feliz'); habla(lola, t, 'feliz'); put(abu, AB.x, AB.z, hacia(AB, L12)); abu.setFace('sorprendida'); abu.pose(ANIM.listen(t, 1)); },
  cam: cara(AB, { d: 2.3, lado: 0.35, yaw: hacia(AB, L12) + 0.3, acerca: 0.18, alto: 1.15, sube: 0.12 }) });
// 13 · "¿Cómo es?" la abuela (plano corto) · "Como yo, pero oscura." Lola explica con las manos; LA FIGURA al fondo, más cerca (2.ª)
const tComo = WE(12, 'como', 'like', -1);
E.plano({ t: F[12].start, set: PZ, cast: [abu, lola],
  on(t) { put(abu, AB.x, AB.z, hacia(AB, L12)); habla(abu, t, 'feliz'); abu.pose(ANIM.talk(t, 1)); lolaEn(L12, hacia(L12, AB), ANIM.listen(t), 'feliz'); },
  cam: cara(AB, { d: 1.6, lado: 0.15, yaw: hacia(AB, L12) - 0.95, acerca: 0.14, alto: 1.08, sube: 0.1 }) });
const CAM13 = cm([L12.x + 0.95, 1.05, L12.z + 2.4], [L12.x - 0.25, 0.85, L12.z - 0.6], 40, 0.06);
const FIG13 = alFondo(CAM13, 11.5, -0.6, 40);
E.plano({ t: tComo, set: PZ, cast: [lola, abu], ver: [fig.g],
  entrar() { figuraEn(FIG13); },
  on(t) { lolaEn(L12, hacia(L12, { x: CAM13[0].pos[0], z: CAM13[0].pos[2] }), { ...ANIM.idle(t), armL: [-0.3, 0, 2.6], armR: [-0.3, 0, -2.6], head: [-0.05, 0, 0] }, 'picara'); habla(lola, t, 'picara');
    put(abu, AB.x, AB.z, hacia(AB, L12)); abu.setFace('sorprendida'); abu.pose(ANIM.listen(t, 1)); },
  cam: CAM13 });
// 14 · "Pegué carteles: 'Se busca sombra'." Lola pega un cartel en el poste (golpe de la mano) → inserto del cartel
const POSTE = { x: 1.8, z: 0.95 };
const conCarteles = n => carteles.forEach((m, i) => { m.visible = i < n; const P_ = [[POSTE.x, 1.15, POSTE.z + 0.09], [POSTE.x - 4.2, 1.2, -0.96], [POSTE.x - 7.4, 1.18, -0.96]][i]; m.position.set(...P_); m.rotation.set(0, 0, (i - 1) * 0.04); });
const tPeg = W(13, ['se', 'sombra'], ['missing']);
let posteM = null; { posteM = rbox(0.12, 2.6, 0.12, 0x6b6f7a, { y: 1.3 }); posteM.position.set(POSTE.x, 1.3, POSTE.z); CU.group.add(posteM); }
E.plano({ t: F[13].start, set: CU, cast: [lola],
  entrar() { conCarteles(2); },
  on(t) { const s = sm(t, F[13].start + 0.25, F[13].start + 0.45); lolaEn({ x: POSTE.x - 0.25, z: POSTE.z + 0.5 }, PI - 0.4, { ...ANIM.idle(t), armR: [-1.6 - 0.4 * s, 0, -0.2], lean: 0.08 * s }, 'enojada'); },
  cam: cm([POSTE.x + 1.4, 1.15, POSTE.z + 1.7], [POSTE.x - 0.15, 1.0, POSTE.z + 0.2], 46, 0.07) });
sfx(F[13].start + 0.45, 'tap', 0.4);
E.plano({ t: tPeg, set: CU, cast: [],
  entrar() { conCarteles(3); },
  cam: (t, u) => ({ pos: [POSTE.x + 0.05, 1.16, POSTE.z + 1.45 - 0.12 * u], look: [POSTE.x, 1.15, POSTE.z], fov: 46 }) });
// 15 · "Nadie llamó.": Lola en el banco mirando el celular; pasan vecinos con sus sombras (silencio)
const BC = { x: -5.4, z: 0.3 }; banquito(CU, BC.x, BC.z - 0.05, 0.45, 0x4f9d8f);
E.plano({ t: F[14].start, set: CU, cast: [lola, vec[8], vec[9]], ver: [cel],
  entrar() { conCarteles(3); },
  on(t, u) { lolaEn({ x: BC.x, z: BC.z }, 0.05, sentado(t, 0, { armL: [-1.2, 0, 0.25], armR: [-1.2, 0, -0.25], head: [0.4, 0, 0] }), 'triste', SENT_Y(0.45) + 0.2);
    [vec[8], vec[9]].forEach((c, i) => { const x = BC.x + (i ? -3.5 + 0.9 * u : 3.0 - 1.0 * u); put(c, x, 1.0 + 0.3 * i, i ? PI / 2 : -PI / 2); c.setFace('feliz'); c.pose(ANIM.walk(t + i, 1)); }); },
  post(t) { lola.hand('R', cel.position); cel.position.y += 0.03; cel.rotation.set(-0.9, 0, 0); },
  cam: (t, u) => ({ pos: [BC.x + 0.6, 1.05, BC.z + 3.6 - 0.25 * u], look: [BC.x, 0.6, BC.z], fov: 44 }) });
// 16 · "Tito me prestó la suya.": Tito se corre y su sombrita queda en el piso: se desliza hasta los pies de Lola
const L16 = { x: 0.2, z: 0.6 }, T16 = { x: 0.9, z: 0.9 };
E.plano({ t: F[15].start, set: PZ, cast: [lola],
  on(t, u, kk) { lolaEn(L16, 0.5, { ...ANIM.idle(t), head: [0.45, 0.25, 0] }, 'sorprendida'); },
  post(t, u, kk) { tito.g.visible = true; const sal = sm(t, F[15].start + 0.15, F[15].start + 0.5); tito.g.position.set(T16.x + 0.35 * sal, 0.02 + 0.08 * bell(t, F[15].start + 0.15, F[15].start + 0.5), T16.z - 0.15 * sal); tito.g.rotation.set(0, -1.2, 0); tito.anim(t, { picotea: 0.3 });
    sTitoH.visible = true; const d = sm(t, F[15].start + 0.5, F[15].end - 0.1); sTitoH.position.set(lerp(T16.x, L16.x + 0.05, d), 0.012, lerp(T16.z, L16.z + 0.08, d)); sTitoH.rotation.set(0, -1.2 + 1.7 * d, 0); sTito.anim(t, {}); },
  cam: (t, u) => ({ pos: [L16.x + 0.6, 0.75, L16.z + 2.4 - 0.12 * u], look: [L16.x + 0.45, 0.2, L16.z + 0.25], fov: 48 }) });
// 17 · "Me quedó chica.": Lola parada con una sombrita de paloma bajo los pies, entre vecinos con sombras enormes; mira a cámara
E.plano({ t: F[16].start, set: PZ, cast: [lola, vec[0], vec[1], vec[3]],
  on(t, u) { lolaEn(L16, 0.15, { ...ANIM.idle(t), head: [u < 0.5 ? 0.45 : 0.02, 0, 0.06], armL: [0, 0, 0.3], armR: [0, 0, -0.3] }, u < 0.5 ? 'triste' : 'aburrida');
    [vec[0], vec[1], vec[3]].forEach((c, i) => { put(c, L16.x + [-1.3, 1.25, 0.2][i], L16.z + [-0.3, -0.5, -1.8][i], 0.2 * i); c.setFace('feliz'); c.pose(ANIM.idle(t, i)); }); },
  post(t) { sTitoH.visible = true; sTitoH.position.set(L16.x + 0.05, 0.012, L16.z + 0.08); sTitoH.rotation.set(0, 0.5, 0); },
  cam: cm([L16.x + 0.35, 1.45, L16.z + 3.2], [L16.x, 0.45, L16.z - 0.2], 46, 0.07) });
// 18 · "Esa noche salió una luna enorme…": luna gigante sobre la plaza; LA FIGURA quieta entre los arbustos, más cerca todavía (3.ª)
const L18 = { x: -2.6, z: -6.6 };
const CAM18 = cm([L18.x + 1.6, 0.75, L18.z + 4.2], [L18.x + 1.6, 2.6, L18.z - 6.0], 40, 0.05);
const FIG18 = V(0.3, 0, -10.6);
for (let i = 0; i < 7; i++) mata(ARB_N, FIG18.x + (i - 3) * 0.42 + 0.1 * hs(i, 51), FIG18.z + 0.3 + 0.4 * hs(i, 52) - (i % 2) * 0.55, (i % 2 ? 0.55 : 0.85) + 0.3 * hs(i, 53), 0.55 + 0.25 * hs(i, 54), verdes[i % 4], i + 120);
E.plano({ t: F[17].start, set: PZN, cast: [lola], ver: [fig.g],
  entrar() { figuraEn(FIG18); },
  on(t, u) { lolaEn({ x: L18.x, z: L18.z - 0.25 * u }, PI + 0.5, { ...ANIM.walk(t, 0.6), head: [-0.45, 0, 0] }, 'sorprendida'); },
  cam: CAM18, noPartir: true });
E.plano({ t: mitad(17, 0.55), set: PZN, cast: [lola],
  on(t) { lolaEn({ x: L18.x, z: L18.z - 0.4 }, PI + 0.4, { ...ANIM.idle(t), head: [-0.5, 0, 0.05] }, 'sorprendida'); },
  cam: cara({ x: L18.x, z: L18.z - 0.4 }, { d: 1.5, lado: 0.15, yaw: PI + 0.4, acerca: 0.1, alto: 0.55, sube: 0.32 }) });
// 19 · "…y la vi." Lola se da vuelta · "Ahí estaba." el paredón con SU silueta · "¡Mi sombra!" Lola feliz y la sombra igual
const tAhi = W(18, ['ahi'], ['there']), tMi = W(18, ['mi'], ['my']);
const LP = { x: PAR.x + 0.4, z: PAR_Z + 1.05 };                                       // Lola frente al paredón
const SH_X = 0.8;                                                                     // la silueta corrida a la derecha (luna de frente-izquierda)
const lolaPared = (t, pose, face, yaw = 0, sp = pose) => { lolaEn(LP, yaw, pose, face); sLola.h.position.set(LP.x + SH_X, sp.y ? sp.y * 1.3 : 0, PAR_Z); put(sLola.c, 0, 0, yaw * 0.3); sLola.c.pose({ ...sp, y: 0 }); };
E.plano({ t: F[18].start, set: PZN, cast: [lola],
  on(t, u) { const g = sm(t, F[18].start + 0.1, F[18].start + 0.45); lolaEn({ x: LP.x - 0.3, z: LP.z + 0.8 }, PI * (1 - g) + 0.2 * g, { ...ANIM.idle(t), head: [0, 0, 0] }, g > 0.5 ? 'sorprendida' : 'aburrida'); },
  cam: cara({ x: LP.x - 0.3, z: LP.z + 0.8 }, { d: 1.6, lado: 0.1, yaw: -0.55, acerca: 0.12, alto: 0.95 }) });
E.plano({ t: tAhi, set: PZN, cast: [lola, sLola.c],
  on(t) { const p = { ...ANIM.idle(t), head: [0.05, 0, 0] }; lolaPared(t, p, 'sorprendida', 0.0); },
  cam: cm([LP.x - 1.2, 1.15, LP.z + 3.2], [LP.x + 0.45, 1.05, PAR_Z], 46, 0.07) });
E.plano({ t: tMi, set: PZN, cast: [lola, sLola.c],
  on(t) { const p = { ...ANIM.idle(t), armL: [-0.2, 0, 2.5], armR: [-0.2, 0, -2.5], y: 0.02 * Math.abs(sin(t * 8)) }; lolaPared(t, p, 'risa', 0.0); },
  cam: cm([LP.x + 0.3, 1.0, LP.z + 2.3], [LP.x + 0.3, 0.95, PAR_Z], 48, 0.08) });
// 20 · TRÍO: Lola salta tres veces y la sombra salta con ella (en el paredón)
const g20 = GH(19);
trio(g20, { set: PZN, cast: [lola, sLola.c], ver: [...gL] }, [
  cm([LP.x + 0.4, 1.0, LP.z + 2.8], [LP.x + 0.3, 1.0, PAR_Z], 50, 0.06),
  cm([LP.x - 0.6, 1.4, LP.z + 1.9], [LP.x + SH_X, 1.2, PAR_Z], 44, 0.06),
  cm([LP.x - 0.9, 0.9, LP.z + 2.2], [LP.x + 0.3, 0.95, PAR_Z], 48, 0.07),
], (t, j) => { const p = poseSalto(t, g20, 0.2); lolaPared(t, p, 'grito', 0.0); },
(t, j) => globos(gL, t, j, g20, lola));
// 21 · "Hacía todo lo mismo que yo.": PUNTO DE VISTA desde los arbustos (hojas adelante, oscuro, respiración): Lola y su sombra a lo lejos
E.plano({ t: F[20].start, set: PZN, cast: [lola, sLola.c], ver: [HOJAS], noPartir: true,
  entrar() { PZN.lights.hemi.intensity *= 0.55; PZN.lights.sun.intensity *= 0.6; },
  on(t, u) { const p = { ...ANIM.idle(t), armL: [-0.3, 0, 1.2 + 0.9 * sin(t * 3)], armR: [-0.3, 0, -1.2 - 0.9 * sin(t * 3)], torso: [0, 0, 0.15 * sin(t * 3)] }; lolaPared(t, p, 'risa', 0.0); },
  post(t, u) { const r = sin(t * 2 * PI / 2.4); HOJAS.position.copy(camera.position); HOJAS.quaternion.copy(camera.quaternion); HOJAS.translateY(0.006 * r); HOJAS.rotateZ(0.01 * r); },
  cam: (t, u) => { const r = sin(t * 2 * PI / 2.4); return { pos: [POV.x - 0.1, 0.92 + 0.012 * r, POV.z + 0.35], look: [LP.x + 0.3, 0.75 + 0.01 * r, PAR_Z + 0.4], fov: 30 }; } });
// 22 · "Bueno… casi.": corte seco; Lola salta una vez y la sombra salta TARDE (0,22 s); Lola la mira de reojo y después a cámara
const tJ = F[21].start + 0.25, RET = 0.22, tCasi = WE(21, 'casi', 'almost', -1);
const saltoUno = t => { const u = t - tJ; if (u < 0 || u > 0.5) return { y: 0, crouch: u > 0.5 && u < 0.62 ? 0.25 * (1 - (u - 0.5) / 0.12) : 0 }; return { y: 0.22 * sin(PI * u / 0.5), crouch: 0 }; };
E.plano({ t: F[21].start, set: PZN, cast: [lola, sLola.c],
  on(t) { const a = saltoUno(t), b = saltoUno(t - RET); const mira = sm(t, tJ + 0.85, tJ + 1.05), cam_ = sm(t, tCasi + 0.35, tCasi + 0.55);
    const pl = { ...ANIM.idle(t), y: a.y, crouch: a.crouch, head: [0.05, 0.75 * mira * (1 - cam_), 0], armL: [0, 0, 0.3 + 2.0 * (a.y > 0.02)], armR: [0, 0, -0.3 - 2.0 * (a.y > 0.02)] };
    const ps = { ...ANIM.idle(t), y: b.y, crouch: b.crouch, armL: [0, 0, 0.3 + 2.0 * (b.y > 0.02)], armR: [0, 0, -0.3 - 2.0 * (b.y > 0.02)] };
    lolaPared(t, pl, mira > 0.5 && cam_ < 0.5 ? 'aburrida' : cam_ > 0.5 ? 'picara' : 'feliz', 0.0, ps); },
  cam: cm([LP.x - 0.7, 1.05, LP.z + 3.0], [LP.x + 0.45, 1.0, PAR_Z], 46, 0.06) });
// 23 · "Ahora tengo sombra, como todos.": la plaza al atardecer, Lola feliz CON su sombra (castShadow) entre los vecinos;
//       último plano: un arbusto del fondo se mueve apenas
const L23 = { x: 0.6, z: 0.4 };
const tComoT = WE(22, 'como', 'like', -1);
E.plano({ t: F[22].start, set: PZ, cast: [lola, vec[0], vec[1], vec[3], vec[5]],
  entrar() { lolaSombra(true); },
  on(t) { lolaEn(L23, 0.1, ANIM.wave(t), 'risa'); [vec[0], vec[1], vec[3], vec[5]].forEach((c, i) => { put(c, L23.x + [-1.3, 1.35, -0.6, 2.2][i], L23.z + [-0.2, -0.4, -1.7, -1.3][i], 0.15 * (i - 1)); c.setFace('feliz'); c.pose(i % 2 ? ANIM.wave(t, i) : ANIM.idle(t, i)); }); },
  cam: cm([L23.x + 0.3, 1.25, L23.z + 2.6], [L23.x, 0.55, L23.z - 0.3], 46, 0.08) });
const tArb = DUR - 1.0;
E.plano({ t: tComoT, set: PZ, cast: [lola, vec[0], vec[1], vec[3], vec[5], vec[6]], noPartir: true,
  entrar() { lolaSombra(true); },
  on(t, u) { lolaEn(L23, 0.1, { ...ANIM.wave(t), y: 0.02 * Math.abs(sin(t * 6)) }, 'risa');
    [vec[0], vec[1], vec[3], vec[5], vec[6]].forEach((c, i) => { put(c, L23.x + [-1.3, 1.35, -0.6, 2.2, -2.4][i], L23.z + [-0.2, -0.4, -1.7, -1.3, -0.9][i], 0.15 * (i - 1)); c.setFace('feliz'); c.pose(i % 2 ? ANIM.wave(t, i) : ANIM.cheer(t, i)); });
    const q = bell(t, tArb, tArb + 0.6); ARB_F.rotation.set(0.02 * q * sin(t * 21), 0, 0.035 * q * sin(t * 17)); ARB_F.position.x = ARB_FP.x + 0.02 * q * sin(t * 23); },
  cam: (t, u) => ({ pos: [L23.x - 0.8 - 0.1 * u, 1.7 + 0.1 * u, L23.z + 5.2 + 0.4 * u], look: [L23.x + 0.4, 0.6, L23.z - 3.0], fov: 46 }) });

// ---- ningún plano de más de 2,4 s: los largos se parten en dos con otro encuadre ----
{ const LIM = 2.4, PLs = E.planos; PLs.sort((a, b) => a.t - b.t);
  const dur = i => (i + 1 < PLs.length ? PLs[i + 1].t : DUR) - PLs[i].t;
  const nuevos = [];
  PLs.forEach((p, i) => { const D = dur(i); if (D <= LIM || p.noPartir) return;
    const tm = p.t + D * 0.5, t0 = p.t;
    const base = (t) => { const u = t - t0, kk = clamp(u / D, 0, 1); if (typeof p.cam === 'function') return p.cam(t, u, kk, D);
      const [a, b] = p.cam; const e = kk; return { pos: a.pos.map((v, j) => lerp(v, b.pos[j], e)), look: a.look.map((v, j) => lerp(v, b.look[j], e)), fov: lerp(a.fov ?? 38, b.fov ?? a.fov ?? 38, e) }; };
    nuevos.push({ ...p, t: tm, zoom: 1,
      on: p.on ? (t) => p.on(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      post: p.post ? (t) => p.post(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      cam: (t) => { const c = base(t); const L = c.look, d = c.pos.map((v, j) => v - L[j]);
        const ang = 0.32, ca = cos(ang), sa = sin(ang), dx = d[0] * ca + d[2] * sa, dz = -d[0] * sa + d[2] * ca, ac = 0.84 + 0.04 * clamp((t - tm) / 1.2, 0, 1);
        return { pos: [L[0] + dx * ac, L[1] + d[1] * ac + 0.02, L[2] + dz * ac], look: [L[0], L[1] + 0.03, L[2]], fov: c.fov ?? 38, roll: c.roll || 0 }; } }); });
  nuevos.forEach(n => E.planos.push(n)); }
const reset = () => { mediodia(false); lolaSombra(false); [vec[2], vec[4], vec[6], vec[7], cart, pana, alc].forEach(c => sinSombra(c, true)); tito.g.visible = false; sTitoH.visible = false; conCarteles(0);
  cartasS.forEach(m => { m.visible = false; }); HOJAS.visible = false; ARB_F.rotation.set(0, 0, 0); ARB_F.position.x = ARB_FP.x; };
const L_PZN = [PZN.lights.hemi.intensity, PZN.lights.sun.intensity];
E.planos.forEach(p => { const e0 = p.entrar; p.entrar = () => { reset(); PZN.lights.hemi.intensity = L_PZN[0]; PZN.lights.sun.intensity = L_PZN[1]; if (p.ver && p.ver.includes(HOJAS)) HOJAS.visible = true; if (e0) e0(); }; });
// ventanita de debug con los tiempos de la figura (para el informe)
window.FIGURA = { f13: [tComo, F[13].start], f18: [F[17].start, F[18].start], pov21: [F[20].start, F[21].start] };

E.iniciar();
