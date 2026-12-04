// Episodio (misterios): Percy Fawcett y la ciudad perdida de Z. En 1925 entra en la selva de Brasil con su hijo
// Jack y Raleigh Rimell, manda su última carta ("no temas ningún fracaso") y desaparecen; expediciones de búsqueda,
// los huesos de 1951, las teorías y los pueblos antiguos que encontraron los arqueólogos en el alto Xingu.
// Decorados lado a lado en x:
//   0 OFICINA (mapas, la Z)   40 RÍO (canoa al atardecer)   80 SELVA (gancho y la marcha)   120 CAMPAMENTO (noche, carta)
//   160 BÚSQUEDA (expedición que se pierde en la niebla)   200 LABORATORIO (huesos, 1951)   240 TEORÍAS (niebla)
//   280 EXCAVACIÓN (claro + vista de arriba con plazas y caminos)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('fawcett', { sky: [[0, '#10163a'], [0.42, '#2c2a5e'], [0.76, '#74406a'], [1, '#d97a58']], light: { ambient: 1.5, sun: 1.5 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xffdcc4);
const OX = 0, RX = 40, JX = 80, CX = 120, BX = 160, LB = 200, TX = 240, DX = 280;

// ---------------- tiempos ----------------
const T = {
  explorador: at('explorador'), ciudad0: at('ciudad'), nunca0: at('nunca'),
  percy: c[1] + 0.05, mapas: c[1] + 0.7, brasil: c[2] + 0.2, bolivia: at('hijo', c[1]), mapasR: at('mapas', c[3]),
  convencido: at('convencido', c[2]), ciudad2: at('ciudad', c[2]), antigua: at('antigua', c[2]), zeta: at('zeta', c[2]),
  hijo: at('hijo', c[3]), amigo: at('amigo', c[3]), raleigh: at('raleigh', c[3]),
  internan: at('internan', c[4]), mato: at('mato', c[4]), xingu: at('xingu', c[4]),
  mayo: at('mayo', c[5]), carta: at('carta', c[5]), dice: at('dice', c[5]), temas: at('temas', c[5]), fracaso: at('fracaso', c[5]),
  silencio: at('silencio', c[6]), nunca6: at('nunca', c[6]),
  trece: at('trece', c[7]), buscarlos: at('buscarlos', c[7]), algunos: at('algunos', c[7]), tampoco: at('tampoco', c[7]),
  huesos: at('huesos', c[8]), pero: at('pero', c[8]), analisis: at('analisis', c[8]), noSon: at('son', c[8]),
  atacaron: at('atacaron', c[9]), otros: at('otros', c[9]), hambre: at('hambre', c[9]), enfermos: at('enfermos', c[9]), nunca9: at('nunca', c[9]),
  zona: at('zona', c[10]), arqueologos: at('arqueologos', c[10]), pueblos: at('pueblos', c[10]), plazas: at('plazas', c[10]), caminos: at('caminos', c[10]),
  equivocado: at('ciudad', c[11]), empieza: at('empieza', c[6]),
};
const VOZ6 = at('pero', c[6]), VOZ10 = at('y', c[10]);              // donde arranca la voz tras el silencio del impacto
const VANISH = T.silencio + 0.2;                       // el campamento queda vacío (la cámara está en el fuego)
const FOG9 = [T.nunca9 - 0.1, c[10] - 0.1];            // la niebla que se los lleva en las teorías

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) {
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
}
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };
const flames = [];
function flame(parent, s = 1, { light = 0, glow = 1 } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const gl = glowMesh(0xffa050, 1.5 * s * glow, 0.55); gl.position.set(0, 0.08 * s, 0.03); g.add(gl);
  const fo = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.075 * s, 0.26 * s, 10), basic(0xff7a22)), 0.012 * s); fo.position.y = 0.13 * s; g.add(fo);
  const fi = new THREE.Mesh(new THREE.ConeGeometry(0.042 * s, 0.16 * s, 10), basic(0xffe48a)); fi.position.set(0, 0.1 * s, 0.035 * s); g.add(fi);
  let pl = null; if (light) { pl = new THREE.PointLight(0xffb060, light, 7, 1.3); pl.position.set(0, 0.35, 0.5); g.add(pl); }
  const f = { g, gl, fo, fi, pl, base: light, k: flames.length * 1.37, s, dim: 1 }; flames.push(f); return f;
}
function paper(w, h, paint, px = 512) { const t = canvasTex(px, Math.round(px * h / w), paint); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true })); }
const hand = s => `italic 700 ${s}px Georgia, "Times New Roman", serif`;
function parchment(g, W, H, seed = 4) {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#efdfb6'; g.fillRect(8, 8, W - 16, H - 16);
  g.fillStyle = 'rgba(160,120,60,0.14)'; const r = rng(seed); for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(r() * W, r() * H, 6 + r() * 26, 0, 7); g.fill(); }
}
function pointsCloud(n, color, size, op = 0.9) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: glowTex, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.frustumCulled = false; scene.add(m); return m;
}
const col = (hex, kk) => new THREE.Color(hex).multiplyScalar(kk);
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0), hv = V(0, 0, 0), Yup = V(0, 1, 0);
/** Ubica un cilindro de largo 1 (eje y) entre dos puntos. */
function between(m, a, b) { tmp3.copy(b).sub(a); const d = tmp3.length() || 1e-4; m.position.copy(a).addScaledVector(tmp3, 0.5); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(Yup, tmp3.multiplyScalar(1 / d)); }

// =====================================================================================
// PIEZAS DE SELVA
// =====================================================================================
const updaters = [];
const sways = [];
function bigTree(x, z, s = 1, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const r = rng(seed);
  const bark = flat([0x5a3a2a, 0x4e3626, 0x634232][seed % 3]);
  const tr = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13 * s, 0.24 * s, 4.4 * s, 10), bark), 0.02); tr.position.y = 2.2 * s; g.add(tr);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + r(); const ro = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.11 * s, 0.75 * s, 6), bark), 0.012); ro.position.set(Math.cos(a) * 0.2 * s, 0.24 * s, Math.sin(a) * 0.2 * s); ro.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); g.add(ro); }
  const leaves = [0x24563a, 0x2e6a44, 0x1f4a34, 0x37784a];
  const crown = new THREE.Group(); crown.position.y = 4.3 * s; g.add(crown);
  for (const [dx, dy, rr] of [[0, 0, 1.1], [-0.95, -0.35, 0.8], [0.95, -0.3, 0.85], [0.3, 0.62, 0.8], [-0.45, 0.5, 0.7]]) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(rr * s, 14, 10), flat(leaves[Math.floor(r() * 4)])), 0.024); m.scale.y = 0.78; m.position.set(dx * s, dy * s, (r() - 0.5) * 0.5 * s); crown.add(m); }
  sways.push(crown); return g;
}
function palm(x, z, h = 3.2, seed = 2) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const r = rng(seed);
  const m = flat(0x7a5a3a); let px = 0, py = 0; const bend = (r() - 0.5) * 0.7;
  for (let i = 0; i < 6; i++) { const a = bend * i / 6; const seg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, h / 6 + 0.03, 8), m), 0.012); seg.position.set(px + Math.sin(a) * h / 12, py + Math.cos(a) * h / 12, 0); seg.rotation.z = -a; g.add(seg); px += Math.sin(a) * h / 6; py += Math.cos(a) * h / 6; }
  const top = new THREE.Group(); top.position.set(px, py, 0); g.add(top);
  for (let i = 0; i < 8; i++) { const lf = new THREE.Group(); lf.rotation.y = i * PI / 4 + r() * 0.3; top.add(lf);
    const leaf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 6), flat(i % 2 ? 0x3f8a4a : 0x2f7040)), 0.014); leaf.scale.set(1.5, 0.07, 0.3); leaf.position.set(0.68, -0.2, 0); leaf.rotation.z = -0.5; lf.add(leaf); }
  sways.push(top); return g;
}
function bush(x, z, s = 1, color = 0x2f6a3a, seed = 3) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); const r = rng(seed);
  for (let i = 0; i < 7; i++) { const lf = new THREE.Group(); lf.rotation.y = (i / 7) * PI * 2 + r() * 0.4; g.add(lf);
    const leaf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), flat(i % 2 ? color : col(color, 1.25))), 0.012); leaf.scale.set(1.6, 0.13, 0.55); leaf.position.set(0.3, 0.3 + r() * 0.22, 0); leaf.rotation.z = 0.55 + r() * 0.3; lf.add(leaf); }
  sways.push(g); return g;
}
function liana(x, z, y0 = 5.5, len = 3.2, seed = 4) {
  const g = new THREE.Group(); g.position.set(x, y0, z); scene.add(g);
  const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(V(Math.sin(u * 3 + seed) * 0.15, -u * len, Math.cos(u * 2 + seed) * 0.08)); }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.028, 6, false), flat(0x3a5e2c)); tube.castShadow = true; g.add(tube);
  for (let i = 1; i <= 8; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), flat(i % 2 ? 0x3f8a45 : 0x4f9a50)); lf.scale.set(1.4, 0.25, 0.8); lf.position.copy(pts[i]).add(V(i % 2 ? 0.075 : -0.075, 0, 0.02)); lf.rotation.z = i % 2 ? -0.5 : 0.5; g.add(lf); }
  g.userData.k = seed; lianas.push(g); return g;
}
const lianas = [];
function vineArc(x0, x1, y, z, sag = 0.9) {
  const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(V(lerp(x0, x1, u), y - sag * 4 * u * (1 - u), z)); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.03, 6, false), flat(0x3a5e2c)); scene.add(m);
  for (let i = 1; i < 10; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), flat(0x468e48)); lf.scale.set(1.3, 0.25, 0.8); lf.position.copy(pts[i]).add(V(0, -0.06, 0.03)); scene.add(lf); }
}
/** Fondo pintado: capas de copas de árbol con bandas de niebla. */
function backdrop(cx, z, w, h, yc, levels = [0.35, 0.5, 0.65], seed = 1) {
  return picture(scene, w, h, cx, yc, z, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const cols = ['#3a3a68', '#29405a', '#1f3f3c'];
    levels.forEach((y0, j) => {
      g.fillStyle = cols[j]; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 6) g.lineTo(x, H * y0 - Math.abs(Math.sin(x * 0.011 + j * 2 + seed)) * H * 0.1 - Math.abs(Math.sin(x * 0.037 + j + seed)) * H * 0.05);
      g.lineTo(W, H); g.fill();
      // palmeras recortadas
      const r = rng(seed * 7 + j); for (let i = 0; i < 6; i++) { const px = r() * W, py = H * y0 - H * 0.12; g.strokeStyle = cols[j]; g.lineWidth = 6; g.beginPath(); g.moveTo(px, H * y0); g.lineTo(px + 6, py); g.stroke();
        for (let a = 0; a < 6; a++) { g.beginPath(); g.ellipse(px + 6 + Math.cos(a) * 26, py + Math.sin(a) * 6, 30, 6, a, 0, 7); g.fill(); } }
      g.fillStyle = 'rgba(200,170,220,0.16)'; g.fillRect(0, H * (y0 + 0.03), W, H * 0.07);
    });
  }, 1536);
}
const fogTex = canvasTex(64, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
const fogs = [];
function fogPlane(x, y, z, w, h, op = 0.4, color = 0xb6a8d6) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: fogTex, color, transparent: true, opacity: op, depthWrite: false }));
  m.position.set(x, y, z); scene.add(m); m.userData = { x0: x, k: fogs.length * 1.7, op }; fogs.push(m); return m;
}
/** Pared de niebla: transparente a la izquierda y espesa a la derecha (dir 1); soft = bordes a los dos lados. */
function fogWall(w, h, { soft = false, color = 0xa49ac4 } = {}) {
  const t = canvasTex(512, 256, (g, W, H) => {
    const r = rng(9);
    for (let i = 0; i < 260; i++) { const u = r(), x = u * W, y = H * (0.1 + 0.8 * r()); const a = soft ? Math.sin(PI * u) : Math.min(1, u * 2.4);
      const rad = 30 + r() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(255,255,255,${0.5 * a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    const gr = g.createLinearGradient(0, 0, W, 0);
    if (soft) { gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.96)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.96)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
    else { gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.42, 'rgba(255,255,255,0.97)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); }
    g.globalCompositeOperation = 'source-over'; g.fillStyle = gr;
    const vg = g.createLinearGradient(0, 0, 0, H); g.save(); g.fillRect(0, H * 0.06, W, H * 0.88); g.restore();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color, transparent: true, depthWrite: false }));
  scene.add(m); return m;
}
const parrots = [];
function parrot(cx, y, z, off, body = 0xd8352a, wing = 0x2f6ad8) {
  const g = new THREE.Group(); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.14, 6, 12), flat(body)), 0.012); b.rotation.z = PI / 2 - 0.3; g.add(b);
  const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), flat(body)), 0.012); hd.position.set(0.13, 0.07, 0); g.add(hd);
  const bk = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 8), flat(0xf2e6c8)), 0.006); bk.rotation.z = -PI / 2 - 0.5; bk.position.set(0.2, 0.05, 0); g.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.024, 12), basic(0xffffff)); e.position.set(0.15, 0.09, s * 0.072); if (s < 0) e.rotation.y = PI; g.add(e);
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), INK); p.position.set(0.157, 0.09, s * 0.075); if (s < 0) p.rotation.y = PI; g.add(p); }
  const tl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.32, 6), flat(wing)), 0.008); tl.rotation.z = PI / 2 + 0.25; tl.position.set(-0.25, -0.06, 0); g.add(tl);
  const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(0, 0.04, s * 0.05); g.add(w);
    const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 6), flat(wing)), 0.008); m.scale.set(0.75, 0.12, 1.25); m.position.z = s * 0.13; w.add(m);
    const y2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), flat(0xf2c02a)); y2.scale.set(0.7, 0.14, 1.1); y2.position.set(0.03, 0.012, s * 0.07); w.add(y2); w.userData.s = s; return w; });
  parrots.push({ g, wings, cx, y, z, off }); return g;
}
function monkey(x, y, z, k0 = 0) {
  const pivot = new THREE.Group(); pivot.position.set(x, y, z); scene.add(pivot);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 6), flat(0x3a5e2c)); rope.position.y = -0.75; pivot.add(rope);
  const mk = new THREE.Group(); mk.position.y = -1.5; pivot.add(mk); const fur = flat(0x6a4024), face = flat(0xe0b890);
  const body = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), fur), 0.014); body.scale.set(0.9, 1.2, 0.85); body.position.y = -0.36; mk.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), face); belly.scale.set(0.8, 1.1, 0.5); belly.position.set(0, -0.38, 0.1); mk.add(belly);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 6), fur); mk.add(arm); between(arm, V(0.09, -0.25, 0), V(0.0, 0.0, 0));
  const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 6), fur); mk.add(arm2);
  const hd = new THREE.Group(); hd.position.set(-0.04, -0.12, 0.05); mk.add(hd);
  hd.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), fur), 0.014));
  const fc = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), face); fc.scale.set(1.1, 0.95, 0.6); fc.position.set(0, -0.015, 0.07); hd.add(fc);
  for (const s of [-1, 1]) { const ear = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), face), 0.008); ear.scale.z = 0.5; ear.position.set(s * 0.115, 0.01, 0); hd.add(ear);
    const e = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), basic(0xffffff)); e.position.set(s * 0.035, 0.015, 0.124); hd.add(e);
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), INK); p.position.set(s * 0.035, 0.013, 0.127); hd.add(p); }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 4, 10, PI), INK); mouth.rotation.z = PI; mouth.position.set(0, -0.045, 0.123); hd.add(mouth);
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 6, 16, PI * 1.4), fur); tail.position.set(-0.12, -0.55, -0.02); mk.add(tail);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 6), fur); leg.position.set(s * 0.06, -0.56, 0.02); leg.rotation.z = s * 0.3; mk.add(leg); }
  updaters.push(t => { pivot.rotation.z = 0.32 * Math.sin(t * 1.6 + k0); pivot.rotation.x = 0.05 * Math.sin(t * 1.1 + k0);
    between(arm2, V(-0.1, -0.28, 0.02), V(-0.28 - 0.08 * Math.sin(t * 5 + k0), -0.12 + 0.12 * Math.sin(t * 5 + k0), 0.1)); hd.rotation.z = 0.15 * Math.sin(t * 2.3 + k0); tail.rotation.z = 0.3 * Math.sin(t * 2 + k0); });
  return pivot;
}
function fireflies(cx, n = 40, w = 10, z0 = -2.6, d = 4.2, seed = 1) {
  const p = pointsCloud(n, 0xe6ff8a, 0.11, 0.95), pos = p.geometry.attributes.position;
  const sd = Array.from({ length: n }, (_, i) => { const r = rng(seed * 100 + i); return [r(), r(), r(), r()]; });
  updaters.push(t => { for (let i = 0; i < n; i++) { const [a, b, cc, dd] = sd[i]; pos.setXYZ(i, cx + (a - 0.5) * w + 0.35 * Math.sin(t * (0.4 + b) + i), 0.3 + cc * 2.6 + 0.25 * Math.sin(t * (0.7 + dd) + i * 1.3), z0 + dd * d + 0.2 * Math.cos(t * 0.5 + i)); }
    pos.needsUpdate = true; p.material.opacity = 0.75 + 0.25 * Math.sin(t * 6); });
  return p;
}
/** Selva completa alrededor de cx: piso, sendero, fondo, árboles, palmeras, arbustos, lianas, niebla, loros, luciérnagas. */
function jungleSet(cx, seed, { front = [], monkeyAt = null, ground = '#2c5636', path = true, fog = 1, clearZ = -2.2 } = {}) {
  const r = rng(seed);
  surface(scene, tex.grass({ base: ground, blade: '#1e4128', light: '#3c7044', seed }, 12, 9), 44, 30, cx, 0.001, 0, true);
  if (path) surface(scene, tex.cobble({ base: '#6b5236', line: '#4a3826', rows: 3, cols: 9, seed }, 8, 1), 30, 1.5, cx, 0.004, 0.1, true);
  backdrop(cx, -15, 48, 13, 5.5, [0.36, 0.5, 0.64], seed);
  for (let i = 0; i < 10; i++) bigTree(cx - 12 + i * 2.6 + (r() - 0.5) * 1.2, clearZ - 1.2 - r() * 5, 0.9 + r() * 0.55, seed * 10 + i);
  for (let i = 0; i < 7; i++) palm(cx - 10 + i * 3.1 + r() * 1.2, clearZ - 0.3 - r() * 2.4, 2.6 + r() * 1.4, seed * 20 + i);
  for (let i = 0; i < 12; i++) bush(cx - 10 + i * 1.75 + r() * 0.6, clearZ + 0.5 - r() * 1.1, 0.9 + r() * 0.6, [0x2f6a3a, 0x356f2f, 0x24583a][i % 3], seed * 30 + i);
  for (let i = 0; i < 10; i++) liana(cx - 8 + i * 1.75 + r() * 0.6, clearZ - 0.1 - r() * 1.5, 5.4 + r() * 1.2, 2.0 + r() * 2.6, seed * 40 + i);
  vineArc(cx - 4.5, cx - 1.2, 5.0, clearZ - 0.4, 0.8); vineArc(cx + 0.8, cx + 4.6, 5.3, clearZ - 0.9, 1.0);
  for (const [x, z, s] of front) bush(cx + x, z, s, 0x1d4a2a, seed * 50 + Math.round(x * 10));
  fogPlane(cx, 1.0, clearZ - 0.6, 32, 2.4, 0.3 * fog); fogPlane(cx, 2.0, clearZ - 3.8, 36, 4, 0.42 * fog); fogPlane(cx, 3.0, -10, 44, 6, 0.5 * fog);
  parrot(cx, 4.2, clearZ - 1.0, seed * 3); parrot(cx, 3.6, clearZ - 2.0, seed * 3 + 8, 0x2fa04a, 0xd8352a);
  fireflies(cx, 44, 11, clearZ - 0.5, 4.6, seed);
  if (monkeyAt) monkey(cx + monkeyAt[0], monkeyAt[1], monkeyAt[2], seed);
}

