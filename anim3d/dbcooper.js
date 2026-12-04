// Episodio (misterios): D. B. Cooper (24-nov-1971). Un hombre secuestra un avión con una "bomba" en un maletín, cobra 200.000 dólares
// y cuatro paracaídas y se tira de noche. Nunca lo encontraron; en 1980 un nene halló parte del dinero y en 2016 el FBI cerró la investigación activa.
// Decorados lado a lado en x:
//   0 AVIÓN en el aire (cola con la puerta trasera abierta, luna, nubes)   40 CABINA (última fila, la azafata)
//   80 PISTA (avión estacionado, escalera, paracaídas)                     120 BOSQUE de noche (agentes con linternas)
//   160 RÍO de día (el nene y los billetes)                                200 REDACCIÓN (pasaje "Dan", titular "D. B.")
//   240 OFICINA del FBI (expediente sin resolver)
//
// LISTA DE TOMAS (una cada 1,5-2 s, con su acción) - al pie, en k.shots, con los mismos tiempos.
//  A1 0-6,7   0.0 general: el hombre ENTERO y centrado en la puerta trasera, con paracaídas y bolsa, lluvia  1.3 contrapicado con luna
//             2.3 primer plano: anteojos oscuros, viento  3.2 la bolsa de dinero  4.55 general desde lejos (cartel) 5.6 se acerca a la puerta
//  C  6,7-16,5 cabina: 6.7 el hombre sentado  7.6 el pasaje (detalle)  8.4 la fila entera  9.3 contrapicado  9.9 despegue: ventanillas
//             10.9 le da la nota a la azafata  12.0 ella lee: cara  13.0 él: primer plano  13.9 el maletín cerrado  14.9 pide  15.8 ella asiente
//  P  16,5-23,3 pista: 16.5 los cuatro paracaídas  17.5 general  18.3 bajan los pasajeros  19.3 felices  20.3 suben la bolsa  21.0 él la recibe
//             21.6 primer plano (gancho: lo más raro)  22.5 contrapicado, se pone el paracaídas
//  A2 23,3-29,1 23.3 el avión despega  24.4 él en la puerta  25.2 se abre la escalera  26.2 primer plano  27.1 general con luna  28.0 salta  28.5 cae entre las nubes
//  B  29,1-33,1 bosque: 29.1 los agentes con linternas  30.0 medio  31.1 primer plano  31.9 contrapicado a los árboles  32.6 general
//  R  33,1-41,2 río: 33.1 general  34.1 el nene cava  35.2 los tres paquetes  36.3 los levanta  37.5 su cara  38.3 con la mamá  39.2 general vacío  40.2 su cara
//  N  41,2-47,2 redacción: 41.2 afiche con "?"  42.3 el periodista  43.5 el pasaje  44.5 la máquina  45.3 el error  46.0 el titular  46.7 su cara
//  O  47,2-51,9 FBI: 47.2 general  48.2 el agente y el expediente  49.1 su cara  49.8 sello "sin resolver"  50.7 estantes
//  A3 51,9-57,1 igual que el cuadro 0: 51.9 general  52.7 en la puerta  53.2 salta  53.9 cae  54.9 general  55.9 más lejos
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { gradientTex } from '/lib/kit.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, tree } from '/lib/decor.js';

const NIGHT = [[0, '#080c26'], [0.5, '#17245a'], [1, '#34457a']];
const DAYSKY = [[0, '#5fb0ea'], [0.55, '#bfe6f7'], [1, '#fdf3d6']];
const INSIDE = [[0, '#2b2f40'], [1, '#3a3f52']];
const k = await setup('dbcooper', { sky: NIGHT, light: { ambient: 1.55, sun: 0.95 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xc4d4ff);
const SKY_N = scene.background, SKY_D = gradientTex(DAYSKY), SKY_I = gradientTex(INSIDE);
const AX = 0, CX = 40, PX = 80, BX = 120, RX = 160, NX = 200, OX = 240;

// ---------------- tiempos ----------------
const T = {
  efectivo: at('efectivo', c[2]), fila: at('ultima', c[2]),
  nota: at('nota', c[3]), azaf: at('azafata', c[3]), bomba: at('bomba', c[3]), malet: at('maletin', c[3]),
  dosc: at('doscientos', c[4]), cuatro: at('cuatro', c[4]),
  solt: at('soltaron', c[5]), pas: at('pasajeros', c[5]), entreg: at('entregaron', c[5]),
  raro: at('raro', c[6]),
  nuevo: at('nuevo', c[7]), escal: at('escalera', c[7]), abierta: at('abierta', c[7]), plena: at('plena', c[7]), tiro: at('tiro', c[7]),
  busc: at('buscaron', c[8]), rastro: at('rastro', c[8]),
  nene: at('nene', c[9]), tres: at('tres', c[9]), bill: at('billetes', c[9]), rio: at('rio', c[9]),
  resc: at('rescate', c[10]), resto: at('resto', c[10]), nunca: at('nunca', c[10]),
  nombre: at('nombre', c[11]), pasaje: at('pasaje', c[11]), dan: at('dan', c[11]), error: at('error', c[11]), prensa: at('prensa', c[11]), conv: at('convirtio', c[11]),
  fbi: at('fbi', c[12]), inv: at('investigar', c[12]), sin: at('sin', c[12]),
  tiro3: at('tiro', c[13]), nadie: at('nadie', c[13]), cayo: at('cayo', c[13]),
};
T.db = T.conv + 0.5;
const CUT = { cab: c[2], pista: T.cuatro - 0.12, av2: c[7], bos: c[8], rio: c[9], red: c[11], ofi: c[12], av3: c[13] };
const segOf = t => t < CUT.cab ? 'A' : t < CUT.pista ? 'C' : t < CUT.av2 ? 'P' : t < CUT.bos ? 'A' : t < CUT.rio ? 'B' : t < CUT.red ? 'R' : t < CUT.ofi ? 'N' : t < CUT.av3 ? 'O' : 'A';
const JUMP2 = T.tiro - 0.28, JUMP3 = T.tiro3 - 0.28;

// ---------------- utilidades ----------------
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const hv = V(0, 0, 0), hv2 = V(0, 0, 0);
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = cvTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.5) { return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); }
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const G = (m, pos, dx, dy, kk, spin = 0) => { if (kk > 0.01) k.glyphAt(m, pos, dx, dy, kk, spin); else m.visible = false; };
const ease = u => u * u * (3 - 2 * u);
const add = (g, m, x, y, z) => { m.position.set(x, y, z); g.add(m); return m; };
function moon(x, y, z, r = 2.0) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 36), basic(0xf4f0d8)); m.position.set(x, y, z); scene.add(m);
  const crat = new THREE.Mesh(new THREE.CircleGeometry(r * 0.22, 20), basic(0xdad5b8)); crat.position.set(x + r * 0.3, y + r * 0.2, z + 0.01); scene.add(crat);
  const g = glowMesh(0xaecbff, r * 5, 0.35); g.position.set(x, y, z + 0.02); scene.add(g);
}
function stars(cx, z, n = 38) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.04 + rnd() * 0.05, 6), basic(0xfff6d8)); m.position.set(cx - 16 + rnd() * 32, 2.5 + rnd() * 12, z); scene.add(m); } }
function nightCloud(x, y, z, s, col = 0x3b4a82) { const g = k.cloud(x, y, z, s); g.children.forEach(m => m.material.color.set(col)); return g; }
function rod(parent, a, b, r, color) {
  const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), flat(color));
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); parent.add(m); return m;
}
const bundle = (g, x, y, z) => { const b = new THREE.Group(); b.position.set(x, y, z); g.add(b); block(b, 0x6fbf6e, -0.11, 0.11, 0, 0.07, 0.07, -0.07, 0.012); block(b, 0xf4f1e8, -0.025, 0.025, -0.005, 0.075, 0.075, -0.075, 0.008); return b; };
/** Lluvia fina: rayitas inclinadas que caen alrededor de un centro. */
const rainDrops = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.42), new THREE.MeshBasicMaterial({ color: 0xbcd4ff, transparent: true, opacity: 0.45, depthWrite: false })); m.rotation.z = 0.28; scene.add(m); m.userData = { a: rnd(), b: rnd(), z: -0.3 + rnd() * 2.6 }; return m; });
const rainNear = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.9), new THREE.MeshBasicMaterial({ color: 0xd4e4ff, transparent: true, opacity: 0.5, depthWrite: false })); m.rotation.z = 0.28; scene.add(m); m.userData = { a: rnd(), b: rnd() }; return m; });
function rain(t, cx, on) {
  rainNear.forEach(m => { m.visible = on && cx === 0; if (!m.visible) return; const u = m.userData, f = (t * 2.2 + u.a * 3) % 1; m.position.set(cx + (u.b - 0.5) * 3.6 - 1.2 * f, 4.5 - 6.5 * f, 3.4 + u.a); }); rainDrops.forEach((m, i) => { m.visible = on; if (!on) return; const u = m.userData, f = (t * 1.5 + u.a * 3) % 1; m.position.set(cx + (u.b - 0.5) * 7 - 2.0 * f, 7.5 - 10.5 * f, u.z); }); }
/** Rayas de velocidad (viento) que cruzan de derecha a izquierda: el avión va rápido. */
const wind = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6 + rnd() * 1.4, 0.03), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.35 })); m.userData = { y: -2 + rnd() * 9, z: i % 2 ? 0.9 + rnd() * 0.8 : -3.3 + rnd() * 1.0, a: rnd(), s: 9 + rnd() * 6 }; scene.add(m); return m; });
function windStreaks(t, cx, on) { wind.forEach(m => { m.visible = on; if (!on) return; const u = m.userData; m.position.set(cx + 8 - ((t * u.s + u.a * 20) % 20), u.y, u.z); }); }

