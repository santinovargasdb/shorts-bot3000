// Episodio: Operación Carne Picada (Mincemeat, 1943). Decorados uno al lado del otro en x:
// MAR (0: submarino de madrugada, el cuerpo y el maletín), OFICINA (40: sótano del servicio secreto, la mesa,
// el tablero con la vida inventada, el tubo con hielo seco, el rincón de la foto), PLAYA (80: el pescador),
// ESPÍAS (100: la mesa donde fotografían las cartas), CAMPO (120: el ejército y los tanques),
// MAPA (160: la mesa con el Mediterráneo) y TUMBA (200: Huelva).
// Bandos: británicos de verde (los que arman el plan) y azul marino (marinos y el oficial que se burla);
// alemanes de gris verdoso. El muerto: harapos marrones y después uniforme caqui, siempre con ojos cerrados.
// Tiempos de out/mincemeat/timing.json (python -m anim3d.narrar mincemeat).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting } from '/lib/decor.js';

const k = await setup('mincemeat', { sky: [[0, '#5fb0ea'], [1, '#fdf3d6']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const MX = 0, OX = 40, BX = 80, SX = 100, CX = 120, PX = OX + 5.6, TX = 200;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const smooth = u => u * u * (3 - 2 * u);
const hide = (...ts) => ts.forEach(t => { t.root.visible = false; });
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk * 0.7), squash: breathe(t, kk), ...p }, t, kk)); };
const toCam = (v, d = 2.6) => V(v.x, v.y, v.z + d);
const inR = (t, a, b) => t >= a && t < b;

// ---------- tiempos ----------
const maleT = at('maletin', 0), cintT = at('cinturon', 0);
const ejT = at('ejercito', c[1]), engT = at('enganaron', c[1]);
const riT = at('rie', c[2]), vamosT = at('vamos', c[2]), muertoT = at('muerto', vamosT);
const sirveT = at('sirve', c[3]), ahoT = at('ahogado', c[3]);
const vagT = at('vagabundo', c[4]), venT = at('veneno', c[4]), ratT = at('ratas', c[4]);
const vistT = at('visten', c[5]), nomT = at('nombre', c[5]), mayT = at('mayor', c[5]);
const bolT = at('bolsillo', c[6]), fotoT = at('foto', c[6]), realT = at('realidad', c[6]), secrT = at('secreto', c[6]);
const cartT = at('cartas', c[7]), reciT = at('recibo', c[7]), anilT = at('anillo', c[7]), entrT = at('entradas', c[7]);
const bancT = at('banco', c[8]), deudT = at('deuda', c[8]);
const malT = at('maletin', c[9]), genT = at('general', c[9]), grecT = at('grecia', c[9]), cerdT = at('cerdena', c[9]);
const enterT = at('entero', c[10]), guarT = at('guardan', c[10]), tuboT = at('tubo', c[10]), hieloT = at('hielo', c[10]);
const subT = at('submarino', c[11]), espT = at('espana', c[11]), madT = at('madrugada', c[11]), sueltT = at('suelta', c[11]), costaT = at('costa', c[11]);
const pescT = at('pescador', c[12]), encT = at('encuentra', c[12]), spyT = at('espias', c[12]), fotgT = at('fotografian', c[12]);
const yT = at('y', c[13]), creeT = at('cree', c[13]), tanqT = at('tanques', c[13]), franT = at('francia', c[13]), grec2T = at('grecia', c[13]);
const creiT = at('creible', c[14]), cartaST = at('carta', c[14]), deud2T = at('deuda', c[14]), entr2T = at('entradas', c[14]);
const cualT = at('cualquier', c[15]), falsT = at('falsifica', c[15]), tickT = at('ticket', c[15]);
const pesoT = at('peso', c[16]), discT = at('discute', c[16]), desT = at('desembarco', c[16]), sicT = at('sicilia', c[16]);
const vagbT = at('vagabundo', c[17]), enteT = at('enterrado', c[17]), honT = at('honores', c[17]);
const REL0 = 0, REL1 = sueltT - 0.05;                       // el muerto cae al agua: en el cuadro 0 (ya soltado) y al final del viaje

// ---------- piezas propias ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Hoja/cartón con varias líneas de texto, con borde. lines: [[texto, tamaño relativo, color?], ...] */
function card(lines, w, h, { bg = '#fbf6e6', fg = '#1e1428', border = '#1e1428', draw = null } = {}) {
  const W = 512, H = Math.round(512 * h / w);
  const t = cvTex(W, H, (g) => {
    g.fillStyle = border; g.fillRect(0, 0, W, H); g.fillStyle = bg; g.fillRect(10, 10, W - 20, H - 20);
    if (draw) draw(g, W, H);
    let y = H * 0.12; const tot = lines.reduce((a, l) => a + l[1], 0);
    for (const [txt, sz, col] of lines) {
      const size = Math.min(H * 0.8 * sz / tot, (W - 50) / Math.max(txt.length * 0.62, 1));
      let sz2 = size; g.font = `800 ${sz2}px Montserrat`; const mw = g.measureText(txt).width; if (mw > W - 56) { sz2 *= (W - 56) / mw; g.font = `800 ${sz2}px Montserrat`; } g.fillStyle = col || fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      y += H * 0.76 * sz / tot / 2; g.fillText(txt, W / 2, y); y += H * 0.76 * sz / tot / 2;
    }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
  return m;
}
/** Cielo pintado detrás de cada decorado exterior (el cielo de la escena es uno solo). */
function backdrop(x, stops, { sun = null, stars = false, w = 70, h = 34, z = -18, y = 10 } = {}) {
  const p = picture(scene, w, h, x, y, z, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (stars) { g.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 60; i++) { const sx = (i * 137.5) % W, sy = ((i * 89.3) % (H * 0.35)); g.fillRect(sx, sy, 2.5, 2.5); } }
    if (sun) { const [sx, sy, r, col] = sun; const rg = g.createRadialGradient(sx * W, sy * H, 0, sx * W, sy * H, r * W * 3); rg.addColorStop(0, col); rg.addColorStop(0.3, col + '88'); rg.addColorStop(1, col + '00'); g.fillStyle = rg; g.fillRect(0, 0, W, H); g.fillStyle = col; g.beginPath(); g.arc(sx * W, sy * H, r * W, 0, 7); g.fill(); }
  }, 512);
  return p;
}
const YUP = V(0, 1, 0), va = V(0, 0, 0);
function rodBetween(m, a, b) { va.copy(b).sub(a); const d = va.length() || 1e-4; m.position.copy(a).addScaledVector(va, 0.5); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(YUP, va.multiplyScalar(1 / d)); }
function addDress(tn, color, trim = 0xffffff) {
  const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.46, 0.8, 26), flat(color)), 0.02); d.position.y = 0.42; tn.root.add(d);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.455, 0.022, 6, 30), flat(trim)); hem.rotation.x = PI / 2; hem.position.y = 0.05; tn.root.add(hem);
  return d;
}
function addBun(tn, color) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), flat(color)), 0.012); b.position.set(0, 0.2, -0.24); tn.head.add(b); }
function addSailorCap(tn) {
  const g = new THREE.Group(); g.position.y = 0.2; tn.head.add(g);
  const cap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.1, 24), flat(0xf4f1e8)), 0.012); g.add(cap);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.05, 24), flat(0x1b2440)); band.position.y = -0.05; g.add(band);
}
const KHAKI = 0xa58f58, KHAKI_D = 0x7d6a3e, NAVY = 0x2f4a8a, GREEN = 0x2f7a55, GREY = 0x76806c, GREY_D = 0x545c4e;

// ---------- el muerto (dos versiones: harapos y uniforme), acostado ----------
const bodyG = new THREE.Group(); scene.add(bodyG);
const rag = makeToon({ shirt: 0x8a6f55, hair: 0x4a3a2a, detail: ['buttons'], trim: 0x6b5a48 }); bodyG.add(rag.root);
const uni = makeToon({ shirt: KHAKI, hair: 0x3a2a20, detail: ['collar', 'tie', 'belt', 'buttons'], trim: KHAKI_D }); bodyG.add(uni.root);
{ // parches de los harapos y bolsillo + insignias del uniforme
  const patch = (tn, col, x, y) => { const p = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.02), flat(col)), 0.006); p.position.set(x, y, 0.19); tn.root.children[0].add(p); };
  patch(rag, 0x5a4a3a, 0.09, 0.95); patch(rag, 0xa0846a, -0.08, 0.74);
  const pocket = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.02), flat(KHAKI_D)), 0.006); pocket.position.set(-0.1, 0.96, 0.18); uni.root.children[0].add(pocket);
  for (const s of [-1, 1]) { const ep = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.12), flat(KHAKI_D)), 0.006); ep.position.set(s * 0.17, 1.08, 0); uni.root.children[0].add(ep); }
}
// el maletín y su cadena
const brief = new THREE.Group(); scene.add(brief);
block(brief, 0x6b3a22, -0.2, 0.2, -0.14, 0.14, -0.05, 0.05, 0.012);
block(brief, 0x3a2418, -0.07, 0.07, 0.14, 0.19, -0.02, 0.02, 0.008);
block(brief, 0xd9a441, -0.03, 0.03, 0.06, 0.1, 0.05, 0.065, 0.004);
const chainLinks = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 6, 12), flat(0xc9ccd4)); scene.add(m); return m; });
function poseChain(a, b, sag = 0.08, on = true) {
  chainLinks.forEach((m, i) => { m.visible = on; if (!on) return; const u = (i + 0.5) / chainLinks.length; m.position.copy(a).lerp(b, u); m.position.y -= sag * 4 * u * (1 - u); m.rotation.set(i % 2 ? PI / 2 : 0, 0.4, 0); });
}
/** Posa al muerto. where: { x, y, z, rx, rz, ry }; uniform: 0..1 (cuál de los dos se ve). */
function poseBody(t, where, uniform) {
  bodyG.visible = true; bodyG.position.set(where.x, where.y, where.z); bodyG.rotation.set(where.rx || 0, where.ry || 0, where.rz ?? PI / 2); bodyG.scale.setScalar(0.82); bodyG.updateMatrixWorld(true);
  const p = { y: -0.95, face: 0, look: V(where.x, where.y + 3, where.z + 4), blink: 1, mood: 'neutral', squash: 1 };
  if (uniform > 0.5) { rag.root.visible = false; uni.root.visible = true; uni.pose(p); }
  else { uni.root.visible = false; rag.root.visible = true; rag.pose(p); }
}
const beltPt = out => { const tn = uni.root.visible ? uni : rag; return tn.root.localToWorld(out.set(0.2, 0.68, 0.12)); };

