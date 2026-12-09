// Episodio (Historia en 60 Segundos, lote 4, variante "compartir"): los perros antitanque soviéticos.
// Cinco decorados lado a lado en x: FRENTE (0), ESCUELA de perros (40), COCINA (80, la analogía del plato),
// ARCHIVO (120, la cifra discutida) y CAMPO DE MINAS (160, el giro de 1942).
// Respeto: nunca se ve una explosión, ni sangre, ni un perro herido. El cuento es el plan que sale al revés.
// Bandos por color: soviéticos de verde oliva (tanque verde con estrella); los alemanes son solo un tanque gris.
//
// LISTA DE TOMAS (una cada ~1,5-2,5 s; plano / acción / qué suma el eslabón)
//  0.0  FRENTE general: el perro con la carga corre hacia el tanque gris; dos soldados miran   [URSS, 1941]
//  1.5  medio: el perro corriendo, "12 KG" pintado en la bolsa
//  2.9  medio: los soldados, sorprendidos
//  4.2  medio: el perro frena delante del tanque y se da vuelta (?)              -> "el plan salió al revés"
//  6.15 (corte) ESCUELA general: el oficial se ríe del entrenador con el perro
//  7.3  primer plano: el oficial se burla ("¿Vamos a frenar tanques con perros?"), HA HA
//  9.1  medio: los perros sentados, con hambre, miran el plato vacío            -> eslabón: hambre
// 10.8  primer plano: orejas caídas
// 11.9  glide: el entrenador lleva la comida y la deja debajo del tanque         -> suma: el plato bajo el tanque
// 13.9  (corte) COCINA: la abuela deja el plato en el rincón                     -> analogía casera
// 15.0  medio: el perro de la casa corre al rincón
// 16.3  primer plano: come contento
// 17.4  (corte) ESCUELA: los dos perros corren y se meten debajo del tanque       -> "aprenden una sola cosa"
// 19.0  primer plano bajo: comen debajo del tanque
// 20.7  medio: el entrenador le cuelga la carga al perro                          -> suma: la carga
// 22.1  detalle: aparece el palito de madera                                        -> suma: el palito
// 23.3  bajo, de frente: el perro se mete y el palito toca la panza (!)
// 25.5  general: el tanque de práctica, quieto; un perro trota tranquilo           -> "estaban quietos"
// 28.0  (corte) FRENTE: el tanque gris avanza, ruge y dispara (humo)              -> suma: movimiento, ruido
// 31.2  primer plano: el perro se asusta
// 32.4  medio: se da vuelta y vuelve corriendo a su trinchera                      -> eslabón: vuelve
// 35.5  medio: los soldados lo ven llegar con la carga (!!) y salen corriendo
// 36.8  glide: el oficial con el cartel "30" -> tacha y aparece "4"                 -> cifra como objeto
// 40.5  medio: otro perro corre sin miedo, olfateando (?)                          -> re-gancho
// 43.3  (corte) ESCUELA: el perro huele el tanque de práctica y el tambor DIÉSEL   -> el porqué
// 46.2  (corte) FRENTE: huele el bidón NAFTA del tanque gris y pone cara rara
// 49.4  glide: pasa de largo y corre hacia el tanque verde propio                  -> impacto
// 52.2  medio: el tanquista asoma y levanta las manos (!)
// 53.8  (corte) ARCHIVO: el cartel de propaganda con "300"; el historiador niega  [¿PROPAGANDA?]
// 59.5  (corte) CAMPO DE MINAS: el perro olfatea y se sienta junto a una mina      [1942]
// 65.0  (corte) ESCUELA: el perro corre al tanque de práctica y come abajo, feliz (loop con el cuadro 0)
// 68.0  cartel de compartir, sin voz
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { gradientTex } from '/lib/kit.js';
import { tex, surface, picture, windowPic, hills, painting } from '/lib/decor.js';

const SKY = {
  war: [[0, '#8f98ab'], [0.55, '#c9ccc8'], [1, '#ecdcc0']],
  day: [[0, '#5fb0ea'], [0.55, '#bfe6f7'], [1, '#fdf3d6']],
  room: [[0, '#efe3c8'], [1, '#efe3c8']],
};
const skies = Object.fromEntries(Object.entries(SKY).map(([n, v]) => [n, gradientTex(v)]));
const k = await setup('perrostanque', { sky: SKY.war, light: { ambient: 1.62, sun: 1.75 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const FX = 0, EX = 40, CX = 80, DX = 120, MX = 160;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const ins = (t, a, b) => t >= a && t < b;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- tiempos ----------
const VOZ = Math.min(END - 0.2, (k.timing.words[k.timing.words.length - 1].end ?? k.timing.words[k.timing.words.length - 1].start + 0.6) + 0.1);
const mandT = at('mandaron', 0), revT = at('reves', c[1]);
const burT = at('burla', c[2]), vamT = at('vamos', c[2]);
const hamT = at('hambre', c[3]), poneT = at('pone', c[3]), debT = at('debajo', c[3]);
const corrT = at('corre', c[4]), platT = at('plato', c[4]);
const debT2 = at('debajo', c[5]), comT = at('comida', c[5]);
const cargT = at('carga', c[6]), palT = at('palito', c[6]), tocaT = at('toca', c[6]), panT = at('panza', c[6]), actT = at('activa', c[6]);
const quieT = at('quietos', c[7]), batT = at('batalla', c[7]) - 0.25, rugT = at('rugen', c[7]), dispT = at('disparan', c[7]);
const asuT = at('asustan', c[8]), vuelT = at('vuelven', c[8]), trinT = at('trincheras', c[8]), conT = at('con', c[8] + 2);
const trT = at('treinta', c[9]), soloT = at('solo', c[9]), cuaT = at('cuatro', c[9]);
const rarT = at('raro', c[10]), adoT = at('adonde', c[10]);
const sovT = at('sovieticos', c[11]), dieT = at('diesel', c[11]), aleT = at('alemanes', c[11]) - 0.3, nafT = at('nafta', c[11]), oliT = at('olian', c[11]);
const IMP2 = at('asi', c[12]), larT = at('largo', c[12]), busT = at('buscan', c[12]), ejeT = at('ejercito', c[12]);
const treT = at('trescientos', c[13]), hisT = at('historiadores', c[13]), propT = at('propaganda', c[13]);
const milT = at('mil', c[14]), usaT = at('usan', c[14]), minT = at('minas', c[14]);
const hacT = at('hacian', c[15]), ensT = at('ensenado', c[15]);
const IMP1 = at('asi', c[8]);
const placeOf = t => t < c[2] ? 'F' : t < c[4] ? 'E' : t < c[5] ? 'C' : t < batT ? 'E' : t < c[11] ? 'F' : t < aleT ? 'E' : t < c[13] ? 'F' : t < c[14] ? 'D' : t < c[15] ? 'M' : 'E';

// ---------- piezas comunes ----------
const OLIVE = 0x6f7a3a, OLIVE_D = 0x55602c, HELM = 0x5f6a33, SOVG = 0x5e7a3c, GERG = 0x6f7479;
function helmet(toon, color = HELM) {
  const g = new THREE.Group();
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.335, 26, 14, 0, PI * 2, 0, 1.0), flat(color)), 0.02); g.add(dome);
  const rim = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.37, 0.035, 28), flat(color)), 0.014); rim.position.y = 0.178; g.add(rim);
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.045, 5), basic(0xd63c3c)); star.position.set(0, 0.22, 0.3); star.rotation.x = -0.6; g.add(star);
  toon.head.add(g); return g;
}
function starShape(r = 0.2) {
  const pts = []; for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.42 : r; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return pts;
}
/** Tanque de caricatura: +x es el frente. Devuelve ruedas (para girar), cañón (para el retroceso) y el punto de la boca. */
function makeTank(color, { star = false } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const TR = 0x34362f;
  const wheels = [];
  for (const s of [-1, 1]) {
    block(root, TR, -1.3, 1.3, 0.0, 0.66, s * 0.95, s * 0.62, 0.022);
    for (let i = 0; i < 5; i++) {
      const w = new THREE.Group(); w.position.set(-1.0 + i * 0.5, 0.3, s * 0.955); if (s < 0) w.rotation.y = PI; root.add(w);
      w.add(new THREE.Mesh(new THREE.CircleGeometry(0.21, 20), INK));
      const hub = new THREE.Mesh(new THREE.CircleGeometry(0.17, 18), basic(0x6b6e64)); hub.position.z = 0.004; w.add(hub);
      const mk = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.26), INK); mk.position.z = 0.008; w.add(mk);
      wheels.push(w);
    }
  }
  block(root, color, -1.2, 1.15, 0.5, 0.98, 0.62, -0.62, 0.022);
  block(root, color, -1.35, 1.35, 0.64, 0.7, 0.98, -0.98, 0.016);             // guardabarros
  const front = block(root, color, 1.0, 1.32, 0.52, 0.86, 0.6, -0.6, 0.018); front.rotation.z = -0.25;
  const tur = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.52, 0.4, 26), flat(color)), 0.022); tur.position.set(-0.12, 1.18, 0); root.add(tur);
  const hatch = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 18), flat(color)), 0.012); hatch.position.set(-0.25, 1.41, 0); root.add(hatch);
  const gun = new THREE.Group(); gun.position.set(0.3, 1.2, 0); root.add(gun);
  const barrel = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 1.3, 14), flat(color)), 0.016); barrel.rotation.z = -PI / 2; barrel.position.x = 0.65; gun.add(barrel);
  const muz = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 14), flat(0x4a4d46)), 0.012); muz.rotation.z = -PI / 2; muz.position.x = 1.3; gun.add(muz);
  const pipe = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 10), flat(0x3d3f3a)), 0.01); pipe.position.set(-1.2, 1.05, 0.35); root.add(pipe);
  if (star) {
    for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(-0.35, 0.76, s * 0.625); if (s < 0) g.rotation.y = PI; root.add(g); k.poly(g, starShape(0.17), 0xd63c3c, 0.03); }
    const f = new THREE.Group(); f.position.set(-0.12, 1.2, 0); root.add(f);
    const g2 = new THREE.Group(); g2.position.set(0.47, 0, 0); g2.rotation.y = PI / 2; f.add(g2); k.poly(g2, starShape(0.13), 0xd63c3c, 0.025);
  } else {
    // número de unidad pintado (sin emblemas)
  }
  return {
    root, gun, wheels,
    roll(d) { wheels.forEach(w => { w.rotation.z = -d / 0.21 * (w.rotation.y ? -1 : 1); }); },
    muzzle(out) { return muz.getWorldPosition(out); },
    hatchPos(out) { return hatch.getWorldPosition(out); },
  };
}

