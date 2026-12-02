// Episodio: el ejército de terracota (1974). Cuatro decorados uno al lado del otro en x:
// CAMPO (0: campo chino con el pozo en CORTE, los campesinos y la primera cabeza), FOSAS (40: la fosa con filas de
// soldados, carros y caballos; a la derecha el rincón de excavación con los soldados pintados), TUMBA (80: el
// montículo del emperador con la puerta y el candado) y CÁMARA (120: adentro de la tumba, el emperador esperando).
// Tiempos de out/terracota/timing.json (python -m anim3d.narrar terracota).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills } from '/lib/decor.js';

const k = await setup('terracota');
const { scene, c, at, END, sfx, tag, BIG } = k;
const AX = 0, FX = 40, TX = 80, CX = 120;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();

// ---------- tiempos (palabras) ----------
const campT = at('campesinos', 0), cavT = at('cavaban', 0), pozoT = at('pozo', 0), encT = at('encontraron', 0), ejT = at('ejercito', 0);
const yangT = at('yang', c[1]), cavanT = at('cavan', c[1]), saleT = at('sale', c[1]), cabT = at('cabeza', c[1]);
const llamT = at('llaman', c[2]), arqT = at('arqueologos', c[2]), noT = at('no', c[2]), solT = at('soldados', c[2]);
const realT = at('real', c[3]), carasT = at('caras', c[3]);
const ochoT = at('ocho', c[4]), cientoT = at('ciento', c[4]), cabaT = at('seiscientos', c[4]);
const dosT = at('dos', c[5]), custT = at('custodiar', c[5]), primT = at('primer', c[5]), qinT = at('qin', c[5]);
const pintT = at('pintados', c[6]), rosT = at('rosadas', c[6]), rojaT = at('roja', c[6]), verdeT = at('verde', c[6]), violT = at('violeta', c[6]);
const aireT = at('aire', c[7]), enrT = at('enrosca', c[7]), quinceT = at('quince', c[7]), cuatroT = at('cuatro', c[7]), caeT = at('cae', c[7]);
const excT = at('excavan', c[8]), pincT = at('pinceles', c[8]), rocT = at('rocian', c[8]), colT = at('colores', c[8]);
const colinaT = at('colina', c[9]), kmT = at('kilometro', c[9]), nuncaT = at('nunca', c[9]);
const cronT = at('cronica', c[10]), riosT = at('rios', c[10]), tierraT = at('tierra', c[10]), merc2T = at('mercurio', tierraT);
const dejanT = at('dejan', c[11]), cerrT = at('cerrada', c[11]), cuidT = at('cuidar', c[11]);
const dos2T = at('dos', c[12]), empT = at('emperador', c[12]), sinT = at('sin', c[12]);
const CUT_F = noT - 0.12;                                  // corte del campo a la fosa
const inCampo = t => t < CUT_F, inFosa = t => (t >= CUT_F && t < c[5]) || (t >= c[6] && t < c[9]);
const inTumba = t => (t >= c[5] && t < c[6]) || (t >= c[9] && t < c[12]), inCamara = t => t >= c[12];

// ---------- utilidades ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const mesh = (geo, color, w = 0.014) => outlined(new THREE.Mesh(geo, color.isMaterial ? color : flat(color)), w);
/** Cara de tierra cortada: capas de loess, piedritas y raíces arriba. */
function strata(seed, dark = 1) {
  return (g, W, H) => {
    let s = seed; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const cols = ['#8a5a36', '#d9b57a', '#cfa66b', '#c4975c', '#b9874f', '#ad7b47', '#a06f3f'].map(cc => { const q = new THREE.Color(cc).multiplyScalar(dark); return '#' + q.getHexString(); });
    const bands = [0, 0.05, 0.22, 0.4, 0.58, 0.76, 0.9, 1.01];
    for (let i = 0; i < 7; i++) {
      g.fillStyle = cols[i]; g.beginPath(); g.moveTo(0, H * bands[i]);
      for (let x = 0; x <= W; x += W / 24) g.lineTo(x, H * bands[i] + (i ? 8 * Math.sin(x * 0.01 + i * 2 + seed) : 0));
      g.lineTo(W, H); g.lineTo(0, H); g.fill();
    }
    g.strokeStyle = 'rgba(30,20,40,.25)'; g.lineWidth = 3;
    for (let i = 1; i < 7; i++) { g.beginPath(); for (let x = 0; x <= W; x += W / 24) { const y = H * bands[i] + 8 * Math.sin(x * 0.01 + i * 2 + seed); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    for (let i = 0; i < W * H / 2600; i++) { const x = r() * W, y = H * (0.08 + r() * 0.9); g.fillStyle = r() < 0.5 ? 'rgba(90,60,40,.35)' : 'rgba(255,240,200,.3)'; g.beginPath(); g.ellipse(x, y, 3 + r() * 7, 2 + r() * 4, r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = '#6b4424'; g.lineWidth = 3;
    for (let i = 0; i < W / 40; i++) { const x = r() * W; g.beginPath(); g.moveTo(x, H * 0.04); g.quadraticCurveTo(x + (r() - 0.5) * 40, H * 0.1, x + (r() - 0.5) * 30, H * (0.12 + r() * 0.08)); g.stroke(); }
    g.fillStyle = '#5f9a3a'; g.fillRect(0, 0, W, Math.max(6, H * 0.018));
    g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 2); g.lineTo(W, 2); g.stroke();
  };
}
const earthPic = (parent, w, h, x, y, z, seed, dark = 1, px = 1024) => picture(parent, w, h, x, y, z, strata(seed, dark), px);

// ---------- terracota: estatuas con piezas que se pueden "pintar" ----------
const TERRA = { skin: 0xc98d5f, shirt: 0xb37046, hair: 0x8f5833, trim: 0xa8683e, skirt: 0xbd7a4c };
const PAINT1 = { skin: 0xf6c2a8, shirt: 0xd23a32, hair: 0x2b2118, trim: 0x8a52c0, skirt: 0x3f9a5a };
const PAINT2 = { skin: 0xf6c2a8, shirt: 0x3f9a5a, hair: 0x2b2118, trim: 0xd23a32, skirt: 0x8a52c0 };
const MOODS_S = ['neutral', 'sly', 'angry', 'neutral', 'worried', 'sly', 'angry', 'neutral'];
function makeStatue({ mood = 'neutral', mustache = false, armor = true, cap = false, s = 1, face = 0, arms = 0 } = {}) {
  const tn = makeToon({ shirt: TERRA.shirt, skin: TERRA.skin, hair: TERRA.hair, mustache, trim: TERRA.trim, detail: armor ? ['stripes', 'collar', 'belt'] : ['collar', 'belt'],
    hat: null });
  scene.add(tn.root); tn.root.userData.s0 = s;
  const body = tn.head.parent;
  const skirt = mesh(new THREE.CylinderGeometry(0.205, 0.27, 0.24, 22, 1, true), flat(TERRA.skirt, { side: THREE.DoubleSide }), 0.012); skirt.position.y = 0.58; body.add(skirt);
  if (cap) { const cp = mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.14, 20), TERRA.hair, 0.012); cp.position.y = 0.27; cp.rotation.x = -0.15; tn.head.add(cp); }
  else { const bun = mesh(new THREE.SphereGeometry(0.1, 14, 10), TERRA.hair, 0.012); bun.position.set(0.09, 0.27, -0.12); tn.head.add(bun); }
  const parts = [];
  tn.root.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.isMeshToonMaterial) return;
    for (const role of Object.keys(TERRA)) if (o.material.color.equals(new THREE.Color(TERRA[role]))) { parts.push({ mat: o.material, role }); break; }
  });
  const x0 = 0, z0 = 0;
  const pose = (x, z) => {
    const armsP = arms === 0 ? { handR: V(x + 0.27, 0.95, z + 0.16), wR: 1, handL: V(x - 0.27, 0.62, z + 0.04), wL: 1 }
      : arms === 1 ? { handR: V(x + 0.27, 0.62, z + 0.04), wR: 1, handL: V(x - 0.27, 0.62, z + 0.04), wL: 1 }
      : { handR: V(x + 0.24, 0.9, z + 0.2), wR: 1, handL: V(x - 0.24, 0.9, z + 0.2), wL: 1 };
    tn.pose({ x, z, face, mood, look: V(x + Math.sin(face) * 3, 1.4, z + 3), ...armsP });
    tn.root.scale.setScalar(s);
  };
  return { tn, parts, pose, x: x0, z: z0,
    paint(pal, kk) { for (const p of parts) { const key = typeof kk === 'number' ? kk : (kk[p.role] ?? 0); p.mat.color.set(TERRA[p.role]).lerp(new THREE.Color(pal[p.role]), key); } } };
}
/** Soldado simple para las filas del fondo (sin cara: queda lejos). */
function farSoldier(parent, x, z, s) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  const b = mesh(new THREE.CapsuleGeometry(0.19, 0.42, 4, 12), TERRA.shirt, 0.02); b.position.y = 0.72; g.add(b);
  const sk = mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.24, 14), TERRA.skirt, 0.014); sk.position.y = 0.5; g.add(sk);
  for (const sx of [-1, 1]) { const l = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 8), TERRA.trim, 0.01); l.position.set(sx * 0.09, 0.2, 0); g.add(l); }
  const h = mesh(new THREE.SphereGeometry(0.27, 16, 12), TERRA.skin, 0.02); h.position.y = 1.32; g.add(h);
  const bun = mesh(new THREE.SphereGeometry(0.09, 10, 8), TERRA.hair, 0.01); bun.position.set(0.08, 1.58, -0.1); g.add(bun);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 8, 0, PI * 2, 0, 1.0), flat(TERRA.hair)); cap.position.y = 1.32; cap.rotation.x = -0.25; g.add(cap);
  return g;
}
/** Caballo de terracota de perfil (mira a +x). */
function makeHorse(parent, x, z, color = 0xb57446) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const body = mesh(new THREE.CapsuleGeometry(0.2, 0.55, 6, 14), color, 0.02); body.rotation.z = PI / 2; body.position.y = 0.78; g.add(body);
  const neck = mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.48, 12), color, 0.016); neck.position.set(0.42, 1.02, 0); neck.rotation.z = -0.65; g.add(neck);
  const head = new THREE.Group(); head.position.set(0.62, 1.2, 0); g.add(head);
  const hm = mesh(new THREE.CapsuleGeometry(0.1, 0.22, 4, 12), color, 0.016); hm.rotation.z = PI / 2 + 0.55; hm.position.set(0.05, -0.05, 0); head.add(hm);
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(0.04, 0.12, 8), color, 0.008); ear.position.set(-0.05, 0.13, s * 0.05); head.add(ear);
    const ew = new THREE.Mesh(new THREE.CircleGeometry(0.034, 14), basic(0xffffff)); ew.position.set(-0.01, 0.03, s * 0.105); if (s < 0) ew.rotation.y = PI; head.add(ew);
    const er = new THREE.Mesh(new THREE.CircleGeometry(0.042, 14), INK); er.position.set(-0.01, 0.03, s * 0.103); if (s < 0) er.rotation.y = PI; head.add(er);
    const ep = new THREE.Mesh(new THREE.CircleGeometry(0.017, 10), INK); ep.position.set(0.0, 0.025, s * 0.108); if (s < 0) ep.rotation.y = PI; head.add(ep);
    const nn = new THREE.Mesh(new THREE.CircleGeometry(0.014, 8), INK); nn.position.set(0.19, -0.2, s * 0.06); nn.rotation.y = s * 0.9; head.add(nn);
  }
  const mane = mesh(new THREE.BoxGeometry(0.06, 0.46, 0.05), 0x8f5833, 0.01); mane.position.set(0.34, 1.12, 0); mane.rotation.z = -0.65; g.add(mane);
  const legs = [[0.27, 0.1], [0.27, -0.1], [-0.27, 0.1], [-0.27, -0.1]].map(([lx, lz]) => { const l = mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.6, 8), color, 0.01); l.position.set(lx, 0.3, lz); g.add(l); return l; });
  const tail = mesh(new THREE.ConeGeometry(0.06, 0.35, 8), 0x8f5833, 0.01); tail.position.set(-0.52, 0.72, 0); tail.rotation.z = -0.5; g.add(tail);
  return { g, head, tail, legs };
}
function makeChariot(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  block(g, 0xa8683e, -0.32, 0.32, 0.45, 0.62, -0.36, 0.36, 0.014);
  for (const zz of [-0.34, 0.34]) block(g, 0x9a5f38, -0.32, 0.32, 0.62, 0.95, zz - 0.025, zz + 0.025, 0.01);
  block(g, 0x9a5f38, -0.34, -0.29, 0.62, 0.95, -0.36, 0.36, 0.01);
  for (const zz of [-0.45, 0.45]) {
    const w = mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 26), 0x7a4b2a, 0.01); w.position.set(0, 0.38, zz); g.add(w);
    for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.7, 0.02), flat(0x8a5a33)); sp.position.set(0, 0.38, zz); sp.rotation.z = i * PI / 6; g.add(sp); }
    const hub = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 12), 0x6b4424, 0.01); hub.rotation.x = PI / 2; hub.position.set(0, 0.38, zz); g.add(hub);
  }
  const pole = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 8), 0x8a5a33, 0.01); pole.rotation.z = PI / 2 - 0.12; pole.position.set(0.95, 0.62, 0); g.add(pole);
  const umb = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20), 0xa8683e, 0.012); umb.position.set(0, 1.55, 0); g.add(umb);
  const um2 = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.95, 6), 0x6b4424, 0.006); um2.position.set(0, 1.08, 0); g.add(um2);
  return g;
}
// ---------- utilería ----------
function makeShovel() {
  const g = new THREE.Group(); scene.add(g);
  const h = mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.05, 8), 0xc08a54, 0.008); h.rotation.x = PI / 2; h.position.z = 0.4; g.add(h);
  const b = mesh(new THREE.BoxGeometry(0.2, 0.025, 0.24), 0x8a8f99, 0.01); b.position.z = 0.98; g.add(b);
  g.userData.tip = new THREE.Object3D(); g.userData.tip.position.z = 1.08; g.add(g.userData.tip);
  g.aim = (a, b2) => { g.position.copy(a); g.lookAt(b2); };
  return g;
}
function conicalHat(tn, color = 0xe2c477) {
  const h = mesh(new THREE.ConeGeometry(0.46, 0.24, 26), color, 0.016); h.position.y = 0.36; tn.head.add(h);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.012, 6, 26), INK); band.rotation.x = PI / 2; band.position.y = 0.3; tn.head.add(band);
}
function pithHelmet(tn) {
  const h = mesh(new THREE.SphereGeometry(0.31, 22, 12, 0, PI * 2, 0, PI / 2), 0xe8dcb0, 0.016); h.position.y = 0.17; tn.head.add(h);
  const br = mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.025, 26), 0xe8dcb0, 0.012); br.position.y = 0.18; tn.head.add(br);
  const bd = mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.05, 26), 0x7a5a3a, 0.006); bd.position.y = 0.21; tn.head.add(bd);
}
function makeBrush() {
  const g = new THREE.Group(); scene.add(g);
  const h = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 8), 0xd63c3c, 0.006); h.position.y = 0.0; g.add(h);
  const ferr = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 8), 0xb9bec8, 0.005); ferr.position.y = -0.15; g.add(ferr);
  const br = mesh(new THREE.CylinderGeometry(0.035, 0.022, 0.08, 10), 0xf0d9a0, 0.006); br.position.y = -0.21; g.add(br);
  return g;
}
function makeSpray() {
  const g = new THREE.Group(); scene.add(g);
  const b = mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.2, 14), 0x7cc4f0, 0.01); g.add(b);
  const top = mesh(new THREE.BoxGeometry(0.06, 0.06, 0.12), 0xffffff, 0.008); top.position.set(0, 0.13, 0.03); g.add(top);
  const tr = mesh(new THREE.BoxGeometry(0.02, 0.07, 0.02), 0xffffff, 0.006); tr.position.set(0, 0.08, 0.08); g.add(tr);
  g.userData.tip = new THREE.Object3D(); g.userData.tip.position.set(0, 0.13, 0.1); g.add(g.userData.tip);
  return g;
}
function makePadlock(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); g.userData.s0 = s; scene.add(g);
  const shackle = mesh(new THREE.TorusGeometry(0.2, 0.055, 10, 24, PI), 0xb9bec8, 0.014); shackle.position.y = 0.26; g.add(shackle);
  for (const sx of [-0.2, 0.2]) { const st = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 12), 0xb9bec8, 0.012); st.position.set(sx, 0.22, 0); g.add(st); }
  block(g, 0xffc928, -0.34, 0.34, -0.3, 0.2, -0.11, 0.11, 0.02);
  const kh = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), INK); kh.position.set(0, -0.02, 0.112); g.add(kh);
  const ks = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.13), INK); ks.position.set(0, -0.1, 0.112); g.add(ks);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.32), basic(0xfff1a8)); sh.position.set(-0.24, -0.05, 0.113); g.add(sh);
  return g;
}
function chainLine(parent, a, b, n) {
  const g = new THREE.Group(); parent.add(g);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, l = mesh(new THREE.TorusGeometry(0.075, 0.022, 6, 14), 0x9aa0aa, 0.008);
    l.scale.set(1.4, 1, 1); l.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u));
    l.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); if (i % 2) l.rotation.x = PI / 2; g.add(l);
  }
  return g;
}

