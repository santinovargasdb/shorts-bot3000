// inthistown — itt_npc v3 (11-dic): "En este pueblo todos pagan el pan con un baile… menos yo." (ES y EN: la misma escena)
// Arranca normal: en la panadería se paga con un pasito de baile y el panadero lo devuelve; Lola paga con su huss (tres pisotones).
// Hoy, en la fila, el panadero le dice lo mismo a todos ("Buen día, pan fresco." — MISMO plano, MISMO gesto, MISMO audio) y nadie lo nota.
// En la plaza la alcaldesa repite el discurso idéntico y el público aplaude igual las dos veces; el cartero pasa en bicicleta en bucle,
// cada vez más rápido. El pueblo se está "tildando" como un video: Lola lo destraba con su huss, uno por uno (tres golpes en el
// mostrador, tres saltos frente al atril, tres aplausos al cartero); cada uno se sacude en cada ataque y habla distinto por primera vez.
// Remate: la libreta de Tito llena de HUSS, Lola A CÁMARA ("yo también me repito… pero a mí me sale bien") y trío final con el pueblo.
// Un plano por frase; los tríos son tres mini-planos cortados EN los ataques del huss fijo (golpesHuss). Todo sale de los tiempos de la voz.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { plaza, calle, panaderia, cuadra, atril, prepararRender, PROPS } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, hacia, paloma, posar, sombreroDe, globo, sobre, globoPop,
  textoMundo, enPantalla, golpesHuss, inicioTrioHuss, saltitoHuss } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const TX = { es: { pan: 'PANADERÍA', kiosco: 'KIOSCO', lola: 'Lola, hoy:', linea: 'HUSS HUSS HUSS' },
             en: { pan: 'BAKERY', kiosco: 'KIOSK', lola: 'Lola, today:', linea: 'HUSS HUSS HUSS' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.25;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const GS = i => golpesHuss(inicioTrioHuss(husses(i)));
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };
const sin = Math.sin, cos = Math.cos;
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
/** Inicio de la n-ésima palabra de la frase i que coincide EXACTO con alguna de ps. */
const exacta = (i, ps, n = 0) => { const ws = E.palabras(i).filter(w => ps.includes(nrm(w.text))); return ws[n] ? ws[n].start : E.palabra(i, ...ps); };
const ES = lang === 'es';
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
const habla = (c, t, k = 0, base = 'feliz') => c.setFace(Math.floor(t * 7 + k) % 2 ? 'hablando' : base);
const viaje = (a, b, e) => ({ pos: a.pos.map((v, i) => lerp(v, b.pos[i], e)), look: a.look.map((v, i) => lerp(v, b.look[i], e)), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll || 0, b.roll || 0, e) });
/** Cámara con un empujoncito hacia lo que mira (k = fracción). */
const cm = (pos, look, fov = 44, kk = 0.08) => [{ pos, look, fov }, { pos: pos.map((v, i) => v + (look[i] - v) * kk), look: look.map((v, i) => v + (i === 1 ? 0.004 : 0)), fov }];

// ---- golpes del huss ----
/** 0..1 subiendo en los `a` s antes de cada golpe (preparación); 0 fuera. */
const prep = (t, gs, a = 0.13) => gs.reduce((m, g) => (t > g - a && t < g ? Math.max(m, sin(PI / 2 * (t - (g - a)) / a)) : m), 0);
/** 1 en el impacto y cae a 0 en `d` s. */
const imp = (t, gs, d = 0.14) => gs.reduce((m, g) => (t >= g && t < g + d ? Math.max(m, 1 - (t - g) / d) : m), 0);
/** Sacudida (destrabarse): oscilación que arranca EN cada golpe y se apaga. */
const sacude = (t, gs, f = 40, d = 9) => gs.reduce((s, g) => (t >= g ? s + Math.exp(-d * (t - g)) * sin(f * (t - g)) : s), 0);
/** Índice del golpe en curso (el último que pasó, o el próximo si está en preparación). */
const cual = (t, gs, a = 0.13) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const AT = { x: -0.2, z: -9.0 };                                     // tarima del discurso (plaza, detrás de la fuente)
const tarima = atril({ seed: 9, color: 0x6a4c93 }); tarima.group.position.set(AT.x, 0, AT.z); plz.group.add(tarima.group);
{ const u0 = plz.update; plz.update = t => { u0(t); tarima.update(t); }; }
const pan = E.set(panaderia(scene, { cartel: TX.pan }));
const calleA = E.set(calle(scene, { seed: 3 }));
const cua = E.set(cuadra(scene, { cartel: TX.pan }));

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const somb = sombreroDe(alc, 0x3a2a55); alc.parts.head.add(somb); somb.position.y = alc.dims.hH * 0.945;
const pana = E.actor(makeBlocky(LOOKS.panadero));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const abu = E.actor(makeBlocky(LOOKS.abuela));
const vec = [1, 2, 3, 5].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
{ const D = cart.dims, b = G(); b.position.set(D.torW * 0.42, D.tor * 0.2, 0.02); b.add(rbox(0.1, 0.26, 0.3, 0x8a5a3a, { r: 0.03 })); b.add(rbox(0.11, 0.08, 0.31, 0x6b4f3a, { y: 0.1, r: 0.02 }));
  for (let i = 0; i < 3; i++) b.add(rbox(0.02, 0.12, 0.18, 0xffffff, { x: 0.02, y: 0.15, z: -0.08 + i * 0.07, shadow: false })); cart.parts.torso.add(b); }

// ------------------------------------------------ utilería ------------------------------------------------
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); E.prop(tito.g);
const hogaza = () => { const g = G(); g.add(rbox(0.26, 0.11, 0.13, 0xc97f34, { r: 0.05 })); for (const x of [-0.07, 0, 0.07]) g.add(rbox(0.018, 0.016, 0.1, 0xf2d29a, { x, y: 0.055, ry: 0.5, r: 0.006, shadow: false })); return g; };
const panMano = E.prop(hogaza());
const panLola = E.prop(hogaza());
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
// bici del cartero (con rayos que giran)
const biciG = E.prop(G()); const rayos = []; const biciK = G(); biciG.add(biciK);
{ PROPS.bici(biciK, 0, 0, 0xe63946, PI / 2, 0); for (const s of [-1, 1]) { const r = G(); r.position.set(s * 0.48, 0.34, 0); for (let i = 0; i < 3; i++) r.add(rbox(0.02, 0.56, 0.02, 0xcfcfd6, { rz: i * PI / 3, shadow: false })); biciK.add(r); rayos.push(r); } }
// "cargando…" (el pueblo tildado): ronda de puntitos girando, pegada a la pantalla
const spin = G(); const SPD = [];
{ const fondo = new THREE.Mesh(new THREE.CircleGeometry(0.2, 40), new THREE.MeshBasicMaterial({ color: 0x1e1428, transparent: true, opacity: 0.45, depthTest: false, depthWrite: false }));
  fondo.renderOrder = 9; spin.add(fondo);
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.028, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, depthWrite: false }));
    m.position.set(0.12 * cos(i * PI / 4), 0.12 * sin(i * PI / 4), 0.001); m.renderOrder = 10; spin.add(m); SPD.push(m); } }
E.prop(spin);
const spinPost = (t, px = 0, py = 0.12, esc = 0.55) => { enPantalla(spin, camera, px, py, { dist: 0.6, escala: esc }); const f = Math.floor(t * 12) % 8;
  SPD.forEach((m, i) => { m.material.opacity = 0.25 + 0.75 * (((f - i + 8) % 8) === 0 ? 1 : ((f - i + 8) % 8) < 3 ? 0.5 - 0.15 * ((f - i + 8) % 8) : 0); }); };
