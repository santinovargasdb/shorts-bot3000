// Episodio (misterios, lote 4): el lago Nyos (Camerún), la noche del 21-ago-1986. Un pueblo se duerme y casi nadie
// despierta; nada roto; el rumor del arma química; las aldeas de al lado; los rescatistas no se enferman; el lago rojo;
// la ola que tumbó árboles; el agua del fondo cargada de gas; Monoun 1984; la gaseosa agitada; el CO2 que se destapa
// y baja por los valles; los caños desde 2001; el lago tranquilo otra vez. Decorados lado a lado en x:
//   0 PUEBLO (noche / mañana)   40 MAQUETA del cerro cortada al medio (lago, valles, 4 aldeas)
//   80 CRÁTER (el lago de cerca: orilla, árboles tumbados, bote, balsa con caños)   120 MONOUN (noche, niebla)
//
// Tomas (una cada 1,5-2,5 s; entre corchetes, lo que suma cada eslabón a la escena):
//  0.0  pueblo de noche, el hombre bosteza en su puerta, el lago arriba del cerro   [cartel Camerún, 1986]
//  1.5  zoom al lago del cerro, quieto bajo la luna
//  2.2  el hombre entra; las ventanas se apagan una por una
//  3.6  mañana: viaje por el pueblo intacto                                       [nada roto: casas y vasijas sanas]
//  5.8  el hombre sale de su casa   7.3 primer plano: no se oye nada (?)
//  8.8  el perro echado, quieto    10.0 las vacas echadas a lo lejos (3.500 animales)   10.7 él, con la mano en la cabeza
// 12.1  llega el jeep: el soldado con megáfono   13.0 primer plano: "¡arma química!"    [el rumor]
// 14.5  MAQUETA de día: las otras aldeas (!) aparecen   15.6 zoom a una aldea         [no es solo su pueblo]
// 16.9  pueblo: llegan los rescatistas   17.8 respiran bien (✓)   19.0 el soldado se rasca la cabeza (?)   [no es contagio]
// 20.3  CRÁTER: los científicos suben   22.5 se descubre el lago
// 23.4  caras   24.5 el agua azul   25.4 el agua se vuelve ROJA                    [pista 1]
// 26.7  árboles tumbados   27.6 la regla "+20 m"   28.9 la orilla arrasada           [pista 2]
// 30.7  el bote: suben una botella del fondo   32.2 la botella burbujea y salta la tapa   [pista 3]
// 33.9  MONOUN de noche, niebla, el camión parado   35.5 el cartel 1984   36.7 el lago   37.5 la piedra con "37"
// 39.7  el soldado con el diario "¿ATENTADO?"   40.6 primer plano                    [otra vez la sospecha]
// 41.7  CRÁTER: la científica agita una gaseosa   43.2 con el lago rojo atrás   44.0 la gaseosa salta  [la analogía]
// 45.4  MAQUETA de noche, cortada: burbujas de CO2 en el fondo   47.6 más abierta   48.1 el lago revienta en columna
// 49.3  la nube desborda el cráter   51.0 baja por el valle (20-50 km/h)   52.3 tapa las aldeas
// 54.4  CRÁTER hoy: tres balsas con caños tiran chorros   [cartel Lago Nyos, 1986 + 1.746 muertos]   55.7 el caño "2001"
// 57.9  PUEBLO de noche, mismo encuadre del cuadro 0: el hombre en su puerta   59.1 zoom al lago tranquilo (loop)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';
import { rng, gradientTex } from '/lib/kit.js';

const k = await setup('nyos', { light: { ambient: 1.6, sun: 1.9 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const VX = 0, DX = 40, CX = 80, MX = 120;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0), hv = V(0, 0, 0);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };

// ---------------- tiempos ----------------
const T = {
  lago0: at('lago'), casi: at('casi'), desperto: at('despert'),
  nada1: at('nada', c[1]), sale: at('sale', c[2]), escucha: at('escucha', c[2]),
  perro: at('perro', c[3]), mosca: at('mosca', c[3]), tambien: at('tambien', c[3]),
  rumor: at('rumor', c[4]), esto: at('esto', c[4]), quimica: at('quimica', c[4]),
  aldeas: at('aldeas', c[5]), mismo: at('mismo', c[5]),
  llegan: at('llegan', c[6]), enferman: at('enferman', c[6]), contagio: at('contagio', c[6]),
  cientif: at('cientificos', c[7]), cerro: at('cerro', c[7]), lago7: at('lago', c[7]),
  azul: at('azul', c[8]), ahora: at('ahora', c[8]), roja: at('roja', c[8]),
  ola: at('ola', c[9]), metros: at('metros', c[9]), tumbo: at('tumbo', c[9]), orilla: at('orilla', c[9]),
  sacan: at('sacan', c[10]), viene: at('viene', c[10]), gas10: at('gas', c[10]),
  antes: at('antes', c[11]), otro: at('otro', c[11]), murieron: at('murieron', c[11]), treinta: at('treinta', c[11]),
  atentado: at('atentado', c[12]),
  hasta: at('hasta', c[13]), lago13: at('lago', c[13]), gaseosa: at('gaseosa', c[13]), agitada: at('agitada', c[13]),
  dioxido: at('dioxido', c[14]), noche14: at('noche', c[14]), destapo: at('destapo', c[14]),
  nube: at('nube', c[15]), bajo: at('bajo', c[15]), robo: at('robo', c[15]), dormian: at('dormian', c[15]),
  canos: at('canos', c[16]), poco: at('poco', c[16]),
  tranquilo: at('tranquilo', c[17]), como: at('como', c[17]),
};
const isNight = t => t < c[1] || (t >= c[11] && t < c[13]) || (t >= c[14] && t < c[16]) || t >= c[17];

// ---------------- cielo, luna, estrellas, luz ----------------
const skyNight = gradientTex([[0, '#15204e'], [0.55, '#33468a'], [1, '#6a6aa6']]);
const skyDawn = gradientTex([[0, '#7fa8d8'], [0.55, '#cfd6e6'], [1, '#f4dcc0']]);
const skyDay = gradientTex([[0, '#5fa8e0'], [0.55, '#bfe0f2'], [1, '#f6ecd0']]);
// cielo como dos placas pegadas a la cámara: así la noche se funde en mañana sin un salto de imagen
scene.add(k.camera);
const SKYH = 2 * 550 * Math.tan(19 * PI / 180) * 1.08;
const skyPlane = tx => { const m = new THREE.Mesh(new THREE.PlaneGeometry(SKYH * 0.5625, SKYH), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.position.z = -550; m.renderOrder = -10; k.camera.add(m); return m; };
const skyBase = skyPlane(skyDay), skyN = skyPlane(skyNight);
const nightK = t => (t >= c[1] - 0.05 && t < c[1] + 1.1) ? 1 - prog(t, c[1] - 0.05, c[1] + 1.0) : (isNight(t) ? 1 : 0);
const cNightA = new THREE.Color(0xaab4ff), cDayA = new THREE.Color(0xe9e0ff), cNightS = new THREE.Color(0xa8b8ff), cDayS = new THREE.Color(0xfff0d6);
const amb = scene.children.find(o => o.isAmbientLight);
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) { return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); }
const moon = new THREE.Group(); scene.add(moon);
{ moon.add(glowMesh(0xcfd8ff, 6, 0.55)); const d = new THREE.Mesh(new THREE.CircleGeometry(0.85, 36), basic(0xfff6dc)); d.position.z = 0.01; moon.add(d);
  for (const [x, y, r] of [[-0.25, 0.2, 0.17], [0.3, -0.15, 0.12], [0.05, -0.38, 0.09]]) { const cr = new THREE.Mesh(new THREE.CircleGeometry(r, 16), basic(0xe9dcb8)); cr.position.set(x, y, 0.02); moon.add(cr); } }
const stars = (() => { const n = 260, geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3), r = rng(77);
  for (let i = 0; i < n; i++) { p[i * 3] = (r() - 0.5) * 60; p[i * 3 + 1] = 5 + r() * 16; p[i * 3 + 2] = -30 - r() * 3; }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, map: glowTex, transparent: true, depthWrite: false })); m.frustumCulled = false; scene.add(m); return m; })();
const nightTint = [];                         // dibujos planos (no reciben luz) que se oscurecen de noche
const tintable = m => { nightTint.push(m); return m; };

// ---------------- utilidades de dibujo ----------------
/** Cordón de cerros dibujado (paredes del cráter, montes de fondo). */
function ridge(cx, z, w, h, { body = '#5f8a4a', lit = '#7aa65a', top = '#8fb86a', seed = 1, peaks = 6 } = {}) {
  return tintable(picture(scene, w, h, cx, h / 2 - 0.02, z, (g, W, H) => {
    const r = rng(seed), ph = [r() * 6, r() * 6, r() * 6], pts = [];
    for (let i = 0; i <= 120; i++) { const u = i / 120; pts.push([u * W, H * (0.32 + 0.16 * Math.sin(u * peaks * 1.3 + ph[0]) + 0.09 * Math.sin(u * peaks * 3.1 + ph[1]) + 0.05 * Math.sin(u * peaks * 7 + ph[2]))]); }
    g.fillStyle = body; g.beginPath(); g.moveTo(0, H); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(W, H); g.fill();
    g.fillStyle = lit; for (let i = 0; i < peaks; i++) { const x = (i + 0.3 + r() * 0.4) / peaks * W; g.beginPath(); g.ellipse(x, H * 0.75, W / peaks * 0.28, H * 0.45, 0, 0, 7); g.fill(); }
    g.fillStyle = top; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(r() * W, H * (0.45 + r() * 0.5), 10 + r() * 22, 6 + r() * 10, 0, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.moveTo(0, H); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(W, H); g.fill(); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  }, 1024));
}
const thatchTex = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#c9a24a'; g.fillRect(0, 0, W, H); const r = rng(5);
  for (let i = 0; i < 160; i++) { const x = r() * W; g.strokeStyle = ['#a8842e', '#e0bf62', '#8a6a24', '#d9b458'][i % 4]; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 16, H); g.stroke(); }
  g.fillStyle = '#7a5a20'; for (const y of [0.3, 0.62, 0.9]) g.fillRect(0, H * y, W, 6); });
const mudTex = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#c98a5a'; g.fillRect(0, 0, W, H); const r = rng(9);
  for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? '#b5764a' : '#d99c6a'; g.beginPath(); g.ellipse(r() * W, r() * H, 8 + r() * 18, 4 + r() * 8, 0, 0, 7); g.fill(); }
  g.fillStyle = '#9a5e36'; g.fillRect(0, H * 0.86, W, H * 0.14); });