// ---------------- personajes ----------------
function dress(toon, { glasses = true, tie = true, pack = true } = {}) {
  const R = 0.3, out = {};
  let torso; toon.root.traverse(o => { if (o.geometry && o.geometry.type === 'CapsuleGeometry' && Math.abs(o.geometry.parameters.radius - 0.19) < 1e-6 && !torso) torso = o; });
  const body = torso.parent;
  if (glasses) {
    const ring = new THREE.MeshBasicMaterial({ color: 0x0b0b12 }), lens = new THREE.MeshBasicMaterial({ color: 0x2a3150 }), glint = new THREE.MeshBasicMaterial({ color: 0xcfe0ff });
    for (const s of [-1, 1]) {
      const p = new THREE.Vector3(s * 0.118, 0.012, 0); p.z = Math.sqrt(R * R - p.x * p.x - p.y * p.y); p.normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), p);
      const mkd = (rx, ry, mat, lift) => { const d = new THREE.Mesh(new THREE.CircleGeometry(1, 22), mat); d.scale.set(rx, ry, 1); d.quaternion.copy(q); d.position.copy(p).multiplyScalar(R + lift); toon.head.add(d); return d; };
      mkd(0.108, 0.088, ring, 0.032); mkd(0.088, 0.068, lens, 0.036); const gl = mkd(0.02, 0.012, glint, 0.04); gl.position.add(V(-0.03 * s, 0.03, 0));
    }
    const br = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.022), ring); br.position.set(0, 0.03, R + 0.034); toon.head.add(br);
  }
  if (tie) {
    const shirt = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.3), new THREE.MeshBasicMaterial({ color: 0xf4f1e8 })); add(body, shirt, 0, 0.93, 0.192);
    const t = new THREE.Group(); t.position.set(0, 1.07, 0.2); body.add(t);
    const tp = new THREE.Mesh(new THREE.PlaneGeometry(0.052, 0.27), new THREE.MeshBasicMaterial({ color: 0x14141c })); tp.position.set(0, -0.135, 0.002); t.add(tp); out.tie = t;
  }
  if (pack) {
    const g = new THREE.Group(); body.add(g);
    block(g, 0xe8742a, -0.15, 0.15, 0.72, 1.0, 0.2, 0.33, 0.014); block(g, 0xf4f1e8, -0.15, 0.15, 0.82, 0.86, 0.2, 0.335, 0.008);
    block(g, 0xd8d2c0, -0.17, -0.12, 0.7, 1.12, 0.2, 0.22, 0.008); block(g, 0xd8d2c0, 0.12, 0.17, 0.7, 1.12, 0.2, 0.22, 0.008);
    g.visible = false; out.pack = g;
  }
  return out;
}
const cooper = mk({ shirt: 0x2a2d36, skin: 0xf2c9a4, hair: 0x3a2a1e, detail: ['collar'], trim: 0xf4f1e8 }); const cdress = dress(cooper);
const azafata = mk({ shirt: 0x3b82c4, hair: 0x6b4a2a, detail: ['collar', 'buttons', 'belt'], trim: 0xf4f1e8 });
const passengers = [mk({ shirt: 0xc8553d, hair: 0x23262d, mustache: true, detail: ['collar', 'buttons'] }), mk({ shirt: 0x6a8fd0, hair: 0xc98a3a, detail: ['collar'], trim: 0xf4f1e8 }), mk({ shirt: 0x8a6bbf, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x2b2f3a, band: 0x15171c }, detail: ['buttons'] })];
const crew = [mk({ shirt: 0xe0a030, hair: 0x23262d, detail: ['collar', 'belt'], trim: 0xf4f1e8 }), mk({ shirt: 0x2f6b4f, hair: 0x6b4a2a, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xf4f1e8 })];
const agents = [0, 1, 2].map(i => mk({ shirt: [0x23262d, 0x3a3f4d, 0x2f3a4f][i], hair: 0x23262d, hat: { type: 'fedora', color: [0x2b2f3a, 0x3a3328, 0x23262d][i], band: 0x15171c }, mustache: i === 1, detail: ['collar', 'tie', 'badge'], trim: 0xf4f1e8 }));
const boyG = new THREE.Group(); scene.add(boyG); boyG.scale.setScalar(0.64);
const boy = makeToon({ shirt: 0xe0a030, hair: 0x7a4a2a, detail: ['stripes'] }); boyG.add(boy.root);
const mom = mk({ shirt: 0xd9708a, hair: 0x4a2f1e, detail: ['collar', 'buttons'], trim: 0xf4f1e8 });
const reporter = mk({ shirt: 0x8a6a42, hair: 0x2b2118, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, mustache: true, detail: ['collar', 'tie'], trim: 0xf4f1e8 });
const fbiAgent = mk({ shirt: 0x23262d, hair: 0x6a4a2a, detail: ['collar', 'tie', 'badge'], trim: 0xf4f1e8 });
const ALLT = [cooper, azafata, ...passengers, ...crew, ...agents, boy, mom, reporter, fbiAgent];
const head = { c: V(0, 0, 0), a: V(0, 0, 0), a1: V(0, 0, 0), b: V(0, 0, 0), m: V(0, 0, 0), r: V(0, 0, 0), f: V(0, 0, 0) };

// ---------------- objetos ----------------
const bag = new THREE.Group(); scene.add(bag);
block(bag, 0xc2a35a, -0.17, 0.17, -0.34, 0, 0.09, -0.09, 0.016); block(bag, 0x7a5a2a, -0.18, 0.18, -0.03, 0.02, 0.1, -0.1, 0.01);
{ const s = k.sign('$', 0.2, 0.2, { bg: '#8fd08a' }); s.position.set(0, -0.19, 0.105); bag.add(s); }
const kase = new THREE.Group(); scene.add(kase);
block(kase, 0x3b3f4d, -0.24, 0.24, -0.15, 0.15, 0.06, -0.06, 0.014); block(kase, 0xc8ccd6, -0.05, 0.05, 0.15, 0.2, 0.03, -0.03, 0.008); block(kase, 0xc8ccd6, -0.19, -0.13, 0.0, 0.06, 0.065, -0.065, 0.006); block(kase, 0xc8ccd6, 0.13, 0.19, 0.0, 0.06, 0.065, -0.065, 0.006);
const ticketSm = k.sign('PASAJE', 0.4, 0.22, { bg: '#fff6d6' }); scene.add(ticketSm);
const noteSm = k.sign('NOTA', 0.22, 0.16, { bg: '#ffffff' }); scene.add(noteSm);
const flash = new THREE.Group(); scene.add(flash);                       // linternas
const flashes = agents.map((a, i) => { const g = new THREE.Group(); scene.add(g); const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.17, 8), flat(0x23262d)), 0.01); b.rotation.x = PI / 2; g.add(b);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.9, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide })); beam.rotation.x = -PI / 2; beam.position.z = 1.0; g.add(beam);
  const gl = glowMesh(0xfff1b0, 0.7, 0.7); gl.position.z = 0.1; g.add(gl); g.userData.beam = beam; return g; });
const packs = [0, 1, 2, 3].map(() => { const g = new THREE.Group(); scene.add(g); block(g, 0xe8742a, -0.22, 0.22, 0, 0.5, 0.15, -0.15, 0.014); block(g, 0xf4f1e8, -0.22, 0.22, 0.2, 0.26, 0.152, -0.152, 0.008); block(g, 0xb8581c, -0.12, 0.12, 0.5, 0.58, 0.1, -0.1, 0.01); return g; });
const mound = new THREE.Group(); scene.add(mound);
const packets = [0, 1, 2].map(i => bundle(scene, 0, 0, 0));
const ticketBig = k.sign('DAN COOPER', 1.15, 0.52, { bg: '#fff6d6' }); scene.add(ticketBig);
const ticketTop = k.sign('PASAJE', 0.7, 0.26, { bg: '#ffffff' }); scene.add(ticketTop);
const headline = k.sign('D. B. COOPER', 1.25, 0.5, { bg: '#ffffff' }); scene.add(headline);
const folder = k.sign('CASO COOPER', 0.62, 0.4, { bg: '#d9b36a' }); scene.add(folder);
const stamp = k.sign('SIN RESOLVER', 0.95, 0.3, { bg: '#ffffff', fg: '#d63c3c' }); scene.add(stamp);
const qM = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.34)), bang = [k.glyph('!', '#ffd23a', 0.36), k.glyph('!', '#ffd23a', 0.36)], dollar = k.glyph('$', '#59c36a', 0.4);
const ALLG = [...qM, ...bang, dollar];
const spark = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.15));