// =====================================================================================
// CAMPO (x = 0): campo de loess, aldea, huerta; el pozo en corte con Yang Zhifa adentro
// =====================================================================================
const SW = 0.8, SD = 2.0, FZ = 1.0, BZ = 0.1;     // medio ancho del pozo, profundidad, cara del corte, fondo del pozo
{
  const gr = { base: '#c9b26a', blade: '#a89048', light: '#e0cc8a', seed: 21 };
  surface(scene, tex.grass(gr, 6, 8), 11.2, 15, AX - SW - 5.6, 0.0, FZ - 7.5, true);
  surface(scene, tex.grass(gr, 6, 8), 11.2, 15, AX + SW + 5.6, 0.0, FZ - 7.5, true);
  surface(scene, tex.grass(gr, 1, 8), SW * 2, 14.1, AX, 0.0, BZ - 7.05, true);
  earthPic(scene, 11.2, 6, AX - SW - 5.6, -3, FZ, 3);
  earthPic(scene, 11.2, 6, AX + SW + 5.6, -3, FZ, 5);
  picture(scene, SW * 2, 6 - SD, AX, -SD - (6 - SD) / 2, FZ, (g, W, H) => { g.translate(0, -H * SD / (6 - SD)); strata(9)(g, W, H * 6 / (6 - SD)); }, 256);
  k.plane(scene, 0x8a6440, SW * 2, 0.06, AX, -SD - 0.03, FZ + 0.003);
  // dentro del pozo: pared del fondo, paredes de los costados y el piso (más oscuros)
  earthPic(scene, SW * 2, SD, AX, -SD / 2, BZ, 11, 0.78, 384);
  for (const s of [-1, 1]) { const p = earthPic(scene, FZ - BZ, SD, AX + s * SW, -SD / 2, (FZ + BZ) / 2, 13 + s, 0.68, 256); p.rotation.y = -s * PI / 2; }
  surface(scene, tex.grass({ base: '#8a6440', blade: '#7a5636', light: '#9a7450', seed: 3 }, 1, 1), SW * 2, FZ - BZ, AX, -SD, (FZ + BZ) / 2, true);
  // borde del corte en tinta

}
// fondo: colinas de loess, aldea con techos de teja, árboles de la huerta
hills(scene, AX, -16, [[-9, 7, 0xd9b57a], [0, 9, 0xc99d63], [10, 6, 0xd9b57a], [-15, 5, 0xe0c28a]]);
hills(scene, AX, -15.5, [[-5, 3.6, 0x9ab86a], [6, 3.2, 0xa8c47a]]);
k.cloud(-3.5, 6.0, -14, 1.3); k.cloud(2.8, 7.4, -14, 1.0); k.cloud(-0.4, 8.6, -14, 0.8); k.cloud(6, 6.4, -14, 1.1);
k.birds([[AX, 4.0, 0], [AX, 4.7, 6], [AX, 3.6, 11]], -7);
function house(parent, x, z, w = 1.8, h = 1.2, wall = 0xe3c896) {
  block(parent, wall, x - w / 2, x + w / 2, 0, h, z - 0.7, z + 0.7, 0.02);
  const rg = new THREE.ExtrudeGeometry(new THREE.Shape([[-w / 2 - 0.2, 0], [0, 0.62], [w / 2 + 0.2, 0]].map(q => new THREE.Vector2(...q))), { depth: 1.7, bevelEnabled: false });
  const roof = mesh(rg, 0x6d7380, 0.02); roof.position.set(x, h, z - 0.85); parent.add(roof);
  block(parent, 0x4f5560, x - w / 2 - 0.25, x + w / 2 + 0.25, h - 0.06, h + 0.02, z - 0.9, z + 0.9, 0.012);
  picture(parent, w * 0.8, h * 0.8, x, h * 0.45, z + 0.705, (g, W, H) => {
    g.fillStyle = '#7a3f2a'; g.fillRect(W * 0.38, H * 0.35, W * 0.24, H * 0.65); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(W * 0.38, H * 0.35, W * 0.24, H * 0.65);
    g.fillStyle = '#d63c3c'; g.fillRect(W * 0.3, H * 0.3, W * 0.06, H * 0.5); g.fillRect(W * 0.64, H * 0.3, W * 0.06, H * 0.5);
    for (const wx of [0.08, 0.76]) { g.fillStyle = '#ffe9a3'; g.fillRect(W * wx, H * 0.35, W * 0.16, H * 0.25); g.strokeRect(W * wx, H * 0.35, W * 0.16, H * 0.25); g.beginPath(); g.moveTo(W * (wx + 0.08), H * 0.35); g.lineTo(W * (wx + 0.08), H * 0.6); g.stroke(); }
  }, 256);
}
house(scene, AX - 4.2, -6.5); house(scene, AX - 1.8, -8.2, 2.2, 1.3, 0xd9bd84); house(scene, AX + 3.6, -7.4, 2.0, 1.25);
for (const [x, z, h] of [[-2.6, -2.2, 2.0], [-3.8, -3.6, 2.2], [2.6, -2.6, 2.1], [3.9, -3.8, 1.9], [5.2, -2.4, 2.3], [-5.3, -2.6, 2.0], [0.8, -4.2, 2.2], [-1.2, -4.8, 2.0]]) k.tree(AX + x, z, { h, leaf: (x * 3) % 2 ? 0x7fae4f : 0x8fbf5a });
const dirtPile = mesh(new THREE.SphereGeometry(0.55, 16, 10), 0x9a6b42, 0.02); dirtPile.scale.set(1.3, 0.45, 0.9); dirtPile.position.set(AX - 2.35, 0, 0.0); scene.add(dirtPile);
const dirtPile2 = mesh(new THREE.SphereGeometry(0.4, 16, 10), 0xa8763f, 0.018); dirtPile2.scale.set(1.2, 0.5, 0.9); dirtPile2.position.set(AX + 2.2, 0, -0.6); scene.add(dirtPile2);
// el ejército enterrado dibujado en el corte (solo en el gancho)
const buriedMat = [];
function buriedArmy(x, w, seed) {
  const m = picture(scene, w, 1.7, x, -2.75, FZ + 0.006, (g, W, H) => {
    let s = seed; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const ppm = W / w;
    for (let row = 0; row < 2; row++) for (let i = 0; i < w / 0.62; i++) {
      const cx = (i * 0.62 + 0.31 + row * 0.31) * ppm, base = H * (row ? 1.02 : 0.62), hs = ppm * (row ? 0.85 : 0.75);
      g.lineWidth = 5; g.strokeStyle = '#1e1428';
      if ((i + row + seed) % 7 === 3) {                            // caballo
        g.fillStyle = '#b57446'; g.beginPath(); g.ellipse(cx, base - hs * 0.55, hs * 0.5, hs * 0.22, 0, 0, 7); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(cx + hs * 0.45, base - hs * 0.82, hs * 0.12, hs * 0.22, -0.5, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#1e1428'; g.beginPath(); g.arc(cx + hs * 0.47, base - hs * 0.9, 4, 0, 7); g.fill();
        continue;
      }
      g.fillStyle = '#b37046'; g.beginPath(); g.roundRect(cx - hs * 0.2, base - hs * 0.7, hs * 0.4, hs * 0.7, hs * 0.15); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(30,20,40,.6)'; g.lineWidth = 3; for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(cx - hs * 0.2, base - hs * 0.7 + j * hs * 0.12); g.lineTo(cx + hs * 0.2, base - hs * 0.7 + j * hs * 0.12); g.stroke(); }
      g.strokeStyle = '#1e1428'; g.lineWidth = 5;
      g.fillStyle = '#c98d5f'; g.beginPath(); g.arc(cx, base - hs * 0.86, hs * 0.17, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#8f5833'; g.beginPath(); g.arc(cx + hs * 0.06, base - hs * 1.04, hs * 0.06, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; for (const e of [-1, 1]) { g.beginPath(); g.arc(cx + e * hs * 0.06, base - hs * 0.87, hs * 0.035, 0, 7); g.fill(); }
      g.fillStyle = '#1e1428'; for (const e of [-1, 1]) { g.beginPath(); g.arc(cx + e * hs * 0.06, base - hs * 0.865, hs * 0.018, 0, 7); g.fill(); }
      if (r() < 0.4) g.fillRect(cx - hs * 0.06, base - hs * 0.8, hs * 0.12, 3);
    }
  }, 1024);
  m.material.opacity = 0; buriedMat.push(m.material); return m;
}
buriedArmy(AX - SW - 5.6, 11.2, 4); buriedArmy(AX + SW + 5.6, 11.2, 8);
buriedArmy(AX, SW * 2, 2).position.y = -2.8;

// =====================================================================================
// FOSAS (x = 40): la fosa 1 con piso de ladrillo, tabiques de tierra y filas de soldados
// =====================================================================================
const PW = 2.6;                                     // profundidad de la fosa
surface(scene, tex.bricks({ base: '#b89a76', mortar: '#8f7656', rows: 8, cols: 4, seed: 6 }, 12, 14), 18, 21, FX + 2.5, 0.002, -5.5, true);
surface(scene, tex.grass({ base: '#a8b86a', blade: '#8a9a4a', light: '#c4d48a', seed: 9 }, 10, 6), 40, 20, FX, PW, -24.6, true);
earthPic(scene, 18, PW, FX + 2.5, PW / 2, -14.6, 17, 1, 1024);
for (const sx of [FX - 16.5, FX + 21.5]) surface(scene, tex.grass({ base: '#a8b86a', blade: '#8a9a4a', light: '#c4d48a', seed: 9 }, 5, 10), 20, 20, sx, PW, -4.8, true);
{ const l = earthPic(scene, 20, PW, FX - 6.5, PW / 2, -5, 19, 0.85, 1024); l.rotation.y = PI / 2;
  const r = earthPic(scene, 20, PW, FX + 11.5, PW / 2, -5, 23, 0.85, 1024); r.rotation.y = -PI / 2; }
hills(scene, FX, -30, [[-9, 7, 0xd9b57a], [2, 9, 0xc99d63], [12, 6, 0xd9b57a]]);
k.cloud(FX - 3, 8.2, -26, 1.4); k.cloud(FX + 3.5, 9.6, -26, 1.1); k.cloud(FX + 0.5, 11, -26, 0.9);
k.birds([[FX, 6.5, 2], [FX, 7.4, 9]], -20);
for (const [x, z] of [[-5, -16.5], [-2, -17], [3, -16.8], [6.5, -16.4], [9, -17.2]]) k.tree(FX + x, z, { h: 2.0, leaf: 0x7fae4f }).position.y = PW;
const WALLS = [-0.55, -2.2, -3.9, -5.62, -7.35, -9.05, -10.75, -12.45];
for (const wz of WALLS) {
  block(scene, 0xc49a66, FX - 6.4, FX + 5.9, 0, 0.72, wz - 0.18, wz + 0.18, 0.02);
  block(scene, 0x6b4424, FX - 6.4, FX + 5.9, 0.72, 0.8, wz - 0.12, wz + 0.12, 0.012);
  picture(scene, 12.3, 0.72, FX - 0.25, 0.36, wz + 0.184, (g, W, H) => { g.fillStyle = '#c49a66'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(90,60,40,.45)'; g.lineWidth = 3; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, i * H / 5); g.lineTo(W, i * H / 5 + 4 * Math.sin(i)); g.stroke(); } g.fillStyle = 'rgba(255,240,200,.35)'; for (let i = 0; i < 80; i++) g.fillRect((i * 97) % W, (i * 37) % H, 10, 4); }, 1024);
}
// filas de soldados con cara (adelante) y filas simples (atrás)
const ROWS = [0.3, -1.38, -3.05, -6.48];
const soldiers = [];
ROWS.forEach((z, r) => {
  for (let i = 0; i < 12; i++) {
    const x = FX - 4.95 + i * 0.9 + (r % 2 ? 0.2 : 0);
    const st = makeStatue({ mood: MOODS_S[(i * 3 + r * 5) % MOODS_S.length], mustache: (i + r) % 3 !== 0, armor: (i + r) % 4 !== 1, cap: (i * 7 + r) % 5 === 2,
      s: 0.96 + 0.1 * rnd(), face: 0.18 * (rnd() - 0.5), arms: (i + r * 2) % 3 });
    st.x = x; st.z = z; st.row = r; st.pose(x, z); soldiers.push(st);
  }
});
const farG = new THREE.Group(); scene.add(farG);
const farList = [];
for (const z of [-8.2, -9.9, -11.6, -13.3]) for (let i = 0; i < 14; i++) farList.push(farSoldier(farG, FX - 5.9 + i * 0.85 + (z % 2 ? 0.2 : 0), z, 0.95 + 0.08 * rnd()));
// carros y caballos (fila de -4.75)
const chariots = [], horses = [];
for (const cx of [FX - 4.6, FX - 0.6, FX + 3.4]) {
  const ch = makeChariot(scene, cx, -4.75); chariots.push(ch);
  for (const dz of [-0.24, 0.24]) horses.push(makeHorse(scene, cx + 1.55 + (dz > 0 ? 0.08 : 0), -4.75 + dz));
}
// rincón de excavación (a la derecha): dos soldados pintados, montículo de tierra, herramientas
const SPX = FX + 6.6, SP2X = FX + 8.4, EZ = 0.3;
const sp = makeStatue({ mood: 'neutral', mustache: true, armor: true, arms: 0, s: 1.0 }); sp.x = SPX; sp.z = EZ; sp.pose(SPX, EZ);
const sp2 = makeStatue({ mood: 'sly', mustache: true, armor: false, arms: 2, s: 1.0, face: -0.1 }); sp2.x = SP2X; sp2.z = EZ; sp2.pose(SP2X, EZ);
const mound = mesh(new THREE.SphereGeometry(0.55, 18, 12), 0x9a6b42, 0.02); mound.scale.set(1.1, 1.1, 0.9); mound.position.set(SP2X, 0, EZ + 0.05); scene.add(mound);
const mound2 = mesh(new THREE.SphereGeometry(0.4, 16, 10), 0xa8763f, 0.018); mound2.scale.set(1.2, 0.5, 0.9); mound2.position.set(FX + 10.3, 0, -0.6); scene.add(mound2);
block(scene, 0x8a8f99, FX + 9.9, FX + 10.6, 0, 0.32, 0.9, 1.4, 0.016);                     // caja de herramientas
block(scene, 0xd63c3c, FX + 9.95, FX + 10.55, 0.32, 0.36, 0.95, 1.35, 0.01);
for (let i = 0; i < 6; i++) { const p = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6), 0xf3ecd8, 0.008); p.position.set(FX + 5.75 + 0.62 * i, 0.25, -0.55); scene.add(p); }
{ const rope = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.02, 0.02), basic(0xffd23a)); rope.position.set(FX + 7.3, 0.45, -0.55); scene.add(rope); }
const pots = [0xf6c2a8, 0xd23a32, 0x3f9a5a, 0x8a52c0].map((col, i) => {
  const g = new THREE.Group(); g.position.set(SPX - 0.62 + i * 0.4, 0, EZ + 0.85); scene.add(g);
  const jar = mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.18, 16), 0xe8e2d0, 0.012); jar.position.y = 0.09; g.add(jar);
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), flat(col)); top.rotation.x = -PI / 2; top.position.y = 0.185; g.add(top);
  const st = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), 0xc08a54, 0.006); st.position.set(0.03, 0.28, 0); st.rotation.z = -0.35; g.add(st);
  return g;
});
const stopwatch = new THREE.Group(); scene.add(stopwatch);
{ const swb = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 24), 0xffd23a, 0.012); swb.rotation.x = PI / 2; stopwatch.add(swb);
  const face = picture(stopwatch, 0.27, 0.27, 0, 0, 0.03, (g, W) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 2, 0, 7); g.fill(); g.fillStyle = '#1e1428'; for (let i = 0; i < 12; i++) { const a = i * PI / 6; g.fillRect(W / 2 + Math.cos(a) * W * 0.4 - 3, W / 2 + Math.sin(a) * W * 0.4 - 3, 6, 6); } }, 128);
  const btn = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10), 0xd63c3c, 0.008); btn.position.y = 0.19; stopwatch.add(btn); }
