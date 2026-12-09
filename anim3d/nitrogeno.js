// Episodio: por qué las ruedas de avión se inflan con nitrógeno (canal En 60 Segundos, lote 4, variante control).
// Decorados lado a lado en x: HANGAR (0: el mecánico, la rueda gigante, el tanque N2, el jefe y el compresor
// "AIRE GRATIS", la olla a presión), PISTA (40: el avión que aterriza, frena, despega con un freno trabado y guarda
// la rueda), BODEGA (200: la rueda al rojo adentro del avión, revienta, caños, humo), CABINA (240: los pilotos).
// Tragedia real (Mexicana 940, 1986): sin choque, sin víctimas en pantalla; rueda, freno, humo, cabina tensa, norma.
//
// LISTA DE TOMAS (una cada ~1,5-2,5 s; [E] = qué suma cada eslabón de la cadena)
//  0,0  hangar: mecánico inflando la rueda con la manguera del tanque N2, aguja subiendo, cartel "NITRÓGENO, NO AIRE"
//  1,05 zoom al manómetro de la rueda "200 PSI"              [E] la cifra como objeto
//  2,2  zoom a la rueda de auto con su reloj "35 PSI"          [E] la comparación
//  2,95 mecánico y tanque; 3,95 zoom al tanque "N2" con el mecánico que lo palmea
//  4,94 el mecánico duda (¿?) y la cámara viaja hasta el compresor "AIRE GRATIS"   [E] el otro tanque, la tentación
//  6,85 cara del mecánico, gota de sudor
//  7,86 el jefe se burla, se ríe; 9,1 primer plano del jefe; 10,5 el jefe señala el cartel "AIRE GRATIS"
// 11,71 CORTE pista: el avión aterriza; 13,2 viaje a las ruedas; 14,15 frenos que se ponen rojos   [E] calor
// 15,4  termómetro que sube junto a la rueda; 17,4 zoom "400 °C"; 18,1 freno pegado a la goma     [E] 400 grados
// 19,14 despegue; 20,25 freno trabado que echa humo; 21,35 la rueda sigue al rojo                 [E] freno trabado
// 22,7  el avión en el aire; 23,75 el tren se pliega; 25,0 la rueda roja entra en la panza           [E] guardada
// 26,32 CORTE bodega: la rueda al rojo; 27,4 etiqueta "AIRE" (¡TENÍA AIRE!); 28,6 la rueda brilla    [E] aire
// 29,5  reloj "+15 MIN"; 30,7 revienta (pedazos y humo); 31,6 se rompe el caño de combustible; 33,0 fuego
// 34,24 CORTE cabina: pilotos con luces rojas; 35,35 capitán tenso; 36,4 manos en el timón; 37,6 humo, se aleja
// 38,79 CORTE hangar: la rueda en rayos X con O2 adentro; 39,7 zoom O2; 41,0 llamitas en la goma; 42,05 jefe serio
// 43,18 gotitas de agua -> vapor; 44,8 la aguja se dispara; 45,95 la olla a presión silba (analogía)
// 47,63 tanque N2; 48,8 la rueda se llena de N2 y se apagan las llamas; 50,15 "seco" ✓
// 51,15 plano general sobrio (MÉXICO, 1986 · 167 VÍCTIMAS); 52,9 el jefe baja la cabeza; 54,26 la norma en la pared
// 56,3  vuelve el cuadro 0 (loop); 57,5 cruz roja sobre "AIRE GRATIS"; 58,3 mecánico y rueda
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, hills } from '/lib/decor.js';

const k = await setup('nitrogeno');
const { scene, c, at, END, sfx, tag } = k;
const SX = 40, BX = 200, CX = 240;
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), c: v3(), hm: v3(), hb: v3(), hp1: v3(), hp2: v3() };

// ---------- tiempos ----------
const seisT = at('seis'), autoT = at('auto'), noUsaT = at('no', 2.8), nitro0T = at('nitrogeno', 3.9);
const equivT = at('equivocarse', c[1]), caerT = at('caer', c[1]);
const jefeT = at('jefe', c[2]), burlaT = at('burla', c[2]), gastarT = at('gastar', c[2]), gratisT = at('gratis', c[2]);
const aterrT = at('aterrizar', c[3]), velT = at('velocidad', c[3]), calorT = at('calor', c[3]);
const discosT = at('discos', c[4]), cuatroT = at('cuatrocientos', c[4]), gradosT = at('grados', c[4]), pegT = at('pegados', c[4]);
const frenoT = at('freno', c[5]), trabT = at('trabado', c[5]), justoT = at('justo', c[5]), despT = at('despegue', c[5]);
const recT = at('recalentada', c[6]), guardT = at('guardo', c[6]), panzaT = at('panza', c[6]);
const peroT = at('pero', c[7]), aireT = at('aire', c[7]), nitro7T = at('nitrogeno', c[7]);
const quinceT = at('quince', c[8]), revT = at('revento', c[8]), rompT = at('rompio', c[8]), combT = at('combustible', c[8]), incT = at('incendio', c[8]);
const cabT = at('cabina', c[9]), pilT = at('pilotos', c[9]), contT = at('controles', c[9]), noLlegT = at('pero', c[9]);
const culpT = at('culpable', c[10]), oxiT = at('oxigeno', c[10]), gomaT = at('goma', c[10]), alimT = at('alimenta', c[10]);
const humT = at('humedad', c[11]), vaporT = at('vapor', c[11]), presT = at('presion', c[11]), dispT = at('dispara', c[11]), ollaT = at('olla', c[11]);
const elNT = at('el', c[12]), noAlimT = at('no', c[12]), secoT = at('seco', c[12]), vieneT = at('viene', c[12]);
const vueloT = at('vuelo', c[13]), victT = at('victimas', c[13]), obligNT = at('nitrogeno', c[13]), obligT = at('obligatorio', c[13]);
const eso14T = at('por', c[14]), gratis14T = at('gratis', c[14]), entraT = at('entra', c[14]);

