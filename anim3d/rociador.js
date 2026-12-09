// Episodio: el rociador automático y su ampollita (canal En 60 Segundos, lote 5, variante control).
// Decorados lado a lado en x: DEPÓSITO (0: el instalador de overol azul, la escalera, el caño rojo con cinco
// rociadores, la pila de cajas, el dueño de traje gris con su vela), CINE (80: la pantalla con la película y,
// en x = 86, dos espectadores), COCINA (120: la abuela con el termómetro en la olla y la ampolla gigante de
// muestra), EDIFICIO (160: corte de un edificio con un rociador por cuarto).
//
// LISTA DE TOMAS (una cada ~1-2,5 s; [E] = qué suma cada eslabón). Primer segundo (§9): sin cartel antes de 2,5 s,
// cámara ya viajando en el cuadro 0 y el instalador ya enroscando.
//  0,0  depósito: el instalador arriba de la escalera ENROSCA el rociador (cámara en dolly desde el cuadro 0)
//  1,0  zoom a la ampolla roja con su burbujita                         [E] el objeto clave
//  2,35 el instalador la ajusta, contento; 3,4 plano general: cajas abajo, cinco rociadores en el caño
//  4,85 salta de la escalera y muestra las manos: "nadie la toca"; 5,45 la ampolla sola
//  6,75 el dueño (gris) se ríe con una vela en la mano; 8,4 primer plano: "ni una vela"; 9,4 los dos
// 10,31 CORTE noche: el depósito a oscuras; 11,65 la pila de cajas; 12,8 chispa y llama   [E] el fuego
// 14,4  el humo sube (viaje hacia el techo); 16,0 la ampolla quieta entre el humo          [E] el humo no la activa
// 17,3  flechas de aire caliente que suben; 19,9 el líquido se hincha, termómetro sube    [E] el calor llega
// 22,15 termómetro; 23,2 la ampolla tiembla sin burbuja; 24,3 "68 °C"; 25,3 REVIENTA      [E] LA revelación
// 26,8  el tapón cae; 27,75 lluvia sobre el fuego; 29,2 la llama bajo el agua              [E] el agua sale
// 30,39 CORTE cine: en la película se abren todos; 32,6 los espectadores ("!")            [E] el mito
// 33,3  la cruz roja sobre la pantalla; 34,5 CORTE depósito: la fila de cinco y el mapa de calor
// 36,65 solo se abre una ("SOLO UNA"); 38,0 la que tiene el fuego abajo; 39,2 la vecina seca ✓   [E] una sola
// 40,7  el chorro sobre la llama; 42,0 la llama se apaga, humo blanco                   [E] toda la fuerza
// 43,15 CORTE cocina: la abuela y el termómetro en la olla; 45,05 la columna sube         [E] analogía
// 46,45 la ampolla gigante de muestra: el líquido llena todo; 47,9 se raja               [E] el porqué
// 49,35 CORTE edificio en corte, un rociador por cuarto; 51,1 "+99 %"; 52,3 el cuarto con fuego; 53,6 el de al lado
// 54,63 CORTE depósito de día: una gota del rociador apaga la vela del dueño; 55,62 el instalador pone una ampolla nueva (loop)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, hills } from '/lib/decor.js';

const k = await setup('rociador');
const { scene, c, at, END, sfx, tag } = k;
const CX = 80, SPX = 86, KX = 120, EX = 160;
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), c: v3(), hp: v3(), hb: v3(), hg: v3(), s1: v3(), s2: v3() };

// ---------- tiempos ----------
const ampT = at('ampollita'), rojoT = at('rojo'), amp0T = at('ampolla', 3), apagaT = at('apaga'), solaT = at('sola');
const nadieT = at('nadie', c[1]), tocT = at('tocarla', c[1]);
const duenoT = at('dueno', c[2]), rieT = at('rie', c[2]), esoT = at('eso', c[2]), velaT = at('vela', c[2]);
const nocheT = at('noche', c[3]), rinconT = at('rincon', c[3]), fuegoT = at('fuego', c[3]), pilaT = at('pila', c[3]);
const humoT = at('humo', c[4]), llenaT = at('llena', c[4]), amp4T = at('ampolla', c[4]), mueveT = at('mueve', c[4]);
const aireT = at('aire', c[5]), subeT = at('sube', c[5]), liqT = at('liquido', c[5]), hinchT = at('hincharse', c[5]);
const lugarT = at('lugar', c[6]), sesentaT = at('sesenta', c[6]), gradosT = at('grados', c[6]), revT = at('revienta', c[6]);
const tapT = at('tapon', c[7]), aguaT = at('agua', c[7]), justoT = at('justo', c[7]), encimaT = at('encima', c[7]);
const pelT = at('peliculas', c[8]), abrenT = at('abren', c[8]), techo8T = at('techo', c[8]), vezT = at('vez', c[8]);
const realT = at('real', c[9]), noT = at('no', c[9]), cadaT = at('cada', c[9]), propioT = at('propio', c[9]);
const soloT = at('solo', c[10]), fuego10T = at('fuego', c[10]), demasT = at('demas', c[10]), secasT = at('secas', c[10]);
const fuerzaT = at('fuerza', c[11]), puntoT = at('punto', c[11]);
const termoT = at('termometro', c[12]), liq12T = at('liquido', c[12]), sube12T = at('sube', c[12]), pero12T = at('pero', c[12]), encT = at('encerrado', c[12]), irT = at('ir', c[12]);
const rocT = at('rociadores', c[13]), noventaT = at('noventa', c[13]), incT = at('incendios', c[13]), solo13T = at('solo', c[13]);
const vela14T = at('vela', c[14]), apagoT = at('apago', c[14]), amp14T = at('ampollita', c[14]);
const OUT_T = puntoT + 0.35;                 // la llama ya se apagó
const NEW_T = amp14T - 0.2;                  // la ampolla nueva (loop)

