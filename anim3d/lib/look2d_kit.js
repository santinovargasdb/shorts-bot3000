// Piezas reutilizables del look "fondo 3D + personajes 2D" (lib/look2d.js): movimiento, poses, efectos dibujados
// y decorado. Cada episodio importa de acá y escribe solo SUS escenarios y SU línea de tiempo.
//
//   import { montar, POSES, mezclar } from '/lib/look2d.js';
//   import { efectos, decorado, vivo, camina, popIn, hop, ARRIBA } from '/lib/look2d_kit.js';
//   const k = await montar('mi_ep'), { L } = k;
//   const { figura, llamaTex, llamaEn, explosion } = efectos(L);
//   const { arbol, ventana, HOJA, copas } = decorado(L, { marco, vidrio, repisa: ladrillo });
import * as THREE from 'three';
import { POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';

// ---------------- movimiento ----------------
/** 0..1 que se pasa un poco y vuelve (entrada con rebote). */
export const back = x => { x = clamp01(x); const s = 1.70158; return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2; };
/** Aparece con rebote en t0 y se va en t1 (escala 0..1). */
export const popIn = (t, t0, t1, d = 0.28) => back(lin(t, t0, t0 + d)) * (1 - prog(t, t1 - 0.15, t1));
/** Altura de un saltito que empieza en t0. */
export const hop = (t, t0, h = 0.16, d = 0.4) => { const u = lin(t, t0, t0 + d); return h * 4 * u * (1 - u); };
/** Multiplicador de "aplastar" que frena y rebota después de t0 (susto, aterrizaje). */
export const settle = (t, t0, amp = 0.12) => t < t0 ? 1 : 1 - amp * Math.exp(-6 * (t - t0)) * Math.cos(18 * (t - t0));
/** Nadie queda duro: vaivén de cabeza y cuerpo y un rebote chico, distinto para cada uno (f). Envuelve la pose. */
export const vivo = (p, t, f = 0) => ({ ...p, t, ladeo: (p.ladeo || 0) + 3.2 * Math.sin(t * 2.1 + f), inclina: (p.inclina || 0) + 1.6 * Math.sin(t * 1.7 + f * 2), alto: (p.alto || 0) + 0.012 * (1 + Math.sin(t * 5.2 + f)) });
/** Caminar de x0 a x1 (a la profundidad y) entre t0 y t1. Devuelve campos de pose; al llegar queda parado. */
export const camina = (t, t0, t1, x0, x1, y) => { const u = lin(t, t0, t1), x = lerp(x0, x1, u), andando = u > 0 && u < 1, fase = Math.abs(x - x0) / 0.62;
  return andando ? { x, y, piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), alto: 0.035 * Math.abs(Math.sin(fase * 2 * Math.PI)) } : { x, y }; };
/** Brazos que gesticulan mientras el personaje "habla". */
export const habla = (t, f = 0) => mezclar(POSES.quieto, POSES.jarras, 0.5 + 0.5 * Math.sin(t * 6 + f));

// ---------------- poses de brazos (además de POSES de look2d.js: quieto, saludo, jarras, senala, abierto) ----------------
export const ARRIBA = [[[-0.27, 1.02], [-0.64, 1.16], [-0.56, 1.62]], [[0.27, 1.02], [0.64, 1.16], [0.56, 1.62]]];     // susto, festejo
export const TAPA = [[[-0.27, 1.02], [-0.50, 1.20], [-0.20, 1.52]], [[0.27, 1.02], [0.50, 1.20], [0.20, 1.52]]];       // manos a la cara
export const OIDOS = [[[-0.27, 1.02], [-0.70, 1.18], [-0.52, 1.62]], [[0.27, 1.02], [0.70, 1.18], [0.52, 1.62]]];      // se tapa los oídos
export const ENCOGE = [[[-0.27, 1.02], [-0.66, 1.0], [-0.72, 1.36]], [[0.27, 1.02], [0.66, 1.0], [0.72, 1.36]]];       // "qué sé yo"
export const ACERCA = [[[-0.27, 1.02], [-0.44, 0.62], [-0.40, 0.24]], [[0.27, 1.02], [0.62, 0.82], [0.93, 0.62]]];     // acerca la mano derecha a algo
export const SENALA_IZQ = [POSES.senala[1].map(p => [-p[0], p[1]]), POSES.quieto[1]];                                      // señala o tira hacia la izquierda
export const SOPLA = [[[-0.27, 1.02], [-0.44, 0.62], [-0.40, 0.24]], [[0.27, 1.02], [0.52, 1.02], [0.30, 1.30]]];      // la palma cerca de la boca