mudTex.wrapS = THREE.RepeatWrapping; mudTex.repeat.set(3, 1);
/** Choza redonda: pared de barro, techo de paja, puerta y ventanita (con luz de noche). */
function hut(x, z, s = 1, rotY = 0, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
  const wall = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 1.5, 30), flat(0xffffff, { map: mudTex })), 0.024); wall.position.y = 0.75; wall.receiveShadow = true; g.add(wall);
  const roof = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.25, 30), flat(0xffffff, { map: thatchTex })), 0.026); roof.position.y = 2.1; g.add(roof);
  const knob = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.3, 10), flat(0x8a6a24)), 0.012); knob.position.y = 2.82; g.add(knob);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.95), basic(0x2b1a10)); door.position.set(0, 0.5, 0.955); g.add(door);
  k.stroke(door, [[-0.27, -0.49], [-0.27, 0.49], [0.27, 0.49], [0.27, -0.49]], 0.05, false, 0.005);
  const wm = new THREE.MeshBasicMaterial({ color: 0x2b1a10 }), win = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.22), wm);
  const a = 0.62; win.position.set(0.93 * Math.sin(a), 1.02, 0.93 * Math.cos(a)); win.rotation.y = a; g.add(win);
  k.stroke(win, [[-0.14, -0.12], [-0.14, 0.12], [0.14, 0.12], [0.14, -0.12]], 0.04, true, 0.004);
  const glow = glowMesh(0xffc060, 0.9, 0.5); glow.position.copy(win.position).multiplyScalar(1.02); glow.rotation.y = a; g.add(glow);
  return { g, wm, glow };
}
function jar(x, z, s = 1, color = 0xb5654a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), flat(color)), 0.014); b.scale.y = 0.9; b.position.y = 0.19; g.add(b);
  const n = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 14), flat(color)), 0.01); n.position.y = 0.4; g.add(n);
  const st = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 24), INK); st.rotation.x = PI / 2; st.position.y = 0.22; g.add(st);
  return g;
}
/** Vaca echada (cebú: joroba y cuernos), quieta, a lo lejos. */
function cow(x, z, rot, col = 0xb5763a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
  const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.6, 6, 14), flat(col)), 0.016); body.rotation.z = PI / 2; body.position.y = 0.28; g.add(body);
  const spot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), flat(0xf2e6d0)); spot.scale.set(1.3, 0.7, 0.4); spot.position.set(-0.15, 0.36, 0.2); g.add(spot);
  const hump = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), flat(col)), 0.012); hump.position.set(0.32, 0.52, 0); g.add(hump);
  const head = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.2, 6, 10), flat(col)), 0.012); head.rotation.z = PI / 2 - 0.2; head.position.set(0.68, 0.17, 0.05); g.add(head);
  for (const s of [-1, 1]) { const h = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.2, 6), flat(0xf0e4c8)), 0.006); h.position.set(0.6, 0.32, s * 0.1); h.rotation.x = s * 0.5; g.add(h); }
  const leg = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.3, 4, 8), flat(col)), 0.01); leg.rotation.z = PI / 2; leg.position.set(0.25, 0.07, 0.24); g.add(leg);
  return g;
}

// =====================================================================================
// PUEBLO (x = 0)
// =====================================================================================
surface(scene, tex.grass({ base: '#a9b45c', blade: '#86923f', light: '#c4c873', seed: 4 }, 12, 9), 46, 34, VX, 0, -4, true);
{ const yard = new THREE.Mesh(new THREE.CircleGeometry(3.4, 40), new THREE.MeshLambertMaterial({ color: 0xcaa46c })); yard.rotation.x = -PI / 2; yard.scale.y = 0.65; yard.position.set(VX + 0.2, 0.004, -1.6); yard.receiveShadow = true; scene.add(yard);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 12), new THREE.MeshLambertMaterial({ color: 0xcaa46c })); path.rotation.x = -PI / 2; path.position.set(VX + 1.2, 0.003, 4); path.receiveShadow = true; scene.add(path); }
// el cerro con el lago arriba (dibujo de fondo)
const cerro = tintable(picture(scene, 24, 5.4, VX + 1.4, 2.68, -19, (g, W, H) => {
  const pts = [[0, H], [0, H * 0.78], [W * 0.12, H * 0.62], [W * 0.26, H * 0.36], [W * 0.38, H * 0.16], [W * 0.46, H * 0.1], [W * 0.62, H * 0.1], [W * 0.7, H * 0.17], [W * 0.82, H * 0.42], [W * 0.92, H * 0.6], [W, H * 0.7], [W, H]];
  g.fillStyle = '#5f8a4a'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill();
  g.fillStyle = '#7aa65a'; g.beginPath(); g.moveTo(W * 0.46, H * 0.1); g.lineTo(W * 0.38, H * 0.16); g.lineTo(W * 0.26, H * 0.36); g.lineTo(W * 0.34, H); g.lineTo(W * 0.5, H); g.fill();
  const r = rng(3); g.fillStyle = '#4a7a3e'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(W * (0.15 + r() * 0.75), H * (0.35 + r() * 0.6), 8 + r() * 14, 6 + r() * 8, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#3e5f34'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(W * (0.42 + i * 0.06), H * 0.16); g.quadraticCurveTo(W * (0.38 + i * 0.08), H * 0.6, W * (0.3 + i * 0.12), H); g.stroke(); }
  // el lago, en la cima
  const gr = g.createLinearGradient(0, H * 0.06, 0, H * 0.16); gr.addColorStop(0, '#2f5f9a'); gr.addColorStop(1, '#4f8fc8');
  g.fillStyle = gr; g.beginPath(); g.ellipse(W * 0.54, H * 0.115, W * 0.075, H * 0.045, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(W * 0.52, H * 0.105, W * 0.03, H * 0.008, 0, 0, 7); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.beginPath(); g.ellipse(W * 0.54, H * 0.115, W * 0.075, H * 0.045, 0, 0, 7); g.stroke();
  g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); pts.slice(1, -1).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
}, 1024));
const LAKE0 = V(VX + 1.4 + 24 * 0.04, 2.68 + 5.4 * (0.5 - 0.115), -18.9);       // el lago del dibujo, en el mundo
ridge(VX - 9, -21, 22, 3.6, { seed: 11, peaks: 5 }); ridge(VX + 12, -21, 20, 3.2, { seed: 12, peaks: 4 });
hills(scene, VX, -14, [[-7, 4.5, 0x8fae5a], [8, 5.5, 0x86a854]]);
const huts = [
  hut(VX - 1.25, -2.45, 1.1, 0.0), hut(VX - 4.4, -3.4, 1.0, 0.5), hut(VX + 3.6, -3.6, 1.05, -0.45),
  hut(VX - 6.8, -6.4, 0.95, 0.4), hut(VX + 6.6, -6.2, 0.95, -0.4), hut(VX - 2.4, -8.3, 0.9, 0.15), hut(VX + 2.6, -9.0, 0.9, -0.2),
];
const DOOR = V(VX - 1.25, 0, -2.45 + 1.1 * 0.955);
// granero sobre patas, cerco, vasijas, azada
{ const gx = VX + 1.9, gz = -2.0, g = new THREE.Group(); g.position.set(gx, 0, gz); scene.add(g);
  for (const [x, z] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]]) block(g, 0x7a4b2a, x - 0.04, x + 0.04, 0, 0.55, z + 0.04, z - 0.04, 0.01);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.42, 0.65, 20), flat(0xffffff, { map: mudTex })), 0.018); b.position.y = 0.88; g.add(b);
  const rf = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.6, 20), flat(0xffffff, { map: thatchTex })), 0.018); rf.position.y = 1.5; g.add(rf); }
for (let i = 0; i < 8; i++) { const x = VX - 5.2 + i * 0.34; block(scene, 0x8a5a33, x - 0.035, x + 0.035, 0, 0.75 + 0.08 * Math.sin(i * 2.1), -1.0 + 0.04, -1.0 - 0.04, 0.008); }
block(scene, 0x8a5a33, VX - 5.25, VX - 2.7, 0.5, 0.56, -0.97, -1.03, 0.008); block(scene, 0x8a5a33, VX - 5.25, VX - 2.7, 0.25, 0.31, -0.97, -1.03, 0.008);
// la cerca tapa la puerta? no: la cerca corta antes de la choza del protagonista (x < -2.4)
jar(VX + 0.75, -1.55, 1); jar(VX + 1.08, -1.4, 0.8, 0xc9844a); jar(VX - 3.2, -2.2, 0.9, 0xa8584a);
{ const hoe = new THREE.Group(); hoe.position.set(VX - 0.42, 0, -1.55); hoe.rotation.z = 0.25; scene.add(hoe); block(hoe, 0x9a6a3a, -0.02, 0.02, 0, 1.1, 0.02, -0.02, 0.006); block(hoe, 0x8a8f99, -0.02, 0.18, 1.05, 1.12, 0.03, -0.03, 0.006); }
for (const [x, z, h, leaf] of [[-5.6, -1.9, 2.6, 0x5a9a3a], [5.2, -2.2, 2.9, 0x4f8f38], [-3.4, -10, 3.2, 0x5a9a3a], [5.4, -9.6, 3.0, 0x4f8f38], [8.6, -3.6, 2.6, 0x5a9a3a], [-8.6, -3.4, 2.8, 0x4f8f38]]) k.tree(VX + x, z, { h, leaf });
const dawnClouds = [k.cloud(VX - 4, 8.6, -14, 1.2), k.cloud(VX + 4.5, 9.6, -14, 0.9), k.cloud(VX + 0.5, 10.4, -14, 0.7)];
// perro echado junto a la cerca
const DOG = V(VX - 2.75, 0, -0.45);
const dog = new THREE.Group(); dog.position.copy(DOG); dog.rotation.y = 0.35; scene.add(dog);
{ const fur = flat(0xc98a4a); const b = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 6, 12), fur), 0.012); b.rotation.z = PI / 2; b.position.y = 0.14; dog.add(b);
  const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), fur), 0.012); hd.position.set(0.32, 0.1, 0.06); dog.add(hd);
  const sn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0xe0b07a)), 0.008); sn.position.set(0.43, 0.07, 0.08); dog.add(sn);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), INK); nose.position.set(0.49, 0.08, 0.09); dog.add(nose);
  for (const s of [-1, 1]) { const ear = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), flat(0x8a5a2a)), 0.006); ear.scale.set(0.6, 1.2, 0.5); ear.position.set(0.28, 0.17, 0.06 + s * 0.09); dog.add(ear);
    const eye = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.012), INK); eye.position.set(0.39, 0.13, 0.06 + s * 0.05 + 0.06); eye.rotation.y = PI / 2 - 0.6; dog.add(eye); }
  const tail = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.18, 4, 6), fur), 0.006); tail.rotation.set(0, 0, 1.2); tail.position.set(-0.3, 0.06, 0.1); dog.add(tail); }
const cows = [cow(VX + 1.0, -5.6, 0.4), cow(VX + 2.4, -6.1, -0.3, 0x8a5a30), cow(VX + 1.5, -7.0, 0.9, 0xd9c4a0)];
// jeep del ejército
const jeep = new THREE.Group(); scene.add(jeep);
{ const ol = 0x5a6b34; block(jeep, ol, -0.95, 0.95, 0.28, 0.78, 0.55, -0.55, 0.02); block(jeep, ol, -0.95, -0.35, 0.78, 0.92, 0.55, -0.55, 0.016);
  block(jeep, 0x3f4a24, -0.3, -0.24, 0.78, 1.35, 0.52, -0.52, 0.01); 
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.5 })); ws.rotation.y = PI / 2; ws.position.set(-0.27, 1.08, 0); jeep.add(ws);
  const star = k.sign('★', 0.34, 0.34, { bg: '#5a6b34', fg: '#ffffff' }); star.position.set(0.3, 0.55, 0.556); jeep.add(star);
  jeep.userData.wheels = [k.wheel(jeep, -0.55, 0.26, 0.57, 0.25), k.wheel(jeep, 0.6, 0.26, 0.57, 0.25)];
  const sp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 18), flat(0x2b2f3a)), 0.01); sp.rotation.z = PI / 2; sp.position.set(1.0, 0.6, 0); jeep.add(sp); }

