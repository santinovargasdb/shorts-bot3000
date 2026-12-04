// Episodio (Historia en 60 Segundos): el Gran Incendio de Chicago y la vaca inocente.
//
// LISTA DE TOMAS (una cada 1,5-2 s; G = general, C = primer plano, D = detalle, CP = contrapicado)
//  A1 CALLEJÓN + GRANERO, la vaca con el cartel y la gente señalándola (0-7,2 s)
//   0,0  G   la vaca al centro con cara de "yo no fui", dos vecinos y uno arriba de un cajón la señalan, cielo anaranjado
//   1,4  C   la cara de la vaca (gota de sudor, ojos que se escapan)             "vaca"
//   2,9  CP  el vecino de la izquierda, el dedo en alto
//   3,75 C   la vaca con aureola de inocente                                      "inocente"
//   4,9  G   le cuelgan el cartel CULPABLE                                        "culpa"
//   5,9  D   el cartel de cerca; después viaje (glide) hacia el granero           "cien años"
//  A2 EL GRANERO DE NOCHE (7,2-11,2)
//   7,2  G   granero con luna y la vaca masticando
//   8,3  D   el farol apoyado sobre el heno
//   9,2  CP  el granero desde abajo                                               "granero"
//  10,0  G   el granero con "?" y una llamita chica en la ventana del altillo     "nadie sabe cómo"
//  B CALLES DE MADERA (11,2-22,6)
//  11,2  G   la calle de casas de madera, cielo anaranjado
//  12,4  C   un vecino se seca el sudor mirando al cielo
//  13,4  CP  el cielo y una nube que pasa sin llover                              "no llovía desde julio"
//  14,7  C   una vecina golpea la pared de tablas (toc, toc, toc)                 "dos tercios de madera"
//  15,9  G   las casas de punta a punta
//  17,2  G   la primera llama en un techo                                         "las llamas"
//  18,1  C   la llama salta a la casa de al lado                                  "saltan"
//  19,4  CP  llamas inclinadas por el viento, la gente corre                      "empujadas"
//  20,8  G   todas las casas ardiendo                                             "casi dos días"
//  21,9  D   el reloj de la esquina girando como loco
//  C RUINAS (22,6-29,8)
//  22,6  G   los vecinos entre las ruinas, velitas en el piso                     "trescientas"
//  23,7  C   cara de pena del vecino
//  24,5  G   gente que pasa con bultos al fondo                                   "cien mil sin casa"
//  25,6  C   la vecina con su bulto
//  26,6  G   se dan vuelta, buscan a quién echarle la culpa                       "lo más raro"
//  28,5  C   el de la gorra, enojado                                              "alguien tenía que"
//  29,1  C   el vecino apunta a cámara                                            "culpable"
//  D REDACCIÓN (29,8-34,0)
//  29,8  G   el periodista escribiendo, la prensa al fondo
//  30,6  D   el dibujo de la vaca que patea el farol                              "una vaca pateó un farol"
//  31,6  C   el periodista con sonrisa pícara
//  32,3  G   la prensa tira diarios, vuelan                                       "se hace famosa"
//  33,4  C   el canillita gritando el diario
//  E DORMITORIO (34,0-36,2)
//  34,0  G   la pareja durmiendo sentada en la cama, Z que suben                  "dormía"
//  35,0  C   ella durmiendo
//  A3 CALLEJÓN, ahora la acusada es ella (36,2-39,2)
//  36,2  G   como el cuadro 0, pero la que está al medio es la señora de la casa  "la acusación cae"
//  37,3  CP  el vecino señalándola
//  38,4  C   su cara, asustada                                                    "inmigrante irlandesa"
//  D2 REDACCIÓN, años después (39,2-45,9)
//  39,2  D   el dibujo de la vaca (silencio del impacto)
//  39,9  G   el periodista de pelo gris, avergonzado                              "años después"
//  41,0  C   su cara                                                              "el periodista"
//  42,5  G   se para, abre las manos                                              "admite la verdad"
//  43,4  D   sello INVENTADO sobre el dibujo                                      "se la inventó"
//  44,3  G   intenta borrar el dibujo y la vaca sigue ahí                         "ya no se borra"
//  45,0  G   siguen volando diarios con la vaca
//  F CONCEJO, 1997 (45,9-52,4)
//  45,9  G   el concejo, el escritorio largo y los tres concejales
//  47,0  C   concejal levanta la mano
//  48,2  D   el martillo golpea                                                   "inocente"
//  48,9  C   la vaca con el cartel que pasa a INOCENTE
//  49,6  G   la señora y la vaca, juntas                                          "su dueña"
//  50,8  G   cuadro final igual al 0, pero festejando                             "más de un siglo"
//
// Tiempos de out/chicago/timing.json. Todo caricaturesco; el fuego, suave y sin gente herida.
// Todas las partículas con tamaño ABSOLUTO (geometría del tamaño real).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, lamp } from '/lib/decor.js';
import { gradientTex } from '/lib/kit.js';

const SK = {
  dusk: [[0, '#3d2a5e'], [0.42, '#d4584a'], [1, '#ffb86b']],
  calm: [[0, '#2b3566'], [0.5, '#6a6fae'], [1, '#f0b98a']],
  ruin: [[0, '#5d5566'], [0.5, '#b58a7a'], [1, '#e8b98a']],
  room: [[0, '#3a3350'], [1, '#3a3350']],
};
const k = await setup('chicago', { sky: SK.dusk });
const { scene, c, at, END, sfx, tag, BIG, plane, stroke, poly, sign, glyph, glyphAt } = k;
const skies = Object.fromEntries(Object.entries(SK).map(([n, v]) => [n, gradientTex(v)]));
const BX = 40, CX = 80, DX = 120, EX = 160, FX = 200;       // A (granero) está en x = 0

// ---------- tiempos (palabras) ----------
const vacaT = at('vaca', 0), inocT = at('inocente', c[1]), culpaT = at('culpa', c[1]), cienT = at('cien', c[1]);
const domT = at('domingo', c[2]), granT = at('granero', c[2]), nadieT = at('nadie', c[2]);
const llovT = at('llov', c[3]), julioT = at('julio', c[3]), tercT = at('tercios', c[3]), madT = at('madera', c[3]);
const llamT = at('llamas', c[4]), saltT = at('saltan', c[4]), empT = at('empujadas', c[4]);
const ardeT = at('arde', c[5]), diasT = at('dias', c[5]), muerT = at('mueren', c[5]), trescT = at('trescientas', c[5]), cienmT = at('cien', c[5]), casaT = at('casa', c[5] + 4);
const raroT = at('raro', c[6]), alguienT = at('alguien', c[6]), culpableT = at('culpable', c[6]);
const diarioT = at('diario', c[7]), farolT = at('farol', c[7]), famosaT = at('famosa', c[7]);
const famT = at('familia', c[8]), dormT = at('dormia', c[8]), inmT = at('inmigrante', c[8]), irlT = at('irlandesa', c[8]);
const aniosT = at('anos', c[9]), periT = at('periodista', c[9]), admiteT = at('admite', c[9]), invT = at('invento', c[9]);
const leyT = at('leyenda', c[10]), borraT = at('borra', c[10]);
const concT = at('concejo', c[11]), declT = at('declara', c[11]), inoc2T = at('inocente', c[11]), vaca2T = at('vaca', c[11]), duenaT = at('duena', c[11]), siglT = at('siglo', c[11]);
const T_A2 = c[2], T_B = c[3], T_C = at('mueren', c[5]) - 0.0, T_D = c[7], T_E = c[8], T_A3 = at('y', c[8] + 0.5) - 0.02, T_D2 = c[9], T_F = c[11];

const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const shade = (hex, kk) => { const col = new THREE.Color(hex).multiplyScalar(kk); return `#${col.getHexString()}`; };
const mk = o => { const t = makeToon(o); scene.add(t.root); return t; };
const Pz = (toon, o, t, kk) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, 0.4 + kk * 0.7), ...o }, t, kk)); };
const disc = (parent, r, color, x, y, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), color.isMaterial ? color : basic(color)); m.position.set(x, y, z); parent.add(m); return m; };

// =====================================================================================
// FUEGO caricaturesco y suave (gotas de llama que respiran), humo y brasas chicas
// =====================================================================================
const FL = [];
const FLAME = [[0, 0], [0.22, 0.05], [0.3, 0.3], [0.2, 0.55], [0.1, 0.9], [0, 1.25], [-0.08, 0.85], [-0.22, 0.6], [-0.3, 0.3], [-0.22, 0.05]];
function flame(x, y, z, s, seed, on, off, grow = 0.6) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  poly(g, FLAME, 0xff7a2a, 0.035);
  const mid = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(FLAME.map(p => new THREE.Vector2(p[0] * 0.66, p[1] * 0.78 + 0.03)))), basic(0xffb02e)); mid.position.z = 0.02; g.add(mid);
  const core = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(FLAME.map(p => new THREE.Vector2(p[0] * 0.36, p[1] * 0.5 + 0.04)))), basic(0xffe066)); core.position.z = 0.03; g.add(core);
  g.visible = false; FL.push({ g, s, seed, on, off, grow, lean: 0 }); return FL[FL.length - 1];
}
function poseFlames(t) {
  for (const f of FL) {
    const u = back(lin(t, f.on, f.on + f.grow)) * (1 - prog(t, f.off - 0.3, f.off));
    f.g.visible = u > 0.02; if (!f.g.visible) continue;
    f.g.scale.set(f.s * u * (1 + 0.06 * Math.sin(t * 7 + f.seed)), f.s * u * (1 + 0.13 * Math.sin(t * 9.3 + f.seed * 2)), 1);
    f.g.rotation.z = f.lean + 0.07 * Math.sin(t * 5 + f.seed * 1.7);
  }
}
const embers = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), basic(i % 2 ? 0xffb02e : 0xff7a2a)); m.visible = false; scene.add(m); return m; });
function poseEmbers(t, cx, t0, t1, wind) {
  embers.forEach((m, i) => {
    const on = t >= t0 && t < t1, u = ((t * 0.45 + i / embers.length) % 1 + 1) % 1;
    m.visible = on; if (!on) return;
    m.position.set(cx + lerp(-3.5, 3.5, (i * 0.37) % 1) - wind * u * 3.2, 1.8 + u * 3.6 + 0.2 * Math.sin(t * 4 + i), -1.2 + 2.8 * ((i * 0.61) % 1));
    m.scale.setScalar(1 - 0.7 * u);
  });
}
const smokes = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), new THREE.MeshBasicMaterial({ color: 0x4a3f4a, transparent: true })); m.visible = false; scene.add(m); return m; });
function poseSmoke(t, list, t0, t1) {
  smokes.forEach((m, i) => {
    const on = t >= t0 && t < t1 && list[i], u = ((t * 0.3 + i / smokes.length) % 1 + 1) % 1;
    m.visible = !!on; if (!on) return;
    const [x, y, z] = list[i]; m.position.set(x + 0.5 * u * Math.sin(i + t), y + 1.8 * u, z); m.scale.setScalar(0.7 + 1.1 * u); m.material.opacity = 0.55 * (1 - u);
  });
}