// ---------------- efectos dibujados: siempre miran a la cámara y llevan el contorno de fibrón ----------------
export function efectos(L) {
  const { mundo } = L;
  const lienzo = (w, h, pintar) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; pintar(cv.getContext('2d')); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const bolaTex = lienzo(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const llamaTex = lienzo(256, 320, g => {
    const gota = (cx, base, ancho, alto) => { g.beginPath(); g.moveTo(cx, base - alto); g.bezierCurveTo(cx + ancho * 0.25, base - alto * 0.62, cx + ancho, base - alto * 0.42, cx + ancho * 0.62, base - alto * 0.08);
      g.bezierCurveTo(cx + ancho * 0.4, base + alto * 0.03, cx - ancho * 0.4, base + alto * 0.03, cx - ancho * 0.62, base - alto * 0.08); g.bezierCurveTo(cx - ancho, base - alto * 0.42, cx - ancho * 0.25, base - alto * 0.62, cx, base - alto); g.closePath(); };
    g.lineJoin = 'round'; gota(128, 300, 110, 280); g.lineWidth = 16; g.strokeStyle = '#181420'; g.stroke(); g.fillStyle = '#ff7a1a'; g.fill();
    gota(128, 296, 74, 190); g.fillStyle = '#ffb21f'; g.fill(); gota(128, 292, 40, 105); g.fillStyle = '#ffe96a'; g.fill(); });
  const chispaTex = lienzo(128, 128, g => { g.translate(64, 64); g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 14 : 58, a = i * Math.PI / 4; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.closePath();
    g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#181420'; g.stroke(); g.fillStyle = '#ffe24a'; g.fill(); });
  const aroTex = lienzo(128, 128, g => { g.beginPath(); g.arc(64, 64, 52, 0, 7); g.lineWidth = 9; g.strokeStyle = 'rgba(120,200,255,0.95)'; g.setLineDash([16, 11]); g.stroke(); });
  const cruzTex = lienzo(128, 128, g => { g.lineCap = 'round'; for (const [w, col] of [[30, '#181420'], [16, '#e5352b']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(26, 26); g.lineTo(102, 102); g.moveTo(102, 26); g.lineTo(26, 102); g.stroke(); } });
  /** Dibujo que siempre mira a la cámara (arranca oculto; se muestra con ver o llamaEn). color en lineal, puede pasar de 1. */
  function figura(tex, color = [1, 1, 1], padre = mundo) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    m.material.color.setRGB(...color); m.visible = false; padre.add(m); return m; }
  /** Muestra (o esconde) una figura en un punto, con tamaño y opacidad. */
  const ver = (m, on, x, y, z, sx, sy = sx, op = 1) => { m.visible = on && sx > 0.001 && op > 0.01; if (!m.visible) return; m.position.set(x, y, z); m.scale.set(sx, sy, 1); m.material.opacity = op; };
  /** Llama de dibujo que tiembla. k = tamaño en metros (0 = apagada). La base queda apoyada en (x, y, z). */
  const llamaEn = (m, t, x, y, z, k, f = 0) => { const a = k * (1 + 0.10 * Math.sin(t * 13 + f)), an = k * 0.72 * (1 + 0.08 * Math.sin(t * 17 + f * 2));
    ver(m, k > 0.01, x, y, z + a * 0.5, an, a); m.material.rotation = 0.07 * Math.sin(t * 9 + f); };
  /** Estallido: fogonazo corto y humo oscuro que se abre desde `centro` (Vector3) en t0. lista = figuras de bolaTex (12-16).
   *  Acompañarlo con llamas de dibujo que aparecen con rebote, escombros, k.destello y k.sacudir: solo, queda pobre. */
  function explosion(t, t0, centro, tam, lista, desde = 0) {
    for (let i = 0; i < lista.length; i++) {
      const u = (t - t0 - i * 0.025) / 1.3, m = lista[i]; if (!(u > 0 && u < 1)) { m.visible = false; continue; }
      const a = i * 2.4, r = tam * (0.10 + 0.34 * Math.sqrt(u)) * (0.5 + 0.5 * ((i * 7 + desde) % 5) / 4), e = Math.sqrt(u);
      ver(m, true, centro.x + Math.cos(a) * tam * 0.7 * e, centro.y + Math.sin(a * 1.7) * tam * 0.5 * e, centro.z + (Math.sin(a * 0.9) * 0.5 + 0.6 * u) * tam * 0.7 * e, r * 2, r * 2, 1 - u * u);
      const h = clamp01(u * 5); m.material.color.setRGB(lerp(1.25, 0.16, h), lerp(0.62, 0.15, h), lerp(0.15, 0.17, h));
    }
  }
  /** Dónde está la mano derecha de un personaje (coordenadas de Blender), dada la pose de brazos que se le pasó. */
  const manoMundo = (P, pts) => mundo.worldToLocal(P.cuerpo.localToWorld(new THREE.Vector3(pts[1][2][0], -0.03, pts[1][2][1])));
  return { lienzo, bolaTex, llamaTex, chispaTex, aroTex, cruzTex, figura, ver, llamaEn, explosion, manoMundo };
}

// ---------------- decorado ----------------
/** mats: { marco, vidrio, repisa } para las ventanas. Devuelve además las copas (para mecerlas) y la paleta de hojas. */
export function decorado(L, mats = {}, semilla = 7) {
  const { caja, cil, toon } = L, azar = rng(semilla), entre = (a, b) => a + (b - a) * azar();
  /** Ventana de pared que mira en x (cara = 1 mira a -x, -1 a +x). */
  function ventana(x, y, z, w, h, cara = 1) {
    caja([0.12, w + 0.16, h + 0.16], [x, y, z], mats.marco); caja([0.06, w, h], [x - cara * 0.04, y, z], mats.vidrio);
    for (const i of [1, 2]) caja([0.08, 0.05, h], [x - cara * 0.06, y - w / 2 + i * w / 3, z], mats.marco);
    caja([0.08, w, 0.05], [x - cara * 0.06, y, z], mats.marco); caja([0.3, w + 0.3, 0.08], [x - cara * 0.12, y, z - h / 2 - 0.1], mats.repisa);
  }
  const HOJA = [[1.0, 0.55, 0.05], [0.95, 0.30, 0.06], [1.0, 0.78, 0.12], [0.55, 0.70, 0.15]].map(x => toon(x, 0.62)), tronco = toon([0.30, 0.20, 0.13], 0.6);
  const copas = [];
  /** Árbol de otoño: copas de bolas deformadas a dos tonos. paleta = materiales de HOJA; padre = grupo del decorado. */
  function arbol(x, y, alto, paleta, padre) {
    cil(0.16, alto, [x, y, alto / 2], tronco, 10, padre);
    for (let i = 0; i < 7; i++) {
      const g = new THREE.IcosahedronGeometry(entre(0.9, 1.4), 3), p = g.attributes.position, f = entre(0, 9);
      for (let j = 0; j < p.count; j++) { const v = new THREE.Vector3().fromBufferAttribute(p, j);
        v.multiplyScalar(1 + 0.16 * Math.sin(v.x * 3.1 + f) * Math.cos(v.y * 2.7 + f * 1.7) + 0.10 * Math.sin(v.z * 4.3 + f * 0.6)); p.setXYZ(j, v.x, v.y, v.z); }
      g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(p.array), 3)); g.normalizeNormals();
      const m = new THREE.Mesh(g, paleta[Math.floor(azar() * paleta.length)]); m.castShadow = true;
      m.position.set(x + entre(-1, 1), y + entre(-1, 1), alto + entre(-0.4, 1.3)); m.userData = { x0: m.position.x, f }; padre.add(m); copas.push(m);
    }
  }
  /** Mece todas las copas (llamar en cada cuadro de los exteriores). */
  const mecer = t => copas.forEach(m => { m.position.x = m.userData.x0 + 0.05 * Math.sin(t * 1.3 + m.userData.f); });
  return { ventana, arbol, HOJA, copas, mecer };
}