// =====================================================================================
// PERSONAJES Y OBJETOS DE MANO
// =====================================================================================
const fawcett = makeToon({ shirt: 0xb09560, skin: 0xf2cfa8, hair: 0x8a8070, hat: { type: 'fedora', color: 0x6a5238, band: 0x2b2118 }, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xe9dcc0 }); scene.add(fawcett.root);
const jack = makeToon({ shirt: 0x6f9a5a, skin: 0xf6d6b6, hair: 0xc08a40, hat: { type: 'fedora', color: 0xcdb27a, band: 0x6a4a2a }, detail: ['collar', 'belt'], trim: 0xf0e6cf }); scene.add(jack.root);
const raleigh = makeToon({ shirt: 0x9a5f48, skin: 0xf4d0b0, hair: 0x3a2a1e, hat: { type: 'fedora', color: 0x4f5a3a, band: 0x2b2118 }, detail: ['buttons', 'belt'] }); scene.add(raleigh.root);
const lanterns = [];
function lantern(lightI = 0) {
  const g = new THREE.Group(); scene.add(g);
  block(g, 0x2b2f3a, -0.06, 0.06, -0.03, 0.0, 0.06, -0.06, 0.008);
  block(g, 0x2b2f3a, -0.066, 0.066, -0.25, -0.22, 0.066, -0.066, 0.008);
  const gl = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.19, 0.1), basic(0xffd98a)), 0.01); gl.position.y = -0.125; g.add(gl);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 12), INK); ring.position.y = 0.03; g.add(ring);
  const glow = glowMesh(0xffc070, 1.5, 0.6); glow.position.set(0, -0.12, 0.06); g.add(glow);
  let pl = null; if (lightI) { pl = new THREE.PointLight(0xffe2c0, lightI, 4, 1.6); pl.position.set(0, -0.1, 0.35); g.add(pl); }
  g.userData = { glow, pl, base: lightI, k: lanterns.length }; lanterns.push(g); return g;
}
const lanF = lantern(1.6);
/** Cuelga un farol de la mano (el aro arriba). */
function holdLantern(lan, toon, side) { toon.hand(side, lan.position); lan.position.y -= 0.03; lan.rotation.z = 0.08 * Math.sin(performance.now() * 0); lan.visible = true; }
const quill = new THREE.Group(); scene.add(quill);
{ const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), flat(0xf4f1e8)), 0.01); f.scale.set(0.3, 1.5, 0.15); f.position.y = 0.13; quill.add(f); block(quill, 0x23262d, -0.006, 0.006, -0.02, 0.06, 0.006, -0.006, 0.004); }
function fedora(color = 0x6a5238, band = 0x2b2118) {
  const g = new THREE.Group(); scene.add(g); const m = flat(color);
  const cyl = (rt, rb, h, y, mm = m, w = 0.02) => { const cc = outlined(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 28), mm), w); cc.position.y = y; g.add(cc); };
  cyl(0.37, 0.37, 0.03, 0); cyl(0.2, 0.235, 0.22, 0.12); cyl(0.241, 0.243, 0.055, 0.045, flat(band), 0.006); return g;
}
function pithHelmet(color = 0xe6dab4) {
  const g = new THREE.Group(); const m = flat(color);
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 12, 0, PI * 2, 0, PI / 2), flat(color, { side: THREE.DoubleSide })), 0.016); dome.scale.set(1, 0.88, 1.1); g.add(dome);
  const brim = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.03, 24), m), 0.012); brim.scale.z = 1.12; g.add(brim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.306, 0.306, 0.05, 24), flat(0x6a4a2a)); band.position.y = 0.03; g.add(band);
  const knob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), m), 0.006); knob.position.y = 0.265; g.add(knob);
  return g;
}

// =====================================================================================
// OFICINA (x = 0): mapas, globo terráqueo, lámpara; el mapa grande con la Z
// =====================================================================================
surface(scene, tex.planks({ base: '#6a4a32', line: '#3e2a1a', n: 7 }, 10, 7), 44, 30, OX, 0.001, 0, true);
surface(scene, tex.stripes({ a: '#3e5a4a', b: '#36503f', dot: '#2e4536' }, 18, 5), 40, 12, OX, 6, -1.8);
surface(scene, tex.planks({ base: '#5a3420', line: '#3a2010', n: 8 }, 40, 1), 40, 1.0, OX, 0.5, -1.79);
k.plane(scene, 0xd9a441, 40, 0.05, OX, 1.02, -1.78);
// alfombra
{ const rug = picture(scene, 2.6, 1.7, OX + 0.2, 0.004, 0.5, (g, W, H) => { g.fillStyle = '#7a2a2a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 10; g.strokeRect(16, 16, W - 32, H - 32);
  g.strokeStyle = '#3a1a2a'; g.lineWidth = 6; g.strokeRect(34, 34, W - 68, H - 68); g.fillStyle = '#d9a441'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(W / 2, H * 0.3 + i * 0); g.lineTo(W / 2 + 40, H / 2); g.lineTo(W / 2, H * 0.7); g.lineTo(W / 2 - 40, H / 2); g.closePath(); g.fill(); }
  for (const [x, y] of [[0.2, 0.5], [0.8, 0.5]]) { g.beginPath(); g.arc(W * x, H * y, 22, 0, 7); g.fill(); } }); rug.rotation.x = -PI / 2; }
windowPic(scene, 0.85, 1.15, OX - 1.05, 2.35, -1.77, { sky: '#3a2a5e', curtain: '#6a3a2a' });
// biblioteca
picture(scene, 1.2, 2.3, OX - 2.35, 1.95, -1.77, (g, W, H) => { g.fillStyle = '#4a2c1a'; g.fillRect(0, 0, W, H); const r = rng(9);
  for (let s = 0; s < 5; s++) { g.fillStyle = '#2e1a10'; g.fillRect(8, (s + 1) * H / 5 - 12, W - 16, 12);
    let x = 14; while (x < W - 24) { const bw = 14 + r() * 14, bh = H / 5 * (0.55 + r() * 0.3); g.fillStyle = ['#8f2433', '#3f6ea8', '#c9a24a', '#4f8f6b', '#e9dcc0', '#6a4a8a'][Math.floor(r() * 6)]; g.fillRect(x, (s + 1) * H / 5 - 12 - bh, bw, bh); x += bw + 2; } }
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); });
// diploma de la Royal Geographical Society
picture(scene, 0.5, 0.38, OX - 0.25, 2.55, -1.77, (g, W, H) => { g.fillStyle = '#d9a441'; g.fillRect(0, 0, W, H); g.fillStyle = '#f3ead2'; g.fillRect(16, 16, W - 32, H - 32);
  g.fillStyle = '#3a2410'; g.textAlign = 'center'; g.font = '800 26px Montserrat'; g.fillText('ROYAL', W / 2, H * 0.36); g.fillText('GEOGRAPHICAL', W / 2, H * 0.52); g.fillText('SOCIETY', W / 2, H * 0.68);
  g.fillStyle = '#b02a2a'; g.beginPath(); g.arc(W * 0.82, H * 0.8, 14, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); });
