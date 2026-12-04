// Episodio (misterios): Frederick Valentich, el piloto que desapareció sobre el estrecho de Bass (1978).
// Decorados lado a lado en x:
//   0 CIELO (avioneta + objeto sobre el mar, de noche)   40 CABINA   80 TORRE (radar)   120 MAR de día (búsqueda)   160 PLAYA (la pieza)
// Lista de tomas (cada 1,5-2 s) al pie, en k.shots. La avioneta se queda quieta en el mundo y el fondo se mueve (mar que corre).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { gradientTex } from '/lib/kit.js';
import { block } from '/lib/toon.js';
import { picture } from '/lib/decor.js';

const NIGHT_SKY = [[0, '#04061a'], [0.5, '#0e1538'], [1, '#26305e']];
const k = await setup('valentich', { sky: NIGHT_SKY, light: { ambient: 1.5, sun: 1.2 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xcfd8ff);
const NIGHT = scene.background, DAY = gradientTex([[0, '#6fb7ec'], [0.55, '#bfe3f6'], [1, '#fdf3d6']]);
const SX = 0, CX = 40, TX = 80, MX = 120, BX = 160;

// ---------------- tiempos (cada palabra clave, para clavar la acción en la voz) ----------------
const T = {
  sigue: at('sigue'), noche: at('noche'), mar: at('mar'),
  minutos: at('minutos', c[1]), ni: at('ni', c[1]), avio1: at('avioneta', c[1]), aparecer: at('aparecer', c[1]), nunca: at('nunca', c[1]),
  veinte: at('veinte', c[2]), solo: at('solo', c[2]), avio2: at('avioneta', c[2]), isla: at('isla', c[2]),
  cuenta: at('cuenta', c[3]), objeto: at('objeto', c[3]), luces: at('luces', c[3]), pasa: at('pasa', c[3]), vueltas: at('vueltas', c[3]), alred: at('alrededor', c[3]),
  torre: at('torre', c[4]), hay: at('hay', c[4]), otro: at('otro', c[4]), cerca: at('cerca', c[4]),
  raro: at('raro', c[5]), motor: at('motor', c[5]), fallar: at('fallar', c[5]), objeto2: at('objeto', c[5]), quieto: at('quieto', c[5]), arriba: at('arriba', c[5]),
  piden: at('piden', c[6]), diga: at('diga', c[6]), resp: at('responde', c[6]), noes: at('no', c[6] + 2), avion: at('avión', c[6] + 2),
  desp: at('después', c[7]), oye: at('oye', c[7]), ruido: at('ruido', c[7]), metal: at('metálico', c[7]), transm: at('transmisión', c[7]), corta: at('corta', c[7]),
  busca: at('busca', c[8]), aire: at('aire', c[8]), mar2: at('mar', c[8] + 1), dias: at('días', c[8]), noap: at('aparece', c[8]), piloto: at('piloto', c[8]), avion3: at('avión', c[8]),
  cinco: at('cinco', c[9]), desp2: at('después', c[9]), pieza: at('pieza', c[9]), modelo: at('modelo', c[9]), apar2: at('aparece', c[9]), isla2: at('isla', c[9]), pero2: at('pero', c[9]), caso: at('caso', c[9]),
  ovni: at('ovni', c[10]), solo2: at('solo', c[10]), teoria: at('teoría', c[10]), otros: at('otros', c[10]), desor: at('desorient', c[10]), plan: at('planetas', c[10]), luces2: at('luces', c[10]),
  hoy: at('hoy', c[11]), nadie: at('nadie', c[11]), sabe: at('sabe', c[11]), sigui: at('siguió', c[11]), ni2: at('ni', c[11] + 2), fue: at('fue', c[11]),
};
const VANISH = T.aparecer - 0.3;            // la avioneta se esfuma (gancho)
const VANISH2 = T.sigui - 0.15;                 // y otra vez al final
const PHASE = { lights: T.objeto - 0.1 };

// ---------------- utilidades ----------------
const hv = V(0, 0, 0), hv2 = V(0, 0, 0), tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { cv, t }; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const glowTex = cvTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }).t;
function glowMesh(color, size, op = 0.6) { return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); }
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
function rod(parent, a, b, r, color) {
  const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), flat(color));
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); parent.add(m); return m;
}
function headset(toon, color = 0x23262d) {
  const g = new THREE.Group(); toon.head.add(g);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.026, 6, 26, PI), flat(color)); g.add(band);
  for (const s of [-1, 1]) { const cup = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), flat(color)), 0.012); cup.scale.set(0.6, 1, 1); cup.position.set(s * 0.325, -0.02, 0); g.add(cup); }
  rod(g, V(-0.3, -0.06, 0.06), V(-0.14, -0.15, 0.3), 0.011, color); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), flat(0x15171c)); tip.position.set(-0.14, -0.15, 0.3); g.add(tip);
}
const G = (m, pos, dx, dy, kk, spin = 0) => { if (kk > 0.01) k.glyphAt(m, pos, dx, dy, kk, spin); };
const qM = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.42));
const bang = k.glyph('!', '#ffd23a', 0.5), xMark = k.glyph('✗', '#ff4a4a', 0.6), okMark = k.glyph('✓', '#59c36a', 0.6);
const sparks = Array.from({ length: 4 }, () => k.glyph('✦', '#fff1a8', 0.26));
const ALLG = [...qM, bang, xMark, okMark, ...sparks];
const ease = u => u * u * (3 - 2 * u);

// ---------------- personajes ----------------
const pilot = mk({ shirt: 0x7fa8d4, hair: 0x3a2a1e, detail: ['collar', 'buttons'], trim: 0xf4f1e8 }); headset(pilot);
const pilotS = mk({ shirt: 0x7fa8d4, hair: 0x3a2a1e, detail: ['collar', 'buttons'], trim: 0xf4f1e8 }); headset(pilotS);   // el mismo, chiquito, en la ventanilla de la avioneta
const ctrl = mk({ shirt: 0x6f8f6a, hair: 0x23262d, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 }); headset(ctrl);
const sailor = mk({ shirt: 0xe9eef5, hair: 0x7a4a2a, hat: { type: 'boater', color: 0x2f4a8a, band: 0xffd23a }, detail: ['collar', 'stripes'], trim: 0x2f4a8a });
const sailor2 = mk({ shirt: 0xe0a030, hair: 0x23262d, mustache: true, detail: ['buttons', 'belt'] });
const comber = mk({ shirt: 0xd9663a, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['collar', 'buttons'] });
const comber2 = mk({ shirt: 0x3f8f6b, hair: 0xe0b050, detail: ['collar', 'apron'], trim: 0xf4f1e8 });
const ALLT = [pilot, pilotS, ctrl, sailor, sailor2, comber, comber2];
const head = { p: V(0, 0, 0), c: V(0, 0, 0), s: V(0, 0, 0), s2: V(0, 0, 0), cb: V(0, 0, 0), cb2: V(0, 0, 0), ps: V(0, 0, 0) };
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };

// =====================================================================================
// CIELO (x = 0): avioneta + objeto sobre el mar, de noche
// =====================================================================================
const PY = 3.4;
{ // estrellas, luna, mar con luz de luna, isla con faro
  const sm = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (let i = 0; i < 170; i++) { const r = 0.06 + rnd() * 0.1, s = new THREE.Mesh(new THREE.CircleGeometry(r, 8), sm); s.position.set(SX + (rnd() - 0.5) * 66, 2 + rnd() * 34, -42); scene.add(s); }
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.1, 32), basic(0xf6efcf)); moon.position.set(SX - 12, 11, -41); scene.add(moon);
  const mg = glowMesh(0xaec4ff, 15, 0.4); mg.position.set(SX - 12, 11, -40.9); scene.add(mg);
}
const seaN = cvTex(512, 512, (g, W) => { g.fillStyle = '#0a1630'; g.fillRect(0, 0, W, W); for (let i = 0; i < 160; i++) { g.fillStyle = i % 3 ? '#183560' : '#244a7c'; g.fillRect(rnd() * W, rnd() * W, 18 + rnd() * 40, 3 + rnd() * 3); } });
seaN.t.wrapS = seaN.t.wrapT = THREE.RepeatWrapping; seaN.t.repeat.set(10, 8);
const seaS = new THREE.Mesh(new THREE.PlaneGeometry(70, 120), new THREE.MeshBasicMaterial({ map: seaN.t })); seaS.rotation.x = -PI / 2; seaS.position.set(SX, 0, -30); scene.add(seaS);
const glitter = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9 - i * 0.04, 0.12 + i * 0.012), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.5 })); m.rotation.x = -PI / 2; m.position.set(SX - 12 + (i % 2 ? 0.6 : -0.5) * (i * 0.07), 0.02, -40 + i * 2.8); m.userData.i = i; scene.add(m); return m; });
const island = new THREE.Group(); scene.add(island);
{ const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2), basic(0x0b1a26)); hill.scale.set(8, 1.6, 1.4); island.add(hill);
  const hill2 = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2), basic(0x112533)); hill2.scale.set(5, 1.1, 1); hill2.position.set(4.5, 0, 0.5); island.add(hill2);
  const lh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 1.1, 8), flat(0xdfe3ea)), 0.02); lh.position.set(-1.2, 1.9, 0.2); island.add(lh);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), basic(0xfff1a8)); lamp.position.set(-1.2, 2.55, 0.2); island.add(lamp);
  const lg = glowMesh(0xffe9a3, 3.2, 0.85); lg.position.set(-1.2, 2.55, 0.5); island.add(lg); island.userData.glow = lg; }