// =====================================================================================
// AVIÓN EN EL AIRE (x = 0): cola de un Boeing 727, puerta trasera abierta, luna, nubes
// =====================================================================================
moon(AX - 3.0, 7.0, -26, 2.0); stars(AX, -27);
[[-9, 6.5, -20, 2.6], [8, 9.5, -22, 2.4], [-2, 12, -24, 2.8], [3, 2.0, -9, 2.2]].forEach(([x, y, z, s]) => nightCloud(AX + x, y, z, s, 0x2a3668));
[[-5, -1.8, -4, 3.6], [-0.5, -2.0, -3.4, 3.4], [4, -1.8, -4.4, 3.6], [-9, -2.0, -4.2, 3.4], [9, -2.1, -4, 3.4]].forEach(([x, y, z, s]) => nightCloud(AX + x, y, z, s, 0x232d5a));
const GREY = 0xd8dde6, GREY2 = 0xaab2c0, NGREY = 0xa4b0cc;
{ // fuselaje, ventanillas, franja
  const body = k.poly(scene, [[AX - 12, 0.2], [AX - 12, 4.6], [AX + 4.6, 4.6], [AX + 9.8, 3.6], [AX + 9.8, 2.9], [AX + 4.6, 0.2]], NGREY, 0.06); body.position.z = -1.5;
  const fin = k.poly(scene, [[AX + 4.6, 4.6], [AX + 6.2, 10.4], [AX + 8.4, 10.4], [AX + 8.0, 3.6]], GREY2, 0.06); fin.position.z = -1.6;
  const stab = k.poly(scene, [[AX + 5.0, 10.4], [AX + 5.4, 10.9], [AX + 11.0, 10.9], [AX + 10.6, 10.4]], GREY2, 0.05); stab.position.z = -1.55;
  block(scene, 0x2447a0, AX - 12, AX + 5.2, 2.3, 2.62, -1.46, -1.5, 0.012);
  for (let x = -11; x < 2.6; x += 0.62) if (x < -1.15 || x > 1.15) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12), basic(0xffe9a3)); w.position.set(AX + x, 3.35, -1.44); scene.add(w); }
  for (const x of [-7.2, -3.5]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.46, 20), basic(0xffd48a)); w.position.set(AX + x, 5.0, -3.0); w.visible = false; }
  const glowB = glowMesh(0xffd8a0, 7, 0.4); glowB.position.set(AX, 1.9, -1.2); scene.add(glowB);
  // puerta trasera: marco, interior iluminado
  block(scene, 0x4a4f5c, AX - 1.0, AX + 1.0, 0.3, 3.6, -1.36, -1.52, 0.02);
  picture(scene, 1.9, 3.0, AX, 1.95, -1.33, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#dca458'); gr.addColorStop(1, '#8a5428'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(80,40,20,0.35)'; for (const x of [0.12, 0.35, 0.62, 0.86]) { g.fillRect(W * x - 34, H * 0.7, 68, 120); g.beginPath(); g.arc(W * x, H * 0.66, 24, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,240,200,0.4)'; g.fillRect(0, 0, W, 16); }, 400);
  block(scene, 0x2b2f3a, AX - 1.0, AX + 1.0, 0.22, 0.5, -0.1, -1.4, 0.02);                // el umbral
  // motor trasero
  const eng = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 2.2, 6, 16), flat(0xb8bfcc)), 0.03); eng.rotation.z = PI / 2; eng.position.set(AX + 4.4, 2.4, -0.7); scene.add(eng);
  const intake = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), basic(0x15171c)); intake.position.set(AX + 3.28, 2.4, -0.7); intake.rotation.y = -PI / 2; intake.visible = false; scene.add(intake);
  // luz roja de la cola: parpadea
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), basic(0xff3a3a)); beacon.position.set(AX + 7.3, 10.5, -1.4); scene.add(beacon);
  const bg = glowMesh(0xff4a4a, 1.6, 0.6); bg.position.set(AX + 7.3, 10.5, -1.3); scene.add(bg); scene.userData.beacon = [beacon, bg];
}
const ramp = new THREE.Group(); ramp.position.set(AX + 1.0, 0.5, -0.75); scene.add(ramp);
{ const rp = k.poly(ramp, [[0, 0], [0, -0.14], [2.5, -1.7], [2.6, -1.55]], 0x6a717f, 0.05); rp.position.z = 0;
  for (let i = 1; i < 6; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.1), INK); s.position.set(i * 0.42, -0.07 - i * 0.26, 0.01); s.rotation.z = -0.56; ramp.add(s); }
}
const tieOf = cdress.tie;

// =====================================================================================
// CABINA (x = 40)
// =====================================================================================
const CZ = -1.5;
picture(scene, 24, 9, CX, 4.5, CZ, (g, W, H) => { g.fillStyle = '#4a5068'; g.fillRect(0, 0, W, H); g.fillStyle = '#585f7a'; g.fillRect(0, H * 0.28, W, H * 0.44); g.fillStyle = '#3a3f52'; g.fillRect(0, H * 0.72, W, H * 0.28); }, 400);
for (const x of [-4.4, -1.9, 0.6, 3.1]) {                                                       // ventanillas
  block(scene, 0xe9eef5, CX + x - 0.5, CX + x + 0.5, 1.7, 2.9, CZ + 0.02, CZ + 0.18, 0.02);
  picture(scene, 0.78, 1.0, CX + x, 2.3, CZ + 0.2, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0f1c4a'); gr.addColorStop(1, '#2a3f7a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(W * 0.68, H * 0.28, 12, 0, 7); g.fill(); g.strokeStyle = 'rgba(190,210,255,0.8)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(10 + i * 18, 14 + (i % 3) * 20); g.lineTo(20 + i * 18, 50 + (i % 3) * 20); g.stroke(); } }, 200);
}
block(scene, 0xf0f2f6, CX - 8, CX + 8, 3.2, 3.7, CZ + 0.3, CZ + 1.1, 0.02);                    // compartimento superior
for (let i = -7; i < 8; i++) block(scene, 0x9aa3b8, CX + i * 1.0 - 0.02, CX + i * 1.0 + 0.02, 3.25, 3.65, CZ + 1.1, CZ + 1.12, 0.006);
surface(scene, tex.stripes({ a: '#7a2f3e', b: '#6a2535', dot: '#d9a441' }, 14, 4), 24, 8, CX, 0.001, 1.2, true);
function seat(x, color = 0x3b5fa0) { block(scene, color, CX + x - 0.46, CX + x + 0.46, 0.3, 1.85, -0.92, -0.74, 0.02); block(scene, 0x2f4a84, CX + x - 0.3, CX + x + 0.3, 1.5, 1.85, -0.74, -0.6, 0.016); block(scene, color, CX + x - 0.46, CX + x + 0.46, 0, 0.5, -0.8, 0.2, 0.02);
  block(scene, 0x2f4a84, CX + x - 0.56, CX + x - 0.44, 0.3, 0.8, -0.7, 0.2, 0.014); block(scene, 0x2f4a84, CX + x + 0.44, CX + x + 0.56, 0.3, 0.8, -0.7, 0.2, 0.014); }
[-3.1, -1.9, -0.7, 0.55, 1.75, 2.95].forEach(x => seat(x));
const CSEAT = { c: 0.55, p: [-1.9, -0.7, 1.75] };

// =====================================================================================
// PISTA (x = 80)
// =====================================================================================
{ const gnd = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), new THREE.MeshBasicMaterial({ color: 0x1d2234 })); gnd.rotation.x = -PI / 2; gnd.position.set(PX, 0.001, 0); scene.add(gnd);
  for (let i = -6; i < 7; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.12), new THREE.MeshBasicMaterial({ color: 0xe9d56a })); l.rotation.x = -PI / 2; l.position.set(PX + i * 3.2, 0.004, 1.9); scene.add(l); }
  for (let i = 0; i < 8; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.06), new THREE.MeshBasicMaterial({ color: 0x6a7ab0, transparent: true, opacity: 0.35 })); w.rotation.x = -PI / 2; w.position.set(PX - 7 + i * 2.1, 0.006, 0.5 + (i % 3) * 0.9); scene.add(w); }
  moon(PX + 4.0, 7.5, -26, 1.9); stars(PX, -27);
  [[-8, 7, -20, 2.4], [7, 10, -22, 2.6], [-1, 12.5, -24, 2.4]].forEach(([x, y, z, s]) => nightCloud(PX + x, y, z, s, 0x2a3668));
  const fus = k.poly(scene, [[PX - 12, 0.9], [PX - 12, 5.0], [PX + 3.6, 5.0], [PX + 9.0, 3.4], [PX + 9.0, 2.6], [PX + 3.6, 0.9]], GREY, 0.06); fus.position.z = -1.7;
  block(scene, 0x2447a0, PX - 12, PX + 4.6, 2.75, 3.05, -1.64, -1.7, 0.012);
  for (let x = -11; x < 0; x += 0.62) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12), basic(0xffe9a3)); w.position.set(PX + x, 3.9, -1.64); scene.add(w); }
  const tail = k.poly(scene, [[PX + 3.6, 5.0], [PX + 5.2, 10.4], [PX + 7.4, 10.4], [PX + 7.0, 4.0]], GREY2, 0.06); tail.position.z = -1.8;
  // puerta delantera abierta con luz adentro
  block(scene, 0x4a4f5c, PX + 0.75, PX + 2.4, 2.1, 4.25, -1.55, -1.72, 0.02);
  picture(scene, 1.5, 2.0, PX + 1.57, 3.15, -1.53, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f3c773'); gr.addColorStop(1, '#a9703a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, 200);
  // escalera rodante
  block(scene, 0x8a93a6, PX + 0.7, PX + 2.7, 1.95, 2.1, -0.2, -1.3, 0.02);
  for (let i = 0; i < 6; i++) block(scene, 0x8a93a6, PX - 0.9 + i * 0.27, PX - 0.63 + i * 0.27, 0, 0.35 + i * 0.35, -0.1, -1.2, 0.016);
  block(scene, 0xc2c8d6, PX - 0.95, PX - 0.9, 0.0, 0.0, 0, 0, 0.0);
  for (const z of [-0.1, -1.2]) { rod(scene, V(PX - 0.9, 0.6, z), V(PX + 0.7, 2.6, z), 0.035, 0xe8c040); }
  const lampL = (x) => { block(scene, 0x2b2f3a, PX + x - 0.04, PX + x + 0.04, 0, 3.6, -3.0, -3.1, 0.014); const g = glowMesh(0xffe9a3, 2.6, 0.55); g.position.set(PX + x, 3.7, -2.9); scene.add(g); const h = new THREE.Mesh(new THREE.CircleGeometry(0.14, 10), basic(0xfff3c4)); h.position.set(PX + x, 3.65, -2.95); scene.add(h); };
  lampL(-5.2); lampL(-1.4); lampL(5.0);
}

