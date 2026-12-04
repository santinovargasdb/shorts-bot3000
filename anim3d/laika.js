// Episodio: Laika, la perra callejera de Moscú que orbitó la Tierra en el Sputnik 2 (1957).
// Decorados lado a lado en x: CABINA (0), ESPACIO (40), SALA DE PRENSA (80), CALLE DE MOSCÚ (120), LABORATORIO (160),
// PLATAFORMA (200), OFICINA 2002 (240), ESTUDIO (280), MONUMENTO (320). Tiempos de out/laika/timing.json.
// Partículas con tamaños ABSOLUTOS (nada de setScalar sobre geometría de tamaño 1).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, painting, lamp, hills, facade } from '/lib/decor.js';
import { gradientTex } from '/lib/kit.js';

const k = await setup('laika');
const { scene, c, at, END, sfx, tag, BIG } = k;
const CX = 0, SX = 40, PX = 80, RX = 120, LX = 160, DX = 200, OX = 240, GX = 280, MX = 320;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const rngf = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

// ---------- tiempos (palabras) ----------
const T = {
  sp1: at('nave', 2.5) - 0.2, volver: at('volver', 0),
  versionT: at('version', c[1]), decT: at('decadas', c[1]),
  moscuT: at('moscu', c[2]), calleT: at('calle', c[2]), cientT: at('cientificos', c[2]), eligT: at('eligen', c[2]), frioT: at('frio', c[2]),
  jaulaT: at('jaulas', c[3]), chicasT: at('chicas', c[3]), centT: at('centrifuga', c[3]), ruidoT: at('ruido', c[3]),
  probT: at('problema', c[4]), volver2T: at('volver', c[4] + 1), sabenT: at('saben', c[4]),
  cohT: at('cohete', c[5]), despT: at('despega', c[5]), laikaT: at('laika', c[5]), primT: at('primer', c[5]), tierraT: at('tierra', at('orbitar', c[5])),
  malT: at('mal', c[6]), cabT: at('cabina', c[6]), calT: at('calentarse', c[6]),
  sovT: at('sovietica', c[7]), cuentanT: at('cuentan', c[7]), vivioT: at('vivio', c[7]), diasT: at('dias', c[7]),
  peroT: at('pero', c[8]), dosmil: at('dos', c[8]), revelaT: at('revela', c[8]), muT: at('murio', c[8]), horasT: at('horas', c[8]), calorT: at('calor', c[8]),
  prepT: at('prepararon', c[9]), arrepT: at('arrepentia', c[9]),
  monuT: at('monumento', c[10]), nadieT: at('nadie', c[10]), perritaT: at('perrita', c[10]),
};
T.cab2 = T.laikaT - 0.05; T.sp2 = T.cab2; T.loop = T.perritaT - 0.15;
const PL = [[0, 'cab'], [T.sp1, 'space'], [c[1], 'press'], [c[2], 'calle'], [c[3], 'lab'], [c[5], 'pad'], [T.cab2, 'cab'], [c[7], 'press'], [c[8], 'office'], [c[10], 'monu'], [T.loop, 'cab']];
const placeAt = t => { let p = PL[0][1]; for (const [a, n] of PL) if (t >= a) p = n; return p; };
const SKY = { cab: gradientTex([[0, '#0b1022'], [1, '#1a2240']]), space: gradientTex([[0, '#05070f'], [1, '#0b1022']]), press: gradientTex([[0, '#3a3a4c'], [1, '#6a6a7c']]),
  calle: gradientTex([[0, '#8d9bb0'], [0.6, '#c3ccd8'], [1, '#e8eaee']]), lab: gradientTex([[0, '#3a4a4a'], [1, '#6a7a7a']]), pad: gradientTex([[0, '#5fb0ea'], [0.6, '#bfe6f7'], [1, '#f3ecd0']]),
  office: gradientTex([[0, '#3a3a4c'], [1, '#6a6a7c']]), study: gradientTex([[0, '#3a2c28'], [1, '#6a5448']]), monu: gradientTex([[0, '#8d9bb0'], [0.6, '#c3ccd8'], [1, '#e8eaee']]) };
const amb = scene.children.find(o => o.isAmbientLight);

// ---------- piezas propias ----------
const cvTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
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
function bronzify(obj) {
  const lo = new THREE.Color(0x5a3c1e), hi = new THREE.Color(0xd2a35c);
  obj.traverse(m => {
    if (!m.isMesh || !m.material || m.material.side === THREE.BackSide) return;
    const col = m.material.color ? m.material.color : new THREE.Color(1, 1, 1), l = col.r * 0.3 + col.g * 0.59 + col.b * 0.11;
    if (m.material.isMeshBasicMaterial && l < 0.16) return;
    m.material = flat(lo.clone().lerp(hi, clamp(0.25 + l * 0.85, 0, 1)).getHex());
  });
}

// ---------- Laika: perra mestiza blanca con manchas negras (estilo del akita de Hachikō) ----------
const FUR = 0xece8df, FUR_L = 0xffffff, DARK = 0x2b2b33, EARIN = 0xf5c4b4;
function makeDog() {
  const root = new THREE.Group();
  const turn = new THREE.Group(); turn.rotation.y = -PI / 2; root.add(turn);
  const bodyG = new THREE.Group(); turn.add(bodyG);
  const add = (parent, geo, color, x, y, z, w = 0.018, sc = null) => { const m = outlined(new THREE.Mesh(geo, flat(color)), w); m.position.set(x, y, z); if (sc) m.scale.set(...sc); parent.add(m); return m; };
  add(bodyG, new THREE.SphereGeometry(0.2, 28, 18), FUR, 0.3, 0.03, 0, 0.02, [1.75, 1, 0.95]);
  { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.203, 24, 12, 0, PI * 2, 0, 1.0), flat(DARK)); cap.scale.set(1.75, 1, 0.95); cap.position.set(0.2, 0.03, 0); cap.rotation.z = 0.15; bodyG.add(cap); }   // manto negro sobre el lomo
  add(bodyG, new THREE.SphereGeometry(0.15, 20, 14), FUR_L, 0.56, -0.01, 0, 0.012, [0.85, 1.08, 0.98]);
  add(bodyG, new THREE.SphereGeometry(0.16, 18, 12), FUR_L, 0.3, -0.08, 0, 0.01, [1.5, 0.66, 0.86]);
  for (const s of [-1, 1]) add(bodyG, new THREE.SphereGeometry(0.13, 18, 12), FUR, 0.05, -0.03, s * 0.1, 0.016, [1.1, 1.15, 0.72]);
  add(bodyG, new THREE.SphereGeometry(0.12, 18, 14), FUR, 0.66, 0.15, 0, 0.016, [1, 1.35, 0.95]);
  add(bodyG, new THREE.SphereGeometry(0.1, 16, 12), FUR_L, 0.74, 0.09, 0, 0.01, [0.8, 1.2, 1]);
  const headG = new THREE.Group(); headG.rotation.order = 'YZX'; headG.position.set(0.8, 0.36, 0); bodyG.add(headG);
  const HR = 0.17;
  add(headG, new THREE.SphereGeometry(HR, 30, 22), FUR, 0, 0, 0, 0.02);
  for (const s of [-1, 1]) add(headG, new THREE.SphereGeometry(0.078, 16, 12), FUR_L, 0.07, -0.07, s * 0.088, 0.012);
  add(headG, new THREE.SphereGeometry(0.078, 18, 12), FUR_L, 0.16, -0.06, 0, 0.014, [1.25, 0.84, 1]);
  add(headG, new THREE.SphereGeometry(0.034, 12, 10), 0x2a1f2e, 0.258, -0.032, 0, 0.008, [0.8, 0.75, 1.2]);
  { const sh = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), basic(0xffffff)); sh.position.set(0.272, -0.02, 0.012); headG.add(sh); }
  { const f = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.006, 24, 12, 0, PI * 2, 0, 0.62), flat(DARK)); f.rotation.z = 0.5; headG.add(f); }       // antifaz negro sobre la frente
  const Zf = V(0, 0, 1);
  { const pt = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), flat(DARK)); pt.scale.set(1, 1.15, 0.1); const d = V(0.74, 0.3, 0.55).normalize(); pt.position.copy(d).multiplyScalar(HR * 0.955); pt.quaternion.setFromUnitVectors(V(0, 0, 1), d); headG.add(pt); }   // mancha negra en el ojo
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
  const mouthG = new THREE.Group(); mouthG.position.set(0.215, -0.105, 0); mouthG.rotation.y = PI / 2; headG.add(mouthG);
  const omega = new THREE.Group(); for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 6, 14, PI), INK); a.rotation.z = PI; a.position.x = s * 0.023; omega.add(a); } mouthG.add(omega);
  const open = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CircleGeometry(0.046, 18, PI, PI), INK); open.add(d); const cav = new THREE.Mesh(new THREE.CircleGeometry(0.036, 18, PI, PI), basic(0x5a1a2a)); cav.position.z = 0.002; open.add(cav); } open.position.y = 0.01; mouthG.add(open);
  const tongue = new THREE.Group(); { const tg = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), flat(0xf06a7a)), 0.006); tg.scale.set(1, 1.35, 0.4); tongue.add(tg); } tongue.position.set(0, -0.04, 0.012); mouthG.add(tongue);
  const ears = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(-0.035, 0.115, s * 0.088); headG.add(g);
    const o = add(g, new THREE.ConeGeometry(0.07, 0.17, 4), DARK, 0, 0.07, 0, 0.016, [0.5, 1, 1]); o.rotation.y = PI / 4;
    const inn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 4), flat(EARIN)); inn.rotation.y = PI / 4; inn.scale.set(0.32, 1, 0.7); inn.position.set(0.026, 0.055, 0); g.add(inn);
    return g;
  });
  const tailG = new THREE.Group(); tailG.position.set(-0.03, 0.13, 0); bodyG.add(tailG);
  { const pts = []; const cx = -0.03, cy = 0.17;
    for (let i = 0; i <= 40; i++) { const u = i / 40, a = -1.45 - u * 4.3, r = 0.165 * (1 - 0.5 * u); pts.push(V(cx + r * Math.cos(a), cy + r * Math.sin(a), 0.05 * u)); }
    tailG.add(outlined(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.05, 10), flat(FUR)), 0.014));
    add(tailG, new THREE.SphereGeometry(0.055, 12, 10), FUR_L, pts[40].x, pts[40].y, pts[40].z, 0.012); }
  const ANCH = [V(0.55, -0.05, 0.095), V(0.55, -0.05, -0.095), V(0.08, -0.05, 0.1), V(0.08, -0.05, -0.1)];
  const legs = ANCH.map(() => limbMesh(turn, FUR, 0.05));
  const paws = ANCH.map(() => add(turn, new THREE.SphereGeometry(0.058, 14, 10), FUR_L, 0, 0, 0, 0.014, [1.4, 0.62, 1.1]));
  const A = V(0, 0, 0), F = V(0, 0, 0), hw = V(0, 0, 0), lv = V(0, 0, 0);
  return {
    root, headG, bodyG,
    head: (out = V(0, 0, 0)) => headG.getWorldPosition(out),
    pose({ x = 0, y = 0, z = 0, face = 0, walk = 0, phase = 0, sit = 0, lie = 0, up = 0, wag = 0, look = null, tilt = 0, nod = 0, mood = 'neutral', blink = 0, t = 0, squash = 1, droop = 0, rest = 0, shake = 0 }) {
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
}

// =====================================================================================
// CABINA (x = 0): pared de metal con ojo de buey grande, la Tierra detrás, tablero con termómetro
// =====================================================================================
const STEEL = new THREE.Color(0x55657a), WARM = new THREE.Color(0xa77a62);
const cabWallMat = flat(0x55657a);
{
  const sh = new THREE.Shape(); sh.moveTo(-9, -3); sh.lineTo(9, -3); sh.lineTo(9, 9); sh.lineTo(-9, 9); sh.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 1.55, 1.0, 0, PI * 2, true); sh.holes.push(hole);
  const wall = new THREE.Mesh(new THREE.ShapeGeometry(sh, 48), cabWallMat); wall.position.set(CX, 0, -1.2); wall.receiveShadow = true; scene.add(wall);
  const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.1, 12, 48), flat(0x9aa5b5)), 0.02); ring.position.set(CX, 1.55, -1.14); scene.add(ring);
  for (let i = 0; i < 16; i++) { const a = i * PI / 8; const rv = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), flat(0x6c7788)), 0.008); rv.position.set(CX + Math.cos(a) * 1.28, 1.55 + Math.sin(a) * 1.28, -1.16); scene.add(rv); }
  for (const x of [-3.2, -1.6, 1.6, 3.2]) k.stroke(scene, [[CX + x, -0.1], [CX + x, 5.6]], 0.035, false, -1.19);
  k.stroke(scene, [[CX - 5, 3.35], [CX + 5, 3.35]], 0.035, false, -1.19); k.stroke(scene, [[CX - 5, 0.55], [CX + 5, 0.55]], 0.035, false, -1.19);
  surface(scene, tex.tiles({ base: '#7a8798', line: '#4a5564', n: 3 }, 6, 3), 14, 7, CX, 0.001, 2.3, true);
  block(scene, 0x8a97a8, CX - 1.5, CX + 1.5, 0, 0.12, 0.5, -1.1, 0.02);                      // asiento
  for (const x of [-0.5, 0.55]) block(scene, 0x7a4b2a, CX + x - 0.05, CX + x + 0.05, 0.12, 0.14, 1.3, -0.9, 0.01);   // correas
}
const stars = picture(scene, 70, 46, CX, 3, -22, (g, W, H) => {
  const r = rngf(5); g.fillStyle = '#0a0f26'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.12 ? '#ffe9a8' : '#ffffff'; g.globalAlpha = 0.5 + r() * 0.5; g.beginPath(); g.arc(r() * W, r() * H, r() < 0.06 ? 3.6 : 1.9, 0, 7); g.fill(); }
}, 2048);
const planetTex = paint => { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; paint(cv.getContext('2d'), 1024, 512); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const earthTex = planetTex((g, W, H) => {
  const r = rngf(21); g.fillStyle = '#2a78c9'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#4fa85a'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(r() * W, H * 0.2 + r() * H * 0.6, 50 + r() * 90, 30 + r() * 50, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#e8e0c0'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(r() * W, H * 0.5 + (r() - 0.5) * 220, 50, 22, 0.3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 28; i++) { g.beginPath(); g.ellipse(r() * W, r() * H, 70 + r() * 70, 14 + r() * 14, r() * 0.6 - 0.3, 0, 7); g.fill(); }
});
const earthA = outlined(new THREE.Mesh(new THREE.SphereGeometry(5, 48, 32), new THREE.MeshBasicMaterial({ map: earthTex })), 0.08); earthA.position.set(CX, -3.0, -10); scene.add(earthA);
// tablero: termómetro de aguja y luz de aviso
const gauge = new THREE.Group(); gauge.position.set(CX + 1.9, 2.0, -1.12); scene.add(gauge);
{ const d = new THREE.Mesh(new THREE.CircleGeometry(0.46, 32), INK); gauge.add(d);
  const f = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), new THREE.MeshBasicMaterial({ map: cvTex(256, 256, (g, W) => { g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, W, W);
    const arc = (a0, a1, col) => { g.strokeStyle = col; g.lineWidth = 26; g.beginPath(); g.arc(128, 128, 88, a0, a1); g.stroke(); };
    arc(PI * 0.8, PI * 1.25, '#59c36a'); arc(PI * 1.25, PI * 1.6, '#ffd23a'); arc(PI * 1.6, PI * 2.2, '#d63c3c');
    g.fillStyle = '#1e1428'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.fillText('°C', 128, 205); }) })); f.position.z = 0.003; gauge.add(f); }
