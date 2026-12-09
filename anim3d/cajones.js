// Episodio (misterios, lote 5): los obreros de los cajones de aire comprimido que se doblaban de dolor al subir.
// Decorados lado a lado en x:
//   0  RÍO en corte: el cajón de hierro en el fondo (con la pata de piedra que crece encima), el tubo con la escalera,
//      el muelle (bomba de aire, banco de los enfermos, capataz) y el GALPÓN del muelle (x 10-14: cascos, turnos, cuaderno)
//   80 TÚNEL: el obrador junto a otro río, la boca del túnel, el pizarrón y la cámara de hierro del ingeniero
//   120 VENA: el vaso con la sangre, el gas disuelto que se hace burbujas, la rodilla
//
// LISTA DE TOMAS (una cada ~1,5-2,5 s; [E] = lo que suma cada eslabón)
//  0,0  la cámara SUBE junto al obrero (azul) que trepa la escalera del tubo: ya en movimiento en el cuadro 0
//  2,2  sale al muelle (zoom de un tirón)   3,1  se dobla agarrándose la rodilla (primer plano)
//  4,15 viaje por el banco: otros obreros doblados con mantas -> 5,6 el lugar vacío y el farol que se apaga
//  6,3  el capataz (gris) se ríe y señala el tubo   7,6 primer plano "¡Es pereza!" (JA, !)   8,8 señala al obrero
//  9,4  CORTE EN GRANDE: el río cortado al medio, el cajón abajo, la pata de piedra encima    [E] la caja
// 11,7  adentro del cajón: dos obreros cavan con faroles   13,2 el borde clavado en el barro
// 14,6  la bomba del muelle   15,5 flechas de aire bajan por el caño   16,6 el agua frenada en el borde   [E] aire a presión
// 17,3  la regla: el cajón baja y la pata crece      20,0 llegan más obreros doblados                    [E] más hondo
// 21,8  el obrero camina doblado; otros lo imitan; "los dobleces"
// 25,4  GALPÓN: la pared con 15 cascos y una vela    26,8 la vela de cerca
// 28,3  el río de arriba a abajo: abajo cava sonriendo... 30,9 viaje arriba: el mismo obrero, doblado   "SOLO AL SUBIR"
// 33,0  el capataz da vuelta el cartel 8 H -> 4 H    35,0 entra el médico (galera, maletín)               [E] turnos y médico
// 35,8  el cuaderno viejo se abre: el dibujo del que vuelve a bajar y se endereza   37,5 de cerca     [E] LA pista
// 38,6  bajan al obrero por el tubo; la cámara baja con él; abajo se endereza (✓)
// 41,45 CORTE TÚNEL: salen obreros doblados de la boca   43,6 el pizarrón: 4 cascos, uno tachado        [E] 1 de cada 4
// 45,6  el ingeniero (verde) martilla: aparece la cámara de hierro   48,6 meten al enfermo   49,7 se endereza [E] la cámara
// 50,38 CORTE VENA: el aire disuelto en la sangre, tranquilo   53,8 el manómetro cae: burbujas   55,0 viaje a la rodilla
// 56,25 CORTE MUELLE: un chico con una botella de gaseosa cerrada   58,8 la destapa   60,0 la espuma (analogía)
// 61,2  CORTE TÚNEL: la puerta con "1890"    63,9 la cámara con el obrero sano      "NUEVA YORK, 1890"
// 65,8  CORTE MUELLE: el capataz mira la espuma y baja la cabeza   66,7 el obrero sube DERECHO por el tubo (loop)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills, lamp } from '/lib/decor.js';

const k = await setup('cajones', { sky: [[0, '#34477e'], [0.55, '#8ea6cf'], [1, '#f1d6aa']], light: { ambient: 1.6, sun: 1.9 } });
const { scene, c, at, END, sfx, tag } = k;
const TX = 80, VX = 120;
const WY = 4.6, DY = 4.95;                 // superficie del agua y piso del muelle
const SHX = 1.625;                         // eje del tubo con la escalera
const v3 = () => new THREE.Vector3();
const P = { a: v3(), b: v3(), c: v3(), ho: v3(), hc: v3(), hd: v3(), hk: v3(), he: v3(), ht: v3(), hw: v3() };
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };
const put = (parent, m, x, y, z) => { m.position.set(x, y, z); parent.add(m); return m; };

// ---------------- tiempos ----------------
const T = {
  subir: at('subir'), doblaban: at('doblaban'),
  algunos: at('algunos', c[1]), morian: at('morian', c[1]),
  burla: at('burla', c[2]), pereza: at('pereza', c[2]), manana: at('manana', c[2]), igual: at('igual', c[2]),
  patas: at('patas', c[3]), puente: at('puente', c[3]), caja: at('caja', c[3]), clavada: at('clavada', c[3]),
  aire4: at('aire', c[4]), presion4: at('presion', c[4]), agua4: at('agua', c[4]),
  hondo: at('hondo', c[5]), hombres: at('hombres', c[5]), salir: at('salir', c[5]),
  caminaban: at('caminaban', c[6]), apodo: at('apodo', c[6]), dobleces: at('dobleces', c[6]),
  solo: at('solo', c[7]), quince: at('quince', c[7]),
  nadie: at('nadie', c[8]), abajo: at('abajo', c[8]), mal: at('mal', c[8]), subir8: at('subir', c[8]),
  acortan: at('acortan', c[9]), turnos: at('turnos', c[9]), llaman: at('llaman', c[9]), medico: at('medico', c[9]),
  pista: at('pista', c[10]), anotada: at('anotada', c[10]), enfermo: at('enfermo', c[10]), volvian: at('volvian', c[10]), iba: at('iba', c[10]),
  otro: at('otro', c[11]), cuatro: at('cuatro', c[11]), muriendo: at('muriendo', c[11]),
  ingeniero: at('ingeniero', c[12]), camara12: at('camara', c[12]), meter12: at('meter', c[12]), presion12: at('presion', c[12]),
  disuelve: at('disuelve', c[13]), rapido: at('rapido', c[13]), burbujas13: at('burbujas', c[13]), cuerpo: at('cuerpo', c[13]),
  cerrada: at('cerrada', c[14]), destapa: at('destapa', c[14]), explotan: at('explotan', c[14]),
  tunel: at('tunel', c[15]), primera: at('primera', c[15]),
  pereza16: at('pereza', c[16]), eran: at('eran', c[16]), burbujas16: at('burbujas', c[16]),
};
const RIVER_ON = t => t < c[11] || (t >= c[14] && t < c[15]) || t >= c[16];
const TUNNEL_ON = t => (t >= c[11] && t < c[13]) || (t >= c[15] && t < c[16]);
const sink = t => 0.7 * prog(t, T.hondo - 0.3, T.hombres + 0.2);

// ---------------- piezas comunes ----------------
function canvasTex(w, h, paint, repeat = false) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) { return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); }
const UPV = new THREE.Vector3(0, 1, 0), DV = new THREE.Vector3();
/** Ubica un cilindro de alto 1 entre dos puntos. */
function between(m, a, b) { DV.subVectors(b, a); const L = DV.length(); m.position.copy(a).addScaledVector(DV, 0.5); m.quaternion.setFromUnitVectors(UPV, DV.normalize()); m.scale.set(1, Math.max(L, 0.001), 1); }
/** Manómetro: esfera con zona roja + aguja (0 = abajo a la izquierda, 1 = abajo a la derecha). */
function makeGauge(parent, r) {
  const g = new THREE.Group(); parent.add(g);
  const face = picture(g, r * 2, r * 2, 0, 0, 0, (q, W, H) => {
    q.fillStyle = '#1e1428'; q.beginPath(); q.arc(W / 2, H / 2, W / 2, 0, 7); q.fill();
    q.fillStyle = '#fffaf0'; q.beginPath(); q.arc(W / 2, H / 2, W / 2 - 12, 0, 7); q.fill();
    q.strokeStyle = '#e0302a'; q.lineWidth = 22; q.beginPath(); q.arc(W / 2, H / 2, W / 2 - 34, -0.25, 0.75); q.stroke();
    q.strokeStyle = '#1e1428'; q.lineWidth = 7;
    for (let i = 0; i <= 10; i++) { const a = 0.75 * PI + i / 10 * 1.5 * PI; q.beginPath(); q.moveTo(W / 2 + Math.cos(a) * (W / 2 - 22), H / 2 + Math.sin(a) * (W / 2 - 22)); q.lineTo(W / 2 + Math.cos(a) * (W / 2 - 48), H / 2 + Math.sin(a) * (W / 2 - 48)); q.stroke(); }
  }, 256);
  face.material.transparent = true;
  const needle = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.12, r * 0.85), basic(0xe0302a)); needle.geometry.translate(0, r * 0.36, 0); needle.position.z = 0.004; g.add(needle);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(r * 0.12, 14), INK); hub.position.z = 0.006; g.add(hub);
  return { g, set: v => { needle.rotation.z = PI * 0.75 - clamp01(v) * PI * 1.5; } };
}
function makeHelmet(color) {
  const g = new THREE.Group();
  g.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 10, 0, PI * 2, 0, PI / 2), flat(color)), 0.012));
  g.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.025, 22), flat(color)), 0.01));
  return g;
}
/** Pala: mango + hoja (se ubica con setShovel). */
function makeShovel() {
  const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 8), flat(0x9a6638)), 0.008); scene.add(h);
  const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, 0.03), flat(0x9aa0a8)), 0.01); scene.add(b);
  return { h, b, set(top, blade) { between(h, top, blade); b.position.copy(blade); b.quaternion.copy(h.quaternion); }, show(v) { h.visible = b.visible = v; } };
}
/** Partículas que suben (humo, espuma, burbujas). */
function makeRise(n, color, r, opacity = 0.8) {
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  return {
    hide() { list.forEach(m => { m.visible = false; }); },
    run(t, t0, t1, origin, { life = 1.6, rise = 1.2, drift = 0, grow = 1.5, spread = 0.25 } = {}) {
      list.forEach((m, i) => {
        const u = (((t - t0) / life + i / n) % 1 + 1) % 1, tb = t - u * life;
        if (tb < t0 || tb > t1 || t < t0) { m.visible = false; return; }
        m.visible = true; origin(tb, P.c);
        const s = Math.sin(i * 12.9898) * 0.5;
        m.position.set(P.c.x + drift * u + s * spread * u, P.c.y + rise * u, P.c.z + 0.04 * (i % 3));
        m.scale.setScalar(0.6 + grow * u); m.material.opacity = opacity * Math.sin(PI * Math.min(u * 1.25, 1));
      });
    },
  };
}
const WOOD = 0x9a6638, WOOD_D = 0x6b4a2a, IRON = 0x5a4a48, IRON2 = 0x6e5a52, STONE = 0xb4ada0, MUD = 0x6b4a32;
const BLUE = [0x2f6fb8, 0x3a7fc4, 0x27609e, 0x3570b0, 0x2c68a8];

