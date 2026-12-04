// Episodio (Historia en 60 Segundos): Stubby, el perro callejero de la Primera Guerra (1917-1926).
// Siete decorados lado a lado en x: TRINCHERA (0), CAMPUS DE YALE (40), CUBIERTA DEL BARCO con puerto (80),
// TIERRA DE NADIE (120), HOSPITAL DE CAMPAÑA (160), DESFILE EN EE. UU. (200), MUSEO (240).
// Tiempos de out/stubby/timing.json (python -m anim3d.narrar stubby). Sin sangre ni heridas a la vista: la granada
// se cuenta con el hospital y un sonido; la nube de gas es suave y caricaturesca; sin destellos de golpe.
// Licencia visual: casco y abrigo del perro, medallas y rayas de sargento dramatizan al personaje de la historia.
//
// LISTA DE TOMAS (una cada 1,5-2 s; plano / acción)
//  0.0 general: el perro con casco ladra grande y centrado; dos soldados se agarran el casco                [cartel Francia, 1918]
//  1.6 primer plano: el perro ladrando
//  2.4 contrapicado: soldados agachándose, perro al centro
//  3.2 medio: los soldados corren a cubrirse tras las bolsas
//  4.1 detalle: el hocico ladrando
//  4.86 medio: el perro, quieto; los soldados lo miran                                                      [cartel ¡No era militar!]
//  6.3 primer plano: cara neutral
//  7.1 general: el perro al centro                                                                          [cartel Callejero]
//  8.0 detalle: nariz al aire, olfateando (? al costado)
//  8.9 medio: mira hacia la nube lejana
//  9.6 primer plano: ojos sorprendidos
// 10.38 (corte a Yale) general: soldados marchando al fondo, el perro entra trotando                        [cartel Yale, 1917]
// 11.3 medio: el perro husmea al soldado
// 12.1 contrapicado: el soldado se agacha
// 12.9 primer plano: caricia
// 13.6 detalle: mano y cabeza del perro
// 14.2 medio: el soldado lo alza, contento
// 14.93 (corte al barco) general: el soldado con el perro a los pies, nervioso                              [cartel Prohibido]
// 16.2 primer plano: gota de sudor
// 17.3 medio: lo mete bajo el abrigo
// 18.3 general: viaje hacia el puerto (glide)                                                              [cartel Francia]
// 19.2 detalle: el abrigo con el hocico asomando
// 19.94 medio: llega el oficial
// 21.0 primer plano: el oficial se sorprende
// 22.2 medio: el perro en el piso, sentado
// 23.4 primer plano: el perro saluda
// 24.7 medio: el oficial sonríe
// 25.6 general: festejan                                                                                   [cartel Pudo quedarse]
// 26.55 (corte a la trinchera) general: el perro y dos soldados                                            [cartel Lo más raro]
// 27.7 primer plano: orejas paradas
// 28.5 contrapicado: obuses a lo lejos, ladrido
// 29.5 medio: los soldados se cubren
// 30.5 detalle: el perro ladrando
// 31.1 medio: los soldados se tiran
// 31.8 general: la nube de gas suave al fondo                                                              [cartel Gas]
// 33.2 detalle: la nariz en el aire
// 34.3 primer plano: cara preocupada
// 35.1 medio: ladra, los soldados sacan la máscara
// 36.0 general: todos con la máscara en la mano                                                            [cartel Máscaras]
// 36.8 detalle: la máscara
// 37.53 (corte a tierra de nadie) general: el perro corre                                                  [cartel Tierra de nadie]
// 38.7 medio: encuentra a un soldado sentado que pide ayuda
// 39.5 primer plano: el perro ladra para pedir ayuda
// 40.18 general (atardecer): sombra que se arrastra                                                        [cartel Según los relatos]
// 41.2 medio: el perro salta
// 41.9 contrapicado: el espía con las manos en alto
// 42.9 primer plano: el espía asustado                                                                     [cartel ¡Espía alemán!]
// 43.5 medio: llegan los soldados
// 44.03 (corte al hospital) general: el perro descansa en la cama                                           [cartel Herido por una granada]
// 45.3 primer plano: sonríe, se recupera
// 46.4 medio: los soldados lo saludan                                                                      [cartel ¡Sargento!]
// 47.0 primer plano: orgulloso con el abrigo
// 47.7 (corte al desfile) general: el perro lidera el desfile                                              [cartel De vuelta en EE. UU.]
// 48.9 medio: la gente saluda
// 49.6 contrapicado: marchan
// 50.4 primer plano: lengua afuera
// 50.6 general: llegan a la tribuna (glide)                                                                [cartel Tres presidentes]
// 51.3 medio: se sacan el sombrero
// 51.9 primer plano: el perro saluda
// 52.37 (corte al museo) general: la vitrina                                                               [cartel Smithsonian]
// 53.5 contrapicado: vitrina
// 54.3 detalle: la placa
// 54.9 medio: una visitante mira
// 55.55 (corte a la trinchera) general: igual al cuadro 0                                                  [cartel ¡Guau!]
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { gradientTex } from '/lib/kit.js';
import { tex, surface, picture, windowPic, hills, facade, painting } from '/lib/decor.js';

const SKY = {
  trench: [[0, '#7d8aa3'], [0.55, '#bfc9d6'], [1, '#efe6d2']],
  day: [[0, '#5fb0ea'], [0.55, '#bfe6f7'], [1, '#fdf3d6']],
  dusk: [[0, '#4a4f86'], [0.5, '#c98a86'], [1, '#f6cf9a']],
  hosp: [[0, '#efe3c8'], [1, '#efe3c8']],
};
const skies = Object.fromEntries(Object.entries(SKY).map(([n, v]) => [n, gradientTex(v)]));
const k = await setup('stubby', { sky: SKY.trench, light: { ambient: 1.62, sun: 1.7 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const TX = 0, YX = 40, SX = 80, NX = 120, HX = 160, PX = 200, MX = 240;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);

// ---------- tiempos ----------
const ladT = at('ladro', 0), cubT = at('cubrirse', 0);
const callT = at('callejero', c[1]), olidoT = at('olido', c[1]);
const soldT = at('soldado', c[2]), encT = at('encontro', c[2]), adopT = at('adopto', c[2]);
const prohT = at('prohibido', c[3]), escT = at('escondio', c[3]), franT = at('francia', c[3]), abrT = at('abrigo', c[3]);
const ofiT = at('oficial', c[4]), descT = at('descubrio', c[4]), salT = at('saludo', c[4]), quedT = at('pudo', c[4]);
const rarT = at('raro', c[5]), obuT = at('obuses', c[5]), avisT = at('avisar', c[5]);
const gasT = at('gas', c[6]), detT = at('detectaba', c[6]), lad2T = at('ladraba', c[6]), masT = at('mascara', c[6]);
const heriT = at('heridos', c[7]), tierT = at('tierra', c[7]);
const rel2T = at('relatos', c[8]), espT = at('espia', c[8]), alemT = at('aleman', c[8]);
const granT = at('granada', c[9]), recT = at('recupero', c[9]), sargT = at('sargento', c[9]);
const celeT = at('celebridad', c[10]), desfT = at('desfilo', c[10]), consT = at('conocio', c[10]), presT = at('presidentes', c[10]);
const museT = at('museo', c[11]), washT = at('washington', c[11]);
const T = { camp: c[2], ship: c[3], tr2: c[5], nml: c[7], spy: c[8], hosp: c[9], par: c[10], mus: c[11], loop: at('ladro', c[11]) - 0.22 };
const IMPACT = c[8] + 0.46;                                  // arranca la voz de la revelación
const placeOf = t => t < T.camp ? 'T' : t < T.ship ? 'Y' : t < T.tr2 ? 'S' : t < T.nml ? 'T' : t < T.hosp ? 'N' : t < T.par ? 'H' : t < T.mus ? 'P' : t < T.loop ? 'M' : 'T';
const PXOF = { T: TX, Y: YX, S: SX, N: NX, H: HX, P: PX, M: MX };
const ins = (t, a, b) => t >= a && t < b;

// ---------- piezas propias ----------
const KH = 0x9a8a55, KHD = 0x6d6a44, OLIVE = 0x7b7a4a;
const toCam = v => V(v.x, v.y + 0.1, 3.4);
const ha = (x, y, z) => V(x, y, z + 0.4);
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
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/** Casco de soldado en la cabeza de un makeToon (la cara queda libre: el borde está sobre las cejas). */
function helmet(toon, color = OLIVE) {
  const g = new THREE.Group();
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.335, 26, 14, 0, PI * 2, 0, 1.0), flat(color)), 0.02); dome.position.y = 0.0; g.add(dome);
  const rim = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.39, 0.035, 28), flat(color)), 0.014); rim.position.y = 0.178; g.add(rim);
  toon.head.add(g); return g;
}