const swHand = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.11), INK); swHand.geometry.translate(0, 0.05, 0); swHand.position.z = 0.035; stopwatch.add(swHand);
const brush = makeBrush(), spray = makeSpray();
const flakes = Array.from({ length: 16 }, (_, i) => {
  const col = [0xd23a32, 0x3f9a5a, 0x8a52c0, 0xf6c2a8][i % 4];
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.05), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true })); m.visible = false; scene.add(m);
  const y0 = [1.4, 0.9, 0.62, 1.32][i % 4] + 0.06 * Math.sin(i * 2.3), dx = 0.2 * Math.sin(i * 1.7), z0 = EZ + 0.22 + 0.05 * Math.cos(i);
  return { m, y0, dx, z0, t0: enrT + 0.08 * i, fall: cuatroT - 0.2 + 0.07 * i };
});

// =====================================================================================
// TUMBA (x = 80): el montículo con pinos, la puerta con candado y cadenas, el cartel de 1,5 km
// =====================================================================================
surface(scene, tex.grass({ base: '#8fbf5a', blade: '#6f9f3a', light: '#a8d47a', seed: 31 }, 12, 7), 36, 20, TX, 0.0, -4, true);
surface(scene, tex.cobble({ base: '#d8cfb6', line: '#b3a88a' }, 1, 6), 1.5, 7, TX, 0.004, 1.8, true);
hills(scene, TX, -18, [[-10, 6, 0x9ad17a], [0, 4.5, 0x86c56c], [11, 6.5, 0x9ad17a]]);
k.cloud(TX - 3.2, 6.6, -16, 1.3); k.cloud(TX + 3, 7.8, -16, 1.0); k.cloud(TX + 0.4, 9.2, -16, 0.8); k.cloud(TX - 6, 8.4, -16, 1.0);
k.birds([[TX, 5.2, 1], [TX, 6.0, 7], [TX, 4.6, 12]], -10);
const MZ = -6, MR = 6, MH = 3.6, MT = 2.6;
{
  const geo = new THREE.CylinderGeometry(MT, MR, MH, 4, 1); geo.rotateY(PI / 4);
  const m = outlined(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex.grass({ base: '#7fae4f', blade: '#5f8f3a', light: '#9bc86a', seed: 33 }, 6, 2) })), 0.03);
  m.position.set(TX, MH / 2, MZ); m.receiveShadow = true; scene.add(m);
  for (const [x, z, h] of [[-2.2, -1.2, 1.6], [-1.0, -0.4, 1.8], [0.6, -0.8, 1.5], [1.8, -0.2, 1.7], [-1.8, 0.6, 1.5], [0.2, 0.8, 1.6], [1.2, 1.4, 1.4], [-0.6, 1.6, 1.6]]) {
    const tr = k.tree(TX + x * 0.7, MZ + z * 0.8, { pine: true, h, leaf: (x * 5) % 2 ? 0x3f8f5a : 0x4a9a62 }); tr.position.y = MH;
  }
  for (const [x, z, h] of [[-4.8, -1.6, 2.4], [-5.8, -0.6, 2.0], [4.8, -1.4, 2.5], [5.9, -0.4, 2.1], [-6.6, -3, 2.6], [6.8, -3.4, 2.4]]) k.tree(TX + x, z, { pine: true, h, leaf: 0x3f8f5a });
  for (const [x, y, col] of [[-2.4, 0.5, 0x5f9f4a], [-1.6, 1.6, 0x6fae55], [1.7, 0.9, 0x5f9f4a], [2.6, 2.2, 0x6fae55], [-3.0, 2.6, 0x5f9f4a], [0.4, 2.8, 0x6fae55], [3.6, 0.4, 0x5f9f4a], [-0.9, 2.4, 0x6fae55], [1.2, 3.1, 0x5f9f4a]]) {
    const zf = MZ + (MR - (MR - MT) * y / MH) * Math.SQRT1_2;
    const b = mesh(new THREE.SphereGeometry(0.28, 12, 10), col, 0.016); b.scale.set(1.2, 0.7, 0.8); b.position.set(TX + x, y, zf + 0.05); scene.add(b);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), basic([0xffd23a, 0xff8ab0, 0xffffff][Math.abs(Math.round(x * 3)) % 3])); fl.position.set(TX + x + 0.1, y + 0.17, zf + 0.22); scene.add(fl);
  }
  for (let i = 0; i < 5; i++) { const y = 0.6 + i * 0.6, zf = MZ + (MR - (MR - MT) * y / MH) * Math.SQRT1_2; const st = block(scene, 0x9aa0aa, TX - 1.3 - i * 0.02, TX - 1.1, y - 0.05, y + 0.05, zf - 0.05, zf + 0.12, 0.008); }
  for (const x of [-3.2, 3.2]) { const b = mesh(new THREE.SphereGeometry(0.42, 14, 10), 0x5f9f4a, 0.02); b.scale.y = 0.7; b.position.set(TX + x, 0.25, -1.2); scene.add(b); }
}
const GZ = MZ + MR * Math.SQRT1_2;                // pie de la cara del frente
block(scene, 0x8a8f99, TX - 1.0, TX + 1.0, 0, 1.9, GZ - 0.3, GZ + 0.25, 0.022);
block(scene, 0x6d7380, TX - 1.2, TX + 1.2, 1.9, 2.1, GZ - 0.35, GZ + 0.32, 0.018);
picture(scene, 1.6, 1.6, TX, 0.82, GZ + 0.255, (g, W, H) => {
  g.fillStyle = '#7a3f2a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W / 2 - 6, H - 8); g.strokeRect(W / 2 + 2, 4, W / 2 - 6, H - 8);
  g.fillStyle = '#ffd23a'; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) for (const side of [0, 1]) { g.beginPath(); g.arc(side * W / 2 + W * (0.1 + i * 0.13), H * (0.14 + j * 0.18), 7, 0, 7); g.fill(); }
  g.strokeStyle = '#5f2f1f'; g.lineWidth = 4; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(10, i * H / 6); g.lineTo(W - 10, i * H / 6); g.stroke(); }
}, 256);
const chains = [chainLine(scene, [TX - 0.75, 1.5, GZ + 0.3], [TX + 0.75, 0.2, GZ + 0.3], 11), chainLine(scene, [TX + 0.75, 1.5, GZ + 0.33], [TX - 0.75, 0.2, GZ + 0.33], 11)];
const lock = makePadlock(1.0);
const signpost = new THREE.Group(); signpost.position.set(TX + 3.6, 0, 0.1); scene.add(signpost);
block(signpost, 0x8a5a33, -0.05, 0.05, 0, 1.7, -0.05, 0.05, 0.012);
{ const s = k.sign('FOSAS  1,5 km', 1.2, 0.34, { bg: '#f3e2bd', fg: '#7a2f3e' }); s.position.set(0.15, 1.45, 0.06); signpost.add(s);
  const ar = k.poly(signpost, [[0.75, 1.28], [1.0, 1.45], [0.75, 1.62]], 0xf3e2bd, 0.03); ar.position.z = 0.06; }