// =====================================================================================
// piezas
// =====================================================================================
const BRASS = 0xc99a3a, RED = 0xd8283a;
/** Rociador colgante (origen arriba, cuelga hacia -y): rosca, tuerca, horquilla, deflector, ampolla con líquido y burbuja, tapón. */
function makeSprinkler(parent, s = 1.6) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const head = new THREE.Group(); g.add(head);
  const add = (m, x, y, z = 0) => { m.position.set(x, y, z); head.add(m); return m; };
  add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 14), flat(BRASS)), 0.006), 0, -0.02);
  add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.03, 6), flat(BRASS)), 0.006), 0, -0.055);
  for (const sx of [-1, 1]) { const a = add(outlined(new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.16, 0.016), flat(BRASS)), 0.005), sx * 0.04, -0.145); a.rotation.z = sx * 0.1; }
  add(outlined(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.016), flat(BRASS)), 0.005), 0, -0.222);
  const defl = add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.007, 16), flat(BRASS)), 0.006), 0, -0.236);
  const glassMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false });
  const bulb = new THREE.Group(); bulb.position.set(0, -0.15, 0); head.add(bulb);
  const glass = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.0155, 0.1, 6, 14), glassMat), 0.004); bulb.add(glass);
  const liquid = new THREE.Mesh(new THREE.CapsuleGeometry(0.0115, 0.094, 6, 14), basic(RED)); bulb.add(liquid);
  const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.005, 0.07), basic(0xffffff)); shine.position.set(-0.006, 0.01, 0.017); bulb.add(shine);
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), basic(0xfff3f3)); bubble.position.set(0.002, 0.04, 0.012); bulb.add(bubble);
  const cap = add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.009, 14), flat(0xd9dde3)), 0.004), 0, -0.076);
  const capHome = cap.position.clone();
  return { g, head, bulb, glass, liquid, bubble, cap, capHome, defl,
    /** fill 0..1: el líquido se hincha y la burbuja se achica. shake 0..1 */
    set(t, { fill = 0, shake = 0, on = true } = {}) {
      bulb.visible = on;
      liquid.scale.set(1 + 0.3 * fill, 1 + 0.06 * fill, 1 + 0.3 * fill);
      bubble.scale.setScalar(Math.max(0.001, 1 - fill)); bubble.position.y = 0.04 + 0.006 * Math.sin(t * 7);
      glass.scale.setScalar(1 + 0.05 * fill * shake);
      bulb.position.x = 0.0025 * shake * Math.sin(t * 60);
      liquid.material.color.setHSL(0.985, 0.82, 0.42 + 0.08 * fill + 0.03 * Math.sin(t * 5));
    },
    deflWorld(out) { return defl.getWorldPosition(out); },
  };
}
/** Llamas: conos naranja y amarillo que titilan. */
function makeFire(n, size) {
  const g = new THREE.Group(); scene.add(g); const fl = [];
  for (let i = 0; i < n; i++) {
    const f = new THREE.Group(); g.add(f);
    const o = outlined(new THREE.Mesh(new THREE.ConeGeometry(size * 0.5, size * 1.4, 10), flat(0xff7a1a)), 0.014); o.position.y = size * 0.7; f.add(o);
    const y = new THREE.Mesh(new THREE.ConeGeometry(size * 0.28, size * 0.8, 10), basic(0xffd84a)); y.position.set(0, size * 0.42, size * 0.14); f.add(y);
    fl.push(f);
  }
  return { g, set(t, k0, places) { fl.forEach((f, i) => { const p = places[i % places.length]; f.visible = k0 > 0.02; if (!f.visible) return;
    f.position.set(p[0], p[1], p[2]); const s = Math.max(k0, 0.001) * (0.8 + 0.25 * Math.sin(t * 17 + i * 2.1)) * (p[3] || 1); f.scale.set(s, s * (0.9 + 0.3 * Math.sin(t * 23 + i)), s); f.rotation.z = 0.12 * Math.sin(t * 11 + i); }); } };
}
/** Humo / vapor: partículas que nacen en origin(tb) y suben. */
function makeSmoke(n, color, r, opacity = 0.75) {
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  return {
    hide() { list.forEach(m => { m.visible = false; }); },
    run(t, t0, t1, origin, { life = 1.6, rise = 1.2, grow = 2.2, spread = 0.25, cap = 99 } = {}) {
      list.forEach((m, i) => {
        const u = (((t - t0) / life + i / n) % 1 + 1) % 1, tb = t - u * life;
        if (tb < t0 || tb > t1 || t < t0) { m.visible = false; return; }
        m.visible = true; origin(tb, T.c);
        const s = Math.sin(i * 12.9898) * 0.5;
        m.position.set(T.c.x + s * spread * u * 2, Math.min(T.c.y + rise * u, cap), T.c.z + 0.05 * (i % 3));
        m.scale.setScalar(0.5 + grow * u); m.material.opacity = opacity * Math.sin(PI * Math.min(u * 1.3, 1));
      });
    },
  };
}
/** Lluvia de un rociador: gotas que salen del deflector en abanico. */
function makeSpray(n, { r = 0.013, reach = 1.0, drop = 2.6, speed = 1.5 } = {}) {
  const list = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), basic(0x6fc4ff)); m.scale.y = 2.6; m.visible = false; m.userData = { a: i * 2.399, sp: 0.55 + 0.45 * ((i * 37) % 11) / 10 }; scene.add(m); return m; });
  return {
    hide() { list.forEach(m => { m.visible = false; }); },
    /** k0 0..1 = cuánta agua; focus 0..1 = chorro más concentrado hacia abajo. */
    run(t, k0, o, focus = 0) {
      list.forEach((m, i) => {
        const d = m.userData, u = ((t * speed + i / n) % 1);
        m.visible = k0 > 0.05 && (i / n) < k0; if (!m.visible) return;
        const rr = reach * d.sp * u * (1 - 0.65 * focus);
        m.position.set(o.x + Math.cos(d.a) * rr, o.y - drop * u * u - 0.25 * u, o.z + Math.sin(d.a) * rr * 0.7);
      });
    },
  };
}
/** Flecha de aire caliente (cilindro + punta). */
function makeArrow(color = 0xff8a2a) {
  const g = new THREE.Group(); scene.add(g);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 8), mat); g.add(sh);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.13, 10), mat); tip.position.y = 0.19; g.add(tip);
  g.visible = false; return { g, mat };
}
/** Vela con llama (la del dueño). */
function makeCandle() {
  const g = new THREE.Group(); scene.add(g);
  const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.2, 14), flat(0xfff6e0)), 0.008); body.position.y = 0.1; g.add(body);
  const plate = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.015, 18), flat(0xc99a3a)), 0.006); g.add(plate);
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 6), INK); wick.position.y = 0.215; g.add(wick);
  const flame = new THREE.Group(); flame.position.y = 0.23; g.add(flame);
  const fo = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.09, 10), flat(0xff8a1a)), 0.005); fo.position.y = 0.045; flame.add(fo);
  const fy = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.05, 10), basic(0xffe066)); fy.position.set(0, 0.03, 0.012); flame.add(fy);
  return { g, flame };
}

// =====================================================================================
// DEPÓSITO (x = 0)
// =====================================================================================
const PIPE_Y = 2.85, PIPE_Z = -0.1, CEIL = 3.25;
surface(scene, tex.tiles({ base: '#c9c4b8', line: '#a8a293', n: 4, seed: 4 }, 10, 6), 20, 12, 0, 0.001, 1.5, true);
surface(scene, tex.bricks({ base: '#c98f6a', mortar: '#a86f50', rows: 10, cols: 5, seed: 6 }, 6, 1.6), 20, 4.2, 0, 2.1, -1.6);
k.plane(scene, 0x6d7480, 20, 12, 0, CEIL, 1.5).rotation.x = PI / 2;
for (let i = 0; i < 8; i++) block(scene, 0x5a616c, -7 + i * 2 - 0.08, -7 + i * 2 + 0.08, CEIL - 0.22, CEIL, 2.5, -1.6, 0.012);   // vigas
// ventanas: de día y de noche
const winDay = [], winNight = [];
for (const x of [-2.6, 2.6]) {
  winDay.push(windowPic(scene, 1.0, 0.8, x, 2.15, -1.58, { sky: '#9fd0ea', curtain: '#4f6f8f' }));
  winNight.push(picture(scene, 1.0, 0.8, x, 2.15, -1.575, (g, W, H) => { g.fillStyle = '#1e2448'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(W * 0.7, H * 0.3, 18, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) g.fillRect((i * 53) % W, (i * 31) % (H * 0.7), 3, 3); g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); }, 256));
}
// estantes con cajas al fondo
for (const x0 of [-4.6, 2.9]) {
  for (const y of [0.05, 0.85, 1.65]) block(scene, 0x7a5a3a, x0, x0 + 1.6, y, y + 0.06, -1.2, -1.55, 0.01);
  for (const sx of [0, 1.54]) block(scene, 0x5a4030, x0 + sx, x0 + sx + 0.06, 0, 1.75, -1.2, -1.55, 0.01);
  for (let j = 0; j < 6; j++) { const y = [0.11, 0.91, 1.71][j % 3], xx = x0 + 0.12 + (j > 2 ? 0.8 : 0.1); block(scene, j % 2 ? 0xd0a066 : 0xb8854f, xx, xx + 0.55, y, y + 0.42, -1.25, -1.5, 0.012); }
}
// el caño rojo con cinco rociadores
const pipe = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 11, 16), flat(0xc8302a)), 0.014); pipe.rotation.z = PI / 2; pipe.position.set(0, PIPE_Y + 0.05, PIPE_Z); scene.add(pipe);
for (let i = 0; i < 6; i++) block(scene, 0x3a3f4a, -4.5 + i * 1.8 - 0.015, -4.5 + i * 1.8 + 0.015, PIPE_Y + 0.05, CEIL - 0.2, PIPE_Z + 0.015, PIPE_Z - 0.015, 0.005);
const SPR_X = [-3.6, -1.8, 0, 1.8, 3.6], MAIN = 2;
const sprs = SPR_X.map(x => { const s = makeSprinkler(scene); s.g.position.set(x, PIPE_Y, PIPE_Z); return s; });
// termómetro colgado junto a la ampolla principal (la cifra como objeto)
const TH_X = 0.3, TH_Y = 2.47, TH_H = 0.42, TEMP0 = 20, TEMP1 = 80;
const thermo = picture(scene, 0.12, TH_H, TH_X, TH_Y, PIPE_Z + 0.02, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.fillRect(6, 6, W - 12, H - 12);
  g.fillStyle = '#e9edf2'; g.fillRect(W * 0.18, 16, W * 0.18, H - 50);
  g.fillStyle = '#1e1428'; g.font = '800 120px Montserrat'; g.textAlign = 'left'; g.textBaseline = 'middle';
  for (const v of [30, 40, 50, 60, 70]) { const y = 16 + (H - 66) * (1 - (v - TEMP0) / (TEMP1 - TEMP0)); g.fillRect(W * 0.38, y - 6, 50, 12); g.fillText(String(v), W * 0.52, y + 6); }
  const y68 = 16 + (H - 66) * (1 - (68 - TEMP0) / (TEMP1 - TEMP0)); g.fillStyle = '#d6302a'; g.fillRect(W * 0.1, y68 - 8, W * 0.4, 16);
}, 512);
k.stroke(scene, [[TH_X, TH_Y + TH_H / 2], [TH_X, PIPE_Y + 0.02]], 0.012, false, PIPE_Z + 0.015);
const thBulb = new THREE.Mesh(new THREE.CircleGeometry(0.018, 14), basic(0xe0302a)); thBulb.position.set(TH_X - 0.06 + 0.12 * 0.27, TH_Y - TH_H / 2 + 0.03, PIPE_Z + 0.025); scene.add(thBulb);
const thFill = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 1), basic(0xe0302a)); thFill.geometry.translate(0, 0.5, 0); thFill.position.set(TH_X - 0.06 + 0.12 * 0.27, TH_Y - TH_H / 2 + 0.03, PIPE_Z + 0.026); scene.add(thFill);
// (alto de la columna: de la base a la marca de la temperatura, en metros)
const colH = temp => { const H = Math.round(512 * TH_H / 0.12), y = 16 + (H - 66) * (1 - (temp - TEMP0) / (TEMP1 - TEMP0)); return (TH_H * (1 - y / H)) - 0.03; };
// la pila de cajas (el rincón)
const BOX = [];
for (const [x0, x1, y0, y1, z0, z1, col] of [[-0.55, 0.0, 0, 0.5, -0.5, -1.05, 0xc8955a], [0.02, 0.6, 0, 0.45, -0.48, -1.05, 0xb8854f], [-0.32, 0.25, 0.5, 0.95, -0.55, -1.0, 0xd0a066], [0.62, 1.0, 0, 0.36, -0.6, -1.0, 0xc8955a]]) {
  const b = block(scene, col, x0, x1, y0, y1, z0, z1, 0.014); BOX.push(b);
}
const boxMats = BOX.map(b => b.material);
// cinta "FRÁGIL" pintada en una caja (detalle)
picture(scene, 0.34, 0.12, -0.03, 0.72, -0.545, (g, W, H) => { g.fillStyle = '#e8d6a8'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8302a'; g.font = '800 64px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FRÁGIL', W / 2, H / 2 + 4); }, 256);
// la escalera
const LAD_X = -0.42, LAD_Z = 0.22, STEP_Y = 1.2;
for (const sx of [-0.27, 0.27]) { block(scene, 0x8a8f99, LAD_X + sx - 0.03, LAD_X + sx + 0.03, 0, 1.75, LAD_Z + 0.03, LAD_Z - 0.03, 0.01); const back2 = block(scene, 0x7a7f89, LAD_X + sx - 0.03, LAD_X + sx + 0.03, 0, 1.2, LAD_Z - 0.45, LAD_Z - 0.51, 0.01); }
for (const y of [0.3, 0.6, 0.9]) block(scene, 0xb9bec8, LAD_X - 0.27, LAD_X + 0.27, y - 0.02, y + 0.02, LAD_Z + 0.03, LAD_Z - 0.03, 0.008);
block(scene, 0xb9bec8, LAD_X - 0.3, LAD_X + 0.3, STEP_Y - 0.04, STEP_Y, LAD_Z + 0.1, LAD_Z - 0.48, 0.01);
// llave y caja de herramientas en el piso
block(scene, 0xc8302a, -1.6, -1.15, 0, 0.22, 0.2, -0.1, 0.012); block(scene, 0x2b2f3a, -1.45, -1.3, 0.22, 0.28, 0.08, 0.02, 0.008);
// charco (después del agua)
const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.9, 28), new THREE.MeshBasicMaterial({ color: 0x8fc8ef, transparent: true, opacity: 0, depthWrite: false })); puddle.rotation.x = -PI / 2; puddle.scale.set(1.3, 0.7, 1); puddle.position.set(0.1, 0.006, -0.25); scene.add(puddle);
// fondo con vida: un operario que pasa con una caja (solo de día)
const passer = k.walker({ toon: { shirt: 0x6b8f5a, hair: 0x23262d, detail: ['belt'] }, cx: 0, z: -1.0, speed: 0.55, off: 8.5, dir: -1, span: 12 });