// banquito (plaza) para Tito y la libreta
const banco = G(); banco.add(rbox(1.0, 0.07, 0.36, 0xb9783f, { y: 0.42, r: 0.02 })); for (const s of [-1, 1]) banco.add(rbox(0.07, 0.4, 0.3, 0x6b4f3a, { x: s * 0.42, y: 0.2, r: 0.02 })); E.prop(banco);
// libreta de Tito: abierta, llena de HUSS HUSS HUSS; página que se da vuelta
const hojaTex = (n0) => { const c = document.createElement('canvas'); c.width = 360; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#fffdf4'; x.fillRect(0, 0, 360, 512); x.strokeStyle = 'rgba(80,140,220,.45)'; x.lineWidth = 3; for (let y = 60; y < 512; y += 38) { x.beginPath(); x.moveTo(10, y); x.lineTo(350, y); x.stroke(); }
  x.strokeStyle = 'rgba(230,80,90,.5)'; x.beginPath(); x.moveTo(36, 0); x.lineTo(36, 512); x.stroke();
  x.fillStyle = '#2b2f6a'; x.textBaseline = 'alphabetic';
  if (n0 === 0) { x.font = '800 34px Montserrat, sans-serif'; x.fillText(TX.lola, 46, 50); }
  x.font = 'italic 900 34px Montserrat, sans-serif';
  for (let j = n0 === 0 ? 1 : 0; j < 12; j++) { x.save(); x.translate(44 + (j % 3) * 3, 92 + j * 38 - 6); x.rotate(-0.02 + 0.01 * (j % 4)); x.fillText(TX.linea, 0, 0); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const LBW = 0.22, LBH = 0.31;
const libreta = G(); { libreta.add(rbox(LBW * 2 + 0.03, 0.012, LBH + 0.03, 0x3fa7d6, { y: -0.004, r: 0.004 }));
  for (const [sx, tx] of [[-1, hojaTex(0)], [1, hojaTex(1)]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(LBW, LBH), new THREE.MeshBasicMaterial({ map: tx })); m.rotation.x = -PI / 2; m.position.set(sx * (LBW / 2 + 0.004), 0.004, 0); libreta.add(m); } }
const pagina = G(); { const tx = hojaTex(2), m = new THREE.Mesh(new THREE.PlaneGeometry(LBW, LBH), new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.position.x = LBW / 2; pagina.add(m); pagina.position.y = 0.008; libreta.add(pagina); }
E.prop(libreta);

/** Dónde queda la mano derecha (relativa a los pies, mirando +z) con la pose p. Se mide una vez al cargar. */
function manoEn(c, p) { const P0 = c.root.position.clone(), r0 = c.root.rotation.y; c.root.position.set(0, 0, 0); c.root.rotation.y = 0;
  c.pose({ ...p, snap: true }); c.update(-100); c.root.updateMatrixWorld(true); const v = c.hand('R', new THREE.Vector3()).clone();
  c.root.position.copy(P0); c.root.rotation.y = r0; c.snap(); return v; }

// ================================================ PANADERÍA ================================================
const PB = { x: -1.35, z: -0.72 }, PBY = 0.3;                         // el panadero, al lado del horno
const QD = { x: sin(PBY), z: cos(PBY) }, QL = { x: cos(PBY), z: -sin(PBY) };
const qp = (d, l = 0) => ({ x: PB.x + QD.x * d + QL.x * l, z: PB.z + QD.z * d + QL.z * l });
const q3 = (d, l, y) => { const p = qp(d, l); return [p.x, y, p.z]; };
// mostrador de pago (entre el panadero y el que paga): la tapa a la altura de las manos de Lola cuando golpea
const IMPACTO = { armR: [-0.85, 0, 0.1], armL: [-0.85, 0, -0.1], lean: 0.08 };
const MANO = manoEn(lola, IMPACTO);
const MH = Math.max(0.42, MANO.y - 0.05), MD = 0.42, MW = 1.15, MC = 0.5;   // alto, profundidad, ancho, distancia al panadero
const mostr = G(); { mostr.add(rbox(MW, MH - 0.05, MD, 0xb9783f, { y: (MH - 0.05) / 2, r: 0.03 })); mostr.add(rbox(MW + 0.06, 0.05, MD + 0.06, 0xfff3df, { y: MH - 0.025, r: 0.015 }));
  for (let i = 0; i < 5; i++) mostr.add(rbox(0.02, MH - 0.16, 0.012, 0x8a5a3a, { x: -MW / 2 + 0.14 + i * (MW - 0.28) / 4, y: (MH - 0.05) / 2, z: MD / 2 + 0.003, shadow: false }));
  const p = qp(MC, 0); mostr.position.set(p.x, 0, p.z); mostr.rotation.y = PBY; pan.group.add(mostr); }
const DM = MC + MD / 2 + Math.max(0.12, MANO.z - 0.05);               // Lola frente al mostrador (las manos caen sobre la tapa)
const LM = qp(DM, 0);
const LOOP = 1.6;
/** Gesto del panadero ("Buen día, pan fresco."): siempre idéntico; u = segundos desde que arranca. */
function gestoPan(u) { const q = clamp(u / 1.15, 0, 1), b = bell(q, 0.18, 0.95);
  pana.setFace(q < 0.12 || q > 0.9 ? 'feliz' : Math.floor(q * 9) % 2 ? 'hablando' : 'feliz');
  pana.pose({ ...ANIM.idle(0.4, 2), armR: [-1.25 - 0.55 * sm(q, 0.02, 0.32), 0, -0.12 - 0.12 * sm(q, 0.1, 0.4)], armL: [-0.25 - 0.55 * b, 0, 0.2 + 0.35 * b],
    head: [0.04 - 0.08 * b, 0.08 * b, 0.2 * sm(q, 0.15, 0.45) - 0.08 * sm(q, 0.8, 1)], torso: [0, 0.08 * b, 0], snap: true }); }
const panEnMano = () => { pana.hand('R', _a); panMano.position.set(_a.x, _a.y + 0.05, _a.z + 0.03); panMano.rotation.set(0, pana.root.rotation.y + 0.2, 0.1); };
const camBucle = u => { const e = clamp(u / 1.4, 0, 1); return viaje({ pos: [PB.x + 0.55, 1.25, PB.z + 1.8], look: [PB.x - 0.3, 1.08, PB.z - 0.2], fov: 44 },
  { pos: [PB.x + 0.48, 1.23, PB.z + 1.6], look: [PB.x - 0.3, 1.09, PB.z - 0.2], fov: 44 }, e); };
const panaQuieto = (t, cara0 = 'feliz') => { put(pana, PB.x, PB.z, PBY); pana.setFace(cara0); pana.pose({ ...ANIM.idle(0.4, 2), armR: [-1.25, 0, -0.12], armL: [-0.25, 0, 0.2], head: [0.04, 0, 0], snap: true }); };
const FILA = [abu, vec[0], cart, vec[1], vec[2]];
const QS = FILA.map((c, i) => qp(MC + MD / 2 + 0.3 + 0.6 * i, 0.3 + (i % 2 ? 0.14 : -0.06)));
/** Un pasito ridículo distinto para cada uno. Devuelve { pose, giro }. */
const PASOS = [
  t => ({ pose: { ...ANIM.idle(t), armL: [-0.3, 0, 2.35 + 0.3 * sin(t * 11)], armR: [-0.3, 0, -2.35 - 0.3 * sin(t * 11 + 1)], hips: [0, 0, 0.16 * sin(t * 5.5)], torso: [0, 0, -0.12 * sin(t * 5.5)], head: [0, 0, 0.14 * sin(t * 5.5)], y: 0.04 * Math.abs(sin(t * 5.5)) } }), // manos de jazz
  t => ({ pose: ANIM.dance(t, 1.3) }),                                                                                       // el clásico
  t => { const q = Math.round(sin(t * 4.2)), r = Math.round(sin(t * 4.2 + 1.6));                                            // el robot
    return { pose: { armL: [-1.55 + 0.55 * q, 0, 0.12], armR: [-1.55 - 0.55 * q, 0, -0.12], head: [0, 0.45 * r, 0], torso: [0, 0.2 * r, 0], crouch: 0.15 * Math.abs(q), snap: true } }; },
  t => ({ giro: t * 7.5, pose: { armL: [0, 0, 1.45], armR: [0, 0, -1.45], y: 0.07 * Math.abs(sin(t * 7.5)), legL: [0, 0, 0.25], head: [-0.1, 0, 0] } }), // el trompo
  t => { const b = Math.abs(sin(t * 9));                                                                                     // el pollito
    return { pose: { armL: [0.35, 0, 0.45 + 0.75 * b], armR: [0.35, 0, -0.45 - 0.75 * b], crouch: 0.45 + 0.25 * sin(t * 4.5), lean: 0.12, head: [0.3 * Math.max(0, sin(t * 4.5)), 0, 0], legL: [0, 0, 0.3], legR: [0, 0, -0.3] } }; },
];
function fila(t) { FILA.forEach((c, i) => { const p = QS[i], r = PASOS[i](t + i * 0.37); put(c, p.x, p.z, PBY + PI + (r.giro || 0)); c.setFace(Math.floor(t * 2 + i) % 3 ? 'risa' : 'feliz'); c.pose(r.pose); }); }
const panBaila = t => { put(pana, PB.x, PB.z, PBY); pana.setFace(Math.floor(t * 2.5) % 2 ? 'risa' : 'feliz'); pana.pose({ ...ANIM.dance(t, 0.4), armR: [-1.6 - 0.35 * sin(t * 5.6), 0, -0.25] }); };
const verPan = [panMano];
const panPost = () => { panEnMano(); };

// INTRO (13-dic, FORMULA_PRIMEROS_4S.md del nicho): 3 cortes SECOS en 0-4 s, cada uno al empezar una palabra; cámara siempre empujando.
//   P1 0 → "pagan"−0,05: AÉREO 3/4 de la plaza en picado (~36°), dron hacia adelante: escala +40 % en 0,30 s (ease-out cúbico) y
//      después +6 %/s; roll 0. Los vecinos bailan chiquitos alrededor de la fuente.
//   P2 → "menos"−0,05: la fila de la panadería bailando, plano medio-general a 1,4 m, push 10 %/s, roll 5° (el único inclinado).
//   P3 → frase 2: Lola de frente, brazos cruzados, push 10 %/s, roll 0.   Sin latigazos, sin whoosh en los cortes.
const T_MENOS = E.palabra(0, 'menos', 'except') - 0.05;
const T_VERBO = E.palabra(0, 'pagan', 'pays') - 0.05;
/** fov para una escala m (m = 1,4 -> la imagen se ve 40 % más grande). */
const fovMag = (fov, m) => 2 * Math.atan(Math.tan(fov * PI / 360) / m) * 360 / PI;
/** Cámara fija en c0[0] con push óptico de `rate` por segundo (escala 1 + rate·u). */
const push = (c0, rate) => (t, u) => { const c = c0[0]; return { pos: c.pos, look: c.look, fov: fovMag(c.fov ?? 38, 1 + rate * Math.max(0, u)), roll: c.roll || 0 }; };
// P1 · AÉREO 3/4 de la plaza: el pueblo entero y los vecinos bailando alrededor de la fuente
const AER = [{ x: -2.6, z: -1.2 }, { x: 2.4, z: -1.0 }, { x: 3.0, z: -5.4 }, { x: -1.0, z: -7.2 }, { x: -3.4, z: -5.0 }];
const LAER = { x: 1.0, z: 0.6 };
E.plano({ t: 0, set: plz, cast: [lola, ...FILA], zoom: 1,
  on(t) { FILA.forEach((c, i) => { const p = AER[i], r = PASOS[i](t + i * 0.37); put(c, p.x, p.z, hacia(p, { x: 6, z: 6 }) + (r.giro || 0)); c.setFace('risa'); c.pose(r.pose); });
    put(lola, LAER.x, LAER.z, hacia(LAER, { x: 8, z: 8 })); lola.setFace('neutral'); lola.pose(ANIM.crossArms(t)); },
  cam: (t, u) => { const q = clamp(u / 0.3, 0, 1), m = 1 + 0.4 * (1 - (1 - q) ** 3) + 0.06 * Math.max(0, u - 0.3), a = 0.7 + 0.04 * u, R = 15.5 - 0.8 * u, h = 11.5 - 0.6 * u;
    return { pos: [sin(a) * R, h, -3.4 + cos(a) * R], look: [0.2, 0.4, -3.2], fov: fovMag(52, m), roll: 0 }; } });
sfx(0.03, 'whoosh', 0.35); sfx(0.35, 'pop', 0.22);
// P2 · "…pagan el pan con un baile…"  (la fila: cada vecino con su pasito; el panadero se lo devuelve, pan en mano)
E.plano({ t: T_VERBO, set: pan, cast: [pana, ...FILA], ver: verPan,
  on(t) { panBaila(t); fila(t); }, post: panPost,
  zoom: 1, cam: push([{ pos: q3(0.35, -2.15, 1.1), look: q3(2.2, 0.25, 0.92), fov: 36, roll: 0.087 }], 0.10) });
sfx(T_VERBO + 0.3, 'pop', 0.22); sfx(T_VERBO + 0.85, 'pop', 0.2);
// P3 · "…menos yo."  (Lola al costado de la fila, brazos cruzados, sin bailar; A CÁMARA)
const T_YO0 = exacta(0, ES ? ['yo'] : ['me']);                  // exacta: 'me' también es el comienzo de 'menos'
const LQ = qp(4.1, -0.15);
E.plano({ t: T_MENOS, set: pan, cast: [lola, pana, ...FILA], ver: verPan,
  on(t) { put(lola, LQ.x, LQ.z, PBY); lola.setFace(t > T_YO0 ? 'picara' : 'neutral');
    lola.pose({ ...ANIM.crossArms(t), head: [0.03, 0.22 * sin(t * 9) * sm(t, T_YO0 - 0.05, T_YO0 + 0.1), 0.04] }); panBaila(t); fila(t); },
  post: panPost, cam: caraL(LQ, { d: 1.75, lado: 0.05, acerca: 0.2, yaw: PBY }) });

/** Plano de Lola (de frente, mirando +z rotado por yaw): cara en el tercio de arriba (subtítulo en el pecho) y coletas enteras. */
function caraL(p, { d = 1.7, lado = 0.25, alto = 1.06, fov = 40, acerca = 0.16, yaw = 0, sube = 0 } = {}) {
  d = Math.max(d, 1.68); const hh = d * E.alejar * Math.tan(fov * PI / 360), mira = 1.1 - 0.45 * hh + sube;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, alto, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, mira, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, mira + 0.004, p.z], fov }];
}
const cara = caraL;
/** Trío: tres mini-planos que cortan EN los ataques. on(t, j, u, kk) / post(t, j). Devuelve los golpes. */
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
  const Gs = husses(i), gs = golpesHuss(inicioTrioHuss(Gs));
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.3); });
  cams.forEach((cam, j) => E.plano({ ...base, t: gs[j], cam, golpes: [[gs[j], amp]], on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  return gs;
}
const globos = (t, j, gs, c = lola, o = {}) => { gL.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(gL[j], c, t, gs[j] - 0.03, Infinity, { sube: 0.1, lado: j === 1 ? -0.18 : 0.14, s: 0.8 + 0.05 * j, ...o }); };

// ---- 1 · "Yo pago con esto." / 2 · trío = TRES PISOTONES frente al mostrador (el panadero festeja cada uno) ----
const g2 = GS(2);
/** Pisotón: levanta un pie (der, izq, der) y lo clava EN el golpe; aplaste y puños abajo. */
function pisoton(t, gs) { const j = cual(t, gs), p = prep(t, gs, 0.14), m = imp(t, gs), der = j % 2 === 0;
  const pie = [-0.95 * p, 0, (der ? -1 : 1) * 0.08 * p];
  return { ...(der ? { legR: pie, legL: [0, 0, 0.04] } : { legL: pie, legR: [0, 0, -0.04] }), y: 0.035 * p, crouch: 0.6 * m, squash: 1 - 0.05 * m,
    armR: [-0.45 - 0.3 * p, 0, -0.42 - 0.3 * m], armL: [-0.45 - 0.3 * p, 0, 0.42 + 0.3 * m], torso: [0.06 * m, 0, (der ? 0.05 : -0.05) * p], head: [0.1 * m - 0.12, 0, 0], hips: [0, 0, 0], snap: true }; }
const panFesteja = (t, gs) => { put(pana, PB.x, PB.z, PBY); const s = saltitoHuss(t, gs, { alto: 0.05 }); pana.setFace('risa');
  pana.pose({ ...ANIM.idle(t, 2), armR: [-1.6 - 0.6 * s.crouch, 0, -0.25], armL: [-0.3, 0, 0.5 + 1.5 * s.crouch], y: s.y, crouch: s.crouch * 3, snap: true }); };
/** Zoom-punch del huss (fórmula del nicho): escala extra en t por los golpes gs, y temblor (fracción del ancho). */
const punchHuss = (t, gs) => gs.reduce((m, g) => { const f = (t - g) * 30; if (f < 0) return m;
  const v = f < 4 ? 0.18 * (1 - (1 - f / 4) ** 3) : f < 10 ? 0.18 : f < 16 ? 0.18 - 0.10 * (f - 10) / 6 : 0.08; return Math.max(m, v); }, 0);
const temblor = (t, gs) => gs.reduce((s, g) => { const f = (t - g) * 30; return f >= 0 && f < 6 ? s + 0.015 * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : s; }, 0);
let T1_PLANO = 0;
{ const T1 = F[1].start, T_ESTO = E.palabra(1, 'esto', 'this');
  const C1 = cara(LM, { d: 1.7, lado: 0.04, yaw: PBY });
  E.plano({ t: T1, set: pan, cast: [lola, pana], ver: [panMano, ...gL], zoom: 0.8,
    on(t) { put(lola, LM.x, LM.z, PBY); lola.setFace(t > T_ESTO ? 'picara' : 'hablando');
      if (t > g2[0] - 0.16) { lola.setFace('grito'); lola.pose(pisoton(t, g2)); panFesteja(t, g2); }
      else { const f = sm(t, T_ESTO - 0.12, T_ESTO + 0.12); lola.pose(lolaIdle(t, { armR: [-0.2 - 0.5 * f, 0, -0.08 - 0.5 * f], armL: [0.05 - 0.5 * f, 0, 0.08 + 0.5 * f], legR: [-0.25 * f, 0, 0], head: [0.02, 0, 0.05] })); panaQuieto(t, 'feliz'); } },
    post(t) { panPost(); if (t >= g2[0] - 0.03) { const j = cual(t, g2, 0.03); globos(t, j, g2, lola, { s: 0.85, sube: 0.0, lado: j % 2 ? -0.07 : 0.07 }); gL[j].rotateZ(j % 2 ? -0.087 : 0.087); } else gL.forEach(b => { b.visible = false; }); },
    cam: C1 });
  T1_PLANO = T1;
  sfx(T1 + 0.05, 'step', 0.3); sfx(T_ESTO, 'tap', 0.35);
  husses(2).forEach(g => { sfx(g, 'pop', 0.55); sfx(g + 0.03, 'puff', 0.3); }); }
g2.forEach(g => sfx(g, 'thud', 0.45));

// ---- 3-12 · la fila de hoy: el panadero dice lo mismo a todos ----
// en la fila: abuela (1.ª), vecino (2.º), Lola (3.ª), dos vecinos atrás. Mirando al panadero.
const QF = [qp(MC + MD / 2 + 0.3, 0.12), qp(MC + MD / 2 + 0.95, 0.22), qp(MC + MD / 2 + 1.6, 0.1), qp(MC + MD / 2 + 2.25, 0.25), qp(MC + MD / 2 + 2.9, 0.05)];
const YF = PBY + PI;
const quietoFila = (c, t, k, cara0 = 'feliz', extra = {}) => { c.setFace(Math.floor(t * 0.7 + k) % 4 === 3 ? 'hablando' : cara0); c.pose({ ...ANIM.idle(t, k), ...extra }); };
/** La fila en el momento n (0 = la abuela adelante; 1 = el vecino adelante; 2 = Lola adelante). Lola se maneja aparte. */
function filaHoy(t, n, { bailaPrimero = false } = {}) {
  const gente = [abu, vec[0], vec[1], vec[2]];
  // abuela: adelante (n=0), después se fue; vecino 0: 2.º (n=0), adelante (n=1), después se fue
  if (n === 0) { put(abu, QF[0].x, QF[0].z, YF); if (bailaPrimero) { const r = PASOS[0](t); abu.setFace('risa'); abu.pose(r.pose); } else quietoFila(abu, t, 1); put(vec[0], QF[1].x, QF[1].z, YF + 0.1); quietoFila(vec[0], t, 2); }
  if (n === 1) { put(vec[0], QF[0].x, QF[0].z, YF); if (bailaPrimero) { const r = PASOS[1](t + 0.3); vec[0].setFace('risa'); vec[0].pose(r.pose); } else quietoFila(vec[0], t, 2); }
  const atras = n === 0 ? [3, 4] : n === 1 ? [2, 3] : [1, 2];
  put(vec[1], QF[atras[0]].x, QF[atras[0]].z, YF - 0.15); quietoFila(vec[1], t, 3, 'feliz', { head: [0.04, 0.5 + 0.1 * sin(t), 0] });
  put(vec[2], QF[atras[1]].x, QF[atras[1]].z, YF + 0.2); quietoFila(vec[2], t, 4, 'risa', { head: [0.04, -0.5 + 0.1 * sin(t * 1.3), 0] });
  return gente;
}
const lolaEnFila = n => QF[2 - Math.min(2, n)];
// 3 · "Hoy había fila en la panadería."  (plano general de la fila; Lola tercera, tranquila)
E.plano({ t: F[3].start, set: pan, cast: [lola, pana, abu, vec[0], vec[1], vec[2]], ver: [panMano],
  on(t, u, kk) { filaHoy(t, 0); const p = lolaEnFila(0); put(lola, p.x, p.z, YF - 0.25); lola.setFace('feliz'); lola.pose(lolaIdle(t, { head: [0.05, 0.35 * sm(kk, 0.3, 0.6), 0] })); panaQuieto(t, 'feliz'); },
  post: panPost,
  cam: [{ pos: q3(0.6, -1.4, 1.6), look: q3(1.8, 0.25, 0.7), fov: 50 }, { pos: q3(0.68, -1.32, 1.55), look: q3(1.8, 0.25, 0.71), fov: 50 }] });
sfx(F[3].start + 0.05, 'whoosh', 0.3); sfx(F[3].start + 0.2, 'tap', 0.2);
// 4 · "La señora de adelante bailó."  (cámara a la altura de Lola, por encima de su hombro: la abuela baila en el mostrador)
const YS = Math.atan2(-QL.x, -QL.z);
const camLado = n => [{ pos: q3(0.55, -2.0, 1.25), look: q3(0.45, 0.15, 0.9), fov: 52 }, { pos: q3(0.55, -1.88, 1.24), look: q3(0.45, 0.15, 0.91), fov: 52 }];
const camHombro = n => { const p = lolaEnFila(n); const L = qp(MC + MD / 2 + 0.3, 0.12);
  return [{ pos: [p.x + QD.x * 0.75 - QL.x * 0.55, 0.98, p.z + QD.z * 0.75 - QL.z * 0.55], look: [L.x, 0.72, L.z], fov: 46 },
          { pos: [p.x + QD.x * 0.62 - QL.x * 0.5, 0.97, p.z + QD.z * 0.62 - QL.z * 0.5], look: [L.x, 0.73, L.z], fov: 46 }]; };
E.plano({ t: F[4].start, set: pan, cast: [lola, pana, abu, vec[0], vec[1], vec[2]], ver: [panMano], zoom: 1,
  on(t) { filaHoy(t, 0, { bailaPrimero: true }); const p = lolaEnFila(0); put(lola, p.x, p.z, YF); lola.setFace('feliz'); lola.pose(lolaIdle(t)); panBaila(t); },
  post: panPost, cam: camLado(0) });
for (let n = 0; n < 4; n++) sfx(F[4].start + 0.15 + n * 0.3, 'tap', 0.18);
// 5 / 7 / 11 · "Buen día, pan fresco."  — EL MISMO PLANO, EL MISMO GESTO, EL MISMO AUDIO (bucle)
const T5b = ES ? exacta(5, ['le'], 0) : exacta(5, ['the'], 0);
const bucle = (t0) => { E.plano({ t: t0, set: pan, cast: [pana], ver: [panMano],
  on(t, u) { put(pana, PB.x, PB.z, PBY); gestoPan(Math.max(0, u)); }, post() { panEnMano(); },
  cam: (t, u) => camBucle(Math.max(0, u)) });
  sfx(t0 + 0.03, 'tap', 0.4); sfx(t0 + 0.38, 'clang', 0.22); };
bucle(F[5].start); bucle(F[7].start); bucle(F[11].start);
// 5b · "…le dijo el panadero."  (la abuela se va feliz con su pan, sin notar nada; Lola la mira pasar)
E.plano({ t: T5b - 0.04, set: pan, cast: [lola, abu, vec[0], vec[1], vec[2], pana], ver: [panMano, panLola],
  on(t, u, kk) { filaHoy(t, 0); const p = lolaEnFila(0); put(lola, p.x, p.z, YF - 0.5 * sm(kk, 0.1, 0.5)); lola.setFace('neutral'); lola.pose(lolaIdle(t, { head: [0.05, -0.3, 0] }));
    const a = qp(MC + MD / 2 + 0.6 + 1.6 * kk, -0.75); put(abu, a.x, a.z, PBY); abu.setFace('risa'); abu.pose({ ...ANIM.walk(t, 1.1), armR: [-1.1, 0, -0.1] }); panaQuieto(t, 'feliz'); },
  post() { panEnMano(); abu.hand('R', _a); panLola.position.set(_a.x, _a.y + 0.05, _a.z); panLola.rotation.set(0, PBY + 0.3, 0); },
  cam: [{ pos: q3(3.3, -1.3, 1.15), look: q3(1.6, -0.6, 0.8), fov: 48 }, { pos: q3(3.15, -1.25, 1.13), look: q3(1.6, -0.6, 0.81), fov: 48 }] });
for (let n = 0; n < 4; n++) sfx(T5b + 0.1 + n * 0.35, 'step', 0.2);
// 6 · "El de adelante bailó."  (el mismo plano por encima del hombro de Lola: ahora baila el vecino)
E.plano({ t: F[6].start, set: pan, cast: [lola, pana, vec[0], vec[1], vec[2]], ver: [panMano], zoom: 1,
  on(t) { filaHoy(t, 1, { bailaPrimero: true }); const p = lolaEnFila(1); put(lola, p.x, p.z, YF); lola.setFace('neutral'); lola.pose(lolaIdle(t)); panBaila(t); },
  post: panPost, cam: camLado(1) });
for (let n = 0; n < 3; n++) sfx(F[6].start + 0.15 + n * 0.3, 'tap', 0.18);
// 8 · "Igualito. Mismo gesto."  (Lola a su altura, ojos entrecerrados; atrás el vecino se va contento con su pan)
E.plano({ t: F[8].start, set: pan, cast: [lola, vec[0], vec[1], vec[2], pana], ver: [panMano, panLola],
  on(t, u, kk) { filaHoy(t, 1); const p = lolaEnFila(1); put(lola, p.x, p.z, YS); lola.setFace(kk > 0.4 ? 'picara' : 'neutral');
    lola.pose(lolaIdle(t, { head: [0.06, 0.5 - 0.6 * sm(kk, 0.2, 0.7), 0.05], eyes: [0.6 - 1.2 * sm(kk, 0.2, 0.7), 0] }));
    const a = qp(MC + MD / 2 + 0.5 + 1.3 * kk, -0.8); put(vec[0], a.x, a.z, PBY); vec[0].setFace('risa'); vec[0].pose({ ...ANIM.walk(t, 1.1), armR: [-1.1, 0, -0.1] }); panaQuieto(t, 'feliz'); },
  post() { panEnMano(); vec[0].hand('R', _a); panLola.position.set(_a.x, _a.y + 0.05, _a.z); panLola.rotation.set(0, PBY + 0.3, 0); },
  cam: cara(lolaEnFila(1), { d: 1.7, lado: -0.2, yaw: YS }) });
sfx(F[8].start + 0.1, 'tap', 0.25);
// 9 · "Nadie dijo nada."  (los de atrás charlan felices, como si nada; Lola los mira)
E.plano({ t: F[9].start, set: pan, cast: [lola, vec[1], vec[2], pana], ver: [panMano],
  on(t, u, kk) { filaHoy(t, 2); put(vec[1], QF[2].x, QF[2].z, YF + PI - 0.4); put(vec[2], QF[3].x, QF[3].z, YF + PI + 0.5); habla(vec[1], t, 1, 'risa'); habla(vec[2], t, 3, 'feliz');
    vec[1].pose(ANIM.talk(t, 1)); vec[2].pose(ANIM.talk(t, 3)); const p = lolaEnFila(1); put(lola, p.x, p.z, YS); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [0.05, -0.5, 0.06] })); panaQuieto(t); },
  post: panPost,
  cam: [{ pos: q3(2.5, -2.0, 1.2), look: q3(2.1, 0.1, 0.85), fov: 46 }, { pos: q3(2.4, -1.85, 1.18), look: q3(2.1, 0.1, 0.86), fov: 46 }] });
