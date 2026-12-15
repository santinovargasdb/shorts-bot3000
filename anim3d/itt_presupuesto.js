// inthistown #10 — "En este pueblo todos llevan su nombre escrito en la frente… menos yo." (ES y EN: la misma escena)
// Todos los vecinos son el MISMO modelo (sale caro hacer vecinos distintos) y por eso llevan el nombre en la frente. Después vienen
// los recortes, de verdad y frase a frase: les borran los nombres, la fuente deja de tirar agua, las casas pierden el color, los
// árboles pasan a ser conos, a los vecinos les sacan la cara y los brazos hasta que son cajas (una da un discurso). Después vienen
// por Lola: coletas, curitas, un brazo. Una voz de arriba pide elegir entre la música y el huss: prueban sin música (se corta de
// verdad), la devuelven, y sacan el piso, las casas y las cajas. Remate: el huss, que no se toca, trae todo el color un instante.
// Un plano por frase (los "huss huss huss" son tres mini-planos). Todo sale de los tiempos de la voz.
// Los recortes son overrides LOCALES (materiales grises, mallas ocultas, reemplazos): no cambian nada de lib/.
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { plaza, calle, atril, prepararRender } from '/lib/pueblo.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, sombreroDe, sogaDe, faseRitmo, faseGolpes, aire, poseSaltar, globo, sobre, globoPop,
  textoMundo, hud, notaMusical, golpesHuss, inicioTrioHuss, saltitoHuss } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { kiosco: 'KIOSCO', lunes: 'LUNES', martes: 'MARTES', mier: 'MIÉRCOLES', mmm: 'MMMF MM MMM', nombres: ['PANADERO', 'ALCALDESA', 'CARTERO', 'ABUELA', 'VECINO'] },
             en: { kiosco: 'KIOSK', lunes: 'MONDAY', martes: 'TUESDAY', mier: 'WEDNESDAY', mmm: 'MMMF MM MMM', nombres: ['BAKER', 'MAYOR', 'MAILMAN', 'GRANDMA', 'NEIGHBOR'] } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1.25;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const husses = i => (HUSS && HUSS[i]) || E.palabras(i).map(w => w.start + 0.05);
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.y = yaw; };
const sin = Math.sin, cos = Math.cos;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
/** Inicio de la n-ésima palabra de la frase i que coincide EXACTO con alguna de ps. */
const exacta = (i, ps, n = 0) => { const ws = E.palabras(i).filter(w => ps.includes(nrm(w.text))); return ws[n] ? ws[n].start : E.palabra(i, ...ps); };
const finFrase = i => { const ws = E.palabras(i); return ws.length ? ws[ws.length - 1].end : F[i].end; };

// ------------------------------------------------ escenarios ------------------------------------------------
const plz = E.set(plaza(scene, { cartel: TX.kiosco }));
const cal = E.set(calle(scene, { seed: 3 }));
const AT = { x: -0.2, z: -9.0 };                                   // tarima del discurso (plaza, detrás de la fuente)
const tarima = atril({ seed: 9, color: 0x6a4c93 }); tarima.group.position.set(AT.x, 0, AT.z); plz.group.add(tarima.group);
{ const u0 = plz.update; plz.update = t => { u0(t); tarima.update(t); }; }

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
// los vecinos: un solo modelo clonado (misma ropa neutra, misma cara, mismo parpadeo); solo cambia un accesorio mínimo
const CLON = { h: 1.25, skin: 0xe8b186, shirt: 0x9aa7b8, pants: 0x5b6676, shoes: 0x2a2a33, hair: 0x4a3222, pelo: 'calvo', ropa: 'camisa', mangas: 'cortas', seed: 1 };
const clones = [{ ...CLON, gorro: 'chef' }, CLON, CLON, CLON, CLON].map(o => E.actor(makeBlocky(o)));
const hex = m => (m.material && !Array.isArray(m.material) && m.material.color) ? m.material.color.getHex() : -1;
const tamZ = m => { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; return b.max.z - b.min.z; };
const shellDe = c => c.parts.head.children.find(o => !o.isMesh && o.children.some(m => m.isMesh && m.material && m.material.transparent));
const caraDe = c => shellDe(c).children.filter(m => m.isMesh && m.material.transparent);         // [ojos, boca]
// accesorios: gorro de chef (panadero), sombrero (alcaldesa), bolso (cartero)
const ACC = [clones[0].parts.head.children.filter(m => m.isMesh && hex(m) === 0xffffff)];
{ const s = sombreroDe(clones[1], 0x3a2a55); clones[1].parts.head.add(s); s.position.y = clones[1].dims.hH * 0.945; ACC.push([s]); }
{ const D = clones[2].dims, b = G(); b.position.set(D.torW * 0.42, D.tor * 0.2, 0.02); b.add(rbox(0.1, 0.26, 0.3, 0x8a5a3a, { r: 0.03 })); b.add(rbox(0.11, 0.08, 0.31, 0x6b4f3a, { y: 0.1, r: 0.02 }));
  clones[2].parts.torso.add(b); ACC.push([b]); }
// etiqueta con el nombre, pegada a la frente (franja curva sobre la cabeza cilíndrica)
const etiquetaTex = txt => { const c = document.createElement('canvas'); c.width = 1024; c.height = 220; const x = c.getContext('2d');
  x.fillStyle = '#fbfbf7'; x.fillRect(0, 0, 1024, 220); if (txt) { x.fillStyle = '#1e1428'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let px = 170; x.font = `900 ${px}px Montserrat, sans-serif`; const tw = x.measureText(txt).width; if (tw > 780) px *= 780 / tw; x.font = `900 ${px}px Montserrat, sans-serif`; x.fillText(txt, 512, 118); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const TEX_VACIA = etiquetaTex('');
const etiquetas = clones.map((c, i) => { const D = c.dims, HR = D.hW / 2, Lr = 2.3, sh = shellDe(c);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(HR * 1.018, HR * 1.018, D.hH * 0.22, 28, 1, true, -Lr / 2, Lr), new THREE.MeshBasicMaterial({ map: etiquetaTex(TX.nombres[i]) }));
  m.position.y = D.hH * 0.79; sh.add(m); m.userData.tx = m.material.map; return m; });
const C_CARA = clones.map(caraDe);
const L_COL = ['coletaL', 'coletaL2', 'coletaL3', 'coletaR', 'coletaR2', 'coletaR3'].map(n => lola.parts.extra[n]).filter(Boolean);
const L_CUR = ['legL', 'legR'].flatMap(n => lola.parts[n].children.filter(m => m.isMesh && tamZ(m) < 0.01));
const _gris = new Map();
const aGris = m => { if (!m || !m.color) return m; let c = _gris.get(m); if (!c) { const l = m.color.r * 0.3 + m.color.g * 0.59 + m.color.b * 0.11, v = 0.42 + 0.45 * l;
  c = new THREE.MeshStandardMaterial({ color: new THREE.Color(v, v, v * 1.02), roughness: 0.85 }); _gris.set(m, c); } return c; };

// ------------------------------------------------ utilería ------------------------------------------------
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const mmm = E.prop(globo(TX.mmm, { cola: -1, alto: 0.24 }));
const preg = [0, 1, 2].map(() => E.prop(textoMundo('?', { color: '#ffffff', alto: 0.22 })));
const hDia = { lunes: E.prop(hud(TX.lunes, { alto: 0.075, aspecto: 4.2, color: '#ffd23a' })), martes: E.prop(hud(TX.martes, { alto: 0.075, aspecto: 4.2, color: '#ffd23a' })),
  mier: E.prop(hud(TX.mier, { alto: 0.075, aspecto: 5.4, color: '#ffd23a' })) };
// poof: nubecita de cubitos blancos donde algo desaparece
const poofDe = () => { const g = G(), mat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, roughness: 0.8, depthWrite: false });
  for (let i = 0; i < 8; i++) g.add(rbox(0.07, 0.07, 0.07, mat, { r: 0.025, shadow: false })); g.mat = mat; return g; };
const poofs = [0, 1, 2, 3, 4, 5, 6].map(() => E.prop(poofDe()));
function poof(pf, p, t, t0, s = 1) { const u = (t - t0) / 0.38; pf.visible = u >= 0 && u < 1; if (!pf.visible) return; pf.position.copy(p);
  const e = EASE.out(u); pf.children.forEach((m, i) => { const a = i / 8 * 2 * PI + 0.3; m.position.set(cos(a) * 0.17 * s * e, (0.06 * sin(i * 1.7) + 0.05) * s * e, sin(a) * 0.17 * s * e);
    m.scale.setScalar(s * (1.5 - 1.1 * u)); }); pf.mat.opacity = 0.9 * (1 - u); }
