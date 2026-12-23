// "Unas LUCES flotan sobre el desierto de Texas… y los científicos no lo explican todo" (misterios) — pasado al look nuevo
// (23-dic). Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Todo al atardecer (cielo propio en degradé que en la última frase se hace de noche, con estrellas).
// Decorados, lado a lado en x:
//   MIRADOR (0): el mirador oficial junto a la ruta: playón de cemento, murito de piedra, binoculares de moneda, el
//              monolito con la placa, atril con el cartel, banco y tacho. Atrás el desierto (alambrado, yucas, matas,
//              postes de luz) y las sierras. Las luces flotan arriba del horizonte.
//   VAQUERO (60): 1883: el fogón del vaquero, la carreta con lona, la montura; a lo lejos una luz que parece una fogata;
//              el círculo de piedras sin cenizas.
//   CAMPAMENTO (120): los estudiantes junto a la ruta 67: dos cámaras en trípode, mesa plegable con el contador y la
//              notebook, el auto de prueba, el pizarrón con el espejismo y la ruta lejana con los faros.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, relleno, back, popIn, hop, vivo, camina, ARRIBA, TAPA, ENCOGE, ACERCA } from '/lib/look2d_kit.js';
import { kitCiudad } from '/lib/look2d_ciudad.js';

const k = await montar('marfa', { sol: { rx: -66, rz: 160, energia: 6.2, color: [1.0, 0.74, 0.50] }, niebla: [[0.95, 0.62, 0.52], 0.0042] });
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, scene, luz, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
const azar = rng(31), entre = (a, b) => a + (b - a) * azar();
const MX = 0, VX = 60, CX = 120, SLAB = 0.2;

// ---------- tiempos ----------
const T = {
  dividen: at('dividen'), desap: at('desaparecen'),
  vaquero: at('vaquero', c[1]), cien: at('cien', c[1]),
  fogata: at('fogata', c[2]), apache: at('apache', c[2]), fueron: at('fueron', c[2]), cenizas: at('cenizas', c[2]), relato: at('relato', c[2]), confirmar: at('confirmar', c[2]),
  mirador: at('mirador', c[3]), ruta3: at('ruta', c[3]), gente: at('gente', c[3]), junta: at('junta', c[3]),
  estud: at('estudiantes', c[4]), fisica: at('fisica', c[4]), camaras: at('camaras', c[4]), contador: at('contador', c[4]), auto: at('auto', at('contador', c[4]) + 0.7),
  raro: at('raro', c[5]), pasaban: at('pasaban', c[5]), lejana: at('lejana', c[5]), aparecian: at('aparecian', c[5]), luces5: at('luces', c[5] + 3),
  eran: at('eran', c[6]), aire: at('aire', c[6]), deforma: at('deforma', c[6]), espejismo: at('espejismo', c[6]),
  conformes: at('conformes', c[7]), reportes: at('reportes', c[7]), atras: at('atras', c[7]), apagan: at('apagan', c[7]),
  cientificos: at('cientificos', c[8]), admiten: at('admiten', c[8]), explica: at('explica', c[8]),
  noche: at('noche', c[9]), luces9: at('luces', c[9]), flotar: at('flotar', c[9]), faros9: at('faros', c[9]), algo: at('algo', c[9]),
};

// ---------- materiales ----------
const [arena, concreto, piedra, asfalto, maderaP] = await Promise.all([
  L.pbr('beige_wall_001', 0.45, [2.05, 1.42, 0.98]), L.pbr('beige_wall_001', 0.5, [1.35, 1.30, 1.22]), L.pbr('cobblestone_01', 0.9, [1.25, 1.0, 0.85]),
  L.pbr('asphalt_02', 0.25, [0.9, 0.88, 0.9]), L.pbr('brown_planks_05', 0.45, [1.1, 0.95, 0.8])]);
const negro = toon([0.07, 0.07, 0.09], 0.7), gris = toon([0.55, 0.57, 0.60], 0.72), blanco = toon([0.95, 0.94, 0.90], 0.82), amarillo = toon([0.95, 0.75, 0.12], 0.75);
const madera = toon([0.55, 0.35, 0.18], 0.7), maderaOsc = toon([0.32, 0.20, 0.11], 0.7), cuero = toon([0.45, 0.22, 0.10], 0.7), lona = toon([0.93, 0.88, 0.74], 0.84);
const verdeM = toon([0.14, 0.42, 0.30], 0.72), metal = liso([0.35, 0.36, 0.38], 0.4), lampara = liso([1, 0.9, 0.7], 0.4, [1, 0.8, 0.5], 2.2);
lona.side = THREE.DoubleSide;
await L.cargarPiezas();
const R = await relleno(L, ['calle'], 9);
await L.cargarObjetos(['modular_electricity_poles', 'shrub_01']);
const C = kitCiudad(L, R, 5);
const fx = efectos(L), { lienzo, bolaTex, llamaTex, chispaTex, figura, ver, llamaEn } = fx;
const tb = new THREE.Vector3();
const toBl = p => { tb.copy(p); mundo.worldToLocal(tb); return [tb.x, tb.y, tb.z]; };

// sprites: signos
const signoTex = s => lienzo(128, 160, g => { g.font = '800 150px Montserrat'; g.textAlign = 'center'; g.lineJoin = 'round';
  g.lineWidth = 16; g.strokeStyle = '#1e1428'; g.strokeText(s, 64, 138); g.fillStyle = '#ffd23a'; g.fillText(s, 64, 138); });
const qTex = signoTex('?'), exTex = signoTex('!');
const Q = Array.from({ length: 6 }, () => figura(qTex)), EX = Array.from({ length: 4 }, () => figura(exTex));
const CHISPA = figura(chispaTex, [1.3, 1.1, 0.6]);
const signo = (m, kk, P, dx, size = 0.55) => { if (!(kk > 0.01)) return; ver(m, true, ...toBl(P.punto(dx, 2.75)), size * kk); };

// ---------- cielo propio: degradé de atardecer que se hace de noche (con estrellas) ----------
const cieloU = { uN: { value: 0 } };
const domo = new THREE.Mesh(new THREE.SphereGeometry(640, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: true, fog: false, uniforms: cieloU,
  vertexShader: `varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform float uN; varying vec3 vDir;
    void main() {
      vec3 d = normalize(vDir); float e = d.z;
      vec3 hor = vec3(1.0, 0.50, 0.30), baja = vec3(0.92, 0.36, 0.42), media = vec3(0.40, 0.22, 0.52), alta = vec3(0.10, 0.11, 0.33);
      vec3 horN = vec3(0.30, 0.13, 0.22), bajaN = vec3(0.17, 0.08, 0.24), mediaN = vec3(0.06, 0.05, 0.17), altaN = vec3(0.015, 0.02, 0.07);
      hor = mix(hor, horN, uN); baja = mix(baja, bajaN, uN); media = mix(media, mediaN, uN); alta = mix(alta, altaN, uN);
      vec3 c = mix(hor, baja, smoothstep(0.0, 0.07, e)); c = mix(c, media, smoothstep(0.07, 0.25, e)); c = mix(c, alta, smoothstep(0.25, 0.7, e));
      vec3 q = floor(d * 380.0); float h = fract(sin(dot(q, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
      c += vec3(1.0, 0.95, 0.85) * step(0.9985, h) * smoothstep(0.06, 0.3, e) * (1.3 * uN);
      gl_FragColor = vec4(c, 1.0);
    }` }));
