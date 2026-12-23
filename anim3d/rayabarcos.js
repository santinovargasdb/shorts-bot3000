// "Pidió una RAYA pintada en cada barco… y los dueños le hicieron la guerra" (historia, lote 5) — pasado al look nuevo (23-dic).
// La línea de carga (Samuel Plimsoll, ley de 1876). Look fondo 3D + personajes 2D (lib/look2d.js).
// Coordenadas de Blender: x derecha, y hacia el fondo, z arriba. La cámara mira a +y. Decorados, lado a lado en x:
//   MUELLE (0): muelle de piedra; el casco del barco viejo (x 0) es la pared del fondo. Grúa (x -8), el cofre SEGURO,
//              la planchada y el carro de la policía; hueco de mar abierto (x 10) con un barco que se hunde lejos;
//              el barco 2 (x 19,5): la trampa, el inspector, las rayas.
//   PARLAMENTO (100): bancas verdes en dos gradas con los dueños de galera, la mesa con la LEY, el sillón del presidente.
//   CUARTO (160): el cuarto del diputado entre bolsas de carbón; escribe el libro a la luz de una vela.
//   CALLE (220): la gente con carteles de la raya; el afiche de la LEY y el sello OBLIGATORIA.
//   COCINA (280): la analogía: un chico mete bolitas en un vaso que flota en un balde.
//   PUERTO HOY (340): un barco moderno gigante con la raya; barcos de todo el mundo; los dueños, ya viejos.
// Bandos: el diputado de traje marrón y barba; los dueños de barcos de traje oscuro y galera.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, clamp01 } from '/lib/kit.js';
import { efectos, relleno, popIn, hop, settle, vivo, camina, habla, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';
import { kitCiudad } from '/lib/look2d_ciudad.js';

const k = await montar('rayabarcos', { niebla: [[0.80, 0.88, 0.97], 0.0028] });
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, personaje, en } = L;
const azar = rng(37), entre = (a, b) => a + (b - a) * azar(), de = l => l[Math.floor(azar() * l.length)];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const XM = 0, XP = 100, XD = 160, XS = 220, XK = 280, XN = 340;
const WZ = -0.75, QE = 3.2, HY = 4.0;               // nivel del agua, borde del muelle, cara del casco

// ---------- tiempos ----------
const T = {
  duenos0: at('duenos'), guerra: at('guerra'),
  valian: at('valian', c[1]), hundidos: at('hundidos', c[1]),
  rien: at('rien', c[2]), pintura: at('pintura', c[2]), salva: at('salva', c[2]),
  borde: at('borde', c[3]), aseg: at('asegurados', c[3]),
  hundian: at('hundian', c[4]), cobraba: at('cobraba', c[4]),
  negaban: at('negaban', c[5]), podrido: at('podrido', c[5]), iban: at('iban', c[5]),
  diput: at('diputado', c[6]), carbon: at('carbon', c[6]), escribe: at('escribe', c[6]), libro: at('libro', c[6]), denuncia: at('denuncia', c[6]),
  muchos: at('muchos', c[7]), frenan: at('frenan', c[7]),
  anuncian: at('anuncian', c[8]), cae: at('cae', c[8]), grita: at('grita', c[8]), villanos: at('villanos', c[8]), sacude: at('sacude', c[8]), presi: at('presidente', c[8]),
  gente: at('gente', c[9]), oblig: at('obligatoria', c[9]),
  trampa: at('trampa', c[10]), pintar: at('pintar', c[10]), quisiera: at('quisiera', c[10]),
  fijar: at('fijar', c[11]), altura: at('altura', c[11]),
  vaso: at('vaso', c[12]), balde: at('balde', c[12]), hunde: at('hunde', c[12]),
  tapa: at('tapa', c[13]), raya13: at('raya', c[13]), cargado: at('cargado', c[13]),
  varias: at('varias', c[14]), dulce: at('dulce', c[14]), flota: at('flota', c[14]), hundido: at('hundido', c[14]),
  mil: at('mil', c[15]), hizo: at('hizo', c[15]), mundo: at('mundo', c[15]),
  duenos16: at('duenos', c[16]), querian: at('querian', c[16]),
};
const LOOP = c[16] + 1.05;                          // vuelve al muelle del cuadro 0

// ---------- materiales ----------
const [adoquin, piedra, tablas, revoque, ladrillo, hormigon] = await Promise.all([
  L.pbr('cobblestone_01', 0.9, [0.92, 0.88, 0.82]), L.pbr('brick_wall_001', 0.5, [0.62, 0.60, 0.58]), L.pbr('brown_planks_05', 0.8),
  L.pbr('beige_wall_001', 0.5), L.pbr('brick_wall_001', 0.55), L.pbr('asphalt_02', 0.35, [1.5, 1.5, 1.45])]);
const pintada = col => { const m = revoque.clone(); m.color.setRGB(...col); return m; };
const panelM = col => { const m = tablas.clone(); m.color.setRGB(...col); return m; };
const agua = toon([0.12, 0.42, 0.62], 0.9), espumaM = toon([0.92, 0.96, 1.0], 0.9);
const negro = toon([0.08, 0.08, 0.10], 0.7), gris = toon([0.55, 0.57, 0.60], 0.7), blanco = toon([0.95, 0.94, 0.90], 0.82), crema = toon([0.94, 0.89, 0.76], 0.8);
const rojo = toon([0.78, 0.14, 0.10], 0.72), madera = toon([0.55, 0.36, 0.20], 0.7), maderaOsc = toon([0.30, 0.19, 0.11], 0.7), mastil = toon([0.55, 0.38, 0.22], 0.7);
const oro = toon([1.0, 0.78, 0.18], 0.6), bronce = toon([0.86, 0.64, 0.26], 0.7), verde = toon([0.16, 0.42, 0.26], 0.75), verdeC = toon([0.30, 0.58, 0.36], 0.75);
const cuerda = toon([0.80, 0.70, 0.48], 0.8), metal = liso([0.5, 0.52, 0.55], 0.35), vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25);
const cajonM = [[0.72, 0.48, 0.26], [0.62, 0.40, 0.22], [0.78, 0.56, 0.30]].map(c0 => toon(c0, 0.72));
crema.side = THREE.DoubleSide;
await L.cargarPiezas();
const R = await relleno(L, ['calle', 'casa', 'oficina', 'negocio', 'taller'], 19);
const I = kitInterior(L, R), K = I.K || 1.25;
const C = kitCiudad(L, null, 11);
const fx = efectos(L), { lienzo, bolaTex, chispaTex, cruzTex, llamaTex, figura, ver, manoMundo } = fx;
const grupos = [];
const decor = X => { const g = en(new THREE.Group()); mundo.add(g); grupos.push([X, g]); return g; };
const rotulo = (txt, alto, color, x, y, z, ancho, familia = 'cartel', padre) => { const t = texto(txt, alto, color, { ancho, familia, ...(padre ? { padre } : {}) }); t.position.set(x, y, z); return t; };
const canvasTex = (w, h, pintar) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); pintar(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { t, cv, g }; };
/** Cartel pintado (plano parado que mira a -y). */
function panel(w, h, loc, pintar, padre, { px = 256, basico = false } = {}) {
  const { t } = canvasTex(Math.round(px * w / h), px, pintar);
  const mat = basico ? new THREE.MeshBasicMaterial({ map: t, transparent: true }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, transparent: true });
  if (basico) mat.color.setScalar(0.94);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(Math.PI / 2), mat); m.position.set(...loc); m.receiveShadow = !basico; padre.add(m); return m;
}
/** Palo (cilindro) que se estira entre dos puntos. */
const YUP = new THREE.Vector3(0, 1, 0), XUP = new THREE.Vector3(1, 0, 0), _d = new THREE.Vector3();
function palo(r, mat, padre = mundo) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), mat); m.castShadow = true; padre.add(m);
  return { m, set(a, b) { _d.copy(b).sub(a); const l = Math.max(_d.length(), 1e-4); m.position.copy(a).addScaledVector(_d, 0.5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(YUP, _d.multiplyScalar(1 / l)); m.visible = true; } }; }
/** Cajón de madera con tablas y una cruz. */
function cajon(padre, s = 0.66, mat = cajonM[0]) { const g = new THREE.Group(); padre.add(g);
  caja([s, s, s], [0, 0, s / 2], mat, [0, 0, 0], g); const o = maderaOsc;
  for (const dz of [0.04, s - 0.04]) caja([s + 0.01, s + 0.01, 0.06], [0, 0, dz], o, [0, 0, 0], g);
  for (const sx of [-1, 1]) caja([0.06, s + 0.01, s], [sx * (s / 2 - 0.03), 0, s / 2], o, [0, 0, 0], g);
  caja([Math.hypot(s, s) * 0.85, 0.02, 0.06], [0, -s / 2 - 0.005, s / 2], o, [0, rad(45), 0], g);
  return g; }

// ---------- la raya de carga: círculo cruzado por una raya (se dibuja de a poco) ----------
function marca(padre, size, { color = '#ffffff', borde = '#1e1428' } = {}) {
  const { t, g: q } = canvasTex(400, 256, () => {});
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.5625, size).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.material.color.setScalar(0.95); m.renderOrder = 3; padre.add(m); let ult = -1;
  const Rr = 88, cx = 200, cy = 128;
  const dibujar = p => { q.clearRect(0, 0, 400, 256); q.lineCap = 'butt';
    const a = Math.min(p / 0.72, 1) * Math.PI * 2, b = clamp01((p - 0.72) / 0.28);
    for (const [col, lw] of [[borde, 34], [color, 22]]) { q.strokeStyle = col; q.lineWidth = lw;
      if (a > 0.001) { q.beginPath(); q.arc(cx, cy, Rr, -Math.PI / 2, -Math.PI / 2 + a); q.stroke(); }
      if (b > 0) { q.fillStyle = col; const x0 = cx - 160 - (lw - 22) / 2; q.fillRect(x0, cy - lw / 2, 320 * b + (lw - 22), lw); } }
    t.needsUpdate = true; };
  return { m,
    set(p) { p = clamp01(p); if (Math.abs(p - ult) < 0.004) return; ult = p; dibujar(p); },
    /** Punta del pincel (local de la malla: x, z) para el avance p. */
    punta(p) { const a = Math.min(p / 0.72, 1) * Math.PI * 2 - Math.PI / 2;
      if (p < 0.72) return [Math.cos(a) * size * Rr / 256, -Math.sin(a) * size * Rr / 256];
      return [(-160 + 320 * clamp01((p - 0.72) / 0.28)) * size / 256, 0]; } };
}
/** La escalerita de rayas al lado (D dulce, V verano, I invierno). */
function escalerita(padre, h) {
  return panel(h * 0.62, h, [0, 0, 0], (g, W, H) => {
    const ln = (x0, x1, y) => { g.fillStyle = '#1e1428'; g.fillRect(x0 - 6, y - 12, x1 - x0 + 12, 24); g.fillStyle = '#ffffff'; g.fillRect(x0, y - 7, x1 - x0, 14); };
    g.fillStyle = '#1e1428'; g.fillRect(W * 0.16 - 12, H * 0.08, 24, H * 0.84); g.fillStyle = '#ffffff'; g.fillRect(W * 0.16 - 7, H * 0.08 + 5, 14, H * 0.84 - 10);
    [[0.16, 'D'], [0.42, 'V'], [0.72, 'I']].forEach(([y, s]) => { ln(W * 0.16, W * 0.6, H * y); g.font = '700 54px Cartel'; g.lineWidth = 10; g.strokeStyle = '#1e1428'; g.fillStyle = '#ffffff'; g.strokeText(s, W * 0.66, H * y + 19); g.fillText(s, W * 0.66, H * y + 19); });
  }, padre, { px: 320, basico: true });
}