// cajas de cartón (lo que queda de los vecinos)
const CAJA = 0.6;
const cajaDe = () => { const g = G(), b = G(); g.add(b); g.b = b; const S = CAJA;
  b.add(rbox(S, S, S, 0xc49a62, { y: S / 2, r: 0.015 }));
  b.add(rbox(S * 1.004, 0.012, 0.13, 0xe9d8ad, { y: S + 0.001, r: 0.003, shadow: false }));
  b.add(rbox(0.13, S * 0.42, 0.012, 0xe9d8ad, { y: S * 0.79, z: S / 2 + 0.002, r: 0.003, shadow: false }));
  b.add(rbox(S * 0.62, 0.008, 0.006, 0x8e6a3c, { y: S * 0.3, z: S / 2 + 0.002, shadow: false }));
  b.add(rbox(S * 0.4, 0.008, 0.006, 0x8e6a3c, { y: S * 0.24, z: S / 2 + 0.002, shadow: false })); return E.prop(g); };
const cajas = clones.map(() => cajaDe());
/** Una caja viva: salta un poquito y "saluda" balanceándose. */
function cajaAnim(cj, t, { x, z, yaw = 0, salta = 1, saluda = 0, k0 = 0, y = 0 }) {
  cj.position.set(x, y, z); cj.rotation.y = yaw; const ph = t * 2.6 + k0, j = Math.abs(sin(ph * PI)) * salta;
  const b = cj.b; b.position.y = 0.07 * j; b.rotation.z = saluda * 0.2 * sin(t * 7.5 + k0); b.rotation.x = 0.03 * sin(t * 2.1);
  const sq = 1 - 0.07 * salta * (1 - j) ** 6; b.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); }
// la queja (papelito en la mano de Lola)
const queja = E.prop((() => { const g = G(); g.add(rbox(0.16, 0.2, 0.01, 0xfffdf4, { r: 0.004 })); for (let i = 0; i < 4; i++) g.add(rbox(0.11, 0.008, 0.012, 0x6a6f8a, { y: 0.06 - i * 0.035, shadow: false })); return g; })());
// haz de luz de "la voz de arriba"
const haz = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 1.0, 9, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff3c0, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
haz.position.y = 4.5; const hazG = G(); hazG.add(haz); E.prop(hazG);
// la elección: nota musical (la música) y globo HUSS
const nota = E.prop(notaMusical({ s: 2.0 }));
const gElige = E.prop(globo('HUSS!', { cola: 1, alto: 0.26 }));
const notaPoof = poofs[3];
const sL = sogaDe(lola, { color: 0xff5a7a }); E.prop(sL.grupo);

// ------------------------------------------------ el pueblo que se abarata ------------------------------------------------
const T = {};
T.borra = E.palabra(7, 'borraron', 'erased');
T.agua = E.palabra(11, 'dejo', 'stopped');
T.gris = E.palabra(13, 'color', 'color');
T.conos = E.palabra(14, 'conos', 'cones');
T.caras = E.palabra(15, 'cara', 'faces');
T.brazos = E.palabra(16, 'brazos', 'arms');
T.cajas = F[17].start;
T.coletas = E.palabra(23, 'coletas', 'pigtails');
T.curitas = E.palabra(24, 'curitas', 'band');
T.brazo = E.palabra(25, 'brazo', 'arm');
T.mCorta = F[30].start + 0.06;                    // la música se corta (la mezcla del episodio lo hace en este mismo momento)
T.mVuelve = finFrase(31);                         // …y vuelve al terminar "Devuélvanla"
T.piso = E.palabra(32, 'piso', 'floor');
T.casas = E.palabra(32, 'casas', 'houses');
T.cajasVa = E.palabra(33, 'cajas', 'boxes');
const G35 = husses(35);
T.fin0 = golpesHuss(inicioTrioHuss(G35))[0]; T.fin1 = G35[2] + 0.5;   // el color vuelve EN el primer ataque del trío final (huss sincronizado)
window.T_EP = T;

function estado(t) {
  if (t >= T.fin0 && t < T.fin1) return { full: true, gris: () => false, conos: () => false, agua: false, piso: false, resto: false, nombres: true, acc: true, cara: true, brazos: true, col: false, cur: false, brazo: false };
  return { full: false, gris: (d = 0) => t >= T.gris + d, conos: (d = 0) => t >= T.conos + d, agua: t >= T.agua, piso: t >= T.piso, resto: t >= T.casas,
    nombres: t < T.borra, acc: t < T.borra, cara: t < T.caras, brazos: t < T.brazos, col: t >= T.coletas, cur: t >= T.curitas, brazo: t >= T.brazo };
}
// clasificación del decorado de cada escenario exterior (casas, árboles, nubes, suelo, resto, gotas de la fuente)
const CONO = toy(0x3c9a48);
function clasificar(s) {
  if (s._cl !== undefined) return s._cl;
  const cl = { casas: [], arboles: [], nubes: [], suelo: [], resto: [], gotas: [], discos: [] };
  for (const o of s.group.children) {
    if (o.isLight || (!o.isMesh && !o.isGroup && !o.isLineSegments)) continue;
    if (o.isGroup) {
      const c0 = o.children[0];
      if (c0 && c0.isMesh && hex(c0) === 0xb9b2a6) { const ms = []; o.traverse(m => { if (m.isMesh) ms.push([m, m.material]); }); cl.casas.push({ g: o, ms, x: o.position.x, z: o.position.z, gris: false }); continue; }
      if (c0 && c0.isMesh && hex(c0) === 0x8a5a33 && o.children[1] && o.children[1].isGroup && o.children.length === 2) {
        c0.geometry.computeBoundingBox(); const bb = c0.geometry.boundingBox, h = (bb.max.y - bb.min.y) / 0.55, ch = h * 0.92;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, ch, 22), CONO); cone.position.y = h * 0.5 + ch / 2 - 0.15; cone.castShadow = true; cone.visible = false; o.add(cone);
        cl.arboles.push({ g: o, top: o.children[1], cone, x: o.position.x, z: o.position.z }); continue; }
      if (c0 && c0.isMesh && c0.material.emissive && c0.material.emissive.getHex() === 0xffffff && c0.material.emissiveIntensity > 0.5) { cl.nubes.push(o); continue; }
      if (Math.abs(o.position.x) < 0.01 && Math.abs(o.position.z + 3.6) < 0.01 && s === plz) o.children.forEach(m => { if (m.isMesh && hex(m) === 0x58c4f5) (m.geometry.type !== 'CylinderGeometry' ? cl.gotas : cl.discos).push(m); });
      cl.resto.push(o); continue;
    }
    const gt = o.geometry && o.geometry.type, pr = o.geometry && o.geometry.parameters || {};
    if (gt === 'PlaneGeometry' || gt === 'RingGeometry' || (gt === 'CylinderGeometry' && pr.radiusTop >= 5) || (gt === 'SphereGeometry' && pr.radius >= 10) || (gt === 'BoxGeometry' && pr.width >= 100)) cl.suelo.push(o);
    else cl.resto.push(o);
  }
  // casas y árboles: se recortan en cascada (de izquierda a derecha, 0,6 s en total)
  const cas = (arr, a = -12, b = 12) => arr.forEach(h => { h.d = 0.6 * clamp((h.x - a) / (b - a), 0, 1); });
  cas(cl.casas); cas(cl.arboles, -14, 14);
  if (s === cal) { let best = null; for (const h of cl.casas) if (Math.abs(h.z + 3.9) < 0.3 && (!best || Math.abs(h.x - 1.0) < Math.abs(best.x - 1.0))) best = h; cl.ref = best; }
  return (s._cl = cl);
}
let T_CAE = null;                                 // el cono que se cae en "Se nota." (se fija más abajo) y queda caído
let HX = 1.0;                                     // x de una casa de referencia de la calle
{ const cl = clasificar(cal); if (cl && cl.ref) HX = cl.ref.x; }
const SECO = toy(0xb3a690);
const BG_VACIO = new THREE.Color(0xa0a2a8);
function mundo(s, t) {
  const S = estado(t), cl = clasificar(s);
  for (const h of cl.casas) { const g = S.gris(h.d); if (h.gris !== g) { h.gris = g; for (const [m, m0] of h.ms) m.material = g ? (Array.isArray(m0) ? m0.map(aGris) : aGris(m0)) : m0; }
    h.g.visible = !S.resto; }
  for (const a of cl.arboles) { const c = S.conos(a.d); a.top.visible = !c; a.cone.visible = c; a.g.visible = !S.resto; }
  for (const m of cl.suelo) m.visible = !S.piso;
  for (const o of cl.resto) o.visible = !S.resto;
  for (const n of cl.nubes) n.visible = !S.resto;
  for (const m of cl.gotas) m.visible = !S.agua;
  for (const m of cl.discos) { if (!m.userData.m0) m.userData.m0 = m.material; m.material = S.agua ? SECO : m.userData.m0; }
  if (s === cal && T_CAE !== null) { if (cl.cae === undefined) { let b = null; for (const a of cl.arboles) { const d = Math.abs(a.x - (HX - 3.7)) + (a.z > -3 ? 99 : 0) + (a.z < -7.5 ? 3 : 0); if (!b || d < b.d) b = { a, d }; } cl.cae = b ? b.a : null; }
    if (cl.cae) { const e = S.full ? 0 : EASE.in(lin(t, T_CAE, T_CAE + 0.45)); cl.cae.g.rotation.z = -1.45 * e + (e >= 1 ? 0.04 * Math.exp(-6 * (t - T_CAE - 0.45)) * sin(30 * (t - T_CAE)) : 0); } }
  if (S.piso) { scene.background = BG_VACIO; scene.fog = null; } else s.activar();
  // personajes
  L_COL.forEach(o => { o.visible = !S.col; }); L_CUR.forEach(m => { m.visible = !S.cur; }); lola.parts.armL.visible = !S.brazo;
  if (lola.parts.extra.sombra) lola.parts.extra.sombra.visible = !S.piso;
  clones.forEach((c, i) => { etiquetas[i].material.map = S.nombres ? etiquetas[i].userData.tx : TEX_VACIA; C_CARA[i].forEach(m => { m.visible = S.cara; });
    c.parts.armL.visible = c.parts.armR.visible = S.brazos; });
  ACC.forEach(list => list.forEach(o => { o.visible = S.acc; }));
}
const plano = d => { const p0 = d.post; d.post = (t, u, kk, dd) => { if (p0) p0(t, u, kk, dd); mundo(d.set, t); }; return E.plano(d); };

