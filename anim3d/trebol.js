// Episodio: el trébol con moho que terminó en remedio (canal Misterios en 60 Segundos, lote 5, variante control).
// Decorados lado a lado en x: RUTA (0: la camioneta en la nieve, la oficina cerrada en OX), CAMPO (FX: el vecino,
// el establo, el corral de 22 vacas, el granero, la carga), LABORATORIO (LX: pasillo, mesa, balanza, alambiques,
// estante de veneno, lámina del corazón), MICRO (MX: la molécula, el moho, los glóbulos; y el rincón del nene con la
// curita), DESPACHO (WX: bandera, pastillero, 1955).
// Animales muertos: nunca se ven; la vaca va tapada con una lona. Las 21 del corral se apagan a gris.
//
// LISTA DE TOMAS (cambio cada ~1-1,5 s; 7 cortes; [E] = qué suma cada eslabón)
//  -0,6 viaje (ya en marcha en el cuadro 0): la camioneta patina en la ruta nevada, la cámara la pasa de frente a costado
//  2,45 la lona con la vaca en la caja; 3,55 el tarro (cartel "+200 KM" desde 2,6)
//  4,76 el tarro: pozo, salta la tapa y la sangre se mueve líquida   [E] el enigma
//  5,6  el granjero mira para atrás desde la cabina
//  6,75 CORTE campo: el vecino se ríe en la tranquera; 7,7 primer plano JA JA; 8,9 señala las vacas
//  9,85 el establo: la vaca con un raspón que gotea; 11,0 viaje a la pata; 12,0 la vaca y el granjero   [E] el peligro
// 13,16 el corral de 22 vacas; 14,5 se van apagando; 15,3 la pizarra "22" + "21 MURIERON"; 16,2 el granjero   [E] 22 -> 1
// 17,0  el granero: el veterinario huele un fardo; 18,1 frunce la nariz; 18,75 el moho crece en el fardo   [E] sospecha
// 20,06 la carga: rampa, la lona sube; 22,55 la vaca adentro; 23,35 el tarro; 24,0 el fardo   [E] carga todo
// 25,21 CORTE ruta: la camioneta llega; 26,1 la oficina; 26,75 la puerta "CERRADO"; 27,7 golpea; 28,3 el cartel   [E] cerrado
// 29,05 CORTE pasillo de la universidad (viaje); 31,0 el químico abre   [E] el químico
// 32,05 la mesa: mira el tarro; 33,0 niega; 34,4 señala el fardo; 35,2 el granjero triste
// 36,2  de noche, solo con el tarro bajo la lámpara; 37,35 "?"; 38,85 "!" y la lupa; 39,65 el fardo   [E] le cambia el rumbo
// 40,5  el laboratorio crece; 41,5 el almanaque 1933 -> 1939; 42,55 alambiques; 43,35 la balanza "6 mg"; 44,25 el frasquito
// 45,17 CORTE micro: la molécula del trébol; 46,45 el moho la toca; 47,2 se vuelve roja; 48,1 entra en la sangre;
// 48,9  la herida no se tapa; 50,0 -> 51,2 viaje al nene: la curita sin pegamento se cae; 52,55 cara del nene   [E] analogía
// 53,55 CORTE laboratorio: cajas de veneno para ratas; 54,4 la caja; 55,5 el ayudante apila
// 56,75 el gotero en el vaso; 57,65 la lámina del corazón: se destapa la arteria; 58,6 de cerca; 59,5 el químico
// 60,37 CORTE despacho: bandera, pastillero (cartel "1955" desde 61); 62,4 el frasco; 63,4 el sillón vacío
// 64,91 CORTE campo: el vecino lee el diario, boca abierta; 66,0 se abre: la camioneta pasa en la nieve (loop)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';

const k = await setup('trebol', { sky: [[0, '#6c7c9a'], [0.55, '#b4c0d4'], [1, '#e9eef5']], light: { ambient: 1.65, sun: 1.85 } });
const { scene, c, at, END, sfx, tag } = k;
const OX = 30, FX = 70, LX = 130, MX = 180, WX = 230;
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), hg: v3(), hv: v3(), hq: v3(), hn: v3(), hd: v3(), hvt: v3() };
const easeOut = x => 1 - (1 - clamp01(x)) ** 2;

// ---------- tiempos ----------
const vacaT = at('vaca'), tarroT = at('tarro'), seguiaT = at('seguia');
const rieT = at('rie', c[2]), paraT = at('para', c[2]), vendeT = at('vende', c[2]);
const desangT = at('desangraban', c[3]), corteT = at('corte', c[3]);
const veintidosT = at('veintidos', c[4]), murieronT = at('murieron', c[4]), veintiunaT = at('veintiuna', c[4]);
const vetT = at('veterinarios', c[5]), sospT = at('sospechaban', c[5]), trebolT = at('trebol', c[5]), mohoT = at('moho', c[5]);
const cargaT = at('carga', c[6]), vaca6T = at('vaca', c[6]), sangre6T = at('sangre', c[6]), fardoT = at('fardo', c[6]);
const sabadoT = at('sabado', c[7]), oficinaT = at('oficina', c[7]), estadoT = at('estado', c[7]), cerradaT = at('cerrada', c[7]);
const quimicoT = at('quimico', c[8]);
const curaT = at('cura', c[9]), pastoT = at('pasto', c[9]), transfT = at('transfusiones', c[9]);
const coagulaT = at('coagula', c[10]), poneT = at('pone', c[10]), trebol10T = at('trebol', c[10]);
const anosT = at('anos', c[11]), mgT = at('miligramos', c[11]), polvoT = at('polvo', c[11]);
const moho12T = at('moho', c[12]), transfoT = at('transforma', c[12]), sustT = at('sustancia', c[12]), coagT = at('coagular', c[12]);
const curitaT = at('curita', c[13]), heridaT = at('herida', c[13]);
const fuerteT = at('fuerte', c[14]), venenoT = at('veneno', c[14]);
const dosisT = at('dosis', c[15]), evitaT = at('evita', c[15]), coagulosT = at('coagulos', c[15]);
const infartoT = at('infarto', c[16]), presT = at('presidente', c[16]);
const remedioT = at('remedio', c[17]);

// =====================================================================================
// piezas reutilizables
// =====================================================================================
/** Vaca de caricatura mirando a +x. Devuelve { g, mat, legs }. */
function makeCow(parent, { body = 0xf4f1e8, spots = 0x2b2620, s = 1 } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const mat = flat(body);
  const torso = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.62, 8, 20), mat), 0.022); torso.rotation.z = PI / 2; torso.position.y = 0.86; g.add(torso);
  const legs = [];
  for (const [x, z] of [[0.38, 0.17], [0.38, -0.17], [-0.38, 0.17], [-0.38, -0.17]]) {
    const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.6, 10), mat), 0.016); l.position.set(x, 0.33, z); g.add(l); legs.push(l);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.075, 0.08, 10), INK); h.position.set(x, 0.04, z); g.add(h);
  }
  if (spots !== null) for (const [x, y, r] of [[-0.25, 0.95, 0.14], [0.12, 0.8, 0.11], [0.33, 1.0, 0.08], [-0.45, 0.78, 0.09]]) for (const sd of [1, -1]) {
    const sp = new THREE.Mesh(new THREE.CircleGeometry(r, 16), basic(spots)); sp.position.set(x, y, sd * 0.323); if (sd < 0) sp.rotation.y = PI; g.add(sp);
  }
  const head = new THREE.Group(); head.position.set(0.74, 1.1, 0); g.add(head);
  head.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), mat), 0.02)); head.children[0].scale.set(1.05, 1, 0.92);
  const snout = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 12), flat(0xf2a7a0)), 0.016); snout.scale.set(0.8, 0.72, 1.05); snout.position.set(0.17, -0.08, 0); head.add(snout);
  for (const sd of [-1, 1]) {
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), INK); n.position.set(0.28, -0.07, sd * 0.06); head.add(n);
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), basic(0xffffff)); ew.position.set(0.12, 0.08, sd * 0.15); head.add(ew);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), INK); ep.position.set(0.155, 0.085, sd * 0.175); head.add(ep);
    const ear = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), mat), 0.012); ear.scale.set(0.6, 0.45, 1.2); ear.position.set(-0.05, 0.13, sd * 0.24); head.add(ear);
    const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.04, 8), basic(0xd9c9a0)); stub.position.set(-0.02, 0.21, sd * 0.11); head.add(stub);
  }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.45, 6), INK); tail.position.set(-0.66, 0.78, 0); tail.rotation.z = -0.25; g.add(tail);
  return { g, mat, head, legs, tail };
}
/** Tarro de leche con sangre adentro (la boca abierta muestra el líquido). Origen en la base. */
function makeTarro(parent) {
  const g = new THREE.Group(); parent.add(g);
  const M = flat(0xc9ced6);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.36, 22), M), 0.014); b.position.y = 0.18; g.add(b);
  const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.15, 0.1, 22), M), 0.012); sh.position.y = 0.41; g.add(sh);
  const nk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 22, 1, true), flat(0xc9ced6, { side: THREE.DoubleSide })), 0.012); nk.position.y = 0.5; g.add(nk);
  for (const y of [0.06, 0.3]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.008, 6, 26), basic(0x8f96a3)); r.rotation.x = PI / 2; r.position.y = y; g.add(r); }
  for (const sd of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 14, PI), INK); h.position.set(sd * 0.15, 0.4, 0); h.rotation.y = PI / 2; h.rotation.x = sd > 0 ? 0 : PI; h.rotation.z = sd * PI / 2; g.add(h); }
  const liq = new THREE.Group(); liq.position.y = 0.515; g.add(liq);
  const lm = new THREE.Mesh(new THREE.CircleGeometry(0.082, 22), basic(0x9a1424)); lm.rotation.x = -PI / 2; liq.add(lm);
  const hl = new THREE.Mesh(new THREE.CircleGeometry(0.022, 10), basic(0xd8505a)); hl.rotation.x = -PI / 2; hl.position.set(-0.03, 0.002, -0.02); liq.add(hl);
  const lid = new THREE.Group(); scene.add(lid);
  { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 20), M), 0.01); lid.add(l); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), INK); kn.position.y = 0.03; lid.add(kn); }
  return { g, liq, lid, hl };
}
/** Fardo de trébol con moho (las manchas crecen con mold 0..1). */
function makeFardo(parent, w = 0.55, h = 0.34, d = 0.38) {
  const g = new THREE.Group(); parent.add(g);
  block(g, 0xd9b85a, -w / 2, w / 2, 0, h, d / 2, -d / 2, 0.012);
  const face = picture(g, w * 0.98, h * 0.96, 0, h / 2, d / 2 + 0.004, (q, W, H) => {
    q.fillStyle = '#d9b85a'; q.fillRect(0, 0, W, H); q.strokeStyle = '#b8953f'; q.lineWidth = 3;
    for (let i = 0; i < 40; i++) { const x = (i * 37) % W, y = (i * 53) % H; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 22, y + 4); q.stroke(); }
    for (const [x, y] of [[0.2, 0.3], [0.7, 0.6], [0.45, 0.75], [0.85, 0.25]]) { q.fillStyle = '#4f9a45'; for (const [dx, dy] of [[-6, 0], [6, 0], [0, -7]]) { q.beginPath(); q.arc(x * W + dx, y * H + dy, 6, 0, 7); q.fill(); } q.fillStyle = '#f4f1e8'; q.beginPath(); q.arc(x * W, y * H + 10, 4, 0, 7); q.fill(); }
    q.strokeStyle = '#7a4b2a'; q.lineWidth = 6; for (const x of [0.3, 0.7]) { q.beginPath(); q.moveTo(x * W, 0); q.lineTo(x * W, H); q.stroke(); }
  }, 256);
  const molds = [];
  for (const [x, y, r] of [[-0.16, 0.22, 0.07], [0.1, 0.12, 0.055], [0.19, 0.25, 0.045], [-0.03, 0.27, 0.04], [-0.2, 0.08, 0.04]]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r * w / 0.55, 14), basic(0x5d7a3a)); m.position.set(x * w / 0.55, y * h / 0.34, d / 2 + 0.008); g.add(m);
    const m2 = new THREE.Mesh(new THREE.CircleGeometry(r * 0.55 * w / 0.55, 12), basic(0x8fae5a)); m2.position.set(x * w / 0.55 + 0.01, y * h / 0.34 + 0.008, d / 2 + 0.01); g.add(m2);
    molds.push(m, m2);
  }
  return { g, face, setMold: kk => molds.forEach(m => { m.scale.setScalar(Math.max(kk, 0.001)); m.visible = kk > 0.02; }) };
}
/** Signo "!" / "?" / "JA" etc. */
const G = (txt, col = '#ffd23a', s = 0.34) => k.glyph(txt, col, s);