// ---------- perros de caricatura (mismo armado que stubby.js, con otros colores y la carga) ----------
const HULLM = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const DOWN = V(0, -1, 0), la = V(0, 0, 0);
function limbMesh(parent, color, r) {
  const g = new THREE.Group(); parent.add(g);
  const geo = new THREE.CylinderGeometry(r, r * 0.9, 1, 12); geo.translate(0, -0.5, 0);
  const m = new THREE.Mesh(geo, flat(color)); m.castShadow = true; g.add(m);
  const hg = new THREE.CylinderGeometry(r + 0.016, r * 0.9 + 0.016, 1, 12); hg.translate(0, -0.5, 0); g.add(new THREE.Mesh(hg, HULLM));
  return g;
}
function placeLimb(g, a, b) { la.copy(b).sub(a); const d = Math.max(la.length(), 1e-3); g.position.copy(a); g.quaternion.setFromUnitVectors(DOWN, la.multiplyScalar(1 / d)); g.scale.set(1, d, 1); }
function makeDog({ base = 0xc8924f, dark = 0x3a2a22, belly = 0xe8c59a, collar = 0xd63c3c, earIn = 0xf5c4b4, saddle = true } = {}) {
  const root = new THREE.Group(); scene.add(root);
  const turn = new THREE.Group(); turn.rotation.y = -PI / 2; root.add(turn);
  const bodyG = new THREE.Group(); turn.add(bodyG);
  const add = (parent, geo, color, x, y, z, w = 0.018, sc = null) => { const m = outlined(new THREE.Mesh(geo, flat(color)), w); m.position.set(x, y, z); if (sc) m.scale.set(...sc); parent.add(m); return m; };
  add(bodyG, new THREE.SphereGeometry(0.2, 28, 18), base, 0.3, 0.03, 0, 0.02, [1.75, 1, 0.95]);
  add(bodyG, new THREE.SphereGeometry(0.15, 20, 14), belly, 0.56, -0.01, 0, 0.012, [0.85, 1.08, 0.98]);
  for (const s of [-1, 1]) add(bodyG, new THREE.SphereGeometry(0.13, 18, 12), base, 0.05, -0.03, s * 0.1, 0.016, [1.1, 1.15, 0.72]);
  add(bodyG, new THREE.SphereGeometry(0.12, 18, 14), base, 0.66, 0.15, 0, 0.016, [1, 1.35, 0.95]);
  if (saddle) add(bodyG, new THREE.SphereGeometry(0.2, 22, 12, 0, PI * 2, 0, PI * 0.42), dark, 0.28, 0.06, 0, 0.0, [1.55, 1, 1.0]);
  const col = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.024, 8, 26), flat(collar)); col.position.set(0.68, 0.17, 0);
  col.quaternion.setFromUnitVectors(V(0, 0, 1), V(0.42, 1, 0).normalize()); bodyG.add(outlined(col, 0.008));
  // carga: dos bolsas de lona a los costados, una cincha y el palito de madera para arriba
  const pack = new THREE.Group(); bodyG.add(pack);
  const pouches = [];
  for (const s of [-1, 1]) {
    const p = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.08), flat(0x9a8456)), 0.012); p.position.set(0.3, -0.02, s * 0.225); pack.add(p); pouches.push(p);
    const lab = k.sign('12 KG', 0.2, 0.1, { bg: '#e9dcb0' }); lab.position.set(0.3, -0.02, s * 0.267); if (s < 0) lab.rotation.y = PI; pack.add(lab);
  }
  { const strap = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 6, 24, PI), flat(0x6b5a3a)), 0.008); strap.rotation.y = PI / 2; strap.position.set(0.3, 0.0, 0); strap.scale.set(1, 1.05, 1); pack.add(strap); }
  const stickG = new THREE.Group(); stickG.position.set(0.3, 0.22, 0.04); pack.add(stickG);
  { const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.26, 8), flat(0xb07a3a)), 0.008); st.position.y = 0.13; stickG.add(st); }
  // cabeza
  const headG = new THREE.Group(); headG.rotation.order = 'YZX'; headG.position.set(0.8, 0.36, 0); bodyG.add(headG);
  const HR = 0.17;
  add(headG, new THREE.SphereGeometry(HR, 30, 22), base, 0, 0, 0, 0.02);
  for (const s of [-1, 1]) add(headG, new THREE.SphereGeometry(0.078, 16, 12), belly, 0.07, -0.07, s * 0.088, 0.012);
  add(headG, new THREE.SphereGeometry(0.085, 18, 12), belly, 0.17, -0.055, 0, 0.014, [1.4, 0.8, 1]);
  add(headG, new THREE.SphereGeometry(0.036, 12, 10), 0x2a1f2e, 0.285, -0.025, 0, 0.008, [0.8, 0.75, 1.2]);
  { const sh = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), basic(0xffffff)); sh.position.set(0.3, -0.012, 0.012); headG.add(sh); }
  if (saddle) { const f = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.006, 24, 12, 0, PI * 2, 0, 0.45), flat(dark)); f.rotation.z = 0.55; headG.add(f); }
  const Zf = V(0, 0, 1);
  const seat = (obj, dir, r = HR + 0.003) => { const p = dir.clone().normalize(); obj.quaternion.setFromUnitVectors(Zf, p); obj.userData.q0 = obj.quaternion.clone(); obj.position.copy(p).multiplyScalar(r); headG.add(obj); return obj; };
  const qz = new THREE.Quaternion(), spin = (o, a) => o.quaternion.copy(o.userData.q0).multiply(qz.setFromAxisAngle(Zf, a));
  const eyes = [-1, 1].map(s => {
    const e = new THREE.Group(), round = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.CircleGeometry(0.04, 20), INK); ring.scale.y = 1.15; round.add(ring);
    const wh = new THREE.Mesh(new THREE.CircleGeometry(0.031, 20), basic(0xffffff)); wh.scale.y = 1.15; wh.position.z = 0.002; round.add(wh);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.019, 14), INK); pu.position.set(0, -0.003, 0.004); round.add(pu);
    const shine = new THREE.Mesh(new THREE.CircleGeometry(0.0075, 8), basic(0xffffff)); shine.position.set(0.008, 0.011, 0.006); round.add(shine);
    const arcG = new THREE.Group(); arcG.add(new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.009, 6, 16, PI), INK)); arcG.position.y = -0.01;
    const dash = new THREE.Group(); { const d = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 6, 16, PI), INK); d.rotation.z = PI; dash.add(d); } dash.position.y = 0.006;
    e.add(round, arcG, dash); seat(e, V(0.78, 0.27, s * 0.47));
    return { e, round, arcG, dash, pu };
  });
  const brows = [-1, 1].map(s => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.052, 0.013), INK); b.userData.s = s; seat(b, V(0.7, 0.5, s * 0.44), HR + 0.004); return b; });
  const mouthG = new THREE.Group(); mouthG.position.set(0.225, -0.105, 0); mouthG.rotation.y = PI / 2; headG.add(mouthG);
  const omega = new THREE.Group(); for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 6, 14, PI), INK); a.rotation.z = PI; a.position.x = s * 0.023; omega.add(a); } mouthG.add(omega);
  const open = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CircleGeometry(0.046, 18, PI, PI), INK); open.add(d); const cav = new THREE.Mesh(new THREE.CircleGeometry(0.036, 18, PI, PI), basic(0x5a1a2a)); cav.position.z = 0.002; open.add(cav); } open.position.y = 0.01; mouthG.add(open);
  const tongue = new THREE.Group(); { const tg = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), flat(0xf06a7a)), 0.006); tg.scale.set(1, 1.35, 0.4); tongue.add(tg); } tongue.position.set(0, -0.04, 0.012); mouthG.add(tongue);
  // orejas grandes y paradas (tipo ovejero)
  const ears = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(-0.03, 0.12, s * 0.09); headG.add(g);
    const o = add(g, new THREE.ConeGeometry(0.075, 0.2, 4), saddle ? dark : base, 0, 0.09, 0, 0.014, [0.5, 1, 1]); o.rotation.y = PI / 4;
    const inn = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.13, 4), flat(earIn)); inn.rotation.y = PI / 4; inn.scale.set(0.32, 1, 0.7); inn.position.set(0.03, 0.075, 0); g.add(inn);
    return g;
  });
  const tailG = new THREE.Group(); tailG.position.set(-0.04, 0.1, 0); bodyG.add(tailG);
  { const t1 = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36, 10), flat(saddle ? dark : base)), 0.012); t1.rotation.z = PI / 2 + 0.9; t1.position.set(-0.15, 0.03, 0); tailG.add(t1); }
  const ANCH = [V(0.55, -0.05, 0.095), V(0.55, -0.05, -0.095), V(0.08, -0.05, 0.1), V(0.08, -0.05, -0.1)];
  const legs = ANCH.map(() => limbMesh(turn, base, 0.05));
  const paws = ANCH.map(() => add(turn, new THREE.SphereGeometry(0.058, 14, 10), belly, 0, 0, 0, 0.014, [1.4, 0.62, 1.1]));
  const A = V(0, 0, 0), F = V(0, 0, 0), hw = V(0, 0, 0), lv = V(0, 0, 0);
  return {
    root, headG, pack, stickG,
    head: (out = V(0, 0, 0)) => headG.getWorldPosition(out),
    stickTip: (out = V(0, 0, 0)) => out.set(0, 0.27, 0).applyMatrix4(stickG.matrixWorld),
    pose({ x = 0, y = 0, z = 0, face = 0, walk = 0, phase = 0, sit = 0, lie = 0, up = 0, wag = 0, look = null, tilt = 0, nod = 0, mood = 'neutral', blink = 0, t = 0, squash = 1, droop = 0, shake = 0, stick = 0 }) {
      root.position.set(x, y, z); root.rotation.y = face;
      const sq = Math.max(0.5, squash); root.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      const st = Math.max(0, 1 - sit - lie - up), br = Math.sin(t * 2.6);
      const Rx = -0.28 * st - 0.24 * sit - 0.3 * lie - 0.2 * up;
      const Ry = 0.42 * st + 0.17 * sit + 0.2 * lie + 0.38 * up + 0.025 * Math.abs(Math.sin(2 * PI * phase)) * walk * st + 0.005 * br;
      const p = 0.5 * sit + 0.85 * up + 0.015 * br * (1 - lie);
      bodyG.position.set(Rx, Ry, 0); bodyG.rotation.set(shake * 0.25 * Math.sin(t * 30), 0, p);
      stickG.rotation.z = stick;
      root.updateMatrixWorld(true);
      let yaw = 0, pit = 0;
      if (look) {
        headG.getWorldPosition(hw); turn.worldToLocal(hw); lv.copy(look); turn.worldToLocal(lv); lv.sub(hw);
        yaw = clamp(Math.atan2(-lv.z, lv.x), -1.15, 1.15); pit = clamp(Math.atan2(lv.y, Math.hypot(lv.x, lv.z)), -0.6, 0.55);
      }
      headG.rotation.set(tilt + shake * 0.5 * Math.sin(t * 34), yaw, -p * 0.92 + pit + nod + 0.03 * Math.sin(t * 1.9));
      bodyG.updateMatrix(); bodyG.updateMatrixWorld(true);
      const FEET = { st: [[0.29, 0.1], [0.29, -0.1], [-0.2, 0.1], [-0.2, -0.1]], sit: [[0.27, 0.09], [0.27, -0.09], [0.0, 0.15], [0.0, -0.15]], lie: [[0.66, 0.1], [0.66, -0.1], [0.02, 0.17], [0.02, -0.17]] };
      const run = walk * st;
      ANCH.forEach((an, i) => {
        A.copy(an).applyMatrix4(bodyG.matrix);
        const fx = FEET.st[i][0] * st + FEET.sit[i][0] * sit + FEET.lie[i][0] * lie, fz = FEET.st[i][1] * st + FEET.sit[i][1] * sit + FEET.lie[i][1] * lie;
        const ph = 2 * PI * phase + (i < 2 ? 0 : PI) + (i % 2 ? 0.5 : 0);
        F.set(fx + run * 0.2 * Math.sin(ph), 0.035 + run * 0.09 * Math.max(0, Math.cos(ph)) + 0.015 * lie, fz);
        placeLimb(legs[i], A, F); paws[i].position.set(F.x + 0.03, F.y, F.z);
      });
      tailG.rotation.set(wag * 0.55 * Math.sin(t * 16) + 0.06 * Math.sin(t * 2), 0, 0.05 * Math.sin(t * 3) - 0.5 * droop);
      ears.forEach((g, i) => { const s = i ? -1 : 1, tw = 0.14 * Math.max(0, Math.sin(t * 1.7 + i * 2.3)) ** 8; g.rotation.set(-s * (0.15 + 0.9 * droop + tw), 0, -0.05 + 0.5 * droop); });
      const m = mood;
      eyes.forEach(o => {
        o.round.visible = m === 'neutral' || m === 'worried' || m === 'surprised' || m === 'pant';
        o.arcG.visible = m === 'happy'; o.dash.visible = m === 'sleep';
        const es = m === 'surprised' ? 1.2 : 1; o.e.scale.set(es, es * (o.round.visible ? Math.max(1 - 0.92 * blink, 0.08) : 1), 1);
      });
      brows.forEach(b => { b.visible = m === 'worried' || m === 'surprised'; spin(b, b.userData.s * (m === 'worried' ? -0.45 : 0.1)); b.position.y = (m === 'surprised' ? 0.105 : 0.085); });
      const opn = m === 'happy' || m === 'pant';
      omega.visible = !opn; open.visible = opn; tongue.visible = opn; tongue.position.y = -0.045 - 0.008 * Math.abs(Math.sin(t * 11));
      root.updateMatrixWorld(true);
    },
  };
}

