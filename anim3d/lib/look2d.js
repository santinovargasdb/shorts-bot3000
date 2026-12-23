// Look "fondo 3D pulido + personajes 2D de recorte" (definido el 15-dic-2026 en Blender, intento 21) pasado al
// motor three.js: texturas escaneadas y objetos CC0 de Poly Haven, cielo fotográfico, sol con sombras, personajes
// dibujados (piezas PNG + brazos y piernas de trazo), desenfoque del fondo, color vivo y viñeta.
//
// Todo se escribe en coordenadas de Blender (x derecha, y hacia el fondo, z arriba) dentro del grupo `mundo`,
// así una escena de Blender se copia casi tal cual. Los archivos viven en anim3d/assets/look2d (no van al repo).
//
//   const L = await crearEscenario();                 // { scene, mundo, camera, render, ... }
//   const M = { piso: await L.pbr('cobblestone_01', 0.8) };
//   L.caja([7, 46, 0.2], [0, 6, -0.1], M.piso);
//   await L.cargarPiezas();  L.personaje2d({ x: 0, y: -4, cara: 'canchero', ropa: 'azul' });
//   L.render();
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const W = 1080, H = 1920;
export const rad = g => g * Math.PI / 180;
const R = '/assets/look2d';
const PPM = 500;                                   // pixeles del dibujo por metro
const TINTA = 0x181420;

export const PIEZAS = ['bota', 'mano', 'casco', 'gorra_marron', 'gorra_gris', 'gorra_azul',
  ...['canchero', 'enojado', 'feliz', 'neutro', 'normal', 'serio', 'sonrisa', 'sorpresa', 'triste'].map(c => 'cabeza_' + c),
  ...['azul', 'camisa', 'gris', 'mameluco', 'rojo', 'verde'].map(c => 'cuerpo_' + c),
  ...['amarilla', 'roja', 'blanca'].flatMap(c => ['bufanda_' + c, 'bufanda_' + c + '_viento'])];

export const POSES = {
  quieto: [[[-0.27, 1.02], [-0.44, 0.62], [-0.40, 0.22]], [[0.27, 1.02], [0.44, 0.62], [0.40, 0.22]]],
  saludo: [[[-0.27, 1.02], [-0.46, 0.62], [-0.40, 0.24]], [[0.27, 1.02], [0.64, 1.10], [0.72, 1.58]]],
  jarras: [[[-0.27, 1.02], [-0.62, 0.70], [-0.34, 0.42]], [[0.27, 1.02], [0.62, 0.70], [0.34, 0.42]]],
  senala: [[[-0.27, 1.02], [-0.44, 0.62], [-0.40, 0.24]], [[0.27, 1.02], [0.66, 0.92], [1.02, 0.98]]],
  abierto: [[[-0.27, 1.02], [-0.64, 0.84], [-0.84, 0.52]], [[0.27, 1.02], [0.66, 0.80], [0.93, 0.48]]],
};
export const PIERNAS = {
  quieto: [-1, 1].map(s => [[s * 0.14, 1.02], [s * 0.16, 0.58], [s * 0.15, 0.16]]),
  paso: [[[-0.14, 1.02], [-0.20, 0.58], [-0.27, 0.16]], [[0.14, 1.02], [0.19, 0.58], [0.25, 0.16]]],
};

const col = c => new THREE.Color().setRGB(c[0], c[1], c[2]);        // colores en lineal, como en Blender

