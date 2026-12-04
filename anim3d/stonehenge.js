// Episodio (misterios): cómo llegaron las piedras de Stonehenge. Más de 4.000 años; los sarsens vinieron de un bosque
// a 25 km; las piedras azules, de Preseli (Gales), a más de 200 km; teorías: trineos sobre troncos o balsas por el mar;
// 2024: la Piedra del Altar "venía del norte de Escocia" (~700 km); 2026: otro estudio dice que es muy poco probable;
// el eje apunta a la salida del sol del solsticio de verano. Decorados lado a lado en x:
//   0 STONEHENGE al amanecer (neblina, estrellas)   40 MAPA de Gran Bretaña (en el piso)   80 CAMPO de Preseli (cantera)
//   120 MAR (balsa)   160 LABORATORIO (microscopio y mapa en la pared)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, draw, surface, picture, painting, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('stonehenge', { sky: [[0, '#0b0e2c'], [0.3, '#1f2558'], [0.5, '#4a3f78'], [0.66, '#a0618a'], [0.8, '#e88f78'], [1, '#f7c88a']], light: { ambient: 1.5, sun: 1.55 } });
const { scene, c: cc, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xffe2c8);
const SX = 0, CZ = -3, R = 4.4, MX = 40, MZ = -1, FX = 80, WX = 120, LX = 160;

// ---------------- tiempos ----------------
// cc[i] = inicio de la frase i (12 frases). Arranque: 0 gancho (Stonehenge) | 1 distancia (mapa) | 2 piedra sin origen (laboratorio) |
// 3 bosque + Preseli (Stonehenge y mapa) | 4 campo | 5 trineo | 6 balsa + re-gancho (mar) | 7-9 laboratorio | 10 sol | 11 cierre.
// c[i] conserva el sentido de la versión anterior (c[1] = bosque, c[2] = azules, c[3] = campo ... c[10] = cierre).
const c = [cc[0], cc[3], at('azules', cc[3]) - 0.2, cc[4], cc[5], cc[6], cc[7], cc[8], cc[9], cc[10], cc[11]];
const T = {
  alguien: at('alguien'), ton0: at('toneladas'), nadie0: at('nadie'), lleg0: at('llegaron'),
  pero1: at('pero', cc[1]), raro1: at('raro', cc[1]), otras1: at('otras', cc[1]), dosc1: at('doscientos', cc[1]), km1b: at('kilometros', cc[1]),
  y2: at('y', cc[2]), salio2: at('salio', cc[2]),
  gigantes: at('gigantes', c[1]), bosque: at('bosque', c[1]), km1: at('kilometros', c[1]),
  azules: at('azules', c[2]), colinas: at('colinas', c[2]), preseli: at('preseli', c[2]), gales: at('gales', c[2]),
  pesa: at('pesa', c[3]), dos3: at('dos', c[3]), llegaron3: at('llegaron', c[3]), ochenta: at('ochenta', c[3]),
  teoria: at('teoria', c[4]), arrastraban: at('arrastraban', c[4]), sogas: at('sogas', c[4]), trineos: at('trineos', c[4]), troncos: at('troncos', c[4]),
  balsas: at('balsas', c[5]), mar: at('mar', c[5]), pero6: at('pero', c[5] + 1.5), sola: at('sola', c[5]),
  v24: at('veinticuatro', c[6]), geologos: at('geologos', c[6]), cristales: at('cristales', c[6]), altar: at('altar', c[6]), seis: at('seis', c[6]),
  anuncian: at('anuncian', c[7]), escocia: at('escocia', c[7]), setecientos: at('setecientos', c[7]),
  v26: at('veintiseis', c[8]), estudio: at('estudio', c[8]), probable: at('probable', c[8]), nadie8: at('nadie', c[8]), salio: at('salio', c[8]), pero8: at('pero', c[8]),
  apunta: at('apunta', c[9]), sol9: at('sol', c[9]), solsticio: at('solsticio', c[9]), sale: at('sale', c[9]), entrada: at('entrada', c[9]),
  despues: at('despues', c[10]), siguen: at('siguen', c[10]), nadie10: at('nadie', c[10]), llegaron10: at('llegaron', c[10]),
};
T.doscientos = T.dosc1;
const MAP0 = T.bosque - 0.25;                         // corte al mapa

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) {
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
}
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0), hv = V(0, 0, 0), YUP = V(0, 1, 0);
/** Cilindro fino entre dos puntos (sogas, palancas). */
function rod(color, r = 0.014) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6), color.isMaterial ? color : flat(color)); m.castShadow = true; scene.add(m); return m; }
function placeRod(m, a, b) { tmp3.copy(b).sub(a); const d = tmp3.length() || 1e-4; m.position.copy(a).addScaledVector(tmp3, 0.5); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(YUP, tmp3.multiplyScalar(1 / d)); }

// textura de piedra: manchas, liquen y grietas (se multiplica por el color de cada piedra)
const stoneTex = (seed, lichen = true) => { const t = canvasTex(256, 256, (g, W, H) => {
  const r = rng(seed); g.fillStyle = '#e6e4de'; g.fillRect(0, 0, W, H);
  const blob = (x, y, rx, ry) => { for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, 0, 0, 7); g.fill(); } };
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.55 ? 'rgba(80,76,90,0.13)' : 'rgba(255,255,255,0.22)'; blob(r() * W, r() * H, 8 + r() * 22, 8 + r() * 22); }
  for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,55,70,0.35)' : 'rgba(255,255,255,0.5)'; g.fillRect(r() * W, r() * H, 3, 3); }
  if (lichen) for (let i = 0; i < 9; i++) { g.fillStyle = ['rgba(200,196,110,0.6)', 'rgba(244,240,214,0.7)', 'rgba(150,175,110,0.5)'][i % 3]; const x = r() * W, y = r() * H; for (let j = 0; j < 6; j++) blob(x + (r() - 0.5) * 22, y + (r() - 0.5) * 22, 4 + r() * 7, 4 + r() * 7); }
  g.strokeStyle = 'rgba(40,30,45,0.5)'; g.lineWidth = 2.5; g.lineCap = 'round';
  for (let i = 0; i < 2; i++) { let x = 30 + r() * (W - 60), y = 30 + r() * (H - 60); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const STEX = [stoneTex(3), stoneTex(7), stoneTex(11)], BTEX = stoneTex(19, false);
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
/** Piedra tallada a mano: caja con bordes irregulares, un poco más angosta arriba y con la cabeza redondeada. */
function stoneGeo(w, h, d, seed = 1, taper = 0.86) {
  const geo = new THREE.BoxGeometry(w, h, d, 2, 4, 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const kx = Math.round(x * 1000), ky = Math.round(y * 1000), kz = Math.round(z * 1000);
    const u = (y / h) + 0.5, sc = lerp(1, taper, u);
    const j = 0.06 * Math.min(w, d);
    x = x * sc + (hash(kx, ky, kz + seed) - 0.5) * j * 2; z = z * sc + (hash(kz, kx, ky + seed) - 0.5) * j * 2;
    y += (hash(ky, kz, kx + seed) - 0.5) * 0.04 * h;
    if (u > 0.99) y -= (Math.abs(x) / w) * 0.12 * w;
    p.setXYZ(i, x, y, z);
  }
  // textura sin estirar: proyección plana según la cara (las piedras altas parecían tablas de madera)
  const uv = geo.attributes.uv, n = geo.attributes.normal, S = 0.9 / Math.max(0.15, Math.min(1, Math.max(w, d)));
  for (let i = 0; i < p.count; i++) { const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (ny > 0.5) uv.setXY(i, x * S + seed * 0.37, z * S); else if (nx > 0.5) uv.setXY(i, z * S + seed * 0.23, y * S); else uv.setXY(i, x * S + seed * 0.31, y * S); }
  geo.computeVertexNormals(); return geo;
}
const MATS = {};
function stoneMat(color, ti = 0, map = STEX[Math.floor(Math.abs(ti)) % 3]) { const key = color + '_' + ti + (map === BTEX ? 'b' : ''); return MATS[key] || (MATS[key] = flat(color, { map })); }
/** Piedra con contorno, apoyada en el piso; devuelve la malla (y queda en `parent`). */
function stone(parent, w, h, d, color, { x = 0, y = 0, z = 0, ry = 0, rz = 0, seed = 1, taper = 0.86, map } = {}) {
  const m = outlined(new THREE.Mesh(stoneGeo(w, h, d, seed, taper), stoneMat(color, seed, map)), 0.022);
  m.position.set(x, y + h / 2, z); m.rotation.set(0, ry, rz); m.receiveShadow = true; parent.add(m); return m;
}
const SARSEN = 0xa9a596, BLUE = 0x7f93b4, ALTAR = 0x8d9a74;

// cielo con estrellas y sol: piezas que no les afecta la niebla
const stars = [];
function starField(cx, cz, n, seed, { y0 = 9, y1 = 30, span = 46, size = 1.6 } = {}) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const st = k.glyph('✦', '#fff6d0', size * (0.5 + r() * 0.7)); st.position.set(cx + (r() - 0.5) * span, y0 + r() * (y1 - y0), cz); st.visible = true; st.material.depthTest = true; st.material.fog = false; st.renderOrder = 0; st.userData.tw = r() * 9; stars.push(st); }
}
function sunDisk(r) {
  const g = new THREE.Group(); scene.add(g);
  const gl = glowMesh(0xffb070, r * 9, 0.85); gl.material.fog = false; gl.position.z = -0.3; g.add(gl);
  const gl2 = glowMesh(0xffe0a0, r * 4, 0.9); gl2.material.fog = false; gl2.position.z = -0.2; g.add(gl2);
  const d = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: 0xffe9a8, fog: false })); g.add(d);
  const rim = new THREE.Mesh(new THREE.RingGeometry(r, r * 1.06, 48), new THREE.MeshBasicMaterial({ color: 0xffb455, fog: false })); rim.position.z = 0.01; g.add(rim);
  g.userData = { gl, gl2 }; return g;
}
/** Banda de luz del amanecer sobre el horizonte. */
function horizonGlow(x, z, w, h, color = '255,170,120', op = 0.9) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(${color},0)`); gr.addColorStop(0.65, `rgba(${color},${op * 0.6})`); gr.addColorStop(1, `rgba(${color},${op})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false, fog: false }));
  m.position.set(x, h / 2 - 0.3, z); scene.add(m); return m;
}
/** Neblina: bandas blandas cerca del piso que se corren despacio. */
const mists = [];
const mistTex = canvasTex(512, 64, (g, W, H) => { const r = rng(5); for (let i = 0; i < 26; i++) { const x = r() * W, y = H * (0.45 + r() * 0.2), rx = 40 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, 'rgba(236,226,255,0.55)'); gr.addColorStop(1, 'rgba(236,226,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); } });
function mist(x, y, z, w, h, op, speed) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: op, depthWrite: false })); m.position.set(x, y, z); scene.add(m); mists.push({ m, x, speed, op }); return m; }

// gotas de sudor
const drops = Array.from({ length: 6 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x8fd0ff)), 0.006); m.scale.set(0.8, 1.3, 0.8); m.visible = false; scene.add(m); return m; });
function sweat(t, i0, headPos, on, side = 1) {
  for (let i = i0; i < i0 + 3; i++) { const m = drops[i]; m.visible = on; if (!on) continue; const u = (t * 1.3 + (i - i0) / 3) % 1;
    m.position.set(headPos.x + side * (0.26 + 0.12 * u) + 0.05 * (i - i0), headPos.y + 0.18 - 0.55 * u * u, headPos.z + 0.22); m.scale.set(0.8, 1.3, 0.8).multiplyScalar(1 - u * 0.5); }
}
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(5), puffD = k.puffs(5);
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.46));
const bang = k.glyph('!', '#ffd23a', 0.55), xMark = k.glyph('✗', '#ff4a4a', 0.5), checkMark = k.glyph('✓', '#7ee07a', 0.42);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.28));

