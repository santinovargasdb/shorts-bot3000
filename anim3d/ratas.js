// Episodio: la gran cacería de ratas de Hanói (1902). Cuatro decorados uno al lado del otro en x:
// CIUDAD (0: calle del barrio francés y, debajo, la cloaca en corte), BAÑO (40: el inodoro por donde salen),
// OFICINA (80: la ventanilla que paga un centavo por cola, con la montaña de colas) y GRANJA (120: las afueras,
// con las jaulas donde crían ratas). Tiempos de out/ratas/timing.json (python -m anim3d.narrar ratas).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, painting, windowPic, lamp, hills } from '/lib/decor.js';

const k = await setup('ratas');
const { scene, c, at, END, sfx, tag, BIG } = k;
const CX = 0, BX = 40, OX = 80, GX = 120, WK = -2.35;   // WK = piso del pasillo de la cloaca
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);

// ---------- tiempos (palabras) ----------
const hanT = at('hanoi', 0), guerT = at('guerra', 0), yT = at('y', 3), ganT = at('ganaron', 0);
const franT = at('franceses', c[1]), vietT = at('vietnam', c[1]), cloT = at('cloacas', c[1]), barT = at('barrio', c[1]);
const llenT = at('llenan', c[2]), salT = at('salen', c[2]), inoT = at('inodoros', c[2]), casT = at('casas', c[2]);
const pesT = at('peste', c[3]), asi4T = at('asi', c[3]), contT = at('contrata', c[3]), cazT = at('cazadores', c[3]);
const junT = at('junio', c[4]), veinT = at('veinte', c[4]), diaT = at('dia', c[4]), pero5T = at('pero', c[4]), termT = at('terminan', c[4]);
const premT = at('premio', c[5]), centT = at('centavo', c[5]), pruT = at('prueba', c[5]), entT = at('entregar', c[5]), cola6T = at('cola', entT);
const montT = at('montanas', c[6]), pero7T = at('pero', c[6]), apaT = at('aparecer', c[6]), sinT = at('sin', c[6]);
const cortT = at('cortan', c[7]), suelT = at('sueltan', c[7]), sigT = at('siguen', c[7]), criT = at('crias', c[7]), masT = at('mas', c[7]);
const afuT = at('afueras', c[8]), insT = at('inspectores', c[8]), granT = at('granjas', c[8]), cobT = at('cobrar', c[8]);
const cancT = at('cancela', c[9]), rat10T = at('ratas', c[9]), pest10T = at('peste', c[9]);
const ejT = at('ejemplo', c[10]), revT = at('reves', c[10]), efT = at('efecto', c[10]);
const BATH0 = salT - 0.05, CITY2 = pero7T - 0.05, SNIP = cortT + 0.15;

// ---------- piezas propias ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const drawFR = (g, W, H) => { ['#26408f', '#ffffff', '#d63c3c'].forEach((col, i) => { g.fillStyle = col; g.fillRect(i * W / 3, 0, W / 3 + 1, H); }); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); };
const flags = [];
function makeFlag(parent, draw, w, h, x, y, z, pole = 2.2) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, pole, 10), flat(0xe8e2d0)), 0.012); p.position.y = pole / 2; g.add(p);
  const knob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), flat(0xffd23a)), 0.012); knob.position.y = pole + 0.04; g.add(knob);
  const geo = new THREE.PlaneGeometry(w, h, 14, 2); geo.translate(w / 2 + 0.03, 0, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: cvTex(256, Math.round(256 * h / w), draw), side: THREE.DoubleSide }));
  m.position.y = pole - h / 2 - 0.05; g.add(m);
  const pos = geo.attributes.position, x0 = Float32Array.from({ length: pos.count }, (_, i) => pos.getX(i)), ph = flags.length * 1.7;
  flags.push(t => { for (let i = 0; i < pos.count; i++) { const u = x0[i] / w; pos.setZ(i, 0.1 * w * u * Math.sin(u * 7 - t * 7 + ph)); } pos.needsUpdate = true; });
  return g;
}
/** Sombrero cónico vietnamita (nón lá) con dos aros de paja. */
function nonla(tn, col = 0xe8cf8c) {
  const h = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.26, 30), flat(col)), 0.016); h.position.y = 0.34; tn.head.add(h);
  for (const [y, r] of [[0.28, 0.5 * (1 - 0.07 / 0.26)], [0.36, 0.5 * (1 - 0.15 / 0.26)]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.004, 0.008, 5, 30), basic(0xb89a58)); ring.rotation.x = PI / 2; ring.position.y = y; tn.head.add(ring);
  }
}
/** Salacot colonial (casco blanco de explorador). */
function salacot(tn) {
  const g = new THREE.Group(); g.position.y = 0.13; g.rotation.x = -0.08; tn.head.add(g);
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.31, 26, 12, 0, 2 * PI, 0, PI / 2), flat(0xf6f2e4)), 0.018); g.add(dome);
  const brim = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.45, 0.03, 30), flat(0xf6f2e4)), 0.014); brim.position.y = 0.01; g.add(brim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.312, 0.312, 0.05, 28), flat(0x6b4a2a)); band.position.y = 0.045; g.add(band);
  const top = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flat(0xf6f2e4)), 0.01); top.position.y = 0.31; g.add(top);
}
function glasses(tn) {
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.011, 6, 20), INK); r.position.set(s * 0.118, 0.012, 0.29); tn.head.add(r); }
  const br = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.012), INK); br.position.set(0, 0.03, 0.3); tn.head.add(br);
}
function makeLoupe() {
  const g = new THREE.Group(); scene.add(g);
  g.add(outlined(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 26), flat(0xd9a441)), 0.008));
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.11, 22), new THREE.MeshBasicMaterial({ color: 0xcdf0ff, transparent: true, opacity: 0.4 })); g.add(glass);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); sh.position.set(-0.04, 0.03, 0.005); sh.rotation.z = -0.6; g.add(sh);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.2, 8), flat(0x6b3a22)), 0.008); hd.position.y = -0.22; g.add(hd);
  return g;
}
function makeCage(w = 0.62, h = 0.46, d = 0.42) {
  const g = new THREE.Group(); scene.add(g);
  block(g, 0x8a5a33, -w / 2, w / 2, 0, 0.05, -d / 2, d / 2, 0.01); block(g, 0x8a5a33, -w / 2, w / 2, h - 0.04, h, -d / 2, d / 2, 0.01);
  const bar = (x, z) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, h, 6), INK); b.position.set(x, h / 2, z); g.add(b); };
  for (let i = 0; i <= 6; i++) { const x = -w / 2 + 0.02 + i * (w - 0.04) / 6; bar(x, d / 2 - 0.01); bar(x, -d / 2 + 0.01); }
  for (let i = 1; i < 4; i++) { const z = -d / 2 + i * d / 4; bar(-w / 2 + 0.01, z); bar(w / 2 - 0.01, z); }
  const hd = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 16, PI), flat(0x8a5a33)), 0.008); hd.position.y = h; g.add(hd);
  return g;
}
function makeNet() {
  const g = new THREE.Group(); scene.add(g);
  const pole = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 1.0, 8), flat(0xc08a54)), 0.008); pole.rotation.z = -PI / 2; pole.position.x = 0.5; g.add(pole);
  const hoop = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.016, 6, 24), flat(0x8a5a33)), 0.008); hoop.rotation.x = PI / 2; hoop.position.x = 1.18; g.add(hoop);
  const bag = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.34, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xf3ecd8, transparent: true, opacity: 0.55, side: THREE.DoubleSide })); bag.rotation.x = PI; bag.position.set(1.18, -0.17, 0); g.add(bag);
  return g;
}
function makeScissors() {
  const g = new THREE.Group(); scene.add(g); const blades = [];
  for (const s of [-1, 1]) {
    const b = new THREE.Group(); g.add(b);
    const shape = new THREE.Shape([[0, -0.03], [0.36, 0], [0, 0.03]].map(p => new THREE.Vector2(...p)));
    const bl = outlined(new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false }), flat(0xdfe4ee)), 0.008); bl.position.z = s * 0.008; b.add(bl);
    const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 20), flat(0xd63c3c)), 0.008); ring.position.set(-0.09, -s * 0.045, 0.01); b.add(ring);
    blades.push(b);
  }
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), INK); pin.position.z = 0.03; g.add(pin);
  g.open = a => { blades[0].rotation.z = a; blades[1].rotation.z = -a; };
  return g;
}
function makeCoin() { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.022, 20), flat(0xffd23a)), 0.01); m.rotation.x = PI / 2; scene.add(m); return m; }
const palms = [];
function palm(x, z, h = 2.6, lean = 0.3) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const curve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(lean * 0.3, h * 0.5, 0), V(lean, h, 0)]);
  g.add(outlined(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.075, 8), flat(0x9a6a40)), 0.012));
  const top = new THREE.Group(); top.position.set(lean, h, 0); g.add(top);
  for (let i = 0; i < 7; i++) {
    const lf = new THREE.Group(); lf.rotation.y = i * 2 * PI / 7; top.add(lf);
    const l = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 8), flat(i % 2 ? 0x4f9a4a : 0x5fae4d)), 0.014); l.scale.set(1, 0.09, 0.26); l.position.x = 0.45; l.rotation.z = -0.45; lf.add(l);
  }
  palms.push(top); return g;
}

