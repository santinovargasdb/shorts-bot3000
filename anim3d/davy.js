// Episodio: la lámpara de seguridad de los mineros (canal En 60 Segundos, lote 4, variante "compartir").
// Decorados uno al lado del otro en x: MINA (0: túnel con el gas marcado en verde tenue), GALERÍA VIEJA (40: la
// vela que hace volar la mina), TALLER (80: el capataz con el colador y la prueba del frasco), EXPLICACIÓN (120:
// la llama contra los alambres y el colador sobre la hornalla) y AFUERA (160: la boca de la mina y la piedra de 1812).
// Bandos: mineros de AZUL, el capataz de BORDÓ con galera. Sin víctimas a la vista: la explosión es fuego y humo,
// el minero se agacha; los de 1812 se recuerdan con mineros parados frente a una piedra.
//
// LISTA DE TOMAS (cada eslabón suma algo visible):
//  F1 0-4.6   minero con la llama abierta en el gas (cuadro 0) -> la malla cae sobre la llama -> túnel con gas -> gas junto a la llama
//  F2 4.6-8.4 galería vieja: vela sola -> el gas llega a la vela -> bola de fuego y humo (el minero se agacha)
//  F3 8.4-11.5 taller: el capataz levanta un colador de cocina y se ríe (JA, ?)
//  F4 11.5-16 mina: el minero olfatea (?), no ve nada -> el gas se junta contra el techo (cada vez más)
//  F5 16-19.3 taller: el frasco con GAS; el minero baja la lámpara adentro
//  F6 19.3-22.8 adentro de la malla se prende el gas y la llena de fuego; el capataz se asusta
//  F7 22.8-25.2 (impacto) afuera de la malla el gas sigue quieto; al capataz se le cae el colador
//  F8 25.2-30.7 mina: el minero baja con la lámpara; la llama se estira y se pone azul -> ¡!
//  F9 30.7-35.6 corriente de aire (rayas) -> la llama se dobla y asoma por un alambre roto -> fogonazo chico
//  F10 35.6-38.2 el compañero abre la lámpara para prender la pipa; el minero se agarra la cabeza
//  F11 38.2-43.4 explicación: llama gigante contra los alambres; el calor (puntos rojos) se va a los alambres; la llama se frena
//  F12 43.4-47.5 (impacto) el capataz pone el colador sobre la hornalla: el aire pasa, el fuego no
//  F13 47.5-53 afuera: mineros entran con lámparas (1815) -> la piedra de 1812, mineros parados con respeto
//  F14 53-55.8 vuelve el plano del cuadro 0, ahora con la llama azul y segura; "casi siempre"
//  cola: cartel de compartir arriba, caras abajo
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('davy', { sky: [[0, '#4fa6e6'], [0.6, '#bfe6f7'], [1, '#fdf3d6']] });
const { scene, c, at, END, sfx, tag, timing } = k;
const VOZ = timing.words[timing.words.length - 1].end;          // fin de la voz; después, el cartel de compartir
const GX = 40, TX = 80, EX = 120, SX = 160;
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const Yax = V(0, 1, 0);

// ---------- tiempos ----------
const colT = at('colador'), llamaT = at('llama'), bajT = at('bajaron'), explT = at('explosivo');
const velaT = at('vela', c[1]), volarT = at('volar', c[1]), enteraT = at('entera', c[1]);
const capT = at('capataz', c[2]), rieT = at('rie', c[2]), burlaT = at('un', c[2] + 0.4), frenT = at('frenar', c[2]);
const veT = at('ve', c[3]), olorT = at('olor', c[3]), juntaT = at('junta', c[3]), techoT = at('techo', c[3]);
const pruebT = at('prueban', c[4]), meteT = at('meten', c[4]), frascoT = at('frasco', c[4]);
const mallaT = at('malla', c[5]), prendeT = at('prende', c[5]), fuegoT = at('fuego', c[5]);
const peroT = at('pero', c[6]), afueraT = at('afuera', c[6]), nadaT = at('nada', c[6]);
const bajanT = at('bajan', c[7]), hayT = at('hay', c[7]), estiraT = at('estira', c[7]), azulT = at('azul', c[7]), avisaT = at('avisa', c[7]);
const magiaT = at('magia', c[8]), corrT = at('corriente', c[8]), alamT = at('alambre', c[8]), pasabaT = at('pasaba', c[8]);
const abrT = at('abrian', c[9]), pipaT = at('pipa', c[9]);
const trucoT = at('truco', c[10]), robaT = at('roba', c[10]), calorT = at('calor', c[10]), sinT = at('sin', c[10]), sigueT = at('sigue', c[10]);
const esT = at('es', c[11]), col3T = at('colador', c[11]), aireT = at('aire', c[11]), fuego3T = at('fuego', c[11]);
const invT = at('invento', c[12]), milT = at('mil', c[12]), despT = at('despues', c[12]), explT2 = at('explosion', c[12]), novT = at('noventa', c[12]);
const ganT = at('ganaba', c[13]), casiT = at('casi', c[13]);
const BOOM = volarT + 0.1;                         // la vela hace volar la galería
const DROP = meteT + 0.25;                         // la lámpara baja al frasco
const IGN = prendeT - 0.05;                        // se prende el gas adentro de la malla

// ---------- piezas ----------
function ell(parent, color, a, b, cc, x, y, z, w = 0.012) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), color.isMaterial ? color : flat(color));
  m.scale.set(a, b, cc); m.position.set(x, y, z); m.castShadow = true;
  if (w) { const h = new THREE.Mesh(m.geometry, HULL); h.scale.set((a + w) / a, (b + w) / b, (cc + w) / cc); m.add(h); }
  parent.add(m); return m;
}
function rod(parent, a, b, r, color, w = 0.01) {
  const d = V(0, 0, 0).subVectors(b, a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 12), color.isMaterial ? color : flat(color));
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.castShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r + w, r + w, len + w * 0.5, 12), HULL));
  parent.add(m); return m;
}
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
const glowMat = (color, op) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false });
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rockTex = (base, line, seed, rx, ry) => tex.cobble({ base, line, seed, rows: 6, cols: 4 }, rx, ry);
const meshTex = (rx, ry) => { const t = canvasTex(64, 64, (g, W, H) => { g.strokeStyle = '#2b2f3a'; g.lineWidth = 7; for (const p of [0]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, H); g.moveTo(0, p); g.lineTo(W, p); g.stroke(); } g.lineWidth = 3.5; g.beginPath(); g.moveTo(W - 1, 0); g.lineTo(W - 1, H); g.moveTo(0, H - 1); g.lineTo(W, H - 1); g.stroke(); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const BRASS = 0xd4a640, YEL = new THREE.Color(0xffc23a), BLUE = new THREE.Color(0x3f8cff), CORE = new THREE.Color(0xfff2a8), CORE_B = new THREE.Color(0xbfe0ff);

// ---------- la lámpara (llama + malla + tapa); s = tamaño ----------
function makeLamp(s = 1.5) {
  const g = new THREE.Group(); scene.add(g);
  const body = new THREE.Group(); body.scale.setScalar(s); g.add(body);
  const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.085, 22), flat(BRASS)), 0.008); base.position.y = 0.042; body.add(base);
  { const r = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.006, 6, 24), INK); r.rotation.x = PI / 2; r.position.y = 0.06; body.add(r); }
  // llama
  const flame = new THREE.Group(); flame.position.y = 0.095; body.add(flame);
  const fOut = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffc23a })); fOut.scale.set(0.024, 0.05, 0.024); fOut.position.y = 0.04; flame.add(fOut);
  fOut.add(new THREE.Mesh(fOut.geometry, HULL)); fOut.children[0].scale.setScalar(1.18);
  const fIn = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff2a8 })); fIn.scale.set(0.012, 0.026, 0.012); fIn.position.set(0, 0.028, 0.012); flame.add(fIn);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(1, 24), glowMat(0xffd98a, 0.32)); glow.scale.setScalar(0.12); glow.position.set(0, 0.05, -0.002); glow.renderOrder = 2; flame.add(glow);
  // la malla y la tapa (aparecen como "colador" que cae sobre la llama)
  const cage = new THREE.Group(); body.add(cage);
  const gz = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.25, 26, 1, true), new THREE.MeshBasicMaterial({ map: meshTex(10, 7), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  gz.position.y = 0.21; gz.renderOrder = 3; cage.add(gz);
  for (const y of [0.088, 0.335]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.063, 0.007, 6, 24), INK); r.rotation.x = PI / 2; r.position.y = y; cage.add(r); }
  const cap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.072, 0.04, 22), flat(BRASS)), 0.008); cap.position.y = 0.355; cage.add(cap);
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.5; rod(cage, V(0.078 * Math.cos(a), 0.07, 0.078 * Math.sin(a)), V(0.07 * Math.cos(a), 0.345, 0.07 * Math.sin(a)), 0.006, BRASS, 0.004); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 18), INK); ring.position.y = 0.415; cage.add(ring);
  // gas que arde adentro de la malla
  const fire = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.24, 20), new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0, depthWrite: false })); fire.position.y = 0.21; fire.renderOrder = 7; body.add(fire);
  // lengua de fuego que se escapa (corriente de aire / alambre roto)
  const tongue = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 12), new THREE.MeshBasicMaterial({ color: 0xff8a2a })); tongue.rotation.z = -PI / 2; tongue.position.set(0.11, 0.2, 0.02); tongue.add(new THREE.Mesh(tongue.geometry, HULL)); tongue.children[0].scale.setScalar(1.15); body.add(tongue);
  const hole = disc(body, 0.022, 0x2b1a14, 0.063, 0.2, 0.0); hole.rotation.y = PI / 2; hole.visible = false;
  const tmpC = new THREE.Color();
  return { g, body, cage, flame, gz, fire, tongue, hole, s,
    /** hand = dónde está la manija (la lámpara cuelga de ahí) */
    pose({ t, hand = null, x = 0, y = 0, z = 0, cageK = 1, blue = 0, stretch = 0, fireK = 0, tongueK = 0, holeOn = false, sway = 0, lean = 0 }) {
      g.visible = true;
      if (hand) g.position.set(hand.x, hand.y - 0.415 * s, hand.z); else g.position.set(x, y, z);
      g.rotation.set(0, 0, sway * Math.sin(t * 2.2) + lean);
      const ck = clamp01(cageK); cage.visible = ck > 0.01; cage.position.y = 0.5 * (1 - back(ck)); cage.scale.setScalar(Math.max(0.6 + 0.4 * back(ck), 0.001));
      const fl = 1 + 0.08 * Math.sin(t * 23) + 0.05 * Math.sin(t * 37);
      flame.scale.set(1 - 0.25 * stretch, fl * (1 + 1.5 * stretch), 1 - 0.25 * stretch); flame.rotation.z = 0.08 * Math.sin(t * 9) - lean * 0.8;
      fOut.material.color.copy(tmpC.copy(YEL).lerp(BLUE, blue)); fIn.material.color.copy(tmpC.copy(CORE).lerp(CORE_B, blue));
      glow.material.color.set(0xffd98a).lerp(new THREE.Color(0x8fc0ff), blue);
      fire.visible = fireK > 0.01; fire.material.opacity = 0.9 * fireK * (0.85 + 0.15 * Math.sin(t * 31)); fire.scale.set(1, 0.95 + 0.05 * Math.sin(t * 17), 1);
      tongue.visible = tongueK > 0.01; tongue.scale.set(Math.max(tongueK, 0.001) * (1 + 0.15 * Math.sin(t * 29)), Math.max(tongueK, 0.001), Math.max(tongueK, 0.001));
      hole.visible = holeOn;
    } };
}

