// Episodio (misterios): el zumbido de Taos (Nuevo México). Una vecina oye un zumbido grave que casi nadie más oye.
// Decorados lado a lado en x:  0 DORMITORIO   40 PUEBLO del desierto   80 SALÓN de vecinos   120 CAMPO con científicos
//   160 CIUDAD con fábricas (Windsor, Canadá).  El final vuelve al DORMITORIO, igual que el cuadro 0 (loop).
//
// LISTA DE TOMAS (una cada 1,5-2 s, con su acción)
//  DORMITORIO  0.0 general: la vecina entera tapándose los oídos, ondas, el marido durmiendo con Z | 1.45 primer plano de su cara
//              2.9 detalle del marido dormido | 4.2 contrapicado de ella | 5.54 general alto, ondas | 7.2 medio, mira alrededor
//              8.5 ventana con luna y ella abajo
//  PUEBLO      9.63 general alto: adobes, tres vecinos con la mano en la oreja y uno que pasa tranquilo | 11.0 medio
//              12.3 contrapicado | 13.5 cara | 14.5 grupo | 15.36 camioneta con el motor encendido | 16.9 cara | 17.9 general
//  CAMPO       19.14 general: llegan los científicos | 20.4 micrófono de pértiga | 21.6 sensor | 22.78 caras | 23.9 pantalla
//              24.9 contrapicado | 26.0 cara | 26.9 pantalla plana con ✗ | 27.6 se miran y se encogen de hombros
//  SALÓN       28.07 tres vecinos con ondas distintas | 29.1 cara 1 | 30.0 contrapicado | 30.9 cara 2 | 31.86 mesa con sobres
//              33.1 general, vuelan sobres | 33.9 uno levanta la mano | 34.9 los otros lo miran | 35.71 pizarra con tres dibujos
//              36.6 oreja | 37.7 fábrica | 38.7 tubería | 39.7 científico duda | 40.3 vecinos con ?
//  CIUDAD      41.51 general con fábricas | 43.0 mujer con teléfono | 44.4 teléfonos suben | 45.3 cara | 46.59 zoom a la fábrica
//              47.8 humo | 49.0 cara que mira | 50.2 alivio | 50.9 general
//  DORMITORIO  51.67 (= cuadro 0) | 53.0 cara | 54.3 | 55.4 marido | 56.4 contrapicado
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills, lamp } from '/lib/decor.js';

const k = await setup('campanas', { sky: [[0, '#222f6a'], [0.5, '#6a55a0'], [1, '#e8967a']], light: { ambient: 1.4, sun: 1.15 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xd6dcff);
const BD = 0, PU = 40, RM = 80, SC = 120, CI = 160;

// ---------------- tiempos ----------------
const T = {
  vecina: at('vecina', 0), marido: at('marido', 0),
  zumb: at('zumbido', c[1]), nadie: at('nadie', c[1]),
  mexico: at('mexico', c[2]), desde: at('desde', c[2]), noventa: at('noventa', c[2]),
  motor: at('motor', c[3]), sobre: at('sobre', c[3]), madru: at('madrugada', c[3]),
  cientif: at('cientificos', c[4]), labs: at('laboratorios', c[4]), sens: at('sensores', c[4]),
  miden: at('miden', c[5]), vibr: at('vibraciones', c[5]), senal: at('senales', c[5]), nono: at('no', c[5] + 1.5), nada: at('nada', c[5]),
  raro: at('raro', c[6]), cada: at('cada', c[6]),
  ocho: at('ocho', c[7]), ciento: at('ciento', c[7]),
  oido: at('oido', c[8]), fabr: at('fabricas', c[8]), tub: at('tuberias', c[8]), pero8: at('pero', c[8]), conf: at('confirmo', c[8]),
  canada: at('canada', c[9]), noche9: at('noche', c[9]), veint: at('veintidos', c[9]),
  senalaron: at('senalaron', c[10]), apagar: at('apagar', c[10]), zumb10: at('zumbido', c[10]), detuvo: at('detuvo', c[10]),
  esta: at('esta', c[11]), taparse: at('taparse', c[11]), nadie11: at('nadie', c[11]), nada11: at('nada', c[11]),
};
const S = { bed1: [0, c[2]], pu: [c[2], c[4]], sc: [c[4], c[6]], rm: [c[6], c[9]], ci: [c[9], c[11]], bed2: [c[11], END + 9] };
const inS = (t, n) => t >= S[n][0] && t < S[n][1];

// ---------------- piezas comunes ----------------
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const BASIC = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
const G = k.glyphAt;
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
const qM = Array.from({ length: 4 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 3 }, () => k.glyph('!', '#ffd23a', 0.5));
const zz = Array.from({ length: 3 }, () => k.glyph('Z', '#cfe0ff', 0.4));
const smooth = x => x * x * (3 - 2 * x);

// ondas de sonido: anillos que salen de la cabeza (geometría de tamaño real: radio 0.5 m a escala 1)
function makeWaves(n = 3) {
  const rings = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.52, 40), BASIC(0xffffff, { transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  return (t, p, kk, hex, spd = 0.7, size = 1) => {
    rings.forEach((m, i) => {
      m.visible = kk > 0.02; if (!m.visible) return;
      const u = (((t * spd + i / n) % 1) + 1) % 1;
      m.position.set(p.x, p.y, p.z - 0.25); m.scale.setScalar((0.55 + 1.6 * u) * size);
      m.material.color.setHex(hex); m.material.opacity = 0.85 * (1 - u) * Math.min(1, kk);
    });
  };
}
const WV = [makeWaves(), makeWaves(), makeWaves(), makeWaves()];
const heads = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
const ears = (x, z, y = 1.42, s = 0.34) => ({ handL: V(x - s, y, z + 0.1), wL: 1, handR: V(x + s, y, z + 0.1), wR: 1 });
const lk = (x, y = 1.4) => V(x, y, 2.6);

// ---------------- personajes ----------------
const W = mk({ shirt: 0xd88aa8, hair: 0x6b3f22, detail: ['collar', 'buttons'] });
const H = mk({ shirt: 0x3f6aa8, hair: 0x23262d, mustache: true, detail: ['collar', 'stripes'] });
const N1 = mk({ shirt: 0xc8553d, hair: 0x6b4a2a, mustache: true, detail: ['collar', 'buttons'] });
const N2 = mk({ shirt: 0x3f8f6b, hair: 0xe0b050, detail: ['collar', 'buttons'] });
const N3 = mk({ shirt: 0x8a6bbf, hair: 0x23262d, detail: ['collar', 'apron'], trim: 0xf4f1e8 });
const S1 = mk({ shirt: 0xf4f1e8, hair: 0x9aa0a8, detail: ['collar', 'badge', 'buttons'], trim: 0xb9c2d0 });
const S2 = mk({ shirt: 0xe9eef5, hair: 0x15171c, mustache: true, detail: ['collar', 'badge', 'buttons'], trim: 0xb9c2d0 });
const C1 = mk({ shirt: 0x2f7fa0, hair: 0xb0602a, detail: ['collar', 'stripes'] });
const C2 = mk({ shirt: 0xe0a030, hair: 0x23262d, mustache: true, detail: ['collar', 'buttons'] });
const ALL = [W, H, N1, N2, N3, S1, S2, C1, C2];
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
k.walker({ toon: { shirt: 0xe0a030, hair: 0x23262d, detail: ['collar', 'buttons'] }, cx: PU, z: -1.5, speed: 0.7, off: 3, dir: 1 });
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0x9a6a3a, detail: ['collar'] }, cx: PU, z: -2.1, speed: 0.55, off: 8, dir: -1 });