// =====================================================================================
// DECORADOS
// =====================================================================================
// FRENTE
surface(scene, tex.grass({ base: '#8f8a5c', blade: '#6f6a44', light: '#aaa476', seed: 4 }, 12, 9), 44, 30, FX, 0.002, 0, true);
hills(scene, FX, -14, [[-7, 4.0, 0xa6ad9c], [5, 4.6, 0xb3b8a8], [-1, 3.4, 0x9aa290]]);
for (const [dx, rz, rr] of [[-2.0, -3.6, 0.9], [1.0, -4.8, 1.2], [4.3, -1.4, 0.8], [-4.2, -0.5, 0.7], [2.2, 2.4, 0.7]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(rr, 24), new THREE.MeshBasicMaterial({ color: 0x6f6845 })); m.rotation.x = -PI / 2; m.scale.y = 0.45; m.position.set(FX + dx, 0.006, rz); scene.add(m); }
// bolsas de arena de la trinchera soviética
const BAGZ = -0.15;
for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) {
  const x = FX - 3.6 + i * 0.36 + (r ? 0.18 : 0); if (r && i === 11) continue;
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), flat(r ? 0xc2ae7c : 0xb39f70)), 0.016); b.scale.set(1.0, 0.6, 0.75); b.position.set(x, 0.14 + r * 0.24, BAGZ); scene.add(b);
}
// alambre y postes al fondo
for (const x of [-3.0, -1.6, 2.0, 5.0]) { block(scene, 0x4a3a2a, FX + x - 0.03, FX + x + 0.03, 0, 0.7, -5.0, -5.06, 0.01); }
k.stroke(scene, Array.from({ length: 30 }, (_, i) => [FX - 3 + i * 0.28, 0.5 + (i % 2 ? 0.05 : -0.02)]), 0.02, false, -5.03);
// columnas de humo lejanas (grises, sin fuego)
const farSmoke = [];
for (const [dx, z] of [[-5.5, -10], [3.5, -11], [7.5, -9]]) for (let i = 0; i < 4; i++) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), new THREE.MeshBasicMaterial({ color: 0x8c8a86, transparent: true, opacity: 0.5, depthWrite: false })); m.userData = { dx, z, i }; scene.add(m); farSmoke.push(m);
}
k.birds([[FX, 5.4, 1], [FX + 2, 6.0, 7]], -9);
const TG = makeTank(GERG);                     // tanque alemán (gris)
TG.root.rotation.y = PI + 0.42;
const jerry = new THREE.Group(); scene.add(jerry); jerry.position.set(FX + 2.6, 0.24, -0.4);
block(jerry, 0x7a2f2a, -0.2, 0.2, -0.24, 0.24, 0.1, -0.1, 0.014); block(jerry, 0x5a2420, -0.05, 0.12, 0.24, 0.3, 0.03, -0.03, 0.008);
{ const s = k.sign('NAFTA', 0.36, 0.16, { bg: '#ffd23a' }); s.position.set(0, 0, 0.106); jerry.add(s); }
const TS = makeTank(SOVG, { star: true });     // tanque soviético propio, estacionado detrás de la trinchera
TS.root.position.set(FX - 5.2, 0, -2.4); TS.root.rotation.y = -PI / 2 + 0.25;
// cartel del oficial: "30 PERROS" -> tachado -> "4"
const board = new THREE.Group(); board.position.set(FX - 3.25, 0, -0.45); scene.add(board);
block(board, 0x7a4b2a, -0.04, 0.04, 0, 1.25, 0.03, -0.03, 0.012);
const bTop = k.sign('30 PERROS', 0.95, 0.42, { bg: '#f4ecd2' }); bTop.position.set(0, 1.45, 0.04); board.add(bTop);
const slash = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.06), basic(0xd63c3c)); slash.rotation.z = 0.32; slash.position.set(0, 1.45, 0.05); board.add(slash);
const bFour = k.sign('4', 0.42, 0.4, { bg: '#ffd23a' }); bFour.position.set(0.0, 0.92, 0.05); board.add(bFour);

// ESCUELA
surface(scene, tex.grass({ base: '#9cc169', blade: '#7aa34c', light: '#b4d488', seed: 7 }, 12, 9), 44, 30, EX, 0.002, 0, true);
hills(scene, EX, -14, [[-5, 3.6, 0xa9d3a2], [5, 4.2, 0x97c88f]]);
k.cloud(EX - 2.4, 5.4, -10, 1); k.cloud(EX + 2.8, 6.4, -10, 0.8);
surface(scene, tex.planks({ base: '#a87a4a', line: '#6b4a2a', seed: 3, n: 10 }, 14, 1), 30, 1.2, EX, 0.6, -3.6);
for (let i = -6; i <= 6; i++) block(scene, 0x6b4a2a, EX + i * 2 - 0.06, EX + i * 2 + 0.06, 0, 1.4, -3.5, -3.62, 0.012);
for (const [dx, z] of [[-4.2, -4.6], [3.6, -4.8], [5.2, -4.2]]) k.tree(EX + dx, z, { h: 2.4, pine: true, leaf: 0x4f9a5a });
function kennel(x, z, col) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  block(g, col, -0.45, 0.45, 0, 0.7, 0.4, -0.4, 0.018);
  const roof = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.45, 4), flat(0x8f2f2a)), 0.018); roof.position.y = 0.92; roof.rotation.y = PI / 4; roof.scale.z = 0.8; g.add(roof);
  const door = new THREE.Mesh(new THREE.CircleGeometry(0.2, 18, 0, PI), INK); door.position.set(0, 0.2, 0.405); g.add(door);
  const dk = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), INK); dk.position.set(0, 0.1, 0.405); g.add(dk);
  return g;
}
kennel(EX - 3.2, -2.0, 0xc89a5a); kennel(EX - 2.1, -2.3, 0xb9854f);
const TP = makeTank(SOVG, { star: true });      // tanque de práctica: de frente a cámara
TP.root.position.set(EX + 1.1, 0, -1.45); TP.root.rotation.y = -PI / 2;
const TPF = EX + 1.1, TPZ = -1.45 + 1.3;        // frente del tanque de práctica
const drum = new THREE.Group(); drum.position.set(EX + 2.6, 0, -0.9); scene.add(drum);
{ const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.85, 22), flat(0x3f6e8a)), 0.018); d.position.y = 0.425; drum.add(d);
  for (const y of [0.25, 0.6]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.012, 6, 28), INK); r.rotation.x = PI / 2; r.position.y = y; drum.add(r); }
  const s = k.sign('DIÉSEL', 0.42, 0.18, { bg: '#ffd23a' }); s.position.set(0, 0.45, 0.31); drum.add(s); }
// plato de comida (escuela: debajo del tanque)
function makeBowl(col = 0xd63c3c) {
  const g = new THREE.Group(); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.08, 20), flat(col)), 0.012); b.position.y = 0.04; g.add(b);
  const food = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 8), flat(0x9a5a3a)), 0.01); food.scale.y = 0.35; food.position.y = 0.085; g.add(food);
  g.userData.food = food; return g;
}
const bowlE = makeBowl();

// COCINA
surface(scene, tex.stripes({ a: '#f3dcb8', b: '#ead0a6', dot: '#e3c494', n: 12 }, 14, 4), 30, 7, CX, 3.5, -2.0);
surface(scene, tex.planks({ base: '#b9854f', line: '#7a4f2a', seed: 5, n: 8 }, 9, 7), 30, 24, CX, 0.002, 2, true);
k.plane(scene, 0x7a4f2a, 30, 0.22, CX, 0.11, -1.99);
windowPic(scene, 0.95, 1.1, CX - 1.4, 2.2, -1.98, { curtain: '#d06a5a' });
painting(scene, 0.6, 0.5, CX + 1.6, 2.3, -1.98, 3);
block(scene, 0xe9e4d6, CX - 3.4, CX - 2.2, 0, 0.95, -1.2, -1.95, 0.02); block(scene, 0x8a5a33, CX - 3.45, CX - 2.15, 0.95, 1.02, -1.15, -1.98, 0.014);
{ const pot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.2, 16), flat(0x3b82c4)), 0.012); pot.position.set(CX - 2.8, 1.12, -1.5); scene.add(pot); }
const bowlC = makeBowl(0x3b82c4); bowlC.position.set(CX + 1.0, 0, -1.1);

