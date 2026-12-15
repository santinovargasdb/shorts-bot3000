// inthistown — itt_cartas (11-dic, LARGO, parte 9): "En este pueblo todos reciben cartas de ellos mismos, de viejos… menos yo." (ES y EN)
// El cartero reparte sobres con la estampilla de la cara de cada vecino DE VIEJO: consejos del futuro (sal en el pan, paraguas el
// jueves, el número del bingo). A Lola no le llega nada (en su buzón vive Tito) y le pasa todo: el charco, la pelota, el pan salado.
// Le escribe a su yo de vieja; el cartero se la devuelve. Patea una lata (trío) y el cartero frena: en el correo hay un cajón que no
// termina de salir, lleno de cartas para ella… que dicen solo HUSS (trío). Le escribe enojada; a la mañana llega una carta gorda con
// letra temblorosa: "No hay nada que avisarte… No cambies nada." Trío final saltando en el charco.
// Un plano por frase; los tríos son tres mini-planos cortados EN los ataques del huss fijo (golpesHuss). Todo sale de los tiempos de la voz.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { plaza, calle, cuadra, casaLola, panaderia, despacho, bingo, cancha, clima, fachadaVentanas, prepararRender, PROPS } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, hacia, posar, globo, sobre, globoPop, paloma, golpesHuss, inicioTrioHuss, saltitoHuss,
  lluvia, salpicon, charcoDe, paraguasDe, velo } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = {
  es: { pan: 'PANADERÍA', alc: 'ALCALDESA', bingo: 'BINGO', correo: 'CORREO', agotado: 'AGOTADO',
    cPan: ['No le pongas', 'sal al pan', 'del martes.'], cAlc: ['El jueves,', 'paraguas.'], cBin: ['El 23.'],
    nena: ['Querida Lola', 'de vieja:', '¿estás ahí?'], enojo: ['¿Para qué', 'me escribes,', 'si no', 'me ayudas?'],
    final: ['Porque no hay', 'nada que', 'avisarte.', 'No cambies', 'nada.'] },
  en: { pan: 'BAKERY', alc: 'MAYOR', bingo: 'BINGO', correo: 'POST OFFICE', agotado: 'SOLD OUT',
    cPan: ["Don't salt", "Tuesday's", 'bread.'], cAlc: ['Thursday,', 'umbrella.'], cBin: ['23.'],
    nena: ['Dear old', 'Lola:', 'are you', 'there?'], enojo: ['Why write', 'if you', "won't help?"],
    final: ["There's", 'nothing to', 'warn you', 'about.', "Don't change", 'a thing.'] } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.1;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const GS = i => golpesHuss(inicioTrioHuss(husses(i)));
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); };
const sin = Math.sin, cos = Math.cos;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _v = new THREE.Vector3(), _q = new THREE.Quaternion();
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const exacta = (i, ps, n = 0) => { const ws = E.palabras(i).filter(w => ps.includes(nrm(w.text))); return ws[n] ? ws[n].start : E.palabra(i, ...ps); };
const W = (i, es, en, nes = 0, nen = nes) => (ES ? exacta(i, [es], nes) : exacta(i, [en], nen)) - 0.06;   // corte justo antes de esa palabra
const mitad = (i, f = 0.5) => F[i].start + f * (F[i].end - F[i].start);
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
const sacude = (t, gs, f = 40, d = 9) => gs.reduce((s, g) => (t >= g ? s + Math.exp(-d * (t - g)) * sin(f * (t - g)) : s), 0);
const hs = (i, q) => { const s = sin(i * 127.1 + q * 311.7) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------ texturas: sobres, estampillas, cartas ------------------------------------------------
const CREMA = '#fff4df', TINTA = '#2b2350';
/** Retrato de estampilla (cara de bloque, de frente). P: { piel, pelo, ropa, fondo, viejo, bigote, barba, lentes, coletas, gorro, sonrie } */
function retrato(x, cx, cy, s, P) {
  x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
  x.fillStyle = P.ropa; x.beginPath(); x.roundRect(cx - 0.95 * s, cy + 0.5 * s, 1.9 * s, 0.9 * s, 0.25 * s); x.fill();
  if (P.coletas) for (const sx of [-1, 1]) { x.fillStyle = P.pelo; x.beginPath(); x.ellipse(cx + sx * 0.72 * s, cy - 0.05 * s, 0.2 * s, 0.32 * s, sx * 0.3, 0, 7); x.fill();
    x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(cx + sx * 0.62 * s, cy - 0.3 * s, 0.08 * s, 0, 7); x.fill(); }
  x.fillStyle = P.piel; x.strokeStyle = 'rgba(40,30,50,.55)'; x.lineWidth = 0.05 * s; x.beginPath(); x.roundRect(cx - 0.55 * s, cy - 0.6 * s, 1.1 * s, 1.12 * s, 0.24 * s); x.fill(); x.stroke();
  x.fillStyle = P.pelo;
  if (P.gorro === 'chef') { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(cx - 0.5 * s, cy - 1.1 * s, 1.0 * s, 0.55 * s, 0.1 * s); x.fill(); for (const dx of [-0.32, 0, 0.32]) { x.beginPath(); x.arc(cx + dx * s, cy - 1.12 * s, 0.26 * s, 0, 7); x.fill(); } x.stroke(); }
  else if (P.gorro === 'sombrero') { x.fillStyle = '#3a2a55'; x.beginPath(); x.roundRect(cx - 0.8 * s, cy - 0.72 * s, 1.6 * s, 0.14 * s, 0.05 * s); x.fill(); x.beginPath(); x.roundRect(cx - 0.45 * s, cy - 1.2 * s, 0.9 * s, 0.52 * s, 0.08 * s); x.fill(); }
  else if (P.gorro === 'gorra') { x.fillStyle = '#2f3e5c'; x.beginPath(); x.roundRect(cx - 0.58 * s, cy - 0.86 * s, 1.16 * s, 0.38 * s, 0.16 * s); x.fill(); x.beginPath(); x.roundRect(cx - 0.6 * s, cy - 0.52 * s, 1.2 * s, 0.1 * s, 0.05 * s); x.fill(); }
  else { x.beginPath(); x.roundRect(cx - 0.6 * s, cy - 0.74 * s, 1.2 * s, 0.4 * s, 0.18 * s); x.fill(); }
  const ey = cy - 0.08 * s;
  x.fillStyle = '#1e1428'; for (const sx of [-1, 1]) { x.beginPath(); if (P.sonrie === 'ojos') x.arc(cx + sx * 0.21 * s, ey + 0.03 * s, 0.08 * s, PI, 0); else x.ellipse(cx + sx * 0.21 * s, ey, 0.065 * s, 0.11 * s, 0, 0, 7);
    if (P.sonrie === 'ojos') { x.strokeStyle = '#1e1428'; x.lineWidth = 0.05 * s; x.stroke(); } else x.fill(); }
  if (P.viejo) { x.strokeStyle = 'rgba(120,70,50,.6)'; x.lineWidth = 0.03 * s; for (const sx of [-1, 1]) for (let j = 0; j < 2; j++) { x.beginPath(); x.moveTo(cx + sx * 0.36 * s, ey - 0.03 * s + j * 0.07 * s); x.lineTo(cx + sx * 0.46 * s, ey - 0.07 * s + j * 0.1 * s); x.stroke(); }
    for (let j = 0; j < 2; j++) { x.beginPath(); x.moveTo(cx - 0.22 * s, cy - 0.38 * s + j * 0.07 * s); x.quadraticCurveTo(cx, cy - 0.42 * s + j * 0.07 * s, cx + 0.22 * s, cy - 0.38 * s + j * 0.07 * s); x.stroke(); } }
  if (P.lentes) { x.strokeStyle = '#3a2a55'; x.lineWidth = 0.045 * s; for (const sx of [-1, 1]) { x.beginPath(); x.arc(cx + sx * 0.21 * s, ey, 0.17 * s, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(cx - 0.04 * s, ey); x.lineTo(cx + 0.04 * s, ey); x.stroke(); }
  if (P.barba) { x.fillStyle = P.pelo; x.beginPath(); x.roundRect(cx - 0.48 * s, cy + 0.16 * s, 0.96 * s, 0.42 * s, 0.2 * s); x.fill(); }
  if (P.bigote) { x.fillStyle = P.pelo; x.beginPath(); x.ellipse(cx - 0.12 * s, cy + 0.17 * s, 0.15 * s, 0.06 * s, -0.25, 0, 7); x.ellipse(cx + 0.12 * s, cy + 0.17 * s, 0.15 * s, 0.06 * s, 0.25, 0, 7); x.fill(); }
  x.strokeStyle = '#1e1428'; x.lineWidth = 0.05 * s; x.beginPath();
  if (P.sonrie) x.arc(cx, cy + 0.2 * s, 0.16 * s, 0.15 * PI, 0.85 * PI); else { x.moveTo(cx - 0.12 * s, cy + 0.3 * s); x.lineTo(cx + 0.12 * s, cy + 0.3 * s); }
  if (!P.barba) x.stroke();
  x.restore();
}
const BLANCO = '#f1f1f4';
const RET = {
  pana: { piel: '#e8b186', pelo: BLANCO, ropa: '#f7f3ea', fondo: '#ffd6a0', viejo: true, bigote: true, barba: true, lentes: true, gorro: 'chef' },
  alc: { piel: '#e8b186', pelo: BLANCO, ropa: '#6a4c93', fondo: '#c9b8f0', viejo: true, lentes: true, gorro: 'sombrero', sonrie: true },
  abu: { piel: '#fbdcc0', pelo: '#d8d8de', ropa: '#f7a9c8', fondo: '#bfe8d0', viejo: true, lentes: true, sonrie: true },
  vec: { piel: '#c98a5c', pelo: BLANCO, ropa: '#3fa7d6', fondo: '#ffe27a', viejo: true, bigote: true },
  cart: { piel: '#c98a5c', pelo: BLANCO, ropa: '#4f7fd9', fondo: '#ffc0c0', viejo: true, bigote: true, gorro: 'gorra', lentes: true },
  lola: { piel: '#f5cfae', pelo: BLANCO, ropa: '#ffd23a', fondo: '#d9c4ff', viejo: true, lentes: true, coletas: true },
  lolaR: { piel: '#f5cfae', pelo: BLANCO, ropa: '#ffd23a', fondo: '#ffc9e0', viejo: true, lentes: true, coletas: true, sonrie: 'ojos' },
};
const _texs = new Map();
/** Frente de sobre: papel crema, renglones de dirección, estampilla con retrato (borde troquelado) y, si sello, matasellos con reloj de arena. */
function texSobre(ret, { sello = true, grande = false } = {}) {
  const key = ret + sello + grande; if (_texs.has(key)) return _texs.get(key);
  const c = document.createElement('canvas'); c.width = 512; c.height = 340; const x = c.getContext('2d');
  x.fillStyle = grande ? '#fbe9c8' : CREMA; x.fillRect(0, 0, 512, 340); x.strokeStyle = 'rgba(120,90,60,.35)'; x.lineWidth = 6; x.strokeRect(3, 3, 506, 334);
  x.strokeStyle = 'rgba(60,40,90,.55)'; x.lineWidth = 7; x.lineCap = 'round';
  for (let j = 0; j < 3; j++) { x.beginPath(); const y0 = 210 + j * 40; x.moveTo(60, y0); for (let q = 60; q < 300 - j * 40; q += 14) x.lineTo(q, y0 + 6 * sin(q * 0.23 + j)); x.stroke(); }
  const sx = 340, sy = 26, sw = 140, sh = 170, P = RET[ret];
  x.fillStyle = '#ffffff'; x.fillRect(sx - 10, sy - 10, sw + 20, sh + 20);
  x.fillStyle = grande ? '#fbe9c8' : CREMA; for (let q = 0; q <= sw + 20; q += 16) for (const yy of [sy - 10, sy + sh + 10]) { x.beginPath(); x.arc(sx - 10 + q, yy, 5, 0, 7); x.fill(); }
  for (let q = 0; q <= sh + 20; q += 16) for (const xx of [sx - 10, sx + sw + 10]) { x.beginPath(); x.arc(xx, sy - 10 + q, 5, 0, 7); x.fill(); }
  x.fillStyle = P.fondo; x.fillRect(sx, sy, sw, sh); x.save(); x.beginPath(); x.rect(sx, sy, sw, sh); x.clip(); retrato(x, sx + sw / 2, sy + 92, 52, P); x.restore();
  x.strokeStyle = 'rgba(30,20,40,.5)'; x.lineWidth = 3; x.strokeRect(sx, sy, sw, sh);
  if (sello) { x.save(); x.globalAlpha = 0.75; x.strokeStyle = '#6a4c93'; x.lineWidth = 6; x.beginPath(); x.arc(300, 110, 62, 0, 7); x.stroke(); x.beginPath(); x.arc(300, 110, 50, 0, 7); x.stroke();
    x.lineWidth = 7; x.beginPath(); x.moveTo(276, 78); x.lineTo(324, 78); x.lineTo(276, 142); x.lineTo(324, 142); x.closePath(); x.stroke();
    x.fillStyle = '#6a4c93'; x.beginPath(); x.moveTo(288, 92); x.lineTo(312, 92); x.lineTo(300, 108); x.fill(); x.beginPath(); x.moveTo(284, 140); x.lineTo(316, 140); x.lineTo(300, 124); x.fill();
    for (let j = 0; j < 3; j++) { x.beginPath(); x.moveTo(370, 92 + j * 18); for (let q = 370; q < 500; q += 10) x.lineTo(q, 92 + j * 18 + 5 * sin(q * 0.15)); x.stroke(); }
    x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; _texs.set(key, t); return t;
}
/** Texto a mano en un lienzo: estilo 'nena' (crayón de colores, letras desparejas), 'vieja' (tinta temblorosa), 'huss' (enorme), 'crayon' (rojo gordo). */
function aMano(x, lineas, { estilo = 'vieja', x0 = 40, y0 = 110, alto = 64, ancho = 440, seed = 1, color = TINTA } = {}) {
  x.save(); x.textBaseline = 'middle'; x.lineJoin = 'round';
  lineas.forEach((l, j) => {
    let px = alto; x.font = `${estilo === 'vieja' ? 'italic 600' : '800'} ${px}px Montserrat, sans-serif`;
    const w0 = x.measureText(l).width * 1.06; if (w0 > ancho) px *= ancho / w0;
    let cx = x0; const cy = y0 + j * alto * 1.3;
    for (let i = 0; i < l.length; i++) { const ch = l[i], q = i + j * 31 + seed * 7;
      const jit = estilo === 'vieja' ? 0.06 : estilo === 'huss' ? 0.08 : 0.16, sz = px * (1 + (estilo === 'nena' ? 0.22 : 0.06) * (hs(q, 3) - 0.5));
      x.font = `${estilo === 'vieja' ? 'italic 600' : '800'} ${sz}px Montserrat, sans-serif`;
      x.save(); x.translate(cx, cy + (hs(q, 4) - 0.5) * px * jit * 2); x.rotate((hs(q, 5) - 0.5) * (estilo === 'nena' ? 0.35 : 0.14));
      x.fillStyle = estilo === 'nena' ? ['#e63946', '#3fa7d6', '#8b46e0', '#2a9d8f', '#ff8a1f'][(i + j) % 5] : color;
      if (estilo === 'vieja') { x.globalAlpha = 0.9; x.fillText(ch, 0, 0); x.globalAlpha = 0.35; x.fillText(ch, 1.5, 1); } else x.fillText(ch, 0, 0);
      x.restore(); cx += x.measureText(ch).width * (sz / px) * 1.02 + (estilo === 'nena' ? 2 : 0); }
  });
  x.restore();
}
/** Hoja de carta: lineas a mano; dibujoTito = paloma viejita con anteojos abajo; rota = la hoja rajada. */
function texCarta(lineas, o = {}) {
  const key = lineas.join('|') + JSON.stringify(o); if (_texs.has(key)) return _texs.get(key);
  const c = document.createElement('canvas'); c.width = 400; c.height = 520; const x = c.getContext('2d');
  x.fillStyle = o.papel || '#fffaf0'; x.fillRect(0, 0, 400, 520);
  if (o.renglones !== false) { x.strokeStyle = 'rgba(80,140,220,.25)'; x.lineWidth = 2; for (let y = 70; y < 520; y += 40) { x.beginPath(); x.moveTo(20, y); x.lineTo(380, y); x.stroke(); } x.strokeStyle = 'rgba(230,57,70,.3)'; x.beginPath(); x.moveTo(52, 0); x.lineTo(52, 520); x.stroke(); }
  if (o.estilo === 'huss') { x.save(); x.translate(200, 250); x.rotate(-0.12 + 0.08 * (o.seed || 0)); aMano(x, ['HUSS'], { estilo: 'huss', x0: -170, y0: 0, alto: 150, ancho: 340, seed: o.seed || 1, color: '#6a4c93' }); x.restore(); }
  else aMano(x, lineas, { estilo: o.estilo || 'vieja', x0: 40, y0: o.y0 ?? 90, alto: o.alto ?? 58, ancho: 330, seed: o.seed || 1, color: o.color || TINTA });
  if (o.garabato) { x.strokeStyle = '#8b46e0'; x.lineWidth = 7; x.lineCap = 'round'; for (let j = 0; j < 5; j++) { x.beginPath(); x.moveTo(50, 110 + j * 70); for (let q = 50; q < 360; q += 9) x.lineTo(q, 110 + j * 70 + 22 * sin(q * 0.21 + j * 2) * hs(q, j) + 10 * sin(q * 0.07)); x.stroke(); } }
  if (o.dibujoTito) { const cx = 200, cy = 420; x.save(); x.strokeStyle = TINTA; x.lineWidth = 5; x.fillStyle = '#e4e8ef';
    x.beginPath(); x.ellipse(cx, cy, 70, 46, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.arc(cx + 62, cy - 42, 30, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(cx + 90, cy - 44); x.lineTo(cx + 110, cy - 38); x.lineTo(cx + 90, cy - 32); x.fillStyle = '#ffb347'; x.fill(); x.stroke();
    x.beginPath(); x.arc(cx + 56, cy - 46, 11, 0, 7); x.stroke(); x.beginPath(); x.arc(cx + 78, cy - 46, 11, 0, 7); x.stroke(); x.beginPath(); x.moveTo(cx + 67, cy - 46); x.lineTo(cx + 67, cy - 46); x.stroke();
    x.fillStyle = TINTA; x.beginPath(); x.arc(cx + 56, cy - 46, 3, 0, 7); x.arc(cx + 78, cy - 46, 3, 0, 7); x.fill();
    x.beginPath(); x.moveTo(cx - 70, cy); x.lineTo(cx - 110, cy - 14); x.lineTo(cx - 104, cy + 14); x.closePath(); x.stroke();
    x.beginPath(); x.moveTo(cx - 10, cy + 44); x.lineTo(cx - 14, cy + 70); x.moveTo(cx + 16, cy + 44); x.lineTo(cx + 18, cy + 70); x.stroke();
    x.beginPath(); x.moveTo(cx + 40, cy - 76); x.quadraticCurveTo(cx + 62, cy - 96, cx + 86, cy - 74); x.strokeStyle = '#9aa3b5'; x.stroke();   // pelito blanco
    x.fillStyle = '#ffd23a'; x.fillRect(cx + 34, cy - 18, 40, 12);  x.restore(); }
  if (o.rota) { x.fillStyle = 'rgba(0,0,0,0)'; x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(400, 300); for (let q = 0; q < 8; q++) x.lineTo(400 - 14 - q * 16, 300 + (q % 2 ? 14 : -10)); x.lineTo(270, 312); x.lineTo(400, 318); x.closePath(); x.fill(); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; _texs.set(key, t); return t;
}
const matPapel = tex => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide, transparent: true, alphaTest: 0.1 });
/** Sobre 3D (frente con estampilla mirando a +z). */
function sobre3(ret, { w = 0.24, sello = true, grande = false } = {}) {
  const g = G(), h = w * 340 / 512;
  g.add(rbox(w, h, 0.006, grande ? 0xfbe9c8 : 0xfff4df, { r: 0.002 }));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.995, h * 0.995), new THREE.MeshStandardMaterial({ map: texSobre(ret, { sello, grande }), roughness: 0.85 })); f.position.z = 0.0035; g.add(f);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.995, h * 0.995), toy(grande ? 0xf2dcb4 : 0xf7e9cc)); b.position.z = -0.0035; b.rotation.y = PI; g.add(b);
  for (const s of [-1, 1]) { const l = rbox(w * 0.56, 0.004, 0.002, 0xe2cfa8, { x: s * w * 0.24, y: h * 0.18, z: -0.0045, rz: s * 0.55, shadow: false }); g.add(l); }
  g.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); return g;
}
/** Hoja de carta 3D (cara con texto mirando a +z). */
function carta3(tex, { w = 0.3 } = {}) {
  const g = G(), h = w * 520 / 400; const mt = matPapel(tex); mt.side = THREE.FrontSide; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt); m.castShadow = true; g.add(m); g.userData.h = h;
  const dorso = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.9, transparent: true, alphaMap: tex, alphaTest: 0.1 })); dorso.rotation.y = PI; g.add(dorso);
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); return g;
}

