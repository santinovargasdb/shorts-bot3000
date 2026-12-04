// Episodio: Apolo 13 (abril de 1970). Cinco decorados lado a lado en x:
// CÁPSULA (0), ESPACIO (40), MÓDULO LUNAR (80), HOUSTON (120) y OCÉANO (160).
// Tres astronautas (los mismos toons viajan de decorado en decorado), los ingenieros de Houston y el aparato de cartón.
// Tiempos de out/apolo13/timing.json. Partículas con tamaños ABSOLUTOS (nada de setScalar sobre geometría de tamaño 1 sin querer).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture } from '/lib/decor.js';

const k = await setup('apolo13', { sky: [[0, '#5fb0ea'], [0.55, '#bfe6f7'], [1, '#fdf3d6']] });
const { scene, c, at, END, sfx, tag, BIG, glyph, glyphAt, sign, camera } = k;
const CX = 0, SX = 40, LX = 80, HX = 120, WX = 160;          // dónde está cada decorado
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const mat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, ...o });
const mixc = (a, b, u) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(u, 0, 1));
function rngf(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

// ---------- tiempos (palabras) ----------
const T = {
  estru: at('estruendo', 0), km: at('trescientos', 0), casa: at('casa', 0), pierde: at('pierde', 0),
  peor: at('peor', c[1]), explo: at('explosion', c[1]), aire2: at('aire', c[1]),
  salv: at('salvacion', c[2]), meterse: at('meterse', c[2]), modulo: at('modulo', c[2]), luna: at('luna', c[2]), bote: at('bote', c[2]),
  grados: at('grados', c[3]), filtros: at('filtros', c[3]), alcanz: at('alcanzan', c[3]),
  dia: at('dia', c[4]), suena: at('suena', c[4]), alarma: at('alarma', c[4]), dioxido: at('dioxido', c[4]),
  raro: at('raro', c[5]), cuadr: at('cuadrados', c[5]), agujero: at('agujero', c[5]), redondo: at('redondo', c[5]),
  tierra: at('tierra', c[6]), ingen: at('ingenieros', c[6]), invent: at('inventan', c[6]), adapt: at('adaptador', c[6]), bordo: at('bordo', c[6]), radio: at('radio', c[6]),
  carton: at('carton', c[7]), bolsas: at('bolsas', c[7]), plastico: at('plastico', c[7]), cinta: at('cinta', c[7]), mangu: at('manguera', c[7]), espacial: at('espacial', c[7]),
  feo: at('feo', c[8]), funciona: at('funciona', c[8]), limpia: at('limpia', c[8]),
  dias: at('dias', c[9]), capsula: at('capsula', c[9]), cae: at('cae', c[9]), pacifico: at('pacifico', c[9]), vivos: at('vivos', c[9]),
  famosa: at('famosa', c[10]), houston1: at('houston', c[10]), tenemos: at('tenemos', c[10]), real: at('real', c[10]), tuvimos: at('tuvimos', c[10]),
  explo2: at('explosion', c[11]), volv: at('volvieron', c[11]),
};
const SHAKE_END = c[2], CAP2 = c[1];            // la cápsula tiembla hasta que se pasan al módulo lunar
const EXPL = 1.4;                                // corte al espacio: la nube ya sale

// =====================================================================================
// CÁPSULA (x = 0): panel de instrumentos, manómetro de oxígeno, luces de alarma
// =====================================================================================
const cap = new THREE.Group(); scene.add(cap);
surface(cap, tex.tiles({ base: '#8d99aa', line: '#5f6b7c', n: 4 }, 10, 8), 16, 16, 0, 0.001, 3.5, true);
const WALLW = 7, WALLH = 5;
picture(cap, WALLW, WALLH, 0, WALLH / 2, -1.4, (g, W, H) => {
  const r = rngf(11); g.fillStyle = '#56667d'; g.fillRect(0, 0, W, H);
  const py = y => (1 - y / WALLH) * H, px = x => (x / WALLW + 0.5) * W;
  g.fillStyle = '#4a5970'; g.fillRect(0, 0, W, py(3.3)); g.fillStyle = '#3f4d63'; g.fillRect(0, 0, W, py(4.4));
  g.strokeStyle = '#2b3446'; g.lineWidth = 7;
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(px(i + 0.5), 0); g.lineTo(px(i + 0.5), H); g.stroke(); }
  for (const y of [1.0, 2.5, 3.3, 4.4]) { g.beginPath(); g.moveTo(0, py(y)); g.lineTo(W, py(y)); g.stroke(); }
  g.fillStyle = '#9aa7ba'; for (let i = 0; i < 140; i++) { g.beginPath(); g.arc(r() * W, r() * py(2.55), 5, 0, 7); g.fill(); }
  // tablero: módulos oscuros con interruptores, diales y luces
  for (let i = -3; i < 3; i++) {
    const x0 = px(i + 0.5) + 14, x1 = px(i + 1.5) - 14;
    g.fillStyle = '#2f394b'; g.beginPath(); g.roundRect(x0, py(2.45), x1 - x0, py(0.85) - py(2.45), 16); g.fill();
    g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.stroke();
    for (let row = 0; row < 3; row++) for (let q = 0; q < 8; q++) {
      const x = x0 + 26 + q * ((x1 - x0 - 52) / 7), y = py(2.28) + row * 38;
      g.fillStyle = ['#e6c04a', '#e9e9e9', '#4fb86a', '#d85040'][Math.floor(r() * 4)]; g.fillRect(x - 7, y - 11, 14, 22);
    }
    for (let q = 0; q < 3; q++) {
      const cx = x0 + 70 + q * 115, cy = py(1.72);
      g.fillStyle = '#f2f2ee'; g.beginPath(); g.arc(cx, cy, 36, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.stroke();
      const a = r() * 4 - 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * 28, cy - Math.cos(a) * 28); g.stroke();
    }
    for (let q = 0; q < 7; q++) { g.fillStyle = ['#4fb86a', '#e6c04a', '#6fb0ff'][q % 3]; g.beginPath(); g.arc(x0 + 30 + q * 38, py(1.12), 11, 0, 7); g.fill(); }
  }
}, 1800);
// caños y cables
for (const [y, col] of [[3.55, 0x9aa3ae], [0.55, 0x7d8896]]) { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 7, 12), flat(col)), 0.014); p.rotation.z = PI / 2; p.position.set(0, y, -1.3); cap.add(p); }
// luces de alarma (rojas, pulsan suave) y manómetro de oxígeno
const lamps = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map(x => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), basic(0x5a1010)), 0.014); m.position.set(x, 2.0, -1.28); cap.add(m); return m; });
function gaugeMesh(parent, x, y, z, r, label) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const face = picture(g, r * 2, r * 2, 0, 0, 0.01, (cg, W, H) => {
    cg.fillStyle = '#1e1428'; cg.beginPath(); cg.arc(W / 2, H / 2, W / 2, 0, 7); cg.fill(); cg.fillStyle = '#f5f2e8'; cg.beginPath(); cg.arc(W / 2, H / 2, W / 2 - 12, 0, 7); cg.fill();
    const arc = (a0, a1, col) => { cg.strokeStyle = col; cg.lineWidth = 22; cg.beginPath(); cg.arc(W / 2, H / 2, W / 2 - 42, -PI / 2 + a0, -PI / 2 + a1); cg.stroke(); };
    arc(-1.05, 0.0, '#4fb86a'); arc(0.0, 0.5, '#e6c04a'); arc(0.5, 1.05, '#d85040');
    cg.fillStyle = '#1e1428'; cg.font = `800 ${W * 0.2}px Montserrat`; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillText(label, W / 2, H * 0.74);
  }, 256);
  const nd = new THREE.Mesh(new THREE.PlaneGeometry(0.03, r * 0.8), mat(0x1e1428)); nd.geometry.translate(0, r * 0.4, 0); nd.position.z = 0.03; g.add(nd);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(r * 0.12, 14), mat(0x1e1428)); hub.position.z = 0.035; g.add(hub);
  return { g, nd };
}
const o2g = gaugeMesh(cap, -0.6, 2.28, -1.3, 0.27, 'O2');
const AL = (t, on, off) => lerp(on, off, 0); void AL;

