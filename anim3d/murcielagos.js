// Episodio: la bomba de murciélagos (historia, lote 5, variante control, voz Gemini Puck).
// Decorados en x (los interiores son "cortes" de un mismo edificio, para viajar con la cámara de uno a otro):
//   CONSULTORIO (0) -> CUARTEL (10) -> CASA BLANCA (20)   [viajes de cámara]
//   CUEVA (60, desierto)
//   LABORATORIO (100: balanza, heladera, tubo) -> PLAN (106,3: pizarrón) -> MAQUETA (109,5)   [viajes]
//   BASE (150, desierto de Nuevo México: mesa con bandejas, fotógrafo, torre, hangares, portón)
//   DORMITORIO (200: el gato) y ALERO (205: el murciélago en el rincón y la bomba común)
// Bandos: el dentista de celeste (guardapolvo) siempre; los militares de caqui; el funcionario de azul marino.
//
// LISTA DE TOMAS (una cada ~1-2,5 s; [E] = qué suma cada eslabón)
//  0,0  consultorio: la cámara ya viajando; el dentista le aprieta la cápsula roja al murciélago que aletea
//  1,55 primer plano del pecho del murciélago con la cápsula (sin carteles hasta 2,5 s)
//  2,85 el dentista se da vuelta al mapa; 4,35 viaje al mapa: ciudad marcada y murciélagos volando encima
//       cartel grande "1.000 MURCIÉLAGOS" (3,4-5,9)
//  5,95 plano abierto: sillón, torno, muela en la pared [no era militar]; 7,15 el dentista con el torno ("Dentista")
//  7,95-9,05 viaje al CUARTEL: dos generales caqui se ríen; 10,55 uno imita alas (JA JA)   [burla < 15 s]
// 11,85 el general tira la carta; 13,15 viaje siguiendo la carta hasta la CASA BLANCA   [E1 la carta llega arriba]
// 14,2  el funcionario anota; 15,3 primer plano de la nota "NO ESTÁ LOCO"
// 16,86 CORTE cueva: murciélagos que salen en remolino, soldados con redes; 18,0 uno atrapa uno   [E2]
// 19,4  CORTE laboratorio: balanza "14 g" con el murciélago; 20,75 primer plano de la balanza   [E3 la cifra como objeto]
// 21,85 el dentista con el pincel ("Cápsula incendiaria"); 23,6 la cápsula aparece en el pecho
// 24,75-25,9 viaje a la heladera; 27,3 bandejas de hielo con murciélagos dormidos (Z)   [E4 frío]
// 28,4-29,5 viaje al tubo; 30,6 las bandejas se apilan, letrero "26 BANDEJAS"; 31,8 "+1.000 MURCIÉLAGOS"   [E5]
// 32,9-34,0 viaje al pizarrón: "EL PLAN", avión; 35,3 paracaídas y amanecer; 36,4 casas con flechas a los techos
// 37,3-38,2 viaje a la maqueta con los generales; 39,6 el general mete el dedo en la pared de papel   [E6]
// 40,9  murcielaguitos entran bajo los aleros (flechas rojas); 42,3 llamitas; 43,4 el general sorprendido
// 44,44 CORTE base en el desierto: bandejas al sol, el camarógrafo; 45,65 la cámara de cine; 46,55 el sol
// 47,3  los murciélagos abren los ojos   [E7 re-gancho]; 48,0 se van volando, el dentista corre con la red
//       cartel grande "¡SE ESCAPARON!" (48,3-50,3); 49,3-50,6 viaje con la nube hasta la torre; 51,9 viaje a los hangares
// 52,75 plano general: llamas en los techos, una tras otra (impacto); 54,0 los generales detrás del portón con candado
// 55,04 CORTE alero: el murciélago se mete en el rincón oscuro; 56,65 más cerca; 57,75-58,55 viaje al dormitorio
// 58,55 el gato se mete debajo de la cama; 59,5 los ojos del gato abajo de la cama (analogía)
// 60,05 CORTE alero: una bomba común rebota en el techo y se va; 61,4 el murciélago sigue ahí
// 62,17 CORTE base humeante; cartel grande "NUEVO MÉXICO, 1943" (63,8-66,4); 63,6 la torre quemada; 64,9 generales
// 66,56 el dentista tiznado con un murciélago colgado de la oreja (loop con el cuadro 0); 67,4 más cerca
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, hills } from '/lib/decor.js';

const k = await setup('murcielagos', { sky: [[0, '#4fa6e8'], [0.6, '#bfe6f7'], [1, '#fdf3d6']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const QX = 10, WX = 20, CV = 60, LX = 100, FR = LX + 2.1, TB = LX + 3.6, PX = LX + 6.3, MQ = PX + 3.2, BX = 150, DX = 200, EX = 205;
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), c: v3(), d: v3(), hd: v3(), g1: v3(), g2: v3(), of: v3(), s1: v3(), ph: v3() };
const inR = (t, a, b) => t >= a && t < b;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };

// ---------- tiempos ----------
const incT = at('incendiaria'), murT = at('murcielago'), quieT = at('queria'), milT = at('mil'), ciudT = at('ciudad'), enemT = at('enemiga');
const noEraT = at('no', c[1]), dentT = at('dentista', c[1]);
const rienT = at('rien', c[2]), vamosT = at('vamos', c[2]), ratT = at('ratones', c[2]), volT = at('voladores', c[2]);
const cartaT = at('carta', c[3]), casaT = at('casa', c[3]), alguT = at('alguien', c[3]), anotaT = at('anota', c[3]), esteT = at('este', c[3]), locoT = at('loco', c[3]);
const ejT = at('ejercito', c[4]), juntaT = at('junta', c[4]), murc4T = at('murcielagos', c[4]), cuevaT = at('cueva', c[4]);
const pesaT = at('pesa', c[5]), catT = at('catorce', c[5]), gramT = at('gramos', c[5]), bombaT = at('bomba', c[5]), capsT = at('capsula', c[5]), pegT = at('pegada', c[5]), pechoT = at('pecho', c[5]);
const escT = at('escapen', c[6]), duerT = at('duermen', c[6]), frioT = at('frio', c[6]), bandT = at('bandejas', c[6]), hieloT = at('hielo', c[6]);
const metenT = at('meten', c[7]), tuboT = at('tubo', c[7]), veintT = at('veintiseis', c[7]), band7T = at('bandejas', c[7]), masT = at('mas', c[7]), mil7T = at('mil', c[7]);
const planT = at('plan', c[8]), soltT = at('soltarla', c[8]), paraT = at('paracaidas', c[8]), amanT = at('amanecer', c[8]), escoT = at('escondan', c[8]), techT = at('techos', c[8]);
const casasT = at('casas', c[9]), maderaT = at('madera', c[9]), papelT = at('papel', c[9]);
const cadaT = at('cada', c[10]), prendT = at('prender', c[10]), incenT = at('incendio', c[10]), nadieT = at('nadie', c[10]);
const pruebaT = at('prueba', c[11]), filmT = at('filmacion', c[11]), solT = at('sol', c[11]), despT = at('despierta', c[11]);
const vanT = at('van', c[12]), volandoT = at('volando', c[12]), armT = at('armadas', c[12]);
const torreT = at('torre', c[13]), hangT = at('hangares', c[13]);
const quemT = at('queman', c[14]), baseT = at('base', c[14]);
const trucoT = at('truco', c[15]), rinT = at('rincon', c[15]), oscT = at('oscuro', c[15]), gatoT = at('gato', c[15]), meteT = at('mete', c[15]), camaT = at('cama', c[15]);
const justoT = at('justo', c[16]), bomb16T = at('bomba', c[16]), comunT = at('comun', c[16]), llegaT = at('llega', c[16]);
const novT = at('novecientos', c[17]), nuevoT = at('nuevo', c[17]), quem17T = at('quemaron', c[17]), unidosT = at('unidos', c[17]);
const funcT = at('funciono', c[18]), ladoT = at('lado', c[18]), equivT = at('equivocado', c[18]);
const TAKE = vanT - 0.15;
const TOSS = c[3] - 0.2, ARR = casaT + 0.05;           // la carta vuela del cuartel a la Casa Blanca (igual que el viaje de cámara)                              // los murciélagos de la base despegan

// =====================================================================================
// piezas
// =====================================================================================
const BAT_C = 0x5b4a6b, WING_C = 0x46365a, CAPS_C = 0xe0302a;
const WING = [[0, 0.02], [0.08, 0.075], [0.17, 0.095], [0.27, 0.07], [0.33, 0.0], [0.27, -0.005], [0.245, -0.065], [0.2, -0.025], [0.158, -0.085], [0.112, -0.035], [0.062, -0.075], [0.022, -0.03]];
const wingGeo = new THREE.ShapeGeometry(new THREE.Shape(WING.map(p => new THREE.Vector2(p[0], p[1]))));
const wingInk = new THREE.ShapeGeometry(new THREE.Shape(WING.map(p => new THREE.Vector2(p[0] * 1.07 - 0.004, p[1] * 1.14))));
const wingMat = new THREE.MeshBasicMaterial({ color: WING_C, side: THREE.DoubleSide }), inkD = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.DoubleSide });
const boneGeo = new THREE.PlaneGeometry(1, 0.007);
/** Murciélago de caricatura (mira a cámara). set(t, { flap, fold, sleep, wide, caps }). */
function makeBat(s = 1, { phase = 0 } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(s); scene.add(g);
  const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.09, 4, 12), flat(BAT_C)), 0.012); g.add(body);
  const belly = new THREE.Mesh(new THREE.CircleGeometry(0.038, 16), basic(0x8f7da3)); belly.scale.y = 1.4; belly.position.set(0, -0.01, 0.056); g.add(belly);
  const head = new THREE.Group(); head.position.y = 0.11; g.add(head);
  head.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 14), flat(BAT_C)), 0.012));
  for (const sd of [-1, 1]) {
    const ear = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.085, 10), flat(BAT_C)), 0.01); ear.position.set(sd * 0.045, 0.075, -0.005); ear.rotation.z = -sd * 0.38; head.add(ear);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.05, 8), basic(0xe89aa8)); inner.position.set(sd * 0.047, 0.07, 0.014); inner.rotation.z = -sd * 0.38; head.add(inner);
  }
  const eyes = [-1, 1].map(sd => { const e = new THREE.Group(); e.position.set(sd * 0.028, 0.012, 0.064); head.add(e);
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.022, 14), basic(0xffffff)); e.add(w);
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.011, 10), INK); p.position.z = 0.001; e.add(p);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.022, 0.027, 14), INK); e.add(ring);
    const shut = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.008), INK); shut.position.z = 0.002; e.add(shut);
    return { e, w, p, ring, shut }; });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), basic(0xd9707e)); nose.position.set(0, -0.012, 0.068); head.add(nose);
  for (const sd of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.018, 6), basic(0xffffff)); f.rotation.z = PI; f.position.set(sd * 0.012, -0.036, 0.062); head.add(f); }
  const wings = [-1, 1].map(sd => { const w = new THREE.Group(); w.position.set(sd * 0.04, 0.04, 0); g.add(w);
    const inner = new THREE.Group(); inner.scale.x = sd; w.add(inner);
    const m = new THREE.Mesh(wingGeo, wingMat); m.position.z = 0.002; inner.add(m);
    const ink = new THREE.Mesh(wingInk, inkD); inner.add(ink);
    for (const [x, y] of [[0.17, 0.095], [0.245, -0.065], [0.158, -0.085], [0.062, -0.075]]) { const b = new THREE.Mesh(boneGeo, inkD); const L = Math.hypot(x, y - 0.02); b.scale.x = L; b.position.set(x / 2, (y + 0.02) / 2, 0.004); b.rotation.z = Math.atan2(y - 0.02, x); inner.add(b); }
    return w; });
  for (const sd of [-1, 1]) { const ft = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), INK); ft.position.set(sd * 0.025, -0.105, 0.01); g.add(ft); }
  const caps = new THREE.Group(); caps.position.set(0, -0.005, 0.06); g.add(caps);
  { const cy = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.075, 12), flat(CAPS_C)), 0.008); cy.rotation.z = PI / 2; caps.add(cy);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 8), basic(0xb9bec8)); tip.rotation.z = PI / 2; tip.position.x = 0.046; caps.add(tip);
    const strap = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.07), INK); strap.position.z = -0.005; caps.add(strap); }
  return {
    g, head, caps,
    set(t, { flap = 0, fold = 0, sleep = 0, wide = 0, caps: cp = 1, look = 0, speed = 16 } = {}) {
      g.visible = true;
      const a = 0.55 * Math.sin(t * speed + phase) * flap;
      wings.forEach((w, i) => { const sd = i ? 1 : -1; w.rotation.set(0, sd * 1.25 * fold, sd * (a + 0.15 * flap) - sd * 0.5 * fold); });
      eyes.forEach(o => { o.w.visible = o.p.visible = o.ring.visible = sleep < 0.5; o.shut.visible = sleep >= 0.5; o.e.scale.setScalar(1 + 0.35 * wide); o.p.position.x = 0.006 * look; });
      caps.visible = cp > 0.01; caps.scale.setScalar(Math.max(cp, 0.001));
      g.children[0].scale.y = 1 + 0.04 * Math.sin(t * speed * 0.5 + phase) * flap;
    },
  };
}
/** Humo: partículas que nacen en origin(tb) y suben. */
function makeSmoke(n, color, r, opacity = 0.75) {
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  return {
    hide() { list.forEach(m => { m.visible = false; }); },
    run(t, t0, origin, { life = 1.6, rise = 1.2, drift = 0, grow = 2.2, spread = 0.25, k0 = 1 } = {}) {
      list.forEach((m, i) => {
        const u = (((t - t0) / life + i / n) % 1 + 1) % 1, tb = t - u * life;
        if (tb < t0 - life || t < t0 || k0 < 0.02) { m.visible = false; return; }
        m.visible = true; origin(tb, i, T.c);
        const sn = Math.sin(i * 12.9898) * 0.5;
        m.position.set(T.c.x + drift * u + sn * spread * u, T.c.y + rise * u, T.c.z + 0.05 * (i % 3));
        m.scale.setScalar((0.5 + grow * u) * k0); m.material.opacity = opacity * Math.sin(PI * Math.min(u * 1.3, 1));
      });
    },
  };
}
/** Llamas: conos naranja y amarillo que titilan. places = [[x,y,z], ...]; ks = escala por lugar. */
function makeFire(n, size) {
  const fl = [];
  for (let i = 0; i < n; i++) {
    const f = new THREE.Group(); scene.add(f);
    const o = outlined(new THREE.Mesh(new THREE.ConeGeometry(size * 0.5, size * 1.4, 10), flat(0xff7a1a)), 0.012); o.position.y = size * 0.7; f.add(o);
    const y = new THREE.Mesh(new THREE.ConeGeometry(size * 0.28, size * 0.8, 10), basic(0xffd84a)); y.position.set(0, size * 0.42, size * 0.12); f.add(y);
    fl.push(f);
  }
  return { set(t, places, ks) { fl.forEach((f, i) => { const p = places[i % places.length], kk = ks[i % ks.length]; f.visible = kk > 0.02 && i < places.length * 2; if (!f.visible) return;
    f.position.set(p[0] + (i >= places.length ? 0.18 * size * 4 : 0), p[1], p[2] + (i >= places.length ? 0.05 : 0)); const s = kk * (0.8 + 0.25 * Math.sin(t * 17 + i * 2.1)) * (i >= places.length ? 0.7 : 1); f.scale.set(s, s * (0.9 + 0.3 * Math.sin(t * 23 + i)), s); f.rotation.z = 0.12 * Math.sin(t * 11 + i); }); } };
}
const YUP = V(0, 1, 0), va = V(0, 0, 0);
function rod(color, r = 0.012) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), flat(color)); m.castShadow = true; scene.add(m); return m; }
function rodBetween(m, a, b) { va.copy(b).sub(a); const d = va.length() || 1e-4; m.position.copy(a).addScaledVector(va, 0.5); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(YUP, va.multiplyScalar(1 / d)); }
function sandTex(base, dot, rx, ry) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 380; i++) { g.fillStyle = i % 3 ? dot : '#f6e2b0'; const x = (i * 97.13) % 256, y = (i * 57.71 + (i % 7) * 13) % 256; g.fillRect(x, y, 3 + (i % 3), 2); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function backdrop(x, stops, { w = 80, h = 36, z = -20, y = 12 } = {}) {
  return picture(scene, w, h, x, y, z, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, 256);
}
function cactus(x, z, h = 1.4) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const m = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.16, h, 6, 12), flat(0x4f9a55)), 0.02); m.position.y = h / 2 + 0.1; g.add(m);
  for (const sd of [-1, 1]) { const a = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.45, 6, 10), flat(0x4f9a55)), 0.016); a.position.set(sd * 0.3, h * (sd > 0 ? 0.6 : 0.45) + 0.25, 0); g.add(a);
    const j = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.2, 6, 10), flat(0x4f9a55)), 0.014); j.rotation.z = PI / 2; j.position.set(sd * 0.18, h * (sd > 0 ? 0.6 : 0.45), 0); g.add(j); }
  return g;
}
/** Tarjeta con texto en canvas (letreros pintados, notas). */
function card(text, w, h, { bg = '#ffffff', fg = '#1e1428', border = '#1e1428', font = 800, pad = 0.82 } = {}) {
  return picture(scene, w, h, 0, 0, 0, (g, W, H) => {
    if (bg) { g.fillStyle = border; g.fillRect(0, 0, W, H); g.fillStyle = bg; g.fillRect(8, 8, W - 16, H - 16); }
    let size = H * 0.6; g.font = `${font} ${size}px Montserrat`; const mw = g.measureText(text).width; if (mw > W * pad) { size *= W * pad / mw; g.font = `${font} ${size}px Montserrat`; }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + size * 0.05);
  }, 512);
}

