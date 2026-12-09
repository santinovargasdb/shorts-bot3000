// Episodio: la punta del guardarraíl que se aplasta a propósito (canal En 60 Segundos, lote 5, variante control).
// Decorados lado a lado en x: RUTA (0: guardarraíl moderno con la cabeza amarilla, el auto rojo con el muñeco de prueba,
// el cartel de velocidad), RUTA VIEJA (60, en sepia: punta roma, auto viejo, jefe de obra, ingeniera, rampa, autos que
// vuelan), TALLER (120: la ingeniera suelda la cabeza), ESCRITORIO (200: el nene con el sacapuntas y la maqueta).
// Choques sin sangre: muñeco de prueba; en la ruta vieja el asiento está vacío y los autos que vuelcan no muestran gente.
//
// LISTA DE TOMAS (cambio cada ~1-2,5 s; [E] = qué suma cada eslabón). Cuadro 0: el auto ya viene lanzado y la cámara
// ya está viajando (la toma 0 arranca en t = -0,8 para que el viaje no salga del reposo); sin carteles antes de 2,5 s.
//  0,0  viaje de cámara desde atrás del auto hasta la punta: el auto rojo choca la cabeza amarilla y la empuja
//  1,75 cerca de la cabeza: la chapa sale de costado            [E] la cinta
//  3,3  la cinta se enrolla (cartel A PROPÓSITO desde 2,9)
//  5,15 el muñeco con cinturón levanta la mano (✓)              [E] le salva la vida
//  6,4  plano general: auto quieto, cinta, velocidad 0
//  7,47 CORTE ruta vieja (sepia): punta roma + letrero ANTES DE 1950; viene el auto viejo   [E] punta roma
//  9,0  la punta roma de cerca; 10,3 el riel entra por el parabrisas (asiento vacío); 11,3 de arriba    [E] lanza
// 12,21 el jefe de obra con su café; 13,4 se encoge de hombros (!); 14,5 con el riel detrás          [E] burla
// 15,37 la ingeniera baja la punta con una prensa; 16,9 la punta se entierra (polvo); 18,55 ✓        [E] enterrada
// 19,65 viaje a ras del piso por la rampa (cono de luz, cartel ¡ES UNA RAMPA!)                    [E] rampa
// 21,77 el auto celeste sube; 22,75 vuela y gira (cámara lo sigue); 24,2 cae panza arriba            [E] vuelco
// 24,85 la ingeniera serrucha la rampa; 25,95 la camioneta la aplasta sin volar (✓)               [E] la ablandan
// 26,9  viene el autito amarillo; 27,75 rebota y queda en dos ruedas (!)                            [E] autos chicos
// 29,03 CORTE taller: la ingeniera trae la caja amarilla; 30,7 la suelda (chispas); 31,8 contenta    [E] cabeza de acero
// 32,51 CORTE ruta: el auto vuelve a venir; 33,75 la empuja; 34,5 viaje por la baranda (postes caen)
// 35,13 la cabeza se vuelve transparente: chapa ondulada -> rodillos -> sale plana de costado        [E] LA revelación
// 37,35 de arriba: la cinta se va lejos del auto; 38,4 plano alto
// 39,37 CORTE escritorio: el nene saca punta; 40,7 el lápiz entra; 41,75 la viruta sale de costado
// 42,45 viaje a la maqueta del guardarraíl: el mismo movimiento                                      [E] analogía
// 43,31 CORTE ruta: el auto empuja despacio, cartel de velocidad 60; 44,9 el cartel baja             [E] come velocidad
// 46,3  el muñeco se inclina de a poco (sin golpe)
// 48,43 la caja con "ET-2000" pintado y la ingeniera; cartel LA PRIMERA QUE ABSORBÍA EL CHOQUE       [E] anclaje
// 52,13 el jefe levanta la cinta con dos dedos, boca abierta; 53,2 vuelve el plano del cuadro 0 (loop)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, hills } from '/lib/decor.js';
import { gradientTex } from '/lib/kit.js';

const k = await setup('guardarrail');
let NOW = 0;
const { scene, c, at, END, sfx, tag } = k;
const OX = 700, WX = 1400, DX = 2100;   // lejos entre sí: más allá del plano lejano de la cámara (600 m)
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), c: v3(), hd: v3(), hj: v3(), hi: v3(), hk: v3() };

// ---------- tiempos ----------
const chocaT = at('choca'), puntaT = at('punta'), aceroT = at('acero'), enrollaT = at('enrolla'), cintaT = at('cinta');
const salvaT = at('salva', c[1]), manejaT = at('maneja', c[1]);
const romasT = at('romas', c[2]), choqueT = at('choque', c[2]), metianT = at('metian', c[2]), lanzasT = at('lanzas', c[2]);
const jefeT = at('jefe', c[3]), hombrosT = at('hombros', c[3]), esT = at('es', c[3] + 1.5), barandaT = at('baranda', c[3]);
const doblanT = at('doblan', c[4]), abajoT = at('abajo', c[4]), entierranT = at('entierran', c[4]), pisoT = at('piso', c[4]), yaT = at('ya', c[4]);
const rampaT = at('rampa', c[5]);
const subeT = at('sube', c[6]), volandoT = at('volando', c[6]), vueltasT = at('vueltas', c[6]), aireT = at('aire', c[6]);
const ablandanT = at('ablandan', c[7]), vuelcanT = at('vuelcan', c[7]), pero7T = at('pero', c[7]), chicosT = at('chicos', c[7]), peligroT = at('peligro', c[7]);
const inventanT = at('inventan', c[8]), cabezaT = at('cabeza', c[8]), punta8T = at('punta', c[8]);
const golpeaT = at('golpea', c[9]), empujaT = at('empuja', c[9]), baranda9T = at('baranda', c[9]);
const aplastaT = at('aplasta', c[10]), chapaT = at('chapa', c[10]), escupeT = at('escupe', c[10]), costadoT = at('costado', c[10]), lejosT = at('lejos', c[10]);
const sacaT = at('sacapuntas', c[11]), lapizT = at('lapiz', c[11]), entraT = at('entra', c[11]), virutaT = at('viruta', c[11]), costado11T = at('costado', c[11]);
const metroT = at('metro', c[12]), velocT = at('velocidad', c[12]), frenaT = at('frena', c[12]), pocoT = at('poco', c[12]), golpeT = at('golpe', c[12]);
const llamoT = at('llamo', c[13]), primeraT = at('primera', c[13]), absorbiaT = at('absorbia', c[13]);
const lanza14T = at('lanza', c[14]), cinta14T = at('cinta', c[14]);

const IN_A = t => t < c[2] || (t >= c[8] + 3.4 && t < c[11]) || t >= c[12];   // c[9] = 32.51 aprox.
const A_ON = t => t < c[2] || (t >= c[9] - 0.02 && t < c[11]) || t >= c[12] - 0.02;
const B_ON = t => t >= c[2] - 0.02 && t < c[8] + 0.02;
const W_ON = t => t >= c[8] - 0.02 && t < c[9] + 0.02;
const D_ON = t => t >= c[11] - 0.02 && t < c[12] + 0.02;