// ------------------------------------------------ escenarios ------------------------------------------------
const cal = E.set(calle(scene, { seed: 3 }));
const calA = E.set(calle(scene, { seed: 3 }));
const amanecer = clima(calA, { cielo: [[0, '#6f7fd0'], [0.5, '#ffb38a'], [1, '#ffe3b0']], niebla: 0xffd0a8, cerca: 25, lejos: 110, tinte: [1.04, 0.9, 0.84], sol: 0.85, amb: 1.05, nube: 0xffc4a8 });
const cdr = E.set(cuadra(scene, { cartel: TX.pan }));
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const des = E.set(despacho(scene, { cartel: TX.alc }));
const cor = E.set(despacho(scene, { cartel: TX.correo }));
const plzR = E.set(plaza(scene, { cartel: ES ? 'KIOSCO' : 'KIOSK' }));
const lluviaPlz = clima(plzR);
const bin = E.set(bingo(scene, { cartel: TX.bingo }));
const can = E.set(cancha(scene, {}));
const cuN = E.set(casaLola(scene, { noche: true }));
const cuD = E.set(casaLola(scene, {}));
amanecer.mix(1); lluviaPlz.mix(1);
// buzones de la calle (los de pueblo.js: grupos escalados a 0,8 con 5 piezas, en z = -0,82)
const BUZ = cal.group.children.filter(o => o.isGroup && Math.abs(o.scale.x - 0.8) < 1e-6 && Math.abs(o.position.z + 0.82) < 0.05).map(o => ({ x: o.position.x, z: o.position.z })).sort((a, b) => a.x - b.x);
const buzonCerca = x => BUZ.reduce((m, b) => (Math.abs(b.x - x) < Math.abs(m.x - x) ? b : m), BUZ[0] || { x, z: -0.82 });
// el buzón de Lola (cuadra): el de pueblo.js se esconde y va uno más grande con tapa que se abre (Tito vive adentro)
const BZ = { x: 3.35 - 0.95 + 1.05, z: -0.78 };
cdr.group.children.forEach(o => { if (o.isGroup && Math.abs(o.position.x - BZ.x) < 0.05 && Math.abs(o.position.z - BZ.z) < 0.05 && Math.abs(o.scale.x - 0.8) < 1e-6) o.visible = false; });
const buzL = G(); let tapaL = null; const YB = 0.78, BW = 0.36, BH = 0.3, BD = 0.52; {
  buzL.add(rbox(0.08, YB - BH / 2 + 0.02, 0.08, 0x8a5a33, { y: (YB - BH / 2) / 2, r: 0.02 }));
  const VI = 0x8b46e0; buzL.add(rbox(BW, 0.03, BD, VI, { y: YB - BH / 2 + 0.015, r: 0.01 })); buzL.add(rbox(BW, BH * 0.6, BD, VI, { y: YB + BH * 0.2, r: 0.1 }));
  for (const s of [-1, 1]) buzL.add(rbox(0.025, BH, BD, VI, { x: s * (BW / 2 - 0.0125), y: YB, r: 0.008 }));
  buzL.add(rbox(BW, BH, 0.025, VI, { y: YB, z: -BD / 2 + 0.0125, r: 0.008 }));
  buzL.add(rbox(BW - 0.05, 0.01, BD - 0.05, 0x3a2350, { y: YB - BH / 2 + 0.035, shadow: false }));
  const ban = G(); ban.position.set(BW / 2 + 0.02, YB + 0.05, 0.08); buzL.add(ban); ban.add(rbox(0.03, 0.2, 0.05, 0xffd23a, { y: 0.1, r: 0.01 })); ban.add(rbox(0.03, 0.08, 0.12, 0xffd23a, { y: 0.18, z: 0.04, r: 0.01 }));
  tapaL = G(); tapaL.position.set(0, YB - BH / 2, BD / 2); buzL.add(tapaL); tapaL.add(rbox(BW, BH, 0.03, 0x7a3bc9, { y: BH / 2, r: 0.01 })); tapaL.add(rbox(0.1, 0.03, 0.04, 0xffd23a, { y: BH - 0.04, z: 0.02, r: 0.01 }));
  buzL.position.set(BZ.x, 0, BZ.z); }
E.prop(buzL);
const telar = G(); { const m = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }); const pts = [];
  for (let a = 0; a < 8; a++) { const an = a / 8 * PI * 2; pts.push(new THREE.Vector3(0, 0, 0), new THREE.Vector3(cos(an) * 0.14, sin(an) * 0.12, 0)); }
  for (let r = 1; r <= 4; r++) for (let a = 0; a < 8; a++) { const a0 = a / 8 * PI * 2, a1 = (a + 1) / 8 * PI * 2, rr = r * 0.034; pts.push(new THREE.Vector3(cos(a0) * rr, sin(a0) * rr * 0.86, 0), new THREE.Vector3(cos(a1) * rr, sin(a1) * rr * 0.86, 0)); }
  telar.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), m)); }
buzL.add(telar); telar.position.set(0, YB, BD / 2 - 0.02); telar.visible = false;

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const LOOK_ALC = { h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, gorro: 'sombrero', gorroColor: 0x3a2a55, seed: 3.3 };
const alc = E.actor(makeBlocky(LOOK_ALC));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const pana = E.actor(makeBlocky({ ...LOOKS.panadero, anteojos: true }));
const LOOK_CART = { ...LOOKS.cartero, gorro: null };
const cart = E.actor(makeBlocky(LOOK_CART));
const cart2 = E.actor(makeBlocky(LOOK_CART));
const abu = E.actor(makeBlocky(LOOKS.abuela));
const vec = [1, 2, 3, 5, 6, 8].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
{ const L = vec[0].look, hx = c => "#" + new THREE.Color(c).getHexString(); RET.vec = { piel: hx(L.skin), pelo: BLANCO, ropa: hx(L.shirt), fondo: "#ffe27a", viejo: true, bigote: true, lentes: true, sonrie: true }; }
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
// gorra del cartero (suelta: se la saca en la 32)
function gorraDe(c) { const g = G(), D = c.dims, w = D.hW * 1.04;
  g.add(rbox(w, D.hH * 0.3, w, 0x2f3e5c, { y: D.hH * 0.15, r: 0.03 })); g.add(rbox(w * 0.9, 0.025, w * 0.5, 0x22304a, { y: 0.012, z: w * 0.6, r: 0.01 }));
  g.add(rbox(w * 0.32, 0.06, 0.02, 0xffd23a, { y: D.hH * 0.17, z: w / 2 + 0.005, r: 0.008, shadow: false })); return g; }
const gorras = [cart, cart2].map(c => { const g = E.prop(gorraDe(c)); return g; });
const ponerGorra = (c, g, enMano = 0) => { c.headTop(_a); c.parts.head.getWorldQuaternion(_q); g.quaternion.copy(_q); g.position.copy(_a); g.position.y -= c.dims.hH * 0.22;
  if (enMano > 0) { c.hand('L', _b); _b.y += 0.04; g.position.lerp(_b, EASE.inOut(enMano)); g.rotateX(-1.2 * EASE.inOut(enMano)); } };
const castCart = (c = cart) => (c === cart ? gorras[0] : gorras[1]);

// ------------------------------------------------ utilería ------------------------------------------------
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const globos = (t, j, gs, c = lola, o = {}) => { gL.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(gL[j], c, t, gs[j] - 0.03, Infinity, { sube: 0.1, lado: j === 1 ? -0.18 : 0.14, s: 0.8 + 0.05 * j, ...o }); };
// sobres sueltos
const sPan = E.prop(sobre3('pana', { w: 0.32 })), sAlc = E.prop(sobre3('alc', { w: 0.32 })), sVec = E.prop(sobre3('vec', { w: 0.32 })), sAbu = E.prop(sobre3('abu')), sCart = E.prop(sobre3('cart', { w: 0.3 }));
const sReloj = E.prop(sobre3('vec', { w: 0.3 }));
const sLolaV = [0, 1, 2].map(() => E.prop(sobre3('lola')));
const sGordo = E.prop(sobre3('lolaR', { w: 0.34, grande: true })); sGordo.scale.z = 3;
const sNena = E.prop(sobre3('lola', { sello: false })); { const tx = texCarta(['Lola'], { estilo: 'nena', renglones: false, y0: 160, alto: 110, papel: '#fff4df' }); sNena.children[1].material = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85 }); }
const cae = [0, 1, 2, 3, 4, 5].map(() => E.prop(sobre3('lola')));   // los que se le caen al cartero
// cartas abiertas
const cPan = E.prop(carta3(texCarta(TX.cPan, { estilo: 'vieja' }), { w: 0.26 }));
const cAlc = E.prop(carta3(texCarta(TX.cAlc, { estilo: 'vieja', alto: 70, y0: 120 }), { w: 0.26 }));
const cBin = E.prop(carta3(texCarta(TX.cBin, { estilo: 'vieja', alto: 110, y0: 200 }), { w: 0.2 }));
const cVec = E.prop(carta3(texCarta(['¡!'], { estilo: 'vieja', alto: 120, y0: 200 }), { w: 0.22 }));
const cGara = E.prop(carta3(texCarta([], { garabato: true }), { w: 0.34 }));
const cNena = E.prop(carta3(texCarta(TX.nena, { estilo: 'nena', alto: 62, y0: 110 }), { w: 0.34 }));
const cHuss = [1, 2, 3].map(s => E.prop(carta3(texCarta(['HUSS'], { estilo: 'huss', seed: s }), { w: 0.34 })));
const cEnojo = E.prop(carta3(texCarta(TX.enojo, { estilo: 'crayon', color: '#e63946', alto: 66, y0: 110 }), { w: 0.36 }));
const cEnojoR = E.prop(carta3(texCarta(TX.enojo, { estilo: 'crayon', color: '#e63946', alto: 66, y0: 110, rota: true }), { w: 0.36 }));
const cFinal = E.prop(carta3(texCarta(TX.final, { estilo: 'vieja', alto: 46, y0: 70, dibujoTito: true, seed: 4 }), { w: 0.36 }));
// salero, cartel AGOTADO, hogaza salada, maceta que cae, lata, crayón, lápiz, pelota, premios
const salero = G(); { salero.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.1, 12), toy(0xffffff, { transparent: true, opacity: 0.8 }))); salero.add(rbox(0.07, 0.03, 0.07, 0xc9cfd8, { y: 0.06, r: 0.015 })); } E.prop(salero);
const agotado = E.prop(PROPS ? (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#e63946'; x.beginPath(); x.roundRect(4, 4, 504, 152, 20); x.fill();
  x.strokeStyle = '#fff'; x.lineWidth = 8; x.beginPath(); x.roundRect(16, 16, 480, 128, 14); x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; let px = 92; x.font = `800 ${px}px Montserrat, sans-serif`;
  const w = x.measureText(TX.agotado).width; if (w > 440) { px *= 440 / w; x.font = `800 ${px}px Montserrat, sans-serif`; } x.fillText(TX.agotado, 256, 84);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = G(); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), new THREE.MeshBasicMaterial({ map: t, transparent: true })); g.add(m);
  g.add(rbox(0.92, 0.3, 0.02, 0xffffff, { z: -0.012, r: 0.01 })); return g; })() : G());
const hogaza = G(); { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), toy(0xc98a45)); m.scale.set(1.3, 0.62, 0.9); m.castShadow = true; hogaza.add(m);
  for (let i = -1; i <= 1; i++) hogaza.add(rbox(0.02, 0.012, 0.18, 0xf6ddb0, { x: i * 0.09, y: 0.085, ry: 0.4, shadow: false }));
  for (let i = 0; i < 14; i++) hogaza.add(rbox(0.012, 0.012, 0.012, 0xffffff, { x: (hs(i, 1) - 0.5) * 0.3, y: 0.08 + 0.015 * hs(i, 2), z: (hs(i, 3) - 0.5) * 0.18, shadow: false })); }
E.prop(hogaza);
const mordida = E.prop(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), toy(0xf6ddb0)));
const maceta = G(); { maceta.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.22, 12), toy(0xd9774a))); maceta.add(rbox(0.24, 0.22, 0.24, 0x4fae4a, { y: 0.2, r: 0.09 }));
  for (let i = 0; i < 3; i++) maceta.add(rbox(0.08, 0.08, 0.08, [0xff5a7a, 0xffd23a, 0xffffff][i], { x: (i - 1) * 0.07, y: 0.32, z: 0.03 * i, r: 0.03 })); } E.prop(maceta);
const tiestos = [0, 1, 2, 3, 4, 5].map(i => E.prop(rbox(0.07, 0.05, 0.06, i % 2 ? 0xd9774a : 0xc2643c, { r: 0.015 })));
const lata = G(); { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 16), toy(0xe63946)); m.castShadow = true; lata.add(m);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.04, 16), toy(0xffffff)); lata.add(b); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.006, 16), toy(0xc9cfd8)); r.position.y = s * 0.062; lata.add(r); } }
E.prop(lata);
const crayon = G(); crayon.add(rbox(0.05, 0.22, 0.05, 0xe63946, { y: 0.11, r: 0.015, shadow: false })); crayon.add(new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.05, 10), toy(0xe63946))); crayon.children[1].position.y = 0.245; E.prop(crayon);
const lapiz = G(); lapiz.add(rbox(0.022, 0.2, 0.022, 0xffd23a, { y: 0.1, r: 0.006, shadow: false })); lapiz.add(rbox(0.024, 0.03, 0.024, 0xff8fb1, { y: 0.21, r: 0.006, shadow: false })); E.prop(lapiz);
const pelota = E.prop(new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 14), toy(0xff8a1f))); { const l = new THREE.Mesh(new THREE.TorusGeometry(0.121, 0.006, 5, 24), toy(0x3a2a2a)); pelota.add(l); const l2 = l.clone(); l2.rotation.y = PI / 2; pelota.add(l2); }
const copa = () => { const g = G(), o = toy(0xffc145, { emissive: 0x6a4a00, emissiveIntensity: 0.2, roughness: 0.3 }); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.05, 0.12, 14), o)); g.children[0].position.y = 0.16;
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.08, 8), o)); g.children[1].position.y = 0.07; g.add(rbox(0.1, 0.03, 0.1, 0x3a2a55, { y: 0.015, r: 0.01 }));
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 12, PI), o); a.position.set(s * 0.09, 0.17, 0); a.rotation.z = -s * PI / 2; g.add(a); } return g; };
const premios = [0, 1, 2].map(() => E.prop(copa()));
const carton = G(); { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fffdf4'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#3a2a55'; x.lineWidth = 4;
  x.font = '800 40px Montserrat, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; const N = [5, 12, 23, 31, 44, 8, 17, 23, 29, 50, 3, 66, 23, 71, 9, 14];
  for (let i = 0; i < 16; i++) { const cx = 32 + (i % 4) * 64, cy = 32 + Math.floor(i / 4) * 64; x.strokeRect(cx - 30, cy - 30, 60, 60); x.fillStyle = N[i] === 23 ? '#e63946' : '#3a2a55'; x.fillText(String(N[i]), cx, cy); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide })); carton.add(m); }
