// Episodio (misterios, lote 4, variante "compartir"): las zapatillas con pies del mar de Salish (desde 2007).
// RESPETO: son personas que murieron. Nunca se ve un pie ni un resto: solo zapatillas CERRADAS, gente que las
// encuentra y reacciona, policía y forenses. La burla va a las teorías ("¡asesino serial!"), nunca a las víctimas.
// Decorados lado a lado en x:
//   0 PLAYA (isla, la chica)   40 OTRA ISLA (muelle, el paseante y el policía)   80 PUEBLO (las teorías)
//   120 LABORATORIO (lupa, broma, mapa con alfileres, ADN)   160 FONDO DEL MAR   200 PILETA (el corcho)   240 MAPA
// Bandos por color: la chica amarillo; policía azul marino; forense blanco; los de las teorías rojo y verde.
//
// Lista de tomas (cada una 1,5-2,5 s; qué suma cada eslabón):
//   0,0  PLAYA   la chica levanta la zapatilla de la espuma; cartel "¿QUÉ HAY ADENTRO?"     (gancho)
//   1,6  PLAYA   zoom: la zapatilla sube a la altura de la cara
//   3,0  PLAYA   cara: la abre, se asusta, "!" al costado
//   4,4  ISLA 2  corte: una ola deja otra zapatilla a los pies de un paseante                (+ segunda zapatilla)
//   6,4  ISLA 2  zoom: se agacha y la levanta
//   8,3  ISLA 2  primer plano: da vuelta la suela, "12" pintado                              (+ talle 12 como objeto)
//  10,0  ISLA 2  llega el policía con su libreta                                             (+ autoridad)
//  11,9  ISLA 2  cara del policía: "¿Dos en una semana?"
//  13,1  ISLA 2  muestra la libreta "1 en 1.000.000"                                          (burla, antes del 15)
//  14,8  PLAYA   corte: las olas traen zapatillas una por una                                (+ zapatillas en la arena)
//  16,8  PLAYA   el policía marca palitos en una tabla: llega a 5                             (+ cifra como objeto)
//  19,1  PUEBLO  corte: vecino con el diario "¿ASESINO SERIAL?"                               (+ pánico)
//  21,0  PUEBLO  zoom: grita
//  22,0  PUEBLO  la reportera: "¡ES LA MAFIA!"
//  23,0  LAB     corte: la forense con la lupa sobre la zapatilla en la bolsa                (+ ciencia)
//  24,9  LAB     zoom a la lupa
//  26,0  LAB     planilla "CORTES: 0"
//  26,9  LAB     llega otra caja: re-gancho "lo más raro"
//  29,0  LAB     salen algas y un hueso de animal                                            (+ la broma)
//  31,6  LAB     sello "BROMA" en la planilla, la forense enojada
//  33,2  LAB     mapa con alfileres que se llenan: 20+                                       (+ mapa)
//  35,3  LAB     glide por el mapa
//  37,3  LAB     tarjetas "?" que se dan vuelta a "✓"                                        (+ nombres)
//  39,6  LAB     zoom a las tarjetas
//  41,5  PLAYA   atardecer: la chica y el policía dejan flores (respeto)
//  43,2  PLAYA   cerca: caras tristes
//  44,8  PUEBLO  corte: impacto "0 CRÍMENES EN CANADÁ", al vecino se le cae el diario       (revelación)
//  47,6  MAR     corte: fondo del mar, cangrejo, la zapatilla se suelta y sube               (porqué, 15-20 % final)
//  49,8  MAR     zoom al cangrejo y la zapatilla
//  51,8  MAR     zapatilla grande en corte: suela con burbujas de aire, sube a la superficie
//  54,2  MAR     glide hacia arriba: flota en la superficie
//  56,5  PILETA  corte: el corcho en la pileta, flechas de corriente (analogía)
//  58,6  PILETA  zoom: el corcho da vueltas
//  60,1  PILETA  el corcho llega a la orilla, la chica lo levanta
//  61,1  MAPA    corte: zapatillas que viajan hasta la costa; cartel "COLUMBIA BRITÁNICA · DESDE 2007"
//  63,9  PLAYA   corte: fila de zapatillas en la arena (loop con el cuadro 0)
//  64,9  PLAYA   el vecino del diario, avergonzado ("No era un asesino")
//  65,9  PLAYA   la chica con la zapatilla ("Eran zapatillas")
//  67,0  PLAYA   cola sin voz: "MANDÁSELO A ALGUIEN QUE VE MISTERIOS EN TODO"
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, lamp } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('pies', { sky: [[0, '#4a5b8c'], [0.5, '#8ea6c8'], [1, '#efdcc4']], light: { ambient: 1.6, sun: 1.6 } });
const { scene, c, at, END, sfx, tag, timing } = k;
const BX = 0, IX = 40, PX = 80, LX = 120, SX = 160, PLX = 200, MX = 240;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };

// ---------------- tiempos ----------------
const T = {
  levanta: at('levanta'), abre: at('abre'), pie0: at('pie'),
  seis: at('seis', c[1]), isla: at('isla', c[1]), derecho: at('derecho', c[1]), talle1: at('talle', c[1]),
  dos: at('dos', c[2]), millon: at('millon', c[2]), vez: at('vez', c[2]),
  menos: at('menos', c[3]), cinco: at('cinco', c[3]),
  teorias: at('teorias', c[4]), asesino: at('asesino', c[4]), mafia: at('mafia', c[4]),
  lupa: at('lupa', c[5]), ni: at('ni', c[5] + 1),
  raro: at('raro', c[6]), pata: at('pata', c[6]), algas: at('algas', c[6]), broma: at('broma', c[6]),
  verdad: at('verdad', c[7]), veinte: at('veinte', c[7]),
  adn: at('adn', c[8]), mayoria: at('mayoria', c[8]), nombre: at('nombre', c[8]),
  agua: at('agua', c[9]),
  imp: at('y', c[10]), canada: at('canada', c[10]), crimen: at('crimen', c[10]),
  tobillo: at('tobillo', c[11]), suelta: at('suelta', c[11]),
  espuma: at('espuma', c[12]), flota: at('flota', c[12]),
  corcho: at('corcho', c[13]), corriente: at('corriente', c[13]), orilla: at('orilla', c[13]),
  llegaron: at('llegaron', c[14]), dosmil: at('dos', c[14]),
  asesino15: at('asesino', c[15]), eran: at('eran', c[15]),
};
const VOZ = timing.words[timing.words.length - 1].end;
T.desap0 = at('desaparecida', c[8]) - 0.1;

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const sphere = (r, color, w = 0.012) => outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), flat(color)), w);

/** Zapatilla deportiva cerrada (la punta hacia +x). Nunca se ve nada adentro: el cuello lleva la media blanca. */
function makeShoe(upper = 0x3f6ea8, accent = 0xffffff, { s = 1, num = '' } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(s); g.userData.s0 = s; scene.add(g);
  const body = new THREE.Group(); g.add(body); g.userData.body = body;
  const sole = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.045, 0.13), flat(0xf6f3ea)), 0.012); sole.position.y = 0.03; body.add(sole);
  const gum = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.335, 0.014, 0.125), flat(0x8f8070)), 0.008); gum.position.y = 0.007; body.add(gum);
  const up = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), flat(upper)), 0.012); up.scale.set(1.6, 0.66, 0.62); up.position.set(0.01, 0.075, 0); body.add(up);
  const heel = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.11, 18), flat(upper)), 0.012); heel.position.set(-0.085, 0.11, 0); body.add(heel);
  const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.014, 8, 22), flat(0x2b2f3a)), 0.006); rim.rotation.x = PI / 2; rim.position.set(-0.085, 0.166, 0); body.add(rim);
  const sock = new THREE.Mesh(new THREE.CircleGeometry(0.052, 20), flat(0xeeeeee)); sock.rotation.x = -PI / 2; sock.position.set(-0.085, 0.167, 0); body.add(sock);
  const sockUp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.052, 0.05, 18), flat(0xeeeeee)), 0.008); sockUp.position.set(-0.085, 0.19, 0); body.add(sockUp);
  const tongue = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.016, 0.07), flat(accent)), 0.006); tongue.position.set(-0.02, 0.145, 0); tongue.rotation.z = 0.55; body.add(tongue);
  for (const x of [0.0, 0.035, 0.07]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.008, 0.08), basic(0xffffff)); l.position.set(x, 0.132 - x * 0.45, 0); l.rotation.z = 0.35; body.add(l); }
  for (const z of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.028, 0.004), basic(accent)); st.position.set(0.0, 0.075, z * 0.061); st.rotation.z = -0.28; body.add(st); }
  const bottom = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.125), new THREE.MeshBasicMaterial({ map: canvasTex(512, 196, (c2, W, H) => {
    c2.fillStyle = '#8f8070'; c2.fillRect(0, 0, W, H); c2.strokeStyle = '#5e5246'; c2.lineWidth = 10;
    for (let x = 20; x < W; x += 34) { c2.beginPath(); c2.moveTo(x, 18); c2.lineTo(x + 14, H / 2); c2.lineTo(x, H - 18); c2.stroke(); }
    if (num) { c2.fillStyle = '#ffd23a'; c2.strokeStyle = '#1e1428'; c2.lineWidth = 14; c2.font = '800 150px Montserrat'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.strokeText(num, W / 2, H / 2 + 8); c2.fillText(num, W / 2, H / 2 + 8); }
  }) }));
  bottom.rotation.x = PI / 2; bottom.position.y = -0.002; body.add(bottom);
  return g;
}

/** Cartel con varias líneas (texto grande). */
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };

// signos
const bang4 = k.glyph('!', '#ffd23a', 0.32), bang = k.glyph('!', '#ffd23a', 0.32), bang2 = k.glyph('!', '#ffd23a', 0.32), bang3 = k.glyph('!', '#ffd23a', 0.32);
const qm = k.glyph('?', '#ffd23a', 0.32), qm2 = k.glyph('?', '#ffd23a', 0.3), ok = k.glyph('✓', '#59c36a', 0.34);
const sparks = Array.from({ length: 5 }, () => k.glyph('✦', '#fff1a8', 0.16));
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(5);

