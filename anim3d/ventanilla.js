// "Su AUTO cayó a un lago… y lo único que podía ahogarlo era pedir ayuda" (faceless, lote l2d-2).
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Un solo decorado, LAGO (0): el agua (con dibujo de ondas animado), un muelle de madera a la izquierda con el
// pescador, el auto azul flotando y hundiéndose (de costado: la puerta del conductor mira a cámara), la otra orilla
// con árboles, lomas y casitas. El conductor (remera naranja) y el pescador (mameluco verde, gorra azul, barba gris).
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, decorado, back, popIn, hop, settle, vivo, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';

const k = await montar('ventanilla');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, texto, traer, personaje, en } = L;
const azar = rng(57), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const CX = 1.2, CY = 3.0;                              // el auto (centro); la puerta del conductor mira a -y
const PMX = -4.6, PMY0 = -16, PMY1 = 5.4, PMZ = 0.92;  // el muelle: centro en x, de dónde a dónde en y, alto de la tabla
const NX = -3.95, NY = 4.3;                            // el pescador, en la punta del muelle

// ---------- tiempos ----------
const SPLASH = 0.42;
const unicoT = at('unico'), telT = at('telefono', c[0]);
const minutoT = at('minuto', c[1]);
const gritaT = at('grita', c[2]), quedeseT = at('quedese', c[2]), emergT = at('emergencias', c[2]);
const hundeT = at('hunde', c[3]), llegueT = at('llegue', c[3]);
const sueltaT = at('suelta', c[4]), empujaT = at('empuja', c[4]);
const mueveT = at('mueve', c[5]);
const aprietaT = at('aprieta', c[6]), manoT = at('mano', c[6]);
const electT = at('electrica', c[7]), pocoT = at('poco', c[7]);
const cintT = at('cinturon', c[8]), bajaT = at('baja', c[8]), fondoT = at('fondo', c[8]);
const chorrosT = at('chorros', c[9]), rapidoT = at('rapido', c[9]);
const miedoT = at('miedo', c[10]), meterseT = at('meterse', c[10]);
const tapaT = at('tapa', c[11]), marcoT = at('marco', c[11]), salidaT = at('salida', c[11]);
const pasaT = at('pasa', c[12]), huecoT = at('hueco', c[12]), bordeT = at('borde', c[12]);
const pateaT = at('patea', c[13]), desapT = at('desaparece', c[13]);
const bajaTelT = at('baja', c[14]), esperandoT = at('esperando', c[14]);
const lagoT = at('lago', c[15]), llamadaT = at('llamada', c[15]);
const VID0 = bajaT, VID1 = fondoT + 0.35;              // la ventanilla baja
const S0 = pasaT + 0.1, S1 = bordeT + 0.5;             // sale por el hueco

// cuánto se hundió el auto (z del grupo) y cuánto cabecea (nariz abajo)
const hundido = t => {
  if (t < SPLASH) return lerp(1.5, 0.0, (t / SPLASH) ** 2);
  const rebote = -0.66 - 0.22 * Math.exp(-(t - SPLASH) * 3.5) * Math.cos((t - SPLASH) * 7);
  return rebote - 0.04 * prog(t, c[1], c[4]) - 0.05 * prog(t, c[4], c[9]) - 0.14 * prog(t, chorrosT, c[11]) - 0.05 * prog(t, c[11], S0)
    - 0.30 * prog(t, S1 - 0.3, c[13] + 0.6) - 2.6 * prog(t, c[13] + 0.6, desapT + 0.5) ** 1.6;
};
const cabeceo = t => t < SPLASH ? 0.22 * (1 - t / SPLASH) + 0.04 : 0.05 + 0.05 * Math.exp(-(t - SPLASH) * 3) * Math.sin((t - SPLASH) * 6) + 0.06 * prog(t, c[9], S1) + 0.10 * prog(t, c[13], desapT);
const agua0 = t => 0.98 + 0.03 * prog(t, c[3], c[9]) + 0.26 * prog(t, chorrosT - 0.4, c[11] + 0.6);   // el agua de adentro (altura local)

// ---------- materiales ----------
const [tablas, tablas2, revoque0, revoque1, revoque2, ladrillo, vereda] = await Promise.all([
  L.pbr('brown_planks_05', 0.45), L.pbr('brown_planks_05', 0.45, [0.85, 0.78, 0.72]),
  L.pbr('beige_wall_001', 0.25, [1.9, 1.6, 1.15]), L.pbr('beige_wall_001', 0.25, [1.3, 1.6, 1.5]), L.pbr('beige_wall_001', 0.25, [1.9, 1.3, 1.1]),
  L.pbr('brick_wall_001', 0.3, [1.7, 1.45, 1.3]), L.pbr('asphalt_02', 0.25, [1.05, 1.0, 0.95])]);
const revoque = [revoque0, revoque1, revoque2];
const marco = liso([0.10, 0.16, 0.14], 0.5), vidrio = liso([0.03, 0.04, 0.05], 0.06, [0.55, 0.80, 1.0], 0.35);
const negro = toon([0.08, 0.08, 0.10], 0.7), gris = toon([0.62, 0.65, 0.70], 0.7), blanco = toon([0.96, 0.96, 0.94], 0.8);
const autoMat = toon([0.10, 0.42, 0.88], 0.72), autoOsc = toon([0.06, 0.26, 0.62], 0.72), interior = toon([0.10, 0.11, 0.16], 0.8), asiento = toon([0.30, 0.32, 0.40], 0.75);
const cromo = toon([0.82, 0.84, 0.88], 0.62), vidrioL = toon([0.17, 0.27, 0.40], 0.8), brillo = toon([0.62, 0.78, 0.92], 0.9), rojoT = toon([0.86, 0.16, 0.12], 0.72);
const faro = plano([1.0, 0.93, 0.55]), cinturonM = toon([0.12, 0.12, 0.14], 0.7);
const madera = toon([0.50, 0.34, 0.20], 0.7), maderaOsc = toon([0.32, 0.22, 0.14], 0.7), pasto = toon([0.30, 0.62, 0.16], 0.7), pastoOsc = toon([0.18, 0.44, 0.12], 0.7);
const loma = [toon([0.36, 0.62, 0.22], 0.75), toon([0.28, 0.54, 0.20], 0.75), toon([0.44, 0.66, 0.26], 0.75)];
const tierra = toon([0.62, 0.50, 0.34], 0.75), junco = toon([0.34, 0.56, 0.18], 0.7), juncoP = toon([0.42, 0.26, 0.14], 0.7), hojaLago = toon([0.24, 0.55, 0.20], 0.75);
const tejas = [toon([0.75, 0.22, 0.14], 0.7), toon([0.55, 0.20, 0.16], 0.7), toon([0.35, 0.36, 0.42], 0.7)];
const flechaM = toon([0.55, 0.85, 1.0], 0.95);
// vidrio de la ventanilla del conductor: se ve al conductor a través
const vidrioV = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.55, 0.75, 0.95), transparent: true, opacity: 0.14, depthWrite: false });
const vidrioBorde = toon([0.75, 0.88, 1.0], 0.9);

