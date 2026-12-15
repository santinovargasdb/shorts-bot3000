// Personajes sueltos para las imágenes de reacción (parodias de miniaturas-meme). Fondo TRANSPARENTE: se componen con Pillow.
//   itt_reacciones.html?toma=tito | tito_risa | lola_risa | lola_sigma | cartero   (&w=&h=, más ajustes por URL)
import * as THREE from 'three';
import { makeBlocky, LOOKS, ANIM, FACES, LOOK4, V4, EASE, rbox, toy } from '/lib/blocky.js';
import { prepararRender, plaza, panaderia, PROPS } from '/lib/pueblo.js';
import { paloma, puestoAmasar, poseAmasarAbierto } from '/lib/itt.js';

const Q = new URLSearchParams(location.search);
const num = (k, d) => Q.has(k) ? Number(Q.get(k)) : d;
const TOMA = Q.get('toma') || 'tito', W = num('w', 1000), H = num('h', 1000);
document.body.style.width = W + 'px'; document.body.style.height = H + 'px';
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.setClearColor(0x000000, 0); prepararRender(renderer); document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(num('fov', 24), W / H, 0.05, 100);
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), DEBUG = window.DEBUG = {};
{ const hemi = new THREE.HemisphereLight(0xdcefff, 0xa9c48a, 1.75), sun = new THREE.DirectionalLight(0xfff0d2, 1.75);
  if (V4) { hemi.intensity *= LOOK4.luz.hemi; hemi.groundColor.multiplyScalar(LOOK4.luz.suelo); sun.intensity *= LOOK4.luz.sol; }
  sun.position.set(num('sx', -4), 8, 7); scene.add(hemi, sun);
  const rim = new THREE.DirectionalLight(Q.get('rimc') ? Number('0x' + Q.get('rimc')) : 0xffffff, num('rim', 0.5)); rim.position.set(4, 3, -4); scene.add(rim); }
function correr(t, c, fn) { for (let k = 30; k >= 0; k--) { const tt = t - k / 30; c.pose(fn(tt)); c.update(tt); } }
/** Encuadre: la caja del objeto (desde la altura ymin para arriba) entra en el cuadro con margen. */
function encuadrar(obj, { ymin = -1e9, margen = 1.15, dy = 0, dx = 0 } = {}) {
  obj.updateMatrixWorld(true); const b = new THREE.Box3();
  obj.traverseVisible(o => { if (o.isMesh) b.union(new THREE.Box3().setFromObject(o)); });   // solo lo visible (las alas plegadas/abiertas ocultas no cuentan)
  b.min.y = Math.max(b.min.y, ymin);
  const c = b.getCenter(V()), s = b.getSize(V()), half = THREE.MathUtils.degToRad(camera.fov / 2);
  const d = Math.max(s.y / 2 / Math.tan(half), s.x / 2 / (Math.tan(half) * camera.aspect)) * margen + s.z / 2;
  camera.position.set(c.x + dx, c.y + dy + num('cy', 0), c.z + d); camera.lookAt(c.x + dx, c.y + dy, c.z); camera.updateMatrixWorld();
}
const px = p => { const q = p.clone().project(camera); return [Math.round((q.x + 1) / 2 * W), Math.round((1 - q.y) / 2 * H)]; };
/** Busca la calcomanía de los OJOS (la que tiene tinta a la altura de los ojos) y devuelve { mesh, canvas }. */
function calcoOjos(c) {
  let r = null; const C4 = LOOK4.cara;
  c.parts.head.traverse(o => { if (r || !o.isMesh || !o.material.map || o.material.depthWrite !== false) return; const cv = o.material.map.image; if (!cv || !cv.getContext) return;
    const a = cv.getContext('2d').getImageData(256 + C4.ojoSep, C4.ojoY, 1, 1).data[3]; if (a > 0) r = { mesh: o, cv }; });
  return r;
}
function bocaGrande(c, k) {     // la "D" de 'grin', más grande, en el lienzo vacío de la boca 'marcaXL'
  c.parts.head.traverse(o => {
    if (!o.isMesh || !o.material.map || o.material.depthWrite !== false) return; const cv = o.material.map.image; if (!cv || !cv.getContext) return;
    const g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data; let a = 0; for (let i = 3; i < d.length; i += 64) a += d[i]; if (a > 0) return;
    const MY = 378, cx = 256, w = 62, h = 56, y0 = MY - 26;
    g.save(); g.translate(256, LOOK4.cara.bocaY); g.scale(k, k); g.translate(-256, -MY);
    g.beginPath(); g.moveTo(cx - w, y0); g.lineTo(cx + w, y0); g.quadraticCurveTo(cx + w * 0.92, y0 + h * 1.3, cx, y0 + h * 1.14); g.quadraticCurveTo(cx - w * 0.92, y0 + h * 1.3, cx - w, y0); g.closePath();
    g.fillStyle = '#1c1a20'; g.strokeStyle = '#1c1a20'; g.lineJoin = 'round'; g.lineWidth = 12; g.fill(); g.stroke(); g.save(); g.clip();
    g.fillStyle = '#e0453a'; g.beginPath(); g.ellipse(cx, y0 + h * 1.02, w * 0.62, h * 0.48, 0, 0, 2 * PI); g.fill(); g.restore(); g.restore(); o.material.map.needsUpdate = true; DEBUG.boca = true;
  });
}
FACES.serio = { eyes: 'dot', brows: -0.45, browY: 10, mouth: 'line' };
FACES.sorpresaAnteojos = { eyes: 'big', brows: 0.45, browY: -34, mouth: 'o' };

// ====================================================================================================================
// PACK 2 (12-dic): tomas nuevas. Las estáticas dejan el cuadro listo; las animadas definen window.frame(t) (t en segundos,
// llamar en orden, de a 1/fps) y window.DUR. Caras a medida: se dibuja TODA la cara en un lienzo propio que reemplaza la
// calcomanía de los ojos (y se apaga la de la boca), así no cambia nada de lib/.
const INK = '#1c1a20', C4 = LOOK4.cara, PIa = Math.PI;
const LOOK_ALC = { h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 };
FACES.asco = { eyes: 'half', brows: -0.7, browY: 14, mouth: 'frown' };
FACES.concentrado = { eyes: 'half', brows: -0.55, browY: 14, mouth: 'line' };
function caraMallas(c) { const sh = c.parts.head.children.find(o => !o.isMesh && o.children.some(m => m.isMesh && m.material && m.material.transparent));
  const [ojos, boca] = sh.children.filter(m => m.isMesh && m.material.transparent); return { ojos, boca }; }