sfx(F[9].start + 0.1, 'pop', 0.15);
// 10 · "Me tocó a mí."  (Lola da dos pasos hasta el mostrador, sonriente)
const T10 = F[10].start;
E.plano({ t: T10, set: pan, cast: [lola, pana], ver: [panMano],
  on(t, u, kk) { panaQuieto(t, 'feliz'); const d0 = MC + MD / 2 + 0.95, w = ANIM.walkStop(lola, t, T10 - 0.05, d0 - DM, { vel: 1.1 }); const p = qp(d0 - w.dist, 0);
    put(lola, p.x, p.z, YF); lola.setFace('feliz'); lola.pose(w.done ? { ...lolaIdle(t), ...ANIM.brake(t, T10 - 0.05 + w.T), armR: [-0.4, 0, -0.2] } : { ...w.pose }); },
  post: panPost,
  cam: [{ pos: q3(0.25, -0.55, 1.25), look: q3(1.3, 0, 0.85), fov: 46 }, { pos: q3(0.32, -0.5, 1.23), look: q3(1.3, 0, 0.85), fov: 46 }] });
for (let n = 0; n < 2; n++) sfx(T10 + 0.1 + n * 0.3, 'step', 0.3);
// 12 · "Raro. Pero rico el pan."  (afuera, en la vereda de la panadería: muerde la hogaza; "raro" -> mira la puerta; "rico" -> feliz)
const T_RICO = E.palabra(12, 'pero', 'but');
const LV = { x: -1.55, z: 0.45 };
E.plano({ t: F[12].start, set: cua, cast: [lola], ver: [panLola],
  on(t, u, kk) { put(lola, LV.x, LV.z, 0.15); const r = t > T_RICO; lola.setFace(r ? (Math.floor(t * 6) % 2 ? 'feliz' : 'risa') : 'picara');
    lola.pose(lolaIdle(t, { armR: [-1.75 - (r ? 0.25 * Math.abs(sin(t * 7)) : 0), 0, 0.42], head: [r ? -0.05 : 0.04, r ? 0 : -0.55, 0.05] })); },
  post() { posar(panLola, lola, 'manoR', { sobre: 0.02 }); panLola.rotation.set(0, lola.root.rotation.y + PI / 2, 0.5); },
  cam: cara(LV, { d: 1.75, lado: 0.3, yaw: 0.15 }) });