// =====================================================================================
// RUTA (x = 0 ... 34): ruta nevada, pinos, alambrado, la oficina en OX
// =====================================================================================
k.plane(scene, 0xf1f4f9, 90, 40, 12, 0.0, -6, true);
k.plane(scene, 0xc7cfdb, 90, 2.6, 12, 0.003, 0.15, true);
for (const z of [-0.35, 0.65]) k.plane(scene, 0x9aa4b4, 90, 0.12, 12, 0.006, z, true);
for (let i = 0; i < 60; i++) k.plane(scene, 0xe2e8f0, 0.9, 0.05, -28 + i * 1.6, 0.007, 0.15 + 0.6 * Math.sin(i * 1.7), true);
hills(scene, 10, -22, [[-26, 9, 0xdde5ef], [-8, 10, 0xcfd9e6], [10, 9, 0xdde5ef], [28, 10.5, 0xcfd9e6], [46, 9, 0xdde5ef]]);
const snowTree = (x, z, h = 2.2) => { const g = k.tree(x, z, { h, pine: true, leaf: 0x2f6b4f }); const cap = outlined(new THREE.Mesh(new THREE.ConeGeometry(h * 0.16, h * 0.22, 10), flat(0xffffff)), 0.012); cap.position.y = h * 0.95; g.add(cap); return g; };
for (let i = 0; i < 18; i++) snowTree(-24 + i * 3.4, -4.2 - (i % 3) * 1.3, 2 + (i % 2) * 0.7);
for (let i = 0; i < 40; i++) block(scene, 0x7a5a3a, -26 + i * 1.5 - 0.04, -26 + i * 1.5 + 0.04, 0, 0.75, -1.65, -1.73, 0.01);
for (const y of [0.45, 0.68]) k.plane(scene, 0x4f4a48, 60, 0.02, 4, y, -1.69);
for (const [x, y, s] of [[-12, 7.5, 1.3], [-2, 8.5, 1.1], [8, 7.8, 1.4], [18, 9, 1.2], [28, 8.2, 1.3], [38, 9, 1.1]]) { const cl = k.cloud(x, y, -14, s); cl.children.forEach(m => { m.material = basic(0xdde3ec); }); }
// la oficina del veterinario del estado
surface(scene, tex.bricks({ base: '#b9785a', mortar: '#8f5a44', seed: 4 }, 3, 2), 7, 3.4, OX, 1.7, -2.3);
block(scene, 0xffffff, OX - 3.7, OX + 3.7, 3.4, 3.62, -2.0, -2.6, 0.016);
block(scene, 0x6d7890, OX - 3.6, OX + 3.6, 3.62, 3.8, -2.1, -2.5, 0.016);
block(scene, 0x6b4a2a, OX - 0.5, OX + 0.5, 0, 2.15, -2.22, -2.3, 0.016);
{ const kn = new THREE.Mesh(new THREE.CircleGeometry(0.04, 10), basic(0xffd23a)); kn.position.set(OX + 0.35, 1.05, -2.21); scene.add(kn); }
for (const sd of [-1, 1]) { picture(scene, 1.1, 0.95, OX + sd * 2.0, 1.6, -2.28, (q, W, H) => { q.fillStyle = '#2b3550'; q.fillRect(0, 0, W, H); q.fillStyle = '#4a5a80'; q.fillRect(14, 14, W / 2 - 18, H - 28); q.fillRect(W / 2 + 4, 14, W / 2 - 18, H - 28); q.strokeStyle = '#f4f1e8'; q.lineWidth = 12; q.strokeRect(6, 6, W - 12, H - 12); }, 256);
  block(scene, 0xffffff, OX + sd * 2.0 - 0.62, OX + sd * 2.0 + 0.62, 1.08, 1.14, -2.18, -2.32, 0.01); }
const vetSign = k.sign('VETERINARIO', 1.5, 0.26, { bg: '#f4f1e8', fg: '#2b3550' }); vetSign.position.set(OX, 2.75, -2.27); scene.add(vetSign);
const sabSign = k.sign('SÁBADO', 0.62, 0.17, { bg: '#ffffff', fg: '#2b3550' }); sabSign.position.set(OX, 2.3, -2.2); scene.add(sabSign);
const cerrado = new THREE.Group(); cerrado.position.set(OX, 1.72, -2.17); scene.add(cerrado);
{ const s = k.sign('CERRADO', 0.62, 0.22, { bg: '#ffffff', fg: '#d6302a' }); s.position.y = -0.17; cerrado.add(s); k.stroke(cerrado, [[-0.2, -0.06], [0, 0.02], [0.2, -0.06]], 0.012, false, -0.003); }
k.tree(OX + 4.5, -2.6, { h: 2.4, pine: true, leaf: 0x2f6b4f });
{ const lp = new THREE.Group(); lp.position.set(OX - 3.0, 0, -1.4); scene.add(lp); block(lp, 0x2b2f3a, -0.04, 0.04, 0, 2.4, 0.04, -0.04, 0.012); const gl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), flat(0xfff1b0)), 0.012); gl.position.y = 2.5; lp.add(gl); }

// ---------- la camioneta (mira a +x) ----------
const truck = new THREE.Group(); scene.add(truck);
const TR_C = 0x3f6e5a;
block(truck, 0x2b2f3a, -1.9, 1.95, 0.42, 0.58, 0.6, -0.6, 0.014);
block(truck, TR_C, 1.0, 2.0, 0.58, 1.15, 0.48, -0.48, 0.018);
{ const gr = picture(truck, 0.86, 0.5, 2.005, 0.86, 0, (q, W, H) => { q.fillStyle = '#b9bec8'; q.fillRect(0, 0, W, H); q.fillStyle = '#2b2f3a'; for (let i = 0; i < 9; i++) q.fillRect(14 + i * 26, 14, 12, H - 28); q.strokeStyle = '#1e1428'; q.lineWidth = 10; q.strokeRect(5, 5, W - 10, H - 10); }, 256); gr.rotation.y = PI / 2; }
for (const sd of [-1, 1]) { const hlm = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), flat(0xfff1b0)), 0.012); hlm.position.set(2.02, 1.02, sd * 0.36); truck.add(hlm); }
block(truck, TR_C, 0.1, 1.0, 0.58, 1.06, 0.62, -0.62, 0.018);
block(truck, TR_C, 0.0, 0.12, 0.58, 1.9, 0.62, -0.62, 0.016);
block(truck, TR_C, -0.02, 1.06, 1.84, 1.95, 0.64, -0.64, 0.016);
block(truck, TR_C, 0.96, 1.04, 1.06, 1.86, 0.62, 0.54, 0.01); block(truck, TR_C, 0.96, 1.04, 1.06, 1.86, -0.54, -0.62, 0.01);
{ const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.74), new THREE.MeshBasicMaterial({ color: 0xbfe0f0, transparent: true, opacity: 0.25, depthWrite: false })); ws.rotation.y = PI / 2; ws.position.set(1.0, 1.46, 0); truck.add(ws); }
const steer = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 22), flat(0x23262d)), 0.008); steer.rotation.y = PI / 2 - 0.5; steer.position.set(0.82, 1.18, 0.22); truck.add(steer);
k.plane(truck, 0xffd23a, 0.7, 0.06, 0.55, 0.85, 0.625);
block(truck, 0x5d4632, -1.9, 0.0, 0.58, 0.66, 0.6, -0.6, 0.012);
for (const sd of [-1, 1]) block(truck, TR_C, -1.9, 0.0, 0.66, 0.98, sd * 0.62, sd * 0.56, 0.014);
block(truck, TR_C, -1.95, -1.88, 0.58, 0.98, 0.62, -0.62, 0.014);
const wheels = [];
for (const x of [1.42, -1.2]) {
  for (const z of [0.64, -0.64]) wheels.push(k.wheel(truck, x, 0.36, z, 0.36));
  block(truck, 0x23262d, x - 0.48, x + 0.48, 0.74, 0.84, 0.74, 0.5, 0.012);
}
block(truck, 0x23262d, 0.0, 1.0, 0.32, 0.38, 0.72, 0.6, 0.01);
block(truck, 0x2b2f3a, 0.04, 1.02, 0.1, 0.6, 0.56, -0.56, 0.01);                 // bajo la cabina (tapa las piernas del chofer)
// carga: la lona (la vaca, tapada), el fardo
const lona = new THREE.Group(); truck.add(lona);
{ const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 22, 12, 0, PI * 2, 0, PI / 2), flat(0x8a6a3a)), 0.02); l.scale.set(1.55, 0.95, 0.95); lona.add(l);
  for (const x of [-0.35, 0.35]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.012, 6, 24, PI), INK); r.rotation.y = PI / 2; r.position.x = x; r.scale.set(1, 0.98, 1); lona.add(r); } }
const LONA0 = V(-1.0, 0.66, -0.08);
const fardo = makeFardo(scene);
const tarro = makeTarro(scene);
const driverHand = v3();

// =====================================================================================
// CAMPO (FX): tranquera, establo, corral, granero, rampa
// =====================================================================================
k.plane(scene, 0xf1f4f9, 70, 30, FX + 12, 0.0, -6, true);
for (let i = 0; i < 30; i++) k.plane(scene, 0xe3e9f1, 1.2, 0.05, FX - 12 + i * 1.4, 0.004, 1.5 + 1.2 * Math.sin(i * 2.3), true);
k.plane(scene, 0xc7cfdb, 60, 1.8, FX + 10, 0.003, -4.5, true);
hills(scene, FX + 8, -20, [[-22, 9, 0xdde5ef], [-6, 10, 0xcfd9e6], [12, 9, 0xdde5ef], [28, 10, 0xcfd9e6], [44, 9, 0xdde5ef]]);
for (let i = 0; i < 14; i++) snowTree(FX - 14 + i * 3.6, -7.5 - (i % 3), 2.2 + (i % 2) * 0.6);
for (const [x, y, s] of [[-8, 7.5, 1.3], [4, 8.5, 1.2], [16, 7.8, 1.3], [28, 8.6, 1.1]]) { const cl = k.cloud(FX + x, y, -14, s); cl.children.forEach(m => { m.material = basic(0xdde3ec); }); }
// tranquera
for (const x of [-2.15, -0.5]) block(scene, 0x7a5a3a, FX + x - 0.07, FX + x + 0.07, 0, 1.25, -0.6, -0.74, 0.012);
for (const y of [0.35, 0.65, 0.95]) block(scene, 0xa87a4a, FX - 2.1, FX - 0.55, y - 0.05, y + 0.05, -0.62, -0.7, 0.01);
{ const d = k.poly(scene, [[FX - 2.1, 0.32], [FX - 2.02, 0.28], [FX - 0.58, 0.96], [FX - 0.66, 1.0]], 0xa87a4a, 0.02); d.position.z = -0.6; }
for (let i = 0; i < 6; i++) block(scene, 0x7a5a3a, FX - 8 + i * 1.2 - 0.05, FX - 8 + i * 1.2 + 0.05, 0, 0.9, -0.62, -0.72, 0.01);
for (const y of [0.4, 0.75]) block(scene, 0xa87a4a, FX - 8.2, FX - 2.2, y - 0.03, y + 0.03, -0.64, -0.7, 0.008);
// establo (rojo, puerta abierta)
block(scene, 0xb8443a, FX + 1.2, FX + 4.8, 0, 2.6, -0.9, -3.2, 0.02);
{ const rf = k.poly(scene, [[FX + 1.0, 2.6], [FX + 3.0, 3.8], [FX + 5.0, 2.6]], 0xb8443a, 0.04); rf.position.z = -0.89;
  const sn = k.poly(scene, [[FX + 0.9, 2.62], [FX + 3.0, 3.92], [FX + 5.1, 2.62], [FX + 5.1, 2.75], [FX + 3.0, 4.05], [FX + 0.9, 2.75]], 0xffffff, 0.03); sn.position.z = -0.87;
  k.plane(scene, 0x3a2420, 1.7, 2.0, FX + 3.0, 1.0, -0.885);
  for (const sd of [-1, 1]) { const st = k.poly(scene, [[FX + 3 + sd * 0.85, 0], [FX + 3 + sd * 0.85, 2.0], [FX + 3 + sd * 0.8, 2.0], [FX + 3 + sd * 0.8, 0]], 0xffffff, 0.02); st.position.z = -0.884; }
  k.stroke(scene, [[FX + 2.15, 0], [FX + 3.85, 2.0]], 0.07, false, -0.88); k.stroke(scene, [[FX + 3.85, 0], [FX + 2.15, 2.0]], 0.07, false, -0.88);
  picture(scene, 0.6, 0.6, FX + 3.0, 2.95, -0.88, (q, W, H) => { q.fillStyle = '#ffffff'; q.beginPath(); q.arc(W / 2, H / 2, W / 2 - 4, 0, 7); q.fill(); q.fillStyle = '#3a2420'; q.beginPath(); q.arc(W / 2, H / 2, W / 2 - 30, 0, 7); q.fill(); }, 128); }
const cow = makeCow(scene); cow.g.position.set(FX + 3.0, 0, -0.1); cow.g.rotation.y = -0.55;
const drops = Array.from({ length: 3 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), flat(0xb01e2e)), 0.006); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const scrape = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.024), basic(0xb01e2e)); scrape.rotation.z = 0.5; scene.add(scrape);
// corral con 22 vacas
const CR = FX + 8.2;
for (let i = 0; i < 9; i++) block(scene, 0x7a5a3a, CR - 3 + i * 0.75 - 0.05, CR - 3 + i * 0.75 + 0.05, 0, 0.85, 0.95, 0.85, 0.01);
for (const y of [0.4, 0.72]) block(scene, 0xa87a4a, CR - 3.1, CR + 3.1, y - 0.035, y + 0.035, 0.97, 0.9, 0.008);
for (const y of [0.4, 0.72]) block(scene, 0xa87a4a, CR - 3.1, CR + 3.1, y - 0.035, y + 0.035, -2.3, -2.37, 0.008);
const herd = [];
for (let i = 0; i < 22; i++) {
  const col = i % 6, row = Math.floor(i / 6);
  const cw = makeCow(scene, { body: 0x9a6a3a, spots: 0xf4f1e8, s: 0.42 }); cw.g.position.set(CR - 2.45 + col * 0.95 + (row % 2) * 0.3, 0, -1.85 + row * 0.62); cw.g.rotation.y = -0.5 + 0.25 * Math.sin(i * 2.1);
  herd.push(cw);
}
const herdOrder = herd.map((_, i) => i).sort((a, b) => Math.sin(a * 12.9898) - Math.sin(b * 12.9898));
const SURV = herdOrder[herdOrder.length - 1];
const GRAY = new THREE.Color(0x7d8590);
const board = new THREE.Group(); board.position.set(FX + 5.0, 0, 1.15); scene.add(board);
{ block(board, 0x7a5a3a, -0.04, 0.04, 0, 1.0, 0.04, -0.04, 0.01); block(board, 0x5d4632, -0.42, 0.42, 0.95, 1.65, 0.05, -0.02, 0.014);
  const s = k.sign('22', 0.72, 0.5, { bg: '#2f4a3a', fg: '#ffffff' }); s.position.set(0, 1.3, 0.06); board.add(s); }