// =====================================================================================
// EDIFICIO: CONSULTORIO (0) / CUARTEL (10) / CASA BLANCA (20)
// =====================================================================================
surface(scene, tex.planks({ base: '#c08a55', line: '#8f5f33', seed: 4 }, 12, 4), 34, 8, 10, 0.001, 1, true);
surface(scene, tex.tiles({ base: '#d6efe6', line: '#a9cfc2', n: 6, seed: 2 }, 6, 2), 9.6, 2.4, 0, 1.2, -2.2);
k.plane(scene, 0xeef6f2, 9.6, 3.6, 0, 4.2, -2.2); k.plane(scene, INK, 9.6, 0.06, 0, 2.4, -2.19);
surface(scene, tex.stripes({ a: '#a9a97a', b: '#9d9d6e', dot: '#9d9d6e', n: 8 }, 6, 2), 9.6, 6, QX, 3, -2.2);
surface(scene, tex.stripes({ a: '#f3e8cc', b: '#ead9b2', dot: '#dcc58f', n: 8 }, 6, 2), 9.6, 6, WX, 3, -2.2);
for (const x of [4.9, 14.9]) block(scene, 0xe6dccb, x - 0.22, x + 0.22, 0, 6, -2.2, -1.95, 0.016);
for (const x of [0, QX, WX]) block(scene, 0x8f5f33, x - 4.8, x + 4.8, 0, 0.14, -2.19, -2.12, 0.01);
// --- consultorio
const DNX = 0.0, DNZ = 0.25;                         // dentista
const VB = V(0.43, 0.98, 0.68);                        // murciélago en la mano
const mapPic = picture(scene, 1.25, 0.95, -1.05, 1.62, -2.17, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#8fc7e8'; g.fillRect(8, 8, W - 16, H - 16);
  g.fillStyle = '#e9d8a6'; g.beginPath(); g.moveTo(W * 0.55, 8); g.bezierCurveTo(W * 0.9, H * 0.2, W * 0.75, H * 0.55, W * 0.95, H * 0.8); g.lineTo(W - 8, H - 8); g.lineTo(W * 0.5, H - 8);
  g.bezierCurveTo(W * 0.35, H * 0.7, W * 0.62, H * 0.45, W * 0.42, H * 0.25); g.closePath(); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 14; i++) { const x = W * 0.6 + (i % 5) * 13, y = H * 0.48 + Math.floor(i / 5) * 13; g.fillStyle = '#c8443a'; g.fillRect(x, y, 9, 9); }
  g.strokeStyle = '#d6302a'; g.lineWidth = 7; g.beginPath(); g.arc(W * 0.68, H * 0.53, 46, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(30,20,40,0.25)'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(W * i / 6, 8); g.lineTo(W * i / 6, H - 8); g.stroke(); g.beginPath(); g.moveTo(8, H * i / 6); g.lineTo(W - 8, H * i / 6); g.stroke(); }
}, 256);
picture(scene, 0.7, 0.85, 1.05, 1.75, -2.17, (g, W, H) => {             // cartel de la muela
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff7e0'; g.fillRect(8, 8, W - 16, H - 16);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.beginPath(); g.moveTo(W * 0.22, H * 0.3); g.bezierCurveTo(W * 0.2, H * 0.08, W * 0.45, H * 0.12, W * 0.5, H * 0.2);
  g.bezierCurveTo(W * 0.55, H * 0.12, W * 0.8, H * 0.08, W * 0.78, H * 0.3); g.bezierCurveTo(W * 0.78, H * 0.55, W * 0.7, H * 0.88, W * 0.62, H * 0.86); g.lineTo(W * 0.55, H * 0.6);
  g.lineTo(W * 0.45, H * 0.6); g.lineTo(W * 0.38, H * 0.86); g.bezierCurveTo(W * 0.3, H * 0.88, W * 0.22, H * 0.55, W * 0.22, H * 0.3); g.fill(); g.stroke();
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W * 0.4, H * 0.32, 6, 0, 7); g.arc(W * 0.6, H * 0.32, 6, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.arc(W * 0.5, H * 0.4, 16, 0.2, PI - 0.2); g.stroke();
}, 256);
windowPic(scene, 1.0, 1.1, 2.4, 1.9, -2.17);
{ // sillón de dentista
  const ch = new THREE.Group(); ch.position.set(1.35, 0, -0.75); ch.rotation.y = -0.35; scene.add(ch);
  const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.42, 18), flat(0xd9dde3)), 0.016); base.position.y = 0.21; ch.add(base);
  block(ch, 0x3f8fbf, -0.3, 0.3, 0.42, 0.56, 0.32, -0.3, 0.016);
  const bk = block(ch, 0x3f8fbf, -0.28, 0.28, 0.0, 0.75, 0.07, -0.07, 0.016); bk.position.set(0, 0.85, -0.36); bk.rotation.x = -0.35;
  block(ch, 0x3f8fbf, -0.14, 0.14, 1.22, 1.38, -0.5, -0.62, 0.012);
  const fr = block(ch, 0x3f8fbf, -0.22, 0.22, 0, 0.1, 0.5, -0.05, 0.014); fr.position.set(0, 0.42, 0.55); fr.rotation.x = 0.5;
  for (const sd of [-1, 1]) block(ch, 0xd9dde3, sd * 0.3 - 0.04, sd * 0.3 + 0.04, 0.68, 0.74, 0.25, -0.25, 0.01);
  const pole = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 10), flat(0xb9bec8)), 0.01); pole.position.set(0.45, 1.2, -0.45); ch.add(pole);
  const arm = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 10), flat(0xb9bec8)), 0.01); arm.rotation.z = PI / 2; arm.position.set(0.12, 1.95, -0.45); ch.add(arm);
  const lampH = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.1, 18), flat(0xe6e1d3)), 0.012); lampH.position.set(-0.2, 1.88, -0.4); lampH.rotation.x = 0.5; ch.add(lampH);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.11, 18), basic(0xfff3c4)); gl.position.set(-0.2, 1.83, -0.36); gl.rotation.x = PI / 2 + 0.5; ch.add(gl);
}
// mueble con instrumental y el torno
block(scene, 0xe6e1d3, 0.55, 1.0, 0, 0.9, -1.6, -1.15, 0.014);
block(scene, 0xb9bec8, 0.5, 1.05, 0.9, 0.94, -1.65, -1.1, 0.01);
for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.008, 0.16), basic(0x7d8590)); m.position.set(0.62 + i * 0.1, 0.95, -1.35); scene.add(m); }
const drill = new THREE.Group(); scene.add(drill);
{ const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.2, 10), flat(0xe6e1d3)), 0.008); drill.add(h);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.002, 0.05, 6), basic(0x7d8590)); tip.position.y = 0.12; drill.add(tip); }
const cord = rod(0x2b2f3a, 0.008);
const tweez = [rod(0xb9bec8, 0.006), rod(0xb9bec8, 0.006)];
const mapBats = Array.from({ length: 7 }, (_, i) => makeBat(0.2, { phase: i * 1.7 }));

// --- cuartel
picture(scene, 1.5, 1.0, QX - 0.2, 2.05, -2.17, (g, W, H) => {      // mapa militar con flechas
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9e3c2'; g.fillRect(8, 8, W - 16, H - 16);
  g.strokeStyle = '#8a9a6a'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(8, 20 + i * 22); g.bezierCurveTo(W * 0.3, 10 + i * 24, W * 0.6, 40 + i * 20, W - 8, 25 + i * 21); g.stroke(); }
  g.strokeStyle = '#c8443a'; g.lineWidth = 8; g.beginPath(); g.moveTo(W * 0.2, H * 0.75); g.lineTo(W * 0.65, H * 0.35); g.stroke();
  g.fillStyle = '#c8443a'; g.beginPath(); g.moveTo(W * 0.7, H * 0.3); g.lineTo(W * 0.58, H * 0.33); g.lineTo(W * 0.66, H * 0.43); g.fill();
}, 256);
{ const st = k.poly(scene, Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.1 : 0.24; return [QX + 2.2 + Math.cos(a) * r, 2.3 + Math.sin(a) * r]; }), 0xffd23a, 0.025); st.position.z = -2.16; }
block(scene, 0x6b4a2a, QX - 0.9, QX + 0.9, 0, 0.78, -1.75, -1.05, 0.016);
block(scene, 0x4a7a4f, QX - 0.8, QX + 0.8, 0.78, 0.8, -1.7, -1.1, 0.008);
for (let i = 0; i < 3; i++) { const p = k.plane(scene, 0xfffdf5, 0.3, 0.22, QX - 0.5 + i * 0.45, 0.81, -1.4 + (i % 2) * 0.1, true); p.rotation.z = 0.2 * (i - 1); }
k.walker({ toon: { shirt: 0xa58f58, hair: 0x2b2118, hat: { type: 'kepi', color: 0x6b5a32 }, detail: ['belt'] }, cx: QX, z: -1.9, speed: 0.6, off: 2, dir: 1, span: 9 });

// --- Casa Blanca
windowPic(scene, 1.1, 1.4, WX - 0.25, 2.0, -2.17, { sky: '#9fd0ea', curtain: '#b23a48' });
block(scene, 0x5a3a22, WX - 0.6, WX + 0.6, 0, 0.78, -0.95, -0.25, 0.016);
block(scene, 0x3f7a4a, WX - 0.5, WX + 0.5, 0.78, 0.79, -0.9, -0.3, 0.006);
{ const pole = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 10), flat(0xd9a441)), 0.01); pole.position.set(WX + 1.05, 1.2, -1.5); scene.add(pole);
  const ball = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(0xd9a441)), 0.01); ball.position.set(WX + 1.05, 2.43, -1.5); scene.add(ball); }
