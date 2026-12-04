// Episodio: Hachikō, el perro que esperó (Tokio, 1925-1935). Cuatro decorados en x:
// ESTACIÓN DE SHIBUYA (0: plaza, salida, andén, vías, tren, cerezo, estatua de 1934),
// CASA DEL PROFESOR (-12: casa japonesa de madera), AULA (60: pizarrón de la universidad)
// y CAMPUS 2015 (100: la estatua del reencuentro). Tiempos de out/hachiko/timing.json.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, painting, lamp, hills } from '/lib/decor.js';
import { gradientTex } from '/lib/kit.js';

const k = await setup('hachiko');
const { scene, c, at, END, sfx, tag, BIG } = k;
const SX = 0, HX = -12, AX = 60, UX = 100;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- tiempos (palabras) ----------
const perroT = at('perro', 0), estT = at('estacion', 0), hombreT = at('hombre', 0), nuncaT = at('nunca', 0), bajarT = at('bajar', 0), lluviaT = at('lluvia', c[1]), nieveT = at('nieve', c[1]), casiT = at('casi', c[1]);
const llamaT = at('hachiko', c[2]), akitaT = at('akita', c[2]), profT = at('profesor', c[2]), uenoT0 = at('ueno', c[2]);
const acomT = at('acompa', c[3]), shibT = at('shibuya', c[3]), tardesT = at('todas', at('shibuya', c[3])), salT = at('salida', c[3]), trenT = at('tren', c[3]);
const mayoT = at('mayo', c[4]), prof2T = at('profesor', c[4]), descT = at('descompone', c[4]), univT = at('universidad', c[4]), esaT = at('esa', c[4]), bajaT = at('baja', c[4]), tren2T = at('tren', at('baja', c[4]));
const esp1T = at('espera', c[5]), esp2T = at('espera', esp1T + 0.2), sigT = at('al', c[5]), vuelveT = at('vuelve', c[5]);
const cerT = at('cerezos', c[6]), lluT = at('lluvias', c[6]), nevT = at('nevadas', c[6]), sigueT = at('sigue', c[6]), todosT = at('todos', c[6]);
const n32T = at('mil', c[7]), diarioT = at('diario', c[7]), histT = at('historia', c[7]), japT = at('japon', c[7]), perro2T = at('perro', c[7]);
const tantoT = at('tanto', c[8]), n34T = at('mil', c[8]), estatT = at('estatua', c[8]), bronT = at('bronce', c[8]), hachT = at('hachiko', c[8]), inaugT = at('inaugur', c[8]);
const masT = at('mas', c[9]), nueveT = at('nueve', c[9]), hastaT = at('hasta', c[9]), vidaT = at('vida', c[9]);
const n15T = at('dos', c[10]), univ2T = at('universidad', c[10]), inaug2T = at('inaugura', c[10]), otraT = at('otra', c[10]), losT = at('la', at('estatua', c[10])), finT = at('por', c[10]), juntosT = at('juntos', c[10]);

// ---------- cielos y luces ----------
const SKY = {
  day: gradientTex([[0, '#5fb0ea'], [0.55, '#bfe6f7'], [1, '#fdf3d6']]),
  dusk: gradientTex([[0, '#3f3f86'], [0.45, '#e9857a'], [0.8, '#ffc58a'], [1, '#ffe3b0']]),
  night: gradientTex([[0, '#11142e'], [0.6, '#2a2c5e'], [1, '#4b3f72']]),
  rain: gradientTex([[0, '#66768c'], [0.6, '#9aa8b8'], [1, '#c9d2dc']]),
  snow: gradientTex([[0, '#9cb0c9'], [0.6, '#d6e0ec'], [1, '#f1f4f9']]),
};
const amb = scene.children.find(o => o.isAmbientLight);
const LIGHT = { day: [1.72, 2.05, 0xfff0d6], dusk: [1.45, 1.9, 0xffb98a], night: [0.95, 0.55, 0x9fb0ff], rain: [1.55, 0.85, 0xdfe6f0], snow: [1.8, 1.2, 0xf2f5ff] };
function skyAt(t) {
  if (t < nieveT - 0.1) return 'rain';
  if (t < c[2]) return 'snow';
  if (t < tardesT) return 'day';
  if (t < c[4]) return 'dusk';
  if (t < esaT) return 'day';
  if (t < esp2T) return 'dusk';
  if (t < sigT) return 'night';
  if (t < lluT - 0.18) return 'day';
  if (t < nevT - 0.1) return 'rain';
  if (t < sigueT - 0.1) return 'snow';
  if (t < c[9]) return 'day';
  if (t < c[10]) return 'dusk';
  return 'day';
}

// ---------- piezas propias ----------
const cvTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const JP = '"Yu Mincho", "MS Mincho", "Yu Gothic", "Meiryo", serif';
const HULLM = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const DOWN = V(0, -1, 0), la = V(0, 0, 0);
/** Pata: cilindro con contorno de grosor fijo, que va de un punto a otro. */
function limbMesh(parent, color, r) {
  const g = new THREE.Group(); parent.add(g);
  const geo = new THREE.CylinderGeometry(r, r * 0.9, 1, 12); geo.translate(0, -0.5, 0);
  const m = new THREE.Mesh(geo, flat(color)); m.castShadow = true; g.add(m);
  const hg = new THREE.CylinderGeometry(r + 0.016, r * 0.9 + 0.016, 1, 12); hg.translate(0, -0.5, 0); g.add(new THREE.Mesh(hg, HULLM));
  return g;
}
function placeLimb(g, a, b) { la.copy(b).sub(a); const d = Math.max(la.length(), 1e-3); g.position.copy(a); g.quaternion.setFromUnitVectors(DOWN, la.multiplyScalar(1 / d)); g.scale.set(1, d, 1); }
/** Bronce: cambia todos los colores por tonos de bronce según su claridad (queda la tinta). */
function bronzify(obj) {
  const lo = new THREE.Color(0x5a3c1e), hi = new THREE.Color(0xd2a35c);
  obj.traverse(m => {
    if (!m.isMesh || !m.material || m.material.side === THREE.BackSide) return;
    const col = m.material.color ? m.material.color : new THREE.Color(1, 1, 1), l = col.r * 0.3 + col.g * 0.59 + col.b * 0.11;
    if (m.material.isMeshBasicMaterial && l < 0.16) return;
    m.material = flat(lo.clone().lerp(hi, clamp(0.25 + l * 0.85, 0, 1)).getHex());
  });
}

// ---------- Hachikō: akita de caricatura ----------
const CREAM = 0xf3d9a8, CREAM_L = 0xfff5e6, CREAM_D = 0xe6bb80, EARIN = 0xf5c4b4;
function makeDog() {
  const root = new THREE.Group(); scene.add(root);
  const turn = new THREE.Group(); turn.rotation.y = -PI / 2; root.add(turn);         // el modelo mira a +x; face 0 = mira a cámara
  const bodyG = new THREE.Group(); turn.add(bodyG);                                   // pivote en la cadera de atrás
  const add = (parent, geo, color, x, y, z, w = 0.018, sc = null) => { const m = outlined(new THREE.Mesh(geo, flat(color)), w); m.position.set(x, y, z); if (sc) m.scale.set(...sc); parent.add(m); return m; };
  add(bodyG, new THREE.SphereGeometry(0.2, 28, 18), CREAM, 0.3, 0.03, 0, 0.02, [1.75, 1, 0.95]);
  add(bodyG, new THREE.SphereGeometry(0.15, 20, 14), CREAM_L, 0.56, -0.01, 0, 0.012, [0.85, 1.08, 0.98]);       // pecho blanco
  add(bodyG, new THREE.SphereGeometry(0.16, 18, 12), CREAM_L, 0.3, -0.08, 0, 0.01, [1.5, 0.66, 0.86]);          // panza
  for (const s of [-1, 1]) add(bodyG, new THREE.SphereGeometry(0.13, 18, 12), CREAM, 0.05, -0.03, s * 0.1, 0.016, [1.1, 1.15, 0.72]);   // muslos
  add(bodyG, new THREE.SphereGeometry(0.12, 18, 14), CREAM, 0.66, 0.15, 0, 0.016, [1, 1.35, 0.95]);             // cuello
  add(bodyG, new THREE.SphereGeometry(0.1, 16, 12), CREAM_L, 0.74, 0.09, 0, 0.01, [0.8, 1.2, 1]);               // pechera
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.024, 8, 26), flat(0xc8302a)); collar.position.set(0.68, 0.17, 0);
  collar.quaternion.setFromUnitVectors(V(0, 0, 1), V(0.42, 1, 0).normalize()); bodyG.add(outlined(collar, 0.008));
  add(bodyG, new THREE.SphereGeometry(0.032, 10, 8), 0xffd23a, 0.79, 0.12, 0, 0.008);                           // chapita
  // cabeza
  const headG = new THREE.Group(); headG.rotation.order = 'YZX'; headG.position.set(0.8, 0.36, 0); bodyG.add(headG);
  const HR = 0.17;
  add(headG, new THREE.SphereGeometry(HR, 30, 22), CREAM, 0, 0, 0, 0.02);
  for (const s of [-1, 1]) add(headG, new THREE.SphereGeometry(0.078, 16, 12), CREAM_L, 0.07, -0.07, s * 0.088, 0.012);    // cachetes
  add(headG, new THREE.SphereGeometry(0.078, 18, 12), CREAM_L, 0.16, -0.06, 0, 0.014, [1.25, 0.84, 1]);         // hocico
  add(headG, new THREE.SphereGeometry(0.034, 12, 10), 0x2a1f2e, 0.258, -0.032, 0, 0.008, [0.8, 0.75, 1.2]);     // nariz
  { const sh = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), basic(0xffffff)); sh.position.set(0.272, -0.02, 0.012); headG.add(sh); }
  // frente con un toque más oscuro (como el akita real)
  { const f = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.006, 24, 12, 0, PI * 2, 0, 0.55), flat(CREAM_D)); f.rotation.z = 0.5; headG.add(f); }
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
  // boca: "ω" tranquila o abierta con la lengua afuera
  const mouthG = new THREE.Group(); mouthG.position.set(0.215, -0.105, 0); mouthG.rotation.y = PI / 2; headG.add(mouthG);
  const omega = new THREE.Group(); for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 6, 14, PI), INK); a.rotation.z = PI; a.position.x = s * 0.023; omega.add(a); } mouthG.add(omega);
  const open = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CircleGeometry(0.046, 18, PI, PI), INK); open.add(d); const cav = new THREE.Mesh(new THREE.CircleGeometry(0.036, 18, PI, PI), basic(0x5a1a2a)); cav.position.z = 0.002; open.add(cav); } open.position.y = 0.01; mouthG.add(open);
  const tongue = new THREE.Group(); { const tg = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), flat(0xf06a7a)), 0.006); tg.scale.set(1, 1.35, 0.4); tongue.add(tg); } tongue.position.set(0, -0.04, 0.012); mouthG.add(tongue);
  // orejas paradas (triángulos con el interior rosado)
  const ears = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(-0.035, 0.115, s * 0.088); headG.add(g);
    const o = add(g, new THREE.ConeGeometry(0.07, 0.17, 4), CREAM, 0, 0.07, 0, 0.016, [0.5, 1, 1]); o.rotation.y = PI / 4;
    const inn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 4), flat(EARIN)); inn.rotation.y = PI / 4; inn.scale.set(0.32, 1, 0.7); inn.position.set(0.026, 0.055, 0); g.add(inn);
    return g;
  });
  const snowCap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), flat(0xffffff)); snowCap.scale.set(1.15, 0.45, 1.15); snowCap.position.set(-0.01, 0.15, 0); headG.add(outlined(snowCap, 0.01));
  // cola enroscada sobre el lomo
  const tailG = new THREE.Group(); tailG.position.set(-0.03, 0.13, 0); bodyG.add(tailG);
  { const pts = []; const cx = -0.03, cy = 0.17;
    for (let i = 0; i <= 40; i++) { const u = i / 40, a = -1.45 - u * 4.3, r = 0.165 * (1 - 0.5 * u); pts.push(V(cx + r * Math.cos(a), cy + r * Math.sin(a), 0.05 * u)); }
    const tube = outlined(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.05, 10), flat(CREAM)), 0.014); tailG.add(tube);
    const tip = add(tailG, new THREE.SphereGeometry(0.055, 12, 10), CREAM_L, pts[40].x, pts[40].y, pts[40].z, 0.012); }
  // patas
  const ANCH = [V(0.55, -0.05, 0.095), V(0.55, -0.05, -0.095), V(0.08, -0.05, 0.1), V(0.08, -0.05, -0.1)];
  const legs = ANCH.map(() => limbMesh(turn, CREAM, 0.05));
  const paws = ANCH.map(() => add(turn, new THREE.SphereGeometry(0.058, 14, 10), CREAM_L, 0, 0, 0, 0.014, [1.4, 0.62, 1.1]));
  const A = V(0, 0, 0), F = V(0, 0, 0), hw = V(0, 0, 0), lv = V(0, 0, 0);
  const dog = {
    root, headG, bodyG,
    head: (out = V(0, 0, 0)) => headG.getWorldPosition(out),
    pose({ x = 0, y = 0, z = 0, face = 0, walk = 0, phase = 0, sit = 0, lie = 0, up = 0, wag = 0, look = null, tilt = 0, nod = 0, mood = 'neutral', blink = 0, t = 0, squash = 1, droop = 0, rest = 0, snow = 0, shake = 0 }) {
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
      // pies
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
        placeLimb(legs[i], A, F); paws[i].position.set(F.x + 0.03, F.y, F.z);
      });
      // cola, orejas, cara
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
      snowCap.visible = snow > 0.01; snowCap.scale.set(1.15 * snow, 0.45 * snow, 1.15 * snow);
      root.updateMatrixWorld(true);
    },
  };
  return dog;
}

