// inthistown — itt_comentarios (11-dic): "En este pueblo nadie salta nunca… menos yo." (ES y EN: la misma escena)
// Arranca normal para el nicho: la plaza con un cartel de PROHIBIDO SALTAR, los vecinos caminando muy serios y Lola saltando la soga
// entre ellos; su huss (tres saltitos, uno por ataque). Hoy aparecen unas letras flotando: "que salten"… y saltan todos, hasta la alcaldesa.
// Son comentarios (globos grandes en el mundo, SIN interfaz de ninguna app): los escriben los que miran y manda el de arriba, el fijado (chinche).
// El panadero baila mal, el cartero reparte caminando para atrás; Lola no obedece. Le escriben a ella ("que Lola salude", "salte", "aburrida"),
// el pueblo la mira mal, la alcaldesa: "hazles caso, ellos nos dan de comer". Piden cosas feas (que desaparezca el panadero: parpadea y Lola
// lo tapa; que llueva sopa: gotas amarillas y fideos). Lola escribe uno gigante: "que nadie obedezca más"; lo fijan y el pueblo se congela.
// Remate: llega uno cortito, "HUSS"; lo fijan arriba; Lola salta la soga (un salto por huss) y el pueblo se descongela de a poco, saltando.
// Un plano por frase; los tríos son tres mini-planos cortados EN los ataques del huss fijo (golpesHuss). Todo sale de los tiempos de la voz.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { plaza, calle, cuadra, prepararRender } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, hacia, posar, sombreroDe, globo, sobre, globoPop, poseTapar, lluvia,
  golpesHuss, inicioTrioHuss, saltitoHuss } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { kiosco: 'KIOSCO', pan: 'PANADERÍA', prohib: ['PROHIBIDO', 'SALTAR'], salten: '¡Que salten!', baile: 'Que el panadero baile',
    cartero: 'Que el cartero reparta al revés', salude: 'Que Lola salude', salte: 'Que Lola salte', aburrida: 'Lola es aburrida',
    desap: 'Que desaparezca el panadero', sopa: 'Que llueva sopa', nadie: 'Que nadie obedezca más', huss: 'HUSS', otros: ['¡Primero!', 'jajaja', '¿Y el huss?'] },
  en: { kiosco: 'KIOSK', pan: 'BAKERY', prohib: ['NO', 'JUMPING'], salten: 'Jump!', baile: 'Make the baker dance',
    cartero: 'Mailman, deliver backwards', salude: 'Lola, wave', salte: 'Lola, jump', aburrida: 'Lola is boring',
    desap: 'Make the baker disappear', sopa: 'Make it rain soup', nadie: 'Everyone, stop obeying', huss: 'HUSS', otros: ['First!', 'lol', "Where's the huss?"] } }[lang];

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
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Vector3();
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
/** Inicio de la n-ésima palabra de la frase i que coincide EXACTO con alguna de ps. */
const exacta = (i, ps, n = 0) => { const ws = E.palabras(i).filter(w => ps.includes(nrm(w.text))); return ws[n] ? ws[n].start : E.palabra(i, ...ps); };
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
const habla = (c, t, kk = 0, base = 'feliz') => c.setFace(Math.floor(t * 7 + kk) % 2 ? 'hablando' : base);
const viaje = (a, b, e) => ({ pos: a.pos.map((v, i) => lerp(v, b.pos[i], e)), look: a.look.map((v, i) => lerp(v, b.look[i], e)), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll || 0, b.roll || 0, e) });
/** 0 -> 1 a mitad de cada golpe (para sacudones de los que miran). */
const sacude = (t, gs, f = 40, d = 9) => gs.reduce((s, g) => (t >= g ? s + Math.exp(-d * (t - g)) * sin(f * (t - g)) : s), 0);

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const calleA = E.set(calle(scene, { seed: 3 }));
const cua = E.set(cuadra(scene, { cartel: TX.pan }));
const LZ = { x: -3.4, z: 2.4 };                       // el lugar de Lola en la plaza

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
{ const D = alc.dims, oro = toy(0xffc145, { emissive: 0xffc145, emissiveIntensity: 0.25 });
  alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false }));
  alc.parts.torso.add(rbox(D.torW * 0.24, D.torW * 0.24, 0.02, oro, { y: D.tor * 0.3, x: -D.torW * 0.24, z: D.dep / 2 + 0.016, rz: PI / 4, r: 0.006, shadow: false })); }
const somb = sombreroDe(alc, 0x3a2a55); alc.parts.head.add(somb); somb.position.y = alc.dims.hH * 0.945;
const pana = E.actor(makeBlocky(LOOKS.panadero));
const cart = E.actor(makeBlocky(LOOKS.cartero));
const vec = [1, 2, 3, 5, 6, 8].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
{ const D = cart.dims, b = G(); b.position.set(D.torW * 0.42, D.tor * 0.2, 0.02); b.add(rbox(0.1, 0.26, 0.3, 0x8a5a3a, { r: 0.03 })); b.add(rbox(0.11, 0.08, 0.31, 0x6b4f3a, { y: 0.1, r: 0.02 }));
  for (let i = 0; i < 3; i++) b.add(rbox(0.02, 0.12, 0.18, 0xffffff, { x: 0.02, y: 0.15, z: -0.08 + i * 0.07, shadow: false })); cart.parts.torso.add(b); }

// ------------------------------------------------ utilería ------------------------------------------------
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };

// --- COMENTARIOS: globos grandes que flotan en el mundo (avatar redondo + texto), el fijado con una chinche roja. Sin interfaz de ninguna app.
function partir(x, texto, max) { const ps = texto.split(' '), ls = []; let l = '';
  for (const p of ps) { const n = l ? l + ' ' + p : p; if (x.measureText(n).width > max && l) { ls.push(l); l = p; } else l = n; } if (l) ls.push(l); return ls; }
function chinche(s = 1) { const g = G(), r = toy(0xe63946, { roughness: 0.35 }), q = G(); g.add(q);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 18, 14), r); cab.position.z = 0.1 * s; cab.castShadow = false; q.add(cab);
  const cue = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.045 * s, 0.07 * s, 14), r); cue.rotation.x = PI / 2; cue.position.z = 0.045 * s; q.add(cue);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * s, 0.055 * s, 0.014 * s, 18), r); pl.rotation.x = PI / 2; pl.position.z = 0.012 * s; q.add(pl);
  q.rotation.set(-0.55, 0.45, 0); return g; }
const AVC = ['#ff8a5a', '#5fc6a0', '#7f8cff', '#ffc145', '#ff5a9a', '#4fb3e8'];
function comentario(texto, { s = 1, pin = false, av = 0, grande = false } = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const FS = grande ? 130 : 92, LH = FS * 1.16, fnt = `800 ${FS}px Montserrat, sans-serif`;
  x.font = fnt; const lineas = partir(x, texto, grande ? 900 : 700);
  const tw = Math.max(...lineas.map(l => x.measureText(l).width));
  const AV = grande ? 150 : 118, PAD = 44, lw = 13;
  const W = Math.ceil(AV + PAD * 3.2 + tw), BH = Math.ceil(lineas.length * LH + PAD * 2), H = BH + 64;
  c.width = W; c.height = H;
  const dib = (n = 1e9) => {
    x.clearRect(0, 0, W, H); x.lineJoin = 'round';
    const caja = () => { x.beginPath(); x.roundRect(lw, lw, W - 2 * lw, BH - 2 * lw, 46); };
    const pico = () => { x.beginPath(); x.moveTo(PAD + AV * 0.55, BH - lw * 2); x.lineTo(PAD + AV * 0.25, H - lw); x.lineTo(PAD + AV * 1.25, BH - lw * 2); x.closePath(); };
    x.lineWidth = lw * 2; x.strokeStyle = '#1e1428'; caja(); x.stroke(); pico(); x.stroke();
    x.fillStyle = '#fffdf4'; caja(); x.fill(); pico(); x.fill();
    const ax = PAD + AV / 2, ay = BH / 2;
    x.save(); x.beginPath(); x.arc(ax, ay, AV / 2, 0, 2 * PI); x.clip(); x.fillStyle = AVC[av % AVC.length]; x.fillRect(ax - AV, ay - AV, 2 * AV, 2 * AV);
    x.fillStyle = 'rgba(255,255,255,0.92)'; x.fillRect(ax - AV * 0.17, ay - AV * 0.3, AV * 0.34, AV * 0.32); x.fillRect(ax - AV * 0.3, ay + AV * 0.08, AV * 0.6, AV * 0.5); x.restore();
    x.lineWidth = 6; x.strokeStyle = '#1e1428'; x.beginPath(); x.arc(ax, ay, AV / 2, 0, 2 * PI); x.stroke();
    x.font = fnt; x.fillStyle = '#1e1428'; x.textBaseline = 'middle'; x.textAlign = 'left';
    let q = n; lineas.forEach((l, i) => { x.fillText(l.slice(0, Math.max(0, q)), PAD * 2.1 + AV, PAD + LH * (i + 0.5) + 4); q -= l.length + 1; });
  };
  dib();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const kp = 0.0016 * s, w = W * kp, h = H * kp;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  m.renderOrder = 6; m.frustumCulled = false; let ult = 1e9; const total = lineas.join(' ').length;
  m.userData = { w, h, total, escribir(n) { n = Math.round(n); if (n !== ult) { ult = n; dib(n); tex.needsUpdate = true; } } };
  const p = chinche(s * 1.15); p.position.set(-w / 2 + 0.07 * s, h / 2 - 0.03 * s, 0.01); p.visible = pin; m.add(p); m.userData.pin = p; m.userData.pin0 = p.position.clone();
  return m;
}
/** Pone un comentario flotando en p (centro), de frente a la cámara; aparece con rebote en t0 (y se va en t1). */
const flota = (m, p, t, t0, { t1 = Infinity, s = 1, kk = 0, mueve = 1 } = {}) => {
  m.position.set(p[0] + 0.03 * mueve * sin(t * 1.3 + kk), p[1] + 0.05 * mueve * sin(t * 1.7 + kk), p[2]); m.quaternion.copy(camera.quaternion);
  return globoPop(m, t, t0, t1, s); };
/** La chinche cae desde arriba y se clava en t0 (rebote corto). */
const clavar = (m, t, t0) => { const p = m.userData.pin, p0 = m.userData.pin0; p.visible = t > t0 - 0.35; const u = clamp((t - t0) / 0.001, -1, 0);
  const caida = t < t0 ? (EASE.inOut(clamp((t0 - t) / 0.35, 0, 1))) : 0, reb = t >= t0 ? 0.03 * Math.exp(-14 * (t - t0)) * Math.abs(cos(30 * (t - t0))) : 0;
  p.position.set(p0.x, p0.y + 0.9 * caida + reb, p0.z + 0.2 * caida + u * 0); p.scale.setScalar(t >= t0 ? 1 + 0.25 * Math.exp(-12 * (t - t0)) : 1); };
