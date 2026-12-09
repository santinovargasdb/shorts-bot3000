// Episodio: la raya de carga (línea Plimsoll). Canal Historia en 60 Segundos, lote 5, variante control.
// Decorados lado a lado en x:
//   PUERTO (x -11..40): muelle izquierdo (armadores, grúa, cofre SEGURO), barco viejo 1 (x 0,6, se hunde en la
//   frase 5), muelle del medio (carro de presos, el chico con el balde), barco 2 (x 13,6: la trampa, el inspector,
//   las rayas), muelle derecho y el barco moderno (x 33) con el bote del diputado (loop con el cuadro 0).
//   PARLAMENTO (x 60): bancas en dos gradas, el presidente de la cámara a la derecha, la mesa con la LEY.
//   CIUDAD (x 100): el cuarto del diputado entre bolsas de carbón, la librería y la calle con la gente.
// Bandos: el diputado de levita VERDE; los dueños de barcos de NEGRO con galera; inspector azul claro, policía azul oscuro.
//
// LISTA DE TOMAS (una cada ~1-2,5 s; [E] = qué suma cada eslabón)
//  0,0   viaje de cámara: el diputado, en un bote que se hamaca, pinta el círculo con la raya; un dueño lo pincha con el bastón
//  1,9   (viaje) más cerca del diputado y la raya              | 2,6 cartel UNA RAYA
//  3,4   los dueños en el muelle, puño y bastón; 4,75 el bote se sacude, el diputado se agarra
//  5,6   (viaje) el dueño del cofre SEGURO mira la raya con bronca          [E] el negocio
//  7,7   (viaje hacia atrás) el barco cargado hasta el borde; 8,6 el cofre escupe monedas
// 10,25  CORTE parlamento: se ríen todos; 11,7 uno levanta un tarro de pintura; 12,95 (viaje) los de la derecha
// 13,95  CORTE puerto: barco viejo con parches; 14,9 el casco podrido; 15,7 la grúa carga cajones, el barco baja   [E] sobrecarga
// 16,9   (viaje) el cofre SEGURO crece                                       [E] asegurados de más
// 18,6   (viaje) el barco se hunde, sin nadie a bordo; 20,0 (viaje) al dueño le cae una bolsa de monedas   [E] cobra
// 20,7   marinero de brazos cruzados ante la planchada; 22,5 la planchada cruje; 23,4 (viaje) el policía lo sube al carro   [E] presos
// 24,33  CORTE ciudad: el diputado escribe entre bolsas de carbón; 25,9 las bolsas; 27,1 el libro crece; 28,3 (viaje) la librería   [E] denuncia
// 28,81  CORTE parlamento: el diputado pide; 29,9 todos los dueños levantan la mano; 31,35 la LEY se enrolla con una X   [E] frenan
// 32,53  el diputado avanza; 34,5 grita (cartel ¡VILLANOS!); 36,0 sacude el puño; 37,6 (viaje) el presidente asustado   [impacto]
// 38,27  CORTE calle: la gente con carteles de la raya; 39,5 (viaje) el afiche de la LEY; 40,7 sello OBLIGATORIA   [E] la ley
// 41,76  CORTE puerto: un dueño pinta la raya arriba de todo y guiña; 43,7 de cerca                 [E] la trampa
// 45,28  el inspector mide con una regla; 47,4 la raya baja a su altura ✓                        [E] altura fija
// 49,3   (viaje) el chico pone bolitas en un vaso con una raya que flota en un balde; 51,1 baja; 52,35 se hunde   [analogía]
// 53,9   (viaje) cajones al barco 2: el agua tapa la raya; 54,9 el inspector frena: ¡no sale!     [E] para qué sirve
// 56,4   (viaje) las rayitas; 57,5 agua dulce: el barco baja; 58,9 más hundido                   [E] varias rayas
// 59,85  CORTE barco moderno con la raya (cartel LEY DE 1876); 62,2 la raya de cerca; 63,9 (viaje) barcos de todo el mundo
// 66,0   (viaje) el diputado en su bote repasa la raya (loop con el cuadro 0); 66,7 los dueños, con bronca
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, lamp, hills } from '/lib/decor.js';

const k = await setup('rayabarcos', { sky: [[0, '#5fb0ea'], [0.6, '#bfe6f7'], [1, '#fdf3d6']] });
const { scene, c, at, END, sfx, tag } = k;
const PX0 = 60, CX0 = 100;
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), c: v3(), d: v3(), e: v3(), hd: v3(), h1: v3(), h2: v3(), h3: v3(), hs: v3(), hk: v3(), hi: v3(), hp: v3(), hm: v3() };
const SH = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const inR = (t, a, b) => t >= a && t < b;
const YUP = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
function rod(r, color, parent = scene) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), color === null ? INK : flat(color)); m.castShadow = true; parent.add(m); return m; }
function span(m, a, b) { _d.copy(b).sub(a); const L = Math.max(_d.length(), 1e-4); m.position.copy(a).addScaledVector(_d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(YUP, _d.multiplyScalar(1 / L)); }
const ALL = [];
const toon = o => { const t = makeToon(o); scene.add(t.root); ALL.push(t); return t; };
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk * 0.7), squash: breathe(t, kk), ...p }, t, kk)); };

// ---------- tiempos ----------
const raya0T = at('raya'), barco0T = at('barco'), duenos0T = at('duenos'), guerraT = at('guerra');
const arruT = at('arruinaba', c[1]), negocioT = at('negocio', c[1]), barcos1T = at('barcos', c[1]), hundidosT = at('hundidos', c[1]), floteT = at('flote', c[1]);
const rienT = at('rien', c[2]), raya2T = at('raya', c[2]), pinturaT = at('pintura', c[2]), salvaT = at('salva', c[2]);
const viejosT = at('viejos', c[3]), cargadosT = at('cargados', c[3]), bordeT = at('borde', c[3]), asegT = at('asegurados', c[3]), demasT = at('mas', asegT);
const hundianT = at('hundian', c[4]), cobrabaT = at('cobraba', c[4]);
const marinT = at('marineros', c[5]), negabanT = at('negaban', c[5]), podridoT = at('podrido', c[5]), presosT = at('presos', c[5]);
const diputT = at('diputado', c[6]), carbonT = at('carbon', c[6]), escribeT = at('escribe', c[6]), libroT = at('libro', c[6]), denunciaT = at('denuncia', c[6]);
const muchosT = at('muchos', c[7]), duenos7T = at('duenos', c[7]), frenanT = at('frenan', c[7]);
const anuncianT = at('anuncian', c[8]), caeT = at('cae', c[8]), gritaT = at('grita', c[8]), villanosT = at('villanos', c[8]), sacudeT = at('sacude', c[8]), punoT = at('puno', c[8]), presiT = at('presidente', c[8]);
const genteT = at('gente', c[9]), ladoT = at('lado', c[9]), obligT = at('obligatoria', c[9]);
const trampaT = at('trampa', c[10]), pintarT = at('pintar', c[10]), dondeT = at('donde', c[10]), quisieraT = at('quisiera', c[10]);
const fijarT = at('fijar', c[11]), alturaT = at('altura', c[11]);
const vasoT = at('vaso', c[12]), baldeT = at('balde', c[12]), cargaT = at('carga', c[12]), hundeT = at('hunde', c[12]);
const tapaT = at('tapa', c[13]), cargadoT = at('cargado', c[13]);
const variasT = at('varias', c[14]), dulceT = at('dulce', c[14]), flotaT = at('flota', c[14]), hundidoT = at('hundido', c[14]);
const mil15T = at('mil', c[15]), oblig15T = at('obligatoria', c[15]), hoyT = at('hoy', c[15]), mundoT = at('mundo', c[15]);
const una16T = at('una', c[16]), duenos16T = at('duenos', c[16]);

