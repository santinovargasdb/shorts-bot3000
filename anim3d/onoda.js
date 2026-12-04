// Episodio (Historia en 60 Segundos): Hiroo Onoda, el soldado que siguió peleando en la selva de Lubang casi 30 años después de la guerra.
// Siete decorados lado a lado en x: SELVA (0), CAMPAMENTO en la montaña (40), SELVA B (80, el encuentro), ALDEA (120),
// OFICINA (160), LIBRERÍA (200) y CLARO (240, la orden). La frase final vuelve a la SELVA (0) y cierra el bucle con el cuadro 0.
// Tiempos de out/onoda/timing.json (python -m anim3d.narrar onoda). Sin sangre ni armas apuntando a nadie: el fusil siempre apunta al cielo o al suelo.
// Las muertes se cuentan con tacto: los compañeros se desvanecen con destellos y queda su gorra en el suelo.
// Todas las partículas con tamaño ABSOLUTO (geometría del tamaño real).
//
// LISTA DE TOMAS (una cada 1-2 s, con su acción):
//  0.0  general: Onoda GRANDE y centrado en la selva, fusil al cielo, alerta                       [cartel Filipinas]
//  0.9  primer plano: cara alerta, mira a los lados, gota de sudor
//  1.6  contrapicado: Onoda entre árboles altos, pájaros
//  2.4  medio de costado: gesto duro                                                              [cartel 1945 – 1974]
//  3.0  detalle: manos sobre el fusil
//  3.7  primer plano frente: mira a cámara
//  4.6  general: una hoja baja del cielo
//  5.4  la hoja flotando, contrapicado
//  6.2  medio: la atrapa
//  6.9  detalle: la hoja en sus manos                                                              [cartel ¿Aviso de paz?]
//  7.7  primer plano: lee, duda
//  8.4  primer plano: desconfía                                                                    [cartel ¡Trampa!]
//  9.0  medio: la arruga y la tira
//  9.6  bajo: pisa la hoja
// 10.0  contrapicado: avión que cruza y suelta volantes                                            [cartel Volantes]
// 10.9  medio alto: lluvia de papeles
// 11.7  medio: Onoda mira arriba
// 12.1  detalle: carta y foto en sus manos                                                         [cartel Carta y foto]
// 13.0  primer plano: se emociona
// 13.7  detalle de la foto
// 14.1  primer plano: desconfía                                                                    [cartel "Es un truco"]
// 14.9  medio: rompe la carta
// 15.4  bajo: puño cerrado
// 15.96 (corte al campamento) general: Onoda saluda y tres compañeros detrás                       [cartel No rendirse]
// 16.8  primer plano: Onoda firme
// 17.5  bajo: saludo
// 18.3  medio: se mueve el grupo
// 19.0  medio: se agachan entre las rocas
// 19.9  alto: los cuatro                                                                           [cartel 3 compañeros]
// 20.5  primer plano de los compañeros
// 21.21 general: fogata, todos sentados
// 22.0  medio: Onoda mira alrededor
// 22.9  primer plano: Onoda preocupado
// 23.4  medio: uno se levanta y agita un trapo blanco                                              [cartel 1950]
// 24.2  primer plano: se desvanecen dos compañeros                                                 [cartel 1954 y 1972]
// 25.0  medio: Onoda solo, dos gorras en el suelo
// 25.74 (corte a la aldea) general: casas y aldeanos                                               [cartel Lugareños]
// 26.7  primer plano de un aldeano preocupado
// 27.6  medio: otro se saca el sombrero                                                            [cartel Vidas perdidas]
// 28.5  viaje: miran hacia la selva
// 29.5  primer plano triste                                                                        [cartel Parte oscura]
// 30.5  medio: los tres juntos
// 31.49 (corte a la selva B) general: Suzuki camina                                                [cartel 1974]
// 32.4  primer plano: Suzuki contento                                                              [cartel Norio Suzuki]
// 33.2  viaje: lo seguimos
// 34.2  contrapicado: mochila
// 35.0  medio: ve algo
// 35.32 general: aparece Onoda                                                                     [cartel Lo encontró]
// 36.1  primer plano: Suzuki contento
// 36.85 primer plano: Onoda dice que no                                                            [cartel No se rinde]
// 37.6  medio: los dos
// 38.3  detalle: Onoda firme
// 39.0  primer plano: saludo                                                                       [cartel Su comandante]
// 39.87 (corte a la oficina) general: Suzuki y dos funcionarios                                    [cartel Fotos]
// 40.7  detalle: la foto
// 41.5  primer plano: funcionario sorprendido
// 42.0  viaje al segundo funcionario
// 42.6  (corte a la librería) general                                                              [cartel Un librero]
// 43.5  primer plano: Taniguchi acomoda libros
// 44.2  primer plano: sorprendido con un libro
// 44.9  medio
// 45.19 (corte al claro) general: Onoda espera, el comandante llega caminando                      [cartel Marzo 1974]
// 45.7  primer plano: Onoda lo ve (revelación)
// 46.4  medio: el comandante camina
// 47.2  medio: llega
// 47.9  detalle: papel con la orden                                                                [cartel Orden directa]
// 48.6  medio: saludo
// 49.2  primer plano: Onoda incrédulo
// 50.0  contrapicado
// 50.8  detalle: baja el fusil                                                                     [cartel ¡Se rinde!]
// 51.3  medio: fusil en el suelo
// 51.9  (corte a la selva) igual que el cuadro 0, pero en calma                                    [cartel Casi 30 años]
// 53.4  primer plano
// 54.7  medio
// 55.5  primer plano                                                                               [cartel ¡Terminó!]
// 56.4  zoom final
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, hills } from '/lib/decor.js';

const k = await setup('onoda', { sky: [[0, '#6cc3e6'], [0.55, '#c6ecdc'], [1, '#f7f2c6']] });
const { scene, c, at, END, sfx, tag, BIG } = k;
const SX = 0, CX = 40, BX = 80, AX = 120, OX = 160, LX = 200, ZX = 240;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);

// ---------- tiempos (palabras) ----------
const raroT = at('raro', c[1]), avisoT = at('aviso', c[1]), llegT = at('llegaba', c[1]), tomT = at('tomaba', c[1]), trampT = at('trampa', c[1]);
const volT = at('volantes', c[2]), cieloT = at('cielo', c[2]), cartT = at('cartas', c[2]), famT = at('familia', c[2]), deciaT = at('decia', c[2]), trucoT = at('truco', c[2]);
const ordT = at('orden', c[3]), jamT = at('jamas', c[3]), escT = at('escondio', c[3]), montT = at('montanas', c[3]), compT = at('companeros', c[3]);
const cobT = at('cobrando', c[4]), entT = at('entrego', c[4]), murT = at('murieron', c[4]), tirT = at('tiroteos', c[4]);
const vidT = at('vidas', c[5]), lugT = at('lugarenos', c[5]), oscT = at('oscura', c[5]);
const aparT = at('aparecio', c[6]), jovT = at('joven', c[6]), aventT = at('aventurero', c[6]), busT = at('buscarlo', c[6]);
const encT = at('encontro', c[7]), dijoT = at('dijo', c[7]), rendT = at('rendiria', c[7]), comT = at('comandante', c[7]);
const fotT = at('fotos', c[8]), gobT = at('gobierno', c[8]), enc2T = at('encontro', c[8]), cmd2T = at('comandante', c[8]), libT = at('librero', c[8]);
const viaT = at('viajo', c[9]), isT = at('isla', c[9]), ord2T = at('orden', c[9]), perT = at('persona', c[9]), recT = at('recien', c[9]), solT = at('soldado', c[9]), armT = at('armas', c[9]);
const gue2T = at('guerra', c[10]), trT = at('treinta', c[10]), paraT = at('para', c[10]), diaT = at('dia', c[10]);
const IMPACT = c[9] + 0.49;                                  // arranca la voz de la revelación
const BCUT = c[7] - 0.0;

// ---------- piezas ----------
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const toCam = v => V(v.x, v.y + 0.1, 3.4);
const arm = (x, y, z = 0.42) => V(x, y, z);
const GREENS = [0x4f9a4a, 0x5fae4d, 0x3f8f5a, 0x6dbb58, 0x4a9a62, 0x58a84a];
const rnd = seed => { let s = seed * 9301 + 49297; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

const dizzy = null;
const qMark = k.glyph('?', '#ffd23a', 0.55), qMark2 = k.glyph('?', '#ffd23a', 0.55), bang = k.glyph('!', '#ffd23a', 0.55), bang2 = k.glyph('!', '#ffd23a', 0.5);
const sparks = [0, 1, 2, 3, 4, 5].map(() => k.glyph('✦', '#fff1a8', 0.2)), heart = k.glyph('✓', '#59c36a', 0.55);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const sweatAt = (on, pos, t, z = 0.3) => sweat.forEach((m, i) => { const u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(pos.x + s * (0.3 + 0.25 * u), pos.y + 0.22 + 0.3 * u - 0.6 * u * u, z); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });

// palmera de caricatura: tronco inclinado y hojas largas que cuelgan
const palms = [];
function palm(x, z, h = 3.4, lean = 0.12, col = 0x4a9a52) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = lean; scene.add(g);
  const tr = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, h, 10), flat(0xa77a45)), 0.014); tr.position.y = h / 2; g.add(tr);
  for (let i = 0; i < 7; i++) { const piv = new THREE.Group(); piv.position.y = h; piv.rotation.y = i * 2 * PI / 7; g.add(piv);
    const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 6), flat(i % 2 ? col : 0x5db35a)), 0.014); lf.scale.set(1.5, 0.09, 0.3); lf.position.set(0.78, -0.12, 0); lf.rotation.z = -0.35; piv.add(lf); }
  palms.push(g); return g;
}
const bush = (x, z, r, col) => { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(col)), 0.02); b.scale.y = 0.75; b.position.set(x, r * 0.55, z); b.receiveShadow = true; scene.add(b); return b; };
const fern = (x, z, col = 0x3f9a4a) => { for (let i = 0; i < 5; i++) { const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 6), flat(col)), 0.01); lf.scale.set(1.1, 0.07, 0.22); const a = i * 2 * PI / 5; lf.position.set(x + 0.32 * Math.cos(a), 0.25, z + 0.32 * Math.sin(a)); lf.rotation.set(0, -a, 0.5); scene.add(lf); } };