// =====================================================================================
// piezas reutilizables
// =====================================================================================
const TIRE_C = 0x2b2f3a;
/** Rueda de avión mirando a cámara (eje en z): cubierta con contorno, llanta plateada, bulones, disco de freno que se pone rojo. */
function makeTire(parent, R, { rim = 0xc9ced6, xray = false } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const spin = new THREE.Group(); g.add(spin);
  const tMat = flat(TIRE_C, { transparent: xray });
  const tire = outlined(new THREE.Mesh(new THREE.TorusGeometry(R * 0.78, R * 0.22, 18, 56), tMat), 0.02); spin.add(tire);
  // dibujo de la cubierta: surcos claros en el frente y tacos en la banda
  const grooves = [];
  for (const rr of [0.66, 0.9]) { const m = new THREE.Mesh(new THREE.TorusGeometry(R * rr, R * 0.012, 6, 56), basic(0x4a505c)); m.position.z = R * 0.17; spin.add(m); grooves.push(m); }
  for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(R * 0.05, R * 0.04, R * 0.3), basic(0x1e1428)); m.position.set(Math.cos(a) * R * 0.995, Math.sin(a) * R * 0.995, 0); m.rotation.z = a; spin.add(m); grooves.push(m); }
  const rimM = outlined(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.56, R * 0.56, R * 0.36, 32), flat(rim)), 0.016); rimM.rotation.x = PI / 2; spin.add(rimM);
  const face = new THREE.Mesh(new THREE.CircleGeometry(R * 0.5, 32), basic(0xe3e7ee)); face.position.z = R * 0.185; spin.add(face);
  const ring = new THREE.Mesh(new THREE.RingGeometry(R * 0.5, R * 0.56, 32), basic(0x8f96a3)); ring.position.z = R * 0.186; spin.add(ring);
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, b = new THREE.Mesh(new THREE.CircleGeometry(R * 0.035, 10), INK); b.position.set(Math.cos(a) * R * 0.38, Math.sin(a) * R * 0.38, R * 0.19); spin.add(b); }
  // disco de freno (centro): gris -> rojo
  const brakeMat = new THREE.MeshBasicMaterial({ color: 0x7d8590 });
  const brake = new THREE.Mesh(new THREE.CircleGeometry(R * 0.28, 28), brakeMat); brake.position.z = R * 0.192; spin.add(brake);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, h = new THREE.Mesh(new THREE.CircleGeometry(R * 0.04, 10), INK); h.position.set(Math.cos(a) * R * 0.17, Math.sin(a) * R * 0.17, R * 0.195); spin.add(h); }
  const cap = new THREE.Mesh(new THREE.CircleGeometry(R * 0.08, 16), INK); cap.position.z = R * 0.196; spin.add(cap);
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const glow = new THREE.Mesh(new THREE.CircleGeometry(R * 0.75, 32), glowMat); glow.position.z = R * 0.2; g.add(glow);
  const cold = new THREE.Color(0x7d8590), hot = new THREE.Color(0xff4a1a), white = new THREE.Color(0xffc46a), tire0 = new THREE.Color(TIRE_C), tireHot = new THREE.Color(0x8a2a1a);
  return {
    g, spin, tire, tMat, rimM, grooves,
    /** heat 0..1 (freno al rojo), goma 0..1 (la cubierta se calienta), op = opacidad de la cubierta (rayos X). */
    set(t, { heat = 0, goma = 0, op = 1 } = {}) {
      brakeMat.color.copy(cold).lerp(hot, clamp01(heat * 1.4)).lerp(white, clamp01(heat * 1.4 - 1) * 0.6);
      glowMat.opacity = 0.45 * heat * (0.85 + 0.15 * Math.sin(t * 13));
      tMat.color.copy(tire0).lerp(tireHot, goma * (0.8 + 0.2 * Math.sin(t * 9)));
      tMat.opacity = op; tMat.depthWrite = op > 0.95; tire.children[0].visible = op > 0.95;
      grooves.forEach(m => { m.visible = op > 0.95; });
    },
  };
}
/** Manómetro: esfera con zona roja + aguja (rot 0 = izquierda abajo, 1 = derecha abajo). */
function makeGauge(parent, r) {
  const g = new THREE.Group(); parent.add(g);
  const face = picture(g, r * 2, r * 2, 0, 0, 0, (q, W, H) => {
    q.fillStyle = '#1e1428'; q.beginPath(); q.arc(W / 2, H / 2, W / 2, 0, 7); q.fill();
    q.fillStyle = '#ffffff'; q.beginPath(); q.arc(W / 2, H / 2, W / 2 - 12, 0, 7); q.fill();
    q.strokeStyle = '#e0302a'; q.lineWidth = 22; q.beginPath(); q.arc(W / 2, H / 2, W / 2 - 34, -0.25, 0.75); q.stroke();
    q.strokeStyle = '#1e1428'; q.lineWidth = 7;
    for (let i = 0; i <= 10; i++) { const a = 0.75 * PI + i / 10 * 1.5 * PI; q.beginPath(); q.moveTo(W / 2 + Math.cos(a) * (W / 2 - 22), H / 2 + Math.sin(a) * (W / 2 - 22)); q.lineTo(W / 2 + Math.cos(a) * (W / 2 - 48), H / 2 + Math.sin(a) * (W / 2 - 48)); q.stroke(); }
  }, 256);
  face.material.transparent = true;
  const needle = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.12, r * 0.85), basic(0xe0302a)); needle.geometry.translate(0, r * 0.36, 0); needle.position.z = 0.004; g.add(needle);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(r * 0.12, 14), INK); hub.position.z = 0.006; g.add(hub);
  return { g, set: v => { needle.rotation.z = PI * 0.75 - clamp01(v) * PI * 1.5; } };
}
/** Humo / vapor: partículas que nacen en origin(tb) y suben. */
function makeSmoke(n, color, r, opacity = 0.75) {
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  return {
    hide() { list.forEach(m => { m.visible = false; }); },
    run(t, t0, t1, origin, { life = 1.6, rise = 1.2, drift = [0, 0, 0], grow = 2.2, spread = 0.25 } = {}) {
      list.forEach((m, i) => {
        const u = (((t - t0) / life + i / n) % 1 + 1) % 1, tb = t - u * life;
        if (tb < t0 || tb > t1 || t < t0) { m.visible = false; return; }
        m.visible = true; origin(tb, T.c);
        const s = Math.sin(i * 12.9898) * 0.5;
        m.position.set(T.c.x + drift[0] * u + s * spread * u, T.c.y + rise * u, T.c.z + drift[2] * u + 0.05 * (i % 3));
        m.scale.setScalar(0.5 + grow * u); m.material.opacity = opacity * Math.sin(PI * Math.min(u * 1.3, 1)) ;
      });
    },
  };
}
/** Llamas: conos naranja y amarillo que titilan. */
function makeFire(n, size) {
  const g = new THREE.Group(); scene.add(g); const fl = [];
  for (let i = 0; i < n; i++) {
    const f = new THREE.Group(); g.add(f);
    const o = outlined(new THREE.Mesh(new THREE.ConeGeometry(size * 0.5, size * 1.4, 10), flat(0xff7a1a)), 0.012); o.position.y = size * 0.7; f.add(o);
    const y = new THREE.Mesh(new THREE.ConeGeometry(size * 0.28, size * 0.8, 10), basic(0xffd84a)); y.position.set(0, size * 0.42, size * 0.12); f.add(y);
    fl.push(f);
  }
  return { g, fl, set(t, k0, places) { fl.forEach((f, i) => { const p = places[i % places.length]; f.visible = k0 > 0.02; if (!f.visible) return;
    f.position.set(p[0], p[1], p[2]); const s = Math.max(k0, 0.001) * (0.8 + 0.25 * Math.sin(t * 17 + i * 2.1)); f.scale.set(s, s * (0.9 + 0.3 * Math.sin(t * 23 + i)), s); f.rotation.z = 0.12 * Math.sin(t * 11 + i); }); } };
}
const tubeMesh = (pts, r, color) => { const curve = new THREE.CatmullRomCurve3(pts); const m = outlined(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, r, 10), flat(color)), 0.012); scene.add(m); return m; };

// =====================================================================================
// HANGAR (x = 0)
// =====================================================================================
surface(scene, tex.tiles({ base: '#cfd3d8', line: '#a9afb8', n: 4, seed: 8 }, 14, 9), 30, 20, 0, 0.001, 2, true);
k.plane(scene, 0xffd23a, 30, 0.12, 0, 0.004, 1.6, true); k.plane(scene, 0xffd23a, 30, 0.12, 0, 0.004, -1.9, true);
// pared del fondo: chapa acanalada abajo, lisa arriba (ahí va el cartel del cuadro 0)
surface(scene, tex.stripes({ a: '#9fb3c4', b: '#8ea3b5', dot: '#8ea3b5', n: 8 }, 12, 1), 30, 2.3, 0, 1.15, -3.0);
k.plane(scene, 0xe6e1d3, 30, 4.5, 0, 4.55, -3.01); k.plane(scene, INK, 30, 0.06, 0, 2.3, -2.99);
// tablero de herramientas
{ const pb = picture(scene, 1.5, 0.9, -1.6, 1.45, -2.98, (g, W, H) => { g.fillStyle = '#c89a5a'; g.fillRect(0, 0, W, H); g.fillStyle = '#a87a3a'; for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) { g.beginPath(); g.arc(14 + i * 21, 12 + j * 21, 3, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); g.fillStyle = '#5d6772'; g.lineWidth = 4;
  for (const [x, l] of [[40, 70], [80, 90], [120, 60], [170, 80], [210, 70]]) { g.fillRect(x - 4, 30, 8, l); g.beginPath(); g.arc(x, 30, 12, 0, 7); g.fill(); g.strokeRect(x - 4, 30, 8, l); } }, 256); }
// pizarra de la norma (vacía al principio; la hoja aparece al final)
block(scene, 0x5d4632, -0.85, 0.05, 1.3, 2.25, -2.93, -2.99, 0.012);
const normSheet = picture(scene, 0.72, 0.86, -0.4, 1.78, -2.9, (g, W, H) => {
  g.fillStyle = '#fffdf5'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
  g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.font = "800 19px Montserrat"; g.fillText("RUEDAS CON FRENO", W / 2, 46);
  g.font = '800 120px Montserrat'; g.fillStyle = '#2f6fb8'; g.fillText('N2', W / 2, 170);
  g.fillStyle = '#9aa0a8'; for (let i = 0; i < 3; i++) g.fillRect(40, 200 + i * 18, W - 80, 7);
}, 256);
const stamp = picture(scene, 0.32, 0.32, -0.22, 1.55, -2.88, (g, W, H) => { g.strokeStyle = '#d6302a'; g.lineWidth = 14; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 12, 0, 7); g.stroke();
  g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * 0.3, H * 0.52); g.lineTo(W * 0.45, H * 0.68); g.lineTo(W * 0.72, H * 0.34); g.stroke(); }, 256);
// avión de fondo (trompa) y lámparas colgantes
{ const nose = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 3, 8, 20), flat(0xf4f1e8)), 0.03); nose.rotation.z = PI / 2; nose.position.set(-6.0, 1.7, -2.3); scene.add(nose);
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.09, 14), basic(0x2b4a7a)); w.position.set(-7.0 + i * 0.4, 1.85, -1.44); scene.add(w); }
  const wind = k.poly(scene, [[-4.45, 1.95], [-4.15, 1.85], [-4.25, 2.1], [-4.55, 2.15]], 0x2b4a7a, 0.03); wind.position.z = -1.47;
  k.plane(scene, 0x2f6fb8, 3.6, 0.1, -6.0, 1.55, -1.455); }
for (const x of [-2.6, 3.4]) { k.stroke(scene, [[x, 6], [x, 3.6]], 0.03, false, -1.5); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.3, 16, 1, true), flat(0x2f6b4f, { side: THREE.DoubleSide })), 0.016); sh.position.set(x, 3.5, -1.5); scene.add(sh);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), basic(0xfff3c4)); gl.position.set(x, 3.36, -1.4); scene.add(gl); }
// la rueda gigante, el tanque N2, la manguera, el manómetro
const WH = V(0.42, 0.58, 0), RR = 0.56;
const bigTire = makeTire(scene, RR, { xray: true }); bigTire.g.position.copy(WH);
block(scene, 0x5d6772, WH.x - 0.42, WH.x + 0.42, 0, 0.05, 0.3, -0.3, 0.012);                       // calzas
for (const sd of [-1, 1]) block(scene, 0xffd23a, WH.x + sd * 0.5 - 0.09, WH.x + sd * 0.5 + 0.09, 0, 0.13, 0.25, -0.25, 0.012);
const gauge = makeGauge(scene, 0.14); gauge.g.position.set(WH.x, WH.y, RR * 0.21 + 0.03);
const psi = k.sign('200 PSI', 0.36, 0.11, { bg: '#ffd23a' }); psi.position.set(WH.x, WH.y - 0.22, RR * 0.21 + 0.03); scene.add(psi);
const TK = V(0.95, 0, -0.75);
const tank = new THREE.Group(); tank.position.copy(TK); scene.add(tank);
{ const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 1.7, 24), flat(0x3f8f5a)), 0.02); body.position.y = 0.9; tank.add(body);
  const top = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 12, 0, PI * 2, 0, PI / 2), flat(0x3f8f5a)), 0.02); top.position.y = 1.75; tank.add(top);
  block(tank, 0xb9bec8, -0.05, 0.05, 1.93, 2.07, 0.05, -0.05, 0.01); block(tank, 0x2b2f3a, -0.12, 0.12, 2.05, 2.09, 0.03, -0.03, 0.008);
  const lab = k.sign('N2', 0.34, 0.3, { bg: '#ffffff', fg: '#2f6fb8' }); lab.position.set(0, 1.52, 0.215); tank.add(lab);
  block(tank, 0x2b2f3a, -0.24, 0.24, 0, 0.06, 0.24, -0.24, 0.012); }
