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

// ---------------- relleno de escenarios (23-dic) ----------------
// Objetos CC0 de Poly Haven (look2d_tools/bajar_glb.py) con alto de destino en metros (null = el suyo) y dónde van.
// pared: altura del centro sobre el piso. Las zonas eligen qué objetos salen al azar en fila() / pared() / sobre().
export const OBJETOS = {
  // piso
  Barrel_01: { alto: 0.9, zonas: ['calle', 'negocio', 'taller'] }, metal_trash_can: { alto: 0.9, zonas: ['calle'] },
  fire_hydrant: { alto: 0.75, zonas: ['calle'] }, wooden_crate_01: { alto: null, zonas: ['calle', 'negocio', 'taller'] },
  wooden_crate_02: { alto: null, zonas: ['calle', 'negocio', 'taller'] }, cardboard_box_01: { alto: null, zonas: ['calle', 'negocio', 'oficina', 'taller'] },
  plastic_crate_01: { alto: null, zonas: ['calle', 'negocio', 'taller'] }, trashbag: { alto: 0.6, zonas: ['calle'] },
  old_tyre: { alto: null, zonas: ['calle', 'taller'] }, painted_wooden_bench: { alto: null, zonas: ['calle'] },
  planter_box_01: { alto: null, zonas: ['calle', 'casa'] }, planter_box_02: { alto: null, zonas: ['calle'] },
  potted_plant_01: { alto: 1.2, zonas: ['calle', 'casa', 'oficina', 'negocio'] }, potted_plant_02: { alto: 0.8, zonas: ['calle', 'casa', 'oficina', 'negocio'] },
  plastic_monobloc_chair_01: { alto: null, zonas: ['calle', 'casa'] }, outdoor_table_chair_set_01: { alto: null, zonas: ['calle'] },
  utility_box_01: { alto: null, zonas: ['calle', 'taller'] }, WetFloorSign_01: { alto: null, zonas: ['negocio', 'oficina'] },
  street_rat: { alto: null, zonas: ['calle'], raro: true }, wooden_bucket_01: { alto: null, zonas: ['calle', 'taller', 'casa'] },
  hand_truck: { alto: null, zonas: ['calle', 'negocio', 'taller'], raro: true }, shrub_02: { alto: 1.0, zonas: ['calle'] },
  Rockingchair_01: { alto: null, zonas: ['casa'] }, sofa_02: { largo: 3.0, zonas: ['casa'] },   // largo: que el personaje (2,6 m) entre acostado
  ClassicNightstand_01: { alto: null, zonas: ['casa'] }, drawer_cabinet: { alto: null, zonas: ['casa', 'oficina'] },
  wooden_bookshelf_worn: { alto: null, zonas: ['casa', 'oficina'] }, Shelf_01: { alto: 1.9, zonas: ['casa', 'negocio'] },
  steel_frame_shelves_01: { alto: 2.0, zonas: ['negocio', 'taller', 'oficina'] }, standing_chalkboard_01: { alto: null, zonas: ['negocio'] },
  CoffeeTable_01: { largo: 1.9, zonas: ['casa'], centro: true }, WoodenTable_01: { alto: 0.76, zonas: ['casa', 'negocio'], centro: true },
  metal_office_desk: { alto: null, zonas: ['oficina'] }, SchoolChair_01: { alto: null, zonas: ['oficina'] },
  // (centro: muebles del medio del cuarto; solo con poner(), fila() no los pone contra la pared)
  // al ras del piso (solo con poner(): tapas de alcantarilla en la calle)
  water_manhole_cover: { alto: null, suelo: true, zonas: ['calle'] },
  rollershutter_door: { alto: null, solo: true, zonas: ['calle'] },   // portones de kitCiudad.fachada() (se carga con 'calle')
  // poste (fila() los pone cada tanto, aparte)
  street_lamp_01: { alto: 3.9, poste: true, zonas: ['calle'] },
  // pared
  industrial_wall_lamp: { pared: 2.9, zonas: ['calle', 'taller'] }, exterior_aircon_unit: { pared: 2.5, alto: 0.6, zonas: ['calle'] },
  power_box_01: { pared: 1.5, zonas: ['calle', 'taller'] }, garden_hose_wall_mounted_01: { pared: 0.9, zonas: ['calle'] },
  security_camera_01: { pared: 3.0, zonas: ['calle', 'negocio'] }, street_lamp_02: { pared: 2.7, zonas: ['calle'] },
  // (los cuadros de Poly Haven salen negros: usar cuadro() de relleno)
  wall_clock: { pared: 2.1, zonas: ['casa', 'negocio', 'oficina'] },
  // techo (colgados: el centro a esa altura)
  ceiling_fan: { techo: true, zonas: ['casa', 'oficina'] }, hanging_industrial_lamp: { techo: true, zonas: ['negocio', 'taller'] },
  // sobre mesas y mostradores
  CashRegister_01: { mesa: true, alto: 0.35, zonas: ['negocio'], uno: true }, bananas: { mesa: true, zonas: ['negocio', 'casa'] },
  food_apple_01: { mesa: true, zonas: ['negocio', 'casa'] }, wine_bottles_01: { mesa: true, zonas: ['negocio', 'casa'] },
  tea_set_01: { mesa: true, alto: 0.15, zonas: ['casa'] }, book_encyclopedia_set_01: { mesa: true, zonas: ['casa', 'oficina'] },
  Television_01: { alto: null, solo: true, zonas: ['casa'] },   // solo con poner(): al azar quedaba repetida en la mesa desk_lamp_arm_01: { mesa: true, alto: 0.6, zonas: ['oficina', 'casa'] },
  ceramic_vase_01: { mesa: true, alto: 0.3, zonas: ['casa', 'oficina'] },
};

