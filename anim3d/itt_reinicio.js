// inthistown — itt_reinicio (11-dic): ULTRACORTO ~9-10 s. "En este pueblo, si dos personas dicen huss al mismo tiempo… el universo se reinicia."
// Calco de estructura del reel Df761AER (elegido por el usuario): plano general → primer plano del concepto → dos personajes que se
// acercan → primer plano del contacto → GLITCH (paneles verticales corridos) → NEGRO → el bucle vuelve a empezar.
// Esta escena dibuja hasta el "¡Jus—" doble; el glitch y el negro se arman DESPUÉS sobre el mp4 final (post.py del episodio), con el
// cuadro congelado del contacto (subtítulo incluido, como en el original). Tiempos: timing.json (cola.py agrega aire/jus/glitch/negro).
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM } from '/lib/blocky.js';
import { plaza, calle, prepararRender, CIELO } from '/lib/pueblo.js';
import { gradientTex } from '/lib/kit.js';
import { crearEpisodio, PI, clamp, lerp, sm, bell, globo, sobre, globoPop, golpe } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const TX = { es: { c1: 'ESTE PUEBLO', c2: 'REINICIO', c3: 'LOLA Y EL PANADERO', kiosco: 'KIOSCO' },
             en: { c1: 'HUSS', c2: 'RESTART', c3: 'LOLA & THE BAKER', kiosco: 'KIOSK' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx, timing } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F;
const sin = Math.sin;
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };
const T4 = timing.aire ?? F[3].start, TJ = timing.jus ?? F[4].start, TG = timing.glitch ?? F[5].start;

// ---- cartel amarillo arriba (DOM: lo toma la captura) ----
const cart = document.createElement('div');
cart.style.cssText = 'position:absolute;left:50%;top:300px;transform-origin:50% 50%;background:#ffdf4f;border:9px solid #141018;border-radius:28px;'
  + 'padding:14px 46px 10px;font:800 92px Montserrat, sans-serif;color:#141018;white-space:nowrap;letter-spacing:1px;line-height:1.12;'
  + 'box-shadow:0 6px 0 rgba(20,16,24,.25);opacity:0;z-index:5';
document.body.appendChild(cart);
const cartel = (texto, u) => {
  if (!texto) { cart.style.opacity = 0; return; }
  if (cart.textContent !== texto) cart.textContent = texto;
  const ancho = cart.offsetWidth, fit = Math.min(1, 940 / ancho);
  const pop = u < 0 ? 0 : u < 0.12 ? 0.6 + 0.4 * Math.sin(PI / 2 * u / 0.12) * 1.06 : 1 + 0.03 * Math.exp(-14 * (u - 0.12)) * Math.cos(30 * (u - 0.12));
  cart.style.opacity = u < 0 ? 0 : 1;
  cart.style.transform = `translate(-50%,-50%) rotate(-3deg) scale(${(fit * pop).toFixed(4)})`;
};

// ---- escenarios ----
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const cal = E.set(calle(scene, { seed: 3 }));
const nocheTex = gradientTex([[0, '#06081c'], [0.6, '#1a1f4f'], [1, '#3b2f6e']]);

// ---- elenco ----
const lola = makeBlocky(LOOKS.lola);
const pana = makeBlocky(LOOKS.panadero);
const vec = [1, 2, 3, 5, 6, 8].map(s => makeBlocky(LOOKS.vecino(s)));
const abu = makeBlocky(LOOKS.abuela);
const carte = makeBlocky(LOOKS.cartero);
const gH = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i === 1 ? 0 : i === 0 ? 1 : -1, alto: 0.3 })));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const vivo = (c, t, kk = 0, extra = {}) => c.pose({ ...ANIM.idle(t, kk), ...extra });