// =====================================================================================
// RÍO EN CORTE (x = 0)
// =====================================================================================
// fondo pintado: agua (con rayos de luz y algas) y barro abajo
picture(scene, 34, WY + 3.2, 3, (WY - 3.2) / 2, -1.6, (g, W, H) => {
  const yw = H * (WY / (WY + 3.2));                       // línea del barro (desde arriba)
  const gr = g.createLinearGradient(0, 0, 0, yw); gr.addColorStop(0, '#5b9cc0'); gr.addColorStop(0.5, '#3a7499'); gr.addColorStop(1, '#25506e'); g.fillStyle = gr; g.fillRect(0, 0, W, yw);
  g.fillStyle = 'rgba(255,255,255,0.07)'; for (let i = 0; i < 14; i++) { const x = i * W / 14 + 30; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 50, 0); g.lineTo(x - 60, yw); g.lineTo(x - 90, yw); g.fill(); }
  g.fillStyle = '#6b4a32'; g.fillRect(0, yw, W, H - yw); g.fillStyle = '#58391f'; for (let i = 0; i < 90; i++) { const x = (i * 97.3) % W, y = yw + 12 + ((i * 53.1) % (H - yw - 14)); g.beginPath(); g.ellipse(x, y, 9 + (i % 4) * 3, 5 + (i % 3) * 2, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#2f7a4a'; g.lineWidth = 6; for (let i = 0; i < 40; i++) { const x = (i * 211.7) % W; g.beginPath(); g.moveTo(x, yw); g.quadraticCurveTo(x + 10, yw - 25, x - 4, yw - 45 - (i % 3) * 12); g.stroke(); }
  g.fillStyle = '#e8f4fb'; g.fillRect(0, 0, W, 5);
}, 2048);
// orilla de enfrente, el puente a medio hacer y las nubes
const farG = new THREE.Group(); farG.position.y = WY - 0.25; scene.add(farG);
hills(farG, 3, -16, [[-16, 7, 0x6f7fa8], [-4, 8, 0x5f6f99], [10, 7.5, 0x6f7fa8], [24, 8, 0x5f6f99]]);
picture(farG, 18, 3.4, 4, 1.7, -14, (g, W, H) => {
  g.fillStyle = '#4a5580';
  for (const x of [0.14, 0.5, 0.86]) { g.fillRect(W * x - 22, H * 0.25, 44, H * 0.75); g.fillRect(W * x - 30, H * 0.2, 60, 14); }
  g.strokeStyle = '#4a5580'; g.lineWidth = 14; g.beginPath(); g.moveTo(W * 0.14, H * 0.38); g.quadraticCurveTo(W * 0.32, H * 0.08, W * 0.44, H * 0.22); g.stroke();
  g.beginPath(); g.moveTo(W * 0.0, H * 0.3); g.lineTo(W * 0.14, H * 0.38); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(W * 0.6, H * 0.95); g.lineTo(W * 0.66, H * 0.05); g.lineTo(W * 0.74, H * 0.2); g.stroke();
  for (let i = 0; i < 26; i++) { const x = W * (0.02 + i * 0.038), h = H * (0.18 + ((i * 37) % 9) * 0.03); g.fillRect(x, H - h, W * 0.03, h); }
}, 1024);
for (const [x, y, s] of [[-6, 10.5, 1.2], [1, 12, 1], [8, 10.8, 1.3], [15, 12.2, 1.1], [-12, 12, 1]]) k.cloud(x, y, -13, s);
k.birds([[2, WY + 5.2, 0], [9, WY + 6, 6]], -10);
// barro cortado al frente (izquierda y derecha del cajón)
const mudFront = (x0, x1) => { block(scene, MUD, x0, x1, -3.2, 0, -1.55, 1.3, 0.02); surface(scene, tex.cobble({ base: '#7a5638', line: '#563820', seed: 21 }, (x1 - x0) / 1.6, 2), x1 - x0, 3.2, (x0 + x1) / 2, -1.6, 1.305); };
mudFront(-14, -2.38); mudFront(2.38, 20);
// ondas que se mueven en la superficie
const waveTex = canvasTex(512, 64, (g, W, H) => { g.strokeStyle = '#e8f4fb'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * W / 6 + 40, 46, 26, PI * 1.15, PI * 1.85); g.stroke(); } }, true);
waveTex.repeat.set(10, 1);
const waves = new THREE.Mesh(new THREE.PlaneGeometry(34, 0.22), new THREE.MeshBasicMaterial({ map: waveTex, transparent: true, depthWrite: false })); waves.position.set(3, WY - 0.06, -1.5); scene.add(waves);

// --- el cajón (se hunde con sink) ---
const cais = new THREE.Group(); scene.add(cais);
block(cais, IRON, -2.3, 2.3, 0, 2.25, -0.95, -0.8, 0.02);
block(cais, IRON2, -2.3, -2.05, -0.05, 2.25, -0.95, 0.95, 0.02); block(cais, IRON2, 2.05, 2.3, -0.05, 2.25, -0.95, 0.95, 0.02);
block(cais, 0x5d4636, -2.3, 1.3, 1.95, 2.25, -0.95, 0.98, 0.02); block(cais, 0x5d4636, 1.95, 2.3, 1.95, 2.25, -0.95, 0.98, 0.02);
for (const sd of [-1, 1]) { const m = put(cais, new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 4), flat(IRON2)), sd * 2.175, -0.13, 0); m.rotation.set(PI, PI / 4, 0); }
for (let i = 0; i < 12; i++) for (const y of [0.35, 1.0, 1.65]) { const r = new THREE.Mesh(new THREE.CircleGeometry(0.03, 8), INK); r.position.set(-2.05 + i * 0.37, y, -0.79); cais.add(r); }
for (let j = 0; j < 6; j++) for (const x of [-2.18, 2.18]) { const r = new THREE.Mesh(new THREE.CircleGeometry(0.028, 8), INK); r.position.set(x, 0.2 + j * 0.35, 0.96); cais.add(r); }
block(cais, MUD, -2.05, 2.05, -3.2, 0, -0.8, 1.3, 0.02);
surface(cais, tex.cobble({ base: '#7a5638', line: '#563820', seed: 9 }, 2.6, 2), 4.1, 3.2, 0, -1.6, 1.305);
// montoncitos de barro y agua frenada en los bordes
for (const [x, s] of [[-1.55, 1], [1.0, 0.8]]) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 8, 0, PI * 2, 0, PI / 2), flat(0x7a5638)), 0.014); m.scale.set(1.3 * s, 0.7 * s, 0.9 * s); m.position.set(x, 0, -0.3); cais.add(m); }
const edgeWater = [-1, 1].map(sd => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.12), new THREE.MeshBasicMaterial({ color: 0x4a90c0, transparent: true, opacity: 0.9 })); m.position.set(sd * 1.88, 0.06, 1.0); cais.add(m); return m; });
// faroles adentro
const lanterns = [[-1.8, -0.45], [1.05, -0.5]].map(([x, z]) => {
  const g = new THREE.Group(); g.position.set(x, 1.72, z); cais.add(g);
  k.stroke(g, [[0, 0.33], [0, 0.13]], 0.02, false, 0);
  block(g, 0x2b2f3a, -0.07, 0.07, 0.1, 0.14, 0.07, -0.07, 0.008); block(g, 0x2b2f3a, -0.07, 0.07, -0.12, -0.09, 0.07, -0.07, 0.008);
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.19, 10), basic(0xffd88a)); g.add(gl);
  const glow = glowMesh(0xffb44a, 1.6, 0.55); glow.position.z = 0.1; g.add(glow);
  return { g, glow };
});
// la pata de piedra: hiladas que aparecen
const courses = [];
for (let i = 0; i < 8; i++) {
  const g = new THREE.Group(); g.position.set(-0.15, 2.25 + i * 0.36, 0); cais.add(g);
  block(g, STONE, -1.3, 1.3, 0, 0.36, -0.75, 0.72, 0.016);
  picture(g, 2.6, 0.36, 0, 0.18, 0.725, (q, W, H) => { q.fillStyle = '#c4bdb0'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 3; const n = 6, o = i % 2 ? W / n / 2 : 0;
    for (let j = -1; j <= n; j++) { const x = j * W / n + o; q.fillStyle = j % 2 ? '#b2aa9c' : '#c9c2b4'; q.fillRect(x + 3, 3, W / n - 6, H - 6); q.strokeRect(x + 3, 3, W / n - 6, H - 6); } }, 256);
  courses.push(g);
}
const COURSE_T = [-1, -1, -1, -1, -1, null, null, null];
// regla de profundidad (a la izquierda del cajón)
const ruler = new THREE.Group(); ruler.position.set(-2.62, 0, 1.42); scene.add(ruler);
picture(ruler, 0.22, WY + 2.2, 0, (WY - 2.2) / 2 + 0.3, 0, (q, W, H) => { q.fillStyle = '#1e1428'; q.fillRect(0, 0, W, H); q.fillStyle = '#f4efe2'; q.fillRect(5, 5, W - 10, H - 10);
  for (let i = 0; i < 28; i++) { const y = 8 + i * (H - 16) / 28; q.fillStyle = i % 2 ? '#d6302a' : '#1e1428'; q.fillRect(5, y, i % 2 ? W * 0.45 : W * 0.75, 6); } }, 64);
const rMark = k.poly(ruler, [[0.14, 0], [0.42, 0.13], [0.42, -0.13]], 0xd6302a, 0.025); rMark.position.z = 0.02;

// --- el tubo con la escalera (fijo; se alarga cuando el cajón baja) ---
const SH_TOP = DY + 0.32;
const shaftBack = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1, 24, 1, true, PI / 2, PI), flat(0x4a3a40, { side: THREE.DoubleSide })); shaftBack.geometry.translate(0, 0.5, 0); shaftBack.position.set(SHX, 0, 0); scene.add(shaftBack);
const shaftEdges = [-1, 1].map(sd => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1, 0.06), INK); m.geometry.translate(0, 0.5, 0); m.position.set(SHX + sd * 0.34, 0, 0.0); scene.add(m); return m; });
const rails = [-1, 1].map(sd => { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.04, 1, 0.04), flat(0x8a6a4a)), 0.008); m.geometry.translate(0, 0.5, 0); m.position.set(SHX + sd * 0.21, 0, -0.16); scene.add(m); return m; });
const rungs = []; for (let y = -1.2; y < SH_TOP; y += 0.3) { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 0.035), flat(0x8a6a4a)), 0.008); m.position.set(SHX, y, -0.16); scene.add(m); rungs.push(m); }
for (let i = 0; i < 16; i++) { const r = new THREE.Mesh(new THREE.CircleGeometry(0.022, 8), INK); r.position.set(SHX - 0.28 + (i % 2) * 0.56, 2.4 + Math.floor(i / 2) * 0.36, -0.2); scene.add(r); rungs.push(Object.assign(r, { isRivet: true })); }
block(scene, 0x3a3036, SHX - 0.42, SHX + 0.42, SH_TOP - 0.16, SH_TOP, -0.42, -0.22, 0.014);              // borde de arriba (atrás)
const hatch = new THREE.Group(); hatch.position.set(SHX, SH_TOP, -0.42); scene.add(hatch);
block(hatch, 0x5a4a48, -0.36, 0.36, 0, 0.05, 0, -0.7, 0.012); hatch.rotation.x = -1.25;

// --- el muelle ---
block(scene, WOOD_D, 2.0, 14.6, DY - 0.28, DY, -1.25, 1.25, 0.02);
surface(scene, tex.planks({ base: '#b88a55', line: '#7a5530', seed: 4, n: 7 }, 6, 1.2), 12.6, 2.5, 8.3, DY + 0.002, 0, true);
for (const x of [2.5, 4.5, 6.5, 8.5, 10.5, 12.5, 14.3]) for (const z of [-1.0, 1.0]) block(scene, WOOD_D, x - 0.1, x + 0.1, -0.2, DY - 0.28, z - 0.1, z + 0.1, 0.014);
for (let x = 2.3; x < 9.6; x += 0.95) block(scene, WOOD_D, x - 0.04, x + 0.04, DY, DY + 0.95, -1.12, -1.2, 0.01);
block(scene, WOOD, 2.2, 9.6, DY + 0.88, DY + 0.96, -1.1, -1.2, 0.01); block(scene, WOOD, 2.2, 9.6, DY + 0.48, DY + 0.54, -1.1, -1.2, 0.01);
// cajones de madera y sogas
{ const rope = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 20), flat(0xc9a86a)), 0.01); rope.rotation.x = PI / 2; rope.position.set(2.75, DY + 0.05, -0.7); scene.add(rope); }
for (const x of [3.2, 9.3]) { const l = lamp(scene, x, -0.9); l.position.y = DY; const gl = glowMesh(0xffd88a, 1.4, 0.4); gl.position.set(x, DY + 2.45, -0.75); scene.add(gl); }
// banco de los enfermos y el lugar vacío
block(scene, WOOD, 3.85, 7.5, DY + 0.36, DY + 0.44, -0.62, -0.1, 0.012);
for (const x of [3.95, 5.7, 7.4]) block(scene, WOOD_D, x - 0.05, x + 0.05, DY, DY + 0.36, -0.55, -0.17, 0.01);
const emptyCap = makeHelmet(0x7a5a3a); emptyCap.position.set(6.95, DY + 0.46, -0.36); scene.add(emptyCap);
const benchLamp = new THREE.Group(); benchLamp.position.set(7.3, DY + 0.44, -0.4); scene.add(benchLamp);
block(benchLamp, 0x2b2f3a, -0.07, 0.07, 0, 0.04, 0.07, -0.07, 0.008); const blGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 10), basic(0xffd88a)); blGlass.position.y = 0.12; benchLamp.add(blGlass);
block(benchLamp, 0x2b2f3a, -0.07, 0.07, 0.2, 0.24, 0.07, -0.07, 0.008);
const blGlow = glowMesh(0xffb44a, 1.0, 0.5); blGlow.position.set(0, 0.12, 0.1); benchLamp.add(blGlow);
const blankets = Array.from({ length: 5 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.23, 0.34, 16), flat([0x8a6a4a, 0x7a7f5a, 0x8a5a4a, 0x6a6a7a, 0x7a6a4a][i])), 0.012); scene.add(m); return m; });
// la bomba de aire y el caño que baja al cajón
const PX = 8.9;
block(scene, 0x4f5a66, PX - 0.35, PX + 0.35, DY, DY + 0.7, -0.85, -0.35, 0.016);
block(scene, 0x2b2f3a, PX - 0.4, PX + 0.4, DY + 0.7, DY + 0.78, -0.9, -0.3, 0.012);
const fly = new THREE.Group(); fly.position.set(PX + 0.1, DY + 0.62, -0.25); scene.add(fly);
{ const w = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 8, 28), flat(0x3a3f4a)), 0.01); fly.add(w);
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.7, 0.03), INK); s.rotation.z = i * PI / 4; fly.add(s); }
  const hub = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 12), flat(0xb9bec8)), 0.008); hub.rotation.x = PI / 2; fly.add(hub); }