// =====================================================================================
// MAQUETA (x = 40): el cerro cortado al medio. Origen local = cráter; el corte es el plano z = 0.
// =====================================================================================
const VILL = { Nyos: [-1.2, -3.2], Cha: [2.1, -4.2], Subum: [-2.0, -6.5], Kam: [1.2, -7.6] };
const PATHS = Object.values(VILL).map(([x, z]) => { const a = Math.atan2(z, x); return [[Math.cos(a) * 0.3, Math.sin(a) * 0.3], [Math.cos(a) * 1.25, Math.sin(a) * 1.25], [x, z], [x + Math.cos(a) * 0.9, z + Math.sin(a) * 0.9]]; });
const RIM = 1.25, LAKEY = 2.0;
function hRaw(x, z) {
  const r = Math.hypot(x, z), base = 0.24 + 0.12 * Math.sin(x * 1.3 + 1) * Math.cos(z * 0.9) + 0.07 * Math.sin(z * 2.1 + x * 0.7);
  let m = r < RIM ? 0.6 + 1.8 * (r / RIM) ** 2.5 : base + (2.4 - base) * Math.exp(-(r - RIM) / 1.25);
  const sm = Math.min(1, Math.max(0, (r - 1.2) / 0.6));
  for (const P of PATHS) { const [ax, az] = P[1], [bx, bz] = P[3], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)), d = Math.hypot(x - ax - u * dx, z - az - u * dz);
    m = lerp(m, base - 0.12, 0.62 * Math.exp(-d * d / (2 * 0.3 * 0.3)) * sm); }
  return m;
}
const H = (x, z) => hRaw(x, Math.min(z, 0));
const DS = 0.32, DY = 0.85 + 0.8 * DS;                 // la maqueta va achicada sobre una mesa
const dio = new THREE.Group(); dio.position.set(DX, DY, 0); dio.scale.setScalar(DS); scene.add(dio);
surface(scene, tex.planks({ base: '#8f5c33', line: '#5f3b1f', seed: 3 }, 8, 6), 30, 26, DX, 0, -3, true);
surface(scene, tex.bricks({ base: '#c9b48a', mortar: '#a8946a', rows: 10, cols: 5, seed: 6 }, 10, 3), 30, 10, DX, 5, -4.2);
block(scene, 0x7a4b2a, DX - 1.8, DX + 1.8, 0.74, 0.85, 0.3, -3.1, 0.02);
for (const [x, z] of [[-1.7, 0.2], [1.7, 0.2], [-1.7, -3.0], [1.7, -3.0]]) block(scene, 0x6a3f22, DX + x - 0.05, DX + x + 0.05, 0, 0.74, z + 0.05, z - 0.05, 0.012);
{ const lampW = new THREE.Group(); lampW.position.set(DX - 2.6, 2.6, -4.1); scene.add(lampW); lampW.add(glowMesh(0xffe0a0, 1.6, 0.45)); const b = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), basic(0xfff1c0)); b.position.z = 0.01; lampW.add(b);
  const l2 = lampW.clone(); l2.position.x = DX + 2.6; scene.add(l2);
  const mapP = picture(scene, 1.4, 1.0, DX + 2.9, 1.9, -4.15, (g, W, H) => { g.fillStyle = '#efe3c8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#6a8f5a'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(W / 2, H / 2, 20 + i * 16, 14 + i * 11, 0.3, 0, 7); g.stroke(); } g.fillStyle = '#3f8fd0'; g.beginPath(); g.ellipse(W / 2, H / 2, 16, 11, 0.3, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 256); }
{ const geo = new THREE.PlaneGeometry(10, 9, 150, 135); geo.rotateX(-PI / 2); geo.translate(0, 0, -4.5);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), cc = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), h = H(x, z), r = Math.hypot(x, z); pos.setY(i, h);
    if (r < RIM) cc.set(0x7a6a48); else if (h > 1.5) cc.set(0x6f8a48).lerp(cc.clone().set(0x8a7a52), (h - 1.5) / 0.9); else cc.set(0x9aac58).lerp(cc.clone().set(0x6f9a48), Math.min(1, h / 1.5));
    col.set([cc.r, cc.g, cc.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const terr = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); terr.receiveShadow = true; terr.castShadow = true; dio.add(terr); }
/** Cara del corte: perfil del terreno sobre un borde, relleno de tierra con capas. */
function face(prof, place) {
  const g = new THREE.Group(); dio.add(g); place(g);
  const pts = [[prof[0][0], -0.8], ...prof, [prof[prof.length - 1][0], -0.8]];
  k.poly(g, pts, 0x8a5a3a, 0.04);
  for (const [y, h, colr] of [[-0.62, 0.36, 0x5a4434], [-0.2, 0.12, 0x9a6a44], [0.1, 0.08, 0x7a4e32]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(prof[prof.length - 1][0] - prof[0][0]) - 0.04, h), basic(colr)); m.position.set((prof[0][0] + prof[prof.length - 1][0]) / 2, y, 0.004); g.add(m); }
  return g;
}
const N = 120, profFront = Array.from({ length: N + 1 }, (_, i) => { const x = -5 + 10 * i / N; return [x, H(x, 0)]; });
face(profFront, g => {});
face(Array.from({ length: 91 }, (_, i) => { const z = -9 + 9 * i / 90; return [z, H(-5, z)]; }), g => { g.position.x = -5; g.rotation.y = -PI / 2; });
face(Array.from({ length: 91 }, (_, i) => { const z = -9 + 9 * i / 90; return [-z, H(5, z)]; }).reverse(), g => { g.position.x = 5; g.rotation.y = PI / 2; });
// el agua cortada: arriba clara, abajo oscura con burbujas de CO2
const XR = RIM * ((LAKEY - 0.6) / 1.8) ** 0.4;
const waterPts = [[-XR, LAKEY], [XR, LAKEY], ...Array.from({ length: 41 }, (_, i) => { const x = XR - 2 * XR * i / 40; return [x, Math.min(H(x, 0), LAKEY)]; })];
const waterUp = k.poly(dio, waterPts, 0x4f9ad8, 0.03); waterUp.position.z = 0.006;
const DEEP = 1.38, XD = RIM * ((DEEP - 0.6) / 1.8) ** 0.4;
const deepPts = [[-XD, DEEP], ...Array.from({ length: 31 }, (_, i) => { const x = -XD + 2 * XD * i / 30; return [x, H(x, 0)]; }), [XD, DEEP]];
const deepMat = basic(0x1f3a78); const waterDeep = k.poly(dio, deepPts, deepMat, 0.02); waterDeep.position.z = 0.01;
const co2Label = picture(dio, 0.7, 0.3, 0, 0.98, 0.02, (g, W, Hh) => { g.font = '800 92px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#1e1428'; g.strokeText('CO₂', W / 2, Hh / 2 + 4); g.fillStyle = '#ffffff'; g.fillText('CO₂', W / 2, Hh / 2 + 4); }, 256);
const bubbles = Array.from({ length: 34 }, (_, i) => { const r = rng(300 + i), m = new THREE.Mesh(new THREE.CircleGeometry(0.03 + r() * 0.025, 12), new THREE.MeshBasicMaterial({ color: 0xdff3ff, transparent: true }));
  const x = (r() - 0.5) * 2 * XD * 0.85, y0 = Math.max(H(x, 0) + 0.06, 0.66) + r() * Math.max(0.05, DEEP - 0.08 - Math.max(H(x, 0) + 0.06, 0.66));
  m.userData = { x, y0, k: r() * 6, sp: 0.6 + r() * 0.6 }; m.position.set(x, y0, 0.016); dio.add(m); return m; });
// superficie del lago (media elipse detrás del corte)
const lakeTopMat = new THREE.MeshBasicMaterial({ color: 0x4f9ad8 });
{ const lt = new THREE.Mesh(new THREE.CircleGeometry(XR, 48, 0, PI), lakeTopMat); lt.rotation.x = -PI / 2; lt.position.y = LAKEY + 0.003; dio.add(lt);
  const sh = new THREE.Mesh(new THREE.RingGeometry(XR * 0.5, XR * 0.56, 30, 1, 0.5, 1.2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); sh.rotation.x = -PI / 2; sh.position.y = LAKEY + 0.006; dio.add(sh); }
k.stroke(dio, [[-XR, LAKEY], [XR, LAKEY]], 0.03, false, 0.02);
// arbolitos en las laderas
{ const r = rng(21), mats = [flat(0x3f7a3a), flat(0x4f8a42)];
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 9.4, z = -0.4 - r() * 8.4; if (Math.hypot(x, z) < 1.5) continue; const h = H(x, z);
    const tr = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 7), mats[i % 2]); tr.position.set(x, h + 0.12, z); tr.castShadow = true; dio.add(tr); } }
// aldeas: chocitas y banderita con el nombre
const villageFlags = {}, miniHuts = [];
for (const [name, [vx, vz]] of Object.entries(VILL)) {
  const r = rng(name.length * 13);
  for (let i = 0; i < 6; i++) { const a = r() * 2 * PI, d = 0.12 + r() * 0.32, x = vx + Math.cos(a) * d, z = vz + Math.sin(a) * d, h = H(x, z), g = new THREE.Group(); g.position.set(x, h, z); dio.add(g);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.095, 0.12, 12), flat(0xc98a5a)); w.position.y = 0.06; w.castShadow = true; g.add(w);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.12, 12), flat(0xc9a24a)); rf.position.y = 0.18; rf.castShadow = true; g.add(rf); miniHuts.push(g); }
  const f = new THREE.Group(), h = H(vx, vz); f.position.set(vx - Math.sign(vx) * 0.35, h, vz + 0.25); dio.add(f);
  block(f, 0x5a3a22, -0.015, 0.015, 0, 0.62, 0.015, -0.015, 0.006);
  const s = k.sign(name.toUpperCase(), 1.15, 0.42, { bg: '#ffd23a' }); s.position.set(0, 0.8, 0.02); f.add(s);
  villageFlags[name] = f;
}
// erupción: columna de agua y espuma + la nube de gas
const column = new THREE.Group(); column.position.set(0, LAKEY, -0.45); dio.add(column);
{ const geo = new THREE.CylinderGeometry(0.26, 0.42, 1, 22, 1, true); geo.translate(0, 0.5, 0);
  const cm = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide })); column.add(cm); column.userData.body = cm;
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), new THREE.MeshLambertMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0.9 })); column.add(top); column.userData.top = top; }
const pathPts = PATHS.map(P => P.map(([x, z]) => V(x, 0, z)));
function along(pi, u, out) {            // punto del recorrido de la nube (0..1), con altura del terreno
  const P = pathPts[pi], seg = [0.18, 0.42, 0.4], tot = 1;
  let s = u * tot, i = 0; while (i < 2 && s > seg[i]) { s -= seg[i]; i++; }
  const f = Math.min(1, s / seg[i]); out.copy(P[i]).lerp(P[i + 1], f); return out;
}
const PUFFS = Array.from({ length: 72 }, (_, i) => { const r = rng(500 + i), m = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 9), new THREE.MeshLambertMaterial({ color: 0xe9eef6, transparent: true, opacity: 0.78, depthWrite: false }));
  m.userData = { p: i % 4, d: (Math.floor(i / 4) / 18) * 2.0, off: (r() - 0.5) * 0.7, k: r() * 6, s: 0.75 + r() * 0.5 }; m.visible = false; m.renderOrder = 3; dio.add(m); return m; });