E.prop(carton);
const papelitos = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => E.prop(rbox(0.035, 0.025, 0.003, i % 3 ? 0xfff4df : 0xe2cfa8, { r: 0.001, shadow: false })));
// paraguas de la alcaldesa, lluvia, salpicones, charco frente a la casa de Lola
const paAlc = paraguasDe({ color: 0x6a4c93, color2: 0xffc145, r: 0.6, alto: 0.86 }); E.prop(paAlc.g);
const ll = lluvia(scene, {});
const sp = salpicon(scene, {});
const CHC = { x: 1.95, z: 0.15 };
const charco = charcoDe({ r: 0.46, seed: 3, llueve: 0, alargado: 1.9 }); charco.g.position.set(CHC.x, 0, CHC.z); charco.g.rotation.y = PI / 2; E.prop(charco.g);
// paredón de ladrillos (calle) para la lata
const PAR = { x: -15.5, z: -0.62 }, ZPAR = PAR.z;                        // ZPAR = frente del paredón
const paredon = G(); { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#d8c7b4'; x.fillRect(0, 0, 512, 256);
  for (let j = 0; j < 8; j++) for (let i = -1; i < 9; i++) { x.fillStyle = ['#c86a55', '#d07a5c', '#b95a48', '#cf8466'][(i * 3 + j) & 3]; x.fillRect(i * 64 + (j % 2 ? 32 : 0) + 3, j * 32 + 3, 58, 26); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1);
  const m = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.7, 0.3), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.position.y = 0.85; m.castShadow = m.receiveShadow = true; paredon.add(m);
  paredon.add(rbox(4.3, 0.1, 0.36, 0xb9b2a6, { y: 1.74, r: 0.02 })); paredon.position.set(PAR.x, 0, PAR.z - 0.15); }
E.prop(paredon);
// el correo por fuera (calle) y la casa del cartero (calle)
const COX = -22;
const correoF = fachadaVentanas({ cols: 3, pisos: 1, pared: 0xf2cf5b, puerta: 1, cartel: TX.correo, toldo: 0x3fa7d6, postigos: 0x1d6fb8, seed: 5 });
correoF.group.position.set(COX, 0, -0.55); E.prop(correoF.group);
const CAX = 18.2;
const casaCart = fachadaVentanas({ cols: 2, pisos: 1, pared: 0x8cc76a, puerta: 0, postigos: 0xe63946, seed: 2 });
casaCart.group.position.set(CAX, 0, -0.6); E.prop(casaCart.group);
const PCA = { x: CAX + casaCart.anchors.puerta.x, z: -0.6 };          // centro de la puerta de la casa del cartero (en la línea del frente)
const timbre = E.prop(rbox(0.06, 0.08, 0.03, 0xffd23a, { r: 0.01 })); timbre.position.set(PCA.x + 0.66, 1.15, -0.58);
// bici del cartero (rayos que giran) con alforja de cartas
const biciG = E.prop(G()); const rayos = []; const biciK = G(); biciG.add(biciK);
{ PROPS.bici(biciK, 0, 0, 0xe63946, PI / 2, 0); for (const s of [-1, 1]) { const r = G(); r.position.set(s * 0.48, 0.34, 0); for (let i = 0; i < 3; i++) r.add(rbox(0.02, 0.56, 0.02, 0xcfcfd6, { rz: i * PI / 3, shadow: false })); biciK.add(r); rayos.push(r); }
  const alf = G(); alf.add(rbox(0.36, 0.26, 0.3, 0x8a5a33, { y: 0.13, r: 0.03 })); alf.add(rbox(0.37, 0.08, 0.31, 0x6b4426, { y: 0.24, r: 0.02 }));
  for (let i = 0; i < 4; i++) alf.add(rbox(0.008, 0.12, 0.18, 0xfff4df, { x: -0.1 + i * 0.06, y: 0.3, rz: 0.1 * (i - 1.5), shadow: false })); alf.position.set(-0.55, 0.62, 0); biciG.add(alf); }
const ZB = 1.95;
/** Cartero en la bici: x = posición, dir = +1 hacia +x; reversa = pedalea para atrás. */
function ciclista(x, t, { dir = 1, z = ZB, reversa = false, cara = 'neutral', saluda = 0, frena = 0 } = {}) {
  biciG.position.set(x, 0, z); biciG.rotation.set(0, dir > 0 ? 0 : PI, frena * 0.06); rayos.forEach(r => { r.rotation.z = -dir * x / 0.3; });
  const ph = x / 0.9 * (reversa ? -1 : 1); put(cart, x - 0.08 * dir, z, dir > 0 ? PI / 2 : -PI / 2, 0.3); cart.setFace(cara);
  cart.pose({ armR: saluda > 0 ? [0, 0, -2.4 * saluda + 0.3 * sin(t * 12) * saluda] : [-1.25, 0, -0.05], armL: [-1.25, 0, 0.05], legL: [-0.6 + 0.45 * sin(ph * 2 * PI), 0, 0.05], legR: [-0.6 - 0.45 * sin(ph * 2 * PI), 0, -0.05],
    head: [0.05, saluda > 0 ? -0.6 * dir * saluda : 0.25 * dir, 0], lean: 0.12 - 0.15 * frena, snap: true }); }
// el mueble del correo: cajón que no termina de salir, lleno de sobres para Lola
const CJ = { x: 2.05, z: -1.55 }, CJW = 0.5, CJH = 0.32, CJY = 0.42;
const mueble = G(); { const M = 0x8a5a33, F2 = 0xb9783f; mueble.add(rbox(1.3, 1.25, 0.62, M, { y: 0.625, r: 0.02 }));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { if (r === 0 && c === 0) continue; mueble.add(rbox(0.56, 0.34, 0.03, F2, { x: -0.31 + c * 0.62, y: 0.26 + r * 0.4, z: 0.31, r: 0.01 })); mueble.add(rbox(0.14, 0.04, 0.04, 0xffd23a, { x: -0.31 + c * 0.62, y: 0.3 + r * 0.4, z: 0.34, r: 0.01 })); }
  mueble.position.set(CJ.x + 0.31, 0, CJ.z); }
E.prop(mueble);
const cajon = G(); const bandeja = G(); cajon.add(bandeja); const frenteC = G(); cajon.add(frenteC);
{ const F2 = 0xb9783f; bandeja.add(rbox(CJW, 0.02, 1, F2, { y: 0.01, z: -0.5 })); for (const s of [-1, 1]) bandeja.add(rbox(0.02, CJH, 1, F2, { x: s * (CJW / 2 - 0.01), y: CJH / 2, z: -0.5 }));
  frenteC.add(rbox(0.56, 0.34, 0.03, F2, { y: CJH / 2, r: 0.01 })); frenteC.add(rbox(0.14, 0.04, 0.04, 0xffd23a, { y: CJH / 2 + 0.04, z: 0.03, r: 0.01 })); }
cajon.position.set(CJ.x, CJY - 0.16, CJ.z + 0.31); E.prop(cajon);
const NSOB = 900, LMAX = 7.5;
const sobresI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.006, 0.113), [toy(0xf2dcb4), toy(0xf2dcb4), new THREE.MeshStandardMaterial({ map: texSobre('lola', { sello: false }), roughness: 0.85 }), toy(0xf2dcb4), toy(0xf2dcb4), toy(0xf2dcb4)], NSOB);
sobresI.frustumCulled = false; sobresI.castShadow = false; E.prop(sobresI);
const SOB = Array.from({ length: NSOB }, (_, i) => ({ z: hs(i, 1) * LMAX, x: (hs(i, 2) - 0.5) * (CJW - 0.14), y: 0.03 + hs(i, 3) * (CJH + 0.06) + (hs(i, 6) < 0.25 ? 0.06 : 0), ry: (hs(i, 4) - 0.5) * 0.9, rx: (hs(i, 5) - 0.5) * 0.5, rz: (hs(i, 7) - 0.5) * 0.4 }));
const _o = new THREE.Object3D();
let sacado = 0;                                              // cuánto salió el cajón (m)
function ponerCajon(s, { lleno = 1 } = {}) {
  sacado = s; frenteC.position.z = s; bandeja.scale.z = s + 0.55; bandeja.position.z = s;
  cajon.updateMatrixWorld(true);
  let j = 0; for (let i = 0; i < NSOB; i++) { const q = SOB[i]; const zz = s - 0.06 - q.z; if (zz < -0.5 || q.y > CJH * lleno + 0.1) continue;
    _o.position.set(q.x, q.y, zz); _o.rotation.set(q.rx, q.ry, q.rz); _o.scale.setScalar(1); _o.updateMatrix(); _o.matrix.premultiply(cajon.matrixWorld); sobresI.setMatrixAt(j++, _o.matrix); }
  sobresI.count = j; sobresI.instanceMatrix.needsUpdate = true; }
// cartas abiertas (HUSS) encima del cajón y la montaña donde se sienta Lola
const NAB = 70;
const abiertasI = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.15, 0.195), matPapel(texCarta(['HUSS'], { estilo: 'huss', seed: 2 })), NAB); abiertasI.frustumCulled = false; E.prop(abiertasI);
function ponerAbiertas(s) { cajon.updateMatrixWorld(true); for (let i = 0; i < NAB; i++) { const zz = s - 0.1 - hs(i, 11) * Math.min(s, 2.6);
  _o.position.set((hs(i, 12) - 0.5) * (CJW - 0.1), CJH + 0.05 + 0.02 * hs(i, 13), zz); _o.rotation.set(-PI / 2 + (hs(i, 14) - 0.5) * 0.3, 0, (hs(i, 15) - 0.5) * 1.2); _o.scale.setScalar(1); _o.updateMatrix(); _o.matrix.premultiply(cajon.matrixWorld); abiertasI.setMatrixAt(i, _o.matrix); }
  abiertasI.count = NAB; abiertasI.instanceMatrix.needsUpdate = true; }
const MON = { x: -0.15, z: 1.35 }, MR = 0.75, MH = 0.5;
const NMON = 520;
const montanaI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.006, 0.113), [toy(0xf2dcb4), toy(0xf2dcb4), new THREE.MeshStandardMaterial({ map: texSobre('lola', { sello: false }), roughness: 0.85 }), toy(0xf2dcb4), toy(0xf2dcb4), toy(0xf2dcb4)], NMON + 40);
montanaI.frustumCulled = false; E.prop(montanaI);
{ let j = 0; for (let i = 0; i < NMON; i++) { const a = hs(i, 21) * PI * 2, r = Math.sqrt(hs(i, 22)) * MR, h = MH * (1 - (r / MR) ** 1.6) * (0.85 + 0.15 * hs(i, 25));
    _o.position.set(MON.x + cos(a) * r, h, MON.z + sin(a) * r); _o.rotation.set((hs(i, 23) - 0.5) * 0.6, hs(i, 24) * 6, (hs(i, 26) - 0.5) * 0.6); _o.updateMatrix(); montanaI.setMatrixAt(j++, _o.matrix); }
  for (let i = 0; i < 40; i++) { const a = hs(i, 31) * PI * 2, r = MR + 0.1 + 0.6 * hs(i, 32); _o.position.set(MON.x + cos(a) * r, 0.004, MON.z + sin(a) * r); _o.rotation.set(0, hs(i, 33) * 6, 0); _o.updateMatrix(); montanaI.setMatrixAt(j++, _o.matrix); }
  montanaI.count = j; montanaI.instanceMatrix.needsUpdate = true; }
const monAb = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.15, 0.195), matPapel(texCarta(['HUSS'], { estilo: 'huss', seed: 3 })), 30); monAb.frustumCulled = false; E.prop(monAb);
{ for (let i = 0; i < 30; i++) { const a = hs(i, 41) * PI * 2, r = Math.sqrt(hs(i, 42)) * MR * 0.95, h = MH * (1 - (r / MR) ** 1.6) + 0.015; _o.position.set(MON.x + cos(a) * r, h, MON.z + sin(a) * r); _o.rotation.set(-PI / 2 + 0.3 * (hs(i, 43) - 0.5), 0, hs(i, 44) * 6); _o.updateMatrix(); monAb.setMatrixAt(i, _o.matrix); } monAb.instanceMatrix.needsUpdate = true; }

// ------------------------------------------------ planos: envoltorio ------------------------------------------------
const AGUA = new Set();                                         // planos con charco/salpicones/lluvia que actualizar
const plano = d => {
  const on = d.on, post = d.post; if (typeof d.cam === 'function') d.camPost = true;   // cámaras que siguen a alguien: después de posar
  d.on =(t, u, kk, dd) => { lolaAcostada = false; lola.root.scale.setScalar(1); if (on) on(t, u, kk, dd); };
  d.post = (t, u, kk, dd) => { if (post) post(t, u, kk, dd); for (const c of [cart, cart2]) if ((d.cast || []).includes(c) && !d.gorraMano) { const g = castCart(c), sinG = c === cart && d.t >= F[33].start - 0.01 && d.t < F[48].start - 0.01; g.visible = !sinG; if (!sinG) ponerGorra(c, g); }
    if ((d.ver || []).includes(charco.g)) charco.update(t); sp.update(t); if (d.llueve) { _c.set(0, 0, -3).applyMatrix4(camera.matrixWorld); ll.update(t, camera.position, _c, 1); } };
  const vv = [...(d.ver || [])]; for (const c of d.cast || []) if (c === cart || c === cart2) vv.push(castCart(c));
  d.ver = vv; const ent = d.entrar; d.entrar = () => { ll.mesh.visible = false; ll.anillos.visible = false; telar.visible = !!d.telar; if (ent) ent(); };
  return E.plano(d);
};
const V0 = new THREE.Vector3();
let lolaAcostada = false;
/** Cámara que encuadra una cara a la altura yC (la cara en el tercio de arriba, el subtítulo cae en el pecho). */
function enc(p, yC, { d = 1.8, yaw = 0, lado = 0, fov = 40, acerca = 0.14, dy = 0.05, arriba = 0.42 } = {}) {
  const hh = d * Math.tan(fov * PI / 360), look = yC - arriba * hh;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, yC + dy, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, look, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, look + 0.005, p.z], fov }];
}
const cam2 = (a, la, b, lb, fov = 44, fov2 = fov) => [{ pos: a, look: la, fov }, { pos: b, look: lb, fov: fov2 }];
const YL = 0.92, YA = 1.12;                                       // altura de la cara de Lola y de un adulto
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
  const Gs = husses(i), gs = golpesHuss(inicioTrioHuss(Gs));
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.3); });
  cams.forEach((cam, j) => plano({ ...base, t: gs[j], cam, golpes: [[gs[j], amp]], on: (t, u, kk) => on(t, j, u, kk), post: post ? (t, u, kk) => post(t, j, u, kk) : undefined }));
  return gs;
}
/** Un objeto en la mano (o entre las dos): mira a la cámara si `aCam`, si no sigue el giro del personaje. */
function enMano(o, c, lado = 'R', { adelante = 0.06, sube = 0.04, aCam = false, giro = 0, inclina = 0, dos = false } = {}) {
  if (dos) { c.hand('L', _a); c.hand('R', _b); _a.lerp(_b, 0.5); } else c.hand(lado, _a);
  const yaw = c.root.rotation.y; o.position.set(_a.x + sin(yaw) * adelante, _a.y + sube, _a.z + cos(yaw) * adelante);
  if (aCam) { o.quaternion.copy(camera.quaternion); if (inclina) o.rotateX(inclina); if (giro) o.rotateZ(giro); }
  else o.rotation.set(inclina, yaw + giro, 0);
}
/** Inserto: el objeto delante de la cámara, mirándola (primer plano de un sobre o una carta). */
function inserto(o, dist = 0.42, px = 0, py = 0, rz = 0) { camera.updateMatrixWorld(); _a.set(px, py, -dist).applyMatrix4(camera.matrixWorld); o.position.copy(_a); o.quaternion.copy(camera.quaternion); if (rz) o.rotateZ(rz); }

// ------------------------------------------------ poses y lugares comunes ------------------------------------------------
const tibio = E.prop(velo(0xffa040));
const SENT = { legL: [-1.25, 0, 0.05], legR: [-1.25, 0, -0.05] };
const sentY = h => h + lola.dims.dep * 0.5 - lola.dims.leg;           // root y para sentarse en un asiento de alto h
const ESC = { x: 2.4, z: -1.13 }, HESC = 0.27;                        // escalón de la casa de Lola (cuadra)
const LB = { x: 2.98, z: -0.5 };                                       // Lola al lado de su buzón
const lolaEsc = (t, cara0, extra = {}) => { put(lola, ESC.x, ESC.z, 0, sentY(HESC)); lola.setFace(cara0); lola.pose({ ...ANIM.idle(t), ...SENT, armL: [-0.5, 0, 0.12], armR: [-0.5, 0, -0.12], lean: 0.06, ...extra }); };
const levantarCarta = (t, sube = 1) => ({ armL: [-1.25 * sube, 0, -0.28], armR: [-1.25 * sube, 0, 0.28] });
/** Sostener una carta/sobre con las dos manos delante de la cara (lee). */
const leer = (o, c, { adelante = 0.1, sube = 0.06, inclina = -0.25 } = {}) => { c.hand('L', _a); c.hand('R', _b); _a.lerp(_b, 0.5); const yaw = c.root.rotation.y;
  o.position.set(_a.x + sin(yaw) * adelante, _a.y + sube, _a.z + cos(yaw) * adelante); o.rotation.set(inclina, yaw + PI, 0, 'YXZ'); };
/** Mostrar un sobre/carta al lado de la cara, de frente a cámara. */
/** Mostrar un sobre/carta al lado de la cara, de frente a cámara: la mano lo agarra del borde de abajo. */
const mostrar = (o, c, lado = 'R', o2 = {}) => { c.headTop(_a); _a.y -= c.dims.hH * (0.55 + (o2.baja ?? 0)); camera.updateMatrixWorld();
  _v.set((lado === 'R' ? -1 : 1), 0, 0).applyQuaternion(camera.quaternion); _a.addScaledVector(_v, o2.afuera ?? 0.3);
  _v.copy(camera.position).sub(_a).normalize(); _a.addScaledVector(_v, o2.cerca ?? 0.12); o.position.copy(_a); o.quaternion.copy(camera.quaternion); o.rotateZ((lado === 'R' ? 1 : -1) * 0.1); };

const brazoMostrar = (lado = 'R', k2 = 1) => (lado === 'R' ? { armR: [-0.55 * k2, 0, -1.05 * k2] } : { armL: [-0.55 * k2, 0, 1.05 * k2] });
const tapa = a => { tapaL.rotation.x = a; };
const titoBuzon = (t, sube = 0, o = {}) => { tito.g.position.set(BZ.x, YB - BH / 2 + 0.04 + sube, BZ.z + 0.1 + 0.08 * Math.min(1, sube / 0.12)); tito.g.rotation.set(0, o.giro ?? 0, 0); tito.g.scale.setScalar(o.esc ?? 0.62); tito.anim(t, { mira: o.mira ?? [0.1, 0], ...(o.an || {}) }); };