const C = {
  salten: E.prop(comentario(TX.salten, { s: 1.3, pin: true, av: 0 })),
  o0: E.prop(comentario(TX.otros[0], { av: 1 })), o1: E.prop(comentario(TX.otros[1], { av: 2 })), o2: E.prop(comentario(TX.otros[2], { av: 3 })),
  baile: E.prop(comentario(TX.baile, { s: 1.1, pin: true, av: 4 })),
  cartero: E.prop(comentario(TX.cartero, { s: 1.1, pin: true, av: 5 })),
  salude: E.prop(comentario(TX.salude, { s: 0.85, av: 1 })), salte: E.prop(comentario(TX.salte, { s: 0.85, av: 2 })), aburrida: E.prop(comentario(TX.aburrida, { s: 0.85, av: 3 })),
  desap: E.prop(comentario(TX.desap, { s: 1.1, pin: true, av: 0 })), sopa: E.prop(comentario(TX.sopa, { s: 1.2, pin: true, av: 5 })),
  nadie: E.prop(comentario(TX.nadie, { s: 1.15, pin: true, av: 4, grande: true })),
  huss: E.prop(comentario(TX.huss, { s: 1.35, pin: true, av: 2, grande: true })),
};
const verC = (...ks) => ks.map(q => C[q]);

// --- cartel PROHIBIDO SALTAR (plaza): poste + tabla con el pictograma tachado
const PC = { x: LZ.x + 1.0, z: LZ.z - 0.15 };
const prohibido = G(); {
  const c = document.createElement('canvas'); c.width = 512; c.height = 720; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(8, 8, 496, 704, 40); x.fill(); x.lineWidth = 16; x.strokeStyle = '#1e1428'; x.stroke();
  const cx = 256, cy = 230, R = 170; x.lineWidth = 36; x.strokeStyle = '#e63946'; x.beginPath(); x.arc(cx, cy, R, 0, 2 * PI); x.stroke();
  x.fillStyle = '#1e1428'; x.fillRect(cx - 34, cy - 128, 68, 62); x.fillRect(cx - 44, cy - 58, 88, 92);       // muñequito de bloques saltando
  x.save(); x.translate(cx - 44, cy - 52); x.rotate(-0.9); x.fillRect(-12, -70, 24, 74); x.restore(); x.save(); x.translate(cx + 44, cy - 52); x.rotate(0.9); x.fillRect(-12, -70, 24, 74); x.restore();
  x.fillRect(cx - 40, cy + 38, 30, 70); x.fillRect(cx + 10, cy + 38, 30, 70); x.fillStyle = '#9aa3b5'; x.fillRect(cx - 80, cy + 128, 160, 12);
  x.strokeStyle = '#e63946'; x.lineWidth = 36; x.beginPath(); x.moveTo(cx - R * 0.7, cy - R * 0.7); x.lineTo(cx + R * 0.7, cy + R * 0.7); x.stroke();
  x.fillStyle = '#e63946'; x.textAlign = 'center'; x.textBaseline = 'middle';
  TX.prohib.forEach((l, i) => { let px = 96; x.font = `900 ${px}px Montserrat, sans-serif`; const w = x.measureText(l).width; if (w > 450) px *= 450 / w; x.font = `900 ${px}px Montserrat, sans-serif`; x.fillText(l, cx, 490 + i * 112); });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  prohibido.add(rbox(0.08, 1.5, 0.08, 0x3a3f52, { y: 0.75, r: 0.025 })); prohibido.add(rbox(0.2, 0.06, 0.2, 0x2a2e3d, { y: 0.03, r: 0.02 }));
  prohibido.add(rbox(0.6, 0.84, 0.06, 0x1e1428, { y: 1.55, z: 0.01, r: 0.03 }));
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.79), new THREE.MeshBasicMaterial({ map: tex })); pl.position.set(0, 1.55, 0.065); prohibido.add(pl);
  prohibido.position.set(PC.x, 0, PC.z); prohibido.rotation.y = 0.35; }
E.prop(prohibido);

// --- la soga de saltar (igual que itt_espera): un tubo que se rehace cada cuadro entre las dos manos de Lola
const soga = G(); const sogaM = new THREE.Mesh(new THREE.BufferGeometry(), toy(0xff5a7a)); sogaM.castShadow = true; sogaM.frustumCulled = false; soga.add(sogaM);
const mangos = [0, 1].map(() => { const m = rbox(0.045, 0.12, 0.045, 0x3fa7d6, { r: 0.015 }); soga.add(m); return m; });
E.prop(soga);
const NP = 25, _pts = Array.from({ length: NP }, () => new THREE.Vector3()), _c = new THREE.Vector3();
const W_SOGA = 2 * PI * 1.7;
const faseSoga = t => -W_SOGA * t;
function sogaEn(c, ph, colgada = 0) {
  c.hand('L', _a); c.hand('R', _b); const yaw = c.root.rotation.y, fx = sin(yaw), fz = cos(yaw);
  for (let s = 0; s < NP; s++) { const q = s / (NP - 1), w = Math.pow(sin(PI * q), 0.75), p = _pts[s].copy(_a).lerp(_b, q);
    const rd = Math.max(0.05, p.y - 0.015), r = lerp(rd, 1.0, (1 - cos(ph)) / 2);
    p.x += w * fx * sin(ph) * r * 0.9; p.y += -w * cos(ph) * r; p.z += w * fz * sin(ph) * r * 0.9;
    if (colgada > 0) { const h = _c.copy(_a).add(_b.clone().sub(_a).multiplyScalar(0.12 * q)); h.y -= (h.y - 0.02) * Math.pow(sin(PI * q), 0.6); h.x += 0.12 * fx * sin(PI * q); h.z += 0.12 * fz * sin(PI * q); p.lerp(h, colgada); } }
  sogaM.geometry.dispose(); sogaM.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(_pts.map(v => v.clone())), 56, 0.011, 6, false);
  mangos[0].position.copy(_pts[0]); mangos[1].position.copy(_pts[NP - 1]);
}
function saltaSoga(t, extra = {}, ph = faseSoga(t)) {
  const up = Math.pow(Math.max(0, cos(ph)), 4), b = 0.1 * sin(ph);
  return { ...ANIM.idle(t), armL: [-0.42 + b, 0, 0.34 + 0.05 * cos(ph)], armR: [-0.42 + b, 0, -0.34 - 0.05 * cos(ph)], y: 0.085 * up, crouch: 0.1 * Math.pow(Math.max(0, -cos(ph)), 3),
    legL: [0, 0, 0.05], legR: [0, 0, -0.05], head: [0.12, 0, 0.02 * sin(t * 5)], ...extra };
}
function vueltasTrio(t, gs, V0 = 0, previa = null) {
  const B = gs.map(g => g - 0.06), r = 1 / (B[2] - B[1]);
  if (t <= B[0]) return previa ? previa(t) : V0 - (B[0] - t) * r;
  if (t <= B[2]) { const j = t < B[1] ? 0 : 1; return V0 + j + (t - B[j]) / (B[j + 1] - B[j]); }
  const tau = 0.12; return V0 + 2 + r * tau * (1 - Math.exp(-(t - B[2]) / tau));
}
function saltaTrio(t, gs, ph, extra = {}) {
  const s = saltitoHuss(t, gs, { alto: 0.09, sube: 0.12, cae: 0.1, aplaste: 0.2 }), a = s.y / 0.09, b = 0.1 * sin(ph);
  return { ...ANIM.idle(t), armL: [-0.42 + b, 0, 0.34 + 0.05 * cos(ph)], armR: [-0.42 + b, 0, -0.34 - 0.05 * cos(ph)], y: s.y, crouch: s.crouch,
    squash: 1 + 0.04 * a - 0.09 * (s.crouch / 0.2), legL: [0.25 * a, 0, 0.05], legR: [0.3 * a, 0, -0.05], head: [0.1 - 0.06 * a, 0, 0.02 * sin(t * 5)], ...extra };
}
const colgar = (t, gs) => sm(t, gs[2] + 0.08, gs[2] + 0.45);

// --- lápiz gigante (Lola escribe su comentario)
const lapiz = G(); { const q = G(); q.add(rbox(0.07, 0.42, 0.07, 0xffc145, { r: 0.012 })); q.add(rbox(0.074, 0.07, 0.074, 0xff8fb0, { y: 0.245, r: 0.02 }));
  q.add(rbox(0.076, 0.03, 0.076, 0xcfcfd6, { y: 0.2, r: 0.006, shadow: false }));
  const pu = new THREE.Mesh(new THREE.ConeGeometry(0.037, 0.1, 4), toy(0xf2d29a)); pu.rotation.y = PI / 4; pu.position.y = -0.26; pu.rotation.x = PI; q.add(pu);
  const mi = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.035, 4), toy(0x2b2f3a)); mi.rotation.x = PI; mi.position.y = -0.3; q.add(mi); q.rotation.x = PI / 2; lapiz.add(q); }
E.prop(lapiz);

// --- lluvia de sopa: gotas amarillas (lluvia() de itt.js) + fideos que caen girando
const sopa = lluvia(scene, { n: 900, ancho: 9, alto: 6, largo: 0.09, grueso: 0.03, vel: 6.2, viento: 0.1, color: 0xffc845, opacidad: 0.9, anillos: 120 });
sopa.anillos.material.color.set(0xffd36a);
E.prop(sopa.mesh); E.prop(sopa.anillos);
const NF = 200; const fideos = (() => { const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector3((u - 0.5) * 0.22, 0.03 * sin(u * 4 * PI), 0.025 * cos(u * 3 * PI))); }
  const m = new THREE.InstancedMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.009, 5, false), toy(0xf6d77e, { roughness: 0.5 }), NF); m.frustumCulled = false; return m; })();
scene.add(fideos); E.prop(fideos);
const _o = new THREE.Object3D();
const hs = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
function fideosEn(t, centro, k = 1) { const n = Math.round(NF * k); fideos.count = n;
  for (let i = 0; i < n; i++) { const al = 5, y = al - ((t * 2.4 / al + hs(i, 3)) % 1) * al;
    _o.position.set(centro.x + (hs(i, 1) - 0.5) * 7, Math.max(0.02, y), centro.z + (hs(i, 2) - 0.5) * 7);
    _o.rotation.set(t * (1 + hs(i, 4) * 3) + i, t * 2 + i * 0.7, hs(i, 5) * 3); _o.scale.setScalar(y < 0.05 ? 0.8 : 1); _o.updateMatrix(); fideos.setMatrixAt(i, _o.matrix); }
  fideos.instanceMatrix.needsUpdate = true; }
// fideos que le quedan colgando en la cabeza a Lola (planos 27b-28)
const fideoCab = G(); { for (let j = 0; j < 3; j++) { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector3((j - 1) * 0.06 + 0.02 * sin(u * 9 + j), -u * 0.16, 0.02 * cos(u * 7 + j))); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.009, 5, false), toy(0xf6d77e)); m.position.set(0.04 * (j - 1), lola.dims.hH * 1.0, (j - 1) * 0.08); fideoCab.add(m); } }
lola.parts.head.add(fideoCab); fideoCab.visible = false;
// cartas del cartero (vuelan para atrás)
const cartas = Array.from({ length: 5 }, () => E.prop(rbox(0.16, 0.012, 0.11, 0xfffdf4, { r: 0.004 })));