domo.frustumCulled = false; mundo.add(domo);
// la noche: un velo que multiplica (los carteles quedan encima)
const velo = document.createElement('div');
velo.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;opacity:0;mix-blend-mode:multiply;background:linear-gradient(#3a3478,#4f4a90 55%,#6a5a92)';
document.body.insertBefore(velo, document.getElementById('lines'));
const FOG0 = new THREE.Color().setRGB(0.95, 0.62, 0.52), FOGN = new THREE.Color().setRGB(0.25, 0.16, 0.26);

// ---------- piezas del desierto ----------
const HEBRA = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.014, 0, 0, 0.014, 0, 0, 0, 0, 1], 3));
function pasto(padre, x0, x1, y0, y1, matas) {                  // matas de pasto seco (instanciadas)
  const n = matas * 14, im = new THREE.InstancedMesh(HEBRA, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n), o = new THREE.Object3D(), col = new THREE.Color();
  for (let m = 0; m < matas; m++) { const cx = entre(x0, x1), cy = entre(y0, y1), tono = entre(0, 1);
    for (let j = 0; j < 14; j++) { o.position.set(cx + entre(-0.18, 0.18), cy + entre(-0.18, 0.18), 0); o.rotation.set(entre(-0.5, 0.5), entre(-0.5, 0.5), entre(0, 6.28));
      o.scale.set(1, 1, entre(0.25, 0.6)); o.updateMatrix(); im.setMatrixAt(m * 14 + j, o.matrix);
      im.setColorAt(m * 14 + j, col.setRGB(lerp(0.62, 0.85, tono) * entre(0.85, 1.1), lerp(0.45, 0.62, tono) * entre(0.85, 1.1), lerp(0.20, 0.28, tono))); } }
  padre.add(im); return im;
}
const MATA = [[0.26, 0.34, 0.12], [0.33, 0.38, 0.14], [0.40, 0.42, 0.18], [0.22, 0.28, 0.12]].map(x => toon(x, 0.62));
function mata(x, y, s = 1) {                                     // jarilla del desierto: bolas deformadas
  for (let i = 0; i < 6; i++) { const g = new THREE.IcosahedronGeometry(entre(0.22, 0.36) * s, 1), p = g.attributes.position, f = entre(0, 9);
    for (let j = 0; j < p.count; j++) { const v = new THREE.Vector3().fromBufferAttribute(p, j); v.multiplyScalar(1 + 0.2 * Math.sin(v.x * 9 + f) * Math.cos(v.y * 7 + f)); p.setXYZ(j, v.x, v.y, v.z); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, MATA[Math.floor(azar() * MATA.length)]); m.castShadow = true;
    m.position.set(x + entre(-0.35, 0.35) * s, y + entre(-0.3, 0.3) * s, entre(0.12, 0.4) * s); m.scale.z = 0.75; destinoAdd(m); }
}
let DEST = null; const destinoAdd = m => (DEST || mundo).add(m);
const ROCA = [[0.62, 0.42, 0.30], [0.55, 0.36, 0.26], [0.70, 0.52, 0.38]].map(x => toon(x, 0.6));
function roca(x, y, s = 1, z = 0) {
  const g = new THREE.IcosahedronGeometry(s, 1), p = g.attributes.position, f = entre(0, 9);
  for (let j = 0; j < p.count; j++) { const v = new THREE.Vector3().fromBufferAttribute(p, j); v.multiplyScalar(1 + 0.22 * Math.sin(v.x * 3.3 / s + f) * Math.cos(v.y * 2.9 / s + f)); p.setXYZ(j, v.x, v.y, v.z * 0.7); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, ROCA[Math.floor(azar() * ROCA.length)]); m.castShadow = m.receiveShadow = true; m.position.set(x, y, z + s * 0.25); m.rotation.z = entre(0, 6); destinoAdd(m); return m;
}
const HOJA_Y = toon([0.30, 0.46, 0.20], 0.65), TRONCO_Y = toon([0.30, 0.24, 0.16], 0.6), FLOR_Y = toon([0.96, 0.93, 0.80], 0.85);
const PUA = new THREE.ConeGeometry(0.035, 0.62, 5).rotateX(Math.PI / 2);
function yuca(x, y, h = 1.4) {                                  // yuca: tronco y una bola de hojas en punta
  cil(0.07, h, [x, y, h / 2], TRONCO_Y, 8);
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(PUA, HOJA_Y), a = entre(0, 6.28), e = entre(-0.4, 1.3);
    const dir = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e));
    m.position.set(x + dir.x * 0.28, y + dir.y * 0.28, h + 0.05 + dir.z * 0.28); m.lookAt(m.position.clone().add(dir)); m.castShadow = true; destinoAdd(m); }
  if (azar() < 0.5) { cil(0.025, 1.1, [x, y, h + 0.6], TRONCO_Y, 6); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), FLOR_Y); b.position.set(x + entre(-0.08, 0.08), y + entre(-0.08, 0.08), h + 0.85 + i * 0.07); destinoAdd(b); } }
}
// matas lejanas: una sola malla instanciada (llenan la llanura hasta las sierras)
function matasLejos(padre, X, n, y0, y1) {
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.45, 1), liso([0.30, 0.34, 0.14], 0.9), n), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const y = entre(y0, y1); o.position.set(X + entre(-y * 0.9, y * 0.9), y, 0.2); o.scale.set(entre(0.7, 1.8), entre(0.7, 1.4), entre(0.5, 0.9)); o.rotation.z = entre(0, 6); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  padre.add(im);
}
// sierras y mesetas: siluetas extruidas, más lejos más violetas (y la niebla las aleja)
const SIERRA = [toon([0.40, 0.28, 0.42], 0.85), toon([0.62, 0.30, 0.20], 0.72), toon([0.70, 0.40, 0.24], 0.72)];
function sierra(padre, X) {
  const capa = (y, ancho, hmin, hmax, mat, paso, mesetas) => {
    const s = new THREE.Shape(); s.moveTo(-ancho / 2, -2); let x = -ancho / 2;
    while (x < ancho / 2) { const h = entre(hmin, hmax);
      if (mesetas && azar() < 0.45) { const w = entre(paso * 1.2, paso * 2.6); s.lineTo(x + paso * 0.35, h); s.lineTo(x + w, h + entre(-0.6, 0.6)); x += w + paso * 0.4; s.lineTo(x, h * entre(0.3, 0.6)); }
      else { x += paso * entre(0.6, 1.2); s.lineTo(x, h); x += paso * entre(0.4, 0.9); s.lineTo(x, h * entre(0.35, 0.7)); } }
    s.lineTo(ancho / 2, -2); s.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 12, bevelEnabled: false, curveSegments: 2 }).rotateX(Math.PI / 2), mat);
    m.position.set(X + entre(-10, 10), y + 12, 0); padre.add(m); return m;
  };
  capa(250, 560, 26, 48, SIERRA[0], 34, false);
  capa(175, 380, 12, 24, SIERRA[1], 22, true);
  capa(118, 240, 4, 10, SIERRA[2], 14, true);
}
function suelo(padre, X) {
  caja([150, 440, 0.2], [X, 200, -0.1], arena);
  R.suelo([X - 14, -8, X + 14, 40], { densidad: 0.35, hojas: 1.2, papeles: 0, piedras: 3, colores: [[0.80, 0.62, 0.32], [0.70, 0.50, 0.26], [0.88, 0.74, 0.44], [0.55, 0.42, 0.22]] });
  pasto(padre, X - 16, X + 16, -6, 45, 520);
  matasLejos(padre, X, 260, 45, 115);
  sierra(padre, X);
}
const postes = (X, y, xs) => { xs.forEach(x => traer('modular_electricity_poles', [X + x, y, 0], 0));
  for (let i = 0; i < xs.length - 1; i++) for (const dz of [0, 0.35, 0.7]) cable([X + xs[i], y, 8.4 + dz], [X + xs[i + 1], y, 8.4 + dz], 0.5); };

// ---------- las luces: esfera que brilla (bloom) + halo ----------
const ORB_GEO = new THREE.SphereGeometry(1, 20, 14);
const orbMat = liso([1.0, 0.95, 0.80], 0.4, [1.0, 0.86, 0.55], 3.0), orbNar = liso([1.0, 0.7, 0.4], 0.4, [1.0, 0.55, 0.2], 3.0);
function mkOrb(padre, mat = orbMat, halo = [1.5, 1.12, 0.55]) { const m = new THREE.Mesh(ORB_GEO, mat); m.visible = false; padre.add(m); return { m, h: figura(bolaTex, halo, padre) }; }
function orb(o, r, x, y, z, halo = 5, op = 0.8) { const on = r > 0.01; o.m.visible = on; if (on) { o.m.position.set(x, y, z); o.m.scale.setScalar(r); } ver(o.h, on, x, y, z, r * halo, r * halo, op); }

// ============================== MIRADOR ==============================
const gM = en(new THREE.Group()); mundo.add(gM); DEST = gM;
suelo(gM, MX);
caja([30, 10, 0.04], [MX, -6, 0.0], asfalto);                                                    // playón de estacionamiento
for (const x of [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]) caja([0.1, 3.2, 0.012], [MX + x, -4.0, 0.025], blanco);
caja([12.4, 0.32, 0.26], [MX, -1.05, 0.13], concreto);                                           // cordón
caja([12, 5.2, SLAB], [MX, 1.6, SLAB / 2], concreto);                                            // playón de cemento con juntas
for (let x = -4.5; x <= 4.5; x += 1.5) caja([0.025, 5.2, 0.01], [MX + x, 1.6, SLAB + 0.002], toon([0.45, 0.43, 0.40], 0.8));
for (const y of [0.3, 2.0, 3.6]) caja([12, 0.025, 0.01], [MX, y, SLAB + 0.002], toon([0.45, 0.43, 0.40], 0.8));
caja([12.4, 0.5, 1.05], [MX, 4.45, SLAB + 0.52], piedra);                                        // murito de piedra
caja([12.7, 0.66, 0.12], [MX, 4.45, SLAB + 1.1], concreto);
for (const s of [-1, 1]) { caja([0.5, 5.2, 1.05], [MX + s * 6.05, 1.85, SLAB + 0.52], piedra); caja([0.66, 5.3, 0.12], [MX + s * 6.05, 1.85, SLAB + 1.1], concreto); }
// binoculares de moneda sobre el murito
const BIN = [MX - 2.9, 3.95];
cil(0.07, 1.15, [BIN[0], BIN[1], SLAB + 0.58], verdeM, 10); caja([0.5, 0.5, 0.06], [BIN[0], BIN[1], SLAB + 0.03], verdeM);
caja([0.46, 0.34, 0.28], [BIN[0], BIN[1], SLAB + 1.33], verdeM); caja([0.18, 0.1, 0.16], [BIN[0] + 0.12, BIN[1] - 0.2, SLAB + 1.18], amarillo);
for (const dx of [-0.11, 0.11]) { const o = cil(0.07, 0.16, [BIN[0] + dx, BIN[1] - 0.24, SLAB + 1.38], negro, 12); o.rotation.x = Math.PI / 2;
  const l = cil(0.09, 0.22, [BIN[0] + dx, BIN[1] + 0.25, SLAB + 1.36], verdeM, 12); l.rotation.x = Math.PI / 2; }