// =====================================================================================
// DORMITORIO (x = 0): cama con el marido durmiendo, ventana con luna, lámpara
// =====================================================================================
surface(scene, tex.planks({ base: '#5b4f9a', line: '#3e3478', n: 9, seed: 5 }, 22, 3), 44, 12, BD, 6, -2.3);
surface(scene, tex.planks({ base: '#a8743f', line: '#6b4524', n: 8, seed: 2 }, 10, 7), 44, 30, BD, 0.004, 0, true);
block(scene, 0x35295f, BD - 22, BD + 22, 0, 0.7, -2.2, -2.35, 0.012);
{ const WX = BD + 0.2, WY = 2.75;                                                  // ventana con luna
  block(scene, 0xe8e0d0, WX - 0.9, WX + 0.9, WY - 1.0, WY + 1.0, -2.1, -2.2, 0.025);
  picture(scene, 1.6, 1.8, WX, WY, -2.09, (g, Wd, Hd) => {
    const gr = g.createLinearGradient(0, 0, 0, Hd); gr.addColorStop(0, '#16205a'); gr.addColorStop(1, '#4a5aa8'); g.fillStyle = gr; g.fillRect(0, 0, Wd, Hd);
    g.fillStyle = '#fff'; for (let i = 0; i < 20; i++) g.fillRect((i * 83) % Wd, (i * 47) % (Hd * 0.6), 3, 3);
    g.fillStyle = '#fff4c2'; g.beginPath(); g.arc(Wd * 0.7, Hd * 0.3, 34, 0, 7); g.fill();
    g.fillStyle = '#3a3a78'; g.beginPath(); g.moveTo(0, Hd); g.lineTo(0, Hd * 0.78); g.lineTo(Wd * 0.35, Hd * 0.62); g.lineTo(Wd * 0.7, Hd * 0.8); g.lineTo(Wd, Hd * 0.7); g.lineTo(Wd, Hd); g.fill();
    g.fillStyle = '#e8e0d0'; g.fillRect(Wd / 2 - 5, 0, 10, Hd); g.fillRect(0, Hd / 2 - 5, Wd, 10);
  }, 256);
  const cur = (s) => { const m = k.poly(scene, [[0, 0], [0.4, 0], [0.5, -1.9], [0, -1.9]].map(([x, y]) => [x * s, y]), 0xb5404f, 0.04); m.position.set(WX + s * 0.95, WY + 1.0, -2.07); };
  cur(1); cur(-1); }
picture(scene, 0.8, 0.8, BD - 1.9, 3.0, -2.12, (g, Wd, Hd) => {                      // reloj: las 3 de la mañana
  g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(Wd / 2, Hd / 2, Wd / 2 - 8, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.stroke(); g.lineWidth = 9;
  g.beginPath(); g.moveTo(Wd / 2, Hd / 2); g.lineTo(Wd / 2, 40); g.moveTo(Wd / 2, Hd / 2); g.lineTo(Wd / 2 - 45, Hd / 2 + 24); g.stroke(); });
picture(scene, 0.9, 0.7, BD + 2.6, 3.0, -2.12, (g, Wd, Hd) => { g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, Wd, Hd); g.fillStyle = '#e0a030'; g.beginPath(); g.moveTo(0, Hd); g.lineTo(Wd * 0.4, Hd * 0.3); g.lineTo(Wd * 0.8, Hd); g.fill(); g.lineWidth = 16; g.strokeStyle = '#6b4524'; g.strokeRect(0, 0, Wd, Hd); });
// cama (el marido queda semi hundido en ella: solo asoma la cabeza)
const BX = BD + 0.95;
block(scene, 0x6b4524, BX - 0.85, BX + 0.85, 0, 0.5, 0.1, -1.0, 0.02);
block(scene, 0x5a3a1c, BX - 0.9, BX + 0.9, 0, 1.75, -0.95, -1.1, 0.02);
block(scene, 0xf4f1e8, BX - 0.4, BX + 0.4, 0.5, 0.88, -0.62, -0.95, 0.02);          // almohada
block(scene, 0x3f8f9a, BX - 0.85, BX + 0.85, 0.5, 0.64, 0.06, -0.62, 0.02);           // frazada
block(scene, 0x2f7f8a, BX - 0.85, BX + 0.85, 0.5, 0.7, 0.07, 0.0, 0.015);
{ const lp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.4, 14), flat(0xffe9a3)), 0.012); lp.position.set(BD + 2.45, 1.0, -1.2); scene.add(lp);   // lámpara en la mesa de luz
  block(scene, 0x6b4524, BD + 2.1, BD + 2.8, 0, 0.8, -0.9, -1.5, 0.02);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.8, 28), BASIC(0xffe9a3, { transparent: true, opacity: 0.28 })); gl.position.set(BD + 2.45, 1.1, -1.25); scene.add(gl); }
{ const rug = new THREE.Mesh(new THREE.CircleGeometry(1.9, 36), new THREE.MeshLambertMaterial({ color: 0xb5404f })); rug.rotation.x = -PI / 2; rug.scale.y = 0.45; rug.position.set(BD - 0.3, 0.008, 0.4); scene.add(rug); }

// =====================================================================================
// PUEBLO del desierto (x = 40): casas de adobe, mesetas, cactus, luna, camioneta
// =====================================================================================
const sandTex = cvTex(512, 512, (g, Wd) => {
  g.fillStyle = '#d9a86a'; g.fillRect(0, 0, Wd, Wd);
  for (let i = 0; i < 80; i++) { g.fillStyle = i % 3 ? '#e6b97c' : '#c4915a'; const x = rnd() * Wd, y = rnd() * Wd, w = 20 + rnd() * 60; g.beginPath(); g.ellipse(x, y, w, 3 + rnd() * 6, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 90; i++) { g.fillStyle = '#b07f4a'; g.fillRect(rnd() * Wd, rnd() * Wd, 3, 3); }
});
sandTex.wrapS = sandTex.wrapT = THREE.RepeatWrapping; sandTex.repeat.set(9, 3);
for (const cx of [PU, SC, CI + 0]) if (cx !== CI) k.plane(scene, BASIC(0xffffff, { map: sandTex }), 44, 30, cx, 0, 0, true);
hills(scene, PU, -16, [[-8, 5.5, 0xb5654a], [-2, 4.2, 0xc9784f], [6, 6.0, 0xb5654a], [12, 4.0, 0xc9784f]]);
hills(scene, SC, -16, [[-8, 5.0, 0xb5654a], [0, 6.2, 0xc9784f], [9, 4.5, 0xb5654a]]);
{ const n = 500, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = PU - 25 + rnd() * 50; pos[i * 3 + 1] = 5.5 + rnd() * 12; pos[i * 3 + 2] = -22; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 3, sizeAttenuation: false })));
  for (let i = 0; i < n; i++) pos[i * 3] += SC - PU; const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.Points(g2, new THREE.PointsMaterial({ color: 0xffffff, size: 3, sizeAttenuation: false }))); }