// ---------- signos y partículas ----------
const qMark = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.55), bang2 = k.glyph('!', '#ffd23a', 0.55), bang3 = k.glyph('!', '#ffd23a', 0.55);
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.3));
const flashG = k.glyph('✦', '#ffffff', 0.4);
const hearts = [0, 1].map(() => k.glyph('♥', '#e8506a', 0.22));
const splashA = k.puffs(5), splashB = k.puffs(5), dustT = k.puffs(5), dustF = k.puffs(4), mistA = k.puffs(5), mistB = k.puffs(5), dressP = k.puffs(5);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });

// =====================================================================================
// MAR (x = 0): madrugada, el submarino y el muerto
// =====================================================================================
backdrop(MX, [[0, '#24305e'], [0.42, '#5b4f8a'], [0.62, '#e0897a'], [0.74, '#f6c58a'], [1, '#f6c58a']], { sun: [0.62, 0.72, 0.02, '#ffe2a0'], stars: true });
{ const coast = picture(scene, 50, 4, MX, 1.2, -16.5, (g, W, H) => {          // la costa de Huelva a lo lejos, con luces
    g.fillStyle = '#3a2f55'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 40; i++) g.lineTo(i * W / 40, H * (0.5 + 0.2 * Math.sin(i * 1.3) + 0.12 * Math.sin(i * 0.4))); g.lineTo(W, H); g.fill();
    g.fillStyle = '#ffd98a'; for (let i = 0; i < 26; i++) g.fillRect((i * 97.3) % W, H * (0.78 + 0.1 * Math.sin(i)), 5, 5);
  }, 512); coast.material.transparent = true; }
const sea = new THREE.Mesh(new THREE.PlaneGeometry(70, 40), new THREE.MeshLambertMaterial({ color: 0x2f6aa0 })); sea.rotation.x = -PI / 2; sea.position.set(MX, 0, -2); sea.receiveShadow = true; scene.add(sea);
const waves = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7 + (i % 3) * 0.3, 0.035), basic(0x9fd0ea)); m.rotation.x = -PI / 2; m.userData = { x0: ((i * 53) % 24) - 12, z: -12 + ((i * 37) % 15), sp: 0.2 + (i % 4) * 0.08 }; scene.add(m); return m; });
// el submarino
const sub = new THREE.Group(); scene.add(sub);
{ const SUBC = 0x4f5866, SUBD = 0x353c47;
  const hull = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 6.2, 8, 24), flat(SUBC)), 0.025); hull.rotation.z = PI / 2; hull.scale.set(1, 1, 0.8); hull.position.y = 0.05; sub.add(hull);
  block(sub, 0x6f5a48, -3.2, 3.2, 0.5, 0.6, -0.3, 0.3, 0.012);                                   // cubierta de madera
  for (let x = -3.1; x < 3.2; x += 0.25) k.plane(sub, INK, 0.012, 0.58, x, 0.601, 0, true);
  block(sub, SUBC, -0.7, 0.7, 0.6, 1.75, -0.32, 0.32, 0.02); block(sub, SUBD, -0.75, 0.75, 1.72, 1.82, -0.36, 0.36, 0.014);   // torreta
  block(sub, SUBD, -0.12, -0.06, 1.8, 2.6, -0.03, 0.03, 0.008); block(sub, SUBD, 0.18, 0.24, 1.8, 2.35, -0.03, 0.03, 0.008); // periscopios
  block(sub, SUBD, -0.16, 0.02, 2.55, 2.62, -0.05, 0.05, 0.008);
  for (const x of [-2.8, -2.0, -1.2, 1.2, 2.0, 2.8]) { block(sub, INK, x - 0.012, x + 0.012, 0.6, 0.95, 0.27, 0.3, 0.004); }
  block(sub, INK, -2.8, -1.2, 0.94, 0.96, 0.27, 0.3, 0.004); block(sub, INK, 1.2, 2.8, 0.94, 0.96, 0.27, 0.3, 0.004);
  for (const x of [-0.45, 0, 0.45]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), basic(0xffd98a)); w.position.set(x, 1.3, 0.33); sub.add(w); }
}
const wake = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });
// el tubo, abierto en la cubierta
function makeCanister(parent, label = true) {
  const g = new THREE.Group(); parent.add(g);
  const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.3, 26, 1, true), flat(0xa9b0ba, { side: THREE.DoubleSide })), 0.02); body.rotation.z = PI / 2; g.add(body);
  for (const x of [-1.0, 0, 1.0]) { const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.425, 0.03, 8, 26), flat(0x7d848f)), 0.008); r.rotation.y = PI / 2; r.position.x = x; g.add(r); }
  const bottom = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.42, 26), flat(0x7d848f, { side: THREE.DoubleSide })), 0.01); bottom.rotation.y = -PI / 2; bottom.position.x = -1.15; g.add(bottom);
  const lid = new THREE.Group(); lid.position.set(1.15, -0.42, 0); g.add(lid);
  const ld = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.06, 26), flat(0x7d848f)), 0.01); ld.rotation.z = PI / 2; ld.position.set(0.03, 0.42, 0); lid.add(ld);
  const frost = []; for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.06 + (i % 3) * 0.03, 10), basic(0xf2fbff)); const a = -0.6 + (i % 5) * 0.3; f.position.set(-0.95 + i * 0.24, 0.42 * Math.sin(a) * 0.4, 0.43); g.add(f); frost.push(f); }
  if (label) { const l = card([['INSTRUMENTOS', 1], ['ÓPTICOS', 1]], 0.9, 0.36, { bg: '#ffd23a' }); l.position.set(0, 0.05, 0.475); g.add(l); }
  return { g, lid, frost };
}
const canSea = makeCanister(sub, false); canSea.g.position.set(-2.35, 0.95, -0.05); canSea.g.scale.setScalar(0.85); canSea.lid.rotation.z = -1.6;
const sailors = [0, 1].map(i => { const s = makeToon({ shirt: NAVY, hair: [0x3a2a20, 0xc98a3a][i], detail: ['collar'], trim: 0xf4f1e8 }); addSailorCap(s); scene.add(s.root); return s; });
const SUBZ = -1.1;
const subX = t => t < c[11] ? MX : lerp(MX - 4.5, MX, smooth(lin(t, c[11], sueltT - 0.4)));

// =====================================================================================
// OFICINA (x = 40): sótano del servicio secreto
// =====================================================================================
surface(scene, tex.bricks({ base: '#9fae9a', mortar: '#7d8c7a', rows: 9, cols: 4 }, 16, 4), 40, 10, OX, 5, -2.6);
surface(scene, tex.tiles({ base: '#c9b48c', line: '#9c875f', n: 4 }, 14, 8), 40, 20, OX, 0.001, 3, true);
k.plane(scene, INK, 40, 0.06, OX, 0.03, -2.59);
k.plane(scene, 0x5b6b58, 40, 0.9, OX, 0.45, -2.595);
// lámparas colgantes
const lamps = [OX - 3.6, OX - 1.6, OX + 2.6, OX + 6.2].map(x => {
  const g = new THREE.Group(); g.position.set(x, 4.3, -0.6); scene.add(g);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 6), INK); rod.position.y = -0.5; g.add(rod);
  const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.25, 20, 1, true), flat(0x3f6e4f, { side: THREE.DoubleSide })), 0.014); sh.position.y = -1.05; g.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), basic(0xfff1b8)); bulb.position.y = -1.15; g.add(bulb);
  return g;
});
// mapa de Europa colgado y archivadores
picture(scene, 1.5, 1.05, OX - 3.0, 2.35, -2.58, (g, W, H) => { g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#e9d9a8'; g.beginPath(); g.ellipse(W * 0.4, H * 0.35, W * 0.3, H * 0.25, 0.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(W * 0.65, H * 0.75, W * 0.3, H * 0.15, 0, 0, 7); g.fill(); g.strokeStyle = '#d63c3c'; g.lineWidth = 6; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(W * 0.2, H * 0.2); g.lineTo(W * 0.6, H * 0.6); g.stroke(); g.setLineDash([]); g.lineWidth = 14; g.strokeStyle = '#5a3a22'; g.strokeRect(0, 0, W, H); });
for (const x of [OX - 5.2, OX - 4.6]) { block(scene, 0x6f7f6a, x - 0.28, x + 0.28, 0, 1.3, -2.55, -1.95, 0.016); for (const y of [0.35, 0.75, 1.15]) block(scene, 0xd9a441, x - 0.06, x + 0.06, y, y + 0.04, -1.95, -1.92, 0.006); }
// la mesa con sábana
const TABLE = { x0: OX - 1.15, x1: OX + 1.15, y: 0.85, z0: -0.3, z1: 0.6 };
block(scene, 0x7a4b2a, TABLE.x0, TABLE.x1, TABLE.y - 0.08, TABLE.y, TABLE.z0, TABLE.z1, 0.016);
for (const x of [TABLE.x0 + 0.08, TABLE.x1 - 0.14]) for (const z of [TABLE.z0 + 0.06, TABLE.z1 - 0.12]) block(scene, 0x5f3a20, x, x + 0.06, 0, TABLE.y - 0.08, z, z + 0.06, 0.01);
block(scene, 0xf4f1e8, TABLE.x0 + 0.02, TABLE.x1 - 0.02, TABLE.y - 0.25, TABLE.y + 0.01, TABLE.z1 - 0.01, TABLE.z1 + 0.015, 0.008);
const BODY_TABLE = { x: OX + 0.02, y: TABLE.y + 0.22, z: 0.18, rx: -0.55 };
// el tablero de corcho con la vida inventada
const board = new THREE.Group(); board.position.set(OX, 2.42, -2.55); scene.add(board);
block(board, 0x5a3a22, -0.72, 0.72, -1.0, 1.0, 0, 0.05, 0.016);
{ const cork = picture(board, 1.34, 1.9, 0, 0, 0.055, (g, W, H) => { g.fillStyle = '#c9925a'; g.fillRect(0, 0, W, H); g.fillStyle = '#b07a44'; for (let i = 0; i < 300; i++) g.fillRect((i * 71.3) % W, (i * 37.7) % H, 3, 3); }, 512); }
const title = card([['MAYOR', 0.8], ['WILLIAM MARTIN', 1]], 1.2, 0.3, { bg: '#ffffff' }); title.position.set(0, 0.78, 0.07); board.add(title);
const ITEMS = {};
function pin(name, mesh, x, y, rz = 0) { mesh.position.set(x, y, 0.075); mesh.rotation.z = rz; board.add(mesh); const p = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), basic(0xd63c3c)); p.position.set(0, (mesh.geometry.parameters.height || 0.3) / 2 - 0.04, 0.01); mesh.add(p); mesh.userData.s0 = 1; ITEMS[name] = mesh; return mesh; }
const photoTex = cvTex(256, 320, (g, W, H) => {                    // la "novia": un dibujo
  g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, W, H); g.fillStyle = '#9fb6c8'; g.fillRect(16, 16, W - 32, H - 70);
  g.fillStyle = '#4a3222'; g.beginPath(); g.arc(W / 2, H * 0.36, 62, 0, 7); g.fill();
  g.fillStyle = '#f6d2ae'; g.beginPath(); g.arc(W / 2, H * 0.4, 50, 0, 7); g.fill();
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2 - 18, H * 0.39, 6, 0, 7); g.arc(W / 2 + 18, H * 0.39, 6, 0, 7); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.beginPath(); g.arc(W / 2, H * 0.42, 16, 0.2, PI - 0.2); g.stroke();
  g.fillStyle = '#5fae8a'; g.beginPath(); g.ellipse(W / 2, H * 0.78, 80, 50, 0, PI, 0); g.fill();
  g.font = '800 34px Montserrat'; g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.fillText('Pam', W / 2, H - 22);
});
pin('photo', new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.45), new THREE.MeshBasicMaterial({ map: photoTex })), -0.33, 0.33, 0.06);
const loveCard = (rz) => card([['Querido', 1], ['Bill...', 1]], 0.34, 0.24, { bg: '#fde3ea', draw: (g, W, H) => { g.fillStyle = '#e8506a'; g.beginPath(); g.arc(W - 60, H - 52, 20, 0, 7); g.arc(W - 36, H - 52, 20, 0, 7); g.moveTo(W - 80, H - 46); g.lineTo(W - 48, H - 16); g.lineTo(W - 16, H - 46); g.fill(); } });
pin('love1', loveCard(), 0.3, 0.45, -0.08); pin('love2', loveCard(), 0.33, 0.15, 0.1);
pin('ring', card([['RECIBO', 0.8], ['ANILLO', 1], ['£53', 1.4, '#c8443a']], 0.3, 0.36), -0.35, -0.12, -0.05);
pin('tickets', card([['TEATRO', 1], ['LONDRES', 0.8]], 0.36, 0.2, { bg: '#ffd23a' }), 0.3, -0.18, 0.12);
pin('tickets2', card([['TEATRO', 1], ['LONDRES', 0.8]], 0.36, 0.2, { bg: '#ffb43a' }), 0.36, -0.36, -0.08);
pin('bank', card([['BANCO', 0.9], ['DEUDA', 1], ['£79', 1.4, '#c8443a']], 0.34, 0.4, { bg: '#e9f0ff' }), -0.25, -0.62, 0.06);
const ITEM_T = { photo: fotoT + 0.15, love1: cartT - 0.1, love2: cartT + 0.25, ring: reciT, tickets: entrT, tickets2: entrT + 0.3, bank: bancT - 0.1 };
// la tarjeta de identidad
const idCard = card([['OFICIAL', 0.7, '#3a5a8a'], ['MAYOR', 0.9], ['W. MARTIN', 1.2]], 0.42, 0.3, { bg: '#f3ead2' }); scene.add(idCard); idCard.userData.s0 = 1;
// la lata de veneno para ratas
const tin = new THREE.Group(); tin.position.set(TABLE.x1 - 0.55, TABLE.y, 0.42); scene.add(tin); tin.userData.s0 = 1;
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 18), flat(0x3f8f5a)), 0.012); b.position.y = 0.12; tin.add(b);
  const l = card([['VENENO', 1, '#ffffff'], ['RATAS', 1, '#ffd23a']], 0.2, 0.15, { bg: '#2a6a42', border: '#1e1428', draw: (g, W, H) => { g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.3, H * 0.2, 0, 0, 7); g.fill(); } }); l.position.set(0, 0.12, 0.115); tin.add(l); }