const puffFront = V(0, 0, 0);

// =====================================================================================
// CRÁTER (x = 80): el lago de cerca
// =====================================================================================
surface(scene, tex.grass({ base: '#7aa04a', blade: '#5f8a38', light: '#98bc62', seed: 8 }, 12, 9), 46, 34, CX, 0, -4, true);
const LK = { x: CX + 1, z: -8.2, rx: 9.5, rz: 7.0 };
{ const sand = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshLambertMaterial({ color: 0xbfae7a })); sand.rotation.x = -PI / 2; sand.scale.set(LK.rx + 0.5, LK.rz + 0.45, 1); sand.position.set(LK.x, 0.006, LK.z); sand.receiveShadow = true; scene.add(sand); }
const lakeMat = new THREE.MeshLambertMaterial({ color: 0x3f8fd0 });
{ const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 64), lakeMat); lake.rotation.x = -PI / 2; lake.scale.set(LK.rx, LK.rz, 1); lake.position.set(LK.x, 0.014, LK.z); lake.receiveShadow = true; scene.add(lake);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.985, 1.0, 64), INK); ring.rotation.x = -PI / 2; ring.scale.set(LK.rx, LK.rz, 1); ring.position.set(LK.x, 0.016, LK.z); scene.add(ring); }
const glints = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })); m.rotation.x = -PI / 2; m.userData = { x: (i % 3 - 1) * 3 + (i * 0.7) % 1.4, z: -3.0 - Math.floor(i / 3) * 2.6, k: i * 0.9 }; scene.add(m); return m; });
ridge(CX, -17.5, 44, 5.0, { seed: 31, peaks: 8 }); ridge(CX + 2, -22, 52, 7.5, { body: '#4f7a44', lit: '#6a9654', top: '#7aa65a', seed: 33, peaks: 9 });
const craterClouds = [k.cloud(CX - 7, 10.5, -14, 1.1), k.cloud(CX + 7.5, 11.2, -14, 0.9)];
k.birds([[CX - 1, 6.2, 0], [CX + 2, 6.8, 6]], -10);
for (const [x, z, h, leaf] of [[-6.4, -1.4, 2.4, 0x4f8f38], [-7.6, -3.2, 2.9, 0x5a9a3a], [-5.2, -3.9, 2.6, 0x4f8f38], [-9, -0.8, 2.5, 0x5a9a3a]]) k.tree(CX + x, z, { h, leaf });
// árboles tumbados por la ola
function fallen(x, z, rot, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; g.scale.setScalar(s); scene.add(g);
  const tr = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.0, 10), flat(0x8a5a33)), 0.014); tr.rotation.z = PI / 2; tr.position.set(0.1, 0.13, 0); g.add(tr);
  for (const [dx, dy, dz, r] of [[1.25, 0.32, 0, 0.42], [1.55, 0.26, 0.3, 0.32], [1.5, 0.28, -0.3, 0.3]]) { const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(0x6a8a3a)), 0.016); l.scale.y = 0.75; l.position.set(dx, dy, dz); g.add(l); }
  const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.35, 10), flat(0x8a5a33)), 0.012); st.position.set(-0.95, 0.17, 0); g.add(st);
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.1, 10), basic(0xe0b07a)); top.rotation.x = -PI / 2; top.position.set(-0.95, 0.351, 0); g.add(top);
  return g;
}
fallen(CX + 4.0, -1.4, 0.3); fallen(CX + 5.6, -2.3, -0.2, 1.1); fallen(CX + 3.4, -3.0, 0.6, 0.9); fallen(CX + 6.8, -1.0, 0.1); fallen(CX + 7.4, -3.1, -0.4, 1.1);
// regla con la marca de la ola
const POLE = V(CX + 2.4, 0, -1.1);
{ const g = new THREE.Group(); g.position.copy(POLE); scene.add(g);
  for (let i = 0; i < 12; i++) block(g, i % 2 ? 0xd63c3c : 0xf4f1e8, -0.07, 0.07, i * 0.3, i * 0.3 + 0.3, 0.07, -0.07, 0.01);
  const s = k.sign('+20 m', 0.8, 0.34, { bg: '#ffd23a' }); s.position.set(0, 3.75, 0.09); g.add(s);
  const wave = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 6, 20), basic(0x3f8fd0)); wave.rotation.x = PI / 2; wave.position.y = 3.3; g.add(wave);
  const wv = picture(g, 0.9, 0.22, 0.55, 3.3, 0.02, (gg, W, Hh) => { gg.strokeStyle = '#3f8fd0'; gg.lineWidth = 16; gg.lineCap = 'round'; gg.beginPath(); for (let x = 0; x <= W; x += 4) gg.lineTo(x, Hh / 2 + Math.sin(x / W * 4 * PI) * Hh * 0.25); gg.stroke(); }, 256); }
// bote con la científica 1 y la botella del fondo
const BOAT = V(CX - 0.9, 0, -2.8);
const boat = new THREE.Group(); boat.position.copy(BOAT); scene.add(boat);
{ block(boat, 0x9a6638, -0.75, 0.75, 0, 0.12, 0.38, -0.38, 0.016); block(boat, 0x8a5a33, -0.75, 0.75, 0.12, 0.32, 0.4, 0.3, 0.012); block(boat, 0x8a5a33, -0.75, 0.75, 0.12, 0.32, -0.3, -0.4, 0.012);
  block(boat, 0x8a5a33, -0.85, -0.7, 0.12, 0.32, 0.4, -0.4, 0.012); block(boat, 0x8a5a33, 0.7, 0.85, 0.12, 0.32, 0.4, -0.4, 0.012); block(boat, 0x7a4b2a, -0.15, 0.15, 0.22, 0.27, 0.32, -0.32, 0.008); }
function bottleMesh(s = 1, glass = 0xbfe6f2, capC = 0xd63c3c) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 14), new THREE.MeshLambertMaterial({ color: glass, transparent: true, opacity: 0.8 })), 0.008); b.position.y = 0.1; g.add(b);
  const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.06, 0.07, 14), new THREE.MeshLambertMaterial({ color: glass, transparent: true, opacity: 0.8 })), 0.006); sh.position.y = 0.235; g.add(sh);
  const cap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.035, 12), flat(capC)), 0.005); cap.position.y = 0.285; g.add(cap); g.userData.cap = cap;
  return g;
}
const sample = bottleMesh(1.15, 0x9fd0ea); scene.add(sample);
const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 5), INK); scene.add(rope);
const fizz = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.016 + (i % 3) * 0.006, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.userData.k = i / 12; scene.add(m); return m; });
const foam = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), flat(0xffffff)), 0.006); scene.add(foam);
// la gaseosa de la analogía (la científica 2)
const soda = bottleMesh(2.2, 0x5fbf6a, 0xffd23a); scene.add(soda);
{ const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.07, 16, 1, true), flat(0xd63c3c)); lbl.position.y = 0.1; soda.add(lbl); }
const sodaBubbles = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.userData.k = i / 8; soda.add(m); return m; });
const spray = Array.from({ length: 14 }, (_, i) => { const r = rng(700 + i), m = new THREE.Mesh(new THREE.SphereGeometry(0.035 + r() * 0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xeafbe0 })); m.userData = { vx: (r() - 0.5) * 1.2, vy: 1.6 + r() * 1.4, vz: (r() - 0.2) * 0.8 }; m.visible = false; scene.add(m); return m; });
const sodaCap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.077, 12), flat(0xffd23a)), 0.008); sodaCap.visible = false; scene.add(sodaCap);
// balsas con caños (hoy)
const RAFTS = [V(CX + 0.6, 0, -4.4), V(CX - 3.6, 0, -8.6), V(CX + 4.8, 0, -9.4)];
const rafts = RAFTS.map((p, i) => {
  const g = new THREE.Group(); g.position.copy(p); scene.add(g); g.visible = false;
  block(g, 0x9a6638, -0.55, 0.55, 0, 0.1, 0.55, -0.55, 0.014); for (const x of [-0.35, 0, 0.35]) block(g, 0x7a4b2a, x - 0.12, x + 0.12, 0.1, 0.13, 0.55, -0.55, 0.006);
  for (const [x, z] of [[-0.5, 0.5], [0.5, 0.5], [-0.5, -0.5], [0.5, -0.5]]) { const fl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 12), flat(0xff8a2a)), 0.01); fl.position.set(x, 0.02, z); g.add(fl); }
  const pipe = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 14), flat(0xdfe3ea)), 0.012); pipe.position.y = 0.4; g.add(pipe);
  if (i === 0) { const s = k.sign('2001', 0.5, 0.24, { bg: '#ffd23a' }); s.position.set(0.32, 0.5, 0.56); g.add(s); block(g, 0x5a3a22, 0.3, 0.34, 0.1, 0.38, 0.56, 0.52, 0.004); }
  const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide })); jet.geometry.translate(0, 0.5, 0); jet.position.y = 0.7; g.add(jet);
  const drops = Array.from({ length: 16 }, (_, j) => { const r = rng(900 + i * 50 + j), m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), new THREE.MeshBasicMaterial({ color: 0xeaf6ff })); m.userData = { a: r() * 2 * PI, sp: 0.4 + r() * 0.5, k: r() }; g.add(m); return m; });
  return { g, jet, drops, H: i === 0 ? 3.6 : 2.6 };
});

// =====================================================================================
// MONOUN (x = 120), de noche
// =====================================================================================
surface(scene, tex.grass({ base: '#6f8f4a', blade: '#557a38', light: '#88a85a', seed: 14 }, 12, 9), 46, 34, MX, 0, -4, true);
{ const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshLambertMaterial({ color: 0x3a6aa8 })); lake.rotation.x = -PI / 2; lake.scale.set(6, 3.6, 1); lake.position.set(MX + 2.2, 0.012, -6.6); scene.add(lake);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.98, 1, 48), INK); ring.rotation.x = -PI / 2; ring.scale.set(6, 3.6, 1); ring.position.set(MX + 2.2, 0.014, -6.6); scene.add(ring);
  const road = surface(scene, tex.cobble({ base: '#b9a27a', line: '#8f7a58', rows: 3, cols: 8, seed: 4 }, 12, 1), 40, 1.3, MX, 0.006, 1.1, true); }
ridge(MX, -16, 40, 4.2, { body: '#3f6a44', lit: '#557f52', top: '#5f8a58', seed: 41, peaks: 7 });
for (const [x, z, h] of [[-5.5, -3.6, 2.8], [-7, -1.5, 2.5], [6.5, -2.8, 2.9], [8, -4.8, 2.6], [-3.6, -6.4, 3.0], [4.8, -1.2, 2.4]]) k.tree(MX + x, z, { h, leaf: 0x3f7a3a });
const mSign = new THREE.Group(); mSign.position.set(MX - 1.75, 0, -0.35); scene.add(mSign);
{ block(mSign, 0x7a4b2a, -0.04, 0.04, 0, 1.55, 0.04, -0.04, 0.01); const s = k.sign('MONOUN · 1984', 1.3, 0.34, { bg: '#f4f1e8' }); s.position.set(0, 1.62, 0.05); mSign.add(s); }
const STONE = V(MX + 0.55, 0, -0.7);
{ block(scene, 0x9a9aa6, STONE.x - 0.38, STONE.x + 0.38, 0, 0.85, STONE.z + 0.16, STONE.z - 0.16, 0.016);
  block(scene, 0x8a8a96, STONE.x - 0.46, STONE.x + 0.46, 0, 0.12, STONE.z + 0.24, STONE.z - 0.24, 0.012);
  const s = k.sign('37', 0.42, 0.3, { bg: '#d9dbe4' }); s.position.set(STONE.x, 0.55, STONE.z + 0.165); scene.add(s);
  const r = rng(6); for (let i = 0; i < 9; i++) { const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), flat([0xffd23a, 0xff6a5a, 0xffffff][i % 3])), 0.006); f.position.set(STONE.x - 0.35 + 0.08 * i, 0.16 + 0.03 * r(), STONE.z + 0.3 + 0.05 * r()); scene.add(f); } }