sfx(T_RICO + 0.1, 'pop', 0.3);

// ================================================ PLAZA: discurso en bucle ================================================
const HT = 0.42;
const ALC = { x: AT.x + 0.62, z: AT.z + 0.1 };                        // la alcaldesa, al lado del atril (que no la tape)
const PUB = [{ x: AT.x - 1.0, z: AT.z + 2.5 }, { x: AT.x + 0.75, z: AT.z + 2.75 }, { x: AT.x - 0.25, z: AT.z + 3.4 }, { x: AT.x + 1.75, z: AT.z + 3.3 }];
const PUBC = [abu, vec[0], vec[1], vec[2]];
const LA = { x: AT.x + 2.5, z: AT.z + 2.6 };                         // Lola, al costado del público
/** Gesto del discurso: siempre idéntico; u = segundos desde que arranca. */
function gestoAlc(u) { const q = clamp(u / 1.7, 0, 1), a = sm(q, 0.04, 0.22), b = sm(q, 0.55, 0.75) * (1 - sm(q, 0.92, 1));
  alc.setFace(q > 0.95 ? 'feliz' : Math.floor(q * 12) % 2 ? 'hablando' : 'feliz');
  alc.pose({ ...ANIM.idle(0.7, 1), armR: [-0.3 - 1.5 * a + 0.5 * b, 0, -0.15 - 0.9 * b], armL: [-0.2 - 0.6 * b, 0, 0.15 + 0.9 * b], head: [0.05 - 0.1 * a + 0.06 * sin(q * 18), 0.15 * b, 0], torso: [-0.05 * b, 0, 0], snap: true }); }
const alcEn = () => put(alc, ALC.x, ALC.z, -0.12, HT);
/** Aplauso del público: siempre idéntico; u = segundos desde que arranca. */
function aplauso(u) { PUBC.forEach((c, i) => { const p = PUB[i]; put(c, p.x, p.z, PI + hacia(p, ALC) - PI); const b = Math.abs(sin(u * PI * 4.5 + i * 0.6));
  c.setFace(i % 2 ? 'risa' : 'feliz'); c.pose({ ...ANIM.idle(0.5, i), armR: [-1.3, 0, 0.42 * b - 0.06], armL: [-1.3, 0, -0.42 * b + 0.06], head: [-0.05, 0, 0.04 * sin(u * 9 + i)], snap: true }); }); }