const died = k.sign('21 MURIERON', 0.7, 0.17, { bg: '#ffffff', fg: '#d6302a' }); died.position.set(0, 0.8, 0.08); board.add(died);
// granero con fardos
const GX = FX + 16.2;
for (const x of [-1.6, 1.6]) for (const z of [-1.9, 0.2]) block(scene, 0x7a5a3a, GX + x - 0.06, GX + x + 0.06, 0, 2.4, z + 0.06, z - 0.06, 0.012);
block(scene, 0x8a6a4a, GX - 1.9, GX + 1.9, 2.4, 2.55, 0.45, -2.2, 0.016); block(scene, 0xffffff, GX - 1.95, GX + 1.95, 2.55, 2.68, 0.5, -2.25, 0.014);
const stack = [];
for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const f = makeFardo(scene); f.g.position.set(GX - 0.9 + i * 0.6 + r * 0.3, r * 0.34, -1.3); stack.push(f); }
const bale = makeFardo(scene, 0.62, 0.38, 0.42); bale.g.position.set(GX + 0.35, 0, 0.35);
// rampa de la camioneta en el campo
const TFX = FX + 23;
const ramp = new THREE.Group(); scene.add(ramp);
{ const rp = block(ramp, 0xa87a4a, 0, 1.4, -0.03, 0.03, 0.35, -0.35, 0.012); for (let i = 0; i < 6; i++) k.plane(ramp, 0x7a5a3a, 0.03, 0.7, 0.12 + i * 0.22, 0.035, 0, true).rotation.z = PI / 2; }
ramp.position.set(TFX - 1.9 - 1.3, 0.04, -0.05); ramp.rotation.z = Math.atan2(0.62, 1.3);
const bundle = new THREE.Group(); scene.add(bundle);
{ const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 22, 12, 0, PI * 2, 0, PI / 2), flat(0x8a6a3a)), 0.02); l.scale.set(1.55, 0.95, 0.95); bundle.add(l);
  for (const x of [-0.35, 0.35]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.012, 6, 24, PI), INK); r.rotation.y = PI / 2; r.position.x = x; bundle.add(r); } }
const newspaper = new THREE.Group(); scene.add(newspaper);
{ const p = picture(newspaper, 0.62, 0.44, 0, 0, 0, (q, W, H) => { q.fillStyle = '#f4f1e8'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(3, 3, W - 6, H - 6);
  q.fillStyle = '#1e1428'; q.font = '800 40px Montserrat'; q.textAlign = 'center'; q.fillText('¡REMEDIO!', W / 2, 52);
  q.fillStyle = '#9aa0a8'; for (let i = 0; i < 5; i++) q.fillRect(130, 80 + i * 16, W - 150, 7);
  q.fillStyle = '#d9b85a'; q.fillRect(20, 76, 96, 80); q.fillStyle = '#4f9a45'; for (const [x, y] of [[50, 104], [68, 104], [59, 90]]) { q.beginPath(); q.arc(x, y, 11, 0, 7); q.fill(); } q.fillStyle = '#4f9a45'; q.fillRect(57, 110, 4, 34); }, 256);
  p.material.side = THREE.DoubleSide; }

// =====================================================================================
// LABORATORIO (LX): pasillo a la izquierda, laboratorio a la derecha
// =====================================================================================
surface(scene, tex.tiles({ base: '#d9d4c4', line: '#b5ae99', n: 4, seed: 9 }, 18, 6), 22, 7, LX - 1, 0.001, 1.0, true);
surface(scene, tex.tiles({ base: '#cfe0d8', line: '#a9c4b8', n: 4, seed: 11 }, 10, 3), 10, 3.6, LX + 2.0, 1.8, -2.25);
k.plane(scene, 0x8fb3a3, 10, 0.12, LX + 2.0, 1.0, -2.24);
surface(scene, tex.tiles({ base: '#e6e0cc', line: '#c4bca2', n: 3, seed: 12 }, 10, 3), 9, 3.6, LX - 7.1, 1.8, -1.55);
k.plane(scene, 0x8a7a5a, 9, 0.9, LX - 7.1, 0.45, -1.54);
const doorsP = [];
for (const x of [-9.6, -7.6, -5.6]) { block(scene, 0x7a5a3a, LX + x - 0.45, LX + x + 0.45, 0, 2.1, -1.5, -1.55, 0.014); const g = picture(scene, 0.55, 0.5, LX + x, 1.55, -1.49, (q, W, H) => { q.fillStyle = '#cfe0ea'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 10; q.strokeRect(5, 5, W - 10, H - 10); }, 128); doorsP.push(g); }
const labDoor = new THREE.Group(); labDoor.position.set(LX - 3.65, 0, -1.48); scene.add(labDoor);
{ block(labDoor, 0x7a5a3a, 0, 0.9, 0, 2.1, 0.03, -0.03, 0.014); const g = picture(labDoor, 0.55, 0.45, 0.45, 1.55, 0.035, (q, W, H) => { q.fillStyle = '#cfe0ea'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 10; q.strokeRect(5, 5, W - 10, H - 10); }, 128);
  const kn = new THREE.Mesh(new THREE.CircleGeometry(0.04, 10), basic(0xffd23a)); kn.position.set(0.78, 1.02, 0.04); labDoor.add(kn); }
k.plane(scene, 0x2b2620, 0.9, 2.1, LX - 3.2, 1.05, -1.56);
const labSign = k.sign('LABORATORIO', 1.1, 0.2, { bg: '#ffffff', fg: '#2b3550' }); labSign.position.set(LX - 3.2, 2.35, -1.5); scene.add(labSign);
for (const x of [-9, -6.5, -4]) { const lmp = new THREE.Mesh(new THREE.CircleGeometry(0.18, 16), basic(0xfff3c4)); lmp.position.set(LX + x, 3.1, -1.5); scene.add(lmp); }
k.plane(scene, 0xe6e0cc, 0.1, 3.6, LX - 2.6, 1.8, -1.9).rotation.y = PI / 2;
// mesa de trabajo
const TBL = { x0: LX - 0.5, x1: LX + 2.85, y: 0.92 };
block(scene, 0xe6e1d3, TBL.x0, TBL.x1, 0.86, 0.94, 0.38, -0.38, 0.014);
block(scene, 0x5d6772, TBL.x0 + 0.05, TBL.x1 - 0.05, 0, 0.86, 0.32, -0.32, 0.014);
// ventana (día / noche), lámpara, almanaque, lámina del corazón
const winDay = picture(scene, 1.1, 1.0, LX + 1.8, 1.85, -2.22, (q, W, H) => { const gr = q.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8fb3d8'); gr.addColorStop(1, '#e6ebf2'); q.fillStyle = gr; q.fillRect(0, 0, W, H); q.fillStyle = '#ffffff'; q.fillRect(0, H * 0.75, W, H * 0.25); q.strokeStyle = '#f4f1e8'; q.lineWidth = 16; q.strokeRect(8, 8, W - 16, H - 16); q.beginPath(); q.moveTo(W / 2, 0); q.lineTo(W / 2, H); q.moveTo(0, H / 2); q.lineTo(W, H / 2); q.stroke(); q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(2, 2, W - 4, H - 4); }, 256);
const winNight = picture(scene, 1.1, 1.0, LX + 1.8, 1.85, -2.215, (q, W, H) => { q.fillStyle = '#1b2140'; q.fillRect(0, 0, W, H); q.fillStyle = '#fff6c8'; q.beginPath(); q.arc(W * 0.7, H * 0.28, 22, 0, 7); q.fill(); q.fillStyle = '#1b2140'; q.beginPath(); q.arc(W * 0.66, H * 0.25, 20, 0, 7); q.fill(); q.fillStyle = '#ffffff'; for (const [x, y] of [[0.2, 0.2], [0.35, 0.4], [0.15, 0.6], [0.85, 0.6], [0.5, 0.15]]) { q.fillRect(x * W, y * H, 4, 4); } q.fillStyle = '#c9d3e0'; q.fillRect(0, H * 0.75, W, H * 0.25); q.strokeStyle = '#3a3f4a'; q.lineWidth = 16; q.strokeRect(8, 8, W - 16, H - 16); q.beginPath(); q.moveTo(W / 2, 0); q.lineTo(W / 2, H); q.moveTo(0, H / 2); q.lineTo(W, H / 2); q.stroke(); q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(2, 2, W - 4, H - 4); }, 256);
const nightDim = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.6), new THREE.MeshBasicMaterial({ color: 0x1b2140, transparent: true, opacity: 0, depthWrite: false })); nightDim.position.set(LX + 2.0, 1.8, -2.2); scene.add(nightDim);
const LAMP = V(LX + 1.0, 2.55, -0.1);
k.stroke(scene, [[LAMP.x, 3.6], [LAMP.x, LAMP.y + 0.1]], 0.025, false, LAMP.z);
{ const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.22, 18, 1, true), flat(0x2f6b4f, { side: THREE.DoubleSide })), 0.012); sh.position.copy(LAMP); scene.add(sh); }
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), basic(0xfff3c4)); bulb.position.set(LAMP.x, LAMP.y - 0.1, LAMP.z); scene.add(bulb);
const beam = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.position.set(LAMP.x, LAMP.y - 0.85, LAMP.z); scene.add(beam);
const CAL = V(LX + 3.5, 1.95, -2.2);
block(scene, 0xffffff, CAL.x - 0.36, CAL.x + 0.36, CAL.y - 0.42, CAL.y + 0.42, CAL.z + 0.03, CAL.z, 0.012);
k.plane(scene, 0xd6302a, 0.72, 0.16, CAL.x, CAL.y + 0.34, CAL.z + 0.035);
const years = [1933, 1934, 1935, 1936, 1937, 1938, 1939].map(y => { const s = k.sign(String(y), 0.62, 0.32, { bg: '#ffffff', fg: '#1e1428' }); s.position.set(CAL.x, CAL.y - 0.05, CAL.z + 0.04); scene.add(s); return s; });
const tearPage = picture(scene, 0.62, 0.32, 0, 0, 0, (q, W, H) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 10; q.strokeRect(5, 5, W - 10, H - 10); }, 128);
const HB = V(LX - 0.3, 1.9, -2.2);
const heartBoard = picture(scene, 1.3, 1.1, HB.x, HB.y, HB.z + 0.02, (q, W, H) => {
  q.fillStyle = '#fffdf5'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.strokeRect(4, 4, W - 8, H - 8);
  q.fillStyle = '#e0505a'; q.beginPath(); q.moveTo(W * 0.42, H * 0.82); q.bezierCurveTo(W * 0.1, H * 0.55, W * 0.12, H * 0.2, W * 0.32, H * 0.2); q.bezierCurveTo(W * 0.4, H * 0.2, W * 0.42, H * 0.28, W * 0.42, H * 0.32);
  q.bezierCurveTo(W * 0.42, H * 0.28, W * 0.45, H * 0.2, W * 0.53, H * 0.2); q.bezierCurveTo(W * 0.72, H * 0.2, W * 0.74, H * 0.55, W * 0.42, H * 0.82); q.fill(); q.lineWidth = 7; q.stroke();
  q.strokeStyle = '#1e1428'; q.lineWidth = 26; q.lineCap = 'round'; q.beginPath(); q.moveTo(W * 0.48, H * 0.32); q.quadraticCurveTo(W * 0.7, H * 0.25, W * 0.88, H * 0.4); q.stroke();
  q.strokeStyle = '#f2b8b8'; q.lineWidth = 15; q.beginPath(); q.moveTo(W * 0.48, H * 0.32); q.quadraticCurveTo(W * 0.7, H * 0.25, W * 0.88, H * 0.4); q.stroke(); }, 512);
const ART = t => { const x0 = HB.x - 0.65 + 1.3 * 0.48, y0 = HB.y + 0.55 - 1.1 * 0.32, x2 = HB.x - 0.65 + 1.3 * 0.88, y2 = HB.y + 0.55 - 1.1 * 0.4, xc = HB.x - 0.65 + 1.3 * 0.7, yc = HB.y + 0.55 - 1.1 * 0.25;
  const u = clamp01(t); return [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * xc + u * u * x2, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * yc + u * u * y2]; };
const clot = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), flat(0x5a1420)), 0.008); clot.scale.set(1.3, 0.9, 0.4); { const [x, y] = ART(0.55); clot.position.set(x, y, HB.z + 0.05); } scene.add(clot);
const flowDots = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.022, 10), basic(0xd6302a)); m.visible = false; scene.add(m); return m; });
// balanza, vaso con gotero, alambiques, estante, cajas de veneno
const BAL = V(LX + 2.05, TBL.y, 0.05);
block(scene, 0x3a3f4a, BAL.x - 0.22, BAL.x + 0.22, BAL.y, BAL.y + 0.12, BAL.z + 0.18, BAL.z - 0.18, 0.012);
{ const pl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.015, 22), flat(0xc9ced6)), 0.008); pl.position.set(BAL.x, BAL.y + 0.14, BAL.z - 0.03); scene.add(pl); }
const disp = picture(scene, 0.3, 0.085, BAL.x, BAL.y + 0.06, BAL.z + 0.185, (q, W, H) => { q.fillStyle = '#1b2a20'; q.fillRect(0, 0, W, H); }, 128);
const mgSign = k.sign('6 mg', 0.26, 0.075, { bg: '#1b2a20', fg: '#7dff9a' }); mgSign.position.set(BAL.x, BAL.y + 0.06, BAL.z + 0.19); scene.add(mgSign);
const powder = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.03, 12), flat(0xffffff)), 0.006); powder.position.set(BAL.x, BAL.y + 0.165, BAL.z - 0.03); scene.add(powder);
const vial = new THREE.Group(); scene.add(vial);
{ const g = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 14), new THREE.MeshBasicMaterial({ color: 0xcfe8f0, transparent: true, opacity: 0.6 })); vial.add(g); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 12), basic(0xffffff)); p.position.y = -0.045; vial.add(p); const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 12), basic(0x7a4b2a)); cp.position.y = 0.085; vial.add(cp); }
const GLASS = V(LX + 2.6, TBL.y, 0.18);
{ const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.18, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xcfe8f0, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })); gl.position.set(GLASS.x, GLASS.y + 0.09, GLASS.z); scene.add(gl);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.058, 0.12, 18), new THREE.MeshBasicMaterial({ color: 0x8fc8ea, transparent: true, opacity: 0.7 })); w.position.set(GLASS.x, GLASS.y + 0.065, GLASS.z); scene.add(w);
  k.stroke(scene, [[GLASS.x - 0.07, GLASS.y], [GLASS.x - 0.07, GLASS.y + 0.18]], 0.01, false, GLASS.z + 0.07); k.stroke(scene, [[GLASS.x + 0.07, GLASS.y], [GLASS.x + 0.07, GLASS.y + 0.18]], 0.01, false, GLASS.z + 0.07); }