// ---------- tren eléctrico de los años 20 ----------
const TZ = -3.6;
function makeTrain() {
  const g = new THREE.Group(); scene.add(g); const wheels = [], doors = [];
  for (const cx of [0, -4.45]) {
    block(g, 0x7a2a2a, cx - 2.1, cx + 2.1, 0.5, 2.35, TZ - 0.65, TZ + 0.65, 0.022);
    block(g, 0x2b2f3a, cx - 2.0, cx + 2.0, 0.32, 0.52, TZ - 0.55, TZ + 0.55, 0.014);
    picture(g, 4.1, 1.75, cx, 1.42, TZ + 0.655, (q, W, H) => {
      q.fillStyle = '#7a2a2a'; q.fillRect(0, 0, W, H);
      q.fillStyle = '#d9a441'; q.fillRect(0, H * 0.86, W, H * 0.04); q.fillRect(0, H * 0.13, W, H * 0.03);
      const win = x => { q.fillStyle = '#f3e2bd'; q.fillRect(x - 26, H * 0.24, 52, H * 0.34); q.fillStyle = '#9fd0ea'; q.fillRect(x - 20, H * 0.27, 40, H * 0.28); q.fillStyle = '#ffffff'; q.fillRect(x - 14, H * 0.3, 6, H * 0.18); q.strokeStyle = '#1e1428'; q.lineWidth = 4; q.strokeRect(x - 26, H * 0.24, 52, H * 0.34); };
      for (const x of [0.06, 0.14, 0.22, 0.3, 0.38, 0.62, 0.7, 0.78, 0.86, 0.94]) win(W * x);
      q.fillStyle = '#1b1420'; q.fillRect(W * 0.455, H * 0.18, W * 0.09, H * 0.72); q.strokeStyle = '#1e1428'; q.lineWidth = 5; q.strokeRect(W * 0.455, H * 0.18, W * 0.09, H * 0.72);
      q.fillStyle = '#f3e2bd'; q.font = '800 30px Montserrat'; q.textAlign = 'center'; q.fillText(cx === 0 ? '1' : '2', W * 0.5, H * 0.12);
    }, 512);
    const dr = new THREE.Group(); dr.position.set(cx, 1.36, TZ + 0.66); g.add(dr);
    for (const s of [-1, 1]) { const d = picture(dr, 0.19, 1.26, s * 0.093, 0, 0.004, (q, W, H) => { q.fillStyle = '#5e1f22'; q.fillRect(0, 0, W, H); q.fillStyle = '#9fd0ea'; q.fillRect(W * 0.18, H * 0.1, W * 0.64, H * 0.3); q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(3, 3, W - 6, H - 6); q.strokeRect(W * 0.18, H * 0.1, W * 0.64, H * 0.3); }, 128); d.userData.s = s; doors.push(d); }
    const roofGeo = new THREE.CylinderGeometry(0.72, 0.72, 4.2, 20, 1, false, -PI / 2, PI); roofGeo.rotateZ(PI / 2);
    const roof = outlined(new THREE.Mesh(roofGeo, flat(0x5f6470)), 0.02); roof.scale.set(1, 0.32, 1); roof.position.set(cx, 2.35, TZ); g.add(roof);
    for (const s of [-1, 1]) { const vnt = block(g, 0x4a4f5a, cx + s * 1.1 - 0.2, cx + s * 1.1 + 0.2, 2.45, 2.6, TZ - 0.2, TZ + 0.2, 0.012); }
    // pantógrafo
    const pg = new THREE.Group(); pg.position.set(cx + 0.9, 2.6, TZ); g.add(pg);
    k.stroke(pg, [[-0.35, 0], [0, 0.32], [0.35, 0], [0, -0.0]], 0.03, false); k.stroke(pg, [[-0.45, 0.34], [0.45, 0.34]], 0.04, false);
    for (const wx of [-1.5, -1.0, 1.0, 1.5]) { const w = k.wheel(g, cx + wx, 0.34, TZ + 0.56, 0.22); wheels.push(w); }
  }
  { const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), basic(0xffe9a3)); hl.position.set(2.12, 1.95, TZ); g.add(outlined(hl, 0.015)); }
  return { g, wheels, doors };
}
// llegadas (stop: llega en arr, sale en dep) y pasadas sin parar
const STOPS = [[1.0, 3.9], [salT - 0.75, c[4] + 0.6], [esaT + 0.55, esp1T + 0.95]];
const PASSES = [[cerT - 0.3, cerT + 2.6], [sigueT + 0.2, sigueT + 1.9], [japT - 1.2, japT + 1.6], [inaugT - 0.6, inaugT + 2.4], [masT - 0.3, masT + 3.5]];
function trainState(t) {
  for (const [a, d] of STOPS) {
    if (t >= a - 1.7 && t < a) { const u = lin(t, a - 1.7, a); return { x: 17 * (1 - u) ** 2, open: 0 }; }
    if (t >= a && t < d) return { x: 0, open: win(t, a + 0.15, d - 0.1, 0.25) };
    if (t >= d && t < d + 2.2) { const u = lin(t, d, d + 2.2); return { x: -17 * u * u, open: 0 }; }
  }
  for (const [a, d] of PASSES) if (t >= a && t < d) return { x: lerp(18, -18, lin(t, a, d)), open: 0 };
  return null;
}

// =====================================================================================
// ESTACIÓN DE SHIBUYA (x = 0)
// =====================================================================================
surface(scene, tex.cobble({ base: '#d9ccb0', line: '#b3a48a', seed: 21 }, 10, 5), 22, 10, 5, 0.003, 3.2, true);
const snowGround = new THREE.Mesh(new THREE.PlaneGeometry(22, 10), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); snowGround.rotation.x = -PI / 2; snowGround.position.set(5, 0.006, 3.2); snowGround.receiveShadow = true; scene.add(snowGround);
const wetGround = new THREE.Mesh(new THREE.PlaneGeometry(22, 10), new THREE.MeshBasicMaterial({ color: 0x5f7590, transparent: true, opacity: 0 })); wetGround.rotation.x = -PI / 2; wetGround.position.set(5, 0.005, 3.2); scene.add(wetGround);
// andén, vías y catenaria
block(scene, 0xa8a39b, -10, 10, 0, 0.3, -1.78, -2.92, 0.018);
k.plane(scene, 0xf3ecd8, 20, 0.06, 0, 0.305, -2.86, true);
surface(scene, tex.cobble({ base: '#a99c86', line: '#857a66', seed: 4, rows: 12, cols: 12 }, 20, 1), 44, 1.6, 0, 0.004, -3.7, true);
k.plane(scene, 0x8f8a7a, 44, 3.0, 0, 0.002, -5.9, true);
for (let x = -20; x <= 20; x += 0.55) block(scene, 0x7a4b2a, x - 0.1, x + 0.1, 0.0, 0.07, TZ + 0.62, TZ - 0.62, 0.008);
for (const zz of [TZ + 0.42, TZ - 0.42]) block(scene, 0x8a8f99, -22, 22, 0.07, 0.12, zz + 0.035, zz - 0.035, 0.008);
for (let x = -12; x <= 12; x += 4.2) { block(scene, 0x6b4428, x - 0.07, x + 0.07, 0, 3.2, -4.55, -4.69, 0.014); block(scene, 0x6b4428, x - 0.05, x + 0.05, 2.95, 3.05, TZ + 0.1, -4.62, 0.01); }
{ const w = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 44, 6), INK); w.rotation.z = PI / 2; w.position.set(0, 2.98, TZ); scene.add(w); }
// fondo: negocios de madera con cortinas noren y carteles
picture(scene, 34, 3.6, 0, 1.8, -7.2, (q, W, H) => {
  const n = 14, sw = W / n;
  for (let i = 0; i < n; i++) {
    const x = i * sw, hh = H * (0.62 + 0.18 * ((i * 37) % 5) / 5);
    q.fillStyle = ['#8a5a36', '#6b4428', '#9a6a44', '#7a5236'][i % 4]; q.fillRect(x, H - hh, sw, hh);
    q.fillStyle = '#4a5468'; q.beginPath(); q.moveTo(x - 8, H - hh + 10); q.lineTo(x + sw / 2, H - hh - 34); q.lineTo(x + sw + 8, H - hh + 10); q.fill(); q.strokeStyle = '#1e1428'; q.lineWidth = 5; q.stroke();
    q.fillStyle = '#f3e2bd'; q.fillRect(x + sw * 0.14, H - hh * 0.72, sw * 0.32, hh * 0.22); q.fillRect(x + sw * 0.56, H - hh * 0.72, sw * 0.3, hh * 0.22);
    q.strokeRect(x + sw * 0.14, H - hh * 0.72, sw * 0.32, hh * 0.22); q.strokeRect(x + sw * 0.56, H - hh * 0.72, sw * 0.3, hh * 0.22);
    const nc = ['#2f4a8a', '#c8443a', '#3f7f4f', '#2b2f3a'][(i * 3) % 4]; q.fillStyle = nc;
    for (let j = 0; j < 4; j++) q.fillRect(x + sw * (0.1 + j * 0.2), H - hh * 0.38, sw * 0.17, hh * 0.18);
    q.fillStyle = '#fff6e0'; q.font = `700 ${Math.round(sw * 0.2)}px ${JP}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(['茶', '米', '酒', '本', '菓子', '薬'][i % 6], x + sw * 0.5, H - hh * 0.3);
    q.strokeRect(x, H - hh, sw, hh);
  }
}, 2048);
hills(scene, 0, -10, [[-8, 5, 0x8fbf7a], [3, 6, 0x7bb574], [12, 4.5, 0x8fbf7a]]);
for (const [x, s] of [[-5, 1.3], [0.5, 1.0], [5, 1.2], [-2.5, 0.8], [8, 1]]) k.cloud(x, 6.2 + (x * 0.13) % 1.4, -14, s);
k.birds([[0, 4.6, 0], [0, 5.2, 6], [0, 4.1, 11]], -8);
// telégrafo
for (const x of [-4.6, 7.2]) block(scene, 0x6b4428, x - 0.06, x + 0.06, 0, 4.2, 0.9, 0.78, 0.014);
for (const y of [3.85, 4.05]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 11.8, 5), INK); w.rotation.z = PI / 2; w.position.set(1.3, y, 0.84); scene.add(w); }
// edificio de la estación (a la derecha de la salida)
block(scene, 0xefe3c8, 1.4, 6.6, 0, 2.6, -0.95, -3.0, 0.022);
picture(scene, 5.2, 2.6, 4.0, 1.3, -0.935, (q, W, H) => {
  q.fillStyle = '#efe3c8'; q.fillRect(0, 0, W, H);
  q.fillStyle = '#7a4b2a'; for (const x of [0, 0.2, 0.4, 0.6, 0.8, 1]) q.fillRect(W * x - 8, 0, 16, H); q.fillRect(0, H * 0.06, W, 14); q.fillRect(0, H * 0.94, W, 20);
  for (const x of [0.1, 0.3, 0.7, 0.9]) { q.fillStyle = '#9fd0ea'; q.fillRect(W * x - 34, H * 0.25, 68, H * 0.3); q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(W * x - 34, H * 0.25, 68, H * 0.3); q.beginPath(); q.moveTo(W * x, H * 0.25); q.lineTo(W * x, H * 0.55); q.moveTo(W * x - 34, H * 0.4); q.lineTo(W * x + 34, H * 0.4); q.stroke(); }
  q.fillStyle = '#2b2118'; q.fillRect(W * 0.43, H * 0.38, W * 0.14, H * 0.56); q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(W * 0.43, H * 0.38, W * 0.14, H * 0.56);
  q.fillStyle = '#f3c75a'; q.fillRect(W * 0.6, H * 0.62, W * 0.07, H * 0.12); q.strokeRect(W * 0.6, H * 0.62, W * 0.07, H * 0.12);
  q.strokeStyle = '#1e1428'; q.lineWidth = 10; q.strokeRect(0, 0, W, H);
}, 768);
{ const geo = new THREE.CylinderGeometry(1.25, 1.25, 5.6, 3); geo.rotateX(-PI / 2); geo.rotateY(PI / 2);
  const roof = outlined(new THREE.Mesh(geo, flat(0x4a5468)), 0.025); roof.scale.set(1, 0.6, 1); roof.position.set(4.0, 2.95, -1.95); scene.add(roof); }
const signSt = picture(scene, 2.5, 0.62, 4.0, 2.42, -0.9, (q, W, H) => {
  q.fillStyle = '#1e1428'; q.fillRect(0, 0, W, H); q.fillStyle = '#f6ead0'; q.fillRect(10, 10, W - 20, H - 20);
  q.fillStyle = '#1e1428'; q.font = `900 ${Math.round(H * 0.56)}px ${JP}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('澁谷驛', W * 0.5, H * 0.43);
  q.font = `800 ${Math.round(H * 0.16)}px Montserrat`; q.fillText('SHIBUYA', W * 0.5, H * 0.84);
}, 512);
const clock = new THREE.Group(); clock.position.set(2.15, 2.05, -0.92); scene.add(clock);
{ const f = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24), flat(0xfff6e0)), 0.02); f.rotation.x = PI / 2; clock.add(f); }
const hands = [[0.13, 0.028], [0.19, 0.018]].map(([l, w]) => { const g = new THREE.Group(); g.position.z = 0.035; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), INK); m.position.y = l / 2; g.add(m); clock.add(g); return g; });
// salida (portal con techito y cartel)
for (const x of [-0.78, 0.78]) for (const zz of [-1.3, -2.0]) block(scene, 0x6b4428, x - 0.06, x + 0.06, 0, 2.2, zz + 0.06, zz - 0.06, 0.014);
block(scene, 0x4a5468, -1.0, 1.0, 2.2, 2.32, -1.1, -2.2, 0.018);
block(scene, 0x7a4b2a, -0.85, 0.85, 1.92, 2.2, -1.22, -1.32, 0.014);
picture(scene, 0.9, 0.24, 0, 2.06, -1.21, (q, W, H) => { q.fillStyle = '#f6ead0'; q.fillRect(0, 0, W, H); q.fillStyle = '#1e1428'; q.font = `900 ${Math.round(H * 0.7)}px ${JP}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('出口', W / 2, H * 0.52); }, 256);
// cerca de madera entre la plaza y el andén
for (let x = -9; x <= -0.85; x += 0.6) block(scene, 0x8a5a33, x - 0.04, x + 0.04, 0, 1.0, -1.72, -1.8, 0.012);
for (const y of [0.42, 0.84]) block(scene, 0xa8723f, -9.2, -0.85, y, y + 0.07, -1.7, -1.74, 0.01);
// farol, banco, cerezo
lamp(scene, 1.0, 0.45);
block(scene, 0x9a6638, -4.3, -3.3, 0.36, 0.42, -1.05, -1.45, 0.012); for (const x of [-4.2, -3.4]) block(scene, 0x6b4428, x - 0.04, x + 0.04, 0, 0.36, -1.1, -1.4, 0.01);
const cherry = new THREE.Group(); cherry.position.set(-3.5, 0, -0.95); scene.add(cherry);
const canopyMat = flat(0xffb7cf);
{ const tr = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 1.9, 10), flat(0x6b4428)), 0.018); tr.position.y = 0.95; tr.rotation.z = 0.08; cherry.add(tr);
  for (const [dx, dy, a] of [[0.3, 1.6, -0.8], [-0.3, 1.7, 0.8]]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.8, 8), flat(0x6b4428)), 0.014); b.position.set(dx, dy, 0); b.rotation.z = a; cherry.add(b); } }
const canopy = new THREE.Group(); canopy.position.y = 2.15; cherry.add(canopy);
for (const [dx, dy, dz, r] of [[0, 0.1, 0, 0.75], [-0.62, -0.1, 0.1, 0.5], [0.65, -0.05, 0.05, 0.52], [0.1, 0.5, -0.1, 0.5], [-0.3, 0.35, 0.3, 0.42], [0.35, 0.3, 0.35, 0.4]]) {
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), canopyMat), 0.022); b.position.set(dx, dy, dz); canopy.add(b);
}
const blossoms = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.55 + 0.25 * ((i * 7) % 3) / 2; const m = new THREE.Mesh(new THREE.CircleGeometry(0.06, 5), basic(0xffffff)); m.position.set(Math.cos(a) * r, 0.1 + 0.5 * Math.sin(i * 1.7), 0.62 + 0.1 * Math.sin(i)); canopy.add(m); blossoms.push(m); }
const statueSpot = V(-2.15, 0, -0.75);
// pedestal y estatua de 1934
const statue34 = new THREE.Group(); statue34.position.copy(statueSpot); scene.add(statue34);
block(statue34, 0x9a978f, -0.42, 0.42, 0, 0.62, 0.35, -0.35, 0.02); block(statue34, 0xb3b0a8, -0.48, 0.48, 0.62, 0.7, 0.4, -0.4, 0.016);
picture(statue34, 0.5, 0.2, 0, 0.34, 0.356, (q, W, H) => { q.fillStyle = '#6b6860'; q.fillRect(0, 0, W, H); q.fillStyle = '#e8e2d0'; q.font = `900 ${Math.round(H * 0.62)}px ${JP}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('忠犬ハチ公', W / 2, H * 0.53); }, 256);
const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.02), flat(0xd63c3c)); ribbon.position.set(0, 0.5, 0.37); statue34.add(ribbon);
const cloth = new THREE.Group(); statue34.add(cloth);
{ const cg = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 18), flat(0xf6f2ea)), 0.018); cg.position.y = 0.47; cloth.add(cg);
  const kn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0xd63c3c)), 0.01); kn.position.y = 0.96; cloth.add(kn); }