// ---------- barco de costado: el casco es la pared del fondo (cara en y = 0 local, proa hacia +x) ----------
function barco(padre, { X, Y = HY, len = 14, W = 5, HT = 3.4, casco = [0.12, 0.12, 0.14], franja = [0.95, 0.93, 0.86], viejo = false,
  chim = [0.10, 0.10, 0.11], banda = [0.80, 0.15, 0.10], palos = true, nombre = null, casilla = [0.95, 0.93, 0.86], semilla = 1 }) {
  const ra = rng(semilla), en0 = (a, b) => a + (b - a) * ra();
  const g = new THREE.Group(); g.position.set(X, Y, 0); padre.add(g); en(g);
  const l = len / 2, xf0 = -l + 1.2, xf1 = l - 3.5, fl = xf1 - xf0, fc = (xf0 + xf1) / 2;
  const geo = (esc, z0, z1) => { const s = new THREE.Shape(), cy = W / 2, P = (x, y) => [x * esc, cy + (y - cy) * esc];
    s.moveTo(...P(xf0, 0)); s.lineTo(...P(xf1, 0)); s.quadraticCurveTo(...P(l - 0.6, 0), ...P(l + 1.4, W / 2)); s.quadraticCurveTo(...P(l - 0.6, W), ...P(xf1, W));
    s.lineTo(...P(xf0, W)); s.quadraticCurveTo(...P(-l - 0.4, W), ...P(-l - 0.4, W / 2)); s.quadraticCurveTo(...P(-l - 0.4, 0), ...P(xf0, 0));
    return new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, z0); };
  const malla = (gg, mat) => { const m = new THREE.Mesh(gg, mat); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  malla(geo(1, -3.2, HT), toon(casco, 0.62));
  malla(geo(1.004, -3.2, WZ + 0.32), toon([0.62, 0.13, 0.10], 0.7));                // la obra viva roja
  malla(geo(1.006, HT - 0.5, HT - 0.22), toon(franja, 0.8));                         // franja de la borda
  malla(geo(0.97, HT - 0.02, HT + 0.06), madera);                                    // cubierta
  const oscuro = toon(casco.map(v => v * 0.6), 0.7);
  for (let z = WZ + 0.65; z < HT - 0.6; z += 0.42) caja([fl, 0.03, 0.035], [fc, -0.012, z], oscuro);   // tablas / chapas
  for (let x = xf0 + 0.8; x < xf1; x += 1.7) { const v = cil(0.17, 0.06, [x, -0.02, HT - 1.05], vidrio, 14); v.rotation.x = Math.PI / 2;
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 20).rotateX(Math.PI / 2), bronce); r.position.set(x, -0.03, HT - 1.05); g.add(r); }
  if (viejo) {
    for (let i = 0; i < 7; i++) { const px = en0(xf0 + 0.6, xf1 - 0.6), pz = en0(WZ + 0.8, HT - 1.6), pw = en0(0.6, 1.1), ph = en0(0.35, 0.55);
      caja([pw, 0.03, ph], [px, -0.03, pz], toon(i % 2 ? [0.55, 0.42, 0.26] : [0.45, 0.36, 0.26], 0.7));
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const cl = cil(0.025, 0.02, [px + dx * (pw / 2 - 0.07), -0.05, pz + dz * (ph / 2 - 0.06)], negro, 6); cl.rotation.x = Math.PI / 2; } }
    for (let i = 0; i < 10; i++) caja([0.05, 0.02, en0(0.4, 1.0)], [en0(xf0 + 0.4, xf1 - 0.4), -0.025, HT - 1.6 - en0(0, 0.8)], toon([0.62, 0.32, 0.14], 0.7));
  } else for (let x = xf0 + 1; x < xf1; x += 0.9) caja([0.03, 0.025, HT - WZ - 0.8], [x, -0.012, (HT + WZ) / 2], oscuro);
  if (nombre) rotulo(nombre, 0.34, '#f2ead6', xf0 + 2.2, -0.04, HT - 0.82, 3.0, 'cartel', g);
  // ancla en la proa
  { const ax = xf1 - 0.5, az = HT - 1.25; caja([0.08, 0.06, 0.9], [ax, -0.06, az], negro); caja([0.5, 0.06, 0.07], [ax, -0.06, az + 0.38], negro);
    const arco = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 6, 16, Math.PI).rotateX(Math.PI / 2).rotateY(Math.PI), negro); arco.position.set(ax, -0.06, az - 0.18); g.add(arco);
    const ar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 6, 14).rotateX(Math.PI / 2), negro); ar.position.set(ax, -0.06, az + 0.55); g.add(ar); }
  // borda con barandas y lo de arriba
  for (let x = xf0; x <= xf1 + 0.1; x += 0.9) caja([0.07, 0.07, 0.55], [x, 0.1, HT + 0.32], blanco);
  caja([fl, 0.07, 0.07], [fc, 0.1, HT + 0.6], blanco); caja([fl, 0.05, 0.05], [fc, 0.1, HT + 0.34], blanco);
  caja([3.8, 2.4, 2.0], [0.4, W / 2, HT + 1.0], toon(casilla, 0.8)); caja([4.1, 2.7, 0.18], [0.4, W / 2, HT + 2.05], maderaOsc);
  for (let x = -1.1; x <= 1.9; x += 0.75) caja([0.42, 0.05, 0.5], [x, W / 2 - 1.22, HT + 1.25], vidrio);
  cil(0.5, 3.0, [0.2, W / 2, HT + 3.5], toon(chim, 0.7), 18); cil(0.52, 0.5, [0.2, W / 2, HT + 4.3], toon(banda, 0.7), 18);
  if (palos) { for (const mx of [-l + 2.6, l - 4.6]) { cil(0.11, 8.5, [mx, W / 2, HT + 4.25], mastil, 10); caja([2.6, 0.1, 0.1], [mx, W / 2, HT + 6.6], mastil);
      for (const yy of [0.15, W - 0.15]) cable([mx, W / 2, HT + 8.3], [mx + (mx < 0 ? -1.6 : 1.6), yy, HT + 0.6], 0.06, 0.016); }
    cable([-l + 2.6, W / 2, HT + 8.2], [l - 4.6, W / 2, HT + 8.2], 0.3, 0.014); }
  // bote salvavidas colgado
  caja([2.0, 0.7, 0.45], [-l + 2.6, 0.6, HT + 1.1], blanco); caja([2.1, 0.75, 0.08], [-l + 2.6, 0.6, HT + 1.35], rojo);
  for (const dx of [-0.8, 0.8]) caja([0.06, 0.06, 1.1], [-l + 2.6 + dx, 0.25, HT + 1.1], negro);
  const sv = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 10, 22).rotateX(Math.PI / 2), toon([0.95, 0.42, 0.16], 0.75)); sv.position.set(xf1 - 1.6, -0.08, HT - 0.75); sv.castShadow = true; g.add(sv);
  en(padre);
  const humo = Array.from({ length: 6 }, (_, i) => ({ s: figura(bolaTex, [0.55, 0.55, 0.58], padre), f: i / 6 }));
  const b = { g, HT, len, W, z: 0, X, Y, chimenea: [X + 0.2, Y + W / 2, HT + 5.0] };
  b.poner = (z, t) => { b.z = z; g.position.z = z + 0.03 * Math.sin(t * 1.3 + X); };
  b.humear = t => humo.forEach(({ s, f }) => { const u = (t * 0.35 + f) % 1;
    ver(s, true, b.chimenea[0] - 1.4 * u, b.chimenea[1] + 0.5 * u, b.chimenea[2] + b.z + 2.6 * u, 0.6 + 1.3 * u, 0.6 + 1.3 * u, 0.85 * (1 - u)); });
  return b;
}
const bolardo = (x, y, padre) => { cil(0.16, 0.45, [x, y, 0.22], negro, 12, padre); cil(0.24, 0.07, [x, y, 0.47], negro, 12, padre); };
/** Rayitas de espuma que se corren sobre el agua. */
function olas(padre, x0, x1, y0, y1, n) { return Array.from({ length: n }, () => { const m = caja([entre(0.6, 1.6), 0.18, 0.03], [0, 0, WZ + 0.06], espumaM, [0, 0, 0], padre); m.castShadow = false;
  return { m, x: entre(x0, x1), y: entre(y0, y1), v: entre(0.15, 0.4), x0, x1 }; }); }
const moverOlas = (lista, t) => lista.forEach(o => { const w = o.x1 - o.x0; o.m.position.set(o.x0 + ((o.x - o.x0 + o.v * t) % w + w) % w, o.y, WZ + 0.06 + 0.02 * Math.sin(t * 2 + o.y)); });

// ============================== MUELLE (0) ==============================
const gM = decor(XM);
caja([80, 18, 0.6], [XM + 5, QE - 9, -0.3], adoquin);                                      // el muelle
const cordon = caja([80, 0.5, 0.24], [XM + 5, QE - 0.2, 0.12], toon([0.58, 0.56, 0.53], 0.75));            // cordón de piedra
const paredon = caja([80, 0.6, 1.6], [XM + 5, QE - 0.25, -0.7], piedra);                                     // paredón hasta el agua
caja([300, 420, 0.1], [XM, QE + 210, WZ - 0.05], agua);
const olasM = olas(gM, -25, 35, QE + 0.6, 60, 70);
// la costa de enfrente: lomas, faro, ciudad y veleros lejanos
for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), toon(de([[0.45, 0.62, 0.38], [0.38, 0.56, 0.34], [0.52, 0.66, 0.42]]), 0.8));
  m.scale.set(entre(18, 28), 10, entre(6, 11)); m.position.set(-90 + i * 24, 170 + entre(0, 15), 0); gM.add(m); }
for (let i = 0; i < 22; i++) { const h = entre(4, 11); caja([entre(3, 6), 3, h], [-40 + i * 4.4, 158 + entre(-3, 3), h / 2], toon(de([[0.82, 0.72, 0.62], [0.72, 0.62, 0.56], [0.86, 0.80, 0.70], [0.62, 0.30, 0.22]]), 0.8)); }
{ const fx0 = -16, fy0 = 110; for (let i = 0; i < 6; i++) cil(1.6 - i * 0.12, 2.6, [fx0, fy0, 1.3 + i * 2.6], i % 2 ? rojo : blanco, 18); cil(1.1, 1.6, [fx0, fy0, 16.6], plano([1.0, 0.92, 0.6]), 14); caja([2.6, 2.6, 0.3], [fx0, fy0, 17.6], negro); }
function velero(x, y, s, padre) { const g = new THREE.Group(); g.position.set(x, y, WZ); g.scale.setScalar(s); padre.add(g);
  caja([6, 1.6, 1.4], [0, 0, 0.5], toon([0.30, 0.20, 0.13], 0.7), [0, 0, 0], g); caja([6.2, 1.7, 0.2], [0, 0, 1.25], blanco, [0, 0, 0], g);
  for (const mx of [-1.2, 1.4]) { cil(0.08, 6.5, [mx, 0, 4.4], mastil, 8, g); const sh = new THREE.Shape(); sh.moveTo(0, 1.6); sh.lineTo(2.2, 1.7); sh.lineTo(0, 6.6); sh.closePath();
    const v = new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateX(Math.PI / 2), crema); v.position.set(mx + 0.1, -0.05, 0); g.add(v); }
  return g; }