// selva: pasto vivo, senda de tierra, colinas verdes, árboles y palmeras, con luz (nunca oscura)
function jungle(x0, seed = 1, open = false) {
  const r = rnd(seed);
  surface(scene, tex.grass({ base: '#62b24c', blade: '#3f8f3a', light: '#8bd05c', seed }, 11, 7), 34, 22, x0, 0.003, 4, true);
  k.plane(scene, 0xb99d66, 34, 1.9, x0, 0.006, 0.9, true);
  hills(scene, x0, -14, [[-7, 7, 0x58a850], [0, 8.5, 0x4a9a4c], [8, 7, 0x5fae52]]);
  hills(scene, x0, -11, [[-4, 4.5, 0x6dbb58], [5, 5, 0x66b552]]);
  for (let i = -9; i <= 9; i++) { const dx = i * 1.05 + (r() - 0.5) * 0.5; if (open && Math.abs(dx) < 3.4) continue;
    k.tree(x0 + dx, -1.6 - r() * 3.6, { h: 3.0 + r() * 1.2, leaf: GREENS[Math.floor(r() * GREENS.length)] }); }
  for (const [dx, z, h, l] of [[-4.2, -0.5, 4.0, 0.15], [4.4, -0.7, 3.8, -0.15], [-2.4, -2.4, 3.4, -0.1], [2.8, -2.6, 3.5, 0.12], [-6.5, -1.2, 3.6, 0.1], [6.4, -1.0, 3.6, -0.12], [-1.5, -1.9, 3.5, 0.1], [1.6, -1.8, 3.4, -0.1], [0.3, -3.6, 3.6, 0.05]]) palm(x0 + dx, z, h, l);
  for (const [dx, z, rr, col] of [[-3.0, -0.9, 0.5, 0x4a9a52], [3.2, -1.0, 0.55, 0x58a84a], [-5.3, -0.6, 0.6, 0x4f9a4a], [5.4, -0.5, 0.5, 0x6dbb58], [-1.4, -1.9, 0.45, 0x58a84a], [1.8, -2.0, 0.5, 0x4a9a52]]) bush(x0 + dx, z, rr, col);
  for (const [dx, z] of [[-1.9, 1.3], [-3.6, 0.6], [4.0, 0.9], [2.9, 1.6]]) fern(x0 + dx, z);
  k.cloud(x0 - 3, 6.8, -12, 1.1); k.cloud(x0 + 3.2, 7.6, -12, 0.9); k.birds([[x0, 5.6, 2], [x0, 6.5, 9]], -9);
}
jungle(SX, 1); jungle(BX, 5); jungle(ZX, 9, true);
// arroyito y piedras en la selva B
k.plane(scene, 0x7cc4e8, 34, 1.0, BX, 0.008, -0.7, true);
for (const [dx, z, rr] of [[-2.2, -0.2, 0.3], [-1.5, -0.1, 0.22], [3.3, -0.3, 0.32]]) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(rr, 12, 8), flat(0x9aa0a8)), 0.014); b.scale.y = 0.7; b.position.set(BX + dx, rr * 0.5, z); scene.add(b); }
// claro: parche de luz y pasto alto
{ const m = new THREE.Mesh(new THREE.CircleGeometry(3.6, 36), new THREE.MeshBasicMaterial({ color: 0xcfe88a, transparent: true, opacity: 0.55 })); m.rotation.x = -PI / 2; m.position.set(ZX, 0.012, 0.8); scene.add(m); }

// ---------- CAMPAMENTO (x = 40): montaña de roca, choza de hojas, fogata, troncos ----------
{ surface(scene, tex.grass({ base: '#9bb35a', blade: '#7f9a46', light: '#b6cc6e', seed: 6 }, 11, 7), 34, 22, CX, 0.003, 4, true);
  k.plane(scene, 0xb5a373, 34, 2.2, CX, 0.006, 0.8, true);
  hills(scene, CX, -14, [[-7, 6.5, 0x8aa07c], [0, 8, 0x7a9a72], [7.5, 7, 0x8aa07c]]);
  hills(scene, CX, -9, [[-3, 5, 0x9ab08c], [4.5, 4.2, 0x86a67e]]);
  for (const [dx, dz, rr, col] of [[-4.6, -2.2, 1.1, 0x9aa0a8], [-2.6, -2.6, 0.9, 0x8d939e], [4.0, -2.4, 1.2, 0x9aa0a8], [2.2, -2.9, 0.8, 0xa3a9b4], [0.0, -3.2, 1.2, 0x8d939e], [-6, -1.5, 0.9, 0x9aa0a8], [6.2, -1.6, 1.0, 0x8d939e]]) {
    const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(rr, 14, 10), flat(col)), 0.022); b.scale.y = 0.8; b.position.set(CX + dx, rr * 0.6, dz); b.receiveShadow = true; scene.add(b); }
  for (const [dx, z, h] of [[-5.4, -4.0, 3.6], [-3.2, -4.4, 3.3], [3.4, -4.2, 3.5], [5.8, -3.8, 3.8], [1.0, -5.0, 3.2]]) k.tree(CX + dx, z, { h, leaf: GREENS[(dx * 3 | 0) & 3] });
  palm(CX - 6.8, -1.0, 3.5, 0.12); palm(CX + 6.6, -1.1, 3.6, -0.12);
  // choza de hojas (lado derecho): dos postes y un techo inclinado
  block(scene, 0x7a4b2a, CX + 4.0, CX + 4.1, 0, 1.6, -0.9, -1.0, 0.012); block(scene, 0x7a4b2a, CX + 6.0, CX + 6.1, 0, 1.6, -0.9, -1.0, 0.012);
  const roof = outlined(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.6), flat(0x5fae4d)), 0.016); roof.position.set(CX + 5.05, 1.75, -1.35); roof.rotation.x = 0.45; scene.add(roof);
  const roof2 = outlined(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 1.4), flat(0x4f9a46)), 0.016); roof2.position.set(CX + 5.05, 1.62, -1.2); roof2.rotation.x = 0.45; scene.add(roof2);
  // troncos para sentarse
  for (const dx of [-1.6, 2.4]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.0, 12), flat(0x8a5a33)), 0.014); l.rotation.z = PI / 2; l.position.set(CX + dx, 0.17, 0.4); scene.add(l); }
}
const fire = new THREE.Group(); fire.position.set(CX + 0.45, 0, 1.0); scene.add(fire);
{ for (const [dx, a] of [[-0.12, 0.3], [0.12, -0.3], [0, 0.0]]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), flat(0x6a4630)), 0.01); l.rotation.z = PI / 2 + a; l.rotation.y = a * 2; l.position.set(dx, 0.05, 0); fire.add(l); } }
const flames = [[0xff7a2a, 0.15, 0.4], [0xffb02a, 0.11, 0.3], [0xffe07a, 0.07, 0.2]].map(([col, r, h]) => { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), basic(col)), 0.008); m.position.y = 0.2; fire.add(m); return m; });

// ---------- ALDEA (x = 120): casas de bambú con techo de paja, palmeras, vallita ----------
{ surface(scene, tex.grass({ base: '#8fbf5a', blade: '#6fa046', light: '#a8d46c', seed: 12 }, 11, 7), 34, 22, AX, 0.003, 4, true);
  k.plane(scene, 0xcdb27a, 34, 2.4, AX, 0.006, 0.7, true);
  hills(scene, AX, -14, [[-7, 6, 0x6fae62], [0, 7.5, 0x5fa05a], [8, 6.5, 0x6fae62]]);
  const hut = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
    for (const [dx, dz] of [[-0.95, -0.7], [0.95, -0.7], [-0.95, 0.7], [0.95, 0.7]]) block(g, 0x8a5a33, dx - 0.06, dx + 0.06, 0, 1.0, dz - 0.06, dz + 0.06, 0.012);
    block(g, 0xe2c27a, -1.0, 1.0, 1.0, 2.0, -0.75, 0.75, 0.016);
    block(g, 0x8a5a33, -0.25, 0.25, 1.0, 1.75, 0.76, 0.8, 0.01);
    const rf = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.3, 4), flat(0xc9a85a)), 0.02); rf.position.y = 2.55; rf.rotation.y = PI / 4; rf.scale.z = 0.8; g.add(rf);
    for (let i = 0; i < 4; i++) block(g, 0x8a5a33, -0.7 + i * 0.38, -0.62 + i * 0.38, 0, 1.0, 0.95, 0.99, 0.008); return g; };
  hut(AX - 4.2, -2.4, 1.0); hut(AX + 4.6, -2.9, 1.1); hut(AX + 0.2, -5.2, 0.9);
  palm(AX - 6.2, -1.2, 3.6, 0.12); palm(AX + 6.4, -1.4, 3.7, -0.12); palm(AX - 1.8, -3.8, 3.2, -0.08); palm(AX + 2.4, -4.0, 3.3, 0.1);
  for (let i = -8; i <= 8; i++) block(scene, 0x8a5a33, AX + i * 0.55 - 0.04, AX + i * 0.55 + 0.04, 0, 0.55, -0.98, -1.02, 0.008);
  k.plane(scene, 0x8a5a33, 9, 0.05, AX, 0.4, -1.0); k.plane(scene, 0x8a5a33, 9, 0.05, AX + 9, 0.4, -1.0);
  bush(AX - 3.0, -1.5, 0.5, 0x58a84a); bush(AX + 3.3, -1.6, 0.55, 0x4a9a52);
  k.cloud(AX - 3, 6.8, -12, 1.1); k.cloud(AX + 3.2, 7.6, -12, 0.9); k.birds([[AX, 5.6, 2]], -9);
}