// ================= 1a: plano general del pueblo (ESTE PUEBLO) =================
const T1b = Math.max(0.9, E.palabra(0, 'si', 'if') - 0.04);
const LEJOS = [[vec[3], -3.6, -0.4, 0.5], [abu, 3.2, 0.2, -0.6], [carte, -5.0, -5.6, 1.4], [vec[4], 4.6, -6.0, -1.0], [vec[5], 1.6, 1.6, 0.3], [lola, -1.4, 2.2, 0.2]];
E.plano({ t: 0, set: plz, cast: LEJOS.map(a => a[0]),
  on(t, u) { cartel(TX.c1, u);
    LEJOS.forEach(([c, x, z, yaw], i) => { const pasea = i === 2 || i === 3, d = pasea ? 0.55 * (t + 0.4) : 0;
      put(c, x + d * Math.sin(yaw), z + d * Math.cos(yaw), yaw); c.setFace(i === 5 ? 'picara' : 'feliz');
      c.pose(pasea ? { ...ANIM.walk(t + i, 0.9) } : { ...ANIM.idle(t, i * 1.7) }); }); },
  cam: [{ pos: [3.4, 9.6, 12.4], look: [-0.2, 0.4, -5.5], fov: 52 }, { pos: [2.6, 7.6, 9.6], look: [-0.3, 0.6, -4.2], fov: 50, ease: true }] });

// ================= 1b: vecinos diciendo huss DE A UNO (por turnos) =================
const T2 = F[1].start;
const C1B = [-0.9, 1.55, 6.4];
const FILA = [[vec[0], -0.6, 1.4], [vec[1], 0.3, 0.2], [vec[2], 1.15, -1.0]].map(([c, x, z]) => [c, x, z, Math.atan2(C1B[0] - x, C1B[2] - z)]);
const d1b = T2 - T1b, TURNOS = [0.12, 0.42, 0.72].map(f => T1b + f * d1b);
E.plano({ t: T1b, set: plz, cast: FILA.map(a => a[0]), ver: gH,
  on(t, u) { cartel(null);
    FILA.forEach(([c, x, z, yaw], i) => {
      const t0 = TURNOS[i], habla = t >= t0 - 0.05 && t < t0 + 0.42, espera = t < t0 - 0.05;
      const quien = TURNOS.findIndex((g, j) => t >= g - 0.05 && t < g + 0.42);
      const miraA = quien >= 0 && quien !== i ? FILA[quien][1] : null;
      put(c, x, z, yaw + (miraA !== null ? clamp(Math.sign(miraA - x) * -0.55, -0.6, 0.6) : 0));
      const s = habla ? sin(PI * clamp((t - t0 + 0.05) / 0.3, 0, 1)) : 0;
      c.setFace(habla ? 'grito' : espera ? 'neutral' : 'feliz');
      vivo(c, t, i * 2.1, { y: 0.06 * s, armL: [-0.3 * s, 0, 0.5 * s], armR: [-0.3 * s, 0, -0.5 * s], head: [-0.15 * s, 0, 0] });
      pop(gH[i], c, t, t0, t0 + 0.5, { sube: 0.12 }); }); },
  cam: [{ pos: C1B, look: [0.15, 1.0, 0.1], fov: 38 }, { pos: [C1B[0] + 0.15, C1B[1] - 0.05, C1B[2] - 0.45], look: [0.15, 1.0, 0.1], fov: 38 }] });

// ================= 2: primer plano de Lola, seria; el cielo parpadea (REINICIO) =================
const TR = E.palabra(1, 'reinicia', 'restarts');
const FLICK = [[TR - 0.02, TR + 0.08], [TR + 0.15, TR + 0.2], [TR + 0.27, TR + 0.3]];
const flick = t => FLICK.some(([a, b]) => t >= a && t < b);
const L2 = { x: -1.5, z: 1.4 };
E.plano({ t: T2, set: plz, cast: [lola, vec[3], abu],
  on(t, u) { cartel(TX.c2, u);
    put(lola, L2.x, L2.z, 0.06); lola.setFace(flick(t) ? 'sorprendida' : 'neutral');
    vivo(lola, t, 0.3, { head: [-0.06 + 0.02 * sin(t * 1.3), 0.04 * sin(t * 0.8), 0.02], armL: [0, 0, 0.05], armR: [0, 0, -0.05] });
    put(vec[3], 1.4, -4.2, -0.4); vec[3].setFace('feliz'); vivo(vec[3], t, 2);
    put(abu, -4.2, -2.6, 0.5); abu.setFace('feliz'); vivo(abu, t, 4);
    if (flick(t)) scene.background = nocheTex; else plz.activar(); },
  cam: (t, u, kk) => { const g = flick(t) ? 0.012 * sin(t * 90) : 0;
    return { pos: [L2.x + 0.05 + g, lerp(0.72, 0.74, kk), L2.z + lerp(1.75, 1.5, kk)], look: [L2.x + g, 1.0, L2.z], fov: 36 }; } });

