// Ayudantes de episodio para "inthistown" (un plano por frase, cortes secos, varios escenarios en la misma página).
// Nació con itt_pan (9-dic-2026). Lo usa cada episodio junto con lib/blocky.js y lib/pueblo.js.
//
//   const k = await setup(EP, { fov: 38 });                 // lib/scene.js: voz, tiempos, sfx
//   const E = crearEpisodio(k);                              // saca las luces de setup (cada escenario trae las suyas)
//   const cuarto = E.set(casaLola(k.scene, { noche: true })) // registrar cada escenario
//   const mesa = E.prop(grupo)                               // registrar cada grupo de utilería (se ve solo en los planos que lo piden)
//   E.plano({ t: F[3].start, set: cuarto, cast: [lola], ver: [mesa],
//             on(t, u, k) { ...poner y posar personajes... },       // u = segundos desde el corte (puede ser < 0 en el pre-rodaje), k = 0..1
//             cam: [{ pos, look, fov }, { pos, look, fov }] });      // la cámara viaja de la primera a la segunda durante el plano
//   E.iniciar();
//
// Qué resuelve:
//  - CORTES SECOS SIN LATIGAZO: al entrar a un plano se hace snap() de su elenco y se "pre-ruedan" 0,4 s con la función del plano
//    (sin dibujar): en el primer cuadro los resortes ya están asentados y coletas/mochila ya vienen moviéndose.
//  - DETERMINISMO: el tiempo se redondea a la grilla de 30 cuadros/s y cada plano se recorre siempre desde su primer cuadro, así
//    un cuadro suelto (stills) es idéntico al mismo cuadro del video.
//  - Un escenario visible por plano (con su cielo, niebla y luces), elenco y utilería visibles solo donde se piden.
//  - La cámara nunca queda quieta: viaje lineal de punta a punta + vaivén mínimo; `golpe` para sacudones.
import * as THREE from 'three';
import { rbox, toy, EASE, V4, rcyl, LOOK4 } from '/lib/blocky.js';
import { Reflector } from 'three/addons/objects/Reflector.js';     // charcos con reflejo (itt_lluvia)

export const PI = Math.PI;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const sm = (t, a, b) => EASE.inOut((t - a) / (b - a));
export const lin = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
/** Campana 0..1..0 entre a y b. */
export const bell = (t, a, b) => { const u = (t - a) / (b - a); return u <= 0 || u >= 1 ? 0 : Math.sin(PI * u) ** 2; };
/** Sacudón amortiguado después de t0 (para la cámara o un objeto). */
export const golpe = (t, t0, amp = 0.04, f = 48, d = 9) => t < t0 ? 0 : amp * Math.exp(-d * (t - t0)) * Math.sin(f * (t - t0));
/** Giro (rotation.y) para que un personaje parado en `de` mire hacia `a`. */
export const hacia = (de, a) => Math.atan2(a.x - de.x, a.z - de.z);

// ---------------------------------------------------------------------------------------------------
export function crearEpisodio(k, { fps = 30, pre = 0.4 } = {}) {
  const { scene, camera, renderer, timing } = k;
  // setup() agrega su propia luz (ambiente + sol): los escenarios de pueblo.js traen las suyas, así que se sacan.
  for (const o of [...scene.children]) if (o.isLight || (o.isObject3D && o.type === 'Object3D' && !o.children.length)) scene.remove(o);
  const sets = [], props = [], elenco = new Set(), planos = [];
  const F = timing.frases;
  /** Palabras de la frase i (con sus tiempos). */
  const palabras = i => timing.words.filter(w => w.start >= F[i].start - 0.02 && w.start < F[i].end - 0.02);
  const api = {
    F, palabras, planos, alejar: 1,
    /** Momento en que se dice, dentro de la frase i, la primera palabra que empieza con alguno de `inicios` (sin tildes). */
    palabra(i, ...inicios) { const n = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
      const w = palabras(i).find(w => inicios.some(p => n(w.text).startsWith(n(p)))); if (!w) console.warn('palabra(): no encontré', inicios, 'en la frase', i); return w ? w.start : (F[i].start + F[i].end) / 2; },
    set(s) { sets.push(s); s.group.visible = false; return s; },
    prop(g, padre = scene) { if (!g.parent) padre.add(g); props.push(g); g.visible = false; return g; },
    actor(c) { elenco.add(c); if (!c.root.parent) scene.add(c.root); c.root.visible = false; return c; },
    /** def: { t (inicio), set, cast: [personajes], ver: [props], on(t, u, k, d), cam: [a, b] | (t, u, k) => ({pos, look, fov, roll}), foco: Vector3, pre } */
    plano(def) { planos.push(def); for (const c of def.cast || []) api.actor(c); return def; },
    iniciar() {
      planos.sort((a, b) => a.t - b.t);
      planos.forEach((p, i) => { p.t1 = i + 1 < planos.length ? planos[i + 1].t : timing.duration; p.i0 = Math.ceil(p.t * fps - 1e-6); });
      window.CORTES = planos.slice(1).map(p => p.t);
      window.PLANOS = planos.map(p => [+p.t.toFixed(3), +p.t1.toFixed(3)]); window.DEBUG = { planos: window.PLANOS };
      let actual = null, ultimo = null;
      const pa = V(0, 0, 0), la = V(0, 0, 0), pb = V(0, 0, 0), lb = V(0, 0, 0);
      // post(t, u, k, d): después de update() de los personajes (para lo que sigue a las manos ya posadas: sogas, objetos en la mano)
      const paso = (p, t) => { const d = p.t1 - p.t, u = t - p.t, kk = clamp(u / d, 0, 1); if (p.on) p.on(t, u, kk, d); for (const c of p.cast || []) c.update(t); if (p.post) p.post(t, u, kk, d); };
      const camara = (p, t) => {
        const d = p.t1 - p.t, u = t - p.t, kk = clamp(u / d, 0, 1); let c = p.cam, fov = 38, roll = 0;
        if (typeof c === 'function') { c = c(t, u, kk, d); pa.set(...c.pos); la.set(...c.look); fov = c.fov ?? 38; roll = c.roll || 0; }
        else { const [a, b] = c, e = b.ease ? EASE.out(kk) : kk; pa.set(...a.pos).lerp(pb.set(...b.pos), e); la.set(...a.look).lerp(lb.set(...b.look), e); fov = lerp(a.fov ?? 38, b.fov ?? a.fov ?? 38, e); roll = lerp(a.roll || 0, b.roll || 0, e); }
        const z = p.zoom ?? api.alejar; if (z !== 1) pa.sub(la).multiplyScalar(z).add(la);                 // alejar/acercar todo el plano sin tocar los números
        const dist = pa.distanceTo(la), s = 0.004 * dist;                    // vaivén mínimo: ni un cuadro igual al anterior
        const sh = p.golpes ? p.golpes.reduce((a, g) => a + golpe(t, g[0], g[1] ?? 0.035), 0) : 0;
        camera.position.set(pa.x + s * Math.sin(t * 1.9 + 1), pa.y + s * 0.7 * Math.sin(t * 1.5) + sh, pa.z);
        if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
        la.y += sh * 0.6; camera.lookAt(la); camera.rotation.z += roll + 0.004 * Math.sin(t * 1.1); camera.updateMatrixWorld();
        return la;
      };
      const entrar = p => {
        for (const s of sets) s.group.visible = s === p.set; p.set.activar();
        for (const g of props) g.visible = !!(p.ver && p.ver.includes(g));
        for (const c of elenco) { c.root.visible = !!(p.cast && p.cast.includes(c)); }
        for (const c of p.cast || []) c.snap();
        if (p.entrar) p.entrar();
        actual = p;
      };
      window.renderFrame = t => {
        const i = Math.max(0, Math.round(t * fps)), q = i / fps;
        let p = planos[0]; for (const x of planos) if (x.i0 <= i) p = x;
        const mira = camara(p, q);                                     // la cámara primero: on() puede usarla (carteles de frente a cámara)
        if (p !== actual || ultimo === null || i !== ultimo + 1) {
          entrar(p);
          const n = Math.round((p.pre ?? pre) * fps);
          for (let j = p.i0 - n; j < i; j++) paso(p, j / fps);
        }
        paso(p, q); ultimo = i;
        if (p.camPost) camara(p, q);                                    // cámara que sigue a algo ya posado (p. ej. un objeto en la mano)
        p.set.update(q);
        p.set.follow(p.foco ? (typeof p.foco === 'function' ? p.foco(q) : p.foco) : V(mira.x, 0, mira.z));
        if (k.tags) k.tags.update(q);
        if (api.alDibujar) api.alDibujar(q);                            // opcional (latigazos): retoque final de cámara/pantalla
        renderer.render(scene, camera);
      };
      window.renderFrame(0); window.ready = true;
    },
  };
  return api;
}

// ---------------------------------------------------------------------------------------------------
// ZOOM-PUNCH SOBRE EL HUSS (FORMULA_PRIMEROS_4S.md, 13-dic-2026). ADITIVO. Envuelve la cámara de un plano (array [a, b] o función)
// y devuelve una función de cámara: desde t0 el encuadre se cierra +18 % en 4 cuadros (ease-out), queda 6 cuadros y vuelve a +8 %
// en 6 cuadros (se queda en +8 % hasta el corte); temblor lateral de ±1,5 % del ancho durante 6 cuadros. Como es la cámara del plano
// (no un retoque al final), los globos/carteles que se ubican con la cámara ya la ven cerrada.
//   cam: conPunch(enc(LC, YL, {...}), g3[0])            // en el plano del 1.er huss (t0 = el golpe del huss)
export function conPunch(cam, t0, { zoom = 0.18, sube = 4 / 30, queda = 6 / 30, baja = 6 / 30, resto = 0.08, temblor = 0.015, dTemblor = 6 / 30, aspect = 9 / 16, ancla = [0, 0] } = {}) {
  // ancla = punto de la pantalla que queda fijo al cerrar (-1..1; [0, 0.7] = arriba: no se van de cuadro la cara ni el globo HUSS!)
  const base = typeof cam === 'function' ? cam : (t, u, kk) => { const [a, b] = cam, e = b.ease ? EASE.out(kk) : kk;
    return { pos: a.pos.map((v, j) => lerp(v, b.pos[j], e)), look: a.look.map((v, j) => lerp(v, b.look[j], e)), fov: lerp(a.fov ?? 38, b.fov ?? a.fov ?? 38, e), roll: lerp(a.roll || 0, b.roll || 0, e) }; };
  return (t, u, kk, d) => {
    const c = base(t, u, kk, d), s = t - t0; if (s < 0) return c;
    const z = s < sube ? zoom * EASE.out(s / sube) : s < sube + queda ? zoom : lerp(zoom, resto, clamp((s - sube - queda) / baja, 0, 1));
    const th = Math.tan((c.fov ?? 38) * PI / 360), fov = 2 * Math.atan(th / (1 + z)) * 180 / PI;
    let { pos, look } = c;
    if (ancla[0] || ancla[1]) {                                       // re-centrar en c = ancla·(1 − 1/k) (pantalla vieja) para que el ancla no se mueva
      const q = 1 - 1 / (1 + z), P = V(...pos), L = V(...look), fw = L.clone().sub(P), dist = fw.length(); fw.normalize();
      const r = new THREE.Vector3().crossVectors(fw, V(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(r, fw);
      fw.addScaledVector(r, ancla[0] * q * th * aspect).addScaledVector(up, ancla[1] * q * th).normalize(); look = P.clone().addScaledVector(fw, dist).toArray();
    }
    if (temblor && s < dTemblor) {
      const P = V(...pos), L = V(...look), fw = L.clone().sub(P), dist = fw.length(); fw.normalize();
      const r = new THREE.Vector3().crossVectors(fw, V(0, 1, 0)).normalize(), w = 2 * dist * Math.tan(fov * PI / 360) * aspect;
      const o = temblor * w * Math.sin(s * 95) * (1 - s / dTemblor); P.addScaledVector(r, o); L.addScaledVector(r, o); pos = P.toArray(); look = L.toArray();
    }
    return { ...c, pos, look, fov };
  };
}

// ---------------------------------------------------------------------------------------------------
// LATIGAZOS (whip-pan) y ZOOM-PUNCH entre planos (itt_sahur, 13-dic-2026). ADITIVO: si el episodio no lo llama, nada cambia.
//   latigazos(E, k, [
//     { t: corte, dir: 'der' | 'izq' | 'arriba' | 'abajo', ang: 0.55, sale: 0.1, entra: 0.14, roll: 0 },   // latigazo
//     { t: corte, punch: 0.16, dura: 0.24 },                                                               // zoom-punch
//   ], { blur: 44, sfx: true });          // llamar ANTES de E.iniciar(); usa E.alDibujar
// - Latigazo: los últimos `sale` s del plano que termina la cámara gira acelerando hacia `dir` y el plano nuevo arranca girado
//   desde el lado opuesto y frena en `entra` s (el barrido sigue en la misma dirección a través del corte). Desenfoque de
//   movimiento direccional (filtro SVG sobre el canvas: sale en la captura, no toca los subtítulos que se queman después) que
//   pica en el corte. `roll` suma inclinación proporcional al giro. Con sfx: whoosh 0,12 s antes del corte.
// - Zoom-punch: el plano nuevo arranca con el fov cerrado (`punch` = cuánto: 0,16 = 16 %) y se abre en `dura` s.
// - `t` = el inicio exacto del plano nuevo (el mismo número que su `t:`). Usar tiempos de corte reales (no a mitad de plano).
export function latigazos(E, k, lista, { blur = 44, sfx = true } = {}) {
  const { camera, renderer } = k;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
  const fl = document.createElementNS(NS, 'filter'); fl.setAttribute('id', 'itt-latigazo'); fl.setAttribute('color-interpolation-filters', 'sRGB');
  fl.setAttribute('x', '-5%'); fl.setAttribute('y', '-5%'); fl.setAttribute('width', '110%'); fl.setAttribute('height', '110%');
  const gb = document.createElementNS(NS, 'feGaussianBlur'); gb.setAttribute('edgeMode', 'duplicate'); gb.setAttribute('stdDeviation', '0 0');
  fl.appendChild(gb); svg.appendChild(fl); document.body.appendChild(svg);
  const cv = renderer.domElement;
  const L = lista.map(o => ({ ang: 0.55, sale: 0.1, entra: 0.14, roll: 0, dura: 0.24, ...o })).sort((a, b) => a.t - b.t);
  if (sfx && k.sfx) L.forEach(o => { if (o.dir) k.sfx(o.t - 0.12, 'whoosh', 0.5); });
  const EJE = { der: ['y', -1], izq: ['y', 1], arriba: ['x', 1], abajo: ['x', -1] };
  E.alDibujar = q => {
    let rx = 0, ry = 0, rz = 0, bx = 0, by = 0, fz = 1;
    for (const o of L) {
      if (o.dir) {
        const [eje, sg] = EJE[o.dir] || EJE.der; let off = 0, v = 0;
        if (q >= o.t - o.sale && q < o.t) { const s = (q - (o.t - o.sale)) / o.sale; off = o.ang * s * s; v = s; }
        else if (q >= o.t && q < o.t + o.entra) { const s = (q - o.t) / o.entra; off = -o.ang * (1 - s) * (1 - s); v = 1 - s; }
        if (!v && !off) continue;
        if (eje === 'y') { ry += sg * off; bx = Math.max(bx, blur * v); } else { rx += sg * off; by = Math.max(by, blur * v); }
        rz += o.roll * off / o.ang;
      } else if (o.punch && q >= o.t && q < o.t + o.dura) { const s = (q - o.t) / o.dura; fz *= 1 - o.punch * (1 - s) * (1 - s); }
    }
    if (rx || ry || rz) { camera.rotateY(ry); camera.rotateX(rx); camera.rotateZ(rz); camera.updateMatrixWorld(); }
    if (fz !== 1) { camera.fov *= fz; camera.updateProjectionMatrix(); }
    const b = bx > 0.3 || by > 0.3;
    gb.setAttribute('stdDeviation', `${bx.toFixed(1)} ${by.toFixed(1)}`);
    cv.style.filter = b ? 'url(#itt-latigazo)' : 'none';
  };
  return L;
}

// ---------------------------------------------------------------------------------------------------
// AMASAR (lo de Lola en itt_pan; sirve de molde para "lo suyo" de otros episodios: una acción rítmica con golpes en cada "huss")

/** Presión 0..1 de un amasado rítmico (f empujones por segundo). */
export const ritmo = (t, f = 2.2, fase = 0) => { const s = Math.sin((t * f + fase) * 2 * PI); return s > 0 ? s ** 0.7 : 0.25 * s; };
/** Presión con golpes en momentos exactos (los "huss"): antes de cada uno levanta (negativo), en el golpe 1 y después afloja. */
export function golpes(t, ts, { sube = 0.2, cae = 5.5 } = {}) {
  let p = 0;
  for (const g of ts) { if (t < g) { const u = (t - (g - sube)) / sube; if (u > 0) p = Math.min(p, -0.7 * Math.sin(PI * 0.5 * u)); } else p = Math.max(p, Math.exp(-cae * (t - g))); }
  for (const g of ts) if (t >= g && t < g + 0.07) p = Math.max(p, (t - g) / 0.07 > 0.5 ? 1 : 0.6);
  return p;
}
/** Dónde va la masa para un personaje: altura de la mesa y distancia hacia adelante, según sus medidas (a0 = ángulo de los brazos). */
export function puesto(c, a0 = 0.95) {
  const D = c.dims, S = D.leg + D.tor - D.armW * 0.5, L = D.arm - D.armW * 0.5;
  return { yMano: S - L * Math.cos(a0), z: L * Math.sin(a0) + D.dep * 0.1, a0, hombro: S, brazo: L };
}
/** Pose de amasar para una presión p (-0,7..1). Brazos rectos hacia adelante-abajo; el empuje sale de inclinar y aplastar el cuerpo. */
export function poseAmasar(c, p, t, { a0 = 0.95, fuerza = 1, k = 0, mira = 0.3 } = {}) {
  const q = Math.max(0, p), up = Math.max(0, -p), f = fuerza;
  const alt = 0.07 * Math.sin(t * 9 + k);                                   // las manos se alternan apenas
  return {
    armL: [-a0 - 0.5 * up * f + 0.12 * q + alt, 0, -0.12 + 0.1 * up], armR: [-a0 - 0.5 * up * f + 0.12 * q - alt, 0, 0.12 - 0.1 * up],
    lean: 0.1 + 0.2 * q * f - 0.12 * up * f, crouch: 0.3 * q * f - 0.1 * up, y: 0.03 * up * f,
    torso: [0, 0.05 * Math.sin(t * 4.4 + k) * (0.4 + q), 0], hips: [0, 0, 0.03 * Math.sin(t * 4.4 + k)],
    head: [mira + 0.12 * q - 0.2 * up, 0.05 * Math.sin(t * 2.1 + k), 0.04 * Math.sin(t * 3.3 + k)],
  };
}

/** Variante de poseAmasar para el estilo v4 (brazos de un módulo entero): abre los brazos desde el hombro
 *  (`abre` rad, hacia afuera) para que no tapen la masa ni el pecho, y los baja un poco (`baja`). */
export function poseAmasarAbierto(c, p, t, { abre = 0.32, baja = 0.12, ...o } = {}) {
  const r = poseAmasar(c, p, t, o);
  r.armL = [r.armL[0] + baja, r.armL[1], r.armL[2] - abre];
  r.armR = [r.armR[0] + baja, r.armR[1], r.armR[2] + abre];
  return r;
}

/** Bollo de masa que se aplasta: m.aplastar(p). */
export function masa(s = 1, color = 0xf6e3bf) {
  const g = new THREE.Group(), b = rbox(0.3 * s, 0.15 * s, 0.24 * s, color, { y: 0.075 * s, r: 0.07 * s }); g.add(b);
  const b2 = rbox(0.16 * s, 0.08 * s, 0.14 * s, color, { x: 0.05 * s, y: 0.15 * s, z: 0.02 * s, r: 0.038 * s }); g.add(b2);
  g.aplastar = p => { const q = clamp(p, -0.3, 1), sy = 1 - 0.42 * q, sx = 1 / Math.sqrt(Math.max(sy, 0.4)); g.scale.set(sx, sy, sx); };
  return g;
}
/** Mesa simple: tabla + 4 patas (+ mancha de harina). El origen queda en el piso, en el centro. */
export function mesa({ w = 0.9, d = 0.5, h = 0.42, color = 0xb9783f, patas = 0xfff3df, harina = true } = {}) {
  const g = new THREE.Group();
  g.add(rbox(w, 0.05, d, color, { y: h - 0.025, r: 0.015 }));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(rbox(0.05, h - 0.05, 0.05, patas, { x: sx * (w / 2 - 0.05), y: (h - 0.05) / 2, z: sz * (d / 2 - 0.05), r: 0.012 }));
  if (harina) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.006, 20), toy(0xffffff)); m.position.y = h + 0.003; m.scale.set(1.25, 1, 0.8); m.receiveShadow = true; g.add(m); }
  g.userData.h = h;
  return g;
}
/** Un puesto de amasar completo para un personaje: mesa a su altura + masa. Devuelve { grupo, masa, a0 }. Se ubica con colocar(x, z, yaw). */
export function puestoAmasar(c, { a0 = 0.95, w = 0.8, d = 0.46, color = 0xb9783f, escala = null } = {}) {
  const P = puesto(c, a0), s = escala ?? c.dims.torW / 0.42, m = masa(s), h = P.yMano - 0.12 * s;
  const g = new THREE.Group(), tb = mesa({ w: w * s, d: d * s, h }); g.add(tb); m.position.set(0, h, 0); g.add(m);
  // la masa queda en el origen del grupo; el personaje se para a P.z hacia atrás
  return { grupo: g, masa: m, a0, dz: P.z, h,
    colocar(x, z, yaw = 0) { g.position.set(x + Math.sin(yaw) * P.z, 0, z + Math.cos(yaw) * P.z); g.rotation.y = yaw; return this; } };
}

// ---------------------------------------------------------------------------------------------------
/** Nubecitas (harina, polvo): se registran antes de arrancar y son función pura del tiempo.
 *  const H = nubes(scene, 60); H.puf(t0, [x, y, z], { n, r, sube, dur, hasta }); en cada cuadro: H.update(t). */
export function nubes(scene, max = 80, color = 0xffffff) {
  const pool = [], lista = [];
  for (let i = 0; i < max; i++) { const m = rbox(1, 1, 1, toy(color, { transparent: true, opacity: 0.9 }), { r: 0.36, shadow: false }); m.visible = false; m.frustumCulled = false; scene.add(m); pool.push(m); }
  return {
    puf(t0, pos, { n = 5, r = 0.22, size = 0.09, sube = 0.16, dur = 0.55, hasta = Infinity } = {}) { for (let i = 0; i < n; i++) lista.push({ t0, pos, i, n, r, size: size * (0.7 + 0.6 * ((i * 7) % 5) / 4), sube, dur, hasta, a: i / n * PI * 2 + lista.length }); },
    update(t) {
      let j = 0;
      for (const p of lista) { const u = (t - p.t0) / p.dur; if (u <= 0 || u >= 1 || t >= p.hasta || j >= max) continue;
        const m = pool[j++], e = EASE.out(u); m.visible = true;
        m.position.set(p.pos[0] + Math.cos(p.a) * p.r * e, p.pos[1] + p.sube * e * (0.5 + 0.5 * Math.sin(p.a * 3)) + 0.02, p.pos[2] + Math.sin(p.a) * p.r * e * 0.8);
        m.scale.setScalar(Math.max(0.001, p.size * (0.5 + 1.3 * e))); m.rotation.set(u * 2 + p.a, u * 3, p.a); m.material.opacity = 0.9 * (1 - u) ** 1.2; }
      for (; j < max; j++) pool[j].visible = false;
    },
  };
}

/** Texto suelto en el mundo (siempre de frente a la cámara si se llama mirar(camera)): para "huss", "?", "!" o "zzz". */
export function textoMundo(texto, { color = '#ffffff', borde = '#1e1428', alto = 0.3 } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.font = '800 150px Montserrat, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = borde; g.strokeText(texto, 256, 132); g.fillStyle = color; g.fillText(texto, 256, 132);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(alto * 2, alto), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.renderOrder = 5;
  return m;
}

/** Ángulo de brazos y distancia para amasar sobre algo que ya tiene altura fija (una mesa del escenario): yMano = altura de las manos. */
export function puestoEn(c, yMano) {
  const D = c.dims, S = D.leg + D.tor - D.armW * 0.5, L = D.arm - D.armW * 0.5, a0 = Math.acos(clamp((S - yMano) / L, -1, 1));
  return { a0, z: L * Math.sin(a0) + D.dep * 0.1, yMano };
}

// ---------------------------------------------------------------------------------------------------
// SALTAR LA SOGA (nació con itt_celular, 9-dic-2026). La soga es una curva que gira alrededor del eje que une los dos
// mangos; abajo se aplasta contra el piso (nunca lo atraviesa), arriba pasa por encima de la cabeza (y de las coletas),
// el medio de la soga se atrasa un poco respecto de los mangos (curva viva) y deja una estela cuando va rápido.
//   const s = sogaDe(lola);  E.prop(s.grupo);
//   on(t)   { const f = faseRitmo(t, 2.2); lola.pose(poseSaltar(lola, f, t)); }      // fase f: 0 = soga arriba, 0,5 = abajo (en el aire)
//   post(t) { s.girar(f); }                                                          // después del update: lee las manos ya posadas
// Fase con golpes en momentos exactos (los "huss"): faseGolpes(t, [t1, t2, t3], 2.4) -> la soga pasa por el piso en cada t.

