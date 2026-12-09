// Episodio: los canarios de las minas de carbón (canal En 60 Segundos, lote 4, variante "compartir").
// Decorados uno al lado del otro en x: MINA (0: túnel con lámparas, veta de carbón y el gas que sale del fondo),
// AFUERA (40: boca de la mina al sol, castillete; la jaula con oxígeno y el remate), EXPLICACIÓN (80: el canario
// grande en rayos X, el vaso y el balde de la tinta) y 1986 (120: el detector electrónico).
// Bandos: mineros de AZUL (casco amarillo), el capataz de BORDÓ (casco blanco). El canario nunca muere: se cae,
// lo reaniman con el tanquecito de oxígeno de la jaula y vuelve a pararse.
// La narración tiene 1,6 s de silencio agregados al final (cola para el cartel de "compartir"): timing.voz_fin.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('canariosgem', { sky: [[0, '#4fa6e6'], [0.6, '#bfe6f7'], [1, '#fdf3d6']] });
const { scene, c, at, END, sfx, tag, BIG, timing } = k;
const VOZ = timing.voz_fin || END;                    // fin de la voz (después viene el cartel de compartir)
const OX = 40, EX = 80, NX = 120;                     // afuera, explicación, 1986
const HULL = new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide });
const Yax = V(0, 1, 0);

// ---------- tiempos ----------
const jaulaT = at('jaula'), pajT = at('pajarito'), salvT = at('salvara');
const matarT = at('matar', c[1]), veiaT = at('veia', c[1]), olorT = at('olor', c[1]);
const capT = at('capataz', c[2]), rieT = at('rie', c[2]), burlaT = at('un', c[2] + 0.5), salvarT = at('salvar', c[2]);
const cuelgaT = at('cuelga', c[3]), vetaT = at('veta', c[3]), sigueT = at('sigue', c[3]), picT = at('picando', c[3]);
const fondoT = at('fondo', c[4]), gasT = at('gas', c[4]), juntT = at('juntando', c[4]);
const nadieT = at('nadie', c[5]), picaT = at('pica', c[5]), toserT = at('toser', c[5]);
const canT = at('canario', c[6]), tambT = at('tambalear', c[6]);
const yT = at('y', c[7]), caeT = at('cae', c[7]), FALL = caeT - 0.15;
const todosT = at('todos', c[8]), sueltT = at('sueltan', c[8]), herrT = at('herramientas', c[8]), correnT = at('corren', c[8]);
const atrasT = at('atras', c[9]), cierrT = at('cierran', c[9]), abrenT = at('abren', c[9]), oxiT = at('oxigeno', c[9]);
const pocoT = at('poco', c[10]), vuelveT = at('vuelve', c[10]), pararT = at('pararse', c[10]);
const trucoT = at('truco', c[11]), pulmT = at('pulmones', c[11]), inhT = at('inhalar', c[11]), exhT = at('exhalar', c[11]);
const chiqT = at('chiquito', c[12]), pegaT = at('pega', c[12]), comoT = at('es', c[12] + 1.5), gotaT = at('gota', c[12]), vasoT = at('vaso', c[12]), notaT = at('nota', c[12]), baldeT = at('balde', c[12]), niT = at('ni', baldeT);
const bretT = at('gran', c[13]), milT = at('mil', c[13]), gobT = at('gobierno', c[13]), detT = at('detectores', c[13]);
const finalT = at('final', c[14]), pajFT = at('pajarito', c[14]);
const RUN = sueltT + 0.6;                             // salen corriendo
const GRAB = correnT - 0.35;                          // el minero descuelga la jaula
const REV = vuelveT - 0.1;                            // el canario se levanta

// ---------- piezas ----------
function ell(parent, color, a, b, cc, x, y, z, w = 0.012, hull = HULL) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), color.isMaterial ? color : flat(color));
  m.scale.set(a, b, cc); m.position.set(x, y, z); m.castShadow = true;
  if (w) { const h = new THREE.Mesh(m.geometry, hull); h.scale.set((a + w) / a, (b + w) / b, (cc + w) / cc); m.add(h); }
  parent.add(m); return m;
}
function rod(parent, a, b, r, color, w = 0.01, r2 = r) {
  const d = V(0, 0, 0).subVectors(b, a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, len, 12), color.isMaterial ? color : flat(color));
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.castShadow = true;
  if (w) m.add(new THREE.Mesh(new THREE.CylinderGeometry(r2 + w, r + w, len + w * 0.5, 12), HULL));
  parent.add(m); return m;
}
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
const glowMat = (color, op) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false });
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const gradPlane = (w, h, x, y, z, stops) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) })); m.position.set(x, y, z); scene.add(m); return m; };
const rockTex = (base, line, seed, rx, ry) => tex.cobble({ base, line, seed, rows: 6, cols: 4 }, rx, ry);

// ---------- el canario ----------
function makeCanary(s = 1) {
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body); body.scale.setScalar(s);
  const yel = flat(0xffd23a, { transparent: true }), yel2 = flat(0xf5b82e, { transparent: true }), hullB = HULL.clone(); hullB.transparent = true;
  const torso = ell(body, yel, 0.075, 0.068, 0.068, 0, 0.085, 0, 0.012, hullB);
  ell(body, flat(0xfff0a0), 0.045, 0.05, 0.03, 0, 0.075, 0.045, 0);
  const headG = new THREE.Group(); headG.position.set(0, 0.16, 0.01); body.add(headG);
  ell(headG, yel, 0.055, 0.052, 0.052, 0, 0, 0, 0.012, hullB);
  const beak = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.04, 10), flat(0xf08a24)), 0.008); beak.rotation.x = PI / 2; beak.position.set(0, -0.008, 0.062); headG.add(beak);
  disc(headG, 0.012, new THREE.MeshBasicMaterial({ color: 0xff8a5c, transparent: true, opacity: 0.7 }), 0.036, -0.016, 0.041).rotation.y = 0.75;
  disc(headG, 0.012, new THREE.MeshBasicMaterial({ color: 0xff8a5c, transparent: true, opacity: 0.7 }), -0.036, -0.016, 0.041).rotation.y = -0.75;
  const eyes = [-1, 1].map(sd => {
    const E = new THREE.Group(); E.position.set(sd * 0.024, 0.012, 0.047); E.rotation.y = sd * 0.42; headG.add(E);
    const ball = disc(E, 0.016, 0xffffff, 0, 0, 0.001, 0.019); const rim = disc(E, 0.02, INK, 0, 0, 0, 0.023);
    const pupil = disc(E, 0.009, INK, 0, 0, 0.003, 0.011); const shine = disc(pupil, 0.35, 0xffffff, 0.3, 0.3, 0.001);
    const shut = disc(E, 0.018, INK, 0, -0.002, 0.004, 0.0045);
    const happy = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0035, 6, 14, PI), INK); happy.position.z = 0.004; E.add(happy);
    const brow = disc(E, 0.017, INK, 0, 0.028, 0.004, 0.004); brow.userData.s = sd;
    return { E, ball, rim, pupil, shut, happy, brow };
  });
  const wings = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.set(sd * 0.062, 0.1, -0.005); body.add(g); const w = ell(g, yel2, 0.022, 0.055, 0.045, 0, -0.03, 0, 0.01, hullB); w.rotation.z = sd * 0.2; return g; });
  const tail = new THREE.Group(); tail.position.set(0, 0.05, -0.06); body.add(tail); ell(tail, yel2, 0.03, 0.065, 0.012, 0, -0.045, -0.01, 0.01, hullB); tail.rotation.x = -0.6;
  for (const sd of [-1, 1]) { rod(body, V(sd * 0.022, 0.03, 0.01), V(sd * 0.022, -0.005, 0.012), 0.006, 0xf08a24, 0.004); rod(body, V(sd * 0.022, -0.003, -0.01), V(sd * 0.022, -0.003, 0.035), 0.005, 0xf08a24, 0.004); }
  // rayos X (solo el grande): pulmones y sacos de aire
  // "lupa de rayos X" plana sobre el pecho: pulmones (rosa) y sacos de aire (celeste)
  const xr = new THREE.Group(); xr.position.set(0, 0, 0.082); body.add(xr); xr.visible = false;
  disc(xr, 0.055, INK, 0, 0.068, -0.001); disc(xr, 0.05, 0x1f3f66, 0, 0.068, 0);
  const sacs = [[-0.028, 0.04], [0.028, 0.04], [0, 0.03], [-0.032, 0.095], [0.032, 0.095]].map(([x, y]) => { const g = new THREE.Group(); g.position.set(x, y, 0.001); xr.add(g); disc(g, 0.014, INK, 0, 0, 0, 0.012); disc(g, 0.0115, 0x9fdcff, 0, 0, 0.0005, 0.0095); return g; });
  const lungs = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.set(sd * 0.016, 0.07, 0.002); xr.add(g); disc(g, 0.012, INK, 0, 0, 0, 0.021); disc(g, 0.0095, 0xff7a8a, 0, 0, 0.0005, 0.0185); return g; });
  { const tr = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.03), basic(0xffb0b8)); tr.position.set(0, 0.103, 0.0015); xr.add(tr); }
  const C = {
    root, body, headG, xr, lungs, sacs, s,
    headPos: (o = V(0, 0, 0)) => headG.getWorldPosition(o),
    chestPos: (o = V(0, 0, 0)) => torso.getWorldPosition(o),
    /** Recorrido del aire en el cuerpo (mundo): pico -> tráquea -> sacos de atrás -> pulmones -> sacos de adelante -> afuera. */
    airPath(out) {
      out.length = 0;
      for (const p of [[0, 0.118], [0, 0.09], [-0.028, 0.04], [-0.016, 0.06], [-0.016, 0.082], [0, 0.09], [0.016, 0.082], [0.016, 0.06], [0.028, 0.04], [0.032, 0.095], [0, 0.118]]) out.push(body.localToWorld(V(p[0], p[1], 0.087)));
      return out;
    },
    pose({ t = 0, x = 0, y = 0, z = 0, ry = 0, sway = 0, fall = 0, mood = 'neutral', look = null, xray = 0, hopK = 0, flap = 0, kk = 0, sc = 1, dizzy = 0 }) {
      root.visible = sc > 0.01; root.position.set(x, y + hop(t, hopK, 0.04 * s, 0.3), z); root.rotation.set(0, ry, 0); root.scale.setScalar(Math.max(sc, 0.001));
      // tambalearse y caerse (queda acostado en el piso de la jaula, con los ojos cerrados)
      const f = clamp01(fall);
      body.rotation.z = sway * 0.35 * Math.sin(t * 7 + kk) + f * 1.25 + dizzy * 0.12 * Math.sin(t * 9);
      body.position.set(f * 0.04 * s, -f * 0.115 * s + 0.004 * s * Math.sin(t * 4 + kk), 0);
      headG.rotation.set(0.1 * Math.sin(t * 1.7 + kk) * (1 - f), 0.25 * Math.sin(t * 1.1 + kk) * (1 - f) * (1 - sway), 0.08 * Math.sin(t * 2.3 + kk) + sway * 0.25 * Math.sin(t * 7 + kk + 1));
      wings.forEach((g, i) => { g.rotation.z = (i ? -1 : 1) * (0.05 + flap * (0.6 + 0.5 * Math.sin(t * 30))); });
      tail.rotation.x = -0.6 + 0.08 * Math.sin(t * 3 + kk);
      xr.visible = xray > 0.03; xr.scale.setScalar(Math.max(back(xray), 0.001));
      const bl = blinkAt(t, kk), shut = mood === 'out', hap = mood === 'happy';
      body.updateMatrixWorld(true);
      eyes.forEach((e, i) => {
        e.ball.visible = e.rim.visible = e.pupil.visible = !shut && !hap; e.shut.visible = shut; e.happy.visible = hap;
        e.E.scale.set(1, (shut || hap) ? 1 : Math.max(1 - 0.92 * bl, 0.1) * (mood === 'surprised' ? 1.2 : 1), 1);
        let px = 0.004, py = 0;
        if (look) { const L = e.E.worldToLocal(look.clone()).normalize(); px = L.x * 0.007; py = L.y * 0.007; }
        if (dizzy > 0.1) { px = 0.006 * Math.cos(t * 9 + i * PI); py = 0.006 * Math.sin(t * 9 + i * PI); }
        e.pupil.position.set(px, py, 0.003);
        e.brow.visible = mood === 'worried' || mood === 'surprised'; e.brow.rotation.z = e.brow.userData.s * (mood === 'worried' ? -0.45 : 0); e.brow.position.y = mood === 'surprised' ? 0.034 : 0.028;
      });
    },
  };
  return C;
}