// =====================================================================================
// PLAYA (pedazo de costa del Pacífico: arena gris, troncos de deriva, pinos, islas y montañas con nieve)
// =====================================================================================
function sandTex(seed, base = '#d9c9a6') {
  const t = canvasTex(512, 512, (g, W) => { g.fillStyle = base; g.fillRect(0, 0, W, W); const r = rng(seed);
    for (let i = 0; i < 420; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,100,70,0.18)' : 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(r() * W, r() * W, 2 + r() * 6, 1 + r() * 3, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 30; i++) { g.fillStyle = ['#8a8a96', '#6e6a74', '#a89a8a'][i % 3]; g.beginPath(); g.ellipse(r() * W, r() * W, 5 + r() * 8, 4 + r() * 5, r() * 3, 0, 7); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 6); return t;
}
function islands(cx, z, w, h, seed, { body = '#3f5f5a', far = false } = {}) {
  return picture(scene, w, h, cx, h / 2 - 0.05, z, (g, W, H) => {
    const r = rng(seed);
    if (!far) {
      g.fillStyle = '#5d6a96'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 8; i++) { const x = i / 8 * W; g.lineTo(x, H * (0.18 + r() * 0.3)); } g.lineTo(W, H); g.fill();
      g.fillStyle = '#eef0ff'; for (let i = 0; i < 6; i++) { const x = r() * W, y = H * (0.2 + r() * 0.15); g.beginPath(); g.moveTo(x - 30, y + 22); g.lineTo(x, y); g.lineTo(x + 30, y + 22); g.fill(); }
    }
    g.fillStyle = body; g.beginPath(); g.moveTo(0, H);
    for (let i = 0; i <= 3; i++) { const x0 = i / 3 * W; g.lineTo(x0, H * 0.7); g.quadraticCurveTo(x0 + W / 6, H * (0.5 + r() * 0.1), x0 + W / 3, H * 0.72); }
    g.lineTo(W, H); g.fill();
    for (let i = 0; i < 90; i++) { const x = r() * W, y = H * (0.6 + r() * 0.12), s = 8 + r() * 10; g.fillStyle = r() < 0.5 ? '#2f4a46' : '#365650'; g.beginPath(); g.moveTo(x - s * 0.6, y + s * 1.4); g.lineTo(x, y - s); g.lineTo(x + s * 0.6, y + s * 1.4); g.fill(); }
  }, 512);
}
function rockK(x, z, s = 1, color = 0x7a7486, seed = 1) {
  const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.4 * s, 0), flat(color)), 0.016); m.scale.set(1.3, 0.7, 1); m.rotation.y = seed; m.position.set(x, 0.1 * s, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m;
}
function log(x, z, len, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, 0.12, z); g.rotation.y = rot; scene.add(g);
  const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, len, 14), flat(0xb49a7a)), 0.014); m.rotation.z = PI / 2; m.castShadow = true; g.add(m);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), basic(0xd9c4a0)); e.position.x = s * (len / 2 + 0.001); e.rotation.y = s * PI / 2; g.add(e); }
  return g;
}
const foams = [];
/** Mar con espuma que va y viene (z0 = dónde rompe la ola). */
function sea(cx, z0, { color = '#4f8aa8', seed = 1 } = {}) {
  const t = canvasTex(512, 512, (g, W) => { g.fillStyle = color; g.fillRect(0, 0, W, W); const r = rng(seed);
    for (let i = 0; i < 70; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(20,40,80,0.25)'; g.lineWidth = 3; const x = r() * W, y = r() * W; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 15, y - 6, x + 30, y); g.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 8);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshLambertMaterial({ map: t })); water.rotation.x = -PI / 2; water.position.set(cx, 0.012, z0 - 20); water.receiveShadow = true; scene.add(water);
  const foamT = canvasTex(512, 64, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) g.lineTo(x, H * 0.35 + 10 * Math.sin(x * 0.09)); g.lineTo(W, H); g.fill(); });
  foamT.wrapS = THREE.RepeatWrapping; foamT.repeat.set(6, 1);
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(60, 0.9), new THREE.MeshBasicMaterial({ map: foamT, transparent: true, depthWrite: false })); foam.rotation.x = -PI / 2; foam.position.set(cx, 0.02, z0); scene.add(foam);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.2), new THREE.MeshBasicMaterial({ color: 0x8a7a60, transparent: true, opacity: 0.25, depthWrite: false })); wet.rotation.x = -PI / 2; wet.position.set(cx, 0.008, z0 + 0.4); scene.add(wet);
  foams.push({ foam, t, z0 }); return water;
}

surface(scene, sandTex(3), 44, 30, BX, 0.001, 0, true);
sea(BX, -1.6, { seed: 3 });
islands(BX, -22, 54, 9, 5);
islands(BX + 4, -14, 30, 3.6, 9, { body: '#4a6a62', far: true });
for (const [x, z, h] of [[-3.4, -1.0, 3.2], [-4.4, -0.2, 3.6], [-5.6, 0.6, 3.0], [3.8, -0.6, 3.0], [4.8, 0.3, 3.4]]) k.tree(BX + x, z, { pine: true, leaf: 0x2f5a4a, h });
log(BX - 1.9, -0.7, 2.2, 0.25); log(BX + 2.3, 0.6, 1.6, -0.5); log(BX + 2.1, -0.9, 1.3, 0.9);
rockK(BX - 2.7, 0.4, 1.0, 0x7a7486, 1); rockK(BX + 3.0, -0.2, 0.8, 0x6e6a7a, 2); rockK(BX - 0.9, -1.25, 0.5, 0x7a7486, 3);
k.cloud(BX - 3.2, 6.8, -12, 1.0); k.cloud(BX + 3.6, 7.4, -12, 0.9);
k.birds([[BX - 2, 4.6, 0], [BX - 1, 5.0, 7]], -6);
// gaviota posada en un tronco (se mueve)
const gull = new THREE.Group(); gull.position.set(BX + 2.25, 0.27, 0.62); scene.add(gull);
{ const b = sphere(0.09, 0xf4f4f4, 0.01); b.scale.set(1.5, 1, 1); b.position.y = 0.1; gull.add(b); const h = sphere(0.055, 0xf4f4f4, 0.008); h.position.set(0.12, 0.19, 0); gull.add(h); gull.userData.h = h;
  const bk = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.07, 6), flat(0xf2b63a)), 0.006); bk.rotation.z = -PI / 2; bk.position.set(0.2, 0.185, 0); gull.add(bk);
  const wg = sphere(0.07, 0x9aa0b0, 0.008); wg.scale.set(1.5, 0.6, 1.1); wg.position.set(-0.02, 0.13, 0); gull.add(wg);
  for (const z of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.011, 8), INK); e.position.set(0.15, 0.205, z * 0.05); e.rotation.y = z > 0 ? 0.3 : PI - 0.3; gull.add(e); } }
// fila de zapatillas del final y las que trae la ola en el tramo 3 (las mismas: llegan y se quedan)
const SHOE_COLORS = [[0x3f6ea8, 0xffffff], [0xd6453a, 0xffffff], [0x2b2f3a, 0x59c36a], [0xf0f0f0, 0x3f6ea8], [0x6a4fa0, 0xffd23a], [0x3f8f6b, 0xffffff], [0xe08a24, 0x2b2f3a]];
const ROW = [-1.55, -1.0, -0.45, 0.6, 1.15, 1.7, 2.25].map((x, i) => ({ x: BX + x, z: 0.25 - 0.14 * (i % 2), rot: 0.4 - (i % 3) * 0.35 }));
const rowShoes = ROW.map((r, i) => makeShoe(...SHOE_COLORS[i], { s: 1.25 }));
// tabla de palitos (la cuenta)
const tally = new THREE.Group(); tally.position.set(BX + 1.05, 0, -0.5); scene.add(tally);
block(tally, 0x7a4b2a, -0.04, 0.04, 0, 1.15, 0.03, -0.03, 0.012);
const tallyBoard = k.sign(' ', 0.95, 0.6, { bg: '#f3ead2' }); tallyBoard.position.set(0, 1.25, 0.04); tally.add(tallyBoard);
const tallyMarks = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.34), basic(0x1e1428)); m.position.set(-0.3 + i * 0.12, 1.25, 0.05); tally.add(m); return m; });
const tallyCross = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.045), basic(0xd6453a)); tallyCross.position.set(-0.12, 1.25, 0.055); tallyCross.rotation.z = 0.55; tally.add(tallyCross);
const tallyNum = k.sign('5', 0.24, 0.3, { bg: '#ffd23a' }); tallyNum.position.set(0.3, 1.25, 0.06); tally.add(tallyNum);
// flores (respeto)
const flowers = new THREE.Group(); scene.add(flowers);
{ for (let i = 0; i < 5; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.32, 5), flat(0x3f8f4a)); st.position.set((i - 2) * 0.025, 0.16, 0); st.rotation.z = (i - 2) * 0.12; flowers.add(st);
    const fl = sphere(0.045, [0xffffff, 0xf2c230, 0xd94a6a, 0xffffff, 0xc88ad8][i], 0.008); fl.position.set((i - 2) * 0.06, 0.33 + (i % 2) * 0.04, 0); flowers.add(fl); }
  const wrap = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 10, 1, true), flat(0xf3ead2, { side: THREE.DoubleSide })), 0.008); wrap.rotation.z = PI; wrap.position.y = 0.12; flowers.add(wrap); }

// =====================================================================================
// OTRA ISLA (x = 40): costa de piedras, muelle de madera, bote
// =====================================================================================
surface(scene, sandTex(17, '#c9bca0'), 44, 30, IX, 0.001, 0, true);
sea(IX, -1.4, { color: '#4a7f9e', seed: 7 });
islands(IX, -22, 54, 9, 13);
islands(IX - 3, -13, 26, 3.2, 21, { body: '#4a6a62', far: true });
for (const [x, z, h] of [[-3.8, -0.4, 3.4], [-4.9, 0.5, 3.0], [4.2, -0.2, 3.2], [5.2, 0.7, 2.8]]) k.tree(IX + x, z, { pine: true, leaf: 0x30604c, h });
{ // muelle
  const d = new THREE.Group(); d.position.set(IX + 2.4, 0, -1.2); scene.add(d);
  block(d, 0x9a6a3a, -0.5, 0.5, 0.32, 0.4, 0.4, -6); for (let z = 0.2; z > -6; z -= 1.2) for (const x of [-0.45, 0.45]) block(d, 0x6a4a2a, x - 0.06, x + 0.06, -0.2, 0.62, z + 0.06, z - 0.06, 0.012);
  const boat = new THREE.Group(); boat.position.set(-1.3, 0.05, -3.2); boat.rotation.y = 0.3; d.add(boat); boat.userData.bob = true; d.userData.boat = boat;
  block(boat, 0xd6453a, -0.7, 0.7, 0, 0.3, 0.3, -0.3); block(boat, 0xf3ead2, -0.68, 0.68, 0.24, 0.32, 0.31, -0.31, 0.01);
  globalThis.__boat = boat; }
rockK(IX - 2.3, 0.2, 1.1, 0x6e6a7a, 4); rockK(IX - 1.6, -0.9, 0.6, 0x7a7486, 5); rockK(IX + 1.4, 0.8, 0.5, 0x6e6a7a, 6);
log(IX - 2.6, -0.6, 1.8, 0.6);
k.cloud(IX - 3, 7.0, -12, 1.1); k.cloud(IX + 2.8, 6.4, -12, 0.8);
k.birds([[IX - 1, 4.8, 3], [IX + 1, 5.3, 9]], -6);
const shoe2 = makeShoe(0xf0f0f0, 0xd6453a, { s: 1.25, num: '12' });
const notepad = new THREE.Group(); scene.add(notepad);
{ const p = k.sign('1 en 1.000.000', 0.62, 0.42, { bg: '#fff8dc' }); notepad.add(p); const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.04), basic(0x1e1428)); sp.position.set(0, 0.22, 0.005); notepad.add(sp); }

// =====================================================================================
// PUEBLO (x = 80): fachadas, adoquines, quiosco de diarios
// =====================================================================================
surface(scene, tex.cobble({ base: '#b9b2a2', line: '#8f8878' }, 14, 10), 44, 30, PX, 0.001, 0, true);
facade(scene, PX - 6.6, PX - 4.4, 3.4, -3, { wall: '#c9d4dc', roof: '#4a5468', shutter: '#3f6ea8', awning: '#3f8f6b', seed: 11 });
facade(scene, PX - 4.4, PX - 2.2, 3.0, -3, { wall: '#e9c3a8', roof: '#5a4a58', shutter: '#a8504a', awning: '#c8443a', seed: 12 });
facade(scene, PX - 2.2, PX + 0.1, 3.6, -3, { wall: '#f3e2bd', roof: '#4a5468', shutter: '#4f8f6b', awning: '#3f6ea8', seed: 13 });
facade(scene, PX + 0.1, PX + 2.4, 3.2, -3, { wall: '#d8e3c8', roof: '#5a4a58', shutter: '#6a4fa0', awning: '#e0a030', seed: 14 });
facade(scene, PX + 2.4, PX + 4.6, 3.5, -3, { wall: '#e3cfe6', roof: '#4a5468', shutter: '#3f6ea8', awning: '#c8443a', seed: 15 });
facade(scene, PX + 4.6, PX + 6.8, 3.0, -3, { wall: '#c9d4dc', roof: '#5a4a58', shutter: '#a8504a', awning: '#3f8f6b', seed: 16 });
k.cloud(PX - 2.5, 6.8, -12, 1.0); k.cloud(PX + 3, 7.4, -12, 0.8);
lamp(scene, PX - 2.0, -1.6); lamp(scene, PX + 2.3, -1.6);
{ // quiosco con diarios
  const q = new THREE.Group(); q.position.set(PX + 1.55, 0, -1.2); scene.add(q);
  block(q, 0x3f8f6b, -0.6, 0.6, 0, 1.0, 0.4, -0.4); block(q, 0x2f6b4f, -0.7, 0.7, 1.7, 1.82, 0.5, -0.5);
  for (const x of [-0.62, 0.62]) block(q, 0x2f6b4f, x - 0.03, x + 0.03, 1.0, 1.7, 0.42, 0.36, 0.01);
  for (let i = 0; i < 4; i++) { const p = k.sign(['¿ASESINO?', 'PIES', '¡MAFIA!', 'MISTERIO'][i], 0.26, 0.34, { bg: '#f3ead2' }); p.position.set(-0.42 + i * 0.28, 1.3, 0.43); p.rotation.z = (i - 1.5) * 0.05; q.add(p); } }