// monolito con la placa
const MON = [MX - 4.5, 1.2];
caja([1.8, 0.6, 1.6], [MON[0], MON[1], SLAB + 0.8], piedra); caja([1.95, 0.72, 0.12], [MON[0], MON[1], SLAB + 1.66], concreto);
caja([1.5, 0.04, 0.95], [MON[0], MON[1] - 0.31, SLAB + 0.86], toon([0.36, 0.22, 0.10], 0.7));
{ const a = texto('LUCES DE MARFA', 0.17, '#f6dd9a', { ancho: 1.3 }); a.position.set(MON[0], MON[1] - 0.34, SLAB + 1.08);
  const b = texto('MIRADOR OFICIAL', 0.1, '#f6dd9a', { ancho: 1.2 }); b.position.set(MON[0], MON[1] - 0.34, SLAB + 0.8);
  for (let i = 0; i < 3; i++) { const p = cil(0.045, 0.02, [MON[0] - 0.25 + i * 0.25, MON[1] - 0.34, SLAB + 0.58 + (i % 2) * 0.06], amarillo, 12); p.rotation.x = Math.PI / 2; } }
// atril con el cartel
const atrilTex = lienzo(512, 340, g => { const gr = g.createLinearGradient(0, 0, 0, 340); gr.addColorStop(0, '#3b2a6a'); gr.addColorStop(0.62, '#e07a4a'); gr.addColorStop(0.63, '#7a4a2a'); gr.addColorStop(1, '#5a3420');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 340); g.fillStyle = '#4a2c48'; g.beginPath(); g.moveTo(0, 215); g.lineTo(80, 170); g.lineTo(170, 190); g.lineTo(260, 150); g.lineTo(330, 175); g.lineTo(420, 160); g.lineTo(512, 190); g.lineTo(512, 216); g.lineTo(0, 216); g.fill();
  for (const [x, y] of [[150, 120], [250, 96], [345, 130]]) { g.fillStyle = 'rgba(255,230,150,0.35)'; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; g.font = '600 52px Cartel'; g.textAlign = 'center'; g.fillText('¿QUÉ SON?', 256, 290); g.strokeStyle = '#2a1a12'; g.lineWidth = 14; g.strokeRect(0, 0, 512, 340); });
const ATR = [MX + 4.3, 3.7];
for (const dx of [-0.5, 0.5]) caja([0.08, 0.08, 1.0], [ATR[0] + dx, ATR[1], SLAB + 0.5], maderaOsc);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.9).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: atrilTex })); p.position.set(ATR[0], ATR[1] - 0.05, SLAB + 1.28); p.rotation.x = rad(-25); gM.add(p);
  caja([1.45, 0.05, 1.0], [ATR[0], ATR[1] + 0.01, SLAB + 1.28], maderaOsc, [rad(-25), 0, 0]); }
R.poner('painted_wooden_bench', [MX + 2.6, 0.2, SLAB], 0);
C.tacho(MX + 5.3, 3.6, SLAB);
// farol del playón (de noche brilla)
cil(0.06, 4.2, [MX - 5.6, 3.9, SLAB + 2.1], metal, 10); caja([0.9, 0.08, 0.08], [MX - 5.2, 3.9, SLAB + 4.15], metal); caja([0.35, 0.2, 0.12], [MX - 4.8, 3.9, SLAB + 4.08], metal);
caja([0.28, 0.16, 0.04], [MX - 4.8, 3.9, SLAB + 4.0], lampara);
// atrás: el desierto
for (let x = -14; x <= 14; x += 2.4) cil(0.05, 1.3, [MX + x, 11, 0.65], maderaOsc, 6);
for (const z of [0.45, 0.8, 1.15]) cable([MX - 14, 11, z], [MX + 14, 11, z], 0.04, 0.008);
for (const [x, y, h] of [[-5.5, 7.5, 1.3], [3.8, 8.5, 1.6], [7.2, 14, 1.2], [-9.0, 16, 1.5], [1.2, 19, 1.1], [-2.8, 26, 1.4], [10, 24, 1.3], [-12, 9, 1.2]]) yuca(MX + x, y, h);
for (const [x, y, s] of [[-1.8, 6.4, 1.0], [2.2, 6.8, 0.9], [5.6, 6.2, 1.1], [-4.2, 9.0, 0.9], [0.4, 9.5, 1.0], [-7.6, 12.5, 1.2], [6.5, 11.5, 1.0], [-3.0, 14, 1.1], [3.0, 15, 1.2], [-6, 20, 1.3], [8.5, 18, 1.2], [-0.5, 23, 1.3]]) mata(MX + x, y, s);
for (const [x, y, s] of [[-6.8, 6.2, 0.5], [7.8, 7.0, 0.6], [4.5, 12, 0.4], [-10, 14, 0.7]]) roca(MX + x, y, s);
postes(MX, 32, [-30, -12, 6, 24]);
en(null); DEST = null;
const ORB_M = Array.from({ length: 4 }, () => mkOrb(gM));

// ============================== VAQUERO (1883) ==============================
const gV = en(new THREE.Group()); mundo.add(gV); DEST = gV;
suelo(gV, VX);
// el fogón
const FOG = [VX, 3.2];
for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; roca(FOG[0] + Math.cos(a) * 0.5, FOG[1] + Math.sin(a) * 0.42, 0.12); }
for (const r of [0.3, -0.5, 1.4]) { const m = cil(0.07, 0.85, [FOG[0], FOG[1], 0.1], maderaOsc, 8); m.rotation.y = Math.PI / 2; m.rotation.z = r; }
const LLAMA = [figura(llamaTex), figura(llamaTex), figura(llamaTex)];
const HUMO = Array.from({ length: 6 }, () => figura(bolaTex, [0.45, 0.42, 0.45], gV));
const luzFogon = new THREE.PointLight(0xff8a3a, 5, 0, 2); luzFogon.position.set(FOG[0], FOG[1] - 0.4, 0.9); gV.add(luzFogon);
// la pava junto al fuego, la montura, el poncho enrollado
cil(0.11, 0.24, [FOG[0] + 0.62, FOG[1] - 0.2, 0.12], gris, 12); { const t = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.1, 12).rotateX(Math.PI / 2), gris); t.position.set(FOG[0] + 0.62, FOG[1] - 0.2, 0.29); gV.add(t); }
const MON_V = [VX - 2.0, 3.7];
caja([0.9, 0.55, 0.3], [MON_V[0], MON_V[1], 0.2], cuero); caja([0.95, 0.6, 0.06], [MON_V[0], MON_V[1], 0.03], toon([0.75, 0.20, 0.15], 0.75));
cil(0.06, 0.25, [MON_V[0] - 0.32, MON_V[1], 0.45], cuero, 8); caja([0.2, 0.6, 0.22], [MON_V[0] + 0.38, MON_V[1], 0.42], cuero);
{ const b = cil(0.2, 1.0, [VX + 1.3, 4.6, 0.2], toon([0.62, 0.22, 0.16], 0.75), 14); b.rotation.y = Math.PI / 2; }
// la carreta con lona
const CAR = new THREE.Group(); CAR.position.set(VX - 3.9, 7.4, 0); CAR.rotation.z = rad(8); gV.add(CAR); en(CAR);
caja([3.4, 1.5, 0.6], [0, 0, 1.05], madera); caja([3.5, 1.6, 0.08], [0, 0, 0.75], maderaOsc);
for (const x of [-1.2, -0.4, 0.4, 1.2]) caja([0.06, 1.52, 0.6], [x, 0, 1.05], maderaOsc);
{ const t = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.3, 18, 1, true, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), lona); t.position.set(0, 0, 1.35); t.castShadow = true; CAR.add(t);
  for (const x of [-1.5, -0.5, 0.5, 1.5]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.025, 6, 20, Math.PI).rotateY(Math.PI / 2).rotateX(Math.PI / 2), maderaOsc); a.position.set(x, 0, 1.35); CAR.add(a); } }
for (const [x, r] of [[-1.15, 0.62], [1.15, 0.72]]) for (const s of [-1, 1]) {
  const w = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 24).rotateX(Math.PI / 2), maderaOsc); w.position.set(x, s * 0.82, r); w.castShadow = true; CAR.add(w);
  for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, r * 2), madera); sp.position.set(x, s * 0.82, r); sp.rotation.y = i * Math.PI / 6; CAR.add(sp); } }
{ const v = cil(0.04, 2.2, [-2.6, 0, 0.6], maderaOsc, 6); v.rotation.y = Math.PI / 2 - 0.25; }
en(gV);
traer('wooden_bucket_01', [VX - 2.4, 6.4, 0], 0.4); traer('Barrel_01', [VX - 1.9, 7.6, 0], 0.3);
// el círculo de piedras sin cenizas
const RING = [VX + 3.95, 5.7];
for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; roca(RING[0] + Math.cos(a) * 0.62, RING[1] + Math.sin(a) * 0.5, 0.19); }
for (const [x, y, s] of [[-5.2, 4.6, 0.9], [7.4, 8.5, 1.1], [3.0, 13, 1.4], [-8, 12, 1.0], [9.5, 5.5, 0.6]]) roca(VX + x, y, s);
for (const [x, y, h] of [[-6.5, 9.5, 1.4], [6.0, 10.5, 1.2], [1.5, 16, 1.5], [-3.5, 18, 1.2], [9.5, 15, 1.4]]) yuca(VX + x, y, h);
for (const [x, y, s] of [[2.0, 7.4, 1.0], [-1.2, 9.0, 1.1], [5.4, 7.0, 0.8], [-4.4, 11.5, 1.1], [8.0, 12, 1.0], [0.5, 12.5, 1.2], [-7.5, 6.5, 0.9], [4.0, 18, 1.3]]) mata(VX + x, y, s);
en(null); DEST = null;
const LEJOS = mkOrb(gV, orbNar, [1.6, 0.8, 0.3]);

