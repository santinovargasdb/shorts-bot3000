// Episodio (misterios): Jim Thompson, el rey de la seda tailandesa que salió a caminar por la selva de las
// Tierras Altas de Cameron (Malasia) el domingo de Pascua de 1967 y nunca volvió. Decorados lado a lado en x:
//   0 BANGKOK (canal, casas sobre pilotes, telar, rollos de seda)   40 OFICINA OSS (Segunda Guerra)
//   80 BROADWAY (escenario de "El rey y yo")   120 CASA DE CAMPO (terrazas de té, galería, niebla)
//   160 SELVA (sendero con niebla: gancho al atardecer y búsqueda de noche)   200 MAPA (teorías y el "?")
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, draw, surface, picture, painting, windowPic, lamp, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('thompson', { sky: [[0, '#151a3e'], [0.45, '#3a3166'], [0.8, '#a2587a'], [1, '#f0a070']], light: { ambient: 1.55, sun: 1.5 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const BX = 0, OX = 40, SX = 80, CX = 120, JX = 160, MX = 200;
const amb = scene.children.find(o => o.isAmbientLight);
const SUN0 = new THREE.Color(0xffe2c0), SUNN = new THREE.Color(0x9fb0ff);

// ---------------- tiempos ----------------
const T = {
  caminar0: at('caminar'), selva: at('selva'), nunca: at('nunca'),
  // frase 1: la búsqueda (gancho, de noche en la selva)
  sold1: at('soldados', c[1]), perros1: at('perros', c[1]), helis1: at('helicopteros', c[1]), nada1: at('encuentran', c[1]),
  jim: at('jim', c[2]), guerra: at('segunda', c[2]), agente: at('agente', c[2]), intel: at('inteligencia', c[2]), estados: at('guerra', c[2]),
  bangkok: at('bangkok', c[3]), tejedores: at('tejedores', c[3]), barrio: at('barrio', c[3]), famosa: at('famosa', c[3]), mundo: at('mundo', c[3]), seda: at('seda', c[3]),
  telas: at('telas', c[4]), colores: at('colores', c[4]), broadway: at('broadway', c[4]), visten: at('visten', c[4]), rey: at('rey', c[4]),
  semana: at('semana', c[5]), casa: at('casa', c[5]), tierras: at('tierras', c[5]), malasia: at('malasia', c[5]),
  domingo: at('domingo', c[6]), pascua: at('pascua', c[6]),
  almorzar: at('almorzar', c[7]), sale: at('sale', c[7]), caminar: at('caminar', c[7]), sesenta: at('sesenta', c[7]),
  cenar: at('cenar', c[8]), amigos: at('amigos', c[8]), policia: at('policia', c[8]),
  // frase 9: la búsqueda (con rastreadores); frase 10: ni un rastro (impacto)
  sold2: at('soldados', c[9]), perros2: at('perros', c[9]), helis2: at('helicopteros', c[9]), rastreadores: at('rastreadores', c[9]),
  encuentran: at('encuentran', c[10]), rastro: at('rastro', c[10]),
  perdio: at('perdio', c[11]), animal: at('animal', c[11]), secuestraron: at('secuestraron', c[11]), teorias: at('teorias', c[11]),
  casi: at('casi', c[12]), sigue: at('sigue', c[12]), nadie: at('nadie', c[12]),
};
/** Ventanas de la búsqueda en la selva de noche: S0 inicio, S1 llegan los rastreadores (1e3 = nunca), S2 fin. */
function swFor(t) {
  if (t >= c[1] && t < c[2]) return { w: 1, S0: c[1], S1: 1e3, S2: c[2], sold: T.sold1, perros: T.perros1, helis: T.helis1, lookEnd: T.nada1, worry: T.nada1 };
  if (t >= c[9] && t < c[11]) return { w: 2, S0: c[9], S1: T.rastreadores - 0.1, S2: c[11], sold: T.sold2, perros: T.perros2, helis: T.helis2, lookEnd: T.rastreadores - 0.1, worry: T.encuentran };
  return null;
}

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function texRep(kind, opts, rx, ry) { const t = new THREE.CanvasTexture(draw[kind](opts)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) {
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
}
function paper(w, h, paint, px = 512) { const t = canvasTex(px, Math.round(px * h / w), paint); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true })); }
function pointsCloud(n, color, size, op = 0.9) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: glowTex, transparent: true, opacity: op, depthWrite: false }));
  m.frustumCulled = false; scene.add(m); return m;
}
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
/** Caminar por el piso de (x0,z0) a (x1,z1) entre t0 y t1 (en cualquier dirección). */
function path(t, t0, t1, x0, z0, x1, z1, stride = 0.46) {
  const u = lin(t, t0, t1), x = lerp(x0, x1, u), z = lerp(z0, z1, u), d = Math.hypot(x - x0, z - z0);
  return { x, z, phase: d / (2 * stride), walk: win(t, t0 - 0.02, t1 + 0.14, 0.12), stride, face: Math.atan2(x1 - x0, z1 - z0), squash: settle(t, t1) };
}
/** Palito entre dos puntos (correa, hilo). */
const yAx = V(0, 1, 0), dv = V(0, 0, 0);
function stick(color, r = 0.008) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6), color.isMaterial ? color : basic(color)); scene.add(m); return m; }
function placeStick(m, a, b) { dv.copy(b).sub(a); const d = dv.length() || 1e-4; m.position.copy(a).addScaledVector(dv, 0.5); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(yAx, dv.multiplyScalar(1 / d)); }
/** Rodete de pelo para los personajes de pelo largo atado. */
function bun(toon, color) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), flat(color)), 0.016); b.position.set(0, 0.2, -0.22); toon.head.add(b); }

// ---------- seda: textura brillante con borde de tinta y guardas ----------
const silkCache = {};
function silkTex(hex, accent) {
  const key = hex + accent; if (silkCache[key]) return silkCache[key];
  const t = canvasTex(128, 256, (g, W, H) => {
    const col = new THREE.Color(hex), lt = col.clone().lerp(new THREE.Color(0xffffff), 0.45), dk = col.clone().multiplyScalar(0.7);
    const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#' + dk.getHexString()); gr.addColorStop(0.35, '#' + col.getHexString()); gr.addColorStop(0.55, '#' + lt.getHexString()); gr.addColorStop(0.75, '#' + col.getHexString()); gr.addColorStop(1, '#' + dk.getHexString());
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = accent; g.fillRect(14, 0, 8, H); g.fillRect(W - 22, 0, 8, H);                          // guardas
    for (let y = 20; y < H; y += 64) { g.beginPath(); g.moveTo(W / 2, y); g.lineTo(W / 2 + 14, y + 14); g.lineTo(W / 2, y + 28); g.lineTo(W / 2 - 14, y + 14); g.closePath(); g.fill(); }
    g.fillStyle = '#1e1428'; g.fillRect(0, 0, 6, H); g.fillRect(W - 6, 0, 6, H);
  });
  t.wrapT = THREE.RepeatWrapping; silkCache[key] = t; return t;
}
const SILKS = [[0xe0207a, '#ffd23a'], [0x1aa6b8, '#ffe9a3'], [0xf2a81d, '#c8202f'], [0x7a3ad0, '#ffd23a'], [0x2fbf5a, '#ffffff'], [0xff5a3a, '#ffe9a3']];
/** Cinta de seda que se despliega: set(fn, largo) con fn(s) -> [x,y,z, ladoX,ladoY,ladoZ]. Lleva un rollo en la punta. */
function ribbon(hex, accent, w = 0.36, N = 48, withRoll = true) {
  const pos = new Float32Array((N + 1) * 6), uv = new Float32Array((N + 1) * 4), idx = [];
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: silkTex(hex, accent), side: THREE.DoubleSide })); m.frustumCulled = false; scene.add(m);
  let roll = null;
  if (withRoll) {
    roll = new THREE.Group(); scene.add(roll);
    const cy = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, w * 1.04, 20), flat(hex)), 0.012); cy.rotation.z = PI / 2; roll.add(cy);
    for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(0.06, 18), basic(0xe9dcc0)); cap.position.x = s * w * 0.525; cap.rotation.y = s * PI / 2; roll.add(cap);
      const core = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), INK); core.position.x = s * (w * 0.525 + 0.002); core.rotation.y = s * PI / 2; roll.add(core); }
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.008, 6, 20), basic(new THREE.Color(accent).getHex())); band.rotation.y = PI / 2; roll.add(band);
  }
  const a = V(0, 0, 0), b = V(0, 0, 0);
  return { m, roll, set(fn, len, spin = 0) {
    for (let i = 0; i <= N; i++) { const s = len * i / N, [x, y, z, sx, sy, sz] = fn(s);
      pos.set([x - sx * w / 2, y - sy * w / 2, z - sz * w / 2, x + sx * w / 2, y + sy * w / 2, z + sz * w / 2], i * 6); uv.set([0, s / 0.7, 1, s / 0.7], i * 4);
      if (i === N) { a.set(x, y, z); b.set(sx, sy, sz); } }
    geo.attributes.position.needsUpdate = true; geo.attributes.uv.needsUpdate = true; m.visible = len > 0.01;
    if (roll) { roll.visible = m.visible || len >= 0; roll.position.copy(a); roll.quaternion.setFromUnitVectors(V(1, 0, 0), b.normalize()); roll.children[0].rotation.x = spin; }
  }, hide() { m.visible = false; if (roll) roll.visible = false; } };
}

// partículas y signos
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(5);
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.42));
const bigQ = k.glyph('?', '#ffd23a', 2.2);
const bang = k.glyph('!', '#ffd23a', 0.55), xMark = k.glyph('✗', '#ff4a4a', 0.9);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.26));
/** Prisma triangular (techo a dos aguas) con la cumbrera a lo largo de x. */
function prism(color, depth, h, len, x, y, z) {
  const sh = new THREE.Shape([new THREE.Vector2(-depth / 2, 0), new THREE.Vector2(depth / 2, 0), new THREE.Vector2(0, h)]);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false }); geo.translate(0, 0, -len / 2);
  const m = outlined(new THREE.Mesh(geo, flat(color)), 0.02); m.rotation.y = PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m;
}
const sweatDrops = Array.from({ length: 2 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), basic(0x8fd0ff)); m.scale.set(0.8, 1.2, 0.8); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// PERSONAJES
// =====================================================================================
const jim = makeToon({ shirt: 0xeee2c4, hair: 0x8f8a86, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(jim.root);
const spy = makeToon({ shirt: 0x6b7340, hair: 0x5a3e2a, hat: { type: 'fedora', color: 0x4a3e34, band: 0x1e1428 }, detail: ['collar', 'tie', 'belt'], trim: 0xe9dcc0 }); scene.add(spy.root);
const weaver = makeToon({ shirt: 0xd04a7a, hair: 0x1e1a1a, detail: ['apron'], trim: 0xf0c050 }); scene.add(weaver.root); bun(weaver, 0x1e1a1a);
const helen = makeToon({ shirt: 0x5a8ac0, hair: 0x2b2118, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(helen.root); bun(helen, 0x2b2118);
const connie = makeToon({ shirt: 0xc0506a, hair: 0x8a5a2a, detail: ['collar'], trim: 0xf4f1e8 }); scene.add(connie.root); bun(connie, 0x8a5a2a);
const king = makeToon({ shirt: 0xe8b830, hair: 0x1e1a1a, detail: ['belt', 'buttons'], trim: 0xc8202f }); scene.add(king.root);
const anna = makeToon({ shirt: 0xe86aa8, hair: 0xc98a3a, detail: ['collar'], trim: 0xffffff }); scene.add(anna.root); bun(anna, 0xc98a3a);
const inspector = makeToon({ shirt: 0x6a5a8a, hair: 0x2b2118, mustache: true, hat: { type: 'fedora', color: 0x3a3040, band: 0x8f2433 }, detail: ['collar', 'tie'] }); scene.add(inspector.root);
// sombrero tailandés (chada) del rey del musical
{ const ch = new THREE.Group(); ch.position.y = 0.26; king.head.add(ch); const gm = flat(0xe8b830);
  ch.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.1, 22), gm), 0.012));
  for (let i = 0; i < 4; i++) { const r = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17 - i * 0.04, 0.2 - i * 0.04, 0.09, 20), gm), 0.01); r.position.y = 0.09 + i * 0.085; ch.add(r); }
  const tip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.26, 12), gm), 0.01); tip.position.y = 0.5; ch.add(tip);
  for (let i = 0; i < 6; i++) { const j = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), basic(i % 2 ? 0xc8202f : 0x2fbf5a)); const a = i * PI / 3; j.position.set(0.24 * Math.sin(a), 0.03, 0.24 * Math.cos(a)); ch.add(j); } }
// faja de seda cruzada del rey
{ const sash = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 24), flat(0xc8202f)); sash.rotation.set(PI / 2, 0.6, 0); sash.position.y = 0.88; sash.scale.set(1, 1, 1.4); king.root.children[0].add(sash); }
// falda de miriñaque de la institutriz (seda rosa)
const skirt = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.55, 0.62, 26, 1, true), flat(0xe86aa8, { side: THREE.DoubleSide })), 0.02); skirt.position.y = 0.42; anna.root.children[0].add(skirt);
{ const hem = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.025, 6, 30), flat(0xffd23a)); hem.rotation.x = PI / 2; hem.position.y = 0.12; anna.root.children[0].add(hem);
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3 + i * 0.1, 0.012, 6, 30), flat(0xffffff)); r.rotation.x = PI / 2; r.position.y = 0.62 - i * 0.17; anna.root.children[0].add(r); } }
// valija de Jim
const suitcase = new THREE.Group(); scene.add(suitcase);
{ block(suitcase, 0x8a4a2a, -0.2, 0.2, -0.3, 0, 0.07, -0.07, 0.012); block(suitcase, 0xd9a441, -0.21, 0.21, -0.17, -0.13, 0.075, -0.075, 0.006);
  const h = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14, PI), flat(0x3a2418)), 0.006); suitcase.add(h); }
const teacup = new THREE.Group(); scene.add(teacup);
{ const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 0.06, 14), flat(0xf4f1e8)), 0.008); teacup.add(cup);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.045, 14), basic(0xb07a3c)); tea.rotation.x = -PI / 2; tea.position.y = 0.031; teacup.add(tea);
  const st = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 6, 12), flat(0xf4f1e8)); st.position.x = 0.055; teacup.add(st); }

// =====================================================================================
// BANGKOK (x = 0): muelle, canal, casas de madera sobre pilotes, telar, sogas con seda tendida
// =====================================================================================
surface(scene, tex.planks({ base: '#8a5a33', line: '#4e2e18', n: 8 }, 14, 2), 30, 2.6, BX, 0.002, 0.9, true);
block(scene, 0x5a3420, BX - 15, BX + 15, -0.06, 0.04, -0.3, -0.45, 0.012);
for (let i = -6; i <= 6; i++) block(scene, 0x4a2a18, BX + i * 1.1 - 0.06, BX + i * 1.1 + 0.06, -0.5, 0.06, -0.33, -0.45, 0.01);
const waterTex = canvasTex(256, 256, (g, W) => { g.fillStyle = '#2f7f86'; g.fillRect(0, 0, W, W); const r = rng(41);
  for (let i = 0; i < 70; i++) { g.strokeStyle = r() < 0.5 ? '#5fb0b0' : '#7fd0c8'; g.lineWidth = 4; const x = r() * W, y = r() * W, l = 14 + r() * 26; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 6, x + l, y); g.stroke(); } });
waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping; waterTex.repeat.set(10, 2);
const water = new THREE.Mesh(new THREE.PlaneGeometry(34, 4.4), new THREE.MeshBasicMaterial({ map: waterTex })); water.rotation.x = -PI / 2; water.position.set(BX, -0.02, -2.6); scene.add(water);
surface(scene, tex.grass({ base: '#4f8a44', blade: '#3e6e36', light: '#6fa85a' }, 12, 3), 40, 8, BX, 0.0, -8.6, true);
// cielo del atardecer en Bangkok + nubes
k.plane(scene, new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5a4a8a'); gr.addColorStop(0.6, '#e2889a'); gr.addColorStop(1, '#ffc88a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) }), 60, 16, BX, 7, -14);
/** Casa de madera tailandesa sobre pilotes con techo empinado. */
function thaiHouse(x, z, w, h, { wall = '#7a4a2a', roof = '#c8502a', seed = 1 } = {}) {
  return picture(scene, w, h, x, h / 2 - 0.25, z, (g, W, H) => {
    const r = rng(seed), roofH = H * 0.42, stilt = H * 0.16, bodyB = H - stilt;
    g.fillStyle = '#3a2418'; for (let i = 0; i < 5; i++) g.fillRect(W * (0.12 + i * 0.19), bodyB - 4, 14, stilt + 4);
    g.fillStyle = wall; g.fillRect(W * 0.08, roofH - 6, W * 0.84, bodyB - roofH + 6);
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; for (let x = W * 0.08; x < W * 0.92; x += 18) { g.beginPath(); g.moveTo(x, roofH); g.lineTo(x, bodyB); g.stroke(); }
    for (let i = 0; i < 2; i++) { const wx = W * (0.2 + i * 0.4), wy = roofH + (bodyB - roofH) * 0.2, ww = W * 0.2, wh = (bodyB - roofH) * 0.45;
      g.fillStyle = r() < 0.7 ? '#ffd36a' : '#2a2e52'; g.fillRect(wx, wy, ww, wh); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(wx, wy, ww, wh);
      g.fillStyle = '#5a3420'; g.fillRect(wx - ww * 0.3, wy, ww * 0.26, wh); g.fillRect(wx + ww * 1.04, wy, ww * 0.26, wh); }
    g.fillStyle = roof; g.beginPath(); g.moveTo(0, roofH + 4); g.lineTo(W * 0.28, 8); g.lineTo(W * 0.72, 8); g.lineTo(W, roofH + 4); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 30; y < roofH; y += 26) g.fillRect(W * 0.1, y, W * 0.8, 6);
    g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, roofH + 4); g.lineTo(W * 0.28, 8); g.lineTo(W * 0.72, 8); g.lineTo(W, roofH + 4); g.closePath(); g.stroke();
    g.strokeStyle = '#ffd23a'; g.lineWidth = 7; for (const [x0, s] of [[W * 0.28, -1], [W * 0.72, 1]]) { g.beginPath(); g.moveTo(x0, 10); g.quadraticCurveTo(x0 + s * 10, -14, x0 + s * 24, -4 + 18); g.stroke(); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(W * 0.08, roofH, W * 0.84, bodyB - roofH);
  }, 320);
}
[[-6.2, 2.4, 3.2, '#7a4a2a', '#c8502a', 1], [-3.6, 2.2, 3.6, '#8a5a33', '#a83a2a', 2], [-1.1, 2.4, 3.3, '#6a3e22', '#d0642e', 3], [1.5, 2.3, 3.7, '#7f4e2c', '#b8402a', 4], [4.0, 2.4, 3.2, '#8a5a33', '#c8502a', 5], [6.6, 2.2, 3.5, '#6a3e22', '#a83a2a', 6]]
  .forEach(([x, w, h, wall, roof, seed]) => thaiHouse(BX + x, -4.9, w, h, { wall, roof, seed }));
// templo dorado al fondo
picture(scene, 3.2, 5.2, BX + 0.3, 2.6 + 0.4, -10, (g, W, H) => { g.fillStyle = '#d9a441';
  g.beginPath(); g.moveTo(W * 0.5, 0); g.quadraticCurveTo(W * 0.56, H * 0.3, W * 0.7, H * 0.55); g.lineTo(W * 0.8, H); g.lineTo(W * 0.2, H); g.lineTo(W * 0.3, H * 0.55); g.quadraticCurveTo(W * 0.44, H * 0.3, W * 0.5, 0); g.fill();
  g.fillStyle = '#b8822a'; for (let i = 1; i < 8; i++) g.fillRect(W * (0.5 - 0.04 * i), H * (0.12 * i), W * 0.08 * i, 8);
  g.fillStyle = '#c99434'; g.fillRect(0, H * 0.82, W * 0.25, H * 0.18); g.fillRect(W * 0.75, H * 0.82, W * 0.25, H * 0.18); });
function palm(x, z, h = 3, lean = 0.15) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const tm = flat(0x8a6a44), lm = flat(0x3f9a4a, { side: THREE.DoubleSide });
  const n = 6; for (let i = 0; i < n; i++) { const sg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, h / n + 0.02, 8), tm), 0.012); sg.position.set(lean * h * (i / n) ** 2, h * (i + 0.5) / n, 0); sg.rotation.z = -lean * 2 * i / n; g.add(sg); }
  const top = new THREE.Group(); top.position.set(lean * h, h, 0); g.add(top);
  for (let i = 0; i < 7; i++) { const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 6), lm), 0.014); f.scale.set(1.6, 0.06, 0.32); f.position.set(0.7 * Math.cos(i * 2 * PI / 7), -0.18, 0.7 * Math.sin(i * 2 * PI / 7)); f.rotation.y = -i * 2 * PI / 7; f.rotation.z = -0.45; f.rotation.order = 'YZX'; top.add(f); }
  for (let i = 0; i < 3; i++) { const cn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), flat(0x6a4a2a)), 0.01); cn.position.set(0.08 * Math.cos(i * 2.1), -0.12, 0.08 * Math.sin(i * 2.1)); top.add(cn); }
  sways.push(top); return g;
}
const sways = [];
palm(BX - 4.4, -4.0, 3.6, 0.12); palm(BX + 2.9, -4.2, 3.2, -0.12); palm(BX + 5.6, -4.0, 3.8, 0.1); palm(BX - 2.2, -3.95, 2.9, -0.1);
palm(BX + 3.2, 0.2, 3.6, -0.08);
// telar con techito de paja (izquierda del muelle)
const LOOMX = BX - 1.45, LOOMZ = 0.05;
block(scene, 0x6a4a2a, LOOMX - 1.05, LOOMX - 0.97, 0, 2.3, LOOMZ - 0.65, LOOMZ - 0.73, 0.012);
block(scene, 0x6a4a2a, LOOMX + 0.97, LOOMX + 1.05, 0, 2.3, LOOMZ - 0.65, LOOMZ - 0.73, 0.012);
{ const roof = prism(0xc9a24a, 2.5, 0.8, 1.5, LOOMX, 2.3, LOOMZ - 0.45); roof.rotation.y = 0; }      // techito a dos aguas, de frente se ve el triángulo
// telar de costado: la tejedora se sienta a la izquierda y teje hacia la derecha (local +z = mundo -x)
const loom = new THREE.Group(); loom.position.set(LOOMX + 0.25, 0, LOOMZ - 0.15); loom.rotation.y = -PI / 2; scene.add(loom);
{ const wd = 0x8a5a33;
  for (const x of [-0.42, 0.42]) { block(loom, wd, x - 0.04, x + 0.04, 0, 0.95, 0.25, 0.17, 0.01); block(loom, wd, x - 0.04, x + 0.04, 0, 0.95, -0.55, -0.63, 0.01); block(loom, wd, x - 0.04, x + 0.04, 0.72, 0.8, 0.25, -0.63, 0.008); }
  block(loom, wd, -0.48, 0.48, 0.88, 0.96, 0.25, 0.17, 0.01); block(loom, wd, -0.48, 0.48, 0.88, 0.96, -0.55, -0.63, 0.01);
  block(loom, 0x6a4a2a, -0.4, 0.4, 0.42, 0.48, 0.62, 0.38, 0.01);                                    // banquito
  const thr = basic(0xffd8ec); for (let i = 0; i < 14; i++) { const x = -0.36 + i * 0.055; const s = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.62, 4), thr); s.rotation.x = PI / 2; s.position.set(x, 0.92, -0.3); loom.add(s); } }
const loomCloth = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1), new THREE.MeshBasicMaterial({ map: silkTex(0xe0207a, '#ffd23a'), side: THREE.DoubleSide })); loomCloth.geometry.translate(0, 0.5, 0); loomCloth.rotation.x = -PI / 2 - 0.25; loomCloth.position.set(0, 0.8, 0.22); loom.add(loomCloth);
const shuttle = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.14, 4, 10), flat(0xd9a441)), 0.008); shuttle.rotation.z = PI / 2; loom.add(shuttle);
const beater = new THREE.Group(); beater.position.set(0, 0.8, 0.05); loom.add(beater);
block(beater, 0xb07a3c, -0.45, 0.45, 0.0, 0.05, 0.03, -0.03, 0.008); block(beater, 0xb07a3c, -0.45, -0.4, 0, 0.25, 0.03, -0.03, 0.006); block(beater, 0xb07a3c, 0.4, 0.45, 0, 0.25, 0.03, -0.03, 0.006);
// soga con telas tendidas sobre el canal (derecha)
const lineCloth = [];
{ const x0 = BX + 0.9, x1 = BX + 3.4, y = 2.55, z = -0.9;
  block(scene, 0x6a4a2a, x0 - 0.04, x0 + 0.04, 0, y + 0.1, z + 0.04, z - 0.04, 0.01); block(scene, 0x6a4a2a, x1 - 0.04, x1 + 0.04, 0, y + 0.1, z + 0.04, z - 0.04, 0.01);
  const rope = stick(0x3a2418, 0.01); placeStick(rope, V(x0, y, z), V(x1, y, z));
  for (let i = 0; i < 5; i++) { const [hx, acc] = SILKS[i]; const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.0, 1, 6), new THREE.MeshBasicMaterial({ map: silkTex(hx, acc), side: THREE.DoubleSide })); cl.geometry.translate(0, -0.5, 0); cl.position.set(x0 + 0.3 + i * 0.47, y, z); scene.add(cl); lineCloth.push(cl); } }
// bote (sampán) con remero que pasa por el canal
const boat = new THREE.Group(); scene.add(boat);
{ const hull = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 2.0, 16, 1, false, PI / 2, PI), flat(0x6a3e22, { side: THREE.DoubleSide })), 0.016); hull.rotation.z = PI / 2; hull.scale.set(1, 1, 0.55); hull.position.y = 0.2; boat.add(hull);
  block(boat, 0x8a5a33, -0.9, 0.9, 0.17, 0.21, 0.15, -0.15, 0.008);
  for (let i = 0; i < 3; i++) { const [hx, acc] = SILKS[(i + 2) % 6]; const bolt = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 14), new THREE.MeshBasicMaterial({ map: silkTex(hx, acc) })), 0.01); bolt.rotation.x = PI / 2; bolt.position.set(0.15 + i * 0.17, 0.3, 0); boat.add(bolt); } }
const rower = makeToon({ shirt: 0x3f6ea8, hair: 0x1e1a1a, detail: ['belt'] }); boat.add(rower.root); rower.root.position.set(-0.55, 0.2, 0);
{ const hat = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.22, 20), flat(0xe0c070)), 0.014); hat.position.y = 0.3; rower.head.add(hat); }
const oar = new THREE.Group(); boat.add(oar);
{ const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.9, 6), flat(0x8a5a33)), 0.006); sh.position.y = -0.4; oar.add(sh); const bl = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.02), flat(0x8a5a33)), 0.006); bl.position.y = -1.25; oar.add(bl); }
oar.position.set(-0.95, 1.1, 0.1);
const bkWalk = [{ shirt: 0x2fbf5a, hair: 0x1e1a1a, detail: ['apron'], trim: 0xffe9a3 }, { shirt: 0xf2a81d, hair: 0x2b2118, detail: ['belt'] }];
k.walker({ toon: bkWalk[0], cx: BX, z: -5.6, speed: 0.5, off: 3, dir: 1, span: 14 });
k.walker({ toon: bkWalk[1], cx: BX, z: -5.9, speed: 0.6, off: 9, dir: -1, span: 14 });
k.birds([[BX, 6.0, 0], [BX, 6.6, 5], [BX, 5.6, 10]], -9);
const bkCl = [k.cloud(BX - 3, 7.5, -12, 1.2), k.cloud(BX + 3.5, 8.6, -12, 0.9)];
for (const cl of bkCl) cl.children[0].material.color.set(0xffd2c0);
// rollos de seda en un caballete al lado de Jim + cintas que se despliegan hacia arriba
const STANDX = BX + 0.5, STANDZ = 0.1;
block(scene, 0x6a4a2a, STANDX - 0.5, STANDX + 0.5, 0.0, 0.62, STANDZ + 0.2, STANDZ - 0.2, 0.012);
block(scene, 0x8a5a33, STANDX - 0.55, STANDX + 0.55, 0.62, 0.68, STANDZ + 0.24, STANDZ - 0.24, 0.01);
const bkRibbons = [0, 1, 2, 3].map(i => ribbon(...SILKS[i], 0.22));
const globe = new THREE.Group(); scene.add(globe);
{ const sp = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.32, 26, 18), new THREE.MeshBasicMaterial({ map: canvasTex(512, 256, (g, W, H) => { g.fillStyle = '#3f8fd0'; g.fillRect(0, 0, W, H); g.fillStyle = '#59c36a';
    for (const [x, y, rx, ry] of [[0.2, 0.3, 0.09, 0.12], [0.26, 0.62, 0.05, 0.14], [0.5, 0.3, 0.06, 0.08], [0.53, 0.55, 0.06, 0.13], [0.7, 0.32, 0.13, 0.1], [0.82, 0.7, 0.05, 0.05], [0.75, 0.5, 0.03, 0.06]]) { g.beginPath(); g.ellipse(x * W, y * H, rx * W, ry * H, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * H / 6); g.lineTo(W, i * H / 6); g.stroke(); } }) })), 0.016); globe.add(sp); globe.userData.sp = sp;
  const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 8, 40), new THREE.MeshBasicMaterial({ map: silkTex(0xe0207a, '#ffd23a') })), 0.008); ring.rotation.x = PI / 2 - 0.35; globe.add(ring); }

// =====================================================================================
// OFICINA OSS (x = 40): mapa con chinches, radio, archivo "SECRETO", ventilador de techo, persiana
// =====================================================================================
surface(scene, tex.planks({ base: '#5a3e2a', line: '#3a2418', n: 7 }, 10, 7), 44, 30, OX, 0.001, 0, true);
surface(scene, tex.stripes({ a: '#4e5a48', b: '#46523f', dot: '#3c4636' }, 18, 5), 40, 12, OX, 6, -1.8);
surface(scene, tex.planks({ base: '#3a2a1e', line: '#22160e', n: 8 }, 40, 1), 40, 1.0, OX, 0.5, -1.79);
picture(scene, 2.0, 1.25, OX - 0.25, 2.35, -1.77, (g, W, H) => { g.fillStyle = '#e9dcb0'; g.fillRect(0, 0, W, H); g.fillStyle = '#9fc4c0'; g.fillRect(16, 16, W - 32, H - 32);
  g.fillStyle = '#d8c48a'; for (const [x, y, rx, ry] of [[0.2, 0.35, 0.1, 0.16], [0.27, 0.7, 0.05, 0.16], [0.48, 0.3, 0.06, 0.1], [0.5, 0.6, 0.06, 0.15], [0.7, 0.35, 0.15, 0.13], [0.78, 0.62, 0.04, 0.08], [0.86, 0.78, 0.06, 0.06]]) { g.beginPath(); g.ellipse(x * W, y * H, rx * W, ry * H, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#c8202f'; g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.22, H * 0.36); g.lineTo(W * 0.5, H * 0.32); g.lineTo(W * 0.76, H * 0.56); g.stroke();
  for (const [x, y] of [[0.22, 0.36], [0.5, 0.32], [0.76, 0.56], [0.48, 0.58]]) { g.fillStyle = '#c8202f'; g.beginPath(); g.arc(x * W, y * H, 9, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 3; g.stroke(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); }, 512);
// ventana con persiana: rayas de luz
picture(scene, 0.9, 1.2, OX + 1.75, 2.25, -1.77, (g, W, H) => { g.fillStyle = '#ffd890'; g.fillRect(0, 0, W, H); g.fillStyle = '#8a6a3a'; for (let y = 10; y < H; y += 26) g.fillRect(0, y, W, 12); g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); });
const blindRay = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.4), new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g, W, H) => { for (let y = 0; y < H; y += 24) { g.fillStyle = 'rgba(255,220,150,0.35)'; g.fillRect(0, y, W, 11); } }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
blindRay.position.set(OX + 1.2, 1.2, -1.2); blindRay.rotation.set(-0.4, -0.5, 0.25); scene.add(blindRay);
// escritorio, radio, lámpara, archivo
block(scene, 0x5a3420, OX + 0.15, OX + 1.55, 0, 0.76, 0.3, -0.35); block(scene, 0x7a4b2a, OX + 0.1, OX + 1.6, 0.76, 0.82, 0.35, -0.4);
const radio = new THREE.Group(); radio.position.set(OX + 1.15, 0.82, -0.1); scene.add(radio);
{ block(radio, 0x4a5236, -0.25, 0.25, 0, 0.32, 0.16, -0.16, 0.012); const face = picture(radio, 0.44, 0.26, 0, 0.16, 0.162, (g, W, H) => { g.fillStyle = '#2e3324'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffd890'; g.fillRect(W * 0.08, H * 0.15, W * 0.45, H * 0.3); g.strokeStyle = '#1e1428'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(W * (0.1 + i * 0.05), H * 0.2); g.lineTo(W * (0.1 + i * 0.05), H * 0.32); g.stroke(); }
    for (const [x, y] of [[0.7, 0.3], [0.85, 0.3], [0.25, 0.72], [0.5, 0.72], [0.75, 0.72]]) { g.fillStyle = '#c9c2b0'; g.beginPath(); g.arc(x * W, y * H, H * 0.11, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.stroke(); } });
  const ant = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.01, 0.6, 6), flat(0x9aa0a8)), 0.004); ant.position.set(0.18, 0.62, -0.05); ant.rotation.z = -0.25; radio.add(ant); }