// el agua: color de dibujo con ondas claras que se mueven (y un hueco donde está la cabina seca)
const AGUAS = [];
function aguaMat(base, claro, brilla, hueco = false) {
  const m = new THREE.ShaderMaterial({ fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, uHueco: { value: new THREE.Vector4(0, 0, 0, 0) },
      uA: { value: new THREE.Color().setRGB(...base) }, uB: { value: new THREE.Color().setRGB(...claro) }, uC: { value: new THREE.Color().setRGB(...brilla) } }]),
    vertexShader: `
      #include <common>
      #include <fog_pars_vertex>
      varying vec3 vW;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
        vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float uT; uniform vec4 uHueco; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; varying vec3 vW;
      #include <common>
      #include <fog_pars_fragment>
      void main() {
        vec2 p = vec2(vW.x, -vW.z);
        if (p.x > uHueco.x && p.x < uHueco.y && p.y > uHueco.z && p.y < uHueco.w) discard;
        float a = sin(p.x * 1.7 + 1.6 * sin(p.y * 0.9 + uT * 0.7) + uT * 0.9);
        float b = sin(p.y * 2.3 + 1.3 * sin(p.x * 0.8 - uT * 0.6) - uT * 0.8);
        float f = clamp(1.0 - length(fwidth(p)) * 2.5, 0.0, 1.0);
        float w = a * b * f;
        vec3 col = uA * (0.93 + 0.07 * sin(p.x * 0.13 + p.y * 0.09));
        col = mix(col, uB, smoothstep(0.30, 0.40, w));
        col = mix(col, uC, smoothstep(0.80, 0.86, w));
        col = mix(col, uA * 0.82, 1.0 - smoothstep(-0.62, -0.52, w));
        gl_FragColor = vec4(col, 1.0);
        #include <fog_fragment>
      }` });
  AGUAS.push(m); return m;
}
await Promise.all([L.cargarPiezas(), L.cargarObjetos(['Barrel_01', 'wooden_crate_01', 'wooden_bucket_01', 'metal_trash_can'])]);
const { bolaTex, figura, ver, manoMundo } = efectos(L);
const { arbol, HOJA, copas } = decorado(L, { marco, vidrio, repisa: ladrillo });
const anilloMat = (op = 0.8) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.5, 1.7, 1.8), transparent: true, opacity: op, depthWrite: false, fog: false, side: THREE.DoubleSide });

// ============================== LAGO ==============================
const gLago = en(new THREE.Group()); mundo.add(gLago);
const lagoM = aguaMat([0.07, 0.34, 0.50], [0.14, 0.50, 0.66], [0.70, 0.90, 1.0], true);
const lago = caja([700, 700, 0.1], [0, 200, -0.05], lagoM); lago.receiveShadow = false; lago.castShadow = false;
// la orilla de acá (detrás de la cámara) y la de enfrente
caja([300, 30, 0.6], [0, -33, 0.1], pasto); caja([300, 4, 0.5], [0, -17.5, 0.0], tierra);
caja([400, 30, 0.8], [0, 78, 0.2], pasto); caja([400, 3, 0.6], [0, 63, 0.05], tierra);
for (let i = 0; i < 9; i++) { const g = new THREE.SphereGeometry(1, 24, 14), m = new THREE.Mesh(g, loma[i % 3]);
  m.scale.set(entre(22, 38), entre(10, 16), entre(6, 13)); m.position.set(-110 + i * 27 + entre(-6, 6), entre(98, 115), -1); gLago.add(m); }
for (let i = 0; i < 26; i++) arbol(-70 + i * 5.6 + entre(-1.5, 1.5), entre(68, 74), entre(4.5, 7.5), HOJA, gLago);
for (let i = 0; i < 6; i++) { const x = -38 + i * 14 + entre(-3, 3), y = entre(80, 86), h = entre(3.6, 5);
  caja([5, 5, h], [x, y, h / 2 + 0.6], revoque[i % 3]); const techo = caja([5.6, 5.6, 0.5], [x, y, h + 0.85], tejas[i % 3]);
  for (const dx of [-1.2, 1.2]) { caja([1.1, 0.1, 1.2], [x + dx, y - 2.55, h / 2 + 0.8], marco); caja([0.9, 0.12, 1.0], [x + dx, y - 2.53, h / 2 + 0.8], vidrio); } }
for (const [x, y, a] of [[-14, -20, 6], [-8, -22, 7], [6, -21, 6.5], [13, -20, 7.2]]) arbol(x, y, a, HOJA, gLago);
// juncos y hojas flotantes
const juncos = [];
const mata = (x, y, n = 9) => { for (let i = 0; i < n; i++) { const h = entre(0.9, 1.7), m = cil(0.025, h, [x + entre(-0.5, 0.5), y + entre(-0.4, 0.4), h / 2 - 0.1], junco, 6);
  m.userData = { f: entre(0, 6) }; juncos.push(m); if (i % 3 === 0) cil(0.05, 0.22, [m.position.x, m.position.y, h - 0.05], juncoP, 8); } };
