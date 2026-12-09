// Episodio: el H. L. Hunley (Charleston, 1863-1864). Canal Historia, lote 4, variante "control".
// Decorados uno al lado del otro en x: ADENTRO (0: el tubo cortado al medio, los siete en la manivela, el capitán y la
// vela), MUELLE (40: el oficial que se ríe, el bloqueo en el horizonte, los obreros y la lata de conserva), FONDO (80: el
// submarino bajo el agua: tanques, hundimientos, cadenas, y en 1995 los buzos), NOCHE (120: el ataque al barco de guerra,
// el barco que se hunde, el vigía en el mástil y la luz azul) y LABORATORIO (160: los expertos que discuten la causa).
// Bandos por color de ropa, sin banderas: el sur de GRIS, el norte de AZUL.
// Tragedia real: nada de humor sobre los muertos, sin cuerpos; los hundimientos se cuentan con el submarino y burbujas.
//
// Tomas (≈1,5-2,5 s; [+] = lo que suma el eslabón):
//  0,0  AD  dos hombres giran la manivela, la vela entre los dos; cartel "8 HOMBRES / 1 MANIVELA"
//  1,3  AD  zoom afuera: la fila entera en el tubo
//  2,4  AD  zoom a las manos en la manivela
//  3,3  FO  corte: el submarino cae al fondo (ya se hundió dos veces) [+ el peligro]
//  5,0  FO  zoom: en el fondo, burbujas
//  6,0  MU  corte: el oficial gris se ríe y señala el tubo [burla]
//  7,2  MU  primer plano del oficial: "¿Van a ir a la guerra…?"
//  8,3  MU  el tripulante asoma por la escotilla, preocupado
//  9,3  MU  plano alto: los barcos azules en el horizonte [+ el bloqueo]
// 10,3  MU  zoom a los barcos
// 11,4  MU  los obreros martillan el casco [+ arman]
// 13,0  MU  aparece la lata de conserva gigante con un remo que gira [analogía]
// 15,4  AD  corte: la fila gira la manivela [+ siete]
// 16,3  AD  el capitán con la palanca, bajo la torreta [+ uno maneja]
// 17,2  AD  primer plano de la vela [+ la luz]
// 18,6  FO  corte: los tanques se llenan y baja [+ tanques]
// 20,8  FO  zoom al tanque de popa que se vacía; sube
// 22,6  FO  se va de punta al fondo [+ 1er hundimiento]
// 24,0  FO  en el fondo, burbujas
// 25,0  FO  bajan cadenas y lo sacan [+ lo sacan]
// 26,2  FO  se vuelve a hundir [+ 2º hundimiento]
// 27,6  FO  en el fondo
// 28,7  FO  zoom a la placa con el nombre
// 30,4  FO  cadenas otra vez [+ lo sacan otra vez]
// 31,7  NO  corte: de noche, navega con la vara y la bomba; cartel "CHARLESTON · 1864" [+ la bomba]
// 32,6  NO  la punta de la vara
// 34,7  NO  plano general: el barco azul; gira y se le tira encima [+ ataque]
// 36,3  NO  retrocede
// 37,3  NO  la columna de agua (sin fogonazo)
// 38,4  NO  el barco se hunde de popa
// 39,8  NO  los marineros trepan a los mástiles
// 41,4  NO  el submarino se aleja; cartel "EL PRIMERO DE LA HISTORIA" [impacto]
// 44,6  NO  se sumerge: burbujas [+ desaparece]
// 45,8  NO  zoom afuera: solo queda el remolino
// 47,5  NO  el vigía en el mástil
// 48,7  NO  la luz azul sobre el agua
// 49,7  NO  el vigía con "?"
// 51,4  FO  corte: buzos, el montículo de arena; cartel "ENCONTRADO EN 1995"
// 53,0  FO  zoom: aparece el casco
// 54,7  AD  corte: adentro, en penumbra, los ocho en sus puestos [impacto]
// 56,2  AD  zoom a dos de ellos
// 58,4  AD  la escotilla cerrada sobre el capitán [nadie intentó salir]
// 59,9  AD  anillos de la onda que cruzan el casco [porqué]
// 61,3  AD  más cerca
// 62,5  AD  la vela se apaga
// 63,8  LA  corte: un experto señala la onda; el otro duda "?"
// 65,0  AD  corte: vuelve al cuadro 0, con la vela encendida (loop)
// 66,3  AD  zoom afuera lento
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';
import { rng, gradientTex } from '/lib/kit.js';

const k = await setup('hunley', { sky: [[0, '#5fb0ea'], [0.55, '#bfe6f7'], [1, '#fdf3d6']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const IX = 0, MX = 40, FX = 80, NX = 120, LX = 160;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const smooth = u => u * u * (3 - 2 * u);
const GREY = 0x8b9096, GREY_H = 0x5d636b, BLUE = 0x2f4a8a, BLUE_H = 0x1b2a55;
const IRON = 0x5f666e;

// ---------- tiempos ----------
const T = {
  tubo0: at('tubo', 0), mani0: at('manivela', 0), hund1: at('hundido', c[1]), dos: at('dos', c[1]),
  ofi: at('oficial', c[2]), rie: at('rie', c[2]), van: at('van', c[2]), tubo2: at('tubo', c[2] + 1),
  barcos: at('barcos', c[3]), bloq: at('bloquean', c[3]),
  arman: at('arman', c[4]), lata: at('lata', c[4]), remo: at('remo', c[4]),
  siete: at('siete', c[5]), uno: at('uno', c[5]), alum: at('alumbran', c[5]), vela: at('vela', c[5]),
  bajar: at('bajar', c[6]), llenan: at('llenan', c[6]), subir: at('subir', c[6]), vacian: at('vacian', c[6]),
  prueba: at('prueba', c[7]), hunde7: at('hunde', c[7]), mueren7: at('mueren', c[7]), asi7: at('asi', c[7]), sacan7: at('sacan', c[7]),
  hundir8: at('hundir', c[8]), mueren8: at('mueren', c[8]), hombre: at('hombre', c[8]), nombre: at('nombre', c[8]),
  sacar9: at('sacar', c[9]),
  noche10: at('noche', c[10]), bomba10: at('bomba', c[10]), vara: at('vara', c[10]),
  clava: at('clava', c[11]), retro: at('retrocede', c[11]), bomba11: at('bomba', c[11]), explota: at('explota', c[11]),
  hunde12: at('hunde', c[12]), mueren12: at('mueren', c[12]),
  es13: at('es', c[13]), primer: at('primer', c[13]),
  desap: at('desaparece', c[14]),
  vigia: at('vigia', c[15]), luz: at('luz', c[15]), nunca: at('nunca', c[15]),
  ciento: at('ciento', c[16]), despues: at('despues', c[16]), arena: at('arena', c[16]),
  y17: at('y', c[17]), ocho17: at('ocho', c[17]),
  nadie: at('nadie', c[18]), una18: at('una', c[18]), onda: at('onda', c[18]), mato: at('mato', c[18]), otros: at('otros', c[18]),
  ocho19: at('ocho', c[19]), todavia: at('todavia', c[19]),
};
const LAB0 = T.otros - 0.12;
const zone = t => t < c[1] ? 'IN' : t < c[2] ? 'FO' : t < c[5] ? 'MU' : t < c[6] ? 'IN' : t < c[10] ? 'FO' : t < c[16] ? 'NO' : t < c[17] ? 'FO' : t < LAB0 ? 'IN' : t < c[19] ? 'LA' : 'IN';

// ---------- piezas ----------
const YUP = V(0, 1, 0), va = V(0, 0, 0);
function rodBetween(m, a, b) { va.copy(b).sub(a); const d = va.length() || 1e-4; m.position.copy(a).addScaledVector(va, 0.5); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(YUP, va.multiplyScalar(1 / d)); }
function cvTex(w, h, draw, rx = 1, ry = 1) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; }
const hide = (...l) => l.forEach(t => { t.root.visible = false; });
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk * 0.37), squash: breathe(t, kk), ...p }, t, kk)); };
const toCam = (v, d = 2.6) => V(v.x, v.y, v.z + d);
/** Chapa de hierro remachada. */
const rivetTex = (rx, ry, base = '#6c737b') => cvTex(256, 256, (g, W, H) => {
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(30,20,40,0.35)'; g.fillRect(0, 0, W, 5); g.fillRect(0, 0, 5, H);
  g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(8, 8, W - 16, 30);
  for (let i = 0; i < 8; i++) for (const [x, y] of [[18 + i * 30, 18], [18, 18 + i * 30]]) { g.fillStyle = '#3d434a'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#9aa1a9'; g.beginPath(); g.arc(x - 1.5, y - 1.5, 2.5, 0, 7); g.fill(); }
}, rx, ry);
const waveTex = (a, b, rx, ry) => cvTex(256, 256, (g, W, H) => {
  g.fillStyle = a; g.fillRect(0, 0, W, H); g.strokeStyle = b; g.lineWidth = 7; g.lineCap = 'round';
  for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) { const x = i * 90 + (j % 2) * 45, y = 20 + j * 42; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 12, x + 36, y); g.stroke(); }
}, rx, ry);
const sandTex = (rx, ry) => cvTex(256, 256, (g, W, H) => { const r = rng(4); g.fillStyle = '#d9c48f'; g.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? '#c7b07a' : '#e6d4a4'; g.beginPath(); g.arc(r() * W, r() * H, 1.5 + r() * 3, 0, 7); g.fill(); } }, rx, ry);