// ARCHIVO
surface(scene, tex.stripes({ a: '#e6dcc2', b: '#ddd0b0', dot: '#ddd0b0', n: 10 }, 12, 4), 30, 7, DX, 3.5, -2.0);
surface(scene, tex.tiles({ base: '#b9a98a', line: '#9a8a6a', n: 4 }, 12, 9), 30, 24, DX, 0.002, 2, true);
const poster = picture(scene, 1.25, 1.7, DX - 0.55, 2.0, -1.97, (g, W, H) => {
  g.fillStyle = '#c8343a'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f4e4c0'; g.font = '800 120px Montserrat'; g.textAlign = 'center'; g.fillText('300', W / 2, H * 0.3);
  // tanque y perro en silueta
  g.fillStyle = '#1e1428'; g.fillRect(W * 0.18, H * 0.55, W * 0.62, H * 0.1); g.fillRect(W * 0.32, H * 0.47, W * 0.3, H * 0.08); g.fillRect(W * 0.6, H * 0.49, W * 0.25, H * 0.025);
  g.beginPath(); g.ellipse(W * 0.3, H * 0.78, W * 0.14, H * 0.04, 0, 0, 7); g.fill(); g.beginPath(); g.arc(W * 0.44, H * 0.74, W * 0.05, 0, 7); g.fill();
  g.fillRect(W * 0.2, H * 0.79, W * 0.03, H * 0.07); g.fillRect(W * 0.37, H * 0.79, W * 0.03, H * 0.07);
  g.fillStyle = '#ffd23a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 24 : 56; g.lineTo(W * 0.82 + Math.cos(a) * r, H * 0.88 + Math.sin(a) * r); } g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H);
}, 512);
block(scene, 0x7a4b2a, DX + 0.1, DX + 1.9, 0, 0.78, -0.55, -1.4, 0.02); block(scene, 0x9a6638, DX + 0.05, DX + 1.95, 0.78, 0.85, -0.5, -1.45, 0.014);
for (let i = 0; i < 4; i++) block(scene, [0xf4f1e8, 0xe9dcb0, 0xf4f1e8, 0xdccfa0][i], DX + 1.2, DX + 1.65, 0.85 + i * 0.05, 0.9 + i * 0.05, -0.75, -1.15, 0.008);
{ const lmp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.18, 14, 1, true), flat(0x3f8f6b, { side: THREE.DoubleSide })), 0.012); lmp.position.set(DX + 0.5, 1.25, -1.0); scene.add(lmp);
  block(scene, 0x23262d, DX + 0.48, DX + 0.52, 0.85, 1.18, -0.98, -1.02, 0.008); }
block(scene, 0x6b4a2a, DX + 2.4, DX + 3.4, 0, 2.2, -1.5, -1.95, 0.02);
for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) block(scene, [0xc8443a, 0x3f6ea8, 0xe0a030, 0x3f8f6b][(r + i) % 4], DX + 2.48 + i * 0.15, DX + 2.6 + i * 0.15, 0.15 + r * 0.52, 0.55 + r * 0.52, -1.48, -1.75, 0.006);

// CAMPO DE MINAS
surface(scene, tex.grass({ base: '#8fb862', blade: '#6f9a44', light: '#a8cf7a', seed: 12 }, 12, 9), 44, 30, MX, 0.002, 0, true);
hills(scene, MX, -14, [[-5, 3.8, 0xa9c79a], [5, 4.4, 0x97bc89]]);
k.cloud(MX - 2, 5.6, -10, 1.1); k.cloud(MX + 2.6, 6.6, -10, 0.8);
for (const [dx, z] of [[-4.0, -4.0], [3.2, -4.5]]) k.tree(MX + dx, z, { h: 2.2, leaf: 0x5fae4d });
{ const sg = new THREE.Group(); sg.position.set(MX - 2.2, 0, -1.6); scene.add(sg); block(sg, 0x7a4b2a, -0.04, 0.04, 0, 1.0, 0.03, -0.03, 0.01);
  const s = k.sign('MINAS', 0.7, 0.32, { bg: '#ffd23a' }); s.position.set(0, 1.12, 0.04); sg.add(s); }
for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.02), INK); m.position.set(MX - 3.5 + i * 0.85, 0.35, -2.3); scene.add(m); block(scene, 0x7a4b2a, MX - 3.5 + i * 0.85 - 0.02, MX - 3.5 + i * 0.85 + 0.02, 0, 0.45, -2.28, -2.32, 0.006); }
const MINE = V(MX + 0.75, 0, 0.55);
const mine = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.07, 18), flat(0x4f5a34)), 0.012); mine.position.set(MINE.x, 0.03, MINE.z); scene.add(mine);
{ const knob = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 10), flat(0x3a4226)), 0.008); knob.position.set(MINE.x, 0.08, MINE.z); scene.add(knob);
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), basic(0x7a6445)); dirt.rotation.x = -PI / 2; dirt.position.set(MINE.x, 0.005, MINE.z); scene.add(dirt); }
const flagG = new THREE.Group(); scene.add(flagG); flagG.position.set(MINE.x + 0.38, 0, MINE.z - 0.1);
block(flagG, 0x7a4b2a, -0.015, 0.015, 0, 0.6, 0.015, -0.015, 0.006);
k.poly(flagG, [[0.015, 0.6], [0.3, 0.5], [0.015, 0.4]], 0xd63c3c, 0.02);
const oldFlags = [[-1.6, -0.4], [-2.6, 0.2], [1.9, -0.9]].map(([dx, dz]) => { const g = new THREE.Group(); g.position.set(MX + dx, 0, dz); scene.add(g); block(g, 0x7a4b2a, -0.015, 0.015, 0, 0.6, 0.015, -0.015, 0.006); k.poly(g, [[0.015, 0.6], [0.3, 0.5], [0.015, 0.4]], 0xd63c3c, 0.02); return g; });

// =====================================================================================
// PERSONAJES
// =====================================================================================
const soldier = (shirt, hair, must = false) => { const t = makeToon({ shirt, hair, mustache: must, detail: ['collar', 'belt', 'buttons'], trim: 0x8a9550 }); scene.add(t.root); helmet(t); return t; };
const S1 = soldier(OLIVE, 0x4a3222), S2 = soldier(0x7a8442, 0x23262d, true);
const CREW = soldier(OLIVE, 0xb07a3a);
const OF = makeToon({ shirt: OLIVE_D, hair: 0x6b6b6b, mustache: true, hat: { type: 'kepi', color: OLIVE_D, band: 0xc8443a }, detail: ['collar', 'belt', 'buttons', 'badge'], trim: 0xc8443a }); scene.add(OF.root);
const TR = makeToon({ shirt: OLIVE, hair: 0x8a5a33, detail: ['collar', 'belt'], trim: 0x8a9550 }); scene.add(TR.root);
const TM = soldier(OLIVE, 0x6b4a2a);
const GR = makeToon({ shirt: 0x8a6bbf, hair: 0xd8d8d8, detail: ['apron', 'collar'], trim: 0xffffff }); scene.add(GR.root);
const HI = makeToon({ shirt: 0x9a6a4a, hair: 0x4a3222, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 }); scene.add(HI.root);
const rex = makeDog({});                                                  // protagonista: ovejero con montura oscura
const d1 = makeDog({ base: 0x9a9088, dark: 0x4a4340, belly: 0xd9d2c8, collar: 0x3f6ea8 });   // perro gris
const pet = makeDog({ base: 0xf3eee4, belly: 0xffffff, collar: 0x3f8f6b, saddle: false });    // perro de la casa
const DS = 1.0;
const hd = { rex: V(0, 0, 0), d1: V(0, 0, 0), pet: V(0, 0, 0), s1: V(0, 0, 0), s2: V(0, 0, 0), of: V(0, 0, 0), tr: V(0, 0, 0), cr: V(0, 0, 0), gr: V(0, 0, 0), hi: V(0, 0, 0), tm: V(0, 0, 0) };
const P = (tn, p, t, kk, out) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); if (out) tn.head.getWorldPosition(out); };
const D = (dog, p, t, o = {}, out) => { dog.root.visible = true; dog.pack.visible = !!o.pack; dog.stickG.visible = o.stick ?? !!o.pack;
  dog.pose({ t, blink: blinkAt(t, o.kb ?? 0.7), ...p }); dog.root.scale.multiplyScalar(o.s ?? DS); if (o.packK !== undefined) dog.pack.scale.setScalar(Math.max(o.packK, 0.001)); else dog.pack.scale.setScalar(1);
  if (o.stickK !== undefined) dog.stickG.scale.setScalar(Math.max(o.stickK, 0.001)); else dog.stickG.scale.setScalar(1);
  dog.root.updateMatrixWorld(true); if (out) dog.head(out); };
const toCam = v => V(v.x, v.y + 0.1, 4);
const ha = (x, y, z) => V(x, y, z + 0.35);
const run = (t, t0, t1, x0, x1, stride = 0.6) => { const g = go(t, t0, t1, x0, x1, stride); return { x: g.x, phase: g.phase, walk: g.walk, face: g.face }; };
const hide = (...xs) => xs.forEach(x => { x.root.visible = false; });