const flag = picture(scene, 0.8, 0.5, WX + 1.47, 2.0, -1.5, (g, W, H) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#c8303a'; g.fillRect(0, i * H / 13, W, H / 13 + 1); }
  g.fillStyle = '#2b3d7a'; g.fillRect(0, 0, W * 0.42, H * 0.54); g.fillStyle = '#ffffff'; for (let i = 0; i < 20; i++) g.fillRect(8 + (i % 5) * 20, 6 + Math.floor(i / 5) * 16, 6, 6);
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
}, 256);
const pen = rod(0x1e1428, 0.008);
const envelope = picture(scene, 0.32, 0.2, 0, 0, 0, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#fffdf5'; g.fillRect(6, 6, W - 12, H - 12);
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#c8303a' : '#2b5aa8'; g.save(); g.translate(6 + i * 16, 6); g.fillRect(0, 0, 8, 8); g.restore(); g.save(); g.translate(6 + i * 16, H - 14); g.fillRect(0, 0, 8, 8); g.restore(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, 16); g.lineTo(W / 2, H * 0.58); g.lineTo(W - 8, 16); g.stroke();
}, 256);
envelope.material.side = THREE.DoubleSide;
const LETTER = V(WX + 0.05, 0.795, -0.6);
const letter = picture(scene, 0.42, 0.5, LETTER.x, LETTER.y, LETTER.z, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#fffdf5'; g.fillRect(6, 6, W - 12, H - 12);
  g.fillStyle = '#9aa0a8'; for (let i = 0; i < 7; i++) g.fillRect(24, 26 + i * 18, W - 48 - (i % 3) * 22, 6);
}, 256);
letter.rotation.x = -PI / 2;
const noteG = new THREE.Group(); noteG.position.set(LETTER.x - 0.19, LETTER.y + 0.003, LETTER.z + 0.13); noteG.rotation.x = -PI / 2; scene.add(noteG);
const note = card('NO ESTÁ LOCO', 0.38, 0.09, { bg: null, fg: '#d6302a' }); note.geometry.translate(0.19, 0, 0); noteG.add(note);

// =====================================================================================
// DESIERTO (cueva 60, base 150)
// =====================================================================================
surface(scene, sandTex('#e9c98c', '#d9b072', 40, 8), 160, 32, 105, 0.001, -4, true);
backdrop(CV, [[0, '#4fa6e8'], [0.7, '#cbe9f5'], [1, '#fbe7c0']], { w: 60, z: -22 });
backdrop(BX, [[0, '#4fa6e8'], [0.7, '#cbe9f5'], [1, '#fbe7c0']], { w: 70, z: -22 });
for (const x0 of [CV, BX]) hills(scene, x0, -16, [[-16, 5, 0xd98a5a], [-6, 4, 0xc9744a], [5, 5.5, 0xd98a5a], [16, 4.5, 0xc9744a], [26, 5, 0xd98a5a]]);
for (const [x, y] of [[-8, 9], [3, 10.5], [12, 9.5], [-2, 12]]) { k.cloud(CV + x, y, -15, 1.1); k.cloud(BX + x + 1, y, -15, 1.1); }
for (const [x, z] of [[-2.6, -1.0], [2.8, -0.6], [-4.0, -3.5], [4.2, -4]]) cactus(CV + x, z, 1.2);
for (const [x, z] of [[-5.6, -1.5], [2.6, -2.5], [9.8, -3.2], [-7.5, -4]]) cactus(BX + x, z, 1.3);
k.birds([[CV, 7.5, 0], [BX + 2, 8, 6]], -12);
// --- cueva
{ const mound = outlined(new THREE.Mesh(new THREE.SphereGeometry(3.2, 28, 18), flat(0xb9804f)), 0.04); mound.scale.set(1.3, 0.78, 0.55); mound.position.set(CV, 0, -3.6); scene.add(mound);
  for (const [x, y, r] of [[-2.4, 0.4, 0.5], [2.2, 0.8, 0.6], [-1.3, 2.1, 0.45], [1.4, 2.2, 0.4], [3.4, 0.3, 0.5]]) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), flat(0xa06a3e)), 0.016); b.position.set(CV + x, y, -2.2 - Math.abs(x) * 0.15); b.scale.z = 0.6; scene.add(b); } }
picture(scene, 2.0, 1.55, CV, 0.85, -1.92, (g, W, H) => { const rg = g.createRadialGradient(W / 2, H * 0.6, 4, W / 2, H * 0.6, W * 0.55); rg.addColorStop(0, '#0d0812'); rg.addColorStop(0.7, '#2a1a24'); rg.addColorStop(1, '#3a2418');
  g.fillStyle = rg; g.beginPath(); g.ellipse(W / 2, H * 0.62, W * 0.47, H * 0.6, 0, PI, 0); g.lineTo(W * 0.97, H); g.lineTo(W * 0.03, H); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.stroke(); }, 256);
const MOUTH = V(CV, 1.0, -1.8);
// redes
function makeNet() {
  const g = new THREE.Group(); scene.add(g);
  const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.1, 8), flat(0x8a5a33)), 0.008); st.position.y = 0.55; g.add(st);
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.014, 6, 24), INK); hoop.position.y = 1.28; g.add(hoop);
  const bag = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.7 })); bag.rotation.x = PI / 2; bag.position.set(0, 1.28, -0.17); g.add(bag);
  return g;
}
const nets = [makeNet(), makeNet(), makeNet()];

// --- base (150)
const TW = V(BX + 4.5, 0, -6), HG = V(BX - 3.2, 0, -7.5), HG2 = V(BX + 9, 0, -8.5), BR = V(BX + 0.6, 0, -10);
{ block(scene, 0xe6dccb, TW.x - 0.45, TW.x + 0.45, 0, 3.6, TW.z + 0.45, TW.z - 0.45, 0.02);
  for (let i = 0; i < 4; i++) block(scene, 0x5d6772, TW.x - 0.12, TW.x + 0.12, 0.6 + i * 0.75, 0.9 + i * 0.75, TW.z + 0.47, TW.z + 0.44, 0.008);
  block(scene, 0xd9d2bf, TW.x - 0.95, TW.x + 0.95, 3.6, 4.6, TW.z + 0.95, TW.z - 0.95, 0.02);
  block(scene, 0x8f2f2a, TW.x - 1.1, TW.x + 1.1, 4.6, 4.75, TW.z + 1.1, TW.z - 1.1, 0.02);
  for (let i = 0; i < 4; i++) block(scene, 0x2b3d5a, TW.x - 0.82 + i * 0.42, TW.x - 0.5 + i * 0.42, 3.8, 4.4, TW.z + 0.96, TW.z + 0.94, 0.01);
  const sg = card('TORRE', 0.9, 0.24); sg.position.set(TW.x, 3.42, TW.z + 0.47); }
function hangar(P, r, len) {
  const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 28, 1, false, -PI / 2, PI), flat(0xb9c4cc)), 0.03); m.rotation.x = PI / 2; m.position.set(P.x, 0, P.z); scene.add(m);
  for (let i = 0; i < 6; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(r + 0.01, 0.025, 6, 28, PI), INK); rib.position.set(P.x, 0, P.z - len / 2 + 0.2 + i * (len - 0.4) / 5); scene.add(rib); }
  const door = picture(scene, r * 1.3, r * 0.95, P.x, r * 0.475, P.z + len / 2 + 0.02, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a3f4a'; g.fillRect(8, 8, W - 16, H - 8); g.fillStyle = '#2b2f3a'; for (let i = 1; i < 4; i++) g.fillRect(i * W / 4 - 3, 8, 6, H); }, 256);
  return door;
}
hangar(HG, 2.0, 5); hangar(HG2, 2.2, 5.5);
block(scene, 0xe6dccb, BR.x - 2.2, BR.x + 2.2, 0, 1.3, BR.z + 0.8, BR.z - 0.8, 0.02);
block(scene, 0x8f2f2a, BR.x - 2.35, BR.x + 2.35, 1.3, 1.5, BR.z + 0.95, BR.z - 0.95, 0.02);
for (let i = 0; i < 6; i++) block(scene, 0x2b3d5a, BR.x - 1.9 + i * 0.75, BR.x - 1.6 + i * 0.75, 0.55, 0.95, BR.z + 0.81, BR.z + 0.8, 0.008);
// cerco y portón con candado
const GX = BX + 6.05, GZ = 1.2;
for (let i = -6; i <= 6; i++) { const x = GX + i * 0.55; if (Math.abs(i) < 1) continue; block(scene, 0x7d8590, x - 0.03, x + 0.03, 0, 1.5, GZ + 0.03, GZ - 0.03, 0.006); }
k.plane(scene, new THREE.MeshBasicMaterial({ color: 0x7d8590, wireframe: true }), 6.6, 1.4, GX, 0.75, GZ - 0.01).geometry = new THREE.PlaneGeometry(6.6, 1.4, 40, 9);
for (const sd of [-1, 1]) block(scene, 0x5d6772, GX + sd * 0.62 - 0.06, GX + sd * 0.62 + 0.06, 0, 1.75, GZ + 0.06, GZ - 0.06, 0.01);
for (const y of [0.25, 1.35]) block(scene, 0x9aa0a8, GX - 0.56, GX + 0.56, y - 0.03, y + 0.03, GZ + 0.04, GZ - 0.0, 0.006);
for (let i = 0; i < 7; i++) block(scene, 0x9aa0a8, GX - 0.5 + i * 0.165 - 0.015, GX - 0.5 + i * 0.165 + 0.015, 0.22, 1.38, GZ + 0.04, GZ + 0.0, 0.005);
{ const lock = block(scene, 0xd9a441, GX - 0.07, GX + 0.07, 0.62, 0.78, GZ + 0.1, GZ + 0.05, 0.008);
  const sh = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 14, PI), INK); sh.position.set(GX, 0.78, GZ + 0.075); scene.add(sh);
  for (let i = 0; i < 6; i++) { const ln = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 10), flat(0xb9bec8)); ln.position.set(GX - 0.15 + i * 0.06, 0.86 - 0.04 * Math.sin(i / 5 * PI), GZ + 0.07); ln.rotation.y = i % 2 ? PI / 2 : 0; scene.add(ln); } }
// la mesa de la prueba con 3 bandejas
block(scene, 0x9a6638, BX - 0.85, BX + 0.85, 0.8, 0.87, 0.55, -0.1, 0.014);
for (const dx of [-0.78, 0.78]) for (const dz of [0.48, -0.03]) block(scene, 0x7a4b2a, BX + dx - 0.03, BX + dx + 0.03, 0, 0.8, dz + 0.03, dz - 0.03, 0.008);
const TRAYS = [-0.52, 0, 0.52].map(dx => V(BX + dx, 0.88, 0.22));
for (const p of TRAYS) { block(scene, 0xc9a26a, p.x - 0.23, p.x + 0.23, 0.87, 0.9, p.z + 0.17, p.z - 0.17, 0.008); for (const sd of [-1, 1]) { block(scene, 0xa87a3a, p.x - 0.23, p.x + 0.23, 0.87, 0.94, p.z + sd * 0.17 + 0.01, p.z + sd * 0.17 - 0.01, 0.005); block(scene, 0xa87a3a, p.x + sd * 0.23 - 0.01, p.x + sd * 0.23 + 0.01, 0.87, 0.94, p.z + 0.17, p.z - 0.17, 0.005); } }
// cámara de cine con trípode
const CAM = V(BX + 0.72, 1.0, 0.95);
const movie = new THREE.Group(); movie.position.copy(CAM); movie.rotation.y = -0.79; scene.add(movie);
const reels = [];
{ block(movie, 0x2b2f3a, -0.14, 0.14, -0.1, 0.1, 0.09, -0.09, 0.012);
  const lens = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.12, 14), flat(0x3a3f4a)), 0.008); lens.rotation.z = PI / 2; lens.position.x = -0.2; movie.add(lens);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.035, 14), basic(0x6fb3d8)); gl.rotation.y = -PI / 2; gl.position.x = -0.262; movie.add(gl);
  for (const dx of [-0.07, 0.1]) { const r = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 18), flat(0x3a3f4a)), 0.008); r.rotation.x = PI / 2; r.position.set(dx, 0.19, 0); movie.add(r); reels.push(r);
    for (let i = 0; i < 3; i++) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.02, 8), basic(0xb9bec8)); h.position.set(Math.cos(i * 2.1) * 0.045, Math.sin(i * 2.1) * 0.045, 0.017); r.add(h); h.rotation.x = -PI / 2; } }
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; const l = rod(0x7a4b2a, 0.015); rodBetween(l, V(CAM.x, CAM.y - 0.1, CAM.z), V(CAM.x + Math.cos(a) * 0.32, 0, CAM.z + Math.sin(a) * 0.32)); } }
const crank = new THREE.Group(); crank.position.set(0.05, 0, -0.1); movie.add(crank);
block(crank, 0xb9bec8, -0.01, 0.01, -0.07, 0, 0.0, -0.02, 0.004);
const sun = new THREE.Group(); sun.position.set(BX + 1.6, 6.8, -15); scene.add(sun);
{ const d = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), basic(0xffd23a)); sun.add(d); const ring = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.12, 32), INK); sun.add(ring);
  for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.7), basic(0xffb020)); r.geometry.translate(0, 1.55, 0); r.rotation.z = i * PI / 6; r.position.z = -0.01; sun.add(r); } }
const baseFire = makeFire(14, 0.8);
const FIRE_AT = [[TW.x - 0.5, 4.75, TW.z + 0.4], [TW.x + 0.5, 4.75, TW.z + 0.2], [HG.x - 0.6, 1.95, HG.z + 1.2], [HG.x + 0.5, 1.9, HG.z - 0.3], [BR.x - 1.2, 1.5, BR.z + 0.3], [BR.x + 1.3, 1.5, BR.z], [HG2.x, 2.15, HG2.z + 1]];
const FIRE_T = [0, 0.18, 0.32, 0.5, 0.62, 0.8, 0.95];
const smokes = FIRE_AT.slice(0, 5).map(() => makeSmoke(9, 0x5d6068, 0.3, 0.7));