// ---------- colador de cocina ----------
function makeStrainer(s = 1) {
  const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Group(); b.scale.setScalar(s); g.add(b);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 10, 0, PI * 2, PI / 2, PI / 2), new THREE.MeshBasicMaterial({ map: meshTex(14, 5), transparent: true, side: THREE.DoubleSide, depthWrite: false, color: 0xdfe3ea })); bowl.renderOrder = 3; b.add(bowl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 30), flat(0xb9bec8)); rim.rotation.x = PI / 2; b.add(rim); outlined(rim, 0.006);
  rod(b, V(0.16, 0, 0), V(0.46, 0.02, 0), 0.014, 0xc8443a, 0.006);
  return { g, b };
}

// =====================================================================================
// MINA (x = 0)
// =====================================================================================
surface(scene, rockTex('#8a7a66', '#5d4f40', 3, 10, 6), 30, 16, 0, 0.001, 0, true);
surface(scene, rockTex('#7d6a58', '#4f4034', 5, 6, 1.6), 30, 2.6, 0, 1.3, -2.0);
k.plane(scene, 0x4a3c33, 30, 3.4, 0, 4.3, -2.01);                       // parte alta de la pared, lisa (ahí va el cartel)
k.plane(scene, INK, 30, 0.06, 0, 2.6, -1.99);
{ const ceil = k.plane(scene, 0x3f332b, 30, 4, 0, 3.35, 0); ceil.rotation.x = PI / 2; }
const tunnelEnd = picture(scene, 1.9, 2.4, 3.9, 1.2, -1.98, (g, W, H) => {
  g.fillStyle = '#5d4f40'; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(W / 2, H * 0.62, 10, W / 2, H * 0.62, W * 0.55); gr.addColorStop(0, '#120c10'); gr.addColorStop(0.7, '#2e2420'); gr.addColorStop(1, '#4a3c30');
  g.fillStyle = gr; g.beginPath(); g.moveTo(W * 0.1, H); g.lineTo(W * 0.1, H * 0.35); g.quadraticCurveTo(W / 2, H * 0.02, W * 0.9, H * 0.35); g.lineTo(W * 0.9, H); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.stroke();
});
const glints = [[-2.0, 0.55], [-0.9, 0.6], [0.3, 0.5], [1.6, 0.6]].map(([x, y]) => { const m = k.glyph('✦', '#cfd8ff', 0.14); m.material.depthTest = true; m.renderOrder = 1; m.position.set(x, y, -1.95); m.visible = true; return m; });
for (const x of [-2.7, 2.6]) { block(scene, 0x8a5a2e, x - 0.12, x + 0.12, 0, 3.3, -1.7, -1.92, 0.016); block(scene, 0x7a4b2a, x - 0.55, x + 0.55, 3.12, 3.32, -1.65, -1.95, 0.016); }
for (const zz of [0.9, 1.3]) { const r = new THREE.Mesh(new THREE.BoxGeometry(30, 0.04, 0.05), flat(0x9aa0a8)); r.position.set(0, 0.05, zz); scene.add(r); }
for (let i = -20; i < 20; i++) block(scene, 0x6b4a2a, i * 0.7 - 0.08, i * 0.7 + 0.08, 0, 0.04, 1.45, 0.75, 0.008);
{ const cart = new THREE.Group(); cart.position.set(-3.6, 0.1, 1.1); scene.add(cart); block(cart, 0x6a737e, -0.55, 0.55, 0.12, 0.62, 0.3, -0.3, 0.016);
  for (const [x, y, r] of [[-0.3, 0.68, 0.16], [0, 0.74, 0.2], [0.3, 0.68, 0.15]]) ell(cart, 0x23202a, r, r * 0.8, r, x, y, 0, 0.012); for (const x of [-0.35, 0.35]) k.wheel(cart, x, 0.06, 0.31, 0.1); }
{ const C = V(2.1, 0.45, -1.2); ell(scene, 0x2b2830, 0.5, 0.5, 0.35, C.x, C.y, C.z, 0.02); ell(scene, 0x34303a, 0.3, 0.26, 0.25, C.x - 0.4, 0.22, C.z + 0.2, 0.016); }
// el gas (grisú): nubecitas verdosas, muy tenues
const GAS_N = 40;
const gas = Array.from({ length: GAS_N }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.13 + (i % 3) * 0.03, 16, 12), new THREE.MeshBasicMaterial({ color: 0xa8d47a, transparent: true, opacity: 0, depthWrite: false })); m.renderOrder = 4; scene.add(m);
  m.userData = { off: i / GAS_N, dy: ((i * 0.37) % 1) - 0.5, z: -1.75 + ((i * 0.61) % 1) * 0.9, sp: 0.05 + (i % 4) * 0.01 }; return m; });
const wind = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.014), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });
const spark = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb02e })); m.visible = false; scene.add(m); return m; });
const pipe = new THREE.Group(); scene.add(pipe);
rod(pipe, V(0, 0, 0), V(0.16, 0.0, 0), 0.012, 0x6b4a2a, 0.006); { const bw = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.07, 12), flat(0x8a5a2e)), 0.008); bw.position.set(0.17, 0.03, 0); pipe.add(bw); }
const smokeP = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshBasicMaterial({ color: 0xeeeeee, transparent: true })); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// GALERÍA VIEJA (x = 40): la vela sola
// =====================================================================================
surface(scene, rockTex('#7a6a58', '#4f4236', 7, 10, 6), 30, 16, GX, 0.001, 0, true);
surface(scene, rockTex('#6e5e4e', '#45392e', 9, 6, 1.6), 30, 2.6, GX, 1.3, -2.0);
k.plane(scene, 0x3f342c, 30, 3.4, GX, 4.3, -2.01); k.plane(scene, INK, 30, 0.06, GX, 2.6, -1.99);
{ const ceil = k.plane(scene, 0x382d26, 30, 4, GX, 3.35, 0); ceil.rotation.x = PI / 2; }
for (const x of [-2.3, 2.3]) { block(scene, 0x7a4b2a, GX + x - 0.12, GX + x + 0.12, 0, 3.3, -1.7, -1.92, 0.016); block(scene, 0x6b4a2a, GX + x - 0.55, GX + x + 0.55, 3.12, 3.32, -1.65, -1.95, 0.016); }
{ const C = V(GX - 1.6, 0.45, -1.1); ell(scene, 0x2b2830, 0.45, 0.5, 0.35, C.x, C.y, C.z, 0.02); }
const candle = new THREE.Group(); scene.add(candle);
{ const plate = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 18), flat(0x8a6a3a)), 0.008); candle.add(plate);
  const wax = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.16, 14), flat(0xf4efe0)), 0.008); wax.position.y = 0.09; candle.add(wax); }
const cFlame = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffc23a })); cFlame.scale.set(0.03, 0.06, 0.03); cFlame.position.y = 0.23; candle.add(cFlame);
cFlame.add(new THREE.Mesh(cFlame.geometry, HULL)); cFlame.children[0].scale.setScalar(1.18);
{ const gl = new THREE.Mesh(new THREE.CircleGeometry(0.18, 24), glowMat(0xffd98a, 0.3)); gl.position.set(0, 0.23, -0.01); candle.add(gl); }
const gasG = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), new THREE.MeshBasicMaterial({ color: 0xa8d47a, transparent: true, opacity: 0, depthWrite: false })); m.renderOrder = 4; scene.add(m); m.userData = { a: i / 14 * PI * 2, r: 0.35 + (i % 4) * 0.2, y: 1.6 + (i % 5) * 0.25 }; return m; });
const fireballs = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xffd23a : i % 3 === 1 ? 0xff8a2a : 0xe0502a, transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 5; scene.add(m);
  m.userData = { dx: ((i * 7) % 9 - 4) * 0.28, dy: ((i * 5) % 7 - 3) * 0.2, d: (i % 4) * 0.05, s: 0.6 + (i % 3) * 0.2 }; return m; });