// el mapa grande
const MAPW = 1.8, MAPH = 1.3, MAPX = OX + 1.1, MAPY = 2.05;
function drawMap(g, W, H) {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#ead9b0'; g.fillRect(14, 14, W - 28, H - 28);
  const r = rng(8); g.fillStyle = 'rgba(150,110,60,0.12)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(r() * W, r() * H, 10 + r() * 40, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(120,90,60,0.35)'; g.lineWidth = 2; for (let x = 90; x < W; x += 120) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x, H - 14); g.stroke(); } for (let y = 90; y < H; y += 120) { g.beginPath(); g.moveTo(14, y); g.lineTo(W - 14, y); g.stroke(); }
  for (let i = 0; i < 260; i++) { const x = 40 + r() * (W - 80), y = 40 + r() * (H - 80); g.fillStyle = r() < 0.5 ? '#7f9a5a' : '#6a8a4a'; g.beginPath(); g.arc(x, y, 7 + r() * 7, 0, 7); g.fill(); }
  g.fillStyle = '#9a7a5a'; for (let i = 0; i < 6; i++) { const x = 60 + i * 40, y = H * 0.8 - (i % 2) * 20; g.beginPath(); g.moveTo(x - 26, y + 22); g.lineTo(x, y - 22); g.lineTo(x + 26, y + 22); g.fill(); }
  g.lineCap = 'round'; g.strokeStyle = '#3f6ea8'; g.lineWidth = 10;
  g.beginPath(); g.moveTo(W * 0.55, H - 20); g.bezierCurveTo(W * 0.62, H * 0.7, W * 0.5, H * 0.45, W * 0.66, H * 0.2); g.lineTo(W * 0.7, 20); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(W - 20, H * 0.72); g.bezierCurveTo(W * 0.86, H * 0.6, W * 0.78, H * 0.52, W * 0.6, H * 0.5); g.stroke();
  g.beginPath(); g.moveTo(W * 0.1, H * 0.15); g.bezierCurveTo(W * 0.2, H * 0.3, W * 0.15, H * 0.45, W * 0.25, H * 0.6); g.stroke();
  g.setLineDash([24, 16]); g.strokeStyle = '#b02a2a'; g.lineWidth = 8; g.beginPath(); g.moveTo(W * 0.34, 20); g.bezierCurveTo(W * 0.28, H * 0.35, W * 0.44, H * 0.55, W * 0.38, H - 20); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#3a2410'; g.textAlign = 'center'; g.font = '800 64px Montserrat'; g.fillText('BOLIVIA', W * 0.17, H * 0.42); g.fillText('BRASIL', W * 0.74, H * 0.38);
  g.font = hand(44); g.fillText('Mato Grosso', W * 0.62, H * 0.86);
  // rosa de los vientos
  const cx = W * 0.88, cy = H * 0.16; g.fillStyle = '#b02a2a'; g.beginPath(); g.moveTo(cx, cy - 60); g.lineTo(cx + 14, cy); g.lineTo(cx, cy + 60); g.lineTo(cx - 14, cy); g.fill();
  g.fillStyle = '#3a2410'; g.beginPath(); g.moveTo(cx - 60, cy); g.lineTo(cx, cy - 14); g.lineTo(cx + 60, cy); g.lineTo(cx, cy + 14); g.fill(); g.font = '800 30px Montserrat'; g.fillText('N', cx, cy - 66);
  g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
}
const wallMap = picture(scene, MAPW, MAPH, MAPX, MAPY, -1.76, drawMap, 1024);
for (const [dx, dy] of [[-0.85, 0.6], [0.85, 0.6], [-0.85, -0.6], [0.85, -0.6]]) { const p = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), flat(0xd63c3c)), 0.008); p.position.set(MAPX + dx, MAPY + dy, -1.73); scene.add(p); }
const ZX = MAPX + (0.72 - 0.5) * MAPW, ZY = MAPY - (0.6 - 0.5) * MAPH;
const zMark = paper(0.5, 0.5, (g, W, H) => { g.clearRect(0, 0, W, H); g.lineWidth = 16; g.strokeStyle = '#c8202f'; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.42, H * 0.38, -0.2, 0, 7); g.stroke();
  g.font = 'italic 800 300px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#1e1428'; g.strokeText('Z', W / 2, H / 2 + 10); g.fillStyle = '#c8202f'; g.fillText('Z', W / 2, H / 2 + 10); }, 512);
zMark.position.set(ZX, ZY, -1.72); scene.add(zMark);
const zGlow = glowMesh(0xff6a5a, 1.0, 0.5); zGlow.position.set(ZX, ZY, -1.725); scene.add(zGlow);
// mesa de dibujo con el mapa que va dibujando
const board = new THREE.Group(); board.position.set(OX - 0.6, 0.98, 0.22); board.rotation.x = -1.05; scene.add(board);
block(board, 0x8a5a33, -0.44, 0.44, -0.31, 0.31, 0, -0.04, 0.012);
for (const [x, z0] of [[-0.36, 0.05], [0.36, 0.05], [-0.36, 0.42], [0.36, 0.42]]) block(scene, 0x5a3420, OX - 0.6 + x - 0.03, OX - 0.6 + x + 0.03, 0, z0 > 0.2 ? 0.86 : 1.08, z0 + 0.03, z0 - 0.03, 0.01);
const bdCv = document.createElement('canvas'); bdCv.width = 512; bdCv.height = 356; const bdTex = new THREE.CanvasTexture(bdCv); bdTex.colorSpace = THREE.SRGBColorSpace; bdTex.anisotropy = 8;
const bdPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.556), new THREE.MeshBasicMaterial({ map: bdTex })); bdPaper.position.z = 0.005; board.add(bdPaper);
const riverPts = Array.from({ length: 40 }, (_, i) => { const u = i / 39; return [50 + u * 410, 70 + u * 220 + 40 * Math.sin(u * 7)]; });
let bdK = -1; const bdTip = [riverPts[0][0], riverPts[0][1]];
function drawBoard(kk) {
  if (Math.abs(kk - bdK) < 0.004) return; bdK = kk; const g = bdCv.getContext('2d'), W = 512, H = 356;
  parchment(g, W, H, 6); g.strokeStyle = 'rgba(120,90,60,0.35)'; g.lineWidth = 2; for (let x = 60; x < W; x += 70) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x, H - 10); g.stroke(); }
  for (let y = 50; y < H; y += 70) { g.beginPath(); g.moveTo(10, y); g.lineTo(W - 10, y); g.stroke(); }
  const r = rng(3); g.fillStyle = '#86a060'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(30 + r() * (W - 60), 30 + r() * (H - 60), 6 + r() * 5, 0, 7); g.fill(); }
  const n = Math.max(1, Math.floor(kk * (riverPts.length - 1)));
  g.strokeStyle = '#3f6ea8'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(...riverPts[0]); for (let i = 1; i <= n; i++) g.lineTo(...riverPts[i]); g.stroke();
  bdTip[0] = riverPts[n][0]; bdTip[1] = riverPts[n][1];
  g.setLineDash([14, 10]); g.strokeStyle = '#b02a2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(170, 14); g.bezierCurveTo(140, 120, 220, 220, 180, H - 14); g.stroke(); g.setLineDash([]);
  bdTex.needsUpdate = true;
}
drawBoard(0);
const boardTip = () => bdPaper.localToWorld(tmp.set(bdTip[0] / 512 * 0.8 - 0.4, 0.278 - bdTip[1] / 356 * 0.556, 0.01));
// mesita con lámpara de aceite y globo terráqueo
block(scene, 0x6a3a1e, OX - 1.55, OX - 0.95, 0, 0.72, -0.7, -1.2); block(scene, 0x8a5a33, OX - 1.6, OX - 0.9, 0.72, 0.77, -0.65, -1.25);
const oilLamp = new THREE.Group(); oilLamp.position.set(OX - 1.12, 0.77, -0.9); scene.add(oilLamp);
{ const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.1, 14), flat(0xc9a24a)), 0.01); base.position.y = 0.05; oilLamp.add(base);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.55 })); gl.scale.y = 1.4; gl.position.y = 0.2; oilLamp.add(gl);
  const f = flame(oilLamp, 0.5, { light: 2.2, glow: 2.6 }); f.g.position.y = 0.13; }
const globe = new THREE.Group(); globe.position.set(OX - 1.38, 0.77, -0.95); scene.add(globe);
{ block(globe, 0x5a3420, -0.07, 0.07, 0, 0.03, 0.07, -0.07, 0.008); const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6), flat(0xc9a24a)), 0.006); st.position.y = 0.08; globe.add(st);
  const gt = canvasTex(256, 128, (g, W, H) => { g.fillStyle = '#4a7ab0'; g.fillRect(0, 0, W, H); g.fillStyle = '#8fb060'; const r = rng(5); for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(r() * W, H * (0.2 + r() * 0.6), 14 + r() * 26, 10 + r() * 20, r() * 3, 0, 7); g.fill(); } });
  const sp = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 22, 16), new THREE.MeshToonMaterial({ map: gt })), 0.01); sp.position.y = 0.27; sp.rotation.z = 0.4; globe.add(sp); globe.userData.sp = sp;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.008, 6, 30, PI * 1.4), flat(0xc9a24a)); ring.position.y = 0.27; ring.rotation.set(0, PI / 2, 0.4); globe.add(ring); }
// baúl de viaje y casco colonial en el perchero
block(scene, 0x6a4024, OX + 1.85, OX + 2.55, 0, 0.5, -1.0, -1.45); block(scene, 0x3a2418, OX + 1.83, OX + 2.57, 0.5, 0.56, -0.98, -1.47);
for (const x of [1.98, 2.42]) block(scene, 0xc9a24a, OX + x - 0.03, OX + x + 0.03, 0, 0.57, -0.98, -1.47, 0.006);
block(scene, 0x5a3420, OX + 2.95, OX + 3.01, 0, 1.9, -1.2, -1.26, 0.01);
{ const ph = pithHelmet(); ph.position.set(OX + 2.98, 1.95, -1.23); scene.add(ph); }
// rollos de mapas en un canasto
{ const bk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.4, 14), flat(0x9a6a3a)), 0.014); bk.position.set(OX + 0.55, 0.2, -1.2); scene.add(bk);
  for (const [dx, dz, a] of [[-0.05, 0.03, 0.15], [0.05, -0.02, -0.12], [0.0, 0.05, 0.05]]) { const rl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 10), flat(0xead9b0)), 0.008); rl.position.set(OX + 0.55 + dx, 0.5, -1.2 + dz); rl.rotation.z = a; scene.add(rl); } }