const VALVE = V(WH.x - RR * 0.4, WH.y + RR * 0.4, 0.17);
block(scene, 0x2b2f3a, VALVE.x - 0.02, VALVE.x + 0.02, VALVE.y - 0.02, VALVE.y + 0.07, VALVE.z + 0.03, VALVE.z - 0.03, 0.006);
const hose = tubeMesh([V(TK.x, 2.06, TK.z + 0.02), V(0.8, 1.95, -0.4), V(0.55, 1.55, 0.0), V(0.2, 1.22, 0.2), V(VALVE.x, VALVE.y + 0.1, VALVE.z + 0.02)], 0.03, 0x2b2f3a);
// la rueda de auto (comparación) con su reloj
const carTire = makeTire(scene, 0.27, { rim: 0x9aa0a8 }); carTire.g.position.set(1.62, 0.27, -0.05);
const carGauge = makeGauge(scene, 0.08); carGauge.g.position.set(1.62, 0.27, 0.1); carGauge.set(0.2);
const psiCar = k.sign('35 PSI', 0.28, 0.09, { bg: '#ffffff' }); psiCar.position.set(1.62, 0.62, 0.02); scene.add(psiCar);
// compresor "AIRE GRATIS"
const CP = V(3.2, 0, -0.75);
const comp = new THREE.Group(); comp.position.copy(CP); scene.add(comp);
{ const tnk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.95, 22), flat(0xd6402e)), 0.018); tnk.rotation.z = PI / 2; tnk.position.y = 0.38; comp.add(tnk);
  block(comp, 0x2b2f3a, -0.28, 0.12, 0.62, 0.9, 0.18, -0.18, 0.014); block(comp, 0xb9bec8, 0.16, 0.36, 0.62, 0.8, 0.12, -0.12, 0.012);
  for (const x of [-0.35, 0.35]) { const w = k.wheel(comp, x, 0.12, 0.26, 0.12); }
  block(comp, 0x7a4b2a, -0.03, 0.03, 0.9, 1.5, 0.03, -0.03, 0.01); }
const airSign = k.sign("AIRE GRATIS", 0.8, 0.27, { bg: '#ffffff', fg: '#d6302a' }); airSign.position.set(CP.x - 0.05, 1.72, CP.z + 0.05); scene.add(airSign);
const airCross = picture(scene, 1.05, 0.42, CP.x, 1.72, CP.z + 0.08, (g, W, H) => { g.strokeStyle = '#d6302a'; g.lineCap = 'round'; g.lineWidth = 26; g.beginPath(); g.moveTo(20, 20); g.lineTo(W - 20, H - 20); g.moveTo(W - 20, 20); g.lineTo(20, H - 20); g.stroke(); }, 256);
// banco de trabajo con la olla a presión (analogía)
const OL = V(-2.6, 0, -0.35);
block(scene, 0x9a6638, OL.x - 0.62, OL.x + 0.62, 0.8, 0.88, OL.z + 0.35, OL.z - 0.35, 0.014);
for (const dx of [-0.55, 0.55]) block(scene, 0x7a4b2a, OL.x + dx - 0.04, OL.x + dx + 0.04, 0, 0.8, OL.z + 0.3, OL.z + 0.22, 0.01);
block(scene, 0x3a3f4a, OL.x - 0.3, OL.x + 0.3, 0.88, 0.95, OL.z + 0.25, OL.z - 0.25, 0.012);
const coil = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.2, 24), new THREE.MeshBasicMaterial({ color: 0xff5a2a, side: THREE.DoubleSide })); coil.rotation.x = -PI / 2; coil.position.set(OL.x, 0.952, OL.z); scene.add(coil);
const pot = new THREE.Group(); pot.position.set(OL.x, 0.96, OL.z); scene.add(pot);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.32, 28), flat(0xb9bec8)), 0.016); b.position.y = 0.16; pot.add(b);
  for (const sd of [-1, 1]) block(pot, 0x2b2f3a, sd * 0.27, sd * 0.47, 0.25, 0.29, 0.04, -0.04, 0.01); }
const lid = new THREE.Group(); lid.position.y = 0.32; pot.add(lid);
{ const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.04, 28), flat(0x9aa0a8)), 0.014); lid.add(l); block(lid, 0x2b2f3a, -0.04, 0.04, 0.02, 0.07, 0.04, -0.04, 0.008); }
const weight = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.08, 12), flat(0x3a3f4a)), 0.01); weight.position.y = 0.11; lid.add(weight);
// fondo con vida: un operario que camina atrás
k.walker({ toon: { shirt: 0x8a8f99, hair: 0x23262d, detail: ['belt'] }, cx: 0, z: -2.35, speed: 0.7, off: 3, dir: 1, span: 10 });

// personajes del hangar: mecánico (naranja) y jefe (verde)
const mec = makeToon({ shirt: 0xf08a24, hair: 0x2b2118, hat: { type: 'kepi', color: 0xd9701a }, detail: ['belt', 'collar'], trim: 0xffffff }); scene.add(mec.root);
const boss = makeToon({ shirt: 0x2f6b4f, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'tie', 'buttons'] }); scene.add(boss.root);

// partículas de la explicación (adentro de la rueda): O2 rojos, N2 azules, gotitas, vapor, llamitas
const o2s = Array.from({ length: 6 }, () => k.glyph("O2", "#ff6a5a", 0.1));
const n2s = Array.from({ length: 7 }, () => k.glyph("N2", "#8fd0ff", 0.1));
const drops = Array.from({ length: 6 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), flat(0x5fb6f0)), 0.008); m.scale.y = 1.35; m.visible = false; scene.add(m); return m; });
const vapor = makeSmoke(8, 0xffffff, 0.035, 0.85);
const tireFire = makeFire(6, 0.075);
const potSteam = makeSmoke(10, 0xc9d3de, 0.075, 0.9);
const n2flow = Array.from({ length: 4 }, () => k.glyph('N2', '#8fd0ff', 0.13));

// =====================================================================================
// PISTA (x = 40): el avión
// =====================================================================================
surface(scene, tex.grass({}, 30, 8), 140, 26, SX + 30, 0.001, -2, true);
k.plane(scene, 0x50555f, 140, 5.2, SX + 30, 0.004, 0.9, true);
for (let i = 0; i < 40; i++) k.plane(scene, 0xffffff, 1.2, 0.12, SX - 30 + i * 3.4, 0.006, 0.0, true);
for (const z of [-1.6, 3.4]) k.plane(scene, 0xf4f1e8, 140, 0.08, SX + 30, 0.006, z, true);
hills(scene, SX + 10, -14, [[-14, 6, 0xa9d3a2], [-2, 7, 0x97c88f], [12, 6.5, 0xa9d3a2], [30, 7, 0x97c88f], [48, 6, 0xa9d3a2]]);
for (const [x, y, s] of [[-6, 6.5, 1.1], [2, 8, 0.9], [9, 6.8, 1], [18, 7.6, 1.2], [27, 9, 1], [36, 8.2, 1.1], [46, 10, 1], [55, 9.4, 1.2]]) k.cloud(SX + x, y, -12, s);
for (let i = 0; i < 12; i++) k.tree(SX - 8 + i * 6.3, -5.5 - (i % 3) * 0.8, { h: 2 + (i % 2) * 0.6, leaf: i % 2 ? 0x5fae4d : 0x4f9a45 });
{ const tw = new THREE.Group(); tw.position.set(SX - 6, 0, -7); scene.add(tw); block(tw, 0xe6e1d3, -0.35, 0.35, 0, 3.4, 0.35, -0.35, 0.02); block(tw, 0x2b4a7a, -0.6, 0.6, 3.4, 4.0, 0.6, -0.6, 0.02); block(tw, 0x23262d, -0.65, 0.65, 4.0, 4.1, 0.65, -0.65, 0.014); }
k.birds([[SX + 4, 6.5, 0], [SX + 12, 7.3, 5], [SX + 30, 6.8, 9]], -9);
// avión de caricatura (fuselaje en x, mira hacia +x)
const plane = new THREE.Group(); scene.add(plane);
const FY = 1.85;                                   // altura del centro del fuselaje con el tren abajo
{ const fus = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.72, 7.2, 10, 24), flat(0xf4f1e8)), 0.03); fus.rotation.z = PI / 2; fus.position.y = FY; plane.add(fus);
  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.722, 7.2, 10, 24, ), flat(0xb9c4d0)); belly.rotation.z = PI / 2; belly.position.y = FY - 0.02; belly.scale.set(1, 1, 1); plane.add(belly); belly.visible = false;
  k.plane(plane, 0x2f6fb8, 7.4, 0.13, 0, FY - 0.12, 0.712); k.plane(plane, 0xd6402e, 7.4, 0.05, 0, FY - 0.24, 0.7);
  for (let i = 0; i < 16; i++) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.075, 14), basic(0x2b4a7a)); w.position.set(-3.0 + i * 0.4, FY + 0.12, 0.705); plane.add(w); }
  const cw = k.poly(plane, [[3.55, FY + 0.2], [3.95, FY + 0.12], [3.9, FY + 0.34], [3.55, FY + 0.38]], 0x2b4a7a, 0.03); cw.position.z = 0.55;
  const door = k.poly(plane, [[2.9, FY - 0.3], [3.15, FY - 0.3], [3.15, FY + 0.35], [2.9, FY + 0.35]], 0xe6e1d3, 0.025); door.position.z = 0.715;
  const fin = k.poly(plane, [[-3.2, FY + 0.5], [-4.3, FY + 2.0], [-4.75, FY + 2.0], [-4.3, FY + 0.5]], 0xd6402e, 0.04); fin.position.z = 0.02;
  block(plane, 0xd9dde3, -4.6, -3.7, FY + 0.15, FY + 0.25, 1.5, -1.5, 0.016);
  block(plane, 0xd9dde3, -0.6, 1.0, FY - 0.42, FY - 0.3, 2.05, -2.05, 0.018);                           // ala
  for (const z of [1.6, -1.6]) { const en = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 1.2, 20), flat(0xb9c4d0)), 0.02); en.rotation.z = PI / 2; en.position.set(0.85, FY - 0.72, z); plane.add(en);
    const intake = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), INK); intake.rotation.y = PI / 2; intake.position.set(1.46, FY - 0.72, z); plane.add(intake);
    block(plane, 0xd9dde3, 0.4, 0.9, FY - 0.5, FY - 0.38, z + 0.05, z - 0.05, 0.01); } }