// ---------- la jaula (con tanquecito de oxígeno arriba y puerta redonda adelante) ----------
function makeCage() {
  const g = new THREE.Group(); scene.add(g);
  const R = 0.19, H = 0.42, wood = 0x8a5a2e, metal = 0xc9ced6;
  const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(R + 0.02, R + 0.03, 0.05, 28), flat(wood)), 0.012); base.position.y = 0.025; g.add(base);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 24), flat(0xe9d9a8)); floor.rotation.x = -PI / 2; floor.position.y = 0.052; g.add(floor);
  for (let i = 0; i < 16; i++) {                                   // barrotes (adelante queda la puerta)
    const a = i / 16 * PI * 2; if (Math.abs(Math.sin(a)) > 0.9 && Math.cos(a) > -0.3 && Math.sin(a) > 0) continue;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, H, 6), INK); b.position.set(R * Math.cos(a), 0.05 + H / 2, R * Math.sin(a)); g.add(b);
  }
  for (const y of [0.06, 0.05 + H]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.008, 6, 32), INK); ring.rotation.x = PI / 2; ring.position.y = y; g.add(ring); }
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(R + 0.005, 24, 10, 0, PI * 2, 0, PI / 2), flat(wood)), 0.012); dome.scale.y = 0.45; dome.position.y = 0.05 + H; g.add(dome);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 16), INK); hook.position.y = H + 0.2; g.add(hook);
  rod(g, V(-R * 0.9, 0.19, 0), V(R * 0.9, 0.19, 0), 0.01, 0x7a4b2a, 0.005);                    // palito
  // tanque de oxígeno arriba, con válvula
  const tank = new THREE.Group(); tank.position.set(0, H + 0.13, -0.02); g.add(tank);
  const cylT = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.3, 16), flat(0x4fa86a)), 0.01); cylT.rotation.z = PI / 2; tank.add(cylT);
  for (const sd of [-1, 1]) { const cap = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), flat(0x4fa86a)), 0.01); cap.position.x = sd * 0.15; tank.add(cap); }
  const lab = k.sign('O2', 0.1, 0.06, { bg: '#ffffff' }); lab.position.set(0, 0, 0.047); tank.add(lab);
  const valve = new THREE.Group(); valve.position.set(0.2, 0, 0); tank.add(valve);
  { const v = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12), flat(0xe0302a)), 0.008); v.rotation.x = PI / 2; v.position.z = 0.03; valve.add(v); const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.008, 0.008), INK); bar.position.z = 0.042; valve.add(bar); }
  rod(tank, V(0.18, -0.02, 0), V(0.12, -0.11, 0.02), 0.006, 0x9aa0a8, 0.004);
  // puerta redonda: abierta hacia el costado; al cerrarse tapa el frente (vidrio con marco)
  const doorPivot = new THREE.Group(); doorPivot.position.set(-0.11, 0.24, R + 0.01); g.add(doorPivot);
  const door = new THREE.Group(); door.position.x = 0.11; doorPivot.add(door);
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 6, 24), INK); door.add(ring);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.25, depthWrite: false })); door.add(glass);
    for (const xx of [-0.05, 0, 0.05]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.2), INK); b.position.set(xx, 0, 0.002); door.add(b); } }
  return { g, doorPivot, valve, tank, perchY: 0.2, hookY: H + 0.2,
    pose({ x, y, z, swing = 0, doorClosed = 0, valveK = 0 }) { g.position.set(x, y, z); g.rotation.z = swing; doorPivot.rotation.y = -1.9 * (1 - doorClosed); valve.rotation.z = -valveK * PI; } };
}

// ---------- cascos de minero (con lámpara) y pico ----------
function helmet(toon, color, lampOn = true) {
  const h = new THREE.Group(); h.position.set(0, 0.1, 0); h.rotation.x = -0.22; toon.head.add(h);
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.325, 26, 12, 0, PI * 2, 0, PI / 2), flat(color)), 0.02); h.add(dome);
  const brim = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.025, 28), flat(color)), 0.014); brim.position.y = 0.005; h.add(brim);
  const ridge = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.6), flat(color)), 0.012); ridge.position.y = 0.29; h.add(ridge);
  const lampG = new THREE.Group(); lampG.position.set(0, 0.17, 0.29); lampG.rotation.x = 0.3; h.add(lampG);
  const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.08, 16), flat(0x3a3f4a)), 0.012); body.rotation.x = PI / 2; lampG.add(body);
  disc(lampG, 0.06, lampOn ? 0xfff6c8 : 0xcfd4da, 0, 0, 0.042);
  if (lampOn) { const glow = disc(lampG, 0.16, glowMat(0xffe9a0, 0.35), 0, 0, 0.044); glow.renderOrder = 3; }
  return h;
}
function pickaxe() {
  const g = new THREE.Group(); scene.add(g);
  rod(g, V(0, -0.15, 0), V(0, 0.62, 0), 0.022, 0x9a6638, 0.01);
  const head = new THREE.Shape(); head.moveTo(-0.32, -0.03); head.quadraticCurveTo(0, 0.1, 0.32, -0.03); head.lineTo(0.3, 0.02); head.quadraticCurveTo(0, 0.16, -0.3, 0.02); head.lineTo(-0.32, -0.03);
  const m = outlined(new THREE.Mesh(new THREE.ExtrudeGeometry(head, { depth: 0.04, bevelEnabled: false }), flat(0x9aa0a8)), 0.012); m.position.set(0, 0.56, -0.02); g.add(m);
  return g;
}