const dropper = new THREE.Group(); scene.add(dropper);
{ const tb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.008, 0.16, 10), flat(0xe6f2f6)), 0.006); dropper.add(tb); const bl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), flat(0xd6302a)), 0.008); bl.scale.y = 1.3; bl.position.y = 0.1; dropper.add(bl); }
const gDrop = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), flat(0xf4f1e8)), 0.004); gDrop.scale.y = 1.4; scene.add(gDrop);
const ripple = new THREE.Mesh(new THREE.RingGeometry(0.01, 0.018, 20), basic(0xffffff)); ripple.rotation.x = -PI / 2; scene.add(ripple);
// alambiques sobre otra mesa
block(scene, 0xe6e1d3, LX + 3.6, LX + 6.4, 0.86, 0.94, -0.75, -1.45, 0.014);
block(scene, 0x5d6772, LX + 3.65, LX + 6.35, 0, 0.86, -0.8, -1.4, 0.014);
const flasks = [];
for (let i = 0; i < 4; i++) {
  const x = LX + 4.6 + i * 0.5, col = [0x5fae4d, 0xd6302a, 0x2f6fb8, 0xf0c040][i];
  const g = new THREE.Group(); g.position.set(x, 0.94, -1.1); scene.add(g);
  const gl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), new THREE.MeshBasicMaterial({ color: 0xdff0f6, transparent: true, opacity: 0.55, depthWrite: false })), 0.012); gl.position.y = 0.17; g.add(gl);
  const lq = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 10, 0, PI * 2, PI / 2, PI / 2), basic(col)); lq.position.y = 0.15; g.add(lq);
  const nk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10), flat(0xdff0f6)), 0.008); nk.position.y = 0.4; g.add(nk);
  const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 8), INK); tb.position.set(0.18, 0.5, 0); tb.rotation.z = -1.1; g.add(tb);
  const bubbles = Array.from({ length: 4 }, () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), basic(0xffffff)); g.add(b); return b; });
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 10), basic(0x3a8af0)); fl.position.y = -0.02; g.add(fl);
  flasks.push({ g, bubbles, fl, k: i });
}
// estante del fondo con frascos y cajas de veneno
block(scene, 0x8a6a4a, LX + 4.0, LX + 6.4, 1.25, 1.3, -1.75, -2.2, 0.012); block(scene, 0x8a6a4a, LX + 4.0, LX + 6.4, 1.8, 1.85, -1.75, -2.2, 0.012);
for (let i = 0; i < 7; i++) { const jar = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 12), flat([0x8fc8ea, 0xf0c040, 0x9ad08a, 0xe8a0b0][i % 4])), 0.01); jar.position.set(LX + 4.2 + i * 0.32, 1.95, -1.98); scene.add(jar); }
const ratBox = (pw = 0.3, ph = 0.36) => { const g = new THREE.Group();
  block(g, 0xf0c040, -pw / 2, pw / 2, 0, ph, 0.07, -0.07, 0.01);
  picture(g, pw * 0.96, ph * 0.96, 0, ph / 2, 0.075, (q, W, H) => { q.fillStyle = '#f0c040'; q.fillRect(0, 0, W, H); q.fillStyle = '#1e1428'; q.font = `800 ${Math.round(W * 0.17)}px Montserrat`; q.textAlign = 'center'; q.fillText('VENENO', W / 2, H * 0.2);
    q.beginPath(); q.ellipse(W * 0.5, H * 0.58, W * 0.22, H * 0.12, 0, 0, 7); q.fill(); q.beginPath(); q.arc(W * 0.74, H * 0.52, W * 0.09, 0, 7); q.fill(); q.beginPath(); q.arc(W * 0.74, H * 0.42, W * 0.045, 0, 7); q.fill();
    q.lineWidth = 6; q.strokeStyle = '#1e1428'; q.beginPath(); q.moveTo(W * 0.3, H * 0.6); q.quadraticCurveTo(W * 0.12, H * 0.82, W * 0.25, H * 0.88); q.stroke(); q.fillStyle = '#ffffff'; q.beginPath(); q.arc(W * 0.77, H * 0.5, 4, 0, 7); q.fill();
    q.strokeStyle = '#1e1428'; q.lineWidth = 10; q.strokeRect(5, 5, W - 10, H - 10); }, 256);
  scene.add(g); return g; };
const boxes = [];
for (let i = 0; i < 4; i++) { const b = ratBox(); b.position.set(LX + 4.35 + (i % 3) * 0.45, 1.3 + Math.floor(i / 3) * 0.0, -1.95 + Math.floor(i / 3) * 0.0); boxes.push(b); }
boxes.forEach((b, i) => { b.position.set(LX + 4.45 + i * 0.42, 1.3, -1.98); });
const heroBox = ratBox(0.36, 0.44); heroBox.position.set(LX + 3.95, 0.94, -1.05);
// ayudantes que caminan (aparecen cuando el laboratorio crece)
const helpers = [k.walker({ toon: { shirt: 0xffffff, hair: 0x6b4a2a, detail: ['collar'] }, cx: LX + 5.0, z: -0.3, speed: 0.55, off: 1, dir: 1, span: 2.6 }),
  k.walker({ toon: { shirt: 0xffffff, hair: 0x23262d, detail: ['collar', 'buttons'] }, cx: LX + 4.5, z: 0.6, speed: 0.5, off: 3, dir: -1, span: 4.0 })];

// =====================================================================================
// MICRO (MX): la sangre por dentro + el rincón del nene (MX + 8)
// =====================================================================================
picture(scene, 10.6, 9, MX - 0.7, 1.5, -1.6, (q, W, H) => { const gr = q.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6a1e2e'); gr.addColorStop(0.22, '#c85a64'); gr.addColorStop(0.5, '#f2b8b0'); gr.addColorStop(0.78, '#c85a64'); gr.addColorStop(1, '#6a1e2e'); q.fillStyle = gr; q.fillRect(0, 0, W, H);
  q.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 40; i++) { q.beginPath(); q.arc((i * 97) % W, (i * 61) % H, 10 + (i % 5) * 6, 0, 7); q.fill(); } }, 512);
const wallTop = block(scene, 0xa83a48, MX - 6, MX + 4.6, 2.35, 2.6, 0.6, -1.4, 0.02);
block(scene, 0xa83a48, MX - 6, MX + 0.75, 0.25, 0.5, 0.6, -1.4, 0.02);
block(scene, 0xa83a48, MX + 1.3, MX + 4.6, 0.25, 0.5, 0.6, -1.4, 0.02);
const HOLE = V(MX + 1.02, 0.38, 0.2);
const cells = Array.from({ length: 18 }, (_, i) => { const g = new THREE.Group(); scene.add(g);
  const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 24), flat(0xd6302a)), 0.012); d.rotation.x = PI / 2; g.add(d);
  const dm = new THREE.Mesh(new THREE.CircleGeometry(0.1, 18), basic(0xa81e2a)); dm.position.z = 0.042; g.add(dm);
  g.userData = { y: 0.8 + (i * 0.37) % 1.35, z: -0.75 + (i * 0.53) % 0.7, sp: 0.7 + (i % 4) * 0.12, off: i * 1.37, rs: 0.6 + (i % 3) * 0.4 }; return g; });
const plates = Array.from({ length: 6 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), flat(0xf0c040)), 0.008); m.scale.set(1.4, 0.8, 0.6); scene.add(m); return m; });
const mol = new THREE.Group(); scene.add(mol);
const molMat = flat(0x5fae4d);
{ const pts = [[0, 0], [0.22, 0.12], [0.22, 0.38], [0, 0.5], [-0.22, 0.38], [-0.22, 0.12], [0.44, 0], [-0.42, 0.55]];
  for (const [x, y] of pts) { const a = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), molMat), 0.012); a.position.set(x, y - 0.25, 0); mol.add(a); }
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 6], [4, 7]]) { const a = pts[i], b = pts[j], dx = b[0] - a[0], dy = b[1] - a[1]; const s = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, Math.hypot(dx, dy), 8), basic(0xf4f1e8)); s.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.25, -0.02); s.rotation.z = Math.atan2(dy, dx) - PI / 2; mol.add(s); } }
const mini = Array.from({ length: 3 }, () => { const g = new THREE.Group(); scene.add(g); for (const [x, y] of [[0, 0], [0.12, 0.07], [-0.12, 0.07]]) { const a = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), flat(0xff7a1a)), 0.01); a.position.set(x, y, 0); g.add(a); } return g; });
const spores = Array.from({ length: 4 }, (_, i) => { const g = new THREE.Group(); scene.add(g); const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), flat(0x7a9a4a)), 0.012); g.add(b);
  for (let j = 0; j < 8; j++) { const a = j / 8 * PI * 2, s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6), basic(0x4f6a2a)); s.position.set(Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0); s.rotation.z = a - PI / 2; g.add(s);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), basic(0xc8d890)); tip.position.set(Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0); g.add(tip); }
  return g; });
// rincón del nene (baño)
const NX = MX + 6.4;
k.plane(scene, 0xffffff, 5, 6, NX, 1.5, -1.0);
surface(scene, tex.tiles({ base: '#bfe0ea', line: '#8fbccc', n: 6, seed: 13 }, 6, 6), 5, 3.2, NX, 1.6, -0.95);
surface(scene, tex.tiles({ base: '#e6e0cc', line: '#c4bca2', n: 4, seed: 14 }, 5, 3), 5, 3, NX, 0.002, 0.5, true);
block(scene, 0xffffff, NX + 0.9, NX + 1.7, 0.75, 0.85, -0.3, -0.95, 0.014); block(scene, 0xe6e1d3, NX + 1.15, NX + 1.45, 0, 0.75, -0.5, -0.9, 0.012);
{ const mir = picture(scene, 0.7, 0.8, NX + 1.3, 1.6, -0.93, (q, W, H) => { q.fillStyle = '#d8eef6'; q.fillRect(0, 0, W, H); q.fillStyle = 'rgba(255,255,255,0.7)'; q.beginPath(); q.moveTo(20, H - 30); q.lineTo(60, H - 30); q.lineTo(W - 20, 30); q.lineTo(W - 60, 30); q.fill(); q.strokeStyle = '#1e1428'; q.lineWidth = 12; q.strokeRect(6, 6, W - 12, H - 12); }, 128); }
const kidG = new THREE.Group(); kidG.position.set(NX, 0, 0.0); kidG.scale.setScalar(0.78); scene.add(kidG);
const kid = makeToon({ shirt: 0x7cc4f0, hair: 0xb06a2a }); kidG.add(kid.root);
const curita = new THREE.Group(); scene.add(curita);
{ const b = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.1, 4, 10), flat(0xe8b48a)), 0.006); b.rotation.z = PI / 2; b.scale.z = 0.3; curita.add(b); const pd = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.04), basic(0xf6dcc0)); pd.position.z = 0.009; curita.add(pd); }
const cut = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.012), basic(0xb01e2e)); scene.add(cut);

// =====================================================================================
// DESPACHO (WX): pared crema, ventanas, bandera, escritorio, pastillero
// =====================================================================================
surface(scene, tex.stripes({ a: '#f1e6cc', b: '#eadcbc', dot: '#eadcbc', n: 10 }, 8, 1), 9, 4, WX, 2.0, -1.8);
k.plane(scene, 0xd9c9a0, 9, 0.9, WX, 0.45, -1.78);
surface(scene, tex.tiles({ base: '#2f4a7a', line: '#27406a', n: 2, seed: 15 }, 6, 4), 10, 7, WX, 0.002, 1.0, true);
{ const rug = new THREE.Mesh(new THREE.CircleGeometry(1.8, 40), basic(0x3a5a96)); rug.scale.set(1.3, 0.65, 1); rug.rotation.x = -PI / 2; rug.position.set(WX, 0.004, 0.4); scene.add(rug); }
for (const x of [-2.1, 2.1]) { picture(scene, 1.1, 1.9, WX + x, 1.85, -1.77, (q, W, H) => { const gr = q.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8fb3d8'); gr.addColorStop(1, '#e6ebf2'); q.fillStyle = gr; q.fillRect(0, 0, W, H); q.strokeStyle = '#ffffff'; q.lineWidth = 14; q.strokeRect(7, 7, W - 14, H - 14); for (let i = 1; i < 3; i++) { q.beginPath(); q.moveTo(0, H * i / 3); q.lineTo(W, H * i / 3); q.stroke(); } q.beginPath(); q.moveTo(W / 2, 0); q.lineTo(W / 2, H); q.stroke(); }, 256);
  for (const sd of [-1, 1]) block(scene, 0x2b3a6a, WX + x + sd * 0.62 - 0.12, WX + x + sd * 0.62 + 0.12, 0.85, 2.95, -1.7, -1.76, 0.012); }
const flagG = new THREE.Group(); flagG.position.set(WX - 1.15, -0.4, -1.2); scene.add(flagG);
{ block(flagG, 0xc9a24a, -0.025, 0.025, 0, 2.3, 0.025, -0.025, 0.008); const tip = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(0xffd23a)), 0.008); tip.position.y = 2.33; flagG.add(tip); }
const flag = picture(flagG, 0.9, 0.6, 0.47, 1.9, 0, (q, W, H) => { for (let i = 0; i < 13; i++) { q.fillStyle = i % 2 ? '#ffffff' : '#c8303a'; q.fillRect(0, i * H / 13, W, H / 13 + 1); } q.fillStyle = '#2b3a7a'; q.fillRect(0, 0, W * 0.42, H * 7 / 13); q.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { q.beginPath(); q.arc(10 + i * 20, 10 + j * 18, 3.5, 0, 7); q.fill(); } q.strokeStyle = '#1e1428'; q.lineWidth = 5; q.strokeRect(2, 2, W - 4, H - 4); }, 256);
flag.material.side = THREE.DoubleSide;
block(scene, 0x5d3a22, WX - 0.9, WX + 0.9, 0.7, 0.84, 0.0, -0.9, 0.016);
block(scene, 0x4a2e1a, WX - 0.85, WX - 0.25, 0, 0.7, -0.05, -0.85, 0.014); block(scene, 0x4a2e1a, WX + 0.25, WX + 0.85, 0, 0.7, -0.05, -0.85, 0.014);
block(scene, 0x8f2433, WX - 0.35, WX + 0.35, 0.45, 0.55, -1.0, -1.45, 0.014); block(scene, 0x8f2433, WX - 0.35, WX + 0.35, 0.55, 1.55, -1.38, -1.5, 0.014);
{ const pad = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), basic(0xf4f1e8)); pad.rotation.x = -PI / 2; pad.position.set(WX + 0.45, 0.845, -0.45); scene.add(pad); const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 6), INK); pen.rotation.z = PI / 2; pen.rotation.y = 0.4; pen.position.set(WX + 0.45, 0.86, -0.42); scene.add(pen); }
{ const lampD = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.35, 12), flat(0x2f6b4f)), 0.01); lampD.position.set(WX - 0.65, 1.02, -0.65); scene.add(lampD); const shd = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 16, 1, true), flat(0x2f6b4f, { side: THREE.DoubleSide })), 0.01); shd.position.set(WX - 0.65, 1.25, -0.65); scene.add(shd); }
const bottle = new THREE.Group(); scene.add(bottle);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 16), flat(0xb8692a)), 0.01); b.position.y = 0.08; bottle.add(b); const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.0605, 0.0605, 0.07, 16, 1, true), basic(0xffffff)); lb.position.y = 0.08; bottle.add(lb);
  const cp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.04, 16), flat(0xffffff)), 0.008); cp.position.y = 0.18; bottle.add(cp); }