const publicoMira = (t, n0 = 0) => PUBC.forEach((c, i) => { const p = PUB[i]; put(c, p.x, p.z, hacia(p, ALC)); c.setFace(['feliz', 'neutral', 'feliz', 'risa'][i]); c.pose(ANIM.listen(t, i + n0)); });
// 13 · "Salí a la plaza."  (Lola entra caminando; al fondo, la tarima con la alcaldesa y el público)
const T13 = F[13].start, L13 = { x: 3.8, z: -4.9 };
E.plano({ t: T13, set: plz, cast: [lola, alc, ...PUBC],
  on(t, u, kk) { alcEn(); gestoAlc(1.7); publicoMira(t); const w = ANIM.walkStop(lola, t, T13 - 0.2, 1.4, { vel: 1.2 }); const yaw = hacia(L13, LA);
    put(lola, L13.x + sin(yaw) * w.dist, L13.z + cos(yaw) * w.dist, yaw); lola.setFace('feliz'); lola.pose(w.done ? { ...lolaIdle(t), ...ANIM.brake(t, T13 - 0.2 + w.T) } : w.pose); },
  zoom: 1, cam: [{ pos: [5.0, 1.15, -3.6], look: [2.0, 0.95, -6.6], fov: 50 }, { pos: [4.85, 1.15, -3.75], look: [2.0, 0.95, -6.6], fov: 50 }] });
for (let n = 0; n < 4; n++) sfx(T13 + 0.05 + n * 0.32, 'step', 0.25);
// 14 · "La alcaldesa daba su discurso."  (general: tarima, banderas, el público mirando)
E.plano({ t: F[14].start, set: plz, cast: [alc, lola, ...PUBC],
  on(t) { alcEn(); gestoAlc(1.7 + 0.0 * t); alc.pose({ ...ANIM.talk(t, 2), snap: false }); habla(alc, t, 0); publicoMira(t); put(lola, LA.x, LA.z, hacia(LA, ALC)); lola.setFace('feliz'); lola.pose(lolaIdle(t)); },
  zoom: 1, cam: [{ pos: [4.6, 1.9, -4.6], look: [0.2, 1.0, -8.0], fov: 46 }, { pos: [4.4, 1.85, -4.8], look: [0.2, 1.0, -8.0], fov: 46 }] });
sfx(F[14].start + 0.1, 'whoosh', 0.25);
// 15 / 17 · "Querido pueblo, hoy es un gran día."  — MISMO PLANO, MISMO GESTO, MISMO AUDIO
const camAlc = u => { const e = clamp(u / 1.8, 0, 1); return viaje({ pos: [ALC.x + 0.35, 1.5, AT.z + 2.1], look: [ALC.x - 0.05, 1.35, ALC.z], fov: 42 },
  { pos: [ALC.x + 0.3, 1.49, AT.z + 1.85], look: [ALC.x - 0.05, 1.36, ALC.z], fov: 42 }, e); };
const bucleAlc = t0 => { E.plano({ t: t0, set: plz, cast: [alc], on(t, u) { alcEn(); gestoAlc(Math.max(0, u)); }, cam: (t, u) => camAlc(Math.max(0, u)) });
  sfx(t0 + 0.03, 'tap', 0.3); };
bucleAlc(F[15].start); bucleAlc(F[17].start);
// 16 · "Terminó." (el público aplaude: SIEMPRE igual)  "Respiró." (la alcaldesa toma aire, el pecho se infla)
const T_RESP = E.palabra(16, 'respir', 'took');
const camAplauso = u => { const e = clamp(u / 1.2, 0, 1); return viaje({ pos: [3.9, 1.35, -5.2], look: [0.2, 0.95, -6.7], fov: 46 },
  { pos: [3.7, 1.33, -5.35], look: [0.2, 0.96, -6.7], fov: 46 }, e); };
const bucleAplauso = (t0) => { E.plano({ t: t0, set: plz, cast: [alc, ...PUBC], on(t, u) { alcEn(); gestoAlc(1.7); aplauso(Math.max(0, u)); }, cam: (t, u) => camAplauso(Math.max(0, u)) });
  for (let n = 0; n < 5; n++) sfx(t0 + 0.05 + n * 0.22, 'tap', 0.25); };
bucleAplauso(F[16].start);
E.plano({ t: T_RESP - 0.05, set: plz, cast: [alc],
  on(t, u, kk) { alcEn(); const r = bell(kk, 0.05, 0.95); alc.setFace(r > 0.3 ? 'ojos_cerrados' : 'feliz');
    alc.pose({ ...ANIM.idle(0.7, 1), armR: [-0.3, 0, -0.15 - 0.2 * r], armL: [-0.2, 0, 0.15 + 0.2 * r], torso: [-0.14 * r, 0, 0], head: [-0.22 * r, 0, 0], y: HT * 0 + 0.02 * r, squash: 1 + 0.05 * r, snap: true }); },
  cam: [{ pos: [ALC.x - 0.55, 1.45, AT.z + 1.9], look: [ALC.x, 1.3, ALC.z], fov: 42 }, { pos: [ALC.x - 0.5, 1.45, AT.z + 1.7], look: [ALC.x, 1.31, ALC.z], fov: 42 }] });
sfx(T_RESP + 0.1, 'whoosh', 0.2);
// 18 · "Todos aplaudieron." (el MISMO aplauso)  "Las dos veces." (Lola, a la altura del público, cara de nada)
const T_DOS = E.palabra(18, 'las', 'both');
bucleAplauso(F[18].start);
E.plano({ t: T_DOS - 0.05, set: plz, cast: [lola, alc, ...PUBC],
  on(t, u, kk) { alcEn(); gestoAlc(1.7); aplauso(Math.max(0, t - F[18].start)); put(lola, LA.x, LA.z, PI / 2 + 0.2); lola.setFace('aburrida');
    lola.pose(lolaIdle(t, { armR: [-2.6 * sm(kk, 0.05, 0.25), 0, -0.3], head: [0.03, 0.15, 0.08] })); },
  cam: cara(LA, { d: 1.75, lado: -0.3, yaw: PI / 2 + 0.2 }) });
sfx(T_DOS + 0.05, 'pop', 0.25);

// ================================================ CALLE: el cartero en bucle ================================================
const LC = { x: 0.2, z: 0.6 }, ZB = 1.75;                          // Lola en el cordón; la bici pasa por la calle (z = ZB) hacia +x
const BV = [2.6, 3.8, 5.6, 8.0];                                     // velocidad de cada pasada (cada vez más rápido)
/** El cartero en bici en x, siempre igual: pedalea, y al pasar frente a Lola saluda (el gesto depende solo de x). k = sacudida. */
function ciclista(x, t, { sac = 0, cara0 = 'feliz', saluda = true } = {}) {
  biciG.position.set(x, 0, ZB); biciG.rotation.set(0, 0, 0); rayos.forEach(r => { r.rotation.z = -x / 0.3; });
  const w = saluda ? bell(x, LC.x - 1.6, LC.x + 1.4) : 0, ph = x / 0.9;
  put(cart, x - 0.08 + 0.03 * sac, ZB, PI / 2, 0.3); cart.setFace(w > 0.2 ? 'risa' : cara0);
  cart.pose({ armR: [-1.25, 0, -0.05], armL: w > 0.05 ? [-0.2 * w, 0, 2.5 * w - 0.35 * sin(x * 7) * w] : [-1.25, 0, 0.05], legL: [-0.6 + 0.45 * sin(ph * 2 * PI), 0, 0.05], legR: [-0.6 - 0.45 * sin(ph * 2 * PI), 0, -0.05],
    head: [0.05, 0.6 * w, 0.25 * sac], torso: [0, 0, 0.3 * sac], lean: 0.12, snap: true }); }
const camCalle = (kk) => [{ pos: [LC.x - 0.3, 1.05, LC.z + 3.5], look: [LC.x + 0.1, 0.85, LC.z], fov: 46 }, { pos: [LC.x - 0.27, 1.05, LC.z + 3.3], look: [LC.x + 0.1, 0.86, LC.z], fov: 46 }];
const lolaCordon = (t, cara0, extra = {}) => { put(lola, LC.x, LC.z, 0.15); lola.setFace(cara0); lola.pose(lolaIdle(t, extra)); };
/** Una pasada: entra por la izquierda a velocidad v y cruza. */
const pasada = (t0, v, i, caraL0, extraL = () => ({})) => { E.plano({ t: t0, set: calleA, cast: [lola, cart], ver: [biciG],
  on(t, u, kk, d) { const x = LC.x + v * (u - 0.45 * d); ciclista(x, t); const w = bell(x, LC.x - 1.6, LC.x + 1.4);
    lolaCordon(t, caraL0, { armR: [-0.1 * w, 0, -2.3 * w], head: [0.04, 0.5 * sm(x, -2, 2) - 0.25, 0.06], ...extraL(t, u) }); },
  cam: camCalle() });
  sfx(t0 + 0.05, 'whoosh', 0.3 + 0.05 * i); sfx(t0 + (LC.x + 3.2) / v - 0.1, 'pop', 0.25); };
// 19 · "El cartero me saludó."
pasada(F[19].start, BV[0], 0, 'feliz');
// 20 · "Pasó de vuelta. Me saludó igual."  (entra por el MISMO lado, mismo saludo)
pasada(F[20].start, BV[1], 1, 'neutral');
// 21 · "Y otra vez." / "Y otra vez."  (más rápido, y más)
const T21b = exacta(21, ['y', 'and'], 1);
pasada(F[21].start, BV[2], 2, 'sorprendida');
pasada(T21b - 0.04, BV[3], 3, 'sorprendida');
// 22 · "Ahí me asusté."  (de cerca: Lola da un respingo; atrás pasa la bici como una ráfaga)
E.plano({ t: F[22].start, set: calleA, cast: [lola, cart], ver: [biciG],
  on(t, u, kk) { ciclista(-3.5 + 10 * ((u + 0.25) % 0.9) / 0.9 * 1.1, t, { saluda: false }); put(lola, LC.x, LC.z, 0.15); lola.setFace('sorprendida');
    const s = EASE.out(lin(kk, 0, 0.25)); lola.pose({ ...lolaIdle(t), ...ANIM.jump(t, F[22].start - 0.12, { h: 0.18, d: 0.55 }), armR: [-0.4 * s, 0, -1.2 * s], armL: [-0.4 * s, 0, 1.2 * s], head: [0.12 * s, 0, 0] }); },
  cam: cara(LC, { d: 1.68, lado: -0.25, yaw: 0.15 }) });