// =====================================================================================
// LABORATORIO (100) + PLAN (106,3) + MAQUETA (109,5)
// =====================================================================================
surface(scene, tex.tiles({ base: '#c9cdd2', line: '#a5abb3', n: 4, seed: 3 }, 8, 3), 16, 6, LX + 4.5, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#eef3f5', line: '#c8d3d8', n: 5, seed: 4 }, 5, 2), 9.4, 2.5, LX + 1.9, 1.25, -2.2);
k.plane(scene, 0xdde8ec, 9.4, 3.6, LX + 1.9, 4.3, -2.2); k.plane(scene, INK, 9.4, 0.05, LX + 1.9, 2.5, -2.19);
surface(scene, tex.bricks({ base: '#c9b08a', mortar: '#a8916c', rows: 10, cols: 5 }, 4, 3), 6.8, 6, PX + 1.9, 3, -2.2);
block(scene, 0xe6dccb, LX + 4.55, LX + 4.85, 0, 6, -2.2, -1.95, 0.016);
// mesa y balanza
block(scene, 0x9aa4ae, LX - 0.9, LX + 0.7, 0.8, 0.86, 0.15, -0.6, 0.014);
for (const dx of [-0.85, 0.65]) block(scene, 0x5d6772, LX + dx - 0.03, LX + dx + 0.03, 0, 0.8, 0.1, 0.04, 0.008);
const SC = V(LX - 0.2, 0.86, -0.15);
block(scene, 0xd6402e, SC.x - 0.17, SC.x + 0.17, SC.y, SC.y + 0.12, SC.z + 0.13, SC.z - 0.13, 0.012);
{ const pl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 24), flat(0xd9dde3)), 0.008); pl.position.set(SC.x, SC.y + 0.16, SC.z); scene.add(pl);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 8), basic(0x7d8590)); st.position.set(SC.x, SC.y + 0.135, SC.z); scene.add(st); }
const gramSign = k.sign('14 g', 0.2, 0.08, { bg: '#e9f7d8' }); gramSign.position.set(SC.x, SC.y + 0.06, SC.z + 0.132); scene.add(gramSign);
const brush = new THREE.Group(); scene.add(brush);
{ const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), flat(0xc8443a)), 0.006); h.position.y = -0.09; brush.add(h);
  const b = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 8), basic(0xf0d58a)); b.rotation.z = PI; b.position.y = -0.2; brush.add(b); }
// heladera abierta con bandejas de hielo
{ const w = 0.8, d = 0.65, h = 1.75, z0 = -0.35;
  block(scene, 0xf4f4f0, FR - w / 2, FR + w / 2, 0, 0.05, z0, z0 - d, 0.016); block(scene, 0xf4f4f0, FR - w / 2, FR + w / 2, h - 0.05, h, z0, z0 - d, 0.016);
  for (const sd of [-1, 1]) block(scene, 0xf4f4f0, FR + sd * (w / 2) - 0.03, FR + sd * (w / 2) + 0.03, 0, h, z0, z0 - d, 0.016);
  k.plane(scene, 0xd8ecf5, w, h, FR, h / 2, z0 - d + 0.01);
  for (const y of [0.55, 0.95, 1.35]) block(scene, 0xbfdcea, FR - w / 2 + 0.03, FR + w / 2 - 0.03, y - 0.01, y + 0.01, z0, z0 - d + 0.02, 0.006);
  const door = new THREE.Group(); door.position.set(FR - w / 2, 0, z0); door.rotation.y = -1.9; scene.add(door);
  block(door, 0xf4f4f0, 0, w, 0.03, h - 0.03, 0.06, 0, 0.016); block(door, 0xb9bec8, w - 0.12, w - 0.08, 0.8, 1.2, 0.1, 0.06, 0.008);
  for (const y of [0.55, 1.0, 1.4]) block(door, 0xbfdcea, 0.08, w - 0.08, y - 0.02, y + 0.02, -0.02, -0.14, 0.006); }
const TRAY_F = [V(FR - 0.18, 0.97, -0.7), V(FR + 0.18, 0.97, -0.7), V(FR, 1.37, -0.7)];
for (const p of TRAY_F) { block(scene, 0x9fd0ea, p.x - 0.16, p.x + 0.16, p.y, p.y + 0.03, p.z + 0.13, p.z - 0.13, 0.006); picture(scene, 0.3, 0.22, p.x, p.y + 0.032, p.z, (g, W, H) => { g.fillStyle = '#e8f6ff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7fb3d0'; g.lineWidth = 5; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(i * W / 3, 0); g.lineTo(i * W / 3, H); g.stroke(); } g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); }, 128).rotation.x = -PI / 2; }
const frost = makeSmoke(10, 0xffffff, 0.022, 0.6);
const carryTray = new THREE.Group(); scene.add(carryTray);
block(carryTray, 0x9fd0ea, -0.16, 0.16, 0, 0.03, 0.13, -0.13, 0.006);
// el tubo (bomba abierta para ver las bandejas)
{ const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.5, 28, 1, true, 0.55, PI * 2 - 1.1), flat(0x9aa4ae, { side: THREE.DoubleSide })); tube.position.set(TB, 0.9, -0.5); tube.castShadow = true; scene.add(tube);
  for (const y of [0.15, 1.65]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 6, 28), INK); r.rotation.x = PI / 2; r.position.set(TB, y, -0.5); scene.add(r); }
  const nose = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.4, 28), flat(0x7d8590)), 0.016); nose.position.set(TB, 1.85, -0.5); scene.add(nose);
  for (let i = 0; i < 4; i++) { const f = block(scene, 0x5d6772, -0.02, 0.02, 0, 0.3, 0.55, 0, 0.008); f.position.set(TB + Math.cos(i * PI / 2 + PI / 4) * 0.4, 0.15, -0.5 + Math.sin(i * PI / 2 + PI / 4) * 0.4); f.rotation.y = -(i * PI / 2 + PI / 4); }
  for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 1.5), INK); e.position.set(TB + sd * 0.36 * Math.sin(0.55), 0.9, -0.5 + 0.36 * Math.cos(0.55) + 0.01); scene.add(e); } }
const tubeTrays = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.022, 24), flat(i % 2 ? 0xc9a26a : 0xb98f58)); m.position.set(TB, 0.2 + i * 0.054, -0.5); m.visible = false; scene.add(m); return m; });
const sign26 = card('26 BANDEJAS', 0.5, 0.13, { bg: '#ffd23a' }); sign26.position.set(TB + 0.68, 1.55, -0.45);
const sign1000 = card('+1.000 MURCIÉLAGOS', 0.5, 0.11, { bg: '#ffffff', fg: '#d6302a' }); sign1000.position.set(TB + 0.68, 1.37, -0.45);
block(scene, 0x7a4b2a, TB + 0.66, TB + 0.70, 0, 1.3, -0.47, -0.51, 0.006);
// pizarrón del plan
block(scene, 0x8a5a33, PX - 1.2, PX + 1.2, 1.0, 2.5, -2.17, -2.12, 0.016);
k.plane(scene, 0x2f5a46, 2.25, 1.35, PX, 1.75, -2.11);
const chalk = (w, h, x, y, draw) => { const p = picture(scene, w, h, x, y, -2.09, (g, W, H) => { g.strokeStyle = '#f4f1e8'; g.fillStyle = '#f4f1e8'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; draw(g, W, H); }, 256); p.userData.s0 = 1; return p; };
const bTitle = chalk(0.8, 0.2, PX - 0.45, 2.28, (g, W, H) => { g.font = '800 50px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EL PLAN', W / 2, H / 2 + 3); });
const bPlane = chalk(0.6, 0.3, PX - 0.65, 1.95, (g, W, H) => { g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.38, H * 0.14, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(W * 0.4, H / 2); g.lineTo(W * 0.55, H * 0.1); g.lineTo(W * 0.62, H * 0.1); g.lineTo(W * 0.56, H / 2); g.stroke();
  g.beginPath(); g.moveTo(W * 0.14, H / 2); g.lineTo(W * 0.08, H * 0.22); g.lineTo(W * 0.16, H * 0.3); g.stroke(); g.setLineDash([10, 12]); g.beginPath(); g.moveTo(W * 0.5, H * 0.66); g.lineTo(W * 0.62, H * 0.98); g.stroke(); });
const bChute = chalk(0.36, 0.5, PX - 0.1, 1.62, (g, W, H) => { g.beginPath(); g.arc(W / 2, H * 0.3, W * 0.4, PI, 0); g.closePath(); g.stroke(); for (const x of [0.1, 0.5, 0.9]) { g.beginPath(); g.moveTo(W * x, H * 0.3); g.lineTo(W / 2, H * 0.62); g.stroke(); } g.strokeRect(W * 0.4, H * 0.62, W * 0.2, H * 0.3); });
const bSun = chalk(0.5, 0.3, PX + 0.6, 2.05, (g, W, H) => { g.beginPath(); g.moveTo(0, H * 0.85); g.lineTo(W, H * 0.85); g.stroke(); g.beginPath(); g.arc(W / 2, H * 0.85, H * 0.42, PI, 0); g.stroke(); for (let i = 0; i < 7; i++) { const a = PI + (i + 0.5) / 7 * PI; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * H * 0.52, H * 0.85 + Math.sin(a) * H * 0.52); g.lineTo(W / 2 + Math.cos(a) * H * 0.75, H * 0.85 + Math.sin(a) * H * 0.75); g.stroke(); } });
const bHouses = chalk(0.75, 0.42, PX + 0.6, 1.4, (g, W, H) => { for (let i = 0; i < 3; i++) { const x = W * 0.12 + i * W * 0.29; g.strokeRect(x, H * 0.55, W * 0.2, H * 0.38); g.beginPath(); g.moveTo(x - 10, H * 0.57); g.lineTo(x + W * 0.1, H * 0.3); g.lineTo(x + W * 0.2 + 10, H * 0.57); g.stroke(); } });
const bArrows = chalk(0.75, 0.42, PX + 0.6, 1.62, (g, W, H) => { g.strokeStyle = '#ff7a6a'; g.fillStyle = '#ff7a6a'; for (let i = 0; i < 3; i++) { const x = W * 0.22 + i * W * 0.29; g.beginPath(); g.moveTo(x - 30, 10); g.quadraticCurveTo(x - 40, H * 0.4, x + 4, H * 0.62); g.stroke(); g.beginPath(); g.moveTo(x + 10, H * 0.66); g.lineTo(x - 14, H * 0.6); g.lineTo(x + 2, H * 0.5); g.fill(); } });
const pointer = rod(0x8a5a33, 0.01);
// maqueta de casas de madera y papel
block(scene, 0x7a4b2a, MQ - 0.48, MQ + 0.48, 0, 0.8, 0.05, -0.55, 0.016);
block(scene, 0x8fbf7a, MQ - 0.46, MQ + 0.46, 0.8, 0.82, 0.03, -0.53, 0.008);
const HOUSES = [[-0.3, -0.13], [0, -0.13], [0.3, -0.13], [-0.15, -0.4], [0.15, -0.4]].map(([dx, dz]) => V(MQ + dx, 0.82, dz));
const paperTex = picture(scene, 0.01, 0.01, 0, -5, 0, (g, W, H) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#a87a3a'; g.lineWidth = 7; g.strokeRect(3, 3, W - 6, H - 6); for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(i * W / 3, 0); g.lineTo(i * W / 3, H); g.stroke(); } g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); }, 128).material;
const holes = [];
for (const p of HOUSES) {
  block(scene, 0xc89a5a, p.x - 0.11, p.x + 0.11, p.y, p.y + 0.15, p.z + 0.08, p.z - 0.08, 0.008);
  const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.13), paperTex); pp.position.set(p.x, p.y + 0.075, p.z + 0.083); scene.add(pp);
  const roof = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 3), flat(0x5a6a7a)), 0.008); roof.rotation.z = PI / 2; roof.rotation.x = PI / 2; roof.position.set(p.x, p.y + 0.18, p.z); roof.scale.set(1, 1, 0.55); scene.add(roof);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), INK); hole.position.set(p.x + 0.03, p.y + 0.06, p.z + 0.085); hole.visible = false; scene.add(hole); holes.push(hole);
}
const miniFire = makeFire(5, 0.07);
const arrows = HOUSES.map(p => { const a = k.poly(scene, [[0, 0], [0.05, 0.03], [0.02, 0.03], [0.02, 0.1], [-0.02, 0.1], [-0.02, 0.03], [-0.05, 0.03]], 0xe0302a, 0.008); a.position.set(p.x + 0.13, p.y + 0.24, p.z + 0.1); a.rotation.z = 0.7; a.visible = false; return a; });

// =====================================================================================
// DORMITORIO (200) y ALERO (205)
// =====================================================================================
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527', seed: 9 }, 4, 3), 4, 4, DX, 0.001, 0, true);
surface(scene, tex.stripes({ a: '#e9d9f0', b: '#dcc8e6', dot: '#c9b0d8', n: 8 }, 3, 2), 4, 3.2, DX, 1.6, -1.6);
windowPic(scene, 0.8, 0.9, DX - 1.0, 1.7, -1.58, { sky: '#1f2a5a', curtain: '#3f7a8f' });
{ block(scene, 0x7a4b2a, DX - 0.55, DX + 1.15, 0.12, 0.36, 0.15, -1.3, 0.016);
  block(scene, 0x7a4b2a, DX - 0.6, DX - 0.5, 0, 1.05, 0.15, -1.3, 0.016); block(scene, 0x7a4b2a, DX + 1.1, DX + 1.2, 0, 0.75, 0.15, -1.3, 0.016);
  block(scene, 0xf4f1e8, DX - 0.5, DX + 1.1, 0.36, 0.52, 0.12, -1.27, 0.012);
  block(scene, 0xc8443a, DX - 0.2, DX + 1.12, 0.5, 0.56, 0.2, -1.29, 0.012);
  block(scene, 0xc8443a, DX - 0.2, DX + 1.12, 0.18, 0.56, 0.2, 0.17, 0.012);
  const pil = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.3, 4, 10), flat(0xffffff)), 0.012); pil.rotation.z = PI / 2; pil.position.set(DX - 0.33, 0.6, -0.55); pil.scale.set(1, 1, 1.8); scene.add(pil);
  k.plane(scene, 0x120c18, 1.3, 0.17, DX + 0.45, 0.09, 0.1);
  block(scene, 0x9a6638, DX + 1.3, DX + 1.75, 0, 0.6, -0.8, -1.25, 0.014); }