velero(-6, 70, 1.2, gM); velero(26, 85, 1.0, gM); velero(42, 60, 1.1, gM);
// barco 1 (viejo, de madera) y barco 2
const B1 = barco(gM, { X: XM, len: 14, casco: [0.32, 0.21, 0.13], franja: [0.92, 0.86, 0.70], viejo: true, nombre: 'MARY ANN', semilla: 3 });
const B2 = barco(gM, { X: XM + 19.5, len: 14, casco: [0.14, 0.15, 0.18], franja: [0.90, 0.88, 0.82], casilla: [0.92, 0.86, 0.72], banda: [0.95, 0.75, 0.15], nombre: 'NORTHUMBRIA', semilla: 8 });
for (const [x, y, z] of [[3.6, 0.9, 0], [4.3, 0.9, 0], [3.95, 0.9, 0.66]]) { const cc = cajon(B1.g, 0.66, de(cajonM)); cc.position.set(x, y, B1.HT + z); }
const PILA1 = [[-6.0, 1.0, 0], [-5.35, 1.0, 0], [-5.68, 1.0, 0.66]];
const pila1 = [0, 1, 2].map(i => { const cc = cajon(B1.g, 0.66, cajonM[i]); cc.visible = false; return cc; });
const PILA2 = [[-4.2, 0.9, 0], [-3.5, 0.9, 0], [-3.85, 0.9, 0.66], [3.4, 0.9, 0], [4.1, 0.9, 0]];
const pila2 = PILA2.map((_, i) => { const cc = cajon(B2.g, 0.66, cajonM[i % 3]); cc.visible = false; return cc; });
// marcas: la del barco 1 (la que pinta el diputado), la del barco 2 (la trampa, después corrida) y su escalerita
const M1 = marca(B1.g, 0.85); M1.m.position.set(-2.2, -0.03, 0.85);
const M2 = marca(B2.g, 0.85); const M2X = -0.75;
const ESC2 = escalerita(B2.g, 0.95); ESC2.position.set(M2X + 0.95, -0.035, 0.62); ESC2.renderOrder = 3; ESC2.material.depthWrite = false;
// amarras y bolardos
for (const x of [-7.4, 6.0, 13.6, 25.4]) bolardo(XM + x, QE - 0.7, gM);
for (const [x, b, lx] of [[-7.4, B1, -6.6], [6.0, B1, 5.4], [13.6, B2, -5.6], [25.4, B2, 5.2]]) { en(b.g); cable([lx, -0.05, b.HT - 0.3], [XM + x - b.X, QE - 0.7 - b.Y, 0.45], 0.5, 0.03, liso([0.55, 0.45, 0.30], 0.8)); en(gM); }
for (const b of [B1, B2]) caja([b.len - 3, 0.12, 0.03], [b.X - 1.0, HY - 0.08, WZ + 0.04], espumaM);
// la grúa de madera
const GX = XM - 8.0, GY = 0.6, GZ = 5.4, GL = 4.8;
caja([1.4, 1.4, 0.4], [GX, GY, 0.2], maderaOsc); caja([0.45, 0.45, GZ], [GX, GY, GZ / 2], madera);
for (const s of [-1, 1]) caja([0.08, 0.1, 2.6], [GX + s * 0.45, GY - 0.25, 1.4], madera, [0, rad(s * 18), 0]);
cil(0.22, 0.7, [GX + 0.45, GY - 0.3, 1.0], metal, 12).rotation.y = Math.PI / 2;
const brazo = new THREE.Group(); brazo.position.set(GX, GY, GZ); gM.add(brazo);
caja([GL + 0.3, 0.28, 0.28], [GL / 2, 0, 0.2], toon([0.85, 0.62, 0.22], 0.7), [0, rad(-5), 0], brazo); caja([0.8, 0.55, 0.55], [-0.45, 0, -0.1], maderaOsc, [0, 0, 0], brazo);
const sogaG = palo(0.02, negro, gM), cajonG = cajon(gM, 0.66, cajonM[1]);
const ganchoG = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 12, Math.PI * 1.4), metal); gM.add(ganchoG);
// pila de cajones, barriles y bolsas sobre el muelle
for (const [x, y, z] of [[-12.4, -1.2, 0], [-11.7, -1.4, 0], [-12.05, -1.3, 0.66]]) { const cc = cajon(gM, 0.66, de(cajonM)); cc.position.set(XM + x, y, z); }
R.poner('Barrel_01', [XM - 7.6, -0.4, 0], 0.3); R.poner('Barrel_01', [XM - 9.4, 1.0, 0], 1.4); R.poner('wooden_bucket_01', [XM - 1.0, 2.6, 0], 0.4);
R.poner('hand_truck', [XM + 12.6, 0.2, 0], rad(-30)); R.poner('Barrel_01', [XM + 11.6, 0.4, 0], 0.6); R.poner('wooden_crate_02', [XM + 11.8, 1.9, 0], 0.3);
R.poner('Barrel_01', [XM + 14.6, 1.8, 0], 0.9); R.poner('wooden_crate_01', [XM + 22.8, 2.0, 0], 0.2); R.poner('Barrel_01', [XM + 23.6, 1.2, 0], 2.0);
for (const [x, y] of [[-9.6, 2.4], [24.4, 2.4]]) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.45, 4, 10).rotateZ(Math.PI / 2), crema); s.position.set(XM + x, y, 0.24); s.castShadow = true; gM.add(s); }
{ const rc = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 8, 20), cuerda); rc.position.set(XM + 1.2, 2.75, 0.12); rc.castShadow = true; gM.add(rc); }
for (const x of [-10.5, 9.8, 21.0]) { cil(0.06, 3.6, [XM + x, 0.4, 1.8], negro, 8); caja([0.34, 0.34, 0.5], [XM + x, 0.4, 3.8], liso([1, 0.92, 0.7], 0.4, [1, 0.85, 0.5], 0.6)); caja([0.44, 0.44, 0.08], [XM + x, 0.4, 4.1], negro); }
// el cofre SEGURO
const CHX = XM + 0.5, CHY = 1.9;
const cofre = new THREE.Group(); cofre.position.set(CHX, CHY, 0); gM.add(cofre);
caja([0.9, 0.6, 0.55], [0, 0, 0.28], toon([0.45, 0.26, 0.12], 0.7), [0, 0, 0], cofre); for (const dx of [-0.36, 0.36]) caja([0.07, 0.62, 0.57], [dx, 0, 0.28], oro, [0, 0, 0], cofre);
caja([0.6, 0.02, 0.2], [0, -0.31, 0.3], toon([1, 0.86, 0.25], 0.7), [0, 0, 0], cofre); rotulo('SEGURO', 0.1, '#3a2108', 0, -0.325, 0.3, 0.52, 'cartel', cofre);
const tapa = new THREE.Group(); tapa.position.set(0, 0.3, 0.55); cofre.add(tapa); caja([0.92, 0.62, 0.14], [0, -0.31, 0.07], toon([0.52, 0.30, 0.14], 0.7), [0, 0, 0], tapa);
const monedas = Array.from({ length: 10 }, () => { const m = cil(0.07, 0.02, [0, 0, 0], oro, 14, gM); m.visible = false; return m; });
const bolsa = new THREE.Group(); gM.add(bolsa);
{ const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), toon([0.80, 0.62, 0.36], 0.75)); b.scale.z = 0.9; b.castShadow = true; bolsa.add(b);
  cil(0.06, 0.12, [0, 0, 0.24], toon([0.80, 0.62, 0.36], 0.75), 10, bolsa); rotulo('$', 0.2, '#3a2108', 0, -0.245, 0, 0.3, 'cartel', bolsa); }
const brillos = Array.from({ length: 6 }, () => figura(chispaTex, [1, 1, 1], gM));
// la planchada (tabla que va del muelle a la borda) y el carro de la policía
const plancha = new THREE.Mesh(new THREE.BoxGeometry(1, 0.7, 0.08), madera); plancha.castShadow = true; gM.add(plancha);
const PL0 = V(XM + 2.6, QE - 0.45, 0.24);
const carro = new THREE.Group(); carro.position.set(XM + 6.9, 1.0, 0); gM.add(carro);
caja([2.0, 1.2, 1.5], [0, 0, 1.25], toon([0.14, 0.18, 0.32], 0.7), [0, 0, 0], carro); caja([2.2, 1.4, 0.12], [0, 0, 2.05], negro, [0, 0, 0], carro);
caja([0.8, 0.02, 0.55], [-0.3, -0.61, 1.45], negro, [0, 0, 0], carro); for (let i = 0; i < 5; i++) caja([0.04, 0.03, 0.55], [-0.62 + i * 0.16, -0.625, 1.45], gris, [0, 0, 0], carro);
caja([0.9, 0.02, 0.24], [0.1, -0.615, 0.85], toon([0.95, 0.92, 0.80], 0.8), [0, 0, 0], carro); rotulo('POLICÍA', 0.12, '#14182e', 0.1, -0.63, 0.85, 0.8, 'cartel', carro);
for (const dx of [-0.65, 0.65]) { const w = cil(0.42, 0.1, [dx, -0.62, 0.42], maderaOsc, 16, carro); w.rotation.x = Math.PI / 2; const h = cil(0.1, 0.12, [dx, -0.64, 0.42], negro, 10, carro); h.rotation.x = Math.PI / 2; }
caja([1.8, 0.06, 0.06], [1.9, -0.3, 0.6], madera, [0, 0, rad(4)], carro);
// el barco lejano que se hunde (en el hueco de mar abierto)
const lejos = new THREE.Group(); lejos.position.set(XM + 10.4, 32, WZ); lejos.scale.setScalar(1.6); gM.add(lejos); en(lejos);
caja([7, 2, 2.4], [0, 0, 0.6], toon([0.32, 0.21, 0.13], 0.7)); caja([7.2, 2.1, 0.25], [0, 0, 1.9], blanco); caja([2.4, 1.4, 1.2], [0.3, 0, 2.6], crema);
cil(0.3, 1.8, [0.2, 0, 3.8], negro, 12); for (const mx of [-2.2, 2.2]) cil(0.07, 4.5, [mx, 0, 3.6], mastil, 8);
en(gM);
const burbujas = Array.from({ length: 8 }, () => figura(bolaTex, [0.85, 0.95, 1.0], gM));
gM.add(R.suelo([XM - 13, -6, XM + 30, QE - 0.5], { hojas: 0.15, papeles: 0.05, piedras: 1.2, colores: [[0.55, 0.42, 0.25], [0.45, 0.35, 0.22]] }));
en(null);

// ============================== PARLAMENTO (100) ==============================
const gP = decor(XP); const FP = 6.0;
caja([9, 10, 0.2], [XP, 1.0, -0.1], toon([0.20, 0.40, 0.27], 0.8));                          // alfombra verde
I.cuarto(XP, 8.4, FP, 4.8, panelM([0.62, 0.42, 0.26]), plano([0.80, 0.70, 0.55], false));
for (let x = -4.0; x <= 4.05; x += 1.0) caja([0.16, 0.16, 4.8], [XP + x, FP - 0.08, 2.4], maderaOsc);                         // pilastras
caja([8.4, 0.2, 0.2], [XP, FP - 0.1, 2.9], maderaOsc); caja([8.4, 0.25, 0.3], [XP, FP - 0.12, 4.6], maderaOsc);
for (const wx of [-2.5, -0.5, 1.5]) { I.ventanaY(XP + wx, FP - 0.01, 3.75, 0.75, 1.3);
  const arco = new THREE.Mesh(new THREE.CircleGeometry(0.375, 20, 0, Math.PI).rotateX(Math.PI / 2), vidrio); arco.position.set(XP + wx, FP - 0.05, 4.4); gP.add(arco); }
// gradas: dos filas de bancas de cuero verde
caja([5.0, 0.14, 1.0], [XP - 0.9, 3.3, 0.5], verde); caja([5.1, 0.2, 0.1], [XP - 0.9, 3.3, 1.02], maderaOsc);
for (let x = -3.2; x <= 1.4; x += 0.6) for (const z of [0.3, 0.7]) { const b = cil(0.025, 0.02, [XP + x, 3.22, z], bronce, 6); b.rotation.x = Math.PI / 2; }
caja([5.0, 1.6, 0.55], [XP - 0.9, 4.95, 0.275], madera);
caja([5.0, 0.14, 1.0], [XP - 0.9, 4.2, 1.05], verde); caja([5.1, 0.2, 0.1], [XP - 0.9, 4.2, 1.57], maderaOsc);
caja([5.0, 0.5, 1.2], [XP - 0.9, FP - 0.3, 1.15], verdeC);                                                         // respaldo de la fila de atrás
// el sillón del presidente con dosel, a la derecha
caja([1.6, 1.6, 0.6], [XP + 2.6, 4.9, 0.3], maderaOsc); caja([1.2, 0.3, 3.4], [XP + 2.6, 5.55, 2.3], madera); caja([1.6, 1.0, 0.25], [XP + 2.6, 5.1, 4.0], maderaOsc);
caja([1.05, 0.2, 1.4], [XP + 2.6, 5.42, 1.6], verde); caja([1.2, 0.04, 0.3], [XP + 2.6, 5.08, 3.8], oro);
rotulo('PRESIDENCIA', 0.09, '#3a2108', XP + 2.6, 5.05, 3.8, 1.1);
// la mesa con la LEY y la maza
caja([1.6, 0.9, 0.82], [XP - 0.1, 2.3, 0.41], madera); caja([1.7, 1.0, 0.05], [XP - 0.1, 2.3, 0.84], verde);
{ const m = cil(0.04, 1.1, [XP - 0.35, 2.4, 0.9], oro, 10); m.rotation.y = Math.PI / 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), oro); b.position.set(XP + 0.2, 2.4, 0.9); gP.add(b); }
const leyP = new THREE.Group(); leyP.position.set(XP - 0.1, 2.05, 0.95); gP.add(leyP);
panel(0.62, 0.42, [0, 0, 0.2], (g, W, H) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3a2a1a'; g.lineWidth = 8; g.strokeRect(5, 5, W - 10, H - 10);
  g.fillStyle = '#3a2a1a'; g.font = '700 70px Cartel'; g.textAlign = 'center'; g.fillText('LEY', W / 2, 84); g.lineWidth = 12; g.beginPath(); g.arc(W / 2, H * 0.62, H * 0.17, 0, 7); g.stroke(); g.fillRect(W * 0.28, H * 0.62 - 6, W * 0.44, 12); }, leyP);
leyP.rotation.x = rad(-20);
const cruzLey = figura(cruzTex, [1, 1, 1], gP);
for (const x of [-3.6, 3.6]) gP.add(R.cuadro([XP + x, FP - 0.03, 2.2], 0.55, 0.75));
I.luces(gP, XP, 1.8, 3.9, 16, FP);
for (const x of [-1.5, 1.5]) { cil(0.02, 0.8, [XP + x, 2.6, 4.4], negro, 6); cil(0.4, 0.08, [XP + x, 2.6, 4.0], bronce, 16); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2;
  cil(0.04, 0.12, [XP + x + Math.cos(a) * 0.36, 2.6 + Math.sin(a) * 0.36, 4.1], liso([1, 0.95, 0.8], 0.3, [1, 0.9, 0.6], 2.0), 6); } }
const papeles = Array.from({ length: 9 }, (_, i) => ({ m: caja([0.2, 0.01, 0.26], [0, 0, 0], plano([0.98, 0.96, 0.9])), a: i * 0.7, v: entre(0.8, 1.4) }));
const tarro = new THREE.Group(); gP.add(tarro); cil(0.11, 0.18, [0, 0, 0], toon([0.82, 0.84, 0.86], 0.7), 14, tarro); cil(0.112, 0.06, [0, 0, 0.08], blanco, 14, tarro);
en(null);

// ============================== CUARTO del diputado (160) ==============================
const gD = decor(XD); const FD = 5.5;
caja([8, 10, 0.2], [XD, 1, -0.1], tablas);
I.cuarto(XD, 7.4, FD, 3.9, pintada([0.86, 0.80, 0.62]), plano([0.80, 0.74, 0.62], false));
I.franja(XD, 7.4, FD, 1.1, panelM([0.55, 0.36, 0.22]));
panel(1.3, 1.3, [XD + 1.5, FD - 0.05, 2.5], (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141c38'); gr.addColorStop(1, '#3a4670'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(W * 0.68, H * 0.3, 30, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 18; i++) g.fillRect((i * 53) % W, (i * 31) % (H * 0.6), 4, 4);
  g.fillStyle = '#0e1326'; for (const [x, w, h] of [[0, 40, 80], [36, 50, 120], [80, 34, 70], [110, 60, 140], [166, 50, 90], [210, 46, 110]]) g.fillRect(x * W / 256, H - h * H / 256, w * W / 256, h * H / 256); }, gD);