/** Fase continua (vueltas) a f vueltas por segundo. */
export const faseRitmo = (t, f = 2.2, c = 0) => t * f + c;
/** Fase que pasa por el piso (x,5) exactamente en cada golpe; antes y después sigue a f vueltas por segundo. */
export function faseGolpes(t, gs, f = 2.4, base = 0) {
  const n = gs.length; if (!n) return t * f;
  if (t <= gs[0]) return base + 0.5 - (gs[0] - t) * f;
  if (t >= gs[n - 1]) return base + 0.5 + (n - 1) + (t - gs[n - 1]) * f;
  let j = 0; while (j < n - 2 && t >= gs[j + 1]) j++;
  return base + 0.5 + j + (t - gs[j]) / (gs[j + 1] - gs[j]);
}
const fr = x => x - Math.floor(x);
/** 0..1: cuánto está en el aire (pico cuando la soga pasa por debajo, fase x,5). */
export const aire = (f, ancho = 0.25) => { const u = fr(f) - 0.5; return Math.abs(u) >= ancho ? 0 : Math.cos(PI * 0.5 * u / ancho); };
/** Pose de saltar la soga para la fase f: muñecas que giran con la soga, salto con pico cuando pasa abajo, se aplasta al caer y
 *  al tomar impulso, piernas apenas recogidas en el aire. o: { h (alto del salto), k (desfase de la vida), brazos: [x, z], fuerza }. */
export function poseSaltar(c, f, t, { h = 0.13, k = 0, brazos = [-0.38, 0.5], fuerza = 1 } = {}) {
  const th = fr(f) * 2 * PI, a = aire(f), u = fr(f);
  const apl = u > 0.75 || u < 0.25 ? Math.cos(2 * PI * u) ** 2 : 0;          // en el piso: se aplasta al caer y al tomar impulso
  const wx = 0.13 * fuerza * Math.sin(th), wz = 0.07 * fuerza * Math.cos(th);
  return {
    armL: [brazos[0] + wx, 0, brazos[1] + wz], armR: [brazos[0] + wx, 0, -brazos[1] - wz],
    y: h * fuerza * a, squash: 1 + 0.06 * a - 0.05 * apl, crouch: 0.3 * apl * Math.min(1, fuerza),
    legL: [0.22 * a, 0, 0.03], legR: [0.26 * a, 0, -0.03],
    head: [0.08 - 0.06 * a + 0.03 * Math.sin(t * 1.7 + k), 0.05 * Math.sin(t * 0.9 + k), 0.03 * Math.sin(t * 1.3 + k)],
    torso: [0.04 * apl, 0.03 * Math.sin(t * 1.1 + k), 0], hips: [0, 0, 0.02 * Math.sin(t * 2.2 + k)], lean: 0.04,
  };
}

/** Celular: cuerpo oscuro + pantalla que brilla (o dibujada: dibujo(ctx, 256, 512); redibujar con cel.redibujar(fn)). */
export function celular({ color = 0x2b2f3a, pantalla = 0x9fd8ff, k = 1.4, dibujo = null, s = 1 } = {}) {
  const g = new THREE.Group();
  g.add(rbox(0.075 * s, 0.14 * s, 0.014 * s, color, { r: 0.01 * s, shadow: false }));
  let mat;
  if (dibujo) { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); dibujo(x, 256, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; mat = new THREE.MeshBasicMaterial({ map: t }); g.userData.tex = t; g.userData.ctx = x; }
  else mat = toy(pantalla, { emissive: pantalla, emissiveIntensity: k });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.064 * s, 0.124 * s), mat); sc.position.z = 0.0075 * s; g.add(sc); g.userData.pantalla = sc;
  g.redibujar = fn => { if (!g.userData.ctx) return; fn(g.userData.ctx, 256, 512); g.userData.tex.needsUpdate = true; };
  return g;
}
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion();
/** Pone el celular en la mano `lado` de c con la pantalla mirando a los ojos de c (o a `mira`). Llamar en post(). */
export function enManoCel(cel, c, lado = 'R', { mira = null, adelante = 0.03, sube = 0.03 } = {}) {
  c.hand(lado, _v); c.parts['arm' + lado].getWorldQuaternion(_q); _w.set(0, -1, 0).applyQuaternion(_q);
  cel.position.copy(_v).addScaledVector(_w, adelante); cel.position.y += sube;
  if (mira) cel.lookAt(mira); else { c.parts.head.localToWorld(_w.set(0, c.dims.hH * 0.5, c.dims.hD * 0.5)); cel.lookAt(_w); }
}

/** Soga con dos mangos en las manos de c. s.girar(f, { vel, manos: [a, b] (otras dos puntas, p. ej. dos chicos), top, side }). */
export function sogaDe(c, { color = 0xff5a7a, mango = 0xffd23a, rad = 0.013, n = 44, estela = 2, piso = 0, lag = 0.32 } = {}) {
  const grupo = new THREE.Group(), mat = toy(color, { roughness: 0.5 });
  const mk = op => { const m = new THREE.Mesh(new THREE.BufferGeometry(), op < 1 ? toy(color, { transparent: true, opacity: op, depthWrite: false }) : mat); m.castShadow = op >= 1; m.frustumCulled = false; grupo.add(m); return m; };
  const cuerdas = [mk(1)]; for (let i = 0; i < estela; i++) cuerdas.push(mk(0.34 - i * 0.13));
  const mangos = ['L', 'R'].map(() => { const h = new THREE.Group(); h.add(rbox(0.05, 0.13, 0.05, mango, { y: -0.035, r: 0.02 })); h.add(rbox(0.056, 0.03, 0.056, 0xffffff, { y: -0.105, r: 0.01, shadow: false })); grupo.add(h); return h; });
  const pts = Array.from({ length: n + 1 }, () => new THREE.Vector3()), curva = new THREE.CatmullRomCurve3(pts);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), ex = new THREE.Vector3(), up = new THREE.Vector3(), fw = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Quaternion(), tmp = new THREE.Vector3(), adel = new THREE.Vector3();
  const punta = (who, lado) => { who.hand(lado, tmp); who.parts['arm' + lado].getWorldQuaternion(q); d.set(0, -1, 0).applyQuaternion(q); return { p: tmp.clone().addScaledVector(d, 0.11), dir: d.clone(), base: tmp.clone() }; };
  function curvaEn(th, mesh, { top, side }) {
    ex.copy(B).sub(A); const W = ex.length(); ex.normalize(); C.copy(A).add(B).multiplyScalar(0.5);
    up.set(0, 1, 0).addScaledVector(ex, -ex.y).normalize(); fw.copy(up).cross(ex);
    if (fw.dot(adel) < 0) fw.negate();
    const bot = C.y - piso + 0.03;
    for (let i = 0; i <= n; i++) {
      const s = i / n, uu = 2 * s - 1, au = Math.abs(uu), a = th - lag * Math.sin(PI * s), ca = Math.cos(a);
      const R = (side + (top - side) * Math.max(0, ca) ** 1.4 + (bot - side) * Math.max(0, -ca) ** 1.4) * Math.pow(Math.max(0, 1 - au ** 2.6), 1 / 2.6);
      d.copy(up).multiplyScalar(ca).addScaledVector(fw, Math.sin(a));
      pts[i].copy(A).lerp(B, s).addScaledVector(ex, Math.sign(uu) * Math.min(0.08, 0.06 * W) * Math.sin(PI * au)).addScaledVector(d, R);
      if (pts[i].y < piso + rad) pts[i].y = piso + rad;
    }
    if (mesh.geometry) mesh.geometry.dispose();
    mesh.geometry = new THREE.TubeGeometry(curva, n * 2, rad, 6, false);
  }
  return { grupo, mangos,
    /** Gira la soga a la fase f (vueltas: 0 = arriba, 0,5 = abajo). manos: [quién, quién] para una soga larga entre dos personajes
     *  (cada uno con la mano 'R' y 'L'), o [Vector3, Vector3] fijos. adelante: Vector3 hacia donde gira primero (por defecto, el frente de c). */
    girar(f, { vel = 2.2, manos = null, top = null, side = 0.6, adelante = null } = {}) {
      let pa, pb;
      if (manos && manos[0].isVector3) { A.copy(manos[0]); B.copy(manos[1]); mangos.forEach(m => m.visible = false); }
      else { pa = manos ? punta(manos[0], 'R') : punta(c, 'L'); pb = manos ? punta(manos[1], 'L') : punta(c, 'R'); A.copy(pa.p); B.copy(pb.p);
        [[mangos[0], pa], [mangos[1], pb]].forEach(([m, P]) => { m.visible = true; m.position.copy(P.base); m.quaternion.setFromUnitVectors(_w.set(0, -1, 0), P.dir); }); }
      if (adelante) adel.copy(adelante); else adel.set(Math.sin(c.root.rotation.y), 0, Math.cos(c.root.rotation.y));
      const cabeza = c ? c.root.position.y + c.dims.leg + c.dims.tor + c.dims.hH * 1.6 + (c.parts.hips.parent.position.y || 0) : 0;
      const TOP = top ?? Math.max(0.7, cabeza - (A.y + B.y) / 2 + 0.1);
      const th = fr(f) * 2 * PI;
      curvaEn(th, cuerdas[0], { top: TOP, side });
      for (let i = 1; i < cuerdas.length; i++) { const atras = 0.22 * i * clamp((vel - 1.8) / 1.4, 0, 1); cuerdas[i].visible = atras > 0.02; if (cuerdas[i].visible) curvaEn(th - atras, cuerdas[i], { top: TOP, side }); }
      return th;
    } };
}

// ---------------------------------------------------------------------------------------------------
// PERROS, CORREAS Y PALOMAS (nacieron con itt_perro, 9-dic-2026). Mismo lenguaje que los personajes: bloques lisos con el
// borde apenas redondeado, patas de UN bloque que giran desde la cadera, cara mínima (ojos negros con brillo).
//   const p = perro({ s: 1.2, color: 0xc98a52, orejas: 'caidas' });  E.prop(p.g);
//   on(t)  { p.g.position.set(x, 0, z); p.g.rotation.y = giro; p.anim(t, { walk: dist / p.stride(), wag: 1 }); }
//   const co = correaDe(0xe63946); E.prop(co.grupo);  post() { co.tensar(lola.hand('R'), p.collar(), 0.12); }
//   const tito = paloma({ s: 1.35, tito: true });  tito.anim(t, { vuela: 1 });  posar(tito, lola, 'manoR') (en post)

const _p1 = new THREE.Vector3(), _p2 = new THREE.Vector3();
/** Perro de bloques. o: { s (escala; 1 = mediano, ~0,45 m a la cabeza), largo (1; salchicha 1,7), pata (1; salchicha 0,5), ancho,
 *  color, panza, hocico, manchas (color o null), orejas: 'caidas' | 'paradas' | 'pompon', cola: 'larga' | 'corta' | 'pompon',
 *  caniche (pompones en cabeza, orejas, patas y cola), collar (color), mono (color del moño o null), k (desfase de la vida) }.
 *  p.anim(t, { walk (fase en ciclos) | null, swing, sit (0..1), wag (0..1), mira: [arriba, costado], tilt, ladra (0..1), salto (m) }).
 *  p.collar(out) = punto del collar (para la correa). p.lomo(out) = arriba del lomo (para que se suba una paloma). */
export function perro({ s = 1, largo = 1, pata = 1, ancho = 1, color = 0xc98a52, panza = null, hocico = null, manchas = null, orejas = 'caidas', cola = 'larga',
  caniche = false, collar = 0xe63946, mono = null, k = 0 } = {}) {
  const g = new THREE.Group(), todo = new THREE.Group(); g.add(todo);
  const legH = 0.17 * s * pata, bw = 0.2 * s * ancho * (caniche ? 0.85 : 1), bh = 0.17 * s * (caniche ? 0.9 : 1), bd = 0.38 * s * largo;
  const c2 = new THREE.Color(color), osc = c2.clone().multiplyScalar(0.72).getHex(), cla = c2.clone().lerp(new THREE.Color(0xffffff), 0.35).getHex();
  const pom = caniche ? c2.clone().lerp(new THREE.Color(0xffffff), 0.2).getHex() : cla;
  const cuerpo = new THREE.Group(); cuerpo.position.y = legH + bh / 2; todo.add(cuerpo);
  cuerpo.add(rbox(bw, bh, bd, color, { r: 0.05 * s }));
  if (panza) cuerpo.add(rbox(bw * 0.8, 0.02 * s, bd * 0.7, panza, { y: -bh / 2 - 0.004, r: 0.008, shadow: false }));
  if (manchas) { cuerpo.add(rbox(bw * 1.02, bh * 0.55, bd * 0.3, manchas, { y: bh * 0.12, z: -bd * 0.18, r: 0.03 * s, shadow: false })); cuerpo.add(rbox(bw * 0.5, bh * 0.35, bd * 0.18, manchas, { x: bw * 0.27, y: bh * 0.3, z: bd * 0.22, r: 0.02 * s, shadow: false })); }
  if (caniche) { cuerpo.add(rbox(bw * 1.35, bh * 1.45, bd * 0.48, pom, { z: bd * 0.24, y: bh * 0.12, r: 0.09 * s })); cuerpo.add(rbox(bw * 1.15, bh * 1.15, bd * 0.24, pom, { z: -bd * 0.42, y: 0.01 * s, r: 0.07 * s })); }
  const patas = [];
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const pv = new THREE.Group(); pv.position.set(sx * (bw / 2 - 0.035 * s), legH, sz * (bd / 2 - 0.055 * s)); todo.add(pv);
    pv.add(rbox(0.066 * s, legH + 0.03 * s, 0.07 * s, color, { y: -legH / 2 + 0.015 * s, r: 0.022 * s }));
    pv.add(rbox(0.076 * s, 0.035 * s, 0.09 * s, caniche ? pom : (manchas && sz < 0 ? manchas : osc), { y: -legH + 0.017 * s, z: 0.01 * s, r: 0.016 * s }));
    if (caniche) pv.add(rbox(0.1 * s, 0.075 * s, 0.1 * s, pom, { y: -legH + 0.07 * s, r: 0.045 * s }));
    patas.push(pv);
  }
  // cabeza (cuelga del cuerpo: se inclina con él)
  const hd = new THREE.Group(); hd.position.set(0, bh * 0.32, bd / 2 - 0.02 * s); cuerpo.add(hd);
  hd.add(rbox(0.19 * s, 0.17 * s, 0.18 * s, color, { y: 0.1 * s, z: 0.04 * s, r: 0.05 * s }));
  hd.add(rbox(0.12 * s, 0.085 * s, 0.1 * s, hocico ?? (caniche ? color : cla), { y: 0.06 * s, z: 0.16 * s, r: 0.03 * s }));
  hd.add(rbox(0.05 * s, 0.04 * s, 0.03 * s, 0x1c1a20, { y: 0.095 * s, z: 0.21 * s, r: 0.014 * s, shadow: false }));
  const jaw = new THREE.Group(); jaw.position.set(0, 0.025 * s, 0.11 * s); hd.add(jaw);
  jaw.add(rbox(0.1 * s, 0.03 * s, 0.1 * s, hocico ?? (caniche ? color : cla), { z: 0.04 * s, r: 0.012 * s })); jaw.add(rbox(0.06 * s, 0.012 * s, 0.07 * s, 0xff6f8a, { y: 0.018 * s, z: 0.045 * s, r: 0.005 * s, shadow: false }));
  const abiertos = [], cerrados = [];
  for (const sx of [-1, 1]) { abiertos.push(hd.add(rbox(0.032 * s, 0.042 * s, 0.012 * s, 0x1c1a20, { x: sx * 0.05 * s, y: 0.135 * s, z: 0.131 * s, r: 0.012 * s, shadow: false })).children.at(-1));
    abiertos.push(hd.add(rbox(0.012 * s, 0.012 * s, 0.006 * s, 0xffffff, { x: sx * 0.05 * s + 0.007 * s, y: 0.147 * s, z: 0.139 * s, r: 0.004 * s, shadow: false })).children.at(-1));
    const e = rbox(0.034 * s, 0.006 * s, 0.014 * s, 0x1c1a20, { x: sx * 0.05 * s, y: 0.135 * s, z: 0.133 * s, shadow: false }); e.visible = false; hd.add(e); cerrados.push(e); }
  const ors = [];
  for (const sx of [-1, 1]) { const o = new THREE.Group(); hd.add(o);
    if (orejas === 'paradas') { o.position.set(sx * 0.06 * s, 0.18 * s, 0.01 * s); o.add(rbox(0.065 * s, 0.11 * s, 0.035 * s, color, { y: 0.05 * s, r: 0.015 * s })); o.add(rbox(0.035 * s, 0.07 * s, 0.01 * s, 0xf2a3a8, { y: 0.045 * s, z: 0.018 * s, r: 0.005 * s, shadow: false })); o.rotation.z = -sx * 0.18; }
    else { o.position.set(sx * 0.105 * s, 0.17 * s, 0.02 * s); o.add(rbox(0.045 * s, 0.15 * s, 0.1 * s, orejas === 'pompon' ? pom : (manchas || osc), { y: -0.06 * s, r: (orejas === 'pompon' ? 0.04 : 0.018) * s }));
      if (orejas === 'pompon') o.add(rbox(0.075 * s, 0.12 * s, 0.11 * s, pom, { y: -0.1 * s, r: 0.045 * s })); }
    ors.push([o, sx]); }
  if (caniche) hd.add(rbox(0.17 * s, 0.13 * s, 0.16 * s, pom, { y: 0.21 * s, z: 0.03 * s, r: 0.06 * s }));
  // collar con chapita
  hd.add(rbox(0.205 * s, 0.035 * s, 0.13 * s, collar, { y: 0.02 * s, z: -0.005 * s, r: 0.012 * s }));
  hd.add(rbox(0.035 * s, 0.035 * s, 0.01 * s, 0xffc145, { y: -0.005 * s, z: 0.07 * s, r: 0.012 * s, rz: PI / 4, shadow: false }));
  if (mono) { const m = new THREE.Group(); m.position.set(caniche ? 0.06 * s : 0, caniche ? 0.29 * s : 0.2 * s, caniche ? 0.04 * s : -0.02 * s); hd.add(m);
    for (const sx of [-1, 1]) m.add(rbox(0.06 * s, 0.05 * s, 0.025 * s, mono, { x: sx * 0.035 * s, rz: sx * 0.35, r: 0.012 * s })); m.add(rbox(0.025 * s, 0.03 * s, 0.03 * s, mono, { r: 0.01 * s })); }
  // cola
  const tl = new THREE.Group(); tl.position.set(0, bh * 0.3, -bd / 2 + 0.01 * s); cuerpo.add(tl);
  const tlL = cola === 'corta' ? 0.07 : 0.17; tl.add(rbox(0.04 * s, 0.04 * s, tlL * s, color, { z: -tlL * s / 2, r: 0.016 * s }));
  if (cola === 'pompon' || caniche) tl.add(rbox(0.1 * s, 0.1 * s, 0.1 * s, pom, { z: -tlL * s, r: 0.045 * s }));
  const z0 = bd / 2 - 0.055 * s;
  const api = { g, cuerpo, hd, jaw, cola: tl, patas, dims: { legH, bw, bh, bd, s },
    stride: (swing = 0.5) => 4 * legH * Math.sin(swing),
    anim(t, { walk = null, swing = 0.5, sit = 0, wag = 0.4, mira = [0, 0], tilt = 0, ladra = 0, salto = 0, parpadeo = true } = {}) {
      const ph = walk === null ? 0 : walk * 2 * PI, a = walk === null ? 0 : swing * Math.sin(ph);
      const br = 0.015 * Math.sin(t * 3.1 + k), p = 0.38 * sit;
      cuerpo.rotation.x = -p; cuerpo.position.y = legH + bh / 2 - 0.035 * s * sit + (walk === null ? 0 : 0.01 * s * Math.abs(Math.cos(ph)));
      cuerpo.scale.set(1 + br * 0.5, 1 + br, 1);
      patas[0].rotation.x = a + p; patas[3].rotation.x = a - 1.15 * sit; patas[1].rotation.x = -a + p; patas[2].rotation.x = -a - 1.15 * sit;
      const dy = z0 * Math.sin(p);
      for (const [i, pv] of patas.entries()) { const fr = i < 2; pv.position.y = legH + (fr ? dy : -dy) - 0.035 * s * sit; pv.position.z = fr ? z0 - 0.02 * s * sit : -z0 + 0.05 * s * sit; }
      todo.position.y = salto;
      hd.rotation.set(-mira[0] + p + 0.04 * Math.sin(t * 1.7 + k) + (walk === null ? 0 : 0.05 * Math.sin(ph * 2)) - 0.12 * ladra * Math.max(0, Math.sin(t * 19 + k)), mira[1] + 0.12 * Math.sin(t * 0.8 + k), tilt);
      jaw.rotation.x = 0.55 * ladra * Math.max(0, Math.sin(t * 19 + k)) + 0.05 * Math.max(0, Math.sin(t * 2.3 + k));
      tl.rotation.set(-0.75 + 0.1 * Math.sin(t * 2 + k) - 0.3 * sit, wag * 0.75 * Math.sin(t * 17 + k), 0);
      for (const [o, sx] of ors) if (orejas !== 'paradas') o.rotation.z = sx * (0.08 + 0.1 * Math.sin(t * 3 + k) * (walk === null ? 0.4 : 1) + Math.min(0.5, 1.5 * salto / s));
      const blink = parpadeo && (((t * 0.37 + k * 0.13) % 1) + 1) % 1 < 0.035; for (const e of cerrados) e.visible = blink; for (const e of abiertos) e.visible = !blink;
    },
    collar: (out = new THREE.Vector3()) => hd.localToWorld(out.set(0, 0.02 * s, -0.04 * s)),
    lomo: (out = new THREE.Vector3()) => cuerpo.localToWorld(out.set(0, bh / 2 + (caniche ? 0.09 * s : 0), -bd * 0.08)),
    cabeza: (out = new THREE.Vector3()) => hd.localToWorld(out.set(0, caniche ? 0.27 * s : 0.19 * s, 0.03 * s)) };
  g.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
  return api;
}

/** Correa: un tubo que cuelga entre la mano y el collar. co.tensar(a, b, sag) en post(). */
export function correaDe(color = 0xe63946, { rad = 0.009, n = 14 } = {}) {
  const grupo = new THREE.Group(), m = new THREE.Mesh(new THREE.BufferGeometry(), toy(color, { roughness: 0.5 })); m.castShadow = true; m.frustumCulled = false; grupo.add(m);
  const lazo = new THREE.Mesh(new THREE.TorusGeometry(0.035, rad * 1.1, 6, 14), toy(color)); lazo.frustumCulled = false; grupo.add(lazo);
  const mid = new THREE.Vector3();
  return { grupo, tensar(a, b, sag = 0.12) {
    mid.copy(a).add(b).multiplyScalar(0.5); mid.y -= sag * 2;
    const cur = new THREE.QuadraticBezierCurve3(a.clone(), mid.clone(), b.clone());
    if (m.geometry) m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(cur, n, rad, 6, false);
    lazo.position.copy(a); lazo.position.y -= 0.02; lazo.rotation.set(PI / 2, 0, 0); } };
}

/** Paloma de bloques (mejorada de la de itt_celular). o: { s, color, cuello (banda tornasol), ala, tito (ojos grandes con brillo +
 *  bufanda), bufanda (color), k }. q.anim(t, { vuela (0..1: alas abiertas), aleteo (golpes/s), picotea (0..1), mira: [arriba, costado], camina (fase), abre (ángulo fijo de alas) }). */