const radioNeedle = k.plane(scene, 0xc8202f, 0.008, 0.05, OX + 1.15 - 0.09, 0.82 + 0.205, 0.068);
const radioLed = new THREE.Mesh(new THREE.CircleGeometry(0.018, 12), basic(0x59ff6a)); radioLed.position.set(OX + 1.15 + 0.17, 0.82 + 0.28, 0.065); scene.add(radioLed);
const bankLamp = new THREE.Group(); bankLamp.position.set(OX + 0.45, 0.82, -0.15); scene.add(bankLamp);
{ block(bankLamp, 0xd9a441, -0.012, 0.012, 0, 0.32, 0.012, -0.012, 0.004); const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 0.1, 16, 1, true), flat(0x2f7a4a, { side: THREE.DoubleSide })), 0.01); sh.position.y = 0.34; bankLamp.add(sh);
  const gl = glowMesh(0xffe0a0, 1.0, 0.55); gl.position.set(0, 0.26, 0.12); bankLamp.add(gl); const pl = new THREE.PointLight(0xffd8a0, 4, 5, 1.3); pl.position.set(0, 0.6, 0.7); bankLamp.add(pl); }
// archivo SECRETO
const dossier = new THREE.Group(); scene.add(dossier);
{ const f = paper(0.62, 0.46, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9b46a'; g.fillRect(8, 8, W - 16, H - 16); g.fillStyle = '#c9a050'; g.fillRect(W * 0.06, 8, W * 0.3, H * 0.1);
    g.fillStyle = '#1e1428'; g.font = '800 92px Montserrat'; g.textAlign = 'center'; g.fillText('O.S.S.', W / 2, H * 0.5); g.font = '600 34px Montserrat'; g.fillText('JAMES H. W. THOMPSON', W / 2, H * 0.72); }); dossier.add(f); }
const stamp = paper(0.5, 0.17, (g, W, H) => { g.strokeStyle = '#d63c3c'; g.lineWidth = 12; g.strokeRect(10, 10, W - 20, H - 20); g.fillStyle = '#d63c3c'; g.font = '800 96px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SECRETO', W / 2, H / 2 + 4); });
scene.add(stamp);
// ventilador de techo
const fan = new THREE.Group(); fan.position.set(OX + 0.2, 3.35, -0.2); scene.add(fan);
{ block(fan, 0x3a2a1e, -0.015, 0.015, 0, 0.5, 0.015, -0.015, 0.004); const hub = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.1, 14), flat(0xd9a441)), 0.008); fan.add(hub);
  for (let i = 0; i < 4; i++) { const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.015, 0.12), flat(0x7a4b2a)), 0.006); b.geometry.translate(0.36, 0, 0); b.rotation.y = i * PI / 2; fan.add(b); } }
// archivero
block(scene, 0x5a6248, OX - 2.4, OX - 1.75, 0, 1.4, -1.0, -1.6); for (let i = 0; i < 3; i++) { block(scene, 0x6a7258, OX - 2.35, OX - 1.8, 0.12 + i * 0.44, 0.48 + i * 0.44, -0.98, -1.0, 0.008); block(scene, 0xd9a441, OX - 2.13, OX - 2.02, 0.36 + i * 0.44, 0.39 + i * 0.44, -0.96, -0.98, 0.004); }
k.walker({ toon: { shirt: 0x6b7340, hair: 0x2b2118, hat: { type: 'kepi', color: 0x4a5236 }, detail: ['buttons', 'belt'] }, cx: OX - 2.6, z: -1.3, speed: 0.45, off: 2, dir: 1, span: 1.6 });

// =====================================================================================
// BROADWAY (x = 80): escenario con telón rojo, palacio siamés pintado, candilejas, cartel "EL REY Y YO"
// =====================================================================================
surface(scene, tex.planks({ base: '#6a4430', line: '#3a2418', n: 9 }, 12, 6), 30, 20, SX, 0.001, 0, true);
surface(scene, tex.stripes({ a: '#3a1c3a', b: '#341836', dot: '#2a1230' }, 18, 5), 40, 14, SX, 7, -3.0);
picture(scene, 5.6, 3.9, SX + 0.1, 1.95, -2.6, (g, W, H) => {                          // telón de fondo: palacio siamés
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a2a6a'); gr.addColorStop(1, '#a85a8a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff1a8'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc((i * 137) % W, (i * 71) % (H * 0.4), 3, 0, 7); g.fill(); }
  const spire = (cx, base, w, h, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx - w / 2, base); g.quadraticCurveTo(cx - w * 0.15, base - h * 0.5, cx, base - h); g.quadraticCurveTo(cx + w * 0.15, base - h * 0.5, cx + w / 2, base); g.fill();
    g.strokeStyle = '#7a4a1a'; g.lineWidth = 4; for (let i = 1; i < 6; i++) { const y = base - h * i / 7, hw = w / 2 * (1 - i / 7) ** 1.4; g.beginPath(); g.moveTo(cx - hw, y); g.lineTo(cx + hw, y); g.stroke(); } };
  spire(W * 0.5, H * 0.72, W * 0.26, H * 0.62, '#e8b830'); spire(W * 0.22, H * 0.76, W * 0.16, H * 0.42, '#d9a441'); spire(W * 0.78, H * 0.76, W * 0.16, H * 0.42, '#d9a441');
  g.fillStyle = '#c8502a'; g.fillRect(W * 0.1, H * 0.72, W * 0.8, H * 0.1); g.fillStyle = '#f4e2b0'; g.fillRect(W * 0.1, H * 0.82, W * 0.8, H * 0.18);
  g.fillStyle = '#7a1c2a'; for (let i = 0; i < 9; i++) g.fillRect(W * (0.13 + i * 0.09), H * 0.85, W * 0.04, H * 0.15);
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); }, 512);
// marco dorado del escenario
block(scene, 0xd9a441, SX - 3.0, SX - 2.7, 0, 4.4, -1.1, -1.4); block(scene, 0xd9a441, SX + 2.8, SX + 3.1, 0, 4.4, -1.1, -1.4);
block(scene, 0xd9a441, SX - 3.0, SX + 3.1, 4.1, 4.4, -1.1, -1.4);
const curtTex = canvasTex(256, 512, (g, W, H) => { for (let i = 0; i < 8; i++) { const gr = g.createLinearGradient(i * W / 8, 0, (i + 1) * W / 8, 0); gr.addColorStop(0, '#7a1424'); gr.addColorStop(0.5, '#d0303e'); gr.addColorStop(1, '#7a1424'); g.fillStyle = gr; g.fillRect(i * W / 8, 0, W / 8 + 1, H); }
  g.fillStyle = '#e8b830'; g.fillRect(0, H - 26, W, 26); g.fillStyle = '#1e1428'; g.fillRect(0, H - 30, W, 4); });
const curtL = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 4.1), new THREE.MeshBasicMaterial({ map: curtTex })), curtR = curtL.clone();
curtL.geometry.translate(-1.5, 0, 0); scene.add(curtL, curtR); curtR.geometry = curtL.geometry.clone(); curtR.geometry.translate(3.0, 0, 0);
curtL.position.set(SX + 0.05, 2.05, -0.15); curtR.position.set(SX + 0.05, 2.05, -0.15);
const valance = picture(scene, 6.0, 0.7, SX + 0.05, 3.8, -0.1, (g, W, H) => { g.fillStyle = '#a82030'; g.fillRect(0, 0, W, H * 0.75); for (let i = 0; i < 12; i++) { g.beginPath(); g.arc((i + 0.5) * W / 12, H * 0.72, W / 24, 0, PI); g.fill(); }
  g.fillStyle = '#e8b830'; for (let i = 0; i < 40; i++) g.fillRect(i * W / 40, H * 0.86, W / 80, H * 0.14); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H * 0.72); }, 512);
// cartel luminoso arriba
const marquee = picture(scene, 3.0, 0.8, SX + 0.05, 4.75, -1.3, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a1c3a'; g.fillRect(12, 12, W - 24, H - 24);
  g.fillStyle = '#ffd23a'; g.font = '800 104px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EL REY Y YO', W / 2, H / 2 + 6); }, 640);
const bulbs = [];
for (let i = 0; i < 22; i++) { const top = i < 11, j = i % 11; const b = new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), basic(0xfff1a8)); b.position.set(SX + 0.05 - 1.4 + j * 0.28, 4.75 + (top ? 0.36 : -0.36), -1.28); scene.add(b); bulbs.push(b); }
// candilejas
const footGlows = [];
for (let i = 0; i < 9; i++) { const x = SX - 2.2 + i * 0.55; block(scene, 0x2b2f3a, x - 0.1, x + 0.1, 0, 0.1, 0.95, 0.8, 0.008); const gl = glowMesh(0xffd890, 0.7, 0.5); gl.position.set(x, 0.18, 0.9); scene.add(gl); footGlows.push(gl); }
{ const pl = new THREE.PointLight(0xffd8a0, 8, 7, 1.2); pl.position.set(SX, 1.2, 2.2); scene.add(pl); }
const spotCone = new THREE.Mesh(new THREE.ConeGeometry(1.0, 4.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1c0, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
spotCone.position.set(SX + 0.4, 2.2, -0.65); scene.add(spotCone);
// cintas de seda que bajan desde arriba del escenario
const stRibbons = [0, 1, 2, 3, 4, 5].map(i => ribbon(...SILKS[i], 0.36));
// butacas del público (abajo, de espaldas)
for (let i = 0; i < 6; i++) { const x = SX - 1.6 + i * 0.64; block(scene, 0x8a1c2a, x - 0.26, x + 0.26, 0, 0.55, 2.0, 1.75, 0.012); block(scene, 0x8a1c2a, x - 0.26, x + 0.26, 0.4, 0.95, 1.78, 1.7, 0.012); }

// =====================================================================================
// CASA DE CAMPO (x = 120): terrazas de té, niebla, casa de entramado blanca con galería, chimenea
// =====================================================================================
surface(scene, tex.grass({ base: '#5f9a4a', blade: '#4a7e3a', light: '#7fba5a', seed: 3 }, 14, 10), 44, 30, CX, 0.001, 0, true);
const cottSky = new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a3a78'); gr.addColorStop(0.55, '#c8708a'); gr.addColorStop(1, '#ffc890'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) });
k.plane(scene, cottSky, 70, 20, CX, 8, -16);
// cerros con terrazas de té (dibujo) en capas
function teaHill(x, y, z, w, h, col, row, seed) {
  return picture(scene, w, h, x, y, z, (g, W, H) => { const r = rng(seed);
    g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 20; i++) g.lineTo(i * W / 20, H * (0.18 + 0.14 * Math.sin(i * 0.55 + seed) + 0.06 * Math.sin(i * 1.7))); g.lineTo(W, H); g.fill();
    g.save(); g.clip(); g.strokeStyle = row; g.lineWidth = 12; g.lineCap = 'round';
    for (let j = 0; j < 14; j++) { g.beginPath(); for (let i = 0; i <= 40; i++) { const x = i * W / 40, y = H * (0.25 + j * 0.06) + 18 * Math.sin(i * 0.3 + j * 0.5 + seed); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.restore(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 20; i++) { const yy = H * (0.18 + 0.14 * Math.sin(i * 0.55 + seed) + 0.06 * Math.sin(i * 1.7)); i ? g.lineTo(i * W / 20, yy) : g.moveTo(0, yy); } g.stroke(); }, 512);
}
teaHill(CX - 2, 3.2, -14, 34, 6.5, '#4a6a8a', '#5a7a9a', 1);
teaHill(CX + 4, 2.6, -11.5, 28, 5.4, '#3f7a4a', '#5fa25a', 2);
teaHill(CX - 5, 2.0, -9, 24, 4.2, '#4f9a4a', '#7fc45a', 3);
// niebla en franjas que se mueven
const mistTex = canvasTex(256, 64, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(240,230,255,0)'); gr.addColorStop(0.5, 'rgba(240,230,255,0.75)'); gr.addColorStop(1, 'rgba(240,230,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const r = rng(5); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 18; i++) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(r() * W, H / 2, 12 + r() * 30, 10, 0, 0, 7); g.fill(); } });
mistTex.wrapS = THREE.RepeatWrapping;
const mists = [];
function mist(x, y, z, w, h, op, speed) { const t = mistTex.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(w / 8, 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false })); m.position.set(x, y, z); scene.add(m); mists.push({ m, t, speed, op }); return m; }
mist(CX, 2.2, -10.5, 40, 2.2, 0.8, 0.02); mist(CX, 1.4, -8, 40, 1.6, 0.7, -0.03); mist(CX, 3.4, -12.5, 40, 2.4, 0.7, 0.015);
// filas de té en 3D a los costados (terrazas escalonadas)
const teaM = flat(0x5fae4d), teaM2 = flat(0x4f9a44);
for (const side of [-1, 1]) for (let row = 0; row < 3; row++) {
  const z = -3.0 - row * 1.0, yb = row * 0.22, x0 = side > 0 ? CX + 2.6 : CX - 6.6, x1 = side > 0 ? CX + 6.6 : CX - 2.4;
  block(scene, 0x8a6a4a, x0, x1, 0, yb + 0.02, z + 0.5, z - 0.5, 0.01);
  for (let x = x0 + 0.3; x < x1; x += 0.55) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), row % 2 ? teaM : teaM2), 0.016); b.scale.set(1.0, 0.65, 0.9); b.position.set(x, yb + 0.18, z); scene.add(b); }
}
// la casa
const HX = CX + 0.4, HZ = -3.0;
block(scene, 0xf4efe2, HX - 1.9, HX + 1.9, 0, 2.6, HZ, HZ - 2.0, 0.02);
picture(scene, 3.8, 2.6, HX, 1.3, HZ + 0.012, (g, W, H) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#2b2018'; g.lineWidth = 12;
  for (const y of [8, H * 0.48, H - 8]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * W / 8, 0); g.lineTo(i * W / 8, H); g.stroke(); }
  g.lineWidth = 8; for (let i = 0; i < 8; i++) if (i % 3 === 1) { g.beginPath(); g.moveTo(i * W / 8, H * 0.48); g.lineTo((i + 1) * W / 8, 8); g.stroke(); }
  for (const [x, y, w, h] of [[0.08, 0.56, 0.18, 0.3], [0.62, 0.56, 0.12, 0.3], [0.8, 0.56, 0.12, 0.3], [0.08, 0.1, 0.14, 0.28], [0.36, 0.1, 0.14, 0.28], [0.75, 0.1, 0.14, 0.28]]) {
    g.fillStyle = '#ffd36a'; g.fillRect(x * W, y * H, w * W, h * H); g.strokeStyle = '#2b2018'; g.lineWidth = 7; g.strokeRect(x * W, y * H, w * W, h * H); g.beginPath(); g.moveTo((x + w / 2) * W, y * H); g.lineTo((x + w / 2) * W, (y + h) * H); g.moveTo(x * W, (y + h / 2) * H); g.lineTo((x + w) * W, (y + h / 2) * H); g.stroke(); }
  g.fillStyle = '#7a3a22'; g.fillRect(W * 0.38, H * 0.55, W * 0.14, H * 0.45); g.strokeRect(W * 0.38, H * 0.55, W * 0.14, H * 0.45); }, 512);