// ---------- la rata de caricatura (protagonista) ----------
const GREY = 0xa6abbd, PINKR = 0xf4a3b6, BELLY = 0xebe6ef;
const tailCurve = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return V(-0.44 * u, 0.12 * Math.sin(u * PI) + 0.1 * u * u, 0.07 * Math.sin(u * 2 * PI)); }));
const tailGeo = new THREE.TubeGeometry(tailCurve, 36, 0.021, 7);
const tailMat = flat(PINKR);
const tailMesh = () => outlined(new THREE.Mesh(tailGeo, tailMat), 0.007);
let ratN = 0;
function makeRat(s = 1, grey = GREY) {
  const id = ratN++ * 1.37;
  const root = new THREE.Group(); scene.add(root);
  const turn = new THREE.Group(); turn.rotation.y = -PI / 2; root.add(turn);       // el modelo mira a +x; con face 0 mira a cámara
  const rearG = new THREE.Group(); rearG.position.x = -0.22; turn.add(rearG);     // pivote atrás: se para en dos patas
  const bodyG = new THREE.Group(); bodyG.position.x = 0.22; rearG.add(bodyG);
  const body = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 22, 16), flat(grey)), 0.02); body.scale.set(1.3, 0.95, 1); body.position.y = 0.21; bodyG.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), flat(BELLY)); belly.scale.set(0.9, 0.85, 0.85); belly.position.set(0.15, 0.17, 0); bodyG.add(belly);
  const head = new THREE.Group(); head.position.set(0.27, 0.35, 0); bodyG.add(head);
  head.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 18), flat(grey)), 0.02));
  const snout = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.17, 18), flat(grey)), 0.014); snout.rotation.z = -PI / 2; snout.position.set(0.16, -0.04, 0); head.add(snout);
  const nose = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), flat(0xf07890)), 0.008); nose.position.set(0.245, -0.04, 0); head.add(nose);
  for (const s2 of [-1, 1]) { const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.045, 0.024), basic(0xffffff)); tooth.position.set(0.17, -0.105, s2 * 0.014); head.add(tooth); }
  const Zf = V(0, 0, 1), Yv = V(0, 1, 0), seat = (obj, dir, r = 0.163) => { const p = dir.clone().normalize(); obj.quaternion.setFromUnitVectors(Zf, p); obj.position.copy(p).multiplyScalar(r); head.add(obj); return obj; };
  const eyes = [-1, 1].map(s2 => {
    const e = new THREE.Group(), round = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.CircleGeometry(0.047, 20), INK); ring.scale.y = 1.15; round.add(ring);
    const wh = new THREE.Mesh(new THREE.CircleGeometry(0.037, 20), basic(0xffffff)); wh.scale.y = 1.15; wh.position.z = 0.002; round.add(wh);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.021, 14), INK); pu.position.set(0.003, -0.004, 0.004); round.add(pu);
    const shine = new THREE.Mesh(new THREE.CircleGeometry(0.008, 8), basic(0xffffff)); shine.position.set(0.011, 0.013, 0.006); round.add(shine);
    const lid = new THREE.Group(); const ld = new THREE.Mesh(new THREE.CircleGeometry(0.05, 18, 0, PI), flat(grey)); ld.scale.y = 1.2; ld.position.z = 0.007; lid.add(ld);
    const ll = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.014), INK); ll.position.z = 0.008; lid.add(ll); lid.rotation.z = s2 * 0.15; lid.position.y = -0.004; round.add(lid);
    const arcG = new THREE.Group(); arcG.add(new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.01, 6, 16, PI), INK));
    e.add(round, arcG); seat(e, V(0.62, 0.46, s2 * 0.6));
    return { e, round, lid, arcG };
  });
  for (const s2 of [-1, 1]) { const ch = new THREE.Mesh(new THREE.CircleGeometry(0.03, 14), new THREE.MeshBasicMaterial({ color: 0xff8fa8, transparent: true, opacity: 0.75 })); seat(ch, V(0.5, -0.22, s2 * 0.8), 0.164); }
  const ears = [-1, 1].map(s2 => {
    const g = new THREE.Group(); g.position.set(-0.03, 0.14, s2 * 0.12); head.add(g);
    const e = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.024, 22), flat(grey)), 0.012); e.rotation.z = PI / 2; g.add(e);
    const inn = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.026, 20), flat(PINKR)); inn.rotation.z = PI / 2; inn.position.x = 0.006; g.add(inn);
    g.rotation.x = s2 * 0.35; return g;
  });
  for (const s2 of [-1, 1]) for (const j of [-1, 0, 1]) {
    const dir = V(0.1, j * 0.22, s2).normalize(), w = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.15, 4), INK);
    w.quaternion.setFromUnitVectors(Yv, dir); w.position.set(0.19, -0.045, s2 * 0.05).addScaledVector(dir, 0.075); head.add(w);
  }
  const feet = [[0.15, 1], [0.15, -1], [-0.13, 1], [-0.13, -1]].map(([x, s2]) => {
    const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), flat(PINKR)), 0.008); f.scale.set(1.35, 0.6, 1); f.userData = { x, z: s2 * 0.11 }; bodyG.add(f); return f;
  });
  const paws = [-1, 1].map(s2 => { const p = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), flat(PINKR)), 0.008); p.userData.z = s2 * 0.11; bodyG.add(p); return p; });
  const tailG = new THREE.Group(); tailG.position.set(-0.25, 0.17, 0); bodyG.add(tailG);
  const tl = tailMesh(); tailG.add(tl);
  const stump = new THREE.Group(); stump.position.set(-0.26, 0.17, 0); bodyG.add(stump);
  { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.05, 12), flat(0xffffff)), 0.008); b.rotation.z = PI / 2; stump.add(b);
    for (const r of [0.7, -0.7]) { const x = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.012), basic(0xe06070)); x.rotation.set(0, -PI / 2, r); x.position.x = -0.027; stump.add(x); } }
  return {
    root, head, tailG, s,
    pose({ x = 0, y = 0, z = 0, face = 0, run = 0, phase = 0, rear = 0, wave = 0, eye = 'round', tail = true, t = 0, squash = 1, kick = 0, nod = 0, wag = 1 } = {}) {
      root.visible = true; root.position.set(x, y, z); root.rotation.y = face;
      const sq = Math.max(0.5, squash), inv = 1 / Math.sqrt(sq); root.scale.set(s * inv, s * sq, s * inv);
      const ph = phase * 2 * PI;
      bodyG.position.y = run * 0.05 * Math.abs(Math.sin(ph)); bodyG.rotation.z = run * 0.07 * Math.sin(ph) + 0.03 * Math.sin(t * 3 + id);
      rearG.rotation.z = 1.2 * rear;
      head.rotation.set(0.12 * Math.sin(t * 2.4 + id), 0.18 * Math.sin(t * 1.7 + id), -1.0 * rear + nod + 0.06 * Math.sin(t * 3.1 + id));
      ears.forEach((g, i) => { g.rotation.y = 0.15 * Math.sin(t * 5 + id + i); });
      const legK = Math.min(1, run + kick);
      feet.forEach((f, i) => { const a = ph * (kick ? 2 : 1) + [0, PI, PI / 2, 1.5 * PI][i]; f.position.set(f.userData.x + legK * 0.06 * Math.sin(a), 0.03 + legK * 0.045 * Math.max(0, Math.cos(a)), f.userData.z); });
      paws.forEach((p, i) => { const w = wave * Math.max(0, Math.sin(t * 11 + i * PI)); p.position.set(0.24 + 0.04 * rear, 0.12 + rear * 0.12 + 0.14 * w, p.userData.z * (1 + 0.8 * rear)); });
      tailG.rotation.set(0.4 * Math.sin(t * 5 * wag + id), 0.35 * Math.sin(t * 3.3 * wag + id), 0.15 * Math.sin(t * 4 + id) - 1.1 * rear);
      tailG.visible = tail; stump.visible = !tail;
      const bl = blinkAt(t, id);
      eyes.forEach(o => { o.round.visible = eye !== 'happy'; o.lid.visible = eye === 'sly'; o.arcG.visible = eye === 'happy'; o.round.scale.y = Math.max(1 - 0.92 * bl, 0.08); });
      root.updateMatrixWorld(true);
    },
  };
}
const ratHide = (...rs) => rs.forEach(r => { r.root.visible = false; });

// =====================================================================================
// CIUDAD (x = 0): calle del barrio francés, y debajo la cloaca en corte
// =====================================================================================
surface(scene, tex.cobble({ base: '#ddd1b4', line: '#b5a98b', seed: 3 }, 12, 3), 26, 5.6, CX, 0, -1.6, true);
block(scene, 0xd3c8ae, CX - 13, CX + 13, 0, 0.12, -2.75, -3.75, 0.016);
block(scene, 0xb9ad92, CX - 13, CX + 13, -0.06, 0.03, 1.06, 1.2, 0.012);          // cordón del borde del corte
const FAC = [[-9.4, -5.6, 4.6, '#f2c45a', '#3f7f5a', '#c8443a'], [-5.6, -2.2, 5.2, '#efd29a', '#4a6f9a', '#3f7f5a'], [-2.2, 1.4, 4.4, '#f0b97a', '#3f7f5a', '#d9a441'],
  [1.4, 4.8, 5.0, '#ead06e', '#5a8f6a', '#c8443a'], [4.8, 8.8, 4.5, '#f4dcb0', '#4a6f9a', '#3f7f5a']];
FAC.forEach(([x0, x1, h, wall, shutter, awning], i) => facade(scene, x0, x1, h, -3.76, { wall, shutter, awning, roof: '#a85a3e', seed: i + 2 }));
hills(scene, CX, -12, [[-8, 5, 0x9ad17a], [0, 6.5, 0x86c56c], [9, 5, 0x9ad17a]]);
for (const x of [-7.4, -0.6, 6.6]) k.tree(x, -3.35, { h: 3.1, leaf: x > 0 ? 0x5fae4d : 0x6dbb58 });
for (const x of [-3.0, 3.4]) lamp(scene, x, -3.4);
makeFlag(scene, drawFR, 0.75, 0.45, CX + 2.2, 0.12, -3.5, 3.0);
k.cloud(-3, 6.8, -14, 1.3); k.cloud(2.6, 8.0, -14, 1.0); k.cloud(-0.3, 9.4, -14, 0.9); k.cloud(5.5, 7.0, -14, 1.2);
k.birds([[CX, 5.2, 0], [CX, 5.9, 6], [CX, 4.8, 10]], -7);
// cartel de la peste en la pared
const poster = picture(scene, 0.95, 1.15, CX - 3.9, 1.75, -3.7, (g, W, H) => {
  g.fillStyle = '#f6ecd2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
  g.fillStyle = '#c8302a'; g.font = '800 58px Montserrat'; g.textAlign = 'center'; g.fillText('AVISO', W / 2, 78); g.font = '800 46px Montserrat'; g.fillStyle = '#1e1428'; g.fillText('PESTE', W / 2, H - 40);
  g.fillStyle = '#9aa0b0'; g.beginPath(); g.ellipse(W / 2, H * 0.5, 62, 40, 0, 0, 7); g.fill(); g.beginPath(); g.arc(W / 2 + 62, H * 0.45, 30, 0, 7); g.fill();
  g.beginPath(); g.arc(W / 2 + 56, H * 0.38, 16, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
  g.strokeStyle = '#f4a3b6'; g.lineWidth = 7; g.beginPath(); g.moveTo(W / 2 - 60, H * 0.52); g.quadraticCurveTo(W / 2 - 110, H * 0.4, W / 2 - 95, H * 0.3); g.stroke();
  g.strokeStyle = '#c8302a'; g.lineWidth = 12; g.beginPath(); g.arc(W / 2, H * 0.48, 105, 0, 7); g.moveTo(W / 2 - 74, H * 0.48 - 74); g.lineTo(W / 2 + 74, H * 0.48 + 74); g.stroke();
}, 256);
poster.userData.s0 = 1;
// tapa de la alcantarilla
const MH = V(CX + 0.9, 0, -0.6);
{ const hole = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), basic(0x2a2230)); hole.rotation.x = -PI / 2; hole.position.set(MH.x, 0.004, MH.z); scene.add(hole); }
const lid = new THREE.Group(); scene.add(lid);
{ const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.04, 26), flat(0x5a5f6d)), 0.012); lid.add(d);
  for (const dx of [-0.2, -0.07, 0.07, 0.2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.6 - Math.abs(dx) * 1.2), flat(0x3f4350)); b.position.set(dx, 0.005, 0); lid.add(b); } }
// la tierra cortada al frente, con el agujero de la cloaca
const OPEN = { x0: -5, x1: 5, y0: WK - 0.42, y1: -0.45 };
const earthPaint = (g, W, H, x0w, wid) => {
  const X = x => (x - x0w) / wid * W, Yp = y => -y / 5.2 * H;
  g.fillStyle = '#9a6a44'; g.fillRect(0, 0, W, H);
  for (const [y, col] of [[0.0, '#8a8f99'], [0.12, '#b08a5e'], [1.6, '#8f6040'], [3.5, '#82573a']]) { g.fillStyle = col; g.fillRect(0, Yp(-y), W, H); }
  g.fillStyle = '#9a6a44'; g.fillRect(0, Yp(-0.3), W, Yp(-1.6) - Yp(-0.3));
  let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 160; i++) { const x = r() * W, y = Yp(-0.3) + r() * (H - Yp(-0.3)), rx = 10 + r() * 22; g.fillStyle = r() < 0.5 ? '#b8916a' : '#7a5236'; g.beginPath(); g.ellipse(x, y, rx, rx * 0.6, r() * 3, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 3; g.stroke(); }
  g.strokeStyle = '#6b4424'; g.lineWidth = 5; for (let i = 0; i < 14; i++) { const x = r() * W, y = Yp(-0.25); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y + 40, x + (r() - 0.5) * 60, y + 70 + r() * 60); g.stroke(); }
  // caños que bajan de las casas
  for (const xw of [-3.6, 4.2]) { if (X(xw) < -20 || X(xw) > W + 20) continue; g.fillStyle = '#7d8696'; g.fillRect(X(xw) - 12, Yp(-0.13), 24, Yp(-1.2) - Yp(-0.13)); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.strokeRect(X(xw) - 12, Yp(-0.13), 24, Yp(-1.2) - Yp(-0.13)); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, Yp(-0.12)); g.lineTo(W, Yp(-0.12)); g.stroke();
  // arco de ladrillos y el hueco
  if (X(OPEN.x1) > 0 && X(OPEN.x0) < W) {
    const ax0 = X(OPEN.x0), ax1 = X(OPEN.x1), ay0 = Yp(OPEN.y1), ay1 = Yp(OPEN.y0), rr = 60;
    g.fillStyle = '#b5523e'; g.beginPath(); g.roundRect(ax0 - 26, ay0 - 26, ax1 - ax0 + 52, ay1 - ay0 + 26, rr + 26); g.fill();
    g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.stroke();
    g.strokeStyle = '#7a3324'; g.lineWidth = 3; for (let x = ax0 + 20; x < ax1; x += 44) { g.beginPath(); g.moveTo(x, ay0 - 26); g.lineTo(x, ay0); g.stroke(); }
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.roundRect(ax0, ay0, ax1 - ax0, ay1 - ay0 + 2, rr); g.fill(); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.roundRect(ax0, ay0, ax1 - ax0, ay1 - ay0 + 2, rr); g.stroke();
  }
};
picture(scene, 12, 5.2, CX, -2.6, 1.22, (g, W, H) => earthPaint(g, W, H, -6, 12), 2048);
picture(scene, 7, 5.2, CX - 9.5, -2.6, 1.22, (g, W, H) => earthPaint(g, W, H, -13, 7), 512);
picture(scene, 7, 5.2, CX + 9.5, -2.6, 1.22, (g, W, H) => earthPaint(g, W, H, 6, 7), 512);
// adentro de la cloaca
surface(scene, tex.bricks({ base: '#a3968a', mortar: '#73695e', seed: 5, rows: 8, cols: 6 }, 6, 1.3), 12, 2.7, CX, -1.7, -0.8);
{ const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.1), new THREE.MeshLambertMaterial({ color: 0x73695e, side: THREE.DoubleSide })); ceil.rotation.x = PI / 2; ceil.position.set(CX, -0.45, 0.2); ceil.castShadow = true; scene.add(ceil); }
block(scene, 0xb8aa92, CX - 6, CX + 6, WK - 0.45, WK, -0.8, 0.12, 0.016);
block(scene, 0x8f8270, CX - 6, CX + 6, WK - 0.05, WK, 0.1, 0.16, 0.01);
for (let x = -4.8; x <= 4.8; x += 1.6) block(scene, 0x8c7f70, CX + x - 0.12, CX + x + 0.12, WK, -0.45, -0.8, -0.7, 0.012);
const waterTex = cvTex(256, 256, (g, W) => { g.fillStyle = '#5fb3b0'; g.fillRect(0, 0, W, W); g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const x = (i * 97) % W, y = (i * 61) % W; g.strokeStyle = i % 3 ? '#86cfc8' : '#e6fbf6'; g.lineWidth = 6; for (const dx of [-W, 0, W]) { g.beginPath(); g.arc(x + dx, y, 14, 0.15 * PI, 0.85 * PI); g.stroke(); } } });
waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping; waterTex.repeat.set(10, 1);
surface(scene, waterTex, 12, 1.1, CX, WK - 0.22, 0.67, true);
// caño grande por donde salen las ratas y caño que baja de las casas
const PIPE = V(CX + 2.8, WK + 0.75, -0.62);
{ const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.32, 24), flat(0x7d8696)), 0.016); p.rotation.x = PI / 2; p.position.copy(PIPE); scene.add(p);
  const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 24), flat(0x5f6878)), 0.01); ring.position.set(PIPE.x, PIPE.y, PIPE.z + 0.17); scene.add(ring);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.29, 22), basic(0x241c2a)); hole.position.set(PIPE.x, PIPE.y, PIPE.z + 0.165); scene.add(hole);
  const v = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 14), flat(0x7d8696)), 0.012); v.position.set(CX - 3.6, -0.9, -0.62); scene.add(v);
  const el = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.3, 14), flat(0x7d8696)), 0.012); el.rotation.x = PI / 2; el.position.set(CX - 3.6, -1.35, -0.55); scene.add(el);
  const v2 = v.clone(); v2.position.x = CX - 1.1; scene.add(v2); }