// ---------- OFICINA (x = 160): papel de pared, bandera, escritorio con papeles, archivero, ventana ----------
{ surface(scene, tex.stripes({ a: '#efe0bf', b: '#e3cd9e', dot: '#cfae6c' }, 20, 5.5), 34, 12, OX, 6, -2.2);
  surface(scene, tex.planks({ base: '#6b4a3a', line: '#3f2a20' }, 30, 1), 34, 1.0, OX, 0.5, -2.19); k.plane(scene, INK, 34, 0.07, OX, 1.02, -2.18);
  surface(scene, tex.planks({ base: '#a86f3a', line: '#7a4a24', seed: 4 }, 9, 7), 34, 26, OX, 0.001, 3, true);
  windowPic(scene, 1.3, 1.8, OX - 3.2, 2.9, -2.16, { curtain: '#2f4a8a' });
  picture(scene, 1.6, 1.1, OX + 1.4, 3.0, -2.15, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8102e'; g.beginPath(); g.arc(W / 2, H / 2, H * 0.3, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 400);
  picture(scene, 1.8, 1.2, OX + 3.9, 2.9, -2.15, (g, W, H) => { g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#7fbf6a'; for (const [x, y, rr] of [[0.3, 0.6, 0.18], [0.55, 0.45, 0.22], [0.75, 0.7, 0.14], [0.4, 0.8, 0.12]]) { g.beginPath(); g.ellipse(W * x, H * y, W * rr, H * rr * 0.8, 0, 0, 7); g.fill(); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 400);
  block(scene, 0x6b3a22, OX - 1.8, OX + 1.8, 0.74, 0.84, -0.4, 0.5, 0.016); for (const x of [-1.7, 1.7]) block(scene, 0x6b3a22, OX + x - 0.06, OX + x + 0.06, 0, 0.74, -0.3, 0.4, 0.012);
  block(scene, 0x8a95a3, OX + 3.0, OX + 4.0, 0, 1.6, -1.7, -1.0, 0.016); for (const y of [0.4, 0.8, 1.2]) block(scene, 0x6f7a88, OX + 3.05, OX + 3.95, y - 0.12, y + 0.12, -0.99, -0.97, 0.008);
  for (let i = 0; i < 3; i++) { const sp = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04 + i * 0.01, 0.3), flat(0xfff7de)), 0.008); sp.position.set(OX - 1.2 + i * 0.7, 0.88, 0.05); sp.rotation.y = 0.2 * i; scene.add(sp); }
  const lm = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 12), flat(0x3f8f6b)), 0.01); lm.position.set(OX + 1.3, 0.94, 0.0); scene.add(lm);
}
const photoBig = picture(scene, 0.62, 0.46, OX, 1.0, 0.7, (g, W, H) => { g.fillStyle = '#fff7de'; g.fillRect(0, 0, W, H); g.fillStyle = '#7fbf6a'; g.fillRect(16, 16, W - 32, H - 32);
  g.fillStyle = '#3f8f3a'; for (const x of [0.2, 0.8]) { g.beginPath(); g.arc(W * x, H * 0.4, H * 0.22, 0, 7); g.fill(); }
  g.fillStyle = '#9a8f5a'; g.fillRect(W * 0.38, H * 0.42, W * 0.24, H * 0.4); g.fillStyle = '#f6d2ae'; g.beginPath(); g.arc(W / 2, H * 0.34, H * 0.13, 0, 7); g.fill(); g.fillStyle = '#8a8048'; g.fillRect(W * 0.42, H * 0.18, W * 0.16, H * 0.08);
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 300); photoBig.visible = false;
const photoFam = picture(scene, 0.34, 0.26, 0, 1, 0.7, (g, W, H) => { g.fillStyle = '#fff7de'; g.fillRect(0, 0, W, H); g.fillStyle = '#f0b878'; g.fillRect(14, 14, W - 28, H - 28);
  for (const [x, col, rr] of [[0.28, '#3f6ea8', 0.14], [0.5, '#c8443a', 0.16], [0.72, '#6a8f4f', 0.12]]) { g.fillStyle = col; g.fillRect(W * x - W * 0.07, H * 0.55, W * 0.14, H * 0.35); g.fillStyle = '#f6d2ae'; g.beginPath(); g.arc(W * x, H * 0.45, H * rr, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 256); photoFam.visible = false;

// ---------- LIBRERÍA (x = 200): estantes llenos de libros, mostrador, escalera, plantas ----------
{ surface(scene, tex.planks({ base: '#9a6a3f', line: '#6a4524', seed: 5 }, 22, 3), 34, 12, LX, 6, -2.2);
  surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527', seed: 2 }, 9, 7), 34, 26, LX, 0.001, 3, true);
  const shelf = (w, h, x, y, seed) => picture(scene, w, h, x, y, -2.15, (g, W, H) => { g.fillStyle = '#6a4524'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 6; const rr = rnd(seed); const rows = 4;
    for (let row = 0; row < rows; row++) { let x = 10; while (x < W - 30) { const bw = 16 + rr() * 20, bh = H / rows * (0.55 + rr() * 0.35); g.fillStyle = ['#c8443a', '#3b82c4', '#d9a441', '#3f8f6b', '#8a6bbf', '#e9e0c8'][Math.floor(rr() * 6)]; g.fillRect(x, (row + 1) * H / rows - 8 - bh, bw, bh); g.strokeRect(x, (row + 1) * H / rows - 8 - bh, bw, bh); x += bw + 3; }
      g.fillStyle = '#8a5a33'; g.fillRect(0, (row + 1) * H / rows - 10, W, 10); g.strokeRect(0, (row + 1) * H / rows - 10, W, 10); } g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 420);
  shelf(3.4, 3.2, LX - 3.4, 2.3, 3); shelf(3.4, 3.2, LX + 0.2, 2.3, 8); shelf(3.4, 3.2, LX + 3.8, 2.3, 13);
  block(scene, 0x7a4b2a, LX + 1.8, LX + 4.2, 0, 1.0, -1.0, -1.7, 0.016); block(scene, 0x9a6638, LX + 1.7, LX + 4.3, 1.0, 1.07, -0.95, -1.75, 0.012);
  for (let i = 0; i < 4; i++) block(scene, [0xc8443a, 0x3b82c4, 0xd9a441, 0x3f8f6b][i], LX + 2.3 + i * 0.1, LX + 2.9 + i * 0.1, 1.07 + i * 0.1, 1.17 + i * 0.1, -1.05, -1.55, 0.008);
  block(scene, 0x7a4b2a, LX - 3.4, LX - 2.2, 0, 0.8, -0.3, 0.6, 0.016); block(scene, 0x9a6638, LX - 3.5, LX - 2.1, 0.8, 0.86, -0.35, 0.65, 0.012);
  for (let i = 0; i < 3; i++) block(scene, [0xd9a441, 0x8a6bbf, 0xc8443a][i], LX - 3.3, LX - 2.4, 0.86 + i * 0.1, 0.96 + i * 0.1, -0.1 + 0.03 * i, 0.4, 0.008);
  const pot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 14), flat(0xb5653a)), 0.012); pot.position.set(LX - 4.8, 0.15, -0.8); scene.add(pot); bush(LX - 4.8, -0.8, 0.28, 0x4a9a52).position.y = 0.5;
  const lamp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.3, 14, 1, true), flat(0xffe9a3, { side: THREE.DoubleSide })), 0.014); lamp.position.set(LX + 0.2, 3.9, 0.2); scene.add(lamp);
  picture(scene, 2.6, 0.7, LX + 0.2, 4.55, -2.1, (g, W, H) => { g.fillStyle = '#2f5a44'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); g.fillStyle = '#ffd23a'; g.font = '800 64px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LIBROS', W / 2, H / 2 + 4); }, 400);
}

// ---------- fusil, gorras, volantes, carta, trapo blanco, orden, avión, mochila ----------
const rifle = new THREE.Group(); scene.add(rifle);
{ const st = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 0.06), flat(0x8a5a33)), 0.008); st.position.y = -0.4; rifle.add(st);
  const br = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8), flat(0x4a4f5a)), 0.008); br.position.y = 0.3; rifle.add(br); }
const rifleHold = (tn, hi, rz, dy = 0.1, dz = 0.02, dx = 0) => { tn.hand(hi, tmp); rifle.visible = true; rifle.position.copy(tmp).add(tmp2.set(dx, dy, dz)); rifle.rotation.set(0, 0, rz); };
function makeKepi() { const g = new THREE.Group(); const cy = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.12, 20), flat(0x8a8048)), 0.012); cy.position.y = 0.06; g.add(cy);
  const vs = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 8), flat(0x15171c)), 0.01); vs.scale.set(1, 0.15, 1); vs.position.set(0, 0.03, 0.13); g.add(vs);
  const bd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), flat(0xffd23a)), 0.006); bd.position.set(0, 0.07, 0.16); g.add(bd); g.visible = false; scene.add(g); return g; }
const kepis = [makeKepi(), makeKepi()];
const paper = (txt, w, h) => { const m = k.sign(txt, w, h, { bg: '#fff7de' }); m.visible = false; scene.add(m); return m; };
const heroLeaf = paper('PAZ', 0.36, 0.46), letter = paper('', 0.46, 0.36), orden = paper('ORDEN', 0.5, 0.36);
for (let i = 0; i < 4; i++) k.plane(letter, INK, 0.3 - (i % 2) * 0.1, 0.014, -0.02, 0.1 - i * 0.065, 0.002);
const leaves = Array.from({ length: 12 }, (_, i) => { const m = k.sign(i % 3 ? '' : 'PAZ', 0.24, 0.32, { bg: '#fff7de' }); if (i % 3) for (let j = 0; j < 3; j++) k.plane(m, INK, 0.16, 0.012, 0, 0.08 - j * 0.07, 0.002); m.visible = false; scene.add(m); return m; });
const flag = new THREE.Group(); scene.add(flag);
{ const stk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 8), flat(0x7a4b2a)), 0.006); stk.position.y = 0.2; flag.add(stk);
  const cl = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.02), flat(0xffffff)), 0.008); cl.position.set(0.27, 0.5, 0); flag.add(cl); }
flag.visible = false;
const plane = new THREE.Group(); scene.add(plane);
{ const fu = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 10), flat(0xd8dde6)), 0.014); fu.scale.set(1.7, 0.42, 0.42); plane.add(fu);
  const wg = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 2.6), flat(0x5a7fb0)), 0.012); wg.position.set(0.1, 0.02, 0); plane.add(wg);
  const tl = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 0.06), flat(0x5a7fb0)), 0.01); tl.position.set(-0.85, 0.3, 0); plane.add(tl);
  const st = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.8), flat(0x5a7fb0)), 0.01); st.position.set(-0.85, 0.1, 0); plane.add(st);
  const cb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), flat(0x7cc4f0)), 0.01); cb.position.set(0.15, 0.18, 0); plane.add(cb);
  const pr = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), new THREE.MeshBasicMaterial({ color: 0x1e1428, transparent: true, opacity: 0.28, side: THREE.DoubleSide })); pr.rotation.y = PI / 2; pr.position.set(0.88, 0, 0); plane.add(pr); }