const winGlow = []; for (const [dx, dy] of [[-1.35, 0.95], [0.6, 0.95], [1.3, 0.95], [-1.4, 2.05], [-0.4, 2.05], [1.2, 2.05]]) { const gl = glowMesh(0xffc070, 0.9, 0); gl.position.set(HX + dx, dy, HZ + 0.05); scene.add(gl); winGlow.push(gl); }
prism(0x8a3a2a, 2.6, 1.3, 4.3, HX, 2.58, HZ - 1.0);
block(scene, 0x8a6a5a, HX + 1.0, HX + 1.4, 2.6, 4.5, HZ - 0.6, HZ - 1.0, 0.016);
const smoke = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: 0xe8e2f0, transparent: true, depthWrite: false })); scene.add(m); return m; });
// galería: piso, columnas, baranda y alero
block(scene, 0xb08a6a, HX - 1.9, HX + 1.9, 0, 0.15, HZ + 1.1, HZ, 0.014);
for (const dx of [-1.8, -0.6, 0.6, 1.8]) block(scene, 0xf4efe2, HX + dx - 0.06, HX + dx + 0.06, 0.15, 2.25, HZ + 1.05, HZ + 0.93, 0.012);
block(scene, 0x5a3420, HX - 2.0, HX + 2.0, 2.25, 2.4, HZ + 1.25, HZ, 0.016);
for (const [a, b] of [[-1.8, -0.6], [0.6, 1.8]]) { block(scene, 0xf4efe2, HX + a, HX + b, 0.62, 0.68, HZ + 1.02, HZ + 0.96, 0.008); for (let x = a + 0.15; x < b; x += 0.18) block(scene, 0xf4efe2, HX + x - 0.015, HX + x + 0.015, 0.15, 0.62, HZ + 1.0, HZ + 0.98, 0.005); }
const porchLamp = glowMesh(0xffc070, 1.2, 0); porchLamp.position.set(HX - 0.1, 2.05, HZ + 1.2); scene.add(porchLamp);
{ const lp = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.12), basic(0xffe0a0)), 0.012); lp.position.set(HX - 0.1, 2.1, HZ + 1.15); scene.add(lp); }
const porchLight = new THREE.PointLight(0xffc880, 0, 6, 1.2); porchLight.position.set(HX - 0.1, 2.0, HZ + 2.4); scene.add(porchLight);
// mesa del almuerzo en el jardín
const TBX = CX + 0.62, TBZ = -0.45;
block(scene, 0x7a4b2a, TBX - 0.04, TBX + 0.04, 0, 0.7, TBZ + 0.04, TBZ - 0.04, 0.01);
{ const top = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24), flat(0xf4f1e8)), 0.012); top.position.set(TBX, 0.72, TBZ); scene.add(top);
  const cloth = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.5, 0.18, 24, 1, true), flat(0xd04a5a, { side: THREE.DoubleSide })), 0.008); cloth.position.set(TBX, 0.64, TBZ); scene.add(cloth);
  const pot = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), flat(0x3f6ea8)), 0.01); pot.scale.y = 0.85; pot.position.set(TBX + 0.12, 0.82, TBZ - 0.08); scene.add(pot);
  const sp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.12, 6), flat(0x3f6ea8)), 0.006); sp.position.set(TBX + 0.22, 0.85, TBZ - 0.08); sp.rotation.z = -0.9; scene.add(sp);
  for (const [dx, dz] of [[-0.2, 0.1], [0.05, 0.2]]) { const pl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.015, 16), flat(0xffffff)), 0.006); pl.position.set(TBX + dx, 0.755, TBZ + dz); scene.add(pl); } }
// teléfono de disco en la mesa (para la noche)
const phone = new THREE.Group(); phone.position.set(TBX - 0.12, 0.75, TBZ - 0.1); scene.add(phone);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), flat(0x1e1428)), 0.008); b.scale.set(1.2, 0.6, 1); b.position.y = 0.04; phone.add(b); const d = new THREE.Mesh(new THREE.CircleGeometry(0.05, 14), basic(0xf4f1e8)); d.position.set(0, 0.07, 0.09); d.rotation.x = -0.6; phone.add(d); }
const receiver = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.16, 4, 8), flat(0x1e1428)), 0.006); scene.add(receiver);
const cord = stick(0x1e1428, 0.006);
// cartel de sendero y borde de selva a la izquierda
{ block(scene, 0x6a4a2a, CX - 2.65, CX - 2.6, 0, 1.2, -0.2, -0.25, 0.008); const s = k.sign('SENDERO', 0.7, 0.2, { bg: '#e9dcc0', fg: '#3a2418' }); s.position.set(CX - 2.4, 1.15, -0.2); s.rotation.z = -0.08; scene.add(s); }
function jungleTree(x, z, h = 3.2, s = 1, leaf = 0x2f7a3a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const tm = flat(0x5a4030), lm = flat(leaf), lm2 = flat(new THREE.Color(leaf).multiplyScalar(0.8).getHex());
  const tr = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s, 0.16 * s, h, 10), tm), 0.016); tr.position.y = h / 2; g.add(tr);
  for (const [dx, dy, r, m] of [[0, 0, 0.9, lm], [-0.6, -0.25, 0.6, lm2], [0.65, -0.2, 0.65, lm2], [0.2, 0.45, 0.6, lm], [-0.3, 0.35, 0.5, lm2]]) { const cn = outlined(new THREE.Mesh(new THREE.SphereGeometry(r * s, 16, 12), m), 0.022); cn.scale.y = 0.75; cn.position.set(dx * s, h + dy * s, 0); g.add(cn); }
  for (let i = 0; i < 3; i++) { const v = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.2 + i * 0.3, 5), flat(0x4f7a3a)), 0.006); v.position.set((-0.5 + i * 0.45) * s, h - 0.6 - i * 0.15, 0.25); g.add(v); }
  sways.push(g); return g;
}
function fern(x, z, s = 1, col = 0x3f9a4a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const m = flat(col, { side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const a = i * 2 * PI / 7 + 0.3, f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.4 * s, 10, 6), m), 0.01); f.scale.set(1, 0.08, 0.3); f.geometry.translate(0.4 * s, 0, 0);
    f.rotation.order = 'YZX'; f.rotation.y = a; f.rotation.z = 0.6; f.position.y = 0.05; g.add(f); }
  sways.push(g); return g;
}
jungleTree(CX - 3.6, -1.6, 3.0, 1, 0x2f6a3a); jungleTree(CX - 4.8, -0.6, 3.4, 1.1, 0x2a5e36); fern(CX - 3.0, -0.2, 1.1); fern(CX + 2.6, 0.6, 1.0, 0x4fa04a);
k.birds([[CX, 6.2, 1], [CX, 6.9, 7]], -8);
const coCl = [k.cloud(CX - 3, 7.6, -13, 1.2), k.cloud(CX + 4, 8.4, -13, 0.9)];
for (const cl of coCl) cl.children[0].material.color.set(0xffd2d8);
const gardener = k.walker({ toon: { shirt: 0x8a6a4a, hair: 0x1e1a1a, detail: ['apron'], trim: 0xe9dcc0 }, cx: CX + 4.2, z: -2.2, speed: 0.35, off: 1, dir: 1, span: 3.2 });

// =====================================================================================
// SELVA (x = 160): sendero que se pierde entre árboles altos y niebla; luciérnagas; búsqueda nocturna
// =====================================================================================
surface(scene, tex.grass({ base: '#3e6a3a', blade: '#2e5430', light: '#5a8a4a', seed: 21 }, 14, 10), 44, 30, JX, 0.001, 0, true);
const jSkyMat = new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a2a5e'); gr.addColorStop(0.55, '#9a5a82'); gr.addColorStop(1, '#f0a070'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) });
k.plane(scene, jSkyMat, 70, 22, JX, 8, -18);
const jHills = [];
for (const [dx, r, col, z] of [[-6, 7, 0x3a4a6a, -15], [4, 8.5, 0x34445f, -15.5], [-1, 6, 0x2f4a4a, -13], [8, 5.5, 0x2a4440, -13]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: col })); h.scale.y = 0.55; h.position.set(JX + dx, 0, z); scene.add(h); jHills.push(h); }
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), basic(0xffd08a)); sunDisc.position.set(JX + 2.2, 2.6, -16); scene.add(sunDisc);
const sunGlow = glowMesh(0xffa070, 6, 0.55); sunGlow.position.set(JX + 2.2, 2.6, -15.9); scene.add(sunGlow);
// el sendero (tierra) que se va al fondo
{ const pt = canvasTex(256, 512, (g, W, H) => { g.fillStyle = '#9a7048'; g.beginPath(); g.moveTo(W * 0.15, H); g.bezierCurveTo(W * 0.3, H * 0.6, W * 0.62, H * 0.45, W * 0.47, 0); g.lineTo(W * 0.53, 0); g.bezierCurveTo(W * 0.72, H * 0.45, W * 0.55, H * 0.62, W * 0.85, H); g.fill();
    const r = rng(8); g.fillStyle = '#7a5434'; for (let i = 0; i < 90; i++) { const y = r() * H; g.beginPath(); g.arc(W * (0.35 + 0.3 * r()) + (y / H - 0.5) * 40, y, 3 + r() * 6, 0, 7); g.fill(); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 12), new THREE.MeshLambertMaterial({ map: pt, transparent: true })); m.rotation.x = -PI / 2; m.position.set(JX + 0.1, 0.004, -3.8); m.receiveShadow = true; scene.add(m); }
const jTrees = [[-2.2, -1.2, 3.6, 1.1], [2.3, -1.6, 3.8, 1.15], [-3.8, -3.6, 4.2, 1.2], [3.6, -4.2, 4.0, 1.1], [-1.6, -6.0, 3.6, 1.0], [1.7, -7.2, 3.4, 1.0], [-4.6, -0.2, 3.2, 1.0], [4.8, 0.2, 3.4, 1.0], [-0.9, -9.0, 3.4, 1.0], [2.6, -10, 3.6, 1.0]];
jTrees.forEach(([x, z, h, s], i) => jungleTree(JX + x, z, h, s, [0x2f6a3a, 0x2a5e36, 0x356f3e][i % 3]));
for (const [x, z, s] of [[-2.4, 1.1, 1.0], [1.4, 0.9, 1.1], [-2.6, -2.2, 1.2], [2.8, -2.6, 1.1], [-0.9, -3.8, 0.9], [1.2, -4.8, 0.9], [-3.0, 1.4, 1.2], [3.0, 1.6, 1.2]]) fern(JX + x, z, s, [0x3f9a4a, 0x4fa04a, 0x2f8a40][Math.floor(x * 10) % 3 < 0 ? 0 : Math.floor(Math.abs(x * 10)) % 3]);
// hojas gigantes en primer plano (enmarcan)
const bigLeaves = [];
for (const [x, y, z, rz, s] of [[-1.95, 0.4, 1.6, 0.7, 1.0], [1.9, 0.3, 1.7, -0.6, 1.1], [-2.2, 1.4, 1.3, 0.3, 0.8]]) {
  const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 8), flat(0x2f7a3a, { side: THREE.DoubleSide })), 0.012); lf.scale.set(0.45 * s, 1.1 * s, 0.05); lf.position.set(JX + x, y, z); lf.rotation.z = rz; scene.add(lf); bigLeaves.push(lf);
  const vein = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 1.0 * s), basic(0x5fae5a)); vein.position.set(JX + x, y, z + 0.03); vein.rotation.z = rz; scene.add(vein); bigLeaves.push(vein);
}
mist(JX, 0.9, -4.2, 30, 2.2, 0.85, 0.03); mist(JX, 1.6, -6.5, 30, 2.8, 0.9, -0.02); mist(JX, 1.2, -9.5, 34, 3.2, 0.9, 0.025); mist(JX, 0.5, -2.4, 30, 1.1, 0.55, -0.035);
const jFogWall = new THREE.Mesh(new THREE.PlaneGeometry(4, 3.4), new THREE.MeshBasicMaterial({ map: canvasTex(64, 128, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(235,225,250,0)'); gr.addColorStop(0.35, 'rgba(235,225,250,0.85)'); gr.addColorStop(1, 'rgba(235,225,250,0.95)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false }));
jFogWall.position.set(JX + 0.25, 1.5, -5.0); scene.add(jFogWall);
// luciérnagas
const FF = 60, fireflies = pointsCloud(FF, 0xd8ff8a, 0.09, 0.95);
const ffSeed = Array.from({ length: FF }, (_, i) => { const r = rng(300 + i); return [r(), r(), r(), r()]; });
// helicóptero con reflector
const heli = new THREE.Group(); scene.add(heli);
{ const hm = flat(0x5a6a4a);
  const body = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), hm), 0.02); body.scale.set(1.35, 0.85, 0.85); heli.add(body);
  const glass = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 12), new THREE.MeshBasicMaterial({ color: 0xbfe6ff })), 0.012); glass.position.set(0.38, 0.05, 0); glass.scale.set(0.9, 0.9, 1.05); heli.add(glass);
  const boom = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.5, 10), hm), 0.014); boom.rotation.z = PI / 2; boom.position.set(-1.25, 0.12, 0); heli.add(boom);
  const fin = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.4, 0.04), hm), 0.01); fin.position.set(-1.95, 0.28, 0); heli.add(fin);
  for (const z of [-0.32, 0.32]) { const sk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 6), flat(0x2b2f3a)), 0.006); sk.rotation.z = PI / 2; sk.position.set(0.05, -0.6, z); heli.add(sk);
    for (const x of [-0.25, 0.35]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 5), basic(0x2b2f3a)); st.position.set(x, -0.48, z * 0.8); heli.add(st); } }
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.12, 5), basic(0xffffff)); star.position.set(-0.3, 0.05, 0.44); heli.add(star);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 6), basic(0x2b2f3a)); mast.position.y = 0.5; heli.add(mast); }
const rotor = new THREE.Group(); rotor.position.y = 0.6; heli.add(rotor);
for (let i = 0; i < 2; i++) { const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.02, 0.12), flat(0x2b2f3a)), 0.006); b.rotation.y = i * PI / 2; rotor.add(b); }
const rotorBlur = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false })); rotorBlur.rotation.x = -PI / 2; rotor.add(rotorBlur);
const tailRotor = new THREE.Group(); tailRotor.position.set(-2.0, 0.3, 0.06); heli.add(tailRotor);
{ const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.45, 0.02), flat(0x2b2f3a)), 0.004); tailRotor.add(b); }
const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
const heliBeam = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.5, 28, 1, true), beamMat); heliBeam.geometry.translate(0, -2.25, 0); scene.add(heliBeam);
const heliSpot = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xfff1b0, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); heliSpot.rotation.x = -PI / 2; scene.add(heliSpot);
const heliLight = new THREE.SpotLight(0xfff1c0, 0, 12, 0.35, 0.6, 1); scene.add(heliLight, heliLight.target);
// rescatistas: soldados, policías y rastreadores con linternas
const searchers = [
  { o: { shirt: 0x4a5a32, hair: 0x2b2118, hat: { type: 'kepi', color: 0x3a4a28 }, detail: ['belt', 'buttons'] }, x: -0.9, z: -0.3, k: 0 },
  { o: { shirt: 0x2f4a7a, hair: 0x1e1a1a, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['badge', 'belt'] }, x: 0.0, z: 0.25, k: 1.3 },
  { o: { shirt: 0x4a5a32, hair: 0x5a3e2a, hat: { type: 'kepi', color: 0x3a4a28 }, detail: ['belt', 'buttons'] }, x: 0.9, z: -0.15, k: 2.1 },
].map(s => { const t = makeToon(s.o); scene.add(t.root); const fl = new THREE.Group(); scene.add(fl);
  const tube = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.2, 10), flat(0x3a3a3a)), 0.008); tube.rotation.x = PI / 2; fl.add(tube);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), basic(0xfff6c8)); lens.position.z = 0.101; fl.add(lens);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.4, 20, 1, true), beamMat); beam.geometry.translate(0, -1.2, 0); beam.rotation.x = -PI / 2; beam.position.z = 0.1; fl.add(beam);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xfff1b0, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -PI / 2; scene.add(pool);
  return { ...s, t, fl, pool }; });
