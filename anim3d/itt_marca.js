// Imágenes de marca del canal (Pueblo Huss / Huss Town) hechas con el mismo motor que los episodios.
//   itt_marca.html?toma=perfil            primer plano de Lola gritando contenta, fondo amarillo liso
//   itt_marca.html?toma=banner&lang=es    la plaza: Lola salta la soga en el centro, vecinos mirando, cartel de ruta
// w/h por URL = tamaño del lienzo (la captura la hace un script aparte, de a un cuadro).
import * as THREE from 'three';
import { makeStage } from '/lib/kit.js';
import { makeBlocky, LOOKS, ANIM, FACES, LOOK4 } from '/lib/blocky.js';
import { plaza, cartelRuta, prepararRender } from '/lib/pueblo.js';
import { poseSaltar, sogaDe, perro } from '/lib/itt.js';

const Q = new URLSearchParams(location.search);
const num = (k, d) => Q.has(k) ? Number(Q.get(k)) : d;
const TOMA = Q.get('toma') || 'perfil', LANG = Q.get('lang') === 'en' ? 'en' : 'es';
const W = num('w', 1920), H = num('h', 1080);
document.body.style.width = W + 'px'; document.body.style.height = H + 'px';
await document.fonts.load('800 100px Montserrat'); await document.fonts.load('900 100px Montserrat');

const { renderer, scene, camera } = makeStage({ fov: 38 });
prepararRender(renderer);
renderer.setSize(W, H); camera.aspect = W / H; camera.updateProjectionMatrix();
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const put = (c, x, z, ry = 0, y = 0) => { c.root.visible = true; c.root.position.set(x, y, z); c.root.rotation.y = ry; return c; };
/** Simula el último segundo antes de t (coletas, mochila y resortes asentados). cast: [[personaje, t => pose]] */
function correr(t, cast) { for (let k = 30; k >= 0; k--) { const tt = t - k / 30; for (const [c, fn] of cast) { const p = fn(tt); if (p) c.pose(p); c.update(tt); } } }
// cara solo de esta escena: grito CONTENTO (la 'grito' del motor tiene cejas de enojo)
FACES.gritoAlegre = { eyes: 'big', brows: 0.25, browY: -26, mouth: 'open' };
FACES.gritoAlegre2 = { eyes: 'dot', brows: 0.2, browY: -20, mouth: 'open' };

/** Boca de grito contento más grande que la del motor (para que se lea a 48 px): la misma "D" de 'grin' con lengua,
 *  dibujada en el lienzo de la calcomanía de la boca (que el motor deja vacío para un nombre de boca que no conoce). */