// =====================================================================================
// PERSONAJES (gente del Neolítico: túnica de cuero, cuello de piel, faldón)
// =====================================================================================
function neo(opts, fur = 0xd9c7a0) {
  const t = makeToon({ detail: ['belt'], ...opts }); scene.add(t.root); const body = t.root.children[0];
  const collar = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 8, 22), flat(fur)), 0.012); collar.rotation.x = PI / 2; collar.position.y = 1.1; body.add(collar);
  const skirt = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.2, 18, 1, true), flat(opts.shirt, { side: THREE.DoubleSide })), 0.012); skirt.position.y = 0.53; body.add(skirt);
  for (let a = 0; a < 6; a++) { const sp = new THREE.Mesh(new THREE.CircleGeometry(0.025, 8), basic(0x4a3020)); const ang = -0.9 + a * 0.36; sp.position.set(0.195 * Math.sin(ang), 0.78 + (a % 2) * 0.12, 0.195 * Math.cos(ang)); sp.lookAt(sp.position.x * 3, sp.position.y, sp.position.z * 3); body.add(sp); }
  return t;
}
const chief = neo({ shirt: 0x8a6440, hair: 0xb8b8c0, mustache: true, skin: 0xf0c8a0 }, 0xeee6d6);
const crew = [
  neo({ shirt: 0x9a6a3a, hair: 0x3a2618, skin: 0xf3cfa8 }),
  neo({ shirt: 0x6f7a44, hair: 0xb06a30, skin: 0xf6d6b6 }, 0xc9b48a),
  neo({ shirt: 0x7a4a3a, hair: 0x23201e, mustache: true, skin: 0xe8bc94 }),
  neo({ shirt: 0x8a7a5a, hair: 0x6b4a2a, skin: 0xf6d2ae }, 0xb89a70),
  neo({ shirt: 0x5e6a7a, hair: 0x9a6a3a, skin: 0xf0c8a0 }, 0xd9c7a0),
];
const geoA = makeToon({ shirt: 0x3f7fb0, hair: 0x2b2118, detail: ['apron', 'collar'], trim: 0xffffff }); scene.add(geoA.root);
const geoB = makeToon({ shirt: 0x8a4a7a, hair: 0xc98a3a, detail: ['apron', 'collar'], trim: 0xffffff }); scene.add(geoB.root);
for (const s of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.011, 6, 20), INK); ring.position.set(s * 0.118, 0.01, 0.3); geoB.head.add(ring); }
{ const br = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.01), INK); br.position.set(0, 0.02, 0.31); geoB.head.add(br); }
const clip = new THREE.Group(); scene.add(clip);
{ block(clip, 0x8a5a33, -0.11, 0.11, -0.15, 0.15, 0.012, -0.012, 0.008); const p = picture(clip, 0.18, 0.24, 0, -0.01, 0.014, (g, W, H) => { g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, W, H); g.fillStyle = '#9aa0b0'; for (let i = 0; i < 6; i++) g.fillRect(20, 40 + i * 30, W - 40 - (i % 2) * 40, 8); g.strokeStyle = '#d63c3c'; g.lineWidth = 10; g.beginPath(); g.moveTo(40, 200); g.lineTo(W - 40, 280); g.moveTo(W - 40, 200); g.lineTo(40, 280); g.stroke(); });
  block(clip, 0xbfc4cc, -0.04, 0.04, 0.13, 0.17, 0.02, -0.005, 0.006); }

// =====================================================================================
// STONEHENGE (x = 0) al amanecer del solsticio: llanura, terraplén, avenida, círculo de sarsens con dinteles,
// herradura de trilitos, piedras azules, Piedra del Altar y Heel Stone; estrellas, neblina y el sol
// =====================================================================================
surface(scene, tex.grass({ base: '#4f6a4c', blade: '#3d5640', light: '#6a8460', seed: 4 }, 16, 80), 60, 300, SX, 0.001, CZ - 40, true);   // angosto: no tapa el mar ni el mapa
// terraplén y zanja circulares
{ const bank = outlined(new THREE.Mesh(new THREE.TorusGeometry(R + 3.2, 0.42, 8, 90), flat(0x5f7d58)), 0.015); bank.rotation.x = PI / 2; bank.scale.z = 0.4; bank.position.set(SX, 0, CZ); bank.receiveShadow = true; scene.add(bank);
  const ditch = new THREE.Mesh(new THREE.RingGeometry(R + 3.75, R + 4.15, 90), new THREE.MeshLambertMaterial({ color: 0x3a4f3c })); ditch.rotation.x = -PI / 2; ditch.position.set(SX, 0.006, CZ); ditch.receiveShadow = true; scene.add(ditch); }
// la avenida hacia el noreste
for (const s of [-1, 1]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 40, 8), flat(0x5a7854)), 0.012); b.rotation.x = PI / 2; b.scale.x = 1; b.position.set(SX + s * 2.0, 0.05, CZ - R - 24); b.rotation.z = s * 0.02; scene.add(b); }
// colinas lejanas y túmulos
for (const [x, z, r, col] of [[-30, -70, 18, 0x2f3456], [28, -72, 20, 0x2a2f50], [-60, -60, 22, 0x353a5e], [55, -62, 16, 0x30365a]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: col })); h.scale.y = 0.12; h.position.set(SX + x, 0, z); scene.add(h); }
for (const [x, z, r] of [[-9, -18, 1.4], [-6, -22, 1.1], [10, -20, 1.6], [13, -15, 1.0], [-14, -9, 1.3]]) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10), flat(0x55734f)), 0.02); b.scale.y = 0.3; b.position.set(SX + x, 0, CZ + z); b.receiveShadow = true; scene.add(b); }
const glowA = horizonGlow(SX, -80, 220, 16);
starField(SX, -85, 60, 9, { y0: 10, y1: 46, span: 110, size: 2.6 });
const sun = sunDisk(3.4); sun.position.set(SX - 1.3, -2.6, -70);
// sarsens: 30 posiciones, el lado de la cámara (suroeste) en ruinas como el real
const SANG = i => { const base = (i + 0.5) * 12 * PI / 180; return i === 0 ? 8 * PI / 180 : i === 29 ? -8 * PI / 180 : base; };
const MISSING = new Set([8, 14, 15, 19, 20, 25]);
const NOLINTEL = new Set([5, 6, 10, 11, 12, 16, 17, 18, 21, 22, 26, 27, 29]);
const sarsenPos = [];
for (let i = 0; i < 30; i++) {
  const a = SANG(i), x = SX + R * Math.sin(a), z = CZ - R * Math.cos(a); sarsenPos.push([x, z, a]);
  if (MISSING.has(i)) continue;
  stone(scene, 0.62, 2.5 + 0.1 * hash(i, 1, 2), 0.42, SARSEN, { x, z, ry: PI - a, seed: i, rz: 0.03 * (hash(i, 2, 3) - 0.5) });
}
for (let i = 0; i < 30; i++) {
  const j = (i + 1) % 30; if (MISSING.has(i) || MISSING.has(j) || NOLINTEL.has(i)) continue;
  let a0 = SANG(i), a1 = SANG(j); if (a1 < a0) a1 += 2 * PI; const am = (a0 + a1) / 2, half = (a1 - a0) / 2;
  const L = 2 * R * Math.sin(half) + 0.5, rr = R * Math.cos(half);
  const m = outlined(new THREE.Mesh(stoneGeo(L, 0.32, 0.44, i + 40, 1), stoneMat(SARSEN, i)), 0.02);
  m.position.set(SX + rr * Math.sin(am), 2.66, CZ - rr * Math.cos(am)); m.rotation.y = PI - am; m.castShadow = true; m.receiveShadow = true; scene.add(m);
}
// piedra caída del lado de la cámara
stone(scene, 0.62, 2.4, 0.42, SARSEN, { x: sarsenPos[19][0] + 0.3, y: -1.0, z: sarsenPos[19][1] + 0.7, ry: 0.9, rz: PI / 2 - 0.05, seed: 77 }).position.y = 0.22;
{ const m = outlined(new THREE.Mesh(stoneGeo(1.3, 0.32, 0.44, 88, 1), stoneMat(SARSEN, 1)), 0.02); m.position.set(sarsenPos[14][0] - 0.3, 0.16, sarsenPos[14][1] + 0.9); m.rotation.y = 0.35; m.receiveShadow = true; scene.add(m); }
// herradura de trilitos (abre hacia la entrada, -z)
function trilithon(psi, h, { fallen = false } = {}) {
  const g = new THREE.Group(); g.position.set(SX + 2.55 * Math.sin(psi), 0, CZ - 2.55 * Math.cos(psi)); g.rotation.y = PI - psi; scene.add(g);
  stone(g, 0.6, h, 0.5, SARSEN, { x: -0.36, seed: 50 + psi * 10 });
  if (fallen) { const f = stone(g, 0.6, h, 0.5, SARSEN, { x: 0.9, y: 0, z: 0.9, rz: PI / 2 - 0.08, ry: 0.5, seed: 61 }); f.position.y = 0.26;
    const l = outlined(new THREE.Mesh(stoneGeo(1.6, 0.36, 0.5, 63, 1), stoneMat(SARSEN, 2)), 0.02); l.position.set(0.2, 0.19, 1.5); l.rotation.y = -0.4; l.receiveShadow = true; g.add(l); }
  else { stone(g, 0.6, h, 0.5, SARSEN, { x: 0.36, seed: 70 + psi * 10 });
    const l = outlined(new THREE.Mesh(stoneGeo(1.62, 0.36, 0.5, 64 + psi, 1), stoneMat(SARSEN, 1)), 0.02); l.position.set(0, h + 0.17, 0); l.castShadow = true; l.receiveShadow = true; g.add(l); }
  return g;
}
for (const [psi, h] of [[55, 2.7], [-55, 2.7], [110, 3.0], [-110, 3.0]]) trilithon(psi * PI / 180, h);
trilithon(PI, 3.4, { fallen: true });
// círculo y herradura de piedras azules
for (let i = 0; i < 28; i++) { const a = (i + 0.5) * 2 * PI / 28; if (Math.abs(Math.sin(a / 2)) < 0.12 || [5, 11, 12, 18, 23].includes(i)) continue;
  const h = 1.05 + 0.35 * hash(i, 5, 1); stone(scene, 0.32, h, 0.26, BLUE, { x: SX + 3.55 * Math.sin(a), z: CZ - 3.55 * Math.cos(a), ry: PI - a, rz: 0.08 * (hash(i, 7, 7) - 0.5), seed: 100 + i, map: BTEX, taper: 0.75 }); }
for (let i = 0; i < 9; i++) { const a = (40 + i * 35) * PI / 180; stone(scene, 0.27, 1.45 + 0.15 * hash(i, 9, 9), 0.24, BLUE, { x: SX + 1.75 * Math.sin(a), z: CZ - 1.75 * Math.cos(a), ry: PI - a, seed: 140 + i, map: BTEX, taper: 0.7 }); }
// Piedra del Altar (verdosa, acostada en el centro) y Heel Stone afuera, en el eje
const altarStone = outlined(new THREE.Mesh(stoneGeo(1.9, 0.26, 0.55, 5, 0.95), stoneMat(ALTAR, 2)), 0.02); altarStone.position.set(SX + 0.25, 0.13, CZ + 0.75); altarStone.rotation.y = 0.12; altarStone.receiveShadow = true; scene.add(altarStone);
const heel = stone(scene, 1.15, 2.5, 0.95, 0xa89e88, { x: SX + 0.85, z: CZ - R - 4.6, rz: -0.16, seed: 33, taper: 0.62 });
stone(scene, 2.0, 0.3, 0.7, SARSEN, { x: SX - 1.4, z: CZ - R - 1.4, ry: 0.2, seed: 35, taper: 1 });
// neblina
for (const [x, y, z, w, h, op, sp] of [[-6, 0.45, -16, 26, 1.8, 0.45, 0.25], [7, 0.4, -11, 22, 1.5, 0.4, -0.2], [-3, 0.3, -6.5, 18, 1.1, 0.32, 0.15], [5, 0.28, 3.2, 14, 0.8, 0.28, -0.18], [-8, 0.55, -24, 34, 2.4, 0.5, 0.12], [10, 0.6, -30, 40, 3, 0.5, -0.1]]) mist(SX + x, y, z, w, h, op, sp);
// pájaros, gente de fondo y turistas (al final)
k.birds([[SX, 9, 0], [SX - 4, 10.5, 5], [SX + 3, 8.5, 9.5]], -24);
const NEO_W = [{ shirt: 0x7a5a3a, hair: 0x3a2618, detail: ['belt'] }, { shirt: 0x6a6a44, hair: 0x8a5a2a, detail: ['belt'] }];
const bgWalkers = [k.walker({ toon: NEO_W[0], cx: SX, z: CZ + 9.5, speed: 0.6, off: 3, dir: 1, span: 18 }), k.walker({ toon: NEO_W[1], cx: SX, z: CZ + 10.5, speed: 0.5, off: 3, dir: -1, span: 18 })];
const tourists = [k.walker({ toon: { shirt: 0xe0553a, hair: 0x3a2a1e, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['collar'], trim: 0xffffff }, cx: SX, z: CZ + R + 2.2, speed: 0.7, off: 2, dir: 1, span: 14 }),
  k.walker({ toon: { shirt: 0x3fa08a, hair: 0xc98a3a, detail: ['stripes'] }, cx: SX, z: CZ + R + 2.9, speed: 0.6, off: 9, dir: -1, span: 14 })];