const trackers = [{ shirt: 0x8a5a3a, hair: 0x1e1a1a, detail: ['belt'] }, { shirt: 0x6a8a4a, hair: 0x1e1a1a, detail: ['apron'], trim: 0xd9b46a }].map(o => { const t = makeToon(o); scene.add(t.root); return t; });
const searchLight = new THREE.PointLight(0xfff1c0, 0, 7, 1.2); scene.add(searchLight);
const lens2 = new THREE.Group(); scene.add(lens2);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 26), flat(0xd9a441)), 0.008); lens2.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.3 })); lens2.add(gl);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.16, 8), flat(0x5a3420)), 0.008); hd.position.set(0.11, -0.13, 0); hd.rotation.z = 0.7; lens2.add(hd); }
// perros rastreadores con correa
function makeDog(col = 0xb07a42) {
  const g = new THREE.Group(); scene.add(g); const fur = flat(col), dk = flat(0x4a2e1a);
  const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 6, 12), fur), 0.014); body.rotation.z = PI / 2; body.position.y = 0.3; g.add(body);
  const legs = [];
  for (const [x, z] of [[0.17, 0.07], [0.17, -0.07], [-0.17, 0.07], [-0.17, -0.07]]) { const lg = new THREE.Group(); lg.position.set(x, 0.28, z); g.add(lg); const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.26, 8), fur), 0.008); l.position.y = -0.13; lg.add(l);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), dk); p.scale.set(1.3, 0.6, 1); p.position.set(0.015, -0.27, 0); lg.add(p); legs.push(lg); }
  const head = new THREE.Group(); head.position.set(0.3, 0.42, 0); g.add(head);
  head.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), fur), 0.014));
  const snout = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0xe0c090)), 0.01); snout.scale.set(1.4, 0.8, 0.9); snout.position.set(0.1, -0.035, 0); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), INK); nose.position.set(0.18, -0.02, 0); head.add(nose);
  for (const s of [-1, 1]) { const ear = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), dk), 0.008); ear.scale.set(0.45, 1.5, 0.8); ear.position.set(-0.02, -0.06, s * 0.095); head.add(ear);
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), basic(0xffffff)); ew.position.set(0.07, 0.04, s * 0.055); head.add(ew); const e = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), INK); e.position.set(0.09, 0.04, s * 0.06); head.add(e); }
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.015, 6, 16), basic(0xc8202f)); collar.rotation.y = PI / 2; collar.position.set(0.24, 0.38, 0); g.add(collar);
  const tail = new THREE.Group(); tail.position.set(-0.28, 0.36, 0); g.add(tail); const tl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.028, 0.24, 6), fur), 0.006); tl.position.y = 0.12; tail.add(tl);
  g.userData = { head, tail, legs, collar }; return g;
}
const dogs = [makeDog(0xb07a42), makeDog(0x6a4a2a)];
const leashes = [stick(0xc8202f, 0.008), stick(0xc8202f, 0.008)];

// =====================================================================================
// MAPA (x = 200): oficina de policía, mapa de Tailandia y Malasia, cartel de desaparecido, teorías
// =====================================================================================
surface(scene, tex.planks({ base: '#5a4a3a', line: '#3a2a1e', n: 7 }, 10, 7), 44, 30, MX, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#5a6a8a', line: '#3a4466', n: 5, seed: 3 }, 16, 5), 40, 12, MX, 6, -1.8);
const MAPW = 1.2, MAPH = 1.76, MAPX = MX + 0.3, MAPY = 2.3;
block(scene, 0x7a4b2a, MAPX - MAPW / 2 - 0.08, MAPX + MAPW / 2 + 0.08, MAPY - MAPH / 2 - 0.08, MAPY + MAPH / 2 + 0.08, -1.75, -1.79, 0.012);
const mapCv = document.createElement('canvas'); mapCv.width = 680; mapCv.height = 1000; const mapTex = new THREE.CanvasTexture(mapCv); mapTex.colorSpace = THREE.SRGBColorSpace; mapTex.anisotropy = 8;
// puntos del mapa en coordenadas del canvas
const BKK = [430, 300], PEN = [300, 740], CAM = [372, 800];
function landPath(g) { g.beginPath();
  const pts = [[250, 40], [420, 30], [560, 80], [600, 220], [520, 280], [470, 330], [480, 360], [420, 380], [380, 330], [340, 380], [330, 470], [300, 560], [280, 650], [300, 700], [330, 760], [380, 820], [430, 900], [470, 980], [380, 985], [330, 930], [270, 860], [250, 770], [230, 690], [250, 600], [270, 520], [290, 440], [300, 360], [250, 300], [200, 220], [190, 120]];
  pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }
let mapK = -1;
function drawMap(kk) {
  if (Math.abs(kk - mapK) < 0.004) return; mapK = kk; const g = mapCv.getContext('2d'), W = 680, H = 1000;
  g.fillStyle = '#7fb8d8'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(0, i * H / 8); g.lineTo(W, i * H / 8); g.stroke(); g.beginPath(); g.moveTo(i * W / 6, 0); g.lineTo(i * W / 6, H); g.stroke(); }
  landPath(g); g.fillStyle = '#e8d8a0'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#1e1428'; g.stroke();
  // frontera Tailandia / Malasia
  g.setLineDash([14, 10]); g.strokeStyle = '#8a5a3a'; g.lineWidth = 6; g.beginPath(); g.moveTo(265, 660); g.lineTo(320, 690); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#5a7a4a'; for (const [x, y, r] of [[360, 790, 46], [340, 840, 34], [400, 760, 30]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.font = '800 44px Montserrat'; g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.fillText('TAILANDIA', 400, 170); g.fillText('MALASIA', 420, 950);
  for (const [p, name, dy] of [[BKK, 'Bangkok', -26], [PEN, 'Penang', 52]]) { g.fillStyle = '#1e1428'; g.beginPath(); g.arc(p[0], p[1], 13, 0, 7); g.fill(); g.font = '600 34px Montserrat'; g.fillText(name, p[0] + (name === 'Penang' ? -70 : 0), p[1] + dy); }
  // ruta punteada que se dibuja
  const route = [BKK, [380, 450], [320, 620], PEN, CAM]; const segs = route.length - 1, total = kk * segs;
  g.strokeStyle = '#c8202f'; g.lineWidth = 7; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(...route[0]);
  for (let i = 0; i < segs; i++) { const u = Math.min(1, Math.max(0, total - i)); if (u <= 0) break; g.lineTo(lerp(route[i][0], route[i + 1][0], u), lerp(route[i][1], route[i + 1][1], u)); }
  g.stroke(); g.setLineDash([]);
  mapTex.needsUpdate = true;
}
drawMap(0);
const mapMesh = new THREE.Mesh(new THREE.PlaneGeometry(MAPW, MAPH), new THREE.MeshBasicMaterial({ map: mapTex })); mapMesh.position.set(MAPX, MAPY, -1.74); scene.add(mapMesh);
const mapPt = (p, z = -1.72) => V(MAPX - MAPW / 2 + MAPW * p[0] / 680, MAPY + MAPH / 2 - MAPH * p[1] / 1000, z);
// círculo rojo que marca la zona
const circle = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.19, 40, 1, 0, 2 * PI), basic(0xd63c3c)); circle.position.copy(mapPt(CAM, -1.71)); scene.add(circle);
const pin = new THREE.Group(); scene.add(pin);
{ const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), flat(0xd63c3c)), 0.01); hd.position.z = 0.1; pin.add(hd); const nd = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 6), basic(0x9aa0a8)); nd.rotation.x = PI / 2; nd.position.z = 0.05; pin.add(nd); }
// cartel de desaparecido
const poster = picture(scene, 0.62, 0.83, MX - 0.8, 2.72, -1.76, (g, W, H) => { g.fillStyle = '#f1e3bf'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428'; g.font = '800 46px Montserrat'; g.textAlign = 'center'; g.fillText('DESAPARECIDO', W / 2, 58);
  g.fillStyle = '#cfd8e8'; g.fillRect(W * 0.18, 84, W * 0.64, H * 0.48); g.fillStyle = '#f6d2ae'; g.beginPath(); g.arc(W / 2, 84 + H * 0.24, W * 0.2, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1e1428'; g.stroke();
  g.fillStyle = '#8f8a86'; g.beginPath(); g.arc(W / 2, 84 + H * 0.2, W * 0.205, PI * 1.05, PI * 1.95); g.fill();
  g.fillStyle = '#1e1428'; for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * W * 0.07, 84 + H * 0.25, 7, 0, 7); g.fill(); } g.fillRect(W / 2 - 18, 84 + H * 0.33, 36, 6);
  g.font = '800 40px Montserrat'; g.fillText('JIM THOMPSON', W / 2, H * 0.72); g.font = '600 30px Montserrat'; g.fillText('61 años · 26-3-1967', W / 2, H * 0.8); g.fillText('Tierras Altas de Cameron', W / 2, H * 0.87);
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); }, 384);
const posterPin = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), basic(0xd63c3c)); posterPin.position.set(MX - 0.8, 3.1, -1.72); scene.add(posterPin);
// tarjetas de teorías
function card(paint) { const g = new THREE.Group(); g.userData.s0 = 0.85; scene.add(g); const p = paper(0.62, 0.62, (gg, W, H) => { gg.fillStyle = '#1e1428'; gg.fillRect(0, 0, W, H); gg.fillStyle = '#fff6dc'; gg.beginPath(); gg.roundRect(10, 10, W - 20, H - 20, 30); gg.fill(); paint(gg, W, H); }, 384); g.add(p); return g; }
const cardsAll = [];
const cardLost = card((g, W, H) => { const cx = W / 2, cy = H * 0.44; g.fillStyle = '#d9a441'; g.beginPath(); g.arc(cx, cy, W * 0.3, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#1e1428'; g.stroke();
  g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(cx, cy, W * 0.24, 0, 7); g.fill(); g.fillStyle = '#d63c3c'; g.beginPath(); g.moveTo(cx, cy - W * 0.2); g.lineTo(cx + 18, cy); g.lineTo(cx - 18, cy); g.fill(); g.fillStyle = '#3f6ea8'; g.beginPath(); g.moveTo(cx, cy + W * 0.2); g.lineTo(cx + 18, cy); g.lineTo(cx - 18, cy); g.fill();
  g.fillStyle = '#1e1428'; g.font = '800 54px Montserrat'; g.textAlign = 'center'; g.fillText('¿PERDIDO?', cx, H * 0.9); });
const cardAnimal = card((g, W, H) => { const cx = W / 2, cy = H * 0.44; g.fillStyle = '#f2a81d'; g.beginPath(); g.arc(cx, cy, W * 0.28, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#1e1428'; g.stroke();
  for (const s of [-1, 1]) { g.fillStyle = '#f2a81d'; g.beginPath(); g.arc(cx + s * W * 0.2, cy - W * 0.22, W * 0.08, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#1e1428'; for (const [x, y, w, a] of [[0.38, 0.28, 10, 0.3], [0.62, 0.28, 10, -0.3], [0.3, 0.45, 8, 0.1], [0.7, 0.45, 8, -0.1]]) { g.save(); g.translate(x * W, y * H); g.rotate(a); g.fillRect(-26, -w / 2, 52, w); g.restore(); }
  g.fillStyle = '#fff6dc'; g.beginPath(); g.ellipse(cx, cy + 34, 60, 40, 0, 0, 7); g.fill(); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(cx - 40, cy - 14, 12, 0, 7); g.arc(cx + 40, cy - 14, 12, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx - 16, cy + 18); g.lineTo(cx + 16, cy + 18); g.lineTo(cx, cy + 34); g.fill();
  g.font = '800 54px Montserrat'; g.textAlign = 'center'; g.fillText('¿ANIMAL?', cx, H * 0.9); });
const cardKidnap = card((g, W, H) => { const cx = W / 2, cy = H * 0.46; g.fillStyle = '#2b2f3a'; g.beginPath(); g.roundRect(cx - 120, cy - 20, 240, 70, 20); g.fill(); g.beginPath(); g.roundRect(cx - 70, cy - 70, 140, 60, 18); g.fill();
  g.fillStyle = '#8fd0ff'; g.fillRect(cx - 56, cy - 60, 50, 40); g.fillRect(cx + 6, cy - 60, 50, 40); g.fillStyle = '#1e1428'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 70, cy + 52, 28, 0, 7); g.fill(); g.fillStyle = '#9aa0a8'; g.beginPath(); g.arc(cx + s * 70, cy + 52, 12, 0, 7); g.fill(); g.fillStyle = '#1e1428'; }
  g.fillStyle = '#ffd23a'; g.font = '800 70px Montserrat'; g.textAlign = 'center'; g.fillText('?', cx, cy - 86); g.fillStyle = '#1e1428'; g.font = '800 46px Montserrat'; g.fillText('¿SECUESTRO?', cx, H * 0.9); });
// escritorio con lámpara y teléfono
block(scene, 0x6a3a1e, MX - 2.3, MX - 1.2, 0, 0.76, -0.4, -1.2); block(scene, 0x8a5a33, MX - 2.35, MX - 1.15, 0.76, 0.82, -0.35, -1.25);
const deskLamp = glowMesh(0xffd8a0, 1.3, 0.55); deskLamp.position.set(MX - 1.6, 1.25, -0.7); scene.add(deskLamp);
{ const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.14, 16, 1, true), flat(0x2f7a4a, { side: THREE.DoubleSide })), 0.01); l.position.set(MX - 1.6, 1.2, -0.8); scene.add(l); block(scene, 0xd9a441, MX - 1.61, MX - 1.59, 0.82, 1.15, -0.79, -0.81, 0.004); }
const mapFan = new THREE.Group(); mapFan.position.set(MX + 0.3, 3.95, -0.1); scene.add(mapFan);
{ block(mapFan, 0x3a2a1e, -0.015, 0.015, 0, 0.5, 0.015, -0.015, 0.004); const hub = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.1, 14), flat(0xd9a441)), 0.008); mapFan.add(hub);
  for (let i = 0; i < 4; i++) { const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.015, 0.12), flat(0x7a4b2a)), 0.006); b.geometry.translate(0.36, 0, 0); b.rotation.y = i * PI / 2; mapFan.add(b); } }
{ const pl = new THREE.PointLight(0xffe0b0, 5, 6, 1.2); pl.position.set(MX, 2.2, 1.2); scene.add(pl); }
k.walker({ toon: { shirt: 0x2f4a7a, hair: 0x2b2118, hat: { type: 'kepi', color: 0x1b2440 }, detail: ['badge', 'belt'] }, cx: MX + 5.5, z: -1.2, speed: 0.4, off: 4, dir: -1, span: 2 });

// =====================================================================================
// POSES
// =====================================================================================
const head = { j: V(0, 0, 0), s: V(0, 0, 0), h: V(0, 0, 0), c: V(0, 0, 0), i: V(0, 0, 0), w: V(0, 0, 0), k: V(0, 0, 0), r: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0), hv = V(0, 0, 0);
const toCam = (x, y = 1.45) => V(x + 0.25, y, 9);
const J_BX = BX - 0.6, J_SX = SX - 0.8, J_CX = CX - 0.15;
const LEAVE = T.sale + 0.2;