// glyphs y partículas
const qDog = k.glyph('?', '#ffd23a', 0.42), bangA = k.glyph('!', '#ffd23a', 0.45), bangB = k.glyph('!', '#ffd23a', 0.45), bangC = k.glyph('!', '#ffd23a', 0.4);
const haG = [0, 1, 2].map(() => k.glyph('HA', '#ffd23a', 0.42));
const smellG = [0, 1, 2].map(() => k.glyph('~', '#9ab85a', 0.34));
const yumG = [0, 1, 2].map(() => k.glyph('✦', '#ffd23a', 0.22));
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.2));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const sweatAt = (on, pos, t) => sweat.forEach((m, i) => { const u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(pos.x + s * (0.3 + 0.25 * u), pos.y + 0.22 + 0.3 * u - 0.6 * u * u, pos.z + 0.3); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
const dustT = k.puffs(5), dustD = k.puffs(4), dustD2 = k.puffs(4), exh = k.puffs(4);
const gunSmoke = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: 0xbdbab2, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const speedL = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.022), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// POSES POR LUGAR
// =====================================================================================
const TGX = t => t < c[2] ? lerp(3.0, 2.45, lin(t, 0, 5.0)) : t < c[11] ? lerp(4.3, 3.15, lin(t, batT, dispT + 0.8)) : 3.15;
const TGZ = -2.7;
const S1X = FX - 0.1, S2X = FX + 1.2, SZ = -0.6, OFX = FX - 2.55;

function poseFront(t) {
  // tanque alemán
  const tx = TGX(t); TG.root.position.set(FX + tx, 0.01 * Math.sin(t * 25) * (t < 5 || ins(t, batT, dispT + 0.8) ? 1 : 0), TGZ);
  TG.roll(tx);
  const rec = Math.max(win(t, rugT, rugT + 0.3, 0.08), win(t, dispT, dispT + 0.3, 0.08));
  TG.gun.position.x = 0.3 - 0.18 * rec;
  // humo de los disparos (gris, sin fogonazo)
  TG.muzzle(tmp2);
  gunSmoke.forEach((m, i) => {
    const t0 = i < 3 ? rugT : dispT, u = (t - t0 - (i % 3) * 0.06) / 1.1;
    m.visible = u > 0 && u < 1 && placeOf(t) === 'F'; if (!m.visible) return;
    m.position.set(tmp2.x - 0.5 * u - (i % 3) * 0.12, tmp2.y + 0.35 * u + (i % 3) * 0.05, tmp2.z + 0.2 * u);
    m.scale.setScalar(0.6 + 2.2 * u); m.material.opacity = 0.75 * (1 - u);
  });
  if (t < 5.5 || ins(t, batT, dispT + 0.8)) { const tt = (t % 0.5), t0 = t - tt; dustT(t, t0, FX + tx + 1.0, TGZ + 0.9, 1, 0.1); }
  // soldados en la trinchera
  const fled = t > conT + 0.35;
  if (!fled || t < c[2]) {
    for (const [tn, x, kk, out] of [[S1, t < c[2] ? FX + 0.55 : S1X, 1.3, hd.s1], [S2, t < c[2] ? FX - 1.6 : S2X, 2.6, hd.s2]]) {
      let p;
      if (t < c[2]) {
        p = { x, z: SZ, face: 0.35, look: hd.rex.x ? V(hd.rex.x, 0.5, 1.6) : V(x + 1, 0.5, 2), squash: breathe(t, kk), y: -0.3 + hop(t, 0.3 + kk * 0.2, 0.08, 0.3),
          ...moodAt(t, [[0, 'surprised'], [revT, 'worried']]), handL: ha(x - 0.25, 1.05, SZ), wL: 0.6 };
      } else if (t < conT) {
        const see = prog(t, trinT - 0.3, trinT + 0.2);
        p = { x, z: SZ, face: lerp(0.25, -0.3 * (x - FX - 0.5), see), look: see > 0.5 ? V(hd.rex.x, 0.8, 1.5) : V(FX + 3, 1.0, -1), squash: breathe(t, kk) * settle(t, trinT + 0.2, 0.1),
          y: -0.3 + hop(t, trinT + 0.1 + kk * 0.05, 0.12, 0.35), ...moodAt(t, [[0, 'worried'], [trinT - 0.2, 'surprised']]) };
      } else {
        const hands = prog(t, conT - 0.1, conT + 0.15);
        p = { x, z: SZ, face: -0.1, look: V(hd.rex.x, 0.8, 2.0), y: -0.3 + hop(t, conT, 0.22, 0.35), squash: settle(t, conT + 0.35, 0.14), mood: 'surprised',
          handL: ha(x - 0.32, 1.45 + 0.05 * Math.sin(t * 20), SZ), wL: hands, handR: ha(x + 0.32, 1.45 + 0.05 * Math.sin(t * 20 + 1), SZ), wR: hands };
      }
      P(tn, p, t, kk, out);
    }
  } else {
    // salen corriendo hacia la izquierda (fuera de cuadro) y no vuelven
    for (const [tn, x, kk, out, dl] of [[S1, S1X, 1.3, hd.s1, 0], [S2, S2X, 2.6, hd.s2, 0.12]]) {
      const g = go(t, conT + 0.35 + dl, conT + 1.6 + dl, x, x - 5.5, 0.72);
      if (t > conT + 1.8 + dl) { tn.root.visible = false; continue; }
      P(tn, { ...g, z: SZ, y: -0.3 + 0.3 * prog(t, conT + 0.35 + dl, conT + 0.7 + dl), mood: 'surprised', handL: ha(g.x - 0.3, 1.8, SZ), wL: 1, handR: ha(g.x + 0.3, 1.8, SZ), wR: 1 }, t, kk, out);
    }
  }
  // oficial con el cartel
  if (t >= batT) {
    const point = prog(t, trT - 0.3, trT), wrong = t > soloT;
    P(OF, { x: OFX, z: -0.55, face: -0.35, look: t < trT ? V(OFX - 0.3, 1.4, 2.6) : V(board.position.x, 1.4, -0.2), squash: breathe(t, 4), y: -0.3 + hop(t, cuaT + 0.1, 0.1, 0.35),
      handL: ha(OFX - 0.55, 1.2, -0.75), wL: point * (wrong ? 1 - prog(t, cuaT + 0.2, cuaT + 0.5) : 1),
      handR: wrong ? ha(OFX + 0.15, 1.3, -0.6) : null, wR: wrong ? prog(t, cuaT + 0.3, cuaT + 0.6) : 0,
      ...moodAt(t, [[0, 'neutral'], [cuaT, 'surprised'], [cuaT + 0.6, 'worried']]) }, t, 4, hd.of);
  } else OF.root.visible = false;
  slash.visible = t > soloT + 0.2; slash.scale.x = Math.max(prog(t, soloT + 0.2, soloT + 0.5), 0.001);
  const f4 = back(lin(t, cuaT, cuaT + 0.3)); bFour.visible = f4 > 0.01; bFour.scale.setScalar(Math.max(f4, 0.001));
  // tanquista del tanque propio
  CREW.root.visible = t >= busT - 0.4 && t < c[13];
  if (CREW.root.visible) {
    TS.hatchPos(tmp);
    const upk = back(lin(t, busT - 0.4, busT)), arms = prog(t, busT + 0.6, busT + 0.85);
    P(CREW, { x: tmp.x, y: tmp.y - 1.15 + 0.45 * upk, z: tmp.z, face: 0.35, look: V(hd.d1.x, 0.5, 0.8), mood: t < busT + 0.5 ? 'surprised' : 'worried',
      handL: ha(tmp.x - 0.35, tmp.y + 0.75, tmp.z), wL: arms, handR: ha(tmp.x + 0.35, tmp.y + 0.75, tmp.z), wR: arms }, t, 5.5, hd.cr);
  }
  // perros
  if (t < c[2]) {                                              // corre hacia el tanque, frena, se da vuelta
    const stop = revT - 0.6, g = run(t, -0.6, stop, FX + 0.95, FX + 1.9, 0.72);
    const turnK = prog(t, revT - 0.1, revT + 0.5);
    D(rex, { ...g, z: 1.3, face: lerp(PI / 2, 0.1, turnK), walk: t < stop ? 1 : 0, squash: settle(t, stop, 0.12), look: t < stop ? V(FX + 3, 0.9, -1.5) : turnK > 0.5 ? toCam(V(FX + 2, 0.5, 0)) : V(FX + 3, 1.6, TGZ),
      mood: t < stop ? 'pant' : turnK > 0.3 ? 'worried' : 'surprised', droop: 0.8 * turnK, wag: t < stop ? 0.3 : 0 }, t, { pack: true }, hd.rex);
    dustD(t, stop, FX + 1.9, 1.3, -1, 0.08);
  } else if (t < c[10]) {                                      // la batalla: avanza, se asusta, vuelve
    const stopT = asuT - 0.9, g = run(t, batT, stopT, FX + 0.9, FX + 1.95, 0.6);
    const turnK = prog(t, vuelT - 0.15, vuelT + 0.2);
    let p;
    if (t < vuelT + 0.1) p = { ...g, z: 0.85, walk: t < stopT ? 1 : 0, face: lerp(PI / 2, -0.1, prog(t, stopT + 0.1, stopT + 0.5)) * (1 - turnK) + turnK * (-PI / 2),
      look: t < asuT ? V(FX + 3, 1.0, TGZ) : toCam(V(FX + 2, 0.5, 0)), mood: t < asuT - 0.1 ? 'neutral' : 'worried', droop: prog(t, asuT - 0.1, asuT + 0.2), shake: win(t, asuT, vuelT, 0.1) * 0.6,
      squash: settle(t, stopT, 0.1) };
    else if (t < trinT + 0.35) { const g2 = run(t, vuelT + 0.1, trinT + 0.2, FX + 1.95, FX + 0.6, 0.7); p = { ...g2, z: 0.85, mood: 'worried', droop: 0.9, look: V(FX - 2, 0.6, 0.85) }; }
    else {                                                     // sube a las bolsas, contento de volver
      const j = prog(t, trinT + 0.35, trinT + 0.7);
      p = { x: FX + 0.55, z: lerp(0.85, 0.4, j), y: hop(t, trinT + 0.35, 0.12, 0.3) + hop(t, conT + 0.1, 0.1, 0.3), face: lerp(-PI / 2, 0.15, j), look: V(hd.s1.x || FX, 1.3, SZ), mood: 'pant', wag: 1, droop: 0.2 * (1 - j) };
    }
    D(rex, p, t, { pack: true }, hd.rex);
    dustD(t, vuelT + 0.1, FX + 1.95, 0.85, 1, 0.08);
  } else rex.root.visible = false;
  // el perro que no se asusta
  if (t >= c[10] && t < c[11]) {
    const g = run(t, c[10] + 0.05, c[11] - 0.1, FX - 0.9, FX + 1.9, 0.7), dz = lerp(0.2, 1.6, lin(t, c[10] + 0.05, c[11] - 0.1));
    D(d1, { ...g, z: dz, face: 1.1, look: V(g.x + 1.6, 0.8 + 0.15 * Math.sin(t * 4), dz + 0.8), nod: -0.25 + 0.08 * Math.sin(t * 12), mood: 'neutral', wag: 0.4 }, t, { pack: true, kb: 1.3 }, hd.d1);
  } else if (t >= aleT && t < c[13]) {
    if (t < IMP2 + 0.1) {                                     // huele el bidón de nafta: cara rara
      const g = run(t, aleT, aleT + 0.7, FX + 1.2, FX + 1.85, 0.5);
      const sniff = prog(t, nafT - 0.3, nafT + 0.1);
      D(d1, { ...g, z: 0.4, face: lerp(PI / 2, 1.2, sniff), look: t < oliT ? V(FX + 2.6, 0.3 + 0.05 * Math.sin(t * 14), -0.4) : toCam(V(FX + 2.0, 0.5, 0)), nod: 0.06 * Math.sin(t * 16) * sniff,
        mood: t < oliT - 0.1 ? 'neutral' : 'worried', droop: 0.4 * prog(t, oliT, oliT + 0.3), tilt: 0.25 * prog(t, oliT, oliT + 0.3) }, t, { pack: true, kb: 1.3 }, hd.d1);
    } else {                                                   // pasa de largo y busca el tanque propio
      const g = run(t, IMP2 + 0.1, busT, FX + 2.0, FX - 4.45, 0.75);
      const arr = prog(t, busT, busT + 0.4);
      D(d1, { ...g, z: lerp(0.4, 0.95, lin(t, IMP2 + 0.1, busT)) - 1.15 * arr, walk: t < busT ? 1 : 0, face: t < busT ? -PI / 2 : lerp(-PI / 2, -0.6, arr), look: t < busT ? V(FX - 5, 0.9, -1) : V(FX - 5, 1.0, -1.4),
        mood: t < busT ? 'pant' : 'happy', wag: 1, y: hop(t, busT + 0.1, 0.15, 0.35) }, t, { pack: true, kb: 1.3 }, hd.d1);
      dustD2(t, IMP2 + 0.15, FX + 2.0, 0.5, 1, 0.08);
    }
  } else d1.root.visible = false;
}

function poseSchool(t) {
  TP.roll(0); TP.gun.position.x = 0.3;
  const part = t < c[4] ? 1 : t < batT ? 2 : t < c[13] ? 3 : 4;
  // plato
  bowlE.visible = (part === 1 && t > poneT) || part === 2 || part === 4;
  // oficial
  if (part === 1 || part === 4) {
    const ox = EX - 1.4, oz = 0.35;
    const laugh = part === 1 ? win(t, burT - 0.1, c[3] + 0.2, 0.2) : win(t, ensT - 0.6, END, 0.3);
    P(OF, { x: ox, z: oz, face: 0.55, look: part === 1 ? (t < vamT ? V(EX + 0.5, 1.4, 0.45) : V(ox + 0.3, 1.45, 4)) : V(hd.rex.x, 0.6, 0),
      squash: breathe(t, 4) * (1 + 0.04 * laugh * Math.sin(t * 22)), lean: -0.12 * laugh, tilt: 0.1 * laugh * Math.sin(t * 9),
      handR: laugh > 0.1 ? V(ox + 0.42, 0.95 + 0.05 * Math.sin(t * 20), oz + 0.35) : null, wR: laugh,
      handL: part === 1 ? (t > vamT ? ha(ox + 0.55, 1.3, oz) : null) : talk(t, ox, oz, -1), wL: part === 1 ? prog(t, vamT, vamT + 0.25) : 0.7,
      ...(part === 1 ? moodAt(t, [[0, 'neutral'], [burT - 0.05, 'happy'], [vamT, 'sly'], [c[3] + 0.4, 'neutral']]) : moodAt(t, [[0, 'neutral'], [hacT + 0.6, 'surprised'], [ensT, 'happy']])) }, t, 4, hd.of);
  } else OF.root.visible = false;
  // entrenador
  if (part === 1 || part === 2) {
    let p, tx = EX + 0.5;
    if (part === 1) {
      if (t < poneT) p = { x: tx, z: 0.45, face: 0.0, look: t < c[3] ? V(EX - 1.4, 1.45, 0.4) : V(EX - 0.8, 0.5, 0.9), squash: breathe(t, 2), handR: ha(tx + 0.36, 0.72, 0.45), wR: 1,
        ...moodAt(t, [[0, 'worried'], [c[3], 'neutral']]) };
      else {
        const g = go(t, poneT, debT - 0.1, tx, TPF - 0.3, 0.42), cr = prog(t, debT - 0.1, debT + 0.3);
        p = { ...g, z: lerp(0.45, 0.25, lin(t, poneT, debT)), face: t < debT - 0.1 ? g.face : lerp(PI / 2, -0.2, prog(t, debT - 0.1, debT + 0.2)), crouch: 0.9 * cr, lean: 0.35 * cr, look: V(TPF, 0.2, TPZ - 0.3),
          handR: ha(g.x + 0.36, lerp(0.72, 0.2, cr), 0.25), wR: 1, mood: 'neutral' };
      }
      // el plato: en la mano del entrenador hasta que lo deja
      if (t < debT + 0.35) { TR.hand(1, tmp); bowlE.position.set(tmp.x, tmp.y - 0.05, tmp.z); bowlE.visible = true; }
      else bowlE.position.set(TPF, 0, TPZ - 0.4);
    } else {
      bowlE.position.set(TPF, 0, TPZ - 0.4);
      if (t < cargT - 0.6) { TR.root.visible = false; }
      else {
        const x = EX - 1.45, cr = prog(t, cargT - 0.5, cargT - 0.1) * (1 - prog(t, tocaT - 0.4, tocaT));
        p = { x, z: 0.45, face: 0.9, crouch: 0.85 * cr, lean: 0.3 * cr, look: V(EX - 0.75, 0.6, 0.7), squash: breathe(t, 2),
          handL: ha(EX - 1.05, 0.6 + 0.05 * Math.sin(t * 9), 0.35), wL: cr * (t < palT + 0.5 ? 1 : 0), handR: ha(EX - 0.95, 0.72, 0.5), wR: cr * (t < palT + 0.5 ? 1 : 0),
          ...moodAt(t, [[0, 'neutral'], [palT + 0.6, 'happy']]) };
        if (t > tocaT) { const gg = go(t, tocaT, tocaT + 1.2, x, EX - 1.6, 0.42); p = { ...gg, z: 0.45, mood: 'neutral' }; if (t > tocaT + 1.3) p = { x: EX - 1.6, z: 0.45, face: 0.6, look: V(TPF, 0.4, TPZ), mood: 'neutral', squash: breathe(t, 2) }; }
      }
    }
    if (p) P(TR, p, t, 2, hd.tr);
  } else TR.root.visible = false;
  // perros
  if (part === 1) {
    const sitP = (dog, x, kb, out) => D(dog, { x, z: 0.95, face: 0.35 - 0.1 * (x - EX), sit: 1, look: t < poneT ? V(EX + 0.5, 1.0, 0.6) : V(bowlE.position.x, bowlE.position.y + 0.1, bowlE.position.z),
      mood: t < vamT ? 'neutral' : 'worried', droop: t > hamT - 0.2 ? 0.8 : 0.2, tilt: 0.1 * Math.sin(t * 2 + kb), y: hop(t, debT + 0.2 + kb * 0.1, 0.1, 0.3), wag: t > debT ? 0.6 : 0.05 }, t, { kb }, out);
    sitP(rex, EX - 0.8, 0.7, hd.rex); sitP(d1, EX - 0.15, 1.3, hd.d1);
  } else if (part === 2) {
    if (t < c[6]) {                                            // corren y se meten debajo del tanque
      for (const [dog, kb, out, xEnd, x0, dl] of [[rex, 0.7, hd.rex, TPF - 0.28, EX - 1.6, 0], [d1, 1.3, hd.d1, TPF + 0.28, EX - 2.1, 0.2]]) {
        const t0 = c[5] + 0.1 + dl, t1 = debT2 - 0.1 + dl;
        if (t < t1) { const g = run(t, t0, t1, x0, xEnd, 0.7); D(dog, { ...g, z: lerp(0.9, 0.0, lin(t, t0, t1)), face: g.face - 0.5 * lin(t, t0, t1), look: V(TPF, 0.2, TPZ - 0.4), mood: 'pant', wag: 0.8 }, t, { kb }, out); }
        else { const dv = prog(t, t1, t1 + 0.35); D(dog, { x: xEnd, z: lerp(0.0, -1.05, dv), face: lerp(PI / 2 - 0.5, xEnd < TPF ? 0.5 : -0.5, dv), lie: 0.85 * dv, look: V(TPF, 0.05, TPZ - 0.4), nod: 0.12 * Math.max(0, Math.sin(t * 12 + kb)) * dv, mood: t > comT - 0.4 ? 'happy' : 'pant', wag: 1 }, t, { kb }, out); }
      }
    } else if (t < tocaT) {                                    // le cuelgan la carga
      d1.root.visible = false;
      const pk = back(lin(t, cargT - 0.1, cargT + 0.25)), sk = back(lin(t, palT - 0.1, palT + 0.25));
      D(rex, { x: EX - 0.8, z: 0.75, face: 0.9, look: t < palT ? toCam(V(EX - 0.8, 0.5, 0.7)) : V(EX - 0.3, 1.3, 2.5), mood: t < palT + 0.4 ? 'neutral' : 'surprised', wag: 0.3, tilt: 0.1 * Math.sin(t * 2), y: hop(t, palT + 0.25, 0.06, 0.25) }, t, { pack: t > cargT - 0.15, packK: pk, stickK: sk, stick: 0 }, hd.rex);
    } else if (t < c[7]) {                                     // se mete y el palito toca la panza
      d1.root.visible = false;
      const g = run(t, tocaT - 0.05, panT - 0.1, EX - 0.8, TPF - 0.05, 0.6), dv = prog(t, panT - 0.15, panT + 0.25);
      const bend = prog(t, panT + 0.05, panT + 0.35);
      if (t < panT - 0.1) D(rex, { ...g, z: lerp(0.75, 0.2, lin(t, tocaT - 0.05, panT - 0.1)), look: V(TPF, 0.3, TPZ), mood: 'pant', wag: 0.6 }, t, { pack: true }, hd.rex);
      else D(rex, { x: TPF - 0.05, z: lerp(0.2, -0.9, dv), face: lerp(PI / 2, 0.0, dv), lie: 0.8 * dv, look: t > actT - 0.2 ? toCam(V(TPF, 0.4, 0)) : V(TPF, 0.9, -0.9), mood: t > actT ? 'surprised' : 'neutral', wag: 0.4, stick: 0.45 * bend }, t, { pack: true }, hd.rex);
    } else {                                                   // práctica: el tanque quieto, el perro trota tranquilo
      rex.root.visible = false;
      const g = run(t, c[7] + 0.1, batT, EX - 0.6, TPF - 0.4, 0.4);
      D(d1, { ...g, z: lerp(1.0, 0.25, lin(t, c[7] + 0.1, batT)), look: V(TPF, 0.4, TPZ), mood: 'happy', wag: 0.8 }, t, { pack: true, kb: 1.3 }, hd.d1);
    }
  } else if (part === 3) {                                     // el perro huele el tanque de práctica y el diésel
    rex.root.visible = false;
    const g = run(t, c[11] - 0.1, c[11] + 0.6, EX + 1.1, EX + 1.8, 0.45), sn = prog(t, c[11] + 0.6, c[11] + 0.9);
    D(d1, { ...g, z: -0.3, face: t < c[11] + 0.6 ? g.face : lerp(PI / 2, 1.2, sn), look: t < c[11] + 0.9 ? V(drum.position.x, 0.55, drum.position.z) : toCam(V(EX + 2.2, 0.5, 0)), nod: 0.08 * Math.sin(t * 16) * sn, mood: t > dieT - 0.2 ? 'happy' : 'neutral', wag: 1, y: hop(t, dieT, 0.1, 0.3) }, t, { pack: true, kb: 1.3 }, hd.d1);
  } else {                                                     // final: corre feliz al tanque de práctica y come abajo
    d1.root.visible = false;
    const t1 = hacT + 0.55, g = run(t, c[15] - 0.1, t1, EX - 2.8, TPF - 0.1, 0.72);
    if (t < t1) D(rex, { ...g, z: lerp(0.95, 0.1, lin(t, c[15] - 0.1, t1)), face: g.face - 0.45 * lin(t, c[15], t1), look: V(TPF, 0.2, TPZ - 0.4), mood: 'pant', wag: 1 }, t, {}, hd.rex);
    else { const dv = prog(t, t1, t1 + 0.4); D(rex, { x: TPF - 0.1, z: lerp(0.1, -1.05, dv), face: lerp(PI / 2 - 0.45, 0.15, dv), lie: 0.85 * dv, look: dv > 0.6 && t > ensT ? toCam(V(TPF, 0.3, 0)) : V(TPF, 0.05, TPZ - 0.4), nod: 0.12 * Math.max(0, Math.sin(t * 12)) * dv * (t > ensT ? 0 : 1), mood: 'happy', wag: 1 }, t, {}, hd.rex); }
  }
}

// dónde se para el perro de la casa para que la boca quede justo en el plato
const PETF = { x: CX + 0.29, z: -1.46, face: 1.1 };
{ pet.pose({ ...PETF, t: 0, look: V(bowlC.position.x, 0.0, bowlC.position.z), mood: 'happy' }); const h = pet.head(V(0, 0, 0));
  PETF.x += bowlC.position.x - 0.2 * Math.sin(PETF.face) - h.x; PETF.z += bowlC.position.z - 0.2 * Math.cos(PETF.face) - h.z; }
function poseKitchen(t) {
  const gx = CX + 1.75, put = prog(t, c[4] + 0.05, c[4] + 0.5) * (1 - prog(t, corrT - 0.2, corrT + 0.2));
  P(GR, { x: gx, z: -0.9, face: -0.3 - 0.5 * put, crouch: 0.6 * put, lean: 0.3 * put, look: put > 0.3 ? V(bowlC.position.x, 0.2, bowlC.position.z) : V(hd.pet.x, 0.5, 0.6),
    handL: ha(gx - 0.45, lerp(1.0, 0.45, put), -1.0), wL: put, handR: talk(t, gx, -0.9, 1), wR: t > corrT ? 0.6 : 0, ...moodAt(t, [[0, 'happy'], [corrT, 'happy']]) }, t, 6, hd.gr);
  const fd = back(lin(t, c[4] + 0.2, c[4] + 0.5)); bowlC.visible = true; bowlC.scale.setScalar(Math.max(fd, 0.001));
  const t1 = corrT + 0.85;
  if (t < corrT - 0.05) D(pet, { x: CX - 0.3, z: 0.5, face: 0.6, lie: 0.7, look: V(bowlC.position.x, 0.3, bowlC.position.z), mood: t < c[4] + 0.6 ? 'sleep' : 'surprised', y: hop(t, c[4] + 0.6, 0.06, 0.3), wag: t > c[4] + 0.6 ? 0.8 : 0 }, t, { kb: 2 }, hd.pet);
  else if (t < t1) { const g = run(t, corrT - 0.05, t1, CX - 0.3, PETF.x, 0.65); D(pet, { ...g, z: lerp(0.5, PETF.z, lin(t, corrT - 0.05, t1)), face: g.face + 0.6, mood: 'pant', wag: 1 }, t, { kb: 2 }, hd.pet); }
  else D(pet, { x: PETF.x, z: PETF.z, face: PETF.face, look: V(bowlC.position.x, 0.0, bowlC.position.z), nod: 0.12 * Math.max(0, Math.sin(t * 12)), mood: 'happy', wag: 1 }, t, { kb: 2 }, hd.pet);
}

function poseArchive(t) {
  const hx = DX + 0.45, turnK = prog(t, hisT - 0.2, hisT + 0.3);
  P(HI, { x: hx, z: -0.2, face: lerp(-0.7, 0.05, turnK), look: turnK < 0.5 ? V(DX - 0.55, 2.1, -1.9) : V(hx - 0.2, 1.45, 4), squash: breathe(t, 7),
    tilt: 0.14 * Math.sin((t - propT) * 10) * win(t, propT - 0.1, propT + 1.0, 0.15), handL: turnK > 0.4 ? ha(hx - 0.2, 1.15, -0.2) : ha(hx - 0.35, 1.55, -0.3), wL: t > treT - 0.2 ? 1 : 0,
    handR: talk(t, hx, -0.2, 1), wR: turnK > 0.5 ? 0.8 : 0, ...moodAt(t, [[0, 'neutral'], [treT, 'surprised'], [hisT, 'sly'], [propT, 'angry']]) }, t, 7, hd.hi);
}

function poseMines(t) {
  const sitT = at('casi', c[14]) - 0.1, flagT = at('pasan', c[14]) - 0.3;
  let p;
  if (t < sitT) { const g = run(t, c[14] + 0.1, sitT, MX - 0.7, MINE.x - 0.4, 0.3); p = { ...g, z: MINE.z, nod: -0.35 + 0.08 * Math.sin(t * 14), look: V(g.x + 0.6, 0.0, MINE.z), mood: 'neutral', wag: 0.5 }; }
  else { const s = prog(t, sitT, sitT + 0.3); p = { x: MINE.x - 0.4, z: MINE.z, face: lerp(PI / 2, 0.5, s), sit: s, look: t > flagT + 0.5 ? toCam(V(MINE.x - 0.4, 0.5, MINE.z)) : V(MINE.x, 0.05, MINE.z), mood: t > flagT + 0.5 ? 'happy' : 'neutral', wag: 0.9, y: hop(t, sitT, 0.06, 0.25) }; }
  D(rex, p, t, {}, hd.rex);
  const tx = MX - 0.55, plant = prog(t, flagT - 0.2, flagT + 0.3) * (1 - prog(t, flagT + 0.5, flagT + 0.8));
  P(TM, { x: tx, z: -0.3, face: 0.45, crouch: 0.7 * plant, lean: 0.35 * plant, look: t < sitT ? V(hd.rex.x, 0.4, MINE.z) : t < flagT + 0.6 ? V(flagG.position.x, 0.3, flagG.position.z) : V(tx + 0.3, 1.45, 4),
    handR: plant > 0.05 ? ha(tx + 0.5, lerp(1.0, 0.65, plant), -0.35) : null, wR: plant, handL: ha(tx - 0.2, 0.95, -0.3), wL: 0.5,
    ...moodAt(t, [[0, 'neutral'], [flagT + 0.6, 'happy']]) }, t, 8, hd.tm);
  const fk = back(lin(t, flagT, flagT + 0.3)); flagG.visible = fk > 0.01; flagG.scale.setScalar(Math.max(fk, 0.001));
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const RX = FX + 1.0;
k.shots([
  // FRENTE (gancho)
  { t: 0, pos: [FX + 1.05, 1.3, 4.6], look: [FX + 1.05, 0.85, -0.6] },
  { t: 1.3, pos: [FX + 3.2, 0.7, 2.6], look: [FX + 1.95, 0.75, 1.3] },
  { t: mandT - 0.05, pos: [FX + 0.55, 1.15, 2.7], look: [FX + 0.55, 1.0, -0.6] },
  { t: 3.4, pos: [FX + 3.4, 0.8, 3.4], look: [FX + 2.0, 0.7, 1.2] },
  { t: c[1], pos: [FX + 1.75, 1.0, 4.6], look: [FX + 1.75, 0.7, 0.8] },
  { t: revT - 0.05, pos: [FX + 1.85, 0.8, 2.6], look: [FX + 1.85, 0.7, 1.2] },
  // ESCUELA: la burla y el hambre
  { t: c[2], pos: [EX - 0.45, 1.45, 6.6], look: [EX - 0.45, 0.95, 0], cut: true },
  { t: vamT - 0.25, pos: [EX - 1.3, 1.5, 3.1], look: [EX - 1.3, 1.4, 0.2] },
  { t: 8.3, pos: [EX + 0.5, 1.4, 2.6], look: [EX + 0.5, 1.3, 0.45] },
  { t: c[3], pos: [EX - 0.45, 1.2, 6.7], look: [EX - 0.45, 0.85, 0.4] },
  { t: 10.2, pos: [EX - 0.45, 0.5, 3.2], look: [EX - 0.45, 0.8, 0.9] },
  { t: hamT - 0.25, pos: [EX - 0.42, 0.95, 4.0], look: [EX - 0.42, 0.72, 0.6] },
  { t: poneT - 0.1, pos: [EX + 0.4, 1.2, 4.6], look: [EX + 0.4, 0.8, -0.3] },
  { t: 13.0, pos: [TPF + 0.9, 0.55, 1.8], look: [TPF - 0.1, 0.3, -0.3] },
  // COCINA (analogía)
  { t: c[4], pos: [CX + 0.7, 1.3, 5.4], look: [CX + 0.7, 0.9, -0.6], cut: true },
  { t: corrT - 0.1, pos: [CX + 0.4, 0.9, 3.4], look: [CX + 0.4, 0.55, -0.5] },
  { t: platT - 0.3, pos: [CX + 0.75, 0.85, 1.6], look: [CX + 0.8, 0.5, -1.2] },
  // ESCUELA: aprenden, la carga, el palito
  { t: c[5], pos: [EX - 0.4, 1.2, 4.9], look: [EX - 0.4, 0.75, -0.4], cut: true },
  { t: 18.2, pos: [EX - 0.2, 0.4, 2.6], look: [EX + 0.6, 0.5, -0.3] },
  { t: debT2 - 0.1, pos: [TPF, 0.55, 2.5], look: [TPF, 0.38, -0.6] },
  { t: comT - 0.1, pos: [TPF, 0.5, 1.6], look: [TPF, 0.4, -0.6] },
  { t: c[6], pos: [EX - 0.55, 1.0, 3.6], look: [EX - 0.55, 0.75, 0.6] },
  { t: cargT + 0.05, pos: [EX - 0.5, 0.75, 2.2], look: [EX - 0.8, 0.55, 0.75] },
  { t: palT - 0.1, pos: [EX - 0.3, 1.15, 3.1], look: [EX - 1.0, 0.85, 0.7] },
  { t: tocaT - 0.1, pos: [EX - 0.2, 1.0, 3.6], look: [EX + 0.5, 0.5, -0.2] },
  { t: panT, pos: [TPF + 0.4, 0.5, 2.2], look: [TPF, 0.4, -0.7] },
  { t: actT - 0.1, pos: [TPF, 0.45, 1.5], look: [TPF, 0.42, -0.8] },
  { t: c[7], pos: [EX + 0.2, 1.6, 6.6], look: [EX + 0.2, 1.0, -0.8] },
  { t: 26.6, pos: [TPF + 0.8, 0.4, 2.4], look: [TPF, 1.0, -1.4] },
  { t: quieT - 0.1, pos: [TPF - 0.2, 1.2, 3.6], look: [TPF - 0.2, 0.8, TPZ - 0.5] },
  // FRENTE: la batalla, el susto, la vuelta
  { t: batT, pos: [FX + 1.6, 1.6, 6.6], look: [FX + 1.6, 1.0, -1.2], cut: true },
  { t: 28.9, pos: [FX + 2.6, 0.85, 2.9], look: [FX + 1.75, 0.7, 0.85] },
  { t: rugT - 0.15, pos: [FX + 2.6, 1.6, 4.6], look: [FX + 2.6, 1.25, -1.8] },
  { t: dispT + 0.2, pos: [FX + 2.0, 0.5, 2.0], look: [FX + 3.0, 1.3, -2.5] },
  { t: IMP1 - 0.1, pos: [FX + 2.0, 1.05, 3.9], look: [FX + 1.95, 0.8, 0.8] },
  { t: asuT - 0.05, pos: [FX + 1.95, 0.85, 2.4], look: [FX + 1.95, 0.75, 0.85] },
  { t: vuelT - 0.1, pos: [FX + 1.5, 1.2, 4.6], look: [FX + 1.4, 0.85, 0.2] },
  { t: trinT - 0.05, pos: [FX + 0.6, 1.25, 4.4], look: [FX + 0.6, 1.0, -0.2], glide: true },
  { t: conT - 0.1, pos: [FX + 0.55, 1.4, 4.5], look: [FX + 0.55, 1.1, -0.3] },
  { t: c[9] - 0.05, pos: [FX - 0.3, 1.45, 5.2], look: [FX - 0.3, 1.2, -0.5] },
  { t: trT - 0.2, pos: [FX - 2.8, 1.4, 4.6], look: [FX - 2.8, 1.2, -0.5], glide: true },
  { t: soloT - 0.1, pos: [FX - 3.25, 1.3, 2.3], look: [FX - 3.25, 1.25, -0.45] },
  { t: 39.2, pos: [FX - 2.9, 1.2, 2.9], look: [FX - 2.9, 1.15, -0.5] },
  { t: c[10], pos: [FX - 0.2, 0.9, 3.8], look: [FX - 0.2, 0.6, 0.5] },
  { t: adoT - 0.1, pos: [FX + 1.6, 0.8, 3.6], look: [FX + 0.6, 0.6, 1.0] },
  { t: 42.4, pos: [FX + 1.5, 0.85, 4.4], look: [FX + 1.5, 0.6, 1.3] },
  // ESCUELA: diésel
  { t: c[11], pos: [EX + 2.0, 1.15, 4.4], look: [EX + 2.0, 0.75, -0.6], cut: true },
  { t: 44.4, pos: [EX + 1.95, 0.75, 2.2], look: [EX + 1.95, 0.6, -0.3] },
  { t: dieT - 0.15, pos: [EX + 2.25, 0.85, 2.6], look: [EX + 2.25, 0.55, -0.6] },
  // FRENTE: nafta y el tanque propio
  { t: aleT, pos: [FX + 2.2, 1.2, 4.6], look: [FX + 2.3, 0.85, -1.0], cut: true },
  { t: 46.9, pos: [FX + 3.5, 0.65, 2.2], look: [FX + 2.1, 0.5, 0.2] },
  { t: oliT - 0.15, pos: [FX + 2.15, 0.8, 2.6], look: [FX + 2.2, 0.55, -0.1] },
  { t: IMP2 - 0.1, pos: [FX + 1.75, 1.2, 5.4], look: [FX + 1.75, 0.85, 0.0] },
  { t: larT, pos: [FX - 2.8, 0.85, 3.8], look: [FX - 3.4, 0.6, 0.9] },
  { t: busT - 0.2, pos: [FX - 4.2, 1.4, 4.0], look: [FX - 4.4, 1.0, -1.0] },
  { t: busT + 0.6, pos: [FX - 4.6, 1.5, 3.9], look: [FX - 4.7, 1.1, -1.2] },
  { t: 53.0, pos: [FX - 5.0, 0.7, 1.7], look: [FX - 4.5, 0.6, -0.3] },
  // ARCHIVO
  { t: c[13], pos: [DX + 0.1, 1.6, 4.8], look: [DX + 0.1, 1.5, -0.8], cut: true },
  { t: 54.6, pos: [DX + 0.3, 0.6, 3.0], look: [DX, 1.8, -1.5] },
  { t: treT - 0.2, pos: [DX - 0.5, 1.9, 3.2], look: [DX - 0.5, 1.95, -1.9] },
  { t: 56.6, pos: [DX + 0.6, 1.5, 5.0], look: [DX + 0.4, 1.2, -0.5] },
  { t: hisT - 0.1, pos: [DX + 0.6, 1.45, 3.6], look: [DX + 0.6, 1.3, -0.2] },
  { t: propT - 0.1, pos: [DX + 0.7, 1.45, 2.7], look: [DX + 0.7, 1.4, -0.2] },
  // CAMPO DE MINAS
  { t: c[14], pos: [MX + 0.1, 1.3, 4.6], look: [MX + 0.1, 0.9, -0.2], cut: true },
  { t: 60.7, pos: [MX + 0.55, 0.55, 3.1], look: [MX + 0.55, 0.4, 0.5] },
  { t: usaT - 0.3, pos: [MINE.x - 0.2, 0.9, 3.1], look: [MINE.x - 0.2, 0.62, MINE.z - 0.2] },
  { t: at('pasan', c[14]) - 0.4, pos: [MX + 0.45, 1.15, 3.6], look: [MX + 0.45, 0.85, 0.0] },
  { t: 63.5, pos: [MX - 0.45, 1.35, 2.6], look: [MX - 0.5, 1.3, -0.3] },
  { t: minT - 0.2, pos: [MINE.x - 0.3, 0.8, 2.4], look: [MINE.x - 0.3, 0.6, MINE.z] },
  // ESCUELA: el final (loop con el cuadro 0)
  { t: c[15], pos: [EX + 0.65, 1.35, 5.8], look: [EX + 0.65, 1.0, -0.6], cut: true },
  { t: hacT + 0.6, pos: [TPF - 0.05, 0.55, 2.5], look: [TPF - 0.05, 0.38, -0.6] },
  { t: 66.9, pos: [EX - 1.4, 1.45, 3.3], look: [EX - 1.4, 1.35, 0.35] },
  { t: VOZ, pos: [TPF - 0.35, 0.95, 3.3], look: [TPF - 0.35, 0.95, TPZ - 0.3] },
]);

// =====================================================================================
// CARTELES (4 grandes: cuadro 0, ¿propaganda?, 1942, compartir)
// =====================================================================================
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: 'URSS, 1941', big: true, off: [540, 330], from: -0.5, to: 1.45 }), 90);
tag({ text: 'Comida', at: () => tmp2.copy(bowlE.position).add(V(0, 0.15, 0)), off: [-230, 170], from: debT, to: c[4] - 0.1 });
tag({ text: 'Palito de madera', at: () => rex.stickTip(V(0, 0, 0)), off: [90, -380], from: palT + 0.1, to: tocaT - 0.1 });
tag({ text: 'Panza del tanque', at: () => V(TPF + 0.3, 0.55, TPZ - 0.4), off: [-170, -380], from: panT + 0.1, to: c[7] - 0.1 });
tag({ text: 'Historiador', at: () => hd.hi, off: [-330, -200], from: hisT + 0.2, to: propT - 0.3 });
multi(tag({ text: '¿PROPAGANDA?', big: true, off: [540, 330], from: propT - 0.1, to: c[14] - 0.1 }), 92);
multi(tag({ text: 'DESDE 1942', big: true, off: [540, 330], from: c[14] + 0.1, to: usaT - 0.35 }), 92);
multi(tag({ text: 'MANDÁSELO A ALGUIEN\nCON PLANES\nINFALIBLES', big: true, off: [540, 380], from: VOZ + 0.05, to: END + 1 }), 70);