// =====================================================================================
// piezas reutilizables
// =====================================================================================
/** Perfil W de guardarraíl (dos crestas), extruido a lo largo de x en [-L, 0]; alto H desde y = 0. */
function wbeamGeo(L, H = 0.31, A = 0.035, Th = 0.014, from0 = false) {
  const n = 24, pts = [];
  for (let i = 0; i <= n; i++) { const y = i / n * H; pts.push(new THREE.Vector2(A * Math.cos(2 * PI * y / (H / 2)), y)); }
  for (let i = n; i >= 0; i--) { const y = i / n * H; pts.push(new THREE.Vector2(A * Math.cos(2 * PI * y / (H / 2)) - Th, y)); }
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: L, bevelEnabled: false, steps: 1 });
  geo.rotateY(PI / 2); if (!from0) geo.translate(-L, 0, 0);
  return geo;
}
/** Riel W con bordes de tinta. */
function makeRail(parent, L, color, { H = 0.31, A = 0.035, from0 = false } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const m = new THREE.Mesh(wbeamGeo(L, H, A, 0.014, from0), flat(color)); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const x0 = from0 ? L / 2 : -L / 2;
  for (const y of [0.004, H - 0.004]) { const e = new THREE.Mesh(new THREE.BoxGeometry(L, 0.014, A * 2 + 0.03), INK); e.position.set(x0, y, -0.007); g.add(e); }
  return g;
}
/** Cinta de chapa enrollada: sale en +z desde el origen y se enrosca hacia -x. set(f) muestra la fracción f (0..1). */
function makeCoil(parent, { color = 0xc9d0d8, h = 0.28, L = 3.2, n = 64, k0 = 1.6, k1 = 8, straight = 0.4, edge = 0x8f96a3 } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const ds = L / n, segs = [];
  let x = 0, z = 0, th = 0;
  const mat = flat(color, { side: THREE.DoubleSide }), em = basic(edge);
  for (let i = 0; i < n; i++) {
    const s = i * ds, kap = s < straight ? 0 : k0 + (k1 - k0) * (s - straight) / (L - straight);
    const thm = th - kap * ds / 2;
    const mx = x + Math.sin(thm) * ds / 2, mz = z + Math.cos(thm) * ds / 2;
    const seg = new THREE.Group(); seg.position.set(mx, h / 2, mz); seg.rotation.y = thm - PI / 2; g.add(seg);
    const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(ds * 1.08, h, 0.016), mat), 0.008); seg.add(m);
    const l = new THREE.Mesh(new THREE.BoxGeometry(ds * 1.08, h * 0.06, 0.02), em); l.position.y = h * 0.18; seg.add(l);
    segs.push(seg);
    x += Math.sin(thm) * ds; z += Math.cos(thm) * ds; th -= kap * ds;
  }
  const tip = new THREE.Vector3();
  return { g, segs, tip,
    set(f, t = 0) { const nn = clamp01(f) * n; segs.forEach((s, i) => { s.visible = i < nn; s.scale.x = i < Math.floor(nn) ? 1 : Math.max(nn - i, 0.001); });
      const last = segs[Math.max(0, Math.min(n - 1, Math.floor(nn) - 1))]; tip.copy(last.position); last.parent.localToWorld(tip); } };
}
/** Cabeza de acero amarilla (impacto en +x, el riel entra por -x, la cinta sale por +z). */
const YEL = 0xf2c230;
function makeHead(parent, { label = false } = {}) {
  const g = new THREE.Group(); parent.add(g);
  block(g, YEL, -0.3, 0.3, 0.4, 0.45, 0.28, -0.28, 0.014);                                    // piso
  block(g, YEL, -0.3, 0.3, 0.45, 1.0, -0.24, -0.28, 0.014);                                   // pared de atrás
  const fadeMat = flat(YEL, { transparent: true });
  const front = block(g, fadeMat, -0.3, 0.3, 0.45, 1.0, 0.28, 0.24, 0.014);                   // pared de adelante (se vuelve transparente)
  const lid = block(g, fadeMat, -0.3, 0.3, 1.0, 1.05, 0.28, -0.28, 0.014);
  const plate = block(g, 0x2b2f3a, 0.3, 0.38, 0.36, 1.08, 0.33, -0.33, 0.014);                // placa de impacto
  const chev = picture(g, 0.6, 0.66, 0.385, 0.72, 0, (q, W, H) => { q.fillStyle = '#ffd23a'; q.fillRect(0, 0, W, H); q.fillStyle = '#1e1428';
    for (let i = -6; i < 10; i++) { q.beginPath(); q.moveTo(i * 44, H); q.lineTo(i * 44 + 22, H); q.lineTo(i * 44 + 22 + H * 0.6, 0); q.lineTo(i * 44 + H * 0.6, 0); q.fill(); }
    q.strokeStyle = '#1e1428'; q.lineWidth = 14; q.strokeRect(7, 7, W - 14, H - 14); }, 256);
  chev.rotation.y = PI / 2;
  // franja de rayas en la pared de adelante (se ve desde el costado)
  const stripe = picture(g, 0.6, 0.12, 0, 0.52, 0.283, (q, W, H) => { q.fillStyle = '#ffd23a'; q.fillRect(0, 0, W, H); q.fillStyle = '#1e1428';
    for (let i = -2; i < 12; i++) { q.beginPath(); q.moveTo(i * 28, H); q.lineTo(i * 28 + 14, H); q.lineTo(i * 28 + 14 + H, 0); q.lineTo(i * 28 + H, 0); q.fill(); } }, 256);
  const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.32), basic(0x1e1428)); slot.position.set(0.17, 0.72, 0.284); g.add(slot);
  let etLabel = null;
  if (label) { etLabel = picture(g, 0.36, 0.13, -0.11, 0.9, 0.285, (q, W, H) => { q.fillStyle = '#1e1428'; q.font = '800 92px Montserrat'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('ET-2000', W / 2, H / 2 + 4); }, 512); etLabel.visible = false; }
  for (const x of [-0.22, 0.22]) for (const y of [0.53, 0.93]) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.018, 10), INK); b.position.set(x, y, 0.285); g.add(b); }
  // adentro: chapa ondulada que entra, rodillos, chapa plana que sale de costado
  const inner = new THREE.Group(); g.add(inner);
  const wIn = makeRail(inner, 0.46, 0xc9d0d8); wIn.position.set(0.12, 0.555, 0);
  const rollers = [-1, 1].map(s => { const r = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.42, 16), flat(0xd6402e)), 0.012); r.position.set(0.1, 0.72, s * 0.115); inner.add(r);
    const mk = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.42, 0.02), basic(0xffd23a)); mk.position.x = 0.05; r.add(mk); return r; });
  const flatOut = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.28, 0.34), flat(0xc9d0d8)), 0.008); flatOut.position.set(0.17, 0.7, 0.13); inner.add(flatOut);
  const defl = block(inner, 0x8f96a3, 0.2, 0.28, 0.5, 0.92, 0.0, -0.06, 0.01); defl.rotation.y = -0.6;
  const dotsIn = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), INK); inner.add(m); return m; });
  const dotsOut = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), INK); inner.add(m); return m; });
  const coil = makeCoil(g); coil.g.position.set(0.17, 0.56, 0.29);
  return { g, front, lid, coil, etLabel, inner, rollers, dotsIn, dotsOut,
    /** f = cuánto salió de cinta (0..1); flow = avance acumulado (para mover las marcas); xray = 0..1 transparencia */
    set(t, { f = 0, flow = 0, xray = 0 } = {}) {
      coil.set(f, t);
      const op = 1 - 0.88 * xray; fadeMat.opacity = op; fadeMat.depthWrite = op > 0.95;
      [front, lid].forEach(m => { m.children[0].visible = op > 0.95; }); stripe.material.opacity = op; slot.material.transparent = true; slot.material.opacity = op;
      if (etLabel) etLabel.material.opacity = op;
      inner.visible = xray > 0.02;
      rollers.forEach((r, i) => { r.rotation.y = (i ? -1 : 1) * flow * 9; });
      dotsIn.forEach((m, i) => { const u = ((flow * 2.2 + i / 4) % 1 + 1) % 1; m.position.set(-0.3 + 0.42 * u, 0.72, 0.045); m.visible = u < 0.95; });
      dotsOut.forEach((m, i) => { const u = ((flow * 2.2 + i / 3) % 1 + 1) % 1; m.position.set(0.185, 0.72, 0.0 + 0.3 * u); });
    } };
}
/** Auto de caricatura que mira hacia -x. outer = centro (y ~0.8 en el piso); inner = carrocería. */
function makeCar({ color = 0xd6402e, old = false, glass = true, roofC = null } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const inner = new THREE.Group(); inner.position.y = -0.8; g.add(inner);
  const dark = 0x2b2f3a;
  if (old) {
    block(inner, color, -1.55, 1.5, 0.35, 0.84, 0.7, -0.7, 0.02);
    for (const x of [-1.0, 0.95]) { const f = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.52, 22, 1, false, -PI / 2, PI), flat(color)), 0.02); f.rotation.x = -PI / 2; f.position.set(x, 0.55, 0); inner.add(f); }
    block(inner, 0xe6e1d3, -1.62, -1.55, 0.36, 0.52, 0.66, -0.66, 0.012); block(inner, 0xe6e1d3, 1.5, 1.57, 0.36, 0.52, 0.66, -0.66, 0.012);
    const grill = block(inner, 0xb9bec8, -1.6, -1.55, 0.55, 0.8, 0.3, -0.3, 0.01);
  } else {
    block(inner, color, -1.5, 1.5, 0.3, 0.88, 0.75, -0.75, 0.02);
    block(inner, dark, -1.58, -1.5, 0.3, 0.52, 0.73, -0.73, 0.012); block(inner, dark, 1.5, 1.58, 0.3, 0.52, 0.73, -0.73, 0.012);
  }
  const roofCol = roofC ?? color;
  // cabina: parantes y techo (sin vidrios laterales: se ve adentro)
  for (const x of old ? [-0.45, 0.8] : [-0.5, 0.85]) for (const z of [0.68, -0.68]) block(inner, roofCol, x - 0.05, x + 0.05, 0.86, 1.58, z + 0.05, z - 0.05, 0.012);
  block(inner, roofCol, old ? -0.5 : -0.55, old ? 0.85 : 0.9, 1.56, 1.68, 0.74, -0.74, 0.016);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.68), new THREE.MeshBasicMaterial({ color: 0xbfe6f7, transparent: true, opacity: glass ? 0.45 : 0, side: THREE.DoubleSide, depthWrite: false }));
  ws.rotation.y = PI / 2; ws.position.set(old ? -0.47 : -0.52, 1.22, 0); inner.add(ws);
  // asiento
  block(inner, old ? 0x8a5a33 : 0x3a3f4a, 0.55, 0.68, 0.6, 1.3, 0.45, -0.45, 0.012);
  // luces, manija, raya de puerta
  for (const z of [0.5, -0.5]) { const hl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), basic(0xfff3c4)), 0.012); hl.position.set(old ? -1.58 : -1.52, 0.72, z); inner.add(hl);
    const tl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), basic(0xd6302a)), 0.01); tl.position.set(1.52, 0.72, z); inner.add(tl); }
  for (const z of [0.753, -0.753]) { const dl = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.48), INK); dl.position.set(0.25, 0.6, z); if (z < 0) dl.rotation.y = PI; inner.add(dl);
    const h = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.04), INK); h.position.set(0.05, 0.76, z * 1.001); if (z < 0) h.rotation.y = PI; inner.add(h); }
  const wheels = [];
  for (const x of [-1.0, 0.95]) for (const z of [0.76, -0.76]) {
    const w = new THREE.Group(); w.position.set(x, 0.3, z); inner.add(w);
    const tire = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 22), flat(0x23262d)), 0.014); tire.rotation.x = PI / 2; w.add(tire);
    const hub = new THREE.Mesh(new THREE.CircleGeometry(old ? 0.19 : 0.15, 18), basic(old ? 0xf4f1e8 : 0xb9bec8)); hub.position.z = Math.sign(z) * 0.112; if (z < 0) hub.rotation.y = PI; w.add(hub);
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.26), INK); sp.position.z = Math.sign(z) * 0.115; if (z < 0) sp.rotation.y = PI; w.add(sp);
    wheels.push(w);
  }
  return { g, inner, wheels, ws, spin(a) { wheels.forEach(w => { w.rotation.z = a; }); } };
}
/** Casco de obra. */
function hardHat(toon, color) {
  const h = new THREE.Group(); h.position.y = 0.1; toon.head.add(h);
  const d = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.29, 24, 12, 0, PI * 2, 0, PI / 2), flat(color)), 0.018); d.position.y = 0.04; h.add(d);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 26), flat(color)), 0.014); b.position.set(0, 0.04, 0.03); h.add(b);
  const r = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.5), flat(color)), 0.008); r.position.y = 0.3; h.add(r);
  return h;
}
/** Humo / vapor que sube. */
function makeSmoke(n, color, r, opacity = 0.75) {
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  return {
    hide() { list.forEach(m => { m.visible = false; }); },
    run(t, t0, t1, origin, { life = 1.6, rise = 1.2, grow = 2.2, spread = 0.25 } = {}) {
      list.forEach((m, i) => {
        const u = (((t - t0) / life + i / n) % 1 + 1) % 1, tb = t - u * life;
        if (tb < t0 || tb > t1 || t < t0) { m.visible = false; return; }
        m.visible = true; origin(tb, T.c); const s = Math.sin(i * 12.9898) * 0.5;
        m.position.set(T.c.x + s * spread * u, T.c.y + rise * u, T.c.z + 0.05 * (i % 3));
        m.scale.setScalar(0.5 + grow * u); m.material.opacity = opacity * Math.sin(PI * Math.min(u * 1.3, 1));
      });
    },
  };
}
/** Esquirlas (vidrio, chispas): salen de un punto en t0. */
function makeBits(n, color, size, geo = 'tri') {
  return Array.from({ length: n }, (_, i) => {
    const m = geo === 'tri' ? new THREE.Mesh(new THREE.CircleGeometry(size, 3), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })) : new THREE.Mesh(new THREE.SphereGeometry(size, 6, 4), basic(color));
    m.visible = false; m.userData = { a: i / n * PI * 2 + 0.4 * Math.sin(i * 7), sp: 0.9 + 0.6 * ((i * 37) % 7) / 7, up: 0.6 + 0.5 * ((i * 13) % 5) / 5 }; scene.add(m); return m;
  });
}
function bitsRun(bits, t, t0, x, y, z, { dur = 0.9, spread = 1, dir = 1 } = {}) {
  bits.forEach((m, i) => { const u = t - t0, d = m.userData; m.visible = u > 0 && u < dur; if (!m.visible) return;
    m.position.set(x + dir * Math.abs(Math.cos(d.a)) * d.sp * u * spread, y + d.up * u * 1.6 - 2.4 * u * u, z + Math.sin(d.a) * d.sp * u * spread); m.rotation.set(u * 9 + i, u * 7, u * 5); });
}