sfx(F[22].start + 0.05, 'boom', 0.25); sfx(F[22].start + 0.1, 'whoosh', 0.4);

// ================================================ el pueblo tildado ================================================
// 23 · "El pueblo se estaba trabando," (la plaza entera repite el mismo pedacito: tirones)  "…como un video." (cargando…)
const T_COMO = E.palabra(23, 'como', 'like');
const traba = (t, t0, L = 0.32) => t0 + ((t - t0) % L);
E.plano({ t: F[23].start, set: plz, cast: [alc, lola, ...PUBC],
  on(t) { const tt = traba(t, F[23].start); alcEn(); gestoAlc((tt - F[23].start) * 2 + 0.3); aplauso(tt - F[23].start); put(lola, LA.x, LA.z, hacia(LA, ALC) + 0.6); lola.setFace('sorprendida'); lola.pose(lolaIdle(tt, { head: [0.05, 0.35, 0] })); },
  zoom: 1, cam: (t) => { const tt = traba(t, F[23].start), e = (tt - F[23].start) / 0.32; return { pos: [4.8 - 0.15 * e, 2.8, -4.4 - 0.1 * e], look: [0.0, 0.8, -7.5], fov: 48 }; } });
for (let n = 0; n < 6; n++) sfx(F[23].start + n * 0.32, 'tap', 0.2);
E.plano({ t: T_COMO - 0.04, set: calleA, cast: [cart, lola], ver: [biciG, spin],
  on(t) { const tt = traba(t, T_COMO, 0.24); ciclista(LC.x - 0.4 + 0.5 * (tt - T_COMO), tt); lolaCordon(tt, 'sorprendida', { head: [0.04, 0.4, 0.05] }); },
  post(t) { spinPost(t, 0, 0.55, 1.4); },
  cam: (t) => { const tt = traba(t, T_COMO, 0.24), e = (tt - T_COMO) / 0.24; return { pos: [LC.x + 0.5 - 0.05 * e, 1.15, LC.z + 3.3 - 0.1 * e], look: [LC.x - 0.1, 0.95, ZB - 0.3], fov: 44 }; } });
sfx(T_COMO, 'riser', 0.2);
// 24 · "Y si algo se tilda…" (Lola lo piensa, A CÁMARA)  "…hay que sacudirlo." (sacude los puños: el plan)
const T_HAY = ES ? exacta(24, ['hay'], 0) : exacta(24, ['you'], 0);
const L24 = { x: LC.x - 0.9, z: LC.z - 0.1 };
E.plano({ t: F[24].start, set: calleA, cast: [lola],
  on(t, u, kk) { put(lola, L24.x, L24.z, 0.05); lola.setFace(kk > 0.5 ? 'picara' : 'neutral'); lola.pose({ ...ANIM.think(t), eyes: [0.3, 0.5], head: [-0.1, 0.1, -0.12] }); },
  cam: cara(L24, { d: 1.7, lado: 0.2, yaw: 0.05 }) });
E.plano({ t: T_HAY - 0.04, set: calleA, cast: [lola],
  on(t, u, kk) { put(lola, L24.x, L24.z, 0.05); lola.setFace('picara'); const s = sin(t * 26) * sm(kk, 0, 0.15);
    lola.pose(lolaIdle(t, { armR: [-1.35 + 0.25 * s, 0, -0.25], armL: [-1.35 - 0.25 * s, 0, 0.25], torso: [0, 0.12 * s, 0.04 * s], head: [0.02, -0.08 * s, 0.06 * s], y: 0.012 * Math.abs(s) })); },
  cam: cara(L24, { d: 1.68, lado: -0.3, fov: 42, yaw: 0.05 }) });
sfx(T_HAY + 0.15, 'roll', 0.3);

// ================================================ DESTRABAR: panadero ================================================
// 25 · "Volví a la panadería."  (entra decidida; el panadero, solo, sigue con su "buen día" a nadie)
const T25 = F[25].start, g26 = GS(26);
const D25 = 1.5;
E.plano({ t: T25, set: pan, cast: [lola, pana], ver: [panMano],
  on(t, u, kk) { put(pana, PB.x, PB.z, PBY); gestoPan((t - T25 + 0.2) % LOOP); const w = ANIM.walkStop(lola, t, T25 - 0.35, D25, { vel: 1.5 }); const p = qp(DM + w.total - w.dist, 0);
    put(lola, p.x, p.z, YF); lola.setFace('enojada'); lola.pose(t > g26[0] - 0.16 ? golpeMesa(t, g26) : w.done ? { ...lolaIdle(t), ...ANIM.brake(t, T25 - 0.35 + w.T) } : { ...w.pose, head: [0.04, 0, 0] }); },
  post: panPost,
  cam: [{ pos: q3(DM + 0.4, -1.9, 1.1), look: q3(DM - 0.3, 0.2, 0.8), fov: 46 }, { pos: q3(DM + 0.3, -1.8, 1.08), look: q3(DM - 0.35, 0.2, 0.81), fov: 46 }] });
for (let n = 0; n < 3; n++) sfx(T25 + 0.05 + n * 0.28, 'step', 0.3);
/** Golpe en el mostrador: sube los dos brazos y los baja de golpe sobre la tapa EN el ataque. */
function golpeMesa(t, gs) { const p = prep(t, gs, 0.15), m = imp(t, gs), sube = sin(PI * p) ** 0.6;
  const ax = IMPACTO.armR[0] - 1.25 * sube;
  return { ...IMPACTO, armR: [ax, 0, 0.1], armL: [ax, 0, -0.1], lean: 0.08 + 0.06 * m, crouch: 0.35 * m, head: [0.12 * m - 0.05 * sube, 0, 0], y: 0.02 * sube, snap: true }; }
/** El panadero trabado que se sacude en cada golpe. */
const panaSacude = (t, gs, destrabado) => { const s = sacude(t, gs); put(pana, PB.x + QL.x * 0.025 * s, PB.z + QL.z * 0.025 * s, PBY);
  pana.setFace(t > gs[2] + 0.12 ? 'sorprendida' : t > gs[0] ? 'ojos_cerrados' : 'neutral');
  pana.pose({ ...ANIM.idle(0.4, 2), armR: [-1.25 + 0.3 * s, 0, -0.12 - 0.2 * s], armL: [-0.25 - 0.3 * s, 0, 0.2 + 0.25 * s], head: [0.04, 0.3 * s, 0.25 * s], torso: [0, 0.1 * s, 0.12 * s], snap: true }); };
// 26 · trío = TRES GOLPES EN EL MOSTRADOR (con cada uno el panadero se sacude)
trioHuss(26, { set: pan, cast: [lola, pana], ver: [panMano, ...gL] }, [
  [{ pos: q3(0.1, -0.9, 1.25), look: q3(DM, 0.0, 0.7), fov: 44 }, { pos: q3(0.15, -0.84, 1.24), look: q3(DM, 0.0, 0.7), fov: 44 }],
  [{ pos: q3(0.05, -0.38, 1.35), look: q3(DM, 0.0, 0.68), fov: 46 }, { pos: q3(0.1, -0.35, 1.34), look: q3(DM, 0.0, 0.68), fov: 46 }],
  [{ pos: q3(-0.1, 0.55, 1.55), look: q3(DM, 0.0, 0.64), fov: 44 }, { pos: q3(-0.05, 0.5, 1.53), look: q3(DM, 0.0, 0.64), fov: 44 }],
], (t, j) => { put(lola, LM.x, LM.z, YF); lola.setFace('grito'); lola.pose(golpeMesa(t, g26)); panaSacude(t, g26); },
(t, j) => { panPost(); globos(t, j, g26); }, { amp: 0.045 });
g26.forEach(g => { sfx(g, 'thud', 0.5); sfx(g + 0.01, 'clang', 0.15); });
// 27 · "¡Uy!" (se despabila)  "¿Qué hacías en la fila? Pasa, pasa." (habla normal y distinto por primera vez: la invita a pasar)
const T_QUE = ES ? E.palabra(27, 'que') : E.palabra(27, 'what');
E.plano({ t: F[27].start, set: pan, cast: [pana, lola], ver: [panMano],
  on(t, u, kk) { put(pana, PB.x, PB.z, PBY); pana.setFace(kk < 0.5 ? 'sorprendida' : 'risa'); const s = sin(t * 30) * Math.exp(-6 * u);
    pana.pose({ ...ANIM.idle(t, 2), head: [0.05, 0.3 * s, 0.1], armR: [-1.25, 0, -0.12], armL: [-0.25, 0, 0.2] });
    put(lola, LM.x, LM.z, YF); lola.setFace('neutral'); lola.pose(lolaIdle(t, IMPACTO)); },
  post: panPost,
  cam: [{ pos: q3(DM + 0.55, 0.55, 1.35), look: q3(0, 0, 1.1), fov: 42 }, { pos: q3(DM + 0.45, 0.5, 1.33), look: q3(0, 0, 1.11), fov: 42 }] });
sfx(F[27].start + 0.05, 'pop', 0.3);
E.plano({ t: T_QUE - 0.05, set: pan, cast: [pana, lola], ver: [panMano],
  on(t, u, kk) { put(pana, PB.x, PB.z, PBY); habla(pana, t, 0, 'risa');
    pana.pose({ ...ANIM.talk(t, 1), armR: [-1.25, 0, -0.12], armL: [-1.4 + 0.45 * Math.abs(sin(t * 7)), 0, 0.15 + 0.4 * Math.abs(sin(t * 7))], hablar: 1 });
    put(lola, LM.x, LM.z, YF); lola.setFace('feliz'); lola.pose(lolaIdle(t, { head: [-0.08, 0, 0.05] })); },
  post: panPost,
  cam: [{ pos: q3(DM + 0.5, -0.75, 1.3), look: q3(0.2, 0.15, 1.02), fov: 44 }, { pos: q3(DM + 0.42, -0.7, 1.28), look: q3(0.2, 0.15, 1.03), fov: 44 }] });

// ================================================ DESTRABAR: alcaldesa ================================================
const g29 = GS(29);
const LT = { x: AT.x + 0.35, z: AT.z + 1.95 };                       // Lola frente al atril
const YT = 1.15;
const saltaLola = (t, gs, extra = {}) => { const s = saltitoHuss(t, gs, { alto: 0.16, sube: 0.15, cae: 0.12, aplaste: 0.35 }); const up = s.y > 0.01 ? 1 : 0;
  return { ...lolaIdle(t), armR: [-0.3, 0, -2.6 * up - 0.5 * (1 - up)], armL: [-0.3, 0, 2.6 * up + 0.5 * (1 - up)], y: s.y, crouch: s.crouch, legL: [-0.2 * up, 0, 0.18 * up], legR: [0.12 * up, 0, -0.18 * up], snap: true, ...extra }; };