// =====================================================================================
// CASA DEL PROFESOR (x = -12)
// =====================================================================================
surface(scene, tex.grass({ base: '#8fc85a', blade: '#6fae44', light: '#a9dc76', seed: 5 }, 8, 6), 12, 10, HX, 0.003, 3.0, true);
k.plane(scene, 0x8a7a5a, 12, 3, HX, 0.002, -3.4, true);
block(scene, 0x6b4428, HX - 2.3, HX + 2.3, 0, 2.2, -1.6, -3.6, 0.022);
picture(scene, 4.6, 1.85, HX, 1.275, -1.585, (q, W, H) => {
  q.fillStyle = '#5a381f'; q.fillRect(0, 0, W, H);
  const pn = 6, pw = W / pn;
  for (let i = 0; i < pn; i++) {
    const x = i * pw; if (i === 3) { q.fillStyle = '#2b1d14'; q.fillRect(x + 6, 6, pw - 12, H - 12); continue; }
    q.fillStyle = '#fbf4e2'; q.fillRect(x + 8, 8, pw - 16, H - 16);
    q.strokeStyle = '#7a5236'; q.lineWidth = 5; for (let j = 1; j < 3; j++) { q.beginPath(); q.moveTo(x + 8 + j * (pw - 16) / 3, 8); q.lineTo(x + 8 + j * (pw - 16) / 3, H - 8); q.stroke(); }
    for (let j = 1; j < 5; j++) { q.beginPath(); q.moveTo(x + 8, 8 + j * (H - 16) / 5); q.lineTo(x + pw - 8, 8 + j * (H - 16) / 5); q.stroke(); }
    q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(x + 8, 8, pw - 16, H - 16);
  }
}, 768);
block(scene, 0xb08a5a, HX - 2.4, HX + 2.4, 0, 0.32, -1.0, -1.62, 0.016);
for (const x of [-2.25, 2.25, -0.75, 0.75]) block(scene, 0x4f2f1a, HX + x - 0.07, HX + x + 0.07, 0, 2.3, -1.0, -1.14, 0.014);
{ const geo = new THREE.CylinderGeometry(1.7, 1.7, 5.4, 3); geo.rotateX(-PI / 2); geo.rotateY(PI / 2);
  const roof = outlined(new THREE.Mesh(geo, flat(0x3f4a5f)), 0.025); roof.scale.set(1, 0.55, 1); roof.position.set(HX, 2.75, -2.3); scene.add(roof); }
for (const [x, z] of [[-0.2, 0.0], [0.35, 0.55], [-0.1, 1.15]]) { const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.05, 14), flat(0xb9b4a8)), 0.012); st.position.set(HX + x, 0.025, z - 0.5); scene.add(st); }
{ const L = new THREE.Group(); L.position.set(HX + 3.0, 0, -0.7); scene.add(L);         // farol de piedra
  block(L, 0xa9a49a, -0.18, 0.18, 0, 0.12, 0.18, -0.18, 0.012); block(L, 0xa9a49a, -0.06, 0.06, 0.12, 0.65, 0.06, -0.06, 0.012);
  block(L, 0xa9a49a, -0.2, 0.2, 0.65, 0.72, 0.2, -0.2, 0.012); block(L, 0xffe9a3, -0.13, 0.13, 0.72, 0.95, 0.13, -0.13, 0.012);
  const r = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.22, 4), flat(0xa9a49a)), 0.012); r.rotation.y = PI / 4; r.position.y = 1.06; L.add(r); }
k.tree(HX - 3.1, -0.9, { pine: true, h: 2.6, leaf: 0x3f7f4f }); k.tree(HX + 3.7, -2.4, { pine: true, h: 2.3, leaf: 0x4a8f5a }); k.tree(HX - 4.5, -2.6, { h: 2.4, leaf: 0x6dbb58 });
for (let x = -5.8; x <= 5.8; x += 0.42) block(scene, 0xc9b06a, HX + x - 0.03, HX + x + 0.03, 0, 1.15, -4.0, -4.06, 0.01);
block(scene, 0xa88f4a, HX - 5.9, HX + 5.9, 0.85, 0.92, -3.98, -4.08, 0.01);
const laundry = new THREE.Group(); laundry.position.set(HX - 2.0, 0, -3.8); scene.add(laundry);

// =====================================================================================
// AULA (x = 60)
// =====================================================================================
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527' }, 6, 4), 12, 9, AX, 0.002, 1.5, true);
surface(scene, tex.stripes({ a: '#efe3c8', b: '#e6d6b2', dot: '#d9c08a' }, 8, 2), 12, 5, AX, 2.5, -2.25);
surface(scene, tex.planks({ base: '#7a4b2a', line: '#4f2f1a' }, 14, 1), 12, 0.9, AX, 0.45, -2.24); k.plane(scene, INK, 12, 0.06, AX, 0.92, -2.23);
picture(scene, 3.4, 1.5, AX, 1.75, -2.22, (q, W, H) => {
  q.fillStyle = '#2f4a3a'; q.fillRect(0, 0, W, H);
  q.strokeStyle = '#f3efe0'; q.fillStyle = '#f3efe0'; q.lineWidth = 4; q.lineCap = 'round';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) q.strokeRect(40 + i * 70, 60 + j * 55, 62, 48);              // parcelas
  q.beginPath(); q.moveTo(30, 240); q.bezierCurveTo(140, 220, 200, 260, 330, 230); q.stroke();
  q.beginPath(); q.moveTo(30, 260); q.bezierCurveTo(140, 240, 200, 280, 330, 250); q.stroke();
  for (let i = 0; i < 4; i++) { q.beginPath(); q.moveTo(70 + i * 70, 255); q.lineTo(70 + i * 70, 222); q.stroke(); }
  q.font = '600 34px Montserrat'; q.fillText('Q = A · v', 420, 90); q.fillText('h = 1,2 m', 420, 150);
  q.beginPath(); q.moveTo(420, 200); q.lineTo(560, 270); q.lineTo(700, 190); q.stroke(); q.beginPath(); q.moveTo(680, 185); q.lineTo(700, 190); q.lineTo(690, 210); q.stroke();
  q.strokeStyle = '#8a5527'; q.lineWidth = 18; q.strokeRect(0, 0, W, H);
}, 768);
block(scene, 0x8a5527, AX - 1.75, AX + 1.75, 0.95, 1.0, -2.12, -2.24, 0.01);
windowPic(scene, 1.0, 1.4, AX - 2.9, 2.0, -2.22, { curtain: '#2f4a8a' }); windowPic(scene, 1.0, 1.4, AX + 2.9, 2.0, -2.22, { curtain: '#2f4a8a' });
painting(scene, 0.6, 0.75, AX + 2.0, 2.95, -2.22, 1);
const desk = new THREE.Group(); scene.add(desk);
block(desk, 0x6b3a22, AX + 1.0, AX + 2.1, 0, 0.74, -0.05, -0.65, 0.018); block(desk, 0x8a4f2e, AX + 0.95, AX + 2.15, 0.74, 0.8, 0.0, -0.7, 0.014);
const deskHat = new THREE.Group(); deskHat.position.set(AX + 1.75, 0.8, -0.32); deskHat.rotation.set(-0.1, 0.4, 0.05); scene.add(deskHat);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.03, 26), flat(0x5a4632)), 0.014); b.position.y = 0.015; deskHat.add(b);
  const cr = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.235, 0.22, 24), flat(0x5a4632)), 0.016); cr.position.y = 0.13; deskHat.add(cr);
  const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.238, 0.24, 0.05, 24), flat(0x2b2118)); bd.position.y = 0.05; deskHat.add(bd); }
{ const bc = new THREE.Group(); bc.position.set(AX + 1.25, 0.8, -0.4); scene.add(bc); block(bc, 0x7a4b2a, -0.2, 0.2, 0, 0.28, 0.06, -0.06, 0.014); const hd = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 14, PI), flat(0x4f2f1a)), 0.006); hd.position.y = 0.28; bc.add(hd); }
{ const pot = new THREE.Group(); pot.position.set(AX - 2.2, 0, -1.7); scene.add(pot); block(pot, 0xc0703a, -0.18, 0.18, 0, 0.35, 0.18, -0.18, 0.014); for (const [dx, dy, r] of [[0, 0.65, 0.25], [-0.15, 0.5, 0.18], [0.16, 0.52, 0.18]]) { const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), flat(0x4f9a4a)), 0.014); l.position.set(dx, dy, 0); pot.add(l); } }
const hangL = new THREE.Group(); hangL.position.set(AX + 0.4, 3.6, -0.6); scene.add(hangL);
{ const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 6), INK); rod.position.y = -0.4; hangL.add(rod); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 16, 1, true), flat(0x3f6e5a, { side: THREE.DoubleSide })), 0.012); sh.position.y = -0.85; hangL.add(sh); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), basic(0xffe9a3)); bl.position.y = -0.93; hangL.add(bl); }
const chalk = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.08, 8), flat(0xffffff)); scene.add(outlined(chalk, 0.006));