// =====================================================================================
// piezas
// =====================================================================================
/** La raya de carga: círculo con una raya que lo cruza. set(p): 0..0,75 el círculo, 0,75..1 la raya. */
function makeMark(parent, size) {
  const cv = document.createElement('canvas'); cv.width = 400; cv.height = 256; const q = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.5625, size), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
  parent.add(m); let last = -1;
  const R = 92, cx = 200, cy = 128;
  const draw = p => {
    q.clearRect(0, 0, 400, 256); q.lineCap = 'butt';
    const a = Math.min(p / 0.75, 1) * PI * 2, b = clamp01((p - 0.75) / 0.25);
    for (const [col, lw] of [['#1e1428', 34], ['#ffffff', 22]]) {
      q.strokeStyle = col; q.lineWidth = lw;
      if (a > 0.001) { q.beginPath(); q.arc(cx, cy, R, -PI / 2, -PI / 2 + a); q.stroke(); }
      if (b > 0) { q.fillStyle = col; const x0 = cx - 150 - (lw - 22) / 2, w = 300 * b + (lw - 22); q.fillRect(x0, cy - lw / 2, w, lw); }
    }
    tx.needsUpdate = true;
  };
  return { m, R: size * R / 256, half: size * 150 / 256,
    set(p) { p = clamp01(p); if (Math.abs(p - last) < 0.004) return; last = p; draw(p); },
    /** Punta del pincel (en coordenadas de la malla) para el avance p. */
    tip(p, out) { const a = Math.min(p / 0.75, 1) * PI * 2 - PI / 2; if (p < 0.75) return out.set(Math.cos(a) * size * R / 256, -Math.sin(a) * size * R / 256, 0.02);
      return out.set(-size * 150 / 256 + size * 300 / 256 * clamp01((p - 0.75) / 0.25), 0, 0.02); } };
}
/** Las rayitas de al lado (agua dulce, tropical, verano, invierno). */
function makeLadder(parent, h) {
  return picture(parent, h * 0.55, h, 0, 0, 0, (q, W, H) => {
    const ln = (x0, x1, y) => { q.fillStyle = '#1e1428'; q.fillRect(x0 - 5, y - 9, x1 - x0 + 10, 18); q.fillStyle = '#ffffff'; q.fillRect(x0, y - 5, x1 - x0, 10); };
    q.fillStyle = '#1e1428'; q.fillRect(W * 0.18 - 9, H * 0.08, 18, H * 0.84); q.fillStyle = '#ffffff'; q.fillRect(W * 0.18 - 5, H * 0.08 + 4, 10, H * 0.84 - 8);
    [[0.14, 'TF'], [0.3, 'F'], [0.5, 'T'], [0.66, 'S'], [0.84, 'W']].forEach(([y, s]) => { ln(W * 0.18, W * 0.62, H * y); q.font = '800 34px Montserrat'; q.fillStyle = '#ffffff'; q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.strokeText(s, W * 0.66, H * y + 12); q.fillText(s, W * 0.66, H * y + 12); });
  }, 256);
}
/** Barco de caricatura de costado (mira a cámara por +z, proa hacia +x). */
function makeShip({ x, z, L = 8, W = 1.6, fb = 1.2, dr = 1.0, hull = '#6b4a2a', rail = 0x8a6238, old = true, cabin = 0xe6dcc6, funnelC = 0x23262d, band = 0xc8443a, masts = true, seed = 1, deck = 0xb08050, cabX = 0.6 }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const sh = new THREE.Shape();
  sh.moveTo(-L / 2, fb); sh.lineTo(-L / 2 + 0.3, -dr); sh.lineTo(L / 2 - 1.2, -dr); sh.quadraticCurveTo(L / 2 - 0.15, -dr + 0.15, L / 2 + 0.25, fb + 0.2); sh.lineTo(-L / 2, fb);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false, curveSegments: 10 }); geo.translate(0, 0, -W / 2);
  g.add(outlined(new THREE.Mesh(geo, flat(new THREE.Color(hull))), 0.03));
  const x0 = -L / 2 + 0.36, x1 = L / 2 - 1.3, H = fb + dr;
  picture(g, x1 - x0, H, (x0 + x1) / 2, (fb - dr) / 2, W / 2 + 0.006, (q, Wd, Hd) => {
    let s = seed * 9301; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const yw = Hd * fb / H;
    q.fillStyle = hull; q.fillRect(0, 0, Wd, Hd);
    q.fillStyle = '#a8322a'; q.fillRect(0, yw + 4, Wd, Hd);
    q.strokeStyle = 'rgba(30,20,40,0.32)'; q.lineWidth = 3;
    for (let y = 16; y < yw; y += 24) { q.beginPath(); q.moveTo(0, y); q.lineTo(Wd, y); q.stroke(); for (let i = 0; i < 6; i++) { const xx = r() * Wd; q.beginPath(); q.moveTo(xx, y); q.lineTo(xx, y + 24); q.stroke(); } }
    if (old) {
      for (let i = 0; i < 6; i++) { const px = 40 + r() * (Wd - 160), py = 30 + r() * (yw - 110), pw = 70 + r() * 70, ph = 40 + r() * 30;
        q.fillStyle = i % 2 ? '#9a7a4a' : '#7d6a52'; q.fillRect(px, py, pw, ph); q.strokeStyle = '#1e1428'; q.lineWidth = 5; q.strokeRect(px, py, pw, ph);
        q.fillStyle = '#1e1428'; for (const [dx, dy] of [[8, 8], [pw - 8, 8], [8, ph - 8], [pw - 8, ph - 8]]) { q.beginPath(); q.arc(px + dx, py + dy, 4, 0, 7); q.fill(); } }
      q.strokeStyle = 'rgba(160,70,30,0.6)'; q.lineWidth = 6; for (let i = 0; i < 9; i++) { const xx = r() * Wd, yy = 20 + r() * 40; q.beginPath(); q.moveTo(xx, yy); q.lineTo(xx + (r() - 0.5) * 10, yy + 40 + r() * 60); q.stroke(); }
      q.strokeStyle = '#1e1428'; q.lineWidth = 4; for (let i = 0; i < 3; i++) { let xx = 60 + r() * (Wd - 120), yy = 40 + r() * (yw - 120); q.beginPath(); q.moveTo(xx, yy); for (let j = 0; j < 4; j++) { xx += 14 + r() * 14; yy += (r() - 0.3) * 22; q.lineTo(xx, yy); } q.stroke(); }
    }
    q.fillStyle = '#1e1428'; for (let xx = Wd * 0.55; xx < Wd - 40; xx += 70) { q.beginPath(); q.arc(xx, 30, 15, 0, 7); q.fill(); q.fillStyle = '#9fd0ea'; q.beginPath(); q.arc(xx, 30, 9, 0, 7); q.fill(); q.fillStyle = '#1e1428'; }
    q.fillStyle = '#1e1428'; q.fillRect(0, 0, Wd, 7);
  }, 1024);
  block(g, rail, -L / 2 + 0.02, L / 2 - 0.2, fb, fb + 0.22, W / 2, W / 2 - 0.06, 0.012);
  block(g, rail, -L / 2 + 0.02, L / 2 - 0.2, fb, fb + 0.22, -W / 2 + 0.06, -W / 2, 0.012);
  k.plane(g, deck, L - 0.4, W - 0.12, -0.1, fb + 0.012, 0, true);
  const cab = new THREE.Group(); cab.position.x = cabX; g.add(cab);
  block(cab, cabin, -0.9, 0.9, fb, fb + 0.85, 0.45, -0.45, 0.016);
  block(cab, 0x5d6772, -1.0, 1.0, fb + 0.85, fb + 0.95, 0.52, -0.52, 0.014);
  picture(cab, 1.5, 0.3, 0, fb + 0.5, 0.455, (q, Wd, Hd) => { q.fillStyle = '#1e1428'; for (let i = 0; i < 5; i++) { q.fillRect(10 + i * Wd / 5, 8, Wd / 5 - 22, Hd - 16); } q.fillStyle = '#9fd0ea'; for (let i = 0; i < 5; i++) q.fillRect(16 + i * Wd / 5, 14, Wd / 5 - 34, Hd - 28); }, 256);
  const fun = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 1.5, 20), flat(funnelC)), 0.018); fun.position.set(0.2, fb + 0.95 + 0.75, 0); cab.add(fun);
  const fb2 = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.22, 20), flat(band)); fb2.position.set(0.2, fb + 2.2, 0); cab.add(fb2);
  const top = new THREE.Vector3(cabX + 0.2, fb + 2.5, 0);
  if (masts) for (const mx of [-L / 2 + 1.9, L / 2 - 1.5]) {
    const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 3.2, 10), flat(0x7a4b2a)), 0.01); m.position.set(mx, fb + 1.6, 0); g.add(m);
    const yard = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 8), flat(0x7a4b2a)), 0.008); yard.rotation.z = PI / 2; yard.position.set(mx, fb + 2.6, 0); g.add(yard);
    k.stroke(g, [[mx, fb + 3.15], [mx < 0 ? -L / 2 + 0.1 : L / 2, fb + 0.2]], 0.018, false, 0.0);
  }
  return { g, L, W, fb, dr, top };
}
/** Cajón con tablas y una X. */
function crate(parent, s = 0.42, color = 0xb9783f) {
  const g = new THREE.Group(); parent.add(g);
  block(g, color, -s / 2, s / 2, 0, s, s / 2, -s / 2, 0.012);
  picture(g, s * 0.94, s * 0.94, 0, s / 2, s / 2 + 0.004, (q, W, H) => { q.strokeStyle = '#7a4b2a'; q.lineWidth = 14; q.strokeRect(10, 10, W - 20, H - 20); q.beginPath(); q.moveTo(14, 14); q.lineTo(W - 14, H - 14); q.moveTo(W - 14, 14); q.lineTo(14, H - 14); q.stroke(); }, 128);
  return g;
}
/** Bote a remo. */
function makeBoat(len = 1.4) {
  const g = new THREE.Group(); scene.add(g);
  block(g, 0x8a5a2a, -len / 2, len / 2, -0.15, 0.15, 0.3, -0.3, 0.018);
  const fr = new THREE.Group(); g.add(fr); for (const sx of [-1, 1]) { const w = k.poly(fr, [[sx * len / 2, -0.15], [sx * (len / 2 + 0.22), 0.17], [sx * len / 2, 0.17]], 0x8a5a2a, 0.02); w.position.z = 0.3; }
  k.plane(g, 0x5d3a1a, len - 0.12, 0.48, 0, 0.152, 0, true);
  block(g, 0xb9783f, -len / 2 - 0.02, len / 2 + 0.02, 0.13, 0.2, 0.33, 0.26, 0.01);
  block(g, 0xb9783f, -len / 2 - 0.02, len / 2 + 0.02, 0.13, 0.2, -0.26, -0.33, 0.01);
  const pb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.16, 14), flat(0xd9dde3)), 0.01); pb.position.set(len / 2 - 0.22, 0.23, 0.05); g.add(pb);
  const pw = new THREE.Mesh(new THREE.CircleGeometry(0.075, 14), basic(0xffffff)); pw.rotation.x = -PI / 2; pw.position.set(len / 2 - 0.22, 0.312, 0.05); g.add(pw);
  return g;
}
/** Muelle de madera: cuerpo, tablas arriba y postes en el agua. */
function pier(x0, x1, z0, z1) {
  block(scene, 0x6b4a2a, x0, x1, -0.6, 0.47, z1, z0, 0.02);
  surface(scene, tex.planks({ base: '#b9783f', line: '#7a4b2a', n: 6, seed: Math.round(x0 * 3) }, (x1 - x0) / 1.4, (z1 - z0) / 1.4), x1 - x0, z1 - z0, (x0 + x1) / 2, 0.475, (z0 + z1) / 2, true);
  for (let x = x0 + 0.25; x <= x1 - 0.2; x += 1.6) { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 12), flat(0x5d3a1a)), 0.012); p.position.set(x, 0.2, z1 + 0.05); scene.add(p); }
}

// =====================================================================================
// PUERTO
// =====================================================================================
const waterCv = document.createElement('canvas'); waterCv.width = waterCv.height = 256;
{ const g = waterCv.getContext('2d'); g.fillStyle = '#3f8fc6'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#86c7ea'; g.lineWidth = 6; g.lineCap = 'round';
  for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + (j % 2) * 32 + 12, y = j * 43 + 18; g.beginPath(); g.arc(x + 14, y + 14, 14, PI * 1.15, PI * 1.85); g.stroke(); } }
const waterTex = new THREE.CanvasTexture(waterCv); waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping; waterTex.repeat.set(70, 50); waterTex.colorSpace = THREE.SRGBColorSpace;
const waterMat = new THREE.MeshLambertMaterial({ map: waterTex });
const water = new THREE.Mesh(new THREE.PlaneGeometry(110, 72), waterMat); water.rotation.x = -PI / 2; water.position.set(12, 0, -22); water.receiveShadow = true; scene.add(water);
hills(scene, 10, -50, [[-40, 9, 0xa9d3a2], [-22, 10, 0x97c88f], [-4, 9, 0xa9d3a2], [14, 11, 0x97c88f], [32, 9, 0xa9d3a2], [50, 10, 0x97c88f]]);
// ciudad lejana sobre la costa del fondo
{ const sk = picture(scene, 90, 7, 10, 3.2, -46, (q, W, H) => { let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; q.clearRect(0, 0, W, H);
    for (let x = 0; x < W;) { const w = 30 + r() * 50, h = 40 + r() * 110; q.fillStyle = ['#a6b4c8', '#b8c3d3', '#97a8bf'][Math.floor(r() * 3)]; q.fillRect(x, H - h, w, h); if (r() < 0.25) { q.fillRect(x + w * 0.4, H - h - 50, 8, 50); } x += w + 4; } }, 2048); sk.material.depthWrite = false; }
for (const [x, y, s] of [[-14, 7.5, 1.2], [-5, 9, 1], [4, 7.8, 1.1], [14, 9.4, 1.3], [24, 8, 1], [34, 9.6, 1.2], [44, 8.2, 1]]) k.cloud(x, y, -24, s);
k.birds([[-3, 4.6, 0], [6, 5.2, 4], [16, 4.4, 8], [30, 5.6, 2], [38, 4.9, 6]], -6);
// faro a lo lejos
{ const f = new THREE.Group(); f.position.set(-16, 0, -18); scene.add(f); const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 3.4, 16), flat(0xf4f1e8)), 0.03); b.position.y = 1.7; f.add(b);
  for (const y of [0.8, 2.0]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.5 - y * 0.05, 0.52 - y * 0.05, 0.4, 16), flat(0xd6402e)); r.position.y = y; f.add(r); } block(f, 0x23262d, -0.4, 0.4, 3.4, 3.9, 0.4, -0.4, 0.02); }

// muelle izquierdo, del medio y derecho
pier(-11, -3.75, -3.4, 3.2); pier(5.2, 8.9, -0.95, 3.2); pier(18.4, 25.4, -1.6, 3.2);
// depósito y grúa en el muelle izquierdo
block(scene, 0xc9a77a, -11, -7.0, 0.47, 2.9, -2.0, -3.3, 0.02); block(scene, 0x8f2433, -11.2, -6.8, 2.9, 3.15, -1.85, -3.45, 0.02);
picture(scene, 3.6, 1.8, -9.0, 1.5, -1.99, (q, W, H) => { q.fillStyle = '#c9a77a'; q.fillRect(0, 0, W, H); q.fillStyle = '#5d3a1a'; q.fillRect(W * 0.55, H * 0.25, W * 0.35, H * 0.75); q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.strokeRect(W * 0.55, H * 0.25, W * 0.35, H * 0.75);
  q.fillStyle = '#1e1428'; q.font = '800 70px Montserrat'; q.fillText('DEPÓSITO', 30, 90); }, 512);
const CR = V(-5.9, 0.47, -2.3);
block(scene, 0x8a6a4a, CR.x - 0.22, CR.x + 0.22, CR.y, 4.3, CR.z + 0.22, CR.z - 0.22, 0.016);
for (let y = 0.9; y < 4.2; y += 0.5) k.stroke(scene, [[CR.x - 0.2, y], [CR.x + 0.2, y + 0.45]], 0.025, false, CR.z + 0.23);
const jib = new THREE.Group(); jib.position.set(CR.x, 4.3, CR.z); scene.add(jib);
block(jib, 0xd6a02e, -0.6, 6.2, -0.1, 0.12, 0.1, -0.1, 0.014); block(jib, 0x5d6772, -0.9, -0.3, -0.35, 0.12, 0.22, -0.22, 0.014);
const craneRope = rod(0.012, null), hook = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 12, PI * 1.4), flat(0x5d6772)), 0.006); scene.add(hook);
// barriles, bolardos y faroles
for (const [x, z] of [[-6.6, 1.9], [-7.1, 2.3], [-9.8, 0.5], [20.0, 1.6], [20.6, 2.2]]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 16), flat(0x9a6638)), 0.012); b.position.set(x, 0.72, z); scene.add(b); const r = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.015, 6, 20), INK); r.rotation.x = PI / 2; r.position.set(x, 0.85, z); scene.add(r); }
for (const [x, z] of [[-4.0, 2.6], [8.6, 2.6], [25.0, 2.4]]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.25, 12), flat(0x23262d)), 0.01); b.position.set(x, 0.6, z); scene.add(b); }
lamp(scene, -8.4, 1.6); lamp(scene, 21.6, 0.6);

