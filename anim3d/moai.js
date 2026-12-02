// Episodio (misterios): cómo se movieron los moai de la Isla de Pascua. Más de 900 estatuas talladas en la
// cantera del Rano Raraku, sin ruedas ni animales de carga; la tradición dice que "caminaron"; la hipótesis de
// arrastrarlas acostadas; los moai caídos en los caminos; la réplica de Hunt y Lipo que 18 personas hacen
// "caminar" con tres sogas. Decorados lado a lado en x:
//   0 ISLA (ahu con moai junto al mar, atardecer y al final de noche)   40 CANTERA del Rano Raraku
//   80 MAPA de la isla visto desde arriba   120 CAMINO con moai caídos   160 PRUEBA en Hawái (la réplica)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, draw, surface, picture, hills } from '/lib/decor.js';
import { rng, gradientTex } from '/lib/kit.js';

const SKY_DUSK = [[0, '#121838'], [0.42, '#35306a'], [0.74, '#a85a78'], [1, '#f09a62']];
const SKY_NIGHT = [[0, '#0a1030'], [0.55, '#22306a'], [1, '#4a4f94']];
const SKY_DAY = [[0, '#2d4f8e'], [0.55, '#8fa8d6'], [1, '#f2cf9c']];
const k = await setup('moai', { sky: SKY_DUSK, light: { ambient: 1.95, sun: 1.8 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xffe2c8);
const skyTex = { dusk: scene.background, night: gradientTex(SKY_NIGHT), day: gradientTex(SKY_DAY) };
const IX = 0, QX = 40, MX = 80, RX = 120, TX = 160;

// ---------------- tiempos ----------------
const T = {
  novec: at('novecientas'), leyenda: at('leyenda'), caminando: at('caminando'),
  moai1: at('moai', c[1]), cantera: at('cantera', c[1]), rano: at('rano', c[1]),
  cientos: at('cientos', c[2]), algunas: at('algunas', c[2]), medio: at('medio', c[2]),
  toneladas: at('toneladas', c[3]), grande: at('grande', c[3]), ochenta: at('ochenta', c[3]),
  ruedas: at('ruedas', c[4]), animales: at('animales', c[4]), reparten: at('reparten', c[4]),
  tradicion: at('tradicion', c[5]), respuesta: at('respuesta', c[5]), caminaron: at('caminaron', c[5]),
  arrastraron: at('arrastraron', c[6]), acostadas: at('acostadas', c[6]), troncos: at('troncos', c[6]),
  caminos: at('caminos', c[7]), caidos: at('caidos', c[7]), pistas: at('pistas', c[7]), pie: at('pie', c[7]),
  terry: at('terry', c[8]), carl: at('carl', c[8]), replica: at('replica', c[8]), cuatro: at('cuatro', c[8]),
  sogas: at('sogas', c[9]), atras: at('atras', c[9]), costado: at('costado', c[9]),
  dieciocho: at('dieciocho', c[10]), lado: at('lado', c[10]), otro: at('otro', c[10]), balancea: at('balancea', c[10]), caminara: at('caminara', c[10]),
  cien: at('cien', c[11]), cuarenta: at('cuarenta', c[11]),
  show: at('show', c[12]), debate: at('debate', c[12]), pero: at('pero', c[12]), leyenda12: at('leyenda', c[12]), razon: at('razon', c[12]),
};

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) {
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
}
const stars = [];
function starField(cx, list, z) { for (const [x, y, s] of list) { const st = k.glyph('✦', '#fff6d0', 0.34 * s); st.position.set(cx + x, y, z); st.visible = true; st.material.depthTest = true; st.renderOrder = 0; st.userData.tw = x * 3 + y; st.userData.s = s; stars.push(st); } }
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0), hv = V(0, 0, 0);
const Yax = V(0, 1, 0);

/** Soga: segmentos de cilindro entre A y E, con panza; k = cuánto se ve (0..1, crece desde A). */
function makeRope(n = 9, r = 0.024, color = 0xc9a468) {
  const m = flat(color), segs = Array.from({ length: n }, () => { const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6), m); s.castShadow = true; scene.add(s); return s; });
  const A = V(0, 0, 0), E = V(0, 0, 0), p = V(0, 0, 0), q = V(0, 0, 0), d = V(0, 0, 0); let sag = 0;
  const point = (f, out) => out.copy(A).lerp(E, f).setY(lerp(A.y, E.y, f) - sag * 4 * f * (1 - f));
  return {
    point,
    set(a, e, sg, kk = 1) {
      A.copy(a); E.copy(e); sag = sg;
      segs.forEach((s, i) => { s.visible = kk > 0.02; if (!s.visible) return;
        point(kk * i / n, p); point(kk * (i + 1) / n, q); d.copy(q).sub(p); const L = d.length() || 1e-4;
        s.position.copy(p).addScaledVector(d, 0.5); s.scale.set(1, L + 0.01, 1); s.quaternion.setFromUnitVectors(Yax, d.multiplyScalar(1 / L)); });
    },
    hide() { segs.forEach(s => { s.visible = false; }); },
  };
}

// partículas y signos
const puffStep = k.puffs(5), puffStepB = k.puffs(5), puffHook = k.puffs(5), puffChip = k.puffs(4), puffDrag = k.puffs(4), puffNight = k.puffs(5);
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = k.glyph('!', '#ffd23a', 0.6), xWheel = k.glyph('✗', '#ff4a4a', 1.0), xOx = k.glyph('✗', '#ff4a4a', 1.0), check = k.glyph('✓', '#7fe08a', 0.8);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.3));
const mana = Array.from({ length: 8 }, () => k.glyph('✦', '#bfe8ff', 0.34));
const chips = Array.from({ length: 4 }, () => k.glyph('✦', '#ffe7a0', 0.2));
const sweat = Array.from({ length: 4 }, () => k.glyph('•', '#9fd8ff', 0.22));

// =====================================================================================
// MOAI (pieza clave): cuerpo con brazos y manos sobre la panza, cabeza larga con ceja pesada, nariz larga,
// labios finos, mentón saliente, orejas largas; algunos con pukao (sombrero de escoria roja).
// Pivote propio para balancearse sobre un borde de la base (el "caminar").
// =====================================================================================
const TUFF = 0x8d8170, TUFF_D = 0x6f6456, RED = 0xa8452f;
const SOCKET = basic(0x2a1e2a);
function moai({ h = 4, color = TUFF, pukao = false, eyes = false } = {}) {
  const s = h / 4, root = new THREE.Group(), pivot = new THREE.Group(), body = new THREE.Group();
  root.add(pivot); pivot.add(body); body.scale.setScalar(s); scene.add(root);
  const m = flat(color), dk = flat(new THREE.Color(color).multiplyScalar(0.8).getHex());
  const B = (x0, x1, y0, y1, z0, z1, mat = m, w = 0.024) => block(body, mat, x0, x1, y0, y1, z0, z1, w);
  B(-0.55, 0.55, 0, 1.72, 0.3, -0.36);                           // torso (base en D)
  B(-0.43, 0.43, 0.18, 1.3, 0.37, -0.2);                         // panza
  B(-0.47, 0.47, 1.62, 3.78, 0.32, -0.3);                        // cabeza larga
  B(-0.44, 0.44, 3.78, 3.88, 0.22, -0.26);                       // tapa de la cabeza
  B(-0.48, 0.48, 2.98, 3.2, 0.47, 0.05);                         // ceja pesada
  B(-0.09, 0.09, 2.36, 2.98, 0.5, 0.2);                          // nariz larga
  B(-0.17, 0.17, 2.22, 2.42, 0.53, 0.2);                         // punta y fosas
  B(-0.25, 0.25, 2.04, 2.18, 0.45, 0.2);                         // labio de arriba (trompita)
  B(-0.2, 0.2, 1.9, 2.02, 0.43, 0.2);                            // labio de abajo
  B(-0.32, 0.32, 1.62, 1.9, 0.41, 0.1);                          // mentón
  for (const sg of [-1, 1]) {
    B(sg > 0 ? 0.45 : -0.56, sg > 0 ? 0.56 : -0.45, 2.22, 3.38, 0.16, -0.08, dk, 0.018);        // orejas largas
    B(sg > 0 ? 0.55 : -0.63, sg > 0 ? 0.63 : -0.55, 0.55, 1.58, 0.2, -0.16, m, 0.018);          // brazo
    B(sg > 0 ? 0.24 : -0.6, sg > 0 ? 0.6 : -0.24, 0.4, 0.58, 0.41, 0.1, m, 0.016);             // mano sobre la panza
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.014), SOCKET); f.position.set(sg * 0.4, 0.43 + i * 0.04, 0.412); body.add(f); }
    const sk = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.16), SOCKET); sk.position.set(sg * 0.2, 2.86, 0.323); body.add(sk);   // cuenca del ojo
    if (eyes) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), basic(0xf8f4e8)); e.scale.y = 0.62; e.position.set(sg * 0.2, 2.86, 0.33); body.add(e);
      const p = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), INK); p.position.set(sg * 0.2, 2.85, 0.335); body.add(p); }
    const er = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.7), SOCKET); er.position.set(sg * 0.565, 2.8, 0.05); er.rotation.y = sg * PI / 2; body.add(er);   // hueco de la oreja
  }
  { const ml = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.028), SOCKET); ml.position.set(0, 2.03, 0.432); body.add(ml);    // boca
    const nv = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), SOCKET); nv.position.set(0, 0.85, 0.372); body.add(nv); }   // ombligo
  if (pukao) {
    const pk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.42, 24), flat(RED)), 0.022); pk.position.set(0, 4.09, -0.02); body.add(pk);
    const kn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.1, 18), flat(0x8f3826)), 0.012); kn.position.set(0, 4.35, -0.02); body.add(kn);
    for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.04, 10), basic(0x7a2c1e)); const a = -0.9 + i * 0.36; d.position.set(0.5 * Math.sin(a), 4.02 + (i % 2) * 0.1, 0.5 * Math.cos(a) - 0.02); d.rotation.y = a; body.add(d); }
  }
  const att = [V(-0.5, 3.1, 0.05), V(0.5, 3.1, 0.05), V(0, 3.0, -0.32), V(0, 3.9, 0)].map(p => { const o = new THREE.Object3D(); o.position.copy(p); body.add(o); return o; });
  return { root, pivot, body, s, b: 0.53 * s, att, top: 3.9 * s };
}
/** Balanceo sobre un borde de la base: theta > 0 inclina hacia +x. lean > 0 hacia adelante. */
function rock(mo, theta, yaw = 0, lean = 0) {
  const px = theta >= 0 ? mo.b : -mo.b;
  mo.pivot.position.set(px, 0, 0); mo.body.position.set(-px, 0, 0);
  mo.pivot.rotation.set(lean, 0, -theta); mo.root.rotation.y = yaw;
}
/** Moai tirado: 'down' boca abajo, 'up' boca arriba, 'side' de costado (la cara mira a cámara). Cabeza hacia +x. */
function lay(mo, how, x, z, yaw = 0) {
  const s = mo.s;
  if (how === 'up') { mo.root.rotation.set(0, -PI / 2 + yaw, 0); mo.pivot.rotation.set(-PI / 2, 0, 0); mo.root.position.set(x, 0.35 * s, z); }
  else if (how === 'down') { mo.root.rotation.set(0, PI / 2 + yaw, 0); mo.pivot.rotation.set(PI / 2, 0, 0); mo.root.position.set(x, 0.47 * s, z); }
  else { mo.root.rotation.set(0, yaw, 0); mo.pivot.rotation.set(0, 0, -PI / 2); mo.root.position.set(x, 0.6 * s, z); }
}