function lienzo(draw) { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = INK; g.strokeStyle = INK; draw(g); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
/** Devuelve aplicar(): llamarlo después de cada update() para que la cara a medida quede puesta (tex = null -> cara vacía). */
function caraFija(c, tex) { const m = caraMallas(c); return () => { if (tex === null) { m.ojos.visible = false; m.boca.visible = false; } else { m.ojos.material.map = tex; m.boca.visible = false; } }; }
const SIDES = [[1, 256 + C4.ojoSep], [-1, 256 - C4.ojoSep]];
const DIB = {
  oval(g, k = 1, { brillo = true, dx = 0, dy = 0, kx = 1 } = {}) { for (const [, cx] of SIDES) { const rx = C4.ojoRx * k * kx, ry = C4.ojoRy * k; g.fillStyle = INK; g.beginPath(); g.ellipse(cx + dx, C4.ojoY + dy, rx, ry, 0, 0, 2 * PIa); g.fill();
    if (brillo) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx + dx - rx * 0.3, C4.ojoY + dy - ry * 0.42, rx * 0.3, rx * 0.3, 0, 0, 2 * PIa); g.fill(); } } g.fillStyle = INK; },
  cerrados(g, { forma = 'u', w = 19 } = {}) { g.lineWidth = w; for (const [, cx] of SIDES) { g.beginPath();
    if (forma === 'u') g.arc(cx, C4.ojoY - 16, 38, 0.18 * PIa, 0.82 * PIa); else if (forma === 'n') g.arc(cx, C4.ojoY + 34, 38, 1.18 * PIa, 1.82 * PIa);
    else if (forma === 'linea') { g.moveTo(cx - 36, C4.ojoY + 6); g.lineTo(cx + 36, C4.ojoY + 6); }
    else if (forma === 'apretados') { const s = cx > 256 ? -1 : 1; g.moveTo(cx - s * 34, C4.ojoY - 26); g.lineTo(cx + s * 30, C4.ojoY + 4); g.lineTo(cx - s * 34, C4.ojoY + 32); }
    g.stroke(); } },
  parpado(g, l = 0.5, k = 1) { for (const [, cx] of SIDES) { const rx = C4.ojoRx * k, ry = C4.ojoRy * k, top = C4.ojoY - ry + 2 * ry * l;
    g.save(); g.beginPath(); g.rect(cx - rx - 8, top, 2 * rx + 16, 2 * ry + 16); g.clip(); g.beginPath(); g.ellipse(cx, C4.ojoY, rx, ry, 0, 0, 2 * PIa); g.fill(); g.restore();
    g.lineWidth = 15; g.beginPath(); g.moveTo(cx - rx - 6, top + 1); g.lineTo(cx + rx + 6, top + 1); g.stroke(); } },
  cejas(g, ang = 0, dy = 0, { grosor = C4.cejaGrosor, largo = C4.cejaLargo, alza = 0 } = {}) { g.lineWidth = grosor;
    for (const [side, cx] of SIDES) { const by = C4.cejaY + dy - (side === 1 ? alza : 0), tl = ang * 26; g.beginPath(); g.moveTo(cx - side * largo * 1.06, by - tl); g.lineTo(cx + side * largo * 0.94, by + tl * 0.55); g.stroke(); } },
  lentes(g) { g.lineWidth = 11; for (const [, cx] of SIDES) { g.beginPath(); g.arc(cx, C4.ojoY, C4.ojoRy * 1.15, 0, 2 * PIa); g.stroke(); }
    g.beginPath(); g.moveTo(256 - C4.ojoSep + C4.ojoRy * 1.15, C4.ojoY - 6); g.lineTo(256 + C4.ojoSep - C4.ojoRy * 1.15, C4.ojoY - 6); g.stroke(); },
  boca(g, tipo, { k = 1, dx = 0, dy = 0 } = {}) { const cx = 256 + dx, y = C4.bocaY + dy; g.save(); g.translate(cx, y); g.scale(k * 0.85, k * 0.85); g.lineWidth = C4.bocaGrosor / 0.85;
    g.fillStyle = INK; g.strokeStyle = INK; g.beginPath();
    if (tipo === 'linea') { g.moveTo(-40, 0); g.lineTo(40, 0); g.stroke(); }
    if (tipo === 'lineaCorta') { g.moveTo(-26, 0); g.lineTo(26, 0); g.stroke(); }
    if (tipo === 'sonrisa') { g.arc(0, -52, 70, 0.22 * PIa, 0.78 * PIa); g.stroke(); }
    if (tipo === 'o') { g.ellipse(0, 4, 24, 30, 0, 0, 2 * PIa); g.fill(); g.fillStyle = '#e0453a'; g.beginPath(); g.ellipse(0, 10, 14, 16, 0, 0, 2 * PIa); g.fill(); }
    if (tipo === 'bostezo') { g.ellipse(0, 8, 30, 40, 0, 0, 2 * PIa); g.fill(); g.fillStyle = '#e0453a'; g.beginPath(); g.ellipse(0, 22, 18, 18, 0, 0, 2 * PIa); g.fill(); }
    if (tipo === 'gritoGrande') { g.moveTo(-78, -30); g.quadraticCurveTo(0, -44, 78, -30); g.quadraticCurveTo(70, 96, 0, 100); g.quadraticCurveTo(-70, 96, -78, -30); g.closePath(); g.fill();
      g.save(); g.clip(); g.fillStyle = '#e0453a'; g.beginPath(); g.ellipse(0, 86, 52, 34, 0, 0, 2 * PIa); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-60, -40, 120, 20); g.restore(); }
    if (tipo === 'carcajada') { g.moveTo(-82, -24); g.lineTo(82, -24); g.quadraticCurveTo(78, 90, 0, 96); g.quadraticCurveTo(-78, 90, -82, -24); g.closePath(); g.fill();
      g.save(); g.clip(); g.fillStyle = '#e0453a'; g.beginPath(); g.ellipse(0, 84, 56, 34, 0, 0, 2 * PIa); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-70, -30, 140, 18); g.restore(); }
    if (tipo === 'nerd') { g.moveTo(-50, -6); g.quadraticCurveTo(0, 22, 50, -6); g.stroke(); g.fillStyle = '#ffffff'; g.lineWidth = 9;
      for (const x of [-21, 1]) { g.beginPath(); g.rect(x, 8, 20, 30); g.fill(); g.stroke(); } }
    if (tipo === 'mueca') { g.moveTo(-46, 10); g.quadraticCurveTo(0, -6, 46, 14); g.stroke(); }
    if (tipo === 'man') {     // media sonrisa canchera con dientes (dibujada por nosotros)
      const path = () => { g.beginPath(); g.moveTo(-74, -14); g.quadraticCurveTo(0, 6, 88, -40); g.quadraticCurveTo(74, 48, 4, 52); g.quadraticCurveTo(-52, 50, -74, -14); g.closePath(); };
      path(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 13; g.stroke();
      g.save(); path(); g.clip(); g.lineWidth = 8; g.beginPath(); g.moveTo(-70, 6); g.quadraticCurveTo(0, 28, 86, -14); g.stroke();
      for (const x of [-38, -6, 26, 56]) { g.beginPath(); g.moveTo(x, -20); g.lineTo(x + 2, 60); g.stroke(); } g.restore(); }
    g.restore(); },
  bocaO(g, k = 1) { const cx = 256, y = C4.bocaY + 4; g.fillStyle = INK; g.beginPath(); g.ellipse(cx, y, 44 * k, 58 * k, 0, 0, 2 * PIa); g.fill();
    g.fillStyle = '#e0453a'; g.beginPath(); g.ellipse(cx, y + 26 * k, 28 * k, 22 * k, 0, 0, 2 * PIa); g.fill(); g.fillStyle = INK; },
  lentesGrandes(g) { g.lineWidth = 19; for (const [, cx] of SIDES) { g.beginPath(); g.roundRect(cx - 92, C4.ojoY - 80, 184, 160, 50); g.stroke(); }
    g.beginPath(); g.moveTo(256 - C4.ojoSep + 92, C4.ojoY - 20); g.quadraticCurveTo(256, C4.ojoY - 36, 256 + C4.ojoSep - 92, C4.ojoY - 20); g.stroke(); },
  pecas(g) { g.fillStyle = '#8a5a3a'; for (const [side, cx] of SIDES) for (const [dx, dy] of [[-18, 0], [4, 10], [24, -4], [-6, 22], [16, 26]]) { g.beginPath(); g.arc(cx + side * 10 + dx, C4.ojoY + 100 + dy, 5, 0, 2 * PIa); g.fill(); } g.fillStyle = INK; },
  lagrimas(g) { g.fillStyle = '#5fc6ff'; for (const [side, cx] of SIDES) { g.beginPath(); g.ellipse(cx + side * 46, C4.ojoY + 40, 12, 20, side * 0.3, 0, 2 * PIa); g.fill(); } g.fillStyle = INK; },
};
// Man Face ORIGINAL de Roblox (pedido explícito del usuario): la calcomanía real, bajada de la wiki (ver refs_reacciones/man_face_roblox_ORIGEN.txt)
const MANFACE = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = '/inthistown/refs_reacciones/man_face_roblox.png'; });
/** Pega la calcomanía original en el lienzo de la cara: ojos (y≈160 de 420 en el original) sobre los ojos de Lola, escala uniforme. */
function manFaceReal(g) { if (!MANFACE) return; const s = num('mfs', 1.2), ey = 160, cx = 202;
  g.drawImage(MANFACE, 256 - cx * s, C4.ojoY + num('mfy', 0) - ey * s, MANFACE.width * s, MANFACE.height * s); }