/** Lomas y nubes giradas hacia las cámaras de frente (que miran a +x): de canto se veían como astillas. */
function hillsR(x0, list) { for (const [dx, z, r, color] of list) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 40), basic(color)); h.scale.y = 0.5; h.position.set(x0 + dx, 0, z); h.rotation.y = -0.95; scene.add(h); } }
const cloudR = (x, y, z, s) => { const g = k.cloud(x, y, z, s); g.rotation.y = -0.95; return g; };

// =====================================================================================
// RUTA (x = 0): guardarraíl moderno
// =====================================================================================
surface(scene, tex.grass({}, 70, 10), 240, 30, 50, 0.001, 8, true);
surface(scene, tex.tiles({ base: '#c9c3b5', line: '#b3ad9e', n: 6, seed: 4 }, 100, 1), 240, 1.4, 50, 0.003, 0.05, true);   // banquina
k.plane(scene, 0x50555f, 240, 4.4, 50, 0.004, -2.9, true);
for (let i = 0; i < 70; i++) k.plane(scene, 0xffffff, 1.4, 0.1, -50 + i * 3.4, 0.006, -2.95, true);
k.plane(scene, 0xffd23a, 240, 0.08, 50, 0.006, -0.82, true); k.plane(scene, 0xf4f1e8, 240, 0.08, 50, 0.006, -5.0, true);
surface(scene, tex.grass({ base: '#76b84a', seed: 4 }, 50, 4), 240, 30, 50, 0.002, -20.2, true);
hillsR(0, [[6, -16, 7, 0xa9d3a2], [16, -20, 8, 0x97c88f], [26, -14, 7, 0xa9d3a2], [38, -24, 9, 0x97c88f], [-6, -18, 7, 0xa9d3a2], [50, -12, 8, 0x97c88f]]);
for (const [x, y, s] of [[4, 7, 1.1], [12, 8.4, 0.9], [20, 7.2, 1], [28, 8.6, 1.2], [38, 7.4, 1], [-4, 7.8, 1]]) cloudR(x, y, -12, s);
for (let i = 0; i < 14; i++) k.tree(-14 + i * 3.6, -7.2 - (i % 3) * 0.9, { h: 2.1 + (i % 2) * 0.6, leaf: i % 2 ? 0x5fae4d : 0x4f9a45 });
for (let i = 0; i < 5; i++) k.tree(-14 + i * 4.7, 6.5 + (i % 2), { h: 2.4, leaf: 0x4f9a45 });
k.birds([[-4, 6.2, 0], [3, 7, 5], [-9, 6.6, 9]], -10);
// riel moderno (se corre con la cabeza) y postes que se caen
const railA = makeRail(scene, 40, 0xc5ccd4); railA.position.set(-0.3, 0.555, 0);
const postsA = Array.from({ length: 16 }, (_, i) => { const px = -0.9 - i * 1.9, p = new THREE.Group(); p.position.set(px, 0, -0.14); scene.add(p);
  block(p, 0x5d6470, -0.06, 0.06, 0, 0.86, 0.06, -0.06, 0.01); block(p, 0x3a3f4a, -0.05, 0.05, 0.6, 0.8, 0.12, 0.06, 0.008); p.userData.x = px; return p; });
const headA = makeHead(scene, { label: true });
// cartel de velocidad (radar) al costado
const RS = V(-2.0, 0, -1.5), RSN = V(Math.sin(-0.75), 0, Math.cos(-0.75));
const rsG = new THREE.Group(); rsG.position.copy(RS); rsG.rotation.y = -0.75; scene.add(rsG);
block(rsG, 0x8f96a3, -0.05, 0.05, 0, 1.75, 0.05, -0.05, 0.01);
block(rsG, 0x23262d, -0.5, 0.5, 1.7, 2.5, 0.08, -0.02, 0.016);
const speedPics = Array.from({ length: 9 }, (_, i) => { const v = i * 10; const p = picture(rsG, 0.9, 0.7, 0, 2.1, 0.09, (q, W, H) => {
  q.fillStyle = '#15171c'; q.fillRect(0, 0, W, H); q.fillStyle = v > 40 ? '#ff6a3a' : v > 0 ? '#ffd23a' : '#59c36a'; q.textAlign = 'center'; q.textBaseline = 'middle';
  q.font = '800 230px Montserrat'; q.fillText(String(v), W / 2, H * 0.44); q.font = '800 64px Montserrat'; q.fillStyle = '#e6e1d3'; q.fillText('km/h', W / 2, H * 0.86); }, 512); p.visible = false; return p; });
// tránsito de fondo
const traffic = [makeCar({ color: 0x3a7fd0 }), makeCar({ color: 0xf0f0f0, roofC: 0x2f6fb8 }), makeCar({ color: 0x59a35a })];
traffic.forEach(cr => cr.g.scale.setScalar(0.9));
// el auto rojo y el muñeco de prueba
const car = makeCar({ color: 0xd6402e });
const dummy = makeToon({ shirt: 0xf2c53d, skin: 0xf2c53d, hair: null, detail: ['buttons'], trim: 0x1e1428 });
car.inner.add(dummy.root);
for (const s of [-1, 1]) { const d = picture(dummy.head, 0.16, 0.16, s * 0.29, 0.06, 0, (q, W, H) => { q.fillStyle = '#ffd23a'; q.beginPath(); q.arc(W / 2, H / 2, W / 2 - 4, 0, 7); q.fill();
  q.fillStyle = '#1e1428'; q.beginPath(); q.moveTo(W / 2, H / 2); q.arc(W / 2, H / 2, W / 2 - 4, 0, PI / 2); q.fill(); q.beginPath(); q.moveTo(W / 2, H / 2); q.arc(W / 2, H / 2, W / 2 - 4, PI, PI * 1.5); q.fill();
  q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.beginPath(); q.arc(W / 2, H / 2, W / 2 - 4, 0, 7); q.stroke(); }, 128); d.rotation.y = s * PI / 2; }
const belt = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.62), basic(0x2b2f3a)); dummy.root.children[0].add(belt);
const puffHit = k.puffs(6), puffHit2 = k.puffs(6), puffPost = k.puffs(5);
const sparksA = makeBits(10, 0xffd84a, 0.035, 'ball');
const speedLines = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// RUTA VIEJA (x = 60), en sepia
// =====================================================================================
surface(scene, tex.grass({ base: '#b8b070', blade: '#9a9050', light: '#cfc488', seed: 7 }, 70, 10), 240, 30, OX + 50, 0.001, 8, true);
surface(scene, tex.cobble({ base: '#b59a72', line: '#9a7f58', seed: 5 }, 100, 2), 240, 4.0, OX + 50, 0.004, -2.7, true);
surface(scene, tex.grass({ base: '#a9a060', seed: 9 }, 50, 4), 240, 30, OX + 50, 0.002, -19.6, true);
hillsR(OX, [[6, -16, 7, 0xb9b58a], [16, -20, 8, 0xa8a478], [26, -14, 7, 0xb9b58a], [38, -24, 9, 0xa8a478], [-6, -18, 7, 0xb9b58a], [50, -12, 8, 0xa8a478]]);
for (const [x, y, s] of [[4, 7, 1.1], [12, 8.4, 0.9], [20, 7.2, 1], [28, 8.6, 1.2], [-4, 7.8, 1]]) cloudR(OX + x, y, -12, s);
for (let i = 0; i < 14; i++) k.tree(OX - 14 + i * 3.6, -6.8 - (i % 3) * 0.9, { h: 2.2 + (i % 2) * 0.5, leaf: i % 2 ? 0x7a9a4d : 0x6a8a45 });
for (let i = 0; i < 6; i++) { const x = OX - 20 + i * 6; block(scene, 0x6b4a2a, x - 0.06, x + 0.06, 0, 4.2, -5.4, -5.52, 0.012); block(scene, 0x6b4a2a, x - 0.5, x + 0.5, 3.9, 4.0, -5.4, -5.52, 0.01); }
k.stroke(scene, [[OX - 26, 3.95], [OX + 16, 3.95]], 0.015, false, -5.45);
k.birds([[OX - 3, 6.2, 2], [OX + 4, 7, 7]], -10);
const railB = makeRail(scene, 36, 0x9aa0a6); railB.position.set(OX - 4.2, 0.85, 0);
for (let i = 0; i < 12; i++) { const px = OX - 4.6 - i * 2.0; block(scene, 0x7a4b2a, px - 0.08, px + 0.08, 0, 1.18, -0.06, -0.24, 0.012); }
const endSeg = new THREE.Group(); endSeg.position.set(OX - 4.2, 0.85, 0); scene.add(endSeg);
const endRail = makeRail(endSeg, 4.2, 0x9aa0a6, { from0: true });
block(endSeg, 0x6c7480, 4.18, 4.24, -0.01, 0.32, 0.05, -0.05, 0.01);                                // punta roma
const notches = [1.3, 2.1, 2.9].map(x => { const m = block(endSeg, 0x3a2a1a, x - 0.04, x + 0.04, 0.12, 0.33, 0.05, -0.05, 0.006); m.visible = false; return m; });
const mound = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 10, 0, PI * 2, 0, PI / 2), flat(0x8a6a44)), 0.02); mound.scale.set(1, 0.45, 0.9); mound.position.set(OX + 0.05, 0, 0); scene.add(mound);
const oldSign = new THREE.Group(); oldSign.position.set(OX + 0.9, 0, 1.35); oldSign.rotation.y = -1.06; scene.add(oldSign);
{ for (const x of [-0.45, 0.45]) block(oldSign, 0x6b4a2a, x - 0.05, x + 0.05, 0, 1.3, 0.05, -0.05, 0.01);
  const s = picture(oldSign, 1.1, 0.31, 0, 1.35, 0.06, (q, W, H) => { q.fillStyle = '#d9b57a'; q.fillRect(0, 0, W, H); q.fillStyle = '#b8925a'; for (let i = 0; i < 4; i++) q.fillRect(0, i * H / 4 + H / 8, W, 3);
    q.strokeStyle = '#1e1428'; q.lineWidth = 12; q.strokeRect(6, 6, W - 12, H - 12); q.fillStyle = '#1e1428'; q.font = '800 62px Montserrat'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('ANTES DE 1950', W / 2, H / 2 + 3); }, 512); }