for (const mx of [PU, SC, CI]) { const mo = new THREE.Mesh(new THREE.CircleGeometry(1.0, 30), BASIC(0xfff4c2)); mo.position.set(mx + 3.4, 11, -21); scene.add(mo); }
function adobe(x, z, w, h, col) {
  const d = 2.0;
  block(scene, col, x - w / 2, x + w / 2, 0, h, z + d / 2, z - d / 2, 0.03);
  block(scene, 0xa0603a, x - w / 2 - 0.08, x + w / 2 + 0.08, h, h + 0.16, z + d / 2 + 0.06, z - d / 2 - 0.06, 0.02);
  for (let i = 0; i < 3; i++) { const vg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), flat(0x6b4524)), 0.01); vg.rotation.z = PI / 2; vg.position.set(x + w / 2 + 0.2, h - 0.15, z + d / 2 - 0.3 - i * 0.7); scene.add(vg); }
  const nW = Math.max(1, Math.round(w / 1.6));
  for (let i = 0; i < nW; i++) { const wx = x + (i - (nW - 1) / 2) * 1.3 - 0.2; k.plane(scene, 0xffd36a, 0.46, 0.56, wx, h * 0.58, z + d / 2 + 0.02); k.stroke(scene, [[wx - 0.23, h * 0.58 - 0.28], [wx + 0.23, h * 0.58 - 0.28], [wx + 0.23, h * 0.58 + 0.28], [wx - 0.23, h * 0.58 + 0.28]], 0.045, true, z + d / 2 + 0.03); }
  k.plane(scene, 0x5a3418, 0.5, 0.95, x + w / 2 - 0.45, 0.48, z + d / 2 + 0.02);
}
const ADO = [0xd9a066, 0xe0b080, 0xc98a56, 0xe3bb8a];
for (let i = 0; i < 9; i++) adobe(PU - 12 + i * 3.1 + rnd() * 0.4, -2.2 - rnd() * 1.2, 2.6 + rnd() * 0.8, 2.3 + rnd() * 0.6, ADO[i % 4]);
function cactus(x, z, h = 1.6) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, h, 12), flat(0x4f9a5a)), 0.014); body.position.y = h / 2; g.add(body);
  const cap = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), flat(0x4f9a5a)), 0.014); cap.position.y = h; g.add(cap);
  for (const s of [-1, 1]) { const arm = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.55, 10), flat(0x4f9a5a)), 0.012); arm.position.set(s * 0.34, h * 0.62, 0); g.add(arm);
    const hz = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 10), flat(0x4f9a5a)), 0.012); hz.rotation.z = PI / 2; hz.position.set(s * 0.2, h * 0.4, 0); g.add(hz); }
}
cactus(PU - 2.6, -0.7, 1.8); cactus(PU + 2.2, -1.0, 1.4); cactus(PU + 4.0, -0.4, 1.9); cactus(PU - 4.5, -1.2, 1.5);
cactus(SC - 3.4, -1.4, 1.7); cactus(SC + 4.6, -1.1, 1.5);
// camioneta con el motor encendido (vibra y echa humo)
const truck = new THREE.Group(); truck.position.set(PU + 3.3, 0, -0.5); scene.add(truck);
{ block(truck, 0xc0392b, -1.1, 1.1, 0.3, 0.85, 0.45, -0.45); block(truck, 0xa93226, 0.1, 1.05, 0.85, 1.35, 0.42, -0.42); block(truck, 0x7a2018, -1.1, 0.05, 0.85, 0.98, 0.45, -0.45, 0.014);
  k.plane(truck, 0xcfeaf7, 0.3, 0.38, 0.35, 1.08, 0.435); k.plane(truck, 0xcfeaf7, 0.3, 0.38, 0.75, 1.08, 0.435);
  k.wheel(truck, -0.65, 0.3, 0.46, 0.3); k.wheel(truck, 0.7, 0.3, 0.46, 0.3);
  const hl = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), BASIC(0xfff2a8)); hl.position.set(1.11, 0.62, 0.3); hl.rotation.y = PI / 2; truck.add(hl);
  const pipe = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8), flat(0x6b7280)), 0.01); pipe.position.set(-1.0, 1.15, -0.3); truck.add(pipe); }