const news = k.sign('¿ASESINO SERIAL?', 0.62, 0.42, { bg: '#f3ead2' }); scene.add(news);
const mic = new THREE.Group(); scene.add(mic);
{ const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.2, 8), flat(0x2b2f3a)), 0.006); h.position.y = -0.1; mic.add(h); const b = sphere(0.045, 0x9aa0a8, 0.008); mic.add(b);
  const cube = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.07), flat(0xd6453a)), 0.006); cube.position.y = -0.06; mic.add(cube); }
const tvcam = new THREE.Group(); tvcam.position.set(PX - 1.55, 0, -0.35); tvcam.rotation.y = 0.5; scene.add(tvcam);
{ for (const a of [0, 2.1, 4.2]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.2, 6), flat(0x2b2f3a)), 0.006); l.position.set(0.18 * Math.cos(a), 0.55, 0.18 * Math.sin(a)); l.rotation.set(0.15 * Math.sin(a), 0, -0.15 * Math.cos(a)); tvcam.add(l); }
  block(tvcam, 0x2b2f3a, -0.12, 0.22, 1.12, 1.36, 0.13, -0.13); const lens = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.14, 12), flat(0x1e1428)), 0.008); lens.rotation.z = PI / 2; lens.position.set(0.28, 1.24, 0); tvcam.add(lens);
  const rec = new THREE.Mesh(new THREE.CircleGeometry(0.02, 10), basic(0xff3030)); rec.position.set(0.0, 1.32, 0.135); tvcam.add(rec); tvcam.userData.rec = rec; }

// =====================================================================================
// LABORATORIO (x = 120): mesa, bolsa de evidencia, lupa, mapa con alfileres, tarjetas de ADN
// =====================================================================================
surface(scene, tex.tiles({ base: '#5a6a8a', line: '#3a4466', n: 4, seed: 7 }, 12, 9), 44, 30, LX, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#b8c4d4', line: '#93a0b4', n: 5, seed: 3 }, 16, 5), 40, 12, LX, 6, -1.8);
k.plane(scene, 0x1e1428, 40, 0.06, LX, 0.03, -1.79); k.plane(scene, 0x5a6a8a, 40, 0.9, LX, 0.45, -1.785);
// mesa de acero
block(scene, 0xc9d0da, LX - 1.0, LX + 0.6, 0.86, 0.94, 0.55, -0.35); for (const x of [-0.95, 0.55]) for (const z of [0.5, -0.3]) block(scene, 0x8a93a2, LX + x - 0.03, LX + x + 0.03, 0, 0.86, z + 0.03, z - 0.03, 0.01);
const TABLE = V(LX - 0.25, 0.94, 0.1);
// lámpara colgante con luz
{ const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.0, 5), INK); cord.position.set(LX - 0.25, 4.0, 0.1); scene.add(cord);
  const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 16, 1, true), flat(0x3f8f6b, { side: THREE.DoubleSide })), 0.014); sh.position.set(LX - 0.25, 2.95, 0.1); scene.add(sh);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xfff0b0, transparent: true, opacity: 0.35, depthWrite: false })); gl.position.set(LX - 0.25, 2.8, -1.7); scene.add(gl); }
// zapatilla de la lupa, dentro de una bolsa de evidencia
const shoeLab = makeShoe(0x3f6ea8, 0xffffff, { s: 1.4 }); shoeLab.position.set(TABLE.x - 0.35, TABLE.y, TABLE.z); shoeLab.rotation.y = 0.35;
const bag = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.34), new THREE.MeshBasicMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.22, depthWrite: false })); bag.position.set(TABLE.x - 0.35, TABLE.y + 0.17, TABLE.z); bag.rotation.y = 0.35; scene.add(bag);
{ const lb = k.sign('EVIDENCIA', 0.3, 0.09, { bg: '#ffd23a' }); lb.position.set(0, 0.06, 0.172); bag.add(lb); }
const lens = new THREE.Group(); scene.add(lens);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 26), flat(0xd9a441)), 0.008); lens.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.35 })); lens.add(gl);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.2, 8), flat(0x5a3420)), 0.008); hd.position.set(0.13, -0.16, 0); hd.rotation.z = 0.7; lens.add(hd); }
const sheet = new THREE.Group(); sheet.position.set(LX + 0.05, TABLE.y + 0.01, 0.32); sheet.rotation.x = -PI / 2 + 0.35; scene.add(sheet);
{ const p = k.sign(' ', 0.38, 0.48, { bg: '#ffffff' }); sheet.add(p);
  const l1 = k.sign('CORTES: 0', 0.32, 0.09, { bg: '#ffffff' }); l1.position.set(0, 0.12, 0.004); sheet.add(l1); sheet.userData.l1 = l1;
  const st = k.sign('BROMA', 0.3, 0.12, { bg: '#ffffff', fg: '#d6453a' }); st.position.set(0, -0.1, 0.006); st.rotation.z = 0.2; sheet.add(st); sheet.userData.stamp = st; }
// la caja de la broma: zapatilla con algas y un hueso
const box = new THREE.Group(); scene.add(box);
block(box, 0xb08a5a, -0.3, 0.3, 0, 0.26, 0.22, -0.22); { const lb = k.sign('BROMA?', 0.26, 0.08, { bg: '#f3ead2' }); lb.position.set(0, 0.15, 0.225); box.add(lb); box.userData.lb = lb; }
const shoeJoke = makeShoe(0x2b2f3a, 0xe08a24, { s: 1.4 });
const algae = Array.from({ length: 6 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.26, 0.012), flat([0x3f8f4a, 0x5aa04a, 0x2f6b3a][i % 3])), 0.006); m.geometry.translate(0, 0.13, 0); m.visible = false; scene.add(m); return m; });
const bone = new THREE.Group(); scene.add(bone);
{ const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 8), flat(0xf3ead2)), 0.008); sh.rotation.z = PI / 2; bone.add(sh);
  for (const x of [-0.11, 0.11]) for (const y of [-0.025, 0.025]) { const b = sphere(0.032, 0xf3ead2, 0.008); b.position.set(x, y, 0); bone.add(b); } }
const tweez = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.22, 0.012), flat(0xb9bec8)), 0.005); tweez.geometry.translate(0, -0.11, 0); scene.add(tweez);
// MAPA con alfileres (pared del lab, a la derecha)
const MAPB = { x: LX + 3.2, y: 1.95, w: 2.4, h: 1.7 };
function paintMap(g, W, H, { header = 0 } = {}) {
  const y0 = H * header, h = H - y0;
  g.fillStyle = '#7fbde0'; g.fillRect(0, y0, W, h);
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const r = rng(i + 3), x = r() * W, y = y0 + r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 12, y - 5, x + 24, y); g.stroke(); }
  const P = (fx, fy) => [fx * W, y0 + fy * h];
  const land = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => { const [x, y] = P(...p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.stroke(); };
  land([[0.55, 0], [1, 0], [1, 0.62], [0.9, 0.6], [0.84, 0.5], [0.8, 0.36], [0.7, 0.26], [0.62, 0.14]], '#cfe0a0');                  // continente (Canadá)
  land([[0, 0.12], [0.12, 0.1], [0.3, 0.22], [0.48, 0.36], [0.6, 0.5], [0.62, 0.6], [0.5, 0.62], [0.32, 0.5], [0.15, 0.35], [0, 0.3]], '#cfe0a0');   // isla de Vancouver
  land([[0.38, 0.8], [0.6, 0.72], [0.78, 0.7], [0.9, 0.66], [1, 0.66], [1, 1], [0.38, 1]], '#e6d6a6');                                         // Washington
  g.setLineDash([14, 10]); g.strokeStyle = '#d6453a'; g.lineWidth = 5; g.beginPath(); g.moveTo(...P(0.62, 0.64)); g.lineTo(...P(1, 0.64)); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#2f5a4a'; const r = rng(5); for (let i = 0; i < 40; i++) { const fx = 0.6 + r() * 0.38, fy = 0.03 + r() * 0.2; const [x, y] = P(fx, fy); g.beginPath(); g.moveTo(x - 8, y + 12); g.lineTo(x, y - 10); g.lineTo(x + 8, y + 12); g.fill(); }
  g.font = '800 34px Montserrat'; g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.fillText('CANADÁ', ...P(0.82, 0.32)); g.fillText('EE. UU.', ...P(0.72, 0.9));
  g.font = '600 26px Montserrat'; g.fillStyle = '#1e4a6a'; g.fillText('MAR DE SALISH', ...P(0.2, 0.84));
}
block(scene, 0x7a4b2a, MAPB.x - MAPB.w / 2 - 0.07, MAPB.x + MAPB.w / 2 + 0.07, MAPB.y - MAPB.h / 2 - 0.07, MAPB.y + MAPB.h / 2 + 0.07, -1.76, -1.7, 0.014);
picture(scene, MAPB.w, MAPB.h, MAPB.x, MAPB.y, -1.69, (g, W, H) => paintMap(g, W, H), 768);
const PINS = [[0.62, 0.5], [0.66, 0.56], [0.58, 0.46], [0.7, 0.58], [0.74, 0.5], [0.55, 0.58], [0.8, 0.62], [0.68, 0.45], [0.6, 0.62], [0.77, 0.56], [0.52, 0.52], [0.72, 0.66], [0.64, 0.68], [0.83, 0.68], [0.58, 0.7], [0.88, 0.62], [0.47, 0.64], [0.79, 0.72], [0.68, 0.74], [0.9, 0.7], [0.54, 0.74], [0.62, 0.42]];
const pins = PINS.map(([fx, fy]) => { const g = new THREE.Group(); g.position.set(MAPB.x - MAPB.w / 2 + fx * MAPB.w, MAPB.y + MAPB.h / 2 - fy * MAPB.h, -1.66); scene.add(g);
  const h = sphere(0.035, 0xd6453a, 0.008); h.position.z = 0.05; g.add(h); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 4), INK); n.rotation.x = PI / 2; n.position.z = 0.02; g.add(n); return g; });
const pinCount = k.sign('20+', 0.5, 0.32, { bg: '#ffd23a' }); pinCount.position.set(MAPB.x + MAPB.w / 2 - 0.3, MAPB.y + MAPB.h / 2 - 0.24, -1.64); scene.add(pinCount);
// tarjetas de ADN (pared, a la izquierda del mapa)
const CARDS = { x: LX + 6.4, y: 1.95 };
surface(scene, tex.tiles({ base: '#c4ccd8', line: '#93a0b4', n: 5, seed: 9 }, 6, 2), 8, 5, CARDS.x, 2.5, -1.795);
block(scene, 0x2b2f3a, CARDS.x - 1.35, CARDS.x + 1.35, CARDS.y - 0.9, CARDS.y + 0.9, -1.76, -1.72, 0.014);
{ const t = k.sign('ADN', 0.6, 0.24, { bg: '#ffd23a' }); t.position.set(CARDS.x, CARDS.y + 0.72, -1.7); scene.add(t); }
const cardFront = canvasTex(256, 320, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8ecf2'; g.fillRect(10, 10, W - 20, H - 20); g.fillStyle = '#9aa0b0'; g.beginPath(); g.arc(W / 2, H * 0.36, 56, 0, 7); g.fill(); g.beginPath(); g.ellipse(W / 2, H * 0.86, 92, 70, 0, PI, 2 * PI); g.fill();
  g.font = '800 120px Montserrat'; g.fillStyle = '#ffd23a'; g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('?', W / 2, H * 0.38); g.fillText('?', W / 2, H * 0.38); });