for (const [x, y] of [[-6.4, -12], [-6.2, -6], [-6.5, 0.5], [-2.8, -13], [3, -14.5], [7, -15], [-10, -14], [10.5, 60.5], [-12, 60], [20, 61], [-28, 61]]) mata(x, y, 11);
for (let i = 0; i < 22; i++) { const r = entre(0.18, 0.32), m = cil(r, 0.02, [entre(-8.5, -2.5) + (i % 2 ? 0 : 8), entre(-12, -2) + (i % 3) * 3, 0.012], hojaLago, 14); m.castShadow = false; }
// el muelle: tablas sobre pilotes, baranda y escalera
caja([2.3, PMY1 - PMY0, 0.14], [PMX, (PMY0 + PMY1) / 2, PMZ - 0.07], tablas);
for (let i = 0; i < Math.floor((PMY1 - PMY0) / 0.5); i++) caja([2.32, 0.03, 0.02], [PMX, PMY0 + 0.25 + i * 0.5, PMZ + 0.005], maderaOsc);
for (let y = PMY0 + 0.4; y < PMY1; y += 2.4) for (const s of [-1, 1]) { cil(0.13, 3.2, [PMX + s * 1.05, y, PMZ - 1.55], maderaOsc, 10); caja([2.3, 0.18, 0.14], [PMX, y, PMZ - 0.24], madera); }
for (let y = PMY0 + 0.4; y < PMY1 - 0.5; y += 2.4) cil(0.05, 1.0, [PMX - 1.08, y, PMZ + 0.5], madera, 8);
caja([0.08, PMY1 - PMY0 - 0.6, 0.1], [PMX - 1.08, (PMY0 + PMY1) / 2 - 0.3, PMZ + 1.0], madera);
for (const s of [-0.35, 0.35]) cil(0.035, 1.5, [PMX + 1.12, PMY1 - 1.6 + s, PMZ - 0.3], gris, 8);
for (let i = 0; i < 4; i++) caja([0.06, 0.78, 0.04], [PMX + 1.13, PMY1 - 1.6, PMZ - 0.85 + i * 0.3], gris);
traer('wooden_bucket_01', [PMX - 0.6, PMY1 - 0.9, PMZ], 0.4, 0.9); traer('wooden_crate_01', [PMX - 0.55, PMY1 - 3.2, PMZ], 0.3, 0.9); traer('Barrel_01', [PMX - 0.6, PMY1 - 6.5, PMZ], 0.6);
// la caña apoyada en la baranda, con la línea al agua
const cana = cil(0.022, 2.6, [0, 0, 0], negro, 6); cana.position.set(PMX - 0.95, PMY1 - 2.2, PMZ + 1.2); cana.rotation.set(rad(-25), rad(38), 0);
L.cable([PMX - 0.2, PMY1 - 1.2, PMZ + 2.25], [PMX + 1.8, PMY1 + 0.6, 0.0], 0.4, 0.005, liso([0.9, 0.9, 0.9], 0.5));
const cartelM = caja([1.3, 0.08, 0.55], [PMX - 0.4, PMY0 + 6, PMZ + 1.5], blanco); cil(0.04, 1.3, [PMX - 0.4, PMY0 + 6.05, PMZ + 0.65], madera, 6);
const letrero = texto('PESCA', 0.24, '#1d5fa8'); letrero.position.set(PMX - 0.4, PMY0 + 5.95, PMZ + 1.5);
// un bote amarrado del otro lado del muelle
const bote = new THREE.Group(); gLago.add(bote); en(bote);
caja([1.4, 3.4, 0.5], [0, 0, 0.1], rojoT); caja([1.2, 3.2, 0.1], [0, 0, 0.32], madera); caja([1.42, 0.12, 0.12], [0, 0, 0.36], blanco);
for (const y of [-0.7, 0.6]) caja([1.2, 0.3, 0.06], [0, y, 0.38], maderaOsc);
en(gLago); bote.position.set(PMX - 2.3, PMY1 - 5.5, 0); bote.rotation.z = rad(6);
// boya
const boya = new THREE.Group(); gLago.add(boya); en(boya);
const boyaC = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 10), toon([1.0, 0.55, 0.08], 0.7)); boyaC.scale.z = 0.8; boyaC.castShadow = true; boya.add(boyaC);
caja([0.66, 0.66, 0.08], [0, 0, 0.05], blanco);
en(gLago);

// ---- el auto: gAP = posición y giro (la puerta del conductor, x local +, mira a -y), gAuto = cabeceo ----
const gAP = new THREE.Group(); gLago.add(gAP); gAP.position.set(CX, CY, 0); gAP.rotation.z = rad(-90);
const gAuto = new THREE.Group(); gAP.add(gAuto); en(gAuto);
const rcaja = (s, loc, mat, r, padre = gAuto) => { const m = new THREE.Mesh(new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(r, ...s.map(v => v / 2 - 0.001))), mat);
  m.castShadow = m.receiveShadow = true; m.position.set(...loc); padre.add(m); return m; };
rcaja([1.9, 4.0, 0.62], [0, 0, 0.69], autoMat, 0.2); rcaja([1.96, 4.06, 0.16], [0, 0, 0.42], autoOsc, 0.07);
for (const s of [-1, 1]) caja([0.02, 3.2, 0.07], [s * 0.955, -0.05, 0.86], blanco);
for (const y of [-2.06, 2.06]) rcaja([2.02, 0.16, 0.18], [0, y, 0.44], cromo, 0.07);
for (const s of [-1, 1]) { caja([0.32, 0.04, 0.14], [s * 0.7, 2.02, 0.8], rojoT); }
const ruedas = [];
for (const s of [-1, 1]) for (const y of [-1.25, 1.25]) { const r = cil(0.38, 0.26, [s * 0.92, y, 0.38], negro, 20); r.rotation.y = Math.PI / 2; const tt = cil(0.19, 0.28, [s * 0.92, y, 0.38], gris, 14); tt.rotation.y = Math.PI / 2; ruedas.push(r, tt);
  caja([0.12, 1.0, 0.1], [s * 0.93, y, 0.82], autoOsc); }