// ============================== CAMPAMENTO (ruta 67) ==============================
const gC = en(new THREE.Group()); mundo.add(gC); DEST = gC;
suelo(gC, CX);
const RY = 10.8;                                                                                  // la ruta cercana
caja([110, 7, 0.06], [CX, RY, 0.0], asfalto); caja([110, 1.4, 0.03], [CX, RY - 4.2, 0.0], toon([0.62, 0.52, 0.40], 0.8));
for (const s of [-1, 1]) caja([110, 0.12, 0.01], [CX, RY + s * 3.2, 0.035], blanco);
for (let x = -54; x < 54; x += 3.2) caja([1.6, 0.13, 0.01], [CX + x, RY, 0.035], amarillo);
postes(CX, 17.5, [-34, -16, 10, 28]);
// cartel de la ruta
cil(0.05, 2.6, [CX + 5.8, 6.4, 1.3], metal, 8);
{ const s = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 6).rotateX(Math.PI / 2), blanco); s.position.set(CX + 5.8, 6.36, 2.4); gC.add(s);
  const t = texto('US 67', 0.2, '#1e1e1e', { ancho: 0.62 }); t.position.set(CX + 5.8, 6.32, 2.4);
  caja([1.4, 0.04, 0.42], [CX + 5.8, 6.36, 1.75], toon([0.10, 0.40, 0.22], 0.7)); const t2 = texto('MARFA 9', 0.16, '#ffffff', { ancho: 1.25 }); t2.position.set(CX + 5.8, 6.32, 1.75); }
// la mesa plegable con el contador y la notebook
const MESA = [CX - 2.7, 3.4], MZ = 0.95;
caja([1.6, 0.75, 0.05], [MESA[0], MESA[1], MZ], blanco); for (const sx of [-0.7, 0.7]) for (const sy of [-0.3, 0.3]) cil(0.025, MZ, [MESA[0] + sx, MESA[1] + sy, MZ / 2], metal, 6);
const CNT = { cv: document.createElement('canvas'), n: -1 }; CNT.cv.width = 256; CNT.cv.height = 128;
CNT.tex = new THREE.CanvasTexture(CNT.cv); CNT.tex.colorSpace = THREE.SRGBColorSpace;
function contar(n) { if (n === CNT.n) return; CNT.n = n; const g = CNT.cv.getContext('2d'); g.fillStyle = '#0b2a1a'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#5cff9a'; g.font = '700 104px Cartel'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n).padStart(2, '0'), 128, 70); CNT.tex.needsUpdate = true; }
contar(0);
const CT = [MESA[0] + 0.45, MESA[1] - 0.05];
caja([0.5, 0.32, 0.3], [CT[0], CT[1], MZ + 0.17], toon([0.20, 0.22, 0.26], 0.7));
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.19).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: CNT.tex })); p.position.set(CT[0], CT[1] - 0.165, MZ + 0.2); gC.add(p);
  const t = texto('AUTOS', 0.04, '#ffffff', { ancho: 0.3 }); t.position.set(CT[0], CT[1] - 0.17, MZ + 0.06); }
const BOTON = cil(0.06, 0.05, [CT[0] + 0.12, CT[1], MZ + 0.34], toon([0.85, 0.12, 0.10], 0.7), 14);
const notaTex = lienzo(256, 160, g => { g.fillStyle = '#10203a'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#5cc8ff'; g.lineWidth = 6; g.beginPath();
  [[10, 130], [50, 110], [90, 120], [130, 70], [170, 80], [210, 35], [246, 45]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.fillStyle = '#ffd23a'; for (const [x, y] of [[130, 70], [210, 35]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } });
caja([0.62, 0.42, 0.03], [MESA[0] - 0.35, MESA[1] + 0.05, MZ + 0.04], gris);
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.38).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: notaTex })); s.position.set(MESA[0] - 0.35, MESA[1] + 0.22, MZ + 0.24); s.rotation.x = rad(-12); gC.add(s);
  caja([0.62, 0.02, 0.42], [MESA[0] - 0.35, MESA[1] + 0.235, MZ + 0.24], gris, [rad(-12), 0, 0]); }
// conservadora con farol de camping, y dos sillas plegables
caja([0.7, 0.45, 0.45], [CX - 4.0, 2.6, 0.23], toon([0.15, 0.40, 0.75], 0.72)); caja([0.72, 0.47, 0.08], [CX - 4.0, 2.6, 0.48], blanco);
cil(0.08, 0.28, [CX - 3.85, 2.6, 0.66], lampara, 12); cil(0.1, 0.04, [CX - 3.85, 2.6, 0.82], negro, 12);
for (const [x, y] of [[CX - 3.4, 4.6], [CX - 1.9, 4.9]]) { caja([0.5, 0.45, 0.04], [x, y, 0.55], toon([0.15, 0.40, 0.30], 0.7)); caja([0.5, 0.04, 0.45], [x, y + 0.22, 0.8], toon([0.15, 0.40, 0.30], 0.7));
  for (const sx of [-0.22, 0.22]) caja([0.03, 0.5, 0.03], [x + sx, y, 0.28], metal, [rad(35), 0, 0]); }