// fuego, humo, aire caliente, agua
const fire = makeFire(7, 0.34), fireSmall = makeFire(3, 0.16);
const FIRE_P = [[-0.25, 0.95, -0.75], [0.05, 0.95, -0.72, 1.15], [0.3, 0.45, -0.7, 0.9], [-0.45, 0.5, -0.45, 0.8], [0.15, 0.95, -0.9, 0.9], [0.5, 0.45, -0.85, 0.75], [-0.1, 0.5, -0.47, 0.85]];
const fireLight = new THREE.PointLight(0xff7a2a, 0, 7, 1.2); fireLight.position.set(0.0, 1.3, -0.2); scene.add(fireLight);
const smoke = makeSmoke(14, 0x6c707a, 0.13, 0.7);
const layer = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), new THREE.MeshBasicMaterial({ color: 0x7a7e88, transparent: true, opacity: 0, depthWrite: false })); m.scale.set(1.6, 0.35, 1); m.position.set(-3.2 + i * 0.8, CEIL - 0.22 - 0.05 * (i % 2), -0.6 + 0.25 * (i % 3)); scene.add(m); return m; });
const whiteSmoke = makeSmoke(10, 0xf2f2f2, 0.12, 0.85);
const arrows = Array.from({ length: 5 }, () => makeArrow());
const spray = makeSpray(120);
const shards = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.008), new THREE.MeshBasicMaterial({ color: i % 3 ? 0xff6a7a : 0xffd0d6 })); m.visible = false; m.userData = { a: i / 12 * PI * 2 + 0.2, sp: 0.35 + (i % 4) * 0.12, rs: 7 + i }; scene.add(m); return m; });
const splashD = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), basic(0xbfe3fa)); m.visible = false; m.userData = { a: i * 0.63 }; scene.add(m); return m; });
const heat = SPR_X.map((x, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.75, 28), new THREE.MeshBasicMaterial({ color: i === MAIN ? 0xff3a1a : 0x3a7aff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = PI / 2; m.position.set(x, CEIL - 0.24, PIPE_Z - 0.1); scene.add(m); return m; });
const drip = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x5fb6f0)), 0.006); drip.scale.y = 1.4; drip.visible = false; scene.add(drip);
const drips2 = Array.from({ length: 5 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), flat(0x5fb6f0)), 0.005); m.scale.y = 1.4; m.visible = false; m.userData = { x: -1.6 + i * 0.85 + (i > 1 ? 0.3 : 0), off: i * 0.37 }; scene.add(m); return m; });
const candleSmoke = makeSmoke(6, 0xd8d8d8, 0.03, 0.8);

// personajes del depósito: instalador (azul) y dueño (gris)
const inst = makeToon({ shirt: 0x2f6fb8, hair: 0x3a2a1a, hat: { type: 'kepi', color: 0x24528a }, detail: ['belt', 'buttons', 'collar'], trim: 0xffd23a }); scene.add(inst.root);
const boss = makeToon({ shirt: 0x8a8f99, hair: 0x3b3b3b, mustache: true, detail: ['collar', 'tie', 'buttons'] }); scene.add(boss.root);
const candle = makeCandle();
const passerBox = block(scene, 0xd0a066, -0.2, 0.2, 0, 0.3, 0.18, -0.18, 0.01); passerBox.visible = false;

// =====================================================================================
// CINE (x = 80): la pantalla; espectadores en x = 86
// =====================================================================================
surface(scene, tex.stripes({ a: '#6a1f2e', b: '#5a1826', dot: '#5a1826', n: 10 }, 8, 1), 16, 6, CX + 3, 2.6, -1.8);
surface(scene, tex.tiles({ base: '#3a2a3a', line: '#2a1e2a', n: 4, seed: 9 }, 8, 4), 16, 8, CX + 3, 0.001, 1.5, true);
k.plane(scene, 0x2a1e2a, 16, 8, CX + 3, 5.0, 1.5).rotation.x = PI / 2;
const SCR_W = 2.0, SCR_H = 1.3, SCR_Y = 2.05;
block(scene, 0x1e1428, CX - SCR_W / 2 - 0.08, CX + SCR_W / 2 + 0.08, SCR_Y - SCR_H / 2 - 0.08, SCR_Y + SCR_H / 2 + 0.08, -1.7, -1.78, 0.01);
const movieCv = document.createElement('canvas'); movieCv.width = 640; movieCv.height = 416;
const movieTex = new THREE.CanvasTexture(movieCv); movieTex.colorSpace = THREE.SRGBColorSpace;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCR_W, SCR_H), new THREE.MeshBasicMaterial({ map: movieTex })); screen.position.set(CX, SCR_Y, -1.69); scene.add(screen);
function drawMovie(t) {
  const g = movieCv.getContext('2d'), W = movieCv.width, H = movieCv.height;
  g.fillStyle = '#f3dfb6'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c9b48d'; g.fillRect(0, H * 0.78, W, H * 0.22);
  g.fillStyle = '#5a616c'; g.fillRect(0, 0, W, 34); g.fillStyle = '#c8302a'; g.fillRect(0, 34, W, 12);
  const n = 7, on = lin(t, abrenT - 0.1, abrenT + 0.25);
  for (let i = 0; i < n; i++) {
    const x = 50 + i * (W - 100) / (n - 1);
    g.fillStyle = '#c99a3a'; g.fillRect(x - 6, 46, 12, 20); g.fillRect(x - 16, 64, 32, 6);
    if (on > 0) { g.strokeStyle = 'rgba(70,150,230,0.9)'; g.lineWidth = 4;
      for (let j = 0; j < 9; j++) { const a = -0.9 + j * 0.225, u = ((t * 2.2 + j * 0.13 + i * 0.07) % 1); const len = 260 * on;
        const x0 = x + Math.sin(a) * 30 * u, y0 = 72 + len * u * 0.25; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.sin(a) * 40, y0 + 40); g.stroke();
        g.beginPath(); g.moveTo(x + Math.sin(a) * 120 * u, 72 + len * u); g.lineTo(x + Math.sin(a) * 120 * u + Math.sin(a) * 10, 72 + len * u + 22); g.stroke(); } }
  }
  // gente empapada que corre con los brazos arriba
  for (let i = 0; i < 6; i++) {
    const x = ((i * 117 + t * (i % 2 ? 60 : -50)) % (W + 80) + W + 80) % (W + 80) - 40, y = H * 0.8, b = 6 * Math.abs(Math.sin(t * 9 + i));
    g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y - 40 - b); g.lineTo(x, y - 80 - b); g.moveTo(x, y - 40 - b); g.lineTo(x - 14, y - b); g.moveTo(x, y - 40 - b); g.lineTo(x + 14, y - b);
    g.moveTo(x, y - 74 - b); g.lineTo(x - 20, y - 104 - b); g.moveTo(x, y - 74 - b); g.lineTo(x + 20, y - 104 - b); g.stroke();
    g.fillStyle = ['#e07a3a', '#3a9a7a', '#7a5ac8'][i % 3]; g.beginPath(); g.arc(x, y - 96 - b, 16, 0, 7); g.fill(); g.stroke();
  }
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H);
  movieTex.needsUpdate = true;
}
const bigX = picture(scene, SCR_W * 0.9, SCR_H * 0.9, CX, SCR_Y, -1.66, (g, W, H) => { g.strokeStyle = '#1e1428'; g.lineCap = 'round'; g.lineWidth = 54; g.beginPath(); g.moveTo(40, 40); g.lineTo(W - 40, H - 40); g.moveTo(W - 40, 40); g.lineTo(40, H - 40); g.stroke();
  g.strokeStyle = '#e0302a'; g.lineWidth = 34; g.stroke(); }, 512);
