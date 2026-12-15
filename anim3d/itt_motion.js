// Clip de movimiento de "inthistown" (10 s, sin voz): Lola entra caminando por la calle, frena con rebote,
// gira y mira a cámara con cara pícara, salta, toma carrera y sale corriendo; de fondo un vecino saluda,
// dos charlan y uno baila. Cinco planos con la cámara siempre en movimiento.
//   node capture.mjs --page itt_motion.html --out itt_motion/video.mp4     (desde anim3d/, con el candado de render)
import * as THREE from 'three';
import { makeStage } from '/lib/kit.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { calle, prepararRender } from '/lib/pueblo.js';

await document.fonts.load('800 100px Montserrat');
const { renderer, scene, camera } = makeStage({ fov: 38 });
prepararRender(renderer);
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), FPS = 30;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const sm = (t, a, b) => EASE.inOut((t - a) / (b - a));
const bell = (t, a, b) => { const u = (t - a) / (b - a); return u <= 0 || u >= 1 ? 0 : Math.sin(PI * u) ** 2; };

const esc = calle(scene, { seed: 1 });
const lola = makeBlocky(LOOKS.lola); scene.add(lola.root);
const ZL = 0.45;                                          // Lola va por el medio de la vereda

// ---------------- Lola: dónde está y qué hace en cada instante ----------------
// Patron de "caminar y frenar sin patinar": ANIM.walkStop da la distancia recorrida y la fase del paso (ver lib/blocky.js)
const WS = t => ANIM.walkStop(lola, t, 0, 3.43, { vel: 1.45, swing: 0.55, freno: 0.73 });
const TB = WS(0).T, walked = t => WS(t).dist, X0 = -WS(0).total;      // termina de caminar en x = 0, con los pies juntos
const SR = lola.stride(0.95, true);
const T_TURN = 2.95, T_FACE = 3.5, T_JUMP = 4.95, JUMP = { h: 0.5, d: 1.15 }, T_LAND = T_JUMP + 0.8 * JUMP.d, T_PREP = 6.3, T_RUN = 6.9;
const AR = 10, VR = 4.7, TR = VR / AR;                    // carrera: acelera AR hasta VR
const ran = t => { const u = t - T_RUN; return u <= 0 ? 0 : u < TR ? 0.5 * AR * u * u : 0.5 * AR * TR * TR + VR * (u - TR); };