caja([0.95, 0.05, 0.24], [0, -2.01, 0.76], negro);
for (const s of [-1, 1]) { const f = cil(0.16, 0.06, [s * 0.68, -2.0, 0.8], faro, 16); f.rotation.x = Math.PI / 2; f.castShadow = false; }
caja([1.5, 1.2, 0.03], [0, -1.35, 1.01], autoMat);
caja([1.5, 0.05, 0.85], [0, -0.74, 1.45], brillo, [rad(-28), 0, 0]);                   // parabrisas
caja([1.5, 0.05, 0.8], [0, 1.52, 1.45], vidrioL, [rad(25), 0, 0]);                      // luneta
rcaja([1.8, 2.34, 0.12], [0, 0.4, 1.95], autoMat, 0.05); rcaja([1.5, 2.0, 0.04], [0, 0.4, 2.0], autoOsc, 0.018);
for (const s of [-1, 1]) for (const y of [-0.72, 0.45, 1.5]) caja([0.1, 0.12, 0.95], [s * 0.86, y, 1.47], autoMat);
caja([0.04, 1.0, 0.88], [-0.86, -0.15, 1.47], vidrioL); caja([0.04, 0.95, 0.88], [-0.86, 0.98, 1.47], vidrioL);
caja([0.1, 2.3, 0.1], [0.86, 0.4, 1.0], autoMat);                                        // zócalo de las ventanillas
// la ventanilla de atrás (no se baja: ahí se muestra el agua que aprieta el vidrio)
const vAtras = caja([0.03, 0.92, 0.84], [0.875, 0.98, 1.47], vidrioV); vAtras.castShadow = false;
caja([0.03, 0.06, 0.5], [0.89, 1.3, 1.5], vidrioBorde, [rad(-30), 0, 0]);
// interior: asientos, volante, cinturón
caja([1.74, 0.08, 0.95], [0, 1.55, 1.42], interior); caja([1.7, 2.3, 0.06], [0, 0.4, 0.99], interior); caja([0.04, 2.3, 0.9], [-0.84, 0.4, 1.45], interior);
for (const s of [-1, 1]) { caja([0.6, 0.6, 0.14], [s * 0.38, 0.0, 1.12], asiento); caja([0.6, 0.14, 0.75], [s * 0.38, 0.26, 1.45], asiento); caja([0.34, 0.1, 0.22], [s * 0.38, 0.27, 1.88], asiento); }
const volante = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 22).rotateX(Math.PI / 2), negro); volante.position.set(0.36, -0.5, 1.32); volante.rotation.x = rad(-20); gAuto.add(volante);
caja([1.7, 0.4, 0.3], [0, -0.62, 1.15], interior);
// el agua de adentro (sube cuando entra a chorros)
const aguaInM = aguaMat([0.08, 0.36, 0.52], [0.16, 0.52, 0.68], [0.70, 0.90, 1.0]);
const aguaIn = caja([1.66, 2.25, 1.0], [0, 0.42, 0.5], aguaInM); aguaIn.castShadow = false;
// la puerta del conductor (bisagra adelante); su vidrio baja
const puerta = new THREE.Group(); puerta.position.set(0.97, -0.72, 0); gAuto.add(puerta);
caja([0.06, 1.16, 0.62], [0, 0.58, 0.70], autoMat, [0, 0, 0], puerta); caja([0.07, 1.16, 0.1], [0, 0.58, 0.44], autoOsc, [0, 0, 0], puerta);
caja([0.065, 1.16, 0.07], [0, 0.58, 0.86], blanco, [0, 0, 0], puerta); caja([0.05, 0.22, 0.05], [0.04, 0.95, 0.88], gris, [0, 0, 0], puerta);
const vidrioP = new THREE.Group(); puerta.add(vidrioP);
const vp = caja([0.03, 1.02, 0.86], [-0.02, 0.6, 1.46], vidrioV, [0, 0, 0], vidrioP); vp.castShadow = false;
caja([0.035, 1.02, 0.05], [-0.02, 0.6, 1.88], vidrioBorde, [0, 0, 0], vidrioP);
// el cinturón (diagonal sobre el conductor) y el botón de la ventanilla
const cint = caja([0.03, 0.06, 0.5], [0.62, -0.2, 1.08], cinturonM, [rad(-38), 0, 0]);
const boton = caja([0.05, 0.12, 0.05], [0.9, -0.05, 1.05], rojoT);
en(gLago);
// espuma en la línea de flotación (sigue al auto)
const espuma = new THREE.Group(); gLago.add(espuma); en(espuma);
const espumaM = toon([0.96, 0.98, 1.0], 0.95), espumas = [];
for (let i = 0; i < 26; i++) { const lado = i % 4, u = entre(-1, 1);
  const pos = lado === 0 ? [u * 2.05, -1.02] : lado === 1 ? [u * 2.05, 1.02] : lado === 2 ? [-2.12, u * 0.98] : [2.12, u * 0.98];
  const m = cil(entre(0.1, 0.2), 0.03, [pos[0], pos[1], 0.02], espumaM, 12); m.scale.set(lado < 2 ? 1.8 : 1, lado < 2 ? 1 : 1.8, 1); m.castShadow = false; m.userData = { f: entre(0, 6) }; espumas.push(m); }
en(gLago);
// anillos de ondas alrededor del auto y del nadador
const ondas = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.0, 72), anilloMat()); m.renderOrder = 1; m.visible = false; gLago.add(m); return m; });
// flechas del agua que aprieta (puerta y ventanilla de atrás)
const flechaGeo = (() => { const s = new THREE.Shape(); s.moveTo(-0.12, -0.45); s.lineTo(0.12, -0.45); s.lineTo(0.12, 0.05); s.lineTo(0.3, 0.05); s.lineTo(0, 0.45); s.lineTo(-0.3, 0.05); s.lineTo(-0.12, 0.05); s.closePath(); return new THREE.ShapeGeometry(s).rotateX(Math.PI / 2); })();   // parada, mirando a -y; apunta a +z
const flechaMat = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.55, 0.88, 1.2), side: THREE.DoubleSide, transparent: true, depthTest: false });
const flechas = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(flechaGeo, flechaMat); m.renderOrder = 5; m.visible = false; gLago.add(m); m.userData = { i }; return m; });
// la mano gigante del agua (frase 7)
const gMano = new THREE.Group(); gLago.add(gMano); L.carta('mano_clara', gMano, [0, 0], [0.5, 0.5], 0); gMano.visible = false;
// teléfonos
const telefono = caja([0.09, 0.03, 0.17], [0, 0, 0], negro), telN = caja([0.09, 0.03, 0.17], [0, 0, 0], negro);
const pantalla = caja([0.07, 0.01, 0.13], [0, 0, 0], plano([0.5, 0.85, 1.0]));
// salpicones, chorros y burbujas
const salp = Array.from({ length: 22 }, (_, i) => ({ m: figura(bolaTex, [1.6, 1.8, 2.0], gLago), a: i * 1.7, v: entre(0.6, 1.4) }));
const chorro = Array.from({ length: 22 }, (_, i) => ({ m: figura(bolaTex, [1.1, 1.5, 1.9], gLago), f: i / 22, dx: entre(-0.4, 0.4) }));
const burbujas = Array.from({ length: 16 }, (_, i) => ({ m: figura(bolaTex, [1.4, 1.7, 2.0], gLago), f: i / 16, dx: entre(-1.6, 1.6), dy: entre(-0.6, 0.6) }));
en(null);