const crank = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 8), flat(0xb9bec8)), 0.008); scene.add(crank);
const pipePts = [V(PX, DY + 0.5, -0.92), V(PX - 0.2, DY + 0.05, -1.0), V(7.4, WY - 0.4, -1.0), V(3.6, 3.2, -1.0), V(2.05, 2.55, -0.65), V(1.95, 1.9, -0.62), V(1.95, 1.0, -0.62)];
const pipeCurve = new THREE.CatmullRomCurve3(pipePts);
scene.add(outlined(new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 60, 0.055, 10), flat(0x3f6f5a)), 0.012));
const airArrows = Array.from({ length: 7 }, () => { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 10), flat(0xffffff)), 0.01); m.visible = false; scene.add(m); return m; });
const airPuffs = makeRise(8, 0xffffff, 0.05, 0.85);
const bubbles = makeRise(14, 0xcfeeff, 0.035, 0.9);
// peces
const fish = [[5.5, 2.2, 0.0, 0x8fb04a], [-6.5, 2.8, 2.5, 0xd98a3a], [9.0, 1.2, 5.0, 0x8fb04a]].map(([x, y, off, col]) => {
  const g = new THREE.Group(); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), flat(col)), 0.012); b.scale.set(1.6, 1, 0.6); g.add(b);
  const tail = k.poly(g, [[-0.3, 0], [-0.5, 0.15], [-0.5, -0.15]], col, 0.02); tail.position.z = 0.0;
  const e = new THREE.Mesh(new THREE.CircleGeometry(0.045, 10), basic(0xffffff)); e.position.set(0.18, 0.05, 0.125); g.add(e);
  const pu = new THREE.Mesh(new THREE.CircleGeometry(0.022, 8), INK); pu.position.set(0.19, 0.05, 0.128); g.add(pu);
  return { g, x, y, off, tail };
});

// --- el galpón del muelle (x 10-14) ---
const GX = 11.8;
surface(scene, tex.planks({ base: '#d8c3a0', line: '#a48a64', seed: 12, n: 8 }, 3, 1), 4.6, 3.2, GX, DY + 1.6, -1.18);
block(scene, WOOD_D, GX - 2.4, GX + 2.4, DY + 3.15, DY + 3.35, -1.25, 0.3, 0.016);
block(scene, WOOD_D, GX - 2.4, GX - 2.25, DY, DY + 3.2, -1.2, 0.3, 0.014); block(scene, WOOD_D, GX + 2.25, GX + 2.4, DY, DY + 3.2, -1.2, 0.3, 0.014);
// pared de los cascos: 15 cascos y la vela
const HX0 = 10.45;
block(scene, WOOD_D, HX0 - 0.35, HX0 + 2.05, DY + 1.0, DY + 1.06, -1.15, -0.95, 0.01);
const helmets = [];
for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = HX0 + i * 0.42, y = DY + 1.55 + r * 0.44;
  const peg = new THREE.Mesh(new THREE.CircleGeometry(0.03, 8), INK); peg.position.set(x, y + 0.12, -1.15); scene.add(peg);
  const h = makeHelmet([0x3a3f4a, 0x4a4f5a, 0x2f3440][(r + i) % 3]); h.position.set(x, y, -1.06); h.rotation.x = 0.55; scene.add(h); helmets.push(h); }
const candle = new THREE.Group(); candle.position.set(HX0 + 0.84, DY + 1.06, -1.05); scene.add(candle);
put(candle, outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.24, 12), flat(0xf4efe2)), 0.008), 0, 0.12, 0);
const flame = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 10), basic(0xffc23a)), 0.006); flame.position.set(0, 0.3, 0); candle.add(flame);
const candleGlow = glowMesh(0xffa040, 0.9, 0.6); candleGlow.position.set(0, 0.3, 0.05); candle.add(candleGlow);
// cartel de turnos
const BRD = V(GX + 1.25, DY + 1.95, -1.12);
picture(scene, 0.95, 0.95, BRD.x, BRD.y, BRD.z, (q, W, H) => { q.fillStyle = '#1e1428'; q.fillRect(0, 0, W, H); q.fillStyle = '#e9dcc0'; q.fillRect(9, 9, W - 18, H - 18); q.fillStyle = '#1e1428'; q.font = '800 40px Montserrat'; q.textAlign = 'center'; q.fillText('TURNOS', W / 2, 58); }, 256);
const sh8 = k.sign('8 H', 0.62, 0.36, { bg: '#ffffff', fg: '#1e1428' }); sh8.position.set(BRD.x, BRD.y - 0.14, BRD.z + 0.01); scene.add(sh8);
const sh4 = k.sign('4 H', 0.62, 0.36, { bg: '#ffd23a', fg: '#1e1428' }); sh4.position.set(BRD.x, BRD.y - 0.14, BRD.z + 0.012); scene.add(sh4);
// escritorio y cuaderno
const BK = V(10.95, DY + 0.79, 0.45);
block(scene, 0x8a5a33, 10.15, 11.8, DY + 0.7, DY + 0.78, 0.02, 0.9, 0.014);
for (const x of [10.23, 11.72]) for (const z of [0.1, 0.82]) block(scene, 0x6b4a2a, x - 0.04, x + 0.04, DY, DY + 0.7, z - 0.04, z + 0.04, 0.008);
const bookG = new THREE.Group(); bookG.position.copy(BK); bookG.scale.setScalar(1.42); scene.add(bookG);
const pageL = picture(bookG, 0.44, 0.56, -0.225, 0, 0, (q, W, H) => { q.fillStyle = '#f1e4c4'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(3, 3, W - 6, H - 6);
  q.strokeStyle = '#6a5a4a'; q.lineWidth = 4; for (let i = 0; i < 9; i++) { q.beginPath(); q.moveTo(22, 40 + i * 30); for (let x = 22; x < W - 20; x += 14) q.lineTo(x, 40 + i * 30 + 4 * Math.sin(x * 0.4 + i)); q.stroke(); } }, 256);
pageL.rotation.x = -PI / 2;
const pageR = picture(bookG, 0.44, 0.56, 0.225, 0, 0, (q, W, H) => { q.fillStyle = '#f1e4c4'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(3, 3, W - 6, H - 6);
  const man = (x, y, bend, col) => { q.strokeStyle = col; q.lineWidth = 7; q.lineCap = 'round'; q.beginPath(); q.arc(x + bend * 18, y - 52 + bend * 14, 11, 0, 7); q.stroke();
    q.beginPath(); q.moveTo(x + bend * 14, y - 40 + bend * 12); q.lineTo(x, y - 8); q.moveTo(x, y - 8); q.lineTo(x - 10, y + 18); q.moveTo(x, y - 8); q.lineTo(x + 10, y + 18); q.moveTo(x + bend * 10, y - 30 + bend * 10); q.lineTo(x + 16, y - 16 + bend * 8); q.stroke(); };
  man(60, 96, 1, '#3a2a20');
  q.strokeStyle = '#3a2a20'; q.lineWidth = 6; q.strokeRect(118, 160, 110, 120); q.beginPath(); q.moveTo(100, 70); q.lineTo(150, 140); q.stroke(); q.beginPath(); q.moveTo(150, 140); q.lineTo(132, 134); q.moveTo(150, 140); q.lineTo(148, 122); q.stroke();
  man(172, 262, 0, '#2f6fb8');
  q.strokeStyle = '#2f8a4a'; q.lineWidth = 10; q.beginPath(); q.moveTo(40, 250); q.lineTo(62, 276); q.lineTo(100, 222); q.stroke();
}, 256);
pageR.rotation.x = -PI / 2;
const cover = new THREE.Group(); cover.position.set(0, 0.006, 0); bookG.add(cover);
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.58), basic(0x6b3a2a)); f.rotation.x = -PI / 2; f.position.set(0.23, 0.004, 0); cover.add(f);
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.04), basic(0xd9b45a)); fr.rotation.x = -PI / 2; fr.position.set(0.23, 0.006, -0.18); cover.add(fr);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.58), basic(0xe6d6b4)); b.rotation.x = PI / 2; b.position.set(0.23, 0.001, 0); cover.add(b); }
const inkPot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 12), flat(0x23262d)), 0.008); inkPot.position.set(11.68, DY + 0.82, 0.2); scene.add(inkPot);

// --- personajes del río ---
const toonOpts = (shirt, hat) => ({ shirt, hair: 0x2b2118, hat: { type: 'kepi', color: hat }, detail: ['belt'] });
const obr = makeToon({ ...toonOpts(0x2f6fb8, 0x6b4a2a) }); scene.add(obr.root);
const twin = makeToon({ ...toonOpts(0x2f6fb8, 0x6b4a2a) }); scene.add(twin.root);
const dig1 = makeToon({ shirt: 0x3a7fc4, hair: 0x4a3222, hat: { type: 'kepi', color: 0x5a3a22 }, detail: ['belt'] }); scene.add(dig1.root);
const sitters = [0, 1, 2, 3, 4].map(i => { const s = makeToon({ shirt: BLUE[i], hair: [0x4a3222, 0x23262d, 0x6b4a2a, 0x2b2118, 0x5a3a22][i], hat: { type: 'kepi', color: [0x5a3a22, 0x6b4a2a, 0x4a3a2a, 0x6b4a2a, 0x5a3a22][i] }, mustache: i === 1, detail: ['belt'] }); scene.add(s.root); return s; });
const boss = makeToon({ shirt: 0x8a8f99, hair: 0x5a4a3a, hat: { type: 'bowler', color: 0x3a3f4a }, mustache: true, detail: ['buttons', 'collar'] }); scene.add(boss.root);
const pumper = makeToon({ shirt: 0x27609e, hair: 0x23262d, hat: { type: 'kepi', color: 0x4a3a2a }, detail: ['belt'] }); scene.add(pumper.root);
const doc = makeToon({ shirt: 0x23262d, hair: 0x9aa0a8, skin: 0xf2cfa8, hat: { type: 'top', color: 0x1e1428 }, mustache: true, detail: ['collar', 'tie'] }); scene.add(doc.root);
const kidG = new THREE.Group(); kidG.scale.setScalar(0.78); scene.add(kidG);
const kid = makeToon({ shirt: 0xffd23a, hair: 0x6b4a2a, detail: ['stripes'] }); kidG.add(kid.root);
const shovels = [makeShovel(), makeShovel()];
const clods = Array.from({ length: 4 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), flat(0x7a5638)), 0.008); m.visible = false; scene.add(m); return m; });
const watch = new THREE.Group(); scene.add(watch);
{ const d = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), basic(0xe0b030)); watch.add(d); const f = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), basic(0xfffaf0)); f.position.z = 0.002; watch.add(f);
  const hnd = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.035), INK); hnd.geometry.translate(0, 0.015, 0); hnd.position.z = 0.004; watch.add(hnd); }
const bag = new THREE.Group(); scene.add(bag);
{ block(bag, 0x1e1418, -0.16, 0.16, -0.22, 0, 0.07, -0.07, 0.01); const hd = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14, PI), flat(0x3a2a20)), 0.006); hd.position.y = 0.0; bag.add(hd); }
// botella de gaseosa
const bottle = new THREE.Group(); scene.add(bottle);
{ put(bottle, outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.3, 16), flat(0x3f9a5a, { transparent: true, opacity: 0.92 })), 0.01), 0, 0.15, 0);
  put(bottle, outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.075, 0.13, 14), flat(0x3f9a5a)), 0.01), 0, 0.365, 0);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.081, 0.081, 0.11, 16, 1, true), basic(0xf4efe2)); lab.position.y = 0.15; bottle.add(lab);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.03, 16, 1, true), basic(0xd6302a)); st.position.y = 0.15; bottle.add(st); }