const truck = new THREE.Group(); truck.position.set(MX + 3.2, 0, 1.15); scene.add(truck);
{ block(truck, 0x6a7a8a, 0.4, 1.2, 0.35, 1.25, 0.45, -0.45, 0.018); block(truck, 0x8a6a4a, -1.4, 0.38, 0.45, 0.85, 0.5, -0.5, 0.018);
  k.plane(truck, 0xbfd8e8, 0.5, 0.35, 0.82, 0.98, 0.452); k.wheel(truck, -0.9, 0.28, 0.51, 0.27); k.wheel(truck, 0.85, 0.28, 0.51, 0.27); }
const fog = Array.from({ length: 22 }, (_, i) => { const r = rng(1100 + i), m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshLambertMaterial({ color: 0xdfe6f2, transparent: true, opacity: 0.28, depthWrite: false })); m.scale.set(2.2, 0.35, 1.2);
  m.userData = { x: (r() - 0.5) * 14, z: -1.5 - r() * 7, k: r() * 6, sp: 0.4 + r() * 0.4 }; scene.add(m); return m; });

// =====================================================================================
// PERSONAJES (bandos por color: el sobreviviente naranja, el ejército verde oliva, rescatistas blancos, científicos azules)
// =====================================================================================
const hero = makeToon({ shirt: 0xe0622a, skin: 0x7a4e30, hair: 0x1b1410, detail: ['collar', 'belt'], trim: 0xf0c040 }); scene.add(hero.root);
const soldier = makeToon({ shirt: 0x5a6b34, skin: 0x6a4228, hair: 0x1b1410, hat: { type: 'kepi', color: 0x4a5a2a }, detail: ['buttons', 'belt', 'badge'] }); scene.add(soldier.root);
const resc = [makeToon({ shirt: 0xf4f4f4, skin: 0x8a5a3a, hair: 0x1b1410, detail: ['belt'], trim: 0xffffff }), makeToon({ shirt: 0xf4f4f4, skin: 0xf0c296, hair: 0x9a6a3a, detail: ['belt'] })];
resc.forEach(r => { scene.add(r.root); const body = r.head.parent; for (const [w, h] of [[0.16, 0.05], [0.05, 0.16]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(0xd63c3c)); m.position.set(0, 0.86, 0.196); body.add(m); } });
const sciA = makeToon({ shirt: 0x3f86d0, skin: 0xf0c296, hair: 0x9a6a3a, hat: { type: 'fedora', color: 0xc9b48a, band: 0x5a3a22 }, detail: ['collar', 'belt'], trim: 0xffffff }); scene.add(sciA.root);
const sciB = makeToon({ shirt: 0x3f86d0, skin: 0xb07a52, hair: 0x2b2118, detail: ['collar', 'belt'], trim: 0xffffff }); scene.add(sciB.root);
{ const bun = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), flat(0x2b2118)), 0.012); bun.position.set(0, 0.24, -0.2); sciB.head.add(bun); }
const megaphone = new THREE.Group(); scene.add(megaphone);
{ const cn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 18, 1, true), flat(0xe9e4d6, { side: THREE.DoubleSide })), 0.012); cn.rotation.x = PI; megaphone.add(cn);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.015, 6, 20), flat(0xd63c3c)); rim.rotation.x = PI / 2; rim.position.y = 0.16; megaphone.add(rim); }
const paperNews = new THREE.Group(); scene.add(paperNews);
{ const s = k.sign('¿ATENTADO?', 0.78, 0.34, { bg: '#f4f1e8' }); paperNews.add(s); const sub = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.2), basic(0xdedad0)); sub.position.set(0, -0.26, -0.001); paperNews.add(sub);
  for (let i = 0; i < 3; i++) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.025), basic(0x8a8a96)); ln.position.set(0, -0.2 - i * 0.05, 0.001); paperNews.add(ln); } }
const head = { h: V(0, 0, 0), s: V(0, 0, 0), r0: V(0, 0, 0), r1: V(0, 0, 0), a: V(0, 0, 0), b: V(0, 0, 0) };
const CAM = V(0, 1.5, 9);

function poseHero(t) {
  let p = null; const HX = VX - 0.1, HZ = -0.7;
  if (t < c[1]) {
    if (t < T.casi - 0.05) {                                   // bosteza y se estira en la puerta
      const yawn = win(t, -0.5, T.lago0 - 0.1, 0.25);
      p = { x: HX, z: HZ, face: 0.15, squash: breathe(t) * (1 + 0.03 * yawn), look: t < T.lago0 - 0.1 ? V(HX, 1.6, 9) : V(LAKE0.x, 6, 2),
        handR: V(HX + 0.08, 1.34, HZ + 0.32), wR: yawn, handL: V(HX - 0.42, 1.9 + 0.05 * Math.sin(t * 3), HZ + 0.05), wL: yawn,
        ...moodAt(t, [[0, 'surprised'], [T.lago0 - 0.1, 'neutral']]) };
    } else {                                                     // entra a su casa
      const u = lin(t, T.casi - 0.05, T.desperto + 0.2), x = lerp(HX, DOOR.x, u), z = lerp(HZ, DOOR.z - 0.15, u);
      if (u >= 1) { hero.root.visible = false; return; }
      p = { x, z, face: lerp(0.15, -2.4, prog(t, T.casi - 0.05, T.casi + 0.3)), walk: 1, phase: u * 2.2, stride: 0.4, look: V(DOOR.x, 1.2, DOOR.z - 1), mood: 'neutral' };
    }
  } else if (t >= c[2] && t < c[5]) {
    const out = c[2] + 0.05, stop = c[2] + 0.95, X1 = VX - 0.4, Z1 = -0.35;
    if (t < stop) { const u = lin(t, out, stop); p = { x: lerp(DOOR.x, X1, u), z: lerp(DOOR.z - 0.1, Z1, u), face: 0.5, walk: 1, phase: u * 2.2, stride: 0.42, look: V(X1, 1.5, 9), mood: 'neutral' }; }
    else {
      const lookAround = t > T.escucha - 0.3 && t < c[3];
      let look = V(X1, 1.6, 9), face = 0.1, hL = null, wL = 0, hR = null, wR = 0;
      if (t < T.escucha - 0.3) { hL = V(X1 - 0.45, 1.85, Z1); wL = win(t, stop, T.escucha - 0.3, 0.25); hR = V(X1 + 0.45, 1.85, Z1); wR = wL; }     // se estira
      if (lookAround) look = V(X1 + 3 * Math.sin((t - T.escucha) * 3.2), 1.5, 4);
      if (t >= c[3] && t < T.mosca - 0.3) { look = V(DOG.x, 0.3, DOG.z); face = -0.35; }
      if (t >= T.mosca - 0.3 && t < T.tambien - 0.1) { look = V(cows[0].position.x, 0.4, cows[0].position.z); face = -0.35; }
      if (t >= T.tambien - 0.1 && t < c[4]) { hL = V(X1 - 0.12, 1.78, Z1 + 0.18); wL = win(t, T.tambien - 0.1, c[4] + 0.3, 0.2); }
      if (t >= c[4]) { look = head.s.clone(); face = 0.55; }
      p = { x: X1, z: Z1, face, squash: settle(t, stop, 0.1) * breathe(t), look, handL: hL, wL, handR: hR, wR, y: t >= c[4] ? hop(t, T.esto - 0.05, 0.1) : 0,
        ...moodAt(t, [[0, 'neutral'], [T.escucha, 'worried'], [T.perro, 'surprised'], [T.tambien, 'worried'], [T.esto, 'surprised']]) };
    }
  } else if (t >= c[17]) {                                     // hoy: en su puerta, de noche
    const X = VX - 0.1, Z = -0.7;
    p = { x: X, z: Z, face: 0.15, squash: breathe(t), look: t < T.tranquilo - 0.4 ? V(X, 1.5, 9) : V(X + 0.6, 2.6, 6), handL: V(X - 0.12, 0.95, Z + 0.3), wL: 0.6, handR: V(X + 0.12, 0.95, Z + 0.3), wR: 0.6,
      ...moodAt(t, [[0, 'neutral'], [c[17] + 0.4, 'worried'], [T.como, 'neutral']]) };
  }
  if (!p) { hero.root.visible = false; return; }
  hero.root.visible = true; hero.pose(alive({ blink: blinkAt(t, 0.2), ...p }, t, 1)); hero.head.getWorldPosition(head.h);
}