// ------------------------------------------------ ayudantes de cámara ------------------------------------------------
const abrir = c => { const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]); return d < 1.9 && c.fov ? { ...c, fov: c.fov * (1 + 0.14 * clamp((1.9 - d) / 0.6, 0.4, 1)) } : c; };
const aire = c => ({ ...c, pos: [c.pos[0], c.pos[1] + 0.11, c.pos[2]], look: [c.look[0], c.look[1] + 0.11, c.look[2]] });
const plano = d => { if (Array.isArray(d.cam)) d.cam = d.cam.map(c => (c && c.pos && c.look && !c.cara ? (d.zoom === 1 ? abrir(c) : aire(abrir(c))) : c)); return E.plano(d); };
const LOLA_CARA = 1.1;
/** Plano de Lola (de frente a +z rotado por yaw): la cara en el tercio de arriba (el subtítulo cae en el pecho) y las coletas adentro. */
function cara(p, { d = 1.7, lado = 0.25, alto = 1.06, fov = 40, acerca = 0.16, yaw = 0, sube = 0 } = {}) {
  d = Math.max(d, 1.68); const hh = d * E.alejar * Math.tan(fov * PI / 360), mira = LOLA_CARA - 0.45 * hh + sube;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, alto + sube, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, mira, p.z], fov, cara: true }, { pos: P(Math.max(1.68, d - acerca), lado * 0.85), look: [p.x, mira + 0.004, p.z], fov, cara: true }];
}
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
  const Gs = husses(i), gs = golpesHuss(inicioTrioHuss(Gs));
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.3); });
  cams.forEach((cam, j) => plano({ ...base, t: gs[j], cam, golpes: [[gs[j], amp]], on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  return gs;
}
const globos = (t, j, gs, c = lola, o = {}) => { gL.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(gL[j], c, t, gs[j] - 0.03, Infinity, { sube: 0.1, lado: j === 1 ? -0.18 : 0.14, s: 0.8 + 0.05 * j, ...o }); };

// ------------------------------------------------ el pueblo en la plaza ------------------------------------------------
// semicírculo detrás de Lola, mirándola (vecinos + panadero, cartero y alcaldesa)
const ESP = [[-1.25, -1.5], [-0.42, -1.85], [0.42, -1.85], [1.25, -1.5], [-0.85, -2.65], [0.85, -2.65]];
const EXT = [[pana, 1.95, -2.4], [cart, -1.95, -2.35], [alc, 0.9, -3.1]];
const TODOS = [...vec, pana, cart, alc];
const posDe = j => j < 6 ? { x: LZ.x + ESP[j][0], z: LZ.z + ESP[j][1] } : { x: LZ.x + EXT[j - 6][1], z: LZ.z + EXT[j - 6][2] };
const PANA = posDe(6), ALC = posDe(8);
/** f: cara (o función j -> cara); pose(j) se suma a la parada. */
const pueblo = (t, f, pose = () => ({}), quien = TODOS) => TODOS.forEach((c, j) => { if (!quien.includes(c)) return; const p = posDe(j); put(c, p.x, p.z, hacia(p, LZ));
  c.setFace(typeof f === 'function' ? f(j) : f); c.pose({ ...ANIM.idle(t, j * 1.3), head: [0.03, 0.06 * sin(t + j), 0], ...pose(j) }); });
/** Salto repetido (obedecen "que salten"): cada uno con su desfase y su altura. */
const saltoLoop = (t, t0, j, P = 0.78, h = 0.26) => { const u = t - t0 - 0.11 * ((j * 5) % 7); if (u < 0) return {}; return ANIM.jump(t0 + (u % P), t0, { h: h * (0.85 + 0.3 * hs(j, 9)), d: P }); };
const saltan = (t, t0, f = 'risa', quien = TODOS) => pueblo(t, f, j => ({ ...saltoLoop(t, t0, j) }), quien);
const mirarArriba = (t, j, g = 1) => ({ head: [-0.55 * g, 0.12 * sin(j * 2.3), 0], eyes: [0, 0.8 * g] });

// ================================================ ARRANQUE NORMAL: nadie salta ================================================
const g2 = GS(2);
const T_STOP = g2[0] - 0.75;                                     // los vecinos llegan a su lugar y se quedan mirándola
// caminantes: llegan a su lugar del semicírculo desde distintas direcciones, serios, sin saltar
const DIR = [2.2, -2.5, 1.6, -1.2, 2.8, -2.9, 1.1, -0.6, 0.4].map(a => a);
const VEL = [0.42, 0.4, 0.45, 0.38, 0.4, 0.43, 0.36, 0.42, 0.33];
function caminantes(t, cara0 = 'neutral', extra = () => ({})) {
  TODOS.forEach((c, j) => { const p = posDe(j), a = DIR[j], d = VEL[j] * Math.max(0, T_STOP - t), yawW = a + PI;
    if (d > 0.001) { put(c, p.x + sin(a) * d, p.z + cos(a) * d, yawW); c.setFace(cara0); c.pose({ ...ANIM.step(c, -d), head: [0.04, 0.3 * sin(t * 0.8 + j), 0], ...extra(j, true) }); return; }
    const g = sm(t, T_STOP, T_STOP + 0.4), yt = hacia(p, LZ), yaw = yawW + ((((yt - yawW) % (2 * PI)) + 3 * PI) % (2 * PI) - PI) * g;
    put(c, p.x, p.z, yaw); c.setFace(cara0); c.pose({ ...ANIM.idle(t, j), ...ANIM.brake(t, T_STOP), head: [0.04, 0, 0], ...extra(j, false) }); }); }
const T_A = g2[0] - 0.06 - 1.0, V0 = Math.round(1.7 * (g2[0] - 0.06));
const phLola = t => (t <= T_A ? faseSoga(t) : -2 * PI * vueltasTrio(t, g2, V0, tt => lerp(1.7 * T_A, V0, (tt - T_A) / (g2[0] - 0.06 - T_A))));
const lolaSalta = (t, cara0 = 'feliz') => { put(lola, LZ.x, LZ.z, 0); lola.setFace(cara0); lola.pose(saltaSoga(t, { eyes: [0.2, -0.35] }, phLola(t))); };
const sogaPost = t => sogaEn(lola, phLola(t), 0);
const verArr = [soga, prohibido];
// INTRO (13-dic, FORMULA_PRIMEROS_4S.md): cortes SECOS al empezar una palabra; cámara siempre empujando.
//   P1 0 → "salta/ever"−0,05: AÉREO 3/4 en picado de la plaza: los vecinos caminan serios, el cartel PROHIBIDO SALTAR y Lola, la única
//      que salta; dron hacia adelante: escala +40 % en 0,30 s (ease-out cúbico) y después +6 %/s; roll 0.
//   P2 → "menos/except"−0,05: el cartel de cerca, un vecino pasa delante; push 10 %/s, roll 5° (el único inclinado).
//   P3 → frase 1: Lola saltando A CÁMARA, push 10 %/s, roll 0.
//   P4 frase 1 → frase 3: un solo plano ("Yo salto la soga. ¡Huss huss huss!"): zoom-punch + temblor en cada huss (E.alDibujar).
const fovMag = (fov, m) => 2 * Math.atan(Math.tan(fov * PI / 360) / m) * 360 / PI;
const push = (c0, rate) => (t, u) => { const c = c0[0]; return { pos: c.pos, look: c.look, fov: fovMag(c.fov ?? 38, 1 + rate * Math.max(0, u)), roll: c.roll || 0 }; };
const T_SALTA0 = E.palabra(0, 'salta', 'ever') - 0.05, T_MENOS = E.palabra(0, 'menos', 'except') - 0.05, T_YO0 = E.palabra(0, 'yo', 'me');
// P1 · aéreo
plano({ t: 0, set: plz, cast: [lola, ...TODOS], ver: verArr, zoom: 1,
  on(t) { caminantes(t); lolaSalta(t); }, post: sogaPost,
  cam: (t, u) => { const q = clamp(u / 0.3, 0, 1), m = 1 + 0.4 * (1 - (1 - q) ** 3) + 0.06 * Math.max(0, u - 0.3), a = 0.55 + 0.04 * u, R = 6.2 - 0.35 * u, h = 5.0 - 0.25 * u;
    const cx = LZ.x + 0.3, cz = LZ.z - 1.0; return { pos: [cx + sin(a) * R, h, cz + cos(a) * R], look: [cx, 0.5, cz], fov: fovMag(50, m), roll: 0 }; } });
sfx(0.03, 'whoosh', 0.3); sfx(0.05, 'tap', 0.35);
// P2 · "…salta nunca…"  (el cartel de cerca; un vecino pasa delante, serio)
plano({ t: T_SALTA0, set: plz, cast: [lola, ...TODOS], ver: verArr, zoom: 1,
  on(t) { caminantes(t); lolaSalta(t); }, post: sogaPost,
  cam: push([{ pos: [PC.x + 0.85, 1.45, PC.z + 2.45], look: [PC.x - 0.05, 1.35, PC.z], fov: 40, roll: 0.087 }], 0.10) });
// P3 · "…menos yo."  (Lola saltando, A CÁMARA)
plano({ t: T_MENOS, set: plz, cast: [lola, ...TODOS], ver: verArr,
  on(t) { caminantes(t); lolaSalta(t, t > T_YO0 ? 'picara' : 'feliz'); }, post: sogaPost, zoom: 0.9, cam: push(cara(LZ, { d: 1.85, lado: 0.12, fov: 42 }), 0.10) });
// P4 · "Yo salto la soga. ¡Huss huss huss!"  (un plano: los vecinos se frenan y la miran mal; TRES SALTITOS de soga, uno por huss)
const cualG = (t, gs, a = 0.03) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
const T1_PLANO = F[1].start;
plano({ t: F[1].start, set: plz, cast: [lola, ...TODOS], ver: [...verArr, ...gL],
  on(t) { if (t > g2[0] - 0.16) { caminantes(t, 'sorprendida', jj => { const s = sacude(t, g2); return { lean: -0.06 - 0.03 * s, head: [-0.05, 0.08 * s, 0.06 * s], armL: [-0.3, 0, 0.3 + 0.2 * Math.abs(s)], armR: [-0.3, 0, -0.3 - 0.2 * Math.abs(s)] }; });
      put(lola, LZ.x, LZ.z, 0); lola.setFace('grito'); lola.pose(saltaTrio(t, g2, phLola(t))); }
    else { caminantes(t, 'enojada'); lolaSalta(t, 'feliz'); } },
  post(t) { if (t > g2[0] - 0.16) { sogaEn(lola, phLola(t), colgar(t, g2)); const j = cualG(t, g2); globos(t, j, g2); gL[j].rotateZ(j % 2 ? -0.087 : 0.087); }
    else { sogaPost(t); gL.forEach(b => { b.visible = false; }); } },
  cam: cara(LZ, { d: 2.0, lado: -0.55, fov: 42, acerca: 0.12 }) });
for (let n = 0; n < 6; n++) { const tt = F[1].start + n / 1.7; if (tt < g2[0] - 0.5) sfx(tt, 'tap', 0.14); }
husses(2).forEach(g => { sfx(g, 'pop', 0.55); sfx(g + 0.03, 'puff', 0.3); });
g2.forEach(g => sfx(g, 'thud', 0.4));
/** Zoom-punch del huss (fórmula del nicho) y temblor (fracción del ancho). */
const punchHuss = (t, gs) => gs.reduce((m, g) => { const f = (t - g) * 30; if (f < 0) return m;
  const v = f < 4 ? 0.18 * (1 - (1 - f / 4) ** 3) : f < 10 ? 0.18 : f < 16 ? 0.18 - 0.10 * (f - 10) / 6 : 0.08; return Math.max(m, v); }, 0);
const temblor = (t, gs) => gs.reduce((s, g) => { const f = (t - g) * 30; return f >= 0 && f < 6 ? s + 0.015 * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : s; }, 0);

// ================================================ LAS LETRAS FLOTANDO ================================================
const PS = [LZ.x + 0.9, 2.75, LZ.z - 3.0];                      // "que salten": arriba del semicírculo
const T_LET = E.palabra(3, 'letras', 'letters') - 0.1;
const lolaMira = (t, cara0, g = 1, extra = {}) => { put(lola, LZ.x, LZ.z, 0.25); lola.setFace(cara0); lola.pose(lolaIdle(t, { head: [-0.45 * g, -0.15 * g, 0], eyes: [0.2, 0.6 * g], ...extra })); };
const sogaCuelga = () => sogaEn(lola, 0, 1);
// 3 · "Hoy aparecieron unas letras flotando en la plaza."  (general desde abajo: aparece el globo arriba de todos; miran para arriba)
plano({ t: F[3].start, set: plz, cast: [lola, ...TODOS], ver: [soga, prohibido, C.salten],
  on(t, u, kk) { const g = sm(t, T_LET + 0.1, T_LET + 0.5); pueblo(t, g > 0.5 ? 'sorprendida' : 'neutral', j => mirarArriba(t, j, g)); lolaMira(t, g > 0.5 ? 'sorprendida' : 'feliz', g); },
  post(t) { sogaCuelga(); flota(C.salten, PS, t, T_LET, { s: 1.7 }); },
  cam: [{ pos: [LZ.x - 0.6, 0.75, LZ.z + 3.4], look: [LZ.x + 0.6, 1.75, LZ.z - 2.4], fov: 50 }, { pos: [LZ.x - 0.55, 0.78, LZ.z + 3.15], look: [LZ.x + 0.6, 1.8, LZ.z - 2.4], fov: 50 }] });
sfx(T_LET + 0.05, 'pop', 0.45); sfx(F[3].start + 0.05, 'whoosh', 0.25);
// 4 · "Decían 'que salten'."  (contrapicado: el globo grande; abajo, las cabezas de los vecinos mirando)
plano({ t: F[4].start, set: plz, cast: [lola, ...TODOS], ver: [soga, C.salten],
  on(t) { pueblo(t, 'sorprendida', j => mirarArriba(t, j)); lolaMira(t, 'sorprendida'); },
  post(t, u) { sogaCuelga(); flota(C.salten, PS, t, -1, { s: 1 + 0.06 * bell(u, 0.35, 0.8) }); },
  cam: [{ pos: [LZ.x + 0.5, 1.2, LZ.z + 0.2], look: [PS[0], PS[1] - 0.15, PS[2]], fov: 44 }, { pos: [LZ.x + 0.55, 1.2, LZ.z + 0.05], look: [PS[0], PS[1] - 0.12, PS[2]], fov: 44 }] });
sfx(F[4].start + 0.1, 'tap', 0.3);
// 5 · "Y saltaron." (todos saltan)  "Todos." (otro ángulo)  "Hasta la alcaldesa." (la alcaldesa salta, con sombrero)
const T_SAL = F[5].start + 0.05, T_TODOS = E.palabra(5, 'todos', 'everyone') - 0.06, T_HASTA = E.palabra(5, 'hasta', 'even') - 0.06;
plano({ t: F[5].start, set: plz, cast: [lola, ...TODOS], ver: [soga, C.salten],
  on(t) { saltan(t, T_SAL); lolaMira(t, 'sorprendida', 0.2, { head: [0, 0.4, 0] }); }, post(t) { sogaCuelga(); flota(C.salten, PS, t, -1, { s: 1.7 }); },
  cam: [{ pos: [LZ.x - 2.4, 1.6, LZ.z + 2.9], look: [LZ.x + 0.4, 0.9, LZ.z - 1.9], fov: 50 }, { pos: [LZ.x - 2.25, 1.6, LZ.z + 2.75], look: [LZ.x + 0.4, 0.92, LZ.z - 1.9], fov: 50 }] });
plano({ t: T_TODOS, set: plz, cast: [lola, ...TODOS], ver: [soga, C.salten], zoom: 1,
  on(t) { saltan(t, T_SAL); lolaMira(t, 'sorprendida', 0.2, { head: [0, 0.4, 0] }); }, post(t) { sogaCuelga(); flota(C.salten, PS, t, -1); },
  cam: [{ pos: [LZ.x + 1.4, 3.6, LZ.z + 2.6], look: [LZ.x + 0.2, 0.6, LZ.z - 1.8], fov: 52 }, { pos: [LZ.x + 1.3, 3.5, LZ.z + 2.4], look: [LZ.x + 0.2, 0.6, LZ.z - 1.8], fov: 52 }] });
plano({ t: T_HASTA, set: plz, cast: [alc, cart], ver: [C.salten],
  on(t) { saltan(t, T_SAL, 'risa', [alc, cart]); alc.setFace(Math.floor(t * 3) % 2 ? 'sorprendida' : 'risa'); }, post(t) { flota(C.salten, PS, t, -1); },
  cam: (() => { const y = hacia(ALC, LZ) + 0.25, P = d => [ALC.x + sin(y) * d, 1.45, ALC.z + cos(y) * d]; return [{ pos: P(3.0), look: [ALC.x, 1.25, ALC.z], fov: 44 }, { pos: P(2.8), look: [ALC.x, 1.26, ALC.z], fov: 44 }]; })() });
for (let n = 0; n < 8; n++) sfx(T_SAL + 0.25 + n * 0.39, n % 2 ? 'thud' : 'step', 0.22);
// 6 · "Son comentarios." (Lola mira los globos que se suman)  "Los escriben ustedes, los que miran." (A CÁMARA, señala al lente)
const T_USTEDES = ES ? exacta(6, ['los'], 0) : exacta(6, ['you'], 0);
const POT = [[LZ.x + 0.6, 2.15, LZ.z - 3.1], [LZ.x + 1.25, 1.65, LZ.z - 3.2], [LZ.x + 0.15, 1.6, LZ.z - 3.3]];   // otros comentarios (debajo del fijado)
const otros = (t, t0s) => ['o0', 'o1', 'o2'].forEach((q, n) => flota(C[q], POT[n], t, t0s[n], { s: 0.85, kk: n * 1.7 }));
const T_OT = [F[6].start + 0.1, F[6].start + 0.3, F[6].start + 0.5];
const PSa = [PS[0], PS[1] + 0.35, PS[2]];                                                                    // el fijado sube arriba de todo
const psEn = t => [PS[0], lerp(PS[1], PSa[1], sm(t, F[6].start, F[6].start + 0.5)), PS[2]];
plano({ t: F[6].start, set: plz, cast: [lola, ...TODOS], ver: [soga, ...verC('salten', 'o0', 'o1', 'o2')],
  on(t) { saltan(t, T_SAL); lolaMira(t, 'picara', 0.7, { head: [-0.3, 0.35, 0] }); },
  post(t) { sogaCuelga(); flota(C.salten, psEn(t), t, -1, { s: 1.4 }); otros(t, T_OT); },
  cam: [{ pos: [LZ.x - 1.3, 1.0, LZ.z + 2.2], look: [LZ.x + 0.5, 1.6, LZ.z - 2.2], fov: 50 }, { pos: [LZ.x - 1.2, 1.0, LZ.z + 2.0], look: [LZ.x + 0.5, 1.62, LZ.z - 2.2], fov: 50 }] });
T_OT.forEach((s, n) => sfx(s + 0.02, 'pop', 0.3 - 0.04 * n));
plano({ t: T_USTEDES - 0.05, set: plz, cast: [lola, ...TODOS], ver: [soga],
  on(t, u, kk) { saltan(t, T_SAL); put(lola, LZ.x, LZ.z, 0); lola.setFace('picara'); const d = EASE.back(lin(kk, 0, 0.3));
    lola.pose(lolaIdle(t, { armR: [-1.55 * d, 0, 0.16 * d + 0.03 * sin(t * 10)], head: [0.02, 0.06, 0.06], lean: 0.04 * d })); }, post: sogaCuelga,
  cam: cara(LZ, { d: 1.75, lado: 0.05 }) });
sfx(T_USTEDES + 0.1, 'whoosh', 0.3);
// 7 · "Y siempre manda el de arriba." (la cámara sube por la pila de comentarios)  "El fijado." (la chinche, de cerca)
const T_FIJ = E.palabra(7, 'fijado', 'pinned') - 0.25;
plano({ t: F[7].start, set: plz, cast: [...TODOS], ver: verC('salten', 'o0', 'o1', 'o2'),
  on(t) { saltan(t, T_SAL); }, post(t) { flota(C.salten, PSa, t, -1); otros(t, [-1, -1, -1]); },
  cam: (t, u, kk) => { const e = EASE.inOut(kk); return { pos: [LZ.x + 0.75, 1.2 + 0.9 * e, LZ.z + 1.4], look: [LZ.x + 0.75, 1.55 + 1.3 * e, LZ.z - 3.2], fov: 46 }; }, zoom: 1 });
sfx(F[7].start + 0.05, 'riser', 0.2);
plano({ t: T_FIJ, set: plz, cast: [...TODOS], ver: verC('salten', 'o0'),
  on(t) { saltan(t, T_SAL); }, post(t) { flota(C.salten, PSa, t, -1, { mueve: 0.4 }); C.o0.position.set(...POT[0]); C.o0.quaternion.copy(camera.quaternion); C.o0.scale.setScalar(0.85); const p = C.salten.userData.pin; p.visible = true; p.scale.setScalar(1 + 0.15 * bell(t - T_FIJ, 0.05, 0.35)); },
  cam: [{ pos: [PSa[0] - 0.25, PSa[1] - 0.25, PSa[2] + 4.4], look: [PSa[0], PSa[1] - 0.05, PSa[2]], fov: 40 }, { pos: [PSa[0] - 0.24, PSa[1] - 0.24, PSa[2] + 4.1], look: [PSa[0], PSa[1] - 0.04, PSa[2]], fov: 40 }], zoom: 1 });
sfx(T_FIJ + 0.1, 'clang', 0.35);

// ================================================ LA LISTA: panadero, cartero ================================================
// 8 · "Después, 'que el panadero baile'."  (cuadra: el panadero en la puerta de la panadería; el globo aparece arriba de él)
const PP = { x: -2.5, z: 0.45 }, PB = [PP.x + 0.45, 2.0, PP.z - 0.2];
const T_Q8 = ES ? exacta(8, ['que'], 0) : exacta(8, ['make'], 0);
plano({ t: F[8].start, set: cua, cast: [pana], ver: [C.baile],
  on(t) { put(pana, PP.x, PP.z, 0); pana.setFace(t > T_Q8 + 0.2 ? 'sorprendida' : 'feliz'); pana.pose(t > T_Q8 + 0.2 ? { ...ANIM.idle(t), head: [-0.4, 0.2, 0], eyes: [0.3, 0.7] } : ANIM.talk(t, 1)); },
  post(t) { flota(C.baile, PB, t, T_Q8 - 0.05); },
  cam: [{ pos: [PP.x + 0.9, 1.3, PP.z + 3.1], look: [PP.x + 0.15, 1.45, PP.z - 0.2], fov: 46 }, { pos: [PP.x + 0.8, 1.3, PP.z + 2.85], look: [PP.x + 0.15, 1.47, PP.z - 0.2], fov: 46 }] });
sfx(T_Q8, 'pop', 0.4);
// 9 · "Bailó. Mal." (baila a destiempo, torpe)  "Muy mal." (termina abierto de piernas, trabado)
const T_MUY = ES ? E.palabra(9, 'muy') : E.palabra(9, 'really');
const bailaMal = t => { const b = Math.floor(t * 3.2), q = (t * 3.2) % 1, s = b % 2 ? 1 : -1;
  return { armL: [-0.3 + 1.4 * s * EASE.out(Math.min(1, q * 2)), 0, 0.5 + 0.9 * (b % 3 === 0 ? 1 : 0)], armR: [-1.8 * (b % 3 === 1 ? 1 : 0.2), 0, -0.6 - 0.8 * s], hips: [0, 0.4 * s, 0.1 * s],
    torso: [0.1, -0.3 * s, 0.2 * s], head: [0.1, 0.3 * s, -0.25 * s], legL: [b % 2 ? -0.8 : 0, 0, 0.15], crouch: 0.3 * Math.abs(sin(t * 6)), y: 0.04 * (b % 2), snap: true }; };
plano({ t: F[9].start, set: cua, cast: [pana], ver: [C.baile],
  on(t) { put(pana, PP.x, PP.z, 0.3 * sin(t * 2)); pana.setFace(Math.floor(t * 4) % 3 ? 'grito' : 'risa'); pana.pose(bailaMal(t)); }, post(t) { flota(C.baile, PB, t, -1); },
  cam: [{ pos: [PP.x - 0.9, 1.1, PP.z + 2.3], look: [PP.x, 0.95, PP.z], fov: 46 }, { pos: [PP.x - 0.8, 1.1, PP.z + 2.15], look: [PP.x, 0.96, PP.z], fov: 46 }] });
for (let n = 0; n < 4; n++) sfx(F[9].start + 0.1 + n * 0.31, 'tap', 0.3);
plano({ t: T_MUY - 0.05, set: cua, cast: [pana], ver: [],
  on(t, u) { const e = EASE.out(clamp(u / 0.3, 0, 1)); put(pana, PP.x, PP.z, 0); pana.setFace(u > 0.3 ? 'sorprendida' : 'grito');
    pana.pose({ ...ANIM.idle(t), legL: [0, 0, 1.15 * e], legR: [0, 0, -1.15 * e], y: -0.16 * e, armL: [0, 0, 1.9 * e + 0.1 * sin(t * 9) * e], armR: [0, 0, -1.9 * e - 0.1 * sin(t * 9 + 1) * e], head: [0.1, 0, 0.1 * sin(t * 3)], snap: u < 0.02 }); },
  cam: [{ pos: [PP.x + 0.35, 0.9, PP.z + 2.0], look: [PP.x, 0.75, PP.z], fov: 44 }, { pos: [PP.x + 0.32, 0.88, PP.z + 1.8], look: [PP.x, 0.76, PP.z], fov: 44 }] });
sfx(T_MUY + 0.2, 'thud', 0.45); sfx(T_MUY + 0.22, 'boom', 0.12);
// 10 · "'Que el cartero reparta al revés.'"  (calle: el cartero con su bolso; el globo arriba)
const LC = { x: 0.6, z: 0.35 }, PCAR = [LC.x + 0.4, 2.05, LC.z - 0.3];
plano({ t: F[10].start, set: calleA, cast: [cart], ver: [C.cartero],
  on(t, u) { put(cart, LC.x, LC.z, 0.35); cart.setFace(u > 0.5 ? 'sorprendida' : 'feliz'); cart.pose({ ...ANIM.idle(t), head: [-0.3 * sm(u, 0.3, 0.7), 0.15, 0], eyes: [0.2, 0.6 * sm(u, 0.3, 0.7)], armR: [-0.4, 0, -0.1] }); },
  post(t) { flota(C.cartero, PCAR, t, F[10].start + 0.05); },
  cam: [{ pos: [LC.x + 0.4, 1.35, LC.z + 3.2], look: [LC.x + 0.25, 1.45, LC.z - 0.2], fov: 46 }, { pos: [LC.x + 0.38, 1.35, LC.z + 2.95], look: [LC.x + 0.25, 1.47, LC.z - 0.2], fov: 46 }] });
sfx(F[10].start + 0.05, 'pop', 0.4);
// 11 · "Repartió todo caminando para atrás."  (camina de espaldas por la vereda y tira las cartas por encima del hombro)
const T11 = F[11].start;
const cartX = t => LC.x + 1.3 - 0.62 * Math.max(0, t - T11), ZCA = -0.4;
plano({ t: T11, set: calleA, cast: [cart], ver: [...cartas],
  on(t) { const x = cartX(t); put(cart, x, ZCA, PI / 2); cart.setFace('feliz');
    const tira = ((t - T11) * 1.6) % 1; cart.pose({ ...ANIM.step(cart, -(LC.x + 1.3 - x)), armR: [-2.6 * bell(tira, 0, 0.5), 0, -0.2], head: [0.05, -0.7, 0], lean: -0.05 }); },
  post(t) { cartas.forEach((c, n) => { const t0 = T11 + n / 1.6 + 0.2, u = t - t0; if (u < 0) { c.visible = false; return; } c.visible = true; const x0 = cartX(t0);
    c.position.set(x0 + 0.5 + 1.2 * Math.min(u, 0.6), Math.max(0.01, 1.4 + 2.6 * Math.min(u, 0.6) - 6 * Math.min(u, 0.6) ** 2), ZCA - 0.5 - 0.9 * Math.min(u, 0.6)); c.rotation.set(u * 9 * (u < 0.6 ? 1 : 0), u * 4, 0.3); }); },
  cam: (t, u, kk) => { const x = cartX(t); return { pos: [LC.x + 0.8, 1.5, ZCA + 4.2], look: [LC.x + 0.8, 0.9, ZCA], fov: 52 }; }, zoom: 1 });
for (let n = 0; n < 5; n++) { sfx(T11 + n * 0.36, 'step', 0.2); sfx(T11 + n / 1.6 + 0.2, 'whoosh', 0.12); }

// ================================================ LOLA NO OBEDECE ================================================
// 12 · "Yo no." (quieta con la soga colgando; atrás siguen saltando)  "Yo me quedé quieta, con mi soga." (A CÁMARA, brazos firmes)
const T_YO12 = ES ? exacta(12, ['yo'], 1) : exacta(12, ['i'], 0);
plano({ t: F[12].start, set: plz, cast: [lola, ...TODOS], ver: [soga, C.salten],
  on(t) { saltan(t, T_SAL); put(lola, LZ.x, LZ.z, -0.25); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [0.04, 0.1, -0.06], armL: [-0.15, 0, 0.12], armR: [-0.15, 0, -0.12] })); },
  post(t) { sogaCuelga(); flota(C.salten, PSa, t, -1, { s: 1.5 }); },
  cam: [{ pos: [LZ.x - 1.0, 1.25, LZ.z + 2.6], look: [LZ.x + 0.2, 1.05, LZ.z - 1.0], fov: 46 }, { pos: [LZ.x - 0.9, 1.25, LZ.z + 2.45], look: [LZ.x + 0.2, 1.06, LZ.z - 1.0], fov: 46 }] });