const scroll = new THREE.Group(); scene.add(scroll);
const scrollPaper = picture(scroll, 1.3, 0.6, 0, 0, 0, (g, W, H) => {
  g.fillStyle = '#f3e2bd'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.fillStyle = '#d63c3c';
  g.beginPath(); g.moveTo(W * 0.3, H * 0.42); g.lineTo(W * 0.5, H * 0.18); g.lineTo(W * 0.7, H * 0.42); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e9c3a8'; g.fillRect(W * 0.35, H * 0.42, W * 0.3, H * 0.2); g.strokeRect(W * 0.35, H * 0.42, W * 0.3, H * 0.2);
  for (let j = 0; j < 3; j++) { g.strokeStyle = '#1e1428'; g.lineWidth = 16; g.beginPath(); for (let x = 0; x <= W; x += 10) { const y = H * (0.7 + j * 0.1) + 8 * Math.sin(x * 0.05 + j * 2); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.strokeStyle = j % 2 ? '#e8eef4' : '#b9c4d0'; g.lineWidth = 10; g.stroke(); }
}, 512);
const rollers = [-1, 1].map(s => { const r = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 10), 0x7a3f2a, 0.01); scroll.add(r); return r; });
const meter = new THREE.Group(); scene.add(meter);
block(meter, 0xffd23a, -0.15, 0.15, -0.2, 0.2, -0.05, 0.05, 0.012);
picture(meter, 0.24, 0.16, 0, 0.08, 0.052, (g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#59c36a'); gr.addColorStop(0.6, '#ffd23a'); gr.addColorStop(1, '#d63c3c'); g.strokeStyle = gr; g.lineWidth = 14; g.beginPath(); g.arc(W / 2, H * 0.95, H * 0.7, PI * 1.1, PI * 1.9); g.stroke(); }, 128);
const needle = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.1), INK); needle.geometry.translate(0, 0.05, 0); needle.position.set(0, 0.015, 0.056); meter.add(needle);
const lcd = k.sign('Hg', 0.16, 0.08, { bg: '#59c36a' }); lcd.position.set(0, -0.09, 0.053); meter.add(lcd);
const probe = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 6), 0x23262d, 0.006); scene.add(probe);

// =====================================================================================
// CÁMARA (x = 120): adentro de la tumba; trono, río de mercurio, lámparas, telarañas
// =====================================================================================
surface(scene, tex.tiles({ base: '#7a6a5a', line: '#4f4236', n: 4 }, 8, 6), 12, 9, CX, 0.002, 0.5, true);
surface(scene, tex.bricks({ base: '#6b5a4a', mortar: '#4a3d32', seed: 8 }, 6, 2.5), 12, 4.5, CX, 2.25, -2.6);
for (const s of [-1, 1]) { const w = surface(scene, tex.bricks({ base: '#615041', mortar: '#43372d', seed: 12 }, 4, 2.5), 6, 4.5, CX + s * 3.2, 2.25, -0.2); w.rotation.y = -s * PI / 2; }
picture(scene, 12, 0.5, CX, 4.3, -2.58, (g, W, H) => { g.fillStyle = '#2b2f4a'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffd23a'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc((i * 83) % W, (i * 29) % H, 3, 0, 7); g.fill(); } }, 1024);
const mercTex = cvTex(256, 128, (g, W, H) => { g.fillStyle = '#b9c4d0'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; for (let i = 0; i < 12; i++) { g.strokeStyle = i % 2 ? '#eef3f8' : '#8f9aa8'; g.lineWidth = 6; const x = (i * 61) % W, y = (i * 37) % H; for (const dx of [-W, 0, W]) { g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + 20, y - 8, x + dx + 40, y); g.stroke(); } } });
mercTex.wrapS = mercTex.wrapT = THREE.RepeatWrapping; mercTex.repeat.set(6, 1);
{ const r = new THREE.Mesh(new THREE.PlaneGeometry(12, 0.75), new THREE.MeshBasicMaterial({ map: mercTex })); r.rotation.x = -PI / 2; r.position.set(CX, 0.01, -1.75); scene.add(r);
  for (const z of [-2.13, -1.37]) block(scene, 0x8a8f99, CX - 6, CX + 6, 0, 0.08, z - 0.03, z + 0.03, 0.01); }
{ const br = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 8, 20, PI), flat(0xd9a441)); br.rotation.y = PI / 2; br.position.set(CX - 1.8, 0, -1.75); outlined(br, 0.012); scene.add(br); }
const throne = new THREE.Group(); throne.position.set(CX, 0, -0.75); scene.add(throne);
block(throne, 0x9a2f3f, -0.45, 0.45, 0, 0.42, -0.3, 0.3, 0.02); block(throne, 0x9a2f3f, -0.45, 0.45, 0.42, 1.55, -0.42, -0.28, 0.02);
block(throne, 0xd9a441, -0.55, -0.42, 0, 0.7, -0.35, 0.3, 0.014); block(throne, 0xd9a441, 0.42, 0.55, 0, 0.7, -0.35, 0.3, 0.014);
{ const top = mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 20, PI), 0xd9a441, 0.012); top.position.set(0, 1.55, -0.35); throne.add(top); }
const flames = [];
for (const s of [-1, 1]) {
  const x = CX + s * 1.6;
  block(scene, 0xd9a441, x - 0.04, x + 0.04, 0, 1.1, -1.0, -0.92, 0.01);
  const bowl = mesh(new THREE.CylinderGeometry(0.16, 0.08, 0.1, 14), 0xd9a441, 0.012); bowl.position.set(x, 1.15, -0.96); scene.add(bowl);
  const f = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), basic(0xffc94a)); f.position.set(x, 1.27, -0.96); scene.add(f);
  const f2 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), basic(0xfff1a8)); f2.position.set(x, 1.26, -0.9); scene.add(f2); flames.push([f, f2]);
}
for (const s of [-1, 1]) picture(scene, 1.0, 1.0, CX + s * 2.45, 3.4, -2.57, (g, W) => { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; const ox = s < 0 ? 0 : W; for (let i = 0; i < 6; i++) { const a = (s < 0 ? 0 : PI / 2) + i * PI / 10; g.beginPath(); g.moveTo(ox, 0); g.lineTo(ox + Math.cos(a) * W * 0.9 * (s < 0 ? 1 : 1), Math.sin(a) * W * 0.9); g.stroke(); } for (let r = 1; r < 5; r++) { g.beginPath(); for (let i = 0; i < 6; i++) { const a = (s < 0 ? 0 : PI / 2) + i * PI / 10; const px = ox + Math.cos(a) * W * 0.2 * r, py = Math.sin(a) * W * 0.2 * r; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } }, 256);
const innerDoor = picture(scene, 1.0, 1.6, CX + 2.2, 0.8, -2.57, (g, W, H) => { g.fillStyle = '#5f2f1f'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); }, 256);
const lockIn = makePadlock(0.45);
const spider = new THREE.Group(); scene.add(spider);
{ spider.add(mesh(new THREE.SphereGeometry(0.06, 10, 8), 0x23262d, 0.008)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.012), INK); l.position.set(s * 0.07, 0.02 - i * 0.015, 0.01); l.rotation.z = s * (0.4 - i * 0.25); spider.add(l); }
  const th = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 2), basic(0xffffff)); th.position.y = 1.0; spider.add(th); }