// prensa para bajar la punta
const press = new THREE.Group(); press.position.set(OX - 0.55, 0, 0); scene.add(press);
for (const z of [0.42, -0.42]) block(press, 0x3a3f4a, -0.07, 0.07, 0, 1.95, z + 0.05, z - 0.05, 0.012);
block(press, 0x3a3f4a, -0.12, 0.12, 1.85, 2.0, 0.5, -0.5, 0.012);
const piston = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 14), flat(0xc8443a)), 0.01); press.add(piston);
const lever = new THREE.Group(); lever.position.set(0, 1.55, -0.5); press.add(lever);
{ const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), flat(0x23262d)), 0.008); l.rotation.x = PI / 2; l.position.z = -0.35; lever.add(l); }
const lightCone = new THREE.Mesh(new THREE.ConeGeometry(0.8, 4, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
lightCone.position.set(OX - 2.1, 2.0, 0); scene.add(lightCone);
// autos de la ruta vieja
const oldCar = makeCar({ color: 0x4f7a5a, old: true });
const flyCar = makeCar({ color: 0x3fa7b8, glass: false, roofC: 0x2f8fa0 }); flyCar.ws.material.opacity = 0.85; flyCar.ws.material.color.set(0x2b4a5a);
const van = makeCar({ color: 0x3a5fb0, glass: false }); van.g.scale.setScalar(1.12); van.ws.material.opacity = 0.85; van.ws.material.color.set(0x2b3a5a);
const mini = makeCar({ color: 0xf0c040, glass: false }); mini.g.scale.setScalar(0.72); mini.ws.material.opacity = 0.85; mini.ws.material.color.set(0x4a4030);
const glass = makeBits(12, 0xd8f0fb, 0.06);
const puffOld = k.puffs(6), puffBury = k.puffs(6), puffBury2 = k.puffs(5), puffLand = k.puffs(6), puffSaw = k.puffs(5), puffMini = k.puffs(5);
const saw = new THREE.Group(); scene.add(saw);
{ const bl = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.01), flat(0xd9dde3)), 0.008); bl.position.x = -0.27; saw.add(bl);
  for (let i = 0; i < 9; i++) { const tth = new THREE.Mesh(new THREE.CircleGeometry(0.02, 3), INK); tth.position.set(-0.52 + i * 0.06, -0.055, 0.006); tth.rotation.z = -PI / 2; saw.add(tth); }
  block(saw, 0x8a5a33, 0, 0.14, -0.06, 0.08, 0.025, -0.025, 0.008); }
const cup = new THREE.Group(); scene.add(cup);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.13, 14), flat(0xf4f1e8)), 0.01); cup.add(b);
  const cf = new THREE.Mesh(new THREE.CircleGeometry(0.052, 14), basic(0x6b4226)); cf.rotation.x = -PI / 2; cf.position.y = 0.062; cup.add(cf); }
const steam = makeSmoke(6, 0xffffff, 0.03, 0.7);

// =====================================================================================
// TALLER (x = 120)
// =====================================================================================
surface(scene, tex.bricks({ base: '#c98f6a', mortar: '#a8735a', seed: 4 }, 4, 2), 9, 4.5, WX, 2.25, -1.6);
surface(scene, tex.tiles({ base: '#9aa0a8', line: '#7d848f', n: 4, seed: 3 }, 8, 4), 9, 5, WX, 0.001, 0.8, true);
windowPic(scene, 1.2, 0.9, WX - 2.4, 2.1, -1.58);
const blue = picture(scene, 1.3, 0.9, WX + 1.6, 2.05, -1.58, (q, W, H) => { q.fillStyle = '#2f5f9a'; q.fillRect(0, 0, W, H); q.strokeStyle = '#d8ecff'; q.lineWidth = 4;
  q.strokeRect(10, 10, W - 20, H - 20); q.strokeRect(W * 0.5, H * 0.3, W * 0.2, H * 0.3); q.beginPath(); q.moveTo(20, H * 0.45); q.lineTo(W * 0.5, H * 0.45); q.stroke();
  q.beginPath(); for (let a = 0; a < 12; a += 0.1) { const r = 6 + a * 4; q.lineTo(W * 0.62 + Math.cos(a) * r, H * 0.75 + Math.sin(a) * r * 0.5); } q.stroke(); }, 256);
{ const pb = picture(scene, 1.4, 0.8, WX - 0.6, 2.2, -1.58, (g, W, H) => { g.fillStyle = '#c89a5a'; g.fillRect(0, 0, W, H); g.fillStyle = '#a87a3a'; for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) { g.beginPath(); g.arc(14 + i * 21, 12 + j * 21, 3, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); g.fillStyle = '#5d6772'; g.lineWidth = 4;
  for (const [x, l] of [[40, 70], [80, 90], [120, 60], [170, 80], [210, 70]]) { g.fillRect(x - 4, 30, 8, l); g.beginPath(); g.arc(x, 30, 12, 0, 7); g.fill(); g.strokeRect(x - 4, 30, 8, l); } }, 256); }
block(scene, 0x9a6638, WX - 1.0, WX + 1.3, 0.86, 0.94, 0.3, -0.5, 0.014);
for (const x of [-0.92, 1.22]) block(scene, 0x7a4b2a, WX + x - 0.05, WX + x + 0.05, 0, 0.86, 0.25, -0.45, 0.01);
const benchRail = makeRail(scene, 1.25, 0xc5ccd4); benchRail.position.set(WX + 0.35, 0.94, -0.1);
const headW = makeHead(scene); headW.g.position.set(WX + 0.65, 0.94 - 0.555, -0.1);
const lampW = new THREE.Group(); lampW.position.set(WX + 0.3, 4.2, -0.3); scene.add(lampW);
{ k.stroke(lampW, [[0, 0], [0, -1.6]], 0.02, false, 0); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.25, 16, 1, true), flat(0x2f6b4f, { side: THREE.DoubleSide })), 0.014); sh.position.y = -1.7; lampW.add(sh);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.16, 14), basic(0xfff3c4)); gl.rotation.x = -PI / 2; gl.position.y = -1.82; lampW.add(gl); }
const torch = new THREE.Group(); scene.add(torch);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.3, 10), flat(0x3a3f4a)), 0.008); b.rotation.z = PI / 2; torch.add(b);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 10), basic(0x8fd0ff)); fl.rotation.z = PI / 2; fl.position.x = -0.2; torch.add(fl); torch.userData.fl = fl; }
const sparksW = Array.from({ length: 8 }, () => k.glyph('✦', '#fff1a8', 0.12));

// =====================================================================================
// ESCRITORIO (x = 200)
// =====================================================================================
surface(scene, tex.stripes({ a: '#cfe3c8', b: '#bfd6b6', dot: '#a9c79e', n: 8 }, 3, 1), 7, 4, DX, 2, -1.3);
surface(scene, tex.planks({ base: '#c08a52', seed: 3 }, 4, 3), 7, 5, DX, 0.001, 0.8, true);
windowPic(scene, 1.1, 0.95, DX - 1.0, 1.75, -1.28);
picture(scene, 0.6, 0.45, DX + 1.2, 1.7, -1.28, (q, W, H) => { q.fillStyle = '#fffdf5'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.strokeRect(4, 4, W - 8, H - 8);
  q.fillStyle = '#e0302a'; q.beginPath(); q.arc(W * 0.35, H * 0.55, 34, 0, 7); q.fill(); q.fillStyle = '#2f6fb8'; q.fillRect(W * 0.55, H * 0.3, 70, 70); }, 256);
block(scene, 0xd9a066, DX - 0.75, DX + 1.05, 0.56, 0.62, 0.4, -0.2, 0.014);
for (const x of [-0.7, 1.0]) block(scene, 0xb07a40, DX + x - 0.04, DX + x + 0.04, 0, 0.56, 0.35, -0.15, 0.01);
// lámpara, libros y lápices de decoración
{ const lb = new THREE.Group(); lb.position.set(DX - 0.5, 0.62, -0.05); scene.add(lb); block(lb, 0x2f6b4f, -0.08, 0.08, 0, 0.03, 0.08, -0.08, 0.008);
  k.stroke(lb, [[0, 0], [0.05, 0.4], [0.2, 0.5]], 0.025, false, 0); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.14, 14, 1, true), flat(0x2f6b4f, { side: THREE.DoubleSide })), 0.01); sh.position.set(0.22, 0.46, 0); sh.rotation.z = 0.5; lb.add(sh);
}
const SH = V(DX + 0.1, 0.62, 0.04);
block(scene, 0xd6402e, SH.x - 0.08, SH.x + 0.08, SH.y, SH.y + 0.12, SH.z + 0.06, SH.z - 0.06, 0.008);
{ const hole = new THREE.Mesh(new THREE.CircleGeometry(0.03, 14), INK); hole.rotation.y = PI / 2; hole.position.set(SH.x + 0.082, SH.y + 0.065, SH.z); scene.add(hole);
  const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.04), INK); slit.position.set(SH.x + 0.02, SH.y + 0.065, SH.z + 0.062); scene.add(slit); }
const pencil = new THREE.Group(); scene.add(pencil);
{ const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 6), flat(0xffc83a)), 0.006); body.rotation.z = PI / 2; body.position.x = 0.17; pencil.add(body);
  const tipC = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.06, 6), flat(0xe8c79a)), 0.005); tipC.rotation.z = PI / 2; tipC.position.x = -0.03; pencil.add(tipC);
  const er = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 10), flat(0xf08aa0)), 0.005); er.rotation.z = PI / 2; er.position.x = 0.36; pencil.add(er);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.015, 10), basic(0xb9bec8)); band.rotation.z = PI / 2; band.position.x = 0.33; pencil.add(band); }