// =====================================================================================
// MINA (x = 0): túnel bien iluminado por lámparas; la veta de carbón; el fondo oscuro de donde sale el gas
// =====================================================================================
surface(scene, rockTex('#8a7a66', '#5d4f40', 3, 10, 6), 30, 16, 0, 0.001, 0, true);
surface(scene, rockTex('#7d6a58', '#4f4034', 5, 6, 2.2), 30, 6, 0, 3.0, -2.0);
{ const ceil = surface(scene, rockTex('#6e5d4d', '#463a30', 8, 6, 3), 30, 6, 0, 3.4, 0.6); ceil.rotation.x = PI / 2; }
// fondo del túnel (a la derecha): boca oscura que se pierde
const tunnelEnd = picture(scene, 1.9, 2.5, 3.9, 1.3, -1.98, (g, W, H) => {
  g.fillStyle = '#5d4f40'; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(W / 2, H * 0.62, 10, W / 2, H * 0.62, W * 0.55); gr.addColorStop(0, '#120c10'); gr.addColorStop(0.7, '#2e2420'); gr.addColorStop(1, '#4a3c30');
  g.fillStyle = gr; g.beginPath(); g.moveTo(W * 0.1, H); g.lineTo(W * 0.1, H * 0.35); g.quadraticCurveTo(W / 2, H * 0.02, W * 0.9, H * 0.35); g.lineTo(W * 0.9, H); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.stroke();
});
// veta de carbón con brillitos
const vein = k.poly(scene, [[-1.9, 0.9], [-1.0, 1.05], [0.0, 0.95], [1.1, 1.1], [1.9, 1.0], [1.9, 1.4], [1.0, 1.55], [0.0, 1.4], [-1.0, 1.55], [-1.9, 1.4]], 0x4a4250, 0.04); vein.position.set(0, 0, -1.985);
const glints = [[-1.5, 1.2], [-0.5, 1.3], [0.6, 1.15], [1.5, 1.3]].map(([x, y]) => { const m = k.glyph('✦', '#cfd8ff', 0.14); m.material.depthTest = true; m.renderOrder = 1; m.position.set(x, y, -1.95); m.visible = true; return m; });
// marcos de madera (postes y viga) con lámparas
for (const x of [-2.6, 2.75]) {
  block(scene, 0x8a5a2e, x - 0.12, x + 0.12, 0, 3.1, -1.75, -1.95, 0.016); block(scene, 0x7a4b2a, x - 0.5, x + 0.5, 2.95, 3.15, -1.7, -1.98, 0.016);
  const lp = new THREE.Group(); lp.position.set(x, 2.55, -1.6); scene.add(lp);
  rod(lp, V(0, 0.35, 0), V(0, 0.12, 0), 0.01, 0x2b2f3a, 0.005);
  const bulb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), flat(0xfff3b0)), 0.014); lp.add(bulb);
  const cap = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.1, 14, 1, true), flat(0x2b2f3a, { side: THREE.DoubleSide })), 0.01); cap.position.y = 0.1; lp.add(cap);
  const gl = disc(scene, 0.9, glowMat(0xffd98a, 0.22), x, 2.4, -1.96);
}
// percha para la jaula (clavo en el poste izquierdo)
const HOOK = V(-1.72, 2.12, -0.7);
block(scene, 0x8a5a2e, -2.12, -1.98, 0, 2.3, -0.63, -0.77, 0.014); block(scene, 0x7a4b2a, -2.12, -1.66, 2.08, 2.16, -0.66, -0.74, 0.012);
// vías y vagoneta con carbón
plane2(scene, 0x5d4f40, 30, 0.7, 0, 0.004, 0.95);
function plane2(p, col, w, h, x, y, z) { return k.plane(p, col, w, h, x, y, z, true); }
for (const zz of [0.72, 1.18]) { const r = new THREE.Mesh(new THREE.BoxGeometry(30, 0.04, 0.05), flat(0x9aa0a8)); r.position.set(0, 0.05, zz); scene.add(r); }
for (let i = -20; i < 20; i++) block(scene, 0x6b4a2a, i * 0.7 - 0.08, i * 0.7 + 0.08, 0, 0.04, 1.35, 0.55, 0.008);
const cart = new THREE.Group(); cart.position.set(-5.2, 0.1, 0.95); scene.add(cart);
block(cart, 0x6a737e, -0.55, 0.55, 0.12, 0.62, 0.32, -0.32, 0.016);
for (const [x, y, r] of [[-0.3, 0.68, 0.16], [0, 0.74, 0.2], [0.3, 0.68, 0.15], [0.12, 0.82, 0.12]]) ell(cart, 0x23202a, r, r * 0.8, r, x, y, 0, 0.012);
for (const x of [-0.35, 0.35]) k.wheel(cart, x, 0.06, 0.33, 0.1);
const COAL1 = V(0.0, 0.5, -0.75), COAL2 = V(3.75, 0.5, -0.75);
for (const C of [COAL1, COAL2]) { const sd = C.x < 1 ? 1 : -1; ell(scene, 0x2b2830, 0.45, 0.55, 0.35, C.x, C.y, C.z, 0.02); ell(scene, 0x34303a, 0.3, 0.28, 0.25, C.x - 0.35 * sd, 0.25, C.z + 0.15, 0.016); ell(scene, 0x24222a, 0.25, 0.35, 0.25, C.x + 0.3 * sd, 0.75, C.z - 0.15, 0.016);
  for (const [dx, dy] of [[-0.2, 0.85], [0.15, 0.55], [0.25, 0.95]]) { const g = k.glyph('✦', '#cfd8ff', 0.1); g.material.depthTest = true; g.position.set(C.x + dx, dy, C.z + 0.36); g.visible = true; glints.push(g); } }
// pedazos de carbón que saltan al picar
const chunks = Array.from({ length: 10 }, (_, i) => { const m = ell(scene, 0x23202a, 0.05, 0.04, 0.045, 0, 0, 0, 0.008); m.visible = false; m.userData = { vx: ((i * 7) % 5 - 2) * 0.35, vy: 1 + (i % 3) * 0.4 }; return m; });
// el gas (monóxido): nubecitas verdosas, translúcidas, que salen del fondo y se van juntando arriba
const gas = Array.from({ length: 30 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17 + (i % 3) * 0.04, 16, 12), new THREE.MeshBasicMaterial({ color: 0xc4d69a, transparent: true, opacity: 0, depthWrite: false })); m.renderOrder = 4; scene.add(m); m.userData = { off: i / 30, y: 1.7 + ((i * 0.37) % 1) * 1.2, z: -1.4 + ((i * 0.61) % 1) * 1.9, sp: 0.07 + (i % 4) * 0.012 }; return m; });

// =====================================================================================
// AFUERA (x = 40): boca de la mina al sol
// =====================================================================================
gradPlane(60, 22, OX, 6, -10, [[0, '#4fa6e6'], [0.55, '#bfe6f7'], [1, '#fdf3d6']]);
hills(scene, OX, -8.5, [[-6, 4.2, 0xa9d3a2], [1, 5, 0x97c88f], [7, 4.4, 0xa9d3a2]]);
surface(scene, tex.grass({}, 14, 10), 44, 30, OX, 0.001, 0, true);
{ const path = surface(scene, tex.cobble({ base: '#c9b48f', line: '#a89170', rows: 6, cols: 5 }, 12, 2), 30, 1.4, OX, 0.004, 0.95, true); }
for (const zz of [0.72, 1.18]) { const r = new THREE.Mesh(new THREE.BoxGeometry(12, 0.04, 0.05), flat(0x9aa0a8)); r.position.set(OX - 6, 0.05, zz); scene.add(r); }
k.cloud(OX - 3, 6.2, -9, 1.1); k.cloud(OX + 2.5, 7.1, -9, 0.9); k.cloud(OX + 6, 5.8, -9, 1); k.cloud(OX - 6.5, 7.4, -9, 0.8);
k.birds([[OX, 5.8, 0], [OX, 6.5, 6]], -7);
k.tree(OX + 3.6, -3.4, { h: 2.6, leaf: 0x6dbb58 }); k.tree(OX + 5.2, -2.6, { pine: true, leaf: 0x3f8f5a }); k.tree(OX - 6.2, -3.2, { pine: true, leaf: 0x4a9a62 });
// la loma con la boca de la mina (marco de madera, oscuro adentro)
k.poly(scene, [[-9, 0], [-8, 2.6], [-5.5, 3.9], [-2.6, 4.2], [-0.6, 3.2], [0.6, 1.4], [1.2, 0]], 0x9a8a72, 0.06).position.set(OX, 0, -2.6);
k.poly(scene, [[-8.2, 2.5], [-5.5, 3.8], [-2.6, 4.1], [-0.65, 3.15], [-0.9, 2.9], [-2.7, 3.7], [-5.4, 3.4], [-8, 2.2]], 0x6fae5a, 0.04).position.set(OX, 0, -2.58);
{ const r = rng(21); for (let i = 0; i < 26; i++) { const x = -7.5 + r() * 7.6, ymax = x < -2.6 ? lerp(2.4, 3.7, (x + 8) / 5.4) : lerp(3.7, 0.6, (x + 2.6) / 3.2), y = 0.3 + r() * Math.max(ymax - 0.6, 0.2);
  if (x > -3.9 && x < -1.3 && y < 2.6) continue; if (i % 2) continue; const s = 0.5 + r() * 0.6; const ln = k.plane(scene, 0x7d6e5a, s, 0.035, OX + x, y, -2.57); ln.rotation.z = 0.15 * (r() - 0.5); } }
{ const portal = picture(scene, 1.7, 2.2, OX - 2.6, 1.1, -2.55, (g, W, H) => { g.fillStyle = '#1a1214'; g.fillRect(0, 0, W, H); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(70,50,40,0.6)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
  block(scene, 0x8a5a2e, OX - 3.6, OX - 3.4, 0, 2.35, -2.4, -2.6, 0.016); block(scene, 0x8a5a2e, OX - 1.8, OX - 1.6, 0, 2.35, -2.4, -2.6, 0.016); block(scene, 0x7a4b2a, OX - 3.8, OX - 1.4, 2.2, 2.45, -2.38, -2.62, 0.016);
  const s = k.sign('MINA Nº 3', 0.9, 0.3, { bg: '#ffd23a' }); s.position.set(OX - 2.6, 2.75, -2.36); scene.add(s); }
// castillete (torre de la mina) al fondo
{ const tw = new THREE.Group(); tw.position.set(OX + 2.4, 0, -5); scene.add(tw);
  for (const sd of [-1, 1]) k.stroke(tw, [[sd * 0.9, 0], [sd * 0.25, 4.2]], 0.1, false, 0);
  for (let i = 0; i < 4; i++) { const y0 = i * 1.05, y1 = y0 + 1.05, w0 = lerp(0.9, 0.25, y0 / 4.2), w1 = lerp(0.9, 0.25, y1 / 4.2); k.stroke(tw, [[-w0, y0], [w1, y1]], 0.05, false, 0); k.stroke(tw, [[w0, y0], [-w1, y1]], 0.05, false, 0); k.stroke(tw, [[-w1, y1], [w1, y1]], 0.06, false, 0); }
  const wh = k.wheel(tw, 0, 4.35, 0.02, 0.45); tw.userData.wh = wh; scene.userData.towerWheel = wh; }
// barril donde apoyan la jaula
const barrel = new THREE.Group(); barrel.position.set(OX + 0.55, 0, 0.35); scene.add(barrel);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.8, 22), flat(0x9a6638)), 0.016); b.position.y = 0.4; b.castShadow = true; barrel.add(b);
  for (const y of [0.15, 0.65]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.018, 6, 28), INK); r.rotation.x = PI / 2; r.position.y = y; barrel.add(r); } }