// ---------- personajes ----------
const FARM = { shirt: 0x3f6ea8, hair: 0x2b2118, detail: ['collar', 'buttons'], trim: 0x2f5486 };
const yang = makeToon({ ...FARM }); conicalHat(yang); scene.add(yang.root);
const bro1 = makeToon({ ...FARM, shirt: 0x5f7f9a, trim: 0x4a6680 }); conicalHat(bro1, 0xd9b860); scene.add(bro1.root);
const bro2 = makeToon({ ...FARM, shirt: 0x4f6f3f, trim: 0x3f5a30, mustache: true }); conicalHat(bro2, 0xe8cf86); scene.add(bro2.root);
const arqA = makeToon({ shirt: 0xc9b27a, hair: 0x6b4a2a, detail: ['collar', 'buttons', 'belt'], trim: 0xe8dcb0, mustache: true }); pithHelmet(arqA); scene.add(arqA.root);
const arqB = makeToon({ shirt: 0xd9a46a, hair: 0x2b2118, detail: ['collar', 'buttons'], trim: 0xf3ecd8 }); pithHelmet(arqB); scene.add(arqB.root);
const emperor = makeToon({ shirt: 0x23262d, skin: 0xf6d2ae, hair: 0x23262d, mustache: true, detail: ['collar', 'belt', 'buttons'], trim: 0xd9a441 }); scene.add(emperor.root);
{ const cap = mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.16, 20), 0x23262d, 0.012); cap.position.y = 0.3; emperor.head.add(cap);
  const board = mesh(new THREE.BoxGeometry(0.62, 0.03, 0.34), 0x23262d, 0.012); board.position.y = 0.4; board.rotation.x = -0.12; emperor.head.add(board);
  for (let i = 0; i < 6; i++) for (const zz of [0.16, -0.17]) {
    const str = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.09), INK); str.position.set(-0.25 + i * 0.1, 0.35, zz); emperor.head.add(str);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), basic(i % 2 ? 0xd63c3c : 0xffd23a)); bead.position.set(-0.25 + i * 0.1, 0.3, zz); emperor.head.add(bead);
  }
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 26), basic(0xd63c3c)); sash.rotation.x = PI / 2; sash.position.y = 0.7 - 0.6; emperor.head.parent.add(sash); sash.position.y = 0.7; }
const sima = makeToon({ shirt: 0x8a5a3a, skin: 0xf6d2ae, hair: 0x4a4a4a, mustache: true, detail: ['collar', 'belt'], trim: 0xf3e2bd }); scene.add(sima.root);
{ const cap = mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.12, 18), 0x23262d, 0.01); cap.position.set(0, 0.3, -0.03); sima.head.add(cap);
  const knot = mesh(new THREE.BoxGeometry(0.1, 0.12, 0.08), 0x23262d, 0.008); knot.position.set(0, 0.4, -0.06); sima.head.add(knot); }
const sci = makeToon({ shirt: 0xf2f2f2, hair: 0x9a9a9a, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(sci.root);
// soldados de la escena del emperador (se forman a custodiar)
const guards = [TX - 2.6, TX - 1.7, TX - 0.85, TX + 0.85, TX + 1.7, TX + 2.6].map((x, i) => {
  const st = makeStatue({ mood: MOODS_S[i + 1], mustache: i % 2 === 0, armor: i % 3 !== 1, arms: i % 2 ? 2 : 0, s: 1.0 }); st.x = x; st.z = -0.45 - (i % 2) * 0.25; st.pose(x, st.z); return st;
});
const clayHead = makeStatue({ mood: 'neutral', mustache: true, armor: true, arms: 1, s: 1.0 });
const sh = { yang: makeShovel(), bro1: makeShovel() };
const bucket = new THREE.Group(); scene.add(bucket);
{ bucket.add(mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.2, 14), 0x8a8f99, 0.01));
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.008, 6, 16, PI), INK); hd.position.y = 0.1; bucket.add(hd);
  const dirt = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 6), flat(0x8a6440)); dirt.scale.y = 0.35; dirt.position.y = 0.09; bucket.add(dirt); }
const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), basic(0xd9bd84)); scene.add(rope);
const rod = new THREE.Group(); scene.add(rod);
for (let i = 0; i < 8; i++) { const seg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.25, 0.03), flat(i % 2 ? 0xffffff : 0xd63c3c)); seg.position.y = 0.125 + i * 0.25; rod.add(seg); }
outlined(rod.children[0], 0.004);

// ---------- partículas ----------
const sparks = [0, 1, 2, 3, 4].map(() => k.glyph('✦', '#fff1a8', 0.32));
const bang = k.glyph('!', '#ffd23a', 0.5), bang2 = k.glyph('!', '#ffd23a', 0.5), qMark = k.glyph('?', '#ffd23a', 0.5), okMark = k.glyph('✓', '#59c36a', 0.5), nope = k.glyph('✗', '#ff5a4a', 0.55);
const zz = [0, 1, 2].map(() => k.glyph('z', '#ffffff', 0.3));
const clods = Array.from({ length: 6 }, () => { const m = mesh(new THREE.SphereGeometry(0.06, 8, 6), 0x8a6440, 0.01); m.visible = false; scene.add(m); return m; });
const riseDust = Array.from({ length: 10 }, () => k.puffs(3));
const sprayMist = k.puffs(5), brushDust = k.puffs(4), lockDust = k.puffs(5), meterPuff = k.puffs(3), runDust = k.puffs(4);
const wind = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });
const motes = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff1d0, transparent: true, opacity: 0.7 })); scene.add(m); return m; });

// ---------- posar ----------
const head = { yang: V(0, 0, 0), b1: V(0, 0, 0), b2: V(0, 0, 0), a: V(0, 0, 0), b: V(0, 0, 0), emp: V(0, 0, 0), sima: V(0, 0, 0), sci: V(0, 0, 0), clay: V(0, 0, 0), sp: V(0, 0, 0), sp2: V(0, 0, 0) };
const TV = V(0, 0, 0), above = v => () => TV.copy(v).setY(v.y + 0.4), toCam = v => V(v.x, v.y, 2.6);
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const placeRope = (a, b) => { tmp.copy(b).sub(a); const d = tmp.length(); rope.position.copy(a).addScaledVector(tmp, 0.5); rope.scale.set(1, d, 1); rope.quaternion.setFromUnitVectors(V(0, 1, 0), tmp.normalize()); };

function poseCampo(t) {
  const on = inCampo(t);
  [yang, bro1, bro2].forEach(x => { x.root.visible = on; });
  sh.yang.visible = sh.bro1.visible = bucket.visible = rope.visible = on;
  buriedMat.forEach(m => { m.opacity = on ? win(t, encT - 0.15, c[1] + 0.2, 0.35) : 0; });
  if (!on) { clods.forEach(m => { m.visible = false; }); clayHead.tn.root.visible = false; return; }
  if (t < llamT - 0.2) hide(arqA);
  // Yang adentro del pozo: cava hasta que sale la cabeza
  const YY = -SD, yx = -0.25, yz = 0.5, dig = t < saleT - 0.05, cyc = (t * 1.25) % 1, push = Math.sin(cyc * 2 * PI);
  const found = prog(t, saleT + 0.1, saleT + 0.4);
  {
    const x = yx - 0.25 * found;
    const p = { x, y: YY + hop(t, cabT, 0.22), z: yz, face: lerp(0.45, 0.3, found), look: t < yangT ? V(x + 0.6, YY + 0.4, yz + 1) : t < saleT ? toCam(head.yang) : head.clay,
      crouch: dig ? 0.35 + 0.25 * Math.max(0, push) : 0.1, squash: settle(t, cabT + 0.4, 0.16) * breathe(t),
      ...moodAt(t, [[0, 'effort'], [yangT - 0.2, 'happy'], [cavanT, 'effort'], [saleT + 0.1, 'surprised']]) };
    if (dig) { p.handR = V(x + 0.2, YY + 1.1 - 0.25 * push, yz + 0.3); p.handL = V(x + 0.38, YY + 0.72 - 0.25 * push, yz + 0.38); p.wR = p.wL = 1; }
    else { p.handL = V(x - 0.2, YY + 1.5, yz + 0.25); p.wL = found; p.handR = V(x + 0.25, YY + 0.95, yz + 0.3); p.wR = 1; }
    P(yang, p, t, 0); yang.head.getWorldPosition(head.yang);
    yang.hand(0, tmp); yang.hand(1, tmp2);
    if (dig) sh.yang.aim(tmp2, tmp3.copy(tmp).add(V(0.05, -0.5, 0.05)));
    else sh.yang.aim(tmp2, tmp3.set(tmp2.x + 0.15, tmp2.y + 1, tmp2.z));
  }
  // la cabeza de barro que asoma del piso del pozo
  {
    const r = prog(t, saleT - 0.05, cabT + 0.15), on2 = t >= saleT - 0.1;
    clayHead.tn.root.visible = on2;
    if (on2) { clayHead.pose(0.35, 0.5); clayHead.tn.root.position.y = YY - 1.36 - 0.4 + lerp(0, 0.55, back(r)); clayHead.tn.root.updateMatrixWorld(true); clayHead.tn.head.getWorldPosition(head.clay); }
  }
  // hermano 1 palea la tierra al montón
  {
    const x = AX - 1.45, z = 0.45, cy = (t * 1.1 + 0.3) % 1, sw = Math.sin(cy * 2 * PI);
    const surprise = t >= cabT ? 1 : 0;
    const p = { x, z, face: 0.6, look: t < cabT ? V(x + 0.9, 0.3, 1.5) : head.clay, crouch: 0.25 + 0.15 * sw * (1 - surprise), y: hop(t, cabT + 0.15, 0.18),
      ...moodAt(t, [[0, 'happy'], [campT, 'neutral'], [cabT + 0.1, 'surprised'], [llamT, 'happy']]) };
    if (!surprise) { p.handR = V(x + 0.2, 1.0 + 0.15 * sw, z + 0.3); p.handL = V(x + 0.4, 0.6 + 0.2 * sw, z + 0.42); p.wR = p.wL = 1; }
    else if (t < llamT) { p.handR = V(x + 0.22, 0.95, z + 0.3); p.wR = 1; p.handL = V(x - 0.2, 1.55, z + 0.25); p.wL = 1; }
    else { p.handR = V(x + 0.22, 0.95, z + 0.3); p.wR = 1; p.handL = V(x - 0.15, 1.85 + 0.12 * Math.sin(t * 12), z + 0.2); p.wL = 1; p.look = V(4, 1.3, 2); }   // llama a los arqueólogos
    P(bro1, p, t, 2); bro1.head.getWorldPosition(head.b1);
    bro1.hand(0, tmp); bro1.hand(1, tmp2); sh.bro1.aim(tmp2, tmp3.copy(tmp).add(V(0.25, -0.45, 0.1)));
  }
  // hermano 2 sube el balde con la soga
  {
    const x = AX + 1.35, z = 0.5, pull = t < cabT, cy = Math.sin(t * 5);
    const p = { x, z, face: -0.55, look: t < cabT ? V(0.5, -1, 0.6) : head.clay, crouch: 0.2, lean: 0.12,
      ...moodAt(t, [[0, 'neutral'], [cavT, 'happy'], [cabT + 0.1, 'surprised'], [arqT, 'happy']]), y: hop(t, cabT + 0.05, 0.16) };
    p.handL = V(x - 0.3, 1.0 + 0.12 * cy * (pull ? 1 : 0), z + 0.25); p.handR = V(x - 0.25, 0.75 - 0.12 * cy * (pull ? 1 : 0), z + 0.3); p.wL = p.wR = 1;
    if (t >= arqT && t < CUT_F) { p.handR = V(x + 0.4, 1.3, z + 0.15); p.look = toCam(head.a); }      // señala a los arqueólogos
    P(bro2, p, t, 4); bro2.head.getWorldPosition(head.b2);
    const by = lerp(-1.75, 0.05, (Math.sin(t * 1.1 - 1) + 1) / 2 * (t < saleT ? 1 : 0)) + (t >= saleT ? 1.85 * prog(t, saleT, saleT + 0.6) : 0);
    bucket.position.set(0.5, Math.min(by, 0.05), 0.35); bucket.rotation.z = 0.08 * Math.sin(t * 3);
    bro2.hand(0, tmp); placeRope(tmp, tmp2.copy(bucket.position).setY(bucket.position.y + 0.2));
  }
  // terrones que salen del pozo y caen en el montón
  clods.forEach((m, i) => {
    const u = ((t * 1.25 + i / clods.length) % 1), active = t < saleT;
    m.visible = active && u < 0.85; if (!m.visible) return;
    const v = u / 0.85; m.position.set(lerp(0.0, -2.2, v), -1.8 + 3.2 * v - 1.4 * v * v + 0.1 * i % 0.3, lerp(0.55, 0.1, v)); m.rotation.set(t * 5 + i, t * 3, 0);
  });
  k.glyphAt(bang, head.yang, 0.05, 0.62, popIn(t, cabT, c[2] - 0.1), 0.12 * Math.sin(t * 9));
  k.glyphAt(qMark, head.b2, 0.0, 0.62, popIn(t, cabT + 0.2, llamT), 0.15 * Math.sin(t * 6));
  sparks.forEach((m, i) => {
    const s1 = t < c[1] ? popIn(t, ejT, c[1]) : popIn(t, cabT, llamT);
    const ctr = t < c[1] ? tmp.set(-1.6 + i * 0.8, -2.6, FZ) : head.clay;
    const r = t < c[1] ? 0.4 : 0.55; k.glyphAt(m, ctr, r * Math.cos(t * 3 + i * 1.3), (t < c[1] ? 0.3 : 0.1) + r * 0.6 * Math.sin(t * 3 + i * 1.3), s1 * (0.6 + 0.4 * Math.sin(t * 9 + i)), t * 2 + i);
  });
  // arqueólogo que llega corriendo por la superficie
  if (t >= llamT - 0.2) {
    const t1 = arqT + 0.55; let p;
    if (t < t1) p = { ...go(t, llamT - 0.2, t1, AX + 5.2, AX + 2.75, 0.7), z: 0.35 };
    else p = { x: AX + 2.75, z: 0.35, face: lerp(-PI / 2, -0.35, prog(t, t1, t1 + 0.3)), squash: settle(t, t1, 0.16) * breathe(t, 3), look: V(AX + 2.3, 1.3, 2.6), ...moodAt(t, [[0, 'surprised'], [t1 + 0.3, 'happy']]), handR: talk(t, AX + 2.75, 0.35, 1), wR: 0.6 };
    P(arqA, p, t, 6); arqA.head.getWorldPosition(head.a);
    runDust(t, llamT, AX + 5.0, 0.35, 1);
  }
}