// luz del amanecer (solo al final): cálida, desde el sol
const dawnLight = new THREE.DirectionalLight(0xffb878, 0); dawnLight.position.set(SX, 4, -40); dawnLight.target.position.set(SX, 0, CZ); scene.add(dawnLight, dawnLight.target);
// rayos de sol por la entrada
const rays = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 30), new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,210,140,0.0)'); gr.addColorStop(0.3, 'rgba(255,210,140,0.35)'); gr.addColorStop(1, 'rgba(255,220,150,0.0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const gx = g.createLinearGradient(0, 0, W, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
rays.rotation.x = -PI / 2 + 0.03; rays.position.set(SX + 0.1, 0.9, CZ - 4); rays.visible = false; scene.add(rays);

// =====================================================================================
// MAPA (x = 40): Gran Bretaña en el piso, con Stonehenge, el bosque, Preseli y las flechas que viajan
// =====================================================================================
const BRITAIN = [[-5.7, 50.07], [-5.2, 49.96], [-4.1, 50.35], [-3.64, 50.22], [-3.4, 50.6], [-2.45, 50.52], [-1.3, 50.75], [-0.14, 50.82], [0.97, 50.91], [1.38, 51.15], [1.44, 51.38], [0.6, 51.45], [0.9, 51.6], [1.28, 51.94], [1.75, 52.48], [1.3, 52.93], [0.35, 52.85], [0.2, 53.0], [0.35, 53.15], [0.12, 53.58], [-0.08, 54.12], [-0.6, 54.49], [-1.15, 54.63], [-1.42, 55.0], [-2.0, 55.77], [-2.6, 56.0], [-3.2, 55.98], [-2.8, 56.2], [-2.58, 56.28], [-2.9, 56.45], [-2.45, 56.7], [-2.08, 57.15], [-1.78, 57.5], [-2.0, 57.69], [-2.5, 57.67], [-4.2, 57.48], [-3.77, 57.86], [-3.65, 58.1], [-3.08, 58.44], [-3.03, 58.64], [-3.5, 58.6], [-5.0, 58.62], [-5.25, 58.15], [-5.4, 57.9], [-5.7, 57.28], [-5.83, 57.0], [-6.2, 56.73], [-5.47, 56.41], [-5.8, 55.3], [-5.2, 55.5], [-4.9, 55.8], [-4.65, 55.45], [-4.86, 54.63], [-3.6, 54.9], [-3.4, 54.85], [-3.65, 54.5], [-2.9, 54.07], [-3.05, 53.45], [-3.85, 53.32], [-4.6, 53.4], [-4.77, 52.78], [-4.08, 52.41], [-4.7, 52.1], [-5.3, 51.88], [-5.05, 51.68], [-4.7, 51.67], [-4.3, 51.56], [-3.95, 51.6], [-3.17, 51.45], [-2.65, 51.6], [-2.98, 51.35], [-3.48, 51.2], [-4.53, 51.02], [-4.95, 50.55]];
const IRELAND = [[-5.95, 55.2], [-5.5, 54.65], [-5.6, 54.3], [-6.1, 54.0], [-6.25, 53.5], [-6.05, 53.0], [-6.2, 52.5], [-6.4, 52.18], [-7.0, 52.13], [-7.6, 51.95], [-8.3, 51.8], [-9.0, 51.55], [-9.8, 51.45], [-10.3, 51.8], [-9.9, 52.15], [-10.4, 52.2], [-9.7, 52.6], [-9.4, 52.95], [-9.9, 53.3], [-10.1, 53.6], [-9.8, 54.1], [-9.0, 54.3], [-8.5, 54.25], [-8.7, 54.65], [-8.3, 55.0], [-7.6, 55.25], [-7.0, 55.2], [-6.5, 55.25]];
const ISLES = [[[-3.4, 58.85], [-2.75, 58.9], [-2.8, 59.1], [-3.2, 59.15], [-3.4, 59.0]], [[-6.2, 58.5], [-6.9, 58.2], [-7.1, 57.8], [-6.6, 57.7], [-6.2, 58.0]], [[-4.4, 54.4], [-4.8, 54.1], [-4.6, 54.05], [-4.3, 54.25]], [[-6.2, 57.7], [-6.7, 57.45], [-6.0, 57.05], [-5.7, 57.25]]];
const PLACES = { SH: [-1.826, 51.179], WW: [-1.75, 51.40], PRE: [-4.73, 51.97], CAI: [-3.4, 58.45] };
/** Dibuja el mapa en un canvas con la proyección dada (lon, lat) -> [u, v]. */
function paintMap(g, W, H, P, { lw = 6, font = 44, wall = false } = {}) {
  g.fillStyle = '#5f93c6'; g.fillRect(0, 0, W, H);
  const r = rng(8); g.strokeStyle = '#86b4e0'; g.lineWidth = lw * 0.6; for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.arc(x, y, font * 0.35, 0.15 * PI, 0.85 * PI); g.stroke(); }
  const path = pts => { g.beginPath(); pts.forEach(([lo, la], i) => { const [u, v] = P(lo, la); i ? g.lineTo(u, v) : g.moveTo(u, v); }); g.closePath(); };
  for (const [pts, col] of [[IRELAND, '#a8c98a'], [BRITAIN, '#9fd07a'], ...ISLES.map(p => [p, '#9fd07a'])]) {
    path(pts); g.strokeStyle = '#efe0a8'; g.lineWidth = lw * 3; g.lineJoin = 'round'; g.stroke(); g.fillStyle = col; g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = lw; g.stroke();
  }
  // manchas de bosque y campos (recortadas a la isla), ríos y pueblos
  g.save(); path(BRITAIN); g.clip();
  for (let i = 0; i < 140; i++) { const x = r() * W, y = r() * H, s = font * (0.25 + r() * 0.6); g.fillStyle = r() < 0.5 ? 'rgba(70,130,60,0.35)' : 'rgba(200,220,120,0.3)'; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill(); }
  g.restore();
  g.strokeStyle = '#5f93c6'; g.lineWidth = lw * 0.9; g.lineCap = 'round';
  for (const riv of [[[-2.0, 51.7], [-1.25, 51.75], [-0.9, 51.55], [-0.3, 51.48], [0.5, 51.5]], [[-3.5, 52.5], [-2.75, 52.7], [-2.2, 52.2], [-2.3, 51.85], [-2.65, 51.6]], [[-1.85, 51.35], [-2.35, 51.4], [-2.65, 51.48]], [[-4.2, 56.2], [-3.6, 56.1], [-3.2, 56.0]]]) {
    g.beginPath(); riv.forEach(([lo, la], i) => { const [u, v] = P(lo, la); i ? g.lineTo(u, v) : g.moveTo(u, v); }); g.stroke(); }
  for (const [lo, la] of [[-0.12, 51.5], [-3.2, 55.95], [-4.25, 55.86], [-2.24, 53.48], [-1.9, 52.48], [-2.6, 51.45], [-3.18, 51.48], [-1.55, 53.8], [-2.1, 57.15]]) { const [u, v] = P(lo, la); g.fillStyle = '#e8e0d0'; g.strokeStyle = '#1e1428'; g.lineWidth = lw * 0.5; g.beginPath(); g.arc(u, v, font * 0.13, 0, 7); g.fill(); g.stroke(); }
  // montañas dibujadas (Gales y Escocia)
  g.strokeStyle = '#5f8f4a'; g.lineWidth = lw * 0.8;
  for (const [lo, la] of [[-3.8, 52.5], [-3.4, 52.0], [-4.2, 52.9], [-3.6, 53.0], [-4.5, 57.3], [-5.0, 57.8], [-3.8, 56.9], [-4.6, 56.6], [-3.2, 57.1], [-5.2, 56.9], [-2.2, 54.4], [-2.7, 54.6]]) {
    const [u, v] = P(lo, la), s = font * 0.45; g.beginPath(); g.moveTo(u - s, v + s * 0.5); g.lineTo(u, v - s * 0.5); g.lineTo(u + s, v + s * 0.5); g.stroke(); }
  g.textAlign = 'center'; g.lineJoin = 'round';
  const label = (txt, lo, la, s = 1, col = '#1e1428') => { const [u, v] = P(lo, la); g.font = `800 ${font * s}px Montserrat`; g.strokeStyle = '#ffffff'; g.lineWidth = font * 0.22 * s; g.strokeText(txt, u, v); g.fillStyle = col; g.fillText(txt, u, v); };
  label('ESCOCIA', wall ? -5.7 : -4.3, wall ? 56.75 : 56.95, wall ? 0.75 : 1); label('GALES', -3.8, 53.2, 0.85); if (wall) label('INGLATERRA', 0.1, 52.6, 0.72); label('IRLANDA', -8.0, 53.3, 0.8, '#4a5a6a');
  if (!wall) label('MAR DEL NORTE', 1.9, 55.6, 0.6, '#2a4a7a');
  // Stonehenge: un circulito
  const [su, sv] = P(...PLACES.SH); g.fillStyle = '#ffd23a'; g.strokeStyle = '#1e1428'; g.lineWidth = lw * 0.8; g.beginPath(); g.arc(su, sv, font * 0.3, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#d9a441'; g.lineWidth = lw * 4; g.strokeRect(lw * 2, lw * 2, W - lw * 4, H - lw * 4); g.strokeStyle = '#1e1428'; g.lineWidth = lw; g.strokeRect(lw * 0.5, lw * 0.5, W - lw, H - lw); g.strokeRect(lw * 4, lw * 4, W - lw * 8, H - lw * 8);
}
function makeMapProj({ lon0, lon1, lat0, lat1, W, H }) { return (lo, la) => [(lo - lon0) / (lon1 - lon0) * W, (lat1 - la) / (lat1 - lat0) * H]; }
const GM = { lon0: -10.6, lon1: 4.26, lat0: 49.6, lat1: 59.4, w: 10, h: 11 };
const gmP = (lo, la, lift = 0.02) => V(MX + ((lo - GM.lon0) / (GM.lon1 - GM.lon0) - 0.5) * GM.w, lift, MZ + ((GM.lat1 - la) / (GM.lat1 - GM.lat0) - 0.5) * GM.h);
surface(scene, tex.planks({ base: '#7a5034', line: '#4a2e1c', n: 8 }, 8, 6), 40, 30, MX, 0.001, MZ, true);
{ const W = 2048, H = 2252, P = makeMapProj({ ...GM, W, H });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(GM.w, GM.h), new THREE.MeshLambertMaterial({ map: canvasTex(W, H, (g) => paintMap(g, W, H, P, { lw: 9, font: 50 })) }));
  m.rotation.x = -PI / 2; m.position.set(MX, 0.01, MZ); m.receiveShadow = true; scene.add(m); }
// Stonehenge en miniatura
{ const g = new THREE.Group(); g.position.copy(gmP(...PLACES.SH, 0.012)); scene.add(g);
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; stone(g, 0.026, 0.06, 0.018, SARSEN, { x: 0.085 * Math.sin(a), z: 0.085 * Math.cos(a), ry: a, seed: 200 + i, taper: 0.95 }); }
  for (let i = 0; i < 12; i += 2) { const a = (i + 0.5) * PI / 6; const l = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.02), stoneMat(SARSEN, 0)), 0.006); l.position.set(0.085 * Math.sin(a), 0.066, 0.085 * Math.cos(a)); l.rotation.y = a + PI / 2; g.add(l); }
  for (let i = 0; i < 5; i++) { const a = (i * 0.5 - 1) ; stone(g, 0.016, 0.04, 0.014, BLUE, { x: 0.045 * Math.sin(a + PI), z: 0.045 * Math.cos(a + PI), seed: 220 + i }); } }