plane.visible = false; plane.scale.setScalar(1.4);
const planeX = t => lerp(-3.0, 4.5, lin(t, 10.0, 12.5));

// ---------- personajes ----------
const KH = 0x9a8f5a;
const onoda = makeToon({ shirt: KH, hair: 0x23262d, hat: { type: 'kepi', color: 0x8a8048 }, detail: ['collar', 'belt', 'buttons'], trim: 0xb5ab78 }); scene.add(onoda.root);
const sA = makeToon({ shirt: 0x86915a, hair: 0x2b2118, hat: { type: 'kepi', color: 0x7f8a48 }, detail: ['collar', 'belt'], trim: 0xb5ab78 }); scene.add(sA.root);
const sS = makeToon({ shirt: 0xa39a64, hair: 0x23262d, hat: { type: 'kepi', color: 0x8a8048 }, detail: ['collar', 'belt'], trim: 0xb5ab78 }); scene.add(sS.root);
const sK = makeToon({ shirt: 0x8a8f5a, hair: 0x3a2a1c, hat: { type: 'kepi', color: 0x7f8a48 }, detail: ['collar', 'belt'], trim: 0xb5ab78 }); scene.add(sK.root);
const suz = makeToon({ shirt: 0xd9573a, hair: 0x3a2a1c, detail: ['collar'], trim: 0xffffff }); scene.add(suz.root);
{ const bp = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.22), flat(0x3f6ea8)), 0.014); bp.position.set(0, 0.95, -0.3); suz.root.add(bp);
  const bp2 = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.4, 12), flat(0xb5653a)), 0.01); bp2.rotation.z = PI / 2; bp2.position.set(0, 1.3, -0.3); suz.root.add(bp2); }