const lanterns = [-1.6, 1.4].map(x => { block(scene, 0x3a3f4d, CX + x - 0.09, CX + x + 0.09, -1.02, -0.98, -0.78, -0.62, 0.008); const l = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.14), basic(0xffe48a)), 0.012); l.position.set(CX + x, -1.12, -0.68); scene.add(l); return l; });
const drips = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), flat(0x86cfc8)), 0.008); m.scale.y = 1.4; scene.add(m); return m; });
const cageA = makeCage(), cageB = makeCage(); cageB.position.set(CX - 2.45, WK, -0.4);
const basket = new THREE.Group(); scene.add(basket); basket.position.set(CX - 0.95, WK, 0.05);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.17, 0.26, 18), flat(0xc9a35a)), 0.012); b.position.y = 0.13; basket.add(b);
  for (const y of [0.07, 0.15, 0.22]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.17 + y * 0.15, 0.008, 5, 22), basic(0x8a6a34)); r.rotation.x = PI / 2; r.position.y = y; basket.add(r); }
  for (let i = 0; i < 4; i++) { const tl = tailMesh(); tl.position.set(-0.08 + i * 0.05, 0.24, -0.05 + (i % 2) * 0.08); tl.rotation.set(0.4 * i, i * 1.4, 1.3 + 0.2 * i); tl.scale.setScalar(0.6); basket.add(tl); } }

// =====================================================================================
// BAÑO (x = 40): azulejos, inodoro con tanque alto y cadena, lavatorio con espejo
// =====================================================================================
surface(scene, tex.tiles({ base: '#eef5f7', line: '#a9c6cf', n: 6, seed: 2 }, 8, 3), 12, 4.4, BX, 2.2, -1.6);
surface(scene, tex.tiles({ base: '#78aac6', line: '#4f7f9a', n: 4, seed: 3 }, 12, 1), 12, 0.95, BX, 0.475, -1.59);
k.plane(scene, INK, 12, 0.05, BX, 0.96, -1.585);
surface(scene, tex.tiles({ base: '#f3ead8', line: '#8a7a66', n: 4, seed: 4 }, 10, 6), 12, 8, BX, 0.001, 2, true);
const TOI = V(BX + 0.6, 0, -1.0);
{ const bowl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.4, 22), flat(0xffffff)), 0.016); bowl.position.set(TOI.x, 0.2, TOI.z); scene.add(bowl);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), basic(0x8fd0e0)); water.rotation.x = -PI / 2; water.position.set(TOI.x, 0.395, TOI.z); scene.add(water);
  const seatR = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.035, 8, 24), flat(0xa8723f)), 0.01); seatR.rotation.x = PI / 2; seatR.position.set(TOI.x, 0.42, TOI.z); scene.add(seatR);
  block(scene, 0xffffff, TOI.x - 0.08, TOI.x + 0.08, 0.3, 0.45, TOI.z - 0.36, TOI.z - 0.2, 0.012);
  block(scene, 0xffffff, TOI.x - 0.26, TOI.x + 0.26, 2.0, 2.42, -1.58, -1.36, 0.016);
  block(scene, 0xa8723f, TOI.x - 0.28, TOI.x + 0.28, 1.96, 2.02, -1.58, -1.33, 0.01);
  const pipe = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.55, 10), flat(0xd9a441)), 0.01); pipe.position.set(TOI.x, 1.2, -1.5); scene.add(pipe); }
const lidT = new THREE.Group(); lidT.position.set(TOI.x, 0.44, TOI.z - 0.21); scene.add(lidT);
{ const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 22), flat(0xa8723f)), 0.01); l.position.z = 0.21; lidT.add(l); }
const chain = new THREE.Group(); chain.position.set(TOI.x + 0.22, 2.0, -1.42); scene.add(chain);
{ const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.7, 4), INK); ch.position.y = -0.35; chain.add(ch);
  const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flat(0xffffff)), 0.01); hd.scale.y = 1.6; hd.position.y = -0.72; chain.add(hd); }
{ const ped = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.8, 14), flat(0xffffff)), 0.014); ped.position.set(BX - 0.8, 0.4, -1.3); scene.add(ped);
  const basin = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.16, 20), flat(0xffffff)), 0.014); basin.position.set(BX - 0.8, 0.86, -1.3); scene.add(basin);
  const tap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 8), flat(0xd9a441)), 0.008); tap.position.set(BX - 0.8, 1.0, -1.5); scene.add(tap);
  picture(scene, 0.6, 0.8, BX - 0.8, 1.75, -1.58, (g, W, H) => { g.fillStyle = '#d9a441'; g.beginPath(); g.ellipse(W / 2, H / 2, W / 2 - 4, H / 2 - 4, 0, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#cfe9f2'; g.beginPath(); g.ellipse(W / 2, H / 2, W / 2 - 22, H / 2 - 22, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.beginPath(); g.moveTo(W * 0.32, H * 0.35); g.lineTo(W * 0.48, H * 0.22); g.stroke(); });
  const towel = picture(scene, 0.42, 0.6, BX + 1.45, 1.3, -1.57, (g, W, H) => { g.fillStyle = '#f2b8c6'; g.fillRect(8, 20, W - 16, H - 28); g.fillStyle = '#ffffff'; g.fillRect(8, H * 0.7, W - 16, 18); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(8, 20, W - 16, H - 28); g.fillStyle = '#d9a441'; g.fillRect(0, 8, W, 14); });
  windowPic(scene, 0.8, 1.1, BX + 1.6, 2.5, -1.58, { curtain: '#78aac6' });
  const tub = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.3, 20, 1, false, 0, PI), flat(0xffffff)), 0.016); tub.rotation.set(0, 0, PI / 2); tub.position.set(BX + 2.5, 0.55, -1.0); scene.add(tub); }
const brush = new THREE.Group(); scene.add(brush);
{ const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 6), flat(0x59c36a)), 0.006); brush.add(h); const br = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.03), basic(0xffffff)); br.position.y = 0.11; brush.add(br); }
const foamB = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), basic(0xffffff)); scene.add(m); return m; });

// =====================================================================================
// OFICINA (x = 80): ventanilla de pagos, cartel del premio, ventilador, montaña de colas
// =====================================================================================
surface(scene, tex.stripes({ a: '#dfe8cf', b: '#cfdcba', dot: '#b5c79a' }, 16, 5), 40, 12, OX, 6, -2.2);
surface(scene, tex.planks({ base: '#7a4a2a', line: '#4f2a18' }, 30, 1), 40, 1.0, OX, 0.5, -2.19); k.plane(scene, INK, 40, 0.07, OX, 1.02, -2.18);
surface(scene, tex.planks({ base: '#b9783f', line: '#8a5527', n: 8 }, 10, 8), 40, 30, OX, 0.001, 0, true);
const signW = k.sign('1 ¢ POR COLA', 1.6, 0.55, { bg: '#fff3c4', fg: '#7a2f3e' }); signW.position.set(OX, 2.45, -2.16); scene.add(signW);
const cancel = k.sign('CANCELADO', 1.7, 0.42, { bg: '#d63c3c', fg: '#ffffff' }); cancel.position.set(OX, 2.45, -2.1); cancel.rotation.z = 0.18; scene.add(cancel);
painting(scene, 0.7, 0.9, OX - 1.55, 2.35, -2.17, 3); windowPic(scene, 0.9, 1.3, OX + 1.7, 2.3, -2.17, { curtain: '#7a2f3e' });
makeFlag(scene, drawFR, 0.6, 0.36, OX - 2.3, 0, -1.9, 2.4);
block(scene, 0x7d8696, OX - 2.0, OX - 1.35, 0, 1.3, -1.6, -2.15, 0.016);
for (const y of [0.35, 0.75, 1.12]) block(scene, 0x5f6878, OX - 1.9, OX - 1.45, y, y + 0.08, -1.58, -1.6, 0.008);
const desk = new THREE.Group(); scene.add(desk);
block(desk, 0x6b3a22, OX - 0.7, OX + 0.7, 0, 0.76, -0.9, -0.32); block(desk, 0x8a4f2e, OX - 0.75, OX + 0.75, 0.76, 0.84, -0.94, -0.28);
picture(scene, 1.3, 0.55, OX, 0.42, -0.315, (g, W, H) => { g.fillStyle = '#6b3a22'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, H - 28); g.font = '800 44px Montserrat'; g.fillStyle = '#ffd23a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PAGOS', W / 2, H / 2 + 2); }, 384);
block(scene, 0x3f5f8a, OX + 0.05, OX + 0.45, 0.84, 0.9, -0.8, -0.5, 0.01);                 // libro de cuentas
block(scene, 0x8a2f2f, OX - 0.6, OX - 0.25, 0.84, 1.0, -0.85, -0.55, 0.012);               // caja del dinero
const coinStack = [0, 1, 2, 3].map(i => { const m = makeCoin(); m.rotation.x = 0; m.position.set(OX - 0.42, 1.01 + i * 0.022, -0.7); return m; });
const fan = new THREE.Group(); fan.position.set(OX, 3.55, -0.7); scene.add(fan);
{ const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), INK); rod.position.y = 0.25; fan.add(rod);
  fan.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 12), flat(0xd9a441)), 0.01));
  for (let i = 0; i < 4; i++) { const b = new THREE.Group(); b.rotation.y = i * PI / 2; fan.add(b); block(b, 0x8a4f2e, 0.08, 0.7, -0.02, 0.0, -0.07, 0.07, 0.008); } }
// la montaña de colas
const PILE = V(OX + 1.2, 0, -0.85);
const pileTails = Array.from({ length: 90 }, (_, i) => {
  let s = i * 7.31; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const u = i / 90, hgt = 1.55 * (1 - Math.sqrt(1 - u)), rad = 0.68 * (1 - hgt / 1.7) * Math.sqrt(r()), a = r() * 7;
  const m = tailMesh(); m.position.set(PILE.x + rad * Math.cos(a), hgt + 0.03, PILE.z + rad * Math.sin(a) * 0.8); m.rotation.set(r() * 3, r() * 7, r() * 3); m.userData.s0 = 0.9; scene.add(m); return m;
});
const flyTails = Array.from({ length: 7 }, () => { const m = tailMesh(); scene.add(m); return m; });
const deskTail = tailMesh(); scene.add(deskTail); const handTail = tailMesh(); scene.add(handTail);
const payCoin = makeCoin();
const stampO = new THREE.Group(); scene.add(stampO);
block(stampO, 0xd63c3c, -0.05, 0.05, 0, 0.06, 0.05, -0.05, 0.012); block(stampO, 0x23262d, -0.022, 0.022, 0.06, 0.2, 0.022, -0.022, 0.012);