const bcap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.035, 12), flat(0xd6302a)), 0.008); scene.add(bcap);
const foam = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: i % 3 ? 0xffffff : 0xdff3e4 })); m.visible = false; m.userData = { vx: Math.sin(i * 2.7) * 0.35, vy: 2.1 + (i % 5) * 0.28, d: (i % 9) * 0.06 }; scene.add(m); return m; });
const foamTop = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), flat(0xffffff)), 0.01); scene.add(foamTop);

// signos
const bangO = k.glyph('!', '#ffd23a', 0.34), qO = k.glyph('?', '#ffd23a', 0.34), okO = k.glyph('✓', '#59c36a', 0.38);
const bangB = k.glyph('!', '#ffd23a', 0.36), haha = [k.glyph('JA', '#ffffff', 0.26), k.glyph('JA', '#ffffff', 0.26)];
const qB = k.glyph('?', '#ffd23a', 0.32), okT = k.glyph('✓', '#59c36a', 0.38), qD = k.glyph('!', '#ffd23a', 0.3);
const sweat = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.008); sweat.scale.y = 1.4; scene.add(sweat);
const pain = Array.from({ length: 3 }, () => k.glyph('✦', '#ff6a4a', 0.2));

// =====================================================================================
// TÚNEL (x = 80): el obrador junto a otro río
// =====================================================================================
surface(scene, tex.cobble({ base: '#b9ab92', line: '#8a7e68', seed: 31 }, 9, 5), 26, 12, TX, 0.001, 0, true);
block(scene, 0x8f8676, TX - 13, TX + 13, 0, 0.45, -6.3, -5.9, 0.02);
picture(scene, 30, 1.4, TX, 0.55, -7, (q, W, H) => { const gr = q.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5b8fb5'); gr.addColorStop(1, '#2f5a7a'); q.fillStyle = gr; q.fillRect(0, 0, W, H);
  q.strokeStyle = '#d8ecf6'; q.lineWidth = 4; for (let i = 0; i < 40; i++) { const x = (i * 131) % W, y = 10 + (i * 17) % (H - 20); q.beginPath(); q.arc(x, y, 12, PI * 1.15, PI * 1.85); q.stroke(); } }, 1024);
picture(scene, 36, 4, TX, 2.6, -12, (q, W, H) => { q.fillStyle = '#56618c'; for (let i = 0; i < 40; i++) { const x = i * W / 40, h = H * (0.25 + ((i * 41) % 11) * 0.05); q.fillRect(x, H - h, W / 40 - 3, h); }
  q.fillStyle = '#ffe9a3'; for (let i = 0; i < 70; i++) { const x = (i * 157) % W, y = H - ((i * 29) % (H * 0.4)) - 8; q.fillRect(x, y, 5, 6); } }, 1024);
const ship = picture(scene, 3.2, 1.7, TX + 6, 1.35, -7.3, (q, W, H) => { q.fillStyle = '#2b2f3a'; q.beginPath(); q.moveTo(10, H * 0.62); q.lineTo(W - 10, H * 0.62); q.lineTo(W - 40, H - 8); q.lineTo(40, H - 8); q.fill();
  q.fillStyle = '#e6e1d3'; q.fillRect(W * 0.25, H * 0.38, W * 0.5, H * 0.24); q.fillStyle = '#c8443a'; q.fillRect(W * 0.45, H * 0.08, 26, H * 0.32); q.fillStyle = '#1e1428'; q.fillRect(W * 0.45, H * 0.08, 26, 10); }, 256);
const shipSmoke = makeRise(7, 0x9aa0a8, 0.16, 0.7);
for (const [x, y, s] of [[-8, 6, 1.1], [-1, 7.2, 1], [6, 6.4, 1.2], [12, 7.4, 1]]) k.cloud(TX + x, y, -11, s);
// boca del túnel
picture(scene, 3.4, 3.0, TX - 2.7, 1.5, -2.4, (q, W, H) => { q.fillStyle = '#a8604a'; q.fillRect(0, 0, W, H); q.strokeStyle = '#7a3e2e'; q.lineWidth = 3;
  for (let j = 0; j < 14; j++) for (let i = -1; i < 9; i++) q.strokeRect(i * 32 + (j % 2) * 16, j * 20, 32, 20);
  const g2 = q.createRadialGradient(W / 2, H * 0.7, 10, W / 2, H * 0.7, W * 0.4); g2.addColorStop(0, '#0e0a14'); g2.addColorStop(1, '#2b1e2a'); q.fillStyle = g2;
  q.beginPath(); q.moveTo(W * 0.2, H); q.lineTo(W * 0.2, H * 0.48); q.arc(W / 2, H * 0.48, W * 0.3, PI, 0); q.lineTo(W * 0.8, H); q.fill();
  q.strokeStyle = '#1e1428'; q.lineWidth = 10; q.beginPath(); q.moveTo(W * 0.2, H); q.lineTo(W * 0.2, H * 0.48); q.arc(W / 2, H * 0.48, W * 0.3, PI, 0); q.lineTo(W * 0.8, H); q.stroke();
  q.fillStyle = '#ffd88a'; for (const [x, y] of [[0.42, 0.6], [0.58, 0.66]]) { q.beginPath(); q.arc(W * x, H * y, 5, 0, 7); q.fill(); }
  q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.strokeRect(4, 4, W - 8, H - 8); }, 512);
for (const dx of [-0.35, 0.35]) k.plane(scene, INK, 0.05, 3.4, TX - 2.7 + dx, 0.004, -0.6, true);
{ const cart = new THREE.Group(); cart.position.set(TX - 2.7, 0, -1.2); scene.add(cart); block(cart, 0x5d6772, -0.4, 0.4, 0.12, 0.55, 0.3, -0.3, 0.014);
  for (const x of [-0.25, 0.25]) k.wheel(cart, x, 0.12, 0.31, 0.11); const dirt = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 8, 0, PI * 2, 0, PI / 2), flat(0x7a5638)), 0.012); dirt.scale.set(1.2, 0.5, 0.9); dirt.position.y = 0.55; cart.add(dirt); }
for (const x of [TX - 5.2, TX + 6.0]) lamp(scene, x, -1.8);
// pizarrón con 4 cascos
const BB = V(TX + 0.25, 1.5, -0.8);
block(scene, 0x6b4a2a, BB.x - 0.72, BB.x + 0.72, BB.y - 0.55, BB.y + 0.55, BB.z - 0.06, BB.z - 0.12, 0.014);
for (const sd of [-1, 1]) k.stroke(scene, [[BB.x + sd * 0.55, BB.y - 0.5], [BB.x + sd * 0.7, 0]], 0.05, false, BB.z - 0.05);
picture(scene, 1.32, 0.98, BB.x, BB.y, BB.z - 0.05, (q, W, H) => { q.fillStyle = '#2f4a3a'; q.fillRect(0, 0, W, H); q.strokeStyle = '#f4efe2'; q.fillStyle = '#f4efe2'; q.lineWidth = 6;
  q.font = '800 38px Montserrat'; q.textAlign = 'center'; q.fillText('1 DE CADA 4', W / 2, 52);
  for (let i = 0; i < 4; i++) { const x = W * (0.14 + i * 0.24), y = H * 0.66; q.beginPath(); q.arc(x, y, 34, PI, 0); q.closePath(); q.stroke(); q.beginPath(); q.moveTo(x - 46, y); q.lineTo(x + 46, y); q.stroke(); } }, 256);
const bbCross = picture(scene, 0.42, 0.42, BB.x + 0.47, BB.y + 0.03, BB.z - 0.035, (q, W, H) => { q.strokeStyle = '#ff5a4a'; q.lineCap = 'round'; q.lineWidth = 26; q.beginPath(); q.moveTo(22, 22); q.lineTo(W - 22, H - 22); q.moveTo(W - 22, 22); q.lineTo(22, H - 22); q.stroke(); }, 256);
// la cámara de hierro (cortada al frente para ver adentro)
const CH = V(TX + 3.1, 0.85, -0.05), CR = 0.8, CL = 2.6;
const chamber = new THREE.Group(); chamber.position.copy(CH); scene.add(chamber);
const shell = new THREE.Mesh(new THREE.CylinderGeometry(CR, CR, CL, 36, 1, true, PI / 2, PI), flat(0x6c7480, { side: THREE.DoubleSide })); shell.rotation.z = PI / 2; chamber.add(shell);
const inner = new THREE.Mesh(new THREE.CylinderGeometry(CR - 0.03, CR - 0.03, CL - 0.02, 36, 1, true, PI / 2, PI), flat(0x9aa3ad, { side: THREE.BackSide })); inner.rotation.z = PI / 2; chamber.add(inner);
const rings = [];
for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.x = -CL / 2 + 0.04 + i * (CL - 0.08) / 5; g.rotation.y = PI / 2; chamber.add(g);
  const r = new THREE.Mesh(new THREE.TorusGeometry(CR + 0.01, 0.045, 8, 30, PI), flat(0x3a3f4a)); r.rotation.z = -PI / 2; g.add(r); rings.push(g); }
{ const cap = new THREE.Mesh(new THREE.CircleGeometry(CR, 30, PI / 2, PI), flat(0x5d6470, { side: THREE.DoubleSide })); cap.rotation.y = -PI / 2; cap.position.x = CL / 2; chamber.add(cap);
  for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.CircleGeometry(0.025, 8), INK); const a = PI / 2 + i / 9 * PI; r.position.set(CL / 2 - 0.3 - (i % 2) * 0.9, Math.sin(a) * (CR - 0.05), Math.cos(a) * (CR - 0.05) * 0 - 0.76); chamber.add(r); } }
block(chamber, 0x6b4a2a, -0.9, 0.95, -0.55, -0.4, -0.7, -0.3, 0.012);
for (const x of [-0.8, 0.8]) block(chamber, 0x3a3f4a, x - 0.25, x + 0.25, -CH.y, -0.6, 0.5, -0.5, 0.014);
const door = new THREE.Group(); door.position.set(CH.x - CL / 2, CH.y, CH.z + 0.62); scene.add(door);
const doorDisc = new THREE.Group(); doorDisc.position.set(0, 0, -0.62); doorDisc.rotation.y = -PI / 2; door.add(doorDisc);
{ const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.06, 30), flat(0x5d6470)), 0.012); d.rotation.x = PI / 2; doorDisc.add(d);
  for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.CircleGeometry(0.026, 8), INK); r.position.set(Math.cos(i / 14 * PI * 2) * 0.54, Math.sin(i / 14 * PI * 2) * 0.54, 0.035); doorDisc.add(r); }
  const plate = k.sign('1890', 0.6, 0.26, { bg: '#d9b45a', fg: '#1e1428' }); plate.position.set(0, 0.05, 0.036); doorDisc.add(plate);
  const wheel = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 6, 18), flat(0x2b2f3a)), 0.006); wheel.position.set(0, -0.3, 0.06); doorDisc.add(wheel); }
const cGauge = makeGauge(scene, 0.17); cGauge.g.position.set(CH.x + 0.4, CH.y + CR + 0.32, CH.z + 0.1);
block(scene, 0x3a3f4a, CH.x + 0.37, CH.x + 0.43, CH.y + CR - 0.05, CH.y + CR + 0.15, CH.z + 0.05, CH.z - 0.01, 0.006);
const hammer = new THREE.Group(); scene.add(hammer);
{ const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 8), flat(0x9a6638)), 0.008); hd.position.y = -0.12; hammer.add(hd); block(hammer, 0x3a3f4a, -0.1, 0.1, 0.04, 0.12, 0.05, -0.05, 0.008); }
const sparksT = Array.from({ length: 3 }, () => k.glyph('✦', '#fff1a8', 0.2));
const eng = makeToon({ shirt: 0x3f8f5a, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x2b3a2b }, mustache: true, detail: ['collar', 'tie', 'buttons'] }); scene.add(eng.root);
const tw0 = makeToon({ shirt: 0x2f6fb8, hair: 0x23262d, hat: { type: 'kepi', color: 0x5a3a22 }, detail: ['belt'] }); scene.add(tw0.root);
const tw1 = makeToon({ shirt: 0x3a7fc4, hair: 0x6b4a2a, hat: { type: 'kepi', color: 0x4a3a2a }, detail: ['belt'] }); scene.add(tw1.root);
k.walker({ toon: { shirt: 0x3570b0, hair: 0x2b2118, hat: { type: 'kepi', color: 0x5a3a22 }, detail: ['belt'] }, cx: TX - 1, z: -4.2, speed: 0.6, off: 2, dir: 1, span: 12 });