const tanL = makeToon({ shirt: 0xe8e0cc, hair: 0xc8c8c8, mustache: true, detail: ['collar', 'apron'], trim: 0x8a5a33 }); scene.add(tanL.root);
const tanS = makeToon({ shirt: 0x2f3a5a, hair: 0xc8c8c8, mustache: true, hat: { type: 'fedora', color: 0x3a3f4d, band: 0x15171c }, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(tanS.root);
const off1 = makeToon({ shirt: 0x5a5f6a, hair: 0x23262d, hat: { type: 'bowler', color: 0x23262d, band: 0x15171c }, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(off1.root);
const off2 = makeToon({ shirt: 0x3a4a6a, hair: 0x6b4a2a, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(off2.root);
const v1 = makeToon({ shirt: 0xf1e6cf, hair: 0x23262d, hat: { type: 'boater', color: 0xe0c060, band: 0x8a5a33 }, detail: ['collar'], trim: 0xffffff }); scene.add(v1.root);
const v2 = makeToon({ shirt: 0x3f7fa8, hair: 0x3a2a1c, hat: { type: 'boater', color: 0xe0c060, band: 0xc8443a }, detail: ['buttons'] }); scene.add(v2.root);
const v3 = makeToon({ shirt: 0x6aa84f, hair: 0x23262d, detail: ['collar'], trim: 0xffffff }); scene.add(v3.root);
const head = { o: V(0, 0, 0), a: V(0, 0, 0), s: V(0, 0, 0), kk: V(0, 0, 0), z: V(0, 0, 0), tl: V(0, 0, 0), ts: V(0, 0, 0), v1: V(0, 0, 0), v2: V(0, 0, 0), v3: V(0, 0, 0), f1: V(0, 0, 0), f2: V(0, 0, 0) };
const idle = (x, h = 1.0, z = 0.4) => ({ handL: V(x - 0.34, h, z), wL: 0.9, handR: V(x + 0.34, h, z), wR: 0.9 });

// =====================================================================================
// ONODA
// =====================================================================================
const leafPos = V(0, 0, 0);
function heroLeafPos(t) { const u = lin(t, 4.7, 6.7), s = 0.6 + 0.0; return leafPos.set(0.55 - 0.45 * u + 0.35 * Math.sin(u * 7) * (1 - u), lerp(4.2, 1.5, u) + 0.12 * Math.sin(u * 11), 0.45); }
function poseO(t) {
  let p, riHand = null, riRot = 0;
  if (t < c[3]) {                                                 // SELVA (0): hoja, volantes, carta
    const x = 0, z = 0.2;
    if (t < c[1]) {                                               // alerta con el fusil al cielo
      p = { x, z, face: 0.3 * Math.sin(t * 1.4), squash: breathe(t), look: V(1.6 * Math.sin(t * 1.6), 1.3, 3), y: hop(t, 0.05, 0.05, 0.3),
        ...moodAt(t, [[0, 'worried'], [2.3, 'angry'], [3.6, 'worried']]), handR: arm(x + 0.36, 1.0, 0.4), wR: 1, handL: arm(x + 0.3, 1.5, 0.42), wL: 1 };
      riHand = 1; riRot = -0.05;
    } else if (t < 6.7) {                                         // mira la hoja que baja y la atrapa
      const catchU = prog(t, 6.15, 6.7), look = V(0.5, 3.3 - 1.3 * catchU, 2.2);
      p = { x, z, face: 0.2, squash: breathe(t) * settle(t, 6.7, 0.08), look, y: hop(t, 6.7, 0.08, 0.3), ...moodAt(t, [[c[1], 'surprised'], [raroT + 0.4, 'neutral'], [avisoT + 0.3, 'surprised']]),
        handR: arm(x + 0.38, 1.0, 0.4), wR: 1, handL: V(lerp(x - 0.34, heroLeafPos(t).x - 0.12, catchU), lerp(1.0, heroLeafPos(t).y - 0.05, catchU), 0.45), wL: 1 };
      riHand = 1; riRot = 0.2;
    } else if (t < 9.1) {                                         // lee, desconfía, la arruga
      const crumple = prog(t, 8.95, 9.15), thr = prog(t, 9.15, 9.5);
      p = { x, z, face: 0.2 + 0.12 * Math.sin(t * 2), squash: breathe(t) * settle(t, 8.4, 0.05), look: t < tomT - 0.2 ? V(x + 0.05, 0.85, 1.7) : toCam(V(x, 1.4, 0)), y: hop(t, 8.95, 0.12, 0.3), tilt: t > tomT - 0.2 ? 0.14 * Math.sin((t - tomT) * 4) : 0,
        ...moodAt(t, [[6.7, 'worried'], [tomT - 0.25, 'sly'], [trampT - 0.3, 'angry']]),
        handR: arm(x + 0.38, 1.0, 0.4), wR: 1, handL: arm(x + 0.05 + 0.6 * thr, 1.15 - 0.7 * thr + 0.06 * crumple, 0.55), wL: 1 };
      riHand = 1; riRot = 0.2;
    } else if (t < c[2]) {                                        // tira la hoja, mira al cielo: avión y volantes
      const letterOn = t >= cartT - 0.55, rip = prog(t, 14.9, 15.1);
      if (t < cartT - 0.55) {
        p = { x, z, face: 0.18, squash: breathe(t) * settle(t, 9.5, 0.1), look: V(planeX(t) * 0.7, 3.8, 2.2), y: hop(t, 9.55, 0.1, 0.3), tilt: 0.1 * Math.sin(t * 2),
          ...moodAt(t, [[9.4, 'angry'], [9.7, 'surprised']]), ...idle(x, 1.0, 0.4) }; riHand = 1; riRot = 0.1;
        p.handL = arm(x - 0.34, 1.0, 0.4); p.handR = arm(x + 0.38, 1.0, 0.4); p.wL = 0.9;
      } else if (t < 14.9) {
        p = { x, z, face: 0.12, squash: breathe(t) * settle(t, cartT - 0.5, 0.08), look: t < famT + 0.2 ? V(x, 1.2, 1.6) : toCam(V(x, 1.4, 0)), y: hop(t, cartT - 0.1, 0.08, 0.3), tilt: 0.1 * Math.sin(t * 2.5),
          ...moodAt(t, [[cartT - 0.6, 'surprised'], [cartT + 0.3, 'worried'], [deciaT - 0.2, 'sly'], [trucoT - 0.25, 'angry']]),
          handL: arm(x - 0.14, 0.98, 0.52), wL: 1, handR: arm(x + 0.14, 0.98, 0.52), wR: 1 };
      } else {
        p = { x, z, face: 0.1, squash: breathe(t) * settle(t, 15.0, 0.1), look: toCam(V(x, 1.4, 0)), y: hop(t, 15.0, 0.12, 0.3), ...moodAt(t, [[14.8, 'angry']]),
          handL: arm(x - 0.5 - 0.2 * rip, 1.0 + 0.3 * rip, 0.45), wL: 1, handR: arm(x + 0.5 + 0.2 * rip, 1.0 + 0.3 * rip, 0.45), wR: 1 };
        if (t > 15.4) { p.handR = arm(x + 0.3, 1.5 + 0.1 * Math.sin(t * 12), 0.45); p.handL = arm(x - 0.3, 1.0, 0.4); riHand = null; }
      }
    }
    if (t >= cartT - 0.55 && t < 15.3) rifle.visible = false;
    else if (t >= 15.3 && t < c[3]) { riHand = 1; riRot = 0.05; }
  } else if (t < c[5]) {                                   // CAMPAMENTO (40): saludo, esconderse, fogata
    const x0 = CX + 0.2, tt = t - c[3];
    if (t < 18.35) {
      p = { x: x0, z: 0.25, face: 0.25, squash: breathe(t) * settle(t, c[3] + 0.1, 0.08), look: V(x0 + 0.3, 1.4, 4), y: hop(t, c[3] + 0.05, 0.1, 0.3), ...moodAt(t, [[c[3], 'angry'], [jamT, 'angry'], [escT - 0.3, 'neutral']]),
        handR: arm(x0 + 0.2, 1.62, 0.45), wR: 1, handL: arm(x0 - 0.3, 1.1, 0.42), wL: 1 }; riHand = 0; riRot = 0.05;
    } else if (t < 19.4) {
      const w = go(t, 18.35, 19.3, x0, CX + 0.6, 0.34); p = { ...w, z: 0.25, face: 0.8, look: V(w.x + 0.5, 1.3, 3.5), mood: 'worried', handR: arm(w.x + 0.3, 1.0, 0.35), wR: 0.8, handL: arm(w.x - 0.3, 1.0, 0.3), wL: 0.8 }; riHand = 0; riRot = 0.1;
    } else if (t < 21.2) {
      const x = CX + 0.6; p = { x, z: 0.25, face: 0.7, squash: breathe(t), crouch: 0.6 * prog(t, 19.4, 19.8), look: V(x + 1.6 * Math.sin((t - 19.4) * 1.6), 1.0, 2.2), ...moodAt(t, [[19.4, 'worried']]),
        handR: arm(x + 0.3, 0.9, 0.4), wR: 1, handL: arm(x - 0.3, 0.9, 0.4), wL: 1 }; riHand = 1; riRot = -0.55;
    } else {
      const x = CX + 0.6, mourn = prog(t, murT - 0.1, murT + 0.5);
      p = { x, z: 0.25, face: lerp(0.7, 0.25, prog(t, 24.3, 25.0)), squash: breathe(t), crouch: 0.6 * (1 - prog(t, 24.9, 25.4)), look: t < 23.2 ? V(x + 1.6 * Math.sin((t - 21.2) * 1.4), 1.0, 2.2) : (t < 24.3 ? V(x + 1.2, 1.4, 2.4) : V(x - 0.4, 0.2, 1.4)),
        ...moodAt(t, [[21.2, 'worried'], [entT - 0.1, 'surprised'], [murT - 0.1, 'worried']]), handR: arm(x + 0.3, 0.9, 0.4), wR: 1, handL: arm(x - 0.3, 0.9, 0.4), wL: 1 }; riHand = 1; riRot = -0.55;
    }
  } else if (t < c[8]) {                                   // SELVA B (80): el encuentro  (35.3 a 39.87)
    const x = BX + 2.1 - 0.5 * prog(t, 35.32, 35.9), pop = back(lin(t, encT - 0.55, encT - 0.2));
    if (t < encT - 0.55) { hide(onoda); rifle.visible = false; return; }
    const no = win(t, dijoT, rendT + 0.3, 0.15), sal = win(t, comT - 0.5, c[8], 0.15);
    p = { x, z: 0.1, face: -0.5, squash: Math.max(pop, 0.01) * breathe(t), look: V(BX + 0.4, 1.4, 2.6), tilt: 0.16 * Math.sin(t * 7) * no + 0.05, y: hop(t, encT - 0.2, 0.15, 0.4),
      ...moodAt(t, [[0, 'surprised'], [encT + 0.5, 'neutral'], [dijoT - 0.1, 'angry'], [comT - 0.2, 'neutral']]),
      handR: arm(x + 0.36, 1.0, 0.4), wR: 1, handL: arm(x + 0.34, 1.45, 0.42), wL: 1 }; riHand = 1; riRot = -0.03;
    if (sal > 0.05) { p.handL = arm(x - 0.2, 1.62, 0.45); p.handR = arm(x + 0.36, 1.0, 0.4); riHand = 1; riRot = 0.0; }
    if (no > 0.5 && sal < 0.05) { p.handL = arm(x + 0.34, 1.45, 0.42); }
  } else if (t < c[10]) {
    if (t < c[9]) { hide(onoda); rifle.visible = false; return; }
    const x = ZX + 1.0, lower = prog(t, 50.3, 51.3), sal = win(t, 48.45, 49.1, 0.15);
    p = { x, z: 0.15, face: -0.45, squash: breathe(t) * settle(t, IMPACT, 0.1), look: t < c[9] + 0.5 ? V(ZX - 0.2, 1.4, 2.4) : (t < recT ? V(ZX - 0.2, 1.4, 2.4) : toCam(V(x, 1.4, 0))), y: hop(t, IMPACT, 0.15, 0.4),
      ...moodAt(t, [[c[9], 'worried'], [IMPACT, 'surprised'], [ord2T, 'neutral'], [recT - 0.1, 'surprised'], [solT, 'worried'], [armT + 0.2, 'neutral']]),
      handR: arm(x + lerp(0.36, 0.6, lower), lerp(1.0, 0.3, lower), 0.42), wR: 1, handL: arm(x - 0.3, 0.95, 0.42), wL: 0.9 };
    if (sal > 0.05) { p.handL = arm(x - 0.2, 1.62, 0.45); p.face = -0.3; }
    riHand = 1; riRot = lerp(-0.12, -1.45, lower);
    if (lower >= 1) { rifle.visible = true; rifle.position.set(x + 0.9, 0.09, 0.5); rifle.rotation.set(0, 0, -PI / 2 - 0.05); riHand = null; }
  } else {                                                         // SELVA (0): final en calma, como el cuadro 0
    const x = 0, z = 0.2, sm = prog(t, 55.4, 56.0);
    p = { x, z, face: 0.2, squash: breathe(t) * settle(t, c[10] + 0.05, 0.08), look: t < 55.2 ? V(0.6, 1.8, 3.4) : toCam(V(x, 1.4, 0)), y: hop(t, c[10] + 0.05, 0.06, 0.3),
      ...moodAt(t, [[c[10], 'neutral'], [paraT, 'neutral'], [diaT - 0.4, 'happy']]), ...idle(x, 0.82, 0.3), tilt: 0.05 * Math.sin(t * 2) };
    rifle.visible = true; rifle.position.set(x + 1.0, 0.09, 0.5); rifle.rotation.set(0, 0, -PI / 2 + 0.1); riHand = null;
  }
  P(onoda, p, t, 0.9); if (riHand !== null) rifleHold(onoda, riHand, riRot, 0.1, 0.02, t >= c[9] && t < c[10] ? 0.1 : 0);
  onoda.head.getWorldPosition(head.o);
}

// ---------- compañeros (campamento) ----------
function poseComps(t) {
  const on = t >= c[3] && t < c[5];
  if (!on) { hide(sA, sS, sK); kepis.forEach(m => { m.visible = false; }); flag.visible = false; return; }
  const crouch = prog(t, escT - 0.1, escT + 0.4) * (1 - prog(t, entT - 0.1, entT + 0.2));
  // A (se entrega): sale caminando con un trapo blanco
  const aWalk = go(t, entT + 0.9, c[5] - 0.2, CX + 2.6, CX + 8.0, 0.36), stand = t < entT + 0.9, flagUp = win(t, entT - 0.1, c[5], 0.15);
  const ax = stand ? CX + 2.6 : aWalk.x;
  P(sA, stand ? { x: ax, z: 0.1, face: -0.55, squash: breathe(t, 1) * settle(t, c[3] + 0.15, 0.1), crouch: 0.45 * crouch, look: V(CX - 0.3, 1.3, 2.4), y: hop(t, entT, 0.1, 0.3),
    ...moodAt(t, [[c[3], 'worried'], [entT - 0.1, 'neutral']]), handL: arm(ax - 0.3, 1.0, 0.4), wL: 0.8, handR: flagUp > 0.05 ? arm(ax + 0.3, 1.75 + 0.12 * Math.sin(t * 9), 0.45) : arm(ax + 0.3, 1.0, 0.4), wR: 1 }
    : { ...aWalk, z: 0.1, face: 1.1, look: V(ax + 1.5, 1.3, 3), mood: 'neutral', handL: arm(ax - 0.3, 1.0, 0.3), wL: 0.7, handR: arm(ax + 0.3, 1.75 + 0.12 * Math.sin(t * 9), 0.45), wR: 1 }, t, 1);
  sA.head.getWorldPosition(head.a);
  // S y K se desvanecen con destellos
  const sS_sc = 1 - prog(t, murT - 0.05, murT + 0.38), kK_sc = 1 - prog(t, tirT - 0.3, tirT + 0.1);
  P(sS, { x: CX + 1.5, z: 0.0, face: -0.5, squash: breathe(t, 2), crouch: 0.45 * crouch, look: V(CX - 0.3, 1.3, 2.4), ...moodAt(t, [[c[3], 'worried'], [entT, 'worried'], [murT - 0.2, 'surprised']]), ...idle(CX + 1.5) }, t, 2); sS.root.scale.setScalar(Math.max(sS_sc, 0.001)); sS.root.visible = sS_sc > 0.02; sS.head.getWorldPosition(head.s);
  P(sK, { x: CX - 0.8, z: 0.0, face: 0.6, squash: breathe(t, 3), crouch: 0.45 * crouch, look: V(CX + 0.3, 1.3, 2.4), ...moodAt(t, [[c[3], 'worried'], [entT, 'worried'], [tirT - 0.2, 'surprised']]), ...idle(CX - 0.8) }, t, 3); sK.root.scale.setScalar(Math.max(kK_sc, 0.001)); sK.root.visible = kK_sc > 0.02; sK.head.getWorldPosition(head.kk);
  // gorras que quedan
  const kp = [[CX + 1.5, murT + 0.3], [CX - 0.1, tirT + 0.1]];
  kepis.forEach((m, i) => { const u = back(lin(t, kp[i][1], kp[i][1] + 0.3)); m.visible = u > 0.02 && t >= kp[i][1]; m.position.set(kp[i][0], 0.03, 1.0); m.scale.setScalar(Math.max(u, 0.001) * 1.6); m.rotation.y = 0.3; });
  // trapo blanco
  flag.visible = flagUp > 0.05 && ax < CX + 7.9 && t < c[5] - 0.15;
  if (flag.visible) { sA.hand(1, tmp); flag.position.copy(tmp).add(tmp2.set(0.02, 0.05, 0.02)); flag.rotation.z = -0.1 + 0.25 * Math.sin(t * 9); }
}

// ---------- Suzuki ----------
function poseSuz(t) {
  if (t >= c[6] && t < c[8]) {                                    // selva B
    const wk = go(t, c[6] + 0.05, encT - 0.35, BX - 3.8, BX + 0.3, 0.42), stop = t >= encT - 0.35;
    const x = wk.x, talk1 = win(t, encT + 0.3, dijoT, 0.15);
    const p = stop ? { x, z: 0.2, face: 0.55, squash: breathe(t, 1) * settle(t, encT - 0.35, 0.1), y: hop(t, encT - 0.35, 0.12, 0.3), look: t < dijoT + 0.6 ? V(BX + 1.9, 1.4, 2.4) : toCam(V(x, 1.4, 0)), tilt: 0.06 * Math.sin(t * 3),
      ...moodAt(t, [[0, 'surprised'], [encT - 0.1, 'happy'], [dijoT + 0.2, 'worried'], [comT, 'neutral']]), handR: talk(t, x, 0.2, 1, 1), wR: 0.9, handL: talk(t, x, 0.2, -1, 2.5), wL: 0.7 }
      : { ...wk, z: 0.2, face: 0.85, look: V(x + 1.0, 1.4, 4), mood: 'happy', handL: arm(x - 0.3, 1.0, 0.3), wL: 0.8, handR: arm(x + 0.3, 1.0, 0.3), wR: 0.8 };
    P(suz, p, t, 4); suz.head.getWorldPosition(head.z);
  } else if (t >= c[8] && t < enc2T - 0.0) {                      // oficina: muestra las fotos
    const x = OX - 0.9, pr = win(t, fotT - 0.55, enc2T, 0.2);
    P(suz, { x, z: 0.3, face: 0.5, squash: breathe(t, 1) * settle(t, c[8] + 0.1, 0.1), y: hop(t, fotT, 0.1, 0.3), look: V(OX + 0.2, 1.4, 2.4), ...moodAt(t, [[0, 'happy'], [fotT, 'happy']]),
      handR: arm(x + 0.3, 1.2 + 0.1 * pr, 0.55), wR: 1, handL: arm(x + 0.15, 1.2, 0.55), wL: 1 }, t, 4); suz.head.getWorldPosition(head.z);
  } else hide(suz);
}
// photo en manos de Suzuki (oficina)
// ---------- funcionarios y Taniguchi ----------
function poseOffs(t) {
  if (t >= c[8] && t < enc2T) {                                   // oficina
    const x1 = OX + 0.4, x2 = OX + 1.8, sur = prog(t, fotT, fotT + 0.3);
    P(off1, { x: x1, z: 0.1, face: -0.5, squash: breathe(t, 1) * settle(t, fotT + 0.1, 0.1), y: hop(t, fotT + 0.1, 0.1, 0.3), look: V(OX - 0.7, 1.3, 1.6), tilt: 0.08 * Math.sin(t * 5) * sur,
      ...moodAt(t, [[0, 'neutral'], [fotT + 0.1, 'surprised']]), handR: arm(x1 + 0.35, 1.3, 0.5), wR: sur, handL: arm(x1 - 0.3, 1.0, 0.4), wL: 0.8 }, t, 5); off1.head.getWorldPosition(head.f1);
    P(off2, { x: x2, z: 0.2, face: -0.6, squash: breathe(t, 2) * settle(t, fotT + 0.4, 0.1), y: hop(t, fotT + 0.4, 0.1, 0.3), look: V(OX - 0.6, 1.3, 1.6),
      ...moodAt(t, [[0, 'neutral'], [fotT + 0.4, 'surprised'], [gobT, 'worried']]), handL: arm(x2 - 0.3, 1.0, 0.4), wL: 0.8, handR: arm(x2 + 0.3, 1.0, 0.4), wR: 0.8 }, t, 6); off2.head.getWorldPosition(head.f2);
  } else if (t >= enc2T - 0.0 && t < c[9]) {                       // librería: llegan a buscarlo
    const x1 = LX - 1.9, x2 = LX - 3.1, tap = win(t, cmd2T, libT, 0.15);
    P(off1, { x: x1, z: 0.4, face: 0.5, squash: breathe(t, 1) * settle(t, enc2T + 0.1, 0.1), look: V(LX + 0.2, 1.4, 2.0), ...moodAt(t, [[0, 'neutral'], [libT, 'surprised']]), handR: arm(x1 + 0.3, 1.0 + 0.4 * tap, 0.4), wR: 1, handL: arm(x1 - 0.3, 1.0, 0.4), wL: 0.8 }, t, 5); off1.head.getWorldPosition(head.f1);
    P(off2, { x: x2, z: 0.4, face: 0.6, squash: breathe(t, 2) * settle(t, enc2T + 0.2, 0.1), look: V(LX + 0.2, 1.4, 2.0), ...moodAt(t, [[0, 'neutral'], [libT, 'surprised']]), ...idle(x2) }, t, 6); off2.head.getWorldPosition(head.f2);
  } else hide(off1, off2);
  // el librero
  if (t >= enc2T && t < c[9]) {
    const x = LX + 0.5, lift = win(t, libT - 0.4, c[9], 0.2);
    P(tanL, { x, z: 0.0, face: -0.3, squash: breathe(t, 3) * settle(t, enc2T + 0.3, 0.1), y: hop(t, libT, 0.14, 0.3), look: t < 43.5 ? V(x - 1.0, 1.6, 2.2) : toCam(V(x, 1.4, 0)), tilt: 0.06 * Math.sin(t * 3),
      ...moodAt(t, [[0, 'neutral'], [cmd2T - 0.1, 'neutral'], [libT - 0.2, 'surprised']]), handR: arm(x + 0.35, 1.0 + 0.45 * lift + 0.08 * Math.sin(t * 8), 0.5), wR: 1, handL: arm(x - 0.3, 1.3 - 0.2 * lift, 0.42), wL: 1 }, t, 7); tanL.head.getWorldPosition(head.tl);
  } else hide(tanL);
  // el comandante en el claro
  if (t >= c[9] && t < c[10]) {
    const wk = go(t, c[9] + 0.05, 47.2, ZX - 1.2, ZX - 0.4, 0.3), stop = t >= 47.2;
    const x = wk.x, give = win(t, ord2T - 0.4, 49.0, 0.2), sal = win(t, 48.5, 49.4, 0.15);
    const p = stop ? { x, z: 0.2, face: 0.5, squash: breathe(t, 3) * settle(t, 47.2, 0.1), y: hop(t, ord2T, 0.08, 0.3), look: V(ZX + 1.0, 1.4, 2.4), ...moodAt(t, [[0, 'neutral'], [recT, 'happy']]),
      handR: arm(x + 0.5 + 0.1 * give, 1.15, 0.55), wR: 1, handL: arm(x - 0.3, 1.0, 0.4), wL: 0.8 }
      : { ...wk, z: 0.2, face: 0.9, look: V(x + 1.0, 1.4, 3.4), mood: 'neutral', handR: arm(x + 0.3, 1.0, 0.3), wR: 0.8, handL: arm(x - 0.3, 1.0, 0.3), wL: 0.8 };
    P(tanS, p, t, 8); tanS.head.getWorldPosition(head.ts);
  } else hide(tanS);
  // papel de la orden
  { const on = t >= 47.05 && t < 49.1; orden.visible = on; if (on) { tanS.hand(1, tmp); orden.position.copy(tmp).add(tmp2.set(0.15, 0.06, 0.1)); orden.rotation.z = 0.12 * Math.sin(t * 5); orden.scale.setScalar(Math.max(back(lin(t, 47.05, 47.35)), 0.001) * 1.2); if (t > 48.6) { const u = prog(t, 48.6, 49.1); orden.position.x += 0.4 * u; orden.position.y -= 0.35 * u; orden.scale.setScalar(Math.max(1.2 * (1 - u), 0.001)); } } }
}
// ---------- aldeanos ----------
function poseVill(t) {
  if (!(t >= c[5] && t < c[6])) { hide(v1, v2, v3); return; }
  const x1 = AX - 1.4, x2 = AX - 0.1, x3 = AX + 1.3, hat = win(t, vidT - 0.2, c[6], 0.2), cons = win(t, lugT, c[6], 0.3);
  P(v1, { x: x1, z: 0.25, face: 0.55, squash: breathe(t, 1) * settle(t, c[5] + 0.1, 0.1), look: t < oscT ? V(AX - 3, 1.3, 1.8) : toCam(V(x1, 1.4, 0)), y: hop(t, c[5] + 0.1, 0.06, 0.3),
    ...moodAt(t, [[c[5], 'worried'], [oscT, 'worried']]), handR: hat > 0.05 ? arm(x1 + 0.12, 1.05, 0.5) : arm(x1 + 0.34, 1.0, 0.4), wR: 1, handL: arm(x1 - 0.3, 1.0, 0.4), wL: 0.8 }, t, 1); v1.head.getWorldPosition(head.v1);
  P(v2, { x: x2, z: 0.3, face: 0.2, squash: breathe(t, 2) * settle(t, c[5] + 0.2, 0.1), look: t < oscT ? V(AX - 3, 1.3, 1.8) : toCam(V(x2, 1.4, 0)), tilt: 0.1,
    ...moodAt(t, [[c[5], 'worried'], [vidT, 'worried']]), handR: arm(x2 + 0.3, 1.0, 0.4), wR: 0.9, handL: arm(x2 - 0.3, 1.0, 0.4), wL: 0.8 }, t, 2); v2.head.getWorldPosition(head.v2);
  P(v3, { x: x3, z: 0.3, face: -0.2, squash: breathe(t, 3) * settle(t, c[5] + 0.3, 0.1), look: V(AX - 3, 1.3, 1.8), ...moodAt(t, [[c[5], 'worried']]), ...idle(x3) }, t, 3); v3.head.getWorldPosition(head.v3);
}

// ---------- cámara ----------
const shots = [
  // 1) gancho: selva (0)
  { t: 0, pos: [SX, 1.2, 4.2], look: [SX, 1.1, 0] },
  { t: 0.9, pos: [SX, 1.5, 2.9], look: [SX, 1.5, 0.2] },
  { t: 1.6, pos: [SX + 0.1, 0.55, 4.6], look: [SX + 0.1, 1.8, 0] },
  { t: 2.4, pos: [SX - 1.0, 1.3, 4.4], look: [SX, 1.3, 0.1] },
  { t: 3.0, pos: [SX + 0.35, 1.2, 3.0], look: [SX + 0.35, 1.2, 0.3] },
  { t: 3.7, pos: [SX, 1.55, 3.0], look: [SX, 1.55, 0.2] },
  { t: c[1], pos: [SX + 0.2, 1.6, 6.0], look: [SX + 0.2, 2.0, 0] },
  { t: 5.4, pos: [SX + 0.3, 1.9, 5.2], look: [SX + 0.2, 1.9, 0] },
  { t: 6.2, pos: [SX, 1.35, 4.2], look: [SX, 1.35, 0.2] },
  { t: 6.9, pos: [SX + 0.1, 1.2, 2.9], look: [SX + 0.1, 1.2, 0.4] },
  { t: 7.7, pos: [SX, 1.5, 3.0], look: [SX, 1.5, 0.2] },
  { t: 8.4, pos: [SX, 1.5, 2.6], look: [SX, 1.5, 0.2] },
  { t: 9.0, pos: [SX + 0.1, 1.3, 4.2], look: [SX + 0.1, 1.2, 0.2] },
  { t: 9.6, pos: [SX + 0.1, 0.5, 3.8], look: [SX + 0.1, 1.2, 0] },
  { t: c[2], pos: [SX - 0.5, 0.8, 6.5], look: [SX + 0.3, 3.0, 0] },
  { t: 10.9, pos: [SX + 0.2, 2.3, 5.5], look: [SX + 0.2, 2.3, 0] },
  { t: 11.7, pos: [SX, 1.3, 4.6], look: [SX, 1.4, 0.1] },
  { t: cartT - 0.45, pos: [SX, 1.2, 3.0], look: [SX, 1.2, 0.4] },
  { t: 13.0, pos: [SX, 1.5, 3.0], look: [SX, 1.5, 0.2] },
  { t: 13.7, pos: [SX + 0.05, 1.2, 2.5], look: [SX + 0.05, 1.2, 0.5] },
  { t: deciaT - 0.35, pos: [SX, 1.55, 2.8], look: [SX, 1.55, 0.2] },
  { t: 14.85, pos: [SX, 1.3, 4.0], look: [SX, 1.25, 0.2] },
  { t: 15.4, pos: [SX, 0.7, 3.6], look: [SX, 1.4, 0] },
  // 2) campamento (40)
  { t: c[3], pos: [CX + 0.6, 1.4, 7.2], look: [CX + 0.6, 1.2, 0], cut: true },
  { t: 16.8, pos: [CX + 0.2, 1.55, 3.0], look: [CX + 0.2, 1.55, 0.2] },
  { t: jamT - 0.1, pos: [CX + 0.2, 0.7, 3.6], look: [CX + 0.2, 1.5, 0] },
  { t: 18.3, pos: [CX + 0.4, 1.4, 6.0], look: [CX + 0.4, 1.3, 0] },
  { t: escT + 0.15, pos: [CX + 1.2, 1.0, 5.0], look: [CX + 1.2, 0.9, 0.2] },
  { t: 19.9, pos: [CX + 1.2, 2.0, 8.0], look: [CX + 1.2, 1.1, 0] },
  { t: 20.5, pos: [CX + 2.2, 1.3, 3.8], look: [CX + 2.2, 1.2, 0.2] },
  { t: c[4], pos: [CX + 0.4, 1.5, 8.0], look: [CX + 0.4, 1.0, 0.4] },
  { t: cobT - 0.2, pos: [CX + 0.6, 1.1, 4.4], look: [CX + 0.6, 1.0, 0.3] },
  { t: 22.9, pos: [CX + 0.6, 1.1, 3.0], look: [CX + 0.6, 1.1, 0.4] },
  { t: entT - 0.5, pos: [CX + 1.7, 1.5, 7.0], look: [CX + 1.7, 1.4, 0.2] },
  { t: murT - 0.35, pos: [CX + 1.5, 1.3, 3.8], look: [CX + 1.5, 1.3, 0.2] },
  { t: 24.5, pos: [CX - 0.8, 1.2, 3.8], look: [CX - 0.8, 1.2, 0.2] },
  { t: 25.1, pos: [CX + 0.35, 1.3, 8.8], look: [CX + 0.35, 0.9, 0.3] },
  // 3) aldea (120)
  { t: c[5], pos: [AX, 1.5, 8.6], look: [AX, 1.3, 0], cut: true },
  { t: 26.6, pos: [AX - 1.4, 1.55, 3.2], look: [AX - 1.4, 1.5, 0.2] },
  { t: vidT - 0.3, pos: [AX - 1.4, 1.5, 3.4], look: [AX - 1.4, 1.5, 0.3] },
  { t: 28.4, pos: [AX - 0.4, 1.5, 5.4], look: [AX - 0.4, 1.4, 0] },
  { t: 29.3, pos: [AX - 0.1, 1.6, 3.2], look: [AX - 0.1, 1.55, 0.2] },
  { t: oscT + 0.6, pos: [AX - 0.1, 1.4, 6.6], look: [AX - 0.1, 1.3, 0] },
  // 4) selva B (80): Suzuki
  { t: c[6], pos: [BX - 3.4, 1.5, 7.0], look: [BX - 3.4, 1.3, 0], cut: true },
  { t: 32.4, pos: [BX - 3.0, 1.6, 3.2], look: [BX - 3.0, 1.55, 0.2] },
  { t: aventT + 0.4, pos: [BX - 1.8, 1.4, 5.6], look: [BX - 1.4, 1.3, 0], glide: true },
  { t: 34.1, pos: [BX - 0.5, 1.3, 5.6], look: [BX - 0.4, 1.3, 0], glide: true },
  { t: 34.5, pos: [BX - 0.1, 0.7, 3.4], look: [BX - 0.1, 1.4, 0] },
  { t: 35.0, pos: [BX + 0.4, 1.5, 4.6], look: [BX + 0.4, 1.4, 0.2] },
  // 5) el encuentro (misma selva B: sin corte)
  { t: encT - 0.1, pos: [BX + 0.9, 1.4, 6.8], look: [BX + 0.9, 1.3, 0] },
  { t: 36.1, pos: [BX + 0.3, 1.55, 3.1], look: [BX + 0.3, 1.55, 0.2] },
  { t: 36.8, pos: [BX + 1.7, 1.55, 3.1], look: [BX + 1.7, 1.55, 0.2] },
  { t: 37.55, pos: [BX + 1.0, 1.4, 6.6], look: [BX + 1.0, 1.3, 0.1] },
  { t: 38.25, pos: [BX + 1.7, 1.15, 2.9], look: [BX + 1.7, 1.15, 0.3] },
  { t: comT - 0.25, pos: [BX + 1.6, 1.55, 3.0], look: [BX + 1.6, 1.55, 0.2] },
  // 6) oficina (160)
  { t: c[8], pos: [OX - 0.2, 1.5, 7.8], look: [OX - 0.2, 1.3, 0], cut: true },
  { t: 40.65, pos: [OX - 0.7, 1.3, 2.9], look: [OX - 0.7, 1.3, 0.5] },
  { t: 41.4, pos: [OX + 0.45, 1.5, 3.2], look: [OX + 0.45, 1.5, 0.2] },
  { t: 41.95, pos: [OX + 1.7, 1.55, 3.4], look: [OX + 1.8, 1.5, 0.2], glide: true },
  // 7) librería (200)
  { t: enc2T - 0.05, pos: [LX - 1.3, 1.5, 8.4], look: [LX - 1.3, 1.3, 0], cut: true },
  { t: 43.4, pos: [LX + 0.5, 1.6, 3.2], look: [LX + 0.5, 1.6, 0.2] },
  { t: libT - 0.45, pos: [LX + 0.5, 1.6, 2.8], look: [LX + 0.5, 1.6, 0.3] },
  { t: 44.85, pos: [LX - 0.6, 1.45, 6.4], look: [LX - 0.6, 1.4, 0.2] },
  // 8) claro (240): la orden
  { t: c[9], pos: [ZX - 0.2, 1.4, 8.6], look: [ZX - 0.2, 1.2, 0], cut: true },
  { t: IMPACT - 0.1, pos: [ZX + 1.0, 1.5, 3.0], look: [ZX + 1.0, 1.5, 0.2] },
  { t: viaT - 0.1, pos: [ZX - 0.6, 1.3, 6.4], look: [ZX - 0.6, 1.3, 0.2] },
  { t: 47.2, pos: [ZX + 0.3, 1.4, 5.8], look: [ZX + 0.3, 1.3, 0.2] },
  { t: ord2T - 0.35, pos: [ZX + 0.15, 1.3, 5.0], look: [ZX + 0.15, 1.3, 0.3] },
  { t: 48.55, pos: [ZX + 0.2, 1.4, 7.0], look: [ZX + 0.2, 1.3, 0] },
  { t: recT - 0.15, pos: [ZX + 1.0, 1.5, 3.0], look: [ZX + 1.0, 1.5, 0.2] },
  { t: 50.1, pos: [ZX + 0.9, 0.7, 3.8], look: [ZX + 1.0, 1.3, 0] },
  { t: 50.75, pos: [ZX + 1.1, 0.8, 3.0], look: [ZX + 1.1, 0.8, 0.4] },
  { t: 51.3, pos: [ZX + 0.5, 1.1, 6.0], look: [ZX + 0.5, 1.0, 0.2] },
  // 9) selva (0): cierre del bucle
  { t: c[10], pos: [SX, 1.2, 4.2], look: [SX, 1.1, 0], cut: true },
  { t: 53.4, pos: [SX, 1.5, 3.0], look: [SX, 1.5, 0.2] },
  { t: 54.5, pos: [SX + 0.3, 1.0, 5.0], look: [SX + 0.3, 1.0, 0.3] },
  { t: paraT - 0.2, pos: [SX, 1.55, 3.0], look: [SX, 1.55, 0.2] },
  { t: 56.55, pos: [SX, 1.5, 4.2], look: [SX, 1.35, 0.2] },
];
shots.sort((a, b) => a.t - b.t);
k.shots(shots);

// ---------- carteles ----------
tag({ text: 'Filipinas', big: true, off: BIG, from: -0.4, to: 2.35 });
tag({ text: '1945 – 1974', big: true, off: BIG, from: 2.4, to: c[1] - 0.1 });
tag({ text: '¿Aviso de paz?', big: true, off: BIG, from: avisoT - 0.5, to: tomT - 0.3 });
tag({ text: '¡Trampa!', big: true, off: BIG, from: tomT - 0.2, to: c[2] - 0.15 });
tag({ text: 'Volantes', big: true, off: BIG, from: c[2] + 0.1, to: cartT - 0.7 });
tag({ text: 'Carta y foto', big: true, off: BIG, from: cartT - 0.55, to: deciaT - 0.2 });
tag({ text: '“Es un truco”', big: true, off: BIG, from: deciaT - 0.1, to: c[3] - 0.1 });
tag({ text: 'No rendirse', big: true, off: BIG, from: c[3] + 0.15, to: escT - 0.2 });
tag({ text: '3 compañeros', big: true, off: BIG, from: escT + 0.05, to: c[4] - 0.1 });
tag({ text: '1950: se rindió', big: true, off: BIG, from: entT - 0.15, to: murT - 0.2 });
tag({ text: '1954 y 1972', big: true, off: BIG, from: murT - 0.1, to: c[5] - 0.1 });
tag({ text: 'Lugareños', big: true, off: BIG, from: lugT - 1.7, to: vidT + 0.5 });
tag({ text: 'Vidas perdidas', big: true, off: BIG, from: vidT + 0.6, to: oscT - 0.1 });
tag({ text: 'Parte oscura', big: true, off: BIG, from: oscT - 0.05, to: c[6] - 0.1 });
tag({ text: 'Año 1974', big: true, off: BIG, from: c[6] + 0.05, to: jovT + 0.0 });
tag({ text: 'Norio Suzuki', big: true, off: BIG, from: jovT + 0.05, to: busT + 0.1 });
tag({ text: '¡Lo encontró!', big: true, off: BIG, from: encT - 0.1, to: dijoT + 0.2 });
tag({ text: 'No se rinde', big: true, off: BIG, from: dijoT + 0.25, to: comT - 0.3 });
tag({ text: 'Su comandante', big: true, off: BIG, from: comT - 0.25, to: c[8] - 0.05 });
tag({ text: 'Fotos', big: true, off: BIG, from: c[8] + 0.1, to: gobT - 0.1 });
tag({ text: 'Gobierno', big: true, off: BIG, from: gobT - 0.05, to: enc2T - 0.2 });
tag({ text: '¡Un librero!', big: true, off: BIG, from: libT - 0.6, to: c[9] - 0.1 });
tag({ text: 'Marzo 1974', big: true, off: BIG, from: c[9] + 0.55, to: ord2T - 0.4 });
tag({ text: 'Orden directa', big: true, off: BIG, from: ord2T - 0.35, to: recT - 0.2 });
tag({ text: '¡Se rinde!', big: true, off: BIG, from: solT - 0.2, to: c[10] - 0.1 });
tag({ text: 'Casi 30 años', big: true, off: BIG, from: c[10] + 0.15, to: paraT - 0.2 });
tag({ text: '¡Terminó!', big: true, off: BIG, from: diaT - 0.35, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(0.4, 'whoosh', 0.45); sfx(3.6, 'tap', 0.4); sfx(6.7, 'pop', 0.6); sfx(9.1, 'thud', 0.6);
sfx(10.2, 'whoosh', 0.55); sfx(cartT - 0.4, 'pop', 0.6); sfx(14.9, 'tap', 0.6); sfx(c[3] + 0.05, 'boom', 0.5);
sfx(jamT, 'tap', 0.5); sfx(entT, 'pop', 0.5); sfx(murT + 0.3, 'puff', 0.5); sfx(tirT + 0.3, 'puff', 0.5);
sfx(vidT, 'tap', 0.4); sfx(encT - 0.25, 'pop', 0.6); sfx(dijoT + 0.1, 'tap', 0.6); sfx(fotT, 'tap', 0.5); sfx(libT, 'pop', 0.6);
sfx(IMPACT, 'riser_to', 1); sfx(IMPACT, 'boom', 0.65); sfx(ord2T, 'tap', 0.5); sfx(51.3, 'thud', 0.7); sfx(c[10] + 0.1, 'boom', 0.45);

// ---------- cuadro ----------
k.follow(t => head.o);
k.run(t => {
  poseO(t); poseComps(t); poseSuz(t); poseOffs(t); poseVill(t);
  // fuego
  fire.visible = t >= c[3] - 0.1 && t < c[5];
  flames.forEach((m, i) => { const f = 0.75 + 0.25 * Math.sin(t * (9 + i * 3) + i); m.scale.set(1 + 0.1 * Math.sin(t * 11 + i), f, 1); m.position.y = 0.05 + (0.4 - i * 0.1) * 0.5 * f; m.position.x = (i - 1) * 0.11; m.rotation.z = (1 - i) * 0.22; });
  // avión y volantes
  { const on = t >= 9.9 && t < 12.8; plane.visible = on; if (on) { plane.position.set(planeX(t), 3.3 + 0.1 * Math.sin(t * 3), -2.6); plane.rotation.z = 0.04 * Math.sin(t * 2.4); } }
  leaves.forEach((m, i) => { const t0 = 10.3 + i * 0.17, d = 2.3, u = (t - t0) / d, on = t >= t0 && t < c[3] - 0.02; m.visible = on; if (!on) return;
    const uu = Math.min(u, 1), px = planeX(t0), ex = -1.9 + ((i * 0.83) % 3.8), ez = 0.7 + ((i * 0.37) % 1.4);
    m.position.set(lerp(px, ex, uu) + (1 - uu) * 0.35 * Math.sin(uu * 9 + i), lerp(3.45, 0.04, uu * uu * 0.4 + uu * 0.6), lerp(-2.4, ez, uu));
    m.rotation.set(-PI / 2 * uu * uu, 0, (1 - uu) * 1.0 * Math.sin(uu * 8 + i * 2)); m.scale.setScalar(1.15); });
  // hoja del primer aviso
  { const on = t >= 4.7 && t < 9.6; heroLeaf.visible = on; if (on) {
      if (t < 6.7) { const u = lin(t, 4.7, 6.7); heroLeafPos(t); heroLeaf.position.copy(leafPos); heroLeaf.rotation.set(0, 0.4 * Math.sin(u * 9), 0.7 * Math.sin(u * 8)); heroLeaf.scale.setScalar(1.15); }
      else if (t < 9.1) { onoda.hand(0, tmp); heroLeaf.position.copy(tmp).add(tmp2.set(0.26, -0.1, 0.16)); heroLeaf.rotation.set(0, 0, 0.1 * Math.sin(t * 3)); heroLeaf.scale.setScalar(lerp(1.0, 0.5, prog(t, 8.95, 9.15))); }
      else { const u = prog(t, 9.1, 9.55); onoda.hand(0, tmp); heroLeaf.position.set(tmp.x + 0.2 * u, lerp(tmp.y, 0.12, u), 0.6 + 0.3 * u); heroLeaf.rotation.set(-PI / 2 * u, 0, 0.6 * u); heroLeaf.scale.setScalar(0.6); } } }
  // carta y foto en las manos
  { const on = t >= cartT - 0.55 && t < 15.05; letter.visible = on; photoFam.visible = on; if (on) { const pop = Math.max(back(lin(t, cartT - 0.55, cartT - 0.2)), 0.001), rip = prog(t, 14.9, 15.05);
      letter.position.set(-0.1 - 0.25 * rip, 0.98, 0.72); letter.rotation.z = 0.08 * Math.sin(t * 4) - 0.6 * rip; letter.scale.setScalar(pop * 0.95 * (1 - 0.5 * rip));
      photoFam.position.set(0.17 + 0.25 * rip, 0.95, 0.74); photoFam.rotation.z = -0.1 * Math.sin(t * 5) + 0.6 * rip; photoFam.scale.setScalar(pop * 0.85 * (1 - 0.5 * rip)); } }
  { const on = t >= c[8] + 0.05 && t < enc2T; photoBig.visible = on; if (on) { suz.hand(1, tmp); photoBig.position.copy(tmp).add(tmp2.set(0.34, 0.0, 0.1)); photoBig.rotation.z = 0.08 * Math.sin(t * 3); photoBig.scale.setScalar(Math.max(back(lin(t, c[8] + 0.05, c[8] + 0.4)), 0.001) * 1.15); } }
  // signos y destellos
  k.glyphAt(bang, head.o, 0.0, 0.62, (t >= 9.6 && t < 10.7) ? popIn(t, 9.7, 10.7) : (t >= encT - 0.25 && t < encT + 0.9 ? 0 : 0), 0.1 * Math.sin(t * 8));
  k.glyphAt(qMark, head.o, 0.12, 0.62, (t >= tomT - 0.2 && t < c[2] - 0.2) ? popIn(t, tomT - 0.1, c[2] - 0.2) : 0, 0.12 * Math.sin(t * 6));
  k.glyphAt(bang2, head.z, 0.1, 0.6, (t >= encT - 0.5 && t < encT + 0.8) ? popIn(t, encT - 0.45, encT + 0.8) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(qMark2, head.f1, 0.1, 0.6, (t >= fotT + 0.1 && t < enc2T - 0.1) ? popIn(t, fotT + 0.1, enc2T - 0.1) : 0, 0.1 * Math.sin(t * 7));
  sparks.forEach((m, i) => { const base = i < 3 ? head.s : head.kk, t0 = i < 3 ? murT - 0.05 : tirT - 0.3, on = t >= t0 && t < t0 + 1.0 ? popIn(t, t0, t0 + 1.0) : 0;
    k.glyphAt(m, base, [-0.45, 0.4, 0.0][i % 3], [0.2, 0.35, 0.6][i % 3], on * (0.6 + 0.4 * Math.sin(t * 9 + i)), t * 1.5 + i); });
  k.glyphAt(heart, head.o, 0.5, 0.5, t >= armT + 0.3 && t < c[10] - 0.1 ? popIn(t, armT + 0.3, c[10] - 0.1) : 0);
  sweatAt(t < 4.0 || (t >= c[3] + 1.5 && t < 18.2) || (t >= cobT && t < entT), head.o, t);
  palms.forEach((g, i) => { g.children.forEach((pv, j) => { if (j) pv.rotation.x = 0.04 * Math.sin(t * 1.8 + i + j); }); });
});