// ---------- Stubby: bull terrier mestizo de caricatura ----------
const WHITE = 0xf3eee4, WHITE_D = 0xe4dccd, BROWN = 0x8a5a3a, EARIN = 0xf5c4b4;
function makeDog() {
  const root = new THREE.Group(); scene.add(root);
  const turn = new THREE.Group(); turn.rotation.y = -PI / 2; root.add(turn);         // el modelo mira a +x; face 0 = mira a cámara
  const bodyG = new THREE.Group(); turn.add(bodyG);
  const add = (parent, geo, color, x, y, z, w = 0.018, sc = null) => { const m = outlined(new THREE.Mesh(geo, flat(color)), w); m.position.set(x, y, z); if (sc) m.scale.set(...sc); parent.add(m); return m; };
  add(bodyG, new THREE.SphereGeometry(0.2, 28, 18), WHITE, 0.3, 0.03, 0, 0.02, [1.75, 1, 0.95]);
  add(bodyG, new THREE.SphereGeometry(0.15, 20, 14), WHITE, 0.56, -0.01, 0, 0.012, [0.85, 1.08, 0.98]);       // pecho
  add(bodyG, new THREE.SphereGeometry(0.16, 18, 12), WHITE_D, 0.3, -0.08, 0, 0.01, [1.5, 0.66, 0.86]);          // panza
  for (const s of [-1, 1]) add(bodyG, new THREE.SphereGeometry(0.13, 18, 12), WHITE, 0.05, -0.03, s * 0.1, 0.016, [1.1, 1.15, 0.72]);   // muslos
  add(bodyG, new THREE.SphereGeometry(0.12, 18, 14), WHITE, 0.66, 0.15, 0, 0.016, [1, 1.35, 0.95]);             // cuello
  for (const s of [-1, 1]) {                                                                                      // manchas atigradas
    add(bodyG, new THREE.SphereGeometry(0.1, 14, 10), BROWN, 0.22, 0.1, s * 0.16, 0.0, [1.5, 1, 0.45]);
    add(bodyG, new THREE.SphereGeometry(0.07, 14, 10), BROWN, 0.5, 0.06, s * 0.14, 0.0, [1.2, 1, 0.5]);
  }
  add(bodyG, new THREE.SphereGeometry(0.09, 14, 10), BROWN, 0.28, 0.2, 0, 0.0, [1.5, 0.5, 1]);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.024, 8, 26), flat(0x3f6ea8)); collar.position.set(0.68, 0.17, 0);
  collar.quaternion.setFromUnitVectors(V(0, 0, 1), V(0.42, 1, 0).normalize()); bodyG.add(outlined(collar, 0.008));
  // abrigo militar con rayas y medallas (se prende y se apaga)
  const coat = new THREE.Group(); bodyG.add(coat);
  { const cm = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.212, 26, 10, 0, PI * 2, 0, PI * 0.52), flat(OLIVE)), 0.014); cm.position.set(0.3, 0.03, 0); cm.scale.set(1.78, 1.04, 0.99); coat.add(cm); }
  const medals = new THREE.Group(); coat.add(medals);
  const chev = new THREE.Group(); coat.add(chev);
  for (const s of [-1, 1]) {
    [[0.4, 0.09], [0.47, 0.07], [0.54, 0.09]].forEach(([x, y], i) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12), flat(i === 1 ? 0xd9453a : 0xffd23a)), 0.006); m.rotation.x = PI / 2; m.position.set(x, y, s * 0.205); medals.add(m); });
    for (let i = 0; i < 3; i++) for (const a of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.016, 0.012), basic(0xffd23a)); b.position.set(0.16 + a * 0.032, 0.17 - i * 0.03 + a * 0.0, s * 0.2); b.rotation.z = a * 0.6; chev.add(b); }
  }
  medals.visible = false; chev.visible = false;
  // cabeza
  const headG = new THREE.Group(); headG.rotation.order = 'YZX'; headG.position.set(0.8, 0.36, 0); bodyG.add(headG);
  const HR = 0.17;
  add(headG, new THREE.SphereGeometry(HR, 30, 22), WHITE, 0, 0, 0, 0.02);
  for (const s of [-1, 1]) add(headG, new THREE.SphereGeometry(0.078, 16, 12), WHITE, 0.07, -0.07, s * 0.088, 0.012);    // cachetes
  add(headG, new THREE.SphereGeometry(0.085, 18, 12), WHITE, 0.17, -0.055, 0, 0.014, [1.4, 0.8, 1]);            // hocico largo de bull terrier
  add(headG, new THREE.SphereGeometry(0.036, 12, 10), 0x2a1f2e, 0.285, -0.025, 0, 0.008, [0.8, 0.75, 1.2]);     // nariz
  { const sh = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), basic(0xffffff)); sh.position.set(0.3, -0.012, 0.012); headG.add(sh); }
  { const f = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.006, 24, 12, 0, PI * 2, 0, 0.5), flat(BROWN)); f.rotation.z = 0.45; headG.add(f); }     // frente marrón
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
  // orejas chicas y paradas, marrones
  const ears = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(-0.035, 0.115, s * 0.088); headG.add(g);
    const o = add(g, new THREE.ConeGeometry(0.06, 0.13, 4), BROWN, 0, 0.055, 0, 0.014, [0.5, 1, 1]); o.rotation.y = PI / 4;
    const inn = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.09, 4), flat(EARIN)); inn.rotation.y = PI / 4; inn.scale.set(0.32, 1, 0.7); inn.position.set(0.024, 0.045, 0); g.add(inn);
    return g;
  });
  // casco chiquito
  const helm = new THREE.Group(); headG.add(helm);
  { const d = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.19, 22, 12, 0, PI * 2, 0, 0.95), flat(OLIVE)), 0.012); d.position.set(-0.02, 0.01, 0); d.rotation.z = -0.1; helm.add(d);
    const r = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.225, 0.022, 22), flat(OLIVE)), 0.01); r.position.set(-0.015, 0.108, 0); r.rotation.z = -0.1; helm.add(r); }
  // cola corta
  const tailG = new THREE.Group(); tailG.position.set(-0.04, 0.1, 0); bodyG.add(tailG);
  { const t1 = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.28, 10), flat(WHITE)), 0.012); t1.rotation.z = PI / 2 + 0.7; t1.position.set(-0.12, 0.06, 0); tailG.add(t1); }
  // patas
  const ANCH = [V(0.55, -0.05, 0.095), V(0.55, -0.05, -0.095), V(0.08, -0.05, 0.1), V(0.08, -0.05, -0.1)];
  const legs = ANCH.map(() => limbMesh(turn, WHITE, 0.05));
  const paws = ANCH.map(() => add(turn, new THREE.SphereGeometry(0.058, 14, 10), WHITE, 0, 0, 0, 0.014, [1.4, 0.62, 1.1]));
  const A = V(0, 0, 0), F = V(0, 0, 0), hw = V(0, 0, 0), lv = V(0, 0, 0), sw = V(0, 0, 0);
  const dog = {
    root, headG, bodyG, coat, medals, chev, helm,
    head: (out = V(0, 0, 0)) => headG.getWorldPosition(out),
    pose({ x = 0, y = 0, z = 0, face = 0, walk = 0, phase = 0, sit = 0, lie = 0, up = 0, wag = 0, look = null, tilt = 0, nod = 0, mood = 'neutral', blink = 0, t = 0, squash = 1, droop = 0, rest = 0, shake = 0, salute = 0 }) {
      root.position.set(x, y, z); root.rotation.y = face;
      const sq = Math.max(0.5, squash); root.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      const st = Math.max(0, 1 - sit - lie - up), br = Math.sin(t * 2.6);
      const Rx = -0.28 * st - 0.24 * sit - 0.3 * lie - 0.2 * up;
      const Ry = 0.42 * st + 0.17 * sit + 0.2 * lie + 0.38 * up + 0.025 * Math.abs(Math.sin(2 * PI * phase)) * walk * st + 0.005 * br;
      const p = 0.5 * sit + 0.85 * up + 0.015 * br * (1 - lie);
      bodyG.position.set(Rx, Ry, 0); bodyG.rotation.set(shake * 0.25 * Math.sin(t * 30), 0, p);
      headG.position.set(0.8 + 0.05 * rest, 0.36 - 0.22 * rest, 0);
      root.updateMatrixWorld(true);
      let yaw = 0, pit = 0;
      if (look) {
        headG.getWorldPosition(hw); turn.worldToLocal(hw); lv.copy(look); turn.worldToLocal(lv); lv.sub(hw);
        yaw = clamp(Math.atan2(-lv.z, lv.x), -1.15, 1.15); pit = clamp(Math.atan2(lv.y, Math.hypot(lv.x, lv.z)), -0.5, 0.55);
      }
      headG.rotation.set(tilt + shake * 0.5 * Math.sin(t * 34), yaw, -p * 0.92 + pit + nod - 0.25 * rest + 0.03 * Math.sin(t * 1.9));
      bodyG.updateMatrix(); bodyG.updateMatrixWorld(true);
      headG.getWorldPosition(sw); turn.worldToLocal(sw);                       // cabeza en el espacio del modelo (para el saludo)
      const FEET = {
        st: [[0.29, 0.1], [0.29, -0.1], [-0.2, 0.1], [-0.2, -0.1]], sit: [[0.27, 0.09], [0.27, -0.09], [0.0, 0.15], [0.0, -0.15]],
        lie: [[0.66, 0.1], [0.66, -0.1], [0.02, 0.17], [0.02, -0.17]], up: [[0, 0], [0, 0], [-0.12, 0.11], [-0.12, -0.11]] };
      ANCH.forEach((an, i) => {
        A.copy(an).applyMatrix4(bodyG.matrix);
        const fx = FEET.st[i][0] * st + FEET.sit[i][0] * sit + FEET.lie[i][0] * lie, fz = FEET.st[i][1] * st + FEET.sit[i][1] * sit + FEET.lie[i][1] * lie;
        const ph = 2 * PI * phase + (i === 0 || i === 3 ? 0 : PI);
        let X = fx + st * walk * 0.16 * Math.sin(ph), Yf = 0.035 + st * walk * 0.07 * Math.max(0, Math.cos(ph)) + 0.015 * lie, Z = fz;
        if (i >= 2) { X += FEET.up[i][0] * up; Z += FEET.up[i][1] * up; }
        else if (up > 0) { X = lerp(X, A.x + 0.13, up); Yf = lerp(Yf, A.y - 0.2 + 0.03 * Math.sin(t * 9 + i), up); Z = lerp(Z, A.z, up); }
        F.set(X, Yf, Z);
        if (i === 0 && salute > 0.01) { F.lerp(tmp.set(sw.x + 0.2, sw.y + 0.1 + 0.012 * Math.sin(t * 20), 0.07), salute); }
        placeLimb(legs[i], A, F); paws[i].position.set(F.x + 0.03, F.y, F.z);
      });
      tailG.rotation.set(wag * 0.55 * Math.sin(t * 16) + 0.06 * Math.sin(t * 2), 0, 0.05 * Math.sin(t * 3));
      ears.forEach((g, i) => { const s = i ? -1 : 1, tw = 0.14 * Math.max(0, Math.sin(t * 1.7 + i * 2.3)) ** 8; g.rotation.set(-s * (0.26 + 0.75 * droop + tw), 0, -0.12 + 0.35 * droop); });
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
  return dog;
}

// ---------- decorados ----------
const gasPuffs = [];
function trenchSet(x0) {
  surface(scene, tex.grass({ base: '#8f7a58', blade: '#715d40', light: '#a8946d', seed: 4 }, 11, 7), 36, 24, x0, 0.003, 3, true);
  surface(scene, tex.planks({ base: '#6b5239', line: '#3d2c1b', seed: 4, n: 8 }, 12, 1), 36, 1.6, x0, 0.8, -2.3);
  for (let i = -5; i <= 5; i++) block(scene, 0x3d2c1b, x0 + i * 2.6 - 0.11, x0 + i * 2.6 + 0.11, 0, 1.6, -2.22, -2.34, 0.014);
  block(scene, 0x3d2c1b, x0 - 18, x0 + 18, 1.46, 1.64, -2.2, -2.36, 0.014);
  surface(scene, tex.bricks({ base: '#c2ae7c', mortar: '#7d6a44', rows: 3, cols: 4, seed: 4 }, 18, 1), 36, 0.9, x0, 0.45, -1.2);
  k.plane(scene, INK, 36, 0.05, x0, 0.91, -1.19);
  hills(scene, x0, -14, [[-6, 4.2, 0xb4c0d0], [5, 4.8, 0xc2cddb], [0, 3.6, 0xaab8cb]]);
  // cajones y escalera
  block(scene, 0x7a5a30, x0 + 2.6, x0 + 3.2, 0, 0.5, -0.6, -1.0, 0.016); block(scene, 0x7a5a30, x0 - 3.2, x0 - 2.6, 0, 0.4, -0.5, -0.9, 0.016);
  const lad = new THREE.Group(); lad.position.set(x0 - 1.9, 0, -2.1); scene.add(lad);
  block(lad, 0x8a5a33, -0.3, -0.25, 0, 1.3, 0.04, -0.04, 0.012); block(lad, 0x8a5a33, 0.25, 0.3, 0, 1.3, 0.04, -0.04, 0.012);
  for (let i = 0; i < 4; i++) block(lad, 0x8a5a33, -0.28, 0.28, 0.25 + i * 0.3, 0.3 + i * 0.3, 0.035, -0.035, 0.01);
  // alambre de púas a los costados
  for (const x of [x0 - 3.7, x0 + 3.4]) {
    for (let i = 0; i < 3; i++) block(scene, 0x4a3a2a, x + i * 0.45 - 0.03, x + i * 0.45 + 0.03, 0, 0.8, -0.4 + 0.03, -0.4 - 0.03, 0.01);
    for (const y of [0.3, 0.6]) { const pts = []; for (let i = 0; i <= 10; i++) pts.push([x + i * 0.09, y + (i % 2 ? 0.05 : -0.02)]); k.stroke(scene, pts, 0.02, false, -0.4); }
  }
}
trenchSet(TX);
for (const [dx, y, r, z] of [[-2.8, 0.85, 0.55, -1.85], [-1.6, 1.0, 0.7, -1.9], [-0.2, 0.9, 0.62, -1.85], [1.3, 1.05, 0.72, -1.9], [2.7, 0.85, 0.6, -1.85], [0.6, 0.7, 0.5, -1.8], [-1.0, 0.65, 0.45, -1.8]]) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), new THREE.MeshBasicMaterial({ color: 0xcfe27a, transparent: true, opacity: 0.0, depthWrite: false }));
  m.position.set(TX + dx, y, z); m.userData = { dx, y, z, r }; scene.add(m); gasPuffs.push(m);
}
// distant shell smoke
const smokes = [-3.2, 3.4, 0.4].map((dx, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), new THREE.MeshBasicMaterial({ color: 0x8d8a85, transparent: true, opacity: 0, depthWrite: false })); m.position.set(TX + dx, 1.0, -6); m.userData = { dx, i }; scene.add(m); return m; });