// barco 1 (viejo, se hunde)
const ship1 = makeShip({ x: 0.6, z: -2.0, seed: 3 });
const mark1 = makeMark(ship1.g, 0.5); mark1.m.position.set(-2.8, 0.55, 0.81);
const crates1 = [];
for (const [x, y] of [[-3.0, 0], [-2.55, 0], [-2.78, 0.42], [2.6, 0], [3.05, 0], [2.82, 0.42]]) { const cc = crate(ship1.g); cc.position.set(x, ship1.fb + 0.02 + y, -0.1); }
for (let i = 0; i < 3; i++) { const cc = crate(ship1.g, 0.42, [0xc98a4a, 0xb9783f, 0xd69a55][i]); crates1.push(cc); }
const CR_TARGET = [V(-1.85, 0, -0.1), V(-1.85, 0.42, -0.1), V(-1.4, 0, -0.1)];
const smoke1 = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: 0x9aa0a8, transparent: true, depthWrite: false })); scene.add(m); smoke1.push(m); }
const bubbles = Array.from({ length: 10 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0xdff3ff)), 0.008); m.visible = false; scene.add(m); return m; });
const splash1 = k.puffs(6), splash2 = k.puffs(6);
// bote del diputado (cuadro 0)
const boat1 = makeBoat(); const B1 = V(-2.45, 0, -0.62);
const brushPole = rod(0.018, 0x7a4b2a), brushHead = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.05), flat(0xf4f1e8)), 0.008); scene.add(brushHead);
const cane = rod(0.016, null);
// cofre SEGURO
const CH = V(6.35, 0.47, 1.95);
const chest = new THREE.Group(); chest.position.copy(CH); scene.add(chest);
block(chest, 0x7a4b2a, -0.32, 0.32, 0, 0.36, 0.22, -0.22, 0.014);
const chSign = k.sign('SEGURO', 0.5, 0.15, { bg: '#ffd23a' }); chSign.position.set(0, 0.19, 0.225); chest.add(chSign);
const lid = new THREE.Group(); lid.position.set(0, 0.36, -0.22); chest.add(lid); block(lid, 0x8a5a2a, -0.33, 0.33, 0, 0.1, 0.45, 0, 0.014);
const coins = Array.from({ length: 10 }, () => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.018, 16), flat(0xffd23a)), 0.008); m.visible = false; scene.add(m); return m; });
const bag = new THREE.Group(); scene.add(bag);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), flat(0xc9a06a)), 0.014); b.scale.y = 0.9; bag.add(b); const tie = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.1, 10), flat(0xc9a06a)), 0.01); tie.position.y = 0.17; bag.add(tie); }
// barco 2 (la trampa y las rayas)
const ship2 = makeShip({ x: 13.6, z: -2.0, seed: 8, hull: '#5a4a3a', rail: 0x7a6248, cabX: 1.0 });
const mark2 = makeMark(ship2.g, 0.46); mark2.m.position.set(-1.6, 0.92, 0.815);
const ladder2 = makeLadder(ship2.g, 0.6); ladder2.position.set(-1.0, 0.546, 0.812);
const ruler = picture(ship2.g, 0.12, 0.95, -1.4, 0.72, 0.83, (q, W, H) => { q.fillStyle = '#ffd23a'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(3, 3, W - 6, H - 6); q.fillStyle = '#1e1428'; for (let i = 1; i < 20; i++) q.fillRect(0, i * H / 20 - 2, i % 5 ? W * 0.35 : W * 0.6, 4); }, 64);
const crates2 = []; for (let i = 0; i < 5; i++) { const cc = crate(ship2.g, 0.42, [0xc98a4a, 0xb9783f, 0xd69a55, 0xb9783f, 0xc98a4a][i]); crates2.push(cc); }
const CR2 = [V(-2.9, 0, -0.1), V(-2.45, 0, -0.1), V(2.4, 0, -0.1), V(-2.68, 0.42, -0.1), V(2.85, 0, -0.1)];
const plank = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1, 0.04), flat(0xb9783f)); plank.castShadow = true; scene.add(plank);
// carro de presos (muelle del medio)
const wagon = new THREE.Group(); wagon.position.set(6.15, 0.47, 0.15); scene.add(wagon);
block(wagon, 0x2b3a5a, -0.75, 0.75, 0.28, 1.4, 0.45, -0.45, 0.018); block(wagon, 0x1b2440, -0.82, 0.82, 1.4, 1.5, 0.52, -0.52, 0.016);
for (const sx of [-0.5, 0.5]) k.wheel(wagon, sx, 0.24, 0.47, 0.24);
picture(wagon, 0.9, 0.62, -0.18, 0.92, 0.455, (q, W, H) => { q.fillStyle = '#1e1428'; q.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) { const x = 30 + i * 52; q.fillStyle = '#2f5fa8'; q.beginPath(); q.arc(x + 12, H * 0.62, 22, PI, 0); q.fill(); q.fillStyle = '#f6d2ae'; q.fillRect(x - 6, H * 0.62, 36, 30); q.fillStyle = '#ffffff'; q.beginPath(); q.arc(x + 4, H * 0.7, 5, 0, 7); q.arc(x + 20, H * 0.7, 5, 0, 7); q.fill(); }
  q.fillStyle = '#9aa0a8'; for (let x = 10; x < W; x += 34) q.fillRect(x, 0, 9, H); q.strokeStyle = '#9aa0a8'; q.lineWidth = 12; q.strokeRect(6, 6, W - 12, H - 12); }, 256);
block(wagon, 0x1b2440, 0.4, 0.72, 0.3, 1.3, 0.47, 0.44, 0.008);
// el chico y el balde (muelle del medio)
const BK = V(7.75, 0.47, 1.5);
const crateB = crate(scene, 0.48); crateB.position.copy(BK);
const bucket = new THREE.Group(); bucket.position.set(BK.x, BK.y + 0.48, BK.z); scene.add(bucket);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.3, 24, 1, true), flat(0x9aa0a8, { side: THREE.DoubleSide })), 0.012); b.position.y = 0.15; bucket.add(b);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), flat(0x7d8590)); bot.rotation.x = -PI / 2; bot.position.y = 0.005; bucket.add(bot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.015, 6, 28), INK); rim.rotation.x = PI / 2; rim.position.y = 0.3; bucket.add(rim);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.01, 6, 20, PI), INK); hd.position.y = 0.3; hd.rotation.y = 0.3; bucket.add(hd); }
const bWater = new THREE.Mesh(new THREE.CircleGeometry(0.225, 24), new THREE.MeshLambertMaterial({ color: 0x5fb6f0, transparent: true, opacity: 0.85 })); bWater.rotation.x = -PI / 2; bWater.position.y = 0.24; bucket.add(bWater);
const glass = new THREE.Group(); bucket.add(glass);
{ const gm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.17, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); gm.position.y = 0.085; glass.add(gm);
  const rimG = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.007, 6, 20), INK); rimG.rotation.x = PI / 2; rimG.position.y = 0.17; glass.add(rimG);
  const line = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.009, 6, 20), basic(0xe0302a)); line.rotation.x = PI / 2; line.position.y = 0.11; glass.add(line);
  const botG = new THREE.Mesh(new THREE.CircleGeometry(0.065, 16), new THREE.MeshBasicMaterial({ color: 0xcfe8f5 })); botG.rotation.x = -PI / 2; botG.position.y = 0.002; glass.add(botG); }
const marbles = Array.from({ length: 6 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), flat([0xe0302a, 0x2f6fb8, 0x3f8f5a, 0xffd23a, 0x8a6fb8, 0xf08a24][i])), 0.006); m.visible = false; scene.add(m); return m; });
const MARB_T = [0, 1, 2, 3, 4, 5].map(i => lerp(vasoT + 0.3, hundeT - 0.35, i / 5));
const bSplash = k.puffs(4);
const bagT = cobrabaT + 0.2;
// barco moderno + barcos lejanos (frase 16 y cierre)
const ship3 = makeShip({ x: 33, z: -3.6, L: 14, W: 2.4, fb: 2.6, dr: 1.2, hull: '#2b2f3a', rail: 0xe6e1d3, old: false, cabin: 0xf4f1e8, funnelC: 0xd6402e, band: 0xf4f1e8, masts: false, seed: 5, deck: 0x8a8f99, cabX: 4.2 });
const mark3 = makeMark(ship3.g, 1.0); mark3.m.position.set(-4.8, 1.0, 1.215); mark3.set(1);
const ladder3 = makeLadder(ship3.g, 1.0); ladder3.position.set(-3.65, 1.17, 1.212);
for (const [x, w] of [[-1.2, 0.9], [0.0, 0.9], [1.2, 0.9]]) { const ct = block(ship3.g, [0x2f6fb8, 0xd6402e, 0x3f8f5a][Math.round(x / 1.2 + 1)], x - w / 2, x + w / 2, 2.6, 3.3, 0.8, -0.8, 0.016); }
const far = [[24, -17, 0x8a8f99, 0x2f6fb8], [37, -20, 0x6b4a2a, 0xd6402e], [44, -15, 0x5d6772, 0x3f8f5a]].map(([x, z, h, f], i) => {
  const s = makeShip({ x, z, L: 6, W: 1.2, fb: 1.0, dr: 0.8, hull: '#' + new THREE.Color(h).getHexString(), old: false, masts: true, seed: 11 + i, cabX: 0.5 });
  const mk = makeMark(s.g, 0.42); mk.m.position.set(-1.4, 0.5, 0.61); mk.set(1);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), basic(f)); flag.position.set(-1.0, 4.1, 0); s.g.add(flag);
  return s; });
const boat2 = makeBoat(); const B2 = V(27.55, 0, -1.72);

// =====================================================================================
// PARLAMENTO (x = 60)
// =====================================================================================
surface(scene, tex.planks({ base: '#9a6638', line: '#6b4220', n: 8, seed: 3 }, 6, 4), 16, 10, PX0, 0.003, -1, true);
surface(scene, tex.planks({ base: '#7a4b2a', line: '#4f2e16', n: 10, seed: 5 }, 6, 2), 16, 7, PX0, 3.5, -3.6);
for (const wx of [57.2, 62.8]) picture(scene, 1.3, 2.4, wx, 4.4, -3.58, (q, W, H) => { q.fillStyle = '#1e1428'; q.beginPath(); q.moveTo(0, H); q.lineTo(0, W / 2); q.arc(W / 2, W / 2, W / 2, PI, 0); q.lineTo(W, H); q.fill();
  q.fillStyle = '#bfe6f7'; q.beginPath(); q.moveTo(14, H - 12); q.lineTo(14, W / 2); q.arc(W / 2, W / 2, W / 2 - 14, PI, 0); q.lineTo(W - 14, H - 12); q.fill(); q.fillStyle = '#1e1428'; q.fillRect(W / 2 - 5, 20, 10, H); q.fillRect(0, H * 0.55, W, 10); }, 256);
k.plane(scene, 0x8f2433, 16, 0.5, PX0, 2.95, -3.58);
const ROWS = [{ z: -1.8, y0: 0.5, xs: [58.3, 59.1, 60.9, 61.7] }, { z: -2.7, y0: 1.0, xs: [58.7, 59.5, 60.5, 61.3] }];
ROWS.forEach(r => { block(scene, 0x5d3a1a, 57.6, 62.4, 0, r.y0, r.z + 0.45, -3.55, 0.016); block(scene, 0x6b4220, 57.7, 62.3, r.y0, r.y0 + 0.6, r.z + 0.45, r.z + 0.36, 0.016); k.plane(scene, 0x8f2433, 4.6, 0.08, PX0, r.y0 + 0.62, r.z + 0.405, true); });
// sillón del presidente (derecha) y mesa con la LEY
block(scene, 0x5d3a1a, 61.45, 62.5, 0, 0.7, 0.55, -0.55, 0.016); block(scene, 0x6b4220, 62.35, 62.55, 0.7, 2.95, 0.45, -0.55, 0.016); block(scene, 0x8f2433, 61.6, 62.6, 2.95, 3.1, 0.55, -0.65, 0.016);
block(scene, 0x8f2433, 60.05, 60.95, 0, 0.76, 0.75, 0.05, 0.016);
const lawSheet = k.sign('LEY', 0.62, 0.34, { bg: '#fffdf5', fg: '#1e1428' }); lawSheet.position.set(60.5, 1.0, 0.45); lawSheet.rotation.x = -0.25; scene.add(lawSheet);
const lawRoll = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.62, 14), flat(0xfffdf5)), 0.01); lawRoll.rotation.z = PI / 2; lawRoll.position.set(60.5, 0.83, 0.45); scene.add(lawRoll);
const papers = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.12), new THREE.MeshBasicMaterial({ color: 0xfffdf5, side: THREE.DoubleSide })); m.add(new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.14), INK)); m.children[0].position.z = -0.002; m.visible = false; m.userData = { a: -0.6 + i * 0.35, sp: 1.2 + (i % 3) * 0.35, rs: 5 + i }; scene.add(m); return m; });
const paintCan = new THREE.Group(); scene.add(paintCan);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 16), flat(0xd9dde3)), 0.01); paintCan.add(b); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.101, 0.101, 0.05, 16), flat(0xffffff)); p.position.y = 0.06; paintCan.add(p); }
const deputyPaper = picture(scene, 0.34, 0.26, 0, 0, 0, (q, W, H) => { q.fillStyle = '#fffdf5'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.strokeRect(4, 4, W - 8, H - 8); q.lineWidth = 10; q.beginPath(); q.arc(W / 2, H / 2, H * 0.28, 0, 7); q.stroke(); q.fillStyle = '#1e1428'; q.fillRect(W * 0.18, H / 2 - 5, W * 0.64, 10); }, 128);