const pills = Array.from({ length: 4 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), flat(0xffffff)), 0.005); m.scale.y = 0.5; m.position.set(WX + 0.02 + i * 0.07, 0.852, -0.18 + (i % 2) * 0.05); scene.add(m); return m; });
const aide = makeToon({ shirt: 0x2b3550, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(aide.root);

// ---------- personajes ----------
const farmer = makeToon({ shirt: 0xc8302a, hair: 0x5a3a22, hat: { type: 'fedora', color: 0x5d4632, band: 0x23262d }, detail: ['collar', 'belt'], trim: 0x8f2433 }); scene.add(farmer.root);
const neighbor = makeToon({ shirt: 0x8a5a2e, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xe8cf7a, band: 0x7a4b2a }, mustache: true, detail: ['buttons'] }); scene.add(neighbor.root);
const vet = makeToon({ shirt: 0x9fc7a8, hair: 0x9aa0a8, detail: ['collar', 'apron'], trim: 0xffffff }); scene.add(vet.root);
const chem = makeToon({ shirt: 0xffffff, hair: 0x23262d, detail: ['collar', 'tie', 'buttons'], trim: 0xe6e1d3 }); scene.add(chem.root);
const lupa = new THREE.Group(); scene.add(lupa);
{ const r = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 22), INK); lupa.add(r); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.085, 20), new THREE.MeshBasicMaterial({ color: 0xcfe8f0, transparent: true, opacity: 0.45 })); lupa.add(gl);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8), basic(0x7a4b2a)); h.position.set(0, -0.17, 0); lupa.add(h); }

// signos
const gQ = G('?'), gBang = G('!'), gBangN = G('!'), gBangC = G('!'), gQC = G('?'), gBangK = G('!'), gBangV = G('!');
const ja = [G('JA', '#ffffff', 0.26), G('JA', '#ffffff', 0.26)];
const sweat = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x7cc4f0)), 0.008); sweat.scale.y = 1.4; scene.add(sweat);
const okC = G('✓', '#59c36a', 0.36);
const sparkle = Array.from({ length: 3 }, () => G('✦', '#fff1a8', 0.18));

// nieve
const FLAKES = Array.from({ length: 90 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), basic(0xffffff)); m.userData = { ox: Math.sin(i * 12.99) * 3.2, oz: Math.sin(i * 7.31) * 1.4 - 0.2, sp: 0.45 + 0.35 * Math.abs(Math.sin(i * 3.1)), off: i * 0.731 }; scene.add(m); return m; });

// =====================================================================================
// camioneta: dónde está
// =====================================================================================
function truckState(t) {
  if (t < c[2]) { const slide = 1 - prog(t, 1.6, 3.6);
    return { on: true, x: -4 + 2.3 * t, z: 0.16 * Math.sin(t * 2.4) * slide, ry: (0.17 * Math.sin(t * 2.4 + 0.7)) * slide + 0.015 * Math.sin(t * 5), y: hop(t, c[1] + 0.05, 0.07, 0.3) }; }
  if (t < c[7]) return { on: t >= c[6] - 0.05, x: TFX, z: -0.05, ry: 0, y: 0 };
  if (t < c[8]) return { on: true, x: OX - 2.6 - 9 * (1 - easeOut(lin(t, c[7] - 0.4, 26.4))), z: 0.2, ry: 0, y: 0 };
  if (t >= c[17] - 0.05) return { on: true, x: FX - 7 + 2.1 * (t - c[17]), z: -4.5, ry: 0, y: 0 };
  return { on: false, x: 0, z: 0, ry: 0, y: 0 };
}
const TX = t => truckState(t).x;
const EXTERIOR = t => t < c[2] ? 'ruta' : t < c[7] ? 'campo' : t < c[8] ? 'ruta' : t >= c[17] - 0.05 ? 'campo' : null;

// =====================================================================================
// posar todo
// =====================================================================================
function poseTruck(t) {
  const s = truckState(t);
  truck.visible = s.on; if (!s.on) return;
  truck.position.set(s.x, s.y, s.z); truck.rotation.y = s.ry;
  const roll = -(s.x) / 0.36; wheels.forEach(w => { w.rotation.z = roll; });
  steer.rotation.x = 0.3 * Math.sin(t * 2.4) * (t < c[2] ? 1 : 0);
  // lona (vaca tapada): en la caja salvo durante la carga
  const loaded = t < c[2] || t >= c[7] || (t >= c[6] && t > vaca6T + 0.3);
  lona.visible = loaded && t < c[17] - 0.05; lona.position.copy(LONA0); lona.scale.setScalar(1);
  truck.updateMatrixWorld(true);
}

function poseRuta(t) {
  const onT = t < c[2] || (t >= c[7] && t < c[8]);
  // tarro en la caja / cargado / en el pasillo / en la mesa
  // (lo resuelve poseTarro)
  const sw = t >= cerradaT - 0.6 && t < c[8] ? 0.25 * Math.sin((t - (estadoT - 0.3)) * 7) * Math.exp(-1.2 * Math.max(0, t - cerradaT)) : 0.03 * Math.sin(t * 2);
  cerrado.rotation.z = sw;
  if (!onT) return;
}

function poseTarro(t) {
  const tv = tarro.g; let onBed = false, lidOff = t >= c[1] + 0.1;
  tarro.lid.visible = true;
  if (t < c[2] || (t >= c[7] && t < c[8])) onBed = true;
  if (t >= c[6] && t < c[7]) onBed = t > sangre6T + 0.15;
  if (onBed) {
    T.a.set(-0.3, 0.66, 0.3); truck.localToWorld(T.a); tv.position.copy(T.a); tv.visible = true;
    const bump = t < c[2] ? Math.exp(-3 * Math.max(0, t - c[1] - 0.1)) * (t > c[1] + 0.1 ? 1 : 0) : 0;
    const shake = 0.04 * Math.sin(t * 7) + 0.18 * bump * Math.sin((t - c[1]) * 16);
    tv.rotation.set(0.5 * shake, truck.rotation.y, shake);
    tarro.liq.rotation.set(-0.5 * shake + 0.12 * Math.sin(t * 9.5), 0, -shake + 0.18 * Math.sin(t * 8.3) * (0.4 + bump * 1.6));
    tarro.hl.position.x = -0.03 + 0.03 * Math.sin(t * 8.3);
  } else if (t >= c[6] && t < c[7] && t > sangre6T - 0.8) {
    farmer.hand(1, T.a); tv.position.set(T.a.x, T.a.y - 0.47, T.a.z); tv.rotation.set(0, 0, 0.1 * Math.sin(t * 6)); tv.visible = true;
    tarro.liq.rotation.set(0.1 * Math.sin(t * 7), 0, 0.15 * Math.sin(t * 8)); lidOff = true;
  } else if (t >= c[7] && t < c[8]) { tv.visible = false; }
  else if (t >= c[8] && t < c[9] - 0.05) { farmer.hand(1, T.a); tv.position.set(T.a.x, T.a.y - 0.47, T.a.z); tv.rotation.set(0, 0, 0.08 * Math.sin(t * 9)); tv.visible = true; lidOff = true; tarro.liq.rotation.set(0.1 * Math.sin(t * 9), 0, 0.15 * Math.sin(t * 7)); }
  else if (t >= c[9] - 0.05 && t < c[11]) {
    tv.position.set(LX + 0.55, TBL.y, 0.1); tv.visible = true; lidOff = true;
    const tilt = t < c[10] ? 0.35 * win(t, c[9] + 0.2, curaT, 0.3) : 0.12 * win(t, coagulaT - 0.5, poneT, 0.3);
    tv.rotation.set(0, 0, -tilt); tarro.liq.rotation.set(0.08 * Math.sin(t * 4), 0, tilt + 0.2 * Math.sin(t * 6) * (tilt > 0.05 ? 1 : 0.3));
  } else { tv.visible = false; }
  // tapa: salta con el pozo y queda al lado
  if (!tv.visible) { tarro.lid.visible = false; return; }
  if (!lidOff) { T.b.set(0, 0.56, 0); tv.localToWorld(T.b); tarro.lid.position.copy(T.b); tarro.lid.rotation.copy(tv.rotation); }
  else if (t < c[2]) { const u = t - (c[1] + 0.1); T.b.set(-0.3 + 0.25 * Math.min(u, 0.5) / 0.5, 0.66 + 0.56 + 0.5 * u - 2.2 * u * u, 0.3 + 0.12 * Math.min(u, 0.5)); if (T.b.y < 0.7) T.b.y = 0.7; truck.localToWorld(T.b); tarro.lid.position.copy(T.b); tarro.lid.rotation.set(u * 6, 0, u * 4); tarro.lid.visible = u < 0.6; }
  else tarro.lid.visible = false;
}

function poseFardo(t) {
  // el fardo cargado: en la caja / volando a la caja / en la mesa del laboratorio
  const g = fardo.g; g.visible = true; fardo.setMold(1); g.scale.setScalar(1);
  if (t < c[2] || (t >= c[7] && t < c[8]) || (t >= c[6] && t < c[7] && t > fardoT + 0.55)) { T.a.set(-1.5, 0.66, 0.3); truck.localToWorld(T.a); g.position.copy(T.a); g.rotation.set(0, truck.rotation.y + 0.15, 0); g.visible = truck.visible; }
  else if (t >= c[6] && t < c[7] && t > fardoT - 0.7) { const u = lin(t, fardoT - 0.1, fardoT + 0.55); farmer.hand(0, T.b); T.a.set(-1.5, 0.66, 0.3); truck.localToWorld(T.a);
    if (t < fardoT - 0.1) g.position.set(T.b.x, T.b.y - 0.17, T.b.z); else g.position.set(lerp(T.b.x, T.a.x, u), lerp(T.b.y - 0.17, T.a.y, u) + 0.6 * Math.sin(PI * u), lerp(T.b.z, T.a.z, u)); g.rotation.set(0, 0, 2 * u); }
  else if (t >= c[9] - 0.05 && t < c[11]) { g.position.set(LX + 1.9, TBL.y, -0.05); g.rotation.set(0, -0.15, 0); }
  else g.visible = false;
}