// =====================================================================================
// LA VACA (caricaturesca, con cara de "yo no fui")
// =====================================================================================
function makeCow() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const WH = flat(0xfbfbf6), BK = flat(0x2b2f3a), PK = flat(0xf0a3a8), HORN = flat(0xe9d9a6);
  const torso = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.72, 8, 22), WH), 0.026); torso.rotation.x = PI / 2; torso.position.set(0, 0.85, 0); body.add(torso);
  for (const [s, dy, z, rz, ry] of [[1, 0.12, 0.2, 0.16, 0.2], [-1, 0.08, -0.25, 0.18, 0.17], [1, -0.14, -0.28, 0.13, 0.13], [-1, 0.16, 0.25, 0.13, 0.15]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), BK); m.scale.set(0.05, ry, rz); m.position.set(s * Math.sqrt(Math.max(0.42 * 0.42 - dy * dy, 0.01)) * 0.98, 0.85 + dy, z); body.add(m);
  }
  { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), BK); m.scale.set(0.2, 0.05, 0.17); m.position.set(0.05, 0.85 + 0.415, -0.1); body.add(m); }
  for (const [x, z] of [[-0.2, 0.45], [0.2, 0.45], [-0.2, -0.45], [0.2, -0.45]]) {
    const leg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.5, 12), WH), 0.016); leg.position.set(x, 0.27, z); body.add(leg);
    const hoof = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.085, 0.1, 12), BK), 0.012); hoof.position.set(x, 0.05, z); body.add(hoof);
  }
  const tail = new THREE.Group(); tail.position.set(0, 1.05, -0.8); body.add(tail);
  { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), INK); r.position.y = -0.25; tail.add(r); const tf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), BK), 0.01); tf.position.y = -0.52; tail.add(tf); }
  const head = new THREE.Group(); head.position.set(0, 1.12, 0.8); body.add(head);
  head.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 26, 18), WH), 0.026));
  const snout = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), PK), 0.02); snout.scale.set(1.25, 0.85, 1); snout.position.set(0, -0.1, 0.24); head.add(snout);
  for (const s of [-1, 1]) {
    const nos = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), BK); nos.position.set(s * 0.075, -0.07, 0.405); head.add(nos);
    const ear = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), WH), 0.016); ear.scale.set(0.55, 0.8, 1.2); ear.position.set(s * 0.33, 0.1, -0.02); ear.rotation.z = -s * 0.4; head.add(ear);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), PK); inner.scale.set(0.5, 0.8, 1); inner.position.set(s * 0.355, 0.1, 0.0); head.add(inner);
    const horn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.17, 10), HORN), 0.012); horn.position.set(s * 0.17, 0.32, -0.04); horn.rotation.z = -s * 0.45; head.add(horn);
  }
  const eyes = [-1, 1].map(s => {
    const e = new THREE.Group(); e.position.set(s * 0.15, 0.1, 0.24); head.add(e);
    const w = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), flat(0xffffff)), 0.012); w.scale.set(1, 1.1, 0.5); e.add(w);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), BK); p.position.z = 0.04; e.add(p);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.02), INK); brow.position.set(0, 0.14, 0.04); e.add(brow);
    return { e, p, brow, s };
  });
  const mouthS = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 14, PI), INK); mouthS.rotation.z = PI; mouthS.position.set(0, -0.15, 0.4); head.add(mouthS);
  const mouthF = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 6, 14, PI), INK); mouthF.position.set(0, -0.2, 0.4); head.add(mouthF);
  const mouthO = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), INK); mouthO.scale.set(1, 1.2, 0.4); mouthO.position.set(0, -0.19, 0.405); head.add(mouthO);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 24), basic(0xffd23a)); halo.position.set(0, 0.5, 0); halo.rotation.x = PI / 2 - 0.35; head.add(halo);
  const drop = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), flat(0x7cc4f0)), 0.01); drop.scale.y = 1.4; head.add(drop);
  const sg = new THREE.Group(); sg.position.set(0, 0.7, 1.02); body.add(sg);
  const signC = sign('CULPABLE', 1.0, 0.4, { bg: '#d63c3c', fg: '#ffffff' }); sg.add(signC);
  const signI = sign('INOCENTE', 1.0, 0.4, { bg: '#59c36a', fg: '#ffffff' }); sg.add(signI);
  for (const s of [-1, 1]) { const rope = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.55, 0.02), INK); rope.position.set(s * 0.36, 0.38, -0.05); rope.rotation.z = -s * 0.5; sg.add(rope); }
  return {
    root,
    pose({ x = 0, y = 0, z = 0, face = 0, squash = 1, headYaw = 0, tilt = 0, px = 0, py = 0, blink = 0, mood = 'innocent', t = 0, signMode = 'none', signS = 1, haloS = 0, sweat = 0, chew = 0 } = {}) {
      root.position.set(x, y, z); root.rotation.y = face; const sq = Math.max(0.4, squash), inv = 1 / Math.sqrt(sq); root.scale.set(inv, sq, inv);
      head.rotation.set(0.04 * Math.sin(t * 1.7), headYaw, tilt); head.position.y = 1.12 + 0.015 * Math.sin(t * 2.4);
      tail.rotation.z = 0.35 * Math.sin(t * 3.1);
      eyes.forEach(({ e, p, brow, s }) => {
        e.scale.y = Math.max(1 - 0.92 * blink, 0.08); p.position.x = px * 0.04; p.position.y = py * 0.03;
        brow.visible = mood !== 'happy'; brow.rotation.z = -s * (mood === 'sad' ? 0.5 : mood === 'innocent' ? 0.42 : 0.1); brow.position.y = 0.14 + (mood === 'happy' ? 0 : 0.02);
      });
      mouthS.visible = mood === 'happy'; mouthF.visible = mood === 'sad'; mouthO.visible = mood === 'innocent' || mood === 'chew';
      mouthO.scale.y = mood === 'chew' ? 0.6 + 0.8 * Math.abs(Math.sin(t * 7)) : 1.2;
      halo.visible = haloS > 0.02; halo.scale.setScalar(Math.max(haloS, 0.001)); halo.position.y = 0.5 + 0.02 * Math.sin(t * 3);
      drop.visible = sweat > 0.02; if (drop.visible) { const u = (t * 1.2) % 1; drop.position.set(0.31 - 0.02 * u, 0.28 - 0.5 * u * u, 0.12); drop.scale.set(sweat, 1.4 * sweat * (1 - 0.4 * u), sweat); }
      signC.visible = signMode === 'culp'; signI.visible = signMode === 'inoc';
      sg.visible = signMode !== 'none'; sg.scale.setScalar(Math.max(signS, 0.001)); sg.rotation.y = -face * 0.8; sg.rotation.z = 0.04 * Math.sin(t * 2.2);
    },
  };
}
const cow = makeCow(); scene.add(cow.root);