const GZ = 1.15, GR = 0.3;
const gear = new THREE.Group(); gear.position.set(0.25, FY - 0.6, GZ); plane.add(gear);        // pivote arriba
{ const strut = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, FY - 0.6 - GR, 12), flat(0xb9bec8)), 0.012); strut.position.y = -(FY - 0.6 - GR) / 2; gear.add(strut);
  block(gear, 0x7d8590, -0.08, 0.08, -(FY - 0.6 - GR) - 0.04, -(FY - 0.6 - GR) + 0.04, 0.19, -0.19, 0.01); }
const gWheelB = makeTire(gear, GR); gWheelB.g.position.set(0, -(FY - 0.6 - GR), -0.22);
const gWheel = makeTire(gear, GR); gWheel.g.position.set(0, -(FY - 0.6 - GR), 0.22);
const noseG = new THREE.Group(); noseG.position.set(3.3, FY - 0.6, 0); plane.add(noseG);
{ const s = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, FY - 0.6 - 0.2, 10), flat(0xb9bec8)), 0.01); s.position.y = -(FY - 0.6 - 0.2) / 2; noseG.add(s); }
const noseW = makeTire(noseG, 0.2); noseW.g.position.set(0, -(FY - 0.6 - 0.2), 0.12);
const thermo = new THREE.Group(); scene.add(thermo);
const thermoFill = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.62), basic(0xe0302a));
{ const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.62, 6, 16), flat(0xffffff)), 0.012); thermo.add(body);
  const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.1, 18), basic(0xe0302a)); bulb.position.set(0, -0.36, 0.075); thermo.add(bulb);
  thermoFill.geometry.translate(0, 0.31, 0); thermoFill.position.set(0, -0.33, 0.072); thermo.add(thermoFill);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.012), INK); m.position.set(0.05, -0.25 + i * 0.11, 0.073); thermo.add(m); } }
const degSign = k.sign('400 °C', 0.4, 0.14, { bg: '#ffd23a' }); thermo.add(degSign); degSign.position.set(0, 0.52, 0.02);
const brakeSmoke = makeSmoke(12, 0x9aa0a8, 0.07, 0.7);
const heatW = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.14), new THREE.MeshBasicMaterial({ color: 0xffd0a0, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const sparks = Array.from({ length: 4 }, () => k.glyph('✦', '#fff1a8', 0.22));
const puffLand = k.puffs(5), puffTake = k.puffs(5);

// =====================================================================================
// BODEGA (x = 200): el hueco del tren, por dentro, en vuelo
// =====================================================================================
surface(scene, tex.tiles({ base: '#7d8590', line: '#5d6470', n: 3, seed: 2 }, 6, 2), 6, 3.2, BX, 1.4, -1.6);
surface(scene, tex.tiles({ base: '#6c7480', line: '#4f5662', n: 3, seed: 3 }, 2, 2), 3.2, 3.2, BX - 2.2, 1.4, -0.2).rotation.y = PI / 2;
surface(scene, tex.tiles({ base: '#6c7480', line: '#4f5662', n: 3, seed: 4 }, 2, 2), 3.2, 3.2, BX + 2.2, 1.4, -0.2).rotation.y = -PI / 2;
surface(scene, tex.tiles({ base: '#5d6470', line: '#454b56', n: 2, seed: 5 }, 4, 2), 4.4, 3.2, BX, 0.001, 0, true);
k.plane(scene, 0x4f5662, 4.4, 3.2, BX, 2.95, 0).rotation.x = PI / 2;
for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.CircleGeometry(0.03, 8), INK); r.position.set(BX - 1.8 + i * 0.6, 0.5, -1.59); scene.add(r); const r2 = r.clone(); r2.position.y = 2.6; scene.add(r2); }
// ranura de luz de las compuertas (afuera, cielo que pasa)
const slit = k.plane(scene, 0xbfe6f7, 3.6, 0.08, BX, 0.01, 1.1, true);
// caños: combustible (amarillo) e hidráulico (rojo)
const pipeY = 2.05, pipeZ = -1.35;
const pipeL = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.9, 14), flat(0xe0b030)), 0.012); pipeL.rotation.z = PI / 2; pipeL.position.set(BX - 1.15, pipeY, pipeZ); scene.add(pipeL);
const pipeR = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.9, 14), flat(0xe0b030)), 0.012); pipeR.rotation.z = PI / 2; pipeR.position.set(BX + 0.85, pipeY, pipeZ); scene.add(pipeR);
const hyd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 4, 14), flat(0xc8443a)), 0.012); hyd.rotation.z = PI / 2; hyd.position.set(BX, 2.4, -1.4); scene.add(hyd);
for (const x of [-1.6, -0.6, 0.6, 1.6]) block(scene, 0x3a3f4a, BX + x - 0.04, BX + x + 0.04, 2.0, 2.5, -1.3, -1.55, 0.008);
// reloj
const clock = new THREE.Group(); clock.position.set(BX + 1.0, 1.75, -1.55); scene.add(clock);
const clockHand = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.17), basic(0xe0302a)); clockHand.geometry.translate(0, 0.07, 0);
{ const d = new THREE.Mesh(new THREE.CircleGeometry(0.24, 28), INK); clock.add(d); const f = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28), basic(0xffffff)); f.position.z = 0.002; clock.add(f);
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.045), INK); m.position.set(Math.sin(i * PI / 6) * 0.16, Math.cos(i * PI / 6) * 0.16, 0.004); m.rotation.z = -i * PI / 6; clock.add(m); }
  clockHand.position.z = 0.006; clock.add(clockHand); }
const minSign = k.sign('+15 MIN', 0.46, 0.15, { bg: '#ffd23a' }); minSign.position.set(BX + 1.0, 1.36, -1.54); scene.add(minSign);
// la rueda guardada (de lado, al rojo) con su brazo
const bayTire = makeTire(scene, 0.62); bayTire.g.position.set(BX - 0.15, 1.0, -0.3);
{ const arm = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 12), flat(0xb9bec8)), 0.012); arm.rotation.z = -0.9; arm.position.set(BX - 0.85, 1.55, -0.55); scene.add(arm); }
const airTag = new THREE.Group(); scene.add(airTag);
{ const card = k.sign('AIRE', 0.36, 0.17, { bg: '#ffffff', fg: '#d6302a' }); card.position.set(0, -0.12, 0); airTag.add(card); k.stroke(airTag, [[0, 0], [0, -0.035]], 0.012, false, 0.001); }
const shards = Array.from({ length: 9 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.05), flat(TIRE_C)), 0.008); m.visible = false; m.userData = { a: i / 9 * PI * 2 + 0.3, sp: 1.4 + (i % 3) * 0.4, rs: 6 + i }; scene.add(m); return m; });
const fuelDrops = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), basic(0xf0c040)); m.visible = false; m.userData = { vx: ((i * 7) % 5 - 2) * 0.12, vy: 0.2 + (i % 3) * 0.15 }; scene.add(m); return m; });
const baySmoke = makeSmoke(16, 0x6c707a, 0.16, 0.8);
const bayFire = makeFire(7, 0.3);
const bayGlow = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), new THREE.MeshBasicMaterial({ color: 0xff6a2a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); bayGlow.position.set(BX, 0.9, -1.5); scene.add(bayGlow);
const puffBurst = k.puffs(6), puffBurst2 = k.puffs(6);

// =====================================================================================
// CABINA (x = 240): vista desde el tablero hacia los pilotos
// =====================================================================================
surface(scene, tex.tiles({ base: '#b9b2a2', line: '#9a937f', n: 4, seed: 6 }, 4, 2), 4, 3, CX, 1.5, -1.2);
k.plane(scene, 0x5d6772, 4, 3, CX, 0.001, 0.2, true);
for (const sd of [-1, 1]) { const w = surface(scene, tex.tiles({ base: '#c9c2b2', line: '#a9a28f', n: 3, seed: 7 }, 2, 2), 3, 3, CX + sd * 1.75, 1.5, 0.3); w.rotation.y = -sd * PI / 2; }
const sideWin = []; for (const sd of [-1, 1]) { const g = new THREE.Group(); g.position.set(CX + sd * 1.72, 1.75, -0.4); g.rotation.y = -sd * PI / 2; scene.add(g);
  const sky = picture(g, 0.9, 0.62, 0, 0, 0, (q, W, H) => { const gr = q.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5fb0ea'); gr.addColorStop(1, '#d8f0fb'); q.fillStyle = gr; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 16; q.strokeRect(8, 8, W - 16, H - 16); }, 256);
  const cl = new THREE.Group(); g.add(cl); for (let i = 0; i < 2; i++) { const cc = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), basic(0xffffff)); cc.position.set(i * 0.16, 0, 0.004); cl.add(cc); } sideWin.push(cl); }
// puerta de la cabina y panel de arriba con luces de alarma
block(scene, 0x8f8676, CX - 0.35, CX + 0.35, 0, 2.0, -1.12, -1.18, 0.014); { const kn = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), INK); kn.position.set(CX + 0.25, 1.0, -1.11); scene.add(kn); }
block(scene, 0x3a3f4a, CX - 1.5, CX + 1.5, 2.25, 2.55, -0.2, -1.15, 0.016);
const alarms = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.045, 12), new THREE.MeshBasicMaterial({ color: 0x5a1a1a })); m.position.set(CX - 1.2 + i * 0.34, 2.4, -0.19); scene.add(m); return m; });
// tablero (adelante, abajo de cuadro) y timones
block(scene, 0x2b2f3a, CX - 1.6, CX + 1.6, 0, 0.92, 1.05, 0.6, 0.018);
const panelL = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshBasicMaterial({ color: 0x3a7a4a })); m.position.set(CX - 1.35 + i * 0.3, 0.78, 1.06); scene.add(m); return m; });
const yokes = [-0.45, 0.45].map(dx => { const g = new THREE.Group(); g.position.set(CX + dx, 0.85, 0.58); scene.add(g);
  const col = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 10), flat(0x3a3f4a)), 0.008); col.rotation.x = PI / 2 - 0.5; col.position.set(0, 0.08, -0.12); g.add(col);
  const wh = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 8, 24, PI * 1.3), flat(0x23262d)), 0.008); wh.rotation.z = -0.15 * PI - PI * 0.35 + PI; wh.position.set(0, 0.2, -0.28); g.add(wh);
  return g; });