function poseCampo(t) {
  const on = (t >= c[2] - 0.05 && t < c[7] + 0.05) || t >= c[17] - 0.1;
  neighbor.root.visible = on && (t < c[3] + 0.05 || t >= c[17] - 0.1);
  // vecino
  if (neighbor.root.visible) {
    const VXn = FX - 2.35, VZ = 0.05;
    let p;
    if (t < c[17] - 0.1) {
      const laugh = win(t, rieT - 0.1, vendeT + 0.4, 0.15), point = win(t, vendeT - 0.25, c[3] + 0.3, 0.15);
      p = { x: VXn, z: VZ, face: -0.55, squash: breathe(t, 1) * (1 - 0.05 * laugh * Math.abs(Math.sin(t * 14))), y: hop(t, rieT, 0.08) + hop(t, paraT, 0.05),
        look: point > 0.3 ? V(FX + 3, 1.0, 0) : V(VXn - 0.6, 1.45, 4), lean: -0.1 * laugh,
        handR: point > 0.01 ? V(VXn + 0.55, 1.3, 0.3) : V(VXn + 0.28, 0.82 + 0.03 * Math.abs(Math.sin(t * 12)), 0.33), wR: Math.max(point, laugh),
        handL: V(VXn - 0.25, 0.82 + 0.03 * Math.abs(Math.sin(t * 12)), 0.33), wL: laugh,
        ...moodAt(t, [[0, 'neutral'], [rieT - 0.15, 'happy'], [vendeT, 'sly']]) };
    } else {
      // al final: lee el diario y se le cae la mandíbula
      p = { x: VXn, z: VZ + 0.2, face: -0.25, squash: breathe(t, 1), y: hop(t, remedioT - 0.05, 0.1),
        look: t < remedioT - 0.2 ? V(VXn + 0.05, 0.8, 1.2) : V(VXn - 0.3, 1.45, 4),
        handL: V(VXn - 0.27, 0.86, 0.66), wL: 1, handR: V(VXn + 0.27, 0.86, 0.66), wR: 1,
        ...moodAt(t, [[0, 'neutral'], [c[17] + 0.4, 'worried'], [remedioT - 0.1, 'surprised']]) };
    }
    neighbor.pose(alive({ blink: blinkAt(t, 1.3), ...p }, t, 1.1)); neighbor.head.getWorldPosition(T.hv);
  }
  newspaper.visible = t >= c[17] - 0.1;
  if (newspaper.visible) { newspaper.position.set(FX - 2.35, 0.86 + 0.01 * Math.sin(t * 3), 0.72); newspaper.rotation.set(-0.15, -0.25, 0.04 * Math.sin(t * 2)); newspaper.scale.setScalar(1 + 0.08 * popIn(t, remedioT - 0.1, END + 1) * 0); }
  // vaca del establo: raspón y gotas
  const cowOn = t >= c[3] - 0.1 && t < c[4] + 0.05;
  cow.g.visible = on;
  cow.head.rotation.set(0.1 * Math.sin(t * 1.7), 0.15 * Math.sin(t * 1.1), cowOn ? -0.15 : 0);
  cow.tail.rotation.z = -0.25 + 0.2 * Math.sin(t * 3);
  cow.legs[0].getWorldPosition(T.a);
  scrape.visible = cowOn; scrape.position.set(T.a.x + 0.06, T.a.y - 0.08, T.a.z + 0.12); scrape.rotation.y = cow.g.rotation.y;
  drops.forEach((m, i) => { const u = ((t * 0.9 + i / 3) % 1); m.visible = cowOn && t > desangT - 0.6; if (!m.visible) return; m.position.set(T.a.x + 0.06, T.a.y - 0.1 - 0.2 * u * u * 2.0, T.a.z + 0.12); m.scale.set(1 - 0.3 * u, 1.4, 1); });
  // corral: se apagan
  herdOrder.forEach((idx, rank) => {
    const cw = herd[idx], dead = idx !== SURV ? prog(t, lin(rank, 0, 20) * (veintiunaT + 0.3 - murieronT + 0.6) + murieronT - 0.6, lin(rank, 0, 20) * (veintiunaT + 0.3 - murieronT + 0.6) + murieronT - 0.3) : 0;
    const dd = t >= c[4] - 0.05 && t < c[17] - 0.1 ? dead : 0;
    cw.mat.color.set(0x9a6a3a).lerp(GRAY, dd);
    cw.g.scale.set(0.42, 0.42 * (1 - 0.12 * dd), 0.42);
    cw.head.rotation.z = -0.35 * dd + 0.06 * Math.sin(t * 1.5 + idx);
  });
  herd[SURV].head.rotation.y = 0.2 * Math.sin(t * 2);
  died.visible = t > veintiunaT - 0.15 && t < c[17] - 0.1; died.scale.setScalar(Math.max(popIn(t, veintiunaT - 0.15, END + 5), 0.001));
  // granero
  bale.setMold(t >= c[5] - 0.05 && t < c[6] ? 0.3 + 0.7 * prog(t, trebolT - 0.2, mohoT + 0.3) : 1);
  // veterinario
  vet.root.visible = t >= c[5] - 0.05 && t < c[6] + 0.05;
  if (vet.root.visible) {
    const VX0 = GX + 0.3, VZ0 = -0.35;
    const sniff = win(t, c[5] + 0.3, trebolT, 0.3);
    vet.pose(alive({ x: VX0, z: VZ0, face: -0.1, crouch: 0.3 * sniff, lean: 0.3 * sniff, squash: breathe(t, 2), blink: blinkAt(t, 2.2),
      look: t < sospT ? V(GX + 0.35, 0.3, 0.5) : V(VX0 - 0.2, 1.4, 4),
      handR: V(GX + 0.6, 0.48 + 0.4 * (1 - sniff), 0.3), wR: sniff, handL: t > trebolT ? V(GX + 0.1, 0.5, 0.45) : V(GX + 0.08, 0.55, 0.15), wL: t > trebolT ? 1 : sniff,
      ...moodAt(t, [[0, 'neutral'], [sospT - 0.2, 'angry'], [trebolT, 'worried']]) }, t, 2.3));
    vet.head.getWorldPosition(T.hd);
  }
  // rampa y bulto (la vaca tapada) durante la carga
  const loading = t >= c[6] - 0.05 && t < c[7];
  ramp.visible = on && t >= c[6] - 0.05 && t < c[17] - 0.1;
  bundle.visible = loading && t <= vaca6T + 0.3;
  if (bundle.visible) { const u = prog(t, c[6] + 0.3, vaca6T + 0.3); const x0 = TFX - 1.9 - 1.0, x1 = TFX - 1.0;
    bundle.position.set(lerp(x0, x1, u), 0.04 + 0.62 * clamp01((lerp(x0, x1, u) - (TFX - 3.2)) / 1.3), -0.13); bundle.rotation.z = u < 0.85 ? Math.atan2(0.62, 1.3) * win(u, 0.1, 0.9, 0.1) : 0; }
}

function poseFarmer(t) {
  let p = null;
  farmer.root.visible = true;
  if (t < c[2] || (t >= c[7] && t < 26.45)) {
    // manejando: en la cabina (las piernas quedan tapadas por la puerta)
    T.a.set(0.52, 0, 0.18); truck.localToWorld(T.a);
    const lookBack = t < c[2] ? win(t, seguiaT - 0.6, c[2] + 0.3, 0.25) : 0;
    T.b.set(0.84, 1.2, 0.34); truck.localToWorld(T.b);
    p = { x: T.a.x, y: truckState(t).y, z: T.a.z, face: truck.rotation.y + lerp(1.05, 0.35, lookBack), handR: T.b.clone(), wR: 1 - 0.6 * lookBack, handL: T.b.clone().add(V(0, -0.06, -0.12)), wL: 1,
      look: lookBack > 0.4 ? V(T.a.x - 2.2, 1.3, 2.5) : V(T.a.x + 3, 1.4, 1.2), lean: 0.05 * Math.sin(t * 2.4),
      ...moodAt(t, t < c[2] ? [[0, 'effort'], [c[1] + 0.15, 'surprised'], [seguiaT + 0.2, 'worried']] : [[0, 'worried']]) };
  } else if (t >= c[2] && t < c[3]) {
    p = { x: FX - 3.75, z: 0.15, face: 0.6, squash: breathe(t), look: t < vendeT - 0.3 ? T.hv.clone() : V(FX + 3, 1.0, 0), handL: talk(t, FX - 3.75, 0.15, -1), wL: 0.4,
      ...moodAt(t, [[0, 'neutral'], [rieT + 0.2, 'worried'], [vendeT, 'angry']]) };
  } else if (t >= c[3] && t < c[4]) {
    p = { x: FX + 2.05, z: 0.45, face: 0.7, squash: breathe(t), look: t < corteT ? V(FX + 3.2, 0.4, 0.2) : V(FX + 2.2, 1.4, 4), crouch: 0.2 * win(t, desangT - 0.3, corteT + 0.4, 0.3),
      handR: V(FX + 2.55, 0.95, 0.35), wR: 0.8, ...moodAt(t, [[0, 'worried'], [corteT + 0.3, 'surprised']]) };
  } else if (t >= c[4] && t < c[5]) {
    const holdHead = win(t, veintiunaT, c[5] + 0.3, 0.25);
    p = { x: FX + 4.15, z: 1.25, face: 0.35, squash: breathe(t), look: t < veintiunaT ? V(CR, 0.5, -1) : V(FX + 4.0, 1.45, 4),
      handL: V(FX + 3.85, 1.6, 1.35), wL: holdHead, handR: V(FX + 4.45, 1.6, 1.35), wR: holdHead, ...moodAt(t, [[0, 'worried'], [veintiunaT, 'surprised'], [veintiunaT + 0.6, 'worried']]) };
  } else if (t >= c[5] && t < c[6]) {
    p = { x: GX - 1.6, z: 0.75, face: 0.65, squash: breathe(t), look: V(GX + 0.3, 0.5, 0), handL: talk(t, GX - 1.6, 0.75, -1), wL: 0.3, mood: 'worried' };
  } else if (t >= c[6] && t < c[7]) {
    // empuja la lona por la rampa, después sube el tarro y tira el fardo
    const push = t < vaca6T + 0.3;
    const bx = bundle.position.x;
    if (push) { const fx = Math.min(bx - 0.95, TFX - 2.6); p = { x: fx, y: 0.62 * clamp01((fx - (TFX - 3.2)) / 1.3) * 0.0, z: -0.1, face: PI / 2 - 0.35, walk: lin(t, c[6] + 0.3, vaca6T + 0.3) > 0 && lin(t, c[6] + 0.3, vaca6T + 0.3) < 1 ? 1 : 0, phase: (fx - (TFX - 3.9)) / 0.6, stride: 0.3, lean: 0.35,
      handL: V(bx - 0.55, 0.75, -0.25), wL: 1, handR: V(bx - 0.55, 0.75, 0.05), wR: 1, look: V(bx + 1, 1.0, 1.5), mood: 'effort' }; }
    else { const fx = TFX - 2.55; p = { x: fx, z: 0.55, face: 0.9, squash: breathe(t), look: t < fardoT - 0.2 ? V(TFX - 1.0, 1.0, 0.3) : V(TFX - 1.5, 1.0, 0.3),
      handR: t < sangre6T + 0.15 ? V(fx + 0.35, 1.18 + 0.05 * Math.sin(t * 4), 0.75) : V(fx + 0.3, 0.9, 0.7), wR: t < sangre6T + 0.15 ? 1 : 0.3,
      handL: t > fardoT - 0.7 && t < fardoT - 0.1 ? V(fx + 0.15, 1.25, 0.85) : t > fardoT - 0.1 ? V(fx + 0.5, 1.5, 0.4) : talk(t, fx, 0.55, -1), wL: t > fardoT - 0.7 ? 1 : 0.4,
      ...moodAt(t, [[0, 'effort'], [fardoT + 0.4, 'neutral']]) }; }
  } else if (t >= 26.45 && t < c[8]) {
    const u = lin(t, 26.45, 27.35), x = lerp(OX - 2.1, OX - 0.42, u), z = lerp(0.95, -1.45, u);
    const knock = t > 27.4 ? Math.max(0, Math.sin((t - 27.4) * 15)) : 0;
    p = { x, z, face: u < 1 ? PI - 0.6 : PI - 0.25, walk: u > 0 && u < 1 ? 1 : 0, phase: u * 3.5, stride: 0.42,
      look: u < 1 ? V(OX, 1.4, -2.2) : (t < cerradaT - 0.1 ? V(OX - 0.05, 1.5, -2.2) : V(OX - 0.4, 1.45, 3)),
      handR: u >= 1 ? V(OX - 0.12 + 0.03 * knock, 1.38 + 0.04 * knock, -2.05 + 0.04 * knock) : null, wR: u >= 1 ? 1 : 0,
      ...moodAt(t, [[0, 'neutral'], [cerradaT - 0.1, 'worried']]) };
    if (u >= 1) p.face = PI - 0.15;
  } else if (t >= c[8] && t < c[9] - 0.05) {
    const u = lin(t, c[8] - 0.1, 30.7), x = lerp(LX - 9.2, LX - 4.35, u);
    p = { x, z: 0.25, face: u < 1 ? PI / 2 : 0.2, walk: u > 0 && u < 1 ? 1 : 0, phase: (x - (LX - 9.2)) / 0.92, stride: 0.46, handR: V(x + 0.32, 1.0, 0.4), wR: 1,
      look: u < 1 ? V(x + 2, 1.35, 2.5) : V(LX - 3.2, 1.45, -1.0), ...moodAt(t, [[0, 'worried'], [quimicoT, 'neutral']]) };
  } else if (t >= c[9] - 0.05 && t < c[10]) {
    p = { x: LX - 0.15, z: 0.75, face: 0.55, squash: breathe(t), look: t < transfT - 0.1 ? V(LX + 1.1, 1.45, -0.75) : V(LX - 0.2, 1.4, 4), handL: talk(t, LX - 0.15, 0.75, -1), wL: t < curaT ? 0.6 : 0,
      ...moodAt(t, [[0, 'neutral'], [curaT, 'worried']]) };
  } else farmer.root.visible = false;
  if (p) { farmer.pose(alive({ blink: blinkAt(t, 0.2), ...p }, t, 0.4)); farmer.head.getWorldPosition(T.hg); }
}