const cardBack = canvasTex(256, 320, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.fillRect(10, 10, W - 20, H - 20); g.fillStyle = '#6a8fd0'; g.beginPath(); g.arc(W / 2, H * 0.34, 52, 0, 7); g.fill(); g.beginPath(); g.ellipse(W / 2, H * 0.78, 88, 66, 0, PI, 2 * PI); g.fill();
  g.fillStyle = '#1e1428'; for (const y of [0.84, 0.9]) g.fillRect(W * 0.22, H * y, W * 0.56, 10); g.font = '800 90px Montserrat'; g.fillStyle = '#59c36a'; g.lineWidth = 10; g.strokeStyle = '#1e1428'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('✓', W * 0.78, H * 0.18); g.fillText('✓', W * 0.78, H * 0.18); });
const cards = [];
for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set(CARDS.x - 0.95 + (i % 3) * 0.95 - 0, CARDS.y + 0.25 - Math.floor(i / 3) * 0.72, -1.69); scene.add(g);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.55), new THREE.MeshBasicMaterial({ map: cardFront })); g.add(f);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.55), new THREE.MeshBasicMaterial({ map: cardBack })); b.rotation.y = PI; b.position.z = -0.002; g.add(b); cards.push(g); }
const tube = new THREE.Group(); scene.add(tube);
{ const gl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10), new THREE.MeshBasicMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.6 })), 0.006); tube.add(gl);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.1, 10), basic(0x59c36a)); liq.position.y = -0.05; tube.add(liq);
  const cap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.04, 10), flat(0xd6453a)), 0.006); cap.position.y = 0.12; tube.add(cap); }

// =====================================================================================
// FONDO DEL MAR (x = 160): corte con la superficie arriba, algas, piedras, cangrejo, peces
// =====================================================================================
picture(scene, 20, 14, SX, 3.5, -3.5, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5fb6d8'); gr.addColorStop(0.18, '#3d8fbc'); gr.addColorStop(0.6, '#235e8e'); gr.addColorStop(1, '#173f66'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(W * (0.1 + i * 0.16), 0); g.lineTo(W * (0.16 + i * 0.16), 0); g.lineTo(W * (0.05 + i * 0.16), H * 0.8); g.lineTo(W * (-0.02 + i * 0.16), H * 0.8); g.fill(); }
  const r = rng(77); g.fillStyle = '#1b4a6e'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += W / 12) g.lineTo(x, H * (0.78 + r() * 0.06)); g.lineTo(W, H); g.fill();
}, 512);
surface(scene, sandTex(41, '#bca880'), 24, 12, SX, 0.001, 0, true);
const SURF = 3.35;
const waterTop = new THREE.Mesh(new THREE.PlaneGeometry(24, 0.5), new THREE.MeshBasicMaterial({ map: canvasTex(512, 64, (g, W, H) => { g.fillStyle = '#bfe8f7'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, H * 0.45 + 8 * Math.sin(x * 0.07)); g.lineTo(W, H); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= W; x += 8) g[x ? 'lineTo' : 'moveTo'](x, H * 0.45 + 8 * Math.sin(x * 0.07)); g.stroke(); }), transparent: true, opacity: 0.85 }));
waterTop.position.set(SX, SURF, -0.5); scene.add(waterTop);
const skyAbove = picture(scene, 24, 2.5, SX, SURF + 1.2, -0.6, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8ea6c8'); gr.addColorStop(1, '#efdcc4'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, 256);
for (const [x, z, s] of [[-2.2, -1.2, 1.2], [2.4, -1.6, 1.4], [-3.5, 0.4, 0.8], [3.2, 0.5, 0.7]]) rockK(SX + x, z, s, 0x5a6a7a, x);
const weeds = [];
for (const [x, z, n] of [[-1.7, -0.6, 5], [1.8, -0.9, 6], [-2.8, -1.8, 4], [2.9, 0.1, 4], [0.9, -2.2, 5]]) for (let i = 0; i < n; i++) {
  const w = new THREE.Group(); w.position.set(SX + x + (i - n / 2) * 0.07, 0, z + (i % 2) * 0.1); scene.add(w);
  let p = w; w.userData.segs = []; for (let j = 0; j < 4; j++) { const sg = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.02), flat([0x3f8f4a, 0x5aa04a, 0x2f7b45][(i + j) % 3])), 0.006); sg.geometry.translate(0, 0.15, 0); sg.position.y = j ? 0.3 : 0; p.add(sg); p = sg; w.userData.segs.push(sg); }
  w.userData.k = i * 0.7 + x; weeds.push(w); }
const crab = new THREE.Group(); scene.add(crab);
{ const body = sphere(0.16, 0xd6453a, 0.014); body.scale.set(1.3, 0.55, 1); body.position.y = 0.14; crab.add(body);
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.2, 6), flat(0xb8352c)), 0.006); l.position.set(s * 0.2, 0.08, -0.08 + i * 0.08); l.rotation.z = s * 1.0; crab.add(l); }
    const cl = sphere(0.06, 0xe0503f, 0.01); cl.scale.set(1.3, 0.8, 0.8); cl.position.set(s * 0.22, 0.2, 0.12); crab.add(cl); crab.userData['cl' + s] = cl;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.1, 5), INK); st.position.set(s * 0.06, 0.24, 0.08); crab.add(st);
    const e = sphere(0.032, 0xffffff, 0.006); e.position.set(s * 0.06, 0.3, 0.09); crab.add(e); const p = new THREE.Mesh(new THREE.CircleGeometry(0.014, 10), INK); p.position.set(s * 0.06, 0.3, 0.123); crab.add(p); } }
const fishes = Array.from({ length: 4 }, (_, i) => { const g = new THREE.Group(); scene.add(g); const b = sphere(0.09, [0xffd23a, 0xe08a24, 0xc8d4e0, 0xffd23a][i], 0.01); b.scale.set(1.6, 1, 0.6); g.add(b);
  const tl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.12, 3), flat([0xffd23a, 0xe08a24, 0xc8d4e0, 0xffd23a][i])), 0.008); tl.rotation.z = PI / 2; tl.position.x = -0.18; g.add(tl);
  const e = new THREE.Mesh(new THREE.CircleGeometry(0.016, 8), INK); e.position.set(0.08, 0.02, 0.056); g.add(e); g.userData.k = i; return g; });
const shoeSea = makeShoe(0xd6453a, 0xffffff, { s: 1.6 });
const bubbles = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035 + (i % 3) * 0.015, 10, 8), new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.8 })); m.visible = false; scene.add(m); m.userData.k = i; return m; });
// zapatilla grande en corte: la suela se ve por dentro (espuma con burbujas de aire)
const bigShoe = makeShoe(0x3f6ea8, 0xffd23a, { s: 4.2 });
{ const cut = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.044), new THREE.MeshBasicMaterial({ map: canvasTex(512, 72, (g, W, H) => { g.fillStyle = '#fff6dc'; g.fillRect(0, 0, W, H); const r = rng(9); for (let i = 0; i < 46; i++) { g.fillStyle = '#9fd8f2'; g.strokeStyle = '#1e1428'; g.lineWidth = 2; g.beginPath(); g.arc(r() * W, 8 + r() * (H - 16), 4 + r() * 7, 0, 7); g.fill(); g.stroke(); } g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(0, 0, W, H); }) }));
  cut.position.set(0, 0.03, 0.0662); bigShoe.userData.body.add(cut); }
const airBits = Array.from({ length: 8 }, (_, i) => { const m = k.glyph('o', '#dff6ff', 0.16); m.userData.k = i; return m; });

// =====================================================================================
// PILETA (x = 200): el corcho que siempre vuelve a la orilla
// =====================================================================================
surface(scene, tex.tiles({ base: '#e9e4d6', line: '#c9c0aa', n: 4, seed: 2 }, 12, 9), 44, 30, PLX, 0.001, 0, true);
surface(scene, tex.bricks({ base: '#d9b49a', mortar: '#b08a72', rows: 9, cols: 4 }, 10, 3), 40, 12, PLX, 6, -4.2);
const POOL = { x0: PLX - 2.2, x1: PLX + 2.2, z0: -3.2, z1: 0.0 };
const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(POOL.x1 - POOL.x0, POOL.z1 - POOL.z0), new THREE.MeshBasicMaterial({ map: (() => { const t = canvasTex(512, 512, (g, W) => { g.fillStyle = '#5ec4e8'; g.fillRect(0, 0, W, W); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 5; const r = rng(4); for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * W; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 20, y - 14, x + 40, y + 14, x + 60, y); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; })() }));
poolWater.rotation.x = -PI / 2; poolWater.position.set(PLX, 0.004, (POOL.z0 + POOL.z1) / 2); scene.add(poolWater);
block(scene, 0xffffff, POOL.x0 - 0.2, POOL.x1 + 0.2, 0, 0.12, POOL.z1 + 0.2, POOL.z1); block(scene, 0xffffff, POOL.x0 - 0.2, POOL.x1 + 0.2, 0, 0.12, POOL.z0, POOL.z0 - 0.2);
block(scene, 0xffffff, POOL.x0 - 0.2, POOL.x0, 0, 0.12, POOL.z1, POOL.z0); block(scene, 0xffffff, POOL.x1, POOL.x1 + 0.2, 0, 0.12, POOL.z1, POOL.z0);
{ // escalerita y flotador decorativo
  for (const x of [PLX + 1.4, PLX + 1.8]) { const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 6, 16, PI), flat(0xb9bec8)), 0.006); r.position.set(x, 0.12, POOL.z0 + 0.05); r.rotation.y = PI / 2; scene.add(r); }
  const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 10, 22), flat(0xd6453a)), 0.01); ring.rotation.x = PI / 2; ring.position.set(PLX - 1.6, 0.06, -2.4); scene.add(ring); ring.userData.bob = 1; globalThis.__ring = ring;
  k.tree(PLX - 3.6, -3.6, { h: 2.6, leaf: 0x5fae4d }); k.tree(PLX + 3.6, -3.8, { h: 2.4, leaf: 0x6dbb58 }); k.cloud(PLX - 2, 7.0, -12, 1.0); k.cloud(PLX + 3, 6.4, -12, 0.8); }
const cork = new THREE.Group(); scene.add(cork);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.16, 16), flat(0xc49a62)), 0.012); b.rotation.z = PI / 2; b.position.y = 0.04; cork.add(b);
  const r = rng(6); for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.012, 6), basic(0x8a6a3a)); const a = r() * PI * 2; d.position.set(-0.06 + r() * 0.12, 0.04 + 0.1 * Math.sin(a), 0.1 * Math.cos(a) + 0.002); d.rotation.x = -a + PI / 2; cork.add(d); } }
const arrows = Array.from({ length: 6 }, (_, i) => { const m = k.glyph('›', '#ffffff', 0.8); m.material.depthTest = true; m.renderOrder = 0; m.rotation.x = -PI / 2; m.userData.k = i; return m; });
const ripple = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.19, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false })); ripple.rotation.x = -PI / 2; scene.add(ripple);