/** El submarino por fuera: proa hacia +x, origen en el centro del casco. */
function makeSub() {
  const root = new THREE.Group(); scene.add(root);
  const g = new THREE.Group(); root.add(g);
  const hullM = new THREE.MeshLambertMaterial({ map: rivetTex(6, 2) });
  const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 3.2, 28), hullM), 0.02); body.rotation.z = PI / 2; g.add(body);
  const bow = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.0, 28), flat(IRON)), 0.02); bow.rotation.z = -PI / 2; bow.position.x = 2.1; g.add(bow);
  const stern = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.0, 28), flat(IRON)), 0.02); stern.rotation.z = PI / 2; stern.position.x = -2.1; g.add(stern);
  for (const x of [-1.2, -0.4, 0.4, 1.2]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.455, 0.014, 6, 36), INK); r.rotation.y = PI / 2; r.position.x = x; g.add(r); }
  for (let x = -1.5; x <= 1.51; x += 0.2) { const rv = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), flat(0x40464d)); rv.position.set(x, 0.18, 0.415); g.add(rv); }
  const towers = [1.3, -1.3].map(x => {
    const tw = new THREE.Group(); tw.position.x = x; g.add(tw);
    block(tw, 0x4f565d, -0.21, 0.21, 0.3, 0.72, 0.21, -0.21, 0.016);
    for (const dx of [-0.08, 0.08]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.04, 14), basic(0xbfe8ff)); w.position.set(dx, 0.6, 0.215); tw.add(w); const rr = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.055, 14), INK); rr.position.set(dx, 0.6, 0.214); tw.add(rr); }
    const lid = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 18), flat(0x464c53)), 0.012); lid.position.y = 0.745; tw.add(lid);
    return tw;
  });
  for (const s of [-1, 1]) block(g, 0x4f565d, 1.45, 1.85, -0.025, 0.025, s * 0.4, s * 0.78, 0.01);
  const prop = new THREE.Group(); prop.position.x = -2.78; g.add(prop);
  { const sh = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 8, 28), flat(0x4f565d)), 0.01); sh.rotation.y = PI / 2; g.add(sh); sh.position.x = -2.78; }
  const blades = new THREE.Group(); prop.add(blades);
  for (const a of [0, PI / 2]) { const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.09), flat(0xb08a4a)), 0.008); b.rotation.x = a; blades.add(b); }
  block(g, 0x4f565d, -3.12, -2.95, -0.32, 0.32, 0.025, -0.025, 0.01);
  // vara con la bomba (se gira con spar.rotation.z)
  const spar = new THREE.Group(); spar.position.set(2.55, -0.05, 0); g.add(spar);
  const rod = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.7, 8), flat(0x8a6a44)), 0.008); rod.rotation.z = -PI / 2; rod.position.x = 0.85; spar.add(rod);
  const keg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.38, 16), flat(0xc8733a)), 0.012); keg.rotation.z = -PI / 2; keg.position.x = 1.85; spar.add(keg);
  for (const dx of [-0.12, 0.12]) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.133, 0.012, 6, 20), INK); band.rotation.y = PI / 2; band.position.x = 1.85 + dx; spar.add(band); }
  spar.visible = false;
  // tanques cortados (se ven solo cuando se explican): marco + agua que sube
  const tanks = [1.0, -1.0].map(x => {
    const tg = new THREE.Group(); tg.position.set(x, -0.05, 0.458); g.add(tg);
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), basic(0x2b2f36)); tg.add(fr);
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.42), basic(0xd8dde2)); bg.position.z = 0.002; tg.add(bg);
    const wg = new THREE.PlaneGeometry(0.54, 0.42); wg.translate(0, 0.21, 0);
    const water = new THREE.Mesh(wg, basic(0x3f9ad8)); water.position.set(0, -0.21, 0.004); tg.add(water);
    const wv = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.03), basic(0xbfe6ff)); wv.position.z = 0.005; tg.add(wv);
    tg.visible = false; tg.userData = { water, wv }; return tg;
  });
  const setTank = (tg, lv) => { const u = tg.userData; u.water.scale.y = Math.max(lv, 0.001); u.wv.position.y = -0.21 + 0.42 * lv; u.wv.visible = lv > 0.02; };
  // placa con el nombre
  const plate = picture(g, 1.0, 0.2, 0.1, -0.13, 0.44, (c2, W, H) => { c2.fillStyle = '#e8d49a'; c2.fillRect(0, 0, W, H); c2.strokeStyle = '#1e1428'; c2.lineWidth = 12; c2.strokeRect(6, 6, W - 12, H - 12); c2.font = '800 62px Montserrat'; c2.fillStyle = '#1e1428'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText('H. L. HUNLEY', W / 2, H / 2 + 4); }, 512);
  plate.rotation.x = 0.29;
  return { root, g, prop: blades, spar, tanks, setTank, towers, plate };
}

/** Barco de guerra a vela y vapor (casco de madera, franja azul, tres palos). Proa hacia +x. */
function makeShip(scale = 1, { smoke = true } = {}) {
  const root = new THREE.Group(); root.scale.setScalar(scale); scene.add(root);
  const sh = new THREE.Shape([[-4.1, 1.0], [4.7, 1.0], [4.1, -0.1], [3.2, -0.5], [-3.6, -0.5], [-4.2, 0.3]].map(p => new THREE.Vector2(p[0], p[1])));
  const eg = new THREE.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false }); eg.translate(0, 0, -0.8);
  const hull = outlined(new THREE.Mesh(eg, flat(0x5a3f2c)), 0.03); root.add(hull);
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(8.3, 0.22), basic(0x3a5aa0)); stripe.position.set(0.25, 0.62, 0.805); root.add(stripe);
  for (let x = -3.0; x <= 3.6; x += 0.75) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.18), basic(0x1e1428)); p.position.set(x, 0.62, 0.81); root.add(p); }
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.6), new THREE.MeshLambertMaterial({ color: 0xb48a5a })); deck.rotation.x = -PI / 2; deck.position.set(0.3, 1.0, 0); root.add(deck);
  block(root, 0x4a3324, -4.1, 4.7, 1.0, 1.18, 0.8, 0.72, 0.012);
  const masts = [-2.5, 0.5, 3.0].map((x, i) => {
    const m = new THREE.Group(); m.position.set(x, 1.0, -0.1); root.add(m);
    const h = 6.2 - i * 0.3;
    const pole = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, h, 10), flat(0x6b4a2a)), 0.012); pole.position.y = h / 2; m.add(pole);
    for (const [y, w] of [[h * 0.45, 1.5], [h * 0.75, 1.1]]) {
      const yard = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, w, 8), flat(0x6b4a2a)), 0.01); yard.rotation.z = PI / 2; yard.position.y = y; m.add(yard);
      const sail = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.09, w - 0.2, 4, 10), flat(0xefe6d2)), 0.01); sail.rotation.z = PI / 2; sail.position.set(0, y - 0.1, 0.05); m.add(sail);
    }
    const crow = new THREE.Group(); crow.position.y = h * 0.6; m.add(crow);
    block(crow, 0x5a3f2c, -0.32, 0.32, -0.05, 0.03, 0.3, -0.3, 0.01);
    m.userData = { h, crow }; return m;
  });
  // obenques (cuerdas) de cada palo
  for (const m of masts) for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 4), INK); root.add(r); rodBetween(r, V(m.position.x, 1.0 + m.userData.h * 0.9, -0.1), V(m.position.x + s * 1.0, 1.1, 0.72)); }
  const stack = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 1.6, 14), flat(0x23262d)), 0.014); stack.position.set(-1.0, 1.8, 0); root.add(stack);
  const puffs = smoke ? Array.from({ length: 4 }, () => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshBasicMaterial({ color: 0x9a9aa6, transparent: true, depthWrite: false })); root.add(p); return p; }) : [];
  for (const x of [-2.0, 1.6]) { const cn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.55, 10), flat(0x23262d)), 0.01); cn.rotation.x = PI / 2; cn.position.set(x, 0.62, 0.95); root.add(cn); }
  return { root, masts, puffs };
}

// ---------- vida de fondo comunes ----------
const qMark = k.glyph('?', '#ffd23a', 0.42), qMark2 = k.glyph('?', '#ffd23a', 0.42), bang = k.glyph('!', '#ffd23a', 0.45), bang2 = k.glyph('!', '#ffd23a', 0.42);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const sandPuff = k.puffs(5), sandPuff2 = k.puffs(5);
/** Burbujas: pool que sube desde un punto. */
function bubbleSet(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.75 })); m.visible = false; scene.add(m); m.userData = { o: r(), dx: (r() - 0.5) * 0.5, sp: 0.7 + r() * 0.6, s: 0.6 + r() * 0.8 }; return m; });
}
function bubbles(set, t, on, x, y, z, h = 3, spread = 1) {
  set.forEach(m => { m.visible = on; if (!on) return; const d = m.userData, u = ((t * d.sp * 0.45 + d.o) % 1);
    m.position.set(x + d.dx * spread + 0.06 * Math.sin(t * 4 + d.o * 9), y + h * u, z + d.dx * 0.3); m.scale.setScalar(d.s * (0.6 + 0.6 * u)); });
}
/** Pez de caricatura. */
function makeFish(color, s = 1) {
  const g = new THREE.Group(); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), flat(color)), 0.012); b.scale.set(1.5, 1, 0.6); g.add(b);
  const tail = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 4), flat(color)), 0.01); tail.rotation.z = PI / 2; tail.position.x = -0.3; g.add(tail);
  const e = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), basic(0xffffff)); e.position.set(0.13, 0.04, 0.1); g.add(e);
  const p = new THREE.Mesh(new THREE.CircleGeometry(0.018, 8), INK); p.position.set(0.14, 0.04, 0.102); g.add(p);
  g.scale.setScalar(s); g.userData.tail = tail; return g;
}

// =====================================================================================
// ADENTRO (x = 0): el tubo cortado al medio
// =====================================================================================
const R = 1.15, CY = 1.0;
{ const geo = new THREE.CylinderGeometry(R, R, 9.6, 48, 1, true, PI / 2, PI); geo.rotateZ(PI / 2);
  const hull = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: rivetTex(14, 3, '#7a8189'), side: THREE.DoubleSide })); hull.position.set(IX, CY, 0); hull.receiveShadow = true; scene.add(hull);
  block(scene, 0x3d434a, IX - 4.8, IX + 4.8, CY + R - 0.05, CY + R + 0.05, 0.05, -0.05, 0.014);
  block(scene, 0x3d434a, IX - 4.8, IX + 4.8, CY - R - 0.05, CY - R + 0.05, 0.05, -0.05, 0.014);
  for (const x of [-4.8, 4.8]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(R, 40, PI / 2, PI), new THREE.MeshLambertMaterial({ color: 0x5f666e, side: THREE.DoubleSide })); cap.rotation.y = PI / 2; cap.position.set(IX + x, CY, 0); scene.add(cap); }
  for (const x of [-2.8, -0.4, 2.15, 3.8]) { const rib = new THREE.Mesh(new THREE.TorusGeometry(R - 0.02, 0.035, 6, 40, PI), flat(0x4a5057)); rib.rotation.set(0, -PI / 2, PI / 2); rib.position.set(IX + x, CY, 0); scene.add(rib); }
}
surface(scene, tex.planks({ base: '#8a6a44', line: '#5e4430', n: 3, seed: 5 }, 10, 1), 9.6, 1.12, IX, 0.0, 0, true);
// torretas con escotilla (sobresalen arriba del casco)
const hatchX = [IX + 2.65, IX - 3.4];
for (const x of hatchX) {
  const tw = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.55, 20, 1, true, PI / 2, PI), flat(0x6c737b, { side: THREE.DoubleSide })), 0.012); tw.position.set(x, CY + R + 0.15, 0); scene.add(tw);
  const lid = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 22), flat(0x464c53)), 0.014); lid.position.set(x, CY + R + 0.45, -0.02); scene.add(lid);
  for (const dx of [-0.13, 0.13]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), basic(0x9fd8ef)); w.position.set(x + dx, CY + R + 0.2, -0.28); scene.add(w); }
}
// banco, eje y manivelas
block(scene, 0x7a5a32, IX - 3.75, IX + 2.05, 0, 0.3, -0.48, -0.78, 0.014);
const MEN_X = [-3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6].map(x => IX + x), MEN_Z = -0.34, SHAFT = { y: 0.8, z: 0.12 };
{ const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 6.2, 10), flat(0x3d434a)), 0.008); sh.rotation.z = PI / 2; sh.position.set(IX - 0.8, SHAFT.y, SHAFT.z); scene.add(sh);
  for (let i = 0; i < 8; i++) { const x = IX - 3.6 + i * 0.8; block(scene, 0x4a5057, x - 0.04, x + 0.04, 0, SHAFT.y, SHAFT.z + 0.04, SHAFT.z - 0.04, 0.008); } }