// =====================================================================================
// RÍO (x = 40): agua al atardecer, orillas con selva, la canoa con los tres
// =====================================================================================
function waterTex(rx, ry) { const t = canvasTex(256, 256, (g, W) => { g.fillStyle = '#2c4a5a'; g.fillRect(0, 0, W, W); g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const x = (i * 97) % W, y = (i * 53) % W; g.strokeStyle = i % 3 ? '#3f6a78' : '#c9a0a0'; g.lineWidth = i % 3 ? 6 : 4; for (const dx of [-W, 0, W]) { g.beginPath(); g.moveTo(x + dx - 20, y); g.lineTo(x + dx + 20, y); g.stroke(); } } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; }
const water = waterTex(14, 10); surface(scene, water, 44, 30, RX, 0, 0, true);
// reflejo del sol en el agua
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 12), new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g, W, H) => { for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,190,120,${0.5 - i / 70})`; g.fillRect(W * (0.5 - (0.3 - i / 120)), i * H / 30, W * (0.6 - i / 60), 4); } }), transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(RX + 1.5, 0.01, -8); scene.add(m); }
surface(scene, tex.grass({ base: '#2c5636', blade: '#1e4128', light: '#3c7044', seed: 4 }, 12, 4), 44, 12, RX, 0.03, -9.5, true);
k.plane(scene, 0x3a2e22, 44, 0.3, RX, 0.06, -3.52);
backdrop(RX, -16, 48, 12, 5.2, [0.58, 0.68, 0.76], 2);
{ const sun = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), basic(0xffc07a)); sun.position.set(RX + 1.5, 3.4, -16.5); scene.add(sun); const sg = glowMesh(0xff9a5a, 9, 0.6); sg.position.set(RX + 1.5, 3.4, -16.4); scene.add(sg); }
{ const r = rng(41); for (let i = 0; i < 9; i++) bigTree(RX - 11 + i * 2.7 + r(), -5 - r() * 3, 0.95 + r() * 0.5, 400 + i);
  for (let i = 0; i < 6; i++) palm(RX - 8 + i * 3 + r(), -3.9 - r() * 0.8, 2.8 + r() * 1.2, 410 + i);
  for (let i = 0; i < 10; i++) bush(RX - 9 + i * 2 + r() * 0.5, -3.7, 1.0 + r() * 0.5, 0x2f6a3a, 420 + i);
  for (let i = 0; i < 6; i++) liana(RX - 6 + i * 2.3 + r(), -4.0 - r(), 5.6, 2.2 + r() * 2, 430 + i); }
fogPlane(RX, 0.5, -2.5, 40, 1.4, 0.3); fogPlane(RX, 1.6, -6, 40, 3, 0.4);
parrot(RX, 3.2, -2.5, 3); parrot(RX, 2.6, -3.2, 11, 0x2fa04a, 0xd8352a); parrot(RX, 3.8, -4.0, 6, 0xf2c02a, 0x2f6ad8);
monkey(RX + 1.9, 5.0, -3.9, 2);
fireflies(RX, 30, 10, -3.0, 2.5, 9);
// juncos en primer plano
for (const [x, z] of [[-2.6, 2.2], [-2.2, 2.6], [2.5, 2.3], [2.9, 1.9]]) { const g = new THREE.Group(); g.position.set(RX + x, 0, z); scene.add(g);
  for (let i = 0; i < 6; i++) { const rd = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.9 + i * 0.07, 5), flat(0x3f7a3a)), 0.008); rd.position.set((i - 2.5) * 0.06, 0.45, (i % 2) * 0.05); rd.rotation.z = (i - 2.5) * 0.08; g.add(rd); }
  sways.push(g); }
// canoa (piragua): perfil extruido y afinado en las puntas
const canoe = new THREE.Group(); scene.add(canoe);
{ const shape = new THREE.Shape([[-1.4, 0.36], [-1.05, -0.05], [1.05, -0.05], [1.4, 0.36]].map(p => new THREE.Vector2(...p)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.54, bevelEnabled: false }); geo.translate(0, 0, -0.27);
  const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setZ(i, pos.getZ(i) * (1 - 0.88 * (Math.abs(x) / 1.4) ** 2.2)); } geo.computeVertexNormals();
  canoe.add(outlined(new THREE.Mesh(geo, flat(0x8a5a33)), 0.018));
  const inner = new THREE.Mesh(new THREE.CircleGeometry(1, 40), basic(0x4a2e1c)); inner.scale.set(1.32, 0.235, 1); inner.rotation.x = -PI / 2; inner.position.y = 0.355; canoe.add(inner);
  const band = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 6, 48), flat(0xd9a441)); band.scale.set(1.36, 0.25, 1); band.rotation.x = PI / 2; band.position.y = 0.3; canoe.add(band);
  for (const x of [-1.15, 1.12]) { const bd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), flat(0xc9b98a)), 0.012); bd.scale.set(1.3, 0.8, 0.9); bd.position.set(x, 0.4, 0); canoe.add(bd); } }
function makePaddle() { const g = new THREE.Group(); scene.add(g); const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), flat(0xc08a54)), 0.008); g.add(sh);
  const bl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), flat(0xa06a3a)), 0.01); bl.scale.set(0.6, 1.8, 0.15); scene.add(bl); return { sh, bl }; }
const paddles = [makePaddle(), makePaddle(), makePaddle()];
const ripples = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.14, 24), new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; scene.add(m); return m; });
const canoeX = t => lerp(RX - 1.0, RX + 1.0, lin(t, c[3] - 0.2, c[4]));

// =====================================================================================
// SELVA (x = 80): el gancho (Fawcett se pierde en la niebla) y la marcha de los tres
// =====================================================================================
jungleSet(JX, 1, { front: [[-6.6, 1.6, 1.4], [5.6, 1.7, 1.3], [-0.9, -0.9, 0.8]], monkeyAt: [-1.9, 5.4, -2.6] });
const wallJ = fogWall(5.5, 4.2, { color: 0x8a82ae }); wallJ.position.set(JX + 5.6, 1.9, 0.55);
fogPlane(JX + 6.5, 1.2, -0.6, 6, 3, 0.7, 0xa49ac4);

// =====================================================================================
// CAMPAMENTO (x = 120, noche): carpa, fogata, perro, mula, hamaca; la carta
// =====================================================================================
jungleSet(CX, 3, { ground: '#22432c', path: false, front: [[-3.0, 1.6, 1.3], [3.2, 1.5, 1.4]], monkeyAt: null, fog: 1.1 });
surface(scene, tex.cobble({ base: '#5a4630', line: '#3e3022', rows: 5, cols: 6, seed: 2 }, 3, 2), 6, 3.6, CX, 0.004, 0.0, true);
{ const tent = new THREE.Group(); tent.position.set(CX - 1.45, 0, -1.3); scene.add(tent);
  const shp = new THREE.Shape([[-0.75, 0], [0, 1.3], [0.75, 0]].map(p => new THREE.Vector2(...p)));
  const tg = new THREE.ExtrudeGeometry(shp, { depth: 1.6, bevelEnabled: false }); tg.translate(0, 0, -0.8);
  tent.add(outlined(new THREE.Mesh(tg, flat(0xc9b98a)), 0.02));
  const door = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-0.38, 0], [0, 0.72], [0.38, 0]].map(p => new THREE.Vector2(...p)))), basic(0x2a1e18)); door.position.z = 0.805; tent.add(door);
  const flap = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0, 0.72], [0.38, 0], [0.12, 0.05]].map(p => new THREE.Vector2(...p)))), flat(0xb5a476, { side: THREE.DoubleSide })); flap.position.z = 0.81; tent.add(flap); tent.userData.flap = flap;
  for (const [a, b] of [[V(0, 1.3, 0.8), V(0.3, 0, 1.4)], [V(0, 1.3, -0.8), V(-0.3, 0, -1.4)]]) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 4), INK); between(rope, a, b); tent.add(rope); }
  updaters.push(t => { flap.rotation.y = 0.15 * Math.sin(t * 1.3); }); }
// fogata
const fireG = new THREE.Group(); fireG.position.set(CX + 0.25, 0, 0.55); scene.add(fireG);
{ for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; const st = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), flat(0x7a7488)), 0.01); st.scale.y = 0.7; st.position.set(Math.cos(a) * 0.3, 0.04, Math.sin(a) * 0.3); fireG.add(st); }
  for (const a of [0.4, -0.5, 1.6]) { const lg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.45, 8), flat(0x6a4024)), 0.01); lg.rotation.set(PI / 2, 0, a); lg.position.y = 0.07; fireG.add(lg); } }
const fire = flame(fireG, 1.7, { light: 3.2, glow: 1.6 }); fire.g.position.y = 0.08; fire.pl.color.set(0xffd0a0);
const fire2 = flame(fireG, 1.15, { glow: 0.6 }); fire2.g.position.set(0.12, 0.06, 0.06); const fire3 = flame(fireG, 1.0, { glow: 0.6 }); fire3.g.position.set(-0.12, 0.06, 0.02);
const embers = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), basic(0xffb050)); scene.add(m); return m; });
const smokes = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshBasicMaterial({ color: 0x8a86a0, transparent: true, depthWrite: false })); scene.add(m); return m; });
// troncos para sentarse
for (const [x0, x1, z] of [[-1.05, -0.2, 0.1], [0.62, 2.15, -0.35]]) { const lg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, x1 - x0, 12), flat(0x6a4426)), 0.014); lg.rotation.z = PI / 2; lg.position.set(CX + (x0 + x1) / 2, 0.13, z); scene.add(lg);
  for (const s of [-1, 1]) { const ring = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), basic(0xc8945a)); ring.position.set(CX + (s < 0 ? x0 - 0.002 : x1 + 0.002), 0.13, z); ring.rotation.y = s * PI / 2; scene.add(ring); } }
// hamaca entre dos troncos
for (const x of [0.55, 2.35]) block(scene, 0x5a3a2a, CX + x - 0.1, CX + x + 0.1, 0, 2.2, -2.0, -2.2, 0.014);
{ const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(V(CX + 0.65 + u * 1.6, 1.3 - 0.45 * 4 * u * (1 - u), -2.1)); }
  const hm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.09, 8, false), flat(0xd96a3a)); hm.scale.z = 1; scene.add(hm);
  const hm2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.clone().add(V(0, 0.05, 0.02)))), 30, 0.05, 8, false), flat(0xf2c02a)); scene.add(hm2); }
function makeDog() {
  const g = new THREE.Group(); scene.add(g); const fur = flat(0xb07a42), dk = flat(0x6a4426);
  const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.3, 6, 12), fur), 0.014); body.rotation.z = PI / 2; body.position.y = 0.12; g.add(body);
  const head = new THREE.Group(); head.position.set(0.27, 0.2, 0); g.add(head);
  head.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), fur), 0.014));
  const snout = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), flat(0xe0c090)), 0.01); snout.scale.set(1.3, 0.8, 0.9); snout.position.set(0.09, -0.03, 0); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), INK); nose.position.set(0.158, -0.015, 0); head.add(nose);
  for (const s of [-1, 1]) { const ear = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), dk), 0.008); ear.scale.set(0.5, 1.2, 0.8); ear.position.set(-0.02, 0.0, s * 0.09); ear.rotation.x = s * 0.4; head.add(ear);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 6), INK); e.position.set(0.075, 0.035, s * 0.05); head.add(e); }
  for (const z of [0.07, -0.07]) { const p = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), fur), 0.008); p.scale.set(1.6, 0.6, 1); p.position.set(0.25, 0.03, z); g.add(p); }
  const tail = new THREE.Group(); tail.position.set(-0.26, 0.16, 0); g.add(tail); const tl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 0.22, 6), fur), 0.006); tl.position.y = 0.11; tail.add(tl);
  g.userData = { head, tail }; return g;
}
const dog = makeDog(); dog.position.set(CX + 0.95, 0, 1.05); dog.rotation.y = 0.5;
function makeMule() {
  const g = new THREE.Group(); scene.add(g); const m = flat(0x7a6a5a), dk = flat(0x4a3e34);
  const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.55, 6, 14), m), 0.018); body.rotation.z = PI / 2; body.position.y = 0.8; g.add(body);
  for (const [x, z] of [[0.3, 0.13], [0.3, -0.13], [-0.3, 0.13], [-0.3, -0.13]]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.62, 8), m), 0.01); l.position.set(x, 0.31, z); g.add(l); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 8), INK); h.position.set(x, 0.03, z); g.add(h); }
  const neck = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.42, 10), m), 0.012); neck.position.set(0.5, 1.04, 0); neck.rotation.z = -0.7; g.add(neck);
  const head = new THREE.Group(); head.position.set(0.66, 1.2, 0); g.add(head);
  const hd = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.22, 6, 12), m), 0.012); hd.rotation.z = PI / 2 + 0.6; hd.position.set(0.08, -0.05, 0); head.add(hd);
  const mz = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), flat(0xcbb8a0)); mz.position.set(0.19, -0.15, 0); head.add(mz);
  for (const s of [-1, 1]) { const ear = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.22, 8), m), 0.008); ear.position.set(-0.02, 0.13, s * 0.06); ear.rotation.x = s * 0.3; head.add(ear);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), INK); e.position.set(0.08, 0.0, s * 0.078); head.add(e); }
  const tail = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.4, 6), dk), 0.006); tail.geometry.translate(0, -0.2, 0); tail.position.set(-0.55, 0.92, 0); g.add(tail);
  for (const s of [-1, 1]) block(g, 0xa08a5a, -0.22, 0.22, 0.62, 0.98, s * 0.2, s * 0.36, 0.012);
  g.userData = { head, tail }; return g;
}
const mule = makeMule(); mule.position.set(CX + 2.9, 0, -1.4); mule.rotation.y = -0.4;
// carta grande y carta chica (en la rodilla), sombrero que queda en el tronco
const bigLetter = paper(0.92, 0.64, (g, W, H) => { parchment(g, W, H, 11); g.fillStyle = '#3a2410'; g.textAlign = 'center';
  g.font = hand(40); g.fillText('Mayo de 1925', W / 2, H * 0.18);
  g.font = hand(70); g.fillText('«No temas', W / 2, H * 0.47); g.fillText('ningún fracaso»', W / 2, H * 0.7);
  g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(60, H * (0.82 + i * 0.05)); g.lineTo(W - 60 - i * 60, H * (0.82 + i * 0.05)); g.stroke(); } }, 768);
scene.add(bigLetter);
const smallLetter = paper(0.24, 0.17, (g, W, H) => { parchment(g, W, H, 12); g.strokeStyle = '#6a5030'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(30, 40 + i * 50); g.lineTo(W - 40, 40 + i * 50); g.stroke(); } }, 256);
scene.add(smallLetter);
const leftHat = fedora(); leftHat.position.set(CX - 0.55, 0.26, 0.12); leftHat.rotation.set(0.05, 0.4, 0.12);
const leftLetter = paper(0.24, 0.17, (g, W, H) => { parchment(g, W, H, 12); g.strokeStyle = '#6a5030'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(30, 40 + i * 50); g.lineTo(W - 40, 40 + i * 50); g.stroke(); } }, 256);
leftLetter.position.set(CX - 0.9, 0.27, 0.16); leftLetter.rotation.set(-PI / 2, 0, 0.3); scene.add(leftLetter);
const camOwl = new THREE.Group(); camOwl.position.set(CX - 0.9, 2.55, -1.95); scene.add(camOwl);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), flat(0x6a5a4a)), 0.012); b.scale.set(0.9, 1.15, 0.8); camOwl.add(b);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.05, 14), basic(0xffe48a)); e.position.set(s * 0.055, 0.05, 0.115); camOwl.add(e); const p = new THREE.Mesh(new THREE.CircleGeometry(0.022, 10), INK); p.position.set(s * 0.055, 0.05, 0.118); camOwl.add(p);
    const ear = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 6), flat(0x6a5a4a)), 0.006); ear.position.set(s * 0.08, 0.16, 0); camOwl.add(ear); }
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.05, 6), basic(0xe0a040)); bk.rotation.x = PI; bk.position.set(0, 0.0, 0.13); camOwl.add(bk);
  block(scene, 0x4e3626, CX - 1.4, CX - 0.4, 2.36, 2.42, -1.88, -2.02, 0.01); }

// =====================================================================================
// BÚSQUEDA (x = 160): expedición con cascos coloniales que se pierde en la niebla
// =====================================================================================
jungleSet(BX, 5, { front: [[-6.2, 1.7, 1.4], [6.4, 1.6, 1.3]], monkeyAt: [-3.2, 5.6, -2.8], fog: 1.2 });
const wallB = fogWall(5.5, 4.4); wallB.position.set(BX + 5.0, 2.0, 0.6);
fogPlane(BX + 6.5, 1.3, -0.6, 6, 3, 0.75, 0xa49ac4);
const searchers = [
  { shirt: 0xd9c9a0, hair: 0x6b4a2a, mustache: true, detail: ['buttons', 'belt'] },
  { shirt: 0x7a8a9a, hair: 0x2b2118, detail: ['collar', 'belt'], trim: 0xe9dcc0 },
  { shirt: 0xa0704a, hair: 0xc98a3a, detail: ['buttons'] },
].map((o, i) => { const t = makeToon(o); scene.add(t.root); const h = pithHelmet([0xe6dab4, 0xd8cca4, 0xece2c4][i]); h.position.y = 0.13; h.rotation.x = -0.08; t.head.add(h); return { t, h, lan: lantern(i === 0 ? 3 : 0), z: [0.05, -0.45, 0.2][i] }; });
const fallenHelmet = pithHelmet(); scene.add(fallenHelmet);
const HELM_T = c[7] + 2.75;

// =====================================================================================
// LABORATORIO (x = 200, 1951): huesos en un cajón, lupa, foto de Fawcett
// =====================================================================================
surface(scene, tex.tiles({ base: '#4a5878', line: '#2e3652', n: 4, seed: 7 }, 12, 9), 44, 30, LB, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#6a7a6a', line: '#4a5a4a', n: 5, seed: 3 }, 16, 5), 40, 12, LB, 6, -1.8);
k.plane(scene, 0x1e1428, 40, 0.06, LB, 0.03, -1.79);
windowPic(scene, 0.9, 1.2, LB - 1.35, 2.35, -1.77, { sky: '#2a2a5a', curtain: '#4a5a6a' });
picture(scene, 1.5, 1.0, LB + 0.6, 2.35, -1.77, (g, W, H) => { g.fillStyle = '#4a2c1a'; g.fillRect(0, 0, W, H); const r = rng(14);
  for (let s = 0; s < 2; s++) { g.fillStyle = '#2e1a10'; g.fillRect(8, (s + 1) * H / 2 - 12, W - 16, 12);
    for (let i = 0; i < 7; i++) { const x = 20 + i * (W - 40) / 7, w = 24 + r() * 10, h = 40 + r() * 40; g.fillStyle = ['#8fd0b0', '#d0c080', '#a0b8e0', '#e0a0a0'][Math.floor(r() * 4)]; g.fillRect(x, (s + 1) * H / 2 - 12 - h, w, h); g.fillStyle = '#e9dcc0'; g.fillRect(x - 2, (s + 1) * H / 2 - 16 - h, w + 4, 8); } }
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); });
picture(scene, 0.5, 0.36, LB - 0.45, 2.55, -1.77, (g, W, H) => { g.fillStyle = '#f3ead2'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a2410'; g.textAlign = 'center'; g.strokeStyle = '#b02a2a'; g.lineWidth = 8; g.beginPath(); g.moveTo(30, H * 0.8); for (let i = 1; i < 8; i++) g.lineTo(30 + i * (W - 60) / 7, H * (0.8 - 0.5 * Math.abs(Math.sin(i * 1.7)))); g.stroke(); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); });
block(scene, 0x6a4a32, LB - 0.95, LB + 0.75, 0, 0.82, 0.25, -0.45); block(scene, 0x8a6a4a, LB - 1.0, LB + 0.8, 0.82, 0.87, 0.3, -0.5);
const crate = new THREE.Group(); crate.position.set(LB - 0.35, 0.87, -0.1); scene.add(crate);
{ block(crate, 0x5a3a22, -0.3, 0.3, 0, 0.03, 0.2, -0.2, 0.01);
  for (const [x0, x1, z0, z1] of [[-0.3, 0.3, 0.2, 0.17], [-0.3, 0.3, -0.17, -0.2], [-0.3, -0.27, 0.2, -0.2], [0.27, 0.3, 0.2, -0.2]]) block(crate, 0x8a6038, x0, x1, 0, 0.1, z0, z1, 0.01);
  function bone(len) { const g = new THREE.Group(); const m = flat(0xe6dcc0); const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, len, 8), m), 0.012); sh.rotation.z = PI / 2; g.add(sh);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), m), 0.012); b.position.set(sx * len / 2, 0, sz * 0.03); g.add(b); } return g; }
  for (const [x, z, a, l] of [[-0.02, 0.09, 0.1, 0.4], [0.03, -0.08, -0.15, 0.36], [-0.17, -0.01, 1.4, 0.2], [0.17, 0.01, 1.5, 0.2]]) { const b = bone(l); b.position.set(x, 0.07, z); b.rotation.y = a; crate.add(b); } }
const lens = new THREE.Group(); scene.add(lens);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.016, 8, 26), flat(0xd9a441)), 0.008); lens.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.095, 24), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.3 })); lens.add(gl);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.15, 8), flat(0x5a3420)), 0.008); hd.position.set(0.1, -0.12, 0); hd.rotation.z = 0.7; lens.add(hd); }
const photo = new THREE.Group(); photo.position.set(LB + 0.28, 0.87, -0.3); photo.rotation.set(-0.15, -0.2, 0); scene.add(photo);
{ const p = picture(photo, 0.34, 0.42, 0, 0.23, 0, (g, W, H) => { g.fillStyle = '#d9a441'; g.fillRect(0, 0, W, H); g.fillStyle = '#c9b089'; g.fillRect(14, 14, W - 28, H - 28);
    g.fillStyle = '#8a6a48'; g.beginPath(); g.moveTo(W * 0.2, H - 14); g.lineTo(W * 0.3, H * 0.7); g.lineTo(W * 0.7, H * 0.7); g.lineTo(W * 0.8, H - 14); g.fill();
    g.fillStyle = '#e8cfa8'; g.beginPath(); g.arc(W / 2, H * 0.5, W * 0.2, 0, 7); g.fill(); g.fillStyle = '#5a4430'; g.fillRect(W * 0.22, H * 0.3, W * 0.56, H * 0.04); g.fillRect(W * 0.32, H * 0.17, W * 0.36, H * 0.14);
    g.fillStyle = '#3a2a1e'; g.fillRect(W * 0.38, H * 0.56, W * 0.24, H * 0.035); g.fillRect(W * 0.4, H * 0.46, 8, 10); g.fillRect(W * 0.56, H * 0.46, 8, 10);
    g.fillStyle = '#3a2410'; g.font = '800 22px Montserrat'; g.textAlign = 'center'; g.fillText('P. H. FAWCETT', W / 2, H - 22); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); });
  block(photo, 0x5a3420, -0.04, 0.04, 0, 0.03, -0.02, -0.12, 0.006); }
const labLamp = new THREE.Group(); labLamp.position.set(LB - 0.82, 0.87, -0.25); scene.add(labLamp);
{ block(labLamp, 0x3a4466, -0.08, 0.08, 0, 0.03, 0.08, -0.08, 0.008); const arm = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), flat(0x3a4466)), 0.006); arm.position.set(0.05, 0.25, 0); arm.rotation.z = -0.3; labLamp.add(arm);
  const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.12, 14, 1, true), flat(0x4a8a6a, { side: THREE.DoubleSide })), 0.01); sh.position.set(0.16, 0.5, 0); sh.rotation.z = -0.9; labLamp.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), basic(0xfff2c0)); bulb.position.set(0.19, 0.47, 0); labLamp.add(bulb);
  const pl = new THREE.PointLight(0xfff0c8, 1.6, 4, 1.5); pl.position.set(0.3, 0.6, 0.6); labLamp.add(pl); }
const scientist = makeToon({ shirt: 0xf0f0f0, hair: 0x9aa0a8, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(scientist.root);
{ const glasses = new THREE.Group(); glasses.position.set(0, 0.01, 0.29); scientist.head.add(glasses); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.01, 6, 20), INK); r.position.x = s * 0.118; glasses.add(r); } }
const microscope = new THREE.Group(); microscope.position.set(LB + 0.55, 0.87, -0.3); scene.add(microscope);
{ block(microscope, 0x3a4466, -0.12, 0.12, 0, 0.04, 0.1, -0.1, 0.01); block(microscope, 0x3a4466, -0.03, 0.03, 0.04, 0.36, -0.03, -0.1, 0.01);
  const tube = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.28, 12), flat(0xdfe3ea)), 0.01); tube.position.set(0, 0.34, 0.02); tube.rotation.x = 0.4; microscope.add(tube); }

// =====================================================================================
// TEORÍAS (x = 240, noche cerrada): niebla espesa, ojos en los arbustos
// =====================================================================================
jungleSet(TX, 7, { ground: '#1f3a2a', path: false, front: [[-3.2, 1.6, 1.3], [3.3, 1.7, 1.4]], fog: 1.4 });
for (const x of [-1.6, -0.45, 0.6, 1.6]) bush(TX + x, -1.3, 1.25, 0x24583a, 700 + Math.round(x * 10));
const eyePairs = [[-1.6, 0.72, -0.92], [-0.45, 0.6, -0.95], [0.6, 0.85, -0.95], [1.6, 0.7, -0.92]].map(([x, y, z]) => { const g = new THREE.Group(); g.position.set(TX + x, y, z); scene.add(g);
  const es = [-1, 1].map(s => { const e = new THREE.Mesh(new THREE.CircleGeometry(0.045, 14), basic(0xfff07a)); e.scale.y = 0.6; e.position.x = s * 0.07; g.add(e); const p = new THREE.Mesh(new THREE.CircleGeometry(0.018, 10), INK); p.position.set(s * 0.07, 0, 0.002); g.add(p); return e; });
  const gl = glowMesh(0xfff07a, 0.5, 0.35); gl.position.z = -0.01; g.add(gl); return g; });
const wallT = fogWall(3.2, 4.4, { soft: true, color: 0x7a74a4 }); wallT.material.opacity = 0.92; wallT.position.set(TX - 6, 1.9, 1.05);
const can = new THREE.Group(); scene.add(can);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 14, 1, true), flat(0xb8bcc8, { side: THREE.DoubleSide })), 0.008); can.add(b);
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.06, 14, 1, true), flat(0xc8443a)); can.add(lb);
  const bt = new THREE.Mesh(new THREE.CircleGeometry(0.055, 14), flat(0x9aa0aa)); bt.rotation.x = -PI / 2; bt.position.y = 0.06; can.add(bt); }
const drops = Array.from({ length: 3 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), basic(0x8fd0ff)), 0.006); m.scale.y = 1.4; scene.add(m); return m; });
const groundLantern = lantern(0); groundLantern.visible = false;

// =====================================================================================
// EXCAVACIÓN (x = 280): claro en la selva, arqueólogo con pincel; de arriba, plazas y caminos
// =====================================================================================
const GW = 12;
const groundDig = canvasTex(1024, 1024, (g, W) => { g.fillStyle = '#244a30'; g.fillRect(0, 0, W, W); const r = rng(77);
  for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * W; g.fillStyle = ['#2c5a38', '#1e4028', '#356a40', '#2a5232'][Math.floor(r() * 4)]; g.beginPath(); g.arc(x, y, 16 + r() * 30, 0, 7); g.fill(); }
  const cx = W / 2, cy = W / 2; const gr = g.createRadialGradient(cx, cy, 0, cx, cy, W * 0.16); gr.addColorStop(0, '#7a6040'); gr.addColorStop(0.75, '#6a5236'); gr.addColorStop(1, 'rgba(106,82,54,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, W); });
surface(scene, groundDig, GW, GW, DX, 0.002, 0, true);
surface(scene, tex.grass({ base: '#244a30', blade: '#1e4128', light: '#356a40', seed: 9 }, 12, 9), 60, 40, DX, 0.0, 0, true);
backdrop(DX, -15, 48, 13, 5.5, [0.4, 0.54, 0.66], 9);
{ const r = rng(88); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, rr = 6.5 + r() * 2.5; const x = Math.cos(a) * rr * 0.75, z = Math.sin(a) * rr; if (z > 2) continue; bigTree(DX + x, z - 1, 0.95 + r() * 0.5, 800 + i); }
  for (let i = 0; i < 8; i++) palm(DX - 7 + i * 2 + r(), -3.5 - r() * 2, 2.6 + r(), 820 + i);
  for (const [x, z] of [[-3.2, -1.2], [3.0, -1.4], [-2.6, 1.6], [2.8, 1.2]]) bush(DX + x, z, 1.2, 0x2f6a3a, 840 + Math.round(x * 10)); }
fogPlane(DX, 1.6, -5, 36, 3.5, 0.4); parrot(DX, 3.6, -2.4, 5); fireflies(DX, 26, 8, -2.0, 3, 12);
// pozo con cuadrícula de hilos y estacas
const PIT = V(DX + 0.15, 0, 0.42);
k.plane(scene, 0x4a3422, 0.95, 0.75, PIT.x, 0.006, PIT.z, true);
for (let i = 0; i <= 3; i++) { k.plane(scene, 0xf2e6c8, 0.95, 0.012, PIT.x, 0.06, PIT.z - 0.375 + i * 0.25, true); }
for (let i = 0; i <= 3; i++) { const m = k.plane(scene, 0xf2e6c8, 0.012, 0.75, PIT.x - 0.475 + i * 0.316, 0.06, PIT.z, true); }
for (const [dx, dz] of [[-0.48, -0.38], [0.48, -0.38], [-0.48, 0.38], [0.48, 0.38]]) block(scene, 0xc9a26a, PIT.x + dx - 0.02, PIT.x + dx + 0.02, 0, 0.14, PIT.z + dz + 0.02, PIT.z + dz - 0.02, 0.006);
const shard = new THREE.Group(); shard.position.set(PIT.x - 0.05, 0.02, PIT.z + 0.05); scene.add(shard);
{ const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 16, 1, true, 0, 1.6), flat(0xc0603a, { side: THREE.DoubleSide })), 0.01); sh.rotation.x = PI / 2; shard.add(sh);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.162, 0.02, 16, 1, true, 0, 1.6), flat(0x3a2418, { side: THREE.DoubleSide })); band.rotation.x = PI / 2; shard.add(band); }
const archaeologist = makeToon({ shirt: 0x4f6a8a, hair: 0x3a2a1e, hat: { type: 'fedora', color: 0x8a7a50, band: 0x3a2a1e }, detail: ['buttons', 'belt'] }); scene.add(archaeologist.root);
const brush = new THREE.Group(); scene.add(brush);
{ const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 6), flat(0xc08a54)), 0.006); hd.position.y = 0.08; brush.add(hd); const br = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.02), flat(0x3a2418)), 0.006); br.position.y = -0.02; brush.add(br); }
// capa de "lidar": plazas y caminos que aparecen con un barrido
const lidCv = document.createElement('canvas'); lidCv.width = lidCv.height = 1024; const lidTex = new THREE.CanvasTexture(lidCv); lidTex.colorSpace = THREE.SRGBColorSpace;
const lidar = new THREE.Mesh(new THREE.PlaneGeometry(GW, GW), new THREE.MeshBasicMaterial({ map: lidTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); lidar.rotation.x = -PI / 2; lidar.position.set(DX, 0.02, 0); scene.add(lidar);
const PLAZAS = [[0, 0, 1.25], [0, -3.1, 0.55], [0, 3.1, 0.55], [-1.6, -1.95, 0.45], [1.6, 1.95, 0.45], [1.65, -1.75, 0.42], [-1.65, 1.8, 0.42]];
const mpx = v => (v + GW / 2) / GW * 1024;
let lidK = -1, lidRoads = -1;
function drawLidar(scan, roads) {
  if (Math.abs(scan - lidK) < 0.004 && Math.abs(roads - lidRoads) < 0.004) return; lidK = scan; lidRoads = roads; const g = lidCv.getContext('2d'), W = 1024;
  g.clearRect(0, 0, W, W); if (scan <= 0) { lidTex.needsUpdate = true; return; }
  const sy = scan * W; g.save(); g.beginPath(); g.rect(0, 0, W, sy); g.clip();
  g.shadowColor = '#7ff0ff'; g.shadowBlur = 24; g.strokeStyle = '#8ff4ff'; g.lineCap = 'round';
  for (const [x, z, r] of PLAZAS) { g.lineWidth = r > 1 ? 14 : 10; g.beginPath(); g.arc(mpx(x), mpx(z), r / GW * 1024, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(mpx(x), mpx(z), r * 0.75 / GW * 1024, 0, 7); g.stroke();
    g.fillStyle = 'rgba(140,240,255,0.12)'; g.beginPath(); g.arc(mpx(x), mpx(z), r / GW * 1024, 0, 7); g.fill(); }
  if (roads > 0) { g.lineWidth = 7; g.strokeStyle = '#ffe48a'; g.shadowColor = '#ffd23a';
    for (const [x, z, r] of PLAZAS.slice(1)) { const d = Math.hypot(x, z), ux = x / d, uz = z / d, a0 = 1.25, a1 = d - r, L = lerp(a0, a1, Math.min(roads, 1));
      for (const off of [-0.09, 0.09]) { g.beginPath(); g.moveTo(mpx(ux * a0 - uz * off), mpx(uz * a0 + ux * off)); g.lineTo(mpx(ux * L - uz * off), mpx(uz * L + ux * off)); g.stroke(); } }
    const L = 6 * Math.min(roads, 1); g.beginPath(); g.moveTo(mpx(-0.9), mpx(0.9)); g.lineTo(mpx(-0.9 - L * 0.7), mpx(0.9 + L * 0.7)); g.moveTo(mpx(0.9), mpx(-0.9)); g.lineTo(mpx(0.9 + L * 0.7), mpx(-0.9 - L * 0.7)); g.stroke(); }
  g.restore();
  if (scan < 1) { g.fillStyle = 'rgba(140,240,255,0.55)'; g.fillRect(0, sy - 6, W, 12); }
  lidTex.needsUpdate = true;
}
drawLidar(0, 0);
const zGold = k.glyph('Z', '#ffd23a', 1.6); zGold.material.depthTest = false;

// =====================================================================================
// POSES
// =====================================================================================
const head = { f: V(0, 0, 0), j: V(0, 0, 0), r: V(0, 0, 0), s: V(0, 0, 0), a: V(0, 0, 0), b: V(0, 0, 0) };
const CAM = (x, y = 1.45) => V(x + 0.3, y, 7);                // mirar a cámara
function paddleStroke(toon, x, ph, pd) {
  const hl = V(x - 0.02 + 0.22 * Math.sin(ph), 0.9 + 0.06 * Math.cos(ph), 0.42), hr = V(x + 0.18 + 0.22 * Math.sin(ph), 0.7 + 0.05 * Math.cos(ph), 0.4);
  const tip = hr.clone().add(hr.clone().sub(hl).normalize().multiplyScalar(0.75)); between(pd.sh, hl, tip);
  pd.bl.position.copy(hr).lerp(tip, 0.85); pd.bl.quaternion.copy(pd.sh.quaternion); pd.sh.visible = pd.bl.visible = true;
  return { handL: hl, handR: hr, wL: 1, wR: 1, tip };
}
function poseFawcett(t) {
  let p = null; quill.visible = false; lanF.visible = false; smallLetter.visible = false;
  if (t < c[1]) {                                                    // selva: entra en la niebla
    if (t > c[1] - 0.05) { fawcett.root.visible = false; return; }
    const w = go(t, 0.0, 4.5, JX - 1.6, JX + 3.9, 0.46);
    p = { ...w, z: 0, look: t > 0.8 && t < 3.6 ? CAM(w.x, 1.5) : V(w.x + 1.5, 1.35, 1.2), handL: V(w.x + 0.24, 1.0, 0.3), wL: 1,
      ...moodAt(t, [[0, 'neutral'], [T.explorador, 'happy'], [T.nunca0 - 0.6, 'neutral']]) };
    lanF.userData.on = true;
  } else if (t < c[3]) {                                             // oficina
    const x0 = OX - 0.6, z0 = -0.38;
    if (t < c[2] + 0.05) {
      const drawing = t > T.mapas - 0.55 && t < T.brasil - 0.3;
      drawBoard(prog(t, T.mapas - 0.55, T.brasil - 0.35)); const tip = boardTip();
      p = { x: x0, z: z0, face: 0.12, lean: 0.22, squash: breathe(t), y: hop(t, T.bolivia, 0.08),
        look: t < T.mapas - 0.6 ? CAM(x0, 1.5) : drawing ? tip.clone() : V(MAPX, MAPY, -1.7),
        handR: drawing ? tip.clone().add(tmp2.set(0, 0.02, 0.02)) : V(x0 + 0.32, 1.0, z0 + 0.35), wR: drawing ? 1 : 0.6,
        handL: t < T.mapas - 0.6 ? talk(t, x0, z0, -1) : V(x0 - 0.28, 1.04, 0.05), wL: 0.8,
        ...moodAt(t, [[0, 'neutral'], [T.percy, 'happy'], [T.mapas - 0.5, 'neutral'], [T.bolivia, 'sly']]) };
      if (drawing) { quill.visible = true; }
    } else {
      const xs = OX + 0.05, arrive = c[2] + 0.85;
      const w = t < arrive ? go(t, c[2] + 0.1, arrive, x0, xs, 0.4) : null;
      const point = win(t, T.convencido + 0.2, c[3], 0.25);
      p = { ...(w || { x: xs, face: 0.4, squash: settle(t, arrive, 0.1) * breathe(t) }), z: z0,
        look: t < T.ciudad2 - 0.2 ? CAM(xs, 1.5) : t < T.antigua + 0.4 ? V(MAPX + 0.2, MAPY, -1.7) : CAM(xs, 1.5),
        handR: V(xs + 0.55, 1.75 + 0.03 * Math.sin(t * 5), -0.75), wR: point, handL: talk(t, xs, z0, -1, 1), wL: 0.6,
        y: hop(t, T.zeta - 0.05, 0.12), ...moodAt(t, [[0, 'neutral'], [T.convencido, 'happy'], [T.ciudad2, 'surprised'], [T.zeta, 'happy']]) };
      if (w) { p.look = V(w.x + 1.0, 1.4, 2); }
    }
  } else if (t < c[4]) {                                             // canoa
    const x = canoeX(t) + 0.75, st = paddleStroke(fawcett, x, t * 3.2, paddles[0]);
    p = { x, y: 0.03 + 0.015 * Math.sin(t * 2), z: 0, face: 0.75, crouch: 1, squash: breathe(t), ...st, look: t < T.hijo - 0.2 ? CAM(x, 1.2) : V(x + 1.5, 1.2, 1),
      ...moodAt(t, [[0, 'happy']]) };
  } else if (t < c[5]) {                                             // la marcha por la selva
    const w = go(t, c[4] - 0.3, c[5] + 0.1, JX - 5.2, JX - 1.2, 0.46);
    p = { ...w, z: 0.08, look: t > T.mato - 0.4 && t < T.xingu ? CAM(w.x, 1.5) : V(w.x + 1.5, 1.35, 1.5), handL: V(w.x + 0.24, 1.02, 0.36), wL: 1, ...moodAt(t, [[0, 'neutral'], [T.mato, 'happy']]) };
    lanF.userData.on = true;
  } else if (t < VANISH) {                                           // campamento: escribe la carta
    const x = CX - 0.6, z = 0.1, writing = t > T.carta - 0.4 && t < T.dice + 0.4;
    p = { x, z, face: 0.35, crouch: 1, squash: breathe(t), lean: 0.2,
      look: t < T.carta - 0.4 ? CAM(x, 1.2) : writing ? V(x + 0.15, 0.6, 0.45) : CAM(x, 1.2),
      handL: V(x + 0.02, 0.62, 0.42), wL: 1, handR: writing ? V(x + 0.2 + 0.04 * Math.sin(t * 14), 0.64, 0.44) : V(x + 0.25, 0.7, 0.4), wR: 1,
      ...moodAt(t, [[0, 'neutral'], [T.carta - 0.4, 'neutral'], [T.dice, 'happy']]) };
    smallLetter.visible = true; quill.visible = writing;
  } else if (t >= c[9] && t < FOG9[0] + 0.55) {                      // teorías
    const x = TX, z = 0.2;
    p = { x, z, face: 0.0, squash: breathe(t), y: hop(t, T.atacaron, 0.12),
      look: t < c[9] + 0.8 ? CAM(x, 1.5) : t < T.atacaron + 0.2 ? V(x + 2.2 * Math.sin(t * 0.9), 1.3, 2) : t < T.atacaron + 1.0 ? V(TX - 0.45, 0.6, -0.9) : V(x + 1.5 * Math.sin(t * 1.1), 1.4, 3),
      handL: V(x - 0.38, 1.08, 0.35), wL: 1, handR: V(x + 0.3, 0.95, 0.3), wR: 0.4,
      ...moodAt(t, [[0, 'worried'], [T.atacaron, 'surprised'], [T.atacaron + 0.9, 'worried']]) };
    lanF.userData.on = true;
  } else { fawcett.root.visible = false; return; }
  fawcett.root.visible = true;
  fawcett.pose(alive({ blink: blinkAt(t, 0), ...p }, t, 0)); fawcett.head.getWorldPosition(head.f);
  if (lanF.userData.on) { holdLantern(lanF, fawcett, 0); lanF.userData.on = false; }
  if (quill.visible) { fawcett.hand(1, hv); quill.position.copy(hv); quill.rotation.set(0, 0, -0.5 + 0.1 * Math.sin(t * 20)); }
  if (smallLetter.visible) { fawcett.hand(0, hv); smallLetter.position.copy(hv).add(tmp2.set(0.1, -0.02, 0.05)); smallLetter.rotation.set(-1.0, 0.3, 0); }
}
function poseJack(t) {
  let p = null;
  if (t >= c[1] && t < c[2] + 1.0) {                                 // oficina: aparece junto a su padre y sale caminando
    const jx = OX + 0.25, w = t > c[2] + 0.05 ? go(t, c[2] + 0.05, c[2] + 1.0, jx, jx + 3.2, 0.46) : null;
    p = { ...(w || { x: jx, face: -0.3, squash: settle(t, c[1] + 0.2, 0.1) * breathe(t, 1) }), z: 0.3, y: hop(t, T.bolivia, 0.1),
      look: w ? V(jx + 4, 1.4, 1) : CAM(jx, 1.5), handL: V(jx - 0.22, 0.95, 0.3), wL: 0.5, handR: talk(t, jx, 0.3, 1, 2), wR: 0.5,
      ...moodAt(t, [[0, 'neutral'], [T.bolivia - 0.05, 'happy']]) };
  } else if (t >= c[3] && t < c[4]) {
    const x = canoeX(t), st = paddleStroke(jack, x, t * 3.2 + 1.6, paddles[1]);
    p = { x, y: 0.03 + 0.015 * Math.sin(t * 2 + 1), z: 0, face: 0.75, crouch: 1, squash: breathe(t, 1), ...st, look: t > T.hijo - 0.2 && t < T.raleigh ? CAM(x, 1.2) : V(x + 1.5, 1.2, 1),
      y2: 0, ...moodAt(t, [[0, 'neutral'], [T.hijo, 'happy']]) };
    p.y += hop(t, T.jack || T.hijo + 0.2, 0.06);
  } else if (t >= c[4] && t < c[5]) {
    const w = go(t, c[4] - 0.3, c[5] + 0.1, JX - 6.05, JX - 2.05, 0.46);
    p = { ...w, z: -0.15, look: t > T.mato && t < T.xingu + 0.3 ? CAM(w.x, 1.5) : V(w.x + 1.5, 1.35, 1.5), ...moodAt(t, [[0, 'neutral'], [T.mato + 0.2, 'happy']]) };
  } else if (t >= c[5] && t < VANISH) {
    const x = CX + 0.95, z = -0.35;
    p = { x, z, face: -0.35, crouch: 1, squash: breathe(t, 1), look: t < c[5] + 1.0 ? CAM(x, 1.2) : V(CX + 0.25, 0.4, 0.55), handL: V(x - 0.25, 0.75, z + 0.38), handR: V(x - 0.05, 0.72, z + 0.42), wL: 0.9, wR: 0.9, ...moodAt(t, [[0, 'happy']]) };
  } else if (t >= c[9] && t < FOG9[0] + 0.3) {
    const x = TX - 0.95, z = 0, hungry = t > T.otros - 0.2;
    p = { x, z, face: 0.3, squash: breathe(t, 1), y: hop(t, T.hambre - 0.1, 0.1),
      look: t < T.otros - 0.2 ? V(x + 2 * Math.sin(t * 1.2 + 1), 1.3, 2) : t < T.hambre ? V(x + 0.25, 1.1, 0.4) : CAM(x, 1.45),
      handR: hungry ? V(x + 0.34, 1.0 + 0.04 * Math.sin(t * 9), 0.4) : V(x + 0.25, 0.9, 0.2), wR: hungry ? 1 : 0.3, handL: V(x - 0.15, 0.82, 0.3), wL: hungry ? 1 : 0.3,
      ...moodAt(t, [[0, 'worried'], [T.atacaron, 'surprised'], [T.atacaron + 0.8, 'worried']]) };
  } else { jack.root.visible = false; can.visible = false; return; }
  jack.root.visible = true; jack.pose(alive({ blink: blinkAt(t, 0.8), ...p }, t, 2)); jack.head.getWorldPosition(head.j);
  can.visible = t >= c[9] && t > T.otros - 0.2; if (can.visible) { jack.hand(1, can.position); can.position.y += 0.02; can.rotation.set(0, 0, PI + 0.3 * Math.sin(t * 6)); }
}
function poseRaleigh(t) {
  let p = null;
  if (t >= c[3] && t < c[4]) {
    const x = canoeX(t) - 0.75, st = paddleStroke(raleigh, x, t * 3.2 + 3.2, paddles[2]);
    p = { x, y: 0.03 + 0.015 * Math.sin(t * 2 + 2), z: 0, face: 0.75, crouch: 1, squash: breathe(t, 2), ...st, look: t > T.raleigh - 0.2 ? CAM(x, 1.2) : V(x + 1.5, 1.2, 1),
      ...moodAt(t, [[0, 'neutral'], [T.raleigh, 'happy']]) };
  } else if (t >= c[4] && t < c[5]) {
    const w = go(t, c[4] - 0.3, c[5] + 0.1, JX - 6.9, JX - 2.9, 0.46);
    p = { ...w, z: 0.1, look: V(w.x + 1.5, 1.35, 1.5), ...moodAt(t, [[0, 'neutral']]) };
  } else if (t >= c[5] && t < VANISH) {
    const x = CX + 1.8, z = -0.25;
    p = { x, z, face: -0.55, crouch: 1, squash: breathe(t, 2), look: V(CX + 0.25, 0.5, 0.55), handL: V(x - 0.2, 0.62, z + 0.35), handR: V(x - 0.05, 0.6, z + 0.38), wL: 0.8, wR: 0.8, ...moodAt(t, [[0, 'neutral']]) };
  } else if (t >= c[9] && t < FOG9[0] + 0.75) {
    const x = TX + 0.95, z = 0, sick = t > T.enfermos - 0.5;
    p = { x, z, face: -0.3, squash: breathe(t, 2), tilt: sick ? 0.12 * Math.sin(t * 2.2) : 0, lean: sick ? 0.12 : 0,
      look: t < T.enfermos - 0.4 ? V(x - 2 * Math.sin(t * 1.0), 1.3, 2) : CAM(x, 1.45),
      handL: sick ? V(x - 0.1, 1.5, 0.28) : V(x - 0.2, 0.9, 0.2), wL: sick ? 1 : 0.3,
      ...moodAt(t, [[0, 'worried'], [T.atacaron, 'surprised'], [T.atacaron + 0.8, 'worried'], [T.enfermos, 'effort'], [T.enfermos + 0.8, 'worried']]) };
  } else { raleigh.root.visible = false; return; }
  raleigh.root.visible = true; raleigh.pose(alive({ blink: blinkAt(t, 1.5), ...p }, t, 4)); raleigh.head.getWorldPosition(head.r);
}
function poseSearchers(t) {
  searchers.forEach((s, i) => {
    const w = go(t, c[7] - 2, c[7] + 8, BX - 2.8 - i * 0.8, BX + 7.2 - i * 0.8, 0.46);
    const on = t >= c[7] && t < c[8] && w.x < BX + 4.2; s.t.root.visible = on; s.lan.visible = on;
    if (!on) return;
    s.t.pose(alive({ ...w, z: s.z, look: i === 0 && t > T.buscarlos - 0.3 && t < T.algunos - 0.2 ? CAM(w.x, 1.5) : V(w.x + 1.5, 1.3 + 0.3 * Math.sin(t * 1.3 + i), 1.5 + Math.sin(t + i)),
      handL: V(w.x + 0.24, 1.05, s.z + 0.3), wL: 1, blink: blinkAt(t, i * 0.7), ...moodAt(t, [[0, i === 0 ? 'neutral' : 'worried'], [T.algunos, 'worried']]) }, t, 6 + i));
    holdLantern(s.lan, s.t, 0);
    if (i === 0) { s.t.head.getWorldPosition(head.b); s.h.visible = t < HELM_T; }
  });
  // el casco que se cae y queda en el sendero
  const on = t >= HELM_T && t < c[8]; fallenHelmet.visible = on;
  if (on) { const u = lin(t, HELM_T, HELM_T + 0.45), x0 = BX - 2.8 + (HELM_T - (c[7] - 2)) * 1.0;
    fallenHelmet.position.set(x0 - 0.15 * u, Math.max(0.05, 1.78 * (1 - u * u)) + hop(t, HELM_T + 0.45, 0.08, 0.3), 0.7 * u + 0.05);
    fallenHelmet.rotation.set(0.5 * u + 0.08 * Math.sin(t * 3) * prog(t, HELM_T + 0.5, HELM_T + 1), 0, -1.2 * u); }
}
function poseScientist(t) {
  const on = t >= c[8] && t < c[9]; scientist.root.visible = on; lens.visible = on; if (!on) return;
  const x = LB + 1.0, z = 0.05, inspect = t > T.huesos - 0.3 && t < T.noSon - 0.2;
  scientist.pose(alive({ x, z, face: -0.5, squash: breathe(t, 3), y: hop(t, T.noSon - 0.1, 0.1),
    look: inspect ? V(LB - 0.35, 0.95, -0.1) : t >= T.noSon - 0.2 ? V(x - 0.3 + 0.9 * Math.sin((t - T.noSon) * 9) * win(t, T.noSon - 0.1, T.noSon + 0.9, 0.15), 1.45, 7) : CAM(x - 0.6, 1.45),
    handL: inspect ? V(LB - 0.3 + 0.12 * Math.sin(t * 2.2), 1.12, -0.02) : V(x - 0.35, 1.05, 0.35), wL: 1, handR: t >= T.noSon - 0.2 ? V(x + 0.3, 1.2 + 0.08 * Math.sin(t * 10), 0.3) : talk(t, x, z, 1, 3), wR: 0.8,
    blink: blinkAt(t, 0.4), ...moodAt(t, [[0, 'neutral'], [T.analisis, 'surprised'], [T.noSon - 0.1, 'worried']]) }, t, 9));
  scientist.head.getWorldPosition(head.s); scientist.hand(0, lens.position); lens.position.add(tmp2.set(-0.06, 0.04, 0.02)); lens.rotation.set(inspect ? -1.2 : -0.2, 0, 0.2);
}
function poseArch(t) {
  const on = t >= c[10]; archaeologist.root.visible = on; brush.visible = on; if (!on) return;
  const x = DX - 0.15, z = -0.3, up = t > T.arqueologos + 0.25;
  archaeologist.pose(alive({ x, z, face: 0.3, crouch: 1, lean: up ? 0.1 : 0.4, squash: breathe(t, 5), y: hop(t, T.pueblos, 0.08),
    look: !up ? V(PIT.x - 0.05, 0.05, PIT.z + 0.05) : t < T.pueblos ? CAM(x, 1.2) : V(x + 0.3, 6, 1.5),
    handR: up ? V(x + 0.3, 0.75, z + 0.3) : V(PIT.x - 0.05 + 0.07 * Math.sin(t * 13), 0.14, PIT.z - 0.05), wR: 1, handL: V(x + 0.2, 0.55, z + 0.25), wL: 0.6,
    blink: blinkAt(t, 1.1), ...moodAt(t, [[0, 'neutral'], [T.arqueologos + 0.25, 'happy'], [T.pueblos, 'surprised'], [T.caminos, 'happy']]) }, t, 11));
  archaeologist.head.getWorldPosition(head.a); archaeologist.hand(1, brush.position); brush.rotation.set(0, 0, up ? 0.3 : -2.6);
}

// =====================================================================================
// CUADRO
// =====================================================================================
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.42));
const bang = k.glyph('!', '#ffd23a', 0.55), xMark = k.glyph('✗', '#ff4a4a', 0.7);
const sparks = Array.from({ length: 5 }, () => k.glyph('✦', '#fff1a8', 0.24));
function frame(t) {
  for (const u of updaters) u(t);
  fire.dim = fire2.dim = fire3.dim = t < T.silencio - 0.1 ? 1 : Math.max(0.05, 1 - prog(t, T.silencio - 0.1, T.silencio + 0.7) * 0.95);
  poseFawcett(t); poseJack(t); poseRaleigh(t); poseSearchers(t); poseScientist(t); poseArch(t);
  if (!(t >= c[3] && t < c[4])) paddles.forEach(p => { p.sh.visible = p.bl.visible = false; });
  // luces que titilan
  flames.forEach(f => { const fl = (0.86 + 0.1 * Math.sin(t * 17 + f.k) + 0.06 * Math.sin(t * 29 + f.k * 2)) * f.dim;
    if (f.fo) { f.fo.scale.set(Math.max(f.dim, 0.001), Math.max(fl, 0.001), Math.max(f.dim, 0.001)); f.fi.scale.set(Math.max(f.dim, 0.001), Math.max(0.9 + 0.2 * Math.sin(t * 23 + f.k), 0.001) * Math.max(f.dim, 0.001), Math.max(f.dim, 0.001)); f.g.rotation.z = 0.06 * Math.sin(t * 7 + f.k); }
    f.gl.material.opacity = (0.45 + 0.15 * fl) * Math.min(1, f.dim + 0.15); if (f.pl) f.pl.intensity = f.base * Math.max(fl, 0.12); });
  lanterns.forEach(l => { l.userData.glow.material.opacity = 0.5 + 0.1 * Math.sin(t * 13 + l.userData.k); if (l.userData.pl) l.userData.pl.intensity = l.userData.base * (0.9 + 0.1 * Math.sin(t * 11)); l.rotation.z = 0.1 * Math.sin(t * 3 + l.userData.k); });
  sways.forEach((g, i) => { g.rotation.z = 0.03 * Math.sin(t * 1.3 + i * 1.1); });
  lianas.forEach((g, i) => { g.rotation.z = 0.05 * Math.sin(t * 1.1 + i * 0.9); g.rotation.x = 0.03 * Math.sin(t * 0.8 + i); });
  fogs.forEach(m => { m.position.x = m.userData.x0 + 0.6 * Math.sin(t * 0.25 + m.userData.k); m.material.opacity = m.userData.op * (0.85 + 0.15 * Math.sin(t * 0.6 + m.userData.k)); });
  parrots.forEach(p => { const u = ((t * 1.5 + p.off * 2) % 20 + 20) % 20; p.g.position.set(p.cx - 10 + u, p.y + 0.3 * Math.sin(t * 2 + p.off), p.z); p.g.rotation.z = 0.15 * Math.sin(t * 2 + p.off);
    p.wings.forEach(w => { w.rotation.x = w.userData.s * (0.2 + 0.9 * Math.sin(t * 15 + p.off)); }); });
  wallJ.position.x = JX + 5.6 + 0.1 * Math.sin(t * 0.7); wallB.position.x = BX + 5.0 + 0.1 * Math.sin(t * 0.7 + 1);
  // oficina
  zMark.visible = t >= c[2] && t < c[3]; const zk = popIn(t, T.zeta - 0.05, c[3] + 1); S(zMark, t >= c[1] ? zk : 0); zMark.visible = zMark.visible && zk > 0.01;
  zGlow.visible = zMark.visible; zGlow.material.opacity = 0.4 + 0.2 * Math.sin(t * 6);
  globe.userData.sp.rotation.y = t * 0.8;
  if (!(t >= c[1] && t < c[2] + 0.05)) drawBoard(t < c[1] ? 0 : 1);
  // río
  water.offset.x = -t * 0.04; water.offset.y = t * 0.01;
  canoe.position.set(canoeX(t), 0.015 * Math.sin(t * 2), 0); canoe.rotation.set(0.02 * Math.sin(t * 1.7), 0, 0.02 * Math.sin(t * 2.3));
  ripples.forEach((m, i) => { const u = ((t * 3.2 + i * 1.6) / (2 * PI)) % 1, on = t >= c[3] - 0.3 && t < c[4]; m.visible = on; if (!on) return;
    m.position.set(canoeX(t) + [0.75, 0, -0.75][i] + 0.1 - 0.6 * u, 0.012, 0.55); m.scale.setScalar(0.6 + 2.2 * u); m.material.opacity = 0.7 * (1 - u); });
  // campamento: carta, fuego que se apaga, perro, mula, lechuza
  const lk = t >= c[5] && t < c[6] + 0.2 ? popIn(t, T.dice - 0.2, c[6] + 0.1) : 0; S(bigLetter, lk);
  bigLetter.position.set(CX - 0.25, 1.05 + 0.02 * Math.sin(t * 2.1), 1.1); bigLetter.rotation.set(-0.22, 0, 0.03 * Math.sin(t * 1.4));
  embers.forEach((m, i) => { const u = (t * 0.7 + i / 8) % 1; m.visible = fire.dim > 0.4; m.position.set(CX + 0.25 + 0.15 * Math.sin(i * 2.3 + t * 2), 0.25 + 1.3 * u, 0.55 + 0.1 * Math.cos(i * 1.7)); m.scale.setScalar(1 - u); });
  smokes.forEach((m, i) => { const u = ((t - T.silencio) * 0.4 + i / 6) % 1, on = t > T.silencio && t < c[7]; m.visible = on; if (!on) return; m.position.set(CX + 0.25 + 0.25 * Math.sin(u * 4 + i), 0.2 + 1.8 * u, 0.55); m.scale.setScalar(0.5 + 1.6 * u); m.material.opacity = 0.55 * (1 - u) * prog(t, T.silencio, T.silencio + 0.5); });
  dog.userData.tail.rotation.z = t < VANISH ? 0.9 + 0.5 * Math.sin(t * 12) : 0.4; dog.userData.head.rotation.z = t < VANISH ? 0.1 * Math.sin(t * 1.3) : 0.35 + 0.05 * Math.sin(t * 2); dog.userData.head.rotation.y = t < VANISH ? 0 : -0.4;
  mule.userData.tail.rotation.z = 0.25 * Math.sin(t * 2.4); mule.userData.head.rotation.z = -0.1 + 0.12 * Math.sin(t * 0.9);
  leftHat.visible = leftLetter.visible = t >= VANISH;
  camOwl.rotation.y = 0.6 * Math.sin(t * 0.8); camOwl.children.slice(1, 3).forEach(e => { });
  // teorías
  const ek = t >= c[9] ? popIn(t, T.atacaron - 0.1, FOG9[0] + 0.5) : 0;
  eyePairs.forEach((g, i) => { const s = ek * (1 - 0.92 * blinkAt(t, i * 0.6)); g.visible = ek > 0.01; g.scale.set(Math.max(ek, 0.001), Math.max(s, 0.001), 1); g.position.x = TX + [-1.6, -0.45, 0.6, 1.6][i] + 0.04 * Math.sin(t * 1.5 + i); });
  const fogU = prog(t, FOG9[0], FOG9[1]); wallT.position.x = lerp(TX - 6, TX + 6, fogU); wallT.visible = t >= FOG9[0] - 0.2 && t < c[10];
  groundLantern.visible = t >= FOG9[0] + 0.55 && t < c[10]; groundLantern.position.set(TX - 0.15, 0.25, 0.45); groundLantern.rotation.z = 1.3;
  drops.forEach((m, i) => { const u = (t * 1.4 + i / 3) % 1, on = t >= T.enfermos - 0.4 && t < FOG9[0] + 0.75; m.visible = on; if (!on) return; m.position.set(head.r.x + [-0.25, 0.27, 0.2][i], head.r.y + 0.22 - 0.5 * u, head.r.z + 0.25); m.scale.setScalar(1 - 0.5 * u); });
  // excavación: barrido de lidar y la Z dorada
  drawLidar(t >= c[10] ? prog(t, T.pueblos - 0.1, T.plazas + 0.2) : 0, t >= c[10] ? prog(t, T.caminos - 0.3, T.caminos + 0.7) : 0);
  const zg = t >= c[11] ? popIn(t, T.equivocado - 0.15, END + 2) : 0; zGold.visible = zg > 0.01; zGold.scale.setScalar(Math.max(zg, 0.001) * (1 + 0.06 * Math.sin(t * 5))); zGold.position.set(DX, 0.6, 0.0); zGold.rotation.set(-PI / 2 + 0.12, 0, 0.1 * Math.sin(t * 2));

  // signos
  const qAt = t < c[1] ? tmp.set(JX + 4.4, 1.9, 0.6) : t < c[7] ? tmp.set(CX - 0.6, 0.95, 0.15) : t < c[10] ? head.f : tmp.set(DX, 1, 0);
  const qOn = (t < c[1] ? popIn(t, T.nunca0 + 0.2, c[1]) : 0) + (t >= c[6] && t < c[7] ? popIn(t, T.nunca6 + 0.1, c[7]) : 0) + (t >= c[9] && t < T.atacaron - 0.2 ? popIn(t, c[9] + 0.15, T.atacaron - 0.2) : 0);
  qMarks.forEach((m, i) => k.glyphAt(m, qAt, [-0.4, 0, 0.4][i], 0.45 + [0, 0.15, 0][i] + 0.04 * Math.sin(t * 5 + i), qOn, 0.15 * Math.sin(t * 4 + i)));
  k.glyphAt(bang, head.f, 0.42, 0.5, t >= c[9] ? popIn(t, T.atacaron, T.atacaron + 1.0) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(xMark, tmp2.set(LB - 0.35, 1.2, -0.1), 0, 0, t >= c[8] && t < c[9] ? popIn(t, T.noSon - 0.1, c[9]) : 0, -0.1);
  sparks.forEach((m, i) => { const on = t >= c[2] && t < c[3] ? popIn(t, T.zeta, c[3]) : t >= c[11] ? popIn(t, T.equivocado - 0.1, END + 2) * 1.6 : 0;
    const base = t >= c[11] ? tmp2.set(DX, 0.7, 0) : tmp2.set(ZX, ZY, -1.6); k.glyphAt(m, base, [-0.32, 0.32, -0.28, 0.3, 0][i] * (t >= c[11] ? 2.2 : 1), [0.25, 0.22, -0.2, -0.22, 0.34][i] * (t >= c[11] ? 2 : 1), on * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const cxr = t => canoeX(t);
k.shots([
  // gancho: selva (cuadro 0 ya con Fawcett caminando hacia la niebla)
  { t: 0, pos: [JX - 1.45, 1.7, 5.2], look: [JX - 1.4, 1.4, 0] },
  { t: 1.1, pos: [JX - 0.1, 1.5, 3.4], look: [JX - 0.1, 1.4, 0] },
  { t: T.ciudad0 - 0.3, pos: [JX + 1.5, 1.5, 3.4], look: [JX + 1.5, 1.4, 0], glide: true },
  { t: 3.05, pos: [JX + 3.4, 1.6, 4.8], look: [JX + 3.4, 1.4, 0] },
  { t: T.nunca0 + 0.1, pos: [JX + 3.3, 1.9, 6.0], look: [JX + 3.6, 1.5, 0] },
  // oficina: Fawcett dibuja el mapa y aparece su hijo
  { t: c[1], pos: [OX - 0.2, 1.4, 4.4], look: [OX - 0.2, 1.2, 0], cut: true },
  { t: c[1] + 1.5, pos: [OX - 0.15, 1.45, 3.7], look: [OX - 0.15, 1.3, 0] },
  { t: c[2], pos: [OX + 0.3, 1.6, 3.4], look: [OX + 0.4, 1.45, -0.2] },
  { t: T.ciudad2 - 0.2, pos: [OX + 0.25, 1.6, 3.5], look: [OX + 0.35, 1.5, -0.5] },
  { t: T.zeta - 0.2, pos: [ZX, ZY + 0.03, 0.6], look: [ZX, ZY, -1.72] },
  // río
  { t: c[3], pos: [RX - 0.6, 2.3, 7.4], look: [RX - 0.3, 0.9, -0.5], cut: true },
  { t: c[3] + 1.0, pos: [cxr(c[3] + 1.8), 1.8, 5.2], look: [cxr(c[3] + 1.8), 0.95, 0] },
  { t: c[3] + 2.0, pos: [cxr(c[3] + 2.6) + 0.75, 1.3, 2.8], look: [cxr(c[3] + 2.6) + 0.75, 1.0, 0] },
  { t: T.amigo - 0.4, pos: [cxr(T.amigo + 0.3) - 0.75, 1.3, 2.8], look: [cxr(T.amigo + 0.3) - 0.75, 1.0, 0] },
  { t: T.hijo + 0.0, pos: [cxr(T.hijo + 0.8), 1.8, 6.6], look: [cxr(T.hijo + 0.8), 1.0, 0] },
  // selva: la marcha
  { t: c[4], pos: [JX - 4.6, 1.55, 2.8], look: [JX - 4.6, 1.4, 0], cut: true },
  { t: T.mato - 0.12, pos: [JX - 3.7, 1.55, 2.8], look: [JX - 3.7, 1.4, 0], glide: true },
  { t: T.mato - 0.1, pos: [JX - 4.0, 3.4, 8.0], look: [JX - 3.8, 1.8, -1] },
  { t: T.xingu - 0.2, pos: [JX - 2.9, 0.95, 3.9], look: [JX - 2.9, 1.4, 0] },
  { t: c[5] - 0.05, pos: [JX - 2.3, 0.95, 3.9], look: [JX - 2.3, 1.4, 0], glide: true },
  // campamento
  { t: c[5], pos: [CX + 0.2, 2.1, 6.4], look: [CX + 0.2, 1.1, -0.4], cut: true },
  { t: T.carta - 0.2, pos: [CX - 0.55, 1.2, 2.9], look: [CX - 0.6, 0.85, 0.1] },
  { t: T.dice - 0.25, pos: [CX - 0.25, 1.35, 4.2], look: [CX - 0.25, 1.05, 1.1] },
  { t: T.temas - 0.15, pos: [CX - 0.25, 1.15, 3.55], look: [CX - 0.25, 1.05, 1.1] },
  { t: c[6], pos: [CX + 0.2, 1.7, 7.8], look: [CX + 0.2, 0.8, 0.3] },
  { t: T.empieza - 0.1, pos: [CX + 0.55, 1.0, 4.4], look: [CX + 0.55, 0.8, 0.3] },
  { t: T.nunca6 - 0.15, pos: [CX + 0.1, 2.2, 6.6], look: [CX + 0.1, 1.0, -0.5] },
  { t: T.nunca6 + 1.1, pos: [CX - 0.65, 0.9, 1.9], look: [CX - 0.65, 0.45, 0.1] },
  // búsqueda
  { t: c[7], pos: [BX - 0.9, 2.4, 8.0], look: [BX - 0.9, 1.5, -1], cut: true },
  { t: T.buscarlos - 0.2, pos: [BX + 0.66, 1.55, 3.1], look: [BX + 0.66, 1.4, 0] },
  { t: T.algunos - 0.15, pos: [BX + 1.82, 1.55, 3.1], look: [BX + 1.82, 1.4, 0], glide: true },
  { t: T.algunos - 0.1, pos: [BX + 1.4, 1.9, 5.4], look: [BX + 2.0, 1.35, 0] },
  { t: T.tampoco + 0.35, pos: [BX + 1.65, 0.9, 2.3], look: [BX + 1.8, 0.25, 0.75] },
  // laboratorio
  { t: c[8], pos: [LB + 0.2, 1.9, 5.0], look: [LB + 0.2, 1.3, -0.3], cut: true },
  { t: T.huesos - 0.2, pos: [LB - 0.35, 1.6, 1.35], look: [LB - 0.35, 0.95, -0.1] },
  { t: T.analisis - 0.2, pos: [LB + 0.85, 1.5, 3.0], look: [LB + 0.85, 1.3, -0.1] },
  { t: T.noSon - 0.3, pos: [LB + 0.35, 1.5, 6.0], look: [LB + 0.35, 1.2, -0.1] },
  // teorías
  { t: c[9], pos: [TX, 1.5, 2.3], look: [TX, 1.42, 0.2], cut: true },
  { t: c[9] + 0.95, pos: [TX, 1.9, 5.6], look: [TX, 1.4, -0.3] },
  { t: T.atacaron - 0.2, pos: [TX, 1.5, 4.4], look: [TX, 1.0, -1.0] },
  { t: T.otros - 0.1, pos: [TX - 0.95, 1.45, 2.35], look: [TX - 0.95, 1.25, 0] },
  { t: T.enfermos - 0.15, pos: [TX + 0.95, 1.45, 2.35], look: [TX + 0.95, 1.25, 0] },
  { t: T.nunca9 - 0.2, pos: [TX, 1.9, 5.6], look: [TX, 1.35, -0.3] },
  // excavación
  { t: c[10], pos: [DX, 2.3, 6.2], look: [DX, 1.0, -0.5], cut: true },
  { t: T.zona - 0.2, pos: [DX + 0.1, 1.5, 3.6], look: [DX, 0.6, 0.1] },
  { t: T.arqueologos + 0.1, pos: [DX + 0.2, 1.15, 2.5], look: [DX, 0.75, 0] },
  { t: T.pueblos - 0.25, pos: [DX, 3.2, 3.6], look: [DX, 0, 0] },
  { t: T.plazas - 0.1, pos: [DX, 11, 1.3], look: [DX, 0, 0], glide: true },
  { t: c[11], pos: [DX, 13.5, 1.6], look: [DX, 0, 0] },
  { t: T.equivocado - 0.2, pos: [DX, 8.5, 1.0], look: [DX, 0, 0] },
]);
k.follow(t => t < c[7] ? head.f : t < c[8] ? head.b : t < c[9] ? head.s : t < c[10] ? head.f : head.a);

// =====================================================================================
// CARTELES
// =====================================================================================
const at3 = (v, dy) => () => tmp2.copy(v).setY(v.y + dy);
tag({ text: 'Brasil, 1925', big: true, off: BIG, from: -0.4, to: T.ciudad0 - 0.2 });
tag({ text: '¿Una ciudad perdida?', big: true, off: BIG, from: T.ciudad0, to: T.nunca0 - 0.1 });
tag({ text: 'Nunca volvió', big: true, off: BIG, from: T.nunca0, to: c[1] });
tag({ text: 'Percy Fawcett', at: at3(head.f, 0.42), off: [150, -200], from: T.percy + 0.1, to: T.bolivia - 0.2 });
tag({ text: 'Su hijo Jack', at: at3(head.j, 0.4), off: [170, -250], from: T.bolivia - 0.1, to: c[2] });
tag({ text: '¿Una ciudad antigua?', big: true, off: BIG, from: T.ciudad2 - 0.1, to: T.zeta - 0.15 });
tag({ text: 'La ciudad Z', big: true, off: [540, 330], from: T.zeta, to: c[3] });
tag({ text: 'Años haciendo mapas', big: true, off: [540, 330], from: T.mapasR - 0.1, to: T.amigo - 0.3 });
tag({ text: 'Raleigh Rimell', at: at3(head.r, 0.4), off: [60, -230], from: T.raleigh - 0.1, to: c[4] });
tag({ text: 'Mato Grosso', big: true, off: BIG, from: T.mato - 0.1, to: T.xingu - 0.15 });
tag({ text: 'Rumbo al alto Xingu', big: true, off: BIG, from: T.xingu - 0.1, to: c[5] });
tag({ text: 'Mayo de 1925', big: true, off: BIG, from: c[5] + 0.1, to: T.carta - 0.2 });
tag({ text: 'La última carta', at: () => tmp2.copy(smallLetter.position).setY(smallLetter.position.y + 0.1), off: [120, -330], from: T.carta, to: T.dice - 0.3 });
tag({ text: 'Ahí empieza lo raro', big: true, off: BIG, from: T.empieza - 0.05, to: T.silencio - 0.1 });
tag({ text: 'Silencio', big: true, off: BIG, from: T.silencio - 0.05, to: T.nunca6 - 0.15 });
tag({ text: 'Nunca más se supo', big: true, off: BIG, from: T.nunca6, to: c[7] });
tag({ text: '13+ expediciones', big: true, off: [540, 360], from: T.trece - 0.05, to: T.algunos - 0.15 });
tag({ text: 'Algunos no volvieron', big: true, off: [540, 360], from: T.tampoco - 0.1, to: c[8] });
tag({ text: '1951', big: true, off: BIG, from: c[8] + 0.1, to: T.huesos - 0.2 });
tag({ text: 'Unos huesos', at: () => tmp2.set(LB - 0.35, 1.05, -0.1), off: [-60, -330], from: T.huesos, to: T.analisis - 0.2 });
tag({ text: 'No era Fawcett', big: true, off: [540, 360], from: T.noSon - 0.1, to: c[9] });
tag({ text: '¿Qué les pasó?', big: true, off: BIG, from: c[9] + 0.05, to: T.atacaron - 0.15 });
tag({ text: '¿Los atacaron?', big: true, off: BIG, from: T.atacaron - 0.1, to: T.otros - 0.15 });
tag({ text: '¿Hambre?', big: true, off: BIG, from: T.hambre - 0.2, to: T.enfermos - 0.15 });
tag({ text: '¿Enfermedad?', big: true, off: BIG, from: T.enfermos - 0.1, to: T.nunca9 - 0.15 });
tag({ text: 'Nunca se supo', big: true, off: BIG, from: T.nunca9, to: c[10] });
tag({ text: 'Alto Xingu', big: true, off: BIG, from: T.zona - 0.1, to: T.arqueologos - 0.1 });
tag({ text: 'Arqueólogos', at: at3(head.a, 0.42), off: [160, -220], from: T.arqueologos, to: T.pueblos - 0.3 });
tag({ text: 'Años 1250 a 1650', big: true, off: BIG, from: T.pueblos - 0.1, to: T.plazas - 0.15 });
tag({ text: 'Plazas', at: () => tmp2.set(DX + 0.0, 0, -3.1), off: [0, -120], from: T.plazas, to: c[11] - 0.1 });
tag({ text: 'Caminos', at: () => tmp2.set(DX + 1.0, 0, 1.2), off: [120, 80], from: T.caminos, to: c[11] - 0.1 });
tag({ text: '¿Tenía razón?', big: true, off: BIG, from: T.equivocado - 0.15, to: END + 1 });

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.5);
sfx(T.nunca0 - 0.1, 'riser_to', 0.9); sfx(T.nunca0 - 0.1, 'boom', 0.45);
for (let i = 0; i < 3; i++) sfx(T.mapas + 0.05 + i * 0.4, 'tap', 0.35);
sfx(T.zeta - 0.05, 'riser_to', 0.8); sfx(T.zeta - 0.05, 'boom', 0.45);
sfx(c[3] + 0.2, 'splash', 0.35);
sfx(T.dice - 0.2, 'pop', 0.6);
sfx(T.silencio - 0.05, 'hiss', 0.5);
sfx(VOZ6 - 0.02, 'riser_to', 0.9); sfx(VOZ6, 'boom', 0.5);
sfx(HELM_T + 0.45, 'thud', 0.6);
sfx(T.huesos, 'thud', 0.4);
sfx(T.noSon - 0.1, 'boom', 0.5);
sfx(T.atacaron - 0.1, 'boom', 0.4);
sfx(FOG9[0], 'whoosh', 0.8); sfx(T.nunca9, 'boom', 0.45);
sfx(VOZ10 - 0.02, 'riser_to', 0.9); sfx(VOZ10, 'boom', 0.5); sfx(T.plazas, 'boom', 0.35);
sfx(T.equivocado - 0.15, 'boom', 0.55);

k.run(frame);