// =====================================================================================
// ESPACIO (x = 40): la nave, la Tierra y la Luna
// =====================================================================================
const stars = picture(scene, 36, 30, SX, 3, -16, (g, W, H) => {
  const r = rngf(5); g.fillStyle = '#0a0f26'; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(W * 0.3, H * 0.65, 10, W * 0.3, H * 0.65, W * 0.7); gr.addColorStop(0, 'rgba(60,70,140,.35)'); gr.addColorStop(1, 'rgba(10,15,38,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 520; i++) { g.fillStyle = r() < 0.12 ? '#ffe9a8' : '#ffffff'; g.globalAlpha = 0.5 + r() * 0.5; g.beginPath(); g.arc(r() * W, r() * H, r() < 0.08 ? 3.2 : 1.6, 0, 7); g.fill(); }
}, 1024);
function planetTex(paint) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; paint(cv.getContext('2d'), 512, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const earthTex = planetTex((g, W, H) => {
  const r = rngf(21); g.fillStyle = '#2a78c9'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#4fa85a'; for (let i = 0; i < 9; i++) { g.beginPath(); const x = r() * W, y = H * 0.2 + r() * H * 0.6; g.ellipse(x, y, 30 + r() * 50, 18 + r() * 30, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#e8e0c0'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(r() * W, H * 0.5 + (r() - 0.5) * 120, 28, 12, 0.3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(r() * W, r() * H, 40 + r() * 40, 8 + r() * 8, r() * 0.6 - 0.3, 0, 7); g.fill(); }
});
const moonTex = planetTex((g, W, H) => {
  const r = rngf(8); g.fillStyle = '#b9bcc4'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#8f939c'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(r() * W, r() * H, 30 + r() * 40, 20 + r() * 25, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 24; i++) { const x = r() * W, y = r() * H, rr = 8 + r() * 22; g.fillStyle = '#7d818b'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.fillStyle = '#c9ccd3'; g.beginPath(); g.arc(x - 2, y - 2, rr * 0.78, 0, 7); g.fill(); }
});
const earth = outlined(new THREE.Mesh(new THREE.SphereGeometry(3.0, 40, 28), new THREE.MeshBasicMaterial({ map: earthTex })), 0.06); earth.position.set(SX + 2.0, -1.6, -9); scene.add(earth);
const moon = outlined(new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 22), new THREE.MeshBasicMaterial({ map: moonTex })), 0.05); moon.position.set(SX - 2.2, 4.0, -9); scene.add(moon);
// la nave: módulo lunar (dorado) + cápsula + módulo de servicio + motor
const ship = new THREE.Group(); ship.position.set(SX + 0.55, 1.4, 0); ship.scale.setScalar(0.9); scene.add(ship);
{
  const SM = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.35, 28), flat(0xeeece6)), 0.02); SM.rotation.z = PI / 2; ship.add(SM);
  for (const x of [-0.45, 0.2, 0.55]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.445, 0.445, 0.05, 28), flat(0x4a505c)), 0.01); b.rotation.z = PI / 2; b.position.x = x; ship.add(b); }
  const bell = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.5, 20), flat(0x8a7a5a)), 0.02); bell.rotation.z = -PI / 2; bell.position.x = 0.95; ship.add(bell);
  const CM = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.44, 0.62, 28), flat(0xd7d2c8)), 0.02); CM.rotation.z = PI / 2; CM.position.x = -1.0; ship.add(CM);
  const win_ = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), basic(0x6fb0ff)), 0.01); win_.position.set(-1.0, 0.2, 0.28); ship.add(win_);
  const lm = new THREE.Group(); lm.position.x = -1.72; ship.add(lm);
  block(lm, 0xd9a441, -0.35, 0.35, -0.3, 0.3, -0.35, 0.35, 0.02); block(lm, 0xc9ccd2, -0.12, 0.12, 0.3, 0.42, -0.12, 0.12, 0.014);
  block(lm, 0x2b2b2b, -0.36, -0.3, -0.12, 0.12, -0.14, 0.14, 0.01);
  for (const [sy, sz] of [[-1, 1], [-1, -1], [1, 1], [1, -1]]) { if (sy > 0) continue; const leg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.55, 6), flat(0x9a9fa8)), 0.006); leg.position.set(0.0, -0.45, sz * 0.4); leg.rotation.x = sz * 0.35; lm.add(leg); }
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 6), INK); ant.position.set(0.1, 0.65, 0); lm.add(ant);
}
// nube de gas que sale suave del costado, chorro de oxígeno y restos
const cloudP = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat(i % 3 === 0 ? 0xffb347 : 0xe9e4d8, { transparent: true, opacity: 0 })); m.visible = false; scene.add(m); return m; });
const vent = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(0xffffff, { transparent: true })); m.visible = false; scene.add(m); return m; });
const debris = Array.from({ length: 6 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.16 + 0.05 * (i % 3), 0.1, 0.12), flat(i % 2 ? 0xc9ccd2 : 0xd9a441)), 0.012); m.visible = false; scene.add(m); return m; });
const panelFly = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.22), flat(0xeeece6)), 0.012); panelFly.visible = false; scene.add(panelFly);
function spaceFx(t) {
  const org = tmp.set(SX + 0.55 + 0.35, 1.4 + 0.42, 0.35);      // costado del módulo de servicio
  cloudP.forEach((m, i) => {
    const u = (t - EXPL + 0.05 - i * 0.08) / 2.2; m.visible = u > 0 && u < 1; if (!m.visible) return;
    const d = 0.2 + 1.0 * sm(u);
    m.position.set(org.x + d * (0.45 + 0.35 * Math.sin(i * 1.9)), org.y + d * (0.55 + 0.2 * Math.cos(i * 2.3)), org.z + 0.25 + 0.15 * (i % 3));
    const rr = 0.12 + (0.3 + 0.05 * (i % 3)) * sm(u); m.scale.setScalar(rr); m.material.opacity = 0.85 * Math.min(1, u * 5) * (1 - prog(u, 0.45, 1));
  });
  vent.forEach((m, i) => {
    const u = ((t - EXPL - 0.3) * 0.9 + i / vent.length) % 1, on = t > EXPL + 0.3; m.visible = on; if (!on) return;
    m.position.set(org.x + 0.05 + 1.5 * u * (0.7 + 0.3 * Math.sin(i * 2.1)), org.y + 0.1 + 1.6 * u + 0.1 * Math.sin(i * 3 + t * 3), org.z + 0.1 * Math.sin(i));
    m.scale.setScalar(0.8 + 1.4 * u); m.material.opacity = 0.9 * (1 - u);
  });
  debris.forEach((m, i) => {
    const u = (t - EXPL - 0.1 - 0.05 * i) / 3.0; m.visible = u > 0 && u < 1.4; if (!m.visible) return;
    m.position.set(org.x + 0.3 + 1.8 * u * (0.6 + 0.15 * i), org.y + 0.3 + 1.0 * u * (1 - 0.3 * i), 0.3 - 0.15 * i); m.rotation.set(t * 2 + i, t * 1.6, t * 2.6 + i);
  });
  { const u = (t - EXPL) / 3.5; panelFly.visible = u > 0 && u < 1; if (panelFly.visible) { panelFly.position.set(org.x + 0.1 + 2.0 * u, org.y + 0.2 + 1.5 * u, 0.5 + 1.0 * u); panelFly.rotation.set(t * 1.4, t * 0.9, t * 1.9); } }
  ship.rotation.z = 0.05 * Math.sin(t * 1.3) - 0.03 * sm((t - EXPL) / 2); ship.position.y = 1.4 + 0.06 * Math.sin(t * 1.1); ship.position.x = SX + 0.55 + 0.04 * Math.sin(t * 0.8);
  earth.rotation.y = t * 0.05; moon.rotation.y = -t * 0.03;
}

// =====================================================================================
// MÓDULO LUNAR (x = 80): papel dorado, frío, medidor de CO2, filtros
// =====================================================================================
const lm = new THREE.Group(); scene.add(lm);
surface(lm, tex.tiles({ base: '#9aa3b2', line: '#6b7586', n: 4 }, 10, 8), 16, 16, LX, 0.001, 3.5, true);
picture(lm, 7, 5, LX, 2.5, -1.4, (g, W, H) => {
  const r = rngf(31); g.fillStyle = '#c99a2c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H, w = 60 + r() * 160, h = 50 + r() * 130; g.fillStyle = ['#d9ab3a', '#b98a22', '#cfd2d8', '#e3b948', '#9a7418'][Math.floor(r() * 5)]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + r() * 20); g.lineTo(x + w - r() * 30, y + h); g.lineTo(x + r() * 20, y + h - r() * 20); g.closePath(); g.fill(); }
  g.strokeStyle = 'rgba(80,55,10,.55)'; g.lineWidth = 3; for (let i = 0; i < 90; i++) { g.beginPath(); const x = r() * W, y = r() * H; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 120, y + (r() - 0.5) * 90); g.stroke(); }
  g.fillStyle = '#4a3a12'; for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(r() * W, r() * H, 5, 0, 7); g.fill(); }
}, 1500);
block(lm, 0x4a525f, LX - 2.2, LX + 2.2, 0, 0.5, -1.3, -1.45, 0.02);                 // zócalo
for (const [x, y] of [[-0.55, 2.25], [0.1, 2.25], [0.75, 2.25]]) block(lm, 0x2f394b, LX + x - 0.26, LX + x + 0.26, y - 0.2, y + 0.2, -1.3, -1.38, 0.016);   // tablero chico arriba
for (let i = 0; i < 9; i++) { const x = LX - 0.7 + (i % 3) * 0.65 + (i % 3 === 0 ? 0 : 0), y = 2.25 + (i % 2 ? 0.06 : -0.06); const d = new THREE.Mesh(new THREE.CircleGeometry(0.025, 8), mat([0x4fb86a, 0xe6c04a, 0xe9e9e9][i % 3])); d.position.set(x + (i % 3) * 0.0 - 0.0, y - 0.0, -1.29); lm.add(d); }
// ventana triangular con la Luna
picture(lm, 0.7, 0.7, LX - 1.55, 2.6, -1.29, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.beginPath(); g.moveTo(W * 0.5, 4); g.lineTo(W - 4, H - 4); g.lineTo(4, H - 4); g.closePath(); g.fill();
  g.fillStyle = '#0a0f26'; g.beginPath(); g.moveTo(W * 0.5, 30); g.lineTo(W - 30, H - 24); g.lineTo(30, H - 24); g.closePath(); g.fill();
  g.fillStyle = '#c9ccd3'; g.beginPath(); g.arc(W * 0.5, H * 0.62, W * 0.2, 0, 7); g.fill(); g.fillStyle = '#9a9ea8'; g.beginPath(); g.arc(W * 0.46, H * 0.58, W * 0.05, 0, 7); g.fill();
}, 256);
// escotilla redonda que se abre
const hatch = new THREE.Group(); hatch.position.set(LX + 1.55, 1.65, -1.28); lm.add(hatch);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 10, 36), flat(0x6b7586)), 0.016); hatch.add(ring);
  const tunnel = new THREE.Mesh(new THREE.CircleGeometry(0.48, 32), mat(0x1b2a45)); tunnel.position.z = 0.005; hatch.add(tunnel); }