plano({ t: T_YO12 - 0.05, set: plz, cast: [lola, ...TODOS], ver: [soga],
  on(t) { saltan(t, T_SAL); put(lola, LZ.x, LZ.z, 0); lola.setFace('picara'); lola.pose({ ...ANIM.idle(t * 0.3), head: [0.05, 0, 0.08] }); }, post: sogaCuelga,
  cam: cara(LZ, { d: 1.7, lado: -0.2 }) });
sfx(F[12].start + 0.05, 'tap', 0.3);
// 13 · "Entonces me llegó uno a mí."  (un globo baja flotando hasta al lado de su cabeza; lo mira de reojo)
const PL = [LZ.x + 0.1, 1.72, LZ.z + 0.1];                     // al lado de Lola (a su izquierda en cuadro)
const bajar = (t, t0) => [PL[0], PL[1] + 1.4 * (1 - EASE.out(clamp((t - t0) / 0.7, 0, 1))), PL[2]];
const T13 = F[13].start;
plano({ t: T13, set: plz, cast: [lola, ...TODOS], ver: [soga, C.salude],
  on(t, u) { pueblo(t, 'neutral', j => ({ head: [0.04, 0, 0] })); put(lola, LZ.x, LZ.z, 0); const g = sm(u, 0.4, 0.8); lola.setFace(g > 0.5 ? 'sorprendida' : 'neutral');
    lola.pose(lolaIdle(t, { head: [-0.45 * g, -0.1 * g, 0], eyes: [0, 0.7 * g] })); },
  post(t) { sogaCuelga(); flota(C.salude, bajar(t, T13), t, T13 + 0.05, { mueve: 0.3 }); },
  cam: [{ pos: [LZ.x + 0.3, 1.3, LZ.z + 2.7], look: [LZ.x + 0.12, 0.8, LZ.z], fov: 44 }, { pos: [LZ.x + 0.28, 1.3, LZ.z + 2.5], look: [LZ.x + 0.12, 0.81, LZ.z], fov: 44 }] });