// 28 · "Fui a la plaza."  (corre hasta el atril; la alcaldesa en su bucle, el público aplaude igual)
const T28 = F[28].start, L28 = { x: LT.x + 2.0, z: LT.z + 0.7 };
E.plano({ t: T28, set: plz, cast: [lola, alc, ...PUBC],
  on(t, u, kk) { alcEn(); gestoAlc((t - T28) % 1.9); aplauso((t - T28) % 1.2); const e = EASE.out(clamp((t - T28 + 0.3) / Math.max(0.5, g29[0] - T28 + 0.1), 0, 1));
    put(lola, lerp(L28.x, LT.x, e), lerp(L28.z, LT.z, e), e > 0.85 ? YT : hacia(L28, LT)); lola.setFace('enojada');
    lola.pose(t > g29[0] - 0.16 ? saltaLola(t, g29) : { ...ANIM.run(t, 1.2), head: [0.04, 0, 0] }); },
  zoom: 1, cam: [{ pos: [3.2, 1.2, -5.0], look: [0.6, 0.9, -7.3], fov: 50 }, { pos: [3.05, 1.18, -5.1], look: [0.6, 0.9, -7.3], fov: 50 }] });
for (let n = 0; n < 3; n++) sfx(T28 + 0.05 + n * 0.18, 'step', 0.3);
const alcSacude = (t, gs) => { const s = sacude(t, gs); put(alc, ALC.x + 0.03 * s, ALC.z, -0.12, HT); alc.setFace(t > gs[2] + 0.12 ? 'sorprendida' : t > gs[0] ? 'ojos_cerrados' : 'hablando');
  alc.pose({ ...ANIM.idle(0.7, 1), armR: [-1.8 + 0.4 * s, 0, -0.15 - 0.3 * s], armL: [-0.2, 0, 0.15 + 0.3 * s], head: [0.05, 0.3 * s, 0.25 * s], torso: [0, 0.12 * s, 0.12 * s], snap: true }); };
// 29 · trío = TRES SALTOS frente al atril (con cada uno la alcaldesa se sacude)
trioHuss(29, { set: plz, cast: [lola, alc, ...PUBC], ver: [...gL] }, [
  cara(LT, { d: 1.75, lado: 0.3, fov: 44, acerca: 0.12, yaw: YT }),
  [{ pos: [3.6, 1.0, -6.2], look: [0.2, 1.0, -8.0], fov: 50 }, { pos: [3.45, 1.0, -6.3], look: [0.2, 1.0, -8.0], fov: 50 }],
  [{ pos: [ALC.x + 0.9, 1.55, AT.z + 1.7], look: [ALC.x - 0.1, 1.3, ALC.z], fov: 42 }, { pos: [ALC.x + 0.82, 1.54, AT.z + 1.6], look: [ALC.x - 0.1, 1.31, ALC.z], fov: 42 }],
], (t, j) => { alcSacude(t, g29); aplauso(t - g29[0] + 0.4); put(lola, LT.x, LT.z, YT); lola.setFace('grito'); lola.pose(saltaLola(t, g29)); },
(t, j) => { globos(t, j, g29); });
g29.forEach(g => sfx(g, 'thud', 0.4));
// 30 · "…y mañana es feriado" (habla distinto: brazos arriba)  "terminó la alcaldesa." (el público festeja)
const T30b = ES ? E.palabra(30, 'termin') : exacta(30, ['the'], 0);
E.plano({ t: F[30].start, set: plz, cast: [alc, lola],
  on(t, u, kk) { put(alc, ALC.x, ALC.z, -0.12, HT); habla(alc, t, 0, 'risa'); alc.pose({ ...ANIM.cheer(t, 0), y: 0.04 * Math.abs(sin(t * 6.5)), hablar: 1 });
    put(lola, LT.x, LT.z, YT); lola.setFace('feliz'); lola.pose(lolaIdle(t)); },
  zoom: 1, cam: [{ pos: [ALC.x + 1.6, 1.5, ALC.z + 1.4], look: [ALC.x, 1.35, ALC.z], fov: 44 }, { pos: [ALC.x + 1.5, 1.49, ALC.z + 1.3], look: [ALC.x, 1.36, ALC.z], fov: 44 }] });
sfx(F[30].start + 0.05, 'pop', 0.3);
E.plano({ t: T30b - 0.04, set: plz, cast: [alc, lola, ...PUBC],
  on(t, u, kk) { put(alc, ALC.x, ALC.z, -0.12, HT); alc.setFace('risa'); alc.pose(ANIM.cheer(t, 0));
    PUBC.forEach((c, i) => { const p = PUB[i]; put(c, p.x, p.z, hacia(p, ALC)); c.setFace('risa'); c.pose({ ...ANIM.cheer(t, i * 1.3), ...ANIM.jump(t, T30b + 0.05 * i - 0.1, { h: 0.3, d: 0.8 }) }); });
    put(lola, LT.x, LT.z, YT + 0.6); lola.setFace('risa'); lola.pose(ANIM.cheer(t, 0.5)); },
  zoom: 1, cam: [{ pos: [-3.6, 1.5, -5.2], look: [0.3, 0.9, -6.8], fov: 48 }, { pos: [-3.45, 1.48, -5.3], look: [0.3, 0.9, -6.8], fov: 48 }] });
sfx(T30b + 0.05, 'whoosh', 0.3); for (let n = 0; n < 4; n++) sfx(T30b + 0.15 + n * 0.2, 'tap', 0.2);

// ================================================ DESTRABAR: cartero ================================================
const g31 = GS(31);
/** Pasada final: entra rapidísimo y frena con cada golpe hasta quedar frente a Lola. */
const XF = LC.x + 0.9;
const xFin = t => { const T0 = g31[0] - 0.55, T1 = g31[2] + 0.35; if (t >= T1) return XF; const u = clamp((t - T0) / (T1 - T0), 0, 1); return XF - 5.2 * (1 - u) ** 2.2; };
/** Aplauso de Lola: las manos se juntan EN cada golpe. */
function aplausoLola(t, gs) { const p = prep(t, gs, 0.12), m = imp(t, gs, 0.1), c = Math.max(p, m) ** 1.5;
  return { ...lolaIdle(t), armR: [-1.3, 0, lerp(-0.42, 0.2, c)], armL: [-1.3, 0, lerp(0.42, -0.2, c)], head: [0.08 * m - 0.05, 0, 0], crouch: 0.2 * m, snap: true }; }
// 30b->31 · trío = TRES APLAUSOS al costado de la calle (el cartero se sacude en cada uno y frena)
trioHuss(31, { set: calleA, cast: [lola, cart], ver: [biciG, ...gL] }, [
  cara(LC, { d: 1.68, lado: 0.3, fov: 42, acerca: 0.12, yaw: -1.1 }),
  [{ pos: [XF + 1.2, 0.95, ZB + 1.9], look: [XF - 0.6, 0.9, ZB - 0.4], fov: 48 }, { pos: [XF + 1.1, 0.95, ZB + 1.8], look: [XF - 0.6, 0.9, ZB - 0.4], fov: 48 }],
  cara(LC, { d: 1.8, lado: -0.3, fov: 44, acerca: 0.15, yaw: -0.8 }),
], (t, j) => { ciclista(xFin(t), t, { sac: sacude(t, g31), saluda: false, cara0: t > g31[0] ? 'ojos_cerrados' : 'neutral' });
  put(lola, LC.x, LC.z, -0.95); lola.setFace('grito'); lola.pose(aplausoLola(t, g31)); },
(t, j) => { globos(t, j, g31); });
g31.forEach(g => sfx(g, 'tap', 0.55));
// 32 · "Se cayó." (la bici se ladea y él queda sentado en el piso)  "'Gracias. Llevaba cuarenta vueltas.'" (mareado, aliviado)
const T_GRA = E.palabra(32, 'gracias', 'thanks');
const T32 = F[32].start, TCAE = T32 + 0.2;
const caido = (t, hablando) => { const e = EASE.out(lin(t, TCAE, TCAE + 0.35)); biciG.position.set(XF + 0.15, 0, ZB); biciG.rotation.set(-1.35 * e, 0, 0);
  put(cart, XF - 0.05, ZB - 0.15 - 0.25 * e, PI / 2 - 1.1 * e, 0.3 * (1 - e) - 0.0); const dz = sin(t * 3) * 0.12;
  cart.setFace(hablando ? (Math.floor(t * 7) % 2 ? 'hablando' : 'risa') : e > 0.5 ? 'ojos_cerrados' : 'sorprendida');
  cart.pose({ legL: [-1.45 * e, 0, 0.15], legR: [-1.45 * e, 0, -0.15], crouch: 0, y: -cart.dims.leg * 0.92 * e, armL: [-0.3, 0, 0.6 * e], armR: hablando ? [-0.2, 0, -2.4 + 0.3 * sin(t * 8)] : [-0.3, 0, -0.6 * e],
    head: [0.1, dz * e, dz * e], torso: [-0.1 * e, 0, dz * 0.5 * e], hablar: hablando ? 1 : 0 }); };
E.plano({ t: T32, set: calleA, cast: [cart, lola], ver: [biciG],
  on(t, u, kk) { caido(t, false); put(lola, LC.x, LC.z, 0.6); lola.setFace(t > TCAE + 0.2 ? 'sorprendida' : 'feliz'); lola.pose(lolaIdle(t, { armR: [-0.4, 0, -0.5], armL: [-0.4, 0, 0.5] })); },
  cam: [{ pos: [XF + 0.4, 0.9, ZB + 2.4], look: [XF - 0.2, 0.5, ZB - 0.3], fov: 46 }, { pos: [XF + 0.35, 0.88, ZB + 2.2], look: [XF - 0.2, 0.5, ZB - 0.3], fov: 46 }] });
sfx(TCAE + 0.2, 'thud', 0.5); sfx(TCAE + 0.25, 'clang', 0.35);
E.plano({ t: T_GRA - 0.05, set: calleA, cast: [cart, lola], ver: [biciG],
  on(t) { caido(t, true); put(lola, LC.x, LC.z, 0.6); lola.setFace('risa'); lola.pose(lolaIdle(t)); },
  cam: [{ pos: [XF - 0.6, 0.62, ZB + 1.55], look: [XF - 0.05, 0.42, ZB - 0.4], fov: 44 }, { pos: [XF - 0.55, 0.62, ZB + 1.42], look: [XF - 0.05, 0.43, ZB - 0.4], fov: 44 }] });