// =====================================================================================
// CIUDAD (x = 100): cuarto del diputado, librería y calle
// =====================================================================================
surface(scene, tex.cobble({ base: '#d8cfb6', line: '#a99e82' }, 8, 3), 24, 8, CX0 + 6, 0.003, 1.5, true);
surface(scene, tex.planks({ base: '#8a5a2a', line: '#5d3a1a', n: 6, seed: 9 }, 3, 2), 5, 2.4, 99.2, 0.006, -0.4, true);
surface(scene, tex.stripes({ a: '#6b8f6b', b: '#5f8460', dot: '#4f7450', n: 8 }, 3, 1), 5, 3.4, 99.2, 1.7, -1.6);
block(scene, 0x5d3a1a, 96.6, 96.75, 0, 3.4, 0.9, -1.6, 0.016); block(scene, 0x5d3a1a, 101.65, 101.8, 0, 3.4, 0.9, -1.6, 0.016);
picture(scene, 0.9, 1.0, 100.7, 2.2, -1.58, (q, W, H) => { q.fillStyle = '#1b2140'; q.fillRect(0, 0, W, H); q.fillStyle = '#fff3c4'; q.beginPath(); q.arc(W * 0.66, H * 0.32, 26, 0, 7); q.fill(); q.fillStyle = '#ffffff'; for (const [x, y] of [[40, 50], [70, 140], [150, 200], [30, 200]]) q.fillRect(x, y, 6, 6);
  q.strokeStyle = '#5d3a1a'; q.lineWidth = 16; q.strokeRect(8, 8, W - 16, H - 16); q.fillStyle = '#5d3a1a'; q.fillRect(W / 2 - 6, 0, 12, H); q.fillRect(0, H / 2 - 6, W, 12); }, 256);
const desk = block(scene, 0x7a4b2a, 98.75, 100.15, 0, 0.92, 0.3, -0.2, 0.016);
const pages = block(scene, 0xfffdf5, 99.05, 99.45, 0.92, 1.0, 0.18, -0.12, 0.01); pages.geometry.translate(0, 0.04, 0); pages.position.y = 0.92;
const openBook = picture(scene, 0.5, 0.3, 99.75, 0.935, 0.05, (q, W, H) => { q.fillStyle = '#3f8f5a'; q.fillRect(0, 0, W, H); q.fillStyle = '#fffdf5'; q.fillRect(8, 8, W / 2 - 10, H - 16); q.fillRect(W / 2 + 2, 8, W / 2 - 10, H - 16);
  q.fillStyle = '#9aa0a8'; for (let i = 0; i < 6; i++) { q.fillRect(18, 22 + i * 16, W / 2 - 34, 5); q.fillRect(W / 2 + 12, 22 + i * 16, W / 2 - 34, 5); } }, 256); openBook.rotation.x = -PI / 2;
const quill = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.28, 8), flat(0xffffff)), 0.006); scene.add(quill);
const candle = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 12), flat(0xfffdf5)), 0.008); candle.position.set(100.0, 1.02, 0.0); scene.add(candle);
const flame = new THREE.Group(); flame.position.set(100.0, 1.16, 0.0); scene.add(flame);
{ const o = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 10), flat(0xff9a2a)), 0.006); o.position.y = 0.04; flame.add(o); const y = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 8), basic(0xffe26a)); y.position.set(0, 0.025, 0.02); flame.add(y); }
const glowC = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false })); glowC.position.set(100.0, 1.2, -0.25); scene.add(glowC);
// bolsas de carbón
function sackAt(x, z, s = 1, r = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3 * s, 16, 12), flat(0x8a7556)), 0.014); b.scale.set(1, 1.2, 0.8); b.position.y = 0.33 * s; g.add(b);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.DodecahedronGeometry(0.06 * s), flat(0x23262d)); l.position.set((i - 1.5) * 0.09 * s, 0.68 * s, (i % 2) * 0.05); g.add(l); }
  return g; }
const sacks = [sackAt(97.3, -0.6, 1.1), sackAt(97.95, -0.95, 1.0, 0.4), sackAt(97.6, 0.15, 0.95, -0.3), sackAt(98.3, -0.2, 0.85, 0.2), sackAt(101.15, -0.8, 1.0), sackAt(101.2, 0.1, 0.85)];
const coalSign = k.sign('CARBÓN', 0.44, 0.13, { bg: '#ffffff' }); coalSign.position.set(97.6, 0.32, 0.43); scene.add(coalSign);
// librería
picture(scene, 4.4, 3.4, 104.0, 1.7, -1.6, (q, W, H) => { q.fillStyle = '#c8443a'; q.fillRect(0, 0, W, H); q.fillStyle = '#a8322a'; for (let x = 0; x < W; x += 40) q.fillRect(x, 0, 6, H);
  q.fillStyle = '#1e1428'; q.fillRect(W * 0.12, H * 0.32, W * 0.76, H * 0.46); q.fillStyle = '#f7e9c8'; q.fillRect(W * 0.12 + 12, H * 0.32 + 12, W * 0.76 - 24, H * 0.46 - 24);
  q.fillStyle = '#1e1428'; q.fillRect(W * 0.12, H * 0.62, W * 0.76, 10); q.fillRect(W * 0.12, H * 0.47, W * 0.76, 10); }, 512);
const shopSign = k.sign('LIBROS', 1.4, 0.36, { bg: '#ffd23a' }); shopSign.position.set(104.0, 2.95, -1.55); scene.add(shopSign);
const BOOKC = (q, W, H) => { q.fillStyle = '#3f8f5a'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.strokeRect(4, 4, W - 8, H - 8); q.strokeStyle = '#ffffff'; q.lineWidth = 9; q.beginPath(); q.arc(W / 2, H * 0.5, W * 0.24, 0, 7); q.stroke(); q.fillStyle = '#ffffff'; q.fillRect(W * 0.14, H * 0.5 - 4, W * 0.72, 9); };
const shopBooks = [];
for (let i = 0; i < 7; i++) { const b = picture(scene, 0.26, 0.36, 102.65 + i * 0.45, i % 2 ? 1.55 : 1.0, -1.5, BOOKC, 128); b.userData.s0 = 1; shopBooks.push(b); }
const handBooks = [0, 1].map(() => { const g = new THREE.Group(); scene.add(g); block(g, 0x3f8f5a, -0.12, 0.12, -0.16, 0.16, 0.03, -0.03, 0.008); picture(g, 0.22, 0.3, 0, 0, 0.032, BOOKC, 128); return g; });
// calle con la gente
surface(scene, tex.bricks({ base: '#d9b38a', mortar: '#b9926a', seed: 4 }, 4, 2), 9, 3.6, 111, 1.8, -1.6);
const poster = picture(scene, 1.0, 1.25, 111.7, 1.75, -1.58, (q, W, H) => { q.fillStyle = '#fffdf5'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 10; q.strokeRect(5, 5, W - 10, H - 10);
  q.fillStyle = '#1e1428'; q.font = '800 64px Montserrat'; q.textAlign = 'center'; q.fillText('LEY', W / 2, 74); q.lineWidth = 14; q.beginPath(); q.arc(W / 2, H * 0.55, W * 0.22, 0, 7); q.stroke(); q.fillRect(W * 0.16, H * 0.55 - 7, W * 0.68, 14);
  q.fillStyle = '#9aa0a8'; for (let i = 0; i < 3; i++) q.fillRect(40, H * 0.78 + i * 18, W - 80, 7); }, 256);
const stampMark = picture(scene, 0.98, 0.3, 111.7, 1.62, -1.55, (q, W, H) => { q.strokeStyle = '#d6302a'; q.lineWidth = 10; q.strokeRect(6, 6, W - 12, H - 12); q.fillStyle = '#d6302a'; q.font = '800 50px Montserrat'; q.textAlign = 'center'; q.fillText('OBLIGATORIA', W / 2, H / 2 + 18); }, 512); stampMark.rotation.z = 0.12;
const stamp = new THREE.Group(); scene.add(stamp);
block(stamp, 0x7a4b2a, -0.5, 0.5, -0.17, 0.17, 0.0, -0.12, 0.014); { const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.35, 12), flat(0x5d3a1a)), 0.01); h.rotation.x = PI / 2; h.position.z = 0.17; stamp.add(h); const kn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), flat(0x8f2433)), 0.01); kn.position.z = 0.38; stamp.add(kn); }
const placard = (col) => { const g = new THREE.Group(); scene.add(g); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.7, 8), flat(0x7a4b2a)); st.position.y = -0.35; g.add(st);
  const pc = picture(g, 0.5, 0.36, 0, 0.12, 0.01, (q, W, H) => { q.fillStyle = col; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.strokeRect(4, 4, W - 8, H - 8); q.strokeStyle = '#1e1428'; q.lineWidth = 9; q.beginPath(); q.arc(W / 2, H / 2, H * 0.28, 0, 7); q.stroke(); q.fillStyle = '#1e1428'; q.fillRect(W * 0.16, H / 2 - 5, W * 0.68, 10); }, 128);
  return g; };
const placards = ['#ffffff', '#ffd23a', '#ffffff', '#bfe6f7'].map(placard);
const confetti = Array.from({ length: 8 }, (_, i) => k.glyph('✦', ['#ffd23a', '#ffffff', '#8fd0ff'][i % 3], 0.18));

// =====================================================================================
// personajes
// =====================================================================================
const dip = toon({ shirt: 0x3f8f5a, hair: 0x5a3a22, hat: { type: 'top', color: 0x2f6b4f, band: 0x1e3f2e }, mustache: true, detail: ['collar', 'buttons'], trim: 0xffffff });
const arm = [0x6b4a2a, 0x2b2118, 0x9aa0a8].map((h, i) => toon({ shirt: 0x2b2f3a, hair: h, hat: { type: 'top', color: 0x15171c, band: 0x8f2433 }, mustache: i !== 1, detail: ['collar', 'tie', 'buttons'] }));
const sailor = toon({ shirt: 0xf4f1e8, hair: 0x2b2118, detail: ['stripes'] });
{ const bean = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.315, 20, 12, 0, PI * 2, 0, PI / 2.1), flat(0x2f5fa8)), 0.02); bean.position.y = 0.03; bean.rotation.x = -0.15; sailor.head.add(bean); }
const police = toon({ shirt: 0x1b2440, hair: 0x2b2118, hat: { type: 'kepi', color: 0x1b2440 }, detail: ['buttons', 'belt', 'badge'] });
const insp = toon({ shirt: 0x5fa8e0, hair: 0x6b4a2a, hat: { type: 'kepi', color: 0x2f6fb8 }, mustache: true, detail: ['collar', 'buttons'] });
const kid = toon({ shirt: 0xffd23a, hair: 0x6b3a1a, detail: ['collar'] });
const mps = ROWS.flatMap((r, ri) => r.xs.map((x, i) => toon({ shirt: 0x2b2f3a, hair: [0x6b4a2a, 0x9aa0a8, 0x2b2118, 0xc9a06a][(i + ri) % 4], hat: { type: 'top', color: 0x15171c, band: 0x15171c }, mustache: (i + ri) % 2 === 0, detail: ['collar', 'tie'] })));
const speaker = toon({ shirt: 0x1e1428, hair: 0xf4f4f4, detail: ['collar'], trim: 0xffffff });
{ const wm = flat(0xf4f4f4); for (const [x, y, z, r] of [[-0.3, -0.06, -0.04, 0.12], [0.3, -0.06, -0.04, 0.12], [-0.27, -0.24, -0.08, 0.1], [0.27, -0.24, -0.08, 0.1], [0, -0.08, -0.25, 0.2]]) { const s = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), wm), 0.012); s.position.set(x, y, z); speaker.head.add(s); } }
const readers = [toon({ shirt: 0xc8443a, hair: 0x2b2118, hat: { type: 'bowler', color: 0x5d3a1a }, detail: ['collar'] }), toon({ shirt: 0x8a6fb8, hair: 0xc9a06a, hat: { type: 'boater', color: 0xf1dcb4, band: 0x8f2433 }, detail: ['collar'] })];
const crowd = [toon({ shirt: 0xd6402e, hair: 0x2b2118, hat: { type: 'bowler', color: 0x3a3f4a } }), toon({ shirt: 0x2f6fb8, hair: 0xc9a06a, detail: ['stripes'] }), toon({ shirt: 0xf08a24, hair: 0x6b4a2a, hat: { type: 'fedora', color: 0x5d3a1a } }), toon({ shirt: 0x8a6fb8, hair: 0x2b2118, hat: { type: 'boater', color: 0xf1dcb4 } })];
k.walker({ toon: { shirt: 0x9a6638, hair: 0x2b2118, hat: { type: 'bowler', color: 0x23262d } }, cx: 104, z: 1.6, speed: 0.8, off: 2, dir: 1, span: 9 });
k.walker({ toon: { shirt: 0x5d6772, hair: 0x6b4a2a, detail: ['belt'] }, cx: -8, z: 2.7, speed: 0.7, off: 5, dir: -1, span: 6, pose: () => ({ y: 0.47 }) });