// ================================================ 0-2 · EL GANCHO ================================================
// INTRO (13-dic, FORMULA_PRIMEROS_4S.md): 3 cortes SECOS en 0-4 s, cada uno al empezar una palabra; cámara siempre empujando.
//   P1 0 → "reciben/gets"−0,05: AÉREO 3/4 en picado de la calle: los vecinos en sus buzones con su sobre, el cartero repartiendo;
//      dron hacia adelante: escala +40 % en 0,30 s (ease-out cúbico) y después +6 %/s; roll 0.
//   P2 → "menos/except"−0,05: el vecino muestra su sobre: la estampilla es ÉL, de viejo; push 10 %/s, roll 5° (el único inclinado).
//   P3 → frase 1: Lola al lado de su buzón vacío, A CÁMARA; push 10 %/s, roll 0.
//   1 "Yo recibo esto." igual que antes (con push). Trío: UN plano (sin los 3 mini-planos), zoom-punch + temblor en cada huss (E.alDibujar).
const fovMag = (fov, m) => 2 * Math.atan(Math.tan(fov * PI / 360) / m) * 360 / PI;
const push = (c0, rate) => (t, u) => { const c = c0[0]; return { pos: c.pos, look: c.look, fov: fovMag(c.fov ?? 38, 1 + rate * Math.max(0, u)), roll: c.roll || 0 }; };
const T_CART = W(0, 'reciben', 'gets') - 0.05, T_MENOS = W(0, 'menos', 'except') - 0.05;
const b1 = buzonCerca(-2.0), b2 = buzonCerca(4.5);
const VC1 = { x: b1.x - 0.5, z: b1.z + 0.55 };
const VC2 = { x: b2.x - 0.5, z: b2.z + 0.55 };
const vecMuestra = (t, u, e = 1) => { put(vec[0], VC1.x, VC1.z, 0.25); vec[0].setFace(u > 0.5 ? 'risa' : 'feliz'); vec[0].pose({ ...ANIM.idle(t), ...brazoMostrar('R', e), head: [0.02, -0.3 * e, 0.08] }); };
const cartReparte = t => { const x = b1.x + 2.4 - 0.9 * (t / 2); put(cart, x, 0.45, -PI / 2); cart.setFace('feliz'); cart.pose({ ...ANIM.step(cart, 0.9 * t), armR: [-0.6, 0, -0.1] }); };
// P1 · aéreo de la calle
plano({ t: 0, set: cal, cast: [vec[0], cart, vec[1]], ver: [sVec], zoom: 1,
  on(t, u) { vecMuestra(t, u, EASE.back(lin(t, 0.05, 0.5))); cartReparte(t);
    put(vec[1], VC2.x + 1.6, VC2.z - 0.3, -0.5); vec[1].setFace('feliz'); vec[1].pose({ ...ANIM.idle(t, 1), ...levantarCarta(t), head: [0.3, 0, 0] }); },
  post() { mostrar(sVec, vec[0], 'R', { adelante: 0.1, sube: 0.05 }); },
  cam: (t, u) => { const q = clamp(u / 0.3, 0, 1), m = 1 + 0.4 * (1 - (1 - q) ** 3) + 0.06 * Math.max(0, u - 0.3), a = 0.75 - 0.04 * u, R = 4.4 - 0.25 * u, h = 3.6 - 0.2 * u;
    const cx = VC1.x + 0.6, cz = VC1.z + 0.1; return { pos: [cx + sin(a) * R, h, cz + cos(a) * R], look: [cx, 0.7, cz], fov: fovMag(54, m), roll: 0 }; } });
sfx(0.03, 'whoosh', 0.3); sfx(0.05, 'pop', 0.3); sfx(0.4, 'tap', 0.2);
// P2 · "…reciben cartas de ellos mismos, de viejos…": el vecino muestra su sobre (la estampilla es él, de viejo); el cartero sigue repartiendo
plano({ t: T_CART, set: cal, cast: [vec[0], cart], ver: [sVec],
  on(t, u) { vecMuestra(t, u); cartReparte(t); },
  post() { mostrar(sVec, vec[0], 'R', { adelante: 0.1, sube: 0.05 }); },
  cam: push([{ pos: [VC1.x + 0.5, 1.2, VC1.z + 1.85], look: [VC1.x + 0.1, 1.0, VC1.z], fov: 40, roll: 0.087 }], 0.15) });
// P3 · "…menos yo." (Lola al lado de su buzón abierto y vacío; A CÁMARA)
plano({ t: T_MENOS, set: cdr, cast: [lola], ver: [buzL],
  on(t, u) { put(lola, LB.x, LB.z, 0.05); lola.setFace(u > 0.25 ? 'aburrida' : 'neutral'); lola.pose(lolaIdle(t, { head: [0.02, 0, 0.07], armL: [-0.3, 0, 0.1] })); tapa(1.75); },
  cam: push(enc({ x: LB.x + 0.22, z: LB.z }, YL, { d: 1.9, lado: 0.12, fov: 42, arriba: 0.3 }), 0.10) });
// 1 · "Yo recibo esto." (abre la tapa: adentro vive Tito, que se asoma)
const T1 = F[1].start;
plano({ t: T1, set: cdr, cast: [lola], ver: [buzL, tito.g],
  on(t, u) { put(lola, LB.x - 0.05, LB.z - 0.15, PI / 2 - 0.15); lola.setFace(u > 0.4 ? 'picara' : 'neutral'); const e = sm(u, 0.0, 0.25);
    lola.pose(lolaIdle(t, { armR: [-1.35 + 0.3 * e, 0, -0.05], head: [0.1, -0.35 * sm(u, 0.45, 0.7), 0] })); tapa(1.75 * EASE.back(lin(u, 0.02, 0.22)));
    titoBuzon(t, 0.12 * EASE.back(lin(u, 0.25, 0.55)), { mira: [0.1, 0.3 * sin(t * 2)] }); },
  cam: push([{ pos: [BZ.x + 0.85, 1.02, BZ.z + 1.35], look: [BZ.x - 0.2, 0.82, BZ.z], fov: 42 }], 0.15) });
sfx(T1 + 0.05, 'clang', 0.3); sfx(T1 + 0.4, 'pop', 0.25);
// 2 · trío: tres golpes a la tapa (abre-cierra-abre); Tito salta con cada uno  (UN plano, punch en cada huss)
const g2 = GS(2);
const TAPA2 = [0.0, 1.75, 0.0, 1.75];          // antes del trío cerrada; g0 abre, g1 cierra, g2 abre
const tapaTrio = t => { let a = TAPA2[0]; for (let j = 0; j < 3; j++) { const e = EASE.in(lin(t, g2[j] - 0.07, g2[j])); if (t >= g2[j] - 0.07) a = lerp(TAPA2[j], TAPA2[j + 1], e) + (t > g2[j] ? 0.12 * Math.exp(-14 * (t - g2[j])) * sin(40 * (t - g2[j])) : 0); } return a; };
const manoTrio = t => { let p = 0; for (const g of g2) p = Math.max(p, bell(t, g - 0.09, g + 0.06)); return p; };
const cualG = (t, gs, a = 0.03) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
husses(2).forEach(g => { sfx(g, 'pop', 0.55); sfx(g + 0.03, 'puff', 0.3); });
plano({ t: g2[0], set: cdr, cast: [lola], ver: [buzL, tito.g, ...gL], zoom: 0.95,
  on(t) { put(lola, LB.x - 0.02, LB.z - 0.05, 0.85); lola.setFace('grito'); const p = manoTrio(t);
    lola.pose(lolaIdle(t, { armR: [-1.9 + 0.75 * p, 0, -0.05], armL: [-0.3, 0, 0.2], head: [0.05 - 0.05 * p, -0.1, 0.05], crouch: 0.08 * p, y: 0 })); tapa(tapaTrio(t));
    const s = saltitoHuss(t, g2, { alto: 0.06, sube: 0.1, cae: 0.12, aplaste: 0 }); titoBuzon(t, 0.01 + s.y, { esc: 0.5, an: { vuela: s.y > 0.02 ? 0.6 : 0, aleteo: 8 }, mira: [0.2, 0.2] }); },
  post(t) { const j = cualG(t, g2); globos(t, j, g2); gL[j].rotateZ(j % 2 ? -0.087 : 0.087); },
  cam: enc({ x: LB.x + 0.2, z: LB.z }, YL, { d: 1.9, yaw: 0.35, lado: 0.1, fov: 44, acerca: 0.1, arriba: 0.3 }) });
g2.forEach(g => sfx(g, 'thud', 0.35));
const T1_PLANO = g2[0];
/** Zoom-punch del huss (fórmula del nicho) y temblor (fracción del ancho). */
const punchHuss = (t, gs) => gs.reduce((m, g) => { const f = (t - g) * 30; if (f < 0) return m;
  const v = f < 4 ? 0.18 * (1 - (1 - f / 4) ** 3) : f < 10 ? 0.18 : f < 16 ? 0.18 - 0.10 * (f - 10) / 6 : 0.08; return Math.max(m, v); }, 0);
const temblor = (t, gs) => gs.reduce((s, g) => { const f = (t - g) * 30; return f >= 0 && f < 6 ? s + 0.015 * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : s; }, 0);

// ================================================ 3-11 · LA REGLA Y LOS EJEMPLOS ================================================
// 3 · "Vienen del futuro." (primer plano del sobre: matasellos con reloj de arena)  "Las escribes tú, de viejo." (vecino y su estampilla)
const T_LAS = W(3, 'las', 'you');
plano({ t: F[3].start, set: cal, cast: [vec[0]], ver: [sReloj],
  on(t) { put(vec[0], VC1.x, VC1.z, 0.25); vec[0].setFace('feliz'); vec[0].pose(lolaIdle(t)); },
  post(t, u) { inserto(sReloj, 0.5 - 0.05 * u, -0.005, 0.02, 0.06 * sin(t * 1.3)); },
  cam: cam2([VC1.x + 0.9, 1.2, VC1.z + 1.8], [VC1.x, 1.1, VC1.z], [VC1.x + 0.85, 1.18, VC1.z + 1.7], [VC1.x, 1.1, VC1.z], 40) });
sfx(F[3].start + 0.05, 'riser', 0.2);
plano({ t: T_LAS, set: cal, cast: [vec[0]], ver: [sVec],
  on(t, u) { put(vec[0], VC1.x, VC1.z, 0.1); vec[0].setFace('picara'); vec[0].pose({ ...ANIM.idle(t), ...brazoMostrar('R', 1), head: [0.02, -0.15, 0.06] }); },
  post() { mostrar(sVec, vec[0], 'R', { adelante: 0.1, sube: 0.08 }); },
  cam: (t, u) => { vec[0].headTop(_a); return { pos: [_a.x - 0.15, _a.y - 0.1, _a.z + 1.05 - 0.08 * u], look: [_a.x - 0.12, _a.y - 0.22, _a.z], fov: 40 }; } });
// 4 · "Te avisan lo que no tienes que hacer." (lee y da un paso al costado: le cae una maceta justo donde estaba)
const P4 = { x: -4.0, z: 0.1 }, T_MAC = mitad(4, 0.62), T_PASO = mitad(4, 0.3);
plano({ t: F[4].start, set: cal, cast: [vec[3]], ver: [cVec, maceta, ...tiestos],
  on(t, u) { const paso = EASE.inOut(lin(t, T_PASO, T_PASO + 0.25)); put(vec[3], P4.x + 0.55 * paso, P4.z - 0.15 * paso, 0.2); vec[3].setFace(t > T_MAC ? 'sorprendida' : 'neutral');
    vec[3].pose({ ...ANIM.idle(t, 3), ...levantarCarta(t), head: [t > T_MAC ? -0.1 : 0.3, t > T_MAC ? -0.5 : 0, 0], ...(paso > 0 && paso < 1 ? ANIM.step(vec[3], 0.55 * paso) : {}) }); },
  post(t) { leer(cVec, vec[3]); const fy = t < T_MAC ? 3.6 - 3.6 * ((t - (T_MAC - 0.55)) / 0.55) ** 2 : 0; maceta.visible = t < T_MAC; maceta.position.set(P4.x, Math.max(0.11, Math.min(3.6, fy)), P4.z); maceta.rotation.set(0.4 * (t - T_MAC), 0, 0.3);
    tiestos.forEach((m, i) => { const s = t - T_MAC; m.visible = s > 0; if (s <= 0) return; const a = i / 6 * PI * 2 + 0.3, v = 0.9 + 0.5 * hs(i, 7), d = Math.min(s, 0.35);
      m.position.set(P4.x + cos(a) * v * d, Math.max(0.025, 0.12 + 1.6 * d - 4.9 * d * d), P4.z + sin(a) * v * d * 0.7); m.rotation.set(s * 6 * hs(i, 2), s * 5, 0); }); },
  cam: cam2([P4.x + 0.2, 1.15, P4.z + 2.5], [P4.x + 0.2, 0.95, P4.z], [P4.x + 0.15, 1.12, P4.z + 2.3], [P4.x + 0.2, 0.93, P4.z], 46) });
sfx(T_MAC - 0.4, 'whoosh', 0.25); sfx(T_MAC, 'thud', 0.55); sfx(T_MAC + 0.02, 'clang', 0.25);
// 5 · panadería: el panadero lee con anteojos, el salero en la otra mano
const PAN = { x: 1.3, z: -1.45 };
const panaMostrador = (t, cara0, extra = {}) => { put(pana, PAN.x, PAN.z, 0); pana.setFace(cara0); pana.pose({ ...ANIM.idle(t), ...extra }); };
plano({ t: F[5].start, set: pan, cast: [pana], ver: [cPan, salero],
  on(t, u) { panaMostrador(t, u > 0.6 ? 'sorprendida' : 'neutral', { armL: [-1.45, 0, -0.32], armR: [-1.0, 0, 0.1], head: [0.2, 0.1 * sin(t * 1.5), 0] }); },
  post() { pana.hand('L', _a); cPan.position.set(_a.x + 0.06, _a.y + 0.12, _a.z + 0.08); cPan.rotation.set(-0.3, -0.4, 0.05);
    pana.hand('R', _b); salero.position.set(_b.x, _b.y + 0.02, _b.z + 0.04); salero.rotation.set(0.3, 0, 0); },
  cam: enc(PAN, YA, { d: 1.9, lado: -0.25, fov: 40, arriba: 0.32 }) });
sfx(F[5].start + 0.1, 'whoosh', 0.2);
// 6 · "No le puso. Vendió todo." (cartel AGOTADO; el panadero festeja, la canasta vacía)
plano({ t: F[6].start, set: pan, cast: [pana], ver: [agotado],
  on(t, u) { panaMostrador(t, 'risa', ANIM.cheer(t)); },
  post(t, u) { const e = EASE.back(lin(u, 0.05, 0.3)); agotado.position.set(PAN.x + 0.05, 1.5 - 0.15 * (1 - e), PAN.z + 0.75); agotado.rotation.set(0, 0, 0.06 * sin(t * 3) * e); agotado.scale.setScalar(0.4 + 0.6 * e); },
  cam: enc(PAN, YA + 0.1, { d: 2.0, lado: 0.1, fov: 46, arriba: 0.2 }) });
sfx(F[6].start + 0.1, 'pop', 0.35); sfx(F[6].start + 0.3, 'boom', 0.12);
// 7 · despacho: la alcaldesa lee y abre un paraguas ADENTRO
const ALC = { x: 0, z: -0.59 }, T_PAR = mitad(7, 0.5);
plano({ t: F[7].start, set: des, cast: [alc], ver: [cAlc, paAlc.g],
  on(t, u) { put(alc, ALC.x, ALC.z, 0); alc.setFace(t > T_PAR ? 'picara' : 'neutral'); alc.pose({ ...ANIM.idle(t), armL: [-1.4, 0, -0.3], armR: [t > T_PAR - 0.2 ? -1.45 : -0.3, 0, -0.2], head: [t > T_PAR ? -0.15 : 0.2, 0, 0] }); },
  post(t) { alc.hand('L', _a); cAlc.position.set(_a.x + 0.04, _a.y + 0.12, _a.z + 0.07); cAlc.rotation.set(-0.25, 0.3, 0); paAlc.enMano(alc, 'R'); paAlc.abrir(EASE.back(lin(t, T_PAR, T_PAR + 0.35))); },
  cam: enc(ALC, YA + 0.25, { d: 2.9, lado: 0.2, fov: 48, arriba: 0.1 }) });
sfx(T_PAR, 'puff', 0.4); sfx(T_PAR + 0.05, 'pop', 0.3);
// 8 · "Llovió. Fue la única seca." (plaza bajo la lluvia: todos empapados y tristes, ella con su paraguas)
const PL = { x: -1.5, z: 1.4 };
const MOJ = [[vec[1], -0.9, -0.5], [vec[2], 0.85, -0.6], [vec[4], -1.6, -1.3], [pana, 1.5, -1.4], [abu, 0.2, -1.5], [vec[5], -0.2, -2.3]];
plano({ t: F[8].start, set: plzR, cast: [alc, ...MOJ.map(m => m[0])], ver: [paAlc.g], llueve: true,
  on(t, u) { put(alc, PL.x, PL.z, 0); alc.setFace('feliz'); alc.pose({ ...ANIM.idle(t), armR: [-2.15, 0, -0.15], head: [-0.05, 0.2 * sin(t * 0.8), 0.05] });
    MOJ.forEach(([c, dx, dz], j) => { put(c, PL.x + dx, PL.z + dz, hacia({ x: PL.x + dx, z: PL.z + dz }, PL) * 0.4); c.setFace(j % 2 ? 'triste' : 'enojada'); c.pose({ ...ANIM.idle(t, j), armL: [-0.15, 0, -0.05], armR: [-0.15, 0, 0.05], head: [0.28, 0.1 * sin(t + j), 0], crouch: 0.12, lean: 0.12 }); }); },
  post(t) { paAlc.enMano(alc, 'R'); paAlc.abrir(1); },
  cam: cam2([PL.x + 0.4, 1.35, PL.z + 3.0], [PL.x, 1.0, PL.z - 0.7], [PL.x + 0.35, 1.3, PL.z + 2.7], [PL.x, 1.0, PL.z - 0.7], 46) });