const smoke = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0x6a6070, transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 4; scene.add(m);
  m.userData = { dx: ((i * 5) % 9 - 4) * 0.35, dy: (i % 3) * 0.35, s: 0.4 + (i % 3) * 0.12 }; return m; });
const rocks = Array.from({ length: 8 }, (_, i) => { const m = ell(scene, 0x5d4f40, 0.06, 0.05, 0.05, 0, 0, 0, 0.008); m.visible = false; m.userData = { vx: ((i * 7) % 7 - 3) * 0.6, vy: 1.4 + (i % 3) * 0.5 }; return m; });

// =====================================================================================
// TALLER (x = 80): mesa, frasco con gas
// =====================================================================================
surface(scene, tex.planks({ base: '#a8794a', line: '#7a5330', seed: 4 }, 12, 4), 30, 10, TX, 5, -2.1);
surface(scene, tex.planks({ base: '#c08a54', line: '#8f5f33', seed: 9 }, 10, 7), 30, 20, TX, 0.001, 0, true);
k.plane(scene, 0x6b4a2a, 30, 0.12, TX, 1.0, -2.08);
picture(scene, 1.0, 1.2, TX - 2.0, 2.3, -2.08, (g, W, H) => { g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#c9e6f2'; g.fillRect(0, H * 0.6, W, H * 0.4); g.fillStyle = '#1e1428'; g.fillRect(W / 2 - 6, 0, 12, H); g.fillRect(0, H / 2 - 6, W, 12); g.lineWidth = 22; g.strokeStyle = '#1e1428'; g.strokeRect(0, 0, W, H); });
block(scene, 0x7a4b2a, TX + 1.6, TX + 3.0, 1.75, 1.82, -1.55, -2.05, 0.012);
for (const [x, col, h] of [[1.75, 0x59a3d6, 0.3], [2.05, 0xd96b3a, 0.22], [2.35, 0x6dbb58, 0.34], [2.7, 0xe0c040, 0.26]]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, h, 14), flat(col)), 0.012); b.position.set(TX + x, 1.82 + h / 2, -1.8); scene.add(b); }
const BENCH = 0.7, JX = TX + 0.3, JZ = 0.05;
block(scene, 0x8a5a2e, TX - 0.6, TX + 1.3, BENCH - 0.08, BENCH, 0.5, -0.45, 0.016);
for (const x of [TX - 0.5, TX + 1.2]) block(scene, 0x7a4b2a, x - 0.05, x + 0.05, 0, BENCH - 0.08, 0.4, 0.3, 0.012);
const JAR_H = 0.66, JAR_R = 0.27;
const jarGas = new THREE.Mesh(new THREE.CylinderGeometry(JAR_R - 0.015, JAR_R - 0.015, JAR_H - 0.05, 26), new THREE.MeshBasicMaterial({ color: 0xb6d98a, transparent: true, opacity: 0.3, depthWrite: false })); jarGas.position.set(JX, BENCH + JAR_H / 2, JZ); jarGas.renderOrder = 1; scene.add(jarGas);
{ const gl = new THREE.Mesh(new THREE.CylinderGeometry(JAR_R, JAR_R, JAR_H, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })); gl.position.set(JX, BENCH + JAR_H / 2, JZ); gl.renderOrder = 6; scene.add(gl); outlined(gl, 0.01);
  const bot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(JAR_R + 0.01, JAR_R + 0.01, 0.03, 28), flat(0x9fc8d8)), 0.01); bot.position.set(JX, BENCH + 0.015, JZ); scene.add(bot);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(JAR_R, 0.014, 6, 30), flat(0xcfe6ef)); lip.rotation.x = PI / 2; lip.position.set(JX, BENCH + JAR_H, JZ); scene.add(lip); outlined(lip, 0.006);
  const lab = k.sign('GAS', 0.22, 0.1, { bg: '#ffd23a' }); lab.position.set(JX, BENCH + 0.09, JZ + JAR_R + 0.01); scene.add(lab); }
const jarBubbles = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshBasicMaterial({ color: 0xd8f0b0, transparent: true, opacity: 0.6, depthWrite: false })); m.renderOrder = 2; scene.add(m); m.userData = { a: i * 1.7, r: 0.12 + (i % 3) * 0.04 }; return m; });

// =====================================================================================
// EXPLICACIÓN (x = 120): llama contra alambres + hornalla con colador
// =====================================================================================
surface(scene, tex.tiles({ base: '#d9ecf2', line: '#a9cbd8', n: 6, seed: 2 }, 12, 3), 34, 10, EX + 2, 5, -2.2);
surface(scene, tex.planks({ base: '#c08a54', line: '#8f5f33', seed: 9 }, 10, 6), 34, 20, EX + 2, 0.001, 0, true);
k.plane(scene, 0x4f8fc8, 34, 0.12, EX + 2, 1.2, -2.18);
const WX = EX + 0.35;
// la malla: rejilla de alambres finos cruzados, vista un poco de costado; se pone naranja cuando se lleva el calor
const meshPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.5), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, map: canvasTex(168, 600, (g, W, H) => {
  g.fillStyle = 'rgba(220,226,234,0.35)'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#3a3f4a'; g.lineWidth = 3; g.beginPath();
  for (let x = 6; x < W; x += 14) { g.moveTo(x, 0); g.lineTo(x, H); }
  for (let y = 6; y < H; y += 14) { g.moveTo(0, y); g.lineTo(W, y); }
  g.stroke(); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
}) }));
meshPanel.position.set(WX, 1.55, -0.1); meshPanel.rotation.y = 0.55; meshPanel.renderOrder = 6; scene.add(meshPanel);
const meshGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 1.46), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
meshGlow.position.set(WX, 1.55, -0.095); meshGlow.rotation.y = 0.55; meshGlow.renderOrder = 7; scene.add(meshGlow);
block(scene, 0x5d6772, WX - 0.08, WX + 0.08, 0.0, 0.8, 0.1, -0.3, 0.012); block(scene, 0x5d6772, WX - 0.2, WX + 0.2, 2.3, 2.38, 0.1, -0.3, 0.012);
// la llama, con forma de llama y degradé amarillo-naranja; nace en el quemador y su punta llega a la malla
const flameGeo = new THREE.PlaneGeometry(1.4, 0.9); flameGeo.translate(0.7, 0, 0);
const bigFlame = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(512, 330, (g, W, H) => {
  const cy = H / 2; g.beginPath(); g.moveTo(W - 6, cy);
  g.bezierCurveTo(W * 0.72, cy - H * 0.12, W * 0.5, 8, W * 0.22, 14);
  g.bezierCurveTo(W * 0.02, 22, 8, cy - H * 0.2, 10, cy);
  g.bezierCurveTo(8, cy + H * 0.2, W * 0.02, H - 22, W * 0.22, H - 14);
  g.bezierCurveTo(W * 0.5, H - 8, W * 0.72, cy + H * 0.12, W - 6, cy); g.closePath();
  const gr = g.createRadialGradient(W * 0.2, cy, 6, W * 0.3, cy, W * 0.72);
  gr.addColorStop(0, '#fff6c0'); gr.addColorStop(0.28, '#ffd23a'); gr.addColorStop(0.6, '#ff8a2a'); gr.addColorStop(1, '#e0402a');
  g.fillStyle = gr; g.fill(); g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#1e1428'; g.stroke();
}) }));
bigFlame.position.set(EX - 1.05, 1.55, -0.12); bigFlame.renderOrder = 5; scene.add(bigFlame);
{ const burner = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.5, 16), flat(0x3a3f4a)), 0.014); burner.rotation.z = PI / 2; burner.position.set(EX - 1.3, 1.55, -0.1); scene.add(burner);
  block(scene, 0x3a3f4a, EX - 1.45, EX - 1.25, 0, 1.4, 0.0, -0.2, 0.012); }