const BARREL_TOP = V(OX + 0.55, 0.8, 0.35);

// =====================================================================================
// EXPLICACIÓN (x = 80): canario grande en rayos X; mesa con vaso y balde
// =====================================================================================
surface(scene, tex.tiles({ base: '#d9ecf2', line: '#a9cbd8', n: 6, seed: 2 }, 10, 3), 30, 10, EX, 5, -2.2);
surface(scene, tex.planks({ base: '#c08a54', line: '#8f5f33', seed: 9 }, 8, 6), 30, 20, EX, 0.001, 0, true);
k.plane(scene, 0x4f8fc8, 30, 0.12, EX, 1.2, -2.18);
picture(scene, 1.3, 1.0, EX - 2.2, 2.5, -2.17, (g, W, H) => { g.fillStyle = '#2f5a48'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8a5a2e'; g.lineWidth = 22; g.strokeRect(0, 0, W, H); g.strokeStyle = '#f4f1e8'; g.lineWidth = 7; g.beginPath(); g.ellipse(W * 0.35, H * 0.5, 40, 55, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(W * 0.62, H * 0.5, 40, 55, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(W * 0.48, H * 0.15); g.lineTo(W * 0.48, H * 0.4); g.stroke(); });
// pie del canario grande
block(scene, 0x7a4b2a, EX - 0.9, EX - 0.8, 0, 1.0, 0.05, -0.05, 0.012); block(scene, 0x8a5a2e, EX - 1.35, EX - 0.35, 1.0, 1.06, 0.06, -0.06, 0.012);
// mesa
block(scene, 0x8a5a2e, EX + 0.7, EX + 4.2, 0.85, 0.95, 0.35, -0.55, 0.016);
for (const x of [EX + 0.8, EX + 4.1]) block(scene, 0x7a4b2a, x - 0.05, x + 0.05, 0, 0.85, 0.3, 0.2, 0.012);
const TABLE = 0.95;
// vaso y balde de agua
const GLASS = V(EX + 3.05, TABLE, 0), BUCKET = V(EX + 3.85, TABLE, 0);
const glassWater = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.2, 18), new THREE.MeshBasicMaterial({ color: 0x8fd3f5 })); glassWater.position.set(GLASS.x, TABLE + 0.11, 0); scene.add(glassWater);
{ const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.09, 0.27, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); gl.position.set(GLASS.x, TABLE + 0.135, 0); scene.add(gl); outlined(gl, 0.008); }
const bucketWater = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 24), new THREE.MeshBasicMaterial({ color: 0x8fd3f5 })); bucketWater.position.set(BUCKET.x, TABLE + 0.33, 0); scene.add(bucketWater);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.23, 0.38, 24, 1, true), flat(0x9aa0a8, { side: THREE.DoubleSide })), 0.014); b.position.set(BUCKET.x, TABLE + 0.19, 0); scene.add(b);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(0.23, 24), flat(0x7d8590)); bot.rotation.x = -PI / 2; bot.position.set(BUCKET.x, TABLE + 0.005, 0); scene.add(bot);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.012, 6, 20, PI), INK); handle.position.set(BUCKET.x, TABLE + 0.38, 0); handle.rotation.y = 0.4; scene.add(handle); }
// gotero con la gota de tinta
const dropper = new THREE.Group(); scene.add(dropper);
rod(dropper, V(0, 0, 0), V(0, 0.22, 0), 0.025, 0xcfeaf7, 0.008); { const bulb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), flat(0x2b2f3a)), 0.01); bulb.position.y = 0.26; bulb.scale.y = 1.3; dropper.add(bulb); }
const inkDrop = ell(scene, 0x4a2a8a, 0.025, 0.035, 0.025, 0, 0, 0, 0.006);
const inkCloud = ell(scene, basic(0x6a3ab0), 0.05, 0.03, 0.05, 0, 0, 0, 0); inkCloud.material.transparent = true;

// =====================================================================================
// 1986 (x = 120): el detector electrónico
// =====================================================================================
surface(scene, tex.bricks({ base: '#c9b08a', mortar: '#a08a68', rows: 9, cols: 4 }, 10, 3), 30, 10, NX, 5, -2.0);
surface(scene, tex.tiles({ base: '#8f99a5', line: '#6c7682', n: 3 }, 12, 8), 30, 20, NX, 0.001, 0, true);
k.plane(scene, 0x2b2f3a, 30, 0.07, NX, 0.035, -1.99);
picture(scene, 0.9, 1.15, NX - 2.0, 2.3, -1.98, (g, W, H) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, H); g.fillStyle = '#e0302a'; g.fillRect(20, 20, W - 40, 60); g.fillStyle = '#ffffff'; g.font = '800 44px Montserrat'; g.textAlign = 'center'; g.fillText('PELIGRO', W / 2, 66); g.fillStyle = '#1e1428'; g.font = '800 120px Montserrat'; g.fillText('CO', W / 2, 220); g.font = '600 28px Montserrat'; g.fillText('MONÓXIDO', W / 2, 270); });
// estante con la jaula jubilada
block(scene, 0x8a5a2e, NX + 1.0, NX + 2.4, 1.18, 1.26, -1.3, -1.95, 0.014);
block(scene, 0x8a5a2e, NX - 0.9, NX + 0.9, 0.85, 0.95, 0.3, -0.6, 0.014); block(scene, 0x7a4b2a, NX - 0.85, NX - 0.75, 0, 0.85, 0.25, 0.15, 0.01); block(scene, 0x7a4b2a, NX + 0.75, NX + 0.85, 0, 0.85, 0.25, 0.15, 0.01);
const detector = new THREE.Group(); scene.add(detector);
block(detector, 0xffd23a, -0.13, 0.13, -0.2, 0.2, 0.06, -0.06, 0.012);
const screen = picture(detector, 0.2, 0.13, 0, 0.07, 0.065, (g, W, H) => { g.fillStyle = '#1e2a20'; g.fillRect(0, 0, W, H); g.fillStyle = '#7dff9a'; g.font = '800 70px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CO  0', W / 2, H / 2 + 4); }, 256);
for (const [x, col] of [[-0.06, 0x59c36a], [0.06, 0xe0302a]]) disc(detector, 0.025, col, x, -0.1, 0.065);
const detGlow = disc(detector, 0.16, glowMat(0x7dff9a, 0.25), 0, 0.07, 0.07);

// ---------- personajes ----------
const miner = makeToon({ shirt: 0x3b6fb0, hair: 0x2b2118, detail: ['belt', 'buttons'] }); scene.add(miner.root); helmet(miner, 0xffc21a);
const boss = makeToon({ shirt: 0x9a2f3f, hair: 0x6b4a2a, mustache: true, detail: ['belt', 'badge', 'collar'], trim: 0xf4f1e8 }); scene.add(boss.root); helmet(boss, 0xf4f1e8, false);
const mate = makeToon({ shirt: 0x3b6fb0, hair: 0xc98a3a, detail: ['belt'] }); scene.add(mate.root); helmet(mate, 0xffc21a);
const modern = makeToon({ shirt: 0xf08a24, hair: 0x23262d, detail: ['stripes', 'belt'] }); scene.add(modern.root); helmet(modern, 0xf4f1e8);
const pickM = pickaxe(), pickMate = pickaxe();
const canary = makeCanary(1), cage = makeCage();
const bigBird = makeCanary(5.2);
const smallCage = makeCage(); const tinyBird = makeCanary(1);         // el de la explicación (sobre la mesa)
const oldCage = makeCage(); const oldBird = makeCanary(1);             // 1986: jubilado en el estante
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(5);

// ---------- signos ----------
const qBoss = k.glyph('?', '#ffd23a', 0.5), bangM = k.glyph('!', '#ffd23a', 0.55), bangMate = k.glyph('!', '#ffd23a', 0.5), qMiner = k.glyph('?', '#ffd23a', 0.45);
const bangBird = k.glyph('!', '#ffd23a', 0.12), dizzyStars = [0, 1, 2].map(() => k.glyph('✦', '#fff1a8', 0.07));
const o2 = Array.from({ length: 3 }, () => k.glyph('O2', '#bff4ff', 0.055));
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.12));
const ha = [0, 1, 2].map(() => k.glyph('JA', '#ffd23a', 0.24));
const airDots = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false })); m.renderOrder = 9; m.visible = false; scene.add(m); return m; });
const gasDots = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xa8c47a, transparent: true, opacity: 0.7, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const speed = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// posar
// =====================================================================================
const T = { a: V(0, 0, 0), b: V(0, 0, 0), c: V(0, 0, 0), hm: V(0, 0, 0), hb: V(0, 0, 0), hmate: V(0, 0, 0), hand: V(0, 0, 0), path: [] };
const MX = 0.85, BX = 1.95, KX = 2.9;            // dónde pica el minero, dónde se para el capataz, dónde pica el compañero
const inMine = t => t < c[9] - 0.05;
const outside = t => (t >= c[9] - 0.05 && t < c[11]) || t >= c[14] - 0.05;
const birdMood = t => t < canT ? (t < salvarT && t > burlaT ? 'surprised' : 'happy') : t < FALL ? 'worried' : t < REV ? 'out' : 'happy';