// =====================================================================================
// GRANJA (x = 120): las afueras, arrozales, choza de bambú, jaulas llenas de ratas
// =====================================================================================
surface(scene, tex.grass({ base: '#8fcf6a', blade: '#6fb04f', light: '#aee08a', seed: 8 }, 12, 7), 36, 20, GX, 0.001, 3, true);
for (const [z, w] of [[-3.2, 1.0], [-4.6, 1.1], [-6.0, 1.2]]) {
  surface(scene, waterTex, 30, w, GX, 0.006, z, true);
  for (let x = -12; x <= 12; x += 0.45) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 5), flat(0x4f9a4a)); sp.position.set(GX + x + (z * 0.3) % 0.2, 0.11, z + ((x * 3) % 0.5) - 0.2); scene.add(sp); }
}
hills(scene, GX, -14, [[-7, 5, 0x6fa86a], [1, 6.5, 0x5f9a5e], [9, 5, 0x7bb574]]);
k.cloud(GX - 3, 6.4, -12, 1.2); k.cloud(GX + 2.4, 7.6, -12, 1.0); k.cloud(GX + 0.2, 8.8, -12, 0.8);
k.birds([[GX, 5.0, 2], [GX, 5.8, 9]], -8);
palm(GX - 2.6, -1.6, 2.9, 0.35); palm(GX + 3.0, -1.9, 2.6, -0.3); palm(GX + 1.6, -2.6, 3.1, 0.2); palm(GX - 4.0, -2.4, 2.5, -0.25);
{ // choza
  block(scene, 0xc9a35a, GX - 2.0, GX - 0.4, 0, 1.4, -1.6, -2.7, 0.02);
  picture(scene, 1.6, 1.4, GX - 1.2, 0.7, -1.585, (g, W, H) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#d9b46a' : '#c9a35a'; g.fillRect(i * W / 12, 0, W / 12, H); g.strokeStyle = '#8a6a34'; g.lineWidth = 3; g.strokeRect(i * W / 12, 0, W / 12, H); for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(i * W / 12, j * H / 4); g.lineTo((i + 1) * W / 12, j * H / 4); g.stroke(); } }
    g.fillStyle = '#4f3220'; g.fillRect(W * 0.55, H * 0.35, W * 0.25, H * 0.65); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(W * 0.55, H * 0.35, W * 0.25, H * 0.65); g.strokeRect(4, 4, W - 8, H - 8); }, 384);
  const roof = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.9, 3), flat(0xe0bc62)), 0.022); roof.rotation.set(0, 0, PI / 2); roof.rotation.y = 0; roof.position.set(GX - 1.2, 1.85, -2.15); roof.rotation.x = PI / 6; scene.add(roof);
}
block(scene, 0x8a5a33, GX + 0.05, GX + 1.75, 0.0, 0.32, -0.42, -0.82, 0.014);                // banco de las jaulas
const farmCages = [makeCage(0.62, 0.46, 0.4), makeCage(0.62, 0.46, 0.4)];
farmCages[0].position.set(GX + 0.45, 0.32, -0.62); farmCages[1].position.set(GX + 1.35, 0.32, -0.62);
const grains = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), basic(0xffe08a)); scene.add(m); return m; });
const sack = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), flat(0xd9c08a)), 0.014); sack.scale.set(1, 1.2, 0.9); sack.position.set(GX + 2.6, 0.24, -0.4); scene.add(sack);

// ---------- personajes ----------
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const gob = makeToon({ shirt: 0xf1ede0, hair: 0x6b4a2a, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xd9a441 }); salacot(gob); scene.add(gob.root);
const HUNT1 = { shirt: 0x3d5a80, hair: 0x23262d, detail: ['belt'] }, HUNT2 = { shirt: 0x9a6638, hair: 0x23262d, detail: ['belt', 'buttons'] };
const h1 = makeToon(HUNT1), h2 = makeToon(HUNT2), h3 = makeToon(HUNT1); [h1, h2, h3].forEach(tn => { nonla(tn); scene.add(tn.root); });
const INSP = { shirt: 0xe3d6a6, hair: 0x4a3222, hat: { type: 'kepi', color: 0x26408f }, mustache: true, detail: ['buttons', 'belt', 'badge'] };
const insp = makeToon(INSP), insp2 = makeToon(INSP); scene.add(insp.root, insp2.root);
const bm = makeToon({ shirt: 0xdfe8f5, hair: 0x4a3222, mustache: true, detail: ['stripes'] }); scene.add(bm.root);
const clerk = makeToon({ shirt: 0xf6f2ea, hair: 0x2b2118, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); glasses(clerk); scene.add(clerk.root);
const farmer = makeToon({ shirt: 0x6a8f3a, hair: 0x23262d, detail: ['apron'], trim: 0x3f6ea8 }); nonla(farmer, 0xf0d898); scene.add(farmer.root);
const loupe = makeLoupe(), loupe2 = makeLoupe(), net = makeNet(), scis = makeScissors();
const walkers = [
  k.walker({ toon: { shirt: 0x8a3a5a, hair: 0x23262d, detail: ['apron'], trim: 0xf3ecd8 }, cx: CX, z: -2.95, speed: 0.55, off: 2, dir: 1, span: 16 }),
  k.walker({ toon: { shirt: 0x3f8f5a, hair: 0x23262d }, cx: CX, z: -2.95, speed: 0.55, off: 7.3, dir: 1, span: 16 }),
  k.walker({ toon: { shirt: 0xf1ede0, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xe8c56a, band: 0x7a4b2a }, mustache: true, detail: ['collar', 'tie'] }, cx: CX, z: -2.95, speed: 0.55, off: 12.6, dir: 1, span: 16 }),
];
nonla(walkers[0]); nonla(walkers[1], 0xf0d898);

// ratas
const SR = [[0.25, 0.55], [0.8, 0.72], [1.35, 0.5], [0.3, -1.0], [1.65, -0.35], [-0.2, -0.45]];
const sr = SR.map((_, i) => makeRat(1, i % 3 === 1 ? 0x9a9fb3 : GREY));
const wr = Array.from({ length: 9 }, (_, i) => makeRat(0.85, i % 2 ? 0x9a9fb3 : GREY));
const cr = Array.from({ length: 6 }, () => makeRat(0.42));
const held = makeRat(0.95), babies = Array.from({ length: 4 }, () => makeRat(0.42, 0xb4b8c8));
const br = [makeRat(0.8), makeRat(0.8), makeRat(0.8)];
const orr = Array.from({ length: 4 }, () => makeRat(0.75));
const fr = Array.from({ length: 6 }, () => makeRat(0.42)), fl = [makeRat(0.7), makeRat(0.7), makeRat(0.42, 0xb4b8c8), makeRat(0.42, 0xb4b8c8)];
const loose = tailMesh(); scene.add(loose);

// ---------- partículas ----------
const sparks = [0, 1, 2, 3, 4].map(() => k.glyph('✦', '#fff1a8', 0.28));
const bangG = k.glyph('!', '#ffd23a', 0.5), bang2 = k.glyph('!', '#ffd23a', 0.5), qMark = k.glyph('?', '#ffd23a', 0.6), qMark2 = k.glyph('?', '#ffd23a', 0.5);
const cents = [0, 1, 2].map(() => k.glyph('¢', '#ffd23a', 0.3));
const notes = [0, 1, 2].map((_, i) => k.glyph(i % 2 ? '♪' : '✦', '#ffd23a', 0.3));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const dustA = k.puffs(4), dustB = k.puffs(4), dustC = k.puffs(5), dustD = k.puffs(4), splashP = k.puffs(5), stampP = k.puffs(4);
const speed = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });

// ---------- posar ----------
const head = { gob: V(0, 0, 0), h1: V(0, 0, 0), h2: V(0, 0, 0), h3: V(0, 0, 0), insp: V(0, 0, 0), insp2: V(0, 0, 0), bm: V(0, 0, 0), clerk: V(0, 0, 0), farmer: V(0, 0, 0), rat: V(0, 0, 0), held: V(0, 0, 0), toi: V(0, 0, 0), pile: V(0, 0, 0) };
const TV = V(0, 0, 0), above = (v, dy = 0.4) => () => TV.copy(v).setY(v.y + dy), toCam = v => V(v.x, v.y, 2.6);
const inCityA = t => t < BATH0 || (t >= c[3] && t < c[5]), inCityB = t => t >= CITY2 && t < c[8], inFin = t => t >= c[10];
const dance = (r, x, z, t, i, t0, base = 0) => r.pose({ x, z, y: base + 0.06 * Math.abs(Math.sin(t * 7 + i)), face: 0.45 * Math.sin(t * 2.2 + i * 1.7), rear: back(lin(t, t0, t0 + 0.3)), wave: 1, eye: 'happy', t, squash: breathe(t * 3, i), tail: true });
const sweatAt = (on, hp, t) => sweat.forEach((m, i) => { const u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return; m.position.set(hp.x + s * (0.3 + 0.25 * u), hp.y + 0.22 + 0.3 * u - 0.6 * u * u, hp.z + 0.3); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });

function poseCity(t) {
  const A = inCityA(t), B = inCityB(t), F = inFin(t);
  // ---- el funcionario francés ----
  if (A || F) {
    const x = -0.75, z = 0.15; let p = { x, z, face: 0.25, look: V(x, 1.45, 4), squash: breathe(t), mood: 'neutral' };
    if (t < c[1]) {
      Object.assign(p, moodAt(t, [[0, 'neutral'], [guerT - 0.25, 'angry'], [ganT, 'surprised'], [ganT + 0.35, 'worried']]));
      p.y = hop(t, guerT - 0.1, 0.16) + hop(t, ganT, 0.12);
      if (t < guerT - 0.25) { p.handL = talk(t, x, z, -1); p.wL = 0.6; }
      else if (t < ganT) { p.handR = V(x + 0.3, 1.9 + 0.06 * Math.sin(t * 10), z + 0.2); p.wR = back(lin(t, guerT - 0.25, guerT)); p.look = V(0.9, 0.9, 2.6); p.handL = V(x - 0.2, 0.75, z + 0.3); p.wL = 0.8; }
      else { p.handL = V(x - 0.24, 1.55, z + 0.18); p.handR = V(x + 0.24, 1.55, z + 0.18); p.wL = p.wR = prog(t, ganT, ganT + 0.2); p.look = V(0.9, 0.8, 2.6); }
    } else if (t < c[3]) {
      Object.assign(p, moodAt(t, [[0, 'happy'], [cloT, 'happy']]));
      p.handR = t < cloT ? V(x + 0.05, 1.05, z + 0.3) : V(x + 0.55, 0.8, z + 0.35); p.wR = 1; p.handL = talk(t, x, z, -1); p.wL = 0.5; p.y = hop(t, franT, 0.08);
    } else if (t < c[5]) {
      Object.assign(p, moodAt(t, [[0, 'neutral'], [pesT, 'worried'], [asi4T, 'angry'], [cazT + 0.6, 'happy']]));
      if (t >= pesT && t < asi4T) { p.handL = V(x + 0.05, 1.22, z + 0.32); p.wL = prog(t, pesT, pesT + 0.2); }
      if (t >= asi4T) { p.handR = V(x + 0.62, 1.45 + 0.04 * Math.sin(t * 8), z + 0.15); p.wR = win(t, asi4T, cazT + 0.5, 0.15); p.look = V(2.5, 1.4, 2.0); p.y = hop(t, contT, 0.1); p.face = 0.45;
        if (t > cazT + 0.5) { p.handL = talk(t, x, z, -1); p.wL = 0.6; p.look = toCam(head.h1); } }
    } else {
      Object.assign(p, moodAt(t, [[0, 'worried'], [ejT, 'worried'], [efT, 'surprised']]));
      p.handR = V(x + 0.04, 1.4, z + 0.3); p.wR = win(t, c[10] + 0.4, efT, 0.2); p.tilt = 0.12 * Math.sin(t * 6) * win(t, revT - 0.4, efT, 0.2);
      if (t >= efT) { p.handL = V(x - 0.24, 1.55, z + 0.18); p.handR = V(x + 0.24, 1.55, z + 0.18); p.wL = p.wR = prog(t, efT, efT + 0.2); p.y = hop(t, efT, 0.14); }
    }
    P(gob, p, t, 0); gob.head.getWorldPosition(head.gob);
  } else hide(gob);
  sweatAt((t > ganT + 0.1 && t < c[1]) || (F && t > c[10] + 0.4) || (t > pero5T && t < c[5]), t < c[1] || F ? head.gob : head.h1, t);
  // ---- ratas de la calle ----
  sr.forEach((r, i) => {
    const [bx, bz] = SR[i];
    if (t < c[1]) {
      if (i < 3) {
        if (t < ganT - 0.05) r.pose({ x: bx, z: bz, face: -0.55 + 0.25 * Math.sin(t * 1.8 + i), eye: t > guerT + 0.3 ? 'sly' : 'round', t, nod: 0.1 * Math.sin(t * 9 + i) * (t < guerT ? 1 : 0), squash: breathe(t * 3, i), y: hop(t, guerT + 0.25 + i * 0.08, 0.06) });
        else dance(r, bx, bz, t, i, ganT - 0.05 + i * 0.08);
      } else {
        const t0 = yT + 0.1 + (i - 3) * 0.18, u = prog(t, t0, t0 + 0.45);
        if (t < t0) { r.root.visible = false; return; }
        if (u < 1) r.pose({ x: lerp(MH.x, bx, u), y: 0.9 * 4 * u * (1 - u) - 0.4 * (1 - prog(t, t0, t0 + 0.12)), z: lerp(MH.z, bz, u), face: Math.atan2(bx - MH.x, bz - MH.z), run: 1, phase: t * 3, eye: 'happy', t });
        else dance(r, bx, bz, t, i, t0 + 0.45);
      }
    } else if (t >= c[3] && t < c[5] && i < 3) {
      const span = 5.4, u = ((t * 1.4 + i * 1.9) % (2 * span)), dir = u < span ? 1 : -1, px = -2.7 + (u < span ? u : 2 * span - u);
      r.pose({ x: px, z: -2.4 + i * 0.12, face: dir * PI / 2, run: 1, phase: t * 3.2 + i, t, eye: 'round' });
    } else if (B && i < 3) {
      const px = -0.35 + 0.32 * (t - CITY2) + i * 0.48 - (i === 1 ? 0.1 : 0), stop = t > sinT - 0.2;
      r.pose({ x: px, z: 0.45 - i * 0.14, face: stop ? PI / 2 + 0.9 : PI / 2 - 0.35, run: stop ? 0 : 0.7, phase: (t - CITY2) * 1.6 + i * 0.3, tail: false, t, eye: stop ? 'happy' : 'round', y: hop(t, sinT - 0.2 + i * 0.1, 0.1) });
      if (i === 1) r.head.getWorldPosition(head.rat);
    } else if (F) dance(r, bx + (i > 2 ? 0 : 0.0), bz, t, i, c[10] + i * 0.1);
    else r.root.visible = false;
  });
  // ---- tapa de la alcantarilla ----
  const lidUp = t < c[1] ? win(t, yT, c[1] + 0.3, 0.12) : (t >= c[3] && t < c[5]) ? win(t, c[4] - 0.1, c[4] + 1.6, 0.12) : F ? 1 : 0;
  lid.position.set(MH.x + 0.55 * lidUp, 0.02 + 0.25 * Math.sin(PI * Math.min(lidUp, 1)) * (lidUp < 1 ? 1 : 0), MH.z + 0.2 * lidUp); lid.rotation.z = -0.25 * lidUp;
  // ---- cazadores en la calle ----
  if (t >= cazT - 0.55 && t < c[4] + 1.0) {
    [[h1, 0.35, -0.15, 3.6, 0], [h2, 1.7, -0.45, 4.4, 0.25]].forEach(([tn, ex, ez, sx, dl], j) => {
      const t0 = cazT - 0.55 + dl, t1 = cazT + 0.45 + dl, jump = c[4] + 0.1 + j * 0.3; let p;
      if (t < t1 + 0.05) p = { ...go(t, t0, t1, sx, ex, 0.72), z: ez, mood: 'happy' };
      else if (t < jump) p = { x: ex, z: ez, face: -0.35, squash: settle(t, t1) * breathe(t, j), look: toCam(head.gob), y: hop(t, t1 + 0.3, 0.1), ...moodAt(t, [[0, 'happy']]) };
      else { const u = prog(t, jump, jump + 0.5); p = { x: lerp(ex, MH.x, u), z: lerp(ez, MH.z, u), y: 0.5 * Math.sin(PI * Math.min(u * 1.4, 1)) - 1.9 * prog(t, jump + 0.3, jump + 0.6), face: 0.2, mood: 'happy', handL: V(lerp(ex, MH.x, u) - 0.25, 1.9, ez), handR: V(lerp(ex, MH.x, u) + 0.25, 1.9, ez), wL: 1, wR: 1 }; }
      if (j === 0 && t < jump) { p.handR = V(p.x + 0.3, 0.9, (p.z || 0) + 0.2); p.wR = 1; }
      if (j === 1 && t < jump) { p.handR = V(p.x + 0.25, 1.05, (p.z || 0) + 0.15); p.handL = V(p.x + 0.12, 1.2, (p.z || 0) + 0.1); p.wR = p.wL = 1; }
      P(tn, p, t, 3 + j); tn.head.getWorldPosition(head[j ? 'h2' : 'h1']);
    });
    dustA(t, cazT - 0.5, 3.6, -0.15, 1); dustB(t, cazT - 0.25, 4.4, -0.45, 1);
    h1.hand(1, tmp); cageA.position.set(tmp.x, tmp.y - 0.5, tmp.z); cageA.visible = t < c[4] + 0.6;
  }
  // ---- inspector en la calle (ratas sin cola) ----
  if (B && t < c[7]) {
    const ex = -0.85; let p;
    if (t < apaT) p = { ...go(t, CITY2, apaT - 0.1, -2.8, ex, 0.5), z: 0.0, mood: 'neutral' };
    else p = { x: ex, z: 0.0, face: 0.5, squash: settle(t, apaT - 0.1) * breathe(t), look: V(head.rat.x, 0.5, 0.6), crouch: 0.25, ...moodAt(t, [[0, 'neutral'], [apaT, 'sly'], [sinT, 'surprised']]), y: hop(t, sinT, 0.12) };
    p.handR = V(p.x + 0.42, 0.95, 0.42); p.wR = t < apaT ? 0.3 : 1;
    P(insp, p, t, 6); insp.head.getWorldPosition(head.insp);
    insp.hand(1, tmp); loupe.visible = true; loupe.position.set(tmp.x, tmp.y + 0.22, tmp.z); loupe.rotation.set(0, -0.3, -0.5 + 0.08 * Math.sin(t * 3));
  } else { hide(insp); loupe.visible = false; }
}