// =====================================================================================
// MAPA grande (x = 240): arriba papel liso para el cartel; abajo el mar con las zapatillas que llegan
// =====================================================================================
surface(scene, tex.planks({ base: '#8f5c33', line: '#5f3b1f' }, 10, 7), 30, 30, MX, 0.001, 0, true);
picture(scene, 3.6, 6.4, MX, 3.2, -0.6, (g, W, H) => { g.fillStyle = '#f1e6cc'; g.fillRect(0, 0, W, H); paintMap(g, W, H, { header: 0.42 }); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); }, 768);
const MAPL = { x0: MX - 1.8, y0: 3.2 - 3.2, w: 3.6, h: 6.4 * 0.58 };            // la zona del mapa (58 % de abajo)
const mp = (fx, fy) => V(MAPL.x0 + fx * MAPL.w, MAPL.y0 + MAPL.h * (1 - fy), -0.55);
const ROUTES = [[[0.2, 0.62], [0.42, 0.62], [0.58, 0.58]], [[0.62, 0.95], [0.7, 0.78], [0.74, 0.62]], [[0.35, 0.72], [0.5, 0.66], [0.66, 0.56]], [[0.95, 0.5], [0.88, 0.58], [0.8, 0.6]], [[0.4, 0.4], [0.5, 0.45], [0.55, 0.5]]];
const mapShoes = ROUTES.map((r, i) => { const s = makeShoe(...SHOE_COLORS[i], { s: 0.9 }); s.rotation.x = 0.35; return s; });
const trails = ROUTES.map(r => { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20, a = r[0], b = r[1], cc = r[2]; const x = (1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * cc[0], y = (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * cc[1]; pts.push(mp(x, y)); }
  const geo = new THREE.BufferGeometry().setFromPoints(pts); const ln = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.08, gapSize: 0.06 })); ln.computeLineDistances(); scene.add(ln); return ln; });
const routeAt = (r, u) => { const a = r[0], b = r[1], cc = r[2]; return mp((1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * cc[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * cc[1]); };

// =====================================================================================
// PERSONAJES
// =====================================================================================
const girl = makeToon({ shirt: 0xf2c230, hair: 0x6b3a1e, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(girl.root);
{ // capucha del impermeable caída atrás + pelo atado
  const hood = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 10, 0, 2 * PI, 0, 1.3), flat(0xe0b020)), 0.012); hood.position.set(0, 1.12, -0.2); hood.rotation.x = -1.2; girl.head.parent.add(hood);
  const pony = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), flat(0x6b3a1e)), 0.01); pony.scale.set(0.8, 1.3, 0.8); pony.position.set(0, -0.05, -0.32); girl.head.add(pony); }
const walkerMan = makeToon({ shirt: 0xe08a24, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'belt'], hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 } }); scene.add(walkerMan.root);
const cop = makeToon({ shirt: 0x2f4a8a, hair: 0x1b2440, hat: { type: 'kepi', color: 0x1b2440 }, detail: ['buttons', 'badge', 'belt'] }); scene.add(cop.root);
const neighbor = makeToon({ shirt: 0xc8443a, hair: 0x2b2118, mustache: true, detail: ['buttons', 'belt'], hat: { type: 'bowler', color: 0x4a3222 } }); scene.add(neighbor.root);
const reporter = makeToon({ shirt: 0x3f8f6b, hair: 0xe0b050, detail: ['collar', 'tie'] }); scene.add(reporter.root);
const forensic = makeToon({ shirt: 0xf4f1e8, hair: 0x8a5a36, detail: ['apron', 'collar'], trim: 0xffffff }); scene.add(forensic.root);
{ // anteojos de la forense
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 18), INK); r.position.set(s * 0.12, 0.05, 0.3); forensic.head.add(r); }
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.014, 0.01), INK); br.position.set(0, 0.06, 0.31); forensic.head.add(br); }
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0xc98a3a, detail: ['collar'] }, cx: PX, z: -2.0, speed: 0.8, off: 3, dir: 1 });
k.walker({ toon: { shirt: 0xb5654a, hair: 0x23262d, hat: { type: 'fedora', color: 0x3a3f4d }, detail: ['buttons'] }, cx: PX, z: -2.4, speed: 0.95, off: 9, dir: -1 });
k.walker({ toon: { shirt: 0xd9b23a, hair: 0x6b4a2a, detail: ['belt'] }, cx: PX, z: -1.7, speed: 1.05, off: 1, dir: -1 });
const head = { g: V(0, 0, 0), w: V(0, 0, 0), c: V(0, 0, 0), n: V(0, 0, 0), r: V(0, 0, 0), f: V(0, 0, 0) };

// ---------------- dónde está cada uno según el tramo ----------------
const segOf = t => t < c[1] ? 'beach0' : t < c[3] ? 'isla' : t < c[4] ? 'beach3' : t < c[5] ? 'pueblo' : t < c[9] ? 'lab' : t < c[10] ? 'beach9' : t < c[11] ? 'pueblo2' : t < c[13] ? 'mar' : t < c[14] ? 'pileta' : t < c[15] ? 'mapa' : 'beach15';

function poseGirl(t, seg) {
  let p = null;
  if (seg === 'beach0') {
    const up = prog(t, -0.9, T.abre - 0.2), scare = T.pie0 - 0.35;
    p = { x: BX - 0.25, z: 0.35, face: 0.3, y: hop(t, scare, 0.2), squash: settle(t, scare + 0.4, 0.12) * breathe(t),
      handR: V(BX - 0.25 + lerp(0.42, 0.58, up), lerp(0.85, 1.12, up) + 0.04 * Math.sin(t * 5), 0.77), wR: 1,
      look: t < T.abre ? V(BX + 0.15, lerp(0.4, 1.25, up), 0.8) : t < scare ? V(BX + 0.17, 1.3, 0.8) : V(BX, 1.6, 6),
      lean: t > T.abre - 0.2 && t < scare ? 0.18 : t > scare ? -0.12 : 0,
      handL: t > scare ? V(BX - 0.32, 1.42, 0.7) : undefined, wL: t > scare ? back(lin(t, scare, scare + 0.25)) : 0,
      ...moodAt(t, [[0, 'neutral'], [T.abre - 0.1, 'worried'], [scare, 'surprised']]) };
  } else if (seg === 'beach9') {
    p = { x: BX - 0.55, z: 0.4, face: lerp(0.6, 0.2, prog(t, c[9], c[9] + 1)), squash: breathe(t), look: t < T.agua + 0.2 ? V(BX + 0.4, 0.3, -1) : V(BX, 1.5, 6), tilt: -0.1,
      handL: V(BX - 0.7, 0.95, 0.65), handR: V(BX - 0.4, 0.95, 0.65), wL: 0.8, wR: 0.8, mood: 'worried' };
  } else if (seg === 'pileta') {
    const reach = prog(t, T.orilla - 0.3, T.orilla + 0.1);
    p = { x: POOL.x1 + 0.45, z: -1.0, face: -0.75, crouch: 0.55 * reach, squash: breathe(t), look: win(t, T.orilla - 0.4, T.orilla + 0.3, 0.15) > 0.5 ? V(cork.position.x, 0.3, cork.position.z + 0.6) : V(POOL.x1 + 0.2, 1.4, 4),
      handR: t < T.orilla - 0.3 ? V(POOL.x1 + 0.05, 1.15 + 0.05 * Math.sin(t * 6), -0.8) : V(cork.position.x + 0.08, lerp(0.9, 0.18, reach), cork.position.z + 0.05), wR: back(lin(t, c[13] + 0.2, c[13] + 0.5)),
      ...moodAt(t, [[0, 'neutral'], [T.corcho, 'happy'], [T.orilla, 'surprised'], [T.orilla + 0.4, 'happy']]) };
    if (t > T.orilla + 0.3) { p.crouch = 0.55 * (1 - prog(t, T.orilla + 0.3, T.orilla + 0.7)); p.handR = V(POOL.x1 + 0.15, lerp(0.2, 1.3, prog(t, T.orilla + 0.3, T.orilla + 0.7)), -0.65); p.look = V(POOL.x1 - 0.3, 1.4, 4); }
  } else if (seg === 'beach15') {
    p = { x: BX - 0.25, z: 0.55, face: 0.25, squash: breathe(t), y: hop(t, T.eran, 0.1), look: t < T.eran ? V(BX - 1.3, 1.4, 0.5) : V(BX, 1.5, 6),
      handR: V(BX + 0.2, 1.15 + 0.03 * Math.sin(t * 4), 0.95), wR: 1, ...moodAt(t, [[0, 'worried'], [T.eran, 'neutral']]) };
  }
  girl.root.visible = !!p; if (!p) return;
  if (p.handL === undefined) { p.handL = talk(t, p.x, p.z, -1); p.wL = 0.6; }
  girl.pose(alive({ blink: blinkAt(t, 0.2), ...p }, t, 0)); girl.head.getWorldPosition(head.g);
}

function poseWalker(t, seg) {
  if (seg !== 'isla') { walkerMan.root.visible = false; return; }
  const arrive = T.seis + 1.0, pick = T.isla + 0.2, show = T.derecho - 0.4;
  let p;
  if (t < arrive) p = { ...go(t, c[1] - 0.6, arrive, IX - 2.4, IX - 0.55), mood: 'neutral' };
  else {
    const up = prog(t, pick + 0.5, pick + 1.1);
    p = { x: IX - 0.55, z: 0, face: lerp(PI / 2, 0.35, prog(t, arrive, arrive + 0.3)), crouch: 0.7 * win(t, pick, pick + 1.0, 0.3), squash: settle(t, arrive) * breathe(t, 1),
      handR: t < pick ? V(IX - 0.2, 1.0, 0.3) : V(IX - 0.55 + lerp(0.45, 0.6, prog(t, show - 0.2, show + 0.2)), lerp(0.3, 0.98, up), lerp(0.4, 0.5, up)), wR: t < pick ? 0 : 1,
      look: t < show ? V(shoe2.position.x, shoe2.position.y, shoe2.position.z) : t < c[2] ? V(IX, 1.5, 6) : V(head.c.x, 1.45, 2.6),
      y: hop(t, show, 0.1), ...moodAt(t, [[0, 'neutral'], [pick, 'worried'], [show, 'surprised'], [c[2] + 0.4, 'worried']]) };
    if (t > c[2]) { p.face = 0.7; }
  }
  if (p.handL === undefined) { p.handL = talk(t, p.x, p.z || 0, -1, 1); p.wL = t > T.derecho ? 0.7 : 0; }
  walkerMan.root.visible = true; walkerMan.pose(alive({ blink: blinkAt(t, 0.9), ...p }, t, 2)); walkerMan.head.getWorldPosition(head.w);
}