const exhaust = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), BASIC(0xdfe3ea, { transparent: true })); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// SALÓN de vecinos (x = 80): pared de ladrillo, mesa con sobres, pizarra con tres dibujos
// =====================================================================================
surface(scene, tex.bricks({ base: '#c9a07a', mortar: '#9a7552', rows: 9, cols: 4 }, 12, 3.4), 44, 12, RM, 6, -2.1);
surface(scene, tex.tiles({ base: '#9aa5b4', line: '#738093', n: 3 }, 14, 10), 44, 30, RM, 0.004, 0, true);
block(scene, 0x4a3222, RM - 22, RM + 22, 0, 0.5, -2.0, -2.15, 0.012);
picture(scene, 1.1, 0.8, RM - 3.3, 2.7, -2.02, (g, Wd, Hd) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, Wd, Hd); g.fillStyle = '#8fc48a'; g.fillRect(Wd * 0.1, Hd * 0.15, Wd * 0.45, Hd * 0.6); g.fillStyle = '#9fd0ea'; g.fillRect(Wd * 0.55, Hd * 0.3, Wd * 0.35, Hd * 0.5); g.fillStyle = '#c8443a'; g.beginPath(); g.arc(Wd * 0.4, Hd * 0.45, 16, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#1e1428'; g.strokeRect(0, 0, Wd, Hd); });
picture(scene, 0.8, 0.8, RM + 4.6, 2.7, -2.02, (g, Wd, Hd) => { g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(Wd / 2, Hd / 2, Wd / 2 - 8, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(Wd / 2, Hd / 2); g.lineTo(Wd / 2, 40); g.moveTo(Wd / 2, Hd / 2); g.lineTo(Wd / 2 + 40, Hd / 2 + 20); g.stroke(); });
block(scene, 0x6b4524, RM - 3.4, RM + 3.4, 0.5, 0.58, -1.6, -1.95, 0.012);   // repisa
const BOARD = [RM - 1.0, RM + 0.45, RM + 1.9];
const boardBlock = block(scene, 0xcfd6de, BOARD[0] - 0.75, BOARD[2] + 0.75, 1.3, 3.5, -1.95, -2.05, 0.025);
function boardPic(x, paint) { const p = picture(scene, 1.2, 1.7, x, 2.45, -1.92, paint, 256); p.visible = false; return p; }
const picEar = boardPic(BOARD[0], (g, Wd, Hd) => { g.fillStyle = '#fff'; g.fillRect(0, 0, Wd, Hd);
  g.fillStyle = '#f2c9a4'; g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.beginPath(); g.ellipse(Wd / 2, Hd * 0.45, Wd * 0.27, Hd * 0.33, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(Wd / 2 + 6, Hd * 0.45, Wd * 0.12, Hd * 0.18, 0, 0, 7); g.stroke();
  g.strokeStyle = '#d63c3c'; g.lineWidth = 12; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(Wd / 2, Hd * 0.45, Wd * 0.38 + i * 22, -0.55, 0.55); g.stroke(); }
  g.lineWidth = 10; g.strokeStyle = '#1e1428'; g.strokeRect(0, 0, Wd, Hd); });
const picFab = boardPic(BOARD[1], (g, Wd, Hd) => { g.fillStyle = '#bfe0f5'; g.fillRect(0, 0, Wd, Hd);
  g.fillStyle = '#7a8594'; g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.fillRect(Wd * 0.1, Hd * 0.55, Wd * 0.8, Hd * 0.35); g.strokeRect(Wd * 0.1, Hd * 0.55, Wd * 0.8, Hd * 0.35);
  for (const x of [0.22, 0.5, 0.74]) { g.fillStyle = '#c8443a'; g.fillRect(Wd * x, Hd * 0.2, 36, Hd * 0.35); g.strokeRect(Wd * x, Hd * 0.2, 36, Hd * 0.35); g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(Wd * x + 18, Hd * 0.13, 22, 0, 7); g.fill(); }
  g.fillStyle = '#ffd36a'; for (let i = 0; i < 4; i++) g.fillRect(Wd * (0.18 + i * 0.19), Hd * 0.68, 22, 22); g.strokeRect(0, 0, Wd, Hd); });
const picPipe = boardPic(BOARD[2], (g, Wd, Hd) => { g.fillStyle = '#e9d9a8'; g.fillRect(0, 0, Wd, Hd);
  g.fillStyle = '#7c828c'; g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.fillRect(0, Hd * 0.45, Wd, 48); g.strokeRect(0, Hd * 0.45, Wd, 48);
  g.fillRect(Wd * 0.4, Hd * 0.45, 40, Hd * 0.35); g.strokeRect(Wd * 0.4, Hd * 0.45, 40, Hd * 0.35);
  g.fillStyle = '#d63c3c'; g.beginPath(); g.arc(Wd * 0.42, Hd * 0.82, 30, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffd23a'; g.font = '800 70px Montserrat'; g.textAlign = 'center'; g.fillText('GAS', Wd / 2, Hd * 0.3); g.strokeText('GAS', Wd / 2, Hd * 0.3); g.strokeRect(0, 0, Wd, Hd); });
const TBX = RM + 3.2;                                                                   // mesa con la pila de sobres
block(scene, 0x7a4b2a, TBX - 0.9, TBX + 0.9, 0, 0.72, 0.9, -0.5, 0.02); block(scene, 0x9a6638, TBX - 1.0, TBX + 1.0, 0.72, 0.8, 1.0, -0.6, 0.02);
for (let i = 0; i < 6; i++) block(scene, 0xf6f2e4, TBX - 0.35 + (i % 2) * 0.03, TBX + 0.35 + (i % 2) * 0.03, 0.8 + i * 0.05, 0.85 + i * 0.05, 0.5, 0.1, 0.01);
const env = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), BASIC(0xf6f2e4)); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// CAMPO de los científicos (x = 120): micrófonos, sensores, pantalla, camioneta
// =====================================================================================
const mast = new THREE.Group(); scene.add(mast);
function mic(x, z, hh = 1.2) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  for (const [dx, dz] of [[-0.3, 0.2], [0.3, 0.2], [0, -0.3]]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, hh, 8), flat(0x2b2f3a)), 0.008); l.position.set(dx * 0.5, hh / 2, dz * 0.5); l.rotation.set(dz * 0.4, 0, -dx * 0.4); g.add(l); }
  const tip = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), flat(0x8c8f99)), 0.012); tip.scale.set(1, 1.5, 1); tip.position.y = hh + 0.1; g.add(tip);
  return g;
}
mic(SC - 3.0, -0.3); mic(SC + 3.2, -0.6, 1.4); mic(SC - 1.9, -1.2, 1.0);
const SCR = [SC + 2.1, 1.75];                                                           // pantalla con barras
block(scene, 0x5a3a22, SC + 1.3, SC + 3.0, 0, 0.8, -0.5, -1.4, 0.02); block(scene, 0x7a4b2a, SC + 1.2, SC + 3.1, 0.8, 0.88, -0.4, -1.5, 0.02);
block(scene, 0x1b1f2a, SCR[0] - 0.85, SCR[0] + 0.85, SCR[1] - 0.55, SCR[1] + 0.55, -0.9, -1.0, 0.025); block(scene, 0x2b2f3a, SCR[0] - 0.1, SCR[0] + 0.1, 0.88, SCR[1] - 0.55, -0.92, -0.98, 0.01);
k.plane(scene, 0x06121e, 1.55, 0.95, SCR[0], SCR[1], -0.89);
const bars = Array.from({ length: 28 }, (_, i) => { const g = new THREE.PlaneGeometry(0.04, 1); g.translate(0, 0.5, 0); const m = new THREE.Mesh(g, BASIC(0x4af0a0)); m.position.set(SCR[0] - 0.7 + i * 0.054, SCR[1] - 0.2, -0.88); scene.add(m); return m; });
k.plane(scene, 0x2f6f5a, 1.5, 0.02, SCR[0], SCR[1] - 0.2, -0.885);
const crossA = k.plane(scene, 0xff3a3a, 1.2, 0.14, SCR[0], SCR[1], -0.87); crossA.rotation.z = 0.75; const crossB = k.plane(scene, 0xff3a3a, 1.2, 0.14, SCR[0], SCR[1], -0.87); crossB.rotation.z = -0.75;
const geo = new THREE.Group(); geo.position.set(SC + 0.1, 0, 1.0); scene.add(geo);
{ const sp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 8), flat(0xd9a441)), 0.01); sp.rotation.x = PI; sp.position.y = 0.15; geo.add(sp); block(geo, 0x23262d, -0.12, 0.12, 0.3, 0.46, 0.12, -0.12, 0.01); }
const dishG = new THREE.Group(); dishG.position.set(SC - 2.7, 0, -1.4); scene.add(dishG);
{ block(dishG, 0x8a929c, -0.05, 0.05, 0, 1.5, 0.05, -0.05, 0.012);
  const dish = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.25, 20, 1, true), flat(0xdfe3ea, { side: THREE.DoubleSide })), 0.015); dish.rotation.x = -PI / 2 + 0.3; dish.position.y = 1.6; dishG.add(dish); dishG.userData.dish = dish; }
const van = new THREE.Group(); van.position.set(SC + 5.0, 0, -1.6); scene.add(van);
{ block(van, 0xf4f1e8, -1.1, 1.1, 0.3, 1.6, 0.5, -0.5); block(van, 0x2f6fcf, -1.1, 1.1, 0.7, 0.9, 0.52, -0.52, 0.01); k.plane(van, 0xcfeaf7, 0.5, 0.35, 0.7, 1.2, 0.505); k.wheel(van, -0.65, 0.3, 0.52, 0.3); k.wheel(van, 0.65, 0.3, 0.52, 0.3); }

// =====================================================================================
// CIUDAD con fábricas (x = 160): río, orilla de enfrente con chimeneas, casas
// =====================================================================================
k.plane(scene, 0x6fa86a, 44, 30, CI, 0.001, 0, true);
k.plane(scene, 0x3f7fb8, 44, 5, CI, 0.004, -3.8, true);
for (let i = 0; i < 16; i++) k.plane(scene, 0x8fc4ee, 1.2, 0.06, CI - 9 + i * 1.3 + (i % 3) * 0.2, 0.012, -3.2 - (i % 4) * 0.5, true);
k.plane(scene, 0x8f9a8a, 44, 14, CI, 0.002, -9.5, true);
for (let i = 0; i < 6; i++) { const w = 2.0 + rnd() * 1.4; block(scene, [0x8a929c, 0x9aa2ae, 0x7a828e][i % 3], CI - 8 + i * 3.2, CI - 8 + i * 3.2 + w, 0, 1.6 + rnd() * 1.3, -6.5, -9.0, 0.03); }
const FW = [];
for (let i = 0; i < 4; i++) { const x = CI - 5.0 + i * 3.0; for (let j = 0; j < 3; j++) { const wn = k.plane(scene, 0xffd36a, 0.3, 0.3, x + 0.6 + (j - 1) * 0.55, 1.0, -6.45); FW.push(wn); } }
const CHIM = [CI - 3.4, CI + 0.2, CI + 3.6];
for (const x of CHIM) { const ch = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.65, 4.8, 14), flat(0xb5654a)), 0.02); ch.position.set(x, 2.4, -7.5); scene.add(ch);
  for (const y of [1.2, 2.7, 4.0]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.6, 0.5, 14), BASIC(0xf4f1e8)); st.position.set(x, y, -7.5); scene.add(st); } }