function poseJim(t) {
  let p = null; suitcase.visible = false; teacup.visible = false;
  if (t < c[1]) {                                             // selva al atardecer: camina y se pierde en la niebla
    const walkEnd = T.selva + 0.1, away = T.nunca + 0.05;
    if (t < away) {                                           // camina hacia la cámara, se frena y saluda (siempre de frente)
      const w = path(t, 0.0, walkEnd, JX - 0.95, 0.85, JX - 0.15, 0.6, 0.42);
      p = { ...w, face: lerp(w.face, 0.3, prog(t, walkEnd - 0.5, walkEnd + 0.2)), look: toCam(w.x, 1.45), mood: 'happy' };
      if (t > 0.2) { p.handL = V(p.x - 0.32, 1.55 + 0.1 * Math.sin(t * 9), p.z + 0.2); p.wL = win(t, 0.2, 0.5, 0.3); p.squash = (p.squash || 0) + 0.02 * Math.sin(t * 5); }
      Object.assign(p, moodAt(t, [[0, 'happy'], [T.nunca - 0.1, 'neutral']]));
    } else { p = { ...path(t, away, c[1] + 0.1, JX - 0.15, 0.6, JX + 1.7, -0.3, 0.4), mood: 'neutral' }; p.look = toCam(p.x, 1.45); }
    jim.root.visible = p.z > -5.8;
  } else if (t < c[3]) { jim.root.visible = false; return; }
  else if (t < c[4]) {                                        // Bangkok
    const arrive = c[3] + 1.0;
    if (t < arrive) p = { ...go(t, c[3] - 0.2, arrive, BX + 0.9, J_BX, 0.42), mood: 'happy' };
    else { const lookLoom = t > T.tejedores - 0.2 && t < T.famosa - 0.1;
      p = { x: J_BX, z: 0.45, face: lookLoom ? -0.5 : 0.25, squash: settle(t, arrive, 0.12) * breathe(t), y: hop(t, T.famosa, 0.14) + hop(t, T.seda, 0.1),
        look: lookLoom ? V(LOOMX, 1.0, LOOMZ) : t < T.famosa + 0.3 ? toCam(J_BX) : t < T.seda ? V(J_BX, 2.3, 0.4) : toCam(J_BX),
        handL: lookLoom ? V(J_BX - 0.45, 1.2, 0.65) : talk(t, J_BX, 0.45, -1), wL: lookLoom ? 1 : 0.7,
        handR: t > T.famosa ? V(J_BX + 0.4, 1.35 + 0.05 * Math.sin(t * 6), 0.6) : V(J_BX + 0.3, 0.95, 0.55), wR: t > T.famosa ? 1 : 0.5,
        ...moodAt(t, [[0, 'happy'], [T.tejedores, 'neutral'], [T.famosa, 'happy']]) };
    }
  } else if (t < c[5]) {                                      // en la platea: aplaude
    const clap = t > T.visten - 0.1, cl = 0.06 * Math.abs(Math.sin(t * 11));
    p = { x: J_SX, z: 1.05, face: t < T.colores ? 0.3 : t < T.rey - 0.2 ? 0.55 : 0.3, squash: breathe(t), y: hop(t, T.rey, 0.1),
      look: toCam(J_SX),
      handL: clap ? V(J_SX + 0.15 - cl, 1.12, 1.4) : V(J_SX - 0.3, 1.0, 1.35), handR: clap ? V(J_SX + 0.25 + cl, 1.12, 1.4) : V(J_SX + 0.3, 0.95, 1.3), wL: clap ? 1 : 0.4, wR: clap ? 1 : 0.4,
      ...moodAt(t, [[0, 'neutral'], [T.colores, 'surprised'], [T.broadway + 0.3, 'happy']]) };
  } else if (t < c[8]) {                                      // casa de campo: llega con la valija, almuerza y sale a caminar
    if (t < c[7]) {
      const stop = T.casa + 0.4;
      if (t < stop) { p = { ...go(t, c[5], stop, CX - 2.9, J_CX - 0.6, 0.42), mood: 'happy' }; p.handR = V(p.x + 0.3, 0.6, 0.1); p.wR = 0.0; }
      else { const wk = win(t, T.pascua - 0.1, c[7] - 0.05, 0.2), jx = lerp(J_CX - 0.6, J_CX, prog(t, T.pascua - 0.1, c[7] - 0.1));   // en "lo más raro" camina hacia la mesa
        p = { x: jx, z: 0, face: lerp(0.45, 1.3, wk), walk: wk, phase: jx / 0.84, stride: 0.42, squash: settle(t, stop, 0.12) * breathe(t), look: t < T.tierras ? V(HX, 2.0, HZ) : toCam(jx),
        handL: t > T.tierras - 0.1 ? talk(t, jx, 0, -1) : V(jx, 1.4, 0.2), wL: t > T.tierras - 0.1 ? 0.7 : win(t, stop, T.tierras, 0.2), ...moodAt(t, [[0, 'happy'], [T.malasia, 'happy']]) }; }
      jim.pose(alive({ blink: blinkAt(t, 0), ...p }, t, 0)); jim.hand(1, hv); suitcase.visible = true; suitcase.position.copy(hv).add(tmp.set(0, -0.02, 0.02)); suitcase.rotation.y = p.face || 0;
      jim.root.visible = true; jim.head.getWorldPosition(head.j); return;
    }
    if (t < LEAVE) {
      p = { x: J_CX, z: 0.05, face: 0.35, squash: breathe(t), look: t < T.almorzar + 0.6 ? toCam(J_CX) : V(TBX + 0.55, 1.4, TBZ + 0.2),
        handR: V(J_CX + 0.28, 1.05, 0.35), wR: 1, handL: talk(t, J_CX, 0.05, -1, 2), wL: 0.6, ...moodAt(t, [[0, 'happy']]) };
      jim.pose(alive({ blink: blinkAt(t, 0), ...p }, t, 0)); jim.hand(1, hv); teacup.visible = t < T.sale - 0.2; teacup.position.copy(hv).add(tmp.set(0, 0.04, 0.02));
      jim.root.visible = true; jim.head.getWorldPosition(head.j); return;
    }
    p = { ...go(t, LEAVE, c[8] - 0.3, J_CX, CX - 3.9, 0.44), mood: 'happy' };
    p.look = toCam(p.x, 1.45);
    p.handR = t < LEAVE + 1.0 ? V(p.x + 0.05, 1.75 + 0.08 * Math.sin(t * 14), 0.25) : null; p.wR = t < LEAVE + 1.0 ? 1 : 0;
  } else { jim.root.visible = false; return; }
  jim.root.visible = t < c[1] ? p.z > -5.8 : t >= c[7] ? p.x > CX - 3.8 : true;
  jim.pose(alive({ blink: blinkAt(t, 0), ...p }, t, 0)); jim.head.getWorldPosition(head.j);
}

function poseSpy(t) {
  spy.root.visible = t >= c[2] && t < c[3]; dossier.visible = stamp.visible = false; if (!spy.root.visible) return;
  const x = OX - 0.4, shh = t > T.agente - 0.1 && t < T.estados + 0.2;
  spy.pose(alive({ x, z: 0.35, face: 0.3, squash: breathe(t), y: hop(t, c[2] + 0.05, 0.12),
    look: t < T.intel + 0.2 ? toCam(x) : t < T.estados ? V(OX + 0.35, 1.25, 0.6) : toCam(x),
    handL: shh ? V(x - 0.02, 1.24, 0.68) : talk(t, x, 0.35, -1), wL: shh ? 1 : 0.6,
    handR: t > T.intel - 0.2 ? V(OX + 0.08, 1.15, 0.62) : V(x + 0.32, 0.95, 0.5), wR: t > T.intel - 0.2 ? 1 : 0.5,
    blink: blinkAt(t, 0.4), ...moodAt(t, [[0, 'happy'], [T.guerra, 'neutral'], [T.agente - 0.1, 'sly']]) }, t, 1));
  spy.head.getWorldPosition(head.s);
  const dk = popIn(t, T.intel - 0.2, c[3] + 0.2); S(dossier, dk); dossier.position.set(OX + 0.32, 1.22 + 0.02 * Math.sin(t * 2), 0.62); dossier.rotation.set(-0.15, -0.25, 0.04 * Math.sin(t * 1.7));
  const st = t > T.estados - 0.15 ? 1 + 1.6 * (1 - prog(t, T.estados - 0.15, T.estados + 0.1)) : 0; S(stamp, st); stamp.position.set(OX + 0.36, 1.12, 0.66); stamp.rotation.set(-0.15, -0.25, -0.2);
}

function poseWeaver(t) {
  const on = t >= c[3] && t < c[4]; weaver.root.visible = on; if (!on) return;
  const sh = Math.sin(t * 4.2), x = LOOMX - 0.3, z = LOOMZ - 0.15, hey = t > T.tejedores - 0.1 && t < T.famosa;
  weaver.pose(alive({ x, z, face: hey ? PI / 2 - 0.9 : PI / 2 - 0.35, crouch: 1.0, y: -0.04 + hop(t, T.tejedores, 0.08), squash: breathe(t, 2),
    look: hey ? V(x + 0.3, 1.3, 9) : V(LOOMX + 0.2, 0.85, z + sh * 0.3),
    handL: V(LOOMX + 0.02, 0.88, z + 0.22 + 0.12 * sh), handR: V(LOOMX + 0.02, 0.88, z - 0.22 + 0.12 * sh), wL: 1, wR: 1, blink: blinkAt(t, 1.2),
    ...moodAt(t, [[0, 'neutral'], [T.tejedores, 'happy']]) }, t, 3));
  weaver.head.getWorldPosition(head.w);
  shuttle.position.set(0.34 * sh, 0.86, -0.05); beater.rotation.x = 0.25 * Math.max(0, Math.sin(t * 8.4));
  loomCloth.scale.set(1, 0.25 + 0.2 * prog(t, c[3], c[4]), 1);
}

function poseHosts(t) {
  const on = t >= c[5] && t < c[9]; helen.root.visible = connie.root.visible = on; receiver.visible = cord.visible = false; if (!on) return;
  const HZv = HZ + 0.55, porchY = 0.15;
  let ph, pc;
  if (t < c[7]) {                                             // en la galería, saludan
    const wave = t > T.casa - 0.3 && t < T.pascua, w = 0.1 * Math.sin(t * 13);
    ph = { x: HX - 0.25, z: HZv, y: porchY + hop(t, T.casa, 0.1), face: -0.3, look: head.j, handR: wave ? V(HX - 0.1 + w, 1.95, HZv + 0.25) : null, wR: wave ? 1 : 0, ...moodAt(t, [[0, 'neutral'], [T.casa - 0.3, 'happy']]) };
    pc = { x: HX + 0.75, z: HZv, y: porchY + hop(t, T.casa + 0.15, 0.1), face: -0.4, look: head.j, handL: wave ? V(HX + 0.55 - w, 1.95, HZv + 0.25) : null, wL: wave ? 1 : 0, ...moodAt(t, [[0, 'neutral'], [T.casa, 'happy']]) };
  } else if (t < c[8]) {                                      // almuerzo en el jardín
    const bye = t > LEAVE - 0.1 && t < LEAVE + 1.4, w = 0.1 * Math.sin(t * 13);
    ph = { x: TBX + 0.6, z: TBZ + 0.15, face: -0.55, squash: breathe(t, 1), look: t < LEAVE ? head.j : t < LEAVE + 1.4 ? head.j : toCam(TBX + 0.6),
      handL: bye ? V(TBX + 0.4 - w, 1.8, TBZ + 0.4) : talk(t, TBX + 0.6, TBZ + 0.15, -1, 1), wL: bye ? 1 : 0.5, ...moodAt(t, [[0, 'happy'], [T.sesenta, 'neutral']]) };
    pc = { x: TBX + 0.95, z: TBZ - 0.55, face: -0.5, squash: breathe(t, 2), look: head.j, handR: bye ? V(TBX + 1.15 + w, 1.85, TBZ - 0.3) : null, wR: bye ? 1 : 0, ...moodAt(t, [[0, 'happy']]) };
  } else {                                                    // de noche: no vuelve, llaman a la policía
    const call = t > T.policia - 0.35;
    ph = { x: TBX + 0.25, z: TBZ + 0.35, face: call ? 0.1 : -0.15, squash: breathe(t, 1), y: hop(t, T.cenar, 0.1),
      look: toCam(TBX + 0.25),
      handR: call ? V(TBX + 0.42, 1.42, TBZ + 0.5) : V(TBX + 0.0, 0.9, TBZ + 0.4), wR: 1, handL: t < T.policia ? V(TBX - 0.05, 1.38, TBZ + 0.5) : talk(t, TBX + 0.25, TBZ + 0.35, -1, 2), wL: 0.8,
      ...moodAt(t, [[0, 'neutral'], [T.cenar, 'worried'], [T.policia, 'surprised']]) };
    pc = { x: TBX + 1.2, z: TBZ - 0.5, face: -0.3, squash: breathe(t, 2), look: toCam(TBX + 1.2), handL: V(TBX + 1.04, 1.32, TBZ - 0.2), handR: V(TBX + 1.38, 1.32, TBZ - 0.2), wL: 1, wR: 1,
      ...moodAt(t, [[0, 'worried']]) };
  }
  helen.pose(alive({ blink: blinkAt(t, 0.7), ...ph }, t, 2)); connie.pose(alive({ blink: blinkAt(t, 1.5), ...pc }, t, 4));
  helen.head.getWorldPosition(head.h); connie.head.getWorldPosition(head.c);
  if (t >= c[8] && t > T.policia - 0.35) { helen.hand(1, hv); receiver.visible = cord.visible = true;  /* teléfono */ receiver.position.copy(hv).add(tmp.set(-0.02, 0.06, 0)); receiver.rotation.set(0, 0, 0.5); placeStick(cord, tmp2.copy(phone.position).add(tmp3.set(0, 0.06, 0)), receiver.position); }
}

function poseStage(t) {
  const on = t >= c[4] && t < c[5]; king.root.visible = anna.root.visible = on; if (!on) return;
  const open = prog(t, T.colores - 0.35, T.colores + 0.55), dance = t > T.colores;
  const sp = dance ? (t - T.colores) * 3.2 : 0;
  const kx = SX - 0.1 + 0.1 * Math.sin(t * 2.4) * (dance ? 1 : 0), ax = SX + 0.85 - 0.1 * Math.sin(t * 2.4) * (dance ? 1 : 0);
  king.pose(alive({ x: kx, z: -0.6, face: dance ? 0.4 * Math.sin(sp) + 0.3 : 0.3, y: dance ? hop(((t - T.colores) % 0.8) + T.colores, T.colores, 0.1) : 0, squash: breathe(t, 1),
    look: toCam(kx, 1.5), handL: V(kx - 0.4, 1.5 + 0.1 * Math.sin(t * 5), -0.1), handR: V(kx + 0.3, 1.2, 0.0), wL: 1, wR: dance ? 0.8 : 0.3, blink: blinkAt(t, 0.3),
    ...moodAt(t, [[0, 'neutral'], [T.broadway, 'happy']]) }, t, 5));
  anna.pose(alive({ x: ax, z: -0.7, face: dance ? -0.4 * Math.sin(sp) - 0.3 : -0.3, squash: breathe(t, 2), look: toCam(ax, 1.5),
    handL: V(ax - 0.3, 1.25, 0.0), handR: V(ax + 0.35, 1.55 + 0.1 * Math.sin(t * 5 + 1), -0.1), wL: dance ? 0.8 : 0.3, wR: 1, blink: blinkAt(t, 1.1),
    ...moodAt(t, [[0, 'neutral'], [T.broadway + 0.15, 'happy']]) }, t, 6));
  king.head.getWorldPosition(head.k);
  skirt.rotation.y = t * 2; skirt.scale.set(1 + 0.04 * Math.sin(t * 6), 1, 1 + 0.04 * Math.sin(t * 6));
  curtL.position.set(SX + 0.05 - 2.9 * open + 0.03 * Math.sin(t * 2), 2.05, -0.15); curtR.position.set(SX + 0.05 + 2.9 * open - 0.03 * Math.sin(t * 2.2), 2.05, -0.15);
  curtL.scale.x = 1 - 0.45 * open; curtR.scale.x = 1 - 0.45 * open;
}