// =====================================================================================
// CAMPUS 2015 (x = 100): edificio, ginkgos y la estatua del reencuentro
// =====================================================================================
surface(scene, tex.grass({ base: '#86c25a', blade: '#69a844', light: '#a2d672', seed: 9 }, 9, 6), 16, 12, UX, 0.003, 2.5, true);
surface(scene, tex.tiles({ base: '#d9d0bc', line: '#b3a88a', n: 4 }, 2, 6), 2.6, 7, UX, 0.005, 2.6, true);
surface(scene, tex.tiles({ base: '#d9d0bc', line: '#b3a88a', n: 4 }, 6, 1.5), 14, 1.6, UX, 0.005, -1.95, true);
picture(scene, 14, 5.6, UX, 2.8, -4.8, (q, W, H) => {
  q.fillStyle = '#b8835a'; q.fillRect(0, H * 0.18, W, H * 0.82);
  q.fillStyle = '#a56f48'; for (let j = 0; j < 40; j++) for (let i = 0; i < 30; i++) if ((i + j) % 3 === 0) q.fillRect(i * W / 30 + (j % 2) * 12, H * 0.18 + j * H * 0.02, W / 30 - 6, H * 0.012);
  q.fillStyle = '#c9956a'; q.fillRect(W * 0.42, 0, W * 0.16, H); q.fillStyle = '#a56f48'; q.beginPath(); q.moveTo(W * 0.4, H * 0.04); q.lineTo(W * 0.5, -10); q.lineTo(W * 0.6, H * 0.04); q.fill();
  const arch = (x, y, w, h) => { q.fillStyle = '#3c4660'; q.beginPath(); q.moveTo(x, y + h); q.lineTo(x, y + w / 2); q.arc(x + w / 2, y + w / 2, w / 2, PI, 0); q.lineTo(x + w, y + h); q.fill(); q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.stroke(); q.strokeStyle = '#f3e2bd'; q.lineWidth = 4; q.beginPath(); q.moveTo(x + w / 2, y + w / 2); q.lineTo(x + w / 2, y + h); q.stroke(); };
  for (let i = 0; i < 6; i++) { arch(W * (0.04 + i * 0.06), H * 0.32, W * 0.035, H * 0.2); arch(W * (0.04 + i * 0.06), H * 0.62, W * 0.035, H * 0.2); arch(W * (0.63 + i * 0.06), H * 0.32, W * 0.035, H * 0.2); arch(W * (0.63 + i * 0.06), H * 0.62, W * 0.035, H * 0.2); }
  arch(W * 0.465, H * 0.55, W * 0.07, H * 0.45); arch(W * 0.475, H * 0.12, W * 0.05, H * 0.25);
  q.strokeStyle = '#1e1428'; q.lineWidth = 10; q.strokeRect(0, H * 0.18, W, H * 0.82);
}, 2048);
hills(scene, UX, -9, [[-6, 5, 0x8fbf7a], [5, 6, 0x7bb574]]);
for (const [x, s] of [[-4, 1.2], [1.5, 1], [5, 1.1]]) k.cloud(UX + x, 7 + (x * 0.2) % 1, -12, s);
k.birds([[UX, 5, 1], [UX, 5.6, 7]], -7);
for (const [x, z, h] of [[-3.4, -1.0, 2.8], [3.4, -1.1, 2.9], [-5.2, -2.6, 2.5], [5.3, -2.7, 2.6], [-2.4, -3.3, 2.3], [2.6, -3.4, 2.4]]) k.tree(UX + x, z, { h, leaf: (x > 0 ? 0xf2c230 : 0xf6ce48) });
for (const s of [-1, 1]) { const b = new THREE.Group(); b.position.set(UX + s * 2.1, 0, 0.6); b.rotation.y = -s * 0.5; scene.add(b); block(b, 0x8a5a33, -0.55, 0.55, 0.38, 0.44, 0.2, -0.2, 0.012); block(b, 0x8a5a33, -0.55, 0.55, 0.5, 0.78, -0.17, -0.22, 0.012); for (const x of [-0.45, 0.45]) block(b, 0x2b2f3a, x - 0.03, x + 0.03, 0, 0.38, 0.15, -0.15, 0.01); }
block(scene, 0x9a978f, UX - 0.95, UX + 0.95, 0, 0.45, -0.1, -1.1, 0.02);
block(scene, 0xb3b0a8, UX - 1.02, UX + 1.02, 0.45, 0.5, -0.05, -1.15, 0.014);
picture(scene, 0.9, 0.22, UX, 0.3, -0.095, (q, W, H) => { q.fillStyle = '#6b6860'; q.fillRect(0, 0, W, H); q.fillStyle = '#e8e2d0'; q.font = `800 ${Math.round(H * 0.38)}px Montserrat`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('HACHIKŌ · UENO', W / 2, H * 0.55); }, 512);