/** Dónde está la jaula: en la mano del minero, colgada, o sobre el barril. */
function cageWhere(t, out) {
  if (t < cuelgaT + 0.5) { miner.hand(1, out); out.y -= 0.62; return out; }                      // la lleva en la mano (la manija arriba)
  if (t < GRAB) return out.copy(HOOK).setY(HOOK.y - cage.hookY);
  if (t < c[9] - 0.05) { miner.hand(1, out); out.y -= 0.62; return out; }
  if (t < c[14] - 0.05) return out.copy(BARREL_TOP);
  miner.hand(1, out); out.y -= 0.62; return out;
}

function poseMiner(t) {
  let p;
  pickM.visible = false;
  if (t < c[2]) {                                          // entra con la jaula en alto
    const x = lerp(-1.2, -0.55, prog(t, -0.5, 2.2));
    p = { x, face: lerp(0.6, 0.25, prog(t, 0, 2)), walk: win(t, -0.5, 2.0, 0.3), phase: x / 0.9, look: t < olorT - 1.2 ? V(x + 0.6, 1.55, 1.4) : V(x, 1.5, 6),
      handR: V(x + 0.7, 1.45 + 0.03 * Math.sin(t * 3), 0.5), wR: 1, ...moodAt(t, [[0, 'happy'], [matarT, 'neutral'], [veiaT + 0.3, 'surprised'], [olorT + 0.2, 'neutral']]),
      squash: breathe(t) };
    if (t > veiaT && t < c[2]) { p.tilt = 0.12 * Math.sin(t * 5); }                       // olfatea: no huele nada
  } else if (t < cuelgaT) {
    p = { x: -0.55, face: 0.3, look: T.hb.clone().setZ(1), handR: V(-0.05, 1.5, 0.45), wR: 1, ...moodAt(t, [[0, 'neutral'], [burlaT + 0.3, 'sly']]), squash: breathe(t) };
  } else if (t < sigueT) {                                  // cuelga la jaula
    const x = lerp(-0.55, -1.25, prog(t, cuelgaT, cuelgaT + 0.5));
    p = { x, face: lerp(0.3, -0.5, prog(t, cuelgaT, cuelgaT + 0.4)), handR: V(HOOK.x + 0.02, lerp(1.5, HOOK.y + 0.02, prog(t, cuelgaT, cuelgaT + 0.5)), HOOK.z + 0.1), wR: win(t, cuelgaT - 0.1, cuelgaT + 0.9, 0.2), look: HOOK.clone().setZ(1), mood: 'happy', squash: breathe(t) };
    if (t > cuelgaT + 0.9) Object.assign(p, { x: lerp(-1.25, MX, prog(t, cuelgaT + 0.9, sigueT)), face: lerp(-0.5, -0.55, prog(t, cuelgaT + 0.9, sigueT)) });
  } else if (t < RUN) {                                     // pica carbón (sin darse cuenta del gas)
    const sw = Math.sin((t - sigueT) * 7.5), hit = Math.pow(Math.max(0, sw), 0.6);
    const stop = prog(t, FALL + 0.15, FALL + 0.4);
    p = { x: MX, face: lerp(-0.55, -0.2, stop), lean: 0.1 * hit * (1 - stop), look: stop > 0.5 ? cage.g.position.clone().setY(1.75).setZ(1) : t > nadieT && t < toserT ? V(MX - 0.3, 1.5, 4) : V(COAL1.x, 0.9, 2.5),
      handR: V(MX - 0.22, 0.8 + 0.3 * (1 - hit), 0.38), wR: 1 - stop, handL: V(MX - 0.12, 0.75 + 0.22 * (1 - hit), 0.36), wL: 1 - stop,
      ...moodAt(t, [[0, 'effort'], [nadieT, 'happy'], [toserT, 'effort'], [FALL + 0.15, 'surprised']]), squash: breathe(t) * settle(t, FALL + 0.2, 0.12), y: hop(t, FALL + 0.15, 0.16) };
    pickM.visible = stop < 0.98;
    if (pickM.visible) { miner.pose(alive({ blink: blinkAt(t, 0), ...p }, t, 0)); miner.hand(1, T.hand); pickM.position.copy(T.hand); pickM.rotation.set(0, 0, 0.35 + 1.0 * hit); pickM.position.y -= 0.05;
      if (stop > 0.02) { pickM.position.y = lerp(pickM.position.y, 0.05, stop); pickM.rotation.z = lerp(pickM.rotation.z, 1.5, stop); } }
  } else if (t < c[9] - 0.05) {                            // corre a buscar la jaula y sale
    if (t < GRAB) p = { ...go(t, RUN, GRAB, MX, HOOK.x + 0.45, 0.7), mood: 'worried' };
    else if (t < GRAB + 0.35) p = { x: HOOK.x + 0.45, face: -1.2, handR: HOOK.clone().setY(HOOK.y - 0.02), wR: 1, mood: 'worried', look: HOOK.clone() };
    else p = { ...go(t, GRAB + 0.35, c[9] + 0.3, HOOK.x + 0.45, -5.0, 0.75), mood: 'worried', handR: null };
    if (t > GRAB + 0.35) { p.handR = V(p.x - 0.35, 1.45, 0.35); p.wR = 1; }
  } else if (t < c[11]) {                                   // afuera: apoya la jaula, la cierra, abre el oxígeno
    const ox = OX - 0.2;
    if (t < c[9] + 1.4) p = { ...go(t, c[9] - 0.05, c[9] + 1.4, OX - 2.6, ox, 0.72), mood: "worried", handR: V(lerp(OX - 2.6, ox, lin(t, c[9] - 0.05, c[9] + 1.4)) + 0.4, 1.45, 0.35), wR: 1 };
    else {
      const doorK = win(t, cierrT - 0.25, cierrT + 0.6, 0.15), valK = win(t, abrenT - 0.2, oxiT + 0.5, 0.15);
      p = { x: ox, face: 0.75, look: t > pocoT ? V(BARREL_TOP.x, 1.3, 2) : V(BARREL_TOP.x, 1.1, 0.6), lean: 0.12 * Math.max(doorK, valK),
        handR: doorK > 0 ? V(BARREL_TOP.x - 0.06, 1.05, 0.6) : V(BARREL_TOP.x + 0.15, 1.42, 0.35), wR: Math.max(doorK, valK),
        ...moodAt(t, [[0, 'worried'], [REV + 0.2, 'surprised'], [REV + 0.6, 'happy']]), y: hop(t, REV + 0.6, 0.16), squash: breathe(t) * settle(t, REV + 1, 0.12) };
      if (t > REV + 0.6) { p.handL = V(ox - 0.35, 1.9, 0.2); p.wL = 1; }
    }
  } else if (t >= c[12] - 0.05 && t < c[13] - 0.05) {        // explicación: el minero al lado del canario (tamaño)
    const x = EX + 2.35;
    p = { x, z: -0.75, face: -0.3, look: t < comoT ? V(EX + 1.6, 1.1, 0.5) : V(GLASS.x, 1.1, 1), mood: t > pegaT - 0.1 && t < comoT ? 'surprised' : 'neutral', squash: breathe(t), y: hop(t, pegaT, 0.1) };
  } else if (t >= c[14] - 0.05) {                            // remate: con la jaula en alto, al sol
    const x = OX - 0.35;
    p = { x, face: 0.25, look: t < pajFT ? V(x + 0.45, 1.75, 1.2) : V(x, 1.5, 6), handR: V(x + 0.4, 1.66 + 0.03 * Math.sin(t * 3), 0.42), wR: 1, mood: 'happy', y: hop(t, pajFT, 0.12), squash: breathe(t) * settle(t, pajFT + 0.4, 0.1) };
  } else { miner.root.visible = false; return; }
  miner.root.visible = true;
  if (p.handL === undefined && !p.walk) { p.handL = talk(t, p.x, p.z || 0, -1); p.wL = 0.6; }
  miner.pose(alive({ blink: blinkAt(t, 0), ...p }, t, 0)); miner.head.getWorldPosition(T.hm);
}

function poseBoss(t) {
  let p;
  if (t >= c[2] - 0.6 && t < c[9] - 0.05) {
    if (t < c[2] + 0.5) p = { ...go(t, c[2] - 0.6, c[2] + 0.5, 4.2, BX), mood: 'happy' };
    else if (t < RUN) {
      const laugh = win(t, rieT - 0.1, cuelgaT + 0.6, 0.2);
      p = { x: BX, face: -0.4, look: t < cuelgaT ? (t < salvarT ? V(-0.2, 1.5, 3) : V(0.6, 1.5, 6)) : V(-0.5, 1.4, 2), squash: breathe(t, 2) * (1 + 0.04 * laugh * Math.sin(t * 22)),
        handL: V(BX - 0.33, 1.25 + 0.05 * Math.sin(t * 9), 0.42), wL: back(lin(t, rieT, rieT + 0.3)) * (1 - prog(t, salvarT + 0.4, salvarT + 0.7)),
        handR: V(BX + 0.15, 0.92, 0.3), wR: laugh, ...moodAt(t, [[0, 'happy'], [burlaT, 'sly'], [cuelgaT + 0.6, 'happy'], [nadieT, 'neutral'], [FALL + 0.2, 'surprised']]), y: hop(t, FALL + 0.2, 0.2) };
      if (t > picaT - 0.2 && t < toserT + 0.3) { p.handR = V(BX + 0.17, 1.45, 0.42); p.wR = win(t, picaT - 0.2, toserT + 0.3, 0.2); p.tilt = -0.15; }   // bosteza tranquilo
    } else p = { ...go(t, RUN + 0.1, RUN + 0.1 + (BX + 6) / 4, BX, -6, 0.75), z: 0.55, mood: 'worried' };
  } else if (t >= c[9] - 0.05 && t < c[11]) {
    const bx = OX + 1.45;
    if (t < c[10] + 0.6) { boss.root.visible = false; return; }
    if (false) p = {};
    else p = { x: bx, z: -0.5, face: -0.6, look: t > REV ? V(OX + 0.2, 1.5, 3) : BARREL_TOP.clone().setY(1.1), handL: V(bx - 0.2, 1.33, 0.35), wL: (t < REV ? 1 : 0) * prog(t, c[9] + 1.3, c[9] + 1.6),
      ...moodAt(t, [[0, 'worried'], [REV + 0.2, 'surprised'], [REV + 0.7, 'happy']]), y: hop(t, REV + 0.7, 0.14), squash: breathe(t, 2) };
  } else if (t >= c[14] - 0.05) {
    const bx = OX + 0.8;
    p = { x: bx, face: -0.5, look: V(OX - 0.1, 1.6, 2), mood: 'happy', lean: 0.06 * Math.sin((t - finalT) * 9) * win(t, finalT, finalT + 1.4, 0.2), squash: breathe(t, 2) };
  } else { boss.root.visible = false; return; }
  boss.root.visible = true;
  if (p.handL === undefined && !p.walk) { p.handL = talk(t, p.x, p.z || 0, -1, 2); p.wL = 0.5; }
  boss.pose(alive({ blink: blinkAt(t, 0.7), ...p }, t, 2)); boss.head.getWorldPosition(T.hb);
}