const CARAS = {
  cine: g => { DIB.cerrados(g, { forma: 'u' }); DIB.cejas(g, 0.35, -14); DIB.boca(g, 'lineaCorta'); },
  dormida: g => { DIB.cerrados(g, { forma: 'linea', w: 16 }); DIB.boca(g, 'bostezo', { k: 0.8 }); },
  despierta: g => { DIB.oval(g, 1.42, { brillo: true }); DIB.cejas(g, 0.25, -48, { grosor: 18 }); DIB.boca(g, 'lineaCorta'); },
  soy: (lentes) => g => { DIB.oval(g, 1.2); DIB.cejas(g, 0.5, -44); if (lentes) DIB.lentes(g); DIB.boca(g, 'gritoGrande', { k: 1.05 }); },
  nerd: g => { DIB.cerrados(g, { forma: 'n', w: 17 }); DIB.cejas(g, 0.15, -40, { alza: 14 }); DIB.lentes(g); DIB.boca(g, 'nerd'); },
  geeked: g => { DIB.cerrados(g, { forma: 'apretados', w: 19 }); DIB.cejas(g, 0.6, -24); DIB.boca(g, 'carcajada'); DIB.lagrimas(g); },
  locked: g => { DIB.parpado(g, 0.42, 0.95); DIB.cejas(g, -0.9, 30, { grosor: 24 }); DIB.boca(g, 'linea', { k: 0.85 }); },
  serio: g => { DIB.oval(g, 1, { brillo: true }); DIB.cejas(g, -0.25, 6); DIB.boca(g, 'linea', { k: 0.8 }); },
  man: g => { DIB.oval(g, 0.8, { brillo: false, dy: 16 }); DIB.cejas(g, -0.22, num('mcy', 26), { grosor: 38, largo: 48, alza: 18 }); DIB.boca(g, 'man', { k: num('mk', 1.45), dy: -4 }); },
  /** "Man Face" de Roblox, lo más fiel posible: cejas negras gruesas en diagonal (la izquierda baja hacia el centro, la derecha más alta),
   *  ojos negros ovalados sin brillo, sonrisa ancha torcida hacia arriba a la derecha, con la fila de dientes blancos. */
  roblox: g => { const Y = C4.ojoY + 14;
    g.fillStyle = INK; for (const [, cx] of SIDES) { g.beginPath(); g.ellipse(cx, Y, 24, 34, 0, 0, 2 * PIa); g.fill(); }
    g.lineCap = 'butt'; g.lineWidth = 40;
    const L = 256 - C4.ojoSep, R = 256 + C4.ojoSep;
    g.beginPath(); g.moveTo(L - 50, Y - 92); g.lineTo(L + 44, Y - 64); g.stroke();        // ceja izquierda (de la imagen): baja hacia el centro
    g.beginPath(); g.moveTo(R - 44, Y - 84); g.lineTo(R + 50, Y - 98); g.stroke();        // ceja derecha: alta, casi recta
    g.lineCap = 'round';
    const my = C4.bocaY - 10, path = () => { g.beginPath(); g.moveTo(256 - 112, my - 6); g.quadraticCurveTo(256 + 10, my + 14, 256 + 124, my - 40);
      g.quadraticCurveTo(256 + 108, my + 70, 256 + 4, my + 74); g.quadraticCurveTo(256 - 84, my + 70, 256 - 112, my - 6); g.closePath(); };
    path(); g.fillStyle = '#ffffff'; g.fill(); g.save(); path(); g.clip();
    g.fillStyle = INK; g.beginPath(); g.moveTo(256 - 120, my + 36); g.quadraticCurveTo(256, my + 52, 256 + 130, my + 14); g.lineTo(256 + 130, my + 90); g.lineTo(256 - 120, my + 90); g.fill();   // sombra de abajo
    g.lineWidth = 8; for (const x of [-70, -30, 10, 50, 88]) { g.beginPath(); g.moveTo(256 + x, my - 30); g.lineTo(256 + x + 2, my + 44); g.stroke(); }
    g.restore(); g.lineWidth = 14; path(); g.stroke(); },
  soyO: (lentes) => g => { DIB.oval(g, 1.15); DIB.cejas(g, 0.55, -50, { grosor: 18 }); if (lentes) DIB.lentes(g); DIB.bocaO(g, num('bo', 1.6)); },
  nerd2: g => { DIB.oval(g, 1.25, { dy: -6 }); DIB.lentesGrandes(g); DIB.cejas(g, 0.2, -70, { grosor: 16 }); DIB.pecas(g);
    g.lineWidth = 16; g.beginPath(); g.moveTo(256 - 90, C4.bocaY - 26); g.quadraticCurveTo(256, C4.bocaY + 30, 256 + 90, C4.bocaY - 26); g.stroke();
    g.fillStyle = '#ffffff'; g.lineWidth = 8; for (const x of [-28, 2]) { g.beginPath(); g.rect(256 + x, C4.bocaY + 2, 26, 34); g.fill(); g.stroke(); } g.fillStyle = INK; },
  aburrida: g => { DIB.parpado(g, 0.5); DIB.cejas(g, 0, 10); DIB.boca(g, 'linea', { k: 0.8 }); },
  neutral: g => { DIB.oval(g, 1); DIB.cejas(g, 0, 0); DIB.boca(g, 'linea', { k: 0.85 }); },
  miente: g => { DIB.oval(g, 1, { dx: 22 }); DIB.cejas(g, 0.1, -10, { alza: 18 }); DIB.boca(g, 'sonrisa', { k: 0.8 }); },
  asco: g => { DIB.parpado(g, 0.45); DIB.cejas(g, -0.7, 18); DIB.boca(g, 'mueca'); },
};
/** Dedo índice: un bloquecito que sale de la punta del brazo (los brazos de bloque no tienen dedos). */
function dedo(c, lado = 'R', { largo = 0.55, ancho = 0.3 } = {}) { const D = c.dims, w = D.armW * ancho, l = D.armW * largo;
  const m = rbox(w, l, w, c.look.skin, { y: -l / 2 + 0.004, z: D.dep * 0.18, r: w * 0.3 }); c.parts['hand' + lado].add(m); return m; }