export function paloma({ s = 1, color = 0x9aa3b5, cuello = 0x6fc3a8, ala = null, tito = false, bufanda = null, k = 0 } = {}) {
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo); const oscura = new THREE.Color(color).multiplyScalar(0.8).getHex(), alaC = ala ?? oscura;
  cuerpo.position.y = 0.04 * s;
  cuerpo.add(rbox(0.13 * s, 0.12 * s, 0.2 * s, color, { y: 0.08 * s, r: 0.05 * s }));
  cuerpo.add(rbox(0.11 * s, 0.06 * s, 0.12 * s, new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.25).getHex(), { y: 0.05 * s, z: 0.04 * s, r: 0.03 * s, shadow: false }));
  const colaG = new THREE.Group(); colaG.position.set(0, 0.08 * s, -0.1 * s); cuerpo.add(colaG);
  colaG.add(rbox(0.1 * s, 0.035 * s, 0.11 * s, oscura, { z: -0.04 * s, r: 0.015 * s, rx: 0.25 })); colaG.add(rbox(0.1 * s, 0.012 * s, 0.03 * s, 0x2a2a33, { z: -0.095 * s, y: 0.012 * s, rx: 0.25, shadow: false }));
  const plegadas = []; for (const sx of [-1, 1]) { const m = rbox(0.026 * s, 0.085 * s, 0.15 * s, alaC, { x: sx * 0.073 * s, y: 0.095 * s, z: -0.02 * s, r: 0.012 * s }); cuerpo.add(m); plegadas.push(m);
    const b = rbox(0.028 * s, 0.012 * s, 0.05 * s, 0x2a2a33, { x: sx * 0.074 * s, y: 0.07 * s, z: -0.05 * s, shadow: false }); cuerpo.add(b); plegadas.push(b); }
  const alas = []; for (const sx of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(sx * 0.06 * s, 0.12 * s, 0); cuerpo.add(pv);
    pv.add(rbox(0.2 * s, 0.022 * s, 0.14 * s, alaC, { x: sx * 0.1 * s, r: 0.01 * s })); pv.add(rbox(0.1 * s, 0.018 * s, 0.11 * s, 0x6f7889, { x: sx * 0.23 * s, z: -0.015 * s, r: 0.008 * s }));
    pv.add(rbox(0.05 * s, 0.024 * s, 0.03 * s, 0x2a2a33, { x: sx * 0.13 * s, z: -0.055 * s, shadow: false })); pv.visible = false; alas.push([pv, sx]); }
  const patas = []; for (const sx of [-1, 1]) { const p = new THREE.Group(); p.position.x = sx * 0.035 * s; g.add(p); patas.push(p);
    p.add(rbox(0.022 * s, 0.05 * s, 0.022 * s, 0xff8a5a, { y: 0.025 * s, shadow: false })); p.add(rbox(0.03 * s, 0.008 * s, 0.05 * s, 0xff8a5a, { y: 0.004 * s, z: 0.012 * s, shadow: false })); }
  const hd = new THREE.Group(); hd.position.set(0, 0.15 * s, 0.085 * s); cuerpo.add(hd);
  hd.add(rbox(0.095 * s, 0.1 * s, 0.095 * s, new THREE.Color(color).multiplyScalar(0.92).getHex(), { y: 0.04 * s, r: 0.035 * s }));
  hd.add(rbox(0.035 * s, 0.026 * s, 0.05 * s, 0xffb347, { y: 0.035 * s, z: 0.065 * s, r: 0.01 * s })); hd.add(rbox(0.03 * s, 0.014 * s, 0.022 * s, 0xf2f2f2, { y: 0.05 * s, z: 0.045 * s, r: 0.006 * s, shadow: false }));
  hd.add(rbox(0.088 * s, 0.04 * s, 0.088 * s, cuello, { y: -0.014 * s, r: 0.02 * s }));
  const ojo = tito ? 0.03 : 0.02;
  for (const sx of [-1, 1]) { if (tito) hd.add(rbox(0.014 * s, 0.04 * s, 0.04 * s, 0xffffff, { x: sx * 0.046 * s, y: 0.058 * s, z: 0.02 * s, r: 0.01 * s, shadow: false }));
    hd.add(rbox(0.016 * s, ojo * s, ojo * s, 0x1c1a20, { x: sx * 0.05 * s, y: 0.058 * s, z: 0.022 * s, r: 0.006 * s, shadow: false }));
    if (tito) hd.add(rbox(0.006 * s, 0.008 * s, 0.008 * s, 0xffffff, { x: sx * 0.059 * s, y: 0.066 * s, z: 0.028 * s, shadow: false })); }
  if (tito || bufanda) { const bc = bufanda ?? 0xffd23a; cuerpo.add(rbox(0.12 * s, 0.035 * s, 0.11 * s, bc, { y: 0.14 * s, z: 0.08 * s, r: 0.015 * s }));
    cuerpo.add(rbox(0.035 * s, 0.07 * s, 0.015 * s, bc, { x: 0.025 * s, y: 0.105 * s, z: 0.135 * s, rz: 0.2, r: 0.006 * s })); }
  const api = { g, cuerpo, hd, alas, cola: colaG,
    anim(t, { vuela = 0, aleteo = 9, picotea = 0, mira = [0, 0], camina = null, abre = null } = {}) {
      const vol = vuela > 0.05;
      for (const m of plegadas) m.visible = !vol; for (const p of patas) { p.scale.y = vol ? 0.6 : 1; p.rotation.x = vol ? -0.9 * vuela : 0; }
      const fl = Math.sin(t * aleteo * 2 * PI + k);
      for (const [pv, sx] of alas) { pv.visible = vol; pv.rotation.z = sx * (abre ?? (0.15 + 0.95 * fl * vuela)); pv.rotation.x = 0.1 * fl * vuela; }
      cuerpo.rotation.x = -0.1 * vuela + 0.04 * fl * vuela; cuerpo.position.y = 0.04 * s + 0.01 * s * fl * vuela;
      const bob = camina === null ? 0.5 + 0.5 * Math.sin(t * 2.3 + k) : 0.5 + 0.5 * Math.sin(camina * 2 * PI * 2);
      hd.position.z = 0.085 * s + (vol ? 0.01 : 0.02 * (bob - 0.5)) * s;
      hd.rotation.set(-mira[0] + 1.1 * picotea * Math.max(0, Math.sin(t * 9 + k)) ** 2, mira[1] + (vol ? 0 : 0.25 * Math.sin(t * 1.3 + k) * (Math.sin(t * 0.7 + k) > 0.3 ? 1 : 0)), 0.15 * Math.sin(t * 0.9 + k) * (vol ? 0 : 1));
      colaG.rotation.x = vol ? -0.2 + 0.2 * fl : 0.05 * Math.sin(t * 3 + k);
      if (camina !== null) { patas[0].position.z = 0.02 * s * Math.sin(camina * 2 * PI); patas[1].position.z = -patas[0].position.z; }
    } };
  g.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
  return api;
}

/** Pone una paloma (o cualquier grupo con .g) sobre un personaje: 'manoR' | 'manoL' (arriba del brazo, en la punta),
 *  'hombroL' | 'hombroR', 'cabeza' (sobre: altura extra, p. ej. el alto de un sombrero). Llamar en post(). giro: suma al giro del personaje. */
export function posar(q, c, donde = 'manoR', { giro = 0, sobre = 0, adelante = 0 } = {}) {
  const D = c.dims, G = q.g || q;
  if (donde === 'cabeza') { c.headTop(_p1); _p1.y += sobre - D.hH * 0.08; }
  else if (donde.startsWith('hombro')) { const sx = donde === 'hombroL' ? 1 : -1; c.parts.torso.localToWorld(_p1.set(sx * D.torW * 0.3, D.tor + 0.005, adelante)); _p1.y += sobre; }
  else { const l = donde === 'manoL' ? 'L' : 'R'; c.hand(l, _p1); c.parts['arm' + l].getWorldQuaternion(_q); _p2.set(0, 0, 1).applyQuaternion(_q);
    if (_p2.y < 0) _p2.negate(); _p1.addScaledVector(_p2, D.armW * 0.5 + sobre); }
  G.position.copy(_p1); G.rotation.set(0, c.root.rotation.y + giro, 0);
}

/** Pose de llamar a la paloma ("huss"): una mano a la boca haciendo bocina, la otra abierta, cabeza arriba. f = fuerza 0..1. */
export function poseLlamar(t, f = 1, { k = 0, mano = 'R' } = {}) {
  const b = f * (0.85 + 0.15 * Math.sin(t * 9 + k)), sg = mano === 'R' ? 1 : -1;
  const boca = [-2.25 * b, 0, sg * 0.62 * b], otra = [-0.35 * b, 0, sg * 0.55 * b];
  return { ...(mano === 'R' ? { armR: boca, armL: otra } : { armL: boca, armR: otra }), head: [-0.22 * b, -sg * 0.12 * b, 0.05 * Math.sin(t * 3 + k)], torso: [-0.06 * b, 0, 0], lean: -0.04 * b, mouth: 'o', y: 0.015 * b * Math.abs(Math.sin(t * 9 + k)) };
}

/** Sombrero suelto (para sacarlo y ponerlo): mismo diseño que el gorro 'sombrero' de blocky, a la medida de la cabeza de c.
 *  Para llevarlo puesto: c.parts.head.add(h); h.position.y = c.dims.hH * 0.93 (ajustar mirando). */
export function sombreroDe(c, color = 0x3a2a55, banda = null) {
  const D = c.dims, h = new THREE.Group(), w = D.hW, hh = D.hH, d = D.hD;
  if (V4) {                                  // estilo v4: redondo como la cabeza cilíndrica (mismas medidas y mismo alto)
    const kz = d / w; h.add(rcyl(0.88 * w, 0.07 * hh, color, { sz: kz, rr: 0.02 * hh, seg: LOOK4.faceta })); h.add(rcyl(0.59 * w, 0.39 * hh, color, { y: 0.02 * hh, sz: kz, rr: 0.03 * hh, seg: LOOK4.faceta }));
    h.add(rcyl(0.605 * w, 0.1 * hh, banda ?? new THREE.Color(color).multiplyScalar(0.7).getHex(), { y: 0.04 * hh, sz: kz, rr: 0.02 * hh, seg: LOOK4.faceta }));
    h.userData.alto = 0.39 * hh; h.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); return h;
  }
  h.add(rbox(1.65 * w, 0.07 * hh, 1.65 * d, color, { y: 0.035 * hh, r: 0.02 }));
  h.add(rbox(1.12 * w, 0.36 * hh, 1.12 * d, color, { y: 0.21 * hh, r: 0.03 }));
  h.add(rbox(1.15 * w, 0.1 * hh, 1.15 * d, banda ?? new THREE.Color(color).multiplyScalar(0.7).getHex(), { y: 0.09 * hh, r: 0.02 }));
  h.userData.alto = 0.39 * hh;
  h.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
  return h;
}

// ---------------------------------------------------------------------------------------------------
// LLUVIA, CHARCOS, SALPICONES, BOTAS, PARAGUAS Y ARCOÍRIS (nacieron con itt_lluvia, 9-dic-2026). Todo es función pura del
// tiempo (un cuadro suelto = el mismo cuadro del video) y liviano: la lluvia y las gotas son UNA malla instanciada cada una.
//   const ll = lluvia(scene);               // en post/camPost: ll.update(t, camera.position, mira, k)  (k = densidad 0..1)
//   const sp = salpicon(scene);             // sp.lanzar(t0, [x, y, z], { n, fuerza, hasta }); sp.chorro(...); cada cuadro: sp.update(t)
//   const ch = charcoDe({ r, reflejo }); E.prop(ch.g); ch.g.position.set(x, 0, z); ch.update(t); ch.onda(t0, x, z) (mundo)
//   botasDe(lola, 0xe63946);  const pa = paraguasDe({ color }); E.prop(pa.g); en post: pa.enMano(c, 'R')
const _fr = x => x - Math.floor(x);
const _hs = (i, k) => _fr(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
const _o = new THREE.Object3D(), _l1 = new THREE.Vector3(), _l2 = new THREE.Vector3(), _UP = new THREE.Vector3(0, 1, 0);

/** Lluvia: rayitas finas que caen inclinadas, ancladas al mundo (no siguen a la cámara: se reacomodan en una caja de `ancho`
 *  alrededor de donde se mira) + anillitos de las gotas al pegar en el piso (piso: altura fija o función (x, z) => y | null). */
export function lluvia(scene, { n = 1400, ancho = 10, alto = 6, largo = 0.26, grueso = 0.006, vel = 8.5, viento = 0.16, color = 0xeef4ff, opacidad = 0.5, anillos = 160 } = {}) {
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(grueso, largo, grueso), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacidad, depthWrite: false, fog: false }), n);
  m.frustumCulled = false; m.renderOrder = 4; m.visible = false; scene.add(m);
  const ringG = new THREE.RingGeometry(0.75, 1, 20); ringG.rotateX(-PI / 2);
  const r = new THREE.InstancedMesh(ringG, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), anillos);
  r.frustumCulled = false; r.renderOrder = 3; r.visible = false; r.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(anillos * 3), 3); scene.add(r);
  return { mesh: m, anillos: r,
    update(t, cam, mira, k = 1, { piso = 0.012, radio = 4 } = {}) {
      const c = _l1.copy(cam).lerp(mira, 0.55), cnt = Math.round(n * clamp(k, 0, 1));
      m.count = cnt; m.visible = cnt > 0; r.visible = cnt > 0;
      if (!cnt) { r.count = 0; return; }
      for (let i = 0; i < cnt; i++) {
        const y = alto - _fr(t * vel / alto + _hs(i, 3)) * alto - 0.25;
        let x = _hs(i, 1) * ancho + viento * y, z = _hs(i, 2) * ancho;
        x += ancho * Math.round((c.x - x) / ancho); z += ancho * Math.round((c.z - z) / ancho);
        const s = Math.hypot(x - cam.x, y - cam.y, z - cam.z) < 0.6 ? 0.0001 : 0.7 + 0.6 * _hs(i, 4);
        _o.position.set(x, y, z); _o.rotation.set(0, 0, -viento * 0.9); _o.scale.set(1, s, 1); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
      const nr = Math.round(anillos * clamp(k, 0, 1)), W = 2 * radio; let j = 0;
      for (let i = 0; i < nr; i++) {
        const P = 0.45 + 0.3 * _hs(i, 7), ph = t / P + _hs(i, 8), u = _fr(ph), cyc = Math.floor(ph);
        let x = _hs(i + cyc * 7.3, 5) * W, z = _hs(i + cyc * 3.1, 6) * W;
        x += W * Math.round((mira.x - x) / W); z += W * Math.round((mira.z - z) / W);
        const y = typeof piso === 'function' ? piso(x, z) : piso; if (y === null || y === undefined) continue;
        const sc = 0.02 + 0.1 * EASE.out(u), b = (1 - u) ** 1.5;
        _o.position.set(x, y, z); _o.rotation.set(0, 0, 0); _o.scale.set(sc, 1, sc); _o.updateMatrix(); r.setMatrixAt(j, _o.matrix); r.instanceColor.setXYZ(j, b, b, b); j++;
      }
      r.count = j; r.instanceMatrix.needsUpdate = true; r.instanceColor.needsUpdate = true;
    } };
}

/** Salpicón: cada lanzar() es una corona de gotas que salen en abanico y caen con gravedad, más un anillo de agua que se abre.
 *  goteo(): gotas que caen de alguien empapado. chorro(): gotas continuas desde un pico (la manguera).
 *  `hasta` = el corte (lo que vuela no pasa al plano siguiente). */
export function salpicon(scene, { max = 480, color = 0xdcefff, coronas = 6 } = {}) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), toy(color, { emissive: 0x9fd0ff, emissiveIntensity: 0.45, roughness: 0.15 }), max);
  m.frustumCulled = false; m.castShadow = false; m.count = 0; m.visible = false; scene.add(m);
  const cor = Array.from({ length: coronas }, () => { const c = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.72, 1, 28, 1, true),
    new THREE.MeshStandardMaterial({ color, emissive: 0x9fd0ff, emissiveIntensity: 0.4, roughness: 0.15, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
    c.visible = false; c.frustumCulled = false; c.renderOrder = 4; scene.add(c); return c; });
  const lista = [], golpes = [];
  return { mesh: m,
    lanzar(t0, pos, { n = 46, fuerza = 1, r = 0.12, dur = 0.9, corona = true, hasta = Infinity, piso = null, alto = 1 } = {}) {
      const k = golpes.length; golpes.push({ t0, pos, fuerza, r, corona, hasta });
      for (let i = 0; i < n; i++) { const q = i + k * 131, a = _hs(q, 5) * PI * 2, h = (0.5 + 1.0 * _hs(q, 6)) * fuerza, v = (1.4 + 2.3 * _hs(q, 7)) * Math.sqrt(fuerza) * alto, rr = r * (0.4 + 0.6 * _hs(q, 9));
        lista.push({ t0: t0 + 0.03 * _hs(q, 8), x: pos[0] + Math.cos(a) * rr, y: pos[1] + 0.02, z: pos[2] + Math.sin(a) * rr, vx: Math.cos(a) * h, vy: v, vz: Math.sin(a) * h,
          s: (0.011 + 0.016 * _hs(q, 10)) * (0.8 + 0.2 * Math.min(fuerza, 2)), dur, hasta, piso: piso ?? pos[1] }); } },
    goteo(t0, t1, centro, medio, { n = 30, hasta = Infinity, piso = 0, s = 0.014 } = {}) {
      for (let i = 0; i < n; i++) { const q = i + lista.length * 7;
        lista.push({ t0: t0 + (t1 - t0) * _hs(q, 20), x: centro[0] + (_hs(q, 21) - 0.5) * 2 * medio[0], y: centro[1] + (_hs(q, 22) - 0.5) * 2 * medio[1], z: centro[2] + (_hs(q, 23) - 0.5) * 2 * medio[2],
          vx: 0, vy: -0.2, vz: 0, s: s * (0.7 + 0.6 * _hs(q, 24)), dur: 1.2, hasta, piso }); } },
    chorro(t0, t1, pos, dir, { rate = 70, vel = 5.5, abre = 0.1, dur = 1.8, hasta = Infinity, piso = 0, s = 0.026 } = {}) {
      const d = new THREE.Vector3(...dir).normalize();
      for (let i = 0, tt = t0; tt < t1; i++, tt = t0 + i / rate) { const a = (_hs(i, 11) - 0.5) * 2 * abre, b = (_hs(i, 12) - 0.5) * 2 * abre, v = vel * (0.9 + 0.2 * _hs(i, 13));
        lista.push({ t0: tt, x: pos[0], y: pos[1], z: pos[2], vx: (d.x + a) * v, vy: (d.y + 0.5 * b) * v, vz: (d.z + b) * v, s: s * (0.8 + 0.4 * _hs(i, 14)), dur, hasta, piso }); } },
    update(t) {
      let j = 0;
      for (const p of lista) { const s = t - p.t0; if (s <= 0 || s >= p.dur || t >= p.hasta || j >= max) continue;
        const y = p.y + p.vy * s - 4.9 * s * s, vy = p.vy - 9.8 * s; if (vy < 0 && y < p.piso) continue;
        _o.position.set(p.x + p.vx * s, y, p.z + p.vz * s); _l2.set(p.vx, vy, p.vz); const sp = _l2.length(); _o.quaternion.setFromUnitVectors(_UP, _l2.multiplyScalar(1 / (sp || 1)));
        const enc = 1 - 0.35 * (s / p.dur); _o.scale.set(p.s * enc, p.s * enc * (1 + 0.45 * sp), p.s * enc); _o.updateMatrix(); m.setMatrixAt(j++, _o.matrix); }
      m.count = j; m.visible = j > 0; m.instanceMatrix.needsUpdate = true;
      let c = 0;
      for (const g of golpes) { const s = t - g.t0, D = 0.42; if (!g.corona || s <= 0 || s >= D || t >= g.hasta || c >= cor.length) continue;
        const cm = cor[c++], e = EASE.out(s / D), h = 0.22 * g.fuerza * Math.sin(PI * Math.min(1, s / D)) ** 0.6, R = g.r + 0.3 * Math.sqrt(g.fuerza) * e;
        cm.visible = true; cm.scale.set(R, Math.max(0.001, h), R); cm.position.set(g.pos[0], g.pos[1] + h / 2, g.pos[2]); cm.material.opacity = 0.7 * (1 - e); }
      for (; c < cor.length; c++) cor[c].visible = false;
    } };
}

const _texCharco = {};
function texCharco(barro) {
  if (_texCharco[barro]) return _texCharco[barro];
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  if (barro) { gr.addColorStop(0, '#a77a52'); gr.addColorStop(1, '#6e4a2e'); } else { gr.addColorStop(0, '#e4ecf6'); gr.addColorStop(0.5, '#b9c8da'); gr.addColorStop(1, '#93a6bd'); }
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.globalAlpha = barro ? 0.35 : 0.55; g.fillStyle = '#ffffff';
  for (const [x, y, w, h, a] of [[90, 70, 70, 12, -0.25], [150, 120, 50, 8, -0.25], [70, 150, 40, 6, -0.25]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.fill(); g.restore(); }
  g.globalAlpha = 1; const v = g.createRadialGradient(128, 128, 70, 128, 128, 130); v.addColorStop(0, 'rgba(40,50,70,0)'); v.addColorStop(1, barro ? 'rgba(60,35,15,.5)' : 'rgba(60,75,100,.45)'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (_texCharco[barro] = t);
}
/** Charco de borde irregular: piso mojado alrededor, superficie que REFLEJA (reflejo: true -> Reflector: lo de arriba se ve dado
 *  vuelta en el agua; usar uno solo por plano, cuesta un render más) o brillo pintado (barato), anillitos de lluvia (ch.llueve 0..1)
 *  y ondas al saltar: ch.onda(t0, x, z, { fuerza }) en coordenadas de mundo. ch.secar(k) lo achica (sale el sol). */
export function charcoDe({ r = 0.8, seed = 1, reflejo = false, color = null, barro = false, llueve = 1, res = 512, alargado = 1.3 } = {}) {
  const g = new THREE.Group();
  const forma = R => { const sh = new THREE.Shape(), N = 48;
    for (let i = 0; i < N; i++) { const a = i / N * PI * 2, rr = R * (1 + 0.13 * Math.sin(a * 3 + seed) + 0.07 * Math.sin(a * 5 + seed * 2.3) + 0.04 * Math.sin(a * 9 + seed * 4.1));
      const x = Math.cos(a) * rr * alargado, y = Math.sin(a) * rr / alargado; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); }
    sh.closePath(); const geo = new THREE.ShapeGeometry(sh, 2), p = geo.attributes.position, uv = geo.attributes.uv, S = R * 1.25 * alargado;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * S) + 0.5, p.getY(i) / (2 * S) + 0.5);
    return geo; };
  const mojado = new THREE.Mesh(forma(r * 1.22), new THREE.MeshBasicMaterial({ color: barro ? 0x3a2414 : 0x2c3644, transparent: true, opacity: barro ? 0.4 : 0.26, depthWrite: false }));
  mojado.rotation.x = -PI / 2; mojado.position.y = 0.006; mojado.renderOrder = 1; mojado.frustumCulled = false; g.add(mojado);
  const sup = reflejo && !barro ? new Reflector(forma(r), { textureWidth: res, textureHeight: res, color: color ?? 0xa9b8c8, clipBias: 0.002 })
    : new THREE.Mesh(forma(r), new THREE.MeshBasicMaterial({ map: texCharco(barro), color: color ?? 0xffffff }));
  sup.rotation.x = -PI / 2; sup.position.y = 0.011; sup.renderOrder = 2; g.add(sup);
  const RN = 14, ringG = new THREE.RingGeometry(0.8, 1, 32); ringG.rotateX(-PI / 2);
  const rings = Array.from({ length: RN }, () => { const mm = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: barro ? 0xe8cfae : 0xffffff, transparent: true, opacity: 0, depthWrite: false })); mm.position.y = 0.017; mm.renderOrder = 3; mm.visible = false; mm.frustumCulled = false; g.add(mm); return mm; });
  const ondas = [];
  const api = { g, sup, r, llueve,
    onda(t0, x, z, { fuerza = 1 } = {}) { ondas.push({ t0, x, z, fuerza }); return api; },
    update(t) {
      let j = 0; g.updateMatrixWorld();
      for (const o of ondas) for (let q = 0; q < 3; q++) { const s = t - o.t0 - q * 0.13, D = 0.95; if (s <= 0 || s >= D || j >= RN) continue;
        const mm = rings[j++], e = EASE.out(s / D); _l1.set(o.x, 0, o.z); g.worldToLocal(_l1);
        const R = 0.08 + r * (0.55 + 0.5 * o.fuerza) * e; mm.visible = true; mm.position.set(_l1.x, 0.017, _l1.z); mm.scale.set(R, 1, R); mm.material.opacity = 0.8 * (1 - e); }
      const nl = Math.round(6 * api.llueve);
      for (let i = 0; i < nl && j < RN; i++) { const P = 0.55 + 0.25 * _hs(i + seed, 14), ph = t / P + _hs(i + seed, 15), u = _fr(ph), cyc = Math.floor(ph);
        const a = _hs(i * 3 + cyc + seed, 16) * PI * 2, rr = Math.sqrt(_hs(i * 5 + cyc + seed, 17)) * r * 0.75, mm = rings[j++], R = 0.03 + 0.15 * EASE.out(u);
        mm.visible = true; mm.position.set(Math.cos(a) * rr * alargado, 0.017, -Math.sin(a) * rr / alargado); mm.scale.set(R, 1, R); mm.material.opacity = 0.6 * (1 - u) ** 1.3; }
      for (; j < RN; j++) rings[j].visible = false;
    },
    secar(k) { const s = Math.max(0.001, k); g.scale.set(s, 1, s); return api; } };
  return api;
}

/** Botas de lluvia (caña alta, puño claro, suela oscura y un brillo de charol) puestas en las piernas de un personaje de blocky. */
export function botasDe(c, color = 0xe63946, { alto = 0.42, puno = null, suela = 0x2a2a33 } = {}) {
  const D = c.dims, w = D.legW, hb = D.leg * alto, pc = puno ?? new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.35).getHex(), out = [];
  for (const k of ['L', 'R']) { const b = new THREE.Group(); c.parts['leg' + k].add(b);
    b.add(rbox(w * 1.1, hb, D.dep * 1.1, color, { y: -D.leg + hb / 2, r: w * 0.12 }));
    b.add(rbox(w * 1.17, hb * 0.17, D.dep * 1.17, pc, { y: -D.leg + hb - hb * 0.07, r: w * 0.07 }));
    b.add(rbox(w * 1.14, D.leg * 0.05, D.dep * 1.2, suela, { y: -D.leg + D.leg * 0.025, z: D.dep * 0.03, r: 0.006 }));
    b.add(rbox(w * 0.13, hb * 0.5, 0.004, 0xffffff, { x: w * 0.27, y: -D.leg + hb * 0.48, z: D.dep * 0.55 + 0.002, r: 0.001, shadow: false }));
    out.push(b); }
  return out;
}
/** Botitas para un perro de perro(): una en cada pata. */
export function botitasDe(p, color = 0xffd23a) {
  const { legH, s } = p.dims;
  for (const pv of p.patas) { pv.add(rbox(0.088 * s, 0.075 * s, 0.1 * s, color, { y: -legH + 0.037 * s, z: 0.008 * s, r: 0.02 * s })); pv.add(rbox(0.095 * s, 0.018 * s, 0.105 * s, 0xffffff, { y: -legH + 0.078 * s, r: 0.006 * s, shadow: false })); }
  p.g.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
}
/** Paraguas de 8 gajos facetados. El origen es el mango (va en la mano). pa.abrir(k) (0 = cerrado), pa.enMano(c, 'R', { inclina: [x, z] }) en post(). */
export function paraguasDe({ color = 0x6a4c93, color2 = null, r = 0.6, alto = 0.86 } = {}) {
  const g = new THREE.Group(), copa = new THREE.Group(), h = r * 0.4; copa.position.y = alto; g.add(copa);
  const m1 = toy(color, { side: THREE.DoubleSide }), m2 = toy(color2 ?? new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.5).getHex(), { side: THREE.DoubleSide });
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 2, 1, true, i * PI / 4, PI / 4), i % 2 ? m2 : m1); m.position.y = h / 2; m.castShadow = true; copa.add(m);
    const a = i * PI / 4; copa.add(rbox(0.035, 0.035, 0.035, 0x3a3f52, { x: Math.sin(a) * r, y: 0.0, z: Math.cos(a) * r, r: 0.012 })); }
  copa.add(rbox(0.04, 0.1, 0.04, 0x3a3f52, { y: h + 0.04, r: 0.015 }));
  g.add(rbox(0.024, alto + h * 0.5, 0.024, 0x3a3f52, { y: (alto + h * 0.5) / 2, r: 0.008 }));
  const mango = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 6, 14, PI), toy(0x7a4a2a)); mango.rotation.z = PI; mango.position.x = 0.05; g.add(mango);
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  const api = { g, copa,
    abrir(k) { const e = clamp(k, 0, 1); copa.scale.set(0.16 + 0.84 * e, 1 + 1.6 * (1 - e), 0.16 + 0.84 * e); return api; },
    enMano(c, lado = 'R', { inclina = [0, 0], baja = 0.02 } = {}) { c.hand(lado, _l1); g.position.copy(_l1); g.position.y -= baja; g.rotation.set(inclina[0], c.root.rotation.y, inclina[1], 'YXZ'); return api; } };
  return api;
}
/** Arcoíris de seis bandas (medio aro de cara a +z). a.mostrar(k) (0 = invisible). */
export function arcoiris({ R = 2.6, ancho = 0.1, opacidad = 0.62 } = {}) {
  const g = new THREE.Group(), cols = [0xff5252, 0xffa31a, 0xffe14d, 0x5fd35a, 0x4da3ff, 0x9b5cff];
  const arcs = cols.map((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R - i * ancho, ancho * 0.56, 6, 72, PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: opacidad, depthWrite: false, fog: false })); m.renderOrder = 2; m.frustumCulled = false; g.add(m); return m; });
  const api = { g, mostrar(k) { const e = clamp(k, 0, 1); arcs.forEach(m => { m.material.opacity = opacidad * e; m.visible = e > 0.001; }); return api; } };
  return api;
}