const hatchDoor = new THREE.Group(); hatchDoor.position.set(LX + 1.55 - 0.5, 1.65, -1.2); lm.add(hatchDoor);
{ const d = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), flat(0x9aa3b2)), 0.02); d.position.x = 0.5; hatchDoor.add(d);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 24), mat(0x1e1428)); hd.position.set(0.5, 0, 0.01); hatchDoor.add(hd); }
// socket redondo del sistema de aire (donde no entra el filtro cuadrado)
const socket = new THREE.Group(); socket.position.set(LX - 0.25, 2.05, -1.25); socket.scale.setScalar(0.8); lm.add(socket);
{ const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 10, 32), flat(0x9aa3b2)), 0.014); socket.add(rim);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), mat(0x1e1428)); hole.position.z = 0.005; socket.add(hole);
  const lbl = sign('LM', 0.22, 0.12, { bg: '#e6c04a' }); lbl.position.set(0, -0.5, 0.01); socket.add(lbl); }
// medidor de CO2 (barra que sube y se pone roja)
const co2 = new THREE.Group(); co2.position.set(LX - 1.2, 0, -1.25); lm.add(co2);
block(co2, 0x1e1428, -0.14, 0.14, 1.25, 2.5, 0.0, 0.02, 0.01);
const co2Fill = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1), basic(0x4fb86a)); co2Fill.position.set(0, 1.3, 0.04); co2.add(co2Fill);
{ const l = sign('CO2', 0.4, 0.2, { bg: '#f5f2e8' }); l.position.set(0, 1.05, 0.03); co2.add(l); }
const alarmLamp = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), basic(0x5a1010)), 0.016); alarmLamp.position.set(LX - 0.4, 2.45, -1.2); lm.add(alarmLamp);
// estante con los 2 filtros redondos
const rack = new THREE.Group(); rack.position.set(LX + 1.5, 0, -1.1); lm.add(rack);
block(rack, 0x4a525f, -0.45, 0.45, 0.92, 0.98, -0.1, 0.35, 0.014); block(rack, 0x4a525f, -0.45, -0.4, 0.98, 1.6, -0.1, 0.35, 0.014); block(rack, 0x4a525f, 0.4, 0.45, 0.98, 1.6, -0.1, 0.35, 0.014);
for (const x of [-0.18, 0.18]) { const cyl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 22), flat(0xdfe3ea)), 0.014); cyl.rotation.x = PI / 2; cyl.position.set(x, 1.13, 0.1); rack.add(cyl); const cap_ = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), mat(0x6b7586)); cap_.position.set(x, 1.13, 0.255); rack.add(cap_); }
// salvavidas (aparece con "bote salvavidas")
const buoy = new THREE.Group(); buoy.position.set(LX, 2.55, -1.2); lm.add(buoy);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.1, 10, 28), flat(0xe0453a)), 0.014); buoy.add(ring);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; const w = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.17, 0.17), flat(0xffffff)), 0.01); w.position.set(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0); w.rotation.z = a; buoy.add(w); } }
// filtro cuadrado de la cápsula
const sq = new THREE.Group(); scene.add(sq);
block(sq, 0xdfe3ea, -0.17, 0.17, -0.17, 0.17, -0.17, 0.17, 0.016);
{ const lb = sign('CÁPSULA', 0.3, 0.1, { bg: '#e6c04a' }); lb.position.set(0, 0, 0.18); sq.add(lb); }
sq.visible = false;
// el aparato de cartón, bolsas, cinta y manguera (para el módulo lunar y para la mesa de Houston)
function makeAdapter() {
  const g = new THREE.Group();
  block(g, 0xdfe3ea, -0.17, 0.17, -0.17, 0.17, -0.17, 0.17, 0.016);
  block(g, 0xc79a63, -0.24, 0.24, -0.34, -0.17, -0.24, 0.24, 0.016);
  const bag = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), flat(0xf7fbff, { transparent: true, opacity: 0.85 })), 0.012); bag.scale.set(1, 0.8, 0.8); bag.position.set(0.2, 0.05, 0.12); g.add(bag);
  for (const y of [-0.06, 0.1]) { const tp = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.045, 0.4), flat(0xb9b9b0)), 0.008); tp.position.y = y; g.add(tp); }
  const curve = new THREE.CatmullRomCurve3([V(-0.05, 0.17, 0.0), V(-0.15, 0.4, 0.12), V(-0.45, 0.5, 0.1), V(-0.6, 0.3, 0.05)]);
  const hose = outlined(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.035, 8), flat(0xc9ced6)), 0.01); g.add(hose);
  return g;
}
const gadgetLM = makeAdapter(); scene.add(gadgetLM); gadgetLM.visible = false;
const xMark = glyph('X', '#ff4a3a', 0.5), okMark = glyph('✓', '#59c36a', 0.6), qMark = glyph('?', '#ffd23a', 0.5), bang = glyph('!', '#ffd23a', 0.5);
const bulb = glyph('!', '#ffd23a', 0.5);

// =====================================================================================
// HOUSTON (x = 120): sala de control, pantalla grande, mesa con el invento
// =====================================================================================
const hou = new THREE.Group(); scene.add(hou);
surface(hou, tex.tiles({ base: '#7d8799', line: '#5a6475', n: 5 }, 10, 8), 20, 18, HX, 0.001, 3.0, true);
surface(hou, tex.tiles({ base: '#3d4d6b', line: '#2c3956', n: 6 }, 7, 3), 20, 8, HX, 4.0, -2.2);
picture(hou, 3.4, 1.9, HX, 3.15, -2.17, (g, W, H) => {
  g.fillStyle = '#0d1630'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(111,176,255,.25)'; g.lineWidth = 2;
  for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(i * W / 10, 0); g.lineTo(i * W / 10, H); g.stroke(); } for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * H / 6); g.lineTo(W, i * H / 6); g.stroke(); }
  g.fillStyle = '#2a78c9'; g.beginPath(); g.arc(W * 0.16, H * 0.55, H * 0.2, 0, 7); g.fill(); g.fillStyle = '#4fa85a'; g.beginPath(); g.arc(W * 0.12, H * 0.5, H * 0.07, 0, 7); g.fill();
  g.fillStyle = '#b9bcc4'; g.beginPath(); g.arc(W * 0.84, H * 0.45, H * 0.11, 0, 7); g.fill();
  g.strokeStyle = '#ffd23a'; g.lineWidth = 6; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(W * 0.24, H * 0.45); g.bezierCurveTo(W * 0.45, H * 0.05, W * 0.8, H * 0.1, W * 0.86, H * 0.35); g.bezierCurveTo(W * 0.9, H * 0.7, W * 0.5, H * 0.95, W * 0.22, H * 0.66); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#e0453a'; g.beginPath(); g.moveTo(W * 0.62, H * 0.1); g.lineTo(W * 0.66, H * 0.18); g.lineTo(W * 0.58, H * 0.18); g.closePath(); g.fill();
  g.lineWidth = 12; g.strokeStyle = '#1e1428'; g.strokeRect(6, 6, W - 12, H - 12);
}, 1024);
const monitors = [];
for (const [x, z, w] of [[-3.4, -1.55, 1.0], [-2.2, -1.55, 1.0], [-1.0, -1.55, 1.0], [1.0, -1.55, 1.0], [2.2, -1.55, 1.0], [3.4, -1.55, 1.0]]) {   // consolas del fondo
  block(hou, 0x3b4660, HX + x - w / 2, HX + x + w / 2, 0, 0.8, z, z + 0.6, 0.02);
  for (const dx of [-0.25, 0.25]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.28), mat(0x37d3a0)); m.position.set(HX + x + dx, 1.12, z + 0.1); m.rotation.x = -0.12; hou.add(m); monitors.push(m);
    block(hou, 0x1e1428, HX + x + dx - 0.2, HX + x + dx + 0.2, 0.84, 1.28, z + 0.02, z + 0.08, 0.01); }
}
for (const x of [-1.9, 1.9]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), mat(0x37a6d3)); m.position.set(HX + x, 2.5, -2.15); hou.add(m); monitors.push(m); block(hou, 0x1e1428, HX + x - 0.5, HX + x + 0.5, 2.15, 2.85, -2.17, -2.2, 0.012); }
// mesa
const tableTop = new THREE.Group(); hou.add(tableTop);
block(hou, 0x7a4b2a, HX - 0.85, HX + 0.85, 0.74, 0.8, 0.6, 1.5, 0.02);
for (const [x, z] of [[-0.78, 0.66], [0.78, 0.66], [-0.78, 1.44], [0.78, 1.44]]) block(hou, 0x4a3222, HX + x - 0.03, HX + x + 0.03, 0, 0.74, z - 0.03, z + 0.03, 0.01);
const plano = sign('PLANO', 0.5, 0.35, { bg: '#bcd6f2' }); plano.position.set(HX - 0.45, 0.815, 1.05); plano.rotation.x = -PI / 2; plano.rotation.z = 0.2; scene.add(plano);
const itCarton = block(scene, 0xc79a63, -0.28, 0.28, 0, 0.035, -0.2, 0.2, 0.014); itCarton.position.set(HX - 0.45, 0.8, 1.1);
const itBag1 = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), flat(0xf7fbff)), 0.01); itBag1.scale.set(1.35, 0.38, 0.95); itBag1.position.set(HX - 0.1, 0.87, 1.05); scene.add(itBag1);
const itBag2 = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), flat(0xeaf2fb)), 0.01); itBag2.scale.set(1.35, 0.38, 0.95); itBag2.position.set(HX + 0.12, 0.86, 1.2); scene.add(itBag2);
const itTape = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.04, 10, 22), flat(0xe6c04a)), 0.01); itTape.rotation.x = PI / 2; itTape.position.set(HX + 0.55, 0.85, 1.05); scene.add(itTape);
const itHose = outlined(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.3, 0, 0), V(-0.1, 0.06, 0.1), V(0.1, 0, -0.1), V(0.3, 0.05, 0.05)]), 24, 0.035, 8), flat(0xc9ced6)), 0.01); itHose.position.set(HX + 0.0, 0.84, 1.3); scene.add(itHose);
const itCan = block(scene, 0xdfe3ea, -0.13, 0.13, 0, 0.26, -0.13, 0.13, 0.014); itCan.position.set(HX - 0.7, 0.8, 1.35);
const gadgetH = makeAdapter(); gadgetH.position.set(HX + 0.45, 0.98, 1.0); gadgetH.scale.set(-0.75, 0.75, 0.75); scene.add(gadgetH); gadgetH.visible = false;
const rings = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 40), mat(0xffffff, { transparent: true, opacity: 0, side: THREE.DoubleSide })); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// OCÉANO (x = 160): mar, barco, paracaídas, cápsula, balsa
// =====================================================================================
const wcv = document.createElement('canvas'); wcv.width = wcv.height = 256;
{ const g = wcv.getContext('2d'), r = rngf(17); g.fillStyle = '#2f86c9'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#7cc4f0'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 7, x + 28, y); g.stroke(); } }
const wt = new THREE.CanvasTexture(wcv); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(14, 10); wt.colorSpace = THREE.SRGBColorSpace;
surface(scene, wt, 60, 40, WX, 0, -5, true);
k.cloud(WX - 3.5, 5.2, -11, 1.1); k.cloud(WX + 3.0, 6.4, -11, 0.9); k.cloud(WX - 0.5, 7.2, -11, 0.8); k.birds([[WX, 5.0, 2], [WX, 5.8, 8]]);
{ const ship2 = new THREE.Group(); ship2.position.set(WX + 2.6, 0.3, -12); scene.add(ship2);
  block(ship2, 0x6b7586, -2.0, 2.0, 0, 0.75, -0.6, 0.6, 0.03); block(ship2, 0x9aa3b2, -2.1, 2.1, 0.75, 0.9, -0.7, 0.7, 0.03); block(ship2, 0x7d8899, 0.8, 1.6, 0.9, 1.7, -0.3, 0.3, 0.03);
  block(ship2, 0xe0453a, -1.8, 0.4, 0.78, 0.82, -0.1, 0.1, 0.005); }
// cápsula con paracaídas
const chuteCol = [0xe8782a, 0xf7f1e4, 0xe8782a];
const capsule = new THREE.Group(); scene.add(capsule);
{ const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.62, 0.9, 28), flat(0xd7d2c8)), 0.02); body.position.y = 0.45; capsule.add(body);
  const shield = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.64, 0.12, 28), flat(0x4a3a2a)), 0.016); shield.position.y = 0.03; capsule.add(shield);
  const wd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), basic(0x6fb0ff)), 0.01); wd.position.set(0, 0.5, 0.47); capsule.add(wd);
  const top = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.2, 0.12, 16), flat(0x8a8f99)), 0.01); top.position.y = 0.94; capsule.add(top); }