// el maletín abierto en la mesa y la carta del general
const letter = card([['SECRETO', 0.7, '#c8443a'], ['GRECIA', 1], ['CERDEÑA', 1]], 0.34, 0.42, { bg: '#ffffff' }); scene.add(letter); letter.userData.s0 = 1;
// el tubo del hielo seco, en su carrito
const trolley = new THREE.Group(); trolley.position.set(OX - 3.4, 0, 0.1); scene.add(trolley);
block(trolley, 0x4a525e, -1.25, 1.25, 0.5, 0.56, -0.35, 0.35, 0.012);
for (const x of [-1.0, 1.0]) { block(trolley, 0x4a525e, x - 0.04, x + 0.04, 0.12, 0.5, -0.04, 0.04, 0.008); k.wheel(trolley, x, 0.11, 0.37, 0.1); }
const canOff = makeCanister(trolley); canOff.g.position.set(0, 0.98, 0);
// la mesita de la foto: telón y cámara de fuelle
picture(scene, 1.4, 2.0, OX + 6.4, 1.4, -1.6, (g, W, H) => { g.fillStyle = '#d8d0c0'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,0.06)'; for (let i = 0; i < 9; i++) g.fillRect(i * W / 9, 0, 6, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H); });
const camBox = new THREE.Group(); camBox.position.set(OX + 4.75, 0, 0.75); scene.add(camBox);
for (const a of [-0.35, 0, 0.35]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.3, 6), INK); leg.position.set(0.25 * Math.sin(a), 0.62, 0.25 * Math.cos(a) - 0.1); leg.rotation.set(0.2 * Math.cos(a), 0, -0.2 * Math.sin(a)); camBox.add(leg); }
block(camBox, 0x2b2f3a, -0.16, 0.16, 1.2, 1.46, -0.16, 0.12, 0.012); block(camBox, 0x5a3a22, 0.16, 0.36, 1.24, 1.42, -0.12, 0.08, 0.01);
{ const lens = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 14), flat(0x23262d)), 0.008); lens.rotation.z = PI / 2; lens.position.set(0.4, 1.33, -0.02); camBox.add(lens); }
// personajes de la oficina
const plan1 = makeToon({ shirt: GREEN, hair: 0x2b2118, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 }); scene.add(plan1.root);
const plan2 = makeToon({ shirt: 0x3f8f68, hair: 0xb07a44, mustache: true, detail: ['collar', 'tie'], trim: 0xf4f1e8 }); scene.add(plan2.root);
const skeptic = makeToon({ shirt: NAVY, hair: 0x9aa0a8, mustache: true, hat: { type: 'kepi', color: 0x1b2440 }, detail: ['buttons', 'badge', 'belt'] }); scene.add(skeptic.root);
const clerk = makeToon({ shirt: 0x6fbf8f, skin: 0xf6d8bc, hair: 0x6b3a22, detail: ['collar'], trim: 0xffffff }); scene.add(clerk.root); addDress(clerk, 0x6fbf8f); addBun(clerk, 0x6b3a22);
const lens = V(0, 0, 0);
const tickInHand = card([['TEATRO', 1]], 0.26, 0.13, { bg: '#ffd23a' }); scene.add(tickInHand); tickInHand.userData.s0 = 1;

// =====================================================================================
// PLAYA (x = 80): el pescador
// =====================================================================================
backdrop(BX, [[0, '#7fb3e0'], [0.5, '#f3c9a0'], [0.75, '#fbe3b8'], [1, '#fbe3b8']], { sun: [0.3, 0.74, 0.03, '#fff2c2'] });
surface(scene, tex.cobble({ base: '#ead6a4', line: '#d9c089', rows: 10, cols: 8 }, 14, 6), 40, 12, BX, 0.002, 2, true);
const sea2 = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshLambertMaterial({ color: 0x3f86b8 })); sea2.rotation.x = -PI / 2; sea2.position.set(BX, 0.004, -12); sea2.receiveShadow = true; scene.add(sea2);
const foam = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 0.16), basic(0xffffff)); m.rotation.x = -PI / 2; m.position.set(BX, 0.006 + i * 0.001, -3.9 - i * 0.8); scene.add(m); return m; });
const boat = new THREE.Group(); boat.position.set(BX - 2.6, 0, -1.6); boat.rotation.y = 0.3; scene.add(boat);
block(boat, 0x3b82c4, -1.0, 1.0, 0.05, 0.45, -0.35, 0.35, 0.016); block(boat, 0xffffff, -1.0, 1.0, 0.4, 0.5, -0.36, 0.36, 0.012); block(boat, 0xc8443a, -1.02, 1.02, 0.05, 0.14, -0.37, 0.37, 0.01);
block(boat, 0x7a4b2a, -0.04, 0.04, 0.5, 2.2, -0.04, 0.04, 0.01);
{ const net = picture(scene, 0.8, 0.5, BX - 1.4, 0.25, -0.8, (g, W, H) => { g.strokeStyle = '#5a6b78'; g.lineWidth = 4; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * W / 11, 0); g.lineTo(i * W / 11 + 30, H); g.stroke(); g.beginPath(); g.moveTo(0, i * H / 11); g.lineTo(W, i * H / 11 + 10); g.stroke(); } }); net.material.transparent = true; }
const fisher = makeToon({ shirt: 0xe0a030, hair: 0x2b2118, mustache: true, hat: { type: 'boater', color: 0xd9c089, band: 0xc8443a }, detail: ['stripes'] }); scene.add(fisher.root);
k.birds([[BX, 5.2, 0], [BX, 6.0, 6], [MX, 5.6, 3]], -10);
for (const [x, y, s] of [[-3, 6.5, 1.0], [3.5, 7.4, 0.8], [0.6, 8.3, 0.7]]) k.cloud(BX + x, y, -11, s);
const BODY_BEACH = { x: BX + 0.05, y: 0.2, z: 0.4, rx: -0.95 };