function poseSearch(t) {
  const S = swFor(t), on = !!S; searchers.forEach(s => { s.t.root.visible = s.fl.visible = s.pool.visible = on; });
  dogs.forEach(d => { d.visible = on; }); leashes.forEach(l => { l.visible = on; }); trackers.forEach(tr => { tr.root.visible = on && t >= S.S1 - 0.6; }); lens2.visible = false;
  heli.visible = heliBeam.visible = heliSpot.visible = on; heliLight.intensity = on ? 30 : 0; searchLight.intensity = on ? 6 : 0;
  if (!on) return;
  const adv = prog(t, S.S0, S.S2) * 0.6, leave = prog(t, S.S1 - 0.7, S.S1 + 0.9);       // a mitad de la búsqueda se abren hacia los costados
  const sxOf = (s) => JX + s.x + 0.1 * Math.sin(t * 0.7 + s.k) + Math.sign(s.x || 1) * leave * 3.4;
  searchers.forEach((s, i) => {
    const x = sxOf(s), z = s.z - 1.6 + 1.0 * adv, sweep = 0.6 * Math.sin(t * 1.3 + s.k);
    const tgt = V(x + Math.sin(sweep) * 1.4, 0, z + 1.3 + 0.3 * Math.cos(t + s.k));
    const lookCam = (t > S.sold - 0.1 && t < S.perros) || (t > S.helis && t < S.lookEnd);
    s.t.pose(alive({ x, z, face: (lookCam ? 0.12 * (1.5 - i) : sweep * 0.5) + Math.sign(s.x || 1) * leave * 1.3, walk: 0.6, phase: (t * 0.9 + s.k) % 1 * 0.5 + adv * 2, stride: 0.3,
      look: lookCam ? toCam(x) : tgt.clone().setY(0.4), handR: V(x + 0.25, 1.15, z + 0.35), wR: 1, handL: lookCam ? talk(t, x, z, -1, s.k) : null, wL: lookCam ? 0.5 : 0, blink: blinkAt(t, s.k),
      ...moodAt(t, [[0, 'neutral'], [S.worry, 'worried']]) }, t, 8 + i));
    s.t.head.getWorldPosition(head.r[i]);
    s.t.hand(1, hv); s.fl.position.copy(hv); s.fl.lookAt(tgt);
    s.pool.position.set(tgt.x, 0.02, tgt.z);
  });
  dogs.forEach((d, i) => { const s = searchers[i === 0 ? 0 : 2], sx = sxOf(s), sz = s.z - 1.6 + 1.0 * adv;
    const dx = sx + (i ? -0.5 : 0.45) + 0.08 * Math.sin(t * 1.6 + i * 2), dz = sz + 0.8 + 0.1 * Math.cos(t * 1.2 + i);
    d.position.set(dx, 0, dz); d.rotation.y = -PI / 2 + 0.35 * Math.sin(t * 1.6 + i * 2) + (i ? 0.25 : -0.25);
    const sniff = Math.max(0, Math.sin(t * 3 + i)); d.userData.head.rotation.z = -0.5 * sniff; d.userData.head.position.y = 0.42 - 0.12 * sniff;
    d.userData.tail.rotation.z = 0.6 + 0.4 * Math.sin(t * 14 + i); d.userData.legs.forEach((lg, j) => { lg.rotation.z = 0.4 * Math.sin(t * 9 + (j % 2 ? PI : 0) + (j > 1 ? PI : 0)); });
    s.t.hand(0, hv); d.userData.collar.getWorldPosition(tmp); const h0 = hv.lengthSq() > 0 ? hv : tmp; placeStick(leashes[i], h0, tmp); });
  // la mano libre lleva la correa
  // helicóptero que cruza y vuelve con el reflector
  const hx = heliX(t), hy = 6.0 + 0.12 * Math.sin(t * 1.7), hz = -3.2;
  heli.position.set(hx, hy, hz); heli.rotation.set(0.05 * Math.sin(t * 1.3), Math.cos((t - S.S0) * 0.32 - 0.6) > 0 ? 0.25 : PI - 0.25, 0.08 * Math.cos((t - S.S0) * 0.32 - 0.6));
  rotor.rotation.y = t * 38; tailRotor.rotation.z = t * 50; const hc = (t - S.S0);
  const gx = hx + 0.6 * Math.sin(t * 0.9), gz = hz + 1.4 + 0.6 * Math.cos(t * 0.7);
  heliBeam.position.set(hx, hy - 0.4, hz); tmp.set(gx - hx, 0 - (hy - 0.4), gz - hz); const L = tmp.length(); heliBeam.scale.set(1, L / 4.5, 1); heliBeam.quaternion.setFromUnitVectors(V(0, -1, 0), tmp.normalize());
  heliSpot.position.set(gx, 0.03, gz); heliLight.position.set(hx, hy - 0.4, hz); heliLight.target.position.set(gx, 0, gz); heliLight.target.updateMatrixWorld();
  searchLight.position.set(JX, 1.8, 1.6);
  // rastreadores locales: agachados mirando el piso
  if (t >= S.S1 - 0.6) trackers.forEach((tr, i) => { const arr = prog(t, S.S1 - 0.6, S.S1 + 0.5), fx = JX + (i ? 0.42 : -0.42), x = lerp(JX + (i ? 3.0 : -3.0), fx, arr), z = 1.0 + (i ? -0.15 : 0.05), up = t > T.rastro - 0.2;
    const down = prog(t, S.S1 + 0.5, S.S1 + 0.9);
    tr.pose(alive({ x, z, face: lerp(i ? -1.4 : 1.4, i ? -0.3 : 0.3, arr), walk: win(t, S.S1 - 0.62, S.S1 + 0.55, 0.15) * (1 - down), phase: x * 1.2, stride: 0.4, crouch: (up ? 0.3 : 0.95) * down, y: hop(t, T.rastreadores + i * 0.15, 0.1), squash: breathe(t, i), look: up || down < 1 ? toCam(x) : V(x + (i ? -0.3 : 0.3), 0, z + 0.4),
      handR: up ? V(x + 0.32, 1.15, z + 0.3) : V(x + 0.2, 0.35, z + 0.35), wR: 1, handL: up ? V(x - 0.32, 1.15, z + 0.3) : null, wL: up ? 1 : 0, blink: blinkAt(t, 2 + i),
      ...moodAt(t, [[0, 'neutral'], [T.rastreadores, 'neutral'], [T.rastro - 0.2, 'worried']]) }, t, 12 + i));
    if (i === 0) { tr.hand(1, hv); lens2.visible = t < T.rastro - 0.2; lens2.position.copy(hv).add(tmp.set(0.05, 0.08, 0.05)); lens2.rotation.set(-0.8, 0, 0); } });
}

function poseInspector(t) {
  const on = t >= c[11]; inspector.root.visible = on; if (!on) return;
  const x = MX - 0.55, point = t < T.perdio - 0.1 || (t > T.casi && t < T.nadie);
  inspector.pose(alive({ x, z: 0.4, face: point ? 0.35 : 0.2, squash: breathe(t), y: hop(t, T.teorias, 0.12) + hop(t, T.nadie, 0.14),
    look: toCam(x),
    handR: point ? V(x + 0.55, 1.5, 0.0) : t > T.teorias ? V(x + 0.38, 1.25, 0.45) : V(x + 0.35, 1.0, 0.45), wR: 1,
    handL: t > T.teorias ? V(x - 0.38, 1.25, 0.45) : V(x - 0.12, 1.48, 0.42), wL: t > T.teorias ? 1 : win(t, T.perdio, T.teorias, 0.2),
    tilt: t > T.perdio && t < T.teorias ? 0.15 : 0, blink: blinkAt(t, 0.9),
    ...moodAt(t, [[0, 'neutral'], [T.perdio, 'worried'], [T.teorias, 'surprised'], [T.teorias + 0.8, 'worried'], [T.nadie, 'surprised']]) }, t, 14));
  inspector.head.getWorldPosition(head.i);
}