// bosque (West Woods) y colinas de Preseli con sus pilares azules
for (const [dx, dz] of [[0, 0], [0.06, 0.04], [-0.05, 0.05], [0.03, -0.05], [-0.07, -0.02]]) { const p = gmP(...PLACES.WW); const tr = k.tree(p.x + dx, p.z + dz, { pine: true, h: 0.8, leaf: 0x3f7f4a }); tr.scale.setScalar(0.11); }
const preHills = [];
for (const [dx, dz, s] of [[0, 0, 1], [0.14, 0.05, 0.75], [-0.12, 0.06, 0.7], [0.05, -0.11, 0.6]]) { const p = gmP(...PLACES.PRE); const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 16, 10), flat(0x7aa060)), 0.008); h.scale.y = 0.75; h.position.set(p.x + dx, 0, p.z + dz); scene.add(h); preHills.push(h); }
const prePillars = [];
for (let i = 0; i < 4; i++) { const p = gmP(...PLACES.PRE); const s = stone(scene, 0.018, 0.07 + 0.015 * i, 0.016, BLUE, { x: p.x + 0.06 + i * 0.025, z: p.z + 0.09 - i * 0.012, seed: 300 + i, map: BTEX }); prePillars.push(s); }
/** Flecha de puntos que avanza por una curva, con una piedrita (con ojos) que viaja en la punta. */
function makeArrow(pts, { color = 0xffd23a, size = 0.03, rider = null, n = 50 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts), dots = [];
  const mat = flat(color);
  for (let i = 0; i < n; i++) { const d = outlined(new THREE.Mesh(new THREE.SphereGeometry(size * 0.42, 8, 6), mat), size * 0.12); d.position.copy(curve.getPointAt(i / (n - 1))); d.visible = false; scene.add(d); dots.push(d); }
  const head = outlined(new THREE.Mesh(new THREE.ConeGeometry(size * 1.1, size * 2.6, 12), mat), size * 0.18); head.visible = false; scene.add(head);
  return { curve, set(p, t = 0) {
    p = Math.max(0, Math.min(1, p)); const on = p > 0.005;
    dots.forEach((d, i) => { const u = i / (n - 1); d.visible = on && u < p - 0.02; d.scale.setScalar(1 + 0.25 * Math.sin(t * 8 - i * 0.6)); });
    head.visible = on; if (!on) { if (rider) rider.visible = false; return; }
    curve.getPointAt(p, head.position); curve.getTangentAt(p, tmp); head.quaternion.setFromUnitVectors(YUP, tmp);
    if (rider) { rider.visible = p < 0.999 || true; curve.getPointAt(Math.max(p - 0.03, 0), rider.position); rider.position.y += size * 0.6 + Math.abs(Math.sin(t * 9)) * size * 1.2; rider.rotation.y = Math.atan2(tmp.x, tmp.z) - PI / 2; rider.rotation.z = 0.15 * Math.sin(t * 9); }
  } };
}
/** Piedrita con cara (viaja en la flecha). */
function stoneBuddy(color, w, h, d, map) {
  const g = new THREE.Group(); scene.add(g);
  const s = outlined(new THREE.Mesh(stoneGeo(w, h, d, 9, 0.85), stoneMat(color, 1, map)), w * 0.06); s.position.y = h / 2; g.add(s);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(w * 0.16, 14), basic(0xffffff)); e.position.set(sx * w * 0.2, h * 0.68, d / 2 + 0.002); g.add(e); const p = new THREE.Mesh(new THREE.CircleGeometry(w * 0.08, 10), INK); p.position.set(sx * w * 0.2 + w * 0.03, h * 0.66, d / 2 + 0.004); g.add(p); }
  const m = new THREE.Mesh(new THREE.TorusGeometry(w * 0.12, w * 0.025, 4, 12, PI), INK); m.rotation.z = PI; m.position.set(0, h * 0.45, d / 2 + 0.003); g.add(m);
  g.rotation.order = 'YXZ'; g.visible = false; return g;
}
const buddySarsen = stoneBuddy(SARSEN, 0.06, 0.1, 0.04), buddyBlue = stoneBuddy(BLUE, 0.06, 0.1, 0.045, BTEX);
const arrowWW = makeArrow([gmP(-1.75, 51.40, 0.03), gmP(-1.72, 51.30, 0.05), gmP(-1.8, 51.2, 0.03)], { size: 0.03, n: 9, rider: buddySarsen });
const arrowPRE = makeArrow([gmP(-4.6, 51.92, 0.04), gmP(-4.05, 51.76, 0.06), gmP(-3.3, 51.62, 0.06), gmP(-2.6, 51.42, 0.06), gmP(-1.95, 51.22, 0.04)], { size: 0.03, n: 46, rider: buddyBlue });
// nubes chiquitas sobre el mapa (sombra que pasa)
const mapClouds = [[-1.0, 1.4, 0.35], [1.3, -0.5, 0.3], [-0.2, 3.4, 0.28]].map(([dx, dz, s]) => { const g = new THREE.Group(); scene.add(g); for (const [ox, oz, r] of [[0, 0, 0.3], [0.25, 0.08, 0.22], [-0.24, 0.05, 0.2]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), flat(0xffffff)); m.scale.y = 0.45; m.position.set(ox, 0, oz); m.castShadow = true; g.add(m); } g.scale.setScalar(s); g.userData = { dx, dz }; return g; });

// =====================================================================================
// CAMPO DE PRESELI (x = 80): colinas, la cantera de pilares azules, la fila de piedras, el trineo sobre troncos
// =====================================================================================
surface(scene, tex.grass({ base: '#6f9450', blade: '#587a40', light: '#8aae62', seed: 7 }, 15, 30), 44, 84, FX + 4, 0.003, -18, true);   // no llega al mar (x=120)
hills(scene, FX + 4, -22, [[-14, 11, 0x5d7f62], [4, 13, 0x587a5e], [18, 10, 0x62846a]]);
hills(scene, FX + 4, -30, [[-8, 16, 0x7a8aa0], [14, 15, 0x7586a0]]);
horizonGlow(FX + 4, -34, 90, 12, '255,190,140', 0.75);
const fieldSun = sunDisk(1.4); fieldSun.position.set(FX + 9, 6.2, -33);
// cantera: pilares naturales de dolerita moteada
for (let i = 0; i < 11; i++) { const r = rng(400 + i)(); const h = 1.4 + 1.4 * r, x = FX - 3.6 + (i % 6) * 0.42 + (i > 5 ? 0.2 : 0), z = -3.2 - (i > 5 ? 0.45 : 0) + 0.1 * Math.sin(i * 3);
  const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, h, 6), stoneMat(BLUE, i, BTEX)), 0.018); m.position.set(x, h / 2, z); m.rotation.y = i; m.castShadow = true; m.receiveShadow = true; scene.add(m);
  for (let j = 0; j < 3; j++) { const sp = new THREE.Mesh(new THREE.CircleGeometry(0.03, 8), basic(0xf0f0f6)); const a = j * 2.1 + i; sp.position.set(x + 0.2 * Math.sin(a), h * (0.3 + 0.2 * j), z + 0.2 * Math.cos(a)); sp.lookAt(x + Math.sin(a), sp.position.y, z + Math.cos(a)); scene.add(sp); } }
for (let i = 0; i < 6; i++) { const r = rng(500 + i); stone(scene, 0.3 + r() * 0.2, 0.18, 0.25, BLUE, { x: FX - 3.3 + r() * 2.2, z: -2.3 + r() * 0.5, ry: r() * 3, seed: 510 + i, map: BTEX, taper: 0.8 }); }
// la piedra que empuja el primero y la fila de piedras listas (aparecen de a una)
const pushStone = stone(scene, 0.5, 1.6, 0.4, BLUE, { x: FX - 0.5, z: 0.0, ry: 0.25, seed: 520, map: BTEX, taper: 0.8 });
const rowStones = [];
for (let i = 0; i < 12; i++) { const g = new THREE.Group(); g.position.set(FX + 1.0 + (i % 2) * 0.75, 0, -0.9 - i * 0.75); scene.add(g); stone(g, 0.38, 1.25 + 0.25 * hash(i, 4, 4), 0.32, BLUE, { seed: 530 + i, map: BTEX, taper: 0.78, ry: 0.3 * Math.sin(i) }); rowStones.push(g); }
for (const [x, z, h] of [[FX + 9.5, -4.5, 2.6], [FX + 11, -3.6, 2.2], [FX - 6, -4.2, 2.4], [FX + 13, -6, 2.8]]) k.tree(x, z, { h, leaf: 0x4f8a48 });
k.cloud(FX - 2, 7.5, -14, 1.3); k.cloud(FX + 6, 8.6, -15, 1.0); k.cloud(FX + 12, 7.2, -14, 0.9);
k.birds([[FX + 3, 6.5, 2], [FX + 6, 7.4, 8]], -12);
// troncos: un camino de troncos tendidos y el trineo encima
const DRAG_Z = 0.55, DRAG0 = FX + 4.2, DRAG1 = FX + 6.9;
const logs = [];
for (let i = 0; i < 12; i++) { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.15, 14), flat(i % 2 ? 0x8a5a33 : 0x7a4b2a)), 0.014); m.rotation.x = PI / 2; m.position.set(DRAG0 - 1.2 + i * 0.55, 0.1, DRAG_Z); m.receiveShadow = true; scene.add(m);
  const ring = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), basic(0xd9a46a)); ring.position.set(0, 0.58, 0); ring.rotation.x = -PI / 2; m.add(ring);
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.12), basic(0x4a2e1c)); mark.position.set(0, 0.585, 0); mark.rotation.x = -PI / 2; m.add(mark); logs.push(m); }
const sledge = new THREE.Group(); scene.add(sledge);
{ for (const z of [-0.36, 0.36]) { block(sledge, 0x9a6a3a, -1.0, 1.0, 0, 0.12, z + 0.06, z - 0.06, 0.012); const tip = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10, 1, false, 0, PI), flat(0x9a6a3a)), 0.012); tip.rotation.set(PI / 2, 0, -PI / 2); tip.position.set(1.0, 0.06, z); sledge.add(tip); }
  for (let i = 0; i < 5; i++) block(sledge, 0xb07a44, -0.85 + i * 0.42, -0.7 + i * 0.42, 0.12, 0.18, 0.46, -0.46, 0.01);
  stone(sledge, 0.46, 1.7, 0.42, BLUE, { y: 0.0, rz: PI / 2, seed: 560, map: BTEX, taper: 0.85 }).position.set(0, 0.42, 0);
  for (const x of [-0.45, 0.45]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, 6, 20), flat(0xc9a46a)); b.rotation.y = PI / 2; b.scale.set(1, 1.05, 1.25); b.position.set(x, 0.42, 0); sledge.add(b); } }
const ropes = Array.from({ length: 4 }, () => rod(0xc9a46a, 0.016)), lever = rod(0x7a4b2a, 0.03);

// =====================================================================================
// MAR (x = 120): olas, acantilados de Gales al fondo, la balsa de troncos con la piedra y dos remeros
// =====================================================================================
{ const t = canvasTex(256, 256, (g, W) => { g.fillStyle = '#356896'; g.fillRect(0, 0, W, W); const r = rng(3); g.strokeStyle = '#5a90c0'; g.lineWidth = 6; for (let i = 0; i < 18; i++) { const x = r() * W, y = r() * W; g.beginPath(); g.arc(x, y, 18, 0.15 * PI, 0.85 * PI); g.stroke(); } g.strokeStyle = '#cfe6ff'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { const x = r() * W, y = r() * W; g.beginPath(); g.arc(x, y, 12, 0.2 * PI, 0.8 * PI); g.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 24); var seaMap = t;
  const s = new THREE.Mesh(new THREE.PlaneGeometry(60, 160), new THREE.MeshLambertMaterial({ map: t })); s.rotation.x = -PI / 2; s.position.set(WX, 0, -40); s.receiveShadow = true; scene.add(s); }
picture(scene, 24, 4.2, WX - 9, 2.0, -16, (g, W, H) => { g.fillStyle = '#4f6f5a'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.25); for (let i = 0; i <= 12; i++) g.lineTo(i * W / 12, H * (0.2 + 0.18 * Math.sin(i * 1.7))); g.lineTo(W, H); g.fill();
  g.fillStyle = '#d8ccb0'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.55); for (let i = 0; i <= 12; i++) g.lineTo(i * W / 12, H * (0.5 + 0.1 * Math.sin(i * 2.3))); g.lineTo(W, H); g.fill();
  g.fillStyle = '#b8ab90'; for (let i = 0; i < 14; i++) g.fillRect(i * W / 14 + 6, H * 0.62, 6, H * 0.38); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, H * 0.25); for (let i = 0; i <= 12; i++) g.lineTo(i * W / 12, H * (0.2 + 0.18 * Math.sin(i * 1.7))); g.stroke(); }, 512);