// cieloFuerza es más baja que en Blender (0,55): acá el cielo alumbra también dentro de las sombras y las lavaba.
export async function crearEscenario({ ss = 2, sol = { rx: -48, rz: 9, energia: 7.5, color: [1.0, 0.90, 0.76] },
  cieloFuerza = 0.33, cieloSat = 1.75, cieloTinte = [0.78, 1.06, 1.0], cieloGiro = 200, niebla = [[1.0, 0.93, 0.85], 0.0035],
  foco = 3.24, desenfoque = 10.5, maxDesenfoque = 22, sat = 1.25, vineta = 0.2, bloom = null, ao = null } = {}) {
  // efectos de prueba (23-dic): bloom (lo que tiene luz propia sangra luz) y sombra de contacto (oclusión ambiental).
  // Prendidos por defecto desde el 23-dic; un episodio los apaga con bloom: false / ao: false, o la página con ?fx=0.
  const fx = new URLSearchParams(location.search).get('fx');
  if (fx) { bloom ??= fx === '1' || fx.includes('bloom'); ao ??= fx === '1' || fx.includes('ao'); }
  bloom ??= true; ao ??= true;
  if (bloom === true) bloom = {};
  if (bloom) bloom = { fuerza: 0.11, umbral: 1.6, emision: 3.5, ...bloom };
  if (ao === true) ao = {};
  if (ao) ao = { radio: 0.45, fuerza: 0.75, ...ao };
  // tipografías de los carteles 3D: cargadas ANTES de dibujar cualquier texto (si no, sale la de reserva con serifas)
  await Promise.all([['Cartel', '/fonts/Fredoka.ttf', '300 700'], ['Mano', '/fonts/PatrickHand-Regular.ttf', '400']].map(async ([n, url, weight]) => {
    if ([...document.fonts].some(f => f.family === n)) return;
    const f = new FontFace(n, `url(${url})`, { weight }); await f.load(); document.fonts.add(f); }));
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  renderer.setSize(W, H); renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;
  document.body.prepend(renderer.domElement);
  const gl = renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');
  window.GL_RENDERER = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'desconocido';

  const scene = new THREE.Scene();
  const mundo = new THREE.Group(); mundo.rotation.x = -Math.PI / 2; scene.add(mundo);     // Blender (z arriba) -> three (y arriba)
  const camera = new THREE.PerspectiveCamera(2 * Math.atan(18 / 26) * 180 / Math.PI, W / H, 0.2, 900);
  mundo.add(camera);
  let destino = mundo;                               // dónde caen las piezas nuevas (un grupo por decorado)
  const en = g => { destino = g || mundo; return destino; };
  scene.fog = new THREE.FogExp2(col(niebla[0]), niebla[1]);

  // ---------------- sol ----------------
  // hacia dónde viaja la luz, en coordenadas de Blender (un sol de Blender apunta a -Z y se gira en X y después en Z)
  const a = rad(sol.rx), b = rad(sol.rz);
  const viaje = new THREE.Vector3(-Math.sin(a) * Math.sin(b), Math.sin(a) * Math.cos(b), -Math.cos(a));
  const SOMBRA_DIR = new THREE.Vector2(viaje.x, viaje.y).normalize();                    // hacia dónde cae la sombra en el piso
  const haciaSolMundo = new THREE.Vector3(-viaje.x, -viaje.z, viaje.y).normalize();      // en coordenadas de three
  const luz = new THREE.DirectionalLight(col(sol.color), sol.energia);
  const centro = new THREE.Vector3(0, 8, 0);
  luz.position.copy(centro).addScaledVector(viaje, -70); luz.target.position.copy(centro); mundo.add(luz, luz.target);
  luz.castShadow = true; luz.shadow.mapSize.set(4096, 4096);
  // caja de sombras ajustada a la calle: con una más grande las piernas de palito (5 cm) no llegan a dar sombra
  Object.assign(luz.shadow.camera, { left: -13, right: 13, top: 15, bottom: -13, near: 1, far: 160 });
  luz.shadow.bias = -0.0004; luz.shadow.normalBias = 0.012; luz.shadow.radius = 1.0;

  // ---------------- cielo: ilumina suave y se ve más saturado de lo que ilumina ----------------
  const hdr = await new RGBELoader().loadAsync(`${R}/cielo.hdr`);
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(hdr).texture; pm.dispose();
  scene.environmentIntensity = cieloFuerza;
  const cieloTex = hdr.clone(); cieloTex.mapping = THREE.UVMapping; cieloTex.minFilter = cieloTex.magFilter = THREE.LinearFilter;
  cieloTex.wrapS = THREE.RepeatWrapping; cieloTex.generateMipmaps = false; cieloTex.needsUpdate = true;
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(700, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { tCielo: { value: cieloTex }, uGiro: { value: rad(cieloGiro) }, uSat: { value: cieloSat }, uTinte: { value: new THREE.Vector3(...cieloTinte) } },
    vertexShader: `varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D tCielo; uniform float uGiro, uSat; uniform vec3 uTinte; varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir); d = vec3(d.x, -d.z, d.y);                               // three -> Blender
        float c = cos(uGiro), s = sin(uGiro); d = vec3(c * d.x - s * d.y, s * d.x + c * d.y, d.z);
        vec2 uv = vec2(atan(d.y, -d.x) / 6.2831853 + 0.5, atan(d.z, length(d.xy)) / 3.14159265 + 0.5);
        vec3 k = texture2D(tCielo, uv).rgb; float l = dot(k, vec3(0.2126, 0.7152, 0.0722));
        // el tinte saca el violeta del azul; pesa menos en las nubes (blancas) que en el cielo
        vec3 vivo = max(mix(vec3(l), k, uSat), 0.0); float azul = clamp((vivo.b - vivo.r) * 2.5, 0.0, 1.0);
        gl_FragColor = vec4(vivo * mix(vec3(1.0), uTinte, azul), 1.0);
      }` }));
  cielo.frustumCulled = false; scene.add(cielo);

  // ---------------- materiales ----------------
  const tl = new THREE.TextureLoader(), cache = {};
  const img = (url, color) => cache[url] ||= tl.loadAsync(url).then(t => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (color) t.colorSpace = THREE.SRGBColorSpace; return t; }, () => null);
  /** Material con textura escaneada. escala = repeticiones por metro (como el nodo Mapping de Blender). */
  async function pbr(carpeta, escala = 1, tinte = null, rug = null) {
    const [d, n, r] = await Promise.all([img(`${R}/tex/${carpeta}/Diffuse.jpg`, true), img(`${R}/tex/${carpeta}/nor_gl.jpg`), img(`${R}/tex/${carpeta}/Rough.jpg`)]);
    const m = new THREE.MeshStandardMaterial({ map: d, normalMap: n, normalScale: new THREE.Vector2(1.2, 1.2),
      roughnessMap: rug === null ? r : null, roughness: rug === null ? 1 : rug, metalness: 0 });
    if (tinte) m.color.setRGB(...tinte);
    m.userData.escala = escala; return m;
  }
  const liso = (color, rug = 0.7, emit = null, fuerza = 0) => new THREE.MeshStandardMaterial({ color: col(color), roughness: rug,
    emissive: emit ? col(emit) : new THREE.Color(0), emissiveIntensity: fuerza });
  /** Dibujo animado: color pleno, y un tono más oscuro en las caras que le dan la espalda al sol. */
  function toon(color, sombra = 0.55) {
    return new THREE.ShaderMaterial({ fog: true,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uColor: { value: col(color) }, uSombra: { value: sombra }, uSol: { value: haciaSolMundo.clone() } }]),
      vertexShader: `
        #include <common>
        #include <fog_pars_vertex>
        varying vec3 vN;
        void main() {
          vN = normalize(mat3(modelMatrix) * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `
        uniform vec3 uColor; uniform float uSombra; uniform vec3 uSol; varying vec3 vN;
        #include <common>
        #include <fog_pars_fragment>
        void main() {
          float d = dot(normalize(vN), uSol);
          gl_FragColor = vec4(d > -0.25 ? uColor : uColor * vec3(uSombra, uSombra, uSombra * 1.08), 1.0);
          #include <fog_fragment>
        }` });
  }
  const plano = (color, doble = true) => new THREE.MeshBasicMaterial({ color: col(color), side: doble ? THREE.DoubleSide : THREE.FrontSide });

  // ---------------- geometría (medidas y giros como en Blender) ----------------
  const sombras = m => { m.castShadow = m.receiveShadow = true; return m; };
  function caja(size, loc, mat, rot = [0, 0, 0], padre = destino) {
    const g = new THREE.BoxGeometry(size[0], size[1], size[2]), e = mat.userData && mat.userData.escala;
    if (e) { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, p.getY(i) * e, p.getZ(i) * e);
        else if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, p.getX(i) * e, p.getZ(i) * e);
        else uv.setXY(i, p.getX(i) * e, p.getY(i) * e);
      } }
    const m = sombras(new THREE.Mesh(g, mat)); m.position.set(...loc); m.rotation.set(rot[0], rot[1], rot[2], 'ZYX'); padre.add(m); return m;
  }
  function cil(r, h, loc, mat, v = 24, padre = destino) {
    const g = new THREE.CylinderGeometry(r, r, h, v), e = mat.userData && mat.userData.escala;
    if (e) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * r * e, uv.getY(i) * h * e); }
    g.rotateX(Math.PI / 2);
    const m = sombras(new THREE.Mesh(g, mat)); m.position.set(...loc); padre.add(m); return m;
  }
  /** Cable que cuelga entre dos puntos. Devuelve la función punto(t) para colgarle cosas. */
  function cable(a, b, caida = 0.6, radio = 0.012, mat = liso([0.02, 0.02, 0.02], 0.6)) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const punto = t => { const p = A.clone().lerp(B, t); p.z -= caida * 4 * t * (1 - t); return p; };
    const curva = new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => punto(i / 16)));
    destino.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 32, radio, 6), mat)); return punto;
  }
  /** Texto pintado en un plano parado que mira a -Y (girarlo con rotation.z). alto = altura de la letra en metros.
   *  familia: 'cartel' (Fredoka, redondeada; la de siempre) o 'mano' (Patrick Hand: pizarrones, carteles pintados a mano).
   *  ancho: lo máximo que puede ocupar en metros (el ancho del cartel menos el margen); si no entra, se achica. Desde el
   *  23-dic todo cartel pasa su ancho: el texto no puede sobresalir. (Antes era Montserrat y salía con la fuente de reserva
   *  del navegador, con serifas, porque se dibujaba antes de que cargara.) */
  function texto(txt, alto, color, { fuente = '600', familia = 'cartel', ancho = null, padre = destino } = {}) {
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), px = 160;
    const peso = familia === 'mano' ? '400' : String(Math.min(700, Number(fuente) || 600));
    const font = `${peso} ${px}px ${familia === 'mano' ? 'Mano' : 'Cartel'}`;
    g.font = font; const tw = g.measureText(txt).width; cv.width = Math.ceil(tw) + 40; cv.height = Math.ceil(px * 1.3);
    g.font = font; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, cv.width / 2, cv.height / 2 + px * 0.04);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const h = alto * 1.3 / 0.72, m = new THREE.Mesh(new THREE.PlaneGeometry(h * cv.width / cv.height, h).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.35 }));
    const anchoTexto = h * tw / cv.height;
    if (ancho && anchoTexto > ancho) m.scale.setScalar(ancho / anchoTexto);
    padre.add(m); return m;
  }

  // ---------------- objetos de Poly Haven (.glb) ----------------
  const glbs = {}, gl2 = new GLTFLoader();
  const cargarObjetos = ids => Promise.all(ids.map(async id => { glbs[id] = (await gl2.loadAsync(`${R}/models/${id}.glb`)).scene; }));
  /** Caja del objeto tal como viene (metros de glTF: x ancho, y alto, z fondo). */
  const medida = id => new THREE.Box3().setFromObject(glbs[id]);
  function traer(id, loc, rot = 0, escala = 1) {
    const raiz = new THREE.Group(), g = glbs[id].clone(true); g.rotation.x = Math.PI / 2;      // glTF (y arriba) -> Blender
    g.traverse(o => { if (o.isMesh) sombras(o); });
    raiz.add(g); raiz.position.set(...loc); raiz.rotation.z = rot; raiz.scale.setScalar(escala); destino.add(raiz); return raiz;
  }

  // ---------------- personajes 2D de recorte ----------------
  const piezas = {}, tintaMat = new THREE.MeshBasicMaterial({ color: TINTA });
  let centroSombrero = {};                         // sombreros cuyo centro de cabeza no está a 260 px del borde de abajo
  /** Carga las piezas de los personajes. Sin lista, carga todas las de assets/look2d/pj/piezas.json (obreros + vestuario). */
  async function cargarPiezas(nombres) {
    const indice = await fetch(`${R}/pj/piezas.json`).then(r => r.ok ? r.json() : null, () => null);
    if (indice) centroSombrero = indice.centro || {};
    nombres = nombres ? [...new Set([...nombres, ...nombres.map(n => n + '_atras').filter(n => indice && indice.todas.includes(n))])] : (indice ? indice.todas : PIEZAS);
    await Promise.all(nombres.map(async n => {
      const t = await tl.loadAsync(`${R}/pj/${n}.png`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const mat = new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide }); mat.color.setScalar(1.12);
      piezas[n] = { w: t.image.width / PPM, h: t.image.height / PPM, mat,
        prof: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide }) };
    }));
  }
  /** Dibujo plano que mira a -Y. pivote = punto del dibujo (0..1 desde abajo a la izquierda) que va en `pos` (x, z). */
  function carta(nombre, padre, pos, pivote = [0.5, 0.5], capa = 0, giro = 0) {
    const p = piezas[nombre]; if (!p) throw new Error('falta la pieza ' + nombre);
    const g = new THREE.PlaneGeometry(p.w, p.h).translate((0.5 - pivote[0]) * p.w, (0.5 - pivote[1]) * p.h, 0).rotateX(Math.PI / 2);
    const m = new THREE.Mesh(g, p.mat); m.customDepthMaterial = p.prof; m.castShadow = true;
    m.position.set(pos[0], capa, pos[1]); m.rotation.y = giro; padre.add(m); return m;
  }
  /** Brazo o pierna: trazo de tinta que pasa suave por los puntos (x, z). */
  function trazo(padre, pts, radio, capa) {
    const g = new THREE.Group(); g.position.y = capa; g.scale.y = 0.08; padre.add(g);
    const curva = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'catmullrom', 0.5);
    const t = new THREE.Mesh(new THREE.TubeGeometry(curva, 24, radio, 8), tintaMat); t.castShadow = true; g.add(t);
    for (const p of [pts[0], pts[pts.length - 1]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(radio, 12, 8), tintaMat); s.position.set(p[0], 0, p[1]); s.castShadow = true; g.add(s); }
    return g;
  }
  const contactoTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.72)'); gr.addColorStop(0.34, 'rgba(255,255,255,0.72)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv); })();
  const contactoMat = new THREE.MeshBasicMaterial({ color: col([0.035, 0.035, 0.07]), map: contactoTex, transparent: true, depthWrite: false });
  /** Personaje 2D: piezas dibujadas + brazos y piernas de palito, siempre de frente a la cámara. */
  function personaje2d({ x, y, cara = 'sonrisa', ropa = 'azul', sombrero = 'gorra_marron', bufanda = null, pose = 'quieto',
    piernas = 'quieto', escala = 0.85, ladeo = 0, inclina = 0, radio = 0.026 }) {
    const raiz = new THREE.Group(), cuerpo = new THREE.Group(), cab = new THREE.Group(); mundo.add(raiz); raiz.add(cuerpo); cuerpo.add(cab);
    cuerpo.position.z = 0.95; cuerpo.rotation.y = rad(inclina); cab.position.z = 1.16; cab.rotation.y = rad(ladeo);
    const pn = typeof piernas === 'string' ? PIERNAS[piernas] : piernas, br = typeof pose === 'string' ? POSES[pose] : pose;
    for (const p of pn) { trazo(raiz, p, radio, 0.012); carta('bota', raiz, [p[2][0] + 0.01, 0.10], [0.5, 0.3], -0.004); }
    for (const b of br) trazo(cuerpo, b, radio, 0.010);                                   // detrás del cuerpo: salen del costado
    carta('cuerpo_' + ropa, cuerpo, [0, 0.58], [0.5, 0.5], 0);
    if (bufanda) carta('bufanda_' + bufanda, cuerpo, [0.05, 1.10], [bufanda.endsWith('_viento') ? 220 / 800 : 0.5, 0.85], -0.006);
    carta('cabeza_' + cara, cab, [0, 0.48], [0.5, 0.5], -0.010);
    if (sombrero) carta(sombrero, cab, [0, 0.48], [0.5, 1 - 300 / 560], -0.014);
    for (const b of br) carta('mano', cuerpo, b[2], [0.5, 0.5], -0.018);
    raiz.position.set(x, y, -0.012); raiz.scale.setScalar(escala);
    const ang = Math.atan2(camera.position.x - x, -(camera.position.y - y)); raiz.rotation.z = ang;
    // sombra de contacto: mancha suave que une la suela con la sombra del sol (si no, parece flotar)
    for (const p of pn) {
      const lx = (p[2][0] + 0.01) * escala, m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), contactoMat);
      m.position.set(x + Math.cos(ang) * lx + SOMBRA_DIR.x * 0.10, y + Math.sin(ang) * lx + SOMBRA_DIR.y * 0.10, 0.006);
      m.scale.set(0.21 * escala, 0.27 * escala, 1); m.rotation.z = Math.atan2(-SOMBRA_DIR.x, SOMBRA_DIR.y); m.renderOrder = 2; mundo.add(m);
    }
    return { raiz, cuerpo, cab };
  }

  /** Personaje 2D que se mueve: se arma una vez y se posa en cada cuadro con .posar({...}).
   *  posar: x, y, alto (salto), cara, brazos y piernas (nombre de pose o puntos), ladeo (cabeza), inclina (cuerpo),
   *  aplastar (1 = normal), escala, t (segundo actual: mueve la bufanda al viento), visible, sinSombrero. */
  const puntaGeo = new THREE.SphereGeometry(1, 12, 8);
  function personaje({ cara = 'normal', ropa = 'azul', sombrero = 'gorra_marron', bufanda = null, extras = [], manos = 'mano', calzado = 'bota', escala = 0.85, radio = 0.026 } = {}) {
    const raiz = new THREE.Group(), cuerpo = new THREE.Group(), cab = new THREE.Group(); mundo.add(raiz); raiz.add(cuerpo); cuerpo.add(cab);
    cuerpo.position.z = 0.95; cab.position.z = 1.16;
    const miembro = (padre, capa) => { const g = new THREE.Group(); g.position.y = capa; g.scale.y = 0.08; padre.add(g);
      const tubo = new THREE.Mesh(new THREE.BufferGeometry(), tintaMat); tubo.castShadow = true; g.add(tubo);
      const puntas = [0, 1].map(() => { const s = new THREE.Mesh(puntaGeo, tintaMat); s.scale.setScalar(radio); s.castShadow = true; g.add(s); return s; });
      return { tubo, puntas }; };
    const poner = (m, pts) => { m.tubo.geometry.dispose();
      m.tubo.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'catmullrom', 0.5), 16, radio, 6);
      m.puntas[0].position.set(pts[0][0], 0, pts[0][1]); m.puntas[1].position.set(pts[pts.length - 1][0], 0, pts[pts.length - 1][1]); };
    const piernasM = [0, 1].map(() => miembro(raiz, 0.012)), botas = [0, 1].map(() => carta(calzado, raiz, [0, 0.10], [0.5, 0.3], -0.004));
    const brazosM = [0, 1].map(() => miembro(cuerpo, 0.010));
    carta('cuerpo_' + ropa, cuerpo, [0, 0.58], [0.5, 0.5], 0);
    const viento = !!bufanda && bufanda.endsWith('_viento');
    const buf = bufanda ? carta('bufanda_' + bufanda, cuerpo, [0.05, 1.10], [viento ? 220 / 800 : 0.5, 0.85], -0.006) : null;
    // sombrero o pelo: el centro de la cabeza queda a 260 px del borde de abajo del dibujo (salvo piezas.json); la melena va detrás
    const pivoteGorro = n => [0.5, (centroSombrero[n] ?? 260) / (piezas[n].h * PPM)];
    const atras = sombrero && piezas[sombrero + '_atras'] ? carta(sombrero + '_atras', cab, [0, 0.48], pivoteGorro(sombrero + '_atras'), -0.003) : null;
    const cabeza = carta('cabeza_' + cara, cab, [0, 0.48], [0.5, 0.5], -0.010);
    for (const e of extras) carta(e, cab, [0, 0.48], [0.5, 0.5], -0.012);                // anteojos, bigote, barba
    const gorro = sombrero ? carta(sombrero, cab, [0, 0.48], pivoteGorro(sombrero), -0.014) : null;
    const manosC = [0, 1].map(() => carta(manos, cuerpo, [0, 0], [0.5, 0.5], -0.018));
    const contactos = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), contactoMat); m.renderOrder = 2; mundo.add(m); return m; });
    const P = { raiz, cuerpo, cab, x: 0, y: 0,
      /** Punto del personaje en coordenadas de three (para carteles): altura z sobre la cadera, en metros del dibujo. */
      punto: (dx = 0, dz = 1.64) => cuerpo.localToWorld(new THREE.Vector3(dx, 0, dz)),
      posar(p) {
        const ver = p.visible !== false; raiz.visible = ver; contactos.forEach(c => { c.visible = ver; }); if (!ver) return P;
        const e = p.escala ?? escala, alto = p.alto || 0; P.x = p.x; P.y = p.y;
        raiz.position.set(p.x, p.y, -0.012 + alto); raiz.scale.set(e, e, e * (p.aplastar ?? 1));
        const ang = Math.atan2(camera.position.x - p.x, -(camera.position.y - p.y)); raiz.rotation.z = ang;
        cuerpo.rotation.y = rad(p.inclina || 0); cab.rotation.y = rad(p.ladeo || 0);
        if (p.cara) { const q = piezas['cabeza_' + p.cara]; cabeza.material = q.mat; cabeza.customDepthMaterial = q.prof; }
        if (gorro) gorro.visible = !p.sinSombrero; if (atras) atras.visible = !p.sinSombrero;
        if (buf && viento) { const q = piezas[`bufanda_${bufanda}_f${Math.floor((p.t || 0) * 9) % 8}`]; if (q) { buf.material = q.mat; buf.customDepthMaterial = q.prof; } }
        const pn = typeof p.piernas === 'string' ? PIERNAS[p.piernas] : (p.piernas || PIERNAS.quieto), br = typeof p.brazos === 'string' ? POSES[p.brazos] : (p.brazos || POSES.quieto);
        for (let i = 0; i < 2; i++) {
          poner(piernasM[i], pn[i]); botas[i].position.set(pn[i][2][0] + 0.01, -0.004, pn[i][2][1] - 0.06);
          poner(brazosM[i], br[i]); manosC[i].position.set(br[i][2][0], -0.018, br[i][2][1]);
          const lx = (pn[i][2][0] + 0.01) * e, h = Math.min(1, Math.max(0, ((pn[i][2][1] - 0.16) * e + alto) * 2.5)), c = contactos[i];
          c.position.set(p.x + Math.cos(ang) * lx + SOMBRA_DIR.x * 0.10, p.y + Math.sin(ang) * lx + SOMBRA_DIR.y * 0.10, 0.006);
          c.scale.set(0.21 * e * (1 - 0.7 * h), 0.27 * e * (1 - 0.7 * h), 1); c.rotation.z = Math.atan2(-SOMBRA_DIR.x, SOMBRA_DIR.y);
        }
        return P;
      } };
    return P;
  }
  /** Centra la caja de sombras del sol en un punto (cada decorado tiene el suyo). */
  function zonaLuz(x, y) { luz.position.set(x, y, 0).addScaledVector(viaje, -70); luz.target.position.set(x, y, 0); }

  // ---------------- salida: se dibuja al doble, se desenfoca el fondo, color y viñeta ----------------
  const rt = new THREE.WebGLRenderTarget(W * ss, H * ss, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    depthTexture: new THREE.DepthTexture(W * ss, H * ss) });
  const post = new THREE.ShaderMaterial({
    uniforms: { tColor: { value: rt.texture }, tProf: { value: rt.depthTexture }, uPx: { value: new THREE.Vector2(1 / W, 1 / H) },
      uCerca: { value: camera.near }, uLejos: { value: camera.far }, uFoco: { value: foco }, uK: { value: desenfoque }, uMax: { value: maxDesenfoque },
      uSat: { value: sat }, uGan: { value: new THREE.Vector3(1.05, 1.0, 0.94) }, uVin: { value: vineta },
      tBloom: { value: null }, uBloom: { value: bloom ? bloom.fuerza : 0 }, tAO: { value: null }, uAO: { value: ao ? ao.fuerza : 0 } },
    defines: { ...(bloom ? { BLOOM: 1 } : {}), ...(ao ? { AO: 1 } : {}) },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tColor, tProf, tBloom, tAO; uniform vec2 uPx; uniform float uCerca, uLejos, uFoco, uK, uMax, uSat, uVin, uBloom, uAO; uniform vec3 uGan; varying vec2 vUv;
      float dist(vec2 uv) { float d = texture2D(tProf, uv).x; return (uCerca * uLejos) / (uLejos - (uLejos - uCerca) * d); }
      float coc(float d) { return min(abs(1.0 - uFoco / d) * uK, uMax); }
      void main() {
        float dc = dist(vUv), rc = coc(dc); vec3 c = texture2D(tColor, vUv).rgb; float tot = 1.0, r = 1.0, ang = 0.0;
        for (int i = 0; i < 220; i++) {
          if (r >= uMax) break;
          vec2 tc = vUv + vec2(cos(ang), sin(ang)) * uPx * r;
          float ds = dist(tc), rs = coc(ds); if (ds > dc) rs = clamp(rs, 0.0, rc * 2.0);
          c += mix(c / tot, texture2D(tColor, tc).rgb, smoothstep(r - 0.5, r + 0.5, rs)); tot += 1.0;
          r += 1.0 / r; ang += 2.39996323;
        }
        c /= tot;
        #ifdef AO
        float o = 0.0;                                                     // la oclusión sale con grano: se suaviza 4x4
        for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) o += texture2D(tAO, vUv + (vec2(x, y) + 0.5) * uPx).r;
        c *= mix(1.0, o / 16.0, uAO);
        #endif
        #ifdef BLOOM
        c += texture2D(tBloom, vUv).rgb * uBloom;
        #endif
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(mix(vec3(l), c, uSat), 0.0) * uGan;
        vec2 q = (vUv - 0.5) * 2.0 / vec2(0.95, 0.75); float m = 1.0 - smoothstep(0.45, 1.55, length(q));
        c *= 1.0 - uVin * (1.0 - min(1.0, m + 0.25));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const postEscena = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const cuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); cuad.frustumCulled = false; postEscena.add(cuad);
  const pasar = (mat, destino) => { cuad.material = mat; renderer.setRenderTarget(destino); renderer.render(postEscena, postCam); };
  const vert = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
  const rtMedio = (w, h) => new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h),
    { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });

  // bloom: cadena de mitades (filtro "dual Kawase"). Solo lo que pasa el umbral; lo que tiene emisión se enciende más
  // para que sea eso (faroles, pantallas, chispas) lo que brilla y no las paredes al sol.
  let bajar, subir, nivBaja = [], nivSube = [];
  if (bloom) {
    for (let i = 1; i <= 6; i++) { nivBaja.push(rtMedio(W >> i, H >> i)); nivSube.push(rtMedio(W >> i, H >> i)); }
    bajar = new THREE.ShaderMaterial({ vertexShader: vert, uniforms: { tSrc: { value: null }, uTx: { value: new THREE.Vector2() }, uUmbral: { value: -1 } },
      fragmentShader: `uniform sampler2D tSrc; uniform vec2 uTx; uniform float uUmbral; varying vec2 vUv;
        vec3 f(vec2 uv) { vec3 c = min(texture2D(tSrc, uv).rgb, vec3(40.0)); if (uUmbral < 0.0) return c;
          float b = max(c.r, max(c.g, c.b)), k = uUmbral * 0.5, s = clamp(b - uUmbral + k, 0.0, 2.0 * k);
          return c * max(s * s / (4.0 * k + 1e-5), b - uUmbral) / max(b, 1e-5); }
        void main() { gl_FragColor = vec4((f(vUv) * 4.0 + f(vUv - uTx) + f(vUv + uTx) + f(vUv + vec2(uTx.x, -uTx.y)) + f(vUv - vec2(uTx.x, -uTx.y))) / 8.0, 1.0); }` });
    subir = new THREE.ShaderMaterial({ vertexShader: vert, uniforms: { tSrc: { value: null }, tBase: { value: null }, uTx: { value: new THREE.Vector2() } },
      fragmentShader: `uniform sampler2D tSrc, tBase; uniform vec2 uTx; varying vec2 vUv;
        void main() { vec2 h = uTx; vec3 s =
          texture2D(tSrc, vUv + vec2(-2.0 * h.x, 0.0)).rgb + texture2D(tSrc, vUv + vec2(2.0 * h.x, 0.0)).rgb +
          texture2D(tSrc, vUv + vec2(0.0, -2.0 * h.y)).rgb + texture2D(tSrc, vUv + vec2(0.0, 2.0 * h.y)).rgb +
          2.0 * (texture2D(tSrc, vUv + h).rgb + texture2D(tSrc, vUv - h).rgb + texture2D(tSrc, vUv + vec2(h.x, -h.y)).rgb + texture2D(tSrc, vUv + vec2(-h.x, h.y)).rgb);
          gl_FragColor = vec4(s / 12.0 + texture2D(tBase, vUv).rgb, 1.0); }` });
    post.uniforms.tBloom.value = nivSube[0].texture;
  }
  const encendidos = new WeakSet();
  function encender() {               // una vez por material: solo las luces (emisión >= 1: focos, lámparas); vidrios y tintes quedan igual
    scene.traverse(o => { const m = o.material; if (!m || Array.isArray(m) || encendidos.has(m)) return; encendidos.add(m);
      if (m.emissive && m.emissiveIntensity >= 1 && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.05) m.emissiveIntensity *= bloom.emision; });
  }

  // sombra de contacto: oclusión ambiental a partir de la profundidad (16 muestras en media esfera, con control de
  // rango para que el borde de un personaje no oscurezca lo que está muy atrás). Se suaviza en la pasada final.
  let ocl, rtAO;
  if (ao) {
    rtAO = rtMedio(W, H);
    const nucleo = [];
    for (let i = 0; i < 16; i++) { const v = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random()).normalize();
      const s = (i + 1) / 16; v.multiplyScalar(Math.random() * (0.1 + 0.9 * s * s)); nucleo.push(v); }
    ocl = new THREE.ShaderMaterial({ vertexShader: vert,
      uniforms: { tProf: { value: rt.depthTexture }, uProy: { value: new THREE.Matrix4() }, uInv: { value: new THREE.Matrix4() },
        uRadio: { value: ao.radio }, uPx: { value: new THREE.Vector2(1 / (W * ss), 1 / (H * ss)) }, uNucleo: { value: nucleo } },
      fragmentShader: `uniform sampler2D tProf; uniform mat4 uProy, uInv; uniform float uRadio; uniform vec2 uPx; uniform vec3 uNucleo[16]; varying vec2 vUv;
        vec3 pos(vec2 uv) { float d = texture2D(tProf, uv).x; vec4 v = uInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
        void main() {
          float d = texture2D(tProf, vUv).x; if (d >= 1.0) { gl_FragColor = vec4(1.0); return; }
          vec3 p = pos(vUv);
          vec3 px = pos(vUv + vec2(uPx.x, 0.0)) - p, nx = p - pos(vUv - vec2(uPx.x, 0.0));
          vec3 py = pos(vUv + vec2(0.0, uPx.y)) - p, ny = p - pos(vUv - vec2(0.0, uPx.y));
          vec3 n = normalize(cross(abs(px.z) < abs(nx.z) ? px : nx, abs(py.z) < abs(ny.z) ? py : ny));
          if (dot(n, p) > 0.0) n = -n;                                       // la normal mira a la cámara
          float a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2831853;
          vec3 r = vec3(cos(a), sin(a), 0.0), t = normalize(r - n * dot(r, n)), b = cross(n, t);
          float oc = 0.0;
          for (int i = 0; i < 16; i++) {
            vec3 s = p + mat3(t, b, n) * uNucleo[i] * uRadio;
            vec4 q = uProy * vec4(s, 1.0); vec2 uv = q.xy / q.w * 0.5 + 0.5;
            float z = pos(uv).z;
            oc += (z >= s.z + 0.02 ? 1.0 : 0.0) * smoothstep(0.0, 1.0, uRadio / abs(p.z - z));
          }
          float lejos = smoothstep(25.0, 45.0, -p.z);                     // lejos no aporta y la profundidad pierde precisión
          gl_FragColor = vec4(vec3(mix(1.0 - oc / 16.0, 1.0, lejos)), 1.0);
        }` });
    post.uniforms.tAO.value = rtAO.texture;
  }

  const pc = new THREE.Vector3();
  function render() {
    camera.updateMatrixWorld(true); cielo.position.copy(camera.getWorldPosition(pc));
    if (bloom) encender();
    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    if (ao) { ocl.uniforms.uProy.value.copy(camera.projectionMatrix); ocl.uniforms.uInv.value.copy(camera.projectionMatrixInverse); pasar(ocl, rtAO); }
    if (bloom) {
      let src = rt;
      nivBaja.forEach((d, i) => { bajar.uniforms.tSrc.value = src.texture; bajar.uniforms.uTx.value.set(0.5 / d.width, 0.5 / d.height);
        bajar.uniforms.uUmbral.value = i === 0 ? bloom.umbral : -1; pasar(bajar, d); src = d; });
      src = nivBaja[nivBaja.length - 1];
      for (let i = nivBaja.length - 2; i >= 0; i--) { subir.uniforms.tSrc.value = src.texture; subir.uniforms.tBase.value = nivBaja[i].texture;
        subir.uniforms.uTx.value.set(0.5 / src.width, 0.5 / src.height); pasar(subir, nivSube[i]); src = nivSube[i]; }
    }
    pasar(post, null);
  }

  return { renderer, scene, mundo, camera, luz, post, render, SOMBRA_DIR, ss, en, zonaLuz,
    pbr, liso, toon, plano, caja, cil, cable, texto, cargarObjetos, traer, medida, cargarPiezas, carta, trazo, personaje2d, personaje };
}

// ---------------- movimiento de los personajes ----------------
/** Mezcla dos poses de brazos o de piernas (k de 0 a 1). */
export const mezclar = (a, b, k) => a.map((m, i) => m.map((p, j) => [p[0] + (b[i][j][0] - p[0]) * k, p[1] + (b[i][j][1] - p[1]) * k]));
/** Piernas caminando: fase = pasos dados (sube de a 1 por ciclo). Los pies se cruzan y el que avanza se levanta. */
export const piernasCaminando = (fase, zancada = 0.2) => [-1, 1].map(s => {
  const ph = fase * 2 * Math.PI + (s > 0 ? Math.PI : 0), fx = s * 0.10 + zancada * Math.sin(ph), fz = 0.16 + 0.11 * Math.max(0, Math.cos(ph));
  return [[s * 0.13, 1.02], [(s * 0.13 + fx) / 2 + s * 0.02, (1.02 + fz) / 2 + 0.03 * Math.max(0, Math.cos(ph))], [fx, fz]]; });
/** Brazos que acompañan el paso. */
export const brazosCaminando = (fase, vaiven = 0.14) => [-1, 1].map(s => {
  const d = vaiven * Math.sin(fase * 2 * Math.PI + (s > 0 ? 0 : Math.PI));
  return [[s * 0.27, 1.02], [s * 0.42 + d * 0.5, 0.62], [s * 0.40 + d, 0.24 + Math.abs(d) * 0.3]]; });

// ---------------- episodio completo: tiempos de la voz, cámara por tomas, carteles y sonidos ----------------
const suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
/** Igual que setup() de lib/scene.js pero con este look. Las tomas y los puntos van en coordenadas de Blender.
 *    const k = await montar('mi_ep');  const { L, c, at, END, sfx, tag } = k;
 *    k.shots([{ t: 0, pos: [x, y, z], look: [x, y, z] }, { t: c[2], ..., cut: true }]);  k.run(t => { ...posar... }); */
export async function montar(ep, opciones = {}) {
  const timing = await (await fetch(`/out/${ep}/timing.json`)).json();
  await Promise.all([document.fonts.load('800 100px Montserrat'), document.fonts.load('600 100px Montserrat')]);
  const L = await crearEscenario(opciones), { camera, mundo, scene } = L;
  const END = timing.duration; window.DURATION = END;
  const c = timing.frases.map(f => f.start);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
  const at = (word, from = 0) => { const w = timing.words.find(x => x.start >= from - 0.01 && norm(x.text).startsWith(norm(word)));
    if (!w) console.warn(`at(): no se dice "${word}" después de ${from}`); return w ? w.start : from; };
  const SFX = []; window.SFX = SFX;
  const sfx = (t, name, vol = 0.6) => SFX.push([+Math.max(t, 0).toFixed(3), name, vol]);

  // carteles: los mismos del formato (HTML encima de la imagen), con el punto en coordenadas de Blender
  const { makeTags } = await import('/lib/kit.js');
  const tags = makeTags(camera), tmp = new THREE.Vector3();
  /** { text, big?, en?: [x,y,z] de Blender | () => Vector3 de three (ej. personaje.punto()), off: [dx, dy], from, to } */
  const tag = o => {
    if (o.big && o.from < 2.5) { const dur = o.to - o.from; o.from = 2.5; o.to = Math.max(o.to, 2.5 + Math.min(Math.max(dur, 1.6), 2.4)); }   // PAUTAS §9
    if (o.en) o.at = typeof o.en === 'function' ? o.en : () => mundo.localToWorld(tmp.set(...o.en));
    tags.add(o); sfx(o.from, 'pop', o.big ? 0.5 : 0.35); return o;
  };
  const BIG = [540, 400];

  // destello de pantalla (explosiones) y sacudón de cámara
  const velo = document.createElement('div'); velo.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;opacity:0';
  document.body.insertBefore(velo, document.getElementById('lines'));
  const destellos = [], sacudones = [];
  const destello = (t0, dur = 0.5, color = '#fff6d8', fuerza = 1) => destellos.push({ t0, dur, color, fuerza });
  const sacudir = (t0, amp = 0.12, dur = 0.7) => sacudones.push({ t0, amp, dur });

  let lista = null, tomaActual = -1;
  const pa = new THREE.Vector3(), la = new THREE.Vector3(), pb = new THREE.Vector3(), lb = new THREE.Vector3(), q = new THREE.Vector3(), w = new THREE.Vector3();
  const desBase = L.post.uniforms.uK.value;
  /** Tomas: [{ t, pos, look, cut?: cambio de lugar, glide?: viaje suave desde la toma anterior, foco?: metros,
   *  des?: cuánto desenfoque (1 = normal; 0.3 en planos generales, para que se lea todo) }].
   *  Sin cut ni glide = zoom de un tirón (0,35 s). La cámara nunca queda quieta: empuje lento y vaivén. */
  function shots(list, { sway = 0.009, push = 0.05, move = 0.35 } = {}) {
    lista = list;
    for (const s of list) if (!s.cut && !s.glide && s.t > 0) sfx(s.t, 'whoosh', 0.3);
    for (const s of list) if (s.cut) sfx(s.t, 'whoosh', 0.5);
    const estado = (i, t, pos, look) => { const s = list[i], n = list[i + 1]; pos.set(...s.pos); look.set(...s.look);
      if (n && n.glide) { const k = suave((t - s.t) / (n.t - s.t)); pos.lerp(q.set(...n.pos), k); look.lerp(q.set(...n.look), k); }
      else pos.lerp(look, 1 - Math.exp(-push * Math.min(t - s.t, 8))); };
    return t => {
      let i = 0; while (i < list.length - 1 && list[i + 1].t <= t) i++;
      estado(i, t, pa, la); const s = list[i];
      if (i && !s.cut && !s.glide && t < s.t + move) { estado(i - 1, t, pb, lb); const k = suave((t - s.t) / move); pa.copy(pb.lerp(pa, k)); la.copy(lb.lerp(la, k)); }
      if (i !== tomaActual) { tomaActual = i; L.zonaLuz(Math.round(la.x / 4) * 4, Math.round(la.y / 4) * 4); }
      const d = pa.distanceTo(la) * sway; let sx = d * Math.sin(t * 0.9), sz = d * 0.6 * Math.sin(t * 0.7 + 1.3);
      for (const k of sacudones) { const u = (t - k.t0) / k.dur; if (u > 0 && u < 1) { const a = k.amp * (1 - u) * (1 - u); sx += a * Math.sin(t * 61); sz += a * Math.sin(t * 47 + 1); } }
      camera.position.set(pa.x + sx, pa.y, pa.z + sz);
      camera.lookAt(mundo.localToWorld(w.copy(la))); camera.rotateZ(0.005 * Math.sin(t * 0.8));
      L.post.uniforms.uFoco.value = s.foco || pa.distanceTo(la); L.post.uniforms.uK.value = desBase * (s.des ?? 1);
      return i;
    };
  }
  /** Arranca: en cada cuadro se mueve la cámara, update(t, toma) posa todo, y se dibuja. */
  function run(update) {
    if (!lista) throw new Error('falta k.shots([...]) antes de k.run()');
    const cam = shots.__cam;
    const frame = t => {
      scene.updateMatrixWorld(); const i = cam(t); scene.updateMatrixWorld();
      update(t, i); scene.updateMatrixWorld(); tags.update(t);
      let op = 0, colr = '#fff'; for (const d of destellos) { const u = (t - d.t0) / d.dur; if (u >= 0 && u < 1) { const o = d.fuerza * (1 - u) * (1 - u); if (o > op) { op = o; colr = d.color; } } }
      velo.style.opacity = op; velo.style.background = colr;
      L.render();
    };
    window.renderFrame = frame; frame(0); window.ready = true;
  }
  const tomar = list => { shots.__cam = shots(list); };
  return { L, timing, END, c, at, sfx, tag, tags, BIG, shots: tomar, run, destello, sacudir };
}