const smoke = Array.from({ length: 18 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), BASIC(0xdfe3ea, { transparent: true })); m.userData = { ch: i % 3, ph: Math.floor(i / 3) / 6 }; scene.add(m); return m; });
for (let i = 0; i < 4; i++) { const hx = CI - 6.5 + i * 4.4; block(scene, [0xe3bb8a, 0xd9a066, 0xc9d9e8, 0xe0c0a0][i], hx - 1.0, hx + 1.0, 0, 1.7, -1.6, -3.2, 0.03);
  k.plane(scene, 0xffd36a, 0.5, 0.55, hx - 0.3, 1.0, -1.58); k.plane(scene, 0xffd36a, 0.5, 0.55, hx + 0.5, 1.0, -1.58);
  block(scene, 0x8f3a3a, hx - 1.1, hx + 1.1, 1.7, 2.1, -1.5, -3.3, 0.02); }
lamp(scene, CI - 2.4, -0.6); lamp(scene, CI + 2.6, -0.6);
const cityMoon = new THREE.Mesh(new THREE.CircleGeometry(0.01, 8), BASIC(0xffffff)); cityMoon.visible = false; scene.add(cityMoon);
// teléfonos que suben (las denuncias)
const phones = Array.from({ length: 14 }, (_, i) => { const g = new THREE.Group(); block(g, 0x23262d, -0.08, 0.08, -0.14, 0.14, 0.015, -0.015, 0.006); k.plane(g, 0x8fe0ff, 0.11, 0.2, 0, 0, 0.018); g.visible = false; g.userData = { a: (i * 2.399) % 6.283, r: 0.4 + (i % 5) * 0.28, d: i * 0.06 }; scene.add(g); return g; });