// ================================================ todo normal: Tito, A CÁMARA, trío final ================================================
const LF = { x: -0.8, z: 2.6 };                                      // Lola en la plaza (remate)
const NORM = [{ c: pana, x: LF.x - 1.4, z: LF.z - 2.6 }, { c: alc, x: LF.x + 1.35, z: LF.z - 3.2 }, { c: cart, x: LF.x - 2.2, z: LF.z - 4.2 },
  { c: abu, x: LF.x + 0.35, z: LF.z - 4.6 }, { c: vec[0], x: LF.x + 2.1, z: LF.z - 4.4 }, { c: vec[1], x: LF.x - 0.6, z: LF.z - 5.6 }];
/** El pueblo normal y contento: cada uno con lo suyo (bailan, charlan, saludan). gs = festejan con un saltito por huss. */
function normal(t, gs = null) { NORM.forEach(({ c, x, z }, i) => { put(c, x, z, hacia({ x, z }, LF) + 0.4 * sin(i * 2.1));
  if (gs) { const s = saltitoHuss(t, gs, { alto: 0.12, sube: 0.13, aplaste: 0.25 }); c.setFace('risa'); c.pose({ ...ANIM.cheer(t, i), y: s.y, crouch: s.crouch, snap: true }); return; }
  c.setFace(['risa', 'feliz', 'risa', 'feliz', 'hablando', 'risa'][i]);
  c.pose([ANIM.dance(t, i), ANIM.wave(t, i), ANIM.dance(t, 2 + i), ANIM.talk(t, i), ANIM.talk(t, i + 1), ANIM.cheer(t, i)][i]); }); }
const NC = NORM.map(n => n.c);
const verNorm = [panMano];
const normPost = () => { panEnMano(); };
// 33 · "Todo volvió a la normalidad."  (grúa sobre la plaza: cada uno en lo suyo, Lola en el medio con los brazos en jarra)
E.plano({ t: F[33].start, set: plz, cast: [lola, ...NC], ver: verNorm,
  on(t) { normal(t); put(lola, LF.x, LF.z, 0.1); lola.setFace('feliz'); lola.pose({ ...lolaIdle(t), ...ANIM.hipHands(t) }); }, post: normPost,
  cam: (t, u, kk) => { const e = EASE.inOut(kk); return { pos: [LF.x + 1.2, 2.2 + 1.0 * e, LF.z + 3.4 + 0.6 * e], look: [LF.x - 0.2, 0.7, LF.z - 2.4], fov: 50 }; } });
sfx(F[33].start + 0.05, 'riser', 0.25);
// 34 · "Tito me mostró su libreta:" (en el banquito)  "todo lo que dije hoy." (la hoja: HUSS HUSS HUSS, renglón por renglón)
const LZ = { x: -3.4, z: 2.4 }, BQ = { x: LZ.x + 0.78, z: LZ.z - 0.05 }, SEAT = 0.455, LZb = { x: BQ.x - 0.48, z: BQ.z + 0.48 };
const titoBanco = (t, o = {}) => { tito.g.position.set(BQ.x + 0.32, SEAT, BQ.z); tito.g.rotation.y = -1.1; tito.anim(t, { mira: [0.25, 0], ...o }); };
const libEnBanco = (dx = -0.1, abre = 0) => { libreta.position.set(BQ.x + dx, SEAT + 0.005, BQ.z + 0.02); libreta.rotation.set(0, 0.08, 0); pagina.rotation.z = PI * abre; };
const T_TODO = ES ? E.palabra(34, 'todo') : E.palabra(34, 'everything');
E.plano({ t: F[34].start, set: plz, cast: [lola], ver: [tito.g, banco, libreta],
  entrar() { banco.position.set(BQ.x, 0, BQ.z); },
  on(t) { put(lola, LZb.x, LZb.z, 0.9); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { head: [0.35, 0.3, 0], lean: 0.06 })); },
  post(t, u, kk) { const e = EASE.out(lin(kk, 0.1, 0.6)); libEnBanco(0.05 - 0.15 * e, 0); titoBanco(t, { picotea: 1 - sm(kk, 0.55, 0.7), mira: [0.2, 0.2] }); tito.g.position.x -= 0.12 * e; },
  cam: [{ pos: [BQ.x + 0.4, 1.15, BQ.z + 1.0], look: [BQ.x + 0.05, 0.45, BQ.z], fov: 44 }, { pos: [BQ.x + 0.37, 1.12, BQ.z + 0.9], look: [BQ.x - 0.05, 0.45, BQ.z], fov: 44 }] });
for (let n = 0; n < 3; n++) sfx(F[34].start + 0.15 + n * 0.16, 'tap', 0.25);
E.plano({ t: T_TODO - 0.05, set: plz, cast: [], ver: [banco, libreta, tito.g],
  entrar() { banco.position.set(BQ.x, 0, BQ.z); },
  post(t, u, kk) { libEnBanco(-0.1, EASE.inOut(lin(kk, 0.35, 0.75))); titoBanco(t, { mira: [0.3, 0.2] }); tito.g.position.x -= 0.12; },
  cam: [{ pos: [BQ.x - 0.1, SEAT + 0.62, BQ.z + 0.22], look: [BQ.x - 0.1, SEAT, BQ.z + 0.02], fov: 40 }, { pos: [BQ.x - 0.08, SEAT + 0.54, BQ.z + 0.18], look: [BQ.x - 0.1, SEAT, BQ.z + 0.02], fov: 40, roll: 0.04 }], zoom: 1 });
sfx(T_TODO + 0.05, 'whoosh', 0.25);
// 35 · "Bueno. Yo también me repito un poco." [A CÁMARA]  (se encoge de hombros, media sonrisa)
E.plano({ t: F[35].start, set: plz, cast: [lola, ...NC], ver: verNorm,
  on(t, u, kk) { normal(t); put(lola, LF.x, LF.z, 0.05); lola.setFace(kk > 0.35 ? 'picara' : 'aburrida'); lola.pose(kk > 0.3 ? { ...lolaIdle(t), ...ANIM.shrug(), head: [0.08, 0, 0.12] } : lolaIdle(t, { head: [0.1, 0.15, 0.05] })); },
  post: normPost, cam: cara(LF, { d: 1.7, lado: 0.06 }) });
sfx(F[35].start + 0.3 * (F[35].end - F[35].start), 'tap', 0.25);
// 36 · "Pero a mí me sale bien." [A CÁMARA]  (guiño, se señala)
E.plano({ t: F[36].start, set: plz, cast: [lola, ...NC], ver: verNorm,
  on(t, u, kk) { normal(t); put(lola, LF.x, LF.z, 0.05); lola.setFace(kk > 0.45 ? 'guino' : 'picara');
    lola.pose(lolaIdle(t, { armR: [-1.05 * sm(kk, 0.05, 0.3), 0, 0.55 * sm(kk, 0.05, 0.3)], head: [-0.05, 0, 0.1] })); },
  post: normPost, cam: cara(LF, { d: 1.68, lado: -0.15, fov: 38 }) });
sfx(F[36].start + 0.45 * (F[36].end - F[36].start), 'pop', 0.3);
// 37 · trío final: Lola GRANDE, A CÁMARA, tres saltos; todo el pueblo festeja con un saltito por huss
const g37 = GS(37);
trioHuss(37, { set: plz, cast: [lola, ...NC], ver: [...verNorm, ...gL] }, [
  cara(LF, { d: 1.68, lado: 0.15, fov: 40, acerca: 0.1 }),
  cara(LF, { d: 2.3, lado: -0.6, fov: 46, alto: 1.2, acerca: 0.15 }),
  cara(LF, { d: 1.75, lado: 0.4, fov: 42, acerca: 0.3 }),
], (t, j) => { normal(t, g37); put(lola, LF.x, LF.z, 0.05); lola.setFace(t > g37[2] + 0.25 ? 'risa' : 'grito'); lola.pose(saltaLola(t, g37)); },
(t, j) => { normPost(); globos(t, j, g37); });
g37.forEach(g => sfx(g, 'thud', 0.35));

// ---- ningún plano de más de 2,4 s: los largos se parten en dos con otro encuadre (misma acción, mismo tiempo) ----
{ const LIM = 2.4, P = E.planos; P.sort((a, b) => a.t - b.t);
  const dur = i => (i + 1 < P.length ? P[i + 1].t : k.timing.duration) - P[i].t;
  const nuevos = [];
  P.forEach((p, i) => { const D = dur(i); if (i === P.length - 1 || D <= LIM) return;
    const tm = p.t + D * 0.5, t0 = p.t;
    const base = (t) => { const u = t - t0, kk = clamp(u / D, 0, 1); if (typeof p.cam === 'function') return p.cam(t, u, kk, D);
      const [a, b] = p.cam; return viaje({ fov: 38, ...a }, { fov: a.fov ?? 38, ...b }, kk); };
    nuevos.push({ ...p, t: tm, zoom: 1, entrar: p.entrar,
      on: p.on ? (t) => p.on(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      post: p.post ? (t) => p.post(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      cam: (t) => { const c = base(t); const L = c.look, d = c.pos.map((v, j) => v - L[j]);
        const ang = 0.38, ca = cos(ang), sa = sin(ang), dx = d[0] * ca + d[2] * sa, dz = -d[0] * sa + d[2] * ca, ac = 0.82 + 0.04 * clamp((t - tm) / 1.2, 0, 1);
        return { pos: [L[0] + dx * ac, L[1] + d[1] * ac + 0.02, L[2] + dz * ac], look: [L[0], L[1] + 0.03, L[2]], fov: c.fov ?? 38, roll: c.roll || 0 }; } }); });
  nuevos.forEach(n => E.planos.push(n)); }

// zoom-punch + temblor del primer trío (sobre la cámara ya puesta; sin cortes) y push extra de 4 %/s en ese plano
E.alDibujar = q => { if (q < T1_PLANO || q >= F[3].start) return;
  const m = (1 + 0.04 * (q - T1_PLANO)) * (1 + punchHuss(q, g2)); camera.fov = fovMag(camera.fov, m); camera.updateProjectionMatrix();
  const o = temblor(q, g2); if (o) camera.translateX(o * 2 * 2.1 * Math.tan(camera.fov * PI / 360) * 9 / 16); camera.updateMatrixWorld(); };
E.iniciar();