sfx(T13 + 0.05, 'pop', 0.35); sfx(T13 + 0.1, 'whoosh', 0.2);
/** Plano de Lola con un comentario al lado (lo lee). */
const conCom = (i, q, cara0, pose = t => ({}), { t1q = Infinity } = {}) => plano({ t: F[i].start, set: plz, cast: [lola, ...TODOS], ver: [soga, C[q]],
  on(t) { pueblo(t, 'neutral'); put(lola, LZ.x, LZ.z, 0); lola.setFace(cara0); lola.pose(lolaIdle(t, { head: [-0.38, -0.12, 0], eyes: [0, 0.7], ...pose(t) })); },
  post(t) { sogaCuelga(); flota(C[q], PL, t, F[i].start - 0.02, { mueve: 0.4, t1: t1q }); },
  cam: [{ pos: [LZ.x + 0.45, 1.3, LZ.z + 2.6], look: [LZ.x + 0.12, 0.8, LZ.z], fov: 44 }, { pos: [LZ.x + 0.42, 1.3, LZ.z + 2.45], look: [LZ.x + 0.12, 0.81, LZ.z], fov: 44 }] });
// 14 · "'Que Lola salude.'"
conCom(14, 'salude', 'aburrida'); sfx(F[14].start, 'pop', 0.3);
// 15 · "No."  (A CÁMARA, niega con la cabeza)
plano({ t: F[15].start, set: plz, cast: [lola, ...TODOS], ver: [soga],
  on(t, u) { pueblo(t, 'neutral'); put(lola, LZ.x, LZ.z, 0); lola.setFace('picara'); lola.pose(lolaIdle(t, { head: [0.05, 0.35 * sin(u * 16) * Math.exp(-2 * u), 0.05] })); }, post: sogaCuelga,
  cam: cara(LZ, { d: 1.68, lado: 0.1, fov: 38, acerca: 0.1 }) });
sfx(F[15].start + 0.05, 'tap', 0.35);
// 16 · "'Que Lola salte.'"  (otro globo, más cerca)
conCom(16, 'salte', 'neutral', t => ({ head: [-0.35, -0.15, 0.05] })); sfx(F[16].start, 'pop', 0.3);
// 17 · "Tampoco."  (se da vuelta, brazos cruzados, de perfil)
plano({ t: F[17].start, set: plz, cast: [lola, ...TODOS], ver: [soga],
  on(t, u) { pueblo(t, 'neutral'); const g = EASE.out(clamp(u / 0.3, 0, 1)); put(lola, LZ.x, LZ.z, 1.2 * g); lola.setFace('enojada'); lola.pose({ ...ANIM.crossArms(t), head: [0.06, 0.25, 0.05] }); }, post: sogaCuelga,
  cam: [{ pos: [LZ.x + 0.3, 1.2, LZ.z + 2.3], look: [LZ.x, 1.0, LZ.z], fov: 42 }, { pos: [LZ.x + 0.28, 1.2, LZ.z + 2.15], look: [LZ.x, 1.01, LZ.z], fov: 42 }] });