// =====================================================================================
// ESPÍAS (x = 100): fotografían las cartas
// =====================================================================================
surface(scene, tex.stripes({ a: '#8c8a9e', b: '#7d7b90', dot: '#6c6a80', n: 6 }, 14, 4), 30, 10, SX, 5, -2.2);
surface(scene, tex.planks({ base: '#6b4a32', line: '#4a3222', n: 6 }, 10, 6), 30, 16, SX, 0.001, 2, true);
k.plane(scene, INK, 30, 0.06, SX, 0.03, -2.19);
block(scene, 0x5a3a22, SX - 0.9, SX + 0.9, 0.78, 0.86, -0.4, 0.4, 0.016);
for (const x of [SX - 0.82, SX + 0.76]) for (const z of [-0.34, 0.28]) block(scene, 0x4a3222, x, x + 0.06, 0, 0.78, z, z + 0.06, 0.01);
const deskLamp = new THREE.Group(); deskLamp.position.set(SX + 0.6, 0.86, -0.25); scene.add(deskLamp);
{ block(deskLamp, 0x2f6a4f, -0.1, 0.1, 0, 0.03, -0.08, 0.08, 0.008); const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 6), INK); arm.position.set(0.05, 0.22, 0); arm.rotation.z = -0.3; deskLamp.add(arm); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.14, 16, 1, true), flat(0x2f6a4f, { side: THREE.DoubleSide })), 0.01); sh.position.set(0.15, 0.45, 0); sh.rotation.z = -0.8; deskLamp.add(sh);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: 0xffe9a3, transparent: true, opacity: 0.3 })); glow.rotation.x = -PI / 2; glow.position.set(0.5, 0.005, 0.1); deskLamp.add(glow); }
painting(scene, 0.7, 0.55, SX + 1.6, 2.3, -2.18, 3);
const spyLetter = card([['GRECIA', 1], ['CERDEÑA', 1]], 0.4, 0.32, { bg: '#ffffff' }); spyLetter.rotation.x = -1.2; spyLetter.position.set(SX + 0.1, 0.875, 0.05); scene.add(spyLetter);
const spyBrief = brief.clone(); spyBrief.position.set(SX - 0.6, 1.0, 0.1); spyBrief.rotation.y = 0.4; scene.add(spyBrief);
const spyCam = new THREE.Group(); scene.add(spyCam);
block(spyCam, 0x23262d, -0.1, 0.1, -0.06, 0.06, -0.05, 0.05, 0.008); { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.07, 12), flat(0x8a8f99)), 0.006); l.rotation.x = PI / 2; l.position.z = 0.08; spyCam.add(l); }
const spies = [0, 1].map(i => makeToon({ shirt: [0x5d636b, 0x4f555c][i], hair: 0x2b2118, hat: { type: 'fedora', color: [0x2b2f3a, 0x3a3f4d][i], band: 0x15171c }, detail: ['collar', 'buttons'], trim: 0x9aa0a8 }));
spies.forEach(s => scene.add(s.root));

// =====================================================================================
// CAMPO (x = 120): el ejército y los tanques
// =====================================================================================
backdrop(CX, [[0, '#8fb8d8'], [0.6, '#d8e4d0'], [1, '#d8e4d0']]);
surface(scene, tex.grass({ base: '#8faa5a', blade: '#768f45', light: '#a8c070' }, 14, 8), 44, 26, CX, 0.001, 0, true);
for (const [x, z, h] of [[-4.5, -5, 2.6], [-2.6, -6.2, 2.2], [3.4, -5.4, 2.8], [5.2, -6.6, 2.0]]) k.tree(CX + x, z, { h, pine: true, leaf: 0x4f7a45 });
for (const [x, y, s] of [[-2.5, 6.4, 1.0], [2.8, 7.2, 0.8]]) k.cloud(CX + x, y, -10, s);
{ const sp = new THREE.Group(); sp.position.set(CX + 2.3, 0, -0.6); scene.add(sp);
  block(sp, 0x7a4b2a, -0.04, 0.04, 0, 1.6, -0.04, 0.04, 0.01);
  const s1 = card([['GRECIA →', 1]], 0.8, 0.22, { bg: '#f3ead2' }); s1.position.set(0.25, 1.45, 0.05); sp.add(s1);
  const s2 = card([['← FRANCIA', 1]], 0.8, 0.22, { bg: '#f3ead2' }); s2.position.set(-0.25, 1.15, 0.05); sp.add(s2); }
function makeTank(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  block(g, GREY_D, -0.95, 0.95, 0.12, 0.42, -0.45, 0.45, 0.016);
  block(g, GREY, -0.85, 0.85, 0.42, 0.68, -0.4, 0.4, 0.016);
  block(g, GREY, -0.35, 0.4, 0.68, 0.95, -0.3, 0.3, 0.016);
  const gun = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 10), flat(GREY_D)), 0.008); gun.rotation.z = PI / 2; gun.position.set(0.85, 0.82, 0); g.add(gun);
  const wheels = []; for (const x of [-0.7, -0.35, 0, 0.35, 0.7]) wheels.push(k.wheel(g, x, 0.2, 0.46, 0.13));
  return { g, wheels };
}
const tank = makeTank(scene); tank.g.position.set(CX + 0.9, 0, -1.3);
const tank2 = makeTank(scene, 0.85); tank2.g.position.set(CX - 2.2, 0, -2.2);
const general = makeToon({ shirt: GREY, hair: 0x9aa0a8, mustache: true, hat: { type: 'kepi', color: GREY_D }, detail: ['buttons', 'badge', 'belt'] }); scene.add(general.root);
const soldiers = Array.from({ length: 6 }, (_, i) => { const s = makeToon({ shirt: GREY, hair: 0x4a3a2a, hat: { type: 'kepi', color: GREY_D }, detail: ['belt'] }); scene.add(s.root); return s; });
const SOLD = [[-1.6, -0.3], [-0.8, -0.3], [0.0, -0.3], [-1.2, -1.0], [-0.4, -1.0], [0.4, -1.0]];
const photos = card([['GRECIA', 1], ['CERDEÑA', 1]], 0.34, 0.26, { bg: '#ffffff' }); scene.add(photos); photos.userData.s0 = 1;

// =====================================================================================
// MAPA (x = 160): la mesa con el Mediterráneo
// =====================================================================================
// (está dentro de la OFICINA, al costado: así la cámara llega con un zoom y no con un corte)
const mapTable = new THREE.Group(); scene.add(mapTable);
block(mapTable, 0x7a4b2a, PX - 1.7, PX + 1.7, 0.8, 0.88, -1.1, 1.1, 0.016);
for (const x of [PX - 1.6, PX + 1.5]) for (const z of [-1.0, 0.95]) block(mapTable, 0x5f3a20, x, x + 0.08, 0, 0.8, z, z + 0.08, 0.01);
// el que maneja el tanque, asomado por la escotilla
const driver = makeToon({ shirt: GREY, hair: 0x4a3a2a, hat: { type: 'kepi', color: GREY_D }, detail: ['collar'], trim: GREY_D }); scene.add(driver.root);
const MAPW = 3.2, MAPH = 2.0;
const mapPic = picture(scene, MAPW, MAPH, PX, 0.885, 0, (g, W, H) => {
  g.fillStyle = '#7fbde0'; g.fillRect(0, 0, W, H);
  const land = (pts, col = '#ead6a4') => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H)); g.closePath(); g.fill(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 4; g.stroke(); };
  land([[0, 0], [0.42, 0], [0.47, 0.18], [0.43, 0.26], [0.38, 0.36], [0.3, 0.32], [0.18, 0.4], [0.12, 0.52], [0, 0.55]]);           // Francia/España
  land([[0.42, 0], [1, 0], [1, 0.34], [0.86, 0.42], [0.8, 0.58], [0.74, 0.64], [0.7, 0.56], [0.74, 0.44], [0.66, 0.36], [0.6, 0.34], [0.55, 0.3], [0.47, 0.18]]);   // Europa central / Balcanes
  land([[0.47, 0.18], [0.52, 0.22], [0.58, 0.36], [0.64, 0.48], [0.66, 0.56], [0.62, 0.58], [0.6, 0.5], [0.55, 0.42], [0.5, 0.32], [0.46, 0.24]]);  // Italia
  land([[0.5, 0.58], [0.6, 0.57], [0.62, 0.62], [0.52, 0.65]]);                                                       // Sicilia
  land([[0.37, 0.4], [0.41, 0.4], [0.41, 0.52], [0.37, 0.52]]);                                                        // Cerdeña
  land([[0, 0.78], [0.5, 0.72], [0.58, 0.78], [0.8, 0.86], [1, 0.84], [1, 1], [0, 1]], '#e9c98a');                      // África
  g.font = '800 46px Montserrat'; g.textAlign = 'center'; g.fillStyle = '#5a3a22';
  g.fillText('GRECIA', W * 0.86, H * 0.52);
  g.font = '800 34px Montserrat'; g.fillText('SICILIA', W * 0.56, H * 0.71);
  g.strokeStyle = '#5a3a22'; g.lineWidth = 14; g.strokeRect(0, 0, W, H);
}, 1024);
mapPic.rotation.x = -PI / 2;
const mp = (u, v, out = V(0, 0, 0)) => out.set(PX - MAPW / 2 + u * MAPW, 0.9, -MAPH / 2 + v * MAPH);
const toyTank = makeTank(scene, 0.17);
const boats = [0, 1, 2, 3].map(i => { const g = new THREE.Group(); scene.add(g); block(g, 0x3b6fb0, -0.1, 0.1, 0, 0.05, -0.04, 0.04, 0.006); block(g, 0xf4f1e8, -0.03, 0.04, 0.05, 0.1, -0.025, 0.025, 0.005); return g; });
const BOAT0 = [[0.42, 0.86], [0.5, 0.9], [0.58, 0.88], [0.66, 0.92]], BOAT1 = [[0.52, 0.65], [0.56, 0.66], [0.6, 0.66], [0.55, 0.63]];
const arrowF = card([['→', 1, '#c8443a']], 0.3, 0.2, { bg: '#7fbde0', border: '#7fbde0' }); arrowF.rotation.x = -PI / 2; scene.add(arrowF);