sfx(F[8].start, 'hiss', 0.35);
// 9 · bingo: "La del bingo: 'El veintitrés.'" (besa el cartón)  "Ganó tres seguidas." (un premio en cada mano y uno en la cabeza)
const BN = { x: 0.22, z: 0.15 }, T_GANO = W(9, 'gano', 'won');
plano({ t: F[9].start, set: bin, cast: [abu], ver: [carton, cBin],
  on(t, u) { put(abu, BN.x, BN.z, 0); abu.setFace(u > 0.45 ? 'ojos_cerrados' : 'feliz'); const e = sm(u, 0.35, 0.6); abu.pose({ ...ANIM.idle(t), armL: [-1.1 - 0.9 * e, 0, -0.3 + 0.1 * e], armR: [-1.1 - 0.9 * e, 0, 0.3 - 0.1 * e], head: [0.2 - 0.25 * e, 0, 0] }); },
  post(t, u) { leer(carton, abu, { adelante: 0.1, sube: -0.05, inclina: -0.2 }); carton.scale.setScalar(0.8); carton.rotation.y += PI; abu.hand('R', _a); cBin.position.set(_a.x - 0.25, _a.y - 0.18, _a.z + 0.2); cBin.rotation.set(-1.2, 0, 0.3); },
  cam: enc(BN, 1.0, { d: 1.7, lado: 0.15, fov: 42, arriba: 0.3 }) });
sfx(F[9].start + 0.1, 'whoosh', 0.2); sfx(mitad(9, 0.4), 'pop', 0.3);
plano({ t: T_GANO, set: bin, cast: [abu], ver: premios,
  on(t, u) { put(abu, BN.x, BN.z, 0); abu.setFace('risa'); abu.pose({ ...ANIM.idle(t), armL: [-0.2, 0, 2.3 + 0.1 * sin(t * 8)], armR: [-0.2, 0, -2.3 - 0.1 * sin(t * 8 + 1)], y: 0.03 * Math.abs(sin(t * 7)) }); },
  post(t, u) { const ks = [0, 0.15, 0.3]; premios.forEach((p, j) => { const e = EASE.back(lin(u, ks[j], ks[j] + 0.25)); p.scale.setScalar(0.001 + e * (j === 2 ? 1.1 : 1));
    if (j < 2) { abu.hand(j ? 'R' : 'L', _a); p.position.set(_a.x, _a.y + 0.02, _a.z); } else { abu.headTop(_a); p.position.set(_a.x, _a.y - 0.03, _a.z); } p.rotation.set(0, 0.3 * sin(t * 2 + j), 0); }); },
  cam: enc(BN, 1.15, { d: 2.1, lado: -0.15, fov: 46, arriba: 0.2 }) });
[0, 0.15, 0.3].forEach(k2 => sfx(T_GANO + 0.05 + k2 * (F[9].end - T_GANO), 'pop', 0.3));
// 10 · "El cartero se reparte las suyas." (lee su sobre: él, de viejo)  "Se toca el timbre." (se abre la puerta y… es él)
const T_TIMB = ES ? exacta(10, ['se'], 1) - 0.06 : W(10, 'rings', 'rings');
const CA0 = { x: PCA.x + 1.4, z: 0.25 };
plano({ t: F[10].start, set: cal, cast: [cart], ver: [casaCart.group, sCart, timbre],
  on(t, u) { const d = 0.9 * u; put(cart, CA0.x - d, CA0.z - 0.2 * u, -PI / 2 + 0.45); cart.setFace('feliz'); cart.pose({ ...ANIM.step(cart, d), armL: [-1.3, 0, -0.25], armR: [-1.3, 0, 0.25], head: [0.3, 0, 0] }); },
  post() { leer(sCart, cart, { inclina: -0.6 }); sCart.rotation.y += PI; },
  cam: cam2([CA0.x - 1.7, 1.25, CA0.z + 1.3], [CA0.x - 0.4, 1.05, CA0.z - 0.1], [CA0.x - 1.6, 1.24, CA0.z + 1.2], [CA0.x - 0.5, 1.05, CA0.z - 0.1], 42) });
sfx(F[10].start + 0.1, 'step', 0.2); sfx(F[10].start + 0.45, 'step', 0.2);
plano({ t: T_TIMB, set: cal, cast: [cart, cart2], ver: [casaCart.group, sCart, timbre],
  on(t, u) { const tt = t - T_TIMB; put(cart, PCA.x + 0.62, -0.25, -PI / 2 + 0.25); cart.setFace(tt > 0.45 ? 'sorprendida' : 'neutral');
    cart.pose({ ...ANIM.idle(t), armR: [-1.6 * bell(tt, 0.0, 0.4) - (tt > 0.4 ? 0.4 : 0), 0, -0.4 * bell(tt, 0, 0.4)], armL: [-1.2, 0, -0.2], head: [0, tt > 0.45 ? 0.5 : 0, 0] });
    const sale = EASE.out(lin(tt, 0.35, 0.65)); put(cart2, PCA.x, -1.05 + 0.45 * sale, PI * 0.25 * sale); cart2.setFace('sorprendida'); cart2.pose({ ...ANIM.idle(t, 2), armR: [-1.2 * sale, 0, 0.2], head: [0.02, -0.3 * sale, 0] }); },
  post(t) { const tt = t - T_TIMB; cart.hand('L', _a); sCart.position.set(_a.x, _a.y + 0.05, _a.z + 0.05); sCart.rotation.set(0, cart.root.rotation.y, 0.2);
    if (tt > 0.55) { cart2.hand('R', _b); sCart.position.lerp(_b, EASE.inOut(lin(tt, 0.55, 0.85))); } },
  cam: cam2([PCA.x - 0.75, 1.2, 1.35], [PCA.x + 0.35, 1.05, -0.5], [PCA.x - 0.68, 1.19, 1.25], [PCA.x + 0.35, 1.05, -0.55], 44) });
sfx(T_TIMB + 0.15, 'clang', 0.35); sfx(T_TIMB + 0.45, 'boom', 0.12);
// 11 · "Y a mí, nada." (el buzón de Lola, vacío, con telaraña; ella se asoma)
plano({ t: F[11].start, set: cdr, cast: [lola], ver: [buzL], telar: true,
  on(t, u) { put(lola, BZ.x - 0.15, BZ.z + 0.62, PI - 0.15); lola.setFace('triste'); lola.pose(lolaIdle(t, { head: [0.3, 0, 0.05], lean: 0.12, armR: [-0.9, 0, -0.1] })); tapa(1.75); },
  cam: cam2([BZ.x + 0.12, 0.9, BZ.z - 0.05], [BZ.x - 0.05, 0.95, BZ.z + 0.8], [BZ.x + 0.1, 0.9, BZ.z - 0.02], [BZ.x - 0.05, 0.96, BZ.z + 0.8], 50) });
sfx(F[11].start + 0.1, 'whoosh', 0.2);

// ================================================ 12-22 · LO QUE LE PASA A LOLA ================================================
// el correo por dentro: el cartero tira del cajón (se usa en el flash de la 12 y en la 33)
const CJF = () => CJ.z + 0.31 + sacado;                                   // z del frente del cajón
const cartTira = (t, u, s, cara0 = 'neutral') => { put(cart, CJ.x, CJF() + 0.42, PI); cart.setFace(cara0); cart.pose({ ...ANIM.idle(t), armL: [-1.25, 0, -0.12], armR: [-1.25, 0, 0.12], lean: -0.14, crouch: 0.12, ...ANIM.step(cart, s) }); };
// 12 · "Y cuando supe por qué…" (flash de medio segundo del cajón)  "…fue peor." (Lola en su buzón, A CÁMARA)
const T12B = F[12].start + 0.5;
plano({ t: F[12].start, set: cor, cast: [cart], ver: [mueble, cajon, sobresI],
  on(t, u) { const s = 1.2 + 2.2 * (t - F[12].start); ponerCajon(s); cartTira(t, u, s, 'sorprendida'); },
  cam: (t) => { const s = sacado; return { pos: [0.85, 1.55, CJ.z + s + 1.3], look: [CJ.x, 0.45, CJ.z + 0.3 + s * 0.5], fov: 50 }; } });
sfx(F[12].start, 'riser', 0.25);
plano({ t: T12B, set: cdr, cast: [lola], ver: [buzL], telar: true,
  on(t, u) { put(lola, LB.x, LB.z, 0.05); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [0.02, 0, -0.06] })); tapa(1.75); },
  cam: enc({ x: LB.x + 0.1, z: LB.z }, YL, { d: 1.6, lado: 0.05, fov: 40, arriba: 0.34 }) });
sfx(T12B, 'boom', 0.2);
// 13 · "Todas las mañanas espero en la puerta." (sentada en el escalón, el mentón en las manos)
const menton = { armL: [-2.45, 0, -0.42], armR: [-2.45, 0, 0.42], head: [0.12, 0, 0.06], lean: 0.16 };
plano({ t: F[13].start, set: cdr, cast: [lola], ver: [buzL],
  on(t) { lolaEsc(t, 'aburrida', menton); tapa(0); },
  cam: cam2([ESC.x + 0.7, 0.75, ESC.z + 2.0], [ESC.x, 0.55, ESC.z], [ESC.x + 0.6, 0.74, ESC.z + 1.8], [ESC.x, 0.56, ESC.z], 44) });
// 14 · "Todas las mañanas pasa de largo." (el cartero pasa en bici por delante, saluda y sigue)
plano({ t: F[14].start, set: cdr, cast: [lola, cart], ver: [buzL, biciG],
  on(t, u) { lolaEsc(t, u > 0.35 && u < 0.8 ? 'sorprendida' : 'aburrida', { ...menton, head: [0.1, 0.6 - 1.2 * u, 0.05] }); tapa(0); ciclista(-1.0 + 6.0 * u, t, { z: 1.85, saluda: bell(u, 0.2, 0.75), cara: 'feliz' }); },
  cam: cam2([ESC.x - 0.2, 0.95, 4.1], [ESC.x, 0.6, ESC.z], [ESC.x - 0.15, 0.94, 3.9], [ESC.x, 0.6, ESC.z], 46) });
sfx(F[14].start + 0.1, 'roll', 0.3); sfx(mitad(14, 0.45), 'clang', 0.2);
// 15 · "Empecé a preocuparme." (en la cama, de noche, mirando el techo)
const CAMAW = { x: -1.2, y: 0.6, z: -1.0 };
const manta = E.prop(rbox(0.7, 0.07, 0.6, 0xff8a1f, { r: 0.03 }));
function acostar(t, cara0, extra = {}) {
  lolaAcostada = true; lola.root.position.set(CAMAW.x, CAMAW.y, CAMAW.z); lola.root.rotation.set(-PI / 2, 0, PI / 2);
  lola.setFace(cara0); lola.pose({ ...ANIM.idle(t), armL: [0, 0, 0.12], armR: [0, 0, -0.12], legL: [0, 0, 0.02], legR: [0, 0, -0.02], ...extra });
  manta.position.set(CAMAW.x - 0.25, CAMAW.y + 0.05, CAMAW.z); }
const cabezaAcostada = out => { lola.parts.head.getWorldPosition(out); return out; };
plano({ t: F[15].start, set: cuN, cast: [lola], ver: [manta],
  on(t) { acostar(t, 'triste', { eyes: [0, 0.8] }); },
  cam: (t, u) => { cabezaAcostada(_a); return { pos: [_a.x + 0.12, _a.y + 0.85 - 0.04 * u, _a.z + 0.28], look: [_a.x + 0.06, _a.y, _a.z], roll: PI / 2, fov: 42 }; } });
// 16 · "¿Será que de grande no me acuerdo de mí?" (sentada en la cama, seria, A CÁMARA)
const CA = cuN.anchors.cama, CAMA = { x: CA.x + 0.35, z: CA.z + 0.55 };
const YS = 0.73;
const lolaCama = (t, cara0, extra = {}) => { put(lola, CAMA.x, CAMA.z, 0.12, sentY(0.52)); lola.setFace(cara0); lola.pose({ ...ANIM.idle(t), legL: [-1.5, 0, 0.04], legR: [-1.5, 0, -0.04], armL: [-0.4, 0, 0.1], armR: [-0.4, 0, -0.1], lean: 0.06, ...extra }); };
plano({ t: F[16].start, set: cuN, cast: [lola],
  on(t) { lolaCama(t, 'neutral', { head: [0.04, 0, 0.03] }); },
  cam: enc(CAMA, YS + 0.2, { d: 1.6, yaw: 0.12, lado: 0.05, fov: 40, arriba: 0.34 }) });
// 17 · "¿O que no sé escribir?" (inserto: una hoja con garabatos ilegibles)
plano({ t: F[17].start, set: cuN, cast: [], ver: [cGara],
  post(t, u) { inserto(cGara, 0.5 - 0.04 * u, 0, -0.01, 0.08 + 0.03 * sin(t)); },
  cam: cam2([1.3, 1.0, 0.3], [1.5, 0.55, -0.7], [1.28, 0.98, 0.25], [1.5, 0.55, -0.7], 40) });
sfx(F[17].start + 0.05, 'tap', 0.2);
// 18 · "Sin consejos, soy a la que le pasa todo." [COMPARTIBLE] (Lola camina por la vereda, resignada, con un curita nuevo)
plano({ t: F[18].start, set: cdr, cast: [lola],
  on(t, u) { const d = 0.55 * u; put(lola, -0.6, -0.45 + d, -0.15); lola.setFace('aburrida'); lola.pose({ ...ANIM.step(lola, d * 1.2, { swing: 0.3 }), head: [0.22, 0, 0.08], lean: 0.08 }); },
  cam: (t, u) => { const z = -0.45 + 0.55 * u; return { pos: [-0.75, 0.95, z + 1.75], look: [-0.62, 0.7, z], fov: 42 }; } });
// 19 · "Piso el charco que todos esquivan." (cuatro vecinos de frente saltan el charco a la vez; Lola lo pisa de lleno)
const FILA = [vec[1], vec[2], vec[4], vec[5]], ZF4 = [-0.5, -0.05, 0.4, 0.85];
const x19 = u => -0.9 + 3.4 * u, T19 = F[19].start, D19 = F[19].end - F[19].start;
const uDe = x => (x + 0.9) / 3.4;
const TJ19 = T19 + uDe(CHC.x - 0.38) * D19, TL19 = T19 + uDe(CHC.x + 1.25) * D19;
plano({ t: T19, set: cdr, cast: [lola, ...FILA], ver: [charco.g],
  on(t, u) { const x = x19(u); FILA.forEach((c, j) => { put(c, x, ZF4[j], PI / 2); c.setFace('neutral'); c.pose({ ...ANIM.step(c, 3.4 * u), ...ANIM.jump(t, TJ19 - 0.1, { h: 0.28, d: 0.6 }), head: [0.05, 0, 0] }); });
    const xl = x - 1.25; put(lola, Math.min(xl, CHC.x + 0.05), 0.15, PI / 2); lola.setFace(t > TL19 ? 'enojada' : 'aburrida'); lola.pose({ ...(t < TL19 ? ANIM.step(lola, 3.4 * u) : ANIM.idle(t)), head: [t > TL19 ? -0.05 : 0.2, 0, 0] }); },
  cam: cam2([CHC.x + 0.95, 1.05, 3.6], [CHC.x - 0.3, 0.55, 0.15], [CHC.x + 1.0, 1.03, 3.4], [CHC.x - 0.2, 0.55, 0.15], 46) });
if (TL19 < F[19].end) { sp.lanzar(TL19, [CHC.x, 0.02, 0.15], { n: 70, fuerza: 1.6, r: 0.15, hasta: F[19].end }); charco.onda(TL19, CHC.x, 0.15, { fuerza: 1.4 }); sfx(TL19, 'splash', 0.7); }
sfx(TJ19, 'whoosh', 0.25);
// 20 · "Me pega la pelota que todos vieron venir." (cancha: todos se agachan a la vez; la pelota le da a Lola)
const CN = { x: 0, z: 0.6 }, AG = [[vec[0], -1.0, 0.2], [vec[3], 1.0, 0.35], [abu, -0.65, -0.7], [vec[2], 0.75, -0.6]];
const T20 = F[20].start, D20 = F[20].end - F[20].start, TAG = T20 + 0.25 * D20, TPEG = T20 + 0.62 * D20;
plano({ t: T20, set: can, cast: [lola, ...AG.map(a => a[0])], ver: [pelota],
  on(t, u) { AG.forEach(([c, dx, dz], j) => { put(c, CN.x + dx, CN.z + dz, hacia({ x: CN.x + dx, z: CN.z + dz }, { x: -4, z: -3 }) * 0.6); const a = sm(t, TAG - 0.08, TAG + 0.08);
      c.setFace(a > 0.5 ? 'sorprendida' : 'neutral'); c.pose({ ...ANIM.idle(t, j), crouch: 0.55 * a, armL: [-2.6 * a, 0, -0.5 * a], armR: [-2.6 * a, 0, 0.5 * a], head: [0.35 * a, 0, 0] }); });
    put(lola, CN.x, CN.z, -0.35); const g0 = t > TPEG ? Math.exp(-5 * (t - TPEG)) : 0; lola.setFace(t > TPEG ? 'sorprendida' : 'neutral');
    lola.pose(lolaIdle(t, { head: [t > TPEG ? -0.3 * g0 : 0, -0.5, t > TPEG ? 0.3 * g0 : 0], lean: t > TPEG ? -0.15 * g0 : 0, armL: [t > TPEG ? -0.8 * g0 : 0, 0, 0.6 * g0], armR: [t > TPEG ? -0.8 * g0 : 0, 0, -0.6 * g0] })); },
  post(t) { lola.headTop(_a); const P0 = [-4.2, 1.6, -3.0], k2 = clamp((t - (TPEG - 0.45)) / 0.45, 0, 1);
    if (t < TPEG) pelota.position.set(lerp(P0[0], _a.x, k2), lerp(P0[1], _a.y - 0.04, k2) + 0.5 * sin(PI * k2), lerp(P0[2], _a.z, k2));
    else { const s = t - TPEG; pelota.position.set(_a.x - 1.2 * s, Math.max(0.12, _a.y + 2.2 * s - 4.9 * s * s), _a.z - 0.6 * s); } pelota.rotation.set(t * 9, t * 6, 0); },
  cam: cam2([CN.x + 0.6, 1.25, CN.z + 2.6], [CN.x - 0.2, 0.7, CN.z - 0.3], [CN.x + 0.55, 1.22, CN.z + 2.4], [CN.x - 0.2, 0.7, CN.z - 0.3], 48) });