I.ventanaY(XD + 1.5, FD - 0.01, 2.5, 1.3, 1.3);
I.contra('wooden_bookshelf_worn', XD - 0.4, FD);
R.poner('wall_clock', [XD + 2.9, FD - 0.05, 2.9], 0, { centro: true });
caja([1.0, 0.05, 0.7], [XD - 1.95, FD - 0.03, 2.6], liso([0.30, 0.18, 0.08], 0.6));
panel(0.9, 0.6, [XD - 1.95, FD - 0.06, 2.6], (g, W, H) => { g.fillStyle = '#bfe0f0'; g.fillRect(0, 0, W, H); g.fillStyle = '#3f8fc6'; g.fillRect(0, H * 0.62, W, H); g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(W * 0.2, H * 0.62); g.lineTo(W * 0.8, H * 0.62); g.lineTo(W * 0.72, H * 0.78); g.lineTo(W * 0.28, H * 0.78); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(W * 0.5, H * 0.15); g.lineTo(W * 0.5, H * 0.58); g.lineTo(W * 0.72, H * 0.58); g.fill(); }, gD);
const bolsaC = (x, y, s = 1, r = 0) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.z = r; gD.add(g);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 16, 12), toon([0.46, 0.36, 0.22], 0.7)); b.scale.set(1, 0.8, 1.25); b.position.z = 0.5 * s; b.castShadow = b.receiveShadow = true; g.add(b);
  for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 * s), negro); l.position.set((i - 2) * 0.12 * s, 0, 1.0 * s); g.add(l); } return g; };
for (const [x, y, s, r] of [[-3.0, 4.4, 1.1, 0], [-2.2, 4.7, 1.0, 0.4], [-2.7, 3.6, 0.95, -0.3], [-3.1, 2.7, 0.9, 0.2], [2.9, 4.4, 1.0, 0], [2.6, 3.4, 0.9, 0.5]]) bolsaC(XD + x, y, s, r);
caja([0.9, 0.04, 0.3], [XD - 2.6, 3.15, 0.75], toon([0.96, 0.94, 0.86], 0.8)); rotulo('CARBÓN', 0.14, '#1e1428', XD - 2.6, 3.12, 0.75, 0.8);
for (let i = 0; i < 26; i++) { const l = new THREE.Mesh(new THREE.DodecahedronGeometry(entre(0.04, 0.08)), negro); l.position.set(XD + entre(-3.4, -1.6), entre(1.4, 3.4), 0.04); l.castShadow = true; gD.add(l); }
{ caja([0.5, 0.5, 0.9], [XD + 2.3, 2.4, 0.45], maderaOsc); caja([0.7, 0.4, 0.04], [XD + 2.3, 2.4, 0.92], metal); const pala = palo(0.025, madera, gD); pala.set(V(XD - 1.7, 2.9, 0.05), V(XD - 1.5, 3.3, 1.1)); }
const hD = I.mesa(XD, 3.7, 1.8, 0.85, 0.85, liso([0.35, 0.20, 0.10], 0.6));
cil(0.05, 0.25, [XD + 0.65, 3.6, hD + 0.125], blanco, 12); const llama = figura(llamaTex, [1.2, 1.1, 1.0], gD);
const halo = figura(bolaTex, [1.4, 0.9, 0.4], gD);
const hojasD = Array.from({ length: 8 }, (_, i) => caja([0.34, 0.24, 0.01], [XD - 0.35 + (i % 4) * 0.02, 3.55, hD + 0.006 + i * 0.012], plano([0.98, 0.96, 0.9])));
const libroFrente = new THREE.Group(); gD.add(libroFrente);
caja([0.55, 0.12, 0.75], [0, 0, 0], toon([0.20, 0.42, 0.28], 0.75), [0, 0, 0], libroFrente);
panel(0.5, 0.7, [0, -0.065, 0], (g, W, H) => { g.fillStyle = '#2f6b48'; g.fillRect(0, 0, W, H); g.strokeStyle = '#ffd23a'; g.lineWidth = 8; g.strokeRect(12, 12, W - 24, H - 24);
  g.fillStyle = '#ffd23a'; g.font = '700 40px Cartel'; g.textAlign = 'center'; g.fillText('NUESTROS', W / 2, H * 0.22); g.fillText('MARINOS', W / 2, H * 0.32);
  g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.beginPath(); g.arc(W / 2, H * 0.62, W * 0.22, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.fillRect(W * 0.16, H * 0.62 - 7, W * 0.68, 14); }, libroFrente, { px: 320 });
const copias = Array.from({ length: 6 }, () => { const g = new THREE.Group(); gD.add(g); caja([0.42, 0.3, 0.1], [0, 0, 0.05], toon([0.20, 0.42, 0.28], 0.75), [0, 0, 0], g);
  caja([0.4, 0.28, 0.08], [0.015, 0, 0.05], blanco, [0, 0, 0], g); caja([0.42, 0.3, 0.012], [0, 0, 0.104], toon([0.20, 0.42, 0.28], 0.75), [0, 0, 0], g); return g; });
const pluma = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.32, 8).rotateX(Math.PI / 2), blanco); gD.add(pluma);
R.poner('wooden_bucket_01', [XD + 1.8, 1.4, 0], 0.4);
I.luces(gD, XD, 2.0, 3.3, 12, FD);
{ const l = new THREE.PointLight(0xffb060, 2.5, 4, 2); l.position.set(XD + 0.65, 3.4, hD + 0.6); gD.add(l); }
gD.add(R.suelo([XD - 3.4, -1, XD + 3.4, FD - 0.2], { hojas: 0, papeles: 0.15, piedras: 0.6 }));
en(null);

// ============================== CALLE (220) ==============================
const gS = decor(XS); const YF = 7.4;
caja([40, 16, 0.2], [XS, -0.6, -0.1], adoquin);
caja([40, 2.2, 0.3], [XS, YF - 1.1, 0.0], toon([0.70, 0.66, 0.60], 0.8)); caja([40, 0.18, 0.32], [XS, YF - 2.2, 0.01], toon([0.55, 0.53, 0.50], 0.75));
C.fachada({ yp: YF, cara: 0, u0: XS - 18, u1: XS + 18, mats: [ladrillo, ladrillo, pintada([0.95, 0.85, 0.70]), pintada([0.80, 0.86, 0.95])], alto: [10, 15], incendio: 0, propio: [[XS - 3.4, XS + 3.4]], z: 0.15 });
// planta baja propia: la imprenta "DIARIOS" con el afiche de la LEY y una puerta
caja([6.8, 0.1, 3.6], [XS, YF - 0.06, 1.95], panelM([0.30, 0.42, 0.32]));
caja([2.4, 0.06, 2.0], [XS - 1.8, YF - 0.12, 1.6], vidrio); caja([2.6, 0.12, 0.12], [XS - 1.8, YF - 0.15, 2.66], maderaOsc); caja([2.6, 0.3, 0.12], [XS - 1.8, YF - 0.25, 0.6], maderaOsc);
for (let i = 0; i < 6; i++) caja([0.3, 0.04, 0.4], [XS - 2.8 + i * 0.4, YF - 0.16, 1.1 + (i % 2) * 0.5], toon(de([[0.95, 0.93, 0.86], [0.85, 0.80, 0.65]]), 0.8));
caja([2.8, 0.1, 0.55], [XS - 0.6, YF - 0.12, 3.35], toon([0.95, 0.88, 0.62], 0.8)); rotulo('DIARIOS', 0.32, '#1e1428', XS - 0.6, YF - 0.18, 3.35, 2.5);
caja([1.1, 0.08, 2.4], [XS + 0.9, YF - 0.1, 1.35], maderaOsc); cil(0.04, 0.06, [XS + 1.3, YF - 0.16, 1.3], bronce, 8);
const AFX = XS + 2.6, AFZ = 1.75;
panel(1.3, 1.7, [AFX, YF - 0.13, AFZ], (g, W, H) => { g.fillStyle = '#fbf3dc'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(6, 6, W - 12, H - 12);
  g.fillStyle = '#1e1428'; g.font = '700 80px Cartel'; g.textAlign = 'center'; g.fillText('LEY', W / 2, 92); g.lineWidth = 16; g.beginPath(); g.arc(W / 2, H * 0.48, W * 0.24, 0, 7); g.stroke(); g.fillRect(W * 0.14, H * 0.48 - 8, W * 0.72, 16);
  g.fillStyle = '#8a8270'; for (let i = 0; i < 4; i++) g.fillRect(36, H * 0.72 + i * 22, W - 72, 9); }, gS);
const selloMarca = panel(1.25, 0.34, [AFX, YF - 0.16, AFZ - 0.5], (g, W, H) => { g.strokeStyle = '#d6302a'; g.lineWidth = 12; g.strokeRect(8, 8, W - 16, H - 16); g.fillStyle = '#d6302a'; g.font = '700 70px Cartel'; g.textAlign = 'center'; g.fillText('OBLIGATORIA', W / 2, H / 2 + 24); }, gS, { px: 160 });
selloMarca.rotation.y = 0.1;
const sello = new THREE.Group(); gS.add(sello);
caja([1.3, 0.3, 0.36], [0, 0, 0], madera, [0, 0, 0], sello); caja([1.32, 0.1, 0.36], [0, 0.18, 0], rojo, [0, 0, 0], sello);
{ const h = cil(0.08, 0.7, [0, -0.45, 0], maderaOsc, 10, sello); h.rotation.x = Math.PI / 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), rojo); b.position.set(0, -0.85, 0); sello.add(b); }
for (const x of [-3.9, 4.0]) { cil(0.06, 3.6, [XS + x, YF - 1.9, 1.95], negro, 8); caja([0.36, 0.36, 0.5], [XS + x, YF - 1.9, 3.95], liso([1, 0.92, 0.7], 0.4, [1, 0.85, 0.5], 0.6)); caja([0.46, 0.46, 0.08], [XS + x, YF - 1.9, 4.25], negro); }
R.poner('Barrel_01', [XS - 4.6, YF - 1.4, 0.15], 0.5); R.poner('wooden_crate_01', [XS + 4.8, YF - 1.5, 0.15], 0.3);
const carteles = Array.from({ length: 4 }, (_, i) => { const g = new THREE.Group(); gS.add(g); palo(0.025, madera, g).set(V(0, 0, -0.8), V(0, 0, 0));
  panel(0.62, 0.44, [0, -0.02, 0.2], (q, W, H) => { q.fillStyle = ['#ffffff', '#ffe27a', '#ffffff', '#cde9f7'][i]; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 9; q.strokeRect(5, 5, W - 10, H - 10);
    q.lineWidth = 12; q.beginPath(); q.arc(W / 2, H / 2, H * 0.27, 0, 7); q.stroke(); q.fillStyle = '#1e1428'; q.fillRect(W * 0.14, H / 2 - 6, W * 0.72, 12); }, g); return g; });
const papelitos = Array.from({ length: 10 }, (_, i) => figura(chispaTex, [[1, 0.85, 0.3], [1, 1, 1], [0.6, 0.85, 1]][i % 3], gS));
gS.add(R.suelo([XS - 6, -4, XS + 6, YF - 2.3], { hojas: 0.6, papeles: 0.12, piedras: 0.8 }));
C.listo();
en(null);

// ============================== COCINA (280) ==============================
const gK = decor(XK); const FK = 5.5;
I.baldosas(XK, 7.4, -3, FK, 0.55, [0.88, 0.86, 0.80], [0.74, 0.72, 0.66]); I.cuarto(XK, 7.4, FK, 3.7, pintada([1, 0.95, 0.75]), plano([0.94, 0.92, 0.86], false));
{ const fondoM = 0.62 * K, altoM = 0.9 * K, x0 = XK - 3.5, x1 = XK + 0.6;
  caja([x1 - x0, fondoM, altoM - 0.05], [(x0 + x1) / 2, FK - fondoM / 2, (altoM - 0.05) / 2], toon([0.92, 0.90, 0.84], 0.8));
  for (let x = x0 + 0.5; x < x1; x += 0.95) { caja([0.86, 0.02, altoM - 0.25], [x, FK - fondoM - 0.01, altoM / 2 - 0.02], toon([0.55, 0.70, 0.62], 0.75)); caja([0.16, 0.04, 0.03], [x, FK - fondoM - 0.03, altoM - 0.28], metal); }
  caja([x1 - x0 + 0.06, fondoM + 0.05, 0.06], [(x0 + x1) / 2, FK - fondoM / 2, altoM], liso([0.32, 0.30, 0.30], 0.25));
  caja([0.8, 0.6, 0.03], [XK - 2.6, FK - 0.42, altoM + 0.045], liso([0.05, 0.05, 0.05], 0.3));
  for (const [dx, dy] of [[-0.2, -0.13], [0.2, -0.13], [-0.2, 0.13], [0.2, 0.13]]) cil(0.09, 0.02, [XK - 2.6 + dx, FK - 0.42 + dy, altoM + 0.07], gris, 16);
  caja([0.8, 0.5, 0.02], [XK - 0.6, FK - 0.42, altoM + 0.035], metal); cil(0.025, 0.35, [XK - 0.6, FK - 0.12, altoM + 0.2], metal, 8);
  for (let x = x0; x < x1 - 0.01; x += 0.3) for (let z = altoM + 0.06; z < altoM + 0.85; z += 0.3) caja([0.29, 0.02, 0.29], [x + 0.15, FK - 0.01, z + 0.15], toon((Math.round(x / 0.3) + Math.round(z / 0.3)) % 2 ? [0.95, 0.95, 0.95] : [0.70, 0.84, 0.92], 0.6));
  caja([1.7, 0.4 * K, 0.75 * K], [XK - 2.7, FK - 0.2 * K, 2.75], toon([0.92, 0.90, 0.84], 0.8));
  I.ventanaY(XK - 0.6, FK - 0.01, 2.65, 1.4, 1.05);
  const hel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 2.25), toon([0.96, 0.96, 0.95], 0.7)); hel.position.set(XK + 1.65, FK - 0.45, 1.125); hel.castShadow = hel.receiveShadow = true; gK.add(hel);
  caja([0.95, 0.02, 0.015], [XK + 1.65, FK - 0.88, 1.55], gris); caja([0.04, 0.05, 0.5], [XK + 1.25, FK - 0.9, 1.85], metal);
  for (const [dx, z, c0] of [[0.1, 1.95, [0.95, 0.85, 0.3]], [0.3, 1.7, [0.9, 0.3, 0.3]], [-0.05, 1.25, [0.4, 0.7, 0.95]], [0.25, 1.05, [1, 1, 1]]]) caja([0.2, 0.01, 0.24], [XK + 1.65 + dx, FK - 0.885, z], toon(c0, 0.8));
  I.contra('potted_plant_02', XK + 2.9, FK); R.poner('wall_clock', [XK - 2.0, FK - 0.05, 2.9], 0, { centro: true }); }