function poseLab(t) {
  const onLab = t >= c[8] - 0.05 && t < c[12] + 0.05 || (t >= c[14] - 0.05 && t < c[16] + 0.05);
  // puerta del laboratorio
  labDoor.rotation.y = -1.3 * prog(t, quimicoT - 0.6, quimicoT - 0.1);
  // noche
  const nk = prog(t, c[10] - 0.3, c[10] + 0.6) * (1 - prog(t, c[11] - 0.5, c[11] + 0.4)), night = nk > 0.5;
  winNight.visible = nk > 0.01; winNight.material.opacity = nk; winDay.visible = true;
  nightDim.material.opacity = 0.28 * nk;
  beam.material.opacity = nk * (0.22 + 0.03 * Math.sin(t * 7));
  bulb.material.color.set(night ? 0xfff3a0 : 0xe6e1d3);
  // almanaque
  const yi = t < 41.0 ? 0 : Math.min(6, Math.floor(lin(t, 41.0, 42.85) * 6.999));
  years.forEach((s, i) => { s.visible = i === yi && t < c[12] && t >= c[11] - 0.05 || (i === 6 && t >= c[12]) || (i === 0 && t < c[11] - 0.05); });
  const tu = ((t - 41.0) / (1.85 / 6)) % 1, tearing = t > 41.0 && t < 42.85;
  tearPage.visible = tearing; if (tearing) { tearPage.position.set(CAL.x + 0.12 * tu, CAL.y - 0.05 - 0.3 * tu, CAL.z + 0.06 + 0.15 * tu); tearPage.rotation.set(0, 0, -0.5 * tu); tearPage.scale.setScalar(Math.max(0.001, 1 - 0.7 * tu)); }
  // alambiques: burbujas y llamas (cuando el laboratorio crece)
  const grow = t >= c[11] - 0.05;
  flasks.forEach((f, i) => { const kk = grow ? popIn(t, c[11] + 0.1 + i * 0.18, END + 5) : 1; f.g.scale.setScalar(Math.max(kk, 0.001)); f.g.visible = kk > 0.01;
    f.bubbles.forEach((b, j) => { const u = ((t * 1.3 + j / 4 + i * 0.2) % 1); b.position.set(0.04 * Math.sin(j * 2 + t * 5), 0.12 + 0.12 * u, 0.02); b.visible = grow; b.scale.setScalar(0.6 + 0.6 * u); });
    f.fl.visible = grow; f.fl.scale.set(1, 0.8 + 0.3 * Math.sin(t * 17 + i), 1); });
  helpers.forEach((h, i) => { h.root.visible = t >= c[11] - 0.05 && t < c[12]; });
  // balanza
  powder.visible = t > mgT - 0.6; powder.scale.setScalar(Math.max(0.001, prog(t, mgT - 0.6, mgT - 0.1)));
  const ms = t > mgT - 0.15 ? 1 : 0; mgSign.visible = ms > 0; mgSign.scale.setScalar(1 + 0.15 * Math.max(0, Math.sin(PI * lin(t, mgT - 0.15, mgT + 0.25))));
  // cajas de veneno
  boxes.forEach((b, i) => { const kk = t >= c[14] - 0.05 ? popIn(t, c[14] + 0.15 + i * 0.22, END + 5) : 0; b.visible = kk > 0.01; b.scale.setScalar(Math.max(kk, 0.001)); });
  const hb = t >= c[14] - 0.05 ? popIn(t, c[14] + 0.05, END + 5) : 0; heroBox.visible = hb > 0.01; heroBox.scale.setScalar(Math.max(hb, 0.001)); heroBox.rotation.y = 0.15 * Math.sin(t * 1.5);
  // gotero y vaso
  const dropOn = t >= c[15] - 0.05 && t < c[16];
  dropper.visible = dropOn; gDrop.visible = false; ripple.visible = false;
  if (dropOn) { dropper.position.set(GLASS.x, GLASS.y + 0.42 + 0.02 * Math.sin(t * 3), GLASS.z); dropper.rotation.z = 0.05 * Math.sin(t * 2);
    const u = lin(t, dosisT - 0.1, dosisT + 0.35); gDrop.visible = u > 0 && u < 1; gDrop.position.set(GLASS.x, GLASS.y + 0.33 - 0.21 * u * u, GLASS.z);
    const r = lin(t, dosisT + 0.35, dosisT + 1.1); ripple.visible = r > 0 && r < 1; ripple.position.set(GLASS.x, GLASS.y + 0.128, GLASS.z); ripple.scale.setScalar(1 + 3 * r); }
  // corazón: el coágulo se achica y la sangre vuelve a pasar
  const open = prog(t, coagulosT - 0.3, coagulosT + 0.9);
  const cl = t >= c[15] - 0.05 && t < c[16] ? 1 - open : 1; clot.scale.set(1.3 * Math.max(cl, 0.001), 0.9 * Math.max(cl, 0.001), 0.4); clot.visible = cl > 0.02;
  flowDots.forEach((m, i) => { const on2 = t >= c[15] - 0.05 && t < c[16]; const u = ((t * 0.8 + i / 5) % 1); const lim = open > 0.6 ? 1 : 0.5; m.visible = on2 && u < lim; if (!m.visible) return; const [x, y] = ART(u); m.position.set(x, y, HB.z + 0.045); });
  // químico
  chem.root.visible = onLab && t >= quimicoT - 0.5;
  if (!chem.root.visible) { lupa.visible = false; vial.visible = false; return; }
  let p; lupa.visible = false; vial.visible = false;
  if (t < c[9] - 0.05) {
    p = { x: LX - 3.2, z: -0.95, face: 0.25, squash: settle(t, quimicoT - 0.3, 0.1), look: V(LX - 4.35, 1.4, 0.25), handR: V(LX - 2.8, 1.05, -1.0), wR: 0.6, ...moodAt(t, [[0, 'surprised'], [quimicoT + 0.5, 'neutral']]) };
  } else if (t < c[10]) {
    const shake = win(t, curaT - 0.2, c[9] + 2.0, 0.2);
    const point = win(t, pastoT - 0.3, transfT + 0.6, 0.2);
    p = { x: LX + 1.1, z: -0.75, face: 0.1, squash: breathe(t, 3), look: t < curaT - 0.2 ? V(LX + 0.55, 1.2, 0.1) : point > 0.3 ? V(LX + 1.9, 1.1, 0) : V(LX - 0.15, 1.45, 0.75),
      tilt: 0, handR: point > 0.01 ? V(LX + 1.75, 1.15, -0.1) : V(LX + 0.72, 1.15, -0.05), wR: Math.max(point, 1 - shake),
      handL: talk(t, LX + 1.1, -0.75, -1), wL: 0.5, ...moodAt(t, [[0, 'neutral'], [curaT - 0.2, 'worried'], [pastoT - 0.3, 'angry'], [transfT, 'neutral']]) };
    p.look = shake > 0.3 && point < 0.3 ? V(LX + 1.1 + 1.6 * Math.sin(t * 9), 1.45, 3) : p.look;
  } else if (t < c[11]) {
    const idea = t > poneT - 0.1;
    p = { x: LX + 1.15, z: -0.7, face: 0.05, squash: breathe(t, 3) * settle(t, poneT, 0.1), y: hop(t, poneT - 0.05, 0.14), crouch: idea ? 0.1 : 0.22,
      look: idea && t < trebol10T - 0.1 ? V(LX + 1.15, 1.45, 3.5) : t < poneT ? V(LX + 0.55, 1.0, 0.1) : V(LX + 1.9, 1.0, 0),
      handR: idea ? V(LX + 1.6 + 0.2 * prog(t, trebol10T - 0.4, trebol10T), 1.2, 0.0) : V(LX + 0.7, 1.0, -0.05), wR: 1, handL: idea ? null : V(LX + 1.3, 1.0, -0.2), wL: idea ? 0 : 0.7,
      ...moodAt(t, [[0, 'worried'], [coagulaT - 0.2, 'surprised'], [poneT, 'happy'], [trebol10T, 'sly']]) };
    if (idea) { chem.pose(alive({ blink: blinkAt(t, 3.1), ...p }, t, 3.3)); chem.hand(1, T.a); lupa.visible = true; lupa.position.set(T.a.x + 0.05, T.a.y + 0.14, T.a.z + 0.05); lupa.rotation.set(0, 0, -0.3); }
  } else if (t < c[12] + 0.05) {
    p = { x: LX + 1.55, z: -0.72, face: 0.15, squash: breathe(t, 3), look: t < polvoT - 0.6 ? V(BAL.x, BAL.y + 0.1, 0) : V(LX + 1.5, 1.45, 3.5),
      handR: t > polvoT - 0.6 ? V(LX + 1.85, 1.35, -0.3) : V(BAL.x - 0.1, 1.05, -0.05), wR: 1, handL: talk(t, LX + 1.55, -0.72, -1), wL: 0.4,
      ...moodAt(t, [[0, 'effort'], [mgT, 'surprised'], [polvoT - 0.4, 'happy']]) };
  } else if (t < c[15]) {
    p = { x: LX + 3.2, z: -0.35, face: -0.3, squash: breathe(t, 3), look: t < venenoT - 0.2 ? V(LX + 3.95, 1.1, -1.05) : V(LX + 3.2, 1.45, 3.5),
      handR: V(LX + 3.72, 1.12 + 0.05 * Math.sin(t * 6), -0.85), wR: 1, handL: talk(t, LX + 3.2, -0.35, -1), wL: 0.5, ...moodAt(t, [[0, 'neutral'], [fuerteT, 'sly'], [venenoT, 'neutral']]) };
  } else {
    p = { x: LX + 1.0, z: -0.95, face: -0.35, squash: breathe(t, 3), look: t < evitaT - 0.2 ? V(GLASS.x, GLASS.y + 0.2, GLASS.z) : t < c[15] + 2.6 ? V(HB.x + 0.3, HB.y, HB.z) : V(LX + 1.0, 1.45, 3.5),
      handR: t < evitaT - 0.2 ? V(LX + 1.45, 1.2, -0.6) : V(HB.x + 0.55, 1.7, -1.6), wR: 1, ...moodAt(t, [[0, 'neutral'], [coagulosT + 0.5, 'happy']]) };
  }
  if (!(t >= c[10] && t < c[11] && t > poneT - 0.1)) chem.pose(alive({ blink: blinkAt(t, 3.1), ...p }, t, 3.3));
  chem.head.getWorldPosition(T.hq);
  if (t >= c[11] && t < c[12] + 0.05 && t > polvoT - 0.6) { chem.hand(1, T.a); vial.visible = true; vial.position.set(T.a.x, T.a.y + 0.06, T.a.z + 0.03); vial.rotation.z = 0.15 * Math.sin(t * 4); }
}

function poseMicro(t) {
  const on = t >= c[12] - 0.05 && t < c[14] + 0.05;
  cells.forEach(g => { g.visible = on; }); plates.forEach(m => { m.visible = on; }); mol.visible = on; spores.forEach(s => { s.visible = false; }); mini.forEach(m => { m.visible = false; });
  kid.root.visible = on; curita.visible = false; cut.visible = false;
  if (!on) return;
  const red = prog(t, transfoT - 0.1, transfoT + 0.7);
  // glóbulos que pasan; los de cerca de la herida se escapan cuando no hay tapón
  const leak = prog(t, coagT - 0.6, coagT + 0.4);
  cells.forEach((g, i) => { const d = g.userData; const u = ((t * d.sp * 0.45 + d.off * 0.1) % 1 + 1) % 1; let x = MX - 4.5 + 9 * u, y = d.y + 0.06 * Math.sin(t * 2 + i), z = d.z;
    if (leak > 0 && i % 2 === 0 && x > HOLE.x - 0.6 && x < HOLE.x + 0.9) { const w = clamp01((x - (HOLE.x - 0.6)) / 1.5); x = lerp(x, HOLE.x + 0.05 * Math.sin(i), w * leak * 0.8); y = lerp(y, HOLE.y - 0.3, w * leak); }
    g.position.set(x, y, z); g.rotation.z = t * d.rs; g.rotation.y = 0.4 * Math.sin(t + i); });
  // plaquetas que intentan tapar y se sueltan
  plates.forEach((m, i) => { const a = i / 6 * PI * 2 + t; const near = 1 - leak * 0.9; m.position.set(HOLE.x + Math.cos(a) * (0.12 + 0.35 * (1 - near)), HOLE.y + 0.12 + Math.sin(a) * 0.08 + (1 - near) * 0.3 * Math.sin(t * 3 + i), 0.3); m.rotation.z = t * 2 + i; });
  // la molécula: verde, la toca el moho, se vuelve roja y entra en la sangre
  const go2 = prog(t, sustT + 0.1, coagT - 0.3);
  const mp = V(lerp(MX - 0.95, HOLE.x - 0.2, go2), lerp(1.45, HOLE.y + 0.45, go2) + 0.05 * Math.sin(t * 2), 0.35);
  mol.position.copy(mp); mol.rotation.z = 0.3 * Math.sin(t * 1.2) + go2 * 2; mol.scale.setScalar(1 - 0.35 * go2);
  molMat.color.set(0x5fae4d).lerp(new THREE.Color(0xff7a1a), red);
  spores.forEach((s, i) => { const a = i / 4 * PI * 2 + 0.6; const app = prog(t, c[12] + 0.3, moho12T + 0.2); const r = lerp(1.4, 0.42, app) * (1 - 0.3 * prog(t, transfoT, transfoT + 0.6));
    s.visible = t < sustT + 0.8; s.position.set(MX - 0.95 + Math.cos(a) * r, 1.45 + Math.sin(a) * r * 0.8, 0.35); s.rotation.z = t * 1.5 + i; s.scale.setScalar(Math.max(0.001, 1 - prog(t, sustT + 0.3, sustT + 0.8))); });
  mini.forEach((m, i) => { const kk = prog(t, sustT + 0.5 + i * 0.2, coagT - 0.2 + i * 0.2); m.visible = kk > 0.01; m.position.set(lerp(MX - 1.6 - i * 0.4, HOLE.x - 0.5 + i * 0.45, kk), lerp(1.9 - i * 0.2, HOLE.y + 0.35 + 0.1 * i, kk), 0.38); m.rotation.z = t * 2 + i; });
  // el nene y la curita
  const kidT = t > 50.0;
  const sitP = { x: 0, z: 0, face: 0.3, crouch: 0.1, squash: breathe(t, 5) };
  const fall = prog(t, curitaT + 0.05, heridaT + 0.2);
  kid.pose(alive({ ...sitP, blink: blinkAt(t, 5.1), look: t < heridaT - 0.1 ? V(NX + 0.3, 0.75, 0.45) : V(NX - 0.2, 1.1, 3.5),
    handR: V(NX + 0.32, 0.72, 0.42), wR: 1, handL: t < curitaT + 0.1 ? V(NX + 0.36, 0.78 - 0.02 * Math.sin(t * 6), 0.5) : talk(t, NX, 0.0, -1), wL: t < curitaT + 0.1 ? 1 : 0.4,
    ...moodAt(t, [[0, 'worried'], [curitaT - 0.4, 'effort'], [heridaT - 0.15, 'surprised']]) }, t, 5.5));
  kid.head.getWorldPosition(T.hn);
  if (kidT) { kid.hand(1, T.a); cut.visible = true; cut.position.set(T.a.x, T.a.y + 0.045, T.a.z + 0.03); cut.rotation.z = 0.3;
    curita.visible = true; curita.position.set(T.a.x + 0.25 * fall, T.a.y + 0.05 - 0.62 * fall * fall, T.a.z + 0.04 + 0.1 * fall); curita.rotation.set(0, 0, 0.3 + 3.2 * fall); }
}

function poseDesk(t) {
  const on = t >= c[16] - 0.05 && t < c[17];
  aide.root.visible = on; bottle.visible = on; pills.forEach(m => { m.visible = on && t > infartoT; });
  flag.rotation.y = 0.12 * Math.sin(t * 2.2); flag.position.z = 0.04 * Math.sin(t * 2.2);
  if (!on) return;
  const put = prog(t, infartoT - 0.4, infartoT + 0.4);
  aide.pose(alive({ x: WX + 1.15, z: -0.45, face: -0.5, squash: breathe(t, 4), blink: blinkAt(t, 4.2), crouch: 0.12 * win(t, infartoT - 0.5, infartoT + 0.8, 0.3), lean: 0.15 * win(t, infartoT - 0.5, infartoT + 0.8, 0.3),
    look: t < presT - 0.3 ? V(WX + 0.25, 0.9, 0.4) : V(WX + 0.9, 1.45, 3.5), handR: V(lerp(WX + 0.75, WX + 0.3, put), lerp(1.15, 0.95, put), lerp(-0.2, -0.25, put)), wR: 1,
    handL: talk(t, WX + 1.15, -0.45, -1), wL: 0.3, ...moodAt(t, [[0, 'neutral'], [presT - 0.2, 'worried']]) }, t, 4.4));
  aide.hand(1, T.a);
  if (put < 1) bottle.position.set(T.a.x, T.a.y - 0.1, T.a.z); else bottle.position.set(WX + 0.25, 0.84, -0.25);
  bottle.rotation.z = 0.08 * Math.sin(t * 4) * (1 - put);
  aide.head.getWorldPosition(T.hd);
}