function poseMate(t) {
  let p; pickMate.visible = false;
  if (t < c[9] - 0.05) {
    const X = KX;
    if (t < RUN) {
      const sw = Math.sin(t * 6.8 + 1), hit = Math.pow(Math.max(0, sw), 0.6), stop = prog(t, FALL + 0.25, FALL + 0.45), laughK = win(t, rieT, cuelgaT + 0.5, 0.2);
      p = { x: X, face: lerp(0.55, -0.3, stop), lean: 0.1 * hit * (1 - stop), look: stop > 0.5 ? V(-1.5, 1.6, 1) : laughK > 0.3 ? V(BX, 1.5, 2) : V(COAL2.x, 0.9, 2.5),
        handR: V(X + 0.22, 0.8 + 0.3 * (1 - hit), 0.38), wR: (1 - stop) * (1 - laughK), handL: V(X + 0.12, 0.75 + 0.22 * (1 - hit), 0.36), wL: (1 - stop) * (1 - laughK),
        ...moodAt(t, [[0, 'effort'], [rieT, 'happy'], [cuelgaT + 0.5, 'effort'], [FALL + 0.25, 'surprised']]), y: hop(t, FALL + 0.25, 0.15), squash: breathe(t, 3) };
      pickMate.visible = stop < 0.98;
      if (pickMate.visible) { mate.pose(alive({ blink: blinkAt(t, 1.3), ...p }, t, 3)); mate.hand(1, T.hand); pickMate.position.copy(T.hand); pickMate.position.y -= 0.05; pickMate.rotation.set(0, 0, -(0.35 + 1.0 * hit * (1 - laughK)));
        if (stop > 0.02) { pickMate.position.y = lerp(pickMate.position.y, 0.05, stop); pickMate.rotation.z = lerp(pickMate.rotation.z, -1.5, stop); } }
    } else p = { ...go(t, RUN + 0.6, RUN + 0.6 + (X + 6) / 4, X, -6, 0.78), z: -0.6, mood: 'worried' };
  } else if (t < c[11]) {
    const mx = OX + 2.35;
    if (t < c[10] + 0.6) { mate.root.visible = false; pickMate.visible = false; return; }
    if (false) p = {};
    else p = { x: mx, z: -0.5, face: -0.7, look: BARREL_TOP.clone().setY(1.2), ...moodAt(t, [[0, 'worried'], [REV + 0.3, 'happy']]), y: hop(t, REV + 0.5, 0.14), squash: breathe(t, 3),
      handR: t > REV + 0.5 ? V(mx + 0.3, 1.9, 0.2) : V(mx + 0.25, 0.95, 0.3), wR: t > REV + 0.5 ? 1 : 0 };
  } else { mate.root.visible = false; return; }
  mate.root.visible = true;
  mate.pose(alive({ blink: blinkAt(t, 1.3), ...p }, t, 3)); mate.head.getWorldPosition(T.hmate);
}

function poseModern(t) {
  modern.root.visible = t >= c[13] - 0.05 && t < c[14] - 0.05; detector.visible = modern.root.visible;
  if (!modern.root.visible) return;
  const show = back(lin(t, milT - 0.3, milT + 0.1));
  const p = { x: NX - 0.1, face: 0.2, look: t < gobT ? V(NX - 0.1, 1.5, 6) : V(NX + 0.35, 1.3, 1.5), handR: V(NX + 0.3, lerp(1.05, 1.45, show), 0.45), wR: 1, mood: 'happy', y: hop(t, detT, 0.1), squash: breathe(t) };
  p.handL = talk(t, p.x, 0, -1, 4); p.wL = 0.6;
  modern.pose(alive({ blink: blinkAt(t, 0.3), ...p }, t, 4));
  modern.hand(1, detector.position); detector.position.y += 0.18; detector.position.z += 0.05; detector.rotation.set(-0.1, -0.2, 0.05 * Math.sin(t * 3));
  detGlow.material.opacity = 0.18 + 0.12 * Math.sin(t * 8);
}

function poseBirds(t) {
  // canario de la historia + su jaula
  const showC = inMine(t) || outside(t);
  cage.g.visible = canary.root.visible = showC;
  if (showC) {
    cageWhere(t, T.a);
    const swing = t < cuelgaT + 0.5 ? 0.05 * Math.sin(t * 3) : t < GRAB ? 0.03 * Math.sin(t * 1.6) : t < c[9] - 0.05 ? 0.12 * Math.sin(t * 9) : t < c[14] ? 0 : 0.05 * Math.sin(t * 3);
    cage.pose({ x: T.a.x, y: T.a.y, z: T.a.z, swing, doorClosed: t >= c[9] - 0.05 && t < c[11] ? prog(t, cierrT - 0.1, cierrT + 0.35) : 0, valveK: t < c[11] ? prog(t, abrenT, abrenT + 0.4) : 0 });
    cage.g.updateMatrixWorld(true);
    const perch = cage.g.localToWorld(T.b.set(0, cage.perchY, 0));
    const fall = t < FALL ? 0 : t < REV ? back(lin(t, FALL, FALL + 0.3)) * 1 : 1 - prog(t, REV, REV + 0.9);
    const sway = t < canT + 0.3 ? 0 : t < FALL ? prog(t, canT + 0.3, tambT + 0.3) * (0.4 + 0.6 * prog(t, tambT, FALL)) : 0;
    canary.pose({ t, x: perch.x, y: perch.y, z: perch.z + 0.01, ry: t < c[6] ? 0.15 * Math.sin(t * 0.9) : 0, sway, fall: Math.min(fall, 1), mood: birdMood(t),
      look: t < canT && t > c[2] && t < c[3] ? T.hb : null, hopK: t < c[1] ? 0.6 : t < c[3] ? capT + 0.2 : t >= c[14] ? pajFT : REV + 0.9, flap: Math.max(win(t, REV + 0.8, REV + 1.6, 0.15), win(t, pajFT, pajFT + 0.8, 0.15)) * 0.6, kk: 0.4, dizzy: t > canT && t < FALL ? prog(t, canT, tambT) : 0 });
    canary.headPos(T.c);
    k.glyphAt(bangBird, T.c, 0.07, 0.09, popIn(t, canT - 0.1, tambT + 0.2), 0.15 * Math.sin(t * 8));
    dizzyStars.forEach((m, i) => { const a = t * 5 + i * 2.1; k.glyphAt(m, T.c, 0.07 * Math.cos(a), 0.07 + 0.02 * Math.sin(a), popIn(t, tambT - 0.2, FALL + 0.1), a); });
    // oxígeno que entra a la jaula
    cage.tank.getWorldPosition(T.b);
    o2.forEach((m, i) => { const u = ((t - abrenT) * 0.8 + i / 3) % 1; k.glyphAt(m, T.c.set(T.b.x + 0.2 - 0.05 * u, T.b.y - 0.05 - 0.25 * u, T.b.z + 0.1), 0.06 * (i - 1), 0, (t >= c[9] && t < c[11] ? win(t, abrenT + 0.2, REV + 1, 0.2) : 0) * Math.sin(PI * u), 0); });
    sparks.forEach((m, i) => { const kk = (t >= c[9] && t < c[11] ? popIn(t, REV + 0.7, c[11] + 0.2) : 0) + (t >= c[14] ? popIn(t, pajFT, END + 2) : 0); canary.headPos(T.c);
      k.glyphAt(m, T.c, [-0.2, 0.22, -0.16, 0.2, -0.05, 0.08][i], [0.05, 0.08, -0.12, -0.1, 0.2, 0.18][i] - 0.02, Math.max(kk * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)), 0), t * 1.5 + i); });
  } else { bangBird.visible = false; dizzyStars.forEach(m => { m.visible = false; }); o2.forEach(m => { m.visible = false; }); sparks.forEach(m => { m.visible = false; }); }

  // canario grande en rayos X
  const showBig = t >= c[11] - 0.05 && t < c[12] + 0.6;
  bigBird.root.visible = showBig; airDots.forEach(m => { m.visible = false; });
  if (showBig) {
    const xray = prog(t, trucoT - 0.1, trucoT + 0.4);
    bigBird.pose({ t, x: EX - 0.85, y: 1.07, z: 0.05, ry: 0.0, mood: t < pulmT ? 'happy' : 'neutral', xray, kk: 1.2, look: V(EX - 0.6, 2, 6) });
    bigBird.lungs.forEach((l, i) => { l.scale.setScalar(1 + 0.12 * Math.sin(t * 6) + 0.25 * win(t, pulmT - 0.1, inhT, 0.15)); });
    bigBird.sacs.forEach((s, i) => { s.scale.setScalar(1 + 0.2 * Math.sin(t * 6 + (i < 3 ? 0 : PI))); });
    if (xray > 0.9) { bigBird.airPath(T.path); airDots.forEach((m, i) => { const u = ((t - trucoT) * 0.3 + i / 14) % 1; m.visible = u >= 0; pathLerp(m.position, T.path, u); }); }
  }
  // canario chico en la mesa (tamaño contra el minero) y los puntitos de gas que les llegan
  const showTiny = t >= c[12] - 0.05 && t < c[13] - 0.05;
  smallCage.g.visible = tinyBird.root.visible = showTiny; gasDots.forEach(m => { m.visible = false; });
  if (showTiny) {
    smallCage.pose({ x: EX + 1.6, y: TABLE, z: 0.05 });
    tinyBird.pose({ t, x: EX + 1.6, y: TABLE + smallCage.perchY, z: 0.06, mood: t > pegaT - 0.1 && t < comoT ? 'worried' : 'neutral', dizzy: win(t, pegaT - 0.1, comoT + 0.3, 0.2), sway: 0.25 * win(t, pegaT - 0.1, comoT + 0.2, 0.2), kk: 2, look: V(EX + 1.6, 1.4, 4) });
    if (t < comoT + 0.3) gasDots.forEach((m, i) => { const u = ((t - c[12]) * 0.6 + i / 10) % 1, toBird = i % 2 === 0; const tx = toBird ? EX + 1.6 : EX + 2.35, ty = toBird ? TABLE + 0.3 : 1.95;
      m.visible = true; m.position.set(lerp(EX + 4.5, tx, u), lerp(2.3, ty, u) + 0.05 * Math.sin(t * 5 + i), 0.3); m.material.opacity = 0.65 * Math.sin(PI * u); });
  }
  // canario jubilado de 1986
  const show86 = t >= c[13] - 0.05 && t < c[14] - 0.05;
  oldCage.g.visible = oldBird.root.visible = show86;
  if (show86) { oldCage.pose({ x: NX + 1.25, y: 1.26, z: -1.6 }); oldBird.pose({ t, x: NX + 1.25, y: 1.26 + oldCage.perchY, z: -1.59, mood: 'happy', hopK: detT, flap: win(t, detT, detT + 0.8, 0.15) * 0.5, kk: 3 }); }
}