// CAMPUS DE YALE
surface(scene, tex.grass({ base: '#79b84c', blade: '#5a9a35', light: '#98d268', seed: 9 }, 12, 8), 36, 24, YX, 0.003, 3, true);
hills(scene, YX, -14, [[-5, 3.6, 0xa9d3a2], [5, 4.2, 0x97c88f]]);
surface(scene, tex.bricks({ base: '#b4604f', mortar: '#8c4b3e', rows: 9, cols: 5, seed: 3 }, 6, 1.8), 16, 2.2, YX - 1.0, 1.1, -3.6);
for (const x of [-4.2, -2.6, -1.0, 0.6, 2.0]) windowPic(scene, 0.8, 1.2, YX + x, 1.2, -3.58, { curtain: '#2f4a8a' });
{ const tw = new THREE.Group(); tw.position.set(YX + 4.6, 0, -3.8); scene.add(tw);
  block(tw, 0xb4604f, -0.9, 0.9, 0, 2.2, 0.8, -0.8, 0.02);
  const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.8, 4), flat(0x5d6a82)), 0.02); cone.position.y = 2.6; cone.rotation.y = PI / 4; tw.add(cone);
  windowPic(tw, 0.7, 1.0, 0, 1.3, 0.82, { curtain: '#6a2f3a' }); }
for (const [dx, z] of [[-4.5, -2.4], [3.0, -2.6]]) k.tree(YX + dx, z, { h: 2.0, leaf: 0x5fae4d });
k.birds([[YX + 2, 4.8, 3]], -8);
// poste con bandera
block(scene, 0x7a4b2a, YX - 3.6 - 0.04, YX - 3.6 + 0.04, 0, 2.1, -1.8 + 0.04, -1.8 - 0.04, 0.012);
function flagPic(w, h) {
  return picture(scene, w, h, 0, 0, 0, (g, W, H) => {
    for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#d63c3c'; g.fillRect(0, i * H / 7, W, H / 7 + 1); }
    g.fillStyle = '#2f4a8a'; g.fillRect(0, 0, W * 0.45, H * 4 / 7); g.fillStyle = '#ffffff';
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { g.beginPath(); g.arc(W * (0.06 + q * 0.11), H * (0.1 + r * 0.14), 4, 0, 7); g.fill(); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(0, 0, W, H);
  });
}
{ const f = flagPic(0.8, 0.5); f.position.set(YX - 3.2, 1.85, -1.78); }

// CUBIERTA DEL BARCO + PUERTO
surface(scene, tex.planks({ base: '#b9854f', line: '#7a4f2a', seed: 2, n: 8 }, 10, 6), 36, 10, SX, 0.002, 1.4, true);
k.plane(scene, 0x4a8cc2, 36, 1.9, SX, 0.95, -5.2); k.plane(scene, 0x78b4de, 36, 0.35, SX, 1.5, -5.19);
block(scene, 0x7a4b2a, SX - 18, SX + 18, 0.95, 1.07, -1.7, -1.8, 0.014);
for (let i = -9; i <= 9; i++) block(scene, 0x7a4b2a, SX + i * 1.9 - 0.05, SX + i * 1.9 + 0.05, 0, 1.0, -1.74, -1.84, 0.012);
block(scene, 0x23262d, SX - 4.9, SX - 3.7, 0, 2.2, -2.4, -3.6, 0.02); block(scene, 0xc8443a, SX - 4.9, SX - 3.7, 1.7, 2.2, -2.38, -3.62, 0.02);   // chimenea
{ const lb = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, PI * 0.5, PI * 0.5), flat(0xe9e4d6)), 0.02); lb.scale.set(1.4, 0.5, 0.5); lb.position.set(SX - 2.4, 1.15, -2.6); scene.add(lb); }
// puerto de Francia, a la derecha del barco
surface(scene, tex.bricks({ base: '#bdb39b', mortar: '#8e866f', rows: 4, cols: 6, seed: 6 }, 5, 1), 8, 1.3, SX + 5.8, 0.65, -4.3);
block(scene, 0x6b5a46, SX + 2.4, SX + 9.6, 0, 0.35, -2.4, -4.4, 0.02);
{ const cr = new THREE.Group(); cr.position.set(SX + 8.4, 0, -3.5); scene.add(cr);
  block(cr, 0x4a4f5a, -0.06, 0.06, 0, 2.0, 0.06, -0.06, 0.012); block(cr, 0x4a4f5a, -0.06, 1.2, 1.85, 1.95, 0.06, -0.06, 0.012); block(cr, 0x4a4f5a, 1.1, 1.14, 1.0, 1.9, 0.02, -0.02, 0.008); }
// pasarela
block(scene, 0x9a6638, SX + 1.9, SX + 3.2, 0.12, 0.2, 0.9, -0.5, 0.014);

// NO MAN'S LAND
surface(scene, tex.grass({ base: '#9a8660', blade: '#7a6544', light: '#b5a078', seed: 11 }, 12, 8), 40, 28, NX, 0.003, 3, true);
hills(scene, NX, -14, [[-5, 4.0, 0xb4c0d0], [5, 4.6, 0xc2cddb], [0, 3.4, 0xaab8cb]]);
for (const sx of [-1, 1]) { surface(scene, tex.bricks({ base: '#c2ae7c', mortar: '#7d6a44', rows: 3, cols: 4, seed: 4 }, 3, 1), 5, 0.9, NX + sx * 6.0, 0.45, -3.0); }
for (const [dx, rz, rr] of [[-2.2, -1.9, 0.9], [2.3, -2.4, 1.0], [0.3, -3.6, 1.3], [-4.0, -2.6, 1.0]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(rr, 24), new THREE.MeshBasicMaterial({ color: 0x7e6c4e })); m.rotation.x = -PI / 2; m.scale.y = 0.45; m.position.set(NX + dx, 0.008, rz); scene.add(m); }
for (const x of [NX - 4.0, NX + 2.6]) {
  for (let i = 0; i < 3; i++) block(scene, 0x4a3a2a, x + i * 0.5 - 0.03, x + i * 0.5 + 0.03, 0, 0.8, -1.6 + 0.03, -1.6 - 0.03, 0.01);
  for (const y of [0.3, 0.6]) { const pts = []; for (let i = 0; i <= 10; i++) pts.push([x + i * 0.1, y + (i % 2 ? 0.05 : -0.02)]); k.stroke(scene, pts, 0.02, false, -1.6); }
}
{ const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 8), flat(0x8a7452)), 0.02); m.scale.set(1.5, 0.55, 0.8); m.position.set(NX - 1.0, 0.2, -0.7); scene.add(m); }   // montículo
for (const dx of [-3.4, -2.8, 3.1]) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), flat(0x8a7452)), 0.014); m.scale.y = 0.6; m.position.set(NX + dx, 0.1, -1.0); scene.add(m); }