// ------------------------------------------------ ayudantes ------------------------------------------------
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
/** Tres mini-planos para un "huss huss huss". on(t, j, u, kk) / post(t, j). */
function trioHuss(i, base, cams, on, post, { amp = 0.03, vol = 0.55 } = {}) {
  const Gs = husses(i), gs = golpesHuss(inicioTrioHuss(Gs)), ini = gs;          // HUSS SINCRONIZADO: cada corte cae EN un ataque
  Gs.forEach(g => { sfx(g, 'pop', vol); sfx(g + 0.03, 'puff', 0.3); });         // efectos: los mismos tiempos de antes (el audio no cambia)
  cams.forEach((cam, j) => plano({ ...base, t: ini[j], cam, golpes: [[gs[j], amp]],
    on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  return { Gs, gs, ini };
}
const lolaIdle = (t, extra = {}) => ({ ...ANIM.idle(t), ...extra });
const viaje = (a, b, e) => ({ pos: a.pos.map((v, i) => lerp(v, b.pos[i], e)), look: a.look.map((v, i) => lerp(v, b.look[i], e)), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll || 0, b.roll || 0, e) });
const habla = (c, t, k = 0, base = 'feliz') => c.setFace(Math.floor(t * 7 + k) % 2 ? 'hablando' : base);
/** Plano de un personaje de frente (mirando a +z rotado por yaw): la cara en el tercio de arriba (el subtítulo cae en el pecho).
 *  ref = altura de referencia de la cara (Lola 1,1; adultos 1,3). */
function cara(p, { d = 1.7, lado = 0.25, alto = 1.06, fov = 40, acerca = 0.16, yaw = 0, sube = 0, ref = 1.1, y0 = 0 } = {}) {
  d = Math.max(d, 1.68); const hh = d * E.alejar * Math.tan(fov * PI / 360), mira = ref + y0 - 0.45 * hh + sube;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, alto + y0, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, mira, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, mira + 0.004, p.z], fov }];
}
/** Pone o junto a la cabeza de c, corrido `lado` metros a la derecha de la pantalla y `sube` hacia arriba, de frente a cámara. */
function junto(o, c, lado, sube) { c.headTop(_b); _c.set(1, 0, 0).applyQuaternion(camera.quaternion); o.position.copy(_b).addScaledVector(_c, lado); o.position.y += sube; o.quaternion.copy(camera.quaternion); }
const dia = (h, t, t0, t1) => { const e = Math.min(EASE.back(lin(t, t0, t0 + 0.2)), 1 - lin(t, t1 - 0.15, t1)); h.visible = e > 0.001; if (h.visible) h.poner(camera, 0, 0.78, { escala: Math.max(0.001, e) }); };

// ================================================ PLANOS ================================================
// ---- PLAZA: los clones con su nombre en la frente (gancho) ----
const FC = { x: 0, z: -3.6 };
const LF = { x: -0.8, z: 2.6 };                                       // Lola, en el medio de los vecinos (y el vacío y el remate)
const CR = [[-1.0, -0.95], [-0.45, -1.4], [0.45, -1.4], [1.0, -0.95], [0, -1.85]].map(([dx, dz]) => ({ x: LF.x + dx, z: LF.z + dz }));
/** Los clones parados igual, moviéndose A LA VEZ (misma pose, misma fase). modo: 'idle' | 'saluda' | 'frente' (se tocan la frente) | 'festeja'. */
function clonesHoy(t, modo = 'idle', gs = null) {     // gs: festejan con un saltito por huss (huss sincronizado)
  clones.forEach((c, i) => { put(c, CR[i].x, CR[i].z, 0.12 * Math.sign(LF.x - CR[i].x)); c.setFace(modo === 'festeja' ? 'risa' : modo === 'frente' ? 'sorprendida' : 'feliz');
    const p = modo === 'saluda' ? { ...ANIM.idle(t, 0), ...ANIM.wave(t, 0) } : modo === 'frente' ? { ...ANIM.idle(t, 0), armR: [-2.35, 0, 0.42], head: [-0.05, 0, 0] }
      : modo === 'festeja' ? { ...ANIM.cheer(t, 0), ...(gs ? saltitoHuss(t, gs, { alto: 0.06, aplaste: 0.12 }) : { y: 0.05 * Math.abs(sin(t * 7)) }) } : { ...ANIM.idle(t, 0), head: [0.02, 0.18 * sin(t * 0.9), 0] };
    c.pose(p); });
}
// HUSS SINCRONIZADO (11-dic): la fase de la soga de Lola (poseSaltar: x,5 = soga abajo con Lola arriba, x,75 = pies en el piso).
// Hasta 1 s antes del primer trío, el ritmo de siempre (2,1 vueltas/s); después se acomoda para ATERRIZAR (x,75) en cada ataque
// del trío (un saltito por huss); después del tercero se queda parada y la soga termina en el piso.
const g2 = golpesHuss(inicioTrioHuss(husses(2)));
const T_A = g2[0] - 1.0, N0 = Math.round(2.1 * g2[0] - 0.75) + 0.75;
function faseLola(t, soga = false) {
  if (t <= T_A) return faseRitmo(t, 2.1);
  if (t <= g2[0]) return lerp(2.1 * T_A, N0, (t - T_A) / (g2[0] - T_A));
  if (t <= g2[2]) { const j = t < g2[1] ? 0 : 1; return N0 + j + (t - g2[j]) / (g2[j + 1] - g2[j]); }
  const u = t - g2[2];
  return soga ? N0 + 2 + 0.75 * (1 - Math.exp(-u / 0.15))                 // la soga sigue un poco y queda en el piso, adelante
    : N0 + 2 + 0.25 * sin(PI * Math.min(1, u / 0.2));                       // ella absorbe el último impacto y queda parada
}
const saltaLola = (t, x, z, yaw = 0, o = {}) => { const f = faseLola(t); put(lola, x, z, yaw); lola.pose(poseSaltar(lola, f, t, { h: 0.15, ...o })); return f; };
const girarSoga = t => sL.girar(faseLola(t, true), { vel: 2.1 });
// INTRO (13-dic, FORMULA_PRIMEROS_4S.md): 3 cortes SECOS en 0-4 s, cada uno al empezar una palabra; cámara siempre empujando.
//   P1 0 → "llevan/has"−0,05: AÉREO 3/4 en picado (~39°) de la plaza: los 5 clones iguales en ronda y Lola saltando la soga en el medio;
//      dron hacia adelante: escala +40 % en 0,30 s (ease-out cúbico) y después +6 %/s; roll 0.
//   P2 → "menos/except"−0,05: travelling a la altura de las frentes (las etiquetas), roll 5° (el único inclinado).
//   P3 → frase 1: Lola de frente saltando, push 10 %/s, roll 0.
//   P4 frase 1 → fin del trío: un solo plano de Lola (sin los 3 mini-planos): zoom-punch + temblor en cada huss (E.alDibujar).
const fovMag = (fov, m) => 2 * Math.atan(Math.tan(fov * PI / 360) / m) * 360 / PI;
const push = (c0, rate) => (t, u) => { const c = c0[0]; return { pos: c.pos, look: c.look, fov: fovMag(c.fov ?? 38, 1 + rate * Math.max(0, u)), roll: c.roll || 0 }; };
const T_VERBO = E.palabra(0, 'llevan', 'has') - 0.05;
const T_MENOS = E.palabra(0, 'menos', 'except') - 0.05;
// P1 · aéreo
plano({ t: 0, set: plz, cast: [lola, ...clones], ver: [sL.grupo], zoom: 1,
  on(t) { clonesHoy(t); lola.setFace('feliz'); saltaLola(t, LF.x, LF.z); }, post(t) { girarSoga(t); },
  cam: (t, u) => { const q = clamp(u / 0.3, 0, 1), m = 1 + 0.4 * (1 - (1 - q) ** 3) + 0.06 * Math.max(0, u - 0.3), a = 0.55 + 0.04 * u, R = 5.6 - 0.35 * u, h = 4.7 - 0.25 * u;
    const cx = LF.x, cz = LF.z - 0.8; return { pos: [cx + sin(a) * R, h, cz + cos(a) * R], look: [cx, 0.5, cz], fov: fovMag(50, m), roll: 0 }; } });