/** Punto a la fracción u de una polilínea. */
function pathLerp(out, pts, u) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = pts[i].distanceTo(pts[i - 1]); L.push(l); tot += l; }
  let d = clamp01(u) * tot, j = 0; while (j < L.length - 1 && d > L[j]) { d -= L[j]; j++; }
  return out.lerpVectors(pts[j], pts[j + 1], L[j] ? Math.min(d / L[j], 1) : 0);
}

function poseMine(t) {
  // gas: tenue desde el cuadro 0 (allá al fondo) y cada vez más, hasta llenar el techo
  const G = t < c[4] ? 0.45 : lerp(0.45, 1, prog(t, c[4], c[6]));
  const reach = lerp(0.62, 1, prog(t, c[4] - 0.5, c[6]));
  gas.forEach((m, i) => {
    const d = m.userData, u = (t * d.sp + d.off) % 1;
    m.visible = inMine(t) && t < c[9] - 0.05;
    m.position.set(3.9 - 7.8 * reach * u, d.y + 0.15 * Math.sin(t * 0.8 + i) - 0.3 * u * reach, d.z);
    m.scale.setScalar(0.6 + 0.45 * u);
    m.material.opacity = 0.42 * G * Math.sin(PI * Math.min(u * 1.15, 1));
  });
  glints.forEach((m, i) => { m.visible = inMine(t); const s = 0.6 + 0.4 * Math.sin(t * 4 + i * 1.7); m.scale.setScalar(Math.max(s, 0.01)); m.rotation.z = t + i; });
  // pedazos de carbón al picar
  chunks.forEach((m, i) => { const per = 0.84, ph = ((t - sigueT - 0.2 - i * 0.09) % per + per) % per, on = t > sigueT + 0.2 && t < FALL && ph < 0.5; m.visible = on;
    if (on) { const src = i % 2 ? COAL2.x - 0.4 : COAL1.x + 0.4; m.position.set(src + m.userData.vx * ph, 0.95 + m.userData.vy * ph - 4.9 * ph * ph, 0.4 + 0.4 * ph); m.rotation.set(ph * 9, ph * 7, 0); } });
  // herramientas que caen y nubes de polvo al salir corriendo
  puffA(t, RUN, MX, 0.1, -1); puffB(t, RUN + 0.1, KX, 0.1, -1);
  const running = t > RUN + 0.1 && t < c[9] - 0.1;
  speed.forEach((m, i) => { m.visible = running; if (!running) return; m.position.set(T.hm.x + 0.5 + 0.14 * ((i * 3) % 5) + 0.2 * Math.sin(t * 40 + i), 0.45 + i * 0.25, 0.2); m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); });
  puffC(t, c[9], OX - 2.6, 0.3, 1);
  // tinta
  inkDrop.visible = inkCloud.visible = dropper.visible = t >= c[12] - 0.05 && t < c[13] - 0.05;
  if (dropper.visible) {
    const overBucket = t > notaT + 0.2, X = overBucket ? BUCKET.x : GLASS.x, dropT = overBucket ? baldeT - 0.1 : gotaT + 0.05;
    dropper.position.set(lerp(GLASS.x, BUCKET.x, prog(t, notaT + 0.2, baldeT - 0.3)), 1.75 + 0.03 * Math.sin(t * 4), 0); dropper.rotation.z = 0.06 * Math.sin(t * 3);
    const u = lin(t, dropT, dropT + 0.35), topY = overBucket ? TABLE + 0.34 : TABLE + 0.22;
    inkDrop.visible = u > 0 && u < 1; inkDrop.position.set(X, lerp(1.72, topY, u * u), 0.02);
    const g1 = prog(t, gotaT + 0.35, notaT + 0.3), g2 = prog(t, baldeT + 0.25, niT + 0.4);
    glassWater.material.color.set(0x8fd3f5).lerp(new THREE.Color(0x5a2a9a), 0.85 * g1);
    bucketWater.material.color.set(0x8fd3f5).lerp(new THREE.Color(0x5a2a9a), 0.07 * g2);
    inkCloud.visible = t > baldeT + 0.25 && t < c[13] - 0.05; const cl = prog(t, baldeT + 0.25, niT + 0.5);
    inkCloud.position.set(BUCKET.x, TABLE + 0.345, 0); inkCloud.scale.set(0.05 + 0.15 * cl, 0.004, 0.05 + 0.15 * cl); inkCloud.material.opacity = 0.5 * (1 - cl);
  }
  if (scene.userData.towerWheel) scene.userData.towerWheel.rotation.z = -t * 1.5;
}