// =====================================================================================
// TUMBA (x = 200): Huelva
// =====================================================================================
backdrop(TX, [[0, '#6a8fd0'], [0.45, '#f0a58a'], [0.66, '#fbd49a'], [1, '#fbd49a']], { sun: [0.66, 0.64, 0.035, '#fff0b8'] });
surface(scene, tex.cobble({ base: '#d8cfb6', line: '#b3a88a', rows: 8, cols: 6 }, 12, 8), 34, 18, TX, 0.001, 1, true);
surface(scene, tex.bricks({ base: '#f4efe2', mortar: '#d9d2c0', rows: 4, cols: 3 }, 12, 1), 34, 1.3, TX, 0.65, -3.2);
for (const x of [-3.4, -2.2, 2.3, 3.6]) k.tree(TX + x, -3.8, { h: 3.0, pine: true, leaf: 0x3f6f45 });
{ const sea3 = new THREE.Mesh(new THREE.PlaneGeometry(40, 8), new THREE.MeshLambertMaterial({ color: 0x4a86b8 })); sea3.rotation.x = -PI / 2; sea3.position.set(TX, 0.5, -10); scene.add(sea3); }
const stone = new THREE.Group(); stone.position.set(TX, 0, -0.6); scene.add(stone);
block(stone, 0xe9e4d6, -0.55, 0.55, 0, 1.25, -0.1, 0.1, 0.02);
{ const top = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.2, 26, 1, false, 0, PI), flat(0xe9e4d6)), 0.02); top.rotation.set(PI / 2, PI / 2, 0); top.position.y = 1.25; stone.add(top);
  const t = card([['WILLIAM MARTIN', 1], ['1943', 0.7, '#5a5a5a'], ['GLYNDWR MICHAEL', 0.6, '#3a5a8a']], 1.0, 1.05, { bg: '#f6f2e6', border: '#f6f2e6' }); t.position.set(0, 0.72, 0.105); stone.add(t); }
block(scene, 0x8a7a5a, TX - 0.6, TX + 0.6, 0, 0.12, -0.5, 1.6, 0.016);
const flowers = []; for (let i = 0; i < 9; i++) { const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat([0xe8506a, 0xffd23a, 0xffffff][i % 3])), 0.008); f.position.set(TX - 0.4 + (i % 5) * 0.2, 0.18, 0.2 + Math.floor(i / 5) * 0.4); scene.add(f); flowers.push(f); }
const flagG = new THREE.Group(); flagG.position.set(TX - 0.85, 0, -1.1); scene.add(flagG);
block(flagG, 0x7a4b2a, -0.025, 0.025, 0, 2.2, -0.025, 0.025, 0.008);
const flagCloth = picture(flagG, 0.8, 0.5, 0.42, 1.92, 0, (g, W, H) => { g.fillStyle = '#2f4a8a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#ffffff'; g.lineWidth = 34; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke(); g.strokeStyle = '#d63c3c'; g.lineWidth = 12; g.stroke(); g.lineWidth = 60; g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); g.lineWidth = 30; g.strokeStyle = '#d63c3c'; g.stroke(); });
flagCloth.material.side = THREE.DoubleSide;
const guards = [0, 1].map(i => { const s = makeToon({ shirt: 0x5f6f4a, hair: 0x2b2118, hat: { type: 'kepi', color: 0x3f4a32 }, detail: ['buttons', 'belt'] }); scene.add(s.root); return s; });

// =====================================================================================
// POSES
// =====================================================================================
const head = { s0: V(0, 0, 0), s1: V(0, 0, 0), p1: V(0, 0, 0), p2: V(0, 0, 0), sk: V(0, 0, 0), cl: V(0, 0, 0), fi: V(0, 0, 0), sp0: V(0, 0, 0), sp1: V(0, 0, 0), gen: V(0, 0, 0) };

function poseMar(t) {
  const on = t < c[1] || inR(t, c[11], c[12]);
  sub.visible = on; waves.forEach(m => { m.visible = on; }); wake.forEach(m => { m.visible = false; });
  if (!on) { hide(...sailors); return null; }
  const sx = subX(t); sub.position.set(sx, 0.02 * Math.sin(t * 1.6), SUBZ); sub.rotation.z = 0.012 * Math.sin(t * 1.3);
  waves.forEach((m, i) => { const d = m.userData; m.position.set(MX + ((d.x0 + t * d.sp + 12) % 24) - 12, 0.01, d.z); });
  const moving = t >= c[11] && t < sueltT - 0.4;
  if (moving) wake.forEach((m, i) => { const u = (t * 1.6 + i / 8) % 1; m.visible = true; m.position.set(sx - 3.4 - 1.4 * u, 0.05, SUBZ + 0.6 * Math.sin(i * 2.1) * u); m.scale.setScalar(0.6 + 1.4 * u); m.material.opacity = 0.8 * (1 - u); });
  // el muerto: en cubierta, se desliza al agua, flota y se aleja
  const r0 = t < c[1] ? REL0 - 0.55 : REL1;                  // en el cuadro 0 ya va cayendo
  const u = lin(t, r0, r0 + 0.75), fl = Math.max(0, t - (r0 + 0.75));
  const deck = V(sx + 0.25, 0.9, SUBZ + 0.78), water = V(sx + 0.25 + 0.12 * fl, 0.12 + 0.03 * Math.sin(t * 2.2), 0.55 + 0.1 * fl);
  const bp = t < r0 ? deck : deck.clone().lerp(water, smooth(u));
  if (u > 0 && u < 1) bp.y += 0.35 * Math.sin(PI * u);
  poseBody(t, { x: bp.x, y: bp.y, z: bp.z, rx: lerp(-0.45, -1.0, smooth(u)), rz: PI / 2 + lerp(0, 0.05 * Math.sin(t * 1.7), smooth(u)) }, 1);
  splashA(t, r0 + 0.6, water.x - 0.4, water.z, -1, 0.1); splashB(t, r0 + 0.65, water.x + 0.4, water.z, 1, 0.1);
  // los marineros
  sailors.forEach((s, i) => {
    const x = sx + [-0.5, 1.0][i], z = SUBZ + 0.42, push = win(t, r0 - 0.2, r0 + 0.7, 0.2);
    const hx = bp.x + [-0.4, 0.4][i];
    P(s, { x, y: 0.6, z, face: [0.5, -0.4][i], look: t < r0 + 0.5 ? bp : V(bp.x, 0.2, bp.z + 1.5), lean: 0.22 * push, handL: V(hx - 0.1, Math.max(bp.y + 0.2, 0.9), bp.z), handR: V(hx + 0.1, Math.max(bp.y + 0.2, 0.9), bp.z), wL: push, wR: push,
      ...(t < c[1] ? moodAt(t, [[0, 'effort'], [0.6, 'worried']]) : moodAt(t, [[0, 'neutral'], [r0 - 0.3, 'effort'], [r0 + 0.7, 'worried']])) }, t, 1 + i * 2);
    s.head.getWorldPosition(i ? head.s1 : head.s0);
  });
  // maletín encadenado, flotando al lado
  brief.visible = true; beltPt(tmp); brief.position.set(bp.x + 0.75, bp.y - 0.05 + 0.03 * Math.sin(t * 2.6 + 1), bp.z + 0.45); brief.rotation.set(-0.9, 0.2, 0.15 * Math.sin(t * 1.9));
  poseChain(tmp, tmp2.copy(brief.position).add(tmp3.set(0, 0.17, 0)), 0.05);
  return bp;
}