// pasto que se mueve con el viento
const tufts = [];
const bladeGeo = new THREE.ConeGeometry(0.035, 0.38, 4);
function grass(cx, cz, w, d, n, seed, cols = [0x5d7a3e, 0x6f8f48, 0x87a85a], avoid = () => false) {
  const r = rng(seed), mats = cols.map(cc => flat(cc));
  for (let i = 0; i < n; i++) {
    const x = cx + (r() - 0.5) * w, z = cz + (r() - 0.5) * d; if (avoid(x, z)) continue;
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    for (let j = 0; j < 3; j++) { const b = new THREE.Mesh(bladeGeo, mats[(i + j) % 3]); const sc = 0.7 + r() * 0.7; b.scale.set(1, sc, 1); b.position.set((j - 1) * 0.05, 0.19 * sc, (r() - 0.5) * 0.05); b.rotation.z = (j - 1) * 0.35; b.castShadow = true; g.add(b); }
    g.userData.k = x * 0.7 + z * 0.3; tufts.push(g);
  }
}

// =====================================================================================
// PERSONAJES
// =====================================================================================
/** Penacho de plumas (tradición rapanui) apoyado en la cabeza. */
function feathers(toon, cols = [0xf4f1e8, 0x2b2f3a, 0xd9a441]) {
  const g = new THREE.Group(); g.position.y = 0.2; toon.head.add(g);
  const band = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.035, 8, 26), flat(0xb5452f)), 0.008); band.rotation.x = PI / 2 - 0.1; g.add(band);
  for (let i = 0; i < 7; i++) { const a = -1.4 + i * 0.47; const f = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.36, 6), flat(cols[i % 3])), 0.008); f.position.set(0.27 * Math.sin(a), 0.16, 0.27 * Math.cos(a) - 0.06); f.rotation.set(-0.25 * Math.cos(a), 0, 0.25 * Math.sin(a)); g.add(f); }
  return g;
}
const elder = makeToon({ shirt: 0xd2b27e, skin: 0xb9805a, hair: 0x1e1814, detail: ['belt', 'stripes'] }); scene.add(elder.root); feathers(elder);
const carver = makeToon({ shirt: 0xc9a878, skin: 0xb07650, hair: 0x231a14, detail: ['belt'] }); scene.add(carver.root);
const draggers = [0xb98a5a, 0xc29a6a, 0xa87a4e].map((sh, i) => { const d = makeToon({ shirt: [0xd2b27e, 0x9a6a4a, 0xc9a878][i], skin: sh, hair: 0x1e1814, detail: ['belt'] }); scene.add(d.root); return d; });
const hunt = makeToon({ shirt: 0x5f8f6a, skin: 0xf0c8a4, hair: 0x8a8a8a, hat: { type: 'fedora', color: 0xcbb27a, band: 0x5a3a20 }, detail: ['buttons', 'collar'], trim: 0xe9e2c8 }); scene.add(hunt.root);
const lipo = makeToon({ shirt: 0x3f6ea8, skin: 0xf3cfae, hair: 0x5a3a24, hat: { type: 'boater', color: 0xe6d08a, band: 0x8f2433 }, detail: ['collar'], trim: 0xffffff }); scene.add(lipo.root);
const volOpts = [
  { shirt: 0xd04a4a, hair: 0x2a1e18, detail: ['stripes'] }, { shirt: 0xe0a83a, skin: 0xc08a60, hair: 0x1e1814 }, { shirt: 0x4f9a8a, hair: 0xb07a3c, detail: ['collar'] },
  { shirt: 0x8a5ab0, skin: 0xd9a47a, hair: 0x2a1e18 }, { shirt: 0xf0f0f0, hair: 0x6b4a2a, detail: ['stripes'] }, { shirt: 0x3a8ad0, skin: 0xb9805a, hair: 0x1e1814, detail: ['collar'] },
  { shirt: 0xe07a5a, hair: 0xc98a3a }, { shirt: 0x6aa04a, skin: 0xc08a60, hair: 0x2a1e18, detail: ['stripes'] }, { shirt: 0xd9c05a, hair: 0x3a2a1e },
];
const vols = volOpts.map(o => { const v = makeToon(o); scene.add(v.root); return v; });
const critic = makeToon({ shirt: 0x5a5a7a, skin: 0xf3cfae, hair: 0xb8bcc4, hat: { type: 'bowler', color: 0x2b2f3a }, mustache: true, detail: ['tie', 'collar'] }); scene.add(critic.root);
// grupos de la prueba: izquierda (Lipo + 3), derecha (Hunt + 3), atrás (3)
const left = [lipo, vols[0], vols[1], vols[2]], right = [hunt, vols[3], vols[4], vols[5]], rear = [vols[6], vols[7], vols[8]];

// =====================================================================================
// ISLA (x = 0): pasto, acantilado, mar al atardecer, ahu con cinco moai, Paro, volcán, estrellas
// =====================================================================================
surface(scene, tex.grass({ base: '#5f7a42', blade: '#4a6434', light: '#7a9a52', seed: 3 }, 12, 4), 44, 12, IX, 0.001, 2, true);
const seaTex = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#3a4a86'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(190,170,220,0.5)'; g.lineWidth = 5; const r = rng(8);
  for (let i = 0; i < 18; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 6, x + 36, y); g.stroke(); } });
seaTex.wrapS = seaTex.wrapT = THREE.RepeatWrapping; seaTex.repeat.set(14, 10);
const sea = k.plane(scene, new THREE.MeshBasicMaterial({ map: seaTex }), 44, 80, IX, -0.05, -44, true);
block(scene, 0x4e4458, IX - 22, IX + 22, -0.5, 0.06, -3.9, -4.6, 0.02);                                      // borde del acantilado
const sunGlow = glowMesh(0xffa060, 26, 0.75); sunGlow.position.set(IX - 1.2, 1.6, -78); scene.add(sunGlow);
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), basic(0xffc27a)); sunDisc.position.set(IX - 1.2, 1.9, -77.5); scene.add(sunDisc);
const sunPath = new THREE.Mesh(new THREE.PlaneGeometry(4, 70), new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,190,120,0.7)'); gr.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false }));
sunPath.rotation.x = -PI / 2; sunPath.position.set(IX - 1.2, -0.03, -42); scene.add(sunPath);
// volcán lejano (cerrando la costa) con cráter
const volcano = picture(scene, 34, 8, IX + 13, 3.2, -40, (g, W, H) => {
  g.fillStyle = '#3e3a5e'; g.beginPath(); g.moveTo(0, H); g.lineTo(W * 0.18, H * 0.36); g.quadraticCurveTo(W * 0.3, H * 0.18, W * 0.42, H * 0.2); g.lineTo(W * 0.5, H * 0.26); g.lineTo(W * 0.58, H * 0.2); g.quadraticCurveTo(W * 0.72, H * 0.2, W * 0.86, H * 0.5); g.lineTo(W, H * 0.78); g.lineTo(W, H); g.fill();
  g.fillStyle = '#4c466e'; g.beginPath(); g.moveTo(W * 0.24, H); g.lineTo(W * 0.3, H * 0.4); g.lineTo(W * 0.4, H * 0.3); g.lineTo(W * 0.36, H); g.fill();
  g.fillStyle = '#c07a7a'; g.fillRect(W * 0.42, H * 0.2, W * 0.16, H * 0.025);
}, 512);
// ahu (plataforma) de piedras y cinco moai
{ const ahuTex = tex.bricks({ base: '#6e6878', mortar: '#3e3a4c', rows: 3, cols: 6, seed: 4 }, 3, 1);
  const ahu = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.6, 1.4), [flat(0x5e586a), flat(0x5e586a), flat(0x6e6878), flat(0x6e6878), new THREE.MeshLambertMaterial({ map: ahuTex }), flat(0x5e586a)]);
  ahu.position.set(IX, 0.3, -2.0); outlined(ahu, 0.03); ahu.receiveShadow = true; scene.add(ahu);
  block(scene, 0x7d7788, IX - 3.5, IX + 3.5, 0, 0.12, -1.25, -1.0, 0.016);                                     // rampa de piedras
  const r = rng(6); for (let i = 0; i < 16; i++) { const st = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.1 + r() * 0.1), flat(0x6e6878)), 0.012); st.position.set(IX - 3.4 + i * 0.45 + r() * 0.1, 0.06, -0.95 + r() * 0.2); scene.add(st); } }