// flechas de calor (rojas): la punta está en el origen del grupo, así al achicarse "se cortan" en la malla
const heatArrows = Array.from({ length: 8 }, () => {
  const g = new THREE.Group(); scene.add(g); g.visible = false; const red = new THREE.MeshBasicMaterial({ color: 0xe0302a, depthTest: false }), ink = new THREE.MeshBasicMaterial({ color: 0x1e1428, depthTest: false });
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.05), red); sh.position.x = -0.27; const shI = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.08), ink); shI.position.x = -0.27;
  const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(-0.13, 0.07); tri.lineTo(-0.13, -0.07); tri.lineTo(0, 0);
  const hd = new THREE.Mesh(new THREE.ShapeGeometry(tri), red); const triI = new THREE.Shape(); triI.moveTo(0.025, 0); triI.lineTo(-0.145, 0.09); triI.lineTo(-0.145, -0.09); triI.lineTo(0.025, 0); const hdI = new THREE.Mesh(new THREE.ShapeGeometry(triI), ink);
  for (const [m, o] of [[shI, 9], [hdI, 9], [sh, 10], [hd, 10]]) { m.renderOrder = o; g.add(m); }
  return g;
});
const gasE = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshBasicMaterial({ color: 0xb6d98a, transparent: true, opacity: 0.32, depthWrite: false })); m.renderOrder = 4; scene.add(m); m.userData = { x: WX + 0.45 + (i % 4) * 0.35, y: 1.0 + Math.floor(i / 4) * 0.55 + (i % 2) * 0.2, k: i }; return m; });
// hornalla (más a la derecha)
const HX = EX + 3.6;
block(scene, 0xe9e4d6, HX - 0.55, HX + 0.55, 0, 0.82, 0.4, -0.45, 0.016); block(scene, 0x3a3f4a, HX - 0.55, HX + 0.55, 0.82, 0.86, 0.4, -0.45, 0.012);
for (const x of [-0.3, 0.3]) disc(scene, 0.07, 0x2b2f3a, HX + x, 0.4, 0.405);
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 6, 24), INK); ring.rotation.x = PI / 2; ring.position.set(HX, 0.88, 0); scene.add(ring); }
const stoveFl = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI * 2; const m = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.1, 8), new THREE.MeshBasicMaterial({ color: 0x4f8cff })); m.position.set(HX + 0.13 * Math.cos(a), 0.93, 0.13 * Math.sin(a)); scene.add(m); return m; });
const airDots = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.022, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false })); m.renderOrder = 9; m.visible = false; scene.add(m); return m; });

// =====================================================================================
// AFUERA (x = 160): boca de la mina y la piedra
// =====================================================================================
{ const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 22), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f2a46a'); gr.addColorStop(0.5, '#f8d6a0'); gr.addColorStop(1, '#fdf3d6'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) })); sky.position.set(SX, 6, -10); scene.add(sky); }
hills(scene, SX, -8.5, [[-6, 4.2, 0xa9c79a], [1, 5, 0x97b88a], [7, 4.4, 0xa9c79a]]);
surface(scene, tex.grass({}, 14, 10), 44, 30, SX, 0.001, 0, true);
k.cloud(SX - 3, 6.2, -9, 1.1); k.cloud(SX + 2.5, 7.1, -9, 0.9); k.cloud(SX + 6, 5.8, -9, 1);
k.birds([[SX, 5.8, 0], [SX, 6.5, 6]], -7);
k.tree(SX + 3.8, -3.4, { h: 2.6, leaf: 0x6dbb58 }); k.tree(SX - 5.6, -3.2, { pine: true, leaf: 0x4a9a62 });
const hillP = k.poly(scene, [[-7, 0], [-6, 2.4], [-3.8, 3.6], [-1.6, 3.8], [0.2, 2.8], [1.0, 1.2], [1.4, 0]], 0x9a8a72, 0.06); hillP.position.set(SX - 0.6, 0, -2.6); hillP.scale.y = 0.62;
{ const portal = picture(scene, 1.6, 2.1, SX - 2.4, 1.05, -2.55, (g, W, H) => { g.fillStyle = '#1a1214'; g.fillRect(0, 0, W, H); });
  block(scene, 0x8a5a2e, SX - 3.3, SX - 3.1, 0, 2.25, -2.4, -2.6, 0.016); block(scene, 0x8a5a2e, SX - 1.7, SX - 1.5, 0, 2.25, -2.4, -2.6, 0.016); block(scene, 0x7a4b2a, SX - 3.5, SX - 1.3, 2.1, 2.35, -2.38, -2.62, 0.016); }
{ const tw = new THREE.Group(); tw.position.set(SX + 3.3, 0, -5); scene.add(tw);
  for (const sd of [-1, 1]) k.stroke(tw, [[sd * 0.9, 0], [sd * 0.25, 4.2]], 0.1, false, 0);
  for (let i = 0; i < 4; i++) { const y0 = i * 1.05, y1 = y0 + 1.05, w0 = lerp(0.9, 0.25, y0 / 4.2), w1 = lerp(0.9, 0.25, y1 / 4.2); k.stroke(tw, [[-w0, y0], [w1, y1]], 0.05, false, 0); k.stroke(tw, [[w0, y0], [-w1, y1]], 0.05, false, 0); k.stroke(tw, [[-w1, y1], [w1, y1]], 0.06, false, 0); }
  scene.userData.towerWheel = k.wheel(tw, 0, 4.35, 0.02, 0.45); }
const STONE = V(SX + 1.0, 0, -0.6);
{ const st = new THREE.Group(); st.position.copy(STONE); scene.add(st);
  block(st, 0x9aa0a8, -0.42, 0.42, 0, 1.05, 0.14, -0.14, 0.016); ell(st, 0x9aa0a8, 0.42, 0.16, 0.14, 0, 1.05, 0, 0.016);
  const pl = picture(st, 0.6, 0.34, 0, 0.7, 0.145, (g, W, H) => { g.fillStyle = '#7d848e'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f1e8'; g.font = '800 120px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1812', W / 2, H / 2 + 6); });
  for (const dx of [-0.25, 0.25]) { const f = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 10), flat(0xd96b8a)), 0.008); f.position.set(dx, 0.08, 0.2); st.add(f); } }

// ---------- personajes ----------
const miner = makeToon({ shirt: 0x3b6fb0, hair: 0x2b2118, hat: { type: 'bowler', color: 0x4a3a2a, band: 0x2b2118 }, detail: ['belt', 'buttons'] }); scene.add(miner.root);
const mate = makeToon({ shirt: 0x3b6fb0, hair: 0xc98a3a, mustache: true, detail: ['belt'] }); scene.add(mate.root);
const old = makeToon({ shirt: 0x3b6fb0, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x2b2f3a }, mustache: true, detail: ['belt'] }); scene.add(old.root);
const boss = makeToon({ shirt: 0x9a2f3f, hair: 0x6b4a2a, hat: { type: 'top', color: 0x23262d, band: 0x9a2f3f }, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xf4f1e8 }); scene.add(boss.root);
const mourners = [0x3b6fb0, 0x3b6fb0, 0x3b6fb0].map((sh, i) => { const m = makeToon({ shirt: sh, hair: [0x2b2118, 0x9aa0a8, 0x6b4a2a][i], mustache: i === 1, detail: ['belt'] }); scene.add(m.root); return m; });
const lamp = makeLamp(1.5), lampMate = makeLamp(1.5), lampS = makeLamp(1.5), lampS2 = makeLamp(1.5);
const strainer = makeStrainer(1.0);
const puffA = k.puffs(5), puffB = k.puffs(5);

// ---------- signos ----------
const qMiner = k.glyph('?', '#ffd23a', 0.45), qBoss = k.glyph('?', '#ffd23a', 0.5), bangBoss = k.glyph('!', '#ffd23a', 0.55), bangMiner = k.glyph('!', '#ffd23a', 0.5);
const ha = [0, 1, 2].map(() => k.glyph('JA', '#ffd23a', 0.26));
const sparks = Array.from({ length: 5 }, () => k.glyph('✦', '#fff1a8', 0.16));
const okMark = k.glyph('✓', '#59c36a', 0.4), noMark = k.glyph('✗', '#e0302a', 0.4);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });

// =====================================================================================
// posar
// =====================================================================================
const T = { a: V(0, 0, 0), b: V(0, 0, 0), c: V(0, 0, 0), hm: V(0, 0, 0), hb: V(0, 0, 0), hmate: V(0, 0, 0), ho: V(0, 0, 0), hand: V(0, 0, 0), lamp: V(0, 0, 0) };
const MX = -0.35, MATEX = 1.05;
const inMine = t => (t < c[1]) || (t >= c[3] && t < c[4]) || (t >= c[7] && t < c[10]) || t >= c[13];
const sc = (t, a, b) => t >= a && t < b;