function poseFosas(t) {
  const on = inFosa(t);
  for (const s of soldiers) s.tn.root.visible = on;
  farG.visible = on; chariots.forEach(g => { g.visible = on; }); horses.forEach(h => { h.g.visible = on; });
  sp.tn.root.visible = sp2.tn.root.visible = on;
  pots.forEach(p => { p.visible = false; });
  stopwatch.visible = brush.visible = spray.visible = rod.visible = false;
  flakes.forEach(f => { f.m.visible = false; });
  wind.forEach(m => { m.visible = false; });
  motes.forEach((m, i) => { m.visible = on; if (!on) return; const u = (t * 0.06 + i / motes.length) % 1; m.position.set(FX - 4 + (i * 1.37) % 12, 0.3 + 2.4 * u, 1.2 - (i % 4) * 0.4); m.material.opacity = 0.7 * Math.sin(PI * u); });
  if (!on) { hide(arqB); if (!inCampo(t)) hide(arqA); return; }
  // soldados que suben de la tierra, fila por fila
  const R0 = CUT_F + 0.05;
  soldiers.forEach((s, i) => {
    const t0 = R0 + s.row * 0.22 + Math.abs(s.x - FX) * 0.05, u = t < c[5] ? prog(t, t0, t0 + 0.4) : 1;
    s.tn.root.position.y = lerp(-1.75, 0, back(u)); s.tn.root.scale.setScalar(s.tn.root.userData.s0 * (u >= 1 ? settle(t, t0 + 0.4, 0.1) : 1));
  });
  farList.forEach((g, i) => { const t0 = R0 + 0.8 + (i % 14) * 0.03 + Math.floor(i / 14) * 0.12, u = t < c[5] ? prog(t, t0, t0 + 0.35) : 1; g.position.y = lerp(-1.6, 0, back(u)); });
  for (let j = 0; j < riseDust.length; j++) riseDust[j](t, R0 + j * 0.12, FX - 4.5 + j, 0.75, j % 2 ? 1 : -1);
  chariots.forEach((g, i) => { const s = t < c[5] && t >= c[4] ? back(lin(t, cientoT - 0.1 + i * 0.15, cientoT + 0.2 + i * 0.15)) : t >= c[5] ? 1 : 0.0; S(g, s); });
  horses.forEach((h, i) => {
    const s = t < c[5] && t >= c[4] ? back(lin(t, cabaT - 0.1 + i * 0.08, cabaT + 0.2 + i * 0.08)) : t >= c[5] ? 1 : 0; S(h.g, s);
    h.g.position.y = t < c[5] ? hop(t, cabaT + 0.15 + i * 0.08, 0.15) : 0;
    h.head.rotation.z = 0.12 * Math.sin(t * 2.2 + i); h.tail.rotation.x = 0.3 * Math.sin(t * 3 + i);
  });
  // pintura: el soldado SP se pinta parte por parte y después se le cae todo
  const ks = { skin: lin(t, rosT - 0.1, rosT + 0.25), hair: lin(t, rosT - 0.1, rosT + 0.25), shirt: lin(t, rojaT - 0.1, rojaT + 0.25), skirt: lin(t, verdeT - 0.1, verdeT + 0.25), trim: lin(t, violT - 0.1, violT + 0.25) };
  const pre = t >= c[6] ? 0.0 : 0, whole = lin(t, pintT, pintT + 0.5) * 0.35;
  const fade = 1 - prog(t, quinceT, caeT + 0.2) ** 0.8;
  if (t >= c[6]) { const kk = {}; for (const r of Object.keys(ks)) kk[r] = Math.max(ks[r], whole) * fade; sp.paint(PAINT1, kk); } else sp.paint(PAINT1, pre);
  sp2.paint(PAINT2, t >= c[8] ? 0.95 - 0.1 * (1 - prog(t, rocT, rocT + 0.5)) : 0);
  sp.tn.head.getWorldPosition(head.sp); sp2.tn.head.getWorldPosition(head.sp2);
  if (t >= c[6] && t < c[7]) pots.forEach((p, i) => { const s = back(lin(t, [rosT, rojaT, verdeT, violT][i] - 0.15, [rosT, rojaT, verdeT, violT][i] + 0.1)); S(p, s); p.rotation.y = 0.2 * Math.sin(t * 2 + i); });
  // cascaritas de pintura que se enroscan y caen
  if (t >= enrT && t < c[8]) flakes.forEach((f, i) => {
    const curl = prog(t, f.t0, f.t0 + 0.6), fall = prog(t, f.fall, f.fall + 1.0);
    f.m.visible = curl > 0 && fall < 1; if (!f.m.visible) return;
    f.m.position.set(SPX + f.dx + 0.15 * fall * Math.sin(i), f.y0 * (1 - fall) + 0.02 * fall, f.z0 + 0.15 * fall);
    f.m.rotation.set(1.2 * curl + fall * 6, 0.4 * Math.sin(t * 6 + i), 0.5 * curl + fall * 4); f.m.scale.setScalar(1 - 0.4 * curl);
    f.m.material.opacity = 1 - prog(fall, 0.7, 1);
  });
  if (t >= c[7] && t < enrT) wind.forEach((m, i) => { m.visible = true; const u = ((t - aireT + 0.4) * 1.6 + i / 5) % 1; m.position.set(SPX - 1.3 + 2.4 * u, 0.12 + i * 0.1, EZ + 0.6); m.material.opacity = 0.75 * Math.sin(PI * u); });
  // arqueólogos
  if (t < c[5]) {
    // frase 3-4: A mide a un soldado de la primera fila
    const walkT0 = carasT - 0.9, walkT1 = carasT + 0.7, ax = t < walkT0 ? FX : FX + 5.4, az = 1.15;
    let p = { x: ax, z: az, face: -0.25, look: t < carasT ? toCam(V(ax, 1.6, az)) : V(FX + 2, 1.4, 0.3), squash: breathe(t, 3), y: hop(t, realT, 0.1),
      ...moodAt(t, [[0, 'surprised'], [c[3], 'happy'], [carasT, 'surprised'], [c[4], 'happy']]), handL: V(ax - 0.42, 1.3, az - 0.15), wL: t < c[4] ? 1 : 0, handR: talk(t, ax, az, 1), wR: 0.6 };
    if (t < c[3]) { p.handL = V(ax - 0.2, 1.6, az + 0.25); p.handR = V(ax + 0.2, 1.6, az + 0.25); p.wL = p.wR = 1; p.look = V(FX, 1.2, -4); }
    if (t >= walkT0 && t < walkT1 + 0.1) p = { ...go(t, walkT0, walkT1, FX, FX + 5.4, 0.55), z: az, mood: 'happy' };
    else if (t >= walkT1) { p.handL = talk(t, ax, az, -1); p.wL = 0.5; p.handR = talk(t, ax, az, 1, 1); p.wR = 0.5; p.look = V(FX, 0.6, -4.7); p.face = -0.6; }
    P(arqA, p, t, 6); arqA.head.getWorldPosition(head.a);
    rod.visible = t >= c[3] && t < c[4]; rod.position.set(ax - 0.5, 0, az - 0.2); rod.rotation.z = 0.02 * Math.sin(t * 3);
    rod.scale.y = t < c[3] ? 1 : back(lin(t, c[3] + 0.05, c[3] + 0.35)) * 0.85;
    // B camina al fondo entre las filas
    const u = (t * 0.22) % 2, bx = FX - 4.5 + 9 * (u < 1 ? u : 2 - u);
    P(arqB, { x: bx, z: -2.2 + 0.58, face: u < 1 ? PI / 2 : -PI / 2, walk: 1, phase: t * 0.22 * 9 / 0.92, look: V(bx + (u < 1 ? 1 : -1), 1.2, 2), mood: 'happy' }, t, 8);
    return;
  }
  // rincón de excavación (frases 7-9)
  const ax = SPX + 0.9, az = EZ + 0.6, bx = SP2X + 1.05, bz = EZ + 0.45;
  if (t < c[8]) {
    const worried = t >= quinceT;
    const p = { x: ax, z: az, face: -0.5, look: t < aireT ? toCam(V(ax, 1.6, az)) : V(SPX - 0.2, 1.3, 2.0), squash: breathe(t, 3), y: hop(t, pintT, 0.1) + hop(t, quinceT, 0.14),
      ...moodAt(t, [[0, 'happy'], [aireT, 'neutral'], [enrT, 'surprised'], [cuatroT, 'worried']]) };
    if (t < c[7]) { p.handL = talk(t, ax, az, -1); p.wL = 0.6; p.handR = V(ax + 0.3, 1.0, az + 0.2); p.wR = 0.4; }
    else if (!worried) { p.handL = V(ax - 0.45, 1.25, az - 0.1); p.wL = 0.8; }
    else { p.handL = V(ax - 0.2, 1.62, az + 0.22); p.handR = V(ax + 0.2, 1.62, az + 0.22); p.wL = p.wR = 1; p.look = toCam(V(ax, 1.6, az)); }
    P(arqA, p, t, 6); arqA.head.getWorldPosition(head.a);
    // B con el cronómetro
    const pb = { x: bx, z: bz, face: -0.45, look: t < quinceT ? head.sp : toCam(V(bx, 1.6, bz)), squash: breathe(t, 5), ...moodAt(t, [[0, 'neutral'], [pintT, 'happy'], [quinceT, 'surprised'], [cuatroT + 0.2, 'worried']]),
      handL: talk(t, bx, bz, -1), wL: 0.4 };
    if (t >= aireT) { pb.handR = V(bx + 0.05, 1.45, bz + 0.35); pb.wR = 1; }
    P(arqB, pb, t, 8); arqB.head.getWorldPosition(head.b);
    if (t >= aireT) { stopwatch.visible = true; arqB.hand(1, stopwatch.position); stopwatch.position.y += 0.15; stopwatch.position.z += 0.05; stopwatch.scale.setScalar(back(lin(t, aireT, aireT + 0.3)));
      stopwatch.rotation.z = 0.08 * Math.sin(t * 5); swHand.rotation.z = -(t - aireT) * 2.6; }
    k.glyphAt(bang2, head.a, 0.45, 0.3, popIn(t, cuatroT, c[8]), 0.1 * Math.sin(t * 9));
  } else {
    // frase 9: A cepilla la tierra del segundo soldado, B le rocía los colores
    const axx = SP2X - 0.75, azz = EZ + 0.55, bw = Math.sin(t * 9);
    P(arqA, { x: axx, z: azz, face: 0.6, look: V(SP2X, 0.4, EZ + 0.3), crouch: 0.95, squash: breathe(t, 3), ...moodAt(t, [[0, 'neutral'], [pincT, 'happy'], [colT, 'happy']]),
      handR: V(SP2X - 0.32 + 0.1 * bw, 0.42 + 0.03 * Math.abs(bw), EZ + 0.5), wR: 1, handL: V(axx - 0.05, 0.62, azz + 0.25), wL: 0.6 }, t, 6);
    arqA.head.getWorldPosition(head.a);
    brush.visible = true; arqA.hand(1, brush.position); brush.position.y += 0.08; brush.rotation.z = -0.6 + 0.3 * bw;
    brushDust(t, pincT, SP2X - 0.3, EZ + 0.55, -1, 0.35); brushDust(t, pincT + 0.6, SP2X - 0.3, EZ + 0.55, -1, 0.35);
    const sprayOn = win(t, rocT - 0.2, END, 0.2);
    P(arqB, { x: bx, z: bz, face: -0.55, look: t < rocT ? head.sp2 : toCam(V(bx, 1.6, bz)), squash: breathe(t, 5), ...moodAt(t, [[0, 'neutral'], [rocT, 'effort'], [colT + 0.1, 'happy']]),
      handR: V(bx - 0.4, 0.95, bz + 0.15), wR: sprayOn, handL: talk(t, bx, bz, -1), wL: 0.4, y: hop(t, colT + 0.2, 0.1) }, t, 8);
    arqB.head.getWorldPosition(head.b);
    spray.visible = t >= excT; arqB.hand(1, spray.position); spray.rotation.set(0, -PI / 2 + 0.3, 0);
    spray.userData.tip.getWorldPosition(tmp);
    sprayMist(t, rocT, tmp.x - 0.05, tmp.z, -1, tmp.y); sprayMist(t, rocT + 0.45, tmp.x - 0.05, tmp.z, -1, tmp.y);
    k.glyphAt(okMark, head.sp2, 0.05, 0.62, popIn(t, colT + 0.2, c[9]), 0.1 * Math.sin(t * 6));
  }
}