const AHU = [[-2.4, 3.3, false], [-1.2, 3.6, true], [0, 3.8, true], [1.2, 3.5, false], [2.4, 3.2, false]].map(([x, h, p], i) => {
  const mo = moai({ h, pukao: p, eyes: i === 2 }); mo.root.position.set(IX + x, 0.6, -2.0); return mo; });
const hero = AHU[2];
const paro = moai({ h: 6, pukao: true }); paro.root.position.set(IX + 5.9, 0, -1.6); paro.root.rotation.y = -0.25;
starField(IX, [[-4.5, 9.5, 0.9], [-2.6, 12.4, 0.7], [-0.8, 10.6, 1.0], [1.2, 13.2, 0.6], [2.6, 9.9, 0.8], [4.2, 11.8, 0.7], [-3.6, 14.2, 0.6], [0.4, 15.0, 0.8], [3.4, 15.6, 0.6], [-1.6, 8.6, 0.5], [5.4, 8.8, 0.5], [-5.6, 12.0, 0.6]], -30);
const moon = new THREE.Group(); moon.position.set(IX + 2.4, 11.5, -32); scene.add(moon);
{ const gl = glowMesh(0xaab6ff, 7, 0.5); gl.position.z = -0.05; moon.add(gl); moon.add(new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), basic(0xf6efcf)));
  for (const [dx, dy, rr] of [[-0.3, 0.2, 0.18], [0.25, -0.15, 0.24], [0.1, 0.38, 0.1]]) { const cr = new THREE.Mesh(new THREE.CircleGeometry(rr, 20), basic(0xddd3ad)); cr.position.set(dx, dy, 0.01); moon.add(cr); } }
const clA = k.cloud(IX - 4, 8.5, -26, 1.6), clB = k.cloud(IX + 3, 10.5, -28, 1.2);
for (const cl of [clA, clB]) cl.children[0].material.color.set(0xc07a8e);
k.birds([[IX, 6.0, 0], [IX, 7.2, 5], [IX, 6.6, 10]], -12);
grass(IX + 1, 2.2, 22, 11.5, 220, 11, undefined, (x, z) => (z < -0.8) || (Math.abs(x - IX - 3.9) < 0.7 && Math.abs(z - 0.4) < 0.8) || (Math.abs(x) < 1.2 && z > 3));
// olas que rompen contra el acantilado
const foam = Array.from({ length: 7 }, (_, i) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe8e0ff, transparent: true })); f.position.set(IX - 9 + i * 3, -0.1, -4.8); f.scale.set(1.6, 0.5, 0.6); scene.add(f); f.userData.k = i * 1.7; return f; });

// =====================================================================================
// CANTERA DEL RANO RARAKU (x = 40): ladera del volcán, cabezas enterradas, un moai a medio tallar
// =====================================================================================
surface(scene, tex.grass({ base: '#6a6a3e', blade: '#555630', light: '#86844c', seed: 5 }, 12, 9), 44, 30, QX, 0.001, 0, true);
// el volcán Rano Raraku de fondo: ladera verde, cráter arriba y la pared de toba con los huecos de donde sacaron moai
picture(scene, 34, 12, QX, 5.4, -15, (g, W, H) => {
  const r = rng(14), rim = [[0, H * 0.62], [W * 0.16, H * 0.42], [W * 0.3, H * 0.16], [W * 0.42, H * 0.1], [W * 0.5, H * 0.14], [W * 0.6, H * 0.09], [W * 0.72, H * 0.17], [W * 0.86, H * 0.42], [W, H * 0.58]];
  const top = () => { g.beginPath(); g.moveTo(0, H); rim.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, H); g.closePath(); };
  top(); g.fillStyle = '#4e5a3a'; g.fill();
  g.fillStyle = '#5c6a42'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * W, H * (0.35 + r() * 0.6), 10 + r() * 24, 0, 7); g.fill(); }
  g.fillStyle = '#86705a'; g.beginPath(); g.moveTo(W * 0.3, H * 0.62); g.lineTo(W * 0.34, H * 0.24); g.lineTo(W * 0.46, H * 0.17); g.lineTo(W * 0.62, H * 0.16); g.lineTo(W * 0.7, H * 0.26); g.lineTo(W * 0.74, H * 0.6); g.quadraticCurveTo(W * 0.52, H * 0.66, W * 0.3, H * 0.62); g.fill();   // pared de toba
  g.strokeStyle = 'rgba(70,46,40,0.5)'; g.lineWidth = 4; for (let i = 0; i < 8; i++) { const y = H * (0.26 + i * 0.045); g.beginPath(); g.moveTo(W * (0.34 + r() * 0.02), y); g.lineTo(W * (0.7 - r() * 0.02), y + (r() - 0.5) * 10); g.stroke(); }
  g.fillStyle = '#5e4436'; for (let i = 0; i < 9; i++) { const x = W * (0.37 + i * 0.037), y = H * (0.3 + r() * 0.18); g.beginPath(); g.ellipse(x, y, W * 0.008, H * 0.05, 0.1, 0, 7); g.fill(); }   // huecos de los moai que se llevaron
  top(); g.lineWidth = 8; g.strokeStyle = '#1e1428'; g.stroke();
}, 1024);
// cabezas enterradas en la ladera (como las de Rano Raraku)
const mounds = [[-3.2, -4.2, 1.9], [-0.6, -5.4, 2.2], [2.4, -4.6, 2.0], [4.6, -5.8, 1.8], [-5.2, -6.0, 1.7]];
const heads = mounds.map(([x, z, rr], i) => {
  const md = outlined(new THREE.Mesh(new THREE.SphereGeometry(rr, 22, 12), flat(0x6a6a3e)), 0.02); md.scale.set(1, 0.42, 0.8); md.position.set(QX + x, 0, z); md.receiveShadow = true; scene.add(md);
  const mo = moai({ h: 3.8 + (i % 2) * 0.4, color: i % 2 ? TUFF : 0x9a8a72 }); mo.root.position.set(QX + x + 0.1, -1.25, z + 0.25); mo.root.rotation.set(-0.12, (i - 2) * 0.12, (i % 2 ? 0.07 : -0.06)); return mo; });
grass(QX, 1.5, 18, 8, 120, 21, [0x555630, 0x6a6a3e, 0x86844c], (x, z) => Math.abs(x - QX - 0.2) < 2.2 && z < 1.2);
// roca con el moai a medio tallar (boca arriba, todavía pegado a la piedra)
const RKX = QX + 0.2;
{ const rk = block(scene, 0x7a6650, RKX - 1.5, RKX + 1.5, 0, 0.9, 0.8, -2.8, 0.024);
  const r = rng(15); for (let i = 0; i < 22; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.04 + r() * 0.06, 8), basic(0x5e4c3c)); d.position.set(RKX - 1.4 + r() * 2.8, 0.45 + (r() - 0.5) * 0.7, 0.81); scene.add(d); }
  k.plane(scene, 0x3a2c2a, 1.25, 3.3, RKX, 0.902, -0.95, true); }                                                // zanja de tallado
const relief = moai({ h: 3.1, color: 0x8a7562 });
{ const outer = relief.root; relief.pivot.rotation.set(-PI / 2, 0, 0); outer.position.set(RKX, 0.78, 0.5); }      // pies hacia cámara: la cara se lee derecha desde arriba
// piedras sueltas y tokis (hachas de piedra)
{ const r = rng(16); for (let i = 0; i < 12; i++) { const st = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.06 + r() * 0.08), flat(0x6a5a48)), 0.01); st.position.set(RKX - 2.2 + r() * 4.6, 0.05, 0.6 + r() * 1.2); scene.add(st); } }
const toki = new THREE.Group(); scene.add(toki);
{ const st = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.08), flat(0x3a3a48)), 0.012); st.scale.set(1.3, 0.8, 0.8); toki.add(st); }