const needle = new THREE.Group(); needle.position.z = 0.008; gauge.add(needle);
{ const n = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.34), INK); n.position.y = 0.15; needle.add(n); const hub = new THREE.Mesh(new THREE.CircleGeometry(0.05, 14), INK); needle.add(hub); }
const warnGlow = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), new THREE.MeshBasicMaterial({ color: 0xff5a3c, transparent: true, opacity: 0, depthWrite: false })); warnGlow.position.set(CX - 2.0, 2.5, -1.1); scene.add(warnGlow);
{ const bulb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), flat(0xb84030)), 0.016); bulb.position.set(CX - 2.0, 2.5, -1.12); scene.add(bulb); }
picture(scene, 1.2, 1.5, CX - 2.0, 0.95, -1.18, (g, W, H) => {
  g.fillStyle = '#2b3442'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.fillStyle = '#9aa5b5'; g.beginPath(); g.arc(W * (0.22 + i * 0.28), H * (0.2 + j * 0.28), 22, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#1e1428'; g.fillRect(W * (0.22 + i * 0.28) - 3, H * (0.2 + j * 0.28) - 18, 6, 18); }
}, 256);
picture(scene, 1.2, 1.5, CX + 1.9, 0.95, -1.18, (g, W, H) => {
  g.fillStyle = '#2b3442'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
  g.fillStyle = '#59c36a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(W * (0.15 + i * 0.175), H * 0.3, 14, 0, 7); g.fill(); }
  g.fillStyle = '#9aa5b5'; g.fillRect(W * 0.12, H * 0.55, W * 0.76, H * 0.12); g.fillRect(W * 0.12, H * 0.75, W * 0.76, H * 0.12);
}, 256);

// =====================================================================================
// ESPACIO (x = 40): la Tierra grande y la nave
// =====================================================================================
picture(scene, 70, 46, SX, 3, -22, (g, W, H) => {
  const r = rngf(9); g.fillStyle = '#05070f'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.12 ? '#ffe9a8' : '#ffffff'; g.globalAlpha = 0.5 + r() * 0.5; g.beginPath(); g.arc(r() * W, r() * H, r() < 0.06 ? 3.6 : 1.9, 0, 7); g.fill(); }
}, 2048);
const earthS = outlined(new THREE.Mesh(new THREE.SphereGeometry(4.6, 48, 32), new THREE.MeshBasicMaterial({ map: earthTex })), 0.08); earthS.position.set(SX + 0.5, -2.6, -8); scene.add(earthS);
const sat = new THREE.Group(); scene.add(sat);
{ const S = new THREE.Group(); sat.add(S);
  const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.0, 28), flat(0xc8b27a)), 0.02); S.add(body);
  const nose = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.42, 0.8, 28), flat(0xd9d5cb)), 0.02); nose.position.y = 0.9; S.add(nose);
  const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.1, 28), flat(0x4a505c)), 0.014); base.position.y = -0.55; S.add(base);
  const band = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.425, 0.425, 0.08, 28), flat(0x4a505c)), 0.01); band.position.y = 0.3; S.add(band);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.5; const an = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.4, 6), flat(0x9aa0a8)), 0.008); an.position.set(Math.cos(a) * 0.9, 0.55, Math.sin(a) * 0.9); an.rotation.set(Math.sin(a) * 0.85, 0, -Math.cos(a) * 0.85); S.add(an); }
  const win_ = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), basic(0xffe9a3)), 0.012); win_.position.set(0, 0.05, 0.4); S.add(win_);
  S.rotation.z = -1.15; sat.userData.S = S; }