// =====================================================================================
// VENA (x = 120)
// =====================================================================================
picture(scene, 16, 9, VX + 3, 2.4, -1.2, (q, W, H) => { const gr = q.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#e9a59a'); gr.addColorStop(1, '#c97a74'); q.fillStyle = gr; q.fillRect(0, 0, W, H);
  q.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 60; i++) { q.beginPath(); q.ellipse((i * 173) % W, (i * 97) % H, 30, 14, i, 0, 7); q.fill(); } }, 1024);
const VB = 1.25, VT = 3.15;                          // paredes del vaso
picture(scene, 10, VT - VB, VX + 0.5, (VB + VT) / 2, -0.6, (q, W, H) => { q.fillStyle = '#f6b8a8'; q.fillRect(0, 0, W, H); q.fillStyle = 'rgba(255,255,255,0.2)'; for (let i = 0; i < 30; i++) { q.beginPath(); q.ellipse((i * 211) % W, (i * 37) % H, 24, 8, 0, 0, 7); q.fill(); } }, 1024);
for (const y of [VB, VT]) { const w = outlined(new THREE.Mesh(new THREE.BoxGeometry(10, 0.18, 0.3), flat(0xb8443e)), 0.014); w.position.set(VX + 0.5, y, -0.3); scene.add(w); }
const cells = Array.from({ length: 11 }, (_, i) => { const g = new THREE.Group(); scene.add(g);
  const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 24), flat(0xd63a35)), 0.012); d.rotation.x = PI / 2; g.add(d);
  const in2 = new THREE.Mesh(new THREE.CircleGeometry(0.1, 18), basic(0xa82a2a)); in2.position.z = 0.037; g.add(in2); g.userData = { y: VB + 0.35 + ((i * 0.53) % 1.25), off: i * 0.83, sp: 0.55 + (i % 3) * 0.12 }; return g; });
const gas = Array.from({ length: 22 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), flat(0xf4fbff)), 0.01); scene.add(m); m.userData = { y: VB + 0.25 + ((i * 0.37) % 1.4), off: i * 0.47, sp: 0.4 + (i % 4) * 0.08 }; return m; });
const vGauge = makeGauge(scene, 0.26); vGauge.g.position.set(VX - 0.4, 3.62, 0.1);
// la rodilla
const KN = V(VX + 6, 2.3, -0.4);
picture(scene, 3.0, 4.4, KN.x, KN.y, KN.z, (q, W, H) => {
  q.lineJoin = 'round'; q.lineCap = 'round';
  const leg = () => { q.beginPath(); q.moveTo(W * 0.3, 0); q.lineTo(W * 0.72, 0); q.lineTo(W * 0.66, H * 0.42); q.quadraticCurveTo(W * 0.68, H * 0.52, W * 0.62, H * 0.58); q.lineTo(W * 0.66, H * 0.95); q.lineTo(W * 0.86, H * 0.97); q.lineTo(W * 0.86, H); q.lineTo(W * 0.36, H); q.lineTo(W * 0.38, H * 0.58); q.quadraticCurveTo(W * 0.3, H * 0.5, W * 0.34, H * 0.42); q.closePath(); };
  q.fillStyle = '#2f6fb8'; q.save(); leg(); q.clip(); q.fillRect(0, 0, W, H * 0.4); q.fillStyle = '#f6d2ae'; q.fillRect(0, H * 0.4, W, H * 0.48); q.fillStyle = '#5a3a22'; q.fillRect(0, H * 0.88, W, H); q.restore();
  q.strokeStyle = '#1e1428'; q.lineWidth = 12; leg(); q.stroke();
  q.fillStyle = 'rgba(255,90,70,0.35)'; q.beginPath(); q.ellipse(W * 0.5, H * 0.5, W * 0.17, H * 0.07, 0, 0, 7); q.fill();
  q.strokeStyle = '#f4efe2'; q.lineWidth = 10; q.beginPath(); q.moveTo(W * 0.5, H * 0.08); q.lineTo(W * 0.5, H * 0.45); q.moveTo(W * 0.5, H * 0.56); q.lineTo(W * 0.5, H * 0.86); q.stroke();
  q.fillStyle = '#f4efe2'; q.beginPath(); q.ellipse(W * 0.5, H * 0.47, 26, 16, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(W * 0.5, H * 0.545, 24, 14, 0, 0, 7); q.fill();
}, 512);
const kneeBubbles = Array.from({ length: 9 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), flat(0xf4fbff)), 0.01); m.userData = { a: i * 0.7, r: 0.12 + (i % 3) * 0.1 }; scene.add(m); return m; });
const kneePain = Array.from({ length: 4 }, () => k.glyph('✦', '#ff5a3a', 0.32));

// =====================================================================================
// POSES
// =====================================================================================
const climbY = (t, y0, y1, t0, t1) => lerp(y0, y1, lin(t, t0, t1));
/** Pose de cavar con pala (fase u 0..1). */
function digPose(t, x, y0, z, off, sh, mood) {
  const u = ((t * 0.8 + off) % 1 + 1) % 1, s = Math.sin(u * PI * 2);
  const top = V(x + 0.05 + 0.08 * s, y0 + 1.0 + 0.12 * s, z + 0.34), blade = V(x + 0.48 + 0.08 * s, y0 + 0.14 + 0.28 * Math.max(0, s), z + 0.44);
  sh.set(top, blade); sh.show(true);
  return { pose: { x, y: y0, z, face: 0.55, crouch: 0.25 + 0.15 * (1 - s) / 2, lean: 0.12, handL: top, wL: 1, handR: top.clone().lerp(blade, 0.42), wR: 1, look: V(x + 0.6, y0 + 0.4, z + 2.5), mood, squash: breathe(t, off) }, u, blade };
}
function sitPose(t, x, z, i) {
  return { x, y: DY, z, face: -0.65 + 0.1 * i, crouch: 1, lean: 0.38 + 0.03 * Math.sin(t * 2 + i), handL: V(x - 0.12, DY + 0.42, z + 0.3), wL: 1, handR: V(x + 0.12, DY + 0.42, z + 0.3), wR: 1,
    look: V(x + 0.2, DY + 0.2, z + 2.5), mood: i % 2 ? 'worried' : 'worried', squash: breathe(t, i) };
}
const bentPose = (t, x, z, face, k0) => ({ x, y: DY, z, face, crouch: 0.4 * k0, lean: 0.42 * k0, handL: V(x - 0.06, DY + 0.5, z + 0.32), wL: k0, handR: V(x + 0.16, DY + 0.78, z + 0.28), wR: k0, squash: breathe(t) });
function placeBlanket(i, toon, on) { const m = blankets[i]; m.visible = on; if (!on) return; toon.head.getWorldPosition(P.a); m.position.set(P.a.x, P.a.y - 0.38, P.a.z - 0.12); m.rotation.copy(toon.root.rotation); m.rotateX(0.4); }
const hideToon = t0 => { t0.root.visible = false; };
const showToon = t0 => { t0.root.visible = true; };