const showing0 = t => t >= c[12] - 0.6;
const JX = t => VX + lerp(7.5, 3.4, Math.pow(lin(t, c[4] - 0.3, c[4] + 0.45), 0.6));
function poseSoldier(t) {
  let p = null; megaphone.visible = false; paperNews.visible = false;
  if (t >= c[4] && t < c[5]) {                                  // grita con el megáfono
    const X = VX + 2.05, Z = 0.1, shout = win(t, T.rumor - 0.1, c[5] + 0.3, 0.2);
    const jump = t < c[4] + 0.6;
    p = { x: jump ? lerp(VX + 2.7, X, prog(t, c[4] + 0.2, c[4] + 0.6)) : X, z: Z, face: -0.2, y: hop(t, T.esto - 0.08, 0.12), squash: settle(t, c[4] + 0.6, 0.12) * breathe(t, 2),
      look: t < T.esto - 0.2 ? V(VX - 0.4, 1.5, 0) : V(X - 1.2, 1.5, 9), handR: V(X - 0.3, 1.32, Z + 0.22), wR: shout, handL: talk(t, X, Z, 1, 2), wL: 0.8,
      ...moodAt(t, [[0, 'neutral'], [T.rumor, 'angry']]) };
    soldier.pose(alive({ blink: blinkAt(t, 1), ...p }, t, 4)); soldier.hand(1, hv); soldier.head.getWorldPosition(tmp2);
    megaphone.visible = shout > 0.05; megaphone.position.set(tmp2.x - 0.42, tmp2.y - 0.1, tmp2.z + 0.12); megaphone.rotation.set(0, 0.25, PI / 2 + 0.08 * Math.sin(t * 20));
  } else if (t >= c[5] && t < c[6]) {                           // junto a la maqueta: señala las aldeas
    const X = DX + 0.75, Z = -3.45;
    p = { x: X, z: Z, face: 0.1, squash: breathe(t, 2), y: hop(t, T.aldeas - 0.1, 0.1), look: t < T.aldeas + 0.3 ? V(DX + 0.2, 0.9, -1.3) : V(X, 1.5, 9),
      handL: V(X - 0.45, 1.05 + 0.04 * Math.sin(t * 5), Z + 0.45), wL: win(t, c[5] + 0.15, c[6] + 0.3, 0.2), handR: V(X + 0.12, 1.7, Z + 0.05), wR: win(t, T.mismo - 0.2, c[6] + 0.3, 0.2),
      ...moodAt(t, [[0, 'surprised'], [T.mismo, 'worried']]) };
  } else if (t >= c[6] && t < c[7]) {                           // se rasca la cabeza
    const X = VX - 0.8, Z = 0.25;
    p = { x: X, z: Z, face: 0.45, squash: breathe(t, 2), look: t < T.contagio - 0.5 ? head.r0.clone() : V(X, 1.5, 9),
      handR: V(X + 0.12, 1.72 + 0.03 * Math.sin(t * 14), Z + 0.05), wR: win(t, T.contagio - 0.6, c[7] + 0.3, 0.2), tilt: 0.12 * win(t, T.contagio - 0.6, c[7] + 0.3, 0.2),
      ...moodAt(t, [[0, 'angry'], [T.enferman, 'surprised'], [T.contagio - 0.4, 'worried']]) };
  } else if (t >= c[11] && t < c[13]) {                         // Monoun: mira la piedra, después muestra el diario
    const X = MX + 1.3, Z = lerp(-0.75, -0.2, prog(t, c[12] - 0.55, c[12] - 0.1)), showing = t >= c[12] - 0.15;
    p = { x: X, z: Z, face: showing ? -0.05 : -0.15, squash: breathe(t, 2), y: hop(t, c[12] - 0.1, 0.1),
      look: showing ? V(X, 1.5, 9) : V(STONE.x, 0.6, STONE.z), handL: showing ? V(X - 0.28, 0.92, Z + 0.4) : null, wL: showing ? 1 : 0, handR: showing ? V(X + 0.28, 0.92, Z + 0.4) : null, wR: showing ? 1 : 0,
      ...moodAt(t, [[0, 'worried'], [c[12], 'angry'], [T.atentado, 'sly']]) };
    soldier.pose(alive({ blink: blinkAt(t, 1), ...p }, t, 4));
    if (showing) { soldier.hand(0, tmp); soldier.hand(1, tmp2); paperNews.visible = true; paperNews.position.copy(tmp).add(tmp2).multiplyScalar(0.5).add(tmp3.set(0, 0.02, 0.06)); paperNews.rotation.set(-0.1, 0, 0.04 * Math.sin(t * 3)); }
  }
  if (!p) { soldier.root.visible = false; return; }
  soldier.root.visible = true; if (!(t >= c[4] && t < c[5]) && !(t >= c[11] && t < c[13])) soldier.pose(alive({ blink: blinkAt(t, 1), ...p }, t, 4));
  soldier.head.getWorldPosition(head.s);
}

function poseRescuers(t) {
  const on = t >= c[6] && t < c[7];
  resc.forEach((r, i) => {
    r.root.visible = on; if (!on) return;
    const X = VX + [1.0, 2.15][i], Z = [0.3, -0.1][i], t0 = c[6] + 0.05 + i * 0.15, t1 = c[6] + 1.0 + i * 0.15;
    let p;
    if (t < t1) p = { ...go(t, t0, t1, X + 4.2, X, 0.5), z: Z };
    else p = { x: X, z: Z, face: -0.25 - i * 0.1, squash: settle(t, t1, 0.1) * breathe(t, i * 2), y: hop(t, T.enferman + i * 0.1, 0.12),
      look: V(X, 1.5, 9), handR: V(X + 0.2, 1.85, Z + 0.1), wR: win(t, T.enferman - 0.1 + i * 0.1, c[7] + 0.3, 0.2), handL: V(X - 0.3, 1.0 + 0.05 * Math.sin(t * 3 + i), Z + 0.25), wL: 0.6,
      ...moodAt(t, [[0, 'neutral'], [T.enferman, 'happy']]) };
    r.pose(alive({ blink: blinkAt(t, 0.7 + i), ...p }, t, 6 + i)); r.head.getWorldPosition(i ? head.r1 : head.r0);
  });
}

function poseScientists(t) {
  let pa = null, pb = null; sample.visible = rope.visible = false; soda.visible = false;
  if (t >= c[7] && t < c[10]) {                                 // suben, miran el lago, la orilla
    const t1 = T.lago7 + 0.1;
    const XA = CX - 3.2, XB = CX - 2.2, ZA = -0.1, ZB = 0.35;
    if (t < t1) { pa = { ...go(t, c[7], t1, XA - 4.2, XA, 0.46), z: ZA, mood: 'neutral' }; pb = { ...go(t, c[7] + 0.2, t1 + 0.1, XB - 4.2, XB, 0.46), z: ZB, mood: 'neutral' }; }
    else {
      const red = t >= T.ahora - 0.1, tree = t >= c[9] - 0.05;
      const lookAt = tree ? V(CX + 4.5, 0.5, -2) : red ? V(CX + 0.5, 0.2, -5) : V(CX, 0.3, -6);
      pa = { x: XA, z: ZA, face: red && !tree ? 0.15 : 0.7, squash: settle(t, t1, 0.1) * breathe(t), y: hop(t, T.ahora, 0.14), look: t < c[8] + 1.0 || (red && t < T.ahora + 0.4) ? V(XA, 1.5, 9) : lookAt,
        handR: red && !tree ? V(XA + 0.1, 1.55, ZA + 0.3) : null, wR: red && !tree ? win(t, T.ahora, c[9], 0.2) : 0,
        ...moodAt(t, [[0, 'neutral'], [T.ahora, 'surprised'], [T.roja + 0.4, 'worried'], [c[9], 'neutral'], [T.tumbo, 'surprised']]) };
      pb = { x: XB, z: ZB, face: t >= T.azul - 0.4 && t < T.ahora - 0.1 ? 0.45 : 0.35, squash: settle(t, t1 + 0.1, 0.1) * breathe(t, 3), y: hop(t, T.ahora + 0.1, 0.14), look: t < c[8] + 1.0 || (t >= T.azul - 0.4 && t < T.ahora - 0.1) ? V(XB, 1.5, 9) : lookAt,
        handR: V(XB + 0.5, 1.35, ZB + 0.1), wR: Math.max(win(t, T.azul - 0.2, T.ahora + 0.6, 0.2), win(t, T.ola - 0.1, c[10], 0.2)),
        ...moodAt(t, [[0, 'happy'], [T.ahora, 'surprised'], [c[9], 'worried']]) };
      if (tree) { const w1 = c[9] + 1.3, PXB = CX + 3.4;
        pb = t < w1 ? { ...go(t, c[9] - 0.05, w1, XB, PXB, 0.7), z: lerp(ZB, 0.9, lin(t, c[9] - 0.05, w1)), mood: 'worried' }
          : { x: PXB, z: 0.9, face: 0.35, squash: settle(t, w1, 0.12) * breathe(t, 3), y: hop(t, T.metros - 0.1, 0.14), look: t < T.tumbo ? V(PXB, 1.5, 9) : V(CX + 4.5, 0.5, -2),
            handR: V(PXB - 0.45, 1.95, 0.6), wR: win(t, w1, c[10], 0.2), ...moodAt(t, [[0, 'worried'], [T.metros, 'surprised']]) }; }
    }
  } else if (t >= c[10] && t < c[11]) {                         // A en el bote sube la botella; B mira desde la orilla
    const bob = 0.03 * Math.sin(t * 2.2), X = BOAT.x + 0.15, Z = BOAT.z + 0.05;
    const pull = lin(t, T.sacan - 0.2, T.viene - 0.1), hand = V(X + 0.35, lerp(0.75, 1.3, pull) + bob, Z + 0.32);
    pa = { x: X, z: Z, y: 0.12 + bob, face: 0.25, crouch: lerp(0.6, 0.1, pull), squash: breathe(t), look: pull < 1 ? V(X + 0.4, 0.7, Z + 3) : V(X + 0.35, 1.35, Z + 0.4),
      handR: hand, wR: 1, handL: V(X + 0.3, lerp(0.6, 1.1, pull) + bob, Z + 0.3), wL: 0.9, ...moodAt(t, [[0, 'effort'], [T.viene, 'surprised'], [T.gas10 + 0.3, 'worried']]) };
    sciA.pose(alive({ blink: blinkAt(t, 0.5), ...pa }, t, 2)); sciA.hand(1, hv);
    sample.visible = rope.visible = true;
    const sy = pull < 1 ? lerp(-0.4, hv.y - 0.32, pull) : hv.y - 0.32;
    sample.position.set(hv.x + 0.02, sy, hv.z + 0.02); sample.rotation.z = 0.08 * Math.sin(t * 9) * (t > T.gas10 ? 2 : 1);
    const top = tmp.copy(hv), bot = tmp2.set(hv.x + 0.02, sy + 0.32, hv.z + 0.02); rope.visible = pull < 0.98;
    rope.position.copy(top).add(bot).multiplyScalar(0.5); rope.scale.set(1, Math.max(top.distanceTo(bot), 0.01), 1); rope.lookAt(bot); rope.rotateX(PI / 2);
    pb = { x: CX - 2.6, z: 0.4, face: 0.6, squash: breathe(t, 3), look: V(X, 1.0, Z), ...moodAt(t, [[0, 'neutral'], [T.gas10, 'surprised']]) };
  } else if (t >= c[13] && t < c[14]) {                         // B agita la gaseosa
    const X = CX - 1.25, Z = 0.25, shake = win(t, T.gaseosa - 0.5, T.agitada + 0.5, 0.12);
    pb = { x: X, z: Z, face: 0.1, squash: breathe(t, 3), y: hop(t, T.hasta, 0.12), look: V(X, 1.5, 9),
      handR: V(X + 0.32, 1.25 + 0.12 * Math.sin(t * 26) * shake, Z + 0.38), wR: 1, handL: talk(t, X, Z, -1, 1), wL: 0.7,
      ...moodAt(t, [[0, 'neutral'], [T.hasta, 'happy'], [T.gaseosa, 'effort'], [T.agitada + 0.5, 'surprised']]) };
    sciB.pose(alive({ blink: blinkAt(t, 0.9), ...pb }, t, 3)); sciB.hand(1, hv);
    soda.visible = true; soda.position.copy(hv).add(tmp.set(0.02, -0.12, 0.02)); soda.rotation.set(0, 0, -0.15 + 0.35 * Math.sin(t * 26) * shake);
    soda.userData.cap.visible = t < T.agitada + 0.45;
  } else if (t >= c[14] && t < c[16]) {                         // B explica con la maqueta
    const X = DX + 0.7, Z = 0.58, boom = t >= T.destapo;
    pb = { x: X, z: Z, face: -0.35, squash: settle(t, T.destapo, 0.14) * breathe(t, 3), y: hop(t, T.destapo, 0.16),
      look: t < T.dioxido + 0.4 ? V(DX, 1.4, 0) : t < T.destapo + 0.3 ? V(X, 1.5, 9) : t < T.robo ? V(DX + 0.2, 1.5, -1.2) : V(X, 1.5, 9),
      handL: boom ? V(X - 0.45, 1.45 + 0.05 * Math.sin(t * 6), Z - 0.3) : V(X - 0.5, 1.4, Z - 0.25), wL: 1, handR: boom ? V(X + 0.2, 1.75, Z + 0.1) : talk(t, X, Z, 1, 2), wR: boom ? win(t, T.destapo, T.bajo, 0.2) : 0.6,
      ...moodAt(t, [[0, 'neutral'], [T.dioxido, 'sly'], [T.destapo, 'surprised'], [T.robo, 'worried']]) };
  }
  sciA.root.visible = !!pa; sciB.root.visible = !!pb;
  if (pa && !(t >= c[10] && t < c[11])) sciA.pose(alive({ blink: blinkAt(t, 0.5), ...pa }, t, 2));
  if (pb && !(t >= c[13] && t < c[14])) sciB.pose(alive({ blink: blinkAt(t, 0.9), ...pb }, t, 3));
  if (pa) sciA.head.getWorldPosition(head.a); if (pb) sciB.head.getWorldPosition(head.b);
}