// ---------------------------------------------------------------------------------------------------
// GLOBOS DE TEXTO, LIBRETAS, TEXTO EN PANTALLA Y PUEBLO GRIS (nacieron con itt_huss, 9-dic-2026)
//   const b = globo('HUSS!');  E.prop(b);   post(t) { sobre(b, vec[0], camera); globoPop(b, t, t0); }
//   const l = libretaDe({ color: 0x3fa7d6 }); E.prop(l.grupo);   on: c.pose({ ...poseLibreta(t, 1) });  post: l.poner(c)
//   const n = hud('0'); E.prop(n);   post(t) { n.texto(String(k)); n.poner(camera, 0, 0.62); }
//   const gris = grisDe(plz);  en entrar(): gris(0.5)  (0 = colores originales; volver a 0 en los planos de colores)

/** Globo de historieta con texto, dibujado en canvas. El origen es la PUNTA de la cola (ponerlo justo arriba de quien habla).
 *  cola: -1 (abajo a la izquierda), 0 (centro), 1 (derecha). alto = alto del globo en metros. */
export function globo(texto, { alto = 0.3, color = '#1e1428', fondo = '#ffffff', borde = '#1e1428', cola = -1, italica = false, font = 'Montserrat', siempre = true } = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const H = 256, px = 116, fnt = `${italica ? 'italic ' : ''}900 ${px}px ${font}, sans-serif`;
  x.font = fnt; const tw = x.measureText(texto).width, W = Math.ceil(Math.max(H * 1.25, tw + 120));
  c.width = W; c.height = H; x.font = fnt;
  const lw = 12, bh = H * 0.74, r = bh * 0.4, x0 = W / 2 + cola * W * 0.22, xt = x0 + cola * 26 - (cola === 0 ? 0 : 0), yt = H - lw;
  const caja = () => { x.beginPath(); x.roundRect(lw, lw, W - 2 * lw, bh - lw * 1.5, r); };
  const pico = () => { x.beginPath(); x.moveTo(x0 - 26, bh - lw * 2); x.lineTo(xt, yt); x.lineTo(x0 + 26, bh - lw * 2); x.closePath(); };
  x.lineJoin = 'round'; x.lineWidth = lw * 2; x.strokeStyle = borde;
  caja(); x.stroke(); pico(); x.stroke();
  x.fillStyle = fondo; caja(); x.fill(); pico(); x.fill();
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, W / 2, (lw + bh - lw * 1.5) / 2 + 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const w = alto * W / H, geo = new THREE.PlaneGeometry(w, alto); geo.translate(-(xt - W / 2) / W * w, alto / 2 - (H - yt) / H * alto, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: !siempre, fog: false }));
  m.renderOrder = 8; m.frustumCulled = false; m.userData.escala = 1;
  return m;
}
const _gv = new THREE.Vector3(), _gw = new THREE.Vector3();
/** Pone el globo arriba de la cabeza de c (o de un perro/paloma con .cabeza(out)), de frente a la cámara. lado: corrimiento en metros. */
export function sobre(m, c, camera, { sube = 0.1, lado = 0, punto = null } = {}) {
  if (punto) _gv.copy(punto);
  else if (c.headTop) { c.headTop(_gv); }
  else if (c.cabeza) { c.cabeza(_gv); _gv.y += 0.08; }
  else _gv.copy(c.position || c.g.position);
  _gw.set(1, 0, 0).applyQuaternion(camera.quaternion);
  m.position.copy(_gv).addScaledVector(_gw, lado); m.position.y += sube;
  m.quaternion.copy(camera.quaternion);
}
/** Aparece con rebote en t0 y se va (se achica) en t1. s = escala final. Devuelve la escala aplicada. */
export function globoPop(m, t, t0, t1 = Infinity, s = 1) {
  const a = t < t0 ? 0 : EASE.back(clamp((t - t0) / 0.16, 0, 1)), b = t < t1 ? 1 : 1 - clamp((t - t1) / 0.12, 0, 1);
  const k = Math.max(0.0001, s * a * b); m.scale.setScalar(k); m.visible = a * b > 0.001; return k;
}

/** Libreta (mano L) y lápiz (mano R). palitos: rayitas de conteo dibujadas en la hoja (de a 5). */
export function libretaDe({ color = 0x3fa7d6, palitos = 0, hoja = '#fffdf4', s = 1 } = {}) {
  const grupo = new THREE.Group(), lib = new THREE.Group(), lap = new THREE.Group(); grupo.add(lib, lap);
  lib.add(rbox(0.17 * s, 0.22 * s, 0.022 * s, color, { r: 0.008 * s, shadow: false }));
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d');
  x.fillStyle = hoja; x.fillRect(0, 0, 256, 320); x.strokeStyle = 'rgba(80,140,220,.45)'; x.lineWidth = 3;
  for (let y = 46; y < 320; y += 30) { x.beginPath(); x.moveTo(12, y); x.lineTo(244, y); x.stroke(); }
  x.strokeStyle = 'rgba(230,80,90,.5)'; x.beginPath(); x.moveTo(40, 0); x.lineTo(40, 320); x.stroke();
  if (palitos) { x.strokeStyle = '#2b2f6a'; x.lineWidth = 7; x.lineCap = 'round';
    for (let i = 0; i < palitos; i++) { const gIdx = Math.floor(i / 5), j = i % 5, gx = 56 + (gIdx % 3) * 64, gy = 26 + Math.floor(gIdx / 3) * 64;
      x.beginPath(); if (j < 4) { x.moveTo(gx + j * 12, gy); x.lineTo(gx + j * 12 + 2, gy + 44); } else { x.moveTo(gx - 6, gy + 36); x.lineTo(gx + 44, gy + 6); } x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.15 * s, 0.19 * s), new THREE.MeshBasicMaterial({ map: t })); pg.position.z = 0.0125 * s; lib.add(pg);
  for (let i = 0; i < 5; i++) lib.add(rbox(0.012 * s, 0.03 * s, 0.03 * s, 0xdfe3ea, { x: (-0.06 + i * 0.03) * s, y: 0.11 * s, r: 0.005 * s, shadow: false }));
  lap.add(rbox(0.014 * s, 0.014 * s, 0.13 * s, 0xffd23a, { z: 0.0, r: 0.004 * s, shadow: false }));
  lap.add(rbox(0.016 * s, 0.016 * s, 0.025 * s, 0xff8fb1, { z: -0.075 * s, r: 0.005 * s, shadow: false }));
  const punta = new THREE.Mesh(new THREE.ConeGeometry(0.008 * s, 0.03 * s, 6), toy(0x2b2f3a)); punta.rotation.x = PI / 2; punta.position.z = 0.078 * s; lap.add(punta);
  grupo.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
  return { grupo, libreta: lib, lapiz: lap,
    /** Llamar en post(). mira: Vector3 hacia donde mira la hoja (por defecto, los ojos de c). lapiz: false = sin lápiz. */
    poner(c, { mira = null, lapiz = true, adelante = 0.04 } = {}) {
      c.hand('L', _gv); c.parts.armL.getWorldQuaternion(_q); _gw.set(0, -1, 0).applyQuaternion(_q);
      lib.position.copy(_gv).addScaledVector(_gw, adelante);
      if (mira) lib.lookAt(mira); else { c.parts.head.localToWorld(_gw.set(0, c.dims.hH * 0.45, c.dims.hD * 0.5)); lib.lookAt(_gw); }
      lap.visible = lapiz;
      if (lapiz) { c.hand('R', _gv); c.parts.armR.getWorldQuaternion(_q); _gw.set(0, -1, 0).applyQuaternion(_q); lap.position.copy(_gv).addScaledVector(_gw, 0.03); lap.lookAt(lib.position); }
    } };
}
/** Brazos de anotar en la libreta (escribe 0..1 = cuánto se mueve el lápiz). mira: cabeza hacia abajo (a la hoja). */
export function poseLibreta(t, escribe = 1, { k = 0, mira = 0.38, gira = 0 } = {}) {
  const w = escribe * 0.07 * Math.sin(t * 16 + k), w2 = escribe * 0.05 * Math.sin(t * 9.5 + k);
  return { armL: [-1.12, 0, -0.34], armR: [-0.98 + w, 0, 0.3 + w2], head: [mira + 0.02 * Math.sin(t * 2 + k), gira, 0.03 * Math.sin(t * 1.4 + k)], torso: [0.04, 0, 0] };
}
/** Tapate la boca con las dos manos (el secreto). f 0..1. */
export const poseTapar = (t, f = 1, k = 0) => ({ armR: [-2.2 * f, 0, 0.66 * f], armL: [-2.2 * f, 0, -0.66 * f], head: [0.05 * f, 0, 0.03 * Math.sin(t * 2 + k)], torso: [0.04 * f, 0, 0], y: 0.01 * Math.abs(Math.sin(t * 7 + k)) * f });

/** Texto pegado a la pantalla (contador, carteles de edición). poner(camera, x, y): x, y en -1..1 de la pantalla; alto = fracción del alto. */
export function hud(texto = '', { alto = 0.12, color = '#ffffff', borde = '#1e1428', aspecto = 2.4, font = 'Montserrat' } = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(256 * aspecto); c.height = 256; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(aspecto, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false }));
  m.renderOrder = 20; m.frustumCulled = false; let actual = null;
  m.texto = s => { if (s === actual) return m; actual = s; x.clearRect(0, 0, c.width, c.height);
    let px = 190; x.font = `900 ${px}px ${font}, sans-serif`; const tw = x.measureText(s).width; if (tw > c.width * 0.9) px *= c.width * 0.9 / tw;
    x.font = `900 ${px}px ${font}, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = px * 0.2; x.strokeStyle = borde; x.strokeText(s, c.width / 2, 136); x.fillStyle = color; x.fillText(s, c.width / 2, 136);
    t.needsUpdate = true; return m; };
  m.poner = (camera, px = 0, py = 0, { dist = 1, escala = 1 } = {}) => {
    const hh = dist * Math.tan(camera.fov * PI / 360), hw = hh * camera.aspect;
    camera.getWorldDirection(_gw); m.position.copy(camera.position).addScaledVector(_gw, dist);
    m.quaternion.copy(camera.quaternion);
    _gv.set(px * hw, py * hh, 0).applyQuaternion(camera.quaternion); m.position.add(_gv);
    m.scale.setScalar(alto * 2 * hh * escala); return m; };
  m.texto(texto);
  return m;
}

/** Pueblo gris: g = grisDe(set); g(k) con k 0..1 (0 = colores originales). Copia los materiales del decorado (personajes y props
 *  no se tocan) y los lleva al gris, un poco más oscuros. El cielo lo pone el episodio (scene.background) en entrar(). */
export function grisDe(set) {
  const orig = new Map(), copias = new Map(); let actual = 0;
  set.group.traverse(o => { if (o.isMesh) orig.set(o, o.material); });
  const conv = (m, k) => {
    if (!m || !m.color) return m; let c = copias.get(m); if (!c) { c = m.clone(); copias.set(m, c); }
    const l = m.color.r * 0.3 + m.color.g * 0.59 + m.color.b * 0.11, d = 1 - 0.12 * k;
    c.color.setRGB(lerp(m.color.r, l, k) * d, lerp(m.color.g, l, k) * d, lerp(m.color.b, l, k) * d);
    if (m.emissive && c.emissive) { const e = m.emissive, le = e.r * 0.3 + e.g * 0.59 + e.b * 0.11; c.emissive.setRGB(lerp(e.r, le, k), lerp(e.g, le, k), lerp(e.b, le, k)); }
    return c; };
  return k => { if (Math.abs(k - actual) < 1e-3) return; actual = k;
    for (const [o, m] of orig) o.material = k <= 0 ? m : Array.isArray(m) ? m.map(z => conv(z, k)) : conv(m, k); };
}

// ---------------------------------------------------------------------------------------------------
// META (itt_patron, 10-dic-2026): cosas que rompen la cuarta pared.

/** Nota musical 3D (corchea): cabeza ovalada, plica y banderita. Origen en la cabeza. */
export function notaMusical({ color = 0xffd23a, s = 1, borde = 0x1e1428 } = {}) {
  const g = new THREE.Group(), mat = toy(color, { emissive: color, emissiveIntensity: 0.35 });
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 18, 12), mat); cab.scale.set(1.3, 0.95, 0.7); cab.rotation.z = 0.35; g.add(cab);
  g.add(rbox(0.022 * s, 0.24 * s, 0.022 * s, mat, { x: 0.065 * s, y: 0.12 * s, shadow: false }));
  g.add(rbox(0.1 * s, 0.04 * s, 0.022 * s, mat, { x: 0.11 * s, y: 0.215 * s, rz: -0.55, r: 0.008 * s, shadow: false }));
  const sil = new THREE.Mesh(new THREE.SphereGeometry(0.068 * s, 14, 10), new THREE.MeshBasicMaterial({ color: borde, side: THREE.BackSide })); sil.scale.copy(cab.scale); sil.rotation.z = 0.35; g.add(sil);
  g.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
  return g;
}

/** Reloj/contador del mundo: tablero oscuro con dígitos amarillos. r.texto('0:58') lo redibuja. Origen en el centro. */
export function relojMundo(texto = '0:60', { w = 0.7, color = '#ffd23a', fondo = 0x1e1428 } = {}) {
  const g = new THREE.Group(), h = w * 0.42;
  g.add(rbox(w + 0.06, h + 0.06, 0.06, fondo, { r: 0.03, shadow: false }));
  const c = document.createElement('canvas'); c.width = 512; c.height = 216; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false })); m.position.z = 0.032; g.add(m);
  let actual = null;
  g.texto = s => { if (s === actual) return g; actual = s; x.clearRect(0, 0, 512, 216); x.fillStyle = '#2a1f3a'; x.fillRect(0, 0, 512, 216);
    x.font = '900 170px Montserrat, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(s, 256, 116); t.needsUpdate = true; return g; };
  g.texto(texto); g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  return g;
}

const _pv = new THREE.Vector3();
/** Pone un objeto pegado a la pantalla: px, py en -1..1 (como hud), a `dist` de la cámara; escala = fracción del alto de pantalla. */
export function enPantalla(o, camera, px = 0, py = 0, { dist = 1, escala = 1, rz = 0 } = {}) {
  const hh = dist * Math.tan(camera.fov * PI / 360), hw = hh * camera.aspect;
  camera.getWorldDirection(_pv); o.position.copy(camera.position).addScaledVector(_pv, dist);
  o.quaternion.copy(camera.quaternion); if (rz) o.rotateZ(rz);
  _pv.set(px * hw, py * hh, 0).applyQuaternion(camera.quaternion); o.position.add(_pv);
  o.scale.setScalar(hh * escala); return o;
}

/** Dedo gigante semitransparente (el del que mira, por deslizar). Unidades: 1 = medio alto de pantalla; la punta en el origen,
 *  el dedo sale hacia abajo. Se ubica con enPantalla(dedo, camera, px, py, { dist: 0.5, escala }). */
export function dedoPantalla({ color = 0xf2c4a0, opacidad = 0.5 } = {}) {
  const g = new THREE.Group(), op = { transparent: true, opacity: opacidad, depthTest: false, depthWrite: false };
  const piel = new THREE.MeshBasicMaterial({ color, ...op }), una = new THREE.MeshBasicMaterial({ color: 0xffe9e0, ...op });
  // falange larga con punta redondeada (cápsula), uña ovalada cerca de la punta y dos pliegues de nudillo
  const dedo = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.7, 8, 20), piel); dedo.position.y = -1.05; dedo.scale.z = 0.5; g.add(dedo);
  const u = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), una); u.scale.set(0.12, 0.15, 0.02); u.position.set(0, -0.2, 0.11); g.add(u);
  const pl = new THREE.MeshBasicMaterial({ color: 0xb87a5c, ...op, opacity: opacidad * 0.9 });
  for (const [y, w] of [[-0.86, 0.22], [-0.92, 0.16], [-1.42, 0.24]]) g.add(rbox(w, 0.022, 0.01, pl, { y, z: 0.105, r: 0.004, shadow: false }));
  const sombra = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.7, 8, 20), new THREE.MeshBasicMaterial({ color: 0x8a5a44, ...op, opacity: opacidad * 0.35 }));
  sombra.position.set(0.07, -1.08, -0.05); sombra.scale.z = 0.5; g.add(sombra);
  g.traverse(m => { if (m.isMesh) { m.renderOrder = 25; m.frustumCulled = false; } });
  return g;
}

/** Velo de pantalla completa (negro por defecto): v.poner(camera, opacidad). Para bajar el brillo o cortar a negro. */
export function velo(color = 0x000000) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, depthTest: false, depthWrite: false, fog: false }));
  m.renderOrder = 40; m.frustumCulled = false;
  m.poner = (camera, op = 1) => { enPantalla(m, camera, 0, 0, { dist: 0.3, escala: 3 * camera.aspect + 3 }); m.material.opacity = op; m.visible = op > 0.001; return m; };
  return m;
}

// ---------------------------------------------------------------------------------------------------
// VOZ (itt_voz, 10-dic-2026): ondas de sonido, cartel "se busca" y velo de recuerdo.

/** Ondas de sonido de colores (arcos ")))" que salen de un punto y se agrandan). o.anim(t, pos, camera, { dir, vel, alcance, on, lados })
 *  dir: ángulo en el plano de la pantalla (0 = hacia la derecha, PI = izquierda); on: 0..1 (apaga/enciende); lados 2 = también al revés. */
export function ondasSonido({ colores = [0xff5a7a, 0xffd23a, 0x5fd0ff, 0xb96bff], n = 4, arco = 1.5, r = 0.06, ancho = 0.16 } = {}) {
  const g = new THREE.Group(), arcos = [];
  for (let i = 0; i < n; i++) for (const lado of [0, 1]) {
    const a0 = (lado ? PI : 0) - arco / 2;
    const borde = new THREE.Mesh(new THREE.RingGeometry(1 - ancho - 0.05, 1 + 0.05, 28, 1, a0 - 0.03, arco + 0.06),
      new THREE.MeshBasicMaterial({ color: 0x1e1428, transparent: true, depthWrite: false, depthTest: false, fog: false, side: THREE.DoubleSide }));
    const m = new THREE.Mesh(new THREE.RingGeometry(1 - ancho, 1, 28, 1, a0, arco),
      new THREE.MeshBasicMaterial({ color: colores[i % colores.length], transparent: true, depthWrite: false, depthTest: false, fog: false, side: THREE.DoubleSide }));
    borde.renderOrder = 9; m.renderOrder = 10; m.position.z = 0.001; const p = new THREE.Group(); p.add(borde, m); g.add(p);
    arcos.push({ p, m, borde, i, lado });
  }
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  g.anim = (t, pos, camera, { dir = 0, vel = 1.7, alcance = 0.42, on = 1, lados = 1 } = {}) => {
    g.position.copy(pos); g.quaternion.copy(camera.quaternion); g.rotateZ(dir);
    for (const a of arcos) {
      const ph = ((t * vel + a.i / n) % 1 + 1) % 1, rad = r + ph * alcance, op = on * Math.min(1, ph * 7) * (1 - ph) ** 0.8;
      const vis = op > 0.02 && (a.lado === 0 || lados === 2);
      a.p.visible = vis; a.p.scale.setScalar(rad); a.m.material.opacity = op; a.borde.material.opacity = op * 0.85;
    }
    g.visible = true; return g;
  };
  return g;
}

/** Punto de la boca de un personaje de blocky (para que salgan las ondas). */
export function bocaDe(c, out = new THREE.Vector3()) { c.headTop(out); const D = c.dims; _gw.set(0, 0, 1).applyQuaternion(c.parts.head.getWorldQuaternion(_gq));
  return out.addScaledVector(_gw, D.dep * 0.62).add(_gv.set(0, -D.hH * 0.82, 0)); }
const _gq = new THREE.Quaternion();

/** Cartel de papel pegado: titulo (líneas grandes), dibujo de una onda de sonido, letra chica (líneas) y tiras para arrancar.
 *  Origen en el centro; mide w de ancho. c.dibujar() ya viene hecho. */
export function cartelSeBusca({ titulo = ['SE BUSCA', 'VOZ'], letra = ['Suena a nena.', 'Un poco argentina.'], tiras = 'HUSS-123', w = 0.5 } = {}) {
  const c = document.createElement('canvas'); c.width = 600; c.height = 840; const x = c.getContext('2d');
  x.fillStyle = '#fbf3dc'; x.fillRect(0, 0, 600, 840);
  x.strokeStyle = '#e2d3aa'; x.lineWidth = 6; x.strokeRect(10, 10, 580, 820);
  x.fillStyle = '#d6263a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  titulo.forEach((s, i) => { let px = 118; x.font = `900 ${px}px Montserrat, sans-serif`; const tw = x.measureText(s).width; if (tw > 540) { px *= 540 / tw; x.font = `900 ${px}px Montserrat, sans-serif`; } x.fillText(s, 300, 92 + i * 112); });
  // la onda de sonido (amplitud que crece y baja, violeta)
  const y0 = 92 + titulo.length * 112 + 40; x.strokeStyle = '#7b3fd0'; x.lineWidth = 10; x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath();
  for (let k = 0; k <= 120; k++) { const u = k / 120, X = 60 + 480 * u, A = 62 * Math.sin(PI * u) ** 1.5 * (0.55 + 0.45 * Math.sin(u * 23)), Y = y0 + A * Math.sin(u * 2 * PI * 7.5);
    if (k) x.lineTo(X, Y); else x.moveTo(X, Y); }
  x.stroke();
  x.fillStyle = '#2a1f3a'; x.font = '700 50px Montserrat, sans-serif';
  letra.forEach((s, i) => { let px = 50; const tw = x.measureText(s).width; if (tw > 540) { px *= 540 / tw; x.font = `700 ${px}px Montserrat, sans-serif`; } x.fillText(s, 300, y0 + 118 + i * 62); x.font = '700 50px Montserrat, sans-serif'; });
  // tiras con el teléfono (todas enteras: nadie llamó)
  const ty = 840 - 120; x.strokeStyle = '#b9a77a'; x.lineWidth = 3; x.setLineDash([10, 8]); x.beginPath(); x.moveTo(14, ty); x.lineTo(586, ty); x.stroke(); x.setLineDash([]);
  for (let k = 0; k < 7; k++) { const X = 14 + k * 81.7; x.beginPath(); x.moveTo(X, ty); x.lineTo(X, 830); x.stroke();
    x.save(); x.translate(X + 41, ty + 56); x.rotate(-PI / 2); x.fillStyle = '#2a1f3a'; x.font = '700 24px Montserrat, sans-serif'; x.fillText(tiras, 0, 0); x.restore(); }
  // cinta en las esquinas de arriba
  x.fillStyle = 'rgba(255,255,255,0.75)'; for (const X of [40, 560]) { x.save(); x.translate(X, 24); x.rotate(X < 300 ? -0.5 : 0.5); x.fillRect(-46, -16, 92, 32); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const h = w * 840 / 600, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide }));
  m.castShadow = false; m.receiveShadow = true; m.userData.h = h;
  return m;
}

/** Velo de RECUERDO: tono sepia leve + viñeta marrón en los bordes. v.poner(camera, k) con k 0..1. */
export function veloRecuerdo({ sepia = 'rgba(214,160,92,0.26)', borde = 'rgba(58,34,14,0.86)' } = {}) {
  const c = document.createElement('canvas'); c.width = 270; c.height = 480; const x = c.getContext('2d');
  x.fillStyle = sepia; x.fillRect(0, 0, 270, 480);
  const gr = x.createRadialGradient(135, 230, 70, 135, 240, 300); gr.addColorStop(0, 'rgba(58,34,14,0)'); gr.addColorStop(0.55, 'rgba(58,34,14,0.18)'); gr.addColorStop(1, borde);
  x.fillStyle = gr; x.fillRect(0, 0, 270, 480);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(9 / 16, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 1, depthTest: false, depthWrite: false, fog: false }));
  m.renderOrder = 39; m.frustumCulled = false;
  m.poner = (camera, k = 1) => { enPantalla(m, camera, 0, 0, { dist: 0.3, escala: 2.02 }); m.material.opacity = k; m.visible = k > 0.001; return m; };
  return m;
}

// ---------------------------------------------------------------------------------------------------
// HUSS SINCRONIZADO CON LA ACCIÓN (regla del 11-dic-2026; GUIONES_META.md). El trío es SIEMPRE el mismo archivo
// (inthistown/huss_aoede.wav con atempo=1.12, recortado como en huss_fijo: 0,58 s), así que sus tres ataques caen siempre
// a los mismos desfases desde el inicio del trío. Medidos el 11-dic sobre la forma de onda (arranque de la parte sonora de
// cada sílaba: cruce del 25 % del pico de la envolvente RMS de 2 ms y máxima pendiente, que coinciden ±3 ms) y comprobados
// por correlación en las 8 narraciones de itt_espera / itt_presupuesto: los ataques reales caen a ±4 ms de huss.json.
//   t0 (inicio del trío) = huss.json[i][0] - 0.03   (= inicioTrioHuss(huss.json[i]); o la 1.ª palabra "huss" del timing + 0,02)
//   const [g1, g2, g3] = golpesHuss(t0);   -> el IMPACTO de cada golpe (pies en el piso, manos en la masa) va EN gN;
//   los globos "HUSS!" aparecen en gN y los cortes de los mini-planos del trío caen en gN (±1 cuadro a 30 fps).
/** Desfases (s) de los tres ataques desde el inicio del trío fijo. */
export const HUSS_ATAQUES = [0.027, 0.219, 0.386];
/** Duración del trío fijo pegado (s). */
export const HUSS_DUR = 0.58;
/** Los tres ataques (s) de un trío que empieza en t0. */
export const golpesHuss = t0 => HUSS_ATAQUES.map(o => t0 + o);
/** Inicio del trío a partir de los tres tiempos que guarda episodes/<ep>/huss.json (huss_fijo escribe inicio + [0, 0,19, 0,36] + 0,03). */
export const inicioTrioHuss = hj => hj[0] - 0.03;
/** Saltito seco que ATERRIZA en cada golpe: { y, crouch } para sumar a una pose (vecinos que festejan, un pisotón).
 *  alto: altura (m); sube: cuánto antes del golpe despega (s); cae: cuánto dura el aplaste después del impacto (s). */
export function saltitoHuss(t, gs, { alto = 0.06, sube = 0.12, cae = 0.1, aplaste = 0.12 } = {}) {
  let y = 0, crouch = 0;
  for (const g of gs) {
    if (t > g - sube && t < g) y = Math.max(y, alto * Math.sin(PI * (t - (g - sube)) / sube) ** 0.8);
    if (t >= g && t < g + cae) crouch = Math.max(crouch, aplaste * Math.sin(PI * 0.5 * (1 - (t - g) / cae)));
  }
  return { y, crouch };
}


// ---------------------------------------------------------------------------------------------------
// MORA (itt_vecina, 11-dic-2026): la nena del OTRO pueblo y su "¡Pim pim pim!" (archivo fijo anim3d/inthistown/pim_mora.wav,
// misma receta que el huss: una toma de Gemini "Zephyr", tono x1,09, pegada con atempo 1,12 -> 0,58 s). Se reutiliza en otros episodios.
//   const mora = E.actor(crearMora());               // avatar v4: pelo verde (melena), vestido fucsia con lunares, moño blanco, zapatillas verdes
//   const gs = golpesPim(inicioTrioHuss(HUSS[i]));   // huss.json guarda los tríos de pim con la misma convención que los de huss
/** Desfases (s) de los tres ataques del pim fijo desde su inicio (medidos el 11-dic: envolvente RMS de 2 ms, 15 % del pico). */
export const PIM_ATAQUES = [0.01, 0.156, 0.346];
/** Duración del pim fijo pegado (s). */
export const PIM_DUR = 0.58;
/** Los tres ataques (s) de un pim que empieza en t0. */
export const golpesPim = t0 => PIM_ATAQUES.map(o => t0 + o);
/** Color de Mora (subtítulo verde, moñito de Tito "Pepe", carteles de su pueblo). */
export const VERDE_MORA = 0x34d058;
/** Look de Mora para makeBlocky (lib/blocky.js): que se lea como "la otra" al lado de Lola (coletas violetas, amarillo y turquesa). */
export const LOOK_MORA = { h: 1.05, kid: true, skin: 0xf3c9a4, shirt: 0xff4f9a, pants: 0xfff6fb, shoes: VERDE_MORA, hair: VERDE_MORA,
  pelo: 'largo', ropa: 'vestido', mangas: 'cortas', seed: 7.7 };
/** Moño de dos lazos (origen en el nudo, de frente a +z). s = ancho total en metros. */
export function moñoDe(color = 0xffffff, s = 0.16, nudo = null) {
  const g = new THREE.Group(), k = nudo ?? new THREE.Color(color).multiplyScalar(0.8).getHex();
  for (const sx of [-1, 1]) g.add(rbox(s * 0.42, s * 0.34, s * 0.16, color, { x: sx * s * 0.25, rz: sx * 0.28, r: s * 0.07 }));
  g.add(rbox(s * 0.18, s * 0.2, s * 0.2, k, { r: s * 0.05 }));
  for (const sx of [-1, 1]) g.add(rbox(s * 0.12, s * 0.26, s * 0.06, color, { x: sx * s * 0.08, y: -s * 0.2, rz: sx * 0.35, r: s * 0.03, shadow: false }));
  g.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
  return g;
}
/** Mora lista para usar: makeBlocky(LOOK_MORA) + moño blanco ladeado arriba de la melena. Pasar makeBlocky (evita el import circular). */
export function crearMora(makeBlocky, { look = {}, moño = 0xffffff } = {}) {
  const c = makeBlocky({ ...LOOK_MORA, ...look }), D = c.dims;
  const m = moñoDe(moño, D.hW * 0.62, 0xff4f9a); m.position.set(D.hW * 0.38, D.hH * 1.26, D.hD * 0.18); m.rotation.set(-0.25, 0, -0.45);
  c.parts.head.add(m); c.moño = m;
  // mechones largos a los costados de la cara (que el verde se lea como PELO y no como gorro)
  for (const sx of [-1, 1]) c.parts.head.add(rbox(D.hW * 0.2, D.hH * 1.05, D.hD * 0.78, look.hair ?? LOOK_MORA.hair, { x: sx * D.hW * 0.56, y: D.hH * 0.42, z: -D.hD * 0.08, r: D.hW * 0.05 }));
  c.parts.head.add(rbox(D.hW * 1.05, D.hH * 1.0, D.hD * 0.2, look.hair ?? LOOK_MORA.hair, { y: D.hH * 0.45, z: -D.hD * 0.52, r: D.hW * 0.05 }));
  return c;
}

// ---------------------------------------------------------------------------------------------------
// BRAINROT: TUNG TUNG TUNG SAHUR y TRALALERO (lookdev 11-dic-2026, para itt_sahur / itt_duelo / itt_tralalero).
// Estudio previo y rasgos imprescindibles en inthistown/refs_brainrot/{SAHUR,TRALALERO}_RASGOS.md. Todo hecho por nosotros
// (bloques/plástico v4 + vetas dibujadas en un lienzo), sin imágenes ni audios originales. Hoja: itt_brainrot_lookdev.html.
// Acá el RECONOCIMIENTO manda sobre la coherencia de estilo: Sahur es un cilindro con ojos saltones 3D y palitos (no un avatar).
//   const sahur = crearSahur({ escala: 1 });     // 1 = "tamaño vecino" (~2,1 m, el doble de Lola); itt_sahur: escala ~25-30
//   E.prop(sahur.g);  on(t) { sahur.g.position.set(x, 0, z); sahur.g.rotation.y = giro;
//                             sahur.anim(t, { walk: dist / sahur.paso(), golpe: golpeBate(t, [t1, t2, t3]), mira: [0.4, 0] }); }
//   sahur.cima.add(maqueta)  -> la maqueta del pueblo va ARRIBA de la cabeza, en metros de mundo, y se inclina/gira con él.
//   const tr = crearTralalero({ zapas: 0x1fa3ee });  tr.anim(t, { walk: fase, corre: 1, risa: 1 });  correa: co.tensar(mano, tr.collar(), 0.1)

const _bv = new THREE.Vector3(), _bq1 = new THREE.Quaternion(), _bq2 = new THREE.Quaternion(), _ABAJO = new THREE.Vector3(0, -1, 0);
/** Lienzo de vetas de madera (blanco con rayas tostadas: se multiplica por el color de la madera). */
function texVetas(seed = 1, { n = 40, nudos = 2 } = {}) {      // vetas suaves: con mucho contraste el tronco se volvía "caña" y le robaba a los ojos en miniatura
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) {                                     // vetas verticales que ondulan apenas
    const x0 = rnd() * 256, w = 1 + rnd() * 3.5, a = 0.05 + rnd() * 0.12, amp = 2 + rnd() * 5, f = 1 + Math.floor(rnd() * 3);
    g.strokeStyle = `rgba(120,55,15,${a})`; g.lineWidth = w; g.beginPath();
    for (let y = 0; y <= 256; y += 8) { const x = x0 + amp * Math.sin((y / 256) * 2 * PI * f + i); if (y) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < nudos; i++) {                                 // nudos (óvalos con anillos)
    const x = 20 + rnd() * 216, y = 30 + rnd() * 196;
    for (let k = 3; k >= 1; k--) { g.strokeStyle = `rgba(110,48,12,${0.22 + 0.1 * k})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 3 * k + 1, 7 * k + 2, 0, 0, 2 * PI); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const _palo = (r1, r2, len, mat, seg = 10) => { const geo = new THREE.CylinderGeometry(r1, r2, len, seg); geo.translate(0, -len / 2, 0);
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; };
const _bola = (r, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.75))), mat); m.castShadow = true; m.receiveShadow = true; return m; };
/** Bate de béisbol: perfil de torno a lo largo de +y desde la perilla (y=0) hasta la punta (y=largo). [base, punta, radio del corte]. */
function bateGeo(largo = 0.9, corte = 0.5) {
  const P = (r, y) => new THREE.Vector2(r, y * largo / 0.9);
  const perfil = [P(0, 0), P(0.03, 0.004), P(0.034, 0.018), P(0.02, 0.034), P(0.017, 0.06), P(0.018, 0.3), P(0.024, 0.45), P(0.036, 0.6), P(0.045, 0.72), P(0.047, 0.84), P(0.042, 0.885), P(0.025, 0.898), P(0, 0.9)];
  const yc = corte * largo, base = [], punta = [];
  const rAt = y => { for (let i = 1; i < perfil.length; i++) if (perfil[i].y >= y) { const a = perfil[i - 1], b = perfil[i], k = (y - a.y) / ((b.y - a.y) || 1); return a.x + (b.x - a.x) * k; } return 0; };
  for (const p of perfil) { if (p.y < yc) base.push(p); if (p.y > yc) punta.push(p); }
  base.push(new THREE.Vector2(rAt(yc), yc), new THREE.Vector2(0, yc)); punta.unshift(new THREE.Vector2(0, yc), new THREE.Vector2(rAt(yc), yc));
  return [new THREE.LatheGeometry(base, 16), new THREE.LatheGeometry(punta, 16), rAt(yc)];
}
/** Golpe de bate para una lista de impactos (los "tung"): -0,7 = levantado, 1 = contra el piso en cada t, después vuelve a apoyarlo. */
export const golpeBate = (t, ts, { sube = 0.3, cae = 6 } = {}) => golpes(t, ts, { sube, cae });