function poseSewer(t) {
  // gotitas del techo
  drips.forEach((m, i) => { const u = (t * 0.8 + i * 0.37) % 1; m.position.set(CX + [-3.2, 1.9, 3.6][i], -0.5 - 1.75 * u * u, 0.6); m.visible = u < 0.98; });
  lanterns.forEach((l, i) => { l.scale.setScalar(1 + 0.05 * Math.sin(t * 9 + i * 2)); });
  // ---- ratas que inundan la cloaca (f3) y que no se terminan (f5) ----
  const f3 = t >= c[2] - 0.2 && t < BATH0 + 0.1, f5 = t >= c[4] + 0.4 && t < c[5], fin = inFin(t);
  wr.forEach((r, i) => {
    if (fin) { const x = -3.4 + i * 0.85, z = -0.3 + (i % 2) * 0.25; dance(r, CX + x, z, t, i, c[10] + 0.1 + i * 0.07, WK); return; }
    if (!(f3 || f5)) { r.root.visible = false; return; }
    const per = t >= termT ? 1.6 : 2.4, t0 = f3 ? c[2] - 0.2 + i * 0.2 : c[4] + 0.4 + ((i * per / wr.length) % per), u = f3 ? t - t0 : ((t - t0) % per + per) % per;
    if (f3 && u < 0) { r.root.visible = false; return; }
    const swim = i % 3 === 2, z = swim ? 0.55 + 0.12 * (i % 2) : -0.05 + 0.06 * (i % 3);
    if (u < 0.35) { const v = u / 0.35; r.pose({ x: PIPE.x - 0.3 * v, y: lerp(PIPE.y - 0.25, swim ? WK - 0.2 : WK, v) + 0.35 * 4 * v * (1 - v), z: lerp(PIPE.z + 0.25, z, v), face: -0.6, run: 1, phase: t * 3, t, eye: 'happy' }); return; }
    const sp = swim ? 1.1 : (f5 ? 2.6 : 2.0) + 0.3 * (i % 2), x = PIPE.x - 0.3 - sp * (u - 0.35);
    if (x < -5.5) { r.root.visible = false; return; }
    r.pose({ x, y: swim ? WK - 0.2 + 0.03 * Math.sin(t * 6 + i) : WK, z, face: -PI / 2 + 0.35, run: swim ? 0.5 : 1, phase: (u * sp) / 0.38, t, eye: i % 2 ? 'happy' : 'round' });
    if (swim) splashP(t, Math.floor(t * 2) / 2, x + 0.15, z, 1, WK - 0.2);
  });
  // ---- cazadores en la cloaca (f5) ----
  if (t >= c[4] + 0.6 && t < c[5]) {
    [[h1, -1.1, -0.42, c[4] + 0.6], [h2, 0.3, -0.45, c[4] + 0.9]].forEach(([tn, ex, ez, tl], j) => {
      const land = prog(t, tl, tl + 0.25), walkT = tl + 0.3; let p;
      if (t < walkT + 0.55) p = { ...go(t, walkT, walkT + 0.55, MH.x, ex, 0.5), z: ez };
      else p = { x: ex, z: ez, face: j ? 0.55 : -0.25, look: j ? V(2.4, WK + 0.6, 0.4) : V(-1.8, WK + 0.6, 1.5), squash: settle(t, walkT + 0.55) * breathe(t, j),
        ...moodAt(t, [[0, j ? 'effort' : 'happy'], [veinT, 'happy'], [pero5T + 0.3, 'worried'], [termT, 'surprised']]), y: hop(t, veinT + j * 0.15, 0.12) };
      p.y = (p.y || 0) + WK + (1 - land) * 1.2; if (t < tl) return;
      if (j === 0 && t >= walkT + 0.55) { const reach = Math.max(0, Math.sin(t * 4)); p.handL = V(ex - 0.45, WK + 0.55 + 0.2 * (1 - reach), -0.35); p.wL = 0.9; p.handR = V(ex + 0.1, WK + 1.0, -0.15); p.wR = 0.3; if (t > termT) { p.handL = V(ex - 0.24, WK + 1.55, ez + 0.18); p.handR = V(ex + 0.24, WK + 1.55, ez + 0.18); p.wL = p.wR = 1; p.look = V(ex, WK + 1.4, 3); } }
      if (j === 1) { const g = V(p.x + 0.22, p.y + 0.95, ez + 0.2); p.handR = g; p.handL = V(g.x + 0.2, g.y + 0.05, g.z); p.wR = p.wL = 1; if (t > termT) p.look = V(p.x, WK + 1.4, 3); }
      P(tn, p, t, 3 + j); tn.head.getWorldPosition(head[j ? 'h2' : 'h1']);
    });
    dustC(t, c[4] + 0.85, MH.x, -0.4, -1, WK + 0.08); dustD(t, c[4] + 1.15, MH.x, -0.45, 1, WK + 0.08);
    cageA.visible = true; cageA.position.set(CX - 1.75, WK, -0.32); cageA.rotation.set(0, 0, 0); cageB.visible = true;
  } else if (!(t >= cazT - 0.55 && t < c[4] + 1.0)) { cageA.visible = t >= c[7] && t < c[8]; cageB.visible = cageA.visible; cageA.position.set(CX - 1.75, WK, -0.32); }
  // la red de h2
  if (t >= cazT - 0.55 && t < c[5]) {
    net.visible = true; h2.hand(1, tmp);
    net.position.copy(tmp);
    if (t < c[4] + 0.95) net.rotation.set(0, 0.5, 1.1);
    else net.rotation.set(0, -0.5, -0.75 + 0.45 * Math.sin(t * 4.5));
  } else net.visible = false;
  // ratas atrapadas en las jaulas
  cr.forEach((r, i) => {
    const cage = i < 3 ? cageA : cageB, t0 = veinT - 0.7 + i * 0.22, on = cage.visible && ((t >= t0 && t < c[5]) || (t >= c[7] && t < c[8]));
    if (!on) { r.root.visible = false; return; }
    const s = t >= c[7] ? 1 : back(lin(t, t0, t0 + 0.25));
    r.pose({ x: cage.position.x - 0.16 + (i % 3) * 0.16, y: cage.position.y + 0.05 + 0.03 * Math.abs(Math.sin(t * 8 + i)), z: cage.position.z + 0.04 * ((i % 2) * 2 - 1), face: -0.3 + 0.5 * Math.sin(t * 2 + i), t, eye: i % 2 ? 'sly' : 'round', squash: Math.max(s, 0.5), rear: i === 1 ? 0.5 + 0.3 * Math.sin(t * 3) : 0, wave: 1 });
    r.root.scale.multiplyScalar(Math.min(1, s));
  });
  // ---- f8: el tijeretazo ----
  if (t >= c[7] && t < c[8]) {
    const ex = CX + 0.0, ez = -0.5;
    const p = { x: ex, y: WK, z: ez, face: 0.15, squash: breathe(t), look: t < suelT ? V(-0.25, WK + 0.85, 0.3) : t < masT ? V(1.2, WK + 0.4, 0.6) : V(ex, WK + 1.4, 3),
      ...moodAt(t, [[0, 'sly'], [SNIP, 'happy'], [suelT, 'neutral'], [sigT + 0.2, 'surprised'], [masT, 'sly']]), y: WK + hop(t, SNIP, 0.06) + hop(t, masT + 0.1, 0.12) };
    if (t < suelT + 0.1) { p.handL = V(ex - 0.42, WK + 0.86, -0.1); p.wL = 1; }
    if (t < suelT + 0.3) { p.handR = V(ex + 0.3, WK + 0.8, 0.0); p.wR = 1; }
    if (t >= masT) { p.handL = V(ex - 0.06, WK + 1.0, ez + 0.34 + 0.03 * Math.sin(t * 14)); p.handR = V(ex + 0.06, WK + 1.0, ez + 0.34 - 0.03 * Math.sin(t * 14)); p.wL = p.wR = prog(t, masT, masT + 0.2); }
    P(h1, p, t, 3); h1.head.getWorldPosition(head.h1); hide(h2);
    // la rata agarrada del lomo
    const cutDone = t >= SNIP;
    let rp;
    if (t < suelT) rp = { x: ex - 0.42, y: WK + 0.44 + 0.02 * Math.sin(t * 7), z: -0.1, face: -PI / 2 + 0.45, kick: 1, phase: t * 2.2, t, eye: cutDone ? 'happy' : 'round', tail: !cutDone, wag: 2.5 };
    else if (t < sigT - 0.1) { const u = prog(t, suelT, suelT + 0.25); rp = { x: lerp(ex - 0.42, ex - 0.35, u) + 1.5 * prog(t, suelT + 0.3, sigT - 0.1), y: lerp(WK + 0.44, WK, u * u), z: lerp(-0.1, -0.32, prog(t, suelT + 0.25, sigT - 0.1)), face: t < suelT + 0.3 ? -0.3 : PI / 2 - 0.3, run: t < suelT + 0.3 ? 0 : 1, phase: t * 3.4, t, eye: 'happy', tail: false, squash: settle(t, suelT + 0.25) }; }
    else rp = { x: ex + 1.15, y: WK + hop(t, criT - 0.1, 0.1), z: -0.32, face: -0.25 + 0.15 * Math.sin(t * 2), rear: 0.3 * win(t, criT, END, 0.2), wave: 1, t, eye: 'happy', tail: false, squash: settle(t, sigT - 0.1) * breathe(t * 3) };
    held.pose(rp); held.head.getWorldPosition(head.held);
    dustA(t, suelT + 0.3, ex - 0.35, -0.32, -1, WK + 0.06);
    // las tijeras
    scis.visible = t < suelT + 0.3;
    if (scis.visible) {
      const cut = V(ex - 0.15, WK + 0.6, -0.05), piv = V(ex + 0.18, WK + 0.74, 0.04);
      scis.position.copy(piv); scis.rotation.set(0, 0, Math.atan2(cut.y - piv.y, cut.x - piv.x));
      const snapK = prog(t, SNIP - 0.08, SNIP), op = t < SNIP ? 0.42 + 0.12 * Math.sin(t * 9) - 0.42 * snapK : 0.2 * prog(t, SNIP + 0.1, SNIP + 0.4);
      scis.open(Math.max(op, 0)); h1.hand(1, tmp);
    }
    // la cola que cae a la canasta
    loose.visible = t >= SNIP;
    if (loose.visible) { const u = prog(t, SNIP, SNIP + 0.45); loose.position.set(lerp(ex - 0.15, CX - 0.95, u), lerp(WK + 0.6, WK + 0.3, u) + 0.35 * 4 * u * (1 - u), lerp(-0.1, 0.05, u)); loose.rotation.set(2.5 * u, 0.4, 0.9 * u + 0.6); }
    basket.visible = true;
    // las crías
    babies.forEach((b, i) => {
      const t0 = criT - 0.35 + i * 0.13, s = back(lin(t, t0, t0 + 0.28));
      if (t < t0) { b.root.visible = false; return; }
      const [dx, dz] = [[-0.42, 0.12], [0.4, 0.15], [0.62, -0.18], [-0.25, -0.34]][i];
      b.pose({ x: ex + 1.15 + dx, y: WK + hop(t, t0, 0.25) + 0.04 * Math.abs(Math.sin(t * 9 + i)), z: -0.32 + dz, face: -0.4 * Math.sign(dx) + 0.3 * Math.sin(t * 3 + i), t, eye: 'happy', tail: true, wag: t > masT ? 2.6 : 1, squash: Math.max(0.5, s) * breathe(t * 3, i) });
      b.root.scale.multiplyScalar(Math.max(s, 0.001));
    });
  } else { scis.visible = false; loose.visible = false; ratHide(held, ...babies); basket.visible = t >= c[7] && t < c[8]; if (!(t >= cazT - 0.55 && t < c[5])) hide(h1, h2); }
}

function poseBath(t) {
  const on = t >= BATH0 - 0.1 && t < c[3] + 0.1;
  chain.rotation.z = 0.12 * Math.sin(t * 2.5);
  const lidO = back(lin(t, inoT - 0.15, inoT + 0.15));
  lidT.rotation.x = -1.7 * lidO; TOI.y = 0;
  const bx = BX - 0.3, bz = -0.55;
  const p = { x: bx, z: bz, face: t < inoT ? -0.35 : 0.12, squash: breathe(t) * settle(t, inoT + 0.5, 0.2), look: t < inoT ? V(BX - 0.8, 1.75, -1.6) : V(TOI.x + 0.3, 1.0, 1.4),
    ...moodAt(t, [[0, 'happy'], [inoT + 0.1, 'surprised'], [casT + 0.2, 'worried']]), y: hop(t, inoT + 0.1, 0.3, 0.45) };
  if (t < inoT + 0.1) { p.handR = V(bx - 0.02 + 0.05 * Math.sin(t * 22), 1.25, bz + 0.32); p.wR = 1; }
  else { p.handL = V(bx - 0.3, 1.85, bz + 0.1); p.handR = V(bx + 0.3, 1.85, bz + 0.1); p.wL = p.wR = prog(t, inoT + 0.1, inoT + 0.3); }
  P(bm, p, t, 7); bm.head.getWorldPosition(head.bm);
  bm.hand(1, tmp); brush.position.copy(tmp); brush.rotation.set(0, 0, t < inoT + 0.1 ? 1.3 : 0.3 + 3 * prog(t, inoT + 0.1, inoT + 0.6)); if (t > inoT + 0.1) brush.position.y = Math.max(0.02, tmp.y - 2.5 * prog(t, inoT + 0.1, inoT + 0.6));
  foamB.forEach((m, i) => { m.visible = on && t < inoT + 0.1; m.position.set(head.bm.x + 0.05 * Math.sin(t * 9 + i * 2), head.bm.y - 0.16 + 0.05 * i, head.bm.z + 0.3); });
  head.toi.set(TOI.x, 0.6, TOI.z);
  br.forEach((r, i) => {
    const t0 = [inoT - 0.05, inoT + 0.35, casT - 0.05][i];
    if (!on || t < t0) { r.root.visible = false; return; }
    if (i === 0) r.pose({ x: TOI.x - 0.02, y: 0.2 + 0.2 * back(lin(t, t0, t0 + 0.3)), z: TOI.z + 0.03, face: -0.25, rear: 0.85, wave: 1, t, eye: 'happy' });
    else if (i === 1) { const u = prog(t, t0, t0 + 0.5); r.pose({ x: lerp(TOI.x, TOI.x + 0.55, u), y: 0.42 * (1 - u) + 0.45 * 4 * u * (1 - u), z: lerp(TOI.z, TOI.z + 0.6, u), face: 0.6, run: 1, phase: t * 3, t, eye: 'happy', squash: settle(t, t0 + 0.5) }); }
    else r.pose({ x: TOI.x + 0.12, y: 0.25 + 0.12 * back(lin(t, t0, t0 + 0.3)), z: TOI.z - 0.05, face: 0.3, t, eye: 'sly', rear: 0.6 });
  });
}