// ---------------- cuadro ----------------
function frame(t) {
  ALL.forEach(x => { x.root.visible = false; });
  qM.concat(bang, zz).forEach(m => { m.visible = false; });
  WV.forEach((w, i) => w(t, V(0, 0, 0), 0, 0xffffff));
  const A = inS(t, 'bed1') || inS(t, 'bed2');
  // ======== DORMITORIO ========
  if (A) {
    const second = inS(t, 'bed2');
    const wvk = second ? popIn(t, c[11] + 0.05, END + 9, 0.2) : 1;
    const look = t < T.nadie + 0.3 || second ? lk(BD + 0.3, 1.45) : lk(BD + 0.2, 2.4);
    const wp = { x: BD - 0.45, z: 0.45, face: 0.22, ...ears(BD - 0.45, 0.45), look, tilt: 0.08 * Math.sin(t * 7) * (1 - 0.5 * (second ? 0 : 0)), y: hop(t, second ? c[11] + 0.1 : 0.2, 0.08),
      ...(second ? moodAt(t, [[c[11], 'worried'], [T.taparse, 'effort']]) : moodAt(t, [[0, 'worried'], [T.zumb, 'effort'], [T.nadie, 'surprised']])) };
    show(W, wp, t, 1);
    show(H, { x: BX, z: -0.42, y: -0.43, face: -0.05, blink: 1, tilt: 0.25 + 0.03 * Math.sin(t * 1.4), mood: 'neutral', look: V(BX, 0.8, 3) }, t, 2);
    W.head.getWorldPosition(heads[0]); H.head.getWorldPosition(heads[1]);
    WV[0](t, heads[0], wvk, 0xbfe0ff, 0.8, 1.0); WV[1](t, heads[0], wvk, 0x8fc4ff, 0.8, 1.45);
    zz.forEach((m, i) => { const u = (((t * 0.55 + i / 3) % 1) + 1) % 1; G(m, V(heads[1].x + 0.25, heads[1].y + 0.3 + u * 0.6, heads[1].z), 0.15 * Math.sin(u * 6), 0, Math.sin(u * PI) * 0.95); });
    if (!second) { G(qM[0], heads[0], 0.05, 0.62, popIn(t, T.nadie - 0.05, c[2] - 0.15) * 0.8, 0.1 * Math.sin(t * 6)); }
  }
  // ======== PUEBLO ========
  const pu = inS(t, 'pu');
  truck.visible = pu; truck.position.y = pu ? 0.012 * Math.sin(t * 38) : 0; truck.position.x = PU + 3.3 + (pu ? 0.006 * Math.sin(t * 31) : 0);
  exhaust.forEach((m, i) => { const u = (((t * 1.4 + i / 5) % 1) + 1) % 1; m.visible = pu && t >= c[3] - 0.6; m.position.set(PU + 3.3 - 1.0 - u * 0.5, 1.45 + u * 1.0, -0.8); m.scale.setScalar(0.6 + u * 1.4); m.material.opacity = 0.8 * (1 - u); });
  if (pu) {
    const hum = popIn(t, c[2] + 0.4, c[4] + 5, 0.3), b = (n, d) => 0.5 + 0.5 * Math.sin(t * 3 + n);
    show(N1, { x: PU - 0.95, z: 0.4, face: 0.3, ...ears(PU - 0.95, 0.4, 1.42, 0.3), handR: V(PU - 0.95 + 0.3, 1.42, 0.5), look: lk(PU - 0.9), ...moodAt(t, [[S.pu[0], 'neutral'], [T.mexico, 'worried'], [T.motor, 'effort']]), y: hop(t, T.noventa, 0.1) }, t, 1);
    show(N2, { x: PU + 0.1, z: 0.1, face: -0.1, ...ears(PU + 0.1, 0.1, 1.42, 0.3), handR: V(PU + 0.1 + 0.3, 1.42, 0.2), look: lk(PU + 0.1), ...moodAt(t, [[S.pu[0], 'neutral'], [T.mexico + 0.3, 'worried'], [T.motor + 0.2, 'effort']]) }, t, 2);
    show(N3, { x: PU + 1.05, z: 0.45, face: -0.3, ...ears(PU + 1.05, 0.45, 1.42, 0.3), look: lk(PU + 1.0), ...moodAt(t, [[S.pu[0], 'neutral'], [T.desde, 'worried'], [T.sobre, 'effort']]), y: hop(t, T.desde + 0.2, 0.1) }, t, 3);
    N1.head.getWorldPosition(heads[0]); N2.head.getWorldPosition(heads[1]); N3.head.getWorldPosition(heads[2]);
    WV[0](t, heads[0], hum, 0xbfe0ff, 0.75, 0.9); WV[1](t, heads[1], hum, 0xffd9a0, 0.6, 0.9); WV[2](t, heads[2], hum, 0xb8ffc8, 0.9, 0.9);
    G(qM[0], heads[1], 0.1, 0.62, popIn(t, T.noventa, T.motor - 0.2) * 0.8, 0.1 * Math.sin(t * 6));
    G(qM[1], heads[2], 0.1, 0.62, popIn(t, T.sobre, c[4] - 0.2) * 0.8, 0.1 * Math.sin(t * 6 + 1));
  }
  // ======== CAMPO ========
  const sc = inS(t, 'sc');
  dishG.userData.dish.rotation.z = sc ? 0.6 * Math.sin(t * 1.5) : 0;
  geo.position.y = sc ? 0.01 * Math.sin(t * 40) * win(t, T.vibr - 0.3, T.senal, 0.2) : 0;
  if (sc) {
    const a1 = go(t, c[4] + 0.0, c[4] + 1.0, SC - 1.0, SC - 0.55), a2 = go(t, c[4] + 0.1, c[4] + 1.1, SC + 1.0, SC + 0.5);
    const arrived = t > c[4] + 1.15;
    const sweep = 0.25 * Math.sin(t * 1.3);
    show(S1, { ...a1, z: 0.4, face: arrived ? 0.35 : a1.face, look: arrived ? lk(SC - 0.7, 2.2) : a1.look, handR: V(SC - 0.55 + 0.5, 2.0 + 0.15 * sweep, 0.55), wR: 1, handL: V(SC - 0.55 + 0.3, 1.5, 0.55), wL: 1,
      ...moodAt(t, [[c[4], 'happy'], [T.sens, 'neutral'], [c[5] + 0.4, 'effort'], [T.nono, 'worried']]), y: hop(t, T.labs, 0.08) }, t, 4);
    show(S2, { ...a2, z: 0.3, face: arrived ? -0.35 : a2.face, look: arrived ? lk(SC + 0.5, 1.5) : a2.look, handR: V(SC + 0.5 + 0.4, 1.25 + 0.05 * Math.sin(t * 9), 0.45), wR: arrived ? 1 : 0,
      ...moodAt(t, [[c[4], 'happy'], [T.sens, 'neutral'], [T.miden, 'effort'], [T.nono, 'worried']]) }, t, 5);
    if (arrived) { S1.root.position.x = S1.root.position.x; }
    S1.head.getWorldPosition(heads[0]); S2.head.getWorldPosition(heads[1]);
    // pantalla: ruido bajo y parejo; sin picos que coincidan
    const flat0 = t >= T.nono - 0.1;
    bars.forEach((b, i) => { const h = 0.04 + (flat0 ? 0.01 : 0.07) * Math.abs(Math.sin(i * 0.9 + t * 7)) + (flat0 ? 0 : 0.07 * Math.abs(Math.sin(i * 0.4 + t * 12))); b.scale.y = h; b.visible = true; b.material.color.setHex(h > 0.14 ? 0xffe14a : 0x4af0a0); });
    crossA.visible = crossB.visible = t >= T.nada - 0.1; const cp = back(lin(t, T.nada - 0.1, T.nada + 0.25)); crossA.scale.setScalar(Math.max(cp, 0.001)); crossB.scale.setScalar(Math.max(cp, 0.001));
    G(qM[0], heads[0], 0.1, 0.62, popIn(t, T.nono + 0.4, c[6] - 0.1) * 0.8, 0.1 * Math.sin(t * 6)); G(qM[1], heads[1], 0.1, 0.62, popIn(t, T.nono + 0.6, c[6] - 0.1) * 0.8, 0.1 * Math.sin(t * 6 + 1));
  } else { crossA.visible = crossB.visible = false; bars.forEach(b => { b.visible = false; }); }
  // ======== SALÓN ========
  const rm = inS(t, 'rm');
  boardBlock.visible = rm && t >= c[8] + 0.2;
  const PT = [T.oido - 0.7, T.fabr - 0.4, T.tub - 0.4]; picEar.visible = rm && t >= PT[0]; picFab.visible = rm && t >= PT[1]; picPipe.visible = rm && t >= PT[2];
  [picEar, picFab, picPipe].forEach((p, i) => { const t0 = PT[i]; if (p.visible) p.scale.setScalar(Math.max(back(lin(t, t0, t0 + 0.35)), 0.001)); });
  env.forEach((m, i) => { const t0 = T.ocho - 0.3 + i * 0.12, u = (t - t0) / 1.3; m.visible = rm && u > 0 && u < 1; if (!m.visible) return; m.position.set(TBX - 0.2 - u * 3.4 + i * 0.05, 0.95 + 1.6 * Math.sin(u * PI * 0.8) + 0.05 * i, 0.55); m.rotation.z = u * 5 + i; });
  if (rm) {
    const dist = win(t, c[6], c[7], 0.3), raise = win(t, T.ciento - 0.1, c[8] - 0.2, 0.2);
    const k1 = rm && t < c[7] ? 1 : popIn(t, c[7], c[8], 0.3) * 0 + (t < c[8] ? 1 : 0), ring = t < c[8] ? 1 : 0;
    const x1 = RM - 1.0, x2 = RM + 0.1, x3 = RM + 1.15;
    const toBoard = t >= c[8] ? 1 : 0, lookB = x => V(x + 0.2, 2.2, 2.6);
    show(N1, { x: x1, z: 0.4, face: 0.3, ...(t < T.ciento - 0.2 ? ears(x1, 0.4, 1.42, 0.3) : { handR: V(x1 + 0.3, 2.0 + 0.04 * Math.sin(t * 8), 0.5), wR: raise, handL: V(x1 - 0.32, 1.42, 0.5), wL: t < c[8] ? 1 : 0 }), look: toBoard ? lookB(x1) : lk(x1),
      ...moodAt(t, [[S.rm[0], 'worried'], [T.cada, 'effort'], [T.ocho, 'neutral'], [T.ciento, 'surprised'], [c[8], 'neutral'], [T.pero8, 'worried']]), y: hop(t, T.ciento, 0.12) }, t, 1);
    show(N2, { x: x2, z: 0.1, face: -0.1, ...(t < c[7] ? ears(x2, 0.1, 1.42, 0.3) : { handL: talk(t, x2, 0.1, -1, 2), wL: t < c[8] ? 0.7 : 0.2, handR: V(x2 + 0.2, 1.1, 0.4), wR: 0.4 }), look: toBoard ? lookB(x2) : t >= c[7] && t < c[8] ? V(x1, 1.9, 2.6) : lk(x2),
      ...moodAt(t, [[S.rm[0], 'worried'], [T.cada, 'effort'], [c[7], 'surprised'], [c[8], 'neutral'], [T.pero8, 'worried']]) }, t, 2);
    show(N3, { x: x3, z: 0.45, face: -0.3, ...(t < c[7] ? ears(x3, 0.45, 1.42, 0.3) : { handL: V(x3 - 0.4, 1.1, 0.5), wL: 0.8, handR: V(x3 + 0.35, 1.15, 0.5), wR: t < c[8] ? 0.8 : 0.2 }), look: toBoard ? lookB(x3) : t >= c[7] && t < c[8] ? V(x1, 1.9, 2.6) : lk(x3),
      ...moodAt(t, [[S.rm[0], 'worried'], [T.cada, 'effort'], [c[7], 'surprised'], [c[8], 'neutral'], [T.pero8, 'worried']]), y: hop(t, T.cada + 0.2, 0.1) }, t, 3);
    show(S1, { x: RM + 3.0, z: 0.35, face: -0.5, look: toBoard ? V(BOARD[1], 2.4, 2.6) : lk(RM + 2.0), handL: talk(t, RM + 3.0, 0.35, -1, 1), wL: t >= c[8] && t < T.conf ? 0.8 : 0, handR: V(RM + 3.4, 1.1, 0.45), wR: t >= T.conf - 0.3 ? 1 : 0,
      ...moodAt(t, [[S.rm[0], 'neutral'], [T.conf - 0.4, 'worried']]) }, t, 4);
    S1.root.visible = t >= c[8] - 0.2;
    N1.head.getWorldPosition(heads[0]); N2.head.getWorldPosition(heads[1]); N3.head.getWorldPosition(heads[2]);
    const rk = ring * popIn(t, c[6] + 0.05, c[8], 0.3);
    WV[0](t, heads[0], rk, 0xff9a4a, 0.4, 1.35); WV[1](t, heads[1], rk, 0x6ad0ff, 1.15, 0.8); WV[2](t, heads[2], rk, 0xc890ff, 0.7, 1.05);
    if (t >= T.pero8 - 0.1) { G(qM[0], heads[0], 0.0, 0.62, popIn(t, T.pero8, c[9] - 0.2) * 0.8, 0.1 * Math.sin(t * 6)); G(qM[1], heads[1], 0.0, 0.62, popIn(t, T.pero8 + 0.2, c[9] - 0.2) * 0.8, 0.1 * Math.sin(t * 6 + 1)); G(qM[2], heads[2], 0.0, 0.62, popIn(t, T.pero8 + 0.4, c[9] - 0.2) * 0.8, 0.1 * Math.sin(t * 6 + 2)); }
    G(bang[0], heads[0], 0.2, 0.62, popIn(t, T.ciento, T.ciento + 1.2) * 0.8, 0.1 * Math.sin(t * 7));
  }
  // ======== CIUDAD ========
  const ci = inS(t, 'ci');
  const off = t >= T.apagar;                                           // se apagan los altos hornos
  FW.forEach((w, i) => { w.visible = ci && !(off && t >= T.apagar + 0.1 * (i % 4)); });
  smoke.forEach((m, i) => { const d = m.userData, u = (((t * 0.32 + d.ph) % 1) + 1) % 1, on = ci && (!off || u < (1 - prog(t, T.apagar, T.apagar + 1.4)) * 0 + 0) ; const fade = ci ? (off ? Math.max(0, 1 - prog(t, T.apagar, T.apagar + 1.3)) : 1) : 0;
    m.visible = fade > 0.02; m.position.set(CHIM[d.ch] + 0.6 * u + 0.1 * Math.sin(t * 2 + i), 5.1 + u * 2.6, -7.4); m.scale.setScalar(0.55 + u * 1.2); m.material.opacity = 0.75 * (1 - u) * fade; });
  phones.forEach((p, i) => { const d = p.userData, u = (t - (T.canada - 0.1 + d.d + 0.4)) / 1.8, on = ci && u > 0 && u < 1 && t < c[10]; p.visible = on; if (!on) return;
    p.position.set(CI + 0.1 + Math.sin(d.a) * d.r * 1.6 * u * 1.3, 1.8 + u * 2.4 + Math.cos(d.a) * 0.3 * u, 0.4); p.rotation.z = 0.5 * Math.sin(u * 8 + i); p.scale.setScalar(Math.max(back(clamp01(u * 5)), 0.001) * (1 - prog(u, 0.8, 1))); });
  if (ci) {
    const relief = prog(t, T.zumb10, T.detuvo), ear = 1 - prog(t, T.apagar + 0.4, T.detuvo + 0.2);
    const wk = popIn(t, c[9] + 0.3, T.detuvo + 0.2, 0.3) * (t >= T.detuvo ? 0 : 1);
    show(C1, { x: CI - 0.75, z: 0.4, face: 0.3, handR: V(CI - 0.75 + 0.28, 1.45, 0.45), wR: t < c[10] ? 1 : ear, handL: ear > 0.05 && t >= c[10] ? V(CI - 0.75 - 0.32, 1.42, 0.5) : V(CI - 0.75 - 0.3, 1.1, 0.4), wL: t >= c[10] ? ear : 0.5,
      look: t >= c[10] ? V(CI + 0.2, 3.0, 4) : lk(CI - 0.7), ...moodAt(t, [[S.ci[0], 'worried'], [T.canada, 'effort'], [T.apagar + 0.5, 'surprised'], [T.zumb10 + 0.2, 'happy']]), y: hop(t, T.veint, 0.1) + hop(t, T.detuvo, 0.12) }, t, 1);
    show(C2, { x: CI + 0.85, z: 0.35, face: -0.3, ...(t < T.apagar + 0.2 ? ears(CI + 0.85, 0.35, 1.42, 0.3) : { handL: V(CI + 0.85 - 0.5, 1.7, 0.45), wL: win(t, T.detuvo - 0.2, c[11] - 0.1, 0.2), handR: V(CI + 0.85 + 0.35, 1.1, 0.4), wR: 0.4 }),
      look: t >= c[10] ? V(CI + 0.3, 3.0, 4) : lk(CI + 0.8), ...moodAt(t, [[S.ci[0], 'worried'], [T.veint, 'surprised'], [T.apagar + 0.5, 'surprised'], [T.zumb10 + 0.2, 'happy']]), y: hop(t, T.veint + 0.2, 0.1) + hop(t, T.detuvo + 0.1, 0.12) }, t, 2);
    C1.head.getWorldPosition(heads[0]); C2.head.getWorldPosition(heads[1]);
    const wvc = (t < T.zumb10 ? 1 : 1 - prog(t, T.apagar + 0.2, T.detuvo)) * popIn(t, c[9] + 0.2, c[11] - 0.1, 0.3);
    WV[0](t, heads[0], wvc, 0xbfe0ff, 0.8, 0.95); WV[1](t, heads[1], wvc, 0xffd9a0, 0.7, 0.95);
    G(bang[0], heads[1], 0.15, 0.62, popIn(t, T.veint, T.veint + 1.1) * 0.8, 0.1 * Math.sin(t * 7));
  }
}