const pilots = [-0.45, 0.45].map((dx, i) => { const p = makeToon({ shirt: 0xf4f1e8, hair: i ? 0x6b4a2a : 0x2b2118, hat: { type: 'kepi', color: 0x1b2440 }, mustache: !i, detail: ['tie', 'collar', 'buttons'] }); scene.add(p.root); return p; });
const cabSmoke = makeSmoke(14, 0x8a8f99, 0.14, 0.55);

// ---------- signos ----------
const qMec = k.glyph('?', '#ffd23a', 0.36), bangMec = k.glyph('!', '#ffd23a', 0.36), bangBoss = k.glyph('!', '#ffd23a', 0.36), okMark = k.glyph('✓', '#59c36a', 0.4);
const bangP = [k.glyph('!', '#ffd23a', 0.3), k.glyph('!', '#ffd23a', 0.3)];
const haha = [k.glyph('JA', '#ffffff', 0.24), k.glyph('JA', '#ffffff', 0.24)];
const sweat = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.008); sweat.scale.y = 1.4; scene.add(sweat); sweat.visible = false;

// =====================================================================================
// posar todo
// =====================================================================================
const HANG_ON = t => t < c[3] || (t >= c[10] - 0.02);
// avión: dónde está
const LAND0 = c[3], TO0 = c[5] + 0.12;
function PX(t) {
  if (t < c[5]) return SX - 9 + 9 * (1 - (1 - lin(t, LAND0 - 0.2, discosT - 0.3)) ** 2.2);
  if (t < c[6]) return SX + 16 * lin(t, TO0, c[6]) ** 2;
  return SX + 16 + 9.4 * (t - c[6]);
}
function PY(t) { if (t < c[5]) return 0.9 * (1 - prog(t, LAND0 - 0.2, aterrT + 0.35)); if (t < c[6]) return 0; return 0.9 * (t - c[6]) ** 1.25; }
const PITCH = t => t < c[5] ? 0.06 * (1 - prog(t, aterrT, aterrT + 0.6)) : t < c[6] - 0.3 ? 0 : 0.12 * prog(t, c[6] - 0.3, c[6] + 0.6);
// freno: calor
const heatL = t => t < c[5] ? prog(t, calorT - 0.4, calorT + 0.3) * (1 - 0.15 * prog(t, pegT, c[5])) + 0.25 * prog(t, cuatroT, gradosT) : 0;
const heatS = t => t < c[5] ? heatL(t) : Math.min(1.25, 0.25 + prog(t, frenoT - 0.2, trabT + 0.3) * 1.0);