// ---- la avioneta (mira a +x) ----
const planeG = new THREE.Group(); scene.add(planeG);
const plane = new THREE.Group(); planeG.add(plane);
const WHITE = 0xf2f2ef, RED = 0xd23c3c;
{ const fus = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 2.6, 6, 18), flat(WHITE)), 0.03); fus.rotation.z = PI / 2; plane.add(fus);
  const spin = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), flat(RED)), 0.02); spin.scale.set(0.8, 1, 1); spin.position.x = 1.98; plane.add(spin);
  const band = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.1, 0.94), flat(RED)); band.position.set(-0.1, -0.02, 0); plane.add(band);
  const wing = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 4.8), flat(WHITE)), 0.03); wing.position.set(0.3, 0.8, 0); plane.add(wing);
  for (const s of [-1, 1]) { const tip = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.095, 0.42), flat(RED)); tip.position.set(0.3, 0.8, s * 2.3); plane.add(tip); if (s < 0) rod(plane, V(0.3, -0.25, s * 0.35), V(0.3, 0.78, s * 1.4), 0.04, 0xdfe3ea); }
  const fin = outlined(new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-1.2, 0.3), new THREE.Vector2(-2.0, 0.3), new THREE.Vector2(-1.8, 1.35), new THREE.Vector2(-1.45, 1.35)]), { depth: 0.07, bevelEnabled: false }), flat(RED)), 0.03); fin.position.z = -0.035; plane.add(fin);
  const stab = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.07, 2.1), flat(WHITE)), 0.025); stab.position.set(-1.75, 0.3, 0); plane.add(stab);
  for (const [x, z, y] of [[0.85, 0.7, -0.88], [0.85, -0.7, -0.88], [1.4, 0, -0.82]]) { const wh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 14), flat(0x23262d)), 0.014); wh.rotation.x = PI / 2; wh.position.set(x, y, z); plane.add(wh); rod(plane, V(x, y, z), V(x - 0.05, -0.3, z * 0.4), 0.035, 0x6a6e76); }
  // ventanilla con el piloto adentro (misma cara que en la cabina)
  const win = picture(plane, 1.2, 0.8, 0.5, 0.33, 0.468, (g, W, H) => { g.fillStyle = '#1d2748'; g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, 40); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.stroke(); g.strokeStyle = '#aab8d8'; g.lineWidth = 4; g.beginPath(); g.moveTo(W * 0.18, H * 0.22); g.lineTo(W * 0.3, H * 0.1); g.stroke(); }, 330);
  const sill = outlined(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 0.02), flat(WHITE)), 0.02); sill.position.set(0.5, -0.2, 0.545); plane.add(sill);
  const pw = new THREE.Group(); pw.position.set(0.5, -0.33, 0.47); pw.scale.setScalar(0.55); plane.add(pw); pw.add(pilotS.root); plane.userData.pw = pw; }
const prop = new THREE.Group(); prop.position.x = 2.08; plane.add(prop);
{ const bl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.7, 0.14), flat(0x23262d)); prop.add(bl); const disc = new THREE.Mesh(new THREE.CircleGeometry(0.85, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 })); disc.rotation.y = PI / 2; prop.add(disc); }

// ---- el objeto (UFO: óvalo largo y metálico con cuatro luces potentes y una verde) ----
const ufo = new THREE.Group(); scene.add(ufo);
const ufoLights = [];
{ const body = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), flat(0x7d8da6)), 0.035); body.scale.set(1.9, 0.34, 0.95); ufo.add(body);
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 10, 0, PI * 2, 0, PI / 2), flat(0xa9bbd4)), 0.025); dome.position.y = 0.27; ufo.add(dome);
  const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.05, 6, 36), flat(0x55637a)), 0.02); rim.rotation.x = PI / 2; rim.scale.set(1, 0.5, 1); rim.position.y = -0.06; ufo.add(rim);
  [-1.1, -0.37, 0.37, 1.1].forEach(x => { const core = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), basic(0xffffff)); core.position.set(x, -0.18, 0.62 - Math.abs(x) * 0.16); ufo.add(core); const gl = glowMesh(0xfff6d0, 0.75, 0.55); gl.position.set(x, -0.18, 0.8 - Math.abs(x) * 0.16); ufo.add(gl); ufoLights.push(gl); });
  const gc = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), basic(0x7dffa0)); gc.position.set(1.62, 0.02, 0.2); ufo.add(gc); const gg = glowMesh(0x59ff8a, 0.6, 0.6); gg.position.set(1.62, 0.02, 0.5); ufo.add(gg); ufo.userData.gg = gg; }
ufo.scale.setScalar(0.65);

// ---- planetas (teoría) ----
const orbs = [[0xfff2c8, 0.34, 'Venus'], [0xff7a5a, 0.2, 'Marte'], [0xe0c8a0, 0.15, 'Mercurio'], [0xff9a4a, 0.22, 'Antares']].map(([col, r, name]) => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), basic(col)); g.add(s); const gl = glowMesh(col, r * 7, 0.7); gl.position.z = 0.3; g.add(gl); scene.add(g); g.visible = false; g.userData.name = name; return g; });
const radio = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 32), new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.6, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const puffP = k.puffs(5), puffQ = k.puffs(5);

// =====================================================================================
// CABINA (x = 40)
// =====================================================================================
const wsky = cvTex(1024, 1024, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#04061a'); gr.addColorStop(0.55, '#0e1538'); gr.addColorStop(1, '#223060'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.6})`; g.beginPath(); g.arc(rnd() * W, rnd() * H * 0.62, 1 + rnd() * 2.4, 0, 7); g.fill(); }
  g.fillStyle = '#0a1630'; g.fillRect(0, H * 0.66, W, H * 0.34);
  for (let i = 0; i < 90; i++) { g.fillStyle = i % 3 ? '#183560' : '#244a7c'; g.fillRect(rnd() * W, H * 0.67 + rnd() * H * 0.32, 20 + rnd() * 50, 3 + rnd() * 3); }
  g.fillStyle = 'rgba(207,224,255,.55)'; for (let i = 0; i < 12; i++) g.fillRect(W * 0.2 - i * 6 + rnd() * 20, H * 0.68 + i * 24, 60 - i * 3, 6);
  g.fillStyle = '#0b1a26'; g.beginPath(); g.moveTo(W * 0.5, H * 0.66); g.quadraticCurveTo(W * 0.62, H * 0.585, W * 0.8, H * 0.66); g.fill();
  g.fillStyle = '#fff1a8'; g.beginPath(); g.arc(W * 0.58, H * 0.612, 9, 0, 7); g.fill();
});
const skyG = new THREE.Group(); skyG.position.set(CX, 4.2, -5); scene.add(skyG);
const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshBasicMaterial({ map: wsky.t })); skyG.add(wMesh);
const cabLights = new THREE.Group(); cabLights.position.z = 0.4; skyG.add(cabLights);
[-0.66, -0.22, 0.22, 0.66].forEach(x => { const core = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), basic(0xffffff)); core.position.set(x, 0, 0); cabLights.add(core); const gl = glowMesh(0xfff6d0, 0.7, 0.5); gl.position.set(x, 0, 0.01); cabLights.add(gl); });
{ const gc = new THREE.Mesh(new THREE.CircleGeometry(0.08, 12), basic(0x7dffa0)); gc.position.set(1.15, -0.1, 0); cabLights.add(gc); const gg = glowMesh(0x59ff8a, 0.5, 0.6); gg.position.set(1.15, -0.1, 0.01); cabLights.add(gg); }
const cabDark = 0x20242e, cabMid = 0x2d3340;
block(scene, cabDark, CX - 3.7, CX - 3.15, 0, 6, -1.0, -1.4, 0.02); block(scene, cabDark, CX + 3.15, CX + 3.7, 0, 6, -1.0, -1.4, 0.02);    // pilares del parabrisas
block(scene, cabDark, CX - 3.7, CX + 3.7, 4.3, 5.0, -0.9, -1.4, 0.02); block(scene, 0x151821, CX - 9, CX - 3.7, 0, 9, 0.5, -1.4, 0.02); block(scene, 0x151821, CX + 3.7, CX + 9, 0, 9, 0.5, -1.4, 0.02);
block(scene, 0x181b24, CX - 9, CX + 9, 0, 0.05, 6, -5, 0.01);
// tablero (de frente a la cámara) con relojes; la aguja de las RPM se mueve aparte
block(scene, cabMid, CX - 3.7, CX + 3.7, 0, 0.72, 1.0, -0.9, 0.025); block(scene, 0x151821, CX - 3.7, CX + 3.7, 0.72, 0.8, 1.0, 0.2, 0.02);
const dashPic = picture(scene, 5.2, 0.62, CX, 0.36, 1.02, (g, W, H) => {
  g.fillStyle = '#242a36'; g.fillRect(0, 0, W, H);
  const gauge = (cx, cy, r, ticks) => { g.fillStyle = '#0d0f16'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = '#aab8d8'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#e9eef8'; g.lineWidth = 3;
    for (let i = 0; i < ticks; i++) { const a = PI * 0.8 + i * (PI * 1.4 / (ticks - 1)); g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); g.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92); g.stroke(); } };
  [[0.12, 0.5, 0.15], [0.3, 0.5, 0.15], [0.5, 0.5, 0.2], [0.82, 0.5, 0.15], [0.94, 0.5, 0.0]].forEach(([x, y, r], i) => { if (r) gauge(W * x, H * y, H * (r + 0.2) * 0.95, 9); });
  g.fillStyle = '#ffd23a'; g.font = '800 30px Montserrat'; g.textAlign = 'center'; g.fillText('RPM', W * 0.5, H * 0.88);
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(2, 2, W - 4, H - 4); }, 1024);
const needles = [0.12, 0.3, 0.5, 0.82].map((x, i) => { const g = new THREE.Group(); g.position.set(CX + (x - 0.5) * 5.2, 0.38, 1.03); const n = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2 + (i === 2 ? 0.04 : 0), 0.01), basic(i === 2 ? 0xff5a4a : 0xffe08a)); n.position.y = 0.09; g.add(n); scene.add(g); return g; });
// volante, asientos, micrófono
const yoke = { position: V(0, 0, 0) };
const seat2 = new THREE.Group(); scene.add(seat2);
block(seat2, 0x5a3a2c, CX + 1.35, CX + 2.65, 0.1, 1.9, -0.3, -0.6, 0.02); block(seat2, 0x6a4636, CX + 1.4, CX + 2.6, 0.1, 0.7, 0.2, -0.3, 0.02); block(seat2, 0x4a2f24, CX + 1.6, CX + 2.4, 1.9, 2.15, -0.35, -0.55, 0.02);
const mic = new THREE.Group(); scene.add(mic); block(mic, 0x15171c, -0.04, 0.04, -0.09, 0.09, 0.03, -0.03, 0.01); block(mic, 0x6a6e76, -0.03, 0.03, 0.09, 0.13, 0.025, -0.025, 0.008);
const ceilL = glowMesh(0xff7a5a, 1.2, 0.35); ceilL.position.set(CX + 2.2, 0.5, 1.1); scene.add(ceilL);
const warn = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), basic(0xff4a3a)); warn.position.set(CX + 1.7, 0.6, 1.03); scene.add(warn);