// =====================================================================================
// BOSQUE (x = 120)
// =====================================================================================
{ const gnd = surface(scene, tex.grass({ base: '#244a3a', blade: '#1b3a2e', light: '#2f5a44' }, 14, 10), 44, 30, BX, 0.001, 0, true); gnd.material.color.set(0x7f93b8);
  moon(BX - 3.0, 7.2, -24, 1.9); stars(BX, -26);
  [[6, 9, -20, 2.4], [-7, 11, -22, 2.6]].forEach(([x, y, z, s]) => nightCloud(BX + x, y, z, s, 0x2a3668));
  const hl = k.poly(scene, [[BX - 14, 0], [BX - 8, 3.2], [BX - 3, 1.8], [BX + 3, 3.8], [BX + 9, 2.2], [BX + 14, 0]], 0x1b2748, 0.04); hl.position.z = -12;
  const LEAF = [0x1f4a3a, 0x265a44, 0x1a3f33];
  [[-6, -9, 3.6], [-4.6, -6.5, 3.0], [-3.3, -3.4, 2.6], [-1.6, -8.4, 3.4], [-0.5, -4.8, 2.8], [1.2, -9.4, 3.8], [1.8, -3.8, 2.4], [3.2, -7.0, 3.2], [4.4, -4.6, 2.8], [6, -9, 3.4], [-7.4, -4, 2.6], [7.6, -4.6, 2.5], [0.2, -12, 4.2], [-3, -12, 4.0], [3.6, -11, 4.0]].forEach(([x, z, h], i) => k.tree(BX + x, z, { h, pine: true, leaf: LEAF[i % 3] }));
  for (const [x, z] of [[-4.0, 0.5], [2.4, -1.8], [5.0, 0.4], [-0.8, -1.2]]) { const s = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), flat(0x1f4a3a)), 0.014); s.scale.set(1.6, 0.9, 1.1); s.position.set(BX + x, 0.14, z); scene.add(s); }
  for (const [x, y, z, w] of [[0, 1.2, -3.2, 14], [-3, 0.7, -1.2, 10], [3, 1.6, -5.2, 12]]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.2), new THREE.MeshBasicMaterial({ color: 0x9db5e6, transparent: true, opacity: 0.1, depthWrite: false })); f.position.set(BX + x, y, z); scene.add(f); scene.userData['fog' + z] = f; }
}

// =====================================================================================
// RÍO (x = 160), de día
// =====================================================================================
const WATER = cvTex(512, 512, (g, W) => { g.fillStyle = '#3f8fc8'; g.fillRect(0, 0, W, W); for (let i = 0; i < 120; i++) { g.fillStyle = i % 2 ? '#6fb4e6' : '#2f78b0'; g.fillRect(rnd() * W, rnd() * W, 24 + rnd() * 50, 4 + rnd() * 3); } }); WATER.wrapS = WATER.wrapT = THREE.RepeatWrapping; WATER.repeat.set(8, 3);
{ surface(scene, tex.grass({}, 14, 10), 44, 30, RX, 0.001, 0, true);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(44, 2.6), new THREE.MeshBasicMaterial({ color: 0xe8d6a0 })); sand.rotation.x = -PI / 2; sand.position.set(RX, 0.004, -0.55); scene.add(sand);
  const riv = new THREE.Mesh(new THREE.PlaneGeometry(44, 5.5), new THREE.MeshBasicMaterial({ map: WATER })); riv.rotation.x = -PI / 2; riv.position.set(RX, 0.006, -4.6); scene.add(riv); scene.userData.riv = riv;
  const far = new THREE.Mesh(new THREE.PlaneGeometry(44, 3), new THREE.MeshBasicMaterial({ color: 0xa9d3a2 })); far.rotation.x = -PI / 2; far.position.set(RX, 0.003, -9.2); scene.add(far);
  const hl = k.poly(scene, [[RX - 14, 0], [RX - 7, 3.0], [RX - 1, 1.4], [RX + 6, 3.2], [RX + 14, 0]], 0x8cc08a, 0.04); hl.position.z = -12;
  [[-6, -9.2], [-3, -9.6], [0.5, -9.1], [4, -9.5], [7, -9.0], [-8, -9.4]].forEach(([x, z], i) => k.tree(RX + x, z, { h: 2.6, leaf: i % 2 ? 0x5fae4d : 0x4f9a5a }));
  [[-8, 9, -16, 2], [6, 11, -18, 2.2], [0, 7.4, -17, 1.6]].forEach(([x, y, z, s]) => k.cloud(RX + x, y, z, s));
  k.birds([[RX, 7.4, 0], [RX, 8.6, 6]]);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(1.2, 28), basic(0xfff2b0)); sun.position.set(RX + 4, 8.2, -20); scene.add(sun);
  // manta de picnic y canasta
  block(scene, 0xd63c3c, RX + 1.0, RX + 2.6, 0, 0.02, 1.3, 0.2, 0.0); block(scene, 0xf4f1e8, RX + 1.0, RX + 2.6, 0.021, 0.022, 0.84, 0.76, 0.0);
  block(scene, 0xb8793a, RX + 1.95, RX + 2.45, 0.02, 0.36, 1.1, 0.5, 0.016);
  for (const [x, z, s] of [[-0.1, 0.5, 1], [0.0, 0.2, 0.8]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.34 * s, 12, 8, 0, PI * 2, 0, PI / 2), new THREE.MeshBasicMaterial({ color: 0xe8d6a0 })); m.scale.y = 0.55; m.position.set(RX + 0.0 + x + 0.0, 0.01, z - 0.1); mound.add(m); }
  mound.position.set(0, 0, 0);
}

// =====================================================================================
// REDACCIÓN (x = 200)
// =====================================================================================
const NZ = -2.2;
surface(scene, tex.bricks({ base: '#c9a07a', mortar: '#a07a58', rows: 9, cols: 5 }, 10, 4), 24, 10, NX, 5, NZ);
surface(scene, tex.planks({ base: '#8f5c33', line: '#5f3b1f', seed: 4 }, 10, 7), 24, 14, NX, 0.001, 0, true);
picture(scene, 1.5, 1.9, NX + 3.0, 2.9, NZ + 0.04, (g, W, H) => { g.fillStyle = '#0f1c4a'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffe9a3'; for (let i = 0; i < 12; i++) g.fillRect(10 + (i % 4) * 36, H * 0.42 + Math.floor(i / 4) * 40, 20, 24); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(W * 0.78, H * 0.18, 16, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); }, 300);
picture(scene, 1.15, 1.5, NX - 1.45, 2.6, NZ + 0.04, (g, W, H) => { g.fillStyle = '#efe3bd'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#15171c'; g.font = '800 44px Montserrat'; g.textAlign = 'center'; g.fillText('SE BUSCA', W / 2, 52);
  g.fillStyle = '#2a2d36'; g.beginPath(); g.ellipse(W / 2, H * 0.55, 62, 78, 0, 0, 7); g.fill(); g.fillRect(W / 2 - 80, H * 0.78, 160, 90);
  g.fillStyle = '#0b0b12'; g.fillRect(W / 2 - 52, H * 0.5, 44, 22); g.fillRect(W / 2 + 8, H * 0.5, 44, 22); g.fillRect(W / 2 - 10, H * 0.5 + 6, 20, 6);
  g.fillStyle = '#d63c3c'; g.font = '800 120px Montserrat'; g.fillText('?', W / 2, H * 0.72);
  g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); }, 300);
block(scene, 0x7a4b2a, NX - 1.4, NX + 1.3, 0, 0.78, 0.5, -0.5, 0.02); block(scene, 0x9a6638, NX - 1.5, NX + 1.4, 0.78, 0.86, 0.6, -0.6, 0.02);
block(scene, 0x30343f, NX - 0.2, NX + 0.55, 0.86, 1.12, 0.3, -0.1, 0.016); block(scene, 0x4a4f5c, NX - 0.1, NX + 0.45, 1.12, 1.3, 0.12, -0.1, 0.012); block(scene, 0xf4f1e8, NX + 0.05, NX + 0.32, 1.1, 1.5, 0.0, -0.01, 0.008);
{ const lg = new THREE.Group(); lg.position.set(NX - 1.0, 0.86, -0.1); scene.add(lg); rod(lg, V(0, 0, 0), V(0.12, 0.6, 0), 0.025, 0x23262d); const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 12, 1, true), flat(0x2f6b4f, { side: THREE.DoubleSide })), 0.012); cone.position.set(0.12, 0.7, 0); lg.add(cone); const gl = glowMesh(0xffd48a, 1.6, 0.5); gl.position.set(0.12, 0.5, 0.2); lg.add(gl); }
for (let i = 0; i < 4; i++) block(scene, 0xe8dcb5, NX + 1.7 + i * 0.01, NX + 2.3, 0.0 + i * 0.12, 0.1 + i * 0.12, 0.3, -0.3, 0.01);
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0xc98a3a, detail: ['collar', 'tie'], trim: 0xf4f1e8 }, cx: NX, z: -1.6, speed: 0.7, off: 3, dir: 1 });

// =====================================================================================
// OFICINA DEL FBI (x = 240)
// =====================================================================================
const OZ = -2.2;
surface(scene, tex.tiles({ base: '#b8c2c8', line: '#8d98a0', n: 3 }, 10, 4), 24, 10, OX, 5, OZ);
surface(scene, tex.tiles({ base: '#6a7a8c', line: '#4d5a68', n: 4 }, 12, 8), 24, 14, OX, 0.001, 0, true);
for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) block(scene, [0xd9b36a, 0xc2a070, 0xe0c080][(i + r) % 3], OX - 4.4 + i * 0.78, OX - 3.75 + i * 0.78, 0.5 + r * 0.85, 1.2 + r * 0.85, OZ + 1.0, OZ + 0.2, 0.014);
block(scene, 0x4a4f5c, OX - 4.6, OX + 0.3 - 0.1, 0.0, 0.5, OZ + 1.0, OZ + 0.1, 0.014);
for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) block(scene, [0xd9b36a, 0xc2a070][(i + r) % 2], OX + 2.2 + i * 0.7, OX + 2.8 + i * 0.7, 0.5 + r * 0.85, 1.2 + r * 0.85, OZ + 1.0, OZ + 0.2, 0.014);
block(scene, 0x5d6772, OX - 1.3, OX + 1.8, 0, 0.6, 0.5, -0.5, 0.02); block(scene, 0x7a8696, OX - 1.4, OX + 1.9, 0.6, 0.68, 0.6, -0.6, 0.02);
picture(scene, 1.3, 1.6, OX + 0.3, 3.2, OZ + 0.04, (g, W, H) => { g.fillStyle = '#efe3bd'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a2d36'; g.beginPath(); g.ellipse(W / 2, H * 0.52, 60, 76, 0, 0, 7); g.fill(); g.fillRect(W / 2 - 80, H * 0.76, 160, 90);
  g.fillStyle = '#0b0b12'; g.fillRect(W / 2 - 52, H * 0.46, 44, 22); g.fillRect(W / 2 + 8, H * 0.46, 44, 22); g.fillStyle = '#d63c3c'; g.font = '800 110px Montserrat'; g.textAlign = 'center'; g.fillText('?', W / 2, H * 0.7); g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); }, 300);
{ const lg = new THREE.Group(); lg.position.set(OX + 1.4, 0.86, -0.1); scene.add(lg); rod(lg, V(0, 0, 0), V(0.1, 0.55, 0), 0.025, 0x23262d); const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.2, 12, 1, true), flat(0x2f4a8a, { side: THREE.DoubleSide })), 0.012); cone.position.set(0.1, 0.65, 0); lg.add(cone); const gl = glowMesh(0xffd48a, 1.4, 0.45); gl.position.set(0.1, 0.45, 0.2); lg.add(gl); }

