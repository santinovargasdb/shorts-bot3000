// Personajes de bloques para "inthistown", en el lenguaje de los avatares clásicos de las "historias de bloques":
// torso ancho y cuadrado (2x2x1), brazos y piernas de UN bloque recto (1x2x1) que giran solo desde el hombro y la
// cadera, cabeza chica con las esquinas redondeadas, cara plana y mínima pegada como calcomanía (ojos de óvalo,
// cejas finas, boca de una línea), ropa PINTADA sobre el bloque, pelo y gorros como piezas gruesas apoyadas encima.
// Plástico liso con el borde apenas biselado. Sin manos, sin dedos, sin zapatillas con forma, sin codos ni rodillas.
// Proporciones medidas sobre la referencia (9-dic): cabeza 20 % del alto, torso 39 %, piernas 39 %, ancho del torso
// = su alto, brazo = medio torso de ancho y un torso de largo, cabeza ~0,55 del ancho del torso.
//
//   const lola = makeBlocky(LOOKS.lola); scene.add(lola.root);
//   cada cuadro:  lola.root.position.set(x, 0, z); lola.root.rotation.y = giro;
//                 lola.setFace('picara'); lola.pose({ ...ANIM.idle(t), head: [0, 0.4, 0] }); lola.update(t);
//
// pose() NO mueve las piezas de golpe: fija el OBJETIVO, y update(t) lleva cada articulación hacia ahí con un
// resorte (aceleración, frenado y un rebote chico: los brazos llegan después que el cuerpo). El paso se suma aparte,
// exacto, con el pie de apoyo clavado al piso. update(t) además mueve lo secundario: coletas y llavero con inercia,
// mochila que rebota, parpadeo, respiración y el "pop" de la cara al cambiar de gesto.
//
// CORTES DE PLANO (un plano por frase): al cambiar de plano el personaje aparece en otra pose y otro lugar. Para que
// no se vea a los resortes acomodándose hay tres caminos, del más simple al más fino:
//   1) no hacer nada: update(t) detecta solo el "teletransporte" (más de 0,6 m o más de ~80° de giro en un cuadro, o
//      un salto de tiempo) y arranca asentado en la pose pedida;
//   2) c.snap() antes del pose/update del primer cuadro del plano: lo fuerza (para cortes sin cambio de lugar);
//   3) c.settle(t, tt => pose, 0.5): asienta y además recorre el medio segundo anterior en el lugar, así coletas,
//      mochila y brazos ya vienen en movimiento en el primer cuadro (para planos que arrancan en plena acción).
//
// Convención: el personaje mira a +z. L = SU izquierda (+x), R = su derecha (-x).
//   armL/armR/legL/legR/head/torso/hips: [x, y, z] en radianes. Brazo: x<0 = hacia adelante; armL z>0 y armR z<0 = se abre.
//   crouch 0..1 = se "agacha" aplastándose (no hay rodillas).  elbow*/knee*/foot* se aceptan y se ignoran (compatibilidad).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTex } from '/lib/kit.js';

// ---------- INTERRUPTOR DE ESTILO (lookdev 4, 9-dic-2026) ----------
// 'v3' = look aprobado (cabeza de cubo redondeado, cara dibujada, plástico mate pastel).
// 'v4' = "un poco más Roblox": cabeza CILÍNDRICA de bordes redondeados, cara mínima (puntos, cejas finas, boca chica),
//        plástico liso con brillo, luz con más degradé y sombras, colores más saturados (filtro de saturación al lienzo).
// Para cambiar el estilo de TODO el canal: cambiar ESTA línea. Para probar sin tocarla: abrir la página del episodio
// con ?estilo=v4 (o ?estilo=v3), p. ej. node capture.mjs --page "itt_perro_es.html?estilo=v4" --stills 3.
const ESTILO_DEFECTO = 'v4';
const _qEstilo = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('estilo'); } catch { return null; } })();
export const ESTILO = _qEstilo === 'v3' || _qEstilo === 'v4' ? _qEstilo : ESTILO_DEFECTO;
export const V4 = ESTILO === 'v4';
// ---------- PARÁMETROS DEL ESTILO v4 (todo lo ajustable del look en un solo lugar) ----------
// Cuerpo en "módulos" (1 módulo = ancho de un brazo v3). El alto total del personaje (look.h) se respeta siempre:
// U = h / (leg + tor + hH), así que si se cambian leg/tor/hH cambian las proporciones pero no la altura de la persona.
// Para probar sin tocar el archivo: ?estilo=v4&look4={"cara":{"ojoRx":40}} (JSON que se mezcla encima de esto).
export const LOOK4 = {
  // avatar clásico de 6 piezas (1 módulo = ancho de una pierna): piernas 1x2x1, torso 2x2x1, brazos 1x2x1 al ras del hombro,
  // cabeza cilíndrica de ~1,2 de diámetro y ~1,15 de alto apoyada directo sobre el torso
  cuerpo: {
    adulto: { leg: 2, tor: 2, torW: 2, dep: 1, armW: 1, arm: 2, hW: 1.2, hH: 1.15, hD: 1.2 },
    chico:  { leg: 2, tor: 2, torW: 2, dep: 1, armW: 1, arm: 2, hW: 1.3, hH: 1.22, hD: 1.3 },
  },
  bisel: 0.004,                 // radio del bisel de los bloques (multiplica a s = U/0,25): ~1,6 % del módulo = aristas vivas
  cabeza: { borde: 0.07, lados: 48 },   // chaflán de arriba y abajo (en altos de cabeza) y lados del cilindro
  faceta: 12,                   // lados de los accesorios cilíndricos (pelo, gorros): pocos polígonos
  // cara (lienzo de 512 = `tam` anchos de cabeza; centro del lienzo = `centro` altos de cabeza): ojos óvalos verticales con brillito
  cara: { tam: 0.9, centro: 0.5, ojoSep: 114, ojoY: 229, ojoRx: 31, ojoRy: 54, brillo: true, cejaY: 150, cejaGrosor: 20, cejaLargo: 36,
          bocaY: 380, bocaEsc: 0.85, bocaGrosor: 20 },
  material: { rough: 0.65, clearcoat: 0, clearcoatRough: 0.34 },     // plástico mate (clearcoat > 0 = barniz)
  luz: { hemi: 0.72, suelo: 0.7, sol: 1.25 },                        // multiplican la luz de cada escenario (pueblo.js)
  filtro: 'saturate(1.08)',                                          // filtro CSS del lienzo 3D ('' = ninguno)
  sombraContacto: 0.2,                                               // opacidad de la sombra blanda bajo los pies (0 = sin)
  blando: 0.12,                 // cuánto queda del aplastar/estirar y la inclinación blanda de v3 (0 = rígido, 1 = como v3)
};
(() => { try { const q = new URLSearchParams(globalThis.location?.search || '').get('look4'); if (!q) return;
  const mez = (a, b) => { for (const k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k]) mez(a[k], b[k]); else a[k] = b[k]; } };
  mez(LOOK4, JSON.parse(q)); } catch (e) { console.warn('look4 inválido', e); } })();
if (V4 && globalThis.document) {                       // colores más saturados: un filtro barato del compositor, solo al lienzo 3D
  const st = document.createElement('style'); if (LOOK4.filtro) { st.textContent = 'canvas { filter: ' + LOOK4.filtro + '; }'; document.head.appendChild(st); }
}

const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const hexOf = c => new THREE.Color(c).getHex();
const css = c => '#' + new THREE.Color(c).getHexString();
const tint = (c, k) => { const o = new THREE.Color(c); return k < 1 ? o.multiplyScalar(k).getHex() : o.lerp(new THREE.Color(0xffffff), k - 1).getHex(); };

// ---------- materiales y piezas ----------
const matCache = new Map();
/** Plástico liso: color pleno, brillo apenas (responde a la luz, sin contorno). */
const ROUGH = V4 ? LOOK4.material.rough : 0.6;
// v4: plástico liso con barniz (reflejo especular ancho y suave encima del color)
const plastic = p => V4 ? (LOOK4.material.clearcoat > 0 ? new THREE.MeshPhysicalMaterial({ clearcoat: LOOK4.material.clearcoat, clearcoatRoughness: LOOK4.material.clearcoatRough, ...p }) : new THREE.MeshStandardMaterial(p)) : new THREE.MeshStandardMaterial(p);
export function toy(color, extra = null) {
  if (extra) return plastic({ color, roughness: ROUGH, metalness: 0, ...extra });
  const k = hexOf(color);
  if (!matCache.has(k)) matCache.set(k, plastic({ color: k, roughness: ROUGH, metalness: 0 }));
  return matCache.get(k);
}
const latheCache = new Map();
/** Cilindro vertical con los bordes de arriba y abajo redondeados (la base en y=0). Geometría compartida por medida.
 *  phi: [inicio, largo] para un gajo (nuca de pelo); el gajo va de espaldas por defecto. */
export function rcylGeo(R, h, rr, phi = null, seg = 48) {
  rr = Math.min(rr, R * 0.999, h * 0.499);
  const k = [R, h, rr, phi ? phi.join(',') : '', seg].map(v => typeof v === 'number' ? v.toFixed(4) : v).join('|');
  if (latheCache.has(k)) return latheCache.get(k);
  const pts = perfil(R, h, rr, phi ? R * 0.86 : 0);
  let g = phi ? new THREE.LatheGeometry(pts, Math.max(4, Math.round(seg * phi[1] / TAU)), phi[0], phi[1]) : new THREE.LatheGeometry(pts, seg);
  if (seg < 24) { g = g.toNonIndexed(); g.computeVertexNormals(); }      // pocos lados: caras planas (facetado)
  latheCache.set(k, g); return g;
}
/** Perfil (r, y) de un cilindro de bordes redondeados, de abajo hacia arriba (r0 = radio de las puntas: 0 = cerrado). */
function perfil(R, h, rr, r0 = 0, y0 = 0) {
  const n = 9, pts = [new THREE.Vector2(r0, y0)];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(R - rr + rr * Math.cos(a), y0 + rr + rr * Math.sin(a))); }
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(R - rr + rr * Math.cos(a), y0 + h - rr + rr * Math.sin(a))); }
  pts.push(new THREE.Vector2(r0, y0 + h)); return pts;
}
/** Gajo del frente de una cabeza cilíndrica, separado `dr` de la superficie, con la calcomanía de la cara proyectada (u = ángulo,
 *  v = altura): la cara queda pegada también sobre los bordes redondeados. El origen queda a la altura yc (centro de la cara). */