sfx(0.03, 'whoosh', 0.3); sfx(0.4, 'pop', 0.2);
// P2 · "…llevan su nombre escrito en la frente…"  (travelling por las etiquetas)
plano({ t: T_VERBO, set: plz, cast: clones, zoom: 1,
  on(t) { clonesHoy(t); },
  cam: (t, u, kk) => { const x = lerp(LF.x - 1.25, LF.x + 0.35, EASE.out(kk)); return { pos: [x, 1.36, LF.z + 0.15], look: [x + 0.1, 1.18, LF.z - 1.4], fov: fovMag(46, 1 + 0.08 * Math.max(0, u)), roll: 0.087 }; } });
// P3 · "…menos yo."  (Lola, sin etiqueta, pícara a cámara)
const T_YO0 = exacta(0, ES ? ['yo'] : ['me']);
plano({ t: T_MENOS, set: plz, cast: [lola, ...clones], ver: [sL.grupo],
  on(t) { clonesHoy(t); const f = saltaLola(t, LF.x, LF.z); lola.setFace(t > T_YO0 ? 'picara' : (aire(f) > 0.3 ? 'risa' : 'feliz')); }, post(t) { girarSoga(t); },
  zoom: 0.85, cam: push(cara(LF, { d: 2.0, lado: 0.25, fov: 44, sube: 0.05 }), 0.10) });
// P4 · "A mí me conocen igual. ¡Huss huss huss!"  (un plano: la saludan todos a la vez; un saltito de soga por huss, punch en cada uno)
const cual = (t, gs, a = 0.03) => { let j = 0; gs.forEach((g, n) => { if (t > g - a) j = n; }); return j; };
let T1_PLANO = F[1].start;
{ const Gs = husses(2);
  plano({ t: F[1].start, set: plz, cast: [lola, ...clones], ver: [sL.grupo, ...gL], zoom: 0.95,
    on(t) { if (t > g2[0] - 0.16) { clonesHoy(t); put(lola, LF.x, LF.z, 0); lola.setFace('grito'); lola.pose(poseSaltar(lola, faseLola(t), t, { h: 0.11, fuerza: 1.1 })); }
      else { clonesHoy(t, 'saluda'); const f = saltaLola(t, LF.x, LF.z, 0.2 * (1 - sm(t, g2[0] - 0.5, g2[0] - 0.16))); lola.setFace(aire(f) > 0.3 ? 'risa' : 'picara'); } },
    post(t) { if (t > g2[0] - 0.16) sL.girar(faseLola(t, true), { vel: 3.2 }); else girarSoga(t);
      if (t >= Gs[0] - 0.03) { const j = cual(t, Gs); gL.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(gL[j], lola, t, Gs[j] - 0.03, Infinity, { sube: 0.02, lado: j % 2 ? -0.2 : 0.2, s: 0.7 }); gL[j].rotateZ(j % 2 ? -0.087 : 0.087); }
      else gL.forEach(b => { b.visible = false; }); },
    cam: cara(LF, { d: 2.0, lado: -0.4, fov: 42, acerca: 0.12, sube: 0.06 }) });
  for (let n = 0; n < 3; n++) sfx(F[1].start + 0.2 + n * 0.3, 'tap', 0.2);
  Gs.forEach(g => { sfx(g, 'pop', 0.55); sfx(g + 0.03, 'puff', 0.3); }); }
/** Zoom-punch del huss (fórmula del nicho) y temblor (fracción del ancho). */
const punchHuss = (t, gs) => gs.reduce((m, g) => { const f = (t - g) * 30; if (f < 0) return m;
  const v = f < 4 ? 0.18 * (1 - (1 - f / 4) ** 3) : f < 10 ? 0.18 : f < 16 ? 0.18 - 0.10 * (f - 10) / 6 : 0.08; return Math.max(m, v); }, 0);
const temblor = (t, gs) => gs.reduce((s, g) => { const f = (t - g) * 30; return f >= 0 && f < 6 ? s + 0.015 * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : s; }, 0);

// ---- por qué llevan el nombre ----
// 3 · "Hoy entendí por qué lo llevan."  (Lola, pensativa; atrás los clones)
plano({ t: F[3].start, set: plz, cast: [lola, ...clones],
  on(t, u, kk) { clonesHoy(t); put(lola, LF.x, LF.z, 0); lola.setFace(kk > 0.5 ? 'picara' : 'neutral'); lola.pose({ ...ANIM.think(t), eyes: [0.4, 0.5] }); },
  cam: cara(LF, { d: 2.0, lado: -0.3, fov: 44, sube: 0.04 }) });
sfx(F[3].start + 0.2, 'tap', 0.25);
// 4a · "Son todos iguales."  (travelling por la fila: el mismo cuerpo, el mismo gesto, a la vez)   4b · "Mírenlos."  (Lola a cámara, los señala)
const T_MIREN = ES ? E.palabra(4, 'miren') : exacta(4, ['look'], 0);
plano({ t: F[4].start, set: plz, cast: clones, zoom: 1,
  on(t) { clonesHoy(t, 'frente'); clones.forEach(c => c.pose({ ...ANIM.idle(t, 0), ...ANIM.wave(t * 0.6, 0) })); },
  cam: (t, u, kk) => { const x = lerp(LF.x + 1.6, LF.x - 1.6, kk); return { pos: [x, 1.0, LF.z + 0.6], look: [x - 0.3, 0.9, LF.z - 1.2], fov: 48 }; } });
plano({ t: T_MIREN - 0.06, set: plz, cast: [lola, ...clones],
  on(t, u, kk) { clonesHoy(t); put(lola, LF.x, LF.z, 0); lola.setFace('picara'); const d = EASE.back(lin(kk, 0.05, 0.3)); lola.pose(lolaIdle(t, { armR: [-0.35 * d, 0, -1.25 * d], head: [0.02, 0, 0.06] })); },
  cam: cara(LF, { d: 2.05, lado: 0, fov: 44, sube: 0.05 }) });
sfx(T_MIREN, 'pop', 0.3);
// 5a · "Mismo cuerpo."  5b · "Misma cara."  (de cuerpo entero los cinco iguales; después las caras, una al lado de la otra)
const T_MISMA = ES ? exacta(5, ['misma'], 0) : exacta(5, ['same'], 1);
plano({ t: F[5].start, set: plz, cast: clones, zoom: 1,
  on(t) { clonesHoy(t); clones.forEach(c => c.pose({ ...ANIM.idle(t, 0), armR: [-1.4, 0, 0.1], armL: [0, 0, 0.05] })); },
  cam: [{ pos: [LF.x + 0.05, 1.05, LF.z + 2.2], look: [LF.x, 0.75, LF.z - 1.2], fov: 50 }, { pos: [LF.x + 0.05, 1.0, LF.z + 2.0], look: [LF.x, 0.75, LF.z - 1.2], fov: 50 }] });
plano({ t: T_MISMA - 0.06, set: plz, cast: clones, zoom: 1,
  on(t) { clonesHoy(t); },
  cam: (t, u, kk) => { const x = lerp(LF.x + 0.95, LF.x - 0.95, kk); return { pos: [x, 1.36, LF.z + 0.25], look: [x - 0.05, 1.2, LF.z - 1.3], fov: 42 }; } });
sfx(F[5].start + 0.1, 'whoosh', 0.25); sfx(T_MISMA, 'whoosh', 0.25);
// 6 · "Sale caro hacer vecinos distintos."  (a cámara, seca)
plano({ t: F[6].start, set: plz, cast: [lola, ...clones],
  on(t, u, kk) { clonesHoy(t); put(lola, LF.x, LF.z, 0); lola.setFace(kk > 0.4 ? 'aburrida' : 'hablando'); lola.pose(lolaIdle(t, { ...ANIM.shrug(), head: [0.05, 0, 0.1] })); },
  cam: cara(LF, { d: 1.85, lado: 0, fov: 42, acerca: 0.14 }) });
sfx(F[6].start + 0.3, 'tap', 0.25);
// 7 · "El lunes les borraron los nombres."  (en "borraron": las etiquetas quedan en blanco y se van los accesorios)
plano({ t: F[7].start, set: plz, cast: clones, ver: [hDia.lunes, poofs[0], poofs[1], poofs[2]], zoom: 1,
  on(t) { clonesHoy(t); },
  post(t) { dia(hDia.lunes, t, F[7].start + 0.05, F[8].start + 0.05); [1, 2, 3].forEach((i, n) => { clones[i].headTop(_a); _a.y -= 0.06; poof(poofs[n], _a, t, T.borra + 0.04 * n, 0.55); }); },
  cam: [{ pos: [LF.x + 0.1, 1.38, LF.z + 0.5], look: [LF.x + 0.02, 1.2, LF.z - 1.4], fov: 46 }, { pos: [LF.x + 0.08, 1.37, LF.z + 0.38], look: [LF.x + 0.02, 1.2, LF.z - 1.4], fov: 46 }] });