// ---------------- cuadro ----------------
const stairY = x => lin(x, PX - 0.9, PX + 0.7) * 2.1;
const fall = (t, t0) => lin(t, t0, t0 + 0.8);
function poseCooper(t, seg) {
  cooper.root.visible = false; bag.visible = false; kase.visible = false; ticketSm.visible = false; noteSm.visible = false; cdress.pack.visible = false;
  if (seg === 'A') {
    const jump = (t >= c[7] && t < c[8]) ? JUMP2 : t >= c[13] ? JUMP3 : 99, u = t >= jump ? fall(t, jump) : 0, gone = u >= 1;
    if (gone) return;
    const x = 0.9 * u * u, y = 0.5 - 3.9 * u * u, z = -0.4 + 1.2 * u;
    const brace = 1 - Math.min(u * 4, 1);
    const p = { x, y, z, face: 0.3 + 1.4 * u, lean: 0.06 * Math.sin(t * 9) + 0.7 * u, squash: breathe(t) * (1 + 0.1 * u), look: V(0.0, 1.7, 6), tilt: 0.1 * Math.sin(t * 13),
      handL: V(x - 0.34, y + 0.72 + 0.5 * u, z + 0.1), wL: 1, handR: V(x + 0.72, y + 1.3 + 0.4 * u, z - 0.3), wR: brace, mood: u > 0 ? 'surprised' : 'neutral' };
    if (t >= c[7] && t < T.escal - 0.5) p.look = V(0.4, 1.6, 6);
    show(cooper, p, t, 1); cdress.pack.visible = true;
    cdress.tie.rotation.z = 0.5 + 0.18 * Math.sin(t * 17); cdress.tie.rotation.x = -0.25;
    cooper.head.getWorldPosition(head.c);
    cooper.hand(0, hv); bag.visible = true; bag.position.copy(hv).add(V(0, 0.04, 0.06)); bag.rotation.z = 0.12 * Math.sin(t * 9);
    return;
  }
  if (seg === 'C') {
    const x = CX + CSEAT.c, hasCase = t >= T.nota + 0.55;
    const tick = t < T.nota - 0.3;
    const p = { x, y: 0.02, z: -0.4, face: -0.55, crouch: 0.5, squash: breathe(t), look: t < c[3] ? V(x - 0.3, 1.5, 3.2) : V(CX - 0.15, 1.5, 0.6),
      handL: V(x - 0.4, 0.75, 0.15), wL: 0.7, handR: hasCase ? V(x + 0.12, 0.86, 0.5) : tick ? V(x + 0.36, 1.04, 0.42) : V(x + 0.32, 1.05, 0.5), wR: 1, mood: 'neutral' };
    if (hasCase) { p.handL = V(x - 0.18, 0.86, 0.5); p.wL = 1; }
    if (t >= T.dosc - 0.1 && t < c[5]) { p.handR = talk(t, x, -0.4, 1, 2); p.lean = 0.05; }
    show(cooper, p, t, 1);
    cooper.head.getWorldPosition(head.c);
    if (tick) { cooper.hand(1, hv); ticketSm.visible = true; ticketSm.position.copy(hv).add(V(0.02, 0.1, 0.05)); ticketSm.rotation.set(0, 0, 0.15); }
    else if (t < T.nota + 0.55) { cooper.hand(1, hv); noteSm.visible = true; const mv = lin(t, T.nota - 0.2, T.nota + 0.45); noteSm.position.lerpVectors(hv, V(CX - 0.35, 1.05, 0.62), mv).add(V(0, 0.08, 0.05)); }
    if (hasCase) { cooper.hand(1, hv); kase.visible = true; kase.position.set(x - 0.03, 0.9, 0.58); }
    return;
  }
  if (seg === 'P') {
    const lift = prog(t, T.raro + 0.4, T.raro + 1.0);
    const x = PX + 1.5, p = { x, y: 2.1, z: -0.8, face: -0.25, squash: breathe(t), look: V(x - 0.4, 3.4, 4.5), tilt: 0.03 * Math.sin(t * 3),
      handL: V(x - 0.38, 2.9, -0.1), wL: t >= T.entreg + 0.5 ? 1 : 0.9, handR: V(x + 0.34, 2.8 + 0.1 * Math.sin(t * 7), -0.1), wR: lift > 0 ? 1 : 0.4,
      ...moodAt(t, [[0, 'neutral'], [T.raro - 0.1, 'sly']]) };
    if (t < T.entreg + 0.5) p.handL = talk(t, x, -0.8, -1, 1);
    else p.handL = V(x - 0.4 + 0.1 * lift, 2.75 + 0.2 * lift, -0.2);
    p.handR = V(x + 0.38, 2.6 + 0.12 * lift, -0.05); p.wR = 0.9;
    show(cooper, p, t, 1); cdress.pack.visible = t >= T.raro + 0.3;
    cooper.head.getWorldPosition(head.c);
    if (t >= T.entreg + 0.55) { cooper.hand(0, hv); bag.visible = true; bag.position.copy(hv).add(V(0, 0.04, 0.06)); }
  }
}
function frame(t) {
  ALLT.forEach(a => { a.root.visible = false; }); ALLG.forEach(m => { m.visible = false; }); spark.forEach(m => { m.visible = false; });
  [bag, kase, ticketSm, noteSm, ticketBig, ticketTop, headline, folder, stamp].forEach(o => { o.visible = false; });
  packs.forEach(p => { p.visible = false; }); flashes.forEach(f => { f.visible = false; }); packets.forEach(p => { p.visible = false; });
  const seg = segOf(t);
  scene.background = seg === 'R' ? SKY_D : (seg === 'N' || seg === 'O' || seg === 'C') ? SKY_I : SKY_N;
  WATER.offset.set(t * 0.04, t * 0.02);
  const [bk, bgl] = scene.userData.beacon; const on = Math.sin(t * 5) > -0.2; bk.visible = bgl.visible = on;
  rain(t, seg === 'A' ? AX : seg === 'P' ? PX : BX, seg === 'A' || seg === 'P' || seg === 'B');
  windStreaks(t, AX, seg === 'A');
  for (const z of [-3.2, -1.2, -5.2]) { const f = scene.userData['fog' + z]; f.position.x = BX + 1.5 * Math.sin(t * 0.4 + z); }
  // la rampa trasera
  const open = (seg === 'A' && t >= c[7] && t < c[8]) ? lin(t, T.escal - 0.2, T.escal + 0.55) : 1;
  ramp.visible = !(seg === 'A' && t >= c[7] && t < c[8] && t < T.escal - 0.25);
  ramp.rotation.z = 0.9 * (1 - back(open));
  poseCooper(t, seg);

  // ---------------- CABINA ----------------
  if (seg === 'C') {
    CSEAT.p.forEach((sx, i) => show(passengers[i], { x: CX + sx, y: 0.02, z: -0.4, face: i === 2 ? -0.3 : 0.25, crouch: 0.5, squash: breathe(t, i), look: V(CX + 0.3, 1.5, 3.2), handL: V(CX + sx - 0.4, 0.75, 0.15), wL: 0.6, handR: V(CX + sx + 0.4, 0.75, 0.15), wR: 0.6,
      ...moodAt(t, [[0, 'neutral'], [T.bomba + 0.3, i === 1 ? 'worried' : 'surprised']]) }, t, 20 + i));
    const walk = go(t, c[2] + 0.1, T.nota - 0.2, CX - 3.9, CX - 0.1, 0.46);
    const reading = t >= T.nota + 0.5, startled = t >= T.bomba - 0.1;
    const hold = prog(t, T.nota + 0.3, T.nota + 0.7);
    const p = t < T.nota - 0.15 ? { ...walk, z: 0.75, y: 0 } : { x: CX - 0.1, z: 0.75, y: hop(t, T.bomba - 0.05, 0.16, 0.4) + hop(t, T.dosc + 0.3, 0.06, 0.3), face: 0.95, squash: breathe(t, 3) * settle(t, T.bomba, 0.1),
      look: reading ? V(CX - 0.1, 1.35, 3.2) : V(CX + 0.55, 1.5, 0.3), handL: V(CX - 0.25, 1.1, 1.0), wL: 0.6, handR: V(CX - 0.1 + 0.2, 1.15 + 0.1 * hold, 1.0), wR: 1,
      ...moodAt(t, [[0, 'neutral'], [T.nota + 0.6, 'worried'], [T.bomba - 0.05, 'surprised'], [T.dosc, 'worried']]) };
    show(azafata, p, t, 5);
    azafata.head.getWorldPosition(head.a);
    if (t >= T.nota + 0.6 && t < T.nota + 1.8 && false) { }
    if (t >= T.bomba - 0.05 && t < c[4] + 0.1) G(bang[0], head.a, 0.42, 0.55, popIn(t, T.bomba - 0.05, c[4] + 0.1) * 0.85, 0.1 * Math.sin(t * 7));
    if (t >= T.dosc && t < CUT.pista) G(dollar, head.c, -0.45, 0.6, popIn(t, T.dosc, CUT.pista) * 0.9, 0.1 * Math.sin(t * 6));
  }

  // ---------------- PISTA ----------------
  if (seg === 'P') {
    packs.forEach((pk, i) => { const s = popIn(t, CUT.pista + 0.1 + i * 0.28, 99, 0.3); pk.visible = true; pk.position.set(PX - 3.5 + i * 0.7, 0, 0.7); pk.scale.setScalar(Math.max(s, 0.001)); pk.rotation.y = 0.2 * Math.sin(i * 2); });
    // el tripulante 2 al lado de los paquetes
    show(crew[1], { x: PX - 2.2, z: -0.1, face: 0.5, y: hop(t, T.cuatro, 0.14), squash: breathe(t, 1) * settle(t, T.cuatro + 0.3, 0.1), look: V(PX - 1.2, 1.4, 3.2), handR: V(PX - 2.4 + 0.3, 0.9, 0.5), wR: t < T.cuatro + 0.2 ? 0.3 : 1,
      handL: talk(t, PX - 2.2, -0.1, -1, 4), wL: 0.8, ...moodAt(t, [[0, 'neutral'], [T.cuatro, 'surprised'], [T.cuatro + 1.0, 'happy']]) }, t, 40);
    // pasajeros que bajan y se van
    passengers.forEach((ps, i) => {
      const t0 = c[5] + 0.25 + 0.55 * i, t1 = t0 + 3.4, vis = t >= t0;
      if (!vis) return;
      const g = go(t, t0, t1, PX + 0.9, PX - 5.5, 0.46);
      show(ps, { ...g, y: stairY(g.x), z: g.x > PX - 0.9 ? -0.65 : 0.2 - 0.3 * (i - 1), mood: 'happy', look: V(g.x - 1.4, 1.3, 3.0) }, t, 50 + i);
    });
    // el tripulante 1 sube la bolsa
    {
      const t0 = T.entreg - 1.2, t1 = T.entreg + 0.35, t2 = T.entreg + 0.95, t3 = T.entreg + 2.2;
      if (t < t0 - 0.1) { crew[0].root.visible = false; } else {
      const up = t < t2 ? go(t, t0, t1, PX - 1.9, PX + 0.75, 0.46) : go(t, t2, t3, PX + 0.75, PX - 2.4, 0.46);
      show(crew[0], { ...up, y: stairY(up.x), z: up.x > PX - 1.0 ? -0.65 : 0.1, handR: V(up.x + 0.3 * Math.sign(up.face), stairY(up.x) + 0.85, (up.x > PX - 1.0 ? -0.65 : 0.1) + 0.25), wR: t < t2 ? 1 : 0, ...(t >= t2 ? {} : {}), mood: 'neutral' }, t, 41);
      if (t < T.entreg + 0.55 && t >= t0) { crew[0].hand(1, hv); bag.visible = true; bag.position.copy(hv).add(V(0, 0.04, 0.08)); }
      crew[0].head.getWorldPosition(head.a1); }
    }
    if (t >= T.raro && t < CUT.av2) G(qM[0], head.c, 0.5, 0.6, popIn(t, T.raro, CUT.av2) * 0.8, 0.1 * Math.sin(t * 6));
  }

  // ---------------- BOSQUE ----------------
  if (seg === 'B') {
    const AXs = [-1.2, 0.0, 1.2];
    agents.forEach((a, i) => {
      const ph = t * 0.9 + i * 1.7, wk = go(t, c[8], c[9] + 1, BX - 3.2 + 0.35 * i, BX + 1.4 + 0.35 * i, 0.4);
      const x = BX + AXs[i] + 0.5 * Math.sin(ph * 0.4) , z = 0.6 - 0.9 * i * 0.7;
      const scan = Math.sin(t * 1.6 + i * 2);
      const worried = t >= T.rastro - 0.3;
      const p = { x: BX + AXs[i] + 0.25 * Math.sin(t * 0.5 + i), z: i === 1 ? -0.6 : 0.5, face: i === 0 ? 0.7 : i === 1 ? 0.1 : -0.7, walk: 0.4 * (1 - Math.min(prog(t, T.rastro - 0.5, T.rastro), 1)) * 0, squash: breathe(t, i) * settle(t, T.rastro, 0.08),
        look: V(BX + AXs[i] + 0.9 * scan, 1.2, 3.2), handR: V(BX + AXs[i] + 0.45, 1.0 + 0.1 * scan, (i === 1 ? -0.6 : 0.5) + 0.5), wR: 1, handL: V(BX + AXs[i] - 0.3, 0.9, (i === 1 ? -0.6 : 0.5) + 0.1), wL: 0.3,
        ...moodAt(t, [[0, 'neutral'], [T.rastro - 0.2, i === 2 ? 'worried' : 'neutral'], [T.rastro + 0.5, 'worried']]) };
      show(a, p, t, 60 + i);
      a.hand(1, hv); flashes[i].visible = true; flashes[i].position.copy(hv); flashes[i].rotation.set(0.25 - 0.1 * scan, 0.7 * scan * (i === 1 ? -1 : 1) + (i === 0 ? 0.5 : i === 2 ? -0.5 : 0), 0);
      flashes[i].userData.beam.material.opacity = 0.16 + 0.05 * Math.sin(t * 9 + i);
      if (i === 2) a.head.getWorldPosition(head.b);
      if (i === 0) a.head.getWorldPosition(head.a);
    });
    if (t >= T.rastro) qM.forEach((m, i) => G(m, head.b, [-0.35, 0.35, 0][i], [0.5, 0.5, 0.78][i] + 0.04 * Math.sin(t * 5 + i), popIn(t, T.rastro + 0.05 * i, c[9]) * 0.65, 0.12 * Math.sin(t * 4 + i)));
  }

  // ---------------- RÍO ----------------
  if (seg === 'R') {
    const bx = RX - 0.6, bz = -0.1, dig = win(t, c[9] + 0.3, T.tres, 0.3), found = prog(t, T.tres - 0.1, T.tres + 0.4), up = prog(t, T.rio - 0.2, T.rio + 0.4);
    const sad = t >= T.nunca - 0.2;
    boyG.position.set(bx, 0, bz); boyG.visible = true;
    const sh = 0.12 * Math.sin(t * 14) * dig;
    const dp = { x: 0, z: 0, face: 0.25, crouch: lerp(0.9, 0.2, up), squash: breathe(t) * settle(t, T.tres, 0.12), lean: lerp(0.35, 0, up) + 0.15 * dig * Math.sin(t * 12),
      look: t < T.tres ? V(bx + 0.5, 0.2, 0.5) : V(bx, 1.0, 3.2), tilt: 0.04 * Math.sin(t * 2),
      handL: found < 0.5 ? V(bx + 0.28 + 0.1 * sh, 0.12, 0.34) : V(bx + 0.1 - 0.2 * up, lerp(0.35, 0.72, up), 0.55), wL: 1,
      handR: found < 0.5 ? V(bx + 0.42 - 0.1 * sh, 0.12, 0.28) : V(bx + 0.1 + 0.2 * up, lerp(0.35, 0.72, up), 0.55), wR: 1,
      ...moodAt(t, [[0, 'neutral'], [T.tres, 'surprised'], [T.resc + 0.1, 'happy'], [T.resto, 'worried']]) };
    // las posiciones de mano se dan en el mundo
    boy.root.visible = true;
    boy.pose(alive({ blink: blinkAt(t, 0.3), ...dp, x: 0, z: 0 }, t, 70));
    boy.head.getWorldPosition(head.b);
    packets.forEach((pk, i) => {
      const pos = V(0, 0, 0);
      if (found < 0.5 && !(t >= T.tres - 0.1)) { pk.visible = t >= c[9] + 0.6; pk.position.set(bx + 0.5 + 0.12 * i, 0.12 + 0.03 * i, 0.34 + 0.05 * (i % 2)); pk.rotation.set(0, 0.4 * i, 0.2 - 0.2 * i); }
      else { pk.visible = true; boy.hand(i % 2, pos); pk.position.copy(pos).add(V((i - 1) * 0.07, 0.02 + 0.06 * (i === 2), 0.05 + 0.02 * i)); pk.rotation.set(0.2, 0.3 * (i - 1), 0.15 * (i - 1)); }
    });
    if (found > 0.1 && t < T.bill + 0.8) { spark.forEach((m, i) => G(m, V(bx, 0.9, 0.4), [-0.35, 0.3, -0.2, 0.4, 0, -0.5][i], [0.3, 0.5, 0.7, 0.2, 0.9, 0.55][i] + 0.1 * Math.sin(t * 5 + i), popIn(t, T.tres, T.bill + 0.8) * 0.8 * (0.6 + 0.4 * Math.sin(t * 9 + i)), t * 2 + i)); }
    const gasp = t >= T.rio;
    show(mom, { x: RX + 1.1, z: 0.9, face: -0.5, squash: breathe(t, 1) * settle(t, T.rio + 0.15, 0.1), y: hop(t, T.rio + 0.15, 0.14), look: V(bx, 0.9, 3.0), handL: gasp ? V(RX + 1.1 - 0.17, 1.35, 1.3) : talk(t, RX + 1.1, 0.9, -1, 2), wL: gasp ? 1 : 0.5,
      handR: gasp ? V(RX + 1.1 + 0.17, 1.35, 1.3) : V(RX + 1.1 + 0.35, 1.0, 1.2), wR: gasp ? 1 : 0.3, ...moodAt(t, [[0, 'happy'], [T.rio, 'surprised'], [T.resto, 'worried']]) }, t, 72);
    mom.head.getWorldPosition(head.m);
    if (sad) { qM.forEach((m, i) => G(m, head.b, [-0.2, 0.2, 0.0][i], [0.4, 0.4, 0.62][i] + 0.04 * Math.sin(t * 5 + i), popIn(t, T.nunca + 0.1 * i, c[11]) * 0.55, 0.12 * Math.sin(t * 4 + i))); }
    if (t >= T.rio && t < T.resc) G(bang[0], head.m, 0.4, 0.5, popIn(t, T.rio, T.resc) * 0.8, 0.1 * Math.sin(t * 7));
  } else boyG.visible = false;

  // ---------------- REDACCIÓN ----------------
  if (seg === 'N') {
    const tp = T.pasaje - 0.1, ty = lin(t, T.conv, T.conv + 0.5), typing = Math.sin(t * 26);
    show(reporter, { x: NX - 0.5, y: 0, z: -0.15, face: 0.45, squash: breathe(t) * settle(t, T.dan, 0.1), y2: 0, look: t < T.error ? V(NX + 1.0, 1.4, 3.0) : V(NX - 0.5, 1.3, 3.2), handL: V(NX - 0.25, 1.18 + 0.04 * typing, 0.4), wL: 1, handR: V(NX + 0.15, 1.18 - 0.04 * typing, 0.4), wR: 1,
      ...moodAt(t, [[0, 'neutral'], [T.nombre, 'worried'], [T.dan, 'neutral'], [T.error, 'sly'], [T.db, 'surprised']]) }, t, 80);
    reporter.head.getWorldPosition(head.r);
    if (t >= T.dan - 0.2 && t < T.error) { ticketBig.visible = true; const s = Math.max(popIn(t, T.dan - 0.2, T.error + 0.1), 0.001); ticketBig.scale.setScalar(s * 0.55); ticketBig.position.set(NX - 0.55, 2.05, 0.8); ticketBig.rotation.z = -0.06;
      ticketTop.visible = true; ticketTop.scale.setScalar(s * 0.55); ticketTop.position.set(NX - 0.55, 2.38, 0.8); ticketTop.rotation.z = -0.06; }
    if (t >= T.db - 0.3) { headline.visible = true; const s = Math.max(back(lin(t, T.db - 0.3, T.db + 0.2)), 0.001); headline.scale.setScalar(s * 0.6); headline.position.set(NX - 0.5, 0.85, 0.9); headline.rotation.z = 0.05; }
    if (t < T.pasaje) qM.forEach((m, i) => G(m, V(NX - 1.45, 3.6, NZ + 0.5), [-0.35, 0.35, 0][i] * 0, [0, 0, 0][i], 0));
    if (t >= c[11] && t < T.dan - 0.4) G(qM[0], head.r, 0.5, 0.62, popIn(t, c[11] + 0.3, T.dan - 0.3) * 0.8, 0.1 * Math.sin(t * 6));
  }

  // ---------------- OFICINA ----------------
  if (seg === 'O') {
    const sit = prog(t, c[12], c[12] + 0.4), close = prog(t, T.inv - 0.1, T.inv + 0.5), st = prog(t, T.sin - 0.2, T.sin + 0.15);
    show(fbiAgent, { x: OX + 0.2, z: -0.55, face: -0.4, squash: breathe(t) * settle(t, T.sin, 0.12), y: hop(t, T.inv - 0.1, 0.1) + 0.02 * 0,
      look: t < T.sin ? V(OX + 0.4, 1.0, 3.0) : V(OX + 0.4, 1.4, 3.2), handL: V(OX - 0.1, 0.85, 0.25), wL: 1, handR: V(OX + 0.5, 0.85, 0.25), wR: 1,
      ...moodAt(t, [[0, 'neutral'], [T.fbi, 'worried'], [T.sin, 'neutral']]) }, t, 90);
    fbiAgent.head.getWorldPosition(head.f);
    folder.visible = true; folder.position.set(OX + 0.2, 0.72, 0.3); folder.rotation.set(-1.2, 0, 0.0); folder.scale.setScalar(Math.max(back(lin(t, c[12] + 0.1, c[12] + 0.5)), 0.001));
    if (t >= T.sin - 0.1) { stamp.visible = true; const d = back(lin(t, T.sin - 0.1, T.sin + 0.3)); stamp.position.set(OX + 0.2, 0.76, 0.34); stamp.scale.setScalar(Math.max(d * 0.55, 0.001)); stamp.rotation.set(-1.2, 0, 0.22); }
    if (t >= T.fbi && t < T.sin) G(bang[1], head.f, 0.42, 0.55, popIn(t, T.fbi, T.sin) * 0.75, 0.1 * Math.sin(t * 7));
  }
}
k.follow(() => head.c);