function poseMiner(t) {
  let p = null, hold = null, lp = {}, lampOn = false;
  if (t < c[1]) {                                         // F1: con la llama en alto, en el gas
    const x = lerp(MX - 0.08, MX, prog(t, 0, 3));
    hold = V(x + 0.5, 1.18 + 0.03 * Math.sin(t * 3), 0.35);
    p = { x, face: 0.25, walk: win(t, -0.5, 2.8, 0.4) * 0.6, phase: x / 0.9, look: t < colT ? V(x + 0.5, 1.4, 1.2) : V(x, 1.5, 6), handR: hold, wR: 1,
      ...moodAt(t, [[0, 'worried'], [colT + 0.3, 'surprised'], [bajT, 'happy'], [explT, 'worried']]), squash: breathe(t) };
    lampOn = true; lp = { base: true, cageK: lin(t, colT - 0.05, colT + 0.35), blue: 0.25 * prog(t, explT, explT + 0.6), stretch: 0.25 * prog(t, explT, explT + 0.6) };
  } else if (sc(t, c[2], c[3])) {                         // F3: en el taller, escucha la burla
    const x = TX - 0.45;
    p = { x, z: 0.3, face: 0.5, look: T.hb.clone().setZ(1.2), mood: t > burlaT ? 'worried' : 'neutral', squash: breathe(t), handR: V(x + 0.42, 1.25, 0.7), wR: 1 };
    hold = p.handR; lampOn = true; lp = { cageK: 1 };
  } else if (sc(t, c[3], c[4])) {                         // F4: olfatea, mira arriba
    const x = MX;
    hold = V(x + 0.45, 1.25, 0.42);
    p = { x, face: 0.2, look: t < juntaT ? V(x, 1.55, 6) : V(x + 0.6, 3.2, 0.5), handR: hold, wR: 1, tilt: t > veT && t < juntaT ? 0.14 * Math.sin(t * 6) : 0,
      ...moodAt(t, [[0, 'neutral'], [olorT - 0.2, 'surprised'], [juntaT, 'worried']]), squash: breathe(t) };
    lampOn = true; lp = { cageK: 1 };
  } else if (sc(t, c[4], c[7])) {                         // F5-F7: baja la lámpara al frasco
    const x = JX - 0.72;
    const hx = lerp(JX - 0.22, JX - 0.02, prog(t, meteT - 0.3, DROP)), hy = t < DROP ? lerp(1.35, 1.68, prog(t, meteT - 0.3, DROP)) : lerp(1.68, 1.55, prog(t, DROP, DROP + 0.5));
    hold = V(hx, hy, JZ);
    p = { x, z: 0.0, face: 0.6, look: t < pruebT ? V(x, 1.5, 6) : V(JX, 1.2, 0.4), handR: hold, wR: 1, lean: 0.08 * prog(t, DROP, DROP + 0.4),
      ...moodAt(t, [[0, 'neutral'], [pruebT, 'effort'], [IGN + 0.1, 'surprised'], [nadaT, 'happy']]), y: hop(t, nadaT + 0.1, 0.12), squash: breathe(t) };
    lampOn = true; lp = { cageK: 1, fireK: t > IGN ? prog(t, IGN, IGN + 0.4) * (1 - 0.3 * prog(t, nadaT + 0.6, c[7])) : 0, stretch: t > IGN ? 0.3 : 0 };
  } else if (sc(t, c[7], c[9])) {                         // F8-F9: baja con la lámpara; se pone azul; la corriente
    const x = t < bajanT + 1.0 ? lerp(MX - 2.2, MX, prog(t, c[7], bajanT + 1.0)) : MX;
    const raise = prog(t, hayT - 0.2, estiraT);
    hold = V(x + 0.55, lerp(1.3, 1.5, raise), 0.45);
    const scared = t > azulT + 0.2 && t < c[8] || t > pasabaT;
    p = { x, face: t < bajanT + 1.0 ? lerp(PI / 2, 0.25, prog(t, bajanT + 0.6, bajanT + 1.0)) : 0.25, walk: win(t, c[7] - 0.1, bajanT + 1.0, 0.2), phase: x / 0.92,
      look: t < hayT ? V(x + 1, 1.4, 3) : t < avisaT ? V(x + 0.45, 1.45, 0.8) : V(x, 1.5, 6), handR: hold, wR: 1,
      ...moodAt(t, [[0, 'neutral'], [hayT, 'neutral'], [azulT, 'surprised'], [c[8], 'neutral'], [corrT, 'worried'], [pasabaT, 'surprised']]),
      y: hop(t, azulT + 0.1, 0.14) + hop(t, pasabaT + 0.1, 0.16), squash: breathe(t) };
    lampOn = true;
    const draft = t > corrT - 0.2 ? win(t, corrT - 0.2, c[9] - 0.1, 0.3) : 0;
    lp = { cageK: 1, blue: t < c[8] ? prog(t, azulT - 0.4, azulT) : 0.15, stretch: t < c[8] ? prog(t, estiraT - 0.15, estiraT + 0.3) : 0,
      lean: -0.15 * draft * (0.8 + 0.2 * Math.sin(t * 11)), tongueK: Math.max(win(t, corrT + 0.4, alamT, 0.15), win(t, alamT + 0.2, c[9] - 0.2, 0.15)) * (0.8 + 0.2 * Math.sin(t * 20)), holeOn: t > alamT - 0.2 };
  } else if (sc(t, c[9], c[10])) {                        // F10: ve al compañero prender la pipa
    const x = MX;
    hold = V(x + 0.42, 1.2, 0.42);
    p = { x, face: 0.5, look: T.hmate, handR: hold, wR: 1, ...moodAt(t, [[0, 'neutral'], [abrT + 0.1, 'surprised'], [pipaT, 'worried']]), squash: breathe(t), y: hop(t, abrT + 0.15, 0.14) };
    p.handL = V(x - 0.15, 1.85, 0.25); p.wL = prog(t, pipaT - 0.2, pipaT + 0.1);                 // se agarra la cabeza
    lampOn = true; lp = { cageK: 1, blue: 0.1 };
  } else if (sc(t, c[10], c[11])) {                       // F11: explica, al lado de la llama gigante
    const x = WX + 0.75;
    p = { x, z: 0.6, face: -0.45, look: t < robaT ? V(x, 1.5, 6) : V(WX, 1.5, 0), squash: breathe(t), handL: V(x - 0.5, 1.5 + 0.04 * Math.sin(t * 4), 1.0), wL: back(lin(t, trucoT, trucoT + 0.3)), handR: V(x + 0.3, 1.0, 1.1), wR: back(lin(t, trucoT, trucoT + 0.3)),
      ...moodAt(t, [[0, 'happy'], [robaT, 'neutral'], [sinT, 'surprised'], [sigueT, 'happy']]), y: hop(t, sigueT, 0.12) };
  } else if (sc(t, c[12], c[13])) {                       // F13: entra a la mina con la lámpara / frente a la piedra
    if (t < despT) { const x = lerp(SX + 0.5, SX - 2.0, prog(t, c[12], despT)); hold = V(x - 0.35, 1.0, 0.4); p = { ...go(t, c[12], despT, SX + 0.5, SX - 2.0, 0.5), handR: hold, wR: 1, mood: 'happy' }; lampOn = true; lp = { cageK: 1 }; }
    else { miner.root.visible = false; lamp.g.visible = false; return; }
  } else if (t >= c[13]) {                                // F14: remate, como el cuadro 0
    const x = MX;
    hold = V(x + 0.5, 1.18 + 0.03 * Math.sin(t * 3), 0.35);
    p = { x, face: 0.25, look: t < casiT ? V(x, 1.5, 6) : V(x + 0.5, 1.45, 1.2), handR: hold, wR: 1, ...moodAt(t, [[0, 'happy'], [casiT, 'sly']]), y: hop(t, ganT, 0.12), squash: breathe(t) * settle(t, ganT + 0.4, 0.1) };
    lampOn = true; lp = { base: true, cageK: 1, blue: 0.85, stretch: 0.55 };
  } else { miner.root.visible = false; lamp.g.visible = false; return; }
  miner.root.visible = true;
  if (p.handL === undefined && !p.walk) { p.handL = talk(t, p.x, p.z || 0, -1); p.wL = 0.55; }
  miner.pose(alive({ blink: blinkAt(t, 0), ...p }, t, 0)); miner.head.getWorldPosition(T.hm);
  if (lampOn) { miner.hand(1, T.hand); if (lp.base) lamp.pose({ t, x: T.hand.x, y: T.hand.y - 0.05, z: T.hand.z, ...lp }); else lamp.pose({ t, hand: T.hand, sway: 0.05, ...lp }); lamp.flame.getWorldPosition(T.lamp); } else lamp.g.visible = false;
}

function poseBoss(t) {
  let p = null; strainer.g.visible = false;
  if (sc(t, c[2], c[7])) {
    const x = JX + 0.8;
    const laugh = win(t, rieT - 0.1, c[3], 0.2);
    if (t < c[3]) {                                     // F3: levanta el colador y se ríe
      const up = back(lin(t, c[2] + 0.1, c[2] + 0.45));
      const x = TX + 0.55, z = 0.75;
      p = { x, z, face: -0.3, look: t < burlaT ? V(TX - 0.45, 1.5, 3) : V(x, 1.5, 6), squash: breathe(t, 2) * (1 + 0.04 * laugh * Math.sin(t * 22)),
        handR: V(x + 0.35, lerp(1.0, 1.62, up) + 0.04 * Math.sin(t * 8), z + 0.3), wR: 1, handL: V(x - 0.2, 0.9, z + 0.35), wL: laugh,
        ...moodAt(t, [[0, 'happy'], [burlaT, 'sly'], [frenT, 'happy']]), y: hop(t, frenT + 0.1, 0.12) };
    } else {                                            // F5-F7: mira la prueba; se asusta; se le cae el colador
      p = { x, face: -0.6, look: t < pruebT ? V(x, 1.5, 6) : V(JX, 1.15, 0.3), squash: breathe(t, 2),
        handR: V(x + 0.35, 1.15 + 0.03 * Math.sin(t * 5), 0.4), wR: t < nadaT + 0.1 ? 1 : 0,
        ...moodAt(t, [[0, 'sly'], [IGN, 'surprised'], [IGN + 0.4, 'worried'], [afueraT, 'surprised'], [nadaT + 0.3, 'happy']]), y: hop(t, IGN + 0.05, 0.2) + hop(t, nadaT, 0.14), lean: -0.12 * win(t, IGN, afueraT, 0.2) };
      if (t > IGN && t < afueraT) { p.handL = V(x - 0.2, 1.75, 0.3); p.wL = 1; }
    }
    boss.root.visible = true;
    if (p.handL === undefined) { p.handL = talk(t, p.x, 0, -1, 2); p.wL = 0.5; }
    boss.pose(alive({ blink: blinkAt(t, 0.7), ...p }, t, 2)); boss.head.getWorldPosition(T.hb);
    // el colador: en la mano, o cae a la mesa
    strainer.g.visible = true;
    if (t < nadaT + 0.1) { boss.hand(1, T.a); strainer.g.position.copy(T.a); strainer.g.position.x += 0.4; strainer.g.rotation.set(-0.45, PI, 0.1 + 0.15 * Math.sin(t * 9) * laugh); strainer.g.scale.setScalar(1); }
    else { const u = lin(t, nadaT + 0.1, nadaT + 0.45); boss.hand(1, T.a); strainer.g.position.set(T.a.x + 0.44, lerp(T.a.y, 0.06, u * u), lerp(T.a.z, 0.45, u)); strainer.g.rotation.set(lerp(-0.45, -PI, u), PI, 0.3 * u); }
  } else if (sc(t, c[11], c[12])) {                     // F12: colador sobre la hornalla
    const x = HX + 0.95;
    p = { x, z: -0.1, face: -0.75, look: t < aireT ? V(x, 1.5, 6) : V(HX, 1.05, 0.3), squash: breathe(t, 2), handR: V(HX + 0.48, 1.1 + 0.02 * Math.sin(t * 3), 0.05), wR: 1,
      ...moodAt(t, [[0, 'happy'], [aireT, 'surprised'], [fuego3T, 'happy']]), y: hop(t, fuego3T + 0.1, 0.12) };
    p.handL = talk(t, x, 0, -1, 2); p.wL = 0.55;
    boss.root.visible = true; boss.pose(alive({ blink: blinkAt(t, 0.7), ...p }, t, 2)); boss.head.getWorldPosition(T.hb);
    strainer.g.visible = true; boss.hand(1, T.a); strainer.g.position.set(T.a.x - 0.46, T.a.y - 0.02, T.a.z); strainer.g.rotation.set(0, 0, 0.04 * Math.sin(t * 2)); strainer.g.scale.setScalar(1.25);
  } else boss.root.visible = false;
}