// =====================================================================================
// A: CALLEJÓN con el GRANERO (x = 0) y la ciudad lejana
// =====================================================================================
surface(scene, tex.cobble({ base: '#a98a5e', line: '#7d6340' }, 14, 9), 44, 30, 0, 0, 0, true);
surface(scene, tex.planks({ base: '#7a5a3a', line: '#4f3a24', seed: 4 }, 22, 1), 44, 1.2, 0, 0.02, -2.9, true);
{ // granero rojo
  const bx = -3.0, bw = 4.4, bh = 2.7, bz = -2.2;
  block(scene, 0xb5473a, bx - bw / 2, bx + bw / 2, 0, bh, bz, bz - 1.6, 0.03);
  surface(scene, tex.planks({ base: '#b5473a', line: '#7a2e26', seed: 3 }, 6, 3), bw, bh, bx, bh / 2, bz + 0.004);
  poly(scene, [[bx - bw / 2 - 0.2, bh], [bx + bw / 2 + 0.2, bh], [bx, bh + 1.5]], 0x5a3b2a, 0.05).position.z = bz + 0.01;
  block(scene, 0x3a2216, bx - 0.8, bx + 0.8, 0, 2.05, bz + 0.05, bz - 0.05, 0.02);
  for (const s of [-1, 1]) { const d = block(scene, 0x9a3a30, bx + s * 0.8 - (s > 0 ? 0 : 0.0), bx + s * 0.8 + s * 0.02, 0, 2.05, bz + 0.1, bz, 0.016); d.visible = false; }
  for (const [a, b] of [[[bx - 1.0, 0.05], [bx - 0.1, 2.05]], [[bx - 0.1, 0.05], [bx - 1.0, 2.05]], [[bx + 0.1, 0.05], [bx + 1.0, 2.05]], [[bx + 1.0, 0.05], [bx + 0.1, 2.05]]]) { const g = new THREE.Group(); g.position.z = bz + 0.06; scene.add(g); stroke(g, [a, b], 0.1, false, 0); }
  const sk = new THREE.Group(); sk.position.z = bz + 0.07; scene.add(sk);
  plane(sk, 0x3a2216, 0.9, 0.7, bx, bh + 0.55, 0); plane(sk, 0xe0b94a, 0.78, 0.58, bx, bh + 0.55, 0.003); stroke(sk, [[bx - 0.45, bh + 0.9], [bx + 0.45, bh + 0.9], [bx + 0.45, bh + 0.2], [bx - 0.45, bh + 0.2]], 0.05, true, 0.004);
}
for (const [x, z, w] of [[-5.5, -0.9, 0.9], [4.6, -1.3, 1.0], [5.8, -0.6, 0.8]]) { block(scene, 0xd9b94a, x - w / 2, x + w / 2, 0, 0.55, z + 0.3, z - 0.3, 0.02); block(scene, 0xe3c75a, x - w / 2 + 0.05, x + w / 2 - 0.05, 0.55, 0.85, z + 0.2, z - 0.2, 0.02); }
for (let i = 0; i < 6; i++) { const x = 1.6 + i * 0.75; block(scene, 0x8a5a33, x - 0.05, x + 0.05, 0, 1.0, -1.6, -1.7, 0.014); }
block(scene, 0x8a5a33, 1.55, 6.0, 0.62, 0.72, -1.6, -1.7, 0.014); block(scene, 0x8a5a33, 1.55, 6.0, 0.28, 0.38, -1.6, -1.7, 0.014);
const crate = new THREE.Group(); scene.add(crate); block(crate, 0x9a6638, -0.4, 0.4, 0, 0.8, 0.4, -0.4, 0.02);
const lantern = new THREE.Group(); lantern.position.set(-1.75, 0, 1.0); scene.add(lantern);
block(lantern, 0x9a6638, -0.3, 0.3, 0, 0.45, 0.25, -0.25, 0.018);
{ const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.26, 12), new THREE.MeshBasicMaterial({ color: 0xffe9a3 })), 0.016); body.position.y = 0.6; lantern.add(body);
  const cap = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.1, 12), flat(0x2b2f3a)), 0.012); cap.position.y = 0.78; lantern.add(cap);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.35, 22), new THREE.MeshBasicMaterial({ color: 0xffe9a3, transparent: true, opacity: 0.25, depthWrite: false })); glow.position.set(0, 0.62, 0.2); lantern.add(glow); lantern.userData.glow = glow; }
const moon = new THREE.Group(); moon.position.set(-6.2, 7.2, -14); scene.add(moon);
disc(moon, 1.0, INK, 0, 0, -0.01); disc(moon, 0.9, 0xfff3c4, 0, 0, 0);
// la ciudad de fondo: siluetas con ventanas, y un resplandor
function skyline(cx, z, xs, col, seed) {
  let x = cx + xs[0];
  for (let i = 0; x < cx + xs[1]; i++) {
    const w = 1.2 + ((i * 7 + seed) % 5) * 0.3, h = 1.6 + ((i * 5 + seed * 3) % 6) * 0.45;
    block(scene, col, x, x + w, 0, h, z, z - 0.6, 0.03);
    for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) plane(scene, 0xffd98a, 0.18, 0.22, x + 0.3 + q * (w - 0.6) * 0.6, 0.6 + r * 0.55, z + 0.01);
    poly(scene, [[x - 0.05, h], [x + w + 0.05, h], [x + w / 2, h + 0.55 + ((i + seed) % 3) * 0.15]], 0x3a2a3a, 0.03).position.z = z + 0.01; x += w + 0.25;
  }
}
skyline(0, -9, [-12, 12], 0x4a3350, 1);
const farA = [[-8.5, 0.15, 1.5], [-5.6, 0.15, 1.2], [-2.8, 0.2, 1.4], [2.8, 0.1, 1.3], [5.6, 0.15, 1.5], [8.5, 0.1, 1.2]].map(([x, y, s], i) => flame(x, 1.2 + y, -8.3, s, i * 1.3 + 1, -1, 7.16, 0.1));
const farA3 = [[-8.5, 0.15, 1.5], [-2.8, 0.2, 1.4], [5.6, 0.15, 1.5]].map(([x, y, s], i) => flame(x, 1.2 + y, -8.3, s, i * 1.7 + 4, T_A3 - 0.01, T_D2, 0.1));
const flameBarn = flame(-3.0, 2.95, -2.05, 0.45, 9, at('nadie', c[2]) + 0.7, T_B, 0.7);
lamp(scene, 3.4, -1.0);
k.birds([[0, 6.0, 3]]);

// =====================================================================================
// B: CALLES DE MADERA (x = 40)
// =====================================================================================
surface(scene, tex.cobble({ base: '#a98a5e', line: '#7d6340' }, 14, 9), 44, 30, BX, 0, 0, true);
surface(scene, tex.planks({ base: '#8f5c33', line: '#5f3b1f', seed: 8 }, 22, 1), 44, 1.5, BX, 0.02, -1.4, true);
skyline(BX, -8, [-12, 12], 0x4a3350, 3);
const HOUSES = [{ cx: BX - 4.8, col: '#b9783f', w: 3.1, h: 2.6 }, { cx: BX - 1.6, col: '#8f6a4a', w: 3.0, h: 2.9 }, { cx: BX + 1.6, col: '#a8794a', w: 3.0, h: 2.7 }, { cx: BX + 4.8, col: '#9a6f45', w: 3.1, h: 2.5 }];
const HZ = -2.4;
HOUSES.forEach((H, i) => {
  const { cx, w, h } = H;
  block(scene, 0x8a6a44, cx - w / 2, cx + w / 2, 0, h, HZ, HZ - 1.2, 0.03);
  surface(scene, tex.planks({ base: H.col, line: shade(H.col, 0.6), seed: 10 + i }, 5, 4), w, h, cx, h / 2, HZ + 0.004);
  poly(scene, [[cx - w / 2 - 0.2, h], [cx + w / 2 + 0.2, h], [cx, h + 1.3]], 0x5a3b2a, 0.05).position.z = HZ + 0.01;
  block(scene, 0x4a3222, cx - 0.35, cx + 0.35, 0, 1.6, HZ + 0.03, HZ - 0.03, 0.016);
  for (const s of [-1, 1]) windowPic(scene, 0.6, 0.8, cx + s * w * 0.3, h * 0.6, HZ + 0.015, { curtain: '#d9a441' });
  block(scene, 0xa0624a, cx + w * 0.28, cx + w * 0.28 + 0.34, h + 0.2, h + 1.0, HZ - 0.1, HZ - 0.5, 0.02);
  const t0 = llamT - 0.5 + 0.7 * Math.abs(i - 1);
  H.fl = [flame(cx - 0.1, h + 0.05, HZ + 0.05, 1.0, i * 2 + 1, t0, 22.9, 0.7), flame(cx - 0.8, h * 0.45, HZ + 0.06, 0.62, i * 2 + 2, t0 + 0.35, 22.9, 0.6), flame(cx + 0.85, h * 0.45, HZ + 0.06, 0.62, i * 2 + 3, t0 + 0.55, 22.9, 0.6), flame(cx + 0.8, h + 0.05, HZ + 0.06, 0.7, i * 2 + 4, t0 + 0.4, 22.9, 0.6)];
  H.fl.forEach(f => { f.lean = i < 2 ? -0.1 : -0.15; });
});
const farB = [[-7, 1.5], [-2, 1.7], [3.4, 1.5], [8.5, 1.6]].map(([x, s], i) => flame(BX + x, 1.3, -8.3, s, i * 1.9 + 6, ardeT - 0.5, 22.9, 0.9));
lamp(scene, BX - 3.2, -0.6);
k.cloud(BX - 3, 6.6, -12, 1.2); k.cloud(BX + 4, 7.6, -12, 1);
const dryCloud = k.cloud(BX - 6, 4.8, -5, 1.0);
{ for (const x of [-6.5, 6.8, 7.7]) block(scene, 0xd9b94a, BX + x - 0.4, BX + x + 0.4, 0, 0.6, -0.4, -1.0, 0.02); }
// el reloj de la esquina
const clock = new THREE.Group(); clock.position.set(BX + 3.7, 0, -0.6); scene.add(clock);
block(clock, 0x2b2f3a, -0.05, 0.05, 0, 2.3, 0.05, -0.05, 0.014);
disc(clock, 0.58, INK, 0, 2.75, 0); disc(clock, 0.52, 0xfdf6e0, 0, 2.75, 0.004);
for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const tk = new THREE.Mesh(new THREE.PlaneGeometry(0.035, i % 3 ? 0.07 : 0.12), INK); tk.position.set(Math.sin(a) * 0.43, 2.75 + Math.cos(a) * 0.43, 0.008); tk.rotation.z = -a; clock.add(tk); }
const hourH = new THREE.Group(), minH = new THREE.Group(); hourH.position.set(0, 2.75, 0.012); minH.position.set(0, 2.75, 0.016); clock.add(hourH, minH);
{ const a = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.28), INK); a.position.y = 0.12; hourH.add(a); const b = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.42), basic(0xd63c3c)); b.position.y = 0.18; minH.add(b); }
const glyphQ = glyph('?', '#ffd23a', 0.7);