const chutes = chuteCol.map((col, i) => { const g = new THREE.Group(); scene.add(g);
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 12, 0, PI * 2, 0, PI / 2), flat(col, { side: THREE.DoubleSide })), 0.02); g.add(dome);
  const lines = [-0.6, 0, 0.6].map(dx => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 5), INK); g.add(l); return [l, dx]; });
  return { g, lines, i }; });
const splashRing = new THREE.Mesh(new THREE.RingGeometry(0.78, 1, 40), mat(0xffffff, { transparent: true, opacity: 0, side: THREE.DoubleSide })); splashRing.rotation.x = -PI / 2; splashRing.visible = false; scene.add(splashRing);
const splashRing2 = splashRing.clone(); splashRing2.material = splashRing.material.clone(); scene.add(splashRing2);
const drops = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(0xdff3ff, { transparent: true })); m.visible = false; scene.add(m); return m; });
const raft = new THREE.Group(); raft.position.set(WX + 0.55, 0.12, 0.2); scene.add(raft);
{ const tor = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.16, 12, 36), flat(0xf2c230)), 0.016); tor.rotation.x = PI / 2; tor.position.y = 0.1; raft.add(tor);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(0.95, 36), mat(0xe0a020)); fl.rotation.x = -PI / 2; fl.position.y = 0.06; raft.add(fl); }

// =====================================================================================
// PERSONAJES
// =====================================================================================
const lovell = makeToon({ shirt: 0xf1f2f4, hair: 0x3a2a1c, detail: ['collar', 'badge'] });
const swigert = makeToon({ shirt: 0x7fb2e0, hair: 0x15151a, detail: ['collar', 'badge'] });
const haise = makeToon({ shirt: 0xe3dccb, hair: 0x8a5a2c, detail: ['collar', 'belt'] });
const AS = [swigert, lovell, haise]; AS.forEach(a => scene.add(a.root));
cap.add(lovell.root, swigert.root, haise.root);
const eng = [
  makeToon({ shirt: 0xf4f4f0, hair: 0x23262d, detail: ['collar', 'tie'], mustache: true }),
  makeToon({ shirt: 0xf4f4f0, hair: 0x9aa0a8, detail: ['collar', 'tie'] }),
  makeToon({ shirt: 0xe7eef7, hair: 0x6b4a2a, detail: ['collar', 'tie', 'buttons'] }),
  makeToon({ shirt: 0xf4f4f0, hair: 0x2b2118, detail: ['collar', 'tie'], mustache: true }),
  makeToon({ shirt: 0xdfe8f2, hair: 0xc98a3a, detail: ['collar', 'tie'] }),
];
eng.forEach(e => scene.add(e.root));
const Hd = { s: V(0, 0, 0), l: V(0, 0, 0), h: V(0, 0, 0), e0: V(0, 0, 0), e1: V(0, 0, 0), e2: V(0, 0, 0) };
const Pz = (toon, o, t, kk) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, 0.4 + kk * 0.7), ...o }, t, kk)); };

// ---------- fases de los astronautas ----------
const T_LM = c[2], T_LM2 = c[3], T_HOU = c[6], T_LMB = c[8], T_SEA = c[9], T_CAPF = c[10];
const FA = lin(0, 0, 1);