function poseMate(t) {
  let p = null; pipe.visible = false; lampMate.g.visible = false;
  if (sc(t, c[9], c[10])) {                             // F10: abre la lámpara y prende la pipa
    const x = MATEX, open = prog(t, abrT - 0.2, abrT + 0.3);
    p = { x, face: -0.35, look: t < abrT ? V(x, 1.5, 6) : V(x - 0.15, 1.35, 0.6), squash: breathe(t, 3), mood: t < pipaT ? 'sly' : 'happy',
      handR: V(x - 0.25, 1.25, 0.45), wR: 1, handL: V(x - 0.05, 1.38, 0.5), wL: open };
    mate.root.visible = true; mate.pose(alive({ blink: blinkAt(t, 1.3), ...p }, t, 3)); mate.head.getWorldPosition(T.hmate);
    mate.hand(1, T.a); lampMate.pose({ t, hand: T.a, cageK: 1 - 0.0 * open, blue: 0 });
    lampMate.cage.position.y = 0.16 * open; lampMate.cage.rotation.z = 0.5 * open;            // la malla levantada: la llama queda al aire
    lampMate.flame.getWorldPosition(T.b);
    pipe.visible = true; pipe.position.set(T.hmate.x - 0.12, T.hmate.y - 0.12, T.hmate.z + 0.3); pipe.rotation.set(0, 0, PI + 0.15);
    smokeP.forEach((m, i) => { const u = ((t - pipaT) * 0.8 + i / 4) % 1; m.visible = t > pipaT; if (!m.visible) return; m.position.set(pipe.position.x - 0.18 + 0.05 * Math.sin(t * 3 + i), pipe.position.y + 0.08 + 0.5 * u, pipe.position.z); m.scale.setScalar(0.6 + 1.2 * u); m.material.opacity = 0.7 * (1 - u); });
    return;
  }
  smokeP.forEach(m => { m.visible = false; });
  if (sc(t, c[12], c[13]) && t < despT) {               // F13: también entra a la mina
    const pp = go(t, c[12] - 0.2, despT, SX + 1.6, SX - 1.0, 0.5);
    mate.root.visible = true; mate.pose(alive({ blink: blinkAt(t, 1.3), ...pp, handR: V(pp.x - 0.35, 1.0, 0.4), wR: 1, mood: 'happy' }, t, 3));
    mate.hand(1, T.a); lampMate.pose({ t, hand: T.a, cageK: 1 }); return;
  }
  if (t >= c[13]) {                                     // F14: al lado, con su lámpara
    const x = MATEX + 0.75;
    p = { x, z: -0.5, face: -0.4, look: T.hm, mood: t < casiT ? 'happy' : 'neutral', squash: breathe(t, 3), handR: V(x - 0.4, 1.3, -0.1), wR: 1, y: hop(t, ganT + 0.1, 0.1) };
    mate.root.visible = true; mate.pose(alive({ blink: blinkAt(t, 1.3), ...p }, t, 3)); mate.head.getWorldPosition(T.hmate);
    mate.hand(1, T.a); lampMate.pose({ t, hand: T.a, cageK: 1, blue: 0.8, stretch: 0.5 }); return;
  }
  mate.root.visible = false;
}

function poseOld(t) {
  candle.visible = old.root.visible = sc(t, c[1], c[2]);
  gasG.forEach(m => { m.visible = false; }); fireballs.forEach(m => { m.visible = false; }); smoke.forEach(m => { m.visible = false; }); rocks.forEach(m => { m.visible = false; });
  if (!old.root.visible) return;
  const x = GX - 0.45, duck = prog(t, BOOM - 0.05, BOOM + 0.25);
  const hold = V(x + 0.45, lerp(1.3, 1.0, duck), 0.42);
  old.pose(alive({ blink: blinkAt(t, 0.4), x, face: 0.3, look: t < velaT ? V(x, 1.5, 6) : V(x + 0.7, 1.9, 0.4), handR: hold, wR: 1 - duck * 0.4,
    handL: duck > 0.1 ? V(x - 0.05, 1.85, 0.3) : talk(t, x, 0, -1, 1), wL: duck > 0.1 ? duck : 0.5, crouch: 0.7 * duck, squash: breathe(t),
    ...moodAt(t, [[0, 'neutral'], [velaT + 0.3, 'worried'], [BOOM, 'surprised'], [BOOM + 0.6, 'worried']]) }, t, 4));
  old.head.getWorldPosition(T.ho);
  old.hand(1, T.a); candle.position.set(T.a.x, T.a.y - 0.03, T.a.z); candle.rotation.z = 0.05 * Math.sin(t * 3);
  cFlame.scale.set(0.03, 0.06 * (1 + 0.1 * Math.sin(t * 25)) * (1 + 0.6 * win(t, velaT + 0.6, BOOM, 0.3)), 0.03); cFlame.visible = t < BOOM;
  // el gas se acerca a la vela
  const near = prog(t, c[1], BOOM);
  gasG.forEach((m, i) => { const d = m.userData; m.visible = t < BOOM + 0.2; const r = lerp(1.6 + d.r, 0.25 + d.r * 0.5, near);
    m.position.set(T.a.x + 0.6 + r * Math.cos(d.a + t * 0.3), lerp(d.y + 0.3, T.a.y + 0.25 + 0.4 * Math.sin(d.a), near), -0.9 + 0.3 * Math.sin(d.a + t * 0.2)); m.material.opacity = 0.3 * (1 - prog(t, BOOM, BOOM + 0.2)); });
  // bola de fuego y humo (sin destellos blancos)
  fireballs.forEach((m, i) => { const d = m.userData, u = lin(t, BOOM + d.d, BOOM + d.d + 0.9); m.visible = u > 0 && u < 1; if (!m.visible) return;
    m.position.set(GX + 0.9 + d.dx * 0.22 * (0.5 + u), 1.95 + d.dy * 0.25 * (0.5 + u) + 0.2 * u, -1.55); m.scale.setScalar(0.34 * d.s * back(Math.min(u * 2.2, 1)) * (1 + 0.3 * u)); m.material.opacity = 0.8 * (1 - u * u); });
  smoke.forEach((m, i) => { const d = m.userData, u = lin(t, BOOM + 0.45, c[2] + 0.2); m.visible = u > 0 && u < 1; if (!m.visible) return;
    m.position.set(GX + 0.9 + d.dx * 0.35 * (0.6 + 0.5 * u), 2.0 + 0.4 * d.dy + 0.5 * u, -1.65); m.scale.setScalar(0.45 * d.s * (0.6 + 0.8 * u)); m.material.opacity = 0.5 * (1 - u); });
  rocks.forEach((m, i) => { const d = m.userData, u = t - BOOM - 0.1; m.visible = u > 0 && u < 0.9; if (!m.visible) return; m.position.set(GX + 0.9 + 0.5 * d.vx * u, Math.max(3.1 - 4.9 * u * u * 1.4, 0.06), -1.3 + 0.08 * i); });
}

function poseSurface(t) {
  const on = sc(t, c[12], c[13]);
  mourners.forEach((m, i) => {
    m.root.visible = on && t >= despT - 0.3 && i < 2; if (!m.root.visible) return;
    const x = STONE.x + (i ? 0.82 : -0.78), z = 0.35;
    m.pose(alive({ blink: blinkAt(t, i), x, z, face: i ? -0.4 : 0.4, look: V(STONE.x, 0.6, STONE.z), mood: 'worried', squash: breathe(t, i), lean: 0.08,
      handL: V(x - 0.1, 0.85, z + 0.3), wL: 1, handR: V(x + 0.1, 0.85, z + 0.3), wR: 1 }, t, 6 + i));
    if (i === 0) m.head.getWorldPosition(T.c);
  });
  lampS.g.visible = lampS2.g.visible = false;
  if (on && t >= despT - 0.3) { lampS.pose({ t, x: STONE.x - 0.25, y: 1.12, z: STONE.z + 0.02, cageK: 1 }); lampS2.pose({ t, x: STONE.x + 0.25, y: 1.12, z: STONE.z + 0.02, cageK: 1 }); }
}