sfx(F[17].start + 0.05, 'whoosh', 0.3);
// 18 · "'Lola es aburrida.'"  (el globo le aparece adelante de la cara; ella lo lee de reojo, ofendida)
conCom(18, 'aburrida', 'sorprendida', t => ({ head: [-0.3, -0.2, 0.06] })); sfx(F[18].start, 'pop', 0.35);
// 19 · "Ese me dolió."  (A CÁMARA, triste, mano al pecho; la cámara se acerca)
plano({ t: F[19].start, set: plz, cast: [lola], ver: [soga],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); lola.setFace('triste'); const g = sm(kk, 0.05, 0.35); lola.pose(lolaIdle(t, { armR: [-1.25 * g, 0, 0.55 * g], head: [0.12, 0, -0.08], lean: 0.03 })); }, post: sogaCuelga,
  cam: (t, u, kk) => { const a = cara(LZ, { d: 2.1, lado: -0.1 })[0], b = cara(LZ, { d: 1.68, lado: -0.05 })[0]; return viaje(a, b, EASE.inOut(kk)); } });
sfx(F[19].start + 0.2, 'puff', 0.2);
// 20 · "Todo el pueblo me miraba mal."  (desde atrás de Lola, por encima del hombro: el semicírculo entero con cara de enojo)
plano({ t: F[20].start, set: plz, cast: [lola, ...TODOS], ver: [soga],
  on(t) { pueblo(t, j => (j % 3 === 1 ? 'aburrida' : 'enojada'), j => ({ head: [0.08, 0, 0.05 * sin(j)], lean: 0.04 })); put(lola, LZ.x, LZ.z, PI); lola.setFace('triste'); lola.pose(lolaIdle(t)); }, post: sogaCuelga,
  cam: [{ pos: [LZ.x + 0.55, 1.35, LZ.z + 1.25], look: [LZ.x - 0.1, 1.0, LZ.z - 2.2], fov: 50 }, { pos: [LZ.x + 0.5, 1.33, LZ.z + 1.1], look: [LZ.x - 0.1, 1.0, LZ.z - 2.2], fov: 50 }] });
sfx(F[20].start + 0.1, 'boom', 0.12);

// ================================================ LA ALCALDESA ================================================
const ALC2 = { x: LZ.x + 0.95, z: LZ.z - 0.85 };                 // la alcaldesa se acerca a Lola (delante del semicírculo)
const caraAlc = (o = {}) => cara(ALC2, { yaw: hacia(ALC2, LZ) + 0.5, sube: 0.38, ...o });
const alcEn = () => put(alc, ALC2.x, ALC2.z, hacia(ALC2, LZ));
// 21 · "'Hazles caso', dijo la alcaldesa."  (señala para arriba, a los globos)
plano({ t: F[21].start, set: plz, cast: [alc, ...vec, pana, cart], ver: [C.salten],
  on(t) { pueblo(t, 'aburrida', () => ({}), [...vec, pana, cart]); alcEn(); habla(alc, t, 0, 'neutral'); alc.pose({ ...ANIM.talk(t, 2), armR: [-2.7, 0, -0.25 + 0.05 * sin(t * 6)], hablar: 1 }); },
  post(t) { flota(C.salten, PSa, t, -1, { s: 1.5 }); },
  cam: caraAlc({ d: 1.9, lado: 0.1, fov: 44 }) });
sfx(F[21].start + 0.05, 'tap', 0.3);
// 22 · "'Ellos nos dan de comer.'"  (A CÁMARA, a los que miran: brazos abiertos, sonrisa de vendedora)
plano({ t: F[22].start, set: plz, cast: [alc], ver: [],
  on(t, u, kk) { put(alc, ALC2.x, ALC2.z, 0); habla(alc, t, 1, 'feliz'); const g = EASE.out(lin(kk, 0, 0.3)); alc.pose({ ...ANIM.talk(t, 1), armR: [-1.2 * g, 0, -0.9 * g], armL: [-1.2 * g, 0, 0.9 * g], hablar: 1 }); },
  cam: cara(ALC2, { d: 1.8, lado: 0.05, sube: 0.38, fov: 40 }) });
sfx(F[22].start + 0.1, 'pop', 0.25);
// 23 · "¿Y si un día piden algo feo?"  (Lola lo piensa, A CÁMARA)
plano({ t: F[23].start, set: plz, cast: [lola, ...TODOS], ver: [soga],
  on(t, u, kk) { pueblo(t, 'neutral'); put(lola, LZ.x, LZ.z, 0); lola.setFace(kk > 0.5 ? 'sorprendida' : 'neutral'); lola.pose({ ...ANIM.think(t), eyes: [0.3, 0.5], head: [-0.1, 0.1, -0.12] }); }, post: sogaCuelga,
  cam: cara(LZ, { d: 1.75, lado: 0.25 }) });

// ================================================ COSAS FEAS ================================================
// 24 · "Llegó uno." (aparece arriba del panadero)  "'Que desaparezca el panadero.'" (el panadero parpadea: se está borrando)
const T_Q24 = ES ? exacta(24, ['que'], 0) : exacta(24, ['make'], 0);
const PD = [PANA.x - 0.25, 2.25, PANA.z - 0.3];
const parpadea = (t, t0) => (t < t0 ? true : ((t - t0) * 9) % 1 > 0.3 || (t - t0) < 0.1);
plano({ t: F[24].start, set: plz, cast: [lola, ...TODOS], ver: [soga, C.desap],
  on(t) { pueblo(t, j => (j === 6 ? 'sorprendida' : 'neutral'), j => (j === 6 ? mirarArriba(t, j) : {})); lolaMira(t, 'sorprendida', 0.6, { head: [-0.3, 0.45, 0] }); },
  post(t) { sogaCuelga(); flota(C.desap, PD, t, F[24].start + 0.05); },
  cam: [{ pos: [PANA.x - 0.7, 1.35, PANA.z + 2.7], look: [PANA.x - 0.25, 1.55, PANA.z - 0.2], fov: 46 }, { pos: [PANA.x - 0.66, 1.35, PANA.z + 2.5], look: [PANA.x - 0.25, 1.57, PANA.z - 0.2], fov: 46 }] });
sfx(F[24].start + 0.05, 'pop', 0.4);
const panaYaw = hacia(PANA, LZ);
plano({ t: T_Q24 - 0.05, set: plz, cast: [pana], ver: [C.desap],
  on(t) { put(pana, PANA.x, PANA.z, panaYaw); pana.setFace('sorprendida');
    pana.pose({ ...ANIM.idle(t), armL: [-1.4, 0, 0.3 + 0.1 * sin(t * 20)], armR: [-1.4, 0, -0.3 - 0.1 * sin(t * 20)], head: [0.05, 0.1 * sin(t * 13), 0] }); },
  post(t) { pana.root.visible = parpadea(t, T_Q24 + 0.35); flota(C.desap, PD, t, -1); },
  cam: cara(PANA, { yaw: panaYaw, d: 1.8, lado: -0.25, sube: 0.12, fov: 44 }) });
for (let n = 0; n < 5; n++) sfx(T_Q24 + 0.4 + n * 0.21, 'clang', 0.18);
// 25 · "Lo tapé con todo el cuerpo."  (Lola corre y se pone delante, brazos abiertos; el panadero deja de parpadear; el globo se achica)
const T25 = F[25].start, LT = { x: PANA.x + sin(panaYaw) * 0.62, z: PANA.z + cos(panaYaw) * 0.62 };
plano({ t: T25, set: plz, cast: [lola, pana], ver: [C.desap],
  on(t, u) { put(pana, PANA.x, PANA.z, panaYaw); pana.setFace(u > 0.5 ? 'feliz' : 'sorprendida'); pana.pose({ ...ANIM.idle(t), armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3] });
    const e = EASE.out(clamp(u / 0.35, 0, 1)); put(lola, lerp(LT.x + 0.9, LT.x, e), lerp(LT.z + 0.6, LT.z, e), panaYaw); lola.setFace('enojada');
    lola.pose(e < 1 ? { ...ANIM.run(t, 1.2) } : { ...lolaIdle(t), ...ANIM.brake(t, T25 + 0.35), armL: [-0.1, 0, 1.45], armR: [-0.1, 0, -1.45] }); },
  post(t) { pana.root.visible = parpadea(t, T_Q24 + 0.35) || t > T25 + 0.3; flota(C.desap, PD, t, -1, { t1: T25 + 0.45 }); },
  cam: cara(LT, { yaw: panaYaw, d: 2.2, lado: 0.3, fov: 44, alto: 1.15 }) });
sfx(T25 + 0.05, 'step', 0.3); sfx(T25 + 0.3, 'thud', 0.35); sfx(T25 + 0.45, 'puff', 0.3);
// 26 · "Llegó otro." / "'Que llueva sopa.'"  (contrapicado al cielo: el globo arriba; los vecinos miran para arriba)
const PSO = [LZ.x + 0.2, 3.3, LZ.z - 2.0];
plano({ t: F[26].start, set: plz, cast: [lola, ...TODOS], ver: [soga, C.sopa],
  on(t) { pueblo(t, 'sorprendida', j => mirarArriba(t, j)); lolaMira(t, 'sorprendida'); },
  post(t) { sogaCuelga(); flota(C.sopa, PSO, t, F[26].start + 0.08, { s: 1.6 }); },
  cam: [{ pos: [LZ.x + 1.6, 0.6, LZ.z + 1.7], look: [PSO[0], PSO[1] - 0.6, PSO[2]], fov: 52 }, { pos: [LZ.x + 1.5, 0.62, LZ.z + 1.55], look: [PSO[0], PSO[1] - 0.55, PSO[2]], fov: 52 }] });
sfx(F[26].start + 0.08, 'pop', 0.4);
// 27 · "Llovió sopa." (gotas amarillas y fideos; todos se tapan)  "De fideos." (a Lola le cuelgan fideos de la cabeza)  "Por todos lados." (grúa)
const T27 = F[27].start, T_DE = ES ? exacta(27, ['de'], 0) : E.palabra(27, 'noodle'), T_POR = E.palabra(27, 'por', 'everywhere');
const lluve = (t, kk = 1) => { sopa.update(t, camera.position, _m.set(LZ.x, 0, LZ.z - 1), kk); fideosEn(t, _m.set(LZ.x, 0, LZ.z - 1), kk); };
const tapados = t => pueblo(t, j => (j % 2 ? 'grito' : 'sorprendida'), j => ({ ...poseTapar(t, 1, j), lean: 0.05 }));
const verSopa = [soga, sopa.mesh, sopa.anillos, fideos];
plano({ t: T27, set: plz, cast: [lola, ...TODOS], ver: verSopa,
  on(t) { tapados(t); put(lola, LZ.x, LZ.z, 0); lola.setFace('sorprendida'); lola.pose({ ...lolaIdle(t), ...poseTapar(t, 1, 9) }); },
  post(t, u) { sogaCuelga(); lluve(t, clamp(u / 0.25, 0.2, 1)); },
  cam: [{ pos: [LZ.x - 1.9, 1.7, LZ.z + 3.0], look: [LZ.x + 0.3, 0.9, LZ.z - 1.6], fov: 50 }, { pos: [LZ.x - 1.75, 1.68, LZ.z + 2.8], look: [LZ.x + 0.3, 0.9, LZ.z - 1.6], fov: 50 }] });