function poseRiver(t) {
  const on = RIVER_ON(t), sk = sink(t);
  cais.position.y = -sk;
  // tubo: se alarga hacia abajo
  const bottom = 1.95 - sk;
  shaftBack.position.y = bottom; shaftBack.scale.y = SH_TOP - bottom;
  shaftEdges.forEach(m => { m.position.y = bottom; m.scale.y = SH_TOP - bottom; });
  rails.forEach(m => { m.position.y = bottom; m.scale.y = SH_TOP - 0.05 - bottom; });
  rungs.forEach(m => { m.visible = m.position.y > bottom + 0.05; });
  ruler.children[1].position.y = -sk; rMark.position.y = -sk;
  // pata de piedra
  const popT = [null, null, null, null, null, T.caja - 0.3, T.hondo, T.hombres];
  courses.forEach((g, i) => { const s = popT[i] === null ? 1 : back(lin(t, popT[i], popT[i] + 0.35)); S(g, s); });
  // faroles que titilan
  lanterns.forEach((l, i) => { l.g.rotation.z = 0.06 * Math.sin(t * 1.7 + i); l.glow.material.opacity = 0.5 + 0.08 * Math.sin(t * 11 + i * 2); });
  waveTex.offset.x = t * 0.06;
  fish.forEach(f => { const u = Math.sin(t * 0.35 + f.off); f.g.position.set(f.x + 1.6 * u, f.y + 0.12 * Math.sin(t * 1.3 + f.off), -1.32); f.g.scale.x = Math.cos(t * 0.35 + f.off) > 0 ? 1 : -1; f.tail.rotation.y = 0.4 * Math.sin(t * 9); });
  // bomba
  const pumpOn = t > 0;
  fly.rotation.z = -t * 2.6; P.a.set(fly.position.x + Math.cos(-t * 2.6) * 0.3, fly.position.y + Math.sin(-t * 2.6) * 0.3, fly.position.z + 0.13); crank.position.copy(P.a); crank.rotation.x = PI / 2;
  const airK = win(t, T.aire4 - 0.2, T.hondo, 0.25) + (t < c[4] ? 0.0 : 0);
  airArrows.forEach((m, i) => { const u = (t * 0.32 + i / airArrows.length) % 1; pipeCurve.getPointAt(u, P.b); pipeCurve.getTangentAt(u, P.c); m.position.copy(P.b).add(P.c.clone().multiplyScalar(0)); m.position.z += 0.08; m.quaternion.setFromUnitVectors(UPV, P.c); S(m, airK * Math.sin(PI / 2 * Math.min(u * 6, 1)) * (u > 0.97 ? 0 : 1)); });
  if (on && t > T.aire4 - 0.2 && t < c[6]) airPuffs.run(t, T.aire4 - 0.2, c[6], (tb, o) => o.set(1.95, 0.95 - sk, -0.55), { life: 1.0, rise: -0.5, drift: -0.7, grow: 2.2, spread: 0.3 }); else airPuffs.hide();
  if (on) bubbles.run(t, -2, END + 1, (tb, o) => o.set((Math.floor(tb * 3.3) % 2 ? -2.35 : 2.35), -sk + 0.05, 0.9), { life: 3.0, rise: WY + sk, drift: 0.2, grow: 0.8, spread: 0.4 }); else bubbles.hide();
  edgeWater.forEach((m, i) => { m.scale.y = 1 + 0.25 * Math.sin(t * 6 + i); });
  // banco: el farol del lugar vacío se apaga
  const dim = 1 - 0.85 * prog(t, T.morian - 0.1, T.morian + 0.6);
  blGlow.material.opacity = 0.5 * dim; blGlass.material.color.setRGB(1, 0.85 * dim + 0.15, 0.55 * dim + 0.2);
  // galpón
  helmets.forEach((h, i) => { h.rotation.z = 0.04 * Math.sin(t * 1.3 + i); });
  flame.scale.set(1, 1 + 0.25 * Math.sin(t * 13) + 0.1 * Math.sin(t * 31), 1); flame.rotation.z = 0.12 * Math.sin(t * 7); candleGlow.material.opacity = 0.5 + 0.12 * Math.sin(t * 17);
  const flip = lin(t, T.acortan - 0.05, T.acortan + 0.35);
  sh8.scale.y = Math.max(0.001, flip < 0.5 ? 1 - flip * 2 : 0); sh8.visible = flip < 0.5; sh4.scale.y = Math.max(0.001, flip < 0.5 ? 0 : (flip - 0.5) * 2); sh4.visible = flip >= 0.5;
  cover.rotation.z = PI * back(lin(t, T.pista - 0.1, T.pista + 0.6)) * (t < T.pista - 0.1 ? 0 : 1);
  if (!on) { [obr, twin, dig1, boss, pumper, doc, kid, ...sitters].forEach(hideToon); kidG.visible = false; shovels.forEach(s => s.show(false)); blankets.forEach(b => { b.visible = false; }); clods.forEach(m => { m.visible = false; });
    watch.visible = bag.visible = bottle.visible = bcap.visible = foamTop.visible = false; foam.forEach(m => { m.visible = false; }); sweat.visible = false; return; }
  const y0 = -sk;

  // ---------- el obrero ----------
  let po = null, okK = 0, qK = 0, bangK = 0;
  if (t < T.subir - 0.05) {
    const yw = climbY(t, 2.95, DY, 0, T.subir - 0.05);
    po = { x: SHX, y: yw, z: 0.17, face: 0.3, walk: 1, phase: t * 1.7, stride: 0.26, handL: V(SHX - 0.21, yw + 1.12 + 0.1 * Math.sin(t * 10.7), -0.05), handR: V(SHX + 0.21, yw + 1.12 - 0.1 * Math.sin(t * 10.7), -0.05), wL: 1, wR: 1,
      look: V(SHX + 0.6, yw + 1.8, 3), ...moodAt(t, [[0, 'neutral']]) };
  } else if (t < c[11] && !(t >= T.enfermo && t < c[11])) {
    const kb = back(lin(t, T.doblaban - 0.2, T.doblaban + 0.25));
    if (t < c[6] + 0.1 || t >= c[8]) {
      const xs = t < T.subir + 0.45 ? lerp(SHX + 0.2, 2.75, lin(t, T.subir - 0.05, T.subir + 0.45)) : 2.75;
      po = { ...bentPose(t, xs, 0.45, lerp(-0.35, -0.85, t < c[8] ? kb : 1), t < c[8] ? kb : 1), look: V(1.4, DY + 0.7, 3), ...moodAt(t, [[0, 'surprised'], [T.doblaban - 0.1, 'worried'], [c[2], 'worried'], [c[8], 'worried']]) };
      if (t < T.subir + 0.45) { po.walk = win(t, T.subir - 0.05, T.subir + 0.45, 0.1); po.phase = t * 1.8; }
      bangK = popIn(t, T.doblaban, c[1] + 0.3);
    } else if (t < c[8]) {
      const g = go(t, c[6] + 0.1, T.dobleces - 0.1, 2.75, 4.15, 0.36);
      po = { ...bentPose(t, g.x, 0.95, 0, 1), walk: g.walk, phase: g.phase, stride: 0.36, face: lerp(0.9, 0.3, lin(t, T.dobleces, T.dobleces + 0.4)), mood: 'worried', look: V(g.x + 1, DY + 0.6, 3) };
    }
  } else if (t >= T.enfermo && t < c[11]) {
    // lo vuelven a meter en presión: baja por el tubo y se endereza
    const tDown0 = T.volvian - 0.1, tDown1 = T.iba - 0.25;
    if (t < tDown0) { const g = go(t, T.enfermo, tDown0, 2.75, SHX + 0.1, 0.36); po = { ...bentPose(t, g.x, lerp(0.45, 0.17, lin(t, T.enfermo, tDown0)), -0.4, 1), walk: g.walk, phase: g.phase, mood: 'worried', look: V(1.2, DY + 0.5, 3) }; }
    else {
      const yw = climbY(t, DY, y0, tDown0, tDown1), str = prog(t, tDown0 + 0.3, tDown1 + 0.2);
      const xs = t < tDown1 ? SHX : lerp(SHX, 1.05, lin(t, tDown1, tDown1 + 0.35));
      po = { x: xs, y: yw, z: 0.17, face: 0.2, walk: t < tDown1 + 0.35 ? 1 : 0, phase: t * 1.7, stride: 0.26, lean: 0.4 * (1 - str), crouch: 0.3 * (1 - str),
        handL: t < tDown1 ? V(SHX - 0.21, yw + 1.05, -0.05) : null, handR: t < tDown1 ? V(SHX + 0.21, yw + 1.05, -0.05) : V(xs + 0.4, y0 + 1.45, 0.4), wL: t < tDown1 ? 1 : 0, wR: t < tDown1 ? 1 : back(lin(t, T.iba, T.iba + 0.3)),
        look: V(xs + 0.3, yw + 1.4, 3), ...moodAt(t, [[0, 'worried'], [tDown0 + 0.6, 'surprised'], [T.iba - 0.1, 'happy']]) };
      okK = popIn(t, T.iba, c[11]);
    }
  } else if (t >= c[16]) {
    // loop: sube DERECHO y contento
    const tUp = T.burbujas16 + 0.15;
    if (t < tUp) { const yw = climbY(t, DY - 1.5, DY, c[16], tUp); po = { x: SHX, y: yw, z: 0.17, face: 0.3, walk: 1, phase: t * 1.7, stride: 0.26, handL: V(SHX - 0.21, yw + 1.12 + 0.1 * Math.sin(t * 10.7), -0.05), handR: V(SHX + 0.21, yw + 1.12 - 0.1 * Math.sin(t * 10.7), -0.05), wL: 1, wR: 1, look: V(SHX + 0.6, yw + 1.8, 3), mood: 'happy' }; }
    else { const xs = lerp(SHX + 0.2, 2.6, lin(t, tUp, tUp + 0.5)); po = { x: xs, y: DY, z: 0.45, face: -0.25, walk: win(t, tUp, tUp + 0.5, 0.1), phase: t * 1.8, handR: V(xs + 0.35, DY + 1.55 + 0.05 * Math.sin(t * 12), 0.6), wR: back(lin(t, tUp + 0.2, tUp + 0.5)), look: V(xs - 0.6, DY + 1.4, 3), mood: 'happy', squash: settle(t, tUp + 0.5, 0.08) }; }
  }
  if (po) { showToon(obr); obr.pose(alive({ blink: blinkAt(t, 0.3), ...po }, t, 0.4)); obr.head.getWorldPosition(P.ho); } else hideToon(obr);
  k.glyphAt(bangO, P.ho, 0.4, 0.22, po ? bangK : 0, 0.12 * Math.sin(t * 8));
  k.glyphAt(okO, P.ho, 0.42, 0.18, po ? okK : 0, 0.1 * Math.sin(t * 5));
  k.glyphAt(qO, P.ho, -0.42, 0.2, po && t >= c[8] && t < c[9] ? popIn(t, T.subir8 + 0.2, c[9]) : 0, 0.15 * Math.sin(t * 6));
  const sw = po && ((t > T.doblaban && t < c[3]) || (t >= c[8] && t < c[9])); sweat.visible = !!sw; if (sw) { const u = (t * 1.3) % 1; sweat.position.set(P.ho.x + 0.3, P.ho.y + 0.12 - 0.3 * u, P.ho.z + 0.22); }
  pain.forEach((m, i) => { const ok2 = po && t > T.doblaban && t < c[2] + 0.2; k.glyphAt(m, P.ho, [-0.05, 0.12, -0.15][i], -0.85 + 0.05 * Math.sin(t * 9 + i), ok2 ? (0.6 + 0.4 * Math.sin(t * 14 + i * 2)) * popIn(t, T.doblaban, c[2] + 0.2) : 0, t * 2 + i); });

  // ---------- los que cavan ----------
  const twinOn = !(t >= T.volvian - 0.1 && t < c[11]);
  if (twinOn) { const d = digPose(t, -0.95, y0, 0.2, 0.1, shovels[0], t >= c[8] && t < c[9] ? 'happy' : moodAt(t, [[0, 'neutral'], [c[4], 'happy']]).mood); showToon(twin); twin.pose(alive({ blink: blinkAt(t, 1.4), ...d.pose }, t, 1.1)); twin.head.getWorldPosition(P.hw); }
  else { hideToon(twin); shovels[0].show(false); }
  { const d = digPose(t, 0.3, y0, -0.25, 0.55, shovels[1], 'neutral'); showToon(dig1); dig1.pose(alive({ blink: blinkAt(t, 0.8), ...d.pose }, t, 2.3)); }
  clods.forEach((m, i) => { const u = ((t * 0.8 + 0.1 + (i % 2) * 0.45) % 1 + 1) % 1, x0 = i % 2 ? 0.3 : -0.95; m.visible = u > 0.2 && u < 0.6; if (!m.visible) return; const w = (u - 0.2) / 0.4; m.position.set(x0 + 0.5 + 0.7 * w, y0 + 0.3 + 0.7 * Math.sin(PI * w), 0.4 + (i % 2) * -0.4); });

  // ---------- el banco ----------
  const sitOn = t < c[14];
  sitters.forEach((s, i) => {
    const f6 = t >= c[6] - 0.05 && t < c[7];                 // en el paseo de "los dobleces" el banco queda fuera de cuadro
    if (!sitOn || i === 4 || (i >= 3 && t < T.hombres - 0.7) || (f6 && i < 3) || (i === 3 && t >= c[7])) { hideToon(s); placeBlanket(i, s, false); return; }
    showToon(s);
    let p;
    if (i < 3) p = sitPose(t, 4.2 + i * 1.0, -0.32, i);
    else {
      const x1 = 7.45, g = go(t, T.hombres - 0.7, T.hombres + 0.6, 10.2, x1, 0.34);
      if (t < c[6] - 0.05) p = { ...bentPose(t, g.x, 0.25, -0.4, 1), walk: g.walk, phase: g.phase, stride: 0.34, mood: 'worried', look: V(g.x - 1, DY + 0.6, 3) };
      else { const g2 = go(t, c[6] + 0.5, T.dobleces + 0.3, 1.85, 3.15, 0.34); p = { ...bentPose(t, g2.x, 0.55, 0, 1), walk: g2.walk, phase: g2.phase, stride: 0.34, face: lerp(0.9, 0.3, lin(t, T.dobleces, T.dobleces + 0.4)), mood: 'surprised', look: V(g2.x + 1, DY + 0.6, 3) }; }
    }
    s.pose(alive({ blink: blinkAt(t, i * 0.6), ...p }, t, i * 1.3));
    placeBlanket(i, s, i < 3);
  });

  // ---------- el capataz ----------
  let pb = null, laugh = 0;
  if (t < c[3]) {
    laugh = win(t, T.burla - 0.1, c[3] + 0.2, 0.15);
    const point = back(lin(t, T.manana - 0.25, T.manana + 0.05));
    pb = { x: 3.9, y: DY, z: 0.7, face: -0.5, squash: breathe(t, 1) * (1 - 0.05 * laugh * Math.abs(Math.sin(t * 14))), y: DY + hop(t, T.burla, 0.08),
      look: t < c[2] ? V(2.6, DY + 0.8, 1) : V(3.6, DY + 1.45, 4), handR: V(3.9 + 0.3, DY + 0.95 + 0.05 * Math.sin(t * 12), 1.05), wR: laugh * (1 - point),
      handL: t > T.manana - 0.25 ? V(3.9 - 0.62, DY + 1.35, 1.0) : V(3.9 - 0.2, DY + 0.85, 1.05), wL: t > T.manana - 0.25 ? point : 0.8, lean: -0.08 * laugh,
      ...moodAt(t, [[0, 'neutral'], [T.burla - 0.15, 'happy'], [T.pereza, 'sly'], [T.manana, 'happy']]) };
  } else if (t >= c[9] && t < c[10]) {
    const fl = back(lin(t, T.acortan - 0.3, T.acortan + 0.1)) * (1 - prog(t, T.turnos + 0.3, T.turnos + 0.6));
    pb = { x: BRD.x - 0.55, y: DY, z: -0.45, face: 0.25, look: t < T.llaman ? V(BRD.x, BRD.y - 0.1, BRD.z) : V(BRD.x + 1.5, DY + 1.3, 1), handR: V(BRD.x - 0.1, BRD.y - 0.15, BRD.z + 0.15), wR: fl,
      ...moodAt(t, [[0, 'worried'], [T.medico, 'neutral']]), squash: breathe(t, 1) };
  } else if (t >= c[16]) {
    const bow = t >= c[16] ? prog(t, T.pereza16 - 0.2, T.pereza16 + 0.4) : 0;
    pb = { x: 4.15, y: DY, z: 0.45, face: 0.35, look: t < c[16] ? V(4.9, DY + 1.0, 0.9) : V(4.6, DY + 0.3, 1.4), lean: 0.22 * bow, tilt: 0.1 * bow,
      handR: V(4.15 + 0.05, DY + 1.05, 0.68), wR: bow, handL: V(4.15 - 0.25, DY + 0.9, 0.7), wL: 0.4,
      ...(t < c[16] ? moodAt(t, [[0, 'neutral'], [T.explotan, 'surprised']]) : moodAt(t, [[0, 'worried']])), squash: breathe(t, 1) };
  }
  if (pb) { showToon(boss); boss.pose(alive({ blink: blinkAt(t, 1.1), ...pb }, t, 2.2)); boss.head.getWorldPosition(P.hc); boss.hand(1, P.a); watch.visible = t < c[3] && laugh < 0.5; watch.position.copy(P.a).add(V(0, 0.02, 0.06)); watch.children[2].rotation.z = -t * 3; }
  else { hideToon(boss); watch.visible = false; }
  haha.forEach((m, i) => { const u = ((t - T.burla) * 1.2 + i * 0.5) % 1; k.glyphAt(m, P.hc, -0.42 - 0.1 * i, 0.05 + 0.3 * u, pb && t > T.burla - 0.1 && t < T.manana ? Math.sin(PI * u) : 0, 0.2 * (i ? 1 : -1)); });
  k.glyphAt(bangB, P.hc, 0.42, 0.2, pb ? popIn(t, T.pereza - 0.1, c[3] - 0.1) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(qB, P.hc, 0.42, 0.2, pb && t >= c[16] ? popIn(t, T.pereza16, T.eran) : 0, 0.15 * Math.sin(t * 6));

  // ---------- el de la bomba ----------
  pumper.root.visible = t < c[7] || t >= c[14]; { const cp = crank.position; pumper.pose(alive({ x: PX + 0.95, y: DY, z: 0.2, face: -0.7, handL: cp.clone().add(V(-0.03, 0, 0.05)), wL: 1, handR: cp.clone().add(V(0.03, 0.02, 0.05)), wR: 1, lean: 0.1 + 0.05 * Math.sin(t * 2.6), look: V(PX - 0.5, DY + 1.2, 3), mood: 'neutral', blink: blinkAt(t, 2) }, t, 3.1)); }

  // ---------- el médico ----------
  if (t >= c[9] && t < c[11] && t < T.enfermo) {
    let pd;
    if (t < c[10]) { const g = go(t, T.medico - 0.7, T.medico + 0.3, 14.4, 13.25, 0.42); pd = { ...g, z: 0.85, face: g.walk > 0.5 ? -1.0 : -0.4, mood: 'neutral', look: g.walk > 0.5 ? V(g.x - 1.5, DY + 1.3, 3) : V(BRD.x - 0.5, DY + 1.4, 1), handL: null };
      pd.y = DY; pd.handR = null; }
    else pd = { x: 10.45, y: DY, z: -0.4, face: 0.35, crouch: 0.05, lean: 0.12, look: V(BK.x + 0.3, BK.y, BK.z), handL: V(BK.x - 0.4, BK.y + 0.03, BK.z), wL: 1, handR: V(BK.x - 0.05 + 0.25 * back(lin(t, T.pista - 0.1, T.pista + 0.6)), BK.y + 0.06 + 0.1 * Math.sin(PI * lin(t, T.pista - 0.1, T.pista + 0.6)), BK.z - 0.1), wR: 1,
      ...moodAt(t, [[0, 'neutral'], [T.anotada, 'surprised']]) };
    showToon(doc); doc.pose(alive({ blink: blinkAt(t, 0.5), ...pd }, t, 0.9)); doc.head.getWorldPosition(P.hd);
    bag.visible = t < c[10]; if (bag.visible) { doc.hand(0, P.a); bag.position.copy(P.a).add(V(0, -0.02, 0.05)); }
  } else { hideToon(doc); bag.visible = false; }
  k.glyphAt(qD, P.hd, 0.4, 0.2, t >= c[10] && t < T.enfermo ? popIn(t, T.anotada, T.enfermo) : 0, 0.1 * Math.sin(t * 8));

  // ---------- el chico con la gaseosa ----------
  const kidOn = t >= c[14] && t < c[15] || t >= c[16];
  kidG.visible = kidOn; bottle.visible = kidOn; bcap.visible = kidOn;
  if (kidOn) {
    const KXp = 4.95, KZ = 0.85; kidG.position.set(KXp, DY, KZ); showToon(kid);
    const shake = t < c[16] ? win(t, T.cerrada - 0.1, T.destapa - 0.05, 0.1) : 0, open = t >= T.destapa;
    const bp = V(KXp + 0.36 + 0.04 * Math.sin(t * 30) * shake, DY + 0.5 + 0.06 * Math.sin(t * 24) * shake, KZ + 0.3);
    kid.pose(alive({ x: 0, y: 0, z: 0, face: -0.15, handL: bp.clone().add(V(-0.08, 0.12, 0)), wL: 1, handR: open && t < c[15] ? V(KXp + 0.3, DY + 1.25, KZ + 0.4) : bp.clone().add(V(0.08, 0.2, 0)), wR: 1,
      look: V(KXp, DY + 0.8, 3), blink: blinkAt(t, 0.9), ...(t < c[16] ? moodAt(t, [[0, 'happy'], [T.cerrada, 'sly'], [T.destapa, 'surprised'], [T.explotan + 0.6, 'happy']]) : { mood: 'happy' }), squash: settle(t, T.destapa, 0.1) }, t, 1.7));
    bottle.position.copy(bp).add(V(0, -0.05, 0)); bottle.rotation.z = 0.06 * Math.sin(t * 28) * shake;
    if (!open) { bcap.position.set(bp.x, bp.y + 0.45, bp.z); bcap.rotation.set(0, 0, 0); }
    else { const u = t - T.destapa; if (u < 1.4) { bcap.position.set(bp.x + 0.5 * u, bp.y + 0.45 + 2.0 * u - 2.6 * u * u, bp.z + 0.2 * u); bcap.rotation.z = u * 12; } else bcap.visible = false; }
    foam.forEach((m, i) => { const d = m.userData, u = ((t - T.destapa - d.d) % 1.1 + 1.1) % 1.1; const live = open && t < c[15] && t - T.destapa - d.d > 0 && t - T.destapa < 2.6;
      m.visible = live; if (!live) return; m.position.set(bp.x + d.vx * u, bp.y + 0.42 + d.vy * u - 2.6 * u * u, bp.z + 0.05 * Math.sin(i)); m.scale.setScalar(0.8 + 1.2 * u); });
    foamTop.visible = open; S(foamTop, open ? 0.55 + 0.3 * win(t, T.destapa, c[15], 0.2) + 0.05 * Math.sin(t * 9) : 0); foamTop.position.set(bp.x, bp.y + 0.43, bp.z); foamTop.scale.y *= 0.7;
  } else { foam.forEach(m => { m.visible = false; }); foamTop.visible = false; }
}

function poseTunnel(t) {
  const on = TUNNEL_ON(t);
  [eng, tw0, tw1].forEach(x => { x.root.visible = on; });
  if (!on) { hammer.visible = false; sparksT.forEach(m => { m.visible = false; }); shipSmoke.hide(); return; }
  // barco y humo
  ship.position.x = TX + 6 - 0.15 * (t - c[11]);
  shipSmoke.run(t, c[11] - 2, END, (tb, o) => o.set(ship.position.x + 0.1, 2.05, -7.2), { life: 2.2, rise: 1.2, drift: -0.6, grow: 2.0 });
  bbCross.visible = t > T.cuatro; S(bbCross, back(lin(t, T.cuatro, T.cuatro + 0.3)));
  // la cámara: aparece por partes
  const built = t >= c[15] ? 1 : prog(t, T.ingeniero - 0.1, T.camara12 + 0.5);
  chamber.visible = door.visible = cGauge.g.visible = t >= T.ingeniero - 0.1;
  shell.scale.y = Math.max(built, 0.001); inner.scale.y = Math.max(built, 0.001);
  rings.forEach(r => S(r, t >= c[15] ? 1 : back(clamp01((built - Math.abs(r.position.x) / (CL / 2) + 0.04) * 4))));
  const dOpen = t >= c[15] ? 1.25 : 1.25 * prog(t, T.meter12 - 0.6, T.meter12 - 0.1) * (1 - prog(t, T.presion12 - 0.55, T.presion12 - 0.2));
  door.rotation.y = dOpen; door.visible = dOpen > 0.25;
  const pr = t >= c[15] ? 0.82 : 0.12 + 0.7 * prog(t, T.presion12 - 0.2, T.presion12 + 0.6);
  cGauge.set(pr + 0.01 * Math.sin(t * 20));
  // ingeniero
  const hamT = t >= T.ingeniero - 0.1 && t < T.meter12 - 1.4;
  const hu = (t * 3.2) % 1, hy = hamT ? 0.25 * Math.max(0, Math.sin(hu * PI * 2)) : 0;
  const step = lin(t, T.meter12 - 1.35, T.meter12 - 0.45), EX = lerp(CH.x - CL / 2 - 0.55, CH.x + 0.8, step), EZ = 0.95, eWalk = win(t, T.meter12 - 1.37, T.meter12 - 0.4, 0.1);
  const handH = V(EX + 0.45, 1.0 + hy, EZ - 0.1);
  eng.pose(alive({ x: EX, z: EZ, walk: eWalk, phase: step * 3.0, face: t >= c[15] ? -0.3 : eWalk > 0.5 ? 1.3 : step > 0.5 ? -0.4 : 0.6, handR: hamT ? handH : (t >= c[15] ? V(EX + 0.4, 1.0, EZ + 0.3) : null), wR: hamT || t >= c[15] ? 1 : 0, handL: t >= c[15] ? V(EX - 0.3, 1.0, EZ + 0.2) : null, wL: t >= c[15] ? 0.5 : 0,
    look: hamT ? V(CH.x - CL / 2 + 0.2, 0.9, 0.5) : V(EX + 0.3, 1.4, 3), mood: hamT ? 'neutral' : t >= c[15] ? 'happy' : moodAt(t, [[0, 'worried'], [T.presion12, 'happy']]).mood, blink: blinkAt(t, 0.4), squash: breathe(t, 2) }, t, 0.7));
  hammer.visible = hamT; if (hamT) { hammer.position.copy(handH); hammer.rotation.z = -0.6 + 0.9 * Math.max(0, Math.sin(hu * PI * 2)); }
  eng.head.getWorldPosition(P.he);
  sparksT.forEach((m, i) => { const sp = hamT && hu > 0.5 && hu < 0.75; k.glyphAt(m, V(CH.x - CL / 2 + 0.15, 0.95, 0.65), [-0.15, 0.1, 0.0][i], [0.1, 0.15, -0.05][i], sp ? 1 : 0, t * 3 + i); });
  // obrero enfermo (tw0) y su compañero (tw1)
  let p0;
  if (t < c[12]) { const g = go(t, c[11] - 0.3, T.cuatro + 0.4, TX - 2.7, TX - 1.35, 0.3); p0 = { ...bentPose(t, g.x, -0.3, 0.5, 1), y: 0, walk: g.walk, phase: g.phase, stride: 0.3, face: g.walk > 0.5 ? 1.0 : 0.2, mood: 'worried', look: V(g.x + 1, 0.8, 3) }; p0.handL.y -= DY; p0.handR.y -= DY; }
  else if (t < T.meter12 - 0.4) { p0 = { ...bentPose(t, TX - 1.35, -0.3, 0.2, 1), y: 0, mood: 'worried', look: V(TX, 0.8, 3) }; p0.handL.y -= DY; p0.handR.y -= DY; }
  else if (t < T.meter12 + 0.6 && t < c[13]) { const g = go(t, T.meter12 - 0.4, T.meter12 + 0.6, TX - 1.35, CH.x - 0.5, 0.36); p0 = { ...bentPose(t, g.x, lerp(-0.3, -0.15, lin(t, T.meter12 - 0.4, T.meter12 + 0.6)), 0.6, 1), y: 0, walk: g.walk, phase: g.phase, stride: 0.36, mood: 'worried', look: V(g.x + 1, 0.8, 3) }; p0.handL.y -= DY; p0.handR.y -= DY; }
  else { const str = t >= c[15] ? 1 : prog(t, T.presion12, T.presion12 + 0.7); const sx = CH.x - 0.5;
    p0 = { x: sx, y: 0.06, z: -0.22, face: 0.2, crouch: 0.85, lean: 0.4 * (1 - str), handL: V(sx - 0.15, 0.5, 0.05), wL: 1 - str, handR: str > 0.5 ? V(sx + 0.38, 1.25 + 0.04 * Math.sin(t * 10), 0.1) : V(sx + 0.15, 0.5, 0.05), wR: 1, look: V(sx + 0.3, 1.0, 3),
      ...moodAt(t, [[0, 'worried'], [T.presion12 + 0.3, 'surprised'], [T.presion12 + 0.7, 'happy']]) }; }
  tw0.pose(alive({ blink: blinkAt(t, 1.2), ...p0 }, t, 1.6)); tw0.head.getWorldPosition(P.ht);
  k.glyphAt(okT, P.ht, 0.4, 0.15, t >= T.presion12 + 0.5 ? popIn(t, T.presion12 + 0.5, END + 1) : 0, 0.1 * Math.sin(t * 5));
  const g1 = go(t, c[11] - 0.1, T.cuatro, TX - 2.9, TX - 2.0, 0.4);
  tw1.pose(alive({ ...g1, z: -0.9, face: g1.walk > 0.5 ? 1.2 : 0.4, handR: V(g1.x + 0.25, 0.9, -0.55), wR: 0.4, mood: 'worried', blink: blinkAt(t, 0.2), look: V(TX - 1.3, 1.2, 0), squash: breathe(t, 3) }, t, 2.5));
}

function poseVein(t) {
  const on = t >= c[13] && t < c[14];
  [...cells, ...gas, ...kneeBubbles].forEach(m => { m.visible = on; });
  if (!on) { kneePain.forEach(m => { m.visible = false; }); return; }
  const fast = prog(t, T.rapido - 0.2, T.rapido + 0.3);
  vGauge.set(0.85 - 0.75 * fast + 0.01 * Math.sin(t * 25));
  const span = 10, x0 = VX - 4.5;
  cells.forEach(g => { const d = g.userData, u = ((t * d.sp * (1 - 0.5 * fast) + d.off) % span + span) % span; g.position.set(x0 + u, d.y + 0.05 * Math.sin(t * 2 + d.off), 0.0); g.rotation.z = t * 0.6 + d.off; });
  gas.forEach((m, i) => { const d = m.userData, u = ((t * d.sp * (1 - 0.7 * fast) + d.off) % span + span) % span; m.position.set(x0 + u, d.y + 0.06 * Math.sin(t * 3 + i), 0.2);
    const grow = 1 + 3.2 * prog(t, T.rapido + 0.05 + (i % 5) * 0.08, T.burbujas13 + 0.2 + (i % 5) * 0.08); m.scale.setScalar(grow * (1 + 0.06 * Math.sin(t * 9 + i))); });
  const kk = prog(t, T.burbujas13 + 0.3, T.cuerpo);
  kneeBubbles.forEach((m, i) => { const d = m.userData; m.position.set(KN.x + Math.cos(d.a + t * 0.8) * d.r * 1.4, KN.y + 0.12 + Math.sin(d.a + t * 0.8) * d.r * 0.5, KN.z + 0.25); S(m, kk * (1 + 0.15 * Math.sin(t * 7 + i))); });
  kneePain.forEach((m, i) => { const a = i / 4 * PI * 2 + 0.4; k.glyphAt(m, V(KN.x, KN.y + 0.1, KN.z), Math.cos(a) * 0.75, Math.sin(a) * 0.45, prog(t, T.cuerpo - 0.1, T.cuerpo + 0.2) * (0.7 + 0.3 * Math.sin(t * 12 + i)), t + i); });
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const shot0 = { t: 0, pos: [1.78, 3.9, 4.05], look: [1.66, 3.78, 0] };
const shotDown = { t: T.volvian - 0.05, pos: [1.8, DY + 0.9, 4.0], look: [1.7, DY + 0.75, 0] };
const shot16 = { t: T.eran - 0.15, pos: [1.9, DY - 0.2, 4.0], look: [1.8, DY - 0.32, 0] };
const shots = [
  shot0,
  { t: T.subir - 0.1, pos: [2.35, DY + 1.0, 4.4], look: [2.35, DY + 0.82, 0] },
  { t: T.doblaban + 0.05, pos: [2.32, DY + 0.95, 3.95], look: [2.35, DY + 0.75, 0.3] },
  { t: c[1], pos: [4.2, DY + 1.1, 4.4], look: [4.2, DY + 0.72, -0.3] },
  { t: T.morian - 0.35, pos: [7.15, DY + 1.0, 3.7], look: [7.15, DY + 0.62, -0.35], glide: true },
  { t: c[2], pos: [3.65, DY + 1.25, 3.5], look: [3.65, DY + 1.0, 0.4] },
  { t: T.pereza - 0.1, pos: [3.85, DY + 1.45, 2.35], look: [3.85, DY + 1.38, 0.6] },
  { t: T.manana - 0.1, pos: [3.1, DY + 1.25, 7.1], look: [3.1, DY + 0.95, 0.3] },
  { t: c[3], pos: [0.25, 2.25, 12.4], look: [0.25, 2.25, 0] },
  { t: T.caja - 0.25, pos: [-0.3, 1.0, 5.2], look: [-0.3, 0.92, 0] },
  { t: T.clavada - 0.1, pos: [-0.8, 0.85, 4.6], look: [-0.95, 0.6, 0] },
  { t: c[4], pos: [7.95, DY + 1.05, 3.9], look: [7.95, DY + 0.72, 0] },
  { t: T.presion4 - 0.1, pos: [3.1, 2.75, 6.3], look: [2.9, 2.55, 0] },
  { t: T.agua4 - 0.15, pos: [1.35, 0.7, 3.7], look: [1.55, 0.42, 0] },
  { t: c[5], pos: [-1.5, 1.5, 7.2], look: [-1.5, 1.1, 0] },
  { t: T.hombres - 0.35, pos: [-1.4, 0.8, 7.0], look: [-1.4, 0.45, 0], glide: true },
  { t: T.hombres - 0.2, pos: [7.4, DY + 1.0, 4.6], look: [7.4, DY + 0.72, 0] },
  { t: c[6], pos: [2.75, DY + 1.1, 6.8], look: [2.75, DY + 0.8, 0.5] },
  { t: T.dobleces - 0.3, pos: [4.0, DY + 1.1, 7.4], look: [4.0, DY + 0.8, 0.5], glide: true },
  { t: c[7], pos: [GX - 0.5, DY + 1.95, 4.4], look: [GX - 0.5, DY + 1.85, -1] },
  { t: T.quince - 0.15, pos: [HX0 + 0.85, DY + 1.55, 2.4], look: [HX0 + 0.85, DY + 1.45, -1.1] },
  { t: c[8], pos: [0.95, 2.95, 13.2], look: [0.95, 2.95, 0] },
  { t: T.abajo - 0.12, pos: [-0.55, 0.15, 4.3], look: [-0.55, 0.05, 0] },
  { t: T.mal - 0.25, pos: [-0.5, 0.17, 4.1], look: [-0.5, 0.07, 0], glide: true },
  { t: T.mal + 0.35, pos: [2.38, DY + 1.15, 4.6], look: [2.38, DY + 1.1, 0], glide: true },
  { t: c[9], pos: [BRD.x - 0.4, DY + 1.55, 3.4], look: [BRD.x - 0.4, DY + 1.45, -0.5] },
  { t: T.llaman - 0.25, pos: [12.6, DY + 1.25, 4.4], look: [12.6, DY + 1.0, 0] },
  { t: c[10], pos: [BK.x - 0.1, DY + 2.0, 3.0], look: [BK.x - 0.1, BK.y + 0.4, BK.z - 0.3] },
  { t: T.anotada - 0.1, pos: [BK.x + 0.32, DY + 1.75, 2.15], look: [BK.x + 0.32, BK.y, BK.z] },
  { t: T.enfermo - 0.1, pos: [2.2, DY + 0.75, 4.1], look: [2.1, DY + 0.55, 0] },
  shotDown,
  { t: T.iba - 0.3, pos: [1.35, 0.3, 4.1], look: [1.3, 0.15, 0] },
  { t: c[11], pos: [TX - 1.7, 1.45, 6.2], look: [TX - 1.7, 1.1, -1.5], cut: true },
  { t: T.cuatro - 0.35, pos: [BB.x, 1.45, 3.5], look: [BB.x, 1.32, -0.8] },
  { t: c[12], pos: [TX + 1.45, 1.3, 5.6], look: [TX + 1.75, 0.95, 0] },
  { t: T.meter12 - 0.4, pos: [TX + 1.9, 1.15, 5.2], look: [TX + 2.2, 0.9, 0] },
  { t: T.presion12 - 0.15, pos: [CH.x - 0.3, 1.1, 3.0], look: [CH.x - 0.3, 0.95, -0.2] },
  { t: c[13], pos: [VX, 2.25, 5.3], look: [VX, 2.25, 0], cut: true },
  { t: T.rapido - 0.2, pos: [VX + 0.4, 2.25, 4.0], look: [VX + 0.4, 2.2, 0] },
  { t: T.cuerpo - 0.25, pos: [KN.x, 2.55, 5.4], look: [KN.x, 2.4, 0], glide: true },
  { t: c[14], pos: [5.12, DY + 1.0, 3.5], look: [5.12, DY + 0.88, 0.4], cut: true },
  { t: T.destapa - 0.15, pos: [5.15, DY + 1.1, 3.2], look: [5.15, DY + 0.98, 0.6] },
  { t: T.explotan, pos: [5.1, DY + 1.5, 4.0], look: [5.1, DY + 1.4, 0.5] },
  { t: c[15], pos: [TX + 0.6, 1.05, 3.4], look: [CH.x - CL / 2 - 0.5, 0.95, 0.2], cut: true },
  { t: T.primera - 0.2, pos: [CH.x - 0.2, 1.3, 5.2], look: [CH.x - 0.4, 1.0, 0] },
  { t: c[16], pos: [4.78, DY + 1.2, 4.3], look: [4.78, DY + 1.0, 0.5], cut: true },
  shot16,
  { t: END + 0.5, pos: [2.2, DY + 1.0, 4.9], look: [2.2, DY + 0.82, 0], glide: true },
];
k.shots(shots, { push: 0.06 });
k.follow(t => t < c[11] || (t >= c[14] && t < c[15]) || t >= c[16] ? P.ho : t < c[13] || t >= c[15] ? P.ht : V(VX, 2.2, 0));

// =====================================================================================
// CARTELES (3 grandes, ninguno antes de 2,5 s)
// =====================================================================================
const multi = (o, size) => { Object.assign(o.el.style, { whiteSpace: 'pre', textAlign: 'center', lineHeight: '1.08', fontSize: size + 'px' }); return o; };
tag({ text: 'Capataz', at: () => P.hc, off: [170, -250], from: c[2] + 0.1, to: T.pereza - 0.2 });
tag({ text: 'Aire a presión', at: () => P.a.set(3.6, 3.2, -1.0), off: [-60, -300], from: T.aire4 - 0.05, to: T.agua4 - 0.2 });
tag({ text: 'Los dobleces', at: () => P.b.copy(P.ho), off: [-160, -280], from: T.dobleces - 0.1, to: c[7] - 0.1 });
tag({ text: 'Médico', at: () => P.hd, off: [-170, -240], from: T.medico, to: c[10] - 0.1 });
tag({ text: 'Ingeniero', at: () => P.he, off: [150, -250], from: T.ingeniero, to: T.camara12 + 0.6 });
multi(tag({ text: 'SOLO\nAL SUBIR', big: true, off: [540, 270], from: T.mal + 0.3, to: c[9] - 0.1 }), 92);
multi(tag({ text: 'BURBUJAS', big: true, off: [540, 300], from: T.burbujas13 - 0.05, to: c[14] - 0.1 }), 96);
multi(tag({ text: 'NUEVA YORK,\n1890', big: true, off: [540, 320], from: c[15] + 0.05, to: c[16] - 0.1 }), 84);

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0.0, 'splash', 0.22); sfx(T.subir - 0.05, 'clang', 0.35); sfx(T.doblaban + 0.05, 'thud', 0.55);
sfx(T.morian, 'hiss', 0.25);
sfx(T.caja, 'clang', 0.3); sfx(c[4], 'roll', 0.45); sfx(T.aire4, 'hiss', 0.5);
sfx(T.hondo - 0.2, 'roll', 0.4);
sfx(T.acortan + 0.05, 'tap', 0.6);
sfx(T.pista - 0.6, 'riser_to', 0.8); sfx(T.pista, 'boom', 0.45);
sfx(T.iba, 'pop', 0.5);
sfx(T.cuatro + 0.05, 'tap', 0.5);
for (let i = 0; i < 4; i++) sfx(T.ingeniero + 0.2 + i * 0.31, 'clang', 0.35);
sfx(T.presion12 - 0.2, 'hiss', 0.5);
sfx(T.burbujas13 - 0.5, 'riser_to', 0.7); sfx(T.burbujas13, 'boom', 0.35);
sfx(T.destapa, 'pop', 0.8); sfx(T.destapa + 0.05, 'hiss', 0.6); sfx(T.explotan, 'splash', 0.35);
sfx(c[15] + 0.05, 'thud', 0.5);
sfx(T.burbujas16 + 0.1, 'pop', 0.6);

k.run(t => {
  // toma 0: la cámara ya viaja hacia arriba junto al obrero (sin arranque desde el reposo)
  const yw = climbY(t, 2.95, DY, 0, T.subir - 0.05);
  shot0.pos[1] = yw + 0.95; shot0.look[1] = yw + 0.83;
  const yw16 = climbY(Math.max(t, shot16.t), DY - 1.5, DY, c[16], T.burbujas16 + 0.15);
  shot16.pos[1] = Math.min(yw16 + 0.95, DY + 0.9); shot16.look[1] = Math.min(yw16 + 0.83, DY + 0.75);
  const ywd = climbY(Math.max(t, shotDown.t), DY, -sink(t), T.volvian - 0.1, T.iba - 0.25);
  shotDown.pos[1] = ywd + 0.95; shotDown.look[1] = ywd + 0.8;
  poseRiver(t); poseTunnel(t); poseVein(t);
});