// =====================================================================================
// SALA DE PRENSA (x = 80)
// =====================================================================================
surface(scene, tex.stripes({ a: '#e7dcc4', b: '#dccdae', dot: '#cbb98f' }, 10, 3), 16, 8, PX, 4, -2.6);
surface(scene, tex.planks({ base: '#7a4b2a', line: '#4f2f1a' }, 18, 1), 16, 1.1, PX, 0.55, -2.58); k.plane(scene, INK, 16, 0.06, PX, 1.1, -2.57);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527', seed: 5 }, 8, 5), 16, 10, PX, 0.002, 2.4, true);
picture(scene, 3.4, 2.5, PX, 3.0, -2.55, (g, W, H) => {
  g.fillStyle = '#23356a'; g.fillRect(0, 0, W, H); g.fillStyle = '#4fa0e0'; g.beginPath(); g.arc(W * 0.5, H * 0.52, H * 0.26, 0, 7); g.fill();
  g.fillStyle = '#4fa85a'; g.beginPath(); g.ellipse(W * 0.44, H * 0.5, H * 0.1, H * 0.07, 0.4, 0, 7); g.ellipse(W * 0.56, H * 0.6, H * 0.08, H * 0.05, 0, 0, 7); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 18; g.strokeRect(0, 0, W, H);
}, 512);
windowPic(scene, 1.0, 1.4, PX - 4.4, 3.0, -2.55, { curtain: '#2f4a8a' }); windowPic(scene, 1.0, 1.4, PX + 4.4, 3.0, -2.55, { curtain: '#2f4a8a' });
const podium = new THREE.Group(); podium.position.set(PX, 0, -1.0); scene.add(podium);
block(podium, 0x55341f, -1.0, 1.0, 0, 0.22, -0.9, -2.2, 0.016); block(podium, 0x6b3a22, -0.55, 0.55, 0, 0.8, 0.3, -0.3, 0.02); block(podium, 0x8a4f2e, -0.62, 0.62, 0.8, 0.87, 0.36, -0.36, 0.016);
for (const x of [-0.18, 0.18]) { block(podium, 0x2b2f3a, x - 0.012, x + 0.012, 0.87, 1.1, 0.12, 0.09, 0.006); const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flat(0x2b2f3a)), 0.008); m.position.set(x, 1.12, 0.1); podium.add(m); }
const pressChairs = [-2.6, -0.9, 0.9, 2.6];
for (const x of pressChairs) { block(scene, 0x4a3a2a, PX + x - 0.3, PX + x + 0.3, 0.38, 0.45, 1.35, 0.8, 0.012); block(scene, 0x4a3a2a, PX + x - 0.3, PX + x + 0.3, 0.45, 0.95, 0.85, 0.8, 0.012); }
// =====================================================================================
// CALLE DE MOSCÚ (x = 120)
// =====================================================================================
surface(scene, tex.cobble({ base: '#d9dde4', line: '#aab2be', seed: 31 }, 12, 6), 30, 16, RX, 0.002, 2, true);
facade(scene, RX - 9, RX - 6.6, 3.4, -5, { wall: '#c9bda4', shutter: '#4f6a8f', awning: '#7a5a4a', seed: 21 }); facade(scene, RX - 6.6, RX - 3.8, 3.0, -5, { wall: '#b9c4cc', shutter: '#8f4f4f', awning: '#4f6a8f', seed: 22 });
facade(scene, RX - 3.8, RX - 1.0, 3.6, -5, { wall: '#d9cdb4', shutter: '#4f6a8f', awning: '#8f4f4f', seed: 23 }); facade(scene, RX - 1.0, RX + 2.2, 3.1, -5, { wall: '#c4b9a0', shutter: '#5a7a6a', awning: '#7a5a4a', seed: 24 });
facade(scene, RX + 2.2, RX + 5.0, 3.5, -5, { wall: '#b9c4cc', shutter: '#4f6a8f', awning: '#8f4f4f', seed: 25 }); facade(scene, RX + 5.0, RX + 9, 3.2, -5, { wall: '#d9cdb4', shutter: '#8f4f4f', awning: '#5a7a6a', seed: 26 });
lamp(scene, RX - 2.3, -1.4); lamp(scene, RX + 3.4, -1.6);
{ const bin = new THREE.Group(); bin.position.set(RX - 1.6, 0, -0.5); scene.add(bin);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.8, 18), flat(0x6a7a6a)), 0.018); b.position.y = 0.4; bin.add(b);
  const lid = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.07, 18), flat(0x55655a)), 0.014); lid.position.y = 0.84; bin.add(lid);
  block(scene, 0x9a7a4a, RX - 3.4, RX - 2.5, 0, 0.7, -0.2, -1.1, 0.016); block(scene, 0xaa8a5a, RX - 3.3, RX - 2.7, 0.7, 1.2, -0.3, -0.9, 0.016); }
for (const [x, y, z, r] of [[-1.0, 0, -0.9, 0.6], [2.4, 0, -1.3, 0.8], [-4.2, 0, -1.5, 0.9], [4.8, 0, -0.9, 0.5]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 8, 0, PI * 2, 0, PI / 2), flat(0xffffff)); m.scale.y = 0.45; m.position.set(RX + x, 0, z); m.receiveShadow = true; scene.add(outlined(m, 0.012)); }
// =====================================================================================
// LABORATORIO (x = 160)
// =====================================================================================
surface(scene, tex.tiles({ base: '#cfe3dc', line: '#9fbab0', n: 4 }, 14, 4), 26, 8, LX, 4, -2.4);
k.plane(scene, INK, 26, 0.07, LX, 1.2, -2.38); surface(scene, tex.tiles({ base: '#8f9fa4', line: '#6c7c82', n: 3 }, 12, 5), 26, 10, LX, 0.002, 2.6, true);
windowPic(scene, 1.4, 1.5, LX + 2.6, 3.1, -2.38, { curtain: '#6a8fb0' }); windowPic(scene, 1.4, 1.5, LX + 11, 3.1, -2.38, { curtain: '#6a8fb0' });
{ const cl = new THREE.Group(); cl.position.set(LX - 0.4, 3.6, -2.35); scene.add(cl); const f = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 24), flat(0xfff6e0)), 0.02); f.rotation.x = PI / 2; cl.add(f);
  for (const [l, w] of [[0.2, 0.03], [0.14, 0.04]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), INK); m.position.set(0, l / 2, 0.04); cl.add(m); } }
// pizarrón con el dibujo del vuelo
const boardX = LX - 6.5;
const boardPic = picture(scene, 3.4, 1.9, boardX, 2.2, -2.34, (g, W, H) => {
  g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8a5527'; g.lineWidth = 18; g.strokeRect(0, 0, W, H);
  g.strokeStyle = '#f3efe0'; g.fillStyle = '#f3efe0'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.arc(W * 0.5, H * 1.12, H * 0.42, PI * 1.12, PI * 1.88); g.stroke();                                    // la Tierra
  g.beginPath(); g.moveTo(W * 0.5, H * 0.66); g.lineTo(W * 0.5, H * 0.2); g.stroke(); g.beginPath(); g.moveTo(W * 0.47, H * 0.3); g.lineTo(W * 0.5, H * 0.18); g.lineTo(W * 0.53, H * 0.3); g.stroke();   // flecha hacia arriba
  g.beginPath(); g.ellipse(W * 0.5, H * 0.13, 22, 16, 0, 0, 7); g.stroke();                                              // la nave
}, 1024);
const noBack = new THREE.Group(); noBack.position.set(boardX + 0.6, 2.0, -2.3); scene.add(noBack);   // flecha de vuelta tachada (aparece después)
{ const ar = [[0.0, 0.5], [0.0, -0.15]]; k.stroke(noBack, ar, 0.07, false, 0.01); k.stroke(noBack, [[-0.15, -0.0], [0.0, -0.18], [0.15, 0.0]], 0.07, false, 0.01);
  const x1 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.12), new THREE.MeshBasicMaterial({ color: 0xff4a3c })); x1.rotation.z = PI / 4; x1.position.z = 0.03; noBack.add(x1);
  const x2 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.12), new THREE.MeshBasicMaterial({ color: 0xff4a3c })); x2.rotation.z = -PI / 4; x2.position.z = 0.03; noBack.add(x2);
  for (const m of noBack.children) if (m.material && m.material.color && m.material.color.getHex() === 0x1e1428) m.material = new THREE.MeshBasicMaterial({ color: 0xf3efe0 }); }
// jaulas cada vez más chicas
const cageSpec = [{ x: LX - 2.5, w: 2.3, h: 1.6 }, { x: LX - 0.2, w: 1.8, h: 1.3 }, { x: LX + 1.8, w: 1.4, h: 1.05 }];
for (const cg of cageSpec) {
  const g = new THREE.Group(); g.position.set(cg.x, 0, 0); scene.add(g);
  block(g, 0x8a97a8, -cg.w / 2, cg.w / 2, 0, 0.1, 0.7, -0.7, 0.016); block(g, 0x8a97a8, -cg.w / 2, cg.w / 2, cg.h, cg.h + 0.08, 0.7, -0.7, 0.016);
  block(g, 0x55606e, -cg.w / 2, cg.w / 2, 0.1, cg.h, -0.64, -0.7, 0.012);
  for (const s of [-1, 1]) block(g, 0x55606e, s * cg.w / 2 - 0.03, s * cg.w / 2 + 0.03, 0.1, cg.h, 0.7, -0.7, 0.012);
  for (let x = -cg.w / 2 + 0.25; x < cg.w / 2 - 0.1; x += 0.28) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, cg.h - 0.1, 8), INK); b.position.set(x, 0.1 + (cg.h - 0.1) / 2, 0.7); g.add(b); }
  surface(g, tex.planks({ base: '#d9c9a0', line: '#b8a678', n: 5 }, 2, 1), cg.w - 0.1, 1.3, 0, 0.105, 0, true);
}
// centrífuga
const cenX = LX + 6.8;
const cenArm = new THREE.Group(); cenArm.position.set(cenX, 3.0, -0.8); scene.add(cenArm);
{ block(scene, 0x55606e, cenX - 0.25, cenX + 0.25, 0, 3.0, -0.5, -1.1, 0.02);
  const ringC = outlined(new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.07, 10, 48), flat(0x8a97a8)), 0.014); ringC.position.set(cenX, 3.0, -1.2); scene.add(ringC);
  const hub = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 20), flat(0xc8443a)), 0.02); hub.rotation.x = PI / 2; cenArm.add(hub);
  block(cenArm, 0x7a8798, -0.09, 0.09, -1.5, 0, 0.06, -0.06, 0.014); }
const gondola = new THREE.Group(); scene.add(gondola);
{ block(gondola, 0xd9a441, -0.85, 0.85, 0, 0.08, 0.5, -0.5, 0.014); block(gondola, 0xd9a441, -0.85, 0.85, 1.2, 1.28, 0.5, -0.5, 0.014);
  for (const s of [-1, 1]) block(gondola, 0xb8872a, s * 0.85 - 0.04, s * 0.85 + 0.04, 0.08, 1.2, 0.5, -0.5, 0.012);
  for (let x = -0.65; x <= 0.7; x += 0.26) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.12, 8), INK); b.position.set(x, 0.64, 0.5); gondola.add(b); } }
// altavoz con ondas de sonido
const spkX = LX + 10.2;
{ block(scene, 0x3a3f4d, spkX - 0.6, spkX + 0.6, 0, 1.7, 0.1, -0.5, 0.02);
  for (const [y, r] of [[1.2, 0.2], [0.6, 0.38]]) { const c1 = new THREE.Mesh(new THREE.CircleGeometry(r, 24), INK); c1.position.set(spkX, y, 0.115); scene.add(c1); const c2 = new THREE.Mesh(new THREE.CircleGeometry(r * 0.7, 24), basic(0x6a7385)); c2.position.set(spkX, y, 0.12); scene.add(c2); } }