const hK = I.mesa(XK + 0.2, 3.0, 1.5, 0.95, 0.9, liso([0.62, 0.42, 0.24], 0.6));
caja([1.6, 1.05, 0.01], [XK + 0.2, 3.0, hK + 0.006], toon([0.85, 0.30, 0.25], 0.85));
I.silla(XK + 1.3, 3.8, Math.PI);
// el balde con agua y el vaso con la raya
const BKX = XK + 0.4, BKY = 2.9, BZ = hK + 0.012, BR = 0.27, BH = 0.36, AZ = BZ + 0.28;
const balde = new THREE.Group(); balde.position.set(BKX, BKY, BZ); gK.add(balde);
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(BR, BR * 0.82, BH, 28, 1, true).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8f98a2, roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide }));
  b.position.z = BH / 2; b.castShadow = true; balde.add(b);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(BR, 0.018, 6, 30), negro); aro.position.z = BH; balde.add(aro);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(BR, 0.01, 6, 20, Math.PI).rotateX(Math.PI / 2), negro); asa.position.z = BH; asa.rotation.z = 0.5; balde.add(asa); }
const aguaB = new THREE.Mesh(new THREE.CircleGeometry(BR * 0.97, 28), new THREE.MeshStandardMaterial({ color: 0x4aa8e0, roughness: 0.2, transparent: true, opacity: 0.85 })); aguaB.position.z = 0.28; balde.add(aguaB);
const vaso = new THREE.Group(); balde.add(vaso);
{ const v = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.26, 24, 1, true).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }));
  v.position.z = 0.13; vaso.add(v);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.008, 6, 22), negro); r.position.z = 0.26; vaso.add(r);
  const raya = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.011, 6, 22), plano([0.9, 0.12, 0.1])); raya.position.z = 0.15; vaso.add(raya);
  const fondo = new THREE.Mesh(new THREE.CircleGeometry(0.095, 20), plano([0.85, 0.93, 0.98])); fondo.position.z = 0.003; vaso.add(fondo); }
const bolitas = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), toon([[0.9, 0.2, 0.15], [0.2, 0.45, 0.85], [0.25, 0.65, 0.3], [1, 0.8, 0.15], [0.6, 0.35, 0.8], [0.95, 0.5, 0.15]][i], 0.7)); m.castShadow = true; gK.add(m); return m; });
const frasco = new THREE.Group(); frasco.position.set(XK + 0.85, 3.05, hK + 0.012); gK.add(frasco);
{ const f = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 18).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.5 })); f.position.z = 0.11; frasco.add(f);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), toon([[0.9, 0.2, 0.15], [0.2, 0.45, 0.85], [0.25, 0.65, 0.3]][i % 3], 0.7)); m.position.set(((i % 3) - 1) * 0.05, ((i * 7) % 3 - 1) * 0.03, 0.04 + Math.floor(i / 3) * 0.05); frasco.add(m); } }
const salpic = Array.from({ length: 6 }, () => figura(bolaTex, [0.75, 0.9, 1.0], gK));
I.luces(gK, XK, 2.0, 3.4, 18, FK);
en(null);

// ============================== PUERTO HOY (340) ==============================
const gN = decor(XN);
caja([80, 18, 0.6], [XN + 5, QE - 9, -0.3], hormigon);
for (let x = -30; x < 40; x += 3) caja([1.6, 0.14, 0.01], [XN + x, 1.2, 0.005], toon([0.95, 0.78, 0.15], 0.8));
caja([80, 0.6, 0.24], [XN + 5, QE - 0.2, 0.12], toon([0.95, 0.78, 0.15], 0.75));
caja([80, 0.6, 1.6], [XN + 5, QE - 0.25, -0.7], hormigon);
for (let x = -30; x < 40; x += 2.2) { const d = cil(0.2, 0.3, [XN + x, QE + 0.08, -0.15], negro, 12); d.rotation.x = Math.PI / 2; }        // defensas de goma
caja([300, 420, 0.1], [XN, QE + 210, WZ - 0.05], agua);
const olasN = olas(gN, XN - 25, XN + 35, QE + 0.6, 60, 70);
const BN = barco(gN, { X: XN - 3.0, len: 18, W: 7, HT: 6.4, casco: [0.10, 0.16, 0.30], franja: [0.95, 0.95, 0.95], casilla: [0.97, 0.97, 0.97], chim: [0.95, 0.95, 0.95], banda: [0.80, 0.15, 0.10], palos: false, nombre: 'OCEAN STAR', semilla: 5 });
for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const col = de([[0.80, 0.15, 0.10], [0.15, 0.40, 0.75], [0.25, 0.60, 0.30], [0.95, 0.62, 0.12], [0.55, 0.55, 0.58]]);
  caja([2.4, 2.6, 1.15], [-7 + i * 2.6, 1.6, 7.0 + j * 1.2], toon(col, 0.7), [0, 0, 0], BN.g); for (let r = 0; r < 6; r++) caja([0.05, 0.03, 1.05], [-8 + i * 2.6 + r * 0.38, 0.28, 7.0 + j * 1.2], toon(col.map(v => v * 0.7), 0.7), [0, 0, 0], BN.g); }
const MN = marca(BN.g, 1.2); MN.m.position.set(2.0, -0.03, 1.3); MN.set(1);
const ESCN = escalerita(BN.g, 1.35); ESCN.position.set(3.35, -0.035, 1.05); ESCN.renderOrder = 3; ESCN.material.depthWrite = false;
for (const x of [-9, 3.5]) bolardo(XN + x, QE - 0.7, gN);
en(BN.g); for (const [x, lx] of [[-9, -7.5], [3.5, 3.2]]) cable([lx, -0.05, 6.0], [x + 3.0, QE - 0.7 - HY, 0.45], 0.9, 0.05, liso([0.85, 0.80, 0.70], 0.8)); en(gN);
caja([18, 0.12, 0.03], [XN - 3.5, HY - 0.08, WZ + 0.04], espumaM);
for (const [x, y, z, col] of [[3.0, 0.8, 0, [0.15, 0.40, 0.75]], [3.0, 0.8, 1.3, [0.80, 0.15, 0.10]], [-4.0, -0.6, 0, [0.95, 0.62, 0.12]]]) {
  caja([2.6, 1.1, 1.25], [XN + x, y, z + 0.63], toon(col, 0.7)); for (let r = 0; r < 7; r++) caja([0.05, 0.03, 1.15], [XN + x - 1.2 + r * 0.4, y - 0.56, z + 0.63], toon(col.map(v => v * 0.7), 0.7)); }
for (const s of [-1, 1]) caja([0.6, 0.6, 22], [XN + 18 + s * 3, 18, 11], rojo); caja([8, 0.8, 0.8], [XN + 18, 18, 21.5], rojo); caja([0.8, 30, 0.8], [XN + 18, 16, 20], rojo);
const FLAGS = [['#1d4fa8', '#ffffff', '#d6302a'], ['#ffffff', '#d6302a', '#ffffff'], ['#3a9a4a', '#ffffff', '#e8a020'], ['#e8c020', '#d6302a', '#e8c020'], ['#74b6e8', '#ffffff', '#74b6e8']];
const LEJX = [10.5, 16, 8.8, 22, 13.5];
const lejanos = [[34, 0.55], [52, 0.6], [70, 0.6], [80, 0.7], [95, 0.7]].map(([y, s], i) => {
  const g = new THREE.Group(); g.position.set(XN + LEJX[i], y, WZ); g.scale.setScalar(s); gN.add(g);
  caja([12, 3, 3.2], [0, 0, 1.2], toon(de([[0.15, 0.15, 0.2], [0.55, 0.12, 0.1], [0.1, 0.3, 0.5], [0.2, 0.35, 0.25]]), 0.7), [0, 0, 0], g);
  caja([12.2, 3.1, 0.3], [0, 0, 2.8], blanco, [0, 0, 0], g); caja([3, 2.6, 3], [-4, 0, 4.4], blanco, [0, 0, 0], g);
  for (let j = 0; j < 3; j++) caja([2.2, 2.6, 1.3], [-1 + j * 2.4, 0, 3.6], toon(de([[0.8, 0.15, 0.1], [0.15, 0.4, 0.75], [0.95, 0.6, 0.12]]), 0.7), [0, 0, 0], g);
  const mk = marca(g, 1.1); mk.m.position.set(2.5, -1.53, 1.3); mk.set(1);
  cil(0.06, 3, [-5.5, 0, 7.4], negro, 6, g); panel(1.6, 1.05, [-4.7, 0, 8.3], (q, W, H) => { FLAGS[i].forEach((col, j) => { q.fillStyle = col; q.fillRect(0, j * H / 3, W, H / 3 + 1); }); }, g);
  return g; });
gN.add(R.suelo([XN - 10, -6, XN + 12, QE - 0.5], { hojas: 0, papeles: 0.04, piedras: 0.8 }));
en(null);

// ============================== personajes ==============================
const pj = o => personaje({ manos: 'mano_clara', calzado: 'zapato', ...o });
const DIP = pj({ ropa: 'traje_marron', sombrero: 'pelo_marron', extras: ['barba_bigote'] });                 // el diputado
const O1 = pj({ ropa: 'traje', sombrero: 'galera', extras: ['bigote'] });                                     // los dueños de barcos
const O2 = pj({ ropa: 'traje', sombrero: 'galera', extras: ['barba_negra'] });
const O3 = pj({ ropa: 'traje', sombrero: 'galera', extras: ['barba_bigote_gris'] });
const MP4 = pj({ ropa: 'traje', sombrero: 'bombin', extras: ['bigote'] });
const MP5 = pj({ ropa: 'traje', sombrero: 'galera', extras: ['anteojos', 'bigote'] });
const MP6 = pj({ ropa: 'traje', sombrero: 'bombin', extras: ['barba_bigote_negra'] });
const SPK = pj({ ropa: 'traje', sombrero: 'pelo_gris', extras: ['barba_bigote_blanca'] });                   // el presidente de la cámara
const MAR = pj({ ropa: 'chaleco', sombrero: 'gorra_azul', extras: ['barba_negra'], manos: 'mano', calzado: 'bota' });   // el marinero
const POL = pj({ ropa: 'policia', sombrero: 'kepi', extras: ['bigote'], calzado: 'bota' });
const INS = pj({ ropa: 'capitan', sombrero: 'gorra_capitan', extras: ['bigote'] });                          // el inspector
const KID = pj({ ropa: 'remera', sombrero: 'pelo_marron', escala: 0.56 });
const G1 = pj({ ropa: 'blusa_falda', sombrero: 'panuelo_rojo' }), G2 = pj({ ropa: 'chaleco_marron', sombrero: 'boina', extras: ['bigote'], manos: 'mano' });
const G3 = pj({ ropa: 'vestido_delantal', sombrero: 'pelo_rodete_marron' }), G4 = pj({ ropa: 'chaleco', sombrero: 'canotier', extras: ['barba_bigote_roja'] });
const V1 = pj({ ropa: 'traje', sombrero: 'galera', extras: ['bigote_blanco'] }), V2 = pj({ ropa: 'traje', sombrero: 'galera', extras: ['barba_blanca'] }), V3 = pj({ ropa: 'traje', sombrero: 'galera', extras: ['barba_bigote_blanca'] });
const W1 = pj({ ropa: 'mameluco', sombrero: 'casco', manos: 'mano', calzado: 'bota' });
const TODOS = [DIP, O1, O2, O3, MP4, MP5, MP6, SPK, MAR, POL, INS, KID, G1, G2, G3, G4, V1, V2, V3, W1];
const CRUZA = [[[-0.27, 1.02], [-0.50, 0.78], [-0.12, 0.84]], [[0.27, 1.02], [0.50, 0.78], [0.12, 0.84]]];
const LEVANTA = [POSES.quieto[0], [[0.27, 1.02], [0.55, 1.4], [0.5, 1.95]]];
const PINTA = [POSES.quieto[0], [[0.27, 1.02], [0.62, 1.10], [0.92, 1.12]]];
const PINTA_ALTO = [POSES.quieto[0], [[0.27, 1.02], [0.60, 1.30], [0.82, 1.62]]];
const SOSTIENE = [[[-0.27, 1.02], [-0.55, 0.85], [-0.20, 0.95]], [[0.27, 1.02], [0.55, 0.85], [0.20, 0.95]]];
const FRENA = [POSES.quieto[0], [[0.27, 1.02], [0.64, 1.22], [0.78, 1.52]]];
const EMPUJA = [[[-0.27, 1.02], [-0.10, 0.95], [0.30, 1.05]], [[0.27, 1.02], [0.60, 1.0], [0.92, 1.02]]];
const TIRA_IZQ = [[[-0.27, 1.02], [-0.60, 1.0], [-0.92, 1.02]], [[0.27, 1.02], [0.10, 0.95], [-0.30, 1.05]]];
const PUNO = t => mezclar(LEVANTA, FRENA, 0.5 + 0.5 * Math.sin(t * 22));