// ---------------- lista de tomas ----------------
// A = avión, C = cabina, P = pista, B = bosque, R = río, N = redacción, O = oficina. `cut: true` solo al cambiar de lugar.
k.shots([
  // AVIÓN 0-6,7 (gancho: el hombre ENTERO en la puerta, de noche con lluvia)
  { t: 0, pos: [AX, 1.55, 5.4], look: [AX, 1.5, -0.4] },
  { t: 1.3, pos: [AX + 0.3, 0.3, 3.8], look: [AX, 1.75, -0.4] },                                             // contrapicado: luna y nubes detrás
  { t: 2.3, pos: [AX, 1.95, 2.8], look: [AX, 1.95, -0.4] },                                                    // anteojos oscuros
  { t: 3.2, pos: [AX - 0.4, 1.75, 3.4], look: [AX - 0.3, 1.7, -0.4] },                                       // la bolsa
  { t: 4.0, pos: [AX + 1.0, 2.8, 11.5], look: [AX + 0.8, 2.6, 0] },                                          // general: el avión en la noche
  { t: 5.35, pos: [AX + 0.5, 2.2, 6.6], look: [AX + 0.2, 1.9, -0.4] },                                       // más cerca
  // CABINA 6,7-16,5
  { t: c[2], pos: [CX + 0.5, 1.2, 4.4], look: [CX + 0.55, 1.2, -0.4], cut: true },                           // el hombre sentado
  { t: 7.45, pos: [CX + 0.9, 1.15, 2.6], look: [CX + 0.85, 1.1, 0.3] },                                      // el pasaje
  { t: 8.35, pos: [CX - 0.2, 1.6, 8.8], look: [CX - 0.2, 1.4, -0.4] },                                       // la fila entera
  { t: 9.2, pos: [CX + 1.1, 0.55, 4.0], look: [CX + 0.6, 1.3, -0.4] },                                       // contrapicado
  { t: c[3], pos: [CX - 0.5, 1.7, 7.5], look: [CX - 0.4, 1.7, -0.4] },                                       // despegan: las ventanillas
  { t: 10.85, pos: [CX + 0.2, 1.3, 4.5], look: [CX + 0.25, 1.25, 0] },                                       // la nota
  { t: 12.0, pos: [CX - 0.1, 1.5, 2.7], look: [CX - 0.1, 1.45, 0.7] },                                       // ella lee
  { t: 12.95, pos: [CX + 0.6, 1.5, 2.8], look: [CX + 0.6, 1.45, -0.4] },                                     // él
  { t: 13.85, pos: [CX + 0.45, 1.0, 3.0], look: [CX + 0.5, 0.98, 0.4] },                                     // el maletín cerrado
  { t: c[4], pos: [CX + 0.3, 1.4, 4.3], look: [CX + 0.3, 1.35, 0] },                                         // pide
  { t: 15.85, pos: [CX - 0.1, 1.5, 3.1], look: [CX - 0.1, 1.45, 0.7] },                                      // ella
  // PISTA 16,5-23,3
  { t: CUT.pista, pos: [PX - 2.4, 1.3, 6.6], look: [PX - 2.4, 1.0, 0.3], cut: true },                        // los cuatro paracaídas
  { t: 17.5, pos: [PX - 0.3, 2.0, 10.5], look: [PX - 0.3, 1.8, -0.5] },                                      // general: avión y escalera
  { t: 18.25, pos: [PX - 0.1, 1.5, 5.6], look: [PX - 0.1, 1.2, -0.5] },                                      // bajan los pasajeros
  { t: 19.35, pos: [PX - 1.7, 1.0, 4.4], look: [PX - 1.7, 0.9, -0.1] },                                      // felices
  { t: 20.3, pos: [PX + 0.4, 2.3, 5.2], look: [PX + 0.6, 2.2, -0.5] },                                       // suben la bolsa
  { t: 21.05, pos: [PX + 1.1, 3.4, 3.4], look: [PX + 1.1, 3.35, -0.8] },                                     // la recibe
  { t: c[6], pos: [PX + 1.5, 3.75, 2.5], look: [PX + 1.5, 3.7, -0.8] },                                   // primer plano
  { t: 22.5, pos: [PX + 1.2, 1.9, 4.7], look: [PX + 1.5, 3.3, -0.8] },                                       // contrapicado
  // AVIÓN 23,3-29,1
  { t: c[7], pos: [AX + 1.8, 2.7, 10], look: [AX + 0.8, 2.3, 0], cut: true },                                // despega
  { t: 24.35, pos: [AX + 0.2, 1.6, 5.3], look: [AX, 1.7, -0.4] },                                            // en la puerta
  { t: 25.15, pos: [AX + 0.6, 1.25, 6.6], look: [AX + 0.6, 1.1, -0.4] },                                      // se abre la escalera
  { t: 26.15, pos: [AX + 0.2, 1.8, 3.4], look: [AX, 1.85, -0.4] },                                           // primer plano
  { t: 27.0, pos: [AX + 0.6, 3.6, 12], look: [AX + 0.4, 2.5, 0] },                                           // general con luna
  { t: 27.95, pos: [AX + 0.4, 1.7, 5.5], look: [AX + 0.3, 1.3, -0.4] },                                      // salta
  { t: 28.65, pos: [AX + 0.6, 0.6, 6.0], look: [AX + 0.6, 0.3, -0.4], glide: true },                         // cae entre las nubes
  { t: 29.06, pos: [AX + 1.0, -1.7, 6.6], look: [AX + 1.0, -1.9, -0.4], glide: true },
  // BOSQUE 29,1-33,1
  { t: c[8], pos: [BX - 0.2, 2.4, 10.5], look: [BX - 0.2, 1.5, 0], cut: true },                              // agentes con linternas
  { t: 30.0, pos: [BX - 0.2, 1.4, 5.4], look: [BX - 0.2, 1.3, 0] },
  { t: 30.9, pos: [BX + 1.2, 1.55, 3.3], look: [BX + 1.2, 1.5, 0.5] },                                       // primer plano
  { t: 31.9, pos: [BX + 1.0, 0.5, 6.0], look: [BX + 0.4, 2.0, 0] },                                          // contrapicado a los árboles
  { t: 32.55, pos: [BX, 1.7, 7.4], look: [BX, 1.4, 0] },
  // RÍO 33,1-41,2
  { t: c[9], pos: [RX + 0.3, 2.4, 10], look: [RX + 0.3, 1.3, 0], cut: true },                                // general
  { t: 34.05, pos: [RX - 0.6, 1.0, 4.4], look: [RX - 0.5, 0.8, 0.2] },                                       // el nene cava
  { t: 35.15, pos: [RX - 0.55, 0.85, 3.0], look: [RX - 0.55, 0.8, 0.4] },                                    // los tres paquetes
  { t: 36.3, pos: [RX + 0.25, 1.6, 8.8], look: [RX + 0.25, 1.2, 0] },                                          // los levanta
  { t: c[10], pos: [RX - 0.6, 1.0, 2.5], look: [RX - 0.6, 0.95, 0.3] },                                      // su cara
  { t: 38.25, pos: [RX + 0.4, 1.3, 4.9], look: [RX + 0.4, 1.0, 0.4] },                                       // con la mamá
  { t: 39.15, pos: [RX + 0.2, 2.2, 10.5], look: [RX + 0.2, 1.1, 0] },                                        // general
  { t: 40.2, pos: [RX - 0.5, 1.05, 3.4], look: [RX - 0.5, 0.95, 0.3] },                                      // su cara
  // REDACCIÓN 41,2-47,2
  { t: c[11], pos: [NX - 1.05, 1.95, 5.8], look: [NX - 1.05, 1.9, NZ], cut: true },                             // el afiche con "?"
  { t: 42.3, pos: [NX - 0.4, 1.5, 6.4], look: [NX - 0.4, 1.4, 0] },
  { t: 43.5, pos: [NX - 0.5, 1.55, 4.0], look: [NX - 0.5, 1.5, 0.5] },                                       // el pasaje
  { t: 44.55, pos: [NX - 0.45, 1.6, 4.2], look: [NX - 0.45, 1.55, 0.2] },                                      // la máquina
  { t: 45.4, pos: [NX - 0.5, 1.5, 4.5], look: [NX - 0.5, 1.4, 0.3] },
  { t: 46.1, pos: [NX - 0.5, 1.45, 5.0], look: [NX - 0.5, 1.35, 0.5] },                                      // el titular
  { t: 46.75, pos: [NX - 0.5, 1.6, 2.7], look: [NX - 0.5, 1.55, 0] },                                        // cara
  // OFICINA 47,2-51,9
  { t: c[12], pos: [OX + 0.2, 2.1, 9.4], look: [OX + 0.2, 1.7, 0], cut: true },
  { t: 48.2, pos: [OX + 0.2, 1.4, 5.0], look: [OX + 0.2, 1.3, -0.3] },
  { t: 49.1, pos: [OX + 0.2, 1.45, 3.4], look: [OX + 0.2, 1.4, -0.3] },
  { t: 49.95, pos: [OX + 0.2, 1.3, 3.2], look: [OX + 0.2, 1.1, 0.1] },                                      // el sello
  { t: 50.8, pos: [OX - 0.5, 1.8, 6.8], look: [OX - 0.4, 1.6, 0] },
  // AVIÓN 51,9-57,1 (igual que el cuadro 0)
  { t: c[13], pos: [AX + 0.8, 2.6, 10], look: [AX + 0.6, 2.2, 0], cut: true },
  { t: 52.7, pos: [AX, 1.55, 5.4], look: [AX, 1.5, -0.4] },                                                  // el hombre en la puerta
  { t: 52.95, pos: [AX + 0.3, 1.7, 5.4], look: [AX + 0.3, 1.3, -0.4] },                                      // salta
  { t: 53.38, pos: [AX + 0.6, 0.6, 6.0], look: [AX + 0.6, 0.3, -0.4], glide: true },                         // cae
  { t: 53.78, pos: [AX + 1.0, -1.7, 6.6], look: [AX + 1.0, -1.9, -0.4], glide: true },
  { t: 53.8, pos: [AX + 1.0, 2.6, 12.5], look: [AX + 0.8, 2.4, 0] },                                         // general con la luna
  { t: 55.7, pos: [AX + 1.6, 3.4, 11], look: [AX + 0.9, 2.7, 0] },
], { sway: 0.02, push: 0.06, move: 0.3 });