const rings = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.25, 32), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, side: THREE.DoubleSide })); m.visible = false; scene.add(m); return m; });
const gel = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.1, 16), flat(0xdfe3ea)), 0.012); gel.visible = false; scene.add(gel);
// =====================================================================================
// PLATAFORMA DE LANZAMIENTO (x = 200)
// =====================================================================================
surface(scene, tex.grass({ base: '#bfae82', blade: '#a8966a', light: '#d2c294', seed: 17 }, 8, 5), 40, 24, DX, 0.002, 4, true);
hills(scene, DX, -14, [[-8, 6, 0xb8a87c], [4, 7, 0xc6b68a], [14, 5, 0xb8a87c]]);
for (const [x, s] of [[-5, 1.3], [1, 1.0], [6, 1.2]]) k.cloud(DX + x, 7 + (x * 0.13) % 1.4, -14, s);
k.birds([[DX, 6.5, 0], [DX, 7.2, 6]], -9);
block(scene, 0x9a978f, DX - 3.0, DX + 3.0, 0, 0.3, 1.8, -1.8, 0.02);
for (const sx of [-1, 1]) {                                                                                 // torres de servicio con enrejado
  const tw = new THREE.Group(); tw.position.set(DX + sx * 2.0, 0, -0.5); scene.add(tw);
  block(tw, 0x6a737f, -0.14, 0.14, 0.3, 7.2, 0.14, -0.14, 0.018);
  picture(tw, 0.9, 6.9, 0, 3.75, 0.16, (g, W, H) => { g.strokeStyle = '#3a4250'; g.lineWidth = 7; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(10, i * H / 14); g.lineTo(W - 10, (i + 1) * H / 14); g.moveTo(W - 10, i * H / 14); g.lineTo(10, (i + 1) * H / 14); g.stroke(); } g.strokeRect(6, 0, W - 12, H); }, 128);
}
const rocket = new THREE.Group(); rocket.position.set(DX, 0.3, 0); scene.add(rocket);
{ const core = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 4.4, 24), flat(0xeeece6)), 0.022); core.position.y = 2.2; rocket.add(core);
  const nose = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.1, 24), flat(0xd9d5cb)), 0.02); nose.position.y = 4.95; rocket.add(nose);
  for (const y of [1.0, 3.2]) { const bd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.18, 24), flat(0xc8443a)), 0.01); bd.position.y = y; rocket.add(bd); }
  for (const [x, z] of [[-0.55, 0.1], [0.55, 0.1], [0, 0.65], [0, -0.45]]) {
    const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 3.0, 20), flat(0xdedad0)), 0.018); b.position.set(x, 1.5, z); rocket.add(b);
    const bc = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.8, 20), flat(0xc9c5ba)), 0.016); bc.position.set(x, 3.4, z); rocket.add(bc); }
}
const flames = [[-0.55, 0.1], [0.55, 0.1], [0, 0.65], [0, -0.45], [0, 0.1]].map(([x, z]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.4, 14), basic(0xffa83a)); m.rotation.x = PI; m.position.set(x, -0.7, z); m.visible = false; rocket.add(m);
  const inner = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.9, 12), basic(0xffe28a)); inner.position.y = 0.0; m.add(inner); return m; });
const smoke = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), new THREE.MeshBasicMaterial({ color: 0xf1efea, transparent: true, depthWrite: false })); m.visible = false; m.userData = { a: (i * 2.399) % (2 * PI), r: 0.5 + (i * 0.37) % 1.4, d: (i % 6) * 0.09 }; scene.add(m); return m; });
// =====================================================================================
// OFICINA 2002 (x = 240)
// =====================================================================================
surface(scene, tex.stripes({ a: '#dfe6ea', b: '#d2dbe0', dot: '#c0ccd4' }, 10, 3), 16, 8, OX, 4, -2.4);
surface(scene, tex.planks({ base: '#a98a68', line: '#7d6346', seed: 4 }, 8, 5), 16, 10, OX, 0.002, 2.6, true);
windowPic(scene, 1.8, 1.6, OX - 3.6, 3.0, -2.38, { sky: '#a8c8e0', curtain: '#6a8fb0' }); painting(scene, 0.9, 0.7, OX - 0.4, 3.6, -2.38, 2); painting(scene, 0.7, 0.9, OX + 4.2, 3.1, -2.38, 1); painting(scene, 0.9, 0.7, OX + 0.7, 3.7, -2.38, 3);
const clk = new THREE.Group(); clk.position.set(OX + 2.2, 3.2, -2.35); scene.add(clk);
{ const f = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 32), flat(0xfff6e0)), 0.03); f.rotation.x = PI / 2; clk.add(f);
  for (let i = 0; i < 12; i++) { const a = i * PI / 6, m = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.09), INK); m.position.set(Math.sin(a) * 0.5, Math.cos(a) * 0.5, 0.04); m.rotation.z = -a; clk.add(m); } }
const clkHands = [[0.34, 0.05], [0.5, 0.035]].map(([l, w]) => { const g = new THREE.Group(); g.position.z = 0.05; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), INK); m.position.y = l / 2; g.add(m); clk.add(g); return g; });
const thermo = new THREE.Group(); thermo.position.set(OX - 1.8, 3.1, -2.35); scene.add(thermo);
{ const tb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 20), flat(0xfff6e0)), 0.02); tb.rotation.x = PI / 2; tb.position.y = -0.78; thermo.add(tb);
  block(thermo, 0xfff6e0, -0.09, 0.09, -0.75, 0.85, 0.05, -0.05, 0.02);
  const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), basic(0xd63c3c)); bulb.position.set(0, -0.78, 0.045); thermo.add(bulb); }
const thermoBar = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 1.4), basic(0xd63c3c)); thermoBar.geometry.translate(0, 0.7, 0); thermoBar.position.set(0, -0.7, 0.05); thermo.add(thermoBar);
block(scene, 0x6b3a22, OX - 1.4, OX + 1.4, 0, 0.78, -0.2, -1.0, 0.02); block(scene, 0x8a4f2e, OX - 1.5, OX + 1.5, 0.78, 0.85, -0.1, -1.1, 0.016); block(scene, 0x2b2f3a, OX + 0.75, OX + 1.2, 0.85, 1.25, -0.6, -0.66, 0.01); k.plane(scene, 0xe8d9b8, 0.38, 0.32, OX + 0.975, 1.07, -0.59);
for (const x of [-0.3, 0.3]) { block(scene, 0x2b2f3a, OX + x - 0.012, OX + x + 0.012, 0.85, 1.05, -0.5, -0.53, 0.006); const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flat(0x2b2f3a)), 0.008); m.position.set(OX + x, 1.07, -0.5); scene.add(m); }
// =====================================================================================
// ESTUDIO (x = 280)
// =====================================================================================
surface(scene, tex.stripes({ a: '#8a6a52', b: '#7a5a44', dot: '#6a4a36' }, 10, 3), 16, 8, GX, 4, -2.4);
surface(scene, tex.planks({ base: '#6b4a30', line: '#4a3220', seed: 8 }, 8, 5), 16, 10, GX, 0.002, 2.6, true);
picture(scene, 3.2, 3.6, GX + 3.3, 1.9, -2.36, (g, W, H) => {
  g.fillStyle = '#4a3220'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
  const rr = rngf(7); for (let s = 0; s < 4; s++) { g.strokeStyle = '#2a1c12'; g.lineWidth = 6; g.beginPath(); g.moveTo(8, H * (0.25 + s * 0.25)); g.lineTo(W - 8, H * (0.25 + s * 0.25)); g.stroke();
    let x = 18; while (x < W - 40) { const bw = 18 + rr() * 22, bh = H * (0.14 + rr() * 0.07); g.fillStyle = ['#b8322e', '#2f4a8a', '#3f7f4f', '#d9a441', '#7a5aa0'][Math.floor(rr() * 5)]; g.fillRect(x, H * (0.25 + s * 0.25) - bh, bw, bh); g.strokeStyle = '#1e1428'; g.lineWidth = 3; g.strokeRect(x, H * (0.25 + s * 0.25) - bh, bw, bh); x += bw + 4; } }
}, 384);
windowPic(scene, 1.5, 1.7, GX - 3.0, 2.9, -2.38, { sky: '#e8a878', curtain: '#8f3a3a' });
block(scene, 0x4f2f1a, GX - 1.4, GX + 1.4, 0, 0.78, -0.2, -1.0, 0.02); block(scene, 0x6b3a22, GX - 1.5, GX + 1.5, 0.78, 0.85, -0.1, -1.1, 0.016);
const laikaPhoto = new THREE.Group(); laikaPhoto.position.set(OX + 1.0, 1.16, -0.45); laikaPhoto.rotation.x = -0.2; scene.add(laikaPhoto);
{ laikaPhoto.add(picture(laikaPhoto, 0.62, 0.5, 0, 0, 0, (g, W, H) => {
    g.fillStyle = '#e8d9b8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 6;
    g.fillStyle = '#ece8df'; g.beginPath(); g.ellipse(W * 0.5, H * 0.58, 92, 96, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#2b2b33'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(W * 0.5 + s * 30, H * 0.22); g.lineTo(W * 0.5 + s * 76, H * 0.02); g.lineTo(W * 0.5 + s * 74, H * 0.42); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#1e1428'; for (const s of [-1, 1]) { g.beginPath(); g.arc(W * 0.5 + s * 26, H * 0.46, 8, 0, 7); g.fill(); } g.beginPath(); g.arc(W * 0.5, H * 0.6, 11, 0, 7); g.fill();
    g.strokeStyle = '#8a5527'; g.lineWidth = 16; g.strokeRect(0, 0, W, H); }, 384)); }
const deskLamp = new THREE.Mesh(new THREE.CircleGeometry(0.9, 28), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0.2, depthWrite: false })); deskLamp.position.set(GX - 0.9, 1.5, -0.95); scene.add(deskLamp);
{ const l = new THREE.Group(); l.position.set(GX - 0.9, 0.85, -0.7); scene.add(l); block(l, 0x2b2f3a, -0.1, 0.1, 0, 0.04, 0.1, -0.1, 0.01); block(l, 0x2b2f3a, -0.015, 0.015, 0.04, 0.5, 0.015, -0.015, 0.006);
  const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.2, 14, 1, true), flat(0x3f6e5a, { side: THREE.DoubleSide })), 0.012); sh.position.y = 0.55; l.add(sh); }
// =====================================================================================
// MONUMENTO (x = 320)
// =====================================================================================
surface(scene, tex.cobble({ base: '#d9dde4', line: '#aab2be', seed: 41 }, 12, 6), 30, 16, MX, 0.002, 2, true);
facade(scene, MX - 9, MX - 5.5, 3.6, -6, { wall: '#c9bda4', shutter: '#4f6a8f', seed: 31 }); facade(scene, MX - 5.5, MX - 1.8, 3.2, -6, { wall: '#b9c4cc', shutter: '#8f4f4f', seed: 32 });
facade(scene, MX + 1.8, MX + 5.5, 3.4, -6, { wall: '#d9cdb4', shutter: '#4f6a8f', seed: 33 }); facade(scene, MX + 5.5, MX + 9, 3.0, -6, { wall: '#c4b9a0', shutter: '#5a7a6a', seed: 34 });
for (const [x, z, h] of [[-3.8, -3.0, 2.8], [3.9, -3.2, 3.0], [-6, -2.5, 2.6], [6.2, -2.8, 2.7]]) k.tree(MX + x, z, { h, leaf: 0xe8eef2 });
const monu = new THREE.Group(); monu.position.set(MX, 0, -0.6); scene.add(monu);
{ block(monu, 0x9a978f, -1.25, 1.25, 0, 0.42, 0.85, -0.85, 0.02); block(monu, 0xb3b0a8, -1.05, 1.05, 0.42, 0.62, 0.65, -0.65, 0.016);
  const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.55, 2.0, 24), flat(0xcfcdc6)), 0.02); sh.position.y = 1.62; monu.add(sh);
  const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.9, 24), flat(0xb3b0a8)), 0.018); cone.position.y = 3.07; monu.add(cone);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; const fin = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.9, 4), flat(0x8f8c84)), 0.014); fin.position.set(Math.cos(a) * 0.62, 0.95, Math.sin(a) * 0.62); fin.scale.set(1, 1, 0.3); fin.rotation.y = -a + PI / 2; monu.add(fin); }
  const plate = picture(monu, 0.9, 0.3, 0, 0.5, 0.67, (g, W, H) => { g.fillStyle = '#6b6860'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8e2d0'; g.font = `900 ${Math.round(H * 0.5)}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ЛАЙКА', W / 2, H * 0.54); }, 512); void plate;
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), flat([0xd63c3c, 0xffd23a, 0xffffff, 0xff8fb0][i % 4])); f.position.set(-0.9 + i * 0.22, 0.46, 0.8 + 0.05 * (i % 2)); monu.add(outlined(f, 0.008)); } }