// TUNG DE SAHUR SINCRONIZADO (12-dic-2026; BRIEF.md "TUNG DE SAHUR — ARCHIVO FIJO"). Igual que el huss: el trío es SIEMPRE
// el mismo archivo, inthistown/tung_sahur.wav (v2, 1,18 s, 24 kHz mono), y se pega TAL CUAL (sin atempo ni cambio de tono).
// v2 (12-dic, para que se ENTIENDA "tung"): voz de Gemini "Charon" con la "ng" marcada, un tung cada 0,40 s, con 0,08 s de
// silencio antes de cada "t" (oclusión) y la cola nasal entera; la madera (golpe hueco sintetizado, −9 dB, casi sin clic)
// cae 0,09 s DESPUÉS de cada "t", sobre la vocal, para no taparla. El bate se clava en la MADERA.
// Medidos sobre la forma de onda: madera (construcción) 0,110/0,510/0,910 (detector 25 % RMS 2 ms con retención 0,106/0,506/0,906);
// arranque de la voz ("t") 0,020/0,420/0,820 (detector 0,016/0,416/0,820).
// Variantes (mismos tiempos): tung_sahur_madera.wav (solo golpes, para los tríos compartidos con Lola), _susurro (más bajo,
// sin graves), _uno (solo el 1.er tung, 0,41 s), _dos (los dos primeros, cortado seco antes de la 3.ª "t", 0,81 s).
//   t0 = instante donde se pega el archivo en la narración (inicio del wav)
//   const [g1, g2, g3] = golpesTung(t0);
//   sahur.anim(t, { golpe: golpeBate(t, golpesTung(t0)) })   -> la punta del bate toca el piso EN cada gN (vale 1,0 en los tres
//   con el `sube` por defecto; probado). Temblor, cortes y globos "TUNG!" también en gN; la boca de Sahur abre en TUNG_VOZ.
//   Un solo tung (_uno): golpesTung(t0).slice(0, 1); dos (_dos): .slice(0, 2).
//   (v1 del mismo día: 0,79 s, paso 0,25, ataques 0,02/0,27/0,52; descartada porque se oía "tum".)
/** Desfases (s) de los tres golpes de madera (= impacto del bate) desde el inicio de tung_sahur.wav. */
export const TUNG_ATAQUES = [0.11, 0.51, 0.91];
/** Desfases (s) del arranque de la voz (la "t" de cada tung) desde el inicio de tung_sahur.wav. */
export const TUNG_VOZ = [0.02, 0.42, 0.82];
/** Duración de tung_sahur.wav (s). */
export const TUNG_DUR = 1.18;
// AUDIO ORIGINAL DEL MEME (12-dic-2026, decisión del usuario; BRIEF.md "AUDIO ORIGINAL BRAINROT"). Reemplaza al TTS
// tung_sahur.wav (DESCARTADO). Voz TTS indonesia del meme, sin madera: el "golpe" es el arranque de la VOCAL de cada tung.
// inthistown/sahur_tung3_original.wav (0,872 s, 44,1 kHz mono, −14,4 LUFS): solo tres "tung", uno cada ~0,27 s.
// Medidos (envolvente 2 ms + forma de onda): ráfaga de la "t" 0,05/0,32/0,59; arranque de la vocal (golpe) 0,104/0,368/0,644;
// pico 0,178/0,376/0,662.
//   const [g1, g2, g3] = golpesTung(t0, { original: true });    // o golpesTungOrig(t0)
//   sahur.anim(t, { golpe: golpeBate(t, golpesTungOrig(t0), TUNG_ORIG_BATE) })  -> con el paso de 0,27 s hace falta sube 0,2
//   (con 0,3 el levante del golpe siguiente pisa al anterior y el bate no llega a 1). Boca de Sahur abre en TUNG_ORIG_VOZ.
// sahur_original.wav (2,995 s): "tung" ×9 + "sahur", como en el meme -> SAHUR_ORIG_TUNGS (vocales) y SAHUR_ORIG_SAHUR.
// sahur_corto_original.wav (1,325 s): "tung tung tung sahur" -> SAHUR_CORTO_TUNGS y SAHUR_CORTO_SAHUR.
/** Desfases (s) de los tres golpes (arranque de la vocal de cada "tung") desde el inicio de sahur_tung3_original.wav. */
export const TUNG_ORIG_ATAQUES = [0.104, 0.368, 0.644];
/** Desfases (s) de la "t" de cada tung en sahur_tung3_original.wav (boca abre acá). */
export const TUNG_ORIG_VOZ = [0.05, 0.32, 0.59];
/** Duración de sahur_tung3_original.wav (s). */
export const TUNG_ORIG_DUR = 0.872;
/** Opciones de golpeBate para el paso corto (0,27 s) del tung original. */
export const TUNG_ORIG_BATE = { sube: 0.2, cae: 8 };
/** sahur_original.wav: vocales de los 9 "tung", inicio de "sahur" (la "s") y su vocal ("a"), duración. */
export const SAHUR_ORIG_TUNGS = [0.104, 0.368, 0.644, 0.918, 1.154, 1.468, 1.726, 2.010, 2.256];
export const SAHUR_ORIG_SAHUR = { s: 2.42, a: 2.51 };
export const SAHUR_ORIG_DUR = 2.995;
/** sahur_corto_original.wav ("tung tung tung sahur"): vocales de los 3 tung, "sahur", duración. */
export const SAHUR_CORTO_TUNGS = [0.052, 0.336, 0.582];
export const SAHUR_CORTO_SAHUR = { s: 0.75, a: 0.836 };
export const SAHUR_CORTO_DUR = 1.325;
/** Los tres golpes (s) de un tung que empieza en t0. { original: true } -> tiempos de sahur_tung3_original.wav. */
export const golpesTung = (t0, { original = false } = {}) => (original ? TUNG_ORIG_ATAQUES : TUNG_ATAQUES).map(o => t0 + o);
/** Los tres golpes (s) de sahur_tung3_original.wav pegado en t0. */
export const golpesTungOrig = t0 => TUNG_ORIG_ATAQUES.map(o => t0 + o);
/** Alias compatible (v1 lo necesitaba con paso 0,25): con paso 0,40 el `sube` por defecto ya deja el bate en 1 en cada golpe. */
export const TUNG_BATE = { sube: 0.3 };

/** TUNG TUNG TUNG SAHUR. o: { escala (1 = 2,1 m), madera, bate, seed (vetas), cejas (color) }.
 *  s.anim(t, { walk (fase en ciclos) | null, swing, puntas 0..1 (puntitas), unPie 0..1 (parado en el pie derecho, tambaleando),
 *              bailarina 0..1 (brazos arriba en arco), mira: [abajo, costado] (inclina el tronco y mueve las pupilas),
 *              giro (gira el tronco = "la cabeza"), inclina (tronco adelante +), golpe (de golpeBate; null = bate apoyado),
 *              apoyo 0..1 (punta del bate en el piso), hombro 0..1 (bate al hombro), cuelga 0..1 (bate colgando, "paraguas"),
 *              sentar 0..1, dormido 0..1 (ojos cerrados), boca 0..1 (abierta: "tung"), parte 0..1 (bate partido), bateAng (rad, fuerza el ángulo) }).
 *  s.cima: grupo arriba del tronco en metros de mundo (la maqueta del pueblo). s.puntaBate(out), s.mano('R'|'L', out), s.paso() = largo de un paso. */