const shaving = makeCoil(scene, { color: 0xe0b07a, edge: 0xd6402e, h: 0.28, L: 3.2, n: 48 }); shaving.g.scale.setScalar(0.16); shaving.g.position.set(SH.x + 0.02, SH.y + 0.05, SH.z + 0.064);
// maqueta del guardarraíl sobre el escritorio
block(scene, 0xb07a40, DX + 0.85, DX + 1.75, 1.04, 1.1, -0.82, -1.28, 0.012);
for (const x of [0.95, 1.65]) block(scene, 0x8a5a33, DX + x - 0.03, DX + x + 0.03, 0.9, 1.04, -1.2, -1.28, 0.008);
const toy = new THREE.Group(); toy.position.set(DX + 1.45, 1.1, -1.0); toy.scale.setScalar(0.16); scene.add(toy);
const toyRail = makeRail(toy, 2.4, 0xc5ccd4); toyRail.position.set(-0.3, 0.555, 0);
for (let i = 0; i < 2; i++) block(toy, 0x5d6470, -1.0 - i * 1.0 - 0.06, -1.0 - i * 1.0 + 0.06, 0, 0.86, -0.08, -0.2, 0.01);
const toyHead = makeHead(toy);

const kidG = new THREE.Group(); kidG.position.set(DX + 0.05, 0, -0.42); kidG.scale.setScalar(0.72); scene.add(kidG);
const kid = makeToon({ shirt: 0x4fae5a, hair: 0x6b4a2a, detail: ['collar'], trim: 0xffffff }); kidG.add(kid.root);

// ---------- personajes ----------
const jefe = makeToon({ shirt: 0x7d848f, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xd9dde3 }); scene.add(jefe.root);
hardHat(jefe, 0xf4f1e8);
const ing = makeToon({ shirt: 0xf08a24, hair: 0x3a2418, detail: ['collar', 'belt'], trim: 0xffffff }); scene.add(ing.root);
{ const pt = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), flat(0x3a2418)), 0.014); pt.scale.set(0.8, 1.3, 0.8); pt.position.set(0, -0.05, -0.32); ing.head.add(pt);
  const bnd = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 14), basic(0xf08a24)); bnd.position.set(0, 0.07, -0.3); bnd.rotation.x = PI / 2; ing.head.add(bnd); }
const goggles = new THREE.Group(); ing.head.add(goggles); goggles.position.set(0, 0.2, 0.18); goggles.rotation.x = -0.6;
for (const s of [-1, 1]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 14), flat(0x2b4a5a)), 0.01); l.rotation.x = PI / 2; l.position.x = s * 0.09; goggles.add(l); }
const scene0 = new THREE.Group();
scene.updateMatrixWorld(true);

// ---------- signos ----------
const bangJ = k.glyph('!', '#ffd23a', 0.36), qJ = k.glyph('?', '#ffd23a', 0.36), okI = k.glyph('✓', '#59c36a', 0.4), okI2 = k.glyph('✓', '#59c36a', 0.4), bangI = k.glyph('!', '#ffd23a', 0.36);
const okD = k.glyph('✓', '#59c36a', 0.36), okV = k.glyph('✓', '#59c36a', 0.5), bangM = k.glyph('!', '#ffd23a', 0.5), bangF = k.glyph('!', '#ffd23a', 0.45), wowJ = k.glyph('!', '#ffd23a', 0.36);
const bangK = k.glyph('!', '#ffd23a', 0.22);

// =====================================================================================
// movimiento del choque moderno
// =====================================================================================
const TI1 = 0.36, TE1 = 4.9, D1 = 3.1, V0 = 8;
const TI2 = golpeaT - 0.05, D2 = 3.3;
// velocidad (km/h) de la segunda pasada: baja lento y después, de a poco, a cero
const KMH = t => t < TI2 ? 80 : t < c[11] ? lerp(80, 63, lin(t, TI2, c[11])) : t < metroT ? lerp(63, 58, lin(t, c[11], metroT)) : 58 * (1 - prog(t, metroT, golpeT));
const TAB = []; { let d = 0; for (let t = TI2; t <= END + 0.02; t += 0.01) { TAB.push(d); d += KMH(t) * 0.01; } const tot = TAB[TAB.length - 1]; for (let i = 0; i < TAB.length; i++) TAB[i] = TAB[i] / tot * D2; }
const d2 = t => t <= TI2 ? 0 : TAB[Math.min(TAB.length - 1, Math.floor((t - TI2) / 0.01))];
const PH1 = t => t < c[2];
function pushD(t) { if (PH1(t)) return t < TI1 ? 0 : D1 * (1 - (1 - lin(t, TI1, TE1)) ** 2); return d2(t); }
const HX = t => -pushD(t);
function carX(t) {
  if (PH1(t)) return HX(t) + 1.85 + (t < TI1 ? V0 * (TI1 - t) : 0);
  return HX(t) + 1.85 + (t < TI2 ? 5.5 * (TI2 - t) : 0);
}
function kmhNow(t) { if (PH1(t)) return t < TI1 ? 80 : 80 * (1 - lin(t, TI1, TE1)) ** 1.1; return KMH(t); }
const impactT = t => PH1(t) ? TI1 : TI2;

function poseA(t) {
  const on = A_ON(t);
  [railA, headA.g, car.g].concat(postsA).concat(traffic.map(x => x.g)).forEach(o => { o.visible = on; });
  speedPics.forEach(p => { p.visible = false; });
  if (!on) { sparksA.forEach(m => { m.visible = false; }); speedLines.forEach(m => { m.visible = false; }); return; }
  const hx = HX(t), d = pushD(t), ti = impactT(t);
  headA.g.position.set(hx, 0, 0);
  const shake = 0.012 * Math.sin(t * 47) * win(t, ti, ti + 0.6, 0.05);
  headA.g.position.y = shake;
  railA.position.x = hx - 0.3;
  const xr = t >= c[10] - 0.05 && t < c[11] ? win(t, c[10] + 0.05, c[11] - 0.1, 0.35) : 0;
  headA.set(t, { f: d / D2, flow: d, xray: xr });
  if (headA.etLabel) { const ls = popIn(t, llamoT - 0.2, END + 2); headA.etLabel.visible = t >= c[13] - 0.05 && ls > 0.01; headA.etLabel.scale.setScalar(Math.max(ls, 0.001)); }
  postsA.forEach(p => { const fall = prog(p.userData.x + 0.32 - hx, 0, 0.35); p.rotation.z = 1.35 * fall; });
  // auto
  const cx = carX(t);
  car.g.position.set(cx, 0.8 + (t > ti ? 0.03 * Math.abs(Math.sin((t - ti) * 18)) * Math.exp(-(t - ti) * 3) : 0), 0);
  car.inner.scale.x = t > ti ? settle(t, ti, 0.1) : 1;
  car.g.rotation.z = t > ti ? -0.04 * Math.exp(-(t - ti) * 4) * Math.sin((t - ti) * 14) : 0;
  car.spin(-cx / 0.3);
  // muñeco
  const sinceHit = t - ti, jolt = t > ti ? 0.35 * Math.exp(-sinceHit * 3) * Math.max(0, Math.sin(sinceHit * 9 + 0.3)) : 0;
  const gentle = PH1(t) ? 0 : 0.18 * win(t, frenaT - 0.3, END + 1, 0.8);
  car.g.updateMatrixWorld(true);
  const thumbs = PH1(t) ? win(t, salvaT - 0.15, c[2] + 1, 0.2) : win(t, golpeT - 0.35, c[13], 0.2);
  car.g.localToWorld(T.a.set(0.22, 0.62, 0.6));
  dummy.pose(alive({ x: 0.25, y: -0.12, z: 0, face: -PI / 2 + 0.75, crouch: 0.1, lean: jolt + gentle, squash: breathe(t),
    look: (PH1(t) && t > c[1] - 0.2) || (!PH1(t) && t > frenaT) ? V(cx - 4, 1.6, -0.5) : V(cx - 3, 1.2, 1.0),
    handR: thumbs > 0.02 ? car.g.localToWorld(T.b.set(0.05, 1.05 + 0.04 * Math.sin(t * 7), 0.55)).clone() : T.a.clone(), wR: 1,
    handL: car.g.localToWorld(T.c.set(-0.15, 0.62, 0.35)).clone(), wL: 1, blink: blinkAt(t, 0.5),
    ...(PH1(t) ? moodAt(t, [[0, 'surprised'], [salvaT - 0.2, 'happy']]) : moodAt(t, [[0, 'surprised'], [TI2 + 0.8, 'worried'], [frenaT, 'neutral'], [golpeT - 0.35, 'happy']])) }, t, 0.3));
  belt.position.set(0, 0.86, 0.2); belt.rotation.z = 0.6;
  dummy.head.getWorldPosition(T.hd);
  k.glyphAt(okD, T.hd, 0.42, 0.25, thumbs, 0.1 * Math.sin(t * 5));
  // golpe: polvo, chispas, líneas de velocidad
  puffHit(t, ti, hx + 0.4, 0.1, 1, 0.3); puffHit2(t, ti + 0.1, hx + 0.4, -0.3, 1, 0.5);
  bitsRun(sparksA, t, ti, hx + 0.38, 0.75, 0.2, { dur: 0.8, spread: 0.9 });
  const fast = t < ti ? 1 : 0;
  speedLines.forEach((m, i) => { m.visible = fast > 0 && t > ti - 1.2; if (!m.visible) return; const u = ((t * 2.5 + i * 0.21) % 1);
    m.position.set(cx + 1.2 + 1.2 * u, 0.5 + i * 0.25, i % 2 ? 0.95 : -0.95); m.material.opacity = 0.8 * Math.sin(PI * u); });
  // cartel de velocidad
  const kv = kmhNow(t), idx = Math.max(0, Math.min(8, Math.round(kv / 10)));
  speedPics[idx].visible = true;
  // tránsito
  traffic.forEach((tc, i) => { const span = 44, dir = i === 1 ? 1 : -1, u = ((t * 9 + i * 15) % span), x = dir < 0 ? 16 - u : -28 + u;
    tc.g.position.set(x, 0.72, i === 1 ? -4.2 : -3.3); tc.g.rotation.y = dir > 0 ? PI : 0; tc.spin(x / 0.3); });
}