// ---------- personajes ----------
const laika = makeDog(), statue = makeDog(); bronzify(statue.root);
const wrap = new THREE.Group(); scene.add(wrap); wrap.add(laika.root);
const wrapS = new THREE.Group(); scene.add(wrapS); wrapS.add(statue.root);
const COAT = { shirt: 0xf4f4ee, skin: 0xf6d2ae, detail: ['collar', 'buttons'], trim: 0xffffff };
const sci1 = makeToon({ ...COAT, hair: 0x4a3222, mustache: true }); const sci2 = makeToon({ ...COAT, hair: 0xb98a4a, detail: ['collar', 'buttons', 'badge'] });
const official = makeToon({ shirt: 0x4a4f5d, hair: 0x9aa0a8, detail: ['collar', 'tie', 'buttons'] });
const mala = makeToon({ shirt: 0x3f5a7a, hair: 0x3a2c22, detail: ['collar', 'tie', 'buttons'] });
const gaz = makeToon({ shirt: 0x8a6a52, hair: 0xe8e6e0, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xf3e2bd });
const reps = [makeToon({ shirt: 0x6a4a3a, hair: 0x2b2118, hat: { type: 'fedora', color: 0x5a4632, band: 0x2b2118 }, detail: ['collar', 'tie'] }), makeToon({ shirt: 0x3f8f5a, hair: 0x23262d, detail: ['collar', 'buttons'] }),
  makeToon({ shirt: 0x8a6a3a, hair: 0xc98a3a, detail: ['collar', 'belt'] }), makeToon({ shirt: 0x2b3a55, hair: 0x2b2118, hat: { type: 'bowler', color: 0x2b2118 }, mustache: true, detail: ['collar', 'tie'] })];
const specs = [makeToon({ shirt: 0x5a6a7a, hair: 0x2b2118, hat: { type: 'fedora', color: 0x4a4f5d, band: 0x2b2118 }, detail: ['collar', 'buttons'] }), makeToon({ shirt: 0x7a5a4a, hair: 0x6b4a2a, detail: ['collar', 'buttons'] })];
[sci1, sci2, official, mala, gaz, ...reps, ...specs].forEach(p => scene.add(p.root));
const papers = reps.slice(0, 3).map((_, i) => { const p = picture(scene, 0.62, 0.46, 0, 0, 0, (g, W, H) => {
  g.fillStyle = '#f4efe2'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428'; g.font = `900 ${Math.round(H * 0.2)}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ЛАЙКА', W * 0.5, H * 0.14);
  g.fillRect(W * 0.05, H * 0.27, W * 0.9, 4); g.fillStyle = '#e7dfcb'; g.fillRect(W * 0.07, H * 0.33, W * 0.46, H * 0.4); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.strokeRect(W * 0.07, H * 0.33, W * 0.46, H * 0.4);
  const cx = W * 0.3, cy = H * 0.56; g.fillStyle = '#ece8df'; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, cy + 16, 28, 22, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(cx, cy - 8, 19, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2b2b33'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 7, cy - 22); g.lineTo(cx + s * 21, cy - 36); g.lineTo(cx + s * 22, cy - 14); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#9a9488'; for (let j = 0; j < 7; j++) g.fillRect(W * 0.58, H * (0.35 + j * 0.08), W * 0.36, 5); for (let j = 0; j < 2; j++) g.fillRect(W * 0.07, H * (0.8 + j * 0.08), W * 0.86, 5);
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); }, 512); p.material.side = THREE.DoubleSide; return p; });
const clip = new THREE.Group(); scene.add(clip); block(clip, 0x7a4b2a, -0.15, 0.15, -0.2, 0.1, 0.03, -0.03, 0.01);
const walkers = [
  k.walker({ toon: { shirt: 0x5a4a3a, hair: 0x2b2118, hat: { type: 'fedora', color: 0x3a3f4d, band: 0x15171c }, detail: ['collar', 'buttons'] }, cx: RX, z: -2.4, speed: 0.55, off: 3, dir: 1, span: 16 }),
  k.walker({ toon: { shirt: 0x3f5a7a, hair: 0x6b4a2a, detail: ['collar', 'belt'] }, cx: RX, z: -3.0, speed: 0.7, off: 9, dir: -1, span: 16 }),
  k.walker({ toon: { shirt: 0x7a3a3a, hair: 0x23262d, hat: { type: 'bowler', color: 0x2b2118 }, detail: ['collar'] }, cx: RX, z: -3.6, speed: 0.5, off: 12, dir: 1, span: 16 }),
  k.walker({ toon: { shirt: 0x4a6a4a, hair: 0x2b2118, detail: ['collar', 'buttons'] }, cx: MX, z: -2.4, speed: 0.6, off: 4, dir: 1, span: 16 }),
  k.walker({ toon: { shirt: 0x8a5a3a, hair: 0xb98a4a, hat: { type: 'fedora', color: 0x4a3a2a, band: 0x15171c }, detail: ['collar', 'belt'] }, cx: MX, z: -3.2, speed: 0.5, off: 11, dir: -1, span: 16 }),
  k.walker({ toon: { shirt: 0xd9a441, hair: 0x2b2118, hat: { type: 'bowler', color: 0xd9a441 }, detail: ['belt'] }, cx: DX, z: -3.4, speed: 0.4, off: 5, dir: 1, span: 16 }),
];
void walkers;
// ---------- partículas y signos ----------
const flakes = Array.from({ length: 70 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.04, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })); m.visible = false; m.userData = { sx: (i * 0.618) % 1, sz: (i * 0.4142) % 1, sy: (i * 0.7548) % 1, r: i * 1.37 }; scene.add(m); return m; });
function snow(t, cx, on) {
  flakes.forEach(m => { m.visible = on; if (!on) return; const d = m.userData, H = 4.6, y = H - ((t * 0.7 + d.sy * H) % H); m.position.set(cx + (d.sx - 0.5) * 9 + 0.2 * Math.sin(t * 1.3 + d.r), y, -1 + d.sz * 6); });
}
const stagTwinkle = Array.from({ length: 8 }, () => k.glyph('✦', '#fff6c0', 0.22));
const hearts = [0, 1, 2].map(() => k.glyph('♥', '#ff5a7a', 0.3)), qMark = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.5);
const ticks = [0, 1, 2].map(() => k.glyph('✓', '#59c36a', 0.5));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const puffDust = k.puffs(5);

// ---------- utilidades ----------
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const head = { dog: V(0, 0, 0), s1: V(0, 0, 0), s2: V(0, 0, 0), off: V(0, 0, 0), mal: V(0, 0, 0), gaz: V(0, 0, 0), r0: V(0, 0, 0), stat: V(0, 0, 0) };
const HEAT = t => lin(t, T.malT - 0.2, c[7] - 0.2);                  // el calor sube en la cabina entre "algo sale mal" y el corte

// ---------- Laika, cuadro por cuadro ----------
function poseDog(t) {
  const pl = placeAt(t);
  const p = { t, blink: blinkAt(t, 0.7) };
  let pos = V(0, 0, 0), S = 1.2, vis = true;
  if (pl === 'cab') {
    S = 1.6; pos.set(CX + 0.12, 0.12, -0.25);
    const heat = t < T.cab2 + 4 ? 0 : HEAT(t);
    Object.assign(p, { sit: 1, face: 0.5 + 0.04 * Math.sin(t * 0.9), wag: 0.3, tilt: 0.05 * Math.sin(t * 1.1) });
    p.look = V(CX - 1.2, 1.9, -1.0);
    if (t < T.cab2) {                                                         // gancho: mira por la ventanita; al final se asusta
      p.mood = t < 1.2 ? 'neutral' : t < T.volver - 0.6 ? 'neutral' : 'worried'; p.droop = t > T.volver - 0.6 ? 0.3 : 0;
      if (t >= 1.4 && t < 3.0) { p.look = V(CX + 0.1, 1.6, 2.6); p.face = 0.15; p.mood = 'neutral'; p.nod = 0.06 * Math.sin(t * 2.4); }
    } else if (t < T.loop && t >= T.cab2 && t < c[6]) {                       // vuelta a la cabina: contenta mirando la Tierra
      p.mood = 'happy'; p.wag = 1; p.look = V(CX - 1.2, 1.9, -1.0); p.y = hop(t, T.cab2 + 0.3, 0.08, 0.4);
    } else if (t >= c[6] && t < c[7]) {                                       // calor: jadea, se acuesta y se duerme
      p.mood = t < T.malT + 1.5 ? 'worried' : 'pant'; p.wag = 0.1; p.droop = 0.4 + 0.4 * heat; p.look = V(CX, 1.0, 2.6); p.face = 0.2;
      if (t > T.calT - 0.2) { p.mood = 'pant'; }
      p.lie = prog(t, T.calT + 0.3, c[7] - 0.3); p.sit = 1 - p.lie; if (t > c[7] - 0.9) p.mood = 'sleep';
    } else if (t >= T.loop) {                                                 // cierre: vuelve a mirar por la ventanita
      p.mood = 'neutral'; p.wag = 0.5; p.look = V(CX - 1.2, 1.9, -1.0); p.face = 0.5 + 0.04 * Math.sin(t * 0.9);
      if (t > T.perritaT) { p.mood = 'happy'; p.wag = 1; }
    }
    // sin cuadro de "pausa": en el último tramo la perra sigue viva y atenta
  } else if (pl === 'calle') {
    S = 1.2; pos.set(RX - 0.4, 0, 0.35);
    Object.assign(p, { sit: 1, face: 0.5, wag: 0.15, mood: 'worried', droop: 0.35, look: V(RX + 1.5, 0.7, 2.6) });
    if (t < T.moscuT) { p.look = V(RX - 0.5, 0.5, 2.6); p.face = 0.35; }
    if (t > T.calleT) { p.shake = 0.0; p.droop = 0.4; }
    if (t >= T.eligT - 0.5) { p.sit = 1 - prog(t, T.eligT - 0.3, T.eligT + 0.1); p.mood = 'happy'; p.wag = 1; p.look = head.s1; p.y = hop(t, T.eligT, 0.15, 0.4); p.face = 0.7; }
    if (t >= T.frioT - 0.4) { p.sit = prog(t, T.frioT - 0.4, T.frioT - 0.1) * 0.0; p.mood = 'worried'; p.droop = 0.4; p.sit = 1; p.shake = 0.5 * win(t, T.frioT - 0.4, c[3], 0.2); p.wag = 0.2; p.look = V(RX + 0.3, 0.8, 2.6); }
  } else if (pl === 'lab') {
    S = 1.15;
    const inCage = i => { const cg = cageSpec[i]; pos.set(cg.x + 0.05, 0.1, -0.1); };
    if (t < T.chicasT - 0.4) { inCage(0); Object.assign(p, { sit: 1, face: 0.35, wag: 0.3, mood: 'neutral', look: V(cageSpec[0].x + 1.2, 1.0, 2.6) }); }
    else if (t < T.chicasT + 1.0) { inCage(1); Object.assign(p, { sit: 1, face: 0.3, wag: 0.2, mood: 'worried', droop: 0.3, look: V(cageSpec[1].x + 0.5, 0.8, 2.6) }); }
    else if (t < T.centT - 0.2) { inCage(2); Object.assign(p, { sit: 1, face: 0.25, wag: 0.15, mood: 'worried', droop: 0.4, look: V(cageSpec[2].x + 0.4, 0.8, 2.6), tilt: 0.12 }); }
    else if (t < T.ruidoT - 0.3) { pos.copy(gondola.position).add(tmp.set(0, 0.1, 0)); S = 1.0; Object.assign(p, { sit: 1, face: 0.0, wag: 0.0, mood: 'surprised', droop: 0.1, look: V(pos.x, 0.9, 3) }); }
    else if (t < c[4]) { pos.set(spkX - 1.6, 0, 0.5); Object.assign(p, { sit: 1, face: 0.6, droop: 0.7, mood: 'worried', wag: 0.0, look: V(spkX, 1.0, 0.5), tilt: 0.1 * Math.sin(t * 5) }); }
    else { pos.set(boardX + 0.2, 0, 1.0); Object.assign(p, { sit: 1, face: 0.5, mood: t > T.sabenT ? 'worried' : 'neutral', droop: t > T.sabenT ? 0.5 : 0.1, wag: 0.15, look: t < T.sabenT ? V(boardX + 0.8, 1.8, 0) : V(boardX + 0.9, 1.5, 2.6) }); }
  } else vis = false;
  if (!vis) { laika.root.visible = false; return; }
  wrap.position.copy(pos); wrap.scale.setScalar(S); laika.root.visible = true; laika.pose(p); laika.head(head.dog);
}