// =====================================================================================
// MAPA (x = 80): la isla vista desde arriba, caminos desde el Rano Raraku; una rueda y un buey tachados
// =====================================================================================
const MAP = 9, MZ = -1.5;
const ROADS = [[0.2, 0.74], [0.36, 0.3], [0.5, 0.16], [0.84, 0.44], [0.52, 0.78], [0.26, 0.52], [0.66, 0.3]];
const RR = [0.7, 0.62];                                       // Rano Raraku en el mapa (u, v)
const mapXZ = (u, v, out = V(0, 0, 0)) => out.set(MX + (u - 0.5) * MAP, 0, MZ + (v - 0.5) * MAP);
k.plane(scene, new THREE.MeshBasicMaterial({ map: (() => { const t = canvasTex(256, 256, (g, W) => { g.fillStyle = '#2c3a74'; g.fillRect(0, 0, W, W); g.strokeStyle = 'rgba(160,170,230,0.35)'; g.lineWidth = 4; const r = rng(3); for (let i = 0; i < 14; i++) { const x = r() * W, y = r() * W; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 5, x + 28, y); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); return t; })() }), 44, 40, MX, -0.01, MZ, true);
const mapPic = picture(scene, MAP, MAP, MX, 0.01, MZ, (g, W, H) => {
  const P = [[0.45, 0.1], [0.58, 0.16], [0.7, 0.28], [0.82, 0.38], [0.93, 0.5], [0.9, 0.6], [0.76, 0.66], [0.6, 0.74], [0.42, 0.8], [0.24, 0.86], [0.1, 0.84], [0.08, 0.72], [0.16, 0.6], [0.26, 0.44], [0.34, 0.24]];
  const path = () => { g.beginPath(); P.forEach(([u, v], i) => i ? g.lineTo(u * W, v * H) : g.moveTo(u * W, v * H)); g.closePath(); };
  g.fillStyle = 'rgba(190,200,255,0.35)'; g.save(); g.translate(0, 0); path(); g.lineWidth = 34; g.strokeStyle = 'rgba(200,210,255,0.35)'; g.stroke(); g.restore();
  path(); g.fillStyle = '#6f8f4a'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#1e1428'; g.stroke();
  const r = rng(5); for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? '#628040' : '#7ea056'; g.beginPath(); g.arc((0.2 + r() * 0.6) * W, (0.25 + r() * 0.5) * H, 8 + r() * 18, 0, 7); g.fill(); }
  for (const [u, v, rr, col] of [[0.42, 0.22, 0.06, '#5a6a3a'], [0.84, 0.5, 0.05, '#5a6a3a'], [0.13, 0.78, 0.055, '#5a6a3a']]) { g.fillStyle = col; g.beginPath(); g.arc(u * W, v * H, rr * W, 0, 7); g.fill(); g.fillStyle = '#3e5a7a'; g.beginPath(); g.arc(u * W, v * H, rr * W * 0.55, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1e1428'; g.stroke(); }
  g.lineCap = 'round'; for (const [u, v] of ROADS) { g.strokeStyle = '#1e1428'; g.lineWidth = 16; g.beginPath(); g.moveTo(RR[0] * W, RR[1] * H); g.quadraticCurveTo((RR[0] + u) / 2 * W + 20, (RR[1] + v) / 2 * H - 20, u * W, v * H); g.stroke();
    g.strokeStyle = '#e8cf9a'; g.lineWidth = 9; g.stroke(); g.fillStyle = '#9a94a8'; g.fillRect(u * W - 16, v * H - 7, 32, 14); }
  g.fillStyle = '#8a6a52'; g.beginPath(); g.arc(RR[0] * W, RR[1] * H, 0.05 * W, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1e1428'; g.stroke();
}, 1024);
mapPic.rotation.x = -PI / 2;
const rrCone = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.62, 0.5, 20), flat(0x8a6a52)), 0.02); mapXZ(RR[0], RR[1], rrCone.position).setY(0.26); scene.add(rrCone);
const rrCrater = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), basic(0x3e5a7a)); rrCrater.rotation.x = -PI / 2; rrCrater.position.copy(rrCone.position).setY(0.515); scene.add(rrCrater);
const tinyMoai = ROADS.map((_, i) => moai({ h: 0.42, pukao: i % 3 === 0 }));
// rueda de madera y buey (lo que NO tenían)
const wheelG = new THREE.Group(); wheelG.position.set(MX + 0.45, 0.5, 2.3); scene.add(wheelG);
{ const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 10, 30), flat(0x8a5a33)), 0.014); wheelG.add(rim);
  const hub = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 14), flat(0x6a4024)), 0.012); hub.rotation.x = PI / 2; wheelG.add(hub);
  for (let i = 0; i < 6; i++) { const sp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 8), flat(0x9a6a3e)), 0.008); sp.rotation.z = i * PI / 6; wheelG.add(sp); } }
const ox = new THREE.Group(); ox.position.set(MX + 1.5, 0, 2.2); ox.rotation.y = -1.25; scene.add(ox);
{ const brown = flat(0x8a5a3a), dk = flat(0x5a3a26);
  const b = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.5, 6, 14), brown), 0.02); b.rotation.z = PI / 2; b.position.y = 0.62; ox.add(b);
  for (const [x, z] of [[-0.3, 0.14], [0.3, 0.14], [-0.3, -0.14], [0.3, -0.14]]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 8), brown), 0.012); l.position.set(x, 0.21, z); ox.add(l); }
  const hd = new THREE.Group(); hd.position.set(0.6, 0.76, 0); ox.add(hd); ox.userData.hd = hd;
  hd.add(outlined(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.28), brown), 0.016));
  const snout = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.24), flat(0xd9a48a)), 0.01); snout.position.set(0.18, -0.05, 0); hd.add(snout);
  for (const z of [-1, 1]) { const hn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 8), flat(0xf0e4c8)), 0.008); hn.position.set(0.0, 0.17, z * 0.17); hn.rotation.x = z * -0.7; hd.add(hn);
    const e = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), basic(0xffffff)); e.position.set(0.09, 0.05, z * 0.141); e.rotation.y = z > 0 ? 0 : PI; hd.add(e);
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.018, 10), INK); p.position.set(0.1, 0.05, z * 0.143); p.rotation.y = z > 0 ? 0 : PI; hd.add(p); }
  const tail = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.36, 6), dk), 0.006); tail.geometry.translate(0, -0.18, 0); tail.position.set(-0.55, 0.75, 0); ox.add(tail); ox.userData.tail = tail; }

// =====================================================================================
// CAMINO (x = 120): camino de tierra, moai caídos al costado y la hipótesis de arrastrarlos acostados
// =====================================================================================
surface(scene, tex.grass({ base: '#62703e', blade: '#4e5a32', light: '#7a8a4a', seed: 7 }, 12, 9), 44, 30, RX + 4, 0.001, 0, true);
{ const road = canvasTex(512, 64, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6e5a46'); gr.addColorStop(0.2, '#a88a64'); gr.addColorStop(0.5, '#b89a70'); gr.addColorStop(0.8, '#a88a64'); gr.addColorStop(1, '#6e5a46'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const r = rng(9); g.fillStyle = 'rgba(80,60,40,0.4)'; for (let i = 0; i < 70; i++) g.fillRect(r() * W, r() * H, 6, 3); });
  road.wrapS = THREE.RepeatWrapping; road.repeat.set(6, 1);
  surface(scene, road, 30, 2.4, RX + 4, 0.004, 0, true); }
hills(scene, RX + 4, -16, [[-8, 9, 0x3e3e66], [3, 11, 0x35355e], [13, 8, 0x40406a]]);
picture(scene, 22, 6, RX + 6, 2.6, -15.5, (g, W, H) => { g.fillStyle = '#4c4470'; g.beginPath(); g.moveTo(0, H); g.lineTo(W * 0.3, H * 0.3); g.quadraticCurveTo(W * 0.5, H * 0.12, W * 0.66, H * 0.3); g.lineTo(W, H); g.fill(); g.fillStyle = '#c07a7a'; g.fillRect(W * 0.36, H * 0.2, W * 0.26, H * 0.03); }, 384);
const clC = k.cloud(RX + 1, 6.5, -13, 1.2), clD = k.cloud(RX + 9, 7.5, -13, 1.0); for (const cl of [clC, clD]) cl.children[0].material.color.set(0xc07a8e);
k.birds([[RX + 4, 5.5, 2], [RX + 4, 6.4, 8]], -10);
grass(RX + 4, 0, 30, 9, 200, 31, [0x4e5a32, 0x62703e, 0x7a8a4a], (x, z) => Math.abs(z) < 1.4 || (x > RX + 5 && x < RX + 14 && z < -0.9 && z > -3));
const dragged = moai({ h: 3.4 }), XD0 = RX - 2.2;
const logs = [0, 1, 2, 3].map(i => { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.3, 14), flat(0x7a5232)), 0.012); l.rotation.x = PI / 2; scene.add(l);
  const ring = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12), basic(0xc9a070)); ring.position.y = 0.652; ring.rotation.x = -PI / 2; l.add(ring); l.userData.x0 = XD0 + 0.3 + i * 0.85; return l; });
const dragRope = makeRope(9);
const fallen = [['down', RX + 6.0, -1.9, 0.2, 3.6], ['side', RX + 9.2, -1.75, -0.1, 3.4], ['down', RX + 12.4, -2.1, -0.25, 3.8], ['up', RX + 14.6, -1.6, 0.15, 3.2]]
  .map(([how, x, z, yaw, h]) => { const mo = moai({ h, color: TUFF_D + 0x0a0a0a }); lay(mo, how, x, z, yaw); return mo; });
{ const r = rng(19); for (let i = 0; i < 10; i++) { const st = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 + r() * 0.1), flat(0x6a6070)), 0.012); st.position.set(RX - 4 + r() * 20, 0.05, -1.4 - r() * 0.4); scene.add(st); } }

// =====================================================================================
// PRUEBA EN HAWÁI (x = 160): camino de tierra, palmeras, montañas; la réplica de hormigón
// =====================================================================================
surface(scene, tex.grass({ base: '#5f9a4a', blade: '#4a7e3a', light: '#7ab45a', seed: 9 }, 12, 9), 44, 30, TX, 0.001, 0, true);
{ const road = canvasTex(64, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#7a5e42'); gr.addColorStop(0.2, '#b08a62'); gr.addColorStop(0.5, '#c09a6e'); gr.addColorStop(0.8, '#b08a62'); gr.addColorStop(1, '#7a5e42'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const r = rng(10); g.fillStyle = 'rgba(80,60,40,0.4)'; for (let i = 0; i < 70; i++) g.fillRect(r() * W, r() * H, 3, 6); });
  road.wrapT = THREE.RepeatWrapping; road.repeat.set(1, 5);
  surface(scene, road, 2.6, 26, TX, 0.004, -3, true); }
picture(scene, 40, 10, TX, 4.2, -18, (g, W, H) => { g.fillStyle = '#4f6f8f'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.5); g.quadraticCurveTo(W * 0.2, H * 0.1, W * 0.38, H * 0.32); g.quadraticCurveTo(W * 0.55, H * 0.0, W * 0.75, H * 0.28); g.quadraticCurveTo(W * 0.9, H * 0.15, W, H * 0.4); g.lineTo(W, H); g.fill();
  g.fillStyle = '#3f6a5a'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.72); g.quadraticCurveTo(W * 0.3, H * 0.5, W * 0.55, H * 0.66); g.quadraticCurveTo(W * 0.8, H * 0.5, W, H * 0.7); g.lineTo(W, H); g.fill();
  g.fillStyle = '#4a7a5a'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(W * i / 25, H * (0.74 + 0.04 * Math.sin(i * 1.7)), 26, 0, 7); g.fill(); } }, 512);