picture(scene, 30, 2.4, WX + 14, 1.0, -30, (g, W, H) => { g.fillStyle = '#6a7898'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 10; i++) g.lineTo(i * W / 10, H * (0.3 + 0.25 * Math.sin(i * 1.3 + 1))); g.lineTo(W, H); g.fill(); }, 512);
horizonGlow(WX, -45, 140, 10, '255,180,130', 0.8);
const seaSun = sunDisk(1.8); seaSun.position.set(WX + 3.5, 1.6, -44);
const sunPath = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 40), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffc080, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sunPath.rotation.x = -PI / 2; sunPath.position.set(WX + 3.0, 0.02, -24); scene.add(sunPath);
k.cloud(WX - 4, 8, -20, 1.1); k.cloud(WX + 5, 9.2, -22, 0.9);
k.birds([[WX, 5.5, 1], [WX + 2, 6.3, 7], [WX - 3, 5.0, 12]], -6);
const crests = Array.from({ length: 22 }, (_, i) => { const r = rng(600 + i); const m = new THREE.Mesh(new THREE.TorusGeometry(0.15 + r() * 0.12, 0.025, 4, 14, PI), basic(0xeaf6ff)); m.position.set(WX - 7 + r() * 14, 0.03, -9 + r() * 7.5); m.rotation.x = -PI / 2 + 0.25; m.userData = { x0: m.position.x, k: r() * 6 }; scene.add(m); return m; });
const raft = new THREE.Group(); scene.add(raft);
{ for (let i = 0; i < 6; i++) { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.5, 12), flat(i % 2 ? 0x8a5a33 : 0x9a6a3a)), 0.014); m.rotation.z = PI / 2; m.position.set(0, 0.06, -0.52 + i * 0.208); m.receiveShadow = true; raft.add(m); }
  for (const x of [-0.95, 0, 0.95]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 1.3), flat(0xc9a46a)); b.position.set(x, 0.15, 0); raft.add(b); }
  stone(raft, 0.44, 1.5, 0.4, BLUE, { rz: PI / 2, seed: 640, map: BTEX }).position.set(0.05, 0.38, 0.0);
  for (const x of [-0.3, 0.35]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.017, 6, 18), flat(0xc9a46a)); b.rotation.y = PI / 2; b.scale.set(1, 1, 1.2); b.position.set(x, 0.38, 0); raft.add(b); } }
const paddles = [0, 1].map(() => { const g = new THREE.Group(); scene.add(g); const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 8), flat(0x7a4b2a)), 0.008); sh.position.y = -0.45; g.add(sh); const bl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), flat(0x9a6a3a)), 0.01); bl.scale.set(0.5, 1.4, 0.15); bl.position.y = -1.05; g.add(bl); return g; });
const splash = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), basic(0xeaf6ff)); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// LABORATORIO (x = 160): mesada con microscopio, fragmento de la Piedra del Altar, lupa con cristales,
// póster de la piedra, mapa en la pared, estante de rocas
// =====================================================================================
surface(scene, tex.tiles({ base: '#4a5878', line: '#2e3652', n: 4, seed: 7 }, 12, 9), 44, 30, LX, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#5c6c90', line: '#3a4466', n: 5, seed: 3 }, 16, 5), 40, 12, LX, 6, -1.8);
k.plane(scene, 0x1e1428, 40, 0.06, LX, 0.03, -1.79);
const WMAP = { lon0: -8.6, lon1: 2.65, lat0: 50, lat1: 59, w: 1.5, h: 2.1, cx: LX + 1.0, cy: 2.45, z: -1.77 };
const wmP = (lo, la, lift = 0.03) => V(WMAP.cx + ((lo - WMAP.lon0) / (WMAP.lon1 - WMAP.lon0) - 0.5) * WMAP.w, WMAP.cy + (0.5 - (WMAP.lat1 - la) / (WMAP.lat1 - WMAP.lat0)) * WMAP.h, WMAP.z + lift);
{ const W = 512, H = 717, P = makeMapProj({ ...WMAP, W, H }); picture(scene, WMAP.w, WMAP.h, WMAP.cx, WMAP.cy, WMAP.z, (g) => paintMap(g, W, H, P, { lw: 4, font: 30, wall: true }), 512); }
const arrowCAI = makeArrow([wmP(-3.4, 58.45), wmP(-4.0, 57.3), wmP(-3.2, 55.8), wmP(-2.4, 54.0), wmP(-2.1, 52.6), wmP(-1.85, 51.3)], { size: 0.05, n: 48, color: 0xff7a3a });
const pin = new THREE.Group(); scene.add(pin);
{ const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), flat(0xff4a4a)), 0.01); h.position.z = 0.09; pin.add(h); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.09, 6), INK); n.rotation.x = PI / 2; n.position.z = 0.045; pin.add(n); }
pin.position.copy(wmP(-3.4, 58.45, 0));
// póster de la Piedra del Altar (con una persona para la escala)
picture(scene, 1.15, 0.85, LX - 1.35, 2.35, -1.77, (g, W, H) => { g.fillStyle = '#f3ead2'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.fillText('PIEDRA DEL ALTAR', W / 2, 46);
  g.fillStyle = '#8d9a74'; g.beginPath(); g.moveTo(W * 0.1, H * 0.78); g.lineTo(W * 0.14, H * 0.6); g.lineTo(W * 0.78, H * 0.56); g.lineTo(W * 0.86, H * 0.74); g.closePath(); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#6a7a54'; g.fillRect(W * 0.2, H * 0.64, W * 0.5, 6); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W * 0.9, H * 0.48, 10, 0, 7); g.fill(); g.fillRect(W * 0.9 - 4, H * 0.5, 8, H * 0.2); g.fillRect(W * 0.9 - 12, H * 0.58, 24, 5);
  g.strokeStyle = '#d63c3c'; g.lineWidth = 4; g.beginPath(); g.moveTo(W * 0.1, H * 0.88); g.lineTo(W * 0.86, H * 0.88); g.stroke(); g.fillStyle = '#d63c3c'; g.font = '800 28px Montserrat'; g.fillText('4,9 m', W * 0.48, H * 0.97);
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); }, 384);
painting(scene, 0.55, 0.42, LX - 2.6, 2.4, -1.77, 1);
// estante con muestras de rocas
block(scene, 0x6a4a32, LX + 2.35, LX + 3.35, 1.55, 1.6, -1.45, -1.78, 0.01); block(scene, 0x6a4a32, LX + 2.35, LX + 3.35, 2.15, 2.2, -1.45, -1.78, 0.01);
[0xc0705a, 0x8d9a74, 0x7f93b4, 0xd9c7a0, 0x9a8aa8, 0xb4ab98].forEach((col, i) => { const r = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 + 0.02 * (i % 3), 0), flat(col)), 0.01); r.position.set(LX + 2.5 + (i % 3) * 0.32, (i < 3 ? 1.68 : 2.28), -1.6); r.rotation.set(i, i * 2, 0); scene.add(r); });
// mesada al frente, con el microscopio, la piedrita y una pantalla con barras
block(scene, 0xdfe3ea, LX - 1.65, LX - 0.05, 0, 0.86, 0.95, 0.35); block(scene, 0x8a95ab, LX - 1.7, LX + 0.0, 0.86, 0.92, 1.0, 0.3);
const MIC = V(LX - 0.8, 0.92, 0.6);
const microscope = new THREE.Group(); microscope.position.copy(MIC); microscope.rotation.y = PI + 0.5; scene.add(microscope);
{ block(microscope, 0x2f3a5a, -0.13, 0.13, 0, 0.05, 0.11, -0.11, 0.01); block(microscope, 0x2f3a5a, -0.035, 0.035, 0.05, 0.42, -0.04, -0.11, 0.01);
  block(microscope, 0x8a95ab, -0.1, 0.1, 0.17, 0.2, 0.09, -0.07, 0.008);
  const tube = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.3, 14), flat(0xeef0f4)), 0.01); tube.position.set(0, 0.38, 0.0); tube.rotation.x = 0.45; microscope.add(tube);
  const eye = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 12), flat(0x2f3a5a)), 0.008); eye.position.set(0, 0.53, -0.07); eye.rotation.x = 0.45; microscope.add(eye);
  const obj = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.07, 10), flat(0xd9a441)), 0.006); obj.position.set(0, 0.24, 0.05); microscope.add(obj);
  for (const s of [-1, 1]) { const kb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 12), flat(0xd9a441)), 0.006); kb.rotation.z = PI / 2; kb.position.set(s * 0.05, 0.3, -0.08); microscope.add(kb); }
  const chip = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.035, 0), stoneMat(ALTAR, 2)), 0.006); chip.position.set(0, 0.22, 0.05); chip.scale.y = 0.5; microscope.add(chip); }
const altarChip = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), stoneMat(ALTAR, 1)), 0.012); altarChip.scale.set(1.4, 0.6, 1); altarChip.position.set(LX - 1.2, 0.98, 0.65); scene.add(altarChip);
const monitor = new THREE.Group(); monitor.position.set(LX - 1.35, 0.92, 0.55); monitor.rotation.y = 0.35; scene.add(monitor);
block(monitor, 0x2f3a5a, -0.03, 0.03, 0, 0.2, 0.03, -0.03, 0.008); block(monitor, 0x1e1428, -0.3, 0.3, 0.2, 0.62, 0.02, -0.02, 0.01);
const bars = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 1), basic([0x59c36a, 0xffd23a, 0xff6a5a, 0x6ab0ff][i % 4])); m.geometry.translate(0, 0.5, 0); m.position.set(-0.24 + i * 0.08, 0.25, 0.022); monitor.add(m); return m; });
// la "lupa": burbuja con cristales diminutos
const bubble = new THREE.Group(); scene.add(bubble);
{ const disc = new THREE.Mesh(new THREE.CircleGeometry(0.45, 40), new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, (g, W) => { g.fillStyle = '#20263e'; g.fillRect(0, 0, W, W); const r = rng(42);
    for (let i = 0; i < 34; i++) { const x = r() * W, y = r() * W, s = 20 + r() * 40, n = 5 + Math.floor(r() * 3); g.fillStyle = ['#ff9a8a', '#ffd23a', '#9fe0ff', '#c8a0ff', '#f6f0e0', '#8fe08a'][i % 6]; g.beginPath(); for (let j = 0; j < n; j++) { const a = j / n * 2 * PI + r() * 0.4, rr = s * (0.6 + r() * 0.5); j ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7); } g.closePath(); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x - s * 0.2, y - s * 0.25, s * 0.25, s * 0.08); } }) }));
  bubble.add(disc); const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 8, 40), flat(0xeef0f4)), 0.012); bubble.add(ring);
  bubble.userData.disc = disc; }
const bubDots = [0.05, 0.08].map(r => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), flat(0xeef0f4)), 0.008); scene.add(m); return m; });
{ const pl = new THREE.PointLight(0x9fd0ff, 4, 7, 1.2); pl.position.set(LX + 0.2, 2.2, 1.2); scene.add(pl); const pl2 = new THREE.PointLight(0xffd8a8, 3, 6, 1.2); pl2.position.set(LX - 1.0, 2.0, 1.5); scene.add(pl2); }
const lampL = new THREE.Group(); lampL.position.set(LX - 0.8, 3.9, 0.2); scene.add(lampL);
{ block(lampL, 0x2f3a5a, -0.01, 0.01, -0.9, 0, 0.01, -0.01, 0.004); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 18, 1, true), flat(0x2f3a5a, { side: THREE.DoubleSide })), 0.01); sh.position.y = -0.95; lampL.add(sh); const gl = glowMesh(0xfff0c0, 0.8, 0.6); gl.position.set(0, -1.05, 0.05); lampL.add(gl); }

// =====================================================================================
// NIEBLA (solo en Stonehenge, el campo y el mar)
// =====================================================================================
scene.fog = new THREE.Fog(0x8a6f98, 14, 90);