// ---------- signos ----------
const G = { bangD: k.glyph('!', '#ffd23a', 0.36), bangA: k.glyph('!', '#ffd23a', 0.36), bangS: k.glyph('!', '#ffd23a', 0.4), bangI: k.glyph('!', '#ffd23a', 0.4), bangK: k.glyph('!', '#ffd23a', 0.3),
  qS: k.glyph('?', '#ffd23a', 0.36), ok: k.glyph('✓', '#59c36a', 0.4), ok2: k.glyph('✓', '#59c36a', 0.4), xLaw: k.glyph('X', '#e0302a', 0.7), wink: k.glyph('✦', '#ffd23a', 0.22) };
const haha = [k.glyph('JA', '#ffffff', 0.26), k.glyph('JA', '#ffffff', 0.26), k.glyph('JA', '#ffffff', 0.26), k.glyph('JA', '#ffffff', 0.26)];
const sweat = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.008); sweat.scale.y = 1.4; scene.add(sweat); sweat.visible = false;

// =====================================================================================
// estados de los barcos
// =====================================================================================
const crateDrop = (t, t0) => { const u = lin(t, t0, t0 + 0.45); return { u, y: 2.6 * (1 - u * u) }; };
const CR1_T = [cargadosT - 0.6, cargadosT + 0.15, bordeT + 0.35];
function ship1Y(t) {
  let y = -0.12 - 0.06 * CR1_T.filter(x => t > x + 0.45).length;
  y -= 2.6 * prog(t, hundianT - 0.3, cobrabaT + 0.5);
  return y + 0.025 * Math.sin(t * 1.3);
}
const CR2_T = [c[13] + 0.05, c[13] + 0.3, c[13] + 0.55, tapaT - 0.1, tapaT + 0.15];
function ship2Y(t) {
  if (t < c[13]) return 0.02 * Math.sin(t * 1.4 + 1);
  if (t < c[14]) return -0.74 * prog(t, c[13] + 0.2, tapaT + 0.5) + 0.02 * Math.sin(t * 1.4 + 1);
  const rise = lerp(-0.74, -0.47, prog(t, c[14], c[14] + 0.7));
  return rise - 0.16 * prog(t, dulceT - 0.1, flotaT + 0.2) + 0.015 * Math.sin(t * 1.4 + 1);
}

// =====================================================================================
// posar
// =====================================================================================
const PORT = t => t < c[2] || inR(t, c[3], c[6]) || t >= c[10];
const PARL = t => inR(t, c[2], c[3]) || inR(t, c[7], c[9]);
const CITY = t => inR(t, c[6], c[7]) || inR(t, c[9], c[10]);