const cat = new THREE.Group(); scene.add(cat);
const catBody = new THREE.Group(); cat.add(catBody);
const catEyes = [];
{ const CAT = 0xf08a24;
  const b = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.26, 6, 14), flat(CAT)), 0.012); b.rotation.z = PI / 2; b.position.y = 0.2; catBody.add(b);
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.012, 4, 16, PI), basic(0xc8661a)); s.position.set(-0.08 + i * 0.08, 0.2, 0); s.rotation.y = PI / 2; catBody.add(s); }
  const h = new THREE.Group(); h.position.set(0.24, 0.32, 0.02); catBody.add(h); catBody.userData.head = h;
  h.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), flat(CAT)), 0.012));
  for (const sd of [-1, 1]) { const e = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 8), flat(CAT)), 0.008); e.position.set(0.0, 0.1, sd * 0.06); e.rotation.x = sd * 0.3; h.add(e); }
  for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), basic(0xd9f05a)); e.position.set(sd * 0.04 + 0.02, 0.02, 0.105); h.add(e); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.03), INK); p.position.set(sd * 0.04 + 0.02, 0.02, 0.107); h.add(p); catEyes.push(e, p); }
  const nose = new THREE.Mesh(new THREE.CircleGeometry(0.012, 8), basic(0xe8665c)); nose.position.set(0.02, -0.025, 0.108); h.add(nose);
  for (const [x, z] of [[-0.12, 0.06], [-0.12, -0.06], [0.13, 0.06], [0.13, -0.06]]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8), flat(CAT)), 0.008); l.position.set(x, 0.07, z); catBody.add(l); }
  const tail = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.25, 4, 8), flat(CAT)), 0.008); tail.position.set(-0.3, 0.32, 0); tail.rotation.z = 0.7; catBody.add(tail); catBody.userData.tail = tail; }
const glowEyes = [-1, 1].map(sd => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.02, 12), basic(0xe6ff5a)); m.position.set(DX + 0.42 + sd * 0.05, 0.1, 0.105); m.visible = false; scene.add(m); return m; });
// alero (casa por fuera)
surface(scene, tex.grass({}, 4, 2), 9, 6, EX + 2.5, 0.001, 0, true);
backdrop(EX + 3, [[0, '#4f8fd8'], [1, '#cbe9f5']], { w: 30, h: 20, z: -9, y: 6 });
for (const x of [-3.5, 3.6]) k.tree(EX + x, -3.2, { h: 2.6 });
k.cloud(EX - 1, 5.5, -8, 1); k.cloud(EX + 3, 6.5, -8, 1.2);
surface(scene, tex.planks({ base: '#d9b98a', line: '#a8875a', seed: 3, n: 8 }, 3, 2), 3.6, 2.5, EX - 0.2, 1.25, -0.45);
windowPic(scene, 0.7, 0.8, EX - 0.9, 1.3, -0.43, { sky: '#ffe9a8', curtain: '#4f8f6b' });
const ROOF_Y = 2.5;
{ const r = block(scene, 0x8f2f2a, EX - 2.2, EX + 1.8, -0.05, 0.08, 0.55, -0.85, 0.02); r.position.y = ROOF_Y + 0.32; r.rotation.x = 0.42;
  k.poly(scene, [[EX - 2.0, ROOF_Y], [EX + 1.6, ROOF_Y], [EX + 1.6, ROOF_Y + 0.26], [EX - 2.0, ROOF_Y + 0.26]], 0x2a1a24, 0.01).position.z = -0.42; }
const bomb = new THREE.Group(); scene.add(bomb);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), flat(0x2b2f3a)), 0.014); b.scale.set(1, 1.6, 1); bomb.add(b);
  for (let i = 0; i < 4; i++) { const f = block(bomb, 0x5d6772, -0.01, 0.01, 0.2, 0.42, 0.12, -0.12, 0.006); f.rotation.y = i * PI / 2; } }

// =====================================================================================
// PERSONAJES
// =====================================================================================
const KHAKI = 0xa58f58, KHAKI_D = 0x6b5a32;
const den = makeToon({ shirt: 0xa9dcf2, hair: 0x5a3a22, detail: ['collar', 'buttons'], trim: 0xffffff });
const g1 = makeToon({ shirt: KHAKI, hair: 0x9aa0a8, mustache: true, hat: { type: 'kepi', color: KHAKI_D }, detail: ['belt', 'buttons', 'badge'], trim: 0x7d6a3e });
const g2 = makeToon({ shirt: KHAKI, hair: 0x2b2118, hat: { type: 'kepi', color: KHAKI_D }, detail: ['belt', 'buttons', 'badge'], trim: 0x7d6a3e });
const off = makeToon({ shirt: 0x2b3550, hair: 0x9a9a9a, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff });
const sol1 = makeToon({ shirt: 0xb8a46a, hair: 0x6b4a2a, hat: { type: 'kepi', color: 0x4f5f3a }, detail: ['belt'] });
const sol2 = makeToon({ shirt: 0xb8a46a, hair: 0x2b2118, hat: { type: 'kepi', color: 0x4f5f3a }, detail: ['belt'] });
const pho = makeToon({ shirt: 0xe0b040, hair: 0x3a2a20, hat: { type: 'fedora', color: 0x6b4a2a, band: 0x2b2f3a }, detail: ['stripes'] });
const ALL = [den, g1, g2, off, sol1, sol2, pho];
ALL.forEach(tn => scene.add(tn.root));
// espejo frontal del dentista y hollín para el final
{ const band = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.016, 6, 30), INK); band.rotation.x = PI / 2 - 0.35; band.position.y = 0.06; den.head.add(band);
  const n = V(0, 0.55, 0.83).normalize(); const mr = new THREE.Group(); mr.position.copy(n).multiplyScalar(0.33); mr.quaternion.setFromUnitVectors(V(0, 0, 1), n); den.head.add(mr);
  mr.add(new THREE.Mesh(new THREE.CircleGeometry(0.085, 20), INK)); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), basic(0xdfe9f2)); gl.position.z = 0.002; mr.add(gl);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.02, 10), basic(0xffffff)); sh.position.set(-0.025, 0.025, 0.004); mr.add(sh); }
const soot = new THREE.Group(); den.head.add(soot); soot.visible = false;
for (const [x, y, r] of [[0.2, -0.08, 0.05], [-0.21, -0.03, 0.045], [0.12, 0.17, 0.035], [-0.08, -0.2, 0.03]]) { const n = V(x, y, Math.sqrt(0.09 - x * x - y * y)).normalize(); const m = new THREE.Mesh(new THREE.CircleGeometry(r, 12), new THREE.MeshBasicMaterial({ color: 0x4a4550, transparent: true, opacity: 0.8 })); m.position.copy(n).multiplyScalar(0.305); m.quaternion.setFromUnitVectors(V(0, 0, 1), n); soot.add(m); }
const sootPuff = makeSmoke(5, 0x6c707a, 0.06, 0.6);

// murciélagos
const hero = makeBat(0.95, { phase: 0.3 });
const pool = Array.from({ length: 18 }, (_, i) => makeBat(0.42, { phase: i * 1.37 }));
const eaveBat = makeBat(0.85, { phase: 1.1 });
const earBat = makeBat(0.55, { phase: 2.0 });
const ALLBATS = [hero, eaveBat, earBat, ...pool, ...mapBats];

// signos
const zz = Array.from({ length: 4 }, () => k.glyph('Z', '#ffffff', 0.13));
const haha = [k.glyph('JA', '#ffffff', 0.26), k.glyph('JA', '#ffffff', 0.26), k.glyph('JA', '#ffffff', 0.26)];
const bangA = k.glyph('!', '#ffd23a', 0.36), bangB = k.glyph('!', '#ffd23a', 0.36), bangC = k.glyph('!', '#ffd23a', 0.36), bangBat = k.glyph('!', '#ffd23a', 0.2);
const okBat = k.glyph('✓', '#59c36a', 0.22), sweat = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x7cc4f0)), 0.008); sweat.scale.y = 1.4; scene.add(sweat);
const sparkle = Array.from({ length: 3 }, () => k.glyph('✦', '#fff1a8', 0.12));
const puffA = k.puffs(5), puffB = k.puffs(5);

// =====================================================================================
// POSAR
// =====================================================================================
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk * 0.7), squash: breathe(t, kk), ...p }, t, kk)); };
const toCam = (x, z = 3) => V(x, 1.4, z);

function poseConsultorio(t) {
  const on = t < c[2] + 0.8;
  drill.visible = on; cord.visible = on; tweez.forEach(m => { m.visible = on && t < c[1]; });
  if (!on) { mapBats.forEach(b => { b.g.visible = false; }); return; }
  // murciélago en la mano: forcejea
  const bob = 0.03 * Math.sin(t * 9), turn = prog(t, quieT - 0.2, quieT + 0.4) * (1 - prog(t, c[1] - 0.2, c[1] + 0.3));
  hero.g.position.set(VB.x - 0.05 * turn, VB.y + bob, VB.z); hero.g.rotation.set(0, -0.25 + 0.1 * Math.sin(t * 3), 0.12 * Math.sin(t * 5));
  hero.set(t, { flap: 1, wide: t < c[1] ? 1 : 0.4, caps: 1, speed: 19, look: -1 });
  // dentista
  const press = 0.025 * Math.max(0, Math.sin(t * 7));
  const capW = hero.caps.getWorldPosition(T.a);
  let handL, look, mood;
  if (t < quieT - 0.15) { handL = V(capW.x - 0.1, capW.y - 0.04, capW.z + 0.1 - press); look = V(VB.x, VB.y, VB.z + 0.4); }
  else if (t < c[1]) { const pk = prog(t, quieT - 0.1, quieT + 0.4); handL = V(lerp(DNX - 0.2, DNX - 0.62, pk), lerp(1.1, 1.5, pk) + 0.04 * Math.sin(t * 5), DNZ + 0.15);
    look = t < enemT - 0.2 ? V(-1.05, 1.62, -2) : toCam(DNX + 0.5); }
  else { handL = V(DNX - 0.42, 1.3 + 0.03 * Math.sin(t * 30), DNZ + 0.42); look = toCam(DNX + 0.3, 3.5); }
  mood = moodAt(t, [[0, 'effort'], [quieT, 'sly'], [enemT + 0.3, 'happy'], [noEraT, 'happy'], [dentT, 'happy']]);
  P(den, { x: DNX, z: DNZ, face: t < quieT ? 0.55 : t < c[1] ? lerp(0.55, -0.2, prog(t, quieT, quieT + 0.5)) : 0.35, handR: V(VB.x + 0.1, VB.y + 0.07 + bob, VB.z - 0.05), wR: 1, handL, wL: 1, look, ...mood,
    y: hop(t, dentT, 0.06) }, t, 0.3);
  den.hand(0, T.b);
  // pinza (hasta el cambio de frase) / torno (después)
  if (t < c[1]) { for (const [i, m] of tweez.entries()) rodBetween(m, V(T.b.x + (i ? 0.012 : -0.012), T.b.y, T.b.z), t < quieT - 0.15 ? V(capW.x - 0.035 + (i ? 0.004 : -0.004), capW.y, capW.z + 0.02) : V(T.b.x - 0.1, T.b.y + 0.12 + (i ? 0.01 : -0.01), T.b.z)); }
  const holding = t >= c[1];
  drill.position.copy(holding ? T.b : V(0.85, 1.02, -1.3)); drill.position.y += holding ? 0.08 : 0; drill.rotation.set(0, 0, holding ? -0.25 : 1.4);
  rodBetween(cord, V(drill.position.x, drill.position.y - 0.08, drill.position.z), V(0.8, 0.94, -1.35));
  // murciélagos dibujados volando sobre el mapa
  mapBats.forEach((b, i) => { const vis = t > quieT - 0.5 && t < c[1] + 0.2; b.g.visible = vis; if (!vis) return;
    const a = t * 1.3 + i / 7 * PI * 2; b.g.position.set(-1.05 + 0.42 * Math.cos(a) + 0.12 * Math.sin(t * 3 + i), 1.75 + 0.22 * Math.sin(a * 1.3) + 0.05 * Math.sin(t * 5 + i), -1.95);
    const sk = popIn(t, quieT - 0.5 + i * 0.08, c[1] + 0.3); b.g.scale.setScalar(0.2 * Math.max(sk, 0.001)); b.set(t, { flap: 1, speed: 22 }); });
}

function poseCuartel(t) {
  const on = inR(t, c[1] + 1.5, casaT + 0.3);
  if (!on) { haha.forEach(m => { m.visible = false; }); return; }
  const laugh = win(t, rienT - 0.2, cartaT, 0.15), flapA = win(t, vamosT - 0.1, cartaT - 0.2, 0.2);
  const tossK = prog(t, TOSS - 0.4, TOSS);
  P(g1, { x: QX - 0.45, z: 0.2, face: 0.35, squash: breathe(t) * (1 - 0.05 * laugh * Math.abs(Math.sin(t * 14))), lean: -0.12 * laugh,
    handR: tossK < 1 && t < TOSS + 0.3 ? V(QX - 0.15 + 0.3 * tossK, 1.05 + 0.45 * tossK, 0.55) : V(QX - 0.05, 1.5, 0.45), wR: 1,
    handL: V(QX - 0.75, 0.85 + 0.04 * Math.abs(Math.sin(t * 13)) * laugh, 0.45), wL: laugh,
    look: t < cartaT - 0.4 ? toCam(QX - 0.45) : V(QX + 3, 1.6, 1), ...moodAt(t, [[0, 'neutral'], [rienT - 0.1, 'happy'], [cartaT - 0.3, 'sly']]) }, t, 1.1);
  g1.head.getWorldPosition(T.g1);
  P(g2, { x: QX + 0.45, z: 0.1, face: -0.3, y: hop(t, ratT, 0.07) + hop(t, volT, 0.05), lean: -0.08 * laugh,
    handL: V(QX + 0.45 - 0.42, 1.15 + 0.22 * Math.sin(t * 16) * flapA, 0.2 + 0.1), wL: flapA, handR: V(QX + 0.45 + 0.42, 1.15 + 0.22 * Math.sin(t * 16 + 0.3) * flapA, 0.3), wR: flapA,
    look: toCam(QX + 0.2), ...moodAt(t, [[0, 'neutral'], [rienT, 'happy']]) }, t, 2.3);
  g2.head.getWorldPosition(T.g2);
  haha.forEach((m, i) => { const u = ((t - rienT) * 1.1 + i / 3) % 1; const h = i === 1 ? T.g2 : T.g1, sd = i === 1 ? 1 : -1; k.glyphAt(m, h, (i === 1 ? 0.12 : i === 0 ? -0.15 : 0.15), 0.34 + 0.3 * u, t > rienT - 0.1 && t < cartaT - 0.1 ? Math.sin(PI * u) : 0, 0.2 * sd); });
}