// ============================== personajes ==============================
const P = personaje({ ropa: 'remera', sombrero: 'pelo_negro', manos: 'mano_clara', calzado: 'zapato' });          // el conductor
const contP = mundo.children.slice(-2);
const N = personaje({ ropa: 'verde', sombrero: 'gorra_azul', extras: ['barba_bigote_gris'], manos: 'mano', calzado: 'bota' });   // el pescador
const contN = mundo.children.slice(-2);
const VOLANTE = [[[-0.27, 1.02], [-0.44, 0.88], [-0.20, 0.98]], [[0.27, 1.02], [0.44, 0.88], [0.20, 0.98]]];
const TELEFONO = [VOLANTE[0], [[0.27, 1.02], [0.66, 1.12], [0.56, 1.52]]];
const EMPUJA = [[[-0.27, 1.02], [-0.50, 0.95], [-0.62, 1.15]], [[0.27, 1.02], [0.50, 0.95], [0.62, 1.15]]];
const BOTON = [VOLANTE[0], [[0.27, 1.02], [0.52, 0.80], [0.70, 0.70]]];
const ABAJO = [[[-0.27, 1.02], [-0.50, 0.70], [-0.62, 0.42]], [[0.27, 1.02], [0.50, 0.70], [0.62, 0.42]]];
const GRITA = [[[-0.27, 1.02], [-0.66, 1.0], [-1.0, 1.08]], TELEFONO[1]];
const BAJA_TEL = [POSES.quieto[0], [[0.27, 1.02], [0.44, 0.70], [0.42, 0.42]]];
const AW = -1.55;                                      // nadando: asoman cabeza y hombros
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
const enAuto = (x, y, z) => mundo.worldToLocal(gAuto.localToWorld(tmp.set(x, y, z)));   // punto del auto en coordenadas del mundo
// por dónde nada al salir
const SX0 = CX - 0.2, SY0 = CY - 1.75;                  // apenas sale, al lado de la puerta
const LX = -2.6, LY = 1.6;               // la escalera del muelle
const nadaX = t => lerp(SX0, LX, prog(t, c[13] + 1.4, c[15] + 0.8)), nadaY = t => lerp(SY0, LY, prog(t, c[13] + 1.4, c[15] + 0.8));

// ---------- cámara ----------
const HZ = t => 1.48 + hundido(t);                     // altura de la cabeza del conductor sentado
const HX = CX - 0.32, HY = CY - 0.36;
const med = (tt, dx) => ({ pos: [HX + dx, -0.45, HZ(tt) + 0.2], look: [HX + dx * 0.15, HY, HZ(tt) - 0.12], des: 0.6 });
k.shots([
  { t: 0, pos: [4.6, -6.6, 2.4], look: [0.7, 3.2, 1.0],des: 0.35 },
  { t: 1.25, pos: [1.6, -0.9, 1.25], look: [HX, HY, 1.05], des: 0.6 },
  { t: unicoT - 0.1, pos: [4.2, -3.8, 6.2], look: [1.0, 3.0, 0.0], des: 0.3 },
  { t: telT - 0.45, ...med(telT, 0.5) },
  { t: c[1], pos: [-1.5, -9.0, 0.7], look: [1.0, 3.0, 0.7], des: 0.3 },
  { t: c[1] + 1.15, pos: [2.9, 0.5, 0.55], look: [1.6, 2.05, 0.35], des: 0.6 },
  { t: c[2], pos: [NX + 0.5, NY - 3.6, 2.75], look: [NX, NY, 2.15], des: 0.45 },
  { t: quedeseT - 0.1, pos: [-1.0, -6.5, 2.8], look: [-1.0, 4.0, 1.3], des: 0.35 },
  { t: emergT - 0.2, pos: [NX + 1.0, NY - 3.9, 2.6], look: [NX + 0.2, NY, 2.2], des: 0.5 },
  { t: c[3], ...med(c[3] + 0.5, -0.4) },
  { t: hundeT + 0.1, pos: [4.0, 0.2, 0.45], look: [1.3, 3.0, 0.35], des: 0.5 },
  { t: llegueT - 0.35, pos: [0.5, -11, 8.5], look: [0.0, 8.0, 0.0], des: 0.3 },
  { t: c[4], pos: [2.8, -1.4, 1.5], look: [HX + 0.2, HY, 0.8], des: 0.5 },
  { t: empujaT - 0.1, pos: [1.9, 0.4, 0.5], look: [1.05, 2.05, 0.7], des: 0.6 },
  { t: c[5], pos: [3.4, -1.6, 1.6], look: [1.0, 2.6, 0.8], des: 0.45 },
  { t: mueveT - 0.1, ...med(mueveT, 0.6) },
  { t: c[6], pos: [1.0, -3.6, 1.7], look: [1.0, 2.4, 0.75], des: 0.4 },
  { t: manoT - 0.3, pos: [3.0, -2.0, 3.0], look: [1.0, 2.4, 0.4], des: 0.4 },
  { t: c[7], pos: [NX + 0.8, NY - 3.4, 2.6], look: [NX + 0.3, NY, 2.0], des: 0.45 },
  { t: electT + 0.4, ...med(electT + 0.6, 0.3) },
  { t: pocoT - 0.25, pos: [2.6, 0.6, 0.55], look: [1.3, 2.05, 0.5], des: 0.6 },
  { t: c[8], ...med(c[8] + 0.6, -0.5) },
  { t: bajaT - 0.1, pos: [2.2, -1.5, 1.3], look: [1.0, 2.2, 0.7], des: 0.5 },
  { t: c[9], pos: [HX + 0.9, 0.5, 0.65], look: [HX, 2.1, 0.45], des: 0.6 },
  { t: chorrosT + 0.7, pos: [-1.6, -5.2, 2.5], look: [-0.4, 3.4, 0.8], des: 0.35 },
  { t: rapidoT - 0.15, pos: [3.4, -2.0, 4.6], look: [1.0, 3.0, 0.0], des: 0.35 },
  { t: c[10], ...med(c[10] + 0.6, 0.2) },
  { t: miedoT + 0.2, pos: [HX - 0.3, 0.6, 0.35], look: [HX - 0.1, 2.0, 0.6], des: 0.6 },
  { t: c[11], pos: [4.1, -0.4, 1.2], look: [2.7, 2.1, 0.55], des: 0.5 },
  { t: marcoT - 0.35, pos: [2.9, 0.6, 0.8], look: [2.4, 2.1, 0.65], des: 0.7 },
  { t: salidaT - 0.3, pos: [4.0, -2.5, 3.6], look: [1.3, 3.0, 0.3], des: 0.4 },
  { t: c[12], pos: [1.6, -2.0, 1.2], look: [1.0, 2.0, 0.6], des: 0.5 },
  { t: huecoT, pos: [-0.2, -1.0, 0.6], look: [1.0, 1.9, 0.5], des: 0.6 },
  { t: bordeT - 0.1, pos: [2.4, -2.6, 2.0], look: [1.0, 2.0, 0.4], des: 0.45 },
  { t: c[13], pos: [SX0 + 0.4, SY0 - 2.6, 1.0], look: [SX0, SY0, 0.55], des: 0.55 },
  { t: pateaT + 1.5, pos: [SX0 - 0.6, SY0 - 3.6, 1.1], look: [CX, CY, 0.2], des: 0.4 },
  { t: desapT - 0.1, pos: [2.5, -4.0, 5.0], look: [0.8, 2.6, 0.0], des: 0.3 },
  { t: c[14], pos: [NX + 0.6, NY - 3.4, 2.7], look: [NX, NY, 2.1], des: 0.45 },
  { t: bajaTelT + 0.5, pos: [NX + 1.6, NY - 3.9, 2.8], look: [NX + 0.5, NY, 2.0], des: 0.45 },
  { t: esperandoT - 0.2, pos: [0.4, -5.6, 2.2], look: [-2.2, 3.4, 1.1], des: 0.35 },
  { t: c[15], pos: [3.0, -1.0, 0.8], look: [CX, CY, 0.05], des: 0.5 },
  { t: lagoT + 0.5, pos: [1.4, -3.2, 2.6], look: [CX, CY, 0.05], des: 0.4, glide: true },
  { t: llamadaT - 0.6, pos: [0.0, -1.9, 1.5], look: [-3.4, 3.6, 1.3], des: 0.45 },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size, html) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px';
  if (html) { o.el.innerHTML = html; o.el.style.whiteSpace = 'normal'; o.el.style.textAlign = 'center'; o.el.style.width = '1000px'; o.el.style.lineHeight = '1.1'; } return o; };