function posePort(t) {
  const on = PORT(t);
  // agua
  waterTex.offset.set(t * 0.02, -t * 0.03);
  const fresh = t >= c[14] && t < c[15] ? prog(t, dulceT - 0.3, dulceT + 0.3) : 0;
  waterMat.color.setRGB(1 - 0.22 * fresh, 1 - 0.02 * fresh, 1 - 0.38 * fresh);
  // barco 1
  const y1 = ship1Y(t); ship1.g.position.y = y1; ship1.g.rotation.z = 0.2 * prog(t, hundianT, cobrabaT + 0.6) + 0.012 * Math.sin(t * 1.1);
  mark1.set(t < c[1] ? 0.32 + 0.68 * lin(t, 0, raya0T + 1.9) : 1);
  crates1.forEach((cc, i) => { const d = crateDrop(t, CR1_T[i]); const vis = t > CR1_T[i] - 0.02 || t < c[2]; cc.visible = vis;
    cc.position.copy(CR_TARGET[i]).setY(ship1.fb + 0.02 + CR_TARGET[i].y + (t < c[2] ? 0 : d.y)); });
  // grúa: el gancho baja con cada cajón
  const curC = CR1_T.findIndex((x, i) => t > x - 0.6 && t < x + 0.75);
  jib.rotation.y = 0.03 * Math.sin(t * 0.8);
  { const tip = T.a.set(CR.x + 5.95, 4.3, CR.z), cc = curC >= 0 ? crates1[curC] : null;
    if (cc) { cc.getWorldPosition(T.b); T.b.y += 0.42; } else T.b.set(tip.x, 3.2 + 0.1 * Math.sin(t * 2), tip.z);
    const hy = cc ? T.b.y : T.b.y; T.c.set(tip.x, hy, tip.z); span(craneRope, tip, T.c); hook.position.set(tip.x, hy - 0.04, tip.z); }
  // humo del barco 1
  smoke1.forEach((m, i) => { const u = ((t * 0.5 + i / 6) % 1); m.visible = on && t < hundianT; if (!m.visible) return; m.position.set(ship1.g.position.x + ship1.top.x - u * 0.9, y1 + ship1.top.y + u * 1.4, ship1.g.position.z); m.scale.setScalar(0.6 + 1.6 * u); m.material.opacity = 0.7 * (1 - u); });
  bubbles.forEach((m, i) => { const u = ((t * 1.1 + i / 10) % 1); m.visible = t > hundianT && t < c[5] + 0.3; if (!m.visible) return; m.position.set(-2.2 + i * 0.6 + 0.1 * Math.sin(t * 3 + i), 0.05 + 0.35 * u, -1.0 + 0.1 * (i % 3)); m.scale.setScalar(0.6 + u); });
  splash1(t, hundianT + 0.1, -2.6, -1.0, -1, 0.1); splash2(t, hundianT + 0.4, 3.5, -1.0, 1, 0.1);
  // bote 1 con el diputado (frases 1-2)
  const pokes = [duenos0T + 0.15, guerraT - 0.05];
  const wob = pokes.reduce((s, p) => s + (t > p ? 0.14 * Math.exp(-3.5 * (t - p)) * Math.sin(13 * (t - p)) : 0), 0);
  const by = 0.035 * Math.sin(t * 2.3), br = 0.05 * Math.sin(t * 1.7) + wob;
  boat1.position.set(B1.x + 0.03 * Math.sin(t * 0.9), by, B1.z); boat1.rotation.set(0.03 * Math.sin(t * 1.9), 0, br);
  boat1.visible = t < c[2];
  // barco 2
  const y2 = ship2Y(t); ship2.g.position.y = y2; ship2.g.rotation.z = 0.008 * Math.sin(t * 1.2);
  const mp = t < c[10] ? 0 : lin(t, c[10] + 0.35, quisieraT);
  mark2.set(t < c[10] ? 1 : mp); mark2.m.visible = t >= c[10] || t < c[2];
  mark2.m.position.y = t < c[11] ? 0.92 : lerp(0.92, 0.45, prog(t, alturaT - 0.35, alturaT + 0.2));
  ladder2.visible = t >= variasT - 0.2 && t < c[15]; SH(ladder2, t >= c[15] ? 0 : popIn(t, variasT - 0.2, c[15] + 1));
  SH(ruler, popIn(t, c[11] + 0.35, c[12] + 0.2));
  crates2.forEach((cc, i) => { const d = crateDrop(t, CR2_T[i]); const vis = t > CR2_T[i] - 0.02 && t < c[14] + 0.25; cc.visible = vis; cc.scale.setScalar(t > c[14] ? Math.max(0.001, 1 - lin(t, c[14], c[14] + 0.25)) : 1);
    cc.position.copy(CR2[i]).setY(ship2.fb + 0.02 + CR2[i].y + d.y); });
  T.a.set(8.75, 0.48, -0.5); T.b.set(10.15, ship2.fb + y2 + 0.03, -1.45); span(plank, T.a, T.b);
  // barco moderno y lejanos
  ship3.g.position.y = 0.03 * Math.sin(t * 0.9); far.forEach((s, i) => { s.g.position.x = [24, 37, 44][i] + ((t * 0.25 + i * 3) % 12) - 6; s.g.position.y = 0.03 * Math.sin(t + i); });
  const by2 = 0.035 * Math.sin(t * 2.1 + 1), br2 = 0.05 * Math.sin(t * 1.6);
  boat2.position.set(B2.x + 0.03 * Math.sin(t * 0.8) - 2.2 * (1 - prog(t, hoyT, una16T + 0.4)), by2, B2.z); boat2.visible = t > hoyT; boat2.rotation.set(0.03 * Math.sin(t * 1.7), 0, br2);
  // cofre: se abre y crece
  const big = t < c[2] ? 1 : 1 + 0.4 * back(lin(t, demasT - 0.2, demasT + 0.2));
  chest.scale.setScalar(big); chest.visible = t < hundianT;
  crateB.visible = bucket.visible = t >= c[12] - 1.6 && t < c[13] + 0.6; lid.rotation.x = -(t < c[2] ? 0.9 * win(t, hundidosT - 0.3, c[2] + 1, 0.2) : 1.0 * win(t, asegT - 0.2, c[4] + 1, 0.2));
  const coinsOn = (t > hundidosT - 0.2 && t < c[2]) || (t > asegT - 0.1 && t < c[4]);
  coins.forEach((m, i) => { const u = ((t * 1.3 + i / 10) % 1); m.visible = on && coinsOn; if (!m.visible) return; T.c.copy(CH); m.position.set(T.c.x + (i - 4.5) * 0.06 * u * big, T.c.y + 0.4 * big + 0.55 * Math.sin(PI * u), T.c.z + 0.1 + 0.15 * u); m.rotation.set(t * 7 + i, t * 5, 0); });
  // bolsa que le cae al dueño (frase 5)
  bag.visible = t > bagT - 0.5 && t < c[5] + 0.4;
  bag.position.set(5.75, 0.47 + 2.08 + 2.2 * (1 - lin(t, bagT - 0.5, bagT)) ** 2, 1.7); bag.rotation.z = 0.2 * Math.sin(t * 6);
  if (!on) return;

  // ---------- personajes del puerto ----------
  if (t < c[2]) {                                  // frases 1-2: el diputado pinta, los dueños lo pinchan
    boat1.updateMatrixWorld(true);
    const p = t < c[1] ? 0.32 + 0.68 * lin(t, 0, raya0T + 1.9) : 1;
    mark1.m.updateMatrixWorld(true); mark1.tip(t < c[1] ? p : 0.8 + 0.18 * (0.5 + 0.5 * Math.sin(t * 5)), T.a); mark1.m.localToWorld(T.a);
    const DX = B1.x - 0.25, DY = boat1.position.y + 0.15, DZ = B1.z + 0.05;
    T.b.set(DX + 0.32, DY + 1.0, DZ + 0.12); T.c.copy(T.a).sub(T.b).setLength(0.42).add(T.b);
    span(brushPole, T.c, T.a); brushHead.position.copy(T.a); brushHead.rotation.z = 0.4;
    P(dip, { x: DX, y: DY, z: DZ, face: 0.4, lean: 0.04 + br * 0.8, look: t < duenos0T ? V(T.a.x, T.a.y + 0.1, T.a.z + 1.2) : t < c[1] ? V(DX - 1.0, 1.4, 2.5) : V(T.a.x, T.a.y, T.a.z + 1.4),
      handR: T.c.clone(), wR: 1, handL: V(DX + 0.25, DY + 0.82 + 0.05 * Math.sin(t * 4), DZ + 0.3), wL: t > duenos0T + 0.1 ? 0.2 : 0.8, crouch: 0.08,
      ...moodAt(t, [[0, 'effort'], [duenos0T + 0.1, 'surprised'], [guerraT, 'worried'], [c[1] + 0.3, 'neutral']]) }, t, 0.3);
    dip.head.getWorldPosition(T.hd);
    // dueño 1: bastón contra el bote
    const A1 = V(-3.88, 0.47, -0.45);
    const jab = Math.max(...pokes.map(p2 => win(t, p2 - 0.35, p2 + 0.15, 0.15)));
    boat1.localToWorld(T.d.set(-0.7, 0.18, 0.1)); T.e.set(A1.x + 0.35 + 0.15 * jab, A1.y + 0.95, A1.z + 0.28); span(cane, T.e, T.d.lerp(T.e, 0.05 - 0.05 * jab));
    P(arm[0], { x: A1.x, y: A1.y, z: A1.z, face: 0.55, lean: 0.12 * jab, handR: T.e.clone(), wR: 1, handL: V(A1.x - 0.2, A1.y + 1.5 + 0.06 * Math.sin(t * 14), A1.z + 0.2), wL: t > duenos0T - 0.2 && t < c[1] + 0.4 ? 1 : 0.2,
      look: t < c[1] ? V(DX, 1.2, DZ + 1.5) : V(-2.2, 0.8, 1.0), ...moodAt(t, [[0, 'angry'], [c[1] + 0.5, 'angry']]) }, t, 1.1);
    arm[0].head.getWorldPosition(T.h1);
    // dueño 3: el del cofre, en el muelle del medio (frase 2)
    P(arm[2], { x: 5.75, y: 0.47, z: 1.55, face: t < hundidosT - 0.4 ? -0.3 : 0.45, look: t < hundidosT - 0.4 ? V(2.0, 0.8, 0.5) : V(5.9, 1.4, 5),
      handR: t > hundidosT - 0.4 ? V(CH.x - 0.18, CH.y + 0.55, CH.z + 0.1) : null, wR: t > hundidosT - 0.4 ? 1 : 0, handL: V(5.5, 0.47 + 0.85 + 0.05 * Math.sin(t * 6), 1.85), wL: 0.6,
      ...moodAt(t, [[0, 'angry'], [hundidosT - 0.3, 'sly'], [floteT, 'happy']]) }, t, 3.3);
    arm[2].head.getWorldPosition(T.h3);
  } else if (t < c[6]) {                           // frases 4-6
    hideLocal();
    if (t < hundianT - 0.4) {                      // dueño 3 con el cofre (frase 4)
      P(arm[2], { x: 5.75, z: 1.55, face: 0.45, look: t < asegT - 0.3 ? V(2.0, 2.0, -1.5) : V(5.9, 1.4, 5), y: 0.47 + hop(t, demasT, 0.08),
        handR: V(CH.x - 0.2, CH.y + 0.55 * big, CH.z + 0.1), wR: t > asegT - 0.4 ? 1 : 0, handL: V(5.5, 1.35 + 0.06 * Math.sin(t * 6), 1.85), wL: t < asegT ? 1 : 0.4,
        ...moodAt(t, [[0, 'neutral'], [cargadosT, 'happy'], [asegT - 0.2, 'sly'], [demasT, 'happy']]) }, t, 3.3);
      P(arm[0], { x: -4.4, y: 0.47, z: -0.8, face: 0.6, look: V(-1.0, 2.6, -2), handR: V(-4.0, 0.47 + 1.6 + 0.05 * Math.sin(t * 5), -0.6), wR: 1, ...moodAt(t, [[0, 'happy']]) }, t, 1.1);
    } else if (t < c[5] + 0.3) {                   // al dueño le cae la bolsa (frase 5)
      const got = t > bagT;
      P(arm[2], { x: 5.75, y: 0.47 + hop(t, bagT, 0.12), z: 1.55, face: 0.3, look: got ? V(5.9, 1.4, 5) : V(5.75, 2.6, 1.6), handR: V(5.93, 0.47 + 1.92, 1.72), wR: 1, handL: V(5.57, 0.47 + 1.92, 1.72), wL: 1,
        ...moodAt(t, [[0, 'surprised'], [bagT, 'happy']]) }, t, 3.3);
      if (got) bag.position.set(5.75, 0.47 + 2.08 + hop(t, bagT, 0.12), 1.7);
      arm[2].head.getWorldPosition(T.h3);
    }
    // el marinero y el policía (frase 6)
    if (t > c[5] - 0.6) {
      const pushed = prog(t, presosT - 0.7, presosT + 0.3);
      const SX = lerp(8.45, 7.2, pushed), SZ = lerp(-0.05, 0.75, pushed);
      P(sailor, { x: SX, y: 0.47, z: SZ, face: lerp(-0.2, -0.9, pushed), walk: win(t, presosT - 0.7, presosT + 0.3, 0.1), phase: pushed * 3,
        look: t < podridoT - 0.2 ? V(SX - 0.3, 1.5, 3) : t < presosT - 0.7 ? V(10.4, 1.2, -1.2) : V(SX - 0.5, 1.5, 3),
        handL: t < presosT - 0.7 ? V(SX + 0.18, 0.47 + 0.95, SZ + 0.25) : null, wL: 1, handR: t < presosT - 0.7 ? V(SX - 0.18, 0.47 + 0.97, SZ + 0.26) : null, wR: 1,
        tilt: t > negabanT && t < podridoT ? 0.15 * Math.sin(t * 9) : 0, ...moodAt(t, [[0, 'angry'], [podridoT, 'worried'], [presosT - 0.3, 'surprised']]) }, t, 4.4);
      sailor.head.getWorldPosition(T.hs);
      // el policía llega por la izquierda, se para al lado y, en "presos", lo agarra del brazo y lo lleva al carro
      const pX = t < negabanT ? lerp(6.0, 6.95, prog(t, c[5] - 0.3, negabanT)) : lerp(6.95, SX - 0.7, pushed);
      P(police, { x: pX, y: 0.47, z: SZ + 0.25, face: t < negabanT ? PI / 2 : 0.5, walk: t < negabanT + 0.05 ? win(t, c[5] - 0.3, negabanT + 0.05, 0.1) : win(t, presosT - 0.7, presosT + 0.3, 0.1), phase: pX * 1.2,
        look: V(SX, 1.4, SZ + 0.6), handR: t > presosT - 0.8 ? V(SX - 0.25, 0.47 + 1.0, SZ + 0.15) : t > negabanT ? V(pX + 0.25, 0.47 + 1.25 + 0.05 * Math.sin(t * 9), SZ + 0.45) : null, wR: 1,
        ...moodAt(t, [[0, 'angry']]) }, t, 5.1);
    }
  } else if (t >= c[10] && t < c[15]) {              // frases 11-15
    // dueño 2 pinta la raya arriba de todo (frase 11-12)
    if (t < c[12] + 0.2) {
      const AX = 12.15, AY = ship2.fb + y2 + ship2.g.position.y * 0, AZ = -1.55;
      mark2.m.updateMatrixWorld(true); mark2.tip(t < c[11] ? mp : 0.85 + 0.1 * Math.sin(t * 4), T.a); mark2.m.localToWorld(T.a);
      const painting = t < quisieraT + 0.2;
      T.b.set(AX + 0.25, ship2.fb + y2 + 1.05, AZ + 0.35); T.c.copy(T.a).sub(T.b).setLength(0.38).add(T.b);
      brushPole.visible = painting; brushHead.visible = painting;
      if (painting) { span(brushPole, T.c, T.a); brushHead.position.copy(T.a); }
      P(arm[1], { x: AX, y: ship2.fb + y2, z: AZ, face: -0.15, lean: painting ? 0.35 : 0.05, crouch: painting ? 0.15 : 0, look: painting ? (t < dondeT ? V(T.a.x, T.a.y, 2.0) : V(AX, 2.2, 3.5)) : V(12.9, 2.1, 0),
        handR: painting ? T.c.clone() : V(AX + 0.32, ship2.fb + y2 + 0.95, AZ + 0.2), wR: 1, handL: painting ? V(AX - 0.3, ship2.fb + y2 + 0.95, AZ + 0.3) : V(AX - 0.38, ship2.fb + y2 + 1.25 + 0.05 * Math.sin(t * 6), AZ + 0.2), wL: 1,
        ...moodAt(t, [[0, 'sly'], [dondeT, 'happy'], [c[11] + 0.3, 'surprised'], [alturaT, 'angry']]) }, t, 2.0);
      arm[1].head.getWorldPosition(T.h2);
    }
    // inspector
    if (t >= c[11] - 0.1 && t < c[12] + 0.2) {
      const IX = lerp(14.2, 13.0, prog(t, c[11], c[11] + 0.6));
      P(insp, { x: IX, y: ship2.fb + y2, z: -1.5, face: t < c[11] + 0.6 ? -PI / 2 : -0.35, walk: win(t, c[11] - 0.05, c[11] + 0.65, 0.1), phase: IX * 1.1,
        look: t < alturaT - 0.4 ? V(12.25, 0.9 + y2, -1.0) : V(IX - 0.3, 2.3, 3.5), lean: t > fijarT && t < alturaT ? 0.3 : 0,
        handR: t > c[11] + 0.4 ? V(12.3, ship2.fb + y2 + 0.3, -1.15) : null, wR: 1, handL: t > alturaT ? V(IX - 0.35, ship2.fb + y2 + 1.55, -1.2) : null, wL: back(lin(t, alturaT, alturaT + 0.3)),
        ...moodAt(t, [[0, 'neutral'], [alturaT, 'happy']]) }, t, 6.2);
      insp.head.getWorldPosition(T.hi);
    } else if (t >= c[13] - 0.1 && t < c[14] + 0.2) {   // el inspector frena la salida (frase 14)
      const stop = back(lin(t, cargadoT - 0.4, cargadoT - 0.1));
      const IY = ship2.fb + y2;
      P(insp, { x: 13.0, y: IY, z: -1.45, face: -0.3, look: t < cargadoT - 0.5 ? V(12.2, IY - 0.6, -0.6) : V(12.8, IY + 1.2, 3.5), lean: t < cargadoT - 0.5 ? 0.25 : 0,
        handR: V(13.0 + 0.2, IY + 1.15 + 0.45 * stop, -1.45 + 0.3), wR: stop, ...moodAt(t, [[0, 'worried'], [cargadoT - 0.3, 'angry']]) }, t, 6.2);
      insp.head.getWorldPosition(T.hi);
    }
    // el chico y el vaso (frase 13)
    if (t >= c[12] - 1.6 && t < c[13] + 0.6) {
      const drop = MARB_T.find(x => t > x - 0.3 && t < x + 0.1);
      P(kid, { x: 7.42, y: 0.47, z: 0.95, face: 0.3, look: t < hundeT - 0.1 ? V(BK.x, 1.2, BK.z + 0.6) : V(7.4, 1.5, 4), lean: 0.1,
        handR: V(BK.x - 0.04, 0.47 + 1.2 + (drop ? 0.04 : 0.1), BK.z + 0.02), wR: 1, handL: V(7.15, 0.47 + 0.9, 1.25), wL: 0.5,
        ...moodAt(t, [[0, 'happy'], [cargaT, 'neutral'], [hundeT, 'surprised']]) }, t, 7.7);
      kid.head.getWorldPosition(T.hk);
    }
  } else if (t >= c[15]) {                           // frases 16-17: el bote del diputado y los dueños en el muelle
    boat2.updateMatrixWorld(true); mark3.m.updateMatrixWorld(true);
    mark3.tip(0.78 + 0.2 * (0.5 + 0.5 * Math.sin(t * 3.2)), T.a); mark3.m.localToWorld(T.a);
    const DX = boat2.position.x - 0.3, DY = boat2.position.y + 0.15, DZ = B2.z + 0.05;
    T.b.set(DX + 0.32, DY + 1.0, DZ + 0.12); T.c.copy(T.a).sub(T.b).setLength(0.42).add(T.b);
    const onB = t > hoyT;
    brushPole.visible = brushHead.visible = t > una16T + 0.3; span(brushPole, T.c, T.a); brushHead.position.copy(T.a);
    if (onB) P(dip, { x: DX, y: DY, z: DZ, face: 0.7, lean: 0.04 + br2 * 0.8, look: t < duenos16T - 0.3 ? V(T.a.x, T.a.y, T.a.z + 1.2) : V(DX - 1.2, 1.5, 2.6), handR: T.c.clone(), wR: 1, handL: V(DX + 0.25, DY + 0.82, DZ + 0.3), wL: 0.8,
      ...moodAt(t, [[0, 'effort'], [duenos16T - 0.2, 'happy']]) }, t, 0.3);
    dip.head.getWorldPosition(T.hd);
    [[24.85, -0.5], [24.1, 0.1], [23.35, -0.6]].forEach(([x, z], i) => {
      P(arm[i], { x, y: 0.47, z, face: 0.6, look: V(DX, 1.2, DZ + 1.2), handR: i === 1 ? V(x + 0.25, 0.47 + 1.5 + 0.06 * Math.sin(t * 15), z + 0.2) : null, wR: 1,
        handL: i !== 1 ? V(x - 0.15, 0.47 + 0.95, z + 0.3) : null, wL: 1, ...moodAt(t, [[0, 'angry']]) }, t, 1.1 + i);
    });
    arm[1].head.getWorldPosition(T.h2);
  }
  // bolitas del vaso
  const sinkK = MARB_T.filter(x => t > x + 0.15).length;
  const gY = t < hundeT ? 0.24 - 0.1 + 0.07 - 0.012 * sinkK : lerp(0.24 - 0.1 + 0.07 - 0.072, 0.006, prog(t, hundeT, hundeT + 0.35));
  glass.position.set(0.02 * Math.sin(t * 2), gY - 0.0, 0.0); glass.rotation.z = 0.06 * Math.sin(t * 2.3) * (t < hundeT ? 1 : 0);
  marbles.forEach((m, i) => { const t0 = MARB_T[i]; m.visible = PORT(t) && t > t0 - 0.3 && t < c[13] + 0.8; if (!m.visible) return; const u = lin(t, t0 - 0.3, t0);
    bucket.localToWorld(T.a.set(0.02 * Math.sin(t * 2) + (i % 3 - 1) * 0.025, gY + 0.02 + (i > 2 ? 0.03 : 0), (i % 2 - 0.5) * 0.03)); m.position.set(T.a.x, lerp(BK.y + 0.48 + 0.75, T.a.y, u * u), T.a.z); });
}
function hideLocal() { brushPole.visible = brushHead.visible = false; cane.visible = false; }