sfx(T27 + 0.05, 'splash', 0.4); sfx(T27 + 0.1, 'hiss', 0.35);
plano({ t: T_DE - 0.06, set: plz, cast: [lola], ver: verSopa,
  on(t) { put(lola, LZ.x, LZ.z, 0); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [0.1, 0, 0.06], armL: [-0.1, 0, 0.2], armR: [-0.1, 0, -0.2] })); },
  post(t) { sogaCuelga(); lluve(t, 0.7); }, cam: cara(LZ, { d: 1.75, lado: -0.2, fov: 40 }) });
sfx(T_DE, 'splash', 0.25);
plano({ t: T_POR - 0.06, set: plz, cast: [lola, ...TODOS], ver: verSopa, zoom: 1,
  on(t) { tapados(t); put(lola, LZ.x, LZ.z, 0); lola.setFace('aburrida'); lola.pose(lolaIdle(t)); },
  post(t) { sogaCuelga(); lluve(t, 1); },
  cam: (t, u, kk) => ({ pos: [LZ.x + 1.6, 3.4 + 0.4 * kk, LZ.z + 3.4], look: [LZ.x + 0.1, 0.4, LZ.z - 1.2], fov: 54 }) });
sfx(T_POR, 'hiss', 0.3);

// ================================================ LOLA ESCRIBE UNO ================================================
// 28 · "Entonces escribí uno yo." (con un lápiz gigante, sobre un globo en blanco; las letras aparecen)  "Bien grande." (abierto: es enorme)
const T28 = F[28].start, T_BIEN = ES ? E.palabra(28, 'bien') : exacta(28, ['a'], 0);
const PN = [LZ.x + 0.78, 1.55, LZ.z - 0.05];                     // el comentario de Lola, a su lado (escribe de perfil)
const NADIE_FIN = F[29].start + 0.1;
const escribe = t => C.nadie.userData.escribir(C.nadie.userData.total * clamp((t - T28 - 0.2) / (NADIE_FIN - T28 - 0.2), 0, 1));
const poseEscribe = t => lolaIdle(t, { armR: [-2.25 + 0.12 * sin(t * 13), 0, -0.05 + 0.18 * sin(t * 7)], head: [-0.15, 0, 0], lean: 0.05 });
const lapizPost = () => { posar(lapiz, lola, 'manoR', { sobre: 0.0 }); lapiz.rotation.set(-0.9, lola.root.rotation.y, 0.2); };
plano({ t: T28, set: plz, cast: [lola, ...TODOS], ver: [soga, lapiz, C.nadie],
  on(t) { pueblo(t, 'neutral'); put(lola, LZ.x, LZ.z, 0.55); lola.setFace('picara'); lola.pose(poseEscribe(t)); },
  post(t) { sogaCuelga(); lapizPost(); escribe(t); flota(C.nadie, PN, t, T28 + 0.02, { mueve: 0.2, s: 0.5 }); },
  cam: [{ pos: [LZ.x + 0.4, 1.3, LZ.z + 3.2], look: [LZ.x + 0.35, 1.2, LZ.z], fov: 46 }, { pos: [LZ.x + 0.39, 1.3, LZ.z + 3.0], look: [LZ.x + 0.35, 1.21, LZ.z], fov: 46 }] });
for (let n = 0; n < 5; n++) sfx(T28 + 0.25 + n * 0.22, 'tap', 0.2);
const PNg = [LZ.x - 0.05, 2.15, LZ.z - 1.5];
plano({ t: T_BIEN - 0.05, set: plz, cast: [lola, ...TODOS], ver: [soga, lapiz, C.nadie], zoom: 1,
  on(t) { pueblo(t, 'sorprendida', j => mirarArriba(t, j, 0.6)); put(lola, LZ.x, LZ.z, 0.55); lola.setFace('picara'); lola.pose(poseEscribe(t)); },
  post(t, u) { sogaCuelga(); lapizPost(); escribe(t); flota(C.nadie, [lerp(PN[0], PNg[0], sm(u, 0, 0.5)), lerp(PN[1], PNg[1], sm(u, 0, 0.5)), lerp(PN[2], PNg[2], sm(u, 0, 0.5))], t, -1, { mueve: 0.2, s: lerp(0.5, 0.9, sm(u, 0, 0.5)) }); },
  cam: [{ pos: [LZ.x + 0.6, 1.5, LZ.z + 3.4], look: [LZ.x - 0.05, 1.6, LZ.z - 1.4], fov: 52 }, { pos: [LZ.x + 0.55, 1.5, LZ.z + 3.2], look: [LZ.x - 0.05, 1.62, LZ.z - 1.4], fov: 52 }] });
sfx(T_BIEN, 'whoosh', 0.3);
// 29 · "'Que nadie obedezca más.'"  (el globo enorme, terminado; abajo Lola con el lápiz al hombro)
plano({ t: F[29].start, set: plz, cast: [lola, ...TODOS], ver: [soga, lapiz, C.nadie],
  on(t) { pueblo(t, 'sorprendida', j => mirarArriba(t, j, 0.6)); put(lola, LZ.x, LZ.z, 0.3); lola.setFace('picara'); lola.pose(lolaIdle(t, { armR: [-2.9, 0, -0.35], head: [-0.15, -0.2, 0] })); },
  post(t) { sogaCuelga(); lapizPost(); escribe(t); flota(C.nadie, PNg, t, -1, { mueve: 0.3, s: 0.9 }); },
  cam: [{ pos: [LZ.x - 0.4, 0.95, LZ.z + 2.4], look: [LZ.x - 0.05, 1.75, LZ.z - 1.4], fov: 50 }, { pos: [LZ.x - 0.38, 0.95, LZ.z + 2.25], look: [LZ.x - 0.05, 1.77, LZ.z - 1.4], fov: 50 }] });
sfx(F[29].start + 0.05, 'pop', 0.3);
// 30 · "Y lo fijaron."  (cae la chinche y se clava; el de "que salten" se va)
const T_CLAVA = F[30].start + 0.35 * (F[30].end - F[30].start);
plano({ t: F[30].start, set: plz, cast: [...TODOS], ver: [C.nadie, C.salten],
  on(t) { pueblo(t, 'sorprendida', j => mirarArriba(t, j, 0.6)); },
  post(t) { C.nadie.userData.escribir(999); flota(C.nadie, PNg, t, -1, { mueve: 0.2, s: 0.9 }); clavar(C.nadie, t, T_CLAVA);
    flota(C.salten, [PNg[0] + 1.3, PNg[1] + 0.9, PNg[2] - 1.0], t, -1, { t1: T_CLAVA + 0.05 }); },
  cam: [{ pos: [PNg[0] + 0.4, PNg[1] - 0.6, PNg[2] + 3.9], look: [PNg[0] - 0.1, PNg[1] - 0.5, PNg[2]], fov: 46 }, { pos: [PNg[0] + 0.37, PNg[1] - 0.58, PNg[2] + 3.65], look: [PNg[0] - 0.1, PNg[1] - 0.49, PNg[2]], fov: 46 }], zoom: 1 });
sfx(T_CLAVA, 'thud', 0.55); sfx(T_CLAVA + 0.02, 'clang', 0.3);

// ================================================ EL PUEBLO CONGELADO ================================================
// 31 · "Y obedecieron." (cada uno en lo suyo… y se congelan de golpe)  "Qué problema." (Lola, A CÁMARA, incómoda)
const T_CONG = F[31].start + 0.35;
const ACT = j => [t => ANIM.talk(t, j), t => ANIM.wave(t, j), t => ANIM.dance(t, j), t => ANIM.talk(t, j + 2), t => ({ ...ANIM.cheer(t, j), y: 0 }), t => ANIM.wave(t, j + 1),
  t => ({ ...ANIM.idle(t), armR: [-1.8 + 0.4 * sin(t * 8), 0, -0.3] }), t => ({ ...ANIM.step(cart, t * 0.8), head: [0.03, 0.4, 0] }), t => ANIM.talk(t, 5)][j];
const CARAS = ['hablando', 'risa', 'risa', 'hablando', 'risa', 'feliz', 'feliz', 'feliz', 'hablando'];
/** Cada uno en lo suyo hasta T_CONG; después, congelado en ese cuadro exacto (solo parpadean). ojos: hacia Lola (0..1). */
const congela = (t, ojos = 0) => TODOS.forEach((c, j) => { const p = posDe(j), tt = Math.min(t, T_CONG + 0.02 * j); put(c, p.x, p.z, hacia(p, LZ) + 0.6 * sin(j * 2.1));
  c.setFace(t < T_CONG ? (Math.floor(t * 6 + j) % 2 ? CARAS[j] : 'feliz') : CARAS[j] === 'hablando' ? 'sorprendida' : CARAS[j]);
  c.pose({ ...ACT(j)(tt), eyes: [-0.7 * ojos * Math.sign(sin(j * 2.1)), 0], snap: true }); });
plano({ t: F[31].start, set: plz, cast: [lola, ...TODOS], ver: [soga, C.nadie],
  on(t) { congela(t); put(lola, LZ.x, LZ.z, 0.2); lola.setFace(t > T_CONG + 0.1 ? 'sorprendida' : 'feliz'); lola.pose(lolaIdle(t, { head: [0.03, 0.3, 0] })); },
  post(t) { sogaCuelga(); flota(C.nadie, PNg, t, -1, { s: 0.9, mueve: t < T_CONG ? 1 : 0 }); C.nadie.userData.pin.visible = true; },
  cam: [{ pos: [LZ.x - 1.6, 1.45, LZ.z + 3.0], look: [LZ.x + 0.3, 1.0, LZ.z - 1.6], fov: 50 }, { pos: [LZ.x - 1.5, 1.45, LZ.z + 2.85], look: [LZ.x + 0.3, 1.0, LZ.z - 1.6], fov: 50 }] });
sfx(T_CONG, 'clang', 0.45); sfx(T_CONG + 0.02, 'boom', 0.2);
const T_QUE31 = ES ? exacta(31, ['que'], 0) : E.palabra(31, 'big');
plano({ t: T_QUE31 - 0.05, set: plz, cast: [lola, ...TODOS], ver: [soga],
  on(t) { congela(t); put(lola, LZ.x, LZ.z, 0); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { ...ANIM.shrug(), head: [0.06, 0.05, 0.12] })); }, post: sogaCuelga,
  cam: cara(LZ, { d: 1.72, lado: 0.2 }) });