// butacas: frente a la pantalla (de espaldas, con siluetas) y la fila de los espectadores
for (const z of [0.9, 1.7]) for (let i = 0; i < 6; i++) { const x = CX - 1.25 + i * 0.5; block(scene, 0xa8283a, x - 0.21, x + 0.21, 0, 0.8, z + 0.12, z - 0.02, 0.012);
  if ((i + (z > 1 ? 1 : 0)) % 2 === 0) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), basic(0x1e1428)); h.position.set(x, 0.98, z - 0.05); scene.add(h); } }
for (let i = 0; i < 5; i++) { const x = SPX - 1.0 + i * 0.5; block(scene, 0xa8283a, x - 0.21, x + 0.21, 0, 0.78, 0.82, 0.68, 0.012); block(scene, 0x8a2030, x - 0.21, x + 0.21, 0, 0.95, -0.55, -0.7, 0.012); }
for (let i = 0; i < 6; i++) { const x = SPX - 1.25 + i * 0.5; block(scene, 0x7a1a28, x - 0.21, x + 0.21, 0.2, 1.25, -1.2, -1.35, 0.012); }
const specA = makeToon({ shirt: 0xf08a24, hair: 0x2b2118, detail: ['stripes'] }); scene.add(specA.root);
const specB = makeToon({ shirt: 0x3aa58f, hair: 0xc8763a }); scene.add(specB.root);
const popcorn = new THREE.Group(); scene.add(popcorn);
{ const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.2, 16), flat(0xffffff)), 0.008); popcorn.add(cup);
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.2), basic(0xd6302a)); s.position.set(-0.07 + i * 0.047, 0, 0.1); popcorn.add(s); }
  for (let i = 0; i < 7; i++) { const p = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), flat(0xfff0b0)), 0.005); p.position.set(-0.06 + (i % 4) * 0.04, 0.11 + 0.025 * (i % 2), -0.02 + 0.02 * (i % 3)); popcorn.add(p); } }
const screenLight = new THREE.PointLight(0x9fc8ff, 0, 6, 1); screenLight.position.set(SPX, 1.7, 1.8); scene.add(screenLight);

// =====================================================================================
// COCINA (x = 120)
// =====================================================================================
surface(scene, tex.tiles({ base: '#f3ead2', line: '#d9cba6', n: 6, seed: 12 }, 8, 3), 10, 4, KX, 2.0, -1.0);
surface(scene, tex.tiles({ base: '#d9b07a', line: '#b98f58', n: 4, seed: 13 }, 6, 4), 10, 8, KX, 0.001, 1.5, true);
windowPic(scene, 0.9, 0.75, KX - 1.3, 2.0, -0.98, { sky: '#9fd0ea', curtain: '#3f9a5a' });
for (let i = 0; i < 3; i++) { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 14), flat([0xd6402e, 0x3f8f5a, 0xe0b030][i])), 0.008); p.rotation.x = PI / 2; p.position.set(KX + 1.0 + i * 0.3, 2.3, -0.96); scene.add(p); }
// cocina (hornalla) y olla
block(scene, 0xf4f1e8, KX - 0.5, KX + 0.5, 0, 0.9, -0.3, -0.95, 0.016);
block(scene, 0x2b2f3a, KX - 0.45, KX + 0.45, 0.9, 0.93, -0.35, -0.9, 0.01);
for (const dx of [-0.3, -0.1, 0.1, 0.3]) { const kn = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), INK); kn.position.set(KX + dx, 0.78, -0.295); scene.add(kn); }
block(scene, 0x5d6772, KX - 0.42, KX + 0.42, 0.25, 0.65, -0.29, -0.3, 0.01);
const flameK = makeFire(5, 0.06);
const pot = new THREE.Group(); pot.position.set(KX, 0.93, -0.62); scene.add(pot);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.26, 26), flat(0xb9bec8)), 0.014); b.position.y = 0.13; pot.add(b);
  for (const sd of [-1, 1]) block(pot, 0x2b2f3a, sd * 0.22, sd * 0.36, 0.2, 0.24, 0.035, -0.035, 0.008);
  const w = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), basic(0x7cc4f0)); w.rotation.x = -PI / 2; w.position.y = 0.245; pot.add(w); }
const potSteam = makeSmoke(8, 0xe8eef3, 0.06, 0.8);
// el termómetro de la abuela (grande, de vidrio)
const KT = V(KX + 0.06, 1.28, -0.58), KT_L = 0.62;
const kThermo = new THREE.Group(); kThermo.position.copy(KT); kThermo.rotation.z = -0.12; scene.add(kThermo);
{ const gl = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.04, KT_L, 6, 16), new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.55, depthWrite: false })), 0.008); kThermo.add(gl);
  const bb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), basic(0xe0302a)); bb.position.y = -KT_L / 2 - 0.01; kThermo.add(bb);
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(i % 2 ? 0.03 : 0.05, 0.008), INK); m.position.set(0.02, -KT_L / 2 + 0.12 + i * 0.07, 0.042); kThermo.add(m); } }
const kCol = new THREE.Mesh(new THREE.PlaneGeometry(0.032, 1), basic(0xe0302a)); kCol.geometry.translate(0, 0.5, 0); kCol.position.set(0, -KT_L / 2, 0.041); kThermo.add(kCol);
const kTop = new THREE.Mesh(new THREE.CircleGeometry(0.011, 10), basic(0xe0302a)); kTop.position.z = 0.0415; kThermo.add(kTop);
// la mesada con la ampolla gigante de muestra
block(scene, 0xe6d8b8, KX + 0.55, KX + 1.9, 0.86, 0.92, -0.25, -0.95, 0.014);
block(scene, 0x9a6638, KX + 0.58, KX + 1.87, 0, 0.86, -0.3, -0.92, 0.014);
for (const x of [KX + 0.9, KX + 1.5]) { const kn = new THREE.Mesh(new THREE.CircleGeometry(0.03, 10), INK); kn.position.set(x, 0.7, -0.295); scene.add(kn); }
const BIG = V(KX + 1.22, 1.33, -0.6);
const bigS = makeSprinkler(scene, 4.2); bigS.g.position.set(BIG.x, BIG.y + 0.62, BIG.z);
block(scene, 0x3a3f4a, BIG.x - 0.02, BIG.x + 0.02, BIG.y + 0.62, 2.6, BIG.z + 0.02, BIG.z - 0.02, 0.006);
block(scene, 0x7a5a3a, BIG.x - 0.25, BIG.x + 0.25, 0.92, 0.97, BIG.z + 0.2, BIG.z - 0.2, 0.01);
const cracks = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.05 + 0.02 * (i % 3)), INK); m.visible = false; scene.add(m); m.userData = { dx: [-0.035, 0.03, -0.02, 0.04, 0.0][i], dy: [0.08, 0.03, -0.06, -0.1, 0.14][i], r: [0.5, -0.6, 0.9, -0.3, 0.2][i] }; return m; });
const abuela = makeToon({ shirt: 0xb05a8a, hair: 0xe9e6e0, detail: ['apron', 'collar'], trim: 0x3f9a5a }); scene.add(abuela.root);