function lolaAt(t) {
  let x = 0, yaw = PI / 2, face = 'feliz', p;
  if (t < TB) {                                            // entra caminando; a mitad de camino espía a la cámara
    const d = walked(t); x = X0 + d; const g = bell(t, 0.9, 2.1);
    p = { ...WS(t).pose, head: [0.03, -0.75 * g, -0.08 * g], eyes: [-0.8 * g, 0], torso: [0, -0.12 * g, 0] };
    face = g > 0.35 ? 'picara' : 'feliz';
  } else if (t < T_FACE) {                                 // frena (el cuerpo se pasa y vuelve) y gira hacia la cámara: primero la cabeza
    const k = EASE.back((t - T_TURN) / (T_FACE - T_TURN - 0.05)); yaw = lerp(PI / 2, 0.16, t < T_TURN ? 0 : k);
    const lead = bell(t, TB + 0.05, T_FACE - 0.05), e = Math.exp(-6 * (t - TB));
    p = { ...ANIM.idle(t), ...ANIM.brake(t, TB), armL: [-0.75 * e, 0, 0.1 + 0.25 * e], armR: [-0.75 * e, 0, -0.1 - 0.25 * e], elbowL: 0.2 + 0.6 * e, elbowR: 0.2 + 0.6 * e,
          head: [0.1 * e, -0.75 * lead, 0], eyes: [-0.9 * lead, 0] };
    face = t < TB + 0.28 ? 'sorprendida' : 'neutral';
  } else if (t < T_JUMP) {                                 // manos a la cintura, ceja arriba, guiño
    yaw = 0.16; const u = t - T_FACE, bounce = 0.02 * Math.abs(Math.sin((t - 4.0) * 7)) * (t > 4.0 && t < 4.9 ? 1 : 0);
    p = { ...ANIM.hipHands(t), head: [0.05 + 0.05 * Math.sin(u * 5), 0.06, 0.2 * sm(t, T_FACE, T_FACE + 0.3) - 0.3 * sm(t, 4.22, 4.4)], torso: [0.1 * sm(t, T_FACE, T_FACE + 0.35), 0.08 * Math.sin(u * 2.2), 0.05 * Math.sin(u * 2.2)],
          hips: [0, 0, 0.08 * sm(t, T_FACE, T_FACE + 0.4) - 0.16 * sm(t, 4.22, 4.45)], y: bounce, eyes: [0, 0] };
    face = t > 4.28 && t < 4.72 ? 'guino' : 'picara';
  } else if (t < T_PREP) {                                 // salto con anticipación, estirada en el aire y rebote al caer
    yaw = 0.16; p = { ...ANIM.idle(t), ...ANIM.jump(t, T_JUMP, JUMP) };
    face = t < T_JUMP + 0.26 * JUMP.d ? 'picara' : t < T_LAND + 0.25 ? 'risa' : 'feliz';
  } else if (t < T_RUN) {                                  // gira y toma carrera: se echa atrás con una pierna arriba
    yaw = lerp(0.16, PI / 2, sm(t, T_PREP, T_PREP + 0.3)); const w = sm(t, T_PREP + 0.12, T_PREP + 0.42); x = -0.22 * w;
    p = { lean: -0.4 * w, crouch: 0.25 * w, legL: [-1.15 * w, 0, 0], kneeL: 1.6 * w, armL: [1.0 * w, 0, 0.2], armR: [-1.1 * w, 0, -0.2], elbowL: 0.9 * w + 0.15, elbowR: 1.3 * w + 0.15,
          head: [0.12 * w, 0, 0], torso: [0, 0.3 * w, 0], eyes: [0.6, 0] };
    face = 'picara';
  } else {                                                 // sale disparada
    const d = ran(t); x = -0.22 + d; const e = Math.exp(-3 * (t - T_RUN));
    p = { ...ANIM.step(lola, d + SR * 0.25, { swing: 0.95, run: true }), lean: 0.1 * e, head: [-0.05 * e, 0, 0] };
    face = 'risa';
  }
  return { x, yaw, p, face };
}
const lolaX = t => lolaAt(t).x;
const jumpY = t => { const u = (t - T_JUMP) / JUMP.d; return u < 0.26 || u > 0.8 ? 0 : JUMP.h * 4 * ((u - 0.26) / 0.54) * (1 - (u - 0.26) / 0.54); };

// ---------------- vecinos ----------------
const mk = (look, x, z, yaw) => { const c = makeBlocky(look); c.root.position.set(x, 0, z); c.root.rotation.y = yaw; scene.add(c.root); return { c, x, z, yaw }; };
const saluda = mk(LOOKS.vecino(1), -2.45, -1.75, 0.4), charlaA = mk(LOOKS.vecino(2), 2.55, -0.62, 1.0), charlaB = mk(LOOKS.vecino(3), 3.3, -0.55, -1.25), baila = mk(LOOKS.vecino(5), 1.45, -2.3, -0.15);
/** Giro de cabeza para mirar a un punto (limitado para que no parezca un búho). */
const mirar = (v, x, z, max = 1.1) => { let a = Math.atan2(x - v.x, z - v.z) - v.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); return clamp(a, -max, max); };
// radio del que baila: late con la música
const radio = new THREE.Group(); radio.position.set(2.25, 0, -2.45); radio.rotation.y = -0.4; scene.add(radio);
radio.add(rbox(0.5, 0.3, 0.2, 0xff5a7a, { y: 0.17, r: 0.05 })); radio.add(rbox(0.3, 0.04, 0.04, 0x3a3f52, { y: 0.38, r: 0.015 })); for (const s of [-1, 1]) { radio.add(rbox(0.03, 0.1, 0.03, 0x3a3f52, { x: s * 0.15, y: 0.34 })); radio.add(rbox(0.15, 0.15, 0.03, 0x2b1a36, { x: s * 0.13, y: 0.17, z: 0.1, r: 0.07 })); }
const notas = [0, 1, 2].map(i => { const n = rbox(0.09, 0.09, 0.03, toy([0xffd23a, 0x3fa7d6, 0xff5a7a][i], { transparent: true }), { r: 0.03, shadow: false }); scene.add(n); return n; });