// 32 · "Ahora nadie hace nada." (Lola camina entre los congelados)  "Nada de nada." (le toca la nariz al cartero: nada)
const T_NADA = ES ? exacta(32, ['nada'], 1) : E.palabra(32, 'nothing');
const CRT = posDe(7);
const CY = hacia(CRT, LZ) + 0.6 * sin(7 * 2.1), CF = { x: sin(CY), z: cos(CY) }, CS = { x: cos(CY), z: -sin(CY) };   // frente y costado del cartero (congelado)
const CSg = CS.z > 0 ? 1 : -1;                                                                                      // el costado que da a la cámara
const LW = { x: CRT.x + CSg * CS.x * 0.55 + CF.x * 0.18, z: CRT.z + CSg * CS.z * 0.55 + CF.z * 0.18 };
plano({ t: F[32].start, set: plz, cast: [lola, ...TODOS], ver: [C.nadie],
  on(t, u) { congela(t); const w = ANIM.walkStop(lola, t, F[32].start - 0.4, 1.3, { vel: 1.0 }); const yaw = hacia({ x: LW.x + 1.1, z: LW.z + 0.6 }, LW);
    put(lola, LW.x + 1.1 + sin(yaw) * (w.dist - w.total), LW.z + 0.6 + cos(yaw) * (w.dist - w.total), yaw); lola.setFace('neutral');
    lola.pose(w.done ? { ...lolaIdle(t), ...ANIM.brake(t, F[32].start - 0.4 + w.T) } : { ...w.pose, head: [0.04, 0.4 * sin(t * 2), 0] }); },
  post(t) { flota(C.nadie, PNg, t, -1, { s: 0.9, mueve: 0 }); C.nadie.userData.pin.visible = true; },
  cam: [{ pos: [LZ.x - 0.6, 2.3, LZ.z + 2.2], look: [LZ.x - 1.0, 0.8, LZ.z - 1.6], fov: 52 }, { pos: [LZ.x - 0.55, 2.2, LZ.z + 2.05], look: [LZ.x - 1.0, 0.8, LZ.z - 1.6], fov: 52 }] });
for (let n = 0; n < 3; n++) sfx(F[32].start + 0.1 + n * 0.35, 'step', 0.22);
const LWy = hacia(LW, CRT);
plano({ t: T_NADA - 0.05, set: plz, cast: [lola, cart], ver: [],
  on(t, u) { congela(t); put(lola, LW.x, LW.z, LWy); lola.setFace('picara'); const p = bell(u, 0.15, 0.6);
    lola.pose(lolaIdle(t, { armR: [-1.45 - 0.1 * p, 0, 0.05], lean: 0.05 * p })); },
  cam: (() => { const P = d => [CRT.x + CF.x * d + CSg * CS.x * 0.3, 1.15, CRT.z + CF.z * d + CSg * CS.z * 0.3], L = [CRT.x + CSg * CS.x * 0.28, 0.98, CRT.z + CSg * CS.z * 0.28];
    return [{ pos: P(2.0), look: L, fov: 44 }, { pos: P(1.85), look: [L[0], L[1] + 0.005, L[2]], fov: 44 }]; })() });
sfx(T_NADA + 0.2, 'tap', 0.35);
// 33 · "Me miran." (los congelados mueven SOLO los ojos hacia ella)  "Esperan." (A CÁMARA, incómoda; silencio)
const T_ESP = ES ? E.palabra(33, 'esperan') : exacta(33, ['they'], 1);
plano({ t: F[33].start, set: plz, cast: [lola, ...TODOS], ver: [soga],
  on(t, u) { congela(t, sm(u, 0.1, 0.4)); put(lola, LZ.x, LZ.z, PI + 0.3); lola.setFace('neutral'); lola.pose(lolaIdle(t)); }, post: sogaCuelga,
  cam: [{ pos: [LZ.x + 0.9, 1.3, LZ.z + 1.2], look: [LZ.x - 0.2, 1.0, LZ.z - 2.2], fov: 48 }, { pos: [LZ.x + 0.85, 1.3, LZ.z + 1.05], look: [LZ.x - 0.2, 1.0, LZ.z - 2.2], fov: 48 }] });
plano({ t: T_ESP - 0.05, set: plz, cast: [lola, ...TODOS], ver: [soga],
  on(t, u) { congela(t, 1); put(lola, LZ.x, LZ.z, 0); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [0.05, 0.3 * sin(u * 3), 0.05], eyes: [0.6 * sin(u * 3), 0] })); }, post: sogaCuelga,
  cam: cara(LZ, { d: 1.75, lado: -0.15 }) });

// ================================================ EL REMATE ================================================
// 34 · "Hasta que llegó uno nuevo." (un globo baja sobre Lola)  "Cortito." (de cerca: HUSS)
const T34 = F[34].start, T_CORT = ES ? E.palabra(34, 'cortito') : exacta(34, ['a'], 1);
const PH = [LZ.x + 0.05, 2.3, LZ.z - 0.3];
const bajaH = (t, t0) => [PH[0], PH[1] + 1.2 * (1 - EASE.out(clamp((t - t0) / 0.6, 0, 1))), PH[2]];
plano({ t: T34, set: plz, cast: [lola, ...TODOS], ver: [soga, C.huss],
  on(t, u) { congela(t, 1); const g = sm(u, 0.3, 0.7); put(lola, LZ.x, LZ.z, 0); lola.setFace(g > 0.5 ? 'sorprendida' : 'aburrida'); lola.pose(lolaIdle(t, { head: [-0.5 * g, 0, 0], eyes: [0, 0.7 * g] })); },
  post(t) { sogaCuelga(); C.huss.userData.pin.visible = false; flota(C.huss, bajaH(t, T34), t, T34 + 0.05, { mueve: 0.3, s: 0.9 }); },
  cam: [{ pos: [LZ.x + 0.3, 1.2, LZ.z + 3.0], look: [LZ.x + 0.05, 1.55, LZ.z - 0.3], fov: 50 }, { pos: [LZ.x + 0.28, 1.2, LZ.z + 2.8], look: [LZ.x + 0.05, 1.57, LZ.z - 0.3], fov: 50 }] });
sfx(T34 + 0.05, 'pop', 0.35); sfx(T34 + 0.1, 'whoosh', 0.2);
plano({ t: T_CORT - 0.06, set: plz, cast: [lola], ver: [C.huss], zoom: 1,
  on(t) { put(lola, LZ.x, LZ.z, 0); lola.setFace('sorprendida'); lola.pose(lolaIdle(t, { head: [-0.5, 0, 0], eyes: [0, 0.7] })); },
  post(t) { C.huss.userData.pin.visible = false; flota(C.huss, PH, t, -1, { mueve: 0.4, s: 0.9 }); },
  cam: [{ pos: [PH[0] + 0.15, PH[1] - 0.6, PH[2] + 2.6], look: [PH[0], PH[1] - 0.25, PH[2]], fov: 44 }, { pos: [PH[0] + 0.13, PH[1] - 0.58, PH[2] + 2.4], look: [PH[0], PH[1] - 0.24, PH[2]], fov: 44 }] });
sfx(T_CORT + 0.05, 'tap', 0.3);
// 35 · "Ese sí." (sonríe, A CÁMARA; cae la chinche sobre el HUSS)  "Ese siempre." (agarra la soga, lista)
const T_SIEMPRE = ES ? exacta(35, ['ese'], 1) : E.palabra(35, 'always');
const T_PIN = F[35].start + 0.3;
plano({ t: F[35].start, set: plz, cast: [lola, ...TODOS], ver: [soga, C.huss],
  on(t) { congela(t, 1); put(lola, LZ.x, LZ.z, 0); lola.setFace('picara'); lola.pose(lolaIdle(t, { head: [0.04, 0, 0.08] })); },
  post(t) { sogaCuelga(); flota(C.huss, PH, t, -1, { mueve: 0.4, s: 0.9 }); clavar(C.huss, t, T_PIN); },
  cam: [{ pos: [LZ.x + 0.15, 1.25, LZ.z + 2.5], look: [LZ.x + 0.05, 1.42, LZ.z], fov: 46 }, { pos: [LZ.x + 0.14, 1.25, LZ.z + 2.32], look: [LZ.x + 0.05, 1.44, LZ.z], fov: 46 }] });
sfx(T_PIN, 'thud', 0.45);
const g36 = GS(36);
const B36 = g36[0] - 0.06, VF = 7;
const phFin = t => -2 * PI * vueltasTrio(t, g36, VF);
const sogaFin = t => sogaEn(lola, phFin(t), Math.max(1 - sm(t, B36 - 0.32, B36 - 0.12), colgar(t, g36)));
plano({ t: T_SIEMPRE - 0.05, set: plz, cast: [lola, ...TODOS], ver: [soga, C.huss],
  on(t) { congela(t, 1); put(lola, LZ.x, LZ.z, 0); lola.setFace('guino'); const g = sm(t, T_SIEMPRE, T_SIEMPRE + 0.3);
    lola.pose(t > B36 - 0.32 ? saltaTrio(t, g36, phFin(t)) : lolaIdle(t, { armL: [-0.42 * g, 0, 0.34 * g], armR: [-0.42 * g, 0, -0.34 * g], crouch: 0.15 * g })); },
  post(t) { sogaFin(t); flota(C.huss, PH, t, -1, { mueve: 0.4, s: 0.9 }); C.huss.userData.pin.visible = true; },
  cam: cara(LZ, { d: 1.75, lado: 0.1, fov: 42 }) });
sfx(T_SIEMPRE + 0.1, 'tap', 0.3);
// 36 · trío final: Lola salta la soga (uno por huss) con el HUSS fijado arriba; el pueblo se descongela de a poco y salta con ella
const DESC = [0, 1, 2, 0, 1, 2, 1, 2, 0];                         // en qué golpe se descongela cada uno
const finPueblo = t => TODOS.forEach((c, j) => { const p = posDe(j), gj = g36[DESC[j]];
  if (t < gj - 0.05) { const tt = T_CONG + 0.02 * j; put(c, p.x, p.z, hacia(p, LZ) + 0.6 * sin(j * 2.1)); c.setFace(CARAS[j] === 'hablando' ? 'sorprendida' : CARAS[j]); c.pose({ ...ACT(j)(tt), eyes: [-0.7 * Math.sign(sin(j * 2.1)), 0], snap: true }); return; }
  const gs = g36.slice(DESC[j]); const s = saltitoHuss(t, gs, { alto: 0.12, sube: 0.13, aplaste: 0.25 });
  put(c, p.x, p.z, hacia(p, LZ)); c.setFace('risa'); c.pose({ ...ANIM.cheer(t, j), y: s.y, crouch: s.crouch, snap: true }); });
const PHf = [LZ.x + 0.05, 2.45, LZ.z - 0.3];
trioHuss(36, { set: plz, cast: [lola, ...TODOS], ver: [soga, C.huss, ...gL] }, [
  cara(LZ, { d: 1.85, lado: 0.15, fov: 44, acerca: 0.1 }),
  [{ pos: [LZ.x - 1.4, 1.2, LZ.z + 2.4], look: [LZ.x + 0.3, 1.1, LZ.z - 1.3], fov: 52 }, { pos: [LZ.x - 1.3, 1.22, LZ.z + 2.25], look: [LZ.x + 0.3, 1.12, LZ.z - 1.3], fov: 52 }],
  cara(LZ, { d: 2.3, lado: -0.5, fov: 48, alto: 1.2, acerca: 0.2 }),
], (t, j) => { finPueblo(t); put(lola, LZ.x, LZ.z, 0); lola.setFace(t > g36[2] + 0.25 ? 'risa' : 'grito'); lola.pose(saltaTrio(t, g36, phFin(t))); },
(t, j) => { sogaFin(t); flota(C.huss, PHf, t, -1, { mueve: 0.3, s: 0.9 }); C.huss.userData.pin.visible = true; globos(t, j, g36); });
g36.forEach(g => sfx(g, 'thud', 0.35));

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
// fideos en la cabeza de Lola: solo desde "de fideos" hasta que escribe su comentario (estado global por tiempo)
{ const rf = window.renderFrame; window.renderFrame = t => { fideoCab.visible = t >= T_DE - 0.07 && t < F[28].start; return rf(t); }; }