/** Viste escenarios con objetos al azar (siempre los mismos para la misma semilla).
 *    const R = await relleno(L, ['calle', 'casa']);
 *    R.fila('calle', [6.4, -12], [6.4, 20], { rot: rad(-90), libre: [[6, 3, 1.5]] });  // de espaldas a la pared x = 6.4
 *    R.pared('calle', [7.0, -12], [7.0, 20], { rot: rad(-90) });                       // cosas colgadas en esa pared
 *    R.sobre('negocio', [0, 4, 1.0], 2.4, 0);                                         // mostrador de 2,4 m a 1 m de alto
 *  rot: hacia dónde miran (0 = a cámara, que está en -y; rad(-90) = hacia -x, para la pared de la derecha).
 *  libre: [[x, y, radio]] donde no se pone nada (donde se paran o caminan los personajes, puertas, ventanas). */
// Los personajes miden ~2,6 m (la cabeza de dibujo suma casi un metro): a escala real los muebles y las puertas quedan
// chicos y el personaje parece gigante (living, 23-dic). Por eso todo objeto sale a escala de "mundo de dibujo" (×1,25).
export const ESCALA_MUNDO = 1.25;
export async function relleno(L, zonas, semilla = 11, { mundo = ESCALA_MUNDO } = {}) {
  const ids = Object.keys(OBJETOS).filter(id => OBJETOS[id].zonas.some(z => zonas.includes(z)));
  await L.cargarObjetos(ids);
  const caj = {}; for (const id of ids) caj[id] = L.medida(id);
  const azar = rng(semilla), entre = (a, b) => a + (b - a) * azar(), usados = new Set();
  const escalaDe = id => { const o = OBJETOS[id], h = caj[id].max.y - caj[id].min.y;
    if (o.largo) return o.largo / (caj[id].max.x - caj[id].min.x);                     // largo final pensado desde el personaje
    return (o.alto ? o.alto / h : 1) * mundo; };

  /** Pone un objeto apoyado en z (o con el centro a esa altura si centro = true). */
  function poner(id, [x, y, z = 0], rot = 0, { escala = escalaDe(id), centro = false } = {}) {
    const b = caj[id], zz = centro ? z - (b.min.y + b.max.y) / 2 * escala : z - b.min.y * escala;
    return L.traer(id, [x, y, zz], rot, escala);
  }
  const fondo = id => (caj[id].max.z - caj[id].min.z) * escalaDe(id), ancho = id => (caj[id].max.x - caj[id].min.x) * escalaDe(id);
  const libreEn = (libre, x, y, r) => !libre.some(([lx, ly, lr]) => Math.hypot(x - lx, y - ly) < lr + r);
  const elegir = (zona, filtro) => { const l = ids.filter(id => OBJETOS[id].zonas.includes(zona) && filtro(OBJETOS[id])
    && !(OBJETOS[id].uno && usados.has(id)) && (!OBJETOS[id].raro || azar() < 0.25)); return l[Math.floor(azar() * l.length)]; };
  // recorre el tramo a-b dejando espacio entre objetos; ubica(id, x, y, nx, ny) los pone (n = hacia dónde miran)
  function recorrer(a, b, rot, cada, libre, prob, filtro, zona, ubica) {
    const dx = b[0] - a[0], dy = b[1] - a[1], largo = Math.hypot(dx, dy), ux = dx / largo, uy = dy / largo;
    const nx = Math.sin(rot), ny = -Math.cos(rot);                        // rot 0 mira a -y; rad(-90) a -x
    let s = entre(0.2, cada[1]); const puestos = [];
    while (s < largo - 0.3) {
      const id = elegir(zona, filtro); if (!id) break;
      const w = ancho(id), x = a[0] + ux * (s + w / 2), y = a[1] + uy * (s + w / 2);
      if (s + w < largo && azar() < prob && libreEn(libre, x, y, w / 2)) { puestos.push(ubica(id, x, y, nx, ny)); usados.add(id); }
      s += w + entre(cada[0], cada[1]);
    }
    return puestos;
  }
  /** Fila de cosas en el piso, con la espalda contra la línea a-b. Cada ~8 m, un farol si la zona tiene. */
  function fila(zona, a, b, { rot = 0, z = 0, cada = [0.4, 1.6], libre = [], prob = 0.85, postes = 8 } = {}) {
    const p = recorrer(a, b, rot, cada, libre, prob, o => !o.pared && !o.techo && !o.mesa && !o.poste && !o.suelo && !o.centro && !o.solo, zona,
      (id, x, y, nx, ny) => { const f = fondo(id) / 2 + 0.05; return poner(id, [x + nx * f, y + ny * f, z], rot + entre(-0.25, 0.25)); });
    const poste = ids.find(id => OBJETOS[id].poste && OBJETOS[id].zonas.includes(zona));
    if (poste && postes) recorrer(a, b, rot, [postes * 0.8, postes * 1.2], libre, 1, o => o.poste, zona,
      (id, x, y, nx, ny) => poner(id, [x + nx * 0.5, y + ny * 0.5, z], rot));
    return p;
  }
  /** Piso con vida: hojas secas, papeles y piedritas tirados en el rectángulo [x0, y0, x1, y1] (z = alto del piso).
   *  Es lo que más se ve: en vertical la cámara mira mucho piso y las veredas de los costados casi no entran. */
  function suelo([x0, y0, x1, y1], { z = 0, densidad = 1, hojas = 6, papeles = 0.08, piedras = 2, colores = null } = {}) {
    const g = new THREE.Group(); L.mundo.add(g);
    const area = Math.abs((x1 - x0) * (y1 - y0)) * densidad;           // cantidades por metro cuadrado
    [hojas, papeles, piedras] = [hojas, papeles, piedras].map(n => Math.round(n * area));
    const hoja = new THREE.Shape(); hoja.moveTo(0, -0.07); hoja.quadraticCurveTo(0.05, 0, 0, 0.07); hoja.quadraticCurveTo(-0.05, 0, 0, -0.07);
    const tipos = [
      [new THREE.ShapeGeometry(hoja), hojas, colores || [[0.85, 0.42, 0.06], [0.75, 0.22, 0.05], [0.90, 0.65, 0.12], [0.50, 0.30, 0.10]], [1.3, 2.4]],
      [new THREE.PlaneGeometry(0.16, 0.21), papeles, [[0.62, 0.60, 0.55], [0.58, 0.54, 0.46], [0.50, 0.53, 0.56]], [0.7, 1.2]],
      [new THREE.IcosahedronGeometry(0.035, 0), piedras, [[0.38, 0.35, 0.32], [0.50, 0.47, 0.42], [0.28, 0.27, 0.26]], [0.8, 2.0]],
    ];
    const o = new THREE.Object3D(), c = new THREE.Color();
    for (const [geo, n, cols, esc] of tipos) {
      if (!n) continue;
      const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide }), n);
      m.receiveShadow = true;
      for (let i = 0; i < n; i++) {
        // las hojas se juntan contra los bordes (cordones) y quedan menos en el medio
        let x = entre(x0, x1); if (geo.type === 'ShapeGeometry' && azar() < 0.55) x = azar() < 0.5 ? x0 + Math.abs(entre(-1, 1)) ** 2 * 1.2 : x1 - Math.abs(entre(-1, 1)) ** 2 * 1.2;
        o.position.set(x, entre(y0, y1), z + 0.006); o.rotation.set(entre(-0.15, 0.15), entre(-0.15, 0.15), entre(0, 6.28));
        o.scale.setScalar(entre(...esc)); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
        const k = cols[Math.floor(azar() * cols.length)]; m.setColorAt(i, c.setRGB(k[0] * entre(0.85, 1.1), k[1] * entre(0.85, 1.1), k[2] * entre(0.85, 1.1)));
      }
      g.add(m);
    }
    return g;
  }
  /** Cosas colgadas en la pared a-b (cada una a su altura). La línea es la cara de la pared. */
  const pared = (zona, a, b, { rot = 0, z = 0, cada = [1.5, 4], libre = [], prob = 0.8 } = {}) =>
    recorrer(a, b, rot, cada, libre, prob, o => o.pared, zona,
      (id, x, y, nx, ny) => { const f = fondo(id) / 2 + 0.02; return poner(id, [x + nx * f, y + ny * f, z + OBJETOS[id].pared * mundo], rot, { centro: true }); });
  /** Cosas sobre una mesa o mostrador: centro [x, y, alto de la tabla], largo y hacia dónde mira. */
  function sobre(zona, [x, y, z], largo, rot = 0, { cada = [0.15, 0.5], prob = 0.9, libre = [] } = {}) {
    const ux = Math.cos(rot), uy = Math.sin(rot);
    return recorrer([x - ux * largo / 2, y - uy * largo / 2], [x + ux * largo / 2, y + uy * largo / 2], rot, cada, libre, prob, o => o.mesa, zona,
      (id, px, py) => poner(id, [px, py, z], rot + entre(-0.4, 0.4)));
  }
  /** Cuadro propio (los de Poly Haven salen negros): marco de madera y una pintura simple de colores. Pared que mira según rot. */
  const PINT = [[0.85, 0.45, 0.15], [0.20, 0.45, 0.75], [0.25, 0.60, 0.30], [0.90, 0.80, 0.35], [0.75, 0.25, 0.30], [0.55, 0.75, 0.85]];
  const marcoM = L.liso([0.30, 0.18, 0.08], 0.6);
  function cuadro([x, y, z], w = 0.6, h = 0.45, rot = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = rot; g.scale.setScalar(mundo); L.mundo.add(g);
    L.caja([w + 0.08, 0.04, h + 0.08], [0, 0, 0], marcoM, [0, 0, 0], g);
    const fondo = L.toon(PINT[Math.floor(azar() * PINT.length)], 0.85); L.caja([w, 0.045, h], [0, -0.005, 0], fondo, [0, 0, 0], g);
    for (let i = 0; i < 3; i++) L.caja([entre(0.15, 0.5) * w, 0.05, entre(0.12, 0.4) * h], [entre(-0.25, 0.25) * w, -0.008, entre(-0.25, 0.25) * h],
      L.toon(PINT[Math.floor(azar() * PINT.length)], 0.85), [0, 0, 0], g);
    return g;
  }
  /** Colgado del techo (ventilador, lámpara): centro a z. */
  const techo = (id, [x, y, z]) => poner(id, [x, y, z], 0, { centro: true });
  return { poner, fila, pared, sobre, techo, suelo, cuadro, ids, escalaDe, mundo };
}