const clE = k.cloud(TX - 3, 7.2, -14, 1.3), clF = k.cloud(TX + 4, 8.4, -14, 1.0); for (const cl of [clE, clF]) cl.children[0].material.color.set(0xf4e4ec);
k.birds([[TX, 6.5, 1], [TX, 7.4, 7], [TX, 6.0, 12]], -10);
const palms = [];
function palm(x, z, h = 4.2, lean = 0.2) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const tr = flat(0x8a6a46), lf = flat(0x3f8a4a), lf2 = flat(0x56a85a);
  let px = 0, py = 0; const n = 7;
  for (let i = 0; i < n; i++) { const a = lean * (i / n); const seg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11 - i * 0.008, 0.13 - i * 0.008, h / n + 0.05, 10), tr), 0.012); const dy = h / n;
    seg.position.set(px + Math.sin(a) * dy / 2, py + Math.cos(a) * dy / 2, 0); seg.rotation.z = -a; g.add(seg); px += Math.sin(a) * dy; py += Math.cos(a) * dy; }
  const crown = new THREE.Group(); crown.position.set(px, py, 0); g.add(crown);
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; const f = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.6, 4), i % 2 ? lf : lf2), 0.012); f.scale.set(1, 1, 0.25); f.geometry.translate(0, 0.8, 0); f.rotation.set(0, a, 1.9); crown.add(f); }
  for (let i = 0; i < 3; i++) { const cc = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), flat(0x6a4a2a)), 0.01); cc.position.set(Math.cos(i * 2.1) * 0.12, -0.1, Math.sin(i * 2.1) * 0.12); crown.add(cc); }
  palms.push({ g, crown, k: x }); return g;
}
palm(TX - 4.8, -4.5, 4.4, 0.25); palm(TX + 5.2, -5.5, 4.8, -0.3); palm(TX - 6.4, 0.8, 4.0, 0.3); palm(TX + 6.6, 0.2, 4.2, -0.2); palm(TX - 2.8, -8, 4.6, 0.1); palm(TX + 3.0, -9, 4.4, -0.15);
grass(TX, 0, 22, 12, 160, 41, [0x4a7e3a, 0x5f9a4a, 0x7ab45a], (x, z) => Math.abs(x - TX) < 5.6 && z > -5 && z < 5);
const replica = moai({ h: 3.0, color: 0x9c9890 });
const Z0 = -2.5;
const ropeL = makeRope(10), ropeR = makeRope(10), ropeB = makeRope(10);

// gente y nubes de fondo (movimiento constante)
{ const W = (toon, cx, z, speed, off, dir = 1, span = 13) => k.walker({ toon, cx, z, speed, off, dir, span });
  const rap = (shirt, skin) => ({ shirt, skin, hair: 0x1e1814, detail: ['belt'] });
  W(rap(0xd2b27e, 0xb9805a), IX, 3.4, 0.8, 1, 1); W(rap(0x9a6a4a, 0xc08a60), IX, 1.8, 0.6, 7, -1);
  W(rap(0xc9a878, 0xb07650), QX, 3.2, 0.7, 2, -1); W(rap(0xd2b27e, 0xc08a60), QX, 2.0, 0.9, 8, 1);
  W(rap(0x9a6a4a, 0xb9805a), RX + 4, -3.6, 0.8, 3, 1, 22); W(rap(0xc9a878, 0xb07650), RX + 4, -4.6, 0.6, 9, -1, 22);
  W({ shirt: 0xd04a4a, hair: 0x3a2a1e, detail: ['stripes'] }, TX, -10, 0.8, 4, 1, 22); W({ shirt: 0x4f9a8a, hair: 0xb07a3c }, TX, -11.5, 0.7, 10, -1, 22);
  k.cloud(QX - 6, 8.2, -12, 1.5); k.cloud(QX + 5, 9.4, -13, 1.2); k.cloud(IX + 8, 9.0, -26, 1.3); k.birds([[QX, 6.5, 1], [QX, 7.5, 6]], -9); }

// =====================================================================================
// POSES
// =====================================================================================
const head = { e: V(0, 0, 0), c: V(0, 0, 0), h: V(0, 0, 0), l: V(0, 0, 0), x: V(0, 0, 0), d: V(0, 0, 0) };
const EX = IX + 3.9, EZ = 0.4;
const W0 = T.dieciocho + 0.3, W1 = T.cuarenta + 0.25, OM = PI;
const walkState = t => { const ph = OM * (t - W0), env = win(t, W0, W1, 0.6);
  return { ph, env, theta: 0.14 * Math.sin(ph) * env, yaw: -0.15 * Math.cos(ph) * env, z: Z0 + 3.5 * lin(t, W0, W1) - 0.03 * Math.sin(2 * ph) * env, lean: 0.06 * env }; };

function poseElder(t) {
  const on = (t < c[4] || (t >= c[5] && t < c[6])); elder.root.visible = on; if (!on) return;
  let p;
  if (t < c[3]) p = { x: EX, z: EZ, face: -0.5, look: V(IX, 2.5, -2), mood: 'neutral', handL: V(EX - 0.25, 0.9, EZ + 0.2), wL: 0.3 };
  else if (t < c[4]) p = { x: EX, z: EZ, face: 0.55, y: hop(t, T.ochenta - 0.1, 0.14),
    look: t < T.grande ? V(EX, 1.5, 9) : t < T.ochenta - 0.2 ? V(IX + 5.9, 5.0, -1.6) : V(EX + 0.4, 1.6, 9),
    handR: t > T.grande ? V(EX + 0.4, 1.75 + 0.05 * Math.sin(t * 6), EZ + 0.15) : V(EX + 0.3, 0.95, EZ + 0.3), wR: t > T.grande ? 1 : 0.5,
    handL: t > T.ochenta ? V(EX - 0.18, 1.3, EZ + 0.25) : V(EX - 0.25, 0.9, EZ + 0.2), wL: 0.8,
    ...moodAt(t, [[0, 'neutral'], [T.grande, 'happy'], [T.ochenta - 0.1, 'surprised']]) };
  else p = { x: EX, z: EZ, face: -0.3, squash: settle(t, T.caminaron, 0.12) * breathe(t), y: hop(t, T.caminaron - 0.1, 0.16),
    look: t < T.respuesta + 0.3 ? V(EX - 0.5, 1.5, 9) : t < T.caminaron - 0.2 ? V(IX + 0.5, 3.0, -2) : V(EX - 0.3, 1.6, 9),
    handL: t < T.respuesta + 0.3 ? talk(t, EX, EZ, -1, 1) : V(EX - 0.5, 1.5 + 0.1 * Math.sin(t * 5), EZ + 0.1), wL: 0.85, handR: talk(t, EX, EZ, 1, 2), wR: 0.6,
    ...moodAt(t, [[0, 'neutral'], [T.respuesta, 'sly'], [T.caminaron, 'happy']]) };
  elder.pose(alive({ blink: blinkAt(t, 0.3), squash: breathe(t), ...p }, t, 1)); elder.head.getWorldPosition(head.e);
}

function poseCarver(t) {
  const on = t >= c[1] && t < c[3]; carver.root.visible = on; toki.visible = on; if (!on) return;
  const x = RKX + 1.85, z = -0.5, hitPh = (t * 2.6) % 1, strike = hitPh < 0.25 ? 1 - hitPh / 0.25 : (hitPh - 0.25) / 0.75;
  const hx = RKX + 0.95, hy = 1.0 + 0.35 * strike, hz = -0.45;
  carver.pose(alive({ x, z, face: -1.15, crouch: 0.55, lean: 0.25 + 0.1 * strike, squash: breathe(t),
    look: t < T.medio - 0.2 ? V(hx, 0.9, hz) : V(x - 0.4, 1.4, 9),
    handR: V(hx + 0.05, hy, hz + 0.12), wR: 1, handL: V(hx + 0.25, 0.95, hz + 0.3), wL: 0.8, blink: blinkAt(t, 1.1),
    ...moodAt(t, [[0, 'effort'], [T.medio - 0.2, 'happy']]) }, t, 2));
  carver.hand(1, toki.position); toki.rotation.z = -0.6 + strike;
  carver.head.getWorldPosition(head.c);
}

function poseDraggers(t) {
  const on = t >= c[6] && t < c[8]; dragged.root.visible = on; logs.forEach(l => { l.visible = on; }); draggers.forEach(d => { d.root.visible = on; }); if (!on) { dragRope.hide(); return; }
  const xD = XD0 + 1.0 * lin(t, c[6], c[8]);
  lay(dragged, 'up', xD, 0);
  dragged.root.position.y = 0.35 * dragged.s + 0.24;
  logs.forEach(l => { const dx = (xD - XD0) * 0.5; l.position.set(l.userData.x0 + dx, 0.12, 0); l.rotation.y = 0; l.rotation.set(PI / 2, 0, 0); l.rotateOnWorldAxis(V(0, 0, 1), -dx / 0.12); });
  dragged.root.updateMatrixWorld(true); dragged.att[3].getWorldPosition(tmp);
  const E = tmp2.set(xD + 3.4 + 3.3, 0.95, 0.25);
  dragRope.set(tmp, E, 0.08, 1);
  draggers.forEach((d, i) => { const f = 0.42 + i * 0.2; dragRope.point(f, tmp3); const x = tmp3.x + 0.05, z = 0.55;
    const pull = 0.5 + 0.5 * Math.sin(t * 3.2 + i * 0.6);
    d.pose(alive({ x, z, face: PI / 2 - 0.65, walk: 0.7, phase: (x - XD0) / 0.5 + i * 0.3, stride: 0.25, lean: 0.25 + 0.12 * pull, crouch: 0.15 * pull,
      handL: dragRope.point(f - 0.035, V(0, 0, 0)), handR: dragRope.point(f + 0.035, V(0, 0, 0)), wL: 1, wR: 1,
      look: t < T.troncos - 0.3 ? V(x + 1.5, 1.3, 3) : V(x + 0.3, 1.4, 9), blink: blinkAt(t, i * 0.7), mood: t < T.troncos - 0.3 ? 'effort' : 'worried' }, t, 3 + i));
    if (i === 1) d.head.getWorldPosition(head.d); });
}