function vecinosAt(t, lx) {
  const k = sm(t, 0.35, 0.8) * (1 - sm(t, 3.1, 3.5)), mira = mirar(saluda, lx, ZL);          // saluda mientras Lola pasa y la sigue con la cabeza
  const w = ANIM.wave(t), id = ANIM.hipHands(t), asombro = bell(t, T_JUMP + 0.25, T_LAND + 0.5);
  saluda.c.setFace(asombro > 0.2 ? 'sorprendida' : t > T_RUN + 0.2 ? 'risa' : 'feliz');
  saluda.c.pose(t > T_RUN + 0.5 ? { ...ANIM.cheer(t), head: [-0.1, mira, 0] } : { ...ANIM.mix(id, w, k), head: [0.02 - 0.2 * asombro, mira, k * -0.08], torso: [0, mira * 0.25, k * 0.07], y: 0.03 * asombro });
  // los que charlan: se turnan para hablar; cuando Lola salta la miran, y cuando pasa corriendo giran la cabeza con ella
  const turno = Math.floor(t / 1.7) % 2, ve = Math.max(bell(t, T_JUMP + 0.2, T_PREP + 0.2), sm(t, T_RUN + 0.25, T_RUN + 0.5));
  for (const [v, habla, otro] of [[charlaA, turno === 0, charlaB], [charlaB, turno === 1, charlaA]]) {
    const base = habla && ve < 0.5 ? ANIM.talk(t, v.x) : ANIM.listen(t, v.x), aOtro = mirar(v, otro.x, otro.z, 0.5), aLola = mirar(v, lx, ZL);
    const susto = bell(t, T_RUN + 0.55, T_RUN + 1.5);
    v.c.setFace(ve > 0.5 ? 'sorprendida' : habla ? 'feliz' : 'neutral');
    v.c.pose({ ...base, head: [(base.head?.[0] || 0) - 0.12 * susto, lerp(aOtro * 0.4, aLola, ve), base.head?.[2] || 0], torso: [-0.12 * susto, lerp(0, aLola * 0.3, ve), 0],
               ...(susto > 0.05 ? { armL: [-0.4 * susto, 0, 0.9 * susto], armR: [-0.4 * susto, 0, -0.9 * susto], elbowL: 1.2 * susto, elbowR: 1.2 * susto } : {}), y: 0.05 * bell(t, T_RUN + 0.6, T_RUN + 0.95) });
  }
  baila.c.setFace('risa'); baila.c.pose(ANIM.dance(t, 1));
  const beat = Math.abs(Math.sin(t * 5.6)); radio.scale.set(1 + 0.06 * beat, 1 + 0.1 * beat, 1);
  notas.forEach((n, i) => { const u = ((t * 0.7 + i / 3) % 1); n.position.set(2.25 + 0.25 * Math.sin(t * 3 + i * 2), 0.5 + u * 0.9, -2.45); n.rotation.z = 0.4 * Math.sin(t * 4 + i); n.material.opacity = Math.sin(PI * u); n.scale.setScalar(0.7 + 0.6 * u); });
  for (const v of [saluda, charlaA, charlaB, baila]) v.c.update(t);
}

// ---------------- polvo: al frenar, al caer del salto, al arrancar y en cada zancada ----------------
const polvo = [];
const puff = (t0, x, n = 5, dir = 0, size = 0.13) => { for (let i = 0; i < n; i++) { const m = rbox(1, 1, 1, toy(0xf4efe6, { transparent: true, opacity: 0.9 }), { r: 0.35, shadow: false }); m.visible = false; scene.add(m); polvo.push({ m, t0, x, a: (i / n) * PI * 2 + i, dir, size: size * (0.7 + 0.5 * ((i * 7) % 3) / 2) }); } };
puff(TB - 0.06, 0.12, 5, 1); puff(T_LAND, 0, 7, 0, 0.15); puff(T_RUN, -0.3, 7, -1, 0.17);
for (let i = 0; i < 9; i++) { const ts = T_RUN + 0.16 + i * 0.185; puff(ts, lolaX(ts) - 0.15, 3, -1, 0.1); }
function polvoAt(t) {
  for (const p of polvo) { const u = (t - p.t0) / 0.55; p.m.visible = u > 0 && u < 1; if (!p.m.visible) continue;
    const e = EASE.out(u), s = p.size * Math.sin(PI * Math.min(1, u * 1.6 + 0.25)) * (1 - u * 0.6);
    p.m.position.set(p.x + (Math.cos(p.a) * 0.32 + p.dir * 0.35) * e, 0.05 + 0.2 * e * (0.5 + 0.5 * Math.sin(p.a * 3)), ZL + Math.sin(p.a) * 0.26 * e);
    p.m.scale.setScalar(Math.max(s, 0.001)); p.m.rotation.set(u * 2 + p.a, u * 3, p.a); p.m.material.opacity = 0.9 * (1 - u); }
}