function poseTumba(t) {
  const on = inTumba(t);
  guards.forEach(g => { g.tn.root.visible = on && t < c[6]; });
  if (!on) { hide(emperor, sima, sci); lock.visible = false; chains.forEach(c2 => { c2.visible = false; }); scroll.visible = meter.visible = probe.visible = false; signpost.visible = false; return; }
  const past = t < c[6];
  signpost.visible = !past; S(signpost, past ? 0 : back(lin(t, kmT - 0.3, kmT)));
  // candado y cadenas: aparecen cuando dice "nunca se abrió" (antes, solo la puerta)
  const lk = past ? 0 : t < nuncaT - 0.1 ? (t < c[9] + 0.01 ? 0 : 0) : back(lin(t, nuncaT - 0.1, nuncaT + 0.15));
  const shown = !past && (t >= c[9]);
  chains.forEach((ch, i) => { ch.visible = shown && t >= nuncaT - 0.1 + i * 0.08; });
  S(lock, lk);
  if (lk > 0.01) {
    const shake = t >= dejanT ? 0.12 * Math.sin((t - dejanT) * 18) * win(t, dejanT, cerrT + 0.6, 0.15) : 0;
    lock.position.set(TX, 0.75 + hop(t, nuncaT, 0.2) + 0.02 * Math.sin(t * 2), GZ + 0.45); lock.rotation.set(0, 0, shake + 0.04 * Math.sin(t * 1.7));
    lock.scale.setScalar(lk * (t < nuncaT + 0.5 ? 1 + 0.25 * Math.sin(PI * prog(t, nuncaT + 0.1, nuncaT + 0.5)) : 1));
    lockDust(t, nuncaT + 0.2, TX - 0.4, GZ + 0.5, -1, 0.3); lockDust(t, nuncaT + 0.2, TX + 0.4, GZ + 0.5, 1, 0.3);
  }
  k.glyphAt(nope, tmp3.set(TX + 0.55, 1.2, GZ + 0.5), 0, 0, !past ? popIn(t, nuncaT + 0.25, c[10]) : 0, 0.1 * Math.sin(t * 6));
  if (past) {
    // el emperador manda a custodiar su tumba
    const ex = TX, ez = 0.65;
    const p = { x: ex, z: ez, face: 0.08 * Math.sin(t * 0.9), look: t < custT ? toCam(V(ex, 1.6, ez)) : t < primT ? V(TX - 2, 1.2, -0.4) : toCam(V(ex, 1.6, ez)), squash: settle(t, qinT, 0.12) * breathe(t),
      y: hop(t, qinT, 0.12), ...moodAt(t, [[0, 'sly'], [dosT, 'neutral'], [custT, 'angry'], [primT, 'happy'], [qinT + 0.3, 'sly']]) };
    if (t >= custT - 0.2 && t < primT) { p.handR = V(ex - 0.6, 1.45, ez - 0.2); p.wR = win(t, custT - 0.2, primT, 0.2); p.handL = V(ex - 0.2, 1.0, ez + 0.3); p.wL = 0.5; }
    else if (t >= primT) { p.handL = V(ex - 0.15, 0.95, ez + 0.28); p.handR = V(ex + 0.15, 0.95, ez + 0.28); p.wL = p.wR = 1; }
    else { p.handL = talk(t, ex, ez, -1); p.wL = 0.6; }
    P(emperor, p, t, 1); emperor.head.getWorldPosition(head.emp);
    guards.forEach((g, i) => {
      const t0 = custT - 0.2 + i * 0.12, s = back(lin(t, t0, t0 + 0.3));
      g.tn.root.visible = s > 0.01; g.tn.root.scale.setScalar(Math.max(0.001, s * settle(t, t0 + 0.3, 0.12))); g.tn.root.position.y = hop(t, t0, 0.25);
    });
    hide(sima, sci); scroll.visible = meter.visible = probe.visible = false;
    return;
  }
  hide(emperor);
  // Sima Qian con la crónica
  const sx = TX - 1.75, sz = 0.35;
  if (t >= c[10]) {
    const un = prog(t, cronT - 0.1, cronT + 0.6);
    const p = { x: sx, z: sz, face: 0.3, look: t < riosT ? toCam(V(sx, 1.6, sz)) : V(sx + 0.2, 1.0, sz + 0.6), squash: breathe(t, 2), y: hop(t, riosT, 0.08),
      ...moodAt(t, [[0, 'neutral'], [cronT, 'sly'], [riosT, 'surprised'], [tierraT, 'neutral'], [dejanT, 'worried']]),
      handL: V(sx - 0.62 * un - 0.05, 0.8, sz + 0.42), handR: V(sx + 0.62 * un + 0.05, 0.8, sz + 0.42), wL: 1, wR: 1 };
    if (t >= tierraT) { p.handL = V(sx - 0.25, 1.05, sz + 0.35); p.handR = V(sx + 0.25, 1.05, sz + 0.35); p.look = head.sci; }
    P(sima, p, t, 3); sima.head.getWorldPosition(head.sima);
    scroll.visible = true; const uw = t >= tierraT ? 0.35 : Math.max(un, 0.05);
    scroll.position.set(sx, 0.8, sz + 0.47); scroll.rotation.set(-0.1, 0.3, 0.02 * Math.sin(t * 2));
    scrollPaper.scale.x = uw; rollers[0].position.x = -0.65 * uw; rollers[1].position.x = 0.65 * uw;
  } else { hide(sima); scroll.visible = false; }
  // científico con el medidor de mercurio
  const cx = TX + 1.9, cz = 0.35;
  if (t >= c[10]) {
    const kneel = t >= tierraT - 0.3 && t < c[11] ? 1 : 0, alarm = t >= merc2T;
    const p = { x: cx, z: cz, face: -0.35, look: t < tierraT ? head.sima : t < merc2T ? V(cx - 0.1, 0.6, cz + 0.5) : toCam(V(cx, 1.6, cz)), squash: breathe(t, 4), crouch: 0.85 * kneel,
      y: hop(t, merc2T, 0.16), ...moodAt(t, [[0, 'neutral'], [tierraT, 'neutral'], [merc2T, 'surprised'], [c[11], 'worried'], [cuidT, 'sly']]) };
    p.handR = V(cx - 0.2, kneel ? 0.85 : 1.1, cz + 0.4); p.wR = 1;
    p.handL = talk(t, cx, cz, -1); p.wL = t < tierraT ? 0.6 : 0;
    if (t >= c[11]) { p.handL = V(cx - 0.45, 1.5 + 0.05 * Math.sin(t * 8), cz + 0.3); p.wL = win(t, dejanT - 0.1, END, 0.2); p.look = toCam(V(cx, 1.6, cz)); }
    P(sci, p, t, 5); sci.head.getWorldPosition(head.sci);
    meter.visible = true; sci.hand(1, meter.position); meter.position.y += 0.1; meter.position.z += 0.08; meter.rotation.set(-0.2, -0.3, alarm ? 0.08 * Math.sin(t * 30) * win(t, merc2T, merc2T + 1.2, 0.1) : 0);
    needle.rotation.z = alarm ? -1.0 + 0.1 * Math.sin(t * 25) : 0.9 - 0.3 * prog(t, tierraT, merc2T) + 0.08 * Math.sin(t * 6);
    lcd.material.color.set(alarm ? 0xff8a7a : 0xffffff);
    probe.visible = kneel > 0; if (probe.visible) { probe.position.set(cx - 0.45, 0.3, cz + 0.5); probe.rotation.set(0, 0, 0.25); }
    meterPuff(t, tierraT + 0.1, cx - 0.5, cz + 0.5, -1, 0.05);
    k.glyphAt(bang, head.sci, 0.05, 0.62, popIn(t, merc2T + 0.05, c[11]), 0.12 * Math.sin(t * 9));
  } else { hide(sci); meter.visible = probe.visible = false; }
}

function poseCamara(t) {
  const on = inCamara(t);
  lockIn.visible = on; spider.visible = on; if (!on) return;
  lockIn.position.set(CX + 2.2, 0.95, -2.5); lockIn.rotation.z = 0.05 * Math.sin(t * 1.5);
  flames.forEach(([f, f2], i) => { const s = 1 + 0.18 * Math.sin(t * 13 + i * 2) + 0.1 * Math.sin(t * 21 + i); f.scale.set(s, s * 1.3, s); f2.scale.setScalar(s); });
  spider.position.set(CX - 1.2, 3.0 - 0.35 * (1 + Math.sin(t * 1.4)), -2.4);
  const ex = CX, ez = -0.55, tapF = Math.abs(Math.sin(t * 9));
  const p = { x: ex, z: ez, face: 0.05 * Math.sin(t * 0.8), crouch: 1, y: 0.06, look: t < empT ? V(CX + 2.2, 1.0, -2.4) : toCam(V(ex, 1.4, ez)), squash: breathe(t),
    ...moodAt(t, [[0, 'worried'], [empT - 0.1, 'surprised'], [sinT - 0.3, 'worried'], [sinT + 0.4, 'sly']]),
    handR: V(ex + 0.42, 0.72 + 0.04 * tapF, ez + 0.2), wR: 1, handL: V(ex - 0.08, 1.22, ez + 0.28), wL: 1, tilt: -0.12 };
  if (t >= empT - 0.1 && t < sinT - 0.3) { p.handL = V(ex - 0.08, 1.32, ez + 0.32); }            // bosteza
  P(emperor, p, t, 1); emperor.head.getWorldPosition(head.emp);
  zz.forEach((m, i) => { const u = ((t - c[12]) * 0.7 + i / 3) % 1; k.glyphAt(m, head.emp, 0.3 + 0.25 * u, 0.4 + 0.5 * u, (t > c[12] + 0.2 ? 1 : 0) * Math.sin(PI * u) * 0.9, 0.3 * Math.sin(t * 3 + i)); });
}