// ---------- científicos ----------
function poseSci(t) {
  const pl = placeAt(t); let on1 = false, on2 = false, p1, p2;
  clip.visible = false;
  if (pl === 'calle' && t >= T.cientT - 0.5) {
    on1 = on2 = true;
    const a = lin(t, T.cientT - 0.4, T.eligT + 0.1);
    const g1 = go(t, T.cientT - 0.4, T.eligT + 0.2, RX + 6.0, RX + 0.95, 0.4), g2 = go(t, T.cientT - 0.1, T.eligT + 0.5, RX + 7.2, RX + 1.9, 0.4);
    p1 = { ...g1, z: 0.5, face: a < 1 ? -PI / 2 : -1.1, mood: 'neutral' };
    p2 = { ...g2, z: 0.2, face: a < 1 ? -PI / 2 : -0.8, mood: 'neutral' };
    if (t > T.eligT + 0.2) { Object.assign(p1, { x: RX + 0.95, face: -1.1, walk: 0, crouch: 0.35 * prog(t, T.eligT + 0.2, T.eligT + 0.6), look: head.dog, handR: head.dog.clone().add(tmp.set(0.08, 0.2, 0.08)), wR: prog(t, T.eligT + 0.3, T.eligT + 0.6), mood: 'happy' });
      Object.assign(p2, { x: RX + 1.9, face: -0.9, walk: 0, look: head.dog, handR: talk(t, RX + 1.9, 0.2, 1, 3), wR: 0.5, mood: 'happy' }); }
  } else if (pl === 'lab') {
    on1 = on2 = true;
    const cg = t < T.chicasT + 1.0 ? cageSpec[t < T.chicasT - 0.4 ? 0 : 1] : cageSpec[2];
    if (t < T.centT - 0.4) {
      p1 = { x: cg.x + 1.9, z: 0.9, face: -0.6, look: t < T.jaulaT ? V(cg.x + 1.0, 1.4, 2.6) : head.dog, mood: 'neutral', squash: breathe(t), handR: talk(t, cg.x + 1.9, 0.9, -1, 1), wR: 0.6 };
      p2 = { x: cg.x - 1.8, z: 0.9, face: 0.6, look: V(cg.x - 1.0, 1.4, 2.6), mood: 'neutral', squash: breathe(t, 1.3) };
      if (t < c[3] + 1.2) { Object.assign(p2, { handR: talk(t, cg.x - 1.8, 0.9, 1, 2), wR: 0.5 }); }
      clip.visible = true; tmp.set(p2.x + 0.3, 0.95, 1.2); clip.position.copy(tmp);
    } else if (t < T.ruidoT - 0.3) {
      p1 = { x: cenX - 2.8, z: 0.7, face: 0.5, look: head.dog, mood: 'surprised', squash: breathe(t) };
      p2 = { x: cenX + 2.8, z: 0.7, face: -0.5, look: head.dog, mood: 'surprised', squash: breathe(t, 1.3) };
    } else if (t < c[4]) {
      p1 = { x: spkX + 1.5, z: 0.5, face: -0.4, look: head.dog, mood: 'neutral', squash: breathe(t), handR: talk(t, spkX + 1.3, 0.5, -1, 0), wR: 0.6 };
      p2 = { x: spkX - 3.2, z: 0.6, face: 0.5, look: head.dog, mood: 'worried', squash: breathe(t, 1.3) };
    } else {                                                                 // pizarrón: "no está hecha para volver" y "lo saben"
      const kn = t > T.sabenT - 0.2;
      p1 = { x: boardX - 0.55, z: 0.6, face: 0.55, look: t < T.volver2T ? V(boardX, 2.2, 1.2) : V(boardX - 0.9, 1.4, 2.6), handR: V(boardX - 0.1 + 0.1 * Math.sin(t * 2), 2.3, 0.0), wR: kn ? 0 : 1, squash: breathe(t),
        handL: talk(t, boardX - 0.9, 0.6, -1, 1), wL: kn ? 0.5 : 0.3, ...moodAt(t, [[0, 'neutral'], [T.probT, 'worried'], [T.sabenT, 'worried']]) };
      p2 = { x: boardX + 1.25, z: 0.6, face: -0.55, look: kn ? V(boardX + 1.25, 1.4, 2.6) : V(boardX, 2.0, 0.8), squash: breathe(t, 1.3), ...moodAt(t, [[0, 'neutral'], [T.probT, 'surprised'], [T.sabenT, 'worried']]) };
    }
  } else if (pl === 'pad') {
    on1 = on2 = true;
    p1 = { x: DX - 3.6, z: 1.4, face: 0.5, look: V(DX, 3.0 + 3 * lin(t, T.despT, T.despT + 2), 0), mood: t > T.despT ? 'surprised' : 'neutral', squash: breathe(t), handR: V(DX - 3.5, 1.9, 1.3), wR: t > T.despT ? prog(t, T.despT, T.despT + 0.3) : 0 };
    p2 = { x: DX - 2.5, z: 1.8, face: 0.4, look: V(DX, 3.0 + 3 * lin(t, T.despT, T.despT + 2), 0), mood: t > T.despT ? 'surprised' : 'worried', squash: breathe(t, 1.3) };
  }
  if (on1) { P(sci1, p1, t, 2); sci1.head.getWorldPosition(head.s1); } else hide(sci1);
  if (on2) { P(sci2, p2, t, 4); sci2.head.getWorldPosition(head.s2); } else hide(sci2);
}
// ---------- prensa, oficina, estudio ----------
function poseOthers(t) {
  const pl = placeAt(t);
  // sala de prensa
  const inPress = pl === 'press', early = t < c[2];
  reps.forEach((r, i) => {
    if (!inPress) { r.root.visible = false; return; }
    const x = PX + pressChairs[i], z = 0.95;
    const p = { x, z, y: 0.0, face: i < 2 ? 0.45 : -0.45, squash: breathe(t, i), crouch: 0.5, look: V(x + (i < 2 ? 1.2 : -1.2), 1.4, 2.6) };
    if (early) { Object.assign(p, { mood: t > T.versionT ? 'surprised' : 'happy', y: hop(t, T.versionT + i * 0.1, 0.07) }); if (i < 3) { p.handL = V(x - 0.25, 1.0, z + 0.4); p.handR = V(x + 0.25, 1.0, z + 0.4); p.wL = p.wR = 1; } p.look = V(x, 1.0, 1.0); if (t > T.decT) p.look = V(x + (i < 2 ? 1.0 : -1.0), 1.3, 2.6); }
    else { Object.assign(p, { mood: 'neutral', look: V(PX, 1.8, -1.0) }); p.handL = V(x - 0.2, 0.8, z + 0.3); p.wL = 1; p.handR = V(x + 0.1 + 0.07 * Math.sin(t * 9 + i), 0.82 + 0.03 * Math.sin(t * 13 + i), z + 0.3); p.wR = 1; }
    P(r, p, t, 3 + i);
    if (i === 0) r.head.getWorldPosition(head.r0);
    if (early && i < 3) { r.hand(0, tmp); r.hand(1, tmp2); const pp = papers[i]; pp.visible = true; pp.position.copy(tmp).add(tmp2).multiplyScalar(0.5).add(tmp3.set(0, -0.1, 0.05)); pp.rotation.set(-0.15, 0, 0.03 * Math.sin(t * 3 + i)); }
  });
  papers.forEach((pp, i) => { if (!(inPress && early && i < 3)) pp.visible = false; });
  if (inPress) {
    const x = PX, z = -1.55, speak = !early && t > T.sovT;
    const p = { x, z, y: 0.22, face: 0.0, squash: breathe(t), look: V(PX - 0.5, 1.5, 2.6), mood: early ? 'happy' : 'neutral', ...(early ? {} : moodAt(t, [[0, 'neutral'], [T.vivioT, 'happy']])) };
    p.handL = talk(t, x, z, -1, 1); p.wL = early ? 0.6 : 0.9; p.handR = talk(t, x, z, 1, 3); p.wR = speak ? 0.9 : 0.5; if (early) p.handR = V(x + 0.55, 1.9 + 0.15 * Math.sin(t * 6), z + 0.2), p.wR = 1;
    P(official, p, t, 1);
  } else hide(official);
  ticks.forEach((g, i) => { const tt = T.vivioT + 0.15 + i * 0.5; k.glyphAt(g, V(PX - 1.0 + i * 1.0, 3.6, -1.2), 0, 0, inPress && !early ? popIn(t, tt, c[8]) : 0, 0.1 * Math.sin(t * 5 + i)); if (inPress && !early && t >= tt && t < tt + 0.04) sfx(tt, 'tap', 0.6); });
  // oficina 2002
  if (pl === 'office' && t < c[9]) {
    const p = { x: OX, z: -1.4, face: 0.1, squash: breathe(t), look: V(OX - 0.4, 1.5, 2.6), ...moodAt(t, [[0, 'neutral'], [T.revelaT, 'worried'], [T.muT, 'worried']]) };
    p.handL = talk(t, OX, -1.4, -1, 2); p.wL = 0.9; p.handR = talk(t, OX, -1.4, 1, 4); p.wR = t > T.revelaT ? 0.9 : 0.5;
    P(mala, p, t, 6); mala.head.getWorldPosition(head.mal);
  } else hide(mala);
  if (pl === 'office' && t >= c[9]) {
    const lookD = t < T.prepT - 0.3 ? V(OX + 0.2, 1.2, 1.0) : t < T.arrepT - 0.1 ? V(OX + 0.6, 1.1, -0.4) : V(OX, 1.4, 2.6);
    const p = { x: OX, z: -1.4, face: -0.15, squash: breathe(t), crouch: 0.0, look: lookD, handR: t > T.prepT - 0.1 ? V(OX + 0.8, 1.0, -0.5) : null, wR: prog(t, T.prepT - 0.1, T.prepT + 0.3),
      handL: t > T.arrepT - 0.5 ? V(OX - 0.1, 1.55, -0.4) : null, wL: prog(t, T.arrepT - 0.5, T.arrepT - 0.1), lean: 0.1 * prog(t, T.arrepT - 0.4, T.arrepT + 0.4),
      ...moodAt(t, [[0, 'neutral'], [T.prepT, 'worried'], [T.arrepT - 0.2, 'worried']]) };
    P(gaz, p, t, 8); gaz.head.getWorldPosition(head.gaz);
  } else hide(gaz);
  // espectadores del monumento, ya con las caminantes de fondo
  specs.forEach((s, i) => {
    if (pl !== 'monu') { s.root.visible = false; return; }
    const x = MX + (i ? 2.4 : -2.3), z = 0.7;
    P(s, { x, z, face: i ? -0.6 : 0.6, look: t < T.perritaT - 0.6 ? V(MX, 3.4, -0.6) : V(x, 1.4, 2.6), squash: breathe(t, i), mood: 'happy', handR: i ? V(x - 0.3, 0.55, z + 0.3) : null, wR: i ? win(t, T.nadieT - 0.2, T.perritaT, 0.3) : 0 }, t, 9 + i);
  });
}