// =====================================================================================
// C: RUINAS (x = 80)
// =====================================================================================
surface(scene, tex.cobble({ base: '#8a827c', line: '#5f5852' }, 12, 8), 44, 30, CX, 0, 0, true);
skyline(CX, -9, [-12, 12], 0x3d3040, 5);
for (const [x, w, h] of [[-5.4, 3, 2.2], [-1.7, 3.2, 2.7], [2.3, 3.0, 2.4], [5.6, 2.8, 2.0]]) {
  const bx0 = CX + x; const z = -2.6;
  for (const s of [-1, 1]) block(scene, 0x2f2a2e, bx0 + s * w / 2 - 0.07, bx0 + s * w / 2 + 0.07, 0, h, z + 0.06, z - 0.06, 0.016);
  block(scene, 0x2f2a2e, bx0 - w / 2, bx0 + w / 2, h - 0.1, h + 0.02, z + 0.06, z - 0.06, 0.016);
  block(scene, 0x2f2a2e, bx0 - w / 2, bx0 + w / 2, 0, 0.14, z + 0.06, z - 0.06, 0.016);
  block(scene, 0x8a4a3a, bx0 + w * 0.12, bx0 + w * 0.12 + 0.5, 0, h + 0.5, z - 0.1, z - 0.5, 0.02);
  for (let j = 0; j < 3; j++) plane(scene, 0x4a3f48, 0.1, 0.9, bx0 - w / 2 + 0.7 + j * 0.8, 0.6, z + 0.02);
}
for (const [x, z] of [[-3.5, -0.3], [4.4, -0.7], [-6, 0.3]]) { block(scene, 0x3a3238, CX + x - 0.4, CX + x + 0.4, 0, 0.3, z + 0.3, z - 0.3, 0.02); block(scene, 0x3a3238, CX + x - 0.2, CX + x + 0.5, 0.3, 0.55, z + 0.2, z - 0.2, 0.02); }
const SMK = [[CX - 5.4, 2.4, -3.2], [CX - 1.7, 3.0, -3.2], [CX + 2.4, 2.7, -3.2], [CX + 5.6, 2.3, -3.2], [CX + 0.8, 2.8, -4], [CX - 3.5, 2.6, -4]];
const candles = [-0.55, 0, 0.55].map(dx => { const g = new THREE.Group(); g.position.set(CX + dx, 0, 1.15); scene.add(g);
  block(g, 0xf4f1e8, -0.05, 0.05, 0, 0.26, 0.05, -0.05, 0.012);
  const fl = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(FLAME.map(p => new THREE.Vector2(p[0] * 0.07, p[1] * 0.13)))), basic(0xffb02e)); fl.position.set(0, 0.27, 0.05); g.add(fl);
  const gl = disc(g, 0.2, new THREE.MeshBasicMaterial({ color: 0xffe9a3, transparent: true, opacity: 0.22, depthWrite: false }), 0, 0.33, 0.04); g.userData.fl = fl; return g; });
const bundles = [0, 1, 2].map(i => { const g = new THREE.Group(); scene.add(g); block(g, [0x8a6bbf, 0xc8553d, 0x4a8a6a][i], -0.17, 0.17, -0.2, 0.12, 0.12, -0.12, 0.016); plane(g, 0xf4f1e8, 0.34, 0.03, 0, 0, 0.125); return g; });

// =====================================================================================
// D: REDACCIÓN del diario (x = 120)
// =====================================================================================
surface(scene, tex.stripes({ a: '#d9c9a0', b: '#cdb98a', dot: '#b39e6a', n: 6 }, 20, 5.5), 44, 12, DX, 6, -2.2);
surface(scene, tex.planks({ base: '#8f5c33', line: '#5f3b1f' }, 40, 1), 44, 1.05, DX, 0.525, -2.19); plane(scene, INK, 44, 0.07, DX, 1.07, -2.18);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527', seed: 5 }, 10, 7), 44, 30, DX, 0.001, 0, true);
windowPic(scene, 1.0, 1.4, DX - 2.6, 2.7, -2.17, { sky: '#e8905a' }); windowPic(scene, 1.0, 1.4, DX + 4.4, 2.7, -2.17, { sky: '#e8905a' });
const frameD = new THREE.Group(); frameD.position.set(DX + 1.0, 2.1, -2.15); scene.add(frameD);
plane(frameD, INK, 1.7, 1.25, 0, 0, 0); plane(frameD, 0x8a5a33, 1.6, 1.15, 0, 0, 0.003);
picture(frameD, 1.4, 0.95, 0, 0, 0.006, (g, W, H) => {
  g.fillStyle = '#f3ecd6'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9c9a0'; g.fillRect(0, H * 0.72, W, H * 0.28);
  g.lineJoin = 'round'; g.strokeStyle = '#1e1428'; g.lineWidth = 5;
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(W * 0.42, H * 0.55, W * 0.2, H * 0.16, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(W * 0.62, H * 0.45, W * 0.08, H * 0.1, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2b2f3a'; g.beginPath(); g.ellipse(W * 0.38, H * 0.5, W * 0.05, H * 0.06, 0, 0, 7); g.fill();
  for (const x of [0.3, 0.36, 0.5]) { g.fillStyle = '#fff'; g.fillRect(W * x, H * 0.62, W * 0.035, H * 0.16); g.strokeRect(W * x, H * 0.62, W * 0.035, H * 0.16); }
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(W * 0.78, H * 0.38, W * 0.05, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W * 0.64, H * 0.43, 3, 0, 7); g.fill();
  g.strokeStyle = '#ff7a2a'; g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.72, H * 0.5); g.lineTo(W * 0.8, H * 0.28); g.stroke();
});
const stampI = sign('INVENTADO', 1.3, 0.4, { bg: '#ffffff', fg: '#d63c3c' }); stampI.position.set(DX + 1.0, 2.1, -2.1); stampI.rotation.z = -0.22; scene.add(stampI);
block(scene, 0x7a4b2a, DX - 1.2, DX + 0.4, 0, 0.8, 0.45, -0.45, 0.022); block(scene, 0x9a6638, DX - 1.28, DX + 0.48, 0.8, 0.88, 0.52, -0.52, 0.02);
plane(scene, 0xf3ecd6, 0.5, 0.4, DX - 0.25, 0.892, 0.1, true);
block(scene, 0x23262d, DX - 1.05, DX - 0.9, 0.88, 1.0, -0.2, -0.35, 0.012);
{ const lp = new THREE.Group(); lp.position.set(DX - 1.0, 0.88, 0.2); scene.add(lp); block(lp, 0x23262d, -0.04, 0.04, 0, 0.35, 0.04, -0.04, 0.01);
  const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 12, 1, true), flat(0x2f6b4f, { side: THREE.DoubleSide })), 0.012); sh.position.y = 0.42; lp.add(sh); }
const press = new THREE.Group(); press.position.set(DX + 3.0, 0, -1.2); scene.add(press);
block(press, 0x4a505c, -0.9, 0.9, 0, 1.2, 0.6, -0.6, 0.025); block(press, 0x23262d, -0.7, 0.7, 1.2, 1.5, 0.45, -0.45, 0.02);
const gearA = k.wheel(press, -0.35, 0.8, 0.62, 0.28), gearB = k.wheel(press, 0.3, 0.8, 0.62, 0.2);
const flyers = Array.from({ length: 8 }, () => { const m = k.sign('EXTRA', 0.42, 0.3, { bg: '#f3ecd6' }); m.visible = false; scene.add(m); return m; });
const heldPaper = k.sign('EXTRA', 0.42, 0.3, { bg: '#f3ecd6' }); heldPaper.visible = false; scene.add(heldPaper);
for (const [x, y] of [[-3.8, 1.6], [-3.4, 2.1]]) { plane(scene, 0xf3ecd6, 0.5, 0.35, DX + x, y, -2.15); }
block(scene, 0x7a4b2a, DX + 5.6, DX + 6.4, 0, 1.0, -0.6, -1.6, 0.02);

// =====================================================================================
// E: DORMITORIO (x = 160)
// =====================================================================================
surface(scene, tex.stripes({ a: '#e7d7e8', b: '#dcc7de', dot: '#c9a9cc', n: 6 }, 20, 5.5), 44, 12, EX, 6, -2.2);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527', seed: 6 }, 10, 7), 44, 30, EX, 0.001, 0, true);
plane(scene, 0x7a4b2a, 44, 0.9, EX, 0.45, -2.19);
windowPic(scene, 1.0, 1.4, EX - 2.2, 2.4, -2.17, { sky: '#ff9a5a', curtain: '#a83246' }); windowPic(scene, 1.0, 1.4, EX + 2.3, 2.4, -2.17, { sky: '#ff9a5a', curtain: '#a83246' });
block(scene, 0x7a4b2a, EX - 1.45, EX + 1.45, 0.2, 1.7, -0.45, -0.6, 0.022);                // cabecera
block(scene, 0xcfd8e8, EX - 1.35, EX + 1.35, 0.35, 0.65, 0.5, -0.45, 0.02);                 // colchón
const quilt = block(scene, 0x8a6bbf, EX - 1.4, EX + 1.4, 0.35, 0.78, 0.58, 0.26, 0.022);      // acolchado: tapa a los dos de la cintura para abajo
block(scene, 0x7a4b2a, EX - 1.45, EX + 1.45, 0.1, 0.4, 0.65, 0.52, 0.02);
for (const x of [-0.65, 0.6]) block(scene, 0xffffff, EX + x - 0.4, EX + x + 0.4, 0.78, 0.98, -0.24, -0.44, 0.02);
block(scene, 0x7a4b2a, EX + 2.0, EX + 2.6, 0, 0.7, -1.0, -1.6, 0.02);
const zs = [0, 1, 2].map(() => glyph('Z', '#cfe8ff', 0.4));