for (let n = 0; n < 3; n++) sfx(T.borra + n * 0.04, 'pop', 0.3); sfx(T.borra + 0.05, 'puff', 0.3);
// 8 · "Sale caro escribir."  (todos se tocan la frente a la vez, perdidos)
plano({ t: F[8].start, set: plz, cast: [lola, ...clones],
  on(t, u, kk) { clonesHoy(t, 'frente'); put(lola, LF.x, LF.z, 0); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [0.04, 0, 0.08] })); },
  cam: [{ pos: [LF.x + 0.9, 1.4, LF.z + 2.6], look: [LF.x, 1.0, LF.z - 1.0], fov: 46 }, { pos: [LF.x + 0.8, 1.38, LF.z + 2.4], look: [LF.x, 1.0, LF.z - 1.0], fov: 46 }] });
// ---- el mismo plano dos veces: ¿alcaldesa o panadero? ----
const LZ = { x: -3.4, z: 2.4 }, CZ = { x: LZ.x + 0.85, z: LZ.z - 0.25 };
const dosPlano = [{ pos: [LZ.x + 0.42, 1.2, LZ.z + 2.85], look: [LZ.x + 0.42, 0.92, LZ.z - 0.15], fov: 48 }, { pos: [LZ.x + 0.42, 1.18, LZ.z + 2.65], look: [LZ.x + 0.42, 0.93, LZ.z - 0.15], fov: 48 }];
const unClon = (t, gesto) => { const c = clones[3]; put(c, CZ.x, CZ.z, -1.35); c.setFace('feliz'); c.pose(gesto === 'si' ? { ...ANIM.idle(t, 0), head: [0.18 * Math.abs(sin(t * 6)), 0, 0] } : { ...ANIM.idle(t, 0), ...ANIM.shrug() }); };
// 9 · "Le pedí pan a la alcaldesa."
plano({ t: F[9].start, set: plz, cast: [lola, clones[3]],
  on(t, u, kk) { unClon(t, 'si'); put(lola, LZ.x, LZ.z, 1.3); habla(lola, t, 0, 'feliz'); lola.pose(lolaIdle(t, { armR: [-1.2, 0, 0.1], head: [-0.05, 0, 0] })); },
  cam: dosPlano });
// 10 · "Le llevé una queja al panadero."  (el MISMO vecino, el mismo plano; Lola con un papelito)
plano({ t: F[10].start, set: plz, cast: [lola, clones[3]], ver: [queja],
  on(t, u, kk) { unClon(t, 'no'); put(lola, LZ.x, LZ.z, 1.3); habla(lola, t, 0, 'enojada'); lola.pose(lolaIdle(t, { armR: [-1.35, 0, 0.1], head: [-0.05, 0, 0] })); },
  post() { lola.hand('R', _a); queja.position.set(_a.x + 0.06, _a.y + 0.08, _a.z); queja.rotation.set(0, 1.3 - PI / 2, 0.1); },
  cam: dosPlano });

// ---- MARTES: la fuente se seca ----
const LU = { x: 1.05, z: -0.55 };
// 11 · "El martes la fuente dejó de tirar agua."
plano({ t: F[11].start, set: plz, cast: [lola], ver: [poofs[0], hDia.martes], zoom: 1,
  on(t, u, kk) { put(lola, LU.x, LU.z, hacia0(LU) + 0.25); const p = t > T.agua + 0.05; lola.setFace(p ? 'sorprendida' : 'feliz');
    lola.pose(lolaIdle(t, { head: [-0.25, 0, 0], armR: p ? [-0.4, 0, -0.5] : [0, 0, -0.02], armL: p ? [-0.4, 0, 0.5] : [0, 0, 0.02] })); },
  post(t) { dia(hDia.martes, t, F[11].start + 0.05, F[12].start + 0.05); poof(poofs[0], _a.set(FC.x, 2.2, FC.z), t, T.agua, 3.2); },
  cam: [{ pos: [0.75, 1.95, -6.9], look: [0.8, 1.2, -0.8], fov: 40 }, { pos: [0.75, 1.9, -6.6], look: [0.8, 1.2, -0.8], fov: 40 }] });
sfx(T.agua, 'hiss', 0.4); sfx(T.agua + 0.02, 'puff', 0.4);
function hacia0(p) { return Math.atan2(FC.x - p.x, FC.z - p.z); }
// 12 · "Sale caro animar agua."  (a cámara, seca; atrás la fuente quieta)
plano({ t: F[12].start, set: plz, cast: [lola],
  on(t, u, kk) { put(lola, LU.x, LU.z, 0.15); lola.setFace(kk > 0.3 ? 'aburrida' : 'hablando'); lola.pose(lolaIdle(t, { ...ANIM.shrug(), head: [0.05, 0, 0.12] })); },
  cam: cara(LU, { d: 2.0, lado: -0.4, yaw: 0.15, fov: 44 }) });
sfx(F[12].start + 0.3, 'tap', 0.25);
// ---- MIÉRCOLES: la calle sin color; los árboles conos ----
const LM = { x: -0.6, z: 0.25 };
// 13 · "El miércoles, las casas sin color."
plano({ t: F[13].start, set: cal, cast: [lola], ver: [hDia.mier],
  on(t, u, kk) { put(lola, LM.x, LM.z, PI - 0.35 + 0.5 * sm(t, T.gris + 0.5, T.gris + 0.9)); lola.setFace(t > T.gris + 0.4 ? 'sorprendida' : 'neutral'); lola.pose(lolaIdle(t, { head: [-0.12, 0, 0] })); },
  post(t) { dia(hDia.mier, t, F[13].start + 0.05, F[14].start + 0.05); },
  cam: [{ pos: [LM.x + 0.8, 1.55, LM.z + 4.2], look: [LM.x + 0.3, 1.65, LM.z - 4.0], fov: 50 }, { pos: [LM.x + 0.6, 1.5, LM.z + 3.7], look: [LM.x + 0.25, 1.65, LM.z - 4.0], fov: 50 }] });
for (let n = 0; n < 5; n++) sfx(T.gris + n * 0.14, 'pop', 0.22);
const LW = { x: -3.7, z: 1.5 };
// 14 · "Los árboles eran conos."
plano({ t: F[14].start, set: plz, cast: [lola],
  on(t, u, kk) { const g = sm(t, T.conos + 0.45, T.conos + 0.8); put(lola, LW.x, LW.z, -2.35 + 2.1 * g); lola.setFace(g > 0.5 ? 'aburrida' : 'neutral'); lola.pose(lolaIdle(t, { head: [-0.15 * (1 - g), 0, 0] })); },
  cam: [{ pos: [LW.x + 1.5, 1.15, LW.z + 2.0], look: [LW.x - 3.5, 2.3, LW.z - 6.5], fov: 52 }, { pos: [LW.x + 1.3, 1.1, LW.z + 1.75], look: [LW.x - 3.5, 2.3, LW.z - 6.5], fov: 52 }] });
for (let n = 0; n < 5; n++) sfx(T.conos + n * 0.13, 'pop', 0.2);

// ---- los vecinos: sin cara, sin brazos, cajas ----
// 15 · "A los vecinos les sacaron la cara."  (de cerca: las caras se van, una tras otra)
plano({ t: F[15].start, set: plz, cast: clones, ver: [poofs[0], poofs[1], poofs[2]], zoom: 1,
  on(t) { clonesHoy(t); },
  post(t) { [1, 2, 3].forEach((i, n) => { clones[i].headTop(_a); _a.y -= clones[i].dims.hH * 0.62; _a.z += 0.12; poof(poofs[n], _a, t, T.caras + 0.05 * n, 0.6); }); },
  cam: [{ pos: [LF.x + 0.1, 1.34, LF.z + 0.55], look: [LF.x + 0.02, 1.18, LF.z - 1.4], fov: 46 }, { pos: [LF.x + 0.08, 1.33, LF.z + 0.42], look: [LF.x + 0.02, 1.18, LF.z - 1.4], fov: 46 }] });
for (let n = 0; n < 3; n++) sfx(T.caras + n * 0.05, 'pop', 0.3);
// 16 · "Después los brazos."
plano({ t: F[16].start, set: plz, cast: clones, ver: [poofs[0], poofs[1], poofs[2], poofs[4], poofs[5], poofs[6]], zoom: 1,
  on(t) { clonesHoy(t); },
  post(t) { let n = 0; [1, 2, 3].forEach(i => ['armL', 'armR'].forEach(a => { const c = clones[i]; c.parts[a].localToWorld(_a.set(0, -c.dims.arm * 0.4, 0)); poof(poofs[[0, 1, 2, 4, 5, 6][n]], _a, t, T.brazos + 0.03 * n, 0.55); n++; })); },
  cam: [{ pos: [LF.x + 0.15, 1.1, LF.z + 1.3], look: [LF.x + 0.02, 0.85, LF.z - 1.4], fov: 46 }, { pos: [LF.x + 0.12, 1.08, LF.z + 1.15], look: [LF.x + 0.02, 0.86, LF.z - 1.4], fov: 46 }] });