// los trípodes con las cámaras (apuntan a la ruta; de este lado se ve la pantallita y la luz de grabando)
const REC = [];
function tripode(x, y) {
  for (const a of [0, 2.1, 4.2]) { const l = cil(0.022, 1.6, [x + Math.cos(a) * 0.22, y + Math.sin(a) * 0.22, 0.74], negro, 6); l.rotation.set(Math.sin(a) * 0.28, -Math.cos(a) * 0.28, 0); }
  caja([0.36, 0.3, 0.26], [x, y, 1.62], toon([0.16, 0.17, 0.20], 0.7));
  const lente = cil(0.09, 0.3, [x, y + 0.28, 1.63], negro, 14); lente.rotation.x = Math.PI / 2;
  const pan = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.15).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: notaTex })); pan.position.set(x - 0.02, y - 0.155, 1.64); gC.add(pan);
  const r = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), liso([1, 0.1, 0.1], 0.4, [1, 0.1, 0.08], 2.5)); r.position.set(x + 0.13, y - 0.16, 1.72); gC.add(r); REC.push(r);
}
const TRI = [[CX - 0.35, 2.1], [CX + 2.05, 2.2]];
TRI.forEach(([x, y]) => tripode(x, y));
// el pizarrón con el espejismo
const BX = CX + 3.0, BY = 4.25, BZ = 1.95, BW = 2.2, BH = 1.65;
for (const dx of [-0.85, 0.85]) { const p = caja([0.07, 0.07, 2.9], [BX + dx, BY + 0.15, 1.4], maderaOsc, [rad(-6), 0, 0]); }
caja([0.07, 0.07, 2.4], [BX, BY + 0.5, 1.2], maderaOsc, [rad(18), 0, 0]);
caja([BW + 0.14, 0.06, BH + 0.14], [BX, BY + 0.03, BZ], maderaOsc); caja([BW + 0.2, 0.18, 0.05], [BX, BY - 0.06, BZ - BH / 2 - 0.08], maderaOsc);
const CVW = 1024, CVH = 768;
const RAY = [[205, 600], [320, 560], [450, 520], [585, 505], [710, 522], [815, 560], [892, 598]];
const pizTex = lienzo(CVW, CVH, g => {
  g.fillStyle = '#1f3a2c'; g.fillRect(0, 0, CVW, CVH);
  g.fillStyle = 'rgba(140,190,255,0.16)'; g.fillRect(0, 0, CVW, 400); g.fillStyle = 'rgba(255,150,80,0.18)'; g.fillRect(0, 400, CVW, 245);
  g.font = '400 58px Mano'; g.textAlign = 'left'; g.fillStyle = '#bfe0ff'; g.fillText('aire frío', 30, 70); g.fillStyle = '#ffc49a'; g.fillText('aire caliente', 30, 460);
  g.strokeStyle = '#ffc49a'; g.lineWidth = 4; for (let r = 0; r < 3; r++) { g.beginPath(); for (let x = 0; x <= CVW; x += 12) { const y = 490 + r * 48 + 8 * Math.sin(x / 28 + r); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.strokeStyle = '#f4f1e8'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 650); g.lineTo(CVW, 650); g.stroke();
  // el auto lejano con el faro
  g.lineJoin = 'round'; g.strokeStyle = '#f4f1e8'; g.lineWidth = 7; g.beginPath(); g.moveTo(60, 640); g.lineTo(60, 590); g.lineTo(95, 590); g.lineTo(115, 560); g.lineTo(165, 560); g.lineTo(185, 590); g.lineTo(200, 592); g.lineTo(200, 640); g.closePath(); g.stroke();
  for (const x of [90, 172]) { g.beginPath(); g.arc(x, 642, 15, 0, 7); g.stroke(); }
  g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(200, 605, 12, 0, 7); g.fill();
  // el ojo
  g.fillStyle = '#f4f1e8'; g.beginPath(); g.ellipse(935, 600, 48, 30, 0, 0, 7); g.fill(); g.fillStyle = '#1f3a2c'; g.beginPath(); g.arc(920, 600, 15, 0, 7); g.fill();
  // el rayo de luz real, curvo
  g.strokeStyle = '#ffd23a'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); RAY.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.strokeStyle = '#3a2414'; g.lineWidth = 18; g.strokeRect(0, 0, CVW, CVH);
});
const aparTex = lienzo(CVW, CVH, g => {                                // lo que cree ver el ojo: la línea recta y la luz flotando
  g.setLineDash([22, 16]); g.strokeStyle = '#f4f1e8'; g.lineWidth = 7; g.beginPath(); g.moveTo(890, 590); g.lineTo(560, 260); g.stroke(); g.setLineDash([]);
  g.fillStyle = 'rgba(255,230,140,0.35)'; g.beginPath(); g.arc(540, 238, 62, 0, 7); g.fill(); g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(540, 238, 34, 0, 7); g.fill();
  g.font = '400 54px Mano'; g.fillStyle = '#fff3b0'; g.textAlign = 'center'; g.fillText('¡una luz!', 540, 150);
});
const tablero = (tex, dy) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); m.position.set(BX, BY - dy, BZ); gC.add(m); return m; };
tablero(pizTex, 0.005); const APAR = tablero(aparTex, 0.012);
const cpt = (px, py) => [BX + (px / CVW - 0.5) * BW, BY - 0.03, BZ + (0.5 - py / CVH) * BH];
const rayAt = u => { const f = clamp01(u) * (RAY.length - 1), i = Math.min(Math.floor(f), RAY.length - 2), a = RAY[i], b = RAY[i + 1], e = f - i; return cpt(lerp(a[0], b[0], e), lerp(a[1], b[1], e)); };
const PUNTO = figura(bolaTex, [1.6, 1.3, 0.5], gC);
// otras matas y yucas del costado de la ruta
for (const [x, y, h] of [[-6.5, 5.5, 1.3], [7.5, 4.8, 1.5], [-9, 19, 1.4], [5, 21, 1.2], [12, 18, 1.5], [-3, 24, 1.3]]) yuca(CX + x, y, h);
for (const [x, y, s] of [[-5.4, 6.2, 0.9], [4.2, 6.0, 0.8], [-1.2, 6.4, 0.7], [9, 6.5, 1.0], [-8, 18, 1.2], [1, 19, 1.1], [8, 20, 1.2]]) mata(CX + x, y, s);
roca(CX - 7.6, 3.5, 0.5); roca(CX + 6.8, 2.5, 0.4);
// la ruta lejana (en diagonal: los autos vienen hacia acá) con sus autos
const FA = new THREE.Vector2(CX - 40, 92), FB = new THREE.Vector2(CX + 34, 44), FU = FB.clone().sub(FA), FLEN = FU.length(); FU.normalize();
{ const m = caja([FLEN + 20, 6, 0.05], [(FA.x + FB.x) / 2, (FA.y + FB.y) / 2, 0.02], toon([0.16, 0.15, 0.17], 0.8)); m.rotation.z = Math.atan2(FU.y, FU.x); }
const NCAR = 8, VEL = 8, CAR_T0 = Array.from({ length: NCAR }, (_, i) => 21.0 + i * 1.25);
const autoLejos = Array.from({ length: NCAR }, (_, i) => { const g = new THREE.Group(); gC.add(g);
  caja([4.2, 1.8, 0.8], [0, 0, 0.7], toon([[0.5, 0.1, 0.1], [0.1, 0.2, 0.45], [0.8, 0.8, 0.8], [0.15, 0.15, 0.15]][i % 4], 0.7), [0, 0, 0], g); caja([2.2, 1.6, 0.6], [-0.3, 0, 1.35], toon([0.12, 0.14, 0.18], 0.7), [0, 0, 0], g);
  const faros = [-0.6, 0.6].map(dy => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), orbMat); s.position.set(2.15, dy, 0.75); g.add(s); return s; });
  g.userData.halos = faros.map(() => figura(bolaTex, [1.5, 1.2, 0.6], gC)); g.rotation.z = Math.atan2(FU.y, FU.x); return g; });
const posLejos = (i, t) => { const s = (t - CAR_T0[i]) * VEL; return s > 0 && s < FLEN ? new THREE.Vector2(FA.x + FU.x * s, FA.y + FU.y * s) : null; };
en(null); DEST = null;
const ORB_C = Array.from({ length: 6 }, () => mkOrb(gC));
// el auto de prueba (llega por la ruta con las luces prendidas)
const autoP = C.auto(CX + 14, RY - 1.6, -Math.PI / 2, [0.85, 0.66, 0.15]); gC.add(autoP);
const farosP = [-0.55, 0.55].map(dx => figura(bolaTex, [1.5, 1.25, 0.7], autoP));

// ============================== personajes ==============================
const T1 = personaje({ ropa: 'remera_celeste', sombrero: 'pelo_largo_rubio', manos: 'mano_clara', calzado: 'zapato' });
const T2 = personaje({ ropa: 'camisa', sombrero: 'gorra_azul', extras: ['barba_bigote_negra'], manos: 'mano_clara', calzado: 'bota' });
const T3 = personaje({ ropa: 'vestido_verde', sombrero: 'pelo_rodete_marron', manos: 'mano_clara', calzado: 'zapato' });
const KID = personaje({ ropa: 'remera', sombrero: 'pelo_marron', manos: 'mano_clara', calzado: 'zapato', escala: 0.5 });
const COW = personaje({ ropa: 'chaleco_marron', sombrero: 'fedora', extras: ['bigote'], bufanda: 'roja', manos: 'mano', calzado: 'bota' });
const S1 = personaje({ ropa: 'campesino', sombrero: 'canotier', extras: ['barba_negra'], manos: 'mano', calzado: 'bota' });
const S2 = personaje({ ropa: 'chaleco', sombrero: 'boina', extras: ['barba_bigote_gris'], manos: 'mano', calzado: 'bota' });
const E1 = personaje({ ropa: 'buzo', sombrero: 'pelo_negro', extras: ['anteojos'], manos: 'mano_clara', calzado: 'zapato' });
const E2 = personaje({ ropa: 'remera', sombrero: 'pelo_largo_marron', manos: 'mano_clara', calzado: 'zapato' });
const SC = personaje({ ropa: 'bata', sombrero: 'pelo_gris', extras: ['anteojos', 'bigote_blanco'], manos: 'mano_clara', calzado: 'zapato' });
const TODOS = [T1, T2, T3, KID, COW, S1, S2, E1, E2, SC];
const oculto = { visible: false };
const espejo = p => [p[1].map(q => [-q[0], q[1]]), p[0].map(q => [-q[0], q[1]])];
const ARR_D = [POSES.quieto[0], [[0.27, 1.02], [0.52, 1.40], [0.66, 1.88]]];     // señala arriba con la derecha
const ARR_I = espejo(ARR_D);
const VISERA = [POSES.quieto[0], [[0.27, 1.02], [0.58, 1.32], [0.16, 1.78]]];
const AGACHA = [[[-0.27, 1.02], [-0.44, 0.62], [-0.40, 0.24]], [[0.27, 1.02], [0.50, 0.55], [0.62, 0.10]]];
const ACERCA_I = espejo(ACERCA);
const CRUZA = [[[-0.27, 1.02], [-0.40, 0.70], [0.12, 0.86]], [[0.27, 1.02], [0.40, 0.72], [-0.12, 0.90]]];  // brazos cruzados
const sobre = p => ({ ...p, alto: (p.alto || 0) + SLAB });