// =====================================================================================
// ruta vieja
// =====================================================================================
const OLD_T0 = choqueT - 0.12;
const oldX = t => t < OLD_T0 ? OX + 1.6 + 4.2 * (OLD_T0 - t) : OX + 1.6 - 1.65 * (1 - (1 - lin(t, OLD_T0, OLD_T0 + 0.45)) ** 2);
const bendA = t => {
  let a = 0.21 * prog(t, doblanT, abajoT + 0.45) + 0.04 * prog(t, entierranT, pisoT);
  if (t >= ablandanT) a *= 1 - 0.75 * vanOver(t);
  return a;
};
const VAN0 = vuelcanT - 0.35;
const vanX = t => OX + 3.5 - 6.2 * (t - VAN0);
function vanOver(t) { const x = vanX(t); return t < VAN0 || t > pero7T + 0.5 ? 0 : win(x, OX - 4.8, OX + 1.4, 0.8); }
const FLY_UP = subeT - 0.05, FLY_L = FLY_UP + 0.5, FLY_E = aireT + 0.3;
function flyState(t, o) {
  if (t < FLY_UP) { o.x = OX + 9 * (FLY_UP - t) + 0.2; o.y = 0.8; o.z = 0; o.rx = 0; o.rz = 0; return o; }
  if (t < FLY_L) { const u = lin(t, FLY_UP, FLY_L); o.x = OX + 0.2 - 4.4 * u; o.y = 0.8 + 1.1 * u; o.z = 0; o.rx = 0; o.rz = -0.24; return o; }
  const u = lin(t, FLY_L, FLY_E), e = prog(t, FLY_L, FLY_E);
  o.x = OX - 4.2 - 4.3 * u; o.y = lerp(1.9, 0.9, u) + 2.2 * 4 * u * (1 - u); o.z = -2.8 * e; o.rx = -3 * PI * e; o.rz = -0.24 * (1 - prog(t, FLY_L, FLY_L + 0.5));
  if (t > FLY_E) { o.y = 0.9 + 0.05 * Math.exp(-(t - FLY_E) * 6) * Math.abs(Math.sin((t - FLY_E) * 20)); }
  return o;
}
const FS = { x: 0, y: 0, z: 0, rx: 0, rz: 0 };
const MINI0 = pero7T + 0.1, MINI_UP = MINI0 + 0.7, MINI_L = MINI_UP + 0.42;
function miniState(t, o) {
  const sp = 6.2;
  if (t < MINI_UP) { o.x = OX + 0.2 + sp * (MINI_UP - t); o.y = 0.8 * 0.72; o.rx = 0; o.rz = 0; return o; }
  if (t < MINI_L) { const u = lin(t, MINI_UP, MINI_L); o.x = OX + 0.2 - 4.4 * u; o.y = 0.58 + 1.08 * u; o.rx = 0; o.rz = -0.23; return o; }
  const u = lin(t, MINI_L, MINI_L + 0.9);
  o.x = OX - 4.2 - 2.0 * u - 0.4 * lin(t, MINI_L + 0.9, MINI_L + 2.2); o.y = lerp(1.66, 0.58, u) + 0.9 * 4 * u * (1 - u);
  o.rx = 0.95 * Math.sin(PI * Math.min(u * 1.2, 1)) + (t > MINI_L + 0.9 ? 0.55 * Math.exp(-(t - MINI_L - 0.9) * 1.2) * Math.abs(Math.sin((t - MINI_L - 0.9) * 5)) : 0);
  o.rz = -0.23 * (1 - u); o.y += 0.25 * Math.sin(Math.abs(o.rx)) ; return o;
}
const MS = { x: 0, y: 0, rx: 0, rz: 0 };

function poseB(t) {
  const on = B_ON(t);
  oldSign.visible = on && t < c[3]; [railB, endSeg, press, oldCar.g, flyCar.g, van.g, mini.g, mound, lightCone, saw, cup].forEach(o => { o.visible = on; });
  if (!on) { glass.forEach(m => { m.visible = false; }); steam.hide(); return; }
  const a = bendA(t); endSeg.rotation.z = -a; endSeg.updateMatrixWorld(true);
  // auto viejo
  oldCar.g.visible = t < hombrosT + 0.2;
  const ox = oldX(t); oldCar.g.position.set(ox, 0.8 + (t > OLD_T0 ? 0.04 * Math.exp(-(t - OLD_T0) * 5) * Math.abs(Math.sin((t - OLD_T0) * 22)) : 0), 0);
  oldCar.g.rotation.z = t > OLD_T0 ? 0.05 * Math.exp(-(t - OLD_T0) * 4) * Math.sin((t - OLD_T0) * 16) : 0;
  oldCar.spin(-ox / 0.3); oldCar.ws.visible = t < OLD_T0 + 0.12;
  bitsRun(glass, t, OLD_T0 + 0.12, OX + 0.35, 1.15, 0.1, { dur: 1.0, spread: 1.0, dir: 1 });
  puffOld(t, OLD_T0, OX - 0.2, 0.2, 1, 0.3);
  // prensa
  const pk = popIn(t, c[4] - 0.4, entierranT + 0.1); press.visible = on && pk > 0.01 && t > c[3]; press.scale.setScalar(Math.max(pk, 0.001));
  { const lx = 3.65; T.a.set(lx, 0.31, 0); endSeg.localToWorld(T.a); const top = T.a.y; const len = Math.max(0.05, 1.85 - top); piston.scale.y = len; piston.position.set(0, top + len / 2, 0);
    lever.rotation.x = 0.5 * Math.sin(t * 9) * win(t, doblanT - 0.2, entierranT, 0.2); press.updateMatrixWorld(true); }
  const mk = popIn(t, entierranT + 0.05, END + 2) * (t > c[4] ? 1 : 0); mound.visible = on && mk > 0.01; mound.scale.set(Math.max(mk, 0.001), 0.45 * Math.max(mk, 0.001), 0.9 * Math.max(mk, 0.001));
  puffBury(t, entierranT + 0.05, OX - 0.1, 0.2, 1, 0.1); puffBury2(t, pisoT, OX - 0.1, -0.2, -1, 0.1);
  // cono de luz sobre la rampa
  lightCone.material.opacity = 0.13 * win(t, c[5] + 0.05, c[6] + 0.05, 0.3) * (0.85 + 0.15 * Math.sin(t * 6)); lightCone.visible = on && lightCone.material.opacity > 0.01;
  // muescas (la ablandan)
  notches.forEach((m, i) => { const s = popIn(t, ablandanT + 0.25 + i * 0.3, END + 2); m.visible = s > 0.01 && t > c[7]; m.scale.setScalar(Math.max(s, 0.001)); });
  // auto que vuela
  flyState(t, FS); flyCar.g.visible = on && t > c[6] - 0.5 && t < c[8];
  flyCar.g.position.set(FS.x, FS.y, FS.z); flyCar.g.rotation.set(FS.rx, 0, FS.rz); flyCar.spin(t < FLY_E ? FS.x / 0.3 : t * 14);
  puffLand(t, FLY_E, FS.x, -2.8, 1, 0.1);
  // camioneta
  van.g.visible = on && t > VAN0 - 0.3 && t < pero7T + 1.2;
  { const x = vanX(t), ov = vanOver(t), onR = x > OX - 4.4 && x < OX + 0.3 ? Math.max(0, (OX + 0.3 - x)) * Math.tan(a) * 0.9 : 0;
    van.g.position.set(x, 0.8 * 1.12 + onR + 0.03 * Math.sin(t * 25) * ov, 0); van.g.rotation.z = -0.5 * a * ov; van.spin(x / 0.34); }
  // autito
  miniState(t, MS); mini.g.visible = on && t > MINI0 - 0.3;
  mini.g.position.set(MS.x, MS.y, 0); mini.g.rotation.set(MS.rx, 0, MS.rz); mini.spin(MS.x / 0.22);
  puffMini(t, MINI_L + 0.9, MS.x, 0.3, 1, 0.1);
  // serrucho
  const sawOn = t > c[7] - 0.1 && t < vuelcanT - 0.4;
  saw.visible = on && sawOn;
  if (sawOn) { T.a.set(2.1 + 0.14 * Math.sin(t * 15), 0.4, -0.02); endSeg.localToWorld(T.a); saw.position.copy(T.a); saw.rotation.z = -a + 0.25; }
  puffSaw(t, ablandanT + 0.2, OX - 2.1, 0.0, 1, 0.5);
}