for (let n = 0; n < 3; n++) sfx(T.brazos + n * 0.08, 'pop', 0.3);
// 17a · "Hoy son cajas."   17b · "Cajas amables."  (saludan balanceándose; Lola les devuelve el saludo)
const cajasHoy = (t, { saluda = 0, y = 0 } = {}) => cajas.forEach((cj, i) => { cj.visible = true; cajaAnim(cj, t, { x: CR[i].x, z: CR[i].z, yaw: 0.1 * Math.sign(LF.x - CR[i].x), salta: 0.6 + 0.4 * saluda, saluda, k0: i * 0.7, y }); });
const T_CAJ2 = ES ? exacta(17, ['cajas'], 1) : exacta(17, ['friendly'], 0);
plano({ t: F[17].start, set: plz, cast: [lola], ver: cajas,
  on(t) { put(lola, LF.x, LF.z, 0); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [0.05, 0, 0.06] })); },
  post(t) { cajasHoy(t); },
  cam: [{ pos: [LF.x + 0.7, 1.55, LF.z + 3.0], look: [LF.x, 0.75, LF.z - 0.8], fov: 48 }, { pos: [LF.x + 0.6, 1.5, LF.z + 2.7], look: [LF.x, 0.76, LF.z - 0.8], fov: 48 }] });
sfx(F[17].start + 0.05, 'thud', 0.35);
plano({ t: T_CAJ2 - 0.05, set: plz, cast: [lola], ver: cajas,
  on(t, u, kk) { put(lola, LF.x, LF.z, PI - 0.3); lola.setFace(kk > 0.4 ? 'feliz' : 'neutral'); lola.pose({ ...lolaIdle(t), ...(kk > 0.35 ? ANIM.wave(t, 1) : {}) }); },
  post(t) { cajasHoy(t, { saluda: 1 }); },
  cam: [{ pos: [LF.x - 0.25, 1.45, LF.z - 4.5], look: [LF.x, 0.7, LF.z - 0.5], fov: 48 }, { pos: [LF.x - 0.22, 1.42, LF.z - 4.3], look: [LF.x, 0.71, LF.z - 0.5], fov: 48 }], zoom: 1 });
for (let n = 0; n < 4; n++) sfx(T_CAJ2 + 0.1 + n * 0.38, 'tap', 0.25);
// ---- PLAZA: el discurso de una caja ----
const ALC = { x: AT.x + 0.62, z: AT.z + 0.05 }, AY = 0.42;          // la caja oradora, al lado del atril (que no la tape)
const pub = [{ x: AT.x - 1.0, z: AT.z + 2.4 }, { x: AT.x + 0.9, z: AT.z + 2.7 }, { x: AT.x - 0.1, z: AT.z + 3.3 }];
function discurso(t) { cajaAnim(cajas[0], t, { x: ALC.x, z: ALC.z, y: AY, yaw: 0, salta: 0.5, saluda: 0.5 }); pub.forEach((p, i) => cajaAnim(cajas[i + 1], t, { x: p.x, z: p.z, yaw: PI, salta: 0.2, k0: i })); }
const verDisc = [cajas[0], cajas[1], cajas[2], cajas[3]];
// 18 · "Una caja dio un discurso."  (desde atrás del público de cajas)
plano({ t: F[18].start, set: plz, cast: [], ver: verDisc,
  post(t) { discurso(t); },
  cam: [{ pos: [AT.x + 1.6, 1.55, AT.z + 5.6], look: [AT.x, 1.1, AT.z], fov: 44 }, { pos: [AT.x + 1.35, 1.5, AT.z + 5.1], look: [AT.x, 1.12, AT.z], fov: 44 }] });
sfx(F[18].start + 0.1, 'clang', 0.2); sfx(F[18].start + 0.5, 'tap', 0.2);
// 19a · "No se entendió nada."  (la caja en el atril, un globo que no se entiende)   19b · "Creo que era la alcaldesa."  (Lola a cámara, dudando)
const T_CREO = ES ? E.palabra(19, 'creo') : exacta(19, ['i'], 0);
plano({ t: F[19].start, set: plz, cast: [], ver: [...verDisc, mmm, ...preg],
  post(t, u, kk) { discurso(t); cajas[0].getWorldPosition(_a); _a.y += CAJA + 0.05; sobre(mmm, null, camera, { punto: _a, sube: 0.08, lado: -0.12 }); globoPop(mmm, t, F[19].start + 0.15, Infinity, 0.7);
    preg.forEach((q, i) => { q.visible = kk > 0.4; if (!q.visible) return; cajas[i + 1].getWorldPosition(_a); q.position.set(_a.x, _a.y + CAJA + 0.25, _a.z); q.quaternion.copy(camera.quaternion); q.scale.setScalar(Math.max(0.001, EASE.back(lin(kk, 0.4 + 0.1 * i, 0.55 + 0.1 * i)))); }); },
  cam: [{ pos: [ALC.x - 0.1, 1.4, AT.z + 3.1], look: [ALC.x - 0.12, 0.95, AT.z], fov: 44 }, { pos: [ALC.x - 0.1, 1.38, AT.z + 2.85], look: [ALC.x - 0.12, 0.96, AT.z], fov: 44 }] });
sfx(F[19].start + 0.15, 'pop', 0.35);
const LDisc = { x: AT.x + 1.4, z: AT.z + 4.6 };
plano({ t: T_CREO - 0.06, set: plz, cast: [lola], ver: verDisc,
  on(t, u, kk) { put(lola, LDisc.x, LDisc.z, 0); lola.setFace(kk > 0.5 ? 'aburrida' : 'neutral'); lola.pose(lolaIdle(t, { ...ANIM.shrug(), head: [0.05, 0, 0.14] })); },
  post(t) { discurso(t); },
  cam: cara(LDisc, { d: 1.9, lado: 0, fov: 44, sube: 0.03 }) });

// ---- CALLE: quién paga (a cámara) ----
const LQ = { x: HX - 4.6, z: 0.3 };
// 20 · "Pregunté quién paga todo esto."
plano({ t: F[20].start, set: cal, cast: [lola],
  on(t, u, kk) { put(lola, LQ.x, LQ.z, 0); habla(lola, t, 0, 'enojada'); const d = EASE.back(lin(kk, 0.05, 0.3)); lola.pose(lolaIdle(t, { armR: [-0.5 * d, 0, -1.3 * d], armL: [-0.5 * d, 0, 1.3 * d], head: [-0.03, 0, 0] })); },
  cam: cara(LQ, { d: 2.3, lado: 0, fov: 46, acerca: 0.2 }) });
// 21 · "Nadie. Es gratis. Se nota."  (seca, a cámara; en "nota" un cono se cae atrás)
const T_NOTA = E.palabra(21, 'nota', 'tell'); T_CAE = T_NOTA - 0.15;
plano({ t: F[21].start, set: cal, cast: [lola],
  on(t, u, kk) { put(lola, LQ.x, LQ.z, 0); lola.setFace(t > T_NOTA ? 'aburrida' : 'neutral'); lola.pose(lolaIdle(t, { head: [0.04, 0, 0.06] })); },
  cam: cara(LQ, { d: 1.9, lado: 0.06, fov: 46, alto: 1.1 }) });
sfx(T_NOTA + 0.3, 'thud', 0.4); sfx(T_NOTA + 0.32, 'boom', 0.12);

// ---- CALLE: empiezan con Lola ----
const LC = { x: HX - 3.0, z: 0.3 };
// 22 · "Entonces empezaron conmigo."  (se da cuenta; mira alrededor, alarmada)
plano({ t: F[22].start, set: cal, cast: [lola],
  on(t, u, kk) { put(lola, LC.x, LC.z, 0); lola.setFace(kk > 0.35 ? 'sorprendida' : 'neutral'); lola.pose(lolaIdle(t, { head: [-0.1 * sm(kk, 0.3, 0.6), 0.45 * sin(t * 5) * sm(kk, 0.3, 0.5), 0], armR: [-0.25, 0, -0.35], armL: [-0.25, 0, 0.35] })); },
  cam: (t, u, kk) => { const c = cara(LC, { d: 2.4, lado: 0.2, fov: 44 }), e = EASE.inOut(kk); return viaje({ ...c[0] }, { ...c[0], pos: [c[0].pos[0], c[0].pos[1], c[0].pos[2] - 0.55] }, e); } });
sfx(F[22].start + 0.1, 'riser', 0.2);
// 23 · "Primero las coletas."  (en "coletas", ¡puf!: se van; se toca la cabeza)
plano({ t: F[23].start, set: cal, cast: [lola], ver: [poofs[0], poofs[1]],
  on(t, u, kk) { put(lola, LC.x, LC.z, 0.1); const p = t > T.coletas + 0.08; lola.setFace(p ? 'sorprendida' : 'neutral');
    const d = EASE.out(lin(t, T.coletas + 0.15, T.coletas + 0.4)); lola.pose(lolaIdle(t, { armR: [-2.6 * d, 0, 0.35 * d], armL: [-2.6 * d, 0, -0.35 * d], head: [0.05, 0, 0] })); },
  post(t) { const h = lola.parts.head; [1, -1].forEach((sx, i) => { h.localToWorld(_a.set(sx * lola.dims.hW * 0.62, lola.dims.hH * 1.25, 0)); poof(poofs[i], _a, t, T.coletas, 0.7); }); },
  cam: cara(LC, { d: 1.72, lado: 0.3, fov: 42 }) });