export function crearSahur({ escala = 1, madera = 0xd9873f, bate = 0x9b5527, seed = 3, cejas = 0x3a1e0c } = {}) {
  const g = new THREE.Group(), todo = new THREE.Group(); g.add(todo); g.scale.setScalar(escala);
  const R = 0.22, TH = 1.2, MU = 0.44, PI_ = 0.44, PIE = 0.05, L = MU + PI_ + PIE, LB = 0.83;
  const vetas = texVetas(seed); vetas.repeat.set(2, 1);
  const mTronco = toy(madera, { map: vetas }), mPalo = toy(new THREE.Color(madera).multiplyScalar(0.9).getHex());
  const mOsc = toy(cejas), mBlanco = toy(0xf7f3ea, { roughness: 0.35 }), mNegro = toy(0x120a06, { roughness: 0.3 });
  const mBrillo = new THREE.MeshBasicMaterial({ color: 0xffffff }), mParpado = toy(new THREE.Color(madera).multiplyScalar(0.62).getHex());
  // pelvis -> piernas (cadera, rodilla, tobillo) + tronco
  const pelvis = new THREE.Group(); pelvis.position.y = L; todo.add(pelvis);
  const piernas = {};
  for (const [lado, sx] of [['L', 1], ['R', -1]]) {
    const cad = new THREE.Group(); cad.position.set(sx * 0.1, 0.02, 0); pelvis.add(cad);
    cad.add(_palo(0.045, 0.04, MU, mPalo)); const rod = new THREE.Group(); rod.position.y = -MU; cad.add(rod);
    rod.add(_bola(0.044, mPalo, 12)); rod.add(_palo(0.04, 0.036, PI_, mPalo));
    const tob = new THREE.Group(); tob.position.y = -PI_; rod.add(tob);
    tob.add(rbox(0.1, PIE, 0.19, mPalo, { y: -PIE / 2 + 0.003, z: 0.05, r: 0.024 }));
    piernas[lado] = { cad, rod, tob };
  }
  const tronco = new THREE.Group(); pelvis.add(tronco);
  const cuerpo = rcyl(R, TH, mTronco, { rr: 0.045, seg: 40 }); tronco.add(cuerpo);
  // anillos de la tapa (para la versión gigante vista desde arriba: se lee "tronco cortado")
  const tapa = new THREE.Mesh(new THREE.CircleGeometry(R * 0.82, 40), toy(new THREE.Color(madera).lerp(new THREE.Color(0xffe2b0), 0.25).getHex()));
  tapa.rotation.x = -PI / 2; tapa.position.y = TH + 0.0015; tronco.add(tapa);
  for (const k of [0.25, 0.5, 0.72]) { const a = new THREE.Mesh(new THREE.RingGeometry(R * k - 0.006, R * k, 40), mParpado); a.rotation.x = -PI / 2; a.position.y = TH + 0.002; tronco.add(a); }
  const cima = new THREE.Group(); cima.position.y = TH; cima.scale.setScalar(1 / escala); tronco.add(cima);
  // ---- cara (tercio de arriba): ojos saltones 3D, párpado oscuro, cejas gruesas, nariz, mueca ----
  const cara = new THREE.Group(); tronco.add(cara);
  const enSup = (obj, x, y, dz = 0) => { const z = Math.sqrt(Math.max(0, R * R - x * x)); obj.position.set(x, y, z + dz); obj.rotation.y = Math.atan2(x, z); cara.add(obj); return obj; };
  const RE = 0.096, YE = 0.94, XE = 0.104, ojos = [];
  for (const sx of [1, -1]) {
    const o = new THREE.Group(); enSup(o, sx * XE, YE, -0.03);
    o.add(_bola(RE, mBlanco, 24));
    const aro = new THREE.Mesh(new THREE.TorusGeometry(RE * 0.97, 0.017, 8, 28), mParpado); aro.position.z = 0.018; o.add(aro);
    const piv = new THREE.Group(); o.add(piv);
    const iris = new THREE.Mesh(new THREE.CircleGeometry(RE * 0.38, 24), toy(0x4a2a12)); iris.position.z = RE + 0.0015; piv.add(iris);
    const pup = new THREE.Mesh(new THREE.CircleGeometry(RE * 0.27, 20), mNegro); pup.position.z = RE + 0.0025; piv.add(pup);
    const br = new THREE.Mesh(new THREE.CircleGeometry(RE * 0.11, 10), mBrillo); br.position.set(RE * 0.16, RE * 0.18, RE + 0.0035); piv.add(br);
    const parp = _bola(RE * 1.04, mParpado, 20); parp.visible = false; o.add(parp);
    const linea = rbox(RE * 1.7, 0.012, 0.012, mOsc, { z: RE * 1.03 }); linea.visible = false; o.add(linea);
    ojos.push({ o, piv, parp, linea, sx, y0: -o.rotation.y * 0.85 });          // y0: las pupilas miran al frente (no bizcas)
  }
  const cejasM = [];
  for (const sx of [1, -1]) { const c = rbox(0.13, 0.03, 0.03, mOsc, { r: 0.013 }); enSup(c, sx * 0.105, YE + 0.13 + (sx < 0 ? 0.014 : 0), 0.004); c.rotation.z = sx * 0.07 + (sx < 0 ? -0.12 : 0); cejasM.push(c); }   // la derecha (de él) más alta: cara de "qué mirás"
  const nariz = rbox(0.07, 0.11, 0.075, mPalo, { r: 0.033 }); enSup(nariz, 0, 0.8, 0.018); nariz.rotation.x = 0.14;
  // mueca: curva sobre la superficie, una comisura más alta
  const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16 * 2 - 1, x = u * 0.145, y = 0.675 + 0.042 * u * u + 0.018 * u, /* sonrisa ancha (64 % del ancho), como el original */ z = Math.sqrt(R * R - x * x) + 0.004; pts.push(new THREE.Vector3(x, y, z)); }
  const mueca = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.011, 6, false), mOsc); cara.add(mueca);
  const bocaA = _bola(1, toy(0x2a0f08), 16); bocaA.scale.set(0.05, 0.001, 0.02); enSup(bocaA, 0, 0.7, -0.006); bocaA.visible = false;
  // ---- brazos de palito (hombro, codo, mano) ----
  const brazos = {};
  for (const [lado, sx] of [['L', 1], ['R', -1]]) {
    const hom = new THREE.Group(); hom.position.set(sx * (R - 0.005), 0.53, 0); tronco.add(hom);
    hom.add(_bola(0.04, mPalo, 12)); hom.add(_palo(0.036, 0.032, 0.3, mPalo));
    const codo = new THREE.Group(); codo.position.y = -0.3; hom.add(codo); codo.add(_bola(0.034, mPalo, 12)); codo.add(_palo(0.032, 0.03, 0.29, mPalo));
    const mano = new THREE.Group(); mano.position.y = -0.31; codo.add(mano); mano.add(_bola(0.048, mPalo, 14));
    brazos[lado] = { hom, codo, mano };
  }
  // ---- bate en la mano derecha (de él): la perilla asoma bajo la mano y el bate sigue el -y de la muñeca ----
  const muneca = new THREE.Group(); brazos.R.mano.add(muneca);
  const CB = 0.48 * 0.9, [gBase, gPunta, rCorte] = bateGeo(0.9, 0.48), mBate = toy(bate), mAstilla = toy(0xe8b47c);
  const bateG = new THREE.Group(); bateG.rotation.x = PI; bateG.position.y = 0.07; bateG.scale.set(1.3, 1, 1.3); muneca.add(bateG);   // bate grueso: se lee en miniatura
  const base = new THREE.Mesh(gBase, mBate); base.castShadow = true; bateG.add(base);
  const punta = new THREE.Group(); punta.position.y = CB; bateG.add(punta);
  const pm = new THREE.Mesh(gPunta, mBate); pm.position.y = -CB; pm.castShadow = true; punta.add(pm);
  const astillas = [];
  for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI, h = 0.02 + 0.025 * ((i * 37) % 5) / 5;
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.009, h, 4), mAstilla); c1.position.set(Math.cos(a) * rCorte * 0.7, CB + h / 2, Math.sin(a) * rCorte * 0.7); bateG.add(c1);
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.009, h, 4), mAstilla); c2.rotation.x = PI; c2.position.set(Math.cos(a + 0.4) * rCorte * 0.7, -h / 2, Math.sin(a + 0.4) * rCorte * 0.7); punta.add(c2);
    astillas.push(c1, c2); c1.visible = c2.visible = false; }
  g.traverse(m => { if (m.isMesh) m.frustumCulled = false; });

  const api = { g, tronco, cuerpo, cima, cara, ojos, brazos, piernas, bate: { grupo: bateG, punta }, dims: { R, TH, L, H: L + TH, LB, escala },
    paso: (swing = 0.42) => 4 * (MU + PI_) * Math.sin(swing) * escala,
    mano: (lado = 'R', out = new THREE.Vector3()) => brazos[lado].mano.getWorldPosition(out),
    puntaBate: (out = new THREE.Vector3()) => bateG.localToWorld(out.set(0, 0.9, 0)),
    anim(t, { walk = null, swing = 0.42, puntas = 0, unPie = 0, bailarina = 0, mira = [0, 0], giro = 0, inclina = 0, golpe = null, apoyo = 1, hombro = 0, cuelga = 0,
      sentar = 0, dormido = 0, boca = 0, parte = 0, bateAng = null, parpadeo = true, k = 0 } = {}) {
      const ph = walk === null ? 0 : walk * 2 * PI, sw = walk === null ? 0 : swing, sn = Math.sin(ph), p = golpe ?? 0;
      const sube = Math.min(1, Math.max(0, -p) / 0.7), pega = Math.max(0, p), libre = 1 - hombro;
      // piernas
      const pL = piernas.L, pR = piernas.R, kL = 0.9 * sw * Math.max(0, Math.cos(ph)), kR = 0.9 * sw * Math.max(0, -Math.cos(ph));
      pL.cad.rotation.set(-sw * sn - 0.95 * unPie - 1.5 * sentar, 0, 0.02); pR.cad.rotation.set(sw * sn - 1.5 * sentar, 0, -0.02);
      pL.rod.rotation.x = kL + 1.5 * unPie + 1.5 * sentar; pR.rod.rotation.x = kR + 1.5 * sentar;
      const tip = 0.95 * puntas;
      pL.tob.rotation.x = tip * (1 - unPie) - 0.6 * kL; pR.tob.rotation.x = tip - 0.6 * kR;
      const bob = walk === null ? 0 : 0.018 * Math.abs(Math.cos(ph)) * (1 + puntas);
      todo.position.y = bob + 0.14 * Math.sin(tip) * (1 - sentar) - 0.025 * pega;
      pelvis.position.y = L + (0.5 - L) * sentar;
      // tronco = la cabeza: mira abajo, gira, se inclina; tambalea en un pie; aplasta en el golpe; respira
      tronco.rotation.set(inclina + 0.24 * mira[0] + 0.2 * pega - 0.05 * sube, giro + 0.12 * mira[1], 0.07 * unPie * Math.sin(t * 2.6 + k) + (walk === null ? 0 : 0.03 * sn));
      tronco.scale.set(1 + 0.04 * pega, 1 - 0.07 * pega + 0.005 * Math.sin(t * 2 + k), 1 + 0.025 * pega);
      // brazo izquierdo (libre)
      const bL = brazos.L, bR = brazos.R, arco = Math.max(bailarina, unPie * 0.6);
      bL.hom.rotation.set(0.05 + 0.4 * sw * sn - 0.55 * sentar, 0, 0.12 + 2.35 * arco); bL.codo.rotation.set(-0.12 - 0.3 * sentar, 0, 0.5 * bailarina);
      // brazo derecho (el del bate)
      let sx = -0.12 - 0.25 * sw * sn - 0.5 * pega, sz = -0.12, el = -0.18;
      sx += (-2.6 - sx) * sube; el += (-0.5 - el) * sube;
      sx += (-0.25 - sx) * hombro; sz += (-1.05 - sz) * hombro; el += (-1.7 - el) * hombro;
      sz += (-1.25 - sz) * unPie * libre;
      sx += (-0.5 - sx) * cuelga; el += (-0.75 - el) * cuelga;
      sx += -0.55 * sentar * libre;
      sz += (-2.35 - sz) * bailarina * libre; el += (0 - el) * bailarina * libre;
      bR.hom.rotation.set(sx, 0, sz); bR.codo.rotation.set(el, 0, -0.5 * bailarina * libre);
      // ángulo del bate (desde la vertical hacia adelante): apoyado en el piso, levantado, al hombro o colgando
      g.updateMatrixWorld(true); bR.mano.getWorldPosition(_bv); g.worldToLocal(_bv);
      const fiPiso = Math.acos(clamp(_bv.y / LB, -1, 1));
      let fi = 0.3 + (fiPiso - 0.3) * apoyo;
      fi += (3.75 - fi) * sube; fi += (3.7 - fi) * hombro; fi += (0.12 - fi) * cuelga; fi += (2.7 - fi) * bailarina * libre;
      if (bateAng !== null) fi = bateAng;
      muneca.rotation.set(-fi - (tronco.rotation.x + sx + el), 0, 0);
      if (hombro > 0 && bateAng === null) {                // al hombro: el bate apunta arriba-atrás-afuera en el marco del tronco (sin atravesarlo)
        tronco.getWorldQuaternion(_bq1); bR.mano.getWorldQuaternion(_bq2);
        _bv.set(-0.42, 0.72, -0.55).normalize().applyQuaternion(_bq1).applyQuaternion(_bq2.invert());
        _bq1.setFromUnitVectors(_ABAJO, _bv); muneca.quaternion.slerp(_bq1, hombro);
      }
      // bate partido
      for (const a of astillas) a.visible = parte > 0;
      punta.position.set(0.12 * parte, CB + 0.06 * parte, 0.05 * parte); punta.rotation.set(0.3 * parte, 0, -1.3 * parte);
      // cara: pupilas, parpadeo / dormido, boca
      const blink = parpadeo && (((t * 0.29 + k * 0.17) % 1) + 1) % 1 < 0.03, cerr = dormido > 0.5 || blink;
      for (const e of ojos) { e.piv.rotation.set(0.5 * mira[0], e.y0 + 0.45 * mira[1], 0); e.parp.visible = cerr; e.linea.visible = cerr; }
      for (const [i, c] of cejasM.entries()) c.position.y = YE + 0.13 + 0.02 * boca + (i ? 0.014 : 0) - 0.012 * dormido;
      mueca.visible = boca < 0.3; bocaA.visible = boca >= 0.3; bocaA.scale.set(0.05, 0.04 * boca, 0.02);
    } };
  api.anim(0);
  return api;
}

/** TRALALERO TRALALA: tiburón gris-celeste parado en dos patas con zapatillas celestes de suela blanca. Mira a +z (el hocico apunta
 *  arriba-adelante). o: { s (1 = ~1 m, la altura de Lola), lomo, panza, zapas (color), suela, una: null | 'L' | 'R' (solo esa
 *  zapatilla; la otra pata descalza), rota (la zapatilla que tiene, gastada), flaco (0..1: Uno), etiqueta (texto en el costado de la zapatilla, ej. 'UNO') }.
 *  tr.anim(t, { walk (fase) | null, swing, corre 0..1, risa 0..1, boca 0..1, sonrisa (0,3: dientes a la vista; 0 = boca cerrada), salto (m), mira: [arriba, costado], sentado 0..1, cola 0..1 (meneo) }).
 *  tr.collar(out) = punto para la correa; tr.zapa = { L, R } grupos de las zapatillas; tr.paso(). */
export function crearTralalero({ s = 1, lomo = 0x6b8fb3, panza = 0xf5f2ea, zapas = 0x1fa3ee, suela = 0xffffff, una = null, rota = false, flaco = 0, etiqueta = null } = {}) {
  const g = new THREE.Group(), todo = new THREE.Group(); g.add(todo); g.scale.setScalar(s);
  const PATA = 0.33, ZH = 0.1, H0 = PATA + ZH, BL = 0.92, RM = 0.2 * (1 - 0.22 * flaco), ANCHO = 0.8 * (1 - 0.12 * flaco);
  const mLomo = toy(lomo), mPanza = toy(panza), mOsc = toy(new THREE.Color(lomo).multiplyScalar(0.55).getHex());
  const mZapa = toy(rota ? new THREE.Color(zapas).multiplyScalar(0.72).getHex() : zapas), mSuela = toy(rota ? 0xd8d2c4 : suela), mBl = toy(0xffffff);
  // cuerpo (huso de torno acostado a lo largo de z; panza = gajo blanco de abajo apenas más grande)
  const F = [[0, 0.17], [0.1, 0.3], [0.25, 0.6], [0.45, 0.92], [0.6, 1], [0.74, 0.94], [0.85, 0.75], [0.92, 0.52], [0.97, 0.28], [1, 0]];
  const perfil = k => F.map(([u, r]) => new THREE.Vector2(r * RM * k, u * BL));
  const huso = (k, phi) => { const geo = phi ? new THREE.LatheGeometry(perfil(k), 18, phi[0], phi[1]) : new THREE.LatheGeometry(perfil(k), 36); geo.rotateX(PI / 2); geo.translate(0, 0, -BL * 0.55); return geo; };
  const cuerpo = new THREE.Group(); todo.add(cuerpo);
  const forma = new THREE.Group(); forma.scale.set(ANCHO, 1, 1); cuerpo.add(forma);
  const mc = new THREE.Mesh(huso(1), mLomo); mc.castShadow = true; mc.receiveShadow = true; forma.add(mc);
  const mp = new THREE.Mesh(huso(1.015, [-1.0, 2.0]), mPanza); mp.receiveShadow = true; forma.add(mp);
  const rAt = z => { const u = (z + BL * 0.55) / BL; for (let i = 1; i < F.length; i++) if (F[i][0] >= u) { const [ua, ra] = F[i - 1], [ub, rb] = F[i]; return RM * (ra + (rb - ra) * (u - ua) / (ub - ua)); } return 0; };
  // aletas (perfil 2D extruido): dorsal, cola en media luna, pectorales. x del perfil = hacia la COLA, y = arriba.
  const aleta = (pts, prof = 0.022) => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: prof, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 6 });
    geo.translate(0, 0, -prof / 2); geo.rotateY(PI / 2); const m = new THREE.Mesh(geo, mLomo); m.castShadow = true; return m; };
  const dorsal = aleta([[-0.1, 0], [0.13, 0], [0.12, 0.03], [0.1, 0.24], [0.06, 0.2]]); dorsal.position.set(0, RM * 0.9, 0.0); cuerpo.add(dorsal);
  const colaG = new THREE.Group(); colaG.position.set(0, 0, -BL * 0.55 + 0.02); cuerpo.add(colaG);
  colaG.add(aleta([[-0.02, 0.03], [0.14, 0.29], [0.17, 0.27], [0.1, 0.05], [0.13, -0.16], [0.1, -0.17], [-0.02, -0.03]], 0.024));
  const pecs = [];
  for (const sx of [1, -1]) { const p = new THREE.Group(); p.position.set(sx * RM * ANCHO * 0.86, -RM * 0.32, 0.1); cuerpo.add(p);
    p.add(aleta([[-0.06, 0], [0.05, 0], [0.13, -0.19], [0.1, -0.2]], 0.02)); pecs.push([p, sx]); }
  const ventral = aleta([[-0.03, 0], [0.04, 0], [0.07, -0.07]], 0.016); ventral.position.set(0, -RM * 0.85, -0.25); cuerpo.add(ventral);
  // ojos (blanco + pupila negra + brillo), branquias
  for (const sx of [1, -1]) {
    const z = 0.25, r = rAt(z), y = 0.05, x = sx * Math.sqrt(Math.max(0, r * r - y * y)) * ANCHO - sx * 0.016;
    const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = sx * 1.05; cuerpo.add(o);
    o.add(_bola(0.03, toy(0xffffff, { roughness: 0.3 }), 16));
    const pu = _bola(0.022, toy(0x0e0c10, { roughness: 0.25 }), 12); pu.position.z = 0.014; o.add(pu);
    const br = new THREE.Mesh(new THREE.CircleGeometry(0.006, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); br.position.set(0.006, 0.009, 0.037); o.add(br);
    for (let i = 0; i < 3; i++) { const zz = 0.14 - i * 0.035, rr = rAt(zz); const gl = rbox(0.012, 0.1 - i * 0.012, 0.012, mOsc, { r: 0.005 });
      gl.position.set(sx * (rr * ANCHO + 0.002), 0.005, zz); gl.rotation.set(0, 0, sx * 0.12); cuerpo.add(gl); }
  }
  // boca: elipsoide oscuro bajo el hocico (cerrado = raya de sonrisa; abierto = boca roja) + dientes triangulares
  const bocaG = new THREE.Group(); bocaG.position.set(0, -0.085, 0.31); bocaG.rotation.x = 0.35; cuerpo.add(bocaG);
  const interior = _bola(1, toy(0x7a1424, { roughness: 0.6 }), 20); interior.scale.set(0.105 * ANCHO * 1.15, 0.012, 0.07); bocaG.add(interior);
  const lengua = _bola(1, toy(0xd8505e), 12); lengua.scale.set(0.05, 0.012, 0.035); lengua.position.set(0, -0.01, 0); bocaG.add(lengua);
  const dientesA = new THREE.Group(), dientesB = new THREE.Group(); bocaG.add(dientesA, dientesB);
  for (let i = 0; i < 9; i++) { const a = -1.25 + 2.5 * i / 8, x = Math.sin(a) * 0.1 * ANCHO * 1.1, z = Math.cos(a) * 0.066;
    const d = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.032, 4), mBl); d.rotation.x = PI; d.position.set(x, -0.004, z); dientesA.add(d);
    const d2 = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.026, 4), mBl); d2.position.set(x * 0.92, 0.004, z * 0.9); dientesB.add(d2); }
  // patas + zapatillas (sin logo: franja blanca al costado)
  const patas = {}, zapa = {};
  for (const [lado, sx] of [['L', 1], ['R', -1]]) {
    const cad = new THREE.Group(); cad.position.set(sx * 0.085, H0, -0.02); todo.add(cad);
    const palo = _palo(0.04, 0.034, PATA, mLomo, 10); cad.add(palo);
    const tob = new THREE.Group(); tob.position.y = -PATA; cad.add(tob);
    const z = new THREE.Group(); z.scale.setScalar(1.15); z.position.y = -ZH * 0.15; tob.add(z); zapa[lado] = z;   // zapatillas exageradas (son el chiste)
    if (!una || una === lado) {
      z.add(rbox(0.135, 0.04, 0.27, mSuela, { y: -ZH + 0.02, z: 0.045, r: 0.018 }));                 // suela
      z.add(rbox(0.12, 0.075, 0.235, mZapa, { y: -ZH + 0.075, z: 0.04, r: 0.034 }));                // capellada
      z.add(rbox(0.105, 0.06, 0.11, mZapa, { y: -0.005, z: -0.02, r: 0.028 }));                     // caña
      z.add(rbox(0.11, 0.03, 0.06, mSuela, { y: -ZH + 0.05, z: 0.155, r: 0.014 }));                 // puntera
      for (const lx of [1, -1]) z.add(rbox(0.006, 0.026, 0.13, mBl, { x: lx * 0.061, y: -ZH + 0.075, z: 0.035, rx: 0.38, r: 0.003, shadow: false }));
      for (let i = 0; i < 3; i++) z.add(rbox(0.07, 0.01, 0.014, mBl, { y: -ZH + 0.115 - i * 0.006, z: 0.06 + i * 0.035, r: 0.004, shadow: false }));
      if (rota) z.add(rbox(0.04, 0.03, 0.05, toy(0x3a3a44), { x: sx * 0.058, y: -ZH + 0.07, z: 0.11, r: 0.01, shadow: false }));
      if (etiqueta) { const tx = textoMundo(etiqueta, { color: '#ffffff', borde: '#1e1428', alto: 0.05 }); tx.position.set(sx * 0.064, -ZH + 0.072, 0.02); tx.rotation.y = sx * PI / 2; z.add(tx); }
    } else {                                                                                          // pata descalza (un poco más larga: no cojea tanto)
      z.add(rbox(0.07, 0.045, 0.12, mLomo, { y: -ZH + 0.022, z: 0.03, r: 0.02 }));
    }
    patas[lado] = { cad, tob };
  }
  g.traverse(m => { if (m.isMesh) m.frustumCulled = false; });
  const BASE = 0.48;                                                   // inclinación del cuerpo (hocico arriba)
  const api = { g, cuerpo, cola: colaG, pecs, patas, zapa, boca: bocaG, dims: { PATA, ZH, H0, BL, RM, s },
    paso: (swing = 0.5) => 4 * (PATA + ZH * 0.5) * Math.sin(swing) * s,
    collar: (out = new THREE.Vector3()) => cuerpo.localToWorld(out.set(0, RM * 0.75, 0.12)),
    anim(t, { walk = null, swing = 0.5, corre = 0, risa = 0, boca = 0, sonrisa = 0.3, salto = 0, mira = [0, 0], sentado = 0, cola = 0.4, k = 0 } = {}) {
      const ph = walk === null ? 0 : walk * 2 * PI, sw = walk === null ? 0 : swing + 0.6 * corre, sn = Math.sin(ph);
      const ja = risa * (0.5 + 0.5 * Math.abs(Math.sin(t * 13 + k)));            // risa: "ja ja ja" con todos los dientes
      const ab = Math.max(boca, ja, sonrisa);                                    // sonrisa: siempre asoman los dientes (lo que dice "tiburón" de frente)
      patas.L.cad.rotation.x = -sw * sn - 1.35 * sentado; patas.R.cad.rotation.x = sw * sn - 1.35 * sentado;
      patas.L.tob.rotation.x = walk === null ? 1.35 * sentado : 0.35 * sw * Math.max(0, Math.cos(ph)); patas.R.tob.rotation.x = walk === null ? 1.35 * sentado : 0.35 * sw * Math.max(0, -Math.cos(ph));
      const bob = walk === null ? 0 : (0.02 + 0.04 * corre) * Math.abs(Math.cos(ph));
      todo.position.y = salto + bob + 0.015 * risa * Math.abs(Math.sin(t * 13 + k)) - (H0 - 0.06) * sentado;
      cuerpo.position.set(0, H0 + 0.13, 0.02);
      cuerpo.rotation.set(-BASE + 0.4 * corre - 0.35 * mira[0] + 0.08 * risa * Math.sin(t * 13 + k) + 0.25 * sentado, 0.4 * mira[1], (walk === null ? 0 : 0.06 * sn) + 0.03 * Math.sin(t * 1.3 + k));
      colaG.rotation.y = cola * 0.35 * Math.sin(t * (walk === null ? 4 : 9) + k);
      for (const [p, sx] of pecs) p.rotation.set(0.1, 0, sx * (0.45 + 0.5 * risa * Math.abs(Math.sin(t * 13 + k)) + 0.35 * corre + (walk === null ? 0 : 0.15 * sn * sx)));
      interior.scale.y = 0.012 + 0.055 * ab; dientesB.position.y = -0.11 * ab; lengua.position.y = -0.01 - 0.04 * ab; dientesB.visible = dientesA.visible = ab > 0.15;
    } };
  api.anim(0);
  return api;
}

// ================================================ PUEBLO DENSO + PAISAJE DE ESCALA (13-dic, itt_sahur) ================================================
// Dos ayudantes ADITIVOS (los episodios que no los llaman no cambian). Todo instanciado: pocas llamadas de dibujo y poca memoria.
const _pq = new THREE.Object3D(), _pc = new THREE.Color();
const _hh = (i, q) => { const s = Math.sin(i * 127.1 + q * 311.7) * 43758.5453; return s - Math.floor(s); };
let _geoTecho = null, _geoCaja = null, _geoBola = null;
/** techo a dos aguas unitario: cumbrera a lo largo de x (largo 1), base 1 en z, alto 1, base en y = 0 */
function geoTecho() { if (_geoTecho) return _geoTecho; const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); g.rotateY(PI / 2); g.computeVertexNormals(); return (_geoTecho = g); }
const geoCaja = () => _geoCaja || (_geoCaja = rbox(1, 1, 1, 0xffffff, { r: 0.06 }).geometry);
const geoBola = () => _geoBola || (_geoBola = new THREE.SphereGeometry(1, 14, 10));
/** InstancedMesh desde una lista [{ p: [x, y, z], s: [sx, sy, sz], ry, rx, c }] (c = color por instancia) */
function _inst(geo, mat, lista, { sombra = false } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, lista.length));
  lista.forEach((q, i) => { _pq.position.set(...q.p); _pq.rotation.set(q.rx || 0, q.ry || 0, 0); _pq.scale.set(...q.s); _pq.updateMatrix(); m.setMatrixAt(i, _pq.matrix); m.setColorAt(i, _pc.set(q.c ?? 0xffffff)); });
  m.count = lista.length; m.castShadow = sombra; m.receiveShadow = true; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  return m;
}
const _blanco = () => toy(0xffffff, { roughness: 0.5 });

/** PUEBLO DENSO recortado en un círculo de radio `radio` (m), como el de los virales del nicho ("in this town everyone lives inside…"):
 *  calles en cuadrícula con vereda, manzanas de pasto, casas de 1-2 pisos variadas (techo a dos aguas, ventanas prendidas, chimeneas),
 *  plaza central con fuente, puestos de feria con toldo a rayas, faroles, árboles redondos, gente (en la plaza y caminando por las
 *  avenidas), un muro bajo en el borde y una torre-portón. Pensado para la tapa de una cabeza/tronco redondo (sahur.cima).
 *  Escala: los vecinitos makeBlocky a 0,42 (~0,45 m) quedan del tamaño de la gente; las casas ~0,5 m de ancho.
 *  o: { calle = 1.8 (paso de la grilla), ancho = 0.36 (calzada), vereda = 0.09, libre = 0.75 (anillo sin casas en el borde: paseo para vecinos),
 *       plaza = 1.15 (radio), casa = 0.52 (ancho), piso = 0.3 (alto de un piso), gente = 70, puestos = 6, muro = color | null,
 *       torre = true, angTorre (rad, dónde va la torre; 0 = +x, -PI/2 = -z), seed = 1, noche = false }
 *  Devuelve un Group (centro en el medio, y = 0 = piso) con  g.update(t)  (gente que camina y salta: llamarlo en el post del plano)
 *  y g.userData.ventanas (material de las ventanas: emissiveIntensity para prenderlas).
 *  Uso:  const pd = puebloDenso(5.3, { libre: 0.8 }); pd.position.y = 0.1; sahur.cima.add(pd);   // y en el plano: pd.update(t) */