sfx(TAG, 'whoosh', 0.3); sfx(TPEG, 'thud', 0.55); sfx(TPEG + 0.4, 'roll', 0.2);
// 21 · "¿El único pan salado del martes?" (panadería vacía, AGOTADO, una sola hogaza)  "El mío." (la muerde: cara de asco)
const T_MIO = W(21, 'el', 'mine', 1, 0);
const MOS = { x: 0.6, y: 0.79, z: -0.72 };                             // sobre el mostrador
plano({ t: F[21].start, set: pan, cast: [lola], ver: [agotado, hogaza],
  on(t, u) { put(lola, 0.55, 0.35, 0.2); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { armL: [-1.0, 0, -0.25], armR: [-1.0, 0, 0.25], head: [0.3, 0, 0.05] })); },
  post(t, u) { leer(hogaza, lola, { adelante: 0.12, sube: 0.06, inclina: 0 }); agotado.position.set(PAN.x - 0.4, 1.45, PAN.z + 0.6); agotado.rotation.set(0, 0, 0.04); agotado.scale.setScalar(1); },
  cam: cam2([0.85, 1.05, 2.0], [0.55, 0.95, -0.2], [0.82, 1.04, 1.85], [0.55, 0.95, -0.2], 46) });
sfx(F[21].start + 0.1, 'whoosh', 0.2);
plano({ t: T_MIO, set: pan, cast: [lola], ver: [hogaza],
  on(t, u) { put(lola, 0.55, 0.15, 0.3); const b = sm(u, 0.05, 0.3); lola.setFace(u > 0.42 ? 'enojada' : 'neutral');
    lola.pose(lolaIdle(t, { armR: [-1.9 * b + 0.6 * sm(u, 0.45, 0.7), 0, 0.25], armL: [-0.2, 0, 0.1], head: [u > 0.42 ? 0.05 : 0, 0.08 * sin(t * 30) * bell(u, 0.42, 0.9), 0.1 * bell(u, 0.42, 0.9)], lean: -0.06 * bell(u, 0.42, 0.9) })); },
  post(t, u) { lola.hand('R', _a); hogaza.position.set(_a.x, _a.y + 0.06, _a.z + 0.06); hogaza.rotation.set(0.3, 0.5, 0); hogaza.scale.setScalar(0.75); },
  cam: enc({ x: 0.55, z: 0.15 }, YL, { d: 1.45, yaw: 0.3, lado: 0.05, fov: 40, arriba: 0.34 }) });
sfx(T_MIO + 0.3, 'tap', 0.4);
// hogaza: la escala vuelve a 1 en los planos que la usan quieta
for (const p of E.planos) if ((p.ver || []).includes(hogaza) && p.t !== T_MIO) { const pp = p.post; p.post = (...a) => { hogaza.scale.setScalar(1); pp(...a); }; }

// ================================================ 22-27 · LE ESCRIBE A SU YO DE VIEJA ================================================
// escritorio del cuarto (de día): silla, Lola de costado mirando a +x
const SIL = { x: 1.3, z: -0.64 }, YSIL = 0.37;
const lolaSilla = (t, set, cara0, extra = {}) => { put(lola, SIL.x, SIL.z, PI / 2, sentY(YSIL)); lola.setFace(cara0); lola.pose({ ...ANIM.idle(t), legL: [-1.5, 0, 0.04], legR: [-1.5, 0, -0.04], armL: [-1.1, 0, -0.15], armR: [-1.1, 0, 0.15], lean: 0.1, ...extra }); };
const MESA = { x: 1.72, y: 0.612, z: -0.64 };
// 22 · "Probé escribirme yo." (lápiz en la boca, pensando)
plano({ t: F[22].start, set: cuD, cast: [lola], ver: [lapiz, cNena],
  on(t) { lolaSilla(t, cuD, 'picara', { armR: [-2.2, 0, 0.35], head: [-0.05, -0.35, 0.1], eyes: [0.4, 0.5] }); },
  post(t) { lola.headTop(_a); const yaw = lola.root.rotation.y; lapiz.position.set(_a.x + sin(yaw) * 0.12 - 0.02, _a.y - lola.dims.hH * 0.62, _a.z + cos(yaw) * 0.12 + 0.06); lapiz.rotation.set(0, 0, 1.3 + 0.05 * sin(t * 3));
    cNena.position.set(MESA.x, MESA.y + 0.004, MESA.z); cNena.rotation.set(-PI / 2, 0, PI / 2); },
  cam: cam2([2.2, 1.0, 0.35], [SIL.x, 0.78, SIL.z], [2.15, 0.98, 0.3], [SIL.x, 0.78, SIL.z], 42) });
// 23 · "'Querida Lola de vieja: ¿estás ahí?'" (primer plano de la hoja, letra de nena)
plano({ t: F[23].start, set: cuD, cast: [], ver: [cNena],
  post(t, u) { inserto(cNena, 0.72 - 0.05 * u, 0, -0.02, -0.04); },
  cam: cam2([1.4, 1.1, 0.0], [1.8, 0.62, -0.7], [1.38, 1.08, -0.04], [1.8, 0.62, -0.7], 40) });
sfx(F[23].start + 0.05, 'tap', 0.15);
// 24 · "Se la di al cartero." (en la vereda le extiende el sobre)
const MT = { x: -8.5, z: 0.25 };
plano({ t: F[24].start, set: cal, cast: [lola, cart], ver: [sNena, biciG],
  on(t, u) { put(lola, MT.x - 0.42, MT.z, PI / 2 - 0.2); lola.setFace('feliz'); lola.pose(lolaIdle(t, { armR: [-1.45 * sm(u, 0.05, 0.35), 0, 0.05] }));
    put(cart, MT.x + 0.45, MT.z, -PI / 2 + 0.25); cart.setFace('neutral'); cart.pose(lolaIdle(t, { head: [0.2, 0, 0] })); biciG.position.set(MT.x + 1.25, 0, MT.z + 0.55); biciG.rotation.set(0, 0.25, 0.05); },
  post() { lola.hand('R', _a); sNena.position.set(_a.x + 0.08, _a.y + 0.06, _a.z); sNena.rotation.set(0, -0.3, 0); },
  cam: cam2([MT.x + 0.2, 1.15, MT.z + 2.4], [MT.x, 0.88, MT.z], [MT.x + 0.15, 1.13, MT.z + 2.2], [MT.x, 0.88, MT.z], 42) });
// 25 · "'Esta va para el otro lado', me dijo." (el cartero gira el sobre como si estuviera al revés)
plano({ t: F[25].start, set: cal, cast: [cart], ver: [sNena],
  on(t, u) { put(cart, MT.x + 0.45, MT.z, -0.35); cart.setFace(u > 0.4 ? 'aburrida' : 'neutral'); cart.pose(lolaIdle(t, { armL: [-1.45, 0, -0.25], armR: [-1.45, 0, 0.25], head: [0.15, 0, 0.1 * sm(u, 0.3, 0.6)] })); },
  post(t, u) { leer(sNena, cart, { adelante: 0.1, sube: 0.1, inclina: 0 }); sNena.rotateY(PI); sNena.rotateZ(PI * EASE.inOut(lin(u, 0.2, 0.55))); },
  cam: (t, u) => { cart.headTop(_a); return { pos: [_a.x - 0.35, _a.y - 0.2, _a.z + 1.15 - 0.06 * u], look: [_a.x - 0.05, _a.y - 0.35, _a.z], fov: 42 }; } });
sfx(mitad(25, 0.25), 'whoosh', 0.2);
// 26 · "Me la devolvió." (el sobre vuelve a las manos de Lola)
plano({ t: F[26].start, set: cal, cast: [lola, cart], ver: [sNena],
  on(t, u) { put(lola, MT.x - 0.42, MT.z, PI / 2 - 0.2); lola.setFace('triste'); lola.pose(lolaIdle(t, { armL: [-1.2, 0, -0.25], armR: [-1.2, 0, 0.25], head: [0.25, 0, 0] }));
    put(cart, MT.x + 0.45, MT.z, -PI / 2 + 0.25); cart.setFace('neutral'); cart.pose(lolaIdle(t, { armR: [-1.4 * (1 - sm(u, 0.25, 0.55)), 0, -0.1] })); },
  post(t, u) { const e = EASE.inOut(lin(u, 0.0, 0.35)); cart.hand('R', _a); lola.hand('L', _b); lola.hand('R', _c); _b.lerp(_c, 0.5); _b.y += 0.06; sNena.position.copy(_a).lerp(_b, e); sNena.rotation.set(-0.4 * e, PI / 2 - 0.2 + PI, 0, 'YXZ'); },
  cam: enc({ x: MT.x - 0.3, z: MT.z }, YL, { d: 1.6, yaw: 0.5, lado: 0.1, fov: 40, arriba: 0.34 }) });
// 27 · "Así que me desahogué." (frente al paredón, una lata en el piso)
const LP = { x: PAR.x + 0.05, z: 0.05 };
const LATA0 = { x: LP.x - 0.1, z: LP.z - 0.3 };
plano({ t: F[27].start, set: cal, cast: [lola], ver: [paredon, lata],
  on(t, u) { put(lola, LP.x, LP.z, PI - 0.35 + 0.35 * sm(u, 0.4, 0.8)); lola.setFace(u > 0.4 ? 'enojada' : 'triste'); lola.pose(lolaIdle(t, { head: [0.3 * sm(u, 0.3, 0.7), 0, 0] })); },
  post() { lata.position.set(LATA0.x, 0.045, LATA0.z); lata.rotation.set(PI / 2, 0, 0.3); },
  cam: cam2([LP.x + 1.6, 1.0, ZPAR + 0.3], [LP.x - 0.05, 0.62, LP.z + 0.1], [LP.x + 1.5, 0.99, ZPAR + 0.3], [LP.x - 0.05, 0.63, LP.z + 0.1], 48) });
// 28 · trío: tres patadas a la lata contra el paredón (la lata rebota y vuelve a sus pies)
const g28 = GS(28);
function lataTrio(t) { let pos = [LATA0.x, 0.06, LATA0.z], rot = 0;
  for (let j = 0; j < 3; j++) { const a = g28[j], b = j < 2 ? g28[j + 1] - 0.015 : g28[2] + 0.35, w = a + 0.07; if (t < a) break;
    if (t < w) { const k2 = (t - a) / 0.07; pos = [LATA0.x + 0.03 * k2, 0.06 + 0.12 * sin(PI * k2), lerp(LATA0.z, ZPAR + 0.06, k2)]; }
    else if (t < b) { const k2 = (t - w) / (b - w); pos = [LATA0.x + 0.03 * (1 - k2), 0.06 + 0.18 * sin(PI * k2), lerp(ZPAR + 0.06, LATA0.z, EASE.out(k2))]; }
    rot = (t - a) * 30; }
  lata.position.set(...pos); lata.rotation.set(PI / 2 + rot, 0, 0.3); }
const patada = t => { let p = 0; for (const g of g28) p = Math.max(p, bell(t, g - 0.08, g + 0.07)); return p; };
trioHuss(28, { set: cal, cast: [lola], ver: [paredon, lata, ...gL] }, [
  cam2([LP.x + 1.25, 0.42, LP.z + 0.25], [LP.x - 0.1, 0.36, LP.z - 0.25], [LP.x + 1.2, 0.42, LP.z + 0.23], [LP.x - 0.1, 0.37, LP.z - 0.25], 50),
  (t, u) => ({ pos: [LP.x + 0.75, 0.85, ZPAR + 0.2], look: [LP.x, 0.82 - 0.02 * u, LP.z], fov: 44 }),
  cam2([LP.x + 1.75, 1.15, LP.z - 0.35], [LP.x - 0.05, 0.6, LP.z - 0.1], [LP.x + 1.65, 1.14, LP.z - 0.35],


 [LP.x + 0.05, 0.63,
 LP.z], 48),
], (t, j) => { put(lola, LP.x, LP.z, PI - 0.15); lola.setFace('grito'); const p = patada(t); lola.pose(lolaIdle(t, { legR: [-1.05 * p, 0, -0.05], legL: [0.15 * p, 0, 0.05], armL: [0.4 * p, 0, 0.35 * p], armR: [-0.5 * p, 0, -0.3 * p], lean: -0.08 * p, head: [0.15, 0, 0.05] })); },
(t, j) => { lataTrio(t); globos(t, j, g28, lola, { lado: j === 1 ? 0.16 : -0.14 }); });
g28.forEach(g => { sfx(g, 'thud', 0.3); sfx(g + 0.07, 'clang', 0.35); });

// ================================================ 29-32 · EL CARTERO FRENA ================================================
const BK = { x: LP.x + 0.4, z: ZB };
// 29 · "Y el cartero frenó." (Lola adelante, de frente; atrás, en la calle, la bici frena de golpe)
const T29 = F[29].start, D29 = F[29].end - F[29].start, TFR = T29 + 0.45 * D29;
const xFreno = t => { const s = t - T29; const v = 5.0; return t < TFR ? BK.x - 3.5 + v * s : BK.x - 3.5 + v * (TFR - T29) + v * 0.12 * (1 - Math.exp(-(t - TFR) / 0.12)); };
plano({ t: T29, set: cal, cast: [lola, cart], ver: [paredon, lata, biciG],
  on(t, u) { put(lola, LP.x, LP.z, PI - 0.15); lola.setFace('grito'); lola.pose(lolaIdle(t, { head: [0.1, 0, 0.05], legR: [-0.2, 0, -0.05] })); const x = xFreno(t);
    ciclista(x, t, { cara: t > TFR ? 'sorprendida' : 'neutral', frena: t > TFR ? Math.exp(-(t - TFR) * 4) : 0 }); },
  post() { lata.position.set(LATA0.x, 0.045, LATA0.z + 0.05); lata.rotation.set(PI / 2, 0, 0.6); },
  cam: (t, u) => ({ pos: [LP.x + 1.35, 0.95, LP.z - 0.35], look: [LP.x - 0.25, 0.85, LP.z + 1.3], fov: 50 }) });
sfx(TFR - 0.05, 'hiss', 0.5); sfx(T29 + 0.05, 'roll', 0.25);
const XB = xFreno(F[29].end);                                              // donde quedó la bici
// 30 · "Miró la lata." (la lata en primer término, el cartero atrás, mirándola)  "Me miró a mí." (él, de frente, mirando a Lola)
const T_MEM = W(30, 'me', 'then');
plano({ t: F[30].start, set: cal, cast: [cart], ver: [lata, biciG, paredon],
  on(t) { ciclista(XB, t, { cara: 'neutral' }); cart.pose({ ...ANIM.idle(t), armR: [-1.25, 0, -0.05], armL: [-1.25, 0, 0.05], legL: [-0.6, 0, 0.05], legR: [-0.6, 0, -0.05], head: [0.4, 0.9, 0], snap: false }); },
  post() { lata.position.set(LATA0.x, 0.045, LATA0.z + 0.05); lata.rotation.set(PI / 2, 0, 0.6); },
  cam: cam2([LATA0.x + 0.1, 0.15, LATA0.z - 0.35], [LATA0.x + 0.2, 0.3, LATA0.z + 1.5], [LATA0.x + 0.1, 0.16, LATA0.z - 0.3], [LATA0.x + 0.2, 0.32, LATA0.z + 1.5], 46) });
plano({ t: T_MEM, set: cal, cast: [cart], ver: [biciG],
  on(t) { ciclista(XB, t, { cara: 'sorprendida' }); cart.pose({ ...ANIM.idle(t), armR: [-1.25, 0, -0.05], armL: [-1.25, 0, 0.05], legL: [-0.6, 0, 0.05], legR: [-0.6, 0, -0.05], head: [0.05, 1.25, 0], snap: false }); },
  cam: (t, u) => { cart.headTop(_a); return { pos: [_a.x - 0.25, _a.y - 0.15, _a.z - 1.05 + 0.05 * u], look: [_a.x, _a.y - 0.3, _a.z], fov: 40 }; } });
sfx(T_MEM, 'whoosh', 0.2);
// 31 · "'Tengo que decirte algo.'" (se baja de la bici y se saca la gorra)
plano({ t: F[31].start, set: cal, cast: [cart, lola], ver: [biciG], gorraMano: true,
  on(t, u) { biciG.position.set(XB, 0, ZB); biciG.rotation.set(0, 0, 0); put(cart, XB - 0.1, ZB - 0.55 * sm(u, 0, 0.4), PI - 0.2 * (1 - u)); cart.setFace('triste');
    cart.pose({ ...ANIM.idle(t), ...(u < 0.4 ? ANIM.step(cart, 0.55 * sm(u, 0, 0.4)) : {}), armL: [-2.4 * sm(u, 0.35, 0.6) + 1.2 * sm(u, 0.6, 0.9), 0, -0.3], head: [0.15, 0, 0] });
    put(lola, LP.x + 0.1, LP.z + 0.15, 0.4); lola.setFace('sorprendida'); lola.pose(lolaIdle(t)); },
  post(t, u) { const g = gorras[0]; g.visible = true; ponerGorra(cart, g, sm(u, 0.35, 0.65)); },
  cam: cam2([XB + 0.9, 1.25, ZB - 2.0], [XB - 0.3, 1.0, ZB - 0.4], [XB + 0.8, 1.22, ZB - 1.85], [XB - 0.3, 1.0, ZB - 0.4], 44) });
sfx(F[31].start + 0.1, 'step', 0.25);

// ================================================ 32-44 · EL CORREO ================================================
// 32 · "Me llevó al correo." (afuera: el cartel CORREO; entran los dos)
plano({ t: F[32].start, set: cal, cast: [cart, lola], ver: [correoF.group], gorraMano: true,
  on(t, u) { const d = 0.9 * u; put(cart, COX + 0.9 - d * 0.6, 0.6 - d, PI + 0.5); cart.setFace('neutral'); cart.pose({ ...ANIM.step(cart, d * 1.15), armL: [-0.6, 0, -0.1] });
    put(lola, COX + 1.6 - d * 0.6, 0.9 - d, PI + 0.5); lola.setFace('neutral'); lola.pose(ANIM.step(lola, d * 1.15)); },
  post() { cart.hand('L', _a); const g = gorras[0]; g.visible = true; g.position.set(_a.x, _a.y + 0.02, _a.z); g.rotation.set(-1.2, cart.root.rotation.y, 0); },
  cam: cam2([COX + 1.6, 1.6, 4.9], [COX + 0.2, 1.75, -0.6], [COX + 1.45, 1.58, 4.6], [COX + 0.2, 1.75, -0.6], 48) });