// ---------- cámara ----------
const CX = -0.2;
k.shots([
  // primer segundo (PAUTAS §9): la toma arranca en t<0, así que en el cuadro 0 la cámara ya viene viajando a toda velocidad
  { t: -0.7, pos: [-2.3, 1.95, 6.4], look: [-1.1, 1.45, 0] },                              // minero con la jaula en alto, el gas tenue atrás
  { t: jaulaT - 0.1, pos: [-0.5, 1.5, 3.6], look: [-0.5, 1.4, 0.4], glide: true },     // la jaula
  { t: pajT - 0.1, pos: [0.08, 1.15, 1.55], look: [0.08, 1.1, 0.5] },                  // el pajarito
  { t: salvT - 0.15, pos: [-0.7, 1.6, 3.3], look: [-0.7, 1.55, 0] },                      // minero contento
  { t: c[1] - 0.05, pos: [2.6, 1.9, 4.4], look: [3.3, 1.85, -1.6] },         // el fondo del túnel: gas
  { t: veiaT - 0.15, pos: [-0.2, 1.75, 5.0], look: [-0.2, 1.7, -1] },
  { t: olorT - 0.4, pos: [-0.4, 1.65, 2.6], look: [-0.4, 1.6, 0] },                       // olfatea: nada
  { t: c[2] - 0.05, pos: [1.15, 1.5, 6.6], look: [1.15, 1.4, 0] },                           // entra el capataz
  { t: burlaT - 0.2, pos: [BX - 0.1, 1.6, 3.5], look: [BX - 0.1, 1.55, 0] },                         // la burla
  { t: c[3], pos: [-1.0, 1.55, 4.8], look: [-1.0, 1.5, -0.3] },                            // cuelga la jaula
  { t: vetaT - 0.1, pos: [-1.45, 1.6, 2.8], look: [-1.5, 1.55, -0.3] },
  { t: sigueT - 0.1, pos: [0.45, 1.35, 4.0], look: [0.45, 1.2, -0.3] },                     // pica
  { t: c[4], pos: [1.5, 1.8, 7.4], look: [1.5, 1.75, 0] },                                 // el gas avanza por el techo
  { t: gasT - 0.2, pos: [1.85, 2.0, 7.6], look: [1.85, 1.95, -1], glide: true },
  { t: juntT, pos: [1.2, 1.75, 6.8], look: [1.2, 1.7, 0] },
  { t: c[5], pos: [MX - 0.1, 1.55, 3.0], look: [MX - 0.1, 1.45, 0] },                              // nadie se da cuenta
  { t: picaT - 0.1, pos: [BX, 1.65, 2.9], look: [BX, 1.55, 0] },                         // el capataz bosteza
  { t: at('ni', picaT) - 0.1, pos: [KX + 0.1, 1.5, 3.2], look: [KX + 0.1, 1.4, 0] },                 // el compañero
  { t: c[6], pos: [HOOK.x, 1.85, 1.6], look: [HOOK.x, 1.75, -0.7] },                       // el canario
  { t: tambT - 0.15, pos: [HOOK.x, 1.76, 0.45], look: [HOOK.x, 1.72, -0.7] },              // se tambalea
  { t: c[7] + 0.2, pos: [HOOK.x, 1.72, 0.65], look: [HOOK.x, 1.66, -0.7] },               // se cae
  { t: caeT + 0.25, pos: [MX + 0.1, 1.6, 3.0], look: [MX + 0.1, 1.5, 0] },                           // el minero se da vuelta
  { t: c[8], pos: [1.1, 1.6, 6.6], look: [1.1, 1.5, 0] },                                  // ¡afuera!
  { t: herrT - 0.1, pos: [0.9, 1.5, 7.0], look: [0.9, 1.4, 0], glide: true },
  { t: c[9] - 0.05, pos: [-3.4, 1.5, 6.4], look: [-3.6, 1.4, 0], glide: true },
  { t: c[9], pos: [OX - 0.7, 1.6, 7.6], look: [OX - 0.7, 1.5, 0], cut: true },             // salen al sol
  { t: cierrT - 0.25, pos: [BARREL_TOP.x, 1.12, 1.6], look: [BARREL_TOP.x, 1.06, 0.35] },   // cierran la jaula
  { t: abrenT - 0.2, pos: [BARREL_TOP.x + 0.1, 1.2, 1.6], look: [BARREL_TOP.x + 0.08, 1.15, 0.35] },   // abren el oxígeno
  { t: c[10], pos: [BARREL_TOP.x, 1.12, 1.45], look: [BARREL_TOP.x, 1.02, 0.35] },        // el canario, acostado
  { t: vuelveT - 0.15, pos: [BARREL_TOP.x - 0.05, 1.22, 2.0], look: [BARREL_TOP.x - 0.05, 1.1, 0.35], glide: true },
  { t: pararT, pos: [OX + 0.6, 1.55, 5.6], look: [OX + 0.6, 1.4, 0] },                     // festejan
  { t: c[11], pos: [EX - 0.85, 1.6, 4.2], look: [EX - 0.85, 1.6, 0], cut: true },        // rayos X
  { t: pulmT - 0.1, pos: [EX - 0.85, 1.55, 2.8], look: [EX - 0.85, 1.55, 0] },
  { t: exhT - 0.1, pos: [EX - 0.8, 1.55, 3.7], look: [EX - 0.8, 1.55, 0] },
  { t: c[12], pos: [EX + 1.9, 1.45, 4.0], look: [EX + 1.9, 1.35, 0] },                     // chiquito contra el minero
  { t: pegaT - 0.1, pos: [EX + 1.6, 1.3, 1.5], look: [EX + 1.6, 1.2, 0] },                 // le pega antes
  { t: comoT - 0.1, pos: [EX + 3.45, 1.45, 3.7], look: [EX + 3.45, 1.3, 0] },                // vaso y balde
  { t: vasoT - 0.1, pos: [GLASS.x + 0.15, 1.3, 1.6], look: [GLASS.x + 0.15, 1.15, 0] },
  { t: baldeT - 0.25, pos: [BUCKET.x, 1.5, 1.9], look: [BUCKET.x, 1.25, 0] },
  { t: c[13], pos: [NX + 0.3, 1.55, 5.0], look: [NX + 0.3, 1.45, 0], cut: true },          // 1986
  { t: milT - 0.1, pos: [NX + 0.05, 1.5, 3.4], look: [NX + 0.05, 1.45, 0] },
  { t: gobT - 0.1, pos: [NX + 0.15, 1.5, 2.7], look: [NX + 0.15, 1.45, 0.3] },              // la pantalla
  { t: detT, pos: [NX + 0.55, 1.5, 4.8], look: [NX + 0.55, 1.45, -0.6] },                      // el canario jubilado
  { t: c[14], pos: [OX + 0.15, 1.55, 4.9], look: [OX + 0.15, 1.5, 0], cut: true },         // remate (como el cuadro 0, al sol)
  { t: pajFT - 0.1, pos: [OX + 0.15, 1.6, 4.1], look: [OX + 0.15, 1.55, 0] },
  { t: VOZ, pos: [OX + 0.3, 1.25, 5.4], look: [OX + 0.3, 1.45, 0] },                       // cartel de compartir (las caras quedan abajo)
]);

// ---------- carteles ----------
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: 'SU ALARMA:\nUN PÁJARO', big: true, off: [540, 330], from: 2.5, to: c[1] - 0.15 }), 80);   // nada superpuesto antes de 2,5 s (PAUTAS §9)
tag({ text: 'Monóxido de carbono', at: () => T.c.set(3.4, 1.9, -1.4), off: [-170, 300], from: matarT, to: c[2] - 0.1 });
tag({ text: 'Capataz', at: () => T.hb, off: [-220, -320], from: capT + 0.2, to: burlaT });
tag({ text: 'Carbón', at: () => T.c.set(COAL1.x, 0.9, 0.5), off: [-60, 330], from: vetaT - 0.05, to: c[4] - 0.2 });
tag({ text: '¡AFUERA!', big: true, off: [540, 380], from: todosT - 0.1, to: c[9] - 0.1 });
tag({ text: 'Oxígeno', at: () => cage.tank.getWorldPosition(T.c), off: [200, -230], from: abrenT, to: c[10] });
tag({ text: 'Pulmones', at: () => bigBird.lungs[1].getWorldPosition(T.c), off: [260, -260], from: pulmT - 0.05, to: c[12] - 0.2 });
tag({ text: 'Canario', at: () => T.c.set(EX + 1.6, TABLE + 0.2, 0.2), off: [-180, 280], from: chiqT - 0.1, to: comoT - 0.15 });
tag({ text: 'Canario', at: () => T.c.set(GLASS.x, TABLE + 0.15, 0), off: [-170, 260], from: vasoT, to: c[13] - 0.1 });
tag({ text: 'Persona', at: () => T.c.set(BUCKET.x, TABLE + 0.25, 0), off: [170, 280], from: baldeT, to: c[13] - 0.1 });
multi(tag({ text: 'GRAN BRETAÑA\n1986', big: true, off: [540, 360], from: bretT - 0.1, to: detT + 0.3 }), 80);
tag({ text: 'Detector electrónico', at: () => detector.position, off: [200, 300], from: detT - 0.1, to: c[14] - 0.1 });
multi(tag({ text: 'MANDÁSELO A ALGUIEN\nQUE SIEMPRE\nAVISA PRIMERO', big: true, off: [540, 380], from: VOZ + 0.05, to: END + 1 }), 70);

// ---------- sonidos ----------
sfx(0.1, 'thud', 0.35);                               // (el 'pop' de 0,05 era del cartel inicial, que ahora entra a los 2,5 s con su propio pop)
sfx(capT + 0.3, 'pop', 0.5);
for (let i = 0; i < 4; i++) sfx(sigueT + 0.2 + 0.84 * i, 'clang', 0.35);
sfx(c[4] + 0.2, 'hiss', 0.35);
sfx(yT, 'riser_to', 0.9); sfx(FALL + 0.25, 'thud', 0.55); sfx(caeT, 'boom', 0.45);
sfx(RUN - 0.25, 'thud', 0.6); sfx(RUN, 'whoosh', 0.8);
sfx(cierrT, 'tap', 0.7); sfx(abrenT + 0.1, 'hiss', 0.5);
sfx(REV + 0.5, 'riser_to', 0.6); sfx(REV + 0.6, 'pop', 0.8);
sfx(gotaT + 0.4, 'splash', 0.35); sfx(baldeT + 0.25, 'splash', 0.3);
sfx(milT, 'boom', 0.35); sfx(detT, 'tap', 0.6);
sfx(VOZ + 0.05, 'pop', 0.6);

// ---------- cuadro ----------
k.follow(t => t < c[9] ? T.hm : t < c[11] ? BARREL_TOP : t < c[13] ? V(EX + 1.5, 1.4, 0) : t < c[14] ? V(NX, 1.4, 0) : T.hm);
k.run(t => {
  poseMate(t); poseBoss(t); poseMiner(t); poseModern(t); poseBirds(t); poseMine(t);
  if (t > c[2] - 0.6 && t < c[9]) poseBoss(t);                     // segunda pasada: ya sabe dónde está la cabeza del minero
  k.glyphAt(qBoss, T.hb, -0.48, 0.4, t < c[9] ? popIn(t, burlaT, cuelgaT + 0.2) : 0, 0.12 * Math.sin(t * 6));
  ha.forEach((m, i) => { const u = ((t - rieT) * 1.4 + i / 3) % 1; k.glyphAt(m, T.hb, [-0.3, 0.3, 0.0][i], 0.5 + 0.3 * u, (t > rieT && t < cuelgaT + 0.5 ? Math.sin(PI * u) : 0), 0.2 * Math.sin(t * 5 + i)); });
  k.glyphAt(qMiner, T.hm, 0.45, 0.45, t < c[2] ? popIn(t, veiaT + 0.2, c[2] - 0.1) : 0, 0.12 * Math.sin(t * 6));
  k.glyphAt(bangM, T.hm, 0.5, 0.42, t < c[9] ? popIn(t, FALL + 0.2, RUN + 0.2) : 0, 0.1 * Math.sin(t * 7));
  k.glyphAt(bangMate, T.hmate, 0.48, 0.4, t < c[9] ? popIn(t, FALL + 0.3, RUN + 0.2) : 0, 0.1 * Math.sin(t * 7));
});