function poseCasaBlanca(t) {
  const on = inR(t, cartaT - 0.4, c[4] + 0.05);
  letter.visible = on && t > casaT + 0.35; noteG.visible = letter.visible; pen.visible = on && t > alguT - 0.3;
  // la carta vuela del cuartel a la Casa Blanca
  const fly = prog(t, TOSS, ARR);
  envelope.visible = t > c[2] && t < ARR + 0.4;
  if (t < TOSS) { g1.hand(1, T.a); envelope.position.set(T.a.x + 0.05, T.a.y + 0.08, T.a.z + 0.05); envelope.rotation.set(0, 0.3, 0.2); envelope.scale.setScalar(1); }
  else if (envelope.visible) { envelope.position.set(lerp(QX + 0.1, WX - 0.35, fly), lerp(1.5, 1.32, fly) + 0.5 * Math.sin(PI * fly), lerp(0.55, -0.72, fly)); envelope.rotation.set(0.3 * Math.sin(t * 6), t * 7, 0.3 * Math.sin(t * 5)); }
  if (!on) return;
  const writing = prog(t, anotaT - 0.1, locoT + 0.25);
  const nx = LETTER.x - 0.19 + 0.38 * writing;
  P(off, { x: WX - 0.05, z: -1.25, face: 0.15, lean: t > alguT - 0.3 ? 0.28 : 0,
    handL: t < casaT + 0.5 ? V(WX - 0.35, 1.3, -0.85) : V(WX - 0.25, 0.86, -0.75), wL: 1,
    handR: t > alguT - 0.3 ? V(nx + 0.01, 0.86 + 0.02 * Math.abs(Math.sin(t * 22)), LETTER.z + 0.12) : V(WX + 0.25, 0.95, -0.85), wR: 1,
    look: t < casaT + 0.4 ? V(WX - 0.35, 1.3, -0.6) : t < locoT + 0.3 ? V(LETTER.x, 0.8, LETTER.z + 0.1) : toCam(WX),
    ...moodAt(t, [[0, 'surprised'], [alguT, 'neutral'], [locoT + 0.2, 'happy']]), y: hop(t, locoT + 0.3, 0.05) }, t, 0.9);
  off.hand(1, T.a); rodBetween(pen, T.a, V(T.a.x - 0.03, T.a.y - 0.07, T.a.z + 0.04));
  note.scale.x = Math.max(writing, 0.001);
  flag.rotation.y = 0.12 * Math.sin(t * 2.2);
}

function poseCueva(t) {
  const on = inR(t, c[4] - 0.05, c[5] + 0.05);
  nets.forEach(n => { n.visible = false; });
  if (!on) return;
  const catchK = prog(t, murc4T - 0.25, murc4T + 0.2);
  pool.forEach((b, i) => {
    if (i === 17) { // el atrapado
      nets[0].getWorldPosition(T.a); b.g.position.set(T.a.x, T.a.y, T.a.z); b.g.position.copy(nets[0].localToWorld(V(0, 1.28, -0.05)));
      if (catchK < 1) { b.g.position.lerp(V(CV - 0.2, 2.0, 0), 1 - catchK); }
      b.g.rotation.set(0, 0, 0.2 * Math.sin(t * 8)); b.g.scale.setScalar(0.42); b.set(t, { flap: 1, speed: 24, wide: catchK > 0.9 ? 1 : 0, caps: 0 });
      return;
    }
    const u = ((t - c[4]) * 0.42 + i / 17) % 1, a = u * 7 + i * 0.9, r = 0.35 + 1.7 * u;
    b.g.position.set(MOUTH.x + Math.cos(a) * r, MOUTH.y + 0.1 + u * 2.4 + 0.12 * Math.sin(t * 4 + i), MOUTH.z + 0.2 + u * 2.3);
    b.g.rotation.set(0, 0.4 * Math.sin(a), 0.2 * Math.sin(t * 6 + i)); b.g.scale.setScalar(0.42 * (0.6 + 0.6 * u)); b.set(t, { flap: 1, speed: 20, caps: 0 });
  });
  const sw = Math.sin(t * 5) * 0.4;
  P(sol1, { x: CV - 0.65, z: 0.55, face: 0.45, y: hop(t, murc4T - 0.3, 0.08), lean: 0.1 * catchK, handR: V(CV - 0.35, 1.2, 0.75), wR: 1, handL: V(CV - 0.55, 1.0, 0.8), wL: 1,
    look: t < murc4T ? V(CV - 0.2, 2.1, 0) : toCam(CV - 0.4), ...moodAt(t, [[0, 'effort'], [murc4T + 0.1, 'happy']]) }, t, 0.6);
  sol1.hand(1, T.a); nets[0].visible = true; nets[0].position.set(T.a.x, T.a.y - 0.6, T.a.z); nets[0].rotation.set(-0.2, 0, -0.35 + (1 - catchK) * sw - 0.3 * catchK);
  P(sol2, { x: CV + 0.75, z: 0.35, face: -0.45, handR: V(CV + 0.95, 1.25 + 0.1 * Math.sin(t * 6), 0.6), wR: 1, handL: V(CV + 0.55, 1.0, 0.6), wL: 0.6,
    look: V(CV + 0.3, 2.4, -0.5), ...moodAt(t, [[0, 'surprised'], [cuevaT, 'effort']]) }, t, 1.9);
  sol2.hand(1, T.a); nets[1].visible = true; nets[1].position.set(T.a.x, T.a.y - 0.6, T.a.z); nets[1].rotation.set(-0.1, 0, 0.4 + 0.5 * Math.sin(t * 4.3));
}

function poseLab(t) {
  const on = inR(t, c[5] - 0.05, c[11] + 0.05);
  brush.visible = false; carryTray.visible = false; pointer.visible = false;
  [bTitle, bPlane, bChute, bSun, bHouses, bArrows].forEach(p => { p.visible = on; });
  tubeTrays.forEach(m => { m.visible = on && t > c[5]; });
  if (!on) { frost.hide(); miniFire.set(t, [[0, 0, 0]], [0]); arrows.forEach(a => { a.visible = false; }); holes.forEach(h => { h.visible = false; }); return; }
  // balanza: el murciélago arriba, la aguja tiembla
  const inScale = t < escT;
  if (inScale) { hero.g.position.set(SC.x, SC.y + 0.29 + 0.01 * Math.sin(t * 6), SC.z + 0.02); hero.g.rotation.set(0, 0.25, 0.06 * Math.sin(t * 4));
    hero.set(t, { flap: t < gramT + 0.4 ? 0.35 : 0.15, fold: t < gramT + 0.4 ? 0.3 : 0.6, speed: 12, caps: popIn(t, pegT - 0.05, END), wide: win(t, pegT - 0.1, pechoT + 0.6, 0.15), look: 1 }); }
  gramSign.scale.setScalar(1 + 0.12 * win(t, gramT - 0.15, gramT + 0.6, 0.15));
  // heladera: bandejas con murciélagos dormidos
  pool.forEach((b, i) => {
    if (i >= 6) return;
    const tr = TRAY_F[Math.floor(i / 2)], sd = i % 2 ? 1 : -1;
    b.g.position.set(tr.x + sd * 0.07, tr.y + 0.09, tr.z + 0.02); b.g.rotation.set(-0.2, 0, sd * 0.25 + 0.04 * Math.sin(t * 1.5 + i)); b.g.scale.setScalar(0.4);
    b.set(t, { fold: 1, sleep: 1, caps: 1 });
  });
  zz.forEach((m, i) => { const u = (t * 0.7 + i / 4) % 1, tr = TRAY_F[i % 3]; k.glyphAt(m, V(tr.x, tr.y + 0.18, tr.z), 0.06 + 0.1 * u, 0.1 + 0.25 * u, t > escT - 0.4 && t < metenT + 0.6 ? Math.sin(PI * u) : 0, 0.2); });
  if (t > escT - 0.5 && t < metenT + 0.8) frost.run(t, escT - 0.5, (tb, i, o) => o.set(FR - 0.3 + (i % 5) * 0.15, 0.6 + (i % 3) * 0.4, -0.35), { life: 1.8, rise: -0.25, drift: 0.2, grow: 1.2, spread: 0.3 }); else frost.hide();
  // tubo: bandejas que se apilan
  const nT = Math.round(26 * prog(t, tuboT - 0.2, band7T + 0.4));
  tubeTrays.forEach((m, i) => { m.visible = t < c[11] && i < nT; });
  S(sign26, popIn(t, veintT - 0.15, c[11])); S(sign1000, popIn(t, mil7T - 0.15, c[11]));
  // pizarrón: piezas de tiza que aparecen
  S(bTitle, popIn(t, planT - 0.15, END)); S(bPlane, popIn(t, soltT - 0.2, END)); S(bChute, popIn(t, paraT - 0.15, END)); S(bSun, popIn(t, amanT - 0.15, END));
  S(bHouses, popIn(t, escoT - 0.3, END)); S(bArrows, popIn(t, techT - 0.2, END));
  bChute.position.y = 1.62 + 0.18 * (1 - prog(t, paraT - 0.15, amanT + 0.6));
  // dentista: balanza -> heladera -> tubo -> pizarrón
  let pd;
  const DS = LX + 0.45, DF = FR - 0.78, DT = TB - 0.68, DP = PX - 1.35;
  if (t < escT - 0.3) {
    const bL = V(SC.x + 0.06, SC.y + 0.34, SC.z + 0.12);
    pd = { x: DS, z: 0.4, face: -0.25, lean: 0.18 * prog(t, capsT - 0.4, capsT), handR: t > capsT - 0.5 ? V(bL.x + 0.05 + 0.02 * Math.sin(t * 9), bL.y + 0.02, bL.z + 0.08) : V(DS - 0.3, 1.05, 0.7), wR: 1,
      handL: t < gramT + 0.3 ? V(DS - 0.4, 1.0, 0.65) : V(DS - 0.15, 0.95, 0.75), wL: t < gramT + 0.3 ? 0.9 : 0.5,
      look: t < pesaT ? V(SC.x, SC.y + 0.3, SC.z) : t < gramT + 0.6 ? toCam(DS - 0.2) : t < pechoT + 0.2 ? V(SC.x, SC.y + 0.3, SC.z + 0.1) : toCam(DS - 0.4, 4),
      ...moodAt(t, [[0, 'neutral'], [gramT - 0.2, 'surprised'], [capsT, 'effort'], [pegT + 0.4, 'happy']]) };
    if (t > capsT - 0.5) { den.hand(1, T.a); brush.visible = true; brush.position.copy(T.a); brush.rotation.set(0, 0, 0.9); }
  } else if (t < c[7] - 0.4) {
    pd = t < escT + 0.25 ? { ...go(t, escT - 0.3, escT + 0.25, DS, DF), z: 0.4 } : { x: DF, z: 0.4, face: 0.7, handR: V(DF + 0.42, 1.0 + 0.05 * Math.sin(t * 4), 0.1), wR: 1, look: t < frioT ? V(FR, 1.1, -0.6) : toCam(DF + 0.3),
      ...moodAt(t, [[0, 'neutral'], [frioT, 'worried'], [hieloT, 'happy']]) };
    pd.handL = V(DF - 0.2, 0.95, 0.6); pd.wL = 0.4;
    if (t > hieloT - 0.2) { pd.handR = V(DF + 0.28, 1.0, 0.45); pd.handL = V(DF + 0.05, 1.0, 0.5); pd.wL = 1; }
  } else if (t < c[8] - 0.4) {
    pd = t < metenT + 0.1 ? { ...go(t, c[7] - 0.4, metenT + 0.1, DF, DT), z: 0.4 } : { x: DT, z: 0.4, face: 0.6, look: t < mil7T - 0.3 ? V(TB, 1.0, -0.5) : toCam(DT + 0.3),
      handR: V(DT + 0.36, 0.98 + 0.06 * Math.sin(t * 7), 0.0), handL: V(DT + 0.28, 1.0 + 0.06 * Math.sin(t * 7 + 1), 0.2), wR: t < band7T + 0.4 ? 1 : 0, wL: t < band7T + 0.4 ? 1 : 0,
      y: hop(t, mil7T, 0.07), ...moodAt(t, [[0, 'effort'], [mil7T - 0.1, 'happy']]) };
    if (t < metenT + 0.1) { pd.handR = V(pd.x + 0.25, 1.0, 0.5); pd.handL = V(pd.x - 0.05, 1.0, 0.55); pd.wL = pd.wR = 1; }
  } else {
    const tgt = t < paraT ? bPlane : t < escoT - 0.2 ? (t < amanT ? bChute : bSun) : t < techT ? bHouses : bArrows;
    pd = t < c[8] + 0.2 ? { ...go(t, c[8] - 0.4, c[8] + 0.2, DT, DP, 0.7), z: lerp(0.4, -1.2, prog(t, c[8] - 0.4, c[8] + 0.2)) }
      : { x: DP, z: -1.2, face: 0.45, look: toCam(DP + 0.6, 4), handR: V(DP + 0.4, 1.35, -0.95), wR: 1, ...moodAt(t, [[0, 'happy'], [paraT, 'sly'], [techT, 'happy']]) };
    if (t > c[8] + 0.2) { den.hand(1, T.a); pointer.visible = t < c[9] + 0.5; rodBetween(pointer, T.a, V(tgt.position.x + 0.05 * Math.sin(t * 4), tgt.position.y - 0.05, -2.06)); }
  }
  if (t < c[9] + 0.5) P(den, pd, t, 0.3);
  if (t > hieloT - 0.2 && t < metenT + 0.1) { den.hand(1, T.a); den.hand(0, T.b); carryTray.visible = true; carryTray.position.copy(T.a).lerp(T.b, 0.5); carryTray.position.y -= 0.03; carryTray.position.z += 0.05; }
  // maqueta: generales
  const poke = prog(t, papelT - 0.4, papelT);
  P(g1, { x: MQ - 0.66, z: -0.25, face: 0.85, handL: V(MQ - 0.8, 0.85, 0.1), wL: 0.5, handR: t > incenT ? V(MQ - 0.45, 1.5, 0.1) : V(MQ - 0.42, 0.92, 0.0), wR: 1,
    y: hop(t, incenT, 0.08), look: t < incenT - 0.3 ? V(MQ - 0.1, 0.9, 0.35) : toCam(MQ - 0.5), ...moodAt(t, [[0, 'sly'], [maderaT, 'neutral'], [incenT, 'surprised']]) }, t, 1.1);
  g1.head.getWorldPosition(T.g1);
  const hp = HOUSES[2];
  P(g2, { x: MQ + 0.66, z: -0.25, face: -0.85, lean: 0.15 * poke, handL: V(MQ + 0.8, 0.9, 0.1), wL: 0.4,
    handR: t < cadaT ? V(lerp(MQ + 0.45, hp.x + 0.03, poke), lerp(1.0, hp.y + 0.07, poke), lerp(0.05, hp.z + 0.12, poke)) : V(MQ + 0.45, 1.0, 0.05), wR: 1,
    look: t < nadieT ? V(MQ + 0.15, 0.9, 0.3) : toCam(MQ + 0.5), ...moodAt(t, [[0, 'neutral'], [papelT, 'surprised'], [cadaT, 'worried']]) }, t, 2.4);
  g2.head.getWorldPosition(T.g2);
  holes[2].visible = t > papelT;
  // murcielaguitos que entran bajo los aleros + flechas + llamitas
  mapBats.forEach((b, i) => { if (i >= HOUSES.length) return; const h = HOUSES[i], u = prog(t, cadaT - 0.2 + i * 0.12, murT > 0 ? cadaT + 0.6 + i * 0.12 : 0);
    const vis = t > cadaT - 0.3 && t < c[11]; b.g.visible = vis; if (!vis) return;
    b.g.position.set(lerp(h.x - 0.5 + i * 0.2, h.x + 0.1, u), lerp(1.45, h.y + 0.16, u) + 0.02 * Math.sin(t * 9 + i), lerp(0.3, h.z + 0.09, u)); b.g.scale.setScalar(0.17); b.g.rotation.set(0, 0, u > 0.98 ? PI : 0);
    b.set(t, { flap: u < 0.98 ? 1 : 0, fold: u >= 0.98 ? 1 : 0, speed: 24, caps: 1 }); });
  arrows.forEach((a, i) => { const s = popIn(t, cadaT + 0.45 + i * 0.1, prendT + 0.6); a.visible = s > 0.01; a.scale.setScalar(Math.max(s, 0.001)); });
  miniFire.set(t, HOUSES.map(h => [h.x + 0.08, h.y + 0.2, h.z + 0.05]), HOUSES.map((h, i) => popIn(t, incenT - 0.1 + i * 0.09, c[11] + 0.05)));
  k.glyphAt(bangA, T.g1, -0.42, 0.2, popIn(t, incenT, c[11]), 0.1 * Math.sin(t * 8));
}