// ---------- piezas sueltas que se mueven ----------
const pincel = palo(0.022, madera), cerdas = caja([0.12, 0.08, 0.1], [0, 0, 0], blanco);
const regla = new THREE.Group(); mundo.add(regla);
panel(0.16, 1.6, [0, 0, 0], (g, W, H) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428'; for (let i = 1; i < 32; i++) g.fillRect(0, i * H / 32 - 2, i % 4 ? W * 0.35 : W * 0.65, 4); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); }, regla, { px: 512 });
const tilde = figura(lienzo(128, 128, g => { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [w, col] of [[30, '#181420'], [16, '#3fbf55']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(24, 66); g.lineTo(52, 96); g.lineTo(106, 30); g.stroke(); } }));
const guino = figura(lienzo(128, 128, g => { g.font = '800 110px Montserrat'; g.textAlign = 'center'; g.lineWidth = 14; g.strokeStyle = '#181420'; g.strokeText('!', 64, 108); g.fillStyle = '#ffd23a'; g.fillText('!', 64, 108); }));

// ---------- cámara ----------
const MK1 = V(XM - 2.2, HY, 0.85);                                     // la marca del barco 1
const DX0 = XM - 3.35, DY0 = 2.45;                                     // el diputado pintando
const M2W = XM + 19.5 + M2X;                                           // x de la marca del barco 2
const alta = 2.4, justa = 0.55;                                       // la marca 2: donde la pinta el dueño, donde va por ley
k.shots([
  { t: 0, pos: [XM - 1.2, -2.6, 2.0], look: [XM - 2.6, HY, 1.35], des: 0.35 },
  { t: 2.6, pos: [XM - 2.5, -0.9, 1.9], look: [XM - 2.95, HY, 1.3], des: 0.45, glide: true },
  { t: T.guerra - 0.3, pos: [XM - 5.0, -4.4, 2.1], look: [XM - 5.1, HY, 1.45], des: 0.35, glide: true },
  { t: T.valian, pos: [XM + 0.1, -1.4, 1.95], look: [XM + 0.2, HY, 1.15], des: 0.45, glide: true },
  { t: T.hundidos + 0.2, pos: [XM - 0.2, -1.7, 1.9], look: [XM + 0.0, 2.6, 1.25], des: 0.8, glide: true },
  // parlamento: se ríen
  { t: c[2], pos: [XP - 0.5, -3.0, 2.2], look: [XP - 0.5, FP, 1.9], cut: true, des: 0.35 },
  { t: T.salva, pos: [XP - 0.1, -0.4, 2.1], look: [XP - 0.2, 3.7, 2.0], des: 0.5, glide: true },
  // muelle: barcos viejos, la grúa los carga, el cofre crece
  { t: c[3], pos: [XM + 0.3, -3.4, 2.2], look: [XM + 0.3, HY, 2.0], cut: true, des: 0.35 },
  { t: T.borde, pos: [XM - 5.2, -2.8, 2.5], look: [XM - 6.0, HY, 2.8], des: 0.35, glide: true },
  { t: T.aseg + 0.3, pos: [XM + 0.1, -1.7, 2.0], look: [XM + 0.2, 2.4, 1.3], des: 0.5, glide: true },
  // mar abierto: un barco se hunde lejos; el dueño cobra
  { t: c[4] + 0.5, pos: [XM + 9.4, -1.6, 2.0], look: [XM + 10.0, 30, 2.1], foco: 3.8, des: 0.35, glide: true },
  { t: c[5] - 0.3, pos: [XM + 9.3, -1.0, 2.0], look: [XM + 9.6, 20, 1.9], foco: 3.2, des: 0.35, glide: true },
  // la planchada: el marinero no sube; la policía se lo lleva
  { t: c[5] + 0.9, pos: [XM + 2.8, -2.3, 2.1], look: [XM + 2.9, HY, 1.6], des: 0.45, glide: true },
  { t: T.iban + 0.2, pos: [XM + 4.6, -2.6, 2.2], look: [XM + 4.8, HY, 1.6], des: 0.4, glide: true },
  // el cuarto del diputado
  { t: c[6], pos: [XD + 0.2, -2.6, 2.1], look: [XD, FD, 1.6], cut: true, des: 0.35 },
  { t: T.carbon + 0.2, pos: [XD - 1.6, -0.9, 1.9], look: [XD - 2.4, 4.4, 1.0], des: 0.5, glide: true },
  { t: T.libro + 0.1, pos: [XD + 0.1, 0.3, 1.95], look: [XD, 3.9, 1.5], des: 0.6, glide: true },
  // parlamento: le frenan la ley
  { t: c[7], pos: [XP - 0.6, -2.8, 2.2], look: [XP - 0.5, FP, 1.8], cut: true, des: 0.35 },
  { t: T.frenan + 0.05, pos: [XP - 0.15, 0.2, 1.75], look: [XP - 0.1, 2.3, 1.05], foco: 2.2, des: 1.0, glide: true },
  { t: T.cae + 0.15, pos: [XP + 1.2, -1.6, 2.3], look: [XP + 1.4, 4.8, 2.0], des: 0.4, glide: true },
  { t: T.villanos - 0.1, pos: [XP - 0.9, -0.4, 2.05], look: [XP - 1.2, 2.3, 1.9], des: 0.55, glide: true },
  { t: T.sacude + 0.3, pos: [XP + 1.6, -1.0, 2.3], look: [XP + 1.8, 4.2, 2.1], des: 0.45, glide: true },
  { t: T.presi + 0.5, pos: [XP + 1.9, 0.3, 2.4], look: [XP + 2.1, 4.6, 2.3], des: 0.6, glide: true },
  // la calle con la gente; el sello
  { t: c[9], pos: [XS + 0.3, -2.8, 2.1], look: [XS + 0.2, YF, 2.0], cut: true, des: 0.35 },
  { t: T.oblig - 0.2, pos: [XS + 2.3, 1.4, 2.1], look: [XS + 2.6, YF, 1.8], des: 0.55, glide: true },
  // muelle, barco 2: la trampa y el inspector
  { t: c[10], pos: [M2W - 1.3, -1.6, 2.3], look: [M2W - 1.1, HY, 2.2], cut: true, des: 0.4 },
  { t: T.quisiera, pos: [M2W - 0.9, -0.6, 2.4], look: [M2W - 0.5, HY, 2.3], des: 0.55, glide: true },
  { t: T.fijar, pos: [M2W - 1.2, -1.8, 2.0], look: [M2W - 1.0, HY, 1.5], des: 0.4, glide: true },
  { t: T.altura + 0.2, pos: [M2W - 0.6, -0.6, 1.8], look: [M2W - 0.55, HY, 1.0], des: 0.6, glide: true },
  // cocina: el vaso en el balde
  { t: c[12], pos: [XK + 0.1, -1.9, 2.0], look: [XK, FK, 1.3], cut: true, des: 0.4 },
  { t: T.balde + 0.3, pos: [BKX - 0.3, 1.1, 2.35], look: [BKX - 0.25, BKY, 1.25], foco: 2.2, des: 1.4, glide: true },
  { t: T.hunde, pos: [BKX - 0.2, 1.6, 2.2], look: [BKX - 0.15, BKY, 1.2], foco: 1.7, des: 1.8, glide: true },
  // muelle, barco 2: el agua tapa la raya; las rayas
  { t: c[13], pos: [M2W - 1.0, -2.0, 2.1], look: [M2W - 0.8, HY, 1.3], cut: true, des: 0.4 },
  { t: T.cargado + 0.1, pos: [M2W - 1.4, -0.6, 2.0], look: [M2W - 1.2, HY, 1.3], des: 0.5, glide: true },
  { t: T.varias, pos: [M2W + 0.5, 2.95, 0.85], look: [M2W + 0.55, HY, -0.45], foco: 1.5, des: 1.3, glide: true },
  { t: T.hundido, pos: [M2W + 0.6, 3.0, 0.75], look: [M2W + 0.6, HY, -0.55], foco: 1.4, des: 1.3, glide: true },
  // hoy: el barco moderno, la raya, barcos de todo el mundo, los dueños viejos
  { t: c[15], pos: [XN - 0.4, -3.6, 2.2], look: [XN - 0.4, HY, 2.9], cut: true, des: 0.35 },
  { t: T.hizo, pos: [XN - 0.4, 0.0, 1.7], look: [XN - 0.4, HY, 1.6], des: 0.6, glide: true },
  { t: T.mundo, pos: [XN + 8.6, -1.2, 2.2], look: [XN + 11.0, 40, 2.6], des: 0.35, glide: true },
  { t: c[16] + 0.6, pos: [XN + 5.6, -2.4, 2.0], look: [XN + 5.6, HY, 1.6], des: 0.4, glide: true },
  // vuelta al cuadro 0
  { t: LOOP, pos: [XM - 1.2, -2.6, 2.0], look: [XM - 2.6, HY, 1.35], cut: true, des: 0.35 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('UNA RAYA', 2.5, T.duenos0 - 0.1, 104);
grande('¡VILLANOS!', T.villanos - 0.05, T.sacude - 0.1, 104);
grande('LEY DE 1876', T.mil - 0.05, T.hizo + 0.6, 96);
tag({ text: 'Dueños de barcos', en: () => O2.punto(0, 1.95), off: [-150, -230], from: T.duenos0 + 0.1, to: c[1] - 0.1 });
tag({ text: 'Hundido = cobra el seguro', en: [CHX, CHY, 0.9], off: [0, -380], from: T.hundidos - 0.1, to: c[2] - 0.1 });
tag({ text: 'Asegurado de más', en: [CHX, CHY, 0.9], off: [0, -380], from: T.aseg + 0.15, to: c[4] - 0.05 });
tag({ text: 'Un diputado', en: () => DIP.punto(0, 1.95), off: [-170, -230], from: T.diput, to: T.carbon - 0.1 });
tag({ text: 'Su libro', en: () => libroFrente.getWorldPosition(new THREE.Vector3()), off: [0, -330], from: T.denuncia, to: c[7] - 0.1 });
tag({ text: 'El presidente', en: () => SPK.punto(0, 1.95), off: [-170, -230], from: T.anuncian, to: T.cae + 0.6 });
tag({ text: 'Inspector', en: () => INS.punto(0, 1.95), off: [-170, -230], from: T.fijar - 0.1, to: T.altura - 0.2 });
tag({ text: '¡No sale!', en: () => INS.punto(0, 1.95), off: [-160, -230], from: T.cargado, to: c[14] - 0.1 });
tag({ text: 'Agua dulce', en: [M2W + 0.95, HY, 0.9], off: [120, -420], from: T.dulce - 0.05, to: c[15] - 0.1 });
tag({ text: 'En todo el mundo', en: [XN + 11, 40, 3], off: [0, -420], from: T.mundo - 0.2, to: c[16] + 0.4 });

// ---------- sonidos ----------
const CARGA0 = 15.5, CICLO = 0.62;
sfx(0.05, 'tap', 0.3); sfx(T.guerra - 0.05, 'thud', 0.55); sfx(T.valian + 0.15, 'clang', 0.4);
sfx(T.rien, 'pop', 0.4); sfx(T.pintura, 'tap', 0.45);
for (let i = 0; i < 3; i++) sfx(CARGA0 + (i + 1) * CICLO, 'thud', 0.45);
sfx(T.hundian - 0.1, 'splash', 0.4); sfx(T.cobraba - 0.1, 'riser_to', 0.5); sfx(T.cobraba, 'clang', 0.5);
sfx(T.iban, 'thud', 0.45); sfx(T.escribe, 'tap', 0.35); sfx(T.libro, 'pop', 0.45);
sfx(T.muchos, 'puff', 0.35); sfx(T.frenan, 'thud', 0.5); sfx(T.villanos - 0.1, 'riser_to', 0.55); sfx(T.villanos, 'boom', 0.55); sfx(T.sacude, 'thud', 0.4);
sfx(T.gente, 'puff', 0.35); sfx(T.oblig - 0.1, 'riser_to', 0.5); sfx(T.oblig + 0.05, 'thud', 0.6);
sfx(T.trampa, 'tap', 0.4); sfx(T.altura, 'pop', 0.5);
for (let i = 0; i < 5; i++) sfx(T.vaso + 0.5 + i * 0.4, 'tap', 0.25); sfx(T.hunde, 'splash', 0.5);
sfx(T.tapa, 'roll', 0.35); sfx(T.cargado - 0.1, 'thud', 0.45); sfx(T.dulce, 'splash', 0.3);
sfx(T.mil - 0.1, 'riser_to', 0.5); sfx(T.mil, 'boom', 0.5); sfx(T.querian - 0.1, 'tap', 0.4);
k.destello(T.villanos, 0.35, '#fff1d0', 0.45); k.sacudir(T.villanos, 0.07, 0.5); k.sacudir(T.oblig + 0.05, 0.05, 0.35); k.sacudir(T.guerra, 0.05, 0.35);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
const w1 = new THREE.Vector3(), w2 = new THREE.Vector3();
/** El pincel va de la mano a la punta que está pintando la marca. */
function pinta(P, pose, mk, p, mx, mz, b) {
  const h = manoMundo(P, pose), [u, v] = mk.punta(p); w2.set(mx + u, HY - 0.04, mz + b.z + v);
  pincel.set(h, w2); cerdas.visible = true; cerdas.position.copy(w2); cerdas.position.y -= 0.03; }
// la grúa: tres cajones de la pila al barco 1
function grua(t) {
  const activo = t > CARGA0 && t < CARGA0 + CICLO * 3;
  const n = Math.min(2, Math.floor((t - CARGA0) / CICLO)), u = (t - CARGA0) / CICLO - n;
  const aA = rad(205), aB = Math.atan2(PILA1[0][1] + HY - GY, PILA1[0][0] - GX);
  const a = activo ? lerp(aA, aB, Math.min(1, u * 1.25)) : (t < CARGA0 ? aA : aB);
  brazo.rotation.z = a; const tipX = GX + GL * Math.cos(a), tipY = GY + GL * Math.sin(a);
  const tip = w1.set(tipX, tipY, GZ + 0.4);
  let cz, cx = tipX, cy = tipY;
  if (activo) { const d = PILA1[n], zD = B1.HT + B1.z + d[2];
    cz = u < 0.8 ? lerp(0.0, zD + 1.2, Math.sin(Math.min(1, u * 1.25) * Math.PI / 2)) : lerp(zD + 1.2, zD, (u - 0.8) / 0.2);
    if (u > 0.8) { cx = lerp(tipX, d[0], (u - 0.8) / 0.2); cy = lerp(tipY, d[1] + HY, (u - 0.8) / 0.2); } }
  else cz = t < CARGA0 ? 0.0 : GZ - 1.4;
  cajonG.visible = activo || t < CARGA0; cajonG.position.set(cx, cy, cz);
  sogaG.set(tip, w2.set(cx, cy, cz + (cajonG.visible ? 0.72 : 0.05))); ganchoG.position.set(cx, cy, cz + (cajonG.visible ? 0.78 : 0.1));
  const puestos = t < CARGA0 ? 0 : Math.min(3, Math.floor((t - CARGA0) / CICLO + 0.0001));
  pila1.forEach((cc, i) => { cc.visible = i < puestos && t < LOOP; cc.position.set(PILA1[i][0], PILA1[i][1], B1.HT + PILA1[i][2]); });
}

function muelle(t) {
  moverOlas(olasM, t);
  grua(t);
  cordon.visible = paredon.visible = !(t > c[14] - 0.05 && t < c[15]);      // en el primer plano de las rayas: que se vea el agua
  // el barco 1: se hunde con la carga (frase 3) y vuelve para el cuadro final
  const z1 = t >= LOOP ? 0 : -1.0 * clamp01((t - CARGA0 - 0.45) / (CICLO * 3));
  B1.poner(z1, t); B1.humear(t); B2.humear(t);
  // el barco 2: la carga lo hunde hasta tapar la raya; después, agua dulce
  let z2 = 0;
  if (t > c[13]) z2 = -1.45 * prog(t, T.tapa - 0.3, T.raya13 + 0.2);
  if (t > c[14] - 0.1) z2 = lerp(-1.45, -0.9, prog(t, c[14] - 0.1, c[14] + 0.6)) - 0.35 * prog(t, T.dulce, T.flota + 0.2);
  B2.poner(z2, t);
  pila2.forEach((cc, i) => { const k0 = popIn(t, c[13] + 0.15 + i * 0.28, c[14] + 0.3, 0.25); cc.visible = k0 > 0.01; cc.scale.setScalar(Math.max(k0, 0.001)); cc.position.set(PILA2[i][0], PILA2[i][1], B2.HT + PILA2[i][2]); });
  // marca 1 (la del diputado)
  const p1 = t < c[1] ? lerp(0.22, 1, prog(t, 0, 2.6)) : t < LOOP ? 1 : lerp(0, 1, prog(t, LOOP + 0.1, T.querian - 0.1));
  M1.set(p1);
  // marca 2: la pinta el dueño arriba; el inspector la corre abajo
  const m2z = t < T.altura - 0.4 ? alta : lerp(alta, justa, prog(t, T.altura - 0.4, T.altura + 0.2));
  M2.m.visible = t > c[10]; M2.m.position.set(M2X, -0.03, m2z);
  M2.set(t < c[10] ? 0 : prog(t, c[10] + 0.3, T.quisiera - 0.1));
  ESC2.visible = t > T.altura + 0.1;
  // la planchada (de la piedra a la borda)
  { const top = V(XM + 4.9, HY + 0.1, B1.HT + B1.z + 0.05); _d.copy(top).sub(PL0); const l = _d.length(); plancha.position.copy(PL0).addScaledVector(_d, 0.5); plancha.scale.set(l, 1, 1); plancha.quaternion.setFromUnitVectors(XUP, _d.normalize()); }
  // cofre, monedas, bolsa
  const t0c = t > c[3] ? T.aseg : T.valian;
  const crece = t > T.aseg && t < c[5] ? 1 + 0.5 * prog(t, T.aseg, T.aseg + 0.5) : 1;
  cofre.scale.setScalar(crece);
  const abre = (t > T.valian && t < c[2]) || (t > T.aseg && t < c[4] + 0.5); tapa.rotation.x = abre ? -rad(70) * prog(t, t0c, t0c + 0.25) : 0;
  monedas.forEach((m, i) => { const ti = t0c + 0.15 + i * 0.09, u = (t - ti) / 0.9; m.visible = abre && u > 0 && u < 1;
    if (m.visible) { const a = i * 2.3; m.position.set(CHX + Math.cos(a) * 0.5 * u, CHY - 0.2 + Math.sin(a) * 0.3 * u, 0.6 * crece + 2.2 * u - 2.6 * u * u + 0.3); m.rotation.x = t * 8 + i; } });
  // el barco lejano se hunde (frase 4)
  const hu = prog(t, T.hundian - 0.3, c[5] - 0.2); lejos.visible = t > c[3] + 3.5 && t < c[6];
  lejos.position.z = WZ - 3.8 * hu * hu; lejos.rotation.y = rad(16) * hu; lejos.rotation.z = rad(4) * hu;
  burbujas.forEach((m, i) => { const u = ((t - T.hundian) * 0.9 + i / 8) % 1; ver(m, hu > 0.3 && hu < 1 && t < c[5], XM + 10.4 + Math.sin(i * 2.1) * 3.0, 31, WZ + 0.6 * u, 0.5 + 0.6 * u, 0.5 + 0.6 * u, 0.9 * (1 - u)); });
  bolsa.visible = t > T.cobraba - 0.5 && t < c[5]; bolsa.position.set(XM + 8.92, 1.95, lerp(7, 1.75, prog(t, T.cobraba - 0.5, T.cobraba)));
  brillos.forEach((m, i) => { const u = (t - T.cobraba) / 0.8; ver(m, u > 0 && u < 1 && t < c[5], XM + 8.9 + Math.cos(i) * 0.6 * u, 1.9, 1.9 + Math.sin(i * 1.7) * 0.5 * u + 0.4 * u, 0.25 * (1 - u * 0.5)); });

  // ---- personajes ----
  if (t < c[2] || t >= LOOP) {                   // el diputado pinta; los dueños lo empujan
    const loop = t >= LOOP;
    const tD = loop ? T.duenos16 : T.duenos0, tG = loop ? T.querian : T.guerra;
    const pintando = t < tG;
    if (t < c[1] || loop) {
      const dx = -0.35 * prog(t, tG, tG + 0.25);
      DIP.posar(vivo({ x: DX0 + dx, y: DY0, cara: t > tG ? 'sorpresa' : 'serio', brazos: pintando ? PINTA : ENCOGE, alto: hop(t, tG, 0.12, 0.35), ladeo: t > tG ? -12 : 0 }, t, 0));
      if (pintando) pinta(DIP, PINTA, M1, p1, MK1.x, MK1.z, B1);
      const ps = [[O1, XM - 8.6, XM - 4.45, 2.2, 0, 1], [O2, XM - 9.8, XM - 5.75, 1.6, 0.12, 2], [O3, XM - 10.8, XM - 6.95, 2.9, 0.25, 3]];
      for (const [P, x0, x1, y, d, f] of ps) { if (t < tD - 0.6 + d) continue; const ca = camina(t, tD - 0.6 + d, tD + 0.5 + d, x0, x1, y);
        const choque = P === O1 && t > tG - 0.2; P.posar(vivo({ ...ca, cara: 'enojado', brazos: choque ? EMPUJA : (P === O2 ? 'senala' : CRUZA) }, t, f)); }
    } else {                                      // frase 1: el dueño del cofre
      DIP.posar(vivo({ x: DX0 - 0.35, y: DY0, cara: 'enojado', brazos: 'jarras' }, t, 0));
      O1.posar(vivo({ ...camina(t, c[1], c[1] + 1.2, XM - 4.45, CHX - 1.0, 2.3), cara: t > T.valian ? 'canchero' : 'enojado', brazos: t > T.valian ? ARRIBA : 'senala' }, t, 1));
      O2.posar(vivo({ x: XM - 5.75, y: 1.6, cara: 'enojado', brazos: CRUZA }, t, 2));
    }
  } else if (t < c[6]) {
    // frase 3: el dueño y el cofre; frase 4: el que cobra; frase 5: los presos
    if (t < c[4]) O1.posar(vivo({ x: CHX - 1.0, y: 2.3, cara: t > T.aseg ? 'feliz' : 'canchero', brazos: t > T.aseg ? ARRIBA : 'jarras', alto: hop(t, T.aseg + 0.1, 0.14, 0.35) }, t, 1));
    if (t > c[4] - 0.3 && t < c[5] + 0.6) { const cobra = t > T.cobraba;
      O2.posar(vivo({ x: XM + 8.6, y: 2.0, cara: cobra ? 'feliz' : (t > T.hundian ? 'canchero' : 'serio'), brazos: cobra ? SOSTIENE : (t > T.hundian ? 'senala' : CRUZA), alto: hop(t, T.cobraba + 0.05, 0.18, 0.4) }, t, 2)); }
    if (t > c[4]) {
      const llevado = t > T.iban, tl = prog(t, T.iban + 0.2, c[6] - 0.1);
      const mx = llevado ? lerp(XM + 3.4, XM + 5.4, tl) : XM + 3.4;
      MAR.posar(vivo({ x: mx, y: 2.3, cara: llevado ? 'triste' : 'enojado', brazos: llevado ? ENCOGE : CRUZA, ladeo: llevado ? 0 : 10 * Math.sin(t * 7) * (t > T.negaban ? 1 : 0) }, t, 4));
      O3.posar(vivo({ x: XM + 2.3, y: 2.1, cara: llevado ? 'canchero' : 'enojado', brazos: llevado ? 'jarras' : 'senala' }, t, 3));
      if (t > T.podrido - 0.6) {
        if (llevado) POL.posar(vivo({ x: mx + 0.85, y: 2.25, cara: 'serio', brazos: TIRA_IZQ }, t, 5));
        else POL.posar(vivo({ ...camina(t, T.podrido - 0.6, T.iban, XM + 6.4, XM + 4.25, 2.25), cara: 'serio' }, t, 5));
      }
    }
  } else if (t >= c[10] && t < c[15]) {
    if (t < c[11] - 0.2) {                       // barco 2: el dueño pinta la raya arriba de todo
      const guina = t > T.pintar + 0.2, tl = prog(t, c[10] + 0.3, T.quisiera - 0.1);
      O3.posar(vivo({ x: M2W - 1.15, y: 2.5, cara: guina ? 'canchero' : 'sonrisa', brazos: tl < 1 ? PINTA_ALTO : 'jarras', alto: tl < 1 ? 0 : hop(t, T.quisiera, 0.08, 0.3) }, t, 3));
      if (tl < 1) pinta(O3, PINTA_ALTO, M2, tl, M2W, alta, B2);
      ver(guino, guina, M2W - 0.75, 2.5, 3.05, 0.4);
    } else if (t < c[12]) {                       // el inspector mide con la regla y corre la raya
      const corre = t > T.altura - 0.4;
      INS.posar(vivo({ ...camina(t, c[11] - 0.2, c[11] + 0.7, M2W - 3.2, M2W - 1.0, 2.55), cara: t > T.altura ? 'feliz' : 'serio', brazos: corre ? PINTA : ACERCA }, t, 6));
      O3.posar(vivo({ x: M2W - 2.3, y: 2.0, cara: t > T.altura ? 'triste' : 'enojado', brazos: t > T.altura ? ENCOGE : CRUZA }, t, 3));
      if (corre) pinta(INS, PINTA, M2, 1, M2W, m2z, B2);
      ver(tilde, t > T.altura + 0.15, M2W + 0.6, HY - 0.3, justa + 0.9 + B2.z, 0.45);
      regla.visible = true; regla.position.set(M2W - 0.85, HY - 0.1, 1.2 + B2.z);
    } else if (t > c[13] - 0.05 && t < c[14]) {  // la carga tapa la raya: el inspector frena
      const frena = t > T.cargado - 0.2;
      INS.posar(vivo({ x: M2W - 1.3, y: 2.5, cara: frena ? 'enojado' : 'serio', brazos: frena ? FRENA : 'quieto', alto: hop(t, T.cargado - 0.2, 0.1, 0.3) }, t, 6));
      O1.posar(vivo({ x: M2W - 2.5, y: 1.9, cara: frena ? 'triste' : 'canchero', brazos: frena ? ENCOGE : 'jarras' }, t, 1));
    }
  }
}

function parlamento(t) {
  const rows = [[O1, XP - 2.4, 3.75, 0], [O2, XP - 1.2, 3.75, 0], [MP4, XP + 0.0, 3.75, 0], [O3, XP - 2.9, 4.85, 0.55], [MP5, XP - 1.75, 4.85, 0.55], [MP6, XP - 0.5, 4.85, 0.55]];
  cruzLey.visible = false; tarro.visible = false;
  if (t < c[3]) {                               // se ríen; uno levanta un tarro de pintura
    rows.forEach(([P, x, y, z], i) => { const tarroP = P === MP4 && t > T.pintura - 0.2;
      P.posar(vivo({ x, y, alto: z + Math.abs(Math.sin(t * 9 + i)) * 0.06, cara: t > T.rien - 0.1 ? 'feliz' : 'canchero', brazos: tarroP ? LEVANTA : (i % 2 ? ARRIBA : 'jarras'), ladeo: 9 * Math.sin(t * 8 + i) }, t, i));
      if (tarroP) { const h = manoMundo(P, LEVANTA); tarro.visible = true; tarro.position.set(h.x, h.y - 0.05, h.z + 0.08); tarro.rotation.y = 0.4 * Math.sin(t * 6); } });
    SPK.posar(vivo({ x: XP + 2.6, y: 4.95, alto: 0.6, cara: 'sonrisa', brazos: 'quieto' }, t, 7));
    leyP.scale.setScalar(1);
  } else {                                      // le frenan la ley; grita; el puño
    const levantan = t > T.muchos - 0.1 && t < c[8] + 0.4;
    rows.forEach(([P, x, y, z], i) => { const asustado = t > T.villanos;
      P.posar(vivo({ x, y, alto: z + hop(t, T.muchos + i * 0.05, 0.08, 0.3), cara: asustado ? 'sorpresa' : (levantan ? 'canchero' : 'serio'), brazos: asustado ? TAPA : (levantan ? LEVANTA : CRUZA) }, t, i)); });
    const cae = t > T.cae;
    SPK.posar(vivo({ x: XP + 2.6, y: 4.95, alto: 0.6 + hop(t, T.presi, 0.15, 0.35), cara: t > T.sacude ? 'sorpresa' : (t > T.anuncian ? 'serio' : 'neutro'), brazos: t > T.sacude ? TAPA : (t > T.anuncian && !cae ? habla(t) : 'quieto') }, t, 7));
    // el diputado: pide la ley, grita, va hasta el presidente y le sacude el puño
    if (t > T.sacude - 0.6) DIP.posar(vivo({ ...camina(t, T.sacude - 0.6, T.sacude, XP - 1.3, XP + 1.35, 2.9), cara: 'enojado', brazos: PUNO(t) }, t, 0));
    else { let br = SOSTIENE, cr = 'serio';
      if (t > T.frenan) { cr = 'triste'; br = ENCOGE; }
      if (t > T.grita - 0.1) { cr = 'enojado'; br = mezclar(POSES.quieto, ARRIBA, 0.6 + 0.4 * Math.sin(t * 10)); }
      DIP.posar(vivo({ x: XP - 1.3, y: 2.3, cara: cr, brazos: br, alto: hop(t, T.villanos, 0.2, 0.35), aplastar: settle(t, T.villanos + 0.3, 0.1) }, t, 0)); }
    leyP.scale.set(1, 1, Math.max(0.15, 1 - 0.85 * prog(t, T.frenan, T.frenan + 0.35)));
    ver(cruzLey, t > T.frenan + 0.1, XP - 0.1, 2.0, 1.25, 0.55 * popIn(t, T.frenan + 0.1, END + 9, 0.25));
  }
  papeles.forEach(({ m, a, v }, i) => { const u = (t - T.sacude - i * 0.05) / 1.6; m.visible = u > 0 && u < 1;
    if (m.visible) { m.position.set(XP + 1.9 + Math.cos(a) * 1.4 * u * v, 3.6 + Math.sin(a) * 0.4 * u, 1.5 + 2.4 * u - 2.0 * u * u); m.rotation.set(t * 5 + i, t * 3, t * 4 + i); } });
}

function cuarto(t) {
  const escribe = t > T.escribe - 0.2, levanta = t > T.denuncia - 0.15;
  const br = mezclar(ACERCA, SOSTIENE, escribe ? 0.4 + 0.3 * Math.sin(t * 14) : 0.3);
  DIP.posar(vivo({ x: XD - 0.25, y: 4.35, cara: levanta ? 'canchero' : (escribe ? 'serio' : 'normal'), brazos: levanta ? LEVANTA : br, alto: hop(t, T.denuncia - 0.1, 0.12, 0.35) }, t, 0));
  const h = manoMundo(DIP, levanta ? LEVANTA : br);
  pluma.visible = !levanta; pluma.position.set(h.x, h.y - 0.05, h.z + 0.08); pluma.rotation.set(0, 0.5, 0.3 * Math.sin(t * 14));
  const nh = Math.min(8, Math.floor(prog(t, c[6], T.libro) * 8));
  hojasD.forEach((m, i) => { m.visible = i < nh && t < T.libro; });
  const kl = popIn(t, T.libro - 0.05, END + 9, 0.3);
  libroFrente.visible = t > T.libro - 0.05; libroFrente.scale.setScalar(Math.max(kl, 0.001));
  if (levanta) { libroFrente.position.set(h.x, h.y - 0.1, h.z + 0.22); libroFrente.rotation.z = 0.15 * Math.sin(t * 5); }
  else { libroFrente.position.set(XD - 0.35, 3.45, hD + 0.38); libroFrente.rotation.z = 0; }
  copias.forEach((g, i) => { const kc = popIn(t, T.denuncia + 0.1 + i * 0.1, END + 9, 0.25); g.visible = kc > 0.01; g.scale.setScalar(Math.max(kc, 0.001));
    g.position.set(XD + 0.1 + (i % 3) * 0.02, 3.5 + (i % 2) * 0.03, hD + 0.012 + i * 0.105); g.rotation.z = (i % 3 - 1) * 0.08; });
  const fl = 1 + 0.12 * Math.sin(t * 17);
  ver(llama, true, XD + 0.65, 3.58, hD + 0.33 + 0.04 * fl, 0.09 * fl, 0.16 * fl);
  ver(halo, true, XD + 0.65, 3.55, hD + 0.33, 0.9, 0.9, 0.18);
}

function calle(t) {
  const ap = t > T.gente;
  [[G1, XS - 2.2, 4.4], [G2, XS - 1.1, 4.9], [G3, XS + 0.15, 4.5], [G4, XS + 1.3, 4.9]].forEach(([P, x, y], i) => { const b = mezclar(POSES.quieto, LEVANTA, 0.85 + 0.15 * Math.sin(t * 6 + i));
    P.posar(vivo({ x, y, cara: ap ? 'feliz' : 'sonrisa', brazos: b, alto: Math.abs(Math.sin(t * 7 + i * 1.3)) * 0.12 }, t, 10 + i));
    const h = manoMundo(P, b); carteles[i].position.set(h.x, h.y - 0.04, h.z + 0.75); carteles[i].rotation.y = 0.12 * Math.sin(t * 5 + i); });
  DIP.posar(vivo({ x: XS - 0.5, y: 2.5, cara: 'feliz', brazos: t > T.oblig ? ARRIBA : 'saludo', alto: hop(t, T.oblig + 0.1, 0.16, 0.35) }, t, 0));
  const baja = prog(t, T.oblig - 0.35, T.oblig), sube = prog(t, T.oblig + 0.25, T.oblig + 0.7);
  sello.visible = t > T.oblig - 0.8 && t < T.oblig + 0.75; sello.position.set(AFX, YF - 0.45 - 0.9 * (1 - baja) - 0.9 * sube, AFZ - 0.5 + 0.6 * (1 - baja) + 0.6 * sube);
  selloMarca.visible = t > T.oblig; selloMarca.scale.setScalar(t > T.oblig ? settle(t, T.oblig, 0.2) : 1);
  papelitos.forEach((m, i) => { const u = ((t - T.gente) * 0.5 + i / 10) % 1; ver(m, ap, XS - 2.2 + i * 0.5, 2.6 + (i % 3) * 0.5, 4.2 - 3.2 * u, 0.16, 0.16, 1 - u); });
}

function cocina(t) {
  // el vaso flota y se hunde de a poco con cada bolita; al final se llena y va al fondo
  const n = Math.min(6, Math.floor(prog(t, T.vaso + 0.3, T.hunde - 0.25) * 6.999));
  const lleno = prog(t, T.hunde - 0.15, T.hunde + 0.5);
  const calado = 0.06 + 0.022 * n + 0.004 * Math.sin(t * 3);
  vaso.position.set(0.02 * Math.sin(t * 1.3), 0.0, lerp(0.28 - calado, 0.02, lleno));
  vaso.rotation.y = 0.04 * Math.sin(t * 2) + 0.3 * lleno * (1 - lleno);
  const da = t > T.vaso + 0.2 && t < T.hunde;
  const br = da ? mezclar(ACERCA, PINTA, 0.5 + 0.5 * Math.sin(t * 9)) : (t > T.hunde ? TAPA : 'quieto');
  KID.posar(vivo({ x: BKX - 0.62, y: BKY + 0.7, cara: t > T.hunde ? 'sorpresa' : (da ? 'serio' : 'sonrisa'), brazos: br, alto: hop(t, T.hunde + 0.05, 0.08, 0.3) }, t, 9));
  bolitas.forEach((m, i) => { const tc = lerp(T.vaso + 0.3, T.hunde - 0.25, i / 6), u = (t - tc) / 0.35;
    m.visible = u > 0; if (!m.visible) return;
    const vx = BKX + vaso.position.x + ((i % 3) - 1) * 0.035, vy = BKY + ((i * 5) % 3 - 1) * 0.03;
    if (u < 1) m.position.set(lerp(BKX - 0.25, vx, u), vy, BZ + 0.75 - 0.4 * u);
    else m.position.set(vx, vy, BZ + vaso.position.z + 0.035 + Math.floor(i / 3) * 0.05); });
  salpic.forEach((m, i) => { const u = (t - T.hunde) / 0.6; ver(m, u > 0 && u < 1, BKX + Math.cos(i) * 0.15 * (1 + u), BKY - 0.05, AZ + 0.05 + 0.25 * u - 0.3 * u * u, 0.12, 0.12, 1 - u); });
}

function hoy(t) {
  moverOlas(olasN, t); BN.poner(0, t); BN.humear(t);
  lejanos.forEach((g, i) => { g.position.z = WZ + 0.05 * Math.sin(t * 1.1 + i); g.position.x = XN + LEJX[i] + 0.15 * (t - c[15]) * (i % 2 ? 1 : -1); });
  W1.posar(vivo({ ...camina(t, c[15], END, XN - 3.0, XN + 3.0, 1.4), cara: 'normal' }, t, 8));
  if (t > c[16] - 0.3) [[V1, XN + 4.5, 2.3], [V2, XN + 5.6, 1.9], [V3, XN + 6.7, 2.4]].forEach(([P, x, y], i) =>
    P.posar(vivo({ x, y, cara: i === 1 ? 'triste' : 'enojado', brazos: i === 1 ? ENCOGE : CRUZA, inclina: -6 }, t, 16 + i)));
}

const SETS = [[XM, muelle], [XP, parlamento], [XD, cuarto], [XS, calle], [XK, cocina], [XN, hoy]];
k.run(t => {
  const x = camera.position.x;
  TODOS.forEach(p => p.posar(oculto)); pincel.m.visible = false; cerdas.visible = false; regla.visible = false;
  ver(tilde, false, 0, 0, 0, 0); ver(guino, false, 0, 0, 0, 0);
  for (const [X, g] of grupos) g.visible = Math.abs(x - X) < 35;
  for (const [X, f] of SETS) if (Math.abs(x - X) < 35) f(t);
});
