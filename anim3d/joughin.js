// Episodio (Historia en 60 Segundos): Charles Joughin, el jefe de panaderos del Titanic (1912).
// Seis decorados lado a lado en x: CUBIERTA (0), CAMAROTE (40), MAR (80), POPA (120), ESTUDIO (160), RESCATE (200).
//
// LISTA DE TOMAS (una cada ~1,5-2 s, con su acción):
//  f1  0.0 plano cerrado: el panadero en el agua helada, tiritando, cartel "Titanic, 1912"; 0.95 plano general: popa
//      alzándose con luces, sillas y hielo; 1.9 detalle: manos y silla flotando; 2.7 picado desde arriba.
//  f2  3.5 CUBIERTA, general: llega caminando preocupado; 4.6 medio; 5.5 primer plano de la cara.
//  f3  6.5 medio, se presenta; 7.35 primer plano; 8.1 el iceberg (choque, "¡Iceberg!"); 9.0 los panaderos cruzan con pan;
//      10.0 primer plano de los panes; 11.2 medio, señala los botes.
//  f4  11.9 el bote colgado, general; 13.0 él ayuda a las mujeres a subir; 14.3 primer plano del bote con gente; 15.1 niño.
//  f5  15.8 se queda mirando; 16.75 se va; 17.6 CAMAROTE general; 18.35 sirve el trago; 19.0 toma.
//  f6  19.7 CUBIERTA: levanta una silla; 20.6 la tira; 21.5 general con sillas volando; 22.3 plano medio; 23.1 cartel de 50.
//  f7  24.05 POPA general; 25.3 medio; 26.5 la popa baja; 27.5 detalle de la mano en la baranda; 28.4 cara; 29.4 general.
//  f8  30.4 MAR: nada en el agua a -2 °C; 31.4 hielo cerca; 32.5 general; 33.4 se acerca al bote dado vuelta; 34.3 hombres; 35.0 empujón.
//  f9  35.8 agarrado del costado; 36.6 llega el bote; 37.5 lo suben; 38.6 primer plano de la cara; 40.0 medio; 41.6 el vaso.
//  f10 42.5 ESTUDIO general; 43.5 historiador mueve la cabeza; 44.6 pizarra; 45.6 "¿Imposible?"; 46.6 vaso tachado; 47.5 general.
//  f11 48.4 RESCATE general; 49.5 primer plano; 50.7 sube a la escala de rodillas; 51.7 mirando la escala; 52.7 rodillas; 53.5 pies.
//  f12 54.1 MAR general; 55.2 vaso flotando; 56.2 mismo plano que el cuadro 0 (loop).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, lamp } from '/lib/decor.js';