export function puebloDenso(radio = 5, o = {}) {
  const { calle = 1.8, ancho = 0.36, vereda = 0.09, libre = 0.75, plaza = 1.15, casa = 0.52, piso = 0.3, gente = 70, puestos = 6,
    muro = 0x8a4b22, torre = true, angTorre = -PI / 2 - 1.25, seed = 1, noche = false } = o;
  const g = new THREE.Group(), RU = radio - libre;
  const tint = c => noche ? new THREE.Color(c).multiply(new THREE.Color(0.4, 0.45, 0.72)).getHex() : c;
  const h = (i, q) => _hh(i + seed * 17.3, q);
  // 1) piso pintado (una sola textura): pasto, calles con vereda y línea punteada, plaza adoquinada, paseo del borde
  const S = 2048, px = v => (v / radio * 0.5 + 0.5) * S, pm = v => v / radio * 0.5 * S;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  x.fillStyle = '#5cbd48'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) { x.fillStyle = h(i, 1) < 0.5 ? 'rgba(20,90,20,.10)' : 'rgba(255,255,160,.10)'; x.beginPath(); x.ellipse(h(i, 2) * S, h(i, 3) * S, 6 + h(i, 4) * 16, 3 + h(i, 5) * 8, h(i, 6) * 3, 0, 7); x.fill(); }
  const K = Math.floor(radio / calle), lineas = []; for (let k = -K; k <= K; k++) lineas.push(k * calle);
  const centros = []; for (let k = -K - 1; k <= K; k++) centros.push(k * calle + calle / 2);
  const calles = (w, col) => { x.fillStyle = col; for (const c of lineas) { const ww = pm(c === 0 ? w * 1.4 : w); x.fillRect(px(c) - ww / 2, 0, ww, S); x.fillRect(0, px(c) - ww / 2, S, ww); } };
  calles(ancho + 2 * vereda, '#e8e1d1'); calles(ancho, '#a4a7ae');
  x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = pm(0.025); x.setLineDash([pm(0.16), pm(0.13)]);
  for (const c of lineas) { x.beginPath(); x.moveTo(px(c), 0); x.lineTo(px(c), S); x.moveTo(0, px(c)); x.lineTo(S, px(c)); x.stroke(); }
  x.setLineDash([]);
  x.fillStyle = '#efe5cf'; x.beginPath(); x.arc(S / 2, S / 2, pm(plaza), 0, 7); x.fill();
  x.strokeStyle = 'rgba(150,128,96,.35)'; x.lineWidth = pm(0.02); for (let r = 0.3; r < plaza; r += 0.2) { x.beginPath(); x.arc(S / 2, S / 2, pm(r), 0, 7); x.stroke(); }
  x.strokeStyle = '#e8e1d1'; x.lineWidth = pm(radio - RU + 0.1); x.beginPath(); x.arc(S / 2, S / 2, pm((radio + RU - 0.1) / 2), 0, 7); x.stroke();
  x.strokeStyle = 'rgba(150,128,96,.45)'; x.lineWidth = pm(0.03); x.beginPath(); x.arc(S / 2, S / 2, pm(RU - 0.05), 0, 7); x.stroke();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(radio, 96), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65, color: tint(0xffffff) }));
  suelo.rotation.x = -PI / 2; suelo.position.y = 0.004; suelo.receiveShadow = true; g.add(suelo);
  // 2) casas (2×2 lugares por manzana: 3 casas y un árbol), árboles, faroles
  const PARED = [0xf3e3c3, 0x6f8fc8, 0xc8664f, 0xf5f1e8, 0x9a7fd0, 0x8fae9a, 0xe9b9a0, 0x4d5d86], TECHO = [0x6a4fa0, 0x2f3d66, 0xc44a3a, 0xe0703a, 0x4f7f5a, 0x8a3a3a];
  const rot = (ox, oz, ry) => [ox * Math.cos(ry) + oz * Math.sin(ry), -ox * Math.sin(ry) + oz * Math.cos(ry)];
  const casas = [], techos = [], puertas = [], vent = [], chim = [], troncos = [], copas = [], postes = [], luces = [];
  const arbol = (X, Z, s = 1) => { const k = troncos.length, hT = 0.2 * s, R = (0.19 + 0.06 * h(k, 7)) * s;
    troncos.push({ p: [X, hT / 2, Z], s: [0.06 * s, hT, 0.06 * s], c: tint(0x7a4a26) });
    copas.push({ p: [X, hT + R * 0.75, Z], s: [R, R * 0.95, R], c: tint([0x4caf3e, 0x5fbf4a, 0x3f9a3a, 0x6cc04a][k % 4]) }); };
  const farol = (X, Z) => { postes.push({ p: [X, 0.21, Z], s: [0.025, 0.42, 0.025], c: tint(0x2f3346) }); luces.push({ p: [X, 0.44, Z], s: [0.065, 0.06, 0.065], c: 0xffffff }); };
  const lado = calle - ancho - 2 * vereda, off = lado / 4;
  let n = 0;
  for (const cx of centros) for (const cz of centros) {
    const hueco = Math.floor(h(n + 3, 9) * 4);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], j) => {
      const X = cx + sx * off, Z = cz + sz * off, r = Math.hypot(X, Z); n++;
      if (r + casa * 0.75 > RU || r < plaza + casa * 0.7) return;
      if (j === hueco) { arbol(X + 0.05 * (h(n, 8) - 0.5), Z, 1); return; }
      const ry = sz > 0 ? 0 : PI, pisos = h(n, 1) < 0.6 ? 2 : 1, H = piso * pisos, w = casa * (0.88 + 0.22 * h(n, 2)), d = casa * 0.92;
      casas.push({ p: [X, H / 2, Z], s: [w, H, d], ry, c: tint(PARED[Math.floor(h(n, 3) * PARED.length)]) });
      techos.push({ p: [X, H, Z], s: [w * 1.12, piso * 0.85, d * 1.16], ry, c: tint(TECHO[Math.floor(h(n, 4) * TECHO.length)]) });
      const [dx, dz] = rot(-w * 0.2, d / 2 + 0.006, ry); puertas.push({ p: [X + dx, piso * 0.31, Z + dz], s: [w * 0.18, piso * 0.62, 0.02], ry, c: tint(0x7a4a2a) });
      for (let f = 0; f < pisos; f++) for (const fx of (f === 0 ? [0.2] : [-0.22, 0.22])) for (const fz of [1, -1]) {
        const [wx, wz] = rot(fx * w, fz * (d / 2 + 0.006), ry); vent.push({ p: [X + wx, piso * (f + 0.55), Z + wz], s: [w * 0.2, piso * 0.34, 0.02], ry }); }
      if (h(n, 5) < 0.55) { const [qx, qz] = rot(w * 0.28, -d * 0.18, ry); chim.push({ p: [X + qx, H + piso * 0.45, Z + qz], s: [w * 0.13, piso * 0.6, w * 0.13], ry, c: tint(0xb5533f) }); }
    });
  }
  const esq = ancho / 2 + vereda * 0.5;
  for (const a of lineas) for (const b of lineas) { if (Math.hypot(a, b) > RU - 0.2 || Math.hypot(a, b) < plaza + 0.2) continue; farol(a + esq, b + esq); }
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * PI * 2; arbol(Math.cos(a) * (plaza - 0.14), Math.sin(a) * (plaza - 0.14), 0.85); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + PI / 8 + 0.2; farol(Math.cos(a) * (plaza - 0.08), Math.sin(a) * (plaza - 0.08)); }
  const matV = new THREE.MeshStandardMaterial({ color: tint(0xfff1b8), emissive: 0xffd76a, emissiveIntensity: noche ? 1.4 : 0.45, roughness: 0.4 });
  const matL = new THREE.MeshStandardMaterial({ color: 0xfff7d6, emissive: 0xffe9a3, emissiveIntensity: noche ? 2 : 0.4 });
  g.add(_inst(geoCaja(), _blanco(), casas, { sombra: true }), _inst(geoTecho(), _blanco(), techos, { sombra: true }), _inst(geoCaja(), _blanco(), puertas),
    _inst(geoCaja(), matV, vent), _inst(geoCaja(), _blanco(), chim), _inst(geoCaja(), _blanco(), troncos), _inst(geoBola(), _blanco(), copas, { sombra: true }),
    _inst(geoCaja(), _blanco(), postes), _inst(geoCaja(), matL, luces));
  // 3) plaza: fuente, bancos, puestos con toldo a rayas
  const fu = new THREE.Group(); g.add(fu);
  fu.add(rcyl(0.4, 0.11, tint(0xd5dde6), { rr: 0.03 }));
  const agua = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.01, 28), toy(tint(0x5fc8ff), { emissive: 0x2a9fe0, emissiveIntensity: 0.35, roughness: 0.15 })); agua.position.y = 0.105; fu.add(agua);
  fu.add(rbox(0.07, 0.3, 0.07, tint(0xd5dde6), { y: 0.25, r: 0.02 })); fu.add(rcyl(0.14, 0.04, tint(0xd5dde6), { y: 0.36, rr: 0.015 }));
  const chorro = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, 0.14, 8), toy(0xbfeaff, { emissive: 0x7fd0ff, emissiveIntensity: 0.4, transparent: true, opacity: 0.8 })); chorro.position.y = 0.46; fu.add(chorro);
  const bancos = []; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + 0.5; bancos.push({ p: [Math.cos(a) * 0.62, 0.04, Math.sin(a) * 0.62], s: [0.2, 0.05, 0.07], ry: -a + PI / 2, c: tint(0xb9783f) }); }
  g.add(_inst(geoCaja(), _blanco(), bancos));
  const rayas = col => { const c2 = document.createElement('canvas'); c2.width = 128; c2.height = 16; const q = c2.getContext('2d'); for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#ffffff' : col; q.fillRect(i * 16, 0, 16, 16); }
    const t = new THREE.CanvasTexture(c2); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, color: tint(0xffffff) }); };
  const toldos = [[], [], []], mostr = [];
  for (let i = 0; i < puestos; i++) { const a = (i + 0.5) / puestos * PI * 2 + PI / 4 / puestos, r = plaza - 0.42, X = Math.cos(a) * r, Z = Math.sin(a) * r, ry = -a - PI / 2;
    mostr.push({ p: [X, 0.08, Z], s: [0.34, 0.16, 0.14], ry, c: tint(0xc98a52) });
    toldos[i % 3].push({ p: [X, 0.27, Z], s: [0.4, 0.025, 0.26], ry, c: 0xffffff }); }
  g.add(_inst(geoCaja(), _blanco(), mostr));
  ['#e63946', '#2fa84f', '#3f6fd8'].forEach((col, i) => { if (toldos[i].length) g.add(_inst(geoCaja(), rayas(col), toldos[i])); });
  // 4) muro bajo en el borde y torre-portón
  if (muro !== null) { const N = 84, seg = [], rM = radio - 0.06;
    for (let i = 0; i < N; i++) { const a = i / N * PI * 2, pilar = i % 6 === 0, alto = pilar ? 0.24 : 0.15;
      seg.push({ p: [Math.cos(a) * rM, alto / 2, Math.sin(a) * rM], s: [2 * PI * rM / N * (pilar ? 0.6 : 1.04), alto, pilar ? 0.14 : 0.09], ry: -a + PI / 2, c: tint(pilar ? 0x6e3a1a : muro) }); }
    g.add(_inst(geoCaja(), _blanco(), seg, { sombra: true })); }
  if (torre) { const T = new THREE.Group(), rT = radio - 0.32; T.position.set(Math.cos(angTorre) * rT, 0, Math.sin(angTorre) * rT); T.rotation.y = -angTorre - PI / 2; g.add(T);
    for (const [lx, lz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) T.add(rbox(0.035, 1.0, 0.035, tint(0x3a3f52), { x: lx, y: 0.5, z: lz }));
    T.add(rbox(0.46, 0.3, 0.46, tint(0xe9e2d6), { y: 1.12, r: 0.02 })); T.add(rbox(0.3, 0.12, 0.02, tint(0x2a2f3e), { y: 1.14, z: 0.235, shadow: false }));
    const tt = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.26, 4), toy(tint(0xd8423a))); tt.rotation.y = PI / 4; tt.position.y = 1.4; tt.castShadow = true; T.add(tt);
    for (const s of [-1, 1]) T.add(rbox(0.16, 0.5, 0.16, tint(0x5a5f72), { x: 0.55 * s + 0.62, y: 0.25, r: 0.02 }));
    T.add(rbox(0.94, 0.12, 0.16, tint(0x5a5f72), { x: 0.62, y: 0.52, r: 0.02 })); T.add(rbox(0.8, 0.4, 0.04, tint(0x2a2a33), { x: 0.62, y: 0.2 })); }
  // 5) gente: muñequitos instanciados (cuerpo + cabeza) en la plaza y caminando por las avenidas
  const P = [], CAM = [0xe63946, 0x3fa7d6, 0xffd23a, 0x8cc76a, 0xb96bff, 0xff8a1f, 0xffffff, 0x2a9d8f], PIEL = [0xf5cfae, 0xe8b186, 0xc68642, 0x8d5524];
  for (let i = 0; i < gente; i++) { const q = i / gente;
    if (q < 0.5) { const a = h(i, 21) * PI * 2, r = 0.5 + h(i, 22) * (plaza - 0.62); P.push({ modo: 0, x: Math.cos(a) * r, z: Math.sin(a) * r, ph: h(i, 23) * 6, ry: h(i, 24) * 6 }); }
    else { const eje = i % 2, carril = (h(i, 25) < 0.5 ? -1 : 1) * (ancho * 0.7 + vereda * 0.5) * 0.5, L = Math.sqrt(Math.max(0.1, RU * RU - carril * carril)) - 0.1;
      P.push({ modo: 1, eje, carril, L, s0: (h(i, 26) * 2 - 1) * L, v: (h(i, 27) < 0.5 ? -1 : 1) * (0.18 + 0.12 * h(i, 28)), ph: h(i, 29) * 6 }); }
    P[i].cc = tint(CAM[Math.floor(h(i, 30) * CAM.length)]); P[i].cp = tint(PIEL[Math.floor(h(i, 31) * PIEL.length)]); }
  const mC = new THREE.InstancedMesh(geoCaja(), _blanco(), Math.max(1, gente)), mK = new THREE.InstancedMesh(geoCaja(), _blanco(), Math.max(1, gente));
  P.forEach((p, i) => { mC.setColorAt(i, _pc.set(p.cc)); mK.setColorAt(i, _pc.set(p.cp)); }); mC.castShadow = true; mC.count = mK.count = gente; g.add(mC, mK);
  const update = (t = 0) => { P.forEach((p, i) => { let X, Z, ry, y;
      if (p.modo === 0) { X = p.x; Z = p.z; ry = p.ry; y = 0.03 * Math.max(0, Math.sin(t * 6 + p.ph)); }
      else { const s = ((p.s0 + p.v * t + p.L) % (2 * p.L) + 2 * p.L) % (2 * p.L) - p.L; X = p.eje ? s : p.carril; Z = p.eje ? p.carril : s; ry = p.eje ? (p.v > 0 ? PI / 2 : -PI / 2) : (p.v > 0 ? 0 : PI); y = 0.012 * Math.abs(Math.sin(t * 9 + p.ph)); }
      _pq.position.set(X, y + 0.13, Z); _pq.rotation.set(0, ry, 0); _pq.scale.set(0.12, 0.26, 0.09); _pq.updateMatrix(); mC.setMatrixAt(i, _pq.matrix);
      _pq.position.y = y + 0.33; _pq.scale.set(0.13, 0.13, 0.13); _pq.updateMatrix(); mK.setMatrixAt(i, _pq.matrix); });
    mC.instanceMatrix.needsUpdate = mK.instanceMatrix.needsUpdate = true; chorro.scale.y = 1 + 0.15 * Math.sin(t * 11); };
  update(0);
  g.update = update; g.userData.ventanas = matV; g.userData.radioUtil = RU;
  return g;
}

/** PAISAJE DE ESCALA para un gigante (pensado para ~55 m): arbolitos en grupos (4-9 m: a la altura del tobillo), granjas lejanas con
 *  campos sembrados, cerros bajos en el horizonte (que en cuadro le lleguen a la cintura/pecho), una ruta con alambrado y un río que
 *  se pierden a lo lejos. Todo instanciado salvo las granjas (pocas mallas, con geometría y materiales compartidos).
 *  o: { centro: [x, z] (dónde suele estar el gigante), evitar: [{ x, z, r } | { banda: [z0, z1] }] (lo que queda despejado: carteles,
 *       carpa, loma, caminos…), grupos = 26, rMin = 50, rMax = 240, alto = [4, 9], granjas = 5, rGranja = [170, 330],
 *       cerros = 18, rCerro = [330, 470], altoCerro = [32, 58], ruta: { desde: [x, z], hacia: [x, z], ancho = 8, alambrado = true } | null,
 *       rio: { puntos: [[x, z], …], ancho = 12 } | null, noche = false, seed = 1 }
 *  Devuelve un Group: agregarlo al grupo del set del campo. En los planos que tienen que quedar despejados (a nivel del piso, la carpa):
 *  group.visible = false.
 *  Uso: const pai = paisajeEscala({ centro: [SAH.x, SAH.z], evitar: [{ x: CARPA.x, z: CARPA.z, r: 28 }, { banda: [6, 22] }] }); set.group.add(pai); */
export function paisajeEscala(o = {}) {
  const { centro = [0, 0], evitar = [], grupos = 26, rMin = 50, rMax = 240, alto = [4, 9], granjas = 5, rGranja = [170, 330],
    cerros = 18, rCerro = [330, 470], altoCerro = [32, 58], ruta = null, rio = null, noche = false, seed = 1 } = o;
  const g = new THREE.Group(), h = (i, q) => _hh(i + seed * 31.7, q);
  const tint = c => noche ? new THREE.Color(c).multiply(new THREE.Color(0.36, 0.42, 0.72)).getHex() : c;
  const libre = (x, z, m = 0) => evitar.every(e => e.banda ? (z < e.banda[0] - m || z > e.banda[1] + m) : Math.hypot(x - e.x, z - e.z) > e.r + m);
  const troncos = [], copas = [];
  const arbol = (x, z, hT, k) => { troncos.push({ p: [x, hT * 0.22, z], s: [0.55 * hT / 6, hT * 0.45, 0.55 * hT / 6], c: tint(0x7a4a26) });
    const w = hT * (0.42 + 0.1 * h(k, 3)); copas.push({ p: [x, hT * 0.62, z], s: [w, w * 0.85, w], c: tint([0x4caf3e, 0x5fbf4a, 0x3f9a3a, 0x6cc04a][k % 4]) });
    copas.push({ p: [x + w * 0.45 * (h(k, 4) - 0.5), hT * 0.62 + w * 0.6, z + w * 0.4 * (h(k, 5) - 0.5)], s: [w * 0.62, w * 0.55, w * 0.62], c: tint([0x5fbf4a, 0x6cc04a, 0x4caf3e, 0x78c850][k % 4]) }); };
  // 1) arbolitos en grupos
  let k = 0;
  for (let c = 0; c < grupos; c++) { let cx = 0, cz = 0, ok = false;
    for (let intento = 0; intento < 8 && !ok; intento++) { const a = h(c * 9 + intento, 1) * PI * 2, r = rMin + (rMax - rMin) * Math.sqrt(h(c * 9 + intento, 2));
      cx = centro[0] + Math.cos(a) * r; cz = centro[1] + Math.sin(a) * r; ok = libre(cx, cz, 12); }
    if (!ok) continue;
    const nT = 5 + Math.floor(h(c, 6) * 8), rg = 5 + h(c, 7) * 9;
    for (let i = 0; i < nT; i++) { const a = h(k, 8) * PI * 2, r = rg * Math.sqrt(h(k, 9)), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (libre(x, z)) arbol(x, z, alto[0] + (alto[1] - alto[0]) * h(k, 10), k); k++; } }
  // 2) granjas: casa, granero rojo, silo y campos sembrados a rayas
  const campoTex = (a, b) => { const c2 = document.createElement('canvas'); c2.width = 64; c2.height = 64; const q = c2.getContext('2d'); for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? a : b; q.fillRect(0, i * 8, 64, 8); }
    const t = new THREE.CanvasTexture(c2); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 5); return t; };
  const CAMPOS = [['#e9c75a', '#d8b347'], ['#8fcf5a', '#7dbd4c'], ['#b88a5a', '#a87a4c'], ['#c9e06a', '#b6cf5c']].map(([a, b]) => new THREE.MeshStandardMaterial({ map: campoTex(a, b), roughness: 0.85, color: tint(0xffffff), polygonOffset: true, polygonOffsetFactor: -2 }));
  const caja = (G_, w, hh, d, col, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geoCaja(), toy(tint(col))); m.scale.set(w, hh, d); m.position.set(x, y + hh / 2, z); m.receiveShadow = true; G_.add(m); return m; };
  const techo = (G_, w, hh, d, col, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geoTecho(), toy(tint(col))); m.scale.set(w, hh, d); m.position.set(x, y, z); G_.add(m); return m; };
  for (let f = 0; f < granjas; f++) { let x = 0, z = 0, ok = false;
    for (let intento = 0; intento < 10 && !ok; intento++) { const a = (f + h(f * 5 + intento, 11) * 0.8) / granjas * PI * 2, r = rGranja[0] + (rGranja[1] - rGranja[0]) * h(f * 5 + intento, 12);
      x = centro[0] + Math.cos(a) * r; z = centro[1] + Math.sin(a) * r; ok = libre(x, z, 40); }
    if (!ok) continue;
    const F = new THREE.Group(); F.position.set(x, 0, z); F.rotation.y = h(f, 13) * PI; g.add(F); F.updateMatrixWorld(true);
    caja(F, 9, 6, 8, [0xf5f1e8, 0xf3e3c3, 0x9fc4e8][f % 3]); techo(F, 10, 4, 9.4, [0xc44a3a, 0x2f3d66, 0x6a4fa0][f % 3], 0, 6, 0);
    caja(F, 12, 8, 16, 0xc23b32, 18, 0, -2); techo(F, 13, 5, 17, 0x5a2f2a, 18, 8, -2).rotation.y = PI / 2; caja(F, 4.5, 5.5, 0.3, 0xffffff, 18, 0, 6.1);
    const silo = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 15, 16), toy(tint(0xcfd8e3))); silo.position.set(27, 7.5, -8); F.add(silo);
    const dom = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 8, 0, PI * 2, 0, PI / 2), toy(tint(0x9aa5b4))); dom.position.set(27, 15, -8); F.add(dom);
    for (let j = 0; j < 3; j++) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(38 + 14 * h(f * 3 + j, 14), 60 + 20 * h(f * 3 + j, 15)), CAMPOS[(f + j) % 4]); pl.rotation.x = -PI / 2; pl.position.set(-30 + j * 46, 0.05, 40 + 8 * j); pl.receiveShadow = true; F.add(pl); }
    for (let j = 0; j < 6; j++) { const wp = F.localToWorld(new THREE.Vector3(-14 + 6 * h(f * 7 + j, 16), 0, -12 + 22 * h(f * 7 + j, 17))); arbol(wp.x, wp.z, 6 + 3 * h(j, 18), k++); }
  }
  g.add(_inst(geoCaja(), _blanco(), troncos), _inst(geoBola(), _blanco(), copas));
  // 3) cerros bajos (anillo)
  const CER = [0x6fae6a, 0x79b878, 0x5f9f66, 0x86bf7a], cer = [];
  for (let i = 0; i < cerros; i++) { const a = (i + h(i, 19) * 0.6) / cerros * PI * 2, r = rCerro[0] + (rCerro[1] - rCerro[0]) * h(i, 20), al = altoCerro[0] + (altoCerro[1] - altoCerro[0]) * h(i, 21), rad = 55 + 45 * h(i, 22);
    cer.push({ p: [centro[0] + Math.cos(a) * r, -al * 0.2, centro[1] + Math.sin(a) * r], s: [rad, al * 1.2, rad * 0.8], ry: a, c: tint(CER[i % 4]) }); }
  g.add(_inst(new THREE.SphereGeometry(1, 24, 12), toy(0xffffff, { roughness: 0.75 }), cer));
  // 4) ruta (con línea punteada) y alambrado
  if (ruta) { const { desde, hacia, ancho = 8, alambrado = true } = ruta, dx = hacia[0] - desde[0], dz = hacia[1] - desde[1], L = Math.hypot(dx, dz);
    const R = new THREE.Group(); R.position.set((desde[0] + hacia[0]) / 2, 0, (desde[1] + hacia[1]) / 2); R.rotation.y = Math.atan2(dx, dz); g.add(R);
    const c2 = document.createElement('canvas'); c2.width = 64; c2.height = 256; const q = c2.getContext('2d'); q.fillStyle = '#8d9099'; q.fillRect(0, 0, 64, 256);
    q.fillStyle = '#f2f2f2'; q.fillRect(2, 0, 3, 256); q.fillRect(59, 0, 3, 256); q.fillStyle = '#ffd23a'; q.fillRect(30, 0, 4, 128);
    const t = new THREE.CanvasTexture(c2); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, L / 24); t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, L), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, color: tint(0xffffff), polygonOffset: true, polygonOffsetFactor: -3 }));
    m.rotation.x = -PI / 2; m.position.y = 0.06; m.receiveShadow = true; R.add(m);
    const banq = new THREE.Mesh(new THREE.PlaneGeometry(ancho + 4, L), new THREE.MeshStandardMaterial({ color: tint(0xcbb592), roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }));
    banq.rotation.x = -PI / 2; banq.position.y = 0.04; R.add(banq);
    if (alambrado) { const xs = ancho / 2 + 5, post = []; for (let s = -L / 2; s < L / 2; s += 8) post.push({ p: [xs, 1.1, s], s: [0.35, 2.2, 0.35], c: tint(0x8a5a33) });
      R.add(_inst(geoCaja(), _blanco(), post)); for (const y of [0.9, 1.8]) { const a = new THREE.Mesh(geoCaja(), toy(tint(0xb9a07a))); a.scale.set(0.12, 0.12, L); a.position.set(xs, y, 0); R.add(a); } } }
  // 5) río (cinta suave por los puntos)
  if (rio && rio.puntos && rio.puntos.length > 1) { const an = rio.ancho ?? 12, cur = new THREE.CatmullRomCurve3(rio.puntos.map(([x, z]) => new THREE.Vector3(x, 0, z))), N = 240;
    const pos = [], idx = [], uv = [];
    for (let i = 0; i <= N; i++) { const u = i / N, p = cur.getPoint(u), tg = cur.getTangent(u), nx = -tg.z, nz = tg.x, w = an * (0.85 + 0.3 * Math.sin(u * 23));
      pos.push(p.x + nx * w / 2, 0.08, p.z + nz * w / 2, p.x - nx * w / 2, 0.08, p.z - nz * w / 2); uv.push(0, u, 1, u);
      if (i < N) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const rm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: tint(0x4fb6e8), emissive: tint(0x1f7fc0), emissiveIntensity: 0.25, roughness: 0.2, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 }));
    rm.receiveShadow = true; g.add(rm); }
  return g;
}