// ---------------- cámara ----------------
k.shots([
  // DORMITORIO: la vecina entera, tapándose los oídos, con el marido durmiendo
  { t: 0, pos: [BD + 0.15, 1.5, 6.0], look: [BD + 0.15, 1.5, 0] },
  { t: 1.45, pos: [BD - 0.45, 1.5, 3.5], look: [BD - 0.45, 1.5, 0] },
  { t: 2.9, pos: [BX - 0.1, 1.15, 3.9], look: [BX - 0.1, 1.1, -0.4] },
  { t: 4.2, pos: [BD - 0.35, 0.45, 4.2], look: [BD - 0.45, 1.7, 0] },
  { t: c[1], pos: [BD + 0.2, 2.3, 6.4], look: [BD + 0.2, 1.4, 0] },
  { t: 7.2, pos: [BD - 0.45, 1.45, 4.5], look: [BD - 0.45, 1.5, 0] },
  { t: 8.5, pos: [BD + 0.0, 2.0, 5.2], look: [BD + 0.0, 2.1, -0.5] },
  // PUEBLO
  { t: c[2], pos: [PU + 0.05, 2.0, 9.3], look: [PU + 0.05, 1.6, 0], cut: true },
  { t: 11.0, pos: [PU - 0.4, 1.5, 4.9], look: [PU - 0.4, 1.5, 0] },
  { t: T.desde - 0.1, pos: [PU + 0.8, 0.5, 4.4], look: [PU + 0.6, 1.9, 0] },
  { t: 13.5, pos: [PU + 0.1, 1.5, 3.5], look: [PU + 0.1, 1.5, 0] },
  { t: 14.5, pos: [PU + 0.05, 1.7, 9.0], look: [PU + 0.05, 1.6, 0] },
  { t: c[3], pos: [PU + 3.0, 0.9, 4.8], look: [PU + 3.0, 1.1, -0.5] },
  { t: 16.9, pos: [PU + 1.0, 1.5, 3.6], look: [PU + 1.0, 1.5, 0] },
  { t: T.sobre - 0.1, pos: [PU + 0.1, 1.9, 8.2], look: [PU + 0.1, 1.7, 0] },
  // CAMPO
  { t: c[4], pos: [SC + 0.0, 1.6, 7.4], look: [SC + 0.0, 1.6, 0], cut: true },
  { t: 20.4, pos: [SC - 0.8, 1.7, 4.4], look: [SC - 0.8, 1.9, 0] },
  { t: 21.6, pos: [SC + 0.2, 1.3, 5.0], look: [SC + 0.2, 1.2, 0] },
  { t: c[5], pos: [SC + 0.0, 1.5, 6.4], look: [SC + 0.0, 1.5, 0] },
  { t: 23.9, pos: [SC + 1.8, 1.7, 4.8], look: [SC + 1.8, 1.6, -0.5] },
  { t: 24.9, pos: [SC - 0.8, 0.5, 4.4], look: [SC - 0.8, 1.8, 0] },
  { t: 26.0, pos: [SC + 0.5, 1.5, 3.6], look: [SC + 0.5, 1.5, 0] },
  { t: T.nono - 0.1, pos: [SC + 1.8, 1.7, 4.8], look: [SC + 1.8, 1.6, -0.6] },
  { t: 27.7, pos: [SC + 0.1, 1.6, 6.2], look: [SC + 0.1, 1.6, 0] },
  // SALÓN
  { t: c[6], pos: [RM + 0.05, 1.6, 7.4], look: [RM + 0.05, 1.6, 0], cut: true },
  { t: 29.1, pos: [RM - 1.0, 1.5, 3.6], look: [RM - 1.0, 1.5, 0] },
  { t: 30.0, pos: [RM + 1.1, 0.5, 4.4], look: [RM + 1.0, 1.9, 0] },
  { t: 30.9, pos: [RM + 0.1, 1.5, 3.5], look: [RM + 0.1, 1.5, 0] },
  { t: c[7], pos: [RM + 2.6, 1.5, 5.4], look: [RM + 2.4, 1.2, 0] },
  { t: 33.15, pos: [RM + 0.8, 2.1, 8.5], look: [RM + 0.8, 1.6, 0] },
  { t: T.ciento - 0.2, pos: [RM - 0.95, 1.6, 4.0], look: [RM - 0.95, 1.6, 0] },
  { t: 34.9, pos: [RM - 0.45, 1.6, 5.8], look: [RM - 0.45, 1.6, 0] },
  { t: c[8], pos: [RM + 0.4, 2.2, 8.0], look: [RM + 0.4, 2.0, 0] },
  { t: 36.7, pos: [RM - 1.0, 2.3, 4.8], look: [RM - 1.0, 2.3, -0.5] },
  { t: 37.7, pos: [RM + 0.45, 2.3, 4.8], look: [RM + 0.45, 2.3, -0.5] },
  { t: 38.7, pos: [RM + 1.9, 2.3, 4.8], look: [RM + 1.9, 2.3, -0.5] },
  { t: 39.75, pos: [RM + 2.4, 1.5, 5.6], look: [RM + 2.4, 1.5, 0] },
  { t: T.pero8 - 0.1, pos: [RM + 0.1, 1.6, 5.4], look: [RM + 0.1, 1.7, 0] },
  // CIUDAD
  { t: c[9], pos: [CI + 0.1, 2.1, 9.6], look: [CI + 0.1, 2.0, -1.0], cut: true },
  { t: 43.0, pos: [CI - 0.75, 1.5, 4.6], look: [CI - 0.75, 1.5, 0] },
  { t: 44.4, pos: [CI + 0.1, 0.6, 5.5], look: [CI + 0.1, 2.3, 0] },
  { t: 45.3, pos: [CI + 0.85, 1.5, 3.6], look: [CI + 0.85, 1.5, 0] },
  { t: c[10], pos: [CI + 0.1, 2.5, 7.4], look: [CI + 0.1, 2.8, -3] },
  { t: 47.8, pos: [CI + 0.4, 0.7, 6.4], look: [CI + 0.4, 3.2, -3] },
  { t: T.apagar - 0.1, pos: [CI - 0.75, 1.5, 4.3], look: [CI - 0.75, 1.5, 0] },
  { t: 50.2, pos: [CI + 0.85, 1.5, 4.0], look: [CI + 0.85, 1.5, 0] },
  { t: 50.95, pos: [CI + 0.1, 1.9, 8.6], look: [CI + 0.1, 1.9, -0.5] },
  // DORMITORIO: cierre (= cuadro 0)
  { t: c[11], pos: [BD + 0.15, 1.5, 6.0], look: [BD + 0.15, 1.5, 0], cut: true },
  { t: 53.0, pos: [BD - 0.45, 1.5, 3.5], look: [BD - 0.45, 1.5, 0] },
  { t: 54.3, pos: [BD + 0.15, 2.2, 6.4], look: [BD + 0.15, 1.5, 0] },
  { t: T.nadie11 - 0.2, pos: [BX - 0.1, 1.15, 3.9], look: [BX - 0.1, 1.1, -0.4] },
  { t: 56.9, pos: [BD - 0.35, 0.45, 4.2], look: [BD - 0.45, 1.7, 0] },
], { sway: 0.03, push: 0.11, move: 0.28 });