// =====================================================================================
// F: CONCEJO, 1997 (x = 200)
// =====================================================================================
surface(scene, tex.tiles({ base: '#e8e2d4', line: '#c9c0aa', n: 4 }, 11, 6), 44, 12, FX, 6, -2.2);
surface(scene, tex.planks({ base: '#7a4b2a', line: '#4f3019', seed: 11 }, 40, 1), 44, 1.5, FX, 0.75, -2.19); plane(scene, INK, 44, 0.07, FX, 1.51, -2.18);
surface(scene, tex.tiles({ base: '#8f99a5', line: '#6c7682', n: 3 }, 14, 10), 44, 30, FX, 0.001, 0, true);
picture(scene, 3.4, 2.1, FX + 1.9, 3.1, -2.17, (g, W, H) => {
  g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(W * 0.3, H * 0.2, W * 0.12, H * 0.05, 0, 0, 7); g.fill();
  g.lineJoin = 'round'; g.strokeStyle = '#1e1428'; g.lineWidth = 5;
  [[0.05, 0.5, 0.14, 0.5], [0.2, 0.3, 0.12, 0.7], [0.34, 0.45, 0.14, 0.55], [0.5, 0.18, 0.13, 0.82], [0.66, 0.4, 0.12, 0.6], [0.8, 0.28, 0.15, 0.72]].forEach(([x, y, w, h], i) => {
    g.fillStyle = ['#5d7a98', '#7a93ad', '#4a6684'][i % 3]; g.fillRect(W * x, H * y, W * w, H * h); g.strokeRect(W * x, H * y, W * w, H * h);
    g.fillStyle = '#d6ecf7'; for (let r = 0; r < 6; r++) for (let q = 0; q < 2; q++) g.fillRect(W * (x + 0.02 + q * w * 0.45), H * (y + 0.04 + r * (h - 0.06) / 6.5), W * w * 0.3, H * 0.025);
  });
  g.lineWidth = 12; g.strokeRect(0, 0, W, H);
}, 384);
picture(scene, 1.7, 1.1, FX - 2.4, 3.0, -2.17, (g, W, H) => {         // bandera de la ciudad: franjas celestes y cuatro estrellas rojas
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = '#7fc1e8'; g.fillRect(0, H * 0.16, W, H * 0.16); g.fillRect(0, H * 0.68, W, H * 0.16);
  g.fillStyle = '#d63c3c'; for (let s = 0; s < 4; s++) { g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 - PI / 2, r = i % 2 ? H * 0.05 : H * 0.11; g.lineTo(W * (0.2 + s * 0.2) + Math.cos(a) * r, H * 0.5 + Math.sin(a) * r); } g.closePath(); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H);
});
const concSign = sign('CONCEJO', 1.4, 0.34, { bg: '#2f4a8a', fg: '#ffffff' }); concSign.position.set(FX - 0.3, 2.45, -2.15); scene.add(concSign);
block(scene, 0x7a4b2a, FX - 2.4, FX + 2.4, 0, 0.82, -0.45, -0.9, 0.025); block(scene, 0x9a6638, FX - 2.5, FX + 2.5, 0.82, 0.89, -0.4, -0.95, 0.02);
const gavel = new THREE.Group(); scene.add(gavel); block(gavel, 0x4a2f1a, -0.14, 0.14, 0, 0.12, 0.06, -0.06, 0.012); block(gavel, 0x4a2f1a, -0.02, 0.02, -0.28, 0, 0.02, -0.02, 0.008);
block(scene, 0x4a2f1a, FX + 0.35, FX + 0.75, 0.89, 0.94, -0.5, -0.8, 0.01);
const ribbons = [0, 1, 2].map(() => glyph('✦', '#ffd23a', 0.35));

// ---------- personajes ----------
const a1 = mk({ shirt: 0x6a8fd0, hair: 0x23262d, hat: { type: 'bowler', color: 0x4a3222 }, mustache: true, detail: ['buttons', 'collar'] });
const a2 = mk({ shirt: 0x8a6bbf, hair: 0x6b4a2a, detail: ['apron'], trim: 0xf4f1e8 });
const a3 = mk({ shirt: 0xc8553d, hair: 0xc98a3a, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['belt'] });
const cath = mk({ shirt: 0x3f8f5a, hair: 0x9a5a2a, detail: ['apron'], trim: 0xf4f1e8 });
const pat = mk({ shirt: 0x8f5c33, hair: 0x23262d, mustache: true, detail: ['buttons'] });
const rep1 = mk({ shirt: 0x2f6b4f, hair: 0x2b2118, detail: ['collar', 'tie', 'buttons'] });
const rep2 = mk({ shirt: 0x3a3f4d, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'tie', 'buttons'] });
const boy = mk({ shirt: 0xc8443a, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xd9c9a0, band: 0x2f4a8a }, detail: ['buttons'] });
const cn1 = mk({ shirt: 0x2f4a8a, hair: 0x23262d, detail: ['collar', 'tie', 'buttons'] });
const cn2 = mk({ shirt: 0xf4f1e8, hair: 0xe0b050, detail: ['collar', 'tie'] });
const cn3 = mk({ shirt: 0x5d6772, hair: 0x6b4a2a, mustache: true, detail: ['collar', 'tie', 'buttons'] });
const ALLT = [a1, a2, a3, cath, pat, rep1, rep2, boy, cn1, cn2, cn3];
k.walker({ toon: { shirt: 0xb5654a, hair: 0x23262d, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['buttons'] }, cx: BX, z: -3.3, speed: 0.8, off: 3, dir: 1, pose: t => t > llamT ? { mood: 'worried' } : {} });
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0xc98a3a, detail: ['collar'] }, cx: BX, z: -3.7, speed: 0.7, off: 9, dir: -1, pose: t => t > llamT ? { mood: 'worried' } : {} });
k.walker({ toon: { shirt: 0x4a8a6a, hair: 0x23262d, detail: ['apron'], trim: 0xffffff }, cx: CX, z: -3.8, speed: 0.55, off: 2, dir: -1, pose: () => ({ mood: 'worried' }) });
k.walker({ toon: { shirt: 0xd9b23a, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['belt'] }, cx: CX, z: -3.5, speed: 0.6, off: 8, dir: -1, pose: () => ({ mood: 'worried' }) });

// ---------- poses por lugar ----------
const sceneAt = t => t < T_A2 ? 'A1' : t < T_B ? 'A2' : t < T_C ? 'B' : t < T_D ? 'C' : t < T_E ? 'D' : t < T_A3 ? 'E' : t < T_D2 ? 'A3' : t < T_F ? 'D2' : 'F';
const jab = (t, kk) => 0.07 * Math.sin(t * 7 + kk);