function poseTest(t) {
  const on = t >= c[8] && t < T.pero; [replica.root, ...left.map(p => p.root), ...right.map(p => p.root), ...rear.map(p => p.root)].forEach(r => { r.visible = on; });
  critic.root.visible = on && t >= c[12];
  if (!on) { ropeL.hide(); ropeR.hide(); ropeB.hide(); return; }
  const w = walkState(t);
  replica.root.position.set(TX, 0, w.z); rock(replica, w.theta, w.yaw, w.lean); replica.root.updateMatrixWorld(true);
  const aL = replica.att[0].getWorldPosition(V(0, 0, 0)), aR = replica.att[1].getWorldPosition(V(0, 0, 0)), aB = replica.att[2].getWorldPosition(V(0, 0, 0));
  const kB = prog(t, T.atras - 0.15, T.atras + 0.55), kL = prog(t, T.costado - 0.7, T.costado), kR = prog(t, T.costado - 0.35, T.costado + 0.35);
  const L = Math.max(0, -Math.sin(w.ph)) * w.env, R = Math.max(0, Math.sin(w.ph)) * w.env;
  const EL = V(TX - 5.2 + 0.25 * L, 0.85, w.z + 0.3), ER = V(TX + 5.2 - 0.25 * R, 0.85, w.z + 0.3), EB = V(TX + 1.7, 0.85, w.z - 4.6);
  ropeL.set(aL, EL, 0.18 * (1 - L), kL); ropeR.set(aR, ER, 0.18 * (1 - R), kR); ropeB.set(aB, EB, 0.12, kB);
  const cheer = t > W1 + 0.1 && t < c[12], crit = t >= c[12];
  const group = (list, rope, kk, side, pull) => list.forEach((p, i) => {
    const f = 0.36 + i * 0.19, P = rope.point(f, V(0, 0, 0)), x = P.x - side * 0.12 * pull, z = (side ? w.z + 0.3 : P.z) + (side ? 0.3 : 0), ready = prog(t, (side < 0 ? T.costado - 0.7 : side > 0 ? T.costado - 0.35 : T.atras) + 0.5 * f, (side < 0 ? T.costado - 0.7 : side > 0 ? T.costado - 0.35 : T.atras) + 0.5 * f + 0.3);
    const xs = side ? x : P.x + 0.32, zs = side ? z : P.z;
    const lead = i === 0 && side !== 0;
    let pp;
    if (cheer) pp = { x: xs, z: zs, face: side ? -side * 0.35 : 0.1, y: hop(t, W1 + 0.15 + i * 0.07, 0.2), handL: V(xs - 0.3, 1.75, zs + 0.1), handR: V(xs + 0.3, 1.75, zs + 0.1), wL: 1, wR: 1, look: V(xs, 1.6, 9), mood: 'happy' };
    else if (ready < 0.02 || kk < f) {
      const talking = lead && t < c[9];
      pp = { x: xs, z: zs, face: side ? -side * 0.45 : 0.2, look: talking ? V(xs - side * 0.4, 1.45, 9) : V(TX, 2.0, w.z), squash: breathe(t, i),
        handL: talking && side > 0 ? talk(t, xs, zs, -1, i) : null, handR: talking && side < 0 ? talk(t, xs, zs, 1, i) : null, wL: talking ? 0.8 : 0, wR: talking ? 0.8 : 0,
        ...(talking ? moodAt(t, [[0, 'happy'], [T.replica, 'neutral'], [T.cuatro, 'surprised'], [c[9], 'neutral']]) : { mood: 'neutral' }) };
    } else {
      const ld = side ? pull : 0.4 * w.env;
      pp = { x: xs, z: zs, face: side ? side * -(PI / 2 - 0.55) : 0.15, lean: -0.32 * ld, crouch: 0.3 * ld, walk: 0.35 * w.env, phase: (w.z - Z0) / 0.5 + i * 0.25, stride: 0.22,
        handL: rope.point(f - 0.03, V(0, 0, 0)), handR: rope.point(f + 0.03, V(0, 0, 0)), wL: ready, wR: ready,
        look: side ? V(xs - side * 1.2, 1.5, zs + 3) : V(xs + 0.4, 1.5, 9), mood: ld > 0.35 ? 'effort' : (w.env > 0.3 ? 'happy' : 'neutral') };
    }
    if (crit) { pp.look = V(TX + 0.9, 1.45, 3.4); pp.mood = lead && t > T.debate ? 'angry' : 'surprised'; if (lead && t > T.debate) { pp.handR = talk(t, xs, zs, 1, 2); pp.wR = 0.9; } pp.face = side > 0 ? -0.5 : 0.4; }
    p.pose(alive({ blink: blinkAt(t, i * 0.53 + side), ...pp }, t, 6 + i + side * 4));
  });
  group(left, ropeL, kL, -1, L); group(right, ropeR, kR, 1, R); group(rear, ropeB, kB, 0, 0);
  hunt.head.getWorldPosition(head.h); lipo.head.getWorldPosition(head.l);
  if (critic.root.visible) {
    const cx = TX + 0.9, cz = 3.4;
    critic.pose(alive({ x: cx, z: cz, face: -0.15, squash: breathe(t, 5), tilt: 0.12 * Math.sin(t * 5) * (t < T.debate ? 1 : 0),
      look: t < T.debate - 0.1 ? V(cx - 0.2, 1.5, 9) : V(TX + 2.1, 1.45, w.z + 0.6), handL: V(cx + 0.16, 1.0, cz + 0.27), handR: V(cx - 0.16, 0.96, cz + 0.28), wL: 1, wR: 1,
      blink: blinkAt(t, 0.9), ...moodAt(t, [[0, 'sly'], [T.show - 0.2, 'angry']]) }, t, 13));
    critic.head.getWorldPosition(head.x);
  }
}