function poseBase(t) {
  const on = inR(t, c[11] - 0.05, c[15] + 0.05) || t >= c[17] - 0.05;
  movie.visible = sun.visible = on;
  if (!on) { baseFire.set(t, [[0, 0, 0]], [0]); smokes.forEach(s => s.hide()); sootPuff.hide(); return; }
  const fin = t >= c[17] - 0.05;
  reels.forEach((r, i) => { r.rotation.y = t * 6 * (i ? -1 : 1); });
  crank.rotation.x = t * 8;
  sun.rotation.z = t * 0.25; sun.scale.setScalar(0.6 * (1 + 0.05 * Math.sin(t * 3)));
  // murciélagos: dormidos en las bandejas -> despiertan -> vuelan a la torre y a los hangares
  pool.forEach((b, i) => {
    if (fin) { b.g.visible = false; return; }
    const tr = TRAYS[Math.floor(i / 6)], j = i % 6, home = V(tr.x - 0.13 + (j % 3) * 0.13, tr.y + 0.12, tr.z - 0.06 + Math.floor(j / 3) * 0.13);
    const wake = t > despT - 0.25 + (i % 6) * 0.05, go1 = lin(t, TAKE + (i % 5) * 0.08, hangT - 0.2 + (i % 4) * 0.12);
    const toT = i % 2 === 0, dst = toT ? V(TW.x - 0.7 + (i % 4) * 0.42, 4.1, TW.z + 0.95) : V(HG.x - 0.8 + (i % 5) * 0.4, 1.0 + (i % 3) * 0.3, HG.z + 2.5);
    const arr = toT ? lin(t, torreT - 0.4 + (i % 5) * 0.08, torreT + 0.5) : lin(t, hangT - 0.5 + (i % 5) * 0.06, hangT + 0.3);
    if (go1 <= 0) { b.g.position.copy(home); b.g.rotation.set(-0.25, 0, 0.05 * Math.sin(t * 2 + i)); b.g.scale.setScalar(0.36); b.set(t, { fold: wake ? 0.5 : 1, flap: wake ? 0.4 : 0, sleep: wake ? 0 : 1, wide: wake ? 1 : 0, caps: 1, speed: 14 }); return; }
    // vuelo: sube en nube, después cada uno a su destino
    const mid = toT ? V(TW.x - 1.2 + Math.sin(i * 2.3) * 0.7, 3.4 + Math.cos(i * 1.7) * 0.5, -2.0 + Math.sin(i * 3.1) * 0.6) : V(HG.x + 1.4 + Math.sin(i * 2.3) * 0.7, 2.2 + Math.cos(i * 1.7) * 0.5, -1.8 + Math.sin(i * 3.1) * 0.6);
    const u = Math.min(go1 * 1.6, 1);
    b.g.position.copy(home).lerp(mid, u); b.g.position.y += 0.6 * Math.sin(PI * u);
    if (arr > 0) b.g.position.lerp(dst, arr);
    b.g.position.x += 0.12 * Math.sin(t * 5 + i); b.g.position.y += 0.1 * Math.sin(t * 7 + i * 2);
    b.g.visible = arr < 0.98; b.g.rotation.set(0, 0, 0.25 * Math.sin(t * 6 + i)); b.g.scale.setScalar(0.42 + 0.25 * u * (1 - arr)); b.set(t, { flap: 1, speed: 22, caps: 1, wide: 1 });
  });
  zz.forEach((m, i) => { const u = (t * 0.7 + i / 4) % 1, tr = TRAYS[i % 3]; k.glyphAt(m, V(tr.x, tr.y + 0.2, tr.z), 0.1 + 0.1 * u, 0.05 + 0.25 * u, t < despT - 0.3 && t > c[11] ? Math.sin(PI * u) : 0, 0.2); });
  // fuego en los techos
  const fk = FIRE_AT.map((p, i) => fin ? 0.75 + 0.1 * Math.sin(t * 3 + i) : popIn(t, quemT - 0.1 + FIRE_T[i], END + 5));
  baseFire.set(t, FIRE_AT, fk);
  smokes.forEach((s, i) => { const p = FIRE_AT[i]; s.run(t, fin ? c[17] - 2 : quemT + FIRE_T[i], (tb, j, o) => o.set(p[0], p[1] + 0.4, p[2]), { life: 2.6, rise: 3.2, drift: 0.8, grow: 3.2, spread: 0.6, k0: fin ? 1.2 : prog(t, quemT + FIRE_T[i], quemT + FIRE_T[i] + 0.6) }); });
  // camarógrafo
  P(pho, { x: BX + 1.12, z: 1.05, face: -0.6, handR: V(CAM.x + 0.18 + 0.05 * Math.cos(t * 8), CAM.y - 0.02 + 0.05 * Math.sin(t * 8), CAM.z + 0.12), wR: 1, handL: V(CAM.x + 0.12, CAM.y + 0.08, CAM.z - 0.05), wL: 1,
    look: fin ? V(TW.x, 3, TW.z) : t < solT ? toCam(BX + 0.9, 4) : t < despT ? V(BX, 0.95, 0.25) : t < TAKE ? toCam(BX + 1.2) : V(BX + 2, 3.5, -2), y: hop(t, despT + 0.1, 0.07),
    ...moodAt(t, [[0, 'neutral'], [despT, 'surprised'], [quemT, 'worried']]) }, t, 1.6);
  // dentista: mira, corre con la red; al final tiznado con el murciélago en la oreja
  nets[2].visible = false; soot.visible = false; earBat.g.visible = false;
  if (!fin) {
    let pd;
    if (t < TAKE + 0.4) pd = { x: BX - 0.95, z: 0.6, face: 0.45, look: t < solT ? V(BX, 0.95, 0.2) : t < despT ? V(sun.position.x, 6, -15) : V(BX, 1.0, 0.2), handR: V(BX - 0.6, 1.0, 0.85), wR: 1, handL: V(BX - 1.3, 0.95, 0.8), wL: 0.3,
      ...moodAt(t, [[0, 'happy'], [despT, 'surprised']]) };
    else pd = { ...go(t, TAKE + 0.4, torreT, BX - 0.95, BX + 3.5, 0.75), z: 0.9, handR: V(0, 0, 0), wR: 0, mood: 'worried' };
    if (t >= TAKE + 0.4) { pd.handR = V(pd.x + 0.3, 1.45, 1.1); pd.wR = 1; pd.look = V(pd.x + 1.5, 2.0, 3); }
    if (t < quemT) { P(den, pd, t, 0.3); if (t >= TAKE + 0.4) { den.hand(1, T.a); nets[2].visible = true; nets[2].position.set(T.a.x, T.a.y - 0.6, T.a.z); nets[2].rotation.set(0.2 * Math.sin(t * 9), 0, -0.6 + 0.4 * Math.sin(t * 9)); } }
  } else {
    const DXF = BX + 4.7, DZF = 1.9;
    P(den, { x: DXF, z: DZF, face: 0.25, look: t < funcT - 0.2 ? V(TW.x, 3, TW.z) : toCam(DXF, 5), handL: V(DXF - 0.35, 0.9, DZF + 0.3), wL: 0.3, handR: t > ladoT ? V(DXF + 0.3, 1.5, DZF + 0.3) : V(DXF + 0.3, 0.9, DZF + 0.3), wR: t > ladoT ? 1 : 0.3,
      ...moodAt(t, [[0, 'worried'], [funcT, 'happy'], [ladoT, 'worried'], [equivT + 0.2, 'happy']]), y: hop(t, funcT, 0.05) }, t, 0.3);
    soot.visible = true;
    earBat.g.position.copy(den.head.localToWorld(V(0.31, -0.12, 0.05))); earBat.g.rotation.set(0, 0.3, PI + 0.15 * Math.sin(t * 2.5)); earBat.g.scale.setScalar(0.55);
    earBat.set(t, { fold: 1, caps: 1, sleep: blinkAt(t, 0.4) > 0.5 ? 1 : 0, look: 1 });
    den.head.getWorldPosition(T.hd); sootPuff.run(t, c[17], (tb, i, o) => o.set(T.hd.x + 0.15, T.hd.y + 0.3, T.hd.z), { life: 1.4, rise: 0.5, grow: 1.6, spread: 0.2 });
  }
  // generales y soldado detrás del portón
  if (t > quemT - 0.6) {
    const gx1 = fin ? GX - 0.1 : GX - 0.35, gx2 = fin ? GX + 0.55 : GX + 0.35;
    P(g1, { x: gx1, z: 0.4, face: -0.25, look: V(TW.x, 3.5, TW.z), y: hop(t, quemT + 0.5, 0.06), handL: V(gx1 - 0.15, 1.55, 0.75), wL: 1, handR: V(gx1 + 0.15, 0.95, 0.7), wR: 0.5, ...moodAt(t, [[0, 'surprised'], [fin ? quem17T : 99, 'worried']]) }, t, 1.2);
    g1.head.getWorldPosition(T.g1);
    P(g2, { x: gx2, z: 0.35, face: -0.45, look: V(TW.x, 3.5, TW.z), handR: V(gx2 + 0.2, 1.6, 0.7), wR: 1, handL: V(gx2 - 0.15, 1.1, 0.75), wL: 1, ...moodAt(t, [[0, 'surprised']]) }, t, 2.2);
    g2.head.getWorldPosition(T.g2);
    k.glyphAt(bangB, T.g1, -0.3, 0.38, popIn(t, quemT + 0.5, c[15]), 0.1 * Math.sin(t * 8));
    k.glyphAt(bangC, T.g2, 0.3, 0.38, popIn(t, quemT + 0.7, c[15]), 0.1 * Math.sin(t * 7));
  }
}