function poseAcusadores(t, tx, tz) {       // a1 a la izquierda, a2 a la derecha, a3 arriba del cajón: todos señalan a (tx, tz)
  const x1 = tx - 0.9, x2 = tx + 0.9, ang = back(lin(t, 0.0, 0.4));
  Pz(a1, { x: x1, z: tz - 0.4, face: 0.7, squash: breathe(t), look: V(tx - 0.4, 1.2, 2.8), handR: V(x1 + 0.62 + jab(t, 0), 1.2 + 0.06 * Math.sin(t * 6), tz + 0.1), wR: 1, handL: V(x1 - 0.3, 0.85, tz - 0.3), wL: 1, mood: 'angry' }, t, 0);
  Pz(a2, { x: x2, z: tz - 0.4, face: -0.7, squash: breathe(t, 1), look: V(tx + 0.4, 1.2, 2.8), handL: V(x2 - 0.62 - jab(t, 1.5), 1.2 + 0.06 * Math.sin(t * 6.4 + 1), tz + 0.1), wL: 1, handR: V(x2 + 0.3, 0.85, tz - 0.3), wR: 1, mood: 'angry' }, t, 1);
  crate.position.set(tx + 0.05, 0, tz - 1.4);
  Pz(a3, { x: tx + 0.05, y: 0.8, z: tz - 1.4, face: 0.1, squash: breathe(t, 2), look: V(tx, 1.4, 3), handR: V(tx + 0.45 + jab(t, 3), 2.15, tz - 1.0), wR: 1, handL: V(tx - 0.3, 1.7, tz - 1.2), wL: 1, mood: 'angry' }, t, 2);
}
function poseA1(t) {
  const run = prog(t, 6.1, T_A2), cx = lerp(0.1, -2.8, run), cz = lerp(0.45, 0.45, run), shifty = t < inocT - 0.1 ? Math.sin(t * 5) : 0.9 * Math.sin(t * 1.2);
  cow.root.visible = true;
  cow.pose({ x: cx, z: cz, face: lerp(0.45, -1.2, prog(t, 6.0, 6.3)) + 0.0, y: hop(t, vacaT - 0.15, 0.08, 0.3) + (run > 0 && run < 1 ? 0.09 * Math.abs(Math.sin(t * 15)) : 0), squash: breathe(t) * settle(t, vacaT + 0.1, 0.06), headYaw: -0.35, t, blink: blinkAt(t, 0.9), px: t < inocT - 0.1 ? shifty : 0.9, py: t < inocT - 0.1 ? 0.3 : 0.9,
    mood: t < cienT ? 'innocent' : 'sad', signMode: t >= culpaT - 0.2 ? 'culp' : 'none', signS: popIn(t, culpaT - 0.2, 99), haloS: back(lin(t, inocT - 0.1, inocT + 0.3)) * (1 - prog(t, culpaT - 0.3, culpaT)), sweat: t > 0.2 ? 1 : 0 });
  poseAcusadores(t, 0.1, 0.45);
}
function poseA2(t) {
  cow.root.visible = true;
  cow.pose({ x: -2.8, z: 0.45, face: 0.35, squash: breathe(t), headYaw: -0.2, t, blink: blinkAt(t, 0.5), px: 0.6, py: 0, mood: 'chew' });
  crate.position.set(-20, 0, 0);
}
function poseA3(t) {
  const cx = 0.1, cz = 0.45;
  crate.position.set(cx + 0.05, 0, cz - 1.4);
  poseAcusadores(t, cx, cz);
  const scared = back(lin(t, T_A3 + 0.15, T_A3 + 0.5));
  Pz(cath, { x: cx, z: cz, face: 0.1, squash: breathe(t, 3) * settle(t, T_A3 + 0.3, 0.1), y: hop(t, T_A3 + 0.2, 0.15), look: V(cx, 1.4, 3), handL: V(cx - 0.3, 1.38, cz + 0.32), wL: scared, handR: V(cx + 0.3, 1.38, cz + 0.32), wR: scared, tilt: 0.08 * Math.sin(t * 9) * scared, ...moodAt(t, [[0, 'neutral'], [T_A3 + 0.25, 'worried']]) }, t, 3);
}
function poseB(t) {
  const fire = t >= llamT;
  if (!fire) {
    // vecino que se seca el sudor mirando al cielo
    Pz(a1, { x: BX - 0.6, z: 0.3, face: 0.3, squash: breathe(t), look: V(BX - 0.2, 3.6, 3), handR: V(BX - 0.6 + 0.14, 1.62 + 0.02 * Math.sin(t * 9), 0.55), wR: 1, handL: V(BX - 0.95, 0.85, 0.3), wL: 1, tilt: -0.1, ...moodAt(t, [[0, 'worried'], [llamT - 0.5, 'surprised']]) }, t, 0);
    // vecina que golpea la pared de tablas
    const kn = Math.max(0, Math.sin((t - 14.6) * 11)) * win(t, 14.6, 16.8, 0.15);
    Pz(a2, { x: BX + 1.5, z: -1.6, face: 0.4, squash: breathe(t, 1), look: V(BX + 1.9, 1.3, 2.6), handR: V(BX + 1.5 + 0.35, 1.2, -1.95 + 0.12 * (1 - kn)), wR: 1, handL: V(BX + 1.2, 0.9, -1.4), wL: 1, mood: 'neutral', lean: 0.05 * kn }, t, 1);
    Pz(a3, { x: BX + 2.8, z: 0.4, face: -0.3, squash: breathe(t, 2), look: V(BX + 2.6, 3.4, 3), handR: V(BX + 2.8 + 0.1, 1.9, 0.4), wR: 1, handL: V(BX + 2.5, 0.9, 0.3), wL: 1, mood: 'worried', tilt: 0.08 * Math.sin(t * 8) }, t, 2);
  } else {
    [a1, a2, a3].forEach((tn, i) => { const t0 = llamT + 0.5 * i, t1 = t0 + 3.4; if (t < t1 + 0.1) Pz(tn, { ...go(t, t0, t1, BX + 7.5, BX - 7.5, 0.8), z: -0.7 + 0.3 * i, mood: 'surprised' }, t, i); else tn.root.visible = false; if (t < t0 - 0.1) tn.root.visible = false; });
  }
  crate.position.set(-20, 0, 0);
  // nube seca que pasa sin llover
  dryCloud.position.x = BX - 2.5 + (t - 12.0) * 0.5; dryCloud.position.y = 4.8 + 0.1 * Math.sin(t); dryCloud.visible = t < llamT;
  // reloj: dos días a toda velocidad
  const cl = Math.max(0, t - ardeT + 0.2);
  hourH.rotation.z = -cl * 6; minH.rotation.z = -cl * 70;
  poseEmbers(t, BX, llamT, T_C + 0.3, 0.8);
  poseSmoke(t, [[BX - 4.8, 4.2, -2.4], [BX - 1.6, 4.5, -2.4], [BX + 1.6, 4.3, -2.4], [BX + 4.8, 4.1, -2.4]], llamT + 0.8, T_C + 0.3);
}
function poseC(t) {
  const P = [CX - 0.95, CX + 0.1, CX + 1.05];
  const look = t >= raroT ? 1 : 0;
  const turn = prog(t, raroT, raroT + 0.4), point = win(t, culpableT - 0.3, culpableT + 3, 0.2);
  Pz(a1, { x: P[0], z: 0.2, face: lerp(0.45, 0.15, turn), squash: breathe(t), look: V(P[0] + 0.5, 1.2, 3), handL: V(P[0] - 0.12, 0.62, 0.35), wL: 1, handR: point > 0.05 ? V(P[0] + 0.1, 1.38, 2.2) : V(P[0] + 0.3, 0.9, 0.3), wR: point > 0.05 ? point : 1, tilt: -0.06, ...moodAt(t, [[0, 'worried'], [raroT, 'sly'], [alguienT, 'angry']]) }, t, 0);
  Pz(a2, { x: P[1], z: 0.5, face: lerp(-0.1, 0.1, turn), squash: breathe(t, 1), look: V(P[1], 1.2, 3), handL: V(P[1] - 0.14, 0.62, 0.55), wL: 1, handR: V(P[1] + 0.3, 0.9, 0.5), wR: 1, tilt: 0.06, ...moodAt(t, [[0, 'worried'], [raroT + 0.2, 'surprised'], [alguienT + 0.2, 'angry']]) }, t, 1);
  Pz(a3, { x: P[2], z: 0.1, face: lerp(-0.45, -0.15, turn), squash: breathe(t, 2), look: V(P[2] - 0.5, 1.2, 3), handR: V(P[2] + 0.14, 0.62, 0.35), wR: 1, handL: V(P[2] - 0.3, 0.9, 0.3), wL: 1, tilt: 0.06, ...moodAt(t, [[0, 'worried'], [raroT + 0.1, 'sly'], [alguienT + 0.4, 'angry']]) }, t, 2);
  bundles.forEach((g, i) => { const tn = [a1, a2, a3][i]; g.visible = true; tn.hand(i === 0 ? 0 : i === 1 ? 0 : 1, tmp); g.position.set(tmp.x, tmp.y - 0.1, tmp.z + 0.05); });
  const cv = win(t, trescT - 0.5, raroT, 0.3);
  candles.forEach((g, i) => { g.visible = cv > 0.02; g.scale.setScalar(Math.max(back(lin(t, trescT - 0.5 + 0.12 * i, trescT - 0.2 + 0.12 * i)) * (1 - prog(t, raroT - 0.3, raroT)), 0.001)); g.userData.fl.scale.set(1 + 0.15 * Math.sin(t * 9 + i), 1 + 0.25 * Math.sin(t * 12 + i * 2), 1); });
  glyphAt(glyphQ, tmp.set(P[1], 1.35, 0.5), 0, 0.55, popIn(t, raroT + 0.5, alguienT + 0.4), 0.1 * Math.sin(t * 6));
  crate.position.set(-20, 0, 0);
  poseSmoke(t, SMK, T_C, T_D);
}
function poseD(t) {
  // el periodista joven escribe; la prensa trabaja
  const write = 0.03 * Math.sin(t * 13), smirk = win(t, farolT - 0.6, T_E, 0.3);
  Pz(rep1, { x: DX - 0.45, z: -0.8, face: 0.3, squash: breathe(t), look: V(DX - 0.25, 1.15, 3), handR: V(DX - 0.1, 0.93 + write, 0.1), wR: 1, handL: V(DX - 0.75, 0.95, 0.0), wL: 1, ...moodAt(t, [[0, 'neutral'], [diarioT + 0.1, 'sly']]) }, t, 0);
  Pz(boy, { x: DX + 1.8, z: 0.7, face: -0.4, squash: breathe(t, 1) * settle(t, famosaT - 0.3, 0.1), y: hop(t, famosaT - 0.2, 0.14), look: V(DX + 1.7, 1.5, 3), handR: V(DX + 2.25, 1.75 + 0.05 * Math.sin(t * 9), 0.7), wR: t > famosaT - 0.6 ? 1 : 0, handL: V(DX + 1.5, 0.95, 0.6), wL: 0.8, mood: t > famosaT - 0.4 ? 'happy' : 'neutral' }, t, 3);
  boy.root.visible = t >= famosaT - 0.8;
  heldPaper.visible = boy.root.visible; boy.hand(1, tmp); heldPaper.position.set(tmp.x, tmp.y + 0.2, tmp.z + 0.05); heldPaper.rotation.z = 0.15;
  gearA.rotation.z = -t * 4; gearB.rotation.z = t * 5;
  flyPapers(t, farolT + 1.1, T_E);
  stampI.visible = false;
}
function flyPapers(t, t0, t1) {
  flyers.forEach((m, i) => {
    const ph = (t - t0) * 0.7 - i / flyers.length, on = t >= t0 && t < t1 && ph >= 0, uu = ((ph % 1) + 1) % 1;
    m.visible = on; if (!on) return;
    m.position.set(DX + 3.0 - 3.6 * uu, 1.6 + 2.2 * Math.sin(uu * PI * 0.9) + 0.3, -0.8 + 3.8 * uu); m.rotation.set(0.5 * Math.sin(t * 5 + i), 0.6 * Math.sin(t * 4 + i * 2), 0.8 * Math.sin(uu * 8 + i)); m.scale.setScalar(1.5);
  });
}
function poseE(t) {
  const br = 1;
  Pz(cath, { x: EX - 0.65, z: -0.15, face: 0.2, squash: breathe(t, 3), look: V(EX - 0.65, 1.0, 3), tilt: 0.14, blink: 1, mood: 'neutral' }, t, 3);
  Pz(pat, { x: EX + 0.6, z: -0.15, face: -0.2, squash: breathe(t, 1), look: V(EX + 0.6, 1.0, 3), tilt: -0.14, blink: 1, mood: 'neutral' }, t, 1);
  zs.forEach((m, i) => { const u = ((t * 0.6 + i / 3) % 1); const base = i % 2 ? pat : cath; base.head.getWorldPosition(tmp); glyphAt(m, tmp, 0.3 + 0.2 * u, 0.5 + 0.7 * u, Math.sin(PI * u) * (0.6 + 0.2 * i), 0.15 * Math.sin(t * 3 + i)); });
}
function poseD2(t) {
  // el periodista de pelo gris: se avergüenza, se para, confiesa, intenta borrar
  const walk = lin(t, invT + 0.1, invT + 0.8), rub = win(t, borraT - 1.0, T_F, 0.2);
  const stand = prog(t, admiteT - 0.2, admiteT + 0.3);
  stampI.visible = t >= invT - 0.2 && t < leyT - 0.05; stampI.scale.setScalar(Math.max(back(lin(t, invT - 0.2, invT + 0.15)), 0.001) * (1 + 0.04 * Math.sin(t * 6)));
  if (walk < 1 || t < invT + 0.1) {
    const x = DX - 0.45;
    Pz(rep2, { x, z: -0.8, face: 0.3, squash: breathe(t, 5), look: V(DX - 0.25, 1.3, 3), handL: V(x - 0.35, 1.0 + 0.1 * stand, 0.3), wL: stand, handR: V(x + 0.4, 0.95 + 0.25 * stand, 0.3), wR: stand, tilt: -0.1 * (1 - stand), lean: -0.05 * (1 - stand), ...moodAt(t, [[0, 'worried'], [admiteT, 'sly'], [invT - 0.2, 'worried']]) }, t, 5);
  }
  if (t >= invT + 0.1) {
    const g = go(t, invT + 0.1, invT + 0.8, DX - 0.45, DX + 0.95, 0.42);
    Pz(rep2, { ...g, z: -1.1, ...(walk >= 1 ? { face: 0.35, look: V(DX + 0.95, 1.3, 3), handR: V(DX + 0.95 + 0.3, 1.85 + 0.1 * Math.sin(t * 11), -1.7), wR: 1, handL: V(DX + 0.95 - 0.3, 1.0, -0.8), wL: 1, lean: 0.08 * Math.sin(t * 11), ...moodAt(t, [[0, 'worried'], [borraT + 0.7, 'surprised']]) } : { mood: 'worried' }) }, t, 5);
  }
  gearA.rotation.z = -t * 4; gearB.rotation.z = t * 5;
  flyPapers(t, borraT - 0.3, T_F);
  rep1.root.visible = false; boy.root.visible = false; heldPaper.visible = false;
}
const CNX = [FX - 0.95, FX, FX + 0.95];
function poseF(t) {
  const vote = back(lin(t, concT + 0.9, concT + 1.2)), bang = win(t, inoc2T - 0.25, inoc2T + 0.2, 0.06);
  const fin = t >= siglT - 0.2;                                           // cuadro final: como el cero, pero festejando
  gavel.visible = !fin; gavel.position.set(FX + 0.55, 1.03 + 0.2 * (1 - bang), -0.65); gavel.rotation.z = -0.2 * (1 - bang);
  if (!fin) {
    [cn1, cn2, cn3].forEach((tn, i) => {
      Pz(tn, { x: CNX[i], z: -1.25, face: [0.25, 0, -0.25][i], squash: breathe(t, i), y: hop(t, declT + 0.1 * i, 0.1), look: V(CNX[i], 1.4, 3), handR: V(CNX[i] + 0.3, 1.9 + 0.05 * Math.sin(t * 9 + i), -1.0), wR: i === 1 ? 0 : vote, handL: i === 1 ? V(CNX[i] - 0.3, 1.9, -1.0) : tmp2.set(CNX[i] - 0.3, 1.1, -0.9), wL: i === 1 ? vote : 0.8, mood: 'neutral' , ...(t > inoc2T ? { mood: 'happy' } : {}) }, t, i);
    });
    cow.root.visible = t >= vaca2T - 0.4;
    cow.pose({ x: FX - 0.1, z: 0.7, face: 0.3, y: hop(t, vaca2T - 0.4, 0.12, 0.4), squash: popIn(t, vaca2T - 0.4, 99) * breathe(t) * settle(t, vaca2T - 0.15, 0.08) + 0.001, headYaw: -0.2, t, blink: blinkAt(t, 0.9), px: 0.6, py: 0.4, mood: 'happy', signMode: 'inoc', signS: popIn(t, inoc2T - 0.1, 99), haloS: 0 });
    if (t >= duenaT - 0.2) { Pz(cath, { x: FX - 1.0, z: 0.6, face: 0.5, squash: breathe(t, 3), look: V(FX - 0.6, 1.3, 3), handR: V(FX - 0.35, 1.0, 0.75), wR: 1, handL: V(FX - 1.3, 0.9, 0.6), wL: 1, mood: 'happy', y: hop(t, duenaT, 0.12) }, t, 3); }
  } else {
    const cheer = Math.sin(t * 9);
    cow.root.visible = true;
    cow.pose({ x: FX + 0.1, z: 0.45, face: 0.5, squash: breathe(t), headYaw: -0.35, t, blink: blinkAt(t, 0.9), px: 0.9, py: 0.9, mood: 'happy', signMode: 'inoc', signS: 1, y: hop(t, siglT, 0.12) });
    Pz(cath, { x: FX - 0.75, z: 0.05, face: 0.7, squash: breathe(t, 3), look: V(FX - 0.2, 1.2, 2.8), handR: V(FX - 0.1, 1.05, 0.5), wR: 1, handL: V(FX - 1.1, 1.9 + 0.06 * cheer, 0.1), wL: 1, mood: 'happy', y: hop(t, siglT + 0.2, 0.1) }, t, 3);
    Pz(cn1, { x: FX + 1.05, z: 0.05, face: -0.7, squash: breathe(t, 0), look: V(FX + 0.5, 1.2, 2.8), handL: V(FX + 0.6, 1.05, 0.5), wL: 1, handR: V(FX + 1.4, 1.9 + 0.06 * Math.sin(t * 9 + 2), 0.1), wR: 1, mood: 'happy', y: hop(t, siglT + 0.3, 0.1) }, t, 0);
    crate.position.set(FX + 0.15, 0, -0.95);
    Pz(cn2, { x: FX + 0.15, y: 0.4, z: -0.95, face: 0.1, squash: breathe(t, 1), look: V(FX + 0.1, 1.4, 3), handR: V(FX + 0.5, 1.95 + 0.07 * Math.sin(t * 8), -0.8), wR: 1, handL: V(FX - 0.2, 1.95 + 0.07 * Math.sin(t * 8 + 2), -0.8), wL: 1, mood: 'happy' }, t, 1);
    cn3.root.visible = false;
  }
  if (!fin) crate.position.set(-20, 0, 0);
  ribbons.forEach((m, i) => { const on = t >= inoc2T + 0.3 && t < inoc2T + 1.8; glyphAt(m, tmp.set(FX + (i - 1) * 0.6, 2.6 + 0.25 * i, 0.4), 0, 0.5 * (t - inoc2T), on ? popIn(t, inoc2T + 0.3 + 0.1 * i, inoc2T + 1.8) : 0, 0.2 * Math.sin(t * 4 + i)); });
}