// ---------- cámara ----------
k.shots([
  // MIRADOR: las luces ya flotan en el cuadro 0; la cámara viene viajando
  { t: 0, pos: [MX + 1.4, -7.0, 1.5], look: [MX + 0.2, 40, 7.0], foco: 9.8, des: 0.3 },
  { t: 1.9, pos: [MX + 0.1, -3.9, 1.95], look: [MX, 40, 7.6], foco: 6.6, des: 0.3, glide: true },
  { t: 3.5, pos: [MX - 0.5, -3.0, 1.7], look: [MX + 0.6, 44, 14.0], foco: 5.8, des: 0.3, glide: true },
  { t: 5.1, pos: [MX + 0.3, -4.8, 1.9], look: [MX + 0.2, 40, 7.6], foco: 7.5, des: 0.3, glide: true },
  // VAQUERO
  { t: c[1], pos: [VX + 0.9, -4.6, 1.95], look: [VX + 0.9, 8, 1.9], cut: true, des: 0.3 },
  { t: 7.0, pos: [VX - 0.7, -1.5, 2.05], look: [VX - 0.8, 2.7, 1.9], foco: 4.3, des: 0.45, glide: true },
  { t: 9.3, pos: [VX - 0.4, -2.6, 1.6], look: [VX + 0.6, 42, 7.0], foco: 5.3, des: 0.3, glide: true },
  { t: 10.6, pos: [VX + 0.3, -2.0, 1.8], look: [VX + 1.0, 42, 7.4], foco: 5.0, des: 0.3, glide: true },
  { t: 12.1, pos: [VX + 3.9, -1.8, 1.95], look: [VX + 3.95, 5.6, 1.0], des: 0.5, glide: true },
  { t: 13.4, pos: [VX + 4.7, -3.4, 2.0], look: [VX + 4.8, 5.0, 1.7], des: 0.4, glide: true },
  { t: 14.95, pos: [VX + 6.1, -1.7, 2.05], look: [VX + 6.2, 4.2, 1.9], des: 0.45, glide: true },
  // MIRADOR: el mirador oficial y la gente que llega
  { t: c[3], pos: [MX - 1.6, -5.8, 2.1], look: [MX - 1.6, 6, 1.6], cut: true, des: 0.3 },
  { t: 16.7, pos: [MX - 3.9, -1.9, 1.9], look: [MON[0], MON[1], 1.35], des: 0.55, glide: true },
  { t: 18.3, pos: [MX - 0.3, -6.3, 2.1], look: [MX - 0.1, 6, 1.9], foco: 9.0, des: 0.3, glide: true },
  { t: 19.5, pos: [MX + 0.0, -4.6, 1.95], look: [MX, 40, 7.0], foco: 7.4, des: 0.3, glide: true },
  // CAMPAMENTO: los estudiantes, las cámaras, el contador, el auto de prueba
  { t: c[4], pos: [CX - 0.4, -6.2, 2.2], look: [CX - 0.4, 6, 1.7], cut: true, des: 0.3 },
  { t: 21.3, pos: [CX - 0.4, -2.6, 2.05], look: [CX - 0.3, 2.8, 1.8], des: 0.4, glide: true },
  { t: 23.0, pos: [CX - 0.35, 1.0, 1.7], look: [TRI[0][0], TRI[0][1], 1.6], foco: 1.1, des: 1.2, glide: true },
  { t: 23.95, pos: [CX - 2.3, -0.6, 1.9], look: [CX - 2.0, 3.1, 1.35], des: 0.8, glide: true },
  { t: 25.1, pos: [CX - 2.6, -4.6, 2.1], look: [CX - 3.4, 9.5, 1.5], foco: 7.5, des: 0.35, glide: true },
  { t: 26.6, pos: [CX - 0.3, -4.0, 1.95], look: [CX, 40, 4.6], foco: 6.8, des: 0.3, glide: true },
  { t: 27.7, pos: [CX - 2.3, -0.6, 1.9], look: [CX - 2.0, 3.1, 1.35], des: 0.8, glide: true },
  { t: 28.85, pos: [CX - 0.4, -0.5, 3.8], look: [CX - 2, 66, 5.2], des: 0.2, glide: true },
  { t: 29.95, pos: [CX - 0.3, -4.2, 1.9], look: [CX - 0.5, 40, 5.4], foco: 7.0, des: 0.3, glide: true },
  // "eran faros": la toma lejana (único corte de un tirón)
  { t: T.eran - 0.06, pos: [CX - 0.4, -0.5, 3.8], look: [CX - 2, 66, 5.6], des: 0.2 },
  { t: 31.95, pos: [CX - 0.4, -0.4, 3.8], look: [CX - 2, 66, 4.2], des: 0.2, glide: true },
  { t: 32.75, pos: [BX + 0.55, -0.6, 2.0], look: [BX + 0.55, BY, 1.9], des: 0.5, glide: true },
  { t: 34.4, pos: [BX - 0.35, 1.75, 1.95], look: [BX - 0.35, BY, 1.95], des: 0.7, glide: true },
  // MIRADOR: no todos se convencen; el científico; cae la noche
  { t: c[7], pos: [MX + 0.5, -5.6, 2.0], look: [MX + 0.3, 40, 7.0], cut: true, foco: 8.4, des: 0.3 },
  { t: 36.3, pos: [MX + 0.6, -2.4, 2.05], look: [MX + 0.6, 2.8, 2.0], foco: 5.2, des: 0.45, glide: true },
  { t: 37.9, pos: [MX + 0.0, -5.0, 1.75], look: [MX + 0.2, 44, 14.0], foco: 7.8, des: 0.3, glide: true },
  { t: 39.3, pos: [MX + 0.4, -4.8, 1.75], look: [MX + 1.2, 44, 14.0], foco: 7.6, des: 0.3, glide: true },
  { t: 40.6, pos: [MX - 0.3, -5.2, 2.05], look: [MX - 0.3, 4, 1.9], des: 0.35, glide: true },
  { t: 42.3, pos: [MX - 0.75, -2.9, 2.05], look: [MX - 0.75, 2.8, 2.0], foco: 5.6, des: 0.45, glide: true },
  { t: 44.3, pos: [MX + 0.0, -7.2, 1.5], look: [MX + 0.2, 40, 7.0], foco: 10, des: 0.3, glide: true },
  { t: 46.4, pos: [MX + 0.0, -3.9, 1.9], look: [MX, 40, 8.6], foco: 6.7, des: 0.3, glide: true },
  { t: END, pos: [MX - 0.1, -3.6, 1.85], look: [MX, 42, 10.4], foco: 6.4, des: 0.3, glide: true },
]);
// teleobjetivo para la ruta lejana (se cierra el ángulo y vuelve)
const FOV0 = camera.fov, FOVT = 32;
const sv = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
function fovEn(t) {
  let f = 0;
  if (t >= 27.7 && t < 29.95) f = t < 28.85 ? sv((t - 27.7) / 1.15) : 1 - sv((t - 28.85) / 1.1);
  if (t >= T.eran - 0.06 && t < 32.75) f = t < 31.95 ? 1 : 1 - sv((t - 31.95) / 0.8);
  return lerp(FOV0, FOVT, f);
}

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('MÁS AUTOS, MÁS LUCES', T.aparecian - 0.05, T.eran - 0.1, 72);
grande('¡ERAN FAROS!', T.eran + 0.05, T.aire - 0.05, 86);
grande('¿FAROS O ALGO MÁS?', T.faros9 - 0.05, END + 1, 78);
const orbP = (o) => () => o.m.getWorldPosition(new THREE.Vector3());
tag({ text: 'Marfa, Texas', en: [MX - 3.0, 42, 15.5], off: [0, -170], from: 2.55, to: T.dividen - 0.05 });
tag({ text: 'Se dividen', en: orbP(ORB_M[1]), off: [0, -150], from: T.dividen + 0.1, to: T.desap - 0.05 });
tag({ text: '¡Desaparecen!', en: [MX + 0.7, 46, 18.0], off: [0, -150], from: T.desap + 0.15, to: c[1] - 0.05 });
tag({ text: 'Leyenda, 1883', en: () => COW.punto(0, 2.0), off: [300, -190], from: c[1] + 0.25, to: T.cien - 0.15 });
tag({ text: '¿Una fogata?', en: [VX + 1.0, 42, 8.0], off: [0, -170], from: T.fogata, to: T.fueron - 0.25 });
tag({ text: 'Ni cenizas', en: [RING[0], RING[1], 0.2], off: [0, 230], from: T.cenizas + 0.05, to: T.relato - 0.15 });
tag({ text: 'Sin confirmar', en: () => COW.punto(0, 2.0), off: [-60, -300], from: T.relato + 0.1, to: c[3] - 0.1 });
tag({ text: 'Mirador oficial', en: [MON[0], MON[1], SLAB + 1.8], off: [0, -230], from: T.mirador, to: T.gente - 0.3 });
tag({ text: 'Esperan las luces', en: () => T3.punto(0, 2.0), off: [-120, -320], from: T.junta - 0.05, to: c[4] - 0.1 });
tag({ text: 'Estudiantes de física', en: () => E1.punto(0, 2.0), off: [170, -300], from: T.estud, to: T.camaras - 0.25 });
tag({ text: 'Cámaras', en: [TRI[0][0], TRI[0][1], 1.9], off: [-150, -200], from: T.camaras + 0.05, to: T.contador - 0.15 });
tag({ text: 'Contador de autos', en: [CT[0], CT[1], MZ + 0.4], off: [0, -260], from: T.contador + 0.15, to: T.auto - 0.2 });
tag({ text: 'Auto de prueba', en: () => autoP.localToWorld(new THREE.Vector3(0, 0, 1.6)), off: [0, -220], from: T.auto + 0.1, to: c[5] + 0.3 });
tag({ text: 'Lo más raro…', en: () => E2.punto(0, 2.0), off: [-100, -300], from: c[5] + 0.45, to: T.pasaban - 0.3 });
tag({ text: 'Ruta lejana', en: [CX - 2, 66, 0.3], off: [0, 200], from: T.lejana - 0.1, to: T.aparecian - 0.2 });
tag({ text: 'Espejismo', en: [BX, BY - 0.1, BZ + BH / 2 + 0.1], off: [0, -110], from: T.espejismo - 0.1, to: c[7] - 0.05 });
tag({ text: 'No le convence', en: () => T2.punto(0, 2.0), off: [-60, -300], from: T.conformes - 0.2, to: T.reportes + 0.3 });
tag({ text: 'Hacia atrás', en: orbP(ORB_M[0]), off: [0, -150], from: T.atras - 0.05, to: T.apagan - 0.1 });
tag({ text: '¡Se apaga!', en: [MX + 3.7, 40, 14.8], off: [0, -150], from: T.apagan + 0.05, to: c[8] - 0.05 });
tag({ text: 'No todo se explica', en: () => SC.punto(0, 2.0), off: [40, -310], from: T.admiten + 0.1, to: c[9] - 0.05 });
tag({ text: 'Cae la noche…', en: [MX + 0.7, 46, 23.0], off: [0, -40], from: T.noche - 0.05, to: T.flotar - 0.1 });