// =====================================================================================
// SIGNOS Y PARTÍCULAS
// =====================================================================================
const qMark = k.glyph('?', '#ffd23a', 0.42), qMark2 = k.glyph('?', '#ffd23a', 0.42), bang = k.glyph('!', '#ffd23a', 0.45), bangS = k.glyph('!', '#ffd23a', 0.45);
const okMarks = [k.glyph('✓', '#59c36a', 0.4), k.glyph('✓', '#59c36a', 0.4)];
const vBangs = Object.keys(VILL).map(() => k.glyph('!', '#ffd23a', 0.2));
const sparkles = Array.from({ length: 3 }, () => k.glyph('✦', '#fff1a8', 0.5));
const puffDoor = k.puffs(4), puffJeep = k.puffs(5);

// =====================================================================================
// CUADRO
// =====================================================================================
const lakeBlue = new THREE.Color(0x3f8fd0), lakeRed = new THREE.Color(0xa8402e), tmpC = new THREE.Color();
function frame(t) {
  const nk = nightK(t), night = nk > 0.5;
  scene.background = null;
  skyBase.material.map = (t >= c[1] - 0.1 && t < c[5]) || (t >= c[6] && t < c[7]) ? skyDawn : skyDay; skyN.material.opacity = nk; skyN.visible = nk > 0.001;
  amb.intensity = lerp(1.6, 1.45, nk); amb.color.copy(cDayA).lerp(cNightA, nk);
  k.light.sun.intensity = lerp(1.9, 1.05, nk); k.light.sun.color.copy(cDayS).lerp(cNightS, nk);
  nightTint.forEach(m => m.material.color.setRGB(lerp(1, 0.58, nk), lerp(1, 0.64, nk), lerp(1, 0.9, nk)));
  stars.visible = nk > 0.01; stars.material.opacity = nk; moon.visible = night; dawnClouds.forEach(g => g.visible = !night);
  // la cámara se mueve antes que esto (k.run): uso la x de la toma actual para luna y estrellas
  const camX = t >= c[11] && t < c[13] ? MX : t >= c[14] && t < c[16] ? DX : VX;
  stars.position.x = camX; moon.position.set(camX + 5.4, 6.6, -26);

  poseRescuers(t); poseSoldier(t); poseHero(t); poseScientists(t);

  // pueblo: luces de las ventanas (de noche se apagan una por una), jeep, polvo
  huts.forEach((h, i) => {
    let on = 0;
    if (t < c[1]) on = 1 - prog(t, T.casi + 0.15 * i, T.casi + 0.15 * i + 0.25);
    else if (t >= c[17]) on = i % 3 === 1 ? 1 : 0;
    if (i === 0 && t < c[1]) on = 1 - prog(t, T.desperto + 0.3, T.desperto + 0.55);
    h.glow.visible = on > 0.02; h.glow.material.opacity = 0.55 * on; h.wm.color.set(on > 0.5 ? 0xffc870 : 0x2b1a10);
  });
  jeep.visible = t >= c[4] - 0.3 && t < c[5]; jeep.position.set(JX(t), 0.01 * Math.sin(t * 30) * (t < c[4] + 0.5 ? 1 : 0), -0.75);
  jeep.userData.wheels.forEach(w => { w.rotation.z = jeep.position.x / 0.25; });
  puffJeep(t, c[4] + 0.35, VX + 3.4 + 0.9, -0.2, 1);
  puffDoor(t, c[2] + 0.1, DOOR.x, DOOR.z + 0.1, 1);

  // maqueta: lago, burbujas, columna, nube
  const erupt = t >= T.destapo - 0.05 && t < c[16];
  const redD = erupt ? prog(t, T.destapo + 0.2, T.destapo + 0.9) : 0;
  lakeTopMat.color.copy(lakeBlue).lerp(lakeRed, redD); waterUp.children[0].material.color.copy(tmpC.set(0x4f9ad8)).lerp(lakeRed, redD);
  const rise = erupt ? prog(t, T.destapo - 0.05, T.destapo + 0.6) : 0;
  bubbles.forEach((m, i) => { const d = m.userData; const y = lerp(d.y0 + 0.06 * Math.sin(t * 5 + d.k), LAKEY + 0.05, rise * (0.6 + 0.4 * ((i * 7) % 5) / 5));
    m.position.set(d.x + 0.02 * Math.sin(t * 2 + d.k), y, 0.016); m.visible = rise < 0.98; m.material.opacity = 1 - rise; });
  co2Label.visible = !erupt || rise < 0.5;
  const ch = erupt ? 2.6 * back(lin(t, T.destapo - 0.05, T.destapo + 0.45)) * (1 - 0.7 * prog(t, c[15] + 0.6, c[15] + 2.2)) : 0;
  column.visible = ch > 0.02; column.userData.body.scale.set(1, Math.max(ch, 0.01), 1); column.userData.top.position.y = ch; column.userData.top.scale.setScalar(0.6 + 0.4 * Math.sin(t * 9) ** 2);
  let front = -1;
  PUFFS.forEach((m, i) => {
    const d = m.userData, u = erupt ? lin(t, T.destapo + 0.35 + d.d, T.destapo + 0.35 + d.d + 4.2) : 0;
    m.visible = erupt && t > T.destapo + 0.35 + d.d;
    if (!m.visible) return;
    along(d.p, u, tmp); const P = pathPts[d.p][2], dir = tmp2.copy(P).sub(pathPts[d.p][1]).normalize();
    tmp.x += -dir.z * d.off * (0.4 + u); tmp.z += dir.x * d.off * (0.4 + u);
    const y0 = u < 0.08 ? lerp(LAKEY + 1.6, H(tmp.x, tmp.z) + 0.2, u / 0.08) : H(tmp.x, tmp.z) + 0.16 + 0.06 * Math.sin(t * 2 + d.k);
    m.position.set(tmp.x, y0, tmp.z); m.scale.setScalar(d.s * (0.7 + 0.8 * u)); m.material.opacity = 0.8;
    if (d.p === 1 && (front < 0 || u > PUFFS[front].userData.uu)) front = i; d.uu = u;
  });
  if (front >= 0) PUFFS[front].getWorldPosition(puffFront);
  Object.entries(villageFlags).forEach(([name, f], i) => { f.rotation.z = 0.04 * Math.sin(t * 3 + i); const hide = name !== 'Subum' && t >= T.bajo + 0.4 && t < c[16] ? prog(t, T.bajo + 0.4, T.robo - 0.25) : 0; f.scale.setScalar(Math.max(1 - hide, 0.001)); f.visible = hide < 0.99; });

  // cráter: color del lago, brillos, ola, bote, botella, gaseosa, balsas
  const redC = t >= T.ahora - 0.1 && t < c[16] ? prog(t, T.ahora - 0.1, T.ahora + 0.6) : 0;
  lakeMat.color.copy(lakeBlue).lerp(lakeRed, redC);
  glints.forEach(m => { const d = m.userData; m.position.set(LK.x + d.x + 0.3 * Math.sin(t * 0.7 + d.k), 0.02, d.z); m.material.opacity = 0.25 + 0.3 * Math.sin(t * 2 + d.k) ** 2; });
  boat.position.y = 0.04 * Math.sin(t * 2.2); boat.rotation.z = 0.03 * Math.sin(t * 1.7);
  { const on = t >= c[10] && t < c[11], pop = on ? t >= T.gas10 - 0.05 : false;
    sample.userData.cap.visible = !pop; if (pop) sample.userData.cap.visible = false;
    fizz.forEach((m, i) => { m.visible = on && t > T.viene - 0.2; if (!m.visible) return; const u = (t * (pop ? 2.4 : 1.2) + m.userData.k) % 1;
      m.position.set(sample.position.x + 0.05 * Math.sin(i * 2.3 + t * 5), sample.position.y + 0.05 + (pop ? 0.5 : 0.26) * u, sample.position.z + 0.04 * Math.cos(i * 1.7)); m.scale.setScalar(1 - 0.5 * u); });
    foam.visible = on && pop; if (foam.visible) { foam.position.set(sample.position.x, sample.position.y + 0.36 + 0.03 * Math.sin(t * 12), sample.position.z); foam.scale.setScalar(0.6 + 0.8 * prog(t, T.gas10, T.gas10 + 0.4)); } }
  { const popT = T.agitada + 0.45, on = t >= popT && t < c[14];
    sodaCap.visible = on && t < popT + 0.8; if (sodaCap.visible) { const u = t - popT; sodaCap.position.set(soda.position.x + 0.3 * u, soda.position.y + 0.6 + 2.4 * u - 3 * u * u, soda.position.z + 0.2 * u); sodaCap.rotation.set(u * 9, 0, u * 6); }
    spray.forEach(m => { m.visible = on; if (!on) return; const d = m.userData, u = (t - popT) % 0.9; m.position.set(soda.position.x + d.vx * u * 0.5, soda.position.y + 0.62 + d.vy * u * 0.6 - 2.2 * u * u, soda.position.z + d.vz * u * 0.4); });
    sodaBubbles.forEach((m, i) => { const u = (t * (1.5 + 3 * win(t, T.gaseosa - 0.5, T.agitada + 0.5, 0.1)) + m.userData.k) % 1; m.position.set(0.03 * Math.sin(i * 2.1 + t * 4), 0.03 + 0.18 * u, 0.03 * Math.cos(i * 1.3)); }); }
  const today = t >= c[16] && t < c[17];
  rafts.forEach((r, i) => {
    r.g.visible = today; if (!today) return;
    r.g.position.y = 0.03 * Math.sin(t * 2 + i);
    const h = r.H * (0.9 + 0.1 * Math.sin(t * 7 + i)); r.jet.scale.set(1, h, 1);
    r.drops.forEach(m => { const d = m.userData, u = (t * d.sp + d.k) % 1, rr = 0.15 + 0.6 * u; m.position.set(Math.cos(d.a) * rr, 0.7 + h * (1 - u * u) * 0.95, Math.sin(d.a) * rr); });
  });
  // Monoun: niebla baja
  fog.forEach(m => { const d = m.userData; m.position.set(MX + ((d.x + t * d.sp + 7) % 14) - 7, 0.25 + 0.05 * Math.sin(t + d.k), d.z); });

  // signos
  k.glyphAt(qMark, head.h, 0.36, 0.3, t >= c[2] && t < c[3] ? popIn(t, T.escucha - 0.1, c[3] + 0.1) : 0, 0.12 * Math.sin(t * 5));
  k.glyphAt(bang, head.h, 0.42, 0.25, t >= c[4] && t < c[5] ? popIn(t, T.esto + 0.1, c[5]) : t >= c[3] && t < c[4] ? popIn(t, T.perro, T.perro + 0.9) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(qMark2, head.s, 0.36, 0.3, t >= c[6] && t < c[7] ? popIn(t, T.contagio - 0.5, c[7] + 0.1) : t >= c[12] && t < c[13] ? popIn(t, T.atentado - 0.2, c[13] + 0.1) : 0, 0.12 * Math.sin(t * 5));
  okMarks.forEach((m, i) => k.glyphAt(m, i ? head.r1 : head.r0, i ? 0.42 : -0.42, 0.22, t >= c[6] && t < c[7] ? popIn(t, T.enferman + 0.1 * i, c[7] + 0.1) : 0, 0));
  k.glyphAt(bangS, head.a, 0.42, 0.22, t >= c[8] && t < c[9] ? popIn(t, T.ahora, c[9]) : t >= c[10] && t < c[11] ? popIn(t, T.gas10, c[11]) : 0, 0.1 * Math.sin(t * 8));
  Object.values(villageFlags).forEach((f, i) => { f.getWorldPosition(tmp3); tmp3.y += 0.27; k.glyphAt(vBangs[i], tmp3, 0.3, 0, t >= c[5] && t < c[6] ? popIn(t, T.aldeas - 0.2 + 0.3 * i, c[6]) : 0, 0.1 * Math.sin(t * 6 + i)); });
  sparkles.forEach((m, i) => { const on = t < c[1] || t >= c[17]; k.glyphAt(m, LAKE0, [-0.8, 0.5, 1.4][i], [0.1, -0.15, 0.05][i], on ? (0.6 + 0.4 * Math.sin(t * 4 + i * 2)) * 0.75 : 0, t + i); });
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const LK0 = [LAKE0.x, LAKE0.y, LAKE0.z];
k.shots([
  { t: 0, pos: [VX - 0.05, 1.45, 3.1], look: [VX - 0.05, 1.85, -3] },
  { t: T.lago0 - 0.25, pos: [LAKE0.x - 0.3, 3.6, -6], look: LK0 },
  { t: T.casi - 0.15, pos: [VX - 0.5, 1.6, 3.9], look: [VX - 0.6, 1.4, -1.5] },
  { t: c[1], pos: [VX - 1.5, 2.6, 9.5], look: [VX - 1.0, 1.4, -3], glide: true },
  { t: T.nada1 - 0.15, pos: [VX + 1.9, 1.6, 4.4], look: [VX + 1.5, 1.0, -1.5], glide: true },
  { t: c[2] - 0.08, pos: [VX - 0.7, 1.5, 4.3], look: [VX - 0.7, 1.25, -1] },
  { t: T.escucha - 0.3, pos: [VX - 0.4, 1.6, 2.3], look: [VX - 0.4, 1.5, -0.3] },
  { t: T.perro - 0.25, pos: [VX - 2.3, 1.2, 1.6], look: [DOG.x + 0.1, 0.2, DOG.z] },
  { t: T.mosca - 0.3, pos: [VX - 1.2, 1.5, 2.6], look: [VX + 1.2, 0.8, -5] },
  { t: T.tambien - 0.2, pos: [VX - 0.35, 1.6, 2.3], look: [VX - 0.4, 1.5, -0.35] },
  { t: c[4], pos: [VX + 0.75, 1.55, 6.2], look: [VX + 0.75, 1.2, -0.5] },
  { t: T.esto - 0.2, pos: [VX + 1.9, 1.55, 2.7], look: [VX + 1.75, 1.45, 0.1] },
  { t: c[5], pos: [DX + 0.05, 4.4, 2.8], look: [DX, 1.1, -1.6], cut: true },
  { t: T.mismo - 0.4, pos: [DX + 0.05, 4.0, 2.5], look: [DX, 1.1, -1.6], glide: true },
  { t: c[6], pos: [VX + 0.8, 1.6, 6.2], look: [VX + 0.8, 1.2, -0.5], cut: true },
  { t: T.enferman - 0.3, pos: [VX + 1.5, 1.5, 4.7], look: [VX + 1.5, 1.3, 0] },
  { t: T.contagio - 0.6, pos: [VX - 0.75, 1.6, 2.5], look: [VX - 0.8, 1.5, 0.1] },
  { t: c[7], pos: [CX - 6.6, 1.5, 5.6], look: [CX - 6.6, 1.2, -0.5], cut: true },
  { t: T.cerro - 0.1, pos: [CX - 3.4, 1.6, 4.6], look: [CX - 3.4, 1.3, -0.5], glide: true },
  { t: T.lago7 - 0.25, pos: [CX - 3.8, 2.6, 6.0], look: [CX - 2.0, 0.8, -5] },
  { t: c[8] + 0.15, pos: [CX - 2.7, 1.5, 4.6], look: [CX - 2.7, 1.3, -0.1] },
  { t: T.azul - 0.4, pos: [CX - 0.8, 1.5, 3.0], look: [CX - 2.4, 1.1, -0.5] },
  { t: T.ahora - 0.1, pos: [CX - 3.3, 1.7, 4.8], look: [CX - 1.9, 0.9, -3], glide: true },
  { t: c[9], pos: [CX + 3.0, 2.0, 5.4], look: [CX + 3.2, 1.6, -1.2] },
  { t: T.ola - 0.2, pos: [CX + 2.9, 2.6, 3.6], look: [CX + 2.7, 2.9, -1.1], glide: true },
  { t: T.tumbo - 0.1, pos: [CX + 3.2, 1.6, 4.6], look: [CX + 3.9, 0.8, -2.0], glide: true },
  { t: c[10], pos: [BOAT.x + 0.25, 1.25, 0.7], look: [BOAT.x + 0.25, 0.9, BOAT.z] },
  { t: T.viene - 0.2, pos: [BOAT.x + 0.33, 1.4, -0.75], look: [BOAT.x + 0.33, 1.22, BOAT.z + 0.3] },
  { t: c[11], pos: [MX + 0.5, 2.0, 6.6], look: [MX + 0.6, 0.9, -3], cut: true },
  { t: T.antes - 0.3, pos: [MX - 1.75, 1.6, 3.3], look: [MX - 1.75, 1.45, -0.3] },
  { t: T.otro - 0.15, pos: [MX + 1.0, 1.9, 3.6], look: [MX + 2.6, 0.4, -5] },
  { t: T.murieron - 0.2, pos: [MX + 0.9, 1.35, 3.4], look: [MX + 0.9, 0.85, -0.5] },
  { t: c[12], pos: [MX + 1.45, 1.45, 3.8], look: [MX + 1.45, 1.2, -0.2] },
  { t: T.atentado - 0.3, pos: [MX + 1.3, 1.45, 3.0], look: [MX + 1.25, 1.3, 0] },
  { t: c[13], pos: [CX - 1.25, 1.5, 3.4], look: [CX - 1.25, 1.3, 0] },
  { t: T.lago13 - 0.2, pos: [CX - 1.0, 2.1, 5.6], look: [CX - 0.6, 1.0, -3] },
  { t: T.gaseosa - 0.2, pos: [CX - 1.12, 1.45, 2.9], look: [CX - 1.18, 1.35, 0.3] },
  { t: c[14], pos: [DX + 0.5, 1.55, 4.8], look: [DX + 0.5, 1.4, 0], cut: true },
  { t: T.noche14 - 0.2, pos: [DX + 0.6, 2.3, 4.2], look: [DX + 0.45, 1.5, -1.0] },
  { t: T.destapo - 0.15, pos: [DX + 0.55, 2.2, 3.8], look: [DX + 0.42, 1.9, -0.5] },
  { t: c[15], pos: [DX + 0.45, 2.9, 4.4], look: [DX + 0.3, 1.3, -1.3] },
  { t: T.bajo - 0.1, pos: [DX + 0.55, 3.6, 3.0], look: [DX + 0.25, 1.1, -1.6], glide: true },
  { t: T.robo - 0.2, pos: [DX - 0.5, 2.6, 0.8], look: [DX - 0.55, 1.15, -2.0], glide: true },
  { t: c[16], pos: [CX + 0.6, 2.0, 5.6], look: [CX + 0.6, 3.0, -5], cut: true },
  { t: T.canos - 0.2, pos: [CX + 0.9, 1.25, -0.6], look: [CX + 0.7, 1.0, -4.4] },
  { t: T.poco - 0.3, pos: [CX + 0.5, 3.2, 7.6], look: [CX + 0.6, 1.6, -6] },
  { t: c[17], pos: [VX - 0.05, 1.45, 3.1], look: [VX - 0.05, 1.85, -3], cut: true },
  { t: T.tranquilo - 0.3, pos: [VX + 0.35, 1.9, 6.8], look: [VX + 0.95, 3.0, -12] },
  { t: END, pos: [VX + 0.9, 2.5, 9.0], look: [VX + 1.3, 3.4, -12], glide: true },
], { push: 0.09, sway: 0.02 });
k.follow(t => t < c[5] ? head.h : t < c[6] ? tmp.set(DX, 1, -3) : t < c[7] ? head.r0 : t < c[11] ? head.a : t < c[13] ? head.s : t < c[14] ? head.b : t < c[16] ? tmp.set(DX, 1, -2) : t < c[17] ? tmp.set(CX, 1, -4) : head.h);

// =====================================================================================
// CARTELES (4 grandes: el del cuadro 0, el del CO2 y el anclaje de dos renglones)
// =====================================================================================
{ const t0 = tag({ text: 'UN PUEBLO SE DURMIÓ…\nY CASI NADIE DESPERTÓ', big: true, off: [540, 300], from: -0.4, to: T.casi - 0.2 }); Object.assign(t0.el.style, { whiteSpace: 'pre', textAlign: 'center', fontSize: '64px', lineHeight: '1.15' }); }
tag({ text: '3.500 animales', at: () => tmp3.set(cows[1].position.x, 0.8, cows[1].position.z), off: [-120, -230], from: T.mosca, to: T.tambien + 0.3 });
tag({ text: 'Dióxido de carbono', big: true, off: [540, 330], from: T.dioxido - 0.1, to: T.destapo - 0.2 });
tag({ text: '20-50 km/h', at: () => puffFront, off: [-60, -260], from: T.bajo, to: T.robo - 0.25 });
{ const t1 = tag({ text: 'LAGO NYOS, 1986\n1.746 MUERTOS', big: true, off: [540, 300], from: c[16] + 0.05, to: T.poco + 0.2 }); Object.assign(t1.el.style, { whiteSpace: 'pre', textAlign: 'center', fontSize: '62px', lineHeight: '1.15' }); }

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.4);
sfx(c[4] - 0.2, 'roll', 0.5); sfx(c[4] + 0.45, 'thud', 0.4);
sfx(T.ahora - 0.4, 'riser_to', 0.7); sfx(T.ahora, 'boom', 0.35);
sfx(T.ola - 0.05, 'splash', 0.5);
sfx(T.viene, 'hiss', 0.4); sfx(T.gas10 - 0.05, 'pop', 0.7);
sfx(T.hasta - 0.45, 'riser_to', 1); sfx(T.hasta, 'boom', 0.55);
sfx(T.agitada + 0.45, 'pop', 0.8); sfx(T.agitada + 0.45, 'hiss', 0.5);
sfx(T.destapo - 0.6, 'riser_to', 0.8); sfx(T.destapo - 0.05, 'boom', 0.6); sfx(T.destapo, 'splash', 0.5);
sfx(T.bajo, 'hiss', 0.35);
sfx(c[16] + 0.2, 'splash', 0.35);

k.run(frame);