// =====================================================================================
// EDIFICIO (x = 160): corte con un rociador por cuarto
// =====================================================================================
surface(scene, tex.grass({}, 20, 8), 60, 24, EX, 0.001, -2, true);
hills(scene, EX, -14, [[-14, 6, 0xa9d3a2], [-3, 7, 0x97c88f], [9, 6.5, 0xa9d3a2], [20, 7, 0x97c88f]]);
for (const [x, y, s] of [[-4, 6.2, 1.1], [3.5, 7.4, 1], [-1, 8.6, 0.9], [5.5, 5.4, 0.8]]) k.cloud(EX + x, y, -10, s);
for (let i = 0; i < 6; i++) k.tree(EX - 5.5 + i * 2.2 + (i > 2 ? 2.2 : 0), -2.5 - (i % 2) * 0.6, { h: 2 + (i % 2) * 0.5, leaf: i % 2 ? 0x5fae4d : 0x4f9a45 });
k.birds([[EX - 1, 5.6, 0], [EX + 2, 6.2, 6]], -6);
const BW0 = EX - 1.65, BW1 = EX + 1.65, FH = 1.2, BZ0 = 0.4, BZ1 = -0.8;
const roomCols = [['#f2d49b', '#bfe0c8'], ['#cfe0f2', '#f2c6c6'], ['#e8d9f2', '#f7e6b0']];
for (let f = 0; f < 3; f++) for (let r = 0; r < 2; r++) {
  const x0 = r ? EX : BW0, x1 = r ? BW1 : EX, y0 = f * FH;
  picture(scene, x1 - x0, FH, (x0 + x1) / 2, y0 + FH / 2, BZ1, (g, W, H) => { g.fillStyle = roomCols[f][r]; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,0.06)'; for (let i = 0; i < 8; i++) g.fillRect(i * W / 8, 0, 3, H);
    g.fillStyle = '#ffffff'; g.fillRect(W * 0.6, H * 0.25, W * 0.25, H * 0.3); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(W * 0.6, H * 0.25, W * 0.25, H * 0.3); }, 256);
  block(scene, 0x9a6638, x0 + 0.2, x0 + 0.75, y0 + 0.1, y0 + 0.42, BZ1 + 0.45, BZ1 + 0.05, 0.01);         // mueble
}
for (let f = 0; f <= 3; f++) block(scene, 0xe6e1d3, BW0 - 0.08, BW1 + 0.08, f * FH - (f ? 0.06 : 0), f * FH + 0.08, BZ0, BZ1, 0.016);
for (const x of [BW0, EX, BW1]) block(scene, 0xd9d2c0, x - 0.06, x + 0.06, 0, 3 * FH, BZ0, BZ1, 0.014);
block(scene, 0xc8443a, BW0 - 0.15, BW1 + 0.15, 3 * FH + 0.08, 3 * FH + 0.25, BZ0 + 0.05, BZ1 - 0.05, 0.016);
const eSprs = []; for (let f = 0; f < 3; f++) for (let r = 0; r < 2; r++) { const s = makeSprinkler(scene, 1.25); s.g.position.set(r ? EX + 0.82 : EX - 0.82, (f + 1) * FH - 0.06, -0.2); eSprs.push(s);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), flat(0xc8302a)); p.rotation.z = PI / 2; p.position.set(r ? EX + 0.82 : EX - 0.82, (f + 1) * FH - 0.07, -0.2); scene.add(p); }
const FIRE_ROOM = 3;                                   // piso 1 (el del medio), cuarto derecho
const eFire = makeFire(4, 0.3), eSpray = makeSpray(30, { r: 0.016, reach: 0.55, drop: 1.6, speed: 1.6 });
const eSmoke = makeSmoke(6, 0x8a8f99, 0.08, 0.6);
const tenantG = new THREE.Group(); tenantG.position.set(EX - 0.75, FH + 0.08, -0.1); tenantG.scale.setScalar(0.62); scene.add(tenantG);
const tenant = makeToon({ shirt: 0xe07a3a, hair: 0x6b4a2a }); tenantG.add(tenant.root);
const tenant2G = new THREE.Group(); tenant2G.position.set(EX - 0.85, 0.08, -0.1); tenant2G.scale.setScalar(0.62); scene.add(tenant2G);
const tenant2 = makeToon({ shirt: 0x7a5ac8, hair: 0x2b2118, detail: ['collar'] }); tenant2G.add(tenant2.root);

// ---------- signos ----------
const haha = [k.glyph('JA', '#ffffff', 0.22), k.glyph('JA', '#ffffff', 0.22)];
const bangBoss = k.glyph('!', '#ffd23a', 0.34), bangA = k.glyph('!', '#ffd23a', 0.3), bangB = k.glyph('!', '#ffd23a', 0.3);
const okDry = k.glyph('✓', '#59c36a', 0.16), okDry2 = k.glyph('✓', '#59c36a', 0.16), bangAb = k.glyph('!', '#ffd23a', 0.3);
const sweat = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x7cc4f0)), 0.008); sweat.scale.y = 1.4; scene.add(sweat); sweat.visible = false;

// overlay de noche (debajo de los carteles)
const nightDiv = document.createElement('div');
Object.assign(nightDiv.style, { position: 'absolute', left: '0', top: '0', width: '1080px', height: '1920px', pointerEvents: 'none', background: 'rgba(14,22,70,1)', opacity: '0' });
document.body.insertBefore(nightDiv, document.getElementById('post'));
const AMB = scene.children.find(o => o.isAmbientLight), SUN = k.light.sun;

// =====================================================================================
// posar todo
// =====================================================================================
const NIGHT = t => t >= c[3] && t < c[12];
const IN_CINE = t => t >= c[8] && t < cadaT - 0.06;
const fireK = t => t < fuegoT - 0.1 ? 0 : t < OUT_T ? (0.55 * prog(t, fuegoT - 0.1, fuegoT + 0.9) + 0.45 * prog(t, fuegoT + 0.5, c[5])) * (1 - 0.3 * prog(t, encimaT, encimaT + 0.6)) * (1 - prog(t, fuerzaT, OUT_T)) : 0;
const fillK = t => prog(t, liqT - 0.2, hinchT + 0.5) * 0.75 + 0.25 * prog(t, c[6], lugarT + 0.2);
const tempAt = t => t < c[5] ? 24 + 4 * prog(t, fuegoT, c[5]) : t < revT ? 28 + 40 * clamp01(prog(t, aireT, sesentaT + 0.1)) : 68;
const sprayK = t => t < aguaT - 0.35 ? 0 : t < OUT_T + 0.9 ? prog(t, aguaT - 0.35, aguaT + 0.2) : 0;