// ---------------- carteles (fecha y lugar en el cartel, no en la voz) ----------------
tag({ text: 'EE. UU., 1971', big: true, off: BIG, from: -0.4, to: 4.45 });
tag({ text: 'Nunca apareció', big: true, off: BIG, from: c[1] + 0.1, to: c[2] - 0.05 });
tag({ text: 'Pagó en efectivo', big: true, off: BIG, from: T.efectivo - 0.3, to: T.fila - 0.1 });
tag({ text: 'Última fila', big: true, off: BIG, from: T.fila - 0.1, to: c[3] - 0.05 });
tag({ text: 'Una nota', big: true, off: BIG, from: T.nota - 0.1, to: T.bomba - 0.25 });
tag({ text: '¡Una bomba!', big: true, off: BIG, from: T.bomba - 0.25, to: c[4] - 0.05 });
tag({ text: '$200.000', big: true, off: BIG, from: T.dosc - 0.1, to: CUT.pista - 0.05 });
tag({ text: '4 paracaídas', big: true, off: BIG, from: CUT.pista + 0.05, to: c[5] - 0.05 });
tag({ text: 'Pasajeros libres', big: true, off: BIG, from: T.solt - 0.1, to: T.entreg - 0.15 });
tag({ text: 'Él recibe todo', big: true, off: [540, 1250], from: T.entreg - 0.15, to: c[6] - 0.05 });
tag({ text: 'Lo más raro', big: true, off: BIG, from: c[6] + 0.05, to: c[7] - 0.05 });
tag({ text: 'Escalera abierta', big: true, off: BIG, from: T.escal - 0.2, to: T.plena - 0.2 });
tag({ text: 'De noche', big: true, off: BIG, from: T.plena - 0.15, to: JUMP2 + 0.2 });
tag({ text: '¡Se tiró!', big: true, off: BIG, from: JUMP2 + 0.2, to: c[8] - 0.05 });
tag({ text: 'Bosques enteros', big: true, off: BIG, from: T.busc - 0.1, to: T.rastro - 0.2 });
tag({ text: 'Ni rastro', big: true, off: BIG, from: T.rastro - 0.2, to: c[9] - 0.05 });
tag({ text: '1980', big: true, off: BIG, from: c[9] - 0.05 + 0.1, to: T.nene - 0.15 });
tag({ text: 'Un nene de 8 años', big: true, off: BIG, from: T.nene - 0.15, to: T.tres - 0.15 });
tag({ text: '3 paquetes', big: true, off: BIG, from: T.tres - 0.15, to: T.rio - 0.15 });
tag({ text: 'Orilla del río', big: true, off: BIG, from: T.rio - 0.15, to: c[10] - 0.05 });
tag({ text: 'Era del rescate', big: true, off: BIG, from: c[10] + 0.05, to: T.resto - 0.2 });
tag({ text: 'Falta casi todo', big: true, off: BIG, from: T.resto - 0.2, to: c[11] - 0.05 });
tag({ text: '¿Quién era?', big: true, off: BIG, from: c[11] + 0.45, to: T.pasaje - 0.15 });
tag({ text: 'En el pasaje', big: true, off: [540, 1250], from: T.pasaje - 0.15, to: T.error - 0.15 });
tag({ text: 'Error de prensa', big: true, off: BIG, from: T.error - 0.15, to: T.db - 0.3 });
tag({ text: 'Nombre equivocado', big: true, off: BIG, from: T.db - 0.3, to: c[12] - 0.05 });
tag({ text: '45 años', big: true, off: BIG, from: c[12] + 0.05, to: T.inv - 0.1 });
tag({ text: 'Caso suspendido', big: true, off: BIG, from: T.inv - 0.1, to: T.sin - 0.1 });
tag({ text: 'Sin resolver', big: true, off: BIG, from: T.sin - 0.1, to: c[13] - 0.05 });
tag({ text: '¿Dónde cayó?', big: true, off: BIG, from: T.cayo - 0.2, to: END + 1 });

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
for (let t_ = 0.5; t_ < 4.4; t_ += 1.1) sfx(t_, 'hiss', 0.15);
sfx(T.efectivo, 'tap', 0.4); sfx(T.nota, 'tap', 0.4);
sfx(T.bomba, 'boom', 0.45); sfx(T.dosc, 'tap', 0.4);
sfx(CUT.pista + 0.1, 'thud', 0.4); sfx(CUT.pista + 0.38, 'thud', 0.4); sfx(CUT.pista + 0.66, 'thud', 0.4); sfx(CUT.pista + 0.94, 'thud', 0.4);
sfx(T.entreg + 0.55, 'clang', 0.4); sfx(c[6] - 0.15, 'riser', 0.3);
sfx(c[7] + 0.45, 'riser_to', 1); sfx(c[7] + 0.52, 'boom', 0.55);                // el silencio del impacto
sfx(T.escal, 'clang', 0.45); sfx(T.escal + 0.1, 'hiss', 0.4);
sfx(JUMP2 + 0.1, 'whoosh', 0.6); sfx(JUMP2 + 0.75, 'puff', 0.4);
sfx(T.rastro, 'tap', 0.3);
sfx(T.tres, 'pop', 0.5); sfx(T.rio, 'tap', 0.3);
sfx(c[11] + 0.45, 'riser_to', 1); sfx(c[11] + 0.52, 'boom', 0.5);               // segundo impacto: el nombre
sfx(T.dan, 'tap', 0.4); sfx(T.db, 'boom', 0.4);
sfx(T.sin, 'thud', 0.6);
sfx(JUMP3 + 0.1, 'whoosh', 0.6); sfx(JUMP3 + 0.75, 'puff', 0.4);

k.run(frame);