// ---------- cámara ----------
const L = (x, y, z) => [x, y, z];
k.shots([
  { t: 0, pos: L(0.2, 1.0, 9.8), look: L(0, -0.7, 0) },
  { t: campT - 0.15, pos: L(-0.9, 1.45, 6.4), look: L(-0.9, 1.15, 0.4) },
  { t: cavT - 0.05, pos: L(0.0, -0.7, 4.3), look: L(-0.05, -1.15, 0.5) },
  { t: pozoT + 0.1, pos: L(0.9, 1.0, 7.4), look: L(0.6, 0.5, 0.4) },
  { t: encT - 0.1, pos: L(0.0, -0.6, 9.8), look: L(0.0, -1.7, 0.6) },
  { t: ejT, pos: L(-1.6, -1.9, 6.2), look: L(-2.0, -2.6, 1.0) },
  { t: c[1], pos: L(0.0, -0.95, 4.4), look: L(-0.1, -1.2, 0.5) },
  { t: cavanT - 0.1, pos: L(-0.2, -0.95, 4.7), look: L(-0.25, -1.15, 0.5) },
  { t: saleT - 0.05, pos: L(0.25, -1.55, 2.7), look: L(0.2, -1.75, 0.45) },
  { t: cabT + 0.3, pos: L(-0.3, -0.6, 6.4), look: L(-0.25, -1.3, 0.4) },
  { t: c[2], pos: L(1.4, 1.5, 6.2), look: L(1.5, 0.75, 0.2) },
  { t: arqT, pos: L(2.3, 1.55, 4.0), look: L(2.45, 1.2, 0.3) },
  { t: CUT_F, pos: L(FX, 3.6, 9.8), look: L(FX, 0.5, -3), cut: true },
  { t: solT - 0.05, pos: L(FX, 6.4, 12.5), look: L(FX, 0, -6.5) },
  { t: c[3], pos: L(FX - 0.1, 1.4, 4.7), look: L(FX - 0.25, 1.1, 0.5) },
  { t: carasT - 0.6, pos: L(FX - 3.6, 1.5, 3.3), look: L(FX - 3.6, 1.35, 0.3) },
  { t: c[4] - 0.05, pos: L(FX + 2.4, 1.5, 3.3), look: L(FX + 2.4, 1.35, 0.3), glide: true },
  { t: c[4] + 0.05, pos: L(FX, 5.4, 10.5), look: L(FX, 0, -4.5) },
  { t: ochoT - 0.1, pos: L(FX, 9.2, 9.0), look: L(FX, 0, -7.5) },
  { t: cientoT - 0.1, pos: L(FX + 9.0, 1.6, -4.75), look: L(FX - 1.0, 0.9, -4.75) },
  { t: cabaT - 0.1, pos: L(FX + 10.6, 1.9, -4.3), look: L(FX + 3.2, 0.85, -4.75) },
  { t: c[5], pos: L(TX, 2.3, 9.0), look: L(TX, 1.5, -2) , cut: true },
  { t: dosT - 0.1, pos: L(TX, 1.6, 4.5), look: L(TX, 1.35, 0.5) },
  { t: custT - 0.1, pos: L(TX, 1.9, 7.2), look: L(TX, 1.0, -0.6) },
  { t: primT - 0.1, pos: L(TX + 0.05, 1.7, 3.3), look: L(TX + 0.05, 1.6, 0.6) },
  { t: c[6] - 0.05, pos: L(TX - 0.5, 2.1, 5.6), look: L(TX, 1.5, 0), glide: true },
  { t: c[6], pos: L(SPX + 0.4, 1.5, 4.4), look: L(SPX + 0.45, 1.1, 0.3), cut: true },
  { t: rosT - 0.15, pos: L(SPX, 1.6, 2.5), look: L(SPX, 1.42, 0.3) },
  { t: rojaT - 0.15, pos: L(SPX + 0.05, 1.1, 3.6), look: L(SPX + 0.05, 0.8, 0.5) },
  { t: violT - 0.2, pos: L(SPX + 0.5, 1.45, 4.6), look: L(SPX + 0.5, 1.0, 0.4) },
  { t: c[7], pos: L(SPX + 0.45, 1.6, 4.8), look: L(SPX + 0.45, 1.15, 0.3) },
  { t: enrT - 0.1, pos: L(SPX - 0.05, 1.45, 2.6), look: L(SPX - 0.05, 1.25, 0.3) },
  { t: cuatroT - 0.1, pos: L(SPX + 0.9, 1.5, 4.5), look: L(SPX + 0.95, 1.15, 0.4) },
  { t: c[8], pos: L(SP2X + 0.1, 1.35, 4.6), look: L(SP2X + 0.1, 0.85, 0.4) },
  { t: pincT - 0.1, pos: L(SP2X - 0.45, 1.05, 3.3), look: L(SP2X - 0.45, 0.65, 0.5) },
  { t: rocT - 0.15, pos: L(SP2X + 0.55, 1.45, 3.5), look: L(SP2X + 0.5, 1.15, 0.4) },
  { t: colT + 0.1, pos: L(SP2X + 0.1, 1.6, 2.9), look: L(SP2X + 0.05, 1.4, 0.3) },
  { t: c[9], pos: L(TX + 0.4, 2.4, 10.2), look: L(TX, 1.5, -3), cut: true },
  { t: colinaT - 0.3, pos: L(TX, 4.6, 12.5), look: L(TX, 2.2, -6) },
  { t: kmT - 0.2, pos: L(TX + 3.8, 1.5, 4.4), look: L(TX + 3.85, 1.35, 0.3) },
  { t: nuncaT - 0.1, pos: L(TX, 1.15, 3.6), look: L(TX, 0.9, GZ) },
  { t: c[10], pos: L(TX - 1.6, 1.5, 4.4), look: L(TX - 1.65, 1.2, 0.4) },
  { t: riosT - 0.1, pos: L(TX - 1.6, 1.35, 4.1), look: L(TX - 1.65, 1.15, 0.6) },
  { t: tierraT - 0.1, pos: L(TX + 1.7, 1.25, 4.2), look: L(TX + 1.75, 0.8, 0.4) },
  { t: merc2T - 0.1, pos: L(TX + 1.6, 1.05, 2.7), look: L(TX + 1.6, 0.8, 0.6) },
  { t: c[11], pos: L(TX, 1.7, 7.0), look: L(TX, 1.0, -1.0) },
  { t: cuidT - 0.2, pos: L(TX + 0.3, 1.3, 4.3), look: L(TX + 0.3, 1.0, -1.0) },
  { t: c[12], pos: L(CX, 1.6, 5.6), look: L(CX, 1.15, -0.6), cut: true },
  { t: empT - 0.1, pos: L(CX + 0.05, 1.45, 3.3), look: L(CX + 0.05, 1.2, -0.4) },
  { t: sinT - 0.1, pos: L(CX + 0.3, 1.7, 4.6), look: L(CX + 0.4, 1.25, -0.8) },
  { t: END - 0.4, pos: L(CX + 0.2, 2.0, 6.8), look: L(CX + 0.3, 1.3, -1.2), glide: true },
]);

// ---------- carteles ----------
tag({ text: '1974', big: true, off: BIG, from: 0.15, to: encT - 0.1 });
tag({ text: 'China', big: true, off: [540, 500], from: campT, to: encT - 0.1 });
tag({ text: 'Pozo de agua', at: () => tmp3.set(AX, -0.6, FZ), off: [220, -160], from: pozoT, to: encT - 0.05 });
tag({ text: '¡Un ejército!', big: true, off: BIG, from: ejT - 0.05, to: c[1] });
tag({ text: 'Yang Zhifa', at: above(head.yang), off: [200, -170], from: yangT, to: saleT - 0.1 });
tag({ text: '¡Una cabeza!', big: true, off: BIG, from: cabT, to: c[2] });
tag({ text: 'Arqueólogos', at: above(head.a), off: [-250, -40], from: arqT + 0.2, to: CUT_F });
tag({ text: '¡Y más soldados!', big: true, off: BIG, from: solT, to: c[3] });
tag({ text: 'Tamaño real', big: true, off: BIG, from: realT - 0.3, to: carasT - 0.6 });
tag({ text: '1,75 a 2 m', at: () => tmp3.set(FX - 0.5, 1.75, 0.95), off: [-220, -150], from: realT, to: carasT - 0.6 });
tag({ text: 'Ninguna cara igual', big: true, off: BIG, from: carasT - 0.1, to: c[4] });
tag({ text: '+8.000 soldados', big: true, off: BIG, from: ochoT, to: cientoT - 0.1 });
tag({ text: '130 carros', big: true, off: BIG, from: cientoT, to: cabaT - 0.1 });
tag({ text: '+600 caballos', big: true, off: BIG, from: cabaT, to: c[5] });
tag({ text: 'Hace +2.000 años', big: true, off: BIG, from: dosT - 0.05, to: custT });
tag({ text: 'Primer emperador', big: true, off: BIG, from: primT, to: qinT - 0.05 });
tag({ text: 'Qin Shi Huang', at: above(head.emp), off: [180, -230], from: qinT - 0.1, to: c[6] });
tag({ text: '¡Pintados!', big: true, off: BIG, from: pintT, to: rosT - 0.1 });
tag({ text: '15 segundos', big: true, off: BIG, from: quinceT, to: cuatroT - 0.1 });
tag({ text: '4 minutos', big: true, off: BIG, from: cuatroT, to: c[8] });
tag({ text: 'Pinceles', at: () => brush.position, off: [-200, -200], from: pincT, to: rocT - 0.1 });
tag({ text: '¡Color a salvo!', big: true, off: BIG, from: colT, to: c[9] });
tag({ text: 'Tumba del emperador', at: () => tmp3.set(TX, MH + 0.4, MZ + 1.5), off: [0, -200], from: at('tumba', c[9]), to: kmT - 0.2 });
tag({ text: '1,5 km', big: true, off: BIG, from: kmT, to: nuncaT - 0.1 });
tag({ text: 'Nunca se abrió', big: true, off: BIG, from: nuncaT, to: c[10] });
tag({ text: 'Sima Qian, historiador', at: above(head.sima), off: [160, -240], from: cronT, to: riosT - 0.1 });
tag({ text: 'Ríos de mercurio', big: true, off: BIG, from: riosT, to: tierraT - 0.05 });
tag({ text: 'Mercurio de más', big: true, off: BIG, from: merc2T, to: c[11] });
tag({ text: 'Cerrada', big: true, off: BIG, from: cerrT, to: c[12] });
tag({ text: 'hasta poder cuidarla', big: false, off: [540, 500], from: cuidT, to: c[12] });
tag({ text: '+2.000 años después', big: true, off: BIG, from: dos2T, to: sinT - 0.1 });
tag({ text: 'Sin visitas', big: true, off: BIG, from: sinT, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
sfx(cavT, 'thud', 0.4);
sfx(ejT, 'riser_to', 1); sfx(ejT, 'boom', 0.5);
sfx(cabT, 'boom', 0.55);
sfx(solT, 'riser_to', 1); sfx(solT, 'boom', 0.45);
sfx(cientoT, 'roll', 0.5); sfx(cabaT + 0.15, 'thud', 0.6);
sfx(qinT, 'boom', 0.45);
sfx(pintT, 'riser_to', 1);
sfx(aireT, 'hiss', 0.4);
sfx(caeT, 'puff', 0.6);
sfx(rocT, 'hiss', 0.5);
sfx(nuncaT, 'clang', 0.7); sfx(nuncaT + 0.2, 'thud', 0.6);
sfx(merc2T, 'tap', 0.7); sfx(merc2T + 0.25, 'tap', 0.6);
sfx(sinT, 'riser_to', 1); sfx(sinT, 'boom', 0.45);

// ---------- cuadro ----------
k.follow(t => inCampo(t) ? head.yang : t < c[5] ? head.a : t < c[6] ? head.emp : t < c[9] ? head.sp : t < c[12] ? lock.position : head.emp);
k.run(t => {
  poseCampo(t); poseFosas(t); poseTumba(t); poseCamara(t);
  if (inCampo(t)) poseCampo(t);
  mercTex.offset.x = t * 0.25;
});