sfx(F[32].start + 0.1, 'step', 0.2); sfx(F[32].start + 0.5, 'step', 0.2);
// 33 · "Abrió un cajón enorme." (tira del cajón, que no termina nunca de salir)
const T33 = F[33].start, D33 = F[33].end - F[33].start;
const sDe33 = t => 0.1 + 4.6 * EASE.inOut(clamp((t - T33) / D33, 0, 1));
plano({ t: T33, set: cor, cast: [cart, lola], ver: [mueble, cajon, sobresI],
  on(t, u) { const s = sDe33(t); ponerCajon(s); cartTira(t, u, s, u > 0.5 ? 'sorprendida' : 'neutral'); put(lola, CJ.x - 0.85, CJ.z + 1.3, 0.9); lola.setFace(u > 0.4 ? 'sorprendida' : 'neutral'); lola.pose(lolaIdle(t, { head: [0.1, 0.6 * sm(u, 0.2, 0.9), 0] })); },
  cam: (t, u) => { const s = sacado; return { pos: [0.85, 1.5, CJ.z + s + 1.3], look: [CJ.x, 0.45, CJ.z + 0.3 + s * 0.5], fov: 52 }; } });
sfx(T33 + 0.05, 'drill', 0.15); sfx(T33 + 0.1, 'roll', 0.35);
// 34 · "Lleno. Hasta arriba." (cenital: desborda de sobres)
const S_FIN = 4.7;
plano({ t: F[34].start, set: cor, cast: [], ver: [mueble, cajon, sobresI],
  on() { ponerCajon(S_FIN); },
  cam: (t, u) => ({ pos: [CJ.x + 0.15, 2.7 - 0.25 * u, CJ.z + 2.1 + 0.3 * u], look: [CJ.x, 0.4, CJ.z + 2.05 + 0.3 * u], fov: 46 }) });
sfx(F[34].start + 0.05, 'whoosh', 0.25);
// 35 · "Cartas. Todas para mí." (primer plano: la estampilla es una Lola viejita, coletas blancas)
plano({ t: F[35].start, set: cor, cast: [], ver: [mueble, cajon, sobresI, sLolaV[0]],
  on() { ponerCajon(S_FIN); },
  post(t, u) { sLolaV[0].position.set(CJ.x + 0.02, CJY + CJH + 0.02, CJ.z + 1.6); sLolaV[0].rotation.set(-PI / 2 + 0.25, 0, 0.15); },
  cam: (t, u) => ({ pos: [CJ.x + 0.03, CJY + CJH + 0.42 - 0.05 * u, CJ.z + 1.78], look: [CJ.x + 0.02, CJY + CJH, CJ.z + 1.6], fov: 40 }) });
sfx(F[35].start + 0.1, 'boom', 0.15);
// 36 · "'Desde que naciste. Una por día.'" (levanta un puñado; se le caen sobres)
const CT = { x: CJ.x - 0.55, z: CJ.z + 2.2 };
plano({ t: F[36].start, set: cor, cast: [cart], ver: [mueble, cajon, sobresI, ...cae],
  on(t, u) { ponerCajon(S_FIN); put(cart, CT.x, CT.z, 0.5); cart.setFace('triste'); cart.pose({ ...ANIM.idle(t), armL: [-1.7, 0, -0.3], armR: [-1.7, 0, 0.3], head: [0.12, 0, 0] }); },
  post(t, u) { cart.hand('L', _a); cart.hand('R', _b); _a.lerp(_b, 0.5); const t0 = F[36].start;
    cae.forEach((m, i) => { const tc = t0 + 0.25 + i * 0.18, s = Math.max(0, t - tc); m.position.set(_a.x + (hs(i, 1) - 0.5) * 0.2 + 0.2 * s * (hs(i, 2) - 0.5), Math.max(0.01, _a.y + 0.05 + i * 0.012 - 4.9 * s * s), _a.z + 0.05 + 0.1 * s);
      m.rotation.set(-PI / 2 + 2.5 * s * hs(i, 3), 0.6 * i + 3 * s * hs(i, 4), 0.3 * s); }); },
  cam: enc(CT, YA, { d: 2.0, yaw: 0.5, lado: 0.1, fov: 44, arriba: 0.2 }) });
for (let i = 0; i < 6; i++) sfx(F[36].start + 0.6 + i * 0.18, 'tap', 0.12);
// 37 · "¿Y por qué no me las diste?" (Lola, enojada, puños cerrados)
const LC = { x: CJ.x - 1.25, z: CJ.z + 2.5 };
plano({ t: F[37].start, set: cor, cast: [lola], ver: [mueble, cajon, sobresI],
  on(t, u) { ponerCajon(S_FIN); put(lola, LC.x, LC.z, 0.35); lola.setFace('enojada'); lola.pose(lolaIdle(t, { armL: [0.1, 0, 0.18], armR: [0.1, 0, -0.18], head: [-0.05, 0, 0.05 * sin(t * 9)], y: 0.02 * Math.abs(sin(t * 7)) })); },
  cam: enc(LC, YL, { d: 1.55, yaw: 0.35, lado: 0.05, fov: 40, arriba: 0.34 }) });
sfx(F[37].start + 0.1, 'thud', 0.25);
// 38 · "'Porque no sirven. Mira.'" (le pasa tres sobres)
plano({ t: F[38].start, set: cor, cast: [cart, lola], ver: [mueble, cajon, sobresI, ...sLolaV],
  on(t, u) { ponerCajon(S_FIN); put(cart, LC.x + 0.85, LC.z - 0.2, -PI / 2 + 0.3); cart.setFace('triste'); cart.pose(lolaIdle(t, { armR: [-1.4 * (1 - sm(u, 0.45, 0.8)), 0, -0.1], head: [0.1, 0, 0] }));
    put(lola, LC.x, LC.z, PI / 2 - 0.3); lola.setFace('enojada'); lola.pose(lolaIdle(t, { armL: [-1.2 * sm(u, 0.3, 0.55), 0, -0.2], armR: [-1.2 * sm(u, 0.3, 0.55), 0, 0.2] })); },
  post(t, u) { const e = EASE.inOut(lin(u, 0.35, 0.7)); cart.hand('R', _a); lola.hand('L', _b); lola.hand('R', _c); _b.lerp(_c, 0.5);
    sLolaV.forEach((m, i) => { m.position.copy(_a).lerp(_b, e); m.position.y += 0.05 + i * 0.012; m.position.x += (i - 1) * 0.03; m.rotation.set(-0.3, cart.root.rotation.y + (i - 1) * 0.25 + PI * e, 0, 'YXZ'); }); },
  cam: cam2([LC.x + 0.4, 1.15, LC.z + 1.75], [LC.x + 0.42, 0.85, LC.z - 0.1], [LC.x + 0.38, 1.13, LC.z + 1.6], [LC.x + 0.42, 0.85, LC.z - 0.1], 44) });
// 39 · "La primera. La segunda. La tercera." (las rasga a toda velocidad: un corte por sobre)
const T39 = [F[39].start, W(39, 'segunda', 'second'), W(39, 'tercera', 'third')];
const rasga = (t, j) => { const t0 = T39[j] + 0.18; return t0; };
T39.forEach((t0, j) => {
  plano({ t: t0, set: cor, cast: [lola], ver: [mueble, cajon, sobresI, sLolaV[j], ...papelitos],
    on(t, u) { ponerCajon(S_FIN); put(lola, LC.x, LC.z, 0.3 - 0.25 * j); lola.setFace('enojada'); const tr = rasga(t, j), a = t > tr ? 1 : 0;
      lola.pose(lolaIdle(t, { armL: [-1.25, 0, -0.25 - 0.35 * a], armR: [-1.25, 0, 0.25 + 0.35 * a], head: [0.15, 0, 0] })); },
    post(t) { const tr = rasga(t, j), s = t - tr; leer(sLolaV[j], lola, { adelante: 0.08, sube: 0.04, inclina: -0.2 }); sLolaV[j].visible = s < 0;
      papelitos.forEach((m, i) => { m.visible = s > 0 && s < 0.7; if (!m.visible) return; lola.hand('L', _a); lola.hand('R', _b); _a.lerp(_b, 0.5); const a = i / 12 * PI * 2;
        m.position.set(_a.x + cos(a) * 0.6 * s, _a.y + 0.1 + (0.9 + 0.4 * hs(i, j)) * s - 3 * s * s, _a.z + sin(a) * 0.4 * s + 0.15 * s); m.rotation.set(s * 9 * hs(i, 1), s * 7, s * 5 * hs(i, 2)); }); },
    cam: [enc(LC, YL, { d: 1.45, yaw: 0.3, lado: 0.05, fov: 42, arriba: 0.3 }), enc(LC, YL, { d: 1.25, yaw: -0.25, lado: -0.05, fov: 40, arriba: 0.33 }), enc(LC, YL, { d: 1.7, yaw: 0.05, lado: 0.12, fov: 46, arriba: 0.25 })][j] });
  sfx(t0 + 0.18, 'puff', 0.4); sfx(t0 + 0.2, 'tap', 0.3); });
// 40 · trío: despliega las tres cartas de golpe, una por huss; cada una dice solo HUSS
const g40 = GS(40);
const despliega = (t, j) => EASE.back(lin(t, g40[j] - 0.05, g40[j] + 0.05));
trioHuss(40, { set: cor, cast: [lola], ver: [mueble, cajon, sobresI, ...cHuss] }, [
  enc(LC, YL, { d: 1.6, yaw: 0.25, lado: 0.12, fov: 44, acerca: 0.08, arriba: 0.28 }),
  enc(LC, YL, { d: 1.5, yaw: -0.3, lado: -0.12, fov: 44, acerca: 0.08, arriba: 0.28 }),
  enc(LC, YL + 0.08, { d: 1.95, yaw: 0.0, lado: 0.0, fov: 48, acerca: 0.18, arriba: 0.18 }),
], (t, j) => { ponerCajon(S_FIN); put(lola, LC.x, LC.z, 0.0); lola.setFace('grito');
    const arr = [{ armL: [-0.4, 0, 1.55], armR: [-0.3, 0, -0.15] }, { armR: [-0.4, 0, -1.55], armL: [-0.3, 0, 0.15] }, { armL: [-2.9, 0, 0.25],
 armR: [-2.9, 0, -0.25] }][j];
    lola.pose(lolaIdle(t, { ...arr, head: [0.0, [0.25, -0.25, 0][j], 0], y: 0.03 * bell(t, g40[j] - 0.05, g40[j] + 0.15) })); },
(t, j) => { cHuss.forEach((m, n) => { m.visible = n === j; }); const m = cHuss[j]; const e = despliega(t, j);
  lola.headTop(_a); _a.y -= lola.dims.hH * 0.45; m.quaternion.copy(camera.quaternion);
  if (j < 2) { _v.set(j === 0 ? 1 : -1, 0, 0).applyQuaternion(camera.quaternion); _a.addScaledVector(_v, 0.36); _v.set(0, 0, 1).applyQuaternion(camera.quaternion); _a.addScaledVector(_v, 0.12); m.rotateZ(j === 0 ? -0.12 : 0.12); }
  else { _a.y += lola.dims.hH * 0.45 + m.userData.h * 0.55; }
  m.position.copy(_a);
  m.scale.set(1, Math.max(0.05, e), 1); });
g40.forEach(g => sfx(g, 'whoosh', 0.25));
// 41 · "Todas iguales." (panorámica sobre el cajón: todas las abiertas dicen HUSS)
plano({ t: F[41].start, set: cor, cast: [], ver: [mueble, cajon, sobresI, abiertasI],
  on() { ponerCajon(S_FIN); ponerAbiertas(S_FIN); },
  cam: (t, u) => ({ pos: [CJ.x + 0.55, 1.35, CJ.z + 0.9 + 2.2 * u], look: [CJ.x, CJY + CJH, CJ.z + 1.3 + 2.2 * u], fov: 44 }) });
sfx(F[41].start + 0.05, 'riser', 0.15);
// 42 · "Mil cartas. Ni un consejo." (Lola sentada en una montaña de cartas)
plano({ t: F[42].start, set: cor, cast: [lola], ver: [montanaI, monAb],
  on(t) { put(lola, MON.x, MON.z, 0.15, sentY(MH + 0.02)); lola.setFace('aburrida'); lola.pose({ ...ANIM.idle(t), legL: [-1.35, 0, 0.12], legR: [-1.35, 0, -0.12], armL: [-0.3, 0, 0.35], armR: [-0.3, 0, -0.35], head: [0.12, 0, 0.08], lean: 0.1 }); },
  cam: cam2([MON.x + 0.5, 1.15, MON.z + 2.4], [MON.x, 0.75, MON.z], [MON.x + 0.45, 1.12, MON.z + 2.2], [MON.x, 0.76, MON.z], 46) });
// 43 · "Ni qué charco esquivar." (inserto: Lola parada en el charco)
plano({ t: F[43].start, set: cdr, cast: [lola], ver: [charco.g],
  on(t) { put(lola, CHC.x, CHC.z, 0.2); lola.setFace('triste'); lola.pose(lolaIdle(t, { head: [0.25, 0, 0.06], crouch: 0.05 })); },
  post(t) { },
  cam: cam2([CHC.x + 0.45, 0.8, CHC.z + 2.0], [CHC.x, 0.5, CHC.z], [CHC.x + 0.4, 0.79, CHC.z + 1.85], [CHC.x, 0.5, CHC.z], 46) });
sfx(F[43].start + 0.1, 'splash', 0.3);
// 44 · "Ni qué pan no comprar." (inserto: la hogaza salada, mordida)
plano({ t: F[44].start, set: cuD, cast: [], ver: [hogaza, mordida],
  post(t, u) { hogaza.position.set(MESA.x, MESA.y + 0.05, MESA.z); hogaza.rotation.set(0, 0.4, 0); mordida.position.set(MESA.x - 0.12, MESA.y + 0.08, MESA.z + 0.14); mordida.scale.setScalar(0.9); },
  cam: (t, u) => ({ pos: [MESA.x - 0.45, MESA.y + 0.3, MESA.z + 0.45 - 0.05 * u], look: [MESA.x, MESA.y + 0.06, MESA.z], fov: 40 }) });

// ================================================ 45-52 · LE CONTESTA ================================================
// 45 · "Me enojé con ella." (señala las cartas)  "Bueno, conmigo." (se señala a sí misma, confundida)
const T_BUENO = W(45, 'bueno', 'well');
plano({ t: F[45].start, set: cor, cast: [lola], ver: [montanaI, monAb],
  on(t, u) { put(lola, MON.x + 0.95, MON.z + 0.25, -0.5); lola.setFace('enojada'); lola.pose(lolaIdle(t, { ...ANIM.point(t), armR: [-1.55, 0, 0.35], head: [0.05, 0.3, 0] })); },
  cam: enc({ x: MON.x + 0.95, z: MON.z + 0.25 }, YL, { d: 1.6, yaw: -0.35, lado: 0.1, fov: 42, arriba: 0.3 }) });
plano({ t: T_BUENO, set: cor, cast: [lola], ver: [montanaI, monAb],
  on(t, u) { put(lola, MON.x + 0.95, MON.z + 0.25, -0.15); lola.setFace(u > 0.3 ? 'sorprendida' : 'enojada'); lola.pose(lolaIdle(t, { armR: [-1.45, 0, 0.75], armL: [-0.2, 0, 0.3], head: [0.2, 0, 0.15 * sm(u, 0.2, 0.6)] })); },
  cam: enc({ x: MON.x + 0.95, z: MON.z + 0.25 }, YL, { d: 1.35, yaw: 0.1, lado: 0.0, fov: 40, arriba: 0.34 }) });
// 46 · "Le escribí bien grande." (crayón gordo; la hoja se rompe un poco)
const T_ROMPE = mitad(46, 0.7);
plano({ t: F[46].start, set: cuD, cast: [lola], ver: [crayon, cEnojo, cEnojoR],
  on(t, u) { const e = 0.5 + 0.5 * sin(t * 22); lolaSilla(t, cuD, 'enojada', { armR: [-1.3 + 0.12 * e, 0, 0.1 + 0.15 * sin(t * 11)], armL: [-1.0, 0, -0.25], head: [0.35, 0, 0], lean: 0.18 }); },
  post(t) { lola.hand('R', _a); crayon.position.set(_a.x + 0.02, _a.y - 0.02, _a.z); crayon.rotation.set(0, 0, -1.0 + 0.2 * sin(t * 22));
    const r = t > T_ROMPE; cEnojo.visible = !r; cEnojoR.visible = r; for (const c of [cEnojo, cEnojoR]) { c.position.set(MESA.x, MESA.y + 0.004, MESA.z); c.rotation.set(-PI / 2, 0, PI / 2); } },
  cam: cam2([2.3, 1.2, 0.75], [SIL.x + 0.15, 0.72, SIL.z], [2.25, 1.18, 0.68], [SIL.x + 0.15, 0.72, SIL.z], 44) });
for (let i = 0; i < 5; i++) sfx(F[46].start + 0.1 + i * 0.2, 'tap', 0.2); sfx(T_ROMPE, 'puff', 0.35);
// 47 · "'¿Para qué me escribes, si no me ayudas?'" (primer plano de la hoja)
plano({ t: F[47].start, set: cuD, cast: [], ver: [cEnojoR],
  post(t, u) { inserto(cEnojoR, 0.72 - 0.05 * u, 0, -0.02, 0.05); },
  cam: cam2([1.4, 1.1, 0.0], [1.8, 0.62, -0.7], [1.38, 1.08, -0.04], [1.8, 0.62, -0.7], 40) });
// 48 · "El cartero se la llevó. Para el otro lado." (pedalea en reversa y se pierde en la esquina)
const T_PARA = W(48, 'para', 'the', 0, 1);
plano({ t: F[48].start, set: cal, cast: [cart, lola], ver: [biciG, cEnojoR],
  on(t, u) { ciclista(MT.x + 0.6 - 0.25 * u, t, { cara: 'neutral', z: ZB }); put(lola, MT.x - 0.4, 0.55, 0.9); lola.setFace('enojada'); lola.pose(lolaIdle(t, { armR: [-1.0, 0, -0.1] })); },
  post(t, u) { cart.hand('R', _a); cEnojoR.position.set(_a.x, _a.y + 0.1, _a.z); cEnojoR.scale.setScalar(0.6); cEnojoR.rotation.set(0, PI / 2, 0.1); },
  cam: cam2([MT.x - 1.6, 1.1, 1.9], [MT.x + 0.4, 0.9, 1.0], [MT.x - 1.5, 1.08, 1.95], [MT.x + 0.4, 0.9, 1.0], 44) });