function poseParl(t) {
  const f3 = t < c[3], f9 = t >= c[8];
  lawSheet.scale.y = Math.max(0.001, 1 - prog(t, frenanT - 0.1, frenanT + 0.25) * (t >= c[7] ? 1 : 0)); lawSheet.visible = lawSheet.scale.y > 0.02;
  lawRoll.visible = t >= frenanT && !f3;
  // diputado
  const DX0 = 59.05;
  let pd;
  if (f3) pd = { x: DX0, z: 0.7, face: 0.35, look: t < rienT ? V(60, 2.2, -2) : V(58.8, 1.9, -1.8), handR: V(DX0 + 0.25, 1.15, 0.95), wR: 1, handL: V(DX0 - 0.05, 1.15, 0.95), wL: 1,
    tilt: 0.1 * Math.sin(t * 3), ...moodAt(t, [[0, 'neutral'], [rienT, 'worried']]) };
  else if (!f9) pd = { x: DX0, z: 0.7, face: 0.25, look: t < frenanT ? V(59.6, 1.7, 3.5) : V(60.6, 1.1, 1.6), handR: talk(t, DX0, 0.7, 1), wR: 0.9, handL: V(DX0 - 0.35, 1.15, 0.95), wL: t < muchosT ? 1 : 0,
    ...moodAt(t, [[0, 'neutral'], [muchosT, 'worried'], [frenanT, 'surprised']]) };
  else {
    const step = prog(t, c[8] + 0.05, caeT);
    const dx = lerp(DX0, 59.55, step);
    const shake = t > sacudeT - 0.15 ? 0.09 * Math.sin(t * 22) : 0;
    pd = { x: dx, z: lerp(0.7, 0.85, step), face: lerp(0.25, 0.45, prog(t, gritaT - 0.3, gritaT)), walk: win(t, c[8] + 0.05, caeT, 0.1), phase: step * 2,
      y: hop(t, villanosT - 0.05, 0.14), look: t < gritaT ? V(59.9, 1.6, 3.5) : V(62.6, 2.0, 2.6),
      handR: t > sacudeT - 0.3 ? V(dx + 0.35, 1.75 + shake, 0.75) : talk(t, dx, 0.85, 1), wR: 1, handL: V(dx - 0.3, 0.85, 1.0), wL: t > gritaT ? 0.6 : 0,
      ...moodAt(t, [[0, 'neutral'], [anuncianT + 0.3, 'worried'], [gritaT - 0.1, 'angry']]) };
  }
  P(dip, pd, t, 0.3); dip.head.getWorldPosition(T.hd);
  deputyPaper.visible = f3; if (f3) { deputyPaper.position.set(DX0 + 0.1, 1.22, 1.0); deputyPaper.rotation.set(0, 0.35, 0); }
  // diputados dueños de barcos
  let mi = 0;
  ROWS.forEach((r, ri) => r.xs.forEach((x, i) => {
    const m = mps[mi++], kk = 3 + mi * 0.9;
    const laugh = f3 ? win(t, rienT - 0.3, c[3] + 1, 0.15) : 0;
    const vote = !f3 && !f9 ? back(lin(t, muchosT - 0.05 + mi * 0.06, muchosT + 0.25 + mi * 0.06)) : 0;
    const canMP = f3 && ri === 0 && i === 1;
    const handR = canMP && t > raya2T - 0.5 ? V(x + 0.22, r.y0 + 1.85 + 0.05 * Math.sin(t * 9), r.z + 0.25) : vote > 0.01 ? V(x + 0.22, r.y0 + 1.9, r.z + 0.1) : V(x + 0.22, r.y0 + 0.95 + 0.05 * laugh * Math.abs(Math.sin(t * 14 + mi)), r.z + 0.35);
    P(m, { x, y: r.y0 + 0.03 * laugh * Math.abs(Math.sin(t * 13 + mi)), z: r.z, face: (60 - x) * 0.18, crouch: 0.3, lean: -0.08 * laugh,
      look: f9 && t > gritaT ? V(59.5, 1.6, 0.9) : f3 ? V(x * 0.5 + 29.5, 1.9, 3.5) : V(59.3, 1.5, 0.9),
      handR, wR: canMP && t > raya2T - 0.5 ? 1 : vote > 0.01 ? vote : 0.6, handL: V(x - 0.22, r.y0 + 0.95, r.z + 0.35), wL: 0.5,
      ...(f3 ? moodAt(t, [[0, 'neutral'], [rienT - 0.2, 'happy']]) : f9 ? moodAt(t, [[0, 'sly'], [villanosT, 'surprised']]) : moodAt(t, [[0, 'neutral'], [muchosT, 'sly'], [frenanT, 'happy']])) }, t, kk);
    if (canMP) { m.hand(1, T.a); paintCan.position.set(T.a.x, T.a.y + 0.06, T.a.z); paintCan.visible = t > raya2T - 0.5; paintCan.rotation.z = 0.3 * Math.sin(t * 8); }
    if (mi === 2) m.head.getWorldPosition(T.hm);
    if (f3 && mi <= 4) { const g = haha[mi - 1]; m.head.getWorldPosition(T.b); const u = ((t - rienT) * 1.1 + mi * 0.3) % 1; k.glyphAt(g, T.b, (i % 2 ? 0.4 : -0.4), 0.15 + 0.3 * u, t > rienT - 0.1 && t < c[3] - 0.1 ? Math.sin(PI * u) : 0, 0.2 * (i % 2 ? 1 : -1)); }
  }));
  if (!f3) haha.forEach(g => { g.visible = false; });
  if (!(f3)) paintCan.visible = false;
  // presidente de la cámara
  P(speaker, { x: 61.95, y: 0.7 + hop(t, punoT, 0.1), z: 0.0, face: -0.85, look: f9 && t > sacudeT - 0.3 ? V(59.5, 1.6, 1.2) : V(60.5, 1.5, 2.5), lean: f9 ? -0.12 * prog(t, punoT - 0.2, punoT + 0.2) : 0,
    handR: null, wR: 0, handL: null, wL: 0,
    ...(f9 ? moodAt(t, [[0, 'neutral'], [punoT - 0.1, 'surprised']]) : f3 ? moodAt(t, [[0, 'neutral'], [salvaT, 'happy']]) : moodAt(t, [[0, 'neutral']])) }, t, 9.5);
  speaker.head.getWorldPosition(T.hp);
  // papeles que vuelan
  papers.forEach(m => { const u = t - (punoT - 0.1), d = m.userData; m.visible = f9 && u > 0 && u < 1.6; if (!m.visible) return;
    m.position.set(60.5 + Math.sin(d.a) * d.sp * u, 1.0 + 1.6 * u - 0.9 * u * u, 0.45 + Math.cos(d.a) * 0.6 * u); m.rotation.set(u * d.rs, u * d.rs * 0.6, u * 2); });
  k.glyphAt(G.bangS, T.hp, -0.42, 0.25, f9 ? popIn(t, punoT, c[9]) : 0, 0.12 * Math.sin(t * 8));
  k.glyphAt(G.bangD, T.hd, 0.45, 0.25, f9 ? popIn(t, gritaT, sacudeT) : popIn(t, frenanT, c[8]), 0.12 * Math.sin(t * 8));
  k.glyphAt(G.xLaw, T.a.set(60.5, 1.0, 0.6), 0, 0, !f3 && !f9 ? popIn(t, frenanT + 0.15, c[8] + 0.6) : 0, 0.15);
  const sw = (f3 && t > rienT) || (!f3 && !f9 && t > frenanT); sweat.visible = sw; if (sw) { const u = (t * 1.4) % 1; sweat.position.set(T.hd.x - 0.3, T.hd.y + 0.15 - 0.35 * u, T.hd.z + 0.2); }
}

function poseCity(t) {
  const f7 = t < c[7];
  flame.scale.set(1 + 0.15 * Math.sin(t * 23), 1 + 0.25 * Math.sin(t * 17), 1); glowC.material.opacity = 0.07 + 0.02 * Math.sin(t * 19);
  pages.scale.y = 1 + 6 * prog(t, escribeT, libroT + 0.6);
  shopBooks.forEach((b, i) => SH(b, popIn(t, denunciaT - 0.6 + i * 0.08, END + 2)));
  if (f7) {
    placards.forEach(p => { p.visible = false; }); stamp.visible = false; confetti.forEach(m => { m.visible = false; }); stampMark.visible = false;
    const write = t > escribeT - 0.4;
    const DXs = 99.45, DZs = -0.62;
    const hx = DXs + 0.25 + (write ? 0.06 * Math.sin(t * 11) : 0);
    P(dip, { x: DXs, z: DZs, face: 0.15, crouch: 0.12, lean: write ? 0.22 : 0.05, look: write ? V(99.7, 0.95, 0.1) : V(DXs - 0.5, 1.5, 3),
      handR: write ? V(hx, 1.0, 0.0) : V(98.4, 0.95, -0.1), wR: 1, handL: V(DXs - 0.25, 0.98, -0.05), wL: 0.8,
      ...moodAt(t, [[0, 'neutral'], [escribeT, 'effort'], [libroT + 0.3, 'angry'], [denunciaT, 'happy']]) }, t, 0.3);
    dip.hand(1, T.a); quill.position.set(T.a.x + 0.03, T.a.y + 0.1, T.a.z); quill.rotation.z = -0.4; quill.visible = true;
    dip.head.getWorldPosition(T.hd);
    readers.forEach((r, i) => { const rx = [103.15, 104.25][i];
      P(r, { x: rx, z: 0.6, face: i ? -0.35 : 0.35, look: t < denunciaT + 0.3 ? V(rx + (i ? -0.1 : 0.1), 0.95, 1.0) : V(rx, 1.5, 4), handR: V(rx + 0.12, 0.95, 0.85), wR: 1, handL: V(rx - 0.12, 0.95, 0.85), wL: 1,
        ...moodAt(t, [[0, 'surprised'], [denunciaT + 0.4, 'angry']]) }, t, 11 + i);
      handBooks[i].visible = true; handBooks[i].position.set(rx, 0.98, 0.95); handBooks[i].rotation.set(-1.0, i ? -0.35 : 0.35, 0); });
  } else {
    quill.visible = false; handBooks.forEach(b => { b.visible = false; });
    const pos = [[109.15, 0.3], [110.75, 0.35], [109.55, -0.55], [110.4, -0.6]];
    crowd.forEach((p, i) => { const [x, z] = pos[i];
      const up = 0.5 + 0.5 * Math.sin(t * 9 + i * 1.7);
      P(p, { x, z, y: hop(t, genteT + i * 0.12, 0.12) + hop(t, obligT + 0.25 + i * 0.07, 0.16), face: (110 - x) * 0.35, look: t < ladoT ? V(109.95, 1.5, 1.5) : V(111.7, 1.8, -1.2),
        handR: V(x + 0.12, 1.75 + 0.06 * up, z + 0.2), wR: 1, handL: i % 2 ? V(x - 0.3, 1.55 + 0.1 * up, z + 0.2) : null, wL: 1, ...moodAt(t, [[0, 'happy']]) }, t, 12 + i);
      p.hand(1, T.a); placards[i].position.set(T.a.x, T.a.y + 0.45, T.a.z + 0.02); placards[i].rotation.z = 0.12 * Math.sin(t * 4 + i); placards[i].visible = true; });
    const DXc = 109.95;
    P(dip, { x: DXc, z: 1.0, face: 0.0, y: hop(t, obligT + 0.25, 0.16), look: t < ladoT ? V(DXc, 1.5, 4) : V(111.7, 1.7, -1.2), handR: V(DXc + 0.3, 1.8, 1.1), wR: back(lin(t, c[9], c[9] + 0.3)), handL: V(DXc - 0.3, 1.8, 1.1), wL: back(lin(t, obligT + 0.2, obligT + 0.4)),
      ...moodAt(t, [[0, 'happy']]) }, t, 0.3);
    dip.head.getWorldPosition(T.hd);
    // sello OBLIGATORIA
    const hit = obligT - 0.15;
    const sz = t < hit ? lerp(0.4, -1.45, lin(t, hit - 0.35, hit) ** 2) : lerp(-1.45, 0.6, prog(t, hit + 0.08, hit + 0.4));
    stamp.visible = t > hit - 0.9 && t < hit + 0.38; stamp.position.set(111.7, 1.62 + (t < hit - 0.35 ? 1.6 * (1 - lin(t, hit - 0.9, hit - 0.35)) : 0), sz); stamp.rotation.z = 0.12;
    SH(stampMark, t > hit ? 1 + 0.15 * Math.exp(-8 * (t - hit)) : 0); stampMark.userData.s0 = 1;
    confetti.forEach((m, i) => { const u = ((t - hit) * 0.8 + i / 8) % 1; T.b.set(108.8 + i * 0.4, 2.6 - 1.6 * u, -0.2 + 0.25 * (i % 3)); k.glyphAt(m, T.b, 0, 0, t > hit ? 0.9 * Math.sin(PI * u) : 0, t * 3 + i); });
  }
}