function poseCop(t, seg) {
  let p = null;
  if (seg === 'isla' && t >= c[2] - 0.6) {
    const stop = c[2] + 0.5, pad = back(lin(t, T.millon - 1.05, T.millon - 0.75));
    p = t < stop ? { ...go(t, c[2] - 0.6, stop, IX + 2.6, IX + 0.55), mood: 'neutral' } :
      { x: IX + 0.55, z: 0.1, face: -0.25, squash: settle(t, stop) * breathe(t, 3), y: hop(t, T.dos - 0.1, 0.12),
        look: t < T.dos ? V(head.w.x, 1.45, 2.6) : V(IX + 0.4, 1.5, 6),
        handL: t < T.millon - 1.05 ? V(IX + 0.2, 1.62, 0.45) : V(IX + 0.78, 1.0, 0.6), wL: t < T.millon - 1.05 ? back(lin(t, T.dos - 0.15, T.dos + 0.2)) : pad,
        handR: V(IX + 1.18, 1.0, 0.6), wR: pad, ...moodAt(t, [[0, 'neutral'], [T.dos - 0.1, 'surprised'], [T.millon - 0.9, 'sly']]) };
  } else if (seg === 'beach3') {
    const mark = Math.min(4, Math.floor(lin(t, c[3] + 1.6, T.cinco) * 4.999));
    p = { x: BX + 0.3, z: -0.2, face: 0.45, squash: breathe(t, 3), look: win(t, c[3] + 1.5, c[3] + 2.6, 0.2) > 0.5 ? V(BX + 1.05, 1.25, -0.5) : V(BX + 0.3, 1.5, 6),
      handR: V(BX + 0.72 + 0.05 * mark, 1.25 + 0.12 * Math.sin(t * 14) * win(t, c[3] + 1.5, T.cinco + 0.2, 0.2), -0.45), wR: win(t, c[3] + 1.3, T.cinco + 0.4, 0.25),
      y: hop(t, T.cinco + 0.05, 0.1), ...moodAt(t, [[0, 'worried'], [T.cinco, 'surprised']]) };
  } else if (seg === 'beach9') {
    const lay = win(t, c[9] + 0.4, c[9] + 1.8, 0.4);
    p = { x: BX + 0.35, z: 0.3, face: -0.3, crouch: 0.6 * lay, squash: breathe(t, 3), look: V(BX + 0.2, 0.2, 0.9), tilt: 0.1,
      handR: V(BX + 0.2, lerp(1.0, 0.35, lay), 0.85), wR: Math.max(lay, 0.3), handL: V(BX + 0.62, 1.0, 0.7), wL: 0.5, mood: 'worried' };
  } else if (seg === 'beach15') {
    p = { x: BX + 0.75, z: 0.35, face: -0.2, squash: breathe(t, 3), look: t < T.eran ? V(BX - 1.3, 1.4, 0.5) : V(BX, 1.5, 6), tilt: 0.06, ...moodAt(t, [[0, 'worried'], [T.eran, 'neutral']]) };
  }
  cop.root.visible = !!p; if (!p) return;
  if (p.handL === undefined) { p.handL = talk(t, p.x, p.z, -1, 2); p.wL = 0.5; }
  cop.pose(alive({ blink: blinkAt(t, 1.3), ...p }, t, 4)); cop.head.getWorldPosition(head.c);
  if (seg === 'isla' && t > T.millon - 1.05) { notepad.visible = true; cop.hand(0, tmp); cop.hand(1, tmp2); }
}

function poseNeighbor(t, seg) {
  let p = null;
  if (seg === 'pueblo') {
    const shout = win(t, T.asesino - 0.3, c[5], 0.2);
    p = { x: PX - 0.5, z: 0.35, face: 0.35, squash: breathe(t, 4) * settle(t, T.asesino - 0.2, 0.15), y: hop(t, T.asesino - 0.25, 0.16),
      look: t < T.mafia - 0.2 ? V(PX, 1.6, 6) : V(head.r.x, 1.45, 2.6),
      handL: V(PX - 0.75, 0.92 + 0.1 * shout, 0.75), handR: V(PX - 0.12, 0.92 + 0.1 * shout, 0.75), wL: 1, wR: 1,
      ...moodAt(t, [[0, 'worried'], [T.asesino - 0.3, 'surprised'], [T.mafia, 'angry']]) };
  } else if (seg === 'pueblo2') {
    const drop = prog(t, T.crimen - 0.2, T.crimen + 0.3);
    p = { x: PX - 0.5, z: 0.35, face: 0.3, squash: breathe(t, 4) * settle(t, T.imp + 0.1, 0.18), look: V(PX, 1.5, 6), y: hop(t, T.imp, 0.12),
      handL: V(PX - 0.75, lerp(0.95, 0.8, drop), 0.75), handR: V(PX - 0.12, lerp(0.95, 0.8, drop), 0.75), wL: 1 - drop * 0.6, wR: 1 - drop * 0.6,
      ...moodAt(t, [[0, 'angry'], [T.imp, 'surprised'], [T.crimen + 0.3, 'worried']]) };
  } else if (seg === 'beach15') {
    p = { x: BX - 1.3, z: 0.25, face: 0.5, squash: breathe(t, 4), look: V(BX - 0.6, 0.2, 1.2), tilt: 0.12, lean: 0.1,
      handL: V(BX - 1.5, 0.95, 0.6), handR: V(BX - 1.0, 0.95, 0.6), wL: 1, wR: 1, ...moodAt(t, [[0, 'surprised'], [T.asesino15 + 0.2, 'worried']]) };
  }
  neighbor.root.visible = !!p; news.visible = !!p; if (!p) return;
  neighbor.pose(alive({ blink: blinkAt(t, 0.5), ...p }, t, 6)); neighbor.head.getWorldPosition(head.n);
  neighbor.hand(0, tmp); neighbor.hand(1, tmp2); news.position.copy(tmp).add(tmp2).multiplyScalar(0.5); news.position.y += 0.02; news.position.z += 0.12; news.rotation.set(0, 0.3, 0);
  if (seg === 'pueblo2') { const d = prog(t, T.crimen - 0.1, T.crimen + 0.5); news.position.y = lerp(news.position.y, 0.05, d); news.rotation.set(-PI / 2 * d, 0.3, 0.3 * d); }
  if (seg === 'beach15') { news.position.y -= 0.12; news.rotation.set(-0.5, 0.5, 0); }
}

function poseReporter(t, seg) {
  let p = null;
  if (seg === 'pueblo' || seg === 'pueblo2') {
    const loud = seg === 'pueblo' ? win(t, T.mafia - 0.3, c[5], 0.2) : 0, down = seg === 'pueblo2' ? prog(t, T.crimen - 0.1, T.crimen + 0.4) : 0;
    p = { x: PX + 0.55, z: 0.3, face: -0.25, squash: breathe(t, 5) * settle(t, T.mafia - 0.2, 0.15), y: hop(t, T.mafia - 0.25, 0.14),
      look: seg === 'pueblo' && t < T.mafia - 0.3 ? V(head.n.x, 1.45, 2.6) : V(PX + 0.3, 1.5, 6),
      handR: V(PX + 0.25, lerp(1.12, 0.9, down), 0.75), wR: 1, handL: loud > 0 ? V(PX + 0.9, 1.7, 0.6) : undefined, wL: loud,
      ...(seg === 'pueblo' ? moodAt(t, [[0, 'neutral'], [T.mafia - 0.3, 'surprised']]) : moodAt(t, [[0, 'surprised'], [T.crimen, 'worried']])) };
  }
  reporter.root.visible = !!p; mic.visible = !!p; if (!p) return;
  if (p.handL === undefined) { p.handL = talk(t, p.x, p.z, 1, 3); p.wL = 0.6; }
  reporter.pose(alive({ blink: blinkAt(t, 1.7), ...p }, t, 8)); reporter.head.getWorldPosition(head.r);
  reporter.hand(1, mic.position); mic.position.y += 0.1; mic.position.x -= 0.05; mic.rotation.z = 0.5;
}