const cranks = MEN_X.map(x => {
  const arm = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.05, 1, 0.05), flat(0x4a5057)), 0.006); scene.add(arm);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 10), flat(0x8a6a44)), 0.006); hd.rotation.z = PI / 2; scene.add(hd);
  return { x, arm, hd, p: V(0, 0, 0) };
});
// la vela en un estante del fondo
const CANDLE = V(IX + 1.2, 1.86, -0.62);
block(scene, 0x7a5a32, CANDLE.x - 0.16, CANDLE.x + 0.16, 1.61, 1.66, -0.78, -0.5, 0.01);
{ const cd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 12), flat(0xf3ead0)), 0.008); cd.position.set(CANDLE.x, 1.75, CANDLE.z); scene.add(cd); }
const flame = new THREE.Group(); flame.position.copy(CANDLE); scene.add(flame);
{ const f1 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), basic(0xffb53a)); f1.scale.set(1, 1.9, 1); f1.position.y = 0.03; flame.add(f1);
  const f2 = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), basic(0xfff3c4)); f2.scale.set(1, 1.6, 1); f2.position.set(0, 0.02, 0.02); flame.add(f2); }
const glow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.28, depthWrite: false })); glow.position.set(CANDLE.x, CANDLE.y + 0.03, CANDLE.z + 0.05); scene.add(glow);
const candleLight = new THREE.PointLight(0xffb060, 3.0, 4.5, 1.5); candleLight.position.set(CANDLE.x, CANDLE.y + 0.1, CANDLE.z + 0.3); scene.add(candleLight);
// palanca del capitán
const CAP = { x: IX + 2.65, z: -0.18 };
const lever = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 8), flat(0x8a6a44)), 0.006); scene.add(lever);
const leverBase = V(IX + 3.05, 0.2, 0.15);
block(scene, 0x4a5057, IX + 2.98, IX + 3.12, 0, 0.22, 0.22, 0.08, 0.008);
// la tripulación (sur: gris)
const crewOpts = [
  { hair: 0x2b2118 }, { hair: 0x6b4a2a, mustache: true }, { hair: 0xc98a3a }, { hair: 0x3a2a1e, mustache: true },
  { hair: 0x23262d }, { hair: 0x6b4a2a }, { hair: 0x2b2118, mustache: true },
];
const crew = crewOpts.map(o => { const t = makeToon({ shirt: GREY, trim: 0xdcdcd4, detail: ['belt', 'buttons'], ...o }); scene.add(t.root); return t; });
const captain = makeToon({ shirt: GREY_H, hair: 0x6b4a2a, hat: { type: 'kepi', color: GREY_H }, mustache: true, detail: ['buttons', 'belt', 'collar'], trim: 0xdcdcd4 }); scene.add(captain.root);
// anillos de la onda
const rings = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.0, 64), new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })); m.visible = false; scene.add(m); return m; });
// peces y burbujas por encima del casco
const inFish = [makeFish(0xf2a33a, 1), makeFish(0x7cc4f0, 0.8), makeFish(0xe86a5a, 0.9)];
const inBub = bubbleSet(10, 3);
const head = {};
['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'cap', 'ofi', 'hat', 'w1', 'sl', 'lk', 'ea', 'eb', 'd1', 'd2'].forEach(n => { head[n] = V(0, 0, 0); });

function poseInside(t) {
  const on = zone(t) === 'IN';
  [...crew, captain].forEach(tn => { tn.root.visible = on; });
  cranks.forEach(cr => { cr.arm.visible = cr.hd.visible = on; });
  inFish.forEach(f => { f.visible = false; }); inBub.forEach(b => { b.visible = false; });
  rings.forEach(r => { r.visible = false; });
  if (!on) { flame.visible = glow.visible = false; candleLight.intensity = 0; return; }
  const found = t >= c[17] && t < c[19];                        // 1995: en penumbra y quietos
  const lit = !found || (t >= T.una18 - 0.2 && t < T.mato + 0.05);
  flame.visible = glow.visible = lit; candleLight.intensity = lit ? 2.6 + 0.4 * Math.sin(t * 13) * Math.sin(t * 7.3) : 0;
  flame.scale.set(1, 1 + 0.12 * Math.sin(t * 17), 1); flame.rotation.z = 0.12 * Math.sin(t * 9);
  glow.material.opacity = 0.24 + 0.06 * Math.sin(t * 11);
  const cranking = !found && t < c[19];
  const spin = cranking ? t * 4.2 : 0.6;
  cranks.forEach((cr, i) => {
    const a = spin + i * 0.9;
    cr.p.set(cr.x, SHAFT.y + 0.1 * Math.sin(a), SHAFT.z + 0.1 * Math.cos(a));
    rodBetween(cr.arm, tmp.set(cr.x, SHAFT.y, SHAFT.z), cr.p); cr.arm.scale.x = cr.arm.scale.z = 1;
    cr.hd.position.copy(cr.p);
    const pull = cranking ? 0.08 * Math.sin(a) : 0;
    const lookCam = t < c[1] || (t >= c[19]);
    const blastU = found && t >= T.una18 - 0.2 ? win(t, T.onda, T.mato + 0.1, 0.12) : 0;
    P(crew[i], { x: cr.x, z: MEN_Z, face: 0, crouch: 1, lean: pull + 0.04, handL: tmp2.set(cr.p.x - 0.08, cr.p.y, cr.p.z), handR: tmp3.set(cr.p.x + 0.08, cr.p.y, cr.p.z), wL: 1, wR: 1,
      look: found ? V(cr.x + 0.3, 0.9, 1.8) : lookCam ? V(cr.x + (i === 5 ? 0.6 : i === 6 ? -0.6 : 0), 1.2, 4) : V(cr.x + 1.5, 1.2, 1.2),
      tilt: 0.06 * blastU * Math.sin(t * 30),
      ...(found ? { mood: 'neutral', blink: 0 } : t >= c[19] ? { mood: 'neutral' } : i % 2 ? moodAt(t, [[0, 'effort']]) : moodAt(t, [[0, 'worried']])) }, t, i * 1.3);
    crew[i].head.getWorldPosition(head['c' + i]);
  });
  // capitán: maneja con la palanca
  const steer = found ? 0 : 0.15 * Math.sin(t * 1.7);
  lever.position.copy(leverBase); const top = tmp.set(leverBase.x + Math.sin(steer) * 0.6 - 0.05, leverBase.y + 0.58, leverBase.z + 0.02);
  rodBetween(lever, leverBase, top); lever.scale.x = lever.scale.z = 1;
  P(captain, { x: CAP.x, z: CAP.z, face: -0.45, crouch: 0.55, handR: top.clone(), wR: 1, handL: found ? V(CAP.x - 0.25, 0.75, CAP.z + 0.3) : t >= T.uno && t < c[6] ? talk(t, CAP.x, CAP.z, -1, 2) : V(CAP.x - 0.25, 0.75, CAP.z + 0.3), wL: 0.8,
    look: found ? V(CAP.x - 0.5, 0.9, 1.6) : t >= T.uno - 0.2 && t < T.alum ? toCam(V(CAP.x, 1.3, 0), 3) : t >= T.alum && t < c[6] ? V(CANDLE.x, CANDLE.y, CANDLE.z) : V(CAP.x - 1.5, 1.1, 1.5),
    ...(found ? { mood: 'neutral', blink: 0 } : moodAt(t, [[0, 'neutral'], [T.uno, 'sly'], [T.alum, 'neutral']])) }, t, 9);
  captain.head.getWorldPosition(head.cap);
  // peces y burbujas arriba del casco (nunca detrás del cartel del cuadro 0)
  if (t > 1.0 && !found) {
    inFish.forEach((f, i) => { const u = ((t * (0.35 + 0.08 * i) + i * 0.37) % 1); f.visible = true; f.position.set(IX - 4 + 8 * u, CY + R + 0.55 + i * 0.32, -1.6 - i * 0.3); f.rotation.y = 0; f.userData.tail.rotation.y = 0.5 * Math.sin(t * 12 + i); });
    bubbles(inBub, t, true, IX + 0.3, CY + R + 0.2, -1.2, 2.5, 6);
  }
  // la onda: anillos que llegan desde la derecha y atraviesan el casco
  if (found && t >= T.una18 - 0.1 && t < T.mato + 0.6) {
    rings.forEach((r, i) => { const u = (t - T.onda + 0.3 - i * 0.28); if (u < 0 || u > 1.6) return; r.visible = true; const rad = 0.5 + 5.0 * u; r.position.set(IX + 4.2, CY, 0.7); r.scale.setScalar(rad); r.material.opacity = 0.7 * (1 - u / 1.6); });
  }
}

// =====================================================================================
// MUELLE (x = 40): el oficial, el bloqueo, los obreros, la lata
// =====================================================================================
const seaMU = surface(scene, waveTex('#3f86b5', '#7fc0e0', 30, 30), 120, 120, MX, -0.42, -40, true);
surface(scene, tex.planks({ base: '#a87a4a', line: '#6f4a2a', n: 6, seed: 3 }, 6, 2), 14, 3.6, MX, 0.0, -0.2, true);
block(scene, 0x6f4a2a, MX - 7, MX + 7, -0.42, 0, 1.6, 1.4, 0.014);
for (let x = -6.5; x <= 6.5; x += 1.3) { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.2, 10), flat(0x5a3f2c)), 0.012); p.position.set(MX + x, -0.3, 1.62); scene.add(p); }
// la ciudad del otro lado del agua (siluetas genéricas, sin banderas)
picture(scene, 46, 3.6, MX, 1.2, -34, (g, W, H) => {
  const r = rng(8); g.clearRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) { const x = i * W / 46, w = W / 46 * (0.8 + r() * 0.6), h = H * (0.25 + r() * 0.35); g.fillStyle = ['#8fa6bf', '#9fb3c9', '#8299b3'][i % 3]; g.fillRect(x, H - h, w, h);
    g.fillStyle = '#e8eef5'; for (let j = 0; j < 3; j++) g.fillRect(x + w * 0.25, H - h + 12 + j * 22, w * 0.18, 9); }
  for (const xs of [0.3, 0.62, 0.8]) { g.fillStyle = '#7a90ab'; g.beginPath(); g.moveTo(W * xs - 18, H * 0.42); g.lineTo(W * xs, H * 0.02); g.lineTo(W * xs + 18, H * 0.42); g.fill(); g.fillRect(W * xs - 18, H * 0.42, 36, H * 0.58); }
}, 1024);
for (const [x, y, s] of [[-6, 7.5, 1.4], [3, 8.6, 1.1], [8, 7.2, 1.2], [-1, 9.4, 0.9]]) k.cloud(MX + x, y, -30, s);
k.birds([[MX, 5.5, 0], [MX, 6.2, 6]], -12);
const blockade = [[-5.2, -15, 0.55], [0.6, -14, 0.6], [6.0, -15.5, 0.5]].map(([x, z, s]) => { const sh = makeShip(s); sh.root.position.set(MX + x, -0.42, z); return sh; });
const subDock = makeSub(); subDock.root.position.set(MX + 2.2, 0.57, 0); subDock.plate.visible = false;
for (const x of [1.0, 3.4]) block(scene, 0x7a5a32, MX + x - 0.3, MX + x + 0.3, 0, 0.18, 0.35, -0.35, 0.012);
const officer = makeToon({ shirt: GREY_H, hair: 0x2b2118, hat: { type: 'kepi', color: GREY_H }, mustache: true, detail: ['buttons', 'belt', 'badge'], trim: 0xdcdcd4 }); scene.add(officer.root);
const peeker = makeToon({ shirt: GREY, hair: 0xc98a3a, detail: ['belt'] }); scene.add(peeker.root);
const workers = [makeToon({ shirt: GREY, hair: 0x2b2118, detail: ['apron'], trim: 0xb89a6a }), makeToon({ shirt: GREY, hair: 0x6b4a2a, mustache: true, detail: ['apron'], trim: 0xb89a6a })];
workers.forEach(w => scene.add(w.root));
const hammers = workers.map(() => { const g = new THREE.Group(); scene.add(g); block(g, 0x8a6a44, -0.015, 0.015, -0.18, 0.05, 0.015, -0.015, 0.006); block(g, 0x3d434a, -0.07, 0.07, 0.03, 0.09, 0.03, -0.03, 0.006); return g; });
// la lata de conserva con remo (la analogía)
const can = new THREE.Group(); scene.add(can); can.position.set(MX + 5.75, 0, 0.45);
{ const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.0, 28), flat(0xc9ced6)), 0.018); body.position.y = 0.5; can.add(body);
  for (const y of [0.02, 0.98]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 6, 28), flat(0x9aa1a9)); rim.rotation.x = PI / 2; rim.position.y = y; can.add(rim); }
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.3), new THREE.MeshBasicMaterial({ map: cvTex(512, 200, (g, W, H) => { g.fillStyle = '#d9534a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f3ecd6'; g.fillRect(0, 22, W, H - 44); g.font = '800 84px Montserrat'; g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CONSERVA', W / 2, H / 2 + 6); }) })); label.position.set(0, 0.5, 0.43); can.add(label);
  const lidc = new THREE.Mesh(new THREE.CircleGeometry(0.4, 28), flat(0xdfe3ea)); lidc.rotation.x = -PI / 2; lidc.position.y = 1.0; can.add(lidc); }
const oar = new THREE.Group(); oar.position.set(0, 1.02, 0.0); can.add(oar);
const oarTilt = new THREE.Group(); oarTilt.rotation.z = 0.55; oar.add(oarTilt);
{ const shaft = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8), flat(0x8a6a44)), 0.006); shaft.rotation.z = -PI / 2; shaft.position.x = 0.5; oarTilt.add(shaft);
  const blade = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.03), flat(0xc89a5a)), 0.008); blade.position.x = 1.05; oarTilt.add(blade);
  const knob = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), flat(0x8a6a44)), 0.006); knob.rotation.x = PI / 2; knob.position.set(0.0, 0.0, 0.0); oarTilt.add(knob); }