const k = await setup('joughin', { sky: [[0, '#070b24'], [0.5, '#16224c'], [1, '#2a3a6c']], light: { ambient: 1.5, sun: 1.25 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const DX = 0, CX = 40, SX = 80, PX = 120, HX = 160, RX = 200;       // decorados
const WL = 0.95;                                                   // nivel del mar en el decorado MAR
const SEAP = 0.8;                                                  // nivel del mar en la popa
const T = { head: V(0, 0, 0), a: V(0, 0, 0), b: V(0, 0, 0), h: V(0, 0, 0), hr: V(0, 0, 0), hl: V(0, 0, 0) };
const mat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, ...o });
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const easeIO = u => u * u * (3 - 2 * u);

// ---------- tiempos de la voz ----------
const A = {
  helada: at('helada', 0), vivo: at('vivo', 0),
  caer: at('caer', c[1]),
  panad: at('panaderos', c[2]), iceb: at('iceberg', c[2]), mando: at('mando', c[2]), botes2: at('botes', c[2]),
  mujeres: at('mujeres', c[3]), ninos: at('ninos', c[3]), botes: at('botes', c[3]),
  hund: at('hundiendose', c[4]), camar: at('camarote', c[4]), trago: at('trago', c[4]),
  tiro: at('tiro', c[5]), sillas: at('sillas', c[5]), borda: at('borda', c[5]), cinc: at('cincuenta', c[5]), balsas: at('balsas', c[5]),
  incr: at('increible', c[6]), popa: at('popa', c[6]), baranda: at('baranda', c[6]), segun: at('segun', c[6]), cabeza: at('cabeza', c[6]),
  grados: at('grados', c[7]), cero: at('cero', c[7]), nado: at('nado', c[7]), bote: at('bote', c[7]), lugar: at('lugar', c[7]),
  quedo: at('quedo', c[8]), costado: at('costado', c[8]), subio: at('subio', c[8]),
  sola: at('sola', c[9]), trago9: at('trago', c[9]),
  hist: at('historiadores', c[10]), dudan: at('dudan', c[10]), imposible: at('imposible', c[10]), alcohol: at('alcohol', c[10]), frio: at('frio', c[10]),
  supo: at('supo', c[11]), cuanto: at('cuanto', c[11]), rodillas: at('rodillas', c[11]), barco: at('barco', c[11]), pies: at('pies', c[11]),
  trago12: at('trago', c[12]), mar: at('mar', c[12]), hombre: at('hombre', c[12]),
};
const IMP = c[9] + 0.46;                                           // arranca la voz del impacto

// ---------- piezas comunes ----------
function backdrop(cx, hor) {                                       // cielo de noche con estrellas (y mar lejano bajo el horizonte)
  picture(scene, 36, 30, cx, 8, -14, (g, W, H) => {
    const yc = y => (23 - y) / 30 * H;
    const sky = g.createLinearGradient(0, 0, 0, yc(hor)); sky.addColorStop(0, '#060a22'); sky.addColorStop(0.6, '#142050'); sky.addColorStop(1, '#2d3f78');
    g.fillStyle = sky; g.fillRect(0, 0, W, yc(hor));
    const sea = g.createLinearGradient(0, yc(hor), 0, H); sea.addColorStop(0, '#16305a'); sea.addColorStop(1, '#0a1630');
    g.fillStyle = sea; g.fillRect(0, yc(hor), W, H - yc(hor));
    for (let i = 0; i < 420; i++) {
      const x = rnd() * W, y = rnd() * yc(hor) * 0.97, r = rnd() < 0.08 ? 3.2 : rnd() < 0.3 ? 2.1 : 1.3;
      g.fillStyle = `rgba(255,248,215,${0.45 + rnd() * 0.5})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    g.fillStyle = 'rgba(255,250,225,0.14)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(rnd() * W, rnd() * yc(hor) * 0.9, 5, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(160,190,235,0.25)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = rnd() * W, y = yc(hor) + 6 + rnd() * (H - yc(hor)) * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 24 + rnd() * 50, y); g.stroke(); }
  }, 1024);
}
const waves = [];
function seaPlane(cx, y, z0 = -14, z1 = 10, col = 0x17386a) {   // mar: plano oscuro con olas que se mecen
  const m = new THREE.Mesh(new THREE.PlaneGeometry(44, z1 - z0), mat(col, { side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.position.set(cx, y, (z0 + z1) / 2); scene.add(m);
  for (let i = 0; i < 46; i++) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.5 + rnd() * 0.9, 0.05), mat(0x3d74b0, { transparent: true, opacity: 0.5 }));
    w.rotation.x = -PI / 2; w.position.set(cx - 7 + rnd() * 14, y + 0.006, z0 + 1 + rnd() * (z1 - z0 - 2)); scene.add(w);
    waves.push({ m: w, x0: w.position.x, ph: rnd() * 6, sp: 0.5 + rnd() * 0.9, amp: 0.2 + rnd() * 0.4 });
  }
}
function makeChair(s = 1) {                                        // reposera de cubierta
  const g = new THREE.Group(), wood = flat(0xb5783f);
  block(g, wood, -0.2, 0.2, 0.2, 0.25, 0.28, -0.28, 0.012);
  const bk = block(g, wood, -0.2, 0.2, 0, 0.5, 0.025, -0.025, 0.012); bk.position.set(0, 0.45, -0.3); bk.rotation.x = -0.4;
  block(g, 0x7a4b2a, -0.2, -0.17, 0, 0.2, 0.28, 0.2, 0.01); block(g, 0x7a4b2a, 0.17, 0.2, 0, 0.2, 0.28, 0.2, 0.01);
  g.scale.setScalar(s); scene.add(g); return g;
}
function makeBoat({ len = 2.4, depth = 0.5, wid = 0.52, color = 0xf2efe6, up = false }) {
  const g = new THREE.Group(); scene.add(g);
  const geo = new THREE.SphereGeometry(1, 28, 12, 0, PI * 2, up ? 0 : PI / 2, PI / 2);
  const hull = outlined(new THREE.Mesh(geo, flat(color, { side: THREE.DoubleSide })), 0.03); hull.scale.set(len / 2, depth, wid); g.add(hull);
  if (!up) { const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 6, 32), mat(0x6a4a2a)); rim.rotation.x = PI / 2; rim.scale.set(len / 2, wid, 1); g.add(rim);
    const st = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 32, PI), mat(0xe0a030)); st.scale.set(len / 2 * 0.985, depth * 0.78, 1); st.rotation.z = PI; st.position.z = wid * 0.62; g.add(st); }
  return g;
}
const man = (shirt, hair, hat, extra = {}) => makeToon({ shirt, hair, hat, detail: ['buttons', 'collar'], ...extra });
const BOWL = { type: 'bowler', color: 0x2b2f3a, band: 0x15171c }, FED = { type: 'fedora', color: 0x4a4038, band: 0x8f2433 };
const INKY = 0x1e1428;

// =====================================================================================
// CUBIERTA (x = 0): cubierta de botes de noche, baranda, luces, bote colgado, iceberg
// =====================================================================================
backdrop(DX, 1.25);
surface(scene, tex.planks({ base: '#b98a55', line: '#7d5a34' }, 16, 5), 30, 10, DX, 0.001, 3.9, true);
k.plane(scene, 0x2a1d12, 30, 0.45, DX, 0.225, -1.12);                          // borde de la cubierta
for (let x = -9; x <= 9; x += 0.9) block(scene, 0xf0ece0, DX + x - 0.035, DX + x + 0.035, 0, 1.05, -1.05, -1.15, 0.01);
for (const y of [1.05, 0.62]) block(scene, y > 1 ? 0x7a4b2a : 0xf0ece0, DX - 9.5, DX + 9.5, y - 0.03, y + 0.03, -1.03, -1.17, 0.01);
for (const [x, col] of [[-4.6, 0xd63c3c], [5.6, 0xd63c3c], [-7, 0xd63c3c]]) {  // salvavidas colgados de la baranda
  const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 10, 20), flat(0xf4f1e8)), 0.016); r.position.set(DX + x, 0.78, -0.96); scene.add(r);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.072, 6, 20, 0.9), mat(col)); r2.position.set(DX + x, 0.78, -0.95); scene.add(r2); const r3 = r2.clone(); r3.rotation.z = PI; scene.add(r3); r3.position.copy(r2.position);
}
for (const x of [-3.0, 1.5, 6.2]) {                                            // faroles de cubierta con su resplandor
  lamp(scene, DX + x, -0.9);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), mat(0xffe9a3, { transparent: true, opacity: 0.22 })); gl.position.set(DX + x, 2.45, -0.88); scene.add(gl);
}
picture(scene, 6, 4.4, DX - 7.6, 2.2, -1.25, (g, W, H) => {                     // casilla de cubierta con ventanas encendidas
  g.fillStyle = '#e9e3d1'; g.fillRect(0, 0, W, H); g.fillStyle = '#7a4b2a'; g.fillRect(0, 0, W, H * 0.07);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const x = 16 + i * (W - 32) / 6, y = H * (0.2 + j * 0.3); g.fillStyle = '#1e1428'; g.fillRect(x - 3, y - 3, 46, 66); g.fillStyle = '#ffd36a'; g.fillRect(x, y, 40, 60); g.fillStyle = '#1e1428'; g.fillRect(x + 18, y, 4, 60); }
  g.fillStyle = '#5a3a22'; g.fillRect(W * 0.38, H * 0.7, 60, H * 0.3); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(0, 0, W, H);
}, 512);
{ const f1 = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 7, 22), flat(0xe0b050)), 0.03); f1.position.set(DX - 7.6, 6.2, -2.4); scene.add(f1);
  const top = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.93, 0.9, 1.4, 22), flat(0x1e1e26)), 0.03); top.position.set(DX - 7.6, 9.6, -2.4); scene.add(top); }
// iceberg, lejos, a la derecha
const ice = new THREE.Group(); ice.position.set(DX + 4.6, 0.55, -6); scene.add(ice);
k.poly(ice, [[-2.3, 0], [-1.7, 1.5], [-1.0, 1.2], [-0.3, 2.9], [0.4, 1.9], [1.1, 2.5], [1.8, 1.3], [2.5, 0]], 0xe3f3fb, 0.07);
k.poly(ice, [[-0.3, 2.9], [0.4, 1.9], [0.2, 0.2], [-0.5, 0.3], [-0.9, 1.3]], 0xb6d6ea, 0.04).position.z = 0.02;
k.poly(ice, [[1.1, 2.5], [1.8, 1.3], [2.5, 0], [1.4, 0.1]], 0xc9e3f2, 0.04).position.z = 0.02;
// bote salvavidas colgado de sus pescantes (afuera de la baranda)
const BXC = DX + 3.6, BZ = -1.55, BRIM = 1.35;
const dav = makeBoat({ len: 2.5, depth: 0.5, wid: 0.55 });
for (const s of [-1, 1]) { block(scene, 0x2b2f3a, BXC + s * 0.95 - 0.04, BXC + s * 0.95 + 0.04, 0.4, 3.0, BZ + 0.1, BZ - 0.1, 0.012); block(scene, 0x2b2f3a, BXC + s * 0.95 - 0.04 - s * 0.3, BXC + s * 0.95 + 0.04, 2.92, 3.0, BZ + 0.1, BZ - 0.1, 0.012); }
const ropes = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 1), INK); scene.add(m); return { m, s }; });
const chairsPile = [0, 1, 2].map(i => { const ch = makeChair(); ch.position.set(DX + 1.2 + i * 0.55, 0, -0.55); ch.rotation.y = -0.5 + i * 0.25; return ch; });
const flyChairs = Array.from({ length: 6 }, () => { const ch = makeChair(); ch.visible = false; return ch; });
const CT = [A.tiro + 0.05, A.tiro + 0.55, A.sillas + 0.35, A.borda - 0.2, A.borda + 0.32, A.cinc - 0.1];     // cuándo suelta cada silla
const bread = Array.from({ length: 8 }, () => { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), flat(0xd9a05a)), 0.012); b.scale.set(1.5, 0.7, 0.8); b.visible = false; scene.add(b); return b; });
// gente de fondo
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0x23262d, hat: BOWL, detail: ['collar', 'buttons'] }, cx: DX + 1, z: -0.6, speed: 0.55, off: 3, dir: 1, span: 13 });
k.walker({ toon: { shirt: 0xb5654a, hair: 0x6b4a2a, hat: FED, detail: ['buttons'] }, cx: DX - 1, z: -0.62, speed: 0.7, off: 9, dir: -1, span: 13 });
// personajes de la cubierta
const jou = makeToon({ shirt: 0xf4f1e8, hair: 0x5a4030, hat: { type: 'top', color: 0xffffff, band: 0xf4f1e8 }, detail: ['apron', 'buttons'], trim: 0xdfe3ea }); scene.add(jou.root);
const bakers = [0xe0a030, 0x6a8fd0, 0xc8553d].map((col, i) => { const b = makeToon({ shirt: 0xf4f1e8, hair: [0x2b2118, 0x9a6b3a, 0x23262d][i], hat: { type: 'top', color: 0xffffff, band: 0xf4f1e8 }, detail: ['apron'], trim: col }); scene.add(b.root); return b; });
const womenCfg = [{ shirt: 0xb5404f, hair: 0x2b2118, hat: { type: 'boater', color: 0xf0d78a, band: 0xb5404f }, detail: ['belt'] }, { shirt: 0x3f8f6b, hair: 0xe0b050, detail: ['collar', 'belt'] }, { shirt: 0x8a6bbf, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xe9e4d6, band: 0x8a6bbf }, detail: ['buttons'] }];
const women = womenCfg.map(o => { const w = makeToon(o); scene.add(w.root); return w; });
const kidHolder = new THREE.Group(); scene.add(kidHolder); kidHolder.scale.setScalar(0.62);
const kid = makeToon({ shirt: 0x3b82c4, hair: 0x4a3222, detail: ['buttons'] }); kidHolder.add(kid.root);

// =====================================================================================
// CAMAROTE (x = 40)
// =====================================================================================
surface(scene, tex.planks({ base: '#a97a46', line: '#6e4a26', n: 8 }, 8, 3), 16, 8, CX, 3.2, -2.2);
k.plane(scene, 0x4a2f1a, 16, 1.2, CX, 0.6, -2.19); k.plane(scene, INK, 16, 0.06, CX, 1.22, -2.18);
surface(scene, tex.planks({ base: '#8f6034', line: '#5f3b1f', seed: 9 }, 7, 5), 16, 10, CX, 0.001, 3, true);
picture(scene, 0.9, 0.9, CX + 2.3, 2.6, -2.15, (g, W, H) => { g.fillStyle = '#8a6a2a'; g.beginPath(); g.arc(W / 2, H / 2, W / 2, 0, 7); g.fill(); g.fillStyle = '#12204a'; g.beginPath(); g.arc(W / 2, H / 2, W * 0.4, 0, 7); g.fill();
  g.fillStyle = '#fff6d0'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(W * (0.25 + rnd() * 0.5), H * (0.25 + rnd() * 0.5), 2 + rnd() * 2, 0, 7); g.fill(); } g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 4, 0, 7); g.stroke(); }, 256);
for (const x of [-1.6, 0.5]) { const gl = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), mat(0xffe9a3, { transparent: true, opacity: 0.25 })); gl.position.set(CX + x, 3.0, -2.17); scene.add(gl);
  block(scene, 0xd9a441, CX + x - 0.03, CX + x + 0.03, 2.7, 2.9, -2.06, -2.12, 0.01); const sc = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 10, 1, true), flat(0xfff3c4, { side: THREE.DoubleSide })), 0.014); sc.position.set(CX + x, 3.0, -2.05); scene.add(sc); }
k.poly(scene, [[-0.5, 1.8], [-0.5, 3.0], [0.5, 3.0], [0.5, 1.8]], 0x5a3a22, 0.04).position.set(CX - 3.4, 0, -2.1);
// litera
block(scene, 0x7a4b2a, CX - 4.3, CX - 2.2, 0, 0.5, 0.2, -1.8, 0.02); block(scene, 0xf4f1e8, CX - 4.2, CX - 2.3, 0.5, 0.68, 0.15, -1.75, 0.014); block(scene, 0x3b82c4, CX - 3.7, CX - 2.3, 0.68, 0.76, 0.15, -1.75, 0.014);
block(scene, 0x7a4b2a, CX - 4.3, CX - 4.2, 0, 2.1, 0.2, -1.8, 0.02); block(scene, 0x7a4b2a, CX - 4.3, CX - 2.2, 1.45, 1.5, 0.2, -1.8, 0.02); block(scene, 0xf4f1e8, CX - 4.2, CX - 2.3, 1.5, 1.66, 0.15, -1.75, 0.014);
// mesa con botella y vaso
block(scene, 0x7a4b2a, CX + 0.9, CX + 1.7, 0, 0.72, 0.5, -0.1, 0.02); block(scene, 0x9a6638, CX + 0.82, CX + 1.78, 0.72, 0.78, 0.56, -0.16, 0.016);
const TABLE = V(CX + 1.3, 0.78, 0.2);
const bottle = new THREE.Group(); scene.add(bottle);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 14), flat(0x2f6b3a)), 0.012); b.position.y = 0.13; bottle.add(b);
  const n = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.14, 10), flat(0x2f6b3a)), 0.01); n.position.y = 0.33; bottle.add(n);
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), mat(0xf4f1e8)); lb.position.set(0, 0.13, 0.062); bottle.add(lb); }
const tumbler = new THREE.Group(); scene.add(tumbler);
{ const g1 = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.11, 14), flat(0xcfeaf7, { transparent: true, opacity: 0.8 })), 0.01); g1.position.y = 0.055; tumbler.add(g1);
  const am = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.036, 0.06, 14), mat(0xe0902a)); am.position.y = 0.04; tumbler.add(am); }
const stream = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 1), mat(0xe0902a)); stream.visible = false; scene.add(stream);
block(scene, 0x5a3a22, CX + 2.4, CX + 3.6, 0, 0.55, 0.3, -0.7, 0.02); block(scene, 0xc9a060, CX + 2.4, CX + 3.6, 0.5, 0.58, 0.3, -0.7, 0.014);    // baúl
for (const x of [2.7, 3.3]) { block(scene, 0xd9a441, CX + x - 0.04, CX + x + 0.04, 0.35, 0.42, 0.31, 0.28, 0.006); }
const jouCab = V(CX + 0.25, 0, 0.1);

// =====================================================================================
// MAR (x = 80): el panadero en el agua, popa alzándose, sillas, hielo, bote dado vuelta y bote salvavidas
// =====================================================================================
backdrop(SX, WL + 0.2);
seaPlane(SX, WL);
const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 32), mat(0xb6d6ea, { transparent: true, opacity: 0.5, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; scene.add(m); return m; });
const stern = new THREE.Group(); stern.position.set(SX - 0.8, WL - 0.7, -3.6); scene.add(stern);
picture(stern, 9, 3.2, 4.5, 1.6, 0, (g, W, H) => {
  const yy = f => H * f;
  g.fillStyle = '#1b1d27'; g.fillRect(0, yy(0.62), W, yy(0.38)); g.fillStyle = '#e9e3d1'; g.fillRect(0, yy(0.58), W, yy(0.04));
  for (const f of [0.72, 0.86]) for (let x = 14; x < W - 10; x += 26) { g.fillStyle = '#ffd36a'; g.beginPath(); g.arc(x, yy(f), 6, 0, 7); g.fill(); }
  g.fillStyle = '#e9e3d1'; g.fillRect(W * 0.04, yy(0.24), W * 0.94, yy(0.34));
  for (const f of [0.31, 0.43]) for (let x = W * 0.06; x < W * 0.96; x += 38) { g.fillStyle = '#1e1428'; g.fillRect(x - 2, yy(f) - 2, 28, 36); g.fillStyle = '#ffd36a'; g.fillRect(x, yy(f), 24, 32); }
  g.fillStyle = '#c9c2ae'; g.fillRect(W * 0.04, yy(0.2), W * 0.94, yy(0.05));
  for (const x of [0.28, 0.55]) { g.fillStyle = '#e0b050'; g.fillRect(W * x, 0, 80, yy(0.24)); g.fillStyle = '#1e1e26'; g.fillRect(W * x, 0, 80, yy(0.07)); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(W * x, 0, 80, yy(0.24)); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.strokeRect(W * 0.04, yy(0.24), W * 0.94, yy(0.38)); g.strokeRect(0, yy(0.62), W, yy(0.38) - 3);
}, 1024);
const seaChairs = [[-2.1, -0.8, 0.4], [-1.2, -1.4, -0.5], [0.9, -0.9, 0.9], [1.9, -1.6, 0.2], [-3.0, -1.2, -0.3], [-0.2, -2.0, -0.8], [2.8, -1.0, 0.5]].map(([x, z, r]) => { const ch = makeChair(1.05); ch.userData = { x: SX + x, z, r, ph: rnd() * 6 }; return ch; });
const icebits = [[-1.7, 0.9, 0.25], [1.5, 0.7, 0.2], [-2.6, -0.8, 0.3], [2.9, -0.3, 0.22], [0.2, -1.1, 0.2], [-0.9, 1.4, 0.16]].map(([x, z, s]) => {
  const m = outlined(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), flat(0xe3f3fb)), 0.02); m.scale.y = 0.6; m.userData = { x: SX + x, z, ph: rnd() * 6 }; scene.add(m); return m; });
const col = makeBoat({ len: 2.5, depth: 0.55, wid: 0.5, color: 0x9a8a6a, up: true }); const COLX = SX + 3.0;
const menCfg = [[0x3a3f4d, 0x2b2118, BOWL], [0x5d4a3a, 0x6b4a2a, FED], [0x2f4a8a, 0x23262d, null], [0x4a4a55, 0x9a9aa0, BOWL]];
const colMen = menCfg.map(([s, h, hat]) => { const m = man(s, h, hat); scene.add(m.root); return m; });
const lb = makeBoat({ len: 2.6, depth: 0.5, wid: 0.52 });
const oars = [-1, 1].map(s => { const g = new THREE.Group(); scene.add(g); block(g, 0xc9a060, -0.9, 0.9, -0.015, 0.015, 0.02, -0.02, 0.008); block(g, 0xc9a060, 0.9, 1.15, -0.05, 0.05, 0.03, -0.03, 0.008); g.userData.s = s; return g; });
const rower = man(0x3a3f4d, 0x2b2118, BOWL); scene.add(rower.root);
const rwoman = makeToon({ shirt: 0xb5404f, hair: 0x2b2118, hat: { type: 'boater', color: 0xf0d78a, band: 0xb5404f }, detail: ['belt'] }); scene.add(rwoman.root);
const glassBig = new THREE.Group(); scene.add(glassBig);
{ const g1 = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.42, 18), flat(0xcfeaf7, { transparent: true, opacity: 0.85 })), 0.02); g1.position.y = 0.21; glassBig.add(g1);
  const am = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.24, 18), mat(0xe0902a)); am.position.y = 0.15; glassBig.add(am); }
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.3));
const qm = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.55), xm = k.glyph('X', '#e8453c', 0.8);

// =====================================================================================
// POPA (x = 120): cubierta de popa que se hunde, baranda, asta
// =====================================================================================
backdrop(PX, SEAP + 0.3);
seaPlane(PX, SEAP, -14, 10);
const poop = new THREE.Group(); poop.position.set(PX, 2, 0); scene.add(poop);
{ surface(poop, tex.planks({ base: '#b98a55', line: '#7d5a34', seed: 4 }, 12, 4), 22, 6, 0, 0, -1.2, true).position.set(0, 0.001, -1.2);
  block(poop, 0x1b1d27, -11, 11, -4, 0, 1.2, 1.0, 0.02);
  for (let x = -8; x <= 8; x += 0.9) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(0xffd36a)); p.position.set(x, -0.5, 1.22); poop.add(p); }
  for (let x = -7; x <= 7; x += 0.8) block(poop, 0xf0ece0, x - 0.035, x + 0.035, 0, 1.05, 0.95, 0.85, 0.01);
  block(poop, 0x7a4b2a, -8, 8, 1.02, 1.08, 0.97, 0.83, 0.01); block(poop, 0xf0ece0, -8, 8, 0.58, 0.63, 0.96, 0.84, 0.01);
  block(poop, 0x7a4b2a, -2.3, -2.2, 0, 3.4, -0.3, -0.4, 0.01); k.plane(poop, 0xd63c3c, 0.7, 0.4, -1.85, 3.1, -0.35);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), mat(0xffe9a3, { transparent: true, opacity: 0.22 })); gl.position.set(2.6, 2.6, -0.6); poop.add(gl); lamp(poop, 2.6, -0.6);
  // pila de cabos y un barril, para que la popa tenga cosas
  const barrel = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.5, 14), flat(0x8a5a33)), 0.02); barrel.position.set(-1.6, 0.25, -0.3); poop.add(barrel); }
const jouP = V(PX - 0.2, 0, 0.1);

// =====================================================================================
// ESTUDIO (x = 160): dos historiadores y la pizarra
// =====================================================================================
surface(scene, tex.stripes({ a: '#e4d6b8', b: '#d8c8a4', dot: '#c9b27a', n: 8 }, 10, 4), 18, 8, HX, 4, -2.2);
surface(scene, tex.planks({ base: '#8f6034', line: '#5f3b1f', seed: 6 }, 7, 5), 18, 10, HX, 0.001, 3, true);
k.plane(scene, 0x4a2f1a, 18, 0.9, HX, 0.45, -2.19); k.plane(scene, INK, 18, 0.06, HX, 0.92, -2.18);
picture(scene, 5, 2.9, HX, 2.5, -2.1, (g, W, H) => {                          // pizarra: reloj "2 h ?", termómetro -2 °C, vaso
  g.fillStyle = '#7a4b2a'; g.fillRect(0, 0, W, H); g.fillStyle = '#244a3a'; g.fillRect(14, 14, W - 28, H - 28);
  g.strokeStyle = '#f4f1e8'; g.fillStyle = '#f4f1e8'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.arc(W * 0.2, H * 0.45, 58, 0, 7); g.stroke(); g.beginPath(); g.moveTo(W * 0.2, H * 0.45); g.lineTo(W * 0.2, H * 0.45 - 40); g.moveTo(W * 0.2, H * 0.45); g.lineTo(W * 0.2 + 28, H * 0.45 + 8); g.stroke();
  g.font = '800 54px Montserrat'; g.textAlign = 'center'; g.fillText('2 h ?', W * 0.2, H * 0.82);
  g.beginPath(); g.roundRect(W * 0.46, H * 0.15, 30, H * 0.5, 15); g.stroke(); g.fillStyle = '#7cc4f0'; g.beginPath(); g.arc(W * 0.46 + 15, H * 0.72, 28, 0, 7); g.fill(); g.fillRect(W * 0.46 + 6, H * 0.45, 18, H * 0.27);
  g.fillStyle = '#f4f1e8'; g.fillText('-2 °C', W * 0.49 + 15, H * 0.9);
  g.strokeStyle = '#f4f1e8'; g.lineWidth = 7; g.beginPath(); g.moveTo(W * 0.74, H * 0.25); g.lineTo(W * 0.77, H * 0.62); g.lineTo(W * 0.89, H * 0.62); g.lineTo(W * 0.92, H * 0.25); g.closePath(); g.stroke();
  g.fillStyle = '#e0902a'; g.beginPath(); g.moveTo(W * 0.752, H * 0.42); g.lineTo(W * 0.77, H * 0.6); g.lineTo(W * 0.89, H * 0.6); g.lineTo(W * 0.908, H * 0.42); g.closePath(); g.fill();
}, 640);
picture(scene, 3.4, 2.6, HX - 4.2, 2.1, -2.1, (g, W, H) => {                   // biblioteca
  g.fillStyle = '#5a3a22'; g.fillRect(0, 0, W, H); const cols = ['#c8443a', '#3b82c4', '#e0a030', '#3f8f6b', '#8a6bbf', '#f4f1e8'];
  for (let j = 0; j < 4; j++) { let x = 10; while (x < W - 24) { const w = 14 + rnd() * 16, h = H * 0.17 + rnd() * H * 0.06; g.fillStyle = cols[Math.floor(rnd() * 6)]; g.fillRect(x, H * (0.06 + j * 0.24) + (H * 0.2 - h), w, h); g.strokeStyle = '#1e1428'; g.lineWidth = 2; g.strokeRect(x, H * (0.06 + j * 0.24) + (H * 0.2 - h), w, h); x += w + 2; }
    g.fillStyle = '#2d1c10'; g.fillRect(0, H * (0.26 + j * 0.24), W, 8); } g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(0, 0, W, H); }, 400);
block(scene, 0x7a4b2a, HX - 0.6, HX + 0.6, 0, 0.7, -0.6, -1.3, 0.02); block(scene, 0x9a6638, HX - 0.68, HX + 0.68, 0.7, 0.76, -0.55, -1.35, 0.016);
const hist = [makeToon({ shirt: 0x6a4a7a, hair: 0x9a9aa0, hat: BOWL, mustache: true, detail: ['collar', 'tie', 'buttons'] }), makeToon({ shirt: 0x3f6b8a, hair: 0x4a3222, detail: ['collar', 'buttons'], trim: 0xffffff })];
hist.forEach(h => scene.add(h.root));
const pointer = new THREE.Group(); scene.add(pointer); block(pointer, 0xc9a060, -0.012, 0.012, 0, 0.9, 0.012, -0.012, 0.006);

// =====================================================================================
// RESCATE (x = 200): amanecer, barco de rescate (Carpathia), escala
// =====================================================================================
picture(scene, 36, 30, RX, 8, -14, (g, W, H) => {
  const hy = (23 - 1.3) / 30 * H; const s = g.createLinearGradient(0, 0, 0, hy); s.addColorStop(0, '#2b3a78'); s.addColorStop(0.55, '#b3647a'); s.addColorStop(0.85, '#f0925e'); s.addColorStop(1, '#ffd08a');
  g.fillStyle = s; g.fillRect(0, 0, W, hy); const sea = g.createLinearGradient(0, hy, 0, H); sea.addColorStop(0, '#e8a07a'); sea.addColorStop(0.15, '#3f7894'); sea.addColorStop(1, '#16405e'); g.fillStyle = sea; g.fillRect(0, hy, W, H - hy);
  g.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rnd() * W, rnd() * hy * 0.4, rnd() < 0.2 ? 2.4 : 1.4, 0, 7); g.fill(); }
  g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(W * 0.28, hy, 70, PI, 0); g.fill();
}, 1024);
seaPlane(RX, 0, -14, 10, 0x2f6f90);
const ship = new THREE.Group(); scene.add(ship);
picture(ship, 8, 3.4, RX + 5, 1.7, -0.9, (g, W, H) => {
  g.fillStyle = '#1b1d27'; g.fillRect(0, H * 0.45, W, H * 0.55); g.fillStyle = '#c8443a'; g.fillRect(0, H * 0.43, W, H * 0.03);
  for (const f of [0.6, 0.78]) for (let x = 18; x < W - 10; x += 34) { g.fillStyle = '#ffd36a'; g.beginPath(); g.arc(x, H * f, 7, 0, 7); g.fill(); }
  g.fillStyle = '#e9e3d1'; g.fillRect(W * 0.04, H * 0.12, W * 0.9, H * 0.31); for (let x = W * 0.07; x < W * 0.92; x += 46) { g.fillStyle = '#1e1428'; g.fillRect(x - 2, H * 0.2 - 2, 32, 44); g.fillStyle = '#ffe49a'; g.fillRect(x, H * 0.2, 28, 40); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(0, H * 0.45, W, H * 0.55 - 4); g.strokeRect(W * 0.04, H * 0.12, W * 0.9, H * 0.31);
}, 1024);
{ const f1 = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 2.6, 18), flat(0xc8443a)), 0.025); f1.position.set(RX + 5.5, 4.4, -1.3); scene.add(f1);
  const t1 = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.55, 0.7, 18), flat(0x1e1e26)), 0.025); t1.position.set(RX + 5.5, 5.95, -1.3); scene.add(t1); }
const LAD = { x0: RX + 0.9, y0: 0.2, x1: RX + 2.75, y1: 1.95 };          // escala de gato: de la balsa a la cubierta
{ const len = Math.hypot(LAD.x1 - LAD.x0, LAD.y1 - LAD.y0), ang = Math.atan2(LAD.y1 - LAD.y0, LAD.x1 - LAD.x0), lad = new THREE.Group(); lad.position.set(LAD.x0, LAD.y0, -0.6); lad.rotation.z = ang; scene.add(lad);
  for (const z of [-0.22, 0.22]) block(lad, 0x7a4b2a, 0, len, -0.03, 0.03, z + 0.02, z - 0.02, 0.008);
  for (let d = 0.2; d < len; d += 0.28) block(lad, 0xc9a060, d - 0.03, d + 0.03, -0.03, 0.03, 0.24, -0.24, 0.008); }
const crew = [makeToon({ shirt: 0x2f4a8a, hair: 0x1b2440, hat: { type: 'kepi', color: 0x1b2440 }, detail: ['buttons', 'badge'] }), makeToon({ shirt: 0x2f4a8a, hair: 0x6b4a2a, hat: { type: 'kepi', color: 0x1b2440 }, detail: ['buttons', 'badge'] })];
crew.forEach(m => scene.add(m.root));
const ladAt = u => ({ x: lerp(LAD.x0, LAD.x1, u), y: lerp(LAD.y0, LAD.y1, u) });

// ---------- carteles de fondo: bote y gente ----------
const palPos = [DX + 3.0, DX + 3.6, DX + 4.2];

// =====================================================================================
// POSES
// =====================================================================================
const swimArm = (t, x, side) => V(x + 0.42 + 0.12 * Math.sin(t * 7 + side * PI), WL + 0.12 + 0.17 * Math.max(0, Math.sin(t * 7 + side * PI)), 0.35);
let jouVis = true;
function poseJou(t) {
  jou.root.visible = jouVis = !(t >= c[10] && t < c[11]);
  if (!jouVis) return;
  const sh = 0.025 * Math.sin(t * 38), pm = { blink: blinkAt(t, 0) };
  let p;
  if (t < c[1]) {                                                        // en el agua, tiritando
    p = { x: SX - 0.3 + 0.02 * Math.sin(t * 2), y: 0.04 * Math.sin(t * 2.4), z: 0, face: 0.2, look: V(SX - 0.3, 1.5, 3), squash: breathe(t), tilt: sh,
      handL: V(SX - 0.98, 1.36 + 0.07 * Math.sin(t * 13), 0.3), handR: V(SX + 0.4, 1.3 + 0.09 * Math.sin(t * 11 + 1), 0.3), ...moodAt(t, [[0, 'effort'], [A.vivo - 0.1, 'neutral']]) };
  } else if (t < c[2]) {                                                 // llega a la cubierta, preocupado
    const sc = Math.sin(t * 2.1), w = prog(t, c[1] + 0.1, c[1] + 0.9);
    p = { x: DX - 2.5 + 0.05 * sc, z: 0.3, face: lerp(-0.9, 0.6, w) + 0.25 * sc, squash: breathe(t) * settle(t, c[1] + 0.9, 0.08), look: V(DX + 1 - 3 * (1 - w) + 4 * Math.sin(t * 1.3) * 0.3, 1.5, 2.8), handL: V(DX - 2.9, 1.2, 0.5), wL: 0.6, handR: V(DX - 2.0, 1.25 + 0.1 * Math.sin(t * 4), 0.5), wR: 0.6, ...moodAt(t, [[0, 'surprised'], [5.0, 'worried']]) };
  } else if (t < c[3]) {                                                 // jefe de panaderos: manda a sus hombres con el pan
    const point = back(lin(t, A.mando - 0.1, A.mando + 0.3));
    p = { x: DX - 2.4, z: 0.3, face: 0.7, y: hop(t, A.iceb, 0.16), squash: breathe(t) * settle(t, A.iceb + 0.4, 0.1), look: t > A.iceb - 0.15 && t < A.mando - 0.2 ? V(DX + 4.2, 2.3, -2) : V(DX - 1.2, 1.5, 2.8),
      handR: V(DX - 1.6, 1.38, 0.3), wR: point, handL: talk(t, DX - 2.4, 0.3, -1), wL: 0.85, ...moodAt(t, [[0, 'worried'], [A.iceb - 0.05, 'surprised'], [A.mando - 0.2, 'effort']]) };
  } else if (t < c[4]) {                                                 // ayuda a subir mujeres y niños
    const lift = win(t, A.mujeres - 0.3, A.ninos + 0.9, 0.3);
    p = { ...go(t, c[3] - 0.5, c[3] + 0.5, DX - 2.4, DX + 2.1, 0.6), z: 0.3 };
    if (t > c[3] + 0.6) { const pr = 0.6 * Math.sin(t * 2.2); p = { x: DX + 2.1, z: 0.3, face: 1.0, squash: breathe(t), lean: 0.1 * lift, look: V(DX + 3.4, 1.5, 2.4), handR: V(DX + 2.6, 1.0 + 0.5 * lift + 0.08 * pr, 0.5), wR: 1, handL: V(DX + 2.4, 1.0 + 0.4 * lift, 0.5), wL: 0.8, mood: 'effort' }; }
  } else if (t < 17.55) {                                                // el barco se hunde: se queda mirando y se va
    if (t < 16.85) p = { x: DX + 2.1, z: 0.3, face: 0.5, squash: breathe(t), look: V(DX + 1, 1.2, 2.8), handL: V(DX + 1.8, 1.1, 0.5), wL: 0.5, ...moodAt(t, [[0, 'effort'], [A.hund, 'worried']]) };
    else p = { ...go(t, 16.85, 17.55, DX + 2.1, DX - 1.3, 0.6), z: 0.3, mood: 'worried' };
  } else if (t < c[5]) {                                                 // en su camarote: sirve y toma el trago
    const pour = win(t, 17.85, 18.75, 0.15), drink = win(t, 18.8, A.trago + 0.55, 0.2);
    p = { x: jouCab.x, z: jouCab.z, face: lerp(0.9, 0.1, prog(t, 18.7, 19.0)), squash: breathe(t), lean: -0.12 * drink, look: V(CX + 1.3, 0.9, 2.6), tilt: -0.12 * drink,
      handR: pour > 0.02 ? V(CX + 1.15, 1.2 + 0.04 * (1 - pour), 0.35) : V(CX + 0.8, 1.05, 0.3), wR: pour > 0.02 ? 1 : 0.5,
      handL: drink > 0.02 ? V(CX + 0.25 + 0.1 * (1 - drink), lerp(0.95, 1.36, drink), 0.4) : V(CX + 1.0, 1.0, 0.35), wL: 1, mood: t < A.trago - 0.4 ? 'neutral' : 'sly' };
  } else if (t < c[6]) {                                                 // tira sillas por la borda
    const swing = Math.max(...CT.map(t0 => win(t, t0 - 0.35, t0 + 0.15, 0.1)));
    p = { x: DX + 0.6, z: 0.3, face: -1.0, y: 0, squash: breathe(t) * (1 - 0.06 * swing), lean: 0.12 * swing, look: V(DX - 1.5, 1.4, 2.4),
      handR: V(DX + 0.6 + lerp(0.75, -0.2, swing), lerp(0.5, 1.5, swing), 0.4), wR: 1, handL: V(DX + 0.5 - 0.15 * swing, lerp(0.6, 1.3, swing), 0.4), wL: 1, ...moodAt(t, [[0, 'effort'], [A.cinc, 'worried']]) };
  } else if (t < c[7]) {                                                 // en la popa que se hunde, agarrado de la baranda
    const dk = DK(t), gr = back(lin(t, A.popa + 0.5, A.baranda + 0.1));
    p = { x: jouP.x, y: dk, z: 0.3, face: 0.1, squash: breathe(t), lean: 0.1 * gr, look: V(PX, dk + 1.4, 2.8), tilt: 0.05 * Math.sin(t * 3) + sh * (t > A.segun ? 0 : 1),
      handR: V(PX + 0.15, dk + 1.05, 0.9), wR: lerp(0.3, 1, gr), handL: V(PX - 0.55, dk + 1.05, 0.9), wL: lerp(0.3, 1, gr), ...moodAt(t, [[0, 'worried'], [A.baranda, 'effort'], [A.segun + 0.05, 'neutral'], [A.cabeza - 0.1, 'happy']]) };
  } else if (t < c[8]) {                                                 // nada hacia el bote dado vuelta
    const x0 = SX - 1.6, x1 = SX + 1.85, x = lerp(x0, x1, easeIO(lin(t, A.nado - 0.2, A.lugar - 0.3)));
    p = { x, y: 0.02 * Math.sin(t * 6), z: 0.5, face: 0.95, lean: 0.2, squash: breathe(t), look: V(x + 1.5, 1.4, 2.4), tilt: sh, handL: swimArm(t, x, 0), handR: swimArm(t, x, 1),
      ...moodAt(t, [[0, 'effort'], [A.lugar - 0.1, 'worried']]) };
    if (t > A.lugar - 0.3) { p.handR = V(SX + 1.82, WL + 0.38, 0.45); p.handL = V(SX + 1.7, WL + 0.5, 0.45); p.face = 0.9; p.look = V(SX + 2.8, 1.8, 2.4); p.lean = 0; }
  } else if (t < c[9]) {                                                 // agarrado del costado; lo suben al bote
    const up = easeIO(lin(t, A.subio - 0.75, A.subio + 0.35));
    const bx = lerp(SX + 1.85, SX + 0.95, up);
    p = { x: bx, y: lerp(0, WL + 0.17, up) + 0.05 * Math.sin(PI * up), z: lerp(0.5, 0, up), face: lerp(0.9, 0.2, up), crouch: 0.9 * up, squash: breathe(t), tilt: sh * (1 - up), look: V(SX + 2.4, 1.6, 2.4), lean: 0,
      handR: lerp(1, 0, up) > 0.5 ? V(SX + 1.82, WL + 0.38, 0.45) : V(bx + 0.4, WL + 0.7, 0.4), wR: 1, handL: V(bx - 0.4, WL + 0.5 + 0.2 * up, 0.5), wL: up > 0.1 ? 0.9 : 0.4, ...moodAt(t, [[0, 'worried'], [A.subio, 'neutral']]) };
  } else if (t < c[10]) {                                                // en el bote: "fue el trago"
    p = { x: SX + 0.95, y: WL + 0.17, z: 0, face: 0.25, crouch: 0.9, squash: breathe(t), look: t > A.trago9 - 0.2 ? V(SX + 1.7, 1.5, 2.2) : V(SX + 0.9, 1.7, 2.8), tilt: 0.06 * Math.sin(t * 2),
      handL: V(SX + 0.55, WL + 0.5, 0.4), wL: 0.6, handR: t > A.trago9 - 0.1 ? V(SX + 1.45, 1.55, 0.35) : V(SX + 1.4, WL + 0.5, 0.4), wR: t > A.trago9 - 0.1 ? back(lin(t, A.trago9 - 0.1, A.trago9 + 0.3)) : 0.5,
      ...moodAt(t, [[0, 'neutral'], [IMP + 0.4, 'sly']]) };
  } else if (t < c[12]) {                                                // rescate: de la balsa a la escala, de rodillas
    const u = lin(t, A.rodillas - 0.5, A.pies + 0.5), l = ladAt(0.07 + 0.82 * easeIO(u));
    if (t < A.rodillas - 0.7) p = { x: RX + 0.35, y: 0.24, z: 0.05, face: 0.4, crouch: 0.9, squash: breathe(t), look: V(RX + 1.4, 2.4, 2.6), tilt: 0.08 * Math.sin(t * 1.6), handL: V(RX + 0.05, 0.75, 0.4), wL: 0.5, ...moodAt(t, [[0, 'worried'], [A.cuanto, 'neutral']]) };
    else {
      const stepPh = ((t * 1.7) % 1), hit = 0.05 * Math.abs(Math.sin(t * 5.4));
      p = { x: l.x - 0.3, y: l.y - 0.5 + hit, z: -0.25, face: 0.9, crouch: 1, lean: 0.7, squash: breathe(t), look: V(l.x + 0.5, l.y + 1.2, 2.4), tilt: 0.06 * Math.sin(t * 5),
        handR: V(l.x + 0.28, l.y + 0.6 + 0.1 * Math.sin(t * 5.4), 0.1), wR: 1, handL: V(l.x + 0.12, l.y + 0.35 + 0.1 * Math.sin(t * 5.4 + PI), 0.1), wL: 1, mood: 'effort' };
    }
  } else {                                                               // final: de nuevo en el agua, como en el cuadro 0
    p = { x: SX - 0.3, y: 0.04 * Math.sin(t * 2.4), z: 0, face: 0.2, look: V(SX - 0.3, 1.5, 3), squash: breathe(t), tilt: sh * (t < A.mar ? 1 : 0.2),
      handL: V(SX - 0.98, 1.36 + 0.07 * Math.sin(t * 13), 0.3), handR: V(SX + 0.4, 1.3 + 0.09 * Math.sin(t * 11 + 1), 0.3), ...moodAt(t, [[0, 'worried'], [A.hombre - 0.4, 'neutral']]) };
  }
  if (!p.handL && !p.walk) { p.handL = talk(t, p.x, p.z || 0, -1); p.wL = 0.8; }
  jou.pose(alive({ ...pm, ...p }, t, 0)); jou.head.getWorldPosition(T.head);
  jou.hand(1, T.hr); jou.hand(0, T.hl);
}
function DK(t) { return t < A.popa - 0.5 ? 2.0 : lerp(2.0, -0.05, easeIO(lin(t, A.popa - 0.45, A.cabeza - 0.25))); }

function poseDeckCast(t) {
  // bakers: cruzan con panes
  const t0 = A.iceb + 0.55;
  bread.forEach(b => { b.visible = false; });
  bakers.forEach((b, i) => {
    const on = t >= c[2] && t < c[3] + 0.3;
    b.root.visible = on; if (!on) return;
    const sx = DX - 1.0 + 1.1 * i, s0 = A.iceb + 0.3 + 0.8 * i, p = go(t, s0, s0 + 3.8, sx, DX + 6.2, 0.55);
    const hh = b.root.visible && t >= s0 - 0.05;
    const x = t < s0 ? sx : p.x;
    b.pose(alive({ ...(t < s0 ? { x: sx, face: -0.4, look: V(DX - 2.4, 1.5, 3) } : p), z: -0.3 + 0.4 * i, handL: V(x + 0.28, 1.05, 0.35 - 0.3 + 0.4 * i + 0.3), wL: 1, handR: V(x + 0.3, 1.05, 0.3 + 0.4 * i - 0.0), wR: 1, blink: blinkAt(t, i), mood: 'effort' }, t, i * 1.3));
    b.hand(0, T.a); b.hand(1, T.b);
    bread[i * 2].visible = bread[i * 2 + 1].visible = true;
    bread[i * 2].position.copy(T.a).add(V(0.05, 0.07, 0.04)); bread[i * 2 + 1].position.copy(T.b).add(V(0.06, 0.07, 0.04));
    bread[i * 2].rotation.z = bread[i * 2 + 1].rotation.z = 0.2;
  });
  // mujeres y niño suben al bote
  women.forEach((w, i) => {
    const s0 = c[3] + 0.3 + 0.7 * i, arrive = s0 + 1.0, jump = arrive + 0.2, slot = palPos[i];
    const on = t >= s0 - 0.05 && t < 16.2 + 0.0;
    w.root.visible = on; if (!on) return;
    const dy = boatDy(t);
    let p;
    if (t < arrive) p = go(t, s0, arrive, DX - 3.6 + 0.4 * i, DX + 2.7 - 0.0 * i, 0.5);
    else { const u = easeIO(lin(t, arrive, jump + 0.4)); p = { x: lerp(DX + 2.7, slot, u), z: lerp(0.15, BZ + 0.1, u), y: lerp(0, BRIM - 0.38, u) + hop(t, arrive, 0.2, 0.5), squash: breathe(t, i), face: lerp(PI / 2, 0.15, u), look: V(slot, 1.6, 2.8), handL: V(slot - 0.3, BRIM + 0.35, BZ + 0.3), wL: 0.5, ...moodAt(t, [[0, 'worried'], [jump + 0.4, 'neutral']]) }; if (t > jump + 0.4) p.y = BRIM - 0.38 + dy; if (t > jump + 0.4) { p.crouch = 0.4; p.tilt = 0.06 * Math.sin(t * 2 + i); } }
    w.pose(alive({ blink: blinkAt(t, i * 0.7), ...p }, t, 2 + i));
    // no se ven los pies bajo la baranda: los tapa el bote
  });
  const ks = A.ninos - 0.2, kOn = t >= ks - 0.6 && t < 16.2;
  kidHolder.visible = kOn;
  if (kOn) { const u = easeIO(lin(t, ks, ks + 0.6)), dy = boatDy(t); kidHolder.position.set(lerp(DX + 2.55, DX + 3.3, u), lerp(0.5, BRIM - 0.45, u) + (t > ks + 0.6 ? dy : 0) + 0.3 * Math.sin(PI * u), lerp(0.3, BZ + 0.2, u));
    kid.pose(alive({ face: lerp(0.3, 0, u), look: V(DX + 3.3, 1.6, 2.8), handL: V(DX + 3.1, 1.3 + dy * (u > 0.99 ? 1 : 0), 0.1), wL: 0.1, ...moodAt(t, [[0, 'worried'], [ks + 0.7, 'happy']]), blink: blinkAt(t, 0.3) }, t, 9)); }
}
function boatDy(t) { return -0.0 - 4.6 * easeIO(lin(t, 16.0, 17.5)); }

function poseSea(t) {
  // sillas, hielo, ondas
  seaChairs.forEach(ch => { const u = ch.userData, vis = t < c[1] || t >= c[7]; ch.visible = vis; ch.position.set(u.x + 0.08 * Math.sin(t * 0.8 + u.ph), WL + 0.12 + 0.03 * Math.sin(t * 1.7 + u.ph), u.z); ch.rotation.set(0.15 * Math.sin(t + u.ph), u.r, 0.12 * Math.sin(t * 0.9 + u.ph)); });
  icebits.forEach(m => { const u = m.userData; m.position.set(u.x + 0.05 * Math.sin(t * 0.6 + u.ph), WL + 0.04 + 0.025 * Math.sin(t * 1.5 + u.ph), u.z); m.rotation.y = t * 0.3 + u.ph; });
  waves.forEach(w => { w.m.position.x = w.x0 + w.amp * Math.sin(t * w.sp + w.ph); w.m.material.opacity = 0.3 + 0.3 * Math.sin(t * 1.4 + w.ph); });
  // popa que se alza y se hunde despacio
  stern.position.set(SX + 0.7, WL - 0.8 - 0.01 * t, -3.2); stern.rotation.z = 0.4 + 0.004 * t; stern.scale.setScalar(0.55);
  // anillos de ondas alrededor del panadero
  const inW = (t < c[1] || t >= c[12]) ? SX - 0.3 : (t >= c[7] && t < c[8]) ? T.head.x : -999;
  rings.forEach((m, i) => { const u = ((t * 0.6 + i / 3) % 1); m.visible = inW > -900; m.position.set(inW, WL + 0.012, 0.1); m.scale.set(0.38 + 0.6 * u, 0.38 + 0.6 * u, 1); m.material.opacity = 0.5 * (1 - u); m.rotation.z = 0; });
  // bote dado vuelta con hombres
  col.visible = t >= c[7] && t < c[9] + 0.5; col.position.set(COLX, WL - 0.05 + 0.02 * Math.sin(t * 1.3), -0.05); col.rotation.z = 0.025 * Math.sin(t * 1.1);
  colMen.forEach((m, i) => {
    m.root.visible = col.visible; if (!m.root.visible) return;
    const u = [-0.93, -0.31, 0.31, 0.93][i], h = 0.55 * Math.sqrt(Math.max(0, 1 - (u / 1.25) ** 2)), x = COLX + u;
    const push = i === 0 ? win(t, A.lugar - 0.25, A.lugar + 0.5, 0.15) : 0;
    m.pose(alive({ x, y: WL + h - 0.03 + col.position.y - WL + 0.05, z: -0.1, face: lerp(0.2, 0.7, push), squash: breathe(t, i), crouch: i % 2 ? 0.5 : 0, look: V(SX + 1.8, 1.5, 2.6), blink: blinkAt(t, i), tilt: 0.05 * Math.sin(t * 2 + i),
      handR: i === 0 ? V(x - 0.45, WL + 1.1 + h * 0, 0.5) : V(x + 0.3, WL + h + 0.75, 0.2), wR: i === 0 ? push : 0.4, handL: V(x - 0.3, WL + h + 0.7, 0.3), wL: 0.5, mood: i === 0 && push > 0.3 ? 'angry' : 'worried' }, t, 4 + i));
  });
  // bote salvavidas que llega remando
  const lx = t < A.costado + 0.7 ? lerp(SX - 4.4, SX + 0.1, easeIO(lin(t, A.costado + 0.5 - 0.4 + (-0.0), A.subio - 0.1))) : SX + 0.1;
  const lbOn = (t >= c[8] && t < c[10]) || (t >= c[11] && t < c[12]);
  const lbx = t >= c[11] ? RX + 0.1 : lx, lby = (t >= c[11] ? 0 : WL) + 0.5 + 0.03 * Math.sin(t * 1.4);
  lb.visible = lbOn; lb.position.set(lbx, lby, 0); lb.rotation.z = 0.03 * Math.sin(t * 1.2);
  oars.forEach(o => { o.visible = lbOn && t < c[9]; o.position.set(lbx + 0.2 * o.userData.s, lby + 0.15, 0.6 * o.userData.s); o.rotation.set(0, 0.3 * o.userData.s, 0.25 * Math.sin(t * 4 + o.userData.s)); });
  [rower, rwoman].forEach((m, i) => {
    m.root.visible = lbOn; if (!lbOn) return;
    const x = lbx + (i ? 0.1 : -0.7) + (t >= c[11] ? 0 : 0), y = lby - 0.28;
    m.pose(alive({ x: i ? lbx + 0.15 : lbx - 0.7, y, z: 0, face: i ? 0.4 : 0.1, crouch: 0.9, squash: breathe(t, i), look: V(lbx + 1, 1.5, 2.6), blink: blinkAt(t, i + 0.4), tilt: 0.05 * Math.sin(t * 1.7 + i),
      handL: i ? V(lbx - 0.15, lby + 0.45, 0.4) : V(lbx - 1.0, lby + 0.3 + 0.2 * Math.sin(t * 4), 0.5), wL: 0.8, handR: i ? V(lbx + 0.4, lby + 0.4, 0.4) : V(lbx - 0.4, lby + 0.3 - 0.2 * Math.sin(t * 4), 0.5), wR: 0.8, mood: i ? 'worried' : 'effort' }, t, 7 + i));
  });
}

function poseCabin(t) {
  const inC = t >= 17.55 && t < c[5];
  bottle.visible = tumbler.visible = true; stream.visible = false;
  if (!inC) { bottle.position.set(TABLE.x - 0.1, TABLE.y, TABLE.z); bottle.rotation.z = 0; tumbler.position.set(TABLE.x + 0.2, TABLE.y, TABLE.z); return; }
  const pour = win(t, 17.85, 18.75, 0.15), drink = win(t, 18.8, A.trago + 0.55, 0.2);
  if (pour > 0.02) { bottle.position.copy(T.hr).add(V(0.0, -0.1, 0.0)); bottle.rotation.z = lerp(0, -1.9, pour); bottle.rotation.y = 0; tumbler.position.set(TABLE.x + 0.2, TABLE.y, TABLE.z + 0.02);
    const top = V(bottle.position.x + 0.22 * Math.sin(bottle.rotation.z) * -1 - 0.0, bottle.position.y + 0.15, bottle.position.z), gy = TABLE.y + 0.1; stream.visible = pour > 0.5 && t < 18.65; if (stream.visible) { const h = Math.max(0.05, top.y - gy); stream.scale.y = h; stream.position.set(TABLE.x + 0.2, gy + h / 2, TABLE.z + 0.02); } }
  else { bottle.position.set(TABLE.x - 0.1, TABLE.y, TABLE.z); bottle.rotation.z = 0; }
  if (t >= 18.8 && pour <= 0.02) { tumbler.position.copy(T.hl).add(V(0, -0.06, 0.05)); tumbler.rotation.z = -0.5 * drink; } else { tumbler.position.set(TABLE.x + 0.2, TABLE.y, TABLE.z + 0.02); tumbler.rotation.z = 0; }
  if (t >= 18.8) { bottle.position.set(TABLE.x - 0.1, TABLE.y, TABLE.z); bottle.rotation.z = 0; }
}

function poseStudy(t) {
  const on = t >= c[10] && t < c[11];
  hist.forEach((h, i) => {
    h.root.visible = on; if (!on) return;
    const sh = i === 0 ? Math.sin(t * 5) * win(t, A.dudan, A.imposible + 0.4, 0.2) : 0, x = HX + (i ? 0.95 : -0.95);
    const pt = i ? win(t, A.imposible - 0.5, A.alcohol + 1.2, 0.3) : 0;
    h.pose(alive({ x, z: 0.2, face: i ? -0.5 : 0.5, squash: breathe(t, i), tilt: 0.14 * sh + 0.04 * Math.sin(t * 2), look: V(HX, 1.9, 2.6), blink: blinkAt(t, i),
      handL: i ? V(x - 0.7, 1.9, 0.5) : V(x - 0.4, 1.25 + 0.15 * Math.sin(t * 5), 0.5), wL: i ? pt : 0.9, handR: i ? V(x + 0.3, 1.05, 0.3) : V(x + 0.55, 1.2 + 0.15 * Math.sin(t * 5 + 1), 0.5), wR: i ? 0.5 : 0.9,
      ...moodAt(t, [[0, 'neutral'], [A.dudan, i ? 'worried' : 'angry'], [A.alcohol, i ? 'surprised' : 'angry']]) }, t, 11 + i));
  });
  hist[1].hand(0, T.a); pointer.visible = on; pointer.position.copy(T.a).add(V(0.0, -0.4, 0.02)); pointer.rotation.z = -0.35;
}

function poseRescue(t) {
  const on = t >= c[11] && t < c[12];
  crew.forEach((m, i) => {
    m.root.visible = on && t > A.rodillas - 0.4; if (!m.root.visible) return;
    const x = RX + 3.4 + 0.95 * i;
    m.pose(alive({ x, y: 1.95, z: -0.5, face: -0.5 + 0.3 * i, squash: breathe(t, i), look: V(RX + 1.4, 1.8, 2.6), blink: blinkAt(t, i), handL: V(x - 0.5, 1.95 + 0.9 + 0.1 * Math.sin(t * 3 + i), 0.0), wL: 0.8, handR: V(x + 0.3, 2.9, 0.0), wR: 0.4, mood: i ? 'happy' : 'surprised' }, t, 13 + i));
  });
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const cs = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
k.shots([
  // f1: en el agua
  cs(0, [SX - 0.3, 1.75, 4.6], [SX - 0.3, 1.45, 0]),
  cs(0.95, [SX - 0.3, 2.1, 8.0], [SX - 0.3, 1.8, 0]),
  cs(1.9, [SX - 0.6, 1.4, 4.2], [SX - 0.6, 1.15, 0]),
  cs(2.7, [SX - 0.3, 3.0, 5.4], [SX - 0.3, 1.0, 0]),
  // f2: cubierta
  cs(c[1], [DX - 1.8, 1.8, 8.4], [DX - 1.8, 1.5, 0], { cut: true }),
  cs(4.55, [DX - 2.6, 1.55, 4.7], [DX - 2.6, 1.4, 0]),
  cs(5.5, [DX - 2.4, 1.75, 3.5], [DX - 2.4, 1.6, 0]),
  // f3: jefe de panaderos
  cs(c[2], [DX - 2.0, 1.6, 5.4], [DX - 2.0, 1.45, 0]),
  cs(7.3, [DX - 2.4, 1.65, 3.3], [DX - 2.4, 1.55, 0]),
  cs(A.iceb - 0.35, [DX + 2.6, 1.9, 6.6], [DX + 4.0, 2.0, -3]),
  cs(A.iceb + 0.65, [DX - 0.6, 1.7, 7.0], [DX - 0.6, 1.4, 0]),
  cs(A.mando + 0.05, [DX + 1.3, 1.55, 5.4], [DX + 1.3, 1.35, 0]),
  cs(A.botes2 - 0.4, [DX + 1.6, 1.65, 5.6], [DX + 1.6, 1.5, 0]),
  // f4: botes y mujeres
  cs(c[3], [DX + 2.6, 1.8, 7.2], [DX + 2.6, 1.6, 0]),
  cs(12.95, [DX + 2.5, 1.6, 6.4], [DX + 2.5, 1.5, 0]),
  cs(14.3, [DX + 3.3, 1.9, 4.2], [DX + 3.3, 1.8, -1]),
  cs(15.05, [DX + 3.45, 2.4, 5.0], [DX + 3.45, 2.2, 0]),
  // f5: el barco se hunde y se va a su camarote
  cs(c[4], [DX + 2.0, 1.6, 6.2], [DX + 2.0, 1.5, 0]),
  cs(16.7, [DX + 1.2, 1.6, 4.8], [DX + 1.2, 1.4, 0]),
  cs(17.55, [CX + 0.4, 1.65, 7.0], [CX + 0.4, 1.45, 0], { cut: true }),
  cs(18.25, [CX + 0.75, 1.5, 3.9], [CX + 0.75, 1.25, 0]),
  cs(18.95, [CX + 0.35, 1.7, 3.6], [CX + 0.35, 1.5, 0]),
  // f6: sillas
  cs(c[5], [DX + 0.5, 1.6, 6.0], [DX + 0.5, 1.4, 0], { cut: true }),
  cs(20.6, [DX + 0.3, 1.8, 6.0], [DX + 0.3, 1.4, 0]),
  cs(21.45, [DX + 0.3, 2.0, 8.0], [DX + 0.3, 1.4, 0]),
  cs(22.25, [DX + 0.4, 1.6, 5.2], [DX + 0.4, 1.4, 0]),
  cs(23.05, [DX + 0.2, 2.1, 5.8], [DX + 0.2, 1.3, 0]),
  // f7: popa
  cs(c[6], [PX, 3.1, 8.2], [PX, 2.9, 0], { cut: true }),
  cs(25.3, [PX, 3.0, 5.0], [PX, 2.9, 0]),
  cs(26.5, [PX - 0.2, 2.5, 4.6], [PX - 0.2, 2.2, 0]),
  cs(27.5, [PX - 0.1, 1.9, 3.8], [PX - 0.1, 1.55, 0]),
  cs(28.4, [PX - 0.2, 1.6, 4.0], [PX - 0.2, 1.35, 0]),
  cs(29.5, [PX, 1.8, 6.6], [PX, 1.3, 0]),
  // f8: en el agua helada
  cs(c[7], [SX - 1.45, 1.7, 5.0], [SX - 1.45, 1.2, 0], { cut: true }),
  cs(31.4, [SX - 1.5, 1.4, 3.2], [SX - 1.5, 1.05, 0]),
  cs(32.5, [SX - 0.4, 2.1, 7.6], [SX - 0.4, 1.5, 0]),
  cs(33.4, [SX + 1.2, 1.6, 4.6], [SX + 1.5, 1.4, 0]),
  cs(34.3, [SX + 2.8, 2.0, 4.8], [SX + 2.8, 1.9, 0]),
  cs(35.0, [SX + 2.0, 1.9, 4.3], [SX + 2.0, 1.85, 0]),
  // f9: lo suben
  cs(c[8], [SX + 1.8, 1.4, 3.2], [SX + 1.8, 1.2, 0]),
  cs(36.6, [SX + 0.9, 2.1, 7.2], [SX + 0.9, 1.7, 0]),
  cs(37.55, [SX + 1.0, 1.7, 4.0], [SX + 1.0, 1.4, 0]),
  // f10: impacto
  cs(c[9], [SX + 0.95, 2.0, 4.0], [SX + 0.95, 1.9, 0]),
  cs(40.0, [SX + 0.6, 2.0, 4.8], [SX + 0.6, 1.5, 0]),
  cs(41.6, [SX + 1.2, 2.0, 4.2], [SX + 1.2, 1.9, 0]),
  // f11: historiadores
  cs(c[10], [HX, 1.9, 7.6], [HX, 1.8, 0], { cut: true }),
  cs(43.5, [HX - 0.95, 1.8, 3.8], [HX - 0.95, 1.7, 0]),
  cs(44.6, [HX, 2.0, 6.0], [HX, 1.85, 0]),
  cs(45.6, [HX + 0.95, 1.8, 3.8], [HX + 0.95, 1.7, 0]),
  cs(46.6, [HX + 0.3, 2.2, 4.4], [HX + 0.5, 2.2, 0]),
  cs(47.5, [HX, 1.9, 6.4], [HX, 1.7, 0]),
  // f12: rescate
  cs(c[11], [RX + 0.9, 1.9, 7.0], [RX + 0.9, 1.5, 0], { cut: true }),
  cs(49.5, [RX + 0.3, 1.2, 3.9], [RX + 0.3, 0.9, 0]),
  cs(50.7, [RX + 1.3, 1.6, 4.8], [RX + 1.3, 1.3, 0]),
  cs(51.7, [RX + 1.8, 2.0, 5.6], [RX + 1.8, 1.6, 0], { glide: true }),
  cs(52.7, [RX + 2.3, 1.9, 4.4], [RX + 2.3, 1.8, 0]),
  cs(53.5, [RX + 2.7, 2.4, 5.4], [RX + 2.7, 2.2, 0]),
  // f13: loop
  cs(c[12], [SX + 0.4, 2.2, 6.4], [SX + 0.4, 1.7, 0], { cut: true }),
  cs(55.15, [SX - 0.65, 1.5, 4.2], [SX - 0.65, 1.25, 0]),
  cs(56.15, [SX - 0.3, 1.55, 3.6], [SX - 0.3, 1.25, 0]),
]);

// =====================================================================================
// CARTELES
// =====================================================================================
const SMALL = (text, at2, off, from, to) => tag({ text, at: at2, off, from, to });
tag({ text: 'Titanic, 1912', big: true, off: BIG, from: -0.4, to: 3.3 });
tag({ text: '¿Qué hizo antes?', big: true, off: BIG, from: A.caer - 1.5, to: c[2] - 0.1 });
SMALL('Charles Joughin', () => T.head, [150, -330], c[2] + 0.15, 7.9);
SMALL('Jefe de panaderos', () => T.head, [150, -420], 8.0 - 0.0, A.iceb - 0.2);
tag({ text: '¡Iceberg!', big: true, off: BIG, from: A.iceb - 0.2, to: A.mando - 0.1 });
tag({ text: 'Pan para los botes', big: true, off: BIG, from: A.mando + 0.05, to: c[3] - 0.05 });
tag({ text: 'Pocos botes', big: true, off: BIG, from: c[3] + 0.05, to: A.mujeres - 0.2 });
tag({ text: 'Mujeres y niños', big: true, off: BIG, from: A.mujeres - 0.1, to: c[4] - 0.05 });
tag({ text: 'Su camarote', big: true, off: BIG, from: A.hund + 0.8, to: A.trago - 0.2 });
tag({ text: 'Un trago', big: true, off: BIG, from: A.trago - 0.15, to: c[5] });
SMALL('Sillas de cubierta', () => T.a.set(DX + 1.9, 0.6, 0.1), [140, -200], c[5] + 0.1, A.sillas + 0.9);
tag({ text: '≈ 50 sillas', big: true, off: BIG, from: A.cinc - 0.05, to: c[6] - 0.05 });
tag({ text: 'La popa se hunde', big: true, off: BIG, from: A.popa - 0.5, to: A.baranda - 0.2 });
tag({ text: 'Según él…', big: true, off: BIG, from: A.segun - 0.1, to: A.cabeza - 0.4 });
tag({ text: '¿Ni se mojó?', big: true, off: BIG, from: A.cabeza - 0.3, to: c[7] });
tag({ text: '−2 °C', big: true, off: BIG, from: A.grados - 0.4, to: A.nado - 0.25 });
tag({ text: 'Sin lugar', big: true, off: BIG, from: A.lugar - 0.15, to: c[8] });
SMALL('Bote salvavidas', () => T.b.set(lb.position.x + 0.9, 1.6, 0), [0, -280], A.subio - 1.2, A.subio + 0.6);
tag({ text: 'El trago', big: true, off: BIG, from: A.trago9 - 0.15, to: c[10] });
SMALL('Historiadores', () => T.b.set(HX - 0.95, 2.1, 0.2), [20, -260], A.hist - 0.05, A.dudan + 0.6);
tag({ text: '¿Imposible?', big: true, off: BIG, from: A.imposible - 0.5, to: A.alcohol - 0.15 });
tag({ text: 'No protege del frío', big: true, off: BIG, from: A.alcohol - 0.1, to: c[11] });
tag({ text: '¿Cuánto fue?', big: true, off: BIG, from: A.cuanto - 0.2, to: A.rodillas - 1.0 });
tag({ text: 'De rodillas', big: true, off: BIG, from: A.rodillas - 0.2, to: A.barco + 0.1 });
SMALL('Carpathia', () => T.b.set(RX + 4.6, 1.2, -0.8), [60, -170], A.barco + 0.1, A.pies - 0.1);
tag({ text: 'Pies hinchados', big: true, off: BIG, from: A.pies - 0.1, to: c[12] });
tag({ text: 'Sobrevivió', big: true, off: BIG, from: A.hombre - 0.1, to: END + 1 });

// =====================================================================================
// SONIDOS (pocos tipos)
// =====================================================================================
sfx(0, 'boom', 0.5); sfx(A.iceb, 'thud', 0.9); sfx(A.iceb, 'boom', 0.5);
sfx(A.hund, 'riser_to', 0.6); sfx(17.0, 'thud', 0.4);
sfx(17.9, 'pop', 0.7); sfx(18.2, 'tap', 0.4); sfx(18.55, 'tap', 0.5); sfx(A.trago, 'tap', 0.6);
CT.forEach(t0 => sfx(t0 + 0.2, 'thud', 0.45)); sfx(A.borda + 0.9, 'splash', 0.4);
sfx(A.popa - 0.6, 'riser_to', 0.8); sfx(A.popa, 'boom', 0.55); sfx(A.baranda, 'clang', 0.5); sfx(A.cabeza, 'splash', 0.4);
sfx(A.cero - 0.4, 'hiss', 0.35); sfx(A.lugar, 'thud', 0.5);
sfx(IMP, 'riser_to', 1); sfx(IMP, 'boom', 0.6); sfx(A.trago9, 'tap', 0.7);
sfx(A.imposible, 'pop', 0.7); sfx(A.alcohol, 'pop', 0.6);
sfx(A.rodillas, 'thud', 0.35); sfx(A.hombre, 'tap', 0.4);

// =====================================================================================
// CUADRO
// =====================================================================================
k.follow(t => t < c[1] ? V(SX, 1.2, 0) : t < c[5] ? V(t < 17.55 ? DX : CX, 1.2, 0) : t < c[6] ? V(DX, 1.2, 0) : t < c[7] ? V(PX, 1.5, 0) : t < c[10] ? V(SX, 1.2, 0) : t < c[11] ? V(HX, 1.2, 0) : t < c[12] ? V(RX, 1.2, 0) : V(SX, 1.2, 0));
const pf = k.puffs(5);
k.run(t => {
  poseJou(t); poseDeckCast(t); poseSea(t); poseCabin(t); poseStudy(t); poseRescue(t);
  poop.position.y = DK(t);
  // cubierta: bote colgado y cuerdas
  const dy = boatDy(t), bOn = t < 17.8;
  dav.visible = bOn; dav.position.set(BXC, BRIM - 0.5 + dy, BZ); dav.rotation.z = 0.02 * Math.sin(t * 1.5);
  ropes.forEach(({ m, s }) => { const y0 = BRIM + 0.05 + dy, y1 = 2.95, hgt = Math.max(y1 - y0, 0.02); m.visible = bOn; m.scale.y = hgt; m.position.set(BXC + s * 0.95, y0 + hgt / 2, BZ); });
  chairsPile.forEach((ch, i) => { ch.visible = !(t >= c[5] && t > CT[i] - 0.3 && i < 3 && t > CT[i] - 0.3) || t < c[5]; });
  flyChairs.forEach((ch, i) => {
    const t0 = CT[i], u = (t - t0) / 1.45;
    if (t < t0 - 0.35 || u > 1.2) { ch.visible = false; return; }
    ch.visible = true;
    if (u < 0) { ch.position.copy(T.hr).add(V(0, -0.1, 0.1)); ch.rotation.set(0.2, -0.5, 0.6 * (1 + u)); }
    else { const x0 = T.hr.x; ch.position.set(DX + 0.5 - 2.4 * u, 1.35 + 2.4 * u - 5.8 * u * u, 0.2 - 3.6 * u); ch.rotation.set(u * 5, -0.5 + u * 3, u * 4); }
  });
  // cabina de luz y partículas
  k.glyphAt(qm, T.head, 0.1, 0.62, popIn(t, A.cuanto - 0.1, A.rodillas - 1.0) * (t >= c[11] ? 1 : 0), 0.15 * Math.sin(t * 6));
  const bangK = popIn(t, A.iceb, A.mando - 0.3) * 1; k.glyphAt(bang, T.a.set(DX - 2.4, 2.0, 0.3), 0.1, 0.55, bangK, 0.12 * Math.sin(t * 9));
  glassBig.visible = t >= A.trago9 - 0.1 && t < c[10] || (t >= A.trago12 && t < A.mar + 0.8);
  { const k0 = t < c[10] ? popIn(t, A.trago9 - 0.1, c[10]) : popIn(t, A.trago12, A.mar + 0.9); const gx = t < c[10] ? SX + 1.6 : SX - 1.1; glassBig.scale.setScalar(Math.max(k0, 0.001) * 0.7); glassBig.position.set(gx, t < c[10] ? 1.65 : WL + 0.05 + 0.04 * Math.sin(t * 2), 0.5); glassBig.rotation.z = 0.1 * Math.sin(t * 2); }
  sparks.forEach((m, i) => { const base = t < c[10] ? popIn(t, A.trago9, c[10]) : popIn(t, A.trago12 + 0.1, A.mar + 0.9); const cx = t < c[10] ? SX + 1.6 : SX - 1.1, cy = t < c[10] ? 1.85 : 1.25; k.glyphAt(m, T.a.set(cx, cy, 0.5), [-0.35, 0.38, -0.2, 0.3][i], [0.25, 0.3, -0.25, -0.2][i], Math.max(0, base) * (0.55 + 0.45 * Math.sin(t * 8 + i * 1.7)), t * 1.5 + i); });
  k.glyphAt(xm, T.a.set(HX + 1.65, 2.7, 0.5), 0.0, 0.0, popIn(t, A.alcohol + 0.5, c[11] - 0.1) * 0.9, 0.1 * Math.sin(t * 7));
});