// HOSPITAL DE CAMPAÑA
surface(scene, tex.stripes({ a: '#f3ead2', b: '#eadcbb', dot: '#eadcbb', n: 12 }, 14, 4), 36, 7, HX, 3.5, -2.4);
surface(scene, tex.planks({ base: '#a87a4a', line: '#7a5430', seed: 5, n: 8 }, 9, 7), 36, 28, HX, 0.001, 3, true);
picture(scene, 0.9, 0.9, HX + 1.9, 1.75, -2.35, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = '#d63c3c'; g.fillRect(W * 0.38, H * 0.14, W * 0.24, H * 0.72); g.fillRect(W * 0.14, H * 0.38, W * 0.72, H * 0.24); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H); });
function cot(x, z, face = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = face; scene.add(g);
  block(g, 0x6b5239, -0.8, 0.8, 0.3, 0.38, 0.4, -0.4, 0.014);
  block(g, 0xf4f1e8, -0.78, 0.78, 0.38, 0.52, 0.38, -0.38, 0.016);
  block(g, 0xffffff, -0.78, -0.45, 0.52, 0.6, 0.3, -0.3, 0.012);
  for (const sx of [-0.78, 0.78]) for (const sz of [-0.36, 0.36]) block(g, 0x4a3a2a, sx - 0.03, sx + 0.03, 0, 0.3, sz + 0.03, sz - 0.03, 0.008);
  return g;
}
cot(HX - 0.1, 0.1); cot(HX - 3.0, -0.9); cot(HX + 3.2, -0.8);
block(scene, 0x7a5a30, HX + 1.5, HX + 2.3, 0, 0.8, -1.0, -1.5, 0.016);
for (const [dx, col] of [[1.65, 0x3f8f5a], [1.95, 0x3b82c4]]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 10), flat(col)), 0.008); b.position.set(HX + dx, 0.92, -1.25); scene.add(b); }
for (const dx of [-3.2, 3.4]) { const lan = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.26, 10), basic(0xffe9a3)), 0.014); lan.position.set(HX + dx, 1.9, -2.2); scene.add(lan); }

// DESFILE (EE. UU.)
surface(scene, tex.cobble({ base: '#cfc6af', line: '#a99e84', rows: 6, cols: 5, seed: 7 }, 16, 10), 44, 26, PX, 0.003, 3, true);
facade(scene, PX - 6.4, PX - 4.0, 2.3, -4.2, { seed: 1, wall: '#e9c3a8', shutter: '#3f6ea8', awning: '#c8443a' }); facade(scene, PX - 4.0, PX - 1.6, 2.1, -4.2, { seed: 2, wall: '#f3e2bd', shutter: '#a8504a', awning: '#3f8f6b' });
facade(scene, PX - 1.6, PX + 0.8, 2.3, -4.2, { seed: 3, wall: '#e3cfe6', shutter: '#4f8f6b', awning: '#3f6ea8' }); facade(scene, PX + 0.8, PX + 3.2, 2.2, -4.2, { seed: 4, wall: '#f1dcb4', shutter: '#4f8f6b', awning: '#c8443a' });
facade(scene, PX + 3.2, PX + 5.6, 2.3, -4.2, { seed: 5, wall: '#e9c3a8', shutter: '#3f6ea8', awning: '#3f8f6b' }); facade(scene, PX + 5.6, PX + 8.0, 2.1, -4.2, { seed: 6 });
for (const x of [-3.0, -0.8, 1.6, 4.0, 6.0]) { block(scene, 0x7a4b2a, PX + x - 0.04, PX + x + 0.04, 0, 1.9, -2.6 + 0.04, -2.6 - 0.04, 0.012); const f = flagPic(0.8, 0.5); f.position.set(PX + x + 0.44, 1.65, -2.58); }
// banderines
for (let i = 0; i < 4; i++) { const x0 = PX - 3.0 + i * 2.2, x1 = x0 + 2.2, pts = []; for (let j = 0; j <= 10; j++) { const u = j / 10; pts.push([lerp(x0, x1, u), 1.85 - 0.18 * Math.sin(PI * u)]); }
  k.stroke(scene, pts, 0.02, false, -2.55);
  for (let j = 1; j < 10; j += 1) { const u = j / 10, px = lerp(x0, x1, u), py = 1.85 - 0.18 * Math.sin(PI * u); const tri = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.07, 0), new THREE.Vector2(0.07, 0), new THREE.Vector2(0, -0.17)])), basic([0xd63c3c, 0xffffff, 0x3f6ea8][j % 3])); tri.position.set(px, py, -2.54); scene.add(tri); } }
// tribuna de los presidentes
block(scene, 0x8a5a33, PX + 2.2, PX + 5.4, 0, 0.4, -0.2, -1.5, 0.02);
const confetti = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.09), basic([0xd63c3c, 0xffd23a, 0x3f6ea8, 0x59c36a][i % 4])); m.userData = { a: (i * 0.37) % 1, b: (i * 0.61) % 1, c: (i * 0.83) % 1 }; scene.add(m); return m; });

// MUSEO
surface(scene, tex.stripes({ a: '#efe0bf', b: '#e8d6aa', dot: '#e8d6aa', n: 10 }, 12, 4), 36, 7, MX, 3.5, -2.4);
surface(scene, tex.tiles({ base: '#e9e3d6', line: '#c9c0aa', n: 4 }, 12, 9), 36, 28, MX, 0.001, 3, true);
k.plane(scene, 0x6b3a22, 36, 0.9, MX, 0.45, -2.38);
painting(scene, 1.1, 0.8, MX - 3.0, 1.9, -2.35, 1); painting(scene, 0.8, 1.0, MX + 3.2, 1.8, -2.35, 2);
block(scene, 0x6b5239, MX - 0.5, MX + 0.7, 0, 0.62, 0.3, -0.5, 0.02);                      // pedestal
const glass = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.33, 1.2), new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.16, depthWrite: false }));
glass.position.set(MX + 0.1, 1.285, -0.1);
const plaque = k.sign('SGT. STUBBY', 0.9, 0.26, { bg: '#f4e9b8' }); plaque.position.set(MX + 0.1, 0.38, 0.32); scene.add(plaque);

// ---------- personajes ----------
const dog = makeDog(), hd = { dog: V(0, 0, 0), h1: V(0, 0, 0), h2: V(0, 0, 0), h3: V(0, 0, 0), of: V(0, 0, 0), sp: V(0, 0, 0), wd: V(0, 0, 0), nu: V(0, 0, 0), p1: V(0, 0, 0) };
const DS = 0.92;
const soldier = (o, hair) => { const t = makeToon({ shirt: o.shirt ?? KH, hair, mustache: !!o.mustache, hat: null, detail: ['collar', 'belt', 'buttons'], trim: 0xcbbf8a }); scene.add(t.root); helmet(t, o.helm ?? OLIVE); return t; };
const S1 = soldier({ shirt: 0x9a8a55 }, 0x4a3222), S2 = soldier({ shirt: 0x8d7f4a, mustache: true }, 0x23262d), S3 = soldier({ shirt: 0xa3945c, helm: 0x6f7340 }, 0xb07a3a);
const WND = soldier({ shirt: 0x8d7f4a }, 0x6b4a2a);
const OFF = makeToon({ shirt: 0x6d6a44, hair: 0x6b6b6b, mustache: true, hat: { type: 'kepi', color: 0x6d6a44, band: 0x3a2c1a }, detail: ['collar', 'belt', 'buttons', 'badge'], trim: 0xffd23a }); scene.add(OFF.root);
const SPY = makeToon({ shirt: 0x6d747d, hair: 0x23262d, mustache: true, hat: { type: 'kepi', color: 0x59606a, band: 0x2a2f38 }, detail: ['collar', 'buttons', 'belt'], trim: 0xb9bfc8 }); scene.add(SPY.root);
const NURSE = makeToon({ shirt: 0xffffff, hair: 0x6b4a2a, detail: ['collar', 'apron'], trim: 0xffffff }); scene.add(NURSE.root);
const PRES = [0, 1, 2].map(i => { const t = makeToon({ shirt: [0x23262d, 0x2f3340, 0x1e2230][i], hair: [0xdcdcdc, 0x4a3222, 0x9aa0a8][i], mustache: i !== 1, hat: { type: 'top', color: 0x15171c, band: 0x8f2433 }, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(t.root); return t; });
const VIS = makeToon({ shirt: 0xb5654a, hair: 0x23262d, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['collar', 'buttons'] }); scene.add(VIS.root);
const VIS2 = makeToon({ shirt: 0x6a8fd0, hair: 0xc98a3a, detail: ['collar'] }); scene.add(VIS2.root);
const crowd = [
  { toon: { shirt: 0xb5654a, hair: 0x23262d, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['buttons'] }, cx: PX, z: -1.9, speed: 0.4, off: 2, dir: 1 },
  { toon: { shirt: 0x6a8fd0, hair: 0xc98a3a, detail: ['collar'] }, cx: PX, z: -2.1, speed: 0.35, off: 7, dir: -1 },
  { toon: { shirt: 0xd9b23a, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['belt'] }, cx: PX, z: -1.8, speed: 0.5, off: 11, dir: 1 },
  { toon: { shirt: 0x8a6bbf, hair: 0x6b4a2a, detail: ['apron'], trim: 0xffffff }, cx: PX + 2, z: -2.2, speed: 0.3, off: 4, dir: -1 },
].map(o => k.walker({ ...o, span: 14, pose: (t, px) => ({ handR: V(px + 0.3, 1.55 + 0.12 * Math.sin(t * 6 + o.off), o.z + 0.3), wR: 1, mood: 'happy' }) }));
const drill = [-1, 0, 1].map(i => k.walker({ toon: { shirt: KH, hair: 0x4a3222, detail: ['collar', 'belt'], trim: 0xcbbf8a }, cx: YX, z: -2.5 - i * 0.2, speed: 0.55, off: i * 2.2, dir: 1, span: 12 }));
drill.forEach(t => helmet(t));
const mkMask = () => { const g = new THREE.Group(); g.visible = false; scene.add(g);
  const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), flat(0x6d6a44)), 0.012); f.scale.set(1, 1.15, 0.8); g.add(f);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), basic(0xcfeaf7)); l.position.set(s * 0.04, 0.02, 0.085); g.add(l); }
  const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 8), flat(0x4a4f5a)), 0.008); h.position.set(0, -0.12, 0.05); g.add(h); return g; };
