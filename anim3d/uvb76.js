// Episodio (misterios, lote 4, variante control): UVB-76, "The Buzzer". Una radio rusa de onda corta (4625 kHz)
// que zumba todo el día desde los 70; a veces una voz lee números y palabras sueltas; la transmisora se mudó y la
// base quedó abandonada; unos exploradores encontraron un cuaderno con la frecuencia; nadie confirmó para qué sirve.
//
// Decorados lado a lado en x:
//   0 CUARTO DE RADIO (noche)   40 SALA DE TRANSMISIÓN (militar)   80 BASE en el bosque nevado
//   120 EDIFICIO ABANDONADO (adentro, linternas)   160 CASA con la tele prendida (analogía)
// Bandos: radioaficionado VERDE · veterano ROJO LADRILLO · operadores GRIS AZULADO · exploradores AMARILLO · ladrón NEGRO.
//
// LISTA DE TOMAS (una cada 1,5-2,5 s; [E] = eslabón de la cadena y lo que suma a la vista)
//  0,0  CUARTO  plano medio: el radioaficionado con auriculares frente a la radio, aguja en 4625, ondas + "BZZZ"
//  1,3  dial de cerca: la aguja tiembla sobre 4625 (la cifra es un objeto de la escena)
//  3,0  cara con auriculares: abre los ojos, las ondas salen del parlante
//  4,9  reloj de pared que gira a toda velocidad + ventana que pasa de día a noche ("todo el día")
//  6,9  almanaque que vuela de hoja: AÑOS 70 → 80 → 90 → 2000 → 2010 → 2020 → 2026
//  8,9  entra el veterano (rojo) caminando, se ríe
// 10,5  primer plano del veterano: "¡Es una radio rota!" y le da un golpe a la radio (thud), las ondas siguen
// 11,8  [E1 pero no falla] el contador del escritorio sube 1..25 "POR MINUTO" con cada zumbido
// 13,3  el veterano se sorprende (!), el radioaficionado señala el contador
// 15,3  [E2 pero se corta] las ondas desaparecen, los dos se inclinan hacia la radio
// 17,0  globo que sale del parlante: "180 08 BROMAL 74 27 99 14"
// 18,6  primer plano: el radioaficionado escribe en su libreta
// 20,0  la tarjeta BROMAL aparece clavada en el corcho
// 20,6  [E3 así que lo graban] el grabador de cinta con las bobinas girando
// 22,4  corcho: aparecen ALFABETO, BILLAR, CASA DE TÉ
// 26,0  [E4 pero se cuela una charla] parlante de cerca, globitos "…" detrás de las ondas
// 28,1  radioaficionado aprieta los auriculares, ojos grandes
// 29,4  globo "…GENERADOR…"
// 31,6  SALA (corte) [E5 así que hay gente] dos operadores grises charlando frente al parlante y el micrófono
// 33,1  BASE (corte): edificio de ladrillo en la nieve + mástil de antena con ondas; cartel ZONA MILITAR
// 34,6  cartel de ruta "MOSCÚ →" (viaje suave)
// 35,8  [E6 pero se muda] un camión se lleva los equipos, las ondas del mástil se apagan
// 37,8  ventanas que se apagan y se rompen, cae nieve: base vacía
// 39,0  ABANDONADO (corte) [E7 así que entran] dos exploradores amarillos con linternas por la puerta
// 41,0  linternas que barren escritorios rotos, papeles y un archivero abierto
// 43,6  [E8 IMPACTO] un explorador levanta un cuaderno (polvo)
// 45,8  el cuaderno de cerca: "4625 kHz" anotado y marcado en rojo
// 47,3  los dos exploradores sorprendidos (!)
// 48,6  [E9 pero ningún papel dice] papeles que vuelan, "?" al costado de la cabeza
// 50,6  SALA (corte): hipótesis 1, el operador frente al mapa de mando
// 52,4  mapa con líneas que se prenden
// 53,4  hipótesis 2: baliza roja que gira y el botón rojo bajo la tapa de vidrio, cartel ¿MANO MUERTA?
// 55,2  operador preocupado con "?"
// 56,8  CASA (corte): analogía, casa de noche con la tele prendida en la ventana
// 58,5  ventana de cerca: la tele parpadea, el sillón vacío
// 60,5  un ladrón se acerca, ve la luz (!), se da vuelta y se va
// 62,4  CUARTO (corte): de nuevo la radio zumbando, cartel 4625 kHz · DESDE LOS 70
// 64,3  las ondas salen por la ventana
// 65,9  remate: el mismo plano del cuadro 0; el veterano se rasca la cabeza (?)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('uvb76', { sky: [[0, '#0d1230'], [0.5, '#232c63'], [1, '#463a6c']], light: { ambient: 1.7, sun: 1.4 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const RX = 0, MX = 40, BX = 80, AX = 120, HX = 160;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0), hv = V(0, 0, 0);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };

// ---------------- tiempos ----------------
const T = {
  cuatro0: at('cuatro'), escucho: at('escuch'), corta0: at('cortaba'),
  todo: at('todo', c[1]), desde: at('desde', c[1]), anos: at('anos', c[1]),
  rie: at('rie', c[2]), es2: at('es', c[2] + 1.2), rota2: at('rota', c[2]),
  falla: at('falla', c[3]), veinti: at('veinticinco', c[3]), siempre: at('siempre', c[3]),
  corta: at('corta', c[4]), voz: at('voz', c[4]), numeros: at('numeros', c[4]), bromal: at('bromal', c[4]),
  graban: at('graban', c[5]), aparecen: at('aparecen', c[5]), alfabeto: at('alfabeto', c[5]), billar: at('billar', c[5]), casa: at('casa', c[5]),
  detras: at('detras', c[6]), cuela: at('cuela', c[6]), alguien: at('alguien', c[6]), generador: at('generador', c[6]),
  gente: at('gente', c[7]), senal7: at('senal', c[7]), base7: at('base', c[7]), moscu: at('moscu', c[7]),
  golpe: at('golpe', c[8]), muda: at('muda', c[8]), vacia: at('vacia', c[8]),
  explor: at('exploradores', c[9]), entran: at('entran', c[9]), abandonado: at('abandonado', c[9]), escritorios: at('escritorios', c[9]),
  cuaderno: at('cuaderno', c[10]), encuentran: at('encuentran', c[10]), frecuencia: at('frecuencia', c[10]), cuatro10: at('cuatro', c[10]),
  papel: at('papel', c[11]),
  mando: at('mando', c[12]), otros: at('otros', c[12]), mano: at('mano', c[12]), nuclear: at('nuclear', c[12]),
  tele: at('tele', c[13]), estoy: at('estoy', c[13]), nadie13: at('nadie', c[13]), usa: at('usa', c[13]),
  confirmo: at('confirmo', c[14]), sigue: at('sigue', c[14]), aire: at('aire', c[14]),
  nunca: at('nunca', c[15]), rota: at('rota', c[15]),
};
// el zumbido: ciclos de 2,4 s (≈25 por minuto), suena 1,2 s y calla 1,2 s; se corta cuando habla la voz
const buzzOn = t => !(t >= T.corta - 0.1 && t < T.graban);
const buzzPh = t => ((t + 0.35) % 2.4 + 2.4) % 2.4;               // 0..1,2 = zumbando
const buzzK = t => buzzOn(t) ? win(buzzPh(t), 0, 1.2, 0.08) : 0;

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) { return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); }
function pointsCloud(n, color, size, op = 0.9) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: glowTex, transparent: true, opacity: op, depthWrite: false }));
  m.frustumCulled = false; scene.add(m); return m;
}
/** Palabra suelta con borde (BZZZ), por delante de todo. */
function word(text, color, w, h) {
  const t = canvasTex(512, Math.round(512 * h / w), (g, W, H) => { g.font = `800 ${H * 0.62}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = H * 0.14; g.strokeStyle = '#1e1428'; g.strokeText(text, W / 2, H * 0.55); g.fillStyle = color; g.fillText(text, W / 2, H * 0.55); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false })); m.renderOrder = 9; m.userData.s0 = 1; m.visible = false; scene.add(m); return m;
}
/** Globo de diálogo con texto (una o dos líneas). */
function bubble(lines, w, h, { bg = '#ffffff', fg = '#1e1428', tail = 0.25 } = {}) {
  const t = canvasTex(512, Math.round(512 * h / w), (g, W, H) => {
    const hh = H * 0.8; g.fillStyle = bg; g.strokeStyle = '#1e1428'; g.lineWidth = 12;
    g.beginPath(); g.roundRect(8, 8, W - 16, hh - 16, 40); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(W * tail - 30, hh - 14); g.lineTo(W * tail - 40, H - 6); g.lineTo(W * tail + 30, hh - 14); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(W * tail - 30, hh - 10); g.lineTo(W * tail - 40, H - 6); g.lineTo(W * tail + 30, hh - 10); g.stroke();
    const size = Math.min(hh * 0.62 / lines.length, (W - 70) / (Math.max(...lines.map(l => l.length)) * 0.66));
    g.font = `800 ${size}px Montserrat`; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, W / 2, hh / 2 + (i - (lines.length - 1) / 2) * size * 1.1));
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.userData.s0 = 1; m.visible = false; scene.add(m); return m;
}
function snowGround(cx, w, d, seed) {
  const t = canvasTex(512, 512, (g, W) => { g.fillStyle = '#c9d2ea'; g.fillRect(0, 0, W, W); const r = rng(seed); for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? '#b3bedd' : '#e2e8f7'; g.beginPath(); g.ellipse(r() * W, r() * W, 6 + r() * 24, 3 + r() * 7, 0, 0, 7); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 4, d / 4); return surface(scene, t, w, d, cx, 0.001, 0, true);
}
function moon(x, y, z, r = 0.5) { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); g.add(glowMesh(0xbfd4ff, r * 6, 0.45)); const d = new THREE.Mesh(new THREE.CircleGeometry(r, 32), basic(0xf4f1dc)); d.position.z = 0.01; g.add(d);
  for (const [dx, dy, s] of [[-0.15, 0.1, 0.12], [0.18, -0.12, 0.09], [0.05, 0.22, 0.06]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r * s * 2, 16), basic(0xdcd6b8)); m.position.set(dx * r * 2, dy * r * 2, 0.02); g.add(m); } return g; }
function stars(cx, z, n, seed, y0 = 3, y1 = 9) { const r = rng(seed); const list = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.03 + r() * 0.03, 6), basic(0xfff6d0)); m.position.set(cx + (r() - 0.5) * 30, y0 + r() * (y1 - y0), z); m.userData.k = r() * 6; scene.add(m); list.push(m); } return list; }
/** Auriculares sobre la cabeza de un toon. */
function headphones(toon, cup = 0xd6453a) {
  const g = new THREE.Group(); toon.head.add(g);
  const band = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.03, 8, 28, PI), flat(0x2b2f3a)), 0.01); band.position.y = 0.0; g.add(band);
  for (const s of [-1, 1]) { const cp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 18), flat(cup)), 0.014); cp.rotation.z = PI / 2; cp.position.set(s * 0.33, -0.02, 0); g.add(cp);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.095, 16), flat(0x2b2f3a)); pad.rotation.z = PI / 2; pad.position.set(s * 0.335, -0.02, 0); g.add(pad); }
  return g;
}
function beanie(toon, color, band) {
  const g = new THREE.Group(); g.rotation.x = -0.18; toon.head.add(g);
  g.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.318, 26, 14, 0, 2 * PI, 0, 1.1), flat(color)), 0.016));
  const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.045, 8, 28), flat(band)), 0.01); rim.rotation.x = PI / 2; rim.position.y = 0.14; g.add(rim);
  return g;
}
/** Arcos de onda que salen de un punto (hacia +x y hacia arriba). */
function waveSet(n, color, r0, r1, thick = 0.035, arc = 1.6, dirA = 0) {
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(1 - thick, 1, 40, 1, dirA - arc / 2, arc), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.visible = false; m.renderOrder = 5; scene.add(m); return m; });
  return (t, on, pos, cyc = 1.2) => list.forEach((m, i) => { const u = ((t / cyc + i / n) % 1); m.visible = on > 0.01; if (!m.visible) return; const r = lerp(r0, r1, u); m.position.copy(pos); m.scale.set(r, r, 1); m.material.opacity = on * (1 - u) * 0.95; });
}

const qMarks = [k.glyph('?', '#ffd23a', 0.42), k.glyph('?', '#ffd23a', 0.36)];
const bang = k.glyph('!', '#ffd23a', 0.5), bang2 = k.glyph('!', '#ffd23a', 0.45);
const sparks = Array.from({ length: 4 }, () => k.glyph('✦', '#fff1a8', 0.22));
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(6);

// =====================================================================================
// CUARTO DE RADIO (x = 0), de noche
// =====================================================================================
surface(scene, tex.planks({ base: '#8a5a36', line: '#5f3b1f', seed: 4 }, 10, 7), 30, 30, RX, 0.001, 0, true);
surface(scene, tex.stripes({ a: '#3f5a6e', b: '#395265', dot: '#46637a', n: 8 }, 16, 5), 30, 10, RX, 5, -1.0);
k.plane(scene, 0x2a1d14, 30, 0.6, RX, 0.3, -0.99); k.plane(scene, INK, 30, 0.05, RX, 0.61, -0.98);
// mesa
block(scene, 0x9a6638, RX - 1.7, RX + 1.9, 0.86, 0.94, -0.95, -0.2);
for (const x of [-1.6, 1.8]) block(scene, 0x6a4424, RX + x - 0.05, RX + x + 0.05, 0, 0.86, -0.3, -0.4, 0.012);
// la radio vieja
const radio = new THREE.Group(); radio.position.set(RX + 0.55, 0.94, -0.55); scene.add(radio);
const RW = 0.82, RH = 0.62;
block(radio, 0x7a4b2a, -RW / 2, RW / 2, 0, RH, 0.24, -0.22, 0.02);
block(radio, 0x5f3a20, -RW / 2 - 0.02, RW / 2 + 0.02, RH, RH + 0.04, 0.26, -0.24, 0.014);
block(radio, 0x23262d, -0.13, 0.13, RH + 0.04, RH + 0.08, 0.02, -0.02, 0.01);                       // manija
const dialCv = document.createElement('canvas'); dialCv.width = 512; dialCv.height = 170;
{ const g = dialCv.getContext('2d'); const W = 512, H = 170; g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#f6d27a'; g.fillRect(10, 10, W - 20, H - 20);
  g.strokeStyle = '#5a3a10'; g.lineWidth = 3; for (let f = 4580; f <= 4670; f += 5) { const x = 30 + (f - 4580) / 90 * (W - 60); g.beginPath(); g.moveTo(x, 18); g.lineTo(x, f % 25 === 0 ? 62 : 42); g.stroke(); }
  g.fillStyle = '#5a3a10'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 26px Montserrat';
  for (const f of [4600, 4650]) g.fillText(String(f), 30 + (f - 4580) / 90 * (W - 60), 100);
  g.font = '800 46px Montserrat'; g.fillStyle = '#b0201f'; g.fillText('4625', 30 + 45 / 90 * (W - 60), 108);
  g.font = '600 20px Montserrat'; g.fillStyle = '#5a3a10'; g.fillText('kHz', W - 50, 146); }
const dialTex = new THREE.CanvasTexture(dialCv); dialTex.colorSpace = THREE.SRGBColorSpace; dialTex.anisotropy = 8;
const DW = 0.5, DH = 0.166;
const dial = new THREE.Mesh(new THREE.PlaneGeometry(DW, DH), new THREE.MeshBasicMaterial({ map: dialTex })); dial.position.set(-0.1, RH - 0.15, 0.245); radio.add(dial);
const dialGlow = glowMesh(0xffc860, 0.9, 0.35); dialGlow.position.set(-0.1, RH - 0.15, 0.25); radio.add(dialGlow);
const needle = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.13), basic(0xd62020)); radio.add(needle);
const needleX = f => -0.1 - DW / 2 + (30 + (f - 4580) / 90 * 452) / 512 * DW;
const grill = picture(radio, 0.26, 0.26, 0.24, 0.24, 0.245, (g, W, H) => { g.fillStyle = '#c9a26a'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 6, 0, 7); g.fill(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 5; for (let i = 1; i < 9; i++) { g.beginPath(); g.moveTo(20, i * H / 9); g.lineTo(W - 20, i * H / 9); g.stroke(); } g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 8, 0, 7); g.stroke(); });
const knobs = [-0.27, -0.12, 0.02].map(x => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.05, 16), flat(0x2b2f3a)), 0.008); m.rotation.x = PI / 2; m.position.set(x, 0.15, 0.25); radio.add(m); const mk = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.035), basic(0xffffff)); mk.position.set(0, 0.026, 0.012); mk.rotation.x = -PI / 2; m.add(mk); return m; });
const lampR = new THREE.Mesh(new THREE.CircleGeometry(0.025, 12), basic(0x59c36a)); lampR.position.set(0.24, 0.52, 0.246); radio.add(lampR);
{ const ant = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.75, 6), flat(0xb9bec8)), 0.005); ant.position.set(0.3, RH + 0.36, -0.1); ant.rotation.z = -0.35; radio.add(ant); }
const SPK = () => radio.localToWorld(tmp3.set(0.24, 0.24, 0.27));
const waves = waveSet(4, 0xffd23a, 0.16, 0.95, 0.06, 1.7, 0.35);
const waves2 = waveSet(3, 0xffd23a, 0.16, 0.8, 0.06, 1.4, PI - 0.6);
const bzz = word('BZZZ', '#ffd23a', 0.55, 0.2);
// grabador de cinta
const recorder = new THREE.Group(); recorder.position.set(RX - 0.9, 0.94, -0.55); scene.add(recorder);
block(recorder, 0x4a5260, -0.3, 0.3, 0, 0.2, 0.16, -0.16, 0.014);
const reels = [-0.14, 0.14].map(x => { const g = new THREE.Group(); g.position.set(x, 0.205, 0); g.rotation.x = -PI / 2; recorder.add(g);
  g.add(new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), INK)); const b = new THREE.Mesh(new THREE.CircleGeometry(0.095, 24), basic(0x8a5a36)); b.position.z = 0.002; g.add(b);
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.17), basic(0xdfe3ea)); s.rotation.z = i * PI / 3; s.position.z = 0.004; g.add(s); }
  const hub = new THREE.Mesh(new THREE.CircleGeometry(0.03, 14), basic(0xdfe3ea)); hub.position.z = 0.005; g.add(hub); return g; });
const recLamp = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), basic(0xd62020)); recLamp.position.set(0.22, 0.1, 0.161); recorder.add(recLamp);
// contador "por minuto"
const cntCv = document.createElement('canvas'); cntCv.width = 256; cntCv.height = 200; const cntTex = new THREE.CanvasTexture(cntCv); cntTex.colorSpace = THREE.SRGBColorSpace;
let cntN = -1;
function drawCnt(n) { if (n === cntN) return; cntN = n; const g = cntCv.getContext('2d'); g.fillStyle = '#1e1428'; g.fillRect(0, 0, 256, 200); g.fillStyle = '#16301f'; g.fillRect(12, 12, 232, 176);
  g.fillStyle = '#7dff9a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 96px Montserrat'; g.fillText(String(n), 128, 82); g.font = '800 30px Montserrat'; g.fillText('POR MINUTO', 128, 160); cntTex.needsUpdate = true; }
drawCnt(0);
const counter = new THREE.Group(); counter.position.set(RX + 1.3, 0.94, -0.55); scene.add(counter);
block(counter, 0x6a7896, -0.2, 0.2, 0, 0.34, 0.1, -0.1, 0.012);
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.265), new THREE.MeshBasicMaterial({ map: cntTex })); s.position.set(0, 0.17, 0.102); counter.add(s); }
// libreta del radioaficionado
const pad = new THREE.Group(); scene.add(pad);
{ const p = k.sign('BROMAL', 0.3, 0.2, { bg: '#fffbe6', fg: '#1e1428' }); pad.add(p); pad.userData.p = p; }
// pared: corcho, reloj, ventana, almanaque, lámpara
const CORK = { x: RX - 1.35, y: 2.45, w: 1.15, h: 0.85 };
picture(scene, CORK.w, CORK.h, CORK.x, CORK.y, -0.97, (g, W, H) => { g.fillStyle = '#c08a54'; g.fillRect(0, 0, W, H); const r = rng(3); g.fillStyle = '#a8743f'; for (let i = 0; i < 300; i++) g.fillRect(r() * W, r() * H, 3, 3); g.strokeStyle = '#5f3b1f'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(2, 2, W - 4, H - 4); }, 400);
const cards = [['180 08', -0.33, 0.22, -0.06], ['BROMAL', 0.22, 0.24, 0.05], ['ALFABETO', -0.25, -0.05, 0.04], ['BILLAR', 0.27, -0.04, -0.05], ['CASA DE TÉ', 0.0, -0.27, 0.02]].map(([txt, dx, dy, rz]) => {
  const g = new THREE.Group(); g.position.set(CORK.x + dx, CORK.y + dy, -0.95); g.rotation.z = rz; scene.add(g);
  const s = k.sign(txt, 0.44, 0.16, { bg: '#fffbe6', fg: '#1e1428' }); g.add(s);
  const pin = new THREE.Mesh(new THREE.CircleGeometry(0.018, 10), basic(0xd62020)); pin.position.set(0, 0.06, 0.005); g.add(pin); g.userData.s0 = 1; g.visible = false; return g; });
const CLK = V(RX + 1.15, 2.6, -0.97);
const clockG = picture(scene, 0.42, 0.42, CLK.x, CLK.y, CLK.z, (g, W, H) => { g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 8, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.stroke(); g.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i * PI / 6; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * W * 0.36, H / 2 + Math.sin(a) * H * 0.36); g.lineTo(W / 2 + Math.cos(a) * W * 0.42, H / 2 + Math.sin(a) * H * 0.42); g.stroke(); } });
const hands = [[0.012, 0.1], [0.008, 0.15]].map(([w, l]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 2, l), INK); m.geometry.translate(0, l / 2, 0); m.position.set(CLK.x, CLK.y, CLK.z + 0.01); scene.add(m); return m; });
const WIN = { x: RX + 1.95, y: 2.15, w: 0.75, h: 0.9 };
const winSky = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w, WIN.h), new THREE.MeshBasicMaterial({ color: 0x1a2350 })); winSky.position.set(WIN.x, WIN.y, -0.985); scene.add(winSky);
const winSun = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), basic(0xf4f1dc)); scene.add(winSun);
block(scene, 0x5f3b1f, WIN.x - WIN.w / 2 - 0.05, WIN.x + WIN.w / 2 + 0.05, WIN.y - WIN.h / 2 - 0.05, WIN.y - WIN.h / 2, -0.96, -1.0, 0.01);
block(scene, 0x5f3b1f, WIN.x - WIN.w / 2 - 0.05, WIN.x + WIN.w / 2 + 0.05, WIN.y + WIN.h / 2, WIN.y + WIN.h / 2 + 0.05, -0.96, -1.0, 0.01);
block(scene, 0x5f3b1f, WIN.x - WIN.w / 2 - 0.05, WIN.x - WIN.w / 2, WIN.y - WIN.h / 2, WIN.y + WIN.h / 2, -0.96, -1.0, 0.01);
block(scene, 0x5f3b1f, WIN.x + WIN.w / 2, WIN.x + WIN.w / 2 + 0.05, WIN.y - WIN.h / 2, WIN.y + WIN.h / 2, -0.96, -1.0, 0.01);
block(scene, 0x5f3b1f, WIN.x - 0.02, WIN.x + 0.02, WIN.y - WIN.h / 2, WIN.y + WIN.h / 2, -0.965, -0.985, 0.008);
const calCv = document.createElement('canvas'); calCv.width = 300; calCv.height = 360; const calTex = new THREE.CanvasTexture(calCv); calTex.colorSpace = THREE.SRGBColorSpace;
let calK = '';
function drawCal(txt) { if (txt === calK) return; calK = txt; const g = calCv.getContext('2d'); g.fillStyle = '#1e1428'; g.fillRect(0, 0, 300, 360); g.fillStyle = '#fffbe6'; g.fillRect(10, 10, 280, 340); g.fillStyle = '#c8443a'; g.fillRect(10, 10, 280, 80);
  g.fillStyle = '#ffffff'; g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AÑO', 150, 52); g.fillStyle = '#1e1428'; g.font = `800 ${txt.length > 5 ? 62 : 96}px Montserrat`; g.fillText(txt, 150, 220); calTex.needsUpdate = true; }
drawCal('AÑOS 70');
const CAL = V(RX + 2.95, 2.05, -0.97);
const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6), new THREE.MeshBasicMaterial({ map: calTex })); cal.position.copy(CAL); scene.add(cal);
const calLeaf = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6), new THREE.MeshBasicMaterial({ color: 0xfffbe6, side: THREE.DoubleSide })); calLeaf.geometry.translate(0, -0.3, 0); scene.add(calLeaf);
const lampRoom = new THREE.PointLight(0xffd8a0, 6, 6, 1.3); lampRoom.position.set(RX + 0.2, 2.4, 1.2); scene.add(lampRoom);
{ const sh = new THREE.Group(); sh.position.set(RX - 0.5, 2.9, -0.3); scene.add(sh); block(sh, 0x2b2f3a, -0.01, 0.01, 0, 0.9, 0.01, -0.01, 0.004);
  const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 18, 1, true), flat(0x3f8f6b, { side: THREE.DoubleSide })), 0.012); cone.position.y = -0.05; sh.add(cone);
  const bulb = glowMesh(0xffe0a0, 0.8, 0.5); bulb.position.y = -0.15; sh.add(bulb); }
// estante con equipos y tarjetas QSL a la derecha
picture(scene, 0.9, 0.35, RX + 2.6, 1.15, -0.97, (g, W, H) => { const r = rng(8); for (let i = 0; i < 6; i++) { g.fillStyle = ['#ffd23a', '#6ab0ff', '#ff6a5a', '#59c36a', '#c88ad8', '#f4f1e8'][i]; g.save(); g.translate(30 + i * 38, H / 2); g.rotate((r() - 0.5) * 0.3); g.fillRect(-24, -40, 48, 80); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.strokeRect(-24, -40, 48, 80); g.restore(); } });

// =====================================================================================
// SALA DE TRANSMISIÓN (x = 40)
// =====================================================================================
surface(scene, tex.tiles({ base: '#3f4a45', line: '#2a312e', n: 4, seed: 2 }, 12, 9), 30, 30, MX, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#6b7d6c', line: '#53635a', n: 5, seed: 6 }, 14, 4), 30, 10, MX, 5, -1.3);
k.plane(scene, 0x40503f, 30, 0.9, MX, 0.45, -1.29);
const MAP = { x: MX - 0.1, y: 2.45, w: 1.7, h: 0.95 };
picture(scene, MAP.w, MAP.h, MAP.x, MAP.y, -1.28, (g, W, H) => { g.fillStyle = '#d9d2b0'; g.fillRect(0, 0, W, H); g.fillStyle = '#b9c79a';
  g.beginPath(); g.moveTo(W * 0.05, H * 0.6); g.bezierCurveTo(W * 0.2, H * 0.1, W * 0.6, H * 0.05, W * 0.95, H * 0.25); g.lineTo(W * 0.95, H * 0.9); g.bezierCurveTo(W * 0.6, H * 0.8, W * 0.3, H * 0.95, W * 0.05, H * 0.85); g.fill();
  g.strokeStyle = '#7a8a6a'; g.lineWidth = 3; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * W / 8, 0); g.lineTo(i * W / 8, H); g.stroke(); } for (let j = 1; j < 5; j++) { g.beginPath(); g.moveTo(0, j * H / 5); g.lineTo(W, j * H / 5); g.stroke(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(4, 4, W - 8, H - 8); }, 512);
const mapLines = [[[-0.55, 0.05], [0.0, 0.12]], [[0.0, 0.12], [0.5, 0.22]], [[0.0, 0.12], [0.35, -0.2]], [[0.0, 0.12], [-0.3, -0.25]]].map(([a, b]) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(dx, dy), 0.025), basic(0xd62020));
  m.position.set(MAP.x + (a[0] + b[0]) / 2, MAP.y + (a[1] + b[1]) / 2, -1.27); m.rotation.z = Math.atan2(dy, dx); scene.add(m); return m; });
const mapDots = [[-0.55, 0.05], [0.0, 0.12], [0.5, 0.22], [0.35, -0.2], [-0.3, -0.25]].map(([x, y]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.04, 14), basic(0xd62020)); m.position.set(MAP.x + x, MAP.y + y, -1.265); scene.add(m); return m; });
// consola
block(scene, 0x4d5a4f, MX - 1.65, MX + 1.65, 0, 0.88, 0.85, 0.35);
block(scene, 0x3a4440, MX - 1.68, MX + 1.68, 0.88, 0.94, 0.88, 0.32, 0.014);
const conLamps = [];
for (let i = 0; i < 14; i++) { const x = MX - 1.45 + i * 0.22; const col = [0x59c36a, 0xffd23a, 0xff6a5a][i % 3]; const m = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), basic(col)); m.position.set(x, 0.68, 0.856); m.userData.col = col; m.userData.k = i * 0.7; scene.add(m); conLamps.push(m);
  const kn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.04, 12), flat(0x23262d)), 0.006); kn.rotation.x = PI / 2; kn.position.set(x, 0.42, 0.87); scene.add(kn); }
// parlante del zumbido + micrófono delante (la señal sale "en vivo")
const mspk = new THREE.Group(); mspk.position.set(MX, 0.94, 0.55); scene.add(mspk);
block(mspk, 0x2b2f3a, -0.17, 0.17, 0, 0.34, 0.1, -0.1, 0.014);
picture(mspk, 0.24, 0.24, 0, 0.17, 0.105, (g, W, H) => { g.fillStyle = '#5a6270'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 6, 0, 7); g.fill(); g.fillStyle = '#2b2f3a'; g.beginPath(); g.arc(W / 2, H / 2, W * 0.16, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 8, 0, 7); g.stroke(); });
const mic = new THREE.Group(); mic.position.set(MX + 0.05, 0.94, 0.78); scene.add(mic);
{ const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 8), flat(0x9aa0a8)), 0.005); st.position.y = 0.1; mic.add(st);
  const hd = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.06, 6, 12), flat(0x23262d)), 0.008); hd.position.set(0, 0.23, -0.02); hd.rotation.x = 1.2; mic.add(hd);
  const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.02, 14), flat(0x23262d)), 0.006); mic.add(base); }
const mWaves = waveSet(3, 0xffd23a, 0.15, 0.7, 0.07, 1.5, PI / 2);
// gabinete del generador
const GEN = V(MX + 1.95, 0, -0.85);
block(scene, 0x5a6a5a, GEN.x - 0.38, GEN.x + 0.38, 0, 1.9, GEN.z + 0.3, GEN.z - 0.3, 0.016);
{ const s = k.sign('GENERADOR', 0.62, 0.15, { bg: '#f4f1e8' }); s.position.set(GEN.x, 1.62, GEN.z + 0.31); scene.add(s);
  for (let i = 0; i < 3; i++) { const d = picture(scene, 0.17, 0.17, GEN.x - 0.2 + i * 0.2, 1.25, GEN.z + 0.305, (g, W, H) => { g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 6, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(W * 0.75, H * 0.3); g.stroke(); }); } }
const genLamp = new THREE.Mesh(new THREE.CircleGeometry(0.05, 14), basic(0xff4a3a)); genLamp.position.set(GEN.x, 0.9, GEN.z + 0.305); scene.add(genLamp);
// botón rojo bajo tapa de vidrio + baliza
const BTN = V(MX - 2.0, 0, -0.3);
block(scene, 0x3a4440, BTN.x - 0.22, BTN.x + 0.22, 0, 0.95, BTN.z + 0.22, BTN.z - 0.22, 0.014);
const btn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 10, 0, 2 * PI, 0, PI / 2), flat(0xd62020)), 0.01); btn.position.set(BTN.x, 0.95, BTN.z); scene.add(btn);
const lid = new THREE.Group(); lid.position.set(BTN.x, 0.95, BTN.z - 0.17); scene.add(lid);
{ const gl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.34), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.25, depthWrite: false })); gl.position.set(0, 0.08, 0.17); lid.add(gl);
  const ed = new THREE.LineSegments(new THREE.EdgesGeometry(gl.geometry), new THREE.LineBasicMaterial({ color: 0xdff3ff })); ed.position.copy(gl.position); lid.add(ed); }
const beacon = new THREE.Group(); beacon.position.set(BTN.x, 2.3, -1.2); scene.add(beacon);
{ block(beacon, 0x2b2f3a, -0.1, 0.1, -0.08, 0, 0.06, -0.06, 0.01); const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 10, 0, 2 * PI, 0, PI / 2), flat(0xff3a2a)), 0.01); beacon.add(dome); }
const beaconGlow = glowMesh(0xff2a1a, 2.2, 0.0); beaconGlow.position.set(BTN.x, 2.35, -1.15); scene.add(beaconGlow);
const roomLight = new THREE.PointLight(0xdfffe0, 6, 7, 1.2); roomLight.position.set(MX, 2.6, 1.6); scene.add(roomLight);
const alarmLight = new THREE.PointLight(0xff3020, 0, 6, 1.2); alarmLight.position.set(MX - 1.5, 2.0, 0.8); scene.add(alarmLight);

// =====================================================================================
// BASE en el bosque nevado (x = 80)
// =====================================================================================
snowGround(BX, 40, 30, 21);
moon(BX - 2.6, 5.6, -14, 0.55);
const starsB = stars(BX, -16, 50, 7, 3.5, 11);
for (const [x, z, h] of [[-4.2, -4.5, 3.6], [-3.0, -6.2, 4.2], [3.6, -5.0, 3.8], [4.8, -3.6, 3.2], [-5.6, -2.6, 3.0], [1.4, -7.0, 4.4], [-1.4, -7.4, 4.0], [5.8, -6.4, 4.0], [-6.8, -5.4, 3.6]]) k.tree(BX + x, z, { pine: true, leaf: 0x1f4a3c, h });
const bld = new THREE.Group(); bld.position.set(BX - 0.8, 0, -2.8); scene.add(bld);
{ const br = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.9, 1.2), new THREE.MeshLambertMaterial({ map: tex.bricks({ base: '#8a5a4a', mortar: '#5a3a32', rows: 9, cols: 5 }, 3, 2) })); br.position.y = 0.95; outlined(br, 0.02); br.receiveShadow = true; bld.add(br);
  block(bld, 0x3a3f4d, -1.25, 1.25, 1.9, 2.02, 0.68, -0.68, 0.014); block(bld, 0xe6ecf8, -1.27, 1.27, 2.02, 2.1, 0.7, -0.7, 0.012);
  block(bld, 0x3a2a22, -0.22, 0.22, 0, 1.0, 0.63, 0.58, 0.012); }
const bWins = [-0.85, -0.42, 0.42, 0.85].map(x => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.42), basic(0xffd877)); m.position.set(bld.position.x + x, 1.3, bld.position.z + 0.605); scene.add(m);
  const cr = new THREE.Group(); cr.position.copy(m.position); cr.position.z += 0.005; scene.add(cr); k.stroke(cr, [[-0.12, 0.15], [0.02, 0.0], [-0.05, -0.08], [0.14, -0.18]], 0.025, false, 0); cr.visible = false; m.userData.cr = cr;
  const fr = new THREE.Group(); fr.position.copy(m.position); fr.position.z += 0.006; scene.add(fr); k.stroke(fr, [[-0.18, -0.21], [0.18, -0.21], [0.18, 0.21], [-0.18, 0.21]], 0.03, true, 0); return m; });
// mástil de antena (enrejado)
const MAST = V(BX + 0.95, 0, -2.6), MH = 4.4;
const mast = new THREE.Group(); mast.position.copy(MAST); scene.add(mast);
{ const steel = flat(0xb9c2d4); for (const [x, z] of [[-0.18, 0.15], [0.18, 0.15], [0, -0.17]]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, MH, 6), steel), 0.008); l.position.set(x * 0.8, MH / 2, z * 0.8); l.rotation.z = -x * 0.03; mast.add(l); }
  for (let y = 0.3; y < MH; y += 0.45) { const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 4, 3), steel), 0.004); r.rotation.x = PI / 2; r.position.y = y; mast.add(r);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.55, 4), steel); d.position.set(0, y + 0.22, 0.12); d.rotation.z = 0.6 * ((y * 10) % 2 ? 1 : -1); mast.add(d); }
  const top = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), basic(0xff3a2a)), 0.008); top.position.y = MH + 0.03; mast.add(top);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 4.6, 4), INK); w.position.set(s * 1.3, MH / 2 - 0.2, 0.2); w.rotation.z = s * 0.29; mast.add(w); } }
const mastTop = V(MAST.x, MH, MAST.z + 0.1);
const mastGlow = glowMesh(0xff3a2a, 0.7, 0.8); mastGlow.position.set(MAST.x, MH + 0.03, MAST.z + 0.12); scene.add(mastGlow);
const bWaves = waveSet(4, 0xffd23a, 0.2, 1.8, 0.05, 2.0, 0.0), bWavesL = waveSet(4, 0xffd23a, 0.2, 1.8, 0.05, 2.0, PI);
// cerco y carteles
for (let x = -4; x <= 4; x += 0.8) block(scene, 0x6a5a4a, BX + x - 0.04, BX + x + 0.04, 0, 1.1, -1.15, -1.25, 0.01);
for (const y of [0.45, 0.8, 1.05]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 8.2, 4), INK); w.rotation.z = PI / 2; w.position.set(BX, y, -1.2); scene.add(w); }
const zona = k.sign('ZONA MILITAR', 0.8, 0.26, { bg: '#ffd23a' }); zona.position.set(BX + 0.25, 0.78, -1.14); scene.add(zona);
const POST = V(BX + 0.9, 0, 0.6);
block(scene, 0x7a4b2a, POST.x - 0.04, POST.x + 0.04, 0, 1.6, POST.z + 0.04, POST.z - 0.04, 0.01);
const moscu = new THREE.Group(); moscu.position.set(POST.x + 0.38, 1.4, POST.z + 0.05); scene.add(moscu);
moscu.add(k.poly(moscu, [[-0.42, -0.13], [0.3, -0.13], [0.42, 0], [0.3, 0.13], [-0.42, 0.13]], 0x3f86d0, 0.03));
{ const s = k.sign('MOSCÚ', 0.6, 0.2, { bg: '#3f86d0', fg: '#ffffff' }); s.position.set(-0.05, 0, 0.01); moscu.add(s); }
// camión de la mudanza
const truck = new THREE.Group(); truck.position.set(BX + 0.2, 0, -1.75); scene.add(truck);
block(truck, 0x4f6a4a, -1.0, 0.45, 0.3, 1.15, 0.32, -0.32, 0.016); block(truck, 0x4f6a4a, 0.45, 1.05, 0.3, 0.9, 0.32, -0.32, 0.016);
k.plane(truck, 0xcfeaf7, 0.32, 0.26, 0.82, 0.72, 0.325);
const tWheels = [-0.7, 0.75].map(x => k.wheel(truck, x, 0.22, 0.33, 0.2));
for (const [x, y] of [[-0.75, 1.15], [-0.3, 1.15]]) block(truck, 0x6a7896, x - 0.18, x + 0.18, y, y + 0.3, 0.2, -0.2, 0.012);
const snowFall = pointsCloud(360, 0xffffff, 0.07, 0.95), snowSeed = Array.from({ length: 360 }, (_, i) => { const r = rng(300 + i); return [r(), r(), r(), r()]; });
const bLight = new THREE.PointLight(0xffd8a0, 5, 6, 1.4); bLight.position.set(BX - 0.8, 1.6, -1.4); scene.add(bLight);

// =====================================================================================
// EDIFICIO ABANDONADO por dentro (x = 120)
// =====================================================================================
surface(scene, tex.tiles({ base: '#5a5a62', line: '#3a3a42', n: 4, seed: 11 }, 12, 9), 30, 30, AX, 0.001, 0, true);
surface(scene, tex.bricks({ base: '#6a6672', mortar: '#4a4652', rows: 10, cols: 5 }, 12, 4), 30, 10, AX, 5, -1.4);
picture(scene, 1.4, 1.0, AX - 1.4, 2.3, -1.39, (g, W, H) => { g.fillStyle = '#8a8a7a'; g.beginPath(); g.moveTo(20, 30); g.bezierCurveTo(W * 0.4, 0, W * 0.8, 40, W - 20, H * 0.4); g.bezierCurveTo(W * 0.7, H * 0.8, W * 0.3, H - 10, 30, H * 0.7); g.fill(); g.strokeStyle = '#5a5a4a'; g.lineWidth = 4; g.stroke(); });
// ventana rota con luz de luna
const AW = V(AX + 1.3, 2.25, -1.39);
picture(scene, 0.9, 1.0, AW.x, AW.y, AW.z, (g, W, H) => { g.fillStyle = '#26306a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f1dc'; g.beginPath(); g.arc(W * 0.7, H * 0.3, 22, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16); g.beginPath(); g.moveTo(W / 2, 8); g.lineTo(W / 2, H - 8); g.moveTo(8, H / 2); g.lineTo(W - 8, H / 2); g.stroke();
  g.strokeStyle = '#dfe8ff'; g.lineWidth = 5; g.beginPath(); g.moveTo(30, 40); g.lineTo(80, 90); g.lineTo(60, 120); g.moveTo(80, 90); g.lineTo(120, 70); g.stroke(); });
{ const ray = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 3.6), new THREE.MeshBasicMaterial({ color: 0xbfd4ff, transparent: true, opacity: 0.12, depthWrite: false })); ray.position.set(AX + 0.9, 1.2, -0.9); ray.rotation.z = -0.5; scene.add(ray); }
const aLight = new THREE.PointLight(0xa8b8ff, 4, 7, 1.3); aLight.position.set(AX + 0.5, 2.6, 1.0); scene.add(aLight);
// escritorios rotos
const desk1 = new THREE.Group(); desk1.position.set(AX - 0.9, 0, -0.55); desk1.rotation.z = 0.12; scene.add(desk1);
block(desk1, 0x6a5440, -0.65, 0.65, 0.68, 0.76, 0.35, -0.35); block(desk1, 0x5a4434, -0.62, -0.52, 0, 0.68, 0.3, -0.3, 0.012); block(desk1, 0x5a4434, 0.52, 0.62, 0, 0.5, 0.3, -0.3, 0.012);
const desk2 = new THREE.Group(); desk2.position.set(AX + 1.6, 0, -0.3); desk2.rotation.set(0, -0.4, -0.25); scene.add(desk2);
block(desk2, 0x6a5440, -0.55, 0.55, 0.6, 0.68, 0.3, -0.3); block(desk2, 0x5a4434, -0.5, -0.4, 0, 0.6, 0.25, -0.25, 0.012);
// archivero abierto y rack de equipos rotos
const FILE = V(AX - 2.1, 0, -1.05);
block(scene, 0x6a7a8a, FILE.x - 0.3, FILE.x + 0.3, 0, 1.4, FILE.z + 0.3, FILE.z - 0.3, 0.016);
block(scene, 0x7a8a9a, FILE.x - 0.27, FILE.x + 0.27, 0.95, 1.25, FILE.z + 0.62, FILE.z + 0.3, 0.012);
picture(scene, 0.4, 0.18, FILE.x, 1.24, FILE.z + 0.45, (g, W, H) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4f1e8' : '#e8e2c8'; g.fillRect(i * W / 8, 0, W / 8 - 2, H); } });
const rack = new THREE.Group(); rack.position.set(AX + 0.25, 0, -1.15); scene.add(rack);
block(rack, 0x3a3f4d, -0.45, 0.45, 0, 2.0, 0.2, -0.2, 0.016);
for (let j = 0; j < 4; j++) { block(rack, 0x5a6270, -0.4, 0.4, 0.3 + j * 0.42, 0.65 + j * 0.42, 0.22, 0.2, 0.008); for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), basic(j === 1 && i === 1 ? 0x1e1428 : 0xd9d2b0)); d.position.set(-0.25 + i * 0.25, 0.47 + j * 0.42, 0.225); rack.add(d); } }
for (const [x, l] of [[-0.3, 0.7], [0.1, 0.5], [0.32, 0.9]]) { const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, l, 5), INK); cb.position.set(x, 2.0 - l / 2 + 0.05, 0.26); cb.rotation.z = 0.15; rack.add(cb); }
// papeles en el piso (y los que vuelan)
{ const r = rng(19); for (let i = 0; i < 26; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.21), basic(r() < 0.5 ? 0xf4f1e8 : 0xe0dac0)); p.rotation.set(-PI / 2, 0, r() * 6); p.position.set(AX + (r() - 0.5) * 5, 0.004 + i * 0.0003, -1.0 + r() * 2.2); scene.add(p); } }
const flyPapers = Array.from({ length: 7 }, (_, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.21), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xf4f1e8 : 0xe0dac0, side: THREE.DoubleSide })); p.userData.k = i; p.visible = false; scene.add(p); return p; });
// el cuaderno de guardia
const bookCv = document.createElement('canvas'); bookCv.width = 512; bookCv.height = 360;
{ const g = bookCv.getContext('2d'); g.fillStyle = '#4a6a4a'; g.fillRect(0, 0, 512, 360); g.fillStyle = '#f4efd8'; g.fillRect(14, 14, 236, 332); g.fillRect(262, 14, 236, 332); g.fillStyle = '#1e1428'; g.fillRect(250, 10, 12, 340);
  g.strokeStyle = '#9ab0d0'; g.lineWidth = 2; for (let y = 50; y < 340; y += 26) { g.beginPath(); g.moveTo(22, y); g.lineTo(244, y); g.moveTo(270, y); g.lineTo(490, y); g.stroke(); }
  const r = rng(4); g.strokeStyle = '#3a3a7a'; g.lineWidth = 3; for (let y = 44; y < 330; y += 26) for (const x0 of [26, 274]) { if (x0 === 274 && y > 130 && y < 230) continue; let x = x0; g.beginPath(); g.moveTo(x, y); while (x < x0 + 200 * (0.5 + r() * 0.5)) { x += 8; g.lineTo(x, y - 4 + r() * 8); } g.stroke(); }
  g.font = '800 64px Montserrat'; g.fillStyle = '#2a2a6a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4625', 368, 166); g.font = '800 34px Montserrat'; g.fillText('kHz', 368, 214);
  g.strokeStyle = '#d62020'; g.lineWidth = 6; g.beginPath(); g.ellipse(368, 184, 96, 66, -0.05, 0, 7); g.stroke(); }
const bookTex = new THREE.CanvasTexture(bookCv); bookTex.colorSpace = THREE.SRGBColorSpace; bookTex.anisotropy = 8;
const book = new THREE.Group(); scene.add(book);
{ const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), new THREE.MeshBasicMaterial({ map: bookTex, side: THREE.DoubleSide })); book.add(pg); const bk = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.37), basic(0x1e1428)); bk.position.z = -0.005; book.add(bk); }
const bookGlow = glowMesh(0xfff1a8, 1.1, 0.0); scene.add(bookGlow);
const BOOK0 = V(AX - 0.95, 0.83, -0.45);
// linternas
const beams = [0, 1].map(() => { const g = new THREE.Group(); scene.add(g); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  cone.geometry.translate(0, -1.3, 0); cone.rotation.x = -PI / 2; g.add(cone); const tor = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.2, 10), flat(0x2b2f3a)), 0.006); tor.rotation.x = PI / 2; g.add(tor);
  const tip = glowMesh(0xfff3c4, 0.35, 0.9); tip.position.z = 0.1; g.add(tip); const pl = new THREE.SpotLight(0xfff3c4, 10, 7, 0.5, 0.5, 1.2); g.add(pl); pl.target.position.set(0, 0, 2); g.add(pl.target); return g; });

// =====================================================================================
// CASA con la tele prendida (x = 160)
// =====================================================================================
surface(scene, tex.grass({ base: '#2f4a3a', blade: '#243a2e', light: '#3a5a44', seed: 7 }, 10, 8), 30, 30, HX, 0.001, 0, true);
surface(scene, tex.cobble({ base: '#5a5a6a', line: '#3a3a4a', rows: 3, cols: 9 }, 10, 1), 30, 1.3, HX, 0.003, 0.9, true);
moon(HX + 2.3, 5.4, -12, 0.5); const starsH = stars(HX, -14, 40, 9, 3.2, 10);
for (const [x, z, h] of [[-3.6, -3.4, 2.8], [3.8, -3.8, 3.0], [-5.0, -5.0, 3.4]]) k.tree(HX + x, z, { leaf: 0x2f5a3a, h });
const house = new THREE.Group(); house.position.set(HX, 0, -1.6); scene.add(house);
{ const wall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 1.0), new THREE.MeshLambertMaterial({ map: tex.planks({ base: '#b98a62', line: '#8a5f3f', seed: 2, n: 8 }, 3, 1) })); wall.position.y = 1.1; outlined(wall, 0.02); wall.receiveShadow = true; house.add(wall);
  const roof = k.poly(house, [[-1.85, 2.2], [0, 3.35], [1.85, 2.2]], 0x8a2f3e, 0.06); roof.position.z = 0.52;
  block(house, 0x5a3420, 0.65, 1.2, 0, 1.6, 0.55, 0.5, 0.012); }
const TVW = { x: HX - 0.45, y: 1.2, w: 1.2, h: 0.85, z: -1.08 };
picture(scene, TVW.w, TVW.h, TVW.x, TVW.y, TVW.z - 0.01, (g, W, H) => { g.fillStyle = '#2a2440'; g.fillRect(0, 0, W, H); g.fillStyle = '#5a3a6a'; g.fillRect(0, H * 0.75, W, H * 0.25);
  g.fillStyle = '#8a3a3a'; g.beginPath(); g.roundRect(W * 0.08, H * 0.48, W * 0.4, H * 0.34, 14); g.fill(); g.fillStyle = '#6a2a2a'; g.fillRect(W * 0.08, H * 0.42, W * 0.4, H * 0.14); }, 400);
const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.26), new THREE.MeshBasicMaterial({ color: 0xbfe0ff })); tvScreen.position.set(TVW.x + 0.3, TVW.y - 0.02, TVW.z - 0.005); scene.add(tvScreen);
{ const fr = new THREE.Group(); fr.position.set(tvScreen.position.x, tvScreen.position.y, TVW.z - 0.004); scene.add(fr); k.stroke(fr, [[-0.19, -0.14], [0.19, -0.14], [0.19, 0.14], [-0.19, 0.14]], 0.04, true, 0);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.2), INK); st.position.set(tvScreen.position.x, tvScreen.position.y - 0.24, TVW.z - 0.004); scene.add(st); }
const tvGlow = glowMesh(0x9fd0ff, 2.4, 0.5); tvGlow.position.set(TVW.x + 0.2, TVW.y, TVW.z + 0.05); scene.add(tvGlow);
{ const fr = new THREE.Group(); fr.position.set(TVW.x, TVW.y, TVW.z + 0.002); scene.add(fr); k.stroke(fr, [[-TVW.w / 2, -TVW.h / 2], [TVW.w / 2, -TVW.h / 2], [TVW.w / 2, TVW.h / 2], [-TVW.w / 2, TVW.h / 2]], 0.07, true, 0);
  k.stroke(fr, [[0, -TVW.h / 2], [0, TVW.h / 2]], 0.04, false, 0); }
const spill = new THREE.Mesh(new THREE.CircleGeometry(1.0, 30), new THREE.MeshBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.25, depthWrite: false })); spill.rotation.x = -PI / 2; spill.scale.y = 0.5; spill.position.set(TVW.x, 0.006, -0.6); scene.add(spill);
const tvLight = new THREE.PointLight(0x9fd0ff, 5, 4, 1.4); tvLight.position.set(TVW.x, 1.3, -0.4); scene.add(tvLight);
const hLight = new THREE.PointLight(0xffd8a0, 3, 6, 1.4); hLight.position.set(HX + 1.6, 2.2, 1.0); scene.add(hLight);
{ block(scene, 0x2b2f3a, HX + 2.0, HX + 2.06, 0, 2.3, 0.53, 0.47, 0.008); const lg = glowMesh(0xffd88a, 1.0, 0.7); lg.position.set(HX + 2.03, 2.35, 0.55); scene.add(lg); }

// =====================================================================================
// PERSONAJES
// =====================================================================================
const ham = makeToon({ shirt: 0x3f9a5a, hair: 0x4a3222, detail: ['collar', 'buttons'], trim: 0xf4f1e8 }); scene.add(ham.root); headphones(ham);
const vet = makeToon({ shirt: 0xb5452e, hair: 0xb9bec8, mustache: true, hat: { type: 'fedora', color: 0x5a4a3a, band: 0x2b2118 }, detail: ['collar', 'belt'] }); scene.add(vet.root);
const ops = [0, 1].map(i => { const o = makeToon({ shirt: 0x56657a, hair: i ? 0x2b2118 : 0x6a4a2a, hat: { type: 'kepi', color: 0x3d4a5c }, mustache: !i, detail: ['buttons', 'belt', 'collar'], trim: 0x8a9aae }); scene.add(o.root); return o; });
headphones(ops[0], 0x2b2f3a);
const exps = [0, 1].map(i => { const o = makeToon({ shirt: 0xe0a030, hair: i ? 0xc98a3a : 0x2b2118, detail: ['collar', 'belt'], trim: 0x8a5a20 }); scene.add(o.root); beanie(o, i ? 0x3f86d0 : 0xd6453a, 0xffffff); return o; });
const thief = makeToon({ shirt: 0x2b2f3a, hair: 0x15171c, hat: { type: 'bowler', color: 0x15171c, band: 0x3a3f4d }, detail: ['stripes'] }); scene.add(thief.root);
const head = { h: V(0, 0, 0), v: V(0, 0, 0), o0: V(0, 0, 0), o1: V(0, 0, 0), e0: V(0, 0, 0), e1: V(0, 0, 0), th: V(0, 0, 0) };
const HAM = V(RX - 0.15, 0, 0.1), VET0 = V(RX + 1.75, 0, 0.3), VET = VET0;
const inRoom = t => t < c[7] || t >= c[14];

function poseHam(t) {
  ham.root.visible = inRoom(t); if (!ham.root.visible) return;
  const knob = V(RX + 0.35, 1.1, -0.28), ear = V(HAM.x + 0.3, 1.62, HAM.z + 0.1);
  let p = { x: HAM.x, z: HAM.z, face: 0.55, squash: breathe(t), look: V(RX + 0.6, 1.35, -0.3) };
  if (t < c[1]) {                                                       // sintoniza y escucha
    const tune = t < T.escucho - 0.1;
    Object.assign(p, { face: 0.3, handR: tune ? tmp.set(knob.x + 0.02 * Math.sin(t * 6), knob.y, knob.z) : ear, wR: 1, handL: V(HAM.x - 0.3, 1.62, HAM.z + 0.1), wL: win(t, T.escucho - 0.3, c[1] + 2, 0.25),
      look: t < T.escucho ? V(RX + 0.5, 1.45, 1.6) : V(HAM.x + 0.5, 1.5, 3), y: hop(t, T.escucho, 0.1), ...moodAt(t, [[0, 'neutral'], [T.escucho, 'surprised']]) });
  } else if (t < c[2]) {                                                // mira el reloj y el almanaque
    Object.assign(p, { face: 0.3, look: t < T.desde ? V(CLK.x, CLK.y, 0) : V(CAL.x, CAL.y, 0), handL: V(HAM.x - 0.3, 1.62, HAM.z + 0.1), wL: 1, handR: talk(t, HAM.x, HAM.z, 1), wR: 0.7, ...moodAt(t, [[0, 'surprised'], [T.desde, 'happy']]) });
  } else if (t < c[3]) {                                                // la burla
    Object.assign(p, { face: 0.8, look: head.v, handR: V(HAM.x + 0.32, 1.0, HAM.z + 0.3), wR: 0.6, handL: V(HAM.x - 0.3, 1.62, HAM.z + 0.1), wL: 1, tilt: 0.12, ...moodAt(t, [[0, 'neutral'], [T.es2, 'worried']]) });
  } else if (t < c[4]) {                                                // señala el contador
    Object.assign(p, { face: 0.6, look: t < T.siempre ? V(RX + 1.3, 1.1, -0.5) : head.v, handR: V(HAM.x + 0.5, 1.35, HAM.z + 0.1), wR: back(lin(t, T.falla - 0.2, T.falla + 0.1)), y: hop(t, T.falla, 0.12), mood: 'happy' });
  } else if (t < c[5]) {                                                // se corta; la voz; escribe
    const lean = win(t, T.corta, c[5], 0.3), writing = t > T.bromal - 1.3;
    if (writing) pad.position.set(HAM.x + 0.08, 1.08, HAM.z + 0.45);
    Object.assign(p, { lean: 0.22 * lean * (writing ? 0 : 1), face: writing ? 0.1 : 0.55, look: writing ? V(HAM.x + 0.1, 1.0, HAM.z + 1.2) : V(RX + 0.8, 1.2, -0.2), handL: writing ? V(HAM.x - 0.1, 1.0, HAM.z + 0.44) : V(HAM.x - 0.3, 1.62, HAM.z + 0.1), wL: 1,
      handR: writing ? V(HAM.x + 0.22 + 0.03 * Math.sin(t * 20), 0.99, HAM.z + 0.48) : null, wR: writing ? 1 : 0, ...moodAt(t, [[0, 'surprised'], [T.voz, 'worried'], [T.bromal - 1.2, 'effort']]) });
  } else if (t < c[6]) {                                                // graban
    Object.assign(p, { face: 0.15, look: t < T.aparecen ? V(HAM.x - 0.3, 1.45, 3) : V(CORK.x, CORK.y, -0.9), handR: talk(t, HAM.x, HAM.z, 1), wR: 0.6, handL: V(HAM.x - 0.45, 1.3, HAM.z), wL: back(lin(t, T.aparecen, T.aparecen + 0.3)), mood: 'happy' });
  } else if (t < c[7]) {                                                // la charla
    Object.assign(p, { face: 0.4, look: V(HAM.x + 0.3, 1.5, 3), handL: V(HAM.x - 0.3, 1.62, HAM.z + 0.1), wL: 1, handR: ear, wR: 1, y: hop(t, T.cuela, 0.1), ...moodAt(t, [[0, 'neutral'], [T.cuela, 'surprised'], [T.generador, 'worried']]) });
  } else {                                                              // final: escucha feliz
    Object.assign(p, { face: 0.5, look: t < T.nunca ? V(RX + 0.6, 1.4, -0.3) : V(HAM.x + 0.4, 1.5, 3), handL: V(HAM.x - 0.3, 1.62, HAM.z + 0.1), wL: 1, handR: knob, wR: win(t, c[14], T.nunca, 0.3), y: hop(t, T.nunca, 0.1), mood: 'happy' });
  }
  pad.visible = t >= T.bromal - 1.3 && t < c[5];
  ham.pose(alive({ blink: blinkAt(t, 0.3), ...p }, t, 1)); ham.head.getWorldPosition(head.h);
}
function poseVet(t) {
  const on = (t >= c[2] - 0.2 && t < c[7]) || t >= c[14];
  vet.root.visible = on; if (!on) return;
  let p; const VET = t >= c[14] ? V(RX + 0.95, 0, 0.45) : VET0;
  if (t < c[2] + 1.0 && t < c[7]) p = { ...go(t, c[2] - 0.2, c[2] + 0.9, VET.x + 2.4, VET.x), z: VET.z, mood: 'happy' };
  else {
    const laugh = t < c[3] ? 1 : 0, slap = t > T.es2 - 0.2 && t < T.rota2 + 0.4;
    p = { x: VET.x, z: VET.z, face: -0.45, squash: settle(t, c[2] + 0.9) * breathe(t, 2), look: t < c[4] ? head.h : V(RX + 0.6, 1.3, -0.3),
      y: laugh ? 0.03 * Math.abs(Math.sin(t * 14)) * win(t, T.rie, T.es2, 0.2) : 0,
      handR: slap ? V(RX + 0.85, 1.6 - 0.05 * Math.max(0, Math.sin((t - T.es2) * 12)), -0.45) : V(VET.x + 0.3, 0.95, VET.z + 0.3), wR: slap ? 1 : 0.4,
      handL: t > c[15] ? V(VET.x - 0.05, 1.95, VET.z + 0.1) : V(VET.x - 0.3, 1.0, VET.z + 0.3), wL: t > c[15] ? win(t, c[15], END + 1, 0.25) : 0.3,
      lean: 0.12 * win(t, T.corta, c[5], 0.3),
      ...moodAt(t, [[0, 'happy'], [T.es2, 'sly'], [T.veinti, 'surprised'], [T.siempre + 0.3, 'neutral'], [T.voz, 'surprised'], [c[5], 'neutral'], [c[14], 'neutral'], [T.nunca, 'worried']]) };
  }
  vet.pose(alive({ blink: blinkAt(t, 1.1), ...p }, t, 3)); vet.head.getWorldPosition(head.v);
}
function poseOps(t) {
  const on = (t >= c[7] && t < T.senal7 - 0.1) || (t >= c[12] && t < c[13]);
  ops.forEach((o, i) => { o.root.visible = on && !(i === 1 && t >= c[12]); });
  if (!on) return;
  const O = [V(MX - 0.62, 0, -0.1), V(MX + 0.62, 0, -0.1)];
  if (t < c[12]) {
    ops.forEach((o, i) => { const x = O[i].x, z = O[i].z, other = i ? head.o0 : head.o1;
      const p = i === 0 ? { x, z, face: 0.5, look: other, handR: talk(t, x, z, 1, 1), wR: 0.8, handL: V(x - 0.3, 1.62, z + 0.1), wL: 1, mood: 'neutral' }
                        : { x, z, face: -0.5, look: other, handR: V(x + 0.55, 1.3, z - 0.3), wR: back(lin(t, c[7] + 0.4, c[7] + 0.8)), handL: talk(t, x, z, -1, 2), wL: 0.8, ...moodAt(t, [[0, 'neutral'], [T.gente, 'worried']]) };
      o.pose(alive({ blink: blinkAt(t, 0.5 + i), squash: breathe(t, i), ...p }, t, 5 + i)); o.head.getWorldPosition(i ? head.o1 : head.o0); });
  } else {                                                              // hipótesis: mapa y botón
    const x = lerp(MX + 0.45, MX - 1.0, prog(t, T.otros - 0.3, T.otros + 0.6)), z = -0.1;
    const after = t > T.otros + 0.6;
    const p = { x, z, face: t < T.otros ? -0.2 : after ? -0.25 : -PI / 2, look: t < T.otros ? V(MAP.x, MAP.y, -1.2) : V(x - 0.1, 1.5, 3),
      handR: t < T.otros ? V(x + 0.15, 1.9, z + 0.1) : talk(t, x, z, 1), wR: t < T.otros ? back(lin(t, T.mando - 0.3, T.mando)) : 0.6, handL: after ? V(x - 0.5, 1.25, z + 0.1) : V(x - 0.3, 1.62, z + 0.1), wL: 1,
      walk: win(t, T.otros - 0.3, T.otros + 0.6, 0.1), phase: (MX + 0.45 - x) / 0.9, squash: breathe(t),
      ...moodAt(t, [[0, 'neutral'], [T.mando, 'happy'], [T.otros, 'surprised'], [T.mano + 0.4, 'worried']]) };
    ops[0].pose(alive({ blink: blinkAt(t, 0.5), ...p }, t, 5)); ops[0].head.getWorldPosition(head.o0);
  }
}
function poseExps(t) {
  const on = t >= c[9] && t < c[12];
  exps.forEach(o => o.root.visible = on); beams.forEach(b => b.visible = on);
  book.visible = on || false; bookGlow.visible = false;
  if (!on) { if (t < c[9]) { book.position.copy(BOOK0); book.rotation.set(-PI / 2, 0, 0.3); book.visible = false; } return; }
  const E = [V(AX - 0.2, 0, 0.45), V(AX + 0.75, 0, 0.35)], door = AX + 3.2;
  exps.forEach((o, i) => {
    const arrive = c[9] + 2.0 + 0.3 * i;
    let p;
    const target = i === 0 ? V(AX - 0.95, 0.8, -0.5) : V(AX + 1.6, 0.6, -0.3);
    if (t < arrive) p = { ...go(t, c[9] - 0.05 + 0.25 * i, arrive, door + 0.6 * i, E[i].x, 0.42), z: E[i].z };
    else {
      const x = E[i].x, z = E[i].z, grab = i === 0 && t > T.cuaderno - 0.3, hold = i === 0 && t > T.cuaderno + 0.25;
      p = { x, z, face: hold ? 0.15 : i ? -0.55 : -0.35, squash: settle(t, arrive) * breathe(t, i), y: hop(t, T.frecuencia + 0.2, 0.12 + 0.03 * i),
        look: hold ? (t < T.cuatro10 + 0.9 ? V(x + 0.05, 1.0, z + 0.6) : V(x, 1.5, 3)) : i === 1 && t > T.cuaderno + 0.4 ? head.e0 : target,
        ...moodAt(t, [[0, 'neutral'], [T.escritorios, 'worried'], [T.frecuencia, 'surprised'], [c[11] + 0.3, 'worried']]) };
      if (hold) { p.handL = V(x - 0.2, 0.93, z + 0.45); p.handR = V(x + 0.2, 0.93, z + 0.45); p.wL = p.wR = 1; }
      else if (grab) { p.handR = V(lerp(x + 0.3, BOOK0.x, 0.6), 0.95, lerp(z + 0.3, BOOK0.z, 0.6)); p.wR = 1; p.crouch = 0.3; }
    }
    o.pose(alive({ blink: blinkAt(t, 0.7 + i), ...p }, t, 8 + i)); o.head.getWorldPosition(i ? head.e1 : head.e0);
    // linterna en la mano libre
    const holdBook = i === 0 && t > T.cuaderno + 0.25;
    o.hand(holdBook ? 1 : 1, hv);
    const b = beams[i]; b.position.copy(hv).add(tmp.set(0, 0.04, 0.05));
    const aim = t < arrive ? tmp2.set(hv.x - 2.0, 0.6, hv.z - 1.2) : tmp2.copy(target).add(tmp3.set(0.4 * Math.sin(t * 0.9 + i * 2), 0.15 * Math.sin(t * 1.3 + i), 0.2 * Math.sin(t * 0.7)));
    b.lookAt(aim); b.visible = !holdBook;
  });
  // cuaderno
  const e0 = exps[0];
  if (t < T.cuaderno - 0.05) { book.position.copy(BOOK0); book.rotation.set(-PI / 2 + 0.12, 0, 0.3); }
  else if (t < T.cuaderno + 0.25) { e0.hand(1, hv); book.position.copy(BOOK0).lerp(hv, prog(t, T.cuaderno - 0.05, T.cuaderno + 0.25)); book.rotation.set(-PI / 2 + 0.12 + 1.0 * prog(t, T.cuaderno - 0.05, T.cuaderno + 0.25), 0, 0.3); }
  else { e0.hand(0, hv); e0.hand(1, tmp); hv.add(tmp).multiplyScalar(0.5); book.position.copy(hv).add(tmp.set(0, 0.0, 0.08)); book.rotation.set(-0.3, 0, 0); }
  const gk = t >= T.frecuencia - 0.1 && t < c[11] + 0.5 ? popIn(t, T.frecuencia - 0.1, c[11] + 0.5) : 0;
  bookGlow.visible = gk > 0.01; bookGlow.material.opacity = 0.5 * gk; bookGlow.position.copy(book.position).add(tmp.set(0, 0, -0.05));
}
function poseThief(t) {
  const on = t >= c[13] && t < c[14]; thief.root.visible = on; if (!on) return;
  const stop = HX + 0.3, arr = T.nadie13 - 0.6, see = T.nadie13 - 0.35, leave = T.usa ? T.usa : T.nadie13 + 0.5;
  let p;
  if (t < arr) p = { ...go(t, c[13] + 1.2, arr, HX + 3.2, stop, 0.4), z: 0.55, mood: 'sly' };
  else if (t < leave + 0.4) p = { x: stop, z: 0.55, face: t < see ? -0.9 : -0.2, look: t < see ? V(TVW.x, TVW.y, TVW.z) : V(stop, 1.5, 4), y: hop(t, see, 0.18), squash: settle(t, see + 0.3) * breathe(t),
    handL: V(stop - 0.25, 1.65, 0.75), wL: win(t, see, leave + 0.4, 0.2), ...moodAt(t, [[0, 'sly'], [see, 'surprised']]) };
  else p = { ...go(t, leave + 0.4, leave + 2.0, stop, HX + 4.2, 0.7), z: 0.55, mood: 'worried' };
  thief.pose(alive({ blink: blinkAt(t, 1.7), ...p }, t, 11)); thief.head.getWorldPosition(head.th);
}

// =====================================================================================
// CUADRO
// =====================================================================================
const snowPos = snowFall.geometry.attributes.position;
function frame(t) {
  poseVet(t); poseHam(t); poseVet(t); poseOps(t); poseOps(t); poseExps(t); poseThief(t);
  // radio: aguja, perillas, vibración, ondas, BZZZ
  const bk = buzzK(t);
  const f = 4625 + (t < 1.2 ? 3 * Math.sin(t * 9) * (1 - t / 1.2) : 0);
  needle.position.set(needleX(f), RH - 0.15, 0.25);
  knobs[1].rotation.y = 0.4 * Math.sin(t * 1.3);
  radio.scale.set(1 + 0.012 * bk * Math.sin(t * 60), 1 + 0.01 * bk, 1);
  dialGlow.material.opacity = 0.25 + 0.2 * bk; lampR.material.color.setHex(bk > 0.5 ? 0x7dff9a : 0x2f8a46);
  const roomOn = inRoom(t);
  waves(t, roomOn ? bk : 0, SPK(), 1.2); waves2(t, roomOn ? bk * 0.8 : 0, SPK(), 1.2);
  const bzk = roomOn && buzzOn(t) && t < T.rota - 0.4 && !(t >= T.detras - 0.2 && t < c[7]) && !(t >= T.voz - 0.2 && t < c[5]) ? back(lin(buzzPh(t), 0, 0.2)) * (1 - prog(buzzPh(t), 1.0, 1.2)) : 0;
  S(bzz, bzk * 0.9); if (bzz.visible) { SPK(); bzz.position.set(radio.position.x - 0.05, tmp3.y + 0.62 + 0.03 * Math.sin(t * 30), tmp3.z + 0.1); bzz.rotation.z = 0.08 * Math.sin(t * 25); }
  // reloj y ventana: "todo el día"
  const spin = t < c[1] ? t * 0.3 : t < c[2] ? (c[1] * 0.3 + (t - c[1]) * 7) : (c[1] * 0.3 + (c[2] - c[1]) * 7 + (t - c[2]) * 0.3);
  hands[0].rotation.z = -spin / 12; hands[1].rotation.z = -spin; clockG.visible = hands[0].visible = hands[1].visible = t < c[14];
  const day = t >= c[1] && t < c[2] ? 0.5 - 0.5 * Math.cos((t - c[1]) * 2.6) : 0;
  winSky.material.color.setRGB(lerp(0.1, 0.6, day), lerp(0.14, 0.82, day), lerp(0.31, 0.95, day));
  winSun.material.color.setHex(day > 0.5 ? 0xffd23a : 0xf4f1dc); winSun.position.set(WIN.x - 0.2 + 0.4 * (((t - c[1]) * 0.41) % 1 + 1) % 1, WIN.y + 0.2 - 0.12 * Math.abs(Math.sin((t - c[1]) * 1.3)), -0.98);
  // almanaque
  const YEARS = ['AÑOS 70', 'AÑOS 80', 'AÑOS 90', '2000', '2010', '2020', '2026'];
  const yi = t < T.desde - 0.1 ? 0 : Math.min(YEARS.length - 1, Math.floor((t - T.desde + 0.1) / 0.32) + 0);
  drawCal(YEARS[yi]);
  const leafU = t >= T.desde - 0.1 && yi < YEARS.length - 1 ? ((t - T.desde + 0.1) % 0.32) / 0.32 : 1;
  calLeaf.visible = leafU < 1 && t < c[2]; calLeaf.position.set(CAL.x, CAL.y + 0.3, CAL.z + 0.01 + 0.1 * leafU); calLeaf.visible = calLeaf.visible && leafU < 0.6; calLeaf.rotation.x = -(0.9 + leafU * 2.2); calLeaf.rotation.z = leafU * 0.5;
  // contador por minuto (sube con cada zumbido mientras se dice "veinticinco veces por minuto")
  counter.visible = t >= c[2] && t < c[4];
  drawCnt(t < c[3] ? 0 : t < c[3] + 2.9 ? Math.min(25, Math.floor(lin(t, c[3] + 0.2, c[3] + 2.8) * 25)) : 25);
  // grabador
  const rec = t >= T.graban - 0.1 && (t < c[7] || t >= c[14]);
  reels.forEach((r, i) => { r.rotation.z = rec ? -t * (5 + i) : 0; }); recLamp.material.color.setHex(rec && Math.sin(t * 8) > 0 ? 0xff3a2a : 0x6a1a1a);
  // tarjetas del corcho
  const cardT = [T.numeros, T.bromal, T.alfabeto, T.billar, T.casa];
  cards.forEach((g, i) => { const s = t >= cardT[i] ? back(lin(t, cardT[i], cardT[i] + 0.3)) : 0; S(g, t < c[7] ? s : 0); });
  // globos de la voz y de la charla
  voiceB.visible = false; chatB.visible = false; dotsB.visible = false;
  { SPK(); const vk = popIn(t, T.voz - 0.05, c[5] - 0.1); if (vk > 0.01 && t < c[5]) { S(voiceB, vk); voiceB.position.set(tmp3.x - 0.15, tmp3.y + 0.72, tmp3.z + 0.25); voiceB.rotation.z = 0.03 * Math.sin(t * 3); }
    const dk = popIn(t, T.detras, T.alguien); if (dk > 0.01 && t < c[7]) { S(dotsB, dk * (0.9 + 0.1 * Math.sin(t * 10))); dotsB.position.set(tmp3.x + 0.12, tmp3.y + 0.55, tmp3.z + 0.25); }
    const ck = popIn(t, T.alguien - 0.05, c[7]); if (ck > 0.01 && t < c[7]) { S(chatB, ck); chatB.position.set(tmp3.x - 0.13, tmp3.y + 0.62, tmp3.z + 0.25); } }
  // sala de transmisión
  conLamps.forEach(m => m.material.color.setHex(Math.sin(t * 3 + m.userData.k) > -0.3 ? m.userData.col : 0x2a2a2a));
  mWaves(t, t >= c[7] && t < c[8] ? buzzK(t) : 0, V(MX, 1.11, 0.67), 1.2);
  genLamp.material.color.setHex(Math.sin(t * 7) > 0 ? 0xff4a3a : 0x5a1a1a);
  const ml = t >= c[12] ? prog(t, T.mando - 0.2, T.mando + 0.8) : 0;
  mapLines.forEach((m, i) => { const kk = clampK(ml * 4 - i); m.visible = kk > 0.01; m.scale.x = Math.max(kk, 0.001); });
  mapDots.forEach((m, i) => { m.scale.setScalar(t >= c[12] && t < c[13] ? 1 + 0.3 * Math.sin(t * 6 + i) : 1); });
  const alarm = t >= T.otros - 0.1 && t < c[13] ? 1 : 0;
  beacon.rotation.y = t * 8; beaconGlow.material.opacity = alarm * (0.35 + 0.3 * Math.max(0, Math.sin(t * 8))); alarmLight.intensity = alarm * (2 + 2 * Math.max(0, Math.sin(t * 8)));
  lid.rotation.x = -1.1 * alarm * prog(t, T.mano - 0.2, T.mano + 0.3); btn.material.color.setHex(alarm && Math.sin(t * 8) > 0 ? 0xff5a4a : 0xd62020);
  // base: ondas del mástil, ventanas, camión, nieve
  const bOn = t < T.muda - 0.1 ? 1 : 0;
  bWaves(t, t >= c[7] && t < c[9] ? bOn * buzzK(t + 0.6) : 0, mastTop, 1.2); bWavesL(t, t >= c[7] && t < c[9] ? bOn * buzzK(t + 0.6) : 0, mastTop, 1.2);
  mastGlow.material.opacity = bOn ? 0.5 + 0.4 * Math.sin(t * 5) : 0.05;
  const dark = t >= T.vacia - 0.2;
  bWins.forEach((m, i) => { const off = t >= T.muda + 0.25 * i; m.material.color.setHex(off ? 0x1a1f33 : 0xffd877); m.userData.cr.visible = dark && i !== 1; });
  bLight.intensity = t < T.muda ? 5 : 1.2;
  { const u = lin(t, T.golpe, T.vacia + 0.3); truck.position.x = BX + 0.2 - 7 * u * u; truck.position.y = 0.01 * Math.sin(t * 30) * (u > 0 && u < 1 ? 1 : 0); tWheels.forEach(w => w.rotation.z = (7 * u * u) / 0.2); truck.visible = t >= T.golpe - 0.25 && t < c[9]; moscu.visible = t >= T.moscu - 0.45 && t < c[8]; zona.visible = !(t >= T.moscu - 1.2 && t < c[8]); }
  const snowOn = t >= c[7] && t < c[9]; snowFall.visible = snowOn;
  if (snowOn) { for (let i = 0; i < 360; i++) { const [a, b, cc, d] = snowSeed[i], sp = 0.5 + 0.5 * d, y = 5 - ((t * sp + a * 5) % 5); snowPos.setXYZ(i, BX + (b - 0.5) * 10 + 0.3 * Math.sin(t + i), y, -4 + 6.5 * cc); } snowPos.needsUpdate = true; }
  starsB.concat(starsH).forEach(m => m.scale.setScalar(0.7 + 0.3 * Math.sin(t * 3 + m.userData.k)));
  // papeles que vuelan
  flyPapers.forEach((p, i) => { const u = lin(t, c[11] - 0.1 + i * 0.05, c[11] + 1.8 + i * 0.05); p.visible = u > 0 && u < 1 && t < c[12];
    if (p.visible) { p.position.set(AX - 0.2 + (i - 3) * 0.25 + 0.3 * Math.sin(u * 5 + i), 1.4 + 1.1 * Math.sin(u * PI) - 0.6 * u, 0.6 + 0.2 * Math.cos(u * 4 + i)); p.rotation.set(0.3 + u * 2 + i * 0.4, u * 1.5, u * 1.2); } });
  // tele de la casa
  const fl = 0.75 + 0.25 * Math.sin(t * 13) * Math.sin(t * 7.3);
  tvScreen.material.color.setRGB(0.55 * fl + 0.2, 0.75 * fl + 0.15, 1.0 * fl); tvGlow.material.opacity = 0.35 + 0.25 * fl; tvLight.intensity = 3 + 3 * fl; spill.material.opacity = 0.18 + 0.12 * fl;
  // signos
  k.glyphAt(bang, head.h, 0.42, 0.3, (t < c[1] ? popIn(t, T.escucho, c[1] - 0.2) : 0) + (t >= c[6] && t < c[7] ? popIn(t, T.cuela, T.alguien + 0.3) : 0), 0.1 * Math.sin(t * 8));
  k.glyphAt(bang2, head.v, -0.42, 0.3, t >= c[3] && t < c[4] ? popIn(t, T.veinti, c[4]) : 0, 0.1 * Math.sin(t * 8));
  if (t >= c[9] && t < c[12]) { k.glyphAt(bang, head.e0, 0.42, 0.3, popIn(t, T.cuatro10 - 0.1, c[11]), 0.1 * Math.sin(t * 8)); k.glyphAt(bang2, head.e1, 0.42, 0.3, popIn(t, T.cuatro10, c[11]), -0.1 * Math.sin(t * 8)); }
  if (t >= c[13] && t < c[14]) k.glyphAt(bang, head.th, 0.42, 0.3, popIn(t, T.nadie13 - 0.35, T.nadie13 + 0.9), 0.1 * Math.sin(t * 8));
  const q0 = t >= c[11] && t < c[12] ? popIn(t, T.papel - 0.1, c[12]) : 0, q1 = t >= c[12] && t < c[13] ? popIn(t, T.mano + 0.2, c[13]) : 0, q2 = t >= c[15] ? popIn(t, T.rota - 0.3, END + 2) : 0;
  k.glyphAt(qMarks[0], q0 ? head.e0 : q1 ? head.o0 : head.v, q1 ? 0.42 : -0.42, 0.32 + 0.04 * Math.sin(t * 5), Math.max(q0, q1, q2), 0.15 * Math.sin(t * 4));
  k.glyphAt(qMarks[1], head.e1, 0.42, 0.3, q0, -0.15 * Math.sin(t * 4));
  sparks.forEach((m, i) => { const on = t >= c[10] && t < c[11] ? popIn(t, T.frecuencia, c[11]) : 0; k.glyphAt(m, book.position, [-0.32, 0.32, -0.25, 0.28][i], [0.2, 0.22, -0.18, -0.2][i], on * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
  puffA(t, c[2] + 0.9, VET.x, VET.z, -1); puffB(t, T.cuaderno, BOOK0.x, BOOK0.z, 1, 0.8); puffC(t, T.golpe, BX + 0.6, -1.75, 1);
}
const clampK = x => Math.min(1, Math.max(0, x));
const voiceB = bubble(['180 08 BROMAL', '74 27 99 14'], 0.95, 0.5, { tail: 0.2 });
const chatB = bubble(['…GENERADOR…'], 0.9, 0.34, { tail: 0.2 });
const dotsB = bubble(['• • •'], 0.45, 0.3, { tail: 0.25 });

// =====================================================================================
// CÁMARA
// =====================================================================================
const R0 = { pos: [RX + 0.3, 1.45, 4.5], look: [RX + 0.3, 1.32, 0] };
k.shots([
  { t: 0, ...R0 },
  { t: 1.3, pos: [RX + 0.45, 1.42, 1.3], look: [RX + 0.45, 1.4, -0.3] },
  { t: T.escucho - 0.05, pos: [RX + 0.05, 1.55, 3.1], look: [RX + 0.05, 1.5, 0] },
  { t: c[1], pos: [RX + 1.0, 2.0, 3.6], look: [RX + 1.05, 1.95, -1] },
  { t: T.desde - 0.25, pos: [RX + 2.7, 2.05, 2.5], look: [RX + 2.85, 2.0, -1] },
  { t: c[2] - 0.05, pos: [RX + 0.75, 1.4, 6.6], look: [RX + 0.75, 1.25, 0] },
  { t: T.es2 - 0.25, pos: [RX + 1.4, 1.5, 5.4], look: [RX + 1.4, 1.4, 0] },
  { t: c[3], pos: [RX + 1.6, 1.3, 3.0], look: [RX + 1.6, 1.2, -0.3] },
  { t: T.veinti + 0.4, pos: [RX + 0.75, 1.4, 7.6], look: [RX + 0.75, 1.3, 0] },
  { t: c[4], pos: [RX + 0.28, 1.45, 4.6], look: [RX + 0.28, 1.4, -0.3] },
  { t: T.voz - 0.15, pos: [RX + 0.25, 1.65, 5.1], look: [RX + 0.25, 1.6, -0.3] },
  { t: T.bromal - 1.3, pos: [RX - 0.07, 1.4, 2.9], look: [RX - 0.07, 1.3, 0.2] },
  { t: T.bromal - 0.05, pos: [CORK.x, CORK.y, 2.5], look: [CORK.x, CORK.y, -1] },
  { t: c[5] + 0.05, pos: [RX - 0.4, 1.55, 3.9], look: [RX - 0.4, 1.0, -0.4] },
  { t: T.aparecen - 0.15, pos: [CORK.x, CORK.y - 0.05, 2.9], look: [CORK.x, CORK.y - 0.05, -1] },
  { t: T.billar - 0.3, pos: [CORK.x, CORK.y - 0.08, 2.5], look: [CORK.x, CORK.y - 0.08, -1], glide: true },
  { t: c[6], pos: [RX + 0.6, 1.4, 1.75], look: [RX + 0.6, 1.35, -0.3] },
  { t: T.cuela - 0.15, pos: [RX - 0.05, 1.55, 3.1], look: [RX - 0.05, 1.5, 0] },
  { t: T.alguien - 0.15, pos: [RX + 0.3, 1.6, 4.3], look: [RX + 0.3, 1.55, -0.3] },
  { t: c[7], pos: [MX, 1.5, 5.6], look: [MX, 1.35, 0], cut: true },
  { t: T.senal7 - 0.1, pos: [BX - 0.45, 2.5, 8.6], look: [BX - 0.45, 2.45, -2], cut: true },
  { t: T.moscu - 0.25, pos: [POST.x + 0.3, 1.45, 3.4], look: [POST.x + 0.3, 1.35, 0], glide: true },
  { t: c[8], pos: [BX - 0.3, 1.8, 6.8], look: [BX - 0.3, 1.6, -2] },
  { t: T.vacia - 0.3, pos: [BX - 0.4, 1.4, 4.0], look: [BX - 0.4, 1.3, -2.2] },
  { t: c[9], pos: [AX + 1.2, 1.5, 5.4], look: [AX + 1.2, 1.25, 0], cut: true },
  { t: T.abandonado, pos: [AX + 0.2, 1.45, 4.6], look: [AX + 0.2, 1.2, -0.3], glide: true },
  { t: T.escritorios - 0.2, pos: [AX - 0.55, 1.55, 4.6], look: [AX - 0.7, 0.95, -0.5] },
  { t: T.cuaderno - 0.25, pos: [AX - 0.45, 1.5, 4.5], look: [AX - 0.45, 1.1, -0.2] },
  { t: T.frecuencia - 0.15, pos: [AX - 0.2, 1.32, 2.6], look: [AX - 0.2, 1.28, 0.5] },
  { t: T.cuatro10 + 0.75, pos: [AX + 0.25, 1.45, 5.2], look: [AX + 0.25, 1.35, 0] },
  { t: c[11], pos: [AX + 0.25, 1.55, 6.0], look: [AX + 0.25, 1.45, 0] },
  { t: c[12], pos: [MX, 1.8, 4.8], look: [MX, 1.8, -0.5], cut: true },
  { t: T.mando - 0.2, pos: [MX, 1.95, 4.1], look: [MX, 1.9, -1.3] },
  { t: T.otros - 0.15, pos: [MX - 1.4, 1.55, 4.0], look: [MX - 1.4, 1.45, -0.3] },
  { t: T.mano + 0.2, pos: [BTN.x - 0.05, 1.25, 1.5], look: [BTN.x - 0.05, 1.05, BTN.z] },
  { t: c[13], pos: [HX + 0.4, 1.7, 7.0], look: [HX + 0.4, 1.5, -1], cut: true },
  { t: T.tele - 0.15, pos: [TVW.x + 0.15, 1.25, 2.1], look: [TVW.x + 0.15, 1.2, -1.1] },
  { t: T.nadie13 - 0.7, pos: [HX + 0.0, 1.5, 6.4], look: [HX + 0.0, 1.3, -0.5] },
  { t: T.usa + 0.3, pos: [HX + 1.2, 1.5, 5.2], look: [HX + 1.2, 1.3, -0.5] },
  { t: c[14], pos: [RX + 0.55, 2.1, 8.6], look: [RX + 0.55, 1.6, 0], cut: true },
  { t: T.sigue - 0.2, pos: [RX + 0.48, 1.45, 6.3], look: [RX + 0.48, 1.35, -0.4] },
  { t: c[15], pos: [RX + 0.48, 1.45, 7.4], look: [RX + 0.48, 1.32, 0] },
]);
k.follow(t => t < c[7] ? head.h : t < c[9] ? tmp.set(BX, 1.5, -2) : t < c[12] ? head.e0 : t < c[13] ? head.o0 : t < c[14] ? head.th : head.h);

// =====================================================================================
// CARTELES (grandes: 3 — cuadro 0, la hipótesis, el anclaje)
// =====================================================================================
tag({ text: 'BZZZ…', big: true, off: [540, 300], from: -0.5, to: c[1] - 0.05 });
tag({ text: 'TODO EL DÍA', big: true, off: [540, 400], from: -0.5, to: c[1] - 0.05 });
tag({ text: '¡Es una radio rota!', at: () => tmp2.copy(head.v).setY(head.v.y + 0.35), off: [-260, -200], from: T.es2 - 0.1, to: c[3] + 0.3 });
tag({ text: 'Base militar', at: () => tmp2.set(BX - 0.8, 2.1, -2.8), off: [0, -260], from: T.base7, to: c[8] - 0.1 });
tag({ text: 'Exploradores', at: () => tmp2.copy(head.e1).setY(head.e1.y + 0.35), off: [-170, -240], from: c[9] + 1.6, to: T.cuaderno - 0.3 });
tag({ text: 'Cuaderno de guardia', at: () => book.position, off: [-160, -300], from: T.cuaderno + 0.2, to: T.frecuencia - 0.2 });
tag({ text: 'Canal de mando', at: () => tmp2.set(MAP.x, MAP.y + 0.5, -1.2), off: [0, -120], from: T.mando - 0.1, to: T.otros - 0.2 });
tag({ text: '¿MANO MUERTA?', big: true, off: BIG, from: T.mano - 0.2, to: c[13] - 0.05 });
tag({ text: '“Estoy acá”', at: () => tmp2.set(TVW.x + 0.3, TVW.y + 0.2, TVW.z), off: [0, -330], from: T.estoy - 0.1, to: c[14] - 0.1 });
tag({ text: '4625 kHz', big: true, off: [540, 330], from: c[14] + 0.05, to: c[15] - 0.05 });
tag({ text: 'DESDE LOS 70', big: true, off: [540, 430], from: c[14] + 0.05, to: c[15] - 0.05 });

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.45);
sfx(c[2] + 0.9, 'step', 0.4); sfx(T.es2, 'thud', 0.6);
for (let i = 0; i < 6; i++) sfx(c[3] + 0.3 + i * 0.45, 'tap', 0.35);
sfx(T.corta - 0.05, 'hiss', 0.3);
sfx(T.voz - 0.4, 'riser_to', 0.8); sfx(T.voz - 0.05, 'pop', 0.6);
sfx(T.graban, 'tap', 0.6); sfx(T.alfabeto, 'tap', 0.45); sfx(T.billar, 'tap', 0.45); sfx(T.casa, 'tap', 0.45);
sfx(T.cuela - 0.05, 'pop', 0.6);
sfx(T.golpe, 'roll', 0.6); sfx(T.vacia - 0.2, 'clang', 0.4);
sfx(c[9] + 0.1, 'step', 0.4);
sfx(at('Y', c[10] - 0.05), 'riser_to', 1); sfx(T.cuaderno, 'puff', 0.5); sfx(T.frecuencia, 'boom', 0.55);
sfx(c[11] + 0.05, 'whoosh', 0.5);
sfx(T.mano - 0.3, 'riser_to', 0.8); sfx(T.mano - 0.05, 'boom', 0.4);
sfx(T.nadie13 - 0.35, 'pop', 0.6);
sfx(c[15] - 0.05, 'tap', 0.5);

k.run(frame);