function poseHangar(t) {
  const on = HANG_ON(t);
  [mec.root, boss.root].forEach(r => { r.visible = on; });
  if (!on) { o2s.concat(n2s).concat(n2flow).forEach(m => { m.visible = false; }); drops.forEach(m => { m.visible = false; }); vapor.hide(); potSteam.hide(); tireFire.set(t, 0, [[0, 0, 0]]); sweat.visible = false; return; }
  const expl = t >= c[10] - 0.02, end = t >= c[13] - 0.05, loop = t >= c[14] - 0.05;
  // inflado: aguja
  const fill = expl ? (t < presT ? 0.62 : t < elNT ? 0.62 + 0.36 * prog(t, presT, dispT + 0.3) : 0.62 + 0.36 * (1 - prog(t, elNT, noAlimT + 0.4))) : 0.15 + 0.5 * prog(t, 0, seisT + 0.8) + 0.03 * Math.sin(t * 9);
  gauge.set(fill + (expl && t > dispT && t < elNT ? 0.02 * Math.sin(t * 40) : 0));
  // x-ray de la rueda en la explicación
  const xr = expl && !end ? prog(t, c[10], c[10] + 0.4) : 0;
  const gomaHot = expl && t < noAlimT + 0.3 ? prog(t, gomaT - 0.2, gomaT + 0.3) * (1 - prog(t, noAlimT, noAlimT + 0.5)) : 0;
  bigTire.set(t, { heat: 0, goma: gomaHot, op: 1 });
  const bulge = expl ? 1 + 0.05 * win(t, dispT - 0.1, ollaT, 0.2) * (0.5 + 0.5 * Math.sin(t * 18)) : 1;
  bigTire.g.scale.setScalar(bulge);
  // partículas dentro de la rueda
  const ring = (i, n, rr, sp, out) => { const a = t * sp + i / n * PI * 2; return out.set(WH.x + Math.cos(a) * rr, WH.y + Math.sin(a) * rr, 0.22); };
  const o2k = expl ? win(t, oxiT - 0.3, noAlimT + 0.4, 0.25) * (1 - prog(t, elNT, noAlimT + 0.2)) : 0;
  o2s.forEach((m, i) => { ring(i, 6, RR * (0.72 + 0.08 * Math.sin(t * 3 + i)), 0.7, T.a); k.glyphAt(m, T.a, 0, 0, o2k * xr, 0.2 * Math.sin(t * 4 + i)); });
  const n2k = expl ? prog(t, elNT - 0.1, noAlimT) * (end ? 0 : 1) : 0;
  n2s.forEach((m, i) => { ring(i, 7, RR * (0.74 + 0.07 * Math.sin(t * 2.6 + i)), 0.55, T.a); k.glyphAt(m, T.a, 0, 0, n2k * xr, 0.15 * Math.sin(t * 3 + i)); });
  const fireK = expl ? (prog(t, gomaT - 0.1, gomaT + 0.4) * 0.6 + 0.5 * prog(t, alimT, alimT + 0.4)) * (1 - prog(t, noAlimT - 0.1, noAlimT + 0.5)) : 0;
  const fp = [0, 1, 2, 3, 4, 5].map(i => { const a = -PI / 2 + (i - 2.5) * 0.42; return [WH.x + Math.cos(a) * RR * 0.6, WH.y + Math.sin(a) * RR * 0.62, 0.17]; });
  tireFire.set(t, fireK * xr, fp);
  const dropK = expl ? win(t, humT - 0.3, secoT + 0.3, 0.2) * (1 - prog(t, secoT - 0.1, secoT + 0.3)) : 0;
  drops.forEach((m, i) => { const a = -PI / 2 + (i - 2.5) * 0.3, boil = prog(t, vaporT - 0.1, vaporT + 0.5); m.visible = dropK * xr > 0.02 && boil < 0.95; if (!m.visible) return;
    m.position.set(WH.x + Math.cos(a) * RR * 0.8, WH.y + Math.sin(a) * RR * 0.8 + 0.02 * Math.sin(t * 6 + i), 0.24); m.scale.set(1 - boil, 1.35 * (1 - boil), 1 - boil); });
  if (expl && t > vaporT - 0.1 && t < ollaT) vapor.run(t, vaporT - 0.1, ollaT - 0.4, (tb, o) => o.set(WH.x + 0.25 * Math.sin(tb * 7), WH.y - RR * 0.75, 0.24), { life: 1.0, rise: 0.75, grow: 1.6, spread: 0.3 }); else vapor.hide();
  // la olla
  const ollaK = expl && t > ollaT - 0.6 && t < c[12] + 0.4;
  coil.material.color.set(ollaK ? 0xff5a2a : 0x7a3a2a);
  weight.rotation.z = ollaK ? 0.35 * Math.sin(t * 30) : 0; weight.position.y = 0.11 + (ollaK ? 0.025 * Math.abs(Math.sin(t * 22)) : 0);
  lid.position.y = 0.32 + (ollaK ? 0.012 * Math.abs(Math.sin(t * 27)) : 0);
  if (ollaK) potSteam.run(t, ollaT - 0.6, c[12] + 0.2, (tb, o) => o.set(OL.x, 1.42, OL.z), { life: 0.9, rise: 0.9, grow: 2.4, spread: 0.35 }); else potSteam.hide();
  // N2 que viaja por la manguera
  const hoseFlow = expl && t > elNT - 0.3 && t < noAlimT + 0.6 || t < seisT + 1.2 || loop;
  const curve = hose.userData.curve || (hose.userData.curve = new THREE.CatmullRomCurve3([V(TK.x, 2.06, TK.z + 0.02), V(0.8, 1.95, -0.4), V(0.55, 1.55, 0.0), V(0.2, 1.22, 0.2), V(VALVE.x, VALVE.y + 0.1, VALVE.z + 0.02)]));
  n2flow.forEach((m, i) => { const u = (t * 0.7 + i / 4) % 1; curve.getPoint(u, T.b); T.b.z += 0.06; k.glyphAt(m, T.b, 0, 0.06, hoseFlow ? Math.sin(PI * u) * 0.9 : 0, 0); });
  psiCar.visible = t < c[3];
  // norma y cruz
  const ns = popIn(t, obligNT - 0.25, END + 2); normSheet.visible = ns > 0.01; normSheet.scale.setScalar(Math.max(ns, 0.001));
  const st = back(lin(t, obligT + 0.15, obligT + 0.4)); stamp.visible = t > obligT + 0.15; stamp.scale.setScalar(Math.max(0.001, 1.6 - 0.6 * st));
  const sv = popIn(t, c[1] + 0.3, c[2] - 0.05) + popIn(t, gratisT - 0.6, c[3] + 0.2) + (loop ? 1 : 0); airSign.visible = sv > 0.01; airSign.scale.setScalar(Math.max(sv, 0.001));
  const cx = back(lin(t, gratis14T - 0.1, gratis14T + 0.2)); airCross.visible = loop && t > gratis14T - 0.1; airCross.scale.setScalar(Math.max(cx, 0.001));

  // ---------- mecánico ----------
  const MX = -0.36, MZ = 0.28;
  let pm;
  const inflating = !expl || loop;
  const valveHand = T.hm.set(VALVE.x - 0.02, VALVE.y + 0.08, VALVE.z + 0.05);
  if (!expl) {
    const doubt = win(t, equivT - 0.1, c[2] + 0.4, 0.25);
    pm = { x: MX, z: MZ, face: lerp(0.55, 0.25, doubt), crouch: 0.15, squash: breathe(t) * settle(t, 0.05, 0.06),
      look: t < c[1] ? V(WH.x, WH.y + 0.1, 1.5) : t < c[2] ? V(MX + 1.5 * Math.sin(t * 2.2), 1.3, 3) : V(2.2, 1.4, 1.5),
      handR: valveHand.clone(), wR: 1 - doubt * 0.85,
      handL: t > nitro0T - 0.4 && t < c[1] + 0.2 ? V(MX + 0.38, 1.05 + 0.03 * Math.sin(t * 9), 0.35) : V(MX + 0.25, 0.85 + 0.04 * Math.sin(t * 7), 0.42), wL: 1,
      tilt: 0.12 * doubt * Math.sin(t * 3),
      ...moodAt(t, [[0, 'effort'], [seisT + 0.5, 'happy'], [equivT - 0.1, 'worried'], [jefeT, 'neutral'], [gastarT, 'sly']]) };
  } else if (!loop) {
    const walkBack = t < c[10] + 0.6;
    pm = { x: MX, z: MZ, face: 0.45, squash: breathe(t), look: t < c[11] ? V(WH.x, WH.y, 1.5) : t < c[12] ? V(OL.x, 1.2, 1) : t < c[13] ? V(TK.x, 1.2, 1) : V(1.4, 1.35, 2),
      handR: t < c[13] ? V(MX + 0.48, 1.05 + 0.05 * Math.sin(t * 6), 0.45) : null, wR: t < c[13] ? 0.9 : 0, mood: 'neutral',
      ...(t >= c[13] ? moodAt(t, [[0, 'worried'], [obligT, 'neutral']]) : moodAt(t, [[0, 'neutral'], [alimT, 'worried'], [c[11], 'neutral'], [elNT, 'happy']])) };
    if (t >= c[13]) { pm.lean = 0.12 * prog(t, c[13], c[13] + 0.5) * (1 - prog(t, obligT - 0.3, obligT)); pm.look = t < obligT - 0.3 ? V(MX + 0.6, 0.5, 2) : V(-0.4, 1.8, -2.9); }
    if (walkBack) pm.crouch = 0.15 * (1 - prog(t, c[10], c[10] + 0.4));
  } else {
    pm = { x: MX, z: MZ, face: 0.55, crouch: 0.15, squash: breathe(t), look: t < gratis14T - 0.2 ? V(WH.x, WH.y + 0.1, 1.5) : V(1.5, 1.4, 2.5), handR: valveHand.clone(), wR: 1,
      handL: V(MX + 0.25, 0.85 + 0.04 * Math.sin(t * 7), 0.42), wL: 1, ...moodAt(t, [[0, 'effort'], [gratis14T, 'happy']]) };
  }
  if (pm.handL === undefined && pm.handR !== null) { pm.handL = talk(t, MX, MZ, -1); pm.wL = 0.8; }
  mec.pose(alive({ blink: blinkAt(t, 0.2), ...pm }, t, 0.4)); mec.head.getWorldPosition(T.hm);
  // ---------- jefe ----------
  const BXh = 2.5, BZ = 0.3;
  let pb;
  const laugh = win(t, burlaT - 0.1, aterrT, 0.15);
  if (!expl) {
    pb = { x: BXh, z: BZ, face: -0.45, squash: breathe(t, 1) * (1 - 0.05 * laugh * Math.abs(Math.sin(t * 14))), y: hop(t, burlaT, 0.08),
      look: t < jefeT ? V(BXh - 0.3, 1.45, 4) : t < gratisT - 0.3 ? V(BXh - 0.3, 1.45, 4) : V(CP.x, 1.7, 0),
      handR: t > gratisT - 0.5 ? V(BXh + 0.42, 1.55, 0.05) : V(BXh + 0.3, 1.0 + 0.05 * Math.sin(t * 12), 0.42), wR: t > gratisT - 0.5 ? back(lin(t, gratisT - 0.5, gratisT - 0.2)) : laugh,
      handL: V(BXh - 0.25, 0.82 + 0.03 * Math.abs(Math.sin(t * 12)), 0.35), wL: laugh, lean: -0.1 * laugh,
      ...moodAt(t, [[0, 'neutral'], [burlaT - 0.15, 'happy'], [gratisT, 'sly']]) };
  } else {
    const BX2 = 2.0, BZ2 = 0.62;
    const walkIn = !loop && t < c[10] + 1.0;
    pb = walkIn ? { ...go(t, c[10] + 0.05, c[10] + 0.9, BXh, BX2), z: lerp(BZ, BZ2, prog(t, c[10] + 0.05, c[10] + 0.9)), mood: 'neutral' }
      : { x: BX2, z: BZ2, face: -0.5, squash: breathe(t, 1), look: t < alimT - 0.2 ? V(WH.x, WH.y, 1) : t < c[11] ? V(BX2 - 0.4, 1.45, 3.5) : t < c[12] ? V(OL.x, 1.2, 1) : t < c[13] ? V(WH.x, WH.y, 1) : (loop ? V(MX, 1.2, 2) : V(BX2 - 0.4, 0.5, 2)),
        y: loop ? hop(t, entraT - 0.1, 0.08) : 0,
        lean: !loop && t >= c[13] ? 0.18 * prog(t, c[13], c[13] + 0.5) * (1 - prog(t, obligT - 0.2, obligT + 0.2)) : 0,
        handR: loop ? V(BX2 + 0.15, 1.55, 0.95) : null, wR: loop ? back(lin(t, entraT - 0.3, entraT)) : 0,
        ...(loop ? moodAt(t, [[0, 'neutral'], [entraT - 0.2, 'happy']]) : t >= c[13] ? moodAt(t, [[0, 'worried'], [obligT, 'neutral']]) : moodAt(t, [[0, 'neutral'], [alimT - 0.1, 'surprised'], [c[11], 'worried'], [noAlimT, 'surprised'], [secoT, 'neutral']])) };
    if (!walkIn && !pb.handR) { pb.handL = V(BX2 - 0.3, 1.0 + 0.04 * Math.sin(t * 5), BZ2 + 0.3); pb.wL = t >= c[13] && t < obligT ? 0 : 0.6; }
  }
  boss.pose(alive({ blink: blinkAt(t, 1.1), ...pb }, t, 2.2)); boss.head.getWorldPosition(T.hb);
  // signos
  k.glyphAt(qMec, T.hm, 0.4, 0.2, popIn(t, equivT, caerT + 0.2), 0.15 * Math.sin(t * 6));
  k.glyphAt(bangMec, T.hm, 0.4, 0.2, popIn(t, caerT + 0.2, c[2] + 0.2), 0.1 * Math.sin(t * 8));
  k.glyphAt(bangBoss, T.hb, -0.42, 0.18, expl && !loop ? popIn(t, alimT, alimT + 1.4) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(okMark, T.hm, 0.42, 0.18, popIn(t, secoT - 0.1, c[13]), 0.1 * Math.sin(t * 5));
  haha.forEach((m, i) => { const u = ((t - burlaT) * 1.2 + i * 0.5) % 1; k.glyphAt(m, T.hb, -0.42 - 0.1 * i, 0.05 + 0.3 * u, t > burlaT - 0.1 && t < gastarT - 0.15 ? Math.sin(PI * u) : 0, 0.2 * (i ? 1 : -1)); });
  const sw = t > caerT - 0.1 && t < c[2] + 0.1; sweat.visible = sw; if (sw) { const u = (t * 1.4) % 1; sweat.position.set(T.hm.x + 0.3, T.hm.y + 0.15 - 0.35 * u, T.hm.z + 0.2); }
}

function posePista(t) {
  const on = t >= c[3] - 0.05 && t < c[7] + 0.05;
  plane.visible = on; thermo.visible = false; heatW.forEach(m => { m.visible = false; }); sparks.forEach(m => { m.visible = false; });
  if (!on) { brakeSmoke.hide(); return; }
  const x = PX(t), y = PY(t);
  plane.position.set(x, y, 0); plane.rotation.z = PITCH(t);
  // ruedas: giran según el avance (la trabada casi no gira en el despegue)
  const roll = (x - SX) / GR;
  gWheelB.spin.rotation.z = -roll; noseW.spin.rotation.z = -(x - SX) / 0.2;
  const stuck = t >= c[5] ? -(SX / GR) * 0 - (PX(Math.min(t, frenoT)) - SX) / GR - 0.08 * Math.sin(t * 30) * win(t, frenoT, c[6], 0.2) : -roll;
  gWheel.spin.rotation.z = stuck;
  const hl = t < c[5] ? heatL(t) : heatS(t);
  gWheel.set(t, { heat: hl, goma: 0.6 * clamp01(hl - 0.5) });
  gWheelB.set(t, { heat: t < c[5] ? hl * 0.9 : 0.1 });
  // tren que se pliega
  const fold = prog(t, recT - 0.3, panzaT + 0.4);
  gear.rotation.x = -1.5 * fold; noseG.rotation.z = 1.4 * fold; gear.visible = fold < 0.97; noseG.visible = fold < 0.97;
  // termómetro junto a la rueda (cuando el avión está quieto)
  if (t > discosT - 0.4 && t < c[5]) {
    const kk = popIn(t, discosT - 0.4, c[5]); thermo.visible = true;
    thermo.position.set(SX + 0.75, 0.5 + 0.03 * Math.sin(t * 3), 2.05); thermo.scale.setScalar(Math.max(kk, 0.001));
    degSign.scale.setScalar(Math.max(popIn(t, cuatroT - 0.1, c[5] + 1), 0.001));
    thermoFill.scale.y = Math.max(0.05, 0.15 + 0.85 * prog(t, cuatroT - 0.3, gradosT + 0.2));
  }
  gWheel.g.getWorldPosition(T.c);
  heatW.forEach((m, i) => { const on2 = hl > 0.5; m.visible = on2; if (!on2) return; const u = (t * 1.3 + i / 3) % 1; m.position.set(T.c.x - 0.15 + i * 0.15 + 0.03 * Math.sin(t * 12 + i), T.c.y + 0.25 + 0.35 * u, T.c.z + 0.1); m.material.opacity = 0.6 * Math.sin(PI * u); m.rotation.z = 0.25 * Math.sin(t * 10 + i * 2); });
  sparks.forEach((m, i) => { const kk = popIn(t, aterrT + 0.3, aterrT + 1.4) * (0.6 + 0.4 * Math.sin(t * 20 + i)); k.glyphAt(m, T.c, [-0.4, 0.35, -0.25, 0.45][i], [-0.15, -0.1, 0.0, 0.05][i] - 0.1, Math.max(kk, 0), t * 3 + i); });
  // humo del freno trabado (rastro que queda atrás)
  if (t > frenoT && t < c[7]) brakeSmoke.run(t, frenoT, c[6] + 0.6, (tb, o) => { o.set(PX(tb) + 0.25, PY(tb) + 0.15 + GR, GZ + 0.25); }, { life: 1.4, rise: 0.6, grow: 3, spread: 0.3 }); else brakeSmoke.hide();
  puffLand(t, aterrT + 0.1, x + 0.1, GZ + 0.2, -1, 0.1); puffTake(t, TO0 + 0.3, x - 0.2, GZ + 0.2, -1, 0.1);
}

function poseBodega(t) {
  const on = t >= c[7] - 0.05 && t < c[9] + 0.05;
  if (!on) { baySmoke.hide(); bayFire.set(t, 0, [[0, 0, 0]]); shards.forEach(m => { m.visible = false; }); fuelDrops.forEach(m => { m.visible = false; }); airTag.visible = false; return; }
  const burst = t >= revT;
  bayTire.g.visible = !burst || t < revT + 0.08;
  bayTire.set(t, { heat: 1.05, goma: 0.5 + 0.3 * prog(t, quinceT, revT) });
  bayTire.g.scale.setScalar(1 + 0.04 * prog(t, quinceT, revT) * Math.sin(t * 30));
  bayTire.g.position.y = 1.0 + 0.01 * Math.sin(t * 25);
  airTag.visible = !burst; airTag.position.set(BX - 0.15 - 0.25, 1.0 + 0.27, 0.05); airTag.rotation.z = 0.12 * Math.sin(t * 3);
  const sc = back(lin(t, aireT - 0.25, aireT + 0.1)); airTag.scale.setScalar(t < aireT - 0.25 ? 1 : 1 + 0.25 * Math.max(0, Math.sin(PI * lin(t, aireT - 0.25, aireT + 0.4))));
  clockHand.rotation.z = -prog(t, quinceT - 0.2, revT - 0.2) * PI * 2 * 2.5;
  const ms = popIn(t, quinceT - 0.1, c[9] + 1); minSign.scale.setScalar(Math.max(ms, 0.001)); minSign.visible = ms > 0.01;
  shards.forEach((m, i) => { const u = t - revT, d = m.userData; m.visible = u > 0 && u < 1.2; if (!m.visible) return;
    m.position.set(BX - 0.15 + Math.cos(d.a) * d.sp * u, 1.0 + Math.sin(d.a) * d.sp * u - 2.2 * u * u, 0.3 + 0.4 * u); m.rotation.set(u * d.rs, u * d.rs * 0.7, 0); });
  puffBurst(t, revT, BX - 0.6, 0.2, -1, 0.9); puffBurst2(t, revT + 0.05, BX + 0.3, 0.2, 1, 1.1);
  // caño roto: se dobla y gotea
  const brk = prog(t, rompT - 0.1, rompT + 0.25);
  pipeL.rotation.z = PI / 2 - 0.25 * brk; pipeL.position.y = pipeY - 0.12 * brk; pipeR.rotation.z = PI / 2 + 0.2 * brk; pipeR.position.y = pipeY - 0.1 * brk;
  fuelDrops.forEach((m, i) => { const u = ((t - rompT) * 1.4 + i / 10) % 1, d = m.userData; m.visible = t > rompT && t < c[9] + 0.1; if (!m.visible) return;
    m.position.set(BX - 0.18 + d.vx * u, pipeY - 0.1 - (0.3 + 1.5 * u * u), pipeZ + 0.1); });
  const fk = prog(t, incT - 0.5, incT + 0.6);
  bayFire.set(t, fk, [[BX - 0.9, 0.02, -0.6], [BX - 0.4, 0.02, -0.9], [BX + 0.2, 0.02, -0.7], [BX + 0.75, 0.02, -0.95], [BX - 0.2, 1.75, -1.25], [BX + 1.3, 0.02, -0.8], [BX - 1.4, 0.02, -0.9]]);
  bayGlow.material.opacity = 0.18 * fk * (0.85 + 0.15 * Math.sin(t * 15)) + 0.1 * prog(t, c[7], c[7] + 0.4);
  if (t > revT) baySmoke.run(t, revT, c[9] + 0.2, (tb, o) => o.set(BX - 0.15 + 0.9 * Math.sin(tb * 3.1), 0.4, -0.4 - 0.4 * Math.cos(tb * 2.3)), { life: 2.2, rise: 2.2, grow: 3.0, spread: 0.6 }); else baySmoke.hide();
  slit.material.color.setHSL(0.55, 0.6, 0.8 + 0.05 * Math.sin(t * 20));
}

function poseCabina(t) {
  const on = t >= c[9] - 0.05 && t < c[10] + 0.05;
  pilots.forEach(p => { p.root.visible = on; });
  if (!on) { cabSmoke.hide(); return; }
  alarms.forEach((m, i) => { const blink = Math.sin(t * 9 + i * 1.3) > 0; m.material.color.set(blink ? 0xff3a2a : 0x5a1a1a); });
  panelL.forEach((m, i) => { m.material.color.set(Math.sin(t * 7 + i * 2.1) > 0.3 ? 0xffb020 : 0x3a7a4a); });
  sideWin.forEach((cl, i) => { cl.position.x = ((t * 0.6 + i * 0.3) % 1.2) - 0.6; });
  const shake = 0.02 * Math.sin(t * 31) + 0.015 * Math.sin(t * 47);
  yokes.forEach((g, i) => { g.rotation.z = 0.25 * Math.sin(t * 2.3 + i) + shake * 3; g.position.y = 0.85 + shake; });
  pilots.forEach((p, i) => {
    const px = CX + (i ? 0.45 : -0.45), y0 = yokes[i].position;
    const gripL = V(y0.x - 0.15 * Math.cos(yokes[i].rotation.z), y0.y + 0.2 - 0.15 * Math.sin(yokes[i].rotation.z), 0.3), gripR = V(y0.x + 0.15 * Math.cos(yokes[i].rotation.z), y0.y + 0.2 + 0.15 * Math.sin(yokes[i].rotation.z), 0.3);
    p.pose(alive({ x: px, z: 0, face: i ? -0.12 : 0.12, crouch: 0.1, lean: 0.12 + shake, squash: breathe(t, i), blink: blinkAt(t, i * 0.7),
      look: t < contT ? V(px + (i ? -0.8 : 0.8), 1.5, 2.6) : t < noLlegT ? V(px, 1.0, 1.2) : V(px * 0 + CX + (i ? 0.2 : -0.2), 1.45, 4),
      handL: gripL, wL: 1, handR: gripR, wR: 1, ...moodAt(t, [[0, 'worried'], [contT, 'effort'], [noLlegT, 'worried']]) }, t, i * 1.7));
    p.head.getWorldPosition(i ? T.hp2 : T.hp1);
  });
  bangP.forEach((m, i) => k.glyphAt(m, i ? T.hp2 : T.hp1, i ? -0.3 : 0.3, 0.2, popIn(t, c[9] + 0.2 + i * 0.25, contT), 0.1 * Math.sin(t * 8 + i)));
  cabSmoke.run(t, c[9] + 0.6, c[10] + 0.2, (tb, o) => o.set(CX + 1.1 * Math.sin(tb * 2.7), 0.2, -0.9), { life: 2.4, rise: 1.7, grow: 2.6, spread: 0.5 });
}

// ---------- cámara ----------
const TR = [];                       // tomas que siguen al avión: [toma, dx, dy, dz, lookdx, lookdy, lookz]
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const tr = (t, d, ld, o = {}) => { const s = S(t, [0, 0, d[2]], [0, 0, ld[2]], o); TR.push([s, d, ld]); return s; };
const shots = [
  S(0, [0.16, 1.05, 5.5], [0.16, 0.98, 0]),
  S(seisT - 0.1, [0.27, 0.45, 1.8], [0.3, 0.45, 0]),
  S(autoT - 0.2, [1.62, 0.55, 2.0], [1.62, 0.42, 0]),
  S(noUsaT - 0.1, [0.05, 1.22, 4.3], [0.05, 1.12, 0]),
  S(nitro0T - 0.25, [0.75, 1.25, 2.6], [0.8, 1.15, -0.5]),
  S(c[1], [-0.2, 1.25, 4.0], [-0.2, 1.1, 0]),
  S(equivT + 0.6, [2.8, 1.45, 3.8], [2.8, 1.35, -0.5]),
  S(caerT + 0.15, [-0.42, 1.4, 2.4], [-0.42, 1.36, 0]),
  S(c[2], [2.1, 1.2, 4.2], [2.1, 1.1, 0]),
  S(gastarT - 0.1, [2.47, 1.45, 2.3], [2.47, 1.4, 0]),
  S(gratisT - 0.5, [2.88, 1.5, 3.8], [2.88, 1.4, -0.5]),
  tr(c[3], [0.6, 1.6, 9.5], [0.5, 1.35, 0], { cut: true }),
  tr(velT - 0.1, [0.25, 0.75, 5.0], [0.25, 0.55, 1.2]),
  tr(calorT - 0.1, [0.25, 0.42, 3.1], [0.25, 0.32, GZ + 0.22]),
  S(c[4], [SX + 0.5, 0.62, 4.1], [SX + 0.5, 0.58, 1.6]),
  S(cuatroT + 0.1, [SX + 0.75, 0.75, 3.75], [SX + 0.75, 0.75, 2.05]),
  S(pegT - 0.05, [SX + 0.25, 0.3, 2.6], [SX + 0.25, 0.22, 1.37]),
  tr(c[5], [0.9, 1.6, 12], [0.6, 1.3, 0]),
  tr(frenoT - 0.05, [0.3, 0.55, 3.9], [0.25, 0.4, GZ + 0.2]),
  tr(justoT - 0.05, [2.3, 0.7, 5.6], [0.2, 0.55, 1.1]),
  tr(c[6], [0.4, 1.5, 11], [0.4, 1.6, 0]),
  tr(recT - 0.1, [0.3, 0.75, 4.4], [0.3, 0.75, 1.1]),
  tr(panzaT - 0.3, [0.3, 1.25, 4.6], [0.3, 1.35, 0.8]),
  S(c[7], [BX, 1.35, 5.2], [BX, 1.25, 0], { cut: true }),
  S(peroT + 0.3, [BX - 0.38, 1.2, 2.4], [BX - 0.38, 1.18, 0]),
  S(nitro7T - 0.1, [BX - 0.2, 1.05, 3.3], [BX - 0.15, 1.0, 0]),
  S(c[8], [BX + 0.8, 1.75, 2.6], [BX + 0.9, 1.65, -1.5]),
  S(revT - 0.05, [BX, 1.3, 5.6], [BX, 1.2, 0]),
  S(rompT - 0.15, [BX - 0.5, 1.85, 2.5], [BX - 0.5, 1.95, -1.3]),
  S(incT - 0.5, [BX + 0.1, 1.35, 4.8], [BX, 1.2, 0]),
  S(c[9], [CX, 1.45, 4.9], [CX, 1.4, 0], { cut: true }),
  S(pilT - 0.1, [CX - 0.45, 1.45, 2.4], [CX - 0.45, 1.4, 0]),
  S(contT - 0.1, [CX - 0.42, 1.2, 2.7], [CX - 0.42, 1.12, 0.3]),
  S(noLlegT - 0.1, [CX + 0.45, 1.45, 2.5], [CX + 0.45, 1.4, 0]),
  S(c[10], [0.35, 1.1, 5.6], [0.35, 1.0, 0], { cut: true }),
  S(oxiT - 0.1, [WH.x, 0.62, 2.4], [WH.x, 0.58, 0]),
  S(gomaT - 0.15, [WH.x, 0.42, 1.9], [WH.x, 0.38, 0]),
  S(alimT - 0.05, [2.0, 1.45, 2.6], [2.0, 1.38, 0.6]),
  S(c[11], [WH.x, 0.42, 2.2], [WH.x, 0.32, 0]),
  S(presT - 0.1, [WH.x, 0.6, 1.7], [WH.x, 0.58, 0]),
  S(ollaT - 0.55, [OL.x, 1.3, 2.3], [OL.x, 1.1, OL.z]),
  S(c[12] + 0.3, [0.15, 1.25, 3.3], [0.35, 1.1, -0.3]),
  S(noAlimT - 0.1, [WH.x, 0.62, 2.4], [WH.x, 0.58, 0]),
  S(vieneT - 0.1, [-0.25, 1.3, 3.2], [-0.18, 1.2, 0]),
  S(c[13], [0.82, 1.3, 8.6], [0.82, 1.2, 0]),
  S(victT - 0.2, [2.0, 1.45, 2.7], [2.0, 1.35, 0.6]),
  S(obligNT - 0.2, [-0.4, 1.8, 0.0], [-0.4, 1.8, -2.9]),
  S(obligT, [-0.4, 1.78, -0.5], [-0.4, 1.78, -2.9]),
  S(c[14], [0.16, 1.05, 5.5], [0.16, 0.98, 0]),
  S(gratis14T - 0.3, [3.15, 1.6, 2.9], [3.15, 1.6, -0.7]),
  S(entraT - 0.15, [0.25, 1.15, 5.2], [0.25, 1.05, 0]),
];
k.shots(shots);

// ---------- carteles (4 grandes) ----------
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: 'NITRÓGENO,\nNO AIRE', big: true, off: [540, 330], from: -0.5, to: seisT - 0.05 }), 84);
tag({ text: 'Jefe', at: () => T.hb, off: [-150, -260], from: jefeT, to: gastarT - 0.15 });
tag({ text: 'Freno', at: () => gWheel.g.getWorldPosition(T.b), off: [-180, -300], from: calorT + 0.1, to: c[4] - 0.1 });
tag({ text: 'Freno trabado', at: () => gWheel.g.getWorldPosition(T.b), off: [0, -330], from: trabT, to: justoT - 0.1 });
multi(tag({ text: '¡TENÍA AIRE!', big: true, off: [540, 330], from: aireT - 0.15, to: c[8] - 0.1 }), 88);
tag({ text: 'Combustible', at: () => T.a.set(BX - 0.55, pipeY, pipeZ), off: [60, 300], from: combT - 0.15, to: incT - 0.3 });
tag({ text: 'Oxígeno', at: () => T.b.set(WH.x + 0.3, WH.y + 0.3, 0.2), off: [-170, -330], from: oxiT, to: gomaT - 0.2 });
tag({ text: 'Vapor', at: () => T.b.set(WH.x, WH.y - 0.25, 0.2), off: [160, -300], from: vaporT, to: presT });
multi(tag({ text: 'MÉXICO, 1986\n167 VÍCTIMAS', big: true, off: [540, 330], from: vueloT - 0.15, to: obligNT - 0.3 }), 80);
multi(tag({ text: '1987: NITRÓGENO\nOBLIGATORIO', big: true, off: [540, 250], from: obligNT - 0.15, to: c[14] - 0.1 }), 74);