// ---------- cámara ----------
k.shots([
  // A1
  { t: 0, pos: [0.15, 1.35, 7.6], look: [0.15, 1.15, 0] },
  { t: 1.4, pos: [0.3, 1.2, 6.0], look: [0.25, 1.1, 1.0] },
  { t: c[1], pos: [-0.85, 0.5, 4.0], look: [-0.85, 1.55, 0] },
  { t: 3.75, pos: [0.5, 1.1, 4.2], look: [0.45, 1.15, 1.1] },
  { t: 4.9, pos: [0.2, 1.3, 7.0], look: [0.2, 1.05, 0] },
  { t: 5.9, pos: [0.5, 0.9, 4.3], look: [0.5, 0.85, 1.0] },
  // A2
  { t: T_A2, pos: [-3.0, 1.5, 7.4], look: [-3.0, 1.55, 0], glide: true },
  { t: 8.3, pos: [-2.3, 0.95, 4.8], look: [-2.3, 0.85, 0.8] },
  { t: granT - 0.1, pos: [-3.0, 0.9, 6.2], look: [-3.0, 1.9, -1] },
  { t: nadieT - 0.1, pos: [-3.0, 1.7, 8.4], look: [-3.0, 2.3, -1] },
  // B
  { t: T_B, pos: [BX + 0.2, 1.9, 8.8], look: [BX + 0.2, 1.7, 0], cut: true },
  { t: 12.4, pos: [BX - 0.6, 1.5, 4.4], look: [BX - 0.6, 1.5, 0] },
  { t: llovT - 0.2, pos: [BX - 0.6, 0.9, 3.4], look: [BX - 0.5, 2.3, 0] },
  { t: 14.6, pos: [BX + 1.7, 1.5, 3.6], look: [BX + 1.7, 1.5, -2.5] },
  { t: madT - 0.8, pos: [BX + 1.0, 1.9, 8.2], look: [BX + 1.0, 1.9, 0] },
  { t: llamT - 0.6, pos: [BX + 0.5, 2.3, 8.8], look: [BX + 0.5, 2.5, 0] },
  { t: saltT - 0.1, pos: [BX - 1.4, 2.7, 5.2], look: [BX - 1.4, 3.0, -3] },
  { t: empT - 0.2, pos: [BX + 0.5, 0.9, 6.4], look: [BX + 0.5, 1.9, -1] },
  { t: ardeT - 0.1, pos: [BX, 2.4, 11.8], look: [BX, 2.2, 0] },
  { t: diasT - 0.4, pos: [BX + 3.6, 2.2, 3.8], look: [BX + 3.6, 2.4, -0.6] },
  // C
  { t: T_C, pos: [CX, 1.7, 9.0], look: [CX, 1.6, 0], cut: true },
  { t: trescT + 0.2, pos: [CX - 0.8, 1.35, 3.9], look: [CX - 0.8, 1.3, 0] },
  { t: cienmT - 0.2, pos: [CX + 0.5, 1.7, 7.6], look: [CX + 0.5, 1.6, 0] },
  { t: casaT - 0.4, pos: [CX + 1.0, 1.3, 3.8], look: [CX + 1.0, 1.25, 0] },
  { t: c[6], pos: [CX, 1.5, 7.8], look: [CX, 1.4, 0] },
  { t: alguienT - 0.2, pos: [CX - 0.95, 1.45, 3.4], look: [CX - 0.95, 1.4, 0] },
  { t: culpableT - 0.2, pos: [CX - 0.8, 1.45, 3.3], look: [CX - 0.8, 1.4, 0.4] },
  // D
  { t: T_D, pos: [DX + 0.5, 1.7, 8.6], look: [DX + 0.5, 1.6, 0], cut: true },
  { t: 30.5, pos: [DX + 1.0, 2.15, 3.8], look: [DX + 1.0, 2.1, -2.2] },
  { t: 31.5, pos: [DX - 0.45, 1.5, 3.1], look: [DX - 0.45, 1.4, -0.5] },
  { t: 32.3, pos: [DX + 0.9, 1.8, 9.0], look: [DX + 0.9, 1.7, 0] },
  { t: 33.4, pos: [DX + 1.8, 1.3, 3.9], look: [DX + 1.8, 1.3, 0.3] },
  // E
  { t: T_E, pos: [EX, 1.4, 6.8], look: [EX, 1.3, 0], cut: true },
  { t: 35.0, pos: [EX - 0.6, 1.3, 3.3], look: [EX - 0.6, 1.25, 0] },
  // A3
  { t: T_A3, pos: [0.1, 1.2, 6.4], look: [0.1, 1.0, 0], cut: true },
  { t: 37.3, pos: [-0.85, 0.5, 4.0], look: [-0.85, 1.55, 0] },
  { t: 38.3, pos: [0.1, 1.3, 3.1], look: [0.1, 1.2, 0.4] },
  // D2
  { t: T_D2, pos: [DX + 1.0, 2.1, 3.9], look: [DX + 1.0, 2.05, -2.2], cut: true },
  { t: aniosT + 0.2, pos: [DX + 0.2, 1.6, 7.4], look: [DX + 0.2, 1.55, 0] },
  { t: periT, pos: [DX - 0.45, 1.45, 3.3], look: [DX - 0.45, 1.4, -0.6] },
  { t: admiteT - 0.1, pos: [DX - 0.45, 1.5, 4.8], look: [DX - 0.45, 1.45, -0.6] },
  { t: invT - 0.3, pos: [DX + 1.0, 2.1, 4.9], look: [DX + 1.0, 2.05, -2.2] },
  { t: leyT - 0.3, pos: [DX + 0.5, 1.8, 6.2], look: [DX + 0.5, 1.8, -1] },
  { t: borraT, pos: [DX + 1.0, 1.9, 8.6], look: [DX + 1.0, 1.8, 0] },
  // F
  { t: T_F, pos: [FX, 1.6, 7.6], look: [FX, 1.4, -1], cut: true },
  { t: 47.0, pos: [FX - 0.7, 1.5, 4.8], look: [FX - 0.7, 1.45, -1] },
  { t: declT + 0.2, pos: [FX + 0.7, 1.5, 4.8], look: [FX + 0.7, 1.45, -1] },
  { t: inoc2T - 0.15, pos: [FX + 0.45, 1.25, 3.9], look: [FX + 0.45, 1.1, -0.7] },
  { t: vaca2T - 0.1, pos: [FX + 0.2, 1.0, 5.8], look: [FX + 0.2, 0.95, 1.2] },
  { t: duenaT - 0.2, pos: [FX - 0.1, 1.3, 6.4], look: [FX - 0.1, 1.15, 0.5] },
  { t: siglT - 0.2, pos: [FX + 0.15, 1.35, 7.6], look: [FX + 0.15, 1.15, 0] },
]);