// ---------- cámara ----------
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const shots = [
  // frase 1-2: puerto, el diputado pinta
  S(-1.6, [-3.35, 1.85, 10.2], [-3.1, 0.85, -0.6]),
  S(1.9, [-3.05, 1.35, 6.4], [-2.95, 0.85, -0.8], { glide: true }),
  S(duenos0T - 0.15, [-3.4, 1.75, 6.3], [-3.3, 1.15, -0.5]),
  S(guerraT - 0.35, [-2.95, 1.3, 6.4], [-2.85, 0.75, -0.7]),
  S(barcos1T - 0.6, [-0.4, 2.3, 10.8], [0.0, 1.0, -1.5], { glide: true }),
  S(hundidosT - 0.2, [6.2, 1.65, 6.1], [6.2, 1.1, 1.4], { glide: true }),
  // frase 3: parlamento
  S(c[2], [60.2, 2.6, 10.2], [60.2, 1.5, -1.2], { cut: true }),
  S(rienT + 0.5, [58.75, 2.15, 4.3], [58.75, 1.75, -1.8], { glide: true }),
  S(salvaT - 0.1, [61.3, 2.15, 4.7], [61.3, 1.75, -1.8], { glide: true }),
  // frases 4-6: puerto
  S(c[3], [0.4, 2.5, 10.8], [0.6, 1.3, -2], { cut: true }),
  S(viejosT - 0.1, [-0.6, 0.95, 4.3], [-0.6, 0.65, -1.2]),
  S(cargadosT - 0.1, [-0.4, 2.7, 7.4], [-0.6, 1.8, -2]),
  S(asegT - 0.4, [6.05, 1.75, 6.4], [6.05, 1.1, 1.4], { glide: true }),
  S(demasT - 0.25, [6.05, 1.6, 5.5], [6.05, 1.05, 1.5]),
  S(hundianT, [1.0, 2.3, 11.2], [1.0, 0.9, -2], { glide: true }),
  S(hundianT + 0.5, [1.2, 2.1, 10.0], [1.2, 0.8, -2]),
  S(cobrabaT + 0.35, [5.85, 1.85, 5.8], [5.8, 1.6, 1.5], { glide: true }),
  S(marinT - 0.15, [7.95, 1.45, 4.6], [7.95, 1.1, -0.2]),
  S(podridoT - 0.3, [9.1, 1.3, 4.6], [9.3, 0.9, -0.9]),
  S(presosT - 0.35, [6.9, 1.6, 6.3], [6.9, 1.1, 0.4], { glide: true }),
  // frase 7: ciudad, el libro
  S(c[6], [99.4, 1.55, 4.3], [99.4, 1.15, -0.5], { cut: true }),
  S(carbonT - 0.1, [97.95, 1.1, 3.3], [97.85, 0.7, -0.6]),
  S(libroT - 0.15, [99.55, 1.45, 2.7], [99.6, 1.15, -0.4]),
  S(denunciaT - 0.25, [99.45, 1.6, 3.4], [99.45, 1.25, -0.5]),
  S(c[7] - 0.05, [103.7, 1.65, 5.9], [103.7, 1.25, -0.8], { glide: true }),
  // frases 8-9: parlamento
  S(c[7], [60.1, 2.5, 9.6], [60.1, 1.5, -1.2], { cut: true }),
  S(muchosT - 0.1, [59.2, 2.3, 5.2], [59.2, 1.85, -1.8], { glide: true }),
  S(frenanT - 0.25, [60.35, 1.75, 4.6], [60.4, 1.25, 0.0]),
  S(c[8], [59.6, 1.55, 5.0], [59.8, 1.2, -0.2]),
  S(gritaT - 0.15, [59.75, 1.95, 4.4], [59.8, 1.85, 0.6]),
  S(sacudeT - 0.25, [60.6, 1.9, 9.6], [60.6, 1.4, -0.2]),
  S(presiT + 0.2, [61.75, 2.05, 3.5], [61.95, 1.9, 0.0], { glide: true }),
  // frase 10: calle
  S(c[9], [110.0, 1.8, 7.4], [110.0, 1.35, -0.6], { cut: true }),
  S(ladoT - 0.05, [110.9, 1.9, 5.2], [111.1, 1.6, -1.3], { glide: true }),
  S(obligT - 0.3, [111.65, 1.75, 3.1], [111.7, 1.65, -1.5]),
  // frases 11-15: puerto, barco 2
  S(c[10], [12.3, 1.9, 5.4], [12.3, 1.45, -1.4], { cut: true }),
  S(pintarT - 0.2, [12.1, 1.75, 4.6], [12.1, 1.35, -1.2]),
  S(c[11] + 0.05, [12.7, 1.85, 6.6], [12.7, 1.3, -1.4]),
  S(alturaT - 0.3, [12.6, 1.6, 5.4], [12.6, 1.15, -1.2]),
  S(vasoT + 0.25, [7.55, 1.8, 5.7], [7.5, 1.1, 1.4], { glide: true }),
  S(cargaT - 0.35, [7.6, 2.0, 4.1], [7.6, 1.4, 1.2]),
  S(hundeT - 0.15, [7.62, 2.05, 4.5], [7.62, 1.4, 1.3]),
  S(hundeT + 0.35, [7.5, 2.15, 5.3], [7.5, 1.45, 1.3]),
  S(c[13] + 0.95, [12.4, 1.5, 6.2], [12.3, 0.65, -1.3], { glide: true }),
  S(cargadoT - 0.2, [12.9, 1.95, 4.4], [12.9, 1.35, -1.3]),
  S(variasT - 0.1, [12.3, 0.75, 2.7], [12.3, 0.5, -1.2], { glide: true }),
  S(dulceT - 0.2, [12.5, 0.8, 2.2], [12.5, 0.58, -1.2]),
  S(hundidoT - 0.3, [12.3, 1.0, 3.7], [12.3, 0.55, -1.2]),
  // frase 16-17: barco moderno y el diputado
  S(c[15], [29.6, 2.7, 11.8], [30.2, 1.6, -3.6], { cut: true }),
  S(oblig15T - 0.3, [28.5, 1.5, 4.6], [28.4, 1.05, -2.4], { glide: true }),
  S(hoyT + 0.4, [33, 4.6, 18.5], [33, 1.6, -6], { glide: true }),
  S(una16T + 0.9, [27.3, 1.5, 5.4], [27.6, 0.95, -1.6], { glide: true }),
  S(duenos16T - 0.3, [24.15, 1.75, 5.8], [24.15, 1.2, -0.3]),
];
k.shots(shots);

// ---------- carteles (3 grandes, ninguno antes de 2,5 s) ----------
const multi = (o, size = 92) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: 'UNA RAYA', big: true, off: [540, 250], from: 2.6, to: c[1] - 0.15 }), 104);
multi(tag({ text: '¡VILLANOS!', big: true, off: [540, 330], from: villanosT - 0.05, to: sacudeT - 0.1 }), 104);
multi(tag({ text: 'LEY DE 1876', big: true, off: [540, 330], from: mil15T - 0.3, to: oblig15T - 0.35 }), 96);
tag({ text: 'Dueños de barcos', at: () => T.hm, off: [0, -230], from: duenos7T - 0.1, to: frenanT - 0.3 });
tag({ text: 'Agua dulce', at: () => ladder2.getWorldPosition(T.e).add(T.d.set(0.05, 0.14, 0)), off: [-200, -260], from: dulceT - 0.1, to: c[15] - 0.1 });

// ---------- sonidos ----------
sfx(0.0, 'splash', 0.25); sfx(duenos0T + 0.15, 'thud', 0.45); sfx(guerraT - 0.05, 'thud', 0.55);
sfx(hundidosT - 0.1, 'clang', 0.4);
sfx(rienT, 'pop', 0.4);
sfx(CR1_T[0] + 0.45, 'thud', 0.6); sfx(CR1_T[1] + 0.45, 'thud', 0.6); sfx(CR1_T[2] + 0.45, 'thud', 0.6); sfx(demasT, 'pop', 0.5);
sfx(hundianT, 'splash', 0.8); sfx(bagT, 'clang', 0.5);
sfx(podridoT, 'clang', 0.3); sfx(presosT, 'thud', 0.6);
sfx(escribeT, 'tap', 0.4); sfx(libroT, 'tap', 0.4);
sfx(muchosT, 'pop', 0.4); sfx(frenanT + 0.15, 'thud', 0.6);
sfx(c[8], 'riser_to', 0.8); sfx(villanosT, 'boom', 0.55); sfx(punoT, 'thud', 0.5);
sfx(obligT - 0.15, 'thud', 0.8);
sfx(pintarT, 'tap', 0.35); sfx(alturaT, 'pop', 0.5);
sfx(MARB_T[0], 'tap', 0.3); sfx(MARB_T[2], 'tap', 0.3); sfx(MARB_T[4], 'tap', 0.3); sfx(hundeT + 0.05, 'splash', 0.6);
sfx(CR2_T[0] + 0.45, 'thud', 0.5); sfx(CR2_T[3] + 0.45, 'thud', 0.5); sfx(cargadoT - 0.25, 'clang', 0.4);
sfx(dulceT, 'splash', 0.35);
sfx(mil15T - 0.3, 'boom', 0.45);
sfx(una16T, 'splash', 0.3);

k.follow(t => PORT(t) ? (t < c[2] || t >= c[15] ? T.hd : t < c[5] ? T.h3 : t < c[6] ? T.hs : t < c[12] ? T.h2 : t < c[13] ? T.hk : T.hi) : T.hd);
k.run(t => {
  ALL.forEach(x => { x.root.visible = false; });
  brushPole.visible = brushHead.visible = t < c[2] || (t >= c[10] && t < c[12]) || t >= c[15];
  cane.visible = t < c[2];
  if (PORT(t)) posePort(t); else { waterTex.offset.set(t * 0.02, -t * 0.03); }
  if (PARL(t)) poseParl(t); else { papers.forEach(m => { m.visible = false; }); haha.forEach(g => { g.visible = false; }); paintCan.visible = false; deputyPaper.visible = false; G.bangS.visible = G.bangD.visible = G.xLaw.visible = false; }
  if (CITY(t)) poseCity(t); else { quill.visible = false; handBooks.forEach(b => { b.visible = false; }); placards.forEach(p => { p.visible = false; }); stamp.visible = false; confetti.forEach(m => { m.visible = false; }); }
  if (!PARL(t)) sweat.visible = false;
  // signos del puerto
  const port = PORT(t);
  k.glyphAt(G.bangA, T.hs, -0.42, 0.2, port && t >= c[5] ? popIn(t, negabanT, podridoT) : 0, 0.12 * Math.sin(t * 8));
  k.glyphAt(G.wink, T.h2, 0.4, 0.15, port && t >= c[10] && t < c[11] ? popIn(t, dondeT, c[11]) : 0, t * 3);
  k.glyphAt(G.ok, T.hi, 0.42, 0.2, port && t >= c[11] && t < c[12] ? popIn(t, alturaT + 0.1, c[12]) : 0, 0.1 * Math.sin(t * 5));
  k.glyphAt(G.bangI, T.hi, 0.42, 0.2, port && t >= c[13] && t < c[14] ? popIn(t, cargadoT - 0.3, c[14]) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(G.bangK, T.hk, 0.38, 0.18, port && t >= c[12] && t < c[13] + 0.5 ? popIn(t, hundeT, c[13] + 0.5) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(G.ok2, T.h3, 0.4, 0.15, port && t >= c[3] && t < c[4] ? popIn(t, demasT, c[4]) : 0, 0.1 * Math.sin(t * 5));
});