function poseDeposito(t) {
  const on = t < c[8] || (t >= cadaT - 0.06 && t < c[12]) || t >= c[14] - 0.02;
  const night = NIGHT(t);
  AMB.intensity = night ? 0.75 : 1.72; SUN.intensity = night ? 0.75 : 2.05;
  nightDiv.style.opacity = String(night ? (IN_CINE(t) ? 0.12 : 0.24) : 0);
  winDay.forEach(m => { m.visible = !night; }); winNight.forEach(m => { m.visible = night; });
  passer.root.visible = !night && t < c[3];
  // ---- rociadores ----
  const final = t >= c[14] - 0.02;
  const fill = night ? fillK(t) : 0, shake = night ? win(t, lugarT - 0.6, revT, 0.2) : 0;
  sprs.forEach((s, i) => {
    if (i !== MAIN) { s.set(t, { fill: 0, on: true }); return; }
    const intact = t < revT || t >= NEW_T || (t < c[3]);
    s.set(t, { fill: intact && night ? fill : 0, shake, on: intact });
    // enroscado (cuadro 0 y loop)
    const screw = t < rojoT + 0.2 ? 1 - prog(t, 0, rojoT + 0.2) : final ? 1 - prog(t, NEW_T, END) : 0;
    s.head.rotation.y = screw * 6.5 + (t < rojoT ? t * 0.0 : 0);
    s.g.position.y = PIPE_Y - 0.03 * screw;
    // el tapón cae
    const cu = t - (tapT - 0.15);
    if (night && cu > 0 && t < NEW_T) { s.cap.position.set(s.capHome.x + 0.02 * cu, s.capHome.y - Math.min(1.75, 2.2 * cu * cu + 0.15 * cu) / 1.6, s.capHome.z + 0.05 * cu); s.cap.rotation.x = cu * 9; s.cap.visible = cu < 1.2; }
    else { s.cap.position.copy(s.capHome); s.cap.rotation.x = 0; s.cap.visible = t < revT || t >= NEW_T || t < c[3]; }
  });
  const M = sprs[MAIN];
  // termómetro
  const temp = tempAt(t);
  thFill.scale.y = Math.max(0.01, colH(Math.min(temp, 68)));
  // vidrio que vuela
  shards.forEach(m => { const u = t - revT, d = m.userData; m.visible = night && u > 0 && u < 0.9; if (!m.visible) return;
    M.bulb.getWorldPosition(T.a); m.position.set(T.a.x + Math.cos(d.a) * d.sp * u, T.a.y + Math.sin(d.a) * d.sp * u * 0.6 - 1.6 * u * u, T.a.z + 0.15 * u + 0.05); m.rotation.set(u * d.rs, u * d.rs * 0.7, 0); });
  // fuego
  const fk = night ? fireK(t) : 0;
  fire.set(t, on ? fk : 0, FIRE_P);
  fireSmall.set(t, on && night && t > fuegoT - 0.4 && t < fuegoT + 0.3 ? popIn(t, fuegoT - 0.4, fuegoT + 0.3) : 0, [[0.05, 0.96, -0.62], [-0.08, 0.96, -0.66], [0.15, 0.96, -0.7]]);
  fireLight.intensity = on ? 3.2 * fk * (0.85 + 0.15 * Math.sin(t * 19)) : 0;
  boxMats.forEach(m => { if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).lerp(new THREE.Color(0x4a3426), t >= c[3] ? 0.75 * prog(t, fuegoT, OUT_T) : 0); });
  // humo
  if (on && night && t > fuegoT && t < c[12]) smoke.run(t, fuegoT, OUT_T, (tb, o) => o.set(0.15 * Math.sin(tb * 3), 1.1, -0.7), { life: 2.0, rise: 2.0, grow: 2.6, spread: 0.35, cap: CEIL - 0.25 }); else smoke.hide();
  const lay = on && night ? prog(t, humoT - 0.2, c[5]) * (1 - 0.5 * prog(t, OUT_T, c[12])) * (1 - 0.65 * win(t, cadaT - 0.1, demasT + 0.6, 0.3)) : 0;
  layer.forEach((m, i) => { m.visible = lay > 0.01; m.material.opacity = 0.62 * lay; m.position.x = -3.2 + i * 0.8 + 0.15 * Math.sin(t * 0.7 + i); m.scale.x = 1.6 * (0.6 + 0.4 * lay); });
  if (on && night && t > puntoT - 0.3 && t < c[12]) whiteSmoke.run(t, puntoT - 0.3, puntoT + 0.9, (tb, o) => o.set(0.1 * Math.sin(tb * 4), 0.95, -0.72), { life: 1.4, rise: 1.4, grow: 2.4, spread: 0.3 }); else whiteSmoke.hide();
  // flechas de aire caliente
  const arK = on && night ? win(t, aireT - 0.5, revT + 0.1, 0.3) : 0;
  arrows.forEach((a, i) => { const u = ((t * 0.55 + i / arrows.length) % 1); a.g.visible = arK > 0.02; if (!a.g.visible) return;
    const x0 = [-0.35, 0.3, -0.1, 0.45, 0.1][i], z0 = -0.6;
    a.g.position.set(lerp(x0, 0, u * u), lerp(1.25, 2.3, u), lerp(z0, PIPE_Z + 0.08, u)); a.g.rotation.z = -(0 - x0) * 0.6 * (1 - u * 0.5);
    a.mat.opacity = arK * Math.sin(PI * Math.min(u * 1.2, 1)) * 0.9; a.g.scale.setScalar(0.8 + 0.3 * u); });
  // agua
  M.deflWorld(T.b);
  const sk = on && night ? sprayK(t) : 0;
  if (sk > 0) spray.run(t, sk, T.b, prog(t, fuerzaT - 0.3, fuerzaT + 0.3) * 0.8); else spray.hide();
  splashD.forEach((m, i) => { const u = ((t * 2.2 + i / 10) % 1), d = m.userData; m.visible = sk > 0.3 && on; if (!m.visible) return; m.position.set(0.05 + Math.cos(d.a * 3) * 0.4 * u, 0.98 + 0.25 * Math.sin(PI * u), -0.75 + Math.sin(d.a * 3) * 0.25 * u); });
  puddle.material.opacity = (t > aguaT && night ? 0.45 * prog(t, aguaT, aguaT + 3) : 0) + (final ? 0.45 : 0);
  heat.forEach((m, i) => { const hk = on && night ? win(t, cadaT, demasT + 0.4, 0.3) : 0; m.visible = hk > 0.01; m.material.opacity = (i === MAIN ? 0.55 : 0.42) * hk * (0.85 + 0.15 * Math.sin(t * 6 + i)); });
  // la gota final que apaga la vela
  const du = lin(t, apagoT - 0.55, apagoT - 0.05);
  drip.visible = final && du > 0 && du < 1; if (drip.visible) drip.position.set(T.b.x, lerp(T.b.y - 0.04, 1.33, du * du), T.b.z);
  drips2.forEach(m => { const d = m.userData, u = ((t * 0.8 + d.off) % 1); m.visible = final && t < NEW_T; if (!m.visible) return; m.position.set(d.x, lerp(CEIL - 0.25, 0.05, u * u), -0.3); });

  // ---------- instalador ----------
  const instOn = t < c[3] || final;
  inst.root.visible = instOn;
  if (instOn) {
    let p;
    const onLadder = t < c[1] + 0.25 || final;
    const sw = T.a.set(Math.cos(t * 9) * 0.03, Math.sin(t * 9) * 0.02, 0);
    if (onLadder) {
      const scr = t < rojoT + 0.2 || (final && t > NEW_T - 0.3);
      p = { x: LAD_X, y: STEP_Y, z: LAD_Z, face: 0.55, squash: breathe(t),
        handR: V(0.0 + (scr ? sw.x : 0), PIPE_Y - 0.13 + (scr ? sw.y : 0), PIPE_Z + 0.06), wR: 1,
        handL: t < apagaT ? V(LAD_X + 0.3, STEP_Y + 0.95, LAD_Z + 0.12) : V(LAD_X + 0.32, STEP_Y + 1.0, LAD_Z + 0.25), wL: t < apagaT || final ? 1 : 0.8,
        look: t < solaT ? V(0.15, PIPE_Y - 0.1, 1.1) : V(LAD_X + 0.4, STEP_Y + 1.3, 3),
        ...(final ? moodAt(t, [[0, 'effort'], [NEW_T + 0.4, 'happy']]) : moodAt(t, [[0, 'effort'], [apagaT - 0.2, 'happy']])) };
      if (final && t < NEW_T - 0.3) { p.handR = V(LAD_X + 0.3, STEP_Y + 1.0, LAD_Z + 0.3); p.look = V(0.3, 1.4, 0.5); p.mood = 'happy'; p.mood2 = 'happy'; }
    } else {
      const u = lin(t, c[1] + 0.25, c[1] + 0.7), landed = t > c[1] + 0.7;
      const X1 = -0.78, Z1 = 0.55;
      p = { x: lerp(LAD_X, X1, u), y: landed ? 0 : STEP_Y * (1 - u) + 0.35 * 4 * u * (1 - u), z: lerp(LAD_Z, Z1, u), face: 0.45, squash: breathe(t) * settle(t, c[1] + 0.7, 0.15),
        handL: t < c[2] ? V(X1 - 0.38, 1.45 + 0.04 * Math.sin(t * 6), Z1 + 0.25) : V(X1 - 0.2, 0.75, Z1 + 0.3), wL: t < c[2] ? win(t, c[1] + 0.6, c[2], 0.15) : 0.6,
        handR: t < c[2] ? V(X1 + 0.38, 1.45 + 0.04 * Math.sin(t * 6 + 1), Z1 + 0.25) : V(X1 + 0.25, 0.95, Z1 + 0.32), wR: t < c[2] ? win(t, c[1] + 0.6, c[2], 0.15) : 0.7,
        look: t < c[2] ? V(X1 + 0.2, 1.4, 3.2) : V(1.0, 1.4, 0.6), tilt: t > esoT ? 0.08 : 0,
        ...moodAt(t, [[0, 'happy'], [esoT, 'sly'], [velaT + 0.2, 'angry']]) };
    }
    inst.pose(alive({ blink: blinkAt(t, 0.3), ...p }, t, 0.4)); inst.head.getWorldPosition(T.hp);
  }
  // ---------- dueño ----------
  const bossOn = t < c[3] || final;
  boss.root.visible = bossOn; candle.g.visible = bossOn;
  if (bossOn) {
    let pb, cpos;
    if (!final) {
      const BXh = 0.88, BZ = 0.6, laugh = win(t, rieT - 0.1, c[3], 0.15);
      cpos = V(BXh - 0.32, 1.0 + 0.02 * Math.sin(t * 3), BZ + 0.35);
      pb = { x: BXh, z: BZ, face: -0.45, y: hop(t, rieT, 0.07), squash: breathe(t, 1) * (1 - 0.05 * laugh * Math.abs(Math.sin(t * 14))), lean: -0.12 * laugh,
        look: t < c[2] ? V(0, PIPE_Y - 0.1, PIPE_Z) : t < esoT ? V(BXh - 0.3, 1.45, 4) : V(BXh - 0.9, 1.45, 3),
        handL: cpos.clone().add(V(0, 0.02, 0)), wL: 1,
        handR: laugh > 0.3 ? V(BXh + 0.15, 1.0 + 0.04 * Math.abs(Math.sin(t * 12)), BZ + 0.38) : V(BXh + 0.3, 0.8, BZ + 0.2), wR: laugh,
        ...moodAt(t, [[0, 'sly'], [rieT - 0.15, 'happy']]) };
    } else {
      const BXh = 0.42, BZ = 0.22, ok = t > apagoT;
      cpos = V(T.b.x, 1.1, T.b.z);
      pb = { x: BXh, z: BZ, face: -0.5, y: hop(t, apagoT, 0.08), squash: breathe(t, 1) * settle(t, apagoT + 0.3, 0.1),
        look: t < apagoT - 0.1 ? V(T.b.x, 1.3, 1.0) : V(T.b.x, PIPE_Y, 1.6), handL: cpos.clone(), wL: 1, handR: ok ? V(BXh + 0.3, 1.0, BZ + 0.35) : null, wR: ok ? 0.8 : 0,
        ...moodAt(t, [[0, 'sly'], [apagoT, 'surprised']]) };
    }
    boss.pose(alive({ blink: blinkAt(t, 1.1), ...pb }, t, 2.2)); boss.head.getWorldPosition(T.hb);
    candle.g.position.copy(cpos).add(V(0, -0.02, 0.03));
    const lit = !final || t < apagoT;
    candle.flame.visible = lit; candle.flame.scale.set(1, 1 + 0.15 * Math.sin(t * 21), 1); candle.flame.rotation.z = 0.12 * Math.sin(t * 13);
    if (final && t > apagoT && t < apagoT + 1.4) { candle.g.getWorldPosition(T.c); candleSmoke.run(t, apagoT, apagoT + 0.8, (tb, o) => o.set(T.c.x, T.c.y + 0.25, T.c.z), { life: 0.8, rise: 0.4, grow: 2.5, spread: 0.1 }); } else candleSmoke.hide();
  } else candleSmoke.hide();
  haha.forEach((m, i) => { const u = ((t - rieT) * 1.2 + i * 0.5) % 1; k.glyphAt(m, T.hb, -0.32 - 0.08 * i, 0.15 + 0.25 * u, bossOn && t > rieT - 0.1 && t < c[3] - 0.1 ? Math.sin(PI * u) : 0, 0.2 * (i ? 1 : -1)); });
  k.glyphAt(bangBoss, T.hb, 0.38, 0.22, bossOn && final ? popIn(t, apagoT + 0.05, END + 1) : 0, 0.1 * Math.sin(t * 8));
  const swt = instOn && t > esoT && t < c[3]; sweat.visible = swt; if (swt) { const u = (t * 1.4) % 1; sweat.position.set(T.hp.x - 0.3, T.hp.y + 0.15 - 0.3 * u, T.hp.z + 0.2); }
  // las vecinas secas
  sprs[MAIN + 1].deflWorld(T.s1); sprs[MAIN - 1].deflWorld(T.s2);
  k.glyphAt(okDry, T.s1, 0.0, -0.18, on && night ? popIn(t, demasT - 0.1, c[11]) : 0, 0.1 * Math.sin(t * 5));
  k.glyphAt(okDry2, T.s2, 0.0, -0.18, on && night ? popIn(t, demasT + 0.1, c[11]) : 0, 0.1 * Math.sin(t * 5 + 1));
}