grande('1 MINUTO', minutoT - 0.1, c[2] - 0.05, 96);
grande('LA PUERTA NO ABRE', mueveT, c[6] - 0.05, 80, 'LA PUERTA<br>NO ABRE');
grande('ANTES DEL BORDE', bordeT - 0.1, c[13] - 0.05, 80, 'ANTES<br>DEL BORDE');
tag({ text: 'Pescador', en: () => N.punto(0, 1.95), off: [300, -360], from: c[2] + 0.15, to: quedeseT - 0.15 });
tag({ text: 'Llamando…', en: () => mundo.localToWorld(tmp2.copy(telefono.position)), off: [-200, -260], from: c[3] + 0.3, to: hundeT - 0.05 });
tag({ text: 'Agua', en: [CX - 0.2, CY - 1.5, 0.6], off: [0, -320], from: aprietaT, to: manoT - 0.1 });
tag({ text: 'Ventanilla eléctrica', en: () => mundo.localToWorld(tmp2.copy(enAuto(0.95, -0.05, 1.05))), off: [250, 170], from: electT, to: pocoT - 0.3 });
tag({ text: 'Agua contra el vidrio', en: () => mundo.localToWorld(tmp2.copy(enAuto(0.9, 0.98, 1.15))), off: [-60, -380], from: marcoT - 0.2, to: c[12] - 0.1 });