// ---------------- cámara: cinco planos, siempre en movimiento ----------------
const CORTES = [3.12, T_JUMP - 0.02, 6.42, 8.25];
const look = new THREE.Vector3();
function camAt(t) {
  const lx = lolaX(t); let fov = 38;
  if (t < CORTES[0]) {                                     // 1) travelling de costado que la acompaña y se acerca
    const k = sm(t, 0, 3.1); camera.position.set(lolaX(t - 0.12) * 0.82 + 0.55, 1.0 + 0.04 * Math.sin(t * 1.1), 5.5 - 0.9 * k); look.set(lx * 0.95 + 0.2, 0.74, 0.2);
  } else if (t < CORTES[1]) {                              // 2) plano medio: se arrima a la cara pícara
    const k = EASE.out((t - CORTES[0]) / 1.9); fov = 33; camera.position.set(0.75 - 0.35 * k, 0.82 + 0.03 * k, 3.05 - 0.55 * k + ZL); look.set(0.02, 0.76 + 0.03 * k, ZL);
  } else if (t < CORTES[2]) {                              // 3) contrapicado para el salto: sube con ella y tiembla al caer
    const u = t - CORTES[1], sh = Math.exp(-9 * Math.max(0, t - T_LAND)) * (t > T_LAND ? 0.035 : 0) * Math.sin((t - T_LAND) * 55); fov = 44;
    camera.position.set(1.35 - 0.35 * sm(t, CORTES[1], CORTES[2]), 0.32 + sh, 3.2 + ZL - 0.25 * u * 0.3); look.set(0, 0.72 + 0.45 * jumpY(t) + sh, ZL);
  } else if (t < CORTES[3]) {                              // 4) de costado: panea con la carrera hasta que se le escapa
    const k = sm(t, CORTES[2], CORTES[3]); camera.position.set(0.9 + 1.5 * k, 0.9, 5.3 - 0.4 * k); look.set(lerp(lx, lx * 0.8, sm(t, T_RUN, CORTES[3])) + 0.2, 0.72, 0.2);
  } else {                                                 // 5) desde atrás: Lola se aleja por la vereda y los vecinos la miran irse
    const k = sm(t, CORTES[3], 10.2); fov = 38; camera.position.set(10.6 - 0.5 * k, 0.8 + 0.1 * k, 3.5); look.set(lolaX(t - 0.05), 0.62 + 0.1 * k, ZL);
  }
  if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  camera.lookAt(look); camera.updateMatrixWorld();
}

// ---------------- cuadro a cuadro ----------------
function paso(t) {
  const L = lolaAt(t);
  lola.root.position.set(L.x, 0, ZL); lola.root.rotation.y = L.yaw; lola.setFace(L.face); lola.pose(L.p); lola.update(t);
  vecinosAt(t, L.x);
  return L;
}
let ultimo = null;
window.DURATION = 10;
window.CORTES = CORTES;
window.renderFrame = t => {
  // los resortes y las coletas tienen memoria: si el cuadro no es el siguiente al anterior, se recorre lo que falta
  if (ultimo === null || t < ultimo - 1e-6 || t - ultimo > 1.5 / FPS) { const desde = Math.max(0, t - 2.0); ultimo = null; for (let tt = desde; tt < t - 1e-6; tt += 1 / FPS) paso(tt); }
  const L = paso(t); ultimo = t;
  esc.update(t); esc.follow(V(clamp(L.x, -6, 9), 0, 0)); polvoAt(t); camAt(t);
  renderer.render(scene, camera);
};
window.renderFrame(0); window.ready = true;