function poseAstros(t) {
  AS.forEach(a => { a.root.visible = false; });
  const idx = { S: 0, L: 1, H: 2 };
  const [S, L, H] = AS;
  if (t < T_LM) {                                                         // CÁPSULA: sacudida, alarmas, manómetro
    const dx = [-0.55, 0, 0.55], early = t < CAP2, shk = early ? 1 : lerp(0.7, 0.25, prog(t, CAP2, T_LM));
    AS.forEach((a, i) => {
      const x = dx[i], z = i === 1 ? 0.15 : 0, ph = t * (31 + 4 * i) + i * 2;
      let p;
      if (early) p = { x, z, face: [0.3, 0, -0.3][i], y: 0.035 * Math.sin(ph) * shk, lean: 0.1 * Math.sin(ph * 0.8) * shk, tilt: 0.12 * Math.sin(ph * 0.6),
        look: V(x, 1.3, 9), handL: V(x - 0.3, 1.95 + 0.1 * Math.sin(ph), 0.25), handR: V(x + 0.3, 1.95 + 0.1 * Math.cos(ph), 0.25), wL: 1, wR: 1,
        ...moodAt(t, [[0, 'surprised'], [1.0, 'worried']]) };
      else {
        const point = back(lin(t, T.peor, T.peor + 0.4)), pt = win(t, T.peor + 0.1, T.aire2, 0.2);
        p = { x, z, face: [0.3, 0, -0.3][i], y: 0.02 * Math.sin(ph) * shk, lean: 0.06 * Math.sin(ph * 0.8) * shk, tilt: 0.1 * Math.sin(ph * 0.6),
          look: i === 0 ? (t < T.aire2 ? V(-0.6, 2.28, 0.5) : V(x, 1.3, 9)) : i === 2 ? V(-0.3, 1.9, 1.5) : V(x, 1.5, 9),
          ...(i === 0 ? { handR: V(-0.5, 2.0, -0.1), wR: Math.max(point * 1, pt), handL: V(x - 0.3, 1.1, 0.3), wL: 0.6 }
            : i === 1 ? { handL: V(x - 0.3, 1.75, 0.1), handR: V(x + 0.3, 1.75, 0.1), wL: 1, wR: 1 }
              : { handR: V(x - 0.08, 1.3, 0.3), wR: 1, handL: V(x + 0.3, 1.0, 0.3), wL: 0.5 }),
          ...moodAt(t, [[CAP2, 'worried'], [T.explo, 'surprised'], [T.aire2, 'worried']]) };
      }
      Pz(a, p, t, i);
    });
    S.head.getWorldPosition(Hd.s); L.head.getWorldPosition(Hd.l); H.head.getWorldPosition(Hd.h);
  } else if (t < T_HOU) {                                                 // MÓDULO LUNAR
    const dx = [-0.58, 0, 0.58];
    AS.forEach((a, i) => {
      const x = LX + dx[i], shiv = win(t, T_LM2 - 0.05, T.suena, 0.4), ph = t * 47 + i * 3;
      let p = { x, z: 0, face: [0.3, 0, -0.3][i], look: V(x, 1.3, 9), mood: 'neutral' };
      if (t < T_LM2) {                                                    // f3: se meten y aparece el salvavidas
        const opened = prog(t, T.meterse, T.meterse + 0.4), glad = prog(t, T.bote, T.bote + 0.3);
        p.look = t < T.modulo ? V(hatch.position.x, 1.6, 1.4) : V(x, 1.4, 6);
        p.handL = talk(t, x, 0, -1, i); p.wL = 0.85; p.handR = talk(t, x, 0, 1, i + 1); p.wR = 0.85;
        if (i === 0) { p.handR = V(x + 0.55, 1.5, 0.3); p.wR = back(lin(t, T.meterse - 0.1, T.meterse + 0.3)) * (1 - glad); }
        if (i === 1) { p.handR = V(x + 0.3, 1.9, 0.3); p.wR = glad; p.look = V(x, 2.2, 3.0); }
        if (i === 2) { p.handR = V(x + 0.35, 1.55, 0.3); p.wR = win(t, T.modulo - 0.2, T.modulo + 1.2, 0.25); }
        p.y = hop(t, T.bote + 0.1 * i, 0.12); p.squash = settle(t, T.bote + 0.4) * breathe(t, i);
        Object.assign(p, moodAt(t, [[0, 'neutral'], [T.bote, 'happy']]));
        void opened;
      } else if (t < T.dia) {                                             // f4: frío, filtros que no alcanzan
        p.lean = 0.07 * Math.sin(ph) * shiv; p.tilt = 0.1 * Math.sin(ph * 0.7) * shiv; p.y = 0.012 * Math.sin(ph * 1.3);
        p.handL = V(x + 0.12, 1.08, 0.32); p.wL = 1; p.handR = V(x - 0.12, 1.08, 0.32); p.wR = 1;
        p.look = V(x, 1.4, 6); p.mood = 'worried';
        if (i === 2 && t > T.filtros - 0.2) { p.handR = V(LX + 1.35, 1.4, -0.1); p.wR = back(lin(t, T.filtros - 0.2, T.filtros + 0.3)); p.look = V(LX + 1.5, 1.3, 1.5); }
        if (i === 0 && t > T.alcanz - 0.3) p.look = V(LX + 1.5, 1.3, 1.5);
      } else if (t < c[5]) {                             // f5: la alarma
        const al = prog(t, T.suena, T.suena + 0.25);
        p.lean = 0.05 * Math.sin(ph) * (1 - al); p.tilt = 0.08 * Math.sin(ph * 0.7);
        p.handL = V(x + 0.12, 1.08, 0.32); p.wL = 1 - al; p.handR = V(x - 0.12, 1.08, 0.32); p.wR = 1 - al;
        if (al > 0) { p.handL = talk(t, x, 0, -1, i); p.wL = al; p.handR = V(x + 0.3, 1.5, 0.3); p.wR = al * 0.8; }
        p.look = al > 0 ? (t < T.dioxido ? V(alarmLamp.position.x, 2.5, 1.2) : V(co2.position.x + 0.1, 2.0, 1.2)) : V(x, 1.4, 6);
        p.y = hop(t, T.suena + 0.04 * i, 0.15, 0.4); p.squash = settle(t, T.suena + 0.4, 0.1);
        Object.assign(p, moodAt(t, [[0, 'worried'], [T.suena, 'surprised'], [T.dioxido, 'worried']]));
      } else {                                                            // f6: cuadrado vs redondo
        const hold = back(lin(t, T.raro + 0.5, T.raro + 0.9)), tryT = win(t, T.agujero - 0.1, T.redondo + 0.7, 0.2);
        p.lean = 0.02 * Math.sin(ph); p.look = V(x, 1.4, 6);
        if (i === 0) { p.handR = V(x + 0.32, 1.35, 0.45); p.wR = hold; p.handL = V(x - 0.1, 1.2, 0.4); p.wL = hold * 0.7; p.look = V(x + 0.3, 1.4, 1.4); }
        if (i === 1) { p.look = V(x - 0.65, 1.3, 1.5); p.handL = V(x - 0.3, 1.0, 0.3); p.wL = 0.8; p.handR = V(x + 0.3, 1.7, 0.2); p.wR = win(t, T.agujero, c[6], 0.2); }
        if (i === 2) { p.look = V(x - 0.65, 1.3, 1.5); p.handR = V(x + 0.3, 1.6, 0.2); p.wR = tryT; }
        p.y = hop(t, T.agujero + 0.2 + 0.05 * i, 0.1);
        Object.assign(p, moodAt(t, [[0, 'worried'], [T.cuadr, 'surprised'], [T.agujero, 'worried']]));
      }
      Pz(a, p, t, i);
    });
    S.head.getWorldPosition(Hd.s); L.head.getWorldPosition(Hd.l); H.head.getWorldPosition(Hd.h);
  } else if (t < T_LMB) { return; }                                       // HOUSTON: los astronautas no están
  else if (t < T_SEA) {                                                   // módulo lunar: funciona
    const dx = [-0.58, 0, 0.58], ok = prog(t, T.funciona, T.funciona + 0.3);
    AS.forEach((a, i) => {
      const x = LX + dx[i], ph = t * 3 + i;
      let p = { x, z: 0, face: [0.3, 0, -0.3][i], look: V(x, 1.4, 6), squash: breathe(t, i) };
      if (i === 0) { p.handL = V(x + 0.3, 1.0, 0.45); p.wL = 1; p.handR = V(x - 0.08, 1.0, 0.45); p.wR = 1; p.look = t < T.funciona ? V(x + 0.3, 1.4, 1.3) : V(x, 1.5, 6); }
      else if (i === 1) { p.look = V(x - 0.7, 1.4, 1.3); p.handR = V(x + 0.32, 1.85 * ok + 1.1 * (1 - ok), 0.3); p.wR = ok; p.handL = talk(t, x, 0, -1, i); p.wL = 0.7; }
      else { p.look = V(x - 1.2, 1.4, 1.3); p.handL = V(x + 0.3, 1.0 + 0.9 * ok, 0.3); p.wL = ok; p.handR = talk(t, x, 0, 1, i); p.wR = 0.7; }
      p.y = hop(t, T.funciona + 0.05 * i, 0.16 + 0.04 * i) + hop(t, T.limpia + 0.05 * i, 0.12);
      p.tilt = 0.05 * Math.sin(ph) + 0.1 * ok * Math.sin(t * 6 + i);
      Object.assign(p, moodAt(t, [[0, 'worried'], [T.feo, 'surprised'], [T.funciona, 'happy']]));
      Pz(a, p, t, i);
    });
    S.head.getWorldPosition(Hd.s); L.head.getWorldPosition(Hd.l); H.head.getWorldPosition(Hd.h);
  } else if (t < T_CAPF) {                                                // OCÉANO: en la balsa, saludan
    const dx = [-0.55, 0, 0.55], on = t >= T.vivos - 0.8;
    if (!on) return;
    AS.forEach((a, i) => {
      const x = WX + 0.55 + dx[i], u = popIn(t, T.vivos - 0.8, END + 5);
      const p = { x, y: 0.28, z: 0.25, face: [0.25, 0, -0.25][i], squash: Math.max(u, 0.01) * breathe(t, i), look: V(x, 1.5, 6), mood: 'happy',
        handR: V(x + 0.3, 1.85 + 0.05 * Math.sin(t * 9 + i), 0.25), wR: 1, handL: V(x - 0.3, i === 1 ? 1.85 + 0.05 * Math.sin(t * 9) : 1.0, 0.25), wL: i === 1 ? 1 : 0.7 };
      p.y += hop(t, T.vivos - 0.8 + 0.08 * i, 0.18);
      Pz(a, p, t, i);
    });
    S.head.getWorldPosition(Hd.s); L.head.getWorldPosition(Hd.l); H.head.getWorldPosition(Hd.h);
  } else {                                                                // CÁPSULA otra vez: la frase por radio y el festejo
    const dx = [-0.55, 0, 0.55], spS = win(t, T.houston1 - 0.2, T.real - 0.1, 0.25), spL = win(t, T.real - 0.1, c[11], 0.25), glad = prog(t, c[11], c[11] + 0.4);
    AS.forEach((a, i) => {
      const x = dx[i];
      let p = { x, z: i === 1 ? 0.15 : 0, face: [0.3, 0, -0.3][i], squash: breathe(t, i), look: V(x, 1.4, 9) };
      if (t < c[11]) {
        p.handL = talk(t, x, 0, -1, i); p.wL = 0.7; p.handR = talk(t, x, 0, 1, i); p.wR = 0.7; p.mood = 'neutral';
        if (i === 0) { p.handR = V(x + 0.26, 1.5, 0.2); p.wR = spS; p.look = V(x, 1.5, 6); p.mood = 'worried'; p.tilt = 0.05; p.lean = 0.05 * spS; }
        if (i === 1) { p.handR = V(x + 0.26, 1.5, 0.2); p.wR = spL; p.look = spS > 0.5 ? V(-0.72, 1.5, 3) : V(x, 1.5, 6); p.mood = spL > 0.5 ? 'worried' : 'neutral'; }
        if (i === 2) { p.look = V(x, 1.5, 6); p.mood = 'worried'; }
      } else {
        const jump = hop(t, T.volv - 0.1 + 0.07 * i, 0.3, 0.5);
        p.y = jump; p.handL = V(x - 0.34, 1.9, 0.2); p.wL = glad; p.handR = V(x + 0.34, 1.9, 0.2); p.wR = glad; p.look = V(x, 1.5, 9); p.mood = 'happy'; p.squash *= settle(t, T.volv + 0.45, 0.1);
        if (t < T.explo2) { p.mood = 'happy'; p.handL = V(x - 0.34, 1.5, 0.2); p.wL = 0.8; p.handR = V(x + 0.34, 1.5, 0.2); p.wR = 0.8; p.y = 0; }
      }
      Pz(a, p, t, i);
    });
    S.head.getWorldPosition(Hd.s); L.head.getWorldPosition(Hd.l); H.head.getWorldPosition(Hd.h);
  }
}