// =====================================================================================
// POSES
// =====================================================================================
const head = { c: V(0, 0, 0), a: V(0, 0, 0), b: V(0, 0, 0), w: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] };
const stoneA = t => t < cc[1] || (t >= cc[3] && t < MAP0), labEarly = t => t >= cc[2] && t < cc[3], mapOn = t => (t >= cc[1] && t < cc[2]) || (t >= MAP0 && t < c[3]), fieldOn = t => t >= c[3] && t < c[5], seaOn = t => t >= c[5] && t < c[6], labOn = t => labEarly(t) || (t >= c[6] && t < c[9]), stoneB = t => t >= c[9];
const CH0 = V(SX + 0.3, 0, CZ + R + 1.35), CH1 = V(SX + 0.62, 0, CZ + R + 0.1);
const PUSH = V(sarsenPos[13][0] - 0.33, 1.15, sarsenPos[13][1] + 0.18);
const crowd = [[-1.7, 0.2], [-0.9, -0.3], [0, 0.2], [0.9, -0.3], [1.7, 0.2]];      // al final, a los lados de la entrada
const CROWD_Z = CZ - R - 6.6;

function poseChief(t) {
  let p = null;
  if (stoneA(t)) {                                                                 // empuja la piedra gigante, sudando
    const shove = 0.5 + 0.5 * Math.sin(t * 9);
    p = { x: CH1.x, z: CH1.z, face: 0.5, lean: 0.25 + 0.06 * shove, crouch: 0.15, squash: breathe(t), y: hop(t, T.ton0, 0.1),
      handL: V(PUSH.x - 0.02 * shove, 1.25, PUSH.z + 0.05), handR: V(PUSH.x - 0.02 * shove, 0.98, PUSH.z + 0.12), wL: 1, wR: 1,
      look: V(CH1.x + 1.0, 1.6, CH1.z + 3),
      ...moodAt(t, [[0, 'worried'], [T.nadie0 - 0.05, 'surprised'], [cc[3], 'worried']]) };
  } else if (stoneB(t)) {
    const [dx, dz] = crowd[2]; return poseCrowdMember(chief, t, SX + dx, CROWD_Z + dz, 2, head.c);
  } else { chief.root.visible = false; return; }
  chief.root.visible = true; chief.pose(alive({ blink: blinkAt(t, 1.0), ...p }, t, 0)); chief.head.getWorldPosition(head.c);
}
/** Al final: miran salir el sol (a la cámara de afuera le dan la cara), levantan los brazos y festejan. */
function poseCrowdMember(toon, t, x, z, i, out) {
  if (t >= c[10] + 0.4) { toon.root.visible = false; return; }
  const up = win(t, T.entrada - 0.3 + i * 0.08, END + 2, 0.3), look = t < T.sol9 ? V(x * 0.5, 1.6, CROWD_Z - 8) : V(SX - 1.3, 3, -70);
  toon.root.visible = true;
  toon.pose(alive({ x, z, face: PI + (x > SX ? 0.55 : -0.55) * 0.6, squash: breathe(t, i), y: hop(t, T.entrada + i * 0.07, 0.15) + hop(t, T.sale + 0.2 + i * 0.05, 0.08),
    look, handL: V(x - 0.25, 1.9, z - 0.1), wL: up, handR: V(x + 0.25, 1.9, z - 0.1), wR: up, blink: blinkAt(t, i * 0.7),
    ...moodAt(t, [[0, 'neutral'], [T.sol9 - 0.1, 'surprised'], [T.entrada - 0.2, 'happy']]) }, t, i * 1.7));
  toon.head.getWorldPosition(out);
}

function poseCrew(t) {
  crew.forEach((toon, i) => {
    let p = null;
    if (fieldOn(t)) {
      if (i === 0 && t < c[4]) {                                                   // empuja la piedra azul
        const shove = 0.5 + 0.5 * Math.sin((t - c[3]) * 9), ex = FX - 0.5 + 0.24 + 0.04;
        if (t < T.llegaron3) p = { x: FX + 0.12, z: 0.32, face: -0.55, lean: 0.25 + 0.05 * shove, crouch: 0.15, squash: breathe(t),
          handL: V(ex - 0.01 * shove, 1.05, 0.2), handR: V(ex - 0.01 * shove, 1.3, 0.12), wL: 1, wR: 1, look: t < T.dos3 ? V(FX - 0.1, 1.5, 3) : V(FX + 0.3, 1.45, 9),
          ...moodAt(t, [[0, 'worried'], [T.dos3 + 0.3, 'worried']]) };
        else p = { x: FX + 0.12, z: 0.32, face: 0.2, squash: settle(t, T.llegaron3, 0.12) * breathe(t), y: hop(t, T.ochenta, 0.14), look: t < T.ochenta - 0.2 ? V(FX + 3.5, 1.0, -1.5) : V(FX + 0.3, 1.45, 9),
          handL: V(FX - 0.25, 1.75, 0.45), wL: win(t, T.ochenta - 0.1, c[4] + 1, 0.2), ...moodAt(t, [[0, 'surprised'], [T.ochenta, 'worried']]) };
      } else if (t >= c[4] - 0.4) {                                                // arrastran el trineo
        const sx = sledgeX(t), hold = i < 4;
        if (hold) { const x = sx + 1.5 + i * 0.9, z = DRAG_Z + (i % 2 ? -0.55 : 0.75);
          p = { x, z, phase: (sx - DRAG0) / 0.52 + i * 0.25, walk: win(t, T.arrastraban - 0.4, c[5] + 1, 0.25), stride: 0.26, face: PI / 2 - 0.85, lean: 0.38, crouch: 0.12, squash: breathe(t, i),
            handL: V(x - 0.18, 1.0, z + 0.12), handR: V(x - 0.1, 1.08, z - 0.05), wL: 1, wR: 1, look: V(x + 0.6, 1.4, 4), ...moodAt(t, [[0, 'worried'], [T.sogas + i * 0.1, 'worried']]) };
          if (t > T.trineos && i === 1) { p.look = V(x - 1.5, 0.5, DRAG_Z); }
        } else { const x = sx - 1.35; p = { x, z: DRAG_Z + 0.25, phase: (sx - DRAG0) / 0.52, walk: win(t, T.arrastraban - 0.4, c[5] + 1, 0.25), stride: 0.26, face: PI / 2 - 0.9, lean: 0.4, crouch: 0.25,
            handL: V(x + 0.25, 0.85, DRAG_Z + 0.25), handR: V(x + 0.3, 0.72, DRAG_Z + 0.2), wL: 1, wR: 1, look: V(x + 1, 1.3, 4), ...moodAt(t, [[0, 'worried']]) }; }
      } else { toon.root.visible = false; return; }
    } else if (seaOn(t) && i < 2) {                                                // reman en la balsa
      const front = i === 0, rx = raft.position.x + (front ? 0.85 : -0.95), rz = raft.position.z + (front ? 0.42 : 0.3), ph = t * 4.2 + (front ? 0 : 1.4);
      p = { x: rx, z: rz, y: raft.position.y + 0.12, face: 0.55 - (front ? 0 : 0.2), crouch: 0.75, lean: 0.25 + 0.15 * Math.sin(ph), squash: breathe(t, i),
        handL: V(rx + 0.15 + 0.25 * Math.sin(ph), 0.95, rz + 0.35), handR: V(rx + 0.05 + 0.25 * Math.sin(ph), 0.7, rz + 0.42), wL: 1, wR: 1,
        look: t < T.balsas ? V(rx + 2, 1.1, 1) : V(rx + 0.2, 1.3, 9), ...moodAt(t, [[0, 'worried'], [T.balsas + 0.1 * i, 'happy']]) };
      toon.pose(alive({ blink: blinkAt(t, i), ...p }, t, i * 2)); toon.root.visible = true; toon.head.getWorldPosition(head.w[i]);
      // remo: de la mano izquierda hacia el agua
      toon.hand(0, hv); const pd = paddles[i]; pd.visible = true; pd.position.copy(hv); pd.rotation.set(0, 0, 0.5 + 0.35 * Math.sin(ph)); pd.rotation.x = -0.35;
      const sp = Math.sin(ph); for (let j = 0; j < 4; j++) { const m = splash[i * 4 + j], u = ((ph / (2 * PI)) % 1 + j * 0.07) % 1; m.visible = sp < 0 && u < 0.5; m.position.set(hv.x + 0.5 + 0.2 * j * u, 0.05 + 0.4 * u * (1 - u) * 4 * 0.3, hv.z + 0.25 + 0.05 * j); m.scale.setScalar(1 - u); }
      return;
    } else if (stoneB(t)) { const idx = [0, 1, 3, 4, 4][i]; if (i === 4) { toon.root.visible = false; return; } const [dx, dz] = crowd[idx]; poseCrowdMember(toon, t, SX + dx, CROWD_Z + dz, i + 3, head.w[i]); return; }
    else { toon.root.visible = false; return; }
    toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, i * 0.6), ...p }, t, i * 2)); toon.head.getWorldPosition(head.w[i]);
  });
  if (!seaOn(t)) { paddles.forEach(p => { p.visible = false; }); splash.forEach(m => { m.visible = false; }); }
}
const sledgeX = t => lerp(DRAG0, DRAG1, lin(t, T.arrastraban - 0.35, c[5] + 0.2));

function poseLab(t) {
  const on = labOn(t); geoA.root.visible = on; geoB.root.visible = on && t >= c[8] - 0.1; clip.visible = geoB.root.visible;
  if (!on) return;
  // A: mira por el microscopio, levanta la cabeza, va al mapa y señala Escocia
  const look0 = T.cristales - 0.1, toMap0 = c[7] - 0.1, toMap1 = c[7] + 0.9, AX0 = LX - 0.6, AX1 = LX + 0.05;
  let p;
  if (t < toMap0) {
    const peering = t < look0 || (t > T.altar - 0.1 && t < T.altar + 0.6) ? 0 : 1;
    const bent = t < look0 ? 1 : 0;
    p = { x: AX0, z: 0.05, face: bent ? -0.2 : 0.15, crouch: 0.1 * bent, lean: 0.12 * bent, squash: breathe(t) * settle(t, look0, 0.12), y: hop(t, look0, 0.12),
      look: bent ? V(MIC.x, 1.45, MIC.z) : t < T.altar - 0.2 ? V(AX0 + 0.3, 1.5, 9) : V(LX - 1.35, 2.35, -1.7),
      handL: bent ? V(MIC.x - 0.12, 1.2, MIC.z - 0.1) : V(AX0 - 0.35, 1.0 + 0.1 * Math.sin(t * 6), 0.4), wL: bent ? 1 : 0.7,
      handR: bent ? V(MIC.x + 0.1, 1.15, MIC.z - 0.05) : t > T.altar - 0.1 ? V(AX0 - 0.45, 1.55, -0.1) : talk(t, AX0, 0.05, 1), wR: bent ? 1 : 0.8,
      ...moodAt(t, [[0, 'neutral'], [look0, 'surprised'], [T.cristales + 0.5, 'happy'], [T.altar, 'neutral'], [T.seis, 'surprised']]) };
  } else if (t < toMap1) { p = { ...go(t, toMap0, toMap1, AX0, AX1, 0.36), mood: 'happy' }; p.z = lerp(0.05, -0.2, prog(t, toMap0, toMap1)); p.face = 0.15; p.look = V(WMAP.cx, 2.6, 0); }
  else {
    const doubt = t > T.probable - 0.1;
    p = { x: AX1, z: -0.2, face: doubt ? 0.2 : 0.35, squash: breathe(t) * settle(t, toMap1, 0.1), y: hop(t, T.escocia, 0.12) + hop(t, T.probable, 0.1),
      look: t < T.setecientos - 0.2 ? wmP(-3.4, 58.2) : t < c[8] ? V(AX1 + 0.3, 1.5, 9) : t < T.probable ? head.b : t < T.nadie8 ? wmP(-3.4, 58.2) : V(AX1 + 0.3, 1.5, 9),
      handR: t < T.probable ? V(AX1 + 0.42, 2.1 + 0.03 * Math.sin(t * 5), -0.45) : V(AX1 + 0.12, 1.72, -0.05), wR: t < T.probable ? win(t, toMap1 - 0.2, T.probable + 0.1, 0.25) : win(t, T.nadie8, END, 0.25),
      handL: talk(t, AX1, -0.2, -1, 2), wL: 0.6,
      ...moodAt(t, [[0, 'happy'], [c[8] + 0.2, 'surprised'], [T.probable, 'worried'], [T.nadie8, 'worried']]) };
    if (t > T.nadie8) p.tilt = 0.14 * Math.sin(t * 3);
  }
  geoA.pose(alive({ blink: blinkAt(t, 0.3), ...p }, t, 3)); geoA.head.getWorldPosition(head.a);
  if (geoB.root.visible) {
    const B0 = c[8] - 0.1, B1 = T.estudio + 0.1, BX = LX + 2.2;
    let q;
    if (t < B1) q = { ...go(t, B0, B1, LX + 4.2, BX, 0.4), mood: 'neutral' };
    else { const shake = t > T.probable - 0.35 && t < T.nadie8; q = { x: BX, z: 0.25, face: -0.45, squash: breathe(t, 2) * settle(t, B1, 0.12),
      look: shake ? V(BX - 0.3 + 0.6 * Math.sin(t * 14), 1.5, 9) : t < T.nadie8 ? V(BX + 0.2, 1.5, 9) : wmP(-3.4, 58.2),
      handR: shake ? V(BX - 0.05 + 0.08 * Math.sin(t * 16), 1.6, 0.6) : talk(t, BX, 0.25, 1, 1), wR: shake ? 1 : 0.6,
      handL: V(BX - 0.28, 1.05, 0.55), wL: 1, ...moodAt(t, [[0, 'neutral'], [T.estudio + 0.2, 'sly'], [T.probable - 0.3, 'angry'], [T.nadie8, 'worried']]) }; }
    geoB.pose(alive({ blink: blinkAt(t, 1.1), ...q }, t, 6)); geoB.head.getWorldPosition(head.b);
    geoB.hand(0, hv); clip.position.copy(hv).add(tmp.set(0.0, 0.08, 0.06)); clip.rotation.set(-0.4, 0.3, 0.1);
  }
}