function poseCasa(t) {
  const on = inR(t, c[15] - 0.05, c[17] + 0.05);
  cat.visible = on; bomb.visible = on && t > bomb16T - 0.6 && t < c[17]; glowEyes.forEach(m => { m.visible = false; });
  if (!on) return;
  // murciélago del alero: se arrastra hasta el rincón y se cuelga
  const crawl = prog(t, c[15] + 0.3, oscT);
  eaveBat.g.position.set(EX + 0.95 - 0.53 * crawl, ROOF_Y - 0.14 + 0.03 * Math.sin(t * 3), -0.25);
  eaveBat.g.rotation.set(0, 0.3, crawl > 0.9 ? PI + 0.08 * Math.sin(t * 2) : PI * crawl * 0.9);
  eaveBat.set(t, { fold: crawl > 0.9 ? 1 : 0.4, flap: crawl < 0.9 ? 0.5 : 0, speed: 10, caps: 0, wide: win(t, bomb16T, llegaT + 0.3, 0.15), look: t > bomb16T ? -1 : 1, sleep: t > llegaT + 0.4 && blinkAt(t, 0.2) > 0.5 ? 1 : 0 });
  eaveBat.g.getWorldPosition(T.a);
  k.glyphAt(okBat, T.a, 0.22, -0.05, popIn(t, llegaT, c[17]), 0.1 * Math.sin(t * 6));
  // el gato se mete debajo de la cama
  const walkK = lin(t, gatoT - 0.1, meteT + 0.1), under = prog(t, meteT, camaT + 0.25);
  cat.position.set(DX - 0.9 + 1.25 * walkK, 0, 0.6 - 0.75 * under); cat.rotation.y = -0.35 * walkK - 0.8 * under;
  catBody.scale.set(1, 1 - 0.45 * under, 1); catBody.position.y = 0;
  catBody.userData.head.rotation.y = 0.6 * (1 - walkK); catBody.userData.tail.rotation.z = 0.7 + 0.3 * Math.sin(t * 4);
  catBody.children.forEach(m => { if (m.geometry && m.geometry.type === 'CylinderGeometry') m.rotation.x = 0.4 * Math.sin(t * 12) * (walkK < 1 ? 1 : 0); });
  const hid = t > camaT + 0.2; cat.visible = !hid;
  glowEyes.forEach((m, i) => { m.visible = hid && blinkAt(t, 0.5) < 0.5; m.position.x = DX + 0.42 + (i ? 0.05 : -0.05) + 0.01 * Math.sin(t * 1.5); });
  // la bomba común: cae en el techo, rebota y se va
  if (bomb.visible) {
    const t0 = bomb16T - 0.55, hitT = comunT - 0.05;
    if (t < hitT) { const u = lin(t, t0, hitT); bomb.position.set(EX - 0.4, ROOF_Y + 3.2 - 2.75 * u * u, 0.1); bomb.rotation.set(0, 0, 0.05); }
    else { const u = t - hitT; bomb.position.set(EX - 0.4 - 1.1 * u, ROOF_Y + 0.45 + 1.1 * u - 4.9 * u * u, 0.15 + 0.3 * u); bomb.rotation.set(0, 0, 2.5 * u); if (bomb.position.y < 0.2) { bomb.position.y = 0.2; } }
    puffA(t, comunT - 0.05, EX - 0.4, 0.1, -1, ROOF_Y + 0.4);
  }
}

// ---------- cámara ----------
const SH = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const shots = [
  SH(0, [1.25, 1.62, 3.1], [VB.x - 0.25, 1.28, 0.45]),
  SH(1.55, [-0.05, 1.05, 3.4], [0.25, 1.18, 0.5]),
  SH(2.85, [-0.1, 1.45, 3.3], [-0.45, 1.4, 0]),
  SH(4.35, [-1.05, 1.7, 1.3], [-1.05, 1.62, -2.17], { glide: true }),
  SH(c[1] + 0.02, [0.3, 1.4, 5.6], [0.3, 1.12, -0.3]),
  SH(dentT - 0.25, [DNX + 0.2, 1.42, 3.0], [DNX + 0.2, 1.25, 0]),
  SH(c[2] - 0.4, [DNX + 0.6, 1.5, 2.9], [DNX + 0.7, 1.32, 0]),
  SH(c[2] + 0.7, [QX, 1.45, 4.5], [QX, 1.22, 0], { glide: true }),
  SH(ratT - 0.3, [QX + 0.45, 1.4, 3.5], [QX + 0.45, 1.25, 0]),
  SH(TOSS - 0.75, [QX - 0.5, 1.4, 2.8], [QX - 0.45, 1.25, 0]),
  SH(TOSS, [QX - 0.05, 1.42, 3.2], [QX + 0.05, 1.3, 0]),
  SH(ARR, [WX - 0.2, 1.45, 3.0], [WX - 0.2, 1.2, -0.9], { glide: true }),
  SH(anotaT - 0.2, [WX, 1.5, 1.5], [WX - 0.02, 0.98, -0.65]),
  SH(esteT + 0.25, [LETTER.x, 1.78, 0.12], [LETTER.x, 0.79, -0.5]),
  SH(c[4], [CV, 1.8, 6.6], [CV, 1.45, -0.4], { cut: true }),
  SH(murc4T - 0.1, [CV - 0.5, 1.45, 3.0], [CV - 0.5, 1.4, 0.4]),
  SH(c[5], [LX - 0.4, 1.45, 3.9], [LX + 0.12, 1.15, -0.1], { cut: true }),
  SH(gramT - 0.25, [SC.x, 1.1, 1.3], [SC.x, 1.02, SC.z]),
  SH(c[5] + 2.45, [LX - 0.4, 1.4, 3.8], [LX + 0.22, 1.12, -0.1]),
  SH(pegT - 0.9, [SC.x - 0.4, 1.2, 1.1], [SC.x, 1.12, SC.z]),
  SH(c[6] - 0.75, [LX + 0.0, 1.45, 3.7], [LX + 0.42, 1.15, -0.2]),
  SH(c[6] + 0.4, [FR - 0.35, 1.38, 3.0], [FR - 0.3, 1.02, -0.6], { glide: true }),
  SH(frioT - 0.05, [FR, 1.22, 1.15], [FR, 1.12, -0.7]),
  SH(bandT, [FR - 0.2, 1.35, 2.5], [FR - 0.2, 1.05, -0.4]),
  SH(tuboT - 0.2, [TB - 0.25, 1.38, 3.6], [TB - 0.25, 1.05, -0.4], { glide: true }),
  SH(veintT, [TB + 0.3, 1.3, 3.4], [TB + 0.3, 1.1, -0.45]),
  SH(masT - 0.05, [TB + 0.42, 1.42, 2.4], [TB + 0.42, 1.32, -0.45]),
  SH(c[8] - 0.95, [TB + 0.2, 1.45, 3.2], [TB + 0.15, 1.22, -0.3]),
  SH(c[8] + 0.25, [PX - 0.7, 1.72, 4.6], [PX - 0.7, 1.55, -2.0], { glide: true }),
  SH(paraT - 0.1, [PX - 0.45, 1.88, 0.55], [PX - 0.45, 1.82, -2.1]),
  SH(escoT - 0.3, [PX + 0.55, 1.68, 0.5], [PX + 0.55, 1.62, -2.1]),
  SH(c[9] - 0.6, [PX + 0.7, 1.6, 1.2], [PX + 0.7, 1.55, -2.1]),
  SH(c[9] + 0.35, [MQ, 1.62, 5.0], [MQ, 1.05, -0.2], { glide: true }),
  SH(maderaT - 0.25, [MQ + 0.52, 1.4, 3.1], [MQ + 0.5, 1.08, -0.15]),
  SH(c[10] + 0.05, [MQ, 1.32, 1.45], [MQ, 0.95, -0.28]),
  SH(incenT - 0.4, [MQ, 1.22, 4.7], [MQ, 1.02, -0.25]),
  SH(nadieT - 0.15, [MQ - 0.55, 1.42, 2.2], [MQ - 0.6, 1.32, -0.25]),
  SH(c[11], [BX + 0.35, 1.5, 6.2], [BX + 0.35, 1.1, 0.3], { cut: true }),
  SH(filmT - 0.05, [BX + 0.85, 1.42, 3.9], [BX + 0.88, 1.15, 0.95]),
  SH(solT - 0.1, [BX + 0.25, 1.35, 3.2], [BX + 1.3, 4.6, -12]),
  SH(despT - 0.25, [BX + 0.02, 1.35, 1.35], [BX, 0.95, 0.22]),
  SH(c[12], [BX - 0.35, 1.85, 5.8], [BX - 0.35, 1.55, 0]),
  SH(armT - 0.45, [BX + 1.6, 2.7, 5.0], [BX + 2.2, 2.7, -2]),
  SH(torreT - 0.25, [TW.x - 0.5, 3.4, 1.0], [TW.x - 0.3, 3.95, TW.z + 0.9], { glide: true }),
  SH(torreT + 0.4, [TW.x - 0.45, 3.45, 0.6], [TW.x - 0.3, 3.98, TW.z + 0.9]),
  SH(hangT - 0.1, [HG.x + 0.7, 2.4, 3.5], [HG.x + 0.2, 1.4, HG.z + 2.5], { glide: true }),
  SH(c[14], [BX + 1.0, 4.0, 9.0], [BX + 1.5, 2.2, -7]),
  SH(baseT - 0.45, [GX, 1.48, 4.7], [GX, 1.38, 0]),
  SH(c[15], [EX + 0.55, 1.65, 2.3], [EX + 0.6, 2.35, -0.3], { cut: true }),
  SH(rinT - 0.1, [EX + 0.45, 1.85, 1.3], [EX + 0.42, 2.38, -0.25]),
  SH(comoT(), [EX + 0.2, 1.95, 2.3], [EX + 0.1, 1.9, -0.2]),
  SH(meteT - 0.3, [DX + 0.2, 0.85, 2.7], [DX + 0.18, 0.42, 0], { glide: true }),
  SH(camaT - 0.05, [DX + 0.38, 0.27, 1.35], [DX + 0.38, 0.12, 0]),
  SH(c[16], [EX - 0.2, 2.5, 5.6], [EX - 0.2, 2.45, 0], { cut: true }),
  SH(llegaT - 0.3, [EX + 0.45, 2.15, 1.6], [EX + 0.45, 2.35, -0.2]),
  SH(c[17], [BX - 1.5, 3.8, 13.5], [BX + 0.6, 2.0, -6], { cut: true }),
  SH(nuevoT - 0.3, [BX + 4.0, 2.5, 3.2], [BX + 4.5, 3.5, -5.5]),
  SH(quem17T - 0.05, [GX + 0.22, 1.48, 4.5], [GX + 0.22, 1.38, 0]),
  SH(c[18], [BX + 4.62, 1.45, 4.6], [BX + 4.62, 1.3, 1.9]),
  SH(ladoT - 0.2, [BX + 4.74, 1.48, 4.15], [BX + 4.74, 1.38, 1.9]),
];
function comoT() { return at('como', c[15]) - 0.35; }
k.shots(shots);
// cuadro 0: la cámara ya viaja a velocidad plena (sin arranque desde el reposo)
const S0A = [1.25, 1.62, 3.1], S0B = [0.78, 1.48, 3.0], L0A = [VB.x - 0.25, 1.28, 0.45], L0B = [0.19, 1.2, 0.5];

// ---------- carteles (3 grandes, ninguno antes de 2,5 s) ----------
const multi = (o, size = 80) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: '1.000\nMURCIÉLAGOS', big: true, off: [540, 360], from: Math.max(2.6, milT - 0.1), to: c[1] - 0.05 }), 84);
tag({ text: 'Cápsula incendiaria', at: () => hero.caps.getWorldPosition(T.d), off: [-60, -330], from: capsT, to: pegT - 0.95 });
multi(tag({ text: '¡SE ESCAPARON!', big: true, off: [540, 330], from: volandoT - 0.1, to: c[13] - 0.1 }), 86);
tag({ text: 'Torre de control', at: () => T.b.set(TW.x, 4.6, TW.z + 0.95), off: [0, -250], from: torreT - 0.05, to: hangT - 0.6 });
tag({ text: 'Hangares', at: () => T.b.set(HG.x, 2.0, HG.z + 2.4), off: [0, -330], from: hangT - 0.1, to: c[14] - 0.05 });
multi(tag({ text: 'NUEVO MÉXICO\n1943', big: true, off: [540, 330], from: nuevoT - 0.1, to: c[18] - 0.15 }), 86);

// ---------- sonidos ----------
sfx(0.02, 'puff', 0.35); sfx(1.2, 'tap', 0.4);
sfx(dentT, 'drill', 0.55);
sfx(rienT, 'pop', 0.5); sfx(cartaT, 'whoosh', 0.5); sfx(casaT + 0.3, 'tap', 0.5); sfx(anotaT, 'tap', 0.35); sfx(locoT, 'tap', 0.4);
sfx(c[4] + 0.1, 'puff', 0.5); sfx(murc4T, 'whoosh', 0.5);
sfx(gramT, 'tap', 0.5); sfx(pegT, 'pop', 0.6); sfx(frioT, 'hiss', 0.4);
sfx(veintT, 'clang', 0.35); sfx(band7T, 'clang', 0.35); sfx(mil7T, 'thud', 0.5);
sfx(planT, 'tap', 0.4); sfx(paraT, 'tap', 0.4); sfx(techT, 'tap', 0.4); sfx(papelT, 'tap', 0.6); sfx(incenT, 'hiss', 0.4);
sfx(filmT, 'roll', 0.45); sfx(despT, 'pop', 0.5); sfx(TAKE + 0.1, 'whoosh', 0.8); sfx(torreT, 'whoosh', 0.5);
sfx(c[14] + 0.03, 'riser_to', 0.9); sfx(quemT, 'boom', 0.8); sfx(quemT + 0.3, 'hiss', 0.6);
sfx(meteT, 'puff', 0.4); sfx(bomb16T - 0.3, 'whoosh', 0.5); sfx(comunT - 0.05, 'thud', 0.7); sfx(llegaT, 'roll', 0.5);
sfx(c[17] + 0.1, 'hiss', 0.4); sfx(funcT, 'pop', 0.5);

k.follow(t => t < c[2] ? V(DNX, 1.3, DNZ) : T.hd);
k.run(t => {
  // cámara del primer plano: lineal (sin arranque lento) entre el cuadro 0 y la toma siguiente
  const u0 = Math.min(t / 1.55, 1);
  for (let i = 0; i < 3; i++) { shots[0].pos[i] = lerp(S0A[i], S0B[i], u0); shots[0].look[i] = lerp(L0A[i], L0B[i], u0); }
  ALL.forEach(tn => { tn.root.visible = false; });
  ALLBATS.forEach(b => { b.g.visible = false; });
  [bangA, bangB, bangC].forEach(m => { m.visible = false; });
  poseConsultorio(t); poseCuartel(t); poseCasaBlanca(t); poseCueva(t); poseLab(t); poseBase(t); poseCasa(t);
  if (den.root.visible) den.head.getWorldPosition(T.hd);
});