can.rotation.y = 0;
const sparks = [0, 1, 2].map(() => k.glyph('✦', '#fff1a8', 0.26));

function poseDock(t) {
  const on = zone(t) === 'MU';
  blockade.forEach(b => { b.root.visible = on; }); seaMU.visible = on;
  subDock.root.visible = on; can.visible = false; hammers.forEach(h => { h.visible = false; });
  if (!on) { hide(officer, peeker, ...workers); return; }
  blockade.forEach((b, i) => { b.root.position.y = -0.42 + 0.04 * Math.sin(t * 1.4 + i); b.root.rotation.z = 0.02 * Math.sin(t * 1.1 + i * 2);
    b.puffs.forEach((p, j) => { const u = (t * 0.5 + j / 4 + i * 0.3) % 1; p.position.set(-1.0 - 1.2 * u, 2.7 + 1.4 * u, 0); p.scale.setScalar(0.6 + 1.4 * u); p.material.opacity = 0.7 * (1 - u); }); });
  subDock.prop.rotation.x = 0;
  // oficial que se ríe
  const ox = MX - 1.0, oz = 0.95, laugh = win(t, T.rie - 0.1, c[3], 0.15);
  P(officer, { x: ox, z: oz, face: lerp(0.35, 0.15, laugh), y: hop(t, T.rie, 0.1) + hop(t, T.tubo2 - 0.2, 0.08), lean: -0.12 * laugh + 0.05 * Math.sin(t * 14) * laugh,
    handR: V(ox + 0.55, 1.35 + 0.04 * Math.sin(t * 9), oz + 0.2), wR: back(lin(t, c[2], c[2] + 0.3)) * (t < c[4] ? 1 : 0),
    handL: V(ox - 0.12, 0.85, oz + 0.25), wL: laugh,
    look: t < T.van ? V(MX + 1.0, 1.2, 0) : toCam(V(ox, 1.4, oz), 3), ...moodAt(t, [[0, 'neutral'], [T.rie - 0.1, 'happy']]) }, t, 2);
  officer.head.getWorldPosition(head.ofi);
  // el que asoma por la escotilla de popa
  const px = subDock.root.position.x - 1.3, up = win(t, c[2] + 0.3, c[4], 0.3);
  P(peeker, { x: px, y: 0.57 - 1.36 + 0.72 + 0.32 * up, z: 0, face: -0.25, look: V(ox, 1.45, oz), ...moodAt(t, [[0, 'neutral'], [T.van, 'worried']]) }, t, 4);
  peeker.root.visible = up > 0.02;
  peeker.head.getWorldPosition(head.sl);
  // obreros martillando
  workers.forEach((w, i) => {
    if (t < c[4] - 0.3) { w.root.visible = false; return; }
    const wx = MX + 2.55 + 1.7 * i, wz = -0.85, hit = Math.abs(Math.sin((t - T.arman) * 7 + i * 1.6)), work = win(t, c[4] - 0.2, c[5], 0.2);
    P(w, { x: wx, z: wz, face: 0.2 * (i ? -1 : 1), look: V(wx, 1.0, 0), handR: V(wx + 0.32, 1.1 + 0.3 * hit, -0.28), wR: work, handL: V(wx - 0.18, 1.06, -0.28), wL: work, mood: 'effort', lean: 0.12 }, t, 6 + i);
    w.hand(1, tmp); hammers[i].visible = work > 0.1; hammers[i].position.copy(tmp); hammers[i].rotation.z = -0.6 * hit;
  });
  // la lata con el remo
  const cs = popIn(t, T.lata - 0.15, c[5] + 0.3);
  S(can, cs); can.visible = cs > 0.01; oar.rotation.y = (t - T.lata) * 3.2;
  sparks.forEach((m, i) => k.glyphAt(m, tmp.set(MX + 5.75, 0.9, 0.5), [-0.6, 0.6, 0.1][i], [0.5, 0.35, 0.85][i], t >= T.lata ? popIn(t, T.lata + 0.05, T.remo + 0.6) * (0.6 + 0.4 * Math.sin(t * 9 + i)) : 0, t * 2 + i));
}

// =====================================================================================
// FONDO (x = 80): el submarino bajo el agua
// =====================================================================================
surface(scene, sandTex(10, 8), 40, 30, FX, 0.0, -4, true);
for (const [x, z, r, col] of [[-3.2, -1.5, 0.5, 0x8a8f96], [3.6, -2.2, 0.7, 0x7a7f86], [-5.0, -3.5, 0.9, 0x8a8f96], [5.4, -1.0, 0.45, 0x9aa0a6], [0.8, -3.6, 0.6, 0x7a7f86]]) {
  const rk = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(col)), 0.02); rk.scale.y = 0.6; rk.position.set(FX + x, r * 0.3, z); scene.add(rk); }
const weeds = [];
{ const r = rng(14); for (let i = 0; i < 16; i++) { const x = FX - 6 + i * 0.8 + (r() - 0.5) * 0.4, z = -1.2 - r() * 3.5; const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  for (let j = 0; j < 3; j++) { const w = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.5 + r() * 0.6, 4, 8), flat([0x3f8f5a, 0x5aa36a, 0x2f7a4a][j])), 0.01); w.position.set((j - 1) * 0.1, 0.4 + j * 0.1, 0); g.add(w); }
  weeds.push(g); } }