function poseCine(t) {
  const on = IN_CINE(t);
  [specA.root, specB.root, popcorn].forEach(r => { r.visible = on; });
  screenLight.intensity = on ? 1.4 + 0.5 * Math.sin(t * 7) : 0;
  if (!on) return;
  drawMovie(t);
  const xk = back(lin(t, noT - 0.15, noT + 0.15)); bigX.visible = t > noT - 0.15; bigX.scale.setScalar(Math.max(0.001, 1.25 - 0.25 * xk));
  const wow = t > vezT - 0.25;
  [[specA, SPX - 0.55, 0.28, 0], [specB, SPX + 0.55, 0.32, 1]].forEach(([s, x, f, i]) => {
    const p = { x, z: 0.1, face: i ? -0.28 : 0.28, crouch: 0.32, squash: breathe(t, i) * settle(t, vezT - 0.2, 0.1), y: hop(t, vezT - 0.2 + i * 0.08, 0.06),
      look: wow ? V(x + (i ? -0.4 : 0.4), 1.4, 3.5) : V(x, 1.5, 4), lean: wow ? -0.1 : 0.05,
      handL: i ? (wow ? V(x - 0.35, 1.1, 0.45) : V(x - 0.25, 0.75, 0.4)) : V(x - 0.22, 0.82 + 0.05 * Math.sin(t * 5), 0.45), wL: 1,
      handR: i ? (wow ? V(x + 0.35, 1.1, 0.45) : V(x + 0.25, 0.75, 0.4)) : (wow ? V(x + 0.15, 1.15, 0.5) : V(x + 0.18, 1.0 + 0.1 * Math.abs(Math.sin(t * 4)), 0.48)), wR: 1,
      ...moodAt(t, [[0, 'happy'], [vezT - 0.25, 'surprised']]) };
    s.pose(alive({ blink: blinkAt(t, i * 0.9), ...p }, t, i * 1.3)); s.head.getWorldPosition(i ? T.b : T.a);
  });
  popcorn.position.set(SPX - 0.55 - 0.22, 0.82 + 0.02 * Math.sin(t * 5), 0.42);
  k.glyphAt(bangA, T.a, 0.32, 0.22, popIn(t, vezT - 0.15, c[9] + 0.2), 0.1 * Math.sin(t * 8));
  k.glyphAt(bangB, T.b, -0.32, 0.22, popIn(t, vezT - 0.05, c[9] + 0.2), 0.1 * Math.sin(t * 8 + 1));
}

function poseCocina(t) {
  const on = t >= c[12] - 0.05 && t < c[13] + 0.05;
  abuela.root.visible = on;
  if (!on) { potSteam.hide(); flameK.set(t, 0, [[0, 0, 0]]); cracks.forEach(m => { m.visible = false; }); return; }
  flameK.set(t, 1, [[KX - 0.1, 0.93, -0.5], [KX + 0.1, 0.93, -0.5], [KX, 0.93, -0.72], [KX - 0.17, 0.93, -0.66], [KX + 0.17, 0.93, -0.66]]);
  potSteam.run(t, c[12] - 0.5, c[13] + 0.2, (tb, o) => o.set(KX - 0.08 + 0.1 * Math.sin(tb * 3), 1.2, -0.62), { life: 1.2, rise: 0.8, grow: 2.2, spread: 0.3 });
  // termómetro: la columna sube
  const up = 0.15 + 0.7 * prog(t, liq12T - 0.2, sube12T + 0.7);
  kCol.scale.y = KT_L * up; kTop.position.y = -KT_L / 2 + KT_L * up;
  // la ampolla gigante: se llena, tiembla y se raja
  const f2 = prog(t, pero12T - 0.2, encT + 0.4), sh = prog(t, encT, irT);
  bigS.set(t, { fill: f2, shake: sh, on: true });
  bigS.bulb.getWorldPosition(T.c);
  cracks.forEach((m, i) => { const d = m.userData; m.visible = t > irT - 0.35 + i * 0.07; if (!m.visible) return; m.position.set(T.c.x + d.dx, T.c.y + d.dy, T.c.z + 0.075); m.rotation.z = d.r; m.scale.setScalar(back(lin(t, irT - 0.35 + i * 0.07, irT - 0.1 + i * 0.07))); });
  // la abuela
  const AX = KX - 0.62, AZ = -0.02;
  const pa = { x: AX, z: AZ, face: 0.5, squash: breathe(t, 2), look: t < liq12T ? V(AX + 0.3, 1.5, 3) : t < pero12T ? V(KT.x, KT.y + 0.1, KT.z) : V(BIG.x, BIG.y, BIG.z + 0.5),
    handR: talk(t, AX, AZ, 1, 1.3), wR: t < liq12T ? 0.0 : 0.85, handL: talk(t, AX, AZ, -1), wL: t < liq12T ? 0.85 : 0,
    ...moodAt(t, [[0, 'happy'], [pero12T, 'neutral'], [irT - 0.2, 'surprised']]) };
  abuela.pose(alive({ blink: blinkAt(t, 0.6), ...pa }, t, 3.1)); abuela.head.getWorldPosition(T.hg);
  k.glyphAt(bangAb, T.hg, 0.38, 0.2, popIn(t, irT - 0.1, c[13] + 0.2), 0.1 * Math.sin(t * 8));
}