// =====================================================================================================================
// LA FIGURA (itt_sombra, lookdev 14-dic-2026). Lo ÚNICO del pueblo que NO es de bloques: anatomía humana adulta real, negro mate
// absoluto (MeshBasicMaterial: no recibe luces ni reflejos, se lee como un recorte), ojos rojos que brillan y sonrisa blanca fina.
// Diseño propio: sin traje, sin sombrero, sin tentáculos, con cara (ojos + sonrisa). Siempre quieta. Lámina: revision/inthistown/lookdev_sombra/.
//   const fig = crearFigura({ alto: 1.9, flaco: 1, brazos: 1, sonrisa: 1 });   // alto en metros (Lola ~1,08, vecino ~1,3)
//   scene.add(fig.g); fig.g.position.set(x, 0, z); fig.g.rotation.y = giro;   // mira a +z, pies en y = 0
//   fig.pose('quieta' | 'inclina' | 'mano');          // poses armadas (FIGURA_POSES); o un objeto con ángulos sueltos (se suma a 'quieta'):
//     fig.pose({ cabeza: [x, y, z], cuello, torso, hombroR: [x, y, z], codoR: flexión, munecaR: [x, y, z], dedosR: { curva, abre },
//                piernaL: [x, y, z], rodillaL: flexión })
//   fig.mira(camera.position);                         // gira cuello y cabeza hacia un punto del mundo (llamar después de pose; con tope)
//   fig.brillo(k);                                     // 0..1 intensidad de ojos, halo y sonrisa (glitch, "apagarla")
//   fig.j = articulaciones (THREE.Group): cadera, torso, cuello, cabeza, hombroL/R, codoL/R, munecaL/R, piernaL/R, rodillaL/R,
//           tobilloL/R, palmaL/R (marco de la mano: la palma mira a +z local), dedosL/R[d][f] (d: 0 pulgar .. 4 meñique; f: falange 0..2). rotation.x negativa = flexiona hacia adelante.
//   CUERPO ELEGIDO por el usuario (14-dic): variante B = crearFigura({ flaco: 0.8, brazos: 1.1 }).
//   cara: 'final' (por defecto: cuencas hundidas con pupila roja + boca de oreja a oreja con dientes afilados), 'sonrisa', 'cuencas',
//         'clasica' (la del primer sketch: almendras rojas + sonrisa blanca fina).
//   opts: alto, flaco (<1 más flaca), brazos (largo), sonrisa (ancho), ojos (tamaño), color, niebla (false = sigue negra a lo
//         lejos aunque haya niebla), sombra (proyecta sombra), halo (intensidad del brillo rojo alrededor de los ojos).
// Convenciones: lado R = -x (como makeBlocky). Medidas pensadas para 1,9 m y escaladas con alto/1.9.
// =====================================================================================================================
let _figHalo = null;
function _texHalo() {
  if (_figHalo) return _figHalo;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  _figHalo = new THREE.CanvasTexture(c); _figHalo.colorSpace = THREE.SRGBColorSpace; return _figHalo;
}
/** Miembro afinado con puntas redondas: de y = 0 (radio r1) a y = -largo (radio r2); `panza` engrosa el tramo de arriba (músculo). */
function _miembroGeo(largo, r1, r2, panza = 0, seg = 14) {
  const p = [];
  for (let i = 0; i <= 6; i++) { const a = PI / 2 - (i / 6) * (PI / 2); p.push(new THREE.Vector2(r1 * Math.cos(a), r1 * Math.sin(a))); }
  const n = 8; for (let i = 1; i < n; i++) { const u = i / n, r = r1 + (r2 - r1) * u + panza * Math.sin(PI * Math.min(1, u * 1.6)) * (1 - u); p.push(new THREE.Vector2(r, -largo * u)); }
  for (let i = 0; i <= 6; i++) { const a = -(i / 6) * (PI / 2); p.push(new THREE.Vector2(Math.max(1e-4, r2 * Math.cos(a)), -largo + r2 * Math.sin(a))); }
  p[0].x = 1e-4; p[p.length - 1].x = 1e-4;
  return new THREE.LatheGeometry(p, seg);
}
/** Forma 2D (lista de [x, y]) proyectada sobre el frente de un elipsoide de radios a, b, c (la cara): queda pegada a la piel. */
function _sobreCara(pts, a, b, c, sep = 0.0015) {
  const geo = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))));
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), q = 1 - (x * x) / (a * a) - (y * y) / (b * b);
    pos.setZ(i, c * Math.sqrt(Math.max(0.02, q)) + sep); }
  pos.needsUpdate = true; geo.computeVertexNormals(); return geo;
}
/** Superficie frontal de la cabeza: z máximo entre varios elipsoides [cx, cy, cz, a, b, c] (cráneo + quijada). */
function _zCara(E) {
  return (x, y) => { let z = -1;
    for (const [cx, cy, cz, a, b, c] of E) { const q = 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2; if (q > 0) z = Math.max(z, cz + c * Math.sqrt(q)); }
    if (z < 0) { const [cx, cy, cz, a, b, c] = E[0]; z = cz + c * Math.sqrt(Math.max(0.02, 1 - ((x - cx) / a) ** 2 - ((y - cy) / b) ** 2)); }
    return z; };
}
/** Banda entre dos curvas arriba(u) y abajo(u) (u de -1 a 1, devuelven [x, y]) en tiritas chicas, pegada a la superficie zs.
 *  Sirve para bocas, almendras, óvalos y dientes (con `abajo` constante = la punta). */
function _banda(arriba, abajo, zs, sep, { n = 24, filas = 3 } = {}) {
  const pos = [], idx = [], F = filas + 1;
  for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, [xa, ya] = arriba(u), [xb, yb] = abajo(u);
    for (let f = 0; f < F; f++) { const k = f / filas, x = xa + (xb - xa) * k, y = ya + (yb - ya) * k; pos.push(x, y, zs(x, y) + sep); }
    if (i < n) for (let f = 0; f < filas; f++) { const a = i * F + f, b = a + F; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); return geo;
}
const _ovalo = (cx, cy, rx, ry, zs, sep, o) => _banda(u => [cx + rx * u, cy + ry * Math.sqrt(Math.max(0, 1 - u * u))], u => [cx + rx * u, cy - ry * Math.sqrt(Math.max(0, 1 - u * u))], zs, sep, o);
/** Caras "monstruo" de la figura (devolución del usuario 14-dic: la clásica no daba miedo). Todo emisivo sin niebla; nada de sangre ni gore.
 *  'final' (POR DEFECTO, elegida por el usuario) = ojos de 'cuencas' + boca de 'sonrisa'.
 *  'sonrisa' = boca de oreja a oreja llena de dientes finos e irregulares + ojitos entrecerrados que disfrutan.
 *  'cuencas' = cuencas hundidas con una pupila roja chiquita al fondo + sonrisa ancha de dientes apretados. */
function _caraMonstruo(tipo, g, E, { ojoM, dienteM, haloM, ojos = 1, sonrisa = 1 }) {
  const zs = _zCara(E), mat = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, fog: false, toneMapped: false, side: THREE.DoubleSide, ...extra });
  const add = (geo, m, orden = 0) => { const o = new THREE.Mesh(geo, m); o.renderOrder = orden; g.add(o); return o; };
  const haloEn = (x, y, s, op = 1) => { const h = new THREE.Sprite(op === 1 ? haloM : Object.assign(haloM.clone(), { opacity: haloM.opacity * op }));
    h.scale.setScalar(s); h.position.set(x, y, zs(x, y) + 0.01); h.renderOrder = 3; g.add(h); return h; };
  let semilla = 11; const rnd = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);
  const tipoOjos = tipo === 'sonrisa' ? 'entrecerrados' : 'cuencas', tipoBoca = tipo === 'cuencas' ? 'apretada' : 'oreja';

  if (tipoOjos === 'cuencas') {                 // cuenca: borde apenas iluminado desde adentro, hueco negro, bruma roja al fondo y pupila chiquita
    const borde = mat(0x3a1414), hueco = mat(0x000000), bruma = mat(0xff2a10, { transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false });
    for (const lado of [-1, 1]) {
      const cx = 0.031 * lado, cy = 0.016, rx = 0.021 * ojos, ry = 0.0165 * ojos, inc = lado * 0.12;   // un poco caídas hacia afuera
      const rot = f => u => { const [x, y] = f(u), dx = x - cx, dy = y - cy; return [cx + dx * Math.cos(inc) - dy * Math.sin(inc), cy + dx * Math.sin(inc) + dy * Math.cos(inc)]; };
      const ov = (sx, sy, dy = 0) => [rot(u => [cx + rx * sx * u, cy + dy + ry * sy * Math.sqrt(Math.max(0, 1 - u * u))]), rot(u => [cx + rx * sx * u, cy + dy - ry * sy * Math.sqrt(Math.max(0, 1 - u * u)) * 1.15])];
      add(_banda(...ov(1.12, 1.14), zs, 0.0010), borde);
      add(_banda(...ov(1.0, 1.0), zs, 0.0016), hueco);
      add(_banda(...ov(0.62, 0.6, -0.002), zs, 0.0021), bruma, 2); add(_banda(...ov(0.34, 0.34, -0.003), zs, 0.0023), bruma, 2);
      const px = cx + 0.002 * lado, py = cy - 0.003;
      add(_ovalo(px, py, 0.0033 * ojos, 0.0033 * ojos, zs, 0.0026), ojoM, 2);
      add(_ovalo(px, py, 0.0012 * ojos, 0.0012 * ojos, zs, 0.003), mat(0xffd2a0), 2);            // centro casi blanco: brilla
      haloEn(px, py, 0.024 * ojos, 0.8);
    }
  } else {                                     // entrecerrados: medialunas ∩ chiquitas, como de alguien que disfruta
    for (const lado of [-1, 1]) { const cx = 0.03 * lado, cy = 0.019, hw = 0.0135 * ojos;
      add(_banda(u => [cx + hw * u, cy + 0.0062 * (1 - u * u) + lado * u * hw * 0.25], u => [cx + hw * u, cy + 0.0018 * (1 - u * u) + lado * u * hw * 0.25], zs, 0.0014), ojoM, 2);
      haloEn(cx, cy + 0.003, 0.05 * ojos); }
  }

  const interior = mat(0x0f0303);
  const fila = (base, punta, n, largo, { gap = 0.12, largos = 0.18 } = {}) => {   // dientes afilados a lo largo de una curva
    for (let i = 0; i < n; i++) { const u0 = -1 + 2 * i / n, u1 = -1 + 2 * (i + 1) / n, ua = u0 + (u1 - u0) * gap * 0.5, ub = u1 - (u1 - u0) * gap * 0.5, um = (ua + ub) / 2;
      const [xa, ya] = base(ua), [xb, yb] = base(ub), [xm, ym] = base(um), [xp, yp] = punta(um);
      const k = largo(um) * (rnd() < largos ? 0.95 + rnd() * 0.15 : 0.35 + rnd() * 0.4), j = (rnd() - 0.5) * 0.25 * (ub - ua) * 0.05;
      const tip = [xm + (xp - xm) * k + j, ym + (yp - ym) * k];
      add(_banda(u => { const t = (u + 1) / 2; return [xa + (xb - xa) * t, ya + (yb - ya) * t]; }, () => tip, zs, 0.0022, { n: 4, filas: 3 }), dienteM, 2); } };
  if (tipoBoca === 'oreja') {                  // boca de oreja a oreja: casi parte la cabeza, las puntas suben hacia los ojos
    const hw = 0.074 * Math.min(1.1, sonrisa), y0 = -0.05, sube = 0.05, abre = 0.036;
    const arr = u => [hw * u, y0 + sube * u * u * u * u + 0.012 * u * u + 0.004 * (1 - u * u)];
    const abj = u => [hw * u, y0 + sube * u * u * u * u + 0.012 * u * u - abre * Math.max(0, 1 - u * u) ** 0.85];
    add(_banda(arr, abj, zs, 0.0012, { n: 48, filas: 4 }), interior, 1);
    fila(u => arr(u * 0.97), u => abj(u * 0.97), 26, () => 1.0, { largos: 0.2 });      // de arriba hacia abajo
    fila(u => abj(u * 0.95), u => arr(u * 0.95), 22, () => 0.8, { largos: 0.12 });     // de abajo hacia arriba (más cortos)
  } else {                                     // apretada: sonrisa ancha, dientes rectos superior/inferior que se tocan en el medio
    const hw = 0.06, y0 = -0.05, sube = 0.022, alto = u => 0.0085 * Math.max(0.15, 1 - u * u) ** 0.5;
    const med = u => [hw * u, y0 + sube * u * u];
    add(_banda(u => [hw * 1.04 * u, med(u)[1] + alto(u) + 0.0015], u => [hw * 1.04 * u, med(u)[1] - alto(u) - 0.0015], zs, 0.0012, { n: 40, filas: 3 }), interior, 1);
    for (const s of [1, -1]) { const n = 16;
      for (let i = 0; i < n; i++) { const u0 = -1 + 2 * i / n + 0.012, u1 = -1 + 2 * (i + 1) / n - 0.012, h = 0.85 + rnd() * 0.25;
        add(_banda(u => { const t = u0 + (u1 - u0) * (u + 1) / 2, [x, y] = med(t); return [x, y + s * alto(t) * h]; },
          u => { const t = u0 + (u1 - u0) * (u + 1) / 2, [x, y] = med(t); return [x, y + s * 0.0006]; }, zs, 0.0022, { n: 4, filas: 2 }), dienteM, 2); } }
  }
}
export const FIGURA_POSES = {
  // quieta: brazos colgando (apenas separados del cuerpo), codos y dedos un poco curvados, cabeza derecha mirando al frente
  quieta: { cabeza: [0, 0, 0], cuello: [0.04, 0, 0], torso: [0, 0, 0], hombroL: [0.04, 0, 0.07], hombroR: [0.04, 0, -0.07], codoL: 0.14, codoR: 0.14,
    munecaL: [0.06, 0, 0], munecaR: [0.06, 0, 0], dedosL: { curva: 0.32, abre: 0.05 }, dedosR: { curva: 0.32, abre: 0.05 },
    piernaL: [0, 0, 0.015], piernaR: [0, 0, -0.015], rodillaL: 0.02, rodillaR: 0.02 },
  // inclinando la cabeza: todo quieto salvo la cabeza ladeada
  inclina: { cabeza: [0.05, 0.08, 0.42], cuello: [0.06, 0, 0.12] },
  // un brazo (el derecho) apenas levantado, hacia adelante y al costado, palma hacia adelante y dedos separados
  mano: { hombroR: [-0.55, 0, -0.32], codoR: 0.42, munecaR: [-0.25, -1.25, 0], dedosR: { curva: 0.12, abre: 0.3 } },
};
export function crearFigura({ alto = 1.9, flaco = 1, brazos = 1, sonrisa = 1, ojos = 1, color = 0x050506, niebla = false, sombra = true, halo = 0.85, cara: tipoCara = 'final' } = {}) {
  const s = alto / 1.9, w = flaco;
  const piel = new THREE.MeshBasicMaterial({ color, fog: niebla });
  const ojoM = new THREE.MeshBasicMaterial({ color: 0xff2414, fog: false, toneMapped: false });
  const dienteM = new THREE.MeshBasicMaterial({ color: 0xfdfcf6, fog: false, toneMapped: false });
  const haloM = new THREE.SpriteMaterial({ map: _texHalo(), color: 0xff2a14, transparent: true, opacity: halo, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
  const malla = (geo, m = piel) => { const o = new THREE.Mesh(geo, m); o.castShadow = sombra && m === piel; return o; };
  const bola = (r, sx = 1, sy = 1, sz = 1) => { const o = malla(new THREE.SphereGeometry(r, 18, 14)); o.scale.set(sx, sy, sz); return o; };
  const grupo = (padre, x = 0, y = 0, z = 0) => { const q = new THREE.Group(); q.position.set(x, y, z); padre.add(q); return q; };
  const palo = (padre, largo, r1, r2, panza = 0) => { const o = malla(_miembroGeo(largo, r1, r2, panza)); padre.add(o); return o; };

  const g = new THREE.Group(), root = new THREE.Group(); root.scale.setScalar(s); g.add(root); const j = {};
  const yCadera = 0.99, muslo = 0.47, pierna = 0.47, brazo = 0.345 * brazos, antebrazo = 0.285 * brazos, anchoHombro = 0.188 * w, anchoCadera = 0.088 * w;
  // ---- pelvis y torso ----
  j.cadera = grupo(root, 0, yCadera, 0);
  const pelvis = bola(0.14 * w, 1, 0.8, 0.72); pelvis.position.y = 0.05; j.cadera.add(pelvis);
  j.torso = grupo(j.cadera, 0, 0.1, 0);
  { const perfil = [[0.0001, -0.04], [0.112, -0.02], [0.118, 0.04], [0.112, 0.12], [0.128, 0.22], [0.152, 0.31], [0.16, 0.37], [0.145, 0.425], [0.1, 0.46], [0.045, 0.475], [0.0001, 0.48]]
      .map(([r, y]) => new THREE.Vector2(r * w, y));
    const t = malla(new THREE.LatheGeometry(perfil, 22)); t.scale.z = 0.6; j.torso.add(t); }
  // ---- cuello y cabeza (cabeza chica: ~1/8 del alto) ----
  j.cuello = grupo(j.torso, 0, 0.455, -0.012);
  { const c = palo(j.cuello, 0.13, 0.036 * w, 0.04 * w); c.rotation.x = PI; c.position.y = -0.02; }
  const A = 0.082, B = 0.118, C = 0.098;
  j.cabeza = grupo(j.cuello, 0, 0.125, 0.008);
  const craneo = bola(1, A, B, C); craneo.position.y = 0.1; j.cabeza.add(craneo);
  const quijada = bola(1, A * 0.78, B * 0.42, C * 0.8); quijada.position.set(0, 0.035, 0.012); j.cabeza.add(quijada);
  // cara: ojos (almendras, punta de afuera un poco arriba) y sonrisa (medialuna fina que se afina en las puntas), pegadas al cráneo
  const cara = grupo(j.cabeza, 0, 0.1, 0);
  if (tipoCara !== 'clasica') {
    const q = quijada.position, k = quijada.scale;
    _caraMonstruo(tipoCara, cara, [[0, 0, 0, A, B, C], [q.x, q.y - 0.1, q.z, k.x, k.y, k.z]], { ojoM, dienteM, haloM, ojos, sonrisa });
  } else {
  for (const lado of [-1, 1]) {
    const ex = 0.032 * lado, ey = 0.012, ew = 0.0175 * ojos, eh = 0.0072 * ojos, pts = [];
    for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI, x = Math.cos(a) * ew, y = Math.sin(a) * eh * (Math.sin(a) > 0 ? 1 : 0.8);
      pts.push([ex + x, ey + y + lado * x * 0.28]); }
    cara.add(malla(_sobreCara(pts, A, B, C, 0.0012), ojoM));
    const h = new THREE.Sprite(haloM); h.scale.setScalar(0.085 * ojos);
    h.position.set(ex, ey, C * Math.sqrt(Math.max(0.02, 1 - ex * ex / (A * A) - ey * ey / (B * B))) + 0.012); h.renderOrder = 3; cara.add(h);
  }
  { // sonrisa como tira de triángulos chicos (pegada a la curva del cráneo, sin triángulos largos que se hundan en la cabeza)
    const hw = 0.047 * sonrisa, y0 = -0.048, sube = 0.016 + 0.004 * sonrisa, grueso = 0.0055, N = 40, pos = [], idx = [];
    const zc = (x, y) => C * Math.sqrt(Math.max(0.02, 1 - (x * x) / (A * A) - (y * y) / (B * B))) + 0.0012;
    for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, x = u * hw, yc = y0 + sube * u * u, th = grueso * Math.max(0.04, 1 - u * u) ** 0.8;
      const ya = yc + th * 0.35, yb = yc - th; pos.push(x, ya, zc(x, ya), x, yb, zc(x, yb));
      if (i < N) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    const m = malla(geo, dienteM); m.material.side = THREE.DoubleSide; cara.add(m); }
  }
  // ---- brazos y manos (5 dedos de 3 falanges; el pulgar sale del costado de la palma) ----
  const mano = padre => {                                            // marco de la mano: dedos hacia -y, palma mirando a +z, pulgar en +x
    const palma = malla(new THREE.SphereGeometry(1, 16, 12)); palma.scale.set(0.04 * w + 0.004, 0.052, 0.014); palma.position.y = -0.048; padre.add(palma);
    const talon = bola(1, 0.03, 0.022, 0.013); talon.position.set(0.012, -0.02, 0.004); padre.add(talon);
    const dedos = [];
    { const f0 = grupo(padre, 0.03, -0.022, 0.006); palo(f0, 0.048, 0.014, 0.011, 0.003); const f1 = grupo(f0, 0, -0.048, 0); palo(f1, 0.034, 0.0105, 0.0095);
      const f2 = grupo(f1, 0, -0.034, 0); palo(f2, 0.028, 0.0095, 0.0075); dedos.push([f0, f1, f2]); }
    const largos = [0.088, 0.094, 0.085, 0.068], xs = [0.027, 0.009, -0.009, -0.026], rs = [0.0092, 0.0095, 0.009, 0.008];
    for (let d = 0; d < 4; d++) { const L = largos[d], f0 = grupo(padre, xs[d] * (w * 0.6 + 0.4), -0.094, 0), ls = [L * 0.46, L * 0.3, L * 0.24];
      palo(f0, ls[0], rs[d], rs[d] * 0.9); const f1 = grupo(f0, 0, -ls[0], 0); palo(f1, ls[1], rs[d] * 0.9, rs[d] * 0.82);
      const f2 = grupo(f1, 0, -ls[1], 0); palo(f2, ls[2], rs[d] * 0.82, rs[d] * 0.62); dedos.push([f0, f1, f2]); }
    return dedos;
  };
  for (const [L, lado] of [['L', 1], ['R', -1]]) {
    { const cl = grupo(j.torso, 0, 0.432, -0.01); cl.rotation.z = lado * (PI / 2 - 0.13);   // clavícula/trapecio: une el cuello con el hombro
      palo(cl, anchoHombro, 0.05 * w + 0.004, 0.05 * w + 0.006).scale.z = 0.75; }
    const h = j['hombro' + L] = grupo(j.torso, anchoHombro * lado, 0.41, -0.01);
    h.add(bola(0.052 * w + 0.008, 1, 1, 0.9));
    palo(h, brazo, 0.043 * w + 0.004, 0.032 * w + 0.004, 0.006 * w);
    const c = j['codo' + L] = grupo(h, 0, -brazo, 0); c.add(bola(0.033 * w + 0.003));
    palo(c, antebrazo, 0.034 * w + 0.004, 0.022 * w + 0.004, 0.007 * w);
    const m = j['muneca' + L] = grupo(c, 0, -antebrazo, 0);
    const mm = grupo(m); mm.rotation.y = -lado * PI / 2; if (lado < 0) mm.scale.x = -1;   // palma hacia el muslo, pulgar adelante (mano R espejada)
    j['palma' + L] = mm; j['dedos' + L] = mano(mm);
  }
  // ---- piernas ----
  for (const [L, lado] of [['L', 1], ['R', -1]]) {
    const p = j['pierna' + L] = grupo(j.cadera, anchoCadera * lado, 0, 0);
    palo(p, muslo, 0.078 * w + 0.004, 0.048 * w + 0.003, 0.008 * w);
    const r = j['rodilla' + L] = grupo(p, 0, -muslo, 0); r.add(bola(0.047 * w + 0.003));
    palo(r, pierna, 0.05 * w + 0.003, 0.03 * w + 0.002, 0.013 * w);
    const t = j['tobillo' + L] = grupo(r, 0, -pierna, 0);
    const pie = palo(t, 0.22, 0.032, 0.026); pie.rotation.x = -PI / 2 + 0.06; pie.position.set(0, -0.028, -0.055); pie.scale.x = 1.25;
  }
  const BASE = FIGURA_POSES.quieta, _e = (o, v) => { if (v) o.rotation.set(v[0], v[1], v[2]); };
  const aplicar = q => {
    for (const k of ['cabeza', 'cuello', 'torso']) _e(j[k], q[k]);
    for (const L of ['L', 'R']) {
      _e(j['hombro' + L], q['hombro' + L]); if (q['codo' + L] != null) j['codo' + L].rotation.set(-q['codo' + L], 0, 0);
      _e(j['muneca' + L], q['muneca' + L]); _e(j['pierna' + L], q['pierna' + L]);
      if (q['rodilla' + L] != null) { j['rodilla' + L].rotation.set(q['rodilla' + L], 0, 0); j['tobillo' + L].rotation.set(-q['rodilla' + L], 0, 0); }
      const dq = q['dedos' + L]; if (dq) { const cu = dq.curva ?? 0.3, ab = dq.abre ?? 0.05;
        j['dedos' + L].forEach((f, d) => {
          if (d === 0) { f[0].rotation.set(-0.5, 0, 0.55 + ab * 0.9); f[1].rotation.set(-cu * 0.5, 0, 0); f[2].rotation.set(-cu * 0.6, 0, 0); return; }
          f[0].rotation.set(-cu * 0.8, 0, (2.5 - d) * ab * 0.5); f[1].rotation.set(-cu * 1.1, 0, 0); f[2].rotation.set(-cu * 0.9, 0, 0); }); }
    }
  };
  const fig = {
    g, j, dims: { alto, s },
    pose(p = 'quieta') { aplicar(BASE); if (p !== 'quieta') aplicar(typeof p === 'string' ? FIGURA_POSES[p] : p); g.updateMatrixWorld(true); return fig; },
    mira(punto, { tope = 0.7 } = {}) { g.updateMatrixWorld(true); const lp = j.cuello.parent.worldToLocal(punto.clone()), o = j.cuello.position;
      const dx = lp.x - o.x, dy = lp.y - o.y - 0.12, dz = lp.z - o.z, yaw = clamp(Math.atan2(dx, dz), -tope, tope), pitch = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.5, 0.5);
      j.cuello.rotation.y += yaw * 0.45; j.cuello.rotation.x += pitch * 0.4; j.cabeza.rotation.y += yaw * 0.55; j.cabeza.rotation.x += pitch * 0.6; g.updateMatrixWorld(true); return fig; },
    brillo(k = 1) { haloM.opacity = halo * k;ojoM.color.setRGB(Math.max(0.25, k), 0.14 * k, 0.08 * k); dienteM.color.setScalar(0.2 + 0.79 * k); return fig; },
    cabezaMundo(out = new THREE.Vector3()) { return j.cabeza.localToWorld(out.set(0, 0.1, 0)); },
  };
  return fig.pose('quieta');
}