// =====================================================================================
// SONIDO
// =====================================================================================
sfx(0.05, 'roll', 0.45); sfx(0.1, 'thud', 0.3);
sfx(revT, 'pop', 0.5);
sfx(burT + 0.1, 'pop', 0.4);
sfx(debT + 0.3, 'tap', 0.6);
sfx(c[4] + 0.3, 'tap', 0.5);
sfx(cargT + 0.05, 'pop', 0.6); sfx(palT + 0.05, 'pop', 0.6); sfx(actT, 'tap', 0.8);
sfx(batT, 'roll', 0.55); sfx(rugT, 'thud', 0.7); sfx(dispT, 'thud', 0.8);
sfx(IMP1, 'riser_to', 0.9); sfx(IMP1, 'boom', 0.35);
sfx(vuelT + 0.1, 'whoosh', 0.7); sfx(conT, 'pop', 0.7);
sfx(soloT + 0.25, 'tap', 0.7); sfx(cuaT, 'pop', 0.6);
sfx(IMP2, 'riser_to', 0.9); sfx(IMP2, 'boom', 0.35); sfx(busT + 0.6, 'pop', 0.7);
sfx(treT, 'thud', 0.4);
sfx(at('pasan', c[14]), 'tap', 0.6);
sfx(hacT + 0.6, 'pop', 0.4);
sfx(VOZ + 0.05, 'pop', 0.6);