function poseEdificio(t) {
  const on = t >= c[13] - 0.05 && t < c[14] + 0.05;
  tenant.root.visible = on; tenant2.root.visible = on && t < incT + 0.38;
  if (!on) { eFire.set(t, 0, [[0, 0, 0]]); eSpray.hide(); eSmoke.hide(); return; }
  eSprs.forEach((s, i) => s.set(t, { fill: 0, on: i !== FIRE_ROOM }));
  const fk = 1 - 0.75 * prog(t, incT, c[14]);
  eFire.set(t, fk, [[EX + 0.95, FH + 0.38, -0.45], [EX + 1.15, FH + 0.38, -0.5, 0.8], [EX + 0.75, FH + 0.38, -0.55, 0.7], [EX + 1.05, FH + 0.1, -0.3, 0.8]]);
  eSprs[FIRE_ROOM].deflWorld(T.c); eSpray.run(t, 1, T.c, 0.2);
  eSmoke.run(t, c[13] - 0.5, c[14], (tb, o) => o.set(EX + 0.95 + 0.1 * Math.sin(tb * 3), FH + 0.6, -0.45), { life: 1.4, rise: 0.5, grow: 2.2, spread: 0.3, cap: 2 * FH - 0.15 });
  tenant.pose(alive({ x: 0, z: 0, face: 0.3, mood: 'happy', blink: blinkAt(t, 0.2) }, t, 0.5));
  // el inquilino de abajo (cuarto derecho, piso 0) mira para arriba tranquilo
  tenant2.pose(alive({ x: 0, z: 0, face: 0.25, mood: 'neutral', blink: blinkAt(t, 1.0) }, t, 1.5));
}

// ---------- cámara ----------
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const S0 = S(0, [0.55, 1.75, 4.1], [-0.2, 2.2, PIPE_Z]);
const shots = [
  S0,
  S(ampT - 0.1, [0.32, 2.6, 1.0], [0.02, 2.62, PIPE_Z]),
  S(rojoT - 0.1, [0.5, 2.15, 3.6], [-0.17, 2.3, 0]),
  S(amp0T - 0.12, [0.5, 1.85, 6.6], [0.22, 1.55, -0.3]),
  S(c[1], [-0.75, 1.4, 3.6], [-0.75, 1.3, 0]),
  S(nadieT - 0.05, [0.08, 2.6, 0.95], [0.0, 2.62, PIPE_Z]),
  S(c[2], [1.0, 1.3, 3.1], [0.9, 1.2, 0.4]),
  S(esoT - 0.15, [1.02, 1.3, 2.6], [0.86, 1.2, 0.4]),
  S(velaT - 0.2, [0.05, 1.45, 7.6], [0.05, 1.2, 0.3]),
  S(c[3], [0.9, 1.9, 5.6], [0.0, 1.5, -0.4], { cut: true }),
  S(rinconT - 0.1, [0.75, 1.0, 2.4], [0.1, 0.7, -0.75]),
  S(fuegoT - 0.15, [0.5, 0.95, 1.5], [0.0, 0.85, -0.75]),
  S(c[4], [0.15, 0.95, 2.2], [0.0, 0.85, -0.7]),
  S(amp4T - 0.1, [0.15, 2.45, 1.4], [0.0, 2.7, PIPE_Z], { glide: true }),
  S(c[5], [0.75, 1.55, 3.9], [0.05, 1.75, -0.3]),
  S(subeT - 0.05, [0.6, 1.95, 2.6], [0.05, 2.2, -0.2]),
  S(liqT - 0.1, [0.15, 2.58, 1.55], [0.15, 2.58, PIPE_Z]),
  S(hinchT - 0.1, [0.03, 2.62, 0.62], [0.0, 2.63, PIPE_Z]),
  S(c[6], [0.3, 2.5, 0.85], [0.3, 2.48, PIPE_Z]),
  S(lugarT - 0.1, [0.0, 2.63, 0.58], [0.0, 2.63, PIPE_Z]),
  S(sesentaT - 0.12, [0.26, 2.5, 0.95], [0.26, 2.5, PIPE_Z]),
  S(revT - 0.08, [0.12, 2.75, 1.75], [0.12, 2.85, PIPE_Z]),
  S(tapT - 0.1, [0.14, 2.15, 1.6], [0.12, 2.15, -0.1]),
  S(aguaT - 0.12, [0.6, 1.6, 4.2], [0.0, 1.45, -0.4]),
  S(justoT - 0.12, [0.15, 1.2, 2.2], [0.0, 1.05, -0.7]),
  S(c[8], [CX, 1.75, 4.4], [CX, 1.9, -1.7], { cut: true }),
  S(abrenT - 0.1, [CX, 2.0, 2.9], [CX, 2.05, -1.7]),
  S(techo8T - 0.12, [SPX, 1.35, 5.4], [SPX, 1.15, 0]),
  S(c[9], [CX, 1.95, 3.75], [CX, 2.0, -1.7]),
  S(cadaT - 0.06, [4.6, 1.7, 3.0], [-0.6, 2.6, -0.3], { cut: true }),
  S(propioT - 0.1, [1.7, 1.55, 3.2], [-0.2, 2.45, -0.3], { glide: true }),
  S(c[10], [2.2, 1.4, 4.6], [0.0, 1.7, -0.3]),
  S(fuego10T - 0.12, [0.25, 1.5, 2.9], [0.0, 1.5, -0.4]),
  S(demasT - 0.25, [1.95, 2.4, 1.25], [1.8, 2.6, PIPE_Z]),
  S(c[11], [0.12, 1.3, 2.3], [0.0, 1.25, -0.6]),
  S(puntoT - 0.15, [0.45, 1.3, 3.2], [0.1, 1.05, -0.5]),
  S(c[12], [KX - 0.3, 1.45, 3.9], [KX - 0.3, 1.25, -0.3], { cut: true }),
  S(liq12T - 0.12, [KT.x + 0.12, 1.35, 0.75], [KT.x, 1.3, KT.z]),
  S(pero12T - 0.12, [BIG.x, 1.4, 1.15], [BIG.x, 1.36, BIG.z]),
  S(irT - 0.75, [BIG.x + 0.05, 1.35, 0.6], [BIG.x, 1.34, BIG.z]),
  S(c[13], [EX, 1.95, 9.6], [EX, 1.85, 0], { cut: true }),
  S(noventaT - 0.2, [EX + 0.2, 2.3, 7.4], [EX + 0.2, 2.45, 0]),
  S(incT + 0.4, [EX + 0.85, 1.85, 2.9], [EX + 0.85, 1.8, -0.3]),
  S(solo13T + 0.1, [EX - 0.82, 1.85, 3.3], [EX - 0.82, 1.8, -0.3]),
  S(c[14], [0.05, 1.65, 4.9], [0.0, 1.7, 0], { cut: true }),
  S(NEW_T - 0.1, [-0.1, 2.2, 2.6], [-0.3, 2.35, 0]),
];
k.shots(shots);

// ---------- carteles (3 grandes, ninguno antes de 2,5 s) ----------
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
tag({ text: 'Ampolla', at: () => sprs[MAIN].bulb.getWorldPosition(T.a), off: [200, -250], from: Math.max(2.6, rojoT + 0.1), to: amp0T - 0.15 });
tag({ text: 'Dueño', at: () => T.a.copy(T.hb).add(V(0, 0.32, 0)), off: [-150, -150], from: duenoT, to: esoT - 0.2 });
tag({ text: 'Tapón', at: () => sprs[MAIN].cap.getWorldPosition(T.a), off: [190, -180], from: tapT, to: aguaT - 0.2 });
multi(tag({ text: '68 °C', big: true, off: [540, 330], from: sesentaT, to: c[7] - 0.1 }), 120);
multi(tag({ text: 'SOLO UNA', big: true, off: [540, 330], from: soloT, to: demasT - 0.3 }), 104);
multi(tag({ text: '+99 %', big: true, off: [540, 250], from: noventaT, to: incT + 0.38 }), 120);

// ---------- sonidos ----------
sfx(0.02, 'drill', 0.3); sfx(rojoT, 'tap', 0.5);
sfx(c[1] + 0.7, 'thud', 0.5);
sfx(fuegoT - 0.1, 'puff', 0.5); sfx(fuegoT + 0.1, 'hiss', 0.45);
sfx(revT - 0.02, 'riser_to', 0.9); sfx(revT, 'boom', 0.6); sfx(revT + 0.05, 'clang', 0.35);
sfx(aguaT - 0.1, 'splash', 0.7);
sfx(noT - 0.1, 'thud', 0.6);
sfx(puntoT, 'hiss', 0.6);
sfx(irT - 0.3, 'tap', 0.5);
sfx(apagoT - 0.05, 'tap', 0.6); sfx(apagoT, 'puff', 0.5);

k.follow(t => t < c[8] ? sprs[MAIN].bulb.getWorldPosition(T.a) : t < cadaT ? V(CX, 1.6, 0) : t < c[12] ? V(0, 1.2, -0.5) : t < c[13] ? V(BIG.x, BIG.y, BIG.z) : t < c[14] ? V(EX, 1.8, 0) : T.hb);
k.run(t => {
  if (t < ampT + 0.5) { S0.pos[0] = 0.55 - 0.3 * t; S0.pos[1] = 1.75 + 0.16 * t; S0.pos[2] = 4.1 - 0.55 * t; S0.look[0] = -0.2 + 0.05 * t; S0.look[1] = 2.2 + 0.1 * t; }
  poseDeposito(t); poseCine(t); poseCocina(t); poseEdificio(t);
});