// ---------------- carteles ----------------
const Tg = (text, from, to, big = true, extra = {}) => tag({ text, big, off: BIG, from, to, ...extra });
Tg('Solo ella lo oye', -0.4, 2.7);
Tg('¿Qué ruido es?', 2.8, c[1] - 0.05);
Tg('Zumbido grave', c[1] + 0.05, T.nadie - 0.1);
Tg('¿De dónde sale?', T.nadie - 0.05, c[2] - 0.05);
Tg('Taos, Nuevo México', c[2] + 0.05, T.desde - 0.1);
Tg('Años 90', T.desde - 0.05, c[3] - 0.05);
Tg('Como un motor', c[3] + 0.05, T.sobre - 0.1);
Tg('De madrugada', T.sobre - 0.05, c[4] - 0.05);
Tg('Científicos', c[4] + 0.05, T.labs - 0.1);
Tg('Laboratorios', T.labs - 0.05, T.sens - 0.1);
Tg('Verano de 1993', T.sens - 0.05, c[5] - 0.05);
Tg('Sonido', T.miden + 0.05, T.vibr - 0.1);
Tg('Vibraciones', T.vibr - 0.05, T.senal - 0.1);
Tg('Magnetismo', T.senal - 0.05, T.nono - 0.1);
Tg('Sin resultados', T.nono - 0.05, c[6] - 0.05);
Tg('Lo más raro…', c[6] + 0.05, T.cada - 0.1);
Tg('Un tono distinto', T.cada - 0.05, c[7] - 0.05);
Tg('8.000 vecinos', c[7] + 0.05, T.ciento - 0.1);
Tg('161 lo oyen', T.ciento - 0.05, c[8] - 0.05);
Tg('Del oído', c[8] + 0.05, T.fabr - 0.1);
Tg('Fábricas', T.fabr - 0.05, T.tub - 0.1);
Tg('Tuberías de gas', T.tub - 0.05, T.pero8 - 0.1);
Tg('Nada confirmado', T.pero8 - 0.05, c[9] - 0.05);
Tg('Windsor, Canadá', c[9] + 0.05, T.canada + 0.9);
Tg('22.000 denuncias', T.veint - 0.15, c[10] - 0.05);
Tg('Zona industrial', c[10] + 0.05, T.apagar - 0.1);
Tg('Altos hornos', T.apagar - 0.05, T.zumb10 - 0.1);
Tg('Abril de 2020', T.zumb10 - 0.05, c[11] - 0.05);
Tg('Esta noche…', c[11] + 0.05, T.taparse - 0.1);
Tg('Otra vez', T.taparse - 0.05, T.nadie11 - 0.15);
Tg('Nadie más lo oye', T.nadie11 - 0.1, END + 1);

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
sfx(T.zumb, 'riser', 0.25);
sfx(c[4] + 0.4, 'thud', 0.3);
sfx(T.miden, 'riser_to', 0.9); sfx(T.nada, 'boom', 0.55);
sfx(T.cada, 'tap', 0.3); sfx(T.ocho, 'whoosh', 0.4); sfx(T.ciento, 'tap', 0.35);
sfx(T.canada, 'tap', 0.3); sfx(T.detuvo, 'puff', 0.4);
sfx(T.nadie11, 'boom', 0.4);

k.run(frame);