// ---------- cámara ----------
const TRK = [];
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const tr = (t, d, ld, o = {}) => { const s = S(t, [0, d[1], d[2]], [0, ld[1], ld[2]], o); TRK.push([s, d, ld]); return s; };
const shots = [
  tr(-0.6, [6.6, 1.95, 6.6], [0.5, 1.0, 0]),
  tr(1.1, [1.4, 1.85, 6.4], [-0.3, 1.0, 0], { glide: true }),
  tr(vacaT - 0.3, [-1.0, 2.25, 3.4], [-1.0, 0.95, -0.05]),
  tr(tarroT - 0.38, [-0.3, 1.95, 2.5], [-0.3, 1.0, 0.3]),
  tr(c[1] - 0.05, [-0.2, 1.75, 1.4], [-0.3, 1.12, 0.3]),
  tr(seguiaT - 0.2, [0.6, 1.55, 2.9], [0.5, 1.4, 0.1]),
  S(c[2], [FX - 3.0, 1.35, 4.7], [FX - 3.0, 1.05, 0], { cut: true }),
  S(paraT - 0.2, [FX - 2.4, 1.45, 2.35], [FX - 2.4, 1.38, 0]),
  S(vendeT - 0.12, [FX - 3.6, 1.55, 3.3], [FX - 2.7, 1.2, 0]),
  S(c[3] - 0.1, [FX + 2.7, 1.3, 4.6], [FX + 2.8, 0.85, 0]),
  S(11.0, [FX + 3.45, 0.55, 1.75], [FX + 3.3, 0.38, 0], { glide: true }),
  S(corteT - 0.25, [FX + 2.25, 1.25, 3.5], [FX + 2.4, 0.95, 0]),
  S(c[4] + 0.25, [CR, 3.7, 7.2], [CR, 0.4, -0.6], { glide: true }),
  S(14.55, [CR - 0.6, 2.3, 5.0], [CR - 0.4, 0.45, -0.6], { glide: true }),
  S(veintiunaT - 0.15, [FX + 5.5, 1.55, 4.9], [FX + 5.3, 1.0, 0.4]),
  S(16.0, [FX + 4.15, 1.5, 3.4], [FX + 4.15, 1.35, 1.25]),
  S(c[5] + 0.2, [GX - 0.3, 1.5, 4.6], [GX - 0.2, 0.95, -0.3], { glide: true }),
  S(sospT - 0.15, [GX + 0.45, 1.4, 2.3], [GX + 0.35, 1.15, -0.3]),
  S(trebolT - 0.1, [GX + 0.4, 0.8, 2.05], [GX + 0.35, 0.22, 0.4]),
  S(c[6] - 0.05, [TFX - 3.0, 1.8, 6.2], [TFX - 2.8, 0.8, 0]),
  S(21.25, [TFX - 3.4, 1.35, 3.7], [TFX - 3.3, 0.8, 0], { glide: true }),
  S(vaca6T - 0.27, [TFX - 1.8, 2.3, 3.5], [TFX - 1.6, 0.9, -0.05]),
  S(sangre6T - 0.13, [TFX - 2.15, 1.55, 2.5], [TFX - 2.1, 1.1, 0.4]),
  S(fardoT - 0.22, [TFX - 2.3, 1.75, 4.3], [TFX - 2.0, 1.0, 0.0]),
  tr(c[7], [1.6, 1.8, 6.6], [0.5, 1.0, 0], { cut: true }),
  S(26.1, [OX - 0.9, 2.0, 7.6], [OX - 0.9, 1.35, -1], { glide: true }),
  S(oficinaT - 0.1, [OX - 0.35, 1.65, 3.6], [OX - 0.2, 1.45, -2.0]),
  S(estadoT - 0.2, [OX + 1.0, 1.55, 0.9], [OX - 0.3, 1.35, -1.6]),
  S(cerradaT - 0.06, [OX + 0.5, 1.6, 0.6], [OX + 0.08, 1.5, -2.1]),
  S(c[8], [LX - 9.6, 1.5, 3.8], [LX - 9.0, 1.2, 0], { cut: true }),
  S(30.35, [LX - 5.4, 1.5, 3.4], [LX - 4.7, 1.2, -0.5], { glide: true }),
  S(quimicoT - 0.05, [LX - 3.75, 1.45, 2.6], [LX - 3.45, 1.3, -1.0]),
  S(c[9] - 0.04, [LX + 0.9, 1.65, 4.3], [LX + 0.9, 1.1, 0]),
  S(curaT - 0.06, [LX + 1.45, 1.6, 2.0], [LX + 1.2, 1.4, -0.7]),
  S(pastoT - 0.15, [LX + 1.55, 1.45, 2.4], [LX + 1.5, 1.1, -0.3]),
  S(transfT - 0.12, [LX - 0.05, 1.5, 2.25], [LX - 0.1, 1.38, 0.6]),
  S(c[10], [LX + 2.7, 1.95, 4.3], [LX + 1.0, 1.1, -0.5]),
  S(coagulaT - 0.12, [LX + 0.85, 1.4, 1.95], [LX + 1.05, 1.22, -0.4]),
  S(poneT - 0.21, [LX + 1.2, 1.55, 3.2], [LX + 1.2, 1.25, -0.5]),
  S(trebol10T - 0.6, [LX + 1.6, 1.45, 2.3], [LX + 1.55, 1.15, -0.4]),
  S(c[11] - 0.03, [LX + 3.4, 2.6, 7.0], [LX + 3.3, 1.15, -0.8]),
  S(41.5, [CAL.x, CAL.y, 0.15], [CAL.x, CAL.y, CAL.z]),
  S(42.55, [LX + 4.8, 1.45, 1.4], [LX + 4.75, 1.15, -1.1]),
  S(mgT - 0.13, [BAL.x, 1.27, 1.0], [BAL.x, 1.0, 0.05]),
  S(polvoT - 0.45, [LX + 1.6, 1.5, 2.3], [LX + 1.65, 1.35, -0.5]),
  S(c[12], [MX - 1.0, 1.45, 4.2], [MX - 1.0, 1.4, 0], { cut: true }),
  S(46.45, [MX - 1.2, 1.5, 2.65], [MX - 1.05, 1.42, 0], { glide: true }),
  S(sustT - 0.08, [MX - 0.95, 1.45, 1.85], [MX - 0.95, 1.4, 0.3]),
  S(48.1, [MX + 0.0, 1.25, 2.8], [MX + 0.1, 1.0, 0], { glide: true }),
  S(coagT - 0.45, [HOLE.x, 0.6, 2.4], [HOLE.x, 0.5, -0.5]),
  S(50.0, [HOLE.x + 0.1, 0.6, 2.3], [HOLE.x + 0.1, 0.5, -0.5]),
  S(51.2, [NX + 0.05, 1.15, 2.7], [NX + 0.05, 0.85, 0], { glide: true }),
  S(curitaT + 0.05, [NX + 0.3, 0.92, 1.35], [NX + 0.32, 0.72, 0.35]),
  S(heridaT - 0.03, [NX - 0.05, 1.2, 2.0], [NX - 0.05, 1.0, 0.1]),
  S(c[14], [LX + 3.7, 1.6, 3.3], [LX + 3.6, 1.15, -1.0], { cut: true }),
  S(fuerteT - 0.1, [LX + 3.95, 1.25, 0.55], [LX + 3.95, 1.15, -1.05]),
  S(venenoT - 0.18, [LX + 5.08, 1.75, 2.4], [LX + 5.08, 1.45, -1.98]),
  S(c[15] - 0.06, [GLASS.x, 1.25, 0.95], [GLASS.x, 1.08, 0.18]),
  S(evitaT - 0.13, [HB.x, HB.y, 1.3], [HB.x, HB.y, HB.z]),
  S(coagulosT - 0.06, [HB.x + 0.25, HB.y + 0.08, -1.1], [HB.x + 0.25, HB.y + 0.08, HB.z]),
  S(59.5, [LX + 0.7, 1.5, 1.7], [LX + 0.6, 1.4, -1.0]),
  S(c[16], [WX + 0.3, 1.75, 5.6], [WX + 0.3, 1.3, -1], { cut: true }),
  S(61.55, [WX + 0.85, 1.4, 3.6], [WX + 0.45, 1.1, -0.5], { glide: true }),
  S(infartoT + 0.35, [WX + 0.3, 1.2, 1.2], [WX + 0.25, 0.9, -0.25]),
  S(presT - 0.08, [WX - 0.35, 1.4, 1.9], [WX - 0.4, 1.15, -0.7]),
  S(c[17], [FX - 2.4, 1.45, 2.55], [FX - 2.4, 1.3, 0.2], { cut: true }),
  S(remedioT - 0.12, [FX - 1.6, 1.9, 6.4], [FX - 1.5, 1.1, -2.2]),
  S(END + 0.2, [FX - 1.6, 1.9, 6.9], [FX - 1.4, 1.1, -3.0], { glide: true }),
];
const camFn = k.shots(shots);

// ---------- carteles (2 grandes, ninguno antes de 2,5 s) ----------
const big = (o, size = 84) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
big(tag({ text: '+200 KM\nEN LA NIEVE', big: true, off: [540, 330], from: 2.6, to: c[1] - 0.1 }), 96);
big(tag({ text: 'EE. UU., 1955', big: true, off: [540, 300], from: 61.0, to: c[17] - 0.1 }), 108);
tag({ text: 'Vecino', at: () => T.hv, off: [150, -250], from: c[2] + 0.25, to: paraT - 0.3 });
tag({ text: 'Veterinario', at: () => T.hd, off: [-60, -280], from: c[5] + 0.2, to: sospT - 0.25 });
tag({ text: 'Trébol con moho', at: () => T.a.set(GX + 0.35, 0.3, 0.55), off: [0, -380], from: trebolT + 0.05, to: c[6] - 0.1 });
tag({ text: 'Químico', at: () => T.hq, off: [300, -430], from: quimicoT + 0.05, to: c[9] - 0.1 });

// ---------- sonidos ----------
sfx(0.0, 'roll', 0.55); sfx(c[1] + 0.08, 'thud', 0.7); sfx(c[1] + 0.12, 'clang', 0.4); 
sfx(rieT, 'pop', 0.45);
sfx(fardoT + 0.5, 'thud', 0.6); sfx(c[7] + 0.1, 'roll', 0.5);
sfx(27.45, 'tap', 0.6); sfx(27.65, 'tap', 0.6); sfx(27.85, 'tap', 0.6); sfx(cerradaT, 'clang', 0.25);
sfx(quimicoT - 0.6, 'tap', 0.4); sfx(poneT, 'pop', 0.6);
sfx(c[12] - 0.02, 'riser_to', 0.9); sfx(c[12] + 0.03, 'boom', 0.45);
sfx(curitaT + 0.1, 'puff', 0.4); sfx(c[14] + 0.2, 'thud', 0.4); sfx(dosisT + 0.3, 'splash', 0.35);
sfx(61.0, 'thud', 0.5); sfx(remedioT - 0.05, 'boom', 0.35);

k.follow(t => t < c[2] ? V(TX(t), 1.0, 0) : T.hg);
k.run(t => {
  for (const [s, d, ld] of TRK) { const tt = Math.max(t, s.t); const x = TX(tt); s.pos[0] = x + d[0]; s.look[0] = x + ld[0]; }
  const la = camFn(t);
  poseTruck(t); poseCampo(t); poseFarmer(t); poseLab(t); poseMicro(t); poseDesk(t); poseTarro(t); poseFardo(t); poseRuta(t);
  // signos
  k.glyphAt(gBang, T.hg, -0.42, 0.2, popIn(t, c[1] + 0.2, c[2] - 0.05), 0.1 * Math.sin(t * 8));
  ja.forEach((m, i) => { const u = ((t - rieT) * 1.2 + i * 0.5) % 1; k.glyphAt(m, T.hv, 0.42 + 0.1 * i, 0.05 + 0.3 * u, t > rieT - 0.1 && t < vendeT - 0.15 ? Math.sin(PI * u) : 0, 0.2 * (i ? 1 : -1)); });
  k.glyphAt(gQ, T.hg, -0.42, 0.2, popIn(t, 27.6, c[8] - 0.05), 0.15 * Math.sin(t * 6));
  k.glyphAt(gBangV, T.hd, 0.42, 0.18, popIn(t, sospT, trebolT + 0.2), 0.1 * Math.sin(t * 8));
  k.glyphAt(gBangC, T.hq, 0.42, 0.2, t >= c[10] && t < c[11] ? popIn(t, poneT - 0.05, trebol10T + 0.3) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(gQC, T.hq, -0.42, 0.2, t >= c[10] && t < c[11] ? popIn(t, coagulaT - 0.2, poneT - 0.1) : 0, 0.15 * Math.sin(t * 6));
  k.glyphAt(gBangK, T.hn, 0.36, 0.16, t >= c[13] && t < c[14] ? popIn(t, heridaT - 0.1, c[14] - 0.05) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(gBangN, T.hv, 0.42, 0.2, t >= c[17] ? popIn(t, remedioT - 0.05, END + 1) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(okC, T.hq, 0.42, 0.2, t >= c[11] && t < c[12] ? popIn(t, polvoT - 0.3, c[12] + 0.1) : 0, 0.1 * Math.sin(t * 5));
  sparkle.forEach((m, i) => { const on = t > mgT - 0.1 && t < c[12]; T.b.set(BAL.x + [-0.12, 0.1, 0.02][i], BAL.y + 0.25 + 0.04 * Math.sin(t * 6 + i), BAL.z); k.glyphAt(m, T.b, 0, 0, on ? 0.6 + 0.4 * Math.sin(t * 9 + i * 2) : 0, t * 2 + i); });
  const sw = t > c[3] + 0.2 && t < c[4] && false; sweat.visible = sw;
  // nieve alrededor del punto que mira la cámara (solo afuera)
  const ext = EXTERIOR(t), cp = k.camera.position;
  FLAKES.forEach((m, i) => { m.visible = !!ext; if (!ext) return; const d = m.userData;
    const y = la.y + 1.6 - (((t * d.sp + d.off) % 3.2) + 3.2) % 3.2;
    m.position.set(la.x + d.ox + 0.15 * Math.sin(t * 1.3 + i), y, la.z + d.oz);
    const dist = m.position.distanceTo(cp); m.scale.setScalar(clamp01(dist / 3.5) * 1.0 + 0.15); });
});