// ---------- decorados animados ----------
function poseWorld(t) {
  const pl = placeAt(t);
  scene.background = SKY[pl];
  if (amb) amb.intensity = pl === 'cab' || pl === 'space' ? 1.9 : 1.72;
  // cabina
  const heat = t >= T.cab2 && t < c[7] ? HEAT(t) : 0, dogShow = pl === 'cab';
  cabWallMat.color.lerpColors(STEEL, WARM, heat * 0.9);
  earthA.rotation.y = t * 0.06; earthS.rotation.y = t * 0.05;
  const temp = t < c[6] ? 0.16 : lerp(0.16, 0.98, prog(t, T.malT, c[7] - 0.2));
  needle.rotation.z = -lerp(-1.0, 1.55, temp) + 0.015 * Math.sin(t * 7);
  warnGlow.material.opacity = (dogShow && heat > 0.02 ? 0.4 * heat * (0.65 + 0.35 * Math.sin(t * 3.1)) : 0);
  // termómetro de la oficina y reloj
  const ot = prog(t, T.horasT - 0.3, T.calorT + 0.8);
  thermoBar.scale.y = 0.15 + 0.85 * prog(t, T.calorT - 0.2, T.calorT + 0.9);
  clkHands[0].rotation.z = -(prog(t, T.muT - 0.1, T.horasT + 0.7) * 3 * 2 * PI) - 0.5; clkHands[1].rotation.z = clkHands[0].rotation.z / 12; void ot;
  // nave en el espacio: se desplaza lentamente y gira
  const sp = t >= T.sp2 ? t - T.sp2 : t - T.sp1;
  sat.position.set(SX + 0.7 - 0.45 * sp, 1.3 + 0.05 * Math.sin(t * 1.3), 0.3); sat.userData.S.rotation.z = -1.15 + 0.06 * Math.sin(t * 0.8); sat.userData.S.rotation.y = t * 0.25;
  // plataforma, cohete y humo
  const ign = T.despT - 0.35, lift = lin(t, T.despT, T.despT + 2.2), ry = 13 * lift * lift;
  rocket.position.set(DX + 0.02 * Math.sin(t * 40) * win(t, ign, T.despT + 1, 0.2), 0.3 + ry, 0);
  rocket.visible = pl === 'pad';
  flames.forEach((m, i) => { const on = t >= ign && pl === 'pad'; m.visible = on; if (on) { const s = prog(t, ign, ign + 0.5) * (1 + 0.06 * Math.sin(t * 17 + i * 1.7)); m.scale.set(1, Math.max(s, 0.01), 1); } });
  smoke.forEach((m, i) => {
    const d = m.userData, u = (t - ign - d.d - i * 0.045) / 2.8, on = pl === 'pad' && u > 0 && u < 1; m.visible = on; if (!on) return;
    const spread = 0.4 + 2.2 * Math.sqrt(u) * d.r; m.position.set(DX + Math.cos(d.a) * spread, 0.35 + 0.9 * u + 0.25 * d.r * Math.sin(i) * u, Math.sin(d.a) * spread * 0.6 + 0.2);
    m.scale.setScalar(0.5 + 1.5 * u); m.material.opacity = 0.9 * (1 - prog(u, 0.55, 1));
  });
  // laboratorio: centrífuga y altavoz
  const spin = t >= T.centT - 0.3 && t < T.ruidoT ? 1 : 0, ang = (t - (T.centT - 0.3)) * lerp(2, 7, prog(t, T.centT - 0.3, T.centT + 0.6));
  cenArm.rotation.z = pl === 'lab' ? (spin ? ang : 0.0) : 0;
  gondola.position.set(cenX + Math.sin(cenArm.rotation.z) * 1.5, 3.0 - Math.cos(cenArm.rotation.z) * 1.5 - 1.25, -0.4);
  gondola.visible = pl === 'lab';
  rings.forEach((m, i) => { const on = pl === 'lab' && t >= T.ruidoT - 0.2 && t < c[4], u = ((t * 1.4) + i / 5) % 1; m.visible = on; if (!on) return; m.position.set(spkX - 0.8 - 0.7 * u, 1.0, 0.5); m.scale.setScalar(0.5 + 1.6 * u); m.material.opacity = 0.9 * (1 - u); });
  // pizarrón: la flecha de vuelta tachada aparece cuando dicen que no vuelve
  const nb = t >= T.volver2T - 0.9 && t < c[5] ? back(lin(t, T.volver2T - 0.9, T.volver2T - 0.5)) : 0; noBack.visible = nb > 0.01; noBack.scale.setScalar(Math.max(nb, 0.001));
  gel.visible = false;
  // estrellitas, corazones, signos
  stagTwinkle.forEach((g, i) => { const on = pl === 'space' || pl === 'cab'; const cx = pl === 'cab' ? CX : SX; k.glyphAt(g, tmp.set(cx - 3.5 + (i * 0.93) % 1 * 7, 2.2 + ((i * 0.57) % 1) * 3.4, -9.5), 0, 0, on ? (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7)) * 0.9 : 0, 0); });
  hearts.forEach((g, i) => { const on = (pl === 'cab' && t >= T.cab2 && t < T.cab2 + 3.5) || (pl === 'calle' && t > T.eligT && t < c[3] - 0.6); k.glyphAt(g, head.dog, [-0.3, 0.3, 0][i], [0.45, 0.55, 0.75][i] + 0.06 * Math.sin(t * 4 + i * 2), on ? popIn(t, (pl === 'cab' ? T.cab2 : T.eligT) + 0.2 + i * 0.12, c[3]) : 0, 0.2 * Math.sin(t * 3 + i)); });
  k.glyphAt(qMark, head.r0, 0.05, 0.55, placeAt(t) === 'press' && t >= T.decT && t < c[2] ? popIn(t, T.decT, c[2] - 0.3) * 0 : 0, 0);
  k.glyphAt(bang, head.dog, 0.1, 0.55, pl === 'lab' && t >= T.centT && t < T.ruidoT - 0.3 ? popIn(t, T.centT + 0.1, T.ruidoT - 0.4) : pl === 'lab' && t >= T.probT && t < T.sabenT ? popIn(t, T.probT + 0.1, T.sabenT) * 0 : 0, 0.15 * Math.sin(t * 6));
  sweat.forEach((m, i) => { const on = pl === 'cab' && t >= T.malT + 0.6 && t < T.calT + 1.5, u = (t * 1.5 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(head.dog.x + s * (0.28 + 0.2 * u), head.dog.y + 0.25 + 0.2 * u - 0.5 * u * u, head.dog.z + 0.1); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  snow(t, pl === 'calle' ? RX : MX, pl === 'calle' || pl === 'monu');
  puffDust(t, T.eligT, RX - 0.4, 0.4, 1, 0.1);
  // monumento: perra de bronce arriba del cohete
  const on = pl === 'monu'; statue.root.visible = on;
  if (on) { wrapS.position.set(MX, 3.52, -0.6); wrapS.scale.setScalar(1.0); statue.pose({ sit: 1, face: 0.35, mood: 'neutral', t: 0.4, look: V(MX + 0.4, 5.5, 2.6) }); statue.head(head.stat); }
}

// ---------- cámara ----------
k.shots([
  // CABINA (0-2.9): primerísimo plano en movimiento, la perra grande y centrada con la Tierra detrás
  { t: 0, pos: [CX + 0.1, 1.15, 4.5], look: [CX + 0.1, 1.15, 0] },
  { t: 1.5, pos: [CX + 0.0, 1.35, 3.1], look: [CX + 0.05, 1.4, 0] },
  { t: 2.4, pos: [CX + 0.3, 1.0, 5.6], look: [CX, 1.4, -0.5] },
  // ESPACIO
  { t: T.sp1, pos: [SX + 0.2, 1.4, 6.2], look: [SX + 0.1, 1.2, 0], cut: true },
  { t: T.sp1 + 1.1, pos: [SX + 0.1, 1.5, 5.0], look: [SX + 0.1, 1.4, 0.3] },
  // SALA DE PRENSA (la versión falsa)
  { t: c[1], pos: [PX, 1.6, 8.2], look: [PX, 1.5, 0], cut: true },
  { t: T.decT - 0.15, pos: [PX - 1.75, 1.45, 6.9], look: [PX - 1.75, 1.2, 0.9] },
  { t: T.versionT - 0.2, pos: [PX + 1.75, 1.45, 6.9], look: [PX + 1.75, 1.2, 0.9] },
  // CALLE DE MOSCÚ
  { t: c[2], pos: [RX - 0.2, 1.7, 7.8], look: [RX - 0.2, 1.1, 0], cut: true },
  { t: T.calleT - 0.35, pos: [RX - 0.5, 0.75, 2.6], look: [RX - 0.5, 0.65, 0.3] },
  { t: T.cientT - 0.3, pos: [RX + 0.3, 1.5, 7.0], look: [RX + 0.3, 1.1, 0] },
  { t: T.eligT - 0.1, pos: [RX + 0.4, 1.2, 4.8], look: [RX + 0.4, 0.9, 0.3] },
  { t: T.frioT - 0.4, pos: [RX - 0.4, 0.7, 2.4], look: [RX - 0.5, 0.6, 0.35] },
  // LABORATORIO
  { t: c[3], pos: [cageSpec[0].x, 1.05, 4.2], look: [cageSpec[0].x, 0.95, 0], cut: true },
  { t: T.chicasT - 0.45, pos: [cageSpec[1].x, 0.95, 3.8], look: [cageSpec[1].x, 0.85, 0] },
  { t: T.chicasT + 0.95, pos: [cageSpec[2].x, 0.85, 3.4], look: [cageSpec[2].x, 0.75, 0] },
  { t: T.centT - 0.25, pos: [cenX, 3.0, 9.6], look: [cenX, 2.9, 0] },
  { t: T.centT + 0.65, pos: [cenX, 3.0, 7.6], look: [cenX, 2.9, 0] },
  { t: T.ruidoT - 0.3, pos: [spkX - 1.2, 1.0, 4.8], look: [spkX - 1.2, 0.85, 0.4] },
  { t: c[4], pos: [boardX - 0.1, 1.9, 6.2], look: [boardX, 1.7, 0] },
  { t: T.probT + 0.8, pos: [boardX + 0.2, 1.55, 5.0], look: [boardX + 0.2, 1.7, -1.0] },
  { t: T.sabenT - 0.35, pos: [boardX + 0.35, 1.0, 5.8], look: [boardX + 0.35, 1.0, 0.4] },
  // PLATAFORMA
  { t: c[5], pos: [DX, 2.4, 11.2], look: [DX, 2.6, 0], cut: true },
  { t: T.despT - 0.4, pos: [DX, 1.0, 7.4], look: [DX, 2.4, 0] },
  { t: T.despT + 0.5, pos: [DX, 3.0, 9.4], look: [DX, 4.6, 0], glide: true },
  // ESPACIO otra vez: orbitar la Tierra
  // CABINA: contenta, y después algo sale mal
  { t: T.cab2, pos: [CX + 0.1, 1.2, 3.4], look: [CX + 0.1, 1.2, 0], cut: true },
  { t: T.primT + 0.2, pos: [CX + 0.0, 1.4, 3.3], look: [CX + 0.0, 1.4, 0] },
  { t: c[6], pos: [CX + 1.4, 2.0, 3.4], look: [CX + 1.9, 2.0, -1.0] },
  { t: T.malT - 0.3, pos: [CX + 0.0, 1.3, 2.8], look: [CX + 0.05, 1.2, 0] },
  { t: T.cabT - 0.15, pos: [CX + 1.7, 1.9, 3.0], look: [CX + 1.9, 2.0, -1.0] },
  { t: T.calT + 0.1, pos: [CX + 0.1, 1.0, 3.4], look: [CX + 0.1, 0.9, 0.2] },
  // PRENSA (versión oficial)
  { t: c[7], pos: [PX, 1.9, 7.8], look: [PX, 1.4, -1.0], cut: true },
  { t: T.sovT - 0.1, pos: [PX, 1.8, 3.6], look: [PX, 1.7, -1.7] },
  { t: T.vivioT - 0.25, pos: [PX + 0.2, 2.3, 5.2], look: [PX, 2.2, -1.2] },
  // OFICINA 2002
  { t: c[8], pos: [OX, 1.7, 7.2], look: [OX, 1.4, -0.5], cut: true },
  { t: T.dosmil - 0.2, pos: [OX, 1.8, 3.8], look: [OX, 1.75, -1.4] },
  { t: T.revelaT - 0.2, pos: [OX - 0.1, 1.85, 2.6], look: [OX - 0.1, 1.8, -1.4] },
  { t: T.muT - 0.1, pos: [OX + 1.9, 3.2, 3.6], look: [OX + 2.0, 3.2, -2.3] },
  { t: T.calorT - 0.35, pos: [OX - 1.7, 2.9, 3.3], look: [OX - 1.8, 2.8, -2.3] },
  // ESTUDIO: el arrepentimiento
  { t: c[9], pos: [OX + 0.3, 1.7, 6.6], look: [OX + 0.3, 1.4, -0.5] },
  { t: T.prepT - 0.3, pos: [OX + 0.5, 1.4, 3.8], look: [OX + 0.5, 1.3, -0.7] },
  { t: T.arrepT - 0.55, pos: [OX + 0.2, 1.85, 3.0], look: [OX + 0.2, 1.8, -1.5] },
  // MONUMENTO
  { t: c[10], pos: [MX, 3.2, 9.8], look: [MX, 3.0, 0], cut: true },
  { t: T.monuT - 0.1, pos: [MX, 3.6, 4.6], look: [MX, 3.6, -0.6] },
  { t: T.nadieT - 0.15, pos: [MX + 0.4, 1.1, 4.0], look: [MX + 0.3, 0.6, 0.4] },
  // CABINA otra vez (el loop): la perrita de la ventanita
  { t: T.loop, pos: [CX + 0.1, 1.15, 3.2], look: [CX + 0.1, 1.2, 0], cut: true },
]);

// ---------- carteles ----------
const dogTag = () => head.dog;
const t0 = tag({ text: 'Sputnik 2 · 1957', big: true, off: BIG, from: 0, to: 2.9 }); t0.from = -0.4;
tag({ text: '¡Sin regreso!', big: true, off: BIG, from: T.sp1 + 0.2, to: c[1] - 0.1 });
tag({ text: 'Una versión falsa', big: true, off: BIG, from: T.decT, to: c[2] - 0.1 });
tag({ text: 'Moscú', big: true, off: BIG, from: c[2] + 0.1, to: T.calleT - 0.1 });
tag({ text: 'Perra callejera', at: () => head.dog, off: [-180, -270], from: T.calleT, to: T.cientT - 0.2 });
tag({ text: 'Científicos', at: () => head.s1, off: [-150, -280], from: T.cientT + 0.3, to: T.eligT - 0.2 });
tag({ text: '¡La eligen!', big: true, off: BIG, from: T.eligT, to: T.frioT - 0.3 });
tag({ text: '¿Aguantará el frío?', big: true, off: BIG, from: T.frioT - 0.3, to: c[3] - 0.05 });
tag({ text: 'Jaulas más chicas', big: true, off: BIG, from: T.jaulaT - 0.1, to: T.centT - 0.4 });
tag({ text: 'Centrífuga', big: true, off: BIG, from: T.centT - 0.2, to: T.ruidoT - 0.4 });
tag({ text: 'Ruido de cohete', big: true, off: BIG, from: T.ruidoT - 0.2, to: c[4] - 0.05 });
tag({ text: '¡Solo de ida!', big: true, off: BIG, from: T.probT, to: T.sabenT - 0.4 });
tag({ text: 'Lo sabían', big: true, off: BIG, from: T.sabenT - 0.3, to: c[5] - 0.05 });
tag({ text: 'Noviembre de 1957', big: true, off: BIG, from: c[5] + 0.15, to: T.despT + 0.5 });
tag({ text: '¡Despegue!', big: true, off: [540, 560], from: T.despT, to: T.sp2 });
tag({ text: '¡Primer animal!', big: true, off: BIG, from: T.laikaT + 0.2, to: c[6] - 0.1 });
tag({ text: 'Algo sale mal', big: true, off: BIG, from: T.malT - 0.15, to: T.cabT - 0.1 });
tag({ text: 'Temperatura', at: () => tmp3.set(CX + 1.9, 2.55, -1.1), off: [-180, -200], from: T.cabT, to: c[7] - 0.2 });
tag({ text: 'Versión oficial', big: true, off: BIG, from: c[7] + 0.15, to: T.vivioT - 0.2 });
tag({ text: '“Vivió varios días”', big: true, off: BIG, from: T.vivioT - 0.15, to: c[8] - 0.1 });
tag({ text: '2002', big: true, off: BIG, from: c[8] + 0.15, to: T.revelaT - 0.15 });
tag({ text: 'Dimitri Malashenkov', at: () => head.mal, off: [60, -310], from: T.revelaT - 0.1, to: T.muT - 0.15 });
tag({ text: '¡A las pocas horas!', big: true, off: BIG, from: T.muT - 0.1, to: T.calorT - 0.4 });
tag({ text: 'Por el calor', big: true, off: BIG, from: T.calorT - 0.3, to: c[9] - 0.05 });
tag({ text: 'Oleg Gazenko', at: () => head.gaz, off: [-120, -290], from: c[9] + 0.2, to: T.arrepT - 0.55 });
tag({ text: 'Se arrepentía', big: true, off: BIG, from: T.arrepT - 0.5, to: c[10] - 0.05 });
tag({ text: 'Monumento en Moscú', big: true, off: BIG, from: c[10] + 0.1, to: T.nadieT - 0.15 });
tag({ text: 'Nadie la olvida', big: true, off: BIG, from: T.nadieT - 0.1, to: T.loop - 0.05 });
tag({ text: 'Laika, 1957', big: true, off: BIG, from: T.loop, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
sfx(T.peroT, 'riser_to', 1);                 // sube y termina justo cuando arranca la voz de la revelación
sfx(T.muT - 0.05, 'boom', 0.55);
sfx(T.despT - 0.3, 'hiss', 0.7); sfx(T.despT, 'puff', 0.7);
sfx(T.volver2T - 0.7, 'thud', 0.6);
sfx(T.chicasT - 0.45, 'clang', 0.5); sfx(T.chicasT + 0.95, 'clang', 0.5);
sfx(T.centT - 0.25, 'whoosh', 0.8);
sfx(T.malT, 'riser', 0.5);

// ---------- cuadro ----------
k.run(t => { poseWorld(t); poseDog(t); poseSci(t); poseOthers(t); });