// rayos de luz desde arriba
const rays = [-3, -0.5, 2.5].map((x, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 12), new THREE.MeshBasicMaterial({ color: 0xcff4ff, transparent: true, opacity: 0.12, depthWrite: false })); m.position.set(FX + x, 5, -5 - i); m.rotation.z = 0.25; scene.add(m); return m; });
const foFish = [makeFish(0xf2a33a, 1.3), makeFish(0xe86a5a, 1.1), makeFish(0xf2d24a, 1.0), makeFish(0x7cc4f0, 1.2)];
const subFO = makeSub();
const chains = [-1.2, 1.2].map(dx => {
  const g = new THREE.Group(); scene.add(g); g.userData.dx = dx;
  for (let i = 0; i < 60; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 6, 12), flat(0x3d434a)); l.position.y = i * 0.11; l.rotation.y = i % 2 ? PI / 2 : 0; l.scale.y = 1.4; g.add(l); }
  return g;
});
const foBub = bubbleSet(14, 7), foBub2 = bubbleSet(8, 9);
const mound = outlined(new THREE.Mesh(new THREE.SphereGeometry(1.0, 24, 14), flat(0xd2bc86)), 0.02); scene.add(mound);
const divers = [0, 1].map(i => {
  const t = makeToon({ shirt: 0x2f5f6f, skin: 0xf0c8a0, hair: 0x2b2118, detail: ['belt'], trim: 0x1e2a30 }); scene.add(t.root);
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 14), new THREE.MeshBasicMaterial({ color: 0xcff4ff, transparent: true, opacity: 0.22, depthWrite: false })); t.head.add(helm);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 6, 28), INK); rim.rotation.x = PI / 2; rim.position.y = -0.2; t.head.add(rim);
  const tank = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.4, 4, 10), flat(0xf2c230)), 0.01); tank.position.set(0, 0.85, -0.25); t.root.add(tank);
  return t;
});
const dvBub = bubbleSet(8, 21);
/** Dónde está el submarino en el FONDO en cada instante. */
const BOT = 0.47;
function subState(t) {
  let y = BOT, tilt = 0, prop = 0, chain = 0;
  if (t < c[2]) { const u = prog(t, c[1], T.hund1 + 0.25); y = lerp(3.9, BOT + 0.05, u); tilt = lerp(-0.35, -0.08, prog(t, T.hund1 + 0.1, T.hund1 + 0.6)); }
  else if (t < c[7]) {
    const fill = prog(t, T.llenan, T.subir), drain = prog(t, T.vacian - 0.2, c[7]);
    y = 2.7 - 1.2 * fill + 1.3 * drain; tilt = 0.04 * Math.sin(t * 1.3); prop = 1;
  } else if (t < c[8]) {
    const u = prog(t, c[7], T.hunde7 + 0.3); y = lerp(2.8, BOT + 0.05, u); tilt = lerp(0, -0.4, prog(t, c[7], T.hunde7 - 0.1)) * (1 - prog(t, T.hunde7 + 0.2, T.hunde7 + 0.6)) - 0.06;
    const lift = prog(t, T.asi7 + 0.2, c[8] + 0.1); y += 3.6 * lift; chain = t >= T.asi7 - 0.1 ? 1 : 0; prop = t < T.hunde7 ? 1 : 0;
  } else if (t < c[10]) {
    const u = prog(t, c[8], T.hundir8 + 0.35); y = lerp(4.0, BOT + 0.05, u); tilt = lerp(0.3, 0.06, prog(t, T.hundir8 + 0.1, T.hundir8 + 0.6));
    const lift = prog(t, c[9] + 0.1, c[10] + 0.2); y += 3.4 * lift; chain = t >= c[9] - 0.2 ? 1 : 0;
  } else { y = BOT - 0.08; tilt = -0.05; }
  return { y, tilt, prop, chain };
}
function poseFondo(t) {
  const on = zone(t) === 'FO';
  subFO.root.visible = on; chains.forEach(ch => { ch.visible = false; }); mound.visible = false;
  foFish.forEach(f => { f.visible = on && t < c[16]; }); foBub.forEach(b => { b.visible = false; }); foBub2.forEach(b => { b.visible = false; }); dvBub.forEach(b => { b.visible = false; });
  if (!on) { hide(...divers); return; }
  const st = subState(t);
  subFO.root.position.set(FX, st.y, 0); subFO.root.rotation.z = st.tilt;
  subFO.prop.rotation.x = st.prop ? t * 9 : 0;
  const tanksOn = t >= c[6] && t < c[7];
  subFO.tanks.forEach(tg => { tg.visible = tanksOn; if (tanksOn) subFO.setTank(tg, clamp01(0.08 + 0.85 * prog(t, T.llenan, T.subir) - 0.9 * prog(t, T.vacian - 0.2, c[7] - 0.1))); });
  if (st.chain) chains.forEach(ch => { ch.visible = true; subFO.root.updateMatrixWorld(); subFO.root.localToWorld(tmp.set(ch.userData.dx, 0.45, 0)); ch.position.copy(tmp); });
  weeds.forEach((w, i) => { w.rotation.z = 0.12 * Math.sin(t * 1.4 + i); });
  foFish.forEach((f, i) => { const u = ((t * (0.12 + 0.03 * i) + i * 0.29) % 1), dir = i % 2 ? -1 : 1; f.position.set(FX + dir * (-6 + 12 * u), 1.4 + i * 0.75 + 0.15 * Math.sin(t * 2 + i), -2.2 - (i % 2) * 1.2); f.rotation.y = dir > 0 ? 0 : PI; f.userData.tail.rotation.y = 0.5 * Math.sin(t * 12 + i); });
  rays.forEach((r, i) => { r.material.opacity = 0.1 + 0.05 * Math.sin(t * 0.8 + i * 2); });
  const onBottom = st.y < BOT + 0.2;
  bubbles(foBub, t, onBottom && t < c[16], FX + 1.25, st.y + 0.7, 0.1, 4, 0.6);
  if (st.chain || (t >= c[1] && t < T.hund1)) bubbles(foBub2, t, true, FX - 1.3, st.y + 0.6, 0.2, 3, 1.2);
  if (t < c[2]) sandPuff(t, T.hund1 + 0.2, FX + 2.3, 0.4, 1, 0.1);
  if (t >= c[7] && t < c[8]) sandPuff(t, T.hunde7 + 0.25, FX + 2.3, 0.4, 1, 0.1);
  if (t >= c[8] && t < c[10]) sandPuff2(t, T.hundir8 + 0.3, FX - 2.3, 0.4, -1, 0.1);
  // 1995: el montículo de arena y los buzos
  const disc = t >= c[16];
  if (disc) {
    const dig = prog(t, T.ciento, T.arena + 0.3);
    mound.visible = true; mound.position.set(FX, 0.1, 0); mound.scale.set(3.1 - 0.4 * dig, 0.95 - 0.55 * dig, 1.0 - 0.25 * dig);
    divers.forEach((d, i) => {
      const dx = i ? FX + 1.35 : FX - 1.35, dz = 1.15, fan = Math.sin(t * 8 + i * 2);
      P(d, { x: dx, y: 0.25 + 0.06 * Math.sin(t * 1.8 + i), z: dz, face: i ? -0.55 : 0.55, crouch: 0.3, lean: 0.25,
        handR: V(dx + (i ? -0.45 : 0.45) + 0.12 * fan, 0.6 + 0.08 * fan, dz - 0.15), wR: 1, handL: V(dx + (i ? -0.3 : 0.3), 0.95, dz + 0.1), wL: 0.6,
        look: t > T.despues ? toCam(V(dx, 1.3, dz), 3) : V(FX + (i ? 0.4 : -0.4), 0.3, 1.8), ...moodAt(t, [[0, 'effort'], [T.despues, 'surprised']]) }, t, 20 + i);
      d.head.getWorldPosition(head['d' + (i + 1)]);
    });
    bubbles(dvBub, t, true, head.d1.x, head.d1.y + 0.3, head.d1.z, 3.5, 0.4);
    sandPuff(t, T.ciento + 0.1, FX - 1.1, 0.9, 1, 0.15); sandPuff2(t, T.despues, FX + 1.0, 0.9, -1, 0.15);
  } else hide(...divers);
}

// =====================================================================================
// NOCHE (x = 120): el ataque
// =====================================================================================
const seaNO = surface(scene, waveTex('#2f55a0', '#5a80c0', 30, 30), 120, 120, NX, 0.0, -40, true);
const moon = new THREE.Group(); scene.add(moon); moon.position.set(NX + 7, 7.5, -30);
{ const m = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), basic(0xfff3c4)); moon.add(m); const h = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.18, depthWrite: false })); h.position.z = -0.01; moon.add(h); }
const stars = [];
{ const r = rng(31); for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.06 + r() * 0.05, 6), basic(0xffffff)); s.position.set(NX - 22 + r() * 44, 4 + r() * 12, -32); scene.add(s); s.userData.k = r() * 6; stars.push(s); } }
const darkShips = [[-9, -16, 0.5], [9, -18, 0.45]].map(([x, z, s]) => { const sh = makeShip(s, { smoke: false }); sh.root.position.set(NX + x, -0.1, z); return sh; });
const ship = makeShip(1.0); ship.root.position.set(NX + 1.5, -0.05, -1.4);
const SS = 0.8;
const subNO = makeSub(); subNO.spar.visible = true; subNO.root.scale.setScalar(SS);
const sailors = [0, 1, 2].map(i => { const t = makeToon({ shirt: BLUE, hair: [0x2b2118, 0x6b4a2a, 0xc98a3a][i], hat: { type: 'boater', color: 0xf4f4f0, band: BLUE_H }, detail: ['collar', 'belt'], trim: 0xf4f4f0 }); scene.add(t.root); return t; });
const rifles = sailors.map(() => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 8), flat(0x4a3a2a)), 0.006); scene.add(m); return m; });
const rSmoke = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe6e2d8, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const spray = Array.from({ length: 16 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), flat(i % 2 ? 0xdff4ff : 0xa9d8f0)), 0.01); m.visible = false; scene.add(m); return m; });
const foam = new THREE.Mesh(new THREE.RingGeometry(0.6, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.7, depthWrite: false })); foam.rotation.x = -PI / 2; foam.visible = false; scene.add(foam);
const ripple = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.7, depthWrite: false })); ripple.rotation.x = -PI / 2; ripple.visible = false; scene.add(ripple);
const noBub = bubbleSet(10, 41);
const blueLight = new THREE.Group(); scene.add(blueLight);
{ const core = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), basic(0x8fd0ff)), 0.01); blueLight.add(core);
  const hal = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ color: 0x4aa0ff, transparent: true, opacity: 0.35, depthWrite: false })); hal.position.z = -0.02; blueLight.add(hal);
  const refl = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshBasicMaterial({ color: 0x4aa0ff, transparent: true, opacity: 0.3, depthWrite: false })); refl.rotation.x = -PI / 2; refl.position.y = -0.3; refl.scale.set(1.2, 0.5, 1); blueLight.add(refl); }
const BLUE_AT = V(NX - 2.6, 0.33, 4.2);
blueLight.position.copy(BLUE_AT);
const HIT = { x: NX - 1.4, z: 3.2 };                     // dónde está el submarino cuando clava la vara
const RET = 4.8;
const shipK = t => prog(t, T.explota + 0.4, c[13] - 0.2);
function poseShip(t) {
  const kk = shipK(t);
  ship.root.position.y = -0.05 - 2.35 * kk + 0.04 * Math.sin(t * 1.3) * (1 - kk); ship.root.rotation.z = 0.15 * kk + 0.015 * Math.sin(t * 1.1);
  ship.root.updateMatrixWorld(true);
}
// dónde quedan los vigías (con el barco ya hundido)
const crowW = [];
{ const save = [ship.root.position.y, ship.root.rotation.z]; ship.root.position.y = -2.4; ship.root.rotation.z = 0.15; ship.root.updateMatrixWorld(true);
  ship.masts.forEach(m => crowW.push(m.userData.crow.getWorldPosition(V(0, 0, 0))));
  ship.root.position.y = save[0]; ship.root.rotation.z = save[1]; ship.root.updateMatrixWorld(true); }