// ---------- sonidos ----------
sfx(0.0, 'riser_to', 0.4); sfx(SPLASH, 'splash', 0.9); sfx(SPLASH + 0.05, 'thud', 0.6); sfx(1.4, 'splash', 0.35);
sfx(telT - 0.2, 'tap', 0.45); sfx(c[1] + 1.3, 'splash', 0.3); sfx(gritaT, 'pop', 0.25);
sfx(hundeT, 'riser', 0.4); sfx(sueltaT, 'tap', 0.5); sfx(empujaT, 'thud', 0.6); sfx(empujaT + 0.45, 'thud', 0.6); sfx(mueveT, 'thud', 0.55);
sfx(aprietaT, 'hiss', 0.35); sfx(manoT - 0.05, 'riser_to', 0.5); sfx(manoT, 'thud', 0.6); sfx(electT, 'tap', 0.5);
sfx(cintT + 0.2, 'clang', 0.35); sfx(bajaT, 'roll', 0.35); sfx(chorrosT - 0.05, 'splash', 0.8); sfx(chorrosT + 0.5, 'splash', 0.5); sfx(rapidoT, 'hiss', 0.4);
sfx(meterseT, 'riser', 0.45); sfx(marcoT, 'thud', 0.5); sfx(pasaT + 0.3, 'splash', 0.6); sfx(huecoT + 0.6, 'splash', 0.7);
sfx(pateaT, 'splash', 0.6); sfx(desapT - 0.03, 'riser_to', 0.6); sfx(desapT, 'splash', 0.7); sfx(desapT + 0.4, 'puff', 0.4);
sfx(bajaTelT, 'tap', 0.4); sfx(c[15] + 0.2, 'hiss', 0.3); sfx(llamadaT, 'thud', 0.5);
k.sacudir(SPLASH, 0.12, 0.7);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
k.run(t => {
  AGUAS.forEach(m => { m.uniforms.uT.value = t; });
  copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  juncos.forEach(m => { m.rotation.x = 0.05 * Math.sin(t * 1.6 + m.userData.f); });
  bote.position.z = 0.03 * Math.sin(t * 1.7); bote.rotation.y = 0.03 * Math.sin(t * 1.3);
  boya.position.set(5.5, 9.0, 0.04 * Math.sin(t * 2.1)); boya.rotation.y = 0.1 * Math.sin(t * 1.6);

  // ---- el auto ----
  const s = hundido(t), cab = cabeceo(t), cae = t < SPLASH;
  gAP.position.set(CX + (cae ? 1.2 * (1 - t / SPLASH) : 0), CY, s + 0.03 * Math.sin(t * 2.2) * (t > SPLASH ? 1 : 0));
  gAuto.rotation.x = cab; gAuto.rotation.y = 0.025 * Math.sin(t * 1.7);
  gAP.visible = s > -3.2;
  const empuje = t > empujaT && t < c[6] ? 0.025 * Math.abs(Math.sin((t - empujaT) * 9)) : 0;
  puerta.rotation.z = empuje; ruedas.forEach(m => { m.visible = t < SPLASH + 0.25; });
  vidrioP.position.z = -0.84 * prog(t, VID0, VID1);
  cint.visible = t < cintT + 0.35;
  aguaIn.scale.z = agua0(t) - 0.97; aguaIn.position.z = 0.97 + (agua0(t) - 0.97) / 2;
  // hueco en el lago donde está la cabina seca (mientras el techo esté afuera)
  const cabina = s > -1.85 && t > SPLASH;
  // uHueco va en (x, y) de Blender
  if (cabina) lagoM.uniforms.uHueco.value.set(CX - 0.65, CX + 1.5, CY - 0.88, CY + 0.88); else lagoM.uniforms.uHueco.value.set(0, 0, 0, 0);
  // espuma en la línea de flotación
  espuma.position.set(gAP.position.x, CY, 0); espuma.rotation.z = rad(-90); espuma.visible = t > SPLASH && s > -2.3;
  espumas.forEach(m => { m.position.z = 0.02 + 0.01 * Math.sin(t * 3 + m.userData.f); });
  // ondas: alrededor del auto; al final, alrededor de las burbujas
  ondas.forEach((m, i) => { const r = ((t * 0.55 + i / ondas.length) % 1), base = t > desapT ? 0.3 : 2.4;
    m.visible = t > SPLASH; m.position.set(CX, CY, 0.015); m.scale.set(base + 4.0 * r, (t > desapT ? base : 1.4) + 3.2 * r, 1); m.material.opacity = 0.75 * (1 - r) * (t > SPLASH ? 1 : 0); });
  // salpicón de la caída y de la salida
  salp.forEach((p, i) => { const u = (t - SPLASH) / 1.1, u2 = (t - huecoT - 0.5) / 0.8;
    if (u > 0 && u < 1) ver(p.m, true, CX + Math.cos(p.a) * 2.6 * p.v * Math.sqrt(u), CY - 0.4 + Math.sin(p.a) * 0.9 * u, 0.2 + 2.8 * p.v * u - 3.6 * u * u, 0.5 * (1 - u) + 0.15, 0.5 * (1 - u) + 0.15, 0.95);
    else if (u2 > 0 && u2 < 1 && i < 12) ver(p.m, true, SX0 + Math.cos(p.a) * 0.9 * u2, SY0 - 0.1, 0.1 + 1.4 * p.v * u2 - 1.8 * u2 * u2, 0.3 * (1 - u2) + 0.08);
    else ver(p.m, false); });
  // chorros que entran por la ventanilla
  const kch = prog(t, chorrosT - 0.3, chorrosT) * (1 - prog(t, c[11] + 0.6, c[11] + 1.0));
  chorro.forEach((p, i) => { const u = ((t * 1.6 + p.f) % 1), a = enAuto(0.95, -0.2 + p.dx, 1.12);
    ver(p.m, kch > 0.02, a.x + 0.1 * u, a.y + 0.25 + 0.55 * u, a.z + 0.15 - 0.6 * u * u, (0.07 + 0.08 * u) * kch, (0.10 + 0.10 * u) * kch, 0.85); });
  // burbujas: mientras se hunde y cuando desaparece
  const kb = prog(t, c[9], c[9] + 0.5) * 0.5 + prog(t, c[13] + 0.6, desapT) * 0.5;
  burbujas.forEach(b => { const u = ((t * 0.9 + b.f) % 1);
    ver(b.m, kb > 0.02 && s < -0.6, CX + b.dx, CY + b.dy, 0.02 + 0.25 * u, (0.10 + 0.14 * u) * (0.6 + kb), (0.08 + 0.10 * u) * (0.6 + kb), 0.85 * (1 - u)); });
  // flechas del agua que aprieta: contra la puerta (frase 7) y contra el vidrio de atrás (frase 12)
  const kp = popIn(t, aprietaT - 0.1, c[7], 0.3), kv = popIn(t, tapaT, c[12], 0.3);
  flechas.forEach((m, i) => {
    const enP = kp > 0.01, enV = !enP && kv > 0.01, kk = enP ? kp : kv, n = enP ? 6 : 4;
    if ((!enP && !enV) || i >= n) { m.visible = false; return; }
    const ctr = enP ? enAuto(1.0, -0.15, 0.85) : enAuto(0.9, 0.98, 1.47), a = (i / n) * 2 * Math.PI + (enP ? 0 : 0.78);
    const R = (enP ? 0.95 : 0.62) + 0.07 * Math.sin(t * 9 + i);
    m.visible = true; m.position.set(ctr.x + R * Math.cos(a), ctr.y - 0.35, ctr.z + R * Math.sin(a) * (enP ? 0.8 : 0.9));
    m.rotation.set(0, Math.atan2(-Math.cos(a), -Math.sin(a)), 0); m.scale.setScalar((enP ? 0.75 : 0.5) * kk); });
  // la mano gigante del agua
  const km = popIn(t, manoT - 0.25, c[7] - 0.05, 0.35);
  gMano.visible = false;
  if (gMano.visible) { const a = enAuto(1.55 - 0.12 * Math.abs(Math.sin(t * 7)), 0.0, 0.75); gMano.position.set(a.x, a.y - 0.35, Math.max(a.z, 0.3)); gMano.scale.setScalar(3.2 * km); gMano.rotation.set(0, rad(-90) * 0, 0); }

  // ---- el conductor ----
  contP.forEach(m => { m.visible = false; });
  telefono.visible = false; pantalla.visible = false;
  const asiento = enAuto(0.36, -0.32, 0.98), seat = { x: asiento.x, y: asiento.y - 0.05, escala: 0.66, alto: -0.23 + (asiento.z - 0.98) };
  const sentado = (cara, brazos, extra = {}) => P.posar(vivo({ ...seat, alto: seat.alto + (extra.alto || 0), cara, brazos, ladeo: extra.ladeo || 0, aplastar: extra.aplastar ?? 1 }, t, 0));
  if (t < S0) {
    if (t < SPLASH + 0.1) sentado('sorpresa', ARRIBA, { alto: 0.05 });
    else if (t < telT - 0.35) sentado('sorpresa', mezclar(ARRIBA, TAPA, 0.5 + 0.5 * Math.sin(t * 6)), { alto: hop(t, SPLASH + 0.1, 0.12, 0.35), aplastar: settle(t, SPLASH + 0.1, 0.15) });
    else if (t < sueltaT) { const tel = prog(t, telT - 0.35, telT), br = mezclar(TAPA, TELEFONO, tel);
      sentado(t > c[1] && t < c[2] ? 'triste' : t > c[3] ? 'serio' : 'normal', br, { ladeo: t > hundeT ? 6 * Math.sin(t * 9) : 0 });
      if (tel > 0.3) { const h = manoMundo(P, br); telefono.visible = true; telefono.position.set(h.x - 0.04, h.y - 0.06, h.z + 0.02); telefono.rotation.z = P.raiz.rotation.z; } }
    else if (t < sueltaT + 0.5) { const u = lin(t, sueltaT, sueltaT + 0.5), br = mezclar(TELEFONO, VOLANTE, u), h = manoMundo(P, br);
      sentado('serio', br); telefono.visible = true; telefono.position.set(h.x, h.y - 0.06, h.z - 0.6 * u * u); }
    else if (t < c[7]) { const emp = t > empujaT - 0.2, fuerza = emp ? Math.abs(Math.sin((t - empujaT) * 9)) : 0;
      sentado(t > mueveT ? 'sorpresa' : emp ? 'enojado' : 'serio', emp ? mezclar(VOLANTE, EMPUJA, 0.7 + 0.3 * fuerza) : VOLANTE, { ladeo: emp ? 8 * fuerza : 0, aplastar: 1 - 0.05 * fuerza }); }
    else if (t < c[8]) sentado(t > electT + 0.2 ? 'sonrisa' : 'sorpresa', mezclar(VOLANTE, BOTON, prog(t, electT - 0.3, electT)), { alto: hop(t, electT, 0.06, 0.3) });
    else if (t < c[9]) sentado('serio', t < bajaT - 0.2 ? mezclar(VOLANTE, ABAJO, 0.5 + 0.5 * Math.sin(t * 8)) : BOTON);
    else if (t < c[10]) sentado('sorpresa', mezclar(ARRIBA, TAPA, 0.5 + 0.5 * Math.sin(t * 7)), { alto: 0.03 * Math.abs(Math.sin(t * 11)) });
    else if (t < c[12]) sentado(t > meterseT ? 'triste' : 'serio', t > c[11] ? mezclar(VOLANTE, TAPA, 0.5) : TAPA, { ladeo: 5 * Math.sin(t * 4) });
    else sentado('serio', mezclar(VOLANTE, EMPUJA, prog(t, c[12], S0)));
  } else if (t < S1) {
    // pasa el cuerpo por el hueco: del asiento hacia afuera, y cae al agua
    const u = lin(t, S0, S1), u1 = clamp01(u / 0.55), u2 = clamp01((u - 0.55) / 0.45);
    const afuera = enAuto(1.3, -0.25, 0.98);
    P.posar(vivo({ x: lerp(seat.x, afuera.x, u1), y: lerp(seat.y, SY0, u), escala: lerp(0.66, 0.85, u),
      alto: lerp(seat.alto + 0.12 * Math.sin(u1 * Math.PI), AW, u2 * u2), cara: u2 > 0.3 ? 'sorpresa' : 'serio', brazos: u1 < 1 ? mezclar(EMPUJA, ARRIBA, u1) : ARRIBA,
      inclina: -12 * Math.sin(u1 * Math.PI) }, t, 0));
  } else {
    // nada: patea hacia arriba, mira el auto y nada hasta la escalera
    const x = nadaX(t), y = nadaY(t), crol = t > c[13] + 1.4 && t < c[15] + 0.8, sube = hop(t, pateaT, 0.35, 0.6);
    const br = crol ? [0, 1].map(i => { const u = 0.5 + 0.5 * Math.sin(t * 1.3 * 2 * Math.PI + i * Math.PI); return ABAJO[i].map((p, j) => [lerp(p[0], ARRIBA[i][j][0], u), lerp(p[1], ARRIBA[i][j][1], u)]); })
      : t > c[15] + 0.8 ? GRITA.map((m, i) => i ? [[0.27, 1.02], [0.6, 1.3], [0.55, 1.75]] : m) : mezclar(ABAJO, ARRIBA, 0.4 + 0.3 * Math.sin(t * 5));
    P.posar(vivo({ x, y, alto: AW + sube + 0.05 * Math.sin(t * 2.4) + (t > c[15] + 0.8 ? 0.35 : 0), cara: t > desapT ? (t > c[15] ? 'serio' : 'triste') : 'sorpresa', brazos: br,
      ladeo: crol ? 9 * Math.sin(t * 1.3 * 2 * Math.PI) : 0 }, t, 0));
  }

  // ---- el pescador ----
  contN.forEach(m => { m.visible = false; }); telN.visible = false;
  let brN;
  if (t < c[2]) { brN = t > SPLASH + 0.1 ? ARRIBA : 'quieto'; N.posar(vivo({ x: NX, y: NY, alto: PMZ + hop(t, SPLASH + 0.1, 0.25, 0.4), cara: t > SPLASH ? 'sorpresa' : 'normal', brazos: brN }, t, 2)); }
  else if (t < c[3]) { const grita = t > gritaT; brN = grita ? mezclar(POSES.saludo, GRITA, prog(t, quedeseT - 0.2, quedeseT + 0.1)) : ARRIBA;
    N.posar(vivo({ x: NX, y: NY, alto: PMZ + (grita ? 0.04 * Math.abs(Math.sin(t * 11)) : 0), cara: t > quedeseT ? 'enojado' : 'sorpresa', brazos: brN, ladeo: grita ? 6 * Math.sin(t * 11) : 0 }, t, 2)); }
  else if (t < bajaTelT - 0.2) { const susto = t > chorrosT; brN = susto ? mezclar(TELEFONO, [ARRIBA[0], TELEFONO[1]], 0.8) : TELEFONO;
    N.posar(vivo({ x: NX, y: NY, alto: PMZ + (susto ? hop(t, chorrosT + 0.1, 0.15, 0.35) + hop(t, desapT, 0.18, 0.4) : 0), cara: t > desapT ? 'sorpresa' : susto ? 'sorpresa' : 'canchero', brazos: brN }, t, 2)); }
  else { brN = mezclar(TELEFONO, BAJA_TEL, prog(t, bajaTelT - 0.2, bajaTelT + 0.3));
    N.posar(vivo({ x: NX, y: NY, alto: PMZ, cara: t > c[15] ? 'serio' : 'triste', brazos: brN, inclina: 6 * prog(t, esperandoT, esperandoT + 0.5) }, t, 2)); }
  if (typeof brN !== 'string' && t > c[3] - 0.3) { const h = manoMundo(N, brN); telN.visible = true; telN.position.set(h.x - 0.04, h.y - 0.06, h.z + 0.02); telN.rotation.z = N.raiz.rotation.z; }
});