const masks = [mkMask(), mkMask(), mkMask()];
const coatWrap = new THREE.Group(); scene.add(coatWrap);                      // el abrigo del soldado con el perro adentro
{ const w = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), flat(KHD)), 0.02); w.scale.set(1.0, 0.82, 0.75); coatWrap.add(w);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8), INK); b.position.set(0, 0.1, 0.25); coatWrap.add(b); }
coatWrap.visible = false;
const stretch = k.puffs(4), dustB = k.puffs(4);
const qMark = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.5), bang2 = k.glyph('!', '#ffd23a', 0.5), bang3 = k.glyph('!', '#ffd23a', 0.5);
const sparks = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.22));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const sweatAt = (on, pos, t) => sweat.forEach((m, i) => { const u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(pos.x + s * (0.3 + 0.25 * u), pos.y + 0.22 + 0.3 * u - 0.6 * u * u, 0.3); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const D = (p, t, o = {}) => {
  dog.root.visible = true;
  dog.coat.visible = o.coat ?? false; dog.helm.visible = o.helm ?? false; dog.medals.visible = !!o.medals; dog.chev.visible = !!o.chev;
  dog.pose({ t, blink: blinkAt(t, 0.7), ...p }); dog.root.scale.multiplyScalar(o.s ?? DS); dog.head(hd.dog);
};
const bark = (t, amp = 0.2, f = 14) => ({ mood: 'pant', nod: amp * Math.max(0, Math.sin(t * f)) , wag: 0.4 });

// =====================================================================================
// TRINCHERA (inicio, centro y cierre)
// =====================================================================================
const trCover = (tn, x, t, kk, t0, face, hopT) => {
  const dive = prog(t, t0, t0 + 0.45), z = lerp(0.1, -0.7, dive);
  const cr = 0.4 + 0.3 * dive;
  P(tn, { x, z, face, squash: breathe(t, kk) * settle(t, t0 + 0.5, 0.08), crouch: cr, lean: 0.15 * dive, y: hop(t, hopT, 0.1, 0.35),
    handL: ha(x - 0.3, 1.5 - 0.3 * cr, z), wL: 1, handR: ha(x + 0.3, 1.5 - 0.3 * cr, z), wR: 1, look: V(0, 0.6, 3.0), ...moodAt(t, [[0, 'surprised'], [t0 + 0.6, 'worried']]) }, t, kk);
};
function poseTrenchA(t) {                                         // 0 a 10,4 s
  const sniff = ins(t, T.mus - 99, 99) ? 0 : 1;
  const duck = t < 3.1 ? 3.1 : 3.1;
  trCover(S2, -0.55, t, 1.1, 3.2, 0.5, 0.3); trCover(S3, 0.55, t, 2.3, 3.4, -0.5, 0.45);
  if (t < ladT + 2.0) {
    D({ x: 0, z: 1.1, face: 0.45, y: hop(t, 0.35, 0.06, 0.3) + hop(t, 1.1, 0.05, 0.3) + hop(t, 2.1, 0.05, 0.3), ...bark(t), look: t < 3 ? toCam(V(0, 0.5, 0)) : V(1.4, 0.7, 3.0), squash: settle(t, 0.5, 0.06) }, t, { coat: true, helm: true });
  } else if (t < c[1]) {
    D({ x: 0.05, z: 1.1, face: 0.4, ...bark(t, 0.16, 15), look: toCam(V(0, 0.5, 0)) }, t, { coat: true, helm: true });
  } else {                                                          // olfatea: algo que nadie más siente
    const smell = prog(t, olidoT - 0.2, olidoT + 0.4);
    D({ x: 0, z: 1.1, face: lerp(0.3, 0.6, smell), look: t < callT ? toCam(V(0, 0.5, 0)) : t < olidoT ? V(1.2, 0.9, 3.0) : V(3.0, 1.6, 0.4), nod: 0.05 * Math.sin(t * 9) * smell, wag: 0.3,
      mood: t > olidoT + 0.9 ? 'surprised' : 'neutral', tilt: 0.12 * smell }, t, { coat: true, helm: true });
  }
}
function poseTrenchB(t) {                                          // 26,55 a 37,5 s (también el cierre)
  const x1 = -0.7, x2 = 0.7, x3 = 0;
  const calm = t < obuT;
  const pre = t - c[5];
  const ob = prog(t, obuT - 0.1, obuT + 0.4), gas = prog(t, gasT - 0.3, gasT + 0.6), msk = prog(t, lad2T + 0.2, masT + 0.2);
  const barkOn = ins(t, obuT + 0.4, c[6]) || t >= lad2T - 0.1;
  // soldados: 1 (S1 izquierda), 2 (S2 derecha) y 3 (S3 al fondo)
  const defs = [[S1, x1, 0.15, 0.5, 1.4], [S2, x2, 0.15, -0.5, 2.6], [S3, x3, -0.75, 0.0, 3.7]];
  defs.forEach(([tn, x, z0, face, kk], i) => {
    const crouch = 0.45 * ob * (1 - gas) + 0.1 * gas, z = lerp(z0, z0, 0);
    const mk = masks[i], hasM = msk > 0.05;
    const p = { x, z, face, squash: breathe(t, kk) * settle(t, obuT + 0.2, 0.06), crouch, lean: 0.12 * ob * (1 - gas), look: V(0, 0.8, 3.0),
      handL: ha(x - 0.3, 1.5 - 0.5 * crouch, z), wL: ob > 0.05 && gas < 0.5 ? 1 : 0.0, handR: ha(x + 0.3, 1.5 - 0.5 * crouch, z), wR: ob > 0.05 && gas < 0.5 ? 1 : 0.0,
      ...moodAt(t, [[0, 'neutral'], [obuT, 'surprised'], [gasT, 'worried'], [masT + 0.4, 'worried']]) };
    if (msk > 0.05) { p.handR = ha(x + (x < 0 ? 0.3 : -0.3), 1.35 + 0.15 * (1 - msk), z); p.wR = 1; p.handL = ha(x - 0.3, 1.0, z); p.wL = 0.7; }
    P(tn, p, t, kk);
    mk.visible = hasM; if (hasM) { tn.hand(1, tmp); mk.position.copy(tmp).add(tmp2.set(x < 0 ? 0.02 : -0.02, 0.02, 0.1)); mk.rotation.y = 0.2 * Math.sin(t * 6 + i); mk.scale.setScalar(Math.max(back(lin(t, lad2T + 0.2 + 0.12 * i, lad2T + 0.5 + 0.12 * i)), 0.001)); }
  });
  const rs = prog(t, rarT, rarT + 0.5);
  D({ x: 0, z: 1.1, face: 0.4, up: 0, ...(barkOn ? bark(t, 0.2, 14) : { mood: calm ? 'neutral' : 'surprised' }), wag: 0.5,
    look: t < obuT ? V(2.2, 1.0, 2.5) : toCam(V(0, 0.5, 0)), tilt: t >= detT && t < lad2T ? 0.1 * Math.sin(t * 3) : 0,
    y: hop(t, obuT + 0.5, 0.06, 0.3) + hop(t, lad2T + 0.1, 0.05, 0.3),
    ...(ins(t, detT - 0.1, lad2T - 0.1) ? { mood: 'worried', nod: -0.05 * Math.sin(t * 8) } : {}) }, t, { coat: true, helm: true });
}
// gas y humo de obuses
function trenchFx(t) {
  const hint = prog(t, 7.6, 9.6) * (t < T.camp ? 1 : 0);
  const full = ins(t, T.tr2, T.nml) ? prog(t, gasT - 0.4, gasT + 0.8) * (1 - prog(t, T.nml - 0.3, T.nml)) : 0;
  const a = Math.max(hint * 0.55, full);
  gasPuffs.forEach((m, i) => {
    const u = m.userData, vis = a > 0.02 && !(hint > 0 && full === 0 && u.dx < 0.4 && i % 2 === 0);
    m.visible = vis; if (!vis) return;
    const drift = 0.18 * Math.sin(t * 0.7 + i * 1.4), s = 0.75 + 0.4 * a + 0.05 * Math.sin(t * 1.3 + i);
    m.position.set(TX + u.dx + drift + (1 - a) * 0.8, u.y + 0.06 * Math.sin(t * 0.9 + i), u.z); m.scale.setScalar(s * (hint > 0 && full === 0 ? 0.65 : 1)); m.material.opacity = 0.34 * a;
  });
  smokes.forEach((m, i) => { const u = (t - (obuT + 0.1 + i * 0.5)) / 1.6, on = u > 0 && u < 1 && t < c[6]; m.visible = on; if (!on) return; m.position.y = 0.9 + 1.1 * u; m.scale.setScalar(0.7 + 1.4 * u); m.material.opacity = 0.4 * (1 - u); });
}

// =====================================================================================
// CAMPUS
// =====================================================================================
function poseCampus(t) {
  const x0 = YX, enter = lin(t, T.camp + 0.2, T.camp + 1.4);
  const crouch = prog(t, soldT + 0.15, encT + 0.1), up = prog(t, adopT - 0.1, adopT + 0.35);
  const sx = x0 + 0.25;
  // el soldado
  P(S1, { x: sx, z: 0.35, face: lerp(-0.3, -0.5, crouch), squash: breathe(t, 1) * settle(t, T.camp + 1.5, 0.08), crouch: 0.55 * crouch * (1 - up), lean: 0.2 * crouch * (1 - up),
    look: t < T.camp + 1.2 ? V(x0 - 2.0, 0.6, 2.6) : V(sx - 0.8, 0.35, 0.8),
    handR: crouch > 0.3 && up < 0.5 ? ha(sx - 0.7, 0.45 + 0.04 * Math.sin(t * 9), 0.35) : null, wR: crouch > 0.3 && up < 0.5 ? 1 : 0,
    handL: up > 0.2 ? ha(sx - 0.3, 1.15, 0.5) : null, wL: up > 0.2 ? 1 : 0,
    ...moodAt(t, [[0, 'surprised'], [soldT, 'neutral'], [encT + 0.2, 'happy']]), y: hop(t, adopT, 0.14, 0.4) }, t, 1.4);
  S1.head.getWorldPosition(hd.h1);
  // el perro: llega trotando, husmea, se hace amigo
  const w = go(t, T.camp + 0.2, T.camp + 1.4, x0 - 2.4, x0 - 0.55, 0.3);
  if (t < T.camp + 1.5) D({ ...w, z: 0.4, face: PI / 2 - 0.3, walk: 1, wag: 0.6, mood: 'pant', look: V(sx, 0.9, 0.5) }, t, { s: DS });
  else D({ x: x0 - 0.55 - 0.1 * up, z: 0.4, face: lerp(1.0, 0.45, crouch), wag: 1, mood: crouch > 0.5 ? 'happy' : 'pant', look: crouch > 0.3 ? V(sx - 0.7, 1.0, 0.5) : V(sx, 1.0, 0.4), sit: 0, up: up * 0.9, y: hop(t, adopT + 0.3, 0.1, 0.35), tilt: 0.12 * Math.sin(t * 3) }, t, {});
  sparks.forEach((m, i) => { const on = popIn(t, adopT, adopT + 0.9) * (0.6 + 0.4 * Math.sin(t * 9 + i)); k.glyphAt(m, tmp2.set(x0 - 0.3, 0.9, 0.4), [-0.35, 0.35, -0.2, 0.25][i], [0.3, 0.4, 0.05, 0.12][i], on, t * 1.5 + i); });
}

// =====================================================================================
// BARCO
// =====================================================================================
function poseShip(t) {
  const x0 = SX, hid = prog(t, escT - 0.1, escT + 0.5), walkOn = lin(t, escT + 0.3, c[4] - 0.35), reveal = prog(t, descT, descT + 0.5);
  const sx = lerp(x0 - 1.4, x0 + 1.0, lin(t, escT + 0.15, escT + 1.5));
  const walking = ins(t, escT + 0.2, escT + 1.55);
  const hx = walking ? sx : (t < escT ? x0 - 1.4 : x0 + 1.0);
  const wk = walking ? { walk: 1, phase: Math.abs(hx - (x0 - 1.4)) / 0.9, stride: 0.38 } : {};
  const toDock = t < ofiT + 0.1 ? 1 : 0;
  // el soldado
  P(S1, { x: hx, z: 0.5, ...wk, face: walking ? 0.9 : lerp(0.35, 0.9, hid), squash: breathe(t, 1) * settle(t, ofiT + 0.1, 0.06), crouch: 0.3 * Math.sin(prog(t, escT, escT + 0.5) * PI) * (1 - reveal),
    look: t < escT ? V(x0 - 3.0, 1.5, 3.0) : walking ? V(hx + 1.5, 1.4, 3.0) : t < ofiT + 0.8 ? V(hx + 1.4, 1.4, 2.8) : V(hx + 1.4, 1.4, 2.8),
    handL: hid > 0.05 && reveal < 0.9 ? ha(hx - 0.28, 1.0, 0.7) : null, wL: hid > 0.05 && reveal < 0.9 ? 1 : 0, handR: hid > 0.05 && reveal < 0.9 ? ha(hx + 0.28, 1.0, 0.7) : null, wR: hid > 0.05 && reveal < 0.9 ? 1 : 0,
    ...(t >= quedT - 0.15 ? { y: hop(t, quedT, 0.14, 0.4) + hop(t, quedT + 0.7, 0.1, 0.35), handL: ha(hx - 0.4, 1.95, 0.5), wL: 1, handR: ha(hx + 0.4, 1.95, 0.5), wR: 1, mood: 'happy', mood2: 'happy', mix: 1 } : moodAt(t, [[0, 'worried'], [escT, 'worried'], [ofiT, 'surprised'], [descT + 0.8, 'neutral']])) }, t, 1.4);
  S1.head.getWorldPosition(hd.h1);
  // el perro: a los pies, después bajo el abrigo, después saluda
  const bulge = hid * (1 - reveal);
  coatWrap.visible = bulge > 0.1;
  if (bulge > 0.1) {
    coatWrap.position.set(hx + 0.12, 0.92, 0.82); coatWrap.scale.set(Math.max(bulge, 0.001) * 1.3, Math.max(bulge, 0.001), Math.max(bulge, 0.001)); coatWrap.rotation.y = 0.0;
    D({ x: hx - 0.12, y: 0.8 + 0.02 * Math.sin(t * 5), z: 0.85, face: 1.1, lie: 1, squash: 1, mood: t > abrT - 0.3 && t < ofiT ? 'pant' : 'worried', look: toCam(V(hx, 1.0, 0)), wag: 0, nod: 0.05 * Math.sin(t * 7) }, t, { s: 0.7 });
  } else {
    const fall = prog(t, descT, descT + 0.45);
    const dx = hx + 0.8, face = lerp(0.2, -0.45, prog(t, descT, descT + 0.3));
    if (t < escT - 0.1) D({ x: hx + 0.7, z: 0.9, face: 0.4, sit: 1, wag: 0.8, mood: 'worried', look: V(hx, 1.4, 1.0), droop: 0.2 }, t, {});
    else D({ x: dx, z: 0.8, y: reveal > 0 && fall < 1 ? 0.7 * (1 - fall) + hop(t, descT + 0.4, 0.04, 0.3) : 0, face, sit: prog(t, descT + 0.45, descT + 0.75), wag: 1, salute: win(t, salT - 0.2, quedT + 0.35, 0.2),
      mood: t > quedT ? 'happy' : 'pant', look: t < salT - 0.3 ? V(hx + 1.2, 1.4, 2.0) : toCam(V(dx, 0.5, 0)), tilt: 0.1 * Math.sin(t * 3) }, t, {});
  }
  // el oficial
  if (t >= ofiT - 0.4) {
    const ow = go(t, ofiT - 0.4, ofiT + 0.9, x0 + 6.3, x0 + 2.8, 0.4), stopped = t > ofiT + 1.0;
    P(OFF, { ...ow, ...(stopped ? { x: x0 + 2.8, walk: 0 } : {}), z: 0.4, face: stopped ? -0.7 : -PI / 2, look: V(hx + 0.2, 1.5, 2.2), handR: stopped ? ha(x0 + 2.5, 1.3, 0.5) : null, wR: stopped ? win(t, descT + 0.3, descT + 1.2, 0.2) : 0,
      squash: breathe(t, 3) * settle(t, ofiT + 1.0, 0.06), y: hop(t, descT + 0.2, 0.1, 0.35),
      ...moodAt(t, [[0, 'angry'], [descT + 0.1, 'surprised'], [salT + 0.2, 'sly'], [quedT, 'happy']]) }, t, 3.3);
    OFF.head.getWorldPosition(hd.of);
  } else hide(OFF);
  k.glyphAt(bang, hd.of, 0.45, 0.35, ins(t, descT, descT + 1.0) ? popIn(t, descT + 0.05, descT + 1.0) : 0, 0.1 * Math.sin(t * 8));
  sweatAt(ins(t, escT + 0.3, ofiT + 0.3), hd.h1, t);
}

// =====================================================================================
// TIERRA DE NADIE: el herido y el espía
// =====================================================================================
function poseNML(t) {
  const x0 = NX, spy = t >= T.spy;
  const dw = go(t, T.nml, T.nml + 1.0, x0 - 3.2, x0 - 0.6, 0.4);
  // el soldado sentado y cansado contra el montículo
  P(WND, { x: x0 + 0.35, z: 0.25, face: 0.2, squash: breathe(t, 2) * settle(t, T.nml, 0.04), crouch: 0.6, lean: -0.15, look: t < heriT + 0.4 ? V(x0 - 2.0, 0.5, 2.5) : toCam(V(x0 + 0.35, 1.4, 0)),
    handR: t > heriT ? ha(x0 + 0.75, 1.4 + 0.15 * Math.sin(t * 6), 0.25) : null, wR: t > heriT ? 1 : 0, handL: ha(x0 - 0.1, 0.45, 0.25), wL: 1,
    ...moodAt(t, [[0, 'worried'], [heriT + 0.5, 'happy']]) }, t, 5.2);
  WND.head.getWorldPosition(hd.wd);
  if (!spy) {
    if (t < T.nml + 1.15) D({ ...dw, z: 0.7, face: PI / 2 - 0.35, walk: 1, wag: 0.5, mood: 'pant', look: V(x0 - 0.2, 0.9, 1.0) }, t, { coat: true, helm: true });
    else D({ x: x0 - 0.6, z: 0.7, face: 0.45, wag: 0.8, ...(t > heriT - 0.3 ? bark(t, 0.2, 13) : { mood: 'pant' }), look: toCam(V(x0 - 0.6, 0.5, 0)), y: hop(t, heriT, 0.07, 0.3) }, t, { coat: true, helm: true });
    // dos compañeros llegan corriendo por ayuda
    const rn = go(t, tierT - 0.4, T.spy - 0.1, x0 - 6.0, x0 - 2.4, 0.7);
    P(S2, { ...rn, z: 0.2, mood: 'surprised', handL: null, wL: 0 }, t, 6.1); P(S3, { ...rn, x: rn.x - 0.9, z: 0.1, mood: 'surprised' }, t, 7.3);
    if (t < tierT - 0.4) hide(S2, S3);
    hide(SPY, S1);
    k.glyphAt(bang2, hd.wd, 0.45, 0.35, ins(t, T.nml + 1.0, T.spy) ? popIn(t, T.nml + 1.1, heriT + 1.5) : 0, 0.1 * Math.sin(t * 8));
  } else {
    hide(WND);
    // el espía: se arrastra con un mapa, el perro lo sorprende
    const sx = x0 + 0.4, jump = prog(t, espT - 0.55, espT - 0.05), caught = prog(t, espT - 0.1, espT + 0.35);
    const sw = go(t, T.spy, espT - 0.5, x0 + 0.95, sx, 0.3);
    P(SPY, { ...(t < espT - 0.5 ? sw : { x: sx, walk: 0, face: -0.9 }), z: 0.3, face: t < espT - 0.3 ? -PI / 2 : lerp(-PI / 2, -0.2, prog(t, espT - 0.3, espT + 0.1)), crouch: 0.3 * (1 - caught), lean: 0.12 * (1 - caught),
      look: t < espT - 0.3 ? V(sx - 2.2, 1.0, 3.0) : toCam(V(sx, 1.4, 0)),
      handL: t >= espT ? ha(sx - 0.42, 1.95, 0.3) : ha(sx - 0.1, 0.85, 0.5), wL: 1, handR: t >= espT ? ha(sx + 0.42, 1.95, 0.3) : ha(sx + 0.3, 0.9, 0.4), wR: 1,
      ...moodAt(t, [[0, 'sly'], [espT - 0.3, 'surprised'], [alemT, 'worried']]) }, t, 8.4);
    SPY.head.getWorldPosition(hd.sp);
    const dx = lerp(x0 - 1.1, sx - 0.75, jump);
    D({ x: dx, z: 0.7, y: 0.45 * 4 * jump * (1 - jump) + hop(t, espT + 0.5, 0.08, 0.3), face: lerp(0.5, PI / 2 - 0.5, jump) * (t < espT + 0.5 ? 1 : 0) + (t >= espT + 0.5 ? 0.55 : 0), wag: 1, mood: 'pant', look: t < espT ? V(sx, 1.2, 0.5) : toCam(V(dx, 0.5, 0)), nod: 0.15 * Math.max(0, Math.sin(t * 15)) }, t, { coat: true, helm: true });
    // los soldados llegan
    const rn = go(t, espT + 0.9, c[9] - 0.2, x0 - 6.0, x0 - 2.1, 0.7);
    if (t > espT + 0.8) { P(S2, { ...rn, z: 0.35, mood: 'happy' }, t, 6.1); P(S3, { ...rn, x: rn.x - 0.9, z: 0.25, mood: 'happy' }, t, 7.3); } else hide(S2, S3);
    hide(S1);
    sweatAt(t > espT + 0.2, hd.sp, t);
    k.glyphAt(bang3, hd.sp, 0.38, 0.6, ins(t, espT + 0.1, espT + 1.1) ? popIn(t, espT + 0.15, espT + 1.1) : 0, 0.1 * Math.sin(t * 8));
  }
}

// =====================================================================================
// HOSPITAL
// =====================================================================================
function poseHosp(t) {
  const x0 = HX, sarg = prog(t, sargT - 0.5, sargT), cot0 = x0 - 0.1;
  const rec = prog(t, recT - 0.2, recT + 0.5);
  // el perro, recostado en la cama y después sentado con el abrigo
  D({ x: cot0, y: 0.62, z: 0.1, face: 0.15, lie: 1 - rec, sit: rec, wag: rec * 0.9, droop: 0.4 * (1 - rec), look: toCam(V(cot0, 0.5, 0)), mood: t < recT ? 'worried' : 'happy', salute: win(t, sargT + 0.4, c[10] - 0.2, 0.2), tilt: 0.08 * Math.sin(t * 2.5) },
    t, { coat: t >= sargT - 0.3, medals: t >= sargT - 0.3, chev: t >= sargT - 0.3, s: DS });
  // la enfermera
  P(NURSE, { x: cot0 - 1.05, z: 0.25, face: 0.7, squash: breathe(t, 2), look: toCam(V(cot0, 0.9, 0)), handR: ha(cot0 - 0.5, 0.9 + 0.04 * Math.sin(t * 5), 0.4), wR: 1, ...moodAt(t, [[0, 'worried'], [recT, 'happy']]) }, t, 3.1);
  // los soldados lo saludan
  const sal = prog(t, sargT - 0.15, sargT + 0.3);
  [[S1, x0 + 0.8, -0.5, 1.4], [S2, x0 + 1.35, -0.3, 2.6], [S3, x0 - 1.8, 0.4, 3.7]].forEach(([tn, x, face, kk], i) => {
    if (t < sargT - 1.4) { tn.root.visible = false; return; }
    const enter = go(t, sargT - 1.4 + 0.12 * i, sargT - 0.3 + 0.12 * i, x + (x > x0 ? 2.6 : -2.6), x, 0.5);
    P(tn, { ...enter, z: 0.35, ...(enter.walk < 0.05 ? { face } : {}), handR: ha(x + (i === 2 ? 0.25 : -0.25), 1.58 + 0.02 * Math.sin(t * 8), 0.4), wR: sal, mood: 'happy', y: hop(t, sargT + 0.35 + 0.1 * i, 0.08, 0.3) }, t, kk);
  });
  k.glyphAt(qMark, tmp2.copy(hd.dog), 0.1, 0.45, 0, 0);
}

// =====================================================================================
// DESFILE
// =====================================================================================
function posePar(t) {
  const x0 = PX, g = go(t, T.par, presT + 0.3, x0 - 5.0, x0 + 1.6, 0.34), stop = t >= presT + 0.3;
  const gx = stop ? x0 + 1.6 : g.x;
  D({ ...(stop ? { x: gx, face: 0.75, walk: 0 } : { ...g, walk: 1 }), z: 0.7, wag: 1, mood: 'happy', look: stop ? V(x0 + 3.4, 1.7, 0.3) : toCam(V(gx, 0.5, 0)), y: stop ? hop(t, presT + 0.7, 0.07, 0.3) : 0,
    salute: stop ? win(t, presT + 0.55, c[11] - 0.05, 0.2) : 0 }, t, { coat: true, medals: true, chev: true });
  [[S1, -1.4, 0.4, 1.4], [S2, -2.4, 0.9, 2.6], [S3, -3.3, 0.2, 3.7]].forEach(([tn, dx, z, kk]) => {
    const w = go(t, T.par + 0.05 * -dx, presT + 0.3, x0 - 5.0 + dx, x0 + 1.6 + dx, 0.34);
    const arr = t >= presT + 0.3;
    P(tn, { ...(arr ? { x: x0 + 1.6 + dx, walk: 0, face: 0.4 } : w), z, handR: ha((arr ? x0 + 1.6 + dx : w.x) + 0.3, 1.55 + 0.12 * Math.sin(t * 6 + kk), z), wR: 1, mood: 'happy', look: arr ? V(x0 + 3.6, 1.6, 3.0) : V(w.x + 1.4, 1.4, 3.0) }, t, kk);
  });
  S1.head.getWorldPosition(hd.h1);
  // los tres presidentes en la tribuna: se sacan el sombrero
  const bow = prog(t, consT - 0.2, consT + 0.3);
  PRES.forEach((tn, i) => {
    const x = x0 + 2.8 + i * 0.65;
    P(tn, { x, y: 0.4, z: -0.85, face: -0.35 + i * 0.1, squash: breathe(t, i), look: V(x0 + 1.4, 0.6, 1.5), handR: ha(x - 0.1, 1.2 + 0.7 * bow, -0.85), wR: bow, handL: ha(x + 0.3, 1.0, -0.85), wL: 0.8,
      y: 0.4 + hop(t, consT + 0.3 + 0.1 * i, 0.08, 0.35), ...moodAt(t, [[0, 'neutral'], [consT, 'happy']]) }, t, 1.7 + i);
  });
  PRES[0].head.getWorldPosition(hd.p1);
  confetti.forEach((m, i) => { const d = m.userData, f = (t * (0.45 + 0.3 * d.c) + d.a) % 1; m.visible = true;
    m.position.set(x0 - 3.0 + 9.0 * ((d.b + 0.04 * Math.sin(t * 0.8 + i)) % 1), 3.4 - 3.3 * f, -1.0 + 1.6 * ((d.a * 7.3 + d.c) % 1)); m.rotation.z = t * (2 + d.c * 3) + i; m.rotation.y = t * 3 + i; });
}

// =====================================================================================
// MUSEO
// =====================================================================================
function poseMus(t) {
  D({ x: MX + 0.1, y: 0.62, z: -0.1, face: 0.12, sit: 1, wag: 0, look: toCam(V(MX + 0.1, 0.5, 0)), mood: 'neutral', blink: 0, tilt: 0 }, 0, { coat: true, medals: true, chev: true, s: 1.0 });
  const w = go(t, T.mus, T.mus + 1.6, MX - 3.0, MX - 0.9, 0.4), stop = t > T.mus + 1.7;
  P(VIS, { ...(stop ? { x: MX - 0.9, walk: 0 } : w), z: 1.2, face: stop ? 0.55 : PI / 2, look: stop ? V(MX + 0.1, 0.9, 0.6) : V(w.x + 1.5, 1.3, 3.0), mood: stop ? 'happy' : 'neutral', squash: stop ? breathe(t, 1) : w.squash, handR: stop ? ha(MX - 0.5, 1.1, 1.2) : null, wR: stop ? 0.6 : 0 }, t, 2.2);
  const w2 = go(t, T.mus + 0.3, T.mus + 1.9, MX + 3.4, MX + 1.1, 0.4), st2 = t > T.mus + 2.0;
  P(VIS2, { ...(st2 ? { x: MX + 1.1, walk: 0 } : w2), z: 1.3, face: st2 ? -0.55 : -PI / 2, look: st2 ? V(MX + 0.1, 0.9, 0.6) : V(w2.x - 1.5, 1.3, 3.0), mood: st2 ? 'happy' : 'neutral', squash: st2 ? breathe(t, 2) : w2.squash }, t, 3.3);
  sparks.forEach((m, i) => { const on = popIn(t, T.mus + 0.5, T.mus + 2.5) * (0.6 + 0.4 * Math.sin(t * 9 + i)); k.glyphAt(m, tmp2.set(MX + 0.1, 1.5, 0.9), [-0.55, 0.55, -0.35, 0.4][i], [0.45, 0.5, -0.05, 0.1][i], on, t * 1.5 + i); });
}

// ---------- cámara ----------
const close = (t, x, z = 0.35, ly = 1.55, d = 3.0, o = {}) => ({ t, pos: [x, ly, z + d], look: [x, ly, z], ...o });
const med = (t, x, z = 0.35, d = 4.8, ly = 1.3, o = {}) => ({ t, pos: [x, ly, z + d], look: [x, ly, z], ...o });
const gen = (t, x, z = 0.35, d = 8.0, ly = 1.45, o = {}) => ({ t, pos: [x, ly, z + d], look: [x, ly - 0.15, z], ...o });
const low = (t, x, z = 0.35, d = 4.0, o = {}) => ({ t, pos: [x, 0.5, z + d], look: [x, 1.9, z], ...o });
const det = (t, x, y, z = 0.4, d = 2.0, o = {}) => ({ t, pos: [x, y, z + d], look: [x, y, z], ...o });
const shots = [
  // 1) trinchera: el gancho
  gen(0, TX, 0.8, 5.0, 1.1),
  close(1.6, TX + 0.05, 1.1, 0.6, 2.4),
  low(2.4, TX, 0.5, 3.4),
  med(3.2, TX, -0.3, 5.8, 1.1),
  det(4.1, TX + 0.25, 0.5, 1.1, 1.5),
  med(c[1], TX, 0.9, 5.4, 1.0),
  close(6.3, TX, 1.1, 0.75, 2.4),
  gen(callT - 0.05, TX, 0.7, 5.6, 1.2),
  det(8.0, TX + 0.3, 0.7, 1.1, 1.6),
  med(8.9, TX + 0.1, 0.9, 5.4, 1.0),
  close(9.6, TX, 1.1, 0.7, 2.2),
  // 2) campus
  gen(T.camp, YX - 0.6, 0.4, 5.2, 1.2, { cut: true }),
  med(11.3, YX - 0.3, 0.4, 4.2, 0.95),
  low(12.1, YX - 0.1, 0.4, 4.0),
  close(12.9, YX - 0.1, 0.4, 0.9, 3.0),
  det(13.6, YX - 0.4, 0.8, 0.4, 2.4),
  med(14.2, YX - 0.15, 0.4, 5.2, 1.45),
  // 3) barco
  gen(T.ship, SX - 0.9, 0.7, 5.6, 1.15, { cut: true }),
  close(16.2, SX - 1.4, 0.5, 1.5, 2.8),
  med(escT - 0.05, SX - 0.6, 0.7, 5.4, 1.1),
  { t: franT - 0.4, pos: [SX + 0.35, 1.2, 6.0], look: [SX + 0.35, 1.1, 0.8], glide: true },
  det(19.15, SX + 1.0, 1.35, 0.8, 3.4),
  med(ofiT, SX + 1.8, 0.5, 6.2, 1.2),
  med(21.0, SX + 2.3, 0.5, 5.0, 1.3),
  med(22.2, SX + 1.8, 0.6, 6.6, 1.0),
  det(23.4, SX + 1.8, 0.7, 0.8, 2.6),
  med(24.7, SX + 1.8, 0.5, 6.6, 1.3),
  gen(quedT - 0.05, SX + 1.8, 0.5, 7.0, 1.4),
  // 4) trinchera: lo más raro
  gen(T.tr2, TX, 0.5, 5.8, 1.2, { cut: true }),
  close(27.7, TX, 1.1, 0.7, 2.4),
  low(obuT + 0.05, TX, 0.5, 4.8),
  med(29.5, TX, 0.0, 5.8, 1.1),
  det(30.5, TX + 0.25, 0.5, 1.1, 1.5),
  med(31.1, TX, 0.2, 5.8, 1.1),
  gen(gasT - 0.1, TX, 0.5, 5.8, 1.35),
  det(detT, TX + 0.3, 0.7, 1.1, 1.6),
  close(34.3, TX, 1.1, 0.75, 2.4),
  med(lad2T - 0.1, TX, 0.2, 5.8, 1.15),
  gen(36.0, TX, 0.4, 5.8, 1.35),
  med(masT + 0.1, TX, 0.3, 5.8, 1.2),
  // 5) tierra de nadie
  gen(T.nml, NX - 0.1, 0.4, 5.4, 1.2, { cut: true }),
  med(38.7, NX - 0.1, 0.4, 4.4, 1.0),
  close(39.5, NX - 0.5, 0.7, 0.7, 2.7),
  // 6) el espía
  gen(T.spy, NX - 0.3, 0.4, 6.4, 1.3),
  med(41.2, NX - 0.2, 0.5, 6.2, 1.0),
  low(espT - 0.1, NX + 0.4, 0.4, 3.6),
  close(42.9, NX + 0.35, 0.3, 1.5, 3.9),
  med(43.5, NX - 0.5, 0.3, 6.2, 1.2),
  // 7) hospital
  gen(T.hosp, HX - 0.5, 0.4, 5.6, 1.2, { cut: true }),
  close(45.3, HX - 0.1, 0.1, 1.3, 3.4),
  med(sargT - 1.5, HX + 0.15, 0.2, 8.4, 1.2),
  close(47.15, HX - 0.1, 0.1, 1.3, 3.2),
  // 8) desfile
  gen(T.par, PX - 3.4, 0.6, 5.6, 1.1, { cut: true }),
  med(48.9, PX - 2.4, 0.6, 4.4, 1.1),
  { t: 49.6, pos: [PX - 1.0, 0.35, 5.0], look: [PX - 1.0, 1.0, 0.4] },
  close(50.3, PX - 0.9, 0.7, 0.85, 2.5),
  { t: presT - 0.3, pos: [PX + 2.6, 1.6, 8.2], look: [PX + 2.6, 1.4, 0.2], glide: true },
  med(51.25, PX + 3.4, 0.0, 4.8, 1.95),
  close(51.95, PX + 1.7, 0.7, 0.85, 2.4),
  // 9) museo
  gen(T.mus, MX - 0.2, 0.2, 5.6, 1.3, { cut: true }),
  low(53.5, MX + 0.1, 0.4, 4.2),
  med(54.3, MX + 0.1, 0.4, 6.0, 1.0),
  med(54.9, MX + 0.1, 0.6, 6.2, 1.2),
  // 10) cierre: igual que el cuadro 0
  gen(T.loop, TX, 0.8, 5.0, 1.1, { cut: true }),
  close(56.2, TX + 0.05, 1.1, 0.6, 2.4),
];
shots.sort((a, b) => a.t - b.t);
k.shots(shots);

// ---------- carteles ----------
tag({ text: 'Francia, 1918', big: true, off: BIG, from: -0.4, to: 1.55 });
tag({ text: '¡Alerta!', big: true, off: BIG, from: 2.5, to: c[1] - 0.05 });
tag({ text: '¡No era militar!', big: true, off: BIG, from: c[1] + 0.1, to: 6.2 });
tag({ text: 'Callejero', big: true, off: BIG, from: callT - 0.1, to: olidoT - 0.2 });
tag({ text: '¿Qué olía?', big: true, off: BIG, from: olidoT - 0.15, to: 9.5 });
tag({ text: 'Yale, 1917', big: true, off: BIG, from: T.camp + 0.05, to: 11.95 });
tag({ text: '¡Adoptado!', big: true, off: BIG, from: adopT - 0.15, to: T.ship - 0.05 });
tag({ text: 'Prohibido', big: true, off: BIG, from: T.ship + 0.05, to: escT - 0.1 });
tag({ text: 'Escondido', big: true, off: BIG, from: escT - 0.05, to: franT - 0.45 });
tag({ text: 'Francia', big: true, off: BIG, from: franT - 0.4, to: ofiT - 0.1 });
tag({ text: '¡Descubierto!', big: true, off: BIG, from: descT - 0.1, to: salT - 0.3 });
tag({ text: 'Saludó', big: true, off: BIG, from: salT - 0.3, to: quedT - 0.05 });
tag({ text: 'Pudo quedarse', big: true, off: BIG, from: quedT - 0.05, to: T.tr2 - 0.05 });
tag({ text: 'Lo más raro', big: true, off: BIG, from: T.tr2 + 0.05, to: 27.6 });
tag({ text: 'Obuses', big: true, off: BIG, from: obuT - 0.2, to: c[6] - 0.05 });
tag({ text: 'Gas', big: true, off: BIG, from: gasT - 0.15, to: detT - 0.1 });
tag({ text: 'Rastro de gas', big: true, off: BIG, from: detT - 0.05, to: 34.2 });
tag({ text: '¡Máscaras!', big: true, off: BIG, from: masT - 0.4, to: T.nml - 0.05 });
tag({ text: 'Tierra de nadie', big: true, off: BIG, from: T.nml + 0.05, to: heriT - 0.15 });
tag({ text: 'Heridos', big: true, off: BIG, from: heriT - 0.1, to: T.spy - 0.05 });
tag({ text: 'Según los relatos', big: true, off: BIG, from: IMPACT, to: espT - 0.1 });
tag({ text: '¡Espía alemán!', big: true, off: BIG, from: espT - 0.1, to: T.hosp - 0.05 });
tag({ text: 'Una granada', big: true, off: BIG, from: T.hosp + 0.05, to: recT - 0.1 });
tag({ text: 'Se recuperó', big: true, off: BIG, from: recT - 0.1, to: sargT - 0.45 });
tag({ text: '¡Sargento!', big: true, off: BIG, from: sargT - 0.4, to: T.par - 0.05 });
tag({ text: 'De vuelta en EE. UU.', big: true, off: BIG, from: T.par + 0.05, to: desfT + 0.6 });
tag({ text: '¡Celebridad!', big: true, off: BIG, from: desfT + 0.6, to: consT - 0.2 });
tag({ text: 'Tres presidentes', big: true, off: BIG, from: consT - 0.15, to: T.mus - 0.05 });
tag({ text: 'Smithsonian', big: true, off: BIG, from: T.mus + 0.05, to: washT - 0.1 });
tag({ text: 'Washington', big: true, off: BIG, from: washT - 0.1, to: 54.25 });
tag({ text: '¡Guau!', big: true, off: BIG, from: T.loop + 0.05, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(0.4, 'thud', 0.4); sfx(1.5, 'tap', 0.4); sfx(2.4, 'tap', 0.4);
sfx(adopT, 'pop', 0.5); sfx(escT, 'puff', 0.5); sfx(descT, 'pop', 0.7); sfx(salT, 'tap', 0.5); sfx(quedT, 'pop', 0.5);
sfx(obuT, 'thud', 0.7); sfx(obuT + 0.5, 'thud', 0.5); sfx(gasT, 'hiss', 0.5); sfx(masT, 'tap', 0.5);
sfx(heriT - 0.2, 'tap', 0.4);
sfx(IMPACT, 'riser_to', 1); sfx(IMPACT, 'boom', 0.65);
sfx(espT - 0.4, 'whoosh', 0.7); sfx(espT, 'thud', 0.6);
sfx(granT, 'thud', 0.8); sfx(sargT, 'pop', 0.7);
sfx(consT, 'tap', 0.5); sfx(T.loop, 'boom', 0.45); sfx(T.loop + 0.4, 'thud', 0.4);

// ---------- cuadro ----------
k.follow(t => hd.dog);
const skyOf = t => { const p = placeOf(t); return p === 'T' ? 'trench' : p === 'N' ? (t >= T.spy ? 'dusk' : 'trench') : (p === 'H' || p === 'M') ? 'hosp' : 'day'; };
k.run(t => {
  scene.background = skies[skyOf(t)];
  const pl = placeOf(t);
  dog.root.visible = false; coatWrap.visible = false; masks.forEach(m => { m.visible = false; });
  confetti.forEach(m => { m.visible = false; });
  hide(S1, S2, S3, OFF, SPY, NURSE, WND, VIS, VIS2, ...PRES);
  if (pl === 'T') { if (t < T.camp) poseTrenchA(t); else if (t >= T.loop) poseTrenchA(t - T.loop + 0.05); else poseTrenchB(t); }
  else if (pl === 'Y') poseCampus(t);
  else if (pl === 'S') poseShip(t);
  else if (pl === 'N') poseNML(t);
  else if (pl === 'H') poseHosp(t);
  else if (pl === 'P') posePar(t);
  else if (pl === 'M') poseMus(t);
  trenchFx(t);
  // el signo de pregunta del perro al olfatear
  k.glyphAt(qMark, hd.dog, 0.4, 0.55, ins(t, olidoT + 0.1, olidoT + 1.6) && pl === 'T' ? popIn(t, olidoT + 0.15, olidoT + 1.6) : 0, 0.12 * Math.sin(t * 6));
  if (!(pl === 'N')) { k.glyphAt(bang2, hd.dog, 0, 0, 0); k.glyphAt(bang3, hd.dog, 0, 0, 0); }
  if (pl !== 'S') k.glyphAt(bang, hd.dog, 0, 0, 0);
  if (pl !== 'Y' && pl !== 'M') sparks.forEach(m => { m.visible = false; });
  if (pl !== 'S' && pl !== 'N') sweatAt(pl === 'T' && (t < 2.0 || t >= T.loop + 0.1), tmp2.copy(hd.dog).add(V(0, 0.4, 0)), t);
});