// ---------- sonidos ----------
sfx(0.05, 'riser', 0.3); sfx(T.dividen, 'pop', 0.35); sfx(T.desap, 'puff', 0.4);
sfx(c[1] + 0.2, 'hiss', 0.25); sfx(T.fueron + 0.1, 'step', 0.35); sfx(T.fueron + 0.45, 'step', 0.35); sfx(T.cenizas, 'thud', 0.35);
sfx(T.contador, 'tap', 0.45); sfx(T.contador + 0.35, 'tap', 0.4); sfx(T.auto - 0.4, 'roll', 0.4);
for (let i = 0; i < 5; i++) sfx(T.pasaban + 0.42 * i, 'tap', 0.35);
sfx(T.eran - 0.6, 'riser_to', 0.85); sfx(T.eran, 'boom', 0.55);
sfx(T.espejismo, 'tap', 0.3); sfx(T.apagan, 'puff', 0.45);
sfx(T.noche, 'riser', 0.3); sfx(T.faros9, 'boom', 0.4);

// ============================== línea de tiempo ==============================
const nocheEn = t => (t >= c[1] && t < c[3]) ? 0.35 : t >= c[9] ? prog(t, T.noche - 0.5, T.noche + 0.9) : 0;
const FLOT = (i, t) => [0.35 * Math.sin(0.7 * t + i * 1.9), 0.4 * Math.sin(1.1 * t + i * 2.3)];
const ORB_BASE = [[MX - 3.0, 42, 15.5], [MX + 0.7, 46, 18.0], [MX + 3.7, 40, 14.8], [MX + 0.7, 46, 18.0]];

function mirador(t, on) {
  gM.visible = on; if (!on) return;
  // ---- las luces ----
  let kk = [0, 0, 0, 0], pos = ORB_BASE.map((b, i) => { const f = FLOT(i, t); return [b[0] + f[0], b[1], b[2] + f[1]]; });
  if (t < c[1]) {                                              // frase 1: flotan, una se divide, desaparecen
    const split = prog(t, T.dividen, T.dividen + 0.8);
    kk = [1, 1, 1, split > 0 ? 1 : 0].map((v, i) => v * (1 - prog(t, T.desap + 0.06 * i, T.desap + 0.3 + 0.06 * i)));
    pos[3] = [pos[1][0] + 2.1 * split, pos[1][1], pos[1][2] - 1.3 * split];
  } else if (t >= c[7]) {
    if (t < c[9]) {                                            // frases 8-9: una va hacia atrás, otra se apaga de golpe
      const ida = prog(t, T.reportes - 0.2, T.atras - 0.05), vuelta = prog(t, T.atras, T.atras + 0.6);
      pos[0] = [pos[0][0] + 2.2 * ida - 3.4 * vuelta, pos[0][1], pos[0][2]];
      kk = [1, 1, t < T.apagan ? 1 : 0, 0];
    } else kk = [0, 1, 2, 3].map(i => i < 3 ? popIn(t, T.luces9 - 0.1 + 0.18 * i, END + 9) : 0);   // frase 10: vuelven
  }
  ORB_M.forEach((o, i) => orb(o, 0.8 * kk[i], ...pos[i]));
  if (t >= T.apagan && t < T.apagan + 0.35) ver(CHISPA, true, ...ORB_BASE[2], 1.6 * (1 - prog(t, T.apagan, T.apagan + 0.35)));
  // ---- la gente ----
  if (t < c[1]) {
    const susto = t > T.desap + 0.1;
    T1.posar(vivo(sobre({ x: MX - 0.75, y: 2.7, cara: susto ? 'sorpresa' : t > T.dividen ? 'sorpresa' : 'feliz', brazos: susto ? ARRIBA : ARR_I, alto: hop(t, T.desap + 0.1, 0.12) }), t, 1));
    T2.posar(vivo(sobre({ x: MX + 0.75, y: 2.8, cara: susto ? 'sorpresa' : 'serio', brazos: susto ? TAPA : ARR_D, alto: hop(t, T.dividen, 0.1) }), t, 2));
    signo(EX[0], t > T.dividen && t < T.desap ? popIn(t, T.dividen, T.desap) : 0, T2, 0.5);
    signo(Q[0], susto ? popIn(t, T.desap + 0.15, c[1] + 0.2) : 0, T1, -0.5);
    signo(Q[1], susto ? popIn(t, T.desap + 0.3, c[1] + 0.2) : 0, T2, 0.5);
  } else if (t < c[4]) {                                       // frase 4: el mirador, llega la gente y espera
    const espera = t > T.junta;
    T1.posar(vivo(sobre({ x: BIN[0] + 0.75, y: 3.2, cara: 'neutro', brazos: TAPA, inclina: 6 }), t, 1));
    T2.posar(vivo(sobre({ x: MX + 0.25, y: 2.8, cara: t > T.gente ? 'feliz' : 'sonrisa', brazos: t < T.gente ? mezclar(POSES.quieto, POSES.senala, prog(t, T.mirador, T.mirador + 0.3)) : espera ? 'jarras' : 'saludo', alto: hop(t, T.gente, 0.1) }), t, 2));
    const w3 = camina(t, T.gente - 0.5, T.junta + 0.2, MX + 4.6, MX + 1.6, 2.9), wk = camina(t, T.gente - 0.3, T.junta + 0.3, MX - 4.2, MX - 1.05, 2.4);
    T3.posar(vivo(sobre({ ...w3, cara: espera ? 'sonrisa' : 'feliz', brazos: w3.brazos || (espera ? VISERA : 'quieto') }), t, 3));
    KID.posar(vivo(sobre({ ...wk, cara: 'feliz', brazos: wk.brazos || (espera ? ARR_D : 'saludo'), alto: (wk.alto || 0) + (espera ? hop(t, T.junta + 0.4, 0.1) : 0) }), t, 4));
  } else if (t >= c[7]) {                                      // frases 8-10
    const sc = camina(t, c[8] - 0.1, c[8] + 0.8, MX - 3.8, MX - 0.75, 2.35);
    const sorpresa = t > T.atras - 0.1 && t < c[8];
    T1.posar(vivo(sobre({ x: MX - 2.05, y: 2.8, cara: sorpresa ? 'sorpresa' : t > T.faros9 ? 'sorpresa' : 'neutro', brazos: t > c[9] ? ARR_I : sorpresa ? TAPA : 'quieto' }), t, 1));
    T2.posar(vivo(sobre({ x: MX + 0.6, y: 2.8, cara: t < T.reportes ? 'enojado' : sorpresa ? 'sorpresa' : t > T.faros9 ? 'canchero' : 'serio', brazos: t < T.reportes ? CRUZA : sorpresa ? ARRIBA : t > c[9] ? ARR_D : 'jarras',
      ladeo: t > T.conformes - 0.2 && t < T.reportes ? 12 * Math.sin(t * 7) : 0 }), t, 2));
    T3.posar(vivo(sobre({ x: MX + 1.95, y: 2.95, cara: sorpresa ? 'sorpresa' : 'neutro', brazos: sorpresa ? ARR_D : t > c[9] ? VISERA : 'quieto' }), t, 3));
    KID.posar(vivo(sobre({ x: MX + 2.6, y: 2.45, cara: t > T.apagan - 0.1 ? 'sorpresa' : 'feliz', brazos: t > c[9] ? ARRIBA : ARR_D, alto: hop(t, T.apagan, 0.14) + hop(t, T.luces9, 0.12) }), t, 4));
    if (t >= c[8] - 0.1) {
      const encoge = prog(t, T.explica - 0.35, T.explica);
      SC.posar(vivo(sobre({ ...sc, cara: t > T.explica - 0.2 ? 'triste' : t > T.admiten ? 'serio' : 'normal', brazos: sc.brazos || (t > c[9] ? mezclar(ENCOGE, POSES.quieto, prog(t, c[9], c[9] + 0.5)) : mezclar(POSES.quieto, ENCOGE, encoge)) }), t, 5));
      signo(Q[2], t > T.explica - 0.2 ? popIn(t, T.explica - 0.2, END + 9) : 0, SC, -0.5);
    }
    signo(Q[0], t > T.conformes && t < T.reportes ? popIn(t, T.conformes, T.reportes) : 0, T2, 0.5);
    signo(EX[1], t > T.apagan && t < c[8] ? popIn(t, T.apagan, c[8]) : 0, KID, 0.5, 0.5);
    signo(Q[3], t > T.faros9 ? popIn(t, T.faros9, END + 9) : 0, T1, -0.5);
    signo(Q[4], t > T.algo - 0.2 ? popIn(t, T.algo - 0.2, END + 9) : 0, T2, 0.5);
  }
}