/** Mano ☝️ sin ambigüedad: puño (bloque de piel) + índice en el borde de adelante, pegado al lado de la cara, + pulgar cruzado al frente
 *  + rayitas de los dedos doblados. lado: 'R'|'L'; haciaCara: +1/-1 = de qué lado (x local) va el índice. */
function manoIndice(c, lado = 'R', { haciaCara = 1 } = {}) { const D = c.dims, A = D.armW, h = c.parts['hand' + lado], sk = c.look.skin;
  const dk = new THREE.Color(sk).multiplyScalar(0.72).getHex();
  h.add(rbox(A * 1.02, A * 0.62, D.dep * 1.02, sk, { y: -A * 0.28, r: A * 0.12 }));                                         // puño
  h.add(rbox(A * 0.27, A * 0.95, A * 0.27, sk, { x: haciaCara * A * 0.3, y: -A * 0.55 - A * 0.42, z: D.dep * 0.3, r: A * 0.1 }));   // índice
  h.add(rbox(A * 0.5, A * 0.22, A * 0.22, sk, { x: -haciaCara * A * 0.08, y: -A * 0.42, z: D.dep * 0.55, r: A * 0.08 }));     // pulgar al frente
  for (let i = 0; i < 2; i++) h.add(rbox(A * 0.02, A * 0.3, 0.004, dk, { x: -haciaCara * A * (0.05 + i * 0.22), y: -A * 0.3, z: D.dep * 0.515, shadow: false }));
}
const camSet = (p, l) => { camera.position.set(num('camx', p[0]), num('camy', p[1]), num('camz', p[2])); camera.lookAt(num('lx', l[0]), num('ly', l[1]), num('lz', l[2])); camera.updateMatrixWorld(); };
const bustoDe = (c, extra = {}) => encuadrar(c.root, { ymin: num('ymin', 0.55) * c.dims.leg + num('ymin2', 0.5), margen: num('m', 1.08), dy: num('dy', 0), ...extra });
function exportarCabeza(c) { const hc = new THREE.Vector3(); c.parts.head.getWorldPosition(hc); hc.y += c.dims.hH * 0.5; DEBUG.cabeza = px(hc); DEBUG.tope = px(c.headTop(V()));
  // ojos y boca proyectados (para calzar con una referencia en la composición)
  const D = c.dims, fs = D.hW * C4.tam, fy = D.hH * C4.centro, z = D.hD / 2;
  DEBUG.ojos = px(c.parts.head.localToWorld(V(0, fy + (256 - C4.ojoY) / 512 * fs, z))); DEBUG.boca = px(c.parts.head.localToWorld(V(0, fy + (256 - C4.bocaY) / 512 * fs, z))); }
