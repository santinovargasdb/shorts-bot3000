// Banner de YouTube pensado PARA LA FRANJA (1546x423 celular, 2560x423 compu). Se arma en capas y se compone con Pillow:
//   itt_marca_franja.html?capa=fondo&lang=es      la plaza vacía (fondo; después se desenfoca y aclara)
//   itt_marca_franja.html?capa=personajes         Lola grande + alcaldesa + panadero + Tito + vecinos de los costados, fondo TRANSPARENTE
// w/h por URL = tamaño del lienzo. Todo lo demás (posiciones, cámara) también se puede pisar por URL para ajustar.
import * as THREE from 'three';
import { makeBlocky, LOOKS, ANIM, FACES, LOOK4, V4, rbox, toy } from '/lib/blocky.js';
import { plaza, prepararRender } from '/lib/pueblo.js';
import { sombreroDe, paloma, sogaDe, posar } from '/lib/itt.js';

const Q = new URLSearchParams(location.search);
const num = (k, d) => Q.has(k) ? Number(Q.get(k)) : d;
const CAPA = Q.get('capa') || 'personajes', LANG = Q.get('lang') === 'en' ? 'en' : 'es';
const W = num('w', 2560), H = num('h', 1440);
document.body.style.width = W + 'px'; document.body.style.height = H + 'px';
await document.fonts.load('800 100px Montserrat');

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.setClearColor(0x000000, 0);
prepararRender(renderer); document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 600);
const gl = renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');
window.GL_RENDERER = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '?';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const DEBUG = window.DEBUG = {};
const put = (c, x, z, ry = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = ry; return c; };
function correr(t, cast) { for (let k = 30; k >= 0; k--) { const tt = t - k / 30; for (const [c, fn] of cast) { const p = fn(tt); if (p) c.pose(p); c.update(tt); } } }
const px = p => { const q = p.clone().project(camera); return [Math.round((q.x + 1) / 2 * W), Math.round((1 - q.y) / 2 * H)]; };
function cam(pos, look, fov) { camera.fov = fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.copy(pos); camera.lookAt(look); camera.updateMatrixWorld(); }