// =====================================================================================
// CUADRO
// =====================================================================================
function frame(t) {
  poseChief(t); poseCrew(t); poseLab(t);
  // niebla según el lugar
  const fogNear = stoneA(t) || stoneB(t) ? 16 : fieldOn(t) || seaOn(t) ? 22 : 1e4; scene.fog.near = fogNear; scene.fog.far = fogNear > 1e3 ? 2e4 : fogNear === 16 ? 95 : 110;
  stars.forEach(s => { s.scale.setScalar((0.65 + 0.35 * Math.sin(t * 3 + s.userData.tw)) * (1 - 0.85 * prog(t, T.sol9, T.entrada))); });
  mists.forEach((o, i) => { o.m.position.x = o.x + o.speed * t + 0.4 * Math.sin(t * 0.3 + i); o.m.material.opacity = o.op * (0.85 + 0.15 * Math.sin(t * 0.7 + i)); });
  // el sol del solsticio
  const rise = prog(t, c[9] + 0.2, T.entrada + 0.2), sunY = stoneB(t) ? lerp(-6.5, 9.0, rise) + 0.9 * prog(t, c[10], END) : -6.5;
  sun.position.y = sunY; sun.userData.gl.material.opacity = 0.7 + 0.15 * Math.sin(t * 2); sun.userData.gl.scale.setScalar(1 + 0.05 * Math.sin(t * 3));
  glowA.material.opacity = 0.75 + 0.25 * rise;
  dawnLight.intensity = stoneB(t) ? 1.4 * rise : 0;
  const rk = stoneB(t) ? prog(t, T.sale - 0.2, T.entrada + 0.3) : 0; const rk2 = rk * (1 - prog(t, c[10] - 0.4, c[10] - 0.1)); rays.visible = rk2 > 0.01; rays.material.opacity = rk2 * (0.85 + 0.15 * Math.sin(t * 4));
  mists.forEach(o => { o.m.visible = stoneA(t) || (stoneB(t) && t < c[10] - 0.05) || fieldOn(t) || seaOn(t); });
  bgWalkers.forEach(w => { w.root.visible = !stoneB(t); }); tourists.forEach(w => { w.root.visible = t >= c[10] - 0.1; });
  // mapa
  arrowWW.set(mapOn(t) ? prog(t, T.bosque + 0.05, T.km1 + 0.3) : 0, t);
  arrowPRE.set(t >= cc[1] && t < cc[2] ? lin(t, T.otras1 - 0.1, T.km1b + 0.55) : t >= MAP0 && mapOn(t) ? lin(t, T.gales - 0.1, c[3] + 0.1) : 0, t);
  if (!(mapOn(t) && t > T.bosque)) buddySarsen.visible = false;
  prePillars.forEach((s, i) => { s.scale.y = t >= MAP0 && mapOn(t) ? Math.max(back(lin(t, T.colinas + i * 0.12, T.colinas + 0.3 + i * 0.12)), 0.001) : 1; });
  preHills.forEach((h, i) => { h.scale.y = 0.75 * (1 + 0.06 * Math.sin(t * 3 + i)); });
  mapClouds.forEach((g, i) => { g.visible = !(t > c[2] - 0.2 && t < T.colinas); const p0 = gmP(...PLACES.SH, 1.2); g.position.set(p0.x + g.userData.dx + ((t * 0.12 + i) % 3) - 1.5, 4.6 + 0.2 * i, p0.z + g.userData.dz - 2.5); });
  // campo
  pushStone.rotation.z = fieldOn(t) && t < T.llegaron3 ? 0.03 * Math.sin((t - c[3]) * 9) : 0;
  rowStones.forEach((g, i) => { const s = fieldOn(t) ? back(lin(t, T.llegaron3 - 0.2 + i * 0.09, T.llegaron3 + 0.1 + i * 0.09)) : 1; g.scale.set(1, Math.max(s, 0.001), 1); });
  const sx = sledgeX(t); sledge.position.set(sx, 0.2, DRAG_Z);
  logs.forEach(l => { const under = Math.abs(l.position.x - sx) < 1.1; l.rotation.y = under ? -(sx - DRAG0) / 0.1 * 0.5 : 0; });
  crew.forEach((toon, i) => { if (i > 3) return; const r = ropes[i]; r.visible = fieldOn(t) && t >= c[4] - 0.4 && toon.root.visible; if (!r.visible) return; toon.hand(0, hv); placeRod(r, tmp2.set(sx + 1.0, 0.36, DRAG_Z + (i % 2 ? -0.2 : 0.2)), hv); });
  lever.visible = fieldOn(t) && t >= c[4] - 0.4; if (lever.visible) { crew[4].hand(1, hv); placeRod(lever, tmp2.set(sx - 1.02, 0.22, DRAG_Z + 0.2), tmp.copy(hv).add(V(-0.1, 0.12, 0))); }
  // mar
  raft.position.set(WX - 0.6 + 0.25 * (t - c[5]), 0.04 * Math.sin(t * 2.2), 0.1); raft.rotation.set(0.04 * Math.sin(t * 1.7), 0, 0.03 * Math.sin(t * 2.2 + 1));
  if (seaMap) seaMap.offset.set(t * 0.02, -t * 0.03);
  crests.forEach(m => { const u = (t * 0.25 + m.userData.k) % 1; m.position.x = m.userData.x0 - 1.5 * u; m.scale.setScalar(0.4 + Math.sin(PI * u)); m.visible = u > 0.05 && u < 0.95; });
  // laboratorio
  bars.forEach((b, i) => { b.scale.y = 0.06 + 0.28 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.1)) * (i === 4 ? 1.3 : 1); });
  const bk = labOn(t) ? popIn(t, T.cristales - 0.15, T.altar - 0.15) : 0; bubble.visible = bk > 0.01; bubble.scale.setScalar(Math.max(bk * 0.8, 0.001));
  bubble.position.set(LX - 1.5, 2.1 + 0.04 * Math.sin(t * 2), 0.35); bubble.userData.disc.rotation.z = t * 0.25;
  bubDots.forEach((d, i) => { d.visible = bubble.visible; d.scale.setScalar(Math.max(bk, 0.001)); d.position.set(lerp(MIC.x - 0.15, LX - 1.15, (i + 1) / 3), lerp(1.55, 1.75, (i + 1) / 3), 0.5); });
  arrowCAI.set(labOn(t) ? lin(t, T.escocia - 0.1, T.setecientos + 0.5) * (1 - prog(t, T.probable + 0.1, T.probable + 0.9)) : 0, t);
  pin.scale.setScalar(labOn(t) ? Math.max(back(lin(t, T.escocia - 0.3, T.escocia)), 0.001) : 0.001);
  lampL.rotation.z = 0.05 * Math.sin(t * 1.3);
  // signos
  k.glyphAt(xMark, wmP(-3.4, 58.45, 0.08), 0.0, 0.0, labOn(t) ? popIn(t, T.probable - 0.05, c[9]) * 1.2 : 0, -0.1);
  const qAt = stoneA(t) ? head.c : labEarly(t) ? head.a : labOn(t) ? tmp2.copy(wmP(-3.5, 57.6, 0.1)) : tmp2.set(SX, 1.6, CZ + 1);
  const qOn = stoneA(t) ? (t < cc[1] ? popIn(t, T.nadie0 + 0.05, cc[1]) : 0) : labEarly(t) ? popIn(t, T.y2 + 0.3, cc[3]) : labOn(t) ? popIn(t, T.nadie8, c[9]) : stoneB(t) ? popIn(t, T.nadie10 - 0.1, END + 2) : 0;
  const qs = stoneB(t) ? 2.6 : labOn(t) && !labEarly(t) ? 0.6 : stoneA(t) || labEarly(t) ? 0.75 : 1;
  const qy = stoneA(t) || labEarly(t) ? 0.5 : 0;
  qMarks.forEach((m, i) => k.glyphAt(m, qAt, [-0.42, 0, 0.42][i] * qs + 0, qy + [0, 0.16, 0][i] * qs + 0.04 * Math.sin(t * 5 + i) * qs, qOn * qs, 0.15 * Math.sin(t * 4 + i)));
  k.glyphAt(bang, head.w[0], 0.05, 0.6, fieldOn(t) && t < c[4] ? popIn(t, T.ochenta - 0.05, c[4]) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(checkMark, wmP(-3.4, 58.45, 0.1), 0.18, 0.12, labOn(t) ? popIn(t, T.escocia + 0.1, T.probable - 0.1) : 0, 0);
  sparks.forEach((m, i) => { const on = stoneB(t) ? popIn(t, T.sale, c[10] + 0.5) : labOn(t) ? popIn(t, T.cristales + 0.1, T.altar - 0.1) : 0;
    const base = stoneB(t) ? tmp.set(SX - 1.3 + [-3, 3, -2.2, 2.4, 0, -4][i], sunY + [2, 1.6, -1.8, -1.4, 3, 0][i], -66) : bubble.position;
    k.glyphAt(m, base, stoneB(t) ? 0 : [-0.5, 0.5, -0.4, 0.45, 0, 0.3][i], stoneB(t) ? 0 : [0.4, 0.38, -0.4, -0.38, 0.55, -0.1][i], on * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)) * (stoneB(t) ? 9 : 1), t * 2 + i); });
  sweat(t, 0, head.c, stoneA(t), -1);
  sweat(t, 3, head.w[0], fieldOn(t) && t < T.llegaron3, 1);
  if (fieldOn(t) && t >= c[4]) sweat(t, 3, head.w[1], true, 1);
  puffA(t, T.arrastraban - 0.3, sledgeX(t) - 1.0, DRAG_Z, -1); puffB(t, T.troncos, sledgeX(t) - 0.9, DRAG_Z + 0.4, -1); puffC(t, T.llegaron3, FX + 1.5, -1.5, 1); puffD(t, c[8] + 0.2, LX + 3.6, 0.3, 1);
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const SH = gmP(...PLACES.SH, 0), PRE = gmP(...PLACES.PRE, 0), WW = gmP(...PLACES.WW, 0);
const MID = V((PRE.x + SH.x) / 2, 0, (PRE.z + SH.z) / 2);
k.shots([
  // 0 gancho: empuja una piedra gigante al amanecer (acción desde el cuadro 0)
  { t: 0, pos: [CH1.x + 0.5, 0.7, CH1.z + 6.0], look: [CH1.x + 0.4, 1.85, CH1.z - 0.3] },
  { t: 1.3, pos: [CH1.x + 0.3, 1.5, CH1.z + 2.9], look: [CH1.x + 0.05, 1.45, CH1.z - 0.1] },
  { t: T.nadie0 - 0.2, pos: [CH1.x - 0.1, 0.5, CH1.z + 3.6], look: [CH1.x + 0.1, 1.9, CH1.z - 0.3] },
  // 1 distancia: el mapa, Preseli -> Stonehenge (la cámara viaja con la flecha)
  { t: cc[1], pos: [MID.x, 10.5, MID.z + 2.0], look: [MID.x, 0, MID.z - 0.1], cut: true },
  { t: T.otras1 - 0.6, pos: [PRE.x + 0.4, 3.3, PRE.z + 1.0], look: [PRE.x + 0.4, 0, PRE.z - 0.1] },
  { t: T.otras1 - 0.1, pos: [PRE.x + 0.7, 3.3, PRE.z + 0.9], look: [PRE.x + 0.7, 0, PRE.z - 0.1] },
  { t: T.km1b + 0.4, pos: [SH.x - 0.5, 3.3, SH.z + 1.3], look: [SH.x - 0.5, 0, SH.z + 0.1], glide: true },
  // 2 una piedra sin origen: el póster y el geólogo
  { t: cc[2], pos: [LX - 0.85, 1.9, 4.3], look: [LX - 0.85, 1.9, -1.77], cut: true },
  { t: cc[2] + 1.55, pos: [LX - 0.55, 1.5, 3.4], look: [LX - 0.55, 1.4, 0.2] },
  // 3 bosque y colinas de Preseli
  { t: cc[3], pos: [CH1.x + 0.5, 1.1, CH1.z + 3.6], look: [CH1.x + 0.4, 1.7, CH1.z - 0.3], cut: true },
  { t: MAP0, pos: [SH.x + 0.12, 2.3, SH.z + 2.0], look: [SH.x + 0.05, 0, SH.z - 0.1], cut: true },
  { t: c[2] - 0.1, pos: [PRE.x + 0.95, 8.2, PRE.z + 6.4], look: [PRE.x + 0.95, 0, PRE.z - 0.3] },
  { t: T.colinas - 0.2, pos: [PRE.x + 0.08, 1.7, PRE.z + 0.75], look: [PRE.x + 0.08, 0, PRE.z + 0.1] },
  { t: T.gales - 0.15, pos: [PRE.x + 1.0, 6.0, PRE.z + 4.4], look: [PRE.x + 1.0, 0, PRE.z + 0.4] },
  // 4 campo de Preseli
  { t: c[3], pos: [FX - 0.1, 1.75, 4.3], look: [FX - 0.15, 1.15, 0.1], cut: true },
  { t: T.llegaron3 - 0.15, pos: [FX + 0.25, 2.2, 5.6], look: [FX + 0.35, 1.1, -3] },
  // 5 trineo
  { t: c[4] - 0.2, pos: [sledgeX(c[4]) + 2.6, 2.4, 9.6], look: [sledgeX(c[4]) + 2.4, 1.0, 0] },
  { t: T.sogas - 0.2, pos: [sledgeX(T.sogas) + 2.3, 1.6, 6.4], look: [sledgeX(T.sogas) + 2.3, 1.2, 0.1] },
  { t: T.trineos - 0.15, pos: [sledgeX(T.trineos) + 0.2, 1.9, 8.4], look: [sledgeX(T.trineos) + 0.2, 0.8, 0.3] },
  { t: T.troncos - 0.1, pos: [sledgeX(T.troncos) + 1.4, 0.8, 3.4], look: [sledgeX(T.troncos) + 0.7, 0.3, DRAG_Z] },
  // 6 mar (balsa) y re-gancho
  { t: c[5], pos: [WX + 0.6, 2.4, 10.8], look: [WX - 0.5, 0.7, 0.1], cut: true },
  { t: T.balsas - 0.15, pos: [WX + 0.3, 2.1, 10.2], look: [WX - 0.3, 0.7, 0.1] },
  { t: T.pero6 - 0.2, pos: [WX - 0.1, 1.6, 8.6], look: [WX - 0.1, 0.8, 0.1] },
  { t: T.sola - 0.3, pos: [WX + 0.2, 1.6, 9.0], look: [WX + 0.2, 0.75, 0.1] },
  // 7-9 laboratorio
  { t: c[6], pos: [LX - 0.35, 1.75, 4.2], look: [LX - 0.35, 1.45, 0], cut: true },
  { t: T.geologos - 0.1, pos: [LX - 0.95, 1.5, 3.3], look: [LX - 1.0, 1.4, 0.2] },
  { t: T.cristales - 0.2, pos: [LX - 1.05, 1.9, 5.3], look: [LX - 1.05, 1.75, 0.2] },
  { t: T.altar - 0.15, pos: [LX - 1.2, 2.1, 2.2], look: [LX - 1.25, 2.1, -1.7] },
  { t: c[7], pos: [LX + 0.5, 2.0, 5.9], look: [LX + 0.5, 1.95, -1] },
  { t: T.escocia - 0.15, pos: [WMAP.cx - 0.1, 3.1, 0.8], look: [WMAP.cx - 0.1, 3.05, -1.77] },
  { t: T.escocia + 0.5, pos: [WMAP.cx + 0.08, 2.7, 1.8], look: [WMAP.cx + 0.08, 2.65, -1.77], glide: true },
  { t: c[8], pos: [LX + 0.75, 2.4, 5.2], look: [LX + 0.75, 2.35, -0.6] },
  { t: T.estudio + 0.2, pos: [LX + 2.2, 1.55, 3.2], look: [LX + 2.2, 1.4, 0.25] },
  { t: T.probable - 0.15, pos: [WMAP.cx, 3.1, 2.4], look: [WMAP.cx, 3.05, -1.77] },
  { t: T.nadie8 - 0.1, pos: [LX + 0.45, 2.0, 3.8], look: [LX + 0.45, 2.65, -1] },
  // 10-11 Stonehenge: el sol del solsticio
  { t: c[9], pos: [SX - 0.85, 1.45, CROWD_Z - 6.3], look: [SX - 0.85, 1.4, CROWD_Z], cut: true },
  { t: T.solsticio - 0.15, pos: [SX + 0.5, 3.6, CZ + 13.5], look: [SX - 0.6, 3.2, -50], cut: true },
  { t: T.sale - 0.15, pos: [SX + 0.6, 3.1, CZ + 12], look: [SX - 0.8, 3.9, -50] },
  { t: c[10], pos: [SX + 2.4, 4.8, CZ + 17], look: [SX - 0.8, 3.1, CZ - 14], cut: true },
  { t: T.siguen, pos: [SX + 3.6, 6.0, CZ + 19], look: [SX - 0.8, 3.1, CZ - 14], glide: true },
  { t: T.nadie10 - 0.1, pos: [SX + 3.5, 3.4, CZ + 11.5], look: [SX - 0.3, 2.0, CZ - 1] },
]);
k.follow(t => stoneA(t) ? head.c : mapOn(t) ? SH : fieldOn(t) ? head.w[0] : seaOn(t) ? raft.position : labOn(t) ? head.a : head.c);