function poseOficina(t) {
  const on = inR(t, c[2], c[11]) || inR(t, c[14], c[16]);
  board.visible = trolley.visible = camBox.visible = on;
  if (!on) { hide(plan1, plan2, skeptic, clerk); idCard.visible = tin.visible = letter.visible = tickInHand.visible = false; return; }
  // el muerto en la mesa (harapos hasta que lo visten; después al tubo)
  const dressK = lin(t, vistT, vistT + 0.35);
  const into = t >= c[10] && t < c[11] ? smooth(lin(t, guarT, tuboT + 0.5)) : 0;
  const inTube = t >= c[10] && t < c[11] && t > tuboT + 0.55;
  if (inTube || (t >= c[14])) { bodyG.visible = false; }
  else {
    const bx = lerp(BODY_TABLE.x, trolley.position.x + 0.05, into), by = lerp(BODY_TABLE.y, 0.98 + 0.06, into) + 0.25 * Math.sin(PI * into);
    poseBody(t, { x: bx, y: by, z: lerp(BODY_TABLE.z, trolley.position.z, into), rx: lerp(BODY_TABLE.rx, -0.2, into) }, t >= c[5] ? (t > vistT + 0.15 ? 1 : 0) : 0);
  }
  dressP(t, vistT + 0.05, BODY_TABLE.x - 0.3, 0.5, 1, 1.0);
  // tablero: cada dato aparece con rebote y se queda
  for (const [n, m] of Object.entries(ITEMS)) S(m, back(lin(t, ITEM_T[n], ITEM_T[n] + 0.3)));
  title.visible = t > vistT;
  // tarjeta de identidad en la mano de plan1
  // lata de veneno
  S(tin, t < c[5] ? popIn(t, venT - 0.15, c[5] + 0.1) : 0);
  // carta del general y maletín sobre la mesa
  const brOn = (t >= malT - 0.25 && t < c[11]) || t >= c[14];
  // planners
  const lookBody = V(BODY_TABLE.x, 1.1, BODY_TABLE.z);
  // plan1 (a la derecha de la mesa)
  const p1x = OX + 1.4;
  let pp1;
  if (t < c[5]) pp1 = { x: p1x, z: 0.15, face: -0.7, look: t < c[3] ? head.sk : lookBody, lean: 0.12 * win(t, c[3], c[5], 0.3), ...moodAt(t, [[0, 'neutral'], [riT, 'worried'], [c[3], 'neutral'], [ahoT, 'effort'], [c[4], 'neutral'], [venT, 'sly']]), handR: talk(t, p1x, 0.15, 1), wR: inR(t, sirveT, c[4] + 1) ? 0.9 : 0 };
  else if (t < c[6]) { const hold = win(t, nomT - 0.1, c[6], 0.2); pp1 = { x: p1x, z: 0.15, face: -0.3, y: hop(t, mayT, 0.12), look: t < nomT ? lookBody : toCam(V(p1x, 1.4, 0)), handR: V(p1x - 0.25, 1.3, 0.6), wR: hold, ...moodAt(t, [[0, 'effort'], [vistT + 0.3, 'happy'], [nomT, 'sly']]) };
    if (hold > 0.01) { plan1.hand(1, tmp); idCard.visible = true; idCard.position.copy(tmp).add(tmp2.set(0.02, 0.2, 0.05)); idCard.rotation.set(0, -0.15, 0.05 * Math.sin(t * 3)); idCard.scale.setScalar(back(lin(t, nomT - 0.1, nomT + 0.2))); } else idCard.visible = false; }
  else if (t < c[10]) { const bx = t < c[9] ? OX + 1.5 : OX + 1.35, bz = t < c[9] ? 0.2 : -0.55; pp1 = { x: bx, z: bz, face: -0.15, look: t < c[9] ? V(OX, 2.2, -2.5) : t < grecT ? V(OX + 0.6, 1.0, 0.4) : toCam(V(bx, 1.4, bz), 4), y: hop(t, bancT + 0.3, 0.1), lean: t >= c[9] ? 0.15 : 0, ...moodAt(t, [[0, 'neutral'], [cartT, 'happy'], [bancT, 'sly'], [c[9], 'effort'], [grecT, 'sly']]), handL: talk(t, bx, bz, -1), wL: t < c[9] ? 0.8 : 0, handR: t >= c[9] ? V(OX + 0.7, 1.15, 0.3) : null, wR: t >= c[9] ? win(t, malT, cerdT + 0.4, 0.25) : 0 }; idCard.visible = false; }
  else if (t < c[11]) { pp1 = { x: p1x, z: 0.15, face: -1.0, look: V(trolley.position.x + 1.1, 1.0, 0.2), lean: 0.1, ...moodAt(t, [[0, 'effort'], [hieloT, 'happy']]), handL: V(OX - 0.4 - 2.2 * into, 1.1, 0.3), wL: win(t, guarT - 0.1, tuboT + 0.6, 0.2) }; }
  else { pp1 = { x: OX + 1.3, z: 0.85, face: -0.5, look: t < cartaST ? V(OX, 2.2, -2.5) : toCam(V(OX + 1.3, 1.4, 0.85), 4), y: hop(t, deud2T, 0.12), ...moodAt(t, [[0, 'neutral'], [deud2T, 'happy'], [c[15], 'sly']]), handR: V(OX + 0.75, 1.8, 0.5), wR: win(t, c[14] + 0.3, c[15] + 0.3, 0.25) }; }
  P(plan1, pp1, t, 4); plan1.head.getWorldPosition(head.p1);
  // plan2 (atrás a la izquierda)
  const p2x = OX - 1.75;
  let pp2;
  if (t < c[10]) pp2 = { x: p2x, z: -0.5, face: 0.6, look: t < c[3] ? head.sk : t < c[6] ? lookBody : V(OX, 2.2, -2.5), ...moodAt(t, [[0, 'neutral'], [riT, 'worried'], [c[3], 'neutral'], [cartT, 'happy'], [deudT, 'sly'], [c[9], 'neutral']]), handL: talk(t, p2x, -0.5, -1, 1), wL: inR(t, c[7], c[9]) ? 0.8 : 0, y: hop(t, entrT + 0.2, 0.1) };
  else if (t < c[11]) pp2 = { x: p2x + 0.1, z: -0.55, face: 0.3, look: V(trolley.position.x + 1.2, 1.0, 0.2), ...moodAt(t, [[0, 'neutral'], [hieloT, 'surprised']]), handR: V(trolley.position.x + 1.3, 1.05, 0.0), wR: win(t, hieloT - 0.2, c[11], 0.2) };
  else pp2 = { x: OX - 1.0, z: -0.6, face: 0.3, look: V(OX, 2.2, -2.5), ...moodAt(t, [[0, 'neutral'], [entr2T, 'happy']]), handL: talk(t, OX - 1.0, -0.6, -1, 1), wL: 0.8 };
  P(plan2, pp2, t, 5); plan2.head.getWorldPosition(head.p2);
  // el oficial que se burla: en la burla y en la analogía (saca un ticket de su propio bolsillo)
  if (inR(t, c[2], c[5])) {
    const x = OX + 2.65, laugh = win(t, riT - 0.1, vamosT + 0.2, 0.2);
    P(skeptic, { x, z: 0.55, face: -0.5, look: t < vamosT ? lookBody : toCam(V(x, 1.4, 0.55)), y: hop(t, riT, 0.12) + hop(t, riT + 0.35, 0.08), lean: -0.12 * laugh, squash: settle(t, riT + 0.4, 0.12) * breathe(t, 6),
      handR: V(x - 0.55, 1.3, 0.75), wR: win(t, vamosT - 0.1, c[3] + 0.4, 0.2), handL: V(x + 0.12, 0.82 + 0.05 * Math.sin(t * 18), 0.8), wL: laugh,
      ...moodAt(t, [[0, 'neutral'], [riT - 0.1, 'happy'], [vamosT, 'sly'], [c[3] + 0.3, 'neutral']]) }, t, 6);
    tickInHand.visible = false;
  } else if (inR(t, c[15], c[16])) {
    const x = OX + 2.1, pull = back(lin(t, falsT - 0.3, falsT + 0.1));
    P(skeptic, { x, z: 0.55, face: -0.15, look: t < falsT ? V(x - 0.3, 0.8, 0.9) : toCam(V(x, 1.4, 0.55)), y: hop(t, tickT, 0.14),
      handL: V(x - 0.3, lerp(0.7, 0.95, pull), 0.88), wL: 1, ...moodAt(t, [[0, 'neutral'], [cualT, 'worried'], [falsT, 'surprised']]) }, t, 6);
    skeptic.hand(0, tmp); tickInHand.visible = true; tickInHand.position.copy(tmp).add(tmp2.set(-0.05, 0.08, 0.05)); tickInHand.rotation.z = 0.1 * Math.sin(t * 5); tickInHand.scale.setScalar(1.8 * Math.max(0.5, pull));
  } else { hide(skeptic); tickInHand.visible = false; }
  skeptic.head.getWorldPosition(head.sk);
  // la secretaria que posa para la foto (es la "novia")
  if (inR(t, c[6], c[7])) {
    const x = OX + 6.4;
    P(clerk, { x, z: -0.9, face: -0.45, look: V(camBox.position.x + 0.4, 1.33, camBox.position.z), y: hop(t, fotoT + 0.1, 0.08), tilt: 0.12, ...moodAt(t, [[0, 'neutral'], [fotoT, 'happy'], [realT, 'sly']]), handL: V(x - 0.15, 1.65, -0.7), wL: win(t, c[6] + 0.2, c[7], 0.3) }, t, 7);
    clerk.head.getWorldPosition(head.cl);
  } else hide(clerk);
  // carta del general: entra al maletín (que queda en la mesa, frente al muerto)
  if (brOn) {
    brief.visible = true; brief.position.set(OX + 0.65, TABLE.y + 0.14, 0.42); brief.rotation.set(-0.25, -0.2, 0);
    if (t >= c[10] && t < c[11]) { brief.position.x = lerp(OX + 0.65, trolley.position.x + 1.2, into); brief.visible = !inTube; }
    const li = t < c[14] ? lin(t, grecT - 0.2, grecT + 0.3) : 1, inside = t < c[14] ? smooth(lin(t, cerdT + 0.35, cerdT + 0.9)) : 1;
    letter.visible = t < c[10] && li > 0; S(letter, back(li) * (1 - inside));
    letter.position.set(OX + 0.65, TABLE.y + 0.55 - 0.3 * inside, 0.5); letter.rotation.set(-0.1, -0.15, 0.05 * Math.sin(t * 2));
    if (bodyG.visible && uni.root.visible) { beltPt(tmp); poseChain(tmp, tmp2.copy(brief.position).add(tmp3.set(0, 0.17, 0)), 0.05, t > malT + 0.2); }
    else poseChain(tmp, tmp, 0, false);
  } else if (t >= c[2] && t < c[11]) { brief.visible = false; letter.visible = false; poseChain(tmp, tmp, 0, false); }
  // el tubo: la tapa se cierra y sale niebla de hielo seco
  const close = prog(t, tuboT + 0.45, tuboT + 0.85);
  canOff.lid.rotation.z = t >= c[10] && t < c[11] ? lerp(-1.6, 0, close) : -1.6;
  canOff.frost.forEach((f, i) => { const s = t >= c[10] && t < c[11] ? back(lin(t, hieloT + 0.05 * i, hieloT + 0.3 + 0.05 * i)) : 0; f.visible = s > 0.01; f.scale.setScalar(Math.max(s, 0.001)); });
  mistA(t, hieloT + 0.1, trolley.position.x + 1.3, 0.5, 1, 1.0); mistB(t, hieloT + 0.6, trolley.position.x - 0.6, 0.5, -1, 1.2);
  lamps.forEach((g, i) => { g.rotation.z = 0.04 * Math.sin(t * 1.3 + i); });
}

function posePlaya(t) {
  const on = inR(t, c[12], spyT - 0.15);
  if (!on) { hide(fisher); return; }
  foam.forEach((m, i) => { m.position.z = -3.9 - i * 0.8 + 0.35 * Math.sin(t * 1.4 + i); });
  poseBody(t, BODY_BEACH, 1);
  brief.visible = true; brief.position.set(BX + 0.95, 0.12, 0.95); brief.rotation.set(-1.3, 0, 0.3);
  beltPt(tmp); poseChain(tmp, tmp2.copy(brief.position).add(tmp3.set(0, 0.05, -0.15)), 0.02);
  const arr = encT + 0.1;
  let fp;
  if (t < arr) fp = { ...go(t, c[12] - 0.1, arr, BX - 2.6, BX - 0.9, 0.46), z: 0.9, mood: 'neutral' };
  else fp = { x: BX - 0.9, z: 0.9, face: 0.7, look: t < arr + 0.6 ? V(BX, 0.4, 0.5) : toCam(V(BX - 0.9, 1.4, 0.9)), y: hop(t, arr + 0.05, 0.25), squash: settle(t, arr + 0.4, 0.14) * breathe(t, 8), lean: -0.15,
    handL: V(BX - 1.15, 1.5, 1.2), handR: V(BX - 0.6, 1.5, 1.2), wL: back(lin(t, arr, arr + 0.25)), wR: back(lin(t, arr, arr + 0.25)), ...moodAt(t, [[0, 'surprised'], [arr + 0.8, 'worried']]) };
  P(fisher, fp, t, 8); fisher.head.getWorldPosition(head.fi);
  dustF(t, arr, BX - 0.9, 0.9, -1);
}