function poseOffice(t) {
  fan.rotation.y = t * 5;
  const A = t >= c[5] - 0.1 && t < CITY2 + 0.1, B = t >= c[9] - 0.1 && t < c[10] + 0.1;
  // montaña de colas: crece en la frase 7 y queda en la 10
  const n = t < c[6] - 0.3 ? 2 + 6 * prog(t, entT, c[6] - 0.3) : t < c[9] ? 8 + 82 * prog(t, c[6] - 0.2, pero7T - 0.1) ** 0.8 : 90;
  pileTails.forEach((m, i) => { const s = A || B ? back(Math.min(1, Math.max(0, n - i))) : 0; S(m, s); });
  head.pile.set(PILE.x, 0.2 + 1.55 * (1 - Math.sqrt(1 - Math.min(n, 89) / 90)), PILE.z);
  flyTails.forEach((m, i) => {
    const per = 0.75, u = ((t - c[6] + i * per / 7) % per) / per, on = A && t > c[6] - 0.1 && t < pero7T - 0.15;
    m.visible = on; if (!on) return;
    m.position.set(lerp(OX - 2.2, PILE.x + 0.1 * Math.sin(i * 3), u), lerp(1.3, head.pile.y + 0.1, u) + 1.4 * 4 * u * (1 - u), lerp(0.6, PILE.z + 0.1, u)); m.rotation.set(t * 6 + i, t * 3, t * 5 + i);
  });
  signW.visible = true;
  S(cancel, B ? back(lin(t, cancT, cancT + 0.22)) : 0);
  // el empleado
  const cx = OX + 0.05, cz = -1.3;
  if (A || B) {
    let p = { x: cx, z: cz, face: -0.15, look: V(cx, 1.45, 4), squash: breathe(t, 1), mood: 'neutral' };
    if (A) {
      Object.assign(p, moodAt(t, [[0, 'neutral'], [premT, 'happy'], [pruT, 'sly'], [cola6T, 'happy'], [c[6] + 0.3, 'surprised'], [montT + 0.1, 'worried']]));
      if (t < pruT) { p.handL = talk(t, cx, cz, -1); p.wL = 0.6; p.handR = V(cx + 0.3, 1.32, cz + 0.2); p.wR = win(t, premT, centT + 0.6, 0.2); p.look = t < premT ? V(cx, 1.45, 4) : V(OX, 2.45, -1); if (t > centT + 0.6) p.look = toCam(head.h3); }
      else if (t < c[6]) { const stmp = win(t, cola6T - 0.08, cola6T + 0.14, 0.06); p.handR = V(cx + 0.12, 0.98 + 0.18 * (1 - stmp), cz + 0.5); p.wR = 1; p.look = V(OX - 0.3, 0.85, -0.45); }
      else { p.look = head.pile.clone().setZ(1.2); p.face = 0.4; p.handL = V(cx - 0.22, 1.55, cz + 0.2); p.handR = V(cx + 0.22, 1.55, cz + 0.2); p.wL = p.wR = prog(t, montT, montT + 0.25); p.y = hop(t, c[6] + 0.3, 0.14) + hop(t, montT + 0.05, 0.14); }
    } else {
      Object.assign(p, moodAt(t, [[0, 'angry'], [cancT + 0.25, 'sly'], [rat10T, 'surprised'], [pest10T, 'worried']]));
      const stmp = win(t, cancT - 0.1, cancT + 0.14, 0.06); p.handR = V(cx + 0.12, 0.98 + 0.25 * (1 - stmp), cz + 0.5); p.wR = win(t, c[9], rat10T, 0.2);
      if (t >= rat10T) { p.handL = V(cx - 0.24, 1.55, cz + 0.18); p.handR = V(cx + 0.24, 1.55, cz + 0.18); p.wL = p.wR = prog(t, rat10T, rat10T + 0.2); p.y = hop(t, rat10T + 0.05, 0.16); p.look = V(cx + 0.4, 0.9, 1.5); }
      if (t >= pest10T) p.look = V(cx, 1.45, 4);
    }
    P(clerk, p, t, 8); clerk.head.getWorldPosition(head.clerk);
    stampO.visible = true; clerk.hand(1, tmp); if (p.wR > 0.5 && (A ? t >= pruT && t < c[6] : t < rat10T)) stampO.position.set(tmp.x, tmp.y - 0.2, tmp.z); else stampO.position.set(OX + 0.4, 0.84, -0.6);
    if (B || (A && t > c[6])) sweatAt(t > montT + 0.2 || (B && t > rat10T), head.clerk, t);
  } else hide(clerk);
  // el cazador que trae la cola
  if (A) {
    const ex = OX - 0.98, ez = -0.12; let p;
    if (t < c[5] + 0.9) p = { ...go(t, c[5] - 0.1, c[5] + 0.9, OX - 2.6, ex, 0.5), z: ez };
    else p = { x: ex, z: ez, face: 0.55, squash: settle(t, c[5] + 0.9) * breathe(t, 3), look: t < pruT ? toCam(head.clerk) : t < cola6T + 0.4 ? V(OX - 0.25, 0.9, -0.4) : V(ex, 1.45, 4),
      ...moodAt(t, [[0, 'happy'], [pruT, 'sly'], [cola6T + 0.1, 'happy'], [c[6] + 0.3, 'happy']]), y: hop(t, cola6T + 0.15, 0.14) };
    const give = win(t, pruT - 0.1, cola6T + 0.1, 0.2), lift = prog(t, pruT - 0.1, pruT + 0.2);
    if (give > 0.01) { p.handR = t < entT ? V(ex + 0.3, 1.25 + 0.25 * lift, ez + 0.28) : V(lerp(ex + 0.3, OX - 0.55, prog(t, entT, entT + 0.35)), lerp(1.5, 0.92, prog(t, entT, entT + 0.35)), lerp(ez + 0.28, -0.4, prog(t, entT, entT + 0.35))); p.wR = give; }
    if (t > cola6T + 0.2) { p.handL = V(ex - 0.05, 1.25 + 0.06 * Math.sin(t * 8), ez + 0.35); p.wL = 1; }
    P(h3, p, t, 5); h3.head.getWorldPosition(head.h3);
    handTail.visible = t >= pruT - 0.15 && t < cola6T + 0.05;
    if (handTail.visible) { h3.hand(1, tmp); handTail.position.set(tmp.x, tmp.y, tmp.z + 0.02); handTail.rotation.set(0.2 * Math.sin(t * 6), -0.3, 1.6 + 0.25 * Math.sin(t * 7)); handTail.scale.setScalar(back(lin(t, pruT - 0.15, pruT + 0.1))); }
    deskTail.visible = t >= cola6T + 0.05 && t < c[6] + 0.2; deskTail.position.set(OX - 0.5, 0.86, -0.5); deskTail.rotation.set(PI / 2, 0, 0.4);
    // la moneda que le dan
    payCoin.visible = t >= cola6T + 0.05;
    if (payCoin.visible) { const u = prog(t, cola6T + 0.05, cola6T + 0.45); h3.hand(0, tmp2); payCoin.position.set(lerp(OX - 0.42, tmp2.x, u), lerp(1.05, tmp2.y + 0.05, u) + 0.4 * 4 * u * (1 - u), lerp(-0.7, tmp2.z + 0.04, u)); payCoin.rotation.set(PI / 2, 0, t * 8); }
  } else { hide(h3); handTail.visible = deskTail.visible = payCoin.visible = false; }
  // ratas por la oficina (frase 10)
  orr.forEach((r, i) => {
    const t0 = rat10T - 0.6 + i * 0.18;
    if (!B || t < t0) { r.root.visible = false; return; }
    if (i < 2) { const span = 1.1, u = ((t - t0) * 0.9 + i * 0.5) % (2 * span), dir = u < span ? 1 : -1; r.pose({ x: OX - 0.55 + (u < span ? u : 2 * span - u), y: 0.84, z: -0.62 + i * 0.12, face: dir * PI / 2 + 0.3, run: 1, phase: t * 3.2, t, eye: 'happy' }); }
    else if (i === 2) { const span = 2.6, u = ((t - t0) * 1.6) % (2 * span), dir = u < span ? 1 : -1; r.pose({ x: OX - 1.3 + (u < span ? u : 2 * span - u), z: 0.35, face: dir * PI / 2 - 0.3, run: 1, phase: t * 3.6, t, eye: 'happy' }); }
    else dance(r, PILE.x, PILE.z + 0.15, t, i, t0, 1.45);
  });
}

function poseFarm(t) {
  palms.forEach((p, i) => { p.rotation.z = 0.06 * Math.sin(t * 1.4 + i); p.rotation.x = 0.04 * Math.sin(t * 1.1 + i * 2); });
  const on = t >= c[8] - 0.1 && t < c[9] + 0.1;
  // el granjero que alimenta a las ratas
  const fx = GX + 2.15, fz = -0.15;
  const throwK = Math.max(0, Math.sin(t * 4.5));
  const p = { x: fx, z: fz, face: -0.5, squash: breathe(t, 2), look: t < insT + 0.3 ? V(GX + 1.6, 0.3, 0.5) : t < cobT ? toCam(head.insp2) : V(fx, 1.45, 4),
    ...moodAt(t, [[0, 'happy'], [insT + 0.3, 'surprised'], [granT + 0.5, 'sly'], [cobT, 'happy']]), y: hop(t, insT + 0.3, 0.12),
    handR: V(fx - 0.35 - 0.15 * throwK, 1.0 + 0.15 * throwK, fz + 0.3), wR: t < insT + 0.3 ? 1 : 0, handL: V(fx - 0.15, 0.95, fz + 0.3), wL: 0.8 };
  if (t >= cobT) { p.handL = V(fx - 0.06, 1.0, fz + 0.34 + 0.03 * Math.sin(t * 14)); p.handR = V(fx + 0.06, 1.0, fz + 0.34 - 0.03 * Math.sin(t * 14)); p.wL = p.wR = 1; }
  P(farmer, p, t, 9); farmer.head.getWorldPosition(head.farmer);
  grains.forEach((m, i) => { const u = (t * 1.6 + i / 8) % 1; m.visible = on && t < insT + 0.4; m.position.set(fx - 0.45 - 0.5 * u - 0.05 * (i % 3), 1.0 - 0.95 * u * u, fz + 0.35 + 0.1 * ((i % 4) - 1.5)); });
  // el inspector que descubre la granja
  const ix = GX - 0.25, iz = 0.1; let q;
  if (t < insT) q = { ...go(t, c[8], insT - 0.05, GX - 2.6, ix, 0.5), z: iz, mood: 'neutral' };
  else q = { x: ix, z: iz, face: 0.6, squash: settle(t, insT - 0.05) * breathe(t, 4), look: t < cobT ? V(GX + 0.8, 0.6, -0.2) : toCam(head.farmer),
    ...moodAt(t, [[0, 'sly'], [granT, 'surprised'], [cobT, 'angry']]), y: hop(t, granT, 0.2) };
  q.handR = V(q.x + 0.4, 1.15, iz + 0.3); q.wR = t < insT ? 0.3 : 1;
  if (t >= cobT) { q.handL = V(ix - 0.05, 1.75, iz + 0.15); q.wL = prog(t, cobT, cobT + 0.2); }
  P(insp2, q, t, 10); insp2.head.getWorldPosition(head.insp2);
  insp2.hand(1, tmp); loupe2.position.set(tmp.x, tmp.y + 0.22, tmp.z); loupe2.rotation.set(0, -0.4, -0.4 + 0.1 * Math.sin(t * 3));
  // ratas en las jaulas y sueltas
  fr.forEach((r, i) => { const cg = farmCages[i < 3 ? 0 : 1]; r.pose({ x: cg.position.x - 0.17 + (i % 3) * 0.17, y: cg.position.y + 0.05 + 0.03 * Math.abs(Math.sin(t * 8 + i)), z: cg.position.z + 0.03 * ((i % 2) * 2 - 1), face: -0.3 + 0.4 * Math.sin(t * 2 + i), t, eye: i % 2 ? 'happy' : 'round', rear: i === 4 ? 0.6 + 0.2 * Math.sin(t * 4) : 0, wave: 1 }); });
  fl.forEach((r, i) => {
    const bx = [GX + 1.3, GX + 0.75, GX + 1.65, GX + 1.0][i], bz = [0.45, 0.6, 0.75, 0.9][i];
    r.pose({ x: bx + 0.08 * Math.sin(t * 2 + i), z: bz, face: -0.4 + 0.3 * Math.sin(t * 1.5 + i), t, nod: t < insT + 0.4 ? 0.25 * Math.max(0, Math.sin(t * 10 + i)) : 0, eye: t < insT + 0.4 ? 'happy' : 'round', y: hop(t, granT + i * 0.08, 0.12), squash: breathe(t * 3, i) });
  });
}

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [0.1, 2.3, 9.6], look: [0.1, 1.5, -2] },
  { t: hanT - 0.15, pos: [-0.6, 1.55, 3.7], look: [-0.6, 1.4, 0.1] },
  { t: guerT + 0.35, pos: [0.8, 0.85, 3.7], look: [0.8, 0.45, 0.4] },
  { t: yT - 0.05, pos: [0.4, 1.3, 5.6], look: [0.4, 0.85, -0.2] },
  { t: c[1], pos: [2.4, 2.4, 3.4], look: [2.4, 2.5, -3.4] },
  { t: vietT - 0.15, pos: [-0.6, 1.7, 5.6], look: [-0.6, 1.4, -3] },
  { t: cloT - 0.1, pos: [-0.2, -0.7, 7.6], look: [-0.2, -1.1, -0.5] },
  { t: barT - 0.1, pos: [0, 1.0, 10.8], look: [0, 0.0, -1] , glide: true },
  { t: c[2], pos: [0.9, WK + 0.95, 4.6], look: [0.9, WK + 0.55, -0.5] },
  { t: llenT + 0.05, pos: [2.2, WK + 0.85, 2.7], look: [2.4, WK + 0.55, -0.6] },
  { t: BATH0, pos: [BX + 0.1, 1.45, 4.6], look: [BX + 0.1, 1.15, -0.6], cut: true },
  { t: inoT + 0.05, pos: [BX + 0.55, 0.95, 2.4], look: [BX + 0.55, 0.65, -0.8] },
  { t: casT + 0.1, pos: [BX - 0.05, 1.45, 3.1], look: [BX + 0.1, 1.1, -0.6] },
  { t: c[3], pos: [-1.6, 2.0, 7.2], look: [-1.6, 1.6, -2] , cut: true },
  { t: pesT - 0.05, pos: [-3.7, 1.75, 0.9], look: [-3.8, 1.7, -3.6] },
  { t: asi4T, pos: [-0.5, 1.5, 3.6], look: [-0.5, 1.4, 0.1] },
  { t: cazT - 0.25, pos: [0.9, 1.5, 6.0], look: [0.9, 1.05, -0.3] },
  { t: c[4] + 0.05, pos: [1.0, 1.9, 5.0], look: [1.0, 0.75, -0.5] },
  { t: junT + 0.35, pos: [-0.3, WK + 1.05, 5.6], look: [-0.3, WK + 0.7, -0.4], glide: true },
  { t: veinT - 0.05, pos: [-1.75, WK + 0.75, 2.8], look: [-1.85, WK + 0.4, -0.4] },
  { t: diaT + 0.2, pos: [-0.4, WK + 1.0, 4.4], look: [-0.4, WK + 0.8, -0.4] },
  { t: pero5T, pos: [1.9, WK + 0.9, 3.4], look: [1.9, WK + 0.6, -0.4] },
  { t: termT - 0.05, pos: [-0.4, WK + 1.25, 4.7], look: [-0.4, WK + 1.1, -0.4] },
  { t: c[5], pos: [OX + 0.1, 1.85, 6.2], look: [OX + 0.1, 1.45, -1], cut: true },
  { t: premT - 0.1, pos: [OX, 2.35, 2.2], look: [OX, 2.4, -2.1] },
  { t: centT + 0.5, pos: [OX - 0.35, 1.45, 4.0], look: [OX - 0.35, 1.15, -0.6] },
  { t: pruT - 0.1, pos: [OX - 0.7, 1.4, 3.1], look: [OX - 0.7, 1.25, -0.2] },
  { t: entT, pos: [OX - 0.3, 1.25, 2.9], look: [OX - 0.3, 0.95, -0.5] },
  { t: c[6], pos: [OX + 0.6, 1.8, 5.6], look: [OX + 0.6, 1.3, -0.7] },
  { t: montT - 0.1, pos: [OX + 0.75, 2.0, 3.9], look: [OX + 0.75, 1.55, -0.8] },
  { t: CITY2, pos: [0.65, 0.6, 3.5], look: [0.65, 0.3, 0.1], cut: true },
  { t: apaT - 0.05, pos: [-0.15, 1.15, 3.7], look: [-0.1, 0.75, 0.1] },
  { t: sinT - 0.1, pos: [0.95, 0.5, 2.2], look: [0.95, 0.3, 0.3] },
  { t: c[7], pos: [-0.1, WK + 1.0, 3.3], look: [-0.1, WK + 0.9, -0.3] },
  { t: cortT - 0.1, pos: [-0.1, WK + 0.85, 2.0], look: [-0.1, WK + 0.72, -0.2] },
  { t: suelT + 0.05, pos: [0.4, WK + 0.75, 3.5], look: [0.5, WK + 0.45, -0.3] },
  { t: sigT - 0.05, pos: [1.2, WK + 0.55, 2.4], look: [1.2, WK + 0.3, -0.3] },
  { t: masT - 0.1, pos: [0.0, WK + 1.25, 2.5], look: [0.0, WK + 1.2, -0.4] },
  { t: c[8], pos: [GX + 0.3, 2.1, 8.0], look: [GX + 0.3, 1.2, -1.5], cut: true },
  { t: afuT + 0.5, pos: [GX - 0.6, 1.5, 4.6], look: [GX - 0.5, 1.1, -0.3], glide: true },
  { t: insT, pos: [GX + 0.2, 1.3, 3.6], look: [GX + 0.35, 1.0, -0.4] },
  { t: granT - 0.05, pos: [GX + 0.95, 0.95, 2.6], look: [GX + 0.95, 0.65, -0.6] },
  { t: cobT - 0.15, pos: [GX + 1.8, 1.45, 3.0], look: [GX + 1.8, 1.25, -0.2] },
  { t: c[9], pos: [OX + 0.2, 1.8, 5.2], look: [OX + 0.2, 1.6, -1], cut: true },
  { t: cancT - 0.1, pos: [OX, 2.3, 2.3], look: [OX, 2.4, -2.1] },
  { t: rat10T - 0.1, pos: [OX + 0.35, 1.45, 3.7], look: [OX + 0.35, 1.05, -0.5] },
  { t: pest10T - 0.1, pos: [OX + 0.05, 1.6, 2.5], look: [OX + 0.05, 1.5, -0.9] },
  { t: c[10], pos: [0, 0.6, 11.0], look: [0, -0.1, -1], cut: true },
  { t: ejT + 0.2, pos: [0.2, 0.7, 4.8], look: [0.2, 0.55, -0.2] },
  { t: revT - 0.2, pos: [-0.65, 1.55, 3.3], look: [-0.65, 1.4, 0.1] },
  { t: efT - 0.05, pos: [0, 0.9, 12.5], look: [0, 0.0, -1] },
]);