/** Personaje quieto con cara a medida (o integrada) y pose; vuelve el personaje ya asentado. */
function quieto(look, { cara = null, face = 'neutral', pose, ry = 0, t = 0.75, post = null }) {
  const c = makeBlocky(look); scene.add(c.root); c.root.rotation.y = num('ry', ry); c.setFace(face);
  const ap = cara === undefined ? null : (cara === false ? caraFija(c, null) : cara ? caraFija(c, lienzo(cara)) : null);
  correr(num('t', t), c, pose); if (ap) ap(); if (post) post(c); return c;
}
const NUEVA = {
  lola_miente() { const c = quieto(LOOKS.lola, { cara: CARAS.miente, ry: 0.5, pose: t => ({ ...ANIM.idle(t), armR: [-0.85, 0, -0.2], armL: [-0.1, 0, 0.1], head: [0.02, 0.15, -0.06] }) }); bustoDe(c); exportarCabeza(c); },
  lola_cine() { const az = num('az', 1.9); const c = quieto(LOOKS.lola, { cara: CARAS.cine, pose: t => ({ ...ANIM.idle(t), armL: [num('ax', -0.25), 0, az], armR: [num('ax', -0.25), 0, -az], head: [-0.06, 0, 0] }) });
    encuadrar(c.root, { ymin: num('ymin', 0.85) * c.dims.leg, margen: num('m', 1.08) }); exportarCabeza(c); },
  lola_aburrida() { const c = quieto(LOOKS.lola, { cara: CARAS.aburrida, ry: -0.35, pose: t => ({ ...ANIM.idle(t), armL: [0.05, 0, 0.05], armR: [0.05, 0, -0.05], head: [0.05, 0.3, 0.04] }) }); bustoDe(c); exportarCabeza(c); },
  lola_live() { const sin = num('sincara', 0) > 0; const c = quieto(LOOKS.lola, { cara: num('manface', 0) ? manFaceReal : sin ? false : CARAS.neutral, pose: t => ({ ...ANIM.idle(t), head: [0.02, 0, 0.0] }) }); bustoDe(c); exportarCabeza(c); },
  lola_geeked() { const c = quieto(LOOKS.lola, { cara: CARAS.geeked, ry: 0.15, pose: t => ({ ...ANIM.idle(t), armL: [-0.3, 0, 0.35], armR: [-0.3, 0, -0.35], head: [-0.32, 0.1, 0.22], torso: [-0.1, 0, 0.05] }) }); bustoDe(c); exportarCabeza(c); },
  lola_locked() { const c = quieto(LOOKS.lola, { cara: CARAS.locked, pose: t => ({ ...ANIM.idle(t), head: [0.16, 0, 0], armL: [0, 0, 0.02], armR: [0, 0, -0.02] }) }); bustoDe(c); exportarCabeza(c); },
  soy_lola() { const c = quieto(LOOKS.lola, { cara: CARAS.soy(false), ry: num('ry', 0.55), pose: t => ({ ...ANIM.idle(t), armL: [num('ax', -1.55), 0, num('az', -0.1)], armR: [-0.5, 0, -0.35], head: [-0.15, -0.25, 0.08], lean: 0.12 }), post: c => dedo(c, 'L') });
    encuadrar(c.root, { ymin: num('ymin', 0.6) * c.dims.leg, margen: num('m', 1.06) }); exportarCabeza(c); },
  soy_alc() { const c = quieto(LOOK_ALC, { cara: CARAS.soy(true), ry: num('ry', -0.55), pose: t => ({ ...ANIM.idle(t), armR: [num('ax', -1.55), 0, num('az', 0.1)], armL: [-0.5, 0, 0.35], head: [-0.15, 0.25, -0.08], lean: 0.12 }), post: c => dedo(c, 'R') });
    encuadrar(c.root, { ymin: num('ymin', 0.6) * c.dims.leg, margen: num('m', 1.06) }); exportarCabeza(c); },
  cartero_erm() { const c = quieto({ ...LOOKS.cartero, anteojos: true }, { cara: CARAS.nerd, ry: num('ry', 0.2), pose: t => ({ ...ANIM.idle(t), armR: [num('ax', -2.55), 0, num('az', -0.12)], armL: [0.02, 0, 0.04], head: [-0.12, 0.08, 0.1], torso: [-0.04, 0, 0] }), post: c => dedo(c, 'R', { largo: 0.9, ancho: 0.24 }) });
    bustoDe(c, { margen: num('m', 1.05) }); exportarCabeza(c); },
  soy_frente() { const c = quieto(LOOKS.lola, { cara: CARAS.soyO(false), ry: num('ry', -0.35), pose: t => ({ ...ANIM.idle(t), head: [-0.12, -0.15, 0.1], armL: [0, 0, 0.05], armR: [0, 0, -0.05], lean: 0.05 }) });
    encuadrar(c.root, { ymin: c.dims.leg + c.dims.tor * 0.55, margen: num('m', 1.05) }); exportarCabeza(c); },
  soy_atras() { const c = quieto(LOOK_ALC, { cara: CARAS.soyO(true), ry: num('ry', -0.75), pose: t => ({ ...ANIM.idle(t), armR: [num('ax', -1.62), 0, num('az', 0.05)], armL: [-0.15, 0, 0.12], head: [-0.1, 0.15, -0.06], lean: 0.1 }),
    post: c => manoIndice(c, 'R', { haciaCara: 1 }) }); encuadrar(c.root, { ymin: num('ymin', 0.55) * c.dims.leg, margen: num('m', 1.05) }); exportarCabeza(c); },
  /** Soyjaks calcados de la referencia. rol=frente: cabeza de 3/4 a la derecha mirando arriba-derecha (alcaldesa, con anteojos).
   *  rol=atras: torso girado a la izquierda, brazo derecho extendido señalando a la izquierda, cabeza apenas inclinada (Lola). */
  soy_ref() { const frente = Q.get('rol') !== 'atras';
    if (frente) { const c = quieto(LOOK_ALC, { cara: CARAS.soyO(true), ry: num('ry', 0.3), pose: t => ({ ...ANIM.idle(0), head: [num('hx', -0.16), num('hy', 0.12), num('hz', 0.04)], armL: [num('flx', 0), num('fly', 0), num('flz', 0.03)], armR: [num('fax', 0), num('fay', 0), num('faz', -0.03)] }),
        post: c => { if (num('fax', 0)) manoIndice(c, 'R', { haciaCara: num('hc', 1) }); if (num('flx', 0)) manoIndice(c, 'L', { haciaCara: num('hcl', -1) }); } });
      encuadrar(c.root, { ymin: c.dims.leg + c.dims.tor * 0.5, margen: 1.1 }); exportarCabeza(c); }
    else { const c = quieto(LOOKS.lola, { cara: CARAS.soyO(false), ry: num('ry', -0.45), pose: t => ({ ...ANIM.idle(0), armR: [num('ax', -1.25), num('ay', 0), num('az', -0.75)], armL: [0, 0, 0.05], head: [num('hx', 0.02), num('hy', 0.3), num('hz', -0.1)], torso: [0, 0, 0] }),
      post: c => { manoIndice(c, 'R', { haciaCara: num('hc', 1) }); const k = num('armk', 1); c.parts.armR.scale.set(k, num('arml', 1), k); c.parts.armR.position.x += c.dims.armW * (1 - k) / 2 + num('ashx', 0) * c.dims.armW; c.parts.armR.position.y += num('ashy', 0.35) * c.dims.armW; if (Q.has('pdx')) { const d = new THREE.Vector3(num('pdx', -0.6), num('pdy', 0.6), num('pdz', -0.5)).normalize(); c.parts.armR.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d); } c.root.updateMatrixWorld(true); } });   // armk < 1: brazo más fino (como el dibujo)
      encuadrar(c.root, { ymin: c.dims.leg * 0.3, margen: 1.15 }); exportarCabeza(c); } },
  cartero_nerd() { const c = quieto({ ...LOOKS.cartero }, { cara: CARAS.nerd2, ry: num('ry', 0.12), pose: t => ({ ...ANIM.idle(t), armR: [num('ax', -0.25), 0, num('az', -2.88)], armL: [0, 0, 0.04], head: [-0.06, 0.05, 0.04] }),
    post: c => manoIndice(c, 'R', { haciaCara: num('hc', -1) }) });
    encuadrar(c.root, { ymin: c.dims.leg + c.dims.tor * num('yk', 0.45), margen: num('m', 1.04), dx: num('dx', 0) }); exportarCabeza(c); },
  /** Geeked vs locked in (Squid Game): Lola con la campera de jogging verde azulado, franjas crema en los hombros, cuello alto y remera blanca. */
  lola_squid() { const geek = Q.get('cara') !== 'locked', TEAL = 0x1d5c57, CREMA = 0xeee6d2;
    const look = { ...LOOKS.lola, shirt: TEAL, pants: TEAL, ropa: 'buzo', mangas: 'largas', mochila: null, shorts: false };
    const cara = geek ? (g => { DIB.cerrados(g, { forma: 'n', w: 19 }); DIB.cejas(g, 0.35, -26);
        const y = C4.bocaY - 30, path = () => { g.beginPath(); g.moveTo(256 - 110, y); g.quadraticCurveTo(256, y + 18, 256 + 110, y); g.quadraticCurveTo(256 + 96, y + 92, 256, y + 96); g.quadraticCurveTo(256 - 96, y + 92, 256 - 110, y); g.closePath(); };
        path(); g.fillStyle = '#ffffff'; g.fill(); g.save(); path(); g.clip(); g.fillStyle = INK; g.beginPath(); g.moveTo(256 - 120, y + 56); g.quadraticCurveTo(256, y + 72, 256 + 120, y + 56); g.lineTo(256 + 120, y + 120); g.lineTo(256 - 120, y + 120); g.fill();
        g.lineWidth = 6; for (const x of [-66, -33, 0, 33, 66]) { g.beginPath(); g.moveTo(256 + x, y); g.lineTo(256 + x, y + 60); g.stroke(); } g.restore(); g.lineWidth = 13; path(); g.stroke(); })
      : (g => { DIB.oval(g, 0.95, { brillo: true }); DIB.cejas(g, -0.95, 24, { grosor: 24 }); DIB.boca(g, 'linea', { k: 0.85 }); });
    const c = quieto(look, { cara, pose: t => ({ ...ANIM.idle(t * 0), head: [0, 0, 0], armL: [0, 0, 0.03], armR: [0, 0, -0.03], torso: [0, 0, 0], hips: [0, 0, 0] }),
      post: c => { const D = c.dims, T = c.parts.torso;
        T.add(rbox(D.hW * 0.62, D.tor * 0.1, D.dep * 0.62, TEAL, { y: D.tor + D.tor * 0.03, r: 0.01 }));                         // cuello alto
        T.add(rbox(D.hW * 0.4, D.tor * 0.08, 0.006, CREMA, { y: D.tor - D.tor * 0.02, z: D.dep / 2 + 0.003, shadow: false }));     // remera blanca asomando
        T.add(rbox(0.008, D.tor * 0.14, 0.004, 0xd0d0d0, { y: D.tor - D.tor * 0.02, z: D.dep / 2 + 0.006, shadow: false }));       // cierre
        for (const sx of [-1, 1]) T.add(rbox(D.torW * 0.36, D.tor * 0.09, D.dep * 1.02, CREMA, { x: sx * D.torW * 0.32, y: D.tor - D.tor * 0.1, r: 0.006 }));   // franjas del torso
        for (const k of ['L', 'R']) c.parts['arm' + k].add(rbox(D.armW * 1.03, D.armW * 0.42, D.dep * 1.03, CREMA, { y: D.armW * 0.5 - D.armW * 0.25, r: 0.006 })); } });
    encuadrar(c.root, { ymin: c.dims.leg + c.dims.tor * 0.45, margen: num('m', 1.12) }); exportarCabeza(c); },
  tito_34() { const tito = paloma({ s: 1, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); scene.add(tito.g); tito.anim(1.0, { vuela: 0, mira: [num('mira', 0.1), 0] });
    tito.hd.rotation.z = 0; tito.hd.rotation.y = num('hy', 0); tito.g.rotation.y = num('ry', 0.65); encuadrar(tito.g, { margen: num('m', 1.12) }); },
  tito_reojo() { const tito = paloma({ s: 1, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); scene.add(tito.g); tito.anim(1.0, { vuela: 0, mira: [0, 0] });
    tito.g.rotation.y = num('ry', -1.25); tito.hd.rotation.set(num('hx', -0.12), num('hy', 1.15), 0);
    if (num('lid', 1)) { const col = new THREE.Color(0xb9c1cf).multiplyScalar(0.92).getHex(); for (const sx of [-1, 1]) tito.hd.add(rbox(0.024, 0.022 * num('lidh', 1), 0.046, col, { x: sx * 0.05, y: 0.058 + 0.02 - 0.011 * num('lidh', 1) + 0.002, z: 0.021, r: 0.004, shadow: false })); }
    encuadrar(tito.g, { margen: num('m', 1.12), ymin: num('ymin', -1e9) }); },
  panadero() {
    const pz = panaderia(scene, {}); const c = makeBlocky(LOOKS.panadero); scene.add(c.root); c.setFace('concentrado');
    const P = { x: num('px', -1.55), z: num('pz', 0.7) }; c.root.position.set(P.x, 0, P.z);
    const pu = puestoAmasar(c, {}); pu.colocar(P.x, P.z, 0); scene.add(pu.grupo); const pr = num('p', 0.75);
    correr(num('t', 0.75), c, t => ({ ...poseAmasarAbierto(c, pr, t, { mira: 0.5 }), eyes: [0, -1] })); pu.masa.aplastar(pr);
    pz.follow(new THREE.Vector3(P.x, 0, P.z)); pz.update(1);
    camSet([P.x + 0.45, 1.42, P.z + 3.25], [P.x + 0.05, 0.98, P.z + 0.2]); exportarCabeza(c); },
};
// ---------- animadas ----------
const ANIMADAS = {
  /** Aw hell nah: mira a cámara, pone cara de asco, se da vuelta y se va caminando hacia la fuente. */
  hellnah() {
    const pz = plaza(scene, {}); const c = makeBlocky(LOOKS.lola); scene.add(c.root); const P0 = pz.anchors.lola.clone();
    camSet([P0.x + 0.25, 0.86, P0.z + 3.1], [P0.x, 0.62, P0.z - 0.6]); pz.follow(P0);
    const DUR = window.DUR = num('dur', 2.8); let last = 1e9;
    window.frame = t => { const u = t % DUR; if (u < last) c.snap(); last = u; pz.update(t + 3);
      c.setFace(u < 0.25 ? 'neutral' : 'asco');
      const giro = EASE.inOut((u - 0.55) / 0.4), d = Math.max(0, u - 0.9) * 1.35;
      c.root.position.set(P0.x, 0, P0.z - d); c.root.rotation.y = giro * PIa;
      const base = u < 0.9 ? { ...ANIM.idle(t), head: [u < 0.25 ? 0 : 0.08, 0, u < 0.25 ? 0 : -0.08], armL: [0, 0, 0.04], armR: [0, 0, -0.04] } : { ...ANIM.step(c, d), head: [0.02, 0, 0] };
      if (u >= 0.55 && u < 0.9) Object.assign(base, ANIM.step(c, (u - 0.55) * 0.5, { swing: 0.25 }));
      c.pose(base); c.update(t); renderer.render(scene, camera); };
  },
  /** This is fine: Lola sentada en un banco con una taza; el pueblo desaparece pedazo a pedazo detrás (al final se va el piso). */
  estabien() {
    camera.fov = num('fov', 34); camera.updateProjectionMatrix();
    const pz = plaza(scene, {}); const B = { x: num('bx', -1.2), z: num('bz', 2.4) };
    const banco = new THREE.Group(); scene.add(banco); PROPS.banco(banco, B.x, B.z, 0, 0xe8744f);
    const c = makeBlocky(LOOKS.lola); scene.add(c.root); const D = c.dims; const seat = 0.49;
    c.root.position.set(B.x + 0.05, seat - D.leg + D.dep * 0.5, B.z + 0.02);
    const ap = caraFija(c, lienzo(g => { DIB.oval(g, 1); DIB.cejas(g, 0.12, -6); DIB.boca(g, 'sonrisa', { k: 0.75 }); }));
    const taza = new THREE.Group(); taza.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 16), toy(0xffffff))); const asa = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.008, 6, 12), toy(0xffffff)); asa.position.x = 0.05; taza.add(asa);
    const cafe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.005, 16), toy(0x6b3f22)); cafe.position.y = 0.043; taza.add(cafe); scene.add(taza);
    // el pueblo: cada pieza de primer nivel desaparece en su momento (por zonas de 3 m); lo grande (piso, colinas) al final
    const piezas = [], hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
    const wp = new THREE.Vector3(), bb = new THREE.Box3(), sz = new THREE.Vector3();
    for (const o of [...pz.group.children]) { if (o.isLight) continue; bb.setFromObject(o); if (bb.isEmpty()) continue; bb.getSize(sz); o.getWorldPosition(wp); bb.getCenter(wp);
      const grande = Math.max(sz.x, sz.z) > 12; const cx = Math.round(wp.x / 3.5), cz = Math.round(wp.z / 3.5);
      const tv = grande ? num('tpiso', 2.55) : 0.35 + 2.0 * hash(cx, cz); piezas.push({ o, tv, s0: o.scale.clone(), p: wp.clone(), grande }); }
    // poofs de cubitos blancos (uno por zona)
    const zonas = new Map(); for (const q of piezas) if (!q.grande) { const k = q.tv.toFixed(4); if (!zonas.has(k)) zonas.set(k, { tv: q.tv, p: q.p.clone().setY(Math.max(0.4, q.p.y)) }); }
    const pmat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, roughness: 0.8, depthWrite: false });
    const poofs = [...zonas.values()].map(z => { const g = new THREE.Group(); for (let i = 0; i < 8; i++) g.add(rbox(0.45, 0.45, 0.45, pmat, { r: 0.16, shadow: false })); g.position.copy(z.p); scene.add(g); return { g, tv: z.tv }; });
    pz.follow(new THREE.Vector3(B.x, 0, B.z - 2));
    camSet([B.x + 0.12, 0.98, B.z + 2.15], [B.x - 0.02, 0.9, B.z - 2]);
    const DUR = window.DUR = num('dur', 3.4); let last = 1e9;
    const sorbo = u => Math.max(0, Math.sin(PIa * Math.min(1, Math.max(0, (u - 1.2) / 1.1))));
    window.frame = t => { const u = t % DUR; if (u < last) c.snap(); last = u; pz.update(t + 3);
      for (const q of piezas) { const k = 1 - EASE.in(Math.min(1, Math.max(0, (u - q.tv) / 0.16))); q.o.visible = k > 0.002; if (q.o.visible) q.o.scale.copy(q.s0).multiplyScalar(q.grande ? 1 : Math.max(k, 0.002)); }
      for (const p of poofs) { const v = (u - p.tv) / 0.45; p.g.visible = v >= 0 && v < 1; if (!p.g.visible) continue; const e = EASE.out(v);
        p.g.children.forEach((m, i) => { const a = i / 8 * 2 * PIa; m.position.set(Math.cos(a) * 1.3 * e, 0.5 * Math.sin(i * 1.7) * e + 0.4 * e, Math.sin(a) * 1.3 * e); m.scale.setScalar(1.6 - 1.2 * v); }); pmat.opacity = 0.9 * (1 - v); }
      const s = sorbo(u);
      c.pose({ ...ANIM.idle(t), legL: [-PIa / 2 + 0.06, 0, 0.04], legR: [-PIa / 2 + 0.1, 0, -0.04], armR: [-1.05 - 0.75 * s, 0, 0.32 + 0.1 * s], armL: [num('alx', -0.3), 0, num('alz', 0.1)], head: [0.02 + 0.1 * s, 0.03 * Math.sin(t), 0.04], torso: [-0.03, 0, 0] });
      c.update(t); ap();
      const h = new THREE.Vector3(); c.hand('R', h); const hl = new THREE.Vector3(); c.hand('L', hl); taza.position.copy(h).lerp(hl, 0.0); taza.position.y += 0.02; taza.position.z += 0.05; taza.rotation.set(0, -0.4, -0.25 * s);
      renderer.render(scene, camera); };
  },
  /** Shaq: busto de Lola dormida (respira y cabecea) o despierta (ojos enormes, mira para todos lados). Fondo transparente. */
  shaq() {
    const desp = num('despierta', 0) > 0; const c = makeBlocky(LOOKS.lola); scene.add(c.root);
    const ap = caraFija(c, lienzo(desp ? CARAS.despierta : CARAS.dormida)); const apM = desp ? caraFija(c, lienzo(g => { DIB.oval(g, 1.42, { dx: 26 }); DIB.cejas(g, 0.25, -48, { grosor: 18 }); DIB.boca(g, 'lineaCorta'); })) : null;
    const apI = desp ? caraFija(c, lienzo(g => { DIB.oval(g, 1.42, { dx: -26 }); DIB.cejas(g, 0.25, -48, { grosor: 18 }); DIB.boca(g, 'lineaCorta'); })) : null;
    const poseD = t => { const r = Math.sin(t * 2 * PIa / 2.0); return { ...ANIM.idle(t * 0.3), head: [-0.3 + 0.06 * r, 0.05, 0.32 + 0.03 * r], torso: [-0.06, 0, 0.06], armL: [0.05, 0, 0.05], armR: [0.05, 0, -0.05], y: 0.004 * r }; };
    const poseA = t => ({ ...ANIM.idle(t), head: [0.05, 0.12 * Math.sign(Math.sin(t * PIa * 1.5)) * (Math.abs(Math.sin(t * PIa * 1.5)) > 0.2 ? 1 : 0), 0], lean: 0.1, armL: [-0.1, 0, 0.1], armR: [-0.1, 0, -0.1] });
    const pf = desp ? poseA : poseD; correr(0.75, c, pf); bustoDe(c, { margen: num('m', 1.15) });
    const DUR = window.DUR = num('dur', 2.0); let last = 1e9;
    window.frame = t => { const u = t % DUR; if (u < last) { c.snap(); } last = u; c.pose(pf(u)); c.update(u + 10);
      if (desp) { const ph = Math.sin(u * PIa * 1.5); (ph > 0.2 ? apM : ph < -0.2 ? apI : ap)(); } else ap();
      exportarCabeza(c); renderer.render(scene, camera); };
  },
  /** Giro de cabeza (Tony Stark): de perfil, gira la cabeza a cámara; tres tomas; en la tercera, la "man face". Fondo transparente. */
  giro() {
    const c = makeBlocky(LOOKS.lola); scene.add(c.root); c.root.rotation.y = -PIa / 2 + num('ry0', 0.12);
    const apS = caraFija(c, lienzo(CARAS.serio)), apM = caraFija(c, lienzo(num('vieja', 0) ? CARAS.man : num('dibujada', 0) ? CARAS.roblox : manFaceReal));
    const T1 = num('t1', 0.95), DUR = window.DUR = T1 * 2 + num('t3', 1.5);
    const poseT = v => { const e = EASE.out((v - 0.18) / 0.2); return { ...ANIM.idle(v + 2), armL: [0, 0, 0.03], armR: [0, 0, -0.03], head: [0.02, (PIa / 2 - 0.12) * 0.82 * e, 0], torso: [0, (PIa / 2 - 0.12) * 0.18 * e, 0] }; };
    correr(0.1, c, poseT); encuadrar(c.root, { ymin: num('ymin', 0.55) * c.dims.leg + num('ymin2', 0.5), margen: num('m', 1.3) });
    let lastS = -1;
    window.frame = t => { const u = t % DUR, s = u < T1 ? 0 : u < 2 * T1 ? 1 : 2, v = u - s * T1; if (s !== lastS) c.snap(); lastS = s;
      c.pose(poseT(v)); c.update(u + 5); (s === 2 ? apM : apS)(); DEBUG.toma = s; exportarCabeza(c); renderer.render(scene, camera); };
  },
};
if (NUEVA[TOMA]) NUEVA[TOMA]();
else if (ANIMADAS[TOMA]) { ANIMADAS[TOMA](); window.frame(0); }
else if (TOMA === 'tito' || TOMA === 'tito_risa') {
  const tito = paloma({ s: 1, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); scene.add(tito.g);
  const risa = TOMA === 'tito_risa';
  tito.anim(1.0, risa ? { vuela: 1, abre: num('abre', 1.25), mira: [num('mira', -0.45), 0] } : { vuela: 0, mira: [num('mira', 0.05), 0] });
  tito.hd.rotation.z = 0; tito.hd.rotation.y = 0;
  if (risa) {
    tito.cuerpo.rotation.x = num('cx', 0.25);
    for (const [pv, sx] of tito.alas) { pv.rotation.y = -sx * num('aly', 1.0); pv.rotation.x = num('alx', -0.3); pv.scale.setScalar(num('als', 1)); }
    // ojos cerrados de risa: los ojos negros quedan como rayitas y se apagan los blancos y el brillo
    tito.hd.children.forEach(m => { if (!m.isMesh) return; const hex = m.material.color.getHex(); if (hex === 0x1c1a20) { m.scale.y = 0.22; m.position.y += 0.004; } else if (hex === 0xffffff && m.position.y > 0.05) m.visible = false; });
  }
  tito.g.rotation.y = num('ry', 0);
  // sonrisa: una rayita curva debajo del pico (Tito no tiene boca en el motor)
  if (num('sonrisa', 1)) { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d');
    g.strokeStyle = '#1c1a20'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.arc(128, 10, 80, 0.2 * PI, 0.8 * PI); g.stroke();
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.03), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(0, 0.018, 0.049); tito.hd.add(m); }
  encuadrar(tito.g, { margen: num('m', 1.12), ymin: num('ymin', -1e9) });
} else {
  const look = TOMA === 'cartero' ? { ...LOOKS.cartero, anteojos: true } : LOOKS.lola;
  const c = makeBlocky(look); scene.add(c.root); c.root.rotation.y = num('ry', 0);
  let pose, cara;
  if (TOMA === 'lola_risa') { cara = 'risa'; pose = t => ({ ...ANIM.idle(t), armL: [num('ax', -1.0), 0, num('az', 1.25)], armR: [num('ax', -1.0), 0, -num('az', 1.25)], head: [num('hx', -0.15), 0, num('hz', 0.12)], mouth: 'marcaXL' }); }
  else if (TOMA === 'lola_sigma') { cara = 'serio'; pose = t => ({ ...ANIM.idle(t), armL: [num('ax', -2.55), -num('ay', 0), -num('az', 0.42)], armR: [num('ax', -2.55), num('ay', 0), num('az', 0.42)], head: [num('hx', 0.22), 0, 0], lean: num('lean', 0.08) }); }
  else { cara = 'sorpresaAnteojos'; pose = t => ({ ...ANIM.idle(t), armL: [num('ax', -0.35), 0, num('az', 2.15)], armR: [num('ax', -0.35), 0, -num('az', 2.15)], head: [num('hx', 0.25), 0, num('hz', 0.05)], lean: num('lean', 0.06) }); }
  c.setFace(cara); correr(num('t', 0.75), c, pose);
  if (TOMA === 'lola_risa') bocaGrande(c, num('bk', 1.6));
  if (TOMA === 'lola_sigma') {          // ojos rojos que brillan (se pintan en la calcomanía de los ojos y se hacen emisivos)
    const e = calcoOjos(c); DEBUG.ojos = !!e;
    if (e) { const g = e.cv.getContext('2d'), C4 = LOOK4.cara;
      for (const sx of [-1, 1]) { const x = 256 + sx * C4.ojoSep, y = C4.ojoY;
        g.fillStyle = '#ff1a1a'; g.beginPath(); g.ellipse(x, y, C4.ojoRx * 0.8, C4.ojoRy * 0.62, 0, 0, 2 * PI); g.fill();
        g.fillStyle = '#ffd0c0'; g.beginPath(); g.ellipse(x, y, C4.ojoRx * 0.25, C4.ojoRy * 0.2, 0, 0, 2 * PI); g.fill(); }
      e.mesh.material.map.needsUpdate = true; e.mesh.material.emissive = new THREE.Color(0xffffff); e.mesh.material.emissiveMap = e.mesh.material.map; e.mesh.material.emissiveIntensity = 0.9; e.mesh.material.needsUpdate = true; }
  }
  encuadrar(c.root, { ymin: num('ymin', 0.55) * c.dims.leg + num('ymin2', 0.5), margen: num('m', 1.08), dy: num('dy', 0) });
  // dónde caen los ojos (para el brillo rojo en Pillow): centro de la cabeza un poco arriba
  const hc = new THREE.Vector3(); c.parts.head.getWorldPosition(hc);
  DEBUG.cabeza = px(hc); DEBUG.tope = px(c.headTop(V()));
}
renderer.render(scene, camera);
window.ready = true;