const LOOK = crowW[1];
function subNight(t) {
  // devuelve x, z, yaw (0 = proa hacia +x; PI/2 = proa hacia -z), y, sparAng
  let x, z, yaw, y = 0.02, sp = 0.18;
  if (t < T.clava - 0.35) { const u = lin(t, c[10], T.clava - 0.35); x = lerp(NX - 5.6, HIT.x, u); z = HIT.z; yaw = 0; }
  else if (t < T.retro - 0.1) { const u = prog(t, T.clava - 0.35, T.clava + 0.05); x = HIT.x; z = HIT.z; yaw = PI / 2 * u; sp = lerp(0.18, -0.22, u); }
  else if (t < c[12]) { const u = prog(t, T.retro - 0.1, T.bomba11); x = HIT.x; z = lerp(HIT.z, RET, u); yaw = PI / 2; sp = -0.22; }
  else if (t < c[14]) { const u = prog(t, c[12] + 0.2, c[13]); yaw = lerp(PI / 2, PI, u); x = lerp(HIT.x, NX - 3.3, u); z = RET; sp = lerp(-0.22, 0.18, u); }
  else { x = NX - 3.3; z = RET; yaw = PI; y = 0.02 - 1.4 * prog(t, c[14] + 0.3, T.desap + 0.6); }
  return { x, z, yaw, y, sp };
}
function poseNight(t) {
  const on = zone(t) === 'NO';
  ship.root.visible = subNO.root.visible = seaNO.visible = on; darkShips.forEach(d => { d.root.visible = on; });
  moon.visible = on; stars.forEach(s => { s.visible = on; });
  spray.forEach(m => { m.visible = false; }); foam.visible = ripple.visible = false; rSmoke.forEach(m => { m.visible = false; }); noBub.forEach(b => { b.visible = false; });
  blueLight.visible = false; rifles.forEach(r => { r.visible = false; });
  if (!on) { hide(...sailors); return; }
  stars.forEach(s => { s.scale.setScalar(0.7 + 0.3 * Math.sin(t * 3 + s.userData.k)); });
  poseShip(t);
  ship.puffs.forEach((p, j) => { const u = (t * 0.5 + j / 4) % 1; p.visible = shipK(t) < 0.3; p.position.set(-1.0 - 1.0 * u, 2.7 + 1.4 * u, 0); p.scale.setScalar(0.6 + 1.4 * u); p.material.opacity = 0.6 * (1 - u); });
  const s = subNight(t);
  subNO.root.position.set(s.x, s.y + 0.03 * Math.sin(t * 2), s.z); subNO.root.rotation.set(0, s.yaw, 0.02 * Math.sin(t * 1.7));
  subNO.spar.rotation.z = s.sp; subNO.prop.rotation.x = t * 8;
  subNO.root.visible = s.y > -1.35;
  // el capitán asoma por la escotilla mientras se alejan; se mete antes de sumergirse
  const capUp = Math.max(t >= c[12] + 0.6 ? win(t, c[12] + 0.6, c[14] + 0.35, 0.25) : 0, t >= c[10] ? win(t, c[10] + 0.1, T.clava - 0.3, 0.25) : 0);
  if (capUp > 0.02) { subNO.root.updateMatrixWorld(true); subNO.towers[0].localToWorld(tmp.set(0, 0.74, 0));
    P(captain, { x: tmp.x, y: tmp.y + 0.2 - 1.36 - 0.45 * (1 - capUp), z: tmp.z, face: t < c[12] ? 0.45 : -0.9, look: t < c[12] ? toCam(V(tmp.x + 0.6, tmp.y + 0.2, tmp.z), 3) : t < T.primer ? V(tmp.x - 2, 0.9, tmp.z + 2) : toCam(V(tmp.x, tmp.y + 0.2, tmp.z), 3), ...moodAt(t, [[0, 'sly'], [c[12], 'worried'], [T.es13, 'surprised'], [c[14], 'worried']]) }, t, 9);
    captain.head.getWorldPosition(head.cap); }
  // marineros: en cubierta disparan; después trepan
  const kk = shipK(t);
  sailors.forEach((sl, i) => {
    let p;
    ship.root.localToWorld(tmp.set(-2.7 + i * 0.75, 1.0, 0.45));
    if (kk < 0.08) {
      const aim = win(t, T.clava - 0.4 + i * 0.1, T.explota + 0.2, 0.2), x = tmp.x, z = tmp.z;
      const target = tmp2.set(subNO.root.position.x, 0.2, subNO.root.position.z), dir = tmp3.copy(target).sub(V(x, tmp.y + 1.05, z)).normalize();
      const hR = V(x + 0.12, tmp.y + 1.05, z + 0.25), hL = hR.clone().addScaledVector(dir, 0.33 * aim);
      p = { x, y: tmp.y - 0.05, z, face: 0.3, look: aim > 0.4 ? target.clone() : V(x - 1, tmp.y + 1.2, z + 3), handR: hR, handL: hL, wL: aim, wR: aim, ...moodAt(t, [[0, 'surprised'], [T.clava, 'angry'], [T.explota, 'surprised']]) };
      const r = rifles[i]; r.visible = aim > 0.1;
      if (r.visible) { const a = hR.clone().addScaledVector(dir, -0.15), b = hR.clone().addScaledVector(dir, 0.8 * aim); rodBetween(r, a, b);
        for (const f of [T.clava - 0.1 + i * 0.25, T.retro + i * 0.2]) { const u = t - f; if (u < 0 || u > 0.8) continue; for (let q = 0; q < 2; q++) { const m = rSmoke[i * 2 + q]; m.visible = true; m.position.copy(b).addScaledVector(dir, 0.1 + 0.3 * u * (q + 1)); m.scale.setScalar(0.6 + 2.2 * u); m.material.opacity = 0.75 * (1 - u / 0.8); } } }
    } else {
      const mi = i === 0 ? 1 : i === 1 ? 0 : 2, cw = crowW[mi], m = ship.masts[mi];
      const t0 = T.explota + 0.3 + 0.2 * i, t1 = t0 + 0.7, t2 = c[13] - 0.3;
      const base = ship.root.localToWorld(tmp2.set(m.position.x, 1.0, -0.1)).clone();
      const lookOut = i === 0 && t >= c[15];
      if (t < t1) {                                   // corre por la cubierta hasta el palo
        const u = prog(t, t0, t1), x = lerp(tmp.x, base.x, u), z = lerp(tmp.z, base.z + 0.55, u);
        p = { x, y: lerp(tmp.y, base.y, u) - 0.05, z, face: base.x > tmp.x ? PI / 2 : -PI / 2, walk: t > t0 ? 1 : 0, phase: t * 2.6, stride: 0.7, lean: 0.25, look: V(base.x, base.y + 2, z + 2), mood: 'worried' };
      } else if (t < t2) {                            // trepa: manos que se alternan y piernas que empujan
        const u = lin(t, t1, t2), y = lerp(base.y, cw.y, u), x = lerp(base.x, cw.x, u), z = lerp(base.z, cw.z, u) + 0.55, sw = Math.sin(t * 9 + i);
        p = { x, y: y - 0.05, z, face: 0.15, walk: 1, phase: t * 1.6 + i * 0.3, stride: 0.35, lean: -0.05,
          handR: V(x + 0.07, y + 1.55 + 0.14 * sw, z - 0.3), wR: 1, handL: V(x - 0.07, y + 1.55 - 0.14 * sw, z - 0.3), wL: 1,
          look: toCam(V(x, y + 1.3, z), 3), mood: 'effort' };
      } else {
        const x = cw.x, y = cw.y, z = cw.z + 0.55;
        p = { x, y, z, face: lookOut ? -0.55 : 0.2, look: lookOut ? (t < T.nunca ? BLUE_AT.clone() : toCam(V(x, y + 1.3, z), 3)) : V(x - 1.5, y + 1.0, z + 3),
          handR: V(cw.x + 0.06, y + 1.45, cw.z + 0.12), wR: 1, handL: lookOut && t >= T.luz - 0.2 && t < T.nunca ? V(x - 0.05, y + 1.62, z + 0.25) : V(cw.x - 0.06, y + 1.15, cw.z + 0.12), wL: 1,
          ...moodAt(t, [[0, 'worried'], [T.vigia, 'neutral'], [T.luz - 0.1, 'surprised'], [T.nunca, 'worried']]) };
      }
    }
    P(sl, p, t, 30 + i);
  });
  sailors[0].head.getWorldPosition(head.lk);
  // la columna de agua (sin fogonazo)
  spray.forEach((m, i) => { const u = t - T.explota - (i % 4) * 0.05; if (u < 0 || u > 1.6) return; const a = i / 16 * 2 * PI, vy = 4.2 + (i % 3) * 0.9, y = vy * u - 4.5 * u * u;
    m.visible = y > -0.1; m.position.set(HIT.x + Math.cos(a) * 0.55 * u * 2, y, -0.45 + Math.sin(a) * 0.35 * u * 2); m.scale.setScalar(0.8 + 0.6 * (i % 3) - 0.3 * u); });
  { const u = t - T.explota; foam.visible = u > 0 && u < 3; if (foam.visible) { foam.position.set(HIT.x, 0.03, -0.45); foam.scale.setScalar(0.8 + 2.5 * Math.min(u, 1.5)); foam.material.opacity = 0.7 * (1 - u / 3); } }
  // se sumerge
  if (t >= c[14]) { const u = t - (c[14] + 0.4); ripple.visible = u > 0; if (u > 0) { const w = (u % 1.4) / 1.4; ripple.position.set(NX - 3.3, 0.03, RET); ripple.scale.setScalar(0.4 + 2.2 * w); ripple.material.opacity = 0.75 * (1 - w); }
    bubbles(noBub, t, t > c[14] + 0.3 && t < c[15], NX - 3.3, -0.3, RET, 0.5, 2.5); }
  // la luz azul
  const bl = t >= T.luz - 0.15 ? win(t, T.luz - 0.15, T.nunca + 0.8, 0.3) : 0;
  blueLight.visible = bl > 0.02; blueLight.scale.setScalar(Math.max(bl, 0.001) * (1 + 0.08 * Math.sin(t * 7)));
}

// =====================================================================================
// LABORATORIO (x = 160)
// =====================================================================================
surface(scene, tex.tiles({ base: '#dfe6ea', line: '#b8c3c9', n: 5, seed: 2 }, 10, 4), 24, 9, LX, 4.5, -1.6);
surface(scene, tex.tiles({ base: '#9aa6ae', line: '#7d8890', n: 4, seed: 6 }, 10, 6), 24, 14, LX, 0.001, 2, true);
k.plane(scene, INK, 24, 0.05, LX, 0.03, -1.59);
const board = picture(scene, 1.5, 1.0, LX - 0.75, 2.45, -1.58, (g, W, H) => {
  g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8a6a44'; g.lineWidth = 22; g.strokeRect(11, 11, W - 22, H - 22);
  g.strokeStyle = '#f3ecd6'; g.lineWidth = 7; g.beginPath(); g.ellipse(W * 0.38, H * 0.58, W * 0.24, H * 0.1, 0, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(W * 0.62, H * 0.58); g.lineTo(W * 0.74, H * 0.58); g.stroke();
  g.fillStyle = '#f2c230'; g.beginPath(); g.arc(W * 0.78, H * 0.58, 14, 0, 7); g.fill();
  g.strokeStyle = '#f2c230'; g.lineWidth = 6; for (let i = 1; i < 5; i++) { g.beginPath(); g.arc(W * 0.78, H * 0.58, 30 * i + 10, PI * 0.6, PI * 1.4); g.stroke(); }
}, 512);
block(scene, 0x8a6a44, LX + 0.2, LX + 1.5, 0, 0.75, -0.7, -1.35, 0.014);
const subLab = makeSub(); subLab.root.scale.setScalar(0.22); subLab.root.position.set(LX + 0.85, 0.92, -1.0);
const expA = makeToon({ shirt: 0xf4f4f0, skin: 0xe8b890, hair: 0x2b2118, detail: ['collar', 'buttons'], trim: 0xdfe3ea }); scene.add(expA.root);
const expB = makeToon({ shirt: 0x8a6a4a, hair: 0xd8d8d8, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xfaf6ee }); scene.add(expB.root);
for (const tn of [expA, expB]) for (const s2 of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.009, 6, 20), INK); r.position.set(s2 * 0.118, 0.01, 0.295); tn.head.add(r); }
function poseLab(t) {
  const on = zone(t) === 'LA';
  subLab.root.visible = on;
  if (!on) { hide(expA, expB); return; }
  const ax = LX - 0.5, bx = LX + 0.48, z = 0.5;
  P(expA, { x: ax, z, face: 0.4, look: toCam(V(ax, 1.4, z), 3), handR: V(ax - 0.1, 1.75 + 0.05 * Math.sin(t * 6), z - 0.2), wR: back(lin(t, LAB0, LAB0 + 0.3)), handL: talk(t, ax, z, -1, 1), wL: 0.8, mood: 'neutral' }, t, 40);
  P(expB, { x: bx, z, face: -0.4 + 0.25 * Math.sin(t * 9) * win(t, LAB0 + 0.2, c[19], 0.2), look: V(ax, 1.45, z), handL: V(bx - 0.2, 1.3, z + 0.3), wL: 0.9, tilt: 0.15, ...moodAt(t, [[0, 'neutral'], [LAB0 + 0.2, 'sly']]) }, t, 41);
  expA.head.getWorldPosition(head.ea); expB.head.getWorldPosition(head.eb);
}