// ---------- sonidos ----------
sfx(0.02, 'hiss', 0.45); sfx(seisT, 'tap', 0.5); sfx(nitro0T, 'tap', 0.5);
sfx(burlaT, 'pop', 0.5);
sfx(aterrT + 0.1, 'thud', 0.7); sfx(aterrT + 0.15, 'roll', 0.5); sfx(calorT, 'hiss', 0.4); sfx(gradosT - 0.4, 'riser_to', 0.6);
sfx(trabT, 'clang', 0.4); sfx(TO0 + 0.3, 'roll', 0.6); sfx(despT, 'whoosh', 0.8); sfx(panzaT, 'thud', 0.5);
sfx(peroT - 0.02, 'riser_to', 0.9); sfx(peroT, 'boom', 0.45);
sfx(quinceT, 'tap', 0.4); sfx(quinceT + 0.4, 'tap', 0.4); sfx(revT, 'boom', 0.75); sfx(revT + 0.05, 'thud', 0.7); sfx(rompT, 'clang', 0.5); sfx(incT, 'hiss', 0.6);
sfx(oxiT, 'pop', 0.4); sfx(vaporT, 'hiss', 0.4); sfx(ollaT, 'hiss', 0.7);
sfx(elNT - 0.02, 'riser_to', 0.9); sfx(elNT, 'boom', 0.4); sfx(secoT, 'pop', 0.6);
sfx(obligT + 0.15, 'thud', 0.7); sfx(gratis14T, 'pop', 0.7);

k.follow(t => t < c[3] ? T.hm : t < c[7] ? V(PX(t), 0.6, GZ) : t < c[9] ? V(BX, 1.0, 0) : t < c[10] ? V(CX, 1.4, 0) : T.hm);
k.run(t => {
  // tomas que siguen al avión
  for (const [s, d, ld] of TR) { const tt = Math.max(t, s.t); const x = PX(tt), y = PY(tt); s.pos[0] = x + d[0]; s.pos[1] = y + d[1]; s.look[0] = x + ld[0]; s.look[1] = y + ld[1]; }
  poseHangar(t); posePista(t); poseBodega(t); poseCabina(t);
});