plano({ t: T_PARA, set: cal, cast: [cart], ver: [biciG],
  on(t, u) { const s = t - T_PARA; ciclista(MT.x + 0.4 - 3.2 * s, t, { cara: 'neutral', reversa: true, z: ZB }); },
  cam: (t, u) => ({ pos: [MT.x + 0.9, 1.2, ZB + 3.2], look: [MT.x - 1.2, 0.9, ZB - 0.2], fov: 46 }) });
sfx(T_PARA + 0.05, 'roll', 0.3);
for (const p of E.planos) if ((p.ver || []).includes(cEnojoR) && p.t !== F[48].start) { const pp = p.post; p.post = (...a) => { cEnojoR.scale.setScalar(1); pp && pp(...a); }; }
// 49 · "Esa noche no dormí." (cuarto oscuro, ojos abiertos; Tito dormido en la almohada)
plano({ t: F[49].start, set: cuN, cast: [lola], ver: [manta, tito.g],
  on(t) { acostar(t, 'neutral', { eyes: [0, 0.6] }); cabezaAcostada(_c); tito.g.position.set(_c.x - 0.28, _c.y - 0.05, _c.z - 0.25); tito.g.rotation.set(0, PI / 2, 0); tito.g.scale.setScalar(0.75); tito.anim(t, { mira: [0.6, 0] }); },
  cam: (t, u) => { cabezaAcostada(_a); return { roll: PI / 2, pos: [_a.x + 0.3, _a.y + 1.0 - 0.03 * u, _a.z + 0.35], look: [_a.x + 0.16, _a.y,

 _a.z - 0.05], fov: 42 }; } });
// 50 · "A la mañana, el cartero vino corriendo." (amanecer: corre a pie; la bici tirada atrás)
const T50 = F[50].start;
plano({ t: T50, set: calA, cast: [cart], ver: [biciG],
  on(t, u) { const d = 2.2 * u; put(cart, -3.0 + d, 0.3, PI / 2 + 0.25); cart.setFace('grito'); cart.pose({ ...ANIM.step(cart, d, { run: true, swing: 0.9 }), head: [0.0, -0.3, 0] });
    biciG.position.set(-5.2, 0.08, 0.6); biciG.rotation.set(0, 0.3, PI / 2 - 0.1); rayos.forEach(r => { r.rotation.z = t * 2; }); },
  cam: (t, u) => ({ pos: [-1.2 + 2.0 * u, 0.85, 2.0], look: [-3.0 + 2.2 * u, 0.85, 0.3], fov: 46 }) });
for (let i = 0; i < 6; i++) sfx(T50 + 0.1 + i * 0.22, 'step', 0.25);
// 51 · "Una carta distinta. Más gorda." (primer plano: sobre grande, estampilla de Lola viejita sonriendo)
plano({ t: F[51].start, set: cdr, cast: [], ver: [sGordo, buzL],
  post(t, u) { inserto(sGordo, 0.75 - 0.06 * u, 0, 0.0, -0.05 + 0.02 * sin(t)); },
  cam: cam2([ESC.x + 0.2, 0.95, ESC.z + 1.9], [ESC.x, 0.8, ESC.z], [ESC.x + 0.18, 0.94, ESC.z + 1.8], [ESC.x, 0.8, ESC.z], 40) });
sfx(F[51].start + 0.05, 'pop', 0.2);
// 52 · "Con letra temblorosa." (detalle de la letra, despacio)
plano({ t: F[52].start, set: cdr, cast: [], ver: [cFinal, buzL],
  post(t, u) { inserto(cFinal, 0.3 - 0.03 * u, 0.02, -0.07 - 0.02 * u, 0.02); },
  cam: cam2([ESC.x + 0.2, 0.95, ESC.z + 1.9], [ESC.x, 0.8, ESC.z], [ESC.x + 0.19, 0.95, ESC.z + 1.85], [ESC.x, 0.8, ESC.z], 40) });

// ================================================ 53-60 · LA RESPUESTA (desenlace) ================================================
// Lola sentada en el escalón con la carta; sin música hasta la 56 (se arma en la pista: ver informe)
const leyendo = (t, cara0, extra = {}) => lolaEsc(t, cara0, { armL: [-1.25, 0, -0.3], armR: [-1.25, 0, 0.3], head: [0.28, 0, 0], ...extra });
const cartaEsc = () => leer(cFinal, lola, { adelante: 0.1, sube: 0.07, inclina: -0.35 });
// 53 · "'Porque no hay nada que avisarte.'" (lee en el escalón; solo viento)
plano({ t: F[53].start, set: cdr, cast: [lola], ver: [cFinal, buzL],
  on(t) { leyendo(t, 'neutral'); tapa(0); }, post() { cartaEsc(); },
  cam: cam2([ESC.x + 0.55, 0.8, ESC.z + 1.6], [ESC.x, 0.6, ESC.z], [ESC.x + 0.5, 0.79, ESC.z + 1.5], [ESC.x, 0.6, ESC.z], 42) });
sfx(F[53].start, 'hiss', 0.12);
// 54 · "'Pisa el charco.'" (el charco con luz cálida)  "'Cómete el pan salado.'" (la hogaza, cálida)
const T_COME = W(54, 'comete', 'eat');
plano({ t: F[54].start, set: cdr, cast: [], ver: [charco.g, tibio],
  post(t) { tibio.poner(camera, 0.16); },
  cam: (t, u) => ({ pos: [CHC.x + 0.3, 0.42 - 0.04 * u, CHC.z + 1.45], look: [CHC.x, 0.12, CHC.z - 0.6], fov: 44 }) });
plano({ t: T_COME, set: cuD, cast: [], ver: [hogaza, mordida, tibio],
  post(t, u) { hogaza.position.set(MESA.x, MESA.y + 0.05, MESA.z); hogaza.rotation.set(0, 0.4, 0); mordida.position.set(MESA.x - 0.12, MESA.y + 0.08, MESA.z + 0.14); tibio.poner(camera, 0.16); },
  cam: (t, u) => ({ pos: [MESA.x - 0.4, MESA.y + 0.25, MESA.z - 0.4 + 0.04 * u], look: [MESA.x, MESA.y + 0.06, MESA.z], fov: 40 }) });

// 55 · "'Todo lo que te pasó, lo volvería a vivir.'" (deja de leer un segundo; le tiemblan los ojos)
plano({ t: F[55].start, set: cdr, cast: [lola], ver: [cFinal, buzL],
  on(t, u) { const b = sm(u, 0.25, 0.5); leyendo(t, u > 0.3 ? 'triste' : 'neutral', { armL: [-1.25 + 0.45 * b, 0, -0.3], armR: [-1.25 + 0.45 * b, 0, 0.3], head: [0.28 - 0.3 * b, 0, 0], eyes: [0.05 * sin(t * 37) * b, 0.04 * sin(t * 29) * b] }); tapa(0); },
  post() { cartaEsc(); },
  cam: enc(ESC, sentY(HESC) + 0.92, { d: 1.35, lado: 0.05, fov: 40, arriba: 0.34 }) });
// 56 · "'No cambies nada.'" (primerísimo plano de Lola; vuelve la música)
plano({ t: F[56].start, set: cdr, cast: [lola], ver: [cFinal, buzL],
  on(t, u) { leyendo(t, u > 0.5 ? 'feliz' : 'triste', { armL: [-0.8, 0, -0.3], armR: [-0.8, 0, 0.3], head: [-0.03, 0, 0.04], eyes: [0.03 * sin(t * 31), 0] }); tapa(0); },
  post() { cartaEsc(); },
  cam: (t, u) => { lola.headTop(_a); return { pos: [_a.x + 0.05, _a.y - 0.2, _a.z + 0.78 - 0.06 * u], look: [_a.x, _a.y - 0.24, _a.z], fov: 40 }; } });
sfx(F[56].start + 0.05, 'riser', 0.12);
// 57 · "Abajo, un dibujo de Tito." (el dibujo)  "Viejito. Con anteojos." (Tito, al lado, lo mira y ladea la cabeza)
const T_VIEJITO = W(57, 'viejito', 'old');
const muestraCarta = () => { lola.hand('L', _a); lola.hand('R', _b); _a.lerp(_b, 0.5); cFinal.position.set(_a.x + 0.02, _a.y + 0.1, _a.z + 0.05); cFinal.rotation.set(-0.1, 0.2, 0); };
plano({ t: F[57].start, set: cdr, cast: [lola], ver: [cFinal, tito.g, buzL],
  on(t) { leyendo(t, 'feliz', { armL: [-1.4, 0, -0.3], armR: [-1.4, 0, 0.3], head: [0.25, 0.3, 0] }); tapa(0); },
  post(t) { muestraCarta(); tito.g.position.set(ESC.x + 0.32, HESC, ESC.z + 0.02); tito.g.rotation.set(0, -0.5, 0); tito.g.scale.setScalar(0.8); tito.anim(t, { mira: [0.3, -0.4] }); },
  cam: (t, u) => { cFinal.updateMatrixWorld(); _a.set(0, -cFinal.userData.h * 0.26, 0).applyMatrix4(cFinal.matrixWorld); return { pos: [_a.x + 0.06, _a.y + 0.04, _a.z + 0.42 - 0.04 * u], look: [_a.x, _a.y, _a.z], fov: 40 }; } });
plano({ t: T_VIEJITO, set: cdr, cast: [lola], ver: [cFinal, tito.g, buzL],
  on(t) { leyendo(t, 'risa', { armL: [-1.4, 0, -0.3], armR: [-1.4, 0, 0.3], head: [0.15, 0.4, 0.1] }); tapa(0); },
  post(t, u) { muestraCarta(); tito.g.position.set(ESC.x + 0.32, HESC, ESC.z + 0.02); tito.g.rotation.set(0, -0.5, 0); tito.g.scale.setScalar(0.8); tito.anim(t, { mira: [0.2, -0.5] }); tito.hd.rotation.z += 0.55 * sm(u, 0.15, 0.45); },
  cam: cam2([ESC.x + 0.55, 0.55, ESC.z + 0.95], [ESC.x + 0.22, 0.45, ESC.z], [ESC.x + 0.5, 0.55, ESC.z + 0.88], [ESC.x + 0.22, 0.45, ESC.z], 44) });
sfx(T_VIEJITO + 0.2, 'pop', 0.2);
// 58 · "Así que si a ti tampoco te llega ninguna…" (guarda la carta en la mochila y mira al lente; A CÁMARA)
const LF = { x: CHC.x - 0.15, z: CHC.z + 0.5 };
plano({ t: F[58].start, set: cdr, cast: [lola], ver: [cFinal, tito.g, buzL],
  on(t, u) { put(lola, LF.x, LF.z, 0.05); lola.setFace(u > 0.5 ? 'picara' : 'feliz'); const e = sm(u, 0.05, 0.45);
    lola.pose(lolaIdle(t, { armR: [-1.0 + 1.6 * e, 0, -0.3 * e], head: [0.03, 0.35 * (1 - sm(u, 0.4, 0.65)), 0.06] })); tapa(0); },
  post(t, u) { const e = sm(u, 0.1, 0.45); lola.hand('R', _a); cFinal.position.copy(_a); cFinal.position.y += 0.05; cFinal.rotation.set(0, lola.root.rotation.y, 0); cFinal.scale.setScalar(1 - 0.8 * e); cFinal.visible = e < 0.98;
    posar(tito, lola, 'hombroL', { giro: 0.2 }); tito.g.scale.setScalar(0.72); tito.anim(t, { mira: [0.1, 0.2] }); },
  cam: enc(LF, YL, { d: 1.75, lado: 0.12, fov: 42, arriba: 0.3 }) });
for (const p of E.planos) if ((p.ver || []).includes(cFinal) && p.t !== F[58].start) { const pp = p.post; p.post = (...a) => { cFinal.scale.setScalar(1); pp && pp(...a); }; }
// 59 · "…a lo mejor es que vas bien." (primer plano, media sonrisa; A CÁMARA)
plano({ t: F[59].start, set: cdr, cast: [lola], ver: [tito.g, buzL],
  on(t, u) { put(lola, LF.x, LF.z, 0.0); lola.setFace(u > 0.3 ? 'picara' : 'feliz'); lola.pose(lolaIdle(t, { head: [0.02, 0, -0.07] })); tapa(0); },
  post(t) { posar(tito, lola, 'hombroL', { giro: 0.2 }); tito.g.scale.setScalar(0.72); tito.anim(t, { mira: [0.05, 0.4] }); },
  cam: enc(LF, YL, { d: 1.35, lado: -0.05, fov: 38, acerca: 0.1, arriba: 0.36 }) });
// 60 · trío final: tres saltos en el charco, de lleno, salpicando en cada huss; el cartero, al fondo, se ríe
const g60 = GS(60);
const CRF = { x: CHC.x - 1.35, z: -0.5 };
trioHuss(60, { set: cdr, cast: [lola, cart], ver: [charco.g, tito.g, biciG, buzL, ...gL] }, [
  enc(CHC, YL, { d: 1.85, lado: 0.12, fov: 44, acerca: 0.1, arriba: 0.3 }),
  cam2([CHC.x - 0.9, 0.42, CHC.z + 1.9], [CHC.x + 0.45, 0.6, CHC.z - 0.6], [CHC.x - 0.85, 0.43, CHC.z + 1.8], [CHC.x + 0.45, 0.61, CHC.z - 0.6], 50),
  enc(CHC, YL, { d: 2.3, yaw: -0.3, lado: -0.35, fov: 46, acerca: 0.2, arriba: 0.26 }),
], (t, j) => { put(lola, CHC.x, CHC.z, 0.05); lola.setFace(t > g60[2] + 0.25 ? 'risa' : 'grito'); const s = saltitoHuss(t, g60, { alto: 0.13, sube: 0.13, cae: 0.11, aplaste: 0.2 }), a = s.y / 0.13;
    lola.pose({ ...ANIM.idle(t), armL: [-0.3 - 0.6 * a, 0, 0.5 + 0.9 * a], armR: [-0.3 - 0.6 * a, 0, -0.5 - 0.9 * a], y: s.y, crouch: s.crouch, legL: [0.25 * a, 0, 0.08], legR: [0.3 * a, 0, -0.08], head: [0.08 - 0.06 * a, 0, 0.02 * sin(t * 5)] });
    put(cart, CRF.x, CRF.z, -0.5); cart.setFace('risa'); cart.pose({ ...ANIM.idle(t, 2), armL: [-0.9, 0, -0.5], armR: [-0.9, 0, 0.5], lean: 0.12 + 0.06 * sin(t * 18), head: [-0.15, 0, 0.05 * sin(t * 15)] });
    biciG.position.set(CRF.x + 0.6, 0, CRF.z - 0.15); biciG.rotation.set(0, -0.3, 0.06); },
(t, j) => { posar(tito, lola, 'hombroL', { giro: 0.2 }); tito.g.scale.setScalar(0.72); const s2 = saltitoHuss(t, g60, { alto: 0.13 }); tito.g.position.y += 0.06 * (s2.y / 0.13); tito.anim(t, { vuela: s2.y > 0.03 ? 0.8 : 0, aleteo: 7 });
  globos(t, j, g60); });
g60.forEach(g => { sp.lanzar(g, [CHC.x, 0.02, CHC.z], { n: 60, fuerza: 1.5, r: 0.16 }); charco.onda(g, CHC.x, CHC.z, { fuerza: 1.2 }); sfx(g, 'splash', 0.6); });
// antes del trío final: un plano no se corta en el aire (el trío usa los mismos tiempos de huss.json)

// ---- ningún plano de más de 2,4 s: los largos se parten en dos con otro encuadre (misma acción, mismo tiempo) ----
{ const LIM = 2.4, P = E.planos; P.sort((a, b) => a.t - b.t);
  const dur = i => (i + 1 < P.length ? P[i + 1].t : k.timing.duration) - P[i].t;
  const nuevos = [];
  P.forEach((p, i) => { const D = dur(i); if (i === P.length - 1 || D <= LIM) return;
    const tm = p.t + D * 0.5, t0 = p.t;
    const base = (t) => { const u = t - t0, kk = clamp(u / D, 0, 1); if (typeof p.cam === 'function') return p.cam(t, u, kk, D);
      const [a, b] = p.cam; const e = kk; return { pos: a.pos.map((v, j) => lerp(v, b.pos[j], e)), look: a.look.map((v, j) => lerp(v, b.look[j], e)), fov: lerp(a.fov ?? 38, b.fov ?? a.fov ?? 38, e) }; };
    nuevos.push({ ...p, t: tm, zoom: 1,
      on: p.on ? (t) => p.on(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      post: p.post ? (t) => p.post(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      cam: (t) => { const c = base(t); const L = c.look, d = c.pos.map((v, j) => v - L[j]);
        const ang = 0.38, ca = cos(ang), sa = sin(ang), dx = d[0] * ca + d[2] * sa, dz = -d[0] * sa + d[2] * ca, ac = 0.82 + 0.04 * clamp((t - tm) / 1.2, 0, 1);
        return { pos: [L[0] + dx * ac, L[1] + d[1] * ac + 0.02, L[2] + dz * ac], look: [L[0], L[1] + 0.03, L[2]], fov: c.fov ?? 38, roll: c.roll || 0 }; } }); });
  nuevos.forEach(n => E.planos.push(n)); }

// zoom-punch + temblor del primer trío (sobre la cámara ya puesta; sin cortes) y push extra de 4 %/s en ese plano
E.alDibujar = q => { if (q < T1_PLANO || q >= F[3].start) return;
  const m = (1 + 0.04 * (q - T1_PLANO)) * (1 + punchHuss(q, g2)); camera.fov = fovMag(camera.fov, m); camera.updateProjectionMatrix();
  const o = temblor(q, g2); if (o) camera.translateX(o * 2 * 2.1 * Math.tan(camera.fov * PI / 360) * 9 / 16); camera.updateMatrixWorld(); };
E.iniciar();