FACES.gritoAlegre = { eyes: 'big', brows: 0.25, browY: -26, mouth: 'open' };
/** Boca de grito contento más grande (misma "D" de 'grin'), dibujada en el lienzo vacío de la boca 'marcaXL'. */
function bocaGrande(c, k) {
  let hecho = false;
  c.parts.head.traverse(o => {
    if (hecho || !o.isMesh || !o.material.map || !o.material.map.image || o.material.depthWrite !== false) return;
    const cv = o.material.map.image; if (!cv.getContext) return;
    const g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data;
    let a = 0; for (let i = 3; i < d.length; i += 64) a += d[i]; if (a > 0) return;
    const C4 = LOOK4.cara, INK = '#1c1a20', MY = 378, cx = 256, w = 62, h = 56, y0 = MY - 26;
    g.save(); g.translate(256, C4.bocaY); g.scale(k, k); g.translate(-256, -MY);
    g.beginPath(); g.moveTo(cx - w, y0); g.lineTo(cx + w, y0); g.quadraticCurveTo(cx + w * 0.92, y0 + h * 1.3, cx, y0 + h * 1.14); g.quadraticCurveTo(cx - w * 0.92, y0 + h * 1.3, cx - w, y0); g.closePath();
    g.fillStyle = INK; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineWidth = 12; g.fill(); g.stroke(); g.save(); g.clip();
    g.fillStyle = '#e0453a'; g.beginPath(); g.ellipse(cx, y0 + h * 1.02, w * 0.62, h * 0.48, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.restore(); o.material.map.needsUpdate = true; hecho = true;
  });
  DEBUG.boca = hecho;
}
// luz como la de los escenarios de día (luz() de pueblo.js, con el ajuste v4)
function luzDia(conSombra = false) {
  const hemi = new THREE.HemisphereLight(0xdcefff, 0xa9c48a, 1.75), sun = new THREE.DirectionalLight(0xfff0d2, 1.75);
  if (V4) { hemi.intensity *= LOOK4.luz.hemi; hemi.groundColor.multiplyScalar(LOOK4.luz.suelo); sun.intensity *= LOOK4.luz.sol; }
  sun.position.set(-6, 10, 7).normalize().multiplyScalar(26); sun.castShadow = conSombra;
  if (conSombra) { sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 60 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 5; }
  scene.add(hemi, sun);
}

if (CAPA === 'fondo') {
  const plz = plaza(scene, { cartel: LANG === 'en' ? 'KIOSK' : 'KIOSCO' }); plz.activar();
  const kio = plz.group.children.find(o => o.isGroup && Math.abs(o.position.x - 5.3) < 0.01 && Math.abs(o.position.z + 1.4) < 0.01);
  if (kio) { kio.position.set(num('kx', 6.2), 0, num('kz', -6.5)); kio.rotation.y = num('kry', -0.3); }
  // la fila de casas del lado de la cámara (z = 16) se esconde: la cámara mira la plaza desde afuera, con teleobjetivo
  let ocultas = 0; if (num('sinfrente', 1)) plz.group.children.forEach(o => { if (o.position.z > num('zcorte', 14.5) && Math.abs(o.position.x) < 30) { o.visible = false; ocultas++; } });
  DEBUG.ocultas = ocultas;
  plz.update(2.0); plz.follow(V(0, 0, -4));
  cam(V(num('px', 0), num('py', 1.6), num('pz', 7.5)), V(num('mx', 0), num('my', 2.2), num('mz', -6)), num('fov', 34));
} else {
  // ---------------- personajes, fondo transparente ----------------
  scene.background = null; luzDia(true);
  const lola = makeBlocky(LOOKS.lola); scene.add(lola.root);
  const alc = makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 });
  { const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });          // banda y medalla (como en itt_huss)
    alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
    alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
  const somb = sombreroDe(alc, 0x3a2a55); alc.parts.head.add(somb); somb.position.y = alc.dims.hH * 0.945;
  const pana = makeBlocky(LOOKS.panadero);
  scene.add(alc.root, pana.root);
  // vecinos de los costados (solo se ven en compu): chicos y enteros
  const LAT = [[LOOKS.vecino(2), 'wave', 'feliz'], [LOOKS.abuela, 'cheer', 'risa'], [LOOKS.vecino(5), 'cheer', 'risa'], [LOOKS.vecino(12), 'wave', 'feliz']].map(([lk, ac, cara]) => { const c = makeBlocky(lk); scene.add(c.root); c.setFace(cara); return [c, ac]; });
  const ACC = { wave: ANIM.wave, cheer: ANIM.cheer, idle: ANIM.idle };
  const T = num('t', 2.0);
  // Lola: festeja con los brazos arriba (la soga en las manos, colgando atrás), grito contento
  put(lola, 0, 0, num('lry', -0.12)); lola.setFace('gritoAlegre');
  put(alc, num('ax', 1.23), num('az', -4), num('ary', -0.45)); alc.setFace('risa');
  put(pana, num('nx', 2.0), num('nz', -7), num('nry', -0.5)); pana.setFace('feliz');
  const LP = [[num('lat1', -5.4), -18, 0.35], [num('lat2', -6.6), -19, 0.25], [num('lat3', 4.6), -18, -0.35], [num('lat4', 5.8), -19, -0.25]];
  LAT.forEach(([c], i) => put(c, LP[i][0], LP[i][1], LP[i][2]));
  const lolaPose = tt => ({ ...ANIM.cheer(tt), head: [num('hx', -0.06), 0, 0.06 * Math.sin(tt * 6.5)], mouth: 'marcaXL' });
  correr(T, [[lola, lolaPose], [alc, tt => ({ ...ANIM.wave(tt, 1.1), head: [0, 0.25, -0.08] })], [pana, tt => ({ ...ANIM.cheer(tt, 2.3) })],
    ...LAT.map(([c, ac], i) => [c, tt => ACC[ac](tt, i * 1.7)])]);
  bocaGrande(lola, num('bk', 1.6));
  if (num('soga', 1)) { const sL = sogaDe(lola, { color: 0xff5a7a, estela: 0 }); scene.add(sL.grupo); scene.updateMatrixWorld(true); sL.girar(num('f', 0.5), { vel: 0 }); }
  // Tito, la paloma, volando al lado de la cabeza de Lola
  if (num('tito', 1)) { const tito = paloma({ s: num('ts', 1.0), color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); scene.add(tito.g);
    if (Q.get('tdonde') === 'vuela') { tito.g.position.set(num('tx', -0.55), num('ty', 0.55), num('tz', 1.0)); tito.g.rotation.y = num('try', 1.2); tito.anim(T, { vuela: 1, aleteo: 9, mira: [0.15, -0.4] }); }
    else { tito.anim(T, { vuela: 0, mira: [0.15, num('tmira', -0.5)] }); scene.updateMatrixWorld(true); posar(tito, alc, Q.get('tdonde') || 'hombroL', { giro: num('tgiro', 0.5) }); } }
  scene.updateMatrixWorld(true);
  // cámara teleobjetivo: Lola grande, a la derecha del título
  cam(V(num('px', -0.26), num('py', 0.81), num('pz', 12.8)), V(num('mx', -0.26), num('my', 0.81), num('mz', 0)), num('fov', 14));
  const top = new THREE.Box3().setFromObject(lola.root);
  DEBUG.lola = { manos: px(V(0, top.max.y, 0)), cabeza: px(lola.headTop(V())), cintura: px(V(0, lola.dims.leg, 0)), pies: px(V(0, 0, 0)) };
  DEBUG.alc = { cabeza: px(alc.headTop(V())), pies: px(alc.root.position) }; DEBUG.pana = { cabeza: px(pana.headTop(V())), pies: px(pana.root.position) };
  DEBUG.lat = LAT.map(([c]) => ({ cabeza: px(c.headTop(V())), pies: px(c.root.position) }));
}
renderer.render(scene, camera);
window.ready = true;