sfx(T.coletas, 'pop', 0.45); sfx(T.coletas + 0.03, 'puff', 0.4);
// 24 · "Después las curitas de las rodillas."  (plano bajo a las rodillas: se van; después sube a la cara)
plano({ t: F[24].start, set: cal, cast: [lola], ver: [poofs[0], poofs[1]], zoom: 1,
  on(t, u, kk) { put(lola, LC.x, LC.z, 0.05); lola.setFace('aburrida'); lola.pose(lolaIdle(t, { head: [0.35, 0, 0] })); },
  post(t) { ['legL', 'legR'].forEach((n, i) => { lola.parts[n].localToWorld(_a.set(0, -lola.dims.leg * 0.72, lola.dims.dep * 0.6)); poof(poofs[i], _a, t, T.curitas, 0.45); }); },
  cam: (t, u, kk) => { const e = EASE.inOut(lin(t, T.curitas + 0.35, F[24].end)); return viaje({ pos: [LC.x + 0.25, 0.28, LC.z + 1.05], look: [LC.x, 0.22, LC.z], fov: 42 }, { pos: [LC.x + 0.25, 0.55, LC.z + 1.55], look: [LC.x, 0.55, LC.z], fov: 44 }, e); } });
sfx(T.curitas, 'pop', 0.4); sfx(T.curitas + 0.04, 'pop', 0.3);
// 25 · "Me dejaron un solo brazo."  (en "brazo" se va el izquierdo; lo busca con la mirada)
plano({ t: F[25].start, set: cal, cast: [lola], ver: [poofs[2]],
  on(t, u, kk) { put(lola, LC.x, LC.z, -0.25); const p = t > T.brazo + 0.05; lola.setFace(p ? 'sorprendida' : 'neutral');
    lola.pose(lolaIdle(t, { armR: [-0.2, 0, -0.3], armL: [-0.9, 0, 0.3], head: [0.15 * (p ? 1 : 0), p ? 0.55 * sm(t, T.brazo + 0.1, T.brazo + 0.35) : 0, 0] })); },
  post(t) { lola.parts.armL.localToWorld(_a.set(0, -lola.dims.arm * 0.4, 0)); poof(poofs[2], _a, t, T.brazo, 0.8); },
  cam: cara(LC, { d: 1.9, lado: -0.55, fov: 44, yaw: -0.25 }) });
sfx(T.brazo, 'pop', 0.5); sfx(T.brazo + 0.03, 'puff', 0.4);
// 26 · "Alcanza para saludar."  (saluda con el que le queda, feliz)
plano({ t: F[26].start, set: cal, cast: [lola],
  on(t, u, kk) { put(lola, LC.x, LC.z, 0.15); lola.setFace(kk > 0.25 ? 'feliz' : 'picara'); lola.pose({ ...lolaIdle(t), ...ANIM.wave(t, 0), head: [0.02, 0.1, 0.1] }); },
  cam: cara(LC, { d: 1.85, lado: 0.45, fov: 44, acerca: 0.2 }) });
for (let n = 0; n < 3; n++) sfx(F[26].start + 0.2 + n * 0.3, 'tap', 0.2);

// ---- PLAZA: la voz de arriba y la elección ----
const verHaz = (t, t0) => { hazG.position.set(LZ.x, 0, LZ.z); haz.material.opacity = 0.1 * EASE.out(lin(t, t0, t0 + 0.4)) * (0.9 + 0.1 * sin(t * 7)); };
// 27 · "Vino una voz de arriba."  (baja un haz de luz; Lola mira hacia arriba)
plano({ t: F[27].start, set: plz, cast: [lola], ver: [hazG],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0.1); lola.setFace(kk > 0.3 ? 'sorprendida' : 'neutral'); const a = sm(kk, 0.25, 0.6); lola.pose(lolaIdle(t, { head: [-0.6 * a, 0, 0], eyes: [0, 0.8 * a] })); },
  post(t) { verHaz(t, F[27].start + 0.1); },
  cam: [{ pos: [LZ.x + 1.0, 1.0, LZ.z + 2.6], look: [LZ.x, 1.25, LZ.z], fov: 48 }, { pos: [LZ.x + 0.9, 1.0, LZ.z + 2.35], look: [LZ.x, 1.3, LZ.z], fov: 48 }] });
sfx(F[27].start + 0.1, 'riser', 0.3);
// 28 · "'Hay que sacar algo más.'"  (desde arriba: la voz la mira; ella chiquita en el haz)
plano({ t: F[28].start, set: plz, cast: [lola], ver: [hazG],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0.1); lola.setFace('triste'); lola.pose(lolaIdle(t, { head: [-0.65, 0, 0], eyes: [0, 0.9] })); },
  post(t) { verHaz(t, -9); },
  cam: [{ pos: [LZ.x + 0.15, 3.6, LZ.z + 0.9], look: [LZ.x, 0.5, LZ.z], fov: 44 }, { pos: [LZ.x + 0.12, 3.3, LZ.z + 0.8], look: [LZ.x, 0.5, LZ.z], fov: 44 }], zoom: 1 });
sfx(F[28].start + 0.05, 'boom', 0.2);
// 29 · "'La música o el huss.'"  (a un lado la nota, al otro el globo HUSS; mira uno y otro)
const notaVive = (t, lado, sube) => { junto(nota, lola, lado, sube); nota.position.y += 0.03 * sin(t * 3); nota.rotateZ(0.15 * sin(t * 2.4)); };
const T_O = E.palabra(29, 'o', 'or');
plano({ t: F[29].start, set: plz, cast: [lola], ver: [hazG, nota, gElige],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0.05); lola.setFace('neutral'); const m = t > T_O ? 1 : 0; lola.pose(lolaIdle(t, { head: [-0.1, (m ? -0.45 : 0.45), 0], eyes: [m ? -0.7 : 0.7, 0.2] })); },
  post(t, u, kk) { verHaz(t, -9); notaVive(t, 0.34, 0.05); nota.scale.setScalar(Math.max(0.001, EASE.back(lin(t, F[29].start, F[29].start + 0.2))));
    junto(gElige, lola, -0.22, 0.1); gElige.scale.setScalar(Math.max(0.001, EASE.back(lin(t, T_O, T_O + 0.2)))); gElige.visible = t > T_O - 0.01; },
  cam: cara(LZ, { d: 2.3, lado: 0.1, fov: 46, sube: 0.12 }) });
sfx(F[29].start + 0.05, 'pop', 0.3); sfx(T_O, 'pop', 0.3);
// 30 · "Prueben sin música."  (le da un manotazo a la nota: ¡puf! y la música se corta de verdad)
plano({ t: F[30].start, set: plz, cast: [lola], ver: [hazG, nota, gElige, notaPoof],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0.05); lola.setFace(t > T.mCorta + 0.25 ? 'picara' : 'enojada'); const s = EASE.out(lin(t, F[30].start - 0.05, T.mCorta + 0.08));
    lola.pose(lolaIdle(t, { armR: [-1.4, 0, -0.2 - 1.0 * s], head: [-0.05, -0.3 * s, 0] })); },
  post(t) { verHaz(t, -9); notaVive(t, 0.34 + 0.6 * EASE.in(lin(t, T.mCorta, T.mCorta + 0.12)), 0.02); nota.visible = t < T.mCorta + 0.1;
    junto(gElige, lola, -0.22, 0.1); gElige.scale.setScalar(1); _b.copy(nota.position); poof(notaPoof, _b, t, T.mCorta + 0.1, 1.2); },
  cam: cara(LZ, { d: 2.2, lado: 0, fov: 44, sube: 0.08, yaw: 0.05 }) });
sfx(T.mCorta + 0.04, 'whoosh', 0.4); sfx(T.mCorta + 0.1, 'pop', 0.4);
// 31 · "¿Ven? Peor. Devuélvanla."  (a cámara, silencio incómodo; en "devuélvanla" vuelve la nota y la música)
plano({ t: F[31].start, set: plz, cast: [lola], ver: [hazG, nota, gElige, notaPoof],
  on(t, u, kk) { put(lola, LZ.x, LZ.z, 0); const v = t > T.mVuelve - 0.55; lola.setFace(v ? 'enojada' : 'aburrida');
    lola.pose(lolaIdle(t, v ? { armR: [-1.5, 0, -0.1 + 0.2 * sin(t * 12)], head: [-0.05, 0, 0] } : { head: [0.05, 0, 0.1], lean: 0.03 })); },
  post(t) { verHaz(t, -9); junto(gElige, lola, -0.22, 0.1); gElige.scale.setScalar(1); nota.visible = t >= T.mVuelve;
    if (nota.visible) { notaVive(t, 0.34, 0.05); nota.scale.setScalar(Math.max(0.001, EASE.back(lin(t, T.mVuelve, T.mVuelve + 0.18)))); }
    poof(notaPoof, nota.position, t, T.mVuelve, 1.0); },
  cam: cara(LZ, { d: 2.1, lado: 0, fov: 42, acerca: 0.1, sube: 0.08 }) });