let gasLevel = 2.1;
function poseMineFx(t) {
  // nivel del gas: junto a la llama en F1; sube y se junta contra el techo en F4; baja hasta la lámpara en F8
  const Y = t < c[1] ? 1.95 : t < c[4] ? lerp(2.2, 2.95, prog(t, juntaT - 0.5, techoT + 0.4)) : t < c[8] ? lerp(2.4, 1.75, prog(t, bajanT, hayT + 0.3)) : t < c[13] ? 2.0 : 1.75;
  const amount = t < c[3] ? 1 : t < c[4] ? lerp(0.7, 1.25, prog(t, juntaT - 0.5, techoT + 0.5)) : 1;
  gas.forEach((m, i) => {
    const d = m.userData, u = (t * d.sp + d.off) % 1;
    m.visible = inMine(t);
    const spreadY = t >= c[3] && t < c[4] ? 0.25 : 0.45;
    m.position.set(lerp(-2.6, 3.4, (u + i * 0.13) % 1), Y + d.dy * 2 * spreadY + 0.08 * Math.sin(t * 0.9 + i), d.z);
    m.scale.setScalar(0.85 + 0.25 * Math.sin(t * 0.7 + i));
    m.material.opacity = 0.3 * amount * Math.sin(PI * ((u + i * 0.13) % 1));
  });
  glints.forEach((m, i) => { m.visible = inMine(t); const s = 0.6 + 0.4 * Math.sin(t * 4 + i * 1.7); m.scale.setScalar(Math.max(s, 0.01)); m.rotation.z = t + i; });
  // corriente de aire (F9)
  const draft = t > corrT - 0.2 && t < c[9] - 0.1;
  wind.forEach((m, i) => { m.visible = draft; if (!draft) return; const u = ((t * 1.6 + i / 7) % 1); m.position.set(lerp(2.6, -2.2, u), 0.6 + i * 0.3, -0.6 + 0.1 * (i % 3)); m.material.opacity = 0.55 * Math.sin(PI * u); });
  // chispitas que salen de la llama que se escapa
  spark.forEach((m, i) => { const u = ((t - corrT) * 1.8 + i / 5) % 1, on = t > corrT + 0.4 && t < c[9] - 0.2; m.visible = on; if (!on) return; m.position.set(T.lamp.x - 0.15 - 0.4 * u, T.lamp.y + 0.12 + 0.2 * Math.sin(u * 3 + i), T.lamp.z + 0.05); m.scale.setScalar(1 - u); });
}

function poseWorkshopFx(t) {
  jarBubbles.forEach((m, i) => { const d = m.userData, u = (t * 0.3 + i / 6) % 1; m.position.set(JX + d.r * Math.cos(d.a + t * 0.8), BENCH + 0.12 + 0.48 * u, JZ + d.r * Math.sin(d.a + t * 0.8)); m.material.opacity = 0.55 * Math.sin(PI * u); });
  jarGas.material.opacity = 0.3 + 0.04 * Math.sin(t * 2);
}

function poseExplain(t) {
  const on = sc(t, c[10], c[12]);
  // llama gigante que empuja contra los alambres y se frena
  const reach = t < robaT ? lerp(0.75, 1, prog(t, c[10], robaT)) : 1;
  const fl = 1 + 0.04 * Math.sin(t * 19) + 0.03 * Math.sin(t * 31);
  bigFlame.scale.set(reach * (1 + 0.02 * Math.sin(t * 23)), fl, 1);
  const hot = prog(t, robaT, calorT + 0.4);
  meshGlow.material.opacity = 0.45 * hot * (0.85 + 0.15 * Math.sin(t * 9));
  // flechas de calor: salen de la llama y se cortan en la malla
  heatArrows.forEach((a, i) => {
    const ok = on && t > robaT - 0.2 && t < c[11]; a.visible = ok; if (!ok) return;
    const u = ((t - robaT) * 0.9 + i / heatArrows.length) % 1, y = 1.2 + (i % 4) * 0.22;
    const head = lerp(EX - 0.55, WX - 0.2, Math.min(u * 1.25, 1));                   // la punta avanza hasta la malla y ahí se queda
    const len = 0.42 * (1 - prog(u, 0.8, 1));                                // y la flecha se achica: el calor se lo queda la malla
    a.position.set(head, y, 0.15); a.scale.set(Math.max(len / 0.42, 0.001), 1, 1);
  });
  gasE.forEach((m, i) => { const d = m.userData; m.position.set(d.x + 0.08 * Math.sin(t * 0.9 + i), d.y + 0.06 * Math.sin(t * 1.3 + i), -0.2); });
  // hornalla: llamitas azules; el aire pasa por el colador
  stoveFl.forEach((m, i) => { m.scale.set(1, 1 + 0.25 * Math.sin(t * 21 + i), 1); });
  airDots.forEach((m, i) => { const u = ((t - aireT) * 0.9 + i / 10) % 1, ok = t > aireT - 0.1 && t < c[12]; m.visible = ok; if (!ok) return;
    m.position.set(HX + 0.16 * Math.sin(i * 2.1), 0.95 + 0.9 * u, 0.35); });
}

// ---------- cámara ----------
const L0 = MX + 0.15;
k.shots([
  { t: 0, pos: [L0, 1.48, 3.45], look: [L0, 1.48, 0] },                                   // cuadro 0: el minero con la llama abierta en el gas
  { t: colT - 0.05, pos: [MX + 0.15, 1.45, 3.05], look: [MX + 0.15, 1.42, 0.2] },        // cae la malla sobre la llama
  { t: bajT - 0.05, pos: [0.5, 1.75, 6.4], look: [0.5, 1.75, -0.5] },                    // el túnel con el gas
  { t: explT - 0.1, pos: [MX + 0.5, 1.75, 2.4], look: [MX + 0.55, 1.75, 0] },            // el gas junto a la llama
  { t: c[1], pos: [GX - 0.15, 1.6, 4.3], look: [GX - 0.15, 1.6, 0], cut: true },         // galería vieja: la vela
  { t: velaT - 0.05, pos: [GX - 0.2, 1.55, 3.4], look: [GX - 0.2, 1.5, 0] },
  { t: volarT - 0.1, pos: [GX + 0.2, 1.75, 6.6], look: [GX + 0.2, 1.65, 0] },           // vuela
  { t: enteraT, pos: [GX + 0.1, 1.65, 5.0], look: [GX + 0.1, 1.55, 0], glide: true },
  { t: c[2], pos: [TX + 0.3, 1.6, 7.1], look: [TX + 0.3, 1.45, 0], cut: true },         // taller: el capataz con el colador
  { t: burlaT - 0.15, pos: [TX + 0.9, 1.72, 4.1], look: [TX + 0.9, 1.68, 0.75] },         // la burla
  { t: c[3], pos: [MX + 0.15, 1.5, 3.6], look: [MX + 0.15, 1.45, 0], cut: true },          // olfatea
  { t: olorT - 0.1, pos: [MX + 0.2, 1.7, 4.0], look: [MX + 0.2, 1.75, 0] },
  { t: juntaT - 0.1, pos: [MX + 0.2, 1.55, 4.4], look: [MX + 0.2, 2.0, -1] },                       // el gas contra el techo
  { t: techoT + 0.3, pos: [MX + 0.35, 1.6, 4.0], look: [MX + 0.4, 2.1, -1], glide: true },
  { t: c[4], pos: [TX + 0.35, 1.5, 5.6], look: [TX + 0.35, 1.3, 0], cut: true },         // la prueba del frasco
  { t: meteT - 0.1, pos: [JX + 0.04, 1.32, 1.95], look: [JX + 0.04, 1.25, 0] },
  { t: c[5], pos: [JX, 1.3, 1.65], look: [JX, 1.25, 0] },                               // adentro de la malla
  { t: prendeT - 0.05, pos: [JX + 0.03, 1.28, 1.35], look: [JX + 0.03, 1.24, 0] },
  { t: fuegoT - 0.1, pos: [TX + 0.95, 1.55, 3.7], look: [TX + 0.95, 1.45, 0] },          // el capataz se asusta
  { t: afueraT - 0.1, pos: [JX - 0.02, 1.22, 1.5], look: [JX - 0.02, 1.18, 0] },        // afuera de la malla: nada
  { t: nadaT + 0.05, pos: [TX + 0.45, 1.5, 3.7], look: [TX + 0.45, 1.4, 0] },           // se le cae el colador
  { t: c[7], pos: [MX - 0.6, 1.65, 5.6], look: [MX - 0.6, 1.55, 0], cut: true },         // baja con la lámpara
  { t: hayT - 0.1, pos: [MX + 0.3, 1.45, 2.7], look: [MX + 0.3, 1.4, 0] },
  { t: estiraT - 0.1, pos: [MX + 0.58, 0.98, 1.4], look: [MX + 0.58, 0.98, 0.45] },        // la llama se estira
  { t: azulT + 0.15, pos: [MX + 0.22, 1.6, 3.4], look: [MX + 0.22, 1.55, 0] },            // ¡!
  { t: c[8], pos: [0.3, 1.65, 5.0], look: [0.3, 1.55, 0] },                              // la corriente de aire
  { t: corrT + 0.3, pos: [MX + 0.74, 0.98, 1.45], look: [MX + 0.74, 0.98, 0.45] },            // la llama se dobla
  { t: alamT - 0.05, pos: [MX + 0.64, 1.0, 1.35], look: [MX + 0.64, 1.0, 0.45] },        // alambre roto
  { t: pasabaT, pos: [MX + 0.15, 1.6, 3.0], look: [MX + 0.15, 1.55, 0] },
  { t: c[9], pos: [0.4, 1.55, 5.5], look: [0.4, 1.45, 0] },                             // el compañero y la pipa
  { t: abrT - 0.05, pos: [MATEX - 0.15, 1.5, 3.4], look: [MATEX - 0.15, 1.45, 0.3] },
  { t: pipaT - 0.1, pos: [MX + 0.15, 1.7, 2.7], look: [MX + 0.15, 1.65, 0] },            // se agarra la cabeza
  { t: c[10], pos: [EX + 0.3, 1.6, 7.4], look: [EX + 0.3, 1.5, 0], cut: true },          // explicación
  { t: robaT - 0.1, pos: [WX - 0.55, 1.55, 4.0], look: [WX - 0.55, 1.5, 0] },           // el calor a los alambres
  { t: sinT - 0.1, pos: [WX + 0.2, 1.5, 2.6], look: [WX + 0.2, 1.5, 0] },              // la llama no pasa
  { t: c[11], pos: [HX + 0.45, 1.45, 3.6], look: [HX + 0.45, 1.35, 0] },      // colador sobre la hornalla
  { t: aireT - 0.1, pos: [HX + 0.1, 1.2, 1.9], look: [HX + 0.1, 1.15, 0] },
  { t: fuego3T - 0.1, pos: [HX + 0.05, 1.05, 1.55], look: [HX + 0.05, 0.98, 0] },
  { t: c[12], pos: [SX - 0.4, 1.8, 7.4], look: [SX - 0.4, 1.65, 0], cut: true },         // afuera, 1815
  { t: milT, pos: [SX - 0.8, 1.7, 5.6], look: [SX - 0.8, 1.55, 0] },
  { t: despT - 0.1, pos: [STONE.x, 1.4, 4.0], look: [STONE.x, 1.1, 0] },    // la piedra de 1812
  { t: explT2, pos: [STONE.x, 1.6, 6.3], look: [STONE.x, 1.3, 0], glide: true },
  { t: c[13], pos: [L0, 1.5, 3.8], look: [L0, 1.5, 0], cut: true },                    // remate: el cuadro 0, seguro
  { t: casiT - 0.1, pos: [MX + 0.15, 1.6, 3.2], look: [MX + 0.15, 1.56, 0] },
  { t: VOZ + 0.02, pos: [L0 + 0.3, 1.2, 4.6], look: [L0 + 0.3, 1.55, 0] },               // cartel de compartir (caras abajo)
]);