function caraGeo(R, h, rr, dr, yc, fs) {
  const k = ['cara', R, h, rr, dr, yc, fs].map(v => typeof v === 'number' ? v.toFixed(5) : v).join('|');
  if (latheCache.has(k)) return latheCache.get(k);
  const th = Math.min(fs / R, Math.PI * 0.95), g = new THREE.LatheGeometry(perfil(R + dr, h + 2 * dr, rr + dr, 0, -dr), 40, -th / 2, th);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.atan2(p.getX(i), p.getZ(i)) * R + fs / 2) / fs, (p.getY(i) - yc + fs / 2) / fs);
  uv.needsUpdate = true; g.translate(0, -yc, 0);
  latheCache.set(k, g); return g;
}
/** Cilindro redondeado como malla (para cabezas, gorros y piezas del estilo v4). */
export function rcyl(R, h, color, { x = 0, y = 0, z = 0, rr = null, sz = 1, phi = null, shadow = true, seg = 48 } = {}) {
  const m = new THREE.Mesh(rcylGeo(R, h, rr ?? Math.min(R, h) * 0.25, phi, seg), color.isMaterial ? color : toy(color));
  m.position.set(x, y, z); m.scale.z = sz; m.castShadow = shadow; m.receiveShadow = true; return m;
}
const geoCache = new Map();
/** Caja de aristas redondeadas (geometría compartida por medida). Sin `r`, redondeo de decorado (22 % del lado menor). */
export function rbox(w, h, d, color, { x = 0, y = 0, z = 0, r = null, rx = 0, ry = 0, rz = 0, shadow = true } = {}) {
  let rad = Math.min(r ?? Math.min(w, h, d) * 0.12, Math.min(w, h, d) * 0.499);
  if (V4 && rad < Math.min(w, h, d) * 0.3) rad = Math.min(rad, Math.min(w, h, d) * 0.03);   // v4: aristas vivas (lo muy redondo a propósito, como nubes o pompones, queda)
  const k = [w, h, d, rad].map(v => v.toFixed(4)).join('|');
  if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, 3, rad));
  const m = new THREE.Mesh(geoCache.get(k), color.isMaterial || Array.isArray(color) ? color : toy(color));
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = shadow; m.receiveShadow = true;
  return m;
}
let _blob = null;
const blobMat = () => _blob ||= new THREE.MeshBasicMaterial({ transparent: true, opacity: LOOK4.sombraContacto, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4,
  map: canvasTex(128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(20,14,40,1)'); r.addColorStop(0.55, 'rgba(20,14,40,.55)'); r.addColorStop(1, 'rgba(20,14,40,0)'); g.clearRect(0, 0, 128, 128); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }) });
const pivot = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// ---------- caras: calcomanía plana y mínima (ojos + cejas en una, boca en otra), dibujada por código ----------
const INK = '#1c1a20', ROJO = '#e0453a';
// eyes: 'dot' | 'big' | 'half' | 'arc' (o [suIzquierda, suDerecha]); brows: inclinación (<0 enojo); browY: altura; raise: ceja levantada
export const FACES = {
  neutral:       { eyes: 'dot',  brows: 0,     browY: 0,   mouth: 'line' },
  feliz:         { eyes: 'dot',  brows: 0.12,  browY: -8,  mouth: 'smile' },
  picara:        { eyes: 'half', brows: -0.3,  browY: 4,   raise: 26, mouth: 'smirk' },
  enojada:       { eyes: 'dot',  brows: -0.85, browY: 22,  mouth: 'frown' },
  sorprendida:   { eyes: 'big',  brows: 0.2,   browY: -30, mouth: 'o' },
  aburrida:      { eyes: 'half', brows: 0,     browY: 14,  mouth: 'line' },
  grito:         { eyes: 'dot',  brows: -0.85, browY: 16,  mouth: 'open' },
  ojos_cerrados: { eyes: 'arc',  brows: null,  browY: 0,   mouth: 'smile' },
  risa:          { eyes: 'arc',  brows: null,  browY: 0,   mouth: 'grin' },
  guino:         { eyes: ['dot', 'arc'], brows: -0.2, browY: 4, raise: 22, mouth: 'smirk' },
  triste:        { eyes: 'dot',  brows: 0.7,   browY: 6,   mouth: 'frown' },
  hablando:      { eyes: 'dot',  brows: 0.1,   browY: -4,  mouth: 'talk' },
};
const EX = 138, EY = 236, BY = 158, MY = 378;               // separación de ojos, alturas de ojos, cejas y boca (lienzo de 512)
// v4: cara mínima como la del género: dos puntos negros GRANDES (ovalados, bien separados, a media altura), cejas cortas y
// gruesas en ángulo, boca chica de trazo grueso; risa con ojos "^ ^". Toda la cara en el tercio central de la cabeza.
const C4 = LOOK4.cara, EX4 = C4.ojoSep, EY4 = C4.ojoY, BY4 = C4.cejaY, MY4 = C4.bocaY, MK4 = C4.bocaEsc;
function drawEyes4(g, f, lid, lentes = false) {
  g.clearRect(0, 0, 512, 512); g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = INK; g.strokeStyle = INK;
  [1, -1].forEach((side, i) => {
    const cx = 256 + side * EX4, type = Array.isArray(f.eyes) ? f.eyes[i] : f.eyes;
    if (type === 'arc') { g.lineWidth = 19; g.beginPath(); g.moveTo(cx - 34, EY4 + 14); g.lineTo(cx, EY4 - 20); g.lineTo(cx + 34, EY4 + 14); g.stroke(); }
    else {
      const rx = C4.ojoRx * (type === 'big' ? 1.24 : 1), ry = C4.ojoRy * (type === 'big' ? 1.24 : 1), l = Math.max(type === 'half' ? 0.45 : 0, lid);
      if (l >= 0.93) { g.lineWidth = 16; g.beginPath(); g.moveTo(cx - rx, EY4 + 6); g.lineTo(cx + rx, EY4 + 6); g.stroke(); }
      else { const top = EY4 - ry + 2 * ry * l; g.save(); g.beginPath(); g.rect(cx - rx - 8, top, 2 * rx + 16, 2 * ry + 16); g.clip();
        g.beginPath(); g.ellipse(cx, EY4, rx, ry, 0, 0, TAU); g.fill();
        if (C4.brillo && l < 0.35) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx - rx * 0.3, EY4 - ry * 0.42, rx * 0.3, rx * 0.3, 0, 0, TAU); g.fill(); g.fillStyle = INK; }
        g.restore();
        if (l > 0.08) { g.lineWidth = 14; g.beginPath(); g.moveTo(cx - rx - 4, top + 1); g.lineTo(cx + rx + 4, top + 1); g.stroke(); } }
    }
    if (f.brows !== null && f.brows !== undefined) {
      const by = BY4 + (f.browY || 0) * 0.8 - (i === 0 ? (f.raise || 0) * 0.8 : 0), tl = f.brows * 26;
      g.lineWidth = C4.cejaGrosor; g.beginPath(); g.moveTo(cx - side * C4.cejaLargo * 1.06, by - tl); g.lineTo(cx + side * C4.cejaLargo * 0.94, by + tl * 0.55); g.stroke(); }
    if (lentes) { g.lineWidth = 11; g.beginPath(); g.arc(cx, EY4, C4.ojoRy * 1.15, 0, TAU); g.stroke(); }   // anteojos pintados en la cara
  });
  if (lentes) { g.lineWidth = 11; g.beginPath(); g.moveTo(256 - EX4 + C4.ojoRy * 1.15, EY4 - 6); g.lineTo(256 + EX4 - C4.ojoRy * 1.15, EY4 - 6); g.stroke(); }
}
function drawEyes(g, f, lid, lentes) {
  if (V4) return drawEyes4(g, f, lid, lentes);
  g.clearRect(0, 0, 512, 512); g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = INK; g.strokeStyle = INK;
  [1, -1].forEach((side, i) => {                         // i=0: su izquierda (a la derecha de la imagen)
    const cx = 256 + side * EX, type = Array.isArray(f.eyes) ? f.eyes[i] : f.eyes;
    if (type === 'arc') { g.lineWidth = 15; g.beginPath(); g.arc(cx, EY + 22, 30, Math.PI * 1.16, Math.PI * 1.84); g.stroke(); }
    else {
      const rx = type === 'big' ? 27 : 22, ry = type === 'big' ? 40 : 34, l = Math.max(type === 'half' ? 0.45 : 0, lid);
      if (l >= 0.93) { g.lineWidth = 13; g.beginPath(); g.moveTo(cx - rx - 4, EY + 6); g.lineTo(cx + rx + 4, EY + 6); g.stroke(); }
      else { const top = EY - ry + 2 * ry * l; g.save(); g.beginPath(); g.rect(cx - rx - 8, top, 2 * rx + 16, 2 * ry + 16); g.clip();
        g.beginPath(); g.ellipse(cx, EY, rx, ry, 0, 0, TAU); g.fill(); g.restore();
        if (l > 0.08) { g.lineWidth = 11; g.beginPath(); g.moveTo(cx - rx - 5, top + 1); g.lineTo(cx + rx + 5, top + 1); g.stroke(); } }
    }
    if (f.brows !== null && f.brows !== undefined) {     // ceja fina: el extremo de adentro baja con el enojo y sube con la tristeza
      const by = BY + (f.browY || 0) - (i === 0 ? (f.raise || 0) : 0), tl = f.brows * 34;
      g.lineWidth = 13; g.beginPath(); g.moveTo(cx - side * 40, by - tl); g.lineTo(cx + side * 36, by + tl * 0.55); g.stroke(); }
  });
}
function drawMouth(g, m) {
  g.clearRect(0, 0, 512, 512); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 14;
  if (V4) { const mk = m === 'open' ? 0.95 : m === 'o' ? 1.0 : m === 'grin' || m === 'talk' ? 0.8 : MK4; g.translate(256, MY4); g.scale(mk, mk); g.translate(-256, -MY); g.lineWidth = C4.bocaGrosor; }   // la misma boca, más chica y de trazo grueso
  const cx = 256, cy = MY; g.beginPath();
  if (m === 'line') { g.moveTo(cx - 44, cy); g.lineTo(cx + 44, cy); g.stroke(); }
  if (m === 'smile') { g.arc(cx, cy - 52, 70, 0.22 * Math.PI, 0.78 * Math.PI); g.stroke(); }
  if (m === 'smirk') { g.moveTo(cx - 46, cy + 8); g.quadraticCurveTo(cx + 10, cy + 26, cx + 58, cy - 22); g.stroke(); }
  if (m === 'frown') { g.arc(cx, cy + 50, 52, 1.25 * Math.PI, 1.75 * Math.PI); g.stroke(); }
  if (m === 'o') { g.ellipse(cx, cy + 2, 26, 33, 0, 0, TAU); g.fill(); g.fillStyle = ROJO; g.beginPath(); g.ellipse(cx, cy + 2, 16, 23, 0, 0, TAU); g.fill(); }
  if (m === 'talk') { g.ellipse(cx, cy, 30, 22, 0, 0, TAU); g.fill(); g.fillStyle = ROJO; g.beginPath(); g.ellipse(cx, cy + 2, 20, 12, 0, 0, TAU); g.fill(); }
  if (m === 'talk2') { g.moveTo(cx - 30, cy); g.lineTo(cx + 30, cy); g.stroke(); }
  if (m === 'grin' || m === 'open') {
    const w = m === 'open' ? 50 : 62, h = m === 'open' ? 70 : 52, y0 = cy - (m === 'open' ? 30 : 24);
    if (m === 'open') g.ellipse(cx, cy + 4, w, h / 2 + 6, 0, 0, TAU);
    else { g.moveTo(cx - w, y0); g.lineTo(cx + w, y0); g.quadraticCurveTo(cx + w * 0.9, y0 + h * 1.3, cx, y0 + h * 1.12); g.quadraticCurveTo(cx - w * 0.9, y0 + h * 1.3, cx - w, y0); g.closePath(); }
    g.fill(); g.lineWidth = 10; g.stroke(); g.save(); g.clip();
    g.fillStyle = ROJO; g.beginPath(); g.ellipse(cx, y0 + h * 1.0, w * 0.7, h * 0.5, 0, 0, TAU); g.fill(); g.restore();
  }
}
const texCache = new Map();
const eyesTex = (name, lid, lentes = false) => { const k = `e|${name}|${lid}|${lentes}`; if (!texCache.has(k)) texCache.set(k, canvasTex(512, g => drawEyes(g, FACES[name], lid, lentes))); return texCache.get(k); };
const mouthTex = m => { const k = 'm|' + m; if (!texCache.has(k)) texCache.set(k, canvasTex(512, g => drawMouth(g, m))); return texCache.get(k); };
const decal = (size, map) => new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));