// ---------- carteles ----------
{ const t0 = tag({ text: 'Chicago, 1871', big: true, off: [540, 250], from: -0.6, to: 2.0 }); Object.assign(t0.el.style, { background: '#1e1428', padding: '8px 30px 10px', borderRadius: '16px' }); }
tag({ text: '¡Inocente!', big: true, off: [540, 250], from: inocT - 0.1, to: culpaT - 0.2 });
tag({ text: 'Más de 100 años', big: true, off: [540, 250], from: cienT - 0.3, to: T_A2 - 0.2 });
tag({ text: 'Domingo 8 de octubre', big: true, off: [540, 250], from: domT, to: granT - 0.3 });
tag({ text: 'Causa: nunca se supo', big: true, off: [540, 250], from: nadieT - 0.1, to: T_B });
tag({ text: 'Sin lluvia desde julio', big: true, off: [540, 250], from: llovT - 0.2, to: tercT - 0.2 });
tag({ text: 'Más de 2/3 de madera', big: true, off: [540, 250], from: tercT - 0.1, to: llamT - 0.5 });
tag({ text: '¡Fuego!', big: true, off: [540, 250], from: llamT - 0.3, to: ardeT - 0.2 });
tag({ text: 'Casi 2 días', big: true, off: [540, 250], from: ardeT - 0.1, to: muerT - 0.1 });
tag({ text: 'Unos 300 muertos', big: true, off: [540, 250], from: muerT - 0.1, to: cienmT - 0.1 });
tag({ text: '~100.000 sin casa', big: true, off: [540, 250], from: cienmT - 0.15, to: c[6] });
tag({ text: '¿Quién fue?', big: true, off: [540, 250], from: raroT - 0.1, to: diarioT - 0.5 });
tag({ text: 'Según el diario', big: true, off: [540, 250], from: diarioT, to: famosaT - 0.2 });
tag({ text: '¡Se hace famosa!', big: true, off: [540, 250], from: famosaT - 0.2, to: T_E });
tag({ text: 'Decían que dormían', big: true, off: [540, 250], from: T_E + 0.05, to: T_A3 - 0.1 });
tag({ text: 'Inmigrante irlandesa', big: true, off: [540, 250], from: inmT - 0.1, to: T_D2 - 0.1 });
tag({ text: 'Años después', big: true, off: [540, 250], from: aniosT, to: periT });
tag({ text: 'El periodista', at: () => rep2.head.getWorldPosition(tmp2).add(V(0, 0.75, 0)), off: [0, -20], from: periT, to: admiteT - 0.2 });
tag({ text: '¡Inventado!', big: true, off: [540, 250], from: invT - 0.1, to: leyT - 0.1 });
tag({ text: 'La leyenda siguió', big: true, off: [540, 250], from: leyT, to: T_F - 0.1 });
tag({ text: 'Chicago, 1997', big: true, off: [540, 250], from: concT - 0.1, to: inoc2T - 0.1 });
tag({ text: '¡Inocente!', big: true, off: [540, 250], from: inoc2T - 0.1, to: duenaT - 0.2 });
tag({ text: '126 años después', big: true, off: [540, 250], from: siglT - 0.2, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.45); sfx(culpaT - 0.1, 'pop', 0.8); sfx(vacaT, 'thud', 0.3);
[14.7, 15.05, 15.4].forEach(t => sfx(t, 'tap', 0.7));
sfx(llamT - 0.3, 'puff', 0.7); sfx(saltT, 'hiss', 0.6); sfx(empT, 'whoosh', 0.7); sfx(ardeT, 'hiss', 0.5);
sfx(trescT, 'pop', 0.4);
sfx(raroT + 0.3, 'pop', 0.6);
sfx(farolT - 0.3, 'tap', 0.6); sfx(famosaT - 0.3, 'whoosh', 0.8);
sfx(aniosT, 'riser_to', 1); sfx(aniosT, 'boom', 0.55);              // impacto: el periodista admite (el riser termina cuando arranca la voz)
sfx(invT, 'thud', 0.8); sfx(borraT + 0.5, 'tap', 0.5);
sfx(declT + 0.1, 'tap', 0.5); sfx(inoc2T, 'thud', 0.9); sfx(inoc2T + 0.05, 'pop', 0.7); sfx(duenaT, 'pop', 0.6); sfx(siglT, 'thud', 0.5);

// ---------- cuadro ----------
const focus = V(0, 1.4, 0); k.follow(() => focus);
k.run(t => {
  const sc = sceneAt(t);
  scene.background = skies[sc === 'A1' || sc === 'A3' ? 'dusk' : sc === 'A2' ? 'calm' : sc === 'B' ? (t >= llamT - 0.5 ? 'dusk' : 'dusk') : sc === 'C' ? 'ruin' : 'room'];
  ALLT.forEach(x => { x.root.visible = false; }); cow.root.visible = false; boy.root.visible = false;
  heldPaper.visible = false; stampI.visible = false; [glyphQ, ...zs, ...ribbons].forEach(m => { m.visible = false; });
  candles.forEach(g => { g.visible = false; }); bundles.forEach(g => { g.visible = false; }); flyers.forEach(m => { m.visible = false; });
  embers.forEach(m => { m.visible = false; }); smokes.forEach(m => { m.visible = false; });
  gavel.visible = false; moon.visible = sc === 'A2';
  lantern.visible = sc === 'A1' || sc === 'A2' || sc === 'A3';
  lantern.userData.glow.scale.setScalar(1 + 0.08 * Math.sin(t * 6));
  crate.position.set(-20, 0, 0);
  if (sc === 'A1') poseA1(t); else if (sc === 'A2') poseA2(t); else if (sc === 'A3') poseA3(t);
  else if (sc === 'B') poseB(t); else if (sc === 'C') poseC(t); else if (sc === 'D') poseD(t);
  else if (sc === 'E') poseE(t); else if (sc === 'D2') poseD2(t); else poseF(t);
  focus.set({ A1: 0.1, A2: -2.8, B: BX, C: CX, D: DX, E: EX, A3: 0.1, D2: DX, F: FX }[sc], 1.4, 0.5);
  poseFlames(t);
});