// =====================================================================================
// TORRE (x = 80): radar, radio, mapa
// =====================================================================================
const TZ = -2.6;
picture(scene, 24, 8.4, TX, 4.2, TZ, (g, W, H) => { g.fillStyle = '#1c2646'; g.fillRect(0, 0, W, H); g.fillStyle = '#26335c'; for (let x = 0; x < W; x += 160) g.fillRect(x, 0, 5, H); g.fillStyle = '#111832'; g.fillRect(0, H * 0.82, W, H * 0.18); }, 1500);
block(scene, 0x4a3a2c, TX - 12, TX + 12, 0, 0.5, TZ + 0.1, TZ - 0.1, 0.02);
const tfloor = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.MeshBasicMaterial({ color: 0x2a2f3c })); tfloor.rotation.x = -PI / 2; tfloor.position.set(TX, 0.004, 3); scene.add(tfloor);
picture(scene, 2.6, 1.9, TX - 2.5, 3.0, TZ + 0.05, (g, W, H) => { g.fillStyle = '#0d1b36'; g.fillRect(0, 0, W, H); g.fillStyle = '#d6c9a0'; g.beginPath(); g.moveTo(W * 0.1, H * 0.7); g.bezierCurveTo(W * 0.2, H * 0.2, W * 0.4, H * 0.3, W * 0.45, H * 0.55); g.lineTo(W * 0.5, H * 0.8); g.lineTo(W * 0.15, H * 0.85); g.fill(); g.fillStyle = '#4a6a8a'; g.fillRect(W * 0.5, H * 0.1, W * 0.45, H * 0.8); g.fillStyle = '#d63c3c'; g.beginPath(); g.arc(W * 0.7, H * 0.4, 8, 0, 7); g.fill(); g.strokeStyle = '#ffd23a'; g.lineWidth = 4; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(W * 0.35, H * 0.5); g.lineTo(W * 0.7, H * 0.4); g.stroke(); g.setLineDash([]); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 420);
const radarCv = cvTex(512, 512, () => {});
function drawRadar(t) { const g = radarCv.cv.getContext('2d'), W = 512; g.fillStyle = '#05160f'; g.fillRect(0, 0, W, W);
  g.strokeStyle = '#2fbf6a'; g.lineWidth = 3; for (const r of [60, 120, 180, 235]) { g.beginPath(); g.arc(W / 2, W / 2, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(W / 2, 12); g.lineTo(W / 2, W - 12); g.moveTo(12, W / 2); g.lineTo(W - 12, W / 2); g.stroke();
  const a = t * 2.2; for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(80,255,150,${0.55 - i * 0.04})`; g.lineWidth = 6; g.beginPath(); g.moveTo(W / 2, W / 2); g.lineTo(W / 2 + Math.cos(a - i * 0.05) * 235, W / 2 + Math.sin(a - i * 0.05) * 235); g.stroke(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(0, 0, W, W); radarCv.t.needsUpdate = true; }
drawRadar(0);
const radarM = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: radarCv.t })); radarM.position.set(TX + 1.9, 2.15, TZ + 0.56); scene.add(radarM);
block(scene, 0x3a4150, TX + 0.95, TX + 2.85, 1.2, 3.05, TZ + 0.5, TZ + 0.3, 0.02);
const radarGlow = glowMesh(0x59ff8a, 3.6, 0.22); radarGlow.position.set(TX + 1.9, 2.15, TZ + 0.9); scene.add(radarGlow);
block(scene, 0x5a4a38, TX - 2.2, TX + 0.5, 0, 0.82, 1.0, -0.6, 0.02); block(scene, 0x7a6248, TX - 2.3, TX + 0.6, 0.82, 0.9, 1.1, -0.7, 0.02);
block(scene, 0x30343f, TX - 1.9, TX - 0.9, 0.9, 1.25, 0.2, -0.3, 0.02); block(scene, 0x3a4150, TX - 1.8, TX - 1.0, 1.25, 1.4, 0.15, -0.25, 0.015);
[-1.7, -1.4, -1.1].forEach((x, i) => { const kn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), flat(i % 2 ? 0xffd23a : 0xe9eef8)), 0.01); kn.rotation.x = PI / 2; kn.position.set(TX + x, 1.08, 0.22); scene.add(kn); });
const tmic = new THREE.Group(); tmic.position.set(TX + 0.15, 0.9, 0.55); scene.add(tmic); block(tmic, 0x15171c, -0.05, 0.05, 0, 0.22, 0.05, -0.05, 0.012); { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), flat(0x23262d)), 0.01); b.position.y = 0.26; tmic.add(b); }
{ const lg = new THREE.Group(); lg.position.set(TX + 0.2, 0.9, -0.2); scene.add(lg); rod(lg, V(0, 0, 0), V(0.1, 0.5, 0), 0.02, 0x23262d); const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.2, 12, 1, true), flat(0x2f6b4f, { side: THREE.DoubleSide })), 0.012); cone.position.set(0.1, 0.6, 0); lg.add(cone); const gl = glowMesh(0xffd48a, 1.6, 0.5); gl.position.set(0.1, 0.45, 0.2); lg.add(gl); }

// =====================================================================================
// MAR de día (x = 120): la búsqueda
// =====================================================================================
const seaD = cvTex(512, 512, (g, W) => { g.fillStyle = '#2f86c6'; g.fillRect(0, 0, W, W); for (let i = 0; i < 170; i++) { g.fillStyle = i % 3 ? '#5fb0e6' : '#8fd0f4'; g.fillRect(rnd() * W, rnd() * W, 18 + rnd() * 42, 3 + rnd() * 3); } });
seaD.t.wrapS = seaD.t.wrapT = THREE.RepeatWrapping; seaD.t.repeat.set(10, 8);
const seaM = new THREE.Mesh(new THREE.PlaneGeometry(70, 120), new THREE.MeshBasicMaterial({ map: seaD.t })); seaM.rotation.x = -PI / 2; seaM.position.set(MX, 0, -30); scene.add(seaM);
for (const [x, y, s] of [[-4, 6.2, 1.2], [2, 7.4, 1.4], [7, 5.8, 1], [-9, 7, 1.1]]) k.cloud(MX + x, y, -30, s * 2.2);
k.birds([[MX, 5.2, 0], [MX, 6.4, 7]], -12);
const boat = new THREE.Group(); boat.position.set(MX, 0, 0.4); scene.add(boat);
{ block(boat, 0x2f4a8a, -2.3, 2.3, 0.0, 0.5, 0.8, -0.8, 0.025); block(boat, 0xdfe3ea, -2.35, 2.35, 0.5, 0.58, 0.85, -0.85, 0.02);
  block(boat, 0xf4f1e8, -2.2, -1.0, 0.58, 1.5, 0.6, -0.6, 0.025); block(boat, 0x3b82c4, -2.1, -1.1, 1.0, 1.35, 0.62, 0.45, 0.012);
  block(boat, 0xd23c3c, 2.0, 2.3, 0.58, 1.0, 0.85, -0.85, 0.02); rod(boat, V(-1.6, 1.5, 0), V(-1.6, 3.0, 0), 0.04, 0x6a6e76); { const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.35), basic(0xffd23a)); fl.position.set(-1.3, 2.85, 0); boat.add(fl); }
  const life = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 18), flat(0xff6a3a)), 0.012); life.position.set(0.4, 0.95, 0.9); boat.add(life); }
const wake = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })); m.rotation.x = -PI / 2; m.userData.i = i; scene.add(m); return m; });
const searchP = new THREE.Group(); scene.add(searchP);          // avión de búsqueda (mira a +x)
{ const f = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 3.0, 6, 16), flat(0xd9dee6)), 0.03); f.rotation.z = PI / 2; searchP.add(f);
  const wg = outlined(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.09, 7.4), flat(0xbfc7d2)), 0.03); wg.position.set(0.2, 0.05, 0); searchP.add(wg);
  for (const z of [-2.8, -1.3, 1.3, 2.8]) { const en = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.7, 10), flat(0x8a929c)), 0.015); en.rotation.z = PI / 2; en.position.set(0.5, -0.05, z); searchP.add(en); }
  const fin = outlined(new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-1.4, 0.2), new THREE.Vector2(-2.1, 0.2), new THREE.Vector2(-2.0, 1.3), new THREE.Vector2(-1.7, 1.3)]), { depth: 0.07, bevelEnabled: false }), flat(0x3f6ea8)), 0.025); fin.position.z = -0.035; searchP.add(fin);
  const st = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.07, 2.4), flat(0xbfc7d2)), 0.02); st.position.set(-1.8, 0.25, 0); searchP.add(st);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), flat(0x3f6ea8)); nose.position.set(1.95, 0, 0); searchP.add(nose); }
const binoc = new THREE.Group(); scene.add(binoc);
for (const s of [-1, 1]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.16, 10), flat(0x23262d)), 0.01); b.rotation.x = PI / 2; b.position.x = s * 0.05; binoc.add(b); }
const flotsam = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), basic(0xe9eef5)); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// PLAYA (x = 160): la pieza del avión
// =====================================================================================
const sandT = cvTex(512, 512, (g, W) => { g.fillStyle = '#e2cf9c'; g.fillRect(0, 0, W, W); for (let i = 0; i < 700; i++) { g.fillStyle = i % 3 ? '#cdb985' : '#f0e0b4'; g.fillRect(rnd() * W, rnd() * W, 3 + rnd() * 4, 2 + rnd() * 2); } });
sandT.t.wrapS = sandT.t.wrapT = THREE.RepeatWrapping; sandT.t.repeat.set(6, 4);
const sand = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ map: sandT.t })); sand.rotation.x = -PI / 2; sand.position.set(BX, 0.002, 2); scene.add(sand);
const bsea = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: 0x2f86c6 })); bsea.rotation.x = -PI / 2; bsea.position.set(BX, 0.001, -22); scene.add(bsea);
const bfoam = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 0.25 - i * 0.06), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 - i * 0.2 })); m.rotation.x = -PI / 2; m.position.set(BX, 0.004 + i * 0.001, -3.4 - i * 1.2); scene.add(m); return m; });
for (const [x, y, s] of [[-5, 6.5, 1.2], [3, 7.6, 1.4], [8, 6, 1]]) k.cloud(BX + x, y, -14, s * 1.6);
k.birds([[BX, 5, 3], [BX, 6.2, 9]], -9);
for (const [x, z, s] of [[-5.5, -1.5, 0.5], [6, -1.2, 0.6], [-2.6, -2.2, 0.4], [4.3, -2.3, 0.5]]) { const r = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), flat(0x8a8272)), 0.02); r.position.set(BX + x, s * 0.5, z); r.scale.y = 0.7; scene.add(r); }
for (const [x, z] of [[-6.5, 0.5], [7, 0.6], [-3.2, -1.1], [3.8, -1.0], [0.5, -1.4]]) for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.5 + 0.12 * (i % 3)), new THREE.MeshBasicMaterial({ color: 0x6a9a58, side: THREE.DoubleSide })); b.position.set(BX + x + (i - 2.5) * 0.07, 0.27, z); b.rotation.z = (i - 2.5) * 0.2; scene.add(b); }
const part = new THREE.Group(); scene.add(part);   // la pieza (cubierta del motor de un Cessna 182)
{ const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.7, 20, 1, true, 0.3, 1.9), flat(0xe6e8ec, { side: THREE.DoubleSide })), 0.025); part.add(sh);
  const rustC = cvTex(8, 8, () => {}); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.06 + (i % 3) * 0.03, 10), basic(0xc8642a)); const a = 0.55 + i * 0.28; m.position.set(Math.sin(a) * 0.63, -0.2 + (i % 3) * 0.2, Math.cos(a) * 0.63); m.lookAt(m.position.clone().multiplyScalar(2)); part.add(m); }
  for (let i = 0; i < 6; i++) { const rv = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), basic(0x8a929c)); const a = 0.4 + i * 0.3; rv.position.set(Math.sin(a) * 0.63, 0.3, Math.cos(a) * 0.63); part.add(rv); } }
part.rotation.set(0.5, 0.9, 0.3);
const weed = Array.from({ length: 3 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.1), basic(0x3f6a4a)); m.rotation.x = -PI / 2; m.position.set(BX - 1.2 + i * 1.2, 0.01, -1.6); scene.add(m); return m; });

// ---------------- cuadro ----------------
const PLX = SX, UFO_BASE = V(SX, PY, 0);
const ufoPos = (t, out) => {
  const a = 0.75 * t;
  if (t >= T.ovni - 0.2 && t < T.plan + 0.9) return out.set(SX + 0.5 + 0.15 * Math.sin(t * 0.8), PY + 2.9 + 0.1 * Math.sin(t * 1.7), -0.8);          // quieto, justo arriba
  if (t >= T.sigui - 0.1) return out.set(SX + 0.4, 5.2 + 0.1 * Math.sin(t * 1.3), -4.5);
  return out.set(SX + 0.5 + Math.cos(a + 1.57) * 1.6, PY + 2.3 + 0.3 * Math.sin(t * 1.3), Math.sin(a + 1.57) * 1.6 - 0.4);
};
const COCK = { x: CX - 0.3, z: 0.25 };
const lightsPos = (t) => {                                 // dónde van las luces del objeto en el parabrisas (coordenadas del cielo)
  if (t < T.objeto - 0.2) return V(0, -30, 0);
  if (t < T.pasa - 0.3) return V(0.0 + 0.2 * Math.sin(t * 1.3), -1.6, 0);
  if (t < T.alred + 0.6) { const u = (t - (T.pasa - 0.3)) / 3.6; return V(lerp(-4.2, 3.4, ease(Math.min(u, 1))) + 0.35 * Math.sin(u * 14), -1.8 + 0.3 * Math.sin(u * 8 + 1), 0); }
  if (t < c[6] - 0.5) return V(0.9 + 0.2 * Math.sin(t * 1.6), -1.7 + 0.08 * Math.sin(t * 2.3), 0);
  return V(0.9 + 0.12 * Math.sin(t * 1.6), -1.65, 0);
};

function frame(t) {
  ALLT.forEach(a => { a.root.visible = false; }); ALLG.forEach(m => { m.visible = false; }); orbs.forEach(o => { o.visible = false; });
  const inDay = (t >= c[8] && t < c[10]);
  scene.background = inDay ? DAY : NIGHT;

  // ---------------- CIELO ----------------
  seaN.t.offset.set(t * 0.03, t * 0.012);
  glitter.forEach((m, i) => { m.material.opacity = 0.35 + 0.25 * Math.sin(t * 2.1 + i * 1.3); });
  island.position.set(SX + 24 - 0.55 * t, 0, -26); island.userData.glow.material.opacity = 0.65 + 0.25 * Math.sin(t * 3);
  const planeVis = t < VANISH || (t >= T.solo - 0.3 && t < c[9]) || (t >= c[10] && t < VANISH2);
  const poPop = t >= VANISH && t < T.solo - 0.3 ? 0 : 1;
  const pv = (t < VANISH) ? 1 : (t >= c[10] && t < VANISH2 ? 1 : 1);
  const showPlane = t < VANISH || (t >= c[10] && t < VANISH2);
  planeG.visible = showPlane;
  if (showPlane) {
    const bank = (t >= T.desor - 0.2 && t < T.plan) ? 0.5 * ease(prog(t, T.desor - 0.2, T.desor + 0.5)) * Math.sin((t - T.desor) * 3.4) : 0.05 * Math.sin(t * 1.3);
    const ff = t >= c[10] ? popIn(t, c[10], VANISH2 + 0.1, 0.35) : 1;
    planeG.position.set(SX, PY + 0.1 * Math.sin(t * 1.7), 0); planeG.rotation.set(bank * 0.45, 0.38, 0.03 * Math.sin(t * 2.3) + bank * 0.9);
    planeG.scale.setScalar(Math.max(ff, 0.001) * (t >= VANISH - 0.35 && t < VANISH ? 1 - 0.0 : 1));
    prop.rotation.x = t * 40;
    const pw = plane.userData.pw; pw.updateMatrixWorld(true);
    show(pilotS, { x: 0, y: 0, z: 0, face: -0.1, look: V(SX + 1.0, PY + 3.0, 2.0), mood: t < T.minutos ? 'worried' : 'surprised', blink: 0 }, t, 6);
    pilotS.head.getWorldPosition(head.ps);
    if (t < 3.4) { pilotS.pose(alive({ blink: blinkAt(t, 0.3), x: 0, y: 0, z: 0, face: -0.12, look: V(SX + 1.2, PY + 3.4, 2.0), mood: 'worried', handL: V(0, 0, 0), wL: 0 }, t, 6)); }
  } else pilotS.root.visible = false;
  if (t < VANISH) { puffP(t, VANISH - 0.35, SX, 0.4, 1, PY - 0.3); puffQ(t, VANISH - 0.2, SX - 0.8, 0.2, -1, PY - 0.2); }
  if (t >= c[10] && t < VANISH2 + 0.6) { puffP(t, VANISH2 - 0.1, SX, 0.4, 1, PY - 0.3); puffQ(t, VANISH2 + 0.05, SX - 0.8, 0.2, -1, PY - 0.2); }
  // el objeto
  const ufoT = (t < T.minutos + 3.4) || (t >= c[10] && t < T.plan + 0.4) || t >= T.sigui - 0.1;
  const ufoK = t >= T.sigui - 0.1 ? popIn(t, T.sigui - 0.1, END + 3, 0.4) : t >= c[10] ? popIn(t, c[10], T.plan + 0.35, 0.35) : (t > 0 ? (1 - prog(t, T.minutos + 3.0, T.minutos + 3.5)) : 1);
  ufo.visible = ufoT && ufoK > 0.01;
  if (ufo.visible) {
    ufoPos(t, ufo.position); ufo.rotation.set(0.05 * Math.sin(t * 1.4), 0.15 * Math.sin(t * 0.6), 0.08 * Math.sin(t * 1.1)); ufo.scale.setScalar(0.65 * Math.max(ufoK, 0.001));
    ufoLights.forEach((m, i) => { m.material.opacity = 0.5 + 0.1 * Math.sin(t * 3 + i); });
  }
  // olas de radio desde la avioneta cuando habla
  const talkingS = [[T.minutos - 0.2, T.minutos + 0.5]];
  radio.forEach((m, i) => { m.visible = false; });
  // planetas: el objeto "se convierte" en planetas (teoría)
  if (t >= T.plan - 0.1 && t < c[11] + 0.6) {
    const kk = prog(t, T.plan - 0.1, T.plan + 0.4);
    const P = [[SX - 0.8, 7.0, -3], [SX + 1.0, 7.8, -3], [SX - 1.5, 6.0, -3], [SX + 1.7, 6.5, -3]];
    orbs.forEach((o, i) => { o.visible = true; o.position.set(P[i][0] + 0.05 * Math.sin(t * 2 + i), P[i][1] + 0.05 * Math.cos(t * 1.7 + i), P[i][2]); o.scale.setScalar(Math.max(back(lin(t, T.plan - 0.1 + i * 0.12, T.plan + 0.3 + i * 0.12)), 0.001) * (1 - prog(t, c[11] - 0.1, c[11] + 0.4))); });
  }
  // signos del cielo
  if (false) { const q = 0; qM.forEach((m, i) => G(m, V(SX - 5, 3.2, 0), [-0.9, 0, 0.9][i], [0.4, 0.8, 0.4][i] + 0.06 * Math.sin(t * 5 + i), q * 1.0, 0.12 * Math.sin(t * 4 + i))); }
  if (t >= c[11]) { const q = popIn(t, T.nadie - 0.05, END + 3); qM.forEach((m, i) => G(m, V(SX, PY, 0), [-1.5, 0, 1.5][i], [0.5, 1.0, 0.5][i] + 0.06 * Math.sin(t * 5 + i), q * 0.9, 0.12 * Math.sin(t * 4 + i))); }
  if (t >= T.minutos - 0.4 && t < T.minutos + 1.8) G(bang, V(SX + 1.0, PY + 0.9, 0), 0, 0.2 + 0.05 * Math.sin(t * 8), popIn(t, T.minutos - 0.4, T.minutos + 1.8), 0.1 * Math.sin(t * 8));

  // ---------------- CABINA ----------------
  const inC = (t >= c[2] && t < c[4]) || (t >= c[5] && t < c[7] + 4.4);
  const pilotOn = inC && !(t >= T.corta + 0.05);
  const tilt = (t >= c[10]) ? 0 : 0;
  cabLights.position.copy(lightsPos(t)); cabLights.position.z = 0.4;
  cabLights.visible = (t >= PHASE.lights) && (t < T.corta + 0.05);
  skyG.rotation.z = 0; skyG.position.set(CX, 4.2, -5);
  const pt = { x: COCK.x, z: COCK.z };
  if (inC) {
    const base = { x: pt.x, z: pt.z, face: 0.22, squash: breathe(t) };
    let mood = [[0, 'neutral']], look = V(CX - 1.2, 3.6, 3.0), hR = null, wR = 0, ex = {};
    const micUp = (t >= T.cuenta - 0.1 && t < c[4]) || (t >= c[5] + 0.1 && t < T.corta);
    if (t < c[3]) { mood = [[0, 'happy'], [T.solo, 'neutral']]; look = V(CX, 1.5, 3.2); ex = { y: hop(t, T.veinte, 0.1) }; }
    else if (t < c[4]) { mood = [[0, 'neutral'], [T.objeto, 'worried'], [T.pasa, 'surprised']]; look = (t > T.objeto) ? V(lerp(CX - 2, CX + 3, prog(t, T.pasa, T.alred)), 4.2, 1.5) : V(CX, 1.5, 3.2); }
    else if (t < T.motor - 0.2) { mood = [[0, 'worried']]; look = V(CX, 1.5, 3.2); }
    else if (t < T.quieto - 0.3) { mood = [[0, 'effort'], [T.fallar, 'worried']]; look = V(CX + 0.7, 0.55, 1.1); }
    else if (t < T.piden) { mood = [[0, 'surprised'], [T.arriba, 'worried']]; look = V(CX + 0.7, 4.2, 1.5); }
    else if (t < T.resp) { mood = [[0, 'worried']]; look = V(CX, 1.5, 3.2); }
    else if (t < T.noes - 0.1) { mood = [[0, 'worried']]; look = V(CX, 1.5, 3.2); }
    else if (t < T.desp) { mood = [[0, 'surprised']]; look = V(CX, 1.5, 3.2); ex = { y: hop(t, T.noes, 0.12) }; }
    else { mood = [[0, 'worried'], [T.ruido, 'surprised']]; look = V(CX - 1.0, 3.9, 3.0); const sh = win(t, T.ruido - 0.05, T.corta, 0.2); ex = { lean: 0.05 * Math.sin(t * 38) * sh, y: 0.01 * Math.sin(t * 52) * sh }; }
    if (pilotOn) {
      pilot.head.getWorldPosition(hv);
      const mouth = V(hv.x + 0.3, hv.y - 0.12, hv.z + 0.3);
      const base2 = { ...base, ...ex, look, handL: V(CX - 0.75, 0.9, 0.55), wL: 1, handR: micUp ? mouth : V(CX + 0.2, 0.9, 0.55), wR: 1, tilt: 0 };
      if (t >= c[3] && t < c[4] || t >= T.diga) { /* mano libre gesticula */ }
      show(pilot, { ...base2, ...moodAt(t, mood) }, t, 1);
      pilot.head.getWorldPosition(head.p);
      mic.visible = true; pilot.hand(1, hv2); mic.position.copy(hv2).add(tmp.set(0.0, 0.08, 0.04)); mic.rotation.z = micUp ? 0.3 : 0;
      yoke.position.set(CX - 0.3 + 0.03 * Math.sin(t * 1.3), 1.12, 0.72);
    } else { pilot.root.visible = false; mic.visible = false; }
    // reloj de RPM que tiembla cuando falla el motor
    const bad = prog(t, T.motor - 0.1, T.motor + 0.4) * (t < T.quieto ? 1 : 0.8);
    needles.forEach((g, i) => { g.rotation.z = -(i === 2 ? lerp(-0.3, 0.4, 0.5 + 0.5 * Math.sin(t * 9)) * bad + lerp(-0.2, 0.6, 1 - bad) * (1 - bad) : 0.3 * Math.sin(t * 1.2 + i) - 0.3); });
    warn.visible = bad > 0.1 && Math.sin(t * 10) > -0.2; ceilL.visible = warn.visible;
    // signos
    const hp = head.p;
    if (t >= T.objeto && t < T.pasa) G(bang, hp, -0.5, 0.45, popIn(t, T.objeto, T.pasa) * 0.85, 0.1 * Math.sin(t * 7));
    if (t >= T.raro && t < T.motor) G(qM[0], hp, 0.5, 0.5, popIn(t, T.raro + 0.2, T.motor) * 0.7, 0.1 * Math.sin(t * 6));
    if (t >= T.arriba - 0.2 && t < T.piden) G(bang, hp, -0.5, 0.45, popIn(t, T.arriba - 0.2, T.piden) * 0.85, 0.1 * Math.sin(t * 7));
    if (t >= T.diga && t < T.noes - 0.1) qM.forEach((m, i) => G(m, hp, [-0.36, 0.36, 0][i], [0.35, 0.35, 0.6][i] + 0.04 * Math.sin(t * 5 + i), popIn(t, T.diga, T.noes - 0.1) * 0.65, 0.12 * Math.sin(t * 4 + i)));
    if (t >= T.corta + 0.0 && t < T.corta + 0.8) qM.forEach((m, i) => G(m, V(CX - 0.3, 1.0, 0.3), [-0.5, 0.5, 0][i], [0.5, 0.5, 0.9][i], popIn(t, T.corta, T.corta + 0.8) * 0.8, 0.12 * Math.sin(t * 4 + i)));
    if (t >= T.corta && t < T.corta + 0.6) { puffP(t, T.corta, CX - 0.3, 0.6, 1, 1.0); puffQ(t, T.corta + 0.05, CX - 0.2, 0.6, -1, 1.0); }
    // olas de radio de la cabina hacia la torre mientras habla
    const rt = micUp && pilotOn;
    radio.forEach((m, i) => { const u = ((t * 0.9 + i / 3) % 1); m.visible = rt && inC; if (!m.visible) return; m.position.set(CX + 1.1 + 0.2 * u, 1.3, 0.5); m.scale.setScalar(0.1 + 0.7 * u); m.material.opacity = 0.55 * (1 - u); m.lookAt(camera0); });
    sparks.forEach((m, i) => { if (!(t >= T.avion - 0.1 && t < T.desp)) return; G(m, V(CX - 0.3, 1.5, 0.3), [-0.9, 0.9, -0.8, 0.8][i], [0.8, 0.8, -0.3, -0.3][i], popIn(t, T.avion - 0.05, T.desp) * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
  } else { mic.visible = false; warn.visible = false; ceilL.visible = false; }

  // ---------------- TORRE ----------------
  const earlyT = t >= T.aparecer + 0.1 && t < c[2];
  if ((t >= c[4] && t < c[5]) || earlyT) {
    drawRadar(t);
    const hs = T.hay + 0.1;
    show(ctrl, { x: TX - 0.45, z: -0.1, face: 0.3, look: t < T.hay ? V(TX - 0.6, 1.5, 3.2) : t < T.cerca ? V(radarM.position.x - 0.5, 1.6, 0.8) : V(TX - 0.6, 1.5, 3.2), handL: V(TX - 0.85, 1.1, 0.6), wL: 1, handR: talk(t, TX - 0.45, -0.1, 1, 2), wR: 0.7,
      y: hop(t, T.torre, 0.1), squash: breathe(t), ...(earlyT ? { mood: 'worried' } : moodAt(t, [[0, 'neutral'], [T.hay, 'worried'], [T.cerca, 'neutral']])) }, t, 2);
    ctrl.head.getWorldPosition(head.c);
    G(xMark, radarM.position, 0.0, 0.0, popIn(t, T.otro, T.cerca + 0.5) * 0.9, 0.1 * Math.sin(t * 6));
    if (t >= c[4] && t < T.hay) G(bang, head.c, 0.5, 0.45, popIn(t, T.torre, T.hay) * 0.6, 0.1 * Math.sin(t * 7));
    if (earlyT) qM.forEach((m, i) => G(m, head.c, [-0.4, 0.4, 0][i], [0.45, 0.45, 0.72][i] + 0.04 * Math.sin(t * 5 + i), popIn(t, T.aparecer + 0.4, c[2]) * 0.75, 0.12 * Math.sin(t * 4 + i)));
  }

  // ---------------- MAR (búsqueda) ----------------
  searchP.visible = false; binoc.visible = false; wake.forEach(m => { m.visible = false; });
  part.visible = t >= c[9] && t < c[10];
  if (t >= c[8] && t < c[9]) {
    seaD.t.offset.set(t * 0.03, t * 0.012);
    boat.position.set(MX + 0.0, 0.05 * Math.sin(t * 1.6), 0.4); boat.rotation.set(0.02 * Math.sin(t * 1.2), 0, 0.035 * Math.sin(t * 1.5));
    wake.forEach((m, i) => { m.visible = true; const u = ((t * 0.6 + i / 8) % 1); m.position.set(MX - 2.4 - 3.5 * u, 0.01, 0.4 + (i % 2 ? 0.35 : -0.35) * (0.3 + u)); m.scale.set(0.6 + u, 1, 1); m.material.opacity = 0.75 * (1 - u); });
    const u = lin(t, c[8] - 0.2, T.mar2 + 1.5); searchP.position.set(MX - 8 + 14 * u, 4.3 + 0.1 * Math.sin(t * 1.5), -3 + 0.4 * u); searchP.rotation.set(0.04 * Math.sin(t * 1.2), -0.35 + 0.1 * u, 0.04 * Math.sin(t * 2.2)); searchP.visible = u < 1.0;
    // un segundo paso por el cielo, más lejos
    if (t > T.noap) { searchP.visible = true; const u2 = lin(t, T.noap - 0.2, c[9]); searchP.position.set(MX + 8 - 14 * u2, 5.0, -8); searchP.rotation.set(0, PI + 0.3, 0.04 * Math.sin(t * 2)); }
    const bx = MX - 0.1;
    show(sailor, { x: bx, y: 0.58 + 0.05 * Math.sin(t * 1.6), z: 0.55, face: lerp(-0.1, 0.3, prog(t, T.noap - 0.3, T.noap + 0.3)), look: t < T.noap ? V(MX - 1 + 2 * Math.sin(t * 0.8), 3.3, 3.2) : V(MX - 2, 1.4, 3.2),
      handL: t < T.noap ? V(bx - 0.06, 1.9, 0.95) : V(bx - 0.3, 1.1, 0.8), wL: t < T.noap ? 1 : 0.3, handR: t < T.noap ? V(bx + 0.14, 1.9, 0.95) : V(bx + 0.4, 1.2, 0.7), wR: 1, squash: breathe(t), ...moodAt(t, [[0, 'neutral'], [T.aire, 'surprised'], [T.noap, 'worried']]) }, t, 3);
    if (t < T.noap) { sailor.hand(0, hv); sailor.hand(1, hv2); binoc.visible = true; binoc.position.copy(hv).add(hv2).multiplyScalar(0.5); binoc.rotation.set(0, 0, 0); } else binoc.visible = false;
    sailor.head.getWorldPosition(head.s);
    show(sailor2, { x: MX + 1.15, y: 0.58 + 0.05 * Math.sin(t * 1.6), z: 0.5, face: -0.3, look: V(MX + 4 * Math.sin(t * 0.5), 1.0, 2.5), handL: talk(t, MX + 1.15, 0.5, -1, 1), wL: 0.6, handR: V(MX + 1.45, 1.25, 0.9), wR: t > T.dias ? 1 : 0, squash: breathe(t, 1), ...moodAt(t, [[0, 'neutral'], [T.noap, 'worried']]) }, t, 4);
    sailor2.head.getWorldPosition(head.s2);
    if (t >= T.noap) { const q = popIn(t, T.noap + 0.1, c[9] + 0.1); qM.forEach((m, i) => G(m, head.s, [-0.36, 0.36, 0][i], [0.4, 0.4, 0.66][i] + 0.04 * Math.sin(t * 5 + i), q * 0.7, 0.12 * Math.sin(t * 4 + i))); }
    flotsam.forEach(m => { m.visible = false; });
  }

  // ---------------- PLAYA ----------------
  if (t >= c[9] && t < c[10]) {
    sandT.t.offset.set(0, 0);
    bfoam.forEach((m, i) => { m.position.z = -3.0 - i * 1.2 + 0.5 * Math.sin(t * 0.9 - i * 0.7); });
    const px = BX + 0.5, k2 = prog(t, T.pieza - 0.6, T.pieza + 0.2);
    part.position.set(px, 0.38 + 0.0, 0.1); part.rotation.set(0.5, 0.9 + 0.04 * Math.sin(t * 1.5), 0.3);
    const find = popIn(t, c[9], c[10]);
    show(comber, { x: BX - 0.75, z: 0.5, face: 0.45, crouch: 0.55, lean: 0.25, look: t < T.pieza ? V(BX - 1, 1.5, 3.2) : V(px, 0.5, 0.2), handR: V(px - 0.3, 0.55, 0.45), wR: back(lin(t, T.pieza - 0.4, T.pieza)),
      handL: V(BX - 1.05, 0.7, 0.55), wL: 0.7, y: hop(t, T.pieza - 0.2, 0.12), ...moodAt(t, [[0, 'neutral'], [T.pieza - 0.3, 'surprised'], [T.pero2, 'worried']]) }, t, 5);
    comber.head.getWorldPosition(head.cb);
    show(comber2, { x: BX + 1.75, z: 0.9, face: -0.5, look: V(px, 0.7, 0.4), handL: talk(t, BX + 1.75, 0.9, -1, 3), wL: 0.7, handR: V(BX + 1.45, 1.2, 1.2), wR: t > T.modelo ? 1 : 0.2, squash: breathe(t, 3), ...moodAt(t, [[0, 'neutral'], [T.modelo, 'surprised'], [T.pero2, 'worried']]) }, t, 6);
    comber2.head.getWorldPosition(head.cb2);
    G(bang, head.cb, 0.5, 0.35, popIn(t, T.pieza, T.modelo) * 0.8, 0.1 * Math.sin(t * 8));
    if (t >= T.pero2) { const q = popIn(t, T.pero2, c[10] + 0.1); qM.forEach((m, i) => G(m, head.cb2, [-0.36, 0.36, 0][i], [0.4, 0.4, 0.66][i] + 0.04 * Math.sin(t * 5 + i), q * 0.7, 0.12 * Math.sin(t * 4 + i))); }
    sparks.forEach((m, i) => { if (!(t >= T.pieza && t < T.modelo + 0.6)) return; G(m, part.position, [-0.8, 0.8, -0.7, 0.7][i], [0.7, 0.7, -0.1, -0.1][i], popIn(t, T.pieza, T.modelo + 0.6) * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
  }
}
const camera0 = k.camera.position;

// ---------------- lista de tomas ----------------
// S = cielo, C = cabina, T = torre, M = mar, B = playa. Una toma cada 1,5-2 s; `cut: true` solo al cambiar de lugar.
const PX = SX;
k.shots([
  // CIELO 0-8,7: el objeto lo sigue, la avioneta se esfuma
  { t: 0, pos: [PX + 1.7, PY + 0.5, 6.6], look: [PX + 0.4, PY + 1.4, 0] },                                     // 0 avioneta de cerca, piloto en la ventanilla y el objeto arriba
  { t: 1.35, pos: [PX - 1.4, PY - 0.6, 8.2], look: [PX + 0.2, PY + 2.4, -0.6] },                               // 1,3 contrapicado al objeto y sus cuatro luces ("enorme")
  { t: 2.35, pos: [PX - 2.4, PY + 1.2, 9.5], look: [PX, PY + 1.0, 0] },                                       // 2,3 general, la avioneta chica sobre el mar
  { t: T.mar - 0.1, pos: [PX + 0.5, 1.8, 8], look: [PX - 0.4, PY + 0.8, 0] },                              // 3,4 casi a ras del agua, luna y reflejo
  { t: c[1], pos: [PX + 3.0, PY + 0.8, 9.5], look: [PX + 0.4, PY + 0.7, 0] },                                       // 4 de costado, de más cerca
  { t: T.minutos + 0.5, pos: [PX - 2.8, PY + 3.4, 8], look: [PX, PY + 2.2, -0.6] },                          // 4,5 el objeto desde arriba, luces
  { t: T.ni - 0.1, pos: [PX, PY + 0.8, 13], look: [PX, PY + 0.8, 0] },                                       // 5,3 general
  { t: T.avio1 - 0.25, pos: [PX + 2.0, PY + 0.4, 5.6], look: [PX + 0.6, PY + 0.4, 0] },                       // 5,8 la hélice y la trompa
  { t: T.aparecer - 0.7, pos: [PX + 1.2, PY + 0.6, 6.8], look: [PX + 0.3, PY + 0.4, 0] },
  { t: T.aparecer + 0.1, pos: [TX - 0.2, 1.55, 5.2], look: [TX - 0.2, 1.5, 0], cut: true },                           // 6,7 justo cuando se esfuma
  // CABINA 8,74-18,1
  { t: c[2], pos: [CX - 0.3, 1.52, 3.4], look: [CX - 0.3, 1.5, 0], cut: true },                              // 8,74 el piloto de frente ("veinte años")
  { t: T.veinte + 0.55, pos: [CX - 0.3, 1.6, 3.2], look: [CX - 0.3, 1.55, 0.2] },                              // 9,3 más cerca
  { t: T.solo - 0.05, pos: [CX + 0.7, 1.7, 8.0], look: [CX + 0.7, 1.55, 0] },                                   // 10 general: el asiento de al lado vacío (solo)
  { t: T.avio2 - 0.3, pos: [CX, 0.15, 2.8], look: [CX, 0.15, 1.0] },                               // 11 los relojes ("avioneta")
  { t: T.isla - 0.5, pos: [CX + 1.5, 2.1, 5.6], look: [CX + 1.7, 2.3, -1] },                                  // 12 el parabrisas con la isla y el faro a lo lejos
  { t: c[3], pos: [CX - 0.3, 1.55, 3.0], look: [CX - 0.3, 1.55, 0], },                                         // 13,15 "por radio cuenta": cara de frente
  { t: T.objeto - 0.2, pos: [CX, 1.7, 5.0], look: [CX, 1.9, -3] },                                              // 14,1 las cuatro luces en el parabrisas
  { t: T.luces - 0.15, pos: [CX - 0.4, 1.6, 3.8], look: [CX - 0.2, 1.8, -1] },                                 // 14,75 cara + luces
  { t: T.pasa - 0.15, pos: [CX, 1.9, 7.0], look: [CX, 2.0, -2] },                                               // 15,5 pasan sobre él
  { t: T.vueltas - 0.2, pos: [CX - 0.3, 1.6, 4.4], look: [CX - 0.3, 1.8, -0.3], glide: true },                // 16,7 sigue las luces
  { t: T.alred - 0.1, pos: [CX + 0.6, 1.5, 8.0], look: [CX + 0.3, 2.0, 0] },                                   // 17,3 general de la cabina
  // TORRE 18,14-21,15
  { t: c[4], pos: [TX - 0.2, 1.55, 5.2], look: [TX - 0.2, 1.5, 0], cut: true },                                 // 18,14 el controlador y la radio
  { t: T.hay - 0.2, pos: [TX + 2.35, 2.1, 5.2], look: [TX + 2.35, 2.15, -1] },                                     // 19,2 el radar vacío (barrido)
  { t: T.otro - 0.1, pos: [TX - 0.4, 1.6, 3.4], look: [TX - 0.4, 1.55, 0] },                                   // 19,9 cara del controlador
  // CABINA 21,15-34,6
  { t: c[5], pos: [CX - 0.15, 1.55, 3.0], look: [CX - 0.15, 1.55, 0], cut: true },                             // 21,15 "pero ahí se pone todavía más raro"
  { t: T.raro - 0.1, pos: [CX + 0.1, 1.7, 6.4], look: [CX + 0.1, 1.7, 0] },                                    // 22,5
  { t: T.motor - 0.35, pos: [CX, 0.3, 2.6], look: [CX, 0.3, 1.0] },                               // 23,35 el reloj de RPM
  { t: T.fallar - 0.1, pos: [CX - 0.25, 1.55, 3.0], look: [CX - 0.25, 1.52, 0] },                              // 24,3 cara de esfuerzo
  { t: T.quieto - 0.4, pos: [CX, 2.0, 6.0], look: [CX, 2.1, -2] },                                              // 25,4 el objeto quieto en el parabrisas
  { t: T.arriba - 0.3, pos: [CX - 0.2, 1.5, 3.8], look: [CX - 0.2, 1.7, 0], },                                 // 26,4 mira hacia arriba
  { t: c[6], pos: [CX - 0.2, 1.6, 3.3], look: [CX - 0.2, 1.55, 0] },                                          // 27,24 le piden que diga qué es
  { t: T.diga - 0.1, pos: [CX + 0.3, 1.6, 6.8], look: [CX + 0.2, 1.7, 0] },                                    // 28,3 general con signos de pregunta
  { t: T.resp - 0.05, pos: [CX - 0.2, 1.55, 3.0], look: [CX - 0.2, 1.52, 0] },                                 // 29,5 la cara
  { t: T.noes - 0.15, pos: [CX - 0.2, 1.5, 3.6], look: [CX - 0.2, 1.52, 0] },                                  // 30,35 "no es un avión" (atrás para dejar el cartel)
  { t: T.desp - 0.1, pos: [CX, 2.0, 6.0], look: [CX, 2.1, -2] },                                                // 31,7 el parabrisas
  { t: T.ruido - 0.1, pos: [CX - 0.25, 1.55, 3.0], look: [CX - 0.25, 1.52, 0] },                                // 32,7 el ruido: cara de susto
  { t: T.metal + 0.35, pos: [CX - 0.2, 1.5, 4.8], look: [CX - 0.2, 1.4, 0] },                                  // 33,45
  { t: T.transm - 0.1, pos: [CX + 0.1, 1.55, 6.4], look: [CX + 0.1, 1.45, 0] },                                // 34,2 la transmisión se corta
  // MAR 35,76-40,7
  { t: c[8], pos: [MX - 0.3, 2.5, 12.5], look: [MX - 0.3, 2.2, 0], cut: true },                                   // 35,76 general: el avión de búsqueda y el barco
  { t: T.aire - 0.15, pos: [MX - 1.0, 1.0, 9], look: [MX - 2.6, 4.3, -3] },                                  // 36,2 el avión desde abajo
  { t: T.mar2 - 0.15, pos: [MX + 0.5, 2.0, 6.4], look: [MX + 0.5, 1.5, 0.4] },                                 // 36,7 el barco con los marineros
  { t: T.dias - 0.1, pos: [MX + 0.5, 1.8, 7.5], look: [MX + 0.2, 1.2, 0] },                                    // 37,4
  { t: c[8] + 2.55, pos: [MX + 0.5, 1.9, 5.6], look: [MX + 0.5, 1.7, 0.5] },                                  // 38,3 el marinero baja los binoculares
  { t: T.piloto - 0.15, pos: [MX + 0.5, 2.4, 10], look: [MX + 0.5, 1.6, 0] },                                   // 39,2 mar vacío
  { t: T.avion3 - 0.15, pos: [MX + 4.0, 1.0, 9], look: [MX, 1.2, -4] },                                          // 40 ni rastro
  // PLAYA 40,7-46,98
  { t: c[9], pos: [BX + 0.1, 1.4, 7.4], look: [BX + 0.1, 1.2, 0], cut: true },                                   // 40,7 playa
  { t: T.desp2 - 0.2, pos: [BX - 0.2, 1.3, 6.2], look: [BX - 0.1, 0.9, 0.3] },                                  // 41,2
  { t: T.pieza - 0.25, pos: [BX + 0.5, 1.0, 4.8], look: [BX + 0.5, 0.65, 0.2] },                                // 42,0 la pieza de cerca
  { t: T.modelo - 0.1, pos: [BX + 0.6, 1.3, 8.4], look: [BX + 0.6, 1.0, 0.3] },                                 // 43,2 los dos
  { t: T.apar2 - 0.1, pos: [BX + 0.4, 2.4, 11], look: [BX + 0.4, 1.1, -0.6] },                                  // 44 la playa con el mar atrás
  { t: T.pero2 - 0.15, pos: [BX + 0.5, 1.4, 9.4], look: [BX + 0.5, 1.0, 0.3] },                                // 45,35 caras de duda
  { t: T.caso - 0.1, pos: [BX + 0.4, 1.4, 9.0], look: [BX + 0.4, 1.0, 0.3] },                                    // 46,3
  // CIELO 46,98-57,1: teoría del objeto, los planetas, el vacío y vuelta al principio
  { t: c[10], pos: [PX + 0.6, PY + 1.6, 8.6], look: [PX + 0.5, PY + 2.6, -0.8], cut: true },                    // 46,98 "¿un ovni?" el objeto grande sobre la avioneta
  { t: T.solo2 - 0.1, pos: [PX + 3.0, PY + 1.2, 11], look: [PX + 0.2, PY + 1.4, 0] },                           // 47,8 general
  { t: T.teoria - 0.15, pos: [PX - 2.0, PY + 0.2, 7.2], look: [PX, PY + 0.4, 0] },                              // 48,35
  { t: T.otros - 0.1, pos: [PX + 2.4, PY + 0.3, 9], look: [PX + 0.3, PY + 0.4, 0] },                          // 49,2 se ladea
  { t: T.desor - 0.2, pos: [PX - 0.4, PY + 0.3, 6.6], look: [PX + 0.6, PY + 0.4, 0] },                          // 49,8 primer plano: el piloto marea
  { t: T.desor + 0.8, pos: [PX + 0.2, PY + 1.4, 10], look: [PX, PY + 1.8, -1] },                                // 50,8
  { t: T.plan - 0.2, pos: [PX, PY + 3.6, 9.5], look: [PX, PY + 3.8, -3] },                                      // 51,1 planetas
  { t: T.luces2 - 0.1, pos: [PX + 0.4, PY + 3.4, 7.2], look: [PX + 0.2, PY + 3.7, -3] },                        // 52,3
  { t: c[11], pos: [PX + 1.8, PY + 0.6, 10], look: [PX, PY + 0.6, 0] },                                         // 53,04 la avioneta se esfuma
  { t: T.hoy + 0.5, pos: [PX + 1.8, PY + 0.5, 6.0], look: [PX + 0.5, PY + 0.4, 0] },                                         // 54 cielo vacío
  { t: T.sabe - 0.1, pos: [PX + 0.6, PY + 0.5, 4.8], look: [PX + 0.5, PY + 0.4, 0] },                                   // 54,6
  { t: T.sigui - 0.3, pos: [PX + 0.8, PY + 1.8, 7.5], look: [PX + 0.4, 5.0, -4.5] },                             // 55 vuelve el objeto
  { t: T.ni2 - 0.1, pos: [PX + 0.6, 5.0, 4.8], look: [PX + 0.4, 5.2, -4.5] },                                    // 56 sus luces, como al principio
], { sway: 0.025, push: 0.07, move: 0.3 });
k.follow(() => planeG.position);

// ---------------- carteles (la fecha y el lugar van en el cartel; en la voz no) ----------------
tag({ text: 'Australia, 1978', big: true, off: BIG, from: -0.4, to: T.noche - 0.05 });
tag({ text: '¡Algo lo sigue!', big: true, off: BIG, from: T.noche, to: c[1] });
tag({ text: 'Nunca más apareció', big: true, off: BIG, from: T.ni - 0.1, to: T.aparecer - 0.1 });
tag({ text: '¿Qué pasó?', big: true, off: BIG, from: T.nunca, to: c[2] });
tag({ text: '20 años', big: true, off: BIG, from: T.veinte - 0.1, to: T.solo - 0.1 });
tag({ text: 'Volaba solo', big: true, off: BIG, from: T.solo, to: T.isla - 0.2 });
tag({ text: 'Rumbo a la isla', big: true, off: BIG, from: T.isla - 0.2, to: c[3] });
tag({ text: 'Cuatro luces', big: true, off: BIG, from: T.luces - 0.1, to: T.pasa - 0.1 });
tag({ text: '¡Da vueltas!', big: true, off: BIG, from: T.vueltas - 0.1, to: c[4] });
tag({ text: 'Torre de control', big: true, off: BIG, from: c[4] + 0.1, to: T.hay - 0.1 });
tag({ text: 'Sin otro avión', big: true, off: BIG, from: T.hay, to: c[5] });
tag({ text: 'El motor falla', big: true, off: BIG, from: T.motor, to: T.quieto - 0.4 });
tag({ text: 'Quieto, arriba', big: true, off: BIG, from: T.quieto - 0.3, to: c[6] });
tag({ text: '¿Qué es?', big: true, off: BIG, from: T.diga, to: T.resp });
tag({ text: '«No es un avión»', big: true, off: BIG, from: T.noes - 0.1, to: T.desp });
tag({ text: 'Ruido metálico', big: true, off: BIG, from: T.ruido - 0.05, to: T.transm - 0.15 });
tag({ text: 'Silencio', big: true, off: BIG, from: T.transm, to: c[8] });
tag({ text: 'Sin rastros', big: true, off: BIG, from: c[8] + 0.1, to: T.noap - 0.1 });
tag({ text: 'Ni piloto ni avión', big: true, off: BIG, from: T.noap, to: c[9] });
tag({ text: '5 años después', big: true, off: BIG, from: T.cinco - 0.05, to: T.pieza - 0.2 });
tag({ text: 'Una pieza', big: true, off: BIG, from: T.pieza - 0.1, to: T.modelo - 0.1 });
tag({ text: 'Cessna 182', big: true, off: BIG, from: T.modelo, to: T.pero2 - 0.1 });
tag({ text: 'No resuelve nada', big: true, off: BIG, from: T.pero2, to: c[10] });
tag({ text: 'Teoría: ¿ovni?', big: true, off: BIG, from: c[10] + 0.1, to: T.otros - 0.1 });
tag({ text: 'Se desorientó', big: true, off: BIG, from: T.otros, to: T.plan - 0.2 });
tag({ text: 'Planetas', big: true, off: BIG, from: T.plan, to: c[11] });
tag({ text: 'Venus', at: () => orbs[0].position, off: [-150, -40], from: T.plan + 0.3, to: c[11] });
tag({ text: 'Marte', at: () => orbs[1].position, off: [140, -40], from: T.plan + 0.45, to: c[11] });
tag({ text: 'Hasta hoy', big: true, off: BIG, from: T.hoy - 0.1, to: T.sabe - 0.1 });
tag({ text: '¿Qué lo siguió?', big: true, off: BIG, from: T.sabe, to: END + 1 });

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
sfx(VANISH, 'puff', 0.6); sfx(VANISH - 0.35, 'whoosh', 0.6);
sfx(T.aparecer - 0.5, 'riser', 0.3);
sfx(T.objeto, 'pop', 0.4);
sfx(T.motor, 'tap', 0.6); sfx(T.motor + 0.3, 'tap', 0.5); sfx(T.motor + 0.6, 'tap', 0.5);
sfx(c[6] + 0.45, 'riser_to', 1);                                  // el silencio del impacto: el riser termina cuando arranca la voz
sfx(T.noes, 'boom', 0.55);
sfx(T.ruido, 'clang', 0.5); sfx(T.metal, 'hiss', 0.4);
sfx(T.corta, 'thud', 0.6);
sfx(c[8], 'whoosh', 0.5);
sfx(T.pieza, 'clang', 0.4);
sfx(c[10], 'riser', 0.35);
sfx(VANISH2, 'puff', 0.5); sfx(VANISH2 - 0.1, 'whoosh', 0.5);
sfx(T.sigui, 'boom', 0.5);

k.run(frame);