// ---------- ropa pintada: textura del frente y la espalda del torso ----------
function torsoMats(o, shirt, pants) {
  const key = ['t', o.ropa, shirt, pants, o.delantal, o.mochila ? hexOf(o.mochila) : 0].join('|');
  if (texCache.has(key)) return texCache.get(key);
  const S = css(shirt), dk = css(tint(shirt, 0.78)), lt = css(tint(shirt, 1.35)), PT = css(pants), pdk = css(tint(pants, 0.8));
  const paint = back => canvasTex(256, g => {
    g.fillStyle = S; g.fillRect(0, 0, 256, 256); const R = (x, y, w, h, c, rad = 6) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, rad); g.fill(); };
    if (o.ropa === 'rayas') for (const y of [36, 100, 164, 228]) R(0, y, 256, 26, '#ffffff', 0);
    if (!back) {
      if (o.ropa !== 'buzo' && o.ropa !== 'overol') { g.fillStyle = o.ropa === 'camisa' ? lt : dk; g.beginPath(); g.moveTo(92, 0); g.lineTo(128, o.ropa === 'camisa' ? 44 : 26); g.lineTo(164, 0); g.fill(); }
      if (o.ropa === 'camisa') { R(124, 40, 8, 216, lt, 0); for (const y of [78, 128, 178, 228]) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, y, 7, 0, TAU); g.fill(); } R(160, 78, 50, 44, dk); }
      if (o.ropa === 'buzo') { R(60, 150, 136, 70, dk, 14); R(102, 0, 6, 70, '#ffffff', 3); R(148, 0, 6, 70, '#ffffff', 3); g.fillStyle = dk; g.beginPath(); g.ellipse(128, 0, 46, 22, 0, 0, TAU); g.fill(); }
      if (o.ropa === 'vestido') { R(0, 0, 256, 16, lt, 0); for (const y of [70, 120, 170]) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, y, 9, 0, TAU); g.fill(); } }
      if (o.ropa === 'overol') { R(0, 178, 256, 78, PT, 0); R(58, 70, 140, 130, PT, 10); R(64, 0, 24, 84, PT, 0); R(168, 0, 24, 84, PT, 0);
        for (const x of [76, 180]) { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x, 88, 11, 0, TAU); g.fill(); } R(96, 118, 64, 46, pdk, 6); R(96, 118, 64, 8, css(tint(pants, 1.35)), 3); }
      if (o.delantal !== undefined) { const c = css(o.delantal); R(50, 34, 156, 222, c, 10); R(72, 0, 14, 40, c, 0); R(170, 0, 14, 40, c, 0); R(50, 150, 156, 8, css(tint(o.delantal, 0.86)), 0); }
      if (o.mochila) { const c = css(tint(o.mochila, 0.85)); R(20, 0, 16, 150, c, 0); R(220, 0, 16, 150, c, 0); }
    } else {
      if (o.ropa === 'overol') { R(0, 178, 256, 78, PT, 0); g.strokeStyle = PT; g.lineWidth = 24; g.beginPath(); g.moveTo(76, 0); g.lineTo(150, 190); g.moveTo(180, 0); g.lineTo(106, 190); g.stroke(); }
      if (o.ropa === 'buzo') { g.fillStyle = dk; g.beginPath(); g.ellipse(128, 10, 70, 44, 0, 0, TAU); g.fill(); }
    }
  });
  const side = o.ropa === 'rayas' ? plastic({ map: canvasTex(64, g => { g.fillStyle = S; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ffffff'; for (const y of [9, 25, 41, 57]) g.fillRect(0, y, 64, 6.5); }), roughness: ROUGH }) : toy(shirt);
  const f = plastic({ map: paint(false), roughness: ROUGH }), b = plastic({ map: paint(true), roughness: ROUGH });
  const mats = [side, side, toy(shirt), toy(o.ropa === 'overol' ? pants : shirt), f, b];
  texCache.set(key, mats); return mats;
}

// ---------- cadena con inercia (coletas, llavero): partículas atadas que tiran hacia su pose de descanso ----------
function makeChain(parent, anchor, rest, { stiff = 0.1, damp = 0.1, grav = 0 } = {}) {
  const N = rest.length, segs = [], pts = [], prev = [], lens = [];
  const A = new THREE.Vector3(...anchor), R = rest.map(r => new THREE.Vector3(...r));
  for (let i = 0; i < N; i++) { const g = new THREE.Group(); parent.add(g); segs.push(g); pts.push(new THREE.Vector3()); prev.push(new THREE.Vector3());
    lens.push(R[i].distanceTo(i ? R[i - 1] : A)); }
  const a = new THREE.Vector3(), w = new THREE.Vector3(), v = new THREE.Vector3(), d = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let sc = 1;
  const place = () => {                                   // lleva cada tramo a apuntar a su partícula (en el marco del padre)
    a.copy(A);
    for (let i = 0; i < N; i++) { w.copy(pts[i]); parent.worldToLocal(w); segs[i].position.copy(a); d.copy(w).sub(a).normalize(); segs[i].quaternion.setFromUnitVectors(up, d); a.copy(w); }
  };
  return {
    segs, lens,
    reset() { for (let i = 0; i < N; i++) { parent.localToWorld(pts[i].copy(R[i])); prev[i].copy(pts[i]); } place(); },
    step(n) {
      sc = parent.getWorldScale(v).y;
      for (let s = 0; s < n; s++) for (let i = 0; i < N; i++) {
        const k = stiff * (1 - 0.22 * i);
        v.copy(pts[i]).sub(prev[i]).multiplyScalar(1 - damp); prev[i].copy(pts[i]); pts[i].add(v); pts[i].y -= grav;
        parent.localToWorld(w.copy(R[i])); pts[i].lerp(w, k);
        parent.localToWorld(a.copy(i ? R[i - 1] : A)); if (i) a.copy(pts[i - 1]);
        d.copy(pts[i]).sub(a); const L = d.length() || 1e-5; pts[i].copy(a).addScaledVector(d, lens[i] * sc / L);
      }
      place();
    },
  };
}

// ---------- looks ----------
const SKINS = [0xf5cfae, 0xe8b186, 0xc98a5c, 0x9a6540, 0xfbdcc0, 0x7a4a2e];
const SHIRTS = [0x4f8fe0, 0xf2685f, 0x6fc35a, 0xffc145, 0x9a82d6, 0x2ec4b6, 0xff9ec0, 0xf4f1ea, 0xe8744f, 0xd9b3ff];
const HAIRS = [0x4a3222, 0x241a2a, 0xe0b04a, 0x8a4a22, 0xd9d9e0, 0xb5482f, 0x5a3a26];
const PANTS = [0x2f3e5c, 0x4a4a55, 0x6b4f3a, 0x3d6aa8, 0x7a8a5a, 0xe9e4da];
export const LOOKS = {
  // Lola: dos coletas altas violetas (piezas gruesas, con gomitas amarillas), flequillo en mechones, remera amarilla con jardinero
  // corto turquesa pintado, curitas planas en las piernas, zapatillas coral, mochila naranja de bloque con llavero.
  lola: { h: 1.08, kid: true, skin: 0xf5cfae, shirt: 0xffd23a, pants: 0x14b8a6, shoes: 0xff5a7a, hair: 0x8b46e0, pelo: 'coletas', gomitas: 0xffd23a,
          ropa: 'overol', shorts: true, medias: 0xffffff, mochila: 0xff8a1f, curitas: true, coletas: true },
  vecino: seed => {                       // vecinos variados: cambian colores, pelo, gorros y accesorios
    const r = n => { const x = Math.sin(seed * 91.7 + n * 12.9898) * 43758.5453; return x - Math.floor(x); };
    const pick = (a, n) => a[Math.floor(r(n) * a.length)];
    const mujer = r(7) < 0.5, pelo = mujer ? pick(['bob', 'largo', 'rodete', 'cola'], 8) : pick(['corto', 'corto', 'cresta', 'calvo', 'rulos', 'puas'], 8);
    const ropa = mujer ? pick(['vestido', 'remera', 'buzo', 'camisa'], 9) : pick(['camisa', 'remera', 'buzo', 'rayas'], 9);
    return { h: 1.24 + r(1) * 0.1, skin: pick(SKINS, 2), shirt: pick(SHIRTS, 3), pants: pick(PANTS, 4), shoes: pick([0x2a2a33, 0xffffff, 0x8a4a2a, 0xd94a4a], 10),
             hair: pick(HAIRS, 5), pelo, ropa, shorts: !mujer && r(11) < 0.3, mangas: r(17) < 0.4 ? 'largas' : 'cortas', anteojos: r(12) < 0.25, bigote: !mujer && r(13) < 0.3,
             gorro: r(14) < 0.25 ? pick(['lana', 'sombrero', 'gorra', 'auriculares'], 15) : null, gorroColor: pick(SHIRTS, 16), seed };
  },
  nene: seed => ({ ...LOOKS.vecino(seed + 40), h: 0.98 + (seed % 3) * 0.05, kid: true, bigote: false, anteojos: seed % 3 === 0 }),
  adulto: { h: 1.32, skin: 0xe8b186, shirt: 0x4f8fe0, pants: 0x2f3e5c, shoes: 0x2a2a33, hair: 0x4a3222, pelo: 'corto', ropa: 'camisa', mangas: 'largas' },
  abuela: { h: 1.16, skin: 0xfbdcc0, shirt: 0xf7a9c8, pants: 0xc98aa8, shoes: 0x8a6a7a, hair: 0xf1f1f4, pelo: 'rodete', ropa: 'vestido', mangas: 'largas', anteojos: true },
  panadero: { h: 1.3, skin: 0xe8b186, shirt: 0xf7f3ea, pants: 0x4a4a55, shoes: 0x2a2a33, hair: 0x4a3222, pelo: 'corto', ropa: 'camisa', mangas: 'largas', delantal: 0xffffff, gorro: 'chef', bigote: true, ancho: 1.08 },
  cartero: { h: 1.28, skin: 0xc98a5c, shirt: 0x4f7fd9, pants: 0x2f3e5c, shoes: 0x2a2a33, hair: 0x241a2a, pelo: 'corto', ropa: 'camisa', mangas: 'largas', gorro: 'gorra', gorroColor: 0x2f3e5c },
};

// ---------- el personaje ----------
const SPR = {            // resorte de cada articulación: [frecuencia, amortiguación] (menos amortiguación = más rebote)
  armL: [15, 0.5], armR: [15, 0.5], legL: [20, 0.75], legR: [20, 0.75], head: [13, 0.55], torso: [12, 0.62], hips: [14, 0.7], crouch: [16, 0.6], lean: [11, 0.6], gait: [9, 1], run: [7, 1],
};
if (V4) for (const k in SPR) SPR[k][1] = Math.max(SPR[k][1], 0.92);   // v4: articulaciones rígidas, casi sin rebote
const V3 = ['armL', 'armR', 'legL', 'legR', 'head', 'torso', 'hips'], S1 = ['crouch', 'lean', 'gait', 'run'];

export function makeBlocky(o) {
  o = { ...o }; const kid = !!o.kid, wide = o.ancho || 1;
  const skin = hexOf(o.skin), shirt = hexOf(o.shirt), pants = hexOf(o.pants), hair = hexOf(o.hair ?? 0x4a3222);
  // medidas en "módulos" (el brazo mide 1 x 2 x 1): adulto 2+2+1,05 de alto; chicos con piernas y torso algo más cortos y cabeza algo mayor
  const P = kid ? { leg: 1.8, tor: 1.9, torW: 1.9, dep: 0.95, armW: 0.95, arm: 1.85, hW: 1.36, hH: 1.2, hD: 1.26 } : { leg: 2, tor: 2, torW: 2, dep: 1, armW: 1, arm: 2, hW: 1.2, hH: 1.05, hD: 1.14 };
  // v4: torso más ancho y algo más alto (las piernas ceden lo mismo: el alto total y el de la cabeza no cambian), brazos más gruesos,
  // cabeza redonda vista desde arriba (profundidad = ancho)
  if (V4) Object.assign(P, LOOK4.cuerpo[kid ? 'chico' : 'adulto']);
  const U = o.h / (P.leg + P.tor + P.hH), s = U / 0.25;    // s: factor para detalles chicos
  const D = { leg: P.leg * U, tor: P.tor * U, torW: P.torW * U * wide, dep: P.dep * U, armW: P.armW * U, arm: P.arm * U, hW: P.hW * U, hH: P.hH * U, hD: P.hD * U };
  D.legW = D.torW / 2; D.head = D.hW;
  const BV = (V4 ? LOOK4.bisel : 0.022) * s, Sw = D.hW, Sh = D.hH, Sd = D.hD;     // bisel apenas visible, como en la referencia

  const root = new THREE.Group(), body = pivot(root, 0, 0, 0), hips = pivot(body, 0, D.leg, 0);
  const parts = { hips, extra: {} }, extra = parts.extra;
  if (V4 && LOOK4.sombraContacto > 0) {                    // sombra blanda de contacto bajo los pies (además de la del sol)
    const bs = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat()); bs.rotation.x = -Math.PI / 2; bs.position.y = 0.004;
    bs.scale.set(D.torW * 1.75, D.dep * 2.6, 1); bs.renderOrder = 1; root.add(bs); extra.sombra = bs;
  }
  const vestido = o.ropa === 'vestido', legC = vestido ? pants : pants;

  // --- piernas: un bloque recto cada una; el pie es el final del bloque, de otro color ---
  for (const [key, sx] of [['L', 1], ['R', -1]]) {
    const leg = pivot(hips, sx * D.legW / 2, 0, 0), knee = pivot(leg, 0, -D.leg / 2, 0), foot = pivot(leg, 0, -D.leg, 0);
    const w = D.legW - 0.004 * s, sh = D.leg * 0.14, corto = o.shorts ? D.leg * 0.42 : D.leg - sh;
    leg.add(rbox(w, corto + 0.004, D.dep, legC, { y: -corto / 2, r: BV }));
    if (o.shorts) { leg.add(rbox(w * 0.97, D.leg - corto - sh + 0.004, D.dep * 0.97, skin, { y: -corto - (D.leg - corto - sh) / 2, r: BV }));
      if (o.medias !== undefined && o.medias !== null) leg.add(rbox(w * 0.985, D.leg * 0.1, D.dep * 0.985, o.medias, { y: -D.leg + sh + D.leg * 0.05, r: BV * 0.6 })); }
    leg.add(rbox(w, sh, D.dep, o.shoes, { y: -D.leg + sh / 2, r: BV }));
    if (o.curitas) {                                  // curitas planas, pegadas al frente de la pierna
      const y = -corto - (D.leg - corto - sh) * 0.42, z = D.dep / 2 * 0.97 + 0.0015, col = sx > 0 ? 0xff8fb1 : 0xfff3df;
      leg.add(rbox(w * 0.62, w * 0.2, 0.004, col, { y, z, rz: sx * 0.5, r: 0.001, shadow: false }));
      if (sx < 0) leg.add(rbox(w * 0.62, w * 0.2, 0.004, col, { y, z: z + 0.0008, rz: 0.5, r: 0.001, shadow: false }));
      leg.add(rbox(w * 0.2, w * 0.22, 0.005, tint(col, 0.84), { y, z: z + 0.001, rz: sx * 0.5, r: 0.001, shadow: false }));
    }
    parts['leg' + key] = leg; parts['knee' + key] = knee; parts['foot' + key] = foot;
  }
  // --- torso: un bloque con la ropa pintada ---
  const torso = pivot(hips, 0, 0, 0); parts.torso = torso;
  const chest = pivot(torso, 0, 0, 0);
  chest.add(rbox(D.torW, D.tor, D.dep, torsoMats(o, shirt, vestido ? shirt : pants), { y: D.tor / 2, r: BV }));
  // --- brazos: un bloque recto que cuelga del hombro; manga de otro color que la piel ---
  const largas = o.mangas === 'largas' || o.ropa === 'buzo';
  for (const [key, sx] of [['L', 1], ['R', -1]]) {
    const arm = pivot(torso, sx * (D.torW / 2 + D.armW / 2), D.tor - D.armW * 0.5, 0), top = D.armW * 0.5, w = D.armW - 0.004 * s;
    const elbow = pivot(arm, 0, top - D.arm / 2, 0), hand = pivot(arm, 0, top - D.arm, 0);
    const manga = largas ? D.arm * 0.86 : D.arm * 0.4;
    arm.add(rbox(w, manga, D.dep, shirt, { y: top - manga / 2, r: BV }));
    arm.add(rbox(w * 0.96, D.arm - manga + 0.004, D.dep * 0.96, skin, { y: top - manga - (D.arm - manga) / 2, r: BV }));
    arm.rotation.order = 'XZY';                          // primero gira sobre su eje (y), después se abre (z) y va adelante/atrás (x)
    parts['arm' + key] = arm; parts['elbow' + key] = elbow; parts['hand' + key] = hand;
  }
  // --- cabeza: bloque chico de esquinas redondeadas, cara de calcomanía ---
  const head = pivot(torso, 0, D.tor, 0); parts.head = head;
  const fzH = Sd / 2 + 0.0012, fs = Sw * (V4 ? LOOK4.cara.tam : 0.76), fy = Sh * (V4 ? LOOK4.cara.centro : 0.47), HR = Sw / 2, kz = Sd / Sw;
  const LENTES = V4 && !!o.anteojos;                                         // v4: los anteojos van pintados en la calcomanía de los ojos
  // v4: la cabeza es un CILINDRO de bordes redondeados (mismo alto y ancho); la cara va en una franja curva pegada al frente
  const zSurf = x => Math.sqrt(Math.max(HR * HR - x * x, 0)) * kz;         // frente de la cabeza cilíndrica a la altura x
  const HRR = Sh * LOOK4.cabeza.borde;                                                     // v4: radio del borde de arriba y de abajo (bien redondo)
  let eyes, mouth, headShell = null;
  if (V4) {
    headShell = pivot(head, 0, 0, 0); headShell.scale.z = kz;
    headShell.add(rcyl(HR, Sh, skin, { rr: HRR, seg: LOOK4.cabeza.lados }));
    const strip = (map, dr) => new THREE.Mesh(caraGeo(HR, Sh, HRR, dr, fy, fs), plastic({ map, transparent: true, roughness: ROUGH, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    eyes = strip(eyesTex('neutral', 0, LENTES), 0.0012); eyes.position.set(0, fy, 0); headShell.add(eyes);
    mouth = strip(mouthTex('line'), 0.0018); mouth.position.set(0, fy, 0); headShell.add(mouth);
  } else {
    head.add(rbox(Sw, Sh, Sd, skin, { y: Sh / 2, r: Sw * 0.2 }));
    eyes = decal(fs, eyesTex('neutral', 0)); eyes.position.set(0, fy, fzH); head.add(eyes);
    mouth = decal(fs, mouthTex('line')); mouth.position.set(0, fy, fzH + 0.0006); head.add(mouth);
  }
  const ex = (V4 ? EX4 : EX) / 512 * fs, eyY = fy + (256 - (V4 ? EY4 : EY)) / 512 * fs;
  if (o.bigote) { if (V4) head.add(rbox(Sw * 0.3, Sh * 0.08, 0.02, hair, { y: fy - (MY4 - 256) / 512 * fs + Sh * 0.075, z: Sd / 2 - 0.007, r: 0.004, shadow: false }));
    else head.add(rbox(Sw * 0.34, Sh * 0.09, 0.006, hair, { y: fy - Sh * 0.12, z: Sd / 2 + 0.003, r: 0.002, shadow: false })); }
  if (o.anteojos && !V4) { const gm = toy(0x1c1a20), rr = V4 ? Sw * 0.095 : Sw * 0.115;
    for (const sx of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, Sw * (V4 ? 0.014 : 0.018), 6, 22), gm);
      ring.position.set(sx * ex, eyY, V4 ? zSurf(ex) + 0.004 : Sd / 2 + 0.004); ring.scale.z = 0.4; if (V4) ring.rotation.y = sx * Math.asin(ex / HR); head.add(ring); }
    head.add(rbox(Sw * (V4 ? 0.17 : 0.08), Sw * 0.024, 0.006, gm, { y: eyY, z: Sd / 2 + 0.004, shadow: false })); }

  // --- pelo: piezas gruesas apoyadas encima ---
  const H = (w, h, d, x, y, z, opt = {}) => {
    let Z = Sd * z, ry = opt.ry || 0;
    // v4: los mechones del frente (y de la nuca) se apoyan sobre la cabeza curva, girados según la superficie
    if (V4 && !opt.libre && Math.abs(z) > 0.3 && Math.abs(x) < 0.5 && y < 1.0) { const X = Sw * x, s2 = Math.sign(z);
      Z = s2 * (zSurf(X) * 1.05 + Sd * Math.abs(z) - Sd / 2 + 0.004); ry += s2 * Math.asin(clamp(X / HR, -1, 1)); }
    const m = rbox(Sw * w, Sh * h, Sd * d, opt.c ?? hair, { x: Sw * x, y: Sh * y, z: Z, r: Math.min(Sw * w, Sh * h, Sd * d) * (opt.r ?? 0.3), rx: opt.rx || 0, ry, rz: opt.rz || 0 }); head.add(m); return m; };
  /** v4: pieza cilíndrica sobre la cabeza (radio en anchos de cabeza, alto y base en altos de cabeza). */
  const HC = (rN, hN, y0N, c = hair, opt = {}) => { const m = rcyl(HR * 2 * rN, Sh * hN, c, { y: Sh * y0N, sz: kz, rr: opt.rr !== undefined ? Sh * opt.rr : null, phi: opt.phi || null, seg: opt.seg ?? LOOK4.faceta }); head.add(m); return m; };
  const pelo = o.pelo || (o.coletas ? 'coletas' : 'corto'), hatted = !!o.gorro && o.gorro !== 'auriculares' && o.gorro !== 'fiesta';
  const larg = pelo === 'bob' || pelo === 'largo';
  const NUCA = [Math.PI / 2 - 0.25, Math.PI + 0.5];        // gajo de atrás (de oreja a oreja por la nuca)
  if (V4) {                                                // casco redondo que sigue a la cabeza + nuca en gajo
    if (pelo !== 'calvo') { HC(0.54, 0.34, 0.8, hair, { rr: 0.05 });                    // casquete facetado apoyado arriba (deja la frente libre)
      const yb = pelo === 'largo' ? -0.02 : pelo === 'bob' ? 0.24 : 0.46; HC(0.535, 0.9 - yb, yb, hair, { rr: 0.04, phi: NUCA }); }
    else HC(0.53, 0.3, 0.46, hair, { rr: 0.04, phi: NUCA });
  } else if (pelo !== 'calvo') {
    H(1.08, 0.3, 1.08, 0, 0.92, -0.01, { r: 0.42 });                                    // casco
    H(1.08, pelo === 'largo' ? 1.05 : pelo === 'bob' ? 0.8 : 0.6, 0.3, 0, pelo === 'largo' ? 0.5 : pelo === 'bob' ? 0.62 : 0.72, -0.42, { r: 0.4 });   // nuca
    for (const sx of [-1, 1]) H(0.16, larg ? 0.66 : 0.36, 0.6, sx * 0.48, larg ? 0.66 : 0.8, -0.14, { r: 0.4 });   // costados
  } else if (!V4) { H(1.07, 0.32, 0.32, 0, 0.6, -0.42, { r: 0.4 }); for (const sx of [-1, 1]) H(0.14, 0.28, 0.5, sx * 0.48, 0.62, -0.2, { r: 0.4 }); }
  // v4: con estos peinados el casquete inclinado ya hace de flequillo de UNA pieza (baja sobre la frente): no van mechones sueltos
  if (!hatted) {
    if (pelo === 'coletas') {                          // flequillo de costado en tres mechones + remolino
      H(0.52, 0.26, 0.14, 0.27, 0.87, 0.48, { rz: -0.2 }); H(0.42, 0.2, 0.14, -0.14, 0.92, 0.48, { rz: 0.12 }); H(0.26, 0.26, 0.14, -0.42, 0.86, 0.47, { rz: 0.25 });
      H(0.1, 0.18, 0.1, 0.06, 1.12, 0.1, { rz: -0.5, rx: -0.3 });
    } else if (pelo === 'corto' || pelo === 'cola' || pelo === 'rodete') { H(1.05, 0.16, 0.14, 0, 0.94, 0.46); H(0.4, 0.16, 0.12, 0.28, 0.87, 0.48, { rz: -0.15 }); }
    else if (larg) H(1.05, 0.22, 0.14, 0, 0.91, 0.47);
    else if (pelo === 'cresta') { H(0.3, 0.26, 0.9, 0, 1.12, 0); H(1.05, 0.12, 0.12, 0, 0.97, 0.46); }
    else if (pelo === 'puas') { for (const [x, z, rz, rx] of [[-0.3, 0.3, 0.35, 0.4], [0.05, 0.36, -0.1, 0.5], [0.34, 0.26, -0.4, 0.35], [-0.2, -0.05, 0.3, -0.1], [0.22, -0.1, -0.3, -0.2], [0, -0.36, 0, -0.5]]) H(0.36, 0.5, 0.36, x, 1.12, z, { rz, rx, r: 0.3 }); H(1.05, 0.14, 0.12, 0, 0.96, 0.46); }
    else if (pelo === 'rulos') { for (const [x, y, z] of [[-0.34, 1.08, 0.24], [0.02, 1.12, 0.3], [0.36, 1.07, 0.2], [-0.2, 1.13, -0.1], [0.24, 1.14, -0.14], [-0.4, 1.05, -0.3], [0.4, 1.04, -0.34], [0, 1.1, -0.42], [-0.3, 0.93, 0.46], [0.1, 0.95, 0.48], [0.4, 0.92, 0.44]]) H(0.38, 0.34, 0.36, x, y - 0.06, z, { r: 0.42 }); }
    if (pelo === 'rodete') { H(0.46, 0.42, 0.46, 0, 1.2, -0.16, { r: 0.45 }); for (const sx of [-1, 1]) H(0.3, 0.3, 0.3, sx * 0.3, 1.08, 0.2, { r: 0.45 }); }
  }
  if (pelo === 'cola') { H(0.2, 0.2, 0.16, 0, 0.84, -0.6, { c: o.gomitas ?? 0xf2685f }); H(0.3, 0.62, 0.24, 0, 0.5, -0.68, { rx: 0.25 }); }
  // --- gorros y accesorios ---
  const hc = o.gorroColor ?? 0xf2685f;
  if (V4 && ['chef', 'lana', 'sombrero', 'gorra'].includes(o.gorro)) {     // v4: los mismos gorros, redondos como la cabeza
    if (o.gorro === 'chef') { HC(0.58, 0.26, 0.9, 0xffffff, { rr: 0.03 }); HC(0.63, 0.5, 1.12, 0xffffff, { rr: 0.12 }); for (const sx of [-1, 1]) H(0.5, 0.34, 0.9, sx * 0.36, 1.5, 0, { c: 0xffffff, r: 0.45 }); }
    if (o.gorro === 'lana') { HC(0.585, 0.44, 0.8, hc, { rr: 0.12 }); HC(0.6, 0.16, 0.76, tint(hc, 1.35), { rr: 0.03 }); H(0.28, 0.26, 0.28, 0, 1.28, 0, { c: 0xffffff, r: 0.45 }); }
    if (o.gorro === 'sombrero') { HC(0.88, 0.07, 0.945, hc, { rr: 0.02 }); HC(0.58, 0.38, 0.97, hc, { rr: 0.03 }); HC(0.595, 0.1, 0.99, tint(hc, 0.7), { rr: 0.02 }); }
    if (o.gorro === 'gorra') { HC(0.585, 0.36, 0.8, hc, { rr: 0.08 }); H(0.9, 0.07, 0.56, 0, 0.86, 0.68, { c: tint(hc, 0.8), r: 0.3, rx: 0.1, libre: true }); }
  } else if (o.gorro === 'chef') { H(1.05, 0.24, 1.05, 0, 1.03, 0, { c: 0xffffff, r: 0.2 }); H(1.25, 0.5, 1.2, 0, 1.36, 0, { c: 0xffffff, r: 0.45 }); for (const sx of [-1, 1]) H(0.5, 0.34, 0.9, sx * 0.36, 1.5, 0, { c: 0xffffff, r: 0.45 }); }
  if (!V4 && o.gorro === 'lana') { H(1.1, 0.42, 1.1, 0, 0.98, -0.01, { c: hc, r: 0.42 }); H(1.14, 0.16, 1.14, 0, 0.82, -0.01, { c: tint(hc, 1.35), r: 0.3 }); H(0.28, 0.26, 0.28, 0, 1.28, 0, { c: 0xffffff, r: 0.45 }); }
  if (!V4 && o.gorro === 'sombrero') { H(1.65, 0.07, 1.65, 0, 0.98, 0, { c: hc, r: 0.3 }); H(1.0, 0.36, 1.0, 0, 1.15, 0, { c: hc, r: 0.3 }); H(1.03, 0.1, 1.03, 0, 1.04, 0, { c: tint(hc, 0.7), r: 0.2 }); }
  if (!V4 && o.gorro === 'gorra') { H(1.1, 0.36, 1.1, 0, 0.97, -0.01, { c: hc, r: 0.42 }); H(0.9, 0.07, 0.56, 0, 0.86, 0.68, { c: tint(hc, 0.8), r: 0.3, rx: 0.1 }); }
  if (o.gorro === 'auriculares') { for (const sx of [-1, 1]) { H(0.16, 0.44, 0.44, sx * 0.56, 0.5, 0, { c: 0x26242e, r: 0.4 }); H(0.05, 0.3, 0.3, sx * 0.655, 0.5, 0, { c: hc, r: 0.4 }); } H(1.16, 0.08, 0.16, 0, 1.1, 0, { c: 0x26242e, r: 0.4 }); for (const sx of [-1, 1]) H(0.08, 0.44, 0.16, sx * 0.56, 0.9, 0, { c: 0x26242e, r: 0.4 }); }
  if (o.gorro === 'fiesta') { const cone = new THREE.Mesh(new THREE.ConeGeometry(Sw * 0.28, Sh * 0.75, 16), toy(hc)); cone.position.set(Sw * 0.1, Sh * 1.42, 0); cone.rotation.z = -0.12; cone.castShadow = true; head.add(cone); H(0.15, 0.17, 0.15, 0.145, 1.82, 0, { c: 0xffffff, r: 0.45 }); }

  // --- coletas con inercia: dos piezas gruesas en arco, cada una con su gomita ---
  const chains = [];
  if (pelo === 'coletas') for (const [key, sx] of [['L', 1], ['R', -1]]) {
    // de frente son simétricas; en profundidad se abren (su izquierda hacia adelante, su derecha hacia atrás) para que de
    // perfil y desde arriba se lean DOS coletas. Van un tono más claras que el casco para despegarse de la cabeza.
    const S = Sw, fz = sx > 0 ? 1 : -1, hairC = tint(hair, 1.08);
    const A = [sx * S * 0.38, Sh * 1.03, Sd * (sx > 0 ? 0.1 : -0.22)], p1 = [A[0] + sx * S * 0.2, A[1] + S * 0.3, A[2] + fz * S * 0.07], p2 = [p1[0] + sx * S * 0.3, p1[1] + S * 0.02, p1[2] + fz * S * 0.1], p3 = [p2[0] + sx * S * 0.12, p2[1] - S * 0.3, p2[2] + fz * S * 0.08];
    const ch = makeChain(head, A, [p1, p2, p3], { stiff: 0.085, damp: 0.1, grav: 0.0005 * s });
    ch.segs[0].add(rbox(S * 0.28, ch.lens[0] + S * 0.16, S * 0.28, hairC, { y: ch.lens[0] / 2, r: S * (V4 ? 0.02 : 0.06) }));
    ch.segs[0].add(rbox(S * 0.32, S * 0.1, S * 0.32, o.gomitas ?? 0xffd23a, { y: S * 0.06, r: S * 0.03 }));
    ch.segs[1].add(rbox(S * 0.33, ch.lens[1] + S * 0.2, S * 0.32, hairC, { y: ch.lens[1] / 2, r: S * (V4 ? 0.02 : 0.07) }));
    ch.segs[2].add(rbox(S * 0.29, ch.lens[2] + S * 0.14, S * 0.28, hairC, { y: ch.lens[2] / 2, r: S * (V4 ? 0.02 : 0.065) }));
    ch.segs[2].add(rbox(S * 0.18, S * 0.18, S * 0.18, hairC, { y: ch.lens[2] + S * 0.08, r: S * 0.04, rz: 0.4 }));
    chains.push(ch); extra['coleta' + key] = ch.segs[0]; extra['coleta' + key + '2'] = ch.segs[1]; extra['coleta' + key + '3'] = ch.segs[2];
  }
  // --- mochila: un bloque en la espalda con tapa y bolsillo planos, y un llavero que cuelga ---
  let pack = null, packY = 0;
  if (o.mochila !== undefined && o.mochila !== null && o.mochila !== false) {
    const c = hexOf(o.mochila), pw = D.torW * 0.8, ph = D.tor * 0.82, pd = D.dep * 0.62; packY = D.tor * 0.52;
    pack = pivot(torso, 0, packY, -D.dep / 2 - pd / 2 + 0.002); extra.mochila = pack;
    pack.add(rbox(pw, ph, pd, c, { r: BV * 1.4 }));
    pack.add(rbox(pw * 1.02, ph * 0.3, pd * 1.03, tint(c, 0.84), { y: ph * 0.36, r: BV * 1.4 }));                 // tapa
    pack.add(rbox(pw * 0.62, ph * 0.3, 0.006, tint(c, 0.84), { y: -ph * 0.18, z: -pd / 2 - 0.002, r: 0.002, shadow: false }));   // bolsillo
    pack.add(rbox(pw * 0.2, ph * 0.07, 0.006, 0xfff3df, { y: ph * 0.2, z: -pd / 2 - 0.004, r: 0.002, shadow: false }));       // hebilla
    const ax = pw * 0.5 + 0.003, ch = makeChain(pack, [ax, -ph * 0.1, -pd * 0.2], [[ax + 0.012 * s, -ph * 0.1 - 0.06 * s, -pd * 0.2]], { stiff: 0.06, damp: 0.07, grav: 0.0006 * s });
    ch.segs[0].add(rbox(0.008 * s, 0.06 * s, 0.008 * s, 0xfff3df, { y: 0.03 * s, shadow: false }));
    ch.segs[0].add(rbox(0.05 * s, 0.05 * s, 0.018 * s, 0xffd23a, { y: 0.07 * s, rz: Math.PI / 4, r: 0.004 * s }));
    chains.push(ch); extra.llavero = ch.segs[0];
  }

  // ---------- estado y animación ----------
  const seed = (o.seed ?? (o.h * 37.7 + (hair % 97))) % 10;
  const zero = () => ({ armL: [0, 0, 0.01], armR: [0, 0, -0.01], legL: [0, 0, 0], legR: [0, 0, 0], head: [0, 0, 0], torso: [0, 0, 0], hips: [0, 0, 0], crouch: 0, lean: 0, gait: 0, run: 0 });
  const tgt = zero(), cur = zero(), vel = zero(); for (const k of V3) vel[k] = [0, 0, 0]; for (const k of S1) vel[k] = 0;
  let raw = { walk: 0, swing: 0.55, bob: 0, y: 0, squash: 1, eyes: null, mouth: null, hablar: 0 };
  let faceName = 'neutral', faceT = -9, lastT = null, packS = 0, packV = 0, packR = 0, packRV = 0;
  const wp = new THREE.Vector3(), wPrev = new THREE.Vector3(), wVel = new THREE.Vector3(), wVelPrev = new THREE.Vector3(), fwd = new THREE.Vector3();
  let pendingFace = false, forceSnap = false; const lastPos = new THREE.Vector3(); let lastYaw = 0;

  function setFace(n) { if (!FACES[n]) throw new Error('cara desconocida: ' + n); if (n !== faceName) { faceName = n; pendingFace = true; } }
  function pose(p = {}) {
    const z = zero();
    for (const k of V3) { const v = p[k] || z[k]; tgt[k][0] = v[0]; tgt[k][1] = v[1]; tgt[k][2] = v[2]; }
    for (const k of S1) tgt[k] = p[k] ?? z[k];
    tgt.gait = p.walk !== undefined && p.walk !== null ? (p.paso ?? 1) : 0; tgt.run = p.run ? 1 : 0;
    raw = { walk: p.walk ?? raw.walk, swing: p.swing ?? raw.swing, bob: p.bob ?? 0, y: p.y ?? 0, squash: p.squash ?? 1, eyes: p.eyes || null, mouth: p.mouth || null, hablar: p.hablar || 0 };
    if (p.snap) forceSnap = true;
    if (lastT === null) apply(0);
  }
  function snapNow() {
    for (const k of V3) { for (let i = 0; i < 3; i++) { cur[k][i] = tgt[k][i]; vel[k][i] = 0; } }
    for (const k of S1) { cur[k] = tgt[k]; vel[k] = 0; }
  }
  function spring(dt) {
    const n = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / n;
    for (let j = 0; j < n; j++) {
      for (const k of V3) { const [w, zt] = SPR[k]; for (let i = 0; i < 3; i++) { vel[k][i] += (w * w * (tgt[k][i] - cur[k][i]) - 2 * zt * w * vel[k][i]) * h; cur[k][i] += vel[k][i] * h; } }
      for (const k of S1) { const [w, zt] = SPR[k]; vel[k] += (w * w * (tgt[k] - cur[k]) - 2 * zt * w * vel[k]) * h; cur[k] += vel[k] * h; }
    }
  }
  function apply(t) {
    const g = clamp(cur.gait, 0, 1), R = clamp(cur.run, 0, 1), A = raw.swing * g, ph = raw.walk * TAU, sn = Math.sin(ph), cs = Math.cos(ph), sl = Math.sin(ph - 0.4);
    const cr = clamp(cur.crouch, -0.3, 1.2);
    // pie de apoyo clavado: mientras apoya, la pierna gira lo justo para que el pie quede donde pisó (lineal con la distancia);
    // en el aire vuelve adelante con arranque y frenado suaves. Corriendo (R) se mezcla con el vaivén simple.
    const sA = Math.sin(A), uu = (((ph - Math.PI / 2) / Math.PI) % 2 + 2) % 2, pin = u => Math.asin(sA * (u < 1 ? 1 - 2 * u : -Math.cos(Math.PI * (u - 1))));
    const pL = pin(uu), pR = pin((uu + 1) % 2), thL = pL * (1 - R) + sn * A * R, thR = pR * (1 - R) - sn * A * R, thS = uu < 1 ? pL : pR;
    parts.legL.rotation.set(cur.legL[0] - thL, cur.legL[1], cur.legL[2]); parts.legR.rotation.set(cur.legR[0] - thR, cur.legR[1], cur.legR[2]);
    // cadera: baja lo justo para que la pierna de apoyo no atraviese el piso, se balancea y gira un poco con el paso
    const drop = D.leg * (1 - Math.cos(thS)) * (1 - R) - R * A * 0.05 * s * Math.cos(2 * ph);
    hips.position.set(0.012 * s * g * cs, D.leg - drop, 0);
    hips.rotation.set(cur.hips[0], cur.hips[1] - 0.12 * A * sn, cur.hips[2] + 0.04 * A * cs);
    const lean = cur.lean + ((0.04 + 0.22 * R) * g + cr * 0.16) * (V4 ? LOOK4.blando : 1);
    torso.rotation.set(cur.torso[0] + lean, cur.torso[1] + 0.28 * A * sn, cur.torso[2] - 0.05 * A * cs);
    // brazos: bloques rectos desde el hombro, al revés que las piernas y un poco atrasados
    const aA = A * (0.85 + 0.35 * R);
    parts.armL.rotation.set(cur.armL[0] + sl * aA - 0.12 * R * g, cur.armL[1], cur.armL[2] + 0.04 * g);
    parts.armR.rotation.set(cur.armR[0] - sl * aA - 0.12 * R * g, cur.armR[1], cur.armR[2] - 0.04 * g);
    // cabeza: compensa la inclinación del tronco, cabecea con el paso y nunca queda clavada
    head.rotation.set(cur.head[0] - lean * 0.85 + 0.04 * A * Math.cos(2 * ph - 0.9) + 0.012 * Math.sin(t * 1.3 + seed),
                      cur.head[1] - 0.2 * A * sn + 0.02 * Math.sin(t * 0.8 + seed * 2), cur.head[2] + 0.03 * A * cs + 0.012 * Math.sin(t * 1.1 + seed * 3));
    // aplastar y estirar conservando el volumen; "agacharse" es aplastarse (no hay rodillas)
    let sq = Math.max(0.4, raw.squash * (1 - 0.17 * cr)); if (V4) sq = 1 + (sq - 1) * LOOK4.blando;   // v4: bloques rígidos
    const inv = 1 / Math.sqrt(sq);
    body.scale.set(inv, sq, inv); body.position.y = raw.y + raw.bob;
    const br = Math.sin(t * 2.4 + seed);                 // respiración: apenas, el torso es rígido
    if (!V4) chest.scale.set(1 + 0.006 * br, 1 + 0.008 * br, 1 + 0.012 * br);
    head.position.y = D.tor + 0.003 * s * br; parts.armL.position.y = parts.armR.position.y = D.tor - D.armW * 0.5 + 0.003 * s * br;
  }
  function faceUpdate(t) {
    if (pendingFace) { faceT = t; pendingFace = false; }
    const f = FACES[faceName], Pd = 2.7 + (seed % 1) * 0.9, u = ((t + seed * 1.37) % Pd + Pd) % Pd;     // parpadeo (a veces doble)
    const bl = x => x < 0 || x > 0.16 ? 0 : x < 0.04 ? 0.5 : x < 0.11 ? 1 : 0.5;
    const lid = Math.max(bl(u), Math.floor((t + seed * 1.37) / Pd) % 3 === 1 ? bl(u - 0.3) : 0);
    eyes.material.map = eyesTex(faceName, lid, LENTES);
    let m = raw.mouth || f.mouth;
    if (raw.hablar > 0) { const k = Math.floor(t * 7.5 + seed) % 4; m = k === 0 ? 'talk' : k === 2 ? 'talk2' : k === 1 ? f.mouth : 'talk'; }
    mouth.material.map = mouthTex(m);
    const dtf = t - faceT, pop = dtf >= 0 && dtf < 0.3 ? 1 + 0.18 * Math.exp(-11 * dtf) * Math.cos(21 * dtf) : 1;   // el gesto nuevo entra con un rebote
    const gx = raw.eyes ? clamp(raw.eyes[0], -1, 1) * Sw * 0.035 : 0, gy = raw.eyes ? clamp(raw.eyes[1], -1, 1) * Sh * 0.03 : 0;
    if (V4) { eyes.scale.set(1, pop, 1); mouth.scale.set(1, 2 - pop, 1); eyes.position.set(0, fy + gy, 0); eyes.rotation.y = gx / HR; }   // sobre la cabeza curva: el rebote es vertical y la mirada gira
    else { eyes.scale.set(pop, pop, 1); mouth.scale.set(pop, 2 - pop, 1); eyes.position.set(gx, fy + gy, fzH); }
  }
  function update(t) {
    // corte de plano: si el tiempo salta, si lo pide snap() o si el personaje aparece en otro lugar (más de 0,6 m o ~80° de giro
    // en un cuadro), NO se usan los resortes: arranca asentado en la pose pedida, sin latigazo.
    const dt = lastT === null ? 0 : t - lastT, tele = lastT !== null && (root.position.distanceTo(lastPos) > 0.6 || Math.abs(Math.atan2(Math.sin(root.rotation.y - lastYaw), Math.cos(root.rotation.y - lastYaw))) > 1.4);
    const jump = lastT === null || forceSnap || tele || dt <= 0 || dt > 0.12;
    lastT = t; forceSnap = false; lastPos.copy(root.position); lastYaw = root.rotation.y;
    if (jump) { pendingFace = false; faceT = -9; snapNow(); } else spring(dt);
    apply(t); faceUpdate(t);
    root.updateMatrixWorld(true);
    // mochila: rebota contra la aceleración vertical y se despega al frenar o arrancar
    torso.getWorldPosition(wp);
    if (jump) { wPrev.copy(wp); wVel.set(0, 0, 0); wVelPrev.set(0, 0, 0); packS = packV = packR = packRV = 0; if (pack) { pack.position.y = packY; pack.rotation.x = 0; } root.updateMatrixWorld(true); for (const c of chains) c.reset(); }
    else {
      wVel.copy(wp).sub(wPrev).divideScalar(dt); const ay = clamp((wVel.y - wVelPrev.y) / dt, -30, 30);
      fwd.set(0, 0, 1).transformDirection(torso.matrixWorld); const af = clamp((wVel.dot(fwd) - wVelPrev.dot(fwd)) / dt, -30, 30);
      const n = Math.max(1, Math.round(dt * 120)), h = dt / n;
      for (let i = 0; i < n; i++) { packV += (-520 * packS - 22 * packV - ay * 0.9) * h; packS += packV * h; packRV += (-380 * packR - 16 * packRV + af * 3.2) * h; packR += packRV * h; }
      wPrev.copy(wp); wVelPrev.copy(wVel);
      if (pack) { pack.position.y = packY + clamp(packS, -0.03, 0.03) * s; pack.rotation.x = clamp(packR, -0.25, 0.25); }
      root.updateMatrixWorld(true);
      for (const c of chains) c.step(Math.max(1, Math.round(dt * 60)));
    }
  }
  const api = { root, parts, setFace, pose, update, look: o, dims: D,
    /** Corte de plano: el próximo update(t) arranca asentado en la pose pedida (sin resortes ni rebote de cara). También sirve pose({..., snap: true}). */
    snap: () => { forceSnap = true; return api; },
    /** Corte de plano "con vida": asienta y además recorre los `pre` segundos anteriores con poseDe(tt) (sin moverlo de lugar),
     *  para que coletas, mochila y brazos ya vengan en movimiento en el primer cuadro del plano. Después seguir con pose/update normales. */
    settle: (t, poseDe, pre = 0.5, fps = 30) => { forceSnap = true; for (let k = Math.round(pre * fps); k >= 0; k--) { const tt = t - k / fps; pose(poseDe(tt)); update(tt); } return api; },
    /** Largo de un ciclo de caminata (dos pasos) para ese vaivén: fase = distancia / zancada -> los pies no patinan. */
    stride: (swing = 0.55, run = false) => 4 * D.leg * Math.sin(swing) * (run ? 1.45 : 1),
    hand: (k, out = new THREE.Vector3()) => parts['hand' + k].getWorldPosition(out),
    headTop: (out = new THREE.Vector3()) => head.localToWorld(out.set(0, Sh * 1.2, 0)) };
  pose({}); root.updateMatrixWorld(true); for (const c of chains) c.reset();
  root.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
  return api;
}

// ---------- movimientos listos (devuelven el objeto para pose(); se combinan con {...a, ...b}) ----------
// Todo sale de hombros, caderas, cuello y cintura: los bloques no doblan. La vida la ponen los tiempos (anticipación, rebote,
// arrastre de brazos) y el aplastar/estirar del cuerpo entero.
const sin = Math.sin, cos = Math.cos;
export const EASE = {
  inOut: x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); },
  out: x => 1 - (1 - clamp(x, 0, 1)) ** 3,
  in: x => clamp(x, 0, 1) ** 3,
  back: x => { x = clamp(x, 0, 1); const k = 1.70158; return 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2; },
  /** 1 -> rebote amortiguado después de t0 (para aplastar al frenar o caer). */
  settle: (t, t0, amp = 0.12, f = 17, d = 6) => t < t0 ? 1 : 1 - amp * Math.exp(-d * (t - t0)) * cos(f * (t - t0)),
};
const A0 = { armL: [0, 0, 0.01], armR: [0, 0, -0.01] };
export const ANIM = {
  /** Parada viva: cambia el peso, mueve apenas los brazos y mira alrededor. */
  idle: (t, k = 0) => ({ armL: [0.05 * sin(t * 1.7 + k), 0, 0.012 + 0.012 * sin(t * 2.4 + k)], armR: [-0.05 * sin(t * 1.7 + k), 0, -0.012 - 0.012 * sin(t * 2.4 + k)],
    hips: [0, 0.04 * sin(t * 0.9 + k), 0.02 * sin(t * 1.15 + k)], torso: [0.012 * sin(t * 2.4 + k), 0.04 * sin(t * 0.7 + k), -0.025 * sin(t * 1.15 + k)],
    head: [0.035 * sin(t * 1.3 + k), 0.1 * sin(t * 0.7 + k), 0.03 * sin(t * 0.9 + k)], bob: 0.003 * sin(t * 2.4 + k) }),
  /** Caminata. `walk` es la fase en ciclos: para que no patine, usar fase = distancia / personaje.stride(swing) (ANIM.step / walkStop). */
  walk: (t, speed = 1, swing = 0.55) => ({ walk: t * 1.75 * speed, swing }),
  run: (t, speed = 1, swing = 0.95) => ({ walk: t * 2.7 * speed, swing, run: true }),
  /** Caminar/correr por distancia recorrida (sin patinar). */
  step: (c, dist, { swing = 0.55, run = false } = {}) => ({ walk: dist / c.stride(swing, run), swing, run }),
  wave: (t, k = 0) => ({ armR: [0, 0, -2.5 + 0.38 * sin(t * 9 + k)], armL: [0, 0, 0.06], torso: [0, 0, 0.06 + 0.02 * sin(t * 9 + k)], head: [0, 0, -0.1 + 0.03 * sin(t * 4.5 + k)], hips: [0, 0, -0.02] }),
  cheer: (t, k = 0) => { const b = Math.abs(sin(t * 6.5 + k)); return { armL: [-0.2, 0, 2.75 + 0.2 * sin(t * 13 + k)], armR: [-0.2, 0, -2.75 - 0.2 * sin(t * 13 + k + 0.6)],
    y: 0.09 * b, squash: 1 + 0.1 * (b - 0.45), head: [-0.2, 0, 0.06 * sin(t * 6.5 + k)] }; },
  dance: (t, k = 0) => { const b = t * 5.6 + k, u = sin(b), d = Math.abs(cos(b)); return {
    armL: [-0.5 + 0.9 * sin(b), 0, 0.55 + 0.45 * sin(b + 0.6)], armR: [-0.5 - 0.9 * sin(b), 0, -0.55 + 0.45 * sin(b + 1.0)],
    hips: [0, 0.3 * sin(b * 0.5), 0.12 * u], torso: [0.04, -0.45 * sin(b * 0.5), -0.16 * u], head: [0.08 * cos(2 * b), 0.2 * sin(b * 0.5 + 0.6), 0.12 * sin(b + 0.7)],
    crouch: 0.5 * d, y: 0.03 * (1 - d), legL: [0, 0, 0.1 + 0.14 * Math.max(0, u)], legR: [0, 0, -0.1 + 0.14 * Math.min(0, u)] }; },
  talk: (t, k = 0) => ({ armR: [-0.95 - 0.3 * sin(t * 4.3 + k), 0, -0.12 - 0.1 * sin(t * 5.1 + k)], armL: [-0.25 - 0.15 * sin(t * 3.1 + k + 2), 0, 0.08],
    head: [0.07 * sin(t * 5.3 + k), 0.12 * sin(t * 1.9 + k), 0.05 * sin(t * 2.6 + k)], torso: [0.03 * sin(t * 2.6 + k), 0.06 * sin(t * 1.9 + k), 0], hips: [0, 0, 0.02 * sin(t * 1.2 + k)], hablar: 1 }),
  listen: (t, k = 0) => ({ ...ANIM.idle(t, k), head: [0.06 + 0.07 * Math.max(0, sin(t * 3.1 + k)) ** 4, 0.05 * sin(t * 0.8 + k), 0.08 * sin(t * 0.6 + k)] }),
  shrug: () => ({ armL: [-0.15, 0, 0.8], armR: [-0.15, 0, -0.8], head: [0, 0, 0.16], torso: [-0.04, 0, 0], y: 0.015 }),
  /** Brazos cruzados al estilo bloque: los dos brazos rectos se cruzan en X delante del pecho. */
  crossArms: (t = 0) => ({ armL: [-1.0, 0, -0.78], armR: [-1.18, 0, 0.78], head: [0.04, 0, 0.07], torso: [-0.05 + 0.01 * sin(t * 2.4), 0, 0], hips: [0, 0, 0.03] }),
  /** Brazos en jarra: abiertos y un poco atrás, pecho afuera. */
  hipHands: (t = 0) => ({ armL: [0.2, 0, 0.5], armR: [0.2, 0, -0.5], torso: [-0.06, 0.03 * sin(t * 1.1), 0], hips: [0, 0, 0.03], head: [0, 0, 0.05] }),
  point: (t = 0) => ({ armR: [-1.5 + 0.03 * sin(t * 3), 0, -0.1], armL: [0.1, 0, 0.08], torso: [0, 0.2, 0], head: [0, 0.1, 0] }),
  think: (t = 0) => ({ armR: [-2.45, 0, 0.3], armL: [-0.55, 0, -0.5], head: [0.05, 0.14 * sin(t * 0.9), -0.14], hips: [0, 0, -0.03] }),
  /** Salto con anticipación: se aplasta (brazos atrás), despega estirada (brazos arriba), abre las piernas en el aire
   *  y cae aplastándose con rebote. t0 = empieza a agacharse; d = duración total; h = altura. */
  jump: (t, t0, { h = 0.42, d = 1.0 } = {}) => {
    const u = (t - t0) / d; if (u <= 0 || u >= 1.25) return {};
    const a = 0.26, l = 0.8;                             // hasta a: anticipación; a..l: en el aire; después: caída y rebote
    if (u < a) { const e = EASE.inOut(u / a); return { crouch: 1.0 * e, armL: [0.9 * e, 0, 0.2], armR: [0.9 * e, 0, -0.2], head: [0.14 * e, 0, 0], lean: 0.1 * e }; }
    if (u < l) { const f = (u - a) / (l - a), y = h * 4 * f * (1 - f), up = sin(Math.PI * f);
      return { y, squash: 1 + 0.16 * (1 - f) * (f < 0.5 ? 1 : 0.4), armL: [-0.3, 0, 2.6 - 0.5 * f], armR: [-0.3, 0, -2.6 + 0.5 * f],
        legL: [-0.3 * up, 0, 0.22 * up], legR: [0.18 * up, 0, -0.22 * up], head: [-0.18 + 0.2 * f, 0, 0] }; }
    const g = (u - l) * d, e = Math.exp(-7 * g);
    return { crouch: 1.1 * e * Math.abs(cos(9 * g)), armL: [0.2 * e, 0, 0.3 + 0.5 * e], armR: [0.2 * e, 0, -0.3 - 0.5 * e], head: [0.14 * e, 0, 0] };
  },
  /** Caminar una distancia y FRENAR sin que los pies patinen. Patrón para los episodios:
   *    const w = ANIM.walkStop(c, t, t0, 3.4);                 // distancia pedida (se ajusta a pasos enteros: w.total)
   *    c.root.position.x = x0 + w.dist;                        // (o sobre la dirección en que mira)
   *    c.pose(w.done ? { ...ANIM.idle(t), ...ANIM.brake(t, t0 + w.T) } : { ...w.pose, ...lo que haga con cabeza y brazos });
   *  Por qué no patina: la fase del paso sale de la distancia (pie de apoyo clavado) y la distancia total es un número entero de
   *  medios ciclos, así que al llegar a velocidad 0 las dos piernas están juntas y verticales; brake() después solo aplasta el
   *  cuerpo en el lugar y balancea el tronco. NO bajar `paso` ni `swing` mientras todavía avanza: eso sí hace patinar. */
  walkStop: (c, t, t0, dist, { vel = 1.45, swing = 0.55, freno = 0.7 } = {}) => {
    const S = c.stride(swing), total = Math.max(1, Math.round(dist / (S / 2))) * S / 2, ta = Math.max(0, total / vel - freno / 2), T = ta + freno, u = clamp(t - t0, 0, T);
    const d = u < ta ? vel * u : vel * (ta + (u - ta) - (u - ta) ** 2 / (2 * freno));
    return { dist: d, total, T, done: t - t0 >= T, pose: { walk: d / S, swing } };
  },
  /** Frenada: el cuerpo se pasa hacia adelante y vuelve, y se aplasta un poco (se suma a la pose de parada). t0 = momento en que frena. */
  brake: (t, t0) => { const g = t - t0; if (g < 0) return {}; const e = Math.exp(-5.5 * g); return { lean: 0.3 * e * cos(11 * g), crouch: 0.6 * e * Math.abs(cos(8 * g)) }; },
  /** Mezcla dos poses (k = 0 -> a, 1 -> b). */
  mix: (a, b, k) => { const o = { ...a, ...b }; k = clamp(k, 0, 1);
    for (const f of V3) { const x = a[f] || A0[f] || [0, 0, 0], y = b[f] || A0[f] || [0, 0, 0]; o[f] = [0, 1, 2].map(i => x[i] + (y[i] - x[i]) * k); }
    for (const f of ['crouch', 'lean', 'bob', 'y']) o[f] = (a[f] ?? 0) + ((b[f] ?? 0) - (a[f] ?? 0)) * k;
    o.squash = (a.squash ?? 1) + ((b.squash ?? 1) - (a.squash ?? 1)) * k;
    if (k < 0.5) { for (const f of ['walk', 'swing', 'run', 'hablar', 'paso']) { if (a[f] === undefined) delete o[f]; else o[f] = a[f]; } }
    return o; },
};