sfx(T.mVuelve, 'pop', 0.4);

// ---- EL VACÍO: sacan el piso, las casas y las cajas ----
const CV = [{ x: LF.x + 0.95, z: LF.z - 0.4 }, { x: LF.x - 0.95, z: LF.z - 0.45 }, { x: LF.x + 0.2, z: LF.z - 1.2 }];
const verCV = [cajas[0], cajas[1], cajas[2]];
const cajasVacio = (t, o = {}) => CV.forEach((p, i) => cajaAnim(cajas[i], t, { x: p.x, z: p.z, yaw: -0.4 * Math.sign(p.x - LF.x), salta: 0.4, k0: i, ...o }));
const T_SAQ2 = ES ? exacta(32, ['saquen'], 1) : exacta(32, ['cut'], 1);
// 32a · "Saquen el piso."  (en "piso" se va el suelo; Lola queda parada sobre nada)
plano({ t: F[32].start, set: plz, cast: [lola], ver: verCV,
  on(t, u, kk) { put(lola, LF.x, LF.z, 0.2); const p = t > T.piso + 0.05; lola.setFace(p ? 'sorprendida' : 'neutral'); lola.pose(lolaIdle(t, { head: [p ? 0.5 : 0.05, 0, 0], armR: p ? [-0.5, 0, -0.9] : [0, 0, -0.02] })); },
  post(t) { cajasVacio(t); },
  cam: [{ pos: [LF.x + 1.5, 1.55, LF.z + 3.3], look: [LF.x + 0.1, 0.65, LF.z - 1.2], fov: 50 }, { pos: [LF.x + 1.35, 1.5, LF.z + 3.0], look: [LF.x + 0.1, 0.66, LF.z - 1.2], fov: 50 }] });
sfx(T.piso, 'whoosh', 0.5); sfx(T.piso + 0.05, 'boom', 0.18);
// 32b · "Saquen las casas."  (se va todo lo demás: Lola y las cajas solas en el gris)
plano({ t: T_SAQ2 - 0.05, set: plz, cast: [lola], ver: verCV,
  on(t, u, kk) { put(lola, LF.x, LF.z, 0.1); lola.setFace(t > T.casas + 0.1 ? 'triste' : 'sorprendida'); lola.pose(lolaIdle(t, { head: [0.05, 0.35 * sin(t * 3), 0], armR: [-0.3, 0, -0.5] })); },
  post(t) { cajasVacio(t); },
  cam: [{ pos: [LF.x - 1.4, 1.9, LF.z + 4.2], look: [LF.x + 0.3, 0.6, LF.z - 1.0], fov: 52 }, { pos: [LF.x - 1.2, 1.8, LF.z + 3.8], look: [LF.x + 0.3, 0.62, LF.z - 1.0], fov: 52 }] });
sfx(T.casas, 'whoosh', 0.5); for (let n = 0; n < 4; n++) sfx(T.casas + 0.05 + n * 0.09, 'pop', 0.25);
// 33a · "Saquen las cajas."  (¡puf, puf, puf!)   33b · "Perdón, cajas."  (Lola mira los lugares vacíos)
const T_PERDON = E.palabra(33, 'perdon', 'sorry');
plano({ t: F[33].start, set: plz, cast: [lola], ver: [...verCV, poofs[0], poofs[1], poofs[2]],
  on(t, u, kk) { put(lola, LF.x, LF.z, 0.2); lola.setFace(t > T.cajasVa + 0.1 ? 'sorprendida' : 'neutral'); lola.pose(lolaIdle(t, { head: [0.1, 0.25 * sin(t * 2), 0] })); },
  post(t) { CV.forEach((p, i) => { const ti = T.cajasVa + 0.1 * i; cajas[i].visible = t < ti + 0.05; poof(poofs[i], _a.set(p.x, 0.4, p.z), t, ti, 2.0); }); cajasVacio(t, { salta: 1, saluda: 1 }); CV.forEach((p, i) => { cajas[i].visible = t < T.cajasVa + 0.1 * i + 0.05; }); },
  cam: [{ pos: [LF.x + 0.3, 1.2, LF.z + 3.2], look: [LF.x + 0.05, 0.62, LF.z - 0.4], fov: 50 }, { pos: [LF.x + 0.28, 1.18, LF.z + 3.0], look: [LF.x + 0.05, 0.63, LF.z - 0.4], fov: 50 }] });
for (let n = 0; n < 3; n++) { sfx(T.cajasVa + 0.1 * n, 'pop', 0.45); } sfx(T.cajasVa + 0.03, 'puff', 0.45);
plano({ t: T_PERDON - 0.05, set: plz, cast: [lola],
  on(t, u, kk) { put(lola, LF.x, LF.z, 0.5); lola.setFace('triste'); lola.pose(lolaIdle(t, { armR: [-1.1, 0, -0.2], head: [0.15, 0.35, 0.1] })); },
  cam: cara(LF, { d: 1.8, lado: -0.25, fov: 44, yaw: 0.3 }) });
// 34 · "Pero eso no se toca."  (firme, a cámara: el dedo que dice que no)
plano({ t: F[34].start, set: plz, cast: [lola],
  on(t, u, kk) { put(lola, LF.x, LF.z, 0); lola.setFace(kk > 0.2 ? 'enojada' : 'neutral'); const d = EASE.back(lin(kk, 0, 0.22));
    lola.pose(lolaIdle(t, { armR: [-0.5 * d, 0, -2.45 * d + 0.18 * sin(t * 13) * d], head: [0.02, 0.18 * sin(t * 8) * d, 0.05] })); },
  cam: cara(LF, { d: 1.75, lado: 0.04, fov: 42, acerca: 0.14 }) });
for (let n = 0; n < 3; n++) sfx(F[34].start + 0.12 + n * 0.18, 'tap', 0.15);

// 35 · "¡Huss huss huss!" (remate)  (vuelve TODO el color un instante, con los vecinos y sus nombres en la frente; Lola grande)
{ const Gs = golpesHuss(inicioTrioHuss(husses(35)));      // HUSS SINCRONIZADO (11-dic): festejo a tres golpes secos, un saltito por huss
  trioHuss(35, { set: plz, cast: [lola, ...clones], ver: [...gL] }, [
    cara(LF, { d: 1.68, lado: 0.4, fov: 42, acerca: 0.08 }),
    cara(LF, { d: 1.75, lado: -0.5, fov: 44, acerca: 0.1, alto: 0.95 }),
    cara(LF, { d: 1.95, lado: 0.3, fov: 46, acerca: 0.25 }),
  ], (t, j) => { put(lola, LF.x, LF.z, 0.05); const full = t < T.fin1; lola.setFace(full ? 'grito' : 'picara');
      const s = saltitoHuss(t, Gs, { alto: 0.08, aplaste: 0.16 });
      lola.pose(full ? { ...ANIM.cheer(t, 0), ...s, squash: 1 - 0.08 * (s.crouch / 0.16) } : lolaIdle(t, { armR: [-0.2, 0, -0.25], head: [0.05, -0.12, 0.1] }));
      clonesHoy(t, 'festeja', Gs); },
  (t, j) => { gL.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(gL[j], lola, t, Gs[j] - 0.03, T.fin1 - 0.1, { sube: 0.12, lado: j === 1 ? 0.06 : 0.14, s: 0.85 });
    clones.forEach(c => { c.root.visible = t < T.fin1; }); }, { amp: 0.03, vol: 0.55 });
  sfx(T.fin1 - 0.02, 'whoosh', 0.35); sfx(T.fin1 + 0.02, 'puff', 0.3); }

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
      cam: (t) => { const c = base(t); const z = p.zoom ?? E.alejar; const L = c.look, d = c.pos.map((v, j) => (v - L[j]) * z);
        const ang = 0.38, ca = cos(ang), sa = sin(ang), dx = d[0] * ca + d[2] * sa, dz = -d[0] * sa + d[2] * ca, ac = 0.86 + 0.04 * clamp((t - tm) / 1.2, 0, 1);
        return { pos: [L[0] + dx * ac, L[1] + d[1] * ac + 0.02, L[2] + dz * ac], look: [L[0], L[1] + 0.03, L[2]], fov: c.fov ?? 38, roll: c.roll || 0 }; } }); });
  nuevos.forEach(n => E.planos.push(n)); }

// zoom-punch + temblor del primer trío (sobre la cámara ya puesta; sin cortes) y push extra de 4 %/s en ese plano
E.alDibujar = q => { if (q < T1_PLANO || q >= F[3].start) return;
  const m = (1 + 0.04 * (q - T1_PLANO)) * (1 + punchHuss(q, g2)); camera.fov = fovMag(camera.fov, m); camera.updateProjectionMatrix();
  const o = temblor(q, g2); if (o) camera.translateX(o * 2 * 2.1 * Math.tan(camera.fov * PI / 360) * 9 / 16); camera.updateMatrixWorld(); };
E.iniciar();
window.DEBUG.cuentas = { acc: ACC.map(a => a.length), cara: C_CARA.map(c => c.length), coletas: L_COL.length, curitas: L_CUR.length, HX };