// ================= 3: Lola y el panadero caminan uno hacia el otro (LOLA Y EL PANADERO) =================
const T3 = F[2].start, X0 = 1.75, XF = 0.26, Z3 = 0.15;
E.plano({ t: T3, set: cal, cast: [lola, pana, vec[4]],
  on(t, u) { cartel(TX.c3, u);
    for (const [c, s, vel, kk] of [[lola, -1, 1.15, 0], [pana, 1, 1.05, 1.3]]) {
      const w = ANIM.walkStop(c, t, T3 - 0.15, X0 - XF, { vel });
      put(c, s * (X0 - w.dist), Z3, -s * PI / 2);
      c.setFace(w.done ? 'neutral' : c === lola ? 'picara' : 'feliz');
      c.pose(w.done ? { ...ANIM.idle(t, kk), ...ANIM.brake(t, T3 - 0.15 + w.T) } : { ...w.pose }); }
    put(vec[4], -4.6, -2.4, 0.3); vec[4].setFace('feliz'); vivo(vec[4], t, 5); },
  cam: [{ pos: [0.1, 0.8, 6.6], look: [0, 0.62, Z3], fov: 40 }, { pos: [0.03, 0.78, 5.6], look: [0, 0.62, Z3], fov: 40, ease: true }] });

// ================= 4: primer plano de las dos caras enfrentadas, toman aire… ¡Jus— (los dos a la vez) =================
const XL = -0.27, XP = 0.27;
const aire = t => sm(t, T4 + 0.25, TJ - 0.12);                      // 0..1 inhalan
const suelta = t => t >= TJ ? Math.min(1, (t - TJ) / 0.05) : 0;      // el grito
E.plano({ t: T4, set: cal, cast: [lola, pana],
  on(t, u) { cartel(null);
    const a = aire(t) * (1 - suelta(t)), g = suelta(t);
    put(lola, XL, Z3, PI / 2 - 0.5, 0.13 + 0.03 * a + 0.015 * g);     // pies fuera de cuadro: sube para emparejar las caras
    lola.setFace(g ? 'grito' : a > 0.25 ? 'sorprendida' : 'neutral');
    lola.pose({ ...ANIM.idle(t, 0.5), head: [-0.1 - 0.1 * a + 0.05 * g, 0, 0], torso: [-0.1 * a + 0.08 * g, 0, 0],
      armL: [0.12 * a, 0, 0.06 + 0.1 * a], armR: [0.12 * a, 0, -0.06 - 0.1 * a], squash: 1 + 0.03 * a });
    put(pana, XP, Z3, -PI / 2 + 0.5);
    pana.setFace(g ? 'grito' : a > 0.25 ? 'sorprendida' : 'neutral');
    pana.pose({ ...ANIM.idle(t, 2.2), crouch: 0.35, head: [0.14 - 0.1 * a + 0.06 * g, 0, 0], torso: [0.06 - 0.1 * a + 0.08 * g, 0, 0],
      armL: [0.12 * a, 0, 0.06 + 0.1 * a], armR: [0.12 * a, 0, -0.06 - 0.1 * a], squash: 1 + 0.03 * a }); },
  golpes: [[TJ, 0.02]],
  cam: (t, u, kk) => ({ pos: [-0.03, lerp(1.1, 1.12, kk), Z3 + lerp(2.75, 2.4, sm(kk, 0, 1))], look: [-0.03, 1.1, Z3], fov: 30 }) });

// ---- sonidos ----
sfx(0.02, 'whoosh', 0.35);
TURNOS.forEach(g => sfx(g, 'pop', 0.4));
sfx(TR - 0.02, 'clang', 0.5);
sfx(T3 - 0.02, 'whoosh', 0.3);
sfx(T4, 'whoosh', 0.25);
sfx(TJ, 'riser_to', 0.5);
window.DEBUG_T = { T1b, T2, T3, T4, TJ, TG, TR };
E.iniciar();