// =====================================================================================
// personajes por escena
// =====================================================================================
function poseJefe(t) {
  const inB = t >= c[3] - 0.05 && t < c[4] + 0.05, inA = t >= c[14] - 0.05;
  jefe.root.visible = inB || inA; cup.visible = false; steam.hide();
  [bangJ, qJ, wowJ].forEach(m => { m.visible = false; });
  if (!jefe.root.visible) return;
  if (inB) {
    const JX = OX - 2.4, JZ = 1.2, shrug = win(t, hombrosT - 0.25, barandaT + 0.5, 0.25);
    const up = shrug * (0.12 + 0.03 * Math.sin(t * 8));
    jefe.pose(alive({ x: JX, z: JZ, face: -0.45, squash: breathe(t) * (1 - 0.03 * shrug), y: hop(t, esT, 0.06),
      look: t < hombrosT ? V(OX, 1.2, 0) : V(JX - 1.2, 1.45, 4.5),
      handR: V(JX + 0.3 + 0.22 * shrug, 0.92 + up + 0.04 * shrug, JZ + 0.35), wR: 1,
      handL: shrug > 0.05 ? V(JX - 0.3 - 0.25 * shrug, 0.92 + up + 0.04 * shrug, JZ + 0.35) : V(JX - 0.25, 0.8, JZ + 0.3), wL: 1,
      tilt: 0.15 * shrug, blink: blinkAt(t, 1.1), ...moodAt(t, [[0, 'neutral'], [hombrosT - 0.2, 'sly'], [esT, 'happy']]) }, t, 2.2));
    jefe.head.getWorldPosition(T.hj); jefe.hand(1, T.b);
    cup.visible = true; cup.position.set(T.b.x, T.b.y + 0.05, T.b.z + 0.02);
    steam.run(t, c[3] - 0.1, c[4], (tb, o) => o.set(cup.position.x, cup.position.y + 0.08, cup.position.z), { life: 1.1, rise: 0.35, grow: 1.8, spread: 0.12 });
    k.glyphAt(bangJ, T.hj, -0.42, 0.18, popIn(t, esT - 0.05, c[4]), 0.1 * Math.sin(t * 8));
  } else {
    // final: levanta la cinta con dos dedos
    const hx = HX(t), JX = hx - 1.45, JZ = 1.45;
    headA.g.updateMatrixWorld(true); T.a.copy(headA.coil.segs[24].position); headA.coil.g.localToWorld(T.a);
    const reach = prog(t, lanza14T - 0.3, lanza14T + 0.2);
    jefe.pose(alive({ x: JX, z: JZ, face: -0.75, crouch: 0.25 * reach, lean: 0.12 * reach, squash: breathe(t),
      look: t < lanza14T + 0.5 ? T.a.clone() : V(JX - 4, 1.5, JZ + 2),
      handR: V(T.a.x, T.a.y + 0.3 + 0.12 * prog(t, lanza14T + 0.2, cinta14T), T.a.z + 0.05), wR: reach,
      handL: V(JX - 0.25, 1.0, JZ + 0.35), wL: 0.6, blink: blinkAt(t, 1.1), y: hop(t, cinta14T - 0.1, 0.08),
      ...moodAt(t, [[0, 'neutral'], [lanza14T, 'surprised']]) }, t, 2.2));
    jefe.head.getWorldPosition(T.hj);
    k.glyphAt(wowJ, T.hj, 0.42, 0.18, popIn(t, cinta14T - 0.3, END + 2), 0.1 * Math.sin(t * 8));
  }
}
function poseIng(t) {
  const inB1 = t >= c[4] - 0.05 && t < c[7] - 0.05, inB2 = t >= c[7] - 0.05 && t < c[8], inW = W_ON(t), inA = t >= c[13] - 0.05 && t < c[14] - 0.05;
  ing.root.visible = inB1 || inB2 || inW || inA;
  [okI, okI2, bangI].forEach(m => { m.visible = false; }); torch.visible = false; sparksW.forEach(m => { m.visible = false; });
  goggles.visible = inW;
  if (!ing.root.visible) return;
  if (inB1) {
    const walkK = prog(t, yaT + 0.4, c[5] + 0.4), IX = lerp(OX - 0.75, OX + 0.6, walkK), IZ = lerp(-1.15, -1.6, walkK), pump = win(t, doblanT - 0.2, pisoT, 0.2);
    T.a.set(0, 0, -0.68); lever.localToWorld(T.a);
    ing.pose(alive({ x: IX, z: IZ, face: -0.55, squash: breathe(t), crouch: 0.1 * pump,
      look: t < yaT ? V(OX - 0.2, 0.5, 0) : t < c[5] ? V(IX - 1.5, 1.4, 4) : t < c[6] ? V(OX - 2, 0.8, 0) : flyCar.g.position.clone(),
      handR: t < entierranT && t > c[4] ? T.a.clone() : V(IX + 0.3, 1.0, IZ + 0.4), wR: t < entierranT ? 1 : 0.8,
      handL: t > yaT ? V(IX - 0.3, 1.55, IZ + 0.3) : V(IX - 0.2, 0.85, IZ + 0.35), wL: t > yaT && t < c[5] + 0.3 ? 1 : 0.6,
      blink: blinkAt(t, 0.4), ...moodAt(t, [[0, 'effort'], [yaT - 0.1, 'happy'], [c[5], 'worried'], [c[6] + 0.8, 'surprised']]) }, t, 0.6));
    ing.head.getWorldPosition(T.hi);
    k.glyphAt(okI, T.hi, 0.42, 0.2, popIn(t, yaT, c[5] + 0.1), 0.1 * Math.sin(t * 5));
    k.glyphAt(bangI, T.hi, -0.42, 0.2, popIn(t, c[5] + 0.3, c[6] + 0.3), 0.1 * Math.sin(t * 7));
  } else if (inB2) {
    const sawing = t < vuelcanT - 0.4, IX = OX - 2.2, IZ = lerp(-0.85, -1.6, prog(t, vuelcanT - 0.5, vuelcanT));
    ing.pose(alive({ x: IX, z: IZ, face: -0.5, squash: breathe(t), crouch: sawing ? 0.35 : 0, lean: sawing ? 0.2 : 0,
      look: sawing ? saw.position.clone() : t < pero7T ? van.g.position.clone() : V(mini.g.position.x, 0.8, 0),
      handR: sawing ? V(saw.position.x + 0.07, saw.position.y, saw.position.z) : V(IX + 0.3, 1.5, IZ + 0.3), wR: 1,
      handL: V(IX - 0.25, sawing ? 0.75 : 0.85, IZ + 0.35), wL: 0.7, blink: blinkAt(t, 0.4),
      ...moodAt(t, [[0, 'effort'], [vuelcanT - 0.3, 'neutral'], [menosOK(), 'happy'], [pero7T + 0.2, 'worried'], [MINI_L, 'surprised']]) }, t, 0.6));
    ing.head.getWorldPosition(T.hi);
    k.glyphAt(okI2, van.g.position.clone().add(T.b.set(0, 1.2, 0)), 0, 0, popIn(t, menosOK(), pero7T), 0.1 * Math.sin(t * 5));
  } else if (inW) {
    const carry = t < cabezaT - 0.1;
    const hx0 = WX + 1.65, hy0 = -0.39, hx1 = WX + 0.65, hy1 = 0.94 - 0.555;
    const lift = prog(t, inventanT, cabezaT - 0.15);
    headW.g.position.set(lerp(hx0, hx1, lift), lerp(hy0, hy1, lift) + 0.25 * Math.sin(PI * lift), -0.1);
    headW.g.scale.setScalar(1); headW.set(t, { f: 0 });
    const IX = carry ? lerp(WX + 1.85, WX + 1.05, lift) : lerp(WX + 1.05, WX - 0.2, prog(t, cabezaT - 0.1, cabezaT + 0.4)), IZ = carry ? 0.75 : lerp(0.75, 0.55, prog(t, cabezaT - 0.1, cabezaT + 0.4));
    const weld = win(t, cabezaT + 0.3, punta8T + 0.35, 0.15);
    const JW = V(WX + 0.36, 1.1, 0.2);
    if (weld > 0) { torch.visible = true; torch.position.set(JW.x - 0.18, JW.y + 0.02, JW.z + 0.08); torch.rotation.set(0, PI, 0.2); torch.userData.fl.scale.setScalar(0.8 + 0.3 * Math.sin(t * 40)); }
    headW.g.getWorldPosition(T.c);
    ing.pose(alive({ x: IX, z: IZ, face: carry ? -0.4 : 0.8, squash: breathe(t), crouch: carry ? 0.2 : 0.1,
      look: weld > 0 ? JW : t > punta8T + 0.3 ? V(IX, 1.45, 4.5) : T.c.clone().add(T.b.set(0, 0.7, 0)),
      handR: weld > 0 ? V(JW.x - 0.33, JW.y, JW.z + 0.1) : V(T.c.x + 0.3, T.c.y + 0.75, T.c.z + 0.28), wR: carry || weld > 0 ? 1 : 0.4,
      handL: carry ? V(T.c.x - 0.3, T.c.y + 0.75, T.c.z + 0.28) : V(IX - 0.3, 1.55, IZ + 0.3), wL: carry ? 1 : t > punta8T + 0.3 ? 1 : 0.4,
      blink: blinkAt(t, 0.4), ...moodAt(t, [[0, 'effort'], [cabezaT + 0.2, 'effort'], [punta8T + 0.3, 'happy']]) }, t, 0.6));
    goggles.rotation.x = weld > 0 ? 0.05 : -0.6; goggles.position.set(0, weld > 0 ? 0.06 : 0.2, weld > 0 ? 0.28 : 0.18);
    sparksW.forEach((m, i) => { const u = ((t * 2.6 + i / 8) % 1); k.glyphAt(m, JW, (Math.sin(i * 7.3) * 0.35) * u, 0.05 + 0.35 * u - 0.6 * u * u, weld * Math.sin(PI * u) * 0.9, t * 4 + i); });
  } else {
    // A, c13: al lado de la caja con ET-2000
    const hx = HX(t), IX = hx - 1.35, IZ = 1.1;
    ing.pose(alive({ x: IX, z: IZ, face: 0.3, squash: breathe(t), y: hop(t, primeraT - 0.1, 0.1),
      look: V(IX + 0.8, 1.45, 4.5),
      handR: V(IX + 0.45, 1.25 + 0.04 * Math.sin(t * 6), IZ - 0.1), wR: 1 - prog(t, primeraT - 0.3, primeraT), handL: t > primeraT ? V(IX - 0.3, 1.6, IZ + 0.3) : null, wL: 1,
      blink: blinkAt(t, 0.4), ...moodAt(t, [[0, 'happy']]) }, t, 0.6));
  }
}
function menosOK() { return menosT; }
const menosT = at('menos', c[7]);
function poseKid(t) {
  const on = D_ON(t); kidG.visible = on; pencil.visible = on; shaving.g.visible = on; toy.visible = on;
  if (!on) { bangK.visible = false; return; }
  const push = prog(t, lapizT - 0.4, costado11T + 0.6);
  pencil.position.set(SH.x + 0.1 + 0.16 * (1 - push), SH.y + 0.065, SH.z); pencil.rotation.x = t * 10;
  shaving.set(prog(t, entraT - 0.2, c[12] - 0.2), t);
  pencil.updateMatrixWorld(true); T.a.set(0.3, 0, 0.03); pencil.localToWorld(T.a);
  kid.pose(alive({ x: 0, z: 0, face: 0.15, squash: breathe(t), crouch: 0.05,
    look: t < sacaT ? V(DX + 0.4, 1.1, 3) : t < c[11] + 2.8 ? V(SH.x, SH.y, SH.z) : V(DX + 1.3, 1.15, -1.0),
    handR: T.a.clone(), wR: 1, handL: V(SH.x - 0.05, SH.y + 0.08, SH.z + 0.06), wL: 1, blink: blinkAt(t, 0.8),
    ...moodAt(t, [[0, 'happy'], [lapizT, 'effort'], [virutaT, 'surprised'], [costado11T + 0.2, 'happy']]) }, t, 1.5));
  // maqueta: el autito empuja la cabeza y sale la cinta
  const tp = prog(t, virutaT - 0.3, c[12] - 0.15), td = 1.5 * tp;
  toyHead.g.position.set(-td, 0, 0); toyRail.position.x = -td - 0.3; toyHead.set(t, { f: 0.95 * tp });
}