// =====================================================================================
// CUADRO
// =====================================================================================
const tinyFrom = V(0, 0, 0), tinyTo = V(0, 0, 0);
function frame(t) {
  const night = t >= T.pero, day = t >= c[8] && !night;
  scene.background = night ? skyTex.night : day ? skyTex.day : skyTex.dusk;
  k.light.sun.color.set(night ? 0xbfc8ff : day ? 0xfff0d6 : 0xffe2c8); k.light.sun.intensity = night ? 1.5 : 1.8;
  sunGlow.visible = sunDisc.visible = sunPath.visible = !night; moon.visible = night; for (const cl of [clA, clB]) cl.children[0].material.color.set(night ? 0x2e3266 : 0xc07a8e);
  stars.forEach(s => { s.visible = night || t < c[1] + 0.1; s.material.opacity = 1; s.scale.setScalar((night ? 1 : 0.55) * (0.7 + 0.3 * Math.sin(t * 3 + s.userData.tw))); });
  seaTex.offset.set(0.01 * Math.sin(t * 0.5), -t * 0.03);
  foam.forEach(f => { const u = ((t * 0.5 + f.userData.k) % 1); f.material.opacity = 0.8 * Math.sin(PI * u); f.scale.set(1.2 + 1.2 * u, 0.4 + 0.3 * u, 0.6); });
  tufts.forEach(g => { g.rotation.z = 0.16 * Math.sin(t * 2.2 + g.userData.k) + 0.08; g.rotation.x = 0.05 * Math.sin(t * 1.7 + g.userData.k); });
  palms.forEach(p => { p.crown.rotation.z = 0.08 * Math.sin(t * 1.4 + p.k); p.crown.rotation.x = 0.05 * Math.sin(t * 1.1 + p.k); });

  // ahu: el moai de ojos se balancea al decir "caminando", "caminaron" y al final
  const hk = win(t, T.caminando - 0.1, c[1] + 0.05, 0.25), mk = win(t, T.caminaron - 0.15, c[6] + 0.05, 0.2), nk = win(t, T.pero + 0.1, END + 3, 0.4);
  const hph = OM * 1.15 * (t - T.caminando), nph = OM * (t - T.pero - 0.1);
  rock(hero, 0.09 * Math.sin(hph) * Math.max(hk, mk) + 0.13 * Math.sin(nph) * nk, -0.12 * Math.cos(nph) * nk + 0.05 * Math.sin(hph) * hk, 0.04 * nk);
  hero.root.position.set(IX, 0.6, -2.0 + 0.25 * lin(t, T.pero + 0.1, END + 1.5));
  AHU.forEach((mo, i) => { if (mo !== hero) rock(mo, 0.035 * Math.sin(OM * (t - T.caminaron) + i) * mk + 0.05 * Math.sin(OM * (t - T.leyenda12) + i * 1.3) * win(t, T.leyenda12, END + 3, 0.4), 0, 0); });
  puffHook(t, T.caminando + 0.45, IX + 0.6, -1.4, 1, 0.65); puffHook(t, T.caminando + 1.45, IX - 0.6, -1.4, -1, 0.65);
  puffNight(t, T.pero + 0.6, IX + 0.6, -1.3, 1, 0.65); puffNight(t, T.pero + 1.6, IX - 0.6, -1.2, -1, 0.65);
  paro.root.rotation.z = 0;

  // cantera: cabezas quietas, polvo y chispas del tallado
  poseCarver(t);
  if (t >= c[1] && t < c[3]) { const base = Math.floor(t * 2.6); for (let j = 0; j < 3; j++) puffChip(t, (base - j) / 2.6 + 0.02, RKX + 1.0, -0.35, 1, 0.95); }

  // mapa: rueda que gira, buey que mueve la cola; los moai chiquitos salen por los caminos
  wheelG.rotation.z = -t * 0.8; const wk = t >= c[4] && t < c[5] ? popIn(t, c[4] + 0.05, T.reparten + 0.1) : 0; wheelG.scale.setScalar(Math.max(wk, 0.001)); wheelG.visible = wk > 0.01;
  const ok = t >= c[4] && t < c[5] ? popIn(t, T.ruedas + 0.1, T.reparten + 0.2) : 0; ox.scale.setScalar(Math.max(ok, 0.001)); ox.visible = ok > 0.01;
  ox.userData.tail.rotation.x = 0.4 * Math.sin(t * 5); ox.userData.hd.rotation.z = 0.08 * Math.sin(t * 2.3);
  tinyMoai.forEach((mo, i) => { const u = prog(t, T.reparten - 0.4 + i * 0.12, T.reparten + 1.2 + i * 0.1); const [ru, rv] = ROADS[i];
    mapXZ(RR[0], RR[1], tinyFrom); mapXZ(ru, rv, tinyTo); const cu = 1 - u;
    const qx = lerp(RR[0], ru, 0.5) + 20 / 1024, qv = lerp(RR[1], rv, 0.5) - 20 / 1024; const mid = mapXZ(qx, qv, V(0, 0, 0));
    mo.root.position.set(cu * cu * tinyFrom.x + 2 * cu * u * mid.x + u * u * tinyTo.x, 0.02, cu * cu * tinyFrom.z + 2 * cu * u * mid.z + u * u * tinyTo.z);
    const vis = t >= c[4] && t < c[5] && t > T.reparten - 0.5 + i * 0.12; mo.root.visible = vis;
    const sc = vis ? back(lin(t, T.reparten - 0.5 + i * 0.12, T.reparten - 0.2 + i * 0.12)) : 0; mo.root.scale.setScalar(Math.max(sc, 0.001));
    rock(mo, 0.18 * Math.sin(t * 9 + i) * (u > 0 && u < 1 ? 1 : 0), Math.atan2(tinyTo.x - tinyFrom.x, tinyTo.z - tinyFrom.z), 0); });

  poseElder(t); poseDraggers(t); poseTest(t);

  // signos
  qMarks.forEach((m, i) => { const onHook = t < c[1] ? popIn(t, T.caminando + 0.1, c[1]) : 0, onDrag = t >= c[6] && t < c[7] ? popIn(t, T.acostadas - 0.1, c[7]) : 0, onEnd = 0;
    const pos = t < c[1] ? tmp.set(IX, 5.6, -1.6) : t < c[7] ? tmp.set(XD0 + 1.8, 1.7, 0) : tmp.set(IX, 5.6, -1.4);
    k.glyphAt(m, pos, [-0.55, 0, 0.55][i], [0, 0.22, 0][i] + 0.05 * Math.sin(t * 5 + i), Math.max(onHook, onDrag, onEnd) * 1.2, 0.15 * Math.sin(t * 4 + i)); });
  k.glyphAt(bang, head.e, 0.5, 0.25, t >= c[3] && t < c[4] ? popIn(t, T.ochenta, c[4]) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(xWheel, wheelG.position, 0, 0, t >= c[4] && t < c[5] ? popIn(t, T.ruedas + 0.2, T.reparten + 0.1) : 0, -0.1);
  k.glyphAt(xOx, tmp.set(ox.position.x - 0.15, 0.62, ox.position.z - 0.15), 0, 0, t >= c[4] && t < c[5] ? popIn(t, T.animales + 0.25, T.reparten + 0.2) : 0, 0.1);
  k.glyphAt(check, tmp.set(RX + 9.2, 1.9, -1.75), 0, 0, t >= c[7] && t < c[8] ? popIn(t, T.pie - 0.2, c[8]) : 0, 0.1 * Math.sin(t * 4));
  sparks.forEach((m, i) => { const on = t >= c[2] && t < c[3] ? popIn(t, c[2], c[3]) : 0, u = (t * 2.6 + i / 6) % 1;
    k.glyphAt(m, tmp.set(RKX + 1.0, 1.0, -0.2), (i - 2.5) * 0.12 * (1 + u), 0.15 + 0.5 * u, on * Math.sin(PI * u), t * 3 + i); });
  chips.forEach((m, i) => { const on = t >= c[1] && t < c[2] ? popIn(t, T.moai1, c[2]) : 0, u = (t * 2.6 + i / 4) % 1;
    k.glyphAt(m, tmp.set(RKX + 1.0, 1.0, -0.2), (i - 1.5) * 0.15 * (1 + u), 0.1 + 0.4 * u, on * Math.sin(PI * u), t * 4 + i); });
  mana.forEach((m, i) => { const on = (t >= c[5] && t < c[6] ? popIn(t, T.respuesta - 0.2, c[6]) : 0) + (t >= T.pero ? popIn(t, T.pero + 0.2, END + 3) : 0), u = (t * 0.35 + i / 8) % 1, mo = AHU[i % 5];
    k.glyphAt(m, mo.root.position, (i % 2 ? 0.7 : -0.7) * (0.8 + 0.3 * Math.sin(t + i)), 1.2 + 3.2 * u, on * Math.sin(PI * u) * 1.1, t * 2 + i); });
  sweat.forEach((m, i) => { const p = i < 2 ? head.d : (i === 2 ? head.l : head.h); const on = i < 2 ? (t >= c[6] && t < c[7] ? popIn(t, c[6] + 0.4, c[7]) : 0) : (t >= W0 && t < W1 ? win(t, W0, W1, 0.3) : 0); const u = (t * 1.4 + i * 0.37) % 1;
    k.glyphAt(m, p, (i % 2 ? 0.34 : -0.34), 0.25 - 0.4 * u, on * Math.sin(PI * u), 0); });
  // polvo a cada paso de la réplica
  if (t >= W0 && t < W1 + 0.6) { const w = walkState(t); for (let n = 1; n < 10; n++) { const ts = W0 + n - 0.5; const side = n % 2 ? 1 : -1; (n % 2 ? puffStep : puffStepB)(t, ts, TX + side * 0.4, w.z + 0.2, side, 0.05); } }
  puffDrag(t, c[6] + 0.2, XD0 + 0.4, 0.4, -1, 0.05); puffDrag(t, c[6] + 2.2, XD0 + 0.9, 0.4, -1, 0.05);
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const hx = TX + 2.1;            // Hunt (primero de la derecha) antes de caminar
const EXTRA = [
  { t: T.novec + 0.9, pos: [IX + 2.8, 2.0, 7], look: [IX + 2.4, 3.0, -2], glide: true },
  { t: T.leyenda + 0.9, pos: [IX - 2.2, 1.6, 6], look: [IX - 1.2, 2.8, -2] },
  { t: c[1] + 1.3, pos: [QX + 2.6, 2.6, 9], look: [QX + 2, 2, -3], glide: true },
  { t: T.cantera + 1.0, pos: [QX + 3.5, 1.4, 6.5], look: [QX + 2.4, 1.2, -4.5] },
  { t: c[2] + 1.2, pos: [RKX - 1.2, 1.6, 3.8], look: [RKX - 0.4, 1.0, -1.5] },
  { t: c[2] + 2.4, pos: [RKX + 2.4, 1.2, 3.6], look: [RKX + 1, 1.0, -0.4], glide: true },
  { t: c[3] + 1.4, pos: [IX + 5.6, 4.5, 7], look: [IX + 5.7, 5.5, -1.6] },
  { t: T.ochenta + 0.8, pos: [EX - 0.6, 1.9, 2.2], look: [EX, 1.7, EZ] },
  { t: c[4] + 1.0, pos: [MX - 1.5, 3.5, 6], look: [MX - 1, 0.5, 1.5], glide: true },
  { t: T.reparten + 0.9, pos: [MX + 2.5, 8, 3], look: [MX + 0.5, 0, -1] },
  { t: c[5] + 1.0, pos: [EX + 0.8, 1.9, 3.2], look: [EX - 0.2, 1.6, EZ] },
  { t: T.caminaron + 0.5, pos: [IX - 2.6, 1.4, 5], look: [IX - 0.5, 2.6, -2], glide: true },
  { t: c[6] + 1.3, pos: [XD0 + 3, 1.2, 5], look: [XD0 + 2, 0.7, 0], glide: true },
  { t: T.troncos + 0.9, pos: [XD0 + 4.5, 2.0, 3.5], look: [XD0 + 3.5, 0.8, 0.4] },
  { t: c[7] + 1.3, pos: [RX + 8, 2.2, 5.5], look: [RX + 9, 0.9, -1.7], glide: true },
  { t: c[8] + 1.3, pos: [TX + 3.2, 1.6, 3.2], look: [TX + 2.4, 1.4, -2.2] },
  { t: T.carl + 1.2, pos: [TX - 0.8, 2.4, 5], look: [TX, 1.6, -2.5] },
  { t: c[9] + 1.2, pos: [TX + 3, 1.5, 5], look: [TX + 1.5, 1.2, -2.5], glide: true },
  { t: T.caminara + 0.9, pos: [TX - 3, 1.2, 5.5], look: [TX, 1.5, -0.5] },
  { t: c[11] + 0.3, pos: [TX + 3.5, 1.0, 6], look: [TX, 1.6, 0.3] },
  { t: T.show + 0.8, pos: [TX - 0.5, 1.6, 7], look: [TX + 0.9, 1.45, 3.4] },
  { t: T.leyenda12 + 0.9, pos: [IX + 2, 2.2, 8], look: [IX, 3, -2] },
  { t: T.leyenda12 + 2.2, pos: [IX - 1.8, 1.5, 6], look: [IX, 3, -2], glide: true },
];
k.shots([
  ...EXTRA,
  { t: 0, pos: [IX, 3.4, 16], look: [IX, 3.0, -4] },
  { t: T.novec - 0.1, pos: [IX - 1.6, 2.4, 9], look: [IX - 0.8, 2.6, -2], glide: true },
  { t: T.leyenda - 0.4, pos: [IX, 3.2, 5.0], look: [IX, 3.1, -2] },
  { t: T.caminando - 0.15, pos: [IX + 0.5, 1.2, 5.4], look: [IX, 2.6, -2] },
  { t: c[1], pos: [QX, 3.2, 13], look: [QX, 3.0, -4], cut: true },
  { t: T.cantera - 0.15, pos: [QX - 1.0, 2.2, 7.5], look: [QX - 0.6, 2.0, -3.5] },
  { t: c[2], pos: [RKX + 0.3, 3.8, 3.4], look: [RKX + 0.1, 0.9, -1.3] },
  { t: T.algunas - 0.15, pos: [RKX + 1.7, 1.75, 2.5], look: [RKX + 1.4, 1.0, -0.4] },
  { t: c[3], pos: [IX + 5.0, 2.4, 9.5], look: [IX + 5.3, 3.1, -1.5], cut: true },
  { t: T.grande - 0.15, pos: [IX + 5.0, 0.6, 5.6], look: [IX + 5.6, 3.8, -1.5] },
  { t: T.ochenta - 0.2, pos: [EX + 0.3, 1.5, 3.0], look: [EX + 0.1, 1.45, EZ] },
  { t: c[4], pos: [MX + 0.95, 2.1, 7.0], look: [MX + 0.95, 0.6, 2.3], cut: true },
  { t: T.animales - 0.15, pos: [MX + 1.5, 1.5, 4.7], look: [MX + 1.45, 0.75, 2.2] },
  { t: T.reparten - 0.55, pos: [MX + 0.5, 12.5, 5.5], look: [MX + 0.3, 0, -1.4] },
  { t: c[5], pos: [EX - 0.05, 1.65, 4.2], look: [EX - 0.3, 1.75, -0.5], cut: true },
  { t: T.respuesta, pos: [EX - 0.2, 1.55, 2.6], look: [EX - 0.3, 1.45, EZ] },
  { t: T.caminaron - 0.2, pos: [IX + 0.3, 2.4, 6.6], look: [IX, 2.9, -2] },
  { t: c[6], pos: [RX + 2.2, 2.6, 9.5], look: [RX + 2.3, 0.8, 0], cut: true },
  { t: T.acostadas - 0.15, pos: [XD0 + 8.5, 2.4, 5.5], look: [XD0 + 4.0, 0.8, 0] },
  { t: T.troncos - 0.15, pos: [XD0 + 1.6, 1.7, 4.4], look: [XD0 + 1.6, 0.5, 0] },
  { t: c[7], pos: [RX + 5.0, 3.4, 7.2], look: [RX + 6.5, 0.6, -1.2] },
  { t: T.pistas - 0.15, pos: [RX + 11.5, 3.0, 6.5], look: [RX + 10.5, 0.5, -1.4], glide: true },
  { t: T.pistas + 0.6, pos: [RX + 9.5, 1.4, 3.0], look: [RX + 9.2, 0.9, -1.7] },
  { t: c[8], pos: [TX, 2.4, 9.5], look: [TX, 1.7, -2], cut: true },
  { t: T.terry - 0.15, pos: [hx - 0.1, 1.6, 1.1], look: [hx, 1.42, -2.2] },
  { t: T.carl - 0.1, pos: [TX - 2.0, 1.6, 1.1], look: [TX - 2.1, 1.42, -2.2] },
  { t: T.cuatro - 0.2, pos: [TX + 0.3, 0.9, 3.6], look: [TX, 2.0, -2.5] },
  { t: c[9], pos: [TX, 5.2, 8.0], look: [TX, 0.9, -2.8] },
  { t: T.costado - 0.8, pos: [TX - 2.6, 2.4, 4.2], look: [TX - 1.6, 1.5, -2.5] },
  { t: c[10], pos: [TX, 2.0, 8.0], look: [TX, 1.6, -2.0] },
  { t: T.lado - 0.15, pos: [TX - 3.1, 1.8, 5.6], look: [TX - 3.1, 1.2, -1.2] },
  { t: T.otro - 0.15, pos: [TX + 3.1, 1.8, 6.0], look: [TX + 3.1, 1.2, -0.7] },
  { t: T.balancea - 0.15, pos: [TX + 0.3, 0.9, 5.2], look: [TX, 1.9, -0.8] },
  { t: T.caminara - 0.2, pos: [TX + 5.6, 3.2, 6.0], look: [TX, 1.4, -0.2] },
  { t: T.cuarenta - 0.1, pos: [TX - 4.8, 2.6, 7.2], look: [TX, 1.5, 0.8], glide: true },
  { t: c[12], pos: [TX + 0.9, 1.5, 6.2], look: [TX + 0.9, 1.45, 3.4] },
  { t: T.debate - 0.15, pos: [TX + 1.2, 1.75, 7.6], look: [TX + 1.5, 1.5, 2.2] },
  { t: T.pero, pos: [IX, 1.3, 6.0], look: [IX, 3.2, -2], cut: true },
  { t: T.leyenda12 - 0.1, pos: [IX, 3.8, 10.0], look: [IX, 3.6, -2] },
].sort((a, b) => a.t - b.t));
k.follow(t => t < c[1] ? hero.root.position : t < c[3] ? head.c : t < c[4] ? head.e : t < c[5] ? wheelG.position : t < c[6] ? head.e : t < c[8] ? head.d : t < T.pero ? replica.root.position : hero.root.position);

// =====================================================================================
// CARTELES
// =====================================================================================
tag({ text: 'Isla de Pascua', big: true, off: BIG, from: 0.15, to: T.novec - 0.1 });
tag({ text: '+900 moai', big: true, off: BIG, from: T.novec, to: T.leyenda - 0.2 });
tag({ text: '¿Caminando?', big: true, off: BIG, from: T.caminando - 0.1, to: c[1] });
tag({ text: 'Rano Raraku', big: true, off: BIG, from: c[1] + 0.1, to: c[2] });
tag({ text: 'Cantera', at: () => tmp2.set(QX - 0.6, 1.6, -5.2), off: [-120, -320], from: T.cantera, to: c[2] });
tag({ text: 'Quedan cientos', big: true, off: BIG, from: c[2] + 0.1, to: T.medio - 0.1 });
tag({ text: 'A medio tallar', at: () => tmp2.set(RKX, 1.1, -0.4), off: [-180, -330], from: T.medio, to: c[3] });
tag({ text: 'Varias toneladas', big: true, off: BIG, from: T.toneladas - 0.1, to: T.grande - 0.1 });
tag({ text: 'Paro', at: () => tmp2.set(IX + 5.9, 4.2, -1.6), off: [-260, -120], from: T.grande, to: T.ochenta - 0.2 });
tag({ text: '82 toneladas', big: true, off: BIG, from: T.ochenta - 0.05, to: c[4] });
tag({ text: 'Sin ruedas', at: () => wheelG.position, off: [-160, -300], from: T.ruedas + 0.1, to: T.reparten - 0.4 });
tag({ text: 'Sin animales', at: () => tmp2.set(ox.position.x + 0.3, 1.0, ox.position.z), off: [120, -330], from: T.animales + 0.1, to: T.reparten - 0.4 });
tag({ text: 'Por toda la isla', big: true, off: BIG, from: T.reparten, to: c[5] });
tag({ text: 'Tradición rapanui', at: () => tmp2.copy(head.e).setY(head.e.y + 0.5), off: [-80, -230], from: c[5] + 0.2, to: T.caminaron - 0.3 });
tag({ text: '«Caminaron»', big: true, off: BIG, from: T.caminaron - 0.1, to: c[6] });
tag({ text: '¿Acostadas?', big: true, off: BIG, from: T.arrastraron, to: T.troncos - 0.1 });
tag({ text: 'Troncos', at: () => logs[1].position, off: [-120, -260], from: T.troncos, to: c[7] });
tag({ text: 'Moai caídos', at: () => tmp2.set(RX + 9.2, 1.2, -1.75), off: [-60, -300], from: T.caidos - 0.1, to: T.pistas + 0.4 });
tag({ text: '¿De pie?', big: true, off: BIG, from: T.pistas + 0.5, to: c[8] });
tag({ text: 'Terry Hunt', at: () => tmp2.copy(head.h).setY(head.h.y + 0.45), off: [-40, -200], from: T.terry, to: T.carl - 0.15 });
tag({ text: 'Carl Lipo', at: () => tmp2.copy(head.l).setY(head.l.y + 0.45), off: [40, -200], from: T.carl, to: T.cuatro - 0.3 });
tag({ text: '4,35 toneladas', big: true, off: BIG, from: T.cuatro - 0.1, to: c[9] });
tag({ text: '3 sogas', big: true, off: BIG, from: T.sogas - 0.1, to: c[10] });
tag({ text: '18 personas', big: true, off: BIG, from: T.dieciocho, to: T.balancea - 0.2 });
tag({ text: '¡Camina!', big: true, off: BIG, from: T.caminara - 0.1, to: c[11] });
tag({ text: '100 m en 40 min', big: true, off: BIG, from: T.cien - 0.1, to: c[12] });
tag({ text: '¿Un show?', big: true, off: BIG, from: T.show - 0.2, to: T.pero - 0.05 });
tag({ text: '¿Caminaron?', big: true, off: BIG, from: T.leyenda12 - 0.2, to: END + 1 });

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.5);
sfx(T.caminando - 0.1, 'riser_to', 0.9); sfx(T.caminando - 0.1, 'boom', 0.45); sfx(T.caminando + 0.45, 'thud', 0.5);
for (let i = 0; i < 4; i++) sfx(c[2] + 0.2 + i / 2.6 * 2, 'tap', 0.45);
sfx(T.ochenta - 0.1, 'riser_to', 0.9); sfx(T.ochenta - 0.1, 'boom', 0.45);
sfx(T.ruedas + 0.2, 'pop', 0.5); sfx(T.animales + 0.25, 'pop', 0.5);
sfx(T.caminaron - 0.15, 'riser_to', 1); sfx(T.caminaron - 0.15, 'boom', 0.5);
sfx(T.troncos - 0.3, 'roll', 0.5);
sfx(T.caidos - 0.1, 'thud', 0.6);
sfx(T.cuatro - 0.1, 'boom', 0.4);
sfx(T.sogas, 'tap', 0.5); sfx(T.costado - 0.3, 'tap', 0.5);
sfx(W0 + 0.5, 'thud', 0.6); sfx(W0 + 1.5, 'thud', 0.45);
sfx(T.balancea - 0.15, 'riser_to', 1); sfx(T.balancea - 0.15, 'boom', 0.5);
sfx(W1 + 0.1, 'pop', 0.5);
sfx(T.show - 0.2, 'riser_to', 0.8); sfx(T.show - 0.2, 'boom', 0.4);
sfx(T.leyenda12 - 0.2, 'riser_to', 1); sfx(T.leyenda12 - 0.2, 'boom', 0.6);

k.run(frame);