// ---------- cielo y luz según el lugar ----------
const SKY = { day: scene.background, sea: gradientTex([[0, '#5ab8d6'], [0.55, '#2f8fb6'], [1, '#1f6f96']]), night: gradientTex([[0, '#24306a'], [0.6, '#3f569c'], [1, '#6a7cb4']]), dim: gradientTex([[0, '#3f8faa'], [0.6, '#256c8a'], [1, '#1a5574']]) };
const amb = scene.children.find(o => o.isAmbientLight);
function setLook(t) {
  const z = zone(t), found = t >= c[17] && t < c[19];
  if (z === 'NO') { scene.background = SKY.night; amb.color.set(0xbcc8ff); amb.intensity = 1.9; k.light.sun.color.set(0xc8d4ff); k.light.sun.intensity = 1.3; }
  else if (z === 'MU' || z === 'LA') { scene.background = SKY.day; amb.color.set(0xe9e0ff); amb.intensity = 1.72; k.light.sun.color.set(0xfff0d6); k.light.sun.intensity = 2.05; }
  else if (z === 'IN' && found) { scene.background = SKY.dim; amb.color.set(0xc4dcf0); amb.intensity = 1.35; k.light.sun.color.set(0xd8ecff); k.light.sun.intensity = 1.25; }
  else { scene.background = SKY.sea; amb.color.set(0xd6f0ff); amb.intensity = 1.65; k.light.sun.color.set(0xeaf8ff); k.light.sun.intensity = 1.8; }
}

// ---------- cámara ----------
const SUBX = FX;
const kegX = t => lerp(NX - 5.6, HIT.x, lin(t, c[10], T.clava - 0.35)) + SS * (2.55 + 1.85 * Math.cos(0.18));
const subX = t => lerp(NX - 5.6, HIT.x, lin(t, c[10], T.clava - 0.35));
const capX = t => subX(t) + SS * 1.3;
const CAPY = 0.02 + SS * 0.74 + 0.2;
k.shots([
  // ADENTRO: cuadro 0
  { t: 0, pos: [IX + 1.25, 1.1, 4.1], look: [IX + 1.25, 1.12, 0] },
  { t: T.tubo0 - 0.25, pos: [IX - 0.4, 1.3, 8.25], look: [IX - 0.4, 1.1, 0] },
  { t: at('movido', 0) - 0.1, pos: [IX - 4.4, 1.3, 2.6], look: [IX - 0.8, 0.95, -0.34] },
  // FONDO: ya se había hundido
  { t: c[1], pos: [SUBX + 0.2, 2.3, 8.2], look: [SUBX + 0.2, 1.7, 0], cut: true },
  { t: at('habia', c[1]) - 0.1, pos: [SUBX + 0.9, 0.35, 4.6], look: [SUBX + 0.4, 1.4, 0] },
  { t: T.dos + 0.05, pos: [SUBX + 0.1, 1.1, 5.0], look: [SUBX + 0.1, 0.75, 0] },
  // MUELLE
  { t: c[2], pos: [MX - 0.4, 1.5, 7.4], look: [MX - 0.4, 1.15, 0], cut: true },
  { t: T.rie - 0.05, pos: [MX - 1.0, 1.5, 4.7], look: [MX - 1.0, 1.25, 0.95] },
  { t: T.van + 0.1, pos: [MX - 1.0, 1.58, 3.5], look: [MX - 1.0, 1.45, 0.95] },
  { t: T.tubo2 - 0.12, pos: [MX + 1.0, 1.4, 4.4], look: [MX + 1.0, 1.15, 0] },
  { t: c[3], pos: [MX + 0.9, 3.2, 8], look: [MX + 0.9, 0.4, -14] },
  { t: T.bloq - 0.1, pos: [MX + 0.6, 1.3, -4.5], look: [MX + 0.6, 0.6, -14.5] },
  { t: T.bloq + 0.55, pos: [MX + 0.6, 0.0, -7.5], look: [MX + 0.6, 1.9, -14.5] },
  { t: c[4], pos: [MX + 3.4, 1.5, 6.0], look: [MX + 3.4, 1.05, 0] },
  { t: at('submarino', c[4]) - 0.05, pos: [MX + 2.55, 1.5, 3.3], look: [MX + 2.55, 1.35, -0.85] },
  { t: T.lata - 0.2, pos: [MX + 5.6, 1.35, 4.8], look: [MX + 5.6, 0.85, 0.3] },
  { t: T.remo - 0.15, pos: [MX + 5.75, 1.2, 3.4], look: [MX + 5.75, 1.0, 0.45] },
  // ADENTRO: siete, uno, la vela
  { t: c[5], pos: [IX - 1.2, 1.3, 8.25], look: [IX - 1.2, 1.1, 0], cut: true },
  { t: T.uno - 0.15, pos: [IX + 2.6, 1.35, 3.9], look: [IX + 2.6, 1.3, 0] },
  { t: T.alum - 0.15, pos: [IX + 1.25, 1.5, 3.9], look: [IX + 1.25, 1.55, -0.4] },
  { t: T.vela - 0.25, pos: [IX + 1.2, 2.0, 0.75], look: [IX + 1.2, 2.0, -0.62] },
  // FONDO: tanques, hundimientos, cadenas
  { t: c[6], pos: [SUBX - 0.3, 2.4, 9.4], look: [SUBX - 0.3, 2.1, 0], cut: true },
  { t: T.llenan - 0.1, pos: [SUBX + 1.2, 2.5, 2.9], look: [SUBX + 1.2, 2.3, 0] },
  { t: T.subir - 0.15, pos: [SUBX - 1.2, 1.9, 3.6], look: [SUBX - 1.2, 1.75, 0] },
  { t: T.vacian - 0.1, pos: [SUBX, 2.6, 7.8], look: [SUBX, 2.2, 0] },
  { t: c[7], pos: [SUBX + 0.3, 2.3, 8.2], look: [SUBX + 0.3, 1.6, 0] },
  { t: T.hunde7 - 0.05, pos: [SUBX + 1.9, 0.35, 4.2], look: [SUBX + 1.3, 1.0, 0] },
  { t: T.mueren7 - 0.12, pos: [SUBX - 0.2, 1.1, 5.0], look: [SUBX - 0.2, 0.8, 0] },
  { t: T.asi7 - 0.1, pos: [SUBX, 3.2, 8.6], look: [SUBX, 3.0, 0] },
  { t: c[8], pos: [SUBX - 0.4, 2.4, 8.0], look: [SUBX - 0.4, 1.6, 0] },
  { t: T.hundir8 - 0.05, pos: [SUBX - 1.9, 0.35, 4.2], look: [SUBX - 1.3, 1.0, 0] },
  { t: T.mueren8 - 0.12, pos: [SUBX - 1.5, 1.0, 4.6], look: [SUBX - 1.5, 0.75, 0] },
  { t: T.hombre - 0.35, pos: [SUBX + 0.1, 0.62, 3.5], look: [SUBX + 0.1, 0.42, 0] },
  { t: T.nombre - 0.5, pos: [SUBX + 0.1, 0.55, 3.0], look: [SUBX + 0.1, 0.38, 0] },
  { t: c[9] - 0.05, pos: [SUBX, 3.3, 8.6], look: [SUBX, 3.1, 0] },
  { t: T.sacar9 - 0.1, pos: [SUBX + 0.6, 0.5, 5.2], look: [SUBX, 3.0, 0] },
  // NOCHE
  { t: c[10], pos: [NX - 3.7, 0.9, 9.8], look: [NX - 3.7, 0.55, 3.2], cut: true },
  { t: T.bomba10 - 0.12, pos: [capX(T.bomba10 - 0.12), CAPY + 0.35, 3.2 + 4.2], look: [capX(T.bomba10 - 0.12), CAPY, 3.2] },
  { t: T.bomba10 + 0.88, pos: [capX(T.bomba10 + 0.88), CAPY + 0.35, 3.2 + 4.2], look: [capX(T.bomba10 + 0.88), CAPY, 3.2], glide: true },
  { t: T.bomba10 + 0.9, pos: [subX(T.bomba10 + 0.9) + 2.05, 1.7, 10.9], look: [subX(T.bomba10 + 0.9) + 2.05, 0.45, 3.2] },
  { t: c[11] - 0.03, pos: [subX(c[11] - 0.03) + 2.05, 1.7, 10.9], look: [subX(c[11] - 0.03) + 2.05, 0.45, 3.2], glide: true },
  { t: c[11], pos: [NX - 0.8, 2.6, 11.5], look: [NX - 0.8, 1.2, 0] },
  { t: at('barco', c[11]) - 0.1, pos: [NX - 0.45, 2.0, 4.6], look: [NX - 0.45, 1.85, -0.95] },
  { t: T.retro - 0.2, pos: [NX + 1.4, 1.1, 6.2], look: [NX - 1.4, 0.4, 2.6] },
  { t: T.retro + 0.55, pos: [NX - 1.4, 0.15, 4.2], look: [NX - 1.4, 1.5, -1.4] },
  { t: T.explota - 0.3, pos: [NX - 1.2, 2.3, 10.5], look: [NX - 1.2, 1.7, 0] },
  { t: c[12], pos: [NX + 0.8, 3.0, 13], look: [NX + 0.8, 2.0, 0] },
  { t: T.hunde12 - 0.05, pos: [NX - 0.4, 2.0, 6.4], look: [NX - 0.4, 1.4, -1.1] },
  { t: T.mueren12 - 0.15, pos: [NX + 1.4, 3.0, 8.2], look: [NX + 1.4, 2.6, 0] },
  { t: at('marineros', c[12]) - 0.05, pos: [NX + 2.0, 0.5, 4.2], look: [NX + 2.0, 2.8, -1.1] },
  { t: c[13], pos: [NX - 6.0, 3.0, 8.6], look: [NX - 3.8, 0.4, 4.8] },
  { t: T.primer - 0.1, pos: [NX - 5.3, 2.5, 7.4], look: [NX - 4.34, 0.75, 4.8] },
  { t: at('hunde', c[13]) - 0.1, pos: [NX - 6.6, 2.2, 9.6], look: [NX - 3.6, 0.4, 4.8] },
  { t: at('guerra', c[13]) - 0.1, pos: [NX - 5.0, 1.9, 6.5], look: [NX - 4.34, 0.85, 4.8] },
  { t: c[14], pos: [NX - 5.6, 1.2, 8.6], look: [NX - 3.4, 0.2, 4.8] },
  { t: at('noche', c[14]) - 0.1, pos: [NX - 4.4, 0.25, 6.6], look: [NX - 4.0, 0.3, 4.8] },
  { t: T.desap - 0.1, pos: [NX - 1.5, 3.9, 14.5], look: [NX - 1.5, 2.9, 2] },
  { t: at('ocho', c[14]) - 0.1, pos: [NX - 3.3, 1.2, 7.2], look: [NX - 3.3, 0.1, 4.8] },
  { t: c[15], pos: [LOOK.x, LOOK.y + 1.3, LOOK.z + 3.9], look: [LOOK.x, LOOK.y + 1.2, LOOK.z + 0.5] },
  { t: T.luz - 0.15, pos: [NX - 2.0, 2.4, 10.4], look: [NX - 2.3, 1.6, 3.5] },
  { t: T.luz + 0.45, pos: [NX - 2.6, 0.7, 6.4], look: [NX - 2.6, 0.38, 4.2] },
  { t: T.nunca - 0.1, pos: [LOOK.x + 0.15, LOOK.y + 1.3, LOOK.z + 3.6], look: [LOOK.x + 0.15, LOOK.y + 1.25, LOOK.z + 0.5] },
  { t: at('quien', c[15]) - 0.1, pos: [LOOK.x + 0.15, LOOK.y + 1.4, LOOK.z + 2.7], look: [LOOK.x + 0.15, LOOK.y + 1.35, LOOK.z + 0.5] },
  // FONDO: 1995
  { t: c[16], pos: [SUBX, 1.9, 9.6], look: [SUBX, 1.3, 0], cut: true },
  { t: T.ciento - 0.1, pos: [SUBX + 1.0, 1.45, 5.6], look: [SUBX + 1.0, 1.25, 0.5] },
  { t: T.despues - 0.12, pos: [SUBX - 1.0, 1.45, 5.6], look: [SUBX - 1.0, 1.25, 0.5] },
  { t: at('bajo', c[16]) - 0.1, pos: [SUBX + 0.1, 0.55, 3.8], look: [SUBX + 0.1, 0.4, 0] },
  // ADENTRO, 1995 y la causa
  { t: c[17], pos: [IX - 1.2, 1.35, 8.25], look: [IX - 1.2, 1.05, 0], cut: true },
  { t: at('adentro', c[17]) + 0.2, pos: [IX - 0.4, 0.55, 4.6], look: [IX - 0.4, 1.3, 0] },
  { t: T.ocho17 - 0.12, pos: [IX + 0.4, 1.1, 4.0], look: [IX + 0.4, 1.0, 0] },
  { t: at('sentados', c[17]) - 0.1, pos: [IX + 0.8, 1.2, 2.5], look: [IX + 0.8, 1.15, -0.34] },
  { t: at('puestos', c[17]) - 0.15, pos: [IX - 0.8, 0.6, 2.3], look: [IX - 0.8, 0.75, 0] },
  { t: c[18], pos: [IX + 2.65, 1.75, 3.35], look: [IX + 2.65, 1.75, 0] },
  { t: at('salir', c[18]) - 0.15, pos: [IX + 2.65, 1.0, 2.9], look: [IX + 2.65, 1.75, -0.2] },
  { t: T.una18 - 0.12, pos: [IX + 0.8, 1.2, 6.2], look: [IX + 0.8, 1.0, 0] },
  { t: at('fuerte', c[18]) - 0.1, pos: [IX + 1.2, 2.0, 0.75], look: [IX + 1.2, 2.0, -0.62] },
  { t: T.onda - 0.1, pos: [IX + 1.2, 1.15, 4.1], look: [IX + 1.2, 1.0, 0] },
  { t: at('propia', c[18]) - 0.1, pos: [IX + 1.6, 1.2, 2.5], look: [IX + 1.6, 1.15, -0.34] },
  { t: T.mato - 0.05, pos: [IX + 1.2, 1.45, 3.9], look: [IX + 1.2, 1.45, -0.5] },
  // LABORATORIO
  { t: LAB0, pos: [LX, 1.5, 5.6], look: [LX, 1.45, 0], cut: true },
  { t: at('dudan', c[18]) - 0.05, pos: [LX + 0.45, 1.55, 3.2], look: [LX + 0.45, 1.45, 0.5] },
  // ADENTRO: vuelve al cuadro 0
  { t: c[19], pos: [IX + 1.25, 1.1, 4.1], look: [IX + 1.25, 1.12, 0], cut: true },
  { t: at('hombres', c[19]) + 0.1, pos: [IX + 1.2, 2.0, 0.75], look: [IX + 1.2, 2.0, -0.62] },
  { t: T.todavia + 0.2, pos: [IX + 0.8, 1.25, 6.2], look: [IX + 0.8, 1.1, 0] },
  { t: at('junto', c[19]) - 0.05, pos: [IX + 0.4, 0.5, 3.8], look: [IX + 0.4, 1.3, 0] },
], { push: 0.08, sway: 0.016 });