function poseEspias(t) {
  const on = inR(t, spyT - 0.15, c[13]);
  spyCam.visible = on;
  if (!on) { hide(...spies); return; }
  const shots3 = [fotgT, fotgT + 0.7, fotgT + 1.4];
  const snap = shots3.reduce((a, s) => Math.max(a, win(t, s - 0.05, s + 0.2, 0.06)), 0);
  P(spies[0], { x: SX - 0.42, z: -0.8, face: 0.25, look: t < fotgT + 0.9 ? V(SX + 0.1, 1.1, 0.4) : toCam(V(SX - 0.42, 1.4, -0.8), 4), lean: 0.22, handL: V(SX - 0.32, 0.96, -0.3), handR: V(SX - 0.12, 0.96, -0.3), wL: 1, wR: 1, ...moodAt(t, [[0, 'sly'], [fotgT, 'effort']]) }, t, 9);
  spies[0].hand(0, tmp); spies[0].hand(1, tmp2); spyCam.position.copy(tmp).lerp(tmp2, 0.5).add(tmp3.set(0, 0.05, 0.03)); spyCam.lookAt(SX + 0.1, 0.9, 0.05);
  spies[0].head.getWorldPosition(head.sp0);
  P(spies[1], { x: SX + 0.5, z: -0.8, face: -0.2, look: t < fotgT ? head.sp0 : toCam(V(SX + 0.5, 1.4, -0.8), 4), handR: V(SX + 0.15, 1.0, -0.15), wR: 0.9, ...moodAt(t, [[0, 'sly'], [fotgT + 0.3, 'happy']]) }, t, 10);
  spies[1].head.getWorldPosition(head.sp1);
  k.glyphAt(flashG, spyCam.position, 0.15, -0.05, snap * 0.6, t * 3);
}

function poseCampo(t) {
  const on = inR(t, c[1], c[2]) || inR(t, c[13], c[14]);
  tank.g.visible = tank2.g.visible = on; photos.visible = false;
  if (!on) { hide(general, driver, ...soldiers); return; }
  const go1 = t >= c[13] ? smooth(lin(t, tanqT, tanqT + 2.2)) : 0;
  const tx = CX + 0.9 + 4.5 * go1;
  tank.g.position.set(tx, 0.015 * Math.sin(t * 30) * (go1 > 0 && go1 < 1 ? 1 : 0.3), -1.3); tank.wheels.forEach(w => { w.rotation.z = -(tx - CX) / 0.13; });
  const go2 = t >= c[13] ? smooth(lin(t, franT, franT + 2.0)) : 0;
  const tx2 = CX - 2.2 + 5.5 * go2; tank2.g.position.set(tx2, 0, -2.2); tank2.wheels.forEach(w => { w.rotation.z = -(tx2 - CX) / 0.13; });
  if (go1 > 0 && go1 < 1) dustT(t, tanqT + 0.1, tx - 1.0, -0.8, -1);
  soldiers.forEach((s, i) => {
    const [dx, dz] = SOLD[i], x = CX + dx - 0.6, z = dz + 0.2;
    if (t < c[2]) P(s, { x, z, face: 0.15, look: toCam(V(x, 1.4, z), 5), y: hop(t, ejT + 0.05 * i, 0.1), handR: V(x + 0.2, 1.62, z + 0.2), wR: win(t, ejT, c[2], 0.2) * 0.9, mood: 'neutral' }, t, 11 + i);   // saludan
    else { const run = t > grec2T - 0.2; P(s, run ? { ...go(t, grec2T - 0.2 + 0.08 * i, grec2T + 1.6, x, x + 4.2, 0.6), z } : { x, z, face: 0.3, look: head.gen, mood: 'surprised' }, t, 11 + i); }
  });
  const gx = CX - 0.3, gz = 0.8;
  const reading = t >= c[13];
  P(general, { x: gx, z: gz, face: reading ? 0.1 : 0.3, look: reading ? (t < creeT ? V(gx + 0.3, 1.2, gz + 0.5) : toCam(V(gx, 1.4, gz))) : toCam(V(gx, 1.4, gz)), y: hop(t, creeT, 0.18), squash: settle(t, creeT + 0.4, 0.14) * breathe(t, 17),
    handR: reading ? (t < tanqT ? V(gx + 0.48, 1.12, gz + 0.3) : V(gx + 0.6, 1.55, gz + 0.2)) : talk(t, gx, gz, 1, 2), wR: 1,
    handL: null, wL: 0,
    ...(reading ? moodAt(t, [[0, 'neutral'], [creeT - 0.2, 'surprised'], [tanqT, 'angry']]) : { mood: 'angry' }) }, t, 17);
  general.head.getWorldPosition(head.gen);
  { const dx = tank.g.position.x - 0.05, wave = t >= c[13] ? win(t, tanqT - 0.2, c[14], 0.2) : 0;     // el que maneja, asomado por la escotilla
    P(driver, { x: dx, y: 0.3, z: -1.3, face: 0.35, look: toCam(V(dx, 1.6, -1.3), 4), crouch: 0.4, handR: V(dx + 0.3, 2.05 + 0.08 * Math.sin(t * 12), -1.0), wR: wave, handL: V(dx - 0.25, 1.25, -1.0), wL: 0.6,
      ...(t >= c[13] ? moodAt(t, [[0, 'neutral'], [tanqT, 'effort'], [tanqT + 0.6, 'happy']]) : { mood: 'neutral' }) }, t, 18); }
  if (reading && t < tanqT + 0.1) { general.hand(1, tmp); photos.visible = true; photos.position.copy(tmp).add(tmp3.set(0, 0.12, 0.06)); photos.rotation.set(-0.2, 0, 0.04 * Math.sin(t * 4)); photos.scale.setScalar(1); }
}

function poseMapa(t) {
  const on = inR(t, c[16], c[17]);
  mapPic.visible = mapTable.visible = on; toyTank.g.visible = on; arrowF.visible = on; boats.forEach(b => { b.visible = on; });
  if (!on) return;
  mp(0.84, 0.44, toyTank.g.position); toyTank.g.position.y = 0.9 + 0.02 * Math.abs(Math.sin(t * 6)); toyTank.g.rotation.y = 0.2 * Math.sin(t * 1.5);
  arrowF.position.copy(mp(0.72, 0.36)).setY(0.895); arrowF.rotation.z = -0.4; S(arrowF, 1);
  const u = smooth(lin(t, desT - 0.3, sicT + 0.4));
  boats.forEach((b, i) => { const a = BOAT0[i], z = BOAT1[i]; mp(lerp(a[0], z[0], u), lerp(a[1], z[1], u), b.position); b.position.y = 0.895 + 0.01 * Math.sin(t * 8 + i); b.rotation.y = PI / 2 + 0.1 * Math.sin(t * 3 + i); });
  // los dos del plan, mirando el mapa desde atrás
  P(plan1, { x: PX + 0.6, z: -1.5, face: -0.2, look: t < sicT ? mp(0.55, 0.65) : toCam(V(PX + 0.6, 1.4, -1.5), 4), y: hop(t, sicT + 0.1, 0.16), ...moodAt(t, [[0, 'neutral'], [sicT, 'happy']]), handR: V(PX + 0.25, 1.05, -0.9), wR: win(t, desT, END, 0.3) }, t, 4);
  P(plan2, { x: PX - 0.6, z: -1.5, face: 0.25, look: t < sicT ? mp(0.84, 0.44) : toCam(V(PX - 0.6, 1.4, -1.5), 4), ...moodAt(t, [[0, 'neutral'], [pesoT, 'worried'], [sicT, 'happy']]), handL: talk(t, PX - 0.6, -1.5, -1, 1), wL: 0.7 }, t, 5);
}

function poseTumba(t) {
  const on = t >= c[17];
  stone.visible = flagG.visible = on;
  if (!on) { hide(...guards); return; }
  flagCloth.rotation.y = 0.15 * Math.sin(t * 3); flagCloth.scale.x = 1 + 0.05 * Math.sin(t * 5);
  flowers.forEach((f, i) => { const s = back(lin(t, c[17] + 0.1 + 0.07 * i, c[17] + 0.35 + 0.07 * i)); f.visible = s > 0.01; f.scale.setScalar(Math.max(s, 0.001)); });
  guards.forEach((g, i) => { const x = TX + [-0.7, 0.7][i]; const sal = back(lin(t, honT - 0.2 + 0.1 * i, honT + 0.15 + 0.1 * i)); P(g, { x, z: 0.6, face: [0.3, -0.3][i], look: V(TX, 1.0, -0.6), handR: V(x + [0.12, -0.05][i], 1.66, 0.45), wR: sal, squash: settle(t, honT + 0.2, 0.08) * breathe(t, i), mood: 'neutral' }, t, 20 + i); });
}