// ---------- cámara ----------
const TR = [];   // tomas que siguen a algo: [toma, fx(t) -> x de referencia, dpos, dlook]
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const tr = (t, fx, d, ld, o = {}) => { const s = S(t, [...d], [...ld], o); TR.push([s, fx, d, ld]); return s; };
const fxH = t => HX(t);
const fxF = t => flyState(t, { }).x;
const shots = [
  tr(-0.8, fxH, [-6.2, 1.9, 3.0], [1.3, 0.85, 0.1]),
  tr(1.75, fxH, [-3.0, 1.45, 2.5], [0.2, 0.75, 0.45], { glide: true }),
  tr(enrollaT - 0.45, fxH, [-1.9, 2.4, 3.2], [-0.35, 0.55, 0.75]),
  tr(c[1] - 0.08, t => carX(t), [-5.0, 2.2, -1.2], [0.3, 1.05, 0]),
  tr(manejaT - 0.35, fxH, [-6.0, 2.4, 3.6], [0.6, 0.85, 0.3]),
  S(c[2], [OX - 7.5, 2.2, 6.6], [OX + 2.5, 1.0, 0.0], { cut: true }),
  S(romasT - 0.1, [OX - 2.6, 1.5, 2.6], [OX + 0.9, 1.0, 0]),
  S(metianT - 0.05, [OX - 3.2, 2.3, 4.2], [OX + 0.1, 1.05, 0]),
  S(lanzasT - 0.1, [OX - 6.5, 3.4, 5.6], [OX + 0.6, 1.0, 0.6]),
  S(c[3] - 0.03, [OX - 4.4, 1.55, 4.6], [OX - 2.0, 1.15, 0.9]),
  S(hombrosT - 0.15, [OX - 3.4, 1.5, 3.6], [OX - 2.35, 1.3, 1.3]),
  S(barandaT - 0.2, [OX - 5.4, 1.9, 3.8], [OX - 1.6, 1.0, 0.6]),
  S(c[4] - 0.05, [OX - 4.6, 2.0, 5.6], [OX - 0.6, 1.0, 0.6]),
  S(entierranT - 0.3, [OX + 0.8, 2.2, 2.4], [OX - 0.3, 0.3, 0]),
  S(yaT - 0.1, [OX - 3.4, 1.7, 4.6], [OX - 0.9, 1.0, 0.0]),
  S(c[5] - 0.02, [OX - 7.0, 0.55, 2.4], [OX - 1.5, 0.6, 0]),
  S(rampaT - 0.5, [OX - 3.6, 0.75, 2.1], [OX - 0.8, 0.5, 0], { glide: true }),
  S(c[6] - 0.02, [OX - 13.5, 3.2, 3.6], [OX - 3.0, 1.4, -0.8]),
  tr(volandoT - 0.25, fxF, [-7.2, 0.6, 4.8], [0.0, 0.0, -1.2], { fy: t => flyState(t, {}).y }),
  tr(vueltasT - 0.1, fxF, [-5.6, 0.7, 3.2], [0.4, -0.1, -2.4], { glide: true, fy: t => flyState(t, {}).y }),
  S(c[7] - 0.04, [OX - 4.9, 1.7, 4.4], [OX - 2.4, 0.9, 0.0]),
  S(vuelcanT - 0.15, [OX - 9.5, 2.6, 4.2], [OX - 2.0, 1.0, -0.3]),
  S(pero7T - 0.08, [OX - 3.2, 0.95, 2.0], [OX + 1.5, 0.6, 0]),
  S(chicosT + 0.15, [OX - 11.0, 2.2, 4.4], [OX - 5.2, 1.3, -0.2]),
  S(c[8], [WX + 1.0, 1.8, 6.0], [WX + 1.1, 1.0, 0.2], { cut: true }),
  S(cabezaT - 0.2, [WX + 0.9, 1.6, 3.5], [WX + 0.15, 1.15, 0.1]),
  S(punta8T - 0.1, [WX + 0.5, 1.65, 4.3], [WX + 0.3, 1.2, 0.3]),
  tr(c[9], fxH, [-5.6, 1.9, 3.0], [1.5, 0.85, 0], { cut: true }),
  tr(empujaT - 0.2, fxH, [-3.0, 1.15, 2.5], [0.3, 0.75, 0.2]),
  tr(baranda9T - 0.15, fxH, [-4.0, 1.7, 3.6], [-1.0, 0.7, 0]),
  tr(c[10] - 0.03, fxH, [0.5, 2.6, 2.8], [-0.1, 0.65, 0.3]),
  tr(chapaT - 0.15, fxH, [0.25, 2.1, 1.9], [0.0, 0.7, 0.05]),
  tr(escupeT - 0.1, fxH, [0.7, 2.7, 2.7], [-0.1, 0.55, 0.5]),
  tr(lejosT - 0.05, fxH, [2.6, 3.8, 4.6], [-0.1, 0.6, 0.5]),
  S(c[11], [DX + 0.3, 1.1, 2.3], [DX + 0.3, 0.82, 0], { cut: true }),
  S(lapizT - 0.15, [DX + 0.24, 0.85, 1.0], [DX + 0.16, 0.69, 0.02]),
  S(virutaT - 0.3, [DX + 0.3, 0.98, 0.8], [DX + 0.12, 0.68, 0.12]),
  S(costado11T - 0.15, [DX + 1.22, 1.42, 0.15], [DX + 1.2, 1.17, -0.9]),
  tr(c[12], fxH, [-4.8, 2.3, 4.4], [0.2, 0.95, 0.2], { cut: true }),
  S(velocT - 0.35, [RS.x + RSN.x * 2.6, 2.2, RS.z + RSN.z * 2.6], [RS.x, 2.05, RS.z]),
  tr(frenaT - 0.2, t => carX(t), [-4.6, 2.0, -0.7], [0.2, 1.25, 0]),
  tr(c[13] - 0.04, fxH, [-1.4, 1.8, 6.0], [-0.71, 0.95, 0.4]),
  tr(primeraT - 0.15, fxH, [-0.7, 1.9, 5.4], [-0.7, 1.05, 0.6]),
  tr(c[14] - 0.03, fxH, [-0.9, 1.9, 6.2], [-1.35, 0.95, 1.1]),
  tr(cinta14T - 0.6, fxH, [-6.2, 1.9, 3.0], [1.3, 0.85, 0.1]),
];
k.shots(shots);

// ---------- carteles (3 grandes, ninguno antes de 2,5 s) ----------
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: 'A PROPÓSITO', big: true, off: [540, 330], from: aceroT - 0.35, to: c[1] - 0.1 }), 90);
multi(tag({ text: '¡ES UNA RAMPA!', big: true, off: [540, 330], from: rampaT - 0.55, to: c[6] - 0.05 }), 88);
multi(tag({ text: 'ET-2000:\nLA PRIMERA QUE\nABSORBÍA EL CHOQUE', big: true, off: [540, 300], from: primeraT - 0.2, to: c[14] - 0.1 }), 70);
tag({ text: 'Muñeco de prueba', at: () => T.hd, off: [-60, -290], from: salvaT - 0.3, to: c[2] - 0.15 });
tag({ text: 'Jefe de obra', at: () => T.hj, off: [150, -250], from: jefeT, to: hombrosT - 0.2 });
tag({ text: 'Ingeniera', at: () => T.hi, off: [150, -250], from: c[4] + 0.15, to: abajoT });
tag({ text: 'Chapa ondulada', at: () => V(HX(NOW) - 0.12, 0.72, 0.05), off: [-60, -330], from: aplastaT - 0.4, to: chapaT + 0.2 });
tag({ text: 'Sale plana', at: () => V(HX(NOW) + 0.18, 0.62, 0.3), off: [140, 300], from: chapaT + 0.35, to: escupeT + 0.1 });

// ---------- sonidos ----------
sfx(0.0, 'roll', 0.55); sfx(TI1, 'clang', 0.75); sfx(TI1 + 0.03, 'thud', 0.7); sfx(TI1 + 0.3, 'drill', 0.3);
sfx(salvaT, 'pop', 0.45);
sfx(OLD_T0, 'clang', 0.7); sfx(OLD_T0 + 0.05, 'thud', 0.7); sfx(OLD_T0 + 0.12, 'tap', 0.6);
sfx(hombrosT, 'pop', 0.4);
for (let i = 0; i < 4; i++) sfx(doblanT + i * 0.35, 'tap', 0.35);
sfx(entierranT + 0.05, 'thud', 0.7); sfx(yaT, 'pop', 0.5);
sfx(rampaT - 0.6, 'riser_to', 0.6);
sfx(FLY_UP - 0.2, 'roll', 0.6); sfx(FLY_L, 'whoosh', 0.7); sfx(FLY_E, 'thud', 0.8); sfx(FLY_E + 0.04, 'clang', 0.5);
sfx(ablandanT, 'drill', 0.35); sfx(VAN0, 'roll', 0.5); sfx(menosT, 'pop', 0.5); sfx(MINI_L, 'pop', 0.5); sfx(MINI_L + 0.9, 'thud', 0.6);
sfx(cabezaT - 0.2, 'thud', 0.5); sfx(cabezaT + 0.3, 'hiss', 0.5);
sfx(TI2 - 0.5, 'roll', 0.5); sfx(TI2, 'clang', 0.7); sfx(TI2 + 0.03, 'thud', 0.6); sfx(TI2 + 0.3, 'drill', 0.25);
sfx(aplastaT - 0.02, 'riser_to', 0.8); sfx(aplastaT, 'boom', 0.45);
sfx(lapizT, 'drill', 0.25);
sfx(velocT, 'tap', 0.4); sfx(frenaT, 'tap', 0.4); sfx(golpeT, 'pop', 0.5);
sfx(llamoT, 'boom', 0.35); sfx(cinta14T, 'pop', 0.6);

k.follow(t => A_ON(t) ? headA.g.position : B_ON(t) ? V(OX, 0.8, 0) : W_ON(t) ? V(WX, 1, 0) : V(DX, 0.7, 0));
const sep = document.getElementById('sepia');
const SKY_A = scene.background, SKY_B = gradientTex([[0, '#8fb6d0'], [0.55, '#d9dcc8'], [1, '#f2e4c0']]);
k.run(t => {
  NOW = t;
  for (const [s, fx, d, ld] of TR) { const tt = Math.max(t, s.t), x = fx(tt); s.pos[0] = x + d[0]; s.look[0] = x + ld[0]; if (s.fy) { const y = s.fy(tt); s.pos[1] = y + d[1]; s.look[1] = y + ld[1]; } }
  const inB = B_ON(t) && t >= c[2];
  if (sep) sep.style.opacity = inB ? 0.5 : 0;
  scene.background = inB ? SKY_B : SKY_A;
  poseA(t); poseB(t); poseJefe(t); poseIng(t); poseKid(t);
});