// ---------- ingenieros de Houston ----------
const EX = [HX - 0.9, HX + 0.9, HX, HX - 0.5, HX + 0.5];
function poseEng(t) {
  eng.forEach(e => { e.root.visible = false; });
  if (t < T_HOU || t >= T_LMB) return;
  const u = t - T_HOU;
  eng.forEach((e, i) => {
    let p;
    if (i < 3) {                                                          // los de la mesa
      const x = EX[i], z = i === 2 ? 0.1 : 0.55, pre = i === 2 ? 0 : 0.5;
      const think = win(t, T.invent - 0.3, T.adapt + 0.6, 0.25), say = win(t, T.adapt + 0.2, T.radio + 0.8, 0.25);
      p = { x, z, face: i === 0 ? 0.55 : i === 1 ? -0.55 : 0, squash: breathe(t, i), look: i === 2 ? V(HX - 0.5, 1.3, 3) : V(HX + (i === 0 ? 0.3 : -0.3), 1.0, 1.4),
        handL: talk(t, x, z, -1, i), wL: 0.6, handR: talk(t, x, z, 1, i + 1), wR: 0.6, mood: 'neutral', tilt: 0.08 * Math.sin(t * 1.5 + i) };
      if (i === 2) { p.handR = V(x + 0.3, 1.45, z + 0.3); p.wR = say; p.mood = say > 0.3 ? 'neutral' : 'worried'; p.look = V(x, 1.4, 6); }
      if (i === 0) { p.handR = V(HX - 0.4, 0.95, 1.0); p.wR = think; p.lean = 0.15 * think; }
      if (i === 1) { p.handL = V(HX + 0.4, 0.95, 1.1); p.wL = win(t, T.carton - 0.2, T_LMB, 0.2) * 0.9; p.lean = 0.12 * win(t, T.carton - 0.2, T_LMB, 0.2); }
      p.y = hop(t, T.invent, 0.14, 0.4) + (i === 2 ? hop(t, T.espacial + 0.1, 0.16) : hop(t, T.espacial + 0.15 + 0.05 * i, 0.16));
      if (t > T.espacial) p.mood = 'happy';
      if (t < T.tierra + 0.2) p.mood = 'worried';
    } else {                                                              // los del fondo: tipean y gesticulan
      const x = EX[i], ph = t * 8 + i * 1.7;
      p = { x, z: -0.85, face: [0, 0, 0, 0.1, -0.1, 0.2, -0.2][i] * 2, squash: breathe(t, i), look: V(HX, 1.3, 3), blink: 0, tilt: 0.06 * Math.sin(t * 1.3 + i),
        handL: V(x - 0.25, 0.98 + 0.04 * Math.sin(ph), -0.5), wL: 1, handR: V(x + 0.25, 0.98 + 0.04 * Math.cos(ph), -0.5), wR: 1, mood: 'neutral' };
      if (i === 4 && t > T.ingen) { p.handR = V(x + 0.3, 1.7, -0.5); p.wR = win(t, T.ingen, T.invent + 0.5, 0.2); }
      if (t > T.espacial) { p.mood = 'happy'; p.y = hop(t, T.espacial + 0.1 + 0.07 * i, 0.12); }
    }
    Pz(e, p, t, 3 + i);
  });
  eng[0].head.getWorldPosition(Hd.e0); eng[1].head.getWorldPosition(Hd.e1); eng[2].head.getWorldPosition(Hd.e2);
}

// ---------- cámara ----------
const cam = k.shots([
  // CÁPSULA 0-1.4: los tres sacudidos, primer plano
  { t: 0, pos: [0, 1.3, 5.3], look: [0, 1.35, 0] },
  { t: 0.75, pos: [0, 1.55, 3.2], look: [0, 1.5, 0] },
  // ESPACIO 1.4-5.2
  { t: EXPL, pos: [SX + 0.2, 1.7, 8.6], look: [SX + 0.2, 1.9, 0], cut: true },
  { t: 2.7, pos: [SX + 0.8, 2.0, 6.6], look: [SX + 0.8, 1.8, 0] },
  { t: 3.7, pos: [SX + 0.2, 0.7, 7.4], look: [SX + 0.2, 2.2, 0] },
  { t: 4.5, pos: [SX + 0.9, 1.6, 6.4], look: [SX + 0.9, 1.9, 0] },
  // CÁPSULA 5.2-8.6
  { t: c[1], pos: [0, 1.3, 5.2], look: [0, 1.4, 0], cut: true },
  { t: 6.3, pos: [-0.5, 1.75, 3.4], look: [-0.5, 1.85, 0] },
  { t: 7.4, pos: [0, 0.8, 4.0], look: [0, 1.7, 0] },
  // MÓDULO LUNAR 8.6-28
  { t: T_LM, pos: [LX, 1.4, 5.8], look: [LX, 1.45, 0], cut: true },
  { t: 9.6, pos: [LX + 0.8, 1.55, 4.2], look: [LX + 0.8, 1.5, 0] },
  { t: 10.7, pos: [LX + 0.65, 1.55, 3.0], look: [LX + 0.65, 1.5, 0] },
  { t: 12.0, pos: [LX - 0.95, 1.0, 4.4], look: [LX - 0.95, 2.1, 0] },
  { t: 13.2, pos: [LX, 1.9, 5.2], look: [LX, 2.0, 0] },
  { t: T_LM2, pos: [LX, 1.8, 3.0], look: [LX, 1.75, 0] },
  { t: 15.9, pos: [LX, 1.3, 6.2], look: [LX, 1.4, 0] },
  { t: 16.9, pos: [LX + 0.85, 1.5, 3.8], look: [LX + 0.85, 1.45, 0] },
  { t: T.dia, pos: [LX, 1.4, 6.6], look: [LX, 1.5, 0] },
  { t: 19.9, pos: [LX - 0.33, 1.9, 3.8], look: [LX - 0.33, 2.0, 0] },
  { t: 20.9, pos: [LX, 1.5, 2.9], look: [LX, 1.5, 0] },
  { t: 21.7, pos: [LX - 0.75, 1.8, 4.0], look: [LX - 0.75, 1.8, 0] },
  { t: c[5], pos: [LX - 0.1, 1.4, 6.0], look: [LX - 0.1, 1.45, 0] },
  { t: 24.4, pos: [LX - 0.3, 1.5, 4.4], look: [LX - 0.3, 1.5, 0] },
  { t: 25.8, pos: [LX - 0.3, 1.6, 4.6], look: [LX - 0.3, 1.6, 0] },
  { t: 26.8, pos: [LX - 0.3, 1.8, 4.2], look: [LX - 0.3, 1.8, 0] },
  { t: 27.5, pos: [LX, 1.5, 4.6], look: [LX, 1.5, 0] },
  // HOUSTON 28-37.3
  { t: T_HOU, pos: [HX, 1.75, 7.0], look: [HX, 1.6, 0], cut: true },
  { t: 29.2, pos: [HX, 1.5, 5.6], look: [HX, 1.4, 0] },
  { t: 30.2, pos: [HX - 1.0, 1.7, 3.6], look: [HX - 1.0, 1.55, 0] },
  { t: 31.3, pos: [HX + 0.9, 1.5, 3.8], look: [HX + 0.9, 1.45, 0] },
  { t: 32.1, pos: [HX, 1.65, 3.4], look: [HX, 1.6, 0] },
  { t: c[7], pos: [HX, 1.5, 5.6], look: [HX, 1.2, 0] },
  { t: 34.0, pos: [HX - 0.2, 1.4, 4.2], look: [HX - 0.2, 1.1, 0.8] },
  { t: 35.2, pos: [HX + 0.45, 1.4, 4.0], look: [HX + 0.45, 1.05, 0.8] },
  { t: 35.7, pos: [HX + 0.1, 1.4, 4.2], look: [HX + 0.1, 1.2, 0.6] },
  { t: 36.6, pos: [HX + 0.2, 1.35, 4.8], look: [HX + 0.2, 1.3, 0] },
  // MÓDULO LUNAR 37.35-41
  { t: T_LMB, pos: [LX - 0.2, 1.5, 4.4], look: [LX - 0.2, 1.5, 0], cut: true },
  { t: 38.3, pos: [LX - 0.55, 1.45, 2.7], look: [LX - 0.55, 1.45, 0] },
  { t: 39.0, pos: [LX - 0.75, 1.75, 3.8], look: [LX - 0.75, 1.75, 0] },
  { t: 40.0, pos: [LX, 1.4, 6.0], look: [LX, 1.5, 0] },
  // OCÉANO 41-45.2
  { t: T_SEA, pos: [WX - 0.9, 2.2, 9.0], look: [WX - 0.9, 2.1, 0], cut: true },
  { t: 42.0, pos: [WX - 0.9, 1.5, 7.2], look: [WX - 0.9, 1.5, 0] },
  { t: 42.7, pos: [WX - 0.6, 0.9, 5.4], look: [WX - 0.6, 0.8, 0] },
  { t: 43.5, pos: [WX + 0.7, 1.7, 8.4], look: [WX + 0.7, 1.6, 0] },
  { t: 44.3, pos: [WX + 0.55, 1.5, 5.4], look: [WX + 0.55, 1.45, 0] },
  // CÁPSULA 45.2-56
  { t: T_CAPF, pos: [-0.7, 1.55, 3.0], look: [-0.7, 1.55, 0], cut: true },
  { t: 47.5, pos: [-0.1, 1.5, 5.2], look: [-0.1, 1.5, 0] },
  { t: 49.1, pos: [0, 1.55, 3.0], look: [0, 1.55, 0] },
  { t: 51.0, pos: [0.2, 1.4, 6.0], look: [0.2, 1.45, 0] },
  { t: c[11], pos: [0, 1.3, 7.0], look: [0, 1.4, 0] },
  { t: 53.0, pos: [0, 1.55, 3.2], look: [0, 1.5, 0] },
  { t: 54.5, pos: [0, 1.25, 6.6], look: [0, 1.3, 0] },
]);