// =====================================================================================
// CUADRO
// =====================================================================================
const ffPos = fireflies.geometry.attributes.position;
function nightAt(t) {
  if (t < c[1]) return 0.3;                                   // gancho: atardecer
  if (t < c[2]) return 0.3 + 0.7 * prog(t, c[1] - 0.4, c[1] + 0.5);   // búsqueda del gancho: cae la noche
  if (t >= c[8] && t < c[9]) return prog(t, c[8] - 0.1, c[8] + 1.2);
  if (t >= c[9] && t < c[11]) return 1;
  return 0;
}
const skyDay = new THREE.Color(1, 1, 1), skyNight = new THREE.Color(0.28, 0.32, 0.55);
function frame(t) {
  poseJim(t); poseSpy(t); poseWeaver(t); poseHosts(t); poseStage(t); poseSearch(t); poseInspector(t);
  const N = nightAt(t);
  amb.intensity = lerp(1.55, 1.05, N); k.light.sun.intensity = lerp(1.5, 0.45, N); k.light.sun.color.copy(SUN0).lerp(SUNN, N);
  jSkyMat.color.copy(skyDay).lerp(skyNight, t < c[2] ? Math.max(0, (N - 0.3) / 0.7) : t >= c[9] ? 1 : 0); cottSky.color.copy(skyDay).lerp(skyNight, N);
  jHills.forEach(h => { h.material.color.setScalar(1); });
  sunDisc.visible = sunGlow.visible = t < c[1] + 0.6; jFogWall.visible = t < c[1];
  winGlow.forEach((g, i) => { g.material.opacity = (0.2 + 0.5 * N) * (0.85 + 0.15 * Math.sin(t * 3 + i)); });
  porchLamp.material.opacity = 0.7 * N; porchLight.intensity = 6 * N;
  // vida del decorado
  sways.forEach((g, i) => { g.rotation.z = 0.04 * Math.sin(t * 1.4 + i * 1.3); });
  mists.forEach(m => { m.t.offset.x = t * m.speed; m.m.material.opacity = m.op * (swFor(t) ? 0.55 : 1); });
  waterTex.offset.set(t * 0.03, t * 0.02);
  lineCloth.forEach((cl, i) => { cl.rotation.x = 0.15 * Math.sin(t * 2 + i); cl.rotation.y = 0.2 * Math.sin(t * 1.3 + i * 0.7); });
  { const u = ((t * 0.55 + 4.3) % 16) - 8; /* el bote cruza por detrás a la derecha, sin tapar a nadie */ boat.position.set(BX + u, 0, -2.3); boat.rotation.z = 0.03 * Math.sin(t * 2.2); rower.pose({ x: -0.55, y: 0.2, face: PI / 2, look: V(BX + u + 2, 1.4, 1), handL: V(BX + u - 0.8, 1.2 + 0.1 * Math.sin(t * 2), -2.2), handR: V(BX + u - 0.75, 0.95 + 0.1 * Math.sin(t * 2), -2.2), wL: 1, wR: 1, blink: blinkAt(t, 2), bob: 0.01 * Math.sin(t * 3) });
    oar.rotation.z = -0.35 + 0.25 * Math.sin(t * 2); }
  fan.rotation.y = t * 5; mapFan.rotation.y = t * 5;
  radioNeedle.position.x = OX + 1.15 - 0.09 + 0.07 * Math.sin(t * 1.7); radioLed.visible = Math.sin(t * 9) > -0.3;
  blindRay.material.opacity = 0.85 + 0.15 * Math.sin(t * 1.2);
  bulbs.forEach((b, i) => { b.visible = ((Math.floor(t * 6) + i) % 2) === 0; });
  footGlows.forEach((g, i) => { g.material.opacity = 0.45 + 0.1 * Math.sin(t * 7 + i); });
  spotCone.material.opacity = 0.1 + 0.03 * Math.sin(t * 3);
  for (let i = 0; i < smoke.length; i++) { const u = (t * 0.25 + i / smoke.length) % 1; smoke[i].position.set(HX + 1.2 + 0.4 * u + 0.08 * Math.sin(t * 2 + i), 4.6 + 1.5 * u, HZ - 0.8); smoke[i].scale.setScalar(0.6 + 1.4 * u); smoke[i].material.opacity = 0.7 * (1 - u); }
  for (let i = 0; i < FF; i++) { const [a, b, cc, d] = ffSeed[i]; ffPos.setXYZ(i, JX + (a - 0.5) * 9 + 0.3 * Math.sin(t * (0.6 + d) + i), 0.3 + 2.0 * b + 0.25 * Math.sin(t * (0.9 + cc) + i * 2), -1 - 6 * cc + 0.3 * Math.cos(t * 0.5 + i)); }
  ffPos.needsUpdate = true; fireflies.material.opacity = 0.35 + 0.6 * (swFor(t) ? 1 : 0.4) * (0.6 + 0.4 * Math.sin(t * 5));
  bigLeaves.forEach((l, i) => { l.rotation.y = 0.12 * Math.sin(t * 1.1 + i); });

  // seda de Bangkok: cuatro rollos suben en ondas
  bkRibbons.forEach((r, i) => {
    if (!(t >= c[3] && t < c[4])) { r.hide(); return; }
    const t0 = T.famosa - 0.1 + i * 0.18, u = back(lin(t, t0, t0 + 1.1)), len = 1.7 * u, x0 = STANDX - 0.375 + i * 0.25, dir = -0.2 + 0.3 * i;
    if (t < t0) { r.set(() => [x0, 0.72, STANDZ, 1, 0, 0], 0.001, 0); r.roll.position.set(x0, 0.76, STANDZ); r.roll.quaternion.identity(); r.roll.visible = true; return; }
    r.set(s => [x0 + dir * (0.25 * s + 0.05 * s * s) + 0.07 * Math.sin(s * 3.5 - t * 4 + i), 0.72 + 0.95 * s, STANDZ + 0.18 * Math.sin(s * 2.4 - t * 3 + i), 1, 0, 0], len, -len / 0.075);
  });
  S(globe, t >= c[3] && t < c[4] ? popIn(t, T.mundo - 0.15, c[4] + 0.2) : 0);
  globe.position.set(J_BX - 0.25, 2.4 + 0.05 * Math.sin(t * 2.4), 0.3); globe.userData.sp.rotation.y = t * 1.5; globe.rotation.z = 0.1 * Math.sin(t * 1.3);
  // seda del escenario: seis cintas bajan desde arriba
  stRibbons.forEach((r, i) => {
    if (!(t >= c[4] && t < c[5])) { r.hide(); return; }
    const t0 = T.colores - 0.1 + i * 0.12, u = back(lin(t, t0, t0 + 0.9)), x0 = SX - 1.7 + i * 0.68, len = (2.7 + 0.3 * (i % 2)) * u;
    r.set(s => [x0 + 0.08 * Math.sin(s * 3 - t * 3 + i), 4.15 - s, -0.95 + 0.12 * Math.sin(s * 2.2 - t * 2.5 + i * 1.7), 1, 0, 0], Math.max(len, 0.001), len / 0.075);
  });
  // mapa
  drawMap(t >= c[11] ? prog(t, c[11] + 0.1, T.perdio - 0.1) : 0);
  const ck = t >= c[11] ? back(lin(t, T.perdio - 0.3, T.perdio + 0.1)) : 0; circle.visible = ck > 0.01; circle.scale.setScalar(Math.max(ck, 0.001) * 0.7 * (1 + 0.08 * Math.sin(t * 6)));
  pin.position.copy(mapPt(CAM, -1.72)); pin.position.z += 0.25 * (1 - back(lin(t, T.perdio - 0.1, T.perdio + 0.2))); pin.visible = t >= T.perdio - 0.1;
  [[cardLost, T.perdio + 0.1, MX + 1.2, 2.95], [cardAnimal, T.animal - 0.1, MX + 1.2, 2.25], [cardKidnap, T.secuestraron - 0.1, MX + 1.2, 1.55]].forEach(([cd, t0, x, y], i) => {
    const s = t >= c[11] ? popIn(t, t0, c[12] + 0.2) : 0; S(cd, s); cd.position.set(x, y + 0.03 * Math.sin(t * 2 + i), -0.9); cd.rotation.set(0, -0.25 + 0.06 * Math.sin(t * 1.4 + i), 0.08 * Math.sin(t * 1.7 + i * 2) + (i - 1) * 0.06); });
  // signos
  k.glyphAt(bigQ, tmp.set(MX + 1.0, 2.3, -0.6), 0, 0.06 * Math.sin(t * 2.2), t >= c[12] ? popIn(t, T.casi + 0.1, END + 2, 0.4) * 0.5 * (1 + 0.04 * Math.sin(t * 5)) : 0, 0.08 * Math.sin(t * 1.6));
  const qOn = t < c[1] ? popIn(t, T.nunca + 0.2, c[1] + 0.3) : 0;
  qMarks.forEach((m, i) => k.glyphAt(m, tmp2.set(JX + 0.3, 1.9, -4.6), [-0.5, 0, 0.5][i], [0, 0.25, 0][i] + 0.05 * Math.sin(t * 5 + i), qOn * 1.5, 0.15 * Math.sin(t * 4 + i)));
  k.glyphAt(bang, head.h, 0.0, 0.62, t >= c[8] && t < c[9] ? popIn(t, T.policia - 0.1, c[9] + 0.2) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(xMark, tmp3.set(JX, 0.35, 1.6), 0, 0, t >= c[10] && t < c[11] ? popIn(t, T.rastro - 0.1, c[11] + 0.2) * 0.7 : 0, -0.1);
  sparks.forEach((m, i) => { const on = t >= c[3] && t < c[4] ? popIn(t, T.seda - 0.2, c[4]) : t >= c[4] && t < c[5] ? popIn(t, T.visten - 0.1, c[5]) : 0;
    const base = t < c[4] ? globe.position : tmp.set(SX + 0.36, 1.6, -0.3); k.glyphAt(m, base, [-0.55, 0.55, -0.45, 0.5, 0, 0.1][i], [0.3, 0.35, -0.3, -0.25, 0.6, -0.55][i], on * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
  sweatDrops.forEach((d, i) => { const on = t >= c[8] && t < c[9] && t > T.cenar; d.visible = on; if (!on) return; const u = ((t * 1.2) + i * 0.5) % 1; d.position.set(head.c.x + 0.27 + i * 0.03, head.c.y + 0.15 - 0.25 * u, head.c.z + 0.2); d.scale.set(0.8, 1.2, 0.8).multiplyScalar(1 - 0.5 * u); });
  puffA(t, T.selva + 0.2, JX - 0.15, 0.6, 1); puffB(t, LEAVE, J_CX, 0.05, 1); puffC(t, T.casa + 0.4, J_CX - 0.6, 0, -1);
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const heliX = tt => JX + 2.8 * Math.sin((tt - (swFor(tt) || { S0: c[9] }).S0) * 0.32 - 0.6);
k.shots([
  // ---- GANCHO (0-9,2 s): Jim camina hacia la cámara, "nunca vuelve" y corte a la búsqueda de noche ----
  { t: 0, pos: [JX - 0.7, 1.7, 5.0], look: [JX - 0.7, 1.4, 0.4] },
  { t: 1.0, pos: [JX - 0.25, 1.55, 3.1], look: [JX - 0.25, 1.45, 0.5] },                     // primer plano de la cara
  { t: 1.75, pos: [JX - 0.15, 0.5, 3.6], look: [JX - 0.15, 1.7, 0.5] },                     // contrapicado entre los árboles
  { t: 2.31, pos: [JX + 0.2, 1.7, 5.4], look: [JX + 0.2, 1.4, 0.4] },                       // "nunca vuelve": se aleja de costado
  { t: 3.3, pos: [JX + 1.5, 1.75, 5.6], look: [JX + 1.5, 1.4, 0.2], glide: true },          // la cámara lo acompaña
  { t: c[1], pos: [JX, 2.0, 5.2], look: [JX, 1.5, -1.0], cut: true },                       // búsqueda: plano general
  { t: T.sold1 - 0.3, pos: [JX - 0.6, 1.5, 3.9], look: [JX - 0.6, 1.45, -1.6] },            // soldados de cerca
  { t: T.perros1 - 0.15, pos: [JX - 0.45, 0.9, 3.8], look: [JX - 0.45, 1.0, -0.8] },         // perros, a ras del suelo
  { t: T.helis1 - 0.2, pos: [JX + 0.5, 1.4, 9.6], look: [JX + 0.5, 3.3, -3.2], glide: true },
  { t: T.nada1 - 0.3, pos: [JX - 0.5, 1.5, 4.0], look: [JX - 0.5, 1.4, -1.4] },
  // ---- OSS (guerra) ----
  { t: c[2], pos: [OX - 0.4, 1.5, 3.4], look: [OX - 0.4, 1.45, 0.35], cut: true },
  { t: c[2] + 0.8, pos: [OX + 0.1, 1.85, 5.4], look: [OX + 0.1, 1.55, -0.5] },
  { t: T.agente - 0.2, pos: [OX - 0.3, 1.5, 4.4], look: [OX - 0.3, 1.4, 0.4] },
  { t: T.estados - 0.25, pos: [OX - 0.02, 1.45, 4.8], look: [OX - 0.02, 1.35, 0.5] },
  // ---- Bangkok ----
  { t: c[3], pos: [BX - 1.15, 1.7, 6.4], look: [BX - 1.15, 1.4, -1.0], cut: true },
  { t: T.tejedores - 0.25, pos: [BX - 1.2, 1.6, 6.0], look: [BX - 1.2, 1.2, -0.1] },
  { t: T.barrio - 0.1, pos: [BX - 1.0, 2.1, 6.8], look: [BX - 1.0, 1.6, -2.5] },
  { t: T.famosa - 0.2, pos: [BX + 0.0, 1.9, 4.9], look: [BX + 0.0, 1.6, 0.2] },
  { t: T.seda - 0.4, pos: [BX + 0.0, 2.1, 5.8], look: [BX + 0.0, 1.85, 0.2] },
  // ---- Broadway ----
  { t: c[4], pos: [J_SX + 0.1, 1.45, 3.7], look: [J_SX + 0.1, 1.4, 1.05], cut: true },
  { t: T.colores - 0.15, pos: [SX + 0.05, 2.3, 7.6], look: [SX + 0.05, 2.0, -0.6] },
  { t: T.broadway + 0.2, pos: [SX + 0.4, 1.8, 4.8], look: [SX + 0.4, 1.6, -0.4] },
  { t: T.rey - 0.2, pos: [SX - 0.55, 1.7, 4.8], look: [SX - 0.55, 1.45, 0.3] },
  // ---- casa de campo ----
  { t: c[5], pos: [CX + 0.1, 1.8, 6.0], look: [CX + 0.1, 1.4, -0.6], cut: true },
  { t: c[5] + 1.0, pos: [CX + 0.0, 1.9, 5.8], look: [CX + 0.1, 1.5, -0.8], glide: true },
  { t: T.tierras - 0.15, pos: [CX + 0.1, 3.2, 9.5], look: [CX + 0.1, 2.6, -5] },
  { t: T.malasia, pos: [J_CX - 0.6, 1.48, 2.3], look: [J_CX - 0.6, 1.4, 0] },
  { t: c[6], pos: [CX - 0.45, 1.7, 5.2], look: [CX - 0.45, 1.4, 0] },                       // "lo más raro": Jim camina hacia la mesa
  { t: c[7], pos: [J_CX + 0.05, 1.48, 2.8], look: [J_CX + 0.05, 1.4, 0.05] },
  { t: T.sale - 0.15, pos: [CX - 0.4, 1.9, 5.6], look: [CX - 0.4, 1.4, -0.4] },
  { t: T.caminar + 0.3, pos: [CX - 1.0, 1.8, 6.0], look: [CX - 1.2, 1.3, -0.4], glide: true },
  { t: T.sesenta, pos: [CX - 2.6, 1.7, 4.4], look: [CX - 2.9, 1.3, -0.4], glide: true },
  { t: c[8] - 0.3, pos: [CX - 3.8, 1.7, 4.4], look: [CX - 4.0, 1.3, -0.4], glide: true },
  // ---- noche: no vuelve, llaman a la policía ----
  { t: c[8], pos: [TBX + 0.7, 1.7, 4.4], look: [TBX + 0.7, 1.35, -0.3] },
  { t: T.cenar - 0.1, pos: [TBX + 0.25, 1.5, 2.9], look: [TBX + 0.25, 1.4, TBZ + 0.35] },
  { t: T.policia - 0.3, pos: [TBX + 0.3, 1.5, 3.1], look: [TBX + 0.3, 1.4, TBZ + 0.35] },
  // ---- la búsqueda (con rastreadores) y "ni un solo rastro" ----
  { t: c[9], pos: [JX, 2.2, 5.0], look: [JX, 1.65, -1.0], cut: true },
  { t: T.sold2 - 0.3, pos: [JX + 0.6, 1.5, 3.9], look: [JX + 0.6, 1.45, -1.6] },
  { t: T.perros2 - 0.15, pos: [JX - 0.45, 0.9, 3.8], look: [JX - 0.45, 1.0, -0.8] },
  { t: T.helis2 - 0.2, pos: [JX + 0.5, 1.4, 9.6], look: [JX + 0.5, 3.3, -3.2], glide: true },
  { t: T.rastreadores - 0.2, pos: [JX, 1.5, 5.3], look: [JX, 1.0, 1.0] },
  { t: T.rastreadores + 0.1, pos: [JX, 1.4, 5.6], look: [JX, 0.95, 1.0] },
  { t: c[10], pos: [JX, 1.6, 5.3], look: [JX, 1.2, 1.0] },
  { t: T.encuentran + 0.45, pos: [JX, 0.8, 5.0], look: [JX, 1.25, 1.0] },
  // ---- mapa: teorías ----
  { t: c[11], pos: [MX + 0.2, 2.1, 7.0], look: [MX + 0.2, 2.0, -1.0], cut: true },
  { t: T.perdio - 0.2, pos: [MX + 0.2, 2.3, 6.6], look: [MX + 0.2, 2.2, -1.0] },
  { t: T.animal - 0.2, pos: [MX + 0.2, 2.0, 7.2], look: [MX + 0.2, 1.95, -1.0] },
  { t: T.secuestraron - 0.2, pos: [MX + 0.2, 1.9, 6.9], look: [MX + 0.2, 1.9, -1.0] },
  { t: T.teorias - 0.2, pos: [MX - 0.45, 1.55, 3.6], look: [MX - 0.45, 1.5, 0.2] },
  { t: c[12], pos: [MX + 0.2, 2.0, 7.2], look: [MX + 0.2, 1.95, -1.0] },
  { t: T.sigue - 0.1, pos: [MX - 0.45, 1.6, 3.4], look: [MX - 0.45, 1.5, 0.2] },
  { t: T.nadie - 0.15, pos: [MX + 0.2, 2.2, 6.8], look: [MX + 0.2, 2.1, -1.0] },
]);
k.follow(t => t < c[1] ? head.j : t < c[2] ? head.r[1] : t < c[3] ? head.s : t < c[9] ? head.j : t < c[11] ? head.r[1] : head.i);

// =====================================================================================
// CARTELES
// =====================================================================================
const at3 = (v, dy) => () => tmp2.copy(v).setY(v.y + dy);
const BUS = at('busqueda', c[9]), PERO = at('pero', c[10]);
tag({ text: 'Malasia, 1967', big: true, off: BIG, from: -0.5, to: 2.3 });            // ya visible desde el cuadro 0
tag({ text: '¿Dónde está?', big: true, off: BIG, from: T.nunca + 0.1, to: c[1] - 0.05 });
tag({ text: 'Unos 300 buscando', big: true, off: [540, 330], from: c[1] + 0.2, to: T.perros1 - 0.1 });
tag({ text: 'Perros rastreadores', at: () => tmp2.copy(dogs[0].position).setY(0.85), off: [40, 0], from: T.perros1, to: T.helis1 - 0.2 });
tag({ text: 'Helicópteros', at: () => tmp2.copy(heli.position).setY(heli.position.y + 0.9), off: [0, -120], from: T.helis1, to: T.nada1 - 0.1 });
tag({ text: 'No encuentran nada', big: true, off: BIG, from: T.nada1, to: c[2] });
tag({ text: 'Jim Thompson', at: at3(head.s, 0.45), off: [150, -200], from: T.jim, to: T.agente - 0.2 });
tag({ text: 'Agente de la OSS', big: true, off: BIG, from: T.agente, to: c[3] });
tag({ text: 'Bangkok', big: true, off: BIG, from: c[3] + 0.1, to: T.tejedores - 0.2 });
tag({ text: 'Tejedores', at: () => tmp2.copy(head.w).setY(head.w.y + 0.45), off: [0, -200], from: T.tejedores, to: T.famosa - 0.2 });
tag({ text: 'Seda tailandesa', big: true, off: [540, 330], from: T.seda - 0.2, to: c[4] });
tag({ text: 'Broadway', big: true, off: BIG, from: T.broadway - 0.1, to: T.visten - 0.1 });
tag({ text: '«El rey y yo»', big: true, off: [540, 1480], from: T.visten, to: c[5] });
tag({ text: 'Cameron, Malasia', big: true, off: [540, 360], from: T.tierras - 0.1, to: T.malasia + 0.6 });
tag({ text: 'Domingo de Pascua', big: true, off: BIG, from: c[6] + 0.05, to: T.almorzar - 0.2 });
tag({ text: '26-3-1967', at: at3(head.j, 0.45), off: [120, -220], from: T.almorzar, to: T.sesenta - 0.2 });
tag({ text: '61 años', big: true, off: BIG, from: T.sesenta - 0.1, to: c[8] });
tag({ text: 'No vuelve', big: true, off: BIG, from: T.cenar - 0.1, to: T.policia - 0.3 });
tag({ text: '¡Policía!', big: true, off: BIG, from: T.policia - 0.2, to: c[9] });
tag({ text: 'Búsqueda enorme', big: true, off: BIG, from: BUS - 0.1, to: T.rastreadores - 0.15 });
tag({ text: 'Rastreadores locales', at: () => tmp2.set(JX, 1.7, 0.5), off: [0, -330], from: T.rastreadores, to: T.encuentran + 0.3 });
tag({ text: 'Ni un rastro', big: true, off: BIG, from: T.encuentran + 0.4, to: c[11] });
tag({ text: 'Solo teorías', big: true, off: BIG, from: T.teorias - 0.1, to: c[12] });
tag({ text: 'Casi 60 años', big: true, off: BIG, from: c[12] + 0.1, to: T.sigue - 0.15 });
tag({ text: '¿Qué le pasó?', big: true, off: [540, 330], from: T.nadie, to: END + 1 });

// =====================================================================================
// SONIDOS (el riser_to termina justo cuando arranca la voz de la frase de impacto)
// =====================================================================================
sfx(0, 'boom', 0.45);
sfx(T.nunca - 0.05, 'boom', 0.45);
sfx(T.estados - 0.1, 'thud', 0.8);
sfx(T.famosa - 0.1, 'roll', 0.45);
sfx(T.colores - 0.1, 'roll', 0.45); sfx(T.broadway - 0.3, 'whoosh', 0.6);
sfx(T.casa + 0.4, 'thud', 0.35);
sfx(T.policia - 0.3, 'boom', 0.45);
sfx(PERO - 0.04, 'riser_to', 1); sfx(PERO, 'boom', 0.6);
sfx(T.perdio - 0.3, 'pop', 0.5); sfx(T.animal - 0.1, 'pop', 0.5); sfx(T.secuestraron - 0.1, 'pop', 0.5);
sfx(T.casi + 0.1, 'boom', 0.6);

k.run(frame);