function poseForensic(t, seg) {
  if (seg !== 'lab') { forensic.root.visible = false; lens.visible = false; tweez.visible = false; tube.visible = false; return; }
  let p; const FXX = LX - 0.25;
  lens.visible = false; tweez.visible = false; tube.visible = false;
  if (t < c[6]) {                                   // lupa
    const look = prog(t, T.lupa - 0.4, T.lupa);
    p = { x: TABLE.x - 0.05, z: -0.7, face: -0.15, lean: 0.2 * look, squash: breathe(t, 6), look: V(shoeLab.position.x, 1.0, 0.1),
      handR: V(TABLE.x - 0.3 + 0.1 * Math.sin(t * 2), lerp(1.15, 1.05, look), lerp(-0.2, 0.2, look)), wR: 1,
      ...moodAt(t, [[0, 'neutral'], [T.lupa, 'surprised'], [T.ni, 'neutral']]) };
    if (t > T.ni - 0.2) { p.look = V(LX, 1.5, 6); p.lean = 0; p.tilt = 0.12 * Math.sin((t - T.ni) * 10) * win(t, T.ni, T.ni + 1.2, 0.2); }
    lens.visible = true;
  } else if (t < c[7]) {                            // la broma
    const pullB = prog(t, T.pata - 0.3, T.pata + 0.2);
    p = { x: LX - 0.15, z: -0.7, face: 0.1, squash: breathe(t, 6), y: hop(t, T.pata - 0.1, 0.12), look: t < T.pata ? V(box.position.x, 1.05, box.position.z) : t < T.broma ? V(LX + 0.2, 1.4, 0.4) : V(LX, 1.5, 6),
      handR: V(LX + 0.2, lerp(1.05, 1.62, pullB), lerp(0.1, 0.35, pullB)), wR: win(t, T.pata - 0.4, T.broma + 0.2, 0.2),
      handL: t > T.broma - 0.2 ? V(LX + 0.35, lerp(1.4, 1.0, prog(t, T.broma, T.broma + 0.25)), 0.35) : undefined, wL: t > T.broma - 0.2 ? 1 : 0,
      ...moodAt(t, [[0, 'neutral'], [T.raro - 0.1, 'surprised'], [T.broma - 0.2, 'angry']]) };
    tweez.visible = t > T.pata - 0.4 && t < T.broma + 0.2;
  } else if (t < c[8]) {                            // mapa con alfileres
    const fx = lerp(MAPB.x - 1.3, MAPB.x - 1.15, prog(t, c[7], c[8]));
    p = { x: fx, z: -0.9, face: -0.5, squash: breathe(t, 6), look: V(MAPB.x, 1.9, -1.7),
      handR: V(MAPB.x - 0.95 + 0.4 * lin(t, c[7], c[8]), 1.8 + 0.15 * Math.sin(t * 8), -1.55), wR: 1, ...moodAt(t, [[0, 'neutral'], [T.veinte, 'surprised']]) };
    if (t > T.veinte + 0.4) { p.face = 0.4; p.look = V(fx, 1.5, 6); }
  } else {                                          // ADN
    p = { x: CARDS.x + 1.55, z: -0.6, face: -0.35, squash: breathe(t, 6), y: hop(t, T.nombre, 0.1), look: t < T.mayoria ? V(CARDS.x + 0.5, 1.9, -1.7) : V(CARDS.x + 1.5, 1.5, 6),
      handR: V(CARDS.x + 1.25, 1.35 + 0.05 * Math.sin(t * 5), -0.4), wR: 1, ...moodAt(t, [[0, 'neutral'], [T.mayoria, 'happy']]) };
    tube.visible = true;
  }
  if (p.handL === undefined) { p.handL = talk(t, p.x, p.z, -1, 4); p.wL = 0.6; }
  forensic.root.visible = true; forensic.pose(alive({ blink: blinkAt(t, 2.1), ...p }, t, 10)); forensic.head.getWorldPosition(head.f);
  if (lens.visible) { forensic.hand(1, lens.position); lens.position.y += 0.1; lens.position.z += 0.05; lens.rotation.set(-0.6, 0, 0); }
  if (tweez.visible) { forensic.hand(1, tweez.position); tweez.position.y += 0.1; }
  if (tube.visible) { forensic.hand(1, tube.position); tube.position.y += 0.1; tube.rotation.z = 0.3 * Math.sin(t * 3); }
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const Z0 = T.abre - 0.25, Z1 = T.pie0 - 0.4;
k.shots([
  { t: 0, pos: [BX - 0.15, 1.15, 3.7], look: [BX - 0.15, 1.05, 0] },
  { t: 1.6, pos: [BX - 0.05, 1.3, 3.0], look: [BX - 0.05, 1.22, 0] },
  { t: Z1, pos: [BX - 0.12, 1.45, 2.8], look: [BX - 0.12, 1.38, 0] },
  // OTRA ISLA
  { t: c[1], pos: [IX - 0.9, 1.25, 5.2], look: [IX - 0.9, 1.0, 0], cut: true },
  { t: T.isla - 0.1, pos: [IX - 0.4, 1.0, 3.4], look: [IX - 0.4, 0.85, 0] },
  { t: T.derecho - 0.35, pos: [IX - 0.22, 1.25, 2.9], look: [IX - 0.22, 1.12, 0] },
  { t: c[2], pos: [IX + 0.05, 1.35, 5.0], look: [IX + 0.05, 1.25, 0] },
  { t: T.dos - 0.2, pos: [IX + 0.5, 1.55, 2.5], look: [IX + 0.5, 1.48, 0] },
  { t: T.millon - 1.1, pos: [IX + 0.85, 1.3, 3.5], look: [IX + 0.85, 1.2, 0] },
  // PLAYA: llegan más
  { t: c[3], pos: [BX + 0.2, 1.4, 6.0], look: [BX + 0.2, 0.9, -0.5], cut: true },
  { t: c[3] + 1.9, pos: [BX + 0.75, 1.35, 3.9], look: [BX + 0.75, 1.15, -0.5] },
  // PUEBLO
  { t: c[4], pos: [PX, 1.45, 5.4], look: [PX, 1.4, 0], cut: true },
  { t: T.asesino - 0.25, pos: [PX - 0.45, 1.55, 3.0], look: [PX - 0.45, 1.42, 0] },
  { t: T.mafia - 0.3, pos: [PX + 0.5, 1.55, 2.8], look: [PX + 0.5, 1.45, 0] },
  // LAB
  { t: c[5], pos: [LX - 0.15, 1.45, 4.2], look: [LX - 0.15, 1.2, 0], cut: true },
  { t: T.lupa - 0.3, pos: [TABLE.x - 0.15, 1.45, 2.6], look: [TABLE.x - 0.15, 1.3, 0] },
  { t: T.ni - 0.3, pos: [LX, 1.5, 3.2], look: [LX, 1.3, 0] },
  { t: c[6], pos: [LX, 1.5, 4.4], look: [LX, 1.3, 0] },
  { t: T.raro - 0.1, pos: [LX + 0.05, 1.3, 3.0], look: [LX + 0.05, 1.15, 0] },
  { t: T.pata - 0.45, pos: [LX + 0.1, 1.4, 2.6], look: [LX + 0.1, 1.3, 0] },
  { t: T.broma - 0.2, pos: [LX + 0.1, 1.45, 3.3], look: [LX + 0.1, 1.3, 0] },
  { t: c[7], pos: [MAPB.x - 0.5, 1.7, 4.6], look: [MAPB.x - 0.5, 1.65, -1.7] },
  { t: T.veinte + 0.6, pos: [MAPB.x + 0.1, 1.85, 3.6], look: [MAPB.x + 0.1, 1.8, -1.7], glide: true },
  { t: c[8], pos: [CARDS.x + 0.35, 1.6, 5.4], look: [CARDS.x + 0.35, 1.5, -1.7] },
  { t: T.mayoria - 0.3, pos: [CARDS.x + 0.2, 1.8, 2.9], look: [CARDS.x + 0.2, 1.8, -1.7] },
  // PLAYA, flores
  { t: c[9], pos: [BX - 0.1, 1.3, 4.4], look: [BX - 0.1, 1.0, 0], cut: true },
  { t: c[9] + 1.8, pos: [BX - 0.1, 1.45, 2.9], look: [BX - 0.1, 1.3, 0] },
  // PUEBLO: impacto
  { t: c[10], pos: [PX, 1.45, 4.6], look: [PX, 1.4, 0], cut: true },
  { t: T.crimen - 0.15, pos: [PX - 0.3, 1.5, 3.4], look: [PX - 0.3, 1.38, 0] },
  // MAR
  { t: c[11], pos: [SX, 1.1, 5.2], look: [SX, 1.0, 0], cut: true },
  { t: T.tobillo - 0.2, pos: [SX + 0.1, 0.6, 2.8], look: [SX + 0.1, 0.4, 0] },
  { t: c[12], pos: [SX, 1.4, 5.6], look: [SX, 1.3, 0] },
  { t: T.espuma - 0.2, pos: [SX, 1.9, 4.6], look: [SX, 1.85, 0] },
  { t: T.flota + 0.2, pos: [SX, 3.0, 5.4], look: [SX, 3.0, 0], glide: true },
  // PILETA
  { t: c[13], pos: [PLX + 0.6, 3.4, 4.4], look: [PLX + 0.6, 0.3, -1.4], cut: true },
  { t: T.corriente - 0.2, pos: [PLX + 0.7, 2.3, 2.2], look: [PLX + 0.7, 0.3, -1.2] },
  { t: T.orilla - 0.3, pos: [POOL.x1 + 0.2, 1.35, 1.7], look: [POOL.x1 + 0.2, 0.8, -1.0] },
  // MAPA
  { t: c[14], pos: [MX, 3.15, 9.6], look: [MX, 3.15, -0.6], cut: true },
  { t: c[14] + 1.4, pos: [MX, 3.0, 8.4], look: [MX, 3.0, -0.6] },
  // PLAYA final (loop)
  { t: c[15], pos: [BX + 0.2, 1.3, 5.6], look: [BX + 0.2, 1.0, 0], cut: true },
  { t: T.asesino15 - 0.6, pos: [BX - 1.2, 1.45, 3.0], look: [BX - 1.2, 1.3, 0] },
  { t: T.eran - 0.15, pos: [BX + 0.2, 1.4, 4.3], look: [BX + 0.2, 1.15, 0] },
  { t: VOZ + 0.05, pos: [BX + 0.2, 1.5, 5.6], look: [BX + 0.2, 1.55, 0] },
]);
k.follow(() => girl.root.visible ? head.g : forensic.root.visible ? head.f : tmp3.set(0, 1.4, 0));

// =====================================================================================
// CARTELES (4 grandes: cuadro 0, impacto, anclaje, compartir)
// =====================================================================================
multi(tag({ text: '¿QUÉ HAY\nADENTRO?', big: true, off: [540, 300], from: -0.5, to: T.pie0 - 0.1 }), 92);
tag({ text: 'Policía', at: () => V(head.c.x, head.c.y + 0.35, head.c.z), off: [170, -230], from: c[2] + 0.6, to: T.dos - 0.25 });
tag({ text: 'Forense', at: () => V(head.f.x, head.f.y + 0.35, head.f.z), off: [-200, -250], from: c[5] + 0.3, to: T.lupa - 0.35 });
tag({ text: 'Pata de animal', at: () => bone.position, off: [260, -200], from: T.pata + 0.2, to: T.broma - 0.25 });
tag({ text: 'Algas', at: () => algae[0].position, off: [260, 240], from: T.algas, to: T.broma - 0.25 });
tag({ text: 'Desaparecidos', at: () => V(CARDS.x - 0.95, CARDS.y + 0.55, -1.69), off: [0, -330], from: c[8] + 0.2, to: T.mayoria - 0.35 });
tag({ text: 'Fondo del mar', at: () => shoeSea.position, off: [-200, -300], from: c[11] + 0.3, to: T.tobillo - 0.25 });
tag({ text: 'Espuma y aire', at: () => tmp3.copy(bigShoe.position).add(V(0, 0.1, 0.3)), off: [-150, 330], from: T.espuma + 0.1, to: T.flota + 0.1 });
tag({ text: 'Corcho', at: () => cork.position, off: [-220, -300], from: T.corcho, to: T.corriente - 0.3 });
multi(tag({ text: '0 CRÍMENES\nEN CANADÁ', big: true, off: [540, 330], from: T.canada - 0.05, to: c[11] - 0.05 }), 86);
multi(tag({ text: 'COLUMBIA BRITÁNICA\nDESDE 2007', big: true, off: [540, 330], from: c[14] + 0.2, to: c[15] - 0.05 }), 74);
multi(tag({ text: 'MANDÁSELO\nA ALGUIEN QUE VE\nMISTERIOS EN TODO', big: true, off: [540, 360], from: VOZ + 0.05, to: END + 1 }), 70);

// ---------------- sonidos ----------------
sfx(0.05, 'splash', 0.4);
sfx(Z1 + 0.05, 'boom', 0.45);
sfx(c[1] + 0.6, 'splash', 0.45);
sfx(T.dos - 0.1, 'pop', 0.5);
sfx(T.millon - 0.3, 'tap', 0.6);
for (let i = 0; i < 5; i++) sfx(c[3] + 0.2 + i * 0.55, 'splash', 0.25);
sfx(T.cinco, 'tap', 0.7);
sfx(T.asesino - 0.2, 'pop', 0.5);
sfx(T.lupa, 'tap', 0.5);
sfx(T.raro - 0.2, 'riser', 0.5);
sfx(T.pata - 0.1, 'pop', 0.6);
sfx(T.broma, 'thud', 0.8);
sfx(T.imp, 'riser_to', 1); sfx(T.imp, 'boom', 0.5);
sfx(T.crimen + 0.15, 'thud', 0.6);
sfx(c[11] + 0.1, 'splash', 0.4);
sfx(T.suelta - 0.1, 'puff', 0.5);
sfx(T.flota, 'splash', 0.5);
sfx(T.orilla, 'tap', 0.6);
sfx(VOZ + 0.05, 'pop', 0.6);

// =====================================================================================
// CUADRO
// =====================================================================================
const SHOE0 = makeShoe(0xf0f0f0, 0x3f6ea8, { s: 1.25 });
k.run(t => {
  const seg = segOf(t);
  notepad.visible = false;
  poseWalker(t, seg); poseCop(t, seg); poseGirl(t, seg); poseNeighbor(t, seg); poseReporter(t, seg); poseForensic(t, seg);
  if (seg === 'isla') poseWalker(t, seg);

  // espuma que va y viene
  for (const f of foams) { f.foam.position.z = f.z0 + 0.35 * Math.sin(t * 1.1); f.t.offset.x = t * 0.02; }
  gull.rotation.y = 0.4 * Math.sin(t * 0.7); gull.userData.h.position.y = 0.19 + 0.02 * Math.sin(t * 4);
  if (globalThis.__boat) { globalThis.__boat.position.y = 0.05 + 0.03 * Math.sin(t * 1.6); globalThis.__boat.rotation.z = 0.04 * Math.sin(t * 1.3); }
  if (globalThis.__ring) { globalThis.__ring.position.x = PLX - 1.6 + 0.15 * Math.sin(t * 0.6); globalThis.__ring.position.y = 0.06 + 0.02 * Math.sin(t * 2); }

  // zapatilla de la chica (cuadro 0 y final)
  SHOE0.visible = seg === 'beach0' || seg === 'beach15';
  if (SHOE0.visible) { girl.hand(1, SHOE0.position); SHOE0.position.y -= 0.08; SHOE0.position.z += 0.05; SHOE0.rotation.set(0.15, -0.5 + 0.1 * Math.sin(t * 3), t < T.abre ? 0.2 : seg === 'beach0' ? -0.6 : 0.15); }
  glyphAt3(bang, head.g, 0.42, 0.18, popIn(t, T.pie0 - 0.35, c[1]), 0.1 * Math.sin(t * 8));
  // fila de zapatillas: llegan con la ola en el tramo 3 y quedan para el final
  rowShoes.forEach((s, i) => {
    const r = ROW[i]; let on = false, u = 1;
    if (seg === 'beach3') { const t0 = c[3] + 0.15 + i * 0.5; on = t > t0; u = prog(t, t0, t0 + 0.7); }
    else if (seg === 'beach9') on = i < 5;
    else if (seg === 'beach15') { on = true; u = 1; }
    s.visible = on; if (!on) return;
    s.position.set(r.x, 0.01 + 0.04 * (1 - u) * Math.abs(Math.sin(t * 6)), lerp(-1.8, r.z, u)); s.rotation.set(0, r.rot + (1 - u) * 1.5, (1 - u) * 0.4);
    if (seg === 'beach3' && i < 5) puffB(t, c[3] + 0.85 + i * 0.5, r.x, r.z, 1, 0.05);
  });
  tally.visible = seg === 'beach3';
  if (tally.visible) { tallyMarks.forEach((m, i) => S(m, back(lin(t, c[3] + 1.6 + i * (T.cinco - c[3] - 1.6) / 5, c[3] + 1.8 + i * (T.cinco - c[3] - 1.6) / 5)))); S(tallyCross, back(lin(t, T.cinco - 0.05, T.cinco + 0.2))); S(tallyNum, back(lin(t, T.cinco, T.cinco + 0.3))); }
  flowers.visible = seg === 'beach9' || seg === 'beach15';
  if (flowers.visible) { if (seg === 'beach9' && t < c[9] + 1.4) { cop.hand(1, flowers.position); flowers.position.y -= 0.3; } else flowers.position.set(BX + 0.15, 0.02, 0.9); flowers.rotation.z = seg === 'beach9' && t < c[9] + 1.4 ? 0 : 1.3; }

  // otra isla: la ola deja la zapatilla; el paseante la levanta y muestra la suela
  shoe2.visible = seg === 'isla';
  if (shoe2.visible) {
    const pick = T.isla + 0.2;
    if (t < pick + 0.5) { const u = prog(t, c[1] + 0.1, c[1] + 1.4); shoe2.position.set(IX - 0.05, 0.01 + 0.03 * (1 - u) * Math.abs(Math.sin(t * 7)), lerp(-1.6, 0.45, u)); shoe2.rotation.set(0, -0.6 + 1.2 * (1 - u), 0); }
    else { walkerMan.hand(1, shoe2.position); shoe2.position.y -= 0.06; shoe2.position.z += 0.08; const sh = prog(t, T.derecho - 0.45, T.derecho - 0.1); shoe2.rotation.set(-PI / 2 * sh, -0.4 * (1 - sh), 0.1); }
    puffA(t, c[1] + 1.3, IX - 0.05, 0.45, 1, 0.05);
  }
  if (notepad.visible) { notepad.position.copy(tmp).add(tmp2).multiplyScalar(0.5); notepad.position.y += 0.02; notepad.position.z += 0.12; notepad.rotation.set(0, -0.15, 0.03 * Math.sin(t * 5)); }
  glyphAt3(qm, head.w, 0.4, 0.2, popIn(t, T.derecho, c[2] + 1.0), 0.1 * Math.sin(t * 6));
  glyphAt3(bang2, head.c, -0.42, 0.18, popIn(t, T.dos - 0.1, T.millon - 1.0), 0.1 * Math.sin(t * 7));

  // pueblo
  if (tvcam.userData.rec) tvcam.userData.rec.visible = Math.sin(t * 6) > 0;
  glyphAt3(bang3, head.n, -0.42, 0.18, popIn(t, T.asesino - 0.2, T.mafia), 0.12 * Math.sin(t * 9));
  glyphAt3(qm2, head.n, -0.42, 0.18, seg === 'pueblo2' ? popIn(t, T.crimen + 0.2, c[11]) : 0, 0.1 * Math.sin(t * 6));

  // laboratorio
  const inLab = seg === 'lab';
  shoeLab.visible = inLab && t < c[7]; bag.visible = shoeLab.visible;
  sheet.visible = inLab && t < c[7];
  if (sheet.visible) { S(sheet.userData.l1, back(lin(t, T.ni, T.ni + 0.3))); S(sheet.userData.stamp, back(lin(t, T.broma, T.broma + 0.2))); sheet.userData.stamp.scale.multiplyScalar(1 + 0.4 * (1 - prog(t, T.broma, T.broma + 0.15))); }
  const boxIn = inLab && t >= c[6] - 0.1 && t < c[7];
  box.visible = boxIn; shoeJoke.visible = boxIn;
  if (boxIn) {
    const slide = back(lin(t, c[6], c[6] + 0.45)); box.position.set(LX + 0.6 + 1.2 * (1 - slide), TABLE.y, 0.2); S(box.userData.lb, 1);
    const up = prog(t, T.raro - 0.1, T.raro + 0.5); shoeJoke.position.set(lerp(box.position.x, LX - 0.6, up), TABLE.y + 0.05 + 0.3 * Math.sin(PI * up), lerp(0.2, 0.25, up)); shoeJoke.rotation.set(0, lerp(-0.3, 0.5, up), 0);
    algae.forEach((m, i) => { const a = back(lin(t, T.algas - 0.3 + i * 0.06, T.algas + i * 0.06)); m.visible = a > 0.01; if (!m.visible) return;
      m.position.set(shoeJoke.position.x - 0.1 + (i % 3) * 0.03, shoeJoke.position.y + 0.24, shoeJoke.position.z + (i - 2.5) * 0.025); m.scale.set(1, Math.max(a, 0.001), 1); m.rotation.z = (i - 2.5) * 0.35 + 0.1 * Math.sin(t * 3 + i); });
    bone.visible = t > T.pata - 0.3; if (bone.visible) { forensic.hand(1, tmp); bone.position.set(tmp.x + 0.02, tmp.y - 0.24, tmp.z + 0.02); bone.rotation.z = 0.3 + 0.1 * Math.sin(t * 4); S(bone, back(lin(t, T.pata - 0.3, T.pata))); }
  } else { algae.forEach(m => { m.visible = false; }); bone.visible = false; }
  pins.forEach((g, i) => S(g, back(lin(t, c[7] + 0.25 + i * 0.13, c[7] + 0.45 + i * 0.13))));
  S(pinCount, back(lin(t, T.veinte, T.veinte + 0.3)) * (t >= c[7] ? 1 : 0));
  cards.forEach((g, i) => { const f = prog(t, T.desap0 + i * 0.35, T.desap0 + 0.3 + i * 0.35); g.rotation.y = (i === 4 ? 0 : f) * PI; g.position.z = -1.69 + 0.08 * Math.sin(PI * f); });
  sparks.forEach((m, i) => glyphAt3(m, V(CARDS.x - 0.95 + (i % 3) * 0.95, CARDS.y + 0.3 - Math.floor(i / 3) * 0.72, -1.6), 0.2, 0.25, inLab && t > T.mayoria ? 0.8 + 0.2 * Math.sin(t * 9 + i) : 0, t + i));
  glyphAt3(ok, head.f, 0.42, 0.18, inLab ? popIn(t, T.ni + 0.1, c[6]) : 0);
  glyphAt3(bang4, head.f, -0.42, 0.18, inLab ? popIn(t, T.pata - 0.1, T.broma + 0.4) : 0, 0.1 * Math.sin(t * 8));

  // fondo del mar
  const inSea = seg === 'mar';
  weeds.forEach(w => w.userData.segs.forEach((o, j) => { o.rotation.z = 0.16 * Math.sin(t * 1.4 + w.userData.k + j * 0.6); }));
  crab.position.set(SX - 0.45 + 0.3 * Math.sin(t * 0.8), 0, 0.6); crab.rotation.y = 0.3 * Math.sin(t * 1.6); crab.position.y = 0.01 * Math.abs(Math.sin(t * 12));
  crab.userData['cl-1'].position.y = 0.2 + 0.05 * Math.sin(t * 9); crab.userData.cl1.position.y = 0.2 + 0.05 * Math.sin(t * 9 + 1.5);
  fishes.forEach((f, i) => { const u = ((t * (0.35 + i * 0.08) + i * 3.1) % 8) / 8; const dir = i % 2 ? -1 : 1; f.position.set(SX + dir * (-4 + 8 * u), 1.2 + i * 0.5 + 0.1 * Math.sin(t * 2 + i), -1.2 + i * 0.3); f.rotation.y = dir > 0 ? 0 : PI; });
  shoeSea.visible = inSea && t < c[12] + 0.2;
  if (shoeSea.visible) { const rise = prog(t, T.suelta - 0.1, c[12] + 0.6); shoeSea.position.set(SX + 0.35 + 0.02 * Math.sin(t * 20) * win(t, T.tobillo, T.suelta, 0.2), 0.02 + 2.4 * rise, 0.25); shoeSea.rotation.set(0, -0.5 + rise * 0.6, 0.15 * Math.sin(t * 2) * rise); }
  bubbles.forEach((b, i) => { const u = ((t * 0.6 + i / 14) % 1); b.visible = inSea && t > T.suelta - 0.3; if (!b.visible) return; const sx = t < c[12] ? shoeSea.position.x : bigShoe.position.x;
    b.position.set(sx - 0.2 + (i % 5) * 0.1 + 0.05 * Math.sin(t * 4 + i), 0.3 + u * 3.0, 0.4 + (i % 3) * 0.1); b.material.opacity = 0.8 * (1 - u); });
  bigShoe.visible = inSea && t >= c[12];
  if (bigShoe.visible) { const rise = prog(t, c[12] + 0.2, T.flota + 0.4); bigShoe.position.set(SX - 0.05, lerp(0.7, SURF - 0.35, rise) + 0.06 * Math.sin(t * 2.2), 0.2); bigShoe.rotation.set(0.08 * Math.sin(t * 1.7), -0.25 + 0.1 * Math.sin(t * 0.9), 0.05 * Math.sin(t * 1.3)); }
  airBits.forEach((m, i) => { const u = ((t * 0.9 + i / 8) % 1); glyphAt3(m, bigShoe.position, -0.6 + (i % 4) * 0.4, 0.15 + u * 0.9, bigShoe.visible && t > T.espuma ? (1 - u) * 0.9 : 0); });
  waterTop.material.map.offset.x = t * 0.03;

  // pileta: el corcho pasea y vuelve a la orilla
  const inPool = seg === 'pileta';
  cork.visible = inPool || (t >= c[13] - 0.5 && t < c[14]);
  if (cork.visible) {
    const a = t * 1.1, edge = prog(t, T.corriente + 0.3, T.orilla);
    const fx = PLX + 0.3 + 0.8 * Math.cos(a) * (1 - edge), fz = -1.6 + 0.6 * Math.sin(a) * (1 - edge);
    cork.position.set(lerp(fx, POOL.x1 - 0.15, edge), 0.03 + 0.03 * Math.sin(t * 3.3), lerp(fz, -1.0, edge)); cork.rotation.set(0.2 * Math.sin(t * 2.1), t * 0.8, 0.15 * Math.sin(t * 2.7));
    if (t > T.orilla + 0.3) { girl.hand(1, tmp); cork.position.lerp(tmp, prog(t, T.orilla + 0.3, T.orilla + 0.5)); }
    ripple.visible = t < T.orilla + 0.3; ripple.position.set(cork.position.x, 0.012, cork.position.z); const ru = (t * 1.2) % 1; ripple.scale.setScalar(0.6 + 1.6 * ru); ripple.material.opacity = 0.7 * (1 - ru);
  } else ripple.visible = false;
  arrows.forEach((m, i) => { const u = ((t * 0.5 + i / 6) % 1); const on = inPool && t > T.corriente - 0.4; m.visible = on; if (!on) return; m.position.set(PLX - 0.9 + 2.6 * u, 0.03, -0.7 - (i % 3) * 0.7 + 0.5 * u); m.rotation.z = -0.35; m.scale.setScalar(Math.sin(PI * u)); });

  // mapa: las zapatillas viajan a la costa
  mapShoes.forEach((s, i) => { const on = seg === 'mapa'; s.visible = on; if (!on) return; const u = prog(t, c[14] + 0.1 + i * 0.25, c[14] + 1.9 + i * 0.25); s.position.copy(routeAt(ROUTES[i], u)); s.position.z += 0.08; s.position.y += 0.02 * Math.sin(t * 5 + i); s.rotation.y = 0.4 * Math.sin(t * 2 + i); });
  trails.forEach(l => { l.visible = seg === 'mapa'; });
});

function glyphAt3(m, pos, dx, dy, s, spin = 0) { k.glyphAt(m, pos, dx, dy, s, spin); }