// ---------- carteles ----------
tag({ text: 'Hanói, 1902', big: true, off: BIG, from: 0.15, to: guerT - 0.05 });
tag({ text: '¡Guerra a las ratas!', big: true, off: BIG, from: guerT, to: yT });
tag({ text: '¡Ganaron las ratas!', big: true, off: BIG, from: ganT - 0.1, to: c[1] });
tag({ text: 'Indochina francesa', at: () => tmp3.set(CX + 2.6, 2.6, -3.5), off: [-150, 260], from: franT, to: vietT - 0.15 });
tag({ text: 'Cloacas nuevas', big: true, off: BIG, from: cloT, to: c[2] });
tag({ text: 'Barrio francés', at: () => tmp3.set(CX + 2.5, 3.2, -3.7), off: [-120, -200], from: barT, to: c[2] });
tag({ text: '¡Ratas!', big: true, off: BIG, from: llenT, to: BATH0 });
tag({ text: '¡Por el inodoro!', big: true, off: BIG, from: inoT, to: c[3] });
tag({ text: 'Peste bubónica', big: true, off: BIG, from: pesT, to: asi4T });
tag({ text: 'Cazadores de ratas', at: above(head.h1), off: [160, -320], from: cazT + 0.2, to: c[4] + 0.1 });
tag({ text: '+20.000', big: true, off: [540, 330], from: veinT, to: pero5T });
tag({ text: 'en un solo día', big: true, off: [540, 430], from: diaT - 0.1, to: pero5T });
tag({ text: '¡No se terminan!', big: true, off: BIG, from: termT, to: c[5] });
tag({ text: '¡Un premio!', big: true, off: BIG, from: premT, to: centT - 0.05 });
tag({ text: '1 centavo por rata', big: true, off: BIG, from: centT, to: pruT - 0.1 });
tag({ text: 'Prueba: la cola', big: true, off: BIG, from: pruT + 0.1, to: c[6] });
tag({ text: '¡Montañas de colas!', big: true, off: BIG, from: montT - 0.3, to: CITY2 });
tag({ text: 'Inspector', at: above(head.insp), off: [-120, -300], from: CITY2 + 0.5, to: apaT + 0.3 });
tag({ text: 'Ratas sin cola', big: true, off: BIG, from: sinT - 0.2, to: c[7] });
tag({ text: '¡TIJERETAZO!', big: true, off: BIG, from: SNIP - 0.05, to: suelT });
tag({ text: '¡Vivas!', big: true, off: BIG, from: suelT + 0.2, to: sigT - 0.1 });
tag({ text: 'Más crías...', big: true, off: [540, 330], from: criT - 0.2, to: c[8] });
tag({ text: '= más colas', big: true, off: [540, 430], from: masT, to: c[8] });
tag({ text: 'Las afueras', big: true, off: BIG, from: c[8] + 0.2, to: insT });
tag({ text: 'Granjas de ratas', big: true, off: BIG, from: granT, to: cobT - 0.05 });
tag({ text: '¡Para cobrar!', big: true, off: BIG, from: cobT, to: c[9] });
tag({ text: 'Premio cancelado', big: true, off: BIG, from: cancT + 0.1, to: rat10T - 0.1 });
tag({ text: 'Y la peste, igual', big: true, off: [540, 1300], from: pest10T, to: c[10] });
tag({ text: 'Un premio al revés', big: true, off: BIG, from: ejT, to: efT - 0.05 });
tag({ text: 'El efecto rata', big: true, off: BIG, from: efT, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
sfx(guerT, 'thud', 0.6);
sfx(ganT - 0.1, 'riser_to', 1); sfx(ganT - 0.1, 'boom', 0.45);
sfx(yT + 0.1, 'clang', 0.5);
sfx(llenT, 'splash', 0.55);
sfx(inoT - 0.05, 'clang', 0.5);
sfx(c[4] + 0.15, 'clang', 0.5); sfx(c[4] + 0.85, 'thud', 0.6);
sfx(veinT, 'riser_to', 1); sfx(veinT, 'boom', 0.45);
sfx(cola6T, 'thud', 0.6); sfx(cola6T + 0.4, 'tap', 0.7);
sfx(montT, 'riser_to', 1); sfx(montT, 'boom', 0.4);
sfx(SNIP, 'tap', 0.9);
sfx(suelT + 0.25, 'thud', 0.4);
sfx(granT, 'riser_to', 1); sfx(granT, 'boom', 0.45);
sfx(cancT + 0.05, 'thud', 0.8);
sfx(efT, 'riser_to', 1); sfx(efT, 'boom', 0.5);

// ---------- cuadro ----------
k.follow(t => t < BATH0 ? head.gob : t < c[3] ? head.bm : t < c[4] + 0.6 ? head.gob : t < c[5] ? head.h1 : t < CITY2 ? head.clerk : t < c[7] ? head.insp : t < c[8] ? head.h1 : t < c[9] ? head.insp2 : t < c[10] ? head.clerk : head.gob);
k.run(t => {
  poseCity(t); poseSewer(t); poseBath(t); poseOffice(t); poseFarm(t);
  S(poster, t < c[3] ? 0 : back(lin(t, pesT - 0.1, pesT + 0.2)));
  // signos
  k.glyphAt(bangG, t < c[3] ? head.bm : head.insp2, 0, 0.62, t < c[3] ? popIn(t, inoT + 0.12, c[3]) : popIn(t, granT + 0.05, cobT), 0.1 * Math.sin(t * 9));
  k.glyphAt(bang2, head.clerk, 0, 0.62, popIn(t, montT + 0.05, CITY2) + popIn(t, rat10T + 0.05, pest10T), 0.1 * Math.sin(t * 9));
  k.glyphAt(qMark, head.insp, 0.05, 0.62, inCityB(t) && t < c[7] ? popIn(t, apaT + 0.1, c[7]) : 0, 0.15 * Math.sin(t * 5));
  k.glyphAt(qMark2, head.h1, 0.05, 0.62, popIn(t, termT + 0.05, c[5]), 0.15 * Math.sin(t * 5));
  cents.forEach((m, i) => {
    const hp = t < c[7] ? head.h3 : t < c[8] ? head.h1 : head.farmer, t0 = t < c[7] ? cola6T + 0.4 : t < c[8] ? masT : cobT, u = ((t - t0) * 1.2 + i / 3) % 1;
    const on = (t > t0 && t < t0 + 2.2) && ((t < c[7] && t >= c[5]) || (t >= c[7] && t < c[9]));
    k.glyphAt(m, hp, (i - 1) * 0.25, 0.45 + 0.4 * u, on ? back(u * 4) * (1 - prog(u, 0.7, 1)) : 0, 0.3 * Math.sin(t * 4 + i));
  });
  notes.forEach((m, i) => { const u = (t * 0.8 + i / 3) % 1, src = sr[i * 2] ? sr[i * 2].root.position : tmp; k.glyphAt(m, tmp2.set(src.x, 0.7, src.z), 0.2 * Math.sin(u * 6 + i), 0.2 + 0.5 * u, ((t > ganT && t < c[1]) || inFin(t)) ? (1 - u) * 0.9 : 0, 0.3 * Math.sin(t * 3 + i)); });
  sparks.forEach((m, i) => {
    let s = 0, p = tmp2;
    if (t >= cloT && t < c[2]) { p.set(CX - 3.6 + i * 1.7, -0.9 + 0.3 * Math.sin(i * 2.1), -0.4); s = (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)) * back(lin(t, cloT + i * 0.1, cloT + 0.3 + i * 0.1)); }
    else if (t >= SNIP && t < SNIP + 0.6) { p.set(CX - 0.15, WK + 0.6, 0.1); const a = i * 1.26; p.x += 0.25 * Math.cos(a) * prog(t, SNIP, SNIP + 0.5); p.y += 0.25 * Math.sin(a) * prog(t, SNIP, SNIP + 0.5); s = 0.45 * (1 - prog(t, SNIP + 0.3, SNIP + 0.6)); }
    else if (t >= criT - 0.3 && t < c[8]) { p.set(CX + 1.15 + [-0.5, 0.5, 0.7, -0.3, 0.1][i], WK + 0.5 + 0.15 * Math.sin(t * 3 + i), -0.2); s = 0.55 + 0.4 * Math.sin(t * 9 + i * 1.6); }
    else if (t >= cola6T && t < cola6T + 0.6) { p.set(OX - 0.5, 0.95, -0.4); const a = i * 1.26; p.x += 0.25 * Math.cos(a) * prog(t, cola6T, cola6T + 0.5); p.y += 0.2 * Math.sin(a) * prog(t, cola6T, cola6T + 0.5); s = 1 - prog(t, cola6T + 0.3, cola6T + 0.6); }
    k.glyphAt(m, p, 0, 0, s, t * 1.5 + i);
  });
  stampP(t, cancT + 0.05, OX + 0.17, -0.8, 1, 0.9);
  const running = t > cazT - 0.5 && t < cazT + 0.5;
  speed.forEach((m, i) => { m.visible = running; if (!running) return; m.position.set(head.h1.x + 0.45 + 0.13 * ((i * 3) % 5) + 0.2 * Math.sin(t * 40 + i), 0.5 + i * 0.28, 0.2); m.material.opacity = 0.5 + 0.4 * Math.sin(t * 50 + i * 2); });
  for (const f of flags) f(t);
  waterTex.offset.set(t * 0.05, t * 0.02);
});