// =====================================================================================
// CARTELES
// =====================================================================================
const at3 = (v, dy) => () => tmp3.copy(v).setY(v.y + dy);
tag({ text: 'Stonehenge', big: true, off: BIG, from: -0.3, to: 1.05 });
tag({ text: 'Hace +4.000 años', at: () => tmp3.set(sarsenPos[13][0] - 0.2, 2.9, sarsenPos[13][1]), off: [-170, -250], from: 0.2, to: 2.6 });
tag({ text: '25 toneladas', big: true, off: BIG, from: 1.0, to: T.nadie0 - 0.1 });
tag({ text: '¿Cómo llegaron?', big: true, off: BIG, from: T.nadie0 - 0.05, to: cc[1] });
tag({ text: '+200 km', big: true, off: BIG, from: T.dosc1 - 0.1, to: cc[2] });
tag({ text: '¿De dónde salió?', big: true, off: BIG, from: T.y2 - 0.05, to: cc[2] + 1.5 });
tag({ text: 'Sarsen', at: () => tmp3.set(sarsenPos[13][0], 2.1, sarsenPos[13][1]), off: [150, -160], from: T.gigantes, to: MAP0 - 0.05 });
tag({ text: 'Bosque', at: () => tmp3.copy(WW).setY(0.1), off: [130, -150], from: MAP0 + 0.3, to: T.km1 - 0.2 });
tag({ text: '25 km', big: true, off: BIG, from: T.km1 - 0.1, to: c[2] });
tag({ text: 'Piedras azules', big: true, off: BIG, from: T.azules - 0.1, to: T.colinas - 0.25 });
tag({ text: 'Preseli (Gales)', at: () => tmp3.copy(PRE).setY(0.15), off: [60, -200], from: T.colinas, to: T.gales + 0.5 });
tag({ text: '~2 toneladas', big: true, off: BIG, from: T.dos3 - 0.1, to: T.llegaron3 - 0.1 });
tag({ text: 'Hasta 80', big: true, off: BIG, from: T.ochenta - 0.1, to: c[4] - 0.1 });
tag({ text: 'Teoría 1', big: true, off: BIG, from: T.teoria - 0.1, to: T.sogas - 0.2 });
tag({ text: 'Sogas', at: () => ropes[0].position, off: [140, -220], from: T.sogas, to: T.trineos - 0.2 });
tag({ text: 'Trineo', at: () => tmp3.set(sledgeX(T.trineos) + 0.2, 0.75, DRAG_Z), off: [-150, -260], from: T.trineos, to: T.troncos - 0.15 });
tag({ text: 'Troncos', at: () => tmp3.set(sledgeX(T.troncos) + 1.15, 0.2, DRAG_Z + 0.4), off: [170, -230], from: T.troncos, to: c[5] });
tag({ text: 'Teoría 2: por mar', big: true, off: BIG, from: c[5] + 0.05, to: T.pero6 - 0.1 });
tag({ text: '1 sola piedra', big: true, off: BIG, from: T.pero6, to: c[6] - 0.1 });
tag({ text: 'Balsa', at: () => tmp3.copy(raft.position).add(V(-0.6, 0.3, 0.5)), off: [-120, 180], from: T.balsas, to: T.pero6 - 0.1 });
tag({ text: '2024', big: true, off: BIG, from: c[6] + 0.05, to: T.geologos + 0.4 });
tag({ text: 'Geólogo', at: at3(head.a, 0.42), off: [170, -150], from: T.geologos, to: T.cristales - 0.3 });
tag({ text: 'Cristales diminutos', big: true, off: BIG, from: T.cristales, to: T.altar - 0.2 });
tag({ text: '6 toneladas', big: true, off: BIG, from: T.seis - 0.1, to: c[7] });
tag({ text: 'Norte de Escocia', at: () => wmP(-3.4, 58.45), off: [200, 110], from: T.escocia - 0.05, to: T.setecientos - 0.15 });
tag({ text: '~700 km', big: true, off: BIG, from: T.setecientos - 0.1, to: c[8] });
tag({ text: '2026', big: true, off: BIG, from: c[8] + 0.05, to: T.estudio + 0.5 });
tag({ text: 'Otro estudio', at: at3(head.b, 0.42), off: [-170, -160], from: T.estudio, to: T.probable - 0.2 });
tag({ text: '«Muy poco probable»', big: true, off: BIG, from: T.probable - 0.1, to: T.nadie8 - 0.1 });
tag({ text: '¿De dónde salió?', big: true, off: BIG, from: T.nadie8, to: c[9] });
tag({ text: 'Solsticio de verano', big: true, off: BIG, from: T.solsticio - 0.1, to: T.sale - 0.2 });
tag({ text: 'Siguen ahí', big: true, off: BIG, from: T.siguen - 0.1, to: T.nadie10 - 0.15 });
tag({ text: '¿Cómo llegaron?', big: true, off: BIG, from: T.nadie10, to: END + 1 });

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.5);
sfx(T.ton0, 'thud', 0.6);
sfx(T.y2, 'riser_to', 0.95); sfx(T.y2, 'boom', 0.5);
sfx(T.dos3, 'thud', 0.55);
sfx(T.troncos, 'roll', 0.5);
sfx(T.balsas, 'splash', 0.6);
sfx(T.geologos + 0.1, 'tap', 0.5); sfx(T.cristales, 'pop', 0.55);
sfx(T.pero8, 'riser_to', 0.95); sfx(T.pero8, 'boom', 0.55);
sfx(T.probable - 0.05, 'thud', 0.7);
sfx(T.sale, 'riser_to', 1); sfx(T.sale, 'boom', 0.55);
sfx(T.nadie10, 'riser_to', 1); sfx(T.nadie10, 'boom', 0.6);

k.run(frame);