// ---------- personajes ----------
const hachi = makeDog();
const statDog34 = makeDog(); bronzify(statDog34.root);
const statDog15 = makeDog(); bronzify(statDog15.root);
const UENO = { shirt: 0x4a4f5d, hair: 0x2b2118, hat: { type: 'fedora', color: 0x5a4632, band: 0x2b2118 }, mustache: true, detail: ['collar', 'tie', 'buttons'] };
const ueno = makeToon(UENO); scene.add(ueno.root);
const uenoIn = makeToon({ ...UENO, hat: null }); scene.add(uenoIn.root);
const statUeno = makeToon(UENO); scene.add(statUeno.root);
const brief = new THREE.Group(); scene.add(brief);
block(brief, 0x7a4b2a, -0.17, 0.17, -0.26, 0, 0.05, -0.05, 0.012);
{ const hd = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 14, PI), flat(0x4f2f1a)), 0.006); hd.position.y = -0.01; brief.add(hd); }
const statBrief = brief.clone(); scene.add(statBrief);
bronzify(statUeno.root); bronzify(statBrief);
const KIMONO = [0xb04a5a, 0x2f6a9a, 0x7a5aa0, 0xc0703a];
const pass = [
  makeToon({ shirt: 0x3f8f5a, hair: 0x23262d, hat: { type: 'boater', color: 0xe8c56a, band: 0x7a2f3e }, detail: ['collar', 'buttons'] }),
  makeToon({ shirt: KIMONO[0], hair: 0x1e1a1a, detail: ['belt', 'collar'], trim: 0xf3e2bd }),
  makeToon({ shirt: 0x2b3a55, hair: 0x2b2118, hat: { type: 'kepi', color: 0x1b2440 }, detail: ['buttons', 'belt'] }),
];
pass.forEach(p => scene.add(p.root));
const reader = makeToon({ shirt: 0x6a4a3a, hair: 0x2b2118, hat: { type: 'bowler', color: 0x2b2118 }, mustache: true, detail: ['collar', 'tie'] }); scene.add(reader.root);
const crowd = [
  reader,
  makeToon({ shirt: KIMONO[1], hair: 0x1e1a1a, detail: ['belt', 'collar'], trim: 0xf6ead0 }),
  makeToon({ shirt: 0x8a6a3a, hair: 0x23262d, hat: { type: 'boater', color: 0xf0d27a, band: 0x2f4a8a }, detail: ['collar', 'buttons'] }),
  makeToon({ shirt: KIMONO[2], hair: 0x1e1a1a, detail: ['belt', 'collar'], trim: 0xfff0d0 }),
];
crowd.slice(1).forEach(p => scene.add(p.root));
const kidG = new THREE.Group(); kidG.scale.setScalar(0.72); scene.add(kidG);
const kid = makeToon({ shirt: 0xd9a441, hair: 0x1e1a1a, detail: ['stripes'] }); kidG.add(kid.root);
const CROWD_END = [[-3.35, -0.1], [-1.45, -1.5], [-0.4, -1.3], [0.05, -0.1]], KID_END = [-2.9, 0.8];
const newspaper = picture(scene, 0.62, 0.46, 0, 0, 0, (q, W, H) => {
  q.fillStyle = '#f4efe2'; q.fillRect(0, 0, W, H);
  q.fillStyle = '#1e1428'; q.font = `900 ${Math.round(H * 0.13)}px ${JP}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('朝日新聞', W * 0.5, H * 0.1);
  q.fillRect(W * 0.05, H * 0.19, W * 0.9, 4);
  q.font = `900 ${Math.round(H * 0.15)}px ${JP}`; q.textAlign = 'right'; q.fillText('ハチ公', W * 0.93, H * 0.32);
  q.fillStyle = '#e7dfcb'; q.fillRect(W * 0.07, H * 0.25, W * 0.46, H * 0.46); q.strokeStyle = '#1e1428'; q.lineWidth = 4; q.strokeRect(W * 0.07, H * 0.25, W * 0.46, H * 0.46);
  // dibujito de Hachikō sentado
  const cx = W * 0.3, cy = H * 0.52; q.fillStyle = '#f3d9a8'; q.lineWidth = 4;
  q.beginPath(); q.ellipse(cx, cy + 22, 34, 40, 0, 0, 7); q.fill(); q.stroke();
  q.beginPath(); q.arc(cx, cy - 22, 26, 0, 7); q.fill(); q.stroke();
  for (const s of [-1, 1]) { q.beginPath(); q.moveTo(cx + s * 8, cy - 42); q.lineTo(cx + s * 22, cy - 62); q.lineTo(cx + s * 26, cy - 34); q.closePath(); q.fill(); q.stroke(); }
  q.fillStyle = '#1e1428'; for (const s of [-1, 1]) { q.beginPath(); q.arc(cx + s * 10, cy - 24, 3.5, 0, 7); q.fill(); } q.beginPath(); q.arc(cx, cy - 12, 4.5, 0, 7); q.fill();
  q.beginPath(); q.arc(cx + 34, cy + 8, 12, -1.2, 2.2); q.stroke();
  q.fillStyle = '#9a9488'; for (let i = 0; i < 9; i++) q.fillRect(W * 0.58, H * (0.4 + i * 0.065), W * 0.36, 5); for (let i = 0; i < 3; i++) q.fillRect(W * 0.07, H * (0.78 + i * 0.065), W * 0.86, 5);
  q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(3, 3, W - 6, H - 6);
}, 512);
newspaper.material.side = THREE.DoubleSide;
// gente de fondo
k.walker({ toon: { shirt: KIMONO[3], hair: 0x1e1a1a, detail: ['belt', 'collar'] }, cx: -1, z: -2.4, speed: 0.55, off: 2, dir: -1, span: 14, pose: () => ({ y: 0.3 }) });
k.walker({ toon: { shirt: 0x3f6ea8, hair: 0x2b2118, hat: { type: 'boater', color: 0xe8c56a, band: 0x2b2118 } }, cx: 0, z: -5.6, speed: 0.8, off: 5, dir: 1, span: 30 });
k.walker({ toon: { shirt: 0xb04a5a, hair: 0x1e1a1a, detail: ['belt'] }, cx: 0, z: -5.9, speed: 0.6, off: 14, dir: -1, span: 30 });
k.walker({ toon: { shirt: 0x5a8a4a, hair: 0x6b4a2a, detail: ['collar'] }, cx: UX, z: -2.3, speed: 0.75, off: 4, dir: 1, span: 16 });
k.walker({ toon: { shirt: 0xe0e0e8, hair: 0x23262d, detail: ['stripes'] }, cx: UX, z: -2.9, speed: 0.6, off: 9, dir: -1, span: 16 });
const train = makeTrain();

// ---------- partículas ----------
const N_FALL = 70;
const fall = Array.from({ length: N_FALL }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.visible = false; m.userData = { sx: ((i * 0.6180339) % 1), sz: ((i * 0.4142) % 1), sy: ((i * 0.7548) % 1), r: i * 1.37 }; scene.add(m); return m; });
const FALL = { petal: { col: 0xffb7cf, w: 0.07, h: 0.05, v: 0.7, n: 40 }, rain: { col: 0xbfe0ff, w: 0.014, h: 0.36, v: 7.5, n: 70 }, snow: { col: 0xffffff, w: 0.06, h: 0.06, v: 0.6, n: 60 }, leaf: { col: 0xe8862a, w: 0.09, h: 0.06, v: 0.95, n: 36 }, ginkgo: { col: 0xf6c63a, w: 0.09, h: 0.07, v: 0.8, n: 34 }, confetti: { col: 0xffffff, w: 0.06, h: 0.04, v: 1.1, n: 46 } };
const CONF = [0xffd23a, 0xd63c3c, 0x59c36a, 0x3f8fd8, 0xff8fb0];
function weather(t, mode, cx, cz, amt = 1, span = 4.6) {
  const f = FALL[mode];
  fall.forEach((m, i) => {
    const on = !!f && i < f.n * amt; m.visible = on; if (!on) return;
    const d = m.userData, H = 4.6, y = H - ((t * f.v + d.sy * H) % H);
    m.position.set(cx + (d.sx - 0.5) * 2 * span + (mode === 'rain' ? 0 : 0.25 * Math.sin(t * 1.3 + d.r)), y, cz + (d.sz - 0.5) * 4.4);
    m.scale.set(f.w, f.h, 1); m.material.color.setHex(mode === 'confetti' ? CONF[i % 5] : f.col); m.material.opacity = mode === 'rain' ? 0.65 : 0.95;
    m.rotation.set(mode === 'rain' ? 0 : t * 2 + d.r, mode === 'rain' ? 0 : t * 1.5 + d.r, mode === 'rain' ? 0.18 : t * 3 + d.r);
  });
}
const ripples = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.08, 20), new THREE.MeshBasicMaterial({ color: 0xdff0ff, transparent: true })); m.rotation.x = -PI / 2; m.visible = false; scene.add(m); return m; });
const sparks = [0, 1, 2, 3, 4, 5].map(() => k.glyph('✦', '#fff1a8', 0.26));
const hearts = [0, 1, 2].map(() => k.glyph('♥', '#ff5a7a', 0.3));
const qMark = k.glyph('?', '#ffd23a', 0.42), bang = [0, 1, 2].map(() => k.glyph('!', '#ffd23a', 0.36));
const notes = [0, 1].map(() => k.glyph('✦', '#ffe9a3', 0.2));
const stars = Array.from({ length: 10 }, (_, i) => { const g = k.glyph('✦', '#fff6c0', 0.22); return g; });
const sunDisc = new THREE.Group(); scene.add(sunDisc);
{ const s = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 12), basic(0xffd23a)), 0.025); sunDisc.add(s);
  for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.24), basic(0xffd23a)); r.position.set(Math.cos(i * PI / 4) * 0.64, Math.sin(i * PI / 4) * 0.64, 0); r.rotation.z = i * PI / 4 - PI / 2; sunDisc.add(r); } }
const moon = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), basic(0xfff3c4)); scene.add(moon);
const snowPuff = k.puffs(5), dustA = k.puffs(4), dustB = k.puffs(4), chalkDust = k.puffs(3), clothPuff = k.puffs(5);

// ---------- contador de días (arriba, en pantalla) ----------
const ctr = document.createElement('div');
ctr.style.cssText = 'position:absolute;left:540px;top:255px;transform:translate(-50%,-50%);text-align:center;opacity:0;white-space:nowrap;pointer-events:none';
ctr.innerHTML = '<div style="display:inline-block;font:600 30px Montserrat;letter-spacing:1px;background:#1e1428;color:#fff;padding:7px 16px;border-radius:8px">DÍAS ESPERANDO</div>' +
  '<div id="ctrN" style="font:800 92px Montserrat;color:#fff;margin-top:4px;text-shadow:0 6px 0 #1e1428,6px 0 0 #1e1428,-6px 0 0 #1e1428,0 -6px 0 #1e1428,4px 4px 0 #1e1428,-4px 4px 0 #1e1428,4px -4px 0 #1e1428,-4px -4px 0 #1e1428">1</div>';
document.body.appendChild(ctr);
const ctrN = ctr.querySelector('#ctrN');
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
let lastN = -1, lastChange = -9;
function dayCount(t) {
  if (t < c[5] || t >= c[10]) return null;
  if (t < sigT) return 1;
  if (t < c[6]) return 2;
  if (t < c[7]) return Math.round(2 * Math.pow(2693 / 2, prog(t, c[6] + 0.2, c[7] - 0.15) ** 1.15));     // 21-may-1925 -> 4-oct-1932
  if (t < n34T) return 2693;
  if (t < c[9]) return Math.round(lerp(2693, 3257, prog(t, n34T, n34T + 1.3)));                          // -> 21-abr-1934
  return Math.round(lerp(3257, 3578, prog(t, masT, hastaT + 0.3)));                                       // -> 8-mar-1935
}
function poseCounter(t) {
  const n = dayCount(t);
  if (n === null) { ctr.style.opacity = 0; return; }
  if (n !== lastN) { ctrN.textContent = fmt(n); if (Math.abs(n - lastN) === 1 || lastN < 0) lastChange = t; lastN = n; }
  const a = Math.min(prog(t, c[5], c[5] + 0.25), 1 - prog(t, c[10] - 0.2, c[10]));
  ctr.style.opacity = a; const pop = 1 + 0.25 * Math.exp(-8 * Math.max(0, t - lastChange)) * (t >= lastChange ? 1 : 0);
  ctr.style.transform = `translate(-50%,-50%) scale(${pop.toFixed(3)})`;
}

// ---------- utilidades de pose ----------
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const above = (fn, dy = 0.42) => () => fn().clone().setY(fn().y + dy);
const toCam = v => V(v.x, v.y, 2.6);
/** Recorrido por puntos [[t, x, z], ...]: posición, giro y paso. */
function path(t, pts, stride = 0.46) {
  let dist = 0, face = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [t0, x0, z0] = pts[i], [t1, x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0);
    if (L > 0.01) face = Math.atan2(x1 - x0, z1 - z0);
    if (t < t1 || i === pts.length - 2) {
      const u = lin(t, t0, t1);
      return { x: lerp(x0, x1, u), z: lerp(z0, z1, u), face, walk: L > 0.01 ? win(t, t0 - 0.04, t1 + 0.12, 0.1) : 0, phase: (dist + L * u) / (2 * stride), stride, done: t >= pts[pts.length - 1][0] };
    }
    dist += L;
  }
}
const yPlat = z => z < -1.82 ? 0.3 : z < -1.55 ? 0.3 * (-1.55 - z) / 0.27 : 0;
const head = { dog: V(0, 0, 0), ueno: V(0, 0, 0), uIn: V(0, 0, 0), read: V(0, 0, 0), stat: V(0, 0, 0), sU: V(0, 0, 0), sD: V(0, 0, 0), crowd: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] };
const SPOT = V(-0.9, 0, -0.3), GATE = V(0, 1.3, -1.7);
const DOGH = () => head.dog;

// ---------- el perro, cuadro por cuadro ----------
function poseDog(t) {
  let p = { t, blink: blinkAt(t, 0.7) };
  const sitAt = (face = 0.45) => Object.assign(p, { x: SPOT.x, z: SPOT.z, face: face + 0.05 * Math.sin(t * 0.9), sit: 1 });
  if (t < c[2]) {                       // gancho: espera sentado en la salida, mira el tren
    sitAt(0.4); p.look = t < 1.1 ? V(-0.9, 0.8, 2.6) : t < nuncaT ? GATE : t < bajarT + 0.9 ? V(-0.9, 0.8, 2.6) : t < casiT ? GATE : V(-0.95, 0.75, 2.6);
    p.wag = t < nuncaT ? 0.8 : 0.2; p.mood = t < nuncaT ? 'neutral' : 'worried';
    p.tilt = t > bajarT ? 0.18 * Math.sin(prog(t, bajarT, bajarT + 0.4) * PI / 2) : 0; p.droop = t > bajarT ? 0.3 : 0;
    p.snow = back(lin(t, nieveT, nieveT + 0.7));
    p.squash = settle(t, perroT, 0.06);
  } else if (t < c[3]) {                // casa: salta alrededor del profesor
    const bx = HX - 0.85;
    if (t < profT + 0.2) {
      const jump = hop(t, c[2] + 0.2, 0.22, 0.42) + hop(t, c[2] + 0.75, 0.18, 0.4) + hop(t, llamaT + 0.2, 0.2, 0.42);
      Object.assign(p, { x: bx + 0.15 * Math.sin(t * 3), z: 0.55, face: 0.6 + 0.4 * Math.sin(t * 2.2), y: jump, wag: 1, mood: 'happy', look: toCam(head.dog), squash: settle(t, c[2] + 0.62, 0.15) * settle(t, llamaT + 0.62, 0.15) });
      if (t > akitaT - 0.1) Object.assign(p, { sit: prog(t, akitaT - 0.1, akitaT + 0.15), x: bx, face: 0.35, y: 0, tilt: 0.25 * Math.sin(prog(t, akitaT, akitaT + 0.5) * PI), mood: 'pant', wag: 0.7, look: V(bx + 0.2, 0.9, 2.6) });
    } else {
      const g = path(t, [[profT + 0.2, bx, 0.55], [profT + 0.75, HX - 0.2, 0.62]], 0.32);
      Object.assign(p, g, { look: head.ueno, wag: 1, mood: t > uenoT0 + 0.2 ? 'happy' : 'pant', sit: prog(t, profT + 0.75, profT + 1.0), y: 0 });
      if (g.done) p.face = 0.9 + 0.1 * Math.sin(t * 2);
    }
  } else if (t < tardesT) {             // a la estación con el profesor
    const g = path(t, [[c[3], -4.7, 0.95], [shibT - 0.35, -0.9, 0.95], [shibT + 0.1, -0.9, -0.3]], 0.32);
    Object.assign(p, g, { wag: 0.9, mood: 'pant', look: g.walk > 0.5 ? V(g.x + 1.5, 0.8, 2.4) : head.ueno, sit: prog(t, shibT + 0.1, shibT + 0.35) });
    if (g.done) { p.face = 0.5; p.mood = 'happy'; }
  } else if (t < c[4]) {                // a la tarde: lo espera y lo recibe
    sitAt(0.5); p.look = t < salT ? GATE : head.ueno; p.wag = t < salT - 0.3 ? 0.3 : 1; p.mood = t < salT ? 'neutral' : 'happy';
    if (t > salT + 0.1) { p.sit = 1 - prog(t, salT + 0.1, salT + 0.35); p.y = hop(t, salT + 0.2, 0.06); }
    if (t > trenT + 0.1) { p.up = prog(t, trenT + 0.1, trenT + 0.3); p.sit = 0; p.face = lerp(0.5, 1.25, prog(t, trenT, trenT + 0.3)); p.y = 0.03 * Math.sin(t * 9); }
  } else if (t < esaT) {                // (aula) no está
    hachi.root.visible = false; return;
  } else if (t < c[5]) {                // esa tarde: se para, mira a cada uno... y no baja
    sitAt(0.45); p.look = t < bajaT ? GATE : V(lerp(0, 3, prog(t, bajaT, tren2T)), 1.2, lerp(-1.6, -0.6, prog(t, bajaT, tren2T)));
    p.sit = 1 - prog(t, esaT + 0.35, esaT + 0.6); p.wag = t < tren2T ? 0.8 : 0.15 * (1 - prog(t, tren2T, tren2T + 0.4));
    p.mood = t < tren2T ? 'neutral' : 'worried'; p.droop = 0.5 * prog(t, tren2T, tren2T + 0.4); p.y = hop(t, esaT + 0.6, 0.05);
    if (t > tren2T) p.look = V(-0.95, 0.75, 2.6);
  } else if (t < sigT) {                // espera, y espera (se hace de noche)
    sitAt(0.4); p.sit = prog(t, c[5], c[5] + 0.35); p.droop = 0.4; p.mood = 'worried'; p.look = GATE; p.tilt = 0.15 * Math.sin(t * 1.3);
    if (t > esp2T) { p.mood = 'neutral'; p.blink = Math.max(p.blink, 0.6 * win(t, esp2T + 0.3, sigT - 0.05, 0.25)); p.droop = 0.3; }
  } else if (t < c[6]) {                // al día siguiente vuelve al trote
    const g = path(t, [[sigT + 0.05, -4.6, 0.35], [vuelveT + 0.05, -0.9, -0.3]], 0.32);
    Object.assign(p, g, { wag: 0.8, mood: 'pant', look: V(g.x + 1.5, 0.8, 2.2), sit: prog(t, vuelveT + 0.05, vuelveT + 0.3) });
    if (g.done) { p.face = 0.45; p.look = GATE; p.mood = 'neutral'; p.squash = settle(t, vuelveT + 0.3, 0.1); }
  } else if (t < c[7]) {                // las estaciones del año
    sitAt(0.45); p.look = GATE; p.wag = 0.3; p.mood = 'neutral';
    if (t >= cerT - 0.1 && t < lluT - 0.18) { p.look = V(-3.0, 2.0, 0.5); p.mood = 'happy'; p.wag = 0.8; }
    if (t >= lluT - 0.18 && t < nevT - 0.1) { p.droop = 0.7; p.mood = 'worried'; p.look = V(-0.9, 2.4, 1.2); }
    if (t >= nevT - 0.1 && t < sigueT) { p.snow = back(lin(t, nevT, nevT + 0.7)); p.mood = 'neutral'; p.look = V(-0.95, 0.8, 2.6); }
    if (t >= sigueT && t < sigueT + 0.45) { p.shake = win(t, sigueT, sigueT + 0.45, 0.1); p.snow = 1 - prog(t, sigueT, sigueT + 0.3); p.mood = 'happy'; }
    if (t >= sigueT + 0.45) {
      const g = path(t, [[sigueT + 0.5, -4.6, 0.35], [todosT - 0.05, -0.9, -0.3]], 0.32);
      Object.assign(p, g, { sit: prog(t, todosT - 0.05, todosT + 0.2), wag: 0.8, mood: 'pant', look: V(g.x + 1.5, 0.8, 2.2) });
      if (g.done) { p.face = 0.4; p.look = V(-0.95, 0.75, 2.6); p.mood = 'neutral'; p.squash = settle(t, todosT + 0.2, 0.1); }
    }
  } else if (t < c[8]) {                // el diario y la gente
    sitAt(0.4); p.look = t < japT ? GATE : V(-0.95, 0.8, 2.6); p.wag = t > japT ? 1 : 0.3; p.mood = t > japT + 0.2 ? 'happy' : 'neutral';
    if (t > histT && t < japT) { p.look = head.read; p.tilt = 0.2; p.mood = 'surprised'; }
    p.y = hop(t, japT + 0.6, 0.06);
  } else if (t < c[9]) {                // la estatua de 1934, con él ahí
    sitAt(0.35); p.look = t < estatT ? V(-0.95, 0.8, 2.6) : t < hachT ? head.stat : V(-1.0, 0.8, 2.6); p.wag = 0.8;
    p.mood = t < estatT ? 'happy' : t < bronT + 0.1 ? 'surprised' : 'happy'; p.y = hop(t, bronT + 0.15, 0.08) + hop(t, hachT + 0.1, 0.08);
  } else if (t < c[10]) {                // más de nueve años: se acuesta tranquilo
    Object.assign(p, { x: -1.05, z: -0.3, face: 0.3, lie: prog(t, c[9], c[9] + 0.5), sit: 1 - prog(t, c[9], c[9] + 0.5), wag: 0.15, look: head.stat, mood: 'neutral', droop: 0.15 });
    if (t > hastaT - 0.2) { p.look = null; p.mood = 'sleep'; p.rest = prog(t, hastaT, vidaT + 0.2); p.blink = 0; }
  } else { hachi.root.visible = false; return; }
  hachi.root.visible = true; hachi.pose(p); hachi.head(head.dog);
}

// ---------- el profesor ----------
function poseUeno(t) {
  let on = false, p = null, w = 0;
  if (t >= c[2] && t < c[3]) {
    on = true; const ux = HX + 0.45, uz = 0.25;
    p = { x: ux, z: uz, face: -0.35, look: t < profT ? head.dog : V(ux, 1.5, 2.6), squash: breathe(t), ...moodAt(t, [[0, 'happy'], [profT, 'neutral'], [uenoT0, 'happy']]) };
    p.handR = talk(t, ux, uz, 1); p.wR = t > profT && t < profT + 0.9 ? 0.6 : 0;
    if (t > profT + 0.9) { p.crouch = 0.45 * prog(t, profT + 0.9, profT + 1.2); p.look = head.dog; p.handR = head.dog.clone().add(tmp.set(0.02, 0.17 + 0.03 * Math.sin(t * 8), 0)); p.wR = prog(t, profT + 1.0, profT + 1.3); p.face = -0.75; }
  } else if (t >= c[3] && t < tardesT) {
    on = true; const g = path(t, [[c[3], -4.3, 0.3], [shibT - 0.35, 0.1, 0.35], [shibT + 0.15, 0.1, 0.35], [shibT + 0.55, 0.0, -0.9], [tardesT, 0.0, -1.85]]);
    p = { ...g, y: yPlat(g.z), look: g.walk > 0.5 ? V(g.x + 1.4, 1.4, 2.4) : head.dog, mood: 'happy' };
    if (t > shibT - 0.4 && t < shibT + 0.2) { p.face = -0.7; p.handR = V(g.x + 0.15, 1.75 + 0.06 * Math.sin(t * 14), g.z + 0.25); p.wR = win(t, shibT - 0.35, shibT + 0.15, 0.1); }
    if (t < shibT - 0.4) { p.handR = talk(t, g.x, g.z, 1, 2); p.wR = 0.4; p.look = t < acomT ? toCam(head.dog) : head.dog; }
  } else if (t >= salT - 0.4 && t < c[4]) {
    on = true; const t0 = salT - 0.15, g = path(t, [[t0, 0.0, -2.55], [t0 + 0.55, 0.0, -1.6], [t0 + 1.05, -0.2, -0.2]]);
    p = { ...g, y: yPlat(g.z), look: head.dog, ...moodAt(t, [[0, 'neutral'], [t0 + 0.4, 'happy']]) };
    if (g.done) { p.face = -1.25; p.crouch = 0.2; p.handR = head.dog.clone().add(tmp.set(0.1, 0.12, 0.08)); p.wR = prog(t, t0 + 1.05, t0 + 1.25); p.handL = null; }
    on = t >= t0 - 0.05;
  }
  if (!on) { hide(ueno); brief.visible = false; }
  else { if (!p.handL) { p.handL = V(p.x - 0.22, 0.82, p.z + 0.05); p.wL = 0.25; } P(ueno, p, t, 3); ueno.head.getWorldPosition(head.ueno); brief.visible = true; ueno.hand(0, brief.position); brief.rotation.set(0, p.face || 0, 0.05 * Math.sin(t * 5)); }
  // en el aula, sin sombrero
  if (t >= c[4] && t < esaT) {
    const ux = AX + 0.25, uz = -1.82, bad = prog(t, descT, descT + 0.3);
    const pp = { x: ux, z: uz, face: lerp(-0.75, -0.25, bad), squash: breathe(t), lean: 0.08 * bad + 0.04 * Math.sin(t * 2) * bad, crouch: 0.5 * prog(t, univT, univT + 0.8),
      look: t < prof2T ? V(AX - 0.1, 1.6, -2.2) : t < descT ? V(ux, 1.5, 2.6) : V(ux + 0.2, 1.0, 2.0), ...moodAt(t, [[0, 'neutral'], [descT, 'worried']]) };
    if (t < descT) { pp.handL = V(AX - 0.12 + 0.12 * Math.sin(t * 4.5), 1.6 + 0.07 * Math.sin(t * 7.3), -2.15); pp.wL = win(t, c[4] + 0.2, prof2T + 0.1, 0.2) + (t > prof2T ? win(t, prof2T + 0.1, descT, 0.2) * 0.0 : 0); pp.handR = t > prof2T ? talk(t, ux, uz, 1) : null; pp.wR = t > prof2T ? 0.6 : 0; }
    else { uenoIn.head.getWorldPosition(tmp); pp.handL = tmp.clone().add(tmp2.set(-0.05, 0.12, 0.26)); pp.wL = prog(t, descT, descT + 0.25); pp.handR = V(ux + 0.4, 0.95, uz + 0.25); pp.wR = 0.6; }
    P(uenoIn, pp, t, 5); uenoIn.head.getWorldPosition(head.uIn);
    // la tiza: en la mano, y se cae
    chalk.visible = true; const fallT = descT + 0.2;
    if (t < fallT) { uenoIn.hand(0, chalk.position); chalk.rotation.set(0.4, 0, 0.6); }
    else { const u = prog(t, fallT, fallT + 0.45); uenoIn.hand(0, tmp); chalk.position.set(ux - 0.35, lerp(1.15, 0.02, Math.min(1, lin(t, fallT, fallT + 0.42) ** 2)) + hop(t, fallT + 0.42, 0.06, 0.2), uz + 0.35); chalk.rotation.set(t * 6 * (1 - u), 0, PI / 2); }
    chalkDust(t, fallT + 0.42, ux - 0.35, uz + 0.35, 1, 0.03);
  } else { hide(uenoIn); chalk.visible = false; }
}

// ---------- pasajeros y tren ----------
function posePassengers(t) {
  const ts = trainState(t);
  train.g.visible = !!ts && (t < c[4] || t >= esaT) && t < c[10];
  if (train.g.visible) {
    train.g.position.x = ts.x; train.wheels.forEach(w => { w.rotation.z = -ts.x / 0.22; });
    train.doors.forEach(d => { d.position.x = d.userData.s * (0.093 + 0.19 * ts.open); });
    train.g.position.y = 0.006 * Math.sin(t * 23) * (ts.open ? 0 : 1);
  }
  const plan = [];
  const [a0] = STOPS[0], [a2] = STOPS[2];
  plan.push([pass[0], a0 + 0.3, 'R'], [pass[1], a0 + 0.75, 'L'], [pass[2], a0 + 1.25, 'R']);
  plan.push([pass[1], a2 + 0.25, 'L'], [pass[0], a2 + 0.6, 'R'], [pass[2], a2 + 1.0, 'R']);
  const used = new Set();
  plan.forEach(([tn, t0, side], i) => {
    if (used.has(tn) || t < t0 - 0.05 || t > t0 + 3.6) return;
    used.add(tn);
    const pts = side === 'R' ? [[t0, 0.05, -2.55], [t0 + 0.6, 0.0, -1.6], [t0 + 1.0, 0.15, -1.15], [t0 + 3.5, 5.6, -0.55]] : [[t0, -0.05, -2.55], [t0 + 0.6, 0.0, -1.6], [t0 + 1.0, -0.35, -1.25], [t0 + 3.5, -6.0, -1.25]];
    const g = path(t, pts);
    P(tn, { ...g, y: yPlat(g.z), mood: 'neutral', look: V(g.x + (side === 'R' ? 1.5 : -1.5), 1.4, 2.4) }, t, i * 1.7);
  });
  pass.forEach(tn => { if (!used.has(tn)) tn.root.visible = false; });
  if (t >= c[4] && t < esaT) pass.forEach(tn => { tn.root.visible = false; });
}

// ---------- gente que lee el diario y se junta ----------
function poseCrowd(t) {
  const on = t >= c[7] - 0.05 && t < c[9];
  if (!on) { crowd.forEach(x => { x.root.visible = false; }); kid.root.visible = false; newspaper.visible = false; return; }
  const reveal = t >= bronT;
  crowd.forEach((tn, i) => {
    const [ex, ez] = CROWD_END[i];
    let p;
    if (i === 0 && t < japT + 0.1) {      // el lector
      const rx = -2.8, rz = 0.35;
      p = { x: rx, z: rz, face: 0.35, squash: breathe(t), look: t < histT ? V(rx + 0.12, 0.8, 0.9) : V(rx + 0.9, 1.1, 2.6), ...moodAt(t, [[0, 'neutral'], [histT, 'surprised'], [histT + 0.5, 'happy']]),
        handL: V(rx - 0.17, 0.66, rz + 0.36), handR: V(rx + 0.25, 0.66, rz + 0.33), wL: 1, wR: 1, y: hop(t, histT, 0.1) };
    } else {
      const t0 = i === 0 ? japT + 0.1 : japT - 0.1 + i * 0.14, sx = i === 0 ? -2.8 : (ex < -1 ? -6.2 : 5.8), sz = i === 0 ? 0.35 : ez;
      const g = path(t, [[t0, sx, sz], [t0 + 0.9, ex, ez]]);
      p = { ...g, look: reveal && t < hachT ? head.stat : head.dog, mood: 'happy', squash: g.done ? breathe(t, i) : 1 };
      if (g.done) {
        p.face = Math.atan2(SPOT.x - ex, SPOT.z - ez) * 0.4 + 0.35 * (ex < -1 ? 1 : -1) * 0;
        p.face = clamp(Math.atan2(SPOT.x - ex, SPOT.z - ez), -1.0, 1.0) * 0.6;
        const clap = Math.abs(Math.sin(t * 13 + i)), cheer = win(t, bronT, bronT + 0.9, 0.15);
        if (t > tantoT && t < estatT) { p.handR = talk(t, ex, ez, 1, i); p.wR = 0.5; }
        if (t > bronT + 0.6) { p.handL = V(ex - 0.05 - 0.07 * clap, 1.12, ez + 0.32); p.handR = V(ex + 0.05 + 0.07 * clap, 1.12, ez + 0.32); p.wL = p.wR = 1; }
        if (cheer > 0.01) { p.handL = V(ex - 0.25, 1.85, ez + 0.1); p.handR = V(ex + 0.25, 1.85, ez + 0.1); p.wL = p.wR = cheer; p.y = hop(t, bronT + 0.05 + i * 0.05, 0.12); }
      }
    }
    P(tn, p, t, 11 + i * 1.3); tn.head.getWorldPosition(head.crowd[i]);
    if (i === 0) tn.head.getWorldPosition(head.read);
  });
  // el diario en las manos del lector
  newspaper.visible = t < japT + 0.1;
  if (newspaper.visible) { reader.hand(0, tmp); reader.hand(1, tmp2); newspaper.position.copy(tmp).add(tmp2).multiplyScalar(0.5).add(tmp3.set(0, 0.1, 0.03)); newspaper.rotation.set(-0.2, 0.3, 0.03 * Math.sin(t * 3)); }
  // el nene que saluda
  const kOn = t >= japT; kid.root.visible = kOn;
  if (kOn) {
    const g = path(t, [[japT + 0.2, -6.0, KID_END[1]], [japT + 1.1, KID_END[0], KID_END[1]]], 0.36);
    kidG.position.set(g.x, 0, g.z);
    const wave = g.done ? 1 : 0;
    kid.pose(alive({ face: g.done ? 0.55 : g.face, walk: g.walk, phase: g.phase, stride: 0.36, look: head.dog, mood: 'happy', blink: blinkAt(t, 4),
      handR: V(g.x + 0.2, 1.3 + 0.08 * Math.sin(t * 12), g.z + 0.15), wR: wave, y: hop(t, bronT + 0.1, 0.15) / 0.72 }, t, 4));
    kid.head.getWorldPosition(head.crowd[4]);
  }
}

// ---------- estatuas ----------
function poseStatues(t) {
  // 1934 en Shibuya: aparece en el pedestal tapada, le sacan la tela
  const on34 = t >= estatT - 0.25 && t < c[10];
  statue34.visible = on34;
  if (on34) {
    const s = back(lin(t, estatT - 0.25, estatT + 0.1)); statue34.scale.set(1, Math.max(s, 0.001), 1);
    const off = prog(t, bronT, bronT + 0.5); cloth.visible = off < 0.99; cloth.position.y = 1.6 * off; cloth.rotation.z = 1.5 * off; cloth.scale.setScalar(1 - 0.6 * off);
    ribbon.visible = t < inaugT + 0.2; ribbon.scale.x = 1 - prog(t, inaugT, inaugT + 0.2);
    statDog34.root.visible = true;
    statDog34.pose({ x: statueSpot.x, y: 0.7 * s, z: statueSpot.z - 0.05, face: 0.25, sit: 1, mood: 'neutral', t: 0, look: V(statueSpot.x + 0.3, 1.5, 3) });
    statDog34.root.visible = off > 0.2; statDog34.head(head.stat);
  } else statDog34.root.visible = false;
  // 2015 en la universidad: el reencuentro
  const on15 = t >= c[10];
  statDog15.root.visible = statUeno.root.visible = statBrief.visible = on15;
  if (on15) {
    statDog15.pose({ x: UX - 0.32, y: 0.5, z: -0.5, face: 1.05, up: 0.85, mood: 'happy', t: 0.4, wag: 0, look: V(UX + 0.3, 1.95, -0.6) });
    statDog15.head(head.sD);
    statUeno.pose({ x: UX + 0.42, y: 0.5, z: -0.62, face: -0.85, crouch: 0.18, lean: 0.12, look: head.sD, mood: 'happy',
      handR: head.sD.clone().add(tmp.set(0.05, 0.16, 0.06)), wR: 1, handL: V(UX + 0.2, 1.3, -0.62 + 0.3), wL: 0.3 });
    statUeno.head.getWorldPosition(head.sU);
    statUeno.hand(0, statBrief.position); statBrief.rotation.y = -0.85;
  }
}

// ---------- clima, cielo, estaciones del año ----------
function poseWorld(t) {
  const sk = skyAt(t); scene.background = SKY[sk];
  const [a, s, col] = LIGHT[sk]; if (amb) amb.intensity = a; k.light.sun.intensity = s; k.light.sun.color.setHex(col);
  const inSt = t < c[2] || (t >= c[3] && t < c[4]) || (t >= esaT && t < c[10]);
  // reloj de la estación: vuela en las esperas
  const fast = t >= c[5] && t < c[7] ? (t - c[5]) * (t > c[6] ? 9 : 2.5) : 0, base = 17.5 + (t < c[2] ? 0 : 0);
  hands[0].rotation.z = -(base + fast) / 12 * 2 * PI; hands[1].rotation.z = -((base + fast) % 1) * 2 * PI - t * 0.3;
  // cerezo según la estación
  let leaf = 0x7fc46a, bl = 0;
  if (t < c[3]) { leaf = 0x7fc46a; }
  if (t >= cerT - 0.15 && t < lluT - 0.18) { leaf = 0xffb7cf; bl = back(lin(t, cerT - 0.15, cerT + 0.2)); }
  else if (t >= lluT - 0.18 && t < nevT - 0.1) leaf = 0x5fae4d;
  else if (t >= nevT - 0.1 && t < sigueT) leaf = 0xeef2f8;
  else if (t >= sigueT && t < c[7]) leaf = 0xe8862a;
  else if (t >= c[7] && t < c[9]) leaf = 0x7fc46a;
  else if (t >= c[9] && t < c[10]) { leaf = 0xffc4d6; bl = 1; }
  canopyMat.color.setHex(leaf); blossoms.forEach((b, i) => { b.visible = bl > 0.01; b.scale.setScalar(Math.max(bl, 0.001) * (0.8 + 0.4 * Math.sin(i))); });
  cherry.rotation.z = 0.025 * Math.sin(t * 1.4) + (sk === 'rain' ? 0.02 * Math.sin(t * 5) : 0);
  // suelo: mojado y nevado
  wetGround.material.opacity = sk === 'rain' ? 0.35 : 0;
  snowGround.material.opacity = t < c[2] ? 0.92 * prog(t, nieveT - 0.1, nieveT + 0.6) : t >= nevT - 0.1 && t < sigueT ? 0.92 * prog(t, nevT - 0.1, nevT + 0.6) : t >= sigueT && t < sigueT + 0.6 ? 0.92 * (1 - prog(t, sigueT, sigueT + 0.6)) : 0;
  // partículas que caen
  let mode = null, cx = -1.2, cz = 0.2, amt = 1, span = 4.6;
  if (inSt) {
    if (t < c[2]) { mode = t < nieveT - 0.1 ? 'rain' : 'snow'; amt = 0.55 + 0.45 * prog(t, 0, 0.3); }
    else if (t >= cerT - 0.15 && t < lluT - 0.18) mode = 'petal';
    else if (sk === 'rain') mode = 'rain';
    else if (t >= nevT - 0.1 && t < sigueT + 0.2) mode = 'snow';
    else if (t >= sigueT + 0.2 && t < c[7]) mode = 'leaf';
    else if (t >= bronT + 0.05 && t < c[9]) { mode = 'confetti'; cx = -1.6; amt = prog(t, bronT, bronT + 0.3); }
    else if (t >= c[9] && t < c[10]) { mode = 'petal'; amt = 0.4; }
  } else if (t >= c[10]) { mode = 'ginkgo'; cx = UX; cz = 0; amt = 0.6 + 0.4 * prog(t, finT, juntosT); span = 3.5; }
  weather(t, mode, cx, cz, amt, span);
  ripples.forEach((m, i) => { const on = sk === 'rain'; m.visible = on; if (!on) return; const u = (t * 1.6 + i / 5) % 1; m.position.set(-1.6 + ((i * 0.73) % 1) * 1.6, 0.012, -0.1 + ((i * 0.37) % 1) * 1.0); m.scale.setScalar(0.4 + 2.2 * u); m.material.opacity = 0.8 * (1 - u); });
  // noche: estrellas y luna; lapso de tiempo: el sol cruza el cielo
  const night = sk === 'night';
  stars.forEach((g, i) => k.glyphAt(g, tmp.set(-3.2 + (i * 0.71) % 1 * 5.6, 3.4 + ((i * 0.37) % 1) * 2.6, -9.3), 0, 0, night ? (0.6 + 0.4 * Math.sin(t * 6 + i * 1.7)) * prog(t, esp2T, esp2T + 0.3) : 0, 0));
  moon.visible = night; moon.position.set(1.6, 5.2, -9.5);
  const lapse = t >= sigueT + 0.1 && t < c[7];
  const duskSun = t >= c[9] && t < c[10];
  sunDisc.visible = lapse || duskSun;
  if (lapse) { const a2 = ((t - sigueT) * 3.0) % PI; sunDisc.position.set(-3.6 + 5.6 * a2 / PI, 2.8 + 3.0 * Math.sin(a2), -9.5); sunDisc.rotation.z = t * 3; }
  if (duskSun) { const u = prog(t, c[9], c[10]); sunDisc.position.set(-3.2, lerp(3.6, 1.6, u), -9.5); sunDisc.rotation.z = t; sunDisc.scale.setScalar(1.3); } else sunDisc.scale.setScalar(1);
}

// ---------- signos ----------
function poseGlyphs(t) {
  k.glyphAt(qMark, head.dog, 0.05, 0.42, popIn(t, tren2T + 0.1, c[5] + 0.6), 0.15 * Math.sin(t * 5));
  hearts.forEach((g, i) => {
    let s = 0, at2 = head.dog, dx = [-0.25, 0.22, 0][i], dy = [0.35, 0.42, 0.55][i];
    if (t >= trenT + 0.1 && t < c[4]) s = popIn(t, trenT + 0.2 + i * 0.12, c[4]);
    if (t >= c[2] && t < c[3]) s = popIn(t, profT + 1.1 + i * 0.15, c[3]);
    if (t >= japT + 0.4 && t < c[8]) s = popIn(t, japT + 0.5 + i * 0.15, c[8]);
    if (t >= c[10]) { at2 = tmp3.copy(head.sD).lerp(head.sU, 0.5); s = popIn(t, juntosT - 0.3 + i * 0.15, END + 2); dy += 0.15; }
    const bob = 0.06 * Math.sin(t * 4 + i * 2);
    k.glyphAt(g, at2, dx, dy + bob, s * (0.9 + 0.1 * Math.sin(t * 8 + i)), 0.2 * Math.sin(t * 3 + i));
  });
  bang.forEach((g, i) => { const hh = head.crowd[[1, 2, 3][i]]; k.glyphAt(g, hh, 0.05, 0.48, t >= c[7] && t < c[9] ? popIn(t, japT + 1.0 + i * 0.12, japT + 2.2) + popIn(t, bronT + 0.05 + i * 0.1, bronT + 1.2) : 0, 0.15 * Math.sin(t * 6 + i)); });
  sparks.forEach((g, i) => {
    let s = 0, at2 = head.stat;
    if (t >= bronT && t < hachT + 0.5) s = (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)) * popIn(t, bronT + 0.2 + i * 0.05, hachT + 0.5);
    if (t >= c[10]) { at2 = tmp3.copy(head.sD).lerp(head.sU, 0.5); s = (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)) * (popIn(t, otraT, losT) + popIn(t, finT, END + 2)); }
    k.glyphAt(g, at2, [-0.5, 0.5, -0.4, 0.45, 0.0, -0.2][i], [0.25, 0.3, -0.25, -0.2, 0.5, -0.45][i], s, t * 1.5 + i);
  });
  if (t >= nevT - 0.1 && t < sigueT + 0.6) snowPuff(t, sigueT + 0.05, head.dog.x - 0.1, head.dog.z, -1, head.dog.y);
  if (t >= sigueT && t < sigueT + 0.6) dustA(t, sigueT + 0.1, head.dog.x + 0.1, head.dog.z, 1, head.dog.y);
  if (t >= bronT - 0.1 && t < bronT + 1) clothPuff(t, bronT, statueSpot.x, statueSpot.z + 0.3, 1, 0.9);
  if (t >= salT - 0.3 && t < c[4]) dustB(t, trenT + 0.1, SPOT.x + 0.2, SPOT.z, 1);
}

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [-0.75, 0.7, 3.6], look: [-0.9, 1.25, -0.5] },
  { t: 1.0, pos: [1.2, 1.9, 6.2], look: [0.5, 1.5, -2.2] },
  { t: 1.3, pos: [0.35, 1.45, 3.1], look: [0.1, 1.25, -1.8] },
  { t: nuncaT - 0.15, pos: [-1.0, 0.92, 2.2], look: [-0.9, 0.72, -0.3] },
  { t: c[1] - 0.05, pos: [-0.55, 0.3, 2.7], look: [-0.9, 0.95, -0.3] },
  { t: c[1] + 0.9, pos: [-0.8, 0.95, 3.4], look: [-0.9, 0.72, -0.3] },
  { t: lluviaT - 0.3, pos: [-0.2, 2.6, 8.6], look: [-0.5, 1.7, -1.6] },
  { t: nieveT - 0.15, pos: [-1.4, 1.2, 3.0], look: [-0.9, 0.8, -0.3] },
  { t: casiT - 0.25, pos: [-1.4, 2.0, 6.8], look: [-1.2, 1.3, -0.8] },
  { t: c[2], pos: [HX - 0.2, 1.9, 7.6], look: [HX - 0.2, 1.2, -1.0], cut: true },
  { t: llamaT - 0.1, pos: [HX - 0.7, 1.05, 3.4], look: [HX - 0.8, 0.7, 0.4] },
  { t: akitaT - 0.05, pos: [HX - 0.95, 0.95, 3.5], look: [HX - 0.85, 0.85, 0.45] },
  { t: profT - 0.1, pos: [HX + 0.35, 1.6, 3.3], look: [HX + 0.35, 1.45, 0.2] },
  { t: uenoT0 + 0.3, pos: [HX - 0.1, 1.45, 4.6], look: [HX - 0.1, 0.95, 0.3] },
  { t: c[3], pos: [-3.6, 1.6, 5.4], look: [-3.6, 1.0, 0.3], cut: true },
  { t: acomT + 0.4, pos: [-1.0, 1.6, 5.0], look: [-1.0, 1.0, 0.1], glide: true },
  { t: shibT - 0.4, pos: [-0.4, 1.6, 4.4], look: [-0.4, 1.2, -0.6] },
  { t: tardesT, pos: [-0.6, 1.1, 3.5], look: [-0.7, 0.7, -0.4] },
  { t: salT - 0.5, pos: [-0.45, 1.7, 5.8], look: [-0.45, 1.2, -1.4] },
  { t: trenT - 0.2, pos: [-0.55, 1.3, 4.6], look: [-0.55, 0.95, -0.4] },
  { t: c[4], pos: [AX + 0.4, 1.9, 7.6], look: [AX + 0.4, 1.45, -1.5], cut: true },
  { t: prof2T - 0.1, pos: [AX + 0.7, 1.65, 2.6], look: [AX + 0.5, 1.5, -1.7] },
  { t: descT - 0.05, pos: [AX + 0.55, 1.55, 1.25], look: [AX + 0.3, 1.45, -1.7] },
  { t: univT + 0.4, pos: [AX + 0.5, 1.9, 8.0], look: [AX + 0.5, 1.35, -1.2] },
  { t: esaT, pos: [0.4, 1.9, 6.6], look: [0.0, 1.35, -2.4], cut: true },
  { t: bajaT - 0.05, pos: [-0.4, 1.3, 3.9], look: [-0.45, 1.0, -1.3] },
  { t: tren2T, pos: [-0.72, 0.9, 2.2], look: [-0.7, 0.72, -0.3] },
  { t: esp1T + 0.3, pos: [-0.6, 1.6, 4.8], look: [-0.5, 1.0, -1.2] },
  { t: esp2T, pos: [-0.5, 2.2, 7.4], look: [-0.5, 1.6, -1.5] },
  { t: sigT, pos: [-2.6, 1.3, 4.4], look: [-2.4, 0.8, -0.2] },
  { t: vuelveT, pos: [-1.1, 1.15, 3.2], look: [-0.95, 0.72, -0.3], glide: true },
  { t: c[6], pos: [-1.2, 1.9, 6.3], look: [-1.2, 1.3, -0.8] },
  { t: c[6] + 1.2, pos: [-1.0, 1.1, 3.4], look: [-0.9, 0.75, -0.3] },
  { t: cerT - 0.05, pos: [-1.7, 1.4, 3.6], look: [-2.1, 1.45, -0.7] },
  { t: lluT - 0.18, pos: [-0.75, 0.95, 2.45], look: [-0.7, 0.72, -0.3] },
  { t: nevT - 0.1, pos: [-1.3, 1.45, 3.9], look: [-1.1, 0.85, -0.5] },
  { t: sigueT, pos: [-0.2, 2.6, 8.6], look: [-0.5, 1.7, -1.6] },
  { t: todosT, pos: [-0.72, 0.95, 2.5], look: [-0.7, 0.72, -0.3] },
  { t: c[7], pos: [-2.0, 1.6, 4.9], look: [-2.1, 1.2, -0.2], cut: true },
  { t: diarioT - 0.05, pos: [-2.75, 1.35, 4.8], look: [-2.8, 1.05, 0.4] },
  { t: histT + 0.25, pos: [-2.7, 1.4, 5.2], look: [-2.75, 1.05, 0.3] },
  { t: japT, pos: [-2.0, 2.1, 8.2], look: [-2.0, 1.1, -0.6] },
  { t: perro2T - 0.1, pos: [-1.2, 1.2, 5.0], look: [-1.2, 0.8, -0.4] },
  { t: tantoT, pos: [-1.4, 2.0, 9.2], look: [-1.4, 1.0, -0.6] },
  { t: n34T - 0.1, pos: [-1.45, 1.9, 8.0], look: [-1.45, 1.0, -0.6] },
  { t: estatT - 0.15, pos: [-1.5, 1.4, 5.6], look: [-1.5, 1.0, -0.75] },
  { t: bronT, pos: [-1.2, 1.4, 5.2], look: [-1.2, 1.05, -0.75] },
  { t: hachT - 0.1, pos: [-1.35, 1.4, 8.4], look: [-1.35, 0.9, -0.6] },
  { t: inaugT - 0.1, pos: [-1.6, 2.3, 9.2], look: [-1.6, 1.1, -0.8] },
  { t: c[9], pos: [-1.5, 1.4, 6.6], look: [-1.5, 0.8, -0.5], cut: true },
  { t: hastaT, pos: [-1.15, 1.0, 3.8], look: [-1.1, 0.5, -0.35] },
  { t: vidaT + 0.25, pos: [-1.5, 2.6, 6.8], look: [-1.6, 1.8, -1.5], glide: true },
  { t: c[10], pos: [UX, 2.0, 8.2], look: [UX, 1.4, -1.5], cut: true },
  { t: univ2T - 0.05, pos: [UX, 2.4, 7.2], look: [UX, 2.0, -2] },
  { t: inaug2T, pos: [UX + 0.05, 1.4, 5.4], look: [UX + 0.05, 0.75, -0.6] },
  { t: losT - 0.05, pos: [UX + 0.05, 1.5, 4.5], look: [UX + 0.05, 0.85, -0.6] },
  { t: finT - 0.1, pos: [UX + 0.05, 1.5, 5.6], look: [UX + 0.05, 0.7, -0.6] },
]);

// ---------- carteles ----------
const tagTop = tag({ text: 'Tokio, 1925', big: true, off: BIG, from: 0, to: nuncaT + 0.9 }); tagTop.from = -0.4;   // ya visible en el cuadro 0
tag({ text: 'Estación de Shibuya', at: () => tmp3.set(4.0, 2.8, -0.9), off: [-220, -230], from: 1.0, to: nuncaT - 0.1 });
tag({ text: 'Lluvia y nieve', big: true, off: BIG, from: lluviaT - 0.1, to: casiT - 0.1 });
tag({ text: 'Casi 10 años', big: true, off: BIG, from: casiT, to: c[2] });
tag({ text: 'Hachikō', at: above(DOGH, 0.38), off: [160, -230], from: llamaT, to: akitaT - 0.1 });
tag({ text: 'Raza akita', big: true, off: BIG, from: akitaT, to: profT - 0.15 });
tag({ text: 'Prof. Hidesaburō Ueno', at: above(() => head.ueno, 0.45), off: [-60, -300], from: profT + 0.1, to: c[3] });
tag({ text: 'Cada mañana', big: true, off: BIG, from: acomT - 0.4, to: shibT - 0.4 });
tag({ text: 'Cada tarde', big: true, off: BIG, from: tardesT + 0.05, to: salT - 0.5 });
tag({ text: '21 de mayo de 1925', big: true, off: BIG, from: mayoT - 0.1, to: descT - 0.1 });
tag({ text: 'Universidad Imperial de Tokio', at: () => tmp3.set(AX - 0.4, 2.5, -2.2), off: [60, -240], from: univT, to: esaT });
tag({ text: '¿Y el profesor?', big: true, off: BIG, from: tren2T + 0.15, to: c[5] + 0.6 });
tag({ text: 'Al día siguiente', big: true, off: BIG, from: sigT + 0.05, to: c[6] });
tag({ text: 'Todos los días', big: true, off: BIG, from: todosT, to: c[7] });
tag({ text: '1932', big: true, off: BIG, from: n32T, to: diarioT - 0.1 });
tag({ text: 'Diario Asahi', at: () => newspaper.position, off: [200, -260], from: diarioT + 0.15, to: japT - 0.1 });
tag({ text: '¡Todo Japón!', big: true, off: BIG, from: japT + 0.15, to: c[8] });
tag({ text: '1934', big: true, off: BIG, from: n34T, to: bronT - 0.1 });
tag({ text: 'Estatua de bronce', at: () => tmp3.set(statueSpot.x, 1.55, statueSpot.z), off: [140, -260], from: bronT + 0.3, to: hachT - 0.1 });
tag({ text: '¡Con él presente!', big: true, off: BIG, from: at('ahi', c[8]) - 0.05, to: c[9] });
tag({ text: '+9 años', big: true, off: [540, 470], from: nueveT, to: c[10] });
tag({ text: '2015', big: true, off: BIG, from: n15T, to: univ2T - 0.05 });
tag({ text: 'Universidad de Tokio', at: () => tmp3.set(UX - 0.2, 4.2, -4.6), off: [40, -200], from: univ2T, to: inaug2T });
tag({ text: 'Hachikō y Ueno', at: () => tmp3.set(UX + 0.05, 2.5, -0.6), off: [0, -210], from: otraT, to: losT - 0.1 });
tag({ text: 'Por fin juntos', big: true, off: BIG, from: finT, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
sfx(at('pero', c[4]), 'riser_to', 0.8); sfx(at('pero', c[4]) + 0.02, 'boom', 0.5);
sfx(STOPS[0][0] - 1.6, 'roll', 0.45);
sfx(salT - 2.2, 'roll', 0.35);
sfx(descT + 0.62, 'thud', 0.6);
sfx(esaT, 'roll', 0.4);
sfx(tren2T + 0.15, 'tap', 0.5);
sfx(sigT + 0.05, 'tap', 0.4);
sfx(lluT - 0.15, 'splash', 0.5);
sfx(sigueT + 0.05, 'puff', 0.5);
sfx(bronT, 'riser_to', 1); sfx(bronT, 'boom', 0.5); sfx(bronT + 0.02, 'puff', 0.5);
sfx(n15T, 'riser_to', 1); sfx(n15T, 'boom', 0.45);
sfx(juntosT - 0.25, 'pop', 0.5);

// ---------- cuadro ----------
k.follow(t => t >= c[10] ? head.sD : (t >= c[4] && t < esaT) ? head.uIn : head.dog);
k.run(t => {
  poseWorld(t);
  poseUeno(t); poseDog(t); poseUeno(t);           // dos pasadas: se miran entre ellos
  posePassengers(t); poseCrowd(t); poseStatues(t); poseDog(t);
  poseGlyphs(t); poseCounter(t);
  hangL.rotation.z = 0.04 * Math.sin(t * 1.3);
});