function vaquero(t, on) {
  gV.visible = on; if (!on) return;
  LLAMA.forEach((m, i) => llamaEn(m, t, FOG[0] + (i - 1) * 0.16, FOG[1] - 0.05 * i, 0.12, [0.75, 0.55, 0.5][i], i * 2));
  HUMO.forEach((m, i) => { const u = (t * 0.45 + i / 6) % 1; ver(m, true, FOG[0] + 0.15 * Math.sin(t + i) + 0.3 * u, FOG[1] + 0.1, 0.9 + 2.4 * u, 0.3 + 0.7 * u, 0.3 + 0.7 * u, 0.5 * (1 - u)); });
  luzFogon.intensity = 5 * (1 + 0.18 * Math.sin(t * 13) + 0.1 * Math.sin(t * 29));
  // la luz lejana: titila como un fuego
  const tit = 1 - 0.35 * (Math.sin(t * 9) > 0.6 ? 1 : 0) + 0.08 * Math.sin(t * 23);
  orb(LEJOS, 0.75 * popIn(t, c[1] + 0.15, T.fueron + 0.4) * tit, VX + 1.0 + 0.1 * Math.sin(t * 1.3), 42, 7.5 + 0.12 * Math.sin(t * 1.9), 5.5, 0.85);
  // el vaquero, los dos vecinos, la caminata hasta el círculo de piedras
  const W0 = T.fueron - 0.25, W1 = T.cenizas - 0.25;
  const cw = camina(t, W0, W1 + 0.75, VX - 0.9, VX + 6.6, lerp(2.6, 3.6, prog(t, W0, W1 + 0.75)));
  const s1 = camina(t, W0 + 0.05, W1, VX + 2.2, VX + 2.95, lerp(4.4, 5.3, prog(t, W0, W1)));
  const s2 = camina(t, W0 + 0.15, W1, VX + 3.25, VX + 5.1, lerp(4.0, 5.6, prog(t, W0, W1)));
  const ve = t > T.vaquero - 0.2, visera = t > T.cien - 0.3 && t < W0;
  COW.posar(vivo({ ...cw, cara: t > T.relato ? 'triste' : t > T.cenizas ? 'sorpresa' : visera ? 'serio' : ve ? 'sorpresa' : 'normal',
    brazos: cw.brazos || (t > T.relato ? mezclar(POSES.quieto, ENCOGE, prog(t, T.relato, T.relato + 0.3)) : visera ? VISERA : ve ? ARR_D : 'quieto'), alto: (cw.alto || 0) + hop(t, T.vaquero, 0.1) }, t, 1));
  const agacha = prog(t, W1, W1 + 0.3);
  S1.posar(vivo({ ...s1, cara: t > T.cenizas ? 'sorpresa' : t > T.fogata ? 'serio' : 'normal', brazos: s1.brazos || (t > W1 ? mezclar(POSES.quieto, AGACHA, agacha) : t > T.fogata ? 'jarras' : 'quieto'),
    alto: (s1.alto || 0) - 0.3 * agacha, inclina: 10 * agacha }, t, 2));
  S2.posar(vivo({ ...s2, cara: t > T.relato ? 'canchero' : t > T.cenizas ? 'serio' : 'neutro', brazos: s2.brazos || (t > T.cenizas + 0.2 ? mezclar(POSES.quieto, ENCOGE, prog(t, T.cenizas + 0.2, T.cenizas + 0.5)) : 'quieto') }, t, 3));
  signo(Q[0], t > T.vaquero + 0.4 && t < T.fogata ? popIn(t, T.vaquero + 0.4, T.fogata) : 0, COW, 0.5);
  signo(EX[0], t > T.cenizas && t < c[3] ? popIn(t, T.cenizas, c[3]) : 0, S1, -0.5);
  signo(Q[1], t > T.relato + 0.2 ? popIn(t, T.relato + 0.2, c[3] + 0.3) : 0, S2, 0.5);
  signo(Q[2], t > T.confirmar ? popIn(t, T.confirmar, c[3] + 0.3) : 0, COW, -0.5);
}

function campamento(t, on) {
  gC.visible = on; if (!on) return;
  REC.forEach(r => { r.visible = Math.sin(t * 5) > -0.2; });
  // el auto de prueba
  const llega = clamp01((t - (T.auto - 1.6)) / 1.85), ease = 1 - (1 - llega) ** 3;
  autoP.position.set(CX + 16 - 22.5 * ease, RY - 1.6, 0);
  farosP.forEach((m, i) => ver(m, true, i ? 0.55 : -0.55, -2.32, 0.66, 0.9, 0.9, 0.9));
  // los autos de la ruta lejana y sus luces
  let n = 0;
  autoLejos.forEach((g, i) => { const p = posLejos(i, t); g.visible = !!p;
    g.userData.halos.forEach((h, j) => { if (!p) { h.visible = false; return; } const v = g.localToWorld(new THREE.Vector3(2.2, j ? 0.6 : -0.6, 0.75)); ver(h, true, ...toBl(v), 1.6, 1.6, 0.9); });
    if (p) g.position.set(p.x, p.y, 0); });
  // las luces que flotan: aparecen con los autos (frase 6) y en "eran faros" bajan a los faros
  const baja = prog(t, T.eran - 0.02, T.eran + 0.8);
  ORB_C.forEach((o, i) => {
    const t0 = i < 5 ? T.pasaban + 0.42 * i : T.luces5, p = posLejos(i + 1, t);
    const kk = t < c[5] || t > T.aire + 0.4 || !p ? 0 : popIn(t, t0, T.aire + 0.4);
    if (kk > 0.01) n++;
    if (!p) { orb(o, 0); return; }
    const z0 = 9.0 + (i % 3) * 1.6 + 0.5 * Math.sin(t * 1.3 + i);
    orb(o, 0.75 * kk * (1 - 0.6 * baja), p.x + FU.x * 2.2, p.y + FU.y * 2.2, lerp(z0, 0.75, baja), 5, 0.85);
  });
  contar(t < c[5] ? (t > T.contador ? Math.min(3, 1 + Math.floor((t - T.contador) / 0.35)) : 0) : 3 + n);
  BOTON.position.z = MZ + 0.34 - ((t > T.contador && t < T.contador + 1.2 && (t - T.contador) % 0.35 < 0.12) || (t > T.pasaban && t < T.aparecian + 0.4 && (t - T.pasaban) % 0.42 < 0.12) ? 0.025 : 0);
  // el pizarrón: el punto viaja por el rayo curvo; lo que "ve" el ojo aparece en "deforma"
  const u = ((t - T.aire) / 1.4) % 1;
  ver(PUNTO, t > T.aire, ...rayAt(u), 0.16, 0.16, 1);
  const ap = t > T.deforma - 0.1 ? back(lin(t, T.deforma - 0.1, T.deforma + 0.25)) : 0;
  APAR.visible = ap > 0.01; APAR.material.opacity = Math.min(1, ap);
  // la gente
  const pulsa = t > T.contador - 0.3 && t < c[5] || (t > T.pasaban - 0.2 && t < T.aparecian + 0.3);
  const susto = t > T.aparecian - 0.1;
  E1.posar(vivo({ x: CX - 1.55, y: 2.75, cara: t > T.eran ? 'sorpresa' : susto ? 'sorpresa' : t > T.raro ? 'serio' : pulsa ? 'canchero' : 'feliz',
    brazos: susto ? (t > T.eran ? ARRIBA : ARR_D) : pulsa ? ACERCA_I : t < T.camaras ? mezclar(POSES.quieto, POSES.jarras, 0.5 + 0.5 * Math.sin(t * 6)) : 'quieto', alto: hop(t, T.estud, 0.1) + hop(t, T.eran, 0.12) }, t, 1));
  E2.posar(vivo({ x: CX + 0.95, y: 2.85, cara: t > T.eran ? 'sorpresa' : susto ? 'sorpresa' : t > T.raro - 0.2 ? 'serio' : 'sonrisa',
    brazos: t > T.eran ? TAPA : susto ? ARR_I : t > T.camaras - 0.2 && t < T.contador ? POSES.senala : t > T.auto - 0.2 && t < c[5] ? 'saludo' : 'quieto', alto: hop(t, T.camaras, 0.1) + hop(t, T.aparecian, 0.12) }, t, 2));
  if (t > T.aire - 0.6) SC.posar(vivo({ x: BX + 1.45, y: 3.7, cara: t > T.espejismo ? 'feliz' : 'serio', brazos: t > T.deforma - 0.2 && t < T.espejismo - 0.3 ? espejo(POSES.senala) : t >= T.espejismo - 0.3 ? 'jarras' : mezclar(POSES.quieto, POSES.jarras, 0.5 + 0.5 * Math.sin(t * 6)) }, t, 5));
  signo(EX[2], t > T.raro && t < T.pasaban ? popIn(t, T.raro, T.pasaban) : 0, E2, -0.5);
  signo(EX[3], t > T.aparecian && t < T.eran ? popIn(t, T.aparecian, T.eran) : 0, E1, 0.5);
}

k.run(t => {
  camera.fov = fovEn(t); camera.updateProjectionMatrix();
  domo.position.copy(camera.position);
  TODOS.forEach(p => p.posar(oculto));
  [...Q, ...EX, CHISPA, PUNTO, ...LLAMA, ...HUMO].forEach(m => { m.visible = false; });
  // atardecer -> noche
  const N = nocheEn(t);
  cieloU.uN.value = N; velo.style.opacity = (0.42 * N).toFixed(3);
  luz.intensity = lerp(6.2, 2.6, N); scene.environmentIntensity = lerp(0.33, 0.18, N); scene.fog.color.copy(FOG0).lerp(FOGN, N);
  const x = camera.position.x;
  mirador(t, Math.abs(x - MX) < 30); vaquero(t, Math.abs(x - VX) < 30); campamento(t, Math.abs(x - CX) < 30);
});