// ---------- carteles (grandes: cuadro 0, 1815, 1812 y compartir) ----------
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
tag({ text: '¡GAS EXPLOSIVO!', big: true, off: [540, 300], from: -0.5, to: colT + 0.5 });
tag({ text: 'Malla de alambre', at: () => T.c.set(T.lamp.x, T.lamp.y + 0.2, T.lamp.z), off: [-30, -360], from: colT + 0.35, to: bajT - 0.1 });
tag({ text: 'Vela', at: () => T.b.set(T.a.x, T.a.y + 0.2, T.a.z), off: [190, -240], from: c[1] + 0.3, to: volarT - 0.2 });
tag({ text: 'Grisú', at: () => T.c.set(0.4, 2.9, -0.8), off: [-170, 260], from: juntaT + 0.1, to: c[4] - 0.1 });
tag({ text: 'Llama azul = gas', at: () => T.b.set(T.lamp.x, T.lamp.y + 0.1, T.lamp.z), off: [-330, 120], from: azulT + 0.3, to: c[8] - 0.1 });
tag({ text: 'Corriente de aire', at: () => T.b.set(1.2, 1.5, 0.5), off: [-40, -330], from: corrT + 0.05, to: corrT + 1.2 });
tag({ text: 'Alambre roto', at: () => T.b.set(T.lamp.x + 0.12, T.lamp.y + 0.15, T.lamp.z), off: [-80, -320], from: alamT + 0.15, to: pasabaT });
tag({ text: 'Malla', at: () => T.b.set(WX, 2.15, -0.1), off: [-160, -200], from: robaT + 0.1, to: c[11] - 0.1 });
tag({ text: 'Gas', at: () => T.b.set(WX + 0.9, 1.3, -0.2), off: [150, 260], from: sinT, to: c[11] - 0.1 });
tag({ text: 'Aire: pasa', at: () => T.b.set(HX, 1.6, 0.35), off: [-230, -110], from: aireT + 0.1, to: c[12] - 0.1 });
tag({ text: 'Fuego: no', at: () => T.b.set(HX, 0.95, 0.2), off: [-230, 160], from: fuego3T + 0.05, to: c[12] - 0.1 });
multi(tag({ text: 'INGLATERRA\n1815', big: true, off: [540, 330], from: milT - 0.1, to: despT - 0.15 }), 80);
multi(tag({ text: 'FELLING, 1812\n+90 MINEROS', big: true, off: [540, 330], from: explT2 - 0.1, to: c[13] - 0.1 }), 76);
multi(tag({ text: 'MANDÁSELO A ALGUIEN\nQUE SE RÍE\nDE LOS INVENTOS', big: true, off: [540, 360], from: VOZ + 0.05, to: END + 1 }), 68);

// ---------- sonidos ----------
sfx(0.05, 'hiss', 0.3); sfx(colT + 0.2, 'clang', 0.45);
sfx(volarT - 0.6, 'riser_to', 0.8); sfx(BOOM, 'boom', 0.8); sfx(BOOM + 0.2, 'thud', 0.5);
sfx(rieT, 'pop', 0.4);
sfx(juntaT, 'hiss', 0.3);
sfx(DROP, 'tap', 0.5); sfx(IGN, 'puff', 0.6);
sfx(peroT, 'riser_to', 1); sfx(peroT, 'boom', 0.35); sfx(nadaT + 0.35, 'clang', 0.5);
sfx(azulT, 'pop', 0.5);
sfx(corrT, 'whoosh', 0.6); sfx(pasabaT, 'puff', 0.5);
sfx(abrT, 'tap', 0.6); sfx(pipaT, 'hiss', 0.3);
sfx(robaT, 'hiss', 0.3);
sfx(esT, 'riser_to', 1); sfx(esT, 'boom', 0.35);
sfx(milT, 'boom', 0.3);
sfx(ganT, 'pop', 0.5);

// ---------- cuadro ----------
const shake = V(0, 0, 0);
k.follow(t => T.hm);
k.run(t => {
  poseBoss(t); poseMate(t); poseMiner(t); poseOld(t); poseSurface(t); poseMineFx(t); poseWorkshopFx(t); poseExplain(t);
  if (t >= c[9] && t < c[10]) poseMiner(t);                                           // ya sabe dónde está la cabeza del compañero
  if (scene.userData.towerWheel) scene.userData.towerWheel.rotation.z = -t * 1.5;
  // signos
  k.glyphAt(qMiner, T.hm, 0.48, 0.45, sc(t, c[3], c[4]) ? popIn(t, olorT - 0.1, juntaT + 0.2) : 0, 0.12 * Math.sin(t * 6));
  k.glyphAt(qBoss, T.hb, -0.5, 0.45, sc(t, c[2], c[3]) ? popIn(t, burlaT, c[3]) : 0, 0.12 * Math.sin(t * 6));
  ha.forEach((m, i) => { const u = ((t - rieT) * 1.4 + i / 3) % 1; k.glyphAt(m, T.hb, [-0.5, 0.5, -0.45][i], 0.25 + 0.3 * u, sc(t, rieT, c[3]) ? Math.sin(PI * u) : 0, 0.2 * Math.sin(t * 5 + i)); });
  k.glyphAt(bangBoss, T.hb, -0.5, 0.42, sc(t, c[4], c[7]) ? popIn(t, IGN + 0.05, afueraT) : 0, 0.1 * Math.sin(t * 7));
  k.glyphAt(bangMiner, T.hm, 0.5, 0.42, sc(t, c[7], c[10]) ? Math.max(popIn(t, azulT + 0.1, c[8]), popIn(t, pasabaT, c[9] - 0.1), popIn(t, abrT + 0.1, c[10])) : 0, 0.1 * Math.sin(t * 7));
  k.glyphAt(okMark, T.b.set(HX - 0.35, 1.55, 0.3), 0, 0, sc(t, c[11], c[12]) ? popIn(t, aireT + 0.2, c[12]) : 0);
  k.glyphAt(noMark, T.b.set(HX - 0.4, 0.98, 0.35), 0, 0, sc(t, c[11], c[12]) ? popIn(t, fuego3T + 0.15, c[12]) : 0);
  sparks.forEach((m, i) => { const kk = sc(t, c[13], END + 1) ? popIn(t, ganT, END + 2) : 0; k.glyphAt(m, T.lamp, [-0.3, 0.32, -0.25, 0.28, 0.02][i], [0.1, 0.15, -0.15, -0.12, 0.38][i], Math.max(kk * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)), 0), t * 1.5 + i); });
  sweat.forEach((m, i) => { const on = sc(t, IGN + 0.2, afueraT), u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(T.hb.x + s * (0.3 + 0.25 * u), T.hb.y + 0.22 + 0.3 * u - 0.6 * u * u, T.hb.z + 0.25); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  puffA(t, c[7] + 0.1, MX - 2.2, 0.1, -1); puffB(t, BOOM + 0.15, GX - 0.3, 0.2, 1);
  // temblor de la explosión
  const a = t > BOOM && t < BOOM + 0.7 ? 0.05 * (1 - lin(t, BOOM, BOOM + 0.7)) : 0;
  scene.position.set(a * Math.sin(t * 61), a * Math.sin(t * 47), 0);
});