// ---------- carteles ----------
const bigStyle = (o, px, extra = {}) => { Object.assign(o.el.style, { fontSize: px + 'px', ...extra }); return o; };
bigStyle(tag({ text: 'Apolo 13 · 1970', big: true, off: [540, 270], from: -0.6, to: 1.35 }), 80, { background: '#1e1428', padding: '8px 30px 10px', borderRadius: '16px' });
tag({ text: '330.000 km de casa', big: true, off: [540, 330], from: 1.5, to: 3.6 });
tag({ text: '¡Pierde oxígeno!', big: true, off: [540, 330], from: 3.75, to: 5.1 });
tag({ text: 'Lo peor: el aire', big: true, off: [540, 330], from: 6.0, to: 8.5 });
tag({ text: 'Módulo lunar', big: true, off: [540, 330], from: T.modulo - 0.15, to: T.luna + 0.4 });
tag({ text: 'Bote salvavidas', big: true, off: [540, 330], from: T.bote - 0.1, to: T_LM2 - 0.05 });
tag({ text: '3 °C', big: true, off: [540, 240], from: T.grados - 0.1, to: T.filtros });
tag({ text: 'Pocos filtros', at: () => tmp2.set(LX + 1.5, 1.7, -1.0), off: [-140, -200], from: T.filtros + 0.1, to: T.dia - 0.05 });
bigStyle(tag({ text: 'Día y medio después', big: true, off: [540, 330], from: T.dia - 0.1, to: T.suena - 0.05 }), 64);
tag({ text: '¡Alarma!', big: true, off: [540, 330], from: T.suena, to: T.dioxido - 0.1 });
bigStyle(tag({ text: '¡CO2 peligroso!', big: true, off: [540, 330], from: T.dioxido - 0.05, to: c[5] - 0.05 }), 72);
tag({ text: 'Filtro cuadrado', big: true, off: [540, 330], from: T.cuadr - 0.3, to: T.agujero - 0.1 });
tag({ text: 'Agujero redondo', big: true, off: [540, 330], from: T.agujero - 0.1, to: c[6] - 0.05 });
tag({ text: 'Control de misión', big: true, off: [540, 330], from: T_HOU + 0.15, to: T.ingen + 0.2 });
tag({ text: '¡Un adaptador!', big: true, off: [540, 330], from: T.invent + 0.1, to: T.bordo + 0.2 });
tag({ text: 'Por radio', big: true, off: [540, 330], from: T.radio - 0.2, to: c[7] - 0.05 });
tag({ text: 'Cartón', at: () => itCarton.position, off: [-130, -170], from: T.carton, to: T.bolsas - 0.05 });
tag({ text: 'Bolsas', at: () => itBag1.position, off: [60, -190], from: T.bolsas, to: T.cinta - 0.1 });
tag({ text: 'Cinta', at: () => itTape.position, off: [120, -170], from: T.cinta, to: T.mangu - 0.05 });
tag({ text: 'Manguera', at: () => itHose.position, off: [-60, -200], from: T.mangu, to: c[8] - 0.05 });
tag({ text: '¡Feo!', big: true, off: [540, 330], from: T.feo - 0.1, to: T.funciona - 0.1 });
tag({ text: '¡Funciona!', big: true, off: [540, 330], from: T.funciona - 0.1, to: T_SEA - 0.05 });
bigStyle(tag({ text: '17 de abril de 1970', big: true, off: [540, 330], from: T_SEA + 0.1, to: T.cae + 0.5 }), 64);
tag({ text: 'Océano Pacífico', big: true, off: [540, 330], from: T.pacifico - 0.1, to: T.vivos - 0.1 });
tag({ text: '¡Vivos!', big: true, off: [540, 330], from: T.vivos - 0.05, to: T_CAPF - 0.02 });
bigStyle(tag({ text: '“Tenemos un problema”', big: true, off: [540, 330], from: T.famosa - 0.1, to: T.real - 0.1 }), 60, { color: '#ff9a8a', textDecoration: 'line-through' });
bigStyle(tag({ text: '“Tuvimos un problema”', big: true, off: [540, 330], from: T.real + 0.0, to: c[11] - 0.05 }), 60);
tag({ text: 'Volvieron los tres', big: true, off: [540, 330], from: T.volv - 0.1, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(EXPL - 0.05, 'boom', 0.9); sfx(EXPL + 0.2, 'hiss', 0.6);
[0.35, 0.8, 1.2].forEach(x => sfx(x, 'clang', 0.4));
sfx(T.peor + 0.4, 'tap', 0.6); sfx(T.meterse, 'clang', 0.5); sfx(T.bote, 'pop', 0.7);
[0, 0.5, 1.0, 1.5].forEach(d => sfx(T.suena + d, 'tap', 0.6));
sfx(T.cuadr, 'pop', 0.6); sfx(T.agujero + 0.5, 'thud', 0.6);
sfx(T.invent, 'pop', 0.7); for (const x of [T.carton, T.bolsas, T.plastico, T.cinta, T.mangu]) sfx(x, 'tap', 0.6);
sfx(T.espacial + 0.1, 'thud', 0.6);
sfx(T.feo, 'riser_to', 1); sfx(T.feo, 'boom', 0.55); sfx(T.funciona, 'pop', 0.8);
sfx(T.cae, 'splash', 0.9); sfx(T.cae - 0.15, 'thud', 0.5);
sfx(T.houston1, 'tap', 0.5); sfx(T.tuvimos - 0.65, 'tap', 0.5);
sfx(T.volv, 'pop', 0.8);

// ---------- cuadro ----------
const gadgetAt = (g, hand, off) => { g.position.copy(hand).add(off); };
k.follow(t => t < T_LM ? Hd.l : t < T_HOU ? Hd.l : t < T_LMB ? Hd.e2 : Hd.l);
k.run(t => {
  // tiembla la cápsula (solo mientras pasa algo)
  const shk = t < CAP2 ? 1 : t < T_LM ? lerp(0.7, 0.25, prog(t, CAP2, T_LM)) : 0;
  cap.position.set(0.035 * shk * Math.sin(t * 47), 0.03 * shk * Math.sin(t * 61 + 1), 0); cap.rotation.z = 0.01 * shk * Math.sin(t * 39);
  poseAstros(t); poseEng(t);
  if (t >= T_LM && t < T_HOU) poseAstros(t);
  if (t >= T_HOU && t < T_LMB) poseEng(t);
  { cam(t); const cull = toon => { if (!toon.root.visible) return; for (const sd of [-1, 1]) { tmp.set(toon.root.position.x + sd * 0.36, 1.3, toon.root.position.z).project(camera); if (Math.abs(tmp.x) > 0.99) { toon.root.visible = false; return; } } };
    AS.forEach(cull); eng.forEach(cull); }

  // luces de alarma de la cápsula: pulsan suave mientras hay problema, verdes y calmas al final
  lamps.forEach((m, i) => {
    const alarm = t < T_LM ? 0.5 + 0.5 * Math.sin(t * 7 + i * 0.9) : 0, calm = t >= T_CAPF;
    m.material.color.copy(calm ? mixc(0x2a4a2a, 0x4fb86a, 0.5 + 0.5 * Math.sin(t * 1.5 + i)) : mixc(0x4a1010, 0xe0302a, alarm));
  });
  o2g.nd.rotation.z = (t >= T_CAPF ? -0.9 + 0.03 * Math.sin(t * 2) : lerp(-1.0, 1.05, sm(lin(t, 3.2, 8.4)))) + 0.02 * Math.sin(t * 20) * (t < T_LM ? 1 : 0);
  spaceFx(t);

  // módulo lunar
  const open = back(lin(t, T.meterse, T.meterse + 0.5)) * (1 - prog(t, T_LM2 - 0.2, T_LM2 + 0.4) * 0);
  hatchDoor.scale.x = lerp(1, 0.12, clamp(open, 0, 1)); hatchDoor.position.x = LX + 1.55 - 0.5 * hatchDoor.scale.x;
  const bu = popIn(t, T.bote, T_LM2 - 0.05); buoy.visible = bu > 0.01 && t < T_HOU; buoy.scale.setScalar(Math.max(bu, 0.001)); buoy.rotation.z = (1 - bu) * 2.5 + 0.06 * Math.sin(t * 3);
  const al = t >= T.suena && t < c[5] + 0 || (t >= c[5] && t < T_HOU) ? 1 : 0, ap = 0.5 + 0.5 * Math.sin(t * 9);
  alarmLamp.material.color.copy(al && t < T_LMB ? mixc(0x4a1010, 0xe0302a, ap) : (t >= T.funciona ? mixc(0x2a4a2a, 0x4fb86a, 0.8) : mixc(0x4a1010, 0x6a1010, 0)));
  const fr = t < T.dioxido - 1.8 ? 0.22 : t < T.dioxido + 1.0 ? lerp(0.22, 0.95, sm(lin(t, T.dioxido - 1.8, T.dioxido + 1.0))) : t < T.funciona ? 0.95 : lerp(0.95, 0.15, sm(lin(t, T.funciona, T.limpia + 0.8)));
  co2Fill.scale.y = Math.max(1.1 * fr, 0.01); co2Fill.position.y = 1.28 + 0.55 * fr; co2Fill.material.color.copy(fr < 0.45 ? mixc(0x4fb86a, 0x4fb86a, 0) : fr < 0.7 ? mixc(0x4fb86a, 0xe6c04a, (fr - 0.45) / 0.12) : mixc(0xe6c04a, 0xd8352a, (fr - 0.7) / 0.1));
  // filtro cuadrado en la mano de Swigert, intenta entrar en el agujero y rebota
  swigert.hand(1, tmp); const holdSq = t >= T.raro + 0.4 && t < T_HOU;
  sq.visible = holdSq; if (holdSq) {
    const tryU = lin(t, T.agujero + 0.1, T.agujero + 0.55), bounce = lin(t, T.agujero + 0.55, T.agujero + 1.0), px = lerp(tmp.x + 0.1, socket.position.x + 0.0, sm(tryU)) + (1 - sm(bounce)) * 0 + (0.1 * (bounce > 0 ? Math.sin(bounce * PI) : 0));
    sq.position.set(px, lerp(tmp.y + 0.05, socket.position.y, sm(tryU)) + 0.05 * Math.sin(bounce * PI * 2) * 0, lerp(tmp.z + 0.05, -0.85, sm(tryU)) + 0.5 * (bounce > 0 ? Math.sin(bounce * PI) : 0) * 0);
    sq.rotation.set(0, 0.3 * (1 - sm(tryU)), 0.1 * Math.sin(t * 8) * (1 - sm(tryU)));
    const sc = popIn(t, T.raro + 0.4, END + 5); sq.scale.setScalar(Math.max(sc, 0.001));
  }
  glyphAt(xMark, tmp2.set(socket.position.x, socket.position.y, 0.2), 0.55, -0.32, popIn(t, T.agujero + 0.55, c[6] - 0.15), 0.1 * Math.sin(t * 7));
  glyphAt(qMark, Hd.l, 0.0, 0.62, t >= T.raro + 0.5 && t < T.agujero ? popIn(t, T.raro + 0.5, T.agujero) : 0, 0.1 * Math.sin(t * 6));
  glyphAt(bang, Hd.l, 0.0, 0.62, t >= T.suena && t < T.dioxido + 0.6 ? popIn(t, T.suena + 0.05, T.dioxido + 0.6) : 0, 0.1 * Math.sin(t * 9));
  // el aparato en el módulo lunar (lo sostiene Swigert) + manguera hacia el agujero
  gadgetLM.visible = t >= T_LMB && t < T_SEA;
  if (gadgetLM.visible) { swigert.hand(1, tmp); swigert.hand(0, tmp3); gadgetLM.position.set((tmp.x + tmp3.x) / 2 + 0.02, (tmp.y + tmp3.y) / 2 + 0.0, 0.5); gadgetLM.rotation.y = 0.2 + 0.05 * Math.sin(t * 3); { const q = Math.max(popIn(t, T_LMB, END + 5), 0.001) * 0.7; gadgetLM.scale.set(-q, q, q); } }
  glyphAt(okMark, Hd.l, 0.0, 0.62, t >= T.funciona + 0.5 && t < T_SEA ? popIn(t, T.funciona + 0.5, T_SEA - 0.1) : 0, 0);
  // Houston: ítems que aparecen, aparato que se arma, ondas de radio
  const pu = (m, t0, s0 = 1) => { const u = back(lin(t, t0, t0 + 0.3)); const on = t >= t0 && t < T.espacial + 0.1; m.visible = on && u > 0.01; m.scale.setScalar(Math.max(u, 0.001) * s0); return on; };
  plano.visible = t >= T.adapt - 0.4 && t < T_LMB; plano.scale.setScalar(Math.max(popIn(t, T.adapt - 0.4, END + 5), 0.001));
  pu(itCarton, T.carton); pu(itBag1, T.bolsas); pu(itBag2, T.plastico); pu(itTape, T.cinta); pu(itHose, T.mangu); pu(itCan, T.cuadr - 0.0 + 0, 1); itCan.visible = t >= T.carton - 0.5 && t < T.espacial + 0.1; itCan.scale.setScalar(Math.max(popIn(t, T.carton - 0.5, END + 5), 0.001));
  gadgetH.visible = t >= T.espacial + 0.1 && t < T_LMB; { const q = Math.max(popIn(t, T.espacial + 0.1, END + 5), 0.001) * 0.75; gadgetH.scale.set(-q, q, q); } gadgetH.position.y = 0.98 + 0.03 * Math.sin(t * 4); gadgetH.rotation.y = 0.35 * Math.sin(t * 1.3);
  glyphAt(bulb, Hd.e1, 0.0, 0.62, t >= T.invent && t < T.adapt + 0.6 ? popIn(t, T.invent, T.adapt + 0.6) : 0, 0.1 * Math.sin(t * 8));
  monitors.forEach((m, i) => { m.material.color.copy(mixc(0x2fa07a, 0x6ae0b8, 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.1))); });
  rings.forEach((m, i) => {
    const sp = [T.houston1, T.tuvimos - 0.65][0]; void sp;
    const u = ((t - (T.radio + 0.05) - i * 0.35) % 1.05) / 1.05, on = t >= T.radio + 0.05 && t < c[7] - 0.2 && t - (T.radio + 0.05) - i * 0.35 >= 0;
    m.visible = on; if (!on) return; m.position.set(Hd.e2.x, Hd.e2.y + 0.05, 0.75); m.scale.setScalar(0.25 + 0.45 * u); m.material.opacity = 0.8 * (1 - u);
  });
  // ondas de radio en la cápsula (cuando dicen la frase)
  { const spkT = t >= T.houston1 - 0.1 && t < T.real - 0.1 ? T.houston1 : t >= T.real && t < c[11] ? T.tuvimos : -9, u = ((t - spkT) % 1.0) / 1.0, on = spkT > 0 && rings.length > 0;
    const m = rings[2]; m.visible = false; if (false) { const who = spkT === T.houston1 ? Hd.s : Hd.l; m.position.set(who.x + 0.3, who.y + 0.05, 0.9); m.scale.setScalar(0.2 + 0.4 * u); m.material.opacity = 0.8 * (1 - u); } }

  // Océano: paracaídas, caída, salpicadura, balsa
  const fall = sm(lin(t, T_SEA, T.cae)), cy = lerp(1.6, 0.0, fall), landed = t >= T.cae;
  const cx = WX - 0.9 - 0.9 * sm(lin(t, T.cae + 0.2, T.cae + 2.2)) + 0.15 * Math.sin(t * 1.4) * (landed ? 0 : 1);
  capsule.position.set(cx, landed ? -0.05 + 0.06 * Math.sin(t * 3) : cy, 0.1); capsule.rotation.z = landed ? 0.12 + 0.05 * Math.sin(t * 2) : 0.1 * Math.sin(t * 1.6);
  capsule.visible = t >= T_SEA - 0.1 && t < T_CAPF;
  chutes.forEach(({ g, lines, i }) => {
    const sink = prog(t, T.cae + 0.05, T.cae + 0.7), px = cx + (i - 1) * 0.66 + 0.1 * Math.sin(t * 1.6 + i), py = capsule.position.y + 1.6 - 1.2 * sink;
    g.visible = t >= T_SEA - 0.1 && t < T.cae + 0.8; g.position.set(px, py, -0.1 - 0.08 * i); g.scale.set(1 + 0.25 * sink, Math.max(1 - 0.8 * sink, 0.05), 1);
    lines.forEach(([l, dx]) => { const a = V(px + dx * 0.5 * g.scale.x, py, g.position.z), b = V(cx + (dx * 0.3), capsule.position.y + 0.95, 0.1); l.position.copy(a).lerp(b, 0.5); const d = a.distanceTo(b); l.scale.set(1, d, 1); l.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); l.visible = g.visible && sink < 0.4; });
  });
  { const u = lin(t, T.cae, T.cae + 1.2); [splashRing, splashRing2].forEach((m, i) => { const uu = clamp(u - i * 0.18, 0, 1); m.visible = uu > 0 && uu < 1; m.position.set(cx, 0.05, 0.2); m.scale.setScalar(0.4 + 1.8 * uu); m.material.opacity = 0.85 * (1 - uu); });
    drops.forEach((m, i) => { const uu = (t - T.cae - 0.02 * i) / 0.9; m.visible = uu > 0 && uu < 1; if (!m.visible) return; const a = i / drops.length * PI * 2; m.position.set(cx + Math.cos(a) * 0.9 * uu, 0.2 + 1.6 * uu - 2.3 * uu * uu, 0.2 + Math.sin(a) * 0.5 * uu); m.scale.setScalar(0.9 + 0.5 * (1 - uu)); m.material.opacity = 1 - prog(uu, 0.6, 1); }); }
  const ru = popIn(t, T.vivos - 0.9, END + 5); raft.visible = ru > 0.01 && t < T_CAPF; raft.scale.setScalar(Math.max(ru, 0.001)); raft.position.y = 0.12 + 0.04 * Math.sin(t * 2.2);
  wt.offset.set(t * 0.03, t * 0.012);
});