// ---------- carteles (4 grandes: cuadro 0, Charleston, el primero, 1995) ----------
const multi = (o, size = 76) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: '8 HOMBRES\n1 MANIVELA', big: true, off: [540, 300], from: -0.5, to: c[1] - 0.05 }), 92);
tag({ text: 'Oficial', at: () => tmp3.copy(head.ofi).add(V(0, 0.35, 0)), off: [170, -260], from: c[2] + 0.25, to: T.van - 0.15 });
tag({ text: 'Bloqueo', at: () => V(MX + 0.6, 1.2, -14), off: [0, -330], from: T.bloq, to: c[4] - 0.05 });
tag({ text: 'Tanque de agua', at: () => { subFO.tanks[1].getWorldPosition(tmp3); return tmp3; }, off: [170, -330], from: T.llenan, to: T.subir - 0.15 });
tag({ text: 'Bomba', at: () => { subNO.spar.children[1].getWorldPosition(tmp3); return tmp3; }, off: [-160, 260], from: T.bomba10 + 1.0, to: c[11] - 0.05 });
tag({ text: 'Vigía', at: () => tmp3.copy(head.lk).add(V(0, 0.35, 0)), off: [-200, -200], from: c[15] + 0.2, to: T.luz - 0.2 });
multi(tag({ text: 'CHARLESTON · 1864', big: true, off: [540, 330], from: c[10] + 0.05, to: T.bomba10 + 0.85 }), 70);
multi(tag({ text: 'EL PRIMERO\nDE LA HISTORIA', big: true, off: [540, 330], from: T.es13 - 0.05, to: c[14] - 0.05 }), 82);
multi(tag({ text: 'ENCONTRADO\nEN 1995', big: true, off: [540, 330], from: c[16] + 0.05, to: c[17] - 0.05 }), 86);

// ---------- sonidos ----------
sfx(0.0, 'roll', 0.4); sfx(0.0, 'thud', 0.35);
sfx(T.hund1 + 0.2, 'thud', 0.7);
sfx(T.rie, 'pop', 0.4);
sfx(T.bloq, 'boom', 0.25);
for (let i = 0; i < 4; i++) sfx(T.arman + 0.2 + i * 0.45, 'tap', 0.5);
sfx(T.lata, 'clang', 0.5);
sfx(c[5], 'roll', 0.5);
sfx(T.llenan, 'splash', 0.5); sfx(T.vacian, 'hiss', 0.5);
sfx(T.hunde7 + 0.25, 'thud', 0.7); sfx(T.asi7, 'clang', 0.5);
sfx(T.hundir8 + 0.3, 'thud', 0.7); sfx(c[9], 'clang', 0.5);
sfx(T.clava - 0.1, 'tap', 0.6); sfx(T.retro, 'tap', 0.6);
sfx(T.explota, 'boom', 0.7); sfx(T.explota + 0.1, 'splash', 0.8);
sfx(T.es13, 'riser_to', 1); sfx(T.es13, 'boom', 0.45);
sfx(c[14] + 0.4, 'splash', 0.5);
sfx(T.luz - 0.15, 'pop', 0.5);
sfx(T.ciento, 'puff', 0.4);
sfx(T.y17, 'riser_to', 1); sfx(T.y17, 'boom', 0.4);
sfx(T.onda, 'whoosh', 0.7); sfx(T.mato, 'puff', 0.6);
sfx(c[19], 'roll', 0.35);

// ---------- cuadro ----------
k.follow(t => zone(t) === 'MU' ? head.ofi : zone(t) === 'NO' ? subNO.root.position : zone(t) === 'LA' ? head.ea : zone(t) === 'FO' ? subFO.root.position : head.c5);
k.run(t => {
  setLook(t);
  poseInside(t); poseDock(t); poseFondo(t); poseNight(t); poseLab(t);
  // signos
  k.glyphAt(qMark, head.lk, 0.42, 0.22, zone(t) === 'NO' && t >= T.nunca ? popIn(t, T.nunca, c[16]) : 0, 0.12 * Math.sin(t * 5));
  k.glyphAt(bang, head.sl, 0.42, 0.2, zone(t) === 'MU' ? popIn(t, T.tubo2 - 0.1, c[3]) : 0, 0.1 * Math.sin(t * 7));
  k.glyphAt(bang2, head.d2, -0.42, 0.22, zone(t) === 'FO' && t >= c[16] ? popIn(t, T.despues + 0.1, c[17]) : 0, 0.1 * Math.sin(t * 7));
  k.glyphAt(qMark2, head.eb, -0.4, 0.3, zone(t) === 'LA' ? popIn(t, LAB0 + 0.25, c[19]) : 0, 0.12 * Math.sin(t * 5));
  sweat.forEach((m, i) => { const on = zone(t) === 'MU' && t > T.tubo2 && t < c[3], u = (t * 1.7 + i / 3) % 1, s2 = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(head.sl.x + s2 * (0.3 + 0.2 * u), head.sl.y + 0.15 + 0.25 * u - 0.5 * u * u, head.sl.z + 0.3); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
});