function bocaGrande(c, k) {
  let hecho = false;
  c.parts.head.traverse(o => {
    if (hecho || !o.isMesh || !o.material.map || !o.material.map.image || o.material.depthWrite !== false) return;
    const cv = o.material.map.image; if (!cv.getContext) return;
    const g = cv.getContext('2d'), px = g.getImageData(0, 0, cv.width, cv.height).data;
    let a = 0; for (let i = 3; i < px.length; i += 64) a += px[i]; if (a > 0) return;     // los ojos tienen tinta: la boca, vacía
    const C4 = LOOK4.cara, INK = '#1c1a20', MY = 378, cx = 256;
    g.save(); g.translate(256, C4.bocaY); g.scale(k, k); g.translate(-256, -MY);
    const w = 62, h = 56, y0 = MY - 26;
    g.beginPath(); g.moveTo(cx - w, y0); g.lineTo(cx + w, y0); g.quadraticCurveTo(cx + w * 0.92, y0 + h * 1.3, cx, y0 + h * 1.14); g.quadraticCurveTo(cx - w * 0.92, y0 + h * 1.3, cx - w, y0); g.closePath();
    g.fillStyle = INK; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineWidth = 12; g.fill(); g.stroke(); g.save(); g.clip();
    g.fillStyle = '#e0453a'; g.beginPath(); g.ellipse(cx, y0 + h * 1.02, w * 0.62, h * 0.48, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.restore(); o.material.map.needsUpdate = true; hecho = true;
  });
  DEBUG.boca = hecho;
}
const lola = makeBlocky(LOOKS.lola); scene.add(lola.root);
const DEBUG = window.DEBUG = {};

if (TOMA === 'perfil') {
  const BG = Q.get('bg') || '#ffc23d';
  scene.background = new THREE.Color(BG); scene.fog = null;
  const hemi = new THREE.HemisphereLight(0xfff7ea, 0xd9b48a, num('amb', 2.0)), sun = new THREE.DirectionalLight(0xfff3df, num('sol', 1.7));
  sun.position.set(-3, 6, 7); scene.add(hemi, sun);
  const rim = new THREE.DirectionalLight(0xffffff, num('rim', 0.6)); rim.position.set(4, 3, -4); scene.add(rim);
  const cara = Q.get('cara') || 'gritoAlegre', T = num('t', 0.75);
  put(lola, 0, 0, num('ry', 0)); lola.setFace(cara);
  const head = [num('hx', -0.1), num('hy', 0), num('hz', 0.06)];
  const BOCA = Q.get('boca') || 'xl';
  correr(T, [[lola, tt => ({ ...ANIM.idle(tt), head, ...(BOCA === 'motor' ? {} : { mouth: 'marcaXL' }) })]]);
  lola.root.updateMatrixWorld(true);
  if (BOCA !== 'motor') bocaGrande(lola, num('bk', 1.25));
  // encuadre automático: la caja de la cabeza (con coletas) dentro del círculo inscripto
  const box = new THREE.Box3().setFromObject(lola.parts.head), c = box.getCenter(V()), corners = [];
  for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) corners.push(V(x, y, z));
  const fov = num('fov', 30); camera.fov = fov; camera.updateProjectionMatrix();
  const look = c.clone().add(V(0, num('dy', -0.02), 0)), target = num('r', 1.1);  // radio (en mitades del lado) que ocupa la cabeza
  let d = 2.0;
  for (let it = 0; it < 6; it++) {
    camera.position.set(look.x, look.y + num('cy', 0.03), look.z + d); camera.lookAt(look); camera.updateMatrixWorld();
    let rmax = 0; for (const p of corners) { const q = p.clone().project(camera); rmax = Math.max(rmax, Math.hypot(q.x, q.y)); }
    d *= rmax / target;
  }
  DEBUG.box = [box.min.toArray().map(v => +v.toFixed(3)), box.max.toArray().map(v => +v.toFixed(3))]; DEBUG.d = d;
} else {
  // ---------------- banner: la plaza ----------------
  const plz = plaza(scene, { cartel: LANG === 'en' ? 'KIOSK' : 'KIOSCO' });
  plz.activar();
  // el kiosco, más al fondo para que entre entero en el plano (en la plaza está en x 5,3 z -1,4)
  const kio = plz.group.children.find(o => o.isGroup && Math.abs(o.position.x - 5.3) < 0.01 && Math.abs(o.position.z + 1.4) < 0.01);
  if (kio) { kio.position.set(num('kx', 5.5), 0, num('kz', -5.2)); kio.rotation.y = num('kry', -0.35); }
  DEBUG.kiosco = !!kio;
  // rayuela de tiza en el piso, del lado de la cámara (llena el primer plano del banner)
  if (num('rayuela', 1)) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 1536; const g = cv.getContext('2d');
    const cel = 150, x0 = 256, filas = [[1], [2], [3, 4], [5], [6, 7], [8]], cols = ['#ffffff', '#ffe066', '#ff9ec0', '#9fe0ff', '#b8f2a0', '#ffffff', '#ffc66b', '#e0c3ff'];
    g.lineWidth = 16; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 96px Montserrat, sans-serif';
    let n = 0;
    filas.forEach((f, i) => { const y = cv.height - 60 - (i + 1) * cel;
      f.forEach((num0, j) => { const x = f.length === 1 ? x0 - cel / 2 : x0 - cel + j * cel; const c = cols[n++ % cols.length];
        g.strokeStyle = c; g.globalAlpha = 0.95; g.strokeRect(x, y, cel, cel); g.fillStyle = c; g.fillText(String(num0), x + cel / 2, y + cel / 2 + 4); }); });
    g.globalAlpha = 0.85; g.strokeStyle = '#ffe066'; g.beginPath(); g.arc(x0, 60 + 70, 70, Math.PI, 0); g.stroke();   // el "cielo" de la rayuela
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(num('rw', 1.9), num('rw', 1.9) * 3), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -PI / 2; m.rotation.z = num('rrz', 0.06); m.position.set(num('rx', 1.1), 0.004, num('rz', 3.4)); m.receiveShadow = true; scene.add(m);
  }
  const LINEAS = LANG === 'en' ? ['WELCOME TO', 'HUSS TOWN'] : ['BIENVENIDOS A', 'PUEBLO HUSS'];
  const cr = cartelRuta(LINEAS, { alto: num('calto', 0.55) });
  cr.group.scale.setScalar(num('cs', 0.6)); cr.group.position.set(num('cx', -1.78), 0, num('cz', 0.6)); cr.group.rotation.y = num('cry', 0.15); scene.add(cr.group);
  const LZ = { x: num('lx', 0), z: num('lz', -0.2) };
  put(lola, LZ.x, LZ.z, num('lry', 0)); const CARA = Q.get('cara') || 'gritoAlegre'; lola.setFace(CARA);
  const sL = sogaDe(lola, { color: 0xff5a7a }); scene.add(sL.grupo);
  const F = num('f', 0.06), VEL = 2.1, T = (3 + F) / VEL;
  const fase = tt => tt * VEL;
  // vecinos: [look, x, z, acción, cara]  — miran a Lola
  const ACC = { wave: ANIM.wave, cheer: ANIM.cheer, idle: ANIM.idle, listen: ANIM.listen, hip: ANIM.hipHands, talk: ANIM.talk };
  const VEC = [
    [LOOKS.abuela, -0.9, -1.9, 'idle', 'risa'],
    [LOOKS.vecino(5), 1.05, -1.6, 'cheer', 'risa'],
    [LOOKS.panadero, 2.05, -2.3, 'wave', 'feliz'],
    [LOOKS.vecino(8), 3.0, -1.5, 'listen', 'feliz'],
    // fuera de la zona segura (solo se ven en la tele / compu)
    [LOOKS.vecino(2), -4.4, -1.8, 'wave', 'feliz'],
    [LOOKS.nene(1), -5.2, -0.8, 'cheer', 'risa'],
    [LOOKS.cartero, 4.5, -2.0, 'idle', 'feliz'],
    [LOOKS.vecino(12), 5.4, -0.9, 'cheer', 'risa'],
  ].slice(0, num('nv', 99));
  const XL = CARA === 'gritoAlegre' ? { mouth: 'marcaXL' } : {};
  const cast = [[lola, tt => ({ ...poseSaltar(lola, fase(tt), tt, { h: 0.15 }), ...XL })]];
  VEC.forEach(([look, x, z, ac, cara], i) => {
    const c = makeBlocky(look); scene.add(c.root);
    const yaw = Math.atan2(LZ.x - x, LZ.z - z) * 0.75 + Math.atan2(0 - x, 10 - z) * 0.25;
    put(c, x, z, yaw); c.setFace(cara); cast.push([c, tt => ACC[ac](tt, i * 1.7)]);
  });
  // perro en primer plano, sentado, mirando a Lola y moviendo la cola
  let pe = null;
  if (num('perro', 1)) { pe = perro({ s: 1.3, color: 0xe0a64a, panza: 0xf6d9a0, orejas: 'caidas', collar: 0x3fa7d6, k: 0.3 }); scene.add(pe.g);
    pe.g.position.set(num('dx', 1.05), 0, num('dz', 1.0)); pe.g.rotation.y = num('dry', -0.8); }
  correr(T, cast);
  if (pe) pe.anim(T, { sit: num('sit', 0), wag: 1, mira: [num('dmu', 0.3), num('dmc', -0.6)] });
  if (XL.mouth) bocaGrande(lola, num('bk', 1.6));
  // el texto del cartel, un poco más luminoso (que no se apague con la sombra)
  cr.tabla.traverse(o => { if (o.isMesh && o.material.map) { o.material.emissive = new THREE.Color(0xffffff); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = num('ce', 0.3); o.material.needsUpdate = true; } });
  scene.updateMatrixWorld(true);
  sL.girar(fase(T), { vel: VEL });
  plz.update(T); plz.follow(V(0, 0, 0));
  camera.fov = num('fov', 36); camera.updateProjectionMatrix();
  camera.position.set(num('px', 0), num('py', 1.3), num('pz', 9.3)); camera.lookAt(V(num('mx', 0), num('my', 0.66), num('mz', -0.2))); camera.updateMatrixWorld();
  // dónde caen las cosas en pantalla (para verificar la zona segura)
  const px = p => { const q = p.clone().project(camera); return [Math.round((q.x + 1) / 2 * W), Math.round((1 - q.y) / 2 * H)]; };
  const hb = new THREE.Box3().setFromObject(lola.root), cb = new THREE.Box3().setFromObject(cr.tabla);
  DEBUG.lola = [px(V(hb.min.x, hb.max.y, LZ.z)), px(V(hb.max.x, hb.min.y, LZ.z))];
  DEBUG.cartel = [px(V(cb.min.x, cb.max.y, cb.max.z)), px(V(cb.max.x, cb.min.y, cb.min.z))];
}
renderer.render(scene, camera);
window.renderFrame = () => renderer.render(scene, camera);
window.DURATION = 1; window.ready = true;