// ---------- cámara ----------
k.shots([
  // MAR: cuadro 0, el muerto cae al agua
  { t: 0, pos: [MX + 0.3, 1.6, 6.0], look: [MX + 0.3, 1.15, -0.3] },
  { t: maleT - 0.25, pos: [MX + 0.35, 4.0, 1.45], look: [MX + 0.35, 0.1, 1.0] },
  { t: cintT + 0.1, pos: [MX + 0.35, 1.1, 3.8], look: [MX + 0.35, 0.5, 0.3] },
  // CAMPO: el ejército
  { t: c[1], pos: [CX - 0.6, 1.5, 4.4], look: [CX - 0.6, 1.25, 0], cut: true },
  { t: ejT - 0.15, pos: [CX - 0.3, 2.4, 8.2], look: [CX - 0.3, 1.3, -1] },
  // OFICINA: la burla
  { t: c[2], pos: [OX + 1.6, 1.6, 5.6], look: [OX + 1.6, 1.2, 0], cut: true },
  { t: vamosT - 0.1, pos: [OX + 2.05, 1.5, 4.6], look: [OX + 2.05, 1.3, 0.4] },
  { t: muertoT - 0.05, pos: [OX - 0.15, 1.8, 4.6], look: [OX - 0.15, 1.1, 0] },
  { t: c[3] + 0.05, pos: [OX + 0.9, 1.6, 4.4], look: [OX + 0.9, 1.25, 0] },
  { t: ahoT - 0.2, pos: [OX - 0.2, 1.55, 2.9], look: [OX - 0.2, 1.1, 0] },
  { t: c[4], pos: [OX - 0.3, 1.7, 4.6], look: [OX - 0.3, 1.15, -0.2] },
  { t: venT - 0.2, pos: [OX + 0.25, 1.6, 3.8], look: [OX + 0.25, 1.0, 0.3] },
  { t: c[5], pos: [OX + 0.3, 1.8, 4.6], look: [OX + 0.3, 1.2, 0] },
  { t: vistT + 1.1, pos: [OX - 0.3, 1.5, 3.2], look: [OX - 0.3, 1.1, 0.1] },
  { t: nomT - 0.2, pos: [OX + 1.3, 1.6, 3.4], look: [OX + 1.3, 1.45, 0.3] },
  // la foto
  { t: c[6], pos: [OX + 6.0, 1.5, 4.8], look: [OX + 6.0, 1.3, -0.3] },
  { t: fotoT + 0.25, pos: [OX + 6.25, 1.6, 2.6], look: [OX + 6.25, 1.4, -0.8] },
  { t: realT - 0.1, pos: [OX, 2.4, 3.3], look: [OX, 2.4, -2.5] },
  // el tablero se llena
  { t: c[7], pos: [OX + 0.1, 2.35, 2.9], look: [OX + 0.1, 2.4, -2.5] },
  { t: reciT - 0.1, pos: [OX - 0.25, 2.3, 1.6], look: [OX - 0.25, 2.3, -2.5] },
  { t: entrT - 0.1, pos: [OX + 0.25, 2.25, 1.5], look: [OX + 0.25, 2.25, -2.5] },
  { t: c[8], pos: [OX, 2.3, 2.9], look: [OX, 2.3, -2.5] },
  { t: deudT - 0.1, pos: [OX - 0.2, 1.85, 1.6], look: [OX - 0.25, 1.85, -2.5] },
  // el maletín y la carta
  { t: c[9], pos: [OX + 0.35, 2.2, 5.6], look: [OX + 0.35, 1.1, 0] },
  { t: genT - 0.1, pos: [OX + 1.0, 1.45, 2.9], look: [OX + 1.0, 1.2, 0.2] },
  { t: cerdT + 0.3, pos: [OX + 0.2, 1.7, 4.4], look: [OX + 0.2, 1.1, 0] },
  // el tubo
  { t: c[10], pos: [OX - 2.0, 1.7, 5.4], look: [OX - 2.0, 1.1, 0] },
  { t: guarT - 0.1, pos: [OX - 3.0, 1.6, 5.0], look: [OX - 3.0, 1.1, 0], glide: true },
  { t: hieloT - 0.15, pos: [OX - 3.4, 1.4, 3.9], look: [OX - 3.4, 1.0, 0.2] },
  // MAR: el submarino y la suelta
  { t: c[11], pos: [MX - 4.3, 2.2, 8.2], look: [MX - 4.3, 1.0, -1], cut: true },
  { t: espT, pos: [subX(espT) + 0.1, 2.2, 7.8], look: [subX(espT) + 0.1, 1.0, -1], glide: true },
  { t: madT - 0.1, pos: [MX + 0.4, 1.7, 4.6], look: [MX + 0.4, 1.1, -0.6] },
  { t: sueltT - 0.15, pos: [MX + 0.3, 1.6, 6.0], look: [MX + 0.3, 1.15, -0.3] },
  // PLAYA
  { t: c[12], pos: [BX - 0.3, 1.6, 6.2], look: [BX - 0.3, 0.9, 0], cut: true },
  { t: encT + 0.1, pos: [BX - 0.5, 1.5, 5.1], look: [BX - 0.5, 0.95, 0.4] },
  // ESPÍAS
  { t: spyT - 0.15, pos: [SX, 1.65, 4.0], look: [SX, 1.2, -0.3], cut: true },
  { t: fotgT + 0.4, pos: [SX + 0.05, 1.55, 3.8], look: [SX + 0.05, 1.15, -0.3] },
  // CAMPO: se lo cree
  { t: c[13], pos: [CX - 0.15, 1.55, 4.4], look: [CX - 0.15, 1.25, 0.6], cut: true },
  { t: creeT - 0.05, pos: [CX - 0.15, 1.5, 3.9], look: [CX - 0.15, 1.35, 0.8] },
  { t: tanqT - 0.1, pos: [CX + 1.5, 1.75, 4.6], look: [CX + 1.5, 1.25, -1.3] },
  { t: grec2T - 0.4, pos: [CX + 3.6, 1.75, 4.6], look: [CX + 3.6, 1.25, -1.3], glide: true },
  // OFICINA: el porqué
  { t: c[14], pos: [OX, 2.3, 3.2], look: [OX, 2.3, -2.5], cut: true },
  { t: deud2T - 0.15, pos: [OX - 0.25, 1.85, 1.5], look: [OX - 0.25, 1.85, -2.5] },
  { t: entr2T - 0.1, pos: [OX + 0.3, 2.2, 1.5], look: [OX + 0.3, 2.2, -2.5], glide: true },
  { t: c[15], pos: [OX + 2.1, 1.5, 3.6], look: [OX + 2.1, 1.2, 0.4] },
  { t: falsT - 0.1, pos: [OX + 2.05, 1.5, 4.2], look: [OX + 2.05, 1.3, 0.6] },
  // MAPA
  { t: c[16], pos: [PX, 2.9, 3.7], look: [PX, 1.15, -0.5] },
  { t: desT - 0.1, pos: [PX + 0.2, 2.6, 2.0], look: [PX + 0.2, 0.9, -0.2] },
  { t: sicT - 0.15, pos: [PX + 0.15, 3.6, 2.0], look: [PX + 0.15, 0.9, 0.7] },
  // TUMBA
  { t: c[17], pos: [TX, 1.6, 6.2], look: [TX, 1.1, -0.4], cut: true },
  { t: honT - 0.15, pos: [TX, 1.45, 5.3], look: [TX, 1.1, -0.4] },
]);

// ---------- carteles (4 grandes) ----------
tag({ text: 'El muerto', big: true, off: [540, 200], from: -0.4, to: c[1] - 0.1 }); tag({ text: 'del maletín', big: true, off: [540, 295], from: -0.4, to: c[1] - 0.1 });
tag({ text: 'Grecia y Cerdeña', big: true, off: BIG, from: grecT - 0.05, to: c[10] - 0.1 });
tag({ text: '¡Tanques a Grecia!', big: true, off: BIG, from: tanqT, to: c[14] - 0.1 });
tag({ text: 'Sicilia, julio de 1943', big: true, off: [540, 330], from: sicT, to: c[17] - 0.05 });
tag({ text: 'Huelva', at: () => tmp3.set(BX + 0.2, 0.3, 0.4), off: [-120, -330], from: c[12] + 0.3, to: spyT - 0.2 });
tag({ text: 'Espías alemanes', at: () => head.sp1, off: [-170, -300], from: spyT + 0.1, to: c[13] - 0.1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.45); sfx(0.15, 'splash', 0.6);
sfx(cintT, 'clang', 0.35);
sfx(riT, 'pop', 0.6);
sfx(venT, 'tap', 0.6);
sfx(vistT + 0.05, 'puff', 0.6);
sfx(nomT, 'tap', 0.6);
sfx(fotoT + 0.1, 'tap', 0.7);
for (const n of ['love1', 'love2', 'ring', 'tickets', 'tickets2', 'bank', 'photo']) sfx(ITEM_T[n], 'tap', 0.45);
sfx(grecT - 0.05, 'riser_to', 0.9); sfx(grecT, 'boom', 0.4);
sfx(malT + 0.2, 'clang', 0.5);
sfx(tuboT + 0.85, 'clang', 0.6); sfx(hieloT, 'hiss', 0.6);
sfx(REL1 + 0.6, 'splash', 0.7);
sfx(encT + 0.1, 'pop', 0.6);
[fotgT, fotgT + 0.7, fotgT + 1.4].forEach(s => sfx(s, 'tap', 0.7));
sfx(yT, 'riser_to', 1); sfx(yT, 'boom', 0.5);
sfx(tanqT + 0.1, 'roll', 0.7);
sfx(falsT, 'pop', 0.6);
sfx(sicT, 'riser_to', 0.8); sfx(sicT, 'boom', 0.35);
sfx(honT, 'thud', 0.4);

// ---------- cuadro ----------
k.follow(t => t < c[1] || inR(t, c[11], c[12]) ? bodyG.position : t < c[2] ? head.gen : t < c[12] ? head.p1 : t < spyT ? head.fi : t < c[13] ? head.sp0 : t < c[14] ? head.gen : t < c[16] ? head.p1 : t < c[17] ? head.p1 : stone.position);
k.run(t => {
  bodyG.visible = false; brief.visible = false; poseChain(tmp, tmp, 0, false);
  poseMar(t); poseOficina(t); posePlaya(t); poseEspias(t); poseCampo(t); poseMapa(t); poseTumba(t);
  if (inR(t, c[2], c[5])) poseOficina(t);                 // segunda pasada: las cabezas ya ubicadas para mirarse
  if (!inR(t, c[2], c[11]) && !inR(t, c[14], c[16]) && !inR(t, c[16], c[17])) hide(plan1, plan2);
  if (inR(t, c[16], c[17])) { /* plan1/plan2 ya posados en el mapa */ }
  // signos
  k.glyphAt(qMark, head.sk, 0.42, 0.25, inR(t, vamosT, c[3] + 0.2) ? popIn(t, vamosT + 0.2, c[3] + 0.2) : 0, 0.15 * Math.sin(t * 5));
  k.glyphAt(bang, head.fi, 0.34, 0.26, inR(t, encT, spyT - 0.15) ? popIn(t, encT + 0.1, spyT - 0.15) : 0, 0.1 * Math.sin(t * 7));
  k.glyphAt(bang2, head.gen, 0.38, 0.32, inR(t, creeT - 0.1, c[14]) ? popIn(t, creeT, c[14]) : 0, 0.1 * Math.sin(t * 7));
  k.glyphAt(bang3, head.sk, 0.3, 0.3, inR(t, falsT, c[16]) ? popIn(t, falsT + 0.05, c[16]) : 0, 0.1 * Math.sin(t * 7));
  hearts.forEach((m, i) => { const on = inR(t, c[6], realT); k.glyphAt(m, head.cl, [-0.36, 0.36][i], 0.35 + 0.1 * Math.sin(t * 3 + i), on ? popIn(t, fotoT + 0.2 + 0.15 * i, c[7]) : 0, 0.2 * Math.sin(t * 2 + i)); });
  const spOn = inR(t, vistT, vistT + 1.2) ? popIn(t, vistT + 0.1, vistT + 1.2) : inR(t, sicT, c[17]) ? popIn(t, sicT + 0.1, c[17]) : 0;
  const spAt = t < c[16] ? tmp.set(BODY_TABLE.x, BODY_TABLE.y + 0.3, BODY_TABLE.z) : mp(0.56, 0.62, tmp);
  sparks.forEach((m, i) => k.glyphAt(m, spAt, [-0.8, 0.8, -0.5, 0.6][i] * (t < c[16] ? 1 : 0.5), [0.3, 0.35, -0.15, -0.1][i] * (t < c[16] ? 1 : 0.5), spOn * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.7)), t * 1.5 + i));
  sweat.forEach((m, i) => { const on = inR(t, c[3], c[4]) && t > ahoT - 0.3, u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(head.p1.x + s * (0.3 + 0.2 * u), head.p1.y + 0.15 + 0.25 * u - 0.5 * u * u, head.p1.z + 0.3); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
});