// =====================================================================================
// CUADRO
// =====================================================================================
k.follow(t => { const p = placeOf(t); return p === 'D' ? hd.hi : p === 'C' ? hd.pet : (p === 'F' && t >= c[10]) || (p === 'E' && ins(t, c[11], aleT)) ? hd.d1 : hd.rex; });
const ALL = [S1, S2, CREW, OF, TR, TM, GR, HI];
k.run(t => {
  const pl = placeOf(t);
  scene.background = pl === 'F' ? skies.war : pl === 'C' || pl === 'D' ? skies.room : skies.day;
  hide(...ALL); bowlE.visible = false; bowlC.visible = false; rex.root.visible = false; d1.root.visible = false; pet.root.visible = false;
  for (const g of [...sweat, ...speedL, ...gunSmoke]) g.visible = false;
  if (pl === 'F') poseFront(t);
  else if (pl === 'E') poseSchool(t);
  else if (pl === 'C') poseKitchen(t);
  else if (pl === 'D') poseArchive(t);
  else if (pl === 'M') poseMines(t);
  if (pl === 'F') poseFront(t);                 // segunda pasada: las miradas ya saben dónde está cada cabeza
  // humo lejano del frente
  farSmoke.forEach(m => { const d = m.userData, u = ((t * 0.18 + d.i / 4) % 1); m.position.set(FX + d.dx + 0.4 * u, 0.6 + 3.2 * u, d.z); m.scale.setScalar(0.8 + 1.8 * u); m.material.opacity = 0.45 * (1 - u); });
  // signos
  const qk = pl === 'F' && t < c[2] ? popIn(t, revT + 0.1, c[2]) : pl === 'F' && ins(t, c[10], c[11]) ? popIn(t, adoT, c[11]) : 0;
  k.glyphAt(qDog, pl === 'F' && t >= c[10] ? hd.d1 : hd.rex, 0.4, 0.3, qk, 0.12 * Math.sin(t * 6));
  const bA = pl === 'F' && ins(t, trinT - 0.4, c[9]) ? popIn(t, trinT, c[9] - 0.2) : 0;
  k.glyphAt(bangA, hd.s1, -0.5, 0.35, bA * (t < conT + 0.35 ? 1 : 0), 0.1 * Math.sin(t * 7));
  k.glyphAt(bangB, hd.s2, 0.5, 0.35, bA * (t < conT + 0.35 ? 1 : 0), 0.1 * Math.sin(t * 7 + 1));
  k.glyphAt(bangC, pl === 'F' && t >= c[12] ? hd.cr : hd.rex, 0.48, 0.3, pl === 'F' && t >= c[12] ? popIn(t, busT + 0.55, c[13]) : pl === 'E' && ins(t, actT - 0.1, c[7]) ? popIn(t, actT, c[7] - 0.1) : 0, 0.1 * Math.sin(t * 8));
  haG.forEach((m, i) => { const u = ((t - burT) * 1.3 + i / 3) % 1, on = pl === 'E' && ins(t, burT, c[3] + 0.3); k.glyphAt(m, hd.of, [-0.55, 0.55, 0.0][i], 0.45 + 0.35 * u, on ? Math.sin(PI * u) : 0, 0.2 * Math.sin(t * 5 + i)); });
  smellG.forEach((m, i) => { const u = ((t - nafT) * 1.2 + i / 3) % 1, on = pl === 'F' && ins(t, nafT - 0.2, IMP2); k.glyphAt(m, tmp.set(FX + 2.6, 0.55, -0.3), 0.15 * i, 0.2 + 0.5 * u, on ? Math.sin(PI * u) : 0, 0.3 * Math.sin(t * 4 + i)); });
  const yumPos = pl === 'C' ? hd.pet : pl === 'E' && t > c[13] ? hd.rex : pl === 'E' && ins(t, dieT - 0.3, aleT) ? hd.d1 : hd.rex;
  const yumOn = pl === 'C' ? t > corrT + 1.0 : pl === 'E' ? ins(t, comT - 0.4, c[6]) || ins(t, dieT, aleT) || t > ensT - 0.3 : false;
  yumG.forEach((m, i) => { const u = ((t * 0.9) + i / 3) % 1; k.glyphAt(m, yumPos, 0.25 + 0.1 * i, 0.25 + 0.4 * u, yumOn ? Math.sin(PI * u) : 0, 0.2 * Math.sin(t * 3 + i)); });
  sparks.forEach((m, i) => { const on = pl === 'E' && ins(t, palT, palT + 0.9) ? popIn(t, palT + 0.05, palT + 0.9) * (0.6 + 0.4 * Math.sin(t * 9 + i)) : 0; k.glyphAt(m, rex.stickTip(tmp2), [-0.2, 0.2, -0.15, 0.18][i], [0.15, 0.2, -0.05, 0.0][i], on, t * 1.5 + i); });
  sweatAt(pl === 'F' && ins(t, cuaT + 0.4, c[10]), hd.of, t);
  // líneas de velocidad del perro que vuelve corriendo
  const sp = pl === 'F' && (ins(t, vuelT + 0.15, trinT + 0.2) || ins(t, IMP2 + 0.2, busT));
  if (sp) { const h = t < c[10] ? hd.rex : hd.d1; speedL.forEach((m, i) => { m.visible = true; m.position.set(h.x + 0.55 + 0.12 * ((i * 3) % 4) + 0.15 * Math.sin(t * 40 + i), 0.2 + i * 0.12, h.z - 0.1); m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); }); }
});
